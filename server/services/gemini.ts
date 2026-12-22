import { GoogleGenAI } from '@google/genai';
import { VELOCE_BRAND } from '../config.js';
import { BehanceProject } from '../seed/behance32.js';
import { ColorMood, SlideLayout, TopicItem } from '../seed/topicBank.js';
import { FacebookPost, PostSlide, saveAssetBuffer, StudioAsset } from '../storage.js';

const ALL_MOODS: ColorMood[] = [
  'RISO_CREAM',
  'CRIMSON_EDITORIAL',
  'SWISS_GOLD',
  'CYBER_VIOLET',
  'ACID_DARK',
  'VELOCE_NAVY',
];

export function pickNonRepeatingMoods(lastMood?: ColorMood): [ColorMood, ColorMood, ColorMood] {
  const pool = ALL_MOODS.filter((m) => m !== lastMood);
  return [pool[0], pool[1], pool[2]];
}

export async function generateAndStoreAiArtwork(
  prompt: string,
  publicBaseUrl?: string
): Promise<string> {
  const cleanPrompt = `${prompt}, high-end graphic design editorial illustration, artistic composition, crisp shapes, tactile risograph and studio lighting, no text, no watermark, 8k`;
  const seed = Math.floor(Math.random() * 999999);
  const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(cleanPrompt)}?width=1080&height=1080&seed=${seed}&nologo=true&model=flux`;

  const res = await fetch(url, { signal: AbortSignal.timeout(35000) });
  if (!res.ok) {
    throw new Error(`AI Art service returned HTTP ${res.status}`);
  }
  const buf = Buffer.from(await res.arrayBuffer());
  const fileName = `ai/art_${Date.now()}_${seed}.jpg`;
  return saveAssetBuffer(fileName, buf, 'image/jpeg', publicBaseUrl);
}

function getNextWeekDates(): { mon: string; wed: string; fri: string; weekLabel: string } {
  const now = new Date();
  const day = now.getDay();
  const daysToNextMon = day === 0 ? 1 : (8 - day) % 7 || 7;
  const mon = new Date(now);
  mon.setDate(now.getDate() + daysToNextMon);
  mon.setHours(19, 30, 0, 0);

  const wed = new Date(mon);
  wed.setDate(mon.getDate() + 2);
  wed.setHours(20, 0, 0, 0);

  const fri = new Date(mon);
  fri.setDate(mon.getDate() + 4);
  fri.setHours(19, 30, 0, 0);

  const year = mon.getFullYear();
  const startOfYear = new Date(year, 0, 1);
  const weekNum = Math.ceil(((mon.getTime() - startOfYear.getTime()) / 86400000 + startOfYear.getDay() + 1) / 7);
  return {
    mon: mon.toISOString(),
    wed: wed.toISOString(),
    fri: fri.toISOString(),
    weekLabel: `${year}-W${String(weekNum).padStart(2, '0')}`,
  };
}

export async function generateWeeklyFacebookPosts(
  apiKey: string,
  featuredProject: BehanceProject | undefined,
  topicHint?: string,
  libraryAssets: StudioAsset[] = [],
  lastMood?: ColorMood
): Promise<Omit<FacebookPost, 'renderedImageUrls' | 'status' | 'createdAt' | 'updatedAt'>[]> {
  const dates = getNextWeekDates();
  const [mood1, mood2, mood3] = pickNonRepeatingMoods(lastMood);
  const showcaseAsset1 = libraryAssets[0]?.url;
  const showcaseAsset2 = libraryAssets[1]?.url || showcaseAsset1;
  const projTitle = featuredProject?.standardizedTitleEN || 'VELOCE Visual Identity & Key Visual';

  if (apiKey && apiKey.trim().length > 10) {
    try {
      const ai = new GoogleGenAI({ apiKey: apiKey.trim() });
      const prompt = `Bạn là Giám đốc Nghệ thuật (Art Director) cho Fanpage Thiết kế Đồ họa VELOCE (Thạc Nguyễn Đình Vũ — 2D Graphic Designer).
