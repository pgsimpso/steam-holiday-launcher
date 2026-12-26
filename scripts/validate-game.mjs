#!/usr/bin/env node
/**
 * validate-game.mjs
 * Verifies game JSON manifest schema, asset presence, official Steam aspect dimensions,
 * and MP4 trailer stream compatibility.
 *
 * Usage:
 *   node scripts/validate-game.mjs --slug frostbite-dash
 *   node scripts/validate-game.mjs --all
 */
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function readPngDimensions(filePath) {
  const buf = fs.readFileSync(filePath);
  if (buf.length < 24 || buf.readUInt32BE(0) !== 0x89504e47) return null;
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

function readWebpDimensions(filePath) {
  const buf = fs.readFileSync(filePath);
  if (buf.length < 30 || buf.toString('ascii', 0, 4) !== 'RIFF' || buf.toString('ascii', 8, 12) !== 'WEBP') {
    return null;
  }
  const chunk = buf.toString('ascii', 12, 16);
  if (chunk === 'VP8X') {
    const width = 1 + (buf[24] | (buf[25] << 8) | (buf[26] << 16));
    const height = 1 + (buf[27] | (buf[28] << 8) | (buf[29] << 16));
    return { width, height };
  }
  if (chunk === 'VP8 ') {
    // Keyframe start code 9d 01 2a at byte offset 23
    if (buf[23] === 0x9d && buf[24] === 0x01 && buf[25] === 0x2a) {
      const width = buf.readUInt16LE(26) & 0x3fff;
      const height = buf.readUInt16LE(28) & 0x3fff;
      return { width, height };
    }
  }
  if (chunk === 'VP8L') {
    // Lossless bitstream signature 0x2f at offset 20; 14-bit width-1 and 14-bit height-1
    if (buf[20] === 0x2f) {
      const bits = buf.readUInt32LE(21);
      const width = (bits & 0x3fff) + 1;
      const height = ((bits >> 14) & 0x3fff) + 1;
      return { width, height };
    }
  }
  return null;
}

function readImageDimensions(filePath) {
  const lower = filePath.toLowerCase();
  if (lower.endsWith('.png')) return readPngDimensions(filePath);
  if (lower.endsWith('.webp')) return readWebpDimensions(filePath);
  return null;
}

function validateOne(slug) {
  const manifestPath = path.join(ROOT, 'src', 'data', 'games', `${slug}.json`);
  const errors = [];
  const warnings = [];

  if (!fs.existsSync(manifestPath)) {
    return { slug, errors: [`Missing manifest: ${manifestPath}`], warnings };
  }

  const game = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const requiredFields = [
    'slug',
    'appId',
    'title',
    'tagline',
    'playUrl',
    'developer',
    'publisher',
    'releaseDate',
    'shortDescription',
    'assets',
  ];
  for (const field of requiredFields) {
    if (game[field] === undefined || game[field] === '') {
      errors.push(`Missing required manifest field: "${field}"`);
    }
  }

  const expectedDims = {
    hero: [1920, 620],
    libraryCapsule: [600, 900],
    header: [920, 430],
    mainCapsule: [1232, 706],
    smallCapsule: [462, 174],
    icon: [64, 64],
  };

  for (const [key, expected] of Object.entries(expectedDims)) {
    const rel = game.assets?.[key];
    if (!rel) {
      errors.push(`Missing assets.${key}`);
      continue;
    }
    const abs = path.join(ROOT, 'public', rel.replace(/^\/+/, ''));
    if (!fs.existsSync(abs)) {
      errors.push(`Asset file not found: public/${rel}`);
      continue;
    }
    const dims = readImageDimensions(abs);
    if (dims && (dims.width !== expected[0] || dims.height !== expected[1])) {
      warnings.push(
        `assets.${key} is ${dims.width}x${dims.height} (standard Steam target: ${expected[0]}x${expected[1]})`,
      );
    }
  }

  if (!game.assets?.logo) {
    errors.push('Missing assets.logo');
  } else {
    const absLogo = path.join(ROOT, 'public', game.assets.logo.replace(/^\/+/, ''));
    if (!fs.existsSync(absLogo)) errors.push(`Logo not found: public/${game.assets.logo}`);
  }

  const shots = game.assets?.screenshots ?? [];
  if (shots.length === 0) {
    warnings.push('No screenshots listed in assets.screenshots');
  }
  for (const s of shots) {
    const abs = path.join(ROOT, 'public', s.replace(/^\/+/, ''));
    if (!fs.existsSync(abs)) errors.push(`Screenshot not found: public/${s}`);
  }

  for (const t of game.assets?.screenshotThumbs ?? []) {
    const abs = path.join(ROOT, 'public', t.replace(/^\/+/, ''));
    if (!fs.existsSync(abs)) errors.push(`Screenshot thumb not found: public/${t}`);
  }

  const trailerList =
    Array.isArray(game.assets?.trailers) && game.assets.trailers.length > 0
      ? game.assets.trailers.map((t) => t.src)
      : game.assets?.trailer
        ? [game.assets.trailer]
        : [];

  if (trailerList.length > 0) {
    for (const relTrailer of trailerList) {
      const absTrailer = path.join(ROOT, 'public', relTrailer.replace(/^\/+/, ''));
      if (!fs.existsSync(absTrailer)) {
        errors.push(`Trailer file not found: public/${relTrailer}`);
      } else {
        const probe = spawnSync(
          'ffprobe',
          ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=codec_name,pix_fmt', '-of', 'csv=p=0', absTrailer],
          { encoding: 'utf8' },
        );
        if (probe.status === 0) {
          const out = probe.stdout.trim();
          if (!out.includes('yuv420p')) {
            warnings.push(`Trailer ${relTrailer} pixel format (${out}) may not play in all browsers; recommend yuv420p.`);
          }
        }
      }
    }
  } else {
    warnings.push('No trailer configured yet (run scripts/produce-trailer.mjs to add one).');
  }

  return { slug, errors, warnings };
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
    console.error('Usage: node scripts/validate-game.mjs --slug <slug> | --all');
    process.exit(1);
  }

  let hasErrors = false;
  for (const slug of slugs) {
    const res = validateOne(slug);
    if (res.errors.length === 0) {
      console.log(`[PASS] ${slug}`);
    } else {
      hasErrors = true;
      console.error(`[FAIL] ${slug}`);
      res.errors.forEach((e) => console.error(`  - ERROR: ${e}`));
    }
    res.warnings.forEach((w) => console.warn(`  - WARN: ${w}`));
  }

  if (hasErrors) process.exit(1);
}

main();
