import React, { useState } from 'react';
import { Grid3X3, Loader2, Plus, Sparkles } from 'lucide-react';
import { api } from '../api';
import { ColorMood, PillarCode, StudioStateResponse } from '../types';

const PILLAR_INFO: Record<PillarCode, { badge: string; name: string; color: string }> = {
  P1_ART_SHOWCASE: { badge: 'P1', name: 'Trưng bày Tác phẩm & Portfolio', color: 'border-sky-500/40 text-sky-300 bg-sky-500/15' },
  P2_BEFORE_AFTER: { badge: 'P2', name: 'Lột xác Before / After', color: 'border-emerald-500/40 text-emerald-300 bg-emerald-500/15' },
  P3_DESIGN_ENCYCLOPEDIA: { badge: 'P3', name: 'Bách khoa Đồ họa 2D', color: 'border-amber-500/40 text-amber-300 bg-amber-500/15' },
  P4_WORLD_NEWS_AI: { badge: 'P4', name: 'Tin Thế giới & AI Tools', color: 'border-rose-500/40 text-rose-300 bg-rose-500/15' },
  P5_CREATIVE_LIFE_BOOKING: { badge: 'P5', name: 'Chuyện Nghề, A/B Poll & Booking', color: 'border-purple-500/40 text-purple-300 bg-purple-500/15' },
};

const MOOD_DOTS: Record<ColorMood, string> = {
  RISO_CREAM: '#F4EFE6',
  CRIMSON_EDITORIAL: '#F43F5E',
  SWISS_GOLD: '#F5B700',
  CYBER_VIOLET: '#A855F7',
  ACID_DARK: '#BEF264',
  VELOCE_NAVY: '#1E96FC',
};

