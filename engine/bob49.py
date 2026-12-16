#!/usr/bin/env python3
"""Was wäre, wenn alle Spielzeuge der Stadt nachts eine Rettungsmission starten? (>60 s)

Neu: Spielzeugroboter Blinki (Antennen-Alarmlicht, Brust-Knopf), alter Teddy Brummi (Flicken, ein Auge fehlt,
später roter Knopf-Auge), Müllwagen vor Bobs Hausfassade, Spielzeug-Feuerwehrauto mit Wasserstrahl,
Gummi-Dino, Ballerina mit Tutu, 100 Bauklötze, riesiger Papierflieger über nächtlicher Skyline,
Schrottplatz mit Flutlicht + Müllbergen, Bagger mit Glotz-Scheinwerfern, Polaroid-Foto,
Spielzeugeisenbahn im Sonnenaufgang, Funkgerät-Twist: Bob war der Chef der Mission."""
import sys, os, math, random, subprocess
import cairo
import bob as B
from bob import (W, H, FPS, FLOOR, rgb, clamp, lerp, prog, eo, ei, eio, eback, bob, walk, draw_bob,
                 sparkle, heart, text_out, rrect, fill_out, line, background, head_pos, hearts_burst,
                 star, OUT, WHITE, YEL, GOLD, GREEN, GREY, RED, BLUE, PINK, TEAR, SKIN, FONT)
from bob12 import vignette
from bob13 import flash, moon
from bob14 import say, pop_in, wobble_text
from bob25 import lerp_c
from bob34 import bed, blanket, zzz, block
from bob35 import sky, stars, town, puff
from bob21 import bedroom
from bob43 import dino
from bob41 import speed_lines
from bob44 import confetti, glow

try:
    from vo49_segments import SEGS
except Exception:
    SEGS = [(i * 4.0, i * 4.0 + 3.8) for i in range(17)]

NS = len(SEGS)
PADS = [0.6] * (NS - 1) + [1.8]
VO_DELAY = 0.05
ST = [0.0]
for (a, b), pd in zip(SEGS, PADS):
    ST.append(round(ST[-1] + (b - a) + pd, 2))
DUR = ST[-1]


def F(i, f):
    return VO_DELAY + f * (SEGS[i][1] - SEGS[i][0])


def FA(i, f):
    return ST[i] + F(i, f)


NIGHTSKY = rgb("141A3C"); NIGHT2 = rgb("2C3570")
RB = rgb("7FA7C9"); RB2 = rgb("5B7FA0"); RB3 = rgb("3F5B78"); RBH = rgb("A9C7E0")
TB = rgb("B9824E"); TB2 = rgb("E2B98A"); PATCH = rgb("5DADE2")
BALL = rgb("FF9EC7"); TUTU = rgb("FFD1E6")
TRUCKG = rgb("2E9E5B"); TRUCKG2 = rgb("237A46")
YELB = rgb("F4B400"); YELB2 = rgb("D99A00")
TOYC = [rgb("E74C3C"), rgb("3498DB"), rgb("F1C40F"), rgb("9B59B6"), rgb("1ABC9C"), rgb("E67E22")]
LET = "BOBTEAM"


