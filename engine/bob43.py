#!/usr/bin/env python3
"""Was wäre, wenn dein Schulranzen ein Portal in eine andere Welt wäre? (>60 s)

Neu: Klassenzimmer am Montagmorgen mit Schulbänken + Mitschülern, Schulranzen mit Wirbel-Portal in der Öffnung,
Sturz durch einen Farbwirbel-Tunnel, Urzeit-Dschungel mit Riesenpilzen, Lianen, schwebenden Inseln und Portal am Himmel,
raschelndes Gebüsch, Dino Krümel (grüner Kuschel-T-Rex mit Rückenzacken), Verfolgungsjagd über Wurzeln,
Wasserfall-Rutsche, Pausenapfel, Insel-Hüpfen auf Krümels Rücken, schrumpfendes Himmelsportal,
Riesensprung zurück ins Klassenzimmer, Lehrerin mit Brille, Krümels Riesenkopf mit Hausaufgaben im Maul."""
import sys, os, math, random, subprocess
import cairo
import bob as B
from bob import (W, H, FPS, FLOOR, rgb, clamp, lerp, prog, eo, ei, eio, eback, bob, walk, draw_bob,
                 sparkle, heart, text_out, rrect, fill_out, line, background, head_pos, hearts_burst,
                 star, OUT, WHITE, YEL, GOLD, GREEN, GREY, RED, BLUE, PINK, TEAR, SKIN, FONT)
from bob3 import sweat
from bob12 import vignette
from bob13 import flash, portal, tom, mia
from bob14 import say, pop_in, wobble_text
from bob16 import glasses
from bob25 import lerp_c
from bob35 import sky, puff, X, hand_pos, lena, WOOD, WOOD2
from bob41 import speed_lines, tunnel

try:
    from vo43_segments import SEGS
except Exception:
    SEGS = [(i * 4.0, i * 4.0 + 3.8) for i in range(17)]

NS = len(SEGS)
PADS = [0.6] * (NS - 1) + [1.8]
PADS[1] = 0.7; PADS[5] = 0.6; PADS[11] = 0.7; PADS[14] = 0.8
VO_DELAY = 0.05
ST = [0.0]
for (a, b), pd in zip(SEGS, PADS):
    ST.append(round(ST[-1] + (b - a) + pd, 2))
DUR = ST[-1]


def F(i, f):
    return VO_DELAY + f * (SEGS[i][1] - SEGS[i][0])


def FA(i, f):
    return ST[i] + F(i, f)


DINO = rgb("5CC46A"); DINO2 = rgb("3E9A4E"); BELLY = rgb("D8F5B0"); SPIKE = rgb("FF9F43")
RANZ = rgb("2F80ED"); RANZ2 = rgb("1C5BB8")
JSKY1 = rgb("39C6C0"); JSKY2 = rgb("FFD7A8"); JGRASS = rgb("3BA55C"); JGRASS2 = rgb("2C7D45")
TEACH = rgb("D46A9F")


def glow(c, x, y, r, col=(1, 0.9, 0.5), a=1.0):
    if a <= 0.01 or r <= 1:
        return
    g = cairo.RadialGradient(x, y, 0, x, y, r)
    g.add_color_stop_rgba(0, *col, 0.7 * a); g.add_color_stop_rgba(0.4, *col, 0.25 * a); g.add_color_stop_rgba(1, *col, 0)
    c.new_path(); c.arc(x, y, r, 0, 2 * math.pi); c.set_source(g); c.fill()


# ------------------------------------------------------------------ Requisiten
def swirl(c, x, y, rx, ry, t, a=1.0):
    """Farbwirbel in einer Ellipse."""
    if rx <= 1 or a <= 0.01:
        return
    c.save(); c.translate(x, y); c.scale(1, ry / rx)
    cols = [rgb("B07CFF"), rgb("6FD3FF"), rgb("FF8FB1"), rgb("FFE45C")]
    for k in range(8):
        rr = rx * (1 - k / 8)
        c.new_path(); c.arc(0, 0, rr, 0, 2 * math.pi); c.set_source_rgba(*cols[k % 4], a); c.fill()
    c.set_line_width(rx * 0.06)
    for k in range(5):
        an0 = t * 5 + k * 2 * math.pi / 5
        c.new_path()
        for j in range(30):
            q = j / 29
            an = an0 + q * 3.2
            (c.move_to if j == 0 else c.line_to)(math.cos(an) * rx * q, math.sin(an) * rx * q)
        c.set_source_rgba(1, 1, 1, 0.55 * a); c.stroke()
    c.restore()


def ranzen(c, x, y, s, t, por=0.0, shake=0.0, flap=1.0, front_only=False, back_only=False):
    """Schulranzen; Öffnung oben, mit Portal-Wirbel (por 0..1). Ursprung = Boden-Mitte."""
    c.save(); c.translate(x, y); c.rotate(0.05 * shake * math.sin(t * 30)); c.scale(s, s)
    if not front_only:
        # Rückwand + Öffnung
        rrect(c, -230, -470, 460, 470, 70); fill_out(c, RANZ2, 9)
        c.new_path(); c.save(); c.translate(0, -440); c.scale(200, 60); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore()
        c.set_source_rgb(*rgb("15204A")); c.fill()
        if por > 0.01:
            glow(c, 0, -460, 420 * por, (0.8, 0.6, 1.0), 1.0)
            swirl(c, 0, -440, 190 * por, 56 * por, t)
    if not back_only:
        # Vorderseite
        c.new_path(); c.move_to(-230, -420); c.line_to(230, -420); c.line_to(230, -70)
        c.curve_to(230, 0, 200, 0, 160, 0); c.line_to(-160, 0); c.curve_to(-200, 0, -230, 0, -230, -70); c.close_path()
        fill_out(c, RANZ, 9)
        # Klappe
        if flap > 0.04:
            c.save(); c.translate(0, -420); c.scale(1, flap)
            c.new_path(); c.move_to(-230, 0); c.line_to(230, 0); c.line_to(230, 190); c.curve_to(230, 260, 160, 260, 0, 260); c.curve_to(-160, 260, -230, 260, -230, 190); c.close_path()
            fill_out(c, rgb("F2994A"), 8)
            for sx in (-120, 120):
                rrect(c, sx - 24, 200, 48, 70, 10); fill_out(c, GREY, 6)
            star(c, 0, 120, 56, 0.2, YEL, 1.0)
            c.restore()
        rrect(c, -150, -150, 300, 110, 30); fill_out(c, RANZ2, 7)
        for k in range(4):
            c.new_path(); c.arc(-170 + k * 113, -330, 14, 0, 2 * math.pi); fill_out(c, rgb("BFE3FF"), 4)
    c.restore()


def apple(c, x, y, s=1.0, bite=0.0, rot=0.0):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    c.new_path(); c.arc(-22, 0, 48, 0, 2 * math.pi); c.new_sub_path(); c.arc(22, 0, 48, 0, 2 * math.pi)
    fill_out(c, rgb("E8413C"), 6)
    if bite > 0.01:
        c.new_path(); c.arc(60, -10, 34 * bite, 0, 2 * math.pi); c.set_source_rgb(*rgb("FFF1C9")); c.fill()
    line(c, [(0, -44), (6, -80)], 8, rgb("6B4226"))
    c.new_path(); c.save(); c.translate(30, -70); c.rotate(-0.5); c.scale(26, 12); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); fill_out(c, GREEN, 4)
    c.new_path(); c.arc(-30, -18, 12, 0, 2 * math.pi); c.set_source_rgba(1, 1, 1, 0.5); c.fill()
    c.restore()


def homework(c, x, y, s=1.0, rot=0.0, wet=0.0):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    rrect(c, -110, -140, 220, 280, 8); fill_out(c, rgb("FFFDF3"), 6)
    text_out(c, "MATHE", 0, -88, 40, RED, sw=0)
    for k in range(5):
        line(c, [(-80, -50 + k * 36), (60 - 30 * (k % 2), -50 + k * 36)], 5, BLUE, 0.7)
    if wet > 0.01:
        for k in range(3):
            c.new_path(); c.arc(-60 + k * 55, 120 + 10 * k, 14, 0, 2 * math.pi); c.set_source_rgba(*TEAR, 0.7 * wet); c.fill()
    c.restore()


