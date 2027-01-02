#!/usr/bin/env python3
"""Was wäre, wenn Bobs Hausschuhe nachts heimlich Fußball spielen – und Kevin ihre Schnürsenkel klaut? (>60 s)

Neu: Schuh-Figuren `shoe()` (kind = slipper/sneaker/boot/ballet/opa: Gesicht, Hüpfen, Schnürsenkel `laces`,
abgeschnittene Enden `cut`, hängende Zunge `tongue`, Dreck `dirt`, Trillerpfeife), Socken-Ball `sockball()`,
Schuhkarton `shoebox()`, Schuhkarton-Tor `box_goal()`, Schuhladen von außen `shop_front71()` und innen als
Schuhkarton-Stadion `stadium71()` (Tribünen-Reihen, Schreibtischlampen-Flutlicht, Teppich-Spielfeld, Ladentür mit
Lichtkeil), Haustür mit Katzenklappe `house_door()`, Treppe bei Nacht, Riesen-Schere `big_scissors()`,
Schulschuhe an Bobs Füßen `foot_shoes()`, Ringel-Socken `socks()` (Kevin hüpft in Socken), Schnürsenkel-Faden `lace_line()`.
Twist: Am Morgen stehen Kevins Sneaker vor Bobs Tür: „Dürfen wir mitspielen?“ – Kevin hüpft in Socken hinterher."""
import sys, os, math, random, subprocess
import cairo
import bob as B
from bob import (W, H, FPS, FLOOR, rgb, clamp, lerp, prog, eo, ei, eio, eback, bob, walk, draw_bob,
                 sparkle, heart, text_out, rrect, fill_out, line, background, head_pos, hearts_burst, dust,
                 star, OUT, WHITE, YEL, GOLD, GREEN, GREY, RED, BLUE, PINK, FONT)
from bob14 import say, pop_in
from bob21 import bedroom, bed, blanket
from bob25 import lerp_c, stairs, stair_y
from bob44 import glow
from bob60 import kevin, lena, hand, KEV, WOOD, WOOD2, sky
from bob62 import confetti
from bob64 import rays_bg
from bob67 import eyes, mouth_arc
from bob70 import body_tf, head_tf, night_street, street_lamp, desat, dance, zap_ring, pj
import bob69 as P
from bob69 import WT, fit, tw, label, fx_text, talking, bubble, laugh_fx, LAB, SCR, POST

try:
    from vo71_segments import SEGS
except Exception:
    SEGS = [(i * 5.0, i * 5.0 + 4.8) for i in range(17)]

NS = len(SEGS)
PADS = [0.55] * (NS - 1) + [1.8]
VO_DELAY = 0.05
ST = [0.0]
for (a, b), pd in zip(SEGS, PADS):
    ST.append(round(ST[-1] + (b - a) + pd, 2))
DUR = ST[-1]


def F(i, f):
    return VO_DELAY + f * (SEGS[i][1] - SEGS[i][0])


def V(i, v):
    return VO_DELAY + (v - SEGS[i][0])


def FA(i, f):
    return ST[i] + F(i, f)


def VA(i, v):
    return ST[i] + V(i, v)


def D(p):
    return lambda c: draw_bob(c, p)


FLAUSCH = rgb("5DADEC"); FLOCKE = rgb("FF8FB8")
BOOTC = rgb("FFD23F"); BOOT2 = rgb("49B36B")
SNK = [rgb("FF6B4A"), rgb("8E6BFF"), rgb("2EC4B6")]
KSNK = rgb("3FBF4F")
CARD = rgb("C9A16B"); CARD2 = rgb("A9814F")
CARPET = rgb("3FA34D"); CARPET2 = rgb("37934A")
MUD = rgb("7A5230")
WALL71 = rgb("E9C89A")


# ------------------------------------------------------------------ Schuh-Figuren
SHOE_K = [1.0]
SHOE_MAP = {0: 1.0, 1: 1.6, 2: 1.4, 3: 1.4, 4: 1.3, 5: 1.35, 6: 1.6, 7: 1.5, 9: 1.3, 10: 1.2, 11: 1.3, 12: 1.4, 13: 1.3,
            14: 1.6, 15: 1.5, 16: 1.5}
def shoe(c, x, y, s, t, kind="slipper", col=FLAUSCH, flip=False, rot=0.0, look=(0.3, 0.0), blink=None, happy=False,
         mouth="smile", ma=1.0, laces=1.0, cut=0.0, tongue=0.0, tear=0.0, dirt=0.0, sy=1.0, brow=0.0, whistle=0.0,
         seed=0):
    """(x, y) = Sohlen-Mitte am Boden, Spitze zeigt nach rechts (flip = nach links)."""
    s = s * SHOE_K[0]
    if s <= 0.01:
        return
    if blink is None:
        blink = 0.1 if (t * 0.6 + seed * 0.37) % 1 < 0.05 else 1.0
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s * (-1 if flip else 1), s * sy)
    c.set_line_join(cairo.LINE_JOIN_ROUND)
    ex, ey, er, mx, my, mw = 62, -62, 14, 62, -34, 17
    if kind in ("slipper", "opa"):
        rrect(c, -122, -28, 244, 30, 14); fill_out(c, lerp_c(col, OUT, 0.45), 7)
        c.new_path(); c.move_to(-116, -26); c.curve_to(-118, -80, -84, -98, -40, -98)
        c.line_to(40, -106); c.curve_to(110, -108, 132, -64, 124, -26); c.close_path()
        fill_out(c, col, 8)
        if kind == "opa":
            c.save(); c.new_path(); c.move_to(-116, -26); c.curve_to(-118, -80, -84, -98, -40, -98)
            c.line_to(40, -106); c.curve_to(110, -108, 132, -64, 124, -26); c.close_path(); c.clip()
            for k in range(-6, 8):
                line(c, [(k * 34, 0), (k * 34 + 60, -120)], 5, lerp_c(col, OUT, 0.35), 0.6)
                line(c, [(-140, -20 - k * 16), (140, -20 - k * 16)], 4, rgb("E8C170"), 0.35)
            c.restore()
            c.new_path(); c.move_to(-116, -26); c.curve_to(-118, -80, -84, -98, -40, -98)
            c.line_to(40, -106); c.curve_to(110, -108, 132, -64, 124, -26); c.close_path()
            c.set_source_rgb(*OUT); c.set_line_width(8); c.stroke()
        else:
            for k in range(7):
                xx = -100 + k * 20
                c.new_path(); c.arc(xx, -96 - 3 * math.sin(k * 1.7), 22, 0, 2 * math.pi)
                fill_out(c, lerp_c(col, WHITE, 0.75), 5)
            c.new_path(); c.arc(70, -112, 30, 0, 2 * math.pi); fill_out(c, WHITE, 6)
            c.new_path(); c.arc(62, -120, 9, 0, 2 * math.pi); c.set_source_rgba(1, 1, 1, 0.9); c.fill()
    elif kind == "sneaker":
        c.new_path(); c.move_to(-118, -34); c.line_to(-120, -124); c.curve_to(-104, -146, -64, -146, -44, -124)
        c.line_to(30, -94); c.curve_to(100, -86, 132, -64, 130, -34); c.close_path()
        fill_out(c, col, 8)
        c.new_path(); c.move_to(58, -34); c.curve_to(62, -86, 126, -80, 130, -34); c.close_path(); fill_out(c, WHITE, 6)
        star(c, -74, -74, 22, 0.3, WHITE, 0.95)
        rrect(c, -128, -36, 262, 38, 14); fill_out(c, WHITE, 7)
        line(c, [(-120, -16), (126, -16)], 4, rgb("C9D3DD"))
        ex, ey, er, mx, my, mw = 96, -58, 12, 96, -42, 11
        # Zunge
        c.save(); c.translate(-38, -122); c.rotate(-0.15 + tongue * 1.9)
        rrect(c, -20, -50, 44, 62, 20); fill_out(c, lerp_c(col, WHITE, 0.3), 6)
        c.restore()
        # Schnürsenkel
        if laces > 0.01:
            for k in range(3):
                x0 = -34 + k * 24; y0 = -116 + k * 9
                line(c, [(x0, y0), (x0 + 24, y0 + 22)], 7, WHITE, laces)
                line(c, [(x0 + 24, y0), (x0, y0 + 22)], 7, WHITE, laces)
            if laces > 0.6:
                for sg in (-1, 1):
                    c.new_path(); c.save(); c.translate(-36 + sg * 22, -130); c.rotate(sg * 0.5); c.scale(1.4, 0.8)
                    c.arc(0, 0, 14, 0, 2 * math.pi); c.restore(); c.set_source_rgba(*OUT, laces); c.set_line_width(6); c.stroke()
                line(c, [(-36, -124), (-50, -92)], 6, OUT, laces); line(c, [(-36, -124), (-20, -94)], 6, OUT, laces)
        if cut > 0.01:
            for k in range(3):
                x0 = -34 + k * 24; y0 = -116 + k * 9
                sw = 6 * math.sin(t * 3 + k)
                line(c, [(x0, y0 + 4), (x0 - 10 + sw, y0 + 38)], 6, WHITE, cut)
                line(c, [(x0 + 24, y0 + 4), (x0 + 30 + sw, y0 + 34)], 6, WHITE, cut)
    elif kind == "boot":
        rrect(c, -92, -26, 226, 28, 10); fill_out(c, lerp_c(col, OUT, 0.5), 7)
        c.new_path(); c.move_to(-86, -26); c.line_to(-86, -300); c.line_to(56, -300); c.line_to(56, -112)
        c.curve_to(120, -104, 136, -64, 130, -26); c.close_path(); fill_out(c, col, 8)
        rrect(c, -98, -326, 166, 36, 14); fill_out(c, lerp_c(col, OUT, 0.2), 7)
        c.new_path(); c.move_to(-60, -280); c.line_to(-60, -140); c.set_source_rgba(1, 1, 1, 0.45); c.set_line_width(12); c.stroke()
        ex, ey, er, mx, my, mw = -15, -222, 20, -15, -172, 24
    elif kind == "ballet":
        c.new_path(); c.move_to(-104, 0); c.curve_to(-112, -62, -40, -74, 0, -56)
        c.curve_to(60, -72, 118, -52, 110, 0); c.close_path(); fill_out(c, col, 7)
        c.new_path(); c.move_to(-60, -30); c.curve_to(-40, -50, 20, -50, 40, -30); c.set_source_rgba(1, 1, 1, 0.5); c.set_line_width(8); c.stroke()
        for sg in (-1, 1):
            line(c, [(-10, -58), (-10 + sg * 50, -150 - 10 * math.sin(t * 4 + sg)), (-10 + sg * 20, -200)], 7, lerp_c(col, WHITE, 0.2))
        ex, ey, er, mx, my, mw = 58, -30, 9, 58, -14, 9
    # Dreck
    if dirt > 0.01:
        r = random.Random(seed + 3)
        for k in range(7):
            c.new_path(); c.arc(r.uniform(-100, 110), r.uniform(-80, -20), r.uniform(8, 18), 0, 2 * math.pi)
            c.set_source_rgba(*MUD, 0.8 * dirt); c.fill()
    # Gesicht
    eyes(c, ex, ey, er, t, look=look, blink=blink, gap=1.15, happy=happy)
    if brow:
        for sg in (-1, 1):
            xx = ex + sg * er * 1.15
            line(c, [(xx - er, ey - er * 1.6 - sg * brow * er * 0.5), (xx + er, ey - er * 1.6 + sg * brow * er * 0.5)], 5)
    mouth_arc(c, mx, my, mw, mouth, lw=5, ma=ma)
    for sg in (-1, 1):
        c.new_path(); c.arc(mx + sg * mw * 1.7, my - mw * 0.4, mw * 0.5, 0, 2 * math.pi); c.set_source_rgba(1, 0.45, 0.5, 0.5); c.fill()
    if kind == "opa":
        for sg in (-1, 1):
            c.new_path(); c.save(); c.translate(mx + sg * 14, my - 10); c.scale(1.5, 0.7); c.arc(0, 0, 12, 0, 2 * math.pi); c.restore()
            fill_out(c, WHITE, 4)
        if whistle > 0.01:
            c.save(); c.translate(mx + 18, my + 2)
            rrect(c, 0, -8, 40, 16, 6); fill_out(c, rgb("C9D3DD"), 4)
            c.new_path(); c.arc(44, 0, 13, 0, 2 * math.pi); fill_out(c, rgb("C9D3DD"), 4)
            for k in range(3):
                q = (t * 3 + k / 3) % 1
                line(c, [(64 + q * 60, -30 + k * 30), (84 + q * 70, -40 + k * 40)], 5, WHITE, whistle * (1 - q))
            c.restore()
    if tear > 0.01:
        q = (t * 0.9) % 1
        c.new_path(); c.arc(ex + er * 1.6, ey + er + q * 50, er * 0.45, 0, 2 * math.pi); c.set_source_rgba(0.43, 0.78, 1.0, tear * (1 - q * 0.6)); c.fill()
    c.restore()


