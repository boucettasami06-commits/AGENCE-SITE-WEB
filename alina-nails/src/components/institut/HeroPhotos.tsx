"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

export type Diapo = { src: string; alt: string; titre: string; cadrage?: string };

const DUREE = 6.5; // secondes par photo
const FONDU = 1.7; // durée de la transition liquide

const VERT = `attribute vec2 p; varying vec2 v; void main(){ v = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }`;

const FRAG = `precision highp float;
varying vec2 v;
uniform sampler2D uA, uB;
uniform vec2 uRes, uTailleA, uTailleB, uFocA, uFocB, uSouris;
uniform float uP, uKA, uKB, uT, uDefile;

float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float bruit(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { s += a * bruit(p); p *= 2.03; a *= 0.5; } return s; }

// remplissage « cover » + lent zoom (k ∈ [0,1] = avancement de la photo) + parallaxe souris
vec2 cadre(vec2 uv, vec2 taille, vec2 foc, float k){
  float re = uRes.x / uRes.y, ri = taille.x / taille.y;
  vec2 s = re > ri ? vec2(1.0, ri / re) : vec2(re / ri, 1.0);
  float z = 1.12 - 0.09 * k + uDefile * 0.08;
  vec2 c = (uv - 0.5) * s / z;
  c += (foc - 0.5) * (1.0 - s / z);
  c += uSouris * 0.018;
  return c + 0.5;
}

void main(){
  vec2 uv = v;
  float n = fbm(uv * 2.6 + vec2(uT * 0.05, -uT * 0.03));
  // vague liquide diagonale
  float front = uP * 1.7 - 0.35 + (n - 0.5) * 0.5;
  float dist = uv.x * 0.7 + (1.0 - uv.y) * 0.3;
  float m = smoothstep(dist - 0.08, dist + 0.08, front);
  float bord = uP * (1.0 - uP);
  vec2 dep = vec2(n - 0.5, bruit(uv * 3.0 + 7.0) - 0.5) * bord * 0.22;
  vec2 a = cadre(uv + dep * (1.0 - m), uTailleA, uFocA, uKA);
  vec2 b = cadre(uv - dep * m, uTailleB, uFocB, uKB);
  // légère aberration chromatique pendant la transition
  float ab = bord * 0.012;
  vec3 ca = vec3(texture2D(uA, a + vec2(ab, 0)).r, texture2D(uA, a).g, texture2D(uA, a - vec2(ab, 0)).b);
  vec3 cb = vec3(texture2D(uB, b - vec2(ab, 0)).r, texture2D(uB, b).g, texture2D(uB, b + vec2(ab, 0)).b);
  vec3 col = mix(ca, cb, m);
  // étalonnage chaud, vignette, voile de lecture et grain argentique
  col = pow(col, vec3(1.04, 1.0, 0.96)) * vec3(1.03, 0.98, 0.94);
  float vig = smoothstep(1.25, 0.35, length((uv - vec2(0.55, 0.55)) * vec2(1.0, 1.15)));
  col *= mix(0.55, 1.0, vig);
  vec3 nuit = vec3(0.078, 0.055, 0.047);
  col *= 0.8;
  float voile = (1.0 - smoothstep(0.05, 0.8, uv.y)) * (uRes.x < uRes.y ? 0.78 : 0.6)        // bas : lecture du titre
              + (1.0 - smoothstep(0.0, 0.62, uv.x)) * 0.42      // gauche : colonne de texte
              + smoothstep(0.82, 1.0, uv.y) * 0.5;              // haut : navigation
  col = mix(col, nuit, clamp(voile, 0.0, 0.9) + uDefile * 0.4);
  col += (h(uv * uRes + fract(uT) * 100.0) - 0.5) * 0.045;
  gl_FragColor = vec4(col, 1.0);
}`;

/**
 * Premier écran : diaporama plein écran des photos de l’institut en WebGL — transition liquide,
 * lent zoom, parallaxe au pointeur, grain. Sans WebGL ou avec animations réduites : photo fixe.
 * Rendu en pause hors écran et onglet masqué ; résolution plafonnée.
 */
