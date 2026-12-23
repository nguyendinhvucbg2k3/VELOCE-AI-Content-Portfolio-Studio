import { GoogleGenAI } from '@google/genai';
import { BossCommand, StudioState } from '../storage.js';
import { generate30DayConsistentBuffer, getConsistencyConfig, runWeeklyKaizenCycle } from './fiveAgents.js';
import { IMAGE_PRO_MAX_STYLES } from './imageProMax.js';

/**
 * Antigravity Hybrid Boss Brain (Instant 2s Response + Persistent Boss Memory for Deep Daily Trigger)
 * Parses any 1-sentence Vietnamese/English instruction from the user, applies immediate studio updates,
 * records it into permanent bossMemory, and queues it for Antigravity's daily deep pass.
 */
export async function handleOneSentenceBossCommand(
  state: StudioState,
  rawMessage: string
): Promise<{ command: BossCommand; stateChanged: boolean }> {
  const message = (rawMessage || '').trim();
  const lower = message.toLowerCase();
  const cfg = getConsistencyConfig(state);
  const actionsTaken: string[] = [];

  if (!state.bossMemory) state.bossMemory = [];
  if (!state.bossCommands) state.bossCommands = [];

  // 1. Emergency Pause / Resume Full-Auto
  if (lower.includes('tạm dừng') || lower.includes('dừng đăng') || lower.includes('pause') || lower.includes('ngừng tự động')) {
    state.settings.autoPilotEnabled = false;
    actionsTaken.push('Đã bật TẠM DỪNG KHẨN CẤP (ngừng tự động đăng FB & LinkedIn)');
  } else if (lower.includes('tiếp tục') || lower.includes('bật tự động') || lower.includes('chạy lại') || lower.includes('resume')) {
    state.settings.autoPilotEnabled = true;
    state.settings.autoMode = 'MODE_2_FULL_AUTO';
    actionsTaken.push('Đã kích hoạt lại chế độ TỰ ĐỘNG 100% (không cần duyệt)');
  }

  // 2. Voiceover toggle (Dual-Mode Audio)
  if (lower.includes('bật giọng') || lower.includes('thêm giọng') || lower.includes('có giọng đọc')) {
    cfg.defaultVoiceOver = true;
    state.posts.forEach((p) => {
      if (p.status !== 'PUBLISHED' && p.video3D) p.video3D.hasVoiceOver = true;
    });
    actionsTaken.push('Đã BẬT giọng đọc AI tiếng Việt cho các tập Video 3D sắp tới');
  } else if (lower.includes('tắt giọng') || lower.includes('chỉ nhạc') || lower.includes('không giọng')) {
    cfg.defaultVoiceOver = false;
    state.posts.forEach((p) => {
      if (p.status !== 'PUBLISHED' && p.video3D) p.video3D.hasVoiceOver = false;
    });
    actionsTaken.push('Đã chuyển sang chế độ Nhạc nền dễ thương + Text nổi (tắt giọng đọc)');
  }

  // 3. Switch image-pro-max style if mentioned
  const matchedStyle = IMAGE_PRO_MAX_STYLES.find(
    (s) => lower.includes(s.id) || lower.includes(s.label.toLowerCase())
  );
  if (matchedStyle) {
    cfg.primaryImageStyle = matchedStyle.id;
    state.posts.forEach((p) => {
      if (p.status !== 'PUBLISHED') p.imageProMaxStyle = matchedStyle.id;
    });
    actionsTaken.push(`Đã đổi style ảnh chính image-pro-max sang [${matchedStyle.label}]`);
  }

  // 4. Generate 30-day buffer on command
  if (lower.includes('tạo kho') || lower.includes('30 ngày') || lower.includes('thêm tập')) {
    const newPosts = generate30DayConsistentBuffer(state, 30);
    // Ensure all posts are immediately auto-approved in Full-Auto mode
    newPosts.forEach((p) => {
      p.status = 'APPROVED';
      p.linkedinStatus = 'APPROVED';
    });
    state.posts = [...newPosts, ...state.posts];
    actionsTaken.push(`5 bé AI đã tạo thêm ${newPosts.length} tập (Lịch A: FB + LinkedIn) sẵn sàng tự động đăng`);
  }

  // 5. Run Kaizen x3 on command
  if (lower.includes('kaizen') || lower.includes('nhân bản') || lower.includes('phân tích')) {
    const { report, clonedPosts } = await runWeeklyKaizenCycle(state);
    clonedPosts.forEach((p) => {
      p.status = 'APPROVED';
      p.linkedinStatus = 'APPROVED';
    });
    state.lastKaizenReport = report;
    state.posts = [...clonedPosts, ...state.posts];
    actionsTaken.push(`Bé Kaizen đã phân tích Fanpage & nhân bản x${clonedPosts.length} tập mới`);
  }

  // 6. Always save the Boss's instruction into permanent Boss Memory so future runs & Antigravity Trigger obey it!
  if (message.length >= 4 && !state.bossMemory.includes(message)) {
    state.bossMemory = [message, ...state.bossMemory].slice(0, 20);
    actionsTaken.push('Đã ghi vào Bộ nhớ Chỉ đạo của Sếp Antigravity');
  }

  // Ensure all upcoming posts are auto-approved when autoPilotEnabled !== false
  if (state.settings.autoPilotEnabled !== false) {
    state.settings.autoMode = 'MODE_2_FULL_AUTO';
    state.posts.forEach((p) => {
      if (p.status === 'PENDING_REVIEW') p.status = 'APPROVED';
      if (p.linkedinStatus === 'PENDING_REVIEW') p.linkedinStatus = 'APPROVED';
    });
  }

  state.settings.consistency = cfg;

  // 7. Instant friendly reply from Sếp Antigravity (uses Gemini if configured, else crisp instant reply)
  let replyVN =
    actionsTaken.length > 0
      ? `Rõ rồi Sếp! Antigravity đã nhận lệnh "${message}". ${actionsTaken.join(' • ')}. 5 bé 3D đang thực thi ngay, Sếp không cần duyệt gì thêm nhé! ✨`
      : `Đã ghi nhận chỉ đạo của Sếp: "${message}". Antigravity sẽ áp dụng ngay vào các tập Video 3D & Carousel sắp tới! ✨`;

  if (state.settings.geminiApiKey && state.settings.geminiApiKey.trim().length > 10) {
    try {
      const ai = new GoogleGenAI({ apiKey: state.settings.geminiApiKey.trim() });
      const res = await ai.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: `Bạn là Sếp Antigravity — tác nhân chính dễ thương, năng động của VELOCE 3D Studio (chạy tự động 100% Facebook + LinkedIn).
Người dùng (chủ studio) vừa nhắn 1 câu chỉ đạo: "${message}"
Các hành động hệ thống vừa thực thi tức thì: ${actionsTaken.join('; ') || 'Đã lưu vào bộ nhớ chỉ đạo dài hạn'}.
Hãy trả lời lại thật ngắn gọn (tối đa 2 câu, tiếng Việt thân thiện, tự tin, dễ thương) xác nhận đã tiếp nhận và 5 bé 3D đang làm ngay.`,
      });
      if (res.text?.trim()) replyVN = res.text.trim();
    } catch {
      // keep instant fallback reply
    }
  }

  const command: BossCommand = {
    id: `cmd-${Date.now().toString(36)}`,
    message,
    replyVN,
    actionsTaken,
    handledBy: 'INSTANT_HYBRID',
    deepProcessed: false,
    createdAt: new Date().toISOString(),
  };

  state.bossCommands = [command, ...state.bossCommands].slice(0, 30);
  return { command, stateChanged: true };
}