def dino_head(c, mouth=0.0, look=(0.3, 0), blink=False, happy=False, item=None, t=0.0, chew=0.0):
    """Kopf in lokalen Koordinaten, Mitte (0,0), schaut nach rechts."""
    jaw = 0.55 * mouth
    # Unterkiefer
    c.save(); c.translate(-40, 40); c.rotate(jaw)
    c.new_path(); c.move_to(0, -10); c.curve_to(120, 0, 230, 0, 250, 30); c.curve_to(240, 90, 80, 100, -20, 70); c.close_path()
    fill_out(c, DINO2, 9)
    if mouth > 0.15:
        c.new_path(); c.move_to(20, 0); c.curve_to(120, 10, 210, 12, 235, 32); c.curve_to(200, 50, 80, 50, 20, 35); c.close_path()
        c.set_source_rgb(*rgb("D9485A")); c.fill()
    c.restore()
    if item == "paper" and mouth > 0.1:
        homework(c, 190, 60, 0.55, 0.3)
    # Oberkopf
    c.new_path(); c.move_to(-170, 30); c.curve_to(-200, -150, -20, -190, 80, -140); c.curve_to(180, -110, 250, -70, 250, 0)
    c.curve_to(250, 50, 180, 55, 60, 50); c.curve_to(-60, 60, -150, 80, -170, 30); c.close_path()
    fill_out(c, DINO, 9)
    # Zähnchen
    if mouth > 0.15:
        for k in range(5):
            tx = 40 + k * 40
            c.new_path(); c.move_to(tx - 12, 46); c.line_to(tx, 72); c.line_to(tx + 12, 46); c.close_path(); fill_out(c, WHITE, 4)
    if item == "apple":
        apple(c, 220, 62, 0.6, bite=chew)
    # Nasenloch + Wange
    c.new_path(); c.arc(215, -40, 9, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
    c.new_path(); c.arc(60, 10, 26, 0, 2 * math.pi); c.set_source_rgba(1, 0.5, 0.6, 0.45); c.fill()
    # Auge
    ex, ey = 20, -80
    if blink:
        line(c, [(ex - 40, ey), (ex + 40, ey)], 9)
    elif happy:
        c.new_path(); c.arc(ex, ey + 10, 34, math.pi + 0.3, 2 * math.pi - 0.3); c.set_source_rgb(*OUT); c.set_line_width(10); c.stroke()
    else:
        c.new_path(); c.arc(ex, ey, 52, 0, 2 * math.pi); fill_out(c, WHITE, 7)
        lx, ly = look
        c.new_path(); c.arc(ex + lx * 18, ey + ly * 16, 27, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
        c.new_path(); c.arc(ex + lx * 18 - 9, ey + ly * 16 - 10, 9, 0, 2 * math.pi); c.set_source_rgb(*WHITE); c.fill()
    line(c, [(ex - 50, ey - 66), (ex + 40, ey - 76)], 9)


def dino(c, x, y, s, t, dirn=1, mouth=0.0, run=0.0, look=(0.3, 0), blink=False, happy=False, item=None, chew=0.0,
         rot=0.0, neck=0.0, tailw=1.0):
    """Krümel. Ursprung = zwischen den Füßen (Boden). dirn=1 schaut nach rechts."""
    if s <= 0.01:
        return
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(dirn * s, s)
    ph = t * 14 * run
    # Schwanz
    tw = 0.25 * math.sin(t * 4) * tailw
    c.new_path(); c.move_to(-150, -420); c.curve_to(-380, -380, -520, -260 + 80 * tw, -640, -200 + 140 * tw)
    c.curve_to(-500, -170 + 60 * tw, -330, -200, -150, -230); c.close_path(); fill_out(c, DINO, 9)
    # hinteres Bein
    for k, (lx, sg) in enumerate(((-60, -1), (90, 1))):
        a = 0.6 * math.sin(ph + k * math.pi) * run
        c.save(); c.translate(lx, -230); c.rotate(a)
        rrect(c, -55, 0, 110, 230, 45); fill_out(c, DINO2 if k == 0 else DINO, 8)
        rrect(c, -60, 180, 150, 60, 28); fill_out(c, DINO2 if k == 0 else DINO, 8)
        c.restore()
    # Körper
    c.new_path(); c.save(); c.translate(0, -380); c.rotate(-0.25); c.scale(250, 190); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); fill_out(c, DINO, 9)
    c.new_path(); c.save(); c.translate(60, -340); c.rotate(-0.35); c.scale(150, 120); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); c.set_source_rgb(*BELLY); c.fill()
    # Rückenzacken
    for k in range(6):
        q = k / 5
        bx = lerp(-260, 120, q); by = lerp(-470, -600, q) - 30 * math.sin(q * math.pi)
        c.new_path(); c.move_to(bx - 34, by + 18); c.line_to(bx - 8, by - 62); c.line_to(bx + 34, by + 8); c.close_path(); fill_out(c, SPIKE, 6)
    # Hals + Kopf
    hx, hy = 200 + 40 * neck, -640 + 30 * math.sin(t * 3) * (1 - run) - 60 * neck
    c.new_path(); c.move_to(80, -520); c.curve_to(150, -600, hx - 40, hy + 20, hx, hy + 60); c.line_to(hx + 60, hy + 100)
    c.curve_to(250, -420, 230, -380, 180, -360); c.close_path(); fill_out(c, DINO, 9)
    # Ärmchen
    aa = 0.5 * math.sin(ph * 1.3) * run + 0.2 * math.sin(t * 5)
    c.save(); c.translate(210, -400); c.rotate(0.6 + aa)
    rrect(c, -16, 0, 32, 90, 16); fill_out(c, DINO2, 6)
    c.restore()
    c.save(); c.translate(hx + 40, hy); c.scale(0.95, 0.95)
    dino_head(c, mouth, look, blink, happy, item, t, chew)
    c.restore()
    c.restore()


def dino_back(x, y, s, dirn=1):
    """Sitzpunkt auf Krümels Rücken (Welt)."""
    return x + dirn * s * (-70), y - s * 560


def mushroom(c, x, y, s, col, t, sw=0.0):
    c.save(); c.translate(x, y); c.rotate(0.03 * math.sin(t * 2 + x) + sw); c.scale(s, s)
    c.new_path(); c.move_to(-60, 0); c.curve_to(-50, -200, -70, -360, -45, -420); c.line_to(45, -420); c.curve_to(70, -360, 50, -200, 60, 0); c.close_path()
    fill_out(c, rgb("FFF1D6"), 8)
    c.new_path(); c.move_to(-260, -400); c.curve_to(-260, -640, 260, -640, 260, -400); c.curve_to(150, -360, -150, -360, -260, -400); c.close_path()
    fill_out(c, col, 9)
    for dx, dy, r in ((-140, -470, 32), (-20, -540, 40), (120, -480, 28), (40, -430, 18)):
        c.new_path(); c.arc(dx, dy, r, 0, 2 * math.pi); c.set_source_rgb(*WHITE); c.fill()
    c.restore()


def island(c, x, y, s, t, ph=0.0):
    yy = y + 18 * math.sin(t * 1.5 + ph)
    c.save(); c.translate(x, yy); c.scale(s, s)
    c.new_path(); c.move_to(-200, 0); c.curve_to(-140, 120, -60, 260, 0, 330); c.curve_to(60, 260, 140, 120, 200, 0); c.close_path()
    fill_out(c, rgb("9C6B4A"), 8)
    line(c, [(-110, 60), (-20, 140)], 5, OUT, 0.4); line(c, [(60, 90), (20, 200)], 5, OUT, 0.4)
    c.new_path(); c.save(); c.scale(220, 50); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); fill_out(c, JGRASS, 8)
    # Palme
    line(c, [(60, -10), (80, -160), (70, -260)], 14, rgb("8A5A3A"))
    for k in range(5):
        an = -math.pi / 2 + (k - 2) * 0.6 + 0.05 * math.sin(t * 2 + k)
        c.save(); c.translate(70, -260); c.rotate(an)
        c.new_path(); c.save(); c.translate(70, 0); c.scale(80, 22); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); fill_out(c, rgb("4CC36B"), 5)
        c.restore()
    for k in range(4):
        c.new_path(); c.move_to(-30 + 30 * math.sin(k), 300); c.line_to(-30 + 30 * math.sin(k) + 10 * math.sin(t * 2 + k), 360 + 40 * k % 60)
    c.restore()
    return yy


