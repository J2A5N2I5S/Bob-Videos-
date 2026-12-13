#!/usr/bin/env python3
"""Was wäre, wenn jeder Regentropfen eine Erinnerung zurückbringt? (>60 s)

Neu: Regenstraße mit Laternen, glühende Erinnerungs-Tropfen (Riesentropfen als Erinnerungs-Fenster),
Mini-Bob auf Stützrad-Fahrrad, Geburtstagstorte mit 7 Kerzen explodiert, Regenschirm fliegt weg, Pfützen-Splash,
Kevin mit Eimer-Reihe voller leuchtender Tropfen, eiskalter blauer Tropfen, Gartentor + Hund Fips (jung, braun),
Lena mit gelbem Regenschirm, Rückspul-Symbol, Ball rollt zum Leuchtturm, Sturm mit Blitzen + Wind,
Eimer kippen, Leuchtturm im Gewitter mit quietschender Tür, Wendeltreppe innen, Laternenraum mit Korb voller
alter Bälle, alter grauer Fips, Regenbogen über der Stadt, goldener letzter Tropfen mit Bob + Kevin (Arm in Arm)."""
import sys, os, math, random, subprocess
import cairo
import bob as B
from bob import (W, H, FPS, FLOOR, rgb, clamp, lerp, prog, eo, ei, eio, eback, bob, walk, draw_bob,
                 sparkle, heart, text_out, rrect, fill_out, line, background, head_pos, hearts_burst,
                 star, OUT, WHITE, YEL, GOLD, GREEN, GREY, RED, BLUE, PINK, TEAR, SKIN, FONT)
import bob14
from bob9 import confetti
from bob12 import vignette, LENA, KEV
from bob13 import flash
from bob14 import say, pop_in, wobble_text
from bob25 import lerp_c
from bob35 import town, sky, puff, X, hand_pos, lamp, WOOD, WOOD2, NIGHT, HOUSES, ICEB

try:
    from vo40_segments import SEGS
except Exception:
    SEGS = [(i * 4.0, i * 4.0 + 3.8) for i in range(18)]

PADS = [0.5] * 17 + [1.8]
PADS[2] = 0.6; PADS[4] = 0.6; PADS[5] = 0.7; PADS[6] = 0.8; PADS[8] = 0.7; PADS[11] = 0.6; PADS[13] = 0.7; PADS[14] = 0.9; PADS[15] = 0.8; PADS[16] = 1.0
VO_DELAY = 0.05
ST = [0.0]
for (a, b), pd in zip(SEGS, PADS):
    ST.append(round(ST[-1] + (b - a) + pd, 2))
DUR = ST[-1]


def F(i, f):
    return VO_DELAY + f * (SEGS[i][1] - SEGS[i][0])


def FA(i, f):
    return ST[i] + F(i, f)


GOLDT = rgb("FFC93C"); UMB = rgb("2E5FA8"); UMBY = rgb("FFD23F"); BUCKET = rgb("9AA3AE"); COLD = rgb("6FB8FF")
FIPS = rgb("C68B59"); FIPS2 = rgb("8B5A3C"); OLD = rgb("B8B2AA"); OLD2 = rgb("8E877E"); SEPIA = (1.0, 0.86, 0.62)
STORM = rgb("2B3150"); STORM2 = rgb("4A5070"); STREET = rgb("4A4F5E")


# ------------------------------------------------------------------ Figuren
def kev(**kw):
    d = dict(body=KEV, cap=True, euro=True); d.update(kw); return bob(**d)


def lena(**kw):
    d = dict(body=LENA, bow=True); d.update(kw); return bob(**d)


def fips(c, x, y, s, t, old=False, **kw):
    """Hund Fips (bob14.dog), alt = grau."""
    sv = (bob14.BROWN, bob14.BROWN2)
    if old:
        bob14.BROWN, bob14.BROWN2 = OLD, OLD2
    try:
        bob14.dog(c, x, y, s, t, **kw)
    finally:
        bob14.BROWN, bob14.BROWN2 = sv


def sleepy_eyes(c, x, y, s):
    """geschlossene Augen über Fips' Kopf malen (Kopf bei y-330*s)."""
    hy = y - 330 * s
    for ex in (-50, 50):
        c.new_path(); c.arc(x + ex * s, hy - 35 * s, 40 * s, 0, 2 * math.pi); c.set_source_rgb(*OLD); c.fill()
        c.new_path(); c.arc(x + ex * s, hy - 45 * s, 26 * s, 0.2, math.pi - 0.2); c.set_source_rgb(*OUT); c.set_line_width(9 * s); c.stroke()


# ------------------------------------------------------------------ Requisiten
def umbrella(c, x, y, s, rot=0.0, col=UMB, open_=1.0):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    line(c, [(0, 0), (0, 330), (30, 370), (60, 340)], 14, OUT)
    w = 300 * max(0.15, open_)
    c.new_path(); c.move_to(-w, 0)
    c.curve_to(-w, -260 * open_, w, -260 * open_, w, 0)
    for k in range(4, 0, -1):
        x1 = -w + (k - 1) * w / 2; x0 = -w + k * w / 2
        c.curve_to(x0 - w * 0.12, -40, x1 + w * 0.12, -40, x1, 0)
    c.close_path(); fill_out(c, col, 8)
    for k in (-1, 0, 1):
        line(c, [(0, -190 * open_), (k * w / 2, -10)], 5, OUT, 0.6)
    c.new_path(); c.arc(0, -200 * open_, 14, 0, 2 * math.pi); fill_out(c, col, 5)
    c.restore()


def mem_drop(c, x, y, r, k, t, inner=None, tint=SEPIA, glow=1.0, cold=False, gold=False):
    """Riesiger Tropfen als Erinnerungs-Fenster. (x,y) = Tropfenbauch-Mitte."""
    if k <= 0.01:
        return
    gc = (0.55, 0.8, 1.0) if cold else ((1.0, 0.85, 0.3) if gold else (1.0, 0.95, 0.75))
    c.save(); c.translate(x, y); c.scale(k, k)
    if glow > 0.01:
        g = cairo.RadialGradient(0, 0, r * 0.4, 0, 0, r * 1.7)
        g.add_color_stop_rgba(0, *gc, 0.55 * glow); g.add_color_stop_rgba(1, *gc, 0)
        c.new_path(); c.arc(0, 0, r * 1.7, 0, 2 * math.pi); c.set_source(g); c.fill()

    def path():
        c.new_path(); c.move_to(0, -r * 1.75)
        c.curve_to(r * 0.45, -r * 1.05, r, -r * 0.5, r, 0)
        c.arc(0, 0, r, 0, math.pi)
        c.curve_to(-r, -r * 0.5, -r * 0.45, -r * 1.05, 0, -r * 1.75); c.close_path()
    path()
    bg = cairo.LinearGradient(0, -r * 1.7, 0, r)
    if cold:
        bg.add_color_stop_rgb(0, 0.75, 0.88, 1.0); bg.add_color_stop_rgb(1, 0.45, 0.62, 0.9)
    elif gold:
        bg.add_color_stop_rgb(0, 1.0, 0.95, 0.75); bg.add_color_stop_rgb(1, 1.0, 0.78, 0.35)
    else:
        bg.add_color_stop_rgb(0, 0.86, 0.95, 1.0); bg.add_color_stop_rgb(1, 1.0, 0.93, 0.8)
    c.set_source(bg); c.fill()
    if inner:
        c.save(); path(); c.clip(); c.save(); c.scale(r / 330, r / 330); inner(c); c.restore()
        if tint:
            path(); c.set_source_rgba(*tint, 0.18); c.fill()
        c.restore()
    path(); c.set_source_rgb(*OUT); c.set_line_width(12); c.stroke()
    c.new_path(); c.save(); c.translate(-r * 0.45, -r * 0.55); c.rotate(-0.5); c.scale(r * 0.12, r * 0.3); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore()
    c.set_source_rgba(1, 1, 1, 0.75); c.fill()
    c.restore()


def gdrop(c, x, y, r, a=1.0, glow=1.0, col=(1.0, 0.92, 0.55)):
    """kleiner leuchtender Erinnerungstropfen."""
    if glow > 0.01:
        g = cairo.RadialGradient(x, y, 2, x, y, r * 4)
        g.add_color_stop_rgba(0, *col, 0.8 * glow * a); g.add_color_stop_rgba(1, *col, 0)
        c.new_path(); c.arc(x, y, r * 4, 0, 2 * math.pi); c.set_source(g); c.fill()
    c.new_path(); c.move_to(x, y - r * 1.8); c.curve_to(x + r * 0.4, y - r, x + r, y - r * 0.4, x + r, y)
    c.arc(x, y, r, 0, math.pi); c.curve_to(x - r, y - r * 0.4, x - r * 0.4, y - r, x, y - r * 1.8); c.close_path()
    c.set_source_rgba(*col, a); c.fill_preserve(); c.set_source_rgba(*OUT, a); c.set_line_width(max(2, r * 0.2)); c.stroke()


def rainfall(c, t, a=1.0, n=110, seed=3, slant=18, speed=1.0):
    if a <= 0.01:
        return
    r = random.Random(seed)
    c.set_line_cap(cairo.LINE_CAP_ROUND)
    for i in range(n):
        x = r.uniform(-700, W + 700); sp = r.uniform(1700, 2400) * speed; off = r.uniform(0, 2600)
        y = (off + t * sp) % 2600 - 500
        c.move_to(x - slant * (y / 70), y); c.line_to(x - slant * (y / 70) - slant, y + 70)
    c.set_source_rgba(0.75, 0.85, 1.0, 0.45 * a); c.set_line_width(5); c.stroke()


