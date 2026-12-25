import express from 'express';
import fs from 'fs';
import path from 'path';
import multer from 'multer';
import archiver from 'archiver';
import { ENV, GENERATED_DIR, UPLOADS_DIR, VELOCE_BRAND } from '../config.js';
import { PILLAR_META } from '../seed/topicBank.js';
import {
  FacebookPost,
  isCloudStorageEnabled,
  loadState,
  saveAssetBuffer,
  saveState,
  StudioAsset,
} from '../storage.js';
import {
  createPostFromTopicItem,
  enhanceBehanceProjectWithAI,
  generateAndStoreAiArtwork,
  generateWeeklyFacebookPosts,
  rewritePostWithInstruction,
} from '../services/gemini.js';
import {
  MOOD_PALETTES,
  renderBehanceMasterPackage,
  renderFacebookSlide,
} from '../services/renderer.js';
import {
  exchangeLongLivedToken,
  getPageAnalyticsAndPosts,
  publishPostToFacebook,
  replyToFacebookComment,
  testFacebookConnection,
} from '../services/facebook.js';
import {
  generate30DayConsistentBuffer,
  getConsistencyConfig,
  runWeeklyKaizenCycle,
} from '../services/fiveAgents.js';
import {
  IMAGE_PRO_MAX_STYLES,
  ImageProMaxStyle,
  isImageProMaxAvailable,
  renderCarouselWithLinkedInPdf,
} from '../services/imageProMax.js';
import {
  buildLinkedInOAuthUrl,
  exchangeLinkedInAuthCode,
  publishPostToLinkedIn,
  testLinkedInConnection,
} from '../services/linkedin.js';
import {
  handleOneSentenceBossCommand,
  resetBossMemoryOnly,
  resetStudioToDayOne,
} from '../services/bossBrain.js';

export const apiRouter = express.Router();

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => {
      if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });
      cb(null, UPLOADS_DIR);
    },
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname) || '.png';
      cb(null, `asset_${Date.now()}_${Math.random().toString(36).slice(2, 7)}${ext}`);
    },
  }),
  limits: { fileSize: 15 * 1024 * 1024 },
});

const memoryUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 50 * 1024 * 1024 },
});

function maskSecret(val?: string): string {
  if (!val) return '';
  if (val.length <= 8) return '••••••••';
  return `${val.slice(0, 4)}••••${val.slice(-4)}`;
}

async function renderAllSlidesForPost(post: FacebookPost, publicBaseUrl?: string): Promise<string[]> {
  const urls: string[] = [];
  for (let i = 0; i < post.slides.length; i++) {
    const url = await renderFacebookSlide(
      post.id,
      i,
      post.slides.length,
      post.slides[i],
      publicBaseUrl,
      post.colorMood
    );
    urls.push(url);
  }
  return urls;
}

apiRouter.get('/health', (_req, res) => {
  res.json({
    ok: true,
    version: '4.0.0-cute-3d-pro-max',
    service: 'veloce-ai-studio',
    cloudStorage: isCloudStorageEnabled(),
    imageProMaxAvailable: isImageProMaxAvailable(),
    timestamp: new Date().toISOString(),
  });
});

apiRouter.get('/state', async (_req, res) => {
  const state = await loadState();
  res.json({
    brand: VELOCE_BRAND,
    pillars: PILLAR_META,
    moods: MOOD_PALETTES,
    imageProMaxStyles: IMAGE_PRO_MAX_STYLES,
    imageProMaxAvailable: isImageProMaxAvailable(),
    cloudStorage: isCloudStorageEnabled(),
    settings: {
      ...state.settings,
      autoPilotEnabled: state.settings.autoPilotEnabled !== false,
      consistency: getConsistencyConfig(state),
      hasGeminiKey: Boolean(state.settings.geminiApiKey),
      geminiApiKeyMasked: maskSecret(state.settings.geminiApiKey),
      hasFbToken: Boolean(state.settings.fbPageAccessToken),
      fbPageAccessTokenMasked: maskSecret(state.settings.fbPageAccessToken),
      hasLinkedinToken: Boolean(state.settings.linkedinAccessToken),
      linkedinTokenMasked: maskSecret(state.settings.linkedinAccessToken),
      geminiApiKey: undefined,
      fbPageAccessToken: undefined,
      fbAppSecret: undefined,
      linkedinAccessToken: undefined,
      linkedinClientSecret: undefined,
    },
    posts: state.posts,
    behanceProjects: state.behanceProjects,
    assets: state.assets,
    topics: state.topics,
    lastWeeklyGeneration: state.lastWeeklyGeneration,
    lastKaizenReport: state.lastKaizenReport,
    bossCommands: state.bossCommands || [],
    bossMemory: state.bossMemory || [],
  });
});

apiRouter.post('/settings', async (req, res) => {
  const state = await loadState();
  const body = req.body || {};
  if (typeof body.geminiApiKey === 'string' && body.geminiApiKey.trim()) {
    state.settings.geminiApiKey = body.geminiApiKey.trim();
  }
  if (typeof body.fbPageId === 'string') {
    state.settings.fbPageId = body.fbPageId.trim();
  }
  if (typeof body.fbPageAccessToken === 'string' && body.fbPageAccessToken.trim()) {
    state.settings.fbPageAccessToken = body.fbPageAccessToken.trim();
  }
  if (typeof body.fbAppId === 'string') {
    state.settings.fbAppId = body.fbAppId.trim();
  }
  if (typeof body.fbAppSecret === 'string' && body.fbAppSecret.trim()) {
    state.settings.fbAppSecret = body.fbAppSecret.trim();
  }
  if (typeof body.linkedinClientId === 'string') {
    state.settings.linkedinClientId = body.linkedinClientId.trim();
  }
  if (typeof body.linkedinClientSecret === 'string' && body.linkedinClientSecret.trim()) {
    state.settings.linkedinClientSecret = body.linkedinClientSecret.trim();
  }
  if (typeof body.linkedinAccessToken === 'string' && body.linkedinAccessToken.trim()) {
    state.settings.linkedinAccessToken = body.linkedinAccessToken.trim();
  }
  if (typeof body.linkedinPersonUrn === 'string') {
    state.settings.linkedinPersonUrn = body.linkedinPersonUrn.trim();
  }
  if (typeof body.publicBaseUrl === 'string' && body.publicBaseUrl.trim()) {
    state.settings.publicBaseUrl = body.publicBaseUrl.trim().replace(/\/$/, '');
  }
  if (body.autoMode === 'MODE_1_APPROVE' || body.autoMode === 'MODE_2_FULL_AUTO') {
    state.settings.autoMode = body.autoMode;
  }
  await saveState(state);
  res.json({ ok: true });
});

// ================= ASSET LIBRARY (KHO TÁC PHẨM VELOCE & AI ART) =================

