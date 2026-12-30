#!/usr/bin/env python3
"""Was wäre, wenn Bob jeden Morgen eine Superkraft hat – aber immer nur bis zum Mittagessen? (>60 s)

Neu: Zauber-Toaster mit Glüh-Schlitzen (später mit Blitz-Augen, Beinchen und Flug-Flammen), Toast mit goldenem
Blitz-Symbol und Biss-Ecke, Frühstücksküche mit Mint-Fliesen + Hängeregal, Bob stemmt den Küchentisch mit Papa,
Bahnhof mit Bahnsteig, Gleisen, Signal und entgleister Lok, Sportplatz mit Laufbahn, Startpistole + Zielband,
Klassenzimmer mit meckerndem Kaktus, Kirchturm-Mittagsglocke 12:00, Wochentags-Karten, Nacht-Haus mit
Küchenfenster, Riesen-Kevin neben dem Rathaus, Glocke aus dem Kirchturm gerissen, Brotdose mit Pausenbrot,
Baustelle mit Gerüst, Leitern und Kran, Schwung am Kranhaken, Brunnen-Platsch, jubelnde Stadt,
Twist: Toaster macht sich selbst einen Toast und fliegt mit Blitz-Augen zum Fenster hinaus."""
import sys, os, math, random, subprocess
import cairo
import bob as B
from bob import (W, H, FPS, FLOOR, rgb, clamp, lerp, prog, eo, ei, eio, eback, bob, walk, draw_bob,
                 sparkle, heart, text_out, rrect, fill_out, line, background, head_pos, hearts_burst,
                 star, OUT, WHITE, YEL, GOLD, GOLD2, GREEN, GREY, RED, BLUE, PINK, TEAR, SKIN, FONT)
from bob12 import vignette
from bob13 import flash, moon
from bob14 import say, pop_in, wobble_text
from bob25 import lerp_c
from bob35 import puff
import bob35 as B35
from bob41 import speed_lines, PA
from bob44 import glow
from bob5 import bolt
from bob50 import church
from bob53 import cape
from bob55 import day_card

try:
    from vo60_segments import SEGS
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


KEV = rgb("5DBB63"); LENA = rgb("F5C542"); MIA = rgb("4A90E2"); TOM = rgb("9B59B6"); ALI = rgb("FF9F43")
DADC = rgb("3D7DD8")
SKY1 = rgb("7FD0FF"); SKY2 = rgb("E6F7FF")
N1 = rgb("0D1033"); N2 = rgb("2C2A6B")
CHROME = rgb("C9D2E0"); CHROME2 = rgb("8E9AAE")
BREAD = rgb("F2C27B"); CRUST = rgb("B9783A")
WOOD = rgb("B07A48"); WOOD2 = rgb("7A4E2A")
STEEL = rgb("F2B632"); STEEL2 = rgb("C98E14")
TRACKC = rgb("D9583B"); GRASS = rgb("7BCB6A")


def kevin(**kw):
    d = dict(body=KEV, cap=True, euro=True); d.update(kw); return bob(**d)


def lena(**kw):
    d = dict(body=LENA, bow=True); d.update(kw); return bob(**d)


def mia(**kw):
    d = dict(body=MIA, bow=True); d.update(kw); return bob(**d)


def tom(**kw):
    d = dict(body=TOM); d.update(kw); return bob(**d)


def ali(**kw):
    d = dict(body=ALI); d.update(kw); return bob(**d)


def hand(p, side=1):
    a = p["arm_r"] if side > 0 else p["arm_l"]
    s = p["s"]; m = -1 if p["mirror"] else 1
    hx = side * 122 + math.sin(a) * 172; hy = -92 + math.cos(a) * 172
    return p["x"] + hx * s * p["sx"] * m, p["y"] + (-240 + p["sit"] * 110 + hy) * s * p["sy"]


def D(p):
    return lambda c: draw_bob(c, p)


def power_glow(c, p, t, a=1.0):
    if a <= 0.01:
        return
    hx, hy = head_pos(p)
    glow(c, p["x"], (p["y"] + hy) / 2, 520 * p["s"], (1, 0.85, 0.3), 0.55 * a)
    r = random.Random(int(t * 12))
    for k in range(4):
        x = p["x"] + r.uniform(-260, 260) * p["s"]; y = (p["y"] + hy) / 2 + r.uniform(-320, 260) * p["s"]
        bolt(c, x, y, 0.5 * p["s"] / 0.5, r.uniform(-0.6, 0.6), a * r.uniform(0.5, 1))


# ------------------------------------------------------------------ Requisiten
def sky(c, top=SKY1, bot=SKY2):
    g = cairo.LinearGradient(0, -900, 0, 1600)
    g.add_color_stop_rgb(0, *top); g.add_color_stop_rgb(1, *bot)
    c.rectangle(-2400, -2400, W + 4800, 6000); c.set_source(g); c.fill()


def night_sky(c, t, n=40, seed=5):
    sky(c, N1, N2)
    r = random.Random(seed)
    for k in range(n):
        star(c, r.uniform(-600, 1700), r.uniform(-800, 1000), r.uniform(5, 11), t * 0.3 + k, rgb("FFF4C2"),
             0.35 + 0.35 * math.sin(t * 3 + k))


def cloud(c, x, y, s=1.0, a=0.95):
    c.save(); c.translate(x, y); c.scale(s, s)
    c.new_path()
    for dx, dy, r in ((-90, 10, 60), (-30, -25, 75), (45, -10, 68), (100, 15, 50), (0, 25, 60)):
        c.arc(dx, dy, r, 0, 2 * math.pi); c.new_sub_path()
    c.set_source_rgba(1, 1, 1, a); c.fill()
    c.restore()


def toast(c, x, y, rot, s, t, glow_a=0.0, bite=0.0, sym=True, big=False):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    if glow_a > 0.01:
        glow(c, 0, 0, 260, (1, 0.85, 0.3), glow_a)
    c.new_path(); c.move_to(-95, 110); c.line_to(-95, -40); c.curve_to(-130, -60, -120, -140, -60, -135)
    c.curve_to(-30, -160, 30, -160, 60, -135); c.curve_to(120, -140, 130, -60, 95, -40); c.line_to(95, 110); c.close_path()
    fill_out(c, CRUST, 8)
    c.new_path(); c.move_to(-75, 92); c.line_to(-75, -30); c.curve_to(-100, -50, -95, -115, -55, -112)
    c.curve_to(-25, -135, 25, -135, 55, -112); c.curve_to(95, -115, 100, -50, 75, -30); c.line_to(75, 92); c.close_path()
    c.set_source_rgb(*BREAD); c.fill()
    if sym:
        bolt(c, 0, 0, 0.9, 0.1, 1.0)
        if glow_a > 0.01:
            for k in range(4):
                a_ = t * 2 + k * math.pi / 2
                sparkle(c, math.cos(a_) * 110, math.sin(a_) * 110, 14, 0.8 * glow_a)
    if bite > 0.01:
        c.save(); c.set_operator(cairo.OPERATOR_OVER)
        for k in range(3):
            c.new_path(); c.arc(70 - k * 30, -130 + k * 8, 34 * bite, 0, 2 * math.pi)
            c.set_source_rgb(*BGC[0]); c.fill()
        c.restore()
    c.restore()


BGC = [rgb("FFF3D6")]


def toaster(c, x, base, s, t, glow_a=0.0, shake=0.0, eyes=0.0, legs=0.0, flame=0.0, lever=0.0, angry=0.0):
    """Ursprung = Fuß Mitte. Schlitze oben bei y=-300*s."""
    c.save(); c.translate(x + shake * 6 * math.sin(t * 70), base); c.scale(s, s)
    if flame > 0.01:
        for sg in (-1, 1):
            fl = 1 + 0.25 * math.sin(t * 50 + sg)
            c.new_path(); c.move_to(sg * 110 - 40, 0); c.curve_to(sg * 110 - 50, 220 * flame * fl, sg * 110 + 50, 220 * flame * fl, sg * 110 + 40, 0)
            c.close_path(); c.set_source_rgba(1, 0.55, 0.1, 0.9); c.fill()
            c.new_path(); c.move_to(sg * 110 - 20, 0); c.curve_to(sg * 110 - 24, 120 * flame * fl, sg * 110 + 24, 120 * flame * fl, sg * 110 + 20, 0)
            c.close_path(); c.set_source_rgba(1, 0.95, 0.5, 1); c.fill()
    if legs > 0.01:
        for sg in (-1, 1):
            k = math.sin(t * 16 + (sg > 0) * math.pi) * legs
            line(c, [(sg * 80, -20), (sg * 80 + 30 * k, 60 * legs), (sg * 95 + 30 * k, 110 * legs)], 14)
            rrect(c, sg * 95 + 30 * k - 40, 100 * legs, 80, 26, 12); fill_out(c, RED, 5)
    if glow_a > 0.01:
        glow(c, 0, -300, 320, (1, 0.8, 0.3), glow_a)
    rrect(c, -230, -300, 460, 290, 70); fill_out(c, CHROME, 9)
    rrect(c, -200, -270, 120, 220, 50); c.set_source_rgba(1, 1, 1, 0.45); c.fill()
    for sx in (-80, 80):
        rrect(c, sx - 70, -312, 140, 30, 14); fill_out(c, rgb("3A3A4A"), 6)
        if glow_a > 0.01:
            rrect(c, sx - 60, -306, 120, 16, 8); c.set_source_rgba(1, 0.6, 0.15, glow_a); c.fill()
    # Hebel
    ly = lerp(-250, -90, lever)
    rrect(c, 222, -260, 26, 200, 10); fill_out(c, CHROME2, 5)
    rrect(c, 240, ly - 18, 70, 36, 14); fill_out(c, RED, 5)
    # Drehknopf
    c.new_path(); c.arc(-150, -70, 24, 0, 2 * math.pi); fill_out(c, rgb("3A3A4A"), 4)
    for sg in (-1, 1):
        rrect(c, sg * 170 - 30, -20, 60, 26, 10); fill_out(c, rgb("3A3A4A"), 4)
    if eyes > 0.01:
        for k, ex in enumerate((-70, 70)):
            c.new_path(); c.arc(ex, -170, 46 * eyes, 0, 2 * math.pi); fill_out(c, WHITE, 6)
            bolt(c, ex + 4, -170, 0.42 * eyes, 0.15 * (1 if k else -1), 1.0)
        if angry > 0.01:
            line(c, [(-120, -235), (-30, -215)], 12); line(c, [(120, -235), (30, -215)], 12)
        c.new_path(); c.arc(0, -95, 34 * eyes, 0.2, math.pi - 0.2); c.set_source_rgb(*OUT); c.set_line_width(8); c.stroke()
    c.restore()