# ------------------------------------------------------------------ Figuren
def robot(c, x, y, s, t, look=(0, 0), alarm=0.0, arm_l=0.25, arm_r=0.25, happy=False, mouth="smile", button=True,
          step=None, wink=0.0, blink=1.0, mirror=False, rot=0.0, eyes_on=1.0, es=1.0):
    """Blinki: Spielzeugroboter. Ursprung = Füße. s=1 ≈ 490 px hoch."""
    if s <= 0.01:
        return
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s * (-1 if mirror else 1), s)
    for k, lx in enumerate((-45, 45)):
        dy = -abs(math.sin(step + k * math.pi / 2)) * 28 if step is not None else 0
        rrect(c, lx - 22, -95 + dy, 44, 75, 10); fill_out(c, RB2, 6)
        rrect(c, lx - 38, -30 + dy, 76, 32, 13); fill_out(c, RB3, 6)
    for side, a in ((-1, arm_l), (1, arm_r)):
        x0 = side * 92; y0 = -205; L = 105
        ex = x0 + side * math.sin(a) * L; ey = y0 + math.cos(a) * L
        line(c, [(x0, y0), (ex, ey)], 26, OUT); line(c, [(x0, y0), (ex, ey)], 14, RB2)
        c.new_path(); c.arc(ex, ey, 22, 0, 2 * math.pi); fill_out(c, RB3, 6)
    rrect(c, -92, -245, 184, 165, 28); fill_out(c, RB, 8)
    rrect(c, -58, -222, 116, 64, 14); c.set_source_rgb(*rgb("2C3E50")); c.fill()
    for k, col in enumerate((GREEN, YEL, rgb("FF6B6B"))):
        on = math.sin(t * 6 + k * 2.1) > -0.2
        c.new_path(); c.arc(-30 + k * 30, -190, 10, 0, 2 * math.pi); c.set_source_rgba(*col, 1.0 if on else 0.3); c.fill()
    if button:
        c.new_path(); c.arc(0, -118, 20, 0, 2 * math.pi); fill_out(c, RED, 5)
        c.new_path(); c.arc(-6, -124, 6, 0, 2 * math.pi); c.set_source_rgba(1, 1, 1, 0.8); c.fill()
    else:
        c.new_path(); c.arc(0, -118, 20, 0, 2 * math.pi); fill_out(c, rgb("1B2633"), 5)
    rrect(c, -26, -268, 52, 28, 6); fill_out(c, RB2, 5)
    rrect(c, -108, -415, 216, 155, 42); fill_out(c, RBH, 8)
    for side in (-1, 1):
        c.new_path(); c.arc(side * 110, -338, 20, 0, 2 * math.pi); fill_out(c, RB2, 6)
    # Augen
    for k, ex in enumerate((-46, 46)):
        winked = wink > 0.5 and k == 1
        if eyes_on < 0.5:
            c.new_path(); c.arc(ex, -345, 34 * es, 0, 2 * math.pi); fill_out(c, rgb("33475E"), 6)
            continue
        if happy or winked:
            c.new_path(); c.arc(ex, -335, 26, math.pi * 1.1, math.pi * 1.9); c.set_source_rgb(*OUT); c.set_line_width(9); c.stroke()
            continue
        glow(c, ex, -345, 70, (0.6, 0.9, 1.0), 0.35 * eyes_on)
        c.save(); c.translate(ex, -345); c.scale(1, max(0.1, blink))
        c.new_path(); c.arc(0, 0, 34 * es, 0, 2 * math.pi); fill_out(c, WHITE, 6)
        c.new_path(); c.arc(look[0] * 12, look[1] * 10, 15, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
        c.new_path(); c.arc(look[0] * 12 - 5, look[1] * 10 - 6, 5, 0, 2 * math.pi); c.set_source_rgb(*WHITE); c.fill()
        c.restore()
    if mouth == "smile":
        c.new_path(); c.arc(0, -305, 32, 0.15 * math.pi, 0.85 * math.pi); c.set_source_rgb(*OUT); c.set_line_width(8); c.stroke()
    elif mouth == "o":
        c.new_path(); c.arc(0, -288, 17, 0, 2 * math.pi); fill_out(c, rgb("2C3E50"), 5)
    elif mouth == "frown":
        c.new_path(); c.arc(0, -270, 28, 1.15 * math.pi, 1.85 * math.pi); c.set_source_rgb(*OUT); c.set_line_width(8); c.stroke()
    elif mouth == "line":
        line(c, [(-28, -290), (28, -290)], 8)
    elif mouth == "grid":
        rrect(c, -42, -300, 84, 26, 8); fill_out(c, rgb("2C3E50"), 5)
        for k in range(1, 4):
            line(c, [(-42 + k * 21, -300), (-42 + k * 21, -274)], 4, RBH)
    line(c, [(0, -415), (0, -470)], 9)
    on = alarm > 0 and math.sin(t * 16) > 0
    bc = rgb("FF2D3D") if on else (rgb("FF8A8A") if alarm > 0 else rgb("FFE14D"))
    if on:
        glow(c, 0, -484, 170, (1, 0.15, 0.15), 0.9 * alarm)
    c.new_path(); c.arc(0, -484, 21, 0, 2 * math.pi); fill_out(c, bc, 6)
    c.restore()


def robot_hand(x, y, s, side, a, mirror=False):
    m = -1 if mirror else 1
    x0 = side * 92; L = 120
    return x + s * m * (x0 + side * math.sin(a) * L), y + s * (-205 + math.cos(a) * L)


def brummi(c, x, y, s, t, rot=0.0, eye2="ok", mouth="smile", tears=0.0, sad=0.0, arm_l=0.0, arm_r=0.0, happy=False, blink=1.0, dirt=0.0, glint=0.0):
    """Teddy Brummi, alt mit Flicken. Ursprung = Sitzfläche. s=1 ≈ 290 px."""
    if s <= 0.01:
        return
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    for side, a in ((-1, arm_l), (1, arm_r)):
        c.save(); c.translate(side * 60, -140); c.rotate(-side * (0.5 + a))
        c.new_path(); c.save(); c.translate(0, 45); c.scale(26, 50); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); fill_out(c, TB, 6)
        c.restore()
    for side in (-1, 1):
        c.new_path(); c.arc(side * 52, -32, 34, 0, 2 * math.pi); fill_out(c, TB, 6)
        c.new_path(); c.arc(side * 56, -26, 18, 0, 2 * math.pi); c.set_source_rgb(*TB2); c.fill()
    c.new_path(); c.arc(0, -100, 74, 0, 2 * math.pi); fill_out(c, TB, 7)
    c.new_path(); c.arc(0, -88, 44, 0, 2 * math.pi); c.set_source_rgb(*TB2); c.fill()
    # Flicken
    c.save(); c.translate(-34, -128); c.rotate(0.25)
    rrect(c, -20, -18, 40, 36, 5); fill_out(c, PATCH, 4)
    for k in range(4):
        line(c, [(-24 + k * 14, -22), (-18 + k * 14, -14)], 3)
    c.restore()
    for side in (-1, 1):
        c.new_path(); c.arc(side * 50, -262, 26, 0, 2 * math.pi); fill_out(c, TB, 6)
        c.new_path(); c.arc(side * 50, -262, 13, 0, 2 * math.pi); c.set_source_rgb(*TB2); c.fill()
    c.new_path(); c.arc(0, -205, 66, 0, 2 * math.pi); fill_out(c, TB, 7)
    c.new_path(); c.save(); c.translate(0, -183); c.scale(32, 25); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); c.set_source_rgb(*TB2); c.fill()
    c.new_path(); c.save(); c.translate(0, -195); c.scale(12, 9); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); c.set_source_rgb(*OUT); c.fill()
    if dirt > 0:
        for (dx, dy, r) in ((30, -150, 14), (-50, -60, 18), (40, -40, 12), (-20, -240, 10)):
            c.new_path(); c.arc(dx, dy, r, 0, 2 * math.pi); c.set_source_rgba(0.25, 0.2, 0.15, 0.45 * dirt); c.fill()
    for k, ex in enumerate((-26, 26)):
        kind = "ok" if k == 0 else eye2
        if kind == "none":
            line(c, [(ex - 9, -231), (ex + 9, -213)], 4); line(c, [(ex - 9, -213), (ex + 9, -231)], 4)
            c.new_path(); c.move_to(ex + 4, -214); c.curve_to(ex + 14, -195, ex - 4, -185, ex + 8, -168)
            c.set_source_rgb(*OUT); c.set_line_width(2.5); c.stroke()
            continue
        if kind == "button":
            c.new_path(); c.arc(ex, -222, 16, 0, 2 * math.pi); fill_out(c, RED, 4)
            for (hx, hy) in ((-5, -5), (5, -5), (-5, 5), (5, 5)):
                c.new_path(); c.arc(ex + hx, -222 + hy, 2.6, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
            if glint > 0:
                sparkle(c, ex + 14, -236, 26 * glint, glint)
            continue
        if happy:
            c.new_path(); c.arc(ex, -216, 11, math.pi * 1.1, math.pi * 1.9); c.set_source_rgb(*OUT); c.set_line_width(5); c.stroke()
            continue
        c.save(); c.translate(ex, -222); c.scale(1, max(0.1, blink))
        c.new_path(); c.arc(0, 0, 11, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
        c.new_path(); c.arc(-3.5, -3.5, 3.5, 0, 2 * math.pi); c.set_source_rgb(*WHITE); c.fill()
        c.restore()
    if sad > 0:
        line(c, [(-42, -238), (-12, -246 - 8 * sad)], 5); line(c, [(42, -238), (12, -246 - 8 * sad)], 5)
    if mouth == "smile":
        c.new_path(); c.arc(0, -180, 15, 0.15 * math.pi, 0.85 * math.pi); c.set_source_rgb(*OUT); c.set_line_width(5); c.stroke()
    elif mouth == "sad":
        c.new_path(); c.arc(0, -160, 14, 1.2 * math.pi, 1.8 * math.pi); c.set_source_rgb(*OUT); c.set_line_width(5); c.stroke()
    elif mouth == "o":
        c.new_path(); c.arc(0, -170, 8, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
    if tears > 0:
        for k, ex in enumerate((-26, 26)):
            if k == 1 and eye2 == "none":
                continue
            ph = (t * 1.1 + k * 0.45) % 1
            c.new_path(); c.arc(ex - 4, -210 + ph * 110, 7, 0, 2 * math.pi); c.set_source_rgba(*TEAR, tears * (1 - ph)); c.fill()
    c.restore()


def ballerina(c, x, y, s, t, spin=0.0, arm_up=1.0, look=(0, 0), mouth="smile", happy=True, es=1.0, leg=0.0):
    sx = math.cos(spin)
    p = bob(x=x, y=y, s=s, body=BALL, sx=max(0.18, abs(sx)), mirror=sx < 0, bow=True,
            arm_l=-(2.6 * arm_up + 0.3 * (1 - arm_up)), arm_r=2.6 * arm_up + 0.3 * (1 - arm_up),
            leg_r=1.3 * leg, happy=happy, mouth=mouth, look=look, t=t, es=es, blush=0.5)
    draw_bob(c, p)
    c.save(); c.translate(x, y - 175 * s); c.scale(max(0.18, abs(sx)) * s, s)
    c.new_path(); c.save(); c.scale(165, 40); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); fill_out(c, TUTU, 7)
    for k in range(-3, 4):
        c.new_path(); c.arc(k * 42, 18, 22, 0, math.pi); c.set_source_rgba(1, 1, 1, 0.5); c.set_line_width(4); c.stroke()
    c.restore()


def ftruck(c, x, y, s, t, mirror=False, drive=0.0, look=(1, 0), happy=False, alarm=True):
    """Spielzeug-Feuerwehrauto mit Gesicht in der Scheibe. Ursprung = Boden-Mitte."""
    c.save(); c.translate(x, y); c.scale(s * (-1 if mirror else 1), s)
    rrect(c, -220, -195, 290, 135, 18); fill_out(c, RED, 8)
    rrect(c, -205, -150, 260, 22, 6); c.set_source_rgb(*WHITE); c.fill()
    for yy in (-218, -245):
        line(c, [(-212, yy), (55, yy)], 7, GREY)
    for k in range(8):
        line(c, [(-200 + k * 34, -245), (-200 + k * 34, -218)], 5, GREY)
    line(c, [(-80, -218), (-80, -195)], 8, GREY)
    rrect(c, 60, -235, 165, 175, 28); fill_out(c, RED, 8)
    rrect(c, 90, -218, 115, 78, 16); fill_out(c, rgb("BFE6FF"), 6)
    for ex in (122, 172):
        if happy:
            c.new_path(); c.arc(ex, -175, 14, math.pi * 1.1, math.pi * 1.9); c.set_source_rgb(*OUT); c.set_line_width(6); c.stroke()
        else:
            c.new_path(); c.arc(ex, -180, 18, 0, 2 * math.pi); fill_out(c, WHITE, 4)
            c.new_path(); c.arc(ex + look[0] * 6, -180 + look[1] * 5, 8, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
    c.new_path(); c.arc(170, -105, 22, 0.15 * math.pi, 0.85 * math.pi); c.set_source_rgb(*OUT); c.set_line_width(6); c.stroke()
    on = math.sin(t * 14) > 0
    if alarm:
        glow(c, 140, -245, 110, (0.3, 0.5, 1) if on else (1, 0.2, 0.2), 0.7)
    c.new_path(); c.arc(140, -238, 22, math.pi, 2 * math.pi); fill_out(c, BLUE if on else rgb("FF2D3D"), 5)
    rrect(c, -250, -185, 34, 30, 6); fill_out(c, GREY, 5)
    for wx in (-140, 150):
        c.save(); c.translate(wx, -45); c.rotate(t * 8 * drive)
        c.new_path(); c.arc(0, 0, 45, 0, 2 * math.pi); fill_out(c, rgb("2A2A35"), 7)
        c.new_path(); c.arc(0, 0, 18, 0, 2 * math.pi); fill_out(c, GREY, 4)
        line(c, [(-18, 0), (18, 0)], 4)
        c.restore()
    c.restore()


def ftruck_nozzle(x, y, s, mirror=False):
    m = -1 if mirror else 1
    return x + s * m * (-250), y - s * 170


def water_jet(c, x0, y0, x1, y1, k, t, hgt=260):
    if k <= 0.01:
        return
    n = 30
    pts = []
    for j in range(n + 1):
        u = k * j / n
        pts.append((lerp(x0, x1, u) + 6 * math.sin(t * 30 + j), lerp(y0, y1, u) - hgt * math.sin(math.pi * u)))
    line(c, pts, 34, rgb("4FA3E0"), 0.85)
    line(c, pts, 14, rgb("D6F0FF"), 0.9)
    if k >= 0.99:
        r = random.Random(int(t * 20))
        for j in range(10):
            a = r.uniform(-math.pi, 0); d = r.uniform(30, 130)
            c.new_path(); c.arc(x1 + math.cos(a) * d, y1 + math.sin(a) * d * 0.7, r.uniform(6, 14), 0, 2 * math.pi)
            c.set_source_rgba(0.7, 0.9, 1, 0.8); c.fill()


def gtruck(c, x, y, s, t, drive=0.0):
    """Müllwagen. Ursprung = Boden-Mitte. Einwurf-Öffnung oben hinten."""
    c.save(); c.translate(x, y); c.scale(s, s)
    rrect(c, -380, -370, 480, 290, 26); fill_out(c, TRUCKG, 9)
    for k in range(4):
        line(c, [(-360 + k * 115, -350), (-360 + k * 115, -100)], 6, TRUCKG2)
    rrect(c, -360, -385, 200, 30, 10); fill_out(c, rgb("1B3B28"), 6)
    rrect(c, 105, -320, 200, 240, 30); fill_out(c, rgb("F2F2F2"), 9)
    rrect(c, 160, -298, 125, 90, 14); fill_out(c, rgb("BFE6FF"), 6)
    on = math.sin(t * 10) > 0
    c.new_path(); c.arc(205, -322, 20, math.pi, 2 * math.pi); fill_out(c, rgb("FF9F1C") if on else rgb("B36B00"), 5)
    if on:
        glow(c, 205, -330, 120, (1, 0.6, 0.1), 0.6)
    rrect(c, -390, -110, 700, 40, 10); fill_out(c, rgb("555566"), 6)
    for wx in (-260, -90, 200):
        c.save(); c.translate(wx, -60); c.rotate(t * 7 * drive)
        c.new_path(); c.arc(0, 0, 58, 0, 2 * math.pi); fill_out(c, rgb("22222C"), 8)
        c.new_path(); c.arc(0, 0, 22, 0, 2 * math.pi); fill_out(c, GREY, 5)
        line(c, [(-22, 0), (22, 0)], 5)
        c.restore()
    c.restore()


def gtruck_hatch(x, y, s):
    return x - 260 * s, y - 385 * s


def excavator(c, x, y, s, t, reach=0.0, bite=0.0, lights=1.0, shake=0.0, angry=1.0):
    """Bagger, Arm nach links. Ursprung = Boden-Mitte."""
    c.save(); c.translate(x + shake * 10 * math.sin(t * 55), y); c.scale(s, s)
    rrect(c, -235, -105, 470, 105, 52); fill_out(c, rgb("3A3A48"), 8)
    for k in range(-3, 4):
        lx = ((k * 66 + t * 40 * 0) % 470) - 235
        line(c, [(k * 66, -105), (k * 66 + 8, -96)], 6, GREY)
    for wx in (-160, -55, 55, 160):
        c.new_path(); c.arc(wx, -52, 30, 0, 2 * math.pi); fill_out(c, GREY, 5)
    rrect(c, -120, -140, 240, 42, 10); fill_out(c, rgb("2A2A33"), 6)
    rrect(c, 70, -320, 125, 185, 20); fill_out(c, YELB2, 8)
    rrect(c, -175, -345, 300, 215, 24); fill_out(c, YELB, 8)
    rrect(c, -155, -322, 150, 120, 16); fill_out(c, rgb("1E2A3A"), 6)
    line(c, [(130, -345), (130, -420)], 16)
    if shake > 0:
        for k in range(3):
            ph = (t * 1.5 + k / 3) % 1
            c.new_path(); c.arc(130 + 40 * ph, -440 - ph * 200, 24 + 30 * ph, 0, 2 * math.pi); c.set_source_rgba(0.3, 0.3, 0.32, 0.7 * (1 - ph)); c.fill()
    for lx in (-135, -60):
        c.new_path(); c.arc(lx, -372, 30, 0, 2 * math.pi); fill_out(c, rgb("2A2A33"), 6)
        lc = lerp_c(rgb("444444"), rgb("FFF3A0"), lights)
        c.new_path(); c.arc(lx, -372, 21, 0, 2 * math.pi); c.set_source_rgb(*lc); c.fill()
        if lights > 0.05:
            glow(c, lx, -372, 170, (1, 0.95, 0.6), 0.55 * lights)
            c.new_path(); c.arc(lx - 6, -372, 8, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
        if angry > 0:
            sg = 1 if lx < -100 else -1
            c.new_path(); c.move_to(lx - 34, -400 - 10 * sg * 0); c.line_to(lx + 34, -400); c.line_to(lx + 34 * sg, -372 - 4); c.close_path()
            c.set_source_rgb(*YELB); c.fill()
    P0 = (-120, -270)
    a1 = lerp(-2.0, -2.75, reach); L1 = 380
    P1 = (P0[0] + L1 * math.cos(a1), P0[1] + L1 * math.sin(a1))
    a2 = lerp(1.7, 2.3, reach); L2 = 320
    P2 = (P1[0] + L2 * math.cos(a2), P1[1] + L2 * math.sin(a2))
    line(c, [(-60, -230), ((P0[0] + P1[0]) / 2, (P0[1] + P1[1]) / 2)], 16, GREY)
    line(c, [P0, P1], 74); line(c, [P0, P1], 58, YELB)
    line(c, [P1, P2], 56); line(c, [P1, P2], 42, YELB2)
    c.new_path(); c.arc(*P1, 26, 0, 2 * math.pi); fill_out(c, GREY, 5)
    c.save(); c.translate(*P2); c.rotate(a2 - 1.3 + bite * 0.9)
    c.new_path(); c.move_to(0, 0); c.line_to(-120, 30); c.line_to(-140, 125); c.line_to(-40, 160); c.line_to(35, 60); c.close_path(); fill_out(c, YELB, 7)
    for k in range(4):
        q = k / 3; bx = lerp(-140, -40, q); by = lerp(125, 160, q)
        c.new_path(); c.move_to(bx - 12, by - 4); c.line_to(bx + 4, by + 34); c.line_to(bx + 14, by); c.close_path(); fill_out(c, GREY, 4)
    c.restore()
    c.new_path(); c.arc(*P0, 24, 0, 2 * math.pi); fill_out(c, GREY, 5)
    c.restore()
    return (x + s * P2[0], y + s * P2[1])


def big_plane(c, x, y, s, rot, riders=None):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    c.new_path(); c.move_to(430, 0); c.line_to(-380, -190); c.line_to(-250, 0); c.close_path(); fill_out(c, WHITE, 8)
    line(c, [(430, 0), (-250, 0)], 5, rgb("B8C4D6"))
    c.restore()
    if riders:
        riders(c)
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    c.new_path(); c.move_to(430, 0); c.line_to(-250, 0); c.line_to(-380, 110); c.close_path(); fill_out(c, rgb("DDE6F2"), 8)
    c.restore()


def toy_train(c, x, y, s, t, riders=None, drive=1.0):
    c.save(); c.translate(x, y); c.scale(s, s)
    for k in range(4):
        ph = (t * 1.3 + k / 4) % 1
        c.new_path(); c.arc(175 - 260 * ph, -330 - 140 * ph, 26 + 40 * ph, 0, 2 * math.pi); c.set_source_rgba(1, 1, 1, 0.7 * (1 - ph)); c.fill()
    rrect(c, -20, -205, 255, 145, 60); fill_out(c, RED, 8)
    rrect(c, 150, -300, 52, 100, 8); fill_out(c, rgb("2A2A35"), 7)
    rrect(c, 136, -318, 80, 28, 8); fill_out(c, rgb("2A2A35"), 6)
    c.new_path(); c.arc(80, -205, 30, math.pi, 2 * math.pi); fill_out(c, GOLD, 6)
    rrect(c, -160, -310, 150, 250, 18); fill_out(c, rgb("C0392B"), 8)
    rrect(c, -180, -330, 190, 34, 10); fill_out(c, rgb("2A2A35"), 6)
    rrect(c, -135, -285, 100, 72, 12); fill_out(c, rgb("FFE9A6"), 6)
    c.new_path(); c.move_to(235, -70); c.line_to(295, -10); c.line_to(235, -10); c.close_path(); fill_out(c, GOLD, 6)
    c.restore()
    if riders:
        riders(c)
    c.save(); c.translate(x, y); c.scale(s, s)
    for k, (wx, col) in enumerate(((-410, BLUE), (-760, rgb("F1C40F")))):
        line(c, [(wx + 150, -70), (wx + 190, -70)], 10)
        rrect(c, wx - 150, -195, 300, 140, 18); fill_out(c, col, 8)
        for j in range(3):
            star(c, wx - 80 + j * 80, -125, 18, t + j, WHITE, 0.7)
        for ww in (wx - 90, wx + 90):
            c.save(); c.translate(ww, -45); c.rotate(t * 10 * drive)
            c.new_path(); c.arc(0, 0, 40, 0, 2 * math.pi); fill_out(c, rgb("2A2A35"), 7)
            line(c, [(-16, 0), (16, 0)], 5, GREY)
            c.restore()
    line(c, [(-160, -70), (-120, -70)], 10)
    for wx, r in ((-85, 52), (70, 40), (175, 40)):
        c.save(); c.translate(wx, -45 - (52 - r) * 0); c.rotate(t * 10 * drive)
        c.new_path(); c.arc(0, 0, r, 0, 2 * math.pi); fill_out(c, rgb("2A2A35"), 7)
        c.new_path(); c.arc(0, 0, r * 0.35, 0, 2 * math.pi); fill_out(c, GOLD, 4)
        c.restore()
    ang = t * 10 * drive
    line(c, [(-85 + 30 * math.cos(ang), -45 + 30 * math.sin(ang)), (70 + 22 * math.cos(ang), -45 + 22 * math.sin(ang))], 10, GREY)
    c.restore()


def wagon_pos(x, y, s, k):
    return x + s * (-410 if k == 0 else -760), y - s * 190


def walkie(c, x, y, s, rot, led=1.0, t=0.0):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    line(c, [(30, -80), (30, -190)], 14)
    rrect(c, -50, -95, 100, 190, 18); fill_out(c, rgb("2A2D3A"), 7)
    for k in range(4):
        line(c, [(-30, -60 + k * 18), (30, -60 + k * 18)], 5, rgb("555A6E"))
    rrect(c, -30, 20, 60, 40, 8); c.set_source_rgb(*rgb("6FD3A8")); c.fill()
    on = led > 0 and math.sin(t * 9) > -0.3
    c.new_path(); c.arc(-25, -75, 9, 0, 2 * math.pi); c.set_source_rgb(*(GREEN if on else rgb("2E6B4A"))); c.fill()
    if on:
        glow(c, -25, -75, 60, (0.3, 1, 0.5), 0.7)
    c.restore()


def polaroid(c, x, y, s, rot, t):
    if s <= 0.01:
        return
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    rrect(c, -200, -230, 400, 470, 10); fill_out(c, rgb("FFFDF5"), 8)
    c.rectangle(-170, -200, 340, 340); c.set_source_rgb(*rgb("2A3666")); c.fill()
    c.save(); c.rectangle(-170, -200, 340, 340); c.clip()
    c.new_path(); c.arc(110, -140, 30, 0, 2 * math.pi); c.set_source_rgb(*rgb("FFF4C2")); c.fill()
    rrect(c, -170, 40, 340, 120, 10); c.set_source_rgb(*rgb("5E7CE2")); c.fill()
    p = bob(x=-30, y=95, s=0.32, sit=1.0, happy=True, mouth="smile", blink=0.1, arm_l=-1.4, arm_r=1.6, t=t, head_rot=-0.15)
    draw_bob(c, p)
    brummi(c, 40, 40, 0.42, t, rot=0.15, happy=True, arm_l=0.6, arm_r=0.6)
    rrect(c, -170, 60, 340, 110, 10); fill_out(c, rgb("5E7CE2"), 5)
    for k in range(3):
        heart(c, -110 + k * 110, -120 + 15 * math.sin(t * 3 + k), 0.35, PINK, 0.9)
    c.restore()
    text_out(c, "Bob + Brummi", 0, 205, 40, OUT, sw=0)
    c.restore()


def clock(c, x, y, r, t, hh=0.0):
    c.new_path(); c.arc(x, y, r, 0, 2 * math.pi); fill_out(c, rgb("FFF8E1"), 8)
    for k in range(12):
        a = k * math.pi / 6
        line(c, [(x + math.sin(a) * r * 0.78, y - math.cos(a) * r * 0.78), (x + math.sin(a) * r * 0.9, y - math.cos(a) * r * 0.9)], 5)
    line(c, [(x, y), (x + math.sin(hh) * r * 0.5, y - math.cos(hh) * r * 0.5)], 10)
    line(c, [(x, y), (x, y - r * 0.75)], 7)
    c.new_path(); c.arc(x, y, 9, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()


def notes(c, x, y, t, a=1.0, col=YEL):
    for k in range(4):
        ph = (t * 0.9 + k / 4) % 1
        nx = x + 90 * ph + 30 * math.sin(t * 4 + k); ny = y - 260 * ph
        c.new_path(); c.save(); c.translate(nx, ny); c.rotate(-0.3); c.scale(1.3, 1); c.arc(0, 0, 14, 0, 2 * math.pi); c.restore()
        c.set_source_rgba(*col, a * (1 - ph)); c.fill()
        line(c, [(nx + 16, ny), (nx + 16, ny - 50)], 5, col, a * (1 - ph))


# ------------------------------------------------------------------ Orte
def kidroom(c, t, night=1.0, sunrise=0.0, sill=True):
    bedroom(c, t, night=night, moon=True, sunrise=sunrise)
    if sill:
        rrect(c, 590, 935, 370, 28, 6); fill_out(c, rgb("6A4424"), 6)


def sleeping_bob(w, t, eyes=0.08, smile=True, **kw):
    w.append(lambda c: bed(c, 300))
    p = bob(x=240, y=FLOOR - 250, s=0.5, sit=1.0, look=(0.3, 0), blink=eyes, mouth="smile" if smile else "o", ma=0.6,
            arm_l=-0.3, arm_r=0.3, t=t, **kw)
    w.append(lambda c: draw_bob(c, p))
    w.append(lambda c: blanket(c, 300, breathe=math.sin(t * 2.2)))
    return p


def house_front(c, t):
    sky(c, NIGHTSKY, NIGHT2); stars(c, t, 1.0, seed=21)
    moon(c, 900, 200, 80)
    c.rectangle(-400, 300, W + 800, 1100); c.set_source_rgb(*rgb("8C5A4A")); c.fill()
    for j in range(16):
        for i in range(-3, 14):
            off = 60 if j % 2 else 0
            c.rectangle(i * 120 + off, 300 + j * 60, 112, 52); c.set_source_rgba(0, 0, 0, 0.12); c.fill()
    c.new_path(); c.move_to(-400, 300); c.line_to(540, 40); c.line_to(1480, 300); c.close_path(); fill_out(c, rgb("5D3A33"), 8)
    rrect(c, 380, 440, 320, 320, 10); fill_out(c, rgb("6A4424"), 10)
    c.rectangle(400, 460, 280, 280); c.set_source_rgb(*rgb("FFD27A")); c.fill()
    glow(c, 540, 600, 300, (1, 0.85, 0.45), 0.5)
    line(c, [(540, 460), (540, 740)], 9, rgb("6A4424")); line(c, [(400, 600), (680, 600)], 9, rgb("6A4424"))
    rrect(c, 360, 760, 360, 30, 6); fill_out(c, rgb("6A4424"), 6)
    for wx in (120, 960):
        rrect(c, wx - 110, 470, 220, 260, 10); fill_out(c, rgb("2A2D4A"), 8)
    # Gehweg + Straße
    c.rectangle(-400, 1380, W + 800, 80); c.set_source_rgb(*rgb("8A8FA8")); c.fill()
    line(c, [(-400, 1380), (W + 400, 1380)], 6)
    c.rectangle(-400, 1460, W + 800, 900); c.set_source_rgb(*rgb("3B3F55")); c.fill()
    for k in range(-2, 8):
        rrect(c, k * 260 - (t * 0) % 260, 1800, 140, 20, 6); c.set_source_rgba(1, 1, 1, 0.6); c.fill()


def lamp_street(c, t):
    sky(c, NIGHTSKY, rgb("39307A")); stars(c, t, 1.0, seed=5)
    r = random.Random(3)
    for k in range(-1, 9):
        hh = 380 + r.randint(0, 300)
        x0 = k * 150
        c.rectangle(x0, FLOOR - 60 - hh, 140, hh + 60); c.set_source_rgb(*rgb("262C5A")); c.fill()
        for wy in range(FLOOR - 20 - hh, FLOOR - 120, 80):
            if r.random() < 0.45:
                c.rectangle(x0 + 30, wy, 32, 40); c.set_source_rgba(1, 0.88, 0.5, 0.85); c.fill()
                c.rectangle(x0 + 80, wy, 32, 40); c.set_source_rgba(1, 0.88, 0.5, 0.5 * r.random()); c.fill()
    c.rectangle(-500, FLOOR - 60, W + 1000, H); c.set_source_rgb(*rgb("5B5F78")); c.fill()
    for j in range(8):
        for i in range(-4, 14):
            off = 45 if j % 2 else 0
            rrect(c, i * 90 + off, FLOOR - 50 + j * 56, 82, 48, 14); c.set_source_rgba(1, 1, 1, 0.07); c.fill()
    line(c, [(-500, FLOOR - 60), (W + 500, FLOOR - 60)], 6)
    lx = 960
    c.new_path(); c.move_to(lx - 30, 660); c.line_to(lx - 330, FLOOR - 60); c.line_to(lx + 270, FLOOR - 60); c.line_to(lx + 30, 660); c.close_path()
    c.set_source_rgba(1, 0.9, 0.55, 0.12); c.fill()
    line(c, [(lx, FLOOR - 60), (lx, 640)], 22, rgb("2A2D3A"))
    rrect(c, lx - 60, 590, 120, 70, 20); fill_out(c, rgb("2A2D3A"), 7)
    glow(c, lx, 650, 260, (1, 0.9, 0.55), 0.9)
    c.new_path(); c.arc(lx, 650, 30, 0, math.pi); c.set_source_rgb(*rgb("FFF3B0")); c.fill()


def flight_bg(c, t, off):
    sky(c, NIGHTSKY, rgb("3A2F7A")); stars(c, t, 1.0, seed=31, n=50)
    moon(c, 820, 360, 140)
    for k in range(6):
        cx = (k * 420 - off * 0.5) % 2300 - 500; cy = 560 + (k * 173) % 520
        for j, (dx, dy, r) in enumerate(((0, 0, 90), (90, -30, 110), (190, 10, 80), (100, 40, 90))):
            c.new_path(); c.arc(cx + dx, cy + dy, r, 0, 2 * math.pi); c.set_source_rgba(0.85, 0.88, 1.0, 0.16); c.fill()
    r = random.Random(9)
    hs = [r.randint(150, 420) for _ in range(40)]
    k0 = int(off // 130)
    for k in range(k0 - 1, k0 + 11):
        x0 = k * 130 - off
        hh = hs[k % 40]
        c.rectangle(x0, H - 220 - hh, 124, hh + 220); c.set_source_rgb(*rgb("1C2147")); c.fill()
        for wy in range(H - 200 - hh, H - 40, 55):
            for wx in (20, 70):
                if (k * 13 + wy // 55 + wx) % 3 == 0:
                    c.rectangle(x0 + wx, wy, 26, 30); c.set_source_rgba(1, 0.85, 0.45, 0.8); c.fill()
        if k % 9 == 4:
            line(c, [(x0 + 62, H - 220 - hh), (x0 + 62, H - 520 - hh)], 12, rgb("1C2147"))
            c.new_path(); c.arc(x0 + 62, H - 420 - hh, 34, 0, 2 * math.pi); c.set_source_rgb(*rgb("1C2147")); c.fill()
            c.new_path(); c.arc(x0 + 62, H - 525 - hh, 9, 0, 2 * math.pi); c.set_source_rgba(1, 0.2, 0.2, 0.6 + 0.4 * math.sin(t * 5)); c.fill()


JUNK = {}


def junk_pile(c, cx, base, w, h, seed, t=0.0):
    key = (cx, base, w, h, seed)
    if key not in JUNK:
        r = random.Random(seed); items = []
        for _ in range(26):
            u = r.uniform(-0.85, 0.85)
            top = base - 0.75 * h * (1 - u * u)
            yy = top + r.uniform(10, 0.8 * (base - top))
            items.append((cx + u * w / 2, yy, r.uniform(-0.7, 0.7), r.randint(0, 4), r.choice(TOYC)))
        items.sort(key=lambda q: q[1])
        JUNK[key] = items
    c.new_path(); c.move_to(cx - w / 2, base); c.curve_to(cx - w * 0.33, base - h, cx + w * 0.33, base - h, cx + w / 2, base)
    c.close_path(); fill_out(c, rgb("5D4A3A"), 7)
    for x, y, an, kind, col in JUNK[key]:
        c.save(); c.translate(x, y); c.rotate(an)
        if kind == 0:
            c.new_path(); c.arc(0, 0, 40, 0, 2 * math.pi); fill_out(c, rgb("26262E"), 6)
            c.new_path(); c.arc(0, 0, 18, 0, 2 * math.pi); c.set_source_rgb(*rgb("55556A")); c.fill()
        elif kind == 1:
            rrect(c, -20, -32, 40, 64, 8); fill_out(c, lerp_c(col, rgb("5D4A3A"), 0.35), 5)
        elif kind == 2:
            rrect(c, -48, -36, 96, 72, 6); fill_out(c, rgb("A0784E"), 5)
            line(c, [(-48, 0), (48, 0)], 4)
        elif kind == 3:
            c.new_path(); c.arc(0, 0, 44, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.set_line_width(6); c.stroke()
            for j in range(4):
                a = j * math.pi / 4
                line(c, [(-44 * math.cos(a), -44 * math.sin(a)), (44 * math.cos(a), 44 * math.sin(a))], 3, GREY)
        else:
            rrect(c, -70, -12, 140, 24, 5); fill_out(c, rgb("8B6B4A"), 5)
        c.restore()


def junk_top(cx, base, w, h, x):
    u = (x - cx) / (w / 2)
    return base - 0.75 * h * (1 - u * u)


def junkyard(c, t, light=1.0):
    sky(c, rgb("1B1036"), rgb("3B2A5A")); stars(c, t, 1.0, seed=17)
    moon(c, 860, 280, 85)
    for k in range(-2, 14):
        x0 = k * 95
        rrect(c, x0, FLOOR - 540 + 18 * (k % 3), 88, 520, 6); fill_out(c, rgb("3E2F2A"), 5)
    c.new_path()
    for k in range(60):
        xx = -200 + k * 25; yy = FLOOR - 560 + 12 * math.sin(k * 1.7)
        (c.move_to if k == 0 else c.line_to)(xx, yy)
    c.set_source_rgb(*GREY); c.set_line_width(4); c.stroke()
    lx = 1010
    c.new_path(); c.move_to(lx - 40, 520); c.line_to(lx - 520, FLOOR); c.line_to(lx + 60, FLOOR); c.line_to(lx + 20, 520); c.close_path()
    c.set_source_rgba(1, 0.95, 0.65, 0.1 * light); c.fill()
    line(c, [(lx, FLOOR), (lx, 500)], 20, rgb("2A2D3A"))
    rrect(c, lx - 70, 470, 110, 60, 10); fill_out(c, rgb("2A2D3A"), 6)
    glow(c, lx - 20, 520, 220, (1, 0.95, 0.65), 0.8 * light)
    c.rectangle(-500, FLOOR - 40, W + 1000, H); c.set_source_rgb(*rgb("4A3B30")); c.fill()
    line(c, [(-500, FLOOR - 40), (W + 500, FLOOR - 40)], 6)
    r = random.Random(2)
    for _ in range(40):
        c.new_path(); c.arc(r.uniform(-200, W + 200), r.uniform(FLOOR, H), r.uniform(5, 14), 0, 2 * math.pi); c.set_source_rgba(0, 0, 0, 0.2); c.fill()


def dawn_bg(c, t, k, off):
    top = lerp_c(NIGHTSKY, rgb("5B6FD6"), k); bot = lerp_c(NIGHT2, rgb("FFB46B"), k)
    sky(c, top, bot); stars(c, t, 1.0 - k, seed=12)
    sy = lerp(1500, 860, k)
    glow(c, 780, sy, 520, (1, 0.7, 0.35), 0.4 + 0.5 * k)
    c.new_path(); c.arc(780, sy, 130, 0, 2 * math.pi); fill_out(c, rgb("FFD54F"), 8)
    hc = lerp_c(rgb("2E2A55"), rgb("9A5E7E"), k)
    c.new_path(); c.move_to(-400, FLOOR - 300)
    for j in range(40):
        xx = -400 + j * 50; c.line_to(xx, FLOOR - 380 - 80 * math.sin((xx + off * 0.2) * 0.006))
    c.line_to(W + 400, H); c.line_to(-400, H); c.close_path(); c.set_source_rgb(*hc); c.fill()
    k0 = int((off * 0.5) // 300)
    for j in range(k0 - 1, k0 + 6):
        x0 = j * 300 - off * 0.5
        col = lerp_c(rgb("232046"), rgb("6E4A6A"), k)
        hh = 220 + 60 * (j % 3)
        c.rectangle(x0, FLOOR - 200 - hh, 220, hh + 200); c.set_source_rgb(*col); c.fill()
        c.new_path(); c.move_to(x0 - 20, FLOOR - 200 - hh); c.line_to(x0 + 110, FLOOR - 300 - hh); c.line_to(x0 + 240, FLOOR - 200 - hh); c.close_path(); c.fill()
        c.rectangle(x0 + 80, FLOOR - 150 - hh, 50, 60); c.set_source_rgba(1, 0.85, 0.5, 0.9 * (1 - k * 0.5)); c.fill()
    # Gartenmauer mit Schienen
    c.rectangle(-500, FLOOR - 40, W + 1000, H); c.set_source_rgb(*lerp_c(rgb("6B3F33"), rgb("B5654F"), k)); c.fill()
    for j in range(10):
        for i in range(-2, 16):
            o = 50 if j % 2 else 0
            c.rectangle(i * 100 + o - (off % 100), FLOOR - 30 + j * 50, 94, 44); c.set_source_rgba(0, 0, 0, 0.12); c.fill()
    for i in range(-2, 22):
        xx = i * 60 - (off % 60)
        rrect(c, xx, FLOOR - 52, 34, 16, 4); c.set_source_rgb(*rgb("5D4037")); c.fill()
    line(c, [(-500, FLOOR - 50), (W + 500, FLOOR - 50)], 8, GREY)


# ------------------------------------------------------------------ captions
CAPTIONS_RAW = [
    "Was wäre, wenn alle *Spielzeuge* nachts eine *Rettungsmission* starten?",
    "*Mitternacht:* Roboter *Blinki* blinkt *rot* – *ALARM!*",
    "Teddy *Brummi* fällt aus dem *Fenster* – in den *Müllwagen!*",
    "Blinki *pfeift* – und *alle* *Spielzeuge* der Stadt kommen!",
    "*Feuerwehrauto,* *Dino,* *Ballerina* und *100* *Bauklötze!*",
    "Mit dem *Papierflieger* über die *Dächer* zum *Schrottplatz!*",
    "Doch dort wartet der *Bagger* – die Schaufel kommt *näher!*",
    "Der Dino *brüllt,* die Ballerina *wirbelt* – *Wasser* *marsch!*",
    "Oben auf dem *Müllberg:* Brummi – mit nur *einem* *Auge.*",
    "*„Bob* *braucht* *mich* *nicht* *mehr…* er ist doch *schon* *groß.“*",
    "Blinki zeigt ein *Foto:* Bob, *jede* *Nacht,* mit Brummi im Arm.",
    "Mit der *Spielzeugbahn* zurück – die *Sonne* geht schon *auf!*",
    "Durchs *Fenster* aufs *Bett* – *keine* *Sekunde* zu früh!",
    "Bob *wacht* *auf* – und drückt Brummi *ganz* *fest.*",
    "Brummis *neues* *Auge:* Blinkis *roter* *Knopf!*",
    "Dann zieht Bob ein *Funkgerät* hervor: *„Mission* *erfüllt.“*",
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


def WT(c, txt, x, y, size, col=WHITE, t=0.0, sw=14):
    if size <= 0.5:
        return
    s_ = fit(txt, size, 920)
    _MS.set_font_size(s_)
    w_ = _MS.text_extents(txt).x_advance
    x = clamp(x, w_ / 2 + 70, W - w_ / 2 - 70)
    wobble_text(c, txt, x, y, s_, col, t, sw=sw)


def label(u, t, t_switch, a_txt, b_txt, b_col=YEL, a_size=100, b_size=110):
    a_size = fit(a_txt, a_size); b_size = fit(b_txt, b_size, 900)
    if u > t_switch:
        LAB.append(lambda c: WT(c, b_txt, 540, 1730, b_size * eback(prog(u, t_switch, t_switch + 0.25)), b_col, t, sw=16))
    else:
        LAB.append(lambda c: text_out(c, a_txt, 540, 1730, a_size * pop_in(u, 0.0), WHITE, sw=14))


def R(**kw):
    return lambda c: robot(c, **kw)


def BR(**kw):
    return lambda c: brummi(c, **kw)


# ------------------------------------------------------------------ scenes
def S0(t, u, d):
    """Hook: Kinderzimmer nachts, Bob schläft – Blinkis Augen gehen an, Dino zwinkert."""
    w, ui = [], []
    alive = F(0, 0.35)
    w.append(lambda c: kidroom(c, t, night=1.0))
    w.append(BR(x=850, y=935, s=0.5, t=t, eye2="ok", mouth="smile", blink=0.1 if u < alive else 1.0))
    sleeping_bob(w, t)
    w.append(lambda c: zzz(c, 300, FLOOR - 640, t))
    for k, (bx, col) in enumerate(((600, TOYC[0]), (660, TOYC[1]), (630, TOYC[2]))):
        w.append(lambda c, bx=bx, col=col, k=k: block(c, bx, FLOOR - 40 - (k == 2) * 85, 0.9, 0.0, col, "BOB"[k]))
    on = clamp((u - alive) / 0.3)
    hop = abs(math.sin(t * 9)) * 40 * (u > alive + 0.4)
    w.append(R(x=800, y=FLOOR + 10 - hop, s=0.55, t=t, eyes_on=on, look=(-0.6, -0.2), mouth="o" if u > alive else "line",
               arm_l=0.25 + 2.3 * (u > alive + 0.4), arm_r=0.25 + 2.3 * (u > alive + 0.4), es=1.15))
    w.append(lambda c: dino(c, 1000, FLOOR + 10, 0.2, t, dirn=-1, mouth=0.5 * (u > alive), look=(-0.5, 0), blink=u < alive + 0.2, happy=u > alive + 0.6))
    if u > alive:
        SCR.append(lambda c: WT(c, "PSST!", 820, 820, 150 * pop_in(u, alive), YEL, t, sw=18))
        ui.append(lambda c: [sparkle(c, 800 + 160 * math.cos(t * 2 + k * 2.1), FLOOR - 330 + 80 * math.sin(t * 3 + k), 20, 0.8) for k in range(3)])
    label(u, t, alive, "WAS WÄRE, WENN…", "SPIELZEUGE NACHTS LEBEN?!", rgb("8FE3FF"), b_size=90)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[0] + alive, 0.12)],
                cam=dict(z=lerp(1.0, 1.3, eio(prog(u, 0, d))), fx=lerp(540, 780, eio(prog(u, 0, d))), fy=lerp(1050, 1150, eio(prog(u, 0, d)))))


def S1(t, u, d):
    """Close-up Blinki: Antenne blinkt rot, Uhr zeigt 12, Alarm-Lichtkegel."""
    w, ui = [], []
    al = F(1, 0.55)
    w.append(lambda c: kidroom(c, t, night=1.0))
    w.append(lambda c: clock(c, 300, 560, 110, t, hh=0.0))
    if u > al:
        def beam(c):
            a = t * 5
            c.save(); c.translate(540, FLOOR - 1100 * 0.95)
            c.new_path(); c.move_to(0, 0); c.arc(0, 0, 1600, a, a + 0.5); c.close_path(); c.set_source_rgba(1, 0.1, 0.1, 0.18); c.fill()
            c.new_path(); c.move_to(0, 0); c.arc(0, 0, 1600, a + math.pi, a + math.pi + 0.5); c.close_path(); c.set_source_rgba(1, 0.1, 0.1, 0.18); c.fill()
            c.restore()
        w.append(beam)
    sh = 6 * math.sin(t * 50) * (u > al)
    w.append(R(x=540 + sh, y=FLOOR + 40, s=0.95, t=t, alarm=1.0 if u > al else 0.0, look=(0, -0.6) if u < al else (0, 0), es=1.0 + 0.25 * (u > al),
               mouth="o" if u > al else "grid", arm_l=0.3 + 2.4 * (u > al), arm_r=0.3 + 2.4 * (u > al) + 0.2 * math.sin(t * 20)))
    if u < al:
        SCR.append(lambda c: WT(c, "00:00", 300, 760, 80 * pop_in(u, 0.2), WHITE, t, sw=12))
    if u > al:
        SCR.append(lambda c: WT(c, "ALARM!!", 540, 840, 170 * pop_in(u, al), rgb("FF4D4D"), t, sw=20))
    label(u, t, al, "UM MITTERNACHT…", "BLINKI BLINKT ROT!", rgb("FF4D4D"))
    post = [lambda c: (c.set_source_rgba(1, 0, 0, 0.12 * (math.sin(t * 16) > 0)), c.paint()) if u > al else None,
            lambda c: flash(c, t, ST[1] + al, 0.12)]
    return dict(world=w, ui=ui, post=post,
                cam=dict(z=lerp(0.95, 1.1, eio(prog(u, 0, d))), fx=540, fy=lerp(1150, 1050, eio(prog(u, 0, d))), rot=0.012 * math.sin(t * 30) * (u > al)))


def S2(t, u, d):
    """Hausfassade: Brummi kippt vom Fensterbrett und fällt in den Müllwagen, der davonfährt."""
    w, ui = [], []
    tip = F(2, 0.12); land = F(2, 0.5); go = F(2, 0.62)
    tx = 560 + 900 * ei(prog(u, go, d + 0.4))
    w.append(lambda c: house_front(c, t))
    hx, hy = gtruck_hatch(tx, 1760, 0.9)
    if u < land:
        q = prog(u, tip, land)
        bx = lerp(540, hx + 10, q); by = lerp(762, hy + 30, ei(q)) - 120 * math.sin(math.pi * q)
        rot = 7 * q
        fall = u > tip
    else:
        bx, by, rot, fall = hx + 10, hy + 30, 0.0, True
    w.append(R(x=470, y=770, s=0.3, t=t, look=(0.5, 0.6), mouth="o" if u > tip else "smile", arm_l=0.3, arm_r=0.3 + 1.8 * (u > tip), es=1.2))
    if u < land:
        w.append(BR(x=bx, y=by, s=0.45, rot=rot, t=t, mouth="o" if fall else "smile", arm_l=1.5 * fall, arm_r=1.5 * fall))
    w.append(lambda c: gtruck(c, tx, 1760, 0.9, t, drive=1.0 if u > go else 0.0))
    if u > land:
        w.append(lambda c: c.save() or c.rectangle(hx - 90, hy - 200, 180, 200) or c.clip() or brummi(c, hx + 10, hy + 40, 0.45, t, rot=-0.3, mouth="o", arm_l=2.2, arm_r=2.2) or c.restore())
    if u > tip:
        SCR.append(lambda c: say(c, 360, 640, ["NEIN!!"], pop_in(u, tip), tail=(0.3, 1), size=70, col=WHITE))
    if u > land:
        SCR.append(lambda c: WT(c, "PLUMPS!", 540, 1150, 140 * pop_in(u, land), YEL, t, sw=18))
        ui.append(lambda c: puff(c, t, ST[2] + land, hx, hy, 8, rgb("C8C8D0"), 0.6, 120))
    label(u, t, land, "BRUMMI FÄLLT…", "DIREKT IN DEN MÜLLWAGEN!", rgb("7BD88F"), b_size=90)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[2] + land, 0.1)],
                cam=dict(z=lerp(0.95, 0.85, eio(prog(u, 0, d))), fx=lerp(540, 620, eio(prog(u, land, d))), fy=lerp(900, 1180, eio(prog(u, tip, land)))))


def S3(t, u, d):
    """Blinki pfeift auf dem Fensterbrett – aus allen Fenstern rennen Spielzeuge auf die Straße."""
    w, ui = [], []
    wh = F(3, 0.2); run = F(3, 0.45)
    w.append(lambda c: town(c, t, snow=0.0, night=1.0, off=0.0))
    r = random.Random(4)
    runners = []
    for k in range(18):
        side = -1 if k % 2 else 1
        sp = r.uniform(120, 260)
        st0 = run + r.uniform(0, 1.2)
        x0 = 540 + side * (650 + r.uniform(0, 300))
        xx = x0 - side * sp * max(0, u - st0)
        runners.append((xx, FLOOR + 80 + r.uniform(-20, 60), side, r.choice(TOYC), r.uniform(0.12, 0.18), k % 3))
    runners.sort(key=lambda q: q[1])

    def draw_runners(c):
        for (xx, yy, side, col, s, kind) in runners:
            if u < run:
                continue
            if kind == 0:
                p = bob(x=xx, y=yy, s=s, body=col, mirror=side > 0, look=(-side, 0), mouth="grin", happy=True, t=t)
                walk(p, t + xx * 0.01, 22, 0.6); draw_bob(c, p)
            elif kind == 1:
                robot(c, xx, yy, s * 1.1, t, mirror=side > 0, look=(-1, 0), step=t * 20, arm_l=1.0, arm_r=1.0, happy=True)
            else:
                brummi(c, xx, yy - 10 - abs(math.sin(t * 14 + xx)) * 30, s * 1.4, t, happy=True, arm_l=1.8, arm_r=1.8)
    w.append(draw_runners)
    # Blinki vorne auf dem Fensterbrett
    w.append(lambda c: (rrect(c, -100, 1560, 640, 60, 8), fill_out(c, rgb("6A4424"), 8), c.rectangle(-100, 1620, 640, 500), c.set_source_rgb(*rgb("8C5A4A")), c.fill()))
    w.append(R(x=260, y=1565, s=0.75, t=t, look=(1, -0.5), mouth="o" if u > wh else "smile", es=1.1, arm_l=0.3, arm_r=2.6 if u > wh else 0.3))
    if u > wh:
        ui.append(lambda c: notes(c, 330, 1180, t, 1.0))
        SCR.append(lambda c: WT(c, "PFIIIIIFF!", 640, 820, 140 * pop_in(u, wh), YEL, t, sw=18))
    if u > run + 0.6:
        SCR.append(lambda c: WT(c, "SIE KOMMEN!", 640, 1000, 110 * pop_in(u, run + 0.6), rgb("8FE3FF"), t, sw=14))
    label(u, t, run, "BLINKI PFEIFT…", "ALLE SPIELZEUGE KOMMEN!", rgb("8FE3FF"), b_size=96)
    return dict(world=w, ui=ui, cam=dict(z=lerp(1.0, 0.92, eio(prog(u, 0, d))), fx=540, fy=lerp(1250, 1120, eio(prog(u, 0, d)))))


def S4(t, u, d):
    """Appell unter der Laterne: Feuerwehrauto, Dino, Ballerina, Bauklötze-Regen."""
    w, ui = [], []
    tA, tB, tC, tD = F(4, 0.02), F(4, 0.25), F(4, 0.45), F(4, 0.68)
    w.append(lambda c: lamp_street(c, t))
    gy = FLOOR + 40
    kA = eback(prog(u, tA, tA + 0.4)); kB = eback(prog(u, tB, tB + 0.4)); kC = eback(prog(u, tC, tC + 0.4))
    w.append(R(x=540, y=gy + 30, s=0.5, t=t, look=(0, -0.3), mouth="smile", arm_l=0.3, arm_r=2.6 + 0.2 * math.sin(t * 8)))
    if u > tA:
        w.append(lambda c: ftruck(c, lerp(-300, 200, kA), gy + 10, 0.6, t, drive=1.0 if u < tA + 0.5 else 0.0, look=(1, 0)))
    if u > tB:
        w.append(lambda c: dino(c, 880, gy + 10 - 80 * math.sin(math.pi * clamp((u - tB) / 0.5)), 0.32 * kB, t, dirn=-1, mouth=0.4, happy=True))
    if u > tC:
        w.append(lambda c: ballerina(c, 720, gy + 60, 0.28 * kC, t, spin=t * 8 * (u < tC + 0.6)))
    if u > tD:
        rr = random.Random(7)
        for k in range(26):
            t0 = tD + k * 0.05
            q = clamp((u - t0) / 0.5)
            if q <= 0:
                continue
            bx = rr.uniform(80, 1000); by = rr.uniform(gy - 20, gy + 150)
            col = TOYC[k % 6]; let = LET[k % 7]; rot0 = rr.uniform(-0.5, 0.5)
            w.append(lambda c, bx=bx, by=by, q=q, col=col, let=let, rot0=rot0: block(c, bx, lerp(-200, by, eo(q)), 0.55, rot0 * (1 - q) * 6, col, let))
    names = [(tA, "FEUERWEHRAUTO!", RED, 250, 820), (tB, "GUMMI-DINO!", GREEN, 830, 720), (tC, "BALLERINA!", PINK, 700, 960), (tD, "100 BAUKLÖTZE!", YEL, 540, 1000)]
    for (t0, txt, col, x, y) in names:
        if u > t0 and (u < t0 + 1.3 or t0 == tD):
            SCR.append(lambda c, txt=txt, col=col, x=x, y=y, t0=t0: WT(c, txt, x, y, 90 * pop_in(u, t0), col, t, sw=14))
    label(u, t, tD, "DAS RETTUNGS-TEAM…", "BEREIT FÜR DIE MISSION!", YEL)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[4] + tD, 0.08)],
                cam=dict(z=lerp(0.85, 0.95, eio(prog(u, 0, d))), fx=540, fy=1180))


def S5(t, u, d):
    """Papierflieger-Flug über die nächtliche Skyline mit dem ganzen Team."""
    w, ui = [], []
    off = u * 900
    w.append(lambda c: flight_bg(c, t, off))
    px = lerp(380, 640, eio(prog(u, 0, d))); py = 1000 + 60 * math.sin(t * 2.2); rot = -0.08 + 0.05 * math.sin(t * 1.7)

    def riders(c):
        c.save(); c.translate(px, py); c.rotate(rot)
        robot(c, 240, -20, 0.3, t, look=(1, -0.2), mouth="o", arm_l=0.3, arm_r=2.6, es=1.1)
        ballerina(c, 120, 0, 0.16, t, arm_up=1.0)
        dino(c, -30, -10, 0.16, t, dirn=1, mouth=0.4, happy=True)
        ftruck(c, -150, 30, 0.28, t, look=(1, -0.3), happy=True)
        for k in range(4):
            block(c, -260 + k * 30, -10 - (k % 2) * 30, 0.4, 0.2 * k, TOYC[k], LET[k])
        c.restore()
    w.append(lambda c: big_plane(c, px, py, 0.9, rot, riders))
    ui.append(lambda c: speed_lines(c, t, 0.35, cx=540, cy=1000))
    if u > F(5, 0.3):
        SCR.append(lambda c: WT(c, "WUUUSCH!", 540, 1450, 140 * pop_in(u, F(5, 0.3)), WHITE, t, sw=18))
    label(u, t, F(5, 0.55), "MIT DEM PAPIERFLIEGER…", "ZUM SCHROTTPLATZ!", rgb("FFB36B"))
    return dict(world=w, ui=ui, cam=dict(z=0.95, fx=540, fy=1000))


def S6(t, u, d):
    """Schrottplatz: der Bagger wacht auf, die Schaufel kommt näher und näher."""
    w, ui = [], []
    wake = F(6, 0.3)
    w.append(lambda c: junkyard(c, t))
    w.append(lambda c: junk_pile(c, 900, FLOOR - 30, 700, 600, 3))
    reach = eio(prog(u, wake, d))
    lights = clamp((u - wake + 0.3) / 0.3)
    w.append(lambda c: excavator(c, 830, FLOOR + 40, 0.85, t, reach=reach, bite=0.5 + 0.5 * math.sin(t * 6) * (u > wake), lights=lights))
    shiver = 5 * math.sin(t * 60) * (u > wake)
    w.append(lambda c: ftruck(c, 140 + shiver, FLOOR + 60, 0.42, t, mirror=False, look=(1, -0.4), alarm=False))
    w.append(lambda c: dino(c, 300 + shiver, FLOOR + 60, 0.22, t, dirn=1, mouth=0.3, look=(1, -0.5)))
    w.append(lambda c: ballerina(c, 120 + shiver, FLOOR + 150, 0.18, t, arm_up=0.0, mouth="o", happy=False, es=1.3, look=(1, -0.3)))
    w.append(R(x=380 + shiver, y=FLOOR + 150, s=0.38, t=t, look=(1, -0.6), mouth="o", es=1.3, arm_l=0.6, arm_r=0.6))
    if u > wake:
        SCR.append(lambda c: WT(c, "NÄHER…", 380, 700, 110 * pop_in(u, wake), WHITE, t, sw=14))
    if u > F(6, 0.7):
        SCR.append(lambda c: WT(c, "UND NÄHER!!", 600, 860, 120 * pop_in(u, F(6, 0.7)), rgb("FF4D4D"), t, sw=16))
    label(u, t, wake, "DORT WARTET DER BAGGER…", "DIE SCHAUFEL KOMMT NÄHER!", rgb("FF4D4D"), a_size=90, b_size=90)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.15, 0.0, 0.05), 0.25 + 0.3 * reach)],
                cam=dict(z=lerp(0.8, 1.0, eio(prog(u, 0, d))), fx=lerp(540, 420, eio(prog(u, 0, d))), fy=lerp(1100, 1180, eio(prog(u, 0, d))),
                         rot=0.008 * math.sin(t * 40) * (u > F(6, 0.7))))


