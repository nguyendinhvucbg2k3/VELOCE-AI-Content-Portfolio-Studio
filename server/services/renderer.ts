import fs from 'fs';
import path from 'path';
import { Resvg } from '@resvg/resvg-js';
import { FONTS_DIR, UPLOADS_DIR, VELOCE_BRAND, VELOCE_MARK_PATH } from '../config.js';
import { BehanceProject } from '../seed/behance32.js';
import { ColorMood, SlideLayout } from '../seed/topicBank.js';
import { PostSlide, saveRenderedPng } from '../storage.js';

interface MoodPalette {
  bg: string;
  card: string;
  ink: string;
  muted: string;
  accent: string;
  accent2: string;
  badgeText: string;
  isLight: boolean;
}

export const MOOD_PALETTES: Record<ColorMood, MoodPalette> = {
  CRIMSON_EDITORIAL: {
    bg: '#140609',
    card: '#230B11',
    ink: '#FFF1F2',
    muted: '#FDA4AF',
    accent: '#F43F5E',
    accent2: '#FB923C',
    badgeText: '#140609',
    isLight: false,
  },
  SWISS_GOLD: {
    bg: '#F5B700',
    card: '#111318',
    ink: '#0B0E14',
    muted: '#27272A',
    accent: '#0B0E14',
    accent2: '#FFFFFF',
    badgeText: '#F5B700',
    isLight: true,
  },
  RISO_CREAM: {
    bg: '#F4EFE6',
    card: '#FFFFFF',
    ink: '#101828',
    muted: '#475467',
    accent: '#1D4ED8',
    accent2: '#EA580C',
    badgeText: '#FFFFFF',
    isLight: true,
  },
  CYBER_VIOLET: {
    bg: '#0B0516',
    card: '#170C2E',
    ink: '#F8FAFC',
    muted: '#C4B5FD',
    accent: '#A855F7',
    accent2: '#22D3EE',
    badgeText: '#0B0516',
    isLight: false,
  },
  ACID_DARK: {
    bg: '#090C0E',
    card: '#141A1F',
    ink: '#F8FAFC',
    muted: '#94A3B8',
    accent: '#BEF264',
    accent2: '#38BDF8',
    badgeText: '#090C0E',
    isLight: false,
  },
  VELOCE_NAVY: {
    bg: '#060D1A',
    card: '#0B1D3A',
    ink: '#F0F6FC',
    muted: '#C8D4E3',
    accent: '#1E96FC',
    accent2: '#0066D6',
    badgeText: '#040811',
    isLight: false,
  },
};

const MOOD_ROTATION: ColorMood[] = [
  'RISO_CREAM',
  'CRIMSON_EDITORIAL',
  'SWISS_GOLD',
  'CYBER_VIOLET',
  'ACID_DARK',
  'VELOCE_NAVY',
];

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
      if (lines.length >= maxLines) {
        current = '';
        break;
      }
      current = w;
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
    .map((line, i) => `<text x="${x}" y="${y + i * lineHeight}" ${attrs}>${escapeXml(line)}</text>`)
    .join('\n');
}