apiRouter.post('/assets/upload', memoryUpload.single('file'), async (req, res) => {
  try {
    const state = await loadState();
    if (!req.file) return res.status(400).json({ ok: false, error: 'Thiếu file ảnh' });
    const ext = path.extname(req.file.originalname) || '.png';
    const fileName = `library/art_${Date.now()}_${Math.random().toString(36).slice(2, 6)}${ext}`;
    const url = await saveAssetBuffer(
      fileName,
      req.file.buffer,
      req.file.mimetype || 'image/png',
      state.settings.publicBaseUrl
    );
    const asset: StudioAsset = {
      id: `ast-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
      title: String(req.body?.title || req.file.originalname.replace(/\.[^.]+$/, '')),
      category: (req.body?.category as StudioAsset['category']) || 'ESPORTS_KEY_VISUAL',
      url,
      sourcePath: req.body?.sourcePath,
      dominantMood: req.body?.dominantMood,
      createdAt: new Date().toISOString(),
    };
    state.assets = [asset, ...state.assets];
    await saveState(state);
    res.json({ ok: true, asset });
  } catch (err: any) {
    res.status(500).json({ ok: false, error: err?.message || 'Upload asset failed' });
  }
});

apiRouter.post('/assets/generate-ai', async (req, res) => {
  try {
    const state = await loadState();
    const prompt = String(req.body?.prompt || '').trim();
    if (!prompt) return res.status(400).json({ ok: false, error: 'Vui lòng nhập mô tả ảnh nghệ thuật' });

    const url = await generateAndStoreAiArtwork(prompt, state.settings.publicBaseUrl);
    const asset: StudioAsset = {
      id: `ai-${Date.now().toString(36)}`,
      title: req.body?.title || `AI Art: ${prompt.slice(0, 42)}`,
      category: 'AI_GENERATED',
      url,
      createdAt: new Date().toISOString(),
    };
    state.assets = [asset, ...state.assets];
    await saveState(state);
    res.json({ ok: true, asset });
  } catch (err: any) {
    res.status(500).json({ ok: false, error: err?.message || 'AI image generation failed' });
  }
});

apiRouter.delete('/assets/:id', async (req, res) => {
  const state = await loadState();
  state.assets = state.assets.filter((a) => a.id !== req.params.id);
  await saveState(state);
  res.json({ ok: true });
});

// ================= CONTENT MATRIX & TOPIC BANK (5 TRỤ CỘT) =================

apiRouter.post('/topics', async (req, res) => {
  const state = await loadState();
  const body = req.body || {};
  const item = {
    id: `tp-${Date.now().toString(36)}`,
    pillar: body.pillar || 'P3_DESIGN_ENCYCLOPEDIA',
    titleVN: body.titleVN || 'Chủ đề thiết kế mới',
    titleEN: body.titleEN || 'New Design Topic',
    hookIdea: body.hookIdea || '',
    recommendedFormat: body.recommendedFormat || 'CAROUSEL_1080x1350',
    recommendedLayout: body.recommendedLayout || 'MAGAZINE_EDITORIAL',
    recommendedMood: body.recommendedMood || 'RISO_CREAM',
    referenceSource: body.referenceSource,
    status: 'READY' as const,
  };
  state.topics = [item, ...state.topics];
  await saveState(state);
  res.json({ ok: true, topic: item });
});

apiRouter.post('/topics/:id/create-post', async (req, res) => {
  try {
    const state = await loadState();
    const topic = state.topics.find((t) => t.id === req.params.id);
    if (!topic) return res.status(404).json({ ok: false, error: 'Topic not found' });

    const lastMood = state.posts[0]?.colorMood;
    const draft = await createPostFromTopicItem(
      state.settings.geminiApiKey || '',
      topic,
      state.assets,
      lastMood
    );

    // Auto-generate AI illustration if slide doesn't have an artwork yet
    for (const s of draft.slides) {
      if (!s.customImageUrl && s.artPrompt) {
        try {
          s.customImageUrl = await generateAndStoreAiArtwork(s.artPrompt, state.settings.publicBaseUrl);
        } catch {
          // Renderer has rich generative vector poster art fallback
        }
      }
    }

    const now = new Date().toISOString();
    const post: FacebookPost = {
      ...draft,
      renderedImageUrls: [],
      status: 'PENDING_REVIEW',
      createdAt: now,
      updatedAt: now,
    };
    post.renderedImageUrls = await renderAllSlidesForPost(post, state.settings.publicBaseUrl);
    topic.status = 'SCHEDULED';
    state.posts = [post, ...state.posts];
    await saveState(state);
    res.json({ ok: true, post });
  } catch (err: any) {
    res.status(500).json({ ok: false, error: err?.message || 'Create post from topic failed' });
  }
});

// ================= FACEBOOK STUDIO V3 =================

apiRouter.post('/facebook/test', async (_req, res) => {
  const state = await loadState();
  const result = await testFacebookConnection(
    state.settings.fbPageId || '',
    state.settings.fbPageAccessToken || ''
  );
  res.json(result);
});

apiRouter.post('/facebook/exchange-token', async (req, res) => {
  const state = await loadState();
  const appId = req.body?.appId || state.settings.fbAppId || '';
  const appSecret = req.body?.appSecret || state.settings.fbAppSecret || '';
  const shortToken = req.body?.shortToken || '';
  const result = await exchangeLongLivedToken(appId, appSecret, shortToken);
  res.json(result);
});

apiRouter.post('/facebook/generate-week', async (req, res) => {
  try {
    const state = await loadState();
    const { projectId, topicHint, withAiArt } = req.body || {};
    const featuredProject =
      state.behanceProjects.find((p) => p.id === projectId) ||
      state.behanceProjects.find((p) => p.recommendation === 'FEATURE_TOP6') ||
      state.behanceProjects[0];

    const lastMood = state.posts[0]?.colorMood;
    const generated = await generateWeeklyFacebookPosts(
      state.settings.geminiApiKey || '',
      featuredProject,
      topicHint,
      state.assets,
      lastMood
    );

    const now = new Date().toISOString();
    const createdPosts: FacebookPost[] = [];
    for (const draft of generated) {
      if (withAiArt !== false) {
        for (const s of draft.slides) {
          if (!s.customImageUrl && s.artPrompt) {
            try {
              s.customImageUrl = await generateAndStoreAiArtwork(s.artPrompt, state.settings.publicBaseUrl);
            } catch {
              // fallback to built-in generative poster vector art
            }
          }
        }
      }
      const post: FacebookPost = {
        ...draft,
        renderedImageUrls: [],
        status: state.settings.autoMode === 'MODE_2_FULL_AUTO' ? 'APPROVED' : 'PENDING_REVIEW',
        createdAt: now,
        updatedAt: now,
      };
      post.renderedImageUrls = await renderAllSlidesForPost(post, state.settings.publicBaseUrl);
      createdPosts.push(post);
    }

    state.posts = [...createdPosts, ...state.posts];
    state.lastWeeklyGeneration = now;
    await saveState(state);
    res.json({ ok: true, posts: createdPosts });
  } catch (err: any) {
    console.error('[API] generate-week error:', err);
    res.status(500).json({ ok: false, error: err?.message || 'Failed to generate weekly posts' });
  }
});

apiRouter.post('/facebook/posts/:id/slides/:slideIdx/generate-art', async (req, res) => {
  try {
    const state = await loadState();
    const post = state.posts.find((p) => p.id === req.params.id);
    if (!post) return res.status(404).json({ ok: false, error: 'Post not found' });
    const idx = Number(req.params.slideIdx);
    const slide = post.slides[idx];
    if (!slide) return res.status(404).json({ ok: false, error: 'Slide not found' });

    const prompt = String(req.body?.prompt || slide.artPrompt || slide.headlineEN || post.title);
    const artUrl = await generateAndStoreAiArtwork(prompt, state.settings.publicBaseUrl);
    slide.customImageUrl = artUrl;
    slide.artPrompt = prompt;
    if (!slide.layout || slide.layout === 'SWISS_POSTER_VISUAL') {
      slide.layout = idx === 0 ? 'MAGAZINE_EDITORIAL' : 'GALLERY_FULL_ART';
    }

    state.assets = [
      {
        id: `ai-${Date.now().toString(36)}`,
        title: `AI Illustration — ${post.title.slice(0, 32)}`,
        category: 'AI_GENERATED',
        url: artUrl,
        createdAt: new Date().toISOString(),
      },
      ...state.assets,
    ];

    post.renderedImageUrls = await renderAllSlidesForPost(post, state.settings.publicBaseUrl);
    post.updatedAt = new Date().toISOString();
    await saveState(state);
    res.json({ ok: true, post, artUrl });
  } catch (err: any) {
    res.status(500).json({ ok: false, error: err?.message || 'Generate slide art failed' });
  }
});

apiRouter.post('/facebook/posts/:id/slides/:slideIdx/style', async (req, res) => {
  try {
    const state = await loadState();
    const post = state.posts.find((p) => p.id === req.params.id);
    if (!post) return res.status(404).json({ ok: false, error: 'Post not found' });
    const idx = Number(req.params.slideIdx);
    const slide = post.slides[idx];
    if (!slide) return res.status(404).json({ ok: false, error: 'Slide not found' });

    const { layout, colorMood, customImageUrl, secondaryImageUrl } = req.body || {};
    if (layout) slide.layout = layout;
    if (colorMood) {
      slide.colorMood = colorMood;
      if (idx === 0) post.colorMood = colorMood;
    }
    if (customImageUrl !== undefined) slide.customImageUrl = customImageUrl;
    if (secondaryImageUrl !== undefined) slide.secondaryImageUrl = secondaryImageUrl;

    post.renderedImageUrls = await renderAllSlidesForPost(post, state.settings.publicBaseUrl);
    post.updatedAt = new Date().toISOString();
    await saveState(state);
    res.json({ ok: true, post });
  } catch (err: any) {
    res.status(500).json({ ok: false, error: err?.message || 'Update slide style failed' });
  }
});

apiRouter.patch('/facebook/posts/:id', async (req, res) => {
  const state = await loadState();
  const post = state.posts.find((p) => p.id === req.params.id);
  if (!post) return res.status(404).json({ ok: false, error: 'Post not found' });

  const body = req.body || {};
  if (typeof body.title === 'string') post.title = body.title;
  if (typeof body.captionVN === 'string') post.captionVN = body.captionVN;
  if (typeof body.captionEN === 'string') post.captionEN = body.captionEN;
  if (Array.isArray(body.hashtags)) post.hashtags = body.hashtags;
  if (typeof body.scheduledAt === 'string') post.scheduledAt = body.scheduledAt;
  if (Array.isArray(body.slides)) post.slides = body.slides;
  if (typeof body.status === 'string') post.status = body.status;
  if (typeof body.colorMood === 'string') post.colorMood = body.colorMood;

  if (body.rerender !== false) {
    post.renderedImageUrls = await renderAllSlidesForPost(post, state.settings.publicBaseUrl);
  }
  post.updatedAt = new Date().toISOString();
  await saveState(state);
  res.json({ ok: true, post });
});

apiRouter.post('/facebook/posts/:id/ai-rewrite', async (req, res) => {
  try {
    const state = await loadState();
    const post = state.posts.find((p) => p.id === req.params.id);
    if (!post) return res.status(404).json({ ok: false, error: 'Post not found' });

    const instruction = String(req.body?.instruction || '').trim();
    if (!instruction) return res.status(400).json({ ok: false, error: 'Instruction required' });

    const updated = await rewritePostWithInstruction(
      state.settings.geminiApiKey || '',
      post,
      instruction
    );
    Object.assign(post, updated);
    post.renderedImageUrls = await renderAllSlidesForPost(post, state.settings.publicBaseUrl);
    post.updatedAt = new Date().toISOString();
    await saveState(state);
    res.json({ ok: true, post });
  } catch (err: any) {
    res.status(500).json({ ok: false, error: err?.message || 'AI rewrite failed' });
  }
});

apiRouter.post('/facebook/posts/:id/approve', async (req, res) => {
  const state = await loadState();
  const post = state.posts.find((p) => p.id === req.params.id);
  if (!post) return res.status(404).json({ ok: false, error: 'Post not found' });
  post.status = 'APPROVED';
  post.updatedAt = new Date().toISOString();
  await saveState(state);
  res.json({ ok: true, post });
});

apiRouter.post('/facebook/posts/:id/publish', async (req, res) => {
  const state = await loadState();
  const post = state.posts.find((p) => p.id === req.params.id);
  if (!post) return res.status(404).json({ ok: false, error: 'Post not found' });

  const result = await publishPostToFacebook(
    state.settings.fbPageId || '',
    state.settings.fbPageAccessToken || '',
    post
  );
  if (result.ok) {
    post.status = 'PUBLISHED';
    post.fbPostId = result.fbPostId;
    post.errorMessage = undefined;
  } else {
    post.status = 'FAILED';
    post.errorMessage = result.error;
  }
  post.updatedAt = new Date().toISOString();
  await saveState(state);
  res.json({ ok: result.ok, post, error: result.error });
});

apiRouter.delete('/facebook/posts/:id', async (req, res) => {
  const state = await loadState();
  state.posts = state.posts.filter((p) => p.id !== req.params.id);
  await saveState(state);
  res.json({ ok: true });
});

apiRouter.post('/facebook/posts/:id/upload-video', memoryUpload.single('video'), async (req, res) => {
  try {
    const state = await loadState();
    const post = state.posts.find((p) => p.id === req.params.id);
    if (!post) return res.status(404).json({ ok: false, error: 'Post not found' });
    if (!req.file) return res.status(400).json({ ok: false, error: 'Chưa chọn file video MP4' });

    const ext = path.extname(req.file.originalname) || '.mp4';
    const videoUrl = await saveAssetBuffer(
      `videos/${post.id}_${Date.now()}${ext}`,
      req.file.buffer,
      req.file.mimetype || 'video/mp4',
      state.settings.publicBaseUrl
    );
    post.videoUrl = videoUrl;
    post.format = 'REEL_VIDEO_9x16';
    post.updatedAt = new Date().toISOString();
    await saveState(state);
    res.json({ ok: true, post });
  } catch (err: any) {
    res.status(500).json({ ok: false, error: err?.message || 'Upload video failed' });
  }
});

apiRouter.get('/facebook/insights', async (_req, res) => {
  const state = await loadState();
  const result = await getPageAnalyticsAndPosts(
    state.settings.fbPageId || '',
    state.settings.fbPageAccessToken || ''
  );
  res.json(result);
});

apiRouter.post('/facebook/comments/:commentId/reply', async (req, res) => {
  const state = await loadState();
  const message = String(req.body?.message || '').trim();
  const result = await replyToFacebookComment(
    req.params.commentId,
    message,
    state.settings.fbPageAccessToken || ''
  );
  res.json(result);
});

apiRouter.post('/antigravity/import-plan', async (req, res) => {
  try {
    const secret = req.headers['x-cron-secret'];
    if (secret && secret !== ENV.CRON_SECRET) {
      return res.status(401).json({ ok: false, error: 'Unauthorized secret' });
    }
    const state = await loadState();
    if (req.body?.replacePending) {
      state.posts = state.posts.filter((p) => p.status === 'PUBLISHED');
    }
    const incoming = Array.isArray(req.body?.posts) ? req.body.posts : [];
    if (incoming.length === 0) {
      return res.status(400).json({ ok: false, error: 'Payload phải có mảng posts[]' });
    }

    const now = new Date().toISOString();
    const created: FacebookPost[] = [];
    for (const item of incoming) {
      const post: FacebookPost = {
        id: item.id || `ag-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
        weekLabel: item.weekLabel || 'ANTIGRAVITY',
        daySlot: item.daySlot || 'MON',
        scheduledAt: item.scheduledAt || now,
        pillar: item.pillar || 'P4_WORLD_NEWS_AI',
        format: item.format || 'CAROUSEL_1080x1350',
        colorMood: item.colorMood,
        referenceSource: item.referenceSource,
        sourceMode: 'ANTIGRAVITY',
        title: item.title || 'Antigravity Curated Post',
        captionVN: item.captionVN || '',
        captionEN: item.captionEN || '',
        hashtags: Array.isArray(item.hashtags) ? item.hashtags : ['#VeloceDesign', '#2DGraphicDesign'],
        slides: Array.isArray(item.slides) ? item.slides : [],
        renderedImageUrls: [],
        videoUrl: item.videoUrl,
        reelScript: item.reelScript,
        status: item.autoApprove ? 'APPROVED' : 'PENDING_REVIEW',
        createdAt: now,
        updatedAt: now,
      };
      if (post.slides.length > 0) {
        post.renderedImageUrls = await renderAllSlidesForPost(post, state.settings.publicBaseUrl);
      }
      created.push(post);
    }

    state.posts = [...created, ...state.posts];
    state.lastWeeklyGeneration = now;
    await saveState(state);
    res.json({ ok: true, count: created.length, posts: created });
  } catch (err: any) {
    res.status(500).json({ ok: false, error: err?.message || 'Import plan failed' });
  }
});

