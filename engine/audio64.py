import os
#!/usr/bin/env python3
import numpy as np
from scipy.signal import butter, lfilter
from scipy.io import wavfile

SR = 44100
import bob64 as BV
DUR = BV.DUR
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

ST = BV.ST


def drone(t0, t1, g=1.0, f=55.0):
    d = t1 - t0
    s = lp(tone(f, d, "saw") + tone(f * 1.01, d, "saw") + 0.5 * tone(f * 1.5, d, "saw"), 300)
    env = np.minimum(1, T(d) / 0.3) * np.minimum(1, (d - T(d)) / 0.3)
    add(music, t0, s * env, 0.09 * g)


def mute(t0, t1, k=0.0):
    music[int(t0 * SR):int(t1 * SR)] *= k


def warp(t, g=1.0):
    add(sfx, t, sweep(200, 1800, 0.7, 1.5), 0.12 * g)
    add(sfx, t, sweep(300, 2400, 0.7, 1.5), 0.06 * g)
    whoosh(t + 0.1, 0.6, 1.0 * g)
    sparkle(t + 0.3, 0.8 * g)


def dreamy(t0, t1, g=1.0):
    # music-box arpeggio
    notes = [784.0, 987.8, 1174.7, 1568.0, 1174.7, 987.8]
    tt = t0; k = 0
    while tt < t1 - 0.1:
        add(music, tt, piano(notes[k % 6], 0.9), 0.08 * g); tt += 0.25; k += 1


def laugh_evil(t, g=1.0):
    for k in range(5):
        add(sfx, t + k * 0.16, fade(lp(tone(110 - k * 4, 0.12, "saw"), 700)), 0.18 * g)



def bark(t, g=1.0):
    for k in range(2):
        d = 0.14; tt = T(d)
        f = 420 - 900 * tt
        s = (2 * ((np.cumsum(f) / SR) % 1) - 1) * np.exp(-tt * 18)
        add(sfx, t + k * 0.2, fade(lp(s, 1800) + 0.3 * bp(noise(d), 500, 2000) * np.exp(-tt * 25)), 0.22 * g)


def meow(t, g=1.0):
    d = 0.6; tt = T(d)
    f = 600 + 350 * np.sin(np.pi * tt / d)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.4 * np.sin(4 * np.pi * np.cumsum(f) / SR)
    add(sfx, t, fade(s * np.sin(np.pi * tt / d), 20), 0.09 * g)


def coo(t, g=1.0):
    for k in range(2):
        add(sfx, t + k * 0.3, fade(lp(tone(320 - k * 30, 0.25, "tri"), 600) * np.sin(np.linspace(0, np.pi, int(0.25 * SR))), 20), 0.18 * g)


def squawk(t, g=1.0):
    d = 0.3; tt = T(d)
    f = 900 + 500 * np.sin(2 * np.pi * 9 * tt)
    s = (2 * ((np.cumsum(f) / SR) % 1) - 1)
    add(sfx, t, fade(bp(s, 600, 3500) * np.exp(-tt * 5), 15), 0.18 * g)


def tweet(t, g=1.0):
    for k in range(3):
        add(sfx, t + k * 0.11, sweep(3000, 4800, 0.07, 8), 0.06 * g)


def bloop(t, g=1.0):
    add(sfx, t, sweep(250, 700, 0.12, 12), 0.25 * g)


# ------------------------------------------------------------ Schrumpf-Lügen timeline
KA = BV.FA


def shrink_sfx(t, g=1.0):
    add(sfx, t, sweep(1400, 220, 0.45, 2), 0.14 * g)
    whoosh(t, 0.35, 0.8 * g)
    pop(t + 0.35, 0.8 * g)


def grow_sfx(t, g=1.0):
    add(sfx, t, sweep(220, 1500, 0.5, 1.5), 0.12 * g)
    sparkle(t + 0.2, 0.9 * g)


def hiss(t, g=1.0):
    add(sfx, t, fade(bp(noise(0.7), 2500, 7000) * np.sin(np.linspace(0, np.pi, int(0.7 * SR))), 20), 0.18 * g)


