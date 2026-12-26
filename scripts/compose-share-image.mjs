#!/usr/bin/env node
/**
 * compose-share-image.mjs
 * Renders public/share-card.jpg (1200x630), the image Discord and other apps show
 * when the card's link is pasted. Reuses the storefront's own banner illustration,
 * the greeting in siteConfig.ts, and each game's main capsule (no AI art).
 *
 * Re-run after changing the games, the greeting, or the banner art:
 *   npm run compose-share-image
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import { launchBrowser } from './browser-helper.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'public', 'share-card.jpg');

const escapeHtml = (text) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const server = await createServer({
  root: ROOT,
  logLevel: 'error',
  server: { host: '127.0.0.1', port: 0 },
});
let browser;
try {
  await server.listen();
  const origin = `http://127.0.0.1:${server.httpServer.address().port}`;
  const { siteConfig } = await server.ssrLoadModule('/src/data/siteConfig.ts');

  const slugs = fs
    .readdirSync(path.join(ROOT, 'src/data/games'))
    .filter((file) => file.endsWith('.json'))
    .map((file) => path.basename(file, '.json'));

  browser = await launchBrowser();
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.goto(origin);
  const scene = await page
    .locator('svg[viewBox="0 0 1280 390"]')
    .evaluate((svg) => svg.outerHTML);

  const capsules = slugs
    .map((slug) => {
      const manifest = JSON.parse(
        fs.readFileSync(path.join(ROOT, 'src/data/games', `${slug}.json`), 'utf8'),
      );
      const relPath = (manifest.assets?.mainCapsule || `games/${slug}/main-capsule.webp`).replace(
        /^\/+/,
        '',
      );
      return `<img src="${origin}/${relPath}" alt="">`;
    })
    .join('');

  await page.setContent(`<!doctype html>
<style>
  * { box-sizing: border-box; margin: 0; }
  body { width: 1200px; height: 630px; overflow: hidden; position: relative; background: #0c1f36;
    font-family: "Motiva Sans", Inter, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; color: #fff; text-align: center; }
  body > svg { position: absolute; left: -40px; top: 0; width: 1280px; height: 390px; }
  .snow { position: absolute; inset: 384px 0 0; background: linear-gradient(#c5e0f3, #9cc3e0); }
  .copy { position: absolute; top: 184px; left: 270px; width: 660px; padding: 34px 20px 36px;
    background: #0c1a2b; border: 1px solid rgba(102, 192, 244, .4); border-radius: 4px; }
  h1 { font-size: 72px; white-space: nowrap; line-height: 1.02; font-weight: 900; letter-spacing: -.03em; }
  p { margin-top: 14px; font-size: 29px; font-weight: 700; color: #ffd166; }
  .games { position: absolute; left: 30px; right: 30px; bottom: 34px; display: flex; gap: 16px; }
  .games img { flex: 1; min-width: 0; aspect-ratio: 1232 / 706; object-fit: cover; border-radius: 4px;
    border: 3px solid #fff; box-shadow: 0 8px 20px rgba(7, 20, 38, .45); }
</style>
${scene}
<div class="snow"></div>
<div class="copy">
  <h1>${escapeHtml(siteConfig.giftNoteHeading)}</h1>
  <p>${slugs.length} free games made for our group</p>
</div>
<div class="games">${capsules}</div>`);
  await page.evaluate(() => Promise.all([...document.images].map((img) => img.decode())));
  await page.screenshot({ path: OUT, type: 'jpeg', quality: 90, animations: 'disabled' });
  console.log(`Wrote ${path.relative(ROOT, OUT)} (${Math.round(fs.statSync(OUT).size / 1024)} KB)`);
} finally {
  await browser?.close();
  await server.close();
}