def kitchen(c, t, night=0.0, win_open=0.0):
    wall = lerp_c(rgb("FFF3D6"), rgb("2B2F55"), night)
    BGC[0] = wall
    c.rectangle(-1400, -1400, W + 2800, H + 2800); c.set_source_rgb(*wall); c.fill()
    tile = lerp_c(rgb("BDEBD9"), rgb("3B4A6A"), night)
    for x in range(-1400, W + 1400, 80):
        for y in range(900, FLOOR - 360, 80):
            rrect(c, x + 4, y + 4, 72, 72, 8); c.set_source_rgb(*tile); c.fill()
    # Fenster
    wx, wy, ww, wh = 600, 330, 380, 360
    c.save(); rrect(c, wx, wy, ww, wh, 16); c.clip()
    if night > 0.5:
        night_sky(c, t, 14, 9)
        moon(c, wx + 280, wy + 90, 50)
    else:
        sky(c)
        c.new_path(); c.arc(wx + 280, wy + 100, 55, 0, 2 * math.pi); c.set_source_rgb(*YEL); c.fill()
        cloud(c, wx + 110 + 20 * math.sin(t * 0.5), wy + 220, 0.6)
    c.restore()
    rrect(c, wx, wy, ww, wh, 16); c.set_source_rgb(*OUT); c.set_line_width(10); c.stroke()
    # Fensterflügel (öffnen nach außen = schmaler)
    for sg, x0 in ((1, wx), (-1, wx + ww)):
        c.save(); c.translate(x0, wy); c.scale(1 - 0.85 * win_open, 1)
        c.rectangle(0 if sg > 0 else -ww / 2, 0, ww / 2, wh); c.set_source_rgb(*OUT); c.set_line_width(10); c.stroke()
        c.restore()
    line(c, [(wx - 20, wy + wh + 6), (wx + ww + 20, wy + wh + 6)], 18, WOOD2)
    # Hängeregal mit Tassen
    rrect(c, 60, 480, 360, 22, 6); fill_out(c, WOOD, 5)
    for k, col in enumerate((RED, YEL, rgb("4ECDC4"), PINK)):
        rrect(c, 90 + k * 82, 420, 56, 60, 10); fill_out(c, lerp_c(col, rgb("2B2F55"), night * 0.6), 5)
    # Arbeitsplatte
    rrect(c, -600, FLOOR - 380, W + 1200, 380, 0); fill_out(c, lerp_c(rgb("6FA8DC"), rgb("2A3A6A"), night), 9)
    rrect(c, -620, FLOOR - 400, W + 1240, 44, 10); fill_out(c, lerp_c(WOOD, WOOD2, night), 8)
    for k in range(-2, 6):
        rrect(c, -170 + k * 220, FLOOR - 330, 190, 300, 10); c.set_source_rgba(1, 1, 1, 0.18); c.fill()
        c.new_path(); c.arc(-80 + k * 220, FLOOR - 180, 10, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
    c.rectangle(-1400, FLOOR, W + 2800, 900); c.set_source_rgb(*lerp_c(rgb("C9905F"), rgb("3A2D3A"), night)); c.fill()
    line(c, [(-1400, FLOOR), (W + 1400, FLOOR)], 7)
    if night > 0.01:
        c.rectangle(-1400, -1400, W + 2800, H + 2800); c.set_source_rgba(0.05, 0.05, 0.2, 0.25 * night); c.fill()


def table(c, x, y, w=620):
    """y = Tischplatte oben."""
    rrect(c, x - w / 2, y, w, 40, 10); fill_out(c, WOOD, 7)
    for sg in (-1, 1):
        rrect(c, x + sg * (w / 2 - 60) - 18, y + 40, 36, 290, 8); fill_out(c, WOOD2, 6)


def station(c, t, off=0.0):
    sky(c, rgb("8ED6FF"), rgb("F3FBFF"))
    for k in range(4):
        cloud(c, (k * 420 - off * 0.2 + t * 20) % 1900 - 300, 180 + 80 * (k % 2), 0.9)
    # Bahnhofsdach
    c.rectangle(-1400, 560, W + 2800, 40); c.set_source_rgb(*rgb("6C5B7B")); c.fill()
    line(c, [(-1400, 600), (W + 1400, 600)], 6)
    for k in range(-6, 12):
        x = k * 300 - off % 300
        rrect(c, x - 14, 600, 28, 560, 6); fill_out(c, rgb("8E7DA0"), 5)
    # Schild
    rrect(c, 280 - off, 660, 520, 110, 16); fill_out(c, rgb("1F5FA8"), 6)
    text_out(c, "BAHNHOF", 540 - off, 738, 70, WHITE, sw=0)
    # Bahnsteig
    rrect(c, -1400, FLOOR - 120, W + 2800, 120, 0); fill_out(c, rgb("BFB7AA"), 7)
    line(c, [(-1400, FLOOR - 112), (W + 1400, FLOOR - 112)], 14, YEL)
    # Gleise
    c.rectangle(-1400, FLOOR, W + 2800, 3000); c.set_source_rgb(*rgb("8A7A6A")); c.fill()
    for k in range(-10, 30):
        x = k * 90 - off % 90
        rrect(c, x, FLOOR + 120, 60, 40, 4); fill_out(c, WOOD2, 3)
    for yy in (FLOOR + 110, FLOOR + 170):
        line(c, [(-1400, yy), (W + 1400, yy)], 12, rgb("5C6B82"))
    # Signal
    sx = 1100 - off
    line(c, [(sx, FLOOR - 120), (sx, FLOOR - 620)], 16)
    rrect(c, sx - 50, FLOOR - 760, 100, 170, 24); fill_out(c, rgb("2A2D3A"), 6)
    c.new_path(); c.arc(sx, FLOOR - 715, 28, 0, 2 * math.pi); c.set_source_rgb(*(RED if math.sin(t * 6) > 0 else rgb("5A1A1A"))); c.fill()
    c.new_path(); c.arc(sx, FLOOR - 635, 28, 0, 2 * math.pi); c.set_source_rgb(*rgb("1A4A2A")); c.fill()


def train(c, x, base, rot, t, s=1.0, smoke=1.0, wheels=0.0):
    """Lok + Wagen, Ursprung = Hinterkante unten (Drehpunkt)."""
    c.save(); c.translate(x, base); c.rotate(rot); c.scale(s, s)
    # Wagen
    rrect(c, -760, -330, 560, 280, 30); fill_out(c, rgb("2E86DE"), 8)
    for k in range(3):
        rrect(c, -720 + k * 170, -290, 130, 110, 16); fill_out(c, rgb("BFE8FF"), 6)
    line(c, [(-200, -100), (-140, -100)], 16)
    # Lok
    rrect(c, -150, -300, 520, 250, 30); fill_out(c, rgb("E84A4A"), 8)
    rrect(c, -150, -470, 230, 190, 20); fill_out(c, rgb("C0392B"), 8)
    rrect(c, -120, -440, 160, 110, 16); fill_out(c, rgb("FFE29A"), 6)
    rrect(c, 230, -420, 80, 130, 10); fill_out(c, rgb("2A2D3A"), 6)
    rrect(c, 210, -440, 120, 30, 8); fill_out(c, rgb("2A2D3A"), 5)
    c.new_path(); c.arc(370, -175, 50, 0, 2 * math.pi); fill_out(c, YEL, 6)
    c.new_path(); c.move_to(370, -60); c.line_to(470, -10); c.line_to(370, -10); c.close_path(); fill_out(c, rgb("2A2D3A"), 5)
    for wx in (-680, -300, -60, 120, 280):
        c.save(); c.translate(wx, -40); c.rotate(wheels)
        c.new_path(); c.arc(0, 0, 58, 0, 2 * math.pi); fill_out(c, rgb("2A2D3A"), 6)
        line(c, [(-40, 0), (40, 0)], 8, GREY); line(c, [(0, -40), (0, 40)], 8, GREY)
        c.restore()
    c.restore()
    if smoke > 0.01:
        for k in range(6):
            ph = (t * 0.7 + k / 6) % 1
            cx = x + (270 * math.cos(rot) - (-440) * math.sin(rot)) * s - 160 * ph
            cy = base + (270 * math.sin(rot) + (-440) * math.cos(rot)) * s - 380 * ph
            c.new_path(); c.arc(cx, cy, (40 + 90 * ph) * s, 0, 2 * math.pi); c.set_source_rgba(0.95, 0.95, 0.98, smoke * (1 - ph) * 0.8); c.fill()


def sports(c, t, off=0.0, crowd=1.0):
    sky(c, rgb("74C7FF"), rgb("E9F8FF"))
    cloud(c, 200 - off * 0.1, 260, 1.0); cloud(c, 850 - off * 0.1, 160, 0.8)
    # Tribüne
    for row in range(4):
        y = 820 + row * 110
        rrect(c, -1400, y, W + 2800, 110, 0); fill_out(c, lerp_c(rgb("8E9AAE"), rgb("6C7890"), row / 3), 4)
        if crowd > 0.01:
            r = random.Random(row)
            for k in range(-14, 30):
                x = k * 75 - off * 0.5 % 75 + r.uniform(-8, 8)
                jy = abs(math.sin(t * 8 + k + row)) * 18 * crowd
                col = [RED, YEL, rgb("4ECDC4"), TOM, PINK, ALI][(k + row) % 6]
                c.new_path(); c.arc(x, y - 10 - jy, 26, 0, 2 * math.pi); fill_out(c, col, 4)
    # Rasen + Laufbahn
    c.rectangle(-1400, FLOOR - 160, W + 4800, 3000); c.set_source_rgb(*TRACKC); c.fill()
    for k in range(4):
        line(c, [(-1400, FLOOR - 160 + k * 120), (W + 1400, FLOOR - 160 + k * 120)], 6, WHITE, 0.9)
    line(c, [(-1400, FLOOR - 160), (W + 1400, FLOOR - 160)], 6)


def finish_line(c, x, tape=0.0, t=0.0):
    for k in range(8):
        for j in range(2):
            c.rectangle(x - 30 + j * 30, FLOOR - 160 + k * 60, 30, 60)
            c.set_source_rgb(*(WHITE if (k + j) % 2 else OUT)); c.fill()
    for sg in (-1, 1):
        line(c, [(x + sg * 360, FLOOR + 300), (x + sg * 360, FLOOR - 380)], 14)
    if tape < 0.99:
        sag = 30 + 60 * tape
        c.new_path(); c.move_to(x - 360, FLOOR - 330); c.curve_to(x - 100, FLOOR - 330 + sag, x + 100, FLOOR - 330 + sag, x + 360, FLOOR - 330)
        c.set_source_rgb(*RED); c.set_line_width(14); c.stroke()
    else:
        for sg in (-1, 1):
            c.new_path(); c.move_to(x + sg * 360, FLOOR - 330); c.curve_to(x + sg * 300, FLOOR - 250, x + sg * 250, FLOOR - 150 + 10 * math.sin(t * 8), x + sg * 200, FLOOR - 100)
            c.set_source_rgb(*RED); c.set_line_width(14); c.stroke()
    rrect(c, x - 220, FLOOR - 470, 440, 90, 14); fill_out(c, WHITE, 6)
    text_out(c, "ZIEL", x, FLOOR - 402, 64, RED, sw=0)


def pistol(c, x, y, rot=0.0, s=1.0):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    rrect(c, -10, -20, 120, 36, 10); fill_out(c, rgb("2A2D3A"), 5)
    rrect(c, -10, -10, 40, 80, 10); fill_out(c, rgb("2A2D3A"), 5)
    c.restore()


def classroom(c, t):
    c.rectangle(-1400, -1400, W + 2800, H + 2800); c.set_source_rgb(*rgb("FFE7C7")); c.fill()
    rrect(c, 60, 360, 680, 400, 14); fill_out(c, rgb("2F5D50"), 12)
    rrect(c, 40, 760, 720, 26, 6); fill_out(c, WOOD, 6)
    text_out(c, "Pflanzen-Kunde", 400, 450, 54, WHITE, sw=0)
    for k, txt in enumerate(("Gießen: 1x pro Woche", "Licht: viel!", "Nicht pieksen ;)")):
        text_out(c, txt, 400, 540 + k * 70, 42, rgb("DDEEDD"), sw=0)
    # Fenster
    rrect(c, 820, 380, 300, 380, 14); fill_out(c, rgb("9FD7FF"), 10)
    line(c, [(970, 380), (970, 760)], 8, WOOD2); line(c, [(820, 570), (1120, 570)], 8, WOOD2)
    # Uhr
    c.new_path(); c.arc(-120, 480, 80, 0, 2 * math.pi); fill_out(c, WHITE, 8)
    line(c, [(-120, 480), (-120, 425)], 8); line(c, [(-120, 480), (-80, 500)], 10)
    c.rectangle(-1400, FLOOR, W + 2800, 900); c.set_source_rgb(*rgb("C79A6B")); c.fill()
    line(c, [(-1400, FLOOR), (W + 1400, FLOOR)], 7)


def cactus(c, x, base, s, t, mood=0.0, talk=0.0):
    c.save(); c.translate(x, base); c.scale(s, s)
    c.new_path(); c.move_to(-110, -130); c.line_to(110, -130); c.line_to(85, 0); c.line_to(-85, 0); c.close_path(); fill_out(c, rgb("D9683B"), 7)
    rrect(c, -125, -160, 250, 40, 10); fill_out(c, rgb("E58157"), 6)
    wob = 0.05 * math.sin(t * 12) * talk
    c.save(); c.translate(0, -160); c.rotate(wob)
    rrect(c, -75, -380, 150, 390, 75); fill_out(c, rgb("4CAF50"), 7)
    for sg in (-1, 1):
        c.save(); c.translate(sg * 75, -200)
        rrect(c, (0 if sg > 0 else -80), -20, 80, 50, 25); fill_out(c, rgb("4CAF50"), 6)
        rrect(c, (40 if sg > 0 else -80), -130 + 30 * math.sin(t * 9 + sg) * talk, 45, 140, 22); fill_out(c, rgb("4CAF50"), 6)
        c.restore()
    for k in range(10):
        yy = -340 + k * 34; xx = 40 if k % 2 else -40
        line(c, [(xx, yy), (xx + (14 if xx > 0 else -14), yy - 10)], 3)
    # Gesicht
    for ex in (-28, 28):
        c.new_path(); c.arc(ex, -270, 15, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
        line(c, [(ex - 22 * (1 if ex < 0 else -1), -310 + 12 * mood), (ex + 18 * (1 if ex < 0 else -1), -298)], 7)
    mo = 10 + 22 * abs(math.sin(t * 14)) * talk
    c.new_path(); c.save(); c.translate(0, -215); c.scale(30, mo); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore()
    c.set_source_rgb(*rgb("7A2222")); c.fill_preserve(); c.set_source_rgb(*OUT); c.set_line_width(5); c.stroke()
    # Blüte
    for k in range(5):
        a_ = k / 5 * 2 * math.pi
        c.new_path(); c.arc(math.cos(a_) * 24, -400 + math.sin(a_) * 24, 18, 0, 2 * math.pi); fill_out(c, PINK, 3)
    c.restore()
    c.restore()


def desk(c, x, base, w=380):
    rrect(c, x - w / 2, base - 260, w, 30, 8); fill_out(c, WOOD, 6)
    for sg in (-1, 1):
        line(c, [(x + sg * (w / 2 - 30), base - 230), (x + sg * (w / 2 - 30), base)], 14, GREY)


def big_clock(c, x, y, R, h, m, a=1.0, glow_a=0.0):
    if glow_a > 0.01:
        glow(c, x, y, R * 2.2, (1, 0.9, 0.5), glow_a)
    c.new_path(); c.arc(x, y, R, 0, 2 * math.pi); fill_out(c, rgb("FFF6DC"), 8)
    for k in range(12):
        an = k / 12 * 2 * math.pi
        line(c, [(x + math.sin(an) * R * 0.8, y - math.cos(an) * R * 0.8), (x + math.sin(an) * R * 0.93, y - math.cos(an) * R * 0.93)], 6 if k % 3 == 0 else 3)
    ha = (h % 12 + m / 60) / 12 * 2 * math.pi; ma = m / 60 * 2 * math.pi
    line(c, [(x, y), (x + math.sin(ha) * R * 0.5, y - math.cos(ha) * R * 0.5)], 12)
    line(c, [(x, y), (x + math.sin(ma) * R * 0.78, y - math.cos(ma) * R * 0.78)], 7, RED)
    c.new_path(); c.arc(x, y, 10, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()


def bell(c, x, y, s, rot=0.0, glow_a=0.0):
    """y = Aufhängung oben."""
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    if glow_a > 0.01:
        glow(c, 0, 140, 300, (1, 0.9, 0.5), glow_a)
    rrect(c, -30, -30, 60, 50, 14); fill_out(c, GOLD2, 6)
    c.new_path(); c.move_to(-60, 10); c.curve_to(-70, 120, -150, 200, -160, 250); c.line_to(160, 250); c.curve_to(150, 200, 70, 120, 60, 10)
    c.curve_to(30, -15, -30, -15, -60, 10); c.close_path(); fill_out(c, GOLD, 8)
    c.new_path(); c.move_to(-90, 160); c.line_to(90, 160); c.set_source_rgba(1, 1, 1, 0.5); c.set_line_width(10); c.stroke()
    c.new_path(); c.arc(0, 270, 34, 0, 2 * math.pi); fill_out(c, GOLD2, 6)
    c.restore()


def church_tower(c, x, base, t, s=1.0, bell_sw=0.0, bell_gone=0.0, h=12, m=0):
    tip = church(c, x, base, t, s, 0.0)
    # Glockenstube überzeichnen (eigene Glocke)
    c.save(); c.translate(x, base); c.scale(s, s)
    c.new_path(); c.move_to(-60, -700); c.line_to(-60, -790); c.arc(0, -790, 60, math.pi, 2 * math.pi); c.line_to(60, -700); c.close_path(); fill_out(c, rgb("2A2D3A"), 6)
    if bell_gone < 0.5:
        bell(c, 0, -820, 0.22, 0.35 * math.sin(t * 6) * bell_sw)
    c.restore()
    big_clock(c, x, base - 520 * s, 80 * s, h, m)
    return tip


def rathaus(c, x, base, s=1.0):
    c.save(); c.translate(x, base); c.scale(s, s)
    rrect(c, -420, -900, 840, 900, 0); fill_out(c, rgb("E9D8B4"), 9)
    c.new_path(); c.move_to(-460, -900); c.line_to(0, -1150); c.line_to(460, -900); c.close_path(); fill_out(c, rgb("B5655A"), 9)
    rrect(c, -160, -1060, 320, 90, 12); fill_out(c, WHITE, 6)
    text_out(c, "RATHAUS", 0, -995, 56, rgb("8E3A2A"), sw=0)
    for row in range(3):
        for col in range(4):
            rrect(c, -340 + col * 180, -820 + row * 230, 120, 160, 50); fill_out(c, rgb("9FD7FF"), 6)
    rrect(c, -90, -230, 180, 230, 80); fill_out(c, WOOD2, 7)
    c.restore()


def fountain(c, x, base, t, s=1.0, splash=0.0, kev=None):
    c.save(); c.translate(x, base); c.scale(s, s)
    for k in range(7):
        an = -math.pi / 2 + (k - 3) * 0.22
        pts = []
        for j in range(12):
            tt = j / 11
            pts.append((math.cos(an) * 400 * tt, -470 + math.sin(an) * 520 * tt + 600 * tt * tt))
        line(c, pts, 10, rgb("BFE8FF"), 0.7)
    rrect(c, -40, -470, 80, 230, 14); fill_out(c, rgb("B8B0A0"), 7)
    c.new_path(); c.save(); c.translate(0, -480); c.scale(140, 40); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); fill_out(c, rgb("C9C1B0"), 7)
    rrect(c, -360, -250, 720, 230, 30); fill_out(c, rgb("C9C1B0"), 8)
    rrect(c, -330, -240, 660, 70, 20); c.set_source_rgb(*rgb("6EC6FF")); c.fill()
    c.restore()


def fountain_front(c, x, base, s=1.0):
    """Vorderer Rand, damit eine Figur 'im' Wasser steht."""
    c.save(); c.translate(x, base); c.scale(s, s)
    rrect(c, -360, -170, 720, 150, 24); fill_out(c, rgb("C9C1B0"), 8)
    c.restore()


def splash_fx(c, t, t0, x, y, s=1.0):
    d = t - t0
    if d < 0 or d > 1.4:
        return
    q = d / 1.4; r = random.Random(3)
    for k in range(22):
        a_ = -math.pi / 2 + r.uniform(-1.2, 1.2); v = r.uniform(400, 900) * s
        px = x + math.cos(a_) * v * d; py = y + math.sin(a_) * v * d + 1400 * d * d * s
        c.new_path(); c.arc(px, py, r.uniform(10, 22) * s * (1 - q * 0.5), 0, 2 * math.pi); c.set_source_rgba(0.6, 0.85, 1, 1 - q); c.fill()


def lunchbox(c, x, y, s, rot=0.0, open_=0.0, dent=0.0):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    rrect(c, -120, -60, 240, 140, 24); fill_out(c, rgb("4ECDC4"), 7)
    c.save(); c.translate(-120, -60); c.rotate(-1.6 * open_)
    rrect(c, 0, -40, 240, 50, 20); fill_out(c, rgb("3BB2A9"), 7)
    c.restore()
    if open_ > 0.2:
        rrect(c, -90, -80, 180, 60, 18); fill_out(c, BREAD, 5)
        line(c, [(-80, -55), (80, -55)], 10, rgb("7BCB6A"))
    rrect(c, -40, -100 - 40 * open_ if False else -95, 80, 30, 12); c.set_source_rgb(*OUT); c.set_line_width(7); c.stroke()
    text_out(c, "BOB", 0, 40, 50, WHITE, sw=6)
    if dent > 0.01:
        c.new_path(); c.arc(80, -50, 30 * dent, 0, 2 * math.pi); c.set_source_rgba(0, 0, 0, 0.3); c.fill()
    c.restore()


def bulb(c, x, y, s, a=1.0):
    if s <= 0.01:
        return
    glow(c, x, y, 160 * s, (1, 0.95, 0.5), 0.7 * a)
    c.save(); c.translate(x, y); c.scale(s, s)
    c.new_path(); c.arc(0, 0, 60, 0, 2 * math.pi); fill_out(c, YEL, 6)
    rrect(c, -30, 50, 60, 40, 8); fill_out(c, GREY, 5)
    for k in range(8):
        a_ = k / 8 * 2 * math.pi
        line(c, [(math.cos(a_) * 85, math.sin(a_) * 85), (math.cos(a_) * 115, math.sin(a_) * 115)], 7, YEL)
    c.restore()


def site(c, t, off=0.0, offy=0.0):
    """Baustelle mit Gerüst + Kran. Kranspitze (Haken-Ausleger) bei y = -900."""
    sky(c, rgb("8ED6FF"), rgb("F3FBFF"))
    for k in range(4):
        cloud(c, (k * 470 + t * 25) % 2000 - 400, -600 + 300 * (k % 3), 1.1)
    town(c, t, off=off * 0.3)
    # Rohbau mit Gerüst
    bx = 260
    rrect(c, bx - 300, -300, 600, FLOOR + 300 - 40, 0); fill_out(c, rgb("BDBDBD"), 8)
    for row in range(7):
        y = FLOOR - 40 - row * 260
        line(c, [(bx - 360, y), (bx + 360, y)], 14, STEEL2)
        for k in range(5):
            line(c, [(bx - 360 + k * 180, y), (bx - 360 + k * 180, y - 260)], 10, STEEL2)
        # Leiter
        lx = bx - 270 + (row % 2) * 540
        line(c, [(lx - 40, y), (lx - 40, y - 260)], 9, WOOD); line(c, [(lx + 40, y), (lx + 40, y - 260)], 9, WOOD)
        for j in range(6):
            line(c, [(lx - 40, y - 20 - j * 42), (lx + 40, y - 20 - j * 42)], 7, WOOD)
    # Kran
    kx = 760
    for sg in (-1, 1):
        line(c, [(kx + sg * 50, FLOOR - 40), (kx + sg * 50, -900)], 14, STEEL)
    for k in range(int((FLOOR + 860) // 120)):
        y = FLOOR - 40 - k * 120
        line(c, [(kx - 50, y), (kx + 50, y - 120)], 8, STEEL2)
    rrect(c, kx - 90, -1000, 180, 120, 14); fill_out(c, STEEL, 7)
    rrect(c, kx - 60, -975, 80, 60, 8); fill_out(c, rgb("BFE8FF"), 5)
    line(c, [(kx - 600, -1010), (kx + 1100, -1010)], 22, STEEL)
    line(c, [(kx - 600, -1060), (kx + 1100, -1060)], 10, STEEL2)
    for k in range(17):
        x = kx - 600 + k * 100
        line(c, [(x, -1010), (x + 50, -1060)], 6, STEEL2)
    rrect(c, kx - 620, -1040, 160, 110, 10); fill_out(c, rgb("7A7A8A"), 6)
    text_out(c, "BAU", bx, -180, 80, rgb("F2B632"), sw=8)


def hook_pos(T, swing):
    """Kranhaken: Aufhängung bei (1500, -1010), Seillänge 1500."""
    a = swing
    return 1500 + math.sin(a) * 1500, -1010 + math.cos(a) * 1500


def hook(c, x, y, top=(1500, -1010)):
    line(c, [top, (x, y)], 6)
    c.new_path(); c.arc(x, y + 50, 40, 0, math.pi * 1.4); c.set_source_rgb(*OUT); c.set_line_width(14); c.stroke()
    rrect(c, x - 30, y - 20, 60, 40, 8); fill_out(c, STEEL, 5)


def plaza(c, t, off=0.0, cheer=0.0, dark=0.0):
    town(c, t, off=off)
    if cheer > 0.01:
        for k in range(10):
            cx = (k * 230 + t * 60 * (1 if k % 2 else -1)) % 2400 - 600
            c.new_path(); c.arc(cx, 300 + 80 * math.sin(t * 3 + k), 10, 0, 2 * math.pi)
        for k in range(60):
            r = random.Random(k)
            x = (r.uniform(-400, 1500) + t * 40) % 1900 - 400
            y = (r.uniform(-400, 1600) + t * r.uniform(150, 300)) % 1800 - 300
            c.save(); c.translate(x, y); c.rotate(t * 3 + k)
            c.rectangle(-10, -5, 20, 10); c.set_source_rgba(*[RED, YEL, rgb("4ECDC4"), PINK, TOM][k % 5], cheer); c.fill()
            c.restore()


def town(c, t, **kw):
    night = kw.get("night", 0.0)
    c.rectangle(-4000, -4000, 10000, 10000); c.set_source_rgb(*lerp_c(rgb("7FD0FF"), B35.NIGHT, night)); c.fill()
    B35.town(c, t, **kw)
    g = lerp_c(B35.GRASS, rgb("1E3A2A"), night * 0.6)
    for x0, x1 in ((-4000, -900), (W + 900, 6000)):
        c.rectangle(x0, FLOOR - 40, x1 - x0, 3000); c.set_source_rgb(*g); c.fill()
    line(c, [(-4000, FLOOR - 40), (6000, FLOOR - 40)], 6)


def calendar(c, t, name, k):
    day_card(c, t, name, 0, k)


# ------------------------------------------------------------------ Bild-Helfer
CAPTIONS_RAW = [
    "Jeden Morgen eine *Superkraft* – aber nur bis *12 Uhr!*",
    "*7 Uhr:* Auf dem Toast leuchtet ein *Blitz!*",
    "Bob hebt den *Küchentisch* – mit *Papa* drauf!",
    "*Montag:* Bob schiebt einen *Zug* zurück!",
    "*Dienstag:* im *Ziel* vor dem *Startschuss!*",
    "*Mittwoch:* Der *Kaktus* meckert!",
    "*12 Uhr* – die Kraft ist *weg* …",
    "Kevin klaut den *Toaster!*",
    "Kevin wird so *groß* wie das *Rathaus!*",
    "Er klaut die *Glocke* – nie wieder *12 Uhr!*",
    "Keine Kraft – nur eine *Brotdose* und ein *Plan.*",
    "Ganz nach oben – auf den *Kran!*",
    "Bob *schwingt* – *Brotdose* gegen die *Glocke!*",
    "*DONNNG!* Kevin *schrumpft!*",
    "Bob *teilt* sein *Pausenbrot.*",
    "In der Nacht *klappert* es …",
    "Der *Toaster* fliegt *davon!*",
    "",
]
CAPTIONS = [(ST[i], ST[i + 1], txt) for i, txt in enumerate(CAPTIONS_RAW) if txt]
IMPACTS = []
LAB = []
SCR = []
POST = []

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
    a_size = fit(a_txt, a_size); b_size = fit(b_txt, b_size, 900) if b_txt else 0
    if u > t_switch and b_txt:
        LAB.append(lambda c: WT(c, b_txt, 540, 1730, b_size * eback(prog(u, t_switch, t_switch + 0.25)), b_col, t, sw=16))
    elif u <= t_switch and a_txt:
        LAB.append(lambda c: text_out(c, a_txt, 540, 1730, a_size * pop_in(u, 0.0), WHITE, sw=14))


def screen_clock(u, t0, h0, m0, h1, m1, t1, x=880, y=1500, R=95):
    """Mini-Uhr im Bild unten rechts, Zeit läuft von (h0,m0) nach (h1,m1)."""
    q = eio(prog(u, t0, t1))
    tot = lerp(h0 * 60 + m0, h1 * 60 + m1, q)
    SCR.append(lambda c: big_clock(c, x, y, R * pop_in(u, max(0, t0 - 0.3), 0.2), int(tot // 60), tot % 60))


# ------------------------------------------------------------------ Szenen
def S0(t, u, d):
    """Hook: Bob fliegt mit Cape + Blitzen über die Stadt, Uhr springt auf 12 – PFFT, er fällt."""
    w, ui = [], []
    noon = F(0, 0.72)
    fall = prog(u, noon, d)
    w.append(lambda c: (sky(c), [cloud(c, (k * 380 - t * 500) % 1800 - 300, 200 + (k % 3) * 260, 1.0) for k in range(6)],
                        town(c, t, off=t * 300)))
    bx = 540 + 60 * math.sin(t * 2)
    by = 950 + 30 * math.sin(t * 3) + 1100 * ei(fall)
    p = bob(x=bx, y=by, s=0.7, t=t, rot=-0.9 + 0.9 * fall + (2.5 * fall if fall > 0 else 0), mouth="grin" if u < noon else "o",
            es=1.0 + 0.6 * (u > noon), brow_up=40 * (u > noon), arm_l=-3.0 if u < noon else -2.6 + 0.4 * math.sin(t * 20),
            arm_r=0.4 if u < noon else 2.6 - 0.4 * math.sin(t * 20), look=(1, -0.3))
    if u < noon:
        w.append(lambda c: power_glow(c, p, t, 1.0))
        w.append(lambda c: [line(c, [(bx - 380 - k * 60, by - 300 + k * 70), (bx - 600 - k * 60, by - 300 + k * 70)], 9, WHITE, 0.7) for k in range(4)])
    w.append(lambda c: cape(c, p, t, RED))
    w.append(D(p))
    screen_clock(u, 0.2, 11, 58, 12, 0, noon)
    if u > noon:
        SCR.append(lambda c: WT(c, "PFFT!", 540, 760, 180 * pop_in(u, noon, 0.12), GREY, t, sw=20))
        IMPACTS.append((FA(0, 0.72), 0.5))
    else:
        SCR.append(lambda c: WT(c, "SUPER-BOB!", 540, 760, 140 * pop_in(u, 0.1, 0.15), YEL, t, sw=18))
    label(u, t, F(0, 0.45), "WAS WÄRE, WENN…", "…NUR BIS ZUM MITTAGESSEN?!", YEL, b_size=86)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[0] + noon, 0.15)],
                cam=dict(z=lerp(0.85, 0.75, prog(u, 0, d)), fx=540, fy=lerp(1000, 1250, eio(fall)),
                         rot=0.03 * math.sin(t * 25) * (noon < u < noon + 0.5)))


def S1(t, u, d):
    """Küche 7 Uhr: Toaster springt, Toast mit goldenem Blitz schwebt hoch."""
    w, ui = [], []
    popt = F(1, 0.32); shine = F(1, 0.6)
    w.append(lambda c: kitchen(c, t))
    sh = prog(u, 0, popt) * (u < popt)
    tq = prog(u, popt, popt + 0.6)
    ty = FLOOR - 400 - 320 + 10 - lerp(0, 380, eo(tq)) + (0 if tq < 1 else 15 * math.sin(t * 3))
    gl = prog(u, shine - 0.4, shine)
    w.append(lambda c: toast(c, 620, ty, 0.3 * (1 - tq) + 0.05 * math.sin(t * 2), 1.1, t, glow_a=gl, sym=u > shine - 0.4))
    w.append(lambda c: toaster(c, 620, FLOOR - 400, 0.9, t, glow_a=0.3 + 0.5 * sh, shake=sh, lever=1 - tq))
    p = bob(x=230, y=FLOOR + 140, s=0.6, t=t, mouth="o" if u > popt else "line", es=1.0 + 0.5 * (u > shine), brow_up=40 * (u > shine),
            look=(1, -0.6), blink=0.4 if u < popt else 1.0, arm_l=-2.5 if u > shine else -0.3, arm_r=2.5 if u > shine else 0.3)
    w.append(D(p))
    screen_clock(u, 0.1, 6, 59, 7, 0, popt)
    if u > popt:
        SCR.append(lambda c: WT(c, "PLOPP!", 540, 760, 160 * pop_in(u, popt, 0.12), WHITE, t, sw=18))
        IMPACTS.append((FA(1, 0.32), 0.3))
    if u > shine:
        ui.append(lambda c: [sparkle(c, 620 + math.cos(t * 2 + k) * 220, ty + math.sin(t * 2 + k) * 220, 22, 0.8) for k in range(6)])
    label(u, t, shine, "7 UHR MORGENS…", "EIN GOLDENER BLITZ!", GOLD)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[1] + shine, 0.2, (1, 0.9, 0.5))],
                cam=dict(z=lerp(0.8, 0.95, eio(prog(u, 0, d))), fx=lerp(520, 500, prog(u, 0, d)), fy=lerp(1000, 950, eio(prog(u, 0, d)))))


def S2(t, u, d):
    """Bob beißt ab und stemmt den Küchentisch – mit Papa obendrauf."""
    w, ui = [], []
    bite = F(2, 0.12); lift = F(2, 0.4)
    w.append(lambda c: kitchen(c, t))
    lq = eback(prog(u, lift, lift + 0.6))
    ty = FLOOR - 330 - 520 * lq
    tx = 600
    wob = 0.04 * math.sin(t * 7) * (u > lift)
    pa = bob(x=tx + 40, y=ty, s=0.48, body=DADC, t=t, sit=0.0, mouth="o" if u > lift else "smile", es=1.0 + 0.6 * (u > lift),
             brow_up=40 * (u > lift), arm_l=-2.4 if u > lift else -0.3, arm_r=2.4 if u > lift else 0.3, rot=wob,
             look=(0, 1) if u > lift else (-1, 0))

    def tbl(c):
        c.save(); c.translate(tx, ty); c.rotate(wob); c.translate(-tx, -ty)
        table(c, tx, ty)
        rrect(c, tx - 230, ty - 70, 90, 70, 10); fill_out(c, WHITE, 5)
        c.restore()
    w.append(tbl)
    w.append(PA(pa))
    p = bob(x=tx - 40, y=FLOOR + 60, s=0.5, t=t, mouth="grin" if u > lift else ("o" if u > bite else "smile"),
            es=1.1, arm_l=-2.9 if u > lift else -0.4, arm_r=2.9 if u > lift else 2.3, look=(0, -1) if u > lift else (0.5, -0.3),
            happy=u > lift + 1.0)
    if u > bite:
        w.append(lambda c: power_glow(c, p, t, prog(u, bite, bite + 0.4)))
    w.append(D(p))
    if u < lift:
        hx, hy = hand(p, 1)
        w.append(lambda c: toast(c, hx + 10, hy - 50, 0.2, 0.5, t, glow_a=0.6, bite=prog(u, bite - 0.05, bite + 0.05)))
    if u > bite:
        SCR.append(lambda c: WT(c, "HAPS!", 540, 1560, 130 * pop_in(u, bite, 0.12), BREAD, t, sw=16)) if u < lift else None
    if u > lift:
        IMPACTS.append((FA(2, 0.4), 0.6))
        ui.append(lambda c: say(c, 860, 420, ["WOAAH!"], pop_in(u, lift + 0.4, 0.2), (-0.6, 1), size=60))
    label(u, t, lift, "EIN BISSEN…", "SUPERSTARK!", YEL)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.9, 0.72, eio(prog(u, lift - 0.3, lift + 0.6))), fx=560, fy=lerp(1050, 760, eio(prog(u, lift - 0.3, lift + 0.6))),
                                        rot=0.02 * math.sin(t * 30) * (lift < u < lift + 0.4)))


