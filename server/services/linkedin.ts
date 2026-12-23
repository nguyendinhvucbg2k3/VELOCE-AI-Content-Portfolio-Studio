import { FacebookPost } from '../storage.js';

const LINKEDIN_API = 'https://api.linkedin.com';
const LINKEDIN_VERSION = '202502';

function restHeaders(accessToken: string, extra: Record<string, string> = {}) {
  return {
    Authorization: `Bearer ${accessToken}`,
    'X-Restli-Protocol-Version': '2.0.0',
    'Linkedin-Version': LINKEDIN_VERSION,
    ...extra,
  };
}

export function buildLinkedInOAuthUrl(clientId: string, redirectUri: string, state: string): string {
  const params = new URLSearchParams({
    response_type: 'code',
    client_id: clientId,
    redirect_uri: redirectUri,
    state,
    scope: 'openid profile w_member_social',
  });
  return `https://www.linkedin.com/oauth/v2/authorization?${params.toString()}`;
}

export async function exchangeLinkedInAuthCode(
  clientId: string,
  clientSecret: string,
  code: string,
  redirectUri: string
): Promise<{
  ok: boolean;
  accessToken?: string;
  expiresAt?: string;
  personUrn?: string;
  profileName?: string;
  error?: string;
}> {
  try {
    const body = new URLSearchParams({
      grant_type: 'authorization_code',
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
    });
    const tokenRes = await fetch('https://www.linkedin.com/oauth/v2/accessToken', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
    });
    const tokenData: any = await tokenRes.json();
    if (!tokenRes.ok || !tokenData.access_token) {
      return {
        ok: false,
        error: tokenData.error_description || tokenData.error || `HTTP ${tokenRes.status}`,
      };
    }

    const accessToken = tokenData.access_token as string;
    const expiresInSec = Number(tokenData.expires_in || 5184000); // default 60 days
    const expiresAt = new Date(Date.now() + expiresInSec * 1000).toISOString();

    const profile = await testLinkedInConnection(accessToken);
    if (!profile.ok || !profile.personUrn) {
      return { ok: false, error: profile.error || 'Không lấy được LinkedIn Person URN.' };
    }

    return {
      ok: true,
      accessToken,
      expiresAt,
      personUrn: profile.personUrn,
      profileName: profile.name,
    };
  } catch (err: any) {
    return { ok: false, error: err?.message || 'LinkedIn OAuth exchange failed' };
  }
}

export async function testLinkedInConnection(accessToken: string): Promise<{
  ok: boolean;
  personUrn?: string;
  name?: string;
  email?: string;
  picture?: string;
  error?: string;
}> {
  if (!accessToken) {
    return { ok: false, error: 'Thiếu LinkedIn Access Token.' };
  }
  try {
    const res = await fetch(`${LINKEDIN_API}/v2/userinfo`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    const data: any = await res.json();
    if (!res.ok || !data.sub) {
      return { ok: false, error: data.message || `HTTP ${res.status}` };
    }
    return {
      ok: true,
      personUrn: `urn:li:person:${data.sub}`,
      name: data.name || `${data.given_name || ''} ${data.family_name || ''}`.trim() || 'LinkedIn Member',
      email: data.email,
      picture: data.picture,
    };
  } catch (err: any) {
    return { ok: false, error: err?.message || 'LinkedIn connection test failed' };
  }
}

/**
 * English-first bilingual LinkedIn caption (professional tone for international clients/agencies + VN summary).
 */
export function buildLinkedInBilingualCaption(post: FacebookPost): string {
  const tags = (post.hashtags || []).join(' ');
  const enPart = (post.captionEN || post.title).trim();
  const vnPart = (post.captionVN || '').trim();
  const combined = `${enPart}\n\n—\n\n🇻🇳 Tiếng Việt:\n${vnPart}\n\n${tags}`.trim();
  // LinkedIn commentary max length is 3000 chars
  return combined.slice(0, 2950);
}

async function fetchBinary(url: string): Promise<Buffer> {
  const res = await fetch(url, { signal: AbortSignal.timeout(45000) });
  if (!res.ok) throw new Error(`Không tải được media (${res.status}): ${url}`);
  return Buffer.from(await res.arrayBuffer());
}

async function uploadLinkedInDocument(
  accessToken: string,
  ownerUrn: string,
  pdfBuffer: Buffer
): Promise<string> {
  const initRes = await fetch(`${LINKEDIN_API}/rest/documents?action=initializeUpload`, {
    method: 'POST',
    headers: restHeaders(accessToken, { 'Content-Type': 'application/json' }),
    body: JSON.stringify({ initializeUploadRequest: { owner: ownerUrn } }),
  });
  const initData: any = await initRes.json();
  const uploadUrl = initData?.value?.uploadUrl;
  const documentUrn = initData?.value?.document;
  if (!initRes.ok || !uploadUrl || !documentUrn) {
    throw new Error(`LinkedIn Document init failed: ${JSON.stringify(initData)}`);
  }

  const putRes = await fetch(uploadUrl, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/pdf',
    },
    body: new Uint8Array(pdfBuffer),
  });
  if (!putRes.ok) {
    throw new Error(`LinkedIn Document PUT failed: HTTP ${putRes.status}`);
  }
  return documentUrn as string;
}

