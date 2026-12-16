import sharp from "sharp";
import { readFileSync, writeFileSync } from "node:fs";
const root = process.argv[2];
const svg = readFileSync(`${root}/src/app/icon.svg`);
// apple-icon : fond ivoire plein (iOS n'accepte pas la transparence), marge
const inner = await sharp(svg, { density: 600 }).resize(132, 132, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
await sharp({ create: { width: 180, height: 180, channels: 4, background: "#F7F2EC" } })
  .composite([{ input: inner, gravity: "center" }]).png().toFile(`${root}/src/app/apple-icon.png`);
// favicon.ico : PNG 16/32/48 encapsulés
const sizes = [16, 32, 48];
const pngs = await Promise.all(sizes.map((s) => sharp(svg, { density: 600 }).resize(s, s).png().toBuffer()));
const header = Buffer.alloc(6); header.writeUInt16LE(0, 0); header.writeUInt16LE(1, 2); header.writeUInt16LE(sizes.length, 4);
let offset = 6 + 16 * sizes.length; const dirs = [];
pngs.forEach((png, i) => { const d = Buffer.alloc(16); d.writeUInt8(sizes[i], 0); d.writeUInt8(sizes[i], 1); d.writeUInt8(0, 2); d.writeUInt8(0, 3); d.writeUInt16LE(1, 4); d.writeUInt16LE(32, 6); d.writeUInt32LE(png.length, 8); d.writeUInt32LE(offset, 12); offset += png.length; dirs.push(d); });
writeFileSync(`${root}/src/app/favicon.ico`, Buffer.concat([header, ...dirs, ...pngs]));
console.log("ok");
