import { GoogleGenAI } from '@google/genai';
import { VELOCE_BRAND } from '../config.js';
import {
  ConsistencyConfig,
  FacebookPost,
  KaizenReport,
  StudioState,
  Video3DEpisodeData,
} from '../storage.js';
import { getPageAnalyticsAndPosts } from './facebook.js';
import { ImageProMaxStyle } from './imageProMax.js';

const DAY_SLOTS: FacebookPost['daySlot'][] = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

interface CuratedEpisodeSeed {
  goalTag: 'VIEW_BRAND' | 'BOOKING_2D';
  hookAuthor: string;
  hookComment: string;
  hookReply: string;
  tipHeadline: string;
  tipBody: string;
  bottomLine1: string;
  bottomLine2: string;
}

// 30-day curated consistent seed bank (70% View/Brand 2D Design + 30% Booking 2D alternating)
const CURATED_30_DAY_SEEDS: CuratedEpisodeSeed[] = [
  {
    goalTag: 'VIEW_BRAND',
    hookAuthor: '@khach_xem_page',
    hookComment: '“Thiết kế 2D mà để 5 con AI tự làm content thì có bị nhàm không?”',
    hookReply: 'Xem 5 bé AI nhà VELOCE giữ chuẩn nhất quán thế nào nhé!',
    tipHeadline: 'QUY TẮC NHẤT QUÁN 70–80%',
    tipBody: 'Giữ cố định 1 bảng màu, 1 font chữ, 1 bố cục để khách lướt qua là nhận ra ngay thương hiệu.',
    bottomLine1: '5 bé AI nhà VELOCE',
    bottomLine2: 'tự làm content 2D mỗi ngày ✨',
  },
  {
    goalTag: 'VIEW_BRAND',
    hookAuthor: '@ban_thiet_ke_moi',
    hookComment: '“Sao poster mình làm nhìn cứ rối mắt dù dùng toàn màu đẹp?”',
    hookReply: 'Bé Kịch bản & Edit vừa chốt công thức 60–30–10 cực dễ nhớ!',
    tipHeadline: 'TỶ LỆ MÀU 60 – 30 – 10',
    tipBody: '60% nền thở dịu mắt, 30% màu phụ dẫn bố cục, chỉ 10% màu nhấn đặt đúng vào điểm nhìn.',
    bottomLine1: 'Phối màu không bị rối',
    bottomLine2: 'nhờ công thức 60-30-10 🎨',
  },
  {
    goalTag: 'BOOKING_2D',
    hookAuthor: '@chu_shop_online',
    hookComment: '“Shop mình muốn làm bộ nhận diện & banner đồng bộ thì bắt đầu từ đâu?”',
    hookReply: 'Đặt lịch 1 chạm với VELOCE — bàn giao chuẩn từ Logo đến Social Kit!',
    tipHeadline: 'NHẬN DIỆN ĐỒNG BỘ = TĂNG CHỐT ĐƠN',
    tipBody: 'Bộ nhận diện rõ nét giúp khách tin tưởng ngay trong 3 giây đầu khi ghé Fanpage của bạn.',
    bottomLine1: 'Nâng cấp hình ảnh Shop',
    bottomLine2: 'Booking thiết kế 2D VELOCE 📩',
  },
  {
    goalTag: 'VIEW_BRAND',
    hookAuthor: '@designer_tap_su',
    hookComment: '“Chữ tiếng Việt trên ảnh hay bị dính dấu nhìn rất kém sang!”',
    hookReply: 'Bí quyết chọn font & giãn dòng line-height >= 1.2 của VELOCE!',
    tipHeadline: 'TYPOGRAPHY TIẾNG VIỆT CHUẨN',
    tipBody: 'Ưu tiên Be Vietnam Pro / Inter, giữ line-height tối thiểu 1.2 để dấu mũ không bao giờ chạm dòng trên.',
    bottomLine1: 'Tránh lỗi dấu tiếng Việt',
    bottomLine2: 'để thiết kế sang hơn hẳn ✍️',
  },
  {
    goalTag: 'VIEW_BRAND',
    hookAuthor: '@nguoi_xay_kenh',
    hookComment: '“Đăng 30 bài rồi mà view vẫn lẹt đẹt 200 là do thuật toán bóp à?”',
    hookReply: 'Không phải bị bóp — mà là kênh chưa nhất quán chủ đề & hình thức!',
    tipHeadline: 'NHẤT QUÁN ĐỦ 30–90 NGÀY',
    tipBody: 'Thuật toán cần thấy cùng 1 trục chủ đề & hình thức lặp lại đều đặn để phân phối đúng tệp khách.',
    bottomLine1: 'Bí mật vượt mốc 200 view',
    bottomLine2: 'nhờ nhất quán 30–90 ngày 📈',
  },
  {
    goalTag: 'BOOKING_2D',
    hookAuthor: '@ban_to_chuc_esports',
    hookComment: '“Cần thiết kế Key Visual giải đấu Esports gấp trong tuần có kịp không?”',
    hookReply: 'VELOCE chuyên Key Visual Esports & Event — sắc nét, đúng deadline!',
    tipHeadline: 'KEY VISUAL ESPORTS & SỰ KIỆN',
    tipBody: 'Ánh sáng tương phản cao, bố cục dẫn mắt rõ ràng từ màn hình livestream đến backdrop sân khấu.',
    bottomLine1: 'Key Visual giải đấu cực cháy',
    bottomLine2: 'Inbox VELOCE giữ slot ngay ⚡',
  },
  {
    goalTag: 'VIEW_BRAND',
    hookAuthor: '@freelancer_2d',
    hookComment: '“Làm sao để 1 ảnh trên Facebook người xem đọc được ngay trên điện thoại?”',
    hookReply: 'Bé Edit vừa bật bộ kiểm lỗi tự động image-pro-max cho cả nhà xem!',
    tipHeadline: 'QUY TẮC ĐỌC TRÊN MOBILE',
    tipBody: 'Tiêu đề tối đa 6–8 từ, cỡ chữ rõ ràng, chừa lề an toàn 6% để không bị cắt khi lên Newsfeed.',
    bottomLine1: 'Thiết kế chuẩn màn hình điện thoại',
    bottomLine2: 'không lo chữ nhỏ bị cắt 📱',
  },
  {
    goalTag: 'VIEW_BRAND',
    hookAuthor: '@marketer_tre',
    hookComment: '“Khoảng trắng trong thiết kế có phải là lãng phí diện tích không?”',
    hookReply: 'Khoảng trắng chính là thứ làm sản phẩm của bạn trông đắt giá gấp đôi!',
    tipHeadline: 'KHOẢNG THỞ TẠO SỰ CAO CẤP',
    tipBody: 'Đừng nhồi đầy chữ vào 4 góc — hãy để 35–40% khoảng thở quanh chủ thể chính.',
    bottomLine1: 'Ít chữ hơn, sang hơn',
    bottomLine2: 'bí mật của khoảng trắng ✨',
  },
  {
    goalTag: 'BOOKING_2D',
    hookAuthor: '@founder_startup',
    hookComment: '“Bên mình cần gói Social Kit 15 ảnh/tháng đồng bộ thương hiệu!”',
    hookReply: 'VELOCE có sẵn quy trình thiết kế Social Kit nhanh gọn, chuẩn nhận diện!',
    tipHeadline: 'GÓI SOCIAL KIT ĐỒNG BỘ',
    tipBody: 'Khóa chuẩn 1 bộ màu + font + lưới bố cục giúp Fanpage của bạn chuyên nghiệp như Agency.',
    bottomLine1: 'Fanpage đẹp đều như Agency',
    bottomLine2: 'Nhắn VELOCE nhận báo giá 💼',
  },
  {
    goalTag: 'VIEW_BRAND',
    hookAuthor: '@fan_cung_veloce',
    hookComment: '“Khi nào nên dùng ảnh Carousel, khi nào nên đăng Video Reels 3D?”',
    hookReply: 'Bé Kaizen phân tích số liệu thật và chốt công thức kết hợp cực mượt!',
    tipHeadline: 'REELS KÉO VIEW • CAROUSEL GIỮ LƯU',
    tipBody: 'Dùng Video 3D ngắn kéo người xem mới, kết hợp ảnh Carousel chuẩn image-pro-max để khách bấm Lưu.',
    bottomLine1: 'Combo Reels 3D + Carousel',
    bottomLine2: 'tối ưu cả View lẫn Lượt Lưu 🚀',
  },
];