def S7(t, u, d):
    """Kampf: Dino brüllt, Ballerina wirbelt, Feuerwehr spritzt – Bagger säuft ab und weicht zurück."""
    w, ui = [], []
    roar = F(7, 0.05); spin = F(7, 0.3); jet = F(7, 0.6)
    w.append(lambda c: junkyard(c, t))
    w.append(lambda c: junk_pile(c, 900, FLOOR - 30, 700, 600, 3))
    wet = clamp((u - jet - 0.5) / 0.6)
    ex_x = 830 + 260 * eio(clamp((u - jet - 0.7) / 1.0))
    w.append(lambda c: excavator(c, ex_x, FLOOR + 40, 0.85, t, reach=lerp(1.0, 0.2, eio(prog(u, roar, jet + 0.8))), bite=0.3,
                                 lights=1.0 - wet * (0.5 + 0.5 * (math.sin(t * 25) > 0)), shake=wet, angry=1.0 - wet))
    dm = 1.0 if roar < u < roar + 1.2 else 0.3
    w.append(lambda c: dino(c, 320, FLOOR + 60, 0.26 + 0.03 * (roar < u < roar + 1.2), t, dirn=1, mouth=dm, look=(1, -0.2)))
    sp = (u - spin) * 16 if u > spin else 0.0
    w.append(lambda c: ballerina(c, 560, FLOOR + 140 - 60 * abs(math.sin(sp * 0.25)) * (u > spin), 0.2, t, spin=sp, leg=1.0 if u > spin else 0.0))
    nx, ny = ftruck_nozzle(140, FLOOR + 140, 0.45, mirror=True)
    w.append(lambda c: ftruck(c, 140, FLOOR + 140, 0.45, t, mirror=True, look=(-1, -0.3)))
    if u > jet:
        k = clamp((u - jet) / 0.5)
        w.append(lambda c: water_jet(c, nx, ny, ex_x - 130, FLOOR - 330, k, t, hgt=300))
    w.append(R(x=90, y=FLOOR + 200, s=0.34, t=t, look=(1, -0.5), mouth="grid", arm_l=0.3, arm_r=2.6))
    if u > roar:
        SCR.append(lambda c: WT(c, "ROOOAAAR!", 330, 760, 140 * pop_in(u, roar), GREEN, t, sw=18))
    if u > spin:
        ui.append(lambda c: [sparkle(c, 560 + 140 * math.cos(t * 9 + k * 2.1), FLOOR - 10 + 40 * math.sin(t * 9 + k * 2.1), 18, 0.9) for k in range(3)])
    if u > jet:
        SCR.append(lambda c: WT(c, "WASSER MARSCH!", 620, 980, 110 * pop_in(u, jet), rgb("8FE3FF"), t, sw=16))
    if u > jet + 1.0:
        SCR.append(lambda c: WT(c, "PFFFT…", 860, 620, 100 * pop_in(u, jet + 1.0), GREY, t, sw=14))
    label(u, t, spin, "DER DINO BRÜLLT…", "DIE BALLERINA WIRBELT!", PINK)
    if u > jet:
        LAB.clear(); label(u, t, jet, "", "DAS FEUERWEHRAUTO SPRITZT!", rgb("8FE3FF"), b_size=90)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[7] + roar, 0.1), lambda c: flash(c, t, ST[7] + jet, 0.08)],
                cam=dict(z=0.82, fx=520, fy=1150, rot=0.015 * math.sin(t * 45) * (roar < u < roar + 0.6)))


