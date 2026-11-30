import os
#!/usr/bin/env python3
import numpy as np
from scipy.signal import butter, lfilter
from scipy.io import wavfile

SR = 44100
DUR = 38.0
N = int(SR * DUR)
music = np.zeros(N)
sfx = np.zeros(N)
rng = np.random.default_rng(7)


def T(d):
    return np.arange(int(d * SR)) / SR


def fade(s, ms=5):
    n = min(len(s) // 2, int(SR * ms / 1000))
    if n > 0:
        s[:n] *= np.linspace(0, 1, n); s[-n:] *= np.linspace(1, 0, n)
    return s


def add(buf, t, sig, g=1.0):
    i = int(t * SR)
    if i >= len(buf) or i + len(sig) <= 0:
        return
    j = min(len(buf), i + len(sig))
    buf[i:j] += sig[:j - i] * g


def tone(f, d, kind="sine", decay=0.0):
    t = T(d)
    ph = 2 * np.pi * f * t
    if kind == "sine": s = np.sin(ph)
    elif kind == "tri": s = 2 / np.pi * np.arcsin(np.sin(ph))
    elif kind == "saw": s = 2 * ((f * t) % 1) - 1
    elif kind == "sq": s = np.tanh(3 * np.sin(ph))
    if decay: s = s * np.exp(-t * decay)
    return fade(s)


def sweep(f0, f1, d, decay=0.0, kind="sine"):
    t = T(d)
    f = f0 * (f1 / f0) ** (t / d)
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) if kind == "sine" else 2 * ((ph / (2 * np.pi)) % 1) - 1
    if decay: s = s * np.exp(-t * decay)
    return fade(s)


def noise(d):
    return rng.standard_normal(int(d * SR))


def lp(x, fc, o=2):
    b, a = butter(o, fc / (SR / 2), "low"); return lfilter(b, a, x)


def hp(x, fc, o=2):
    b, a = butter(o, fc / (SR / 2), "high"); return lfilter(b, a, x)


def bp(x, f1, f2, o=2):
    b, a = butter(o, [f1 / (SR / 2), f2 / (SR / 2)], "band"); return lfilter(b, a, x)


def piano(f, d=1.2, g=1.0):
    t = T(d)
    s = (np.sin(2 * np.pi * f * t) + 0.45 * np.sin(4 * np.pi * f * t) + 0.18 * np.sin(6 * np.pi * f * t)
         + 0.08 * np.sin(8 * np.pi * f * t))
    s *= np.exp(-t * 3.2) * np.minimum(1, t / 0.004)
    return fade(s) * g


# ------------------------------------------------------------ SFX
def thud(t, g=1.0):
    add(sfx, t, sweep(140, 38, 0.32, 11), 0.9 * g)
    add(sfx, t, fade(lp(noise(0.09), 900) * np.exp(-T(0.09) * 40)), 0.9 * g)


def kaching(t, g=1.0):
    add(sfx, t, tone(1568, 0.08, decay=20), 0.25 * g)
    add(sfx, t + 0.07, tone(2093, 0.7, decay=6), 0.3 * g)
    add(sfx, t + 0.07, tone(4186, 0.5, decay=9), 0.08 * g)
    add(sfx, t + 0.07, tone(2637, 0.6, decay=7), 0.15 * g)


def whoosh(t, d=0.35, g=1.0):
    n = bp(noise(d), 400, 3500) * np.sin(np.linspace(0, np.pi, int(d * SR))) ** 2
    add(sfx, t, fade(n), 0.25 * g)


def squeak(t, g=1.0):
    add(sfx, t, sweep(650, 2200, 0.18, 2), 0.22 * g)


def boing(t, g=1.0):
    d = 0.5; tt = T(d)
    f = 180 + 420 * tt / d + 35 * np.sin(2 * np.pi * 22 * tt)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 4)
    add(sfx, t, fade(s), 0.3 * g)


def step(t, g=1.0):
    add(sfx, t, fade(lp(noise(0.04), 700) * np.exp(-T(0.04) * 60)), 0.35 * g)


def sparkle(t, g=1.0):
    for i, f in enumerate((2093, 2637, 3136, 4186, 5274)):
        add(sfx, t + i * 0.045, tone(f, 0.4, decay=9), 0.09 * g)


def pop(t, g=1.0):
    add(sfx, t, sweep(300, 1000, 0.09, 25), 0.35 * g)


def whistle_fall(t, d=0.45, g=1.0):
    add(sfx, t, sweep(1900, 380, d, 0.5), 0.16 * g)


