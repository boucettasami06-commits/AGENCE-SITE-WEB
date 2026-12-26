// Rendu du film : chaque image de film/composition.html est calculée (film.seek), capturée puis envoyée à ffmpeg.
// Usage :
//   node film/render.mjs serve                     -> sert l'aperçu sur http://localhost:4600/film/composition.html
//   node film/render.mjs frames 2 7.5 13.8         -> images fixes (aperçu) dans film/rendu/images/
//   node film/render.mjs master [--from 0 --to 40] -> master 4K (3840×2160, H.264 haute qualité + bande-son) dans film/rendu/
//     sans carte graphique : --dsf 1 (rendu direct en 1080p) et --image a.mp4 pour calculer des morceaux en parallèle
//   node film/render.mjs web                       -> version web 1080p (MP4 H.264 + WebM VP9) et poster, dans public/film/
// La bande-son se fabrique avant avec : python3 film/soundtrack.py
import { createRequire } from "node:module";
import { createServer } from "node:http";
import { spawn } from "node:child_process";
import { createReadStream, existsSync, mkdirSync, statSync, readFileSync } from "node:fs";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "..");
const OUT = join(HERE, "rendu");
const PUB = join(ROOT, "public", "film");
const TL = JSON.parse(readFileSync(join(HERE, "timeline.json"), "utf8"));

const PORT = Number(process.argv.includes("--port") ? process.argv[process.argv.indexOf("--port") + 1] : 4600);
const arg = (name, d) => (process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : d);

// ---------- serveur statique : /film et /node_modules depuis le dépôt, le reste depuis public/ ----------
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".jpg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".woff2": "font/woff2", ".wav": "audio/wav", ".mp4": "video/mp4", ".webm": "video/webm" };
function serve() {
  return new Promise((ok) => {
    const srv = createServer((req, res) => {
      const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^(\.\.[/\\])+/, "");
      const base = path.startsWith("/film/") || path.startsWith("/node_modules/three/") ? ROOT : join(ROOT, "public");
      const f = join(base, path);
      if (!f.startsWith(ROOT) || !existsSync(f) || statSync(f).isDirectory()) { res.writeHead(404); res.end("introuvable"); return; }
      res.writeHead(200, { "content-type": TYPES[extname(f)] ?? "application/octet-stream", "cache-control": "no-store" });
      createReadStream(f).pipe(res);
    });
    srv.listen(PORT, () => ok(srv));
  });
}

async function openFilm(dsf, extra = "") {
  const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--disable-web-security"] });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: dsf });
  page.on("pageerror", (e) => console.log("ERREUR PAGE", e.message));
  page.on("console", (m) => { if (m.type() === "error") console.log("console", m.text()); });
  await page.goto(`http://localhost:${PORT}/film/composition.html?render${extra}`, { waitUntil: "load" });
  await page.waitForFunction(() => window.film?.ready, null, { timeout: 120000 });
  return { browser, page };
}

