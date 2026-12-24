#!/usr/bin/env node
/**
 * capture-game.mjs
 * Launches a live hosted (or local) web game URL in Playwright Chromium to capture:
 *   1. Crisp 16:9 real gameplay screenshots -> public/games/<slug>/screenshots/01.png ...
 *   2. Raw gameplay video clip -> staging/<slug>/raw-gameplay.webm
 *
 * Usage:
 *   node scripts/capture-game.mjs --slug my-game --url https://example.com/game
 *   node scripts/capture-game.mjs --slug my-game --url http://localhost:4173 --scenario staging/my-game/scenario.json
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { launchBrowser } from './browser-helper.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function parseArgs(argv) {
  const args = {
    slug: '',
    url: '',
    scenario: '',
    width: 1280,
    height: 720,
    shots: 4,
    recordVideo: true,
    waitMs: 1200,
    videoName: 'raw-gameplay.webm',
  };
  for (let i = 2; i < argv.length; i++) {
    const k = argv[i];
    const next = argv[i + 1];
    if (k === '--slug' && next) { args.slug = next; i++; }
    else if (k === '--url' && next) { args.url = next; i++; }
    else if (k === '--scenario' && next) { args.scenario = next; i++; }
    else if (k === '--width' && next) { args.width = Number(next); i++; }
    else if (k === '--height' && next) { args.height = Number(next); i++; }
    else if (k === '--shots' && next) { args.shots = Number(next); i++; }
    else if (k === '--wait' && next) { args.waitMs = Number(next); i++; }
    else if (k === '--video-name' && next) { args.videoName = next; i++; }
    else if (k === '--no-video') { args.recordVideo = false; }
  }
  return args;
}

async function runScenarioSteps(page, steps, shotsDir) {
  let shotCount = 0;
  const takeShot = async (name) => {
    shotCount += 1;
    const filename = name || `${String(shotCount).padStart(2, '0')}.png`;
    const outPath = path.join(shotsDir, filename);
    await page.screenshot({ path: outPath });
    console.log(`  [screenshot] ${path.relative(ROOT, outPath)}`);
  };

  for (const step of steps) {
    switch (step.action) {
      case 'wait':
        await page.waitForTimeout(step.ms ?? 800);
        break;
      case 'click':
        if (step.selector) {
          await page.locator(step.selector).first().click({ timeout: 5000 }).catch(() => {});
        } else if (typeof step.x === 'number' && typeof step.y === 'number') {
          await page.mouse.click(step.x, step.y);
        }
        break;
      case 'moveMouse':
        await page.mouse.move(step.x ?? 640, step.y ?? 360, { steps: step.steps ?? 10 });
        break;
      case 'press':
        await page.keyboard.press(step.key);
        break;
      case 'holdKey':
        await page.keyboard.down(step.key);
        await page.waitForTimeout(step.ms ?? 450);
        await page.keyboard.up(step.key);
        break;
      case 'eval':
        if (step.script) {
          await page.evaluate(step.script);
        }
        break;
      case 'screenshot':
        await takeShot(step.filename);
        break;
      default:
        console.warn(`  [warn] Unknown scenario action: ${step.action}`);
    }
  }
  return shotCount;
}

async function main() {
  const args = parseArgs(process.argv);
  if (!args.slug || !args.url) {
    console.error('Usage: node scripts/capture-game.mjs --slug <slug> --url <url> [--scenario <json>]');
    process.exit(1);
  }

  const shotsDir = path.join(ROOT, 'public', 'games', args.slug, 'screenshots');
  const stagingDir = path.join(ROOT, 'staging', args.slug);
  const videoTmpDir = path.join(stagingDir, 'video-tmp');
  fs.mkdirSync(shotsDir, { recursive: true });
  fs.mkdirSync(stagingDir, { recursive: true });
  if (args.recordVideo) fs.mkdirSync(videoTmpDir, { recursive: true });

  console.log(`Capturing live gameplay for "${args.slug}" from ${args.url}...`);

  const browser = await launchBrowser();
  const context = await browser.newContext({
    viewport: { width: args.width, height: args.height },
    recordVideo: args.recordVideo
      ? { dir: videoTmpDir, size: { width: args.width, height: args.height } }
      : undefined,
  });

  const page = await context.newPage();
  await page.goto(args.url, { waitUntil: 'networkidle', timeout: 30000 }).catch(async () => {
    await page.goto(args.url, { waitUntil: 'load', timeout: 30000 });
  });
  await page.waitForTimeout(args.waitMs);

  let shotCount = 0;

  if (args.scenario) {
    const scenarioPath = path.resolve(ROOT, args.scenario);
    const scenario = JSON.parse(fs.readFileSync(scenarioPath, 'utf8'));
    const steps = Array.isArray(scenario) ? scenario : scenario.steps ?? [];
    shotCount = await runScenarioSteps(page, steps, shotsDir);
  } else {
    // Default exploration sequence: title screen, click start/center, interact & capture
    const takeDefaultShot = async (idx) => {
      const outPath = path.join(shotsDir, `${String(idx).padStart(2, '0')}.png`);
      await page.screenshot({ path: outPath });
      console.log(`  [screenshot] ${path.relative(ROOT, outPath)}`);
    };

    await takeDefaultShot(1);
    shotCount = 1;

    // Try clicking common Start/Play buttons or canvas center
    const startBtn = page.locator('button:has-text("Play"), button:has-text("Start"), [data-start]').first();
    if (await startBtn.isVisible().catch(() => false)) {
      await startBtn.click().catch(() => {});
    } else {
      await page.mouse.click(args.width / 2, args.height / 2);
    }

    const demoInputs = ['ArrowRight', 'Space', 'ArrowLeft', 'KeyD', 'ArrowUp', 'KeyW'];
    for (let i = 2; i <= args.shots; i++) {
      const key = demoInputs[(i - 2) % demoInputs.length];
      await page.keyboard.down(key);
      await page.waitForTimeout(700);
      await page.keyboard.up(key);
      await page.waitForTimeout(500);
      await takeDefaultShot(i);
      shotCount = i;
    }
  }

  let savedVideoPath = null;
  const video = args.recordVideo ? page.video() : null;
  await context.close();

  if (video) {
    const rawPath = await video.path();
    const targetPath = path.join(stagingDir, args.videoName);
    fs.copyFileSync(rawPath, targetPath);
    fs.rmSync(videoTmpDir, { recursive: true, force: true });
    savedVideoPath = targetPath;
    console.log(`  [video] ${path.relative(ROOT, targetPath)}`);
  }

  await browser.close();
  console.log(`Done! Captured ${shotCount} screenshots${savedVideoPath ? ' + raw gameplay clip' : ''}.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
