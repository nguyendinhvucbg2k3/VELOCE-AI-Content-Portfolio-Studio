import { FacebookPost } from '../storage.js';

const GRAPH_BASE = 'https://graph.facebook.com/v21.0';

export async function testFacebookConnection(pageId: string, accessToken: string) {
  if (!pageId || !accessToken) {
    return { ok: false, error: 'Thiếu FB_PAGE_ID hoặc FB_PAGE_ACCESS_TOKEN.' };
  }
  const url = `${GRAPH_BASE}/${encodeURIComponent(pageId)}?fields=id,name,fan_count,followers_count,link&access_token=${encodeURIComponent(accessToken)}`;
  const res = await fetch(url);
  const data: any = await res.json();
  if (!res.ok || data.error) {
    return { ok: false, error: data.error?.message || `HTTP ${res.status}` };
  }
  return { ok: true, page: data };
}

export async function exchangeLongLivedToken(
  appId: string,
  appSecret: string,
  shortToken: string
) {
  if (!appId || !appSecret || !shortToken) {
    return { ok: false, error: 'Cần đủ App ID, App Secret và Short-Lived User Token.' };
  }
  const url =
    `${GRAPH_BASE}/oauth/access_token?grant_type=fb_exchange_token` +
    `&client_id=${encodeURIComponent(appId)}` +
    `&client_secret=${encodeURIComponent(appSecret)}` +
    `&fb_exchange_token=${encodeURIComponent(shortToken)}`;
  const res = await fetch(url);
  const data: any = await res.json();
  if (!res.ok || data.error) {
    return { ok: false, error: data.error?.message || `HTTP ${res.status}` };
  }
  // Fetch pages owned by this long-lived user token (resulting Page tokens are Never-Expiring!)
  const pagesRes = await fetch(
    `${GRAPH_BASE}/me/accounts?fields=id,name,access_token&access_token=${encodeURIComponent(data.access_token)}`
  );
  const pagesData: any = await pagesRes.json();
  return {
    ok: true,
    longLivedUserToken: data.access_token,
    pages: pagesData.data || [],
  };
}

export function buildBilingualCaption(post: FacebookPost): string {
  const tags = (post.hashtags || []).join(' ');
  return `${post.captionVN}\n\n—\n\n${post.captionEN}\n\n${tags}`.trim();
}

export async function publishPostToFacebook(
  pageId: string,
  accessToken: string,
  post: FacebookPost
): Promise<{ ok: boolean; fbPostId?: string; error?: string }> {
  if (!pageId || !accessToken) {
    return { ok: false, error: 'Chưa cấu hình Meta Graph API (Page ID / Access Token).' };
  }

  const message = buildBilingualCaption(post);
  const images = (post.renderedImageUrls || []).filter((u) => u.startsWith('https://'));

  try {
    // Case 1: Multiple images (Carousel / Multi-photo post)
    if (images.length > 1) {
      const attachedMedia: { media_fbid: string }[] = [];
      for (const imgUrl of images) {
        const upRes = await fetch(`${GRAPH_BASE}/${encodeURIComponent(pageId)}/photos`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            url: imgUrl,
            published: false,
            access_token: accessToken,
          }),
        });
        const upData: any = await upRes.json();
        if (!upRes.ok || upData.error) {
          return { ok: false, error: `Upload ảnh thất bại: ${upData.error?.message || upRes.status}` };
        }
        attachedMedia.push({ media_fbid: upData.id });
      }

      const feedRes = await fetch(`${GRAPH_BASE}/${encodeURIComponent(pageId)}/feed`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message,
          attached_media: attachedMedia,
          access_token: accessToken,
        }),
      });
      const feedData: any = await feedRes.json();
      if (!feedRes.ok || feedData.error) {
        return { ok: false, error: feedData.error?.message || `HTTP ${feedRes.status}` };
      }
      return { ok: true, fbPostId: feedData.id };
    }

    // Case 2: Single photo post
    if (images.length === 1) {
      const photoRes = await fetch(`${GRAPH_BASE}/${encodeURIComponent(pageId)}/photos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: images[0],
          caption: message,
          access_token: accessToken,
        }),
      });
      const photoData: any = await photoRes.json();
      if (!photoRes.ok || photoData.error) {
        return { ok: false, error: photoData.error?.message || `HTTP ${photoRes.status}` };
      }
      return { ok: true, fbPostId: photoData.post_id || photoData.id };
    }

    // Case 3: Text-only fallback (e.g. if running locally without public HTTPS image URL yet)
    const feedRes = await fetch(`${GRAPH_BASE}/${encodeURIComponent(pageId)}/feed`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message,
        access_token: accessToken,
      }),
    });
    const feedData: any = await feedRes.json();
    if (!feedRes.ok || feedData.error) {
      return { ok: false, error: feedData.error?.message || `HTTP ${feedRes.status}` };
    }
    return { ok: true, fbPostId: feedData.id };
  } catch (err: any) {
    return { ok: false, error: err?.message || 'Unknown Facebook publish error' };
  }
}
