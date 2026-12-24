#!/usr/bin/env node
/**
 * compose-assets.mjs
 * Programmatically renders every official Steamworks graphic slot using REAL captured
 * gameplay screenshots, real game sprites/icons, and bespoke HTML/CSS/SVG templates
 * (zero text-to-image AI generation).
 *
 * Outputs into public/games/<slug>/:
 *   - hero.png            (1920x620)  Artwork-only wide hero banner (NO text)
 *   - logo.png            (1000x280)  Transparent stylized game logotype overlay
 *   - library-capsule.png (600x900)   Vertical 2:3 Library shelf cover art
 *   - header.png          (920x430)   Store header & Recent Games capsule
 *   - main-capsule.png    (1232x706)  Winter Sale Featured Carousel capsule
 *   - small-capsule.png   (462x174)   Compact Store thumbnail
 *   - icon.png            (64x64)     Crisp Library sidebar icon
 *
 * Usage:
 *   node scripts/compose-assets.mjs --design staging/<slug>/design.json
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { launchBrowser } from './browser-helper.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function parseArgs(argv) {
  const args = { design: '' };
  for (let i = 2; i < argv.length; i++) {
    if (argv[i] === '--design' && argv[i + 1]) {
      args.design = argv[i + 1];
      i++;
    }
  }
  return args;
}

function fileToDataUri(filePath) {
  if (!filePath) return '';
  const abs = path.isAbsolute(filePath) ? filePath : path.resolve(ROOT, filePath);
  if (!fs.existsSync(abs)) {
    throw new Error(`Asset input file not found: ${abs}`);
  }
  const ext = path.extname(abs).toLowerCase();
  const mime =
    ext === '.png'
      ? 'image/png'
      : ext === '.jpg' || ext === '.jpeg'
        ? 'image/jpeg'
        : ext === '.webp'
          ? 'image/webp'
          : ext === '.svg'
            ? 'image/svg+xml'
            : ext === '.woff'
              ? 'font/woff'
              : ext === '.woff2'
                ? 'font/woff2'
                : ext === '.ttf'
                  ? 'font/ttf'
                  : 'application/octet-stream';
  const buf = fs.readFileSync(abs);
  return `data:${mime};base64,${buf.toString('base64')}`;
}

function buildFontFaceCss(customFontPath) {
  if (!customFontPath) return '';
  const fontUri = fileToDataUri(customFontPath);
  const ext = path.extname(customFontPath).toLowerCase();
  const fmt = ext === '.woff2' ? 'woff2' : ext === '.ttf' ? 'truetype' : 'woff';
  return `<style>@font-face{font-family:'GameCustomDisplay';src:url('${fontUri}') format('${fmt}');font-weight:100 900;font-style:normal;}</style>`;
}

function buildAtlasIconCss(iconUri, iconCrop) {
  if (!iconUri) return '';
  if (!iconCrop) {
    return `background:url('${iconUri}') center/cover no-repeat;`;
  }
  const cols = iconCrop.cols || 2;
  const rows = iconCrop.rows || 2;
  const col = iconCrop.col || 0;
  const row = iconCrop.row || 0;
  const posX = cols > 1 ? (col / (cols - 1)) * 100 : 0;
  const posY = rows > 1 ? (row / (rows - 1)) * 100 : 0;
  return `background:url('${iconUri}') ${posX}% ${posY}%/${cols * 100}% ${rows * 100}% no-repeat;`;
}

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getThemeFont(style = 'arcade') {
  switch (style) {
    case 'retro':
      return `'Consolas', 'Courier New', monospace`;
    case 'editorial':
      return `'Georgia', 'Times New Roman', serif`;
    case 'tactical':
      return `'Bahnschrift', 'Segoe UI', 'Arial', sans-serif`;
    case 'cozy':
      return `'Trebuchet MS', 'Segoe UI', sans-serif`;
    case 'arcade':
    default:
      return `'Segoe UI', 'Arial', system-ui, sans-serif`;
  }
}

function buildHeroHtml({ heroUri, heroPosition = 'center', cropZoom = 1.08, accent, secondary, bgDark }) {
  return `<!doctype html><html><body style="margin:0;width:1920px;height:620px;overflow:hidden;position:relative;background:${bgDark};">
    <img src="${heroUri}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:${heroPosition};transform:scale(${cropZoom});filter:saturate(1.15) contrast(1.06);" />
    <div style="position:absolute;inset:0;background:radial-gradient(ellipse at 68% 42%, transparent 25%, ${bgDark}cc 100%);"></div>
    <div style="position:absolute;inset:0;background:linear-gradient(90deg, ${bgDark}e8 0%, ${bgDark}66 36%, transparent 68%, ${bgDark}aa 100%);"></div>
    <div style="position:absolute;inset:0;background:linear-gradient(180deg, ${accent}22 0%, transparent 32%, ${bgDark}d8 100%);"></div>
    <div style="position:absolute;bottom:0;left:0;right:0;height:4px;background:linear-gradient(90deg, ${accent}, ${secondary}, transparent);"></div>
  </body></html>`;
}

function buildLogoHtml({ title, subtitle, accent, secondary, fontFamily, fontCss = '', iconUri, iconCrop }) {
  const words = title.trim().split(/\s+/);
  const titleSize = title.length > 18 ? 72 : title.length > 12 ? 88 : 108;
  const highlighted =
    words.length > 1
      ? `<span style="color:#ffffff;">${escapeHtml(words.slice(0, -1).join(' '))}</span> <span style="background:linear-gradient(180deg, #ffffff 0%, ${accent} 55%, ${secondary} 100%);-webkit-background-clip:text;-webkit-text-fill-color:transparent;">${escapeHtml(words[words.length - 1])}</span>`
      : `<span style="background:linear-gradient(180deg, #fffaf0 0%, ${accent} 62%, ${secondary} 100%);-webkit-background-clip:text;-webkit-text-fill-color:transparent;">${escapeHtml(title)}</span>`;

  return `<!doctype html><html><head>${fontCss}</head><body style="margin:0;width:1000px;height:280px;background:transparent;display:flex;align-items:center;padding:0 24px;box-sizing:border-box;font-family:${fontFamily};">
    <div style="display:flex;align-items:center;gap:24px;filter:drop-shadow(0 8px 18px rgba(0,0,0,0.92)) drop-shadow(0 2px 4px rgba(0,0,0,0.98));">
      ${iconUri ? `<div style="width:112px;height:112px;flex-shrink:0;${buildAtlasIconCss(iconUri, iconCrop)}filter:drop-shadow(0 0 18px ${accent}66);"></div>` : ''}
      <div>
        <div style="font-size:${titleSize}px;font-weight:900;line-height:0.95;letter-spacing:0.06em;text-transform:uppercase;-webkit-text-stroke:1.5px rgba(8,10,14,0.75);">
          ${highlighted}
        </div>
        ${
          subtitle
            ? `<div style="margin-top:10px;display:inline-flex;align-items:center;gap:12px;font-family:${fontFamily};font-size:22px;font-weight:600;letter-spacing:0.26em;text-transform:uppercase;color:#efe6d5;text-shadow:0 2px 10px rgba(0,0,0,0.96);">
                <span style="width:34px;height:2px;background:${accent};display:inline-block;"></span>
                ${escapeHtml(subtitle)}
              </div>`
            : ''
        }
      </div>
    </div>
  </body></html>`;
}

function buildLibraryCapsuleHtml({ coverUri, coverPosition = 'center', cropZoom = 1.08, secondaryUri, title, subtitle, accent, secondary, bgDark, fontFamily, fontCss = '' }) {
  const titleSize = title.length > 16 ? 50 : 66;
  return `<!doctype html><html><head>${fontCss}</head><body style="margin:0;width:600px;height:900px;overflow:hidden;position:relative;background:${bgDark};font-family:${fontFamily};">
    <img src="${coverUri}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:${coverPosition};transform:scale(${cropZoom});filter:saturate(1.18) contrast(1.06);" />
    <div style="position:absolute;inset:0;background:linear-gradient(180deg, ${bgDark}88 0%, transparent 28%, transparent 52%, ${bgDark}ee 84%, ${bgDark} 100%);"></div>
    <div style="position:absolute;inset:14px;border:1px solid ${accent}44;pointer-events:none;"></div>
    ${
      secondaryUri
        ? `<div style="position:absolute;top:28px;right:28px;width:176px;height:102px;border-radius:4px;overflow:hidden;border:2px solid ${accent}cc;box-shadow:0 12px 26px rgba(0,0,0,0.65);transform:rotate(2deg);">
            <img src="${secondaryUri}" style="width:100%;height:100%;object-fit:cover;" />
          </div>`
        : ''
    }
    <div style="position:absolute;left:34px;right:34px;bottom:42px;">
      <div style="width:64px;height:4px;background:linear-gradient(90deg, ${accent}, ${secondary});margin-bottom:16px;border-radius:2px;"></div>
      <div style="font-size:${titleSize}px;font-weight:900;line-height:0.98;letter-spacing:0.06em;text-transform:uppercase;color:#fffaf0;text-shadow:0 6px 20px rgba(0,0,0,0.95);">
        ${escapeHtml(title)}
      </div>
      ${
        subtitle
          ? `<div style="margin-top:12px;font-family:${fontFamily};font-size:18px;font-weight:600;letter-spacing:0.22em;text-transform:uppercase;color:${accent};text-shadow:0 2px 10px rgba(0,0,0,0.95);">
              ${escapeHtml(subtitle)}
            </div>`
          : ''
      }
    </div>
  </body></html>`;
}

function buildWideCapsuleHtml({ width, height, coverUri, coverPosition = 'center', cropZoom = 1.12, title, subtitle, accent, secondary, bgDark, fontFamily, fontCss = '', compact = false }) {
  const titleSize = compact ? (title.length > 16 ? 30 : 38) : width >= 1200 ? (title.length > 16 ? 68 : 88) : title.length > 16 ? 50 : 66;
  const pad = compact ? 22 : width >= 1200 ? 52 : 36;
  return `<!doctype html><html><head>${fontCss}</head><body style="margin:0;width:${width}px;height:${height}px;overflow:hidden;position:relative;background:${bgDark};font-family:${fontFamily};">
    <img src="${coverUri}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:${coverPosition};transform:scale(${cropZoom});filter:saturate(1.16) contrast(1.06);" />
    <div style="position:absolute;inset:0;background:linear-gradient(90deg, ${bgDark}f0 0%, ${bgDark}b5 42%, ${bgDark}22 76%, transparent 100%);"></div>
    <div style="position:absolute;inset:0;background:linear-gradient(180deg, transparent 40%, ${bgDark}cc 100%);"></div>
    <div style="position:absolute;left:0;top:0;bottom:0;width:${compact ? 5 : 8}px;background:linear-gradient(180deg, ${accent}, ${secondary});"></div>
    <div style="position:absolute;left:${pad}px;right:${pad}px;bottom:${compact ? 18 : Math.round(pad * 0.85)}px;max-width:74%;">
      <div style="font-size:${titleSize}px;font-weight:900;line-height:0.98;letter-spacing:0.06em;text-transform:uppercase;color:#fffaf0;text-shadow:0 5px 18px rgba(0,0,0,0.95);">
        ${escapeHtml(title)}
      </div>
      ${
        subtitle && !compact
          ? `<div style="margin-top:10px;font-family:${fontFamily};font-size:${width >= 1200 ? 22 : 17}px;font-weight:600;letter-spacing:0.22em;text-transform:uppercase;color:${accent};text-shadow:0 2px 10px rgba(0,0,0,0.95);">
              ${escapeHtml(subtitle)}
            </div>`
          : ''
      }
    </div>
  </body></html>`;
}

function buildIconHtml({ title, accent, secondary, bgDark, iconUri, iconCrop, monogram }) {
  if (iconUri) {
    return `<!doctype html><html><body style="margin:0;width:64px;height:64px;overflow:hidden;background:radial-gradient(circle at center, #1e232c, ${bgDark});border-radius:10px;display:flex;align-items:center;justify-content:center;border:1.5px solid ${accent}88;box-sizing:border-box;">
      <div style="width:54px;height:54px;${buildAtlasIconCss(iconUri, iconCrop)}filter:drop-shadow(0 2px 5px rgba(0,0,0,0.9));"></div>
    </body></html>`;
  }
  const letters =
    monogram ||
    title
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() || '')
      .join('');
  return `<!doctype html><html><body style="margin:0;width:64px;height:64px;overflow:hidden;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg, ${bgDark} 0%, ${secondary} 100%);border-radius:10px;box-sizing:border-box;border:3px solid ${accent};font-family:'Segoe UI Black',sans-serif;">
    <span style="font-size:28px;font-weight:900;color:#ffffff;letter-spacing:-0.03em;text-shadow:0 2px 6px rgba(0,0,0,0.75);">${escapeHtml(letters)}</span>
  </body></html>`;
}

async function renderHtmlToPng(browser, html, width, height, outPath, omitBackground = false) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
  await page.setContent(html, { waitUntil: 'load' });
  await page.screenshot({ path: outPath, omitBackground });
  await page.close();
  console.log(`  [asset] ${path.relative(ROOT, outPath)} (${width}x${height})`);
}

async function main() {
  const args = parseArgs(process.argv);
  if (!args.design) {
    console.error('Usage: node scripts/compose-assets.mjs --design staging/<slug>/design.json');
    process.exit(1);
  }

  const designPath = path.resolve(ROOT, args.design);
  const design = JSON.parse(fs.readFileSync(designPath, 'utf8'));
  const {
    slug,
    title,
    subtitle = '',
    accent = '#66c0f4',
    secondary = '#1b5f9e',
    bgDark = '#0b1420',
    theme = 'arcade',
    monogram = '',
    heroImage,
    coverImage,
    secondaryImage,
    iconImage,
    iconCrop = null,
    customFontPath = '',
    heroPosition = 'center',
    coverPosition = 'center',
    cropZoom = 1.14,
  } = design;

  if (!slug || !title) {
    throw new Error('design.json must specify at least "slug" and "title"');
  }

  const outDir = path.join(ROOT, 'public', 'games', slug);
  const shotsDir = path.join(outDir, 'screenshots');
  fs.mkdirSync(outDir, { recursive: true });

  // Fall back automatically to captured screenshots if specific images weren't pinned
  const existingShots = fs.existsSync(shotsDir)
    ? fs
        .readdirSync(shotsDir)
        .filter((f) => /\.(png|jpe?g|webp)$/i.test(f))
        .sort()
        .map((f) => path.join(shotsDir, f))
    : [];

  const resolvedHero = heroImage || existingShots[0];
  const resolvedCover = coverImage || existingShots[1] || existingShots[0];
  const resolvedSecondary =
    secondaryImage === null || secondaryImage === ''
      ? ''
      : secondaryImage || existingShots[2] || '';

  if (!resolvedHero || !resolvedCover) {
    throw new Error(
      `No gameplay screenshots found for "${slug}". Run scripts/capture-game.mjs first or provide heroImage/coverImage in design.json.`,
    );
  }

  const heroUri = fileToDataUri(resolvedHero);
  const coverUri = fileToDataUri(resolvedCover);
  const secondaryUri = resolvedSecondary ? fileToDataUri(resolvedSecondary) : '';
  const iconUri = iconImage ? fileToDataUri(iconImage) : '';
  const fontCss = buildFontFaceCss(customFontPath);
  const fontFamily = customFontPath
    ? `'GameCustomDisplay', ${getThemeFont(theme)}`
    : getThemeFont(theme);

  console.log(`Composing official Steam graphic assets for "${title}" (${slug})...`);
  const browser = await launchBrowser();

  try {
    await renderHtmlToPng(
      browser,
      buildHeroHtml({ heroUri, heroPosition, cropZoom, accent, secondary, bgDark }),
      1920,
      620,
      path.join(outDir, 'hero.png'),
    );

    await renderHtmlToPng(
      browser,
      buildLogoHtml({ title, subtitle, accent, secondary, fontFamily, fontCss, iconUri, iconCrop }),
      1000,
      280,
      path.join(outDir, 'logo.png'),
      true,
    );

    await renderHtmlToPng(
      browser,
      buildLibraryCapsuleHtml({
        coverUri,
        coverPosition,
        cropZoom,
        secondaryUri,
        title,
        subtitle,
        accent,
        secondary,
        bgDark,
        fontFamily,
        fontCss,
      }),
      600,
      900,
      path.join(outDir, 'library-capsule.png'),
    );

    await renderHtmlToPng(
      browser,
      buildWideCapsuleHtml({
        width: 920,
        height: 430,
        coverUri,
        coverPosition,
        cropZoom,
        title,
        subtitle,
        accent,
        secondary,
        bgDark,
        fontFamily,
        fontCss,
      }),
      920,
      430,
      path.join(outDir, 'header.png'),
    );

    await renderHtmlToPng(
      browser,
      buildWideCapsuleHtml({
        width: 1232,
        height: 706,
        coverUri: heroUri,
        coverPosition: heroPosition,
        cropZoom,
        title,
        subtitle,
        accent,
        secondary,
        bgDark,
        fontFamily,
        fontCss,
      }),
      1232,
      706,
      path.join(outDir, 'main-capsule.png'),
    );

    await renderHtmlToPng(
      browser,
      buildWideCapsuleHtml({
        width: 462,
        height: 174,
        coverUri,
        coverPosition,
        cropZoom,
        title,
        subtitle,
        accent,
        secondary,
        bgDark,
        fontFamily,
        fontCss,
        compact: true,
      }),
      462,
      174,
      path.join(outDir, 'small-capsule.png'),
    );

    await renderHtmlToPng(
      browser,
      buildIconHtml({ title, accent, secondary, bgDark, iconUri, iconCrop, monogram }),
      64,
      64,
      path.join(outDir, 'icon.png'),
      true,
    );
  } finally {
    await browser.close();
  }

  console.log(`All 7 Steam visual assets generated in public/games/${slug}/!`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