def hop(t, sp=7.0, h=40.0, ph=0.0):
    """(Sprunghöhe, Quetschung)"""
    a = abs(math.sin(t * sp + ph))
    return h * a, (1 - 0.18 * max(0, 0.25 - a) * 4)


def sockball(c, x, y, r, rot=0.0, a=1.0):
    c.save(); c.translate(x, y); c.rotate(rot)
    c.new_path(); c.arc(0, 0, r, 0, 2 * math.pi); fill_out(c, WHITE, max(4, r * 0.14))
    c.save(); c.new_path(); c.arc(0, 0, r - 3, 0, 2 * math.pi); c.clip()
    for k in range(-3, 4):
        c.new_path(); c.arc(0, r * 1.6, r * (1.0 + k * 0.28), math.pi * 1.1, math.pi * 1.9)
        c.set_source_rgb(*(RED if k % 2 else rgb("FFB3C7"))); c.set_line_width(r * 0.16); c.stroke()
    c.restore()
    c.new_path(); c.arc(0, 0, r * 0.45, 0.5, 3.6); c.set_source_rgb(*OUT); c.set_line_width(max(3, r * 0.08)); c.stroke()
    c.restore()


def shoebox(c, x, base, w, h, col=CARD, lid=True, label_=None, a=1.0):
    rrect(c, x - w / 2, base - h, w, h, 6); fill_out(c, col, 6)
    if lid:
        rrect(c, x - w / 2 - 8, base - h - 10, w + 16, 34, 6); fill_out(c, lerp_c(col, WHITE, 0.15), 6)
    if label_:
        rrect(c, x - w * 0.28, base - h * 0.55, w * 0.56, h * 0.3, 4); fill_out(c, WHITE, 3)


def box_goal(c, x, base, s=1.0, shake=0.0, t=0.0, flip=False):
    """Tor aus Schuhkarton-Pfosten mit Netz aus Schnürsenkeln."""
    c.save(); c.translate(x + shake * 8 * math.sin(t * 40), base); c.scale(s * (-1 if flip else 1), s)
    for k in range(9):
        xx = -200 + k * 50
        line(c, [(xx, -300), (xx + 30, -20)], 3, WHITE, 0.7)
    for k in range(6):
        yy = -290 + k * 52
        line(c, [(-200, yy), (200, yy + 10)], 3, WHITE, 0.7)
    for sg in (-1, 1):
        rrect(c, sg * 215 - 22, -330, 44, 330, 6); fill_out(c, CARD, 6)
    rrect(c, -240, -350, 480, 44, 6); fill_out(c, CARD2, 6)
    c.restore()


def big_scissors(c, x, y, s, ang=0.0, open_k=0.5):
    c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s)
    a = 0.05 + 0.45 * open_k
    for sg in (-1, 1):
        c.save(); c.rotate(sg * a)
        c.new_path(); c.move_to(0, -12 * sg); c.line_to(300, -4 * sg); c.line_to(300, 4 * sg); c.line_to(0, 16 * sg); c.close_path()
        fill_out(c, rgb("D8E2EC"), 6)
        c.new_path(); c.save(); c.translate(-80, 30 * sg); c.scale(1.3, 1.0); c.arc(0, 0, 38, 0, 2 * math.pi); c.restore()
        c.set_source_rgb(*OUT); c.set_line_width(26); c.stroke_preserve(); c.set_source_rgb(*KSNK); c.set_line_width(16); c.stroke()
        c.restore()
    c.new_path(); c.arc(0, 0, 12, 0, 2 * math.pi); fill_out(c, GREY, 4)
    c.restore()


def leg_ends(p):
    out = []
    for hx, a, sg in ((-48, p["leg_l"], -1), (48, p["leg_r"], 1)):
        a = lerp(a, sg * 1.35, p["sit"])
        out.append((hx + math.sin(a) * 115, 118 + math.cos(a) * 115, a))
    return out


def foot_shoes(c, p, col=RED, laces=1.0):
    c.save(); body_tf(c, p)
    for ex, ey, a in leg_ends(p):
        c.save(); c.translate(ex, ey); c.rotate(-a * 0.5)
        rrect(c, -34, -20, 96, 42, 18); fill_out(c, col, 6)
        rrect(c, -38, 10, 104, 16, 7); fill_out(c, WHITE, 5)
        if laces > 0.01:
            for k in range(2):
                line(c, [(-6 + k * 16, -14), (6 + k * 16, 0)], 4, WHITE, laces)
        c.restore()
    c.restore()


def socks(c, p, col=KSNK):
    c.save(); body_tf(c, p)
    for ex, ey, a in leg_ends(p):
        c.save(); c.translate(ex, ey); c.rotate(-a)
        rrect(c, -26, -70, 52, 86, 20); fill_out(c, WHITE, 6)
        for k in range(3):
            c.rectangle(-24, -62 + k * 26, 48, 11); c.set_source_rgb(*col); c.fill()
        c.new_path(); c.arc(0, 10, 22, 0, math.pi); c.set_source_rgb(*col); c.fill()
        c.restore()
    c.restore()


def lace_line(c, pts, a=1.0, col=WHITE, w=7):
    line(c, pts, w + 5, OUT, a); line(c, pts, w, col, a)


# ------------------------------------------------------------------ Schauplätze
def night_room(c, t, sunrise=0.0):
    bedroom(c, t, night=1.0 - 0.5 * sunrise, sunrise=sunrise)


def clock3(c, x, y, txt="03:00", blink=True, t=0.0):
    rrect(c, x - 120, y - 50, 240, 100, 16); fill_out(c, rgb("1B1B2E"), 6)
    text_out(c, txt, x, y + 22, 62, RED if (not blink or (t * 2) % 1 < 0.6) else rgb("7A2A2A"), sw=0)


def stairs_night(c, t):
    stairs(c, t)
    c.rectangle(-3000, -3000, W + 6000, H + 6000); c.set_source_rgba(0.03, 0.04, 0.16, 0.5); c.fill()
    glow(c, 900, 500, 380, (0.7, 0.8, 1.0), 0.25)


def step_y(x):
    k = math.floor((x + 120) / 115)
    k = clamp(k, 0, 8)
    return 560 + k * 102


def house_door(c, t, flap=0.0, night=1.0, mat=True):
    """Haustür von außen mit Katzenklappe (flap = Auslenkung -1..1)."""
    sk = lerp_c(rgb("8FD3FF"), rgb("141A3F"), night)
    c.rectangle(-3000, -3000, W + 6000, H + 6000); c.set_source_rgb(*sk); c.fill()
    wall = lerp_c(rgb("F2B68A"), rgb("6A4A6A"), night)
    c.rectangle(-3000, 200, W + 6000, FLOOR - 200); c.set_source_rgb(*wall); c.fill()
    for k in range(-10, 30):
        for j in range(14):
            xx = k * 120 + (60 if j % 2 else 0); yy = 240 + j * 90
            c.rectangle(xx, yy, 112, 82); c.set_source_rgba(1, 1, 1, 0.05); c.fill()
    # Tür
    rrect(c, 330, 560, 420, FLOOR - 560, 18); fill_out(c, lerp_c(rgb("3C7DD9"), rgb("26407A"), night), 10)
    for k in range(2):
        rrect(c, 370 + k * 180, 620, 160, 330, 10); c.set_source_rgba(0, 0, 0, 0.12); c.fill()
    c.new_path(); c.arc(700, 1060, 18, 0, 2 * math.pi); fill_out(c, GOLD, 5)
    # Lampe
    c.new_path(); c.arc(860, 640, 44, 0, 2 * math.pi); fill_out(c, rgb("FFE9A0"), 6)
    if night > 0.3:
        glow(c, 860, 640, 260, (1, 0.9, 0.55), 0.55 * night)
    # Katzenklappe
    fx, fy, fw, fh = 450, FLOOR - 250, 180, 160
    rrect(c, fx - 12, fy - 12, fw + 24, fh + 24, 14); fill_out(c, rgb("EDEDED"), 7)
    c.rectangle(fx, fy, fw, fh); c.set_source_rgb(0.08, 0.08, 0.12); c.fill()
    c.save(); c.translate(fx, fy); c.scale(1, max(0.05, math.cos(flap * 1.2)))
    rrect(c, 0, 0, fw, fh, 8); c.set_source_rgba(0.75, 0.85, 0.95, 0.9); c.fill_preserve(); c.set_source_rgb(*OUT); c.set_line_width(5); c.stroke()
    c.restore()
    # Boden / Stufe
    c.rectangle(-3000, FLOOR, W + 6000, 3000); c.set_source_rgb(*lerp_c(rgb("B9B2A8"), rgb("3E3A52"), night)); c.fill()
    line(c, [(-3000, FLOOR), (W + 3000, FLOOR)], 8)
    if mat:
        rrect(c, 380, FLOOR + 30, 320, 70, 10); fill_out(c, lerp_c(rgb("C7743B"), rgb("5A3A2A"), night), 6)
        text_out(c, "HALLO", 540, FLOOR + 82, 44, lerp_c(rgb("FFE9A0"), rgb("9A8A6A"), night), sw=0)
    return (fx, fy, fw, fh)


