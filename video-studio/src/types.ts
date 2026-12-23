export interface AgentTaskItem {
  id: 'kaizen' | 'edit' | 'hook' | 'script' | 'topic';
  name: string;
  color: string;
  statusText: string;
  doneText: string;
  totalSteps: number;
  sleepyAtFrame?: number;
}

export interface VideoEpisodeProps {
  episodeNumber: number;
  streakDay: number;
  streakTarget: number;
  goalTag: 'VIEW_BRAND' | 'BOOKING_2D';
  hookCommentAuthor: string;
  hookCommentText: string;
  hookReplyText: string;
  bottomTitleLine1: string;
  bottomTitleLine2: string;
  bossLine1: string;
  bossLine2: string;
  bossLine3: string;
  warehouseCount: number;
  prevVideoViews: number;
  viewsGrowthLabel: string;
  chartPoints: number[];
  designTipHeadline: string;
  designTipBody: string;
  ctaText: string;
  hasVoiceOver: boolean;
  voiceoverFile?: string;
  bgmFile?: string;
  agents: AgentTaskItem[];
}

export const DEFAULT_EPISODE_PROPS: VideoEpisodeProps = {
  episodeNumber: 1,
  streakDay: 1,
  streakTarget: 90,
  goalTag: 'VIEW_BRAND',
  hookCommentAuthor: '@khach_xem_page',
  hookCommentText: '“Thiết kế 2D mà dùng AI tự động thì liệu có bị nhàm không?”',
  hookReplyText: 'Xem 5 bé AI nhà VELOCE làm việc hôm nay nhé!',
  bottomTitleLine1: '5 bé AI nhà VELOCE',
  bottomTitleLine2: 'tự làm content 2D mỗi ngày ✨',
  bossLine1: 'Cố lên mấy đứa! Hôm nay ra 1 tập thật xịn!',
  bossLine2: 'Ơ kìa ngủ gật hả? BOOP nhẹ tỉnh ngay!',
  bossLine3: 'Giỏi lắm! Đóng gói lên kho nào!',
  warehouseCount: 30,
  prevVideoViews: 6940,
  viewsGrowthLabel: 'gấp 4 lần tập đầu tiên',
  chartPoints: [180, 420, 950, 1800, 3200, 5100, 6940],
  designTipHeadline: 'QUY TẮC NHẤT QUÁN 70–80%',
  designTipBody: 'Giữ 1 bảng màu + 1 font + 1 bố cục để khách lướt qua là nhận ra ngay thương hiệu của bạn.',
  ctaText: 'Follow VELOCE • Nhận thiết kế 2D / Brand / Key Visual',
  hasVoiceOver: false,
  agents: [
    { id: 'kaizen', name: 'Kaizen', color: '#FFD166', statusText: 'đang đọc số liệu & comment...', doneText: 'chốt bài nhân bản x3', totalSteps: 5 },
    { id: 'edit', name: 'Edit', color: '#C084FC', statusText: 'đang dựng 3D & ảnh pro max...', doneText: 'xuất video 1080p xong', totalSteps: 5, sleepyAtFrame: 175 },
    { id: 'hook', name: 'Hook', color: '#FF8FAB', statusText: 'đang viết câu mở 3 giây...', doneText: 'chốt hook siêu cuốn', totalSteps: 3 },
    { id: 'script', name: 'Kịch bản', color: '#5EEAD4', statusText: 'đang viết flow nhất quán...', doneText: 'xong kịch bản & caption', totalSteps: 2 },
    { id: 'topic', name: 'Chủ đề', color: '#38BDF8', statusText: 'đang lọc kho 30 ngày...', doneText: 'chốt chủ đề tập mới', totalSteps: 2 },
  ],
};
