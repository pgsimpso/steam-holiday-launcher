#!/usr/bin/env node
/**
 * optimize-images.mjs
 * Converts all heavy PNG assets under public/games/<slug>/ into crisp WebP files
 * and generates lightweight 360x202 WebP thumbnails under screenshots/thumbs/
 * for ultra-fast storefront & carousel loading.
 *
 * Updates src/data/games/<slug>.json automatically and removes old .png duplicates.
 *
 * Usage:
 *   node scripts/optimize-images.mjs --all
 *   node scripts/optimize-images.mjs --slug ashfall
 */
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function runFfmpeg(args) {
  const res = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', ...args], {
    encoding: 'utf8',
  });
  if (res.status !== 0) {
    throw new Error(`ffmpeg failed (${res.status}): ${res.stderr}`);
  }
}

function convertToWebp(inFile, outFile, { alpha = false, quality = 82, scale = '' } = {}) {
  const args = ['-i', inFile];
  if (scale) args.push('-vf', scale);
  args.push('-c:v', 'libwebp', '-compression_level', '6', '-quality', String(quality));
  if (alpha) {
    args.push('-pix_fmt', 'yuva420p');
  }
  args.push(outFile);
  runFfmpeg(args);
}

function optimizeGame(slug) {
  const manifestPath = path.join(ROOT, 'src', 'data', 'games', `${slug}.json`);
  if (!fs.existsSync(manifestPath)) {
    throw new Error(`Manifest not found: ${manifestPath}`);
  }
  const game = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const gameDir = path.join(ROOT, 'public', 'games', slug);
  const thumbsDir = path.join(gameDir, 'screenshots', 'thumbs');
  fs.mkdirSync(thumbsDir, { recursive: true });

  let bytesBefore = 0;
  let bytesAfter = 0;
  const toDelete = [];

  const assetKeys = [
    { key: 'hero', alpha: false, quality: 82 },
    { key: 'logo', alpha: true, quality: 90 },
    { key: 'libraryCapsule', alpha: false, quality: 82 },
    { key: 'header', alpha: false, quality: 82 },
    { key: 'mainCapsule', alpha: false, quality: 82 },
    { key: 'smallCapsule', alpha: false, quality: 82 },
    { key: 'icon', alpha: true, quality: 92 },
  ];

  for (const { key, alpha, quality } of assetKeys) {
    const rel = game.assets?.[key];
    if (!rel) continue;
    const absIn = path.join(ROOT, 'public', rel.replace(/^\/+/, ''));
    if (!fs.existsSync(absIn)) continue;

    bytesBefore += fs.statSync(absIn).size;

    if (absIn.toLowerCase().endsWith('.png')) {
      const relOut = rel.replace(/\.png$/i, '.webp');
      const absOut = path.join(ROOT, 'public', relOut.replace(/^\/+/, ''));
      convertToWebp(absIn, absOut, { alpha, quality });
      bytesAfter += fs.statSync(absOut).size;
      game.assets[key] = relOut;
      toDelete.push(absIn);
    } else {
      bytesAfter += fs.statSync(absIn).size;
    }
  }

  // Screenshots -> crisp 1280px-max WebP + tiny 360x202 WebP thumbnails!
  const shots = game.assets?.screenshots ?? [];
  const nextShots = [];
  const nextThumbs = [];

  for (const rel of shots) {
    const absIn = path.join(ROOT, 'public', rel.replace(/^\/+/, ''));
    if (!fs.existsSync(absIn)) continue;

    bytesBefore += fs.statSync(absIn).size;

    const baseName = path.basename(rel, path.extname(rel));
    const relWebp = `games/${slug}/screenshots/${baseName}.webp`;
    const absWebp = path.join(ROOT, 'public', relWebp);
    const relThumb = `games/${slug}/screenshots/thumbs/${baseName}.webp`;
    const absThumb = path.join(ROOT, 'public', relThumb);

    if (absIn.toLowerCase().endsWith('.png')) {
      convertToWebp(absIn, absWebp, {
        alpha: false,
        quality: 82,
        scale: "scale='min(1280,iw)':-2:flags=lanczos",
      });
      toDelete.push(absIn);
    }
    convertToWebp(fs.existsSync(absWebp) ? absWebp : absIn, absThumb, {
      alpha: false,
      quality: 76,
      scale: 'scale=360:202:force_original_aspect_ratio=increase:flags=lanczos,crop=360:202',
    });

    bytesAfter += fs.statSync(absWebp).size + fs.statSync(absThumb).size;
    nextShots.push(relWebp);
    nextThumbs.push(relThumb);
  }

  game.assets.screenshots = nextShots;
  game.assets.screenshotThumbs = nextThumbs;

  // Poster JPEG -> WebP too for faster Store video preload
  if (game.assets?.trailerPoster) {
    const relP = game.assets.trailerPoster;
    const absP = path.join(ROOT, 'public', relP.replace(/^\/+/, ''));
    if (fs.existsSync(absP) && /\.(jpe?g|png)$/i.test(absP)) {
      bytesBefore += fs.statSync(absP).size;
      const relOut = relP.replace(/\.(jpe?g|png)$/i, '.webp');
      const absOut = path.join(ROOT, 'public', relOut.replace(/^\/+/, ''));
      convertToWebp(absP, absOut, { alpha: false, quality: 80 });
      bytesAfter += fs.statSync(absOut).size;
      game.assets.trailerPoster = relOut;
      toDelete.push(absP);
    }
  }

  fs.writeFileSync(manifestPath, `${JSON.stringify(game, null, 2)}\n`, 'utf8');

  for (const oldFile of toDelete) {
    if (fs.existsSync(oldFile)) fs.unlinkSync(oldFile);
  }

  const ratio = bytesAfter > 0 ? (bytesBefore / bytesAfter).toFixed(1) : '1.0';
  console.log(
    `[OPT] ${slug}: ${(bytesBefore / 1024 / 1024).toFixed(2)} MB -> ${(bytesAfter / 1024 / 1024).toFixed(2)} MB (${ratio}x smaller!)`,
  );
  return { bytesBefore, bytesAfter };
}

function main() {
  const argv = process.argv.slice(2);
  let slugs = [];
  if (argv.includes('--all')) {
    const dir = path.join(ROOT, 'src', 'data', 'games');
    slugs = fs
      .readdirSync(dir)
      .filter((f) => f.endsWith('.json'))
      .map((f) => f.replace(/\.json$/, ''));
  } else {
    const idx = argv.indexOf('--slug');
    if (idx !== -1 && argv[idx + 1]) slugs = [argv[idx + 1]];
  }

  if (slugs.length === 0) {
    console.error('Usage: node scripts/optimize-images.mjs --slug <slug> | --all');
    process.exit(1);
  }

  let totalBefore = 0;
  let totalAfter = 0;
  for (const slug of slugs) {
    const { bytesBefore, bytesAfter } = optimizeGame(slug);
    totalBefore += bytesBefore;
    totalAfter += bytesAfter;
  }

  console.log(
    `TOTAL IMAGE PAYLOAD: ${(totalBefore / 1024 / 1024).toFixed(2)} MB -> ${(totalAfter / 1024 / 1024).toFixed(2)} MB (${(totalBefore / Math.max(1, totalAfter)).toFixed(1)}x smaller!)`,
  );
}

main();
