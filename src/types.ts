export type PillarCode =
  | 'P1_ART_SHOWCASE'
  | 'P2_BEFORE_AFTER'
  | 'P3_DESIGN_ENCYCLOPEDIA'
  | 'P4_WORLD_NEWS_AI'
  | 'P5_CREATIVE_LIFE_BOOKING';

export type PostPillar =
  | PillarCode
  | 'WORLD_DESIGN_NEWS'
  | 'BRAND_POSITIONING'
  | 'EXTERNAL_CRITIQUE'
  | 'PORTFOLIO_SPOTLIGHT'
  | 'DESIGN_INSIGHT'
  | 'BTS_BOOKING'
  | 'INTERACTIVE_POLL';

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

export type PostFormat = 'SINGLE_1080x1350' | 'CAROUSEL_1080x1350' | 'REEL_VIDEO_9x16';
export type PostStatus = 'PENDING_REVIEW' | 'APPROVED' | 'PUBLISHED' | 'FAILED';

export interface PostSlide {
  badge: string;
  headlineVN: string;
  headlineEN: string;
  bodyVN: string;
  bodyEN: string;
  theme?: 'DARK_VELOCE' | 'LIGHT_AGENCY';
  layout?: SlideLayout;
  colorMood?: ColorMood;
  customImageUrl?: string;
  secondaryImageUrl?: string;
  artPrompt?: string;
  creditTag?: string;
  metricLabel?: string;
  metricValue?: string;
}

export interface ReelScene {
  timecode: string;
  visualDirection: string;
  onScreenTextVN: string;
  onScreenTextEN: string;
  voiceOverNote?: string;
}

export interface ReelScript {
  durationSec: number;
  musicVibe: string;
  hasVoiceOver: boolean;
  scenes: ReelScene[];
}

export interface Video3DEpisodeData {
  episodeNumber: number;
  streakDay: number;
  goalTag: 'VIEW_BRAND' | 'BOOKING_2D';
  hookCommentAuthor: string;
  hookCommentText: string;
  hookReplyText: string;
  bottomTitleLine1: string;
  bottomTitleLine2: string;
  bossLine1: string;
  bossLine2: string;
  bossLine3: string;
  designTipHeadline: string;
  designTipBody: string;
  ctaText: string;
  hasVoiceOver: boolean;
  voiceoverText?: string;
  prevVideoViews: number;
  viewsGrowthLabel: string;
  chartPoints: number[];
}

export interface ConsistencyConfig {
  locked: boolean;
  streakDay: number;
  streakTarget: number;
  postsPerDay: number;
  primaryImageStyle: string;
  secondaryImageStyle: string;
  defaultVoiceOver: boolean;
  goalStrategy: 'VIEW_AND_BOOKING_ALTERNATING';
}

export interface KaizenReport {
  runAt: string;
  topPostId?: string;
  topPostTitle?: string;
  topPostEngagement: number;
  totalCommentsAnalyzed: number;
  questionsFound: string[];
  praisesFound: string[];
  critiquesFound: string[];
  clonedPostIds: string[];
  summaryVN: string;
}

export interface ImageProMaxStyleInfo {
  id: string;
  label: string;
  vibeVN: string;
  bestForVN: string;
  recommendedForVeloce?: boolean;
}

export interface FacebookPost {
  id: string;
  weekLabel: string;
  daySlot: 'MON' | 'TUE' | 'WED' | 'THU' | 'FRI' | 'SAT' | 'SUN';
  scheduledAt: string;
  pillar: PostPillar;
  format: PostFormat;
  colorMood?: ColorMood;
  imageProMaxStyle?: string;
  referenceSource?: string;
  sourceMode?: 'ANTIGRAVITY' | 'GEMINI';
  kaizenCloneOfPostId?: string;
  title: string;
  captionVN: string;
  captionEN: string;
  hashtags: string[];
  slides: PostSlide[];
  renderedImageUrls: string[];
  linkedinPdfUrl?: string;
  videoUrl?: string;
  reelScript?: ReelScript;
  video3D?: Video3DEpisodeData;
  status: PostStatus;
  fbPostId?: string;
  errorMessage?: string;
  linkedinStatus?: PostStatus;
  linkedinScheduledAt?: string;
  linkedinPostUrn?: string;
  linkedinErrorMessage?: string;
  createdAt: string;
  updatedAt: string;
}

