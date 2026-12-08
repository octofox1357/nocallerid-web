#!/usr/bin/env python3
"""assets/voice/raw/*.mp3 -> assets/voice/ko/*.mp3 : 긴 쉼 압축, 속도 1.1, 대사별 효과(fx).
fx: pitch+N/pitch-N(변조 사서함 목소리), line_noise(재석이 흉내 내는 통화 잡음), intercom, door(문 너머), none"""
import json, os, subprocess, sys
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
raw, out = f"{root}/assets/voice/raw", f"{root}/assets/voice/ko"
os.makedirs(out, exist_ok=True)
D = json.load(open(f"{root}/data/voice_direction.json"))
for f in sorted(os.listdir(raw)):
    vid = f[:-4]; fx = D.get(vid, {}).get("fx", "none")
    af = "silenceremove=stop_periods=-1:stop_duration=0.5:stop_threshold=-45dB:stop_silence=0.2,atempo=1.1"
    if fx.startswith("pitch"):
        semi = int(fx.replace("pitch", ""))
        r = 2 ** (semi / 12)
        af += f",asetrate=44100*{r:.4f},aresample=44100,atempo={1/r:.4f}"
    elif fx == "line_noise":
        af += ",highpass=f=250,lowpass=f=3600"
    elif fx == "intercom":
        af += ",highpass=f=300,lowpass=f=3200"
    elif fx == "door":
        af += ",lowpass=f=2800,volume=0.8"
    cmd = ["ffmpeg", "-y", "-v", "error", "-i", f"{raw}/{f}", "-af", af, "-b:a", "128k", f"{out}/{f}"]
    subprocess.run(cmd, check=True)
    print(vid, fx)