def S3(t, u, d):
    """Montag – Bahnhof: entgleiste Lok, Bob schiebt sie zurück aufs Gleis."""
    w, ui = [], []
    push = F(3, 0.45); done = F(3, 0.8)
    w.append(lambda c: station(c, t))
    rot = lerp(-0.22, 0.0, eio(prog(u, push, done)))
    xoff = lerp(0, 120, eio(prog(u, push, done)))
    w.append(lambda c: train(c, 330 + xoff, FLOOR + 110, rot, t, 0.75, smoke=1.0, wheels=xoff * 0.02))
    bx = 120 + xoff * 0.8 if u > push else lerp(-200, 110, eo(prog(u, 0, push)))
    p = bob(x=bx, y=FLOOR + 40, s=0.48, t=t, mouth="grin" if u > done else "line", es=1.0, brow=-1 if push < u < done else None,
            arm_l=1.4 if u > push and u < done else -0.4, arm_r=1.6 if u > push and u < done else 0.4, look=(1, 0), rot=0.25 * (push < u < done))
    if u < push:
        walk(p, t, 16, 0.5)
    if u > done:
        p.update(arm_l=-2.6, arm_r=2.6, happy=True, rot=0)
    w.append(lambda c: power_glow(c, p, t, 0.8))
    w.append(D(p))
    # Passagiere am Bahnsteig
    for k, fn in enumerate((lena, tom)):
        q = fn(x=880 + k * 150, y=FLOOR - 110, s=0.32, t=t, mouth="o" if u < done else "grin", happy=u > done,
               arm_l=-2.5 if u > done else -0.3, arm_r=2.5 if u > done else 0.3, mirror=True)
        w.append(D(q))
    ui.append(lambda c: calendar(c, t, "MONTAG", pop_in(u, 0.0, 0.25)) if u < push else None)
    if push < u < done:
        SCR.append(lambda c: WT(c, "UUUUH…", 540, 760, 140 * pop_in(u, push, 0.15), WHITE, t, sw=16))
    if u > done:
        SCR.append(lambda c: WT(c, "KLACK!", 540, 760, 170 * pop_in(u, done, 0.12), YEL, t, sw=18))
        IMPACTS.append((FA(3, 0.8), 0.6))
    label(u, t, push, "MONTAG…", "BOB SCHIEBT DEN ZUG!", YEL)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.62, 0.72, eio(prog(u, 0, d))), fx=lerp(420, 480, prog(u, 0, d)), fy=lerp(1050, 1150, prog(u, 0, d)),
                                        rot=0.02 * math.sin(t * 30) * (push < u < done)))