def shop_front71(c, t, off=0.0, lit=1.0):
    night_street(c, t, off, 1.0, road=True)
    x0 = 540 - off * 0.0
    # Fassade
    rrect(c, x0 - 420, 560, 840, FLOOR - 260 - 560, 0); fill_out(c, rgb("7A4E8C"), 8)
    c.new_path(); c.move_to(x0 - 460, 560); c.line_to(x0, 420); c.line_to(x0 + 460, 560); c.close_path(); fill_out(c, rgb("4E2E5E"), 8)
    rrect(c, x0 - 300, 600, 600, 110, 14); fill_out(c, rgb("2B1B3A"), 7)
    text_out(c, "SCHUHE", x0, 680, 84, lerp_c(rgb("8A7A9A"), rgb("FFE27A"), lit), sw=8)
    # Schaufenster
    rrect(c, x0 - 380, 760, 520, 420, 12); fill_out(c, lerp_c(rgb("2A2F5B"), rgb("FFD98A"), lit), 8)
    if lit > 0.05:
        glow(c, x0 - 120, 970, 420, (1, 0.85, 0.5), 0.6 * lit)
        for k in range(4):
            for j in range(2):
                shoebox(c, x0 - 310 + k * 125, 1160 - j * 90, 110, 80, lerp_c(CARD, OUT, 0.35 * (1 - lit)))
        # kleine Silhouetten, die springen
        for k in range(3):
            hh = 30 * abs(math.sin(t * 7 + k))
            c.new_path(); c.arc(x0 - 280 + k * 150, 960 - hh, 26, 0, 2 * math.pi); c.set_source_rgba(0.2, 0.1, 0.05, 0.6 * lit); c.fill()
    line(c, [(x0 - 380, 970), (x0 + 140, 970)], 6, WOOD2)
    # Tür
    rrect(c, x0 + 190, 780, 200, FLOOR - 260 - 780, 10); fill_out(c, rgb("3A2A1E"), 8)
    rrect(c, x0 + 215, 810, 150, 220, 8); fill_out(c, lerp_c(rgb("2A2F5B"), rgb("FFE9A0"), lit * 0.8), 5)
    c.new_path(); c.arc(x0 + 360, 1080, 12, 0, 2 * math.pi); fill_out(c, GOLD, 4)


def stadium71(c, t, cheer=0.0, door=0.0, dark=0.0, tribune=True, fans=True, bounce_t=None):
    """Schuhladen innen: Regale, Tribüne aus Schuhkartons, Teppich-Spielfeld, Lampen-Flutlicht, Tür rechts."""
    c.rectangle(-3000, -3000, W + 6000, H + 6000); c.set_source_rgb(*lerp_c(WALL71, rgb("3A2E40"), 0.35 + 0.5 * dark)); c.fill()
    for k in range(-12, 24):
        c.rectangle(k * 90, -1000, 44, FLOOR + 1000); c.set_source_rgba(1, 1, 1, 0.05); c.fill()
    # Regale hinten
    for j in range(3):
        yb = 700 + j * 170
        rrect(c, -900, yb, 3000, 22, 4); fill_out(c, WOOD2, 5)
        for k in range(-8, 24):
            col = [CARD, rgb("E07A5F"), rgb("81B29A"), rgb("F2CC8F")][(k + j) % 4]
            shoebox(c, -860 + k * 130, yb, 110, 110 + 10 * ((k * 3 + j) % 3), lerp_c(col, OUT, 0.15), lid=True)
    # Tür rechts mit Lichtkeil
    dx = 1500
    rrect(c, dx - 150, 760, 300, FLOOR - 760, 8); fill_out(c, rgb("3A2A1E"), 8)
    if door > 0.01:
        c.save(); c.new_path(); c.move_to(dx - 140, 780); c.line_to(dx - 140 + 280 * door, 780); c.line_to(dx - 140 + 280 * door, FLOOR); c.line_to(dx - 140, FLOOR); c.close_path()
        c.set_source_rgb(*rgb("C9D3FF")); c.fill(); c.restore()
        c.new_path(); c.move_to(dx - 140, FLOOR); c.line_to(dx - 140 + 280 * door, FLOOR); c.line_to(dx - 800 * door, FLOOR + 600); c.line_to(dx - 1400 * door, FLOOR + 600); c.close_path()
        c.set_source_rgba(0.8, 0.85, 1.0, 0.25 * door); c.fill()
    # Tribüne: drei Stufen Schuhkartons
    if tribune:
        for r in range(3):
            base = FLOOR - 200 - r * 95
            for k in range(-6, 20):
                shoebox(c, -700 + k * 125 + (r % 2) * 60, base, 118, 95, [CARD, CARD2, rgb("D9B27C")][(k + r) % 3], lid=False)
    # Flutlicht: Schreibtischlampen
    for lx, sg in ((-120, 1), (1200, -1)):
        line(c, [(lx, FLOOR - 540), (lx, FLOOR - 900), (lx + sg * 140, FLOOR - 1000)], 18, OUT)
        line(c, [(lx, FLOOR - 540), (lx, FLOOR - 900), (lx + sg * 140, FLOOR - 1000)], 10, rgb("E3E8EF"))
        c.save(); c.translate(lx + sg * 160, FLOOR - 990); c.rotate(sg * 0.6)
        c.new_path(); c.move_to(-60, 0); c.line_to(60, 0); c.line_to(30, -60); c.line_to(-30, -60); c.close_path(); fill_out(c, RED, 6)
        c.restore()
        g = cairo.LinearGradient(lx + sg * 160, FLOOR - 960, 540, FLOOR)
        g.add_color_stop_rgba(0, 1, 0.95, 0.75, 0.35 * (1 - dark)); g.add_color_stop_rgba(1, 1, 0.95, 0.75, 0.0)
        c.new_path(); c.move_to(lx + sg * 150, FLOOR - 960); c.line_to(540 + sg * 700, FLOOR + 400); c.line_to(540 - sg * 500, FLOOR + 400); c.close_path()
        c.set_source(g); c.fill()
    # Spielfeld
    c.rectangle(-3000, FLOOR - 210, W + 6000, 3000); c.set_source_rgb(*lerp_c(CARPET, OUT, 0.4 * dark)); c.fill()
    for k in range(-10, 24):
        c.rectangle(k * 160, FLOOR - 210, 80, 3000); c.set_source_rgb(*lerp_c(CARPET2, OUT, 0.4 * dark)); c.fill()
    line(c, [(-3000, FLOOR - 210), (W + 3000, FLOOR - 210)], 7)
    line(c, [(-3000, FLOOR - 150), (W + 3000, FLOOR - 150)], 7, WHITE, 0.85)
    line(c, [(540, FLOOR - 150), (540, H + 600)], 7, WHITE, 0.85)
    c.new_path(); c.save(); c.translate(540, FLOOR + 140); c.scale(1.6, 0.5); c.arc(0, 0, 160, 0, 2 * math.pi); c.restore()
    c.set_source_rgba(1, 1, 1, 0.85); c.set_line_width(7); c.stroke()
    if dark > 0.01:
        c.rectangle(-3000, -3000, W + 6000, H + 6000); c.set_source_rgba(0.03, 0.03, 0.12, 0.3 * dark); c.fill()


FANS = [("ballet", rgb("FFB3D1")), ("ballet", rgb("FFD1E3")), ("slipper", rgb("C9A7FF")), ("ballet", rgb("FFB3D1")),
        ("sneaker", rgb("FFE08A")), ("ballet", rgb("F7A1C4")), ("slipper", rgb("9BE7C4")), ("ballet", rgb("FFD1E3"))]


def draw_fans(w, t, cheer=1.0, shock=0.0, x0=-80, dx=170, n=8):
    for k in range(n):
        kind, col = FANS[k % len(FANS)]
        r = k % 3
        base = FLOOR - 200 - r * 95 - 95
        hh = 50 * abs(math.sin(t * 8 + k)) * cheer
        x = x0 + k * dx
        s = 0.55 if kind == "ballet" else 0.42
        w.append(lambda c, x=x, base=base, hh=hh, kind=kind, col=col, k=k, s=s: shoe(
            c, x, base - hh, s, t, kind, col, flip=k % 2 == 1, look=(0.2, -0.3), happy=cheer > 0.5 and shock < 0.5,
            mouth="o" if shock > 0.5 else ("grin" if cheer > 0.3 else "smile"), seed=k, rot=0.1 * math.sin(t * 6 + k) * cheer))


# ------------------------------------------------------------------ Texte
CAPTIONS_RAW = [
    "Deine *Hausschuhe* spielen *Fußball?!*",
    "*3 Uhr nachts:* *Tapp, tapp, tapp …*",
    "*Flausch* und *Flocke* kicken eine *Socke!*",
    "*Treppe,* *Katzenklappe,* *Straße!*",
    "Ein *Stadion* aus *Schuhkartons!*",
    "*Gummistiefel* gegen *Turnschuhe!*",
    "*Dribbeln,* *flanken* – *TOOOR!*",
    "Die Tür *knarrt* – *Kevin!*",
    "*„Ohne Schnürsenkel* rennt *keiner!“*",
    "*Schnipp,* *schnapp!* Alle *fallen um!*",
    "Flocke ist *traurig* …",
    "Bob gibt seine *eigenen Schnürsenkel!*",
    "*Alle Schuhe* rennen auf *Kevin* zu!",
    "*Kopfüber* ins *Tor!*",
    "*Dreckig,* aber *glücklich.*",
    "*Kevins Sneaker:* *„Dürfen wir mitspielen?“*",
    "",
]
CAPTIONS = [(ST[i], ST[i + 1], txt) for i, txt in enumerate(CAPTIONS_RAW) if txt]


