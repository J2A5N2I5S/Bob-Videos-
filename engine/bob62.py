#!/usr/bin/env python3
"""Was wäre, wenn jedes Mal, wenn Bob gähnt, ein Tier einschläft – mitten in der Zirkusshow? (>60 s)

Neu: Zoo mit Tor + Gehegen, Löwe (brüllt / kippt um / schnarcht), Giraffe mit beweglichem Hals (sinkt als Brücke
über den Zaun), Affe am Ast + Zoowärter, Zirkus-Plakat, Zirkuszelt innen (Manege, Scheinwerfer, Publikumsreihen),
Elefant auf Riesen-Ball, rollender Ball, Trapez mit Kevin + Flöte (Schlaflied-Noten), Zirkuskasse, Wasserbecher,
Lena kitzelt, Sicherheitsnetz, Konfetti, Gedankenblase mit gähnendem Löwen.
Twist: es geht auch andersrum – der Löwe gähnt, Bob schläft ein."""
import sys, os, math, random, subprocess
import cairo
import bob as B
from bob import (W, H, FPS, FLOOR, rgb, clamp, lerp, prog, eo, ei, eio, eback, bob, walk, draw_bob,
                 sparkle, heart, text_out, rrect, fill_out, line, background, head_pos, hearts_burst,
                 star, OUT, WHITE, YEL, GOLD, GOLD2, GREEN, GREY, RED, BLUE, PINK, TEAR, SKIN, FONT)
from bob12 import vignette
from bob13 import flash
from bob14 import say, pop_in, wobble_text
from bob25 import lerp_c
from bob41 import speed_lines
from bob44 import glow
from bob21 import bedroom as bedroom21, bed, blanket
from bob60 import sky, cloud, hand, kevin, lena, mia, tom, ali, KEV, LENA, MIA, TOM, ALI, WOOD, WOOD2

try:
    from vo62_segments import SEGS
except Exception:
    SEGS = [(i * 4.0, i * 4.0 + 3.8) for i in range(18)]

NS = len(SEGS)
PADS = [0.5] * (NS - 1) + [1.8]
VO_DELAY = 0.05
ST = [0.0]
for (a, b), pd in zip(SEGS, PADS):
    ST.append(round(ST[-1] + (b - a) + pd, 2))
DUR = ST[-1]


def F(i, f):
    return VO_DELAY + f * (SEGS[i][1] - SEGS[i][0])


def FA(i, f):
    return ST[i] + F(i, f)


def D(p):
    return lambda c: draw_bob(c, p)


MANE = rgb("C9772B"); LION = rgb("F2B54A"); ELE = rgb("A7AFBF"); ELE2 = rgb("8B93A6")
MONK = rgb("9A6235"); MONK2 = rgb("E8C49A"); GIR = rgb("F4C55B"); SPOT = rgb("B9702E")
TENT1 = rgb("D7263D"); TENT2 = rgb("FFF4E6"); SAWD = rgb("E8B77A")
KEEP = rgb("8D9B5A")


# ------------------------------------------------------------------ Tiere
def zzz(c, x, y, t, a=1.0, s=1.0):
    if a <= 0.01:
        return
    for k in range(3):
        ph = (t * 0.7 + k / 3) % 1
        text_out(c, "Z", x + ph * 120 * s + 20 * math.sin(t * 3 + k), y - ph * 260 * s, (40 + 50 * ph) * s, WHITE, a * (1 - ph * 0.6), sw=8)


