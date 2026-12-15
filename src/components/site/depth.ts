/**
 * Photos en relief : chaque photo est affichée avec sa carte de profondeur. Les plans proches et
 * lointains se décalent différemment quand le curseur bouge ou que l'on défile, comme si l'on
 * tournait légèrement autour de la scène et que l'on s'en approchait. La 3D est dans la photo.
 *
 * La profondeur des photos de la bibliothèque a été calculée à l'avance (/photos/depth/…) ;
 * pour les autres photos, une profondeur plausible est déduite de la composition (le bas de
 * l'image est plus proche que le haut). Sans WebGL, la photo reste simplement telle quelle.
 */

const VERT = `attribute vec2 p; varying vec2 v; void main(){ v = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }`;
const FRAG = `precision highp float;
varying vec2 v;
uniform sampler2D img, dep;
uniform vec2 cover, shift, look;   // recadrage (object-fit: cover), point de cadrage, regard (-1 à 1)
uniform float hasDepth, near, strength, focus;
float depthAt(vec2 uv){
  if (hasDepth > 0.5) return texture2D(dep, uv).r;
  // Profondeur déduite : le sol au premier plan, le haut de l'image au loin, le centre un peu en avant.
  float d = smoothstep(0.0, 1.0, 1.0 - uv.y) * 0.75;
  return clamp(d + 0.25 * (1.0 - smoothstep(0.0, 0.6, distance(uv, vec2(0.5, 0.45)))), 0.0, 1.0);
}
void main(){
  vec2 uv = (vec2(v.x, 1.0 - v.y) - 0.5) * cover + 0.5 + shift;
  // Deux passes : on lit la profondeur là où le point se trouvera après décalage (moins de bavures aux contours).
  float d = depthAt(uv);
  vec2 q = uv + look * strength * (d - focus);
  d = mix(d, depthAt(q), 0.6);
  q = uv + look * strength * (d - focus);
  // Approche : ce qui est proche grossit plus vite que ce qui est loin.
  q = (q - 0.5) * (1.0 - near * (0.12 + 0.3 * d)) + 0.5;
  gl_FragColor = texture2D(img, clamp(q, 0.001, 0.999));
}`;

interface Photo {
  img: HTMLImageElement;
  canvas: HTMLCanvasElement;
  gl: WebGLRenderingContext;
  u: Record<string, WebGLUniformLocation | null>;
  ratio: number;
  visible: boolean;
}

function texture(gl: WebGLRenderingContext, unit: number, source: TexImageSource) {
  const t = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return t;
}

const load = (src: string) =>
  new Promise<HTMLImageElement | null>((done) => {
    const im = new Image();
    im.crossOrigin = "anonymous";
    im.decoding = "async";
    im.onload = () => done(im);
    im.onerror = () => done(null);
    im.src = src;
  });

/** Prépare une photo : charge l'image et sa profondeur, compile le programme, pose la toile par-dessus l'image. */
async function prepare(img: HTMLImageElement): Promise<Photo | null> {
  const src = img.currentSrc || img.src;
  const lib = /\/photos\/(?:hd\/)?([\w-]+\.jpg)(?:$|\?)/.exec(src);
  const [picture, depth] = await Promise.all([load(src), lib ? load(`/photos/depth/${lib[1]}`) : Promise.resolve(null)]);
  if (!picture || !img.isConnected || !img.parentElement) return null;
  const canvas = document.createElement("canvas");
  canvas.className = "st-relief";
  canvas.setAttribute("aria-hidden", "true");
  const gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "high-performance" });
  if (!gl) return null;
  const shader = (type: number, code: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, code);
    gl.compileShader(s);
    return s;
  };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, shader(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  try {
    texture(gl, 0, picture);
    if (depth) texture(gl, 1, depth);
  } catch {
    // Image d'un autre site sans autorisation de lecture : on garde la photo normale.
    return null;
  }
  const u = Object.fromEntries(["img", "dep", "cover", "shift", "look", "hasDepth", "near", "strength", "focus"].map((n) => [n, gl.getUniformLocation(prog, n)]));
  gl.uniform1i(u.img, 0);
  gl.uniform1i(u.dep, 1);
  gl.uniform1f(u.hasDepth, depth ? 1 : 0);
  // La toile prend exactement la place de l'image, qui reste dans la page (lecteurs d'écran, repli).
  img.insertAdjacentElement("afterend", canvas);
  return { img, canvas, gl, u, ratio: picture.naturalWidth / picture.naturalHeight, visible: false };
}

