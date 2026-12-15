"use client";

import { useEffect, useRef } from "react";

/**
 * Fond du bloc d'accueil : l'image des deux galaxies, animée.
 * La galaxie au noyau orangé tourne dans le sens horaire (un tour en 85 s), la bleue dans l'autre
 * sens (un tour en 120 s), chacune dans le plan incliné de son disque : la texture « de face » tourne,
 * puis elle est réinclinée comme sur l'image. Les noyaux ne bougent pas, le fond étoilé est fixe.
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
uniform vec4 gA, gB;      // noyau (x, y), demi-grand axe, aplatissement — en pixels de l'image
uniform vec2 aA, aB;      // angle du grand axe, angle de rotation courant
const vec2 SIZE = vec2(${W}.0, ${H}.0);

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

void main(){
  // Même cadrage que l'image en « cover ».
  vec2 uv = (vec2(v.x, 1.0 - v.y) - 0.5) * cover + 0.5;
  vec2 q = uv * SIZE;
  // Parallaxe discrète : le fond bouge à peine, les galaxies un peu plus (elles sont devant).
  vec3 col = texture2D(fond, (q + mouse * 5.0) / SIZE).rgb;
  vec4 b = galaxy(bleue, q + mouse * 11.0, gB, aB);
  col = mix(col, b.rgb, b.a);
  vec4 o = galaxy(orange, q + mouse * 15.0, gA, aA);
  col = mix(col, o.rgb, o.a);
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

export function GalaxyBackdrop({ className = "" }: { className?: string }) {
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
        const [uCover, uMouse, uA, uB] = [u("cover"), u("mouse"), u("aA"), u("aB")];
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
        const fixed = (window as unknown as { __galaxieTemps?: number }).__galaxieTemps;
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
          const zoom = 0.97;
          gl.uniform2f(uCover, (box > ratio ? 1 : box / ratio) * zoom, (box > ratio ? ratio / box : 1) * zoom);
          mx += (tx - mx) * 0.04;
          my += (ty - my) * 0.04;
          gl.uniform2f(uMouse, -mx, -my);
          const t = typeof fixed === "number" ? fixed : (now - t0) / 1000;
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
    <div className={`pointer-events-none absolute inset-0 overflow-hidden bg-[#05060d] ${className}`} aria-hidden data-galaxie>
      {/* Image d'origine : référence visuelle, et version statique de secours. */}
      <img src="/galaxie/source.webp" alt="" className="absolute inset-0 h-full w-full object-cover" fetchPriority="high" />
      <canvas ref={canvas} className="absolute inset-0 h-full w-full opacity-0 transition-opacity duration-1000 data-[on]:opacity-100" />
      {/* Voile sombre en bas : le texte et la suite de la page restent lisibles. */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#05060d]/55 via-[#05060d]/20 to-[#05060d]/85" />
    </div>
  );
}
