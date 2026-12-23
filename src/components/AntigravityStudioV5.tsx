import React, { useState } from 'react';
import {
  Brain,
  Film,
  Flame,
  Image as ImageIcon,
  Mic,
  MicOff,
  Package,
  RefreshCw,
  Send,
  Sparkles,
  Zap,
} from 'lucide-react';
import { api } from '../api';
import { FacebookPost, StudioStateResponse } from '../types';
import { LiveCute3DStage, StudioThemeMode } from './LiveCute3DStage';

interface Props {
  state: StudioStateResponse;
  onRefresh: () => Promise<void>;
  theme: StudioThemeMode;
}

const QUICK_COMMANDS = [
  'Tạo kho 30 ngày mới cho FB và LinkedIn',
  'Bật giọng đọc AI tiếng Việt cho tất cả tập 3D',
  'Đổi style ảnh chính sang Risograph ấm áp hơn',
  'Chạy Kaizen phân tích comment và nhân bản x3',
  'Tuần sau tăng thêm ví dụ Key Visual Esports',
];

export const AntigravityStudioV5: React.FC<Props> = ({ state, onRefresh, theme }) => {
  const isDark = theme === 'veloce-midnight';
  const consistency = state.settings.consistency || {
    locked: true,
    streakDay: 1,
    streakTarget: 90,
    postsPerDay: 1,
    primaryImageStyle: 'isometric',
    secondaryImageStyle: 'paper-layers',
    defaultVoiceOver: false,
    goalStrategy: 'VIEW_AND_BOOKING_ALTERNATING' as const,
  };

  const [cmdInput, setCmdInput] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const [liveReply, setLiveReply] = useState<string | null>(null);
  const [showLinkedInModal, setShowLinkedInModal] = useState(false);
  const [liClientId, setLiClientId] = useState(state.settings.linkedinClientId || '');
  const [liClientSecret, setLiClientSecret] = useState('');

  const autoPilotOn = state.settings.autoPilotEnabled !== false;
  const commands = state.bossCommands || [];
  const memory = state.bossMemory || [];
  const upcomingPosts = state.posts.filter((p) => p.status !== 'PUBLISHED');
  const timelinePosts = state.posts.filter(
    (p) => p.video3D || p.format === 'REEL_VIDEO_9x16' || p.linkedinScheduledAt || p.imageProMaxStyle
  );
  const streakPct = Math.min(100, Math.round((consistency.streakDay / consistency.streakTarget) * 100));
  const liExpiresDays = state.settings.linkedinTokenExpiresAt
    ? Math.ceil((new Date(state.settings.linkedinTokenExpiresAt).getTime() - Date.now()) / 86400000)
    : null;

  const cardSurface = isDark
    ? 'bg-slate-900/85 border-slate-700/80 text-white'
    : 'bg-white/95 border-slate-900/90 text-slate-900 shadow-[0_6px_0_rgba(15,23,42,0.08)]';
  const mutedText = isDark ? 'text-slate-300' : 'text-slate-600';

  async function handleSendCommand(text?: string) {
    const msg = (text ?? cmdInput).trim();
    if (!msg) return;
    setBusy('command');
    try {
      const res = await api.sendBossCommand(msg);
      setLiveReply(res.command?.replyVN || 'Antigravity đã tiếp nhận lệnh!');
      if (!text) setCmdInput('');
      await onRefresh();
    } catch (e: any) {
      setLiveReply(`Ối, có lỗi nhỏ: ${e.message}`);
    } finally {
      setBusy(null);
    }
  }

  async function handleConnectLinkedIn() {
    setBusy('li-oauth');
    try {
      if (liClientId.trim()) {
        await api.saveSettings({
          linkedinClientId: liClientId.trim(),
          ...(liClientSecret.trim() ? { linkedinClientSecret: liClientSecret.trim() } : {}),
        });
      }
      const res = await api.startLinkedInOAuth();
      if (res.ok && res.authUrl) window.location.href = res.authUrl;
    } catch (e: any) {
      setLiveReply(`Lỗi kết nối LinkedIn: ${e.message}`);
    } finally {
      setBusy(null);
    }
  }

  async function handleToggleVoice(post: FacebookPost) {
    setBusy(`vo-${post.id}`);
    try {
      await api.togglePostVoiceOver(post.id, !post.video3D?.hasVoiceOver);
      await onRefresh();
    } finally {
      setBusy(null);
    }
  }

  async function handleRenderImagePdf(post: FacebookPost) {
    setBusy(`ipm-${post.id}`);
    try {
      const styleId = post.imageProMaxStyle || consistency.primaryImageStyle;
      const res = await api.renderPostImageProMax(post.id, styleId, 'portrait');
      setLiveReply(
        `Bé Edit đã dựng xong ảnh [${styleId}]${res.linkedinPdfUrl ? ' + PDF Carousel LinkedIn' : ''}! ✨`
      );
      await onRefresh();
    } catch (e: any) {
      setLiveReply(`Lỗi dựng ảnh: ${e.message}`);
    } finally {
      setBusy(null);
    }
  }

  async function handleQuickPublish(post: FacebookPost, platform: 'fb' | 'li') {
    setBusy(`${platform}-${post.id}`);
    try {
      if (platform === 'fb') {
        const res = await api.publishPost(post.id);
        setLiveReply(res.ok ? `✅ Đã đăng ngay lên Facebook Fanpage!` : `❌ Lỗi FB: ${res.error}`);
      } else {
        const res = await api.publishPostLinkedIn(post.id);
        setLiveReply(res.ok ? `✅ Đã đăng ngay lên LinkedIn cá nhân!` : `❌ Lỗi LinkedIn: ${res.error}`);
      }
      await onRefresh();
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* ROW 1: LIVE 3D CHIBI STAGE + 1-SENTENCE ANTIGRAVITY BOSS CHAT */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Live 3D Stage */}
        <div className="lg:col-span-7">
          <LiveCute3DStage
            theme={theme}
            warehouseCount={upcomingPosts.length}
            streakDay={consistency.streakDay}
            streakTarget={consistency.streakTarget}
            activeStatusText={
              liveReply ||
              commands[0]?.replyVN ||
              (autoPilotOn
                ? 'Antigravity (Neon Medium) đang chạy tự động 100% — Sếp cần chỉnh gì cứ nhắn 1 câu nhé!'
                : 'Hệ thống đang TẠM DỪNG KHẨN CẤP. Nhắn "tiếp tục" hoặc bật công tắc để chạy lại!')
            }
            isWorking={busy !== null}
          />
        </div>

        {/* 1-Sentence Boss Command Chat Box */}
        <div className={`flex flex-col justify-between rounded-[28px] border-2 p-5 lg:col-span-5 ${cardSurface}`}>
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#1E96FC]/15 px-3 py-1 text-xs font-black text-[#0066D6]">
                <Zap className="h-3.5 w-3.5 text-[#1E96FC]" />
                NHẮN 1 CÂU CHO SẾP ANTIGRAVITY
              </div>
              <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-600">
                ⚡ Phản hồi 2s
              </span>
            </div>

            <p className={`mt-2 text-xs leading-relaxed ${mutedText}`}>
              Không cần bấm duyệt thủ công. Muốn đổi giọng đọc, đổi style ảnh, đổi chủ đề hay sửa phong cách — chỉ cần nhắn 1 câu vào đây!
            </p>

            {/* Quick Suggestion Chips */}
            <div className="mt-3 flex flex-wrap gap-1.5">
              {QUICK_COMMANDS.slice(0, 4).map((q) => (
                <button
                  key={q}
                  onClick={() => handleSendCommand(q)}
                  disabled={busy !== null}
                  className={`rounded-full border px-2.5 py-1 text-[11px] font-bold transition hover:-translate-y-0.5 ${
                    isDark
                      ? 'border-slate-700 bg-slate-800 text-sky-200 hover:bg-slate-700'
                      : 'border-sky-200 bg-sky-50 text-sky-900 hover:bg-sky-100'
                  }`}
                >
                  ✨ {q}
                </button>
              ))}
            </div>

            {/* Live Chat Stream */}
            <div
              className={`mt-3 max-h-[210px] space-y-2.5 overflow-y-auto rounded-2xl p-3 ${
                isDark ? 'bg-slate-950/60' : 'bg-slate-50 border border-slate-200/80'
              }`}
            >
              {commands.length === 0 ? (
                <div className={`py-6 text-center text-xs ${mutedText}`}>
                  💬 Chưa có chỉ đạo nào. Hãy thử bấm 1 gợi ý ở trên hoặc gõ 1 câu bất kỳ bên dưới!
                </div>
              ) : (
                commands.slice(0, 6).map((c) => (
                  <div key={c.id} className="space-y-1.5 text-xs">
                    <div className="ml-auto max-w-[88%] rounded-2xl rounded-tr-sm bg-[#1E96FC] px-3 py-2 font-bold text-white">
                      {c.message}
                    </div>
                    <div
                      className={`max-w-[92%] rounded-2xl rounded-tl-sm px-3 py-2 font-medium ${
                        isDark ? 'bg-slate-800 text-slate-100' : 'bg-white border border-slate-200 text-slate-800'
                      }`}
                    >
                      <span className="font-black text-[#0066D6]">👑 Antigravity: </span>
                      {c.replyVN}
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Persistent Boss Memory Pills with 1-click Reset & per-item Delete */}
            <div className="mt-3">
              <div className="flex items-center justify-between gap-2">
                <div className={`flex items-center gap-1 text-[11px] font-extrabold ${mutedText}`}>
                  <Brain className="h-3.5 w-3.5 text-purple-500" />
                  BỘ NHỚ CHỈ ĐẠO ĐANG ÁP DỤNG ({memory.length})
                </div>
                <button
                  onClick={async () => {
                    setBusy('mem-reset');
                    try {
                      const res = await api.resetBossMemory();
                      setLiveReply(res.message);
                      await onRefresh();
                    } finally {
                      setBusy(null);
                    }
                  }}
                  disabled={busy !== null}
                  className="rounded-lg bg-rose-500/15 px-2 py-0.5 text-[10px] font-black text-rose-600 hover:bg-rose-500/25 disabled:opacity-50"
                >
                  🗑️ Xoá & khởi động lại bộ nhớ
                </button>
              </div>
              {memory.length > 0 && (
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {memory.slice(0, 5).map((m, i) => (
                    <span
                      key={i}
                      className={`inline-flex max-w-full items-center gap-1 rounded-xl px-2.5 py-1 text-[11px] font-semibold ${
                        isDark
                          ? 'bg-purple-500/15 text-purple-200'
                          : 'bg-purple-50 text-purple-900 border border-purple-200'
                      }`}
                    >
                      <span className="truncate">• {m}</span>
                      <button
                        onClick={async () => {
                          setBusy(`mem-del-${i}`);
                          try {
                            await api.deleteBossMemoryItem(i);
                            await onRefresh();
                          } finally {
                            setBusy(null);
                          }
                        }}
                        disabled={busy !== null}
                        className="ml-0.5 text-rose-500 hover:text-rose-700"
                        title="Xoá dòng chỉ đạo này"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* 1-Sentence Input Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendCommand();
            }}
            className="mt-4 flex items-center gap-2"
          >
            <input
              type="text"
              value={cmdInput}
              onChange={(e) => setCmdInput(e.target.value)}
              placeholder="Nhắn 1 câu để cải thiện studio ngay..."
              className={`flex-1 rounded-2xl border-2 px-3.5 py-2.5 text-sm font-medium outline-none transition focus:border-[#1E96FC] ${
                isDark
                  ? 'border-slate-700 bg-slate-950 text-white placeholder:text-slate-500'
                  : 'border-slate-900/20 bg-white text-slate-900 placeholder:text-slate-400'
              }`}
            />
            <button
              type="submit"
              disabled={busy !== null || !cmdInput.trim()}
              className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-slate-900 bg-[#FFD166] px-4 py-2.5 text-sm font-black text-slate-900 shadow-sm transition hover:-translate-y-0.5 hover:bg-amber-300 disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
              {busy === 'command' ? '...' : 'Gửi'}
            </button>
          </form>
        </div>
      </div>

      {/* ROW 2: PLAYFUL BENTO KPI & QUICK CONTROL STRIP */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className={`rounded-[24px] border-2 p-4 ${cardSurface}`}>
          <div className="flex items-center justify-between text-xs font-black text-amber-500">
            <span className="flex items-center gap-1">
              <Flame className="h-4 w-4" /> CHUỖI 90 NGÀY
            </span>
            <span>
              {consistency.streakDay}/{consistency.streakTarget}
            </span>
          </div>
          <div className="mt-2.5 h-3 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#1E96FC] via-[#FF7597] to-[#FFD166]"
              style={{ width: `${Math.max(6, streakPct)}%` }}
            />
          </div>
          <div className={`mt-2 text-xs font-semibold ${mutedText}`}>
            Style khóa: <strong>{consistency.primaryImageStyle}</strong> + <strong>{consistency.secondaryImageStyle}</strong>
          </div>
        </div>

        <div className={`rounded-[24px] border-2 p-4 ${cardSurface}`}>
          <div className="text-xs font-black text-[#1E96FC]">🤖 LỊCH TỰ ĐỘNG 100%</div>
          <div className="mt-1.5 text-sm font-extrabold">FB 19:30 • LinkedIn 08:30</div>
          <div className={`mt-1 text-xs ${mutedText}`}>
            T2/4/6/CN: Video 3D • T3/5/7: Carousel PNG+PDF
          </div>
        </div>

        <div className={`rounded-[24px] border-2 p-4 ${cardSurface}`}>
          <div className="flex items-center justify-between">
            <div className="text-xs font-black text-pink-500">📦 KHO DỰ TRỮ</div>
            <span className="text-lg font-black">{upcomingPosts.length} tập</span>
          </div>
          <div className="mt-2 flex gap-1.5">
            <button
              onClick={() => handleSendCommand('Tạo kho 30 ngày mới')}
              disabled={busy !== null}
              className="flex flex-1 items-center justify-center gap-1 rounded-xl bg-[#1E96FC] px-2 py-1.5 text-[11px] font-black text-white hover:bg-sky-500"
            >
              <Package className="h-3.5 w-3.5" /> +30 tập
            </button>
            <button
              onClick={() => handleSendCommand('Chạy Kaizen nhân bản x3')}
              disabled={busy !== null}
              className="flex flex-1 items-center justify-center gap-1 rounded-xl bg-amber-300 px-2 py-1.5 text-[11px] font-black text-slate-900 hover:bg-amber-200"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Kaizen
            </button>
            <button
              onClick={async () => {
                if (!window.confirm('Reset toàn bộ bài cũ về Ngày 01/90 và tạo mới 30 tập Full-Auto? (Vẫn giữ nguyên kết nối FB, LinkedIn & Gemini)')) return;
                setBusy('reset');
                try {
                  const res = await api.resetStudio();
                  setLiveReply(res.message);
                  await onRefresh();
                } catch (e: any) {
                  setLiveReply(`Lỗi reset: ${e.message}`);
                } finally {
                  setBusy(null);
                }
              }}
              disabled={busy !== null}
              className="rounded-xl bg-rose-500/15 px-2 py-1.5 text-[11px] font-black text-rose-600 hover:bg-rose-500/25"
              title="Reset toàn bộ bài cũ về Ngày 01/90 (giữ nguyên API keys)"
            >
              Reset
            </button>
          </div>
        </div>

        <div className={`rounded-[24px] border-2 p-4 ${cardSurface}`}>
          <div className="flex items-center justify-between">
            <span className="text-xs font-black text-[#0A66C2]">in LINKEDIN CÁ NHÂN</span>
            {liExpiresDays !== null && (
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-black ${
                  liExpiresDays <= 7 ? 'bg-rose-500/20 text-rose-500' : 'bg-emerald-500/20 text-emerald-600'
                }`}
              >
                {liExpiresDays} ngày
              </span>
            )}
          </div>
          <div className={`mt-1 truncate text-xs font-bold ${mutedText}`}>
            {state.settings.hasLinkedinToken
              ? state.settings.linkedinProfileName || 'Đã kết nối ✅'
              : 'Chưa kết nối OAuth'}
          </div>
          <button
            onClick={() => setShowLinkedInModal(!showLinkedInModal)}
            className="mt-2 w-full rounded-xl bg-[#0A66C2] py-1.5 text-xs font-black text-white hover:bg-blue-700"
          >
            {state.settings.hasLinkedinToken ? 'Gia hạn / Cài đặt' : 'Kết nối 1 chạm →'}
          </button>
        </div>
      </div>

      {showLinkedInModal && (
        <div className={`rounded-[24px] border-2 p-4 ${cardSurface}`}>
          <div className="mb-3 text-sm font-black text-[#0A66C2]">
            Kết nối LinkedIn Personal Profile 1 chạm (OAuth 60 ngày)
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            <input
              type="text"
              value={liClientId}
              onChange={(e) => setLiClientId(e.target.value)}
              placeholder="LinkedIn Client ID"
              className="rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-xs font-medium"
            />
            <input
              type="password"
              value={liClientSecret}
              onChange={(e) => setLiClientSecret(e.target.value)}
              placeholder="LinkedIn Primary Client Secret"
              className="rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-xs font-medium"
            />
            <button
              onClick={handleConnectLinkedIn}
              disabled={busy !== null}
              className="rounded-xl bg-[#0A66C2] px-4 py-2 text-xs font-black text-white hover:bg-blue-700"
            >
              Lưu & Kết nối OAuth →
            </button>
          </div>
        </div>
      )}

      {/* ROW 3: CLEAN FULL-AUTO TIMELINE (ZERO MANUAL APPROVAL CLUTTER) */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-lg font-black">
            <Sparkles className="h-5 w-5 text-[#1E96FC]" />
            Dòng Thời Gian Tự Động ({timelinePosts.length} tập sẵn sàng)
          </h2>
          <span className={`text-xs font-semibold ${mutedText}`}>
            Tự kiểm lỗi kỹ thuật (check.py + MP4) trước khi đăng • Không cần bấm duyệt
          </span>
        </div>

        {timelinePosts.length === 0 ? (
          <div className={`rounded-[28px] border-2 border-dashed p-10 text-center text-sm ${cardSurface}`}>
            Kho đang trống — bấm <strong>“+30 tập”</strong> hoặc nhắn 1 câu vào ô chat cho Sếp Antigravity để khởi tạo ngay!
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {timelinePosts.slice(0, 9).map((post) => {
              const isVideo = post.format === 'REEL_VIDEO_9x16';
              const isVoiceOn = Boolean(post.video3D?.hasVoiceOver);
              const liStatus = post.linkedinStatus || post.status;
              return (
                <div
                  key={post.id}
                  className={`flex flex-col justify-between rounded-[26px] border-2 p-4 transition hover:-translate-y-0.5 ${cardSurface}`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-black ${
                          isVideo
                            ? 'bg-pink-500/15 text-pink-600'
                            : 'bg-sky-500/15 text-sky-600'
                        }`}
                      >
                        {isVideo ? `🎬 3D Video (${post.daySlot})` : `🖼️ Carousel PDF (${post.daySlot})`}
                      </span>
                      <div className="flex gap-1 text-[10px] font-black">
                        <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-emerald-600">
                          FB: {post.status === 'PUBLISHED' ? 'ĐÃ ĐĂNG' : 'AUTO'}
                        </span>
                        <span className="rounded-full bg-blue-500/15 px-2 py-0.5 text-blue-600">
                          in: {liStatus === 'PUBLISHED' ? 'ĐÃ ĐĂNG' : 'AUTO'}
                        </span>
                      </div>
                    </div>

                    <h3 className="mt-2.5 line-clamp-2 text-sm font-black">{post.title}</h3>
                    <div className={`mt-1 text-[11px] font-semibold ${mutedText}`}>
                      🕒 FB 19:30 • LinkedIn 08:30 hôm sau
                    </div>

                    {post.renderedImageUrls.length > 0 && (
                      <div className="mt-2.5 flex gap-1.5 overflow-x-auto">
                        {post.renderedImageUrls.slice(0, 3).map((u, idx) => (
                          <img
                            key={idx}
                            src={u}
                            alt={post.title}
                            className="h-20 w-16 rounded-xl border border-slate-300/60 object-cover"
                          />
                        ))}
                      </div>
                    )}

                    <div className="mt-2 flex flex-wrap gap-2">
                      {post.videoUrl && (
                        <a
                          href={post.videoUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-600 hover:underline"
                        >
                          <Film className="h-3.5 w-3.5" /> MP4 →
                        </a>
                      )}
                      {post.linkedinPdfUrl && (
                        <a
                          href={post.linkedinPdfUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-extrabold text-[#0A66C2] hover:underline"
                        >
                          📄 PDF LinkedIn →
                        </a>
                      )}
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-1.5 border-t border-slate-200/60 pt-3 dark:border-slate-800">
                    <div className="flex gap-1">
                      {post.video3D && (
                        <button
                          onClick={() => handleToggleVoice(post)}
                          disabled={busy !== null}
                          className={`flex items-center gap-1 rounded-xl px-2 py-1 text-[11px] font-extrabold ${
                            isVoiceOn
                              ? 'bg-pink-500 text-white'
                              : isDark
                              ? 'bg-slate-800 text-slate-300'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {isVoiceOn ? <Mic className="h-3 w-3" /> : <MicOff className="h-3 w-3" />}
                          {isVoiceOn ? 'Voice ON' : 'BGM'}
                        </button>
                      )}
                      <button
                        onClick={() => handleRenderImagePdf(post)}
                        disabled={busy !== null}
                        className="flex items-center gap-1 rounded-xl bg-purple-500/15 px-2 py-1 text-[11px] font-extrabold text-purple-600 hover:bg-purple-500/25"
                      >
                        <ImageIcon className="h-3 w-3" /> Ảnh+PDF
                      </button>
                    </div>

                    <div className="flex gap-1">
                      <button
                        onClick={() => handleQuickPublish(post, 'fb')}
                        disabled={busy !== null || post.status === 'PUBLISHED'}
                        className="rounded-xl bg-[#1E96FC] px-2.5 py-1 text-[11px] font-black text-white disabled:opacity-40"
                      >
                        Đăng FB
                      </button>
                      <button
                        onClick={() => handleQuickPublish(post, 'li')}
                        disabled={busy !== null || liStatus === 'PUBLISHED'}
                        className="rounded-xl bg-[#0A66C2] px-2.5 py-1 text-[11px] font-black text-white disabled:opacity-40"
                      >
                        in
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