async function uploadLinkedInImage(
  accessToken: string,
  ownerUrn: string,
  imgBuffer: Buffer
): Promise<string> {
  const initRes = await fetch(`${LINKEDIN_API}/rest/images?action=initializeUpload`, {
    method: 'POST',
    headers: restHeaders(accessToken, { 'Content-Type': 'application/json' }),
    body: JSON.stringify({ initializeUploadRequest: { owner: ownerUrn } }),
  });
  const initData: any = await initRes.json();
  const uploadUrl = initData?.value?.uploadUrl;
  const imageUrn = initData?.value?.image;
  if (!initRes.ok || !uploadUrl || !imageUrn) {
    throw new Error(`LinkedIn Image init failed: ${JSON.stringify(initData)}`);
  }

  const putRes = await fetch(uploadUrl, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'image/png',
    },
    body: new Uint8Array(imgBuffer),
  });
  if (!putRes.ok) {
    throw new Error(`LinkedIn Image PUT failed: HTTP ${putRes.status}`);
  }
  return imageUrn as string;
}

async function uploadLinkedInVideo(
  accessToken: string,
  ownerUrn: string,
  videoBuffer: Buffer
): Promise<string> {
  const initRes = await fetch(`${LINKEDIN_API}/rest/videos?action=initializeUpload`, {
    method: 'POST',
    headers: restHeaders(accessToken, { 'Content-Type': 'application/json' }),
    body: JSON.stringify({
      initializeUploadRequest: {
        owner: ownerUrn,
        fileSizeBytes: videoBuffer.byteLength,
        uploadCaptions: false,
        uploadThumbnail: false,
      },
    }),
  });
  const initData: any = await initRes.json();
  const videoUrn = initData?.value?.video;
  const uploadToken = initData?.value?.uploadToken || '';
  const instructions: any[] = initData?.value?.uploadInstructions || [];
  if (!initRes.ok || !videoUrn || instructions.length === 0) {
    throw new Error(`LinkedIn Video init failed: ${JSON.stringify(initData)}`);
  }

  const uploadedPartIds: string[] = [];
  for (const part of instructions) {
    const chunk = videoBuffer.subarray(part.firstByte, part.lastByte + 1);
    const putRes = await fetch(part.uploadUrl, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/octet-stream' },
      body: new Uint8Array(chunk),
    });
    if (!putRes.ok) {
      throw new Error(`LinkedIn Video chunk PUT failed: HTTP ${putRes.status}`);
    }
    const etag = putRes.headers.get('etag');
    if (etag) uploadedPartIds.push(etag.replace(/"/g, ''));
  }

  const finRes = await fetch(`${LINKEDIN_API}/rest/videos?action=finalizeUpload`, {
    method: 'POST',
    headers: restHeaders(accessToken, { 'Content-Type': 'application/json' }),
    body: JSON.stringify({
      finalizeUploadRequest: {
        video: videoUrn,
        uploadToken,
        uploadedPartIds,
      },
    }),
  });
  if (!finRes.ok) {
    const errText = await finRes.text();
    throw new Error(`LinkedIn Video finalize failed: ${errText}`);
  }
  return videoUrn as string;
}

export async function publishPostToLinkedIn(
  accessToken: string,
  personUrn: string,
  post: FacebookPost
): Promise<{ ok: boolean; postUrn?: string; error?: string }> {
  if (!accessToken || !personUrn) {
    return { ok: false, error: 'Chưa kết nối LinkedIn Personal Profile (thiếu Token hoặc Person URN).' };
  }

  const commentary = buildLinkedInBilingualCaption(post);

  try {
    let content: Record<string, unknown> | undefined;

    // 1. Native Video MP4 (for 3D Cute Video episodes)
    if (post.format === 'REEL_VIDEO_9x16' && post.videoUrl && post.videoUrl.startsWith('https://')) {
      const vidBuf = await fetchBinary(post.videoUrl);
      const videoUrn = await uploadLinkedInVideo(accessToken, personUrn, vidBuf);
      content = {
        media: {
          title: post.title.slice(0, 120),
          id: videoUrn,
        },
      };
    }
    // 2. PDF Swipe Carousel Document (highest organic reach on LinkedIn for image-pro-max carousels!)
    else if (post.linkedinPdfUrl && post.linkedinPdfUrl.startsWith('https://')) {
      const pdfBuf = await fetchBinary(post.linkedinPdfUrl);
      const docUrn = await uploadLinkedInDocument(accessToken, personUrn, pdfBuf);
      content = {
        media: {
          title: post.title.slice(0, 120),
          id: docUrn,
        },
      };
    }
    // 3. Single or Multi-Image fallback
    else {
      const images = (post.renderedImageUrls || []).filter((u) => u.startsWith('https://'));
      if (images.length === 1) {
        const imgBuf = await fetchBinary(images[0]);
        const imgUrn = await uploadLinkedInImage(accessToken, personUrn, imgBuf);
        content = {
          media: {
            altText: post.title.slice(0, 120),
            id: imgUrn,
          },
        };
      } else if (images.length > 1) {
        const uploadedUrns: { id: string; altText: string }[] = [];
        for (let i = 0; i < Math.min(images.length, 9); i++) {
          const imgBuf = await fetchBinary(images[i]);
          const imgUrn = await uploadLinkedInImage(accessToken, personUrn, imgBuf);
          uploadedUrns.push({ id: imgUrn, altText: `${post.title} (${i + 1})` });
        }
        content = { multiImage: { images: uploadedUrns } };
      }
    }

    const payload: Record<string, unknown> = {
      author: personUrn,
      commentary,
      visibility: 'PUBLIC',
      distribution: {
        feedDistribution: 'MAIN_FEED',
        targetEntities: [],
        thirdPartyDistributionChannels: [],
      },
      lifecycleState: 'PUBLISHED',
      isReshareDisabledByAuthor: false,
    };
    if (content) payload.content = content;

    const postRes = await fetch(`${LINKEDIN_API}/rest/posts`, {
      method: 'POST',
      headers: restHeaders(accessToken, { 'Content-Type': 'application/json' }),
      body: JSON.stringify(payload),
    });

    if (!postRes.ok) {
      const errBody = await postRes.text();
      return { ok: false, error: `LinkedIn API HTTP ${postRes.status}: ${errBody.slice(0, 260)}` };
    }

    const postUrn = postRes.headers.get('x-restli-id') || 'urn:li:share:published';
    return { ok: true, postUrn };
  } catch (err: any) {
    return { ok: false, error: err?.message || 'Unknown LinkedIn publish error' };
  }
}