QUY TẮC SỐNG CÒN CỦA BẢN V3 (ART-FIRST):
1. CHỮ TRÊN ẢNH PHẢI CỰC KỲ CÔ ĐỌNG (75% Visual - 25% Text):
   - headlineVN: tối đa 6–8 từ (Hook thật đắt, sắc bén).
   - bodyVN: tối đa 12–16 từ (1 câu phụ cực gọn).
   - Toàn bộ kiến thức sâu, phân tích chuyên môn và bản dịch tiếng Anh đưa hết xuống captionVN & captionEN!
2. ĐA SẮC & ĐA LAYOUT (KHÔNG LẶP MÀU, KHÔNG DÙNG DESIGN ANATOMY):
   - Bài Thứ 2 (P1_ART_SHOWCASE, CAROUSEL_1080x1350, 3 slides): Trưng bày tác phẩm "${projTitle}". Dùng layout "GALLERY_FULL_ART" và colorMood "${mood1}".
   - Bài Thứ 4 (P4_WORLD_NEWS_AI hoặc P3_DESIGN_ENCYCLOPEDIA, CAROUSEL_1080x1350, 3 slides): Tin tức thiết kế quốc tế (tham khảo It's Nice That, Brand New, BP&O, Abduzeedo) hoặc Bách khoa Đồ họa 2D. ${topicHint ? `Chủ đề ưu tiên: ${topicHint}.` : ''} Dùng layout "MAGAZINE_EDITORIAL" cho slide 1, "SWISS_POSTER_VISUAL" cho slide 2-3, colorMood "${mood2}".
   - Bài Thứ 6 (P2_BEFORE_AFTER hoặc P5_CREATIVE_LIFE_BOOKING, SINGLE_1080x1350, 1 slide): Lột xác Before/After ("SPLIT_BEFORE_AFTER") hoặc A/B Design Poll ("DYNAMIC_POLL_CARD") kéo bình luận + mở Booking, colorMood "${mood3}".

Trả về DUY NHẤT JSON mảng 3 phần tử:
[
  {
    "daySlot": "MON" | "WED" | "FRI",
    "pillar": "P1_ART_SHOWCASE" | "P2_BEFORE_AFTER" | "P3_DESIGN_ENCYCLOPEDIA" | "P4_WORLD_NEWS_AI" | "P5_CREATIVE_LIFE_BOOKING",
    "format": "CAROUSEL_1080x1350" | "SINGLE_1080x1350",
    "colorMood": "${mood1}",
    "referenceSource": "VD: It's Nice That / Brand New (nếu là bài tin quốc tế)",
    "title": "Tiêu đề quản lý",
    "captionVN": "Caption tiếng Việt sâu sắc, chuyên môn cao, có CTA",
    "captionEN": "Matching concise English caption",
    "hashtags": ["#VeloceDesign", "#GraphicDesign", "#2DArt"],
    "slides": [
      {
        "badge": "P1 // ART SHOWCASE",
        "headlineVN": "HOOK NGẮN <= 7 TỪ",
        "headlineEN": "SHORT EN HOOK",
        "bodyVN": "1 câu phụ thật ngắn <= 14 từ",
        "bodyEN": "Short English subtitle",
        "layout": "GALLERY_FULL_ART" | "MAGAZINE_EDITORIAL" | "SPLIT_BEFORE_AFTER" | "SWISS_POSTER_VISUAL" | "DYNAMIC_POLL_CARD",
        "colorMood": "RISO_CREAM" | "CRIMSON_EDITORIAL" | "SWISS_GOLD" | "CYBER_VIOLET" | "ACID_DARK" | "VELOCE_NAVY",
        "artPrompt": "Detailed English visual art prompt for AI illustration (no text)"
      }
    ]
  }
]`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: prompt,
        config: { responseMimeType: 'application/json' },
      });

      const parsed = JSON.parse(response.text?.trim() || '[]');
      if (Array.isArray(parsed) && parsed.length === 3) {
        const slotMap = { MON: dates.mon, WED: dates.wed, FRI: dates.fri };
        const moods = [mood1, mood2, mood3];
        return parsed.map((item: any, idx: number) => {
          const slot: 'MON' | 'WED' | 'FRI' = idx === 0 ? 'MON' : idx === 1 ? 'WED' : 'FRI';
          const m = item.colorMood || moods[idx];
          return {
            id: `fb-${dates.weekLabel}-${slot.toLowerCase()}-${Date.now().toString(36)}`,
            weekLabel: dates.weekLabel,
            daySlot: slot,
            scheduledAt: slotMap[slot],
            pillar: item.pillar || 'P1_ART_SHOWCASE',
            format: item.format || (idx === 2 ? 'SINGLE_1080x1350' : 'CAROUSEL_1080x1350'),
            colorMood: m,
            referenceSource: item.referenceSource,
            title: item.title || `Bài ${slot} — ${dates.weekLabel}`,
            captionVN: item.captionVN || '',
            captionEN: item.captionEN || '',
            hashtags: Array.isArray(item.hashtags) ? item.hashtags : ['#VeloceDesign', '#2DGraphicDesign'],
            slides: (Array.isArray(item.slides) ? item.slides : []).map((s: any, sIdx: number): PostSlide => ({
              badge: s.badge || `0${sIdx + 1} // VELOCE ART`,
              headlineVN: s.headlineVN || 'NGHỆ THUẬT THỊ GIÁC 2D',
              headlineEN: s.headlineEN || '2D VISUAL ARTISTRY',
              bodyVN: s.bodyVN || '',
              bodyEN: s.bodyEN || '',
              layout: s.layout || (idx === 0 ? 'GALLERY_FULL_ART' : idx === 1 ? 'MAGAZINE_EDITORIAL' : 'DYNAMIC_POLL_CARD'),
              colorMood: s.colorMood || m,
              customImageUrl: idx === 0 ? (sIdx % 2 === 0 ? showcaseAsset1 : showcaseAsset2) : undefined,
              artPrompt: s.artPrompt,
              creditTag: item.referenceSource,
            })),
          };
        });
      }
    } catch (err) {
      console.error('[Gemini v3] Fallback to curated Art-First weekly pack:', err);
    }
  }

  const suffix = Date.now().toString(36);
  return [
    {
      id: `fb-${dates.weekLabel}-mon-${suffix}`,
      weekLabel: dates.weekLabel,
      daySlot: 'MON',
      scheduledAt: dates.mon,
      pillar: 'P1_ART_SHOWCASE',
      format: 'CAROUSEL_1080x1350',
      colorMood: mood1,
      title: `Art Showcase: ${projTitle}`,
      captionVN: `🎨 ART & PORTFOLIO SHOWCASE // ${projTitle}\n\nTrong thiết kế đồ họa 2D hiện đại, tác phẩm phải tự lên tiếng trước khi người xem đọc chữ. Từ cách kiểm soát tương phản ánh sáng, tỷ lệ khoảng thở cho đến độ sắc nét khi bước ra ấn phẩm thực tế — mọi chi tiết đều được tính toán có chủ đích.\n\n👉 Xem trọn bộ Case Study độ phân giải cao trên Behance: ${VELOCE_BRAND.behanceUrl}\n📩 Nhận tư vấn & thiết kế Key Visual, Brand Identity, Social Kit cho cá nhân & doanh nghiệp.`,
      captionEN: `🎨 ART & PORTFOLIO SHOWCASE // ${projTitle}\n\nIn strong 2D graphic design, the visual speaks long before the copy is read. Every focal contrast, negative space ratio, and real-world mockup application is engineered with intent.\n\n👉 Full high-res showcase: ${VELOCE_BRAND.behanceUrl}`,
      hashtags: ['#VeloceArt', '#2DGraphicDesign', '#PortfolioShowcase', '#VisualIdentity', '#Behance'],
      slides: [
        {
          badge: 'P1 // ARTWORK SHOWCASE',
          headlineVN: 'KHI THỊ GIÁC LÊN TIẾNG TRƯỚC LỜI NÓI',
          headlineEN: 'VISUALS THAT SPEAK FIRST',
          bodyVN: 'Tác phẩm thực chiến từ kho thiết kế 2D & Key Visual của VELOCE.',
          bodyEN: 'Curated 2D artwork from the Veloce archive.',
          layout: 'GALLERY_FULL_ART',
          colorMood: mood1,
          customImageUrl: showcaseAsset1,
        },
        {
          badge: 'DETAIL & APPLICATION',
          headlineVN: 'SẮC NÉT TRÊN TỪNG ĐIỂM CHẠM THỰC TẾ',
          headlineEN: 'TACTILE REAL-WORLD EXECUTION',
          bodyVN: 'Từ màn hình kỹ thuật số đến ấn phẩm in ấn & merchandise.',
          bodyEN: 'From digital screens to physical brand touchpoints.',
          layout: 'GALLERY_FULL_ART',
          colorMood: mood1,
          customImageUrl: showcaseAsset2,
        },
      ],
    },
    {
      id: `fb-${dates.weekLabel}-wed-${suffix}`,
      weekLabel: dates.weekLabel,
      daySlot: 'WED',
      scheduledAt: dates.wed,
      pillar: 'P3_DESIGN_ENCYCLOPEDIA',
      format: 'CAROUSEL_1080x1350',
      colorMood: mood2,
      referenceSource: "It's Nice That / Swiss Poster Archive",
      title: 'Bách khoa Đồ họa: Quy tắc 60-30-10 & Nhịp điệu Màu sắc',
      captionVN: `⚡ BÁCH KHOA ĐỒ HỌA 2D // Vì sao các Poster chuẩn quốc tế phối màu rực rỡ mà không bao giờ bị "sến"?\n\nBí quyết nằm ở tỷ lệ vàng 60 – 30 – 10:\n• 60% Màu nền chủ đạo tạo không gian thở (Kem Risograph, Đen Carbon, Trắng Giấy).\n• 30% Màu bổ trợ dẫn dắt khối hình học & cấu trúc.\n• 10% Màu nhấn (Accent) cực gắt đặt đúng vào Điểm Nhìn & CTA.\n\nLưu ngay công thức này cho dự án tiếp theo của bạn! (Ref: Swiss Poster & It's Nice That)`,
      captionEN: `⚡ 2D DESIGN ENCYCLOPEDIA // Why bold international posters stay sophisticated without feeling chaotic:\n\n• 60% Dominant breathing canvas\n• 30% Structural secondary tone\n• 10% Razor-sharp focal accent\n\nSave this color discipline for your next campaign!`,
      hashtags: ['#GraphicDesignTips', '#ColorTheory', '#SwissPoster', '#2DDesigner', '#VeloceMed'],
      slides: [
        {
          badge: 'P3 // COLOR ENCYCLOPEDIA',
          headlineVN: 'BÍ MẬT PHỐI MÀU RỰC RỠ MÀ KHÔNG RỐI',
          headlineEN: 'THE 60-30-10 COLOR DISCIPLINE',
          bodyVN: 'Công thức kiểm soát thị giác từ các studio Poster quốc tế.',
          bodyEN: 'How world-class studios balance bold palettes.',
          layout: 'MAGAZINE_EDITORIAL',
          colorMood: mood2,
          artPrompt: 'Bold Swiss modernist graphic design poster art, Bauhaus geometric spheres, vibrant crimson and warm cream risograph paper grain texture',
          creditTag: "REF: IT'S NICE THAT",
        },
        {
          badge: '10% FOCAL ACCENT',
          headlineVN: 'MÀU NHẤN CHỈ MẠNH KHI BIẾT TIẾT CHẾ',
          headlineEN: 'RESTRAINT CREATES IMPACT',
          bodyVN: 'Dành đúng 10% màu rực nhất cho tiêu đề hoặc điểm chốt thị giác.',
          bodyEN: 'Reserve your loudest hue strictly for the focal anchor.',
          layout: 'SWISS_POSTER_VISUAL',
          colorMood: 'SWISS_GOLD',
          artPrompt: 'Minimalist geometric balance sculpture, golden yellow and matte black contrast, editorial studio photography',
        },
      ],
    },
    {
      id: `fb-${dates.weekLabel}-fri-${suffix}`,
      weekLabel: dates.weekLabel,
      daySlot: 'FRI',
      scheduledAt: dates.fri,
      pillar: 'P5_CREATIVE_LIFE_BOOKING',
      format: 'SINGLE_1080x1350',
      colorMood: mood3,
      title: 'A/B Visual Battle: Risograph Editorial hay High-Voltage Dark?',
      captionVN: `🔥 DESIGN BATTLE CUỐI TUẦN // Nếu chọn hướng nghệ thuật cho chiến dịch sắp tới, bạn về đội nào?\n\n🅰️ OPTION A — Light Editorial & Risograph (Chất giấy thủ công, sang trọng, tinh tế)\n🅱️ OPTION B — Dark Tech & High Contrast (Mạnh mẽ, chiều sâu ánh sáng, bứt phá)\n\n💬 Comment A hoặc B bên dưới nhé!\n📩 VELOCE đang mở 2 slot thiết kế 2D tuần tới (Brand Identity, Key Visual, Poster, Social Kit) — Inbox Fanpage để nhận tư vấn trực tiếp.`,
      captionEN: `🔥 WEEKEND DESIGN BATTLE // Pick your visual direction:\n\n🅰️ OPTION A — Tactile Light Editorial & Risograph\n🅱️ OPTION B — High-Contrast Dark Tech\n\n💬 Vote A or B below! (2 freelance design slots open for next week — DM to book).`,
      hashtags: ['#DesignBattle', '#ArtDirection', '#2DGraphicDesigner', '#VeloceMed', '#OpenForWork'],
      slides: [
        {
          badge: 'P5 // A/B DESIGN BATTLE',
          headlineVN: 'GU THẨM MỸ CỦA BẠN LÀ A HAY B?',
          headlineEN: 'LIGHT RISOGRAPH VS DARK TECH',
          bodyVN: 'Comment lựa chọn của bạn bên dưới!',
          bodyEN: 'Drop A or B in the comments!',
          layout: 'DYNAMIC_POLL_CARD',
          colorMood: mood3,
          customImageUrl: showcaseAsset1,
          secondaryImageUrl: showcaseAsset2,
        },
      ],
    },
  ];
}