def float_pad(t0, t1, g=1.0):
    d = t1 - t0
    for f in (523.3, 659.3, 784.0):
        s = tone(f, d, "sine") + 0.3 * tone(f * 2.003, d, "sine")
        env = np.minimum(1, T(d) / 0.6) * np.minimum(1, (d - T(d)) / 0.5)
        add(music, t0, s * env * (1 + 0.3 * np.sin(2 * np.pi * 0.5 * T(d))), 0.03 * g)


def lift(t, g=1.0):
    add(sfx, t, sweep(180, 1400, 0.9, 1.0), 0.12 * g); sparkle(t + 0.5, 0.7 * g)


def splash(t, g=1.0):
    add(sfx, t, fade(lp(noise(0.9), 2500) * np.exp(-T(0.9) * 4)), 0.5 * g)
    add(sfx, t, sweep(120, 40, 0.4, 6), 0.6 * g)
    for k in range(6):
        add(sfx, t + 0.1 + k * 0.08, sweep(600 + 120 * k, 1400, 0.06, 20), 0.08 * g)


def slurp(t, d=1.2, g=1.0):
    tt = T(d); f = 400 + 200 * np.sin(2 * np.pi * 6 * tt)
    s = bp(noise(d), 300, 1800) * (0.5 + 0.5 * np.sin(2 * np.pi * 7 * tt)) + 0.3 * np.sin(2 * np.pi * np.cumsum(f) / SR)
    add(sfx, t, fade(s, 30), 0.12 * g)



def notif(t, g=1.0):
    add(sfx, t, tone(1318.5, 0.09, decay=25), 0.18 * g); add(sfx, t + 0.09, tone(1760, 0.25, decay=12), 0.18 * g)


def buzz(t, d=0.6, g=1.0):
    tt = T(d); s = np.tanh(4 * np.sin(2 * np.pi * 150 * tt)) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 6 * tt)))
    add(sfx, t, fade(lp(s, 900), 10), 0.12 * g)


def knock(t, g=1.0):
    for k in range(2):
        add(sfx, t + k * 0.22, fade(lp(noise(0.06), 600) * np.exp(-T(0.06) * 50)), 0.8 * g)
        add(sfx, t + k * 0.22, sweep(180, 90, 0.08, 30), 0.4 * g)


def laugh_crowd(t, d=1.6, g=1.0):
    r = np.random.default_rng(11)
    for k in range(int(d * 8)):
        tt = t + k * 0.12 + r.uniform(0, 0.05)
        add(sfx, tt, fade(bp(tone(r.uniform(250, 480), 0.09, "saw"), 300, 2500) * np.exp(-T(0.09) * 20)), 0.07 * g)


def tick_down(t0, t1, n, g=1.0):
    for k in range(n):
        add(sfx, t0 + (t1 - t0) * k / max(1, n), tone(2200 - 8 * k, 0.03, decay=60), 0.06 * g)


def truck_horn(t, d=0.8, g=1.0):
    for f in (233.1, 293.7):
        add(sfx, t, fade(lp(tone(f, d, "saw"), 1800), 20), 0.08 * g)


def engine_roar(t, d, g=1.0):
    tt = T(d); f = 50 + 30 * tt / d
    s = np.tanh(3 * np.sin(2 * np.pi * np.cumsum(np.full(len(tt), 1.0) * f) / SR)) * np.minimum(1, tt / (0.6 * d))
    add(sfx, t, fade(lp(s + 0.3 * noise(d), 700), 80), 0.18 * g)


FA = BV.FA
D = lambda i, f: FA(i, f)


def rustle(t, d=0.8, g=1.0):
    tt = T(d)
    s = bp(noise(d), 1500, 6000) * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * 9 * tt)))
    add(sfx, t, fade(s * np.sin(np.pi * tt / d), 20), 0.14 * g)


def roar(t, d=0.9, g=1.0):
    tt = T(d); f = 90 + 40 * np.sin(np.pi * tt / d)
    s = 2 * ((np.cumsum(f) / SR) % 1) - 1
    s = lp(s + 0.6 * bp(noise(d), 200, 1500), 1400) * np.sin(np.pi * tt / d) * (1 + 0.4 * np.sin(2 * np.pi * 28 * tt))
    add(sfx, t, fade(s, 20), 0.35 * g)


