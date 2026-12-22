import React, { useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  Calendar,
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

type TabKey = 'audit' | 'matrix' | 'assets' | 'facebook' | 'insights' | 'behance' | 'setup';

export default function App() {
  const [tab, setTab] = useState<TabKey>('facebook');
  const [state, setState] = useState<StudioStateResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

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
    { key: 'facebook', label: 'Studio Đa Sắc', icon: <Calendar className="h-4 w-4" /> },
    { key: 'matrix', label: 'Quy hoạch 5 Trụ cột', icon: <Grid3X3 className="h-4 w-4" /> },
    { key: 'assets', label: 'Kho Tác phẩm', icon: <ImageIcon className="h-4 w-4" /> },
    { key: 'insights', label: 'Insights & Comment', icon: <BarChart3 className="h-4 w-4" /> },
    { key: 'behance', label: 'Behance 32', icon: <Layers className="h-4 w-4" /> },
    { key: 'audit', label: 'Audit', icon: <LayoutDashboard className="h-4 w-4" /> },
    { key: 'setup', label: 'Cài đặt', icon: <Settings className="h-4 w-4" /> },
  ];

  return (
    <div className="veloce-grid-bg min-h-screen text-[#F0F6FC]">
      <header className="sticky top-0 z-20 border-b border-slate-800/80 bg-[#040811]/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-[#0066D6] to-[#1E96FC] font-display text-xl font-bold text-[#040811]">
              V
            </div>
            <div>
              <div className="font-display text-lg font-bold tracking-wider text-white">VELOCE STUDIO v3</div>
              <div className="font-mono-tech text-[10px] tracking-widest text-[#1E96FC]">
                ART-FIRST MULTI-STYLE // 2D GRAPHIC DESIGN
              </div>
            </div>
          </div>

          <nav className="flex flex-wrap gap-1">
            {navItems.map((item) => (
              <button
                key={item.key}
                onClick={() => setTab(item.key)}
                className={`flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-semibold transition ${
                  tab === item.key
                    ? 'bg-[#1E96FC] text-[#040811]'
                    : 'text-slate-300 hover:bg-[#0B1D3A] hover:text-white'
                }`}
              >
                {item.icon}
                {item.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6">
        {error && (
          <div className="mb-4 rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200">
            {error}
          </div>
        )}

        {!state ? (
          <div className="flex h-64 items-center justify-center gap-3 text-slate-400">
            <Loader2 className="h-6 w-6 animate-spin text-[#1E96FC]" />
            Đang tải VELOCE AI Studio v3...
          </div>
        ) : (
          <>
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