/** Met en relief les grandes photos du site (en-tête, parcours, ouverture plein écran). Renvoie de quoi tout arrêter. */
export function mountRelief(root: HTMLElement, seed: number): () => void {
  const photos: Photo[] = [];
  let stopped = false;
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  // Les grandes photos seulement : au plus huit, pour rester léger.
  const targets = Array.from(root.querySelectorAll<HTMLImageElement>("header img, .st-jr-layer img, .st-zr-clip img")).slice(0, 8);
  const seen = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const ph = photos.find((x) => x.canvas === e.target);
      if (ph) ph.visible = e.isIntersecting;
    }
  });
  targets.forEach((img) => {
    const start = () =>
      prepare(img).then((ph) => {
        if (!ph) return;
        if (stopped) return ph.canvas.remove();
        photos.push(ph);
        seen.observe(ph.canvas);
      });
    if (img.complete && img.naturalWidth) start();
    else img.addEventListener("load", start, { once: true });
  });

  let tx = 0;
  let ty = 0;
  let lx = 0;
  let ly = 0;
  let moved = 0;
  const move = (e: PointerEvent) => {
    tx = (e.clientX / window.innerWidth - 0.5) * 2;
    ty = (e.clientY / window.innerHeight - 0.5) * 2;
    moved = performance.now();
  };
  if (fine) window.addEventListener("pointermove", move, { passive: true });

  // Chaque site a sa façon de bouger au repos (amplitude, vitesse, sens).
  const phase = (seed % 628) / 100;
  const speed = 0.22 + ((seed >> 4) % 10) / 60;
  let raf = 0;
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    const t = now / 1000;
    // Sans geste récent, la photo respire toute seule : le relief se voit même sans souris (téléphone compris).
    const idle = Math.min(1, Math.max(0, (now - moved - 1200) / 1500));
    const ax = Math.sin(t * speed * 2 + phase) * 0.75;
    const ay = Math.cos(t * speed * 1.4 + phase) * 0.45;
    lx += ((fine ? tx * (1 - idle) : 0) + ax * (fine ? idle : 1) - lx) * 0.07;
    ly += ((fine ? ty * (1 - idle) : 0) + ay * (fine ? idle : 1) - ly) * 0.07;
    const vh = window.innerHeight;
    for (const ph of photos) {
      if (!ph.visible) continue;
      const { img, canvas, gl, u } = ph;
      const w = img.clientWidth;
      const h = img.clientHeight;
      if (!w || !h) continue;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
        gl.viewport(0, 0, canvas.width, canvas.height);
      }
      // La toile prend exactement la place de l'image (même boîte, même plan) et suit les mouvements
      // déjà donnés à l'image : zoom du parcours, cadrage du site.
      const cs = getComputedStyle(img);
      const st = canvas.style;
      st.left = `${img.offsetLeft}px`;
      st.top = `${img.offsetTop}px`;
      st.width = `${w}px`;
      st.height = `${h}px`;
      st.zIndex = cs.zIndex === "auto" ? "" : cs.zIndex;
      st.borderRadius = cs.borderRadius;
      st.transformOrigin = cs.transformOrigin;
      if (st.transform !== cs.transform) st.transform = cs.transform === "none" ? "" : cs.transform;
      canvas.style.filter = cs.filter === "none" ? "" : cs.filter;
      // Recadrage équivalent à object-fit: cover, au point de cadrage de l'image.
      const box = w / h;
      const cover: [number, number] = box > ph.ratio ? [1, ph.ratio / box] : [box / ph.ratio, 1];
      const pos = cs.objectPosition.split(" ").map((x) => parseFloat(x) / 100);
      gl.uniform2f(u.cover, cover[0], cover[1]);
      gl.uniform2f(u.shift, ((pos[0] || 0.5) - 0.5) * (1 - cover[0]), ((pos[1] || 0.5) - 0.5) * (1 - cover[1]));
      gl.uniform2f(u.look, -lx, -ly);
      gl.uniform1f(u.strength, 0.046);
      gl.uniform1f(u.focus, 0.42);
      // Approche liée au défilement : plus la photo traverse l'écran, plus on avance dedans.
      const r = canvas.getBoundingClientRect();
      gl.uniform1f(u.near, Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height))) * 0.55);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (!canvas.hasAttribute("data-on")) canvas.setAttribute("data-on", "");
    }
  };
  raf = requestAnimationFrame(frame);
  const vis = () => {
    cancelAnimationFrame(raf);
    if (!document.hidden) raf = requestAnimationFrame(frame);
  };
  document.addEventListener("visibilitychange", vis);

  return () => {
    stopped = true;
    cancelAnimationFrame(raf);
    seen.disconnect();
    document.removeEventListener("visibilitychange", vis);
    window.removeEventListener("pointermove", move);
    for (const ph of photos) {
      ph.gl.getExtension("WEBGL_lose_context")?.loseContext();
      ph.canvas.remove();
    }
  };
}