def S4(t, u, d):
    """Dienstag – Sportplatz: Bob steht schon im Ziel, bevor der Startschuss fällt."""
    w, ui = [], []
    zoom = F(4, 0.25); bang = F(4, 0.75)
    off = 1800 * eio(prog(u, zoom, zoom + 0.35))
    w.append(lambda c: sports(c, t, off=0))
    w.append(lambda c: finish_line(c, 2200, 1.0 if u > zoom + 0.3 else 0.0, t))
    # Starter mit Pistole
    sp = bob(x=520, y=FLOOR + 140, s=0.45, body=rgb("8E9AAE"), t=t, mouth="line", arm_r=2.9, arm_l=-0.2, look=(1, -0.5), mirror=False)
    w.append(D(sp))
    hx, hy = hand(sp, 1)
    w.append(lambda c: pistol(c, hx - 10, hy - 30, -1.4, 0.9))
    if u > bang:
        ui.append(lambda c: puff(c, t, ST[4] + bang, hx + 10, hy - 120, 8, WHITE, 0.8, 120))
    # Läufer an der Startlinie
    for k, fn in enumerate((kevin, ali, mia)):
        q = fn(x=260 - k * 130, y=FLOOR + 20 + k * 110, s=0.38, t=t, mouth="o" if u > zoom else "line", look=(1, 0),
               rot=0.35, arm_l=0.8, arm_r=-0.6, sit=0.3, es=1.0 + 0.5 * (u > zoom))
        w.append(D(q))
    # Bob
    if u < zoom:
        p = bob(x=380, y=FLOOR + 80, s=0.42, t=t, rot=0.35, sit=0.3, arm_l=0.8, arm_r=-0.6, mouth="grin", look=(1, 0))
        w.append(lambda c: power_glow(c, p, t, 0.7))
        w.append(D(p))
    else:
        q = prog(u, zoom, zoom + 0.35)
        bx = lerp(380, 2200, eio(q))
        p = bob(x=bx, y=FLOOR + 80, s=0.42, t=t, mouth="grin", look=(-1, -0.2) if q >= 1 else (1, 0), arm_l=-2.6 if q >= 1 else -1.2,
                arm_r=2.6 if q >= 1 else 1.2, happy=q >= 1, rot=0.3 * (q < 1))
        if q < 1:
            w.append(lambda c: [line(c, [(bx - 100 - k * 300, FLOOR - 200 + k * 50), (bx - 900 - k * 300, FLOOR - 200 + k * 50)], 20, YEL, 0.7) for k in range(4)])
        w.append(lambda c: power_glow(c, p, t, 0.7))
        w.append(D(p))
    ui.append(lambda c: calendar(c, t, "DIENSTAG", pop_in(u, 0.0, 0.25)) if u < zoom else None)
    if zoom < u < bang:
        SCR.append(lambda c: WT(c, "ZOOOM!", 540, 760, 170 * pop_in(u, zoom, 0.12), YEL, t, sw=18))
        IMPACTS.append((FA(4, 0.25), 0.4))
    if u > bang:
        SCR.append(lambda c: WT(c, "PENG! …zu spät!", 540, 760, 120 * pop_in(u, bang, 0.12), WHITE, t, sw=16))
    label(u, t, bang, "DIENSTAG…", "SCHNELLER ALS DER SCHUSS!", YEL, b_size=96)
    # Kamera: Start → Ziel (Bob) → zurück zum Starter beim Schuss
    if u < zoom:
        fx = 420
    elif u < bang - 0.4:
        fx = lerp(420, 2100, eio(prog(u, zoom, zoom + 0.4)))
    else:
        fx = lerp(2100, 1300, eio(prog(u, bang - 0.4, bang)))
    z = 0.8 if u < bang - 0.4 else lerp(0.8, 0.42, eio(prog(u, bang - 0.4, bang)))
    return dict(world=w, ui=ui, post=[lambda c: speed_lines(c, t, 0.4) if zoom < u < zoom + 0.6 else None],
                cam=dict(z=z, fx=fx, fy=lerp(1150, 1050, prog(u, 0, d))))


