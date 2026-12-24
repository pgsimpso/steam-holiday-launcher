#!/usr/bin/env node
/**
 * produce-trailer.mjs
 * Delegates 20-40s indie-style Steam game trailer storyboarding & video production
 * to an external coding agent CLI (`claude` or `codex`), or runs a fast local FFmpeg
 * montage fallback (`--fallback-ffmpeg`) when prototyping.
 *
 * Usage:
 *   node scripts/produce-trailer.mjs --slug my-game --source "C:\path\to\game" --url "https://..." --agent claude
 *   node scripts/produce-trailer.mjs --slug my-game --source "C:\path\to\game" --url "https://..." --agent codex --model gpt-6.3-astra
 *   node scripts/produce-trailer.mjs --slug my-game --fallback-ffmpeg
 */
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function parseArgs(argv) {
  const args = {
    slug: '',
    source: '',
    url: '',
    agent: 'claude', // 'claude' | 'codex'
    model: '',
    duration: 28,
    dryRun: false,
    fallbackFfmpeg: false,
    outVideo: '',
    outPoster: '',
    stagingSubdir: '',
  };
  for (let i = 2; i < argv.length; i++) {
    const k = argv[i];
    const next = argv[i + 1];
    if (k === '--slug' && next) { args.slug = next; i++; }
    else if (k === '--source' && next) { args.source = next; i++; }
    else if (k === '--url' && next) { args.url = next; i++; }
    else if (k === '--agent' && next) { args.agent = next.toLowerCase(); i++; }
    else if (k === '--model' && next) { args.model = next; i++; }
    else if (k === '--duration' && next) { args.duration = Number(next); i++; }
    else if (k === '--out-video' && next) { args.outVideo = next; i++; }
    else if (k === '--out-poster' && next) { args.outPoster = next; i++; }
    else if (k === '--staging-subdir' && next) { args.stagingSubdir = next; i++; }
    else if (k === '--dry-run') { args.dryRun = true; }
    else if (k === '--fallback-ffmpeg') { args.fallbackFfmpeg = true; }
  }
  return args;
}

function buildTrailerBrief({ slug, source, url, duration, manifest, outVideo, outPoster, stagingDir, shotsDir }) {
  const title = manifest?.title ?? slug;
  const tagline = manifest?.tagline ?? '';
  const features = (manifest?.aboutSections ?? [])
    .flatMap((s) => s.bullets ?? [])
    .slice(0, 5);

  return `# Indie Steam Game Trailer Production Brief

You are an award-winning indie game trailer director and video production engineer.
Create a crisp, punchy, authentic **${duration}-second Steam Store Page trailer** for **${title}**.

## Inputs & Context
- **Game Slug:** \`${slug}\`
- **Game Title:** ${title}
${tagline ? `- **Tagline:** ${tagline}` : ''}
${source ? `- **Game Source Code & Assets Directory:** \`${source}\`` : ''}
${url ? `- **Live Playable Game URL:** ${url}` : ''}
- **Shared Raw Captures Folder:** \`${path.dirname(stagingDir) === path.join(ROOT, 'staging') ? stagingDir : path.dirname(stagingDir)}\` (check for \`raw-gameplay.webm\`, \`raw-parish.webm\`, \`raw-duel.webm\`, and design files)
- **Your Isolated Working Directory:** \`${stagingDir}\` (put all your scripts, temp renders, and storyboard here!)
- **Captured Screenshots Folder:** \`${shotsDir}\`
${features.length > 0 ? `- **Key Gameplay Hooks:**\n${features.map((f) => `  - ${f}`).join('\n')}` : ''}

## Hard Creative Rules
1. **NO text-to-image AI art.** Use ONLY real gameplay footage captured from the actual running game, real assets from the game's source directory, and crisp programmatic/motion-graphics title cards, 3D/Canvas/SVG/Remotion/Blender animation, and FFmpeg compositing.
2. **Emulate top-tier indie Steam trailers** (think Balatro, Celeste, Vampire Survivors, Hades):
   - **0–3s (Cold Open Hook):** Drop straight into high-energy real gameplay—never open on a slow fade or developer logo.
   - **3–7s (Logo Reveal):** Punchy animated title reveal using the game's actual palette & typography.
   - **7–${Math.max(18, duration - 8)}s (Escalating Gameplay Montage):** Fast rhythmic cuts (1.5–3s per shot) showing distinct mechanics, escalating intensity, and bold 2–4 word kinetic feature callouts ("DODGE THE STORM", "CHAIN COMBOS", etc.).
   - **${Math.max(18, duration - 8)}–${Math.max(22, duration - 4)}s (Climax):** Peak action / funniest or most exciting gameplay moment.
   - **Final 4s (End Slate):** Clean game title lockup + "PLAY FREE · STEAM WINTER SALE 2026".
3. **Audio:** Include an energetic audio track (captured game SFX/music if available, or a clean procedurally synthesized chiptune/synthwave backing track via FFmpeg/Python/WebAudio—normalized around -14 LUFS). Steam autoplays muted with an Unmute toggle, so the trailer must look great silent AND feel awesome unmuted.

## Deliverables (Exact Paths)
1. **Storyboard:** Save a concise shot-by-shot storyboard to \`${path.join(stagingDir, 'trailer-storyboard.md')}\`.
2. **Final Trailer Video:** \`${outVideo}\`
   - Container/Codec: MP4, H.264 (\`libx264\`), \`-pix_fmt yuv420p\`, \`-movflags +faststart\`, AAC audio
   - Resolution: \`1280x720\` (or \`1920x1080\`), 30fps or 60fps
   - Duration: 20 to 40 seconds
3. **Trailer Poster Image:** \`${outPoster}\` (1280x720 JPEG hero frame from the most exciting moment of the trailer).

## Available Local Tools & Tips
- You have full access to \`ffmpeg\`, \`ffprobe\`, \`node\`, \`playwright\`, \`python\`, and open-source animation/video tools.
- Check \`${path.join(path.dirname(stagingDir) === path.join(ROOT, 'staging') ? stagingDir : path.dirname(stagingDir), 'source-assets')}\` for extracted real game audio, fonts, and icons (plus check the game's full source directory above for any additional assets).
- If you want to capture additional custom live gameplay clips via Playwright, import \`launchBrowser\` from \`${path.join(ROOT, 'scripts', 'browser-helper.mjs')}\` so cached Chromium + WebGL launch cleanly on Windows.
- For ultra-crisp gothic/stylized title cards and feature callout overlays on Windows (avoiding FFmpeg \`drawtext\` path-escaping pitfalls), you can render HTML/CSS/SVG/Canvas cards or animations via Playwright or Node and composite them smoothly in FFmpeg with crossfades, flashes, speed-ramps, and sound design!
- Keep all intermediate scripts/clips inside \`${stagingDir}\` and write ONLY the final deliverables to \`${outVideo}\` and \`${outPoster}\`. When finished, verify \`${outVideo}\` with \`ffprobe\`.
`;
}