def S8(t, u, d):
    """Blinki klettert den Müllberg hoch und findet Brummi – mit nur einem Auge."""
    w, ui = [], []
    find = F(8, 0.45); eye = F(8, 0.75)
    cx, base, pw, ph = 560, FLOOR + 80, 1100, 900
    w.append(lambda c: junkyard(c, t, light=1.0))
    w.append(lambda c: junk_pile(c, cx, base, pw, ph, 8))
    q = eio(prog(u, 0, find))
    rx = lerp(90, 470, q); ry = junk_top(cx, base, pw, ph, rx) + 25
    w.append(BR(x=640, y=junk_top(cx, base, pw, ph, 640) + 40, s=0.55, rot=-0.25, t=t, eye2="none", mouth="sad", sad=0.6, dirt=1.0, blink=0.4, arm_l=0.2, arm_r=0.2))
    w.append(R(x=rx, y=ry, s=0.42, rot=lerp(-0.3, 0.0, q), t=t, step=t * 14 if u < find else None, look=(1, -0.4) if u < find else (1, 0.3),
               mouth="smile" if u < find else "o", es=1.0 + 0.3 * (u > find), arm_l=0.6 + 0.6 * math.sin(t * 10) * (u < find), arm_r=1.6 + 0.6 * math.cos(t * 10) * (u < find)))
    if u > find:
        SCR.append(lambda c: WT(c, "BRUMMI!", 540, 820, 140 * pop_in(u, find), rgb("FFB36B"), t, sw=18))
    if u > eye:
        ui.append(lambda c: (c.save(), c.set_dash([16, 12]), c.new_path(), c.arc(640 + 0.55 * (26 * math.cos(-0.25) + 222 * math.sin(-0.25)), junk_top(cx, base, pw, ph, 640) + 40 - 0.55 * 222, 50 * pop_in(u, eye), 0, 2 * math.pi),
                             c.set_source_rgb(*RED), c.set_line_width(8), c.stroke(), c.restore()))
    label(u, t, eye, "AUF DEM MÜLLBERG…", "NUR NOCH EIN AUGE…", rgb("8FE3FF"))
    zoom = eio(prog(u, find, d))
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.03, 0.02, 0.12), 0.3 + 0.2 * zoom)],
                cam=dict(z=lerp(0.85, 1.55, zoom), fx=lerp(480, 600, zoom), fy=lerp(1150, junk_top(cx, base, pw, ph, 640) - 60, zoom)))


