#!/usr/bin/env python3
"""Was wäre, wenn jede Lüge deine Nase leuchten lässt? (>60 s)

Neu: Leucht-Nase (Glühen, Strahlen, Blaulicht-Blinken, Pflaster), Badezimmer mit Fliesen, Spiegel, Waschbecken und
knochentrockener Zahnbürste, Ampel, Pizzeria mit Steinofen, Feuer, Karo-Tischdecke und verbrannter Pizza, Pizzabäcker
mit Kochmütze + Schnurrbart, Hinterhof mit Fußball und klirrendem Fenster, Nachbar, Schulhof, Kevins
Sonnenbrillen-Stand, Winterstadt mit Schnee + Stromausfall (Fenster gehen aus), dunkler Park mit Rutsche,
Leuchtturm-Strahl, Lügen-Meter, Lena mit leuchtender Nase."""
import sys, os, math, random, subprocess
import cairo
import bob as B
from bob import (W, H, FPS, FLOOR, rgb, clamp, lerp, prog, eo, ei, eio, eback, bob, walk, draw_bob,
                 sparkle, heart, text_out, rrect, fill_out, line, background, head_pos, hearts_burst,
                 star, OUT, WHITE, YEL, GOLD, GREEN, GREY, RED, BLUE, PINK, TEAR, SKIN)
from bob9 import confetti
from bob12 import vignette, LENA, TOM, ALI, KEV, table
from bob13 import flash, snow, MIA
from bob14 import say, pop_in, wobble_text
from bob24 import sky, ground
from bob25 import lerp_c
from bob29 import kidroom, kbed, kblanket
from bob30 import mama, draw_mama, M

try:
    from vo31_segments import SEGS
except Exception:
    SEGS = [(i * 4.6, i * 4.6 + 4.3) for i in range(18)]

PADS = [0.5] * 17 + [1.8]
PADS[0] = 0.4; PADS[1] = 0.4; PADS[2] = 0.8; PADS[3] = 0.6; PADS[4] = 0.6; PADS[6] = 0.6; PADS[7] = 0.7
PADS[10] = 0.5; PADS[11] = 0.7; PADS[13] = 0.6; PADS[14] = 0.7; PADS[15] = 0.6; PADS[16] = 1.2
VO_DELAY = 0.05
ST = [0.0]
for (a, b), pd in zip(SEGS, PADS):
    ST.append(round(ST[-1] + (b - a) + pd, 2))
DUR = ST[-1]


def V(i, vt):
    """Szenen-relative Zeit eines Worts bei VO-Zeit vt."""
    return VO_DELAY + vt - SEGS[i][0]


def VA(i, vt):
    return ST[i] + V(i, vt)


def FA(i, f):
    return ST[i] + VO_DELAY + f * (SEGS[i][1] - SEGS[i][0])


NRED = rgb("FF2A3D"); NBLUE = rgb("2A7BFF"); NOSE0 = rgb("F0C8B4")
WOOD = rgb("8B5A3C"); WOOD2 = rgb("6B4226"); CHEF = rgb("F4F1EA")


def X(p):
    return lambda c: draw_bob(c, p)


def lena(**kw):
    d = dict(body=LENA, bow=True); d.update(kw); return bob(**d)


def mia(**kw):
    d = dict(body=MIA, bow=True); d.update(kw); return bob(**d)


def kev(**kw):
    d = dict(body=KEV, cap=True, euro=True); d.update(kw); return bob(**d)


# ------------------------------------------------------------------ Leucht-Nase
def nose(c, p, glow=0.0, t=0.0, col=NRED, plaster=False, rays=True):
    hx, hy = head_pos(p); s = p["s"] * p["sy"]
    mir = -1 if p["mirror"] else 1
    nx = hx + mir * p["look"][0] * 14 * p["s"]; ny = hy + 26 * s
    r = 30 * p["s"]
    if glow > 0.01:
        R = r * (3 + 10 * glow)
        g = cairo.RadialGradient(nx, ny, r * 0.5, nx, ny, R)
        g.add_color_stop_rgba(0, *col, 0.75 * glow); g.add_color_stop_rgba(0.4, *col, 0.3 * glow); g.add_color_stop_rgba(1, *col, 0)
        c.new_path(); c.arc(nx, ny, R, 0, 2 * math.pi); c.set_source(g); c.fill()
        if rays and glow > 0.4:
            for k in range(10):
                an = k * math.pi / 5 + t * 1.5
                L = R * (0.75 + 0.2 * math.sin(t * 9 + k))
                c.new_path(); c.move_to(nx + math.cos(an) * r * 1.4, ny + math.sin(an) * r * 1.4)
                c.line_to(nx + math.cos(an) * L, ny + math.sin(an) * L)
                c.set_source_rgba(*lerp_c(col, (1, 1, 1), 0.4), 0.45 * glow); c.set_line_width(8 * p["s"] / 0.6); c.stroke()
    c.new_path(); c.arc(nx, ny, r, 0, 2 * math.pi)
    fill_out(c, lerp_c(NOSE0, col, clamp(glow * 1.3)), max(4, 9 * p["s"]))
    c.new_path(); c.arc(nx - r * 0.35, ny - r * 0.35, r * 0.28, 0, 2 * math.pi); c.set_source_rgba(1, 1, 1, 0.5 + 0.5 * clamp(glow)); c.fill()
    if plaster:
        for an in (0.6, -0.6):
            c.save(); c.translate(nx, ny); c.rotate(an)
            rrect(c, -r * 2.0, -r * 0.5, r * 4.0, r * 1.0, r * 0.3); fill_out(c, rgb("F2D2A2"), max(3, 6 * p["s"]))
            for k in (-1, 0, 1):
                c.new_path(); c.arc(k * r * 0.5, 0, r * 0.08, 0, 2 * math.pi); c.set_source_rgba(0.6, 0.45, 0.3, 0.8); c.fill()
            c.restore()


def BN(p, glow=0.0, t=0.0, **kw):
    """Figur + Nase."""
    def f(c):
        draw_bob(c, p); nose(c, p, glow, t, **kw)
    return f


def LN(p, glow=0.0, t=0.0, **kw):
    def f(c):
        draw_bob(c, p)
        if glow > 0.01:
            nose(c, p, glow, t, **kw)
    return f


def red_room(c, a, col=NRED):
    if a > 0:
        c.set_source_rgba(*col, 0.28 * a); c.paint()


def beam(c, x, y, ang, length, width, a=1.0, col=(1, 0.85, 0.75)):
    if a <= 0:
        return
    c.save(); c.translate(x, y); c.rotate(ang)
    g = cairo.LinearGradient(0, 0, length, 0)
    g.add_color_stop_rgba(0, *col, 0.75 * a); g.add_color_stop_rgba(1, *col, 0)
    c.new_path(); c.move_to(0, -12); c.line_to(length, -width / 2); c.line_to(length, width / 2); c.line_to(0, 12); c.close_path()
    c.set_source(g); c.fill()
    c.restore()


# ------------------------------------------------------------------ Badezimmer
def bath_bg(c, t):
    c.new_path(); c.rectangle(-700, -700, W + 1400, H + 1400); c.set_source_rgb(*rgb("CFEAF2")); c.fill()
    for x in range(-700, W + 700, 110):
        line(c, [(x, -700), (x, FLOOR)], 4, rgb("A9D3DF"))
    for y in range(-700, FLOOR, 110):
        line(c, [(-700, y), (W + 700, y)], 4, rgb("A9D3DF"))
    # Spiegel
    c.new_path(); c.save(); c.translate(430, 820); c.scale(1, 1.25); c.arc(0, 0, 175, 0, 2 * math.pi); c.restore()
    fill_out(c, rgb("D9F2FF"), 12)
    for k in range(2):
        line(c, [(340 + k * 60, 700 + k * 20), (400 + k * 60, 640 + k * 20)], 10, WHITE, 0.8)
    # Waschbecken
    rrect(c, 230, 1110, 400, 90, 30); fill_out(c, WHITE, 9)
    rrect(c, 395, 1200, 70, FLOOR - 1200, 10); fill_out(c, WHITE, 8)
    line(c, [(430, 1110), (430, 1050), (490, 1050)], 16, GREY)
    # Becher mit Zahnbürste
    rrect(c, 560, 1030, 60, 80, 10); fill_out(c, rgb("FF8FB1"), 6)
    # Tür rechts
    rrect(c, 820, 560, 330, FLOOR - 560, 12); fill_out(c, WOOD, 9)
    c.new_path(); c.arc(860, 1060, 18, 0, 2 * math.pi); fill_out(c, GOLD, 5)
    ground(c, rgb("8FB8C8"))
    for x in range(-600, W + 600, 140):
        line(c, [(x, FLOOR), (x - 80, H + 300)], 4, rgb("7AA2B2"))


def toothbrush(c, x, y, rot, dry=1.0, t=0.0):
    c.save(); c.translate(x, y); c.rotate(rot)
    rrect(c, -14, -10, 28, 200, 12); fill_out(c, rgb("4CC9F0"), 6)
    rrect(c, -18, -80, 36, 72, 8); fill_out(c, WHITE, 5)
    for k in range(5):
        line(c, [(-12 + k * 6, -80), (-12 + k * 6, -100)], 4, rgb("BFD7EA"))
    c.restore()
    if dry > 0:
        for k in range(4):
            ph = (t * 0.8 + k / 4) % 1
            c.new_path(); c.arc(x + 40 + ph * 80 + 10 * k, y - 60 - ph * 120, 10 + ph * 14, 0, 2 * math.pi)
            c.set_source_rgba(0.85, 0.75, 0.55, 0.6 * (1 - ph) * dry); c.fill()