def jungle(c, t, off=0.0, por=0.0, pory=330, porx=760, dark=0.0, islands=True, mush=True):
    top = lerp_c(JSKY1, rgb("1E3B57"), dark); bot = lerp_c(JSKY2, rgb("6E4A5A"), dark)
    sky(c, top, bot)
    # Sonne
    glow(c, 230, 260, 300, (1, 0.95, 0.6), 0.8 * (1 - dark))
    if por > 0.01:
        glow(c, porx, pory, 420 * por, (0.8, 0.6, 1.0), 1.0)
        swirl(c, porx, pory, 230 * por, 230 * por, t)
    # Ferne Berge
    c.new_path(); c.move_to(-900, FLOOR - 100)
    for k in range(-9, 25):
        c.line_to(k * 110 - (off * 0.2) % 220, FLOOR - 320 - 160 * abs(math.sin(k * 1.7)))
    c.line_to(W + 900, FLOOR - 100); c.close_path(); fill_out(c, lerp_c(rgb("6FAE8F"), rgb("2A4B4F"), dark), 6)
    if islands:
        for k, (ix, iy, isz) in enumerate(((140, 620, 0.55), (560, 450, 0.45), (950, 700, 0.6))):
            island(c, (ix - off * 0.35) % 1700 - 300, iy, isz, t, k * 2)
    # Lianen
    for k in range(7):
        vx = (k * 190 + 60 - off * 0.8) % 1700 - 300
        pts = [(vx + 20 * math.sin(t * 1.5 + k + j * 0.5), -300 + j * 60) for j in range(6 + (k * 3) % 5)]
        line(c, pts, 10, rgb("2E8B57"))
        for (px, py) in pts[2::2]:
            c.new_path(); c.save(); c.translate(px + 14, py); c.rotate(0.5); c.scale(26, 12); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); fill_out(c, rgb("57D17A"), 3)
    c.rectangle(-900, FLOOR - 60, W + 1800, H + 900); c.set_source_rgb(*lerp_c(JGRASS, rgb("1F3B2A"), dark)); c.fill()
    line(c, [(-900, FLOOR - 60), (W + 900, FLOOR - 60)], 6)
    if mush:
        for k, (mx, ms, col) in enumerate(((-60, 1.1, rgb("E8413C")), (330, 0.7, rgb("B07CFF")), (1020, 1.25, rgb("FF8FB1")), (1500, 0.9, rgb("FFB020")))):
            mushroom(c, (mx - off) % 2000 - 300, FLOOR - 40, ms, lerp_c(col, rgb("3A2A44"), dark * 0.5), t)
    r = random.Random(8)
    for k in range(30):
        gx = (r.uniform(-300, 1700) - off) % 2000 - 300; gy = r.uniform(FLOOR - 30, FLOOR + 600)
        for j in (-1, 0, 1):
            line(c, [(gx, gy), (gx + j * 22, gy - 50)], 6, JGRASS2, 0.9)


def bush(c, x, y, s, t, rustle=0.0):
    c.save(); c.translate(x + 10 * rustle * math.sin(t * 40), y); c.scale(s, s)
    for dx, dy, r in ((-220, -90, 140), (-60, -170, 180), (130, -140, 160), (250, -70, 120), (0, -40, 170)):
        c.new_path(); c.arc(dx, dy + 8 * rustle * math.sin(t * 33 + dx), r, 0, 2 * math.pi); fill_out(c, rgb("2FA35B"), 8)
    for k in range(8):
        lx = -200 + k * 60; ly = -150 + 40 * math.sin(k * 2)
        c.new_path(); c.save(); c.translate(lx, ly); c.rotate(k); c.scale(30, 14); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); c.set_source_rgba(*rgb("7BE495"), 0.7); c.fill()
    c.restore()


def leaves_burst(c, t, t0, x, y, n=14, dur=1.2):
    d = t - t0
    if d < 0 or d > dur:
        return
    q = d / dur; r = random.Random(17)
    for k in range(n):
        an = -math.pi / 2 + r.uniform(-1.4, 1.4); sp = r.uniform(300, 700)
        px = x + math.cos(an) * sp * q; py = y + math.sin(an) * sp * q + 500 * q * q
        c.save(); c.translate(px, py); c.rotate(q * 8 + k)
        c.new_path(); c.save(); c.scale(30, 13); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); c.set_source_rgba(*rgb("57D17A"), 1 - q); c.fill()
        c.restore()


def root(c, x, y, s=1.0):
    c.save(); c.translate(x, y); c.scale(s, s)
    c.new_path(); c.move_to(-180, 30); c.curve_to(-120, -110, 120, -110, 180, 30); c.line_to(120, 30); c.curve_to(80, -40, -80, -40, -120, 30); c.close_path()
    fill_out(c, rgb("8A5A3A"), 8)
    c.restore()


def waterfall(c, t, k=1.0):
    sky(c, JSKY1, JSKY2)
    c.new_path(); c.move_to(-900, -900); c.line_to(400, -900); c.line_to(300, 600); c.line_to(-900, 900); c.close_path(); fill_out(c, rgb("7A6A5A"), 8)
    c.new_path(); c.move_to(1980, -900); c.line_to(820, -900); c.line_to(1000, 900); c.line_to(1980, 900); c.close_path(); fill_out(c, rgb("7A6A5A"), 8)
    # Wasser-Rutsche diagonal
    c.new_path(); c.move_to(300, -900); c.line_to(820, -900); c.line_to(1200, 2200); c.line_to(-200, 2200); c.close_path()
    g = cairo.LinearGradient(0, -900, 0, 2200); g.add_color_stop_rgb(0, *rgb("6FD3FF")); g.add_color_stop_rgb(1, *rgb("2F80ED"))
    c.set_source(g); c.fill_preserve(); c.set_source_rgb(*OUT); c.set_line_width(8); c.stroke()
    r = random.Random(3)
    for j in range(26):
        sx = r.uniform(330, 880); ph = (t * 1.8 + r.uniform(0, 1)) % 1
        sy = -900 + ph * 3100
        sx2 = sx + (sy + 900) / 3100 * (sx - 560) * 0.9
        line(c, [(sx2, sy), (sx2 + 6, sy + 160)], 8, WHITE, 0.55)
    # Gischt unten
    for j in range(10):
        c.new_path(); c.arc(-100 + j * 150, 1950 + 25 * math.sin(t * 6 + j), 110, 0, 2 * math.pi); c.set_source_rgba(1, 1, 1, 0.85); c.fill()


def classroom(c, t, por_bg=0.0):
    c.rectangle(-900, -900, W + 1800, FLOOR + 900); c.set_source_rgb(*rgb("F3E3B5")); c.fill()
    for i in range(-8, 18):
        c.rectangle(i * 110, -900, 55, FLOOR + 900); c.set_source_rgba(1, 1, 1, 0.1); c.fill()
    rrect(c, 80, 460, 920, 380, 12); fill_out(c, rgb("2F5D50"), 14, rgb("8B5A3C"))
    text_out(c, "Montag", 540, 560, 70, WHITE, 0.85, sw=1)
    text_out(c, "Mathe  S. 42", 540, 660, 60, WHITE, 0.75, sw=1)
    text_out(c, "7 x 8 = ?", 540, 760, 60, YEL, 0.8, sw=1)
    # Uhr
    c.new_path(); c.arc(1000, 170, 70, 0, 2 * math.pi); fill_out(c, WHITE, 7)
    line(c, [(1000, 170), (1000, 120)], 6); line(c, [(1000, 170), (1035, 180)], 6)
    c.rectangle(-900, FLOOR, W + 1800, H + 900); c.set_source_rgb(*rgb("B58A63")); c.fill()
    for x in range(-900, W + 900, 140):
        line(c, [(x, FLOOR), (x - 80, H + 300)], 4, rgb("8E6A4A"), 0.7)
    line(c, [(-900, FLOOR), (W + 900, FLOOR)], 6)


