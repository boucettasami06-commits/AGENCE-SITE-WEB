"use client";

import { useEffect, useRef } from "react";

/**
 * Fond du bloc d'accueil : l'image des deux galaxies, animée.
 * La galaxie au noyau orangé tourne dans le sens horaire (un tour en 85 s), la bleue dans l'autre
 * sens (un tour en 120 s), chacune dans le plan incliné de son disque : la texture « de face » tourne,
 * puis elle est réinclinée comme sur l'image. Les noyaux ne bougent pas. Le reste vit aussi : les étoiles
 * scintillent, le ciel dérive très lentement, le gaz ondule, une étoile filante passe de temps en temps.
 * Une légère parallaxe suit la souris. Sans WebGL, ou si le visiteur préfère moins d'animations,
 * l'image d'origine reste affichée telle quelle.
 *
 * Les calques viennent de scripts/galaxie.py (voir public/galaxie/galaxies.json pour la géométrie).
 */

// Géométrie relevée sur l'image d'origine (1200 × 680) : noyau, demi-grand axe, aplatissement, angle du grand axe.
const W = 1200;
const H = 680;
const ORANGE = { c: [562, 381], R: 250, b: 0.46, phi: -27, period: 85, dir: 1 };
const BLEUE = { c: [728, 216], R: 215, b: 0.54, phi: -50, period: 120, dir: -1 };

