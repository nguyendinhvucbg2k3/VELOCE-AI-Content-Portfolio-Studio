import React, { useState } from 'react';
import { AlertTriangle, Check, Copy, ExternalLink, Sparkles } from 'lucide-react';
import { StudioStateResponse } from '../types';

const OPTIMIZED_FB_BIO = `VELOCE — 2D Graphic Designer • Brand Identity & Visual Systems
⚡ Key Visual • Brand Identity • Social Media Kit • E-Commerce Design
🎯 Phục vụ từ cá nhân đến doanh nghiệp | Built for Real-Time.
📩 Booking & Collab: thacnguyendinhvu.media@gmail.com | (+84) 376.203.855
🎨 Portfolio: behance.net/TNDVVeloce`;

const OPTIMIZED_BEHANCE_BIO = `VELOCE (Thạc Nguyễn Đình Vũ) — 2D Graphic Designer | Built for Real-Time.

[EN] I'm a 2D Graphic Designer specializing in Brand Identity, Key Visuals, Broadcast/Social Media Systems, and high-conversion E-Commerce Graphics — partnering with individuals, esports organizations, and businesses to turn complex briefs into sharp, memorable visual systems.

[VI] Tôi là 2D Graphic Designer chuyên về Nhận diện thương hiệu, Key Visual sự kiện/giải đấu, hệ thống Social Media và ấn phẩm quảng cáo chuyển đổi cao — đồng hành cùng khách hàng từ cá nhân đến doanh nghiệp với tiêu chuẩn lưới chặt chẽ và tốc độ thực chiến.

Open for Freelance & Commercial Projects:
• Email: thacnguyendinhvu.media@gmail.com
• Facebook: facebook.com/velocemedia.tndv
• Web: veloce-portfolio-xi.vercel.app`;