def school_desk(c, x, y, w=420):
    rrect(c, x - w / 2, y - 30, w, 40, 10); fill_out(c, WOOD, 7)
    for sx in (x - w / 2 + 30, x + w / 2 - 30):
        line(c, [(sx, y + 10), (sx, y + 260)], 14, GREY)


def teacher(**kw):
    d = dict(body=TEACH, bow=True, s=0.62); d.update(kw); return bob(**d)


# ------------------------------------------------------------------ captions
CAPTIONS_RAW = [
    "Was wäre, wenn dein *Schulranzen* ein *Portal* wäre?",
    "Bob greift nach dem *Mathebuch…* sein *Arm* *verschwindet!*",
    "Kopf rein – und *kopfüber* durch den *Wirbel!*",
    "Ein *Dschungel* mit *Riesenpilzen* und *schwebenden* *Inseln!*",
    "Da *raschelt* es im *Gebüsch…*",
    "Ein *DINOSAURIER!* Und er rennt auf *Bob* zu!",
    "Über *Wurzeln* – den *Wasserfall* *runter!*",
    "Er will nur Bobs *Pausenapfel!*",
    "*Krümel!* Von *Insel* zu *Insel!*",
    "Der *Wirbel* wird *kleiner* – das *Portal* *schließt* *sich!*",
    "Sonst bleibt Bob *für* *immer* hier!",
    "*Krümel* rennt los – *so* *schnell* *er* *kann!*",
    "*Riesensprung* – zurück ins *Klassenzimmer!*",
    "Krümel bleibt *zurück…* Bob *winkt.*",
    "*„Bob,* wo sind deine *Hausaufgaben?“*",
    "*Krümels* *Riesenkopf* – mit den *Hausaufgaben!*",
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


def classmates(t, look=(0, 0), mouth="smile", ma=1.0, scared=0.0):
    out = []
    for k, (fn, px) in enumerate(((lena, 130), (tom, 960))):
        p = fn(x=px, y=FLOOR + 120, s=0.4, look=look, mouth=mouth, ma=ma, es=1.0 + 0.4 * scared, sit=0.0,
               arm_l=-0.2 - 2.3 * scared, arm_r=0.2 + 2.3 * scared, mirror=k == 1, brow_up=30 * scared)
        if scared:
            p["y"] -= abs(math.sin(t * 9 + k)) * 30 * scared
        out.append(X(p))
    return out


# ------------------------------------------------------------------ scenes
def S0(t, u, d):
    """Hook: Ranzen leuchtet, Portal-Wirbel bricht auf, Bob schreckt zurück."""
    w, ui = [], []
    op = F(0, 0.35)
    pq = eback(prog(u, op, op + 0.4))
    w.append(lambda c: classroom(c, t))
    w.append(lambda c: school_desk(c, 540, FLOOR - 250, 520))
    w.append(lambda c: ranzen(c, 600, FLOOR + 330, 0.9, t, por=pq, shake=prog(u, 0, op), back_only=True))
    pb = bob(x=lerp(330, 220, eo(prog(u, op, op + 0.3))), y=FLOOR + 360, s=0.5, look=(1, 0.3), mouth="o", ma=1.4 + 0.3 * (u > op), es=1.2 + 0.4 * (u > op),
             arm_l=-2.3 * (u > op), arm_r=2.4 * (u > op) + 0.4 * (u <= op), brow_up=30, rot=-0.15 * eo(prog(u, op, op + 0.3)))
    w.append(X(pb))
    w.append(lambda c: ranzen(c, 600, FLOOR + 330, 0.9, t, por=pq, shake=prog(u, 0, op), front_only=True, flap=lerp(1.0, 0.0, eo(prog(u, op - 0.1, op + 0.2)))))
    ui.append(lambda c: [sparkle(c, 600 + 330 * math.cos(t * 3 + k * 1.2), FLOOR - 80 + 160 * math.sin(t * 4 + k), 30, pq) for k in range(6)])
    post = [lambda c: flash(c, t, ST[0] + op, 0.25, (0.85, 0.7, 1.0))]
    if u > op:
        SCR.append(lambda c: wobble_text(c, "WAS?!", 300, 760, 130 * pop_in(u, op), YEL, t, sw=14))
    label(u, t, op, "WAS WÄRE, WENN…", "DEIN RANZEN EIN PORTAL IST!", rgb("C9A8FF"), b_size=80)
    return dict(world=w, ui=ui, post=post, cam=dict(z=lerp(0.95, 1.05, eio(prog(u, 0, d))), fx=480, fy=1200, rot=0.01 * math.sin(t * 25) * (u > op)))


def S1(t, u, d):
    """Bob greift in den Ranzen – Arm verschwindet bis zur Schulter."""
    w, ui = [], []
    grab = F(1, 0.3); gone = F(1, 0.75)
    w.append(lambda c: classroom(c, t))
    w.extend(classmates(t, look=(0.6, 0.4), mouth="o" if u > gone else "smile", scared=0.0))
    dep = eo(prog(u, grab, gone))
    w.append(lambda c: ranzen(c, 640, FLOOR + 360, 0.85, t, por=0.6 + 0.4 * (u > gone), back_only=True))
    pb = bob(x=lerp(300, 440, eo(prog(u, 0, grab))), y=FLOOR + 380, s=0.5, look=(1, 0.5) if u < gone else (-0.6, -0.2), mouth="o" if u > gone else "smile",
             ma=1.0 + 0.6 * (u > gone), es=1.0 + 0.5 * (u > gone), arm_l=-0.3 - 2.2 * (u > gone), arm_r=lerp(0.4, 1.9, dep), brow_up=35 * (u > gone),
             rot=0.12 * dep)
    if u < grab:
        walk(pb, t, 10, 0.3)
    w.append(X(pb))
    w.append(lambda c: ranzen(c, 640, FLOOR + 360, 0.85, t, por=0.6, front_only=True, flap=0.0))
    if u > gone:
        SCR.append(lambda c: wobble_text(c, "MEIN ARM?!", 540, 760, 120 * pop_in(u, gone), WHITE, t, sw=14))
        ui.append(lambda c: sweat(c, *head_pos(pb), t, 0.5))
    else:
        ui.append(lambda c: wobble_text(c, "MATHE?", 820, 860, 80 * pop_in(u, 0.1), WHITE, t, sw=10))
    label(u, t, gone, "MONTAGMORGEN…", "SEIN ARM IST WEG!", RED)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.9, 1.08, eio(prog(u, 0, d))), fx=lerp(500, 560, eio(prog(u, 0, d))), fy=1150))