// Cron endpoints for GitHub Actions
apiRouter.post('/cron/:action', async (req, res) => {
  const secret = req.headers['x-cron-secret'];
  if (secret !== ENV.CRON_SECRET) {
    return res.status(401).json({ ok: false, error: 'Unauthorized cron secret' });
  }
  const state = await loadState();
  if (req.params.action === 'generate-week') {
    const featuredProject =
      state.behanceProjects.find((p) => p.recommendation === 'FEATURE_TOP6') ||
      state.behanceProjects[0];
    const generated = await generateWeeklyFacebookPosts(
      state.settings.geminiApiKey || '',
      featuredProject,
      undefined,
      state.assets,
      state.posts[0]?.colorMood
    );
    const now = new Date().toISOString();
    const created: FacebookPost[] = [];
    for (const draft of generated) {
      const post: FacebookPost = {
        ...draft,
        renderedImageUrls: [],
        status: state.settings.autoMode === 'MODE_2_FULL_AUTO' ? 'APPROVED' : 'PENDING_REVIEW',
        createdAt: now,
        updatedAt: now,
      };
      post.renderedImageUrls = await renderAllSlidesForPost(post, state.settings.publicBaseUrl);
      created.push(post);
    }
    state.posts = [...created, ...state.posts];
    state.lastWeeklyGeneration = now;
    await saveState(state);
    return res.json({ ok: true, action: 'generate-week', count: created.length });
  }

  if (req.params.action === 'publish-due') {
    if (state.settings.autoPilotEnabled === false) {
      return res.json({ ok: true, action: 'publish-due', paused: true, processed: [] });
    }
    const nowMs = Date.now();
    const isFullAuto = state.settings.autoMode === 'MODE_2_FULL_AUTO';
    const duePosts = state.posts.filter((p) => {
      if (p.status === 'PUBLISHED') return false;
      if (!isFullAuto && p.status !== 'APPROVED') return false;
      // HARD MEDIA GUARD: NEVER publish text-only posts without rendered media!
      if (p.format === 'REEL_VIDEO_9x16') {
        if (!p.videoUrl || !p.videoUrl.startsWith('https://')) return false;
      } else {
        const hasPublicImages = (p.renderedImageUrls || []).some((u) => u.startsWith('https://'));
        if (!hasPublicImages) return false;
      }
      return new Date(p.scheduledAt).getTime() <= nowMs + 15 * 60 * 1000;
    });
    const results: any[] = [];
    for (const post of duePosts.slice(0, 2)) {
      const r = await publishPostToFacebook(
        state.settings.fbPageId || '',
        state.settings.fbPageAccessToken || '',
        post
      );
      if (r.ok) {
        post.status = 'PUBLISHED';
        post.fbPostId = r.fbPostId;
        post.errorMessage = undefined;
        if (state.settings.consistency) {
          state.settings.consistency.streakDay = Math.min(
            state.settings.consistency.streakTarget || 90,
            (state.settings.consistency.streakDay || 1) + 1
          );
        }
      } else {
        post.status = 'FAILED';
        post.errorMessage = r.error;
      }
      post.updatedAt = new Date().toISOString();
      results.push({ id: post.id, ok: r.ok, error: r.error });
    }
    await saveState(state);
    return res.json({ ok: true, action: 'publish-due', processed: results });
  }

  return res.status(400).json({ ok: false, error: 'Unknown cron action' });
});