def lion(c, x, y, s, t, sleep=0.0, roar=0.0, yawn=0.0, mirror=False, tilt=0.0):
    """y = Bodenlinie. sleep 0..1 kippt ihn auf die Seite (tilt)."""
    c.save(); c.translate(x, y); c.scale(s * (-1 if mirror else 1), s)
    c.rotate(tilt)
    br = 1 + 0.03 * math.sin(t * 2.5) * (sleep > 0.5)
    # Schwanz
    c.new_path(); c.move_to(-200, -170); c.curve_to(-320, -150, -330, -300, -300 + 20 * math.sin(t * 3), -340)
    c.set_source_rgb(*OUT); c.set_line_width(24); c.stroke_preserve(); c.set_source_rgb(*LION); c.set_line_width(12); c.stroke()
    c.new_path(); c.arc(-300 + 20 * math.sin(t * 3), -350, 28, 0, 2 * math.pi); fill_out(c, MANE, 6)
    # Beine
    for lx in (-150, -80, 90, 160):
        rrect(c, lx - 28, -150, 56, 150, 22); fill_out(c, LION, 7)
    # Körper
    c.new_path(); c.save(); c.translate(0, -190); c.scale(240 * br, 110 * br); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); fill_out(c, LION, 8)
    # Kopf + Mähne
    c.save(); c.translate(200, -300)
    n = 16
    c.new_path()
    for k in range(n * 2):
        an = k / (n * 2) * 2 * math.pi
        r = 175 if k % 2 == 0 else 140
        (c.move_to if k == 0 else c.line_to)(math.cos(an) * r, math.sin(an) * r)
    c.close_path(); fill_out(c, MANE, 8)
    c.new_path(); c.arc(0, 0, 112, 0, 2 * math.pi); fill_out(c, LION, 7)
    for ex in (-42, 42):
        if sleep > 0.5:
            c.new_path(); c.arc(ex, -18, 22, 0.15 * math.pi, 0.85 * math.pi); c.set_source_rgb(*OUT); c.set_line_width(8); c.stroke()
        else:
            c.new_path(); c.arc(ex, -20, 22, 0, 2 * math.pi); fill_out(c, WHITE, 6)
            c.new_path(); c.arc(ex + 8, -18, 10, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
    # Nase
    c.new_path(); c.move_to(-20, 18); c.line_to(20, 18); c.line_to(0, 38); c.close_path(); fill_out(c, rgb("7A3B1E"), 4)
    mo = max(roar, yawn)
    if mo > 0.05:
        c.new_path(); c.save(); c.translate(0, 70); c.scale(48, 50 * mo); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore()
        fill_out(c, rgb("5A1E1E"), 6)
        for zx in (-28, 28):
            c.new_path(); c.move_to(zx - 9, 70 - 48 * mo); c.line_to(zx + 9, 70 - 48 * mo); c.line_to(zx, 70 - 28 * mo); c.close_path(); fill_out(c, WHITE, 2)
    else:
        line(c, [(-26, 52), (0, 40), (26, 52)], 7)
    if sleep > 0.5:
        bub = 0.5 + 0.5 * math.sin(t * 2.5)
        c.new_path(); c.arc(-40, 70, 14 + 16 * bub, 0, 2 * math.pi); c.set_source_rgba(0.75, 0.9, 1, 0.8); c.fill_preserve()
        c.set_source_rgb(*OUT); c.set_line_width(4); c.stroke()
    c.restore()
    c.restore()


def elephant(c, x, y, s, t, sleep=0.0, trunk=0.0, mirror=False, hat=True):
    """y = Fußlinie. trunk 0 = hängt, 1 = nach vorne/oben gestreckt."""
    c.save(); c.translate(x, y); c.scale(s * (-1 if mirror else 1), s)
    for lx in (-130, -50, 60, 140):
        rrect(c, lx - 40, -200, 80, 200, 26); fill_out(c, ELE, 8)
    c.new_path(); c.save(); c.translate(0, -300); c.scale(260, 170); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); fill_out(c, ELE, 9)
    line(c, [(-250, -330), (-310, -260 + 20 * math.sin(t * 4))], 10)
    # Kopf
    c.save(); c.translate(230, -400)
    # Rüssel
    tw = 0.15 * math.sin(t * 2) * (1 - trunk)
    c.new_path(); c.move_to(70, 20)
    ex_ = lerp(90, 330, trunk); ey_ = lerp(260, -120, trunk)
    c.curve_to(120, 120, lerp(60, 260, trunk) + 40 * tw, lerp(200, 40, trunk), ex_, ey_)
    c.set_source_rgb(*OUT); c.set_line_width(70); c.set_line_cap(cairo.LINE_CAP_ROUND); c.stroke_preserve()
    c.set_source_rgb(*ELE); c.set_line_width(54); c.stroke()
    c.new_path(); c.arc(0, 0, 150, 0, 2 * math.pi); fill_out(c, ELE, 9)
    # Ohr
    flap = 0.08 * math.sin(t * 3) * (sleep < 0.5)
    c.save(); c.translate(-90, 10); c.rotate(flap)
    c.new_path(); c.save(); c.scale(120, 150); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); fill_out(c, ELE2, 8)
    c.new_path(); c.save(); c.scale(80, 105); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); c.set_source_rgb(*rgb("F2B8C6")); c.fill()
    c.restore()
    if sleep > 0.5:
        c.new_path(); c.arc(60, -20, 26, 0.15 * math.pi, 0.85 * math.pi); c.set_source_rgb(*OUT); c.set_line_width(9); c.stroke()
    else:
        c.new_path(); c.arc(60, -30, 26, 0, 2 * math.pi); fill_out(c, WHITE, 6)
        c.new_path(); c.arc(68, -28, 12, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
    if hat:
        c.save(); c.translate(-10, -140); c.rotate(-0.2)
        c.new_path(); c.move_to(-60, 0); c.line_to(0, -130); c.line_to(60, 0); c.close_path(); fill_out(c, RED, 7)
        for k in range(3):
            star(c, -15 + k * 15, -30 - k * 30, 12, 0, YEL)
        c.new_path(); c.arc(0, -135, 18, 0, 2 * math.pi); fill_out(c, YEL, 5)
        c.restore()
    c.restore()
    c.restore()


def circus_ball(c, x, y, r, rot):
    """(x, y) = Mitte."""
    c.save(); c.translate(x, y); c.rotate(rot)
    c.new_path(); c.arc(0, 0, r, 0, 2 * math.pi); fill_out(c, rgb("2E86DE"), 10)
    cols = [RED, YEL, rgb("2E86DE"), YEL]
    for k in range(4):
        c.new_path(); c.move_to(0, 0); c.arc(0, 0, r, k * math.pi / 2, k * math.pi / 2 + math.pi / 4); c.close_path()
        c.set_source_rgb(*cols[k]); c.fill()
    c.new_path(); c.arc(0, 0, r, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.set_line_width(10); c.stroke()
    c.new_path(); c.arc(0, 0, r * 0.25, 0, 2 * math.pi); fill_out(c, WHITE, 8)
    star(c, 0, 0, r * 0.16, 0, RED)
    c.restore()
    c.new_path(); c.arc(x - r * 0.4, y - r * 0.45, r * 0.18, 0, 2 * math.pi); c.set_source_rgba(1, 1, 1, 0.45); c.fill()


def monkey(c, x, y, s, t, rot=0.0, arms_up=0.0, sleep=0.0, mirror=False, grab=0.0):
    """(x, y) = Bauchmitte."""
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s * (-1 if mirror else 1), s)
    # Schwanz
    c.new_path(); c.move_to(-60, 60); c.curve_to(-200, 80, -220, -60, -160 + 15 * math.sin(t * 4), -110)
    c.set_source_rgb(*OUT); c.set_line_width(26); c.stroke_preserve(); c.set_source_rgb(*MONK); c.set_line_width(14); c.stroke()
    for sg in (-1, 1):
        a = lerp(0.5, 2.8, arms_up) * sg
        ax = sg * 60 + math.sin(a) * 150; ay = -30 + math.cos(a) * 150
        line(c, [(sg * 60, -30), (ax, ay)], 34); line(c, [(sg * 60, -30), (ax, ay)], 20, MONK)
        c.new_path(); c.arc(ax, ay, 20, 0, 2 * math.pi); fill_out(c, MONK2, 5)
    for sg in (-1, 1):
        line(c, [(sg * 40, 80), (sg * 80, 170)], 32); line(c, [(sg * 40, 80), (sg * 80, 170)], 18, MONK)
    c.new_path(); c.save(); c.scale(90, 110); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); fill_out(c, MONK, 7)
    c.new_path(); c.save(); c.translate(0, 15); c.scale(55, 70); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); c.set_source_rgb(*MONK2); c.fill()
    # Kopf
    c.save(); c.translate(0, -160)
    for sg in (-1, 1):
        c.new_path(); c.arc(sg * 95, 0, 38, 0, 2 * math.pi); fill_out(c, MONK, 6)
        c.new_path(); c.arc(sg * 95, 0, 20, 0, 2 * math.pi); c.set_source_rgb(*MONK2); c.fill()
    c.new_path(); c.arc(0, 0, 90, 0, 2 * math.pi); fill_out(c, MONK, 7)
    c.new_path(); c.save(); c.translate(0, 20); c.scale(66, 56); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); c.set_source_rgb(*MONK2); c.fill()
    for ex in (-28, 28):
        if sleep > 0.5:
            c.new_path(); c.arc(ex, -5, 14, 0.15 * math.pi, 0.85 * math.pi); c.set_source_rgb(*OUT); c.set_line_width(7); c.stroke()
        else:
            c.new_path(); c.arc(ex, -8, 16, 0, 2 * math.pi); fill_out(c, WHITE, 5)
            c.new_path(); c.arc(ex + 4, -6, 7, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
    c.new_path(); c.move_to(-25, 45); c.curve_to(-10, 62, 10, 62, 25, 45); c.set_source_rgb(*OUT); c.set_line_width(7); c.stroke()
    c.restore()
    c.restore()


def giraffe(c, x, y, s, t, neck=0.15, sleep=0.0, mirror=False):
    """y = Fußlinie. neck = Neigung des Halses (0 = senkrecht, 1.4 = waagerecht nach vorn)."""
    c.save(); c.translate(x, y); c.scale(s * (-1 if mirror else 1), s)
    for lx in (-110, -60, 60, 110):
        rrect(c, lx - 18, -420, 36, 420, 14); fill_out(c, GIR, 6)
    c.new_path(); c.save(); c.translate(0, -460); c.scale(180, 95); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); fill_out(c, GIR, 8)
    for (sx, sy) in ((-90, -480), (10, -440), (90, -480), (-30, -500)):
        c.new_path(); c.arc(sx, sy, 22, 0, 2 * math.pi); c.set_source_rgb(*SPOT); c.fill()
    c.save(); c.translate(120, -500); c.rotate(neck + 0.03 * math.sin(t * 1.5))
    rrect(c, -38, -760, 76, 790, 34); fill_out(c, GIR, 7)
    for k in range(5):
        c.new_path(); c.arc(0, -110 - k * 130, 20, 0, 2 * math.pi); c.set_source_rgb(*SPOT); c.fill()
    c.save(); c.translate(30, -790); c.rotate(-neck * 0.6)
    c.new_path(); c.save(); c.scale(100, 58); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); fill_out(c, GIR, 7)
    if sleep > 0.5:
        c.new_path(); c.arc(25, -12, 16, 0.15 * math.pi, 0.85 * math.pi); c.set_source_rgb(*OUT); c.set_line_width(7); c.stroke()
    else:
        c.new_path(); c.arc(25, -15, 15, 0, 2 * math.pi); fill_out(c, WHITE, 5)
        c.new_path(); c.arc(30, -14, 7, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
    for sg in (-25, 15):
        line(c, [(sg, -45), (sg - 5, -95)], 8); c.new_path(); c.arc(sg - 5, -100, 13, 0, 2 * math.pi); fill_out(c, SPOT, 4)
    c.restore()
    c.restore()
    c.restore()


def giraffe_headpos(x, y, s, neck, mirror=False):
    m = -1 if mirror else 1
    bx, by = 120, -500
    hx = bx + math.sin(neck) * 790 + 30 * math.cos(neck)
    hy = by - math.cos(neck) * 790 + 30 * math.sin(neck)
    return x + hx * s * m, y + hy * s


def keeper(**kw):
    d = dict(body=KEEP, cap=True); d.update(kw); return bob(**d)


# ------------------------------------------------------------------ Kulissen
def zoo(c, t, gate=True):
    c.rectangle(-4000, -4000, 10000, 10000); c.set_source_rgb(*rgb("86CFFF")); c.fill()
    sky(c, rgb("86CFFF"), rgb("EAF8FF"))
    cloud(c, 150 + 20 * math.sin(t * 0.4), 230, 1.0); cloud(c, 900, 160, 0.8)
    c.new_path(); c.arc(940, 300, 80, 0, 2 * math.pi); fill_out(c, YEL, 6)
    # Hügel + Bäume
    c.new_path(); c.move_to(-3000, 1050); c.curve_to(-200, 850, 600, 900, 4000, 1000); c.line_to(4000, 5000); c.line_to(-3000, 5000); c.close_path()
    fill_out(c, rgb("9ED86F"), 7)
    for k, x in enumerate((-500, -120, 260, 700, 1100, 1500)):
        line(c, [(x, 1060), (x, 900)], 22, WOOD2)
        c.new_path(); c.arc(x, 840, 110 + 20 * (k % 2), 0, 2 * math.pi); fill_out(c, rgb("4FAE5C"), 7)
    c.rectangle(-4000, FLOOR - 60, 10000, 5000); c.set_source_rgb(*rgb("E3C88F")); c.fill()
    line(c, [(-4000, FLOOR - 60), (6000, FLOOR - 60)], 6)


def fence(c, x0, x1, top, base, col=WOOD):
    for x in range(int(x0), int(x1), 70):
        rrect(c, x - 14, top, 28, base - top, 8); fill_out(c, col, 5)
    for yy in (top + 40, base - 60):
        rrect(c, x0 - 20, yy - 12, x1 - x0 + 20, 24, 8); fill_out(c, col, 5)


def zoo_sign(c, x, y, s, txt="ZOO"):
    c.save(); c.translate(x, y); c.scale(s, s)
    for sg in (-1, 1):
        line(c, [(sg * 260, 0), (sg * 260, 420)], 22, WOOD2)
    rrect(c, -320, -110, 640, 180, 30); fill_out(c, rgb("2E8B57"), 9)
    text_out(c, txt, 0, 20, 110, YEL, sw=10)
    c.restore()


def poster(c, x, y, s, rot=0.0):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    rrect(c, -230, -320, 460, 640, 16); fill_out(c, rgb("FFF4E6"), 8)
    for k in range(8):
        if k % 2 == 0:
            c.new_path(); c.move_to(0, -120); c.line_to(-230 + k * 57.5, -320); c.line_to(-230 + (k + 1) * 57.5, -320); c.close_path(); c.set_source_rgb(*TENT1); c.fill()
    text_out(c, "ZIRKUS", 0, -40, 90, RED, sw=8)
    text_out(c, "HEUTE", 0, 50, 64, rgb("2A2D6A"), sw=0)
    text_out(c, "ABEND!", 0, 120, 64, rgb("2A2D6A"), sw=0)
    elephant(c, 0, 300, 0.25, 0, hat=True)
    rrect(c, -230, -320, 460, 640, 16); c.set_source_rgb(*OUT); c.set_line_width(8); c.stroke()
    c.restore()


def tent_inside(c, t, lights=1.0, dim=0.0):
    c.rectangle(-4000, -4000, 10000, 10000); c.set_source_rgb(*rgb("3A1630")); c.fill()
    # Zeltbahnen strahlenförmig von der Spitze
    tx, ty = 540, -900
    for k in range(-14, 15):
        a0 = math.pi / 2 + k * 0.09; a1 = a0 + 0.09
        c.new_path(); c.move_to(tx, ty); c.line_to(tx + math.cos(a0) * 4000, ty + math.sin(a0) * 4000)
        c.line_to(tx + math.cos(a1) * 4000, ty + math.sin(a1) * 4000); c.close_path()
        c.set_source_rgb(*lerp_c(TENT1 if k % 2 else TENT2, rgb("2A1030"), 0.25 + 0.5 * dim)); c.fill()
    # Mast + Lichterkette
    line(c, [(540, -900), (540, FLOOR)], 30, rgb("6B4A2B"))
    for k in range(-12, 13):
        x = 540 + k * 110; yy = 420 + 0.002 * (k * 110) ** 2 * 0.25
        c.new_path(); c.arc(x, yy, 14, 0, 2 * math.pi)
        on = (k + int(t * 4)) % 3 != 0
        c.set_source_rgba(1, 0.9, 0.4, (0.95 if on else 0.4) * lights); c.fill()
    # Tribüne mit Publikum (hinten)
    for row in range(3):
        yy = 900 + row * 110
        c.rectangle(-4000, yy, 10000, 110); c.set_source_rgb(*lerp_c(rgb("5B2C6F"), rgb("2A1030"), row * 0.2 + 0.4 * dim)); c.fill()
        for k in range(-20, 32):
            x = k * 90 + (row % 2) * 45
            bob_ = 8 * math.sin(t * 6 + k + row) * lights
            col = [rgb("FFB3C6"), rgb("FFE29A"), rgb("9FE3D9"), rgb("C7B5FF"), rgb("FFC48C")][(k + row) % 5]
            c.new_path(); c.arc(x, yy + 10 + bob_, 34, 0, 2 * math.pi); fill_out(c, lerp_c(col, rgb("2A1030"), 0.5 * dim), 4)
    # Manege
    c.rectangle(-4000, 1230, 10000, 5000); c.set_source_rgb(*lerp_c(rgb("7A2E2E"), rgb("2A1030"), 0.4 * dim)); c.fill()
    c.new_path(); c.save(); c.translate(540, FLOOR + 40); c.scale(900, 260); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore()
    c.set_source_rgb(*lerp_c(SAWD, rgb("6A4A3A"), 0.5 * dim)); c.fill_preserve(); c.set_source_rgb(*OUT); c.set_line_width(8); c.stroke()
    c.new_path(); c.save(); c.translate(540, FLOOR + 40); c.scale(960, 290); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore()
    c.set_source_rgb(*RED); c.set_line_width(36); c.stroke()
    for k in range(24):
        an = k / 24 * 2 * math.pi
        c.new_path(); c.arc(540 + math.cos(an) * 960, FLOOR + 40 + math.sin(an) * 290, 10, 0, 2 * math.pi); c.set_source_rgb(*YEL); c.fill()


def spotlight(c, x0, y0, x1, y1, w, a=0.25, col=(1, 0.95, 0.7)):
    c.new_path(); c.move_to(x0 - 30, y0); c.line_to(x0 + 30, y0); c.line_to(x1 + w, y1); c.line_to(x1 - w, y1); c.close_path()
    c.set_source_rgba(*col, a); c.fill()
    c.new_path(); c.save(); c.translate(x1, y1); c.scale(w, w * 0.25); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore()
    c.set_source_rgba(*col, a * 1.2); c.fill()


def front_crowd(c, t, cheer=0.0, panic=0.0):
    """Vordere Publikumsreihe (Hinterköpfe/Gesichter) am unteren Rand."""
    for k in range(-6, 18):
        x = k * 120 + 30
        r = random.Random(k)
        col = [rgb("FFB3C6"), rgb("FFE29A"), rgb("9FE3D9"), rgb("C7B5FF"), rgb("FFC48C"), rgb("B5E48C")][k % 6]
        jump = abs(math.sin(t * 8 + k)) * 40 * cheer
        y = FLOOR + 470 - jump + 15 * math.sin(t * 20 + k) * panic
        rrect(c, x - 55, y + 20, 110, 200, 40); fill_out(c, col, 6)
        c.new_path(); c.arc(x, y - 30, 58, 0, 2 * math.pi); fill_out(c, SKIN, 6)
        for ex in (-20, 20):
            c.new_path(); c.arc(x + ex, y - 40, 8 + 5 * panic, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
        if panic > 0.5 or cheer > 0.5:
            c.new_path(); c.save(); c.translate(x, y - 5); c.scale(14, 18); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); c.set_source_rgb(*OUT); c.fill()
        else:
            line(c, [(x - 14, y - 5), (x + 14, y - 5)], 5)
        if cheer > 0.5:
            for sg in (-1, 1):
                line(c, [(x + sg * 50, y + 40), (x + sg * 80, y - 80 - jump * 0.5)], 18, SKIN)


def trapeze(c, x, top, length, ang, w=200):
    """Trapez hängt bei (x, top), Stange am Ende. Gibt Stangenmitte zurück."""
    bx = x + math.sin(ang) * length; by = top + math.cos(ang) * length
    for sg in (-1, 1):
        line(c, [(x + sg * w / 2, top), (bx + sg * w / 2, by)], 5, rgb("D0D0D0"))
    line(c, [(bx - w / 2 - 10, by), (bx + w / 2 + 10, by)], 16, rgb("B5651D"))
    return bx, by


def flute(c, x, y, s, rot):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    rrect(c, -150, -16, 300, 32, 14); fill_out(c, rgb("C0C6D0"), 6)
    for k in range(5):
        c.new_path(); c.arc(-80 + k * 40, 0, 6, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
    c.restore()


def notes(c, x, y, t, a=1.0, col=rgb("C7B5FF")):
    for k in range(4):
        ph = (t * 0.6 + k / 4) % 1
        text_out(c, "♪" if k % 2 else "♫", x - ph * 380 + 30 * math.sin(t * 4 + k), y + ph * 300, 70, col, a * (1 - ph), sw=6)


def cashbox(c, x, y, s, rot=0.0, open_=0.0):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    rrect(c, -120, -90, 240, 160, 16); fill_out(c, rgb("C0392B"), 8)
    c.save(); c.translate(-120, -90); c.rotate(-open_ * 1.2)
    rrect(c, 0, -30, 240, 40, 10); fill_out(c, rgb("A93226"), 7)
    c.restore()
    rrect(c, -40, -40, 80, 50, 8); fill_out(c, YEL, 5)
    text_out(c, "€", 0, 2, 40, rgb("2A2D6A"), sw=0)
    line(c, [(-60, -90), (-40, -130), (40, -130), (60, -90)], 9)
    c.restore()


def net(c, x0, x1, y, sag=0.0):
    for k in range(int((x1 - x0) / 60) + 1):
        xx = x0 + k * 60
        line(c, [(xx, y + sag * math.sin(math.pi * (xx - x0) / (x1 - x0))), (xx, y + 120 + sag * 0.5)], 3, WHITE, 0.7)
    c.new_path(); c.move_to(x0, y)
    for k in range(21):
        xx = lerp(x0, x1, k / 20)
        c.line_to(xx, y + sag * math.sin(math.pi * k / 20))
    c.set_source_rgb(*WHITE); c.set_line_width(5); c.stroke()
    for pole in (x0, x1):
        line(c, [(pole, y - 20), (pole, FLOOR + 200)], 14, rgb("6B4A2B"))


def confetti(c, t, t0, a=1.0, n=60):
    if t < t0:
        return
    r = random.Random(4)
    for k in range(n):
        x = r.uniform(-200, 1300); sp = r.uniform(150, 350)
        y = -100 + ((t - t0) * sp + r.uniform(0, 1900)) % 2100 - 100
        c.save(); c.translate(x + 30 * math.sin(t * 3 + k), y); c.rotate(t * 4 + k)
        c.rectangle(-12, -6, 24, 12); c.set_source_rgba(*[RED, YEL, BLUE, GREEN, PINK][k % 5], a); c.fill()
        c.restore()


def cup(c, x, y, s, rot):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    c.new_path(); c.move_to(-50, -80); c.line_to(50, -80); c.line_to(38, 60); c.line_to(-38, 60); c.close_path(); fill_out(c, rgb("BFE8FF"), 6)
    c.restore()


def splash_drops(c, x, y, q, a=1.0):
    if q <= 0 or q >= 1:
        return
    for k in range(10):
        an = -math.pi * 0.9 + k * 0.2
        r = 40 + q * 220
        c.new_path(); c.arc(x + math.cos(an) * r, y + math.sin(an) * r + q * q * 200, 14 * (1 - q * 0.5), 0, 2 * math.pi)
        c.set_source_rgba(0.5, 0.8, 1, a * (1 - q)); c.fill()


def thought(c, x, y, s, a=1.0):
    c.save(); c.translate(x, y); c.scale(s, s)
    for (dx, dy, r) in ((-200, 200, 30), (-150, 150, 45)):
        c.new_path(); c.arc(dx, dy, r, 0, 2 * math.pi); fill_out(c, WHITE, 6)
    c.new_path()
    for k in range(10):
        an = k / 10 * 2 * math.pi
        c.arc(math.cos(an) * 230, math.sin(an) * 140, 70, 0, 2 * math.pi)
        c.close_path()
    c.set_source_rgb(*OUT); c.set_line_width(14); c.stroke_preserve(); c.set_source_rgb(*WHITE); c.fill()
    c.new_path(); c.save(); c.scale(260, 170); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); c.set_source_rgb(*WHITE); c.fill()
    c.restore()


def yawn_bob(p, q):
    """Gähn-Pose auf Bob anwenden, q 0..1..0."""
    p.update(mouth="o", ma=1.0 + 1.6 * q, blink=lerp(1.0, 0.12, q), arm_l=lerp(p["arm_l"], -2.7, q), arm_r=lerp(p["arm_r"], 2.7, q),
             sy=p.get("sy", 1.0) * (1 + 0.06 * q))
    return p


def yq(u, a, d=1.2):
    """Gähn-Kurve: rauf, halten, runter."""
    return clamp(min(prog(u, a, a + 0.35), 1 - prog(u, a + d - 0.35, a + d)))


def yawn_wave(c, x, y, q, a=1.0):
    if q <= 0.01:
        return
    for k in range(3):
        r = 120 + k * 90 + q * 120
        c.new_path(); c.arc(x, y, r, -0.6, 0.6); c.set_source_rgba(0.8, 0.8, 1, 0.6 * a * (1 - k * 0.25)); c.set_line_width(10); c.stroke()
_MS = cairo.Context(cairo.ImageSurface(cairo.FORMAT_RGB24, 10, 10))


def fit(txt, size, maxw=960):
    _MS.select_font_face(FONT, cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD); _MS.set_font_size(size)
    w = _MS.text_extents(txt).x_advance
    return size if w <= maxw else size * maxw / w


def WT(c, txt, x, y, size, col=WHITE, t=0.0, sw=14):
    if size <= 0.5:
        return
    y = max(y, 700)
    s_ = fit(txt, size, 920)
    _MS.set_font_size(s_)
    w_ = _MS.text_extents(txt).x_advance
    x = clamp(x, w_ / 2 + 70, W - w_ / 2 - 70)
    wobble_text(c, txt, x, y, s_, col, t, sw=sw)


def label(u, t, t_switch, a_txt, b_txt, b_col=YEL, a_size=100, b_size=110):
    a_size = fit(a_txt, a_size); b_size = fit(b_txt, b_size, 900) if b_txt else 0
    if u > t_switch and b_txt:
        LAB.append(lambda c: WT(c, b_txt, 540, 1730, b_size * eback(prog(u, t_switch, t_switch + 0.25)), b_col, t, sw=16))
    elif u <= t_switch and a_txt:
        LAB.append(lambda c: text_out(c, a_txt, 540, 1730, a_size * pop_in(u, 0.0), WHITE, sw=14))


def sunbeam(c, x0, y0, x1, w0, w1, a=0.3):
    c.new_path(); c.move_to(x0 - w0 / 2, y0); c.line_to(x0 + w0 / 2, y0); c.line_to(x1 + w1 / 2, FLOOR + 40); c.line_to(x1 - w1 / 2, FLOOR + 40); c.close_path()
    c.set_source_rgba(1, 0.95, 0.6, a); c.fill()



# ------------------------------------------------------------------ Szenen
CAPTIONS_RAW = [
    "Du *gähnst* – und ein *Tier* schläft ein!",
    "*Haaa…* – der *Löwe* kippt um! *Schnarch!*",
    "Die *Giraffe* schläft – ihr Hals wird eine *Brücke!*",
    "Der *Affe* plumpst – direkt zum *Zoowärter!*",
    "Heute Abend: die große *Zirkusshow!*",
    "Der *Elefant* balanciert auf dem *Ball!*",
    "Die Show dauert so *lange* …",
    "*Gähn!* – der Ball *rollt* aufs Publikum zu!",
    "Bob *stemmt* sich dagegen!",
    "Wer spielt da ein *Schlaflied?* *KEVIN!*",
    "Er klaut die *Zirkuskasse!*",
    "*Nicht gähnen! Nicht gähnen!*",
    "Lena *kitzelt* – Bob *lacht* los!",
    "Jeder *Lacher* weckt ein *Tier!*",
    "*Rüssel-Stopp!* Kevin landet im *Netz!*",
    "Die *beste Show* aller Zeiten!",
    "Der *Löwe* gähnt … und *Bob* schläft ein!",
    "",
]
CAPTIONS = [(ST[i], ST[i + 1], txt) for i, txt in enumerate(CAPTIONS_RAW) if txt]
IMPACTS = []
LAB = []
SCR = []
POST = []


def S0(t, u, d):
    """Hook: Bob gähnt riesig vor dem Zoo-Tor, Gähn-Wellen, drei Tiere kippen um (Silhouetten-Reihe)."""
    w, ui = [], []
    y0 = F(0, 0.15); fall = F(0, 0.55)
    w.append(lambda c: zoo(c, t))
    w.append(lambda c: zoo_sign(c, 540, 700, 0.9))
    w.append(lambda c: fence(c, -600, 1700, FLOOR - 330, FLOOR - 60))
    q = yq(u, y0, 2.0)
    p = bob(x=540, y=FLOOR + 140, s=0.55, t=t, mouth="smile", look=(0, 0), arm_l=-0.3, arm_r=0.3)
    yawn_bob(p, q)
    hx, hy = head_pos(p)
    w.append(lambda c: lion(c, 160, FLOOR - 60, 0.45, t, sleep=1.0 if u > fall else 0.0, tilt=-0.35 * eo(prog(u, fall, fall + 0.3)),
                            mirror=False))
    w.append(lambda c: monkey(c, 930, FLOOR - 330 - 140 * (1 - eo(prog(u, fall + 0.3, fall + 0.8))), 0.4, t,
                              rot=1.2 * eo(prog(u, fall + 0.3, fall + 0.8)), sleep=1.0 if u > fall + 0.3 else 0.0))
    w.append(D(p))
    if q > 0.05:
        ui.append(lambda c: yawn_wave(c, hx, hy + 40, q))
    if u > fall:
        ui.append(lambda c: zzz(c, 240, FLOOR - 400, t, 1.0))
        ui.append(lambda c: zzz(c, 960, FLOOR - 500, t + 0.4, 1.0 * (u > fall + 0.5)))
        IMPACTS.append((FA(0, 0.55), 0.4))
    if q > 0.4:
        SCR.append(lambda c: WT(c, "HAAAAA…", 540, 640, 150 * pop_in(u, y0 + 0.2, 0.15), rgb("C7B5FF"), t, sw=18))
    label(u, t, F(0, 0.45), "WAS WÄRE, WENN…", "…DEIN GÄHNEN TIERE EINSCHLÄFERT?", YEL, b_size=80)
    return dict(world=w, ui=ui, cam=dict(z=lerp(1.0, 0.72, eio(prog(u, 0, d))), fx=540, fy=lerp(1050, 1150, eio(prog(u, 0, d)))))


def S1(t, u, d):
    """Löwengehege: Löwe brüllt, Bob gähnt – Löwe kippt um, schnarcht."""
    w, ui = [], []
    roar_t = F(1, 0.05); yawn_t = F(1, 0.3); tip = F(1, 0.62); snore = F(1, 0.85)
    w.append(lambda c: zoo(c, t))
    w.append(lambda c: (rrect(c, 180, 780, 300, 160, 20), fill_out(c, rgb("8E8A7E"), 7)))  # Felsen
    ro = (1.0 if roar_t < u < yawn_t + 0.6 else 0.0) * (0.7 + 0.3 * math.sin(t * 20))
    sl = 1.0 if u > tip else 0.0
    w.append(lambda c: lion(c, 620, FLOOR - 70, 0.75, t, roar=ro if u < tip else 0, sleep=sl, tilt=-1.2 * eo(prog(u, tip, tip + 0.35)) if u > tip else 0,
                            mirror=True))
    w.append(lambda c: fence(c, -900, 1900, FLOOR - 300, FLOOR + 10, rgb("7A7F8C")))
    q = yq(u, yawn_t, tip - yawn_t + 0.3)
    p = bob(x=230, y=FLOOR + 260, s=0.55, t=t, mouth="o" if u > tip else "smile", es=1.0 + 0.5 * (u > tip), look=(1, -0.3), arm_l=-0.3, arm_r=0.3)
    yawn_bob(p, q)
    hx, hy = head_pos(p)
    w.append(D(p))
    if q > 0.05:
        ui.append(lambda c: yawn_wave(c, hx + 60, hy + 40, q))
    if roar_t < u < tip:
        SCR.append(lambda c: WT(c, "ROOAAAR!", 700, 640, 150 * pop_in(u, roar_t, 0.12), rgb("FF9F43"), t, sw=18)) if u < yawn_t + 0.3 else None
    if u > tip:
        IMPACTS.append((FA(1, 0.62), 0.6))
        SCR.append(lambda c: WT(c, "PLUMPS!", 540, 640, 160 * pop_in(u, tip, 0.12), WHITE, t, sw=18)) if u < snore else None
    if u > snore:
        ui.append(lambda c: zzz(c, 780, FLOOR - 420, t, 1.0, 1.3))
        SCR.append(lambda c: WT(c, "SCHNAAARCH!", 540, 640, 140 * pop_in(u, snore, 0.12), rgb("9FE3D9"), t, sw=18))
    label(u, t, tip, "IM ZOO…", "DER LÖWE KIPPT UM!", rgb("FF9F43"))
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.78, 0.86, eio(prog(u, 0, d))), fx=lerp(480, 560, eio(prog(u, 0, d))), fy=1180,
                                        rot=0.015 * math.sin(t * 30) * (roar_t < u < roar_t + 0.6)))