def splash(c, t, t0, x, y, n=8, col=(0.75, 0.88, 1.0), size=1.0):
    d = t - t0
    if not (0 <= d < 0.6):
        return
    q = d / 0.6
    for k in range(n):
        an = math.pi + (k + 0.5) / n * math.pi
        px = x + math.cos(an) * 160 * q * size; py = y + math.sin(an) * 220 * q * size + 260 * q * q * size
        c.new_path(); c.arc(px, py, 14 * size * (1 - q * 0.5), 0, 2 * math.pi); c.set_source_rgba(*col, 1 - q); c.fill()
    c.new_path(); c.save(); c.translate(x, y); c.scale(60 + 200 * q * size, 14 + 40 * q * size); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore()
    c.set_source_rgba(1, 1, 1, 0.8 * (1 - q)); c.set_line_width(5); c.stroke()


def puddle(c, x, y, w, a=1.0, glow=0.0):
    c.new_path(); c.save(); c.translate(x, y); c.scale(w, w * 0.17); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore()
    c.set_source_rgba(0.42, 0.55, 0.78, 0.85 * a); c.fill_preserve(); c.set_source_rgba(*OUT, a); c.set_line_width(6); c.stroke()
    if glow > 0.01:
        c.new_path(); c.save(); c.translate(x, y); c.scale(w * 0.8, w * 0.13); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore()
        c.set_source_rgba(1, 0.92, 0.55, 0.5 * glow); c.fill()
    c.new_path(); c.save(); c.translate(x - w * 0.35, y - w * 0.03); c.scale(w * 0.18, w * 0.03); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore()
    c.set_source_rgba(1, 1, 1, 0.5 * a); c.fill()


def rain_street(c, t, dark=0.35, off=0.0, lamps=True):
    town(c, t, night=dark, off=off)
    c.rectangle(-900, -900, W + 1800, H + 1800); c.set_source_rgba(*STORM, 0.35); c.fill()
    for k in range(4):
        cx = (k * 430 + t * 25 - off * 0.3) % 1800 - 400
        for dx, rr in ((0, 90), (90, 115), (190, 85)):
            c.new_path(); c.arc(cx + dx, 80 + (k % 2) * 70, rr, 0, 2 * math.pi); c.set_source_rgba(0.32, 0.35, 0.46, 0.95); c.fill()
    c.rectangle(-900, FLOOR - 40, W + 1800, H + 900); c.set_source_rgb(*STREET); c.fill()
    line(c, [(-900, FLOOR - 40), (W + 900, FLOOR - 40)], 6)
    for k in range(-3, 8):
        sx = k * 300 - (off % 300)
        rrect(c, sx, FLOOR + 330, 160, 22, 10); c.set_source_rgba(1, 1, 1, 0.35); c.fill()
    if lamps:
        for lx in (-off % 1400 - 200, -off % 1400 + 500):
            lamp(c, lx + 0, 1.0, t)


def mini_bike(c, t, u):
    """Inhalt: Mini-Bob (5 Jahre) fährt wackelig Fahrrad, Papa-Hand loslassen."""
    c.rectangle(-500, -500, 1000, 1000); c.set_source_rgb(*rgb("BFE8FF")); c.fill()
    c.rectangle(-500, 140, 1000, 400); c.set_source_rgb(*rgb("7CCB6B")); c.fill()
    c.new_path(); c.arc(170, -250, 70, 0, 2 * math.pi); c.set_source_rgb(*YEL); c.fill()
    xx = -260 + ((u * 160) % 600)
    from bob4 import bike
    wob = 0.12 * math.sin(t * 7)
    c.save(); c.translate(xx, 230); c.rotate(wob)
    bike(c, 0, 0, 0.55, t, t * 8)
    for sg in (-1, 1):
        c.new_path(); c.arc(sg * 70, 40, 20, 0, 2 * math.pi); fill_out(c, GREY, 4)
    pb = bob(x=-5, y=-45, s=0.22, sit=1.0, look=(1, 0), mouth="grin", ma=1.3, happy=True, arm_l=1.4, arm_r=1.6)
    draw_bob(c, pb)
    c.restore()
    text_out(c, "5", 210, -120, 120, RED, sw=12)


def mini_cake(c, t, boom):
    c.rectangle(-500, -500, 1000, 1000); c.set_source_rgb(*rgb("FFE3F0")); c.fill()
    for k in range(6):
        c.new_path(); c.arc(-250 + k * 100, -330 + 30 * (k % 2), 30, 0, 2 * math.pi); fill_out(c, [RED, YEL, BLUE, GREEN, PINK, GOLDT][k], 5)
        line(c, [(-250 + k * 100, -300 + 30 * (k % 2)), (-240 + k * 100, -200)], 3, OUT)
    rrect(c, -500, 220, 1000, 300, 0); c.set_source_rgb(*rgb("C98F5A")); c.fill()
    pb = bob(x=-140, y=230, s=0.32, look=(1, 0) if boom < 0.01 else (0, 0), mouth="o" if boom > 0.01 else "grin", ma=1.2,
             es=1.0 + 0.6 * (boom > 0.01), happy=boom < 0.01, arm_l=-0.4, arm_r=0.4 + 1.6 * (boom > 0.01))
    draw_bob(c, pb)
    if boom < 0.01:
        rrect(c, 20, 60, 260, 120, 20); fill_out(c, rgb("FF8FB8"), 7)
        rrect(c, 50, -10, 200, 80, 18); fill_out(c, rgb("FFF3E0"), 7)
        for k in range(7):
            line(c, [(70 + k * 27, -10), (70 + k * 27, -60)], 8, [RED, BLUE, YEL][k % 3])
            c.new_path(); c.arc(70 + k * 27, -72 + 4 * math.sin(t * 20 + k), 9, 0, 2 * math.pi); c.set_source_rgb(*rgb("FFB300")); c.fill()
    else:
        q = eo(clamp(boom))
        r = random.Random(5)
        for k in range(16):
            an = r.uniform(0, 6.28); dd = r.uniform(80, 360) * q
            c.new_path(); c.arc(150 + math.cos(an) * dd, 60 + math.sin(an) * dd * 0.8, r.uniform(16, 34), 0, 2 * math.pi)
            fill_out(c, [rgb("FF8FB8"), rgb("FFF3E0")][k % 2], 4)
        hx, hy = head_pos(pb)
        for k in range(5):
            c.new_path(); c.arc(hx - 40 + k * 22, hy - 20 + 18 * math.sin(k * 2), 26, 0, 2 * math.pi); c.set_source_rgb(*rgb("FF8FB8")); c.fill()
    text_out(c, "7", 330, -140, 130, RED, sw=12)


def garden_gate(c, t, u, run_k=0.0, more=False, ball_k=0.0):
    """Inhalt: Gartentor, Mini-Bob weint, Fips rennt weg (oder jagt einem Ball)."""
    c.rectangle(-600, -600, 1200, 1200); c.set_source_rgb(*rgb("C5D3E6")); c.fill()
    c.rectangle(-600, 200, 1200, 500); c.set_source_rgb(*rgb("8FB37A")); c.fill()
    # Zaun + offenes Tor
    for k in range(-6, 0):
        rrect(c, k * 60 - 40, 40, 30, 180, 8); fill_out(c, WHITE, 4)
    line(c, [(-420, 90), (-80, 90)], 10, OUT)
    c.save(); c.translate(-70, 40); c.scale(0.35, 1); rrect(c, 0, 0, 200, 180, 6); fill_out(c, WHITE, 5); c.restore()
    if more:
        # Leuchtturm in der Ferne + Ball
        c.new_path(); c.move_to(300, 200); c.line_to(320, -120); c.line_to(370, -120); c.line_to(390, 200); c.close_path(); fill_out(c, WHITE, 5)
        for j in range(2):
            c.rectangle(305 + j * 6, 100 - j * 110, 80 - j * 12, 35); c.set_source_rgb(*RED); c.fill()
        rrect(c, 318, -170, 54, 50, 8); fill_out(c, YEL, 4)
        bx = lerp(40, 280, ball_k); by = 230 - abs(math.sin(ball_k * 9)) * 60
        c.new_path(); c.arc(bx, by, 22, 0, 2 * math.pi); fill_out(c, RED, 4)
        c.new_path(); c.arc(bx, by, 22, -0.6, 0.6); c.set_source_rgb(*WHITE); c.set_line_width(6); c.stroke()
    fx = lerp(20, 250 if more else 380, run_k)
    sc = lerp(0.32, 0.18, run_k)
    fips(c, fx, 260 - 20 * abs(math.sin(t * 12)) * (run_k > 0.02), sc, t, happy=True, wag=1.5, look=(1, 0), back=0.0 if more else (1.0 if run_k > 0.3 else 0.0))
    pb = bob(x=-280, y=260, s=0.26, look=(1, 0), mouth="cry" if not more else "o", ma=1.0, tears=0.0 if more else 1.0, tt=t,
             arm_r=1.4 if not more else 2.0, arm_l=-0.3)
    draw_bob(c, pb)


def bucket(c, x, y, s, fill=0.0, t=0.0, rot=0.0, glow=1.0):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    if fill > 0.01 and glow > 0.01:
        g = cairo.RadialGradient(0, -150, 10, 0, -150, 220)
        g.add_color_stop_rgba(0, 1, 0.9, 0.5, 0.6 * fill * glow); g.add_color_stop_rgba(1, 1, 0.9, 0.5, 0)
        c.new_path(); c.arc(0, -150, 220, 0, 2 * math.pi); c.set_source(g); c.fill()
    c.new_path(); c.move_to(-110, -170); c.line_to(110, -170); c.line_to(85, 0); c.line_to(-85, 0); c.close_path(); fill_out(c, BUCKET, 7)
    c.new_path(); c.arc(0, -170, 120, math.pi, 2 * math.pi); c.set_source_rgb(*OUT); c.set_line_width(6); c.stroke()
    if fill > 0.01:
        c.new_path(); c.save(); c.translate(0, -170); c.scale(108, 22); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore()
        c.set_source_rgba(1, 0.9, 0.45, 0.4 + 0.6 * fill); c.fill()
        for k in range(3):
            c.new_path(); c.arc(-50 + k * 50, -175 + 4 * math.sin(t * 5 + k), 7, 0, 2 * math.pi); c.set_source_rgb(1, 1, 1); c.fill()
    for k in range(2):
        line(c, [(-100 + k * 12, -120 + k * 50), (100 - k * 12, -120 + k * 50)], 4, OUT, 0.5)
    c.restore()


