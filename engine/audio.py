#!/usr/bin/env python3
import numpy as np
from scipy.signal import butter, lfilter
from scipy.io import wavfile

SR = 44100
DUR = 35.8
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
upbeat(0.0, 15.5, 1.0)
scratch(15.45)
sad(16.0, 26.6, 1.0)
sad(26.4, 31.25, 1.1, chords=[C, G, Am, F], step_=0.25, cdur=2.0, bright=True)
# soft kick for the happy moment
for i in range(int((31.2 - 28.4) / 0.5)):
    add(music, 28.4 + i * 0.5, kick, 0.3)
    add(music, 28.4 + i * 0.5 + 0.25, hat, 0.05)
# end card music
eg = np.zeros(N)
_m = music.copy(); music[:] = 0
upbeat(32.9, 35.8, 0.7)
endpart = music.copy(); music[:] = _m
endpart[int(32.9 * SR):] *= np.linspace(0.3, 1, N - int(32.9 * SR)) ** 0.5
music += endpart
music[int(31.25 * SR):int(32.9 * SR)] *= 0.0
# fade end
music[-int(0.4 * SR):] *= np.linspace(1, 0, int(0.4 * SR))

# S1
for st in (0.11, 0.33, 0.56, 0.78):
    step(st)
squeak(1.0); whoosh(1.05, 0.3)
thud(1.38); kaching(1.42)
# S2
whoosh(3.25, 0.4, 0.6)
sparkle(4.1); pop(4.35, 0.7)
boing(4.8)
for ti in (5.35, 6.35, 7.15):
    thud(ti); kaching(ti + 0.04)
whoosh(5.7, 0.25, 0.6); whoosh(6.0, 0.3, 0.8); whoosh(6.55, 0.25, 0.6); whoosh(6.85, 0.3, 0.8)
# S3
for ti in (8.3, 8.7, 9.1, 9.4):
    kaching(ti, 0.8); thud(ti, 0.35)
whoosh(8.05, 0.5, 0.9)
whistle_fall(9.6)
thud(10.05, 1.4); kaching(10.08, 1.1)
add(sfx, 10.3, sweep(900, 1400, 0.3, 4), 0.08)
kaching(11.6, 1.3); sparkle(11.65, 1.2); kaching(11.85, 0.8)
# S4
pop(14.1, 0.8); pop(14.4, 0.6)
for ti in (15.5, 16.9, 18.0):
    thud(ti, 0.9)
    add(sfx, ti + 0.05, tone(1046, 0.5, decay=8), 0.06)
for st in np.arange(18.3, 19.5, 0.27):
    step(st, 0.5)
# S5 rain + heartbeat
rd = 27.6 - 19.5
r = lp(hp(noise(rd), 500), 4000)
env = np.minimum(1, T(rd) / 0.8) * np.clip((27.6 - 19.5 - T(rd)) / 2.2, 0, 1)
add(sfx, 19.5, r * env, 0.07)
for hb in (20.2, 21.6, 23.0, 24.4):
    heartbeat(hb, 0.8)
# S6
for st in np.arange(25.0, 26.3, 0.3):
    step(st, 0.5)
chime(26.9); whoosh(27.1, 0.5, 0.7)
step(28.0, 0.6)
shatter(28.4); sparkle(28.45, 1.0)
pop(29.25); pop(29.4, 0.7); pop(29.6, 0.6)
# S7
step(30.75, 0.5); squeak(30.95); whoosh(31.0, 0.25)
thud(31.3); kaching(31.33, 1.1)
dun(31.5, 0.33); dun(31.85, 0.4); dun(32.3, 1.4, 1.2)
whoosh(32.9, 0.4); pop(33.0); pop(33.4)

# voiceover + ducking
from vo_segments import SEG
vo = np.zeros(N)
for i, (s0, s1, d, tp) in enumerate(SEG):
    _, v = wavfile.read(f"vo/seg{i:02d}.wav")
    v = v.astype(float); v /= np.max(np.abs(v)) / 0.9
    add(vo, d, v)
vo /= np.max(np.abs(vo)) / 0.9
env = np.abs(vo)
win = int(0.25 * SR)
env = np.convolve(env, np.ones(win) / win, mode="same")
env = np.clip(env / 0.05, 0, 1)
duck = 1 - 0.65 * env
mix = music * 0.85 * duck + sfx * (1 - 0.35 * env) + vo * 1.0
mix = np.tanh(mix * 1.1)
mix /= np.max(np.abs(mix)) / 0.92
st = np.stack([mix, mix], 1)
wavfile.write("audio.wav", SR, (st * 32767).astype(np.int16))
print("ok", len(mix) / SR)