def chompsfx(t, g=1.0):
    add(sfx, t, fade(lp(noise(0.05), 2500) * np.exp(-T(0.05) * 60)), 0.5 * g)
    add(sfx, t, tone(900, 0.05, "sq", 40), 0.05 * g)


def rub(t, d=1.0, g=1.0):
    tt = T(d)
    s = bp(noise(d), 300, 2500) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 3 * tt)))
    add(sfx, t, fade(s, 20), 0.2 * g)


def scribble(t, d, g=1.0):
    tt = T(d)
    s = hp(noise(d), 2500) * (0.3 + 0.7 * np.abs(np.sin(2 * np.pi * 4 * tt)) ** 2)
    add(sfx, t, fade(s, 20), 0.08 * g)


def whimper(t, g=1.0):
    d = 0.7; tt = T(d)
    f = 520 - 120 * tt / d + 25 * np.sin(2 * np.pi * 7 * tt)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR)
    add(sfx, t, fade(s * np.sin(np.pi * tt / d), 20), 0.06 * g)


def spooky(t0, t1, g=1.0):
    notes = [220.0, 261.6, 311.1, 293.7]
    tt = t0; k = 0
    while tt < t1 - 0.2:
        add(music, tt, piano(notes[k % 4], 1.4), 0.1 * g); tt += 0.6; k += 1
    drone(t0, t1, 0.8 * g, 55.0)


def action(t0, t1, g=1.0):
    beat = 0.36
    nb = int((t1 - t0) / beat)
    for b in range(nb):
        tb = t0 + b * beat
        add(music, tb, kick, 0.55 * g)
        if b % 2 == 1:
            add(music, tb, clap, 0.25 * g)
        add(music, tb + beat / 2, hat, 0.09 * g)
        r = (110.0, 110.0, 130.8, 98.0)[(b // 4) % 4]
        add(music, tb, tone(r, 0.18, "saw", 8), 0.12 * g)
        add(music, tb + beat / 2, tone(r * 2, 0.12, "sq", 12), 0.04 * g)


def gong(t, g=1.0):
    for f, a in ((196.0, 1.0), (293.7, 0.5), (415.3, 0.3)):
        add(sfx, t, tone(f, 2.0, decay=1.6), 0.12 * a * g)


def wind_sfx(t, d, g=1.0):
    tt = T(d)
    s = bp(noise(d), 300, 1400) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.7 * tt)) * np.sin(np.pi * tt / d)
    add(sfx, t, fade(s, 30), 0.18 * g)


def phone_ring(t, d, g=1.0):
    k = 0.0
    while k < d:
        for j in range(6):
            add(sfx, t + k + j * 0.05, tone(1400 if j % 2 else 1750, 0.05, "sq"), 0.05 * g)
        k += 0.5



def purr(t, d=1.5, g=1.0):
    tt = T(d)
    s = lp(noise(d), 300) * (0.5 + 0.5 * np.sin(2 * np.pi * 24 * tt)) * np.sin(np.pi * tt / d)
    add(sfx, t, fade(s, 30), 0.5 * g)


def laser(t, d=0.8, g=1.0):
    add(sfx, t, sweep(1800, 600, d, 2.0, "saw"), 0.05 * g)


def paint_splat(t, g=1.0):
    add(sfx, t, fade(lp(noise(0.18), 1200) * np.exp(-T(0.18) * 22)), 0.45 * g)
    add(sfx, t, sweep(300, 120, 0.15, 10), 0.12 * g)


def drain(t, d=0.8, g=1.0):
    add(sfx, t, sweep(900, 150, d, 1.5, "sine"), 0.12 * g)
    add(sfx, t, fade(bp(noise(d), 200, 1200) * np.linspace(1, 0, int(d * SR))), 0.15 * g)