def bolt(c, x, y, s, a=1.0):
    if a <= 0.01:
        return
    pts = [(0, 0), (-60, 260), (30, 250), (-50, 520), (110, 200), (20, 210), (80, 0)]
    c.save(); c.translate(x, y); c.scale(s, s)
    c.new_path(); c.move_to(*pts[0])
    for p in pts[1:]:
        c.line_to(*p)
    c.close_path(); c.set_source_rgba(1, 0.95, 0.4, a); c.fill_preserve(); c.set_source_rgba(*OUT, a); c.set_line_width(6); c.stroke()
    c.restore()


def wind_lines(c, t, a=1.0, seed=4):
    r = random.Random(seed)
    for k in range(14):
        sp = r.uniform(1400, 2200)
        x = (r.uniform(0, 2600) - t * sp) % 2600 - 700
        y = r.uniform(-300, 1800)
        ln = r.uniform(120, 260)
        line(c, [(x, y), (x + ln * 0.5, y - 10), (x + ln, y)], 6, WHITE, 0.45 * a)


def lighthouse(c, x, t, door=0.0, beam=1.0, s=1.0):
    base = FLOOR - 40
    c.save(); c.translate(x, base); c.scale(s, s)
    c.new_path(); c.move_to(-170, 0); c.line_to(-110, -1150); c.line_to(110, -1150); c.line_to(170, 0); c.close_path(); fill_out(c, WHITE, 9)
    for j in range(4):
        y0 = -160 - j * 260
        w0 = 170 - (j * 260 + 160) / 1150 * 60
        c.new_path(); c.rectangle(-w0 + 6, y0 - 110, 2 * w0 - 12, 110); c.set_source_rgb(*RED); c.fill()
    rrect(c, -150, -1180, 300, 40, 8); fill_out(c, rgb("3A3A48"), 7)
    rrect(c, -110, -1360, 220, 180, 14); fill_out(c, rgb("FFE58A"), 8)
    for k in (-1, 0, 1):
        line(c, [(k * 70, -1360), (k * 70, -1180)], 6, OUT)
    c.new_path(); c.move_to(-140, -1360); c.line_to(0, -1480); c.line_to(140, -1360); c.close_path(); fill_out(c, RED, 8)
    # Tür
    rrect(c, -70, -260, 140, 260, 70); fill_out(c, rgb("6B4226"), 7)
    if door > 0.01:
        rrect(c, -70, -260, 140 * door, 260, 20); c.set_source_rgba(1, 0.9, 0.55, 0.85); c.fill()
    c.restore()
    if beam > 0.01:
        an = t * 1.5
        bx, by = x, base - 1270 * s
        c.new_path(); c.move_to(bx, by)
        c.line_to(bx + 1600 * math.cos(an - 0.1), by + 350 * math.sin(an - 0.1))
        c.line_to(bx + 1600 * math.cos(an + 0.1), by + 350 * math.sin(an + 0.1)); c.close_path()
        c.set_source_rgba(1, 0.95, 0.6, 0.3 * beam * (0.5 + 0.5 * abs(math.cos(an)))); c.fill()


def storm_coast(c, t, flashk=0.0):
    sky(c, rgb("141833"), rgb("3A4066"))
    for k in range(5):
        cx = (k * 380 + t * 60) % 1900 - 400
        for dx, rr in ((0, 100), (100, 130), (210, 95)):
            c.new_path(); c.arc(cx + dx, 60 + (k % 2) * 90, rr, 0, 2 * math.pi); c.set_source_rgba(0.22, 0.24, 0.36, 0.97); c.fill()
    c.rectangle(-900, FLOOR - 250, W + 1800, 260); c.set_source_rgb(*rgb("1C3B6E")); c.fill()
    for k in range(6):
        y = FLOOR - 230 + k * 40
        pts = [(-300 + i * 60, y + 18 * math.sin(i * 0.9 + t * 3 + k)) for i in range(30)]
        line(c, pts, 5, WHITE, 0.25)
    c.rectangle(-900, FLOOR - 40, W + 1800, H + 900); c.set_source_rgb(*rgb("5A5560")); c.fill()
    line(c, [(-900, FLOOR - 40), (W + 900, FLOOR - 40)], 6)
    if flashk > 0.01:
        c.rectangle(-900, -900, W + 1800, H + 1800); c.set_source_rgba(1, 1, 1, 0.5 * flashk); c.fill()