def S9(t, u, d):
    """Brummi traurig, Tränen: „Bob braucht mich nicht mehr… er ist doch schon groß.“"""
    w, ui = [], []
    l2 = F(9, 0.55)
    w.append(lambda c: junkyard(c, t, light=0.6))
    w.append(lambda c: junk_pile(c, 540, FLOOR + 300, 1400, 700, 12))
    by = junk_top(540, FLOOR + 300, 1400, 700, 380) + 30
    w.append(BR(x=380, y=by, s=1.05, t=t, eye2="none", mouth="sad", sad=1.0, tears=1.0, dirt=0.8, blink=0.6, arm_l=0.1, arm_r=0.1))
    w.append(R(x=800, y=junk_top(540, FLOOR + 300, 1400, 700, 800) + 30, s=0.6, t=t, mirror=True, look=(-0.8, 0.2), mouth="frown", es=1.0, arm_l=0.3, arm_r=0.9))
    SCR.append(lambda c: say(c, 470, 640, ["Bob braucht mich", "nicht mehr…"], pop_in(u, 0.2), tail=(-0.4, 1), size=60, col=WHITE) if u < l2 else None)
    if u > l2:
        SCR.append(lambda c: say(c, 470, 640, ["Er ist doch", "schon groß…"], pop_in(u, l2), tail=(-0.4, 1), size=60, col=WHITE))
    label(u, t, l2, "BRUMMI FLÜSTERT…", "„ER IST DOCH SCHON GROSS…“", rgb("8FE3FF"), b_size=90)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.03, 0.02, 0.15), 0.5)],
                cam=dict(z=lerp(1.0, 1.12, eio(prog(u, 0, d))), fx=lerp(540, 480, eio(prog(u, 0, d))), fy=lerp(1100, 1060, eio(prog(u, 0, d)))))


