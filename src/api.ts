import {
  BehanceProject,
  ColorMood,
  FacebookPost,
  SlideLayout,
  StudioAsset,
  StudioStateResponse,
  TopicItem,
} from './types';

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: options?.body instanceof FormData ? undefined : { 'Content-Type': 'application/json' },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error || `HTTP ${res.status}`);
  }
  return data;
}

export const api = {
  getState: () => request<StudioStateResponse>('/api/state'),
  saveSettings: (payload: Record<string, unknown>) =>
    request<{ ok: boolean }>('/api/settings', { method: 'POST', body: JSON.stringify(payload) }),
  testFacebook: () => request<{ ok: boolean; page?: any; error?: string }>('/api/facebook/test', { method: 'POST' }),
  exchangeFbToken: (payload: { appId: string; appSecret: string; shortToken: string }) =>
    request<{ ok: boolean; pages?: any[]; error?: string }>('/api/facebook/exchange-token', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  generateWeek: (payload?: { projectId?: string; topicHint?: string; withAiArt?: boolean }) =>
    request<{ ok: boolean; posts: FacebookPost[] }>('/api/facebook/generate-week', {
      method: 'POST',
      body: JSON.stringify(payload || {}),
    }),
  updatePost: (id: string, payload: Partial<FacebookPost> & { rerender?: boolean }) =>
    request<{ ok: boolean; post: FacebookPost }>(`/api/facebook/posts/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  updateSlideStyle: (
    postId: string,
    slideIdx: number,
    payload: { layout?: SlideLayout; colorMood?: ColorMood; customImageUrl?: string; secondaryImageUrl?: string }
  ) =>
    request<{ ok: boolean; post: FacebookPost }>(`/api/facebook/posts/${postId}/slides/${slideIdx}/style`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  generateSlideAiArt: (postId: string, slideIdx: number, prompt?: string) =>
    request<{ ok: boolean; post: FacebookPost; artUrl: string }>(
      `/api/facebook/posts/${postId}/slides/${slideIdx}/generate-art`,
      { method: 'POST', body: JSON.stringify({ prompt }) }
    ),
  aiRewritePost: (id: string, instruction: string) =>
    request<{ ok: boolean; post: FacebookPost }>(`/api/facebook/posts/${id}/ai-rewrite`, {
      method: 'POST',
      body: JSON.stringify({ instruction }),
    }),
  approvePost: (id: string) =>
    request<{ ok: boolean; post: FacebookPost }>(`/api/facebook/posts/${id}/approve`, { method: 'POST' }),
  publishPost: (id: string) =>
    request<{ ok: boolean; post: FacebookPost; error?: string }>(`/api/facebook/posts/${id}/publish`, {
      method: 'POST',
    }),
  deletePost: (id: string) => request<{ ok: boolean }>(`/api/facebook/posts/${id}`, { method: 'DELETE' }),
  uploadPostVideo: (id: string, file: File) => {
    const fd = new FormData();
    fd.append('video', file);
    return request<{ ok: boolean; post: FacebookPost }>(`/api/facebook/posts/${id}/upload-video`, {
      method: 'POST',
      body: fd,
    });
  },
  getFacebookInsights: () =>
    request<{ ok: boolean; page?: any; recentPosts?: any[]; error?: string }>('/api/facebook/insights'),
  replyFacebookComment: (commentId: string, message: string) =>
    request<{ ok: boolean; replyId?: string; error?: string }>(
      `/api/facebook/comments/${commentId}/reply`,
      { method: 'POST', body: JSON.stringify({ message }) }
    ),

  // Asset Library
  uploadLibraryAsset: (file: File, title: string, category: StudioAsset['category']) => {
    const fd = new FormData();
    fd.append('file', file);
    fd.append('title', title);
    fd.append('category', category);
    return request<{ ok: boolean; asset: StudioAsset }>('/api/assets/upload', {
      method: 'POST',
      body: fd,
    });
  },
  generateAiAsset: (prompt: string, title?: string) =>
    request<{ ok: boolean; asset: StudioAsset }>('/api/assets/generate-ai', {
      method: 'POST',
      body: JSON.stringify({ prompt, title }),
    }),
  deleteAsset: (id: string) => request<{ ok: boolean }>(`/api/assets/${id}`, { method: 'DELETE' }),

  // Topic Bank (5 Pillars)
  addTopic: (payload: Partial<TopicItem>) =>
    request<{ ok: boolean; topic: TopicItem }>('/api/topics', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  createPostFromTopic: (topicId: string) =>
    request<{ ok: boolean; post: FacebookPost }>(`/api/topics/${topicId}/create-post`, {
      method: 'POST',
    }),

  // Behance
  updateBehance: (id: string, payload: Partial<BehanceProject>) =>
    request<{ ok: boolean; project: BehanceProject }>(`/api/behance/projects/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  aiEnhanceBehance: (id: string) =>
    request<{ ok: boolean; project: BehanceProject }>(`/api/behance/projects/${id}/ai-enhance`, {
      method: 'POST',
    }),
  uploadBehanceAssets: (id: string, files: FileList) => {
    const fd = new FormData();
    Array.from(files).forEach((f) => fd.append('files', f));
    return request<{ ok: boolean; project: BehanceProject }>(`/api/behance/projects/${id}/upload`, {
      method: 'POST',
      body: fd,
    });
  },
  renderBehance: (id: string) =>
    request<{ ok: boolean; project: BehanceProject }>(`/api/behance/projects/${id}/render`, {
      method: 'POST',
    }),
  batchRenderTop6: () =>
    request<{ ok: boolean; count: number }>('/api/behance/batch-render-top6', { method: 'POST' }),

  // VELOCE Studio v4: 3D Cute Workflow, 30-day Buffer, Kaizen & image-pro-max
  saveConsistency: (payload: Record<string, unknown>) =>
    request<{ ok: boolean }>('/api/v4/consistency', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  generate30DayBuffer: (days = 30) =>
    request<{ ok: boolean; count: number; message: string }>('/api/v4/buffer/generate-30-days', {
      method: 'POST',
      body: JSON.stringify({ days }),
    }),
  runWeeklyKaizen: () =>
    request<{ ok: boolean; clonedCount: number; report: any }>('/api/v4/kaizen/run', {
      method: 'POST',
    }),
  togglePostVoiceOver: (id: string, hasVoiceOver: boolean) =>
    request<{ ok: boolean; post: FacebookPost }>(`/api/v4/posts/${id}/toggle-voiceover`, {
      method: 'POST',
      body: JSON.stringify({ hasVoiceOver }),
    }),
  renderPostImageProMax: (id: string, style: string, format = 'portrait') =>
    request<{ ok: boolean; post: FacebookPost; linkedinPdfUrl?: string; checkReports?: string[] }>(
      `/api/v4/posts/${id}/render-image-pro-max`,
      { method: 'POST', body: JSON.stringify({ style, format }) }
    ),

  // LinkedIn Personal Profile Official API
  startLinkedInOAuth: () =>
    request<{ ok: boolean; authUrl: string; redirectUri: string }>('/api/linkedin/oauth/start'),
  testLinkedIn: () =>
    request<{ ok: boolean; personUrn?: string; name?: string; error?: string }>('/api/linkedin/test', {
      method: 'POST',
    }),
  publishPostLinkedIn: (id: string) =>
    request<{ ok: boolean; post: FacebookPost; postUrn?: string; error?: string }>(
      `/api/linkedin/posts/${id}/publish`,
      { method: 'POST' }
    ),

  // Antigravity v5 Full-Auto Boss Command & Kill Switch
  sendBossCommand: (message: string) =>
    request<{ ok: boolean; command: any; bossMemory: string[] }>('/api/v5/command', {
      method: 'POST',
      body: JSON.stringify({ message }),
    }),
  toggleAutoPilot: (enabled: boolean) =>
    request<{ ok: boolean; autoPilotEnabled: boolean }>('/api/v5/autopilot', {
      method: 'POST',
      body: JSON.stringify({ enabled }),
    }),
  resetStudio: () =>
    request<{ ok: boolean; generatedCount: number; message: string }>('/api/v5/reset', {
      method: 'POST',
    }),
  resetBossMemory: () =>
    request<{ ok: boolean; bossMemory: string[]; message: string }>('/api/v5/memory/reset', {
      method: 'POST',
    }),
  deleteBossMemoryItem: (index: number) =>
    request<{ ok: boolean; bossMemory: string[] }>(`/api/v5/memory/${index}`, {
      method: 'DELETE',
    }),
};