def ampel(c, x, y, s, on=0):
    c.save(); c.translate(x, y); c.scale(s, s)
    rrect(c, -16, 0, 32, 520, 8); fill_out(c, GREY, 6)
    rrect(c, -80, -360, 160, 380, 30); fill_out(c, rgb("333344"), 8)
    for k, col in enumerate((NRED, YEL, GREEN)):
        lit = (k == 0 and on)
        c.new_path(); c.arc(0, -290 + k * 115, 44, 0, 2 * math.pi)
        fill_out(c, col if lit else lerp_c(col, (0.15, 0.15, 0.2), 0.75), 5)
        if lit:
            g = cairo.RadialGradient(0, -290, 20, 0, -290, 200)
            g.add_color_stop_rgba(0, *col, 0.6); g.add_color_stop_rgba(1, *col, 0)
            c.set_source(g); c.arc(0, -290, 200, 0, 2 * math.pi); c.fill()
    c.restore()


# ------------------------------------------------------------------ Pizzeria
def pizzeria_bg(c, t):
    c.new_path(); c.rectangle(-700, -700, W + 1400, H + 1400); c.set_source_rgb(*rgb("F2C9A0")); c.fill()
    for x in range(-700, W + 700, 140):
        c.rectangle(x, -700, 70, FLOOR + 700); c.set_source_rgba(1, 1, 1, 0.12); c.fill()
    # Steinofen
    c.new_path(); c.move_to(-60, FLOOR - 120); c.line_to(-60, 900); c.arc(180, 900, 240, math.pi, 2 * math.pi); c.line_to(420, FLOOR - 120); c.close_path()
    fill_out(c, rgb("B5651D"), 9)
    r = random.Random(3)
    for k in range(26):
        bx = r.uniform(-50, 380); by = r.uniform(700, FLOOR - 160)
        rrect(c, bx, by, 60, 28, 6); c.set_source_rgba(0.55, 0.25, 0.1, 0.35); c.fill()
    c.new_path(); c.move_to(40, FLOOR - 340); c.line_to(40, 1000); c.arc(180, 1000, 140, math.pi, 2 * math.pi); c.line_to(320, FLOOR - 340); c.close_path()
    fill_out(c, rgb("2A1408"), 8)
    for k in range(5):
        fh = 90 + 50 * math.sin(t * 11 + k * 1.7)
        fx = 80 + k * 50
        c.new_path(); c.move_to(fx - 26, FLOOR - 345); c.curve_to(fx - 26, FLOOR - 345 - fh * 0.6, fx, FLOOR - 345 - fh, fx, FLOOR - 345 - fh)
        c.curve_to(fx, FLOOR - 345 - fh, fx + 26, FLOOR - 345 - fh * 0.6, fx + 26, FLOOR - 345); c.close_path()
        c.set_source_rgba(*(rgb("FF8A1F") if k % 2 else YEL), 0.95); c.fill()
    rrect(c, -80, FLOOR - 140, 520, 140, 10); fill_out(c, rgb("8A4A1C"), 8)
    # Menütafel
    rrect(c, 640, 600, 380, 300, 16); fill_out(c, rgb("2F3B2F"), 9)
    text_out(c, "PIZZA", 830, 690, 70, YEL, sw=4)
    for k, txt in enumerate(("Margherita", "Salami", "Funghi")):
        text_out(c, txt, 830, 760 + k * 50, 38, WHITE, sw=2)
    ground(c, rgb("A0522D"))
    for x in range(-600, W + 600, 120):
        for y in range(FLOOR, H, 120):
            if ((x // 120) + (y // 120)) % 2 == 0:
                c.rectangle(x, y, 120, 120); c.set_source_rgba(0, 0, 0, 0.12); c.fill()


def check_table(c, x, w=560, top=FLOOR - 330):
    rrect(c, x - w / 2, top, w, 40, 8); fill_out(c, WHITE, 8)
    c.save(); rrect(c, x - w / 2, top, w, 160, 8); c.clip()
    for i in range(-1, int(w / 50) + 2):
        for j in range(5):
            if (i + j) % 2 == 0:
                c.rectangle(x - w / 2 + i * 50, top + j * 40, 50, 40); c.set_source_rgb(*rgb("D7263D")); c.fill()
    c.restore()
    rrect(c, x - w / 2, top, w, 160, 8); c.set_source_rgb(*OUT); c.set_line_width(8); c.stroke()
    for sg in (-1, 1):
        rrect(c, x + sg * (w / 2 - 60) - 15, top + 160, 30, FLOOR - top - 160, 6); fill_out(c, WOOD2, 6)


def pizza(c, x, y, s, burnt=1.0, t=0.0, smoke=1.0):
    c.save(); c.translate(x, y); c.scale(s, s * 0.45)
    c.new_path(); c.arc(0, 0, 160, 0, 2 * math.pi); fill_out(c, lerp_c(rgb("F2C266"), rgb("3A2418"), burnt), 8)
    c.new_path(); c.arc(0, 0, 125, 0, 2 * math.pi); c.set_source_rgb(*lerp_c(rgb("E9563F"), rgb("2A1A12"), burnt)); c.fill()
    for k in range(6):
        an = k * 1.05
        c.new_path(); c.arc(math.cos(an) * 75, math.sin(an) * 75, 22, 0, 2 * math.pi); c.set_source_rgb(*lerp_c(rgb("B0213F"), rgb("1A0F0A"), burnt)); c.fill()
    c.restore()
    if smoke > 0:
        for k in range(5):
            ph = (t * 0.6 + k / 5) % 1
            c.new_path(); c.arc(x - 60 + k * 30 + 30 * math.sin(t * 2 + k), y - 40 - ph * 380, 26 + 40 * ph, 0, 2 * math.pi)
            c.set_source_rgba(0.35, 0.35, 0.38, 0.55 * (1 - ph) * smoke); c.fill()


def chef_hat(c, p):
    hx, hy = head_pos(p); s = p["s"]
    rrect(c, hx - 120 * s, hy - 190 * s, 240 * s, 70 * s, 14 * s); fill_out(c, WHITE, 7)
    for dx, dy, r in ((-75, -250, 70), (0, -290, 85), (75, -250, 70)):
        c.new_path(); c.arc(hx + dx * s, hy + dy * s, r * s, 0, 2 * math.pi); fill_out(c, WHITE, 7)
    rrect(c, hx - 115 * s, hy - 200 * s, 230 * s, 60 * s, 12 * s); c.set_source_rgb(1, 1, 1); c.fill()


def mustache(c, p, wig=0.0):
    hx, hy = head_pos(p); s = p["s"]
    for sg in (-1, 1):
        c.save(); c.translate(hx + sg * 40 * s, hy + 55 * s); c.rotate(sg * (0.2 + wig)); c.scale(1, 0.55)
        c.new_path(); c.arc(0, 0, 48 * s, 0, 2 * math.pi); c.restore()
        c.set_source_rgb(*rgb("3B2412")); c.fill()


def chef(c, x, t, mood="smile", s=0.62, mirror=True, look=(-1, 0), arm=0.0, es=1.0, brow=None):
    p = bob(x=x, s=s, body=CHEF, mirror=mirror, look=look, mouth=mood, ma=1.0, es=es, brow=brow, arm_l=-0.3, arm_r=0.3 + arm)
    draw_bob(c, p); chef_hat(c, p); mustache(c, p, 0.15 * math.sin(t * 8) if mood == "grin" else 0.0)
    # Halstuch
    hx, hy = head_pos(p)
    c.new_path(); c.move_to(hx - 50 * s, hy + 170 * s); c.line_to(hx + 50 * s, hy + 170 * s); c.line_to(hx, hy + 250 * s); c.close_path(); fill_out(c, rgb("D7263D"), 5)


# ------------------------------------------------------------------ Hinterhof / Fußball
def yard_bg(c, t, broken=0.0):
    sky(c, rgb("6FB7F0"), rgb("CDEBFF"))
    for k in range(3):
        cx = (k * 420 + t * 25) % 1500 - 200
        for dx, r in ((0, 60), (60, 75), (130, 55)):
            c.new_path(); c.arc(cx + dx, 260 + k * 60, r, 0, 2 * math.pi); c.set_source_rgba(1, 1, 1, 0.85); c.fill()
    # Haus
    rrect(c, 520, 560, 640, FLOOR - 560, 6); fill_out(c, rgb("F2CC8F"), 9)
    c.new_path(); c.move_to(480, 580); c.line_to(840, 330); c.line_to(1200, 580); c.close_path(); fill_out(c, rgb("C0504D"), 9)
    rrect(c, 680, 760, 280, 230, 8); fill_out(c, rgb("9FD7FF"), 8)
    if broken > 0:
        cx, cy = 820, 870
        c.new_path(); c.arc(cx, cy, 55 * broken, 0, 2 * math.pi); c.set_source_rgb(*rgb("2B3A55")); c.fill()
        for k in range(9):
            an = k * 0.7 + 0.3
            line(c, [(cx, cy), (cx + math.cos(an) * 160, cy + math.sin(an) * 120)], 5, OUT, broken)
    else:
        line(c, [(820, 760), (820, 990)], 8); line(c, [(680, 875), (960, 875)], 8)
    rrect(c, 980, 1150, 120, FLOOR - 1150, 6); fill_out(c, WOOD, 7)
    # Zaun
    for x in range(-200, 520, 70):
        rrect(c, x, 1180, 46, FLOOR - 1180, 10); fill_out(c, WHITE, 6)
    line(c, [(-200, 1250), (520, 1250)], 12, WHITE)
    ground(c, rgb("5DBB63"))
    for x in range(-600, W + 600, 100):
        line(c, [(x, FLOOR + 40), (x + 10, FLOOR + 10)], 5, rgb("4CA352"))


def football(c, x, y, r, rot):
    c.save(); c.translate(x, y); c.rotate(rot)
    c.new_path(); c.arc(0, 0, r, 0, 2 * math.pi); fill_out(c, WHITE, 6)
    for k in range(5):
        an = k * 1.2566
        c.save(); c.translate(math.cos(an) * r * 0.62, math.sin(an) * r * 0.62); c.rotate(an)
        c.new_path()
        for j in range(5):
            a2 = j * 1.2566
            (c.move_to if j == 0 else c.line_to)(math.cos(a2) * r * 0.25, math.sin(a2) * r * 0.25)
        c.close_path(); c.set_source_rgb(*OUT); c.fill(); c.restore()
    c.new_path()
    for j in range(5):
        a2 = j * 1.2566 + 0.63
        (c.move_to if j == 0 else c.line_to)(math.cos(a2) * r * 0.3, math.sin(a2) * r * 0.3)
    c.close_path(); c.set_source_rgb(*OUT); c.fill()
    c.restore()


def shards(c, t, t0, x, y):
    d = t - t0
    if d < 0 or d > 1.4:
        return
    r = random.Random(11)
    for k in range(14):
        vx = r.uniform(-500, 500); vy = r.uniform(-700, -100)
        px = x + vx * d; py = y + vy * d + 1200 * d * d
        c.save(); c.translate(px, py); c.rotate(d * r.uniform(-9, 9))
        c.new_path(); c.move_to(0, -18); c.line_to(14, 12); c.line_to(-12, 10); c.close_path()
        c.set_source_rgba(0.75, 0.92, 1, 0.9 * (1 - d / 1.4)); c.fill_preserve(); c.set_source_rgba(*OUT, 0.6 * (1 - d / 1.4)); c.set_line_width(3); c.stroke()
        c.restore()


# ------------------------------------------------------------------ Schulhof + Stand
def schoolyard_bg(c, t):
    sky(c, rgb("8EC5FC"), rgb("E0F0FF"))
    rrect(c, -200, 520, W + 400, FLOOR - 520, 6); fill_out(c, rgb("D9875B"), 9)
    for k in range(5):
        for j in range(2):
            rrect(c, -40 + k * 260, 640 + j * 260, 160, 170, 8); fill_out(c, rgb("BFE3FF"), 7)
    ground(c, rgb("B8B8C4"))
    for k in range(4):
        c.new_path(); c.arc(140 + k * 260, FLOOR + 160, 70, 0, 2 * math.pi); c.set_source_rgba(1, 1, 1, 0.5); c.set_line_width(8); c.stroke()


def stand(c, x, t):
    rrect(c, x - 300, FLOOR - 430, 600, 430, 10); fill_out(c, rgb("8B5A3C"), 9)
    rrect(c, x - 320, FLOOR - 470, 640, 50, 8); fill_out(c, rgb("6B4226"), 8)
    for k in range(8):
        c.new_path(); c.move_to(x - 340 + k * 85, FLOOR - 980); c.line_to(x - 255 + k * 85, FLOOR - 980)
        c.line_to(x - 255 + k * 85, FLOOR - 880); c.arc(x - 297 + k * 85, FLOOR - 880, 42, 0, math.pi); c.close_path()
        fill_out(c, rgb("E9565F") if k % 2 == 0 else WHITE, 6)
    for sg in (-1, 1):
        rrect(c, x + sg * 300 - 14, FLOOR - 900, 28, 440, 6); fill_out(c, WOOD2, 6)
    rrect(c, x - 250, FLOOR - 330, 500, 150, 14); fill_out(c, rgb("FFF3B0"), 8)
    text_out(c, "SONNENBRILLEN", x, FLOOR - 270, 52, OUT, sw=1)
    text_out(c, "nur 10 €!", x, FLOOR - 205, 52, RED, sw=1)
    for k in range(4):
        sx = x - 210 + k * 140
        for ex in (-28, 28):
            rrect(c, sx + ex - 24, FLOOR - 445, 48, 30, 10); c.set_source_rgb(0.05, 0.05, 0.08); c.fill()
        line(c, [(sx - 6, FLOOR - 435), (sx + 6, FLOOR - 435)], 6, (0.05, 0.05, 0.08))


# ------------------------------------------------------------------ Winterstadt + Park
HOUSES = [(-150, 480, rgb("C0504D")), (150, 620, rgb("4A6FA5")), (420, 430, rgb("6D597A")), (690, 560, rgb("3E7C59")),
          (960, 470, rgb("B5651D")), (1220, 600, rgb("4A6FA5"))]


def winter_city(c, t, power=1.0, dark=0.0):
    top = lerp_c(rgb("1B2550"), rgb("05060F"), dark); bot = lerp_c(rgb("4A5A9A"), rgb("0B0E1F"), dark)
    sky(c, top, bot)
    r = random.Random(6)
    for k in range(40):
        star(c, r.uniform(-300, 1380), r.uniform(-300, 900), r.uniform(5, 10), 0, WHITE, 0.4 + 0.4 * dark)
    c.new_path(); c.arc(860, 300, 70, 0, 2 * math.pi); c.set_source_rgba(1, 0.97, 0.8, 0.9 - 0.3 * dark); c.fill()
    for hx, hh, col in HOUSES:
        top_y = FLOOR - hh
        rrect(c, hx - 130, top_y, 260, hh, 4); fill_out(c, lerp_c(col, rgb("0F1224"), 0.35 + 0.5 * dark), 7)
        c.new_path(); c.move_to(hx - 150, top_y + 10); c.line_to(hx, top_y - 110); c.line_to(hx + 150, top_y + 10); c.close_path()
        fill_out(c, WHITE, 7)
        for wy in range(int(top_y + 50), FLOOR - 120, 120):
            for wx in (-70, 30):
                rrect(c, hx + wx, wy, 50, 60, 6)
                lit = power * (0.75 + 0.25 * ((hx + wy + wx) % 3 == 0))
                fill_out(c, lerp_c(rgb("1A1E33"), rgb("FFD86B"), lit), 5)
    # Straßenlaternen
    for lx in (60, 1020):
        line(c, [(lx, FLOOR), (lx, 820)], 14, rgb("2E3346"))
        c.new_path(); c.arc(lx, 800, 34, 0, 2 * math.pi); fill_out(c, lerp_c(rgb("3A3F55"), rgb("FFF2B3"), power), 6)
        if power > 0.05:
            g = cairo.RadialGradient(lx, 800, 20, lx, 800, 320)
            g.add_color_stop_rgba(0, 1, 0.92, 0.6, 0.5 * power); g.add_color_stop_rgba(1, 1, 0.92, 0.6, 0)
            c.set_source(g); c.arc(lx, 800, 320, 0, 2 * math.pi); c.fill()
    ground(c, lerp_c(rgb("E8EEF8"), rgb("3A4058"), dark * 0.8))


def night_park(c, t, lit=0.0):
    sky(c, rgb("060814"), rgb("101528"))
    r = random.Random(9)
    for k in range(30):
        star(c, r.uniform(-300, 1380), r.uniform(-300, 900), r.uniform(4, 8), 0, WHITE, 0.5)
    for tx, ts in ((80, 1.2), (980, 1.0), (520, 0.8)):
        line(c, [(tx, FLOOR), (tx, FLOOR - 420 * ts)], 40 * ts, rgb("0B0D18"))
        for dx, dy, rr in ((0, -520, 170), (-110, -430, 120), (110, -430, 120)):
            c.new_path(); c.arc(tx + dx * ts, FLOOR + dy * ts, rr * ts, 0, 2 * math.pi); c.set_source_rgb(*rgb("0E1220")); c.fill()
    ground(c, rgb("141A26"))
    if lit > 0:
        c.set_source_rgba(1, 0.4, 0.4, 0.12 * lit); c.paint()


def slide(c, x, s=1.0, col=None):
    col = col or rgb("C9A227")
    c.save(); c.translate(x, FLOOR); c.scale(s, s)
    for sg in (-1, 1):
        line(c, [(sg * 40 - 120, 0), (sg * 40 - 120, -520)], 14, rgb("6A6F80"))
    for k in range(6):
        line(c, [(-160, -80 - k * 80), (-80, -80 - k * 80)], 10, rgb("6A6F80"))
    rrect(c, -180, -540, 140, 30, 8); fill_out(c, rgb("6A6F80"), 6)
    c.new_path(); c.move_to(-60, -530); c.curve_to(80, -400, 160, -60, 320, -20); c.line_to(320, 20); c.curve_to(140, -20, 50, -380, -80, -500); c.close_path()
    fill_out(c, col, 7)
    c.restore()


def meter(c, x, y, lvl, k=1.0, t=0.0):
    if k <= 0.01:
        return
    c.save(); c.translate(x, y); c.scale(k, k)
    rrect(c, -60, -320, 120, 400, 30); fill_out(c, rgb("2B2B3D"), 8)
    n = 5
    for j in range(n):
        on = lvl > j + 0.5
        rrect(c, -40, 40 - (j + 1) * 70, 80, 56, 12)
        fill_out(c, lerp_c(rgb("FFB3B3"), NRED, j / 4) if on else rgb("44445A"), 5)
    text_out(c, "LÜGEN", 0, 135, 40, WHITE, sw=6)
    c.restore()


def wings(c, x, y, s, t):
    for sg in (-1, 1):
        c.save(); c.translate(x + sg * 60 * s, y); c.rotate(sg * (0.3 + 0.3 * math.sin(t * 12))); c.scale(sg, 1)
        c.new_path(); c.move_to(0, 0); c.curve_to(120 * s, -160 * s, 260 * s, -100 * s, 280 * s, -20 * s); c.curve_to(200 * s, 20 * s, 120 * s, 40 * s, 0, 30 * s)
        c.close_path(); fill_out(c, WHITE, 6); c.restore()


# ------------------------------------------------------------------ captions
CAPTIONS_RAW = [
    "Was wäre, wenn deine *Nase* *leuchtet,* sobald du *lügst?*",
    "Zahnbürste *trocken* – *„Schon* *geputzt!“*",
    "*ZACK!* Nase *knallrot* wie eine *Ampel!*",
    "*„Verbrannt?* *Super!“* – *Bling!*",
    "*„Ich* *war's* *nicht!“* – die Nase blinkt wie ein *Blaulicht!*",
    "Alle rufen nur noch: *„Leuchtnase!“*",
    "Kevin: *Sonnenbrillen* für *10* *Euro!*",
    "Bob *versteckt* sich mit *Pflaster* auf der Nase.",
    "Doch dann, an einem Winterabend: *STROMAUSFALL!*",
    "*Stockdunkel* – *Mia* hat sich *verlaufen!*",
    "*„Ich* *bin* *der* *größte* *Held* *der* *Welt!“* – eine *Riesenlüge!*",
    "Die Nase leuchtet heller als ein *Leuchtturm!*",
    "*„Ich* *kann* *fliegen!“* *„Ich* *bin* *Millionär!“*",
    "Er findet *Mia* unter der *Rutsche* und bringt sie *heim.*",
    "Die Stadt *jubelt* – und diesmal bleibt die Nase *dunkel.*",
    "Lena sagt: *„Ich* *mag* *dich* *überhaupt* *nicht.“*",
    "Und plötzlich… leuchtet *IHRE* *Nase* *knallrot!*",
]
CAPTIONS = [(ST[i], ST[i + 1], txt) for i, txt in enumerate(CAPTIONS_RAW)]
IMPACTS = []
LAB = []


# ------------------------------------------------------------------ scenes
def S0(t, u, d):
    """Hook: Dunkelheit, Bobs Nase blitzt auf."""
    w, ui = [], []
    on = V(0, 2.56)
    w.append(lambda c: (c.new_path(), c.rectangle(-700, -700, W + 1400, H + 1400), c.set_source_rgb(*rgb("0B0B18")), c.fill()))
    gl = eback(prog(u, on, on + 0.35)) * (0.85 + 0.15 * math.sin(t * 10))
    p = bob(x=540, s=0.85, look=(0, -0.2), mouth="o" if u > on else "smile", ma=1.3, es=1.0 + 0.6 * prog(u, on, on + 0.3), brow=0.8 if u > on else None,
            arm_l=-0.4 - 2.0 * eo(prog(u, on, on + 0.4)), arm_r=0.4 + 2.0 * eo(prog(u, on, on + 0.4)))
    w.append(lambda c: (c.push_group(), draw_bob(c, p), c.pop_group_to_source(), c.paint_with_alpha(lerp(0.35, 1.0, prog(u, on - 0.2, on + 0.2)))))
    w.append(lambda c: nose(c, p, gl, t))
    ui.append(lambda c: red_room(c, gl * 0.8))
    if u > V(0, 3.64):
        ui.append(lambda c: say(c, 760, 760, ["Ich lüge", "nie!"], pop_in(u, V(0, 3.64)) * 1.1, tail=(-0.4, 1), size=60))
    LAB.append(lambda c: wobble_text(c, "LÜGEN-NASE?!", 540, 1730, 120 * eback(prog(u, on, on + 0.3)), NRED, t, sw=16) if u > on else
               text_out(c, "PSST…", 540, 1730, 100 * pop_in(u, 0.05), WHITE, sw=14))
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[0] + on, 0.2, (1, 0.5, 0.5))],
                cam=dict(z=lerp(1.3, 1.05, eo(prog(u, 0, d))), fx=540, fy=lerp(1000, 1080, prog(u, 0, d))))