def S2(t, u, d):
    """Kopf rein – Sturz durch den Farbwirbel-Tunnel."""
    w, ui = [], []
    dive = F(2, 0.3)
    if u < dive:
        w.append(lambda c: classroom(c, t))
        w.append(lambda c: ranzen(c, 600, FLOOR + 360, 0.9, t, por=1.0, back_only=True))
        pb = bob(x=600, y=FLOOR + 230 + 260 * ei(prog(u, dive - 0.5, dive)), s=0.45, look=(0, 1), mouth="grin", ma=1.2, happy=True,
                 arm_l=-2.8, arm_r=2.8, rot=math.pi * eo(prog(u, 0, dive)))
        w.append(X(pb))
        w.append(lambda c: ranzen(c, 600, FLOOR + 360, 0.9, t, por=1.0, front_only=True, flap=0.0))
        cam = dict(z=lerp(0.9, 1.3, ei(prog(u, 0, dive))), fx=600, fy=1150)
    else:
        q = u - dive
        w.append(lambda c: tunnel(c, t, rev=False))
        w.append(lambda c: swirl(c, 540, 900, 700, 700, t, 0.35))
        pb = bob(x=540 + 80 * math.sin(t * 3), y=1000, s=0.5, center=True, look=(math.sin(t * 5), math.cos(t * 4)), mouth="o", ma=1.6, es=1.5,
                 arm_l=-2.6 + 0.6 * math.sin(t * 12), arm_r=2.6 - 0.6 * math.sin(t * 12), leg_l=0.6 * math.sin(t * 10), leg_r=-0.6 * math.sin(t * 10),
                 rot=q * 5)
        pb["lift"] = False
        w.append(X(pb))
        for k in range(4):
            ui.append(lambda c, k=k: [apple(c, 540 + 420 * math.cos(t * 2 + k * 1.6), 900 + 600 * math.sin(t * 2.3 + k * 1.6), 0.6, rot=t * 3 + k)] if k == 0 else
                      homework(c, 540 + 420 * math.cos(t * 2 + k * 1.6), 900 + 600 * math.sin(t * 2.3 + k * 1.6), 0.4, t * 4 + k))
        ui.append(lambda c: speed_lines(c, t, 1.0, cx=540, cy=900))
        SCR.append(lambda c: wobble_text(c, "WAAAAH!", 540, 720, 140 * pop_in(u, dive), YEL, t, sw=16))
        cam = dict(z=0.95, fx=540, fy=960, rot=0.05 * math.sin(t * 3))
    label(u, t, dive, "KOPF REIN…", "KOPFÜBER INS PORTAL!", rgb("C9A8FF"))
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[2] + dive, 0.2, (0.8, 0.6, 1.0))], cam=cam)


def S3(t, u, d):
    """Landung im Dschungel – Riesenpilze, schwebende Inseln."""
    w, ui = [], []
    land = F(3, 0.15); look = F(3, 0.5)
    w.append(lambda c: jungle(c, t, off=0.0, por=0.5, pory=260, porx=780))
    yb = lerp(-300, FLOOR + 380, ei(prog(u, -0.4, land)))
    pb = bob(x=540, y=yb, s=0.5, look=(math.sin(t * 2.5), -0.6) if u > look else (0, 1), mouth="grin" if u > look else "o", ma=1.4, es=1.3, happy=u > look + 0.6,
             arm_l=-2.6 if u < land else -0.3 - 2.0 * (u > look), arm_r=2.6 if u < land else 0.3 + 2.0 * (u > look),
             sx=1 + 0.25 * (1 - eo(prog(u, land, land + 0.3))) * (u > land), sy=1 - 0.25 * (1 - eo(prog(u, land, land + 0.3))) * (u > land))
    w.append(X(pb))
    if u > land:
        ui.append(lambda c: puff(c, t, ST[3] + land, 540, FLOOR + 380, 12, WHITE, 0.8, 260))
    if u > look:
        SCR.append(lambda c: wobble_text(c, "WOOOW!", 540, 760, 130 * pop_in(u, look), rgb("FFE45C"), t, sw=16))
    label(u, t, look, "PLUMPS!", "EIN URZEIT-DSCHUNGEL!", JGRASS)
    return dict(world=w, ui=ui, cam=dict(z=lerp(1.0, 0.82, eio(prog(u, land, d))), fx=540, fy=lerp(1250, 1050, eio(prog(u, land, d))),
                                         rot=0.015 * math.sin(t * 20) * (land < u < land + 0.4)))


def S4(t, u, d):
    """Gebüsch raschelt – Bob schleicht heran."""
    w, ui = [], []
    rs = F(4, 0.4)
    w.append(lambda c: jungle(c, t, por=0.5, pory=260, porx=780, dark=0.35))
    w.append(lambda c: bush(c, 740, FLOOR + 300, 1.0, t, rustle=1.0 if u > rs and int(u * 3) % 2 == 0 else 0.25))
    pb = bob(x=lerp(250, 330, eo(prog(u, 0, d))), y=FLOOR + 400, s=0.48, look=(1, 0), mouth="o", ma=0.8, es=1.3, arm_l=-0.8, arm_r=1.2, sit=0.25, brow_up=20)
    walk(pb, t, 4, 0.15)
    w.append(X(pb))
    if u > rs:
        ui.append(lambda c: [wobble_text(c, "*raschel*", 760 + 140 * k, 780 + 60 * k, 60 * pop_in(u, rs + 0.3 * k), rgb("BFF5C8"), t, sw=10) for k in range(2)])
        def eyes(c):
            if int(u * 2) % 3 != 0:
                for ex in (690, 740):
                    c.new_path(); c.arc(ex, FLOOR + 90, 16, 0, 2 * math.pi); c.set_source_rgb(*YEL); c.fill()
        ui.append(eyes)
    label(u, t, rs, "PSSST…", "ES RASCHELT!", rgb("BFF5C8"))
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0, 0.05, 0), 0.5)],
                cam=dict(z=lerp(0.9, 1.15, eio(prog(u, 0, d))), fx=lerp(480, 600, eio(prog(u, 0, d))), fy=1230))


def S5(t, u, d):
    """DINO bricht durchs Gebüsch und rennt auf Bob zu."""
    w, ui = [], []
    burst = F(5, 0.08); run = F(5, 0.55)
    w.append(lambda c: jungle(c, t, por=0.5, pory=260, porx=780))
    if u < burst + 0.3:
        w.append(lambda c: bush(c, 740, FLOOR + 300, 1.0, t, rustle=1.0))
    dx = lerp(820, 640, eo(prog(u, burst, burst + 0.4))) - 280 * ei(prog(u, run, d))
    ds = lerp(0.62, 0.8, ei(prog(u, run, d)))
    w.append(lambda c: dino(c, dx, FLOOR + 420, ds, t, dirn=-1, mouth=0.8 + 0.2 * math.sin(t * 8), run=1.0 if u > run else 0.2, look=(1, 0.2)))
    ui.append(lambda c: leaves_burst(c, t, ST[5] + burst, 740, FLOOR + 150, 18))
    pb = bob(x=lerp(260, 200, eo(prog(u, burst, burst + 0.3))), y=FLOOR + 420, s=0.46, look=(1, -0.6), mouth="o", ma=1.8, es=1.7, arm_l=-2.7, arm_r=2.7,
             brow_up=40, rot=-0.1)
    pb["y"] -= abs(math.sin(t * 16)) * 14
    w.append(X(pb))
    if u > burst:
        SCR.append(lambda c: wobble_text(c, "ROOOAR!", 640, 720, 150 * pop_in(u, burst), rgb("7BE495"), t, sw=18))
    if u > run:
        ui.append(lambda c: speed_lines(c, t, 0.7, cx=dx, cy=1100))
    label(u, t, F(5, 0.3), "EIN DINOSAURIER!", "UND ER RENNT AUF BOB ZU!", RED, b_size=86)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[5] + burst, 0.2)],
                cam=dict(z=lerp(0.95, 0.85, eio(prog(u, 0, d))), fx=520, fy=1050, rot=0.02 * math.sin(t * 30) * (u > burst)))


