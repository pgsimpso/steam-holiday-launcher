#!/usr/bin/env node
/**
 * produce-trailer.mjs
 * Delegates 20-40s indie-style Steam game trailer storyboarding & video production
 * to external coding agent CLIs:
 *   - `--agent hybrid` (RECOMMENDED): Two-stage pipeline — Codex directs the concept,
 *     pacing, and readable storyboard, then Claude Code executes the 1080p/60fps
 *     cinematography, motion graphics, sound mix, and final MP4 render.
 *   - `--agent claude`: Claude Code handles both storyboard & video production.
 *   - `--agent codex`:  Codex CLI handles both storyboard & video production.
 *   - `--fallback-ffmpeg`: Fast local FFmpeg montage fallback for quick prototyping.
 *
 * Usage:
 *   node scripts/produce-trailer.mjs --slug ashfall --source "C:\path\to\game" --url "https://..." --agent hybrid
 *   node scripts/produce-trailer.mjs --slug ashfall --source "C:\path\to\game" --url "https://..." --agent hybrid --storyboard-only
 *   node scripts/produce-trailer.mjs --slug ashfall --source "C:\path\to\game" --url "https://..." --agent hybrid --produce-from-storyboard staging/ashfall/hybrid/master-storyboard.md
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
    agent: 'hybrid', // 'hybrid' | 'claude' | 'codex'
    model: '',
    storyboardModel: 'gpt-6.3-astra',
    producerModel: 'claude-opus-5-6',
    duration: 36,
    dryRun: false,
    fallbackFfmpeg: false,
    outVideo: '',
    outPoster: '',
    stagingSubdir: '',
    storyboardOnly: false,
    produceFromStoryboard: '',
    reuseDir: '',
    notes: '',
    webCompress: true,
  };
  for (let i = 2; i < argv.length; i++) {
    const k = argv[i];
    const next = argv[i + 1];
    if (k === '--slug' && next) { args.slug = next; i++; }
    else if (k === '--source' && next) { args.source = next; i++; }
    else if (k === '--url' && next) { args.url = next; i++; }
    else if (k === '--agent' && next) { args.agent = next.toLowerCase(); i++; }
    else if (k === '--model' && next) { args.model = next; i++; }
    else if (k === '--storyboard-model' && next) { args.storyboardModel = next; i++; }
    else if (k === '--producer-model' && next) { args.producerModel = next; i++; }
    else if (k === '--duration' && next) { args.duration = Number(next); i++; }
    else if (k === '--out-video' && next) { args.outVideo = next; i++; }
    else if (k === '--out-poster' && next) { args.outPoster = next; i++; }
    else if (k === '--staging-subdir' && next) { args.stagingSubdir = next; i++; }
    else if (k === '--produce-from-storyboard' && next) { args.produceFromStoryboard = next; i++; }
    else if (k === '--reuse-dir' && next) { args.reuseDir = next; i++; }
    else if (k === '--notes' && next) { args.notes = next; i++; }
    else if (k === '--storyboard-only') { args.storyboardOnly = true; }
    else if (k === '--no-web-compress') { args.webCompress = false; }
    else if (k === '--dry-run') { args.dryRun = true; }
    else if (k === '--fallback-ffmpeg') { args.fallbackFfmpeg = true; }
  }
  return args;
}

function getSharedStagingDir(stagingDir) {
  return path.dirname(stagingDir) === path.join(ROOT, 'staging')
    ? stagingDir
    : path.dirname(stagingDir);
}

function buildCodexStoryboardBrief({
  slug,
  source,
  url,
  duration,
  manifest,
  stagingDir,
  shotsDir,
  storyboardOutPath,
  notes,
}) {
  const title = manifest?.title ?? slug;
  const tagline = manifest?.tagline ?? '';
  const features = (manifest?.aboutSections ?? [])
    .flatMap((s) => s.bullets ?? [])
    .slice(0, 6);
  const sharedStaging = getSharedStagingDir(stagingDir);

  return `# Stage 1: Master Trailer Concept, Pacing & Storyboard (Director's Cut Blueprint)

You are the **Creative Director & Lead Trailer Editor** for **${title}**.
Your job in Stage 1 is ONLY to design the **concept, narrative structure, shot-by-shot pacing, visual clarity rules, and audio rhythm**—producing a crystal-clear Master Storyboard at \`${storyboardOutPath}\`.
In Stage 2, **Claude Code** will execute your storyboard to shoot, grade, score, and render the final 1080p 60fps MP4.

**DO NOT render any video files in Stage 1, and do NOT run any git commit/branch/checkout commands.** Focus 100% on crafting the strongest, clearest, most readable, emotionally gripping **${duration}-second** storyboard possible.

## Game Context & Reference Material
- **Game Slug:** \`${slug}\`
- **Game Title:** ${title}
${tagline ? `- **Tagline:** ${tagline}` : ''}
${source ? `- **Game Source Code & Assets Directory:** \`${source}\`` : ''}
${url ? `- **Live Playable Game URL:** ${url}` : ''}
- **Shared Staging & Prior Cuts (inspect if present):** \`${sharedStaging}\`
- **Captured Screenshots:** \`${shotsDir}\`
${features.length > 0 ? `- **Key Gameplay Hooks:**\n${features.map((f) => `  - ${f}`).join('\n')}` : ''}
${notes ? `\n## Specific Creative Direction from the Creator\n${notes}\n` : ''}

## Core Pacing & Readability Rules (CRITICAL)
1. **Clarity over chaos:** A first-time viewer who has NEVER played the game must immediately understand *where they are*, *who they play*, *what the threat is*, and *why combat feels great*.
2. **Let shots breathe:**
   - Standard gameplay shots MUST be **2.5 to 4.5 seconds long** so the eye can track the character, read enemy telegraphs, and feel the impact of dodges, swings, and special abilities.
   - **NO frantic 0.4s–1.0s strobe/flash montages** and **NO cramming 12 mechanics into 30 seconds**. Pick the **4 to 5 most compelling, visually unmistakable moments** and let each one play out cleanly from setup → action → payoff!
   - Target a **measured, weighty musical tempo** (e.g. **100–118 BPM** rather than hyperactive 144 BPM) with purposeful silence/breaths before big impacts.
3. **One clean visual focus per shot:**
   - Never layer busy kinetic text across the center of the action. Keep on-screen callouts sparse (at most **4–5 short 2–4 word callouts** across the entire trailer), positioned cleanly in negative space or brief breathing moments so they never compete with gameplay readability.
   - Favor clean, legible framing where both player and enemy silhouettes read clearly against the background.
4. **Coherent 5-Act Arc (${duration}s total):**
   - **Act 1 — Establishing Hook (0–4s):** One clean, immediately legible iconic moment (setup + payoff, not disorienting mid-frame chaos) that sets atmosphere and stakes.
   - **Act 2 — Atmospheric Title Reveal (4–9s):** Ground the viewer in the setting & fantasy with the title lockup.
   - **Act 3 — 3–4 Clean, Readable Gameplay Pillars (9–${Math.max(22, duration - 11)}s):** Each pillar gets **3–4.5 seconds** to show setup → player decision → clear visual payoff (e.g., exploration/atmosphere, core combat & dodge, signature ability/stealth, boss encounter).
   - **Act 4 — Unmistakable Climax (4–6s):** One continuous, readable peak moment (no frantic 4-cut blur) with dramatic sound drop & payoff.
   - **Act 5 — Iconic End Slate (Final 4–5s):** Clean badge + title lockup + \`PLAY FREE · STEAM WINTER SALE 2026\`.
5. **Authenticity rule:** Keep strictly to real in-game footage, real assets from the game's source directory, and programmatic typography/motion graphics — ZERO text-to-image AI art. Also note whether any featured mechanic only exists on a local branch vs the live URL so the producer stays honest to the playable game (or notes it cleanly).

## Deliverable (Exact Path)
Write the complete Master Storyboard to \`${storyboardOutPath}\` including:
1. **High-Level Concept & Pacing Spec** (exact duration \`${duration}s\`, target BPM, total shot count — aim for **8 to 11 clean shots total**, visual clarity rules, and what to explicitly *avoid*).
2. **Shot-by-Shot Table & Detailed Direction** for every shot:
   - Exact start–end timestamps and duration (every gameplay shot ≥ 2.2s, most 2.8–4.5s)
   - Exact in-game location/mode, camera angle, framing, and what the player & enemy visibly do from start to finish (Setup → Action → Payoff)
   - On-screen text (exact wording, placement, and fade timing — or \`None\`)
   - Transition style (clean cut / brief dark breath — avoid jarring strobe flashes)
   - Audio & music cue (when music breathes, when real game SFX lead, when bass/percussion builds)
3. **Visual Style Handoff Notes for Claude Code** (how to marry Claude's cinematic lighting, 1080p 60fps finish, custom typeface/ember grading, and rich sound design with this calmer, more coherent pacing).
4. **Recommended Poster Frame** (exact moment for \`trailer-poster.jpg\`).
`;
}

function buildClaudeProducerBrief({
  slug,
  source,
  url,
  duration,
  manifest,
  outVideo,
  outPoster,
  stagingDir,
  shotsDir,
  storyboardPath,
  reuseDir,
  notes,
}) {
  const title = manifest?.title ?? slug;
  const tagline = manifest?.tagline ?? '';
  const sharedStaging = getSharedStagingDir(stagingDir);

  return `# Stage 2: Director of Photography & Finishing Video Production (Hybrid Pipeline)

You are executing the **Master Storyboard** created by the Storyboard Director (Codex) for **${title}**.
Your mandate is to combine **YOUR signature cinematic style** (1080p 60fps smoothness, rich atmospheric grading, the game's own typography & visual identity, crisp custom score + synced game SFX) with **THE STORYBOARD'S calmer, clearer, more coherent pacing**.

## Binding Blueprint (MUST FOLLOW CLOSELY)
- **Master Storyboard Path:** \`${storyboardPath}\` — **READ THIS FILE FIRST** and follow its shot count, shot durations, slower musical BPM, uncluttered framing, and narrative pacing faithfully!
- Do **NOT** revert to frantic 1-beat strobe cutting or cramped 1.5s shots. Every gameplay shot must breathe long enough for a first-time viewer to clearly read the action from setup → action → payoff.
${notes ? `\n## Creator Feedback to Honor\n${notes}\n` : ''}

## Inputs & Reusable Assets
- **Game Slug:** \`${slug}\`
- **Game Title:** ${title}
${tagline ? `- **Tagline:** ${tagline}` : ''}
${source ? `- **Game Source Code & Assets Directory:** \`${source}\`` : ''}
${url ? `- **Live Playable Game URL:** ${url}` : ''}
- **Shared Staging & Extracted Source Assets:** \`${sharedStaging}\` (and \`${path.join(sharedStaging, 'source-assets')}\`)
${reuseDir ? `- **Your Prior Production Rig (REUSE to work faster!):** \`${reuseDir}\` — you may reuse your existing capture rig, font files, 3D turntable scripts, canvas card renderer, and audio tooling, adapting/re-shooting clips as needed to honor the new slower shot durations and clearer framing without modifying files inside \`${reuseDir}\`!` : ''}
- **Your Isolated Working Directory:** \`${stagingDir}\` (write all new intermediate scripts, clips, audio, and logs here!)
- **Captured Screenshots Folder:** \`${shotsDir}\`

## Hard Technical & Creative Rules
1. **NO text-to-image AI art.** Use ONLY real gameplay footage, real assets from the game's source code, and programmatic canvas/SVG/3D/FFmpeg graphics.
2. **Honor the Master Storyboard's timing & clarity:**
   - Keep cuts clean and readable; avoid dizzying rapid-fire jump cuts or excessive text clutter over combat.
   - Ensure player and enemy silhouettes, telegraphs, dodges, impacts, and special abilities are unmistakably clear on screen even when watched muted.
   - Keep final runtime aligned with the Master Storyboard (~${duration}s, strictly within 24–42s).
3. **Production Polish:**
   - **Resolution & Framerate:** \`1920x1080\`, \`60 fps\` (or \`30 fps\` if smoother), H.264 (\`libx264\`), \`-pix_fmt yuv420p\`, \`-movflags +faststart\`, stereo AAC audio.
   - **Audio Mix:** Rich atmospheric score matching the storyboard's calmer BPM + authentic synced game SFX, mastered around **-14 LUFS** (true peak ≤ -1.0 dBFS). Works great both muted and unmuted.
   - Keep final MP4 file size web-friendly (aim for **≤ 28 MB** via CRF ~20–22 so it streams instantly on static web hosting!).

## Deliverables (Exact Paths)
1. **Final Trailer Video:** \`${outVideo}\`
2. **Trailer Poster Image:** \`${outPoster}\` (\`1920x1080\` or \`1280x720\` crisp JPEG hero frame matching the storyboard's recommended poster moment).
3. **Final Production Notes:** Append a brief \`## Execution Notes\` section to \`${storyboardPath}\` (or write \`${path.join(stagingDir, 'production-notes.md')}\`) documenting exact final duration, file size, LUFS, and any shot adjustments.

## Available Local Tools & Tips
- You have full access to \`ffmpeg\`, \`ffprobe\`, \`node\`, \`playwright\`, \`python\`, and open-source animation/video tools.
- Import \`launchBrowser\` from \`${path.join(ROOT, 'scripts', 'browser-helper.mjs')}\` if capturing fresh Playwright gameplay clips.
- Keep all intermediate scripts/clips inside \`${stagingDir}\` and write ONLY the final deliverables to \`${outVideo}\` and \`${outPoster}\`. Do NOT run any git commit, git checkout, or git branch commands (leave git state untouched so parallel builds never collide).
- Verify the final \`${outVideo}\` with \`ffprobe\` and inspect key frames to confirm visual clarity, legibility, and zero black/frozen frames.
`;
}

function buildSingleAgentBrief({ slug, source, url, duration, manifest, outVideo, outPoster, stagingDir, shotsDir, notes }) {
  const title = manifest?.title ?? slug;
  const tagline = manifest?.tagline ?? '';
  const features = (manifest?.aboutSections ?? [])
    .flatMap((s) => s.bullets ?? [])
    .slice(0, 5);
  const sharedStaging = getSharedStagingDir(stagingDir);

  return `# Indie Steam Game Trailer Production Brief

You are an award-winning indie game trailer director and video production engineer.
Create a crisp, readable, authentic **${duration}-second Steam Store Page trailer** for **${title}**.

## Inputs & Context
- **Game Slug:** \`${slug}\`
- **Game Title:** ${title}
${tagline ? `- **Tagline:** ${tagline}` : ''}
${source ? `- **Game Source Code & Assets Directory:** \`${source}\`` : ''}
${url ? `- **Live Playable Game URL:** ${url}` : ''}
- **Shared Raw Captures Folder:** \`${sharedStaging}\`
- **Your Isolated Working Directory:** \`${stagingDir}\` (put all your scripts, temp renders, and storyboard here!)
- **Captured Screenshots Folder:** \`${shotsDir}\`
${features.length > 0 ? `- **Key Gameplay Hooks:**\n${features.map((f) => `  - ${f}`).join('\n')}` : ''}
${notes ? `\n## Creative Notes\n${notes}\n` : ''}

## Hard Creative Rules
1. **NO text-to-image AI art.** Use ONLY real gameplay footage captured from the actual running game, real assets from the game's source directory, and crisp programmatic/motion-graphics title cards and FFmpeg compositing.
2. **Readable, coherent indie Steam pacing** (clarity over frantic hyper-cutting):
   - Let gameplay shots breathe (**2.5–4.0s per beat** so viewers clearly see setup → action → payoff).
   - **0–4s (Hook):** Immediate, legible gameplay moment.
   - **4–8s (Title Reveal):** Animated title reveal in the game's real palette & typeface.
   - **8–${Math.max(20, duration - 10)}s (Focused Gameplay Showcase):** 3–4 clear, distinct mechanics with sparse 2–4 word callouts positioned cleanly out of the action.
   - **${Math.max(20, duration - 10)}–${Math.max(25, duration - 4)}s (Climax):** Continuous, readable peak boss/action moment.
   - **Final 4s (End Slate):** Clean title lockup + "PLAY FREE · STEAM WINTER SALE 2026".
3. **Audio:** Energetic, atmospheric audio track (captured game SFX/music + clean backing score, normalized around -14 LUFS). Must read cleanly muted AND sound great unmuted.

## Deliverables (Exact Paths)
1. **Storyboard:** \`${path.join(stagingDir, 'trailer-storyboard.md')}\`
2. **Final Trailer Video:** \`${outVideo}\` (MP4, H.264 \`libx264\`, \`yuv420p\`, \`+faststart\`, AAC audio, \`1280x720\` or \`1920x1080\`, 20–40s, web-friendly ≤ 28 MB)
3. **Trailer Poster Image:** \`${outPoster}\`

## Available Local Tools & Tips
- Full access to \`ffmpeg\`, \`ffprobe\`, \`node\`, \`playwright\`, \`python\`.
- Check \`${path.join(sharedStaging, 'source-assets')}\` for extracted game audio, fonts, and icons.
- Import \`launchBrowser\` from \`${path.join(ROOT, 'scripts', 'browser-helper.mjs')}\` for Playwright captures.
- Verify \`${outVideo}\` with \`ffprobe\` when finished.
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

function compressForWeb(masterVideo, masterPoster, outVideo, outPoster) {
  console.log(`Compressing web-ready 720p60 trailer -> ${path.relative(ROOT, outVideo)}...`);
  const vRes = spawnSync(
    'ffmpeg',
    [
      '-y',
      '-i', masterVideo,
      '-vf', 'scale=1280:720:flags=lanczos',
      '-c:v', 'libx264',
      '-preset', 'slow',
      '-crf', '23',
      '-maxrate', '2400k',
      '-bufsize', '4800k',
      '-pix_fmt', 'yuv420p',
      '-color_primaries', 'bt709',
      '-color_trc', 'bt709',
      '-colorspace', 'bt709',
      '-c:a', 'aac',
      '-b:a', '128k',
      '-ar', '48000',
      '-ac', '2',
      '-movflags', '+faststart',
      outVideo,
    ],
    { stdio: 'inherit' },
  );
  if (vRes.status !== 0) {
    throw new Error(`Web compression failed for ${masterVideo}`);
  }
  if (fs.existsSync(masterPoster)) {
    spawnSync(
      'ffmpeg',
      ['-y', '-i', masterPoster, '-vf', 'scale=1280:720:flags=lanczos', '-q:v', '3', '-update', '1', outPoster],
      { stdio: 'inherit' },
    );
  } else {
    generatePosterIfMissing(outVideo, outPoster);
  }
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
      '-show_entries', 'stream=codec_name,width,height,pix_fmt,r_frame_rate:format=duration,size',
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
  const sizeMB = (Number(info.format?.size ?? 0) / (1024 * 1024)).toFixed(1);
  console.log(
    `Verified ${path.basename(outVideo)}: ${stream.width}x${stream.height} ${stream.codec_name} (${stream.pix_fmt}), ${duration}s, ${sizeMB} MB`,
  );
}

function invokeExternalCli({ agent, model, source, promptText, dryRun }) {
  let cmd = '';
  let cliArgs = [];

  if (agent === 'claude') {
    cmd = 'claude';
    cliArgs = ['-p', '--permission-mode', 'bypassPermissions', '--add-dir', ROOT];
    if (source) cliArgs.push('--add-dir', path.resolve(source));
    if (model) cliArgs.push('--model', model);
  } else if (agent === 'codex') {
    cmd = process.platform === 'win32' ? 'codex.cmd' : 'codex';
    cliArgs = ['exec', '--skip-git-repo-check', '-C', ROOT];
    if (source) cliArgs.push('--add-dir', path.resolve(source));
    if (model) cliArgs.push('-m', model);
    cliArgs.push('-');
  } else {
    throw new Error(`Unsupported CLI agent "${agent}".`);
  }

  console.log(`Command: ${cmd} ${cliArgs.join(' ')}`);
  if (dryRun) {
    console.log('[dry-run] Skipping external CLI execution.');
    return;
  }

  const result = spawnSync(cmd, cliArgs, {
    input: promptText,
    stdio: ['pipe', 'inherit', 'inherit'],
    cwd: ROOT,
    shell: process.platform === 'win32' && agent === 'codex',
  });

  if (result.status !== 0) {
    throw new Error(`${agent} CLI exited with code ${result.status}`);
  }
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
      'Usage: node scripts/produce-trailer.mjs --slug <slug> [--source <dir>] [--url <url>] [--agent hybrid|claude|codex] [--duration 36] [--notes "..."]',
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

  const resolvedSource = args.source ? path.resolve(args.source) : '';
  const resolvedUrl = args.url || manifest?.playUrl || '';

  if (args.agent === 'hybrid') {
    const storyboardPath = args.produceFromStoryboard
      ? path.resolve(ROOT, args.produceFromStoryboard)
      : path.join(stagingDir, 'master-storyboard.md');

    // Stage 1: Codex directs the concept, pacing & Master Storyboard
    if (!args.produceFromStoryboard) {
      console.log('=== HYBRID STAGE 1: Codex Storyboard & Pacing Direction ===');
      const stage1Brief = buildCodexStoryboardBrief({
        slug: args.slug,
        source: resolvedSource,
        url: resolvedUrl,
        duration: args.duration,
        manifest,
        stagingDir,
        shotsDir,
        storyboardOutPath: storyboardPath,
        notes: args.notes,
      });
      const stage1BriefPath = path.join(stagingDir, 'stage1-codex-brief.md');
      fs.writeFileSync(stage1BriefPath, stage1Brief, 'utf8');
      console.log(`Wrote Stage 1 brief -> ${path.relative(ROOT, stage1BriefPath)}`);

      invokeExternalCli({
        agent: 'codex',
        model: args.storyboardModel,
        source: resolvedSource,
        promptText: stage1Brief,
        dryRun: args.dryRun,
      });

      if (!args.dryRun && !fs.existsSync(storyboardPath)) {
        throw new Error(`Stage 1 did not produce expected storyboard: ${storyboardPath}`);
      }
      console.log(`Stage 1 complete -> ${path.relative(ROOT, storyboardPath)}`);
      if (args.storyboardOnly) return;
    }

    // Stage 2: Claude Code executes the Master Storyboard into 1080p 60fps master,
    // then compresses a crisp web-ready 720p60 MP4 into outVideo!
    console.log('=== HYBRID STAGE 2: Claude Code Cinematography & Final Render ===');
    const resolvedReuse = args.reuseDir ? path.resolve(ROOT, args.reuseDir) : '';
    const masterVideo = args.webCompress
      ? path.join(stagingDir, 'trailer-master-1080p60.mp4')
      : outVideo;
    const masterPoster = args.webCompress
      ? path.join(stagingDir, 'trailer-master-poster.jpg')
      : outPoster;

    const stage2Brief = buildClaudeProducerBrief({
      slug: args.slug,
      source: resolvedSource,
      url: resolvedUrl,
      duration: args.duration,
      manifest,
      outVideo: masterVideo,
      outPoster: masterPoster,
      stagingDir,
      shotsDir,
      storyboardPath,
      reuseDir: resolvedReuse,
      notes: args.notes,
    });
    const stage2BriefPath = path.join(stagingDir, 'stage2-claude-brief.md');
    fs.writeFileSync(stage2BriefPath, stage2Brief, 'utf8');
    console.log(`Wrote Stage 2 brief -> ${path.relative(ROOT, stage2BriefPath)}`);

    invokeExternalCli({
      agent: 'claude',
      model: args.producerModel,
      source: resolvedSource,
      promptText: stage2Brief,
      dryRun: args.dryRun,
    });

    if (!args.dryRun) {
      generatePosterIfMissing(masterVideo, masterPoster);
      verifyVideo(masterVideo);
      if (args.webCompress) {
        compressForWeb(masterVideo, masterPoster, outVideo, outPoster);
        verifyVideo(outVideo);
      }
    }
    return;
  }

  // Single-agent mode ('claude' or 'codex')
  const brief = buildSingleAgentBrief({
    slug: args.slug,
    source: resolvedSource,
    url: resolvedUrl,
    duration: args.duration,
    manifest,
    outVideo,
    outPoster,
    stagingDir,
    shotsDir,
    notes: args.notes,
  });

  const briefPath = path.join(stagingDir, 'trailer-brief.md');
  fs.writeFileSync(briefPath, brief, 'utf8');
  console.log(`Wrote trailer director brief -> ${path.relative(ROOT, briefPath)}`);

  invokeExternalCli({
    agent: args.agent,
    model: args.model,
    source: resolvedSource,
    promptText: brief,
    dryRun: args.dryRun,
  });

  if (!args.dryRun) {
    generatePosterIfMissing(outVideo, outPoster);
    verifyVideo(outVideo);
  }
}

main();
