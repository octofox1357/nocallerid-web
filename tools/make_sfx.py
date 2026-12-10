#!/usr/bin/env python3
"""이야기 효과음 합성(샘플 없음): python3 tools/make_sfx.py  (numpy 필요)"""
import wave
from pathlib import Path
import numpy as np

SR = 44100
OUT = Path(__file__).resolve().parent.parent / 'assets' / 'sfx'
rng = np.random.default_rng(11)


def t(sec):
    return np.arange(int(SR * sec)) / SR


def lowpass(x, cutoff):
    a = np.exp(-2 * np.pi * cutoff / SR)
    y, acc = np.empty_like(x), 0.0
    for i, v in enumerate(x):
        acc = a * acc + (1 - a) * v
        y[i] = acc
    return y


def ding(freq, sec):
    x = t(sec)
    return (np.sin(2 * np.pi * freq * x) + 0.35 * np.sin(2 * np.pi * freq * 2.76 * x)) * np.exp(-3.2 * x)


def doorbell():
    out = np.zeros(int(SR * 1.7))
    a, b = ding(784, 1.2), ding(622, 1.2)
    out[:len(a)] += a
    out[int(SR * 0.45):int(SR * 0.45) + len(b)] += b
    return out


def microwave():
    x = t(0.5)
    click = rng.standard_normal(len(x)) * np.exp(-70 * x)
    thunk = np.sin(2 * np.pi * 110 * x) * np.exp(-14 * x)
    out = 0.6 * click + thunk
    spring = ding(1900, 0.18) * 0.12
    out[int(SR * 0.09):int(SR * 0.09) + len(spring)] += spring
    return out


def iron_door():
    x = t(1.8)
    freq = 190 + 90 * np.sin(2 * np.pi * 0.55 * x) + 25 * lowpass(rng.standard_normal(len(x)), 12) * 8
    phase = np.cumsum(freq) / SR
    saw = 2 * (phase % 1) - 1
    env = np.sin(np.pi * x / x[-1]) ** 1.5
    far = lowpass(saw, 1400) * env
    echo = np.zeros_like(far)
    delay = int(SR * 0.14)
    echo[delay:] = far[:-delay] * 0.4
    return far + echo


def breath():
    x = t(2.2)
    noise = lowpass(rng.standard_normal(len(x)), 900)
    env = np.where(x < 0.9, np.sin(np.pi * x / 0.9) ** 2 * 0.5, 0) + np.where(x > 1.1, np.sin(np.pi * (x - 1.1) / 1.1) ** 2, 0)
    return noise * env


def drawer():
    x = t(1.3)
    slide = lowpass(rng.standard_normal(len(x)), 1800) * np.where(x < 0.45, np.sin(np.pi * x / 0.45), 0)
    slide += lowpass(rng.standard_normal(len(x)), 1800) * np.where((x > 0.75) & (x < 1.1), np.sin(np.pi * (x - 0.75) / 0.35), 0)
    knock = np.where(x > 1.1, np.sin(2 * np.pi * 130 * x) * np.exp(-30 * np.clip(x - 1.1, 0, None)), 0)
    return slide + 0.5 * knock


def vibrate():
    out = np.zeros(int(SR * 2.0))
    x = t(0.4)
    env = np.clip(np.minimum(x / 0.02, (0.4 - x) / 0.03), 0, 1)
    for at in (0.0, 0.6):                           # 웅- 웅-, 나무에 닿아 덜덜
        motor = lowpass(np.sign(np.sin(2 * np.pi * 150 * x)) * (0.7 + 0.3 * np.sin(2 * np.pi * 31 * x)), 900)
        rattle = lowpass(rng.standard_normal(len(x)), 2500)
        i = int(SR * at)
        out[i:i + len(x)] += (motor + 0.8 * rattle) * env
    return out


def siren():
    x = t(3.0)
    tone = np.sin(2 * np.pi * np.cumsum(np.where(x % 1.0 < 0.5, 770, 960)) / SR)
    return lowpass(tone, 900) * np.linspace(0.15, 1.0, len(x))     # 멀리서 가까워진다


def heart(period):
    out = np.zeros(int(SR * period))
    x = t(0.16)
    for at, amp in ((0.0, 1.0), (min(0.22, period * 0.3), 0.7)):    # 쿵-쿵
        thud = (np.sin(2 * np.pi * 58 * x) + 0.45 * np.sin(2 * np.pi * 116 * x)) * np.exp(-24 * x)
        i = int(SR * at)
        out[i:i + len(x)] += amp * thud
    return out


def save(name, x, peak):
    x = x / np.max(np.abs(x)) * peak
    with wave.open(str(OUT / f'{name}.wav'), 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((x * 32767).astype('<i2').tobytes())


if __name__ == '__main__':
    save('doorbell', doorbell(), 0.7)
    save('microwave', microwave(), 0.8)
    save('ironDoor', iron_door(), 0.5)
    save('breath', breath(), 0.6)
    save('drawer', drawer(), 0.5)
    save('vibrate', vibrate(), 0.6)
    save('siren', siren(), 0.4)
    save('heart1', heart(1.1), 0.6)
    save('heart2', heart(0.8), 0.75)
    save('heart3', heart(0.55), 0.9)