def S6(t, u, d):
    """Flucht: über Wurzeln springen, dann den Wasserfall runterrutschen."""
    w, ui = [], []
    wf = F(6, 0.55)
    if u < wf:
        off = u * 900
        w.append(lambda c: jungle(c, t, off=off, por=0.5, pory=260, porx=780))
        roots_x = [((k * 520 + 700) - off * 1.0) for k in range(5)]
        for rx in roots_x:
            w.append(lambda c, rx=rx: root(c, rx % 2600 - 400, FLOOR + 420, 1.0))
        jump = abs(math.sin(u * 3.2)) * 200
        pb = bob(x=640, y=FLOOR + 420 - jump, s=0.45, look=(-1, 0), mouth="o", ma=1.6, es=1.5, mirror=False, brow_up=30)
        walk(pb, t, 20, 0.55)
        w.append(lambda c: dino(c, 160, FLOOR + 430, 0.62, t, dirn=1, mouth=0.6 + 0.3 * math.sin(t * 7), run=1.0))
        w.append(X(pb))
        ui.append(lambda c: speed_lines(c, t, 0.5, cx=640, cy=1100))
        SCR.append(lambda c: wobble_text(c, "HILFE!", 760, 760, 120 * pop_in(u, 0.2), WHITE, t, sw=14))
        cam = dict(z=0.88, fx=520, fy=1080, rot=0.015 * math.sin(t * 9))
    else:
        q = prog(u, wf, d)
        w.append(lambda c: waterfall(c, t))
        bx = lerp(540, 620, q); by = lerp(-200, 1700, q)
        pb = bob(x=bx, y=by, s=0.45, center=True, look=(0, 1), mouth="grin" if q > 0.4 else "o", ma=1.6, es=1.4, arm_l=-2.8, arm_r=2.8, leg_l=0.8, leg_r=0.6,
                 rot=-0.25 + 0.1 * math.sin(t * 6))
        pb["lift"] = False
        w.append(lambda c: dino(c, lerp(500, 560, q), lerp(-900, 900, q), 0.5, t, dirn=1, mouth=0.9, run=0.0, rot=0.9, look=(0.5, 1)))
        w.append(X(pb))
        ui.append(lambda c: puff(c, t, ST[6] + wf + 0.1, bx, by + 120, 12, WHITE, 0.6, 200))
        SCR.append(lambda c: wobble_text(c, "WUUUSCH!", 540, 720, 130 * pop_in(u, wf), WHITE, t, sw=16))
        cam = dict(z=0.85, fx=bx, fy=by + 100, rot=0.02 * math.sin(t * 6))
    label(u, t, wf, "ÜBER DIE WURZELN…", "DEN WASSERFALL RUNTER!", rgb("6FD3FF"), b_size=90)
    return dict(world=w, ui=ui, cam=cam)


def S7(t, u, d):
    """Der Dino will nur den Pausenapfel – mampf."""
    w, ui = [], []
    give = F(7, 0.55); eat = F(7, 0.8)
    w.append(lambda c: jungle(c, t, por=0.5, pory=260, porx=780))
    w.append(lambda c: c.rectangle(-900, FLOOR + 520, W + 1800, 600) or c.set_source_rgba(*rgb("6FD3FF"), 0.8) or c.fill())
    item = "apple" if u > eat else None
    w.append(lambda c: dino(c, 700, FLOOR + 400, 0.62, t, dirn=-1, mouth=0.9 if give < u < eat else (0.4 * abs(math.sin(t * 9)) if u > eat else 0.2),
                            look=(1, 0.6), happy=u > eat + 0.3, item=item, chew=prog(u, eat, d), neck=0.6 * eo(prog(u, give - 0.4, give))))
    hold = u < eat
    pb = bob(x=300, y=FLOOR + 440, s=0.46, look=(1, -0.3), mouth="o" if u < give else "grin", ma=1.3, es=1.3, happy=u > eat,
             arm_l=-0.4, arm_r=lerp(0.3, 1.9, eo(prog(u, give - 0.6, give))) if hold else 0.3, sit=0.0, brow_up=30 * (u < give))
    pb["y"] -= 8 * math.sin(t * 20) * (u < give)
    w.append(X(pb))
    if hold:
        hx, hy = hand_pos(pb, 1)
        ui.append(lambda c: apple(c, hx + 20, hy - 10, 0.7))
    if u > eat:
        ui.append(lambda c: hearts_burst(c, t, ST[7] + eat, 600, 700, 8))
        SCR.append(lambda c: wobble_text(c, "MAMPF!", 680, 720, 140 * pop_in(u, eat), RED, t, sw=16))
    elif u > F(7, 0.1):
        SCR.append(lambda c: wobble_text(c, "HAHA!", 300, 760, 110 * pop_in(u, F(7, 0.1)), YEL, t, sw=14))
    label(u, t, give, "ER WILL GAR NICHT FRESSEN…", "NUR DEN PAUSENAPFEL!", rgb("FF6B6B"), a_size=80, b_size=92)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.92, 1.05, eio(prog(u, 0, d))), fx=lerp(480, 540, eio(prog(u, 0, d))), fy=1150))


def S8(t, u, d):
    """Krümel! Mit Bob auf dem Rücken von Insel zu Insel."""
    w, ui = [], []
    nm = F(8, 0.25)
    w.append(lambda c: (sky(c, JSKY1, JSKY2), c.rectangle(-900, FLOOR, W + 1800, H + 900), c.set_source_rgb(*JSKY2), c.fill()))
    w.append(lambda c: glow(c, 780, 260, 220, (0.8, 0.6, 1.0), 0.8) or swirl(c, 780, 260, 110, 110, t))
    # Inseln scrollen
    off = u * 420
    isl = [(k * 520 - off, 1500 + 100 * math.sin(k * 1.7), 1.25) for k in range(-1, 6)]
    for ix, iy, isz in isl:
        w.append(lambda c, ix=ix, iy=iy, isz=isz: island(c, ix % 2600 - 500, iy, isz, t, ix))
    hop = (u * 1.25) % 1
    cx = 540; cy = 1430 - 300 * math.sin(hop * math.pi)
    ds = 0.45
    w.append(lambda c: dino(c, cx, cy, ds, t, dirn=1, mouth=0.5, run=0.4 if hop < 0.1 or hop > 0.9 else 0.0, happy=True, rot=-0.15 + 0.3 * hop))
    bx, by = dino_back(cx, cy, ds, 1)
    pb = bob(x=bx, y=by + 50, s=0.4, look=(1, -0.3), mouth="grin", ma=1.4, happy=True, arm_l=-2.6, arm_r=2.6, sit=0.6, leg_l=1.0, leg_r=-1.0)
    w.append(X(pb))
    ui.append(lambda c: [sparkle(c, cx - 200 - 60 * k, cy - 100 + 30 * math.sin(t * 5 + k), 24 - 3 * k, 1 - k / 6) for k in range(6)])
    if u < nm + 0.6:
        SCR.append(lambda c: wobble_text(c, "KRÜMEL!", 540, 720, 140 * pop_in(u, F(8, 0.1)), rgb("7BE495"), t, sw=16))
    label(u, t, nm, "SEIN NAME: KRÜMEL!", "VON INSEL ZU INSEL!", rgb("7BE495"))
    return dict(world=w, ui=ui, cam=dict(z=0.95, fx=540, fy=1030))


def S9(t, u, d):
    """Der Wirbel am Himmel wird kleiner."""
    w, ui = [], []
    cl = F(9, 0.55)
    pr = lerp(1.0, 0.45, eio(prog(u, 0.2, d)))
    w.append(lambda c: jungle(c, t, por=pr, pory=720, porx=540, dark=0.3 * prog(u, cl, d)))
    pb = bob(x=420, y=FLOOR + 420, s=0.45, look=(0.4, -1), mouth="o", ma=1.4, es=1.5, arm_l=-0.4, arm_r=2.5, brow_up=35)
    w.append(lambda c: dino(c, 760, FLOOR + 420, 0.55, t, dirn=-1, look=(-0.3, -1), mouth=0.3))
    w.append(X(pb))
    ui.append(lambda c: [line(c, [(540 + math.cos(k * 0.8) * 520 * (1 - ((t * 0.8 + k / 8) % 1)), 720 + math.sin(k * 0.8) * 520 * (1 - ((t * 0.8 + k / 8) % 1))),
                                  (540 + math.cos(k * 0.8) * 600 * (1 - ((t * 0.8 + k / 8) % 1)), 720 + math.sin(k * 0.8) * 600 * (1 - ((t * 0.8 + k / 8) % 1)))], 10, WHITE, 0.6)
                         for k in range(8)])
    if u > cl:
        SCR.append(lambda c: wobble_text(c, "NEIN!", 540, 900, 130 * pop_in(u, cl), RED, t, sw=16))
    label(u, t, cl, "DER WIRBEL SCHRUMPFT…", "DAS PORTAL SCHLIESST SICH!", rgb("C9A8FF"), a_size=90, b_size=80)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.85, 0.95, eio(prog(u, 0, d))), fx=540, fy=lerp(900, 1050, eio(prog(u, 0, d)))))