def stair_inside(c, t, off=0.0):
    c.rectangle(-900, -900, W + 1800, H + 1800); c.set_source_rgb(*rgb("D9CBB2")); c.fill()
    for j in range(-6, 14):
        y = j * 120 + (off % 120)
        line(c, [(-900, y), (W + 900, y)], 3, rgb("C2B192"), 0.8)
    # Mittelsäule
    rrect(c, 470, -900, 140, H + 1800, 0); fill_out(c, rgb("B5A080"), 7)
    # Wendelstufen: abwechselnd links/rechts
    for k in range(-4, 16):
        y = 1700 - k * 170 + (off % 340)
        side = 1 if (k + int(off // 340) * 2) % 2 == 0 else -1
        if side > 0:
            c.new_path(); c.move_to(610, y); c.line_to(1100, y - 60); c.line_to(1100, y - 10); c.line_to(610, y + 40); c.close_path()
        else:
            c.new_path(); c.move_to(470, y); c.line_to(-20, y - 60); c.line_to(-20, y - 10); c.line_to(470, y + 40); c.close_path()
        fill_out(c, WOOD, 6)
    # Fensterschlitz mit Blitz
    for j in range(-1, 4):
        y = j * 700 + (off % 700) - 300
        rrect(c, 120, y, 90, 220, 45); fill_out(c, rgb("2A3060") if math.sin(t * 3 + j) < 0.9 else rgb("FFF6B0"), 6)


def lamp_room(c, t, light=1.0, dawn=0.0):
    sky(c, lerp_c(rgb("141833"), rgb("FFB36B"), dawn), lerp_c(rgb("3A4066"), rgb("FFE6B0"), dawn))
    # Fensterrahmen
    for k in range(4):
        line(c, [(k * 360, -900), (k * 360, FLOOR)], 22, rgb("3A3A48"))
    rrect(c, -900, FLOOR - 120, W + 1800, 140, 0); fill_out(c, rgb("3A3A48"), 8)
    # große Lampe
    if light > 0.01:
        g = cairo.RadialGradient(540, 420, 20, 540, 420, 520)
        g.add_color_stop_rgba(0, 1, 0.95, 0.65, 0.65 * light); g.add_color_stop_rgba(1, 1, 0.9, 0.5, 0)
        c.new_path(); c.arc(540, 420, 520, 0, 2 * math.pi); c.set_source(g); c.fill()
    c.new_path(); c.arc(540, 420, 150, 0, 2 * math.pi); fill_out(c, rgb("FFF3B0"), 9)
    for k in range(5):
        line(c, [(400 + k * 70, 300), (400 + k * 70, 540)], 5, OUT, 0.4)
    rrect(c, 480, 560, 120, 200, 10); fill_out(c, rgb("6A6F80"), 7)
    c.rectangle(-900, FLOOR - 20, W + 1800, H + 900); c.set_source_rgb(*rgb("7A5A40")); c.fill()
    line(c, [(-900, FLOOR - 20), (W + 900, FLOOR - 20)], 6)


def basket(c, x, y, s=1.0, front=False):
    c.save(); c.translate(x, y); c.scale(s, s)
    if not front:
        c.new_path(); c.save(); c.scale(300, 70); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); fill_out(c, rgb("B07A44"), 7)
        r = random.Random(11)
        for k in range(9):
            bx = -230 + k * 58; by = -20 - 25 * (k % 3)
            c.new_path(); c.arc(bx, by, 40, 0, 2 * math.pi); fill_out(c, [RED, BLUE, YEL, GREEN, PINK][k % 5], 5)
            c.new_path(); c.arc(bx, by, 40, -0.6 + r.uniform(0, 1), 0.6 + r.uniform(0, 1)); c.set_source_rgba(1, 1, 1, 0.8); c.set_line_width(6); c.stroke()
    else:
        c.new_path(); c.move_to(-310, 0); c.curve_to(-300, 190, 300, 190, 310, 0); c.close_path(); fill_out(c, rgb("C98D52"), 8)
        for k in range(7):
            line(c, [(-260 + k * 87, 15), (-240 + k * 80, 150)], 5, rgb("8A5A2E"))
    c.restore()


def tear_drops(c, t, x, y, n=3):
    for k in range(n):
        ph = (t * 1.6 + k / n) % 1
        c.new_path(); c.arc(x + (k - 1) * 30, y + ph * 120, 10, 0, 2 * math.pi); c.set_source_rgba(*TEAR, 1 - ph); c.fill()


def rainbow(c, k, cx=540, cy=FLOOR - 80, r0=760):
    if k <= 0.01:
        return
    cols = [RED, rgb("FF9F1C"), YEL, GREEN, BLUE, rgb("9B6DDB")]
    for i, col in enumerate(cols):
        c.new_path(); c.arc(cx, cy, r0 - i * 48, math.pi, math.pi + math.pi * eo(k))
        c.set_source_rgba(*col, 0.9); c.set_line_width(50); c.stroke()


# ------------------------------------------------------------------ captions
CAPTIONS_RAW = [
    "Was wäre, wenn jeder *Regentropfen* eine *Erinnerung* bringt?",
    "*Plopp!* Bob ist *fünf* – erstes Mal *Fahrrad!*",
    "*Plopp!* Siebter Geburtstag – die *Torte* *explodiert!*",
    "Bob *tanzt* durch die *Pfützen!*",
    "*Kevin* fängt die *schönsten* Erinnerungen in *Eimern!*",
    "Ein *eiskalter* Tropfen: *Fips* läuft weg…",
    "Diesen Tag wollte Bob *nie* *wieder* sehen.",
    "*Lena* teilt ihren *gelben* *Schirm.*",
    "„Schau *genauer* hin.“",
    "Fips *jagt* einem *Ball* – bis zum *Leuchtturm!*",
    "Bob *rennt* los – *quer* *durch* den *Sturm!*",
    "Kevin *stolpert* – tausend Erinnerungen *platschen!*",
    "*Blitz!* Die Tür *quietscht* – die *Wendeltreppe* hoch!",
    "Ganz oben schläft ein *alter,* *grauer* *Hund…*",
    "*FIPS!*",
    "Der Regen *hört* *auf* – ein *Regenbogen!*",
    "Der letzte Tropfen zeigt *MORGEN:* Bob & *Kevin?!*",
]
CAPTIONS = [(ST[i], ST[i + 1], txt) for i, txt in enumerate(CAPTIONS_RAW)]
IMPACTS = []
LAB = []
SCR = []


_MS = cairo.Context(cairo.ImageSurface(cairo.FORMAT_RGB24, 10, 10))


def fit(txt, size, maxw=960):
    _MS.select_font_face(FONT, cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD); _MS.set_font_size(size)
    w = _MS.text_extents(txt).x_advance
    return size if w <= maxw else size * maxw / w


def label(u, t, t_switch, a_txt, b_txt, b_col=YEL, a_size=100, b_size=110):
    a_size = fit(a_txt, a_size); b_size = fit(b_txt, b_size, 900)
    if u > t_switch:
        LAB.append(lambda c: wobble_text(c, b_txt, 540, 1730, b_size * eback(prog(u, t_switch, t_switch + 0.25)), b_col, t, sw=16))
    else:
        LAB.append(lambda c: text_out(c, a_txt, 540, 1730, a_size * pop_in(u, 0.0), WHITE, sw=14))


def falling(c, t, t0, t1, x0, y0, x1, y1, r=24, col=(1.0, 0.92, 0.55)):
    """Tropfen fällt von (x0,y0) nach (x1,y1) zwischen t0 und t1 (Szenenzeit u)."""
    pass


# ------------------------------------------------------------------ scenes
def S0(t, u, d):
    """Hook: Bob mit Schirm im Regen, ein goldener Tropfen fällt durch den Schirm auf seinen Kopf."""
    w, ui = [], []
    hit = F(0, 0.55)
    w.append(lambda c: rain_street(c, t))
    w.append(lambda c: puddle(c, 300, FLOOR + 200, 180)); w.append(lambda c: puddle(c, 820, FLOOR + 300, 220))
    p = bob(x=540, y=FLOOR + 160, s=0.6, look=(0, -1), mouth="o" if u < hit else "grin", ma=1.3 if u > hit else 0.8, es=1.0 + 0.5 * (u > hit),
            arm_l=-0.3, arm_r=0.9 if u < hit else 0.9, brow_up=20 * (u > hit))
    w.append(X(p))
    hx, hy = head_pos(p)
    w.append(lambda c: umbrella(c, hand_pos(p, 1)[0] - 60, hy - 260, 0.9, -0.1 if u < hit else -0.1 + 0.05 * math.sin(t * 20), UMB))
    if u < hit:
        q = ei(prog(u, 0.0, hit))
        gy = lerp(-300, hy - 140, q)
        ui.append(lambda c: gdrop(c, 540, gy, 34, 1.0, 1.0))
    else:
        ui.append(lambda c: [sparkle(c, hx + 200 * math.cos(t * 4 + k * 2.1), hy - 40 + 120 * math.sin(t * 4 + k * 2.1), 28, 1.0) for k in range(3)])
        ui.append(lambda c: mem_drop(c, 540, 820, 170, eback(prog(u, hit + 0.1, hit + 0.5)), t,
                                     inner=lambda cc: (cc.rectangle(-400, -400, 800, 800), cc.set_source_rgb(*rgb("FFF1C8")), cc.fill(),
                                                       text_out(cc, "?", 0, 60, 200, GOLDT, sw=14)), glow=1.0))
    ui.append(lambda c: rainfall(c, t, 1.0))
    if u > hit:
        SCR.append(lambda c: wobble_text(c, "PLOPP!", 790, 980, 120 * pop_in(u, hit), GOLDT, t, sw=14) if u < hit + 1.2 else None)
    label(u, t, hit, "WAS WÄRE, WENN…", "JEDER TROPFEN = ERINNERUNG!", GOLDT, b_size=72)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[0] + hit, 0.25, (1, 0.95, 0.7))],
                cam=dict(z=lerp(0.85, 1.0, eio(prog(u, 0, hit))), fx=540, fy=lerp(950, 1050, eio(prog(u, 0, hit)))))


def S1(t, u, d):
    """Tropfen 1: Erinnerung Fahrrad mit 5."""
    w, ui = [], []
    hit = F(1, 0.25); big = F(1, 0.45)
    w.append(lambda c: rain_street(c, t, off=80))
    p = bob(x=540, y=FLOOR + 260, s=0.5, look=(0, -0.8), mouth="grin" if u > big else "o", ma=1.3, es=1.2, happy=u > big + 1.0,
            arm_l=-0.3 if u < big else -2.3, arm_r=0.9 if u < big else 2.3)
    p["y"] -= abs(math.sin(t * 7)) * 25 * (u > big + 0.5)
    w.append(X(p))
    hx, hy = head_pos(p)
    if u < big:
        w.append(lambda c: umbrella(c, hx + 40, hy - 230, 0.75, -0.1))
    if u < hit:
        gy = lerp(-200, hy - 110, ei(prog(u, 0, hit)))
        ui.append(lambda c: gdrop(c, hx, gy, 28))
    ui.append(lambda c: rainfall(c, t, 0.8))
    k = eback(prog(u, hit, big + 0.1))
    ui.append(lambda c: mem_drop(c, 540, 930, 280, k, t, inner=lambda cc: mini_bike(cc, t, u)))
    if u > hit:
        SCR.append(lambda c: wobble_text(c, "PLOPP!", 220, 560, 100 * pop_in(u, hit), GOLDT, t, sw=12) if u < hit + 1.0 else None)
    label(u, t, big, "PLOPP…", "ERSTES MAL FAHRRAD!", rgb("8FD6FF"), b_size=96)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[1] + hit, 0.2, (1, 0.95, 0.7))],
                cam=dict(z=lerp(0.9, 0.95, eio(prog(u, 0, d))), fx=540, fy=lerp(1000, 960, eio(prog(u, 0, d)))))


def S2(t, u, d):
    """Tropfen 2: Geburtstagstorte explodiert ins Gesicht."""
    w, ui = [], []
    hit = F(2, 0.08); boom = F(2, 0.62)
    w.append(lambda c: rain_street(c, t, off=160))
    p = bob(x=300, y=FLOOR + 300, s=0.45, look=(1, -0.6), mouth="grin", ma=1.0 + 0.5 * (u > boom), es=1.1, happy=u > boom,
            arm_l=-0.3, arm_r=0.6, head_rot=0.1 * math.sin(t * 14) * (u > boom))
    w.append(X(p))
    hx, hy = head_pos(p)
    w.append(lambda c: umbrella(c, hx + 40, hy - 220, 0.7, -0.1))
    ui.append(lambda c: rainfall(c, t, 0.8))
    k = eback(prog(u, hit, hit + 0.45))
    bq = prog(u, boom, boom + 0.5) if u > boom else 0.0
    ui.append(lambda c: mem_drop(c, 580, 930, 280, k, t, inner=lambda cc: mini_cake(cc, t, bq)))
    if u > boom:
        SCR.append(lambda c: wobble_text(c, "SPLATSCH!", 600, 620, 120 * pop_in(u, boom), rgb("FF8FB8"), t, sw=14))
        SCR.append(lambda c: wobble_text(c, "HAHAHA!", 300, 1180, 90 * pop_in(u, boom + 0.3), YEL, t, sw=12))
    label(u, t, boom, "PLOPP… GEBURTSTAG!", "TORTE IM GESICHT!", rgb("FF8FB8"), a_size=84)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[2] + boom, 0.2, (1, 0.8, 0.9))],
                cam=dict(z=lerp(0.92, 1.0, eio(prog(u, boom - 0.3, boom + 0.3))), fx=lerp(540, 580, eio(prog(u, 0, d))), fy=980, rot=0.02 * math.sin(t * 30) * (0 < u - boom < 0.4)))