export default function HeroPhotos({ diapos }: { diapos: Diapo[] }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [index, setIndex] = useState(0);
  const [actif, setActif] = useState(false);
  const [pause, setPause] = useState(false);
  const allerRef = useRef<(i: number) => void>(() => {});
  const pauseRef = useRef(false);

  useEffect(() => {
    pauseRef.current = pause;
  }, [pause]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || diapos.length === 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "high-performance" });
    if (!gl) return;

    let detruit = false;
    const prog = gl.createProgram()!;
    for (const [type, src] of [
      [gl.VERTEX_SHADER, VERT],
      [gl.FRAGMENT_SHADER, FRAG],
    ] as const) {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      gl.attachShader(prog, s);
    }
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = (n: string) => gl.getUniformLocation(prog, n);
    const u = {
      A: U("uA"), B: U("uB"), res: U("uRes"), tA: U("uTailleA"), tB: U("uTailleB"), fA: U("uFocA"), fB: U("uFocB"),
      souris: U("uSouris"), p: U("uP"), kA: U("uKA"), kB: U("uKB"), t: U("uT"), defile: U("uDefile"),
    };
    gl.uniform1i(u.A, 0);
    gl.uniform1i(u.B, 1);

    const foyer = (c?: string) => {
      const m = c?.match(/([\d.]+)%\s+([\d.]+)%/);
      return m ? [Number(m[1]) / 100, 1 - Number(m[2]) / 100] : [0.5, 0.5];
    };
    type Tex = { tex: WebGLTexture; w: number; h: number; f: number[] };
    const textures: (Tex | null)[] = diapos.map(() => null);
    const charger = (i: number) =>
      new Promise<void>((ok) => {
        if (textures[i]) return ok();
        const img = new window.Image();
        img.decoding = "async";
        img.onload = () => {
          if (detruit) return ok();
          const tex = gl.createTexture()!;
          gl.bindTexture(gl.TEXTURE_2D, tex);
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          textures[i] = { tex, w: img.naturalWidth, h: img.naturalHeight, f: foyer(diapos[i].cadrage) };
          ok();
        };
        img.onerror = () => ok();
        // version optimisée par Next (AVIF/WebP), à la largeur de l’écran : jusqu’en 3840 px (4K)
        const besoin = window.innerWidth * Math.min(window.devicePixelRatio || 1, 2);
        const w = [1080, 1920, 2560, 3840].find((x) => x >= besoin) ?? 3840;
        img.src = `/_next/image?url=${encodeURIComponent(diapos[i].src)}&w=${w}&q=90`;
      });

    // état du diaporama
    let courant = 0;
    let suivant = 0;
    let debutPhoto = 0; // horloge de la photo courante (s)
    let debutFondu = -1;
    let horloge = 0;
    let dernier = performance.now();
    let raf = 0;
    let visible = true;
    const souris = { x: 0, y: 0, cx: 0, cy: 0 };
    let defile = 0;

    const lancerFondu = (vers: number) => {
      if (debutFondu >= 0 || vers === courant) return;
      suivant = vers;
      charger(vers).then(() => {
        if (textures[vers]) debutFondu = horloge;
      });
    };
    allerRef.current = (i: number) => lancerFondu(((i % diapos.length) + diapos.length) % diapos.length);

    const taille = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt((3840 * 2160) / Math.max(1, r.width * r.height)));
      canvas.width = Math.max(1, Math.round(r.width * dpr));
      canvas.height = Math.max(1, Math.round(r.height * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    const dessiner = () => {
      const A = textures[courant];
      if (!A) return;
      const enFondu = debutFondu >= 0;
      const B = enFondu ? textures[suivant]! : A;
      const p = enFondu ? Math.min(1, (horloge - debutFondu) / FONDU) : 0;
      const pe = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, A.tex);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, B.tex);
      gl.uniform2f(u.res, canvas.width, canvas.height);
      gl.uniform2f(u.tA, A.w, A.h);
      gl.uniform2f(u.tB, B.w, B.h);
      gl.uniform2f(u.fA, A.f[0], A.f[1]);
      gl.uniform2f(u.fB, B.f[0], B.f[1]);
      gl.uniform1f(u.p, pe);
      gl.uniform1f(u.kA, Math.min(1, (horloge - debutPhoto) / (DUREE + FONDU)));
      gl.uniform1f(u.kB, enFondu ? Math.min(1, (horloge - debutFondu) / (DUREE + FONDU)) * 0.25 : 0);
      gl.uniform1f(u.t, horloge);
      gl.uniform2f(u.souris, souris.cx, souris.cy);
      gl.uniform1f(u.defile, defile);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (enFondu && p >= 1) {
        courant = suivant;
        debutPhoto = debutFondu;
        debutFondu = -1;
        setIndex(courant);
        charger((courant + 1) % diapos.length);
      }
    };

    const image = (now: number) => {
      raf = requestAnimationFrame(image);
      const dt = Math.min(0.05, (now - dernier) / 1000);
      dernier = now;
      horloge += dt;
      souris.cx += (souris.x - souris.cx) * Math.min(1, dt * 2.5);
      souris.cy += (souris.y - souris.cy) * Math.min(1, dt * 2.5);
      if (!pauseRef.current && debutFondu < 0 && horloge - debutPhoto > DUREE) lancerFondu((courant + 1) % diapos.length);
      dessiner();
    };
    const demarrer = () => {
      if (raf || !visible || document.hidden) return;
      dernier = performance.now();
      raf = requestAnimationFrame(image);
    };
    const arreter = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    const surSouris = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      souris.x = (e.clientX / window.innerWidth) * 2 - 1;
      souris.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    const surDefile = () => {
      defile = Math.min(1, Math.max(0, window.scrollY / window.innerHeight));
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) demarrer();
      else arreter();
    });
    io.observe(canvas);
    const surVisibilite = () => (document.hidden ? arreter() : demarrer());
    const ro = new ResizeObserver(taille);
    ro.observe(canvas);

    taille();
    charger(0).then(() => {
      if (detruit || !textures[0]) return;
      setActif(true);
      demarrer();
      charger(1 % diapos.length);
    });
    window.addEventListener("pointermove", surSouris, { passive: true });
    window.addEventListener("scroll", surDefile, { passive: true });
    document.addEventListener("visibilitychange", surVisibilite);

    return () => {
      detruit = true;
      arreter();
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("pointermove", surSouris);
      window.removeEventListener("scroll", surDefile);
      document.removeEventListener("visibilitychange", surVisibilite);
      textures.forEach((t) => t && gl.deleteTexture(t.tex));
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
    };
  }, [diapos]);

  const d0 = diapos[0];
  return (
    <div className="absolute inset-0 overflow-hidden bg-[#140e0c]">
      {/* photo fixe : affichée immédiatement, puis remplacée par le diaporama WebGL */}
      {d0 && (
        <div className={`alina-hero-fixe absolute inset-0 transition-opacity duration-1000 ${actif ? "opacity-0" : ""}`}>
          <Image src={d0.src} alt="" fill preload quality={90} sizes="100vw" className="object-cover" style={{ objectPosition: d0.cadrage ?? "50% 50%" }} />
          <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(20,14,12,0.9)_0%,rgba(20,14,12,0.35)_55%,rgba(20,14,12,0.55)_100%),linear-gradient(90deg,rgba(20,14,12,0.6)_0%,rgba(20,14,12,0)_65%)]" />
        </div>
      )}
      <canvas ref={canvasRef} aria-hidden="true" className={`absolute inset-0 h-full w-full transition-opacity duration-1000 ${actif ? "opacity-100" : "opacity-0"}`} />
      <p className="sr-only">{diapos.map((d) => d.alt).join(". ")}</p>

      {/* légende + progression (masquées sans diaporama) */}
      {actif && (
        <div className="alina-wrap pointer-events-none absolute inset-x-0 bottom-0 z-10 hidden justify-end pb-10 md:flex">
          <div className="pointer-events-auto flex items-end gap-6">
            <div className="text-right">
              <p className="text-xs font-semibold tracking-[0.22em] text-[var(--poudre)] uppercase tabular-nums">
                {String(index + 1).padStart(2, "0")} / {String(diapos.length).padStart(2, "0")}
              </p>
              <p key={index} className="alina-titre alina-legende mt-2 text-3xl italic">
                {diapos[index]?.titre}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {diapos.map((d, i) => (
                <button
                  key={d.src}
                  type="button"
                  onClick={() => allerRef.current(i)}
                  className="group relative h-8 w-10"
                  aria-label={`Photo ${i + 1} : ${d.titre}`}
                  aria-current={i === index || undefined}
                >
                  <span className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 overflow-hidden bg-white/30">
                    <span
                      key={i === index ? `actif-${index}` : "repos"}
                      className={`block h-full bg-[var(--poudre)] ${i === index && !pause ? "alina-jauge" : i === index ? "w-full" : "w-0"}`}
                      style={{ animationDuration: `${DUREE + FONDU}s` }}
                    />
                  </span>
                </button>
              ))}
              <button
                type="button"
                onClick={() => setPause((x) => !x)}
                className="ml-2 grid h-8 w-8 place-items-center rounded-full border border-white/30 text-[0.6rem] transition hover:bg-white/10"
                aria-label={pause ? "Reprendre le diaporama" : "Mettre le diaporama en pause"}
              >
                {pause ? "▶" : "❚❚"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
