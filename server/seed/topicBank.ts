export type PillarCode =
  | 'P1_ART_SHOWCASE'
  | 'P2_BEFORE_AFTER'
  | 'P3_DESIGN_ENCYCLOPEDIA'
  | 'P4_WORLD_NEWS_AI'
  | 'P5_CREATIVE_LIFE_BOOKING';

export type SlideLayout =
  | 'MAGAZINE_EDITORIAL'
  | 'GALLERY_FULL_ART'
  | 'SPLIT_BEFORE_AFTER'
  | 'SWISS_POSTER_VISUAL'
  | 'DYNAMIC_POLL_CARD';

export type ColorMood =
  | 'CRIMSON_EDITORIAL'
  | 'SWISS_GOLD'
  | 'RISO_CREAM'
  | 'CYBER_VIOLET'
  | 'ACID_DARK'
  | 'VELOCE_NAVY';

export interface TopicItem {
  id: string;
  pillar: PillarCode;
  titleVN: string;
  titleEN: string;
  hookIdea: string;
  recommendedFormat: 'SINGLE_1080x1350' | 'CAROUSEL_1080x1350' | 'REEL_VIDEO_9x16';
  recommendedLayout: SlideLayout;
  recommendedMood: ColorMood;
  referenceSource?: string;
  status: 'READY' | 'SCHEDULED' | 'PUBLISHED';
}

export const PILLAR_META: Record<
  PillarCode,
  { code: string; nameVN: string; nameEN: string; badgeColor: string; defaultLayout: SlideLayout }
> = {
  P1_ART_SHOWCASE: {
    code: 'P1',
    nameVN: 'Trưng bày Tác phẩm & Portfolio',
    nameEN: 'Art & Portfolio Showcase',
    badgeColor: '#1E96FC',
    defaultLayout: 'GALLERY_FULL_ART',
  },
  P2_BEFORE_AFTER: {
    code: 'P2',
    nameVN: 'Lột xác Thị giác (Before / After)',
    nameEN: 'Before / After Makeover',
    badgeColor: '#10B981',
    defaultLayout: 'SPLIT_BEFORE_AFTER',
  },
  P3_DESIGN_ENCYCLOPEDIA: {
    code: 'P3',
    nameVN: 'Bách khoa Đồ họa 2D',
    nameEN: 'Graphic Design Encyclopedia',
    badgeColor: '#F59E0B',
    defaultLayout: 'SWISS_POSTER_VISUAL',
  },
  P4_WORLD_NEWS_AI: {
    code: 'P4',
    nameVN: 'Tin Thiết kế Thế giới & AI Tools',
    nameEN: 'World News & AI Radar',
    badgeColor: '#EF4444',
    defaultLayout: 'MAGAZINE_EDITORIAL',
  },
  P5_CREATIVE_LIFE_BOOKING: {
    code: 'P5',
    nameVN: 'Chuyện Nghề, A/B Poll & Booking',
    nameEN: 'Creative Life & Booking',
    badgeColor: '#A855F7',
    defaultLayout: 'DYNAMIC_POLL_CARD',
  },
};