export const OverviewAudit: React.FC<{ state: StudioStateResponse; onGoTab: (t: any) => void }> = ({
  state,
  onGoTab,
}) => {
  const [copied, setCopied] = useState<string | null>(null);

  const copyText = (key: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(null), 1800);
  };

  const top6 = state.behanceProjects.filter((p) => p.recommendation === 'FEATURE_TOP6').length;
  const redesigned = state.behanceProjects.filter((p) => p.status === 'REDESIGNED').length;
  const pendingFb = state.posts.filter((p) => p.status === 'PENDING_REVIEW').length;
  const approvedFb = state.posts.filter((p) => p.status === 'APPROVED').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="font-mono-tech text-xs tracking-widest text-[#1E96FC]">
            01 // LIVE PROFILE AUDIT &amp; QUICK WINS
          </div>
          <h1 className="mt-1 text-3xl font-bold tracking-wide text-white">
            BÁO CÁO TỐI ƯU FACEBOOK &amp; BEHANCE
          </h1>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => onGoTab('facebook')}
            className="rounded-lg bg-[#1E96FC] px-4 py-2 text-sm font-semibold text-[#040811] hover:bg-[#3aa6ff]"
          >
            Mở Facebook Auto Studio
          </button>
          <button
            onClick={() => onGoTab('behance')}
            className="rounded-lg border border-slate-700 bg-[#0B1D3A] px-4 py-2 text-sm font-semibold text-white hover:border-[#1E96FC]"
          >
            Chuẩn hóa 32 Dự án Behance
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <div className="rounded-xl border border-slate-800 bg-[#0B1D3A]/80 p-4">
          <div className="font-mono-tech text-xs text-slate-400">BEHANCE PROJECTS</div>
          <div className="mt-1 font-display text-3xl font-bold text-white">
            {state.behanceProjects.length}
          </div>
          <div className="text-xs text-[#1E96FC]">Top {top6} đề xuất ghim đầu • {redesigned} đã render</div>
        </div>
        <div className="rounded-xl border border-slate-800 bg-[#0B1D3A]/80 p-4">
          <div className="font-mono-tech text-xs text-slate-400">FB WEEKLY QUEUE</div>
          <div className="mt-1 font-display text-3xl font-bold text-white">{state.posts.length}</div>
          <div className="text-xs text-amber-400">{pendingFb} chờ duyệt • {approvedFb} đã duyệt</div>
        </div>
        <div className="rounded-xl border border-slate-800 bg-[#0B1D3A]/80 p-4">
          <div className="font-mono-tech text-xs text-slate-400">GEMINI AI ENGINE</div>
          <div className="mt-1 font-display text-xl font-bold text-white">
            {state.settings.hasGeminiKey ? 'ĐÃ KẾT NỐI' : 'CHƯA NHẬP KEY'}
          </div>
          <div className="text-xs text-slate-400">Free Tier • gemini-3.8-flash</div>
        </div>
        <div className="rounded-xl border border-slate-800 bg-[#0B1D3A]/80 p-4">
          <div className="font-mono-tech text-xs text-slate-400">META GRAPH API</div>
          <div className="mt-1 font-display text-xl font-bold text-white">
            {state.settings.hasFbToken ? 'SẴN SÀNG ĐĂNG' : 'CẦN SETUP'}
          </div>
          <div className="text-xs text-slate-400">
            Storage: {state.cloudStorage ? 'Supabase Cloud' : 'Local Mode'}
          </div>
        </div>
      </div>

      {/* Critical Audit Findings */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-amber-500/30 bg-[#0B1D3A]/60 p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-display text-lg font-bold text-amber-300">
              <AlertTriangle className="h-5 w-5" /> Lỗi cần sửa NGAY trên Facebook (velocemedia.tndv)
            </div>
            <a
              href="https://www.facebook.com/velocemedia.tndv"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1 text-xs text-[#1E96FC] hover:underline"
            >
              Mở Page <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
          <ul className="mt-3 space-y-2 text-sm text-slate-300">
            <li>
              • <strong className="text-rose-400">Sai chính tả Email trong mục Giới thiệu:</strong> Đang ghi{' '}
              <code className="rounded bg-slate-900 px-1.5 py-0.5 text-rose-300">
                thacnguyendinhvu.media@gmai.com
              </code>{' '}
              (thiếu chữ <strong>l</strong>) → Sửa ngay thành{' '}
              <code className="rounded bg-slate-900 px-1.5 py-0.5 text-emerald-300">
                thacnguyendinhvu.media@gmail.com
              </code>
              .
            </li>
            <li>
              • <strong className="text-white">Lệch định vị nội dung gần đây:</strong> Sau bài Rebrand 24/11 rất đẹp,
              các bài mới nhất lại là clip Valorant giải trí &amp; share livestream → Chuyển sang lịch chuẩn{' '}
              <strong>3 bài/tuần</strong> (Case Study / Design Insight / Booking CTA) để thu hút cả khách cá nhân lẫn
              doanh nghiệp.
            </li>
            <li>
              • <strong className="text-white">Dọn link cũ:</strong> Thay các link <code>uamedia.kenn</code>,{' '}
              <code>TNDVVeloce5207</code> sang đồng bộ <code>behance.net/TNDVVeloce</code> và{' '}
              <code>veloce-portfolio-xi.vercel.app</code>.
            </li>
          </ul>
        </div>

        <div className="rounded-xl border border-[#1E96FC]/30 bg-[#0B1D3A]/60 p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-display text-lg font-bold text-[#1E96FC]">
              <Sparkles className="h-5 w-5" /> Điểm cần nâng cấp trên Behance (32 dự án)
            </div>
            <a
              href="https://www.behance.net/TNDVVeloce"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1 text-xs text-[#1E96FC] hover:underline"
            >
              Mở Behance <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
          <ul className="mt-3 space-y-2 text-sm text-slate-300">
            <li>
              • <strong className="text-white">Cover 4:3 bị cắt mép chữ:</strong> Nhiều dự án (kể cả #1, #2, #4, #5) dùng
              banner 16:9 nên chữ bị cắt sát biên trên lưới Behance → Tool đã tạo sẵn Master Cover{' '}
              <code>1616x1264</code> với lề an toàn 110px.
            </li>
            <li>
              • <strong className="text-white">Phân tách phong cách Kenn cũ vs Veloce 2026:</strong> 30/32 dự án cũ
              đang lệch tông màu &amp; tiêu đề (có lỗi chính tả <em>"Project Fomat"</em>, <em>"Test my BIG Project"</em>).
            </li>
            <li>
              • <strong className="text-white">Bio đang mang giọng sinh viên:</strong> Cần nâng cấp lên giọng văn{' '}
              <strong>2D Graphic Designer chuyên nghiệp</strong> song ngữ Việt–Anh phục vụ khách cá nhân &amp; doanh nghiệp.
            </li>
          </ul>
        </div>
      </div>

      {/* Ready-to-copy Optimized Bios */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-800 bg-[#0B1D3A]/70 p-5">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-white">
              BIO CHUẨN CHO FACEBOOK FANPAGE (COPY 1 CHẠM)
            </h3>
            <button
              onClick={() => copyText('fb-bio', OPTIMIZED_FB_BIO)}
              className="flex items-center gap-1.5 rounded-md bg-slate-800 px-3 py-1.5 text-xs font-medium text-white hover:bg-[#1E96FC] hover:text-[#040811]"
            >
              {copied === 'fb-bio' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied === 'fb-bio' ? 'Đã copy!' : 'Copy Bio FB'}
            </button>
          </div>
          <pre className="mt-3 whitespace-pre-wrap rounded-lg bg-[#060D1A] p-4 font-sans text-xs leading-relaxed text-slate-200">
            {OPTIMIZED_FB_BIO}
          </pre>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#0B1D3A]/70 p-5">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-white">
              ABOUT ME SONG NGỮ CHUẨN CHO BEHANCE (COPY 1 CHẠM)
            </h3>
            <button
              onClick={() => copyText('bh-bio', OPTIMIZED_BEHANCE_BIO)}
              className="flex items-center gap-1.5 rounded-md bg-slate-800 px-3 py-1.5 text-xs font-medium text-white hover:bg-[#1E96FC] hover:text-[#040811]"
            >
              {copied === 'bh-bio' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied === 'bh-bio' ? 'Đã copy!' : 'Copy Bio Behance'}
            </button>
          </div>
          <pre className="mt-3 whitespace-pre-wrap rounded-lg bg-[#060D1A] p-4 font-sans text-xs leading-relaxed text-slate-200">
            {OPTIMIZED_BEHANCE_BIO}
          </pre>
        </div>
      </div>
    </div>
  );
};
