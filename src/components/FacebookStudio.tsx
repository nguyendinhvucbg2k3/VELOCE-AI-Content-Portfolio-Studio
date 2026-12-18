import React, { useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Film,
  Loader2,
  Send,
  Sparkles,
  Trash2,
  Upload,
  Wand2,
} from 'lucide-react';
import { api } from '../api';
import { FacebookPost, StudioStateResponse } from '../types';

export const FacebookStudio: React.FC<{
  state: StudioStateResponse;
  onRefresh: () => Promise<void>;
}> = ({ state, onRefresh }) => {
  const [selectedProjectId, setSelectedProjectId] = useState(state.behanceProjects[0]?.id || '');
  const [topicHint, setTopicHint] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const [rewriteInputs, setRewriteInputs] = useState<Record<string, string>>({});
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 4000);
  };

  const handleGenerateWeek = async () => {
    setBusy('generate');
    try {
      await api.generateWeek({ projectId: selectedProjectId, topicHint });
      await onRefresh();
      showToast('Đã tạo 3 bài đăng song ngữ + render ảnh 1080x1350 chuẩn Brand Veloce!');
    } catch (e: any) {
      showToast(`Lỗi: ${e.message}`);
    } finally {
      setBusy(null);
    }
  };

  const handleApprove = async (id: string) => {
    setBusy(`approve-${id}`);
    try {
      await api.approvePost(id);
      await onRefresh();
      showToast('Đã duyệt bài! GitHub Actions Cron sẽ tự động đăng đúng giờ.');
    } finally {
      setBusy(null);
    }
  };

  const handlePublish = async (id: string) => {
    setBusy(`pub-${id}`);
    try {
      const r = await api.publishPost(id);
      await onRefresh();
      if (r.ok) showToast('Đăng bài thành công lên Facebook Fanpage!');
      else showToast(`Đăng thất bại: ${r.error}`);
    } catch (e: any) {
      showToast(`Lỗi: ${e.message}`);
    } finally {
      setBusy(null);
    }
  };

  const handleRewrite = async (id: string) => {
    const instr = (rewriteInputs[id] || '').trim();
    if (!instr) return;
    setBusy(`rw-${id}`);
    try {
      await api.aiRewritePost(id, instr);
      setRewriteInputs((prev) => ({ ...prev, [id]: '' }));
      await onRefresh();
      showToast('AI đã cập nhật nội dung và render lại toàn bộ ảnh!');
    } catch (e: any) {
      showToast(`Lỗi AI: ${e.message}`);
    } finally {
      setBusy(null);
    }
  };

  const handleDelete = async (id: string) => {
    await api.deletePost(id);
    await onRefresh();
  };

  const handleVideoUpload = async (id: string, files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    setBusy(`vid-${id}`);
    try {
      await api.uploadPostVideo(id, file);
      await onRefresh();
      showToast('Đã tải video MP4 Reels lên thành công! Bấm "Đăng ngay lên FB" hoặc chờ Cron tự đăng.');
    } catch (e: any) {
      showToast(`Lỗi upload video: ${e.message}`);
    } finally {
      setBusy(null);
    }
  };

  const statusBadge = (status: FacebookPost['status']) => {
    const map = {
      PENDING_REVIEW: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
      APPROVED: 'bg-[#1E96FC]/20 text-[#1E96FC] border-[#1E96FC]/40',
      PUBLISHED: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
      FAILED: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
    };
    const label = {
      PENDING_REVIEW: 'CHỜ DUYỆT (CHẾ ĐỘ 1)',
      APPROVED: 'ĐÃ DUYỆT • CHỜ GIỜ ĐĂNG',
      PUBLISHED: 'ĐÃ ĐĂNG LÊN PAGE',
      FAILED: 'LỖI ĐĂNG BÀI',
    };
    return (
      <span className={`rounded-full border px-2.5 py-0.5 font-mono-tech text-[11px] ${map[status]}`}>
        {label[status]}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-800 pb-4">
        <div className="font-mono-tech text-xs tracking-widest text-[#1E96FC]">
          02 // FACEBOOK FANPAGE AUTOMATION (3 BÀI / TUẦN • SONG NGỮ)
        </div>
        <h1 className="mt-1 text-3xl font-bold text-white">LỊCH NỘI DUNG &amp; TỰ ĐỘNG THIẾT KẾ</h1>
      </div>

      {toast && (
        <div className="rounded-lg border border-[#1E96FC]/50 bg-[#1E96FC]/15 px-4 py-3 text-sm text-white">
          {toast}
        </div>
      )}

      {/* Generator Control Bar */}
      <div className="rounded-xl border border-slate-800 bg-[#0B1D3A]/80 p-5">
        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <label className="font-mono-tech text-xs text-slate-400">
              DỰ ÁN BEHANCE SPOTLIGHT (BÀI THỨ 2)
            </label>
            <select
              value={selectedProjectId}
              onChange={(e) => setSelectedProjectId(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#060D1A] px-3 py-2 text-sm text-white"
            >
              {state.behanceProjects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.code} — {p.standardizedTitleEN.slice(0, 48)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="font-mono-tech text-xs text-slate-400">
              GỢI Ý CHỦ ĐỀ BÀI THỨ 4 (TÙY CHỌN)
            </label>
            <input
              value={topicHint}
              onChange={(e) => setTopicHint(e.target.value)}
              placeholder="VD: Cách chọn bảng màu cho doanh nghiệp..."
              className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#060D1A] px-3 py-2 text-sm text-white placeholder-slate-500"
            />
          </div>
          <div className="flex items-end">
            <button
              onClick={handleGenerateWeek}
              disabled={busy === 'generate'}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#1E96FC] px-4 py-2.5 text-sm font-bold text-[#040811] hover:bg-[#3aa6ff] disabled:opacity-60"
            >
              {busy === 'generate' ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              Tạo 3 Bài Tuần Mới + Render Ảnh
            </button>
          </div>
        </div>
      </div>

      {/* Posts List */}
      {state.posts.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-700 bg-[#0B1D3A]/40 p-12 text-center">
          <Calendar className="mx-auto h-10 w-10 text-[#1E96FC]" />
          <h3 className="mt-3 font-display text-xl font-bold text-white">Chưa có bài đăng nào trong lịch</h3>
          <p className="mt-1 text-sm text-slate-400">
            Bấm nút <strong>"Tạo 3 Bài Tuần Mới + Render Ảnh"</strong> ở trên để AI tự động lên kế hoạch Thứ 2 – Thứ 4 –
            Thứ 6 và xuất ảnh 1080x1350 chuẩn nhận diện Veloce.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {state.posts.map((post) => (
            <div key={post.id} className="rounded-xl border border-slate-800 bg-[#0B1D3A]/70 p-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="rounded bg-[#1E96FC] px-2 py-0.5 font-mono-tech text-xs font-bold text-[#040811]">
                    {post.daySlot} • {post.weekLabel}
                  </span>
                  <span className="rounded border border-slate-700 bg-[#060D1A] px-2 py-0.5 font-mono-tech text-[10px] text-[#C8D4E3]">
                    {post.pillar.replace(/_/g, ' ')}
                  </span>
                  {post.sourceMode === 'ANTIGRAVITY' && (
                    <span className="rounded border border-purple-500/40 bg-purple-500/15 px-2 py-0.5 font-mono-tech text-[10px] text-purple-300">
                      ANTIGRAVITY CURATED
                    </span>
                  )}
                  <span className="font-mono-tech text-xs text-slate-400">
                    {new Date(post.scheduledAt).toLocaleString('vi-VN')}
                  </span>
                  {statusBadge(post.status)}
                </div>
                <div className="flex items-center gap-2">
                  {post.status === 'PENDING_REVIEW' && (
                    <button
                      onClick={() => handleApprove(post.id)}
                      disabled={busy === `approve-${post.id}`}
                      className="flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-bold text-[#040811] hover:bg-emerald-400"
                    >
                      <CheckCircle2 className="h-4 w-4" /> Duyệt 1 chạm
                    </button>
                  )}
                  <button
                    onClick={() => handlePublish(post.id)}
                    disabled={busy === `pub-${post.id}`}
                    className="flex items-center gap-1.5 rounded-lg bg-[#1E96FC] px-3 py-1.5 text-xs font-bold text-[#040811] hover:bg-[#3aa6ff]"
                  >
                    {busy === `pub-${post.id}` ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Send className="h-3.5 w-3.5" />
                    )}
                    Đăng ngay lên FB
                  </button>
                  <button
                    onClick={() => handleDelete(post.id)}
                    className="rounded-lg border border-slate-700 p-1.5 text-slate-400 hover:border-rose-500 hover:text-rose-400"
                    title="Xóa bài"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <h3 className="mt-3 font-display text-lg font-bold text-white">{post.title}</h3>
              {post.errorMessage && (
                <div className="mt-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                  {post.errorMessage}
                </div>
              )}

              {/* Video / Reels Preview & Storyboard */}
              {(post.format === 'REEL_VIDEO_9x16' || post.videoUrl || post.reelScript) && (
                <div className="mt-4 rounded-xl border border-purple-500/30 bg-[#060D1A] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 font-mono-tech text-xs text-purple-300">
                      <Film className="h-4 w-4" /> FACEBOOK REELS / VIDEO (9:16)
                      {post.reelScript && (
                        <span>
                          • {post.reelScript.durationSec}s • {post.reelScript.musicVibe} •{' '}
                          {post.reelScript.hasVoiceOver ? 'Có Voice-Over AI' : 'Nhạc nền + Chữ chạy song ngữ'}
                        </span>
                      )}
                    </div>
                    <label className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-purple-500/40 bg-purple-500/15 px-3 py-1.5 text-xs font-semibold text-purple-200 hover:bg-purple-500 hover:text-white">
                      {busy === `vid-${post.id}` ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Upload className="h-3.5 w-3.5" />
                      )}
                      {post.videoUrl ? 'Đổi file Video MP4' : 'Upload Video MP4 Reels'}
                      <input
                        type="file"
                        accept="video/mp4,video/quicktime"
                        className="hidden"
                        onChange={(e) => handleVideoUpload(post.id, e.target.files)}
                      />
                    </label>
                  </div>

                  {post.videoUrl && (
                    <video
                      src={post.videoUrl}
                      controls
                      className="mt-3 max-h-80 rounded-lg border border-slate-700 bg-black"
                    />
                  )}

                  {post.reelScript?.scenes && post.reelScript.scenes.length > 0 && (
                    <div className="mt-3 grid gap-2 md:grid-cols-2">
                      {post.reelScript.scenes.map((sc, sIdx) => (
                        <div key={sIdx} className="rounded-lg border border-slate-800 bg-[#0B1D3A]/60 p-3 text-xs">
                          <div className="font-mono-tech text-[11px] text-[#1E96FC]">{sc.timecode}</div>
                          <div className="mt-1 font-semibold text-white">{sc.onScreenTextVN}</div>
                          <div className="text-slate-400">{sc.onScreenTextEN}</div>
                          <div className="mt-1.5 text-[11px] text-slate-300">Visual: {sc.visualDirection}</div>
                          {sc.voiceOverNote && (
                            <div className="mt-1 text-[11px] text-amber-300">VO: {sc.voiceOverNote}</div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Rendered 1080x1350 PNG Previews */}
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {post.renderedImageUrls.map((url, idx) => (
                  <a
                    key={idx}
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                    className="group overflow-hidden rounded-lg border border-slate-700 bg-[#060D1A]"
                  >
                    <img
                      src={url}
                      alt={`Slide ${idx + 1}`}
                      className="aspect-[4/5] w-full object-cover transition group-hover:scale-[1.02]"
                    />
                    <div className="px-2 py-1 font-mono-tech text-[10px] text-slate-400">
                      SLIDE 0{idx + 1} • 1080×1350 PNG
                    </div>
                  </a>
                ))}
              </div>

              {/* Bilingual Captions */}
              <div className="mt-4 grid gap-4 lg:grid-cols-2">
                <div className="rounded-lg bg-[#060D1A] p-3">
                  <div className="font-mono-tech text-[11px] text-[#1E96FC]">[VI] CAPTION TIẾNG VIỆT</div>
                  <p className="mt-1.5 whitespace-pre-wrap text-xs leading-relaxed text-slate-200">
                    {post.captionVN}
                  </p>
                </div>
                <div className="rounded-lg bg-[#060D1A] p-3">
                  <div className="font-mono-tech text-[11px] text-slate-400">[EN] ENGLISH CAPTION</div>
                  <p className="mt-1.5 whitespace-pre-wrap text-xs leading-relaxed text-slate-300">
                    {post.captionEN}
                  </p>
                </div>
              </div>

              {/* AI 1-line Rewrite */}
              <div className="mt-4 flex gap-2">
                <input
                  value={rewriteInputs[post.id] || ''}
                  onChange={(e) => setRewriteInputs((p) => ({ ...p, [post.id]: e.target.value }))}
                  placeholder="Yêu cầu AI sửa bài + vẽ lại ảnh (VD: 'đổi tiêu đề mạnh hơn, thêm CTA cho khách doanh nghiệp')..."
                  className="flex-1 rounded-lg border border-slate-700 bg-[#060D1A] px-3 py-2 text-xs text-white placeholder-slate-500"
                />
                <button
                  onClick={() => handleRewrite(post.id)}
                  disabled={busy === `rw-${post.id}`}
                  className="flex items-center gap-1.5 rounded-lg border border-[#1E96FC]/50 bg-[#1E96FC]/15 px-3 py-2 text-xs font-semibold text-[#1E96FC] hover:bg-[#1E96FC] hover:text-[#040811]"
                >
                  {busy === `rw-${post.id}` ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Wand2 className="h-3.5 w-3.5" />
                  )}
                  AI Sửa &amp; Render lại
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
