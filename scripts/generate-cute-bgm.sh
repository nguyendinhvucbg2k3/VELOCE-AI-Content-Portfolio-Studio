#!/usr/bin/env bash
set -euo pipefail

OUT_FILE="${1:-video-studio/public/bgm-cute-veloce.mp3}"
mkdir -p "$(dirname "$OUT_FILE")"

# Generate a soft, warm, royalty-free cute pastel chord progression loop (20s)
# 100% consistent signature BGM across all 90-day VELOCE episodes (0 copyright risk)
ffmpeg -y -f lavfi -i "aevalsrc='0.14*sin(2*PI*261.63*t)*exp(-mod(t,1.0)*2.2)+0.11*sin(2*PI*329.63*t)*exp(-mod(t+0.25,1.0)*2.5)+0.10*sin(2*PI*392.00*t)*exp(-mod(t+0.5,1.0)*2.4)+0.08*sin(2*PI*523.25*t)*exp(-mod(t+0.75,1.0)*3.0)':s=44100:d=20" \
  -af "lowpass=f=2200,aecho=0.8:0.7:180:0.25,afade=t=in:st=0:d=0.6,afade=t=out:st=18.8:d=1.2" \
  -c:a libmp3lame -b:a 128k "$OUT_FILE" -loglevel error

echo "Generated consistent cute BGM -> $OUT_FILE"