def S10(t, u, d):
    """Panik-Closeup: für immer hier?!"""
    w, ui = [], []
    ev = F(10, 0.6)
    w.append(lambda c: jungle(c, t, por=0.35, pory=330, porx=800, dark=0.45))
    pb = bob(x=540 + 8 * math.sin(t * 40), y=FLOOR + 520, s=0.62, look=(0.5 * math.sin(t * 6), -0.4), mouth="wavy", ma=1.5, es=1.6, arm_l=-2.6, arm_r=2.6, brow_up=45,
             tears=0.6 * (u > ev), tt=t)
    w.append(X(pb))
    ui.append(lambda c: sweat(c, *head_pos(pb), t, 0.62))
    hb = 1 + 0.12 * abs(math.sin(t * 7))
    if u > ev:
        SCR.append(lambda c: wobble_text(c, "FÜR IMMER?!", 540, 720, 130 * pop_in(u, ev) * hb, RED, t, sw=16))
    label(u, t, ev, "WENN ER ES NICHT SCHAFFT…", "FÜR IMMER HIER!", RED, a_size=86)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.5, 0, 0), 0.35 + 0.25 * abs(math.sin(t * 7)))],
                cam=dict(z=lerp(1.0, 1.2, eio(prog(u, 0, d))), fx=540, fy=lerp(1250, 1330, eio(prog(u, 0, d)))))


def S11(t, u, d):
    """Krümel sprintet mit Bob auf dem Rücken."""
    w, ui = [], []
    go = F(11, 0.15)
    off = u * 1700
    w.append(lambda c: jungle(c, t, off=off, por=0.35, pory=330, porx=860, islands=True))
    cx = 520; cy = FLOOR + 420 - abs(math.sin(t * 9)) * 40
    ds = 0.6
    w.append(lambda c: dino(c, cx, cy, ds, t, dirn=1, mouth=0.4, run=1.2, look=(1, -0.3)))
    bx, by = dino_back(cx, cy, ds, 1)
    pb = bob(x=bx, y=by + 50, s=0.4, look=(1, -0.4), mouth="o", ma=1.5, es=1.4, arm_l=-2.4 + 0.3 * math.sin(t * 9), arm_r=1.8, sit=0.6, leg_l=1.0, leg_r=-1.0, rot=0.15)
    w.append(X(pb))
    ui.append(lambda c: speed_lines(c, t, 1.0, cx=600, cy=1050))
    ui.append(lambda c: [puff(c, t, ST[11] + k * 0.25, cx - 300, FLOOR + 430, 6, (0.85, 0.75, 0.6), 0.5, 120) for k in range(int(u / 0.25) + 1)])
    SCR.append(lambda c: wobble_text(c, "LOS, KRÜMEL!", 540, 720, 120 * pop_in(u, go), rgb("7BE495"), t, sw=16))
    label(u, t, F(11, 0.5), "KRÜMEL RENNT LOS…", "SO SCHNELL ER KANN!", rgb("7BE495"))
    return dict(world=w, ui=ui, cam=dict(z=0.85, fx=600, fy=1050, rot=0.02 * math.sin(t * 14)))


def S12(t, u, d):
    """Riesensprung durch das Portal – Bob kracht ins Klassenzimmer."""
    w, ui = [], []
    jump = F(12, 0.15); thru = F(12, 0.5); crash = F(12, 0.62)
    if u < thru:
        q = prog(u, jump, thru)
        w.append(lambda c: jungle(c, t, por=0.4 - 0.1 * q, pory=420, porx=760))
        dy = -700 * math.sin(min(q, 1) * math.pi * 0.6)
        w.append(lambda c: dino(c, lerp(300, 420, q), FLOOR + 420 + dy * 0.5, 0.6, t, dirn=1, mouth=0.6, run=1.0 if u < jump else 0.0, rot=-0.3 * q))
        bxs = lerp(240, 760, eo(q)); bys = lerp(FLOOR + 100, 420, eo(q))
        pb = bob(x=bxs, y=bys, s=lerp(0.4, 0.2, q), center=True, look=(1, -1), mouth="o", ma=1.6, es=1.4, arm_l=2.9, arm_r=3.0, rot=q * 4)
        pb["lift"] = False
        if u > jump:
            w.append(X(pb))
        SCR.append(lambda c: wobble_text(c, "SPRUNG!", 540, 1300, 140 * pop_in(u, jump), YEL, t, sw=16) if u > jump else None)
        cam = dict(z=lerp(0.85, 1.1, eio(q)), fx=lerp(540, 700, q), fy=lerp(1050, 600, q))
    else:
        w.append(lambda c: classroom(c, t))
        w.append(lambda c: school_desk(c, 560, FLOOR - 120, 520))
        w.extend(classmates(t, look=(0.5, -0.3), mouth="o", ma=1.4, scared=1.0 if u > crash else 0.0))
        w.append(lambda c: ranzen(c, 820, FLOOR + 400, 0.8, t, por=1.0, back_only=True))
        q = prog(u, thru, crash)
        bxs = lerp(820, 560, q); bys = lerp(FLOOR + 150, FLOOR - 250, eo(q)) - 300 * math.sin(q * math.pi)
        pb = bob(x=bxs, y=bys, s=0.45, center=u < crash, look=(0, 1), mouth="o" if u < crash else "wavy", ma=1.5, es=1.5 if u < crash else 1.2, stars=1.0 if u > crash else 0.0,
                 arm_l=-2.6, arm_r=2.6, rot=(1 - q) * 6 if u < crash else 0.0, sx=1 + 0.3 * (u > crash) * (1 - eo(prog(u, crash, crash + 0.3))),
                 sy=1 - 0.3 * (u > crash) * (1 - eo(prog(u, crash, crash + 0.3))), t=t)
        if u >= crash:
            pb["y"] = FLOOR - 150
        w.append(X(pb))
        w.append(lambda c: ranzen(c, 820, FLOOR + 400, 0.8, t, por=1.0, front_only=True, flap=0.0))
        if u > crash:
            ui.append(lambda c: puff(c, t, ST[12] + crash, 560, FLOOR - 160, 14, WHITE, 0.8, 300))
            SCR.append(lambda c: wobble_text(c, "KRACH!", 540, 700, 170 * pop_in(u, crash), RED, t, sw=18))
        cam = dict(z=0.9, fx=560, fy=1050, rot=0.02 * math.sin(t * 30) * (crash < u < crash + 0.5))
    label(u, t, thru, "EIN LETZTER RIESENSPRUNG…", "ZURÜCK IM KLASSENZIMMER!", YEL, a_size=86, b_size=86)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[12] + thru, 0.3, (0.85, 0.7, 1.0))], cam=cam)


