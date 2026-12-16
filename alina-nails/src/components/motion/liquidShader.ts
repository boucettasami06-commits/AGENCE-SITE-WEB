/**
 * Fond « vernis liquide / chrome perlé » en WebGL brut (≈ 3 Ko, sans Three.js).
 * Chargé à la demande, après l'affichage du hero. Rendu à résolution réduite
 * (le flou du fluide le permet) et mis en pause hors écran / onglet caché.
 */

const VERT = `
attribute vec2 p;
void main(){ gl_Position = vec4(p, 0.0, 1.0); }
`;

const FRAG = `
precision mediump float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uMouse;

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1,0)), u.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), u.x), u.y);
}
float fbm(vec2 p){
  float v = 0.0, a = 0.5;
  mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < OCTAVES; i++){ v += a * noise(p); p = m * p; a *= 0.5; }
  return v;
}
float field(vec2 uv, float t){
  vec2 q = vec2(fbm(uv + vec2(0.0, t * 0.6)), fbm(uv + vec2(5.2, 1.3) - t * 0.4));
  vec2 r = vec2(fbm(uv + 3.0 * q + vec2(1.7, 9.2) + t * 0.3), fbm(uv + 3.0 * q + vec2(8.3, 2.8) - t * 0.25));
  return fbm(uv + 2.6 * r);
}

void main(){
  vec2 uv = gl_FragCoord.xy / uRes.xy;
  vec2 st = uv * vec2(uRes.x / uRes.y, 1.0) * 0.62;
  st += (uMouse - 0.5) * 0.18;
  float t = uTime * 0.045;

  float h = field(st, t);
  // Normale approchée → reflets chromés
  float e = 0.01;
  float hx = field(st + vec2(e, 0.0), t);
  float hy = field(st + vec2(0.0, e), t);
  vec3 n = normalize(vec3((h - hx) * 3.2, (h - hy) * 3.2, 0.12));
  vec3 l = normalize(vec3(-0.35 + (uMouse.x - 0.5) * 0.6, 0.55 + (uMouse.y - 0.5) * 0.4, 0.75));
  float diff = clamp(dot(n, l), 0.0, 1.0);
  float spec = pow(clamp(dot(reflect(-l, n), vec3(0.0, 0.0, 1.0)), 0.0, 1.0), 18.0);

  vec3 ivory = vec3(0.969, 0.949, 0.925);
  vec3 nude  = vec3(0.910, 0.812, 0.769);
  vec3 rose  = vec3(0.780, 0.600, 0.545);
  vec3 pearl = vec3(0.86, 0.84, 0.86);

  vec3 col = mix(ivory, nude, smoothstep(0.25, 0.75, h));
  col = mix(col, rose, smoothstep(0.62, 0.95, h) * 0.55);
  // iridescence perle très discrète
  col += (pearl - col) * 0.25 * sin(h * 12.0 + t * 4.0) * 0.5;
  col *= 0.86 + diff * 0.2;
  col += spec * 0.45;
  // vignette douce vers l'ivoire en haut à gauche (lisibilité du titre)
  col = mix(col, ivory, smoothstep(0.9, 0.0, distance(uv, vec2(0.12, 0.62))) * 0.35);
  gl_FragColor = vec4(col, 1.0);
}
`;

export function startLiquid(canvas: HTMLCanvasElement, opts: { still?: boolean; lite?: boolean } = {}) {
  const gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power", preserveDrawingBuffer: false });
  if (!gl) return null;
  // Rendu logiciel (pas de GPU : SwiftShader, llvmpipe…) : le shader coûterait
  // des secondes de CPU. On garde alors le dégradé CSS de secours.
  const dbg = gl.getExtension("WEBGL_debug_renderer_info");
  const renderer = String(dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
  if (/swiftshader|llvmpipe|softpipe|software|basic render/i.test(renderer)) {
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return null;
  }

  const compile = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? "shader");
    return s;
  };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, `#define OCTAVES ${opts.lite ? 4 : 5}\n` + FRAG));
  gl.linkProgram(prog);
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const uRes = gl.getUniformLocation(prog, "uRes");
  const uTime = gl.getUniformLocation(prog, "uTime");
  const uMouse = gl.getUniformLocation(prog, "uMouse");

  const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };
  let raf = 0;
  let visible = true;
  let start = performance.now() - 20000;

  const resize = () => {
    // Résolution volontairement réduite : rendu doux, GPU économe
    const scale = Math.min(window.devicePixelRatio || 1, 1.5) * (opts.lite ? 0.38 : 0.5);
    const w = Math.max(2, Math.floor(canvas.clientWidth * scale));
    const h = Math.max(2, Math.floor(canvas.clientHeight * scale));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
    gl.uniform2f(uRes, w, h);
  };

  const frame = (now: number) => {
    mouse.x += (mouse.tx - mouse.x) * 0.04;
    mouse.y += (mouse.ty - mouse.y) * 0.04;
    gl.uniform1f(uTime, (now - start) / 1000);
    gl.uniform2f(uMouse, mouse.x, mouse.y);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!opts.still && visible && !document.hidden) raf = requestAnimationFrame(frame);
    else raf = 0;
  };

  const kick = () => {
    if (!raf && !opts.still && visible && !document.hidden) raf = requestAnimationFrame(frame);
  };

  const onMove = (e: PointerEvent) => {
    mouse.tx = e.clientX / window.innerWidth;
    mouse.ty = 1 - e.clientY / window.innerHeight;
  };
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    kick();
  });
  io.observe(canvas);
  const ro = new ResizeObserver(() => {
    resize();
    if (opts.still) frame(performance.now());
  });
  ro.observe(canvas);
  window.addEventListener("pointermove", onMove, { passive: true });
  document.addEventListener("visibilitychange", kick);

  resize();
  frame(performance.now());

  return () => {
    cancelAnimationFrame(raf);
    io.disconnect();
    ro.disconnect();
    window.removeEventListener("pointermove", onMove);
    document.removeEventListener("visibilitychange", kick);
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    start = 0;
  };
}
