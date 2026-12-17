import fs from 'fs';
import path from 'path';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { DATA_DIR, ENV, GENERATED_DIR, UPLOADS_DIR } from './config.js';
import { BehanceProject, INITIAL_BEHANCE_32 } from './seed/behance32.js';

export type PostPillar = 'PORTFOLIO_SPOTLIGHT' | 'DESIGN_INSIGHT' | 'BTS_BOOKING';
export type PostFormat = 'SINGLE_1080x1350' | 'CAROUSEL_1080x1350';
export type PostStatus = 'PENDING_REVIEW' | 'APPROVED' | 'PUBLISHED' | 'FAILED';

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
  weekLabel: string; // e.g. "2026-W51"
  daySlot: 'MON' | 'WED' | 'FRI';
  scheduledAt: string; // ISO string
  pillar: PostPillar;
  format: PostFormat;
  title: string;
  captionVN: string;
  captionEN: string;
  hashtags: string[];
  slides: PostSlide[];
  renderedImageUrls: string[];
  status: PostStatus;
  fbPostId?: string;
  errorMessage?: string;
  createdAt: string;
  updatedAt: string;
}

export interface StudioSettings {
  geminiApiKey?: string;
  fbPageId?: string;
  fbPageAccessToken?: string;
  fbAppId?: string;
  fbAppSecret?: string;
  publicBaseUrl?: string;
  autoMode: 'MODE_1_APPROVE' | 'MODE_2_FULL_AUTO';
  postsPerWeek: number;
  bilingual: boolean;
}

export interface StudioState {
  settings: StudioSettings;
  posts: FacebookPost[];
  behanceProjects: BehanceProject[];
  lastWeeklyGeneration?: string;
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
      publicBaseUrl: ENV.PUBLIC_BASE_URL,
      autoMode: 'MODE_1_APPROVE',
      postsPerWeek: 3,
      bilingual: true,
    },
    posts: [],
    behanceProjects: INITIAL_BEHANCE_32,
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

export async function saveRenderedPng(
  relativeFileName: string,
  pngBuffer: Buffer,
  publicBaseUrl?: string
): Promise<string> {
  ensureDirs();
  const safeName = relativeFileName.replace(/[^a-zA-Z0-9._/-]/g, '_');
  const fullPath = path.join(GENERATED_DIR, safeName);
  const parent = path.dirname(fullPath);
  if (!fs.existsSync(parent)) {
    fs.mkdirSync(parent, { recursive: true });
  }
  fs.writeFileSync(fullPath, pngBuffer);

  const sb = getSupabase();
  if (sb) {
    try {
      const { error } = await sb.storage
        .from('veloce-assets')
        .upload(safeName, pngBuffer, { contentType: 'image/png', upsert: true });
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

export function isCloudStorageEnabled(): boolean {
  return Boolean(ENV.SUPABASE_URL && ENV.SUPABASE_SERVICE_KEY);
}