def S1(t, u, d):
    """Bad: trockene Zahnbürste, 'Schon geputzt, Mama!'"""
    w, ui = [], []
    zb = V(1, 6.02); sg = V(1, 8.12)
    w.append(lambda c: bath_bg(c, t))
    # Spiegelbild
    pr = bob(x=430, y=1180, s=0.38, look=(0.2, 0), mouth="smile", ma=0.8)
    w.append(lambda c: (c.save(), c.new_path(), c.translate(430, 820), c.scale(1, 1.25), c.arc(0, 0, 165, 0, 2 * math.pi), c.restore(), c.clip(),
                        draw_bob(c, pr), nose(c, pr, 0, t), c.reset_clip()))
    bx = lerp(-150, 380, eo(prog(u, 0, 1.0)))
    p = bob(x=bx, s=0.66, look=(1, 0) if u < sg else (1, -0.2), mouth="grin" if u > sg else "smile", ma=1.0, arm_r=1.6 if zb < u < sg else 0.3, arm_l=-0.2,
            brow=-0.2 if u > sg else None)
    if u < 1.0:
        walk(p, u, 12, 0.35)
    w.append(BN(p, 0, t))
    hx, hy = head_pos(p)
    tbx = lerp(590, hx + 170, eo(prog(u, zb - 0.3, zb + 0.2))); tby = lerp(1030, hy + 120, eo(prog(u, zb - 0.3, zb + 0.2)))
    ui.append(lambda c: toothbrush(c, tbx, tby, -0.3 + 0.2 * math.sin(t * 6) * (zb < u < sg), dry=1.0 if u > zb else 0, t=t))
    if u > zb:
        ui.append(lambda c: text_out(c, "TROCKEN!", tbx + 40, tby - 230, 50 * pop_in(u, zb + 0.3), rgb("C8A26B"), sw=8))
    pm = mama(x=990, s=0.6, mirror=True, look=(-1, 0), mouth="smile", ma=0.7, arm_r=1.4 * eo(prog(u, sg - 0.5, sg)), brow=-0.2)
    w.append(M(pm))
    if u > sg:
        ui.append(lambda c: say(c, 470, 900, ["Schon geputzt,", "Mama!"], pop_in(u, sg) * 1.1, tail=(-0.2, 1), size=58))
    LAB.append(lambda c: text_out(c, "07:00 UHR", 540, 1730, 100 * pop_in(u, 0.05), WHITE, sw=14) if u < sg else
               wobble_text(c, "LÜGE NR. 1", 540, 1730, 130 * eback(prog(u, sg, sg + 0.25)), NRED, t, sw=16))
    return dict(world=w, ui=ui, cam=dict(z=1.0 + 0.1 * eio(prog(u, zb, d)), fx=lerp(540, 480, prog(u, zb, d)), fy=1080))