def S2(t, u, d):
    """Giraffe: Bob gähnt, Giraffe schläft ein, Hals sinkt über den Zaun → Brücke; Bob balanciert hinüber."""
    w, ui = [], []
    yawn_t = F(2, 0.1); sink = F(2, 0.4); walk_t = F(2, 0.72)
    w.append(lambda c: zoo(c, t))
    neck = lerp(0.15, 1.45, eio(prog(u, sink, sink + 1.2)))
    gx, gy = 150, FLOOR - 60
    w.append(lambda c: fence(c, 560, 700, FLOOR - 420, FLOOR - 40, WOOD))
    w.append(lambda c: giraffe(c, gx, gy, 0.85, t, neck=neck, sleep=1.0 if u > sink else 0.0))
    hx_, hy_ = giraffe_headpos(gx, gy, 0.85, neck)
    if u > sink + 1.0:
        ui.append(lambda c: zzz(c, hx_ + 40, hy_ - 60, t, 1.0))
    q = yq(u, yawn_t, sink - yawn_t + 0.3)
    if u < walk_t:
        p = bob(x=900, y=FLOOR + 160, s=0.5, t=t, mouth="smile", look=(-1, -0.6), arm_l=-0.3, arm_r=0.3, mirror=True)
        yawn_bob(p, q)
        if u > sink + 0.5:
            p.update(mouth="o", es=1.4, brow_up=40)
    else:
        bq = prog(u, walk_t, d)
        # Bob läuft über den Hals (vom Kopf Richtung Rücken)
        nx0, ny0 = 120 * 0.85 + gx, gy - 500 * 0.85
        x = lerp(hx_ - 40, nx0 + 120, bq); y = lerp(hy_ - 40, ny0 - 40, bq)
        p = bob(x=x, y=y, s=0.32, t=t, mouth="grin", look=(-1, 0), arm_l=-2.0 + 0.3 * math.sin(t * 6), arm_r=2.0 - 0.3 * math.sin(t * 6), mirror=True)
        walk(p, t, 12, 0.3); p.update(arm_l=-1.9, arm_r=1.9)
    w.append(D(p))
    hx, hy = head_pos(p)
    if q > 0.05:
        ui.append(lambda c: yawn_wave(c, hx - 60, hy + 40, q))
    if u > sink + 0.6:
        SCR.append(lambda c: WT(c, "EINE BRÜCKE?!", 540, 600, 140 * pop_in(u, sink + 0.6, 0.15), YEL, t, sw=18))
    label(u, t, sink, "BOB GÄHNT NOCH MAL…", "DIE GIRAFFE SCHLÄFT!", YEL)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.62, 0.7, eio(prog(u, 0, d))), fx=lerp(600, 520, eio(prog(u, 0, d))), fy=lerp(1050, 1000, eio(prog(u, 0, d)))))