def S3(t, u, d):
    """Bob wirft den Schirm weg und tanzt durch die Pfützen."""
    w, ui = [], []
    throw = F(3, 0.15); dance = F(3, 0.3)
    off = 240 + max(0, u - dance) * 260
    w.append(lambda c: rain_street(c, t, off=off))
    pud = [(-80, 200), (380, 280), (840, 200), (1300, 280), (1760, 200), (2220, 280)]
    for px, py in pud:
        w.append(lambda c, px=px, py=py: puddle(c, px - (off - 240), FLOOR + py, 170, glow=0.6))
    if u < dance:
        p = bob(x=480, y=FLOOR + 240, s=0.5, look=(1, -0.6), mouth="grin", ma=1.2, arm_r=lerp(0.9, 2.8, eo(prog(u, throw - 0.2, throw))), arm_l=-0.3)
    else:
        ph = (u - dance) * 2.2
        jump = abs(math.sin(ph * math.pi)) * 220
        p = bob(x=480, y=FLOOR + 240 - jump, s=0.5, look=(1, -0.2), mouth="grin", ma=1.5, happy=True, arm_l=-2.5, arm_r=2.5,
                leg_l=0.5 * math.sin(ph * 6), leg_r=-0.5 * math.sin(ph * 6), rot=0.15 * math.sin(ph * math.pi * 2))
    w.append(X(p))
    if u < throw:
        w.append(lambda c: umbrella(c, hand_pos(p, 1)[0] - 20, head_pos(p)[1] - 240, 0.7, -0.1))
    else:
        q = prog(u, throw, throw + 1.6)
        ui.append(lambda c: umbrella(c, lerp(560, 1300, q), lerp(500, -400, q), 0.7, t * 6, UMB))
    if u > dance:
        n = int((u - dance) * 2.2)
        for k in range(n + 1):
            tt0 = ST[3] + dance + (k + 0.5) / 2.2
            ui.append(lambda c, tt0=tt0: splash(c, t, tt0, 480, FLOOR + 240, 10, (1.0, 0.92, 0.6)))
        r = random.Random(7)
        mems = [(r.uniform(100, 980), r.uniform(560, 1100), r.uniform(0, 6)) for _ in range(5)]
        ui.append(lambda c: [mem_drop(c, mx + 30 * math.sin(t * 2 + ph), my + 30 * math.cos(t * 1.7 + ph), 70, 0.9 * pop_in(u, dance + j * 0.35), t,
                                      inner=lambda cc, j=j: (cc.rectangle(-200, -200, 400, 400), cc.set_source_rgb(*[rgb("FFD6E8"), rgb("D6F5FF"), rgb("E8FFD6"), rgb("FFF1C8"), rgb("EBD6FF")][j]), cc.fill(),
                                                             star(cc, 0, 0, 34, t + j, [RED, BLUE, GREEN, GOLDT, PINK][j])))
                             for j, (mx, my, ph) in enumerate(mems)])
        SCR.append(lambda c: wobble_text(c, "PLATSCH!", 760, 1260, 100 * pop_in(u, dance + 0.2), rgb("8FD6FF"), t, sw=12))
    ui.append(lambda c: rainfall(c, t, 1.0))
    label(u, t, dance, "WEG MIT DEM SCHIRM!", "JEDER TROPFEN EIN FILM!", GOLDT, a_size=88, b_size=86)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.95, 0.85, eio(prog(u, 0, dance))), fx=540, fy=lerp(980, 1060, eio(prog(u, 0, dance)))))


def S4(t, u, d):
    """Kevin stellt Eimer auf und fängt die Tropfen."""
    w, ui = [], []
    grab = F(4, 0.55)
    w.append(lambda c: rain_street(c, t, off=700))
    xs = [150, 360, 570, 780, 990]
    for j, bx in enumerate(xs):
        w.append(lambda c, bx=bx, j=j: bucket(c, bx, FLOOR + 320 - 400 * (1 - eback(prog(u, 0.1 + j * 0.25, 0.4 + j * 0.25))), 0.75,
                                               clamp(prog(u, 0.4 + j * 0.25, d)), t))
    pk = kev(x=lerp(-200, 540, eo(prog(u, 0, 1.2))), y=FLOOR + 140, s=0.55, look=(0, -0.5) if u < grab else (1, 0), mouth="grin", ma=1.2, brow=0.6,
             arm_l=-2.4, arm_r=2.4 if u > grab else 0.4, happy=u > grab)
    if u < 1.2:
        walk(pk, t, 10, 0.3)
    w.append(X(pk))
    r = random.Random(9)
    drops = [(r.choice(xs), r.uniform(0, 1)) for _ in range(14)]
    ui.append(lambda c: [gdrop(c, bx, -200 + ((t * 0.9 + ph) % 1) * (FLOOR + 160), 20) for bx, ph in drops])
    pb = bob(x=980, y=FLOOR + 400, s=0.38, look=(-1, -0.2), mouth="frown", ma=1.0, brow=-0.5, arm_l=-0.2, arm_r=0.2, mirror=True)
    w.append(X(pb))
    ui.append(lambda c: rainfall(c, t, 0.8))
    if u > grab:
        SCR.append(lambda c: say(c, 640, 640, ["Die schönsten", "gehören MIR!"], pop_in(u, grab), tail=(-0.3, 1), size=56, col=rgb("D8FFD8")))
    label(u, t, grab, "DOCH DANN…", "KEVIN KLAUT TROPFEN!", GREEN, b_size=96)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.0, 0.1, 0.0), 0.3)],
                cam=dict(z=lerp(0.82, 0.92, eio(prog(u, 0, d))), fx=560, fy=lerp(1100, 1060, eio(prog(u, 0, d)))))


def S5(t, u, d):
    """Eiskalter Tropfen: Erinnerung, wie Fips wegläuft."""
    w, ui = [], []
    hit = F(5, 0.18); mem = F(5, 0.4); run = F(5, 0.75)
    w.append(lambda c: rain_street(c, t, dark=0.55, off=900))
    p = bob(x=540, y=FLOOR + 300, s=0.48, look=(0, -0.7) if u < mem else (0, -0.9), mouth="o", ma=1.0 + 0.6 * (u > hit), es=1.0 + 0.6 * (u > hit),
            brow_up=25 * (u > hit), arm_l=-0.3 if u < hit else -1.0, arm_r=0.3 if u < hit else 1.0, sy=1 - 0.05 * (0 < u - hit < 0.3))
    w.append(X(p))
    hx, hy = head_pos(p)
    if u < hit:
        gy = lerp(-200, hy - 110, ei(prog(u, 0, hit)))
        ui.append(lambda c: gdrop(c, hx, gy, 30, col=(0.55, 0.8, 1.0)))
    else:
        ui.append(lambda c: [line(c, [(hx + math.cos(k * 1.05) * 110, hy - 80 + math.sin(k * 1.05) * 50), (hx + math.cos(k * 1.05) * 150, hy - 90 + math.sin(k * 1.05) * 70)], 7, rgb("BFE6FF")) for k in range(6)])
    rk = prog(u, run, d)
    ui.append(lambda c: mem_drop(c, 540, 930, 280, eback(prog(u, mem, mem + 0.4)), t, inner=lambda cc: garden_gate(cc, t, u, rk), tint=(0.6, 0.75, 1.0), cold=True))
    ui.append(lambda c: rainfall(c, t, 1.0))
    if u > hit:
        SCR.append(lambda c: wobble_text(c, "BRRR!", 840, 1120, 100 * pop_in(u, hit), rgb("BFE6FF"), t, sw=12) if u < mem + 0.6 else None)
    if u > run:
        SCR.append(lambda c: wobble_text(c, "FIPS?!", 540, 1180, 110 * pop_in(u, run), WHITE, t, sw=12))
    label(u, t, mem, "EIN EISKALTER TROPFEN…", "FIPS LÄUFT WEG…", rgb("8FD6FF"), a_size=80, b_size=96)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[5] + hit, 0.25, (0.7, 0.85, 1)), lambda c: vignette(c, (0.0, 0.05, 0.2), 0.5)],
                cam=dict(z=lerp(0.95, 0.9, eio(prog(u, 0, d))), fx=540, fy=980))


def S6(t, u, d):
    """Bob sackt in die Pfütze, weint."""
    w, ui = [], []
    sink = F(6, 0.25)
    w.append(lambda c: rain_street(c, t, dark=0.65, off=900, lamps=True))
    w.append(lambda c: puddle(c, 540, FLOOR + 330, 330))
    q = eo(prog(u, 0.0, sink))
    p = bob(x=540, y=FLOOR + 310 + 40 * q, s=0.5, sit=q, look=(0, 0.7), mouth="cry" if u > sink else "frown", ma=1.0, tears=prog(u, sink, sink + 0.5), tt=t,
            arm_l=lerp(-0.3, 0.6, q), arm_r=lerp(0.3, -0.6, q), head_rot=-0.1 * q)
    w.append(X(p))
    ui.append(lambda c: splash(c, t, ST[6] + sink * 0.8, 540, FLOOR + 330, 10))
    ui.append(lambda c: rainfall(c, t, 1.0, n=160, speed=1.2))
    SCR.append(lambda c: wobble_text(c, "…", 540, 760, 160 * pop_in(u, sink + 0.4), WHITE, t, sw=10))
    label(u, t, sink, "PLATSCH…", "NIE WIEDER…", rgb("BFD7FF"))
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.0, 0.0, 0.12), 0.65)],
                cam=dict(z=lerp(0.9, 1.15, eio(prog(u, 0, d))), fx=540, fy=lerp(1000, 1080, eio(prog(u, 0, d)))))