# ------------------------------------------------------------------ Szenen
def S0(t, u, d):
    """Hook: Flausch und Flocke kicken den Socken-Ball hin und her."""
    w, ui = [], []
    w.append(lambda c: rays_bg(c, t, rgb("1E6FB8"), rgb("2A8FE0")))
    fu = V(0, 2.64)
    w.append(lambda c: (c.rectangle(-3000, FLOOR - 60, W + 6000, 3000), c.set_source_rgb(*CARPET), c.fill(),
                        line(c, [(-3000, FLOOR - 60), (W + 3000, FLOOR - 60)], 8)))
    per = 1.1
    ph = (u % per) / per
    leg = int(u / per) % 2
    xa, xb = 250, 830
    bx = lerp(xa + 110, xb - 110, ph) if leg == 0 else lerp(xb - 110, xa + 110, ph)
    by = FLOOR - 100 - 380 * math.sin(ph * math.pi)
    kickA = leg == 0 and ph < 0.15 or leg == 1 and ph > 0.85
    kickB = leg == 1 and ph < 0.15 or leg == 0 and ph > 0.85
    hA, _ = hop(t, 6, 30); hB, _ = hop(t, 6, 30, 1.5)
    w.append(lambda c: shoe(c, xa, FLOOR - 60 - hA, 1.35, t, "slipper", FLAUSCH, rot=-0.35 * kickA, look=(1, -0.5), happy=u > fu, mouth="grin", seed=1))
    w.append(lambda c: shoe(c, xb, FLOOR - 60 - hB, 1.35, t, "slipper", FLOCKE, flip=True, rot=0.35 * kickB, look=(1, -0.5), happy=u > fu, mouth="grin", seed=2))
    w.append(lambda c: sockball(c, bx, by, 55, t * 8))
    if u > fu:
        ui.append(lambda c: [sparkle(c, bx + 80 * math.cos(k * 2.1 + t * 3), by + 80 * math.sin(k * 2.1 + t * 3), 18, 0.8) for k in range(3)])
    fx_text(u, V(0, 1.28), t, "HAUSSCHUHE?!", WHITE, 130, 800, 1.3)
    fx_text(u, fu, t, "FUSSBALL!", YEL, 160, 800, 1.6)
    label(u, t, F(0, 0.4), "WAS WÄRE, WENN…", "…DEINE HAUSSCHUHE KICKEN?!", YEL, b_size=80)
    return dict(world=w, ui=ui, cam=dict(z=1.2 + 0.08 * prog(u, 0, d), fx=540, fy=1000))


def S1(t, u, d):
    """3 Uhr nachts: unter dem Bett macht es Tapp, tapp, tapp."""
    w, ui = [], []
    dr = V(1, 4.0); un = V(1, 5.44); taps = [V(1, 6.96), V(1, 7.28), V(1, 7.56)]
    w.append(lambda c: night_room(c, t))
    w.append(lambda c: bed(c, 420, 640))
    # Hausschuhe unter dem Bett, zappeln im Dunkeln
    tap = any(0 < u - tt < 0.2 for tt in taps)
    for k, (x, col) in enumerate(((330, FLAUSCH), (520, FLOCKE))):
        hh = 26 if tap else 4 * abs(math.sin(t * 5 + k))
        w.append(lambda c, x=x, col=col, k=k, hh=hh: shoe(c, x, FLOOR - hh, 0.55, t, "slipper", lerp_c(col, OUT, 0.35), flip=k == 1,
                                                             look=(0.5 - k, 0), blink=1.0, seed=k))
    awake = u > un
    p = bob(x=300, y=FLOOR - 300, s=0.62, t=t, sit=1.0, look=(0.3, 0.8) if awake else (0, 0), mouth="o" if awake else "line",
            blink=1.0 if awake else 0.1, es=1.0 + 0.3 * awake, brow_up=25 * awake, arm_l=-0.5, arm_r=0.5)
    w.append(D(p))
    w.append(lambda c: blanket(c, 420, 640))
    if not awake:
        ui.append(lambda c: [text_out(c, "z", 470 + k * 40, 1000 - k * 60 - ((t * 0.8) % 1) * 30, 50 + k * 10, WHITE, 0.8, sw=6) for k in range(3)])
    ui.append(lambda c: clock3(c, 820, 1060, "03:00", True, t))
    for k, tt in enumerate(taps):
        fx_text(u, tt, t, "TAPP!", rgb("FFE27A"), 95, 1560, 0.9, x=230 + k * 310)
    label(u, t, un - 0.2, "DREI UHR NACHTS…", "…UNTER DEM BETT!", rgb("CFE8FF"), b_size=130)
    zq = eio(prog(u, un - 0.2, d))
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.95, 1.25, zq), fx=lerp(520, 430, zq), fy=lerp(1040, 1250, zq)))


def S2(t, u, d):
    """Flausch und Flocke kicken die Socke quer durchs Zimmer – Bob staunt über die Bettkante."""
    w, ui = [], []
    fl = V(2, 9.92); fo = V(2, 10.48); ki = V(2, 11.0); qu = V(2, 12.88)
    w.append(lambda c: night_room(c, t))
    w.append(lambda c: glow(c, 775, 750, 300, (0.7, 0.8, 1.0), 0.25))
    w.append(lambda c: bed(c, 240, 560))
    p = bob(x=200, y=FLOOR - 300, s=0.62, t=t, sit=1.0, look=(1, 0.5), mouth="o", ma=1.3, es=1.3, brow_up=30, arm_l=-0.5, arm_r=1.2)
    w.append(D(p))
    w.append(lambda c: blanket(c, 240, 560))
    # Ball-Pässe zwischen den beiden
    q = prog(u, ki, d)
    xa = lerp(560, 450, q); xb = lerp(900, 1000, q)
    per = 0.9
    ph = ((u - ki) % per) / per if u > ki else 0
    leg = int((u - ki) / per) % 2 if u > ki else 0
    bx = lerp(xa + 60, xb - 60, ph) if leg == 0 else lerp(xb - 60, xa + 60, ph)
    by = FLOOR - 60 - 300 * math.sin(ph * math.pi)
    if u < ki:
        bx, by = 730, FLOOR - 45
    if u > qu:   # Socke fliegt quer durchs Zimmer bis über das Bett
        qq = prog(u, qu, qu + 0.9)
        bx = lerp(bx, 150, eo(qq)); by = lerp(by, 700, eo(qq)) - 200 * math.sin(qq * math.pi)
    hA, _ = hop(t, 7, 40); hB, _ = hop(t, 7, 40, 1.4)
    aA = pop_in(u, fl - 0.2, 0.3); aB = pop_in(u, fo - 0.2, 0.3)
    w.append(lambda c: shoe(c, xa, FLOOR - hA, 0.75 * max(aA, 0.6), t, "slipper", FLAUSCH, look=(1, -0.4), mouth="grin", happy=u > ki, seed=1))
    w.append(lambda c: shoe(c, xb, FLOOR - hB, 0.75 * max(aB, 0.6), t, "slipper", FLOCKE, flip=True, look=(1, -0.4), mouth="grin", happy=u > ki, seed=2))
    w.append(lambda c: sockball(c, bx, by, 36, (u - ki) * 9))
    if u > fl:
        ui.append(lambda c: (rrect(c, xa - 120, FLOOR - 250, 240, 64, 30), fill_out(c, WHITE, 6), text_out(c, "FLAUSCH", xa, FLOOR - 205, 40, FLAUSCH, sw=5)))
    if u > fo:
        ui.append(lambda c: (rrect(c, xb - 110, FLOOR - 250, 220, 64, 30), fill_out(c, WHITE, 6), text_out(c, "FLOCKE", xb, FLOOR - 205, 40, FLOCKE, sw=5)))
    fx_text(u, ki, t, "KICK!", YEL, 150, 800, 1.0)
    fx_text(u, qu, t, "QUER DURCHS ZIMMER!", rgb("7FE0FF"), 100, 800, 1.6)
    label(u, t, fl - 0.2, "SEINE HAUSSCHUHE…", "…SPIELEN FUSSBALL!", YEL, b_size=130)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.9, 0.85, q), fx=lerp(560, 600, q), fy=1020))


def S3(t, u, d):
    """Treppe runter → durch die Katzenklappe → über die leere Straße."""
    w, ui = [], []
    tr = V(3, 15.68); ka = V(3, 16.88); st_ = V(3, 17.8)
    if u < ka - 0.05:
        w.append(lambda c: stairs_night(c, t))
        q = prog(u, 0, ka)
        for k, col in enumerate((FLAUSCH, FLOCKE)):
            x = lerp(-40 + k * 90, 900 + k * 90, q)
            ph = (x + 120) % 115 / 115
            y = step_y(x) - 140 * math.sin(ph * math.pi) + 0
            w.append(lambda c, x=x, y=y, col=col, k=k: shoe(c, x, y, 0.5, t, "slipper", col, look=(1, 0.4), mouth="grin", seed=k))
        bx = lerp(-260, 560, q)
        p = bob(x=bx, y=step_y(bx) + 0, s=0.5, t=t, look=(1, 0.6), mouth="line", brow_up=10, arm_l=-1.2, arm_r=1.2)
        walk(p, t, 9, 0.3); p["arm_l"] = -1.3; p["arm_r"] = 1.1
        w.append(lambda c: (draw_bob(c, p), foot_shoes(c, p)))
        fx_text(u, tr, t, "TREPPE RUNTER!", WHITE, 120, 800, 1.2)
        label(u, t, 0, "", "SCHLEICH… SCHLEICH…", rgb("CFE8FF"), b_size=120)
        return dict(world=w, ui=ui, cam=dict(z=0.85, fx=lerp(300, 700, q), fy=510 + (bx + 120) / 115 * 102 + 60))
    elif u < st_:
        fl_ = math.sin((u - ka) * 14) * math.exp(-(u - ka) * 2)
        box = [None]
        w.append(lambda c: box.__setitem__(0, house_door(c, t, flap=fl_)))
        qx = prog(u, ka, ka + 0.35)
        for k, col in enumerate((FLAUSCH, FLOCKE)):
            qk = prog(u, ka + k * 0.15, ka + k * 0.15 + 0.35)
            if qk > 0:
                x = lerp(540, 260 + k * 500, qk); y = lerp(FLOOR - 120, FLOOR + 80, qk) - 200 * math.sin(qk * math.pi)
                w.append(lambda c, x=x, y=y, col=col, k=k: shoe(c, x, y, 0.55, t, "slipper", col, flip=k == 0, look=(1, 0.3), mouth="grin", seed=k))
        # Bob quetscht sich durch die Klappe
        sq = prog(u, ka + 0.35, st_ - 0.25)
        if u < st_ - 0.25:
            def head_in(c):
                fx, fy, fw, fh = 450, FLOOR - 250, 180, 160
                pp = bob(x=540, y=FLOOR + 190 - 110 * sq, s=0.5, t=t, sx=0.75 + 0.25 * sq, look=(0, 0.2), mouth="o", ma=1.3, es=1.3, brow=0.6)
                c.save(); c.rectangle(fx, fy - 40, fw, fh + 40); c.clip(); draw_bob(c, pp); c.restore()
            if sq > 0:
                w.append(head_in)
            fx_text(u, ka + 0.4, t, "QUETSCH!", PINK, 130, 1560, 1.0)
        else:
            k2 = prog(u, st_ - 0.25, st_)
            p = bob(x=540, y=FLOOR + 160, s=0.5, t=t, look=(0.6, -0.2), mouth="grin", sy=1 - 0.15 * (1 - k2), stars=0.0)
            w.append(lambda c: (draw_bob(c, p), foot_shoes(c, p)))
            fx_text(u, st_ - 0.25, t, "PLOPP!", YEL, 150, 1560, 0.8)
        label(u, t, 0, "", "DURCH DIE KATZENKLAPPE!", YEL, b_size=110)
        return dict(world=w, ui=ui, cam=dict(z=0.95, fx=540, fy=1080))
    else:
        q = prog(u, st_, d)
        off = lerp(0, 900, q)
        w.append(lambda c: night_street(c, t, off))
        for k, x in enumerate((200, 860, 1520)):
            w.append(lambda c, x=x: street_lamp(c, x - off * 0.0, FLOOR - 100, t, face=False, s=0.9))
        for k, col in enumerate((FLAUSCH, FLOCKE)):
            hh, _ = hop(t, 8, 60, k * 1.3)
            x = off + 600 + k * 130
            w.append(lambda c, x=x, hh=hh, col=col, k=k: shoe(c, x, FLOOR + 80 - hh, 0.5, t, "slipper", col, look=(1, -0.2), mouth="grin", seed=k))
        p = bob(x=off + 280, y=FLOOR + 90, s=0.5, t=t, look=(1, 0), mouth="line", brow_up=10)
        walk(p, t, 10, 0.32); p["arm_l"] = -1.2; p["arm_r"] = 1.2
        w.append(lambda c: (draw_bob(c, p), foot_shoes(c, p)))
        fx_text(u, st_, t, "PSSST!", WHITE, 130, 800, 1.2)
        label(u, t, 0, "", "ÜBER DIE LEERE STRASSE!", rgb("7FE0FF"), b_size=110)
        return dict(world=w, ui=ui, cam=dict(z=0.88, fx=off + 540, fy=1030))


