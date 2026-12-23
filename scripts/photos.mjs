/*
 * Compresses every photograph ahead of time. Runs by itself before `npm run dev` and `npm run build`, and
 * only does what is new or changed; on its own: `npm run photos`.
 *
 * Next.js would compress each size when the first visitor asks for it, which takes seconds on a small
 * server, and the loader waits for it. Here every size is ready before anyone asks.
 *
 * Reads public/*.jpg and public/photos/*.jpg (the masters, never sent to a visitor), writes
 * public/photos/web/ and lib/photo-files.json, which lib/photo-loader.ts reads.
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { availableParallelism } from "node:os";
import { basename, join } from "node:path";
import sharp from "sharp"; // comes with Next.js

/** Every file keeps at least this much of its master's detail (SSIM, 1 is identical), at the smallest size that does. */
const KEEP = 0.95;
/** Below this variance a spot is smooth (sky, water, wall) and what differs there is grain: unseen, but it can triple a file. */
const GRAIN = 36;
/**
 * Tried from the smallest up. Below 50, skies and dark water start to band, whatever the score says; above 66
 * a file grows by a third for the last half percent.
 */
const QUALITIES = [50, 53, 56, 59, 62, 66];
/** The same widths as images.deviceSizes in next.config.ts. A photograph is never enlarged. */
const WIDTHS = [640, 750, 1080, 1200, 1440, 1920, 2560, 3840];
/** The one file for browsers without AVIF. */
const FALLBACK = { width: 1600, quality: 80 };

const OUT = "public/photos/web";
const LIST = "lib/photo-files.json";
const SETTINGS = JSON.stringify([KEEP, QUALITIES, WIDTHS, FALLBACK, GRAIN, 2]);

// Four photographs at a time (Node's own limit), a few threads each.
sharp.concurrency(Math.max(1, Math.floor(availableParallelism() / 5)));

/** Structural similarity of two greyscale images where `a`, the master, has detail: 8 px windows, 4 px apart. */
const ssim = (a, b, w, h) => {
  let sum = 0, n = 0;
  for (let y = 0; y + 8 <= h; y += 4)
    for (let x = 0; x + 8 <= w; x += 4) {
      let A = 0, B = 0, AA = 0, BB = 0, AB = 0;
      for (let j = 0; j < 8; j++)
        for (let i = 0, o = (y + j) * w + x; i < 8; i++, o++) {
          const p = a[o], q = b[o];
          A += p; B += q; AA += p * p; BB += q * q; AB += p * q;
        }
      const ma = A / 64, mb = B / 64;
      const va = AA / 64 - ma * ma;
      if (va < GRAIN) continue;
      const vb = BB / 64 - mb * mb, c = AB / 64 - ma * mb;
      sum += ((2 * ma * mb + 6.5025) * (2 * c + 58.5225)) / ((ma * ma + mb * mb + 6.5025) * (va + vb + 58.5225));
      n++;
    }
  return n ? sum / n : 1;
};
const grey = (image) => image.removeAlpha().toColourspace("b-w").raw().toBuffer();

/** One width of a photograph, and how to try a quality on it. */
async function sized(master, width) {
  const { data, info } = await sharp(master).rotate().resize({ width }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const raw = { raw: { width: info.width, height: info.height, channels: info.channels } };
  const wanted = await grey(sharp(data, raw));
  return async (n) => {
    const file = await sharp(data, raw).avif({ quality: QUALITIES[n], effort: 4 }).toBuffer();
    return { n, file, score: ssim(wanted, await grey(sharp(file)), info.width, info.height) };
  };
}

/** The lowest quality around `n` that keeps enough. */
const enough = async (attempt, n) => {
  let got = await attempt(n);
  if (got.score < KEEP) {
    while (got.score < KEEP && got.n < QUALITIES.length - 1) got = await attempt(got.n + 1);
    return got;
  }
  while (got.n > 0) {
    const less = await attempt(got.n - 1);
    if (less.score < KEEP) break;
    got = less;
  }
  return got;
};

mkdirSync(OUT, { recursive: true });
const before = existsSync(LIST) ? JSON.parse(readFileSync(LIST, "utf8")) : {};
const masters = ["public", "public/photos"].flatMap((dir) => readdirSync(dir).filter((f) => /\.jpe?g$/i.test(f)).map((f) => join(dir, f)));
const list = {};
/** Safe in an address and the same on every system, whatever the photograph is called. lib/photo-loader.ts does the same. */
const slug = (path) => basename(path).replace(/\.\w+$/, "").toLowerCase().replace(/[^a-z0-9]+/g, "-");
for (const path of masters) {
  const twin = masters.find((p) => p !== path && slug(p) === slug(path));
  if (twin) throw new Error(`${path} and ${twin} would get the same name: rename one of them.`);
}

const one = async (path) => {
  const name = slug(path);
  const master = readFileSync(path);
  const v = createHash("sha256").update(master).update(SETTINGS).digest("hex").slice(0, 8);
  const { width } = await sharp(master).metadata();
  const w = [...WIDTHS.filter((x) => x < width), Math.min(width, WIDTHS.at(-1))];
  list[name] = { v, w };
  if (before[name]?.v === v && w.every((x) => existsSync(`${OUT}/${name}.${v}-${x}.avif`)) && existsSync(`${OUT}/${name}.${v}.webp`)) return;
  const made = [];
  // The quality is found on a middle size, then every size starts from there.
  const { n: start } = await enough(await sized(master, Math.min(1200, width)), 0);
  for (const x of w) {
    const { n, file, score } = await enough(await sized(master, x), start);
    writeFileSync(`${OUT}/${name}.${v}-${x}.avif`, file);
    made.push(`${x}: ${Math.round(file.length / 1024)}KB ${(score * 100).toFixed(1)}% q${QUALITIES[n]}`);
  }
  await sharp(master).rotate().resize({ width: FALLBACK.width, withoutEnlargement: true }).webp({ quality: FALLBACK.quality }).toFile(`${OUT}/${name}.${v}.webp`);
  console.log(`${name} (${Math.round(master.length / 1024)}KB)  ${made.join(" | ")}`);
};
const queue = [...masters];
await Promise.all(Array.from({ length: 4 }, async () => { while (queue.length) await one(queue.shift()); }));

// Files of photographs that were changed or removed.
const current = new Set(Object.entries(list).flatMap(([n, { v, w }]) => [`${n}.${v}.webp`, ...w.map((x) => `${n}.${v}-${x}.avif`)]));
for (const f of readdirSync(OUT)) if (!current.has(f)) rmSync(join(OUT, f));

writeFileSync(LIST, `{\n${Object.keys(list).sort().map((n) => `  ${JSON.stringify(n)}: ${JSON.stringify(list[n])}`).join(",\n")}\n}\n`);
