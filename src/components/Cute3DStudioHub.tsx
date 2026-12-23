import React, { useState } from 'react';
import {
  CheckCircle2,
  Film,
  Flame,
  Image as ImageIcon,
  Lock,
  Mic,
  MicOff,
  Package,
  RefreshCw,
  Send,
  Sparkles,
  Unlock,
} from 'lucide-react';
import { api } from '../api';
import { FacebookPost, StudioStateResponse } from '../types';
import { LiveCute3DStage, StudioThemeMode } from './LiveCute3DStage';

interface Props {
  state: StudioStateResponse;
  onRefresh: () => Promise<void>;
  theme?: StudioThemeMode;
}

const FIVE_AGENTS = [
  { name: 'Chủ đề', role: 'Quản lý kho 30 ngày nhất quán', color: 'bg-sky-400', emoji: '📦' },
  { name: 'Hook', role: 'Đào comment thật làm mở đầu 3s', color: 'bg-pink-400', emoji: '💬' },
  { name: 'Kịch bản', role: 'Giữ đúng 1 flow kể chuyện', color: 'bg-teal-400', emoji: '✍️' },
  { name: 'Edit', role: 'Dựng Video 3D Cute & image-pro-max', color: 'bg-purple-400', emoji: '🎬' },
  { name: 'Kaizen', role: 'Đọc số liệu & nhân bản x3 bài top', color: 'bg-amber-400', emoji: '📈' },
];