def scratch(t, g=1.0):
    d = 0.45; tt = T(d)
    f = 300 + 900 * np.abs(np.sin(2 * np.pi * 3.2 * tt))
    s = (2 * ((np.cumsum(f) / SR) % 1) - 1) * 0.5 + bp(noise(d), 800, 4000) * 0.6
    add(sfx, t, fade(s * np.exp(-tt * 3)), 0.35 * g)


def heartbeat(t, g=1.0):
    add(sfx, t, sweep(75, 40, 0.16, 18), 0.6 * g)
    add(sfx, t + 0.22, sweep(65, 38, 0.16, 18), 0.4 * g)


def shatter(t, g=1.0):
    add(sfx, t, fade(hp(noise(0.6), 3000) * np.exp(-T(0.6) * 7)), 0.25 * g)
    r = np.random.default_rng(3)
    for i in range(8):
        add(sfx, t + r.uniform(0, 0.25), tone(r.uniform(3000, 6500), 0.25, decay=18), 0.08 * g)


def chime(t, g=1.0):
    for i, f in enumerate((1047, 1319, 1568, 2093)):
        add(sfx, t + i * 0.09, tone(f, 1.2, decay=3), 0.08 * g)


def dun(t, d, g=1.0):
    s = sum(tone(f, d, "saw") for f in (65.4, 98.0, 130.8, 155.6))
    s = lp(s, 700) * np.exp(-T(d) * (1.5 / d))
    add(sfx, t, fade(s, 10), 0.22 * g)
    add(sfx, t, sweep(110, 45, 0.4, 8), 0.7 * g)


# ------------------------------------------------------------ music
C, G, Am, F = [261.6, 329.6, 392.0], [196.0, 246.9, 293.7], [220.0, 261.6, 329.6], [174.6, 220.0, 261.6]
ROOTS = {0: 130.8, 1: 98.0, 2: 110.0, 3: 87.3}
kick = sweep(160, 45, 0.2, 16)
clap = fade(bp(noise(0.14), 900, 4000) * np.exp(-T(0.14) * 28))
hat = fade(hp(noise(0.03), 7000) * np.exp(-T(0.03) * 90))