def S3(t, u, d):
    """Affe schläft ein, fällt vom Ast – Zoowärter fängt ihn."""
    w, ui = [], []
    fall = F(3, 0.15); catch = F(3, 0.55)
    w.append(lambda c: zoo(c, t))
    # großer Baum
    w.append(lambda c: (line(c, [(820, FLOOR - 40), (800, 420)], 70, WOOD2), line(c, [(800, 560), (420, 470)], 34, WOOD2),
                        c.new_path(), c.arc(760, 330, 260, 0, 2 * math.pi), fill_out(c, rgb("4FAE5C"), 8)))
    kx = lerp(900, 470, eo(prog(u, fall, catch)))
    kp = keeper(x=kx, y=FLOOR + 120, s=0.5, t=t, mouth="o" if u < catch else "grin", es=1.3, look=(-0.5, -1), arm_l=-2.4, arm_r=2.4, mirror=True)
    if u < catch:
        walk(kp, t, 18, 0.5); kp.update(arm_l=-2.4, arm_r=2.4)
    w.append(D(kp))
    khx, khy = head_pos(kp)
    if u < fall:
        mx, my, mr = 470, 470 + 140, 0.0
        w.append(lambda c: monkey(c, 470, 470 + 160, 0.45, t, rot=0.0, arms_up=1.0, sleep=1.0 * (u > fall - 0.5)))
    elif u < catch:
        fq = prog(u, fall, catch)
        mx = lerp(470, kx, fq); my = lerp(630, khy - 200, ei(fq))
        w.append(lambda c: monkey(c, mx, my, 0.45, t, rot=fq * 5.5, sleep=1.0))
    else:
        w.append(lambda c: monkey(c, kx, khy - 230, 0.42, t, rot=1.4, sleep=1.0))
        ui.append(lambda c: zzz(c, kx + 40, khy - 380, t, 1.0))
        ui.append(lambda c: hearts_burst(c, u, catch, kx, khy - 300, 6, 3, 220))
    p = bob(x=180, y=FLOOR + 200, s=0.45, t=t, mouth="grin" if u > catch else "o", happy=u > catch + 0.3, look=(1, -0.6), arm_l=-0.3,
            arm_r=0.3 if u < fall else 2.4)
    w.append(D(p))
    if fall < u < catch:
        SCR.append(lambda c: WT(c, "HUIII!", 540, 700, 150 * pop_in(u, fall, 0.12), YEL, t, sw=18))
    if u > catch:
        SCR.append(lambda c: WT(c, "GEFANGEN!", 540, 700, 150 * pop_in(u, catch, 0.12), rgb("9FE3D9"), t, sw=18))
        IMPACTS.append((FA(3, 0.55), 0.4))
    label(u, t, catch, "DER AFFE PLUMPST…", "…IN DIE ARME VOM ZOOWÄRTER!", YEL, b_size=84)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.68, 0.74, eio(prog(u, 0, d))), fx=lerp(560, 520, prog(u, 0, d)), fy=lerp(1000, 1100, eio(prog(u, 0, d)))))