// ================= BEHANCE 32-PROJECT STUDIO =================

apiRouter.patch('/behance/projects/:id', async (req, res) => {
  const state = await loadState();
  const proj = state.behanceProjects.find((p) => p.id === req.params.id);
  if (!proj) return res.status(404).json({ ok: false, error: 'Project not found' });

  const allowed = [
    'standardizedTitleEN',
    'standardizedTitleVN',
    'client',
    'year',
    'category',
    'recommendedOrder',
    'recommendation',
    'briefVN',
    'briefEN',
    'conceptVN',
    'conceptEN',
    'palette',
    'tools',
    'tags',
    'status',
  ] as const;

  for (const key of allowed) {
    if (req.body?.[key] !== undefined) {
      (proj as any)[key] = req.body[key];
    }
  }
  await saveState(state);
  res.json({ ok: true, project: proj });
});

apiRouter.post('/behance/projects/:id/ai-enhance', async (req, res) => {
  try {
    const state = await loadState();
    const proj = state.behanceProjects.find((p) => p.id === req.params.id);
    if (!proj) return res.status(404).json({ ok: false, error: 'Project not found' });

    const enhanced = await enhanceBehanceProjectWithAI(state.settings.geminiApiKey || '', proj);
    Object.assign(proj, enhanced);
    await saveState(state);
    res.json({ ok: true, project: proj });
  } catch (err: any) {
    res.status(500).json({ ok: false, error: err?.message || 'AI enhance failed' });
  }
});