def S2(t, u, d):
    """Zack – Nase rot wie eine Ampel."""
    w, ui = [], []
    zk = V(2, 9.64); kr = V(2, 11.32); am = V(2, 12.76)
    w.append(lambda c: bath_bg(c, t))
    gl = eback(prog(u, zk, zk + 0.3)) * (0.9 + 0.1 * math.sin(t * 12))
    p = bob(x=400, s=0.66, look=(0, -0.6), mouth="o", ma=1.4, es=1.6, brow=0.9, arm_l=-2.4, arm_r=2.4, sy=1 + 0.04 * math.sin(t * 30) * (u > zk))
    w.append(BN(p, gl, t))
    pm = mama(x=960, s=0.6, mirror=True, look=(-1, 0), mouth="frown" if u > kr else "smile", ma=0.8, es=1.3 if u > zk else 1.0, brow=-0.7 if u > kr else None,
              arm_r=0.8, arm_l=-0.8)
    w.append(M(pm))
    if u > am - 0.4:
        ui.append(lambda c: ampel(c, 780, 1350 + 400 * (1 - eback(prog(u, am - 0.4, am))), 0.75, on=1))
    ui.append(lambda c: red_room(c, gl))
    if u > zk:
        ui.append(lambda c: wobble_text(c, "ZACK!", 330, 900, 120 * pop_in(u, zk), YEL, t, sw=14))
    if u > kr + 0.6:
        ui.append(lambda c: say(c, 860, 820, ["Aha!", "So so…"], pop_in(u, kr + 0.6) * 1.0, tail=(0.3, 1), size=56))
    LAB.append(lambda c: wobble_text(c, "KNALLROT!", 540, 1730, 150 * eback(prog(u, zk, zk + 0.25)), NRED, t, sw=18) if u > zk else None)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[2] + zk, 0.25, (1, 0.4, 0.4))],
                cam=dict(z=lerp(1.0, 1.3, eo(prog(u, zk, zk + 0.4))) - 0.2 * eio(prog(u, am - 0.5, am + 0.3)), fx=lerp(540, 420, eo(prog(u, zk, zk + 0.4))),
                         fy=lerp(1080, 1000, eo(prog(u, zk, zk + 0.4))), rot=0.03 * math.sin(u * 35) * (zk < u < zk + 0.5)))


