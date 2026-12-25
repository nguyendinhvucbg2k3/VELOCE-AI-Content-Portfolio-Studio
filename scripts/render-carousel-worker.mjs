#!/usr/bin/env node
/**
 * VELOCE Studio v4 — Hybrid Cloud 0đ Carousel & LinkedIn PDF Worker
 * Runs on GitHub Actions (7GB RAM) or locally:
 * 1. Fetches next pending image-pro-max Carousel job from VELOCE Studio API
 * 2. Renders all slides (PNG) via tools/image-pro-max/scripts/render.py + check.py
 * 3. Merges all PNG slides into a single multi-page LinkedIn Swipe PDF Carousel
 * 4. Uploads all PNGs + PDF to Supabase Storage and reports completion back to Studio API
 */
import { execFileSync } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';
import { createClient } from '@supabase/supabase-js';
import { buildImageProMaxHtml, IMAGE_PRO_MAX_DIR, VELOCE_BRAND_DIR } from '../dist-server/services/imageProMax.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

function normalizeSupabaseUrl(raw) {
  const s = (raw || '').trim();
  if (!s) return '';
  const dashMatch = s.match(/supabase\.com\/dashboard\/project\/([a-z0-9]+)/i);
  if (dashMatch) return `https://${dashMatch[1]}.supabase.co`;
  if (/^[a-z0-9]{15,30}$/i.test(s)) return `https://${s}.supabase.co`;
  const withProto = /^https?:\/\//i.test(s) ? s : `https://${s}`;
  try {
    return new URL(withProto).origin;
  } catch {
    return withProto.replace(/\/+$/, '');
  }
}

async function uploadToSupabase(filePath, storagePath, contentType) {
  const url = normalizeSupabaseUrl(process.env.SUPABASE_URL);
  const key = (process.env.SUPABASE_SERVICE_KEY || '').trim();
  if (!url || !key) return null;
  const sb = createClient(url, key);
  const buf = fs.readFileSync(filePath);
  const { error } = await sb.storage.from('veloce-assets').upload(storagePath, buf, {
    contentType,
    upsert: true,
  });
  if (error) throw new Error(`Supabase upload failed (${url}): ${error.message}`);
  const { data } = sb.storage.from('veloce-assets').getPublicUrl(storagePath);
  return data.publicUrl;
}

async function main() {
  const appUrl = (process.env.VELOCE_STUDIO_URL || '').trim().replace(/\/$/, '');
  const cronSecret = (process.env.CRON_SECRET || 'veloce-cron-2026-secret').trim();
  const sbUrl = normalizeSupabaseUrl(process.env.SUPABASE_URL);
  if (!appUrl || !sbUrl) {
    console.error('❌ Thiếu VELOCE_STUDIO_URL hoặc SUPABASE_URL.');
    process.exit(1);
  }

async function processOneCarouselJob(appUrl, cronSecret) {
  const jobRes = await fetch(`${appUrl}/api/v4/worker/next-carousel-job`, {
    headers: { 'x-cron-secret': cronSecret },
  });
  const job = await jobRes.json();
  if (!job.ok || !job.hasJob) {
    console.log('No more pending image-pro-max Carousel jobs.');
    return false;
  }

  console.log(`Picked Carousel job: ${job.postId} (${job.slides.length} slides, style=${job.style})`);
  const workDir = fs.mkdtempSync(path.join(os.tmpdir(), 'veloce-carousel-'));
  const renderPy = path.join(IMAGE_PRO_MAX_DIR, 'scripts', 'render.py');
  const checkPy = path.join(IMAGE_PRO_MAX_DIR, 'scripts', 'check.py');
  const mergePy = path.join(ROOT_DIR, 'scripts', 'merge_carousel_pdf.py');

  try {
    const pngPaths = [];
    const uploadedPngUrls = [];

    for (let i = 0; i < job.slides.length; i++) {
      const slide = job.slides[i];
      const htmlPath = path.join(workDir, `slide_${i + 1}.html`);
      const pngPath = path.join(workDir, `slide_${i + 1}.png`);

      const html = buildImageProMaxHtml({
        style: job.style,
        badge: slide.badge || `VELOCE • SLIDE ${i + 1}`,
        headline: slide.headlineVN || job.title,
        body: slide.bodyVN || '',
        slideIndex: i,
        totalSlides: job.slides.length,
        highlightStat: slide.metricValue || slide.metricLabel || 'VELOCE 2D',
      });
      fs.writeFileSync(htmlPath, html, 'utf-8');

      execFileSync(
        'python3',
        [renderPy, htmlPath, '--format', 'portrait', '--brand', VELOCE_BRAND_DIR, '--out', pngPath],
        { stdio: 'inherit' }
      );
      try {
        execFileSync('python3', [checkPy, pngPath], { stdio: 'inherit' });
      } catch {
        // check.py logs warnings/fails to stdout
      }

      pngPaths.push(pngPath);
      const url = await uploadToSupabase(
        pngPath,
        `generated/${job.postId}_ipm_${job.style}_${i + 1}.png`,
        'image/png'
      );
      if (url) uploadedPngUrls.push(url);
    }

    // Merge all PNG slides into 1 LinkedIn Swipe PDF Carousel
    const pdfPath = path.join(workDir, `${job.postId}_linkedin_carousel.pdf`);
    execFileSync('python3', [mergePy, '--out', pdfPath, ...pngPaths], { stdio: 'inherit' });

    const linkedinPdfUrl = await uploadToSupabase(
      pdfPath,
      `pdfs/${job.postId}_linkedin_carousel.pdf`,
      'application/pdf'
    );

    const doneRes = await fetch(`${appUrl}/api/v4/worker/complete-carousel-job`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-cron-secret': cronSecret,
      },
      body: JSON.stringify({
        postId: job.postId,
        renderedImageUrls: uploadedPngUrls,
        linkedinPdfUrl,
      }),
    });
    console.log('Completed Carousel + LinkedIn PDF job:', await doneRes.json());
    return true;
  } finally {
    fs.rmSync(workDir, { recursive: true, force: true });
  }
}

  for (let n = 0; n < 3; n++) {
    const processed = await processOneCarouselJob(appUrl, cronSecret);
    if (!processed) break;
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
