import React from 'react';
import {
  AbsoluteFill,
  Audio,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { Cute3DStage } from './Cute3DStage';
import { VideoEpisodeProps } from './types';

export const VeloceCute3DVideo: React.FC<VideoEpisodeProps> = (props) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Act timeline (540 frames @ 30fps = 18 seconds)
  // Act 1: 0..89 (3s)   -> Cute 3D Hook Comment Card
  // Act 2: 90..329 (8s) -> 3D Isometric Clay Studio (5 Agents + Sếp VELOCE)
  // Act 3: 330..434 (3.5s) -> Real Facebook Insights Chart + Consistent Design Tip
  // Act 4: 435..540 (3.5s) -> Finale: All 5 Agents Done + Confetti + VELOCE CTA
  const isAct1 = frame < 90;
  const isAct2 = frame >= 90 && frame < 330;
  const isAct3 = frame >= 330 && frame < 435;
  const isAct4 = frame >= 435;

  // Sleepy & Boop window inside Act 2
  const sleepyAgent = props.agents.find((a) => a.sleepyAtFrame) || props.agents[1];
  const isSleepy = isAct2 && frame >= 160 && frame < 225;
  const isBooping = isAct2 && frame >= 205 && frame < 238;

  const bossBubbleText = isAct4
    ? props.bossLine3
    : isBooping || isSleepy
    ? props.bossLine2
    : props.bossLine1;

  // Progress calculation for HUD
  const getAgentProgress = (idx: number, total: number): number => {
    if (isAct4) return total;
    if (isAct1) return 1;
    const progressRatio = interpolate(frame, [95 + idx * 18, 315 + idx * 10], [0.2, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    return Math.min(total, Math.max(1, Math.round(progressRatio * total)));
  };

  // Insights chart SVG polyline
  const chartMax = Math.max(...props.chartPoints, 100);
  const chartReveal = interpolate(frame, [338, 412], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const chartCoords = props.chartPoints.map((val, i) => {
    const x = 60 + (i / Math.max(1, props.chartPoints.length - 1)) * 740;
    const y = 300 - (val / chartMax) * 230;
    return { x, y };
  });
  const visibleCount = Math.max(2, Math.round(chartReveal * chartCoords.length));
  const polyPoints = chartCoords
    .slice(0, visibleCount)
    .map((p) => `${p.x},${p.y}`)
    .join(' ');

  const cardPop = spring({
    frame: isAct1 ? frame : isAct3 ? frame - 330 : frame - 435,
    fps,
    config: { damping: 13, stiffness: 110 },
  });

  return (
    <AbsoluteFill
      style={{
        fontFamily: "'Be Vietnam Pro', system-ui, -apple-system, sans-serif",
        background:
          'linear-gradient(180deg, #E0F2FE 0%, #FFF9F2 48%, #FFE8F0 100%)',
        color: '#0A1324',
        overflow: 'hidden',
      }}
    >
      {/* Google Font for crisp Vietnamese diacritics */}
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@500;700;800;900&display=swap"
      />

      {/* Dual-mode audio: BGM + optional Vietnamese AI Voiceover */}
      {props.bgmFile && (
        <Audio
          src={staticFile(props.bgmFile)}
          volume={props.hasVoiceOver ? 0.16 : 0.42}
        />
      )}
      {props.hasVoiceOver && props.voiceoverFile && (
        <Audio src={staticFile(props.voiceoverFile)} volume={0.95} />
      )}

      {/* Always-live 3D Clay/Chibi Isometric Stage in background */}
      <Cute3DStage
        agents={props.agents}
        isBooping={isBooping}
        isCelebrating={isAct4}
        sleepyAgentId={isSleepy ? sleepyAgent?.id : undefined}
      />

      {/* Top Consistent Brand & Streak Bar (70-80% visual consistency rule from 2.mp4) */}
      <div
        style={{
          position: 'absolute',
          top: 44,
          left: 44,
          right: 44,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          zIndex: 20,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            background: 'rgba(255,255,255,0.92)',
            border: '3px solid #0A1324',
            borderRadius: 999,
            padding: '10px 24px',
            boxShadow: '0 8px 0 rgba(10,19,36,0.12)',
          }}
        >
          <span
            style={{
              width: 22,
              height: 22,
              borderRadius: 999,
              background: '#1E96FC',
              display: 'inline-block',
            }}
          />
          <span style={{ fontSize: 24, fontWeight: 900, letterSpacing: 1.2 }}>
            ANTIGRAVITY × VELOCE 3D
          </span>
        </div>

        <div
          style={{
            background: props.goalTag === 'BOOKING_2D' ? '#FF8FAB' : '#1E96FC',
            color: '#FFFFFF',
            border: '3px solid #0A1324',
            borderRadius: 999,
            padding: '10px 24px',
            fontSize: 24,
            fontWeight: 800,
            boxShadow: '0 8px 0 rgba(10,19,36,0.12)',
          }}
        >
          NGÀY {String(props.streakDay).padStart(2, '0')}/{props.streakTarget} • TẬP #{props.episodeNumber}
        </div>
      </div>

      {/* ACT 1: Cute 3D Hook Comment Bubble (100% 3D, no filming needed) */}
      {isAct1 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'rgba(224, 242, 254, 0.58)',
            backdropFilter: 'blur(6px)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '0 58px',
            zIndex: 30,
          }}
        >
          <div
            style={{
              transform: `scale(${0.86 + cardPop * 0.14})`,
              width: '100%',
              background: '#FFFFFF',
              border: '5px solid #0A1324',
              borderRadius: 42,
              padding: '44px 42px',
              boxShadow: '0 20px 0 rgba(10,19,36,0.14)',
            }}
          >
            <div
              style={{
                display: 'inline-block',
                background: '#FFE4E6',
                color: '#BE123C',
                borderRadius: 999,
                padding: '8px 22px',
                fontSize: 24,
                fontWeight: 800,
                marginBottom: 22,
              }}
            >
              💬 {props.hookCommentAuthor} bình luận:
            </div>
            <div
              style={{
                fontSize: 48,
                fontWeight: 900,
                lineHeight: 1.28,
                color: '#0A1324',
              }}
            >
              {props.hookCommentText}
            </div>
            <div
              style={{
                marginTop: 32,
                paddingTop: 24,
                borderTop: '3px dashed #CBD5E1',
                fontSize: 32,
                fontWeight: 800,
                color: '#0066D6',
              }}
            >
              👉 {props.hookReplyText}
            </div>
          </div>
        </div>
      )}

      {/* ACT 2 & ACT 4: Kawaii Glass HUD Task Tracker + Boss Speech Bubble */}
      {(isAct2 || isAct4) && (
        <>
          {/* Kawaii HUD Board */}
          <div
            style={{
              position: 'absolute',
              top: 132,
              left: 44,
              right: 44,
              background: 'rgba(255, 255, 255, 0.9)',
              backdropFilter: 'blur(12px)',
              border: '4px solid #0A1324',
              borderRadius: 34,
              padding: '24px 30px',
              boxShadow: '0 14px 0 rgba(10,19,36,0.1)',
              zIndex: 20,
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
            }}
          >
            {props.agents.map((agent, idx) => {
              const cur = getAgentProgress(idx, agent.totalSteps);
              const done = cur >= agent.totalSteps;
              return (
                <div
                  key={agent.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    fontSize: 27,
                    fontWeight: 700,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14, width: 220 }}>
                    <span
                      style={{
                        width: 22,
                        height: 22,
                        borderRadius: 999,
                        background: agent.color,
                        border: '2px solid #0A1324',
                      }}
                    />
                    <span style={{ fontWeight: 900 }}>{agent.name}</span>
                  </div>
                  <div
                    style={{
                      flex: 1,
                      color: done ? '#059669' : '#334155',
                      fontWeight: done ? 800 : 600,
                      fontSize: 25,
                    }}
                  >
                    {done ? agent.doneText : agent.statusText}
                  </div>
                  <div
                    style={{
                      minWidth: 78,
                      textAlign: 'right',
                      fontWeight: 900,
                      color: done ? '#059669' : '#0066D6',
                    }}
                  >
                    {done ? '✓' : `${cur}/${agent.totalSteps}`}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Warehouse Pill + Sếp VELOCE Cute Speech Bubble */}
          <div
            style={{
              position: 'absolute',
              top: 525,
              left: 56,
              right: 56,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              zIndex: 20,
            }}
          >
            <div
              style={{
                background: '#FEF3C7',
                border: '3px solid #0A1324',
                borderRadius: 24,
                padding: '12px 22px',
                boxShadow: '0 8px 0 rgba(10,19,36,0.1)',
              }}
            >
              <div style={{ fontSize: 19, fontWeight: 900, color: '#92400E' }}>
                📦 KHO CONTENT
              </div>
              <div style={{ fontSize: 30, fontWeight: 900, color: '#0A1324' }}>
                {isAct4 ? props.warehouseCount + 1 : props.warehouseCount} tập sẵn sàng
              </div>
            </div>

            <div
              style={{
                maxWidth: 460,
                background: '#FFFFFF',
                border: '4px solid #0A1324',
                borderRadius: 28,
                padding: '16px 24px',
                boxShadow: '0 10px 0 rgba(10,19,36,0.12)',
              }}
            >
              <div
                style={{
                  fontSize: 18,
                  fontWeight: 900,
                  color: '#0066D6',
                  marginBottom: 4,
                }}
              >
                👑 SẾP VELOCE
              </div>
              <div style={{ fontSize: 26, fontWeight: 800, lineHeight: 1.3 }}>
                {bossBubbleText}
              </div>
            </div>
          </div>

          {/* Cute Star Burst "BOOP! ✨" when waking sleepy agent */}
          {isBooping && (
            <div
              style={{
                position: 'absolute',
                top: '56%',
                left: '50%',
                transform: `translate(-50%, -50%) scale(${0.9 + Math.sin(frame * 0.8) * 0.14}) rotate(-6deg)`,
                background: '#FDE047',
                color: '#0A1324',
                border: '5px solid #0A1324',
                borderRadius: 32,
                padding: '18px 36px',
                fontSize: 52,
                fontWeight: 900,
                boxShadow: '0 12px 0 rgba(10,19,36,0.2)',
                zIndex: 35,
              }}
            >
              BOOP! ✨
            </div>
          )}
        </>
      )}

      {/* ACT 3: Real Facebook Insights Chart + Design Tip Card */}
      {isAct3 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'rgba(255, 249, 242, 0.88)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            padding: '0 54px',
            gap: 32,
            zIndex: 30,
          }}
        >
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 32, fontWeight: 800, color: '#475569' }}>
              Số liệu thực tế tập trước:
            </div>
            <div style={{ fontSize: 78, fontWeight: 900, color: '#0066D6', lineHeight: 1.1 }}>
              {props.prevVideoViews.toLocaleString('vi-VN')} view
            </div>
            <div
              style={{
                display: 'inline-block',
                marginTop: 10,
                background: '#DCFCE7',
                color: '#166534',
                padding: '8px 24px',
                borderRadius: 999,
                fontSize: 28,
                fontWeight: 800,
              }}
            >
              📈 {props.viewsGrowthLabel}
            </div>
          </div>

          {/* Animated SVG Line Chart */}
          <div
            style={{
              width: '100%',
              background: '#FFFFFF',
              border: '4px solid #0A1324',
              borderRadius: 36,
              padding: '28px 24px',
              boxShadow: '0 14px 0 rgba(10,19,36,0.1)',
            }}
          >
            <svg width="100%" height="330" viewBox="0 0 860 330">
              <line x1="60" y1="300" x2="800" y2="300" stroke="#CBD5E1" strokeWidth="3" />
              <line x1="60" y1="185" x2="800" y2="185" stroke="#E2E8F0" strokeDasharray="8 8" strokeWidth="2" />
              <line x1="60" y1="70" x2="800" y2="70" stroke="#E2E8F0" strokeDasharray="8 8" strokeWidth="2" />
              <polyline
                fill="none"
                stroke="#1E96FC"
                strokeWidth="10"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={polyPoints}
              />
              {chartCoords.slice(0, visibleCount).map((p, idx) => (
                <circle
                  key={idx}
                  cx={p.x}
                  cy={p.y}
                  r="11"
                  fill="#FF8FAB"
                  stroke="#0A1324"
                  strokeWidth="4"
                />
              ))}
            </svg>
          </div>

          {/* Value Design Tip / Booking Card */}
          <div
            style={{
              width: '100%',
              background: '#1E96FC',
              color: '#FFFFFF',
              border: '4px solid #0A1324',
              borderRadius: 32,
              padding: '28px 32px',
              boxShadow: '0 12px 0 rgba(10,19,36,0.14)',
            }}
          >
            <div style={{ fontSize: 28, fontWeight: 900, marginBottom: 8 }}>
              💡 {props.designTipHeadline}
            </div>
            <div style={{ fontSize: 26, fontWeight: 600, lineHeight: 1.4 }}>
              {props.designTipBody}
            </div>
          </div>
        </div>
      )}

      {/* Bottom Consistent Caption & CTA Bar */}
      <div
        style={{
          position: 'absolute',
          bottom: 76,
          left: 48,
          right: 48,
          textAlign: 'center',
          zIndex: 25,
        }}
      >
        <div
          style={{
            display: 'inline-block',
            background: 'rgba(255, 255, 255, 0.94)',
            border: '4px solid #0A1324',
            borderRadius: 32,
            padding: '22px 36px',
            boxShadow: '0 14px 0 rgba(10,19,36,0.12)',
          }}
        >
          <div style={{ fontSize: 44, fontWeight: 900, lineHeight: 1.22, color: '#0A1324' }}>
            {props.bottomTitleLine1}
          </div>
          <div style={{ fontSize: 38, fontWeight: 800, lineHeight: 1.25, color: '#0066D6', marginTop: 4 }}>
            {props.bottomTitleLine2}
          </div>
          {isAct4 && (
            <div
              style={{
                marginTop: 14,
                background: '#0A1324',
                color: '#FFFFFF',
                borderRadius: 999,
                padding: '10px 26px',
                fontSize: 24,
                fontWeight: 800,
              }}
            >
              ✨ {props.ctaText}
            </div>
          )}
        </div>
      </div>
    </AbsoluteFill>
  );
};