def S4(t, u, d):
    """Bob hält sich den Mund zu, Plakat 'Zirkus heute Abend' fliegt ins Bild."""
    w, ui = [], []
    oh = F(4, 0.3); post = F(4, 0.5)
    w.append(lambda c: zoo(c, t))
    w.append(lambda c: fence(c, -900, 1900, FLOOR - 330, FLOOR - 60))
    sh = 0.03 * math.sin(t * 30) * (u > post)
    p = bob(x=360, y=FLOOR + 160, s=0.58, t=t, mouth="line", es=1.0 + 0.5 * (u > oh), brow_up=40 * (u > oh), look=(1, -0.3), arm_l=-2.9, arm_r=2.9, rot=sh)
    w.append(D(p))
    hx, hy = head_pos(p)
    w.append(lambda c: (rrect(c, hx - 80, hy + 40, 160, 80, 36), fill_out(c, SKIN, 8)))  # Hände vorm Mund
    if u > post:
        pq = eback(prog(u, post, post + 0.4))
        w.append(lambda c: poster(c, 820, 900, 0.95 * pq, 0.08 + 0.05 * math.sin(t * 2)))
    if u > oh:
        SCR.append(lambda c: WT(c, "OH NEIN!", 540, 600, 150 * pop_in(u, oh, 0.12), RED, t, sw=18))
        IMPACTS.append((FA(4, 0.3), 0.3))
    label(u, t, post, "MUND ZU!", "HEUTE ABEND: ZIRKUS!", YEL)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.9, 0.78, eio(prog(u, 0, d))), fx=lerp(400, 560, eio(prog(u, 0, d))), fy=lerp(1050, 1100, prog(u, 0, d))))


def S5(t, u, d):
    """Zirkuszelt: Scheinwerfer, Publikum, Elefant balanciert auf dem Ball."""
    w, ui = [], []
    ele = F(5, 0.5)
    w.append(lambda c: tent_inside(c, t))
    bx = 560 + 60 * math.sin(t * 1.6)
    r = 170
    w.append(lambda c: spotlight(c, 200, -600, bx, FLOOR + 20, 330, 0.18))
    w.append(lambda c: spotlight(c, 900, -600, bx, FLOOR + 20, 330, 0.18))
    ep = eback(prog(u, ele - 0.8, ele - 0.2))
    w.append(lambda c: circus_ball(c, bx, FLOOR + 20 - r, r, -t * 1.6 * 0.6))
    w.append(lambda c: elephant(c, bx - 20, FLOOR + 20 - 2 * r + 20, 0.55 * max(0.01, ep), t, trunk=0.6 + 0.3 * math.sin(t * 3)))
    w.append(lambda c: front_crowd(c, t, cheer=1.0 if u > ele else 0.3))
    if u > ele:
        SCR.append(lambda c: WT(c, "TÄTÄRÄÄÄ!", 540, 520, 150 * pop_in(u, ele, 0.15), YEL, t, sw=18))
    ui.append(lambda c: [star(c, 540 + 520 * math.cos(t * 0.8 + k * 1.2), 300 + 120 * math.sin(t * 1.1 + k), 30, t + k, YEL, 0.8) for k in range(5)])
    label(u, t, ele, "DIE ZIRKUSSHOW!", "DER ELEFANT BALANCIERT!", YEL)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.6, 0.72, eio(prog(u, 0, d))), fx=540, fy=lerp(900, 1050, eio(prog(u, 0, d)))))


def S6(t, u, d):
    """Bob im Publikum, wird immer müder – Uhr am Mast tickt, Augen fallen zu."""
    w, ui = [], []
    w.append(lambda c: tent_inside(c, t, dim=0.3))
    tired = prog(u, 0.0, d)
    # große Uhr am Mast
    hrs = lerp(0, 2 * math.pi * 1.5, eio(prog(u, 0, d)))
    w.append(lambda c: (c.new_path(), c.arc(540, 560, 120, 0, 2 * math.pi), fill_out(c, WHITE, 8),
                        line(c, [(540, 560), (540 + math.sin(hrs) * 90, 560 - math.cos(hrs) * 90)], 9),
                        line(c, [(540, 560), (540 + math.sin(hrs / 12) * 60, 560 - math.cos(hrs / 12) * 60)], 12)))
    # Bob in der Reihe zwischen Lena und Tom
    lp = lena(x=200, y=FLOOR + 300, s=0.5, t=t, mouth="grin", happy=True, arm_l=-2.4 + 0.3 * math.sin(t * 8), arm_r=2.4)
    tp = tom(x=880, y=FLOOR + 300, s=0.5, t=t, mouth="grin", happy=True, arm_l=-2.4, arm_r=2.4 + 0.3 * math.sin(t * 8))
    nod = 0.25 * max(0, math.sin(t * 2.2)) * tired
    p = bob(x=540, y=FLOOR + 300, s=0.55, t=t, mouth="line", blink=lerp(1.0, 0.25, tired) * (0.6 if math.sin(t * 2.2) > 0.6 else 1), bags=tired,
            head_rot=nod, head_dy=40 * nod, arm_l=-0.2, arm_r=0.2, look=(0, 0.5))
    for q in (lp, tp, p):
        w.append(D(q))
    ui.append(lambda c: zzz(c, 640, FLOOR - 260, t, 0.6 * tired, 0.7))
    if u > d * 0.5:
        ui.append(lambda c: say(c, 360, 800, ["so … müde …"], pop_in(u, d * 0.5, 0.2), (0.4, 1), size=54, col=rgb("E6E6F0")))
    label(u, t, d * 0.5, "DIE SHOW DAUERT…", "…UND DAUERT…", rgb("C7B5FF"))
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.05, 0.03, 0.12), 0.5 * tired)],
                cam=dict(z=lerp(0.7, 0.95, eio(prog(u, 0, d))), fx=540, fy=lerp(1050, 1150, eio(prog(u, 0, d)))))