apiRouter.post('/behance/projects/:id/upload', upload.array('files', 6), async (req, res) => {
  const state = await loadState();
  const proj = state.behanceProjects.find((p) => p.id === req.params.id);
  if (!proj) return res.status(404).json({ ok: false, error: 'Project not found' });

  const files = (req.files as Express.Multer.File[]) || [];
  const base = (state.settings.publicBaseUrl || ENV.PUBLIC_BASE_URL).replace(/\/$/, '');
  const newUrls = files.map((f) => `${base}/uploads/${f.filename}`);
  proj.uploadedAssets = [...proj.uploadedAssets, ...newUrls];
  await saveState(state);
  res.json({ ok: true, project: proj });
});

apiRouter.post('/behance/projects/:id/render', async (req, res) => {
  try {
    const state = await loadState();
    const proj = state.behanceProjects.find((p) => p.id === req.params.id);
    if (!proj) return res.status(404).json({ ok: false, error: 'Project not found' });

    proj.renderedModules = await renderBehanceMasterPackage(proj, state.settings.publicBaseUrl);
    proj.status = 'REDESIGNED';
    await saveState(state);
    res.json({ ok: true, project: proj });
  } catch (err: any) {
    console.error('[Behance Render] Error:', err);
    res.status(500).json({ ok: false, error: err?.message || 'Behance render failed' });
  }
});

apiRouter.post('/behance/batch-render-top6', async (_req, res) => {
  try {
    const state = await loadState();
    const top6 = state.behanceProjects.filter((p) => p.recommendation === 'FEATURE_TOP6');
    for (const proj of top6) {
      proj.renderedModules = await renderBehanceMasterPackage(proj, state.settings.publicBaseUrl);
      proj.status = 'REDESIGNED';
    }
    await saveState(state);
    res.json({ ok: true, count: top6.length, projects: top6 });
  } catch (err: any) {
    res.status(500).json({ ok: false, error: err?.message || 'Batch render failed' });
  }
});

apiRouter.get('/behance/projects/:id/export-zip', async (req, res) => {
  const state = await loadState();
  const proj = state.behanceProjects.find((p) => p.id === req.params.id);
  if (!proj) return res.status(404).json({ ok: false, error: 'Project not found' });

  if (!proj.renderedModules || proj.renderedModules.length === 0) {
    proj.renderedModules = await renderBehanceMasterPackage(proj, state.settings.publicBaseUrl);
    proj.status = 'REDESIGNED';
    await saveState(state);
  }

  const safeId = proj.id.replace(/[^a-zA-Z0-9_-]/g, '');
  const projDir = path.join(GENERATED_DIR, 'behance', safeId);

  res.setHeader('Content-Type', 'application/zip');
  res.setHeader('Content-Disposition', `attachment; filename="VELOCE_${safeId}_Behance_Package.zip"`);

  const archive = archiver('zip', { zlib: { level: 9 } });
  archive.pipe(res);

  if (fs.existsSync(projDir)) {
    archive.directory(projDir, false);
  }

  const seoMd = `# ${proj.code} — ${proj.standardizedTitleEN}
## Tiếng Việt: ${proj.standardizedTitleVN}

### 1. Project Title
\`${proj.standardizedTitleEN}\`

### 2. Project Description (Song ngữ VN – EN)
[VI] ${proj.briefVN}
${proj.conceptVN}

[EN] ${proj.briefEN}
${proj.conceptEN}

—
Designed by **${VELOCE_BRAND.fullName}** (${VELOCE_BRAND.roleEN})
Contact: ${VELOCE_BRAND.email} | Facebook: ${VELOCE_BRAND.facebookUrl}

### 3. Tools Used
${proj.tools.join(', ')}

### 4. SEO Tags
${proj.tags.join(', ')}
`;

  archive.append(seoMd, { name: 'Behance_SEO_Bilingual.md' });
  await archive.finalize();
});

// ================= VELOCE STUDIO v4: 3D CUTE WORKFLOW, 30-DAY BUFFER, KAIZEN & IMAGE-PRO-MAX =================

apiRouter.post('/v4/consistency', async (req, res) => {
  try {
    const state = await loadState();
    const cur = getConsistencyConfig(state);
    const body = req.body || {};
    state.settings.consistency = {
      ...cur,
      locked: typeof body.locked === 'boolean' ? body.locked : cur.locked,
      streakDay: typeof body.streakDay === 'number' ? Math.max(1, Math.min(90, body.streakDay)) : cur.streakDay,
      streakTarget: typeof body.streakTarget === 'number' ? body.streakTarget : cur.streakTarget,
      postsPerDay: typeof body.postsPerDay === 'number' ? body.postsPerDay : cur.postsPerDay,
      primaryImageStyle: typeof body.primaryImageStyle === 'string' ? body.primaryImageStyle : cur.primaryImageStyle,
      secondaryImageStyle: typeof body.secondaryImageStyle === 'string' ? body.secondaryImageStyle : cur.secondaryImageStyle,
      defaultVoiceOver: typeof body.defaultVoiceOver === 'boolean' ? body.defaultVoiceOver : cur.defaultVoiceOver,
    };
    await saveState(state);
    res.json({ ok: true, consistency: state.settings.consistency });
  } catch (err: any) {
    res.status(500).json({ ok: false, error: err?.message || 'Failed to update consistency settings' });
  }
});