def S3(t, u, d):
    """Pizzeria: verbrannte Pizza ist 'super' – Bling!"""
    w, ui = [], []
    hm = V(3, 16.44); sp = V(3, 18.56); bl = V(3, 19.3)
    w.append(lambda c: pizzeria_bg(c, t))
    w.append(lambda c: check_table(c, 560, 560))
    w.append(lambda c: pizza(c, 520, FLOOR - 340, 0.85, 1.0, t, 1.0))
    happy = u > hm
    w.append(lambda c: chef(c, 930, t, "grin" if happy else "smile", look=(-1, 0.2), arm=1.4 if u < hm else 0.3, es=1.0))
    gl = eback(prog(u, bl, bl + 0.25)) * (0.85 + 0.15 * math.sin(t * 12))
    p = bob(x=260, y=FLOOR, s=0.6, look=(0.6, 0.3), mouth="wavy" if u < hm else "grin", ma=0.8, es=1.0, arm_r=1.0 + 0.3 * math.sin(t * 8) * (hm < u < bl),
            arm_l=-0.3, sweat=1)
    w.append(BN(p, gl, t))
    if u > hm:
        ui.append(lambda c: say(c, 330, 800, ["Mmh, die Pizza", "ist SUPER!"], pop_in(u, hm) * 1.05, tail=(-0.3, 1), size=56))
    if u > sp:
        ui.append(lambda c: text_out(c, "*hust*", 520, 1000, 52 * pop_in(u, sp), GREY, sw=8))
    if u > bl:
        ui.append(lambda c: [sparkle(c, 260 + 160 * math.cos(t * 4 + k * 2.1), 1130 + 160 * math.sin(t * 4 + k * 2.1), 26) for k in range(3)])
    LAB.append(lambda c: wobble_text(c, "BLING!", 540, 1730, 160 * eback(prog(u, bl, bl + 0.25)), NRED, t, sw=18) if u > bl else
               text_out(c, "PIZZERIA", 540, 1730, 110 * pop_in(u, 0.05), YEL, sw=14))
    return dict(world=w, ui=ui, post=[lambda c: red_room(c, gl * 0.6), lambda c: flash(c, t, ST[3] + bl, 0.2, (1, 0.5, 0.5))],
                cam=dict(z=lerp(1.0, 1.25, eio(prog(u, bl - 0.3, bl + 0.3))), fx=lerp(560, 320, eio(prog(u, bl - 0.3, bl + 0.3))), fy=lerp(1080, 1080, 0)))


def S4(t, u, d):
    """Fußball: Fenster kaputt – 'Ich war's nicht!' – Blaulicht-Nase."""
    w, ui = [], []
    hit = 0.9; sw_ = V(4, 21.36); dn = V(4, 23.76); bl = V(4, 25.06)
    broken = 1.0 if u > hit else 0.0
    w.append(lambda c: yard_bg(c, t, broken))
    q = prog(u, 0.0, hit)
    bx = lerp(260, 820, q); by = lerp(FLOOR - 60, 870, q) - 380 * math.sin(q * math.pi)
    if u < hit:
        ui.append(lambda c: football(c, bx, by, 46, t * 12))
    else:
        ui.append(lambda c: football(c, 760 - 120 * prog(u, hit, hit + 0.8), 870 + (FLOOR - 920) * eo(prog(u, hit, hit + 0.6)), 46, t * 4))
    ui.append(lambda c: shards(c, t, ST[4] + hit, 820, 870))
    # Nachbar
    nb_in = eo(prog(u, hit + 0.6, hit + 1.3))
    pn = bob(x=lerp(1300, 980, nb_in), s=0.58, body=TOM, mirror=True, look=(-1, 0), mouth="frown", ma=1.2, es=1.1, brow=-0.9, arm_r=-2.4 + 0.6 * math.sin(t * 12),
             arm_l=-0.6, rage=0.6)
    w.append(X(pn))
    shake = math.sin(t * 16) * (sw_ < u < dn)
    blink = (int((u - dn) * 6) % 2) if u > dn else -1
    col = NRED if blink != 1 else NBLUE
    gl = (0.95 if u > dn else 0.0)
    p = bob(x=300, s=0.62, look=(0.8 * shake, 0), mouth="smile" if u < hit else ("wavy" if u < dn else "o"), ma=1.2, es=1.6 if hit < u < hit + 1 or u > dn else 1.0,
            arm_l=-0.4 if u > hit else -1.0, arm_r=0.4 if u > hit else 0.9, head_rot=0.2 * shake, brow=0.7 if u > dn else None)
    w.append(BN(p, gl, t, col=col))
    if u > hit:
        ui.append(lambda c: wobble_text(c, "KLIRR!", 880, 1070, 110 * pop_in(u, hit), WHITE, t, sw=14))
    if u > sw_:
        ui.append(lambda c: say(c, 320, 800, ["Ich war's", "nicht!"], pop_in(u, sw_) * 1.05, tail=(-0.2, 1), size=58))
    if u > dn:
        ui.append(lambda c: (c.set_source_rgba(*col, 0.2), c.paint()))
    LAB.append(lambda c: wobble_text(c, "TATÜTATA!", 540, 1730, 140 * eback(prog(u, dn, dn + 0.25)), BLUE if blink == 1 else NRED, t, sw=18) if u > dn else
               wobble_text(c, "TOOOR?!", 540, 1730, 140 * eback(prog(u, 0.05, 0.3)), YEL, t, sw=16))
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[4] + hit, 0.15)],
                cam=dict(z=1.0 + 0.15 * eio(prog(u, dn - 0.3, dn + 0.4)), fx=lerp(560, 360, eio(prog(u, dn - 0.3, dn + 0.4))), fy=1080,
                         rot=0.02 * math.sin(u * 30) * (hit < u < hit + 0.5)))


def S5(t, u, d):
    """Schulhof: alle lachen – 'Leuchtnase!'"""
    w, ui = [], []
    la = V(5, 26.28); ln = V(5, 28.64)
    w.append(lambda c: schoolyard_bg(c, t))
    p = bob(x=540, s=0.6, look=(0, 0.4), mouth="frown", ma=1.0, es=1.1, brow=-0.7, tears=clamp(prog(u, ln, ln + 0.5)), tt=t, arm_l=-0.1, arm_r=0.1)
    w.append(BN(p, 0.7 + 0.15 * math.sin(t * 6), t, rays=False))
    for k, (x, col, mir) in enumerate(((130, ALI, False), (300, TOM, False), (790, KEV, True), (960, BLUE, True))):
        jy = -abs(math.sin(t * 10 + k)) * 40 * (u > la)
        pp = bob(x=x, y=FLOOR + 30 + jy, s=0.45, body=col, mirror=mir, look=(-1 if mir else 1, 0), mouth="grin", ma=1.2, happy=u > la,
                 arm_l=-2.2 if not mir else -0.4, arm_r=0.4 if not mir else 2.2, cap=col == KEV, euro=col == KEV)
        w.append(X(pp))
    if u > la:
        ui.append(lambda c: [wobble_text(c, "HAHA!", 200 + k * 680, 860 + 40 * k, 70 * pop_in(u, la + k * 0.15), YEL, t + k, sw=10) for k in range(2)])
    if u > ln:
        ui.append(lambda c: say(c, 540, 820, "LEUCHTNASE!", pop_in(u, ln) * 1.0, tail=(0, 1), size=74, col=rgb("FFD1D1")))
    LAB.append(lambda c: wobble_text(c, "AUSGELACHT…", 540, 1730, 120 * eback(prog(u, la, la + 0.25)), TEAR, t, sw=16) if u > la else None)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0, 0, 0.1), 0.4 * prog(u, ln, d))],
                cam=dict(z=lerp(1.05, 1.15, eio(prog(u, 0, d))), fx=540, fy=1100))