def vac_hum(t0, t1, g=1.0):
    d = t1 - t0; tt = T(d)
    s = (np.sin(2 * np.pi * 95 * tt) + 0.5 * np.sign(np.sin(2 * np.pi * 190 * tt))) * 0.5 + 0.4 * lp(noise(d), 900)
    add(sfx, t0, fade(s, 60), 0.08 * g)


def siren(t, d, g=1.0):
    tt = T(d)
    f = 700 + 250 * np.sign(np.sin(2 * np.pi * 1.5 * tt))
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, np.minimum(tt, d - tt) * 3)
    add(sfx, t, fade(s, 30), 0.05 * g)


def explosion(t, g=1.0):
    d = 1.6
    add(sfx, t, fade(lp(noise(d), 600) * np.exp(-T(d) * 2.5)), 1.0 * g)
    add(sfx, t, sweep(90, 30, 1.0, 3), 0.6 * g)


def waves(t0, t1, g=1.0):
    d = t1 - t0; tt = T(d)
    s = lp(noise(d), 800) * (0.4 + 0.6 * np.sin(2 * np.pi * 0.35 * tt) ** 2)
    add(sfx, t0, fade(s, 200), 0.25 * g)


def rain_sfx(t0, t1, g=1.0):
    d = t1 - t0
    add(sfx, t0, fade(hp(noise(d), 3000), 200), 0.05 * g)


def alarm(t, d, g=1.0):
    k = 0.0
    while k < d:
        add(sfx, t + k, tone(2200, 0.06, "sq"), 0.04 * g); k += 0.09


VA = BV.FA


def jingle(t0, t1, g=1.0, step_=0.18):
    tt = t0; k = 0
    while tt < t1 - 0.1:
        s = bp(noise(0.08), 5000, 11000) * np.exp(-T(0.08) * 40)
        add(sfx, tt, fade(s), (0.10 if k % 2 == 0 else 0.06) * g); tt += step_; k += 1



# --------------------------------------------------- music per scene (Video 59: Silvester-Raketen)
FA = BV.FA
ST = BV.ST


def page_flip(t, g=1.0):
    add(sfx, t, fade(bp(noise(0.18), 1500, 6000) * np.exp(-T(0.18) * 14)), 0.35 * g)


def magic(t0, t1, g=1.0):
    """Glockenspiel-Arpeggio über weichem Pad."""
    notes = [523.3, 659.3, 784.0, 987.8, 784.0, 659.3]
    tt = t0; k = 0
    while tt < t1 - 0.2:
        add(music, tt, tone(notes[k % 6], 0.9, "sine", 4), 0.07 * g)
        add(music, tt, tone(notes[k % 6] * 2, 0.5, "sine", 7), 0.02 * g)
        tt += 0.22; k += 1
    dreamy(t0, t1, 0.7 * g)


def fizz(t, d=0.8, g=1.0):
    """Wunderkerze / Lunte."""
    s = bp(noise(d), 3000, 9000) * (0.6 + 0.4 * np.abs(np.sin(T(d) * 90)))
    add(sfx, t, fade(s, 30), 0.12 * g)


def launch(t, g=1.0):
    add(sfx, t, fade(sweep(300, 1800, 0.9, 1.5) * 0.5 + bp(noise(0.9), 800, 4000) * np.exp(-T(0.9) * 2.5), 20), 0.12 * g)


def boom(t, g=1.0):
    add(sfx, t, fade(lp(noise(1.0), 300) * np.exp(-T(1.0) * 5), 5), 0.6 * g)
    add(sfx, t + 0.05, fade(bp(noise(0.8), 2000, 8000) * np.exp(-T(0.8) * 4) * (np.random.default_rng(3).random(int(0.8 * SR)) > 0.97), 5), 0.5 * g)


def hum_sfx(t0, t1, g=1.0):
    d = t1 - t0
    tt = T(d)
    s = (np.sin(2 * np.pi * 220 * tt) + 0.5 * np.sin(2 * np.pi * 277 * tt) + 0.4 * np.sin(2 * np.pi * 330 * tt)) * (0.6 + 0.4 * np.sin(tt * 9))
    add(sfx, t0, fade(s, 200), 0.03 * g)


