import React, { useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  Calendar,
  Film,
  Grid3X3,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  Loader2,
  Settings,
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
import { Cute3DStudioHub } from './components/Cute3DStudioHub';
import { StudioThemeMode } from './components/LiveCute3DStage';

type TabKey = 'cute3d' | 'audit' | 'matrix' | 'assets' | 'facebook' | 'insights' | 'behance' | 'setup';

const THEME_SHELL: Record<
  StudioThemeMode,
  { page: string; header: string; brandText: string; navIdle: string }
> = {
  'pastel-clay': {
    page: 'bg-gradient-to-br from-[#F0F9FF] via-[#FFF9F2] to-[#FFF1F5] text-slate-900',
    header: 'border-sky-200/80 bg-white/85 text-slate-900',
    brandText: 'text-slate-900',
    navIdle: 'text-slate-600 hover:bg-sky-100 hover:text-slate-900',
  },
  'sakura-kawaii': {
    page: 'bg-gradient-to-br from-[#FFF0F6] via-[#FFF9FA] to-[#FEF3C7] text-rose-950',
    header: 'border-pink-200/80 bg-white/85 text-rose-950',
    brandText: 'text-rose-950',
    navIdle: 'text-rose-800/80 hover:bg-pink-100 hover:text-rose-950',
  },
  'veloce-midnight': {
    page: 'veloce-grid-bg text-[#F0F6FC]',
    header: 'border-slate-800/80 bg-[#040811]/90 text-white',
    brandText: 'text-white',
    navIdle: 'text-slate-300 hover:bg-[#0B1D3A] hover:text-white',
  },
};

export default function App() {
  const [tab, setTab] = useState<TabKey>('cute3d');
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
      setError(e.message || 'Không thể kết nối máy chủ VELOCE Studio');
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const navItems: { key: TabKey; label: string; icon: React.ReactNode }[] = [
    { key: 'cute3d', label: '3D Cute & Antigravity', icon: <Film className="h-4 w-4" /> },
    { key: 'facebook', label: 'Studio Bài Đăng', icon: <Calendar className="h-4 w-4" /> },
    { key: 'matrix', label: 'Quy hoạch', icon: <Grid3X3 className="h-4 w-4" /> },
    { key: 'assets', label: 'Kho Tác phẩm', icon: <ImageIcon className="h-4 w-4" /> },
    { key: 'insights', label: 'Insights & Comment', icon: <BarChart3 className="h-4 w-4" /> },
    { key: 'behance', label: 'Behance 32', icon: <Layers className="h-4 w-4" /> },
    { key: 'audit', label: 'Audit', icon: <LayoutDashboard className="h-4 w-4" /> },
    { key: 'setup', label: 'Cài đặt', icon: <Settings className="h-4 w-4" /> },
  ];

  const shell = THEME_SHELL[theme];

  return (
    <div className={`min-h-screen transition-colors duration-300 ${shell.page}`}>
      <header className={`sticky top-0 z-20 border-b backdrop-blur ${shell.header}`}>
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#0066D6] to-[#1E96FC] font-display text-xl font-bold text-white shadow-sm">
              A
            </div>
            <div>
              <div className={`font-display text-base font-extrabold tracking-wide ${shell.brandText}`}>
                ANTIGRAVITY × VELOCE v4.5
              </div>
              <div className="font-mono-tech text-[10px] font-bold tracking-widest text-[#0066D6]">
                PRIMARY AGENT: ANTIGRAVITY • 3D CUTE • FB + LINKEDIN
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Live UI + 3D Theme Switcher */}
            <div className="flex items-center gap-1 rounded-xl border border-slate-300/60 bg-black/5 p-1 text-[11px] font-bold">
              <button
                onClick={() => changeTheme('pastel-clay')}
                className={`rounded-lg px-2 py-1 transition ${
                  theme === 'pastel-clay' ? 'bg-[#1E96FC] text-white shadow-sm' : 'opacity-70 hover:opacity-100'
                }`}
              >
                ☁️ Pastel
              </button>
              <button
                onClick={() => changeTheme('sakura-kawaii')}
                className={`rounded-lg px-2 py-1 transition ${
                  theme === 'sakura-kawaii' ? 'bg-pink-500 text-white shadow-sm' : 'opacity-70 hover:opacity-100'
                }`}
              >
                🌸 Sakura
              </button>
              <button
                onClick={() => changeTheme('veloce-midnight')}
                className={`rounded-lg px-2 py-1 transition ${
                  theme === 'veloce-midnight' ? 'bg-slate-800 text-sky-300 shadow-sm' : 'opacity-70 hover:opacity-100'
                }`}
              >
                🌙 Dark
              </button>
            </div>

            <nav className="flex flex-wrap gap-1">
              {navItems.map((item) => (
                <button
                  key={item.key}
                  onClick={() => setTab(item.key)}
                  className={`flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-bold transition ${
                    tab === item.key
                      ? 'bg-[#1E96FC] text-white shadow-sm'
                      : shell.navIdle
                  }`}
                >
                  {item.icon}
                  {item.label}
                </button>
              ))}
            </nav>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6">
        {error && (
          <div className="mb-4 rounded-2xl border border-rose-400/50 bg-rose-500/15 p-4 text-sm font-medium text-rose-700 dark:text-rose-200">
            {error}
          </div>
        )}

        {!state ? (
          <div className="flex h-64 items-center justify-center gap-3 opacity-70">
            <Loader2 className="h-6 w-6 animate-spin text-[#1E96FC]" />
            Antigravity đang khởi động VELOCE 3D Studio...
          </div>
        ) : (
          <>
            {tab === 'cute3d' && <Cute3DStudioHub state={state} onRefresh={load} theme={theme} />}
            {tab === 'facebook' && <FacebookStudio state={state} onRefresh={load} />}
            {tab === 'matrix' && (
              <ContentMatrix state={state} onRefresh={load} onGoFacebook={() => setTab('facebook')} />
            )}
            {tab === 'assets' && <AssetLibrary state={state} onRefresh={load} />}
            {tab === 'insights' && <FanpageInsights />}
            {tab === 'behance' && <BehanceStudio state={state} onRefresh={load} />}
            {tab === 'audit' && <OverviewAudit state={state} onGoTab={setTab} />}
            {tab === 'setup' && <SetupGuide state={state} onRefresh={load} />}
          </>
        )}
      </main>
    </div>
  );
}