function generatePosterIfMissing(outVideo, outPoster) {
  if (fs.existsSync(outPoster) || !fs.existsSync(outVideo)) return;
  console.log('Extracting trailer-poster.jpg from trailer.mp4...');
  spawnSync(
    'ffmpeg',
    ['-y', '-ss', '00:00:02.5', '-i', outVideo, '-frames:v', '1', '-update', '1', '-q:v', '2', outPoster],
    { stdio: 'inherit' },
  );
}

function verifyVideo(outVideo) {
  if (!fs.existsSync(outVideo)) {
    throw new Error(`Expected trailer output was not created: ${outVideo}`);
  }
  const probe = spawnSync(
    'ffprobe',
    [
      '-v', 'error',
      '-select_streams', 'v:0',
      '-show_entries', 'stream=codec_name,width,height,pix_fmt:format=duration',
      '-of', 'json',
      outVideo,
    ],
    { encoding: 'utf8' },
  );
  if (probe.status !== 0) {
    throw new Error(`ffprobe failed on ${outVideo}: ${probe.stderr}`);
  }
  const info = JSON.parse(probe.stdout);
  const stream = info.streams?.[0] ?? {};
  const duration = Number(info.format?.duration ?? 0).toFixed(1);
  console.log(
    `Verified trailer.mp4: ${stream.width}x${stream.height} ${stream.codec_name} (${stream.pix_fmt}), ${duration}s`,
  );
}