def train_chug(t0, t1, g=1.0):
    tt = t0
    while tt < t1 - 0.1:
        add(sfx, tt, fade(bp(noise(0.12), 300, 2000) * np.exp(-T(0.12) * 25)), 0.25 * g); tt += 0.28


def gun(t, g=1.0):
    add(sfx, t, fade(lp(noise(0.3), 3000) * np.exp(-T(0.3) * 18)), 0.9 * g)
    add(sfx, t, sweep(200, 50, 0.2, 10), 0.5 * g)


def stomp(t, g=1.0):
    add(sfx, t, sweep(90, 30, 0.5, 6), 1.0 * g)
    add(sfx, t, fade(lp(noise(0.25), 400) * np.exp(-T(0.25) * 12)), 0.7 * g)


def bigbell(t, g=1.0):
    for f, a in ((262.0, 1.0), (523.0, 0.5), (659.0, 0.35), (784.0, 0.25), (1047.0, 0.15)):
        add(sfx, t, tone(f, 2.5, decay=1.2), 0.14 * a * g)


music_plan = [
    (upbeat, 0.0, ST[6], 1.0), (sad, ST[6], ST[7], 0.9), (spooky, ST[7], ST[8], 0.7), (upbeat, ST[8], ST[10], 0.9),
    (action, ST[10], ST[13], 1.0), (sad, ST[13], ST[14], 0.9), (magic, ST[14], ST[15], 0.9),
    (upbeat, ST[15], DUR, 1.0),
]
for row in music_plan:
    fn, a, b, g = row[:4]
    if len(row) > 4:
        fn(a, b, g, row[4], row[5], row[6], row[7])
    else:
        fn(a, b, g)
music[-int(0.6 * SR):] *= np.linspace(1, 0, int(0.6 * SR))

# --------------------------------------------------- sfx (Video 63: Kevins Schatten zieht bei Bob ein)
# --------------------------------------------------- sfx (Video 64: Bob spricht rückwärts)
V = BV.VA


def rev_swell(t, d=0.9, g=1.0):
    """Rückwärts-Becken: Rauschen schwillt an und bricht ab."""
    tt = T(d)
    s = hp(noise(d), 2500) * (tt / d) ** 2.5
    add(sfx, t, fade(s, 3), 0.3 * g)
    add(sfx, t, sweep(300, 1200, d, 0.0) * (tt / d) ** 2, 0.06 * g)


def tape_squeal(t, d=0.8, g=1.0):
    add(sfx, t, sweep(1600, 300, d, 0.5, "saw"), 0.04 * g)
    add(sfx, t, fade(bp(noise(d), 1500, 5000) * 0.5), 0.08 * g)


rev_swell(0.05, 0.6, 0.8)
for k in range(5):
    pop(0.3 + k * 0.09, 0.4)
for k in range(7):
    pop(V(0, 2.88) + 0.05 + k * 0.09, 0.35)
dun(V(0, 4.68), 0.8, 0.5)
tweet(ST[1] + 0.3, 0.5); tweet(ST[1] + 0.9, 0.4)
rev_swell(V(1, 12.08) - 0.6, 0.6, 0.9); boing(V(1, 12.2), 0.7)
for k in range(5):
    pop(V(1, 12.3) + k * 0.09, 0.35)
whoosh(V(2, 14.72), 0.5, 0.6); shatter(V(2, 16.0), 1.0); splash(V(2, 16.02), 0.5)
add(sfx, V(3, 17.44), tone(1800, 0.03, "sq"), 0.15); hum_sfx(V(3, 17.5), V(3, 19.6), 1.0); chime(V(3, 19.76), 0.7)
pop(V(4, 22.92), 0.5); boing(V(4, 24.4), 0.6); laugh_crowd(V(4, 26.24), 1.6, 0.9)
bell(ST[5] + 0.1, 0.6); sparkle(V(5, 28.3), 0.4)
for k in range(7):
    pop(V(5, 29.68) - 0.2 + (k + 0.5) * (V(5, 30.88) + 0.8 - V(5, 29.68)) / 7, 0.6)
