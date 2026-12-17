import fs from 'fs';
import path from 'path';
import { Resvg } from '@resvg/resvg-js';
import { FONTS_DIR, UPLOADS_DIR, VELOCE_BRAND, VELOCE_MARK_PATH } from '../config.js';
import { BehanceProject } from '../seed/behance32.js';
import { PostSlide, saveRenderedPng } from '../storage.js';

function getFontFiles(): string[] {
  if (!fs.existsSync(FONTS_DIR)) return [];
  return fs
    .readdirSync(FONTS_DIR)
    .filter((f) => f.endsWith('.ttf') || f.endsWith('.otf'))
    .map((f) => path.join(FONTS_DIR, f));
}

function escapeXml(str: string): string {
  return (str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function wrapLines(text: string, maxChars: number, maxLines: number): string[] {
  const words = (text || '').trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';
  for (const w of words) {
    const candidate = current ? `${current} ${w}` : w;
    if (candidate.length <= maxChars) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = w;
      if (lines.length >= maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

function renderTextBlock(
  lines: string[],
  x: number,
  y: number,
  lineHeight: number,
  attrs: string
): string {
  return lines
    .map(
      (line, i) =>
        `<text x="${x}" y="${y + i * lineHeight}" ${attrs}>${escapeXml(line)}</text>`
    )
    .join('\n');
}

function loadLocalImageAsDataUri(imageUrlOrPath?: string): string | null {
  if (!imageUrlOrPath) return null;
  if (imageUrlOrPath.startsWith('data:image/')) return imageUrlOrPath;
  try {
    let filePath = imageUrlOrPath;
    if (imageUrlOrPath.includes('/uploads/')) {
      const name = imageUrlOrPath.split('/uploads/').pop() || '';
      filePath = path.join(UPLOADS_DIR, name);
    }
    if (fs.existsSync(filePath)) {
      const ext = path.extname(filePath).toLowerCase();
      const mime = ext === '.jpg' || ext === '.jpeg' ? 'image/jpeg' : 'image/png';
      const b64 = fs.readFileSync(filePath).toString('base64');
      return `data:${mime};base64,${b64}`;
    }
  } catch {
    // ignore missing
  }
  return null;
}

function renderSvgToPng(svg: string, width?: number): Buffer {
  const fontFiles = getFontFiles();
  const resvg = new Resvg(svg, {
    fitTo: width ? { mode: 'width', value: width } : { mode: 'original' },
    font: {
      fontFiles,
      loadSystemFonts: false,
      defaultFontFamily: 'Be Vietnam Pro',
    },
  });
  return Buffer.from(resvg.render().asPng());
}

function veloceLogoSvg(x: number, y: number, scale: number, idSuffix: string): string {
  return `
    <g transform="translate(${x}, ${y}) scale(${scale})">
      <defs>
        <linearGradient id="vGrad_${idSuffix}" x1="8%" y1="88%" x2="88%" y2="12%">
          <stop offset="0%" stop-color="#0066D6"/>
          <stop offset="45%" stop-color="#1E96FC"/>
          <stop offset="85%" stop-color="#C8D4E3"/>
          <stop offset="100%" stop-color="#F5F9FF"/>
        </linearGradient>
      </defs>
      <g transform="translate(-70, -295)">
        <path fill="url(#vGrad_${idSuffix})" fill-rule="evenodd" d="${VELOCE_MARK_PATH}"/>
      </g>
    </g>
  `;
}

function techGridPattern(id: string, strokeColor: string, size = 54): string {
  return `
    <pattern id="${id}" width="${size}" height="${size}" patternUnits="userSpaceOnUse">
      <path d="M ${size} 0 L 0 0 0 ${size}" fill="none" stroke="${strokeColor}" stroke-width="1"/>
    </pattern>
  `;
}

/**
 * Render Facebook Slide (1080x1350) — Zero broken Vietnamese diacritics, 100% Veloce 2026 + Agency Hybrid
 */
export async function renderFacebookSlide(
  postId: string,
  slideIndex: number,
  totalSlides: number,
  slide: PostSlide,
  publicBaseUrl?: string
): Promise<string> {
  const isLight = slide.theme === 'LIGHT_AGENCY';
  const bg = isLight ? VELOCE_BRAND.colors.agencyPaper : VELOCE_BRAND.colors.abyssNavy;
  const cardBg = isLight ? '#FFFFFF' : VELOCE_BRAND.colors.cardNavy;
  const ink = isLight ? VELOCE_BRAND.colors.agencyInk : VELOCE_BRAND.colors.snow;
  const muted = isLight ? VELOCE_BRAND.colors.agencyMuted : VELOCE_BRAND.colors.chromeSilver;
  const gridStroke = isLight ? 'rgba(11,29,58,0.05)' : 'rgba(30,150,252,0.07)';
  const borderCol = isLight ? 'rgba(11,29,58,0.12)' : 'rgba(200,212,227,0.16)';

  const hVN = wrapLines(slide.headlineVN.toUpperCase(), 20, 3);
  const hEN = wrapLines(slide.headlineEN, 34, 2);
  const bVN = wrapLines(slide.bodyVN, 40, 4);
  const bEN = wrapLines(slide.bodyEN, 44, 3);
  const imgData = loadLocalImageAsDataUri(slide.customImageUrl);

  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350">
    <defs>
      ${techGridPattern('fbGrid', gridStroke, 60)}
      <linearGradient id="accentBar" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#0066D6"/>
        <stop offset="60%" stop-color="#1E96FC"/>
        <stop offset="100%" stop-color="#C8D4E3"/>
      </linearGradient>
      <radialGradient id="glow" cx="85%" cy="15%" r="55%">
        <stop offset="0%" stop-color="#1E96FC" stop-opacity="${isLight ? '0.10' : '0.22'}"/>
        <stop offset="100%" stop-color="#1E96FC" stop-opacity="0"/>
      </radialGradient>
    </defs>

    <rect width="1080" height="1350" fill="${bg}"/>
    <rect width="1080" height="1350" fill="url(#fbGrid)"/>
    <rect width="1080" height="1350" fill="url(#glow)"/>
    <rect x="0" y="0" width="1080" height="10" fill="url(#accentBar)"/>

    <!-- Header HUD -->
    ${veloceLogoSvg(76, 68, 0.14, `fb_${slideIndex}`)}
    <text x="168" y="96" font-family="Chakra Petch" font-weight="700" font-size="28" fill="${ink}" letter-spacing="3">VELOCE</text>
    <text x="168" y="122" font-family="JetBrains Mono" font-weight="500" font-size="14" fill="#1E96FC" letter-spacing="2">2D GRAPHIC DESIGNER // REAL-TIME</text>

    <rect x="850" y="70" width="154" height="44" rx="22" fill="${cardBg}" stroke="${borderCol}" stroke-width="1.5"/>
    <text x="927" y="98" text-anchor="middle" font-family="JetBrains Mono" font-weight="500" font-size="18" fill="#1E96FC">0${slideIndex + 1} / 0${totalSlides}</text>
    <line x1="76" y1="158" x2="1004" y2="158" stroke="${borderCol}" stroke-width="1.5"/>

    <!-- Badge -->
    <rect x="76" y="205" width="440" height="42" rx="6" fill="rgba(30,150,252,0.14)" stroke="#1E96FC" stroke-width="1"/>
    <text x="98" y="233" font-family="JetBrains Mono" font-weight="500" font-size="18" fill="#1E96FC" letter-spacing="2">${escapeXml(slide.badge.toUpperCase())}</text>

    <!-- Headline VN & EN -->
    ${renderTextBlock(hVN, 76, 338, 80, `font-family="Chakra Petch" font-weight="700" font-size="66" fill="${ink}"`)}
    ${renderTextBlock(hEN, 76, 338 + hVN.length * 80 + 18, 42, `font-family="Be Vietnam Pro" font-weight="700" font-size="28" fill="#1E96FC"`)}

    <!-- Optional Uploaded Visual Preview OR Structured Bilingual Card -->
    ${
      imgData
        ? `<rect x="76" y="640" width="928" height="390" rx="16" fill="${cardBg}" stroke="${borderCol}" stroke-width="2"/>
           <image href="${imgData}" x="92" y="656" width="896" height="358" preserveAspectRatio="xMidYMid slice"/>`
        : `<rect x="76" y="660" width="928" height="370" rx="18" fill="${cardBg}" stroke="${borderCol}" stroke-width="1.5"/>
           <rect x="76" y="660" width="8" height="370" rx="4" fill="#1E96FC"/>
           <text x="116" y="712" font-family="JetBrains Mono" font-weight="500" font-size="16" fill="#1E96FC" letter-spacing="2">[VI] INSIGHT &amp; MESSAGE</text>
           ${renderTextBlock(bVN, 116, 760, 42, `font-family="Be Vietnam Pro" font-weight="700" font-size="28" fill="${ink}"`)}
           <line x1="116" y1="895" x2="964" y2="895" stroke="${borderCol}" stroke-width="1"/>
           <text x="116" y="932" font-family="JetBrains Mono" font-weight="500" font-size="15" fill="#7E93AD" letter-spacing="2">[EN] BILINGUAL SUMMARY</text>
           ${renderTextBlock(bEN, 116, 970, 32, `font-family="Be Vietnam Pro" font-weight="400" font-size="22" fill="${muted}"`)}`
    }

    <!-- Metric / Callout Strip -->
    ${
      slide.metricValue
        ? `<rect x="76" y="1074" width="928" height="106" rx="14" fill="${cardBg}" stroke="#1E96FC" stroke-width="1.5"/>
           <text x="112" y="1114" font-family="JetBrains Mono" font-weight="500" font-size="15" fill="#7E93AD" letter-spacing="2">${escapeXml(slide.metricLabel || 'VELOCE STANDARD')}</text>
           <text x="112" y="1156" font-family="Chakra Petch" font-weight="700" font-size="34" fill="#1E96FC" letter-spacing="1.5">${escapeXml(slide.metricValue)}</text>`
        : ''
    }

    <!-- Footer -->
    <line x1="76" y1="1244" x2="1004" y2="1244" stroke="${borderCol}" stroke-width="1.5"/>
    <text x="76" y="1290" font-family="JetBrains Mono" font-weight="500" font-size="17" fill="#7E93AD">FB.COM/VELOCEMEDIA.TNDV  •  BEHANCE.NET/TNDVVELOCE</text>
    <text x="1004" y="1290" text-anchor="end" font-family="Chakra Petch" font-weight="700" font-size="19" fill="${ink}">BUILT FOR REAL-TIME.</text>
  </svg>`;

  const png = renderSvgToPng(svg, 1080);
  return saveRenderedPng(`fb/${postId}_slide_${slideIndex + 1}.png`, png, publicBaseUrl);
}

/**
 * Render ALL 6 Standardized Hybrid Behance Modules for a Project:
 * 00_Cover (1616x1264 — exact 4:3 Behance Retina Cover, ZERO text clipping!)
 * 01_Hero_Banner (1400x900 — Veloce Dark Tech)
 * 02_Brief_Concept (1400x860 — Agency Light Paper Swiss Grid)
 * 03_Visual_System (1400x820 — Veloce Dark Palette & Type)
 * 04_Deliverables_Gallery (1400x1100 — Agency Light Showcase)
 * 05_Footer_CTA (1400x680 — Veloce Dark Closing & Booking CTA)
 */
export async function renderBehanceMasterPackage(
  project: BehanceProject,
  publicBaseUrl?: string
): Promise<string[]> {
  const safeId = project.id.replace(/[^a-zA-Z0-9_-]/g, '');
  const urls: string[] = [];
  const primaryImg = loadLocalImageAsDataUri(project.uploadedAssets?.[0]);
  const secondaryImg = loadLocalImageAsDataUri(project.uploadedAssets?.[1]);
  const palette = project.palette?.length ? project.palette : ['#060D1A', '#0B1D3A', '#1E96FC', '#C8D4E3', '#F4F7FA'];
  const catLabel = project.category.replace(/_/g, ' ');

  // 00_COVER (1616x1264 — Safe Margin 110px all around so Behance 4:3 grid NEVER clips text!)
  const coverTitleLines = wrapLines(project.standardizedTitleEN.toUpperCase(), 24, 3);
  const coverSvg = `
  <svg xmlns="http://www.w3.org/2000/svg" width="1616" height="1264" viewBox="0 0 1616 1264">
    <defs>
      ${techGridPattern('covGrid', 'rgba(30,150,252,0.08)', 64)}
      <linearGradient id="covGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#0B1D3A"/>
        <stop offset="55%" stop-color="#060D1A"/>
        <stop offset="100%" stop-color="#040811"/>
      </linearGradient>
      <linearGradient id="covAccent" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#0066D6"/>
        <stop offset="100%" stop-color="#1E96FC"/>
      </linearGradient>
    </defs>
    <rect width="1616" height="1264" fill="url(#covGrad)"/>
    <rect width="1616" height="1264" fill="url(#covGrid)"/>
    ${
      primaryImg
        ? `<image href="${primaryImg}" x="0" y="0" width="1616" height="1264" preserveAspectRatio="xMidYMid slice" opacity="0.30"/>
           <rect width="1616" height="1264" fill="url(#covGrad)" opacity="0.72"/>`
        : ''
    }
    <!-- Outer Safe Frame -->
    <rect x="64" y="64" width="1488" height="1136" rx="20" fill="none" stroke="rgba(200,212,227,0.22)" stroke-width="2"/>
    <rect x="64" y="64" width="1488" height="10" fill="url(#covAccent)"/>

    <!-- Top Row: Code + Category Pill -->
    <rect x="112" y="120" width="210" height="52" rx="8" fill="#1E96FC"/>
    <text x="217" y="154" text-anchor="middle" font-family="JetBrains Mono" font-weight="500" font-size="24" fill="#040811">${escapeXml(project.code)}</text>

    <rect x="344" y="120" width="380" height="52" rx="8" fill="rgba(11,29,58,0.85)" stroke="rgba(200,212,227,0.3)" stroke-width="1.5"/>
    <text x="534" y="154" text-anchor="middle" font-family="JetBrains Mono" font-weight="500" font-size="20" fill="#C8D4E3" letter-spacing="2">${escapeXml(catLabel)}</text>

    <text x="1504" y="154" text-anchor="end" font-family="JetBrains Mono" font-weight="500" font-size="22" fill="#7E93AD">${escapeXml(project.year)} // VELOCE</text>

    <!-- Main Title Center-Left -->
    ${renderTextBlock(coverTitleLines, 112, 470, 108, `font-family="Chakra Petch" font-weight="700" font-size="88" fill="#F0F6FC"`)}
    <text x="112" y="${470 + coverTitleLines.length * 108 + 26}" font-family="Be Vietnam Pro" font-weight="700" font-size="34" fill="#1E96FC">${escapeXml(project.standardizedTitleVN.slice(0, 56))}</text>

    <!-- Bottom Metadata Strip -->
    <line x1="112" y1="1020" x2="1504" y2="1020" stroke="rgba(200,212,227,0.2)" stroke-width="1.5"/>
    ${veloceLogoSvg(112, 1046, 0.16, `cov_${safeId}`)}
    <text x="216" y="1090" font-family="Chakra Petch" font-weight="700" font-size="34" fill="#F0F6FC" letter-spacing="3">VELOCE</text>
    <text x="216" y="1124" font-family="JetBrains Mono" font-weight="500" font-size="17" fill="#7E93AD">2D GRAPHIC DESIGN • ${escapeXml(project.client.toUpperCase().slice(0, 34))}</text>

    <!-- Palette Preview Swatches on Cover -->
    ${palette
      .slice(0, 5)
      .map(
        (hex, idx) =>
          `<rect x="${1210 + idx * 58}" y="1068" width="44" height="44" rx="8" fill="${hex}" stroke="rgba(255,255,255,0.35)" stroke-width="1.5"/>`
      )
      .join('')}
  </svg>`;
  urls.push(await saveRenderedPng(`behance/${safeId}/00_Cover_1616x1264.png`, renderSvgToPng(coverSvg, 1616), publicBaseUrl));

  // 01_HERO_BANNER (1400x900 — Dark Veloce 2026)
  const heroTitle = wrapLines(project.standardizedTitleEN.toUpperCase(), 26, 2);
  const heroSvg = `
  <svg xmlns="http://www.w3.org/2000/svg" width="1400" height="900" viewBox="0 0 1400 900">
    <defs>
      ${techGridPattern('hGrid', 'rgba(30,150,252,0.06)', 56)}
    </defs>
    <rect width="1400" height="900" fill="#060D1A"/>
    <rect width="1400" height="900" fill="url(#hGrid)"/>
    <rect x="0" y="0" width="1400" height="8" fill="#1E96FC"/>
    <text x="96" y="102" font-family="JetBrains Mono" font-weight="500" font-size="18" fill="#1E96FC" letter-spacing="3">01 // CASE STUDY OVERVIEW — ${escapeXml(project.code)}</text>
    ${renderTextBlock(heroTitle, 96, 210, 92, `font-family="Chakra Petch" font-weight="700" font-size="74" fill="#F0F6FC"`)}
    <text x="96" y="${210 + heroTitle.length * 92 + 12}" font-family="Be Vietnam Pro" font-weight="700" font-size="30" fill="#C8D4E3">${escapeXml(project.standardizedTitleVN.slice(0, 68))}</text>

    <!-- 4-Column HUD Metadata Grid -->
    <rect x="96" y="540" width="1208" height="240" rx="16" fill="#0B1D3A" stroke="rgba(200,212,227,0.18)" stroke-width="1.5"/>
    <text x="140" y="605" font-family="JetBrains Mono" font-weight="500" font-size="15" fill="#7E93AD" letter-spacing="2">CLIENT / ĐỐI TÁC</text>
    <text x="140" y="646" font-family="Be Vietnam Pro" font-weight="700" font-size="24" fill="#F0F6FC">${escapeXml(project.client.slice(0, 26))}</text>

    <text x="480" y="605" font-family="JetBrains Mono" font-weight="500" font-size="15" fill="#7E93AD" letter-spacing="2">ROLE / VAI TRÒ</text>
    <text x="480" y="646" font-family="Be Vietnam Pro" font-weight="700" font-size="24" fill="#F0F6FC">2D Graphic Designer</text>

    <text x="820" y="605" font-family="JetBrains Mono" font-weight="500" font-size="15" fill="#7E93AD" letter-spacing="2">CATEGORY</text>
    <text x="820" y="646" font-family="Be Vietnam Pro" font-weight="700" font-size="24" fill="#1E96FC">${escapeXml(catLabel)}</text>

    <text x="1140" y="605" font-family="JetBrains Mono" font-weight="500" font-size="15" fill="#7E93AD" letter-spacing="2">YEAR</text>
    <text x="1140" y="646" font-family="Chakra Petch" font-weight="700" font-size="28" fill="#F0F6FC">${escapeXml(project.year)}</text>

    <line x1="140" y1="690" x2="1260" y2="690" stroke="rgba(200,212,227,0.14)" stroke-width="1"/>
    <text x="140" y="738" font-family="JetBrains Mono" font-weight="500" font-size="17" fill="#C8D4E3">TOOLS: ${escapeXml(project.tools.join('  •  '))}</text>
  </svg>`;
  urls.push(await saveRenderedPng(`behance/${safeId}/01_Hero_Banner_1400px.png`, renderSvgToPng(heroSvg, 1400), publicBaseUrl));

  // 02_BRIEF_AND_CONCEPT (1400x860 — Light Agency Swiss Grid)
  const briefVN = wrapLines(project.briefVN, 42, 5);
  const briefEN = wrapLines(project.briefEN, 46, 5);
  const conceptVN = wrapLines(project.conceptVN, 42, 4);
  const conceptEN = wrapLines(project.conceptEN, 46, 4);
  const briefSvg = `
  <svg xmlns="http://www.w3.org/2000/svg" width="1400" height="860" viewBox="0 0 1400 860">
    <rect width="1400" height="860" fill="#F4F7FA"/>
    <text x="96" y="96" font-family="JetBrains Mono" font-weight="500" font-size="17" fill="#1E96FC" letter-spacing="3">02 // PROJECT BRIEF &amp; VISUAL DIRECTION</text>
    <text x="96" y="154" font-family="Chakra Petch" font-weight="700" font-size="48" fill="#0A1324">THE CHALLENGE &amp; DESIGN SOLUTION</text>
    <line x1="96" y1="186" x2="1304" y2="186" stroke="rgba(10,19,36,0.12)" stroke-width="1.5"/>

    <!-- Left Column: Vietnamese -->
    <rect x="96" y="226" width="584" height="550" rx="16" fill="#FFFFFF" stroke="rgba(10,19,36,0.10)" stroke-width="1.5"/>
    <text x="136" y="282" font-family="JetBrains Mono" font-weight="500" font-size="16" fill="#1E96FC" letter-spacing="2">[VI] BỐI CẢNH &amp; BÀI TOÁN</text>
    ${renderTextBlock(briefVN, 136, 332, 38, `font-family="Be Vietnam Pro" font-weight="400" font-size="23" fill="#0A1324"`)}
    <line x1="136" y1="535" x2="640" y2="535" stroke="rgba(10,19,36,0.08)" stroke-width="1"/>
    <text x="136" y="578" font-family="JetBrains Mono" font-weight="500" font-size="16" fill="#0066D6" letter-spacing="2">[VI] GIẢI PHÁP THỊ GIÁC</text>
    ${renderTextBlock(conceptVN, 136, 624, 36, `font-family="Be Vietnam Pro" font-weight="700" font-size="22" fill="#0A1324"`)}

    <!-- Right Column: English -->
    <rect x="720" y="226" width="584" height="550" rx="16" fill="#FFFFFF" stroke="rgba(10,19,36,0.10)" stroke-width="1.5"/>
    <text x="760" y="282" font-family="JetBrains Mono" font-weight="500" font-size="16" fill="#1E96FC" letter-spacing="2">[EN] CONTEXT &amp; BRIEF</text>
    ${renderTextBlock(briefEN, 760, 332, 38, `font-family="Be Vietnam Pro" font-weight="400" font-size="23" fill="#0A1324"`)}
    <line x1="760" y1="535" x2="1264" y2="535" stroke="rgba(10,19,36,0.08)" stroke-width="1"/>
    <text x="760" y="578" font-family="JetBrains Mono" font-weight="500" font-size="16" fill="#0066D6" letter-spacing="2">[EN] VISUAL CONCEPT</text>
    ${renderTextBlock(conceptEN, 760, 624, 36, `font-family="Be Vietnam Pro" font-weight="700" font-size="22" fill="#0A1324"`)}
  </svg>`;
  urls.push(await saveRenderedPng(`behance/${safeId}/02_Brief_and_Concept_1400px.png`, renderSvgToPng(briefSvg, 1400), publicBaseUrl));

  // 03_VISUAL_SYSTEM (1400x760 — Dark Veloce Palette & Type)
  const visualSvg = `
  <svg xmlns="http://www.w3.org/2000/svg" width="1400" height="760" viewBox="0 0 1400 760">
    <rect width="1400" height="760" fill="#060D1A"/>
    <text x="96" y="96" font-family="JetBrains Mono" font-weight="500" font-size="17" fill="#1E96FC" letter-spacing="3">03 // VISUAL SYSTEM — COLOR &amp; TYPOGRAPHY</text>
    <text x="96" y="154" font-family="Chakra Petch" font-weight="700" font-size="46" fill="#F0F6FC">COLOR PALETTE &amp; TYPE HIERARCHY</text>

    <!-- 5 Color Cards -->
    ${palette
      .slice(0, 5)
      .map((hex, i) => {
        const x = 96 + i * 246;
        return `
          <rect x="${x}" y="204" width="224" height="220" rx="14" fill="#0B1D3A" stroke="rgba(200,212,227,0.18)" stroke-width="1.5"/>
          <rect x="${x + 14}" y="218" width="196" height="136" rx="10" fill="${hex}" stroke="rgba(255,255,255,0.2)"/>
          <text x="${x + 18}" y="394" font-family="JetBrains Mono" font-weight="500" font-size="20" fill="#F0F6FC">${escapeXml(hex.toUpperCase())}</text>
        `;
      })
      .join('')}

    <!-- Typography Specimen -->
    <rect x="96" y="468" width="1208" height="214" rx="16" fill="#0B1D3A" stroke="rgba(200,212,227,0.16)" stroke-width="1.5"/>
    <text x="140" y="524" font-family="JetBrains Mono" font-weight="500" font-size="15" fill="#1E96FC" letter-spacing="2">DISPLAY HEADLINE // CHAKRA PETCH BOLD</text>
    <text x="140" y="586" font-family="Chakra Petch" font-weight="700" font-size="52" fill="#F0F6FC">Aa Bb Cc — BUILT FOR REAL-TIME 2026</text>
    <text x="140" y="644" font-family="Be Vietnam Pro" font-weight="400" font-size="22" fill="#C8D4E3">Body &amp; Vietnamese Editorial: Be Vietnam Pro • Technical HUD: JetBrains Mono</text>
  </svg>`;
  urls.push(await saveRenderedPng(`behance/${safeId}/03_Visual_System_1400px.png`, renderSvgToPng(visualSvg, 1400), publicBaseUrl));

  // 04_DELIVERABLES_GALLERY (1400x1020 — Agency Light Showcase embedding uploaded artwork if present)
  const gallerySvg = `
  <svg xmlns="http://www.w3.org/2000/svg" width="1400" height="1020" viewBox="0 0 1400 1020">
    <rect width="1400" height="1020" fill="#F4F7FA"/>
    <text x="96" y="96" font-family="JetBrains Mono" font-weight="500" font-size="17" fill="#1E96FC" letter-spacing="3">04 // KEY DELIVERABLES &amp; APPLICATIONS</text>
    <text x="96" y="152" font-family="Chakra Petch" font-weight="700" font-size="46" fill="#0A1324">2D ARTWORK SHOWCASE</text>

    <rect x="96" y="196" width="1208" height="740" rx="20" fill="#FFFFFF" stroke="rgba(10,19,36,0.12)" stroke-width="2"/>
    ${
      primaryImg && secondaryImg
        ? `<image href="${primaryImg}" x="128" y="228" width="560" height="676" preserveAspectRatio="xMidYMid meet"/>
           <image href="${secondaryImg}" x="712" y="228" width="560" height="676" preserveAspectRatio="xMidYMid meet"/>`
        : primaryImg
          ? `<image href="${primaryImg}" x="128" y="228" width="1144" height="676" preserveAspectRatio="xMidYMid meet"/>`
          : `<rect x="136" y="236" width="1128" height="660" rx="14" fill="#060D1A"/>
             <text x="700" y="540" text-anchor="middle" font-family="Chakra Petch" font-weight="700" font-size="40" fill="#1E96FC">UPLOAD 2D ARTWORK / MOCKUPS IN VELOCE STUDIO</text>
             <text x="700" y="596" text-anchor="middle" font-family="Be Vietnam Pro" font-weight="400" font-size="24" fill="#C8D4E3">Tải ảnh thiết kế gốc của dự án này lên để tự động lồng khung chuẩn Agency 1400px</text>`
    }
  </svg>`;
  urls.push(await saveRenderedPng(`behance/${safeId}/04_Deliverables_Gallery_1400px.png`, renderSvgToPng(gallerySvg, 1400), publicBaseUrl));

  // 05_FOOTER_CTA (1400x620 — Veloce Dark Closing)
  const footerSvg = `
  <svg xmlns="http://www.w3.org/2000/svg" width="1400" height="620" viewBox="0 0 1400 620">
    <defs>
      ${techGridPattern('fGrid', 'rgba(30,150,252,0.06)', 56)}
    </defs>
    <rect width="1400" height="620" fill="#040811"/>
    <rect width="1400" height="620" fill="url(#fGrid)"/>
    <rect x="0" y="612" width="1400" height="8" fill="#1E96FC"/>

    ${veloceLogoSvg(640, 88, 0.22, `ftr_${safeId}`)}
    <text x="700" y="256" text-anchor="middle" font-family="Chakra Petch" font-weight="700" font-size="56" fill="#F0F6FC" letter-spacing="3">THANK YOU FOR WATCHING</text>
    <text x="700" y="308" text-anchor="middle" font-family="Be Vietnam Pro" font-weight="400" font-size="24" fill="#C8D4E3">Cảm ơn bạn đã xem dự án • Hãy nhấn Appreciate nếu bạn yêu thích thiết kế này!</text>

    <rect x="250" y="366" width="900" height="128" rx="16" fill="#0B1D3A" stroke="#1E96FC" stroke-width="1.5"/>
    <text x="700" y="416" text-anchor="middle" font-family="JetBrains Mono" font-weight="500" font-size="18" fill="#1E96FC" letter-spacing="2">OPEN FOR FREELANCE &amp; BRAND COLLABORATIONS</text>
    <text x="700" y="462" text-anchor="middle" font-family="Be Vietnam Pro" font-weight="700" font-size="24" fill="#F0F6FC">${VELOCE_BRAND.email}  •  FB: /velocemedia.tndv</text>

    <text x="700" y="564" text-anchor="middle" font-family="JetBrains Mono" font-weight="500" font-size="16" fill="#7E93AD">© 2026 ${VELOCE_BRAND.fullName.toUpperCase()} — BUILT FOR REAL-TIME.</text>
  </svg>`;
  urls.push(await saveRenderedPng(`behance/${safeId}/05_Footer_CTA_1400px.png`, renderSvgToPng(footerSvg, 1400), publicBaseUrl));

  return urls;
}