def S7(t, u, d):
    """Lena kommt mit gelbem Schirm und setzt sich neben ihn."""
    w, ui = [], []
    arr = F(7, 0.35); sit = F(7, 0.75)
    w.append(lambda c: rain_street(c, t, dark=0.6, off=900))
    w.append(lambda c: puddle(c, 540, FLOOR + 330, 330))
    p = bob(x=470, y=FLOOR + 350, s=0.5, sit=1.0, look=(1, 0.3) if u > arr else (0, 0.7), mouth="frown", ma=0.6, tears=0.6 if u < sit else 0.3, tt=t,
            arm_l=0.6, arm_r=-0.6)
    w.append(X(p))
    lx = lerp(1350, 700, eo(prog(u, 0, arr)))
    sq = eo(prog(u, sit - 0.3, sit + 0.3))
    pl = lena(x=lx, y=FLOOR + 330 + 20 * sq, s=0.5, sit=sq, mirror=True, look=(-1, 0.2), mouth="smile", ma=0.8, arm_l=-0.3, arm_r=lerp(1.6, 2.4, sq))
    if u < arr:
        walk(pl, t, 8, 0.3)
    w.append(X(pl))
    ux = lerp(lx - 60, 590, sq); uy = lerp(FLOOR - 380, FLOOR - 250, sq)
    w.append(lambda c: umbrella(c, ux, uy, 0.95, lerp(0.05, -0.15, sq), UMBY))
    # Regen nur außerhalb des Schirms
    def rain_clip(c):
        c.save(); c.new_path(); c.rectangle(-900, -900, W + 1800, H + 1800)
        c.new_sub_path(); c.save(); c.translate(ux, uy); c.scale(320 * 0.95, 1300); c.rectangle(-1, 0, 2, 1); c.restore()
        c.set_fill_rule(cairo.FILL_RULE_EVEN_ODD); c.clip(); rainfall(c, t, 1.0); c.restore()
    ui.append(rain_clip)
    if u > sit:
        ui.append(lambda c: heart(c, 590, uy - 120 - 20 * math.sin(t * 3), 0.5 * pop_in(u, sit), PINK))
    label(u, t, sit, "DA KOMMT LENA…", "DER GELBE SCHIRM.", UMBY)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.0, 0.0, 0.12), lerp(0.6, 0.35, sq))],
                cam=dict(z=lerp(0.95, 1.1, eio(prog(u, 0, d))), fx=lerp(620, 560, eio(prog(u, 0, d))), fy=lerp(1050, 1100, eio(prog(u, 0, d)))))


def S8(t, u, d):
    """Lena: Schau genauer hin – der Tropfen ist noch nicht zu Ende (Rückspul-Symbol)."""
    w, ui = [], []
    say1 = F(8, 0.15); rew = F(8, 0.55)
    w.append(lambda c: rain_street(c, t, dark=0.6, off=900))
    p = bob(x=430, y=FLOOR + 350, s=0.55, sit=1.0, look=(1, -0.3) if u < rew else (0, -0.8), mouth="o" if u > rew else "line", ma=1.0, es=1.0 + 0.3 * (u > rew),
            arm_l=0.6, arm_r=-0.6, tears=0.2, tt=t)
    w.append(X(p))
    pl = lena(x=700, y=FLOOR + 350, s=0.55, sit=1.0, mirror=True, look=(-1, -0.2), mouth="smile", ma=1.0, arm_l=-0.3, arm_r=2.4 if u < rew else 2.9)
    w.append(X(pl))
    w.append(lambda c: umbrella(c, 590, FLOOR - 260, 1.05, -0.12, UMBY))
    if u > say1:
        SCR.append(lambda c: say(c, 760, 640, ["Schau genauer", "hin…"], pop_in(u, say1), tail=(-0.2, 1), size=60, col=rgb("FFF6C8")) if u < rew + 0.2 else None)
    if u > rew:
        k = eback(prog(u, rew, rew + 0.4))
        ui.append(lambda c: mem_drop(c, 540, 830, 200, k, t, inner=lambda cc: garden_gate(cc, t, u, 0.3), tint=(0.6, 0.75, 1.0), cold=True))
        ui.append(lambda c: (c.save(), c.translate(540, 830), c.scale(k, k),
                             [(c.new_path(), c.move_to(-20 - j * 70, 0), c.line_to(40 - j * 70, -50), c.line_to(40 - j * 70, 50), c.close_path(), fill_out(c, WHITE, 6)) for j in range(2)],
                             c.restore()))
        SCR.append(lambda c: wobble_text(c, "NOCH NICHT ZU ENDE!", 540, 1080, 70 * pop_in(u, rew + 0.2), YEL, t, sw=12))
    ui.append(lambda c: rainfall(c, t, 0.7))
    label(u, t, rew, "„SCHAU GENAUER HIN.“", "ZURÜCKSPULEN!", WHITE, a_size=84, b_size=86)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.0, 0.0, 0.12), 0.3)],
                cam=dict(z=lerp(1.0, 0.95, eio(prog(u, 0, d))), fx=560, fy=lerp(1050, 950, eio(prog(u, rew - 0.3, rew + 0.3)))))


def S9(t, u, d):
    """Die Erinnerung läuft weiter: Fips jagt einen Ball zum Leuchtturm."""
    w, ui = [], []
    ball = F(9, 0.4); lh = F(9, 0.8)
    w.append(lambda c: rain_street(c, t, dark=0.5, off=900))
    p = bob(x=540, y=FLOOR + 290, s=0.42, sit=1.0, look=(0, -1), mouth="o" if u < lh else "grin", ma=1.2, es=1.3, arm_l=0.6, arm_r=-0.6,
            brow_up=20 * (u > lh))
    w.append(X(p))
    bk = prog(u, ball - 0.4, lh + 0.4)
    ui.append(lambda c: mem_drop(c, 540, 900, 300, 1.0, t, inner=lambda cc: garden_gate(cc, t, u, bk, more=True, ball_k=bk), glow=1.0))
    if u > ball:
        SCR.append(lambda c: wobble_text(c, "ER JAGT EINEN BALL!", 540, 1180, 74 * pop_in(u, ball), WHITE, t, sw=12) if u < lh else None)
    if u > lh:
        SCR.append(lambda c: wobble_text(c, "DER LEUCHTTURM!", 540, 1180, 96 * pop_in(u, lh), GOLDT, t, sw=12))
    ui.append(lambda c: rainfall(c, t, 0.6))
    label(u, t, lh, "FIPS RENNT NICHT WEG…", "ER LEBT VIELLEICHT NOCH!", YEL, a_size=82, b_size=76)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[9] + lh, 0.2, (1, 0.95, 0.7))],
                cam=dict(z=lerp(0.92, 1.0, eio(prog(u, 0, d))), fx=540, fy=lerp(950, 890, eio(prog(u, 0, d)))))


def S10(t, u, d):
    """Bob rennt durch den Sturm, Lena hinterher, Blitze."""
    w, ui = [], []
    jump = F(10, 0.12)
    off = 1000 + max(0, u - jump) * 900
    bl = [F(10, 0.4), F(10, 0.8)]
    fl = max([clamp(1 - (u - b) / 0.3) if u > b else 0 for b in bl])
    w.append(lambda c: rain_street(c, t, dark=0.7, off=off))
    if u < jump:
        p = bob(x=480, y=FLOOR + 300, s=0.5, sit=1 - prog(u, 0, jump), look=(1, 0), mouth="grin", ma=1.2, es=1.3, arm_l=-2.2, arm_r=2.2)
    else:
        p = bob(x=560, y=FLOOR + 300, s=0.5, look=(1, 0), mouth="grin", ma=1.3, es=1.2, rot=0.12)
        walk(p, t, 18, 0.6)
    w.append(X(p))
    pl = lena(x=lerp(820, 250, eo(prog(u, jump, jump + 1.0))), y=FLOOR + 320, s=0.46, look=(1, 0), mouth="o", ma=1.0, rot=0.1)
    walk(pl, t + 0.3, 18, 0.55)
    w.append(X(pl))
    if u > jump:
        w.append(lambda c: umbrella(c, hand_pos(pl, 1)[0], head_pos(pl)[1] - 230, 0.7, -0.5 + 0.2 * math.sin(t * 9), UMBY))
        ui.append(lambda c: [puff(c, t, ST[10] + jump + k * 0.22, 470, FLOOR + 300, 4, rgb("BFD0E6"), 0.5, 80) for k in range(int((u - jump) / 0.22) + 1) if u - jump - k * 0.22 < 0.5])
    ui.append(lambda c: bolt(c, 760, -300, 1.4, fl))
    ui.append(lambda c: bolt(c, 180, -250, 1.0, clamp(1 - abs(u - bl[1] - 0.05) / 0.25)))
    ui.append(lambda c: rainfall(c, t, 1.0, n=170, slant=40, speed=1.3))
    ui.append(lambda c: wind_lines(c, t, 1.0))
    if u > jump:
        SCR.append(lambda c: wobble_text(c, "LOS, FIPS!", 540, 760, 120 * pop_in(u, jump), YEL, t, sw=14))
    label(u, t, jump, "BOB SPRINGT AUF…", "QUER DURCH DEN STURM!", rgb("8FD6FF"), b_size=86)
    return dict(world=w, ui=ui, post=[lambda c: (c.set_source_rgba(1, 1, 1, 0.55 * fl), c.paint())],
                cam=dict(z=0.95, fx=540, fy=1050, rot=0.015 * math.sin(t * 3)))