def S7(t, u, d):
    """Gähn! Elefant schläft auf dem Ball ein, rutscht runter, Ball rollt aufs Publikum zu."""
    w, ui = [], []
    yawn_t = F(7, 0.02); sleep_t = F(7, 0.3); roll = F(7, 0.55)
    w.append(lambda c: tent_inside(c, t))
    r = 170
    if u < roll:
        bx, by, rot = 560, FLOOR + 20 - r, 0.0
    else:
        rq = prog(u, roll, d + 0.4)
        bx = 560 + 120 * math.sin(rq * 3); by = FLOOR + 20 - r + 420 * ei(rq); rot = rq * 8
    rr = r * (1 + 0.9 * (ei(prog(u, roll, d + 0.4)) if u > roll else 0))
    w.append(lambda c: circus_ball(c, bx, by - (rr - r), rr, rot))
    if u < roll:
        tilt = 0.25 * eo(prog(u, sleep_t, roll))
        w.append(lambda c: (c.save(), c.translate(560, FLOOR + 20 - 2 * r + 20), c.rotate(tilt), elephant(c, 0, 0, 0.55, t, sleep=1.0 if u > sleep_t else 0.0), c.restore()))
    else:
        eq = prog(u, roll, roll + 0.5)
        w.append(lambda c: (c.save(), c.translate(lerp(560, 260, eq), lerp(FLOOR + 20 - 2 * r + 20, FLOOR + 30, eq)), c.rotate(lerp(0.25, -0.3, eq)),
                            elephant(c, 0, 0, 0.55, t, sleep=1.0), c.restore()))
        ui.append(lambda c: zzz(c, 360, FLOOR - 330, t, 1.0, 1.2))
    w.append(lambda c: front_crowd(c, t, panic=1.0 if u > roll else 0.0))
    # Bob-Kopf im Bild-Eck: gähnt
    q = yq(u, yawn_t, sleep_t - yawn_t + 0.4)
    if u < roll:
        p = bob(x=170, y=FLOOR + 380, s=0.45, t=t, mouth="line", look=(1, -0.5), arm_l=-0.3, arm_r=0.3)
        yawn_bob(p, q)
        if u > sleep_t + 0.4:
            p.update(mouth="o", es=1.5, brow_up=45)
        w.append(D(p))
        hx, hy = head_pos(p)
        if q > 0.05:
            ui.append(lambda c: yawn_wave(c, hx + 60, hy + 30, q))
    if u > roll:
        SCR.append(lambda c: WT(c, "ACHTUNG!!!", 540, 520, 160 * pop_in(u, roll, 0.12), RED, t, sw=18))
        IMPACTS.append((FA(7, 0.55), 0.6))
    elif u > sleep_t:
        SCR.append(lambda c: WT(c, "SCHNARCH…", 540, 520, 140 * pop_in(u, sleep_t, 0.12), rgb("9FE3D9"), t, sw=18))
    label(u, t, roll, "BOB GÄHNT…", "DER BALL ROLLT LOS!", RED)
    return dict(world=w, ui=ui, post=[lambda c: speed_lines(c, t, 0.3 * (u > roll))],
                cam=dict(z=lerp(0.62, 0.7, eio(prog(u, 0, d))), fx=540, fy=lerp(950, 1150, eio(prog(u, roll, d))),
                         rot=0.02 * math.sin(t * 30) * (u > roll)))


def S8(t, u, d):
    """Bob springt in die Manege, stemmt sich gegen den Riesen-Ball."""
    w, ui = [], []
    jump = F(8, 0.25); push = F(8, 0.5)
    w.append(lambda c: tent_inside(c, t))
    r = 330
    bx = lerp(520, 640, eo(prog(u, 0, push))) - 30 * eo(prog(u, push, d)) + 8 * math.sin(t * 25) * (u > push)
    w.append(lambda c: circus_ball(c, bx, FLOOR + 140 - r, r, -prog(u, 0, push) * 2 + 0.03 * math.sin(t * 25)))
    if u < jump:
        p = bob(x=lerp(-100, 120, prog(u, 0, jump)), y=FLOOR + 200 - 200 * math.sin(math.pi * prog(u, 0, jump)), s=0.5, t=t, mouth="grin", brow=-1,
                look=(1, 0), arm_l=-2.6, arm_r=2.6)
    else:
        p = bob(x=bx - r - 120, y=FLOOR + 160, s=0.5, t=t, mouth="grin", brow=-1, es=0.8, look=(1, 0), arm_l=-0.4, arm_r=1.6, rot=0.35,
                blush=0.6 + 0.4 * math.sin(t * 10), rage=0.5)
        p["arm_l"] = 1.4
    w.append(D(p))
    w.append(lambda c: front_crowd(c, t, panic=1.0))
    if u > push:
        ui.append(lambda c: [line(c, [(bx - r - 250 + k * 20, FLOOR - 220 + k * 50), (bx - r - 320 + k * 20, FLOOR - 220 + k * 50)], 7, WHITE, 0.8) for k in range(4)])
        SCR.append(lambda c: WT(c, "HNNNGGG!", 540, 520, 150 * pop_in(u, push, 0.12), YEL, t, sw=18))
        IMPACTS.append((FA(8, 0.5), 0.5))
    label(u, t, push, "BOB SPRINGT IN DIE MANEGE…", "…UND STEMMT SICH DAGEGEN!", YEL, a_size=80, b_size=86)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.6, 0.72, eio(prog(u, 0, d))), fx=lerp(400, 380, prog(u, 0, d)), fy=lerp(1100, 1150, prog(u, 0, d)),
                                        rot=0.012 * math.sin(t * 40) * (u > push)))


def S9(t, u, d):
    """Kamera fährt hoch: Kevin auf dem Trapez spielt Flöte – Schlaflied-Noten."""
    w, ui = [], []
    reveal = F(9, 0.4); grin = F(9, 0.7)
    w.append(lambda c: tent_inside(c, t, dim=0.2))
    ang = 0.35 * math.sin(t * 1.4)
    bx, by = 540 + math.sin(ang) * 520, 0 + math.cos(ang) * 520
    w.append(lambda c: trapeze(c, 540, 0, 520, ang))
    kp = kevin(x=bx, y=by + 5, s=0.42, t=t, sit=1.0, mouth="o" if u < grin else "grin", brow=-1, look=(-1, 0.4) if u < grin else (0, 0.3),
               arm_l=-1.7, arm_r=-1.2, mirror=True)
    w.append(D(kp))
    hx, hy = head_pos(kp)
    w.append(lambda c: flute(c, hx - 60, hy + 60, 0.55, 0.25))
    ui.append(lambda c: notes(c, hx - 140, hy + 40, t, 1.0))
    if u > reveal:
        w.append(lambda c: spotlight(c, 100, -900, bx, by + 80, 200, 0.25, (0.6, 1, 0.6)))
        SCR.append(lambda c: WT(c, "KEVIN!", 540, 1300, 170 * pop_in(u, reveal, 0.12), KEV, t, sw=18))
        IMPACTS.append((FA(9, 0.4), 0.4))
    if u > grin:
        ui.append(lambda c: say(c, hx - 330, hy - 130, ["Gähn, Bob!", "GÄÄHN!"], pop_in(u, grin, 0.2), (0.6, 1), size=54, col=rgb("E8FFE8")))
    label(u, t, reveal, "WER SPIELT DA EIN SCHLAFLIED?", "KEVIN!", KEV, a_size=80)
    fy = lerp(1100, by + 100, eio(prog(u, 0, reveal)))
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.02, 0.06, 0.02), 0.35)],
                cam=dict(z=lerp(0.6, 0.85, eio(prog(u, 0, reveal))), fx=lerp(540, bx, eio(prog(u, 0, reveal))), fy=fy))


def S10(t, u, d):
    """Kevin schwingt runter, schnappt die Zirkuskasse vom Kassentisch, alle Tiere schnarchen."""
    w, ui = [], []
    grab = F(10, 0.5)
    w.append(lambda c: tent_inside(c, t, dim=0.4))
    w.append(lambda c: (elephant(c, 220, FLOOR + 60, 0.45, t, sleep=1.0), zzz(c, 320, FLOOR - 300, t, 0.9)))
    w.append(lambda c: (lion(c, 1010, FLOOR + 40, 0.45, t, sleep=1.0, tilt=-0.2, mirror=True), zzz(c, 940, FLOOR - 230, t + 0.5, 0.9)))
    # Kassentisch
    w.append(lambda c: (rrect(c, 420, FLOOR - 140, 240, 180, 10), fill_out(c, rgb("8E44AD"), 7),
                        text_out(c, "KASSE", 540, FLOOR - 50, 48, YEL, sw=6)))
    ang = lerp(0.9, -0.5, eio(prog(u, 0, grab + 0.8)))
    L = 1500
    bx, by = 540 + math.sin(ang) * L, -300 + math.cos(ang) * L
    w.append(lambda c: trapeze(c, 540, -300, L, ang))
    kp = kevin(x=bx, y=by + 300, s=0.45, t=t, mouth="grin", brow=-1, look=(-1, 0.6), arm_l=-2.9, arm_r=-2.0 if u < grab else -0.8, mirror=True)
    w.append(D(kp))
    if u < grab:
        w.append(lambda c: cashbox(c, 540, FLOOR - 200, 0.6))
    else:
        hx, hy = hand(kp, 1)
        w.append(lambda c: cashbox(c, hx, hy + 30, 0.6, 0.3 * math.sin(t * 5)))
        ui.append(lambda c: [B.coin(c, hx + 120 * math.cos(t * 3 + k * 2), hy + 80 + 60 * math.sin(t * 4 + k), 24, t * 4 + k) for k in range(3)])
        SCR.append(lambda c: WT(c, "SCHNAPP!", 540, 560, 160 * pop_in(u, grab, 0.12), KEV, t, sw=18))
        IMPACTS.append((FA(10, 0.5), 0.5))
    label(u, t, grab, "ALLE TIERE SCHNARCHEN…", "KEVIN KLAUT DIE KASSE!", KEV, a_size=86, b_size=90)
    return dict(world=w, ui=ui, cam=dict(z=0.7, fx=540, fy=lerp(980, 1080, prog(u, 0, d))))


