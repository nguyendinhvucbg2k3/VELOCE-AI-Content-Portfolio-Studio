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
    version: '3.0.0-art-first',
    service: 'veloce-ai-studio',
    cloudStorage: isCloudStorageEnabled(),
    timestamp: new Date().toISOString(),
  });
});

apiRouter.get('/state', async (_req, res) => {
  const state = await loadState();
  res.json({
    brand: VELOCE_BRAND,
    pillars: PILLAR_META,
    moods: MOOD_PALETTES,
    cloudStorage: isCloudStorageEnabled(),
    settings: {
      ...state.settings,
      hasGeminiKey: Boolean(state.settings.geminiApiKey),
      geminiApiKeyMasked: maskSecret(state.settings.geminiApiKey),
      hasFbToken: Boolean(state.settings.fbPageAccessToken),
      fbPageAccessTokenMasked: maskSecret(state.settings.fbPageAccessToken),
      geminiApiKey: undefined,
      fbPageAccessToken: undefined,
      fbAppSecret: undefined,
    },
    posts: state.posts,
    behanceProjects: state.behanceProjects,
    assets: state.assets,
    topics: state.topics,
    lastWeeklyGeneration: state.lastWeeklyGeneration,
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
    const nowMs = Date.now();
    const duePosts = state.posts.filter(
      (p) => p.status === 'APPROVED' && new Date(p.scheduledAt).getTime() <= nowMs + 15 * 60 * 1000
    );
    const results: any[] = [];
    for (const post of duePosts) {
      const r = await publishPostToFacebook(
        state.settings.fbPageId || '',
        state.settings.fbPageAccessToken || '',
        post
      );
      if (r.ok) {
        post.status = 'PUBLISHED';
        post.fbPostId = r.fbPostId;
        post.errorMessage = undefined;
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
