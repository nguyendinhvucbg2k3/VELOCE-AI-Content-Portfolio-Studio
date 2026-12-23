import React, { useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  Calendar,
  ChevronDown,
  Grid3X3,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  Loader2,
  PauseCircle,
  PlayCircle,
  Settings,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { api } from './api';
import { StudioStateResponse } from './types';
import { OverviewAudit } from './components/OverviewAudit';
import { FacebookStudio } from './components/FacebookStudio';
import { BehanceStudio } from './components/BehanceStudio';
import { SetupGuide } from './components/SetupGuide';
import { FanpageInsights } from './components/FanpageInsights';
import { AssetLibrary } from './components/AssetLibrary';
import { ContentMatrix } from './components/ContentMatrix';
import { AntigravityStudioV5 } from './components/AntigravityStudioV5';
import { StudioThemeMode } from './components/LiveCute3DStage';

type TabKey = 'v5' | 'audit' | 'matrix' | 'assets' | 'facebook' | 'insights' | 'behance' | 'setup';

const THEME_SHELL: Record<
  StudioThemeMode,
  { page: string; header: string; brandText: string; menuBg: string }
> = {
  'pastel-clay': {
    page: 'bg-gradient-to-br from-[#EAF6FF] via-[#FFFBF5] to-[#FFEFF4] text-slate-900',
    header: 'border-slate-900/10 bg-white/85 text-slate-900',
    brandText: 'text-slate-900',
    menuBg: 'bg-white border-slate-900/15 text-slate-800',
  },
  'sakura-kawaii': {
    page: 'bg-gradient-to-br from-[#FFEBF2] via-[#FFF9FA] to-[#FEF6DA] text-rose-950',
    header: 'border-rose-900/10 bg-white/85 text-rose-950',
    brandText: 'text-rose-950',
    menuBg: 'bg-white border-rose-200 text-rose-950',
  },
  'veloce-midnight': {
    page: 'veloce-grid-bg text-[#F0F6FC]',
    header: 'border-slate-800/80 bg-[#050B18]/90 text-white',
    brandText: 'text-white',
    menuBg: 'bg-[#0B1D3A] border-slate-700 text-slate-100',
  },
};

export default function App() {
  const [tab, setTab] = useState<TabKey>('v5');
  const [showToolsMenu, setShowToolsMenu] = useState(false);
  const [togglingAuto, setTogglingAuto] = useState(false);
  const [theme, setTheme] = useState<StudioThemeMode>(() => {
    const saved = typeof window !== 'undefined' ? window.localStorage.getItem('veloce_theme') : null;
    return saved === 'sakura-kawaii' || saved === 'veloce-midnight' ? saved : 'pastel-clay';
  });
  const [state, setState] = useState<StudioStateResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const changeTheme = (next: StudioThemeMode) => {
    setTheme(next);
    try {
      window.localStorage.setItem('veloce_theme', next);
    } catch {
      // ignore
    }
  };

  const load = useCallback(async () => {
    try {
      const data = await api.getState();
      setState(data);
      setError(null);
    } catch (e: any) {
      setError(e.message || 'Không thể kết nối máy chủ Antigravity × VELOCE Studio');
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const autoPilotOn = state?.settings.autoPilotEnabled !== false;

  async function handleKillSwitch() {
    setTogglingAuto(true);
    try {
      await api.toggleAutoPilot(!autoPilotOn);
      await load();
    } finally {
      setTogglingAuto(false);
    }
  }

  const secondaryTools: { key: TabKey; label: string; icon: React.ReactNode }[] = [
    { key: 'facebook', label: 'Studio Bài Đăng Chi Tiết', icon: <Calendar className="h-4 w-4" /> },
    { key: 'matrix', label: 'Quy hoạch Chủ đề', icon: <Grid3X3 className="h-4 w-4" /> },
    { key: 'assets', label: 'Kho Tác phẩm', icon: <ImageIcon className="h-4 w-4" /> },
    { key: 'insights', label: 'Insights & Comment', icon: <BarChart3 className="h-4 w-4" /> },
    { key: 'behance', label: 'Behance 32 Redesign', icon: <Layers className="h-4 w-4" /> },
    { key: 'audit', label: 'Audit Hệ thống', icon: <LayoutDashboard className="h-4 w-4" /> },
    { key: 'setup', label: 'Cài đặt API (FB / Gemini)', icon: <Settings className="h-4 w-4" /> },
  ];

  const shell = THEME_SHELL[theme];

  return (
    <div className={`min-h-screen transition-colors duration-300 ${shell.page}`}>
      <header className={`sticky top-0 z-30 border-b backdrop-blur-md ${shell.header}`}>
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          {/* Brand Logo Button (Returns to Cute 3D Home) */}
          <button
            onClick={() => {
              setTab('v5');
              setShowToolsMenu(false);
            }}
            className="flex items-center gap-3 text-left"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl border-2 border-slate-900 bg-gradient-to-br from-[#1E96FC] to-[#FF7597] font-display text-xl font-black text-white shadow-sm">
              A
            </div>
            <div>
              <div className={`flex items-center gap-1.5 text-base font-black tracking-tight ${shell.brandText}`}>
                ANTIGRAVITY × VELOCE
                <span className="rounded-full bg-[#FFD166] px-2 py-0.5 text-[10px] font-black text-slate-900">
                  v5 CUTE
                </span>
              </div>
              <div className="text-[11px] font-bold text-[#0066D6]">
                Neon Medium Orchestrator • 3D Chibi Auto-Pilot
              </div>
            </div>
          </button>

          {/* Clean Modern Action Bar: Kill Switch + 3 Themes + Secondary Tools Dropdown */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Master Full-Auto / Emergency Kill Switch */}
            <button
              onClick={handleKillSwitch}
              disabled={togglingAuto || !state}
              className={`inline-flex items-center gap-1.5 rounded-full border-2 border-slate-900 px-3.5 py-1.5 text-xs font-black shadow-sm transition hover:-translate-y-0.5 ${
                autoPilotOn
                  ? 'bg-emerald-400 text-slate-950 hover:bg-emerald-300'
                  : 'bg-rose-500 text-white hover:bg-rose-400'
              }`}
              title="Bấm để tạm dừng khẩn cấp hoặc bật lại tự động 100%"
            >
              {autoPilotOn ? <PlayCircle className="h-4 w-4" /> : <PauseCircle className="h-4 w-4" />}
              {autoPilotOn ? 'TỰ ĐỘNG 100%: BẬT' : 'ĐANG TẠM DỪNG KHẨN CẤP'}
            </button>

            {/* 3 Live Cute Themes */}
            <div className="flex items-center gap-1 rounded-full border border-slate-400/30 bg-black/5 p-1 text-[11px] font-black">
              <button
                onClick={() => changeTheme('pastel-clay')}
                className={`rounded-full px-2.5 py-1 transition ${
                  theme === 'pastel-clay' ? 'bg-[#1E96FC] text-white shadow-sm' : 'opacity-70 hover:opacity-100'
                }`}
              >
                ☁️ Pastel
              </button>
              <button
                onClick={() => changeTheme('sakura-kawaii')}
                className={`rounded-full px-2.5 py-1 transition ${
                  theme === 'sakura-kawaii' ? 'bg-pink-500 text-white shadow-sm' : 'opacity-70 hover:opacity-100'
                }`}
              >
                🌸 Sakura
              </button>
              <button
                onClick={() => changeTheme('veloce-midnight')}
                className={`rounded-full px-2.5 py-1 transition ${
                  theme === 'veloce-midnight' ? 'bg-slate-800 text-sky-300 shadow-sm' : 'opacity-70 hover:opacity-100'
                }`}
              >
                🌙 Night
              </button>
            </div>

            {/* Secondary Technical Tools Dropdown */}
            <div className="relative">
              <button
                onClick={() => setShowToolsMenu(!showToolsMenu)}
                className={`inline-flex items-center gap-1.5 rounded-full border-2 px-3 py-1.5 text-xs font-black transition ${
                  tab !== 'v5'
                    ? 'border-slate-900 bg-[#1E96FC] text-white'
                    : theme === 'veloce-midnight'
                    ? 'border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
                    : 'border-slate-900/20 bg-white text-slate-800 hover:bg-slate-100'
                }`}
              >
                <Wrench className="h-3.5 w-3.5" />
                Công cụ
                <ChevronDown className="h-3.5 w-3.5" />
              </button>

              {showToolsMenu && (
                <div
                  className={`absolute right-0 mt-2 w-56 rounded-2xl border-2 p-2 shadow-xl ${shell.menuBg}`}
                >
                  <button
                    onClick={() => {
                      setTab('v5');
                      setShowToolsMenu(false);
                    }}
                    className={`flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-extrabold transition ${
                      tab === 'v5' ? 'bg-[#1E96FC] text-white' : 'hover:bg-black/5'
                    }`}
                  >
                    <Sparkles className="h-4 w-4" /> Phòng 3D Cute (Trang chính)
                  </button>
                  <div className="my-1 border-t border-slate-300/30" />
                  {secondaryTools.map((t) => (
                    <button
                      key={t.key}
                      onClick={() => {
                        setTab(t.key);
                        setShowToolsMenu(false);
                      }}
                      className={`flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-bold transition ${
                        tab === t.key ? 'bg-[#1E96FC] text-white' : 'hover:bg-black/5'
                      }`}
                    >
                      {t.icon}
                      {t.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6">
        {error && (
          <div className="mb-4 rounded-2xl border-2 border-rose-400 bg-rose-500/15 p-4 text-sm font-bold text-rose-700 dark:text-rose-200">
            {error}
          </div>
        )}

        {!state ? (
          <div className="flex h-64 items-center justify-center gap-3 opacity-75">
            <Loader2 className="h-6 w-6 animate-spin text-[#1E96FC]" />
            Sếp Antigravity đang đánh thức 5 bé 3D...
          </div>
        ) : (
          <>
            {tab === 'v5' && <AntigravityStudioV5 state={state} onRefresh={load} theme={theme} />}
            {tab === 'facebook' && <FacebookStudio state={state} onRefresh={load} />}
            {tab === 'matrix' && (
              <ContentMatrix state={state} onRefresh={load} onGoFacebook={() => setTab('facebook')} />
            )}
            {tab === 'assets' && <AssetLibrary state={state} onRefresh={load} />}
            {tab === 'insights' && <FanpageInsights />}
            {tab === 'behance' && <BehanceStudio state={state} onRefresh={load} />}
            {tab === 'audit' && <OverviewAudit state={state} onGoTab={(k) => setTab(k as TabKey)} />}
            {tab === 'setup' && <SetupGuide state={state} onRefresh={load} />}
          </>
        )}
      </main>
    </div>
  );
}
