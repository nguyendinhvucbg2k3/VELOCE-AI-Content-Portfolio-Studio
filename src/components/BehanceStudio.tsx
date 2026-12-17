import React, { useState } from 'react';
import {
  Download,
  ExternalLink,
  Layers,
  Loader2,
  Sparkles,
  Upload,
  Wand2,
} from 'lucide-react';
import { api } from '../api';
import { BehanceProject, BehanceRecommendation, StudioStateResponse } from '../types';

export const BehanceStudio: React.FC<{
  state: StudioStateResponse;
  onRefresh: () => Promise<void>;
}> = ({ state, onRefresh }) => {
  const [filter, setFilter] = useState<'ALL' | BehanceRecommendation>('ALL');
  const [selectedId, setSelectedId] = useState<string>(state.behanceProjects[0]?.id || '');
  const [busy, setBusy] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 4000);
  };

  const projects = [...state.behanceProjects]
    .sort((a, b) => a.recommendedOrder - b.recommendedOrder)
    .filter((p) => (filter === 'ALL' ? true : p.recommendation === filter));

  const selected: BehanceProject | undefined =
    state.behanceProjects.find((p) => p.id === selectedId) || projects[0];

  const handleRender = async (id: string) => {
    setBusy(`render-${id}`);
    try {
      await api.renderBehance(id);
      await onRefresh();
      showToast('Đã render đủ 6 Modules chuẩn Master Format Hybrid (Agency + Dark Veloce)!');
    } catch (e: any) {
      showToast(`Lỗi render: ${e.message}`);
    } finally {
      setBusy(null);
    }
  };

  const handleAiEnhance = async (id: string) => {
    setBusy(`ai-${id}`);
    try {
      await api.aiEnhanceBehance(id);
      await onRefresh();
      showToast('AI đã tối ưu hóa Tiêu đề, Brief, Concept & SEO Tags song ngữ!');
    } catch (e: any) {
      showToast(`Lỗi AI: ${e.message}`);
    } finally {
      setBusy(null);
    }
  };

  const handleBatchTop6 = async () => {
    setBusy('batch-top6');
    try {
      const r = await api.batchRenderTop6();
      await onRefresh();
      showToast(`Đã render hàng loạt ${r.count} dự án Top 6 chuẩn Master Format!`);
    } catch (e: any) {
      showToast(`Lỗi: ${e.message}`);
    } finally {
      setBusy(null);
    }
  };

  const handleUpload = async (id: string, files: FileList | null) => {
    if (!files || files.length === 0) return;
    setBusy(`upload-${id}`);
    try {
      await api.uploadBehanceAssets(id, files);
      await api.renderBehance(id);
      await onRefresh();
      showToast('Đã tải ảnh gốc lên và tự động lồng vào khung Cover + Showcase 1400px!');
    } catch (e: any) {
      showToast(`Lỗi upload: ${e.message}`);
    } finally {
      setBusy(null);
    }
  };

  const recBadge = (rec: BehanceRecommendation) => {
    const map = {
      FEATURE_TOP6: 'bg-[#1E96FC]/20 text-[#1E96FC] border-[#1E96FC]/40',
      KEEP_REDESIGN: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
      MERGE_ARCHIVE: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
      HIDE_DRAFT: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
    };
    const label = {
      FEATURE_TOP6: 'TOP 6 GHIM ĐẦU',
      KEEP_REDESIGN: 'GIỮ & REDESIGN',
      MERGE_ARCHIVE: 'GỘP ARCHIVE',
      HIDE_DRAFT: 'KHUYÊN ẨN',
    };
    return (
      <span className={`rounded border px-2 py-0.5 font-mono-tech text-[10px] ${map[rec]}`}>
        {label[rec]}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="font-mono-tech text-xs tracking-widest text-[#1E96FC]">
            03 // BEHANCE 32-PROJECT UNIFIED REDESIGN (HYBRID AGENCY + VELOCE DARK)
          </div>
          <h1 className="mt-1 text-3xl font-bold text-white">
            QUY CHUẨN 32 DỰ ÁN VỀ 1 MASTER FORMAT DUY NHẤT
          </h1>
        </div>
        <button
          onClick={handleBatchTop6}
          disabled={busy === 'batch-top6'}
          className="flex items-center gap-2 rounded-lg bg-[#1E96FC] px-4 py-2.5 text-sm font-bold text-[#040811] hover:bg-[#3aa6ff] disabled:opacity-60"
        >
          {busy === 'batch-top6' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Layers className="h-4 w-4" />}
          Render Hàng Loạt Top 6 Dự Án
        </button>
      </div>

      {toast && (
        <div className="rounded-lg border border-[#1E96FC]/50 bg-[#1E96FC]/15 px-4 py-3 text-sm text-white">
          {toast}
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            ['ALL', `Tất cả (${state.behanceProjects.length})`],
            ['FEATURE_TOP6', 'Top 6 Ghim Đầu (6)'],
            ['KEEP_REDESIGN', 'Giữ & Redesign'],
            ['MERGE_ARCHIVE', 'Nên Gộp Archive'],
            ['HIDE_DRAFT', 'Khuyên Ẩn (3)'],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            className={`rounded-lg px-3 py-1.5 font-mono-tech text-xs transition ${
              filter === key
                ? 'bg-[#1E96FC] font-bold text-[#040811]'
                : 'border border-slate-800 bg-[#0B1D3A] text-slate-300 hover:border-[#1E96FC]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Split View: 32-Project Ordered List + Master Format Designer */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left List */}
        <div className="max-h-[760px] space-y-2 overflow-y-auto pr-1 lg:col-span-5">
          {projects.map((p) => (
            <button
              key={p.id}
              onClick={() => setSelectedId(p.id)}
              className={`w-full rounded-xl border p-3.5 text-left transition ${
                selected?.id === p.id
                  ? 'border-[#1E96FC] bg-[#0B1D3A]'
                  : 'border-slate-800 bg-[#0B1D3A]/40 hover:border-slate-600'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono-tech text-xs font-semibold text-[#1E96FC]">
                  #{String(p.recommendedOrder).padStart(2, '0')} • {p.code}
                </span>
                {recBadge(p.recommendation)}
              </div>
              <div className="mt-1.5 text-sm font-bold text-white">{p.standardizedTitleEN}</div>
              <div className="mt-0.5 text-xs text-slate-400">Gốc: {p.originalTitle}</div>
              <div className="mt-2 flex items-center justify-between font-mono-tech text-[11px] text-slate-400">
                <span>
                  Score: <strong className="text-white">{p.score}/10</strong> • {p.views} views
                </span>
                <span className={p.status === 'REDESIGNED' ? 'text-emerald-400' : 'text-slate-500'}>
                  {p.status}
                </span>
              </div>
            </button>
          ))}
        </div>

        {/* Right Detail & Master Format Generator */}
        {selected && (
          <div className="space-y-5 rounded-xl border border-slate-800 bg-[#0B1D3A]/70 p-5 lg:col-span-7">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono-tech text-xs text-[#1E96FC]">{selected.code}</span>
                  {recBadge(selected.recommendation)}
                </div>
                <h2 className="mt-1 font-display text-xl font-bold text-white">
                  {selected.standardizedTitleEN}
                </h2>
                <p className="text-sm text-[#C8D4E3]">{selected.standardizedTitleVN}</p>
              </div>
              <a
                href={selected.url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1 rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-300 hover:border-[#1E96FC] hover:text-white"
              >
                Bài gốc <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>

            {/* Audit Notes */}
            <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
              <strong className="font-mono-tech">AUDIT NOTES:</strong>
              <ul className="mt-1 list-disc pl-4">
                {selected.auditIssues.map((iss, i) => (
                  <li key={i}>{iss}</li>
                ))}
              </ul>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => handleAiEnhance(selected.id)}
                disabled={busy === `ai-${selected.id}`}
                className="flex items-center gap-1.5 rounded-lg border border-[#1E96FC]/50 bg-[#1E96FC]/15 px-3 py-2 text-xs font-semibold text-[#1E96FC] hover:bg-[#1E96FC] hover:text-[#040811]"
              >
                {busy === `ai-${selected.id}` ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Wand2 className="h-3.5 w-3.5" />
                )}
                AI Tối ưu Song ngữ
              </button>

              <label className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-700 bg-[#060D1A] px-3 py-2 text-xs font-semibold text-white hover:border-[#1E96FC]">
                <Upload className="h-3.5 w-3.5 text-[#1E96FC]" />
                Tải ảnh 2D gốc ({selected.uploadedAssets.length})
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleUpload(selected.id, e.target.files)}
                />
              </label>

              <button
                onClick={() => handleRender(selected.id)}
                disabled={busy === `render-${selected.id}`}
                className="flex items-center gap-1.5 rounded-lg bg-[#1E96FC] px-3 py-2 text-xs font-bold text-[#040811] hover:bg-[#3aa6ff]"
              >
                {busy === `render-${selected.id}` ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Sparkles className="h-3.5 w-3.5" />
                )}
                Render 6 Modules Master Format
              </button>

              <a
                href={`/api/behance/projects/${selected.id}/export-zip`}
                className="flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-2 text-xs font-bold text-[#040811] hover:bg-emerald-400"
              >
                <Download className="h-3.5 w-3.5" /> Tải ZIP Đăng Behance
              </a>
            </div>

            {/* Bilingual Brief & Concept */}
            <div className="grid gap-3 md:grid-cols-2">
              <div className="rounded-lg bg-[#060D1A] p-3 text-xs">
                <div className="font-mono-tech text-[#1E96FC]">[VI] BRIEF &amp; CONCEPT</div>
                <p className="mt-1.5 text-slate-200">{selected.briefVN}</p>
                <p className="mt-2 text-slate-400">{selected.conceptVN}</p>
              </div>
              <div className="rounded-lg bg-[#060D1A] p-3 text-xs">
                <div className="font-mono-tech text-slate-400">[EN] BRIEF &amp; CONCEPT</div>
                <p className="mt-1.5 text-slate-200">{selected.briefEN}</p>
                <p className="mt-2 text-slate-400">{selected.conceptEN}</p>
              </div>
            </div>

            {/* Rendered 6 Modules Preview */}
            <div>
              <div className="font-mono-tech text-xs text-slate-400">
                MASTER FORMAT PREVIEW (00_COVER 1616×1264 + 01..05 MODULES 1400PX)
              </div>
              {selected.renderedModules.length === 0 ? (
                <div className="mt-2 rounded-lg border border-dashed border-slate-700 bg-[#060D1A] p-8 text-center text-xs text-slate-400">
                  Bấm <strong>"Render 6 Modules Master Format"</strong> để xem trước toàn bộ Cover 4:3 (không cắt chữ)
                  và 5 module trình bày chuẩn Agency + Dark Veloce 2026.
                </div>
              ) : (
                <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {selected.renderedModules.map((url, idx) => (
                    <a
                      key={idx}
                      href={url}
                      target="_blank"
                      rel="noreferrer"
                      className="overflow-hidden rounded-lg border border-slate-700 bg-[#060D1A] hover:border-[#1E96FC]"
                    >
                      <img src={url} alt={`Module ${idx}`} className="h-36 w-full object-cover" />
                      <div className="px-2 py-1 font-mono-tech text-[10px] text-slate-300">
                        {idx === 0 ? '00_Cover (4:3 Safe)' : `0${idx}_Module (1400px)`}
                      </div>
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