def S6(t, u, d):
    """Kevins Sonnenbrillen-Stand."""
    w, ui = [], []
    sb = V(6, 30.92); eu = V(6, 33.12)
    w.append(lambda c: schoolyard_bg(c, t))
    w.append(lambda c: stand(c, 640, t))
    pk = kev(x=640, y=FLOOR - 330, s=0.5, look=(-0.6, 0), mouth="grin", ma=1.0, arm_l=-2.4 + 0.5 * math.sin(t * 8), arm_r=0.6)
    w.append(lambda c: (c.save(), c.rectangle(-700, -700, W + 1400, FLOOR - 330 + 700), c.clip(), draw_bob(c, pk), c.restore()))
    # Kunden mit Sonnenbrillen
    for k, (x, col) in enumerate(((150, ALI), (950, TOM))):
        sh = eo(prog(u, sb + 0.3 + k * 0.4, sb + 0.8 + k * 0.4))
        pp = bob(x=x, s=0.48, body=col, mirror=x > 540, look=(-1 if x > 540 else 1, 0), mouth="grin", ma=1.0, shades=sh)
        w.append(X(pp))
    p = bob(x=330, s=0.58, look=(1, 0), mouth="frown", ma=1.0, brow=-0.5, es=1.1)
    w.append(BN(p, 0.8 + 0.2 * math.sin(t * 8), t))
    if u > eu:
        ui.append(lambda c: [B.coin(c, 640 + 220 * math.cos(t * 3 + k * 2.1), 1080 + 80 * math.sin(t * 3 + k * 2.1), 30, t * 5 + k) for k in range(3)])
        ui.append(lambda c: say(c, 760, 880, ["Nur 10 Euro!", "Haha!"], pop_in(u, eu) * 1.05, tail=(0, 1), size=58))
    LAB.append(lambda c: wobble_text(c, "KA-CHING!", 540, 1730, 140 * eback(prog(u, eu, eu + 0.25)), GREEN, t, sw=16) if u > eu else
               wobble_text(c, "BLENDEND!", 540, 1730, 130 * eback(prog(u, sb, sb + 0.25)), YEL, t, sw=16) if u > sb else None)
    return dict(world=w, ui=ui, post=[lambda c: red_room(c, 0.3)], cam=dict(z=1.05, fx=560, fy=1060))


def S7(t, u, d):
    """Bob versteckt sich mit Pflaster."""
    w, ui = [], []
    pf = V(7, 36.36); nw = V(7, 38.1)
    w.append(lambda c: kidroom(c, t, 0.6))
    w.append(lambda c: kbed(c, 560, 0.0, t, 0.6))
    sob = 1 + 0.05 * math.sin(t * 14)
    p = bob(x=540, y=FLOOR - 230, s=0.5, look=(0.3, 0.4), mouth="frown", ma=1.0, es=1.0, brow=-0.8, tears=1.0 if u > nw else 0.0, tt=t, sy=sob,
            arm_l=-0.2, arm_r=1.8 if pf - 0.5 < u < pf + 0.3 else 0.2)
    pl = u > pf
    w.append(BN(p, 0.0 if pl else 0.6, t, plaster=pl, rays=False))
    w.append(lambda c: kblanket(c, 560, 0.0, t))
    if pl:
        ui.append(lambda c: text_out(c, "KLEB!", 760, 880, 70 * pop_in(u, pf), rgb("F2D2A2"), sw=10))
    if u > nw:
        ui.append(lambda c: say(c, 360, 800, ["Nie wieder", "raus…"], pop_in(u, nw) * 1.0, tail=(0.2, 1), size=56))
    LAB.append(lambda c: wobble_text(c, "VERSTECKT…", 540, 1730, 120 * eback(prog(u, 0.05, 0.3)), TEAR, t, sw=16))
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0, 0, 0.15), 0.6)],
                cam=dict(z=lerp(1.0, 1.2, eio(prog(u, 0, d))), fx=550, fy=1120))


def S8(t, u, d):
    """Winterabend – Stromausfall."""
    w, ui = [], []
    sa = V(8, 41.56)
    pw = 1.0 if u < sa else (0.0 if u > sa + 0.5 else (1.0 if int((u - sa) * 14) % 2 else 0.0))
    dk = clamp(prog(u, sa, sa + 0.6))
    w.append(lambda c: winter_city(c, t, pw, dk))
    ui.append(lambda c: snow(c, t, 1.0, 60))
    if u > sa:
        ui.append(lambda c: wobble_text(c, "KLICK!", 540, 820, 120 * pop_in(u, sa), WHITE, t, sw=14))
    LAB.append(lambda c: text_out(c, "WINTERABEND", 540, 1730, 100 * pop_in(u, 0.05), rgb("BFE3FF"), sw=14) if u < sa else
               wobble_text(c, "STROMAUSFALL!", 540, 1730, 130 * eback(prog(u, sa, sa + 0.25)), YEL, t, sw=16))
    return dict(world=w, ui=ui, post=[lambda c: (c.set_source_rgba(0, 0, 0.02, 0.5 * dk), c.paint())],
                cam=dict(z=lerp(1.15, 1.0, eo(prog(u, 0, d))), fx=540, fy=lerp(900, 1050, eo(prog(u, 0, d)))))


def S9(t, u, d):
    """Dunkler Park – Mia verlaufen."""
    w, ui = [], []
    mi = V(9, 46.0)
    w.append(lambda c: night_park(c, t))
    w.append(lambda c: slide(c, 680, 0.9))
    ui.append(lambda c: snow(c, t, 0.5, 40))
    trem = 6 * math.sin(t * 40)
    pm = mia(x=820 + trem, s=0.36, look=(-0.3, -0.2), mouth="cry", ma=0.9, tears=1.0, tt=t, es=1.2, arm_l=-0.8, arm_r=0.8)
    w.append(lambda c: (c.push_group(), draw_bob(c, pm), c.pop_group_to_source(), c.paint_with_alpha(0.75)))
    # Augenpaare im Dunkeln
    for k in range(3):
        bl = 1.0 if (t * 0.8 + k * 0.37) % 1 > 0.1 else 0.1
        ui.append((lambda k_, bl_: (lambda c: [(c.save(), c.translate(140 + k_ * 300 + sx, 820 + (k_ % 2) * 120), c.scale(1, bl_),
                                                c.new_path(), c.arc(0, 0, 14, 0, 2 * math.pi), c.set_source_rgba(1, 0.95, 0.5, 0.7), c.fill(), c.restore())
                                               for sx in (-24, 24)]))(k, bl))
    if u > mi:
        ui.append(lambda c: say(c, 760, 960, ["Mama?", "Wo bist du?"], pop_in(u, mi) * 1.0, tail=(0.2, 1), size=54, col=rgb("BFD7FF")))
    LAB.append(lambda c: wobble_text(c, "STOCKDUNKEL!", 540, 1730, 120 * eback(prog(u, 0.05, 0.3)), GREY, t, sw=16) if u < mi else
               wobble_text(c, "MIA IST WEG!", 540, 1730, 130 * eback(prog(u, mi, mi + 0.25)), BLUE, t, sw=16))
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0, 0, 0.03), 0.8)],
                cam=dict(z=lerp(1.0, 1.25, eio(prog(u, mi - 0.5, d))), fx=lerp(540, 780, eio(prog(u, mi - 0.5, d))), fy=lerp(1080, 1180, eio(prog(u, mi - 0.5, d)))))


def S10(t, u, d):
    """Bob hat eine Idee – Riesenlüge."""
    w, ui = [], []
    idee = V(10, 48.6); ib = V(10, 49.26); rl = V(10, 52.0)
    w.append(lambda c: winter_city(c, t, 0.0, 1.0))
    ui.append(lambda c: snow(c, t, 0.6, 40))
    gl = eback(prog(u, rl, rl + 0.3))
    p = bob(x=540, s=0.68, look=(0, -0.3), mouth="grin" if u > idee else "line", ma=1.0, es=1.2 if u > idee else 1.0, brow=0.5 if u > idee else -0.4,
            arm_l=-2.6 if u > ib else -0.3, arm_r=0.3 if u < ib else 1.2, blush=0.3)
    w.append(BN(p, gl, t, plaster=u < idee))
    if u > idee:
        ui.append(lambda c: (lambda q: (c.new_path(), c.arc(780, 760, 70 * q, 0, 2 * math.pi), fill_out(c, YEL, 7),
                                        rrect(c, 760, 820, 40, 50 * q, 8), fill_out(c, GREY, 5)) if q > 0.01 else None)(pop_in(u, idee) * (u < ib + 0.2)))
    if u > idee - 0.2:
        ui.append(lambda c: text_out(c, "RATSCH!", 360, 820, 60 * pop_in(u, idee - 0.2) * (u < ib), rgb("F2D2A2"), sw=8))
    if u > ib:
        ui.append(lambda c: say(c, 540, 780, ["Ich bin der größte", "Held der Welt!"], pop_in(u, ib) * 1.0, tail=(0, 1), size=58))
    LAB.append(lambda c: wobble_text(c, "RIESENLÜGE!", 540, 1730, 140 * eback(prog(u, rl, rl + 0.25)), NRED, t, sw=18) if u > rl else
               (wobble_text(c, "IDEE!", 540, 1730, 140 * eback(prog(u, idee, idee + 0.25)), YEL, t, sw=16) if u > idee else None))
    return dict(world=w, ui=ui, post=[lambda c: (c.set_source_rgba(0, 0, 0.02, 0.35 * (1 - gl)), c.paint()), lambda c: red_room(c, gl * 0.7),
                                      lambda c: flash(c, t, ST[10] + rl, 0.25, (1, 0.5, 0.5))],
                cam=dict(z=lerp(1.0, 1.15, eio(prog(u, 0, ib))), fx=540, fy=lerp(1080, 1000, eio(prog(u, 0, ib)))))


