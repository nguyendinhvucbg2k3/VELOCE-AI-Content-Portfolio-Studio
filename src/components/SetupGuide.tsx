import React, { useState } from 'react';
import { CheckCircle2, Cloud, KeyRound, Loader2, ShieldCheck } from 'lucide-react';
import { api } from '../api';
import { StudioStateResponse } from '../types';

export const SetupGuide: React.FC<{
  state: StudioStateResponse;
  onRefresh: () => Promise<void>;
}> = ({ state, onRefresh }) => {
  const [geminiApiKey, setGeminiApiKey] = useState('');
  const [fbPageId, setFbPageId] = useState(state.settings.fbPageId || '');
  const [fbPageAccessToken, setFbPageAccessToken] = useState('');
  const [fbAppId, setFbAppId] = useState(state.settings.fbAppId || '');
  const [fbAppSecret, setFbAppSecret] = useState('');
  const [shortToken, setShortToken] = useState('');
  const [publicBaseUrl, setPublicBaseUrl] = useState(state.settings.publicBaseUrl || '');
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [exchangedPages, setExchangedPages] = useState<any[]>([]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy('save');
    try {
      await api.saveSettings({
        geminiApiKey,
        fbPageId,
        fbPageAccessToken,
        fbAppId,
        fbAppSecret,
        publicBaseUrl,
      });
      setGeminiApiKey('');
      setFbPageAccessToken('');
      setFbAppSecret('');
      await onRefresh();
      setMessage('Đã lưu cấu hình thành công!');
    } catch (err: any) {
      setMessage(`Lỗi: ${err.message}`);
    } finally {
      setBusy(null);
    }
  };

  const handleTestFb = async () => {
    setBusy('test');
    try {
      const r = await api.testFacebook();
      if (r.ok) {
        setMessage(`Kết nối thành công Fanpage: ${r.page?.name} (ID: ${r.page?.id})!`);
      } else {
        setMessage(`Kết nối Facebook thất bại: ${r.error}`);
      }
    } finally {
      setBusy(null);
    }
  };

  const handleExchange = async () => {
    setBusy('exchange');
    try {
      const r = await api.exchangeFbToken({ appId: fbAppId, appSecret: fbAppSecret, shortToken });
      if (r.ok) {
        setExchangedPages(r.pages || []);
        setMessage('Đổi Token Vĩnh Viễn thành công! Chọn Fanpage bên dưới để tự động điền.');
      } else {
        setMessage(`Đổi token lỗi: ${r.error}`);
      }
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-800 pb-4">
        <div className="font-mono-tech text-xs tracking-widest text-[#1E96FC]">
          04 // ZERO-COST CLOUD SETUP &amp; API CREDENTIALS
        </div>
        <h1 className="mt-1 text-3xl font-bold text-white">CÀI ĐẶT GEMINI FREE, META API &amp; DEPLOY 0Đ</h1>
      </div>

      {message && (
        <div className="rounded-lg border border-[#1E96FC]/50 bg-[#1E96FC]/15 px-4 py-3 text-sm text-white">
          {message}
        </div>
      )}

      {/* Credentials Form */}
      <form onSubmit={handleSave} className="space-y-4 rounded-xl border border-slate-800 bg-[#0B1D3A]/80 p-5">
        <div className="flex items-center gap-2 font-display text-lg font-bold text-white">
          <KeyRound className="h-5 w-5 text-[#1E96FC]" /> Kết nối API (Gemini Free Tier + Meta Graph API)
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="font-mono-tech text-xs text-slate-400">
              GEMINI API KEY (GOOGLE AI STUDIO FREE — {state.settings.hasGeminiKey ? state.settings.geminiApiKeyMasked : 'CHƯA CÓ'})
            </label>
            <input
              type="password"
              value={geminiApiKey}
              onChange={(e) => setGeminiApiKey(e.target.value)}
              placeholder="AIzaSy... (Lấy miễn phí tại aistudio.google.com/apikey)"
              className="mt-1 w-full rounded-lg border border-slate-700 bg-[#060D1A] px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="font-mono-tech text-xs text-slate-400">PUBLIC BASE URL (SAU KHI DEPLOY RENDER)</label>
            <input
              value={publicBaseUrl}
              onChange={(e) => setPublicBaseUrl(e.target.value)}
              placeholder="https://veloce-ai-studio.onrender.com"
              className="mt-1 w-full rounded-lg border border-slate-700 bg-[#060D1A] px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="font-mono-tech text-xs text-slate-400">FACEBOOK PAGE ID</label>
            <input
              value={fbPageId}
              onChange={(e) => setFbPageId(e.target.value)}
              placeholder="VD: 104281928371923"
              className="mt-1 w-full rounded-lg border border-slate-700 bg-[#060D1A] px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="font-mono-tech text-xs text-slate-400">
              PERMANENT PAGE ACCESS TOKEN ({state.settings.hasFbToken ? state.settings.fbPageAccessTokenMasked : 'CHƯA CÓ'})
            </label>
            <input
              type="password"
              value={fbPageAccessToken}
              onChange={(e) => setFbPageAccessToken(e.target.value)}
              placeholder="EAA..."
              className="mt-1 w-full rounded-lg border border-slate-700 bg-[#060D1A] px-3 py-2 text-sm text-white"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="submit"
            disabled={busy === 'save'}
            className="flex items-center gap-2 rounded-lg bg-[#1E96FC] px-4 py-2 text-sm font-bold text-[#040811] hover:bg-[#3aa6ff]"
          >
            {busy === 'save' ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
            Lưu Cấu Hình
          </button>
          <button
            type="button"
            onClick={handleTestFb}
            disabled={busy === 'test'}
            className="flex items-center gap-2 rounded-lg border border-slate-700 bg-[#060D1A] px-4 py-2 text-sm font-semibold text-white hover:border-[#1E96FC]"
          >
            {busy === 'test' ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4 text-emerald-400" />}
            Kiểm tra kết nối Fanpage
          </button>
        </div>
      </form>

      {/* Built-in Never-Expiring Token Exchanger */}
      <div className="space-y-3 rounded-xl border border-slate-800 bg-[#0B1D3A]/60 p-5">
        <h3 className="font-display text-base font-bold text-white">
          CÔNG CỤ ĐỔI SHORT TOKEN → PAGE TOKEN VĨNH VIỄN (KHÔNG BAO GIỜ HẾT HẠN)
        </h3>
        <div className="grid gap-3 md:grid-cols-3">
          <input
            value={fbAppId}
            onChange={(e) => setFbAppId(e.target.value)}
            placeholder="Meta App ID"
            className="rounded-lg border border-slate-700 bg-[#060D1A] px-3 py-2 text-xs text-white"
          />
          <input
            type="password"
            value={fbAppSecret}
            onChange={(e) => setFbAppSecret(e.target.value)}
            placeholder="Meta App Secret"
            className="rounded-lg border border-slate-700 bg-[#060D1A] px-3 py-2 text-xs text-white"
          />
          <input
            type="password"
            value={shortToken}
            onChange={(e) => setShortToken(e.target.value)}
            placeholder="Short-Lived User Token từ Graph API Explorer"
            className="rounded-lg border border-slate-700 bg-[#060D1A] px-3 py-2 text-xs text-white"
          />
        </div>
        <button
          type="button"
          onClick={handleExchange}
          disabled={busy === 'exchange'}
          className="rounded-lg border border-[#1E96FC]/50 bg-[#1E96FC]/15 px-3 py-1.5 text-xs font-semibold text-[#1E96FC] hover:bg-[#1E96FC] hover:text-[#040811]"
        >
          Đổi sang Never-Expiring Page Token
        </button>

        {exchangedPages.length > 0 && (
          <div className="space-y-2 pt-2">
            {exchangedPages.map((pg) => (
              <div
                key={pg.id}
                className="flex items-center justify-between rounded-lg border border-emerald-500/30 bg-[#060D1A] px-3 py-2 text-xs"
              >
                <span>
                  <strong>{pg.name}</strong> (ID: {pg.id})
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setFbPageId(pg.id);
                    setFbPageAccessToken(pg.access_token);
                    setMessage(`Đã điền sẵn Page "${pg.name}" — hãy bấm "Lưu Cấu Hình" ở trên!`);
                  }}
                  className="rounded bg-emerald-500 px-2.5 py-1 font-bold text-[#040811]"
                >
                  Chọn Page này
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Step-by-step Free Setup Checklist */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-slate-800 bg-[#0B1D3A]/60 p-5 text-xs leading-relaxed text-slate-300">
          <div className="flex items-center gap-2 font-display text-sm font-bold text-[#1E96FC]">
            <Cloud className="h-4 w-4" /> BƯỚC 1–2: GEMINI FREE + META GRAPH API (5 PHÚT)
          </div>
          <ol className="mt-2 list-decimal space-y-1.5 pl-4">
            <li>
              <strong>Gemini API Key (0đ):</strong> Vào <code>aistudio.google.com/apikey</code> → đăng nhập tài khoản
              Google → bấm <strong>Create API Key</strong> → dán vào ô trên.
            </li>
            <li>
              <strong>Meta Developer App (0đ):</strong> Vào <code>developers.facebook.com/apps</code> → Create App →
              chọn <em>Other → Business</em>.
            </li>
            <li>
              Mở <code>developers.facebook.com/tools/explorer</code> → chọn App vừa tạo → thêm quyền{' '}
              <code>pages_manage_posts</code>, <code>pages_read_engagement</code>, <code>pages_show_list</code> → bấm{' '}
              <strong>Generate Access Token</strong>.
            </li>
            <li>
              Dán App ID, App Secret &amp; Token vào khung <strong>Đổi Token Vĩnh Viễn</strong> ở trên để lấy Page Token
              chạy quanh năm không hết hạn.
            </li>
          </ol>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#0B1D3A]/60 p-5 text-xs leading-relaxed text-slate-300">
          <div className="flex items-center gap-2 font-display text-sm font-bold text-emerald-400">
            <Cloud className="h-4 w-4" /> BƯỚC 3–4: DEPLOY CLOUD 0Đ (RENDER + SUPABASE + GH ACTIONS)
          </div>
          <ol className="mt-2 list-decimal space-y-1.5 pl-4">
            <li>
              <strong>Supabase Free:</strong> Tạo project tại <code>supabase.com</code> → chạy file{' '}
              <code>supabase/schema.sql</code> trong SQL Editor → lấy <code>SUPABASE_URL</code> &amp;{' '}
              <code>SUPABASE_SERVICE_KEY</code>.
            </li>
            <li>
              <strong>Render Free:</strong> Đẩy folder <code>veloce-ai-studio</code> lên GitHub → vào{' '}
              <code>render.com</code> → New Blueprint (tự đọc <code>render.yaml</code>) → điền các biến môi trường.
            </li>
            <li>
              <strong>GitHub Actions Cron (0đ):</strong> Trong repo GitHub → Settings → Secrets → thêm{' '}
              <code>VELOCE_STUDIO_URL</code> (link Render) và <code>CRON_SECRET</code>. Hệ thống sẽ tự tạo nháp sáng Chủ
              Nhật &amp; tự đăng bài Thứ 2/4/6 đúng giờ!
            </li>
          </ol>
        </div>
      </div>
    </div>
  );
};
