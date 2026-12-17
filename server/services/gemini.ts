import { GoogleGenAI } from '@google/genai';
import { VELOCE_BRAND } from '../config.js';
import { BehanceProject } from '../seed/behance32.js';
import { FacebookPost, PostSlide } from '../storage.js';

function getNextWeekDates(): { mon: string; wed: string; fri: string; weekLabel: string } {
  const now = new Date();
  const day = now.getDay(); // 0=Sun..6=Sat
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
  topicHint?: string
): Promise<Omit<FacebookPost, 'renderedImageUrls' | 'status' | 'createdAt' | 'updatedAt'>[]> {
  const dates = getNextWeekDates();
  const projTitle = featuredProject?.standardizedTitleEN || 'VELOCE Personal Brand & 2D Graphic Design';
  const projBrief = featuredProject?.briefVN || 'Thiết kế nhận diện thương hiệu 2D sắc bén, hiện đại.';

  if (apiKey && apiKey.trim().length > 10) {
    try {
      const ai = new GoogleGenAI({ apiKey: apiKey.trim() });
      const prompt = `Bạn là Giám đốc Sáng tạo & Content Strategist cho thương hiệu cá nhân VELOCE (Thạc Nguyễn Đình Vũ — 2D Graphic Designer phục vụ từ cá nhân đến doanh nghiệp).
Tagline: "${VELOCE_BRAND.taglineEN} // ${VELOCE_BRAND.taglineVN}"
Tính cách thương hiệu: Sắc bén (Sharp), Nhanh nhạy (Agile), Chuẩn xác (Precise), Bứt phá (Relentless).
Phong cách trình bày: Song ngữ Việt – Anh chuyên nghiệp, không sáo rỗng, thực chiến.

Hãy tạo kế hoạch 3 bài đăng Facebook Fanpage cho tuần ${dates.weekLabel}:
1) Bài Thứ 2 (PORTFOLIO_SPOTLIGHT, CAROUSEL_1080x1350, gồm đúng 4 slides): Mổ xẻ Case Study "${projTitle}" (${projBrief}). Kéo người xem qua Behance: ${VELOCE_BRAND.behanceUrl}.
2) Bài Thứ 4 (DESIGN_INSIGHT, CAROUSEL_1080x1350, gồm đúng 3 slides): Chia sẻ mẹo/kiến thức thực chiến về 2D Graphic Design, bố cục lưới, nhận diện thương hiệu cho cá nhân & doanh nghiệp. ${topicHint ? `Gợi ý chủ đề thêm: ${topicHint}` : ''}
3) Bài Thứ 6 (BTS_BOOKING, SINGLE_1080x1350, gồm đúng 1 slide): Hậu trường / Tư duy "Built for Real-Time" + lời mời hợp tác Booking thiết kế 2D (Key Visual, Brand Identity, Social Kit, E-Commerce).

TRẢ VỀ DUY NHẤT JSON hợp lệ (không markdown fence) dạng mảng 3 phần tử theo schema:
[
  {
    "daySlot": "MON" | "WED" | "FRI",
    "pillar": "PORTFOLIO_SPOTLIGHT" | "DESIGN_INSIGHT" | "BTS_BOOKING",
    "format": "CAROUSEL_1080x1350" | "SINGLE_1080x1350",
    "title": "Tiêu đề ngắn gọn quản lý nội bộ",
    "captionVN": "Caption tiếng Việt cuốn hút, xuống dòng thoáng, có CTA rõ ràng",
    "captionEN": "Concise matching English caption",
    "hashtags": ["#VeloceDesign", "#2DGraphicDesign", "#BrandIdentity", "#BuiltForRealTime"],
    "slides": [
      {
        "badge": "01 // CASE STUDY",
        "headlineVN": "Tiêu đề trên ảnh <= 9 từ",
        "headlineEN": "Short English sub-headline <= 9 words",
        "bodyVN": "Nội dung ngắn gọn trên ảnh <= 28 từ",
        "bodyEN": "Short English copy <= 26 words",
        "theme": "DARK_VELOCE" | "LIGHT_AGENCY",
        "metricLabel": "OPTIONAL LABEL",
        "metricValue": "OPTIONAL VALUE"
      }
    ]
  }
]`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: prompt,
        config: { responseMimeType: 'application/json' },
      });

      const text = response.text?.trim() || '';
      const parsed = JSON.parse(text);
      if (Array.isArray(parsed) && parsed.length === 3) {
        const slotMap = { MON: dates.mon, WED: dates.wed, FRI: dates.fri };
        return parsed.map((item: any, idx: number) => {
          const slot: 'MON' | 'WED' | 'FRI' = idx === 0 ? 'MON' : idx === 1 ? 'WED' : 'FRI';
          return {
            id: `fb-${dates.weekLabel}-${slot.toLowerCase()}-${Date.now().toString(36)}`,
            weekLabel: dates.weekLabel,
            daySlot: slot,
            scheduledAt: slotMap[slot],
            pillar: item.pillar || (idx === 0 ? 'PORTFOLIO_SPOTLIGHT' : idx === 1 ? 'DESIGN_INSIGHT' : 'BTS_BOOKING'),
            format: item.format || (idx === 2 ? 'SINGLE_1080x1350' : 'CAROUSEL_1080x1350'),
            title: item.title || `Bài ${slot} — ${dates.weekLabel}`,
            captionVN: item.captionVN || '',
            captionEN: item.captionEN || '',
            hashtags: Array.isArray(item.hashtags) ? item.hashtags : ['#VeloceDesign', '#2DGraphicDesign'],
            slides: (Array.isArray(item.slides) ? item.slides : []).map((s: any, sIdx: number): PostSlide => ({
              badge: s.badge || `0${sIdx + 1} // VELOCE`,
              headlineVN: s.headlineVN || 'Thiết kế 2D chuẩn xác',
              headlineEN: s.headlineEN || 'Precision 2D Design',
              bodyVN: s.bodyVN || '',
              bodyEN: s.bodyEN || '',
              theme: s.theme === 'LIGHT_AGENCY' ? 'LIGHT_AGENCY' : 'DARK_VELOCE',
              metricLabel: s.metricLabel,
              metricValue: s.metricValue,
            })),
          };
        });
      }
    } catch (err) {
      console.error('[Gemini] Weekly generation failed, using built-in Veloce blueprint:', err);
    }
  }

  // Fallback: High-quality built-in Bilingual Veloce Weekly Plan (works even without API key)
  const suffix = Date.now().toString(36);
  return [
    {
      id: `fb-${dates.weekLabel}-mon-${suffix}`,
      weekLabel: dates.weekLabel,
      daySlot: 'MON',
      scheduledAt: dates.mon,
      pillar: 'PORTFOLIO_SPOTLIGHT',
      format: 'CAROUSEL_1080x1350',
      title: `Case Study: ${projTitle}`,
      captionVN: `🎯 CASE STUDY SPOTLIGHT // ${featuredProject?.standardizedTitleVN || 'Hệ thống nhận diện VELOCE'}\n\nMột thiết kế 2D tốt không chỉ dừng ở việc "đẹp mắt" — nó phải giải quyết đúng bài toán nhận diện và chuyển đổi ngay trong 3 giây đầu tiên.\n\nLướt xem quy trình bóc tách dự án từ lưới bố cục, màu sắc đến ứng dụng thực tế. Xem trọn bộ dự án độ phân giải cao trên Behance:\n👉 ${VELOCE_BRAND.behanceUrl}\n\n📩 Cần thiết kế Key Visual, Brand Identity hoặc Social Kit? Inbox trực tiếp để trao đổi brief!`,
      captionEN: `🎯 CASE STUDY SPOTLIGHT // ${projTitle}\n\nGreat 2D graphic design isn't just decoration — it solves visual hierarchy and drives recall within the first 3 seconds.\n\nSwipe through the grid breakdown, color system, and deliverables. Full case study on Behance:\n👉 ${VELOCE_BRAND.behanceUrl}\n\n📩 Open for Freelance & Brand Projects — DM to collaborate.`,
      hashtags: ['#VeloceDesign', '#2DGraphicDesign', '#CaseStudy', '#BrandIdentity', '#BehancePortfolio'],
      slides: [
        {
          badge: '01 // PORTFOLIO SPOTLIGHT',
          headlineVN: featuredProject?.standardizedTitleVN || 'HỆ THỐNG NHẬN DIỆN VELOCE',
          headlineEN: projTitle,
          bodyVN: 'Từ ý tưởng thô đến hệ thống thị giác đồng bộ chuẩn Agency.',
          bodyEN: 'From raw brief to an agency-grade visual identity system.',
          theme: 'DARK_VELOCE',
          metricLabel: 'DELIVERY SYSTEM',
          metricValue: 'BUILT FOR REAL-TIME',
        },
        {
          badge: '02 // THE CHALLENGE',
          headlineVN: 'BÀI TOÁN THỊ GIÁC & ĐỊNH VỊ',
          headlineEN: 'VISUAL CHALLENGE & POSITIONING',
          bodyVN: featuredProject?.briefVN || 'Tạo điểm nhấn khác biệt giữa hàng trăm ấn phẩm trên Newsfeed.',
          bodyEN: featuredProject?.briefEN || 'Standing out cleanly across crowded digital feeds.',
          theme: 'LIGHT_AGENCY',
        },
        {
          badge: '03 // VISUAL DIRECTION',
          headlineVN: 'LƯỚI BỐ CỤC & TƯƠNG PHẢN',
          headlineEN: 'GRID DISCIPLINE & CONTRAST',
          bodyVN: featuredProject?.conceptVN || 'Kết hợp Swiss Grid tối giản với chất Dark-mode hiện đại.',
          bodyEN: featuredProject?.conceptEN || 'Merging Swiss Grid clarity with high-contrast dark tech energy.',
          theme: 'DARK_VELOCE',
        },
        {
          badge: '04 // FULL SHOWCASE',
          headlineVN: 'XEM TRỌN BỘ TRÊN BEHANCE',
          headlineEN: 'VIEW FULL CASE STUDY ON BEHANCE',
          bodyVN: 'behance.net/TNDVVeloce • Nhận tư vấn & thiết kế 2D cho cá nhân và doanh nghiệp.',
          bodyEN: 'behance.net/TNDVVeloce • Open for individual & enterprise design projects.',
          theme: 'LIGHT_AGENCY',
          metricLabel: 'BOOKING',
          metricValue: 'DM VELOCE MED.',
        },
      ],
    },
    {
      id: `fb-${dates.weekLabel}-wed-${suffix}`,
      weekLabel: dates.weekLabel,
      daySlot: 'WED',
      scheduledAt: dates.wed,
      pillar: 'DESIGN_INSIGHT',
      format: 'CAROUSEL_1080x1350',
      title: '3 Quy tắc Lưới & Khoảng Trắng giúp Ấn phẩm 2D trông như Agency',
      captionVN: `⚡ 2D DESIGN INSIGHT // Vì sao nhiều ấn phẩm nhiều hiệu ứng nhưng nhìn vẫn "rối"?\n\nCâu trả lời nằm ở 3 nguyên tắc nền tảng:\n1️⃣ 1 Điểm nhìn chủ đạo (Focal Point) duy nhất.\n2️⃣ Tỷ lệ Khoảng thở (Whitespace) tối thiểu 25–30%.\n3️⃣ Hệ thống phân cấp chữ tối đa 2 họ font.\n\nLưu lại để áp dụng cho bài đăng & banner thương hiệu của bạn ngay hôm nay!`,
      captionEN: `⚡ 2D DESIGN INSIGHT // Why do effect-heavy graphics still feel cluttered?\n\nMaster 3 agency fundamentals:\n1️⃣ One unmistakable focal point.\n2️⃣ At least 25–30% intentional breathing room.\n3️⃣ Disciplined typography capped at 2 font families.\n\nSave this checklist for your next campaign!`,
      hashtags: ['#DesignTips', '#2DGraphicDesign', '#VisualHierarchy', '#VeloceInsights', '#GraphicDesigner'],
      slides: [
        {
          badge: '01 // 2D DESIGN INSIGHT',
          headlineVN: '3 QUY TẮC GIÚP ẤN PHẨM 2D CHUẨN AGENCY',
          headlineEN: '3 RULES FOR AGENCY-GRADE 2D GRAPHICS',
          bodyVN: 'Ít hiệu ứng thừa hơn. Nhiều chiều sâu thị giác và tỷ lệ chuyển đổi hơn.',
          bodyEN: 'Less visual noise. Higher clarity and stronger conversion.',
          theme: 'DARK_VELOCE',
          metricLabel: 'READ TIME',
          metricValue: '30 SECONDS',
        },
        {
          badge: '02 // FOCAL POINT & GRID',
          headlineVN: 'MỘT ĐIỂM NHÌN — LƯỚI CHẶT CHẼ',
          headlineEN: 'ONE FOCAL POINT — DISCIPLINED GRID',
          bodyVN: 'Nếu mọi chữ đều to và chói, người xem sẽ không đọc gì cả. Hãy dẫn mắt theo thứ tự 1 → 2 → 3.',
          bodyEN: 'When everything shouts, nothing is heard. Guide the eye cleanly from 1 → 2 → 3.',
          theme: 'LIGHT_AGENCY',
        },
        {
          badge: '03 // APPLY & SAVE',
          headlineVN: 'THIẾT KẾ ĐÚNG NGAY TỪ NỀN TẢNG',
          headlineEN: 'BUILT FOR REAL-TIME PRECISION',
          bodyVN: 'Theo dõi Veloce Med. mỗi Thứ 4 để cập nhật tư duy thiết kế 2D thực chiến.',
          bodyEN: 'Follow Veloce Med. every Wednesday for practical 2D design breakdowns.',
          theme: 'DARK_VELOCE',
          metricLabel: 'PORTFOLIO',
          metricValue: 'BEHANCE / TNDVVELOCE',
        },
      ],
    },
    {
      id: `fb-${dates.weekLabel}-fri-${suffix}`,
      weekLabel: dates.weekLabel,
      daySlot: 'FRI',
      scheduledAt: dates.fri,
      pillar: 'BTS_BOOKING',
      format: 'SINGLE_1080x1350',
      title: 'Built for Real-Time — Mở lịch Booking Thiết kế 2D Tuần Mới',
      captionVN: `🚀 BUILT FOR REAL-TIME // Sẵn sàng cho các dự án thiết kế tuần mới!\n\nDù bạn là cá nhân xây dựng thương hiệu, đội nhóm sự kiện hay doanh nghiệp cần hệ thống ấn phẩm chuyển đổi cao — VELOCE mang đến quy trình thiết kế 2D sắc bén, đúng deadline và đồng bộ đa nền tảng:\n• Key Visual sự kiện / giải đấu\n• Nhận diện thương hiệu cá nhân & doanh nghiệp\n• Bộ Social Media Kit & Banner E-Commerce\n\n📩 Inbox Fanpage hoặc Email: ${VELOCE_BRAND.email}\n🌐 Portfolio: ${VELOCE_BRAND.behanceUrl}`,
      captionEN: `🚀 BUILT FOR REAL-TIME // Open for next week's 2D Graphic Design slots!\n\nWhether you're a creator building a personal brand or a business scaling digital campaigns — VELOCE delivers sharp, on-deadline visual systems:\n• Event & Tournament Key Visuals\n• Personal & Corporate Brand Identity\n• Social Media Kits & E-Commerce Banners\n\n📩 DM us or Email: ${VELOCE_BRAND.email}\n🌐 Portfolio: ${VELOCE_BRAND.behanceUrl}`,
      hashtags: ['#OpenForWork', '#FreelanceDesigner', '#2DGraphicDesigner', '#VeloceMed', '#BrandDesign'],
      slides: [
        {
          badge: 'OPEN FOR PROJECTS // 2026',
          headlineVN: 'NÂNG TẦM HÌNH ẢNH THƯƠNG HIỆU CỦA BẠN',
          headlineEN: 'ELEVATE YOUR VISUAL IDENTITY',
          bodyVN: 'Key Visual • Brand Identity • Social Media Kit • E-Commerce Banners — Phục vụ từ cá nhân đến doanh nghiệp.',
          bodyEN: 'Key Visuals • Brand Identity • Social Kits • E-Commerce — Crafted for individuals & businesses.',
          theme: 'DARK_VELOCE',
          metricLabel: 'CONTACT',
          metricValue: 'INBOX VELOCE MED.',
        },
      ],
    },
  ];
}

