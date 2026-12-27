/**
 * Scène en profondeur : une photo et sa carte de profondeur, rendues en WebGL. La caméra peut
 * se décaler (regard) et avancer dans l'image (approche) : les plans proches bougent plus que
 * les lointains. Deux photos peuvent se fondre l'une dans l'autre (parcours en chapitres).
 * Sans carte de profondeur, une profondeur plausible est déduite du cadrage (le bas est plus proche).
 */

const VERT = `attribute vec2 p; varying vec2 v; void main(){ v = vec2(p.x * 0.5 + 0.5, 0.5 - p.y * 0.5); gl_Position = vec4(p, 0.0, 1.0); }`;
const FRAG = `precision highp float;
varying vec2 v;
uniform sampler2D imgA, depA, imgB, depB;
uniform vec4 ratio;      // proportions : photo A, photo B, toile, inutilisé
uniform vec4 focus;      // point de cadrage de A (xy) et de B (zw)
uniform vec4 has;        // carte de profondeur disponible pour A (x) et B (y)
uniform vec2 look;       // regard : -1 à 1
uniform vec2 near;       // approche de A et de B : 0 à 1
uniform float blend, strength;
vec2 cover(vec2 uv, float r, vec2 f){
  vec2 s = r > ratio.z ? vec2(ratio.z / r, 1.0) : vec2(1.0, r / ratio.z);
  return (uv - 0.5) * s + 0.5 + (f - 0.5) * (1.0 - s);
}
float guess(vec2 uv){
  float d = smoothstep(0.0, 1.0, uv.y) * 0.75;
  return clamp(d + 0.25 * (1.0 - smoothstep(0.0, 0.6, distance(uv, vec2(0.5, 0.55)))), 0.0, 1.0);
}
vec4 shot(sampler2D img, sampler2D dep, float known, float r, vec2 f, float push){
  // Marge de sécurité : on travaille dans une image légèrement agrandie, pour ne jamais montrer ses bords.
  vec2 uv = cover((v - 0.5) * (0.94 - push * 0.16) + 0.5, r, f);
  float d = known > 0.5 ? texture2D(dep, uv).r : guess(uv);
  vec2 q = uv + look * strength * (d - 0.45);
  d = mix(d, known > 0.5 ? texture2D(dep, q).r : guess(q), 0.6);
  q = uv + look * strength * (d - 0.45);
  // Approche : le premier plan grossit plus vite que le fond.
  q = (q - 0.5) * (1.0 - push * 0.22 * d) + 0.5;
  return texture2D(img, clamp(q, 0.002, 0.998));
}
void main(){
  vec4 a = shot(imgA, depA, has.x, ratio.x, focus.xy, near.x);
  if (blend <= 0.001) { gl_FragColor = a; return; }
  vec4 b = shot(imgB, depB, has.y, ratio.y, focus.zw, near.y);
  gl_FragColor = mix(a, b, blend);
}`;

export interface DepthSource {
  img: HTMLImageElement;
  depth: HTMLImageElement | null;
  /** Point de cadrage (0 à 1), comme object-position. */
  focus?: [number, number];
}

export interface DepthView {
  /** Charge une photo dans l'emplacement 0 (A) ou 1 (B). */
  set(slot: 0 | 1, source: DepthSource): void;
  draw(o: { look: [number, number]; near: [number, number]; blend: number; strength?: number }): void;
  resize(): boolean;
  destroy(): void;
}

/** L'appareil peut-il porter une scène en profondeur ? (WebGL présent, animations acceptées, machine pas trop modeste) */
export function depthAllowed() {
  if (typeof window === "undefined") return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  if (nav.connection?.saveData) return false;
  if ((nav.deviceMemory ?? 8) <= 2 || (nav.hardwareConcurrency ?? 8) <= 2) return false;
  return true;
}

export function loadImage(src: string) {
  return new Promise<HTMLImageElement | null>((done) => {
    const im = new Image();
    im.crossOrigin = "anonymous";
    im.decoding = "async";
    im.onload = () => done(im);
    im.onerror = () => done(null);
    im.src = src;
  });
}

/** L'appareil est-il tactile (téléphone, tablette) ? Sa mémoire graphique est plus comptée. */
export const touchDevice = () => typeof window !== "undefined" && window.matchMedia("(hover: none) and (pointer: coarse)").matches;

export function createDepthView(canvas: HTMLCanvasElement): DepthView | null {
  const pixelBudget = touchDevice() ? 2_000_000 : 4_400_000;
  const gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "default" });
  if (!gl) return null;
  const compile = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const u = Object.fromEntries(["imgA", "depA", "imgB", "depB", "ratio", "focus", "has", "look", "near", "blend", "strength"].map((n) => [n, gl.getUniformLocation(prog, n)]));
  gl.uniform1i(u.imgA, 0);
  gl.uniform1i(u.depA, 1);
  gl.uniform1i(u.imgB, 2);
  gl.uniform1i(u.depB, 3);
  const tex = [0, 1, 2, 3].map((unit) => {
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
    for (const [k, val] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, val);
    return t;
  });
  const ratio = [1.5, 1.5, 1.5, 0];
  const focus = [0.5, 0.5, 0.5, 0.5];
  const has = [0, 0, 0, 0];
  let lost = false;
  canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    lost = true;
  });
  const upload = (unit: number, source: TexImageSource) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, tex[unit]);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
  };
  return {
    set(slot, s) {
      if (lost) return;
      try {
        upload(slot * 2, s.img);
        if (s.depth) upload(slot * 2 + 1, s.depth);
      } catch {
        return; // photo d'une origine qui n'autorise pas la lecture : la photo ordinaire reste affichée
      }
      ratio[slot] = s.img.naturalWidth / Math.max(1, s.img.naturalHeight);
      has[slot] = s.depth ? 1 : 0;
      focus[slot * 2] = s.focus?.[0] ?? 0.5;
      focus[slot * 2 + 1] = s.focus?.[1] ?? 0.5;
    },
    resize() {
      let dpr = Math.min(2, window.devicePixelRatio || 1);
      // Budget de pixels : une toile très grande (page large affichée en réduction, grand écran) est dessinée un peu
      // moins finement plutôt que de saturer la mémoire graphique — plus serré sur un appareil tactile.
      const area = canvas.clientWidth * canvas.clientHeight;
      if (area * dpr * dpr > pixelBudget) dpr = Math.max(0.5, Math.sqrt(pixelBudget / Math.max(1, area)));
      const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
      const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
      ratio[2] = w / h;
      return w > 1 && h > 1;
    },
    draw(o) {
      if (lost) return;
      gl.uniform4fv(u.ratio, ratio);
      gl.uniform4fv(u.focus, focus);
      gl.uniform4fv(u.has, has);
      gl.uniform2f(u.look, o.look[0], o.look[1]);
      gl.uniform2f(u.near, o.near[0], o.near[1]);
      gl.uniform1f(u.blend, o.blend);
      gl.uniform1f(u.strength, o.strength ?? 0.022);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
    destroy() {
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}

/** « 50% 30% » → [0.5, 0.3]. */
export function focusPoint(focus?: string): [number, number] {
  const m = /^\s*(\d+(?:\.\d+)?)%\s+(\d+(?:\.\d+)?)%\s*$/.exec(focus ?? "");
  return m ? [Number(m[1]) / 100, Number(m[2]) / 100] : [0.5, 0.5];
}