function getWeekLabel(date: Date): string {
  const year = date.getFullYear();
  const startOfYear = new Date(year, 0, 1);
  const weekNum = Math.ceil(
    ((date.getTime() - startOfYear.getTime()) / 86400000 + startOfYear.getDay() + 1) / 7
  );
  return `${year}-W${String(weekNum).padStart(2, '0')}`;
}

export function getConsistencyConfig(state: StudioState): ConsistencyConfig {
  return (
    state.settings.consistency || {
      locked: true,
      streakDay: 1,
      streakTarget: 90,
      postsPerDay: 1,
      primaryImageStyle: 'isometric',
      secondaryImageStyle: 'paper-layers',
      defaultVoiceOver: false,
      goalStrategy: 'VIEW_AND_BOOKING_ALTERNATING',
    }
  );
}

/**
 * Agent 1 (Chủ đề) + Agent 2 (Hook) + Agent 3 (Kịch bản):
 * Generates a full 30-day consistent content buffer (1 post/day) alternating
 * View/Brand (70%) and Booking 2D (30%) on the same locked VELOCE visual identity.
 */
export function generate30DayConsistentBuffer(
  state: StudioState,
  daysCount = 30
): FacebookPost[] {
  const cfg = getConsistencyConfig(state);
  const existingMaxEp = state.posts.reduce(
    (max, p) => Math.max(max, p.video3D?.episodeNumber || 0),
    0
  );
  const now = new Date();
  const created: FacebookPost[] = [];

  for (let i = 0; i < daysCount; i++) {
    const seed = CURATED_30_DAY_SEEDS[i % CURATED_30_DAY_SEEDS.length];
    const epNum = existingMaxEp + i + 1;
    const streakDay = Math.min(cfg.streakTarget, cfg.streakDay + i);

    // Schedule FB at 19:30 VN (12:30 UTC), LinkedIn at 08:30 next morning VN (01:30 UTC next day)
    const scheduleDate = new Date(now);
    scheduleDate.setUTCDate(now.getUTCDate() + i + 1);
    scheduleDate.setUTCHours(12, 30, 0, 0);

    const linkedinDate = new Date(scheduleDate);
    linkedinDate.setUTCDate(scheduleDate.getUTCDate() + 1);
    linkedinDate.setUTCHours(1, 30, 0, 0);

    // Lịch A: MON(1), WED(3), FRI(5), SUN(0) = Video 3D Cute | TUE(2), THU(4), SAT(6) = Carousel Ảnh/PDF image-pro-max
    const dow = scheduleDate.getUTCDay();
    const isVideoEpisode = dow === 0 || dow === 1 || dow === 3 || dow === 5;
    const lockedStyle: ImageProMaxStyle =
      i % 2 === 0
        ? (cfg.primaryImageStyle as ImageProMaxStyle)
        : (cfg.secondaryImageStyle as ImageProMaxStyle);

    const prevViews = 1800 + epNum * 420;
    const chartPoints = [
      Math.round(prevViews * 0.08),
      Math.round(prevViews * 0.16),
      Math.round(prevViews * 0.3),
      Math.round(prevViews * 0.52),
      Math.round(prevViews * 0.78),
      prevViews,
    ];

    const voiceoverText = `${seed.hookComment.replace(/[“”"]/g, '')} ${seed.hookReply} Hôm nay cùng 5 bé AI nhà VELOCE nhớ nhanh quy tắc: ${seed.tipHeadline}. ${seed.tipBody} ${
      seed.goalTag === 'BOOKING_2D'
        ? 'Inbox ngay cho VELOCE để nhận tư vấn thiết kế 2D chuẩn thương hiệu nhé!'
        : 'Follow VELOCE để xem tập tiếp theo vào ngày mai nhé!'
    }`;

    const video3D: Video3DEpisodeData = {
      episodeNumber: epNum,
      streakDay,
      goalTag: seed.goalTag,
      hookCommentAuthor: seed.hookAuthor,
      hookCommentText: seed.hookComment,
      hookReplyText: seed.hookReply,
      bottomTitleLine1: seed.bottomLine1,
      bottomTitleLine2: seed.bottomLine2,
      bossLine1: `Cố lên mấy đứa! Tập #${epNum} phải thật dễ thương!`,
      bossLine2: 'Ơ kìa ngủ gật hả? BOOP nhẹ tỉnh ngay!',
      bossLine3: 'Xong hết rồi! Đóng gói lên kho nào!',
      designTipHeadline: seed.tipHeadline,
      designTipBody: seed.tipBody,
      ctaText:
        seed.goalTag === 'BOOKING_2D'
          ? 'Inbox VELOCE • Nhận thiết kế 2D / Brand / Key Visual'
          : 'Follow VELOCE • Học thiết kế 2D cùng 5 bé AI mỗi ngày',
      hasVoiceOver: cfg.defaultVoiceOver,
      voiceoverText,
      prevVideoViews: prevViews,
      viewsGrowthLabel: `tăng đều ngày ${streakDay}/${cfg.streakTarget}`,
      chartPoints,
    };

    const ctaVN =
      seed.goalTag === 'BOOKING_2D'
        ? `📩 VELOCE đang mở slot thiết kế 2D (Brand Identity, Key Visual Esports, Social Kit) — Inbox Fanpage để được tư vấn trực tiếp!\n🎨 Portfolio: ${VELOCE_BRAND.behanceUrl}`
        : `💬 Bạn đang gặp khó khăn gì khi làm hình ảnh/xây kênh? Comment bên dưới để 5 bé AI nhà VELOCE làm tập tiếp theo trả lời ngay nhé!\n🎨 Portfolio: ${VELOCE_BRAND.behanceUrl}`;

    const ctaEN =
      seed.goalTag === 'BOOKING_2D'
        ? `📩 Open for 2D Graphic Design, Brand Identity, Esports Key Visuals & Social Design Systems — DM me to discuss your next campaign.\n🎨 Behance Portfolio: ${VELOCE_BRAND.behanceUrl}`
        : `💡 Consistency beats randomness in visual branding & content growth. What design challenge are you tackling this week? Let's discuss in the comments.\n🎨 Portfolio: ${VELOCE_BRAND.behanceUrl}`;

    const initialStatus = state.settings.autoMode === 'MODE_2_FULL_AUTO' ? 'APPROVED' : 'PENDING_REVIEW';

    const slides = isVideoEpisode
      ? [
          {
            badge: `NGÀY ${String(streakDay).padStart(2, '0')}/${cfg.streakTarget} • TẬP #${epNum}`,
            headlineVN: seed.tipHeadline,
            headlineEN: seed.tipHeadline,
            bodyVN: seed.tipBody,
            bodyEN: seed.tipBody,
            layout: 'SWISS_POSTER_VISUAL' as const,
            colorMood: 'VELOCE_NAVY' as const,
            metricValue: seed.goalTag === 'BOOKING_2D' ? 'BOOKING 2D' : 'VELOCE 3D',
          },
        ]
      : [
          {
            badge: `NGÀY ${String(streakDay).padStart(2, '0')}/${cfg.streakTarget} • COVER`,
            headlineVN: seed.tipHeadline,
            headlineEN: seed.tipHeadline,
            bodyVN: seed.hookComment.replace(/[“”"]/g, ''),
            bodyEN: seed.hookReply,
            layout: 'SWISS_POSTER_VISUAL' as const,
            colorMood: 'VELOCE_NAVY' as const,
            metricValue: 'SWIPE →',
          },
          {
            badge: '02 // NGUYÊN TẮC CỐT LÕI',
            headlineVN: seed.bottomLine1.toUpperCase(),
            headlineEN: seed.tipHeadline,
            bodyVN: seed.tipBody,
            bodyEN: seed.tipBody,
            layout: 'SWISS_POSTER_VISUAL' as const,
            colorMood: 'VELOCE_NAVY' as const,
            metricValue: '70–80%',
          },
          {
            badge: seed.goalTag === 'BOOKING_2D' ? '03 // BOOKING VELOCE 2D' : '03 // ÁP DỤNG NGAY',
            headlineVN:
              seed.goalTag === 'BOOKING_2D'
                ? 'ĐỒNG BỘ NHẬN DIỆN CÙNG VELOCE'
                : 'LƯU LẠI & ÁP DỤNG CHO KÊNH CỦA BẠN',
            headlineEN: 'VELOCE 2D STUDIO',
            bodyVN:
              seed.goalTag === 'BOOKING_2D'
                ? 'Brand Identity • Key Visual Esports • Social Kit chuyên nghiệp.'
                : 'Theo dõi VELOCE mỗi ngày để cập nhật quy trình 2D & AI thực chiến.',
            bodyEN: 'Follow VELOCE for daily 2D Graphic Design & AI workflow systems.',
            layout: 'SWISS_POSTER_VISUAL' as const,
            colorMood: 'VELOCE_NAVY' as const,
            metricValue: 'VELOCE',
          },
        ];

    const post: FacebookPost = {
      id: `fb-v4-ep${String(epNum).padStart(3, '0')}-${Date.now().toString(36)}-${i}`,
      weekLabel: getWeekLabel(scheduleDate),
      daySlot: DAY_SLOTS[dow],
      scheduledAt: scheduleDate.toISOString(),
      linkedinScheduledAt: linkedinDate.toISOString(),
      linkedinStatus: initialStatus,
      pillar: seed.goalTag === 'BOOKING_2D' ? 'P5_CREATIVE_LIFE_BOOKING' : 'P3_DESIGN_ENCYCLOPEDIA',
      format: isVideoEpisode ? 'REEL_VIDEO_9x16' : 'CAROUSEL_1080x1350',
      colorMood: 'VELOCE_NAVY',
      imageProMaxStyle: lockedStyle,
      sourceMode: 'ANTIGRAVITY',
      title: `Tập #${epNum} (Ngày ${streakDay}/${cfg.streakTarget}): ${seed.tipHeadline}`,
      captionVN: `✨ TẬP #${epNum} // ${seed.tipHeadline}\n\n${seed.hookComment}\n👉 ${seed.tipBody}\n\n${ctaVN}`,
      captionEN: `✨ Day ${streakDay}/${cfg.streakTarget} • ${seed.tipHeadline} (VELOCE 2D Design & AI Studio)\n\n${seed.tipBody}\n\nBuilt with our consistent 90-day visual system (${isVideoEpisode ? '3D Isometric Animation' : 'Multi-slide PDF Carousel'}).\n\n${ctaEN}`,
      hashtags: [
        '#VeloceStudio',
        '#GraphicDesign',
        '#BrandIdentity',
        '#AIWorkflow',
        seed.goalTag === 'BOOKING_2D' ? '#DesignBooking' : '#DesignSystems',
      ],
      slides,
      renderedImageUrls: [],
      video3D: isVideoEpisode ? video3D : undefined,
      status: initialStatus,
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    };

    created.push(post);
  }

  return created;
}

/**
 * Agent 5 (Kaizen):
 * Reads real Facebook Fanpage posts & comments via Meta Graph API (Step 6 & 7 from 1.mp4),
 * extracts Questions / Praises / Critiques, and clones the top-performing post into x3 fresh variations!
 */
export async function runWeeklyKaizenCycle(state: StudioState): Promise<{
  report: KaizenReport;
  clonedPosts: FacebookPost[];
}> {
  const pageId = state.settings.fbPageId || '';
  const accessToken = state.settings.fbPageAccessToken || '';
  const cfg = getConsistencyConfig(state);
  const now = new Date();

  let topPostTitle = 'Quy tắc Nhất quán 70–80% trong Thiết kế 2D';
  let topPostId: string | undefined;
  let topEngagement = 0;
  const allComments: { author: string; message: string }[] = [];

  if (pageId && accessToken) {
    const analytics = await getPageAnalyticsAndPosts(pageId, accessToken);
    if (analytics.ok && Array.isArray(analytics.recentPosts) && analytics.recentPosts.length > 0) {
      const sorted = [...analytics.recentPosts].sort((a: any, b: any) => {
        const scoreA = (a.reactions || 0) + (a.commentsCount || 0) * 3 + (a.shares || 0) * 5;
        const scoreB = (b.reactions || 0) + (b.commentsCount || 0) * 3 + (b.shares || 0) * 5;
        return scoreB - scoreA;
      });
      const best = sorted[0];
      topPostId = best.id;
      topPostTitle = (best.message || topPostTitle).split('\n')[0].slice(0, 80);
      topEngagement = (best.reactions || 0) + (best.commentsCount || 0) * 3 + (best.shares || 0) * 5;

      for (const p of analytics.recentPosts) {
        for (const c of p.comments || []) {
          if (c.message) {
            allComments.push({ author: c.author || '@fan_veloce', message: c.message });
          }
        }
      }
    }
  }

  // Categorize comments into Hỏi / Khen / Chê (Step 7 of 1.mp4)
  const questionsFound: string[] = [];
  const praisesFound: string[] = [];
  const critiquesFound: string[] = [];

  for (const c of allComments) {
    const lower = c.message.toLowerCase();
    if (lower.includes('?') || lower.includes('sao') || lower.includes('làm thế nào') || lower.includes('giá') || lower.includes('bao nhiêu')) {
      questionsFound.push(`${c.author}: ${c.message}`);
    } else if (lower.includes('xàm') || lower.includes('chán') || lower.includes('dở') || lower.includes('lỗi') || lower.includes('chậm')) {
      critiquesFound.push(`${c.author}: ${c.message}`);
    } else {
      praisesFound.push(`${c.author}: ${c.message}`);
    }
  }

  // Clone top performer x3 variations (Step 6 of 1.mp4)
  const existingMaxEp = state.posts.reduce(
    (max, p) => Math.max(max, p.video3D?.episodeNumber || 0),
    0
  );
  const angles = [
    { label: 'Góc nhìn Sai lầm hay gặp', suffix: '3 lỗi khiến bài thiết kế mất điểm ngay lập tức' },
    { label: 'Góc nhìn Checklist áp dụng ngay', suffix: 'Checklist 3 bước làm theo chuẩn VELOCE' },
    { label: 'Góc nhìn Trả lời Comment thật', suffix: critiquesFound[0] || questionsFound[0] || 'Giải đáp thắc mắc hot nhất tuần qua' },
  ];

  const clonedPosts: FacebookPost[] = angles.map((angle, idx) => {
    const epNum = existingMaxEp + idx + 1;
    const sched = new Date(now);
    sched.setDate(now.getDate() + (idx + 1) * 2);
    sched.setHours(19, 30, 0, 0);

    const hookText =
      idx === 2 && (critiquesFound[0] || questionsFound[0])
        ? `“${(critiquesFound[0] || questionsFound[0]).slice(0, 90)}”`
        : `“Chủ đề ‘${topPostTitle.slice(0, 48)}’ làm sao áp dụng thực tế?”`;

    return {
      id: `fb-kaizen-x3-${Date.now().toString(36)}-${idx}`,
      weekLabel: getWeekLabel(sched),
      daySlot: DAY_SLOTS[sched.getDay()],
      scheduledAt: sched.toISOString(),
      pillar: 'P3_DESIGN_ENCYCLOPEDIA',
      format: 'REEL_VIDEO_9x16',
      colorMood: 'VELOCE_NAVY',
      imageProMaxStyle: cfg.primaryImageStyle,
      sourceMode: 'ANTIGRAVITY',
      kaizenCloneOfPostId: topPostId || 'top-weekly',
      title: `[Kaizen x3 #${idx + 1}] ${topPostTitle.slice(0, 46)} — ${angle.label}`,
      captionVN: `🔁 KAIZEN NHÂN BẢN x3 TỪ BÀI TƯƠNG TÁC CAO NHẤT TUẦN\n\nChủ đề gốc: ${topPostTitle}\nGóc khai thác mới: ${angle.suffix}\n\n💬 Bạn muốn 5 bé AI nhà VELOCE mổ xẻ thêm chi tiết nào? Comment bên dưới nhé!\n🎨 Portfolio: ${VELOCE_BRAND.behanceUrl}`,
      captionEN: `🔁 WEEKLY KAIZEN x3 VARIATION // ${angle.label}\n\nBased on our highest-performing community topic this week.\n🎨 ${VELOCE_BRAND.behanceUrl}`,
      hashtags: ['#VeloceStudio', '#KaizenAI', '#2DGraphicDesign', '#BuildInPublic'],
      slides: [
        {
          badge: `KAIZEN x3 • ${angle.label.toUpperCase()}`,
          headlineVN: angle.suffix.slice(0, 56),
          headlineEN: angle.label,
          bodyVN: `Phiên bản đào sâu #${idx + 1} từ chủ đề được quan tâm nhất tuần trên Fanpage VELOCE.`,
          bodyEN: `Deep-dive variation #${idx + 1} from this week's top post.`,
          layout: 'SWISS_POSTER_VISUAL',
          colorMood: 'VELOCE_NAVY',
          metricValue: 'KAIZEN ×3',
        },
      ],
      renderedImageUrls: [],
      video3D: {
        episodeNumber: epNum,
        streakDay: Math.min(cfg.streakTarget, cfg.streakDay + idx + 1),
        goalTag: idx === 1 ? 'BOOKING_2D' : 'VIEW_BRAND',
        hookCommentAuthor: '@kaizen_ai_veloce',
        hookCommentText: hookText,
        hookReplyText: `Bé Kaizen vừa nhân bản x3 bài top tuần — xem ngay góc nhìn #${idx + 1}!`,
        bottomTitleLine1: 'Bé Kaizen nhân bản x3',
        bottomTitleLine2: 'từ bài tương tác cao nhất 📈',
        bossLine1: 'Bài tuần trước chạy tốt lắm! Nhân bản x3 ngay!',
        bossLine2: 'Đọc kỹ hết bình luận chưa? BOOP nhẹ nào!',
        bossLine3: 'Chuẩn bài! Đăng xen kẽ kho 30 ngày nhé!',
        designTipHeadline: angle.label.toUpperCase(),
        designTipBody: angle.suffix,
        ctaText: 'Follow VELOCE • Nhận thiết kế 2D / Brand / Key Visual',
        hasVoiceOver: cfg.defaultVoiceOver,
        voiceoverText: `${hookText.replace(/[“”"]/g, '')} Bé Kaizen nhà VELOCE vừa phân tích bài tương tác cao nhất tuần để làm phiên bản mới: ${angle.suffix}. Follow VELOCE để xem tiếp nhé!`,
        prevVideoViews: Math.max(2400, topEngagement * 120),
        viewsGrowthLabel: 'bài top tuần → nhân bản x3',
        chartPoints: [220, 680, 1450, 2900, 4800, Math.max(6940, topEngagement * 120)],
      },
      status: state.settings.autoMode === 'MODE_2_FULL_AUTO' ? 'APPROVED' : 'PENDING_REVIEW',
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    };
  });

  // Optional Gemini summary enhancement if key is configured
  let summaryVN = `Đã phân tích ${allComments.length} bình luận (${questionsFound.length} hỏi, ${praisesFound.length} khen, ${critiquesFound.length} chê) và nhân bản x3 biến thể từ bài top: "${topPostTitle}".`;
  if (state.settings.geminiApiKey && state.settings.geminiApiKey.trim().length > 10 && allComments.length > 0) {
    try {
      const ai = new GoogleGenAI({ apiKey: state.settings.geminiApiKey.trim() });
      const res = await ai.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: `Tóm tắt trong 2 câu ngắn insight từ các bình luận Fanpage thiết kế VELOCE sau để làm nội dung tuần tới:\n${allComments.slice(0, 15).map((c) => `- ${c.message}`).join('\n')}`,
      });
      if (res.text?.trim()) summaryVN = res.text.trim();
    } catch {
      // keep fallback summary
    }
  }

  const report: KaizenReport = {
    runAt: now.toISOString(),
    topPostId,
    topPostTitle,
    topPostEngagement: topEngagement,
    totalCommentsAnalyzed: allComments.length,
    questionsFound: questionsFound.slice(0, 10),
    praisesFound: praisesFound.slice(0, 10),
    critiquesFound: critiquesFound.slice(0, 10),
    clonedPostIds: clonedPosts.map((p) => p.id),
    summaryVN,
  };

  return { report, clonedPosts };
}
