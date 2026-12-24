import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { chromium } from 'playwright';

function findCachedChromium() {
  const cacheRoot =
    process.platform === 'win32'
      ? path.join(process.env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local'), 'ms-playwright')
      : path.join(os.homedir(), '.cache', 'ms-playwright');

  if (!fs.existsSync(cacheRoot)) return null;

  const entries = fs
    .readdirSync(cacheRoot, { withFileTypes: true })
    .filter((d) => d.isDirectory() && (d.name.startsWith('chromium-') || d.name.startsWith('chromium_headless_shell-')))
    .map((d) => d.name)
    .sort((a, b) => b.localeCompare(a, undefined, { numeric: true }));

  const candidateSubpaths =
    process.platform === 'win32'
      ? [
          path.join('chrome-win64', 'chrome.exe'),
          path.join('chrome-win', 'chrome.exe'),
          path.join('chrome-headless-shell-win64', 'chrome-headless-shell.exe'),
        ]
      : [
          path.join('chrome-linux', 'chrome'),
          path.join('chrome-mac', 'Chromium.app', 'Contents', 'MacOS', 'Chromium'),
        ];

  for (const dir of entries) {
    for (const sub of candidateSubpaths) {
      const full = path.join(cacheRoot, dir, sub);
      if (fs.existsSync(full)) return full;
    }
  }
  return null;
}

export async function launchBrowser(extraArgs = []) {
  const launchArgs = [
    '--enable-webgl',
    '--ignore-gpu-blocklist',
    '--autoplay-policy=no-user-gesture-required',
    ...extraArgs,
  ];
  try {
    return await chromium.launch({ headless: true, args: launchArgs });
  } catch (err) {
    const cached = findCachedChromium();
    if (cached) {
      return await chromium.launch({ headless: true, executablePath: cached, args: launchArgs });
    }
    for (const channel of ['chrome', 'msedge']) {
      try {
        return await chromium.launch({ headless: true, channel, args: launchArgs });
      } catch {
        // try next channel
      }
    }
    throw err;
  }
}