def S4(t, u, d):
    """Schuhladen an der Ecke – Licht! Drinnen: ein Stadion aus Schuhkartons."""
    w, ui = [], []
    sl = V(4, 19.76); li = V(4, 20.8); sk = V(4, 22.04); ri = V(4, 23.12)
    if u < sk - 0.1:
        lit = prog(u, li - 0.2, li + 0.2) * 0.6 + 0.4
        w.append(lambda c: shop_front71(c, t, 200, lit))
        for k, col in enumerate((FLAUSCH, FLOCKE)):
            qk = prog(u, 0.3 + k * 0.3, 1.5 + k * 0.3)
            x = lerp(100 + k * 100, 780, qk); hh, _ = hop(t, 8, 50, k)
            if qk < 1:
                w.append(lambda c, x=x, hh=hh, col=col, k=k: shoe(c, x, FLOOR + 90 - hh, 0.45, t, "slipper", col, look=(1, -0.3), seed=k))
        p = bob(x=260, y=FLOOR + 140, s=0.5, t=t, look=(0.6, -0.6), mouth="o", es=1.2 + 0.2 * (u > li), brow_up=20)
        w.append(lambda c: (draw_bob(c, p), foot_shoes(c, p)))
        fx_text(u, li, t, "LICHT!", YEL, 150, 1560, 1.2)
        label(u, t, sl - 0.1, "DER ALTE…", "…SCHUHLADEN!", YEL, b_size=150)
        return dict(world=w, ui=ui, cam=dict(z=lerp(0.82, 0.95, prog(u, 0, sk)), fx=lerp(480, 560, prog(u, 0, sk)), fy=1000))
    q = eio(prog(u, sk - 0.1, ri + 0.6))
    w.append(lambda c: stadium71(c, t))
    draw_fans(w, t, cheer=0.6)
    w.append(lambda c: box_goal(c, -150, FLOOR + 40, 0.9))
    w.append(lambda c: box_goal(c, 1230, FLOOR + 40, 0.9, flip=True))
    p = bob(x=540, y=FLOOR + 380, s=0.62, t=t, look=(0, -0.8), mouth="o", ma=1.5, es=1.4, brow_up=35, arm_l=-2.2, arm_r=2.2)
    w.append(lambda c: (draw_bob(c, p), foot_shoes(c, p)))
    if u > ri:
        ui.append(lambda c: [sparkle(c, 540 + 420 * math.cos(k * 1.3 + t), 800 + 160 * math.sin(k * 1.7 + t), 22, 0.8) for k in range(6)])
    fx_text(u, ri, t, "WOOOW!", YEL, 170, 800, 1.6)
    label(u, t, 0, "", "EIN STADION AUS SCHUHKARTONS!", YEL, b_size=100)
    return dict(world=w, ui=ui, cam=dict(z=lerp(1.2, 0.72, q), fx=540, fy=lerp(1500, 1120, q)))


def S5(t, u, d):
    """Gummistiefel gegen Turnschuhe, Ballettschuhe jubeln, Opa-Pantoffel pfeift."""
    w, ui = [], []
    gu = V(5, 25.73); tu = V(5, 26.64); ba = V(5, 27.4); op = V(5, 29.88); pf = V(5, 30.72)
    w.append(lambda c: stadium71(c, t))
    draw_fans(w, t, cheer=prog(u, ba - 0.3, ba + 0.2))
    # Gummistiefel links, Turnschuhe rechts – stehen sich gegenüber
    for k in range(3):
        x = 80 + k * 150; hh, _ = hop(t, 5, 24, k)
        bc = BOOTC if k != 1 else BOOT2
        w.append(lambda c, x=x, hh=hh, bc=bc, k=k: shoe(c, x, FLOOR + 80 + (k % 2) * 60 - hh, 0.55, t, "boot", bc, look=(1, 0), brow=-0.8,
                                                        mouth="grin", seed=10 + k, rot=0.08 * math.sin(t * 5 + k)))
    for k in range(3):
        x = 1000 - k * 150; hh, _ = hop(t, 6, 30, k + 0.5)
        w.append(lambda c, x=x, hh=hh, k=k: shoe(c, x, FLOOR + 80 + (k % 2) * 60 - hh, 0.62, t, "sneaker", SNK[k], flip=True, look=(1, 0),
                                                 brow=-0.8, mouth="grin", seed=20 + k))
    # Opa-Pantoffel in der Mitte
    oa = pop_in(u, op - 0.3, 0.3)
    w.append(lambda c: shoe(c, 540, FLOOR + 330, 0.8 * max(oa, 0.001), t, "opa", rgb("8B5A2B"), look=(0, -0.2), whistle=prog(u, pf, pf + 0.1),
                            mouth="o" if u > pf else "smile", seed=30, rot=0.05 * math.sin(t * 3)))
    w.append(lambda c: sockball(c, 540, FLOOR + 80, 34, 0))
    if u > gu:
        ui.append(lambda c: (rrect(c, 60, 1080, 380, 70, 30), fill_out(c, BOOTC, 6), text_out(c, "GUMMISTIEFEL", 250, 1130, 44, OUT, sw=0)))
    if u > tu:
        ui.append(lambda c: (rrect(c, 650, 1080, 380, 70, 30), fill_out(c, SNK[0], 6), text_out(c, "TURNSCHUHE", 840, 1130, 46, WHITE, sw=5)))
    fx_text(u, ba, t, "JUBEL!", PINK, 150, 800, 1.6)
    fx_text(u, pf, t, "TRIIIIIILL!", WHITE, 130, 800, 1.2)
    label(u, t, op - 0.2, "STIEFEL GEGEN TURNSCHUHE…", "…OPA-PANTOFFEL PFEIFT!", rgb("E8C170"), b_size=100)
    zq = eio(prog(u, op - 0.5, op + 0.5))
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.8, 1.0, zq), fx=540, fy=lerp(1150, 1320, zq)))


def S6(t, u, d):
    """Flausch dribbelt, Flocke flankt – TOOOR! Die Tribüne tobt."""
    w, ui = [], []
    dr = V(6, 32.16); fl = V(6, 33.16); to = V(6, 34.56); tb_ = V(6, 36.72)
    q = prog(u, 0, to)
    camx = lerp(300, 900, eio(q))
    w.append(lambda c: stadium71(c, t))
    cheer = 0.4 + 0.6 * prog(u, to, to + 0.2)
    draw_fans(w, t, cheer=cheer, x0=-300, dx=200, n=9)
    w.append(lambda c: box_goal(c, 1350, FLOOR + 40, 0.9, shake=prog(u, to, to + 0.1) * (1 - prog(u, to + 0.6, to + 0.9)), t=t, flip=True))
    # Flausch dribbelt von links
    fx_ = lerp(120, 700, eio(prog(u, 0, fl)))
    hA, _ = hop(t, 9, 30)
    w.append(lambda c: shoe(c, fx_, FLOOR + 60 - hA, 0.6, t, "slipper", FLAUSCH, look=(1, 0.4), mouth="grin", happy=u > to, seed=1,
                            rot=0.1 * math.sin(t * 12)))
    # Flocke wartet vorne, flankt hoch
    kx = 820
    hB, _ = hop(t, 7, 20, 1)
    kick = prog(u, fl + 0.3, fl + 0.5) * (1 - prog(u, fl + 0.6, fl + 0.9))
    w.append(lambda c: shoe(c, kx, FLOOR + 160 - hB, 0.6, t, "slipper", FLOCKE, look=(1, -0.6), mouth="grin", happy=u > to, seed=2, rot=-0.5 * kick))
    # ein Gummistiefel-Torwart
    dive = prog(u, to - 0.3, to)
    w.append(lambda c: shoe(c, 1280 + 60 * dive, FLOOR + 40 - 120 * math.sin(dive * math.pi), 0.55, t, "boot", BOOTC, flip=True,
                            rot=-1.2 * dive, look=(-1, -0.5), mouth="o" if u > to - 0.3 else "grin", seed=11))
    # Ball
    if u < fl + 0.4:
        bx = fx_ + 70 + 20 * math.sin(t * 9); by = FLOOR + 50 - 30 * abs(math.sin(t * 9))
        if u > fl:
            qq = prog(u, fl, fl + 0.4); bx = lerp(bx, kx + 40, qq); by = FLOOR + 140
    else:
        qq = prog(u, fl + 0.4, to)
        bx = lerp(kx + 40, 1340, eo(qq)); by = lerp(FLOOR + 140, FLOOR - 140, qq) - 380 * math.sin(qq * math.pi)
        if u > to:
            bx = 1360 + 20 * math.sin(t * 20) * (1 - prog(u, to, to + 0.5)); by = FLOOR - 120
    w.append(lambda c: sockball(c, bx, by, 30, t * 10))
    if u > to:
        ui.append(lambda c: confetti(c, t, ST[6] + to))
    fx_text(u, dr, t, "DRIBBEL!", FLAUSCH, 130, 800, 0.9, x=380)
    fx_text(u, fl, t, "FLANKE!", FLOCKE, 130, 800, 0.9, x=700)
    fx_text(u, to, t, "TOOOOR!", YEL, 200, 800, 2.0)
    fx_text(u, tb_, t, "DIE TRIBÜNE TOBT!", PINK, 100, 1560, 1.2)
    label(u, t, to - 0.2, "FLAUSCH UND FLOCKE…", "TOOOOR!", YEL, b_size=170)
    fy = 1180 if u < to else 1120
    return dict(world=w, ui=ui, cam=dict(z=0.82 + 0.1 * prog(u, to, to + 0.3), fx=camx if u < to else lerp(900, 1000, prog(u, to, d)), fy=fy))