export const INITIAL_TOPIC_BANK: TopicItem[] = [
  // P1 — ART & PORTFOLIO SHOWCASE
  {
    id: 'tp-p1-01',
    pillar: 'P1_ART_SHOWCASE',
    titleVN: 'Showcase Key Visual Giải đấu Esports: Cân bằng Ánh sáng & Điểm nhìn',
    titleEN: 'Esports Tournament Key Visual Showcase: Lighting & Focal Balance',
    hookIdea: 'Trưng bày full-frame Key Visual xuất sắc nhất từ kho Drive Veloce kèm thông số màu & font.',
    recommendedFormat: 'CAROUSEL_1080x1350',
    recommendedLayout: 'GALLERY_FULL_ART',
    recommendedMood: 'VELOCE_NAVY',
    status: 'READY',
  },
  {
    id: 'tp-p1-02',
    pillar: 'P1_ART_SHOWCASE',
    titleVN: 'Linh vật VELOC & Hệ thống Biểu cảm 2D trong Nhận diện Hiện đại',
    titleEN: 'VELOC Character System & Expressive 2D Mascot Identity',
    hookIdea: 'Show bảng xoay nhân vật & sticker VELOC trên nền Kem Risograph nổi bật.',
    recommendedFormat: 'CAROUSEL_1080x1350',
    recommendedLayout: 'GALLERY_FULL_ART',
    recommendedMood: 'RISO_CREAM',
    status: 'READY',
  },
  {
    id: 'tp-p1-03',
    pillar: 'P1_ART_SHOWCASE',
    titleVN: 'Ứng dụng Nhận diện lên Ấn phẩm Thực tế: Hoodie, Crew Pass & Stationery',
    titleEN: 'Tactile Brand Applications: Apparel, Crew Pass & Print Collateral',
    hookIdea: 'Show bộ Mockup thực tế chứng minh thiết kế 2D bước ra đời thực sắc nét thế nào.',
    recommendedFormat: 'CAROUSEL_1080x1350',
    recommendedLayout: 'GALLERY_FULL_ART',
    recommendedMood: 'SWISS_GOLD',
    status: 'READY',
  },
  {
    id: 'tp-p1-04',
    pillar: 'P1_ART_SHOWCASE',
    titleVN: 'Banner Quảng cáo E-Commerce Chuyển đổi cao: Đẹp thôi chưa đủ, phải Ra Đơn',
    titleEN: 'High-Conversion Commercial Banners: Visuals Engineered to Sell',
    hookIdea: 'Trưng bày loạt banner Gaming Gear & Thương mại điện tử sắc nét của Veloce.',
    recommendedFormat: 'SINGLE_1080x1350',
    recommendedLayout: 'GALLERY_FULL_ART',
    recommendedMood: 'CRIMSON_EDITORIAL',
    status: 'READY',
  },

  // P2 — BEFORE / AFTER & VISUAL MAKEOVER
  {
    id: 'tp-p2-01',
    pillar: 'P2_BEFORE_AFTER',
    titleVN: 'Sửa lỗi Poster "Nhồi chữ": Từ Rối Mắt sang Chuẩn Tạp chí trong 3 Bước',
    titleEN: 'Fixing Overcrowded Posters: From Cluttered to Editorial Clarity',
    hookIdea: 'So sánh trực diện 50/50 một poster tham chữ vs bản gọt tỷ lệ chính-phụ.',
    recommendedFormat: 'CAROUSEL_1080x1350',
    recommendedLayout: 'SPLIT_BEFORE_AFTER',
    recommendedMood: 'CRIMSON_EDITORIAL',
    status: 'READY',
  },
  {
    id: 'tp-p2-02',
    pillar: 'P2_BEFORE_AFTER',
    titleVN: 'Cứu nguy Tương phản Màu: Vì sao chữ của bạn bị chìm nghỉm trên ảnh nền?',
    titleEN: 'Contrast Rescue: Why Your Headline Disappears on Busy Backgrounds',
    hookIdea: 'Before/After xử lý lớp chuyển sắc (scrim/gradient map) để chữ bật lên tức thì.',
    recommendedFormat: 'SINGLE_1080x1350',
    recommendedLayout: 'SPLIT_BEFORE_AFTER',
    recommendedMood: 'ACID_DARK',
    status: 'READY',
  },
  {
    id: 'tp-p2-03',
    pillar: 'P2_BEFORE_AFTER',
    titleVN: 'Nâng cấp Bảng Xếp Hạng / Lịch Thi Đấu từ Excel khô khan sang Broadcast HUD',
    titleEN: 'Transforming Raw Data Tables into Pro Broadcast HUD Graphics',
    hookIdea: 'Đối chiếu bảng dữ liệu thô vs thiết kế Matchday sắc lạnh chuẩn giải đấu.',
    recommendedFormat: 'CAROUSEL_1080x1350',
    recommendedLayout: 'SPLIT_BEFORE_AFTER',
    recommendedMood: 'CYBER_VIOLET',
    status: 'READY',
  },
  {
    id: 'tp-p2-04',
    pillar: 'P2_BEFORE_AFTER',
    titleVN: 'Cải tổ Thumbnail Behance: Hết cảnh chữ bị cắt mép trên lưới 4:3',
    titleEN: 'Behance Cover Makeover: Mastering Safe Zones & 3-Second Impact',
    hookIdea: 'Chia sẻ kinh nghiệm thật khi quy chuẩn 32 dự án Behance.',
    recommendedFormat: 'SINGLE_1080x1350',
    recommendedLayout: 'SPLIT_BEFORE_AFTER',
    recommendedMood: 'RISO_CREAM',
    status: 'READY',
  },

  // P3 — GRAPHIC DESIGN ENCYCLOPEDIA
  {
    id: 'tp-p3-01',
    pillar: 'P3_DESIGN_ENCYCLOPEDIA',
    titleVN: 'Tâm lý học Màu sắc 2026: Chọn Bảng màu theo Cá tính Thương hiệu',
    titleEN: 'Color Psychology in Branding: Picking Palettes with Attitude',
    hookIdea: 'Poster đồ họa đa sắc minh họa 4 cặp màu quyền lực cho cá nhân & doanh nghiệp.',
    recommendedFormat: 'CAROUSEL_1080x1350',
    recommendedLayout: 'SWISS_POSTER_VISUAL',
    recommendedMood: 'SWISS_GOLD',
    status: 'READY',
  },
  {
    id: 'tp-p3-02',
    pillar: 'P3_DESIGN_ENCYCLOPEDIA',
    titleVN: 'Nghệ thuật Ghép đôi Font chữ (Font Pairing) không bao giờ lệch tông',
    titleEN: 'Foolproof Font Pairing for Vietnamese & Bilingual Graphics',
    hookIdea: 'Giới thiệu các cặp Display + Sans-serif hỗ trợ dấu tiếng Việt cực mượt.',
    recommendedFormat: 'CAROUSEL_1080x1350',
    recommendedLayout: 'SWISS_POSTER_VISUAL',
    recommendedMood: 'RISO_CREAM',
    status: 'READY',
  },
  {
    id: 'tp-p3-03',
    pillar: 'P3_DESIGN_ENCYCLOPEDIA',
    titleVN: 'RGB vs CMYK & Bleed 3mm: Checklist sống còn trước khi xuất file In ấn',
    titleEN: 'Print-Ready Survival Checklist: CMYK, Rich Black & 3mm Bleed',
    hookIdea: 'Bài kiến thức cực hữu ích cho cả Designer trẻ lẫn khách hàng đặt in Standee/Backdrop.',
    recommendedFormat: 'SINGLE_1080x1350',
    recommendedLayout: 'SWISS_POSTER_VISUAL',
    recommendedMood: 'CRIMSON_EDITORIAL',
    status: 'READY',
  },
  {
    id: 'tp-p3-04',
    pillar: 'P3_DESIGN_ENCYCLOPEDIA',
    titleVN: 'Quy tắc 60 – 30 – 10 & Khoảng Thở Âm (Negative Space)',
    titleEN: 'The 60-30-10 Rule & Intentional Negative Space',
    hookIdea: 'Minh họa bằng chính bố cục poster nghệ thuật tối giản.',
    recommendedFormat: 'SINGLE_1080x1350',
    recommendedLayout: 'SWISS_POSTER_VISUAL',
    recommendedMood: 'ACID_DARK',
    status: 'READY',
  },

  // P4 — WORLD DESIGN NEWS & AI RADAR
  {
    id: 'tp-p4-01',
    pillar: 'P4_WORLD_NEWS_AI',
    titleVN: 'Điểm tin Quốc tế (It’s Nice That / Brand New): Sự trở lại của Tactile & Risograph',
    titleEN: 'Global Design Radar: Tactile Craft & Risograph Return',
    hookIdea: 'Bìa tạp chí nghệ thuật về làn sóng chất liệu thủ công trên thế giới.',
    recommendedFormat: 'CAROUSEL_1080x1350',
    recommendedLayout: 'MAGAZINE_EDITORIAL',
    recommendedMood: 'RISO_CREAM',
    referenceSource: "It's Nice That / Brand New",
    status: 'READY',
  },
  {
    id: 'tp-p4-02',
    pillar: 'P4_WORLD_NEWS_AI',
    titleVN: 'Top Công cụ AI hỗ trợ 2D Designer tăng tốc gấp 3 lần mà không mất chất riêng',
    titleEN: 'AI Co-Pilots for 2D Designers: 3x Speed Without Losing Soul',
    hookIdea: 'Chia sẻ cách kết hợp AI sinh chất liệu/ánh sáng rồi dàn layout chuẩn tay nghề.',
    recommendedFormat: 'REEL_VIDEO_9x16',
    recommendedLayout: 'MAGAZINE_EDITORIAL',
    recommendedMood: 'CYBER_VIOLET',
    referenceSource: 'Abduzeedo / Adobe Max',
    status: 'READY',
  },
  {
    id: 'tp-p4-03',
    pillar: 'P4_WORLD_NEWS_AI',
    titleVN: 'Xu hướng Behance Featured: Case Study kể chuyện như Phim Điện Ảnh',
    titleEN: 'Behance Curated Trend: Cinematic Storytelling in Brand Showcases',
    hookIdea: 'Bóc tách xu hướng trình bày portfolio quốc tế trên Behance & BP&O.',
    recommendedFormat: 'CAROUSEL_1080x1350',
    recommendedLayout: 'MAGAZINE_EDITORIAL',
    recommendedMood: 'CRIMSON_EDITORIAL',
    referenceSource: 'Behance Curated / BP&O',
    status: 'READY',
  },
  {
    id: 'tp-p4-04',
    pillar: 'P4_WORLD_NEWS_AI',
    titleVN: 'Kinetic Typography & Variable Fonts đang thống trị nhận diện sự kiện thế giới',
    titleEN: 'How Kinetic Typography & Variable Fonts Rule Global Event Branding',
    hookIdea: 'Reels ngắn nhịp nhanh trình diễn chữ chuyển động cực bắt mắt.',
    recommendedFormat: 'REEL_VIDEO_9x16',
    recommendedLayout: 'MAGAZINE_EDITORIAL',
    recommendedMood: 'ACID_DARK',
    referenceSource: 'Awwwards / Typewolf',
    status: 'READY',
  },

  // P5 — CREATIVE LIFE, FREELANCE & BOOKING
  {
    id: 'tp-p5-01',
    pillar: 'P5_CREATIVE_LIFE_BOOKING',
    titleVN: 'A/B Design Battle: Poster Tối giản Thụy Sĩ hay Poster Năng lượng Cyberpunk?',
    titleEN: 'A/B Design Poll: Swiss Editorial Clarity vs High-Voltage Cyber Art',
    hookIdea: 'Chia đôi 2 tác phẩm nghệ thuật đối lập màu sắc để kéo bình luận A/B.',
    recommendedFormat: 'SINGLE_1080x1350',
    recommendedLayout: 'DYNAMIC_POLL_CARD',
    recommendedMood: 'CYBER_VIOLET',
    status: 'READY',
  },
  {
    id: 'tp-p5-02',
    pillar: 'P5_CREATIVE_LIFE_BOOKING',
    titleVN: 'Cách gửi Brief Thiết kế giúp Doanh nghiệp tiết kiệm 50% thời gian sửa bài',
    titleEN: 'How a Clear Design Brief Cuts Revision Rounds in Half',
    hookIdea: 'Bài chia sẻ đánh trúng tâm lý khách hàng doanh nghiệp + mở CTA nhận dự án.',
    recommendedFormat: 'CAROUSEL_1080x1350',
    recommendedLayout: 'SWISS_POSTER_VISUAL',
    recommendedMood: 'SWISS_GOLD',
    status: 'READY',
  },
  {
    id: 'tp-p5-03',
    pillar: 'P5_CREATIVE_LIFE_BOOKING',
    titleVN: 'Hậu trường Real-Time: Xuất ấn phẩm giải đấu ngay trong 15 phút nghỉ giữa trận',
    titleEN: 'Behind the Scenes: Delivering Matchday Graphics in 15 Minutes Flat',
    hookIdea: 'Kể câu chuyện thật tạo nên thương hiệu VELOCE — Built for Real-Time.',
    recommendedFormat: 'REEL_VIDEO_9x16',
    recommendedLayout: 'MAGAZINE_EDITORIAL',
    recommendedMood: 'VELOCE_NAVY',
    status: 'READY',
  },
  {
    id: 'tp-p5-04',
    pillar: 'P5_CREATIVE_LIFE_BOOKING',
    titleVN: 'Mở lịch Booking Thiết kế 2D Tháng Mới: Nhận diện, Key Visual & Social Kit',
    titleEN: 'Now Booking 2D Design Projects: Brand Identity, Key Visuals & Social Kits',
    hookIdea: 'Poster nghệ thuật trưng bày tổ hợp 4 tác phẩm mạnh nhất của Veloce + thông tin liên hệ.',
    recommendedFormat: 'SINGLE_1080x1350',
    recommendedLayout: 'GALLERY_FULL_ART',
    recommendedMood: 'CRIMSON_EDITORIAL',
    status: 'READY',
  },
];