def S11(t, u, d):
    """Kevin stolpert über seine Eimer – Erinnerungen platschen auf die Straße."""
    w, ui = [], []
    trip = F(11, 0.18); spill = F(11, 0.45)
    w.append(lambda c: rain_street(c, t, dark=0.7, off=2300))
    xs = [200, 420, 640, 860]
    for j, bx in enumerate(xs):
        rot = 0.0 if u < trip + j * 0.12 else min(1.6, (u - trip - j * 0.12) * 6) * (1 if j % 2 else -1)
        w.append(lambda c, bx=bx, rot=rot: bucket(c, bx, FLOOR + 320, 0.7, 1.0 if rot == 0 else 0.3, t, rot))
    if u < trip:
        pk = kev(x=lerp(-150, 230, prog(u, 0, trip)), y=FLOOR + 160, s=0.52, look=(-1, 0), mouth="grin", ma=1.0, mirror=False)
        walk(pk, t, 14, 0.45)
    else:
        q = prog(u, trip, trip + 0.5)
        pk = kev(x=lerp(230, 520, eo(q)), y=FLOOR + 160 + 180 * eo(q), s=0.52, rot=lerp(0, 1.45, eo(q)), look=(0, 0), mouth="o", ma=1.5, es=1.5,
                 arm_l=-2.6, arm_r=2.6, stars=1.0 if u > trip + 0.6 else 0.0)
    w.append(X(pk))
    if u > spill:
        r = random.Random(14)
        sp = [(r.uniform(-1, 1), r.uniform(0.6, 1.2), r.choice(xs)) for _ in range(18)]
        q = prog(u, spill, spill + 1.4)
        ui.append(lambda c: [gdrop(c, bx + dx * 600 * q, FLOOR + 200 - vy * 900 * q + 1300 * q * q, 22, 1 - 0.3 * q) for dx, vy, bx in sp])
        r2 = random.Random(5)
        mems = [(r2.uniform(80, 1000), r2.uniform(500, 1200)) for _ in range(6)]
        ui.append(lambda c: [mem_drop(c, mx, my - 80 * prog(u, spill + j * 0.2, d), 75, 0.9 * pop_in(u, spill + 0.3 + j * 0.2), t,
                                      inner=lambda cc, j=j: (cc.rectangle(-200, -200, 400, 400), cc.set_source_rgb(*rgb("FFF1C8")), cc.fill(),
                                                             heart(cc, 0, 0, 0.55, [RED, PINK, GOLDT][j % 3])))
                             for j, (mx, my) in enumerate(mems)])
        SCR.append(lambda c: wobble_text(c, "PLATSCH!", 640, 1240, 120 * pop_in(u, spill), GOLDT, t, sw=14))
    if u > trip:
        SCR.append(lambda c: wobble_text(c, "UAAAH!", 300, 700, 110 * pop_in(u, trip), GREEN, t, sw=14) if u < spill + 0.4 else None)
    ui.append(lambda c: rainfall(c, t, 1.0, n=150, slant=30))
    label(u, t, spill, "KEVIN STOLPERT…", "ALLE ERINNERUNGEN FREI!", GOLDT, b_size=82)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[11] + spill, 0.2, (1, 0.95, 0.7))],
                cam=dict(z=lerp(0.9, 0.85, eio(prog(u, 0, d))), fx=560, fy=1080, rot=0.02 * math.sin(t * 25) * (0 < u - trip - 0.4 < 0.3)))


def S12(t, u, d):
    """Leuchtturm im Gewitter, Tür quietscht auf, dann Wendeltreppe hoch."""
    w, ui = [], []
    blitz = F(12, 0.08); door = F(12, 0.4); inside = F(12, 0.62)
    fl = clamp(1 - (u - blitz) / 0.35) if u > blitz else 0.0
    if u < inside:
        w.append(lambda c: storm_coast(c, t))
        w.append(lambda c: lighthouse(c, 640, t, door=eo(prog(u, door, door + 0.6))))
        p = bob(x=lerp(150, 520, eo(prog(u, 0, door))), y=FLOOR + 150, s=0.45, look=(1, -0.6), mouth="o", ma=1.1, es=1.2, arm_l=-0.3, arm_r=1.2 if u > door else 0.3)
        if u < door:
            walk(p, t, 14, 0.5)
        w.append(X(p))
        ui.append(lambda c: bolt(c, 260, -500, 1.5, fl))
        ui.append(lambda c: rainfall(c, t, 1.0, n=150, slant=35))
        if u > door:
            SCR.append(lambda c: wobble_text(c, "QUIIIETSCH…", 540, 760, 100 * pop_in(u, door), WHITE, t, sw=12))
        cam = dict(z=lerp(0.62, 0.8, eio(prog(u, 0, inside))), fx=lerp(560, 600, eio(prog(u, 0, inside))), fy=lerp(700, 1000, eio(prog(u, 0, inside))))
    else:
        off = (u - inside) * 520
        w.append(lambda c: stair_inside(c, t, off))
        side = 1 if int((off + 170) // 340) % 2 == 0 else -1
        ph = (off % 340) / 340
        bx = lerp(760, 320, ph) if side > 0 else lerp(320, 760, ph)
        p = bob(x=bx, y=1300, s=0.45, look=(0, -1), mouth="o", ma=1.0, es=1.2, mirror=side < 0)
        walk(p, t, 16, 0.55)
        w.append(X(p))
        SCR.append(lambda c: wobble_text(c, "HOCH, HOCH, HOCH!", 540, 760, 86 * pop_in(u, inside), YEL, t, sw=12))
        cam = dict(z=0.95, fx=540, fy=1050)
    label(u, t, inside, "DER LEUCHTTURM…", "DIE WENDELTREPPE!", GOLDT, b_size=96)
    return dict(world=w, ui=ui, post=[lambda c: (c.set_source_rgba(1, 1, 1, 0.6 * fl), c.paint())], cam=cam)


def S13(t, u, d):
    """Ganz oben: Korb voller alter Bälle, ein alter grauer Hund schläft."""
    w, ui = [], []
    see = F(13, 0.55)
    w.append(lambda c: lamp_room(c, t))
    w.append(lambda c: basket(c, 640, FLOOR - 60, 1.0, front=False))
    w.append(lambda c: fips(c, 640, FLOOR - 70, 0.55, t, old=True, wag=0.0, happy=True, look=(0, 0.5)))
    w.append(lambda c: sleepy_eyes(c, 640, FLOOR - 70, 0.55))
    w.append(lambda c: basket(c, 640, FLOOR - 60, 1.0, front=True))
    p = bob(x=lerp(-100, 210, eo(prog(u, 0, see))), y=FLOOR + 100, s=0.5, look=(1, 0.3), mouth="o", ma=0.8, es=1.0 + 0.4 * (u > see), arm_l=-0.3, arm_r=0.6 if u > see else 0.2)
    if u < see:
        walk(p, t, 5, 0.2)
    w.append(X(p))
    for k in range(3):
        ph = (t * 0.5 + k / 3) % 1
        SCR.append(lambda c, ph=ph: text_out(c, "z", 720 + 60 * ph + 20 * k, 900 - 260 * ph, 50 + 40 * ph, WHITE, a=1 - ph, sw=8))
    SCR.append(lambda c: wobble_text(c, "PSSST…", 260, 760, 90 * pop_in(u, 0.3), WHITE, t, sw=10))
    label(u, t, see, "GANZ OBEN…", "EIN ALTER, GRAUER HUND…", rgb("D8D2CA"), b_size=80)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.05, 0.02, 0.1), 0.5)],
                cam=dict(z=lerp(0.85, 1.15, eio(prog(u, 0, d))), fx=lerp(480, 600, eio(prog(u, 0, d))), fy=lerp(1050, 1150, eio(prog(u, 0, d)))))


def S14(t, u, d):
    """Fips wacht auf, wedelt, springt Bob in die Arme."""
    w, ui = [], []
    wake = F(14, 0.12); wag = F(14, 0.35); jump = F(14, 0.62)
    w.append(lambda c: lamp_room(c, t))
    w.append(lambda c: basket(c, 700, FLOOR - 60, 1.0, front=False))
    p = bob(x=330, y=FLOOR + 100, s=0.55, look=(1, 0.3), mouth="cry" if u < jump else "grin", ma=1.0 + 0.3 * (u > jump), tears=1.0, tt=t, happy=u > jump + 0.3,
            arm_l=-0.3 if u < jump - 0.3 else 1.9, arm_r=0.3 if u < jump - 0.3 else -1.9 + 3.8 * 0)
    if u > jump:
        p.update(arm_l=1.2, arm_r=-1.2)
    w.append(X(p))
    if u < jump:
        w.append(lambda c: fips(c, 700, FLOOR - 70, 0.55, t, old=True, wag=0.0 if u < wag else 2.0, happy=u > wag, look=(-0.6, 0.2)))
        if u < wake:
            w.append(lambda c: sleepy_eyes(c, 700, FLOOR - 70, 0.55))
        w.append(lambda c: basket(c, 700, FLOOR - 60, 1.0, front=True))
    else:
        w.append(lambda c: basket(c, 700, FLOOR - 60, 1.0, front=True))
        q = prog(u, jump, jump + 0.45)
        fx = lerp(700, 360, eo(q)); fy = lerp(FLOOR - 70, FLOOR - 220, eo(q)) - math.sin(q * math.pi) * 250
        w.append(lambda c: fips(c, fx, fy, 0.42, t, old=True, wag=2.0, happy=True, look=(-0.5, 0)))
        ui.append(lambda c: hearts_burst(c, t, ST[14] + jump + 0.3, 360, 900, n=12))
    if u > wag:
        SCR.append(lambda c: wobble_text(c, "WEDEL! WEDEL!", 620, 760, 90 * pop_in(u, wag), YEL, t, sw=12) if u < jump else None)
    if u > jump:
        SCR.append(lambda c: wobble_text(c, "FIPS!!!", 540, 700, 150 * pop_in(u, jump), PINK, t, sw=16))
    label(u, t, jump, "FIPS ÖFFNET DIE AUGEN…", "WIEDER VEREINT!", PINK, a_size=78)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[14] + jump + 0.3, 0.3, (1, 0.85, 0.9))],
                cam=dict(z=lerp(1.0, 0.92, eio(prog(u, 0, d))), fx=lerp(560, 480, eio(prog(u, jump - 0.3, d))), fy=1100))