def S11(t, u, d):
    """Leuchtturm-Strahl über der dunklen Stadt."""
    w, ui = [], []
    lt = V(11, 55.02)
    w.append(lambda c: winter_city(c, t, 0.0, 1.0))
    p = bob(x=540, y=FLOOR, s=0.6, look=(0, -0.2), mouth="grin", ma=1.2, es=1.2, arm_l=-2.5, arm_r=2.5, happy=False)
    hx, hy = head_pos(p)
    ang = -math.pi / 2 + 1.1 * math.sin(t * 2.0)
    L = lerp(300, 1600, eo(prog(u, 0.0, lt)))
    w.append(lambda c: beam(c, hx, hy + 26 * 0.6, ang, L, lerp(150, 700, eo(prog(u, 0, lt))), 1.0, (1, 0.6, 0.55)))
    w.append(lambda c: beam(c, hx, hy + 26 * 0.6, ang + math.pi, L * 0.5, 300, 0.4, (1, 0.6, 0.55)))
    w.append(BN(p, 1.0, t))
    ui.append(lambda c: snow(c, t, 0.7, 50))
    if u > lt:
        ui.append(lambda c: (c.save(), c.translate(920, FLOOR), c.scale(0.5 * pop_in(u, lt), 0.5 * pop_in(u, lt)),
                             rrect(c, -60, -500, 120, 500, 10), fill_out(c, WHITE, 8),
                             [(c.rectangle(-60, -500 + k * 125, 120, 60), c.set_source_rgb(*NRED), c.fill()) for k in range(4)],
                             rrect(c, -80, -600, 160, 100, 20), fill_out(c, YEL, 8), c.restore()))
        ui.append(lambda c: text_out(c, "zu schwach!", 920, FLOOR - 340, 44 * pop_in(u, lt + 0.3), WHITE, sw=8))
    LAB.append(lambda c: wobble_text(c, "LEUCHTTURM-MODUS!", 540, 1730, 80 * eback(prog(u, 0.05, 0.3)), YEL, t, sw=16))
    return dict(world=w, ui=ui, cam=dict(z=lerp(1.2, 0.95, eo(prog(u, 0, d))), fx=540, fy=lerp(1000, 960, prog(u, 0, d))))


def S12(t, u, d):
    """Mehr Lügen – Strahl wächst: fliegen, Millionär."""
    w, ui = [], []
    fl = V(12, 58.54); mi = V(12, 59.58)
    lvl = 2 + (1 if u > fl else 0) + (1 if u > mi else 0) + (1 if u > mi + 0.8 else 0)
    w.append(lambda c: winter_city(c, t, 0.0, 1.0))
    p = bob(x=480, y=FLOOR - (abs(math.sin(t * 6)) * 60 if u > fl else 0), s=0.6, look=(0.3, -0.3), mouth="grin", ma=1.3, arm_l=-2.6, arm_r=2.6 if u < mi else 1.0)
    hx, hy = head_pos(p)
    ang = -math.pi / 2 + 1.0 * math.sin(t * 2.5)
    w.append(lambda c: beam(c, hx, hy + 16, ang, 1800, 220 + 130 * lvl, 1.0, (1, 0.6, 0.55)))
    w.append(BN(p, 1.0, t))
    if u > fl:
        ui.append(lambda c: wings(c, hx, hy + 260 * 0.6, 0.6, t))
        ui.append(lambda c: say(c, 330, 820, "Ich kann fliegen!", pop_in(u, fl) * 0.95, tail=(0, 1), size=56))
    if u > mi:
        ui.append(lambda c: say(c, 640, 930, "Ich bin Millionär!", pop_in(u, mi) * 0.95, tail=(-0.3, 1), size=56))
        ui.append(lambda c: [B.coin(c, 480 + 300 * math.cos(t * 3 + k * 1.6), 1150 + 120 * math.sin(t * 3 + k * 1.6), 32, t * 6 + k) for k in range(4)])
    ui.append(lambda c: snow(c, t, 0.6, 40))
    post = [lambda c: meter(c, 960, 1250, lvl, pop_in(u, 0.1), t), lambda c: red_room(c, 0.15 * lvl)]
    LAB.append(lambda c: wobble_text(c, f"LÜGE NR. {lvl + 1}!", 540, 1730, 130 * eback(prog(u, max(fl if u > fl else 0.05, mi if u > mi else 0), max(fl if u > fl else 0.05, mi if u > mi else 0) + 0.25)), NRED, t, sw=16))
    return dict(world=w, ui=ui, post=post, cam=dict(z=1.0 + 0.04 * lvl, fx=520, fy=1050, rot=0.015 * math.sin(u * 30) * ((fl < u < fl + 0.3) or (mi < u < mi + 0.3))))


def S13(t, u, d):
    """Strahl findet Mia unter der Rutsche, Bob bringt sie heim."""
    w, ui = [], []
    fm = V(13, 61.18); br = V(13, 63.06)
    w.append(lambda c: night_park(c, t, 1.0))
    w.append(lambda c: slide(c, 620, 0.9))
    walkk = prog(u, br, d)
    bx = lerp(200, 440, eo(prog(u, 0, fm))) + 900 * walkk
    p = bob(x=bx, s=0.58, look=(1, 0.2) if u < br else (1, 0), mouth="o" if fm < u < br else "smile", ma=1.0, arm_r=1.3 if u > br else 0.4, arm_l=-0.3)
    if u < fm or u > br:
        walk(p, u, 12, 0.35)
    hx, hy = head_pos(p)
    w.append(lambda c: beam(c, hx, hy + 16, lerp(0.15, 0.45, prog(u, 0, fm)) if u < br else 0.1, 900, 380, 1.0, (1, 0.65, 0.6)))
    w.append(BN(p, 0.9, t))
    found = u > fm
    mx = 760 + 900 * walkk - (0 if u < br else 120 * prog(u, br, br + 0.5))
    pm = mia(x=mx, s=0.36, mirror=True, look=(-1, 0), mouth="cry" if not found else ("smile" if u > br else "o"), ma=0.9, tears=1.0 if not found else 0.3, tt=t,
             es=1.3, arm_r=1.4 if u > br else 0.8, arm_l=-0.8, happy=u > br + 0.4)
    if u > br:
        walk(pm, u, 14, 0.3)
    trem = 0 if u > br else 5 * math.sin(t * 40)
    pm["x"] += trem
    w.append(X(pm))
    if found:
        ui.append(lambda c: wobble_text(c, "DA!", 760, 880, 110 * pop_in(u, fm), YEL, t, sw=14) if u < br else None)
    if u > br:
        ui.append(lambda c: hearts_burst(c, t, ST[13] + br, (bx + mx) / 2, 950, 8))
    LAB.append(lambda c: wobble_text(c, "GEFUNDEN!", 540, 1730, 140 * eback(prog(u, fm, fm + 0.25)), GREEN, t, sw=16) if fm < u < br else
               (wobble_text(c, "AB NACH HAUSE!", 540, 1730, 110 * eback(prog(u, br, br + 0.25)), YEL, t, sw=16) if u > br else
                text_out(c, "SUCHE…", 540, 1730, 100 * pop_in(u, 0.05), WHITE, sw=14)))
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0, 0, 0.03), 0.6)],
                cam=dict(z=1.05, fx=lerp(540, 560 + 900 * walkk * 0.9, 1.0) if u > br else lerp(480, 620, eio(prog(u, 0, fm))), fy=1100))


def S14(t, u, d):
    """Die Stadt jubelt – Nase bleibt dunkel."""
    w, ui = [], []
    jb = V(14, 65.72); he = V(14, 67.58); nd = V(14, 69.36)
    w.append(lambda c: winter_city(c, t, clamp(prog(u, 0.0, 0.5)), 0.0))
    gl = 1.0 - eo(prog(u, nd - 0.2, nd + 0.4))
    jump = abs(math.sin(t * 8)) * 70 * (u > jb)
    for k, (x, col) in enumerate(((120, ALI), (300, TOM), (790, BLUE), (960, rgb("43AA8B")))):
        jy = -abs(math.sin(t * 9 + k)) * 60 * (u > jb)
        w.append((lambda x_, col_, jy_: (lambda c: draw_bob(c, bob(x=x_, y=FLOOR + 40 + jy_, s=0.42, body=col_, mirror=x_ > 540, look=(-1 if x_ > 540 else 1, -0.3),
                                                                     mouth="grin", ma=1.2, happy=True, arm_l=-2.5, arm_r=2.5))))(x, col, jy))
    pm = mia(x=700, y=FLOOR - abs(math.sin(t * 8 + 1)) * 50, s=0.36, mirror=True, look=(-1, -0.2), mouth="grin", ma=1.0, happy=True, arm_l=-2.3, arm_r=2.3)
    w.append(X(pm))
    p = bob(x=500, y=FLOOR - jump, s=0.6, look=(0, -0.3), mouth="grin", ma=1.3, happy=u > he, arm_l=-2.7, arm_r=2.7, blush=0.5)
    w.append(BN(p, gl, t))
    ui.append(lambda c: confetti(c, t, ST[14] + jb))
    ui.append(lambda c: snow(c, t, 0.5, 30))
    if u > he:
        ui.append(lambda c: (lambda q: (c.save(), c.translate(500, 700), c.scale(q, q), c.new_path(), c.arc(0, 0, 80, 0, 2 * math.pi), fill_out(c, GREEN, 8),
                                        line(c, [(-35, 0), (-8, 28), (40, -30)], 18, WHITE), c.restore()) if q > 0.01 else None)(pop_in(u, nd)))
        ui.append(lambda c: wobble_text(c, "HELD!", 840, 760, 100 * pop_in(u, he), GOLD, t, sw=14))
    LAB.append(lambda c: wobble_text(c, "DIE WAHRHEIT!", 540, 1730, 130 * eback(prog(u, nd, nd + 0.25)), GREEN, t, sw=16) if u > nd else
               wobble_text(c, "HURRA!", 540, 1730, 150 * eback(prog(u, jb, jb + 0.25)), YEL, t, sw=18) if u > jb else
               text_out(c, "LICHT AN!", 540, 1730, 100 * pop_in(u, 0.05), YEL, sw=14))
    return dict(world=w, ui=ui, cam=dict(z=lerp(1.0, 1.15, eio(prog(u, nd - 0.6, nd + 0.4))), fx=lerp(540, 500, eio(prog(u, nd - 0.6, nd + 0.4))),
                                          fy=lerp(1080, 1000, eio(prog(u, nd - 0.6, nd + 0.4)))))


