/**
 * Resizes and compresses the site photos once, on this computer, so nothing is
 * optimised at request time and no original is deployed.
 *
 *   node scripts/images.mjs <folder with the original photos>
 *
 * Writes public/img/<name>.webp (at most 1600px) and <name>-s.webp (800px), and
 * src/data/images.json, which the Photo component reads for its srcset.
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const src = process.argv[2];
if (!src) { console.error("Usage: node scripts/images.mjs <folder with the original photos>"); process.exit(1); }

const PHOTOS = [
  "bimc-kuta-location", "visa-medical", "dental",
  "emergency-dept",
  "operating-room", "icu-ventilator", "radiology-ct-scan", "lab", "physio",
  "tkr-robotic", "radiology-review",
  "package-arthroscopy", "package-hip-replacement", "package-mcu-ruby", "package-mcu-diamond", "package-mcu-comprehensive",
  "package-std-screening", "package-genomic-test", "package-influenza-vaccination", "package-dental-scaling", "package-dental-date", "package-dental-whitening",
  "inpatient-single-room", "ward-shared", "icu-ward",
];
const out = "public/img";
const manifest = {};
for (const name of PHOTOS) {
  const file = path.join(src, `${name}.webp`);
  const { width } = await sharp(file).metadata();
  const full = Math.min(width, 1600);
  const big = await sharp(file).resize({ width: full }).webp({ quality: 70, effort: 6 }).toFile(`${out}/${name}.webp`);
  const small = full > 1000 ? await sharp(file).resize({ width: 800 }).webp({ quality: 68, effort: 6 }).toFile(`${out}/${name}-s.webp`) : null;
  manifest[name] = [big.width, big.height, small ? 800 : 0];
}
fs.writeFileSync("src/data/images.json", JSON.stringify(manifest));

for (const dir of ["doctors", "insurers"]) fs.mkdirSync(`${out}/${dir}`, { recursive: true });
for (const f of fs.readdirSync(path.join(src, "doctors"))) await sharp(path.join(src, "doctors", f)).resize({ width: 480 }).webp({ quality: 68, effort: 6 }).toFile(`${out}/doctors/${f}`);
// The square logo files carry grey specks in their rounded corners. Those are painted out so the
// empty margin can be trimmed and every logo shown at a similar size.
const used = new Set(JSON.parse(fs.readFileSync("src/data/insurers.json", "utf8")).filter((i) => i.logo).map((i) => path.basename(i.logo)));
for (const f of used) {
  const logo = sharp(path.join(src, "insurers", f)).flatten({ background: "#fff" });
  const { width: w, height: h } = await logo.metadata();
  const dot = { create: { width: 6, height: 6, channels: 3, background: "#fff" } };
  const inner = await logo.composite([[0, 0], [w - 6, 0], [0, h - 6], [w - 6, h - 6]].map(([left, top]) => ({ input: dot, left, top }))).png().toBuffer();
  await sharp(inner).trim({ background: "#fff", threshold: 20 }).resize({ width: 240, height: 120, fit: "inside", withoutEnlargement: true }).webp({ quality: 84, effort: 6 }).toFile(`${out}/insurers/${f}`);
}
const size = (d) => fs.readdirSync(d, { withFileTypes: true }).reduce((n, f) => n + (f.isDirectory() ? size(`${d}/${f.name}`) : fs.statSync(`${d}/${f.name}`).size), 0);
console.log(`${PHOTOS.length} photos, public/img is now ${(size(out) / 1048576).toFixed(2)} MB`);