apiRouter.post('/v4/buffer/generate-30-days', async (req, res) => {
  try {
    const state = await loadState();
    const days = Math.min(30, Math.max(1, Number(req.body?.days || 30)));
    const newPosts = generate30DayConsistentBuffer(state, days);
    state.posts = [...newPosts, ...state.posts];
    state.lastWeeklyGeneration = new Date().toISOString();
    await saveState(state);
    res.json({
      ok: true,
      count: newPosts.length,
      message: `5 AI Agents đã tạo kho dự trữ ${newPosts.length} ngày nội dung nhất quán (xen kẽ View/Brand & Booking 2D).`,
    });
  } catch (err: any) {
    res.status(500).json({ ok: false, error: err?.message || 'Generate 30-day buffer failed' });
  }
});

apiRouter.post('/v4/kaizen/run', async (_req, res) => {
  try {
    const state = await loadState();
    const { report, clonedPosts } = await runWeeklyKaizenCycle(state);
    state.lastKaizenReport = report;
    state.posts = [...clonedPosts, ...state.posts];
    await saveState(state);
    res.json({ ok: true, report, clonedCount: clonedPosts.length });
  } catch (err: any) {
    res.status(500).json({ ok: false, error: err?.message || 'Kaizen cycle failed' });
  }
});

apiRouter.post('/v4/posts/:id/toggle-voiceover', async (req, res) => {
  try {
    const state = await loadState();
    const post = state.posts.find((p) => p.id === req.params.id);
    if (!post) return res.status(404).json({ ok: false, error: 'Post not found' });
    if (!post.video3D) {
      return res.status(400).json({ ok: false, error: 'Bài này không phải tập Video 3D.' });
    }
    post.video3D.hasVoiceOver =
      typeof req.body?.hasVoiceOver === 'boolean'
        ? req.body.hasVoiceOver
        : !post.video3D.hasVoiceOver;
    if (typeof req.body?.voiceoverText === 'string') {
      post.video3D.voiceoverText = req.body.voiceoverText;
    }
    post.updatedAt = new Date().toISOString();
    await saveState(state);
    res.json({ ok: true, post });
  } catch (err: any) {
    res.status(500).json({ ok: false, error: err?.message || 'Toggle voiceover failed' });
  }
});

apiRouter.post('/v4/posts/:id/render-image-pro-max', async (req, res) => {
  try {
    const state = await loadState();
    const post = state.posts.find((p) => p.id === req.params.id);
    if (!post) return res.status(404).json({ ok: false, error: 'Post not found' });

    const cfg = getConsistencyConfig(state);
    const requestedStyle = (req.body?.style || post.imageProMaxStyle || cfg.primaryImageStyle) as ImageProMaxStyle;
    const format = (req.body?.format || 'portrait') as 'portrait' | 'square' | 'story' | 'wide';

    const result = await renderCarouselWithLinkedInPdf({
      postId: post.id,
      slides: post.slides,
      style: requestedStyle,
      format,
      publicBaseUrl: state.settings.publicBaseUrl,
    });

    if (result.ok && result.renderedImageUrls.length > 0) {
      post.renderedImageUrls = result.renderedImageUrls;
      if (result.linkedinPdfUrl) post.linkedinPdfUrl = result.linkedinPdfUrl;
      post.imageProMaxStyle = requestedStyle;
      post.updatedAt = new Date().toISOString();
      await saveState(state);
      return res.json({
        ok: true,
        post,
        linkedinPdfUrl: result.linkedinPdfUrl,
        checkReports: result.checkReports,
      });
    }

    // Graceful fallback on Render Free (no Chrome)
    const fallbackUrls = await renderAllSlidesForPost(post, state.settings.publicBaseUrl);
    post.imageProMaxStyle = requestedStyle;
    post.renderedImageUrls = fallbackUrls;
    post.updatedAt = new Date().toISOString();
    await saveState(state);
    res.json({
      ok: true,
      post,
      checkReports: [`Fallback SVG renderer (${result.error || 'Chrome unavailable on Render Free'})`],
    });
  } catch (err: any) {
    res.status(500).json({ ok: false, error: err?.message || 'image-pro-max render failed' });
  }
});

// Hybrid Cloud 0đ Worker API (called by GitHub Actions 7GB RAM runner)
apiRouter.get('/v4/worker/next-video-job', async (req, res) => {
  const secret = req.headers['x-cron-secret'] || req.query.secret;
  if (secret !== ENV.CRON_SECRET) {
    return res.status(401).json({ ok: false, error: 'Unauthorized worker secret' });
  }
  const state = await loadState();
  const cfg = getConsistencyConfig(state);
  const warehouseCount = state.posts.filter((p) => p.status !== 'PUBLISHED').length;

  const job = state.posts.find(
    (p) =>
      p.format === 'REEL_VIDEO_9x16' &&
      !p.videoUrl &&
      (p.status === 'APPROVED' || p.status === 'PENDING_REVIEW') &&
      p.video3D
  );

  if (!job || !job.video3D) {
    return res.json({ ok: true, hasJob: false });
  }

  res.json({
    ok: true,
    hasJob: true,
    postId: job.id,
    title: job.title,
    imageProMaxStyle: job.imageProMaxStyle || cfg.primaryImageStyle,
    slide: job.slides[0] || null,
    episodeProps: {
      ...job.video3D,
      streakTarget: cfg.streakTarget,
      warehouseCount,
      agents: [
        { id: 'kaizen', name: 'Kaizen', color: '#FFD166', statusText: 'đang đọc số liệu & comment...', doneText: 'chốt bài nhân bản x3', totalSteps: 5 },
        { id: 'edit', name: 'Edit', color: '#C084FC', statusText: 'đang dựng 3D & ảnh pro max...', doneText: 'xuất video 1080p xong', totalSteps: 5, sleepyAtFrame: 175 },
        { id: 'hook', name: 'Hook', color: '#FF8FAB', statusText: 'đang viết câu mở 3 giây...', doneText: 'chốt hook siêu cuốn', totalSteps: 3 },
        { id: 'script', name: 'Kịch bản', color: '#5EEAD4', statusText: 'đang viết flow nhất quán...', doneText: 'xong kịch bản & caption', totalSteps: 2 },
        { id: 'topic', name: 'Chủ đề', color: '#38BDF8', statusText: 'đang lọc kho 30 ngày...', doneText: 'chốt chủ đề tập mới', totalSteps: 2 },
      ],
    },
  });
});