def S7(t, u, d):
    """Die Ladentür knarrt – Kevin schleicht mit einer Riesen-Schere herein."""
    w, ui = [], []
    kn = V(7, 38.32); ke = V(7, 39.92); sc = V(7, 41.84)
    door = prog(u, kn - 0.2, kn + 1.0)
    w.append(lambda c: stadium71(c, t, door=door, dark=0.5 * door))
    draw_fans(w, t, cheer=0.0, shock=prog(u, kn, kn + 0.2), x0=-60, dx=200, n=8)
    for k, (x, col) in enumerate(((700, FLAUSCH), (880, FLOCKE))):
        w.append(lambda c, x=x, col=col, k=k: shoe(c, x, FLOOR + 120, 0.55, t, "slipper", col, look=(1, -0.2), mouth="o" if u > kn else "grin",
                                                  seed=k, rot=0.04 * math.sin(t * 30) * (u > ke)))
    if u > ke - 0.6:
        qk = eo(prog(u, ke - 0.6, ke + 1.0))
        kp = kevin(x=lerp(1520, 1220, qk), y=FLOOR + 40, s=0.62, t=t, mirror=True, look=(-0.8, 0.3), mouth="grin", brow=-0.9,
                   arm_l=-0.5, arm_r=-1.9)
        if qk < 1:
            walk(kp, t * 0.6, 10, 0.2); kp["arm_r"] = -1.9
        hx, hy = head_pos(kp)
        so = pop_in(u, sc - 0.3, 0.3)
        w.append(lambda c: (draw_bob(c, kp), big_scissors(c, kp["x"] - 120, hy + 120, 0.75 * max(so, 0.001), -2.6, 0.5 + 0.5 * math.sin(t * 6))))
    fx_text(u, kn, t, "KNAAARR…", rgb("CFE8FF"), 140, 800, 1.5)
    fx_text(u, sc, t, "RIESEN-SCHERE!", rgb("FF8A8A"), 120, 800, 1.5)
    label(u, t, ke - 0.2, "DIE TÜR KNARRT…", "…KEVIN!", rgb("7CF29A"), b_size=170)
    zq = eio(prog(u, ke - 0.5, d))
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.78, 0.98, zq), fx=lerp(800, 1050, zq), fy=lerp(1120, 1080, zq)))


def S8(t, u, d):
    """Kevin flüstert: Ohne Schnürsenkel kann keiner rennen – morgen verkaufe ich sie alle."""
    w, ui = [], []
    ve = V(8, 46.48)
    w.append(lambda c: rays_bg(c, t * 0.3, rgb("14301C"), rgb("1F4A2A")))
    w.append(lambda c: glow(c, 540, 1100, 600, (0.5, 1.0, 0.5), 0.3))
    # Reihe Turnschuhe ahnungslos vorne
    for k in range(3):
        w.append(lambda c, k=k: shoe(c, 230 + k * 300, FLOOR + 260, 0.6, t, "sneaker", SNK[k], flip=k == 2, look=(0, 0.2), seed=20 + k, blink=0.1))
    kp = kevin(x=540, y=FLOOR + 80, s=0.72, t=t, look=(0.4, 0.6), mouth="o" if talking(u, 0.1, ve - 0.2, t) else "grin", brow=-1.0,
               arm_l=-0.4, arm_r=-2.3, euro=u > ve, head_rot=0.05 * math.sin(t * 2))
    hx, hy = head_pos(kp)
    so = 0.5 + 0.5 * math.sin(t * 7)
    w.append(lambda c: (draw_bob(c, kp), big_scissors(c, 390, hy + 200, 0.8, -2.5, so)))
    bubble(ui, u, 0.15, ve - 0.15, hx - 60, hy - 330, ["Ohne Schnürsenkel", "rennt keiner …"], tail=(-0.2, 1), size=52)
    bubble(ui, u, ve - 0.15, d, hx - 60, hy - 330, ["… morgen verkaufe", "ich sie ALLE!"], tail=(-0.2, 1), size=54)
    fx_text(u, 0.2, t, "PSSST…", rgb("CFE8FF"), 120, 1560, 1.4)
    fx_text(u, ve, t, "€ € €", GOLD, 150, 1560, 1.3)
    label(u, t, ve - 0.2, "KEVIN FLÜSTERT…", "…ICH VERKAUFE SIE ALLE!", rgb("7CF29A"), b_size=100)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.95, 1.1, eio(u / d)), fx=540, fy=lerp(1100, 1060, u / d)))


def S9(t, u, d):
    """Schnipp, schnapp – die Turnschuhe stolpern, fallen um, bleiben liegen."""
    w, ui = [], []
    sn = V(9, 48.18); sp = V(9, 48.45); sto = V(9, 49.68); fa = V(9, 50.4); li = V(9, 52.0)
    w.append(lambda c: stadium71(c, t, door=1.0, dark=0.5))
    draw_fans(w, t, cheer=0.0, shock=1.0, x0=-60, dx=200, n=8)
    cuts = [sn, sp, sp + 0.3]
    kx = lerp(120, 840, eio(prog(u, 0, sp + 0.5)))
    for k in range(3):
        x = 250 + k * 280
        cutk = prog(u, cuts[k], cuts[k] + 0.1)
        fallk = eo(prog(u, sto + k * 0.25, fa + k * 0.2))
        run = (1 - fallk)
        hh = 40 * abs(math.sin(t * 9 + k)) * run * (u > sto - 0.4)
        xx = x + 60 * fallk
        w.append(lambda c, xx=xx, hh=hh, k=k, cutk=cutk, fallk=fallk: shoe(
            c, xx, FLOOR + 120 - hh - 150 * 0.62 * SHOE_K[0] * math.sin(fallk * math.pi / 2), 0.62, t, "sneaker", SNK[k], flip=False,
            rot=math.pi * 0.96 * fallk,
            look=(0, 0.6) if fallk > 0.5 else (1, -0.3), laces=1 - cutk, cut=cutk, mouth="o" if cutk > 0.5 else "grin",
            blink=0.15 if u > li else None, tongue=0.6 * fallk, seed=20 + k))
        if 0 < u - cuts[k] < 0.5:
            ui.append(lambda c, x=x: zap_ring(c, x - 20, FLOOR - 10, prog(u, cuts[k], cuts[k] + 0.4), WHITE, 140))
        if fallk > 0.95 and u < fa + 1.2:
            ui.append(lambda c, xx=xx: dust(c, u, fa + k * 0.2, xx, FLOOR + 120, 6, k))
    kp = kevin(x=kx, y=FLOOR - 10, s=0.55, t=t, look=(1, 0.5), mouth="grin", brow=-0.9, arm_r=-2.2, arm_l=-0.6)
    if u < sp + 0.5:
        walk(kp, t, 14, 0.3); kp["arm_r"] = -2.2
    hx, hy = head_pos(kp)
    w.append(lambda c: (draw_bob(c, kp), big_scissors(c, kx + 150, hy + 230, 0.6, 0.6, abs(math.sin(t * 14)) if u < sp + 0.4 else 0.6)))
    fx_text(u, sn, t, "SCHNIPP!", WHITE, 150, 800, 0.6, x=330)
    fx_text(u, sp, t, "SCHNAPP!", WHITE, 150, 800, 0.9, x=720)
    fx_text(u, sto, t, "STOLPER!", rgb("FF8A8A"), 140, 800, 1.0)
    fx_text(u, fa + 0.3, t, "PLUMPS!", rgb("FF8A8A"), 150, 800, 1.2)
    label(u, t, sto - 0.2, "SCHNIPP, SCHNAPP…", "…ALLE FALLEN UM!", rgb("FF8A8A"), b_size=130)
    return dict(world=w, ui=ui, cam=dict(z=0.85, fx=lerp(420, 620, prog(u, 0, d)), fy=1160))


def S10(t, u, d):
    """Flocke humpelt zu Bob und lässt traurig die Zunge hängen."""
    w, ui = [], []
    hu = V(10, 53.2); bo = V(10, 53.68); tr = V(10, 54.64); zu = V(10, 55.28)
    w.append(lambda c: stadium71(c, t, door=1.0, dark=0.55, fans=False))
    q = prog(u, 0, bo + 0.4)
    fx_ = lerp(900, 640, q)
    limp = abs(math.sin(t * 5)) * (q < 1)
    w.append(lambda c: shoe(c, fx_, FLOOR + 160 - 30 * limp, 0.7, t, "slipper", FLOCKE, flip=True, rot=0.2 * math.sin(t * 5) * (q < 1) + 0.1,
                            look=(1, 0.3), mouth="frown", tear=prog(u, tr, tr + 0.5), brow=0.8, seed=2))
    # Flocke hat eine hängende "Zunge" (Fellzunge)
    if u > zu - 0.2:
        zk = eo(prog(u, zu - 0.2, zu + 0.4))
        w.append(lambda c: (c.save(), c.translate(fx_ + 20, FLOOR + 160 - 76 * 0.7), c.rotate(0.5 * zk),
                            rrect(c, -20, 0, 40, 70 * zk + 1, 18), fill_out(c, rgb("FFC4DA"), 5), c.restore()))
    # umgefallene Turnschuhe im Hintergrund
    for k in range(3):
        w.append(lambda c, k=k: shoe(c, 100 + k * 190, FLOOR - 40 - 150 * 0.45 * SHOE_K[0], 0.45, t, "sneaker", lerp_c(SNK[k], OUT, 0.3), rot=math.pi * 0.96, look=(0, 0.6), laces=0, cut=1.0,
                                     mouth="frown", blink=0.15, seed=20 + k))
    p = bob(x=360, y=FLOOR + 240, s=0.6, t=t, sit=prog(u, bo, bo + 0.4), look=(1, 0.6), mouth="frown", brow=0.8,
            arm_l=-0.3, arm_r=lerp(0.3, 1.5, prog(u, tr, tr + 0.5)), tears=prog(u, zu, zu + 0.8), tt=u)
    w.append(lambda c: (draw_bob(c, p), foot_shoes(c, p)))
    fx_text(u, hu, t, "HUMPEL…", rgb("CFE8FF"), 130, 800, 1.3)
    fx_text(u, zu, t, "SCHNIEF…", rgb("7FE0FF"), 130, 800, 1.5)
    label(u, t, tr - 0.2, "FLOCKE HUMPELT…", "…GANZ TRAURIG.", rgb("CFE8FF"), b_size=140)
    POST.append(lambda c: desat(c, 0.35))
    zq = eio(prog(u, 0, d))
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.95, 1.15, zq), fx=lerp(560, 520, zq), fy=lerp(1250, 1300, zq)))


