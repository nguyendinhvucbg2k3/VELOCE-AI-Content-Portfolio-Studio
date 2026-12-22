import React, { useState } from 'react';
import { ImagePlus, Loader2, Sparkles, Trash2 } from 'lucide-react';
import { api } from '../api';
import { StudioAsset, StudioStateResponse } from '../types';

const CAT_LABELS: Record<StudioAsset['category'], string> = {
  ESPORTS_KEY_VISUAL: 'Esports & Key Visual',
  BRAND_IDENTITY: 'Brand Identity',
  MASCOT_ART: 'Mascot & Illustration',
  MOCKUP_SHOWCASE: 'Mockup Thực tế',
  COMMERCIAL_SOCIAL: 'Commercial & F&B',
  AI_GENERATED: 'AI Art Minh họa',
};

export const AssetLibrary: React.FC<{
  state: StudioStateResponse;
  onRefresh: () => Promise<void>;
}> = ({ state, onRefresh }) => {
  const [filter, setFilter] = useState<'ALL' | StudioAsset['category']>('ALL');
  const [uploadCat, setUploadCat] = useState<StudioAsset['category']>('ESPORTS_KEY_VISUAL');
  const [aiPrompt, setAiPrompt] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (m: string) => {
    setToast(m);
    setTimeout(() => setToast(null), 4000);
  };

  const handleUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setBusy('upload');
    try {
      for (const f of Array.from(files)) {
        await api.uploadLibraryAsset(f, f.name.replace(/\.[^.]+$/, ''), uploadCat);
      }
      await onRefresh();
      showToast('Đã nạp tác phẩm mới vào Kho Tác Phẩm Veloce!');
    } catch (e: any) {
      showToast(`Lỗi upload: ${e.message}`);
    } finally {
      setBusy(null);
    }
  };

  const handleGenAi = async () => {
    if (!aiPrompt.trim()) return;
    setBusy('ai');
    try {
      await api.generateAiAsset(aiPrompt.trim());
      setAiPrompt('');
      await onRefresh();
      showToast('Đã sinh ảnh minh họa nghệ thuật AI và lưu vào Kho!');
    } catch (e: any) {
      showToast(`Lỗi AI Art: ${e.message}`);
    } finally {
      setBusy(null);
    }
  };

  const handleDelete = async (id: string) => {
    await api.deleteAsset(id);
    await onRefresh();
  };

  const filtered = state.assets.filter((a) => (filter === 'ALL' ? true : a.category === filter));

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-800 pb-4">
        <div className="font-mono-tech text-xs tracking-widest text-[#1E96FC]">
          ARTWORK VAULT // GOOGLE DRIVE CURATED + AI ILLUSTRATIONS
        </div>
        <h1 className="mt-1 text-3xl font-bold text-white">KHO TÁC PHẨM NGHỆ THUẬT VELOCE ({state.assets.length})</h1>
      </div>

      {toast && (
        <div className="rounded-lg border border-[#1E96FC]/50 bg-[#1E96FC]/15 px-4 py-3 text-sm text-white">
          {toast}
        </div>
      )}

      {/* Upload & AI Art Generator Strip */}
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-800 bg-[#0B1D3A]/80 p-4 lg:col-span-5">
          <select
            value={uploadCat}
            onChange={(e) => setUploadCat(e.target.value as StudioAsset['category'])}
            className="rounded-lg border border-slate-700 bg-[#060D1A] px-3 py-2 text-xs text-white"
          >
            {Object.entries(CAT_LABELS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
          <label className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#1E96FC] px-4 py-2 text-xs font-bold text-[#040811] hover:bg-[#3aa6ff]">
            {busy === 'upload' ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
            Tải Tác phẩm 2D / Mockup lên Kho
            <input type="file" multiple accept="image/*" className="hidden" onChange={(e) => handleUpload(e.target.files)} />
          </label>
        </div>

        <div className="flex gap-2 rounded-xl border border-slate-800 bg-[#0B1D3A]/80 p-4 lg:col-span-7">
          <input
            value={aiPrompt}
            onChange={(e) => setAiPrompt(e.target.value)}
            placeholder="Tạo ảnh minh họa AI (VD: Risograph Bauhaus geometric poster, red and cream paper grain)..."
            className="flex-1 rounded-lg border border-slate-700 bg-[#060D1A] px-3 py-2 text-xs text-white placeholder-slate-500"
          />
          <button
            onClick={handleGenAi}
            disabled={busy === 'ai'}
            className="flex items-center gap-1.5 rounded-lg bg-purple-500 px-4 py-2 text-xs font-bold text-white hover:bg-purple-400 disabled:opacity-60"
          >
            {busy === 'ai' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            Sinh Ảnh AI
          </button>
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setFilter('ALL')}
          className={`rounded-lg px-3 py-1.5 font-mono-tech text-xs ${
            filter === 'ALL' ? 'bg-[#1E96FC] font-bold text-[#040811]' : 'border border-slate-800 bg-[#0B1D3A] text-slate-300'
          }`}
        >
          Tất cả ({state.assets.length})
        </button>
        {(Object.keys(CAT_LABELS) as StudioAsset['category'][]).map((cat) => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={`rounded-lg px-3 py-1.5 font-mono-tech text-xs ${
              filter === cat ? 'bg-[#1E96FC] font-bold text-[#040811]' : 'border border-slate-800 bg-[#0B1D3A] text-slate-300'
            }`}
          >
            {CAT_LABELS[cat]}
          </button>
        ))}
      </div>

      {/* Gallery Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-700 bg-[#0B1D3A]/40 p-12 text-center text-sm text-slate-400">
          Chưa có tác phẩm trong danh mục này.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {filtered.map((ast) => (
            <div key={ast.id} className="group overflow-hidden rounded-xl border border-slate-800 bg-[#0B1D3A]/70">
              <a href={ast.url} target="_blank" rel="noreferrer" className="block overflow-hidden bg-[#060D1A]">
                <img
                  src={ast.url}
                  alt={ast.title}
                  className="aspect-square w-full object-cover transition group-hover:scale-105"
                />
              </a>
              <div className="flex items-start justify-between gap-2 p-3">
                <div className="min-w-0">
                  <div className="truncate text-xs font-bold text-white">{ast.title}</div>
                  <div className="font-mono-tech text-[10px] text-[#1E96FC]">{CAT_LABELS[ast.category]}</div>
                </div>
                <button
                  onClick={() => handleDelete(ast.id)}
                  className="rounded p-1 text-slate-500 hover:text-rose-400"
                  title="Xóa khỏi kho"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
