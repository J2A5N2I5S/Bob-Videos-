import os
import os
#!/usr/bin/env python3
import numpy as np
from scipy.signal import butter, lfilter
from scipy.io import wavfile

SR = 44100
DUR = 39.0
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
def horn(t, g=1.0, f=420):
    d = 0.28
    s = (np.tanh(3 * np.sin(2 * np.pi * f * T(d))) + np.tanh(3 * np.sin(2 * np.pi * f * 1.26 * T(d)))) * 0.5
    add(sfx, t, fade(lp(s, 2500), 8), 0.12 * g)

def jet(t, d, g=1.0, rise=True):
    n = bp(noise(d), 200, 2500)
    env = (np.linspace(0.2, 1, int(d * SR)) if rise else np.ones(int(d * SR))) * np.minimum(1, (d - T(d)) / 0.3)
    add(sfx, t, fade(n * env), 0.12 * g)

def beep(t, g=1.0):
    add(sfx, t, tone(1050, 0.12, "sq", 4), 0.08 * g)

def chirp(t, g=1.0):
    add(sfx, t, sweep(2800, 4200, 0.08, 10), 0.06 * g); add(sfx, t + 0.1, sweep(3000, 4500, 0.07, 10), 0.05 * g)

def bell(t, g=1.0):
    for k in (0, 0.18):
        add(sfx, t + k, tone(2400, 0.5, decay=8), 0.12 * g); add(sfx, t + k, tone(3600, 0.4, decay=10), 0.05 * g)

# music
def tick(t, g=1.0):
    add(sfx, t, fade(hp(noise(0.015), 3000) * np.exp(-T(0.015) * 200)), 0.35 * g)

def pluck(t, freqs, g=1.0):
    for k, f in enumerate(freqs):
        add(sfx, t + k * 0.012, tone(f, 0.6, "tri", 5), 0.06 * g)

def groan(t, g=1.0):
    d = 0.8; s = lp(sweep(160, 90, d, 1.5, "saw"), 600)
    add(sfx, t, fade(s, 30), 0.25 * g)

def buzzer(t, g=1.0):
    add(sfx, t, fade(lp(tone(110, 0.35, "sq") + tone(116, 0.35, "sq"), 1200), 10), 0.12 * g)

def clank(t, g=1.0):
    add(sfx, t, tone(1800, 0.25, decay=18), 0.15 * g); add(sfx, t, tone(2650, 0.2, decay=22), 0.1 * g)
    add(sfx, t, fade(hp(noise(0.03), 2000)), 0.2 * g)

def moo(t, g=1.0):
    d = 0.9; tt = T(d)
    f = 140 - 30 * tt / d + 6 * np.sin(2 * np.pi * 5 * tt)
    s = 2 * ((np.cumsum(f) / SR) % 1) - 1
    add(sfx, t, fade(lp(s, 900) * np.sin(np.linspace(0, np.pi, int(d * SR))), 20), 0.3 * g)

def cluck(t, g=1.0):
    for k in range(3):
        add(sfx, t + k * 0.09, fade(bp(tone(900 + k * 80, 0.06, "sq"), 600, 3000) * np.exp(-T(0.06) * 30)), 0.12 * g)

def snip(t, g=1.0):
    add(sfx, t, fade(hp(noise(0.03), 4000) * np.exp(-T(0.03) * 120)), 0.25 * g)

upbeat(3.4, 10.6, 0.9)
sad(10.6, 14.2, 0.5, chords=[C, G, Am, F], step_=0.3, cdur=1.8, bright=True)
upbeat(14.2, 17.8, 0.6)
sad(21.4, 25.0, 0.5)
sad(25.0, 28.6, 0.6, chords=[C, G, Am, F], step_=0.3, cdur=1.8, bright=True)
upbeat(28.6, 33.0, 0.95)
upbeat(35.5, 39.0, 0.75)
music[-int(0.5 * SR):] *= np.linspace(1, 0, int(0.5 * SR))

# S1
add(sfx, 0.2, fade(hp(noise(0.03), 2000)), 0.2)
for i in range(4):
    add(sfx, 0.4 + i * 0.12, fade(bp(noise(0.1), 2000, 6000) * np.exp(-T(0.1) * 25)), 0.1)
for i in range(4):
    pop(1.0 + i * 0.06, 0.6)
sparkle(1.05, 0.6); dun(1.3, 0.5, 0.7)
# S2
kaching(4.6, 1.0); sparkle(4.65, 0.8)
# S3
for i in range(int(3.6 / 0.15)):
    add(sfx, 7.0 + i * 0.15, fade(bp(noise(0.05), 800, 3000) * np.exp(-T(0.05) * 50)), 0.12)
for i in range(7):
    pop(7.3 + i * 0.4, 0.4)
whoosh(7.0, 0.5); whoosh(8.0, 0.5); whoosh(9.0, 0.5)
# S4
for i in range(3):
    pop(11.0 + i * 0.35, 0.4)
cluck(11.3, 0.8)
# S5
for i in range(int(3.6 / 0.26)):
    snip(14.25 + i * 0.26)
cluck(14.7); cluck(15.4)
buzzer(16.7)
# S6
moo(19.0); moo(20.2, 1.1)
for i in range(6):
    add(sfx, 17.9 + i * 0.6, sweep(220, 160, 0.25, 6, "saw"), 0.04)
# S7
for tt in (22.05, 23.05, 24.05):
    pop(tt, 0.7)
for k, f in enumerate((233.1, 220.0, 207.7, 196.0)):
    add(sfx, 24.3 + k * 0.28, fade(lp(tone(f, 0.3 if k < 3 else 0.7, "saw"), 1200) * np.exp(-T(0.3 if k < 3 else 0.7) * 2), 15), 0.12)
rn = lp(hp(noise(0.7), 500), 4000)
add(sfx, 24.3, fade(rn, 100), 0.06)
# S8
chime(25.5, 1.0); sparkle(25.55, 0.8); pop(25.5, 0.6)
# S9
pop(29.2, 0.8); pop(30.5); pop(30.7, 0.7); pop(30.9, 0.6)
# S10
music[int(33.0 * SR):int(35.5 * SR)] *= 0.0
pr = lp(noise(2.5), 700) * (0.6 + 0.4 * np.sin(2 * np.pi * 12 * T(2.5)))
add(sfx, 33.0, fade(pr, 100), 0.12)
for i in range(6):
    kaching(33.1 + i * 0.4, 0.35)
dun(33.3, 0.33); dun(33.65, 0.4); dun(34.05, 1.3, 1.2)
whoosh(35.5, 0.4); pop(35.6); pop(37.65); pop(38.15)

vo = np.zeros(N)
from vo8_segments import SEG
for i, (s0, s1, d, tp) in enumerate(SEG):
    _, v = wavfile.read(f"vo8/seg{i:02d}.wav")
    v = v.astype(float); v /= np.max(np.abs(v)) / 0.9
    add(vo, d, v)
env = np.convolve(np.abs(vo), np.ones(int(0.25 * SR)) / int(0.25 * SR), mode="same")
env = np.clip(env / 0.05, 0, 1)
mix = music * 0.85 * (1 - 0.65 * env) + sfx * (1 - 0.35 * env) + vo
mix = np.tanh(mix * 1.1)
mix /= np.max(np.abs(mix)) / 0.92
wavfile.write("audio8.wav", SR, (np.stack([mix, mix], 1) * 32767).astype(np.int16))
print("ok")