def S5(t, u, d):
    """Mittwoch – Klassenzimmer: Bob hört den Kaktus meckern."""
    w, ui = [], []
    talk = F(5, 0.45)
    w.append(lambda c: classroom(c, t))
    w.append(lambda c: desk(c, 760, FLOOR + 30, 460))
    tk = 1.0 if u > talk else 0.0
    w.append(lambda c: cactus(c, 780, FLOOR - 200, 0.7, t, mood=1.0, talk=tk))
    p = bob(x=330, y=FLOOR + 90, s=0.55, t=t, mouth="o" if u > talk else "smile", es=1.0 + 0.4 * (u > talk), look=(1, -0.3),
            arm_l=-0.4, arm_r=1.2 if u > talk + 1.5 else 0.3, happy=False)
    w.append(lambda c: power_glow(c, p, t, 0.6))
    w.append(D(p))
    # Mitschüler hinten
    for k, fn in enumerate((lena, mia)):
        w.append(D(fn(x=-80 + k * 180, y=FLOOR + 220, s=0.42, t=t, mouth="smile", look=(1, -0.5))))
    if u > talk:
        lines_ = [["Nicht anfassen!"], ["Zu wenig Wasser!"], ["Und das Licht?!", "UNVERSCHÄMT!"]]
        k = min(2, int((u - talk) / 0.9))
        ui.append(lambda c: say(c, 700, 780, lines_[k], pop_in(u, talk + k * 0.9, 0.18), (0.3, 1), size=56, col=rgb("E8FFE8")))
        SCR.append(lambda c: WT(c, "MECKER!", 540, 1560, 120 * pop_in(u, talk, 0.15), rgb("4CAF50"), t, sw=16))
    ui.append(lambda c: calendar(c, t, "MITTWOCH", pop_in(u, 0.0, 0.25)) if u < talk else None)
    label(u, t, talk, "MITTWOCH…", "BOB VERSTEHT PFLANZEN!", rgb("7BE07B"), b_size=96)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.8, 0.95, eio(prog(u, 0, d))), fx=lerp(520, 640, eio(prog(u, 0, d))), fy=lerp(1100, 1060, prog(u, 0, d))))