export async function createPostFromTopicItem(
  apiKey: string,
  topic: TopicItem,
  libraryAssets: StudioAsset[],
  lastMood?: ColorMood
): Promise<Omit<FacebookPost, 'renderedImageUrls' | 'status' | 'createdAt' | 'updatedAt'>> {
  const dates = getNextWeekDates();
  const mood: ColorMood =
    topic.recommendedMood !== lastMood
      ? topic.recommendedMood
      : pickNonRepeatingMoods(lastMood)[0];
  const sampleAsset = libraryAssets[Math.floor(Math.random() * Math.max(1, libraryAssets.length))]?.url;

  return {
    id: `fb-topic-${topic.id}-${Date.now().toString(36)}`,
    weekLabel: dates.weekLabel,
    daySlot: 'WED',
    scheduledAt: dates.wed,
    pillar: topic.pillar,
    format: topic.recommendedFormat,
    colorMood: mood,
    referenceSource: topic.referenceSource,
    sourceMode: 'ANTIGRAVITY',
    title: topic.titleVN,
    captionVN: `✨ ${topic.titleVN}\n\n${topic.hookIdea}\n\nTheo dõi Veloce Med. để cập nhật cảm hứng Thiết kế Đồ họa 2D, xu hướng nghệ thuật thế giới và các dự án thực chiến mỗi tuần!\n\n🎨 Portfolio: ${VELOCE_BRAND.behanceUrl}\n📩 Booking & Collab: ${VELOCE_BRAND.email}`,
    captionEN: `✨ ${topic.titleEN}\n\nFollow Veloce Med. for curated 2D Graphic Design insights, global art direction trends, and commercial showcases.\n\n🎨 Portfolio: ${VELOCE_BRAND.behanceUrl}`,
    hashtags: ['#VeloceDesign', '#2DGraphicDesign', '#ArtDirection', '#GraphicDesigner'],
    slides: [
      {
        badge: `${topic.pillar.split('_')[0]} // VELOCE CURATED`,
        headlineVN: topic.titleVN.split(':')[0].toUpperCase(),
        headlineEN: topic.titleEN.split(':')[0],
        bodyVN: topic.hookIdea.slice(0, 88),
        bodyEN: topic.titleEN,
        layout: topic.recommendedLayout,
        colorMood: mood,
        customImageUrl: topic.pillar === 'P1_ART_SHOWCASE' ? sampleAsset : undefined,
        artPrompt: `${topic.titleEN}, artistic graphic design visual poster illustration, vibrant composition, no text`,
        creditTag: topic.referenceSource,
      },
    ],
  };
}