def S11(t, u, d):
    """Bob kneift sich, kippt Wasser ins Gesicht – nicht gähnen!"""
    w, ui = [], []
    pinch = F(11, 0.05); water_t = F(11, 0.4); chant = F(11, 0.65)
    w.append(lambda c: tent_inside(c, t, dim=0.3))
    sh = 0.05 * math.sin(t * 30) * (u > chant)
    p = bob(x=540, y=FLOOR + 200, s=0.62, t=t, mouth="wavy", es=1.5, brow=-1, look=(0, 0), arm_l=-0.4, arm_r=2.4, rot=sh,
            blink=1.0 if math.sin(t * 3) < 0.85 else 0.4, tears=0.3 * (u > water_t), tt=t)
    if u > water_t:
        p.update(arm_r=2.9, arm_l=-0.4)
    w.append(D(p))
    hx, hy = head_pos(p)
    if u < water_t:
        ui.append(lambda c: (c.new_path(), c.arc(hx + 90, hy + 50, 30 + 4 * math.sin(t * 20), 0, 2 * math.pi), c.set_source_rgba(1, 0.4, 0.5, 0.7), c.fill()))
        SCR.append(lambda c: WT(c, "AUA!", 800, 560, 130 * pop_in(u, pinch, 0.12), PINK, t, sw=16))
    else:
        wq = prog(u, water_t, water_t + 0.5)
        ui.append(lambda c: cup(c, hx + 40, hy - 200, 0.9, lerp(0, -2.4, eo(wq))))
        ui.append(lambda c: splash_drops(c, hx, hy - 60, prog(u, water_t + 0.25, water_t + 1.0)))
        ui.append(lambda c: [line(c, [(hx - 90 + k * 45, hy - 120), (hx - 90 + k * 45, hy - 120 + 160 * prog(u, water_t + 0.2, water_t + 0.7))], 12, rgb("8FD3FF"), 0.7)
                             for k in range(5)])
        SCR.append(lambda c: WT(c, "PLATSCH!", 540, 560, 150 * pop_in(u, water_t + 0.2, 0.12), rgb("8FD3FF"), t, sw=18)) if u < chant else None
    if u > chant:
        SCR.append(lambda c: WT(c, "NICHT GÄHNEN!", 540, 560, 140 * pop_in(u, chant, 0.12), RED, t, sw=18))
    label(u, t, chant, "BOB KÄMPFT…", "NICHT GÄHNEN!!!", RED)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.95, 1.05, eio(prog(u, 0, d))), fx=540, fy=1080 + 10 * math.sin(t * 20) * (u > chant)))


def S12(t, u, d):
    """Lena kitzelt Bob mit einer Feder – Bob lacht los."""
    w, ui = [], []
    tick = F(12, 0.15); laugh = F(12, 0.5)
    w.append(lambda c: tent_inside(c, t, dim=0.2))
    lp = lena(x=lerp(-100, 280, eo(prog(u, 0, tick))), y=FLOOR + 200, s=0.5, t=t, mouth="grin", look=(1, 0), arm_l=-0.3, arm_r=1.6 + 0.3 * math.sin(t * 18))
    w.append(D(lp))
    hx, hy = hand(lp, 1)
    w.append(lambda c: (c.save(), c.translate(hx, hy), c.rotate(-0.6 + 0.4 * math.sin(t * 18)),
                        c.new_path(), c.move_to(0, 0), c.curve_to(60, -40, 160, -40, 200, 0), c.curve_to(160, 30, 60, 30, 0, 0), c.close_path(),
                        fill_out(c, rgb("FF9FCB"), 5), line(c, [(0, 0), (210, 0)], 4), c.restore()))
    lq = u > laugh
    jig = math.sin(t * 22) * 0.12 * lq
    p = bob(x=640, y=FLOOR + 200, s=0.55, t=t, mouth="grin" if u > tick else "line", happy=lq, es=1.0 + 0.4 * (tick < u < laugh), look=(-1, 0),
            mirror=True, arm_l=-2.2 * lq - 0.3, arm_r=2.2 * lq + 0.3, rot=jig, ma=1.2 if lq else 1.0, tears=0.4 * lq, tt=t)
    w.append(D(p))
    if lq:
        ui.append(lambda c: [text_out(c, "HA", 640 + 260 * math.cos(t * 3 + k * 2.1), FLOOR - 650 + 90 * math.sin(t * 4 + k), 70 + 10 * k, YEL, sw=8) for k in range(3)])
        SCR.append(lambda c: WT(c, "HAHAHAHA!", 540, 560, 160 * pop_in(u, laugh, 0.12), YEL, t, sw=18))
        IMPACTS.append((FA(12, 0.5), 0.3))
    elif u > tick:
        SCR.append(lambda c: WT(c, "KILLE KILLE!", 540, 560, 130 * pop_in(u, tick, 0.12), PINK, t, sw=16))
    label(u, t, laugh, "DA KITZELT LENA…", "BOB LACHT LOS!", PINK)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.8, 0.9, eio(prog(u, 0, d))), fx=480, fy=1100))


def S13(t, u, d):
    """Bei jedem Lacher wacht ein Tier auf: Löwe brüllt, Giraffe reckt den Hals, Affe schwingt am Trapez."""
    w, ui = [], []
    a1 = F(13, 0.35); a2 = F(13, 0.6); a3 = F(13, 0.82)
    w.append(lambda c: tent_inside(c, t))
    nk = lerp(1.2, 0.1, eback(prog(u, a2, a2 + 0.5)))
    w.append(lambda c: giraffe(c, 820, FLOOR + 40, 0.75, t, neck=nk, sleep=0.0 if u > a2 else 1.0, mirror=True))
    ro = (0.8 + 0.2 * math.sin(t * 20)) if a1 < u < a1 + 1.2 else 0.0
    w.append(lambda c: lion(c, 230, FLOOR + 60, 0.55, t, sleep=0.0 if u > a1 else 1.0, roar=ro, tilt=0.0 if u > a1 else -0.9))
    ang = 0.6 * math.sin(t * 2.5) if u > a3 else 0.0
    bx, by = 540 + math.sin(ang) * 600, -100 + math.cos(ang) * 600
    w.append(lambda c: trapeze(c, 540, -100, 600, ang))
    if u > a3:
        w.append(lambda c: monkey(c, bx, by + 140, 0.4, t, arms_up=1.0))
    else:
        w.append(lambda c: monkey(c, 540, FLOOR + 160, 0.4, t, rot=1.4, sleep=1.0))
        ui.append(lambda c: zzz(c, 600, FLOOR, t, 0.9))
    if u < a1:
        ui.append(lambda c: zzz(c, 330, FLOOR - 250, t, 0.9))
    for k, (ta, txt, col, x) in enumerate(((a1, "ROAAAR!", rgb("FF9F43"), 300), (a2, "STRECK!", YEL, 760), (a3, "UH-UH-AH!", rgb("9FE3D9"), 540))):
        if u > ta:
            SCR.append(lambda c, ta=ta, txt=txt, col=col, x=x, k=k: WT(c, txt, x, 720 + k * 140, 110 * pop_in(u, ta, 0.12), col, t, sw=16))
            IMPACTS.append((ST[13] + ta, 0.35))
    label(u, t, a1, "JEDER LACHER…", "…WECKT EIN TIER!", YEL)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.56, 0.6, eio(prog(u, 0, d))), fx=540, fy=lerp(1050, 950, eio(prog(u, 0, d)))))


def S14(t, u, d):
    """Elefant stoppt den Ball mit dem Rüssel, Affe schnappt die Kasse, Kevin plumpst ins Netz."""
    w, ui = [], []
    stop = F(14, 0.1); snatch = F(14, 0.45); drop = F(14, 0.72)
    w.append(lambda c: tent_inside(c, t))
    w.append(lambda c: net(c, 560, 1260, FLOOR - 40, sag=lerp(0, 140, eback(prog(u, drop + 0.3, drop + 0.8))) if u > drop + 0.3 else 0))
    # Ball + Elefant links
    r = 230
    bx = lerp(-60, 260, eo(prog(u, 0, stop))) if u < stop + 0.5 else 260
    w.append(lambda c: circus_ball(c, bx, FLOOR + 60 - r, r, -prog(u, 0, stop) * 3))
    w.append(lambda c: elephant(c, 300, FLOOR + 80, 0.5, t, trunk=eback(prog(u, stop - 0.3, stop + 0.2)), mirror=True, hat=True))
    # Kevin am Trapez oben rechts, Affe springt
    if u < drop:
        kx, ky = 900 + 30 * math.sin(t * 2), 500
        w.append(lambda c: trapeze(c, kx, -200, 640, 0.0))
        kp = kevin(x=kx, y=ky + 440, s=0.4, t=t, mouth="grin" if u < snatch else "o", es=1.0 + 0.5 * (u > snatch), look=(-1, 0), arm_l=-3.0, arm_r=-1.6 if u < snatch else -0.4, mirror=True)
        w.append(D(kp))
        khx, khy = hand(kp, 1)
        if u < snatch:
            w.append(lambda c: cashbox(c, khx, khy + 30, 0.5))
            mq = prog(u, stop + 0.6, snatch)
            mx, my = lerp(80, khx, mq), lerp(FLOOR - 200, khy, mq) - 300 * math.sin(math.pi * mq)
            w.append(lambda c: monkey(c, mx, my, 0.35, t, rot=mq * 6, arms_up=1.0))
        else:
            mq = prog(u, snatch, d)
            mx, my = lerp(khx, 200, mq), lerp(khy, FLOOR - 450, mq) - 200 * math.sin(math.pi * mq)
            w.append(lambda c: monkey(c, mx, my, 0.35, t, arms_up=1.0, rot=0.3 * math.sin(t * 6)))
            w.append(lambda c: cashbox(c, mx, my - 120, 0.45))
    else:
        fq = prog(u, drop, drop + 0.4)
        kp = kevin(x=920, y=lerp(940, FLOOR - 40 + 140 * eback(prog(u, drop + 0.3, drop + 0.8)) * (u > drop + 0.3), ei(fq)), s=0.4, t=t, mouth="o", es=1.5,
                   rot=lerp(0, 3.0, fq) if fq < 1 else 3.0 + 0.0, arm_l=-2.6, arm_r=2.6, center=True, stars=1.0 * (u > drop + 0.4))
        if fq >= 1:
            kp.update(rot=math.pi * 0.5 + 0.1 * math.sin(t * 6), y=FLOOR - 80 + 140 * eback(prog(u, drop + 0.3, drop + 0.8)) * 0.5)
        w.append(D(kp))
        w.append(lambda c: monkey(c, 200, FLOOR - 450, 0.35, t, arms_up=1.0, rot=0.3 * math.sin(t * 6)))
        w.append(lambda c: cashbox(c, 200, FLOOR - 570, 0.45))
    if u > stop:
        SCR.append(lambda c: WT(c, "STOPP!", 300, 520, 150 * pop_in(u, stop, 0.12), YEL, t, sw=18)) if u < snatch else None
        IMPACTS.append((FA(14, 0.1), 0.5))
    if u > snatch:
        SCR.append(lambda c: WT(c, "MEINS!", 540, 520, 150 * pop_in(u, snatch, 0.12), rgb("9FE3D9"), t, sw=18)) if u < drop else None
    if u > drop:
        SCR.append(lambda c: WT(c, "PLUMPS!", 760, 520, 160 * pop_in(u, drop, 0.12), KEV, t, sw=18))
        IMPACTS.append((FA(14, 0.72), 0.6))
    label(u, t, drop, "RÜSSEL-STOPP!", "KEVIN PLUMPST INS NETZ!", KEV, b_size=96)
    return dict(world=w, ui=ui, cam=dict(z=0.62, fx=600, fy=1020))