def S10(t, u, d):
    """Blinki zeigt das Polaroid: Bob schläft jede Nacht mit Brummi im Arm – Freudentränen."""
    w, ui = [], []
    show = F(10, 0.15); joy = F(10, 0.6)
    w.append(lambda c: junkyard(c, t, light=0.7))
    w.append(lambda c: junk_pile(c, 540, FLOOR + 300, 1400, 700, 12))
    by = junk_top(540, FLOOR + 300, 1400, 700, 300) + 30
    w.append(BR(x=300, y=by, s=0.95, t=t, eye2="none", mouth="o" if u < joy else "smile", sad=0.6 * (u < joy), tears=0.8, dirt=0.8,
                happy=u > joy + 0.6, arm_l=0.1 + 2.0 * (u > joy), arm_r=0.1 + 2.0 * (u > joy)))
    ry = junk_top(540, FLOOR + 300, 1400, 700, 860) + 30
    w.append(R(x=860, y=ry, s=0.58, t=t, mirror=True, look=(-0.8, -0.2), mouth="smile", arm_l=0.3, arm_r=lerp(0.3, 1.9, eo(prog(u, show, show + 0.4)))))
    k = eback(prog(u, show, show + 0.6))
    w.append(lambda c: polaroid(c, lerp(760, 610, k), lerp(1150, 860, k), 0.95 * k, lerp(0.4, -0.08, k), t))
    if u > joy:
        ui.append(lambda c: hearts_burst(c, t, ST[10] + joy, 330, by - 300, 9))
        SCR.append(lambda c: WT(c, "JEDE NACHT!", 540, 1450, 130 * pop_in(u, joy), PINK, t, sw=18))
    label(u, t, joy, "DA ZEIGT BLINKI EIN FOTO…", "BOB LIEBT BRUMMI NOCH!", PINK, a_size=88)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.08, 0.02, 0.1), 0.35)],
                cam=dict(z=lerp(0.95, 1.05, eio(prog(u, 0, d))), fx=540, fy=lerp(1100, 1000, eio(prog(u, 0, d)))))


