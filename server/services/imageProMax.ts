import { execFile } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { promisify } from 'util';
import { ROOT_DIR } from '../config.js';
import { PostSlide, saveAssetBuffer, saveRenderedPng } from '../storage.js';

const execFileAsync = promisify(execFile);

export type ImageProMaxStyle =
  | 'isometric'
  | 'paper-layers'
  | 'swiss'
  | 'risograph'
  | 'blueprint'
  | 'neo-brutalism'
  | 'grain-gradient'
  | 'editorial'
  | 'glitch'
  | 'collage'
  | 'acid-y2k'
  | 'swiss-punk'
  | 'mid-century'
  | 'op-art'
  | 'isotype'
  | 'kinetic-type'
  | 'one-line'
  | 'pixel'
  | 'newsprint'
  | 'liquid'
  | 'code-pattern'
  | 'screenshot'
  | 'glass';

export interface ImageProMaxStyleInfo {
  id: ImageProMaxStyle;
  label: string;
  vibeVN: string;
  bestForVN: string;
  recommendedForVeloce?: boolean;
}

export const IMAGE_PRO_MAX_STYLES: ImageProMaxStyleInfo[] = [
  { id: 'isometric', label: 'Isometric 3D', vibeVN: 'Khối 3D hệ thống, hiện đại', bestForVN: 'Quy trình AI, cấu trúc hệ thống, đồng bộ Video 3D', recommendedForVeloce: true },
  { id: 'paper-layers', label: 'Paper Layers', vibeVN: 'Giấy cắt nhiều lớp nổi 3D dễ thương', bestForVN: 'Từng bước kiến thức, chiều sâu thiết kế, thân thiện', recommendedForVeloce: true },
  { id: 'swiss', label: 'Swiss Grid', vibeVN: 'Tối giản, sắc nét chuẩn Agency', bestForVN: 'Thông báo, bìa Carousel, điểm nhấn rõ ràng', recommendedForVeloce: true },
  { id: 'risograph', label: 'Risograph', vibeVN: 'In ấn ấm áp, nghệ thuật 2D', bestForVN: 'Poster cảm hứng, chia sẻ nghề Graphic Design', recommendedForVeloce: true },
  { id: 'neo-brutalism', label: 'Neo-Brutalism', vibeVN: 'Nổi bật, viền đậm, năng động', bestForVN: 'Checklist ngắn, so sánh 2 mặt A/B' },
  { id: 'editorial', label: 'Editorial', vibeVN: 'Tạp chí thiết kế cao cấp', bestForVN: 'Quote, quan điểm thiết kế, bài phân tích' },
  { id: 'glass', label: 'Glass', vibeVN: 'Kính mờ, ánh sáng tinh tế', bestForVN: 'Chủ đề AI, công cụ số, soi chi tiết' },
  { id: 'blueprint', label: 'Blueprint', vibeVN: 'Bản vẽ kỹ thuật chuyên sâu', bestForVN: 'Giải thích cơ chế, Before / After' },
  { id: 'grain-gradient', label: 'Grain Gradient', vibeVN: 'Màu chuyển mịn có hạt film', bestForVN: 'Mở đầu series, tuyên ngôn thương hiệu' },
  { id: 'mid-century', label: 'Mid-Century', vibeVN: 'Vui tươi, gần gũi, dễ thương', bestForVN: 'Hướng dẫn người mới, cách làm việc' },
  { id: 'collage', label: 'Collage', vibeVN: 'Cắt dán thủ công, đời thường', bestForVN: 'Hậu trường, tài liệu, file dự án' },
  { id: 'acid-y2k', label: 'Acid Y2K', vibeVN: 'Công nghệ tương lai, cá tính', bestForVN: 'AI Automation, Esports, xu hướng mới' },
  { id: 'glitch', label: 'Glitch', vibeVN: 'Hiệu ứng nhiễu gây chú ý mạnh', bestForVN: 'Cảnh báo lỗi sai thiết kế, rủi ro' },
  { id: 'pixel', label: 'Pixel', vibeVN: 'Game retro dễ thương', bestForVN: 'Máy móc, automation, chuỗi ngày streak' },
  { id: 'isotype', label: 'Isotype', vibeVN: 'Đếm biểu tượng trực quan', bestForVN: 'So sánh thời gian, hiệu suất, số liệu' },
  { id: 'kinetic-type', label: 'Kinetic Type', vibeVN: 'Typography chuyển động mạnh', bestForVN: 'Slogan ngắn, cột mốc ấn tượng' },
  { id: 'swiss-punk', label: 'Swiss-Punk', vibeVN: 'Phá cách từ chữ', bestForVN: 'Con số gây sốc, câu hook cực mạnh' },
  { id: 'op-art', label: 'Op-Art', vibeVN: 'Thị giác hình học hút mắt', bestForVN: 'Điểm khác biệt, phóng to chi tiết' },
  { id: 'one-line', label: 'One Line', vibeVN: 'Nét vẽ liền tinh tế', bestForVN: 'Câu chuyện con người, đồng hành' },
  { id: 'newsprint', label: 'Newsprint', vibeVN: 'Báo in tổng hợp tin tức', bestForVN: 'Tin thiết kế thế giới, bảng so sánh' },
  { id: 'liquid', label: 'Liquid', vibeVN: 'Dòng chảy mềm mại', bestForVN: 'Luồng công việc, kết nối ý tưởng' },
  { id: 'code-pattern', label: 'Code Pattern', vibeVN: 'Nền dữ liệu có trật tự', bestForVN: 'Hậu trường hệ thống, dữ liệu' },
  { id: 'screenshot', label: 'Screenshot', vibeVN: 'Ghi chú đời thường tự nhiên', bestForVN: 'Hỏi đáp nhanh, phản hồi comment thật' },
];