def S6(t, u, d):
    """Punkt zwölf: Kirchturm läutet, Bobs Leuchten erlischt."""
    w, ui = [], []
    ring = F(6, 0.3); gone = F(6, 0.72)
    m = lerp(58, 60, prog(u, 0, ring))
    w.append(lambda c: town(c, t))
    hh = 12 if m >= 60 else 11
    w.append(lambda c: church_tower(c, 760, FLOOR - 40, t, 0.95, bell_sw=1.0 if u > ring else 0.0, h=hh, m=m % 60))
    if u > ring:
        for k in range(3):
            ph = ((u - ring) * 0.9 + k / 3) % 1
            ui.append(lambda c, ph=ph: (c.new_path(), c.arc(760, FLOOR - 40 - 770 * 0.95, 80 + 400 * ph, 0, 2 * math.pi),
                                        c.set_source_rgba(1, 0.9, 0.4, 0.6 * (1 - ph)), c.set_line_width(10), c.stroke()))
    sad = u > gone
    p = bob(x=280, y=FLOOR + 100, s=0.55, t=t, mouth="frown" if sad else "o", es=0.9 if sad else 1.3, look=(0.8, -0.8) if not sad else (0, 0.8),
            arm_l=-0.3, arm_r=0.3, tears=0.5 * prog(u, gone, gone + 1.0), tt=t, sy=1 - 0.04 * prog(u, gone, gone + 0.5))
    w.append(lambda c: power_glow(c, p, t, 1 - prog(u, ring, gone)))
    w.append(D(p))
    if u > ring:
        SCR.append(lambda c: WT(c, "DONG! DONG!", 540, 700, 140 * pop_in(u, ring, 0.15), GOLD, t, sw=18))
    if sad:
        ui.append(lambda c: [puff(c, t, ST[6] + gone, 280, FLOOR - 250, 6, rgb("FFE29A"), 0.8, 140)])
    label(u, t, gone, "PUNKT ZWÖLF…", "DIE KRAFT IST WEG.", rgb("C8CCD8"))
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.05, 0.05, 0.12), 0.45 * prog(u, gone, d))],
                cam=dict(z=lerp(0.62, 0.9, eio(prog(u, ring, d))), fx=lerp(620, 380, eio(prog(u, ring, d))), fy=lerp(950, 1120, eio(prog(u, ring, d)))))


def S7(t, u, d):
    """Nacht: Kevin klettert durchs Küchenfenster und klaut den Toaster."""
    w, ui = [], []
    grab = F(7, 0.6)
    w.append(lambda c: kitchen(c, t, night=1.0, win_open=prog(u, 0.0, 0.5)))
    # Taschenlampen-Kegel
    w.append(lambda c: toaster(c, 460, FLOOR - 400, 0.9, t, glow_a=0.15) if u < grab else None)
    q = prog(u, grab, grab + 1.4)
    kx = lerp(790, 520, eo(prog(u, 0.2, grab - 0.2))) if u < grab else lerp(520, 1000, eio(q))
    ky = lerp(700, FLOOR - 400, eo(prog(u, 0.2, grab - 0.2))) if u < grab else lerp(FLOOR - 400, 820, eio(q))
    kp = kevin(x=kx, y=ky, s=0.45, t=t, mouth="grin", brow=-1, look=(-1, 0.5), mirror=True, arm_l=-1.8, arm_r=0.6)
    if u > grab:
        kp.update(arm_l=-2.6, look=(1, 0), mirror=False)
    w.append(D(kp))
    if u > grab:
        hx, hy = hand(kp, -1)
        w.append(lambda c: toaster(c, hx, hy + 80, 0.4, t))
    # Lichtkegel der Taschenlampe
    w.append(lambda c: (c.new_path(), c.move_to(kx - 40, ky - 200), c.line_to(kx - 500, FLOOR), c.line_to(kx + 50, FLOOR), c.close_path(),
                        c.set_source_rgba(1, 0.95, 0.6, 0.12), c.fill()))
    ui.append(lambda c: say(c, 720, 640, ["*hihi*"], pop_in(u, 0.6, 0.2) * 0.8, (-0.4, 1), size=50, col=rgb("E8FFE8")))
    if u > grab:
        SCR.append(lambda c: WT(c, "SCHNAPP!", 540, 760, 150 * pop_in(u, grab, 0.12), KEV, t, sw=18))
        IMPACTS.append((FA(7, 0.6), 0.3))
    label(u, t, grab, "IN DER NACHT…", "KEVIN KLAUT DEN TOASTER!", KEV, b_size=92)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.02, 0.02, 0.1), 0.55)],
                cam=dict(z=lerp(0.9, 1.0, eio(prog(u, 0, d))), fx=lerp(640, 600, prog(u, 0, d)), fy=lerp(1000, 1050, prog(u, 0, d))))


def S8(t, u, d):
    """Donnerstag – Kevin beißt in den Riesen-Toast und wächst so hoch wie das Rathaus."""
    w, ui = [], []
    bite = F(8, 0.25); grow = F(8, 0.5)
    gq = eback(prog(u, grow, grow + 1.0))
    s = lerp(0.45, 1.9, gq)
    w.append(lambda c: town(c, t))
    w.append(lambda c: rathaus(c, 1150, FLOOR - 40, 1.0))
    kp = kevin(x=420, y=FLOOR + 40, s=s, t=t, mouth="grin" if u > grow else ("o" if u > bite else "smile"), brow=-1, look=(0.5, -0.3),
               arm_l=-2.6 if u > grow + 0.8 else -0.3, arm_r=2.3 if u < grow else 2.8)
    if u > bite:
        w.append(lambda c: power_glow(c, kp, t, prog(u, bite, grow)))
    w.append(D(kp))
    if u < grow:
        hx, hy = hand(kp, 1)
        w.append(lambda c: toast(c, hx + 20, hy - 60, 0.2, 0.7, t, glow_a=0.7, bite=prog(u, bite - 0.05, bite + 0.05)))
    for k, fn in enumerate((lena, tom, mia)):
        q = fn(x=760 + k * 150, y=FLOOR + 60 + (k % 2) * 40, s=0.3, t=t, mouth="o", es=1.4 * (u > grow) + 1.0 * (u <= grow), arm_l=-2.6 if u > grow else -0.3,
               arm_r=2.6 if u > grow else 0.3, look=(-1, -1), mirror=True)
        w.append(D(q))
    ui.append(lambda c: calendar(c, t, "DONNERSTAG", pop_in(u, 0.0, 0.25)) if u < bite else None)
    if u > grow:
        SCR.append(lambda c: WT(c, "WUMMS!", 540, 680, 180 * pop_in(u, grow, 0.12), KEV, t, sw=20))
        IMPACTS.append((FA(8, 0.5), 1.0))
    elif u > bite:
        SCR.append(lambda c: WT(c, "MAMPF!", 540, 680, 130 * pop_in(u, bite, 0.12), BREAD, t, sw=16))
    label(u, t, grow, "DONNERSTAG…", "RIESEN-KEVIN!", KEV)
    cq = eio(prog(u, grow, grow + 1.0))
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.85, 0.42, cq), fx=lerp(520, 700, cq), fy=lerp(1100, 450, cq),
                                        rot=0.025 * math.sin(t * 30) * (grow < u < grow + 0.6)))


