export type PostPillar =
  | 'WORLD_DESIGN_NEWS'
  | 'BRAND_POSITIONING'
  | 'EXTERNAL_CRITIQUE'
  | 'PORTFOLIO_SPOTLIGHT'
  | 'DESIGN_INSIGHT'
  | 'BTS_BOOKING'
  | 'INTERACTIVE_POLL';

export type PostFormat = 'SINGLE_1080x1350' | 'CAROUSEL_1080x1350' | 'REEL_VIDEO_9x16';
export type PostStatus = 'PENDING_REVIEW' | 'APPROVED' | 'PUBLISHED' | 'FAILED';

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

export interface PostSlide {
  badge: string;
  headlineVN: string;
  headlineEN: string;
  bodyVN: string;
  bodyEN: string;
  theme: 'DARK_VELOCE' | 'LIGHT_AGENCY';
  metricLabel?: string;
  metricValue?: string;
  customImageUrl?: string;
}

export interface FacebookPost {
  id: string;
  weekLabel: string;
  daySlot: 'MON' | 'WED' | 'FRI';
  scheduledAt: string;
  pillar: PostPillar;
  format: PostFormat;
  sourceMode?: 'ANTIGRAVITY' | 'GEMINI';
  title: string;
  captionVN: string;
  captionEN: string;
  hashtags: string[];
  slides: PostSlide[];
  renderedImageUrls: string[];
  videoUrl?: string;
  reelScript?: ReelScript;
  status: PostStatus;
  fbPostId?: string;
  errorMessage?: string;
  createdAt: string;
  updatedAt: string;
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
  cloudStorage: boolean;
  settings: {
    fbPageId?: string;
    fbAppId?: string;
    publicBaseUrl?: string;
    autoMode: 'MODE_1_APPROVE' | 'MODE_2_FULL_AUTO';
    postsPerWeek: number;
    bilingual: boolean;
    hasGeminiKey: boolean;
    geminiApiKeyMasked: string;
    hasFbToken: boolean;
    fbPageAccessTokenMasked: string;
  };
  posts: FacebookPost[];
  behanceProjects: BehanceProject[];
  lastWeeklyGeneration?: string;
}