export const IMAGE_PRO_MAX_DIR = path.join(ROOT_DIR, 'tools', 'image-pro-max');
export const VELOCE_BRAND_DIR = path.join(ROOT_DIR, 'brand');

function escapeHtml(text: string): string {
  return (text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function isImageProMaxAvailable(): boolean {
  return (
    fs.existsSync(path.join(IMAGE_PRO_MAX_DIR, 'scripts', 'render.py')) &&
    fs.existsSync(path.join(VELOCE_BRAND_DIR, 'brand.json'))
  );
}

/**
 * Builds a clean, craft-checked HTML document compatible with image-pro-max's
 * render.py and check.py (Vietnamese diacritics safe, mobile-readable font sizes).
 */
export function buildImageProMaxHtml(params: {
  style: ImageProMaxStyle;
  badge: string;
  headline: string;
  body: string;
  slideIndex: number;
  totalSlides: number;
  footerNote?: string;
  highlightStat?: string;
  darkBg?: boolean;
}): string {
  const {
    style,
    badge,
    headline,
    body,
    slideIndex,
    totalSlides,
    footerNote = 'VELOCE STUDIO • 2D GRAPHIC DESIGN',
    highlightStat,
    darkBg = false,
  } = params;

  const isDark =
    darkBg ||
    style === 'blueprint' ||
    style === 'acid-y2k' ||
    style === 'glitch' ||
    style === 'pixel' ||
    style === 'code-pattern';

  const bgColor = isDark ? 'var(--dark)' : 'var(--light)';
  const fgColor = isDark ? 'var(--light)' : 'var(--ink)';
  const subColor = isDark ? 'color-mix(in srgb, var(--light) 80%, transparent)' : 'color-mix(in srgb, var(--ink) 78%, transparent)';
  const cardBg = isDark ? 'color-mix(in srgb, var(--light) 8%, var(--dark))' : 'var(--light)';
  const cardBorder = isDark ? 'color-mix(in srgb, var(--primary) 40%, transparent)' : 'color-mix(in srgb, var(--ink) 16%, transparent)';
  const logoToken = isDark ? '{{LOGO_WHITE}}' : '{{LOGO}}';
  const slideCounter = `${String(slideIndex + 1).padStart(2, '0')} / ${String(totalSlides).padStart(2, '0')}`;

  // Visual decoration tailored to the chosen style so every output feels designed
  const visualGraphic =
    style === 'paper-layers'
      ? `<div class="veloce-visual paper-stack">
          <div class="layer l1"></div>
          <div class="layer l2"></div>
          <div class="layer l3">
            <span class="pill-stat">${escapeHtml(highlightStat || '2D CRAFT')}</span>
          </div>
        </div>`
      : style === 'isometric'
      ? `<div class="veloce-visual iso-stage">
          <div class="iso-tile t1"></div>
          <div class="iso-tile t2"></div>
          <div class="iso-tile t3"></div>
          <div class="iso-badge">${escapeHtml(highlightStat || 'VELOCE 3D')}</div>
        </div>`
      : `<div class="veloce-visual swiss-accent">
          <div class="accent-bar"></div>
          <div class="accent-circle"></div>
          <span class="accent-label">${escapeHtml(highlightStat || 'VELOCE')}</span>
        </div>`;

  return `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="utf-8" />
<link rel="stylesheet" href="{{FRAME_CSS}}" />
<script src="{{STYLES}}/${style}/${style}.js"></script>
<style>
  * { box-sizing: border-box; }
  html, body {
    margin: 0;
    padding: 0;
    width: var(--width);
    height: var(--height);
    background: ${bgColor};
    color: ${fgColor};
    font-family: var(--font-main), 'Be Vietnam Pro', sans-serif;
    overflow: hidden;
  }
  .frame {
    position: relative;
    width: var(--width);
    height: var(--height);
    padding: var(--margin);
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    background: ${bgColor};
  }
  .top-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 24px;
  }
  .brand-logo {
    height: 46px;
    width: auto;
    display: block;
  }
  .slide-pill {
    font-size: 28px;
    font-weight: 700;
    letter-spacing: 0.06em;
    padding: 10px 22px;
    border-radius: 999px;
    background: ${cardBg};
    border: 2px solid ${cardBorder};
    color: ${fgColor};
  }
  .hero-block {
    display: flex;
    flex-direction: column;
    gap: 28px;
    margin-top: 24px;
    margin-bottom: 24px;
  }
  .badge {
    align-self: flex-start;
    font-size: 28px;
    font-weight: 800;
    letter-spacing: 0.05em;
    padding: 12px 24px;
    border-radius: 16px;
    background: var(--primary);
    color: var(--on-primary);
  }
  h1 {
    margin: 0;
    font-size: 72px;
    font-weight: 800;
    line-height: 1.22;
    letter-spacing: -0.02em;
    color: ${fgColor};
  }
  .body-copy {
    margin: 0;
    font-size: 34px;
    font-weight: 500;
    line-height: 1.42;
    color: ${subColor};
    max-width: 92%;
  }
  .veloce-visual {
    position: relative;
    height: 300px;
    border-radius: 32px;
    background: ${cardBg};
    border: 2px solid ${cardBorder};
    overflow: hidden;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .paper-stack .layer {
    position: absolute;
    width: 78%;
    height: 165px;
    border-radius: 28px;
  }
  .paper-stack .l1 { background: var(--accent); transform: translate(-24px, -22px) rotate(-3deg); opacity: 0.9; }
  .paper-stack .l2 { background: var(--primary); transform: translate(18px, 16px) rotate(2.5deg); opacity: 0.92; }
  .paper-stack .l3 {
    background: ${isDark ? 'var(--dark)' : 'var(--light)'};
    border: 3px solid var(--ink);
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 18px 40px color-mix(in srgb, var(--ink) 16%, transparent);
  }
  .pill-stat, .iso-badge, .accent-label {
    font-size: 40px;
    font-weight: 800;
    color: ${isDark ? 'var(--light)' : 'var(--ink)'};
    letter-spacing: 0.04em;
  }
  .iso-stage .iso-tile {
    position: absolute;
    width: 190px;
    height: 190px;
    border-radius: 28px;
    transform: rotateX(55deg) rotateZ(45deg);
  }
  .iso-stage .t1 { background: var(--primary); left: 16%; top: 55px; box-shadow: 0 20px 0 var(--dark); }
  .iso-stage .t2 { background: var(--accent); right: 16%; top: 55px; box-shadow: 0 20px 0 var(--ink); }
  .iso-stage .t3 { background: color-mix(in srgb, var(--primary) 45%, var(--light)); top: 30px; box-shadow: 0 20px 0 var(--primary); }
  .iso-badge {
    position: relative;
    z-index: 2;
    background: var(--light);
    color: var(--ink);
    padding: 14px 30px;
    border-radius: 999px;
    border: 3px solid var(--ink);
  }
  .swiss-accent .accent-bar {
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    width: 28px;
    background: var(--primary);
  }
  .swiss-accent .accent-circle {
    position: absolute;
    right: -40px;
    bottom: -40px;
    width: 220px;
    height: 220px;
    border-radius: 999px;
    background: var(--accent);
    opacity: 0.85;
  }
  .footer-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-top: 20px;
    border-top: 2px solid ${cardBorder};
    font-size: 28px;
    font-weight: 700;
    color: ${subColor};
  }
</style>
</head>
<body>
  <div class="frame" data-style="${style}">
    <div class="top-bar">
      <img class="brand-logo" src="${logoToken}" alt="VELOCE" />
      <div class="slide-pill">${slideCounter}</div>
    </div>

    <div class="hero-block">
      <div class="badge">${escapeHtml(badge)}</div>
      <h1>${escapeHtml(headline)}</h1>
      <p class="body-copy">${escapeHtml(body)}</p>
    </div>

    ${visualGraphic}

    <div class="footer-bar">
      <span>${escapeHtml(footerNote)}</span>
      <span>${escapeHtml(style.toUpperCase())}</span>
    </div>
  </div>
</body>
</html>`;
}

export interface ImageProMaxRenderResult {
  ok: boolean;
  url?: string;
  localPath?: string;
  checkReport?: string;
  error?: string;
}

/**
 * Renders a PostSlide via image-pro-max (HTML -> Headless Chrome PNG -> check.py)
 * and uploads/saves it through saveRenderedPng.
 */
export async function renderSlideWithImageProMax(params: {
  postId: string;
  slideIndex: number;
  totalSlides: number;
  slide: PostSlide;
  style: ImageProMaxStyle;
  format?: 'portrait' | 'square' | 'story' | 'wide';
  publicBaseUrl?: string;
}): Promise<ImageProMaxRenderResult> {
  if (!isImageProMaxAvailable()) {
    return { ok: false, error: 'tools/image-pro-max chưa được cài đặt trong repo.' };
  }

  const workDir = fs.mkdtempSync(path.join(os.tmpdir(), 'veloce-ipm-'));
  const htmlPath = path.join(workDir, 'slide.html');
  const pngPath = path.join(workDir, 'slide.png');
  const renderPy = path.join(IMAGE_PRO_MAX_DIR, 'scripts', 'render.py');
  const checkPy = path.join(IMAGE_PRO_MAX_DIR, 'scripts', 'check.py');

  try {
    const html = buildImageProMaxHtml({
      style: params.style,
      badge: params.slide.badge || 'VELOCE STUDIO',
      headline: params.slide.headlineVN || 'THIẾT KẾ ĐỒ HỌA 2D',
      body: params.slide.bodyVN || '',
      slideIndex: params.slideIndex,
      totalSlides: params.totalSlides,
      highlightStat: params.slide.metricValue || params.slide.metricLabel,
    });
    fs.writeFileSync(htmlPath, html, 'utf-8');

    const fmt = params.format || 'portrait';
    await execFileAsync(
      'python3',
      [renderPy, htmlPath, '--format', fmt, '--brand', VELOCE_BRAND_DIR, '--out', pngPath],
      { timeout: 60000 }
    );

    let checkReport = '';
    try {
      const { stdout, stderr } = await execFileAsync('python3', [checkPy, pngPath], {
        timeout: 30000,
      });
      checkReport = `${stdout}${stderr}`.trim();
    } catch (checkErr: any) {
      checkReport = `${checkErr?.stdout || ''}${checkErr?.stderr || ''}`.trim();
    }

    const buf = fs.readFileSync(pngPath);
    const fileName = `${params.postId}_ipm_${params.style}_${params.slideIndex + 1}.png`;
    const url = await saveRenderedPng(fileName, buf, params.publicBaseUrl);
    return { ok: true, url, localPath: pngPath, checkReport };
  } catch (err: any) {
    return { ok: false, error: err?.message || 'image-pro-max render failed' };
  } finally {
    try {
      fs.rmSync(workDir, { recursive: true, force: true });
    } catch {
      // ignore cleanup errors
    }
  }
}

export async function renderCarouselWithLinkedInPdf(params: {
  postId: string;
  slides: PostSlide[];
  style: ImageProMaxStyle;
  format?: 'portrait' | 'square' | 'story' | 'wide';
  publicBaseUrl?: string;
}): Promise<{
  ok: boolean;
  renderedImageUrls: string[];
  linkedinPdfUrl?: string;
  checkReports: string[];
  error?: string;
}> {
  if (!isImageProMaxAvailable()) {
    return {
      ok: false,
      renderedImageUrls: [],
      checkReports: [],
      error: 'tools/image-pro-max chưa được cài đặt trong repo.',
    };
  }

  const workDir = fs.mkdtempSync(path.join(os.tmpdir(), 'veloce-ipm-carousel-'));
  const renderPy = path.join(IMAGE_PRO_MAX_DIR, 'scripts', 'render.py');
  const checkPy = path.join(IMAGE_PRO_MAX_DIR, 'scripts', 'check.py');
  const mergePy = path.join(ROOT_DIR, 'scripts', 'merge_carousel_pdf.py');

  try {
    const pngPaths: string[] = [];
    const urls: string[] = [];
    const reports: string[] = [];
    const fmt = params.format || 'portrait';

    for (let i = 0; i < params.slides.length; i++) {
      const slide = params.slides[i];
      const htmlPath = path.join(workDir, `slide_${i + 1}.html`);
      const pngPath = path.join(workDir, `slide_${i + 1}.png`);
      const html = buildImageProMaxHtml({
        style: params.style,
        badge: slide.badge || `VELOCE • SLIDE ${i + 1}`,
        headline: slide.headlineVN || 'THIẾT KẾ ĐỒ HỌA 2D',
        body: slide.bodyVN || '',
        slideIndex: i,
        totalSlides: params.slides.length,
        highlightStat: slide.metricValue || slide.metricLabel || 'VELOCE 2D',
      });
      fs.writeFileSync(htmlPath, html, 'utf-8');

      await execFileAsync(
        'python3',
        [renderPy, htmlPath, '--format', fmt, '--brand', VELOCE_BRAND_DIR, '--out', pngPath],
        { timeout: 60000 }
      );

      try {
        const { stdout, stderr } = await execFileAsync('python3', [checkPy, pngPath], { timeout: 30000 });
        reports.push(`${stdout}${stderr}`.trim());
      } catch (ce: any) {
        reports.push(`${ce?.stdout || ''}${ce?.stderr || ''}`.trim());
      }

      pngPaths.push(pngPath);
      const buf = fs.readFileSync(pngPath);
      const url = await saveRenderedPng(
        `${params.postId}_ipm_${params.style}_${i + 1}.png`,
        buf,
        params.publicBaseUrl
      );
      urls.push(url);
    }

    let linkedinPdfUrl: string | undefined;
    if (pngPaths.length > 0 && fs.existsSync(mergePy)) {
      const pdfPath = path.join(workDir, `${params.postId}_linkedin_carousel.pdf`);
      await execFileAsync('python3', [mergePy, '--out', pdfPath, ...pngPaths], { timeout: 30000 });
      const pdfBuf = fs.readFileSync(pdfPath);
      linkedinPdfUrl = await saveAssetBuffer(
        `pdfs/${params.postId}_linkedin_carousel.pdf`,
        pdfBuf,
        'application/pdf',
        params.publicBaseUrl
      );
    }

    return { ok: true, renderedImageUrls: urls, linkedinPdfUrl, checkReports: reports };
  } catch (err: any) {
    return {
      ok: false,
      renderedImageUrls: [],
      checkReports: [],
      error: err?.message || 'Carousel + PDF render failed',
    };
  } finally {
    try {
      fs.rmSync(workDir, { recursive: true, force: true });
    } catch {
      // ignore cleanup
    }
  }
}