function ffmpeg(args) {
  const p = spawn("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...args], { stdio: ["pipe", "inherit", "inherit"] });
  const done = new Promise((ok, ko) => p.on("close", (c) => (c === 0 ? ok() : ko(new Error(`ffmpeg ${c}`)))));
  return { stdin: p.stdin, done };
}
const write = (stream, buf) => new Promise((ok) => (stream.write(buf) ? ok() : stream.once("drain", ok)));

const mode = process.argv[2] ?? "serve";
mkdirSync(OUT, { recursive: true });
const srv = await serve();

if (mode === "serve") {
  console.log(`Aperçu : http://localhost:${PORT}/film/composition.html (Ctrl+C pour arrêter)`);
} else if (mode === "frames") {
  const times = process.argv.slice(3).filter((v) => !v.startsWith("--")).map(Number).filter((n) => !Number.isNaN(n));
  const dir = join(OUT, "images");
  mkdirSync(dir, { recursive: true });
  const { browser, page } = await openFilm(Number(arg("--dsf", 1)), process.argv.includes("--poster") ? "&poster" : "");
  for (const t of times) {
    await page.evaluate((x) => window.film.seek(x), t);
    await page.screenshot({ path: join(dir, `t${t.toFixed(2)}.jpg`), type: "jpeg", quality: 88 });
    console.log("image", t);
  }
  await browser.close();
  srv.close();
} else if (mode === "master") {
  // Master 4K : capture 2× (3840×2160), H.264 très haute qualité, avec la bande-son normalisée.
  const from = Number(arg("--from", 0)), to = Number(arg("--to", TL.duration));
  const fps = TL.fps;
  const audio = join(OUT, "bande-son.wav");
  const silent = join(OUT, arg("--image", "master-image.mp4"));
  const { browser, page } = await openFilm(Number(arg("--dsf", 2)));
  const enc = ffmpeg(["-f", "image2pipe", "-framerate", String(fps), "-c:v", "mjpeg", "-i", "-", "-c:v", "libx264", "-preset", "slow", "-crf", "14", "-pix_fmt", "yuv420p", "-profile:v", "high", "-movflags", "+faststart", silent]);
  const n0 = Math.round(from * fps), n1 = Math.round(to * fps);
  const started = Date.now();
  for (let n = n0; n < n1; n++) {
    await page.evaluate((x) => window.film.seek(x), n / fps);
    const buf = await page.screenshot({ type: "jpeg", quality: 95 });
    await write(enc.stdin, buf);
    if (n % 30 === 0) {
      const el = (Date.now() - started) / 1000, done = n - n0 + 1;
      console.log(`image ${n}/${n1} — ${(el / done).toFixed(2)} s/image, reste ~${Math.round(((n1 - n) * el) / done / 60)} min`);
    }
  }
  enc.stdin.end();
  await enc.done;
  await browser.close();
  srv.close();
  if (existsSync(audio) && from === 0 && to === TL.duration) {
    const out = join(OUT, "websolt-film-master-4k.mp4");
    await ffmpeg(["-i", silent, "-i", audio, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", "48000", "-c:a", "aac", "-b:a", "320k", "-shortest", "-movflags", "+faststart", out]).done;
    console.log("master", out);
  }
} else if (mode === "web") {
  // Versions web, tirées du master : 1080p (H.264 pour tous, VP9 plus léger), et le poster.
  srv.close();
  mkdirSync(PUB, { recursive: true });
  const master = join(OUT, "websolt-film-master-4k.mp4");
  const scale = "scale=1920:1080:flags=lanczos";
  await ffmpeg(["-i", master, "-vf", scale, "-c:v", "libx264", "-preset", "slow", "-crf", "26", "-maxrate", "3.5M", "-bufsize", "7M", "-pix_fmt", "yuv420p", "-profile:v", "high", "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", join(PUB, "websolt-demo.mp4")]).done;
  await ffmpeg(["-i", master, "-vf", scale, "-c:v", "libvpx-vp9", "-b:v", "0", "-crf", "38", "-row-mt", "1", "-deadline", "good", "-cpu-used", "2", "-c:a", "libopus", "-b:a", "112k", join(PUB, "websolt-demo.webm")]).done;
  console.log("versions web dans", PUB);
} else if (mode === "poster") {
  // Poster : un beau plan de la planète (sans texte), en 1920×1080 WebP + JPEG de secours.
  mkdirSync(PUB, { recursive: true });
  const t = Number(arg("--t", 3.0));
  const { browser, page } = await openFilm(1, "&poster");
  await page.evaluate((x) => window.film.seek(x), t);
  const png = join(OUT, "poster.png");
  await page.screenshot({ path: png, type: "png" });
  await browser.close();
  srv.close();
  await ffmpeg(["-i", png, "-c:v", "libwebp", "-quality", "86", join(PUB, "websolt-demo-poster.webp")]).done;
  await ffmpeg(["-i", png, "-q:v", "3", join(PUB, "websolt-demo-poster.jpg")]).done;
  console.log("poster", t);
}