apiRouter.post('/v4/worker/complete-video-job', async (req, res) => {
  const secret = req.headers['x-cron-secret'] || req.query.secret;
  if (secret !== ENV.CRON_SECRET) {
    return res.status(401).json({ ok: false, error: 'Unauthorized worker secret' });
  }
  const { postId, videoUrl, thumbnailUrl } = req.body || {};
  if (!postId || !videoUrl) {
    return res.status(400).json({ ok: false, error: 'Thiếu postId hoặc videoUrl' });
  }
  const state = await loadState();
  const post = state.posts.find((p) => p.id === postId);
  if (!post) return res.status(404).json({ ok: false, error: 'Post not found' });

  post.videoUrl = videoUrl;
  if (thumbnailUrl) {
    post.renderedImageUrls = [thumbnailUrl, ...post.renderedImageUrls.filter((u) => u !== thumbnailUrl)];
  }
  post.updatedAt = new Date().toISOString();
  await saveState(state);
  res.json({ ok: true, postId: post.id, videoUrl: post.videoUrl });
});

// Hybrid Cloud 0đ Worker API for image-pro-max Carousels + LinkedIn Swipe PDF
apiRouter.get('/v4/worker/next-carousel-job', async (req, res) => {
  const secret = req.headers['x-cron-secret'] || req.query.secret;
  if (secret !== ENV.CRON_SECRET) {
    return res.status(401).json({ ok: false, error: 'Unauthorized worker secret' });
  }
  const state = await loadState();
  const cfg = getConsistencyConfig(state);
  const job = state.posts.find(
    (p) =>
      p.format !== 'REEL_VIDEO_9x16' &&
      (!p.linkedinPdfUrl || p.renderedImageUrls.length === 0) &&
      (p.status === 'APPROVED' || p.status === 'PENDING_REVIEW') &&
      p.slides.length > 0
  );
  if (!job) {
    return res.json({ ok: true, hasJob: false });
  }
  res.json({
    ok: true,
    hasJob: true,
    postId: job.id,
    title: job.title,
    style: job.imageProMaxStyle || cfg.primaryImageStyle,
    slides: job.slides,
  });
});

apiRouter.post('/v4/worker/complete-carousel-job', async (req, res) => {
  const secret = req.headers['x-cron-secret'] || req.query.secret;
  if (secret !== ENV.CRON_SECRET) {
    return res.status(401).json({ ok: false, error: 'Unauthorized worker secret' });
  }
  const { postId, renderedImageUrls, linkedinPdfUrl } = req.body || {};
  if (!postId) return res.status(400).json({ ok: false, error: 'Thiếu postId' });
  const state = await loadState();
  const post = state.posts.find((p) => p.id === postId);
  if (!post) return res.status(404).json({ ok: false, error: 'Post not found' });

  if (Array.isArray(renderedImageUrls) && renderedImageUrls.length > 0) {
    post.renderedImageUrls = renderedImageUrls;
  }
  if (typeof linkedinPdfUrl === 'string' && linkedinPdfUrl) {
    post.linkedinPdfUrl = linkedinPdfUrl;
  }
  post.updatedAt = new Date().toISOString();
  await saveState(state);
  res.json({ ok: true, postId: post.id, linkedinPdfUrl: post.linkedinPdfUrl });
});

// ================= LINKEDIN PERSONAL PROFILE OFFICIAL API (OAUTH + PUBLISH + CRON) =================