def S13(t, u, d):
    """Abschied: kleiner Wirbel im Ranzen, Krümel winkt, Bob weint."""
    w, ui = [], []
    wave = F(13, 0.45); gone = F(13, 0.9)
    pr = lerp(1.0, 0.0, eio(prog(u, wave + 0.6, gone)))
    w.append(lambda c: classroom(c, t))
    pb = bob(x=300, y=FLOOR + 420, s=0.5, look=(1, 0.6), mouth="sad", ma=1.0, es=1.1, tears=0.9, tt=t, arm_l=-0.3,
             arm_r=2.4 + 0.4 * math.sin(t * 8) * (u > wave), brow=0.7)
    w.append(X(pb))

    def bag(c):
        ranzen(c, 720, FLOOR + 430, 1.05, t, por=0.0, back_only=True)
        if pr > 0.01:
            c.save(); c.translate(720, FLOOR + 430 - 1.05 * 440)
            glow(c, 0, -60, 520 * pr, (0.8, 0.6, 1.0), 1.0)
            c.new_path(); c.save(); c.scale(210 * pr, 210 * pr); c.arc(0, -0.6, 1, 0, 2 * math.pi); c.restore(); c.clip()
            swirl(c, 0, -120, 260 * pr, 260 * pr, t)
            c.save(); c.translate(0, 40); c.scale(0.38, 0.38)
            dino(c, 0, 0, 1.0, t, dirn=-1, mouth=0.3, look=(1, -0.3), blink=False)
            c.restore()
            c.restore()
        ranzen(c, 720, FLOOR + 430, 1.05, t, front_only=True, flap=0.0)
    w.append(bag)
    if u > wave and pr > 0.3:
        ui.append(lambda c: say(c, 760, 820, ["Tschüss, Bob!"], pop_in(u, wave), tail=(0, 1), size=58, col=rgb("D8FFD8")))
    if u > gone:
        SCR.append(lambda c: wobble_text(c, "KRÜMEL…", 540, 760, 110 * pop_in(u, gone), rgb("BFD7FF"), t, sw=14))
    label(u, t, wave, "KRÜMEL BLEIBT ZURÜCK…", "BOB WINKT…", rgb("BFD7FF"))
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.05, 0.05, 0.2), 0.45)],
                cam=dict(z=lerp(0.92, 1.12, eio(prog(u, 0, d))), fx=lerp(520, 620, eio(prog(u, 0, d))), fy=1200))


def S14(t, u, d):
    """Die Lehrerin: Bob, wo sind deine Hausaufgaben?"""
    w, ui = [], []
    ask = F(14, 0.3)
    w.append(lambda c: classroom(c, t))
    pt = teacher(x=lerp(1250, 760, eo(prog(u, 0, ask))), y=FLOOR + 380, s=0.62, look=(-1, 0.2), mouth="line" if u < ask else "o", ma=1.0, brow=0.6,
                 arm_l=-0.2, arm_r=0.3 + (u > ask) * 1.6, mirror=True)
    if u < ask:
        walk(pt, t, 10, 0.3)
    w.append(X(pt))
    w.append(lambda c: glasses(c, pt))
    pb = bob(x=290, y=FLOOR + 430, s=0.48, look=(1, -0.3), mouth="wavy", ma=1.2, es=1.3, arm_l=-0.3, arm_r=0.3, brow_up=20)
    w.append(X(pb))
    w.append(lambda c: ranzen(c, 470, FLOOR + 430, 0.55, t, por=0.0, shake=0.6 if u > ask + 0.6 else 0.0))
    if u > ask:
        SCR.append(lambda c: say(c, 640, 640, ["Bob, wo sind deine", "Hausaufgaben?"], pop_in(u, ask), tail=(0.3, 1), size=58, col=rgb("FFE0F0")))
        ui.append(lambda c: sweat(c, *head_pos(pb), t, 0.48))
    label(u, t, ask, "DA FRAGT DIE LEHRERIN…", "WO SIND DIE HAUSAUFGABEN?", TEACH, a_size=86, b_size=78)
    return dict(world=w, ui=ui, cam=dict(z=lerp(1.0, 1.12, eio(prog(u, 0, d))), fx=540, fy=1230))


def S15(t, u, d):
    """TWIST: Krümels Riesenkopf schiebt sich aus dem Ranzen – mit den Hausaufgaben im Maul."""
    w, ui = [], []
    op = F(15, 0.3); pop = F(15, 0.5)
    w.append(lambda c: classroom(c, t))
    sc_ = 1.0 if u > pop else 0.0
    w.extend(classmates(t, look=(0.3, -0.6), mouth="o", ma=1.6, scared=sc_))
    pt = teacher(x=900, y=FLOOR + 380, s=0.62, look=(-1, -0.5), mouth="o", ma=1.0 + 0.8 * (u > pop), es=1.0 + 0.6 * (u > pop), brow_up=40 * (u > pop),
                 arm_l=-0.2 - 2.5 * (u > pop), arm_r=0.3 + 2.4 * (u > pop), mirror=True, rot=0.15 * (u > pop))
    w.append(X(pt)); w.append(lambda c: glasses(c, pt))
    bxx = 560
    w.append(lambda c: ranzen(c, bxx, FLOOR + 470, 0.9, t, por=1.0 if u > op else 0.0, back_only=True, shake=1.0 if op < u < pop else 0.0))
    hq = eback(prog(u, pop, pop + 0.45))

    def head(c):
        if hq <= 0.01:
            return
        c.save(); c.translate(bxx + 20, FLOOR + 470 - 0.9 * 440 - 230 * hq); c.scale(1.15 * hq, 1.15 * hq); c.rotate(-0.1 + 0.05 * math.sin(t * 4))
        rrect(c, -120, 30, 220, 400, 60); fill_out(c, DINO, 9)
        c.translate(-40, 0)
        dino_head(c, mouth=0.75, look=(-0.6, 0.3), item="paper", t=t)
        c.restore()
    w.append(head)
    w.append(lambda c: ranzen(c, bxx, FLOOR + 470, 0.9, t, por=1.0, front_only=True, flap=lerp(1.0, 0.0, eo(prog(u, op - 0.2, op + 0.1)))))
    pb = bob(x=240, y=FLOOR + 450, s=0.46, look=(1, -0.5), mouth="o" if u < pop else "grin", ma=1.5, es=1.4, arm_l=-0.3 - 2.2 * (u > pop), arm_r=1.4 + 1.0 * (u > pop),
             happy=u > pop + 0.8, brow_up=30)
    w.append(X(pb))
    post = [lambda c: flash(c, t, ST[15] + pop, 0.25, (0.85, 0.7, 1.0))]
    if u > pop:
        ui.append(lambda c: puff(c, t, ST[15] + pop, bxx, FLOOR, 14, (0.85, 0.7, 1.0), 0.8, 340))
        SCR.append(lambda c: wobble_text(c, "KRÜMEL?!", 540, 760, 160 * pop_in(u, pop), rgb("7BE495"), t, sw=18))
    label(u, t, pop, "BOB ÖFFNET DEN RANZEN…", "KRÜMEL BRINGT DIE HAUSAUFGABEN!", rgb("7BE495"), a_size=86, b_size=72)
    return dict(world=w, ui=ui, post=post, cam=dict(z=lerp(0.95, 0.85, eio(prog(u, pop, pop + 0.5))), fx=540, fy=lerp(1250, 1100, eio(prog(u, pop, d))),
                                                    rot=0.02 * math.sin(t * 30) * (pop < u < pop + 0.5)))


def S16(t, u, d):
    w, ui = [], []
    schreib = F(16, 0.5)
    folge = F(16, 0.8)
    w.append(lambda c: jungle(c, t, por=0.6, pory=300, porx=780))
    kq = prog(u, 0, 0.3)

    def endcard(c):
        c.set_source_rgba(0.04, 0.08, 0.1, 0.72 * kq); c.paint()
        s1 = max(0.001, eback(prog(u, 0.05, 0.35)))
        text_out(c, "Wohin würde DEIN", 540, 420, 76, WHITE) if s1 > 0.01 else None
        text_out(c, "Ranzen dich", 540, 540, 92 * s1, rgb("C9A8FF"), sw=14)
        text_out(c, "bringen?", 540, 660, 92 * s1, YEL, sw=16)
        s2 = max(0.001, eback(prog(u, 0.4, 0.7)))
        ranzen(c, 340, 1200, 0.45 * s2, t, por=1.0)
        dino(c, 740, 1260, 0.38 * s2, t, dirn=-1, mouth=0.4, happy=True)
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
    return dict(world=w, ui=ui, cam=dict(z=0.85, fx=540, fy=1000), post=[endcard])


FNS = [S0, S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16]
IMPACTS += [(FA(0, 0.35), 0.4), (FA(3, 0.15), 0.5), (FA(5, 0.08), 0.8), (FA(12, 0.62), 0.8), (FA(15, 0.5), 0.6)]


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
        if f:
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
        os.makedirs("stills43", exist_ok=True)
        for ts in sys.argv[2:]:
            render_png(float(ts), f"stills43/f_{float(ts):05.2f}.png")
    elif sys.argv[1] == "st":
        print(ST, DUR)
    else:
        render_range(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