def S11(t, u, d):
    """Spielzeugeisenbahn rast über die Gartenmauer zurück, die Sonne geht auf."""
    w, ui = [], []
    k = eio(prog(u, 0, d))
    off = u * 1100
    w.append(lambda c: dawn_bg(c, t, k, off))
    tx = 760 + 30 * math.sin(t * 3); ty = FLOOR - 50

    def riders(c):
        for j in range(2):
            wx, wy = wagon_pos(tx, ty, 0.95, j)
            if j == 0:
                brummi(c, wx - 50, wy + 50, 0.75, t, eye2="none", happy=True, mouth="smile", arm_l=2.4 + 0.3 * math.sin(t * 9), arm_r=2.4, dirt=0.4)
                robot(c, wx + 85, wy + 60, 0.4, t, look=(1, -0.3), mouth="o", arm_l=0.3, arm_r=2.5)
            else:
                dino(c, wx - 40, wy + 60, 0.21, t, dirn=1, mouth=0.6, happy=True)
                ballerina(c, wx + 100, wy + 60, 0.18, t, arm_up=1.0)
                ftruck(c, wx - 10, wy + 40, 0.25, t, happy=True)
    w.append(lambda c: toy_train(c, tx, ty, 0.95, t, riders))
    ui.append(lambda c: speed_lines(c, t, 0.3, cx=540, cy=1200))
    if u > F(11, 0.2):
        SCR.append(lambda c: WT(c, "TSCHU-TSCHUUU!", 540, 820, 120 * pop_in(u, F(11, 0.2)), WHITE, t, sw=16))
    label(u, t, F(11, 0.55), "MIT DER SPIELZEUGBAHN ZURÜCK…", "DIE SONNE GEHT SCHON AUF!", rgb("FFB36B"), a_size=80, b_size=92)
    return dict(world=w, ui=ui, cam=dict(z=0.9, fx=540, fy=1230 + 8 * math.sin(t * 22)))


def S12(t, u, d):
    """Kinderzimmer im Morgenrot: Spielzeuge hüpfen durchs Fenster aufs Bett und erstarren."""
    w, ui = [], []
    jump = F(12, 0.05); freeze = F(12, 0.62)
    w.append(lambda c: kidroom(c, t, night=0.55, sunrise=0.6))
    sleeping_bob(w, t, eyes=0.08 + 0.3 * (u > freeze + 0.4) * (math.sin(t * 3) > 0.6))
    targets = [(420, FLOOR - 455, "b"), (520, FLOOR - 360, "r"), (650, FLOOR + 20, "d"), (760, FLOOR + 30, "f"), (880, FLOOR + 30, "ba")]
    for j, (txx, tyy, kind) in enumerate(targets):
        t0 = jump + j * 0.35
        q = clamp((u - t0) / 0.7)
        x0, y0 = 780, 900
        xx = lerp(x0, txx, q); yy = lerp(y0, tyy, q) - 300 * math.sin(math.pi * q)
        vis = u > t0
        frozen = u > freeze
        if not vis:
            continue
        if kind == "b":
            w.append(BR(x=xx, y=yy, s=0.5, t=t, eye2="none", happy=not frozen, mouth="smile" if frozen else "o", arm_l=1.8 * (1 - q), arm_r=1.8 * (1 - q), rot=0.2 if frozen else 3 * q))
        elif kind == "r":
            w.append(R(x=xx, y=yy, s=0.3, t=t, look=(-0.5, 0), mouth="line" if frozen else "o", arm_l=0.25 if frozen else 2.6, arm_r=0.25 if frozen else 2.6, eyes_on=0.0 if frozen else 1.0))
        elif kind == "d":
            w.append(lambda c, xx=xx, yy=yy, frozen=frozen: dino(c, xx, yy, 0.2, t, dirn=-1, mouth=0.0 if frozen else 0.6, blink=frozen))
        elif kind == "f":
            w.append(lambda c, xx=xx, yy=yy, frozen=frozen: ftruck(c, xx, yy, 0.35, t, mirror=True, alarm=not frozen, happy=frozen))
        else:
            w.append(lambda c, xx=xx, yy=yy, frozen=frozen: ballerina(c, xx, yy, 0.17, t, arm_up=1.0, happy=True, spin=0 if frozen else t * 6))
    if u > freeze:
        SCR.append(lambda c: WT(c, "ERSTARREN!", 600, 700, 140 * pop_in(u, freeze), rgb("8FE3FF"), t, sw=18))
    else:
        SCR.append(lambda c: WT(c, "HOPP!", 760, 700, 120 * pop_in(u, jump + 0.1), YEL, t, sw=16))
    label(u, t, freeze, "DURCHS FENSTER AUFS BETT…", "KEINE SEKUNDE ZU FRÜH!", YEL, a_size=88)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[12] + freeze, 0.08)],
                cam=dict(z=lerp(0.92, 1.0, eio(prog(u, 0, d))), fx=lerp(600, 520, eio(prog(u, 0, d))), fy=1150))


