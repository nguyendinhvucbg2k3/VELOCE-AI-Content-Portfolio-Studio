#!/usr/bin/env node
/**
 * VELOCE Studio v4 — Hybrid Cloud 0đ Worker
 * Runs on GitHub Actions (7GB RAM) or locally:
 * 1. Fetches next pending 3D Cute Video job from VELOCE Studio API (or uses --props for local test)
 * 2. Prepares consistent cute BGM + optional Vietnamese TTS voiceover (dual-mode audio)
 * 3. Renders 1080x1920 3D Clay/Chibi Cute MP4 using Remotion + Three.js (video-studio/)
 * 4. Uploads MP4 to Supabase Storage (if configured) and reports completion back to Studio API
 */
import { execFileSync, execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createClient } from '@supabase/supabase-js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const VIDEO_STUDIO_DIR = path.join(ROOT_DIR, 'video-studio');
const PUBLIC_DIR = path.join(VIDEO_STUDIO_DIR, 'public');
const OUT_DIR = path.join(VIDEO_STUDIO_DIR, 'out');

fs.mkdirSync(PUBLIC_DIR, { recursive: true });
fs.mkdirSync(OUT_DIR, { recursive: true });

function parseArgs() {
  const args = process.argv.slice(2);
  const out = {};
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--props' && args[i + 1]) out.props = args[++i];
    if (args[i] === '--out' && args[i + 1]) out.out = args[++i];
    if (args[i] === '--frames' && args[i + 1]) out.frames = args[++i];
  }
  return out;
}

function normalizeSupabaseUrl(raw) {
  const s = (raw || '').trim();
  if (!s) return '';
  // Auto-fix if user pasted Supabase Dashboard URL: https://supabase.com/dashboard/project/<ref>/...
  const dashMatch = s.match(/supabase\.com\/dashboard\/project\/([a-z0-9]+)/i);
  if (dashMatch) {
    return `https://${dashMatch[1]}.supabase.co`;
  }
  // Auto-fix if user pasted a bare project ref like "abcdefghijklmno"
  if (/^[a-z0-9]{15,30}$/i.test(s)) {
    return `https://${s}.supabase.co`;
  }
  const withProto = /^https?:\/\//i.test(s) ? s : `https://${s}`;
  try {
    // Strip any accidental path like /rest/v1 or /storage/v1 so Supabase Storage never throws "Invalid path specified in request URL"
    return new URL(withProto).origin;
  } catch {
    return withProto.replace(/\/+$/, '');
  }
}

async function getVerifiedSupabase() {
  const url = normalizeSupabaseUrl(process.env.SUPABASE_URL);
  const key = (process.env.SUPABASE_SERVICE_KEY || '').trim();
  if (!url || !key) return null;
  const sb = createClient(url, key);
  return { sb, url, key };
}