apiRouter.get('/linkedin/oauth/start', async (req, res) => {
  const state = await loadState();
  const clientId = state.settings.linkedinClientId || ENV.LINKEDIN_CLIENT_ID;
  const baseUrl = (state.settings.publicBaseUrl || ENV.PUBLIC_BASE_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
  if (!clientId) {
    return res.status(400).json({ ok: false, error: 'Chưa cấu hình LinkedIn Client ID trong tab Cài đặt.' });
  }
  const redirectUri = `${baseUrl}/api/linkedin/oauth/callback`;
  const authUrl = buildLinkedInOAuthUrl(clientId, redirectUri, `veloce_${Date.now()}`);
  res.json({ ok: true, authUrl, redirectUri });
});

apiRouter.get('/linkedin/oauth/callback', async (req, res) => {
  const code = String(req.query.code || '');
  const oauthError = String(req.query.error_description || req.query.error || '');
  if (oauthError) {
    return res.status(400).send(`<h3>LinkedIn OAuth lỗi:</h3><p>${oauthError}</p><a href="/">Quay lại VELOCE Studio</a>`);
  }
  if (!code) {
    return res.status(400).send('<h3>Thiếu mã code OAuth từ LinkedIn.</h3><a href="/">Quay lại VELOCE Studio</a>');
  }

  const state = await loadState();
  const clientId = state.settings.linkedinClientId || ENV.LINKEDIN_CLIENT_ID;
  const clientSecret = state.settings.linkedinClientSecret || ENV.LINKEDIN_CLIENT_SECRET;
  const baseUrl = (state.settings.publicBaseUrl || ENV.PUBLIC_BASE_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
  const redirectUri = `${baseUrl}/api/linkedin/oauth/callback`;

  const exchanged = await exchangeLinkedInAuthCode(clientId, clientSecret, code, redirectUri);
  if (!exchanged.ok || !exchanged.accessToken) {
    return res.status(400).send(`<h3>Đổi LinkedIn Token thất bại:</h3><p>${exchanged.error}</p><a href="/">Quay lại VELOCE Studio</a>`);
  }

  state.settings.linkedinAccessToken = exchanged.accessToken;
  state.settings.linkedinPersonUrn = exchanged.personUrn;
  state.settings.linkedinProfileName = exchanged.profileName;
  state.settings.linkedinTokenExpiresAt = exchanged.expiresAt;
  await saveState(state);

  res.redirect('/?linkedin=connected');
});

apiRouter.post('/linkedin/test', async (_req, res) => {
  const state = await loadState();
  const token = state.settings.linkedinAccessToken || ENV.LINKEDIN_ACCESS_TOKEN;
  const result = await testLinkedInConnection(token);
  if (result.ok && result.personUrn) {
    state.settings.linkedinPersonUrn = result.personUrn;
    state.settings.linkedinProfileName = result.name;
    await saveState(state);
  }
  res.json(result);
});

apiRouter.post('/linkedin/posts/:id/publish', async (req, res) => {
  try {
    const state = await loadState();
    const post = state.posts.find((p) => p.id === req.params.id);
    if (!post) return res.status(404).json({ ok: false, error: 'Post not found' });

    const token = state.settings.linkedinAccessToken || ENV.LINKEDIN_ACCESS_TOKEN;
    const personUrn = state.settings.linkedinPersonUrn || ENV.LINKEDIN_PERSON_URN;
    const result = await publishPostToLinkedIn(token, personUrn, post);

    if (result.ok) {
      post.linkedinStatus = 'PUBLISHED';
      post.linkedinPostUrn = result.postUrn;
      post.linkedinErrorMessage = undefined;
    } else {
      post.linkedinStatus = 'FAILED';
      post.linkedinErrorMessage = result.error;
    }
    post.updatedAt = new Date().toISOString();
    await saveState(state);
    res.json({ ok: result.ok, post, postUrn: result.postUrn, error: result.error });
  } catch (err: any) {
    res.status(500).json({ ok: false, error: err?.message || 'LinkedIn publish failed' });
  }
});

apiRouter.post('/cron/publish-linkedin-due', async (req, res) => {
  const secret = req.headers['x-cron-secret'] || req.query.secret;
  if (secret !== ENV.CRON_SECRET) {
    return res.status(401).json({ ok: false, error: 'Unauthorized cron secret' });
  }
  const state = await loadState();
  if (state.settings.autoPilotEnabled === false) {
    return res.json({ ok: true, paused: true, publishedCount: 0, message: 'Auto-Pilot đang tạm dừng khẩn cấp.' });
  }
  const token = state.settings.linkedinAccessToken || ENV.LINKEDIN_ACCESS_TOKEN;
  const personUrn = state.settings.linkedinPersonUrn || ENV.LINKEDIN_PERSON_URN;
  if (!token || !personUrn) {
    return res.json({ ok: false, error: 'Chưa kết nối LinkedIn Access Token / Person URN.' });
  }

  const nowMs = Date.now();
  const isFullAuto = state.settings.autoMode === 'MODE_2_FULL_AUTO';
  const due = state.posts.filter((p) => {
    const liStatus = p.linkedinStatus || p.status;
    if (!isFullAuto && liStatus !== 'APPROVED') return false;
    if (liStatus === 'PUBLISHED' || p.linkedinPostUrn) return false;
    // HARD MEDIA GUARD: NEVER publish text-only on LinkedIn!
    if (p.format === 'REEL_VIDEO_9x16') {
      if (!p.videoUrl || !p.videoUrl.startsWith('https://')) return false;
    } else {
      const hasPdf = Boolean(p.linkedinPdfUrl && p.linkedinPdfUrl.startsWith('https://'));
      const hasImgs = (p.renderedImageUrls || []).some((u) => u.startsWith('https://'));
      if (!hasPdf && !hasImgs) return false;
    }
    const schedMs = new Date(p.linkedinScheduledAt || p.scheduledAt).getTime();
    return Number.isFinite(schedMs) && schedMs <= nowMs + 15 * 60 * 1000;
  });

  const results: { postId: string; ok: boolean; postUrn?: string; error?: string }[] = [];
  for (const post of due.slice(0, 2)) {
    const r = await publishPostToLinkedIn(token, personUrn, post);
    if (r.ok) {
      post.linkedinStatus = 'PUBLISHED';
      post.linkedinPostUrn = r.postUrn;
      post.linkedinErrorMessage = undefined;
    } else {
      post.linkedinStatus = 'FAILED';
      post.linkedinErrorMessage = r.error;
    }
    post.updatedAt = new Date().toISOString();
    results.push({ postId: post.id, ...r });
  }

  await saveState(state);
  res.json({ ok: true, publishedCount: results.filter((r) => r.ok).length, results });
});

// ================= VELOCE × ANTIGRAVITY v5: FULL-AUTO 1-SENTENCE BOSS COMMANDS & KILL SWITCH =================

apiRouter.post('/v5/command', async (req, res) => {
  try {
    const message = String(req.body?.message || '').trim();
    if (!message) {
      return res.status(400).json({ ok: false, error: 'Vui lòng nhập 1 câu chỉ đạo cho Sếp Antigravity.' });
    }
    const state = await loadState();
    const { command } = await handleOneSentenceBossCommand(state, message);
    await saveState(state);
    res.json({ ok: true, command, bossMemory: state.bossMemory || [] });
  } catch (err: any) {
    res.status(500).json({ ok: false, error: err?.message || 'Command processing failed' });
  }
});

apiRouter.post('/v5/autopilot', async (req, res) => {
  try {
    const state = await loadState();
    const enabled =
      typeof req.body?.enabled === 'boolean'
        ? req.body.enabled
        : state.settings.autoPilotEnabled === false;
    state.settings.autoPilotEnabled = enabled;
    if (enabled) {
      state.settings.autoMode = 'MODE_2_FULL_AUTO';
      state.posts.forEach((p) => {
        if (p.status === 'PENDING_REVIEW') p.status = 'APPROVED';
        if (p.linkedinStatus === 'PENDING_REVIEW') p.linkedinStatus = 'APPROVED';
      });
    }
    await saveState(state);
    res.json({ ok: true, autoPilotEnabled: enabled });
  } catch (err: any) {
    res.status(500).json({ ok: false, error: err?.message || 'Failed to toggle Auto-Pilot' });
  }
});

apiRouter.get('/v5/boss-commands', async (req, res) => {
  const secret = req.headers['x-cron-secret'] || req.query.secret;
  if (secret !== ENV.CRON_SECRET) {
    return res.status(401).json({ ok: false, error: 'Unauthorized secret' });
  }
  const state = await loadState();
  res.json({
    ok: true,
    autoPilotEnabled: state.settings.autoPilotEnabled !== false,
    bossMemory: state.bossMemory || [],
    pendingCommands: (state.bossCommands || []).filter((c) => !c.deepProcessed),
    recentCommands: (state.bossCommands || []).slice(0, 10),
  });
});

apiRouter.post('/v5/reset', async (_req, res) => {
  try {
    const state = await loadState();
    const { generatedCount } = resetStudioToDayOne(state);
    await saveState(state);
    res.json({
      ok: true,
      generatedCount,
      message: `Đã reset toàn bộ Studio về Ngày 01/90 (giữ nguyên kết nối FB/LinkedIn/Gemini) và khởi tạo mới ${generatedCount} tập Full-Auto!`,
    });
  } catch (err: any) {
    res.status(500).json({ ok: false, error: err?.message || 'Reset studio failed' });
  }
});

apiRouter.post('/v5/memory/reset', async (_req, res) => {
  try {
    const state = await loadState();
    resetBossMemoryOnly(state);
    await saveState(state);
    res.json({
      ok: true,
      bossMemory: state.bossMemory || [],
      message: 'Đã xoá sạch và khởi động lại Bộ nhớ Chỉ đạo mặc định v5!',
    });
  } catch (err: any) {
    res.status(500).json({ ok: false, error: err?.message || 'Reset memory failed' });
  }
});

apiRouter.delete('/v5/memory/:index', async (req, res) => {
  try {
    const idx = Number(req.params.index);
    const state = await loadState();
    if (Array.isArray(state.bossMemory) && idx >= 0 && idx < state.bossMemory.length) {
      state.bossMemory.splice(idx, 1);
      await saveState(state);
    }
    res.json({ ok: true, bossMemory: state.bossMemory || [] });
  } catch (err: any) {
    res.status(500).json({ ok: false, error: err?.message || 'Delete memory item failed' });
  }
});

