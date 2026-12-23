import fs from 'fs';
import path from 'path';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { DATA_DIR, ENV, GENERATED_DIR, UPLOADS_DIR } from './config.js';
import { BehanceProject, INITIAL_BEHANCE_32 } from './seed/behance32.js';
import {
  ColorMood,
  INITIAL_TOPIC_BANK,
  PillarCode,
  SlideLayout,
  TopicItem,
} from './seed/topicBank.js';

export type PostPillar =
  | PillarCode
  | 'WORLD_DESIGN_NEWS'
  | 'BRAND_POSITIONING'
  | 'EXTERNAL_CRITIQUE'
  | 'PORTFOLIO_SPOTLIGHT'
  | 'DESIGN_INSIGHT'
  | 'BTS_BOOKING'
  | 'INTERACTIVE_POLL';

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

export interface FacebookPost {
  id: string;
  weekLabel: string;
  daySlot: 'MON' | 'TUE' | 'WED' | 'THU' | 'FRI' | 'SAT' | 'SUN';
  scheduledAt: string;
  pillar: PostPillar;
  format: PostFormat;
  colorMood?: ColorMood;
  imageProMaxStyle?: string;
  sourceMode?: 'ANTIGRAVITY' | 'GEMINI';
  referenceSource?: string;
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
  category: 'ESPORTS_KEY_VISUAL' | 'BRAND_IDENTITY' | 'MASCOT_ART' | 'MOCKUP_SHOWCASE' | 'COMMERCIAL_SOCIAL' | 'AI_GENERATED';
  url: string;
  sourcePath?: string;
  dominantMood?: ColorMood;
  createdAt: string;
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

export interface StudioSettings {
  geminiApiKey?: string;
  fbPageId?: string;
  fbPageAccessToken?: string;
  fbAppId?: string;
  fbAppSecret?: string;
  linkedinClientId?: string;
  linkedinClientSecret?: string;
  linkedinAccessToken?: string;
  linkedinPersonUrn?: string;
  linkedinProfileName?: string;
  linkedinTokenExpiresAt?: string;
  publicBaseUrl?: string;
  autoMode: 'MODE_1_APPROVE' | 'MODE_2_FULL_AUTO';
  autoPilotEnabled?: boolean;
  postsPerWeek: number;
  bilingual: boolean;
  consistency?: ConsistencyConfig;
}

export interface StudioState {
  settings: StudioSettings;
  posts: FacebookPost[];
  behanceProjects: BehanceProject[];
  assets: StudioAsset[];
  topics: TopicItem[];
  lastWeeklyGeneration?: string;
  lastKaizenReport?: KaizenReport;
  bossCommands?: BossCommand[];
  bossMemory?: string[];
}

const LOCAL_DB_FILE = path.join(DATA_DIR, 'studio.json');

function ensureDirs() {
  for (const dir of [DATA_DIR, GENERATED_DIR, UPLOADS_DIR]) {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }
}

let supabaseClient: SupabaseClient | null = null;
function getSupabase(): SupabaseClient | null {
  if (!ENV.SUPABASE_URL || !ENV.SUPABASE_SERVICE_KEY) return null;
  if (!supabaseClient) {
    supabaseClient = createClient(ENV.SUPABASE_URL, ENV.SUPABASE_SERVICE_KEY);
  }
  return supabaseClient;
}

function defaultState(): StudioState {
  return {
    settings: {
      geminiApiKey: ENV.GEMINI_API_KEY || '',
      fbPageId: ENV.FB_PAGE_ID || '',
      fbPageAccessToken: ENV.FB_PAGE_ACCESS_TOKEN || '',
      fbAppId: ENV.FB_APP_ID || '',
      fbAppSecret: ENV.FB_APP_SECRET || '',
      linkedinClientId: ENV.LINKEDIN_CLIENT_ID || '',
      linkedinClientSecret: ENV.LINKEDIN_CLIENT_SECRET || '',
      linkedinAccessToken: ENV.LINKEDIN_ACCESS_TOKEN || '',
      linkedinPersonUrn: ENV.LINKEDIN_PERSON_URN || '',
      publicBaseUrl: ENV.PUBLIC_BASE_URL,
      autoMode: 'MODE_2_FULL_AUTO',
      autoPilotEnabled: true,
      postsPerWeek: 7,
      bilingual: true,
      consistency: {
        locked: true,
        streakDay: 1,
        streakTarget: 90,
        postsPerDay: 1,
        primaryImageStyle: 'isometric',
        secondaryImageStyle: 'paper-layers',
        defaultVoiceOver: false,
        goalStrategy: 'VIEW_AND_BOOKING_ALTERNATING',
      },
    },
    posts: [],
    behanceProjects: INITIAL_BEHANCE_32,
    assets: [],
    topics: INITIAL_TOPIC_BANK,
    bossCommands: [],
    bossMemory: [
      'Tự động 100% không cần duyệt (Lịch A: T2/T4/T6/CN Video 3D Cute • T3/T5/T7 Carousel PNG+PDF).',
      'Facebook đăng 19:30 VN (Việt–Anh) • LinkedIn cá nhân đăng 08:30 sáng hôm sau (Anh–Việt).',
    ],
  };
}

export async function loadState(): Promise<StudioState> {
  ensureDirs();
  const sb = getSupabase();
  if (sb) {
    try {
      const { data, error } = await sb
        .from('studio_state')
        .select('payload')
        .eq('id', 'main')
        .single();
      if (!error && data?.payload) {
        const parsed = data.payload as StudioState;
        return mergeEnvDefaults(parsed);
      }
    } catch (e) {
      console.warn('[Storage] Supabase read fallback to local:', e);
    }
  }

  if (fs.existsSync(LOCAL_DB_FILE)) {
    try {
      const raw = fs.readFileSync(LOCAL_DB_FILE, 'utf-8');
      const parsed = JSON.parse(raw) as StudioState;
      return mergeEnvDefaults(parsed);
    } catch {
      // fall through
    }
  }

  const init = defaultState();
  await saveState(init);
  return init;
}

function mergeEnvDefaults(state: StudioState): StudioState {
  return {
    ...state,
    settings: {
      ...defaultState().settings,
      ...state.settings,
      geminiApiKey: state.settings?.geminiApiKey || ENV.GEMINI_API_KEY || '',
      fbPageId: state.settings?.fbPageId || ENV.FB_PAGE_ID || '',
      fbPageAccessToken: state.settings?.fbPageAccessToken || ENV.FB_PAGE_ACCESS_TOKEN || '',
      fbAppId: state.settings?.fbAppId || ENV.FB_APP_ID || '',
      fbAppSecret: state.settings?.fbAppSecret || ENV.FB_APP_SECRET || '',
      publicBaseUrl: state.settings?.publicBaseUrl || ENV.PUBLIC_BASE_URL,
    },
    behanceProjects:
      state.behanceProjects && state.behanceProjects.length > 0
        ? state.behanceProjects
        : INITIAL_BEHANCE_32,
    assets: Array.isArray(state.assets) ? state.assets : [],
    topics:
      Array.isArray(state.topics) && state.topics.length > 0
        ? state.topics
        : INITIAL_TOPIC_BANK,
  };
}

export async function saveState(state: StudioState): Promise<void> {
  ensureDirs();
  fs.writeFileSync(LOCAL_DB_FILE, JSON.stringify(state, null, 2), 'utf-8');

  const sb = getSupabase();
  if (sb) {
    try {
      await sb.from('studio_state').upsert({
        id: 'main',
        payload: state,
        updated_at: new Date().toISOString(),
      });
    } catch (e) {
      console.warn('[Storage] Supabase save warning:', e);
    }
  }
}

export async function saveAssetBuffer(
  relativeFileName: string,
  buffer: Buffer,
  contentType: string,
  publicBaseUrl?: string
): Promise<string> {
  ensureDirs();
  const safeName = relativeFileName.replace(/[^a-zA-Z0-9._/-]/g, '_');
  const fullPath = path.join(GENERATED_DIR, safeName);
  const parent = path.dirname(fullPath);
  if (!fs.existsSync(parent)) {
    fs.mkdirSync(parent, { recursive: true });
  }
  fs.writeFileSync(fullPath, buffer);

  const sb = getSupabase();
  if (sb) {
    try {
      const { error } = await sb.storage
        .from('veloce-assets')
        .upload(safeName, buffer, { contentType, upsert: true });
      if (!error) {
        const { data } = sb.storage.from('veloce-assets').getPublicUrl(safeName);
        if (data?.publicUrl) return data.publicUrl;
      }
    } catch (e) {
      console.warn('[Storage] Supabase storage upload fallback to local URL:', e);
    }
  }

  const base = (publicBaseUrl || ENV.PUBLIC_BASE_URL).replace(/\/$/, '');
  return `${base}/generated/${safeName}`;
}

export async function saveRenderedPng(
  relativeFileName: string,
  pngBuffer: Buffer,
  publicBaseUrl?: string
): Promise<string> {
  return saveAssetBuffer(relativeFileName, pngBuffer, 'image/png', publicBaseUrl);
}

export function isCloudStorageEnabled(): boolean {
  return Boolean(ENV.SUPABASE_URL && ENV.SUPABASE_SERVICE_KEY);
}