def S11(t, u, d):
    """Bob zieht seine eigenen Schnürsenkel heraus und fädelt sie ein – einen nach dem anderen."""
    w, ui = [], []
    zi = V(11, 56.72); sch = V(11, 58.68); fa = V(11, 59.52); ein = [V(11, 60.6), V(11, 61.12), V(11, 61.6)]
    w.append(lambda c: stadium71(c, t, door=1.0, dark=0.45, fans=False))
    pull = prog(u, zi, sch + 0.3)
    p = bob(x=250, y=FLOOR + 260, s=0.6, t=t, sit=1.0, look=(1, 0.5), mouth="line" if u < fa else "smile", brow=-0.4 * (u > zi),
            arm_l=-0.9, arm_r=lerp(0.8, 2.0, pull) if u < fa else 1.4 + 0.3 * math.sin(t * 8))
    hr = hand(p, 1)
    w.append(lambda c: (draw_bob(c, p), foot_shoes(c, p, laces=1 - pull)))
    # Schnürsenkel vom Schuh zur Hand
    if zi < u < fa + 0.2:
        le = leg_ends(p)
        fxw, fyw = p["x"] + le[1][0] * p["s"], p["y"] + (le[1][1] - 240 + 110) * p["s"]
        w.append(lambda c: lace_line(c, [(fxw, fyw - 10), ((fxw + hr[0]) / 2, (fyw + hr[1]) / 2 + 60 * (1 - pull)), hr], min(1, pull * 3)))
    # drei Turnschuhe bekommen nacheinander Schnürsenkel
    for k in range(3):
        x = 560 + k * 200
        lk = prog(u, ein[k] - 0.3, ein[k])
        up = prog(u, ein[k], ein[k] + 0.3)
        w.append(lambda c, x=x, lk=lk, up=up, k=k: shoe(c, x, FLOOR + 160 - 20 * up - 150 * 0.55 * SHOE_K[0] * math.sin((1 - up) * math.pi / 2), 0.55, t, "sneaker", SNK[k], rot=math.pi * 0.96 * (1 - up), look=(-0.6, -0.3),
                                                        laces=lk, cut=1 - lk, mouth="o" if up > 0.5 else "frown", blink=0.15 if lk < 0.2 else None,
                                                        happy=up > 0.9, seed=20 + k))
        if 0 < u - ein[k] < 0.6:
            ui.append(lambda c, x=x, k=k: [sparkle(c, x + 60 * math.cos(j * 2 + t * 4), FLOOR + 60 + 40 * math.sin(j * 2 + t * 4), 16, 1 - prog(u, ein[k], ein[k] + 0.6)) for j in range(3)])
        if lk > 0 and lk < 1:
            ui.append(lambda c, x=x, lk=lk: lace_line(c, [hr, (lerp(hr[0], x - 20, lk), lerp(hr[1], FLOOR + 80, lk))], 1.0))
    for k in range(3):
        fx_text(u, ein[k], t, ["EINS!", "ZWEI!", "DREI!"][k], [YEL, rgb("7CF29A"), rgb("7FE0FF")][k], 105, 800, 0.55, x=230 + k * 310)
    fx_text(u, zi, t, "ZIIIEH!", WHITE, 130, 1560, 1.2)
    label(u, t, fa - 0.2, "BOBS EIGENE SCHNÜRSENKEL…", "…EINER NACH DEM ANDEREN!", YEL, b_size=100)
    POST.append(lambda c: desat(c, 0.3 * (1 - prog(u, ein[2], ein[2] + 0.4))))
    return dict(world=w, ui=ui, cam=dict(z=0.95, fx=lerp(420, 640, eio(prog(u, 0, fa))), fy=1250))


def S12(t, u, d):
    """Die Turnschuhe springen auf – alle Schuhe rennen los, direkt auf Kevin zu!"""
    w, ui = [], []
    sp = V(12, 62.96); al = V(12, 63.96); ke = V(12, 65.84)
    w.append(lambda c: stadium71(c, t, door=1.0, dark=0.2))
    run = prog(u, al - 0.2, d)
    off = 900 * eio(run)
    # Kevin rechts erschrickt
    kp = kevin(x=1500, y=FLOOR + 60, s=0.6, t=t, mirror=u < ke, look=(-1, 0.3), mouth="o" if u > al else "grin", ma=1.2 + 0.4 * (u > al),
               es=1.0 + 0.5 * (u > al), brow=0.8 if u > al else -0.8, arm_l=-2.6 * (u > al), arm_r=2.6 * (u > al))
    if u > ke:
        kp["x"] = 1500 + 300 * prog(u, ke, d); walk(kp, t, 18, 0.5); kp["arm_l"] = -2.7; kp["arm_r"] = 2.7
    w.append(lambda c: (draw_bob(c, kp), big_scissors(c, kp["x"] - 40, FLOOR - 500 - 200 * prog(u, al, al + 0.5), 0.5, 1.0 + 6 * prog(u, al, al + 0.6), 0.3)
                        if u < al + 0.6 else None))
    # Schuh-Lawine
    herd = [("sneaker", SNK[0]), ("boot", BOOTC), ("sneaker", SNK[1]), ("slipper", FLAUSCH), ("boot", BOOT2), ("sneaker", SNK[2]),
            ("slipper", FLOCKE), ("ballet", rgb("FFB3D1")), ("opa", rgb("8B5A2B")), ("ballet", rgb("FFD1E3"))]
    for k, (kind, col) in enumerate(herd):
        row = k % 3
        x0 = 150 + (k // 3) * -170 + row * 110
        jump = prog(u, sp - 0.1 + k * 0.03, sp + 0.2 + k * 0.03) if kind == "sneaker" else 1.0
        hh = 60 * abs(math.sin(t * 11 + k)) * (u > al - 0.2) + 120 * math.sin(jump * math.pi) * (kind == "sneaker")
        x = x0 + off
        s = {"boot": 0.42, "ballet": 0.5, "opa": 0.55}.get(kind, 0.55)
        w.append(lambda c, x=x, hh=hh, kind=kind, col=col, row=row, k=k, s=s, jump=jump: shoe(
            c, x, FLOOR - 20 + row * 110 - hh - 150 * s * SHOE_K[0] * math.sin((1 - jump) * math.pi / 2), s, t, kind, col, rot=math.pi * 0.96 * (1 - jump) + 0.1 * math.sin(t * 11 + k), look=(1, -0.2),
            brow=-0.8, mouth="grin", seed=40 + k))
    ui.append(lambda c: P.speed_lines(c, t, 0.6 * run, 540, 1100) if hasattr(P, "speed_lines") else None)
    fx_text(u, sp, t, "HOPP!", YEL, 160, 800, 1.0)
    fx_text(u, al, t, "ANGRIFF!", rgb("FF8A8A"), 160, 800, 1.6)
    fx_text(u, ke, t, "HILFEEE!", rgb("7CF29A"), 130, 1560, 1.2, x=800)
    label(u, t, al - 0.2, "SIE SPRINGEN AUF…", "…ALLE AUF KEVIN!", rgb("FF8A8A"), b_size=130)
    return dict(world=w, ui=ui, cam=dict(z=0.75, fx=lerp(500, 1250, eio(run)), fy=1150))


def S13(t, u, d):
    """Kevin rutscht auf einem Gummistiefel aus und landet kopfüber im Schuhkarton-Tor."""
    w, ui = [], []
    ru = V(13, 67.76); gu = V(13, 68.4); la = V(13, 69.56); ko = V(13, 69.96); to = V(13, 70.64)
    w.append(lambda c: stadium71(c, t, door=1.0, dark=0.1))
    draw_fans(w, t, cheer=prog(u, to, to + 0.3), x0=-80, dx=200, n=8)
    gx, gb = 860, FLOOR + 60
    w.append(lambda c: box_goal(c, gx, gb, 1.0, shake=prog(u, ko, ko + 0.1) * (1 - prog(u, ko + 0.6, ko + 1.0)), t=t))
    # Gummistiefel liegt im Weg
    w.append(lambda c: shoe(c, 360, FLOOR + 180, 0.5, t, "boot", BOOTC, rot=-1.55, look=(0.5, -0.5), mouth="grin", happy=u > ko, seed=11))
    if u < gu:
        kp = kevin(x=lerp(-80, 330, prog(u, 0, gu)), y=FLOOR + 200, s=0.58, t=t, look=(-1, -0.2), mouth="o", brow=0.8, arm_l=-2.6, arm_r=2.6)
        walk(kp, t, 18, 0.5); kp["arm_l"] = -2.7; kp["arm_r"] = 2.7
        w.append(D(kp))
    elif u < ko:
        q = prog(u, gu, ko)
        x = lerp(330, gx, q); y = lerp(FLOOR + 200, gb - 60, q) - 420 * math.sin(q * math.pi)
        kp = kevin(x=x, y=y, s=0.58, t=t, rot=lerp(0.0, math.pi, eio(q)), look=(0, 0), mouth="o", ma=1.5, es=1.5, brow=0.9, arm_l=-2.8, arm_r=2.8,
                   leg_l=0.6, leg_r=-0.6, lift=False)
        w.append(D(kp))
        fx_text(u, gu + 0.05, t, "RUTSCH!", rgb("FFE27A"), 150, 800, 0.9, x=380)
    else:
        kick = math.sin(t * 14)
        kp = kevin(x=gx, y=gb - 0.58 * 540 + 20, s=0.58, t=t, rot=math.pi, lift=False, look=(0, 0), mouth="o", leg_l=0.5 * kick, leg_r=-0.5 * kick,
                   arm_l=-0.3, arm_r=0.3)
        c_clip = gb - 330 * 1.0
        def kev_in_goal(c):
            draw_bob(c, kp)
        w.append(kev_in_goal)
        # vorderer Torbalken über Kevin
        w.append(lambda c: (rrect(c, gx - 240, gb - 350, 480, 44, 6), fill_out(c, CARD2, 6)))
        ui.append(lambda c: [star(c, gx - 80 + 80 * math.cos(t * 4 + k * 2.1), gb - 80 + 30 * math.sin(t * 4 + k * 2.1), 18, t * 3, YEL) for k in range(3)])
    if u > to:
        ui.append(lambda c: confetti(c, t, ST[13] + to))
    fx_text(u, ko, t, "PLUMPS!", WHITE, 160, 800, 0.9)
    fx_text(u, to, t, "TOOOOR!", YEL, 200, 800, 1.6)
    label(u, t, ko - 0.2, "KEVIN RUTSCHT AUS…", "…KOPFÜBER INS TOR!", rgb("7CF29A"), b_size=120)
    return dict(world=w, ui=ui, cam=dict(z=0.82, fx=lerp(420, 760, eio(prog(u, 0, ko))), fy=1150))


def S14(t, u, d):
    """Morgengrauen: Flausch und Flocke schlüpfen zurück unters Bett – dreckig, aber glücklich."""
    w, ui = [], []
    mo = V(14, 72.04); sl = V(14, 72.8); ub = V(14, 74.48); dr = V(14, 75.52); gl = V(14, 76.56)
    sr = prog(u, 0, d)
    w.append(lambda c: night_room(c, t, sunrise=sr))
    w.append(lambda c: bed(c, 420, 640))
    p = bob(x=300, y=FLOOR - 300, s=0.62, t=t, sit=1.0, look=(0, 0), mouth="smile", blink=0.08, arm_l=-0.5, arm_r=0.5)
    w.append(D(p))
    w.append(lambda c: blanket(c, 420, 640))
    for k, col in enumerate((FLAUSCH, FLOCKE)):
        q = eio(prog(u, sl - 0.3 + k * 0.3, ub + k * 0.3))
        x = lerp(1150 + k * 160, 330 + k * 190, q)
        hh, _ = hop(t, 7, 50 * (q < 1), k)
        w.append(lambda c, x=x, hh=hh, col=col, k=k, q=q: shoe(c, x, FLOOR - hh, 0.55, t, "slipper", col, flip=True, look=(1, 0),
                                                                happy=u > gl or q >= 1, mouth="smile", dirt=1.0, seed=k,
                                                                blink=0.1 if q >= 1 and u > gl + 0.5 else None))
        if u > dr and k == 0:
            ui.append(lambda c, x=x: [c.new_path() or c.arc(x - 40 + 40 * j, FLOOR - 120 - ((t * 0.7 + j * 0.3) % 1) * 80, 8, 0, 2 * math.pi)
                                      or c.set_source_rgba(*MUD, 0.7) or c.fill() for j in range(3)])
    if u > gl:
        ui.append(lambda c: hearts_burst(c, u, gl, 450, FLOOR - 160, 6, 3, 200))
    fx_text(u, mo, t, "MORGENGRAUEN…", rgb("FFD1A0"), 110, 1560, 1.6)
    fx_text(u, dr, t, "DRECKIG!", rgb("C98A50"), 140, 1560, 0.9, x=330)
    fx_text(u, gl, t, "GLÜCKLICH!", PINK, 140, 1560, 1.6, x=720)
    label(u, t, ub - 0.2, "ZURÜCK…", "…UNTERS BETT!", rgb("FFD1A0"), b_size=150)
    zq = eio(prog(u, ub - 0.3, d))
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.95, 1.2, zq), fx=lerp(620, 470, zq), fy=lerp(1040, 1250, zq)))