function runLocalFfmpegFallback({ slug, manifest, stagingDir, shotsDir, outVideo, outPoster }) {
  const rawWebm = path.join(stagingDir, 'raw-gameplay.webm');
  const title = (manifest?.title ?? slug).replace(/[:'\\]/g, '');

  if (fs.existsSync(rawWebm)) {
    console.log('Building fast local FFmpeg trailer from raw-gameplay.webm + subtle synth pulse...');
    const res = spawnSync(
      'ffmpeg',
      [
        '-y',
        '-i', rawWebm,
        '-f', 'lavfi',
        '-i', 'sine=frequency=220:sample_rate=44100',
        '-filter_complex',
        [
          `[0:v]scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2:color=#0b1420,fps=30,fade=t=in:st=0:d=0.4[v]`,
          `[1:a]volume=0.04,afade=t=in:st=0:d=0.6,afade=t=out:st=18:d=1.2[a]`,
        ].join(';'),
        '-map', '[v]',
        '-map', '[a]',
        '-t', '20',
        '-shortest',
        '-c:v', 'libx264',
        '-pix_fmt', 'yuv420p',
        '-preset', 'medium',
        '-crf', '22',
        '-c:a', 'aac',
        '-b:a', '128k',
        '-movflags', '+faststart',
        outVideo,
      ],
      { stdio: 'inherit' },
    );
    if (res.status !== 0) throw new Error('FFmpeg fallback trailer build failed');
  } else {
    // Build Ken-Burns slideshow trailer from captured screenshots
    const shots = fs
      .readdirSync(shotsDir)
      .filter((f) => /\.(png|jpe?g)$/i.test(f))
      .sort()
      .map((f) => path.join(shotsDir, f));
    if (shots.length === 0) {
      throw new Error(`No raw-gameplay.webm or screenshots found for ${slug}`);
    }
    const listFile = path.join(stagingDir, 'slides.txt');
    const lines = [];
    for (const s of shots) {
      lines.push(`file '${s.replace(/\\/g, '/')}'`);
      lines.push('duration 4');
    }
    lines.push(`file '${shots[shots.length - 1].replace(/\\/g, '/')}'`);
    fs.writeFileSync(listFile, lines.join('\n'), 'utf8');

    console.log(`Building local FFmpeg trailer from ${shots.length} screenshots for "${title}"...`);
    const res = spawnSync(
      'ffmpeg',
      [
        '-y',
        '-f', 'concat',
        '-safe', '0',
        '-i', listFile,
        '-vf', 'scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2:color=#0b1420,fps=30',
        '-c:v', 'libx264',
        '-pix_fmt', 'yuv420p',
        '-movflags', '+faststart',
        outVideo,
      ],
      { stdio: 'inherit' },
    );
    if (res.status !== 0) throw new Error('FFmpeg screenshot fallback failed');
  }

  generatePosterIfMissing(outVideo, outPoster);
  verifyVideo(outVideo);
}

function main() {
  const args = parseArgs(process.argv);
  if (!args.slug) {
    console.error(
      'Usage: node scripts/produce-trailer.mjs --slug <slug> [--source <dir>] [--url <url>] [--agent claude|codex] [--model <name>] [--dry-run] [--fallback-ffmpeg]',
    );
    process.exit(1);
  }

  const baseStagingDir = path.join(ROOT, 'staging', args.slug);
  const stagingDir = args.stagingSubdir
    ? path.join(baseStagingDir, args.stagingSubdir)
    : baseStagingDir;
  const gamePublicDir = path.join(ROOT, 'public', 'games', args.slug);
  const shotsDir = path.join(gamePublicDir, 'screenshots');
  const manifestPath = path.join(ROOT, 'src', 'data', 'games', `${args.slug}.json`);
  const outVideo = args.outVideo
    ? path.resolve(ROOT, args.outVideo)
    : path.join(gamePublicDir, 'trailer.mp4');
  const outPoster = args.outPoster
    ? path.resolve(ROOT, args.outPoster)
    : path.join(gamePublicDir, 'trailer-poster.jpg');

  fs.mkdirSync(stagingDir, { recursive: true });
  fs.mkdirSync(path.dirname(outVideo), { recursive: true });
  fs.mkdirSync(path.dirname(outPoster), { recursive: true });

  const manifest = fs.existsSync(manifestPath)
    ? JSON.parse(fs.readFileSync(manifestPath, 'utf8'))
    : null;

  if (args.fallbackFfmpeg) {
    runLocalFfmpegFallback({
      slug: args.slug,
      manifest,
      stagingDir,
      shotsDir,
      outVideo,
      outPoster,
    });
    return;
  }

  const brief = buildTrailerBrief({
    slug: args.slug,
    source: args.source ? path.resolve(args.source) : '',
    url: args.url || manifest?.playUrl || '',
    duration: args.duration,
    manifest,
    outVideo,
    outPoster,
    stagingDir,
    shotsDir,
  });

  const briefPath = path.join(stagingDir, 'trailer-brief.md');
  fs.writeFileSync(briefPath, brief, 'utf8');
  console.log(`Wrote trailer director brief -> ${path.relative(ROOT, briefPath)}`);

  let cmd = '';
  let cliArgs = [];

  if (args.agent === 'claude') {
    cmd = 'claude';
    cliArgs = ['-p', '--permission-mode', 'bypassPermissions', '--add-dir', ROOT];
    if (args.source) cliArgs.push('--add-dir', path.resolve(args.source));
    if (args.model) cliArgs.push('--model', args.model);
  } else if (args.agent === 'codex') {
    cmd = process.platform === 'win32' ? 'codex.cmd' : 'codex';
    cliArgs = ['exec', '--skip-git-repo-check', '-C', ROOT];
    if (args.source) cliArgs.push('--add-dir', path.resolve(args.source));
    if (args.model) cliArgs.push('-m', args.model);
    cliArgs.push('-');
  } else {
    throw new Error(`Unsupported --agent "${args.agent}". Use "claude" or "codex".`);
  }

  console.log(`Command: ${cmd} ${cliArgs.join(' ')}`);
  if (args.dryRun) {
    console.log('[dry-run] Skipping external CLI execution.');
    return;
  }

  const result = spawnSync(cmd, cliArgs, {
    input: brief,
    stdio: ['pipe', 'inherit', 'inherit'],
    cwd: ROOT,
    shell: process.platform === 'win32' && args.agent === 'codex',
  });

  if (result.status !== 0) {
    throw new Error(`${args.agent} CLI exited with code ${result.status}`);
  }

  generatePosterIfMissing(outVideo, outPoster);
  verifyVideo(outVideo);
}

main();
