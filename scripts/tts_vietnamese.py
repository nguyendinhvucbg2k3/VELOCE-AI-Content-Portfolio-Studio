#!/usr/bin/env python3
"""Free Vietnamese Neural TTS generator (edge-tts) for VELOCE Studio v4 dual-mode audio."""
import argparse
import asyncio
import sys


async def synth(text: str, out_path: str, voice: str, rate: str):
    import edge_tts

    communicate = edge_tts.Communicate(text=text, voice=voice, rate=rate)
    await communicate.save(out_path)
    print(f"TTS generated -> {out_path} ({voice})")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--text", required=True, help="Vietnamese script to synthesize")
    parser.add_argument("--out", required=True, help="Output MP3 path")
    parser.add_argument("--voice", default="vi-VN-HoaiMyNeural", help="Edge Neural voice (vi-VN-HoaiMyNeural or vi-VN-NamMinhNeural)")
    parser.add_argument("--rate", default="+6%", help="Speech rate adjustment")
    args = parser.parse_args()

    try:
        asyncio.run(synth(args.text, args.out, args.voice, args.rate))
    except ImportError:
        print("edge-tts not installed. Run: pip install edge-tts", file=sys.stderr)
        sys.exit(2)


if __name__ == "__main__":
    main()