def S13(t, u, d):
    """Bob wacht auf, setzt sich auf und drückt Brummi ganz fest."""
    w, ui = [], []
    wake = F(13, 0.15); hug = F(13, 0.45)
    w.append(lambda c: kidroom(c, t, night=0.2, sunrise=1.0))
    w.append(lambda c: bed(c, 300))
    rise = eo(prog(u, wake, hug))
    pb = bob(x=lerp(240, 300, rise), y=FLOOR - 250 - 40 * rise, s=0.5, sit=1.0, look=(0.4, 0.3) if u < hug else (0, 0), blink=lerp(0.08, 1.0, prog(u, wake, wake + 0.4)),
             mouth="o" if u < hug else "grin", ma=0.9, happy=u > hug + 0.3, blush=0.7 * (u > hug), head_rot=lerp(-0.25, 0.0, rise),
             arm_l=-0.3 - 1.0 * (u > hug), arm_r=0.3 + 1.0 * (u > hug), t=t)
    w.append(lambda c: draw_bob(c, pb))
    hx, hy = head_pos(pb)
    if u > hug:
        sq = 1.0 + 0.05 * math.sin(t * 6)
        w.append(BR(x=hx + 40, y=hy + 230, s=0.52 * sq, t=t, eye2="button", happy=True, arm_l=1.6, arm_r=1.6, rot=-0.1))
    else:
        w.append(BR(x=420, y=FLOOR - 455, s=0.5, t=t, eye2="button", mouth="smile", rot=0.2))
    w.append(lambda c: blanket(c, 300))
    w.append(R(x=600, y=FLOOR + 20, s=0.32, t=t, look=(-0.6, -0.3), mouth="smile", eyes_on=1.0 if u > hug + 0.5 else 0.0, button=False))
    w.append(lambda c: dino(c, 760, FLOOR + 30, 0.2, t, dirn=-1, mouth=0.0, blink=u < hug + 0.6, happy=u > hug + 0.6))
    if u > hug:
        ui.append(lambda c: hearts_burst(c, t, ST[13] + hug, hx + 40, hy - 100, 10))
        SCR.append(lambda c: WT(c, "KNUDDEL!", 600, 780, 140 * pop_in(u, hug), PINK, t, sw=18))
    label(u, t, hug, "BOB WACHT AUF…", "UND DRÜCKT BRUMMI GANZ FEST!", PINK, b_size=90)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.95, 1.2, eio(prog(u, wake, d))), fx=lerp(520, 360, eio(prog(u, wake, d))), fy=lerp(1150, 1050, eio(prog(u, wake, d)))))


def S14(t, u, d):
    """Nahaufnahme Brummis neues Knopf-Auge, dann Schwenk zu Blinki ohne Knopf – er zwinkert."""
    w, ui = [], []
    pan = F(14, 0.5)
    w.append(lambda c: kidroom(c, t, night=0.15, sunrise=1.0))
    glint = clamp(math.sin(max(0, u - 0.3) * 5)) if u > 0.3 else 0.0
    w.append(BR(x=380, y=1300, s=1.4, t=t, eye2="button", mouth="smile", happy=False, glint=glint, arm_l=0.3, arm_r=0.3))
    wk = 1.0 if (u > pan + 0.6 and (u - pan) % 2.2 < 0.5) else 0.0
    w.append(R(x=860, y=FLOOR + 40, s=0.75, t=t, mirror=True, look=(-0.7, -0.2), mouth="smile", button=False, wink=wk, arm_l=0.3, arm_r=0.3 + 1.2 * (u > pan + 0.3)))
    if u > pan:
        ui.append(lambda c: (c.save(), c.set_dash([16, 12]), c.new_path(), c.arc(860, FLOOR + 40 - 0.75 * 118, 40 * pop_in(u, pan), 0, 2 * math.pi), c.set_source_rgb(*YEL), c.set_line_width(8), c.stroke(), c.restore()))
        SCR.append(lambda c: WT(c, "BLINKIS KNOPF!", 640, 780, 120 * pop_in(u, pan), RED, t, sw=16))
    else:
        SCR.append(lambda c: WT(c, "EIN NEUES AUGE?", 540, 780, 110 * pop_in(u, 0.3), WHITE, t, sw=16))
    label(u, t, pan, "EIN NEUES AUGE…", "BLINKIS ROTER KNOPF!", RED)
    k = eio(prog(u, pan - 0.3, pan + 0.6))
    return dict(world=w, ui=ui, cam=dict(z=lerp(1.6, 1.25, k), fx=lerp(420, 820, k), fy=lerp(1000, 1250, k)))


def S15(t, u, d):
    """TWIST: Bob zieht ein Funkgerät hervor – „Gute Arbeit, Team. Mission erfüllt.“ – alle salutieren."""
    w, ui = [], []
    pull = F(15, 0.15); talk = F(15, 0.55); sal = F(15, 0.85)
    w.append(lambda c: kidroom(c, t, night=0.15, sunrise=1.0))
    w.append(lambda c: bed(c, 300))
    pb = bob(x=300, y=FLOOR - 290, s=0.5, sit=1.0, look=(0.6, 0.1), mouth="smile" if u < talk else "o", ma=0.8 + 0.3 * math.sin(t * 14) * (talk < u < sal),
             brow=0.4 * (u > pull), arm_l=-0.3, arm_r=0.3 + 2.0 * eo(prog(u, pull, pull + 0.4)), t=t, shades=0.0)
    w.append(lambda c: draw_bob(c, pb))
    w.append(BR(x=170, y=FLOOR - 330, s=0.45, t=t, eye2="button", happy=u > sal, mouth="o" if pull < u < sal else "smile", rot=0.1))
    w.append(lambda c: blanket(c, 300))
    k = eo(prog(u, pull, pull + 0.5))
    hx, hy = head_pos(pb)
    w.append(lambda c: walkie(c, lerp(420, hx + 150, k), lerp(FLOOR - 330, hy + 60, k), 0.75, 0.15, led=1.0 if u > talk else 0.0, t=t))
    salute = u > sal
    shock = pull + 0.3 < u < sal
    w.append(R(x=640, y=FLOOR + 30, s=0.4, t=t, look=(-0.8, -0.4), mouth="o" if shock else "smile", es=1.0 + 0.3 * shock, button=False,
               arm_l=0.3, arm_r=2.9 if salute else 0.3))
    w.append(lambda c: dino(c, 830, FLOOR + 40, 0.21, t, dirn=-1, mouth=0.6 if shock else 0.2, happy=salute))
    w.append(lambda c: ftruck(c, 980, FLOOR + 60, 0.32, t, mirror=True, look=(-1, -0.4), happy=salute))
    w.append(lambda c: ballerina(c, 1000, FLOOR - 80, 0.15, t, arm_up=1.0 if salute else 0.0, mouth="o" if shock else "smile", happy=salute))
    if u > talk:
        SCR.append(lambda c: say(c, 600, 640, ["Gute Arbeit, Team.", "Mission erfüllt."], pop_in(u, talk), tail=(-0.5, 1), size=58, col=rgb("E0FFE0"), txtcol=rgb("1E7F3A")))
    if u > pull + 0.3:
        SCR.append(lambda c: WT(c, "BOB IST DER CHEF?!", 540, 1330, 120 * pop_in(u, pull + 0.3), YEL, t, sw=18))
    if salute:
        ui.append(lambda c: confetti(c, t, ST[15] + sal))
    label(u, t, talk, "EIN FUNKGERÄT?!", "BOB WAR DER BOSS DER MISSION!", YEL, b_size=86)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[15] + pull + 0.3, 0.12)],
                cam=dict(z=lerp(1.0, 0.9, eio(prog(u, sal - 0.4, d))), fx=lerp(420, 560, eio(prog(u, sal - 0.4, d))), fy=lerp(1100, 1150, eio(prog(u, sal - 0.4, d))),
                         rot=0.02 * math.sin(t * 35) * (pull + 0.3 < u < pull + 0.7)))


def S16(t, u, d):
    schreib = F(16, 0.55)
    folge = F(16, 0.82)
    w = [lambda c: kidroom(c, t, night=0.3, sunrise=1.0)]
    kq = prog(u, 0, 0.3)

    def endcard(c):
        c.set_source_rgba(0.04, 0.05, 0.15, 0.72 * kq); c.paint()
        s1 = max(0.001, eback(prog(u, 0.05, 0.35)))
        text_out(c, "Was würde DEIN", 540, 430, 92 * s1, WHITE, sw=14)
        text_out(c, "Spielzeug nachts", 540, 550, 92 * s1, rgb("8FE3FF"), sw=14)
        text_out(c, "tun?", 540, 690, 130 * s1, YEL, sw=16)
        s2 = max(0.001, eback(prog(u, 0.4, 0.7)))
        robot(c, 360, 1290, 0.42 * s2, t, look=(0.5, -0.2), mouth="smile", button=False, arm_l=0.3, arm_r=2.6 + 0.3 * math.sin(t * 10), wink=1.0 if math.sin(t * 2) > 0.7 else 0.0)
        brummi(c, 720, 1290, 0.75 * s2, t, eye2="button", happy=True, arm_l=2.2, arm_r=0.3 + 2.0 * (0.5 + 0.5 * math.sin(t * 8)))
        text_out(c, "Schreib's in die Kommentare!", 540, 1390, 56 * max(0.001, eback(prog(u, schreib, schreib + 0.3))), YEL)
        s4 = max(0.001, eback(prog(u, folge, folge + 0.3)))
        pul = 1 + 0.06 * math.sin(max(0, u - folge - 0.3) * 8)
        c.save(); c.translate(540, 1530); c.scale(s4 * pul, s4 * pul)
        rrect(c, -330, -75, 660, 150, 75); fill_out(c, RED, 8)
        c.restore()
        text_out(c, "+ Folge Bob", 540, 1555, 72 * s4 * pul, WHITE, sw=10)
    return dict(world=w, ui=[], cam=dict(z=0.85, fx=540, fy=1100), post=[endcard])


FNS = [S0, S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16]
IMPACTS += [(FA(0, 0.35), 0.3), (FA(1, 0.55), 0.5), (FA(2, 0.5), 0.5), (FA(4, 0.68), 0.3), (FA(6, 0.7), 0.3),
            (FA(7, 0.05), 0.6), (FA(7, 0.6), 0.3), (FA(8, 0.45), 0.2), (FA(12, 0.62), 0.3), (FA(15, 0.15) + 0.3, 0.5)]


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
        os.makedirs("stills49", exist_ok=True)
        for ts in sys.argv[2:]:
            render_png(float(ts), f"stills49/f_{float(ts):05.2f}.png")
    elif sys.argv[1] == "st":
        print(ST, DUR)
    else:
        render_range(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