async function uploadToSupabase(filePath, storagePath, contentType) {
  const client = await getVerifiedSupabase();
  if (!client) return null;

  const buf = fs.readFileSync(filePath);
  const encodedPath = storagePath
    .split('/')
    .map((seg) => encodeURIComponent(seg))
    .join('/');
  const endpoint = `${client.url}/storage/v1/object/veloce-assets/${encodedPath}`;

  const maxAttempts = 4;
  let lastErr;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${client.key}`,
          apikey: client.key,
          'Content-Type': contentType,
          'x-upsert': 'true',
          Connection: 'close',
        },
        body: new Uint8Array(buf),
        signal: AbortSignal.timeout(120_000),
      });

      if (!res.ok) {
        const text = await res.text().catch(() => '');
        throw new Error(`HTTP ${res.status}: ${text}`);
      }

      const { data } = client.sb.storage.from('veloce-assets').getPublicUrl(storagePath);
      return data.publicUrl;
    } catch (err) {
      const cause = err.cause?.code || err.cause?.message || '';
      lastErr = new Error(
        `Supabase upload failed (${client.url}, attempt ${attempt}/${maxAttempts}): ${err.message}${cause ? ` [cause: ${cause}]` : ''}`
      );
      console.warn(`⚠️ ${lastErr.message}`);
      if (attempt < maxAttempts) {
        await new Promise((r) => setTimeout(r, attempt * 3000));
      }
    }
  }

  throw lastErr;
}

async function main() {
  const cli = parseArgs();
  const appUrl = (process.env.VELOCE_STUDIO_URL || '').trim().replace(/\/$/, '');
  const cronSecret = (process.env.CRON_SECRET || 'veloce-cron-2026-secret').trim();

  // Fail-fast LIVE Supabase Storage check (1 second) BEFORE rendering 3D video!
  if (!cli.props) {
    const client = await getVerifiedSupabase();
    if (!client) {
      console.error('❌ Thiếu SUPABASE_URL hoặc SUPABASE_SERVICE_KEY trong GitHub Secrets!');
      process.exit(1);
    }
    console.log(`Testing Supabase Storage write at ${client.url} ...`);
    const { error: probeErr } = await client.sb.storage
      .from('veloce-assets')
      .upload('_preflight/ping.txt', Buffer.from('ok'), {
        contentType: 'text/plain',
        upsert: true,
      });
    if (probeErr) {
      console.error(`❌ Supabase Storage pre-flight failed (${client.url}): ${probeErr.message}`);
      process.exit(1);
    }
    console.log('✅ Supabase Storage write verified!');
  }

  let postId = 'local-preview';
  let episodeProps = null;

  if (cli.props) {
    episodeProps = JSON.parse(fs.readFileSync(path.resolve(cli.props), 'utf-8'));
  } else {
    if (!appUrl) {
      console.error('Missing VELOCE_STUDIO_URL (or pass --props <file.json> for local render).');
      process.exit(1);
    }
    const jobRes = await fetch(`${appUrl}/api/v4/worker/next-video-job`, {
      headers: { 'x-cron-secret': cronSecret },
    });
    const job = await jobRes.json();
    if (!job.ok || !job.hasJob) {
      console.log('No pending 3D video jobs right now. Exiting cleanly.');
      return;
    }
    postId = job.postId;
    episodeProps = job.episodeProps;
    console.log(`Picked 3D video job: ${postId} — ${job.title}`);
  }

  // 1. Ensure consistent cute BGM exists
  const bgmFile = 'bgm-cute-veloce.mp3';
  const bgmFullPath = path.join(PUBLIC_DIR, bgmFile);
  if (!fs.existsSync(bgmFullPath)) {
    execFileSync('bash', [path.join(ROOT_DIR, 'scripts', 'generate-cute-bgm.sh'), bgmFullPath], {
      stdio: 'inherit',
    });
  }
  episodeProps.bgmFile = bgmFile;

  // 2. Dual-mode audio: synthesize Vietnamese voiceover if enabled for this episode
  const voFile = 'voiceover-current.mp3';
  const voFullPath = path.join(PUBLIC_DIR, voFile);
  if (episodeProps.hasVoiceOver && episodeProps.voiceoverText) {
    try {
      execFileSync(
        'python3',
        [
          path.join(ROOT_DIR, 'scripts', 'tts_vietnamese.py'),
          '--text',
          episodeProps.voiceoverText,
          '--out',
          voFullPath,
        ],
        { stdio: 'inherit' }
      );
      episodeProps.voiceoverFile = voFile;
    } catch (err) {
      console.warn('TTS unavailable, falling back to BGM-only mode:', err.message);
      episodeProps.hasVoiceOver = false;
    }
  } else {
    delete episodeProps.voiceoverFile;
  }

  // 3. Write props JSON and invoke Remotion 3D render (810x1440 HD+ 9:16 exact even dimensions for H264 + concurrency=4)
  const propsTmp = path.join(OUT_DIR, `${postId}_props.json`);
  const mp4Out = cli.out ? path.resolve(cli.out) : path.join(OUT_DIR, `${postId}.mp4`);
  fs.writeFileSync(propsTmp, JSON.stringify(episodeProps, null, 2), 'utf-8');

  const remotionArgs = [
    'remotion',
    'render',
    'src/index.ts',
    'VeloceCute3D',
    mp4Out,
    `--props=${propsTmp}`,
    '--gl=angle',
    '--scale=0.75',
    '--concurrency=4',
  ];
  if (cli.frames) {
    remotionArgs.push(`--frames=${cli.frames}`);
  }

  console.log(`Rendering 3D Cute Video -> ${mp4Out} ...`);
  execSync(`npx ${remotionArgs.map((a) => `"${a}"`).join(' ')}`, {
    cwd: VIDEO_STUDIO_DIR,
    stdio: 'inherit',
  });

  // 4. Upload to Supabase & report back to VELOCE Studio API
  if (appUrl && postId !== 'local-preview') {
    const publicVideoUrl = await uploadToSupabase(
      mp4Out,
      `videos/${postId}.mp4`,
      'video/mp4'
    );
    if (!publicVideoUrl) {
      throw new Error('SUPABASE_URL / SUPABASE_SERVICE_KEY required to publish video URL.');
    }
    const doneRes = await fetch(`${appUrl}/api/v4/worker/complete-video-job`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-cron-secret': cronSecret,
      },
      body: JSON.stringify({ postId, videoUrl: publicVideoUrl }),
    });
    const doneData = await doneRes.json();
    console.log('Completed video job:', doneData);
  } else {
    console.log(`Local render complete: ${mp4Out}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