export async function rewritePostWithInstruction(
  apiKey: string,
  post: FacebookPost,
  instruction: string
): Promise<Partial<FacebookPost>> {
  if (!apiKey || apiKey.trim().length < 10) {
    return { captionVN: `${post.captionVN}\n\n[Cập nhật: ${instruction}]` };
  }

  const ai = new GoogleGenAI({ apiKey: apiKey.trim() });
  const prompt = `Bạn là Art Director của VELOCE (2D Graphic Designer).
Giữ nguyên tắc v3 Art-First: headlineVN trên ảnh tối đa 7 từ, bodyVN tối đa 14 từ; phần giải thích chi tiết đưa xuống captionVN & captionEN.
Có thể đổi layout ("MAGAZINE_EDITORIAL" | "GALLERY_FULL_ART" | "SPLIT_BEFORE_AFTER" | "SWISS_POSTER_VISUAL" | "DYNAMIC_POLL_CARD") hoặc colorMood ("CRIMSON_EDITORIAL" | "SWISS_GOLD" | "RISO_CREAM" | "CYBER_VIOLET" | "ACID_DARK" | "VELOCE_NAVY") nếu người dùng yêu cầu đổi màu/bố cục!

Bài hiện tại:
${JSON.stringify({
  title: post.title,
  colorMood: post.colorMood,
  captionVN: post.captionVN,
  captionEN: post.captionEN,
  hashtags: post.hashtags,
  slides: post.slides,
})}

Yêu cầu của Sếp: "${instruction}"
Trả về DUY NHẤT JSON hợp lệ với các trường: title, colorMood, captionVN, captionEN, hashtags, slides.`;

  const response = await ai.models.generateContent({
    model: 'gemini-3.8-flash',
    contents: prompt,
    config: { responseMimeType: 'application/json' },
  });

  const parsed = JSON.parse(response.text?.trim() || '{}');
  return {
    title: parsed.title || post.title,
    colorMood: parsed.colorMood || post.colorMood,
    captionVN: parsed.captionVN || post.captionVN,
    captionEN: parsed.captionEN || post.captionEN,
    hashtags: Array.isArray(parsed.hashtags) ? parsed.hashtags : post.hashtags,
    slides: Array.isArray(parsed.slides) ? parsed.slides : post.slides,
  };
}