def S15(t, u, d):
    """Am Morgen: Kevins Sneaker vor Bobs Tür – „Dürfen wir mitspielen?“ – Kevin hüpft in Socken hinterher."""
    w, ui = [], []
    mo = V(15, 78.28); ks = V(15, 78.96); tu = V(15, 80.16); du = V(15, 80.72); kh = V(15, 82.16); so = V(15, 83.12)
    w.append(lambda c: house_door(c, t, 0.0, night=0.0))
    # Bob öffnet die Tür (steht in der Tür)
    op = prog(u, mo - 0.2, mo + 0.3)
    p = bob(x=540, y=FLOOR - 10, s=0.55, t=t, look=(0, 0.7), mouth="o" if u > du else "smile", ma=1.2, es=1.0 + 0.3 * (u > du),
            brow_up=25 * (u > du), arm_l=-0.4, arm_r=0.4, sy=op + 0.001)
    if op > 0.01:
        w.append(lambda c: (c.save(), c.rectangle(330, 560, 420, FLOOR - 560), c.clip(), c.set_source_rgb(*rgb("4A3A5A")), c.paint(),
                            pj(c, p, BLUE), c.restore()))
    # Kevins Sneaker auf der Fußmatte
    for k in range(2):
        a_ = pop_in(u, ks - 0.2 + k * 0.15, 0.3)
        hh, _ = hop(t, 6, 16, k)
        w.append(lambda c, k=k, a_=a_, hh=hh: shoe(c, 400 + k * 280, FLOOR + 90 - hh * (u > du), 0.55 * max(a_, 0.001), t, "sneaker", KSNK,
                                                   flip=k == 1, look=(0, -0.8), mouth="o" if talking(u, du, du + 1.2, t) else "smile",
                                                   happy=u > du + 1.2, seed=50 + k))
    bubble(ui, u, du - 0.1, kh + 0.3, 540, 1020, ["Dürfen wir", "mitspielen?"], tail=(0, 1), size=58)
    # Kevin hüpft in Socken hinterher
    if u > kh - 0.6:
        q = prog(u, kh - 0.6, d)
        hx = lerp(-250, 180, eo(q))
        hopk = abs(math.sin(t * 7))
        kp = kevin(x=hx, y=FLOOR + 200 - 90 * hopk, s=0.55, t=t, look=(1, -0.3), mouth="o", brow=0.6, leg_l=-0.4 * hopk, leg_r=0.4 * hopk,
                   arm_l=-2.4, arm_r=2.4 * hopk, euro=False)
        w.append(lambda c: (draw_bob(c, kp), socks(c, kp)))
        if u > so:
            ui.append(lambda c: text_out(c, "WARTET AUF MICH!", hx + 200, FLOOR - 420 - 90 * hopk, 48, rgb("7CF29A"), pop_in(u, so, 0.2), sw=8))
    fx_text(u, tu, t, "DING DONG!", YEL, 140, 800, 1.2)
    fx_text(u, so, t, "IN SOCKEN!", rgb("7CF29A"), 140, 1560, 1.4)
    label(u, t, ks - 0.1, "AM MORGEN…", "…KEVINS SNEAKER!", rgb("7CF29A"), b_size=140)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.9, 0.82, prog(u, kh - 0.6, d)), fx=lerp(540, 470, prog(u, kh - 0.6, d)), fy=1100))


def S16(t, u, d):
    schreib = V(16, 86.92)
    folge = V(16, 88.4)
    w = [lambda c: rays_bg(c, t, rgb("1E6FB8"), rgb("2A8FE0"))]
    kq = prog(u, 0, 0.3)

    def endcard(c):
        c.set_source_rgba(0.03, 0.04, 0.15, 0.35 * kq); c.paint()
        s1 = max(0.001, eback(prog(u, 0.05, 0.35)))
        c.save(); c.translate(540, 540); c.scale(s1, s1); c.translate(-540, -540)
        text_out(c, "Würden DEINE", 540, 420, 90, WHITE, sw=14)
        text_out(c, "Hausschuhe", 540, 545, 120, YEL, sw=16)
        text_out(c, "Fußball spielen?", 540, 665, 96, rgb("7FE0FF"), sw=16)
        c.restore()
        s2 = max(0.001, eback(prog(u, 0.4, 0.7)))
        per = 0.9; ph = (u % per) / per; leg = int(u / per) % 2
        bx = lerp(360, 720, ph) if leg == 0 else lerp(720, 360, ph)
        by = 1290 - 260 * math.sin(ph * math.pi)
        hA, _ = hop(t, 6, 24); hB, _ = hop(t, 6, 24, 1.5)
        shoe(c, 260, 1380 - hA, 0.9 * s2, t, "slipper", FLAUSCH, look=(1, -0.5), mouth="grin", happy=True, seed=1)
        shoe(c, 820, 1380 - hB, 0.9 * s2, t, "slipper", FLOCKE, flip=True, look=(1, -0.5), mouth="grin", happy=True, seed=2)
        sockball(c, bx, by, 38 * s2, t * 8)
        text_out(c, "Schreib's in die Kommentare!", 540, 1470, 56 * max(0.001, eback(prog(u, schreib, schreib + 0.3))), YEL)
        s4 = max(0.001, eback(prog(u, folge, folge + 0.3)))
        pul = 1 + 0.06 * math.sin(max(0, u - folge - 0.3) * 8)
        c.save(); c.translate(540, 1600); c.scale(s4 * pul, s4 * pul)
        rrect(c, -330, -75, 660, 150, 75); fill_out(c, RED, 8)
        c.restore()
        text_out(c, "+ Folge Bob", 540, 1625, 72 * s4 * pul, WHITE, sw=10)
    return dict(world=w, ui=[], cam=dict(z=0.7, fx=540, fy=1000), post=[endcard])


FNS = [S0, S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16]
BASE_IMPACTS = [(VA(6, 34.56), 0.9), (VA(13, 69.96), 1.0), (VA(9, 50.4), 0.6), (VA(3, 17.55), 0.4), (VA(12, 63.96), 0.5)]
ZBOOST = {0: (1.0, 0), 16: (1.0, 0), 8: (1.0, 0), 12: (1.0, 0), 4: (1.05, 20)}


def frame(ctx, t):
    B.CAPTIONS = CAPTIONS
    B.IMPACTS[:] = BASE_IMPACTS
    LAB.clear(); SCR.clear(); POST.clear()
    i = max(k for k in range(len(FNS)) if ST[k] <= t)
    i = min(i, len(FNS) - 1)
    SHOE_K[0] = SHOE_MAP.get(i, 1.0)
    r = FNS[i](t, t - ST[i], ST[i + 1] - ST[i])
    cam = dict(r.get("cam", {}))
    zb = ZBOOST.get(i, (1.12, 50))
    cam["z"] = cam.get("z", 1.0) * zb[0]; cam["fy"] = cam.get("fy", 960) + zb[1]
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
        os.makedirs("stills71", exist_ok=True)
        for ts in sys.argv[2:]:
            render_png(float(ts), f"stills71/f_{float(ts):05.2f}.png")
    elif sys.argv[1] == "st":
        print(ST, DUR)
    elif sys.argv[1] == "sheet":
        os.makedirs("stills71", exist_ok=True)
        ts = []
        for i in range(len(FNS)):
            fr = (0.3, 0.85) if i != 3 else (0.25, 0.6, 0.9)
            if i == 4:
                fr = (0.3, 0.85)
            for f in fr:
                ts.append(round(ST[i] + f * (ST[i + 1] - ST[i]), 2))
        for tt in ts:
            render_png(tt, f"stills71/s_{tt:06.2f}.png")
        print(" ".join(f"stills71/s_{tt:06.2f}.png" for tt in ts))
    else:
        render_range(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