def S15(t, u, d):
    """Regen hört auf – Regenbogen über der Stadt."""
    w, ui = [], []
    stop = F(15, 0.15); rb = F(15, 0.5)
    w.append(lambda c: town(c, t, night=0.0))
    w.append(lambda c: rainbow(c, prog(u, rb - 0.2, rb + 0.9)))
    w.append(lambda c: (c.rectangle(-900, -900, W + 1800, H + 1800), c.set_source_rgba(*STORM, 0.35 * (1 - prog(u, 0, stop + 0.6))), c.fill()))
    w.append(lambda c: puddle(c, 300, FLOOR + 260, 200, glow=0.4)); w.append(lambda c: puddle(c, 800, FLOOR + 340, 220, glow=0.4))
    p = bob(x=420, y=FLOOR + 280, s=0.48, look=(0.3, -0.8), mouth="grin", ma=1.3, happy=u > rb, arm_l=-0.4, arm_r=1.2)
    w.append(X(p))
    w.append(lambda c: fips(c, 570, FLOOR + 330, 0.3, t, old=True, wag=2.0, happy=True, look=(0, -0.5)))
    pl = lena(x=720, y=FLOOR + 290, s=0.46, mirror=True, look=(-0.3, -0.8), mouth="grin", ma=1.2, happy=u > rb, arm_l=-0.4, arm_r=2.6)
    w.append(X(pl))
    w.append(lambda c: umbrella(c, 650, FLOOR - 150, 0.75, 0.4, UMBY, open_=lerp(1.0, 0.25, prog(u, stop, stop + 0.6))))
    ui.append(lambda c: rainfall(c, t, 1 - prog(u, 0, stop + 0.4)))
    if u > rb:
        ui.append(lambda c: [sparkle(c, 540 + 600 * math.cos(math.pi + k / 6 * math.pi), FLOOR - 80 + 600 * math.sin(math.pi + k / 6 * math.pi), 28, 0.8 + 0.2 * math.sin(t * 4 + k)) for k in range(7)])
        SCR.append(lambda c: wobble_text(c, "WOOOW!", 540, 760, 120 * pop_in(u, rb + 0.2), YEL, t, sw=14))
    label(u, t, rb, "DER REGEN HÖRT AUF…", "REGENBOGEN!", rgb("FF9F1C"))
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.9, 0.7, eio(prog(u, 0, d))), fx=540, fy=lerp(1100, 900, eio(prog(u, 0, d)))))


def S16(t, u, d):
    """Twist: allerletzter goldener Tropfen zeigt Bob & Kevin als beste Freunde – morgen."""
    w, ui = [], []
    hit = F(16, 0.2); show = F(16, 0.45); bff = F(16, 0.78)
    w.append(lambda c: town(c, t))
    w.append(lambda c: rainbow(c, 1.0))
    p = bob(x=300, y=FLOOR + 300, s=0.46, look=(1, -0.8) if u > show else (0, -1), mouth="o", ma=1.0 + 0.6 * (u > bff), es=1.0 + 0.6 * (u > bff),
            brow_up=25 * (u > bff), arm_l=-0.3 if u < bff else -2.4, arm_r=0.3 if u < bff else 2.4)
    w.append(X(p))
    hx, hy = head_pos(p)
    if u < hit:
        gy = lerp(-200, hy - 110, ei(prog(u, 0, hit)))
        ui.append(lambda c: gdrop(c, hx, gy, 34, col=(1.0, 0.85, 0.3)))

    def morgen(cc):
        cc.rectangle(-500, -600, 1000, 1200); cc.set_source_rgb(*rgb("FFF1C8")); cc.fill()
        cc.rectangle(-500, 150, 1000, 500); cc.set_source_rgb(*rgb("8EE08E")); cc.fill()
        a = bob(x=-80, y=300, s=0.3, look=(1, 0), mouth="grin", ma=1.3, happy=True, arm_l=-0.4, arm_r=-1.0)
        b = kev(x=90, y=300, s=0.3, mirror=True, look=(-1, 0), mouth="grin", ma=1.3, happy=True, arm_l=-0.4, arm_r=-1.0, brow=0.0)
        draw_bob(cc, a); draw_bob(cc, b)
        for k in range(3):
            heart(cc, -150 + k * 150, -150 + 20 * math.sin(t * 3 + k), 0.4, PINK)
        rrect(cc, -170, -330, 340, 90, 20); fill_out(cc, RED, 6)
        text_out(cc, "MORGEN", 0, -265, 60, WHITE, sw=0)
    ui.append(lambda c: mem_drop(c, 640, 930, 280, eback(prog(u, show - 0.2, show + 0.3)), t, inner=morgen, gold=True, tint=None))
    if u > bff:
        pk = kev(x=lerp(1350, 930, eo(prog(u, bff, bff + 0.5))), y=FLOOR + 340, s=0.46, mirror=True, look=(-1, -0.2), mouth="o", ma=1.2, es=1.4, arm_l=-0.3, arm_r=0.3)
        w.append(X(pk))
        SCR.append(lambda c: wobble_text(c, "BESTE FREUNDE?!", 540, 1220, 96 * pop_in(u, bff), YEL, t, sw=14))
    if u > hit:
        SCR.append(lambda c: wobble_text(c, "PLOPP!", 240, 640, 100 * pop_in(u, hit), GOLDT, t, sw=12) if u < show + 0.8 else None)
    label(u, t, bff, "DER ALLERLETZTE TROPFEN…", "EINE ERINNERUNG VON MORGEN!", GOLDT, a_size=74, b_size=66)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[16] + hit, 0.25, (1, 0.9, 0.5))],
                cam=dict(z=lerp(0.85, 0.95, eio(prog(u, 0, d))), fx=lerp(540, 600, eio(prog(u, 0, d))), fy=lerp(1000, 1050, eio(prog(u, 0, d)))))


def S17(t, u, d):
    w, ui = [], []
    schreib = F(17, 0.55)
    folge = F(17, 0.82)
    w.append(lambda c: rain_street(c, t, dark=0.5))
    ui.append(lambda c: rainfall(c, t, 0.7))
    kq = prog(u, 0, 0.3)

    def endcard(c):
        c.set_source_rgba(0.04, 0.04, 0.12, 0.72 * kq); c.paint()
        s1 = max(0.001, eback(prog(u, 0.05, 0.35)))
        text_out(c, "Was würdest DU mit", 540, 420, 78 * s1, WHITE)
        text_out(c, "einer Erinnerung", 540, 540, 84 * s1, GOLDT, sw=14)
        text_out(c, "von MORGEN tun?", 540, 660, 92 * s1, YEL, sw=16)
        s2 = max(0.001, eback(prog(u, 0.4, 0.7)))
        mem_drop(c, 540, 1010, 110, s2, t, inner=lambda cc: (cc.rectangle(-300, -300, 600, 600), cc.set_source_rgb(*rgb("FFF1C8")), cc.fill(),
                                                           text_out(cc, "?", 0, 50, 150, GOLDT, sw=12)), gold=True)
        pb = bob(x=540, y=1270, s=0.3 * s2, look=(0, -0.3), mouth="grin", ma=1.2, happy=True, arm_l=-2.2, arm_r=2.2)
        pb["y"] -= abs(math.sin(t * 6)) * 20
        draw_bob(c, pb)
        text_out(c, "Schreib's in die Kommentare!", 540, 1340, 56 * max(0.001, eback(prog(u, schreib, schreib + 0.3))), YEL)
        s4 = max(0.001, eback(prog(u, folge, folge + 0.3)))
        pul = 1 + 0.06 * math.sin(max(0, u - folge - 0.3) * 8)
        c.save(); c.translate(540, 1480); c.scale(s4 * pul, s4 * pul)
        rrect(c, -330, -75, 660, 150, 75); fill_out(c, RED, 8)
        c.restore()
        text_out(c, "+ Folge Bob", 540, 1505, 72 * s4 * pul, WHITE, sw=10)
    return dict(world=w, ui=ui, cam=dict(z=0.85, fx=540, fy=950), post=[endcard])


FNS = [S0, S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16, S17]
IMPACTS += [(FA(0, 0.55), 0.4), (FA(2, 0.62), 0.5), (FA(5, 0.18), 0.4), (FA(10, 0.4), 0.6), (FA(11, 0.45), 0.8),
            (FA(12, 0.08), 0.7), (FA(14, 0.62), 0.3), (FA(16, 0.2), 0.3)]


def frame(ctx, t):
    B.CAPTIONS = CAPTIONS; B.IMPACTS[:] = IMPACTS
    LAB.clear(); SCR.clear()
    i = max(k for k in range(len(FNS)) if ST[k] <= t)
    i = min(i, len(FNS) - 1)
    r = FNS[i](t, t - ST[i], ST[i + 1] - ST[i])
    cam = r.get("cam", {})
    sx, sy, zp = B.shake_offset(t)
    z = cam.get("z", 1.0) + zp
    fx, fy = cam.get("fx", 540), cam.get("fy", 960)
    ctx.save()
    ctx.translate(540 + sx, 960 + sy); ctx.rotate(cam.get("rot", 0.0)); ctx.scale(z, z); ctx.translate(-fx, -fy)
    background(ctx)
    for f in r.get("world", []):
        f(ctx)
    for f in r.get("ui", []):
        f(ctx)
    ctx.restore()
    for f in r.get("post", []):
        f(ctx)
    for f in SCR:
        if f:
            f(ctx)
    for f in LAB:
        if f:
            f(ctx)
    B.draw_caption(ctx, t)


def render_png(t, path):
    surf = cairo.ImageSurface(cairo.FORMAT_RGB24, W, H)
    ctx = cairo.Context(surf); frame(ctx, t); surf.write_to_png(path)


def render_range(f0, f1, out):
    tmp = out[:-4] + ".part.mp4"
    cmd = ["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "bgra", "-s", f"{W}x{H}",
           "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-crf", "18", "-preset", "veryfast",
           "-pix_fmt", "yuv420p", "-r", str(FPS), tmp]
    pr = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    surf = cairo.ImageSurface(cairo.FORMAT_RGB24, W, H)
    for fi in range(f0, f1):
        ctx = cairo.Context(surf); frame(ctx, fi / FPS); surf.flush()
        pr.stdin.write(bytes(surf.get_data()))
    pr.stdin.close()
    if pr.wait() == 0:
        os.replace(tmp, out)
    else:
        sys.exit(1)


if __name__ == "__main__":
    if sys.argv[1] == "still":
        os.makedirs("stills40", exist_ok=True)
        for ts in sys.argv[2:]:
            render_png(float(ts), f"stills40/f_{float(ts):05.2f}.png")
    elif sys.argv[1] == "st":
        print(ST, DUR)
    else:
        render_range(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