export const Cute3DStudioHub: React.FC<Props> = ({ state, onRefresh, theme = 'pastel-clay' }) => {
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

  const styles = state.imageProMaxStyles || [];
  const [locked, setLocked] = useState(consistency.locked);
  const [primaryStyle, setPrimaryStyle] = useState(consistency.primaryImageStyle);
  const [secondaryStyle, setSecondaryStyle] = useState(consistency.secondaryImageStyle);
  const [defaultVoice, setDefaultVoice] = useState(consistency.defaultVoiceOver);
  const [liClientId, setLiClientId] = useState(state.settings.linkedinClientId || '');
  const [liClientSecret, setLiClientSecret] = useState('');
  const [showLinkedInSetup, setShowLinkedInSetup] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const upcomingCount = state.posts.filter((p) => p.status !== 'PUBLISHED').length;
  const allV4Posts = state.posts.filter(
    (p) => p.video3D || p.format === 'REEL_VIDEO_9x16' || p.linkedinScheduledAt || p.imageProMaxStyle
  );
  const streakPct = Math.min(100, Math.round((consistency.streakDay / consistency.streakTarget) * 100));

  const liExpiresDays = state.settings.linkedinTokenExpiresAt
    ? Math.ceil((new Date(state.settings.linkedinTokenExpiresAt).getTime() - Date.now()) / 86400000)
    : null;

  async function handleSaveAndConnectLinkedIn() {
    setBusy('li-oauth');
    setNotice(null);
    try {
      if (liClientId.trim()) {
        await api.saveSettings({
          linkedinClientId: liClientId.trim(),
          ...(liClientSecret.trim() ? { linkedinClientSecret: liClientSecret.trim() } : {}),
        });
      }
      const res = await api.startLinkedInOAuth();
      if (res.ok && res.authUrl) {
        window.location.href = res.authUrl;
      }
    } catch (e: any) {
      setNotice(`Lỗi kết nối LinkedIn: ${e.message}`);
    } finally {
      setBusy(null);
    }
  }

  async function handleTestLinkedIn() {
    setBusy('li-test');
    setNotice(null);
    try {
      const res = await api.testLinkedIn();
      await onRefresh();
      setNotice(
        res.ok
          ? `✅ LinkedIn kết nối thành công: ${res.name} (${res.personUrn})`
          : `❌ LinkedIn chưa kết nối: ${res.error}`
      );
    } catch (e: any) {
      setNotice(`Lỗi kiểm tra LinkedIn: ${e.message}`);
    } finally {
      setBusy(null);
    }
  }

  async function handlePublishLinkedIn(post: FacebookPost) {
    setBusy(`li-pub-${post.id}`);
    setNotice(null);
    try {
      const res = await api.publishPostLinkedIn(post.id);
      await onRefresh();
      setNotice(
        res.ok
          ? `✅ Đã đăng lên LinkedIn Personal Profile! (${res.postUrn})`
          : `❌ Lỗi đăng LinkedIn: ${res.error}`
      );
    } catch (e: any) {
      setNotice(`Lỗi đăng LinkedIn: ${e.message}`);
    } finally {
      setBusy(null);
    }
  }

  async function handleSaveConsistency() {
    setBusy('consistency');
    setNotice(null);
    try {
      await api.saveConsistency({
        locked,
        primaryImageStyle: primaryStyle,
        secondaryImageStyle: secondaryStyle,
        defaultVoiceOver: defaultVoice,
      });
      await onRefresh();
      setNotice('Đã lưu cấu hình Khóa Nhất Quán 90 ngày & phong cách image-pro-max!');
    } catch (e: any) {
      setNotice(`Lỗi: ${e.message}`);
    } finally {
      setBusy(null);
    }
  }

  async function handleGenerate30Days() {
    setBusy('buffer30');
    setNotice(null);
    try {
      const res = await api.generate30DayBuffer(30);
      await onRefresh();
      setNotice(res.message);
    } catch (e: any) {
      setNotice(`Lỗi tạo kho 30 ngày: ${e.message}`);
    } finally {
      setBusy(null);
    }
  }

  async function handleRunKaizen() {
    setBusy('kaizen');
    setNotice(null);
    try {
      const res = await api.runWeeklyKaizen();
      await onRefresh();
      setNotice(`Bé Kaizen đã phân tích Fanpage & nhân bản x${res.clonedCount} tập mới từ bài top tuần!`);
    } catch (e: any) {
      setNotice(`Lỗi chạy Kaizen: ${e.message}`);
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

  async function handleRenderImageProMax(post: FacebookPost, styleId: string) {
    setBusy(`ipm-${post.id}`);
    setNotice(null);
    try {
      const res = await api.renderPostImageProMax(post.id, styleId, 'portrait');
      await onRefresh();
      const pdfNote = res.linkedinPdfUrl ? ' + PDF Carousel LinkedIn' : '';
      setNotice(`Đã dựng ảnh chuẩn image-pro-max [${styleId}]${pdfNote} cho "${post.title}"`);
    } catch (e: any) {
      setNotice(`Lỗi render ảnh: ${e.message}`);
    } finally {
      setBusy(null);
    }
  }

  async function handleApproveAndPublish(post: FacebookPost, publishNow: boolean) {
    setBusy(`pub-${post.id}`);
    setNotice(null);
    try {
      if (post.status !== 'APPROVED') {
        await api.approvePost(post.id);
      }
      if (publishNow) {
        const res = await api.publishPost(post.id);
        setNotice(res.ok ? `Đã đăng lên Fanpage VELOCE!` : `Lỗi đăng FB: ${res.error}`);
      } else {
        setNotice(`Đã duyệt "${post.title}" — GitHub Actions sẽ tự đăng FB 19:30 & LinkedIn 08:30 hôm sau!`);
      }
      await onRefresh();
    } catch (e: any) {
      setNotice(`Lỗi: ${e.message}`);
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* LIVE INTERACTIVE 3D CLAY/CHIBI STAGE (Visible right inside Web Studio!) */}
      <LiveCute3DStage
        theme={theme}
        warehouseCount={upcomingCount}
        streakDay={consistency.streakDay}
        streakTarget={consistency.streakTarget}
        activeStatusText={notice || undefined}
        isWorking={busy !== null}
      />

      {/* Antigravity Control Center & 90-Day Consistency Banner */}
      <div className="rounded-3xl border border-sky-400/30 bg-gradient-to-br from-[#0B1D3A] via-[#0D254C] to-[#1B183C] p-6 shadow-xl">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-sky-500/20 px-3 py-1 text-xs font-bold text-sky-300">
              <Sparkles className="h-3.5 w-3.5" />
              TÁC NHÂN CHÍNH: ANTIGRAVITY • 3D CLAY CUTE + IMAGE PRO MAX
            </div>
            <h1 className="mt-2 text-2xl font-extrabold text-white">
              Bảng Điều Khiển Antigravity & Khóa Nhất Quán 90 Ngày
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-slate-300">
              <strong>Antigravity</strong> trực tiếp điều phối 5 bé AI đăng đều <strong>1 bài/ngày</strong> (Lịch A: 4 ngày Video 3D Cute + 3 ngày Carousel PNG/PDF{' '}
              <code className="rounded bg-white/10 px-1.5 py-0.5 text-sky-200">image-pro-max</code>) xuyên suốt từ <strong>Facebook → LinkedIn</strong>.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={handleGenerate30Days}
              disabled={busy !== null}
              className="flex items-center gap-2 rounded-2xl bg-[#1E96FC] px-4 py-2.5 text-sm font-bold text-[#040811] shadow-lg transition hover:bg-sky-300 disabled:opacity-50"
            >
              <Package className="h-4 w-4" />
              {busy === 'buffer30' ? 'Đang tạo 30 tập...' : 'Tạo Kho 30 Ngày (30 tập)'}
            </button>
            <button
              onClick={handleRunKaizen}
              disabled={busy !== null}
              className="flex items-center gap-2 rounded-2xl border border-amber-400/50 bg-amber-400/15 px-4 py-2.5 text-sm font-bold text-amber-200 transition hover:bg-amber-400/25 disabled:opacity-50"
            >
              <RefreshCw className={`h-4 w-4 ${busy === 'kaizen' ? 'animate-spin' : ''}`} />
              Chạy Kaizen Tuần (x3 bài top)
            </button>
          </div>
        </div>

        {/* 90-Day Streak Progress */}
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <div className="flex items-center justify-between text-xs font-bold text-sky-300">
              <span className="flex items-center gap-1.5">
                <Flame className="h-4 w-4 text-amber-400" /> CHUỖI NHẤT QUÁN 90 NGÀY
              </span>
              <span>
                Ngày {consistency.streakDay}/{consistency.streakTarget}
              </span>
            </div>
            <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-sky-400 via-pink-400 to-amber-300"
                style={{ width: `${Math.max(4, streakPct)}%` }}
              />
            </div>
            <div className="mt-2 text-xs text-slate-300">
              Kho dự trữ hiện có: <strong className="text-white">{upcomingCount} tập</strong> sẵn sàng đăng đều.
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <div className="text-xs font-bold text-pink-300">🎨 KHÓA STYLE IMAGE-PRO-MAX</div>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <select
                value={primaryStyle}
                onChange={(e) => setPrimaryStyle(e.target.value)}
                className="rounded-xl border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
              >
                {styles.map((s) => (
                  <option key={s.id} value={s.id}>
                    Chính: {s.label}
                  </option>
                ))}
              </select>
              <select
                value={secondaryStyle}
                onChange={(e) => setSecondaryStyle(e.target.value)}
                className="rounded-xl border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
              >
                {styles.map((s) => (
                  <option key={s.id} value={s.id}>
                    Phụ: {s.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="mt-2 flex items-center justify-between">
              <button
                onClick={() => setLocked(!locked)}
                className={`flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold ${
                  locked ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-700 text-slate-300'
                }`}
              >
                {locked ? <Lock className="h-3 w-3" /> : <Unlock className="h-3 w-3" />}
                {locked ? 'Đang khóa 90 ngày' : 'Mở khóa tự do'}
              </button>
              <button
                onClick={handleSaveConsistency}
                disabled={busy !== null}
                className="rounded-lg bg-white/15 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-white/25"
              >
                Lưu cấu hình
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <div className="text-xs font-bold text-teal-300">🎧 CHẾ ĐỘ ÂM THANH KÉP (MẶC ĐỊNH)</div>
            <p className="mt-1 text-xs text-slate-300">
              Mỗi tập Video 3D đều có nút bật/tắt giọng đọc AI tiếng Việt riêng biệt.
            </p>
            <button
              onClick={() => setDefaultVoice(!defaultVoice)}
              className={`mt-2.5 flex w-full items-center justify-center gap-2 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                defaultVoice
                  ? 'bg-pink-500/25 text-pink-200 border border-pink-400/40'
                  : 'bg-sky-500/20 text-sky-200 border border-sky-400/30'
              }`}
            >
              {defaultVoice ? <Mic className="h-3.5 w-3.5" /> : <MicOff className="h-3.5 w-3.5" />}
              {defaultVoice ? 'Mặc định: Giọng đọc AI + Nhạc nhẹ' : 'Mặc định: Nhạc dễ thương + Text nổi'}
            </button>
          </div>
        </div>

        {/* 5 Cute AI Agents Status Row */}
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-5">
          {FIVE_AGENTS.map((a) => (
            <div
              key={a.name}
              className="rounded-2xl border border-white/10 bg-slate-900/60 p-3 text-center"
            >
              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-2xl bg-white/10 text-xl">
                {a.emoji}
              </div>
              <div className="mt-1.5 flex items-center justify-center gap-1.5 text-xs font-extrabold text-white">
                <span className={`h-2 w-2 rounded-full ${a.color}`} />
                Bé {a.name}
              </div>
              <div className="mt-0.5 text-[11px] leading-snug text-slate-400">{a.role}</div>
            </div>
          ))}
        </div>
      </div>

      {notice && (
        <div className="rounded-2xl border border-sky-400/40 bg-sky-500/15 px-4 py-3 text-sm font-medium text-sky-100">
          {notice}
        </div>
      )}

      {/* Latest Kaizen Report Card */}
      {state.lastKaizenReport && (
        <div className="rounded-2xl border border-amber-400/30 bg-amber-500/10 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-sm font-extrabold text-amber-200">
              📈 Báo cáo Bé Kaizen gần nhất ({new Date(state.lastKaizenReport.runAt).toLocaleString('vi-VN')})
            </div>
            <div className="text-xs text-amber-100/80">
              Đã phân tích {state.lastKaizenReport.totalCommentsAnalyzed} bình luận • Nhân bản x
              {state.lastKaizenReport.clonedPostIds.length} tập
            </div>
          </div>
          <p className="mt-1.5 text-sm text-amber-50">{state.lastKaizenReport.summaryVN}</p>
        </div>
      )}

      {/* LinkedIn Personal Profile 1-Click OAuth & Token Expiry Bar */}
      <div className="rounded-2xl border border-blue-400/30 bg-[#0A192F] p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0A66C2] text-sm font-black text-white">
              in
            </div>
            <div>
              <div className="text-sm font-extrabold text-white">
                LinkedIn Personal Profile (Tự động 08:30 sáng hôm sau • Anh–Việt)
              </div>
              <div className="text-xs text-slate-300">
                {state.settings.hasLinkedinToken ? (
                  <>
                    Đã kết nối:{' '}
                    <strong className="text-sky-300">
                      {state.settings.linkedinProfileName || state.settings.linkedinPersonUrn}
                    </strong>
                    {liExpiresDays !== null && (
                      <span
                        className={`ml-2 rounded-full px-2 py-0.5 text-[11px] font-bold ${
                          liExpiresDays <= 7
                            ? 'bg-rose-500/20 text-rose-300'
                            : 'bg-emerald-500/20 text-emerald-300'
                        }`}
                      >
                        Còn {liExpiresDays} ngày (Gia hạn 1 chạm)
                      </span>
                    )}
                  </>
                ) : (
                  'Chưa kết nối LinkedIn OAuth — hỗ trợ đăng Native Video MP4, PDF Swipe Carousel & Ảnh.'
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setShowLinkedInSetup(!showLinkedInSetup)}
              className="rounded-xl border border-blue-400/40 bg-blue-500/15 px-3 py-1.5 text-xs font-bold text-blue-200 hover:bg-blue-500/25"
            >
              {state.settings.hasLinkedinToken ? 'Gia hạn / Cài đặt LinkedIn' : 'Kết nối LinkedIn 1 chạm'}
            </button>
            {state.settings.hasLinkedinToken && (
              <button
                onClick={handleTestLinkedIn}
                disabled={busy !== null}
                className="rounded-xl bg-white/10 px-3 py-1.5 text-xs font-bold text-white hover:bg-white/20"
              >
                Kiểm tra kết nối
              </button>
            )}
          </div>
        </div>

        {showLinkedInSetup && (
          <div className="mt-4 grid gap-3 border-t border-slate-800 pt-4 md:grid-cols-3">
            <input
              type="text"
              value={liClientId}
              onChange={(e) => setLiClientId(e.target.value)}
              placeholder="LinkedIn App Client ID"
              className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white"
            />
            <input
              type="password"
              value={liClientSecret}
              onChange={(e) => setLiClientSecret(e.target.value)}
              placeholder="LinkedIn App Client Secret"
              className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white"
            />
            <button
              onClick={handleSaveAndConnectLinkedIn}
              disabled={busy !== null}
              className="rounded-xl bg-[#0A66C2] px-4 py-2 text-xs font-bold text-white hover:bg-blue-600 disabled:opacity-50"
            >
              {busy === 'li-oauth' ? 'Đang chuyển sang LinkedIn...' : 'Lưu & Kết nối / Gia hạn OAuth →'}
            </button>
          </div>
        )}
      </div>

      {/* 30-Day Warehouse Episodes List (Lịch A: 4 Video 3D + 3 Carousel Ảnh/PDF) */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-extrabold text-white">
            Kho 30 Ngày Lịch A — Video 3D Cute & Carousel Ảnh/PDF ({allV4Posts.length} bài)
          </h2>
          <span className="text-xs text-slate-400">
            T2/T4/T6/CN: Video 3D 9:16 • T3/T5/T7: Carousel PNG (FB) + PDF Swipe (LinkedIn)
          </span>
        </div>

        {allV4Posts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/40 p-10 text-center text-sm text-slate-400">
            Chưa có bài nào trong kho 30 ngày. Bấm <strong>“Tạo Kho 30 Ngày (30 tập)”</strong> ở trên để 5 bé AI khởi tạo lịch FB + LinkedIn nhất quán!
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {allV4Posts.slice(0, 14).map((post) => {
              const v3d = post.video3D;
              const isVoiceOn = Boolean(v3d?.hasVoiceOver);
              const activeStyle = post.imageProMaxStyle || primaryStyle;
              const liStatus = post.linkedinStatus || post.status;
              return (
                <div
                  key={post.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-[#081326] p-4 shadow-md"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                            v3d?.goalTag === 'BOOKING_2D' || post.pillar === 'P5_CREATIVE_LIFE_BOOKING'
                              ? 'bg-pink-500/20 text-pink-300'
                              : 'bg-sky-500/20 text-sky-300'
                          }`}
                        >
                          {v3d?.goalTag === 'BOOKING_2D' || post.pillar === 'P5_CREATIVE_LIFE_BOOKING'
                            ? '📩 BOOKING 2D'
                            : '🚀 VIEW / BRAND'}
                        </span>
                        <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-bold text-slate-200">
                          {post.format === 'REEL_VIDEO_9x16'
                            ? `🎬 Video 3D (${post.daySlot})`
                            : `🖼️ Carousel ${post.slides.length} slides (${post.daySlot})`}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            post.status === 'PUBLISHED'
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : post.status === 'APPROVED'
                              ? 'bg-sky-500/20 text-sky-300'
                              : 'bg-amber-500/20 text-amber-300'
                          }`}
                        >
                          FB: {post.status}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            liStatus === 'PUBLISHED'
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : liStatus === 'APPROVED'
                              ? 'bg-blue-500/20 text-blue-300'
                              : 'bg-slate-700 text-slate-300'
                          }`}
                        >
                          in: {liStatus}
                        </span>
                      </div>
                    </div>

                    <h3 className="mt-2.5 text-base font-extrabold text-white">{post.title}</h3>
                    <div className="mt-1 text-[11px] text-slate-400">
                      🕒 FB: {new Date(post.scheduledAt).toLocaleString('vi-VN')}
                      {post.linkedinScheduledAt && (
                        <> • LinkedIn: {new Date(post.linkedinScheduledAt).toLocaleString('vi-VN')}</>
                      )}
                    </div>

                    {v3d ? (
                      <div className="mt-2 rounded-xl border border-white/10 bg-white/5 p-3 text-xs text-slate-200">
                        <div className="font-bold text-pink-300">💬 Hook ({v3d.hookCommentAuthor}):</div>
                        <div className="mt-0.5 italic">{v3d.hookCommentText}</div>
                        <div className="mt-1.5 text-sky-200">💡 {v3d.designTipBody}</div>
                      </div>
                    ) : (
                      <div className="mt-2 rounded-xl border border-white/10 bg-white/5 p-3 text-xs text-slate-200">
                        <div className="font-bold text-purple-300">
                          🖼️ Carousel {post.slides.length} slides (FB PNG + LinkedIn PDF Swipe):
                        </div>
                        <div className="mt-1 text-slate-300">{post.slides[0]?.bodyVN}</div>
                      </div>
                    )}

                    {post.renderedImageUrls.length > 0 && (
                      <div className="mt-3 flex gap-2 overflow-x-auto">
                        {post.renderedImageUrls.slice(0, 3).map((u, idx) => (
                          <img
                            key={idx}
                            src={u}
                            alt={post.title}
                            className="h-24 w-20 rounded-xl border border-slate-700 object-cover"
                          />
                        ))}
                      </div>
                    )}

                    <div className="mt-2 flex flex-wrap gap-3">
                      {post.videoUrl && (
                        <a
                          href={post.videoUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-bold text-emerald-300 hover:underline"
                        >
                          <Film className="h-3.5 w-3.5" /> Video 3D MP4 →
                        </a>
                      )}
                      {post.linkedinPdfUrl && (
                        <a
                          href={post.linkedinPdfUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-bold text-blue-300 hover:underline"
                        >
                          📄 PDF Carousel LinkedIn →
                        </a>
                      )}
                    </div>
                  </div>

                  {/* Per-episode dual-platform action controls */}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 pt-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {v3d && (
                        <button
                          onClick={() => handleToggleVoice(post)}
                          disabled={busy !== null}
                          className={`flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-bold transition ${
                            isVoiceOn
                              ? 'bg-pink-500/25 text-pink-200'
                              : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                          }`}
                        >
                          {isVoiceOn ? <Mic className="h-3.5 w-3.5" /> : <MicOff className="h-3.5 w-3.5" />}
                          {isVoiceOn ? 'Giọng AI: BẬT' : 'Giọng AI: TẮT'}
                        </button>
                      )}
                      <button
                        onClick={() => handleRenderImageProMax(post, activeStyle)}
                        disabled={busy !== null}
                        className="flex items-center gap-1 rounded-xl bg-purple-500/20 px-2.5 py-1.5 text-xs font-bold text-purple-200 hover:bg-purple-500/30"
                      >
                        <ImageIcon className="h-3.5 w-3.5" />
                        {busy === `ipm-${post.id}` ? 'Đang dựng...' : `Ảnh+PDF (${activeStyle})`}
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        onClick={() => handleApproveAndPublish(post, false)}
                        disabled={busy !== null || post.status === 'PUBLISHED'}
                        className="flex items-center gap-1 rounded-xl bg-emerald-500/20 px-2.5 py-1.5 text-xs font-bold text-emerald-300 hover:bg-emerald-500/30 disabled:opacity-40"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" /> Duyệt
                      </button>
                      <button
                        onClick={() => handleApproveAndPublish(post, true)}
                        disabled={busy !== null || post.status === 'PUBLISHED'}
                        className="flex items-center gap-1 rounded-xl bg-[#1E96FC] px-2.5 py-1.5 text-xs font-bold text-[#040811] hover:bg-sky-300 disabled:opacity-40"
                      >
                        <Send className="h-3.5 w-3.5" /> FB
                      </button>
                      <button
                        onClick={() => handlePublishLinkedIn(post)}
                        disabled={busy !== null || liStatus === 'PUBLISHED'}
                        className="flex items-center gap-1 rounded-xl bg-[#0A66C2] px-2.5 py-1.5 text-xs font-bold text-white hover:bg-blue-500 disabled:opacity-40"
                      >
                        in Đăng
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