def upbeat(t0, t1, g=1.0):
    beat = 0.5
    prog_ = [C, G, Am, F]
    mel = [659.3, 784.0, 880.0, 784.0, 659.3, 587.3, 523.3, 587.3,
           659.3, 784.0, 1046.5, 880.0, 784.0, 659.3, 587.3, 659.3]
    nb = int((t1 - t0) / beat)
    for b in range(nb):
        tb = t0 + b * beat
        bar = (b // 4) % 4
        add(music, tb, kick, 0.55 * g)
        if b % 2 == 1:
            add(music, tb, clap, 0.22 * g)
        for e in (0, 0.25):
            add(music, tb + e, hat, 0.07 * g)
        add(music, tb, tone(ROOTS[bar], 0.24, "tri", 6), 0.35 * g)
        add(music, tb + 0.25, tone(ROOTS[bar] * 2, 0.2, "tri", 8), 0.2 * g)
        for f in prog_[bar]:
            add(music, tb + 0.25, tone(f * 2, 0.16, "sine", 14), 0.05 * g)
        for e in (0, 0.25):
            idx = int((b * 2 + e * 4)) % 16
            if (b * 2 + int(e * 4)) % 3 != 2:
                add(music, tb + e, tone(mel[idx], 0.2, "sq", 12), 0.045 * g)


def sad(t0, t1, g=1.0, chords=None, step_=0.3, cdur=2.4, bright=False):
    chords = chords or [Am, F, C, G]
    t = t0; ci = 0
    while t < t1 - 0.1:
        ch = chords[ci % 4]
        notes = [ch[0], ch[1], ch[2], ch[0] * 2, ch[2], ch[1], ch[2], ch[0] * 2]
        k = 0; tt = t
        while tt < min(t + cdur, t1) - 0.05:
            add(music, tt, piano(notes[k % 8] * (2 if bright else 1), 1.3), 0.13 * g)
            k += 1; tt += step_
        d = min(cdur, t1 - t)
        pad = sum(tone(f / 2, d, "saw") for f in ch)
        env = np.minimum(1, T(d) / 0.8) * np.minimum(1, (d - T(d)) / 0.5)
        add(music, t, lp(pad, 900 if bright else 600) * env, 0.035 * g)
        add(music, t, tone(ch[0] / 2, d, "sine") * np.exp(-T(d) * 0.8), 0.18 * g)
        t += cdur; ci += 1


# ------------------------------------------------------------ timeline
def ding(t, g=1.0):
    add(sfx, t, tone(1760, 0.5, decay=8), 0.18 * g); add(sfx, t + 0.09, tone(2349, 0.6, decay=7), 0.15 * g)

def tick(t, g=1.0):
    add(sfx, t, fade(hp(noise(0.015), 3000) * np.exp(-T(0.015) * 200)), 0.35 * g)

def sigh(t, g=1.0):
    d = 0.9; n = lp(noise(d), 1200) * np.sin(np.linspace(0, np.pi, int(d * SR))) ** 2
    add(sfx, t, fade(n), 0.25 * g)

# music
sad(0.0, 1.3, 0.5, chords=[C, G, Am, F], step_=0.3, cdur=2.0, bright=True)
i0 = int(1.15 * SR); music[i0:i0 + 2205] *= np.linspace(1, 0, 2205); music[i0 + 2205:int(3.4 * SR)] = 0
upbeat(3.4, 7.2, 1.0)
sad(7.2, 11.0, 0.6)
upbeat(11.0, 13.0, 0.8)
sad(18.6, 22.4, 1.0, chords=[C, G, Am, F], step_=0.25, cdur=2.0, bright=True)
upbeat(22.4, 30.6, 0.85)
upbeat(32.5, 38.0, 0.8)
music[-int(0.5 * SR):] *= np.linspace(1, 0, int(0.5 * SR))

# SFX
ding(0.25, 0.6); ding(0.75, 0.5)
pop(1.2); whoosh(1.15, 0.3); sparkle(1.22, 0.8)
dun(1.5, 0.5, 0.8)
for i in range(int(2.0 / 0.08)):
    step(3.4 + i * 0.08, 0.5)
for tt in (3.4 + 0.36, 3.4 + 1.07, 3.4 + 1.79):
    whoosh(tt, 0.3, 0.7)
for i in range(10):
    add(sfx, 7.4 + i * 0.57, fade(bp(noise(0.12), 2000, 6000) * np.exp(-T(0.12) * 25)), 0.12)
add(sfx, 9.7, sweep(500, 900, 0.3, 4), 0.06)
for i in range(int(2.0 / 0.45)):
    step(11.0 + i * 0.45, 0.5)
    add(sfx, 11.1 + i * 0.45, fade(bp(noise(0.15), 1500, 5000) * np.exp(-T(0.15) * 15)), 0.08)
thud(13.0, 1.1); add(sfx, 13.0, tone(420, 0.6, decay=6), 0.3); boing(13.05, 0.6)
thud(13.35, 0.6)
for i in range(int(3.8 / 0.25)):
    tick(14.8 + i * 0.25 * (1 - i / 40))
sigh(15.5); sigh(16.9)
add(sfx, 17.6, sweep(320, 140, 0.8, 1), 0.12)
fd = 3.8; ft = T(fd)
buzz = (2 * ((np.cumsum(220 + 40 * np.sin(2 * np.pi * 3 * ft)) / SR) % 1) - 1)
add(sfx, 14.8, lp(buzz, 1500) * np.minimum(1, ft / 0.3) * np.minimum(1, (fd - ft) / 0.3), 0.03)
chime(19.4, 1.0); sparkle(20.2, 1.0); add(sfx, 20.2, sweep(2500, 900, 0.7, 2), 0.06)
for st in np.arange(22.6, 23.6, 0.3):
    step(st, 0.4)
for tb in (23.6, 24.0, 25.0, 25.5, 26.0, 26.15):
    pop(tb, 0.7)
thud(26.7, 0.4); thud(27.35, 0.4)
pop(29.7); pop(29.9, 0.7); pop(30.1, 0.6)
music[int(30.55 * SR):int(32.5 * SR)] *= 0.0
pop(30.6); whoosh(30.55, 0.3); ding(30.7, 1.0)
heartbeat(31.1, 0.7); heartbeat(31.9, 0.7)
chime(32.0, 0.8); whoosh(32.05, 0.3, 0.6)
pop(32.65); pop(32.8, 0.7); pop(33.0, 0.6)
whoosh(33.8, 0.4); pop(33.9); pop(34.35); pop(36.35); pop(36.85)

vo = np.zeros(N)
from vo3_segments import SEG
for i, (s0, s1, d, tp) in enumerate(SEG):
    _, v = wavfile.read(f"vo3/seg{i:02d}.wav")
    v = v.astype(float); v /= np.max(np.abs(v)) / 0.9
    add(vo, d, v)
env = np.convolve(np.abs(vo), np.ones(int(0.25 * SR)) / int(0.25 * SR), mode="same")
env = np.clip(env / 0.05, 0, 1)
mix = music * 0.85 * (1 - 0.65 * env) + sfx * (1 - 0.35 * env) + vo
mix = np.tanh(mix * 1.1)
mix /= np.max(np.abs(mix)) / 0.92
wavfile.write("audio3.wav", SR, (np.stack([mix, mix], 1) * 32767).astype(np.int16))
print("ok")