chime(V(5, 31.3), 0.9)
wind_sfx(ST[6], ST[7] - ST[6], 0.6)
for k in range(5):
    step(V(7, 37.2) - 0.6 + k * 0.2, 0.4)
dun(V(7, 39.76), 0.9, 0.5)
dun(V(8, 41.52), 1.0, 0.9); thud(V(8, 41.6), 0.6); sparkle(V(8, 42.6), 0.6)
page_flip(V(9, 46.0), 0.8); page_flip(V(9, 46.25), 0.6); kaching(V(9, 48.6), 0.6)
pop(V(10, 52.16), 0.6); kaching(V(10, 53.6), 0.8)
bell(V(10, 54.3), 0.7); whoosh(V(10, 54.4), 0.6, 0.7)
sparkle(V(11, 56.16), 1.0); chime(V(11, 56.2), 0.6)
for k in range(10):
    step(V(11, 56.88) + k * 0.15, 0.4)
clank(V(11, 58.0), 0.6); beep(V(11, 58.2), 0.6)
add(sfx, V(12, 61.3), tone(1800, 0.03, "sq"), 0.2); rev_swell(V(12, 61.4), 1.0, 1.0); tape_squeal(V(12, 61.5), 1.0, 1.0)
whoosh(V(12, 62.35), 0.4, 0.7)
dun(V(12, 65.44), 1.2, 1.0); boom(V(12, 65.5), 0.5)
hiss(V(13, 67.6), 1.0); whimper(V(13, 69.6), 0.6)
sparkle(V(14, 75.0), 0.8); rev_swell(V(14, 76.9), 0.55, 0.7); chime(V(14, 77.44), 1.0); sparkle(V(14, 77.5), 0.8)
bigbell(V(15, 79.08), 1.0)
for k in range(5):
    for rep in range(3):
        tt0 = V(15, 79.08) + k * 0.35 + rep * 1.7
        if tt0 < ST[16] - 0.3:
            launch(tt0 - 0.5, 0.5); boom(tt0, 0.35)
laugh_crowd(V(15, 82.48), 1.6, 0.9)
for k in range(6):
    step(ST[16] + 0.1 + k * 0.25, 0.3)
rev_swell(V(16, 85.76) - 0.6, 0.6, 0.8); boing(V(16, 86.2), 0.7); laugh_crowd(V(16, 87.8), 1.0, 0.4)
whoosh(ST[17], 0.4); pop(ST[17] + 0.2); pop(FA(17, 0.5)); pop(FA(17, 0.8))
# ------------------------------------------------------------ voiceover
_, VOF = wavfile.read("vo64/vo.wav")
VOF = VOF.astype(float) / 33768
vo = np.zeros(N)
TARGET = 0.11
GAINS = []
LEV = []
for i, (a, b) in enumerate(BV.SEGS):
    seg = VOF[int(a * SR):int(b * SR)].copy()
    seg = fade(seg, 15)
    act = seg[np.abs(seg) > 0.01]
    rms = np.sqrt(np.mean(act ** 2)) if len(act) else 0.05
    g = min(TARGET / rms, 3.6 / max(1e-6, np.max(np.abs(seg))))
    GAINS.append(g)
    add(vo, BV.ST[i] + BV.VO_DELAY, seg * g)
    s2 = seg * g; a2 = s2[np.abs(s2) > 0.01]
    LEV.append(round(float(np.sqrt(np.mean(a2 ** 2))) if len(a2) else 0, 3))
env = np.convolve(np.abs(vo), np.ones(int(0.25 * SR)) / int(0.25 * SR), mode="same")
env = np.clip(env / 0.05, 0, 1)
mix = music * 0.6 * (1 - 0.7 * env) + sfx * 0.8 * (1 - 0.45 * env) + vo
mix = np.tanh(mix * 1.1)
mix /= np.max(np.abs(mix)) / 0.92
wavfile.write("audio64.wav", SR, (np.stack([mix, mix], 1) * 33767).astype(np.int16))
np.save("vo64/vo_track.npy", vo)
print("ok gains", [round(x, 2) for x in GAINS])
print("levels", LEV)