def S15(t, u, d):
    """Lena: 'Ich mag dich überhaupt nicht.'"""
    w, ui = [], []
    le = V(15, 70.88); im = V(15, 72.7)
    w.append(lambda c: winter_city(c, t, 1.0, 0.0))
    ui.append(lambda c: snow(c, t, 0.6, 35))
    lx = lerp(1250, 720, eo(prog(u, 0, le + 0.6)))
    pl = lena(x=lx, s=0.6, mirror=True, look=(-1, 0) if u < im else (0.6, -0.2), mouth="line" if u > im else "smile", ma=0.8, arm_l=-0.9, arm_r=0.9,
              brow=-0.4 if u > im else None, blush=0.6 if u > im else 0.2)
    if u < le + 0.6:
        walk(pl, u, 12, 0.35)
    w.append(LN(pl, 0.0, t))
    p = bob(x=360, s=0.6, look=(1, 0), mouth="smile" if u < im else "frown", ma=0.9, es=1.0 if u < im else 1.3, brow=-0.5 if u > im else None, blush=0.4)
    w.append(BN(p, 0.0, t))
    if u > V(15, 71.98):
        ui.append(lambda c: wobble_text(c, "PFF!", 780, 830, 80 * pop_in(u, V(15, 71.98)), WHITE, t, sw=10))
    if u > im:
        ui.append(lambda c: say(c, 680, 820, ["Ich mag dich", "überhaupt nicht."], pop_in(u, im) * 1.05, tail=(0.2, 1), size=56, col=rgb("FFF3B0")))
    LAB.append(lambda c: wobble_text(c, "AUTSCH…", 540, 1730, 130 * eback(prog(u, im, im + 0.25)), TEAR, t, sw=16) if u > im else
               text_out(c, "LENA", 540, 1730, 110 * pop_in(u, le), LENA, sw=14))
    return dict(world=w, ui=ui, cam=dict(z=lerp(1.0, 1.12, eio(prog(u, im - 0.3, d))), fx=lerp(540, 600, eio(prog(u, im - 0.3, d))), fy=1060))


def S16(t, u, d):
    """Twist: Lenas Nase leuchtet knallrot."""
    w, ui = [], []
    pl_ = V(16, 75.12); le = V(16, 75.98); kr = V(16, 77.44)
    w.append(lambda c: winter_city(c, t, 1.0, 0.3))
    gl = eback(prog(u, le, le + 0.35)) * (0.9 + 0.1 * math.sin(t * 10))
    pl = lena(x=700, s=0.62, mirror=True, look=(0, 0.3) if u > le else (0.6, -0.2), mouth="o" if u > le else "line", ma=1.2, es=1.5 if u > le else 1.0,
              arm_l=-2.2 if u > kr else -0.9, arm_r=2.2 if u > kr else 0.9, blush=1.0 if u > le else 0.6, brow=0.8 if u > le else -0.4)
    w.append(LN(pl, gl, t))
    p = bob(x=340, s=0.6, look=(1, 0), mouth="o" if u < kr else "grin", ma=1.3, es=1.5 if le < u < kr else 1.0, happy=u > kr + 0.3, blush=0.8 if u > kr else 0.3,
            arm_l=-0.3, arm_r=0.4)
    w.append(BN(p, 0.0, t))
    ui.append(lambda c: red_room(c, gl * 0.5))
    ui.append(lambda c: snow(c, t, 0.5, 30))
    if u > kr:
        ui.append(lambda c: [heart(c, lerp(420, 640, ((t * 0.6 + k / 3) % 1)), 900 - 50 * math.sin(((t * 0.6 + k / 3) % 1) * math.pi), 0.9, PINK,
                                   math.sin(((t * 0.6 + k / 3) % 1) * math.pi)) for k in range(3)])
        ui.append(lambda c: hearts_burst(c, t, ST[16] + kr, 700, 900, 10))
    if u > le:
        ui.append(lambda c: wobble_text(c, "?!", 450, 860, 110 * pop_in(u, le + 0.2), WHITE, t, sw=12))
    LAB.append(lambda c: wobble_text(c, "SIE LÜGT!", 540, 1730, 150 * eback(prog(u, le, le + 0.25)), NRED, t, sw=18) if u < kr else
               wobble_text(c, "SIE MAG IHN!", 540, 1730, 130 * eback(prog(u, kr, kr + 0.25)), PINK, t, sw=18) if u > le else
               text_out(c, "UND PLÖTZLICH…", 540, 1730, 100 * pop_in(u, 0.05), WHITE, sw=14))
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[16] + le, 0.25, (1, 0.45, 0.45))],
                cam=dict(z=lerp(1.0, 1.35, eio(prog(u, pl_, le + 0.3))) - 0.25 * eio(prog(u, kr - 0.2, kr + 0.5)),
                         fx=lerp(540, 700, eio(prog(u, pl_, le + 0.3))) - 180 * eio(prog(u, kr - 0.2, kr + 0.5)),
                         fy=lerp(1080, 1000, eio(prog(u, pl_, le + 0.3))) + 80 * eio(prog(u, kr - 0.2, kr + 0.5))))


def S17(t, u, d):
    w, ui = [], []
    schreib = V(17, 80.92)
    folge = V(17, 82.52)
    w.append(lambda c: winter_city(c, t, 1.0, 0.0))
    kq = prog(u, 0, 0.3)

    def endcard(c):
        c.set_source_rgba(0.04, 0.04, 0.12, 0.75 * kq); c.paint()
        s1 = max(0.001, eback(prog(u, 0.05, 0.35)))
        text_out(c, "Würdest du mit einer", 540, 470, 64 * s1, WHITE)
        text_out(c, "LEUCHTNASE", 540, 600, 110 * s1, NRED, sw=18)
        text_out(c, "noch lügen?", 540, 710, 72 * s1, WHITE)
        s2 = max(0.001, eback(prog(u, 0.4, 0.7)))
        p = bob(x=400, y=1170, s=0.5 * s2, look=(1, -0.2), mouth="grin", ma=1.2, happy=True, arm_l=-2.0, arm_r=2.0, blush=0.4)
        draw_bob(c, p); nose(c, p, 0.6 + 0.3 * math.sin(t * 6), t, rays=False)
        pl = lena(x=700, y=1170, s=0.5 * s2, mirror=True, look=(-1, -0.2), mouth="grin", ma=1.0, happy=True, arm_l=-2.0, arm_r=2.0, blush=0.7)
        draw_bob(c, pl); nose(c, pl, 0.6 + 0.3 * math.sin(t * 6 + 2), t, rays=False)
        s3 = max(0.001, eback(prog(u, schreib, schreib + 0.3)))
        text_out(c, "Schreib's in die Kommentare!", 540, 1290, 56 * s3, YEL)
        s4 = max(0.001, eback(prog(u, folge, folge + 0.3)))
        pul = 1 + 0.06 * math.sin(max(0, u - folge - 0.3) * 8)
        c.save(); c.translate(540, 1440); c.scale(s4 * pul, s4 * pul)
        rrect(c, -330, -75, 660, 150, 75); fill_out(c, RED, 8)
        c.restore()
        text_out(c, "+ Folge Bob", 540, 1465, 72 * s4 * pul, WHITE, sw=10)
    return dict(world=w, ui=ui, cam=dict(z=1.0), post=[endcard])


FNS = [S0, S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16, S17]
IMPACTS += [(VA(0, 2.56), 0.4), (VA(2, 9.64), 0.6), (VA(3, 19.3), 0.3), (ST[4] + 0.9, 0.5), (VA(4, 23.76), 0.3), (VA(8, 41.56), 0.4),
            (VA(10, 52.0), 0.5), (VA(12, 58.54), 0.3), (VA(12, 59.58), 0.3), (VA(13, 61.18), 0.3), (VA(14, 65.72), 0.3), (VA(16, 75.98), 0.6)]


def frame(ctx, t):
    B.CAPTIONS = CAPTIONS; B.IMPACTS[:] = IMPACTS
    LAB.clear()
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
    for f in LAB:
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
        os.makedirs("stills31", exist_ok=True)
        for ts in sys.argv[2:]:
            render_png(float(ts), f"stills31/f_{float(ts):05.2f}.png")
    elif sys.argv[1] == "st":
        print(ST, DUR)
    else:
        render_range(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