export async function enhanceBehanceProjectWithAI(
  apiKey: string,
  project: BehanceProject
): Promise<Partial<BehanceProject>> {
  if (!apiKey || apiKey.trim().length < 10) return {};

  const ai = new GoogleGenAI({ apiKey: apiKey.trim() });
  const prompt = `Bạn là Art Director & Behance Portfolio Strategist.
Tối ưu hóa Case Study sau cho hồ sơ 2D Graphic Designer VELOCE (Song ngữ Việt–Anh):
- Tiêu đề cũ: ${project.originalTitle}
- Client: ${project.client} (${project.year})
- Danh mục: ${project.category}
- Brief cũ VN: ${project.briefVN}

Trả về DUY NHẤT JSON hợp lệ:
{
  "standardizedTitleEN": "...",
  "standardizedTitleVN": "...",
  "briefVN": "...",
  "briefEN": "...",
  "conceptVN": "...",
  "conceptEN": "...",
  "tags": ["..."]
}`;

  const response = await ai.models.generateContent({
    model: 'gemini-3.8-flash',
    contents: prompt,
    config: { responseMimeType: 'application/json' },
  });

  const parsed = JSON.parse(response.text?.trim() || '{}');
  return {
    standardizedTitleEN: parsed.standardizedTitleEN || project.standardizedTitleEN,
    standardizedTitleVN: parsed.standardizedTitleVN || project.standardizedTitleVN,
    briefVN: parsed.briefVN || project.briefVN,
    briefEN: parsed.briefEN || project.briefEN,
    conceptVN: parsed.conceptVN || project.conceptVN,
    conceptEN: parsed.conceptEN || project.conceptEN,
    tags: Array.isArray(parsed.tags) ? parsed.tags : project.tags,
  };
}