export async function rewritePostWithInstruction(
  apiKey: string,
  post: FacebookPost,
  instruction: string
): Promise<Partial<FacebookPost>> {
  if (!apiKey || apiKey.trim().length < 10) {
    return {
      captionVN: `${post.captionVN}\n\n[Ghi chú chỉnh sửa: ${instruction}]`,
    };
  }

  const ai = new GoogleGenAI({ apiKey: apiKey.trim() });
  const prompt = `Bạn là chuyên gia Content & Design cho VELOCE (2D Graphic Designer, song ngữ Việt–Anh).
Đây là bài đăng Facebook hiện tại (JSON):
${JSON.stringify({
  title: post.title,
  captionVN: post.captionVN,
  captionEN: post.captionEN,
  hashtags: post.hashtags,
  slides: post.slides,
})}

Yêu cầu chỉnh sửa của người dùng: "${instruction}"

Hãy cập nhật và trả về DUY NHẤT JSON hợp lệ với đúng các trường: title, captionVN, captionEN, hashtags, slides.`;

  const response = await ai.models.generateContent({
    model: 'gemini-3.8-flash',
    contents: prompt,
    config: { responseMimeType: 'application/json' },
  });

  const parsed = JSON.parse(response.text?.trim() || '{}');
  return {
    title: parsed.title || post.title,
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
  if (!apiKey || apiKey.trim().length < 10) {
    return {};
  }

  const ai = new GoogleGenAI({ apiKey: apiKey.trim() });
  const prompt = `Bạn là Art Director & Behance Portfolio Strategist.
Hãy tối ưu hóa Case Study sau cho hồ sơ 2D Graphic Designer VELOCE (phục vụ khách hàng từ cá nhân đến doanh nghiệp, phong cách kết hợp Tối giản chuẩn Agency + Dark-mode công nghệ Veloce 2026, trình bày Song ngữ Việt–Anh):

Dự án hiện tại:
- Tiêu đề cũ: ${project.originalTitle}
- Client: ${project.client}
- Năm: ${project.year}
- Danh mục: ${project.category}
- Brief cũ VN: ${project.briefVN}

Trả về DUY NHẤT JSON hợp lệ với các trường:
{
  "standardizedTitleEN": "Tiêu đề tiếng Anh chuyên nghiệp chuẩn Behance (ngắn gọn, không typo)",
  "standardizedTitleVN": "Tiêu đề tiếng Việt tương ứng",
  "briefVN": "Đoạn bối cảnh & bài toán 2-3 câu sắc bén tiếng Việt",
  "briefEN": "Concise 2-3 sentence English brief & challenge",
  "conceptVN": "Đoạn giải pháp thị giác & lưới thiết kế 2-3 câu tiếng Việt",
  "conceptEN": "Concise 2-3 sentence English visual solution & grid rationale",
  "tags": ["8-10 Behance SEO tags in English"]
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