const VERT = `attribute vec2 p; varying vec2 v; void main(){ v = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }`;
const FRAG = `precision highp float;
varying vec2 v;
uniform sampler2D fond, orange, bleue;
uniform vec2 cover, mouse;
uniform vec4 gA, gB;      // noyau (x, y), demi-grand axe, aplatissement — en unités de l'image
uniform vec2 aA, aB;      // angle du grand axe, angle de rotation courant
uniform float t, px;      // temps (s), taille d'un pixel d'écran en unités de l'image
const vec2 SIZE = vec2(${W}.0, ${H}.0);

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}

// Couleur d'une galaxie au point q de l'image : on redresse le point dans le plan du disque,
// on tourne, et on lit la texture « de face ».
vec4 face(sampler2D tex, vec2 f, float size){
  vec2 uv = f / size * 0.5 + 0.5;
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) return vec4(0.0);
  return texture2D(tex, uv);
}
vec4 galaxy(sampler2D tex, vec2 q, vec4 g, vec2 a){
  vec2 d = q - g.xy;
  float c = cos(a.x), s = sin(a.x);
  vec2 f = vec2(d.x * c + d.y * s, (-d.x * s + d.y * c) / g.w);
  float cr = cos(a.y), sr = sin(a.y);
  vec4 arms = face(tex, vec2(f.x * cr + f.y * sr, -f.x * sr + f.y * cr), g.z);
  // Le cœur ne tourne pas : sa lueur reste exactement à sa place. Il se fond dans les bras qui tournent
  // (un fondu, pas une torsion : rien ne s'enroule avec le temps).
  return mix(face(tex, f, g.z), arms, smoothstep(0.07, 0.24, length(f) / g.z));
}

// Semis d'étoiles dessiné au pixel près (net sur tous les écrans) : chacune scintille à son rythme.
vec3 stars(vec2 q, float cell, float density, float seed){
  vec2 g = floor(q / cell) + seed;
  if (hash(g) > density) return vec3(0.0);
  vec2 c = (vec2(hash(g + 1.7), hash(g + 9.3)) * 0.7 + 0.15) * cell;
  float d = length(fract(q / cell) * cell - c);
  float big = hash(g + 4.1) * hash(g + 2.2);
  float r = (0.7 + 1.6 * big) * px;
  float tw = 0.5 + 0.5 * sin(t * (0.7 + 2.6 * hash(g + 5.5)) + 6.283 * hash(g + 3.3));
  float light = smoothstep(r, 0.0, d) + 0.45 * big * exp(-d * d / (r * r * 9.0));
  vec3 tint = mix(vec3(0.72, 0.84, 1.0), vec3(1.0, 0.88, 0.78), hash(g + 7.7));
  return tint * light * (0.25 + 0.75 * tw) * (0.45 + 0.55 * big);
}

// Une étoile filante de temps en temps.
float meteor(vec2 q){
  float k = floor(t / 9.0), lt = fract(t / 9.0) * 9.0 / 1.2;
  if (lt > 1.0) return 0.0;
  vec2 a = vec2(hash(vec2(k, 1.0)) * 0.8 + 0.1, hash(vec2(k, 2.0)) * 0.45) * SIZE;
  vec2 dir = normalize(vec2(hash(vec2(k, 4.0)) > 0.5 ? 1.0 : -1.0, 0.3 + 0.35 * hash(vec2(k, 3.0))));
  vec2 rel = q - (a + dir * lt * 380.0);
  float along = dot(rel, -dir);
  if (along < 0.0 || along > 110.0) return 0.0;
  float side = length(rel + dir * along);
  return (1.0 - along / 110.0) * smoothstep(1.4 * px + 0.5, 0.0, side) * sin(3.1416 * lt);
}

void main(){
  // Même cadrage que l'image en « cover ».
  vec2 uv = (vec2(v.x, 1.0 - v.y) - 0.5) * cover + 0.5;
  vec2 q = uv * SIZE;
  // Tout vit : le ciel dérive très lentement, le gaz ondule à peine, la souris ajoute une parallaxe discrète.
  vec2 drift = vec2(sin(t * 0.045), cos(t * 0.037)) * 4.0;
  vec2 wave = (vec2(noise(q / 95.0 + t * 0.035), noise(q / 95.0 + 17.0 - t * 0.03)) - 0.5) * 3.2;
  vec2 qf = q + mouse * 5.0 + drift;
  vec3 col = texture2D(fond, (qf + wave) / SIZE).rgb;
  // Les étoiles de l'image scintillent, les nuages respirent.
  // Une étoile = un point nettement plus clair que son voisinage (le gaz, lui, ne clignote pas).
  vec2 e = vec2(3.5, 0.0);
  vec3 around = (texture2D(fond, (qf + wave + e.xy) / SIZE).rgb + texture2D(fond, (qf + wave - e.xy) / SIZE).rgb
    + texture2D(fond, (qf + wave + e.yx) / SIZE).rgb + texture2D(fond, (qf + wave - e.yx) / SIZE).rgb) * 0.25;
  float spark = smoothstep(0.1, 0.32, max(col.r, max(col.g, col.b)) - max(around.r, max(around.g, around.b)));
  col += (col - around) * spark * 0.7 * sin(t * 1.9 + 40.0 * noise(qf / 23.0));
  col *= 0.94 + 0.12 * noise(qf / 160.0 + vec2(t * 0.05, -t * 0.04));
  col += stars(q + mouse * 3.0 + drift * 0.5, 34.0, 0.5, 0.0) * 0.85;
  col += stars(q + mouse * 8.0 + drift * 1.6 + vec2(t * 0.25, 0.0), 61.0, 0.6, 31.0);
  vec4 b = galaxy(bleue, q + mouse * 11.0 + drift * 1.2, gB, aB);
  col = mix(col, b.rgb, b.a);
  vec4 o = galaxy(orange, q + mouse * 15.0 + drift * 1.5, gA, aA);
  col = mix(col, o.rgb, o.a);
  col += vec3(0.85, 0.92, 1.0) * meteor(q);
  gl_FragColor = vec4(col, 1.0);
}`;

const load = (src: string) =>
  new Promise<HTMLImageElement>((done, fail) => {
    const im = new Image();
    im.decoding = "async";
    im.onload = () => done(im);
    im.onerror = fail;
    im.src = src;
  });

/**
 * fixed : le ciel reste accroché à la fenêtre pendant que la page défile (fond de tout un écran de l'outil).
 * dim : voile plus sombre, pour du contenu posé dessus.
 */
