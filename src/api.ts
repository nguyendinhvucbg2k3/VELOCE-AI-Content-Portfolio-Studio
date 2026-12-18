import { BehanceProject, FacebookPost, StudioStateResponse } from './types';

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
  generateWeek: (payload?: { projectId?: string; topicHint?: string }) =>
    request<{ ok: boolean; posts: FacebookPost[] }>('/api/facebook/generate-week', {
      method: 'POST',
      body: JSON.stringify(payload || {}),
    }),
  updatePost: (id: string, payload: Partial<FacebookPost> & { rerender?: boolean }) =>
    request<{ ok: boolean; post: FacebookPost }>(`/api/facebook/posts/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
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
};
