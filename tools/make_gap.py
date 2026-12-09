#!/usr/bin/env python3
"""2화 끝 사서함(ep2_gap_0): post_all.py 가 만든 목소리 위에 다리를 건너는 열차 소리를 깔아 6초로 만든다.
사용: python3 tools/post_all.py ep2_gap_0 && python3 tools/make_gap.py   (numpy, ffmpeg 필요)
목소리는 회선 잡음이 없다(fx none): 흉내 낸 목소리와 구별되는 단서."""
import subprocess, wave
from pathlib import Path
import numpy as np

SR = 44100
ROOT = Path(__file__).resolve().parent.parent
VOICE = ROOT / 'assets/voice/ko/ep2_gap_0.mp3'
TOTAL, AT = 6.0, 1.9          # 전체 길이, 목소리가 시작하는 초
rng = np.random.default_rng(23)


def lowpass(x, cutoff):
    a = np.exp(-2 * np.pi * cutoff / SR)
    y, acc = np.empty_like(x), 0.0
    for i, v in enumerate(x):
        acc = a * acc + (1 - a) * v
        y[i] = acc
    return y


def decode(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(path), '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.int16).astype(np.float64) / 32768


def train(n):
    x = np.arange(n) / SR
    env = np.sin(np.pi * np.clip(x / TOTAL, 0, 1)) ** 2                    # 멀리서 다가왔다 멀어진다
    rumble = lowpass(rng.standard_normal(n), 140) * 9 * env
    clack = np.zeros(n)
    beat = 0.0
    while beat < TOTAL:                                                      # 이음매를 지나는 바퀴 소리, 점점 빨라졌다 느려진다
        i = int(beat * SR)
        k = np.arange(min(int(SR * 0.05), n - i))
        clack[i:i + len(k)] += rng.standard_normal(len(k)) * np.exp(-90 * k / SR) * env[i] * 0.9
        beat += 0.34 - 0.16 * np.sin(np.pi * beat / TOTAL)
    ring = lowpass(rng.standard_normal(n), 900) * 0.18 * env              # 철교의 울림
    return rumble + lowpass(clack, 3000) + ring


n = int(SR * TOTAL)
if float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(VOICE)],
                        capture_output=True, text=True).stdout) > TOTAL - 1:
    raise SystemExit('이미 섞인 파일이다: 먼저 python3 tools/post_all.py ep2_gap_0 을 돌린다')
voice = decode(VOICE)
out = train(n)
start = int(SR * AT)
out[start:start + len(voice)] += voice[:n - start] * 1.4
out /= max(1.0, np.abs(out).max() * 1.1)
tmp = ROOT / 'build_gap.wav'
with wave.open(str(tmp), 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((out * 32767).astype(np.int16).tobytes())
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', str(tmp), '-codec:a', 'libmp3lame', '-q:a', '4', str(VOICE)], check=True)
tmp.unlink()
print('ok', VOICE)