export function GalaxyBackdrop({ className = "", fixed = false, dim = false }: { className?: string; fixed?: boolean; dim?: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = canvas.current;
    if (!cv || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const gl = cv.getContext("webgl", { antialias: false, alpha: false });
    if (!gl) return;
    let stopped = false;
    let raf = 0;
    const off: (() => void)[] = [];

    Promise.all([load("/galaxie/fond.webp"), load("/galaxie/orange.webp"), load("/galaxie/bleue.webp")])
      .then((images) => {
        if (stopped) return;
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
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
        gl.useProgram(prog);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
        const loc = gl.getAttribLocation(prog, "p");
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
        images.forEach((im, i) => {
          gl.activeTexture(gl.TEXTURE0 + i);
          gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
          // Les galaxies portent leur transparence : pas de prémultiplication, le mélange se fait dans le programme.
          gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 0);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        });
        const u = (n: string) => gl.getUniformLocation(prog, n);
        gl.uniform1i(u("fond"), 0);
        gl.uniform1i(u("orange"), 1);
        gl.uniform1i(u("bleue"), 2);
        gl.uniform4f(u("gA"), ORANGE.c[0], ORANGE.c[1], ORANGE.R, ORANGE.b);
        gl.uniform4f(u("gB"), BLEUE.c[0], BLEUE.c[1], BLEUE.R, BLEUE.b);
        const [uCover, uMouse, uA, uB, uT, uPx] = [u("cover"), u("mouse"), u("aA"), u("aB"), u("t"), u("px")];
        const rad = Math.PI / 180;

        let tx = 0;
        let ty = 0;
        let mx = 0;
        let my = 0;
        const move = (e: PointerEvent) => {
          tx = e.clientX / window.innerWidth - 0.5;
          ty = e.clientY / window.innerHeight - 0.5;
        };
        if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
          window.addEventListener("pointermove", move, { passive: true });
          off.push(() => window.removeEventListener("pointermove", move));
        }

        // Pour les contrôles : window.__galaxieTemps fige l'animation à un instant donné (en secondes).
        const frozen = (window as unknown as { __galaxieTemps?: number }).__galaxieTemps;
        const t0 = performance.now();
        let visible = true;
        const seen = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
        seen.observe(cv);
        off.push(() => seen.disconnect());

        const frame = (now: number) => {
          raf = requestAnimationFrame(frame);
          if (!visible) return;
          const w = cv.clientWidth;
          const h = cv.clientHeight;
          if (!w || !h) return;
          const dpr = Math.min(window.devicePixelRatio || 1, 2);
          if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
            cv.width = Math.round(w * dpr);
            cv.height = Math.round(h * dpr);
            gl.viewport(0, 0, cv.width, cv.height);
          }
          // Cadrage « cover » de l'image, légèrement agrandi pour que la parallaxe ne montre jamais le bord.
          const box = w / h;
          const ratio = W / H;
          const zoom = 0.96;
          const cx = (box > ratio ? 1 : box / ratio) * zoom;
          gl.uniform2f(uCover, cx, (box > ratio ? ratio / box : 1) * zoom);
          gl.uniform1f(uPx, (cx * W) / cv.width);
          mx += (tx - mx) * 0.04;
          my += (ty - my) * 0.04;
          gl.uniform2f(uMouse, -mx, -my);
          const t = typeof frozen === "number" ? frozen : (now - t0) / 1000;
          gl.uniform1f(uT, t);
          // À l'écran (axe vertical vers le bas), un angle qui augmente tourne dans le sens horaire.
          gl.uniform2f(uA, ORANGE.phi * rad, ORANGE.dir * ((t / ORANGE.period) * Math.PI * 2));
          gl.uniform2f(uB, BLEUE.phi * rad, BLEUE.dir * ((t / BLEUE.period) * Math.PI * 2));
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
          if (!cv.hasAttribute("data-on")) cv.setAttribute("data-on", "");
        };
        raf = requestAnimationFrame(frame);
        const vis = () => {
          cancelAnimationFrame(raf);
          if (!document.hidden) raf = requestAnimationFrame(frame);
        };
        document.addEventListener("visibilitychange", vis);
        off.push(() => document.removeEventListener("visibilitychange", vis));
      })
      .catch(() => undefined);

    return () => {
      stopped = true;
      cancelAnimationFrame(raf);
      off.forEach((f) => f());
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, []);

  return (
    <div className={`pointer-events-none inset-0 overflow-hidden bg-[#05060d] ${fixed ? "fixed" : "absolute"} ${className}`} aria-hidden data-galaxie>
      {/* Image d'origine : référence visuelle, et version statique de secours. */}
      <img src="/galaxie/hd.webp" alt="" className="absolute inset-0 h-full w-full object-cover" fetchPriority="high" />
      <canvas ref={canvas} className="absolute inset-0 h-full w-full opacity-0 transition-opacity duration-1000 data-[on]:opacity-100" />
      {/* Voile sombre en bas : le texte et la suite de la page restent lisibles. */}
      <div className={`absolute inset-0 bg-gradient-to-b ${dim ? "from-[#05060d]/50 via-[#05060d]/45 to-[#05060d]/70" : "from-[#05060d]/55 via-[#05060d]/20 to-[#05060d]/85"}`} />
    </div>
  );
}
