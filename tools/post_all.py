#!/usr/bin/env python3
"""assets/voice/raw/*.mp3 -> assets/voice/ko/*.mp3 : 긴 쉼 압축, 속도 1.1, 대사별 효과(fx).
fx: pitch+N/pitch-N(변조 사서함 목소리), line_noise(전화 음색), clone(재석이 흉내 낸 목소리: 전화 음색 + 옅은 잡음),
muffled(알아듣기 힘든 속삭임), intercom, door(문 너머), none
사용: python3 tools/post_all.py [ID ...]   (ID 생략 시 raw 전체)"""
import json, os, subprocess, sys
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
raw, out = f"{root}/assets/voice/raw", f"{root}/assets/voice/ko"
os.makedirs(out, exist_ok=True)
D = json.load(open(f"{root}/data/voice_direction.json"))
for f in sorted(os.listdir(raw)):
    vid = f[:-4]; fx = D.get(vid, {}).get("fx", "none")
    if sys.argv[1:] and vid not in sys.argv[1:]: continue
    af = "silenceremove=stop_periods=-1:stop_duration=0.5:stop_threshold=-45dB:stop_silence=0.2,atempo=1.1"
    if fx.startswith("pitch"):
        semi = int(fx.replace("pitch", ""))
        r = 2 ** (semi / 12)
        af += f",asetrate=44100*{r:.4f},aresample=44100,atempo={1/r:.4f}"
    elif fx in ("line_noise", "clone"):
        af += ",highpass=f=250,lowpass=f=3600"
    elif fx == "muffled":
        af = "lowpass=f=1300,volume=2.0"      # 쉼을 자르면 속삭임이 잘려 나간다
    elif fx == "intercom":
        af += ",highpass=f=300,lowpass=f=3200"
    elif fx == "door":
        af += ",lowpass=f=2800,volume=0.8"
    filters = ["-af", af]
    if fx == "clone":
        filters = ["-filter_complex", f"[0:a]{af}[v];anoisesrc=color=pink:amplitude=0.02:sample_rate=44100,highpass=f=900,lowpass=f=3600[n];"
                                      "[v][n]amix=inputs=2:duration=first:normalize=0[a]", "-map", "[a]"]
    cmd = ["ffmpeg", "-y", "-v", "error", "-i", f"{raw}/{f}", *filters, "-b:a", "128k", f"{out}/{f}"]
    subprocess.run(cmd, check=True)
    print(vid, fx)