def S15(t, u, d):
    """Verbeugung: Bob + Tiere in der Manege, Publikum jubelt, Konfetti."""
    w, ui = [], []
    w.append(lambda c: tent_inside(c, t))
    w.append(lambda c: spotlight(c, 540, -900, 540, FLOOR + 40, 520, 0.2))
    w.append(lambda c: giraffe(c, 930, FLOOR - 10, 0.6, t, neck=0.15 + 0.1 * math.sin(t * 2), mirror=True))
    w.append(lambda c: elephant(c, 170, FLOOR + 20, 0.45, t, trunk=0.8 + 0.2 * math.sin(t * 3)))
    bow = max(0, math.sin(t * 2.5))
    p = bob(x=540, y=FLOOR + 80, s=0.5, t=t, mouth="grin", happy=True, arm_l=-2.6, arm_r=2.6, rot=0.0, head_dy=30 * bow)
    lp = lena(x=380, y=FLOOR + 100, s=0.42, t=t, mouth="grin", happy=True, arm_l=-2.5, arm_r=2.5)
    w.append(lambda c: lion(c, 720, FLOOR + 100, 0.4, t, roar=0.4 * (math.sin(t * 4) > 0.5), mirror=True))
    w.append(D(lp)); w.append(D(p))
    w.append(lambda c: monkey(c, 540, FLOOR - 470 - 60 * abs(math.sin(t * 5)), 0.3, t, arms_up=1.0))
    w.append(lambda c: front_crowd(c, t, cheer=1.0))
    ui.append(lambda c: confetti(c, t, ST[15]))
    SCR.append(lambda c: WT(c, "BRAVO!!!", 540, 480, 160 * pop_in(u, 0.3, 0.15), YEL, t, sw=18))
    label(u, t, d * 0.45, "DAS PUBLIKUM JUBELT!", "BESTE SHOW ALLER ZEITEN!", YEL, b_size=90)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.62, 0.68, eio(prog(u, 0, d))), fx=540, fy=1080))


def S16(t, u, d):
    """TWIST: Nachts im Bett gähnt Bob – nichts. Gedankenblase: Löwe im Zoo gähnt – Bob schläft sofort ein."""
    w, ui = [], []
    yawn_t = F(16, 0.05); nothing = F(16, 0.25); lion_t = F(16, 0.5); asleep = F(16, 0.78)
    w.append(lambda c: bedroom21(c, t, night=1.0))
    w.append(lambda c: bed(c, 540, 700))
    q = yq(u, yawn_t, nothing - yawn_t + 0.4)
    p = bob(x=290, y=FLOOR - 300, s=0.45, sit=1.0, rot=-1.3, lift=False, mouth="line", t=t, arm_l=-0.3, arm_r=0.3, look=(0.6, -0.5), center=False)
    if u < asleep:
        yawn_bob(p, q)
        p.update(arm_l=-0.3, arm_r=0.3)
    else:
        p.update(blink=0.1, mouth="smile", ma=0.6)
    w.append(D(p))
    w.append(lambda c: blanket(c, 540, 700))
    if nothing < u < lion_t:
        SCR.append(lambda c: WT(c, "… NICHTS?", 540, 560, 130 * pop_in(u, nothing, 0.12), GREY, t, sw=14))
    if u > lion_t:
        tq = eback(prog(u, lion_t, lion_t + 0.4))
        ui.append(lambda c: thought(c, 720, 660, 1.0 * tq))
        ly = yq(u, lion_t + 0.4, 1.6)
        ui.append(lambda c: (c.save(), c.translate(720, 660), c.scale(tq, tq),
                             text_out(c, "ZOO", -150, -60, 46, rgb("2E8B57"), sw=0),
                             lion(c, 10, 110, 0.38, t, yawn=ly, sleep=0.0), c.restore()) if tq > 0.05 else None)
    if u > asleep:
        ui.append(lambda c: zzz(c, 480, FLOOR - 640, t, 1.0, 1.2))
        SCR.append(lambda c: WT(c, "ES GEHT AUCH ANDERSRUM?!", 540, 1330, 110 * pop_in(u, asleep, 0.15), YEL, t, sw=16))
        IMPACTS.append((FA(16, 0.78), 0.3))
    label(u, t, asleep, "NACHTS IM BETT…", "DER LÖWE GÄHNT – BOB SCHLÄFT!", rgb("C7B5FF"), b_size=86)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.02, 0.02, 0.1), 0.35)],
                cam=dict(z=lerp(0.8, 0.9, eio(prog(u, 0, d))), fx=lerp(560, 580, prog(u, 0, d)), fy=lerp(1050, 1000, eio(prog(u, 0, d)))))


def S17(t, u, d):
    schreib = F(17, 0.5)
    folge = F(17, 0.8)
    w = [lambda c: tent_inside(c, t)]
    kq = prog(u, 0, 0.3)

    def endcard(c):
        c.set_source_rgba(0.03, 0.04, 0.15, 0.55 * kq); c.paint()
        s1 = max(0.001, eback(prog(u, 0.05, 0.35)))
        text_out(c, "Welches TIER würdest", 540, 420, 80 * s1, WHITE, sw=14)
        text_out(c, "DU", 540, 540, 120 * s1, YEL, sw=16)
        text_out(c, "einschlafen lassen?", 540, 660, 86 * s1, rgb("FF9F43"), sw=16)
        s2 = max(0.001, eback(prog(u, 0.4, 0.7)))
        q = 0.5 + 0.5 * math.sin(t * 2)
        pb = bob(x=330, y=1320, s=0.42 * s2, mouth="o", ma=1 + 1.4 * q, blink=lerp(1, 0.2, q), arm_l=-2.6, arm_r=2.6, t=t)
        draw_bob(c, pb)
        lion(c, 760, 1320, 0.38 * s2, t, sleep=1.0, mirror=True)
        zzz(c, 820, 1080, t, s2 * 0.9)
        text_out(c, "Schreib's in die Kommentare!", 540, 1430, 56 * max(0.001, eback(prog(u, schreib, schreib + 0.3))), YEL)
        s4 = max(0.001, eback(prog(u, folge, folge + 0.3)))
        pul = 1 + 0.06 * math.sin(max(0, u - folge - 0.3) * 8)
        c.save(); c.translate(540, 1570); c.scale(s4 * pul, s4 * pul)
        rrect(c, -330, -75, 660, 150, 75); fill_out(c, RED, 8)
        c.restore()
        text_out(c, "+ Folge Bob", 540, 1595, 72 * s4 * pul, WHITE, sw=10)
    return dict(world=w, ui=[], cam=dict(z=0.62, fx=540, fy=1050), post=[endcard])


FNS = [S0, S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16, S17]
BASE_IMPACTS = []

def frame(ctx, t):
    B.CAPTIONS = CAPTIONS
    IMPACTS.clear(); IMPACTS.extend(BASE_IMPACTS)
    LAB.clear(); SCR.clear(); POST.clear()
    i = max(k for k in range(len(FNS)) if ST[k] <= t)
    i = min(i, len(FNS) - 1)
    r = FNS[i](t, t - ST[i], ST[i + 1] - ST[i])
    B.IMPACTS[:] = IMPACTS
    cam = r.get("cam", {})
    sx, sy, zp = B.shake_offset(t)
    z = cam.get("z", 1.0) + zp
    fx, fy = cam.get("fx", 540), cam.get("fy", 960)
    ctx.save()
    ctx.translate(540 + sx, 960 + sy); ctx.rotate(cam.get("rot", 0.0)); ctx.scale(z, z); ctx.translate(-fx, -fy)
    background(ctx)
    for f in r.get("world", []):
        if f:
            f(ctx)
    for f in r.get("ui", []):
        if f:
            f(ctx)
    ctx.restore()
    for f in r.get("post", []):
        if f:
            f(ctx)
    for f in POST:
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
        os.makedirs("stills62", exist_ok=True)
        for ts in sys.argv[2:]:
            render_png(float(ts), f"stills62/f_{float(ts):05.2f}.png")
    elif sys.argv[1] == "st":
        print(ST, DUR)
    elif sys.argv[1] == "sheet":
        os.makedirs("stills62", exist_ok=True)
        ts = []
        for i in range(len(FNS)):
            for f in (0.3, 0.85):
                ts.append(round(ST[i] + f * (ST[i + 1] - ST[i]), 2))
        for tt in ts:
            render_png(tt, f"stills62/s_{tt:06.2f}.png")
        print(" ".join(f"stills62/s_{tt:06.2f}.png" for tt in ts))
    else:
        render_range(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