export const ContentMatrix: React.FC<{
  state: StudioStateResponse;
  onRefresh: () => Promise<void>;
  onGoFacebook: () => void;
}> = ({ state, onRefresh, onGoFacebook }) => {
  const [pillarFilter, setPillarFilter] = useState<'ALL' | PillarCode>('ALL');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [newTitle, setNewTitle] = useState('');
  const [newPillar, setNewPillar] = useState<PillarCode>('P3_DESIGN_ENCYCLOPEDIA');
  const [toast, setToast] = useState<string | null>(null);

  const handleCreatePost = async (topicId: string) => {
    setBusyId(topicId);
    try {
      await api.createPostFromTopic(topicId);
      await onRefresh();
      setToast('Đã tạo bài đăng + sinh ảnh minh họa nghệ thuật! Chuyển qua tab Facebook Auto để xem...');
      setTimeout(() => onGoFacebook(), 1100);
    } catch (e: any) {
      setToast(`Lỗi: ${e.message}`);
    } finally {
      setBusyId(null);
    }
  };

  const handleAddTopic = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    await api.addTopic({
      pillar: newPillar,
      titleVN: newTitle.trim(),
      titleEN: newTitle.trim(),
      hookIdea: newTitle.trim(),
    });
    setNewTitle('');
    await onRefresh();
  };

  const topics = state.topics.filter((t) => (pillarFilter === 'ALL' ? true : t.pillar === pillarFilter));
  const previewPosts = state.posts.slice(0, 6);

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-800 pb-4">
        <div className="font-mono-tech text-xs tracking-widest text-[#1E96FC]">
          5-PILLAR CONTENT MATRIX &amp; VISUAL RHYTHM PREVIEW
        </div>
        <h1 className="mt-1 text-3xl font-bold text-white">QUY HOẠCH NỘI DUNG 5 TRỤ CỘT &amp; LƯỚI TƯỜNG FANPAGE</h1>
      </div>

      {toast && (
        <div className="rounded-lg border border-[#1E96FC]/50 bg-[#1E96FC]/15 px-4 py-3 text-sm text-white">
          {toast}
        </div>
      )}

      {/* Feed Grid Visual Rhythm Preview */}
      <div className="rounded-xl border border-slate-800 bg-[#0B1D3A]/70 p-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 font-display text-base font-bold text-white">
            <Grid3X3 className="h-4 w-4 text-[#1E96FC]" /> XEM TRƯỚC NHỊP ĐIỆU ĐA SẮC TRÊN TƯỜNG FANPAGE (6 BÀI GẦN NHẤT)
          </div>
          <span className="font-mono-tech text-xs text-slate-400">AUTO-COLOR RHYTHM: ON</span>
        </div>

        {previewPosts.length === 0 ? (
          <p className="mt-3 text-xs text-slate-400">Chưa có bài đăng nào để hiển thị lưới preview.</p>
        ) : (
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6">
            {previewPosts.map((p) => (
              <div key={p.id} className="overflow-hidden rounded-lg border border-slate-700 bg-[#060D1A]">
                {p.renderedImageUrls[0] ? (
                  <img src={p.renderedImageUrls[0]} alt={p.title} className="aspect-[4/5] w-full object-cover" />
                ) : (
                  <div className="flex aspect-[4/5] items-center justify-center text-xs text-slate-500">REEL</div>
                )}
                <div className="flex items-center justify-between px-2 py-1.5 font-mono-tech text-[10px]">
                  <span className="truncate text-slate-300">{p.daySlot}</span>
                  <span
                    className="h-2.5 w-2.5 rounded-full border border-white/30"
                    style={{ backgroundColor: MOOD_DOTS[p.colorMood || 'VELOCE_NAVY'] }}
                    title={p.colorMood}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Custom Topic */}
      <form onSubmit={handleAddTopic} className="flex flex-wrap gap-2 rounded-xl border border-slate-800 bg-[#0B1D3A]/80 p-4">
        <select
          value={newPillar}
          onChange={(e) => setNewPillar(e.target.value as PillarCode)}
          className="rounded-lg border border-slate-700 bg-[#060D1A] px-3 py-2 text-xs text-white"
        >
          {(Object.keys(PILLAR_INFO) as PillarCode[]).map((k) => (
            <option key={k} value={k}>
              {PILLAR_INFO[k].badge} — {PILLAR_INFO[k].name}
            </option>
          ))}
        </select>
        <input
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="Thêm ý tưởng / chủ đề mới vào Ngân hàng 5 Trụ cột..."
          className="flex-1 rounded-lg border border-slate-700 bg-[#060D1A] px-3 py-2 text-xs text-white placeholder-slate-500"
        />
        <button
          type="submit"
          className="flex items-center gap-1.5 rounded-lg bg-[#1E96FC] px-4 py-2 text-xs font-bold text-[#040811] hover:bg-[#3aa6ff]"
        >
          <Plus className="h-4 w-4" /> Thêm vào Quy hoạch
        </button>
      </form>

      {/* Pillar Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setPillarFilter('ALL')}
          className={`rounded-lg px-3 py-1.5 font-mono-tech text-xs ${
            pillarFilter === 'ALL' ? 'bg-[#1E96FC] font-bold text-[#040811]' : 'border border-slate-800 bg-[#0B1D3A] text-slate-300'
          }`}
        >
          Tất cả 5 Trụ cột ({state.topics.length})
        </button>
        {(Object.keys(PILLAR_INFO) as PillarCode[]).map((k) => (
          <button
            key={k}
            onClick={() => setPillarFilter(k)}
            className={`rounded-lg px-3 py-1.5 font-mono-tech text-xs ${
              pillarFilter === k ? 'bg-[#1E96FC] font-bold text-[#040811]' : 'border border-slate-800 bg-[#0B1D3A] text-slate-300'
            }`}
          >
            {PILLAR_INFO[k].badge}: {PILLAR_INFO[k].name}
          </button>
        ))}
      </div>

      {/* Curated Topics List */}
      <div className="grid gap-3 md:grid-cols-2">
        {topics.map((tp) => {
          const info = PILLAR_INFO[tp.pillar] || PILLAR_INFO.P3_DESIGN_ENCYCLOPEDIA;
          return (
            <div key={tp.id} className="flex flex-col justify-between rounded-xl border border-slate-800 bg-[#0B1D3A]/70 p-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className={`rounded border px-2 py-0.5 font-mono-tech text-[10px] ${info.color}`}>
                    {info.badge} • {info.name}
                  </span>
                  <div className="flex items-center gap-1.5 font-mono-tech text-[10px] text-slate-400">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: MOOD_DOTS[tp.recommendedMood] }}
                    />
                    {tp.recommendedLayout.replace(/_/g, ' ')}
                  </div>
                </div>
                <h3 className="mt-2 text-sm font-bold text-white">{tp.titleVN}</h3>
                <p className="mt-1 text-xs text-slate-400">{tp.hookIdea}</p>
                {tp.referenceSource && (
                  <div className="mt-1.5 font-mono-tech text-[10px] text-[#1E96FC]">
                    Nguồn tham khảo: {tp.referenceSource}
                  </div>
                )}
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-800/80 pt-3">
                <span className="font-mono-tech text-[10px] text-slate-400">{tp.status}</span>
                <button
                  onClick={() => handleCreatePost(tp.id)}
                  disabled={busyId === tp.id}
                  className="flex items-center gap-1.5 rounded-lg bg-[#1E96FC] px-3 py-1.5 text-xs font-bold text-[#040811] hover:bg-[#3aa6ff] disabled:opacity-60"
                >
                  {busyId === tp.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                  Lên bài + Vẽ Art ngay
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