def S9(t, u, d):
    """Riesen-Kevin stampft, reißt die Glocke aus dem Kirchturm."""
    w, ui = [], []
    rip = F(9, 0.55)
    w.append(lambda c: town(c, t, off=prog(u, 0, d) * 300))
    w.append(lambda c: church_tower(c, 1250, FLOOR - 40, t, 1.0, bell_gone=1.0 if u > rip else 0.0, h=11, m=30))
    step = abs(math.sin(t * 4))
    kx = lerp(-100, 720, eo(prog(u, 0, rip)))
    kp = kevin(x=kx, y=FLOOR + 40 - 30 * step * (u < rip), s=1.9, t=t, mouth="grin", brow=-1, look=(1, -0.2),
               arm_r=lerp(0.4, 2.0, prog(u, rip - 0.6, rip)) if u < rip else 2.9, arm_l=-0.6)
    if u < rip:
        walk(kp, t, 4, 0.35)
        kp["arm_r"] = lerp(0.4, 2.0, prog(u, rip - 0.6, rip))
    w.append(D(kp))
    if u > rip:
        hx, hy = hand(kp, 1)
        w.append(lambda c: bell(c, hx, hy - 40, 0.9, 0.3 * math.sin(t * 6), glow_a=0.4))
        SCR.append(lambda c: say(c, 600, 680, ["NIE WIEDER", "ZWÖLF UHR!"], pop_in(u, rip + 0.3, 0.2), (-0.3, 1), size=72, col=rgb("E8FFE8")))
        SCR.append(lambda c: WT(c, "RATSCH!", 540, 1560, 170 * pop_in(u, rip, 0.12), RED, t, sw=20))
        IMPACTS.append((FA(9, 0.55), 0.9))
    else:
        for k in range(3):
            IMPACTS.append((ST[9] + 0.4 + k * 0.78, 0.35))
        SCR.append(lambda c: WT(c, "STAMPF! STAMPF!", 540, 1560, 120 * pop_in(u, 0.2, 0.15), WHITE, t, sw=16))
    label(u, t, rip, "KEVIN STAMPFT…", "DIE GLOCKE IST WEG!", RED)
    return dict(world=w, ui=ui, cam=dict(z=0.42, fx=lerp(500, 820, eio(prog(u, 0, d))), fy=520,
                                        rot=0.02 * math.sin(t * 30) * (rip < u < rip + 0.5)))


def S10(t, u, d):
    """Bob ohne Kraft – Brotdose, Glühbirnen-Plan."""
    w, ui = [], []
    plan = F(10, 0.6)
    w.append(lambda c: town(c, t))
    # Riesen-Kevin-Beine im Hintergrund
    w.append(lambda c: [rrect(c, x, -200, 120, FLOOR - 40 + 200, 40) or fill_out(c, KEV, 8) for x in (880, 1060)])
    p = bob(x=430, y=FLOOR + 100, s=0.6, t=t, mouth="line" if u < plan else "grin", brow=-1, look=(0.6, -0.2) if u < plan else (0, -0.5),
            arm_l=-0.4, arm_r=1.4 if u < plan else 2.6)
    w.append(D(p))
    hx, hy = hand(p, 1)
    w.append(lambda c: lunchbox(c, hx + 20, hy - (20 if u < plan else 80), 0.65, -0.2 if u < plan else 0.1))
    if u > plan:
        hx2, hy2 = head_pos(p)
        ui.append(lambda c: bulb(c, hx2 + 40, hy2 - 230, eback(prog(u, plan, plan + 0.3)) * 0.9))
        SCR.append(lambda c: WT(c, "PLING!", 540, 700, 140 * pop_in(u, plan, 0.12), YEL, t, sw=18))
    ui.append(lambda c: text_out(c, "KRAFT: 0 %", 300, 880, 60 * pop_in(u, 0.3, 0.2), RED, sw=10))
    label(u, t, plan, "KEINE SUPERKRAFT…", "ABER EIN PLAN!", YEL)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.85, 1.0, eio(prog(u, 0, d))), fx=lerp(560, 480, prog(u, 0, d)), fy=lerp(1050, 1000, prog(u, 0, d))))


def S11(t, u, d):
    """Baustelle: Bob klettert Leiter für Leiter hoch bis auf den Kran."""
    w, ui = [], []
    top = F(11, 0.8)
    q = prog(u, 0.2, top)
    # Kletterpfad: Gerüst-Leitern (abwechselnd links/rechts), dann Kran-Mast
    lv = q * 9
    row = int(min(lv, 8.999))
    fr = lv - row
    if row < 7:
        y = FLOOR - 40 - row * 260 - fr * 260
        x = 260 - 270 + (row % 2) * 540
    else:
        y = FLOOR - 40 - 7 * 260 - (row - 7 + fr) * 0.5 * (FLOOR - 40 - 7 * 260 + 880)
        x = lerp(530, 760, prog(lv, 7, 7.3))
    climbing = u < top
    p = bob(x=x, y=y + 120 * 0.4, s=0.4, t=t, mouth="line" if climbing else "grin", brow=-1 if climbing else None, look=(0, -1) if climbing else (1, 0),
            arm_l=-2.8 + 0.5 * math.sin(t * 14) * climbing, arm_r=2.8 - 0.5 * math.sin(t * 14) * climbing,
            leg_l=0.5 * math.sin(t * 14) * climbing, leg_r=-0.5 * math.sin(t * 14) * climbing)
    if not climbing:
        p.update(x=760, y=-1010, arm_l=-0.4, arm_r=2.6, leg_l=0, leg_r=0)
    w.append(lambda c: site(c, t))
    w.append(D(p))
    if not climbing:
        hx, hy = hand(p, 1)
        w.append(lambda c: lunchbox(c, hx + 10, hy - 40, 0.4))
        SCR.append(lambda c: WT(c, "GANZ OBEN!", 540, 1560, 140 * pop_in(u, top, 0.15), YEL, t, sw=18))
    label(u, t, F(11, 0.5), "BOB KLETTERT…", "HOCH AUF DEN KRAN!", rgb("F2B632"))
    fy = lerp(1100, -900, eio(q)) if climbing else -900
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.75, 0.6, eio(q)), fx=lerp(320, 640, eio(q)), fy=fy))


def S12(t, u, d):
    """Bob springt, schwingt am Kranhaken – knallt die Brotdose gegen die Glocke in Kevins Hand."""
    w, ui = [], []
    jump = F(12, 0.18); hit = F(12, 0.78)
    q = prog(u, jump, hit)
    sw = lerp(-1.2, 0.55, eio(q)) if u > jump else -1.2
    hx_, hy_ = hook_pos(t, sw)
    w.append(lambda c: site(c, t))
    # Riesen-Kevin rechts mit Glocke
    kp = kevin(x=1960, y=FLOOR + 40, s=1.9, t=t, mouth="grin" if u < hit else "o", brow=-1 if u < hit else None, es=1.0 + 0.6 * (u > hit),
               look=(-1, -0.2), mirror=True, arm_l=-2.7, arm_r=0.5)
    w.append(D(kp))
    bx_, by_ = hand(kp, -1)
    w.append(lambda c: bell(c, bx_, by_ - 60, 0.9, 0.2 * math.sin(t * 4) + (0.4 * math.sin(t * 30) * (u > hit)), glow_a=0.5 * (u > hit)))
    w.append(lambda c: hook(c, hx_, hy_))
    if u < jump:
        p = bob(x=760, y=-1010, s=0.4, t=t, mouth="line", brow=-1, look=(1, 0), arm_l=-0.4, arm_r=2.6)
    else:
        p = bob(x=hx_, y=hy_ + 330, s=0.4, t=t, mouth="o" if u < hit else "grin", es=1.3, rot=-sw * 0.6, look=(1, 0), arm_l=-3.0, arm_r=lerp(1.5, 2.8, prog(u, hit - 0.4, hit)),
                leg_l=0.4, leg_r=-0.3)
    w.append(D(p))
    ph_x, ph_y = hand(p, 1)
    w.append(lambda c: lunchbox(c, ph_x + 20, ph_y - 30, 0.4, 0.3, dent=prog(u, hit, hit + 0.1)))
    if u > jump:
        ui.append(lambda c: [line(c, [(hx_ - 80 - k * 50, hy_ + 300 + k * 40), (hx_ - 300 - k * 50, hy_ + 330 + k * 40)], 8, WHITE, 0.6) for k in range(3)] if u < hit else None)
        SCR.append(lambda c: WT(c, "JAAA!", 540, 700, 140 * pop_in(u, jump, 0.12), YEL, t, sw=18)) if u < hit else None
    if u > hit:
        SCR.append(lambda c: WT(c, "KLONG!", 540, 700, 200 * pop_in(u, hit, 0.1), GOLD, t, sw=22))
        IMPACTS.append((FA(12, 0.78), 1.0))
    label(u, t, jump, "JETZT ODER NIE…", "BOB SCHWINGT!", YEL)
    fx = lerp(900, 2150, eio(prog(u, jump - 0.2, hit))) if u > jump - 0.2 else 900
    fy = lerp(-800, 350, eio(prog(u, jump - 0.2, hit)))
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[12] + hit, 0.18, (1, 0.9, 0.5))],
                cam=dict(z=lerp(0.6, 0.55, eio(prog(u, jump, hit))), fx=fx, fy=fy, rot=0.03 * math.sin(t * 30) * (hit < u < hit + 0.5)))


def S13(t, u, d):
    """DONNNG – 12 Uhr – Kevin schrumpft und plumpst in den Brunnen."""
    w, ui = [], []
    shrink = F(13, 0.4); plop = F(13, 0.75)
    w.append(lambda c: town(c, t))
    w.append(lambda c: fountain(c, 620, FLOOR - 40, t, 1.0))
    sq = eio(prog(u, shrink, shrink + 0.8))
    s = lerp(1.9, 0.38, sq)
    fq = prog(u, shrink + 0.6, plop)
    kx = lerp(560, 620, fq)
    ky = lerp(FLOOR + 40, FLOOR - 520, eo(prog(u, shrink + 0.6, shrink + 0.9))) if u < shrink + 0.9 else lerp(FLOOR - 520, FLOOR - 240, ei(prog(u, shrink + 0.9, plop)))
    if u < shrink + 0.6:
        ky = FLOOR + 40
    kp = kevin(x=kx, y=ky, s=s, t=t, mouth="o", es=1.5, brow_up=40, arm_l=-2.6, arm_r=2.6, look=(0, 0), sx=1 + 0.05 * math.sin(t * 40) * (u < plop),
               tears=0.3 * (u > plop), tt=t)
    w.append(D(kp))
    if u > plop:
        w.append(lambda c: fountain_front(c, 620, FLOOR - 40))
        ui.append(lambda c: splash_fx(c, t, ST[13] + plop, 620, FLOOR - 300, 1.0))
    if u < shrink:
        ui.append(lambda c: bell(c, 560, 200, 0.9, 0.5 * math.sin(t * 20), glow_a=0.8))
        for k in range(3):
            ph = (u * 1.2 + k / 3) % 1
            ui.append(lambda c, ph=ph: (c.new_path(), c.arc(560, 400, 100 + 500 * ph, 0, 2 * math.pi), c.set_source_rgba(1, 0.9, 0.4, 0.7 * (1 - ph)), c.set_line_width(14), c.stroke()))
    screen_clock(u, 0.0, 11, 59, 12, 0, 0.3)
    if u < shrink:
        SCR.append(lambda c: WT(c, "DONNNG!", 540, 760, 200 * pop_in(u, 0.0, 0.12), GOLD, t, sw=22))
    elif u < plop:
        SCR.append(lambda c: WT(c, "SCHRUMPF!", 540, 760, 150 * pop_in(u, shrink, 0.12), KEV, t, sw=18))
    else:
        SCR.append(lambda c: WT(c, "PLATSCH!", 540, 760, 180 * pop_in(u, plop, 0.12), rgb("6EC6FF"), t, sw=20))
        IMPACTS.append((FA(13, 0.75), 0.7))
    label(u, t, shrink, "ZWÖLF UHR!", "KEVIN SCHRUMPFT!", KEV)
    cq = eio(prog(u, shrink, plop))
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[13] + 0.05, 0.2, (1, 0.95, 0.7))],
                cam=dict(z=lerp(0.45, 0.85, cq), fx=lerp(580, 620, cq), fy=lerp(500, 1150, cq)))