async function resolveImageDataUri(imageUrlOrPath?: string): Promise<string | null> {
  if (!imageUrlOrPath) return null;
  if (imageUrlOrPath.startsWith('data:image/')) return imageUrlOrPath;

  // Fetch remote HTTPS image (Supabase Storage, AI Generated image, etc.) into Base64 for Resvg
  if (imageUrlOrPath.startsWith('https://') || imageUrlOrPath.startsWith('http://')) {
    try {
      const res = await fetch(imageUrlOrPath, { signal: AbortSignal.timeout(15000) });
      if (res.ok) {
        const contentType = res.headers.get('content-type') || 'image/png';
        const ab = await res.arrayBuffer();
        return `data:${contentType};base64,${Buffer.from(ab).toString('base64')}`;
      }
    } catch (e) {
      console.warn('[Renderer] Remote image fetch failed:', imageUrlOrPath, e);
    }
  }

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
    // ignore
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

function veloceLogoSvg(x: number, y: number, scale: number, idSuffix: string, tint?: string): string {
  if (tint) {
    return `
      <g transform="translate(${x}, ${y}) scale(${scale})">
        <g transform="translate(-70, -295)">
          <path fill="${tint}" fill-rule="evenodd" d="${VELOCE_MARK_PATH}"/>
        </g>
      </g>
    `;
  }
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
 * Rich Generative Bauhaus / Editorial Vector Artwork when no photo is provided —
 * guarantees every post looks like an artistic graphic design piece, never a plain text box!
 */
function generativePosterArtworkSvg(x: number, y: number, w: number, h: number, pal: MoodPalette, seedIdx: number): string {
  const cx = x + w * 0.52;
  const cy = y + h * 0.48;
  return `
    <g>
      <defs>
        <clipPath id="artClip_${seedIdx}">
          <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="22"/>
        </clipPath>
        <linearGradient id="artGrad_${seedIdx}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${pal.card}"/>
          <stop offset="55%" stop-color="${pal.accent}" stop-opacity="0.35"/>
          <stop offset="100%" stop-color="${pal.accent2}" stop-opacity="0.75"/>
        </linearGradient>
        <radialGradient id="orb_${seedIdx}" cx="65%" cy="35%" r="55%">
          <stop offset="0%" stop-color="${pal.accent}" stop-opacity="0.92"/>
          <stop offset="60%" stop-color="${pal.accent2}" stop-opacity="0.45"/>
          <stop offset="100%" stop-color="${pal.bg}" stop-opacity="0"/>
        </radialGradient>
        <pattern id="halftone_${seedIdx}" width="18" height="18" patternUnits="userSpaceOnUse">
          <circle cx="9" cy="9" r="2.4" fill="${pal.ink}" fill-opacity="0.14"/>
        </pattern>
      </defs>
      <g clip-path="url(#artClip_${seedIdx})">
        <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${pal.isLight ? '#101828' : pal.card}"/>
        <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#artGrad_${seedIdx})"/>
        <circle cx="${cx + 70}" cy="${cy - 40}" r="${Math.min(w, h) * 0.44}" fill="url(#orb_${seedIdx})"/>
        <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#halftone_${seedIdx})"/>

        <!-- Bauhaus / Editorial Geometric Composition -->
        <circle cx="${cx - 110}" cy="${cy + 60}" r="185" fill="none" stroke="${pal.accent}" stroke-width="3" stroke-opacity="0.75"/>
        <circle cx="${cx - 110}" cy="${cy + 60}" r="115" fill="${pal.accent2}" fill-opacity="0.24" stroke="#FFFFFF" stroke-width="1.5" stroke-opacity="0.5"/>
        <polygon points="${cx + 40},${y + 85} ${x + w - 75},${cy + 140} ${cx - 95},${cy + 140}" fill="none" stroke="#FFFFFF" stroke-width="2.5" stroke-opacity="0.7"/>
        <line x1="${x + 50}" y1="${cy}" x2="${x + w - 50}" y2="${cy}" stroke="#FFFFFF" stroke-opacity="0.22" stroke-width="1.5" stroke-dasharray="8 8"/>
        <line x1="${cx}" y1="${y + 40}" x2="${cx}" y2="${y + h - 40}" stroke="#FFFFFF" stroke-opacity="0.22" stroke-width="1.5" stroke-dasharray="8 8"/>

        <!-- Oversized Typographic Art Glyph -->
        <text x="${x + w - 65}" y="${y + h - 55}" text-anchor="end" font-family="Chakra Petch" font-weight="700" font-size="250" fill="#FFFFFF" fill-opacity="0.12">0${seedIdx + 1}</text>
        <rect x="${x + 42}" y="${y + 42}" width="180" height="36" rx="18" fill="rgba(0,0,0,0.45)" stroke="rgba(255,255,255,0.35)"/>
        <text x="${x + 132}" y="${y + 66}" text-anchor="middle" font-family="JetBrains Mono" font-weight="500" font-size="14" fill="#FFFFFF" letter-spacing="2">VELOCE ART // 26</text>
      </g>
    </g>
  `;
}

/**
 * Header & Footer Signature (keeps 100% Veloce Brand DNA across multi-color layouts, strictly inside Center Safe Zone x=130..950!)
 */
function renderBrandSignatureFrame(
  slideIndex: number,
  totalSlides: number,
  pal: MoodPalette,
  overDarkPhoto = false,
  creditTag?: string
): string {
  const textCol = overDarkPhoto ? '#F8FAFC' : pal.ink;
  const subCol = overDarkPhoto ? '#CBD5E1' : pal.muted;
  const pillBg = overDarkPhoto ? 'rgba(6,13,26,0.72)' : pal.isLight ? 'rgba(16,24,40,0.08)' : 'rgba(255,255,255,0.08)';
  const logoTint = pal.isLight && !overDarkPhoto ? pal.ink : undefined;

  return `
    <!-- Center Safe Zone Masthead (x: 130 -> 950 so Facebook Grid NEVER clips!) -->
    ${veloceLogoSvg(130, 54, 0.115, `sig_${slideIndex}`, logoTint)}
    <text x="206" y="78" font-family="Chakra Petch" font-weight="700" font-size="24" fill="${textCol}" letter-spacing="3">VELOCE</text>
    <text x="206" y="100" font-family="JetBrains Mono" font-weight="500" font-size="12" fill="${overDarkPhoto ? '#38BDF8' : pal.accent}" letter-spacing="2">2D GRAPHIC DESIGN</text>

    <rect x="836" y="56" width="114" height="38" rx="19" fill="${pillBg}"/>
    <text x="893" y="81" text-anchor="middle" font-family="JetBrains Mono" font-weight="500" font-size="16" fill="${textCol}">0${slideIndex + 1}/0${totalSlides}</text>

    <!-- Bottom Signature inside Safe Zone (x: 130 -> 950) -->
    <line x1="130" y1="1268" x2="950" y2="1268" stroke="${textCol}" stroke-opacity="0.18" stroke-width="1.5"/>
    <text x="130" y="1304" font-family="JetBrains Mono" font-weight="500" font-size="14" fill="${subCol}">BEHANCE.NET/TNDVVELOCE${creditTag ? `  •  ${escapeXml(creditTag.toUpperCase().slice(0, 28))}` : ''}</text>
    <text x="950" y="1304" text-anchor="end" font-family="Chakra Petch" font-weight="700" font-size="16" fill="${textCol}">BUILT FOR REAL-TIME.</text>
  `;
}

/**
 * VELOCE v3 Art-First Multi-Style Facebook Slide Renderer (1080x1350)
 * - 75-85% Visual / 15-25% Concise Hook Typography
 * - 5 Distinct Layouts + 6 Multi-Color Moods
 * - Center Safe Zone (x: 130..950) eliminating Facebook Multi-Photo edge clipping
 */
export async function renderFacebookSlide(
  postId: string,
  slideIndex: number,
  totalSlides: number,
  slide: PostSlide,
  publicBaseUrl?: string,
  postMood?: ColorMood
): Promise<string> {
  const moodKey: ColorMood =
    slide.colorMood ||
    postMood ||
    (slide.theme === 'LIGHT_AGENCY' ? 'RISO_CREAM' : MOOD_ROTATION[slideIndex % MOOD_ROTATION.length]);
  const pal = MOOD_PALETTES[moodKey] || MOOD_PALETTES.VELOCE_NAVY;

  const img1 = await resolveImageDataUri(slide.customImageUrl);
  const img2 = await resolveImageDataUri(slide.secondaryImageUrl);

  const layout: SlideLayout =
    slide.layout ||
    (slideIndex === 0 && img1 ? 'MAGAZINE_EDITORIAL' : img1 ? 'GALLERY_FULL_ART' : 'SWISS_POSTER_VISUAL');

  // Concise Hook Typography (fits strictly inside 820px Center Safe Zone x=130..950)
  const rawHead = (slide.headlineVN || 'VELOCE DESIGN').toUpperCase();
  const fontSize = rawHead.length > 42 ? 46 : rawHead.length > 28 ? 54 : 62;
  const maxCharsPerLine = fontSize >= 62 ? 19 : fontSize >= 54 ? 22 : 26;
  const lineH = Math.round(fontSize * 1.18);
  const hLines = wrapLines(rawHead, maxCharsPerLine, 3);
  const subText = (slide.bodyVN || slide.headlineEN || '').slice(0, 95);
  const subLines = wrapLines(subText, 44, 2);

  let bodySvg = '';

  if (layout === 'MAGAZINE_EDITORIAL') {
    // Full-bleed Art Magazine Cover (80% Visual impact!)
    bodySvg = `
      ${
        img1
          ? `<image href="${img1}" x="0" y="0" width="1080" height="1350" preserveAspectRatio="xMidYMid slice"/>`
          : generativePosterArtworkSvg(0, 0, 1080, 1350, pal, slideIndex)
      }
      <defs>
        <linearGradient id="magTop" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#040811" stop-opacity="0.82"/>
          <stop offset="100%" stop-color="#040811" stop-opacity="0"/>
        </linearGradient>
        <linearGradient id="magBot" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#040811" stop-opacity="0"/>
          <stop offset="38%" stop-color="#040811" stop-opacity="0.78"/>
          <stop offset="100%" stop-color="#040811" stop-opacity="0.96"/>
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="1080" height="210" fill="url(#magTop)"/>
      <rect x="0" y="720" width="1080" height="630" fill="url(#magBot)"/>

      <rect x="130" y="850" width="340" height="38" rx="6" fill="${pal.accent}"/>
      <text x="148" y="875" font-family="JetBrains Mono" font-weight="500" font-size="16" fill="${pal.badgeText}" letter-spacing="2">${escapeXml(slide.badge.slice(0, 26).toUpperCase())}</text>

      ${renderTextBlock(hLines, 130, 956, lineH, `font-family="Chakra Petch" font-weight="700" font-size="${fontSize}" fill="#FFFFFF"`)}
      ${renderTextBlock(subLines, 130, 956 + hLines.length * lineH + 14, 34, `font-family="Be Vietnam Pro" font-weight="400" font-size="23" fill="#E2E8F0"`)}
      ${renderBrandSignatureFrame(slideIndex, totalSlides, pal, true, slide.creditTag)}
    `;
  } else if (layout === 'GALLERY_FULL_ART') {
    // Exhibition Gallery Showcase: 75% Artwork window + crisp gallery plaque
    bodySvg = `
      <rect width="1080" height="1350" fill="${pal.bg}"/>
      ${
        img1
          ? `<defs>
               <clipPath id="galClip"><rect x="110" y="136" width="860" height="770" rx="22"/></clipPath>
             </defs>
             <rect x="106" y="132" width="868" height="778" rx="24" fill="${pal.card}" stroke="${pal.accent}" stroke-opacity="0.45" stroke-width="2"/>
             <image href="${img1}" x="110" y="136" width="860" height="770" preserveAspectRatio="xMidYMid slice" clip-path="url(#galClip)"/>`
          : generativePosterArtworkSvg(110, 136, 860, 770, pal, slideIndex)
      }
      <rect x="130" y="944" width="330" height="36" rx="6" fill="${pal.accent}"/>
      <text x="148" y="968" font-family="JetBrains Mono" font-weight="500" font-size="15" fill="${pal.badgeText}" letter-spacing="2">${escapeXml(slide.badge.slice(0, 26).toUpperCase())}</text>

      ${renderTextBlock(hLines.slice(0, 2), 130, 1044, lineH, `font-family="Chakra Petch" font-weight="700" font-size="${Math.min(fontSize, 54)}" fill="${pal.ink}"`)}
      ${renderTextBlock(subLines.slice(0, 2), 130, 1044 + Math.min(hLines.length, 2) * lineH + 10, 32, `font-family="Be Vietnam Pro" font-weight="400" font-size="22" fill="${pal.muted}"`)}
      ${renderBrandSignatureFrame(slideIndex, totalSlides, pal, false, slide.creditTag)}
    `;
  } else if (layout === 'SPLIT_BEFORE_AFTER') {
    // 50/50 Visual Makeover Split
    bodySvg = `
      <rect width="1080" height="1350" fill="${pal.bg}"/>
      <defs>
        <clipPath id="bfClip"><rect x="130" y="136" width="820" height="370" rx="18"/></clipPath>
        <clipPath id="afClip"><rect x="130" y="532" width="820" height="410" rx="18"/></clipPath>
      </defs>

      <!-- BEFORE Panel -->
      <rect x="130" y="136" width="820" height="370" rx="18" fill="#1E293B" stroke="#EF4444" stroke-width="2"/>
      ${
        img2
          ? `<image href="${img2}" x="130" y="136" width="820" height="370" preserveAspectRatio="xMidYMid slice" opacity="0.55" clip-path="url(#bfClip)"/>`
          : `<text x="540" y="315" text-anchor="middle" font-family="Be Vietnam Pro" font-weight="400" font-size="26" fill="#94A3B8">BỐ CỤC RỐI • SAI TƯƠNG PHẢN • THAM CHỮ</text>
             <line x1="230" y1="220" x2="850" y2="420" stroke="#EF4444" stroke-width="3" stroke-opacity="0.55"/>`
      }
      <rect x="154" y="158" width="164" height="38" rx="8" fill="#EF4444"/>
      <text x="236" y="183" text-anchor="middle" font-family="JetBrains Mono" font-weight="500" font-size="16" fill="#FFFFFF">✕ BEFORE</text>

      <!-- AFTER Panel -->
      <rect x="130" y="532" width="820" height="410" rx="18" fill="${pal.card}" stroke="#10B981" stroke-width="3"/>
      ${
        img1
          ? `<image href="${img1}" x="130" y="532" width="820" height="410" preserveAspectRatio="xMidYMid slice" clip-path="url(#afClip)"/>`
          : generativePosterArtworkSvg(130, 532, 820, 410, pal, slideIndex)
      }
      <rect x="154" y="554" width="164" height="38" rx="8" fill="#10B981"/>
      <text x="236" y="579" text-anchor="middle" font-family="JetBrains Mono" font-weight="500" font-size="16" fill="#040811">✓ AFTER</text>

      ${renderTextBlock(hLines.slice(0, 2), 130, 1025, 58, `font-family="Chakra Petch" font-weight="700" font-size="48" fill="${pal.ink}"`)}
      ${renderTextBlock(subLines.slice(0, 2), 130, 1150, 32, `font-family="Be Vietnam Pro" font-weight="400" font-size="22" fill="${pal.muted}"`)}
      ${renderBrandSignatureFrame(slideIndex, totalSlides, pal, false, slide.creditTag)}
    `;
  } else if (layout === 'DYNAMIC_POLL_CARD') {
    // A/B Design Battle Card
    bodySvg = `
      <rect width="1080" height="1350" fill="${pal.bg}"/>
      <text x="540" y="185" text-anchor="middle" font-family="JetBrains Mono" font-weight="500" font-size="18" fill="${pal.accent}" letter-spacing="3">${escapeXml(slide.badge.toUpperCase())}</text>
      ${renderTextBlock(hLines.slice(0, 2), 130, 255, 58, `font-family="Chakra Petch" font-weight="700" font-size="48" fill="${pal.ink}"`)}

      <!-- Option A vs Option B Dual Art Cards -->
      <rect x="130" y="370" width="394" height="690" rx="20" fill="#F4EFE6" stroke="${pal.ink}" stroke-opacity="0.15" stroke-width="2"/>
      ${
        img1
          ? `<image href="${img1}" x="146" y="446" width="362" height="500" preserveAspectRatio="xMidYMid slice"/>`
          : `<circle cx="327" cy="680" r="120" fill="#1D4ED8" fill-opacity="0.16" stroke="#1D4ED8" stroke-width="3"/>
             <text x="327" y="705" text-anchor="middle" font-family="Chakra Petch" font-weight="700" font-size="86" fill="#101828">Aa</text>`
      }
      <rect x="154" y="392" width="136" height="40" rx="8" fill="#101828"/>
      <text x="222" y="418" text-anchor="middle" font-family="JetBrains Mono" font-weight="500" font-size="17" fill="#FFFFFF">OPTION A</text>
      <text x="327" y="1015" text-anchor="middle" font-family="Be Vietnam Pro" font-weight="700" font-size="22" fill="#101828">LIGHT EDITORIAL</text>

      <rect x="556" y="370" width="394" height="690" rx="20" fill="#060D1A" stroke="#1E96FC" stroke-width="2.5"/>
      ${
        img2
          ? `<image href="${img2}" x="572" y="446" width="362" height="500" preserveAspectRatio="xMidYMid slice"/>`
          : `<circle cx="753" cy="680" r="120" fill="#1E96FC" fill-opacity="0.22" stroke="#1E96FC" stroke-width="3"/>
             <text x="753" y="705" text-anchor="middle" font-family="Chakra Petch" font-weight="700" font-size="86" fill="#F0F6FC">Bb</text>`
      }
      <rect x="580" y="392" width="136" height="40" rx="8" fill="#1E96FC"/>
      <text x="648" y="418" text-anchor="middle" font-family="JetBrains Mono" font-weight="500" font-size="17" fill="#040811">OPTION B</text>
      <text x="753" y="1015" text-anchor="middle" font-family="Be Vietnam Pro" font-weight="700" font-size="22" fill="#F0F6FC">DARK TECH</text>

      <!-- Center VS Emblem -->
      <circle cx="540" cy="715" r="42" fill="${pal.accent}" stroke="${pal.bg}" stroke-width="6"/>
      <text x="540" y="726" text-anchor="middle" font-family="Chakra Petch" font-weight="700" font-size="28" fill="${pal.badgeText}">VS</text>

      <text x="540" y="1145" text-anchor="middle" font-family="Be Vietnam Pro" font-weight="700" font-size="26" fill="${pal.ink}">COMMENT [ A ] HOẶC [ B ] BÊN DƯỚI!</text>
      ${renderBrandSignatureFrame(slideIndex, totalSlides, pal, false, slide.creditTag)}
    `;
  } else {
    // SWISS_POSTER_VISUAL (Multi-color Swiss Graphic Design Poster — Art top/center + crisp hook)
    bodySvg = `
      <defs>${techGridPattern(`swGrid_${slideIndex}`, pal.isLight ? 'rgba(16,24,40,0.06)' : 'rgba(255,255,255,0.06)', 60)}</defs>
      <rect width="1080" height="1350" fill="${pal.bg}"/>
      <rect width="1080" height="1350" fill="url(#swGrid_${slideIndex})"/>
      <rect x="0" y="0" width="1080" height="14" fill="${pal.accent}"/>

      <!-- Visual Hero Canvas (65% height) -->
      ${
        img1
          ? `<defs><clipPath id="swClip"><rect x="130" y="140" width="820" height="650" rx="22"/></clipPath></defs>
             <image href="${img1}" x="130" y="140" width="820" height="650" preserveAspectRatio="xMidYMid slice" clip-path="url(#swClip)"/>`
          : generativePosterArtworkSvg(130, 140, 820, 650, pal, slideIndex)
      }

      <rect x="130" y="832" width="350" height="38" rx="6" fill="${pal.accent}"/>
      <text x="150" y="857" font-family="JetBrains Mono" font-weight="500" font-size="15" fill="${pal.badgeText}" letter-spacing="2">${escapeXml(slide.badge.slice(0, 26).toUpperCase())}</text>

      ${renderTextBlock(hLines, 130, 942, lineH, `font-family="Chakra Petch" font-weight="700" font-size="${fontSize}" fill="${pal.ink}"`)}
      ${renderTextBlock(subLines, 130, 942 + hLines.length * lineH + 14, 34, `font-family="Be Vietnam Pro" font-weight="400" font-size="23" fill="${pal.muted}"`)}
      ${renderBrandSignatureFrame(slideIndex, totalSlides, pal, false, slide.creditTag)}
    `;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350">${bodySvg}</svg>`;
  const png = renderSvgToPng(svg, 1080);
  return saveRenderedPng(`fb/${postId}_slide_${slideIndex + 1}.png`, png, publicBaseUrl);
}

/**
 * Render ALL 6 Standardized Hybrid Behance Modules for a Project
 */
export async function renderBehanceMasterPackage(
  project: BehanceProject,
  publicBaseUrl?: string
): Promise<string[]> {
  const safeId = project.id.replace(/[^a-zA-Z0-9_-]/g, '');
  const urls: string[] = [];
  const primaryImg = await resolveImageDataUri(project.uploadedAssets?.[0]);
  const secondaryImg = await resolveImageDataUri(project.uploadedAssets?.[1]);
  const palette = project.palette?.length ? project.palette : ['#060D1A', '#0B1D3A', '#1E96FC', '#C8D4E3', '#F4F7FA'];
  const catLabel = project.category.replace(/_/g, ' ');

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
        ? `<image href="${primaryImg}" x="0" y="0" width="1616" height="1264" preserveAspectRatio="xMidYMid slice" opacity="0.35"/>
           <rect width="1616" height="1264" fill="url(#covGrad)" opacity="0.68"/>`
        : ''
    }
    <rect x="64" y="64" width="1488" height="1136" rx="20" fill="none" stroke="rgba(200,212,227,0.22)" stroke-width="2"/>
    <rect x="64" y="64" width="1488" height="10" fill="url(#covAccent)"/>

    <rect x="112" y="120" width="210" height="52" rx="8" fill="#1E96FC"/>
    <text x="217" y="154" text-anchor="middle" font-family="JetBrains Mono" font-weight="500" font-size="24" fill="#040811">${escapeXml(project.code)}</text>

    <rect x="344" y="120" width="380" height="52" rx="8" fill="rgba(11,29,58,0.85)" stroke="rgba(200,212,227,0.3)" stroke-width="1.5"/>
    <text x="534" y="154" text-anchor="middle" font-family="JetBrains Mono" font-weight="500" font-size="20" fill="#C8D4E3" letter-spacing="2">${escapeXml(catLabel)}</text>

    <text x="1504" y="154" text-anchor="end" font-family="JetBrains Mono" font-weight="500" font-size="22" fill="#7E93AD">${escapeXml(project.year)} // VELOCE</text>

    ${renderTextBlock(coverTitleLines, 112, 470, 108, `font-family="Chakra Petch" font-weight="700" font-size="88" fill="#F0F6FC"`)}
    <text x="112" y="${470 + coverTitleLines.length * 108 + 26}" font-family="Be Vietnam Pro" font-weight="700" font-size="34" fill="#1E96FC">${escapeXml(project.standardizedTitleVN.slice(0, 56))}</text>

    <line x1="112" y1="1020" x2="1504" y2="1020" stroke="rgba(200,212,227,0.2)" stroke-width="1.5"/>
    ${veloceLogoSvg(112, 1046, 0.16, `cov_${safeId}`)}
    <text x="216" y="1090" font-family="Chakra Petch" font-weight="700" font-size="34" fill="#F0F6FC" letter-spacing="3">VELOCE</text>
    <text x="216" y="1124" font-family="JetBrains Mono" font-weight="500" font-size="17" fill="#7E93AD">2D GRAPHIC DESIGN • ${escapeXml(project.client.toUpperCase().slice(0, 34))}</text>

    ${palette
      .slice(0, 5)
      .map(
        (hex, idx) =>
          `<rect x="${1210 + idx * 58}" y="1068" width="44" height="44" rx="8" fill="${hex}" stroke="rgba(255,255,255,0.35)" stroke-width="1.5"/>`
      )
      .join('')}
  </svg>`;
  urls.push(await saveRenderedPng(`behance/${safeId}/00_Cover_1616x1264.png`, renderSvgToPng(coverSvg, 1616), publicBaseUrl));

  const heroTitle = wrapLines(project.standardizedTitleEN.toUpperCase(), 26, 2);
  const heroSvg = `
  <svg xmlns="http://www.w3.org/2000/svg" width="1400" height="900" viewBox="0 0 1400 900">
    <defs>${techGridPattern('hGrid', 'rgba(30,150,252,0.06)', 56)}</defs>
    <rect width="1400" height="900" fill="#060D1A"/>
    <rect width="1400" height="900" fill="url(#hGrid)"/>
    <rect x="0" y="0" width="1400" height="8" fill="#1E96FC"/>
    <text x="96" y="102" font-family="JetBrains Mono" font-weight="500" font-size="18" fill="#1E96FC" letter-spacing="3">01 // CASE STUDY OVERVIEW — ${escapeXml(project.code)}</text>
    ${renderTextBlock(heroTitle, 96, 210, 92, `font-family="Chakra Petch" font-weight="700" font-size="74" fill="#F0F6FC"`)}
    <text x="96" y="${210 + heroTitle.length * 92 + 12}" font-family="Be Vietnam Pro" font-weight="700" font-size="30" fill="#C8D4E3">${escapeXml(project.standardizedTitleVN.slice(0, 68))}</text>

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
    <rect x="96" y="226" width="584" height="550" rx="16" fill="#FFFFFF" stroke="rgba(10,19,36,0.10)" stroke-width="1.5"/>
    <text x="136" y="282" font-family="JetBrains Mono" font-weight="500" font-size="16" fill="#1E96FC" letter-spacing="2">[VI] BỐI CẢNH &amp; BÀI TOÁN</text>
    ${renderTextBlock(briefVN, 136, 332, 38, `font-family="Be Vietnam Pro" font-weight="400" font-size="23" fill="#0A1324"`)}
    <line x1="136" y1="535" x2="640" y2="535" stroke="rgba(10,19,36,0.08)" stroke-width="1"/>
    <text x="136" y="578" font-family="JetBrains Mono" font-weight="500" font-size="16" fill="#0066D6" letter-spacing="2">[VI] GIẢI PHÁP THỊ GIÁC</text>
    ${renderTextBlock(conceptVN, 136, 624, 36, `font-family="Be Vietnam Pro" font-weight="700" font-size="22" fill="#0A1324"`)}
    <rect x="720" y="226" width="584" height="550" rx="16" fill="#FFFFFF" stroke="rgba(10,19,36,0.10)" stroke-width="1.5"/>
    <text x="760" y="282" font-family="JetBrains Mono" font-weight="500" font-size="16" fill="#1E96FC" letter-spacing="2">[EN] CONTEXT &amp; BRIEF</text>
    ${renderTextBlock(briefEN, 760, 332, 38, `font-family="Be Vietnam Pro" font-weight="400" font-size="23" fill="#0A1324"`)}
    <line x1="760" y1="535" x2="1264" y2="535" stroke="rgba(10,19,36,0.08)" stroke-width="1"/>
    <text x="760" y="578" font-family="JetBrains Mono" font-weight="500" font-size="16" fill="#0066D6" letter-spacing="2">[EN] VISUAL CONCEPT</text>
    ${renderTextBlock(conceptEN, 760, 624, 36, `font-family="Be Vietnam Pro" font-weight="700" font-size="22" fill="#0A1324"`)}
  </svg>`;
  urls.push(await saveRenderedPng(`behance/${safeId}/02_Brief_and_Concept_1400px.png`, renderSvgToPng(briefSvg, 1400), publicBaseUrl));

  const visualSvg = `
  <svg xmlns="http://www.w3.org/2000/svg" width="1400" height="760" viewBox="0 0 1400 760">
    <rect width="1400" height="760" fill="#060D1A"/>
    <text x="96" y="96" font-family="JetBrains Mono" font-weight="500" font-size="17" fill="#1E96FC" letter-spacing="3">03 // VISUAL SYSTEM — COLOR &amp; TYPOGRAPHY</text>
    <text x="96" y="154" font-family="Chakra Petch" font-weight="700" font-size="46" fill="#F0F6FC">COLOR PALETTE &amp; TYPE HIERARCHY</text>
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
    <rect x="96" y="468" width="1208" height="214" rx="16" fill="#0B1D3A" stroke="rgba(200,212,227,0.16)" stroke-width="1.5"/>
    <text x="140" y="524" font-family="JetBrains Mono" font-weight="500" font-size="15" fill="#1E96FC" letter-spacing="2">DISPLAY HEADLINE // CHAKRA PETCH BOLD</text>
    <text x="140" y="586" font-family="Chakra Petch" font-weight="700" font-size="52" fill="#F0F6FC">Aa Bb Cc — BUILT FOR REAL-TIME 2026</text>
    <text x="140" y="644" font-family="Be Vietnam Pro" font-weight="400" font-size="22" fill="#C8D4E3">Body &amp; Vietnamese Editorial: Be Vietnam Pro • Technical HUD: JetBrains Mono</text>
  </svg>`;
  urls.push(await saveRenderedPng(`behance/${safeId}/03_Visual_System_1400px.png`, renderSvgToPng(visualSvg, 1400), publicBaseUrl));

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
             <text x="700" y="540" text-anchor="middle" font-family="Chakra Petch" font-weight="700" font-size="40" fill="#1E96FC">CHỌN TÁC PHẨM TỪ ASSET LIBRARY HOẶC TẢI LÊN</text>
             <text x="700" y="596" text-anchor="middle" font-family="Be Vietnam Pro" font-weight="400" font-size="24" fill="#C8D4E3">Tự động lồng khung chuẩn Agency 1400px</text>`
    }
  </svg>`;
  urls.push(await saveRenderedPng(`behance/${safeId}/04_Deliverables_Gallery_1400px.png`, renderSvgToPng(gallerySvg, 1400), publicBaseUrl));

  const footerSvg = `
  <svg xmlns="http://www.w3.org/2000/svg" width="1400" height="620" viewBox="0 0 1400 620">
    <defs>${techGridPattern('fGrid', 'rgba(30,150,252,0.06)', 56)}</defs>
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
