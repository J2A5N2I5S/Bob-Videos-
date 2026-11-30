import os
#!/usr/bin/env python3
import numpy as np
from scipy.signal import butter, lfilter
from scipy.io import wavfile

SR = 44100
DUR = 37.0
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
# tense intro -> sad -> upbeat love -> villain -> anger -> dun
sad(0.0, 3.4, 0.6)
upbeat(3.4, 10.0, 0.8)
sad(10.0, 16.4, 0.9, chords=[C, G, Am, F], step_=0.25, cdur=2.0, bright=True)
upbeat(16.4, 23.0, 1.0)
music[int(22.95 * SR):int(23.1 * SR)] *= np.linspace(1, 0, int(0.15 * SR))
# villain theme: low pulses
for i in range(int((26.0 - 23.1) / 0.5)):
    tb = 23.1 + i * 0.5
    add(music, tb, tone(55 if (i // 4) % 2 == 0 else 51.9, 0.45, "saw") * np.exp(-T(0.45) * 4), 0.25)
    add(music, tb + 0.25, tone(220 if i % 2 else 207.7, 0.15, "sq", 15), 0.05)
# anger: driving kick + low saw
for i in range(int((31.4 - 26.0) / 0.25)):
    tb = 26.0 + i * 0.25
    if i % 2 == 0:
        add(music, tb, kick, 0.45)
    add(music, tb, tone(65.4 if i % 8 < 4 else 61.7, 0.22, "saw") * np.exp(-T(0.22) * 8), 0.18)
    add(music, tb, hat, 0.06)
music[int(31.5 * SR):int(33.6 * SR)] *= 0.0
_m = music.copy(); music[:] = 0
upbeat(33.6, 37.0, 0.7)
endpart = music.copy(); music[:] = _m
music += endpart
music[-int(0.4 * SR):] *= np.linspace(1, 0, int(0.4 * SR))

# SFX
squeak(0.35); whoosh(0.4, 0.25)
thud(0.7); kaching(0.73)
sparkle(1.95, 0.6); pop(1.95, 0.8)
whoosh(3.45, 0.35, 0.6)
for ti in (4.4, 5.6, 6.55):
    thud(ti); kaching(ti + 0.04)
whoosh(4.15, 0.25, 0.6); whoosh(5.35, 0.25, 0.6); whoosh(6.3, 0.25, 0.6)
whoosh(7.0, 0.5, 0.9)
for ti in (7.3, 7.7):
    kaching(ti, 0.8); thud(ti, 0.35)
whistle_fall(8.0, 0.4)
thud(8.4, 1.4); kaching(8.43, 1.1)
for i in range(8):
    kaching(9.0 + i * 0.12, 0.35)
for st in np.arange(10.0, 10.7, 0.08):
    step(st, 0.7)
whoosh(10.0, 0.6, 1.0)
add(sfx, 10.65, fade(bp(noise(0.3), 1500, 5000) * np.exp(-T(0.3) * 10)), 0.25)  # skid
chime(11.4, 0.8); whoosh(11.5, 0.5, 0.6)
whoosh(13.75, 0.25)
thud(14.0); kaching(14.04)
whoosh(14.4, 0.4, 0.6)
squeak(15.35, 0.6); pop(15.6, 0.8)
pop(17.0); pop(17.2, 0.7); pop(17.45, 0.6)
pop(22.3); pop(22.45, 0.7); pop(22.6, 0.6); boing(22.0, 0.7)
sparkle(24.7, 0.7)
whoosh(26.0, 0.3, 1.2)
thud(26.25, 1.1)
thud(26.6); kaching(26.63)
for j in range(6):
    kaching(27.1 + j * 0.25 + 0.4, 0.4)
add(sfx, 29.0, sweep(200, 120, 0.4, 3, "saw"), 0.15)
for ts in (29.6, 30.0, 30.4):
    thud(ts, 0.7)
add(sfx, 29.1, fade(hp(noise(1.6), 2500) * 0.3), 0.15)  # steam hiss
step(31.45, 0.5); squeak(31.6); whoosh(31.65, 0.25)
thud(31.95); kaching(31.98, 1.1)
dun(32.2, 0.33); dun(32.55, 0.4); dun(32.95, 1.4, 1.2)
whoosh(33.6, 0.4); pop(33.7); pop(34.1)

vo = np.zeros(N)
if os.path.exists("vo2_segments.py"):
    from vo2_segments import SEG
    for i, (s0, s1, d, tp) in enumerate(SEG):
        _, v = wavfile.read(f"vo2/seg{i:02d}.wav")
        v = v.astype(float); v /= np.max(np.abs(v)) / 0.9
        add(vo, d, v)
env = np.convolve(np.abs(vo), np.ones(int(0.25 * SR)) / int(0.25 * SR), mode="same")
env = np.clip(env / 0.05, 0, 1)
mix = music * 0.85 * (1 - 0.65 * env) + sfx * (1 - 0.35 * env) + vo
mix = np.tanh(mix * 1.1)
mix /= np.max(np.abs(mix)) / 0.92
wavfile.write("audio2.wav", SR, (np.stack([mix, mix], 1) * 32767).astype(np.int16))
print("ok")
