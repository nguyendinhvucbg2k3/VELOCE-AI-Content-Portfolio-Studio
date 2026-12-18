import React, { useEffect, useState } from 'react';
import { ExternalLink, Heart, Loader2, MessageSquare, RefreshCw, Send, Share2, Users } from 'lucide-react';
import { api } from '../api';

export const FanpageInsights: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<{ page?: any; recentPosts?: any[]; error?: string } | null>(null);
  const [replies, setReplies] = useState<Record<string, string>>({});
  const [sending, setSending] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.getFacebookInsights();
      setData(res);
    } catch (e: any) {
      setData({ error: e.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleReply = async (commentId: string) => {
    const msg = (replies[commentId] || '').trim();
    if (!msg) return;
    setSending(commentId);
    try {
      const r = await api.replyFacebookComment(commentId, msg);
      if (r.ok) {
        setReplies((p) => ({ ...p, [commentId]: '' }));
        setToast('Đã gửi phản hồi bình luận lên Fanpage Veloce Med.!');
        await load();
      } else {
        setToast(`Lỗi trả lời: ${r.error}`);
      }
    } finally {
      setSending(null);
      setTimeout(() => setToast(null), 4000);
    }
  };

  const allComments = (data?.recentPosts || []).flatMap((p) => p.comments || []);
  const totalReactions = (data?.recentPosts || []).reduce((acc, p) => acc + (p.reactions || 0), 0);
  const totalShares = (data?.recentPosts || []).reduce((acc, p) => acc + (p.shares || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="font-mono-tech text-xs tracking-widest text-[#1E96FC]">
            03 // FANPAGE ANALYTICS &amp; COMMENTS MANAGER
          </div>
          <h1 className="mt-1 text-3xl font-bold text-white">THEO DÕI TƯƠNG TÁC &amp; QUẢN LÝ BÌNH LUẬN</h1>
        </div>
        <button
          onClick={load}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg border border-slate-700 bg-[#0B1D3A] px-4 py-2 text-xs font-semibold text-white hover:border-[#1E96FC]"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          Cập nhật dữ liệu thật từ Facebook
        </button>
      </div>

      {toast && (
        <div className="rounded-lg border border-[#1E96FC]/50 bg-[#1E96FC]/15 px-4 py-3 text-sm text-white">
          {toast}
        </div>
      )}

      {loading ? (
        <div className="flex h-48 items-center justify-center gap-2 text-slate-400">
          <Loader2 className="h-5 w-5 animate-spin text-[#1E96FC]" />
          Đang tải chỉ số thật của Fanpage Veloce Med....
        </div>
      ) : data?.error ? (
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-5 text-sm text-rose-200">
          Không thể tải Insights: {data.error}
        </div>
      ) : (
        <>
          {/* KPIs */}
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <div className="rounded-xl border border-slate-800 bg-[#0B1D3A]/80 p-4">
              <div className="flex items-center gap-1.5 font-mono-tech text-xs text-slate-400">
                <Users className="h-3.5 w-3.5 text-[#1E96FC]" /> FOLLOWERS
              </div>
              <div className="mt-1 font-display text-3xl font-bold text-white">
                {data?.page?.followers_count ?? data?.page?.fan_count ?? 0}
              </div>
              <div className="text-xs text-slate-400">{data?.page?.name}</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-[#0B1D3A]/80 p-4">
              <div className="flex items-center gap-1.5 font-mono-tech text-xs text-slate-400">
                <Heart className="h-3.5 w-3.5 text-rose-400" /> REACTIONS (10 BÀI GẦN NHẤT)
              </div>
              <div className="mt-1 font-display text-3xl font-bold text-white">{totalReactions}</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-[#0B1D3A]/80 p-4">
              <div className="flex items-center gap-1.5 font-mono-tech text-xs text-slate-400">
                <MessageSquare className="h-3.5 w-3.5 text-emerald-400" /> BÌNH LUẬN GẦN ĐÂY
              </div>
              <div className="mt-1 font-display text-3xl font-bold text-white">{allComments.length}</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-[#0B1D3A]/80 p-4">
              <div className="flex items-center gap-1.5 font-mono-tech text-xs text-slate-400">
                <Share2 className="h-3.5 w-3.5 text-amber-400" /> LƯỢT CHIA SẺ
              </div>
              <div className="mt-1 font-display text-3xl font-bold text-white">{totalShares}</div>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            {/* Recent Posts Performance */}
            <div className="space-y-3 lg:col-span-7">
              <h2 className="font-display text-lg font-bold text-white">HIỆU QUẢ 10 BÀI ĐĂNG GẦN NHẤT</h2>
              {(data?.recentPosts || []).map((post) => (
                <div key={post.id} className="flex gap-3 rounded-xl border border-slate-800 bg-[#0B1D3A]/70 p-4">
                  {post.picture && (
                    <img
                      src={post.picture}
                      alt=""
                      className="h-20 w-20 shrink-0 rounded-lg border border-slate-700 object-cover"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-tech text-[11px] text-slate-400">
                        {new Date(post.createdTime).toLocaleString('vi-VN')}
                      </span>
                      {post.permalinkUrl && (
                        <a
                          href={post.permalinkUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-1 text-xs text-[#1E96FC] hover:underline"
                        >
                          Xem bài <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs text-slate-200">{post.message}</p>
                    <div className="mt-2 flex gap-4 font-mono-tech text-xs text-slate-400">
                      <span>❤️ {post.reactions}</span>
                      <span>💬 {post.commentsCount}</span>
                      <span>🔁 {post.shares}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Comments Inbox */}
            <div className="space-y-3 lg:col-span-5">
              <h2 className="font-display text-lg font-bold text-white">BÌNH LUẬN MỚI CẦN PHẢN HỒI</h2>
              {allComments.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-700 bg-[#0B1D3A]/40 p-8 text-center text-xs text-slate-400">
                  Chưa có bình luận mới trên 10 bài gần nhất.
                </div>
              ) : (
                allComments.map((c) => (
                  <div key={c.id} className="rounded-xl border border-slate-800 bg-[#0B1D3A]/70 p-4">
                    <div className="flex items-center justify-between">
                      <strong className="text-xs text-[#1E96FC]">{c.author}</strong>
                      <span className="font-mono-tech text-[10px] text-slate-500">
                        {new Date(c.createdTime).toLocaleString('vi-VN')}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm text-white">{c.message}</p>
                    <div className="mt-1 text-[11px] text-slate-500">Bài: {c.postSnippet}...</div>
                    <div className="mt-3 flex gap-2">
                      <input
                        value={replies[c.id] || ''}
                        onChange={(e) => setReplies((p) => ({ ...p, [c.id]: e.target.value }))}
                        placeholder="Nhập câu trả lời (hoặc nhờ Antigravity gợi ý)..."
                        className="flex-1 rounded-lg border border-slate-700 bg-[#060D1A] px-2.5 py-1.5 text-xs text-white"
                      />
                      <button
                        onClick={() => handleReply(c.id)}
                        disabled={sending === c.id}
                        className="flex items-center gap-1 rounded-lg bg-[#1E96FC] px-3 py-1.5 text-xs font-bold text-[#040811] hover:bg-[#3aa6ff]"
                      >
                        {sending === c.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Send className="h-3.5 w-3.5" />
                        )}
                        Gửi
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