def S14(t, u, d):
    """Stadt jubelt, Bob teilt sein Pausenbrot mit dem nassen Kevin."""
    w, ui = [], []
    share = F(14, 0.5)
    w.append(lambda c: plaza(c, t, cheer=1.0))
    w.append(lambda c: fountain(c, 900, FLOOR - 40, t, 0.9))
    for k, fn in enumerate((lena, tom, mia, ali)):
        x = [-120, 60, 1180, 1340][k]
        q = fn(x=x, y=FLOOR + 160, s=0.4, t=t, mouth="grin", happy=True, arm_l=-2.6 + 0.3 * math.sin(t * 9 + k), arm_r=2.6 - 0.3 * math.sin(t * 9 + k),
               mirror=k >= 2)
        q["y"] -= abs(math.sin(t * 7 + k)) * 40
        w.append(D(q))
    kp = kevin(x=640, y=FLOOR + 120, s=0.5, t=t, mouth="frown" if u < share + 0.4 else "smile", es=0.9, look=(-1, 0.2), mirror=True,
               arm_l=-0.3 if u < share else -1.4, arm_r=0.3, tears=0.3 if u < share else 0.0, tt=t, blush=0.6 * (u > share + 0.4))
    w.append(D(kp))
    # Tropfen an Kevin
    ui.append(lambda c: [c.new_path() or c.arc(640 + (k - 2) * 60, FLOOR - 200 + ((t * 300 + k * 70) % 240), 9, 0, 2 * math.pi) or c.set_source_rgba(0.6, 0.85, 1, 0.9) or c.fill() for k in range(5)])
    p = bob(x=340, y=FLOOR + 120, s=0.5, t=t, mouth="smile", happy=u > share, look=(1, 0.2), arm_l=-0.3, arm_r=lerp(0.3, 1.8, prog(u, share - 0.5, share)))
    w.append(D(p))
    hx, hy = hand(p, 1)
    w.append(lambda c: (rrect(c, hx - 50, hy - 40, 100, 60, 14), fill_out(c, BREAD, 5), line(c, [(hx - 40, hy - 18), (hx + 40, hy - 18)], 8, rgb("7BCB6A"))))
    if u > share + 0.4:
        ui.append(lambda c: hearts_burst(c, u, share + 0.4, 490, FLOOR - 450, 8, 5, 260))
    SCR.append(lambda c: WT(c, "HURRA!", 540, 700, 150 * pop_in(u, 0.1, 0.15), YEL, t, sw=18))
    label(u, t, share, "DIE STADT JUBELT…", "BOB TEILT SEIN BROT!", PINK)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.7, 0.9, eio(prog(u, 0, d))), fx=lerp(600, 500, eio(prog(u, 0, d))), fy=lerp(1050, 1100, prog(u, 0, d))))


def S15(t, u, d):
    """Nacht-Küche: Klappern, Toaster wackelt im Dunkeln."""
    w, ui = [], []
    w.append(lambda c: kitchen(c, t, night=1.0))
    sh = 0.6 + 0.4 * math.sin(t * 3)
    w.append(lambda c: toaster(c, 460, FLOOR - 400, 0.9, t, glow_a=0.4 * prog(u, 0.5, d), shake=sh))
    ui.append(lambda c: [text_out(c, "KLAPPER", 460 + 260 * math.sin(k * 2.1), FLOOR - 640 - 70 * k, 56 * pop_in(u, 0.3 + k * 0.4, 0.15), WHITE, a=0.8, sw=8)
                         for k in range(3)])
    IMPACTS.append((ST[15] + 0.4, 0.2))
    label(u, t, d * 0.5, "IN DER NACHT…", "ES KLAPPERT …", rgb("C8CCD8"))
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.02, 0.02, 0.1), 0.65)],
                cam=dict(z=lerp(0.85, 1.25, eio(prog(u, 0, d))), fx=lerp(560, 470, eio(prog(u, 0, d))), fy=lerp(1050, 1150, eio(prog(u, 0, d)))))


def S16(t, u, d):
    """TWIST: Toaster macht sich einen Toast, bekommt Blitz-Augen und fliegt zum Fenster hinaus."""
    w, ui = [], []
    popt = F(16, 0.12); eat = F(16, 0.35); fly = F(16, 0.6)
    w.append(lambda c: kitchen(c, t, night=1.0, win_open=prog(u, fly - 0.4, fly)))
    tq = prog(u, popt, popt + 0.4)
    eyes = eback(prog(u, eat, eat + 0.3))
    fq = prog(u, fly, d)
    tx = lerp(460, 790, eio(fq))
    ty = FLOOR - 400 - lerp(0, 520, eio(fq)) - 20 * math.sin(t * 6) * (fq > 0)
    if u < eat:
        yy = FLOOR - 400 - 270 - 260 * eo(tq)
        w.append(lambda c: toast(c, 460, yy, 0.0, 0.7, t, glow_a=0.6))
    w.append(lambda c: toaster(c, tx, ty, 0.9 * (1 - 0.3 * fq), t, glow_a=0.5, eyes=eyes, legs=eyes * (fq < 0.2), flame=1.0 if fq > 0 else 0.0,
                               lever=1 - tq if u < eat else 0.0, angry=0.0))
    if eat < u < fly:
        SCR.append(lambda c: WT(c, "MAMPF!", 540, 700, 140 * pop_in(u, eat, 0.12), BREAD, t, sw=16))
    p = bob(x=180, y=FLOOR + 160, s=0.5, t=t, mouth="o", es=1.6 if u > eat else 1.0, brow_up=45 * (u > eat), look=(1, -0.5),
            arm_l=-2.6 if u > fly else -0.3, arm_r=2.6 if u > fly else 0.3, blink=1.0)
    w.append(D(p))
    w.append(lambda c: (c.new_path(), c.arc(180, FLOOR - 340, 0, 0, 1)))
    if u > fly:
        SCR.append(lambda c: WT(c, "TSCHÜSS?!", 540, 1180, 160 * pop_in(u, fly, 0.12), YEL, t, sw=20))
        IMPACTS.append((FA(16, 0.6), 0.5))
    label(u, t, eat, "DER TOASTER…", "HAT SICH SELBST GEFÜTTERT!", YEL, b_size=86)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.02, 0.02, 0.1), 0.45)],
                cam=dict(z=lerp(1.0, 0.8, eio(prog(u, fly - 0.3, d))), fx=lerp(460, 640, eio(prog(u, fly - 0.3, d))), fy=lerp(1100, 850, eio(prog(u, fly - 0.3, d)))))


def S17(t, u, d):
    schreib = F(17, 0.5)
    folge = F(17, 0.8)
    w = [lambda c: (sky(c), [cloud(c, (k * 380 - t * 120) % 1800 - 300, 200 + (k % 3) * 260, 1.0) for k in range(6)], town(c, t))]
    kq = prog(u, 0, 0.3)

    def endcard(c):
        c.set_source_rgba(0.03, 0.04, 0.15, 0.55 * kq); c.paint()
        s1 = max(0.001, eback(prog(u, 0.05, 0.35)))
        text_out(c, "Welche SUPERKRAFT", 540, 420, 84 * s1, YEL, sw=14)
        text_out(c, "hättest DU gern –", 540, 540, 74 * s1, WHITE, sw=14)
        text_out(c, "bis 12 Uhr?", 540, 660, 96 * s1, rgb("FF9F43"), sw=16)
        s2 = max(0.001, eback(prog(u, 0.4, 0.7)))
        toaster(c, 760, 1260 + 20 * math.sin(t * 3), 0.6 * s2, t, glow_a=0.6, eyes=1.0, flame=0.8)
        pb = bob(x=320, y=1320, s=0.42 * s2, mouth="grin", happy=True, arm_l=-2.6, arm_r=2.6, t=t)
        power_glow(c, pb, t, 0.6)
        draw_bob(c, pb)
        text_out(c, "Schreib's in die Kommentare!", 540, 1430, 56 * max(0.001, eback(prog(u, schreib, schreib + 0.3))), YEL)
        s4 = max(0.001, eback(prog(u, folge, folge + 0.3)))
        pul = 1 + 0.06 * math.sin(max(0, u - folge - 0.3) * 8)
        c.save(); c.translate(540, 1570); c.scale(s4 * pul, s4 * pul)
        rrect(c, -330, -75, 660, 150, 75); fill_out(c, RED, 8)
        c.restore()
        text_out(c, "+ Folge Bob", 540, 1595, 72 * s4 * pul, WHITE, sw=10)
    return dict(world=w, ui=[], cam=dict(z=0.8, fx=540, fy=1150), post=[endcard])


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
        os.makedirs("stills60", exist_ok=True)
        for ts in sys.argv[2:]:
            render_png(float(ts), f"stills60/f_{float(ts):05.2f}.png")
    elif sys.argv[1] == "st":
        print(ST, DUR)
    elif sys.argv[1] == "sheet":
        os.makedirs("stills60", exist_ok=True)
        ts = []
        for i in range(len(FNS)):
            for f in (0.3, 0.85):
                ts.append(round(ST[i] + f * (ST[i + 1] - ST[i]), 2))
        for tt in ts:
            render_png(tt, f"stills60/s_{tt:06.2f}.png")
        print(" ".join(f"stills60/s_{tt:06.2f}.png" for tt in ts))
    else:
        render_range(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