export interface StudioAsset {
  id: string;
  title: string;
  category:
    | 'ESPORTS_KEY_VISUAL'
    | 'BRAND_IDENTITY'
    | 'MASCOT_ART'
    | 'MOCKUP_SHOWCASE'
    | 'COMMERCIAL_SOCIAL'
    | 'AI_GENERATED';
  url: string;
  sourcePath?: string;
  dominantMood?: ColorMood;
  createdAt: string;
}

export interface TopicItem {
  id: string;
  pillar: PillarCode;
  titleVN: string;
  titleEN: string;
  hookIdea: string;
  recommendedFormat: PostFormat;
  recommendedLayout: SlideLayout;
  recommendedMood: ColorMood;
  referenceSource?: string;
  status: 'READY' | 'SCHEDULED' | 'PUBLISHED';
}

export type BehanceRecommendation = 'FEATURE_TOP6' | 'KEEP_REDESIGN' | 'MERGE_ARCHIVE' | 'HIDE_DRAFT';

export interface BehanceProject {
  id: string;
  code: string;
  originalOrder: number;
  recommendedOrder: number;
  originalTitle: string;
  standardizedTitleEN: string;
  standardizedTitleVN: string;
  url: string;
  views: number;
  appreciations: number;
  year: string;
  client: string;
  category: string;
  score: number;
  recommendation: BehanceRecommendation;
  auditIssues: string[];
  briefVN: string;
  briefEN: string;
  conceptVN: string;
  conceptEN: string;
  palette: string[];
  tools: string[];
  tags: string[];
  status: 'PENDING' | 'REDESIGNED' | 'UPLOADED';
  uploadedAssets: string[];
  renderedModules: string[];
}

export interface BossCommand {
  id: string;
  message: string;
  replyVN: string;
  actionsTaken: string[];
  handledBy: 'INSTANT_HYBRID' | 'ANTIGRAVITY_DEEP';
  deepProcessed?: boolean;
  createdAt: string;
}

export interface StudioStateResponse {
  brand: {
    name: string;
    fullName: string;
    roleVN: string;
    roleEN: string;
    taglineEN: string;
    taglineVN: string;
    email: string;
    facebookUrl: string;
    behanceUrl: string;
    portfolioUrl: string;
  };
  imageProMaxStyles?: ImageProMaxStyleInfo[];
  imageProMaxAvailable?: boolean;
  cloudStorage: boolean;
  settings: {
    fbPageId?: string;
    fbAppId?: string;
    linkedinClientId?: string;
    linkedinPersonUrn?: string;
    linkedinProfileName?: string;
    linkedinTokenExpiresAt?: string;
    hasLinkedinToken?: boolean;
    linkedinTokenMasked?: string;
    publicBaseUrl?: string;
    autoMode: 'MODE_1_APPROVE' | 'MODE_2_FULL_AUTO';
    autoPilotEnabled?: boolean;
    postsPerWeek: number;
    bilingual: boolean;
    consistency?: ConsistencyConfig;
    hasGeminiKey: boolean;
    geminiApiKeyMasked: string;
    hasFbToken: boolean;
    fbPageAccessTokenMasked: string;
  };
  posts: FacebookPost[];
  behanceProjects: BehanceProject[];
  assets: StudioAsset[];
  topics: TopicItem[];
  lastWeeklyGeneration?: string;
  lastKaizenReport?: KaizenReport;
  bossCommands?: BossCommand[];
  bossMemory?: string[];
}
