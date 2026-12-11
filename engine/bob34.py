#!/usr/bin/env python3
"""Was wäre, wenn dein Kuscheltier nachts lebendig wird und dich beschützt? (>60 s)

Neu: Dachzimmer mit schrägen Holzbalken, Gaubenfenster mit Vorhängen, Lichterkette, Kuckucks-Wanduhr mit Pendel,
Kleiderschrank mit knarrenden Türen, Teddy „Brummel“ (ein Knopfauge, Flicken, Holzschwert, reißende Naht, Watte),
Schattenmonster mit Krallen das zu Staub zerfällt, Kissen- und Bauklotz-Kampf, Taschenlampen-Laserschwert,
Sternen-Nachtlicht, Morgensonne, Mama mit Mülleimer, Nähtisch mit Nadel/Garnrolle/Schere, Monsterkind mit Mini-Teddy."""
import sys, os, math, random, subprocess
import cairo
import bob as B
from bob import (W, H, FPS, FLOOR, rgb, clamp, lerp, prog, eo, ei, eio, eback, bob, walk, draw_bob,
                 sparkle, heart, text_out, rrect, fill_out, line, background, head_pos, hearts_burst,
                 star, OUT, WHITE, YEL, GOLD, GREEN, GREY, RED, BLUE, PINK, TEAR, SKIN, FONT)
from bob12 import vignette
from bob13 import flash
from bob14 import say, pop_in, wobble_text
from bob25 import lerp_c

try:
    from vo34_segments import SEGS
except Exception:
    SEGS = [(i * 4.0, i * 4.0 + 3.8) for i in range(18)]

PADS = [0.5] * 17 + [1.8]
PADS[0] = 0.4; PADS[2] = 0.6; PADS[5] = 0.6; PADS[7] = 0.6; PADS[9] = 0.6; PADS[10] = 0.8
PADS[11] = 0.6; PADS[13] = 0.6; PADS[14] = 0.6; PADS[15] = 0.5; PADS[16] = 1.4
VO_DELAY = 0.05
ST = [0.0]
for (a, b), pd in zip(SEGS, PADS):
    ST.append(round(ST[-1] + (b - a) + pd, 2))
DUR = ST[-1]


def V(i, vt):
    return VO_DELAY + vt - SEGS[i][0]


def F(i, f):
    """relative Zeit bei Bruchteil f des Satzes i"""
    return VO_DELAY + f * (SEGS[i][1] - SEGS[i][0])


def VA(i, vt):
    return ST[i] + V(i, vt)


def FA(i, f):
    return ST[i] + F(i, f)


WOOD = rgb("8B5A3C"); WOOD2 = rgb("6B4226"); TB = rgb("B9824E"); TB2 = rgb("E2B98A"); PATCH = rgb("5DADE2")
SHADOW = rgb("2A1840"); SHADOW2 = rgb("4B2A6E"); EYEY = rgb("FFE14D"); MAMA = rgb("FF8FB8"); KIDM = rgb("9B6BFF")
PROD = [rgb("E9565F"), rgb("4A90E2"), rgb("3DDC84"), rgb("FFC93C"), rgb("B05CFF"), rgb("FF8A1F")]

BEDX = 300
WARD = 930   # Kleiderschrank-Mitte
NSX = 650    # Nachttisch


def X(p):
    return lambda c: draw_bob(c, p)


def mama(**kw):
    d = dict(body=MAMA, bow=True); d.update(kw); return bob(**d)


# ------------------------------------------------------------------ Dachzimmer
def attic(c, t, night=1.0, morning=0.0, lamp=0.0):
    wall = lerp_c(rgb("F6E3C4"), rgb("27305E"), night)
    c.new_path(); c.rectangle(-700, -700, W + 1400, FLOOR + 700); c.set_source_rgb(*wall); c.fill()
    # Streifentapete
    for i in range(-8, 22):
        c.rectangle(i * 90, -700, 40, FLOOR + 700); c.set_source_rgba(1, 1, 1, 0.10 + 0.05 * (1 - night)); c.fill()
    # Gaubenfenster mit Vorhängen
    wx, wy, ww, wh = 330, 420, 360, 380
    rrect(c, wx - ww / 2 - 18, wy - 18, ww + 36, wh + 36, 20); fill_out(c, WOOD2, 9)
    sky_top = lerp_c(rgb("0B1030"), rgb("FFB86B"), morning); sky_bot = lerp_c(rgb("1E2A6E"), rgb("FFE9B0"), morning)
    g = cairo.LinearGradient(0, wy, 0, wy + wh)
    g.add_color_stop_rgb(0, *sky_top); g.add_color_stop_rgb(1, *sky_bot)
    c.rectangle(wx - ww / 2, wy, ww, wh); c.set_source(g); c.fill()
    c.save(); c.rectangle(wx - ww / 2, wy, ww, wh); c.clip()
    if morning < 0.5:
        c.new_path(); c.arc(wx + 80, wy + 110, 52, 0, 2 * math.pi); c.set_source_rgb(*rgb("FFF4C2")); c.fill()
        c.new_path(); c.arc(wx + 60, wy + 94, 46, 0, 2 * math.pi); c.set_source_rgb(*sky_top); c.fill()
        r = random.Random(11)
        for k in range(9):
            star(c, wx + r.uniform(-160, 160), wy + r.uniform(20, 340), r.uniform(6, 11), 0, WHITE, 0.5 + 0.5 * math.sin(t * 3 + k))
    else:
        c.new_path(); c.arc(wx - 40, wy + 260, 90, 0, 2 * math.pi); c.set_source_rgb(*rgb("FFD54A")); c.fill()
        for k in range(12):
            an = k * math.pi / 6 + t * 0.3
            line(c, [(wx - 40 + math.cos(an) * 115, wy + 260 + math.sin(an) * 115), (wx - 40 + math.cos(an) * 160, wy + 260 + math.sin(an) * 160)], 9, rgb("FFD54A"))
    # Dächer draußen
    for k in range(4):
        hx = wx - 200 + k * 120
        c.new_path(); c.move_to(hx - 70, wy + wh); c.line_to(hx, wy + wh - 90 - 20 * (k % 2)); c.line_to(hx + 70, wy + wh); c.close_path()
        c.set_source_rgb(*lerp_c(rgb("B5655A"), rgb("101633"), night)); c.fill()
    c.restore()
    line(c, [(wx, wy), (wx, wy + wh)], 10, WOOD2); line(c, [(wx - ww / 2, wy + wh / 2), (wx + ww / 2, wy + wh / 2)], 10, WOOD2)
    for sg in (-1, 1):
        c.new_path(); x0 = wx + sg * (ww / 2 + 30)
        c.move_to(x0, wy - 40); c.line_to(x0 - sg * 90, wy - 40)
        c.curve_to(x0 - sg * 60, wy + 200, x0 - sg * 110, wy + 300, x0 - sg * 40, wy + wh + 60); c.line_to(x0, wy + wh + 60); c.close_path()
        fill_out(c, lerp_c(rgb("E9565F"), rgb("7A2D45"), night * 0.6), 7)
    line(c, [(wx - ww / 2 - 70, wy - 40), (wx + ww / 2 + 70, wy - 40)], 12, WOOD2)
    # Schräge Dachbalken
    c.new_path(); c.move_to(-700, -300); c.line_to(W + 700, -300); c.line_to(W + 700, 120); c.line_to(560, 260); c.line_to(-700, -60); c.close_path()
    c.set_source_rgb(*lerp_c(rgb("C99A6B"), rgb("1A2048"), night)); c.fill()
    for k in range(7):
        x0 = -300 + k * 260
        line(c, [(x0, -300), (x0 + 120 * (1 if x0 < 560 else -1), 200)], 22, lerp_c(WOOD, rgb("2A2A4A"), night * 0.7))
    line(c, [(-700, -60), (560, 260), (W + 700, 120)], 26, lerp_c(WOOD2, rgb("1A1A30"), night * 0.5))
    # Lichterkette
    pts = [(x, 300 + 40 * math.sin((x - 60) / 360 * math.pi)) for x in range(-100, 1250, 30)]
    line(c, pts, 4, OUT)
    for k in range(0, len(pts), 3):
        x, y = pts[k]
        col = PROD[(k // 3) % 6]
        gl = 0.5 + 0.5 * math.sin(t * 4 + k)
        if night > 0.3:
            c.new_path(); c.arc(x, y + 24, 30, 0, 2 * math.pi); c.set_source_rgba(*col, 0.25 * gl * night); c.fill()
        c.new_path(); c.save(); c.translate(x, y + 22); c.scale(0.7, 1); c.arc(0, 0, 14, 0, 2 * math.pi); c.restore(); fill_out(c, col, 4)
    # Boden + Teppich
    c.rectangle(-700, FLOOR, W + 1400, H + 700); c.set_source_rgb(*lerp_c(rgb("C9905F"), rgb("3E2C22"), night)); c.fill()
    for x in range(-700, W + 700, 140):
        line(c, [(x, FLOOR), (x - 80, H + 300)], 4, lerp_c(rgb("A87148"), rgb("2E2018"), night), 0.7)
    line(c, [(-700, FLOOR), (W + 700, FLOOR)], 6)
    c.new_path(); c.save(); c.translate(560, FLOOR + 150); c.scale(430, 75); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore()
    fill_out(c, lerp_c(rgb("7FD3B0"), rgb("2F5A55"), night), 6)
    c.new_path(); c.save(); c.translate(560, FLOOR + 150); c.scale(330, 52); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore()
    c.set_source_rgba(1, 1, 1, 0.25); c.set_line_width(6); c.stroke()


def wall_clock(c, x, y, t, hour=11.9, swing=1.0, s=1.0):
    c.save(); c.translate(x, y); c.scale(s, s)
    # Pendel
    an = 0.35 * math.sin(t * 3.2) * swing
    c.save(); c.rotate(an)
    line(c, [(0, 80), (0, 300)], 8, GOLD)
    c.new_path(); c.arc(0, 310, 34, 0, 2 * math.pi); fill_out(c, GOLD, 6)
    c.restore()
    c.new_path(); c.move_to(-120, 110); c.line_to(-120, -60); c.line_to(0, -170); c.line_to(120, -60); c.line_to(120, 110); c.close_path(); fill_out(c, WOOD, 8)
    c.new_path(); c.arc(0, -10, 88, 0, 2 * math.pi); fill_out(c, rgb("FFF6E0"), 7)
    for k in range(12):
        a = k / 12 * 2 * math.pi
        line(c, [(math.sin(a) * 70, -10 - math.cos(a) * 70), (math.sin(a) * 80, -10 - math.cos(a) * 80)], 5, OUT)
    ha = hour / 12 * 2 * math.pi; ma = (hour % 1) * 2 * math.pi
    line(c, [(0, -10), (math.sin(ha) * 45, -10 - math.cos(ha) * 45)], 10, OUT)
    line(c, [(0, -10), (math.sin(ma) * 68, -10 - math.cos(ma) * 68)], 6, RED)
    c.new_path(); c.arc(0, -10, 9, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
    rrect(c, -30, -150, 60, 50, 10); fill_out(c, WOOD2, 5)
    c.restore()


def cuckoo(c, x, y, k, t):
    if k <= 0.01:
        return
    c.save(); c.translate(x, y - 125 - 60 * k)
    c.new_path(); c.save(); c.scale(1.2, 1); c.arc(0, 0, 26, 0, 2 * math.pi); c.restore(); fill_out(c, YEL, 5)
    c.new_path(); c.move_to(28, -4); c.line_to(52, 2 + 6 * math.sin(t * 30)); c.line_to(28, 8); c.close_path(); fill_out(c, rgb("FF8A1F"), 4)
    c.new_path(); c.arc(10, -8, 5, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
    c.restore()


def wardrobe(c, x=WARD, open_=0.0, t=0.0, eyes=0.0, shake=0.0, glow_col=EYEY):
    x = x + shake * math.sin(t * 50)
    w, h = 330, 840
    top = FLOOR - h
    rrect(c, x - w / 2 - 20, top - 40, w + 40, 50, 12); fill_out(c, WOOD2, 8)
    rrect(c, x - w / 2, top, w, h, 10); fill_out(c, WOOD, 9)
    # Innen dunkel
    gap = 150 * open_
    if open_ > 0.01:
        rrect(c, x - gap, top + 20, 2 * gap, h - 60, 4); c.set_source_rgb(*rgb("0A0612")); c.fill()
    if eyes > 0.01:
        for ex in (-40, 40):
            gg = cairo.RadialGradient(x + ex, top + 300, 2, x + ex, top + 300, 60)
            gg.add_color_stop_rgba(0, *glow_col, 0.8 * eyes); gg.add_color_stop_rgba(1, *glow_col, 0)
            c.set_source(gg); c.arc(x + ex, top + 300, 60, 0, 2 * math.pi); c.fill()
            c.new_path(); c.save(); c.translate(x + ex, top + 300); c.scale(1, 0.55 + 0.45 * eyes); c.arc(0, 0, 18, 0, 2 * math.pi); c.restore()
            c.set_source_rgba(*glow_col, eyes); c.fill()
            c.new_path(); c.save(); c.translate(x + ex, top + 300); c.scale(0.3, 1); c.arc(0, 0, 14 * eyes, 0, 2 * math.pi); c.restore()
            c.set_source_rgba(0, 0, 0, eyes); c.fill()
    # Türen (perspektivisch aufschwingend)
    for sg in (-1, 1):
        hinge = x + sg * w / 2
        dw = (w / 2) * (1 - 0.85 * open_)
        x0 = hinge - sg * dw
        c.new_path(); c.move_to(hinge, top + 6); c.line_to(x0, top + 6 - 30 * open_); c.line_to(x0, top + h - 6 + 30 * open_); c.line_to(hinge, top + h - 6); c.close_path()
        fill_out(c, lerp_c(WOOD, rgb("A87148"), 0.4 + 0.3 * open_), 7)
        kx = x0 + sg * 26
        c.new_path(); c.arc(kx, top + h / 2, 12, 0, 2 * math.pi); fill_out(c, GOLD, 4)
        rrect(c, min(hinge, x0) + 20, top + 60, max(10, abs(hinge - x0) - 40), 260, 10); c.set_source_rgba(0, 0, 0, 0.12); c.fill()
    for lx in (x - w / 2 + 20, x + w / 2 - 50):
        rrect(c, lx, FLOOR - 10, 30, 30, 6); fill_out(c, WOOD2, 5)


def bed(c, x=BEDX, w=520, shake=0.0):
    c.save(); c.translate(shake, 0)
    rrect(c, x - w / 2 - 20, FLOOR - 560, 54, 560, 18); fill_out(c, WOOD, 8)
    c.new_path(); c.arc(x - w / 2 + 7, FLOOR - 560, 34, 0, 2 * math.pi); fill_out(c, WOOD2, 7)
    rrect(c, x + w / 2 - 34, FLOOR - 400, 54, 400, 18); fill_out(c, WOOD, 8)
    rrect(c, x - w / 2, FLOOR - 300, w, 150, 16); fill_out(c, WOOD, 8)
    for lx in (x - w / 2 + 10, x + w / 2 - 40):
        rrect(c, lx, FLOOR - 160, 30, 160, 6); fill_out(c, WOOD2, 6)
    rrect(c, x - w / 2 + 10, FLOOR - 360, w - 20, 80, 30); fill_out(c, WHITE, 7)
    rrect(c, x - w / 2 + 26, FLOOR - 430, 160, 86, 38); fill_out(c, rgb("E8F0FF"), 6)
    c.restore()


def blanket(c, x=BEDX, w=520, shake=0.0, breathe=0.0):
    c.save(); c.translate(shake, 0)
    top = FLOOR - 470 - 12 * breathe
    c.new_path(); c.move_to(x - w / 2 + 120, FLOOR - 300)
    c.curve_to(x - w / 2 + 120, top, x + w / 2 - 10, top + 40, x + w / 2 + 10, FLOOR - 360)
    c.line_to(x + w / 2 + 10, FLOOR - 230); c.line_to(x - w / 2 + 120, FLOOR - 230); c.close_path()
    fill_out(c, rgb("5E7CE2"), 8)
    c.save()
    r = random.Random(4)
    for k in range(7):
        star(c, x - w / 2 + 170 + k * 55, FLOOR - 300 - r.uniform(0, 110), 14, 0.3 * k, YEL, 0.8)
    c.restore()
    c.restore()


def sleep_bob(w, t, u, eyes_open=0.0, x=BEDX, shake=0.0, smile=False, **kw):
    br = math.sin(t * 2.2)
    p = bob(x=x - 60 + shake, y=FLOOR - 250, s=0.5, sit=1.0, blink=max(0.08, eyes_open), mouth="smile" if smile else "o", ma=0.6,
            look=(0.4, 0), head_rot=-0.25 * (1 - eyes_open), arm_l=-0.3, arm_r=0.3, **kw)
    w.append(lambda c: bed(c, x, shake=shake))
    w.append(X(p))
    w.append(lambda c: blanket(c, x, shake=shake, breathe=br))
    return p


def zzz(c, x, y, t, a=1.0):
    for k in range(3):
        ph = (t * 0.6 + k / 3) % 1
        text_out(c, "z", x + 40 * ph + 20 * math.sin(t * 2 + k), y - 160 * ph, 40 + 40 * ph, WHITE, a * (1 - ph) * 0.9, sw=8)


def nightstand(c, x=NSX, lamp=0.0, t=0.0):
    rrect(c, x - 80, FLOOR - 230, 160, 230, 14); fill_out(c, WOOD, 7)
    rrect(c, x - 60, FLOOR - 190, 120, 70, 10); fill_out(c, rgb("A87148"), 5)
    c.new_path(); c.arc(x, FLOOR - 155, 8, 0, 2 * math.pi); fill_out(c, GOLD, 3)
    nightlight(c, x, FLOOR - 230, lamp, t)


def nightlight(c, x, y, k, t):
    if k > 0.01:
        rr = 300 + 900 * k
        g = cairo.RadialGradient(x, y - 70, 10, x, y - 70, rr)
        g.add_color_stop_rgba(0, 1, 0.95, 0.6, 0.8 * min(1, k * 1.5)); g.add_color_stop_rgba(1, 1, 0.9, 0.5, 0)
        c.new_path(); c.arc(x, y - 70, rr, 0, 2 * math.pi); c.set_source(g); c.fill()
    rrect(c, x - 40, y - 24, 80, 24, 8); fill_out(c, rgb("D9E2EC"), 5)
    c.save(); c.translate(x, y - 75)
    pts = []
    for j in range(10):
        a = -math.pi / 2 + j * math.pi / 5
        r = 52 if j % 2 == 0 else 24
        pts.append((math.cos(a) * r, math.sin(a) * r))
    c.new_path(); c.move_to(*pts[0])
    for pp in pts[1:]:
        c.line_to(*pp)
    c.close_path(); fill_out(c, lerp_c(rgb("C9B98A"), rgb("FFF3A0"), min(1, k * 2)), 5)
    c.restore()


# ------------------------------------------------------------------ Teddy Brummel
def brummel(c, x, y, s, t, look=(0, 0), mouth="smile", glow=0.0, arm_l=-0.4, arm_r=0.4, leg_l=0.0, leg_r=0.0, rot=0.0,
            rip=0.0, sewn=0.0, sword=0.0, sword_ang=-0.6, blink=1.0, tears=0.0, mirror=False, brow=0.0, wink=0.0, flash_k=0.0,
            flash_ang=0.0, pillow=0.0, a=1.0, blush=0.0):
    """Teddy, (x, y) = Füße. Höhe bei s=1 ≈ 330."""
    if s <= 0.01:
        return
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s * (-1 if mirror else 1), s)
    c.set_line_join(cairo.LINE_JOIN_ROUND)
    # Beine
    for lx, la in ((-36, leg_l), (36, leg_r)):
        c.save(); c.translate(lx, -70); c.rotate(la)
        rrect(c, -26, -10, 52, 80, 24); fill_out(c, TB, 6)
        c.new_path(); c.save(); c.translate(0, 58); c.scale(1, 0.6); c.arc(0, 0, 20, 0, 2 * math.pi); c.restore(); c.set_source_rgb(*TB2); c.fill()
        c.restore()
    # Arme (hinter dem Körper zuerst links)
    def arm(ax, an, front):
        c.save(); c.translate(ax, -175); c.rotate(an)
        rrect(c, -22, -10, 44, 92, 22); fill_out(c, TB, 6)
        if front and sword > 0.01:
            c.save(); c.translate(0, 82); c.rotate(sword_ang); c.scale(sword, sword)
            rrect(c, -8, -150, 16, 140, 4); fill_out(c, rgb("D8B07A"), 4)
            rrect(c, -30, -16, 60, 14, 4); fill_out(c, WOOD2, 4)
            rrect(c, -7, -4, 14, 34, 4); fill_out(c, WOOD2, 4)
            c.restore()
        if front and flash_k > 0.01:
            c.save(); c.translate(0, 82); c.rotate(flash_ang)
            # Laserstrahl
            g = cairo.LinearGradient(0, 0, 0, -520)
            g.add_color_stop_rgba(0, 0.6, 1, 1, 0.95 * flash_k); g.add_color_stop_rgba(1, 0.6, 1, 1, 0.0)
            c.new_path(); c.move_to(-14, -30); c.line_to(-40, -560); c.line_to(40, -560); c.line_to(14, -30); c.close_path(); c.set_source(g); c.fill()
            line(c, [(0, -30), (0, -520)], 10, WHITE, 0.9 * flash_k)
            rrect(c, -16, -36, 32, 70, 8); fill_out(c, rgb("555A66"), 4)
            rrect(c, -20, -44, 40, 16, 6); fill_out(c, rgb("BFEFFF"), 3)
            c.restore()
        if front and pillow > 0.01:
            c.save(); c.translate(0, 90); c.scale(pillow, pillow)
            rrect(c, -70, -45, 140, 90, 34); fill_out(c, rgb("FFE0EC"), 5)
            c.restore()
        c.restore()
    arm(-62, -arm_l if False else arm_l, False)
    # Körper
    c.new_path(); c.save(); c.translate(0, -125); c.scale(1, 1.08); c.arc(0, 0, 75, 0, 2 * math.pi); c.restore(); fill_out(c, TB, 7)
    c.new_path(); c.save(); c.translate(0, -115); c.scale(1, 1.15); c.arc(0, 0, 44, 0, 2 * math.pi); c.restore(); c.set_source_rgb(*TB2); c.fill()
    # Flicken
    c.save(); c.translate(42, -150); c.rotate(0.3)
    rrect(c, -20, -18, 40, 36, 6); fill_out(c, PATCH, 4)
    for k in range(4):
        line(c, [(-20 + k * 13, -22), (-20 + k * 13, -14)], 3, OUT)
    c.restore()
    # Riss + Watte
    if rip > 0.01 and sewn < 0.99:
        rl = 70 * rip
        c.new_path(); c.save(); c.translate(-20, -110); c.scale(0.45, 1); c.arc(0, 0, rl / 2, 0, 2 * math.pi); c.restore()
        c.set_source_rgb(*rgb("3B2615")); c.fill()
        for k in range(4):
            c.new_path(); c.arc(-20 + 10 * math.sin(k * 2.1), -130 + k * 14, 13 * rip, 0, 2 * math.pi); fill_out(c, WHITE, 3)
    if sewn > 0.01:
        n = int(6 * sewn) + 1
        line(c, [(-26, -150), (-14, -70)], 4, rgb("E9565F"))
        for k in range(n):
            yy = -145 + k * 13; xx = -24 + k * 2
            line(c, [(xx - 14, yy - 4 + 3 * (k % 2)), (xx + 14, yy + 4)], 5, rgb("E9565F"))
    arm(62, arm_r, True)
    # Kopf
    c.save(); c.translate(0, -255)
    for ex in (-58, 58):
        c.new_path(); c.arc(ex, -58, 30, 0, 2 * math.pi); fill_out(c, TB, 6)
        c.new_path(); c.arc(ex, -58, 15, 0, 2 * math.pi); c.set_source_rgb(*TB2); c.fill()
    c.new_path(); c.save(); c.scale(1.08, 1); c.arc(0, 0, 78, 0, 2 * math.pi); c.restore(); fill_out(c, TB, 7)
    c.new_path(); c.save(); c.translate(0, 26); c.scale(1.2, 0.9); c.arc(0, 0, 30, 0, 2 * math.pi); c.restore(); c.set_source_rgb(*TB2); c.fill()
    lx, ly = look[0] * 6, look[1] * 5
    # linkes Auge: Knopf
    if glow > 0.01:
        g = cairo.RadialGradient(-28, -14, 2, -28, -14, 70)
        g.add_color_stop_rgba(0, 0.6, 0.9, 1, 0.9 * glow); g.add_color_stop_rgba(1, 0.6, 0.9, 1, 0)
        c.set_source(g); c.arc(-28, -14, 70, 0, 2 * math.pi); c.fill()
    c.new_path(); c.arc(-28, -14, 15, 0, 2 * math.pi); fill_out(c, lerp_c(rgb("3B3B5C"), rgb("9FE6FF"), glow), 4)
    for hx, hy in ((-33, -18), (-23, -18), (-33, -9), (-23, -9)):
        c.new_path(); c.arc(hx, hy, 2.4, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
    # rechtes Auge: gestickt / lebendig
    bl = max(0.08, blink * (1 - wink))
    c.new_path(); c.save(); c.translate(28 + lx, -14 + ly); c.scale(1, bl); c.arc(0, 0, 11, 0, 2 * math.pi); c.restore(); c.set_source_rgb(*OUT); c.fill()
    if bl > 0.5:
        c.new_path(); c.arc(25 + lx, -18 + ly, 4, 0, 2 * math.pi); c.set_source_rgb(1, 1, 1); c.fill()
    if wink > 0.5:
        line(c, [(16, -12), (28, -18), (40, -12)], 5)
    if brow:
        line(c, [(-48, -42 - 6 * brow), (-12, -36 + 4 * brow)], 6); line(c, [(12, -36 + 4 * brow), (48, -42 - 6 * brow)], 6)
    # Nase + Mund
    c.new_path(); c.save(); c.translate(0, 14); c.scale(1.3, 1); c.arc(0, 0, 10, 0, 2 * math.pi); c.restore(); c.set_source_rgb(*OUT); c.fill()
    line(c, [(0, 22), (0, 34)], 4)
    if mouth == "smile":
        c.new_path(); c.arc(0, 30, 16, 0.3, math.pi - 0.3); c.set_source_rgb(*OUT); c.set_line_width(5); c.stroke()
    elif mouth == "grin":
        c.new_path(); c.arc(0, 32, 20, 0, math.pi); c.close_path(); c.set_source_rgb(*rgb("7A2E2E")); c.fill_preserve(); c.set_source_rgb(*OUT); c.set_line_width(5); c.stroke()
    elif mouth == "o":
        c.new_path(); c.arc(0, 44, 11, 0, 2 * math.pi); c.set_source_rgb(*rgb("5A1E1E")); c.fill()
    elif mouth == "shout":
        c.new_path(); c.save(); c.translate(0, 46); c.scale(1.1, 1.0); c.arc(0, 0, 18 + 3 * math.sin(t * 30), 0, 2 * math.pi); c.restore(); c.set_source_rgb(*rgb("5A1E1E")); c.fill()
    elif mouth == "frown":
        c.new_path(); c.arc(0, 52, 15, math.pi + 0.4, 2 * math.pi - 0.4); c.set_source_rgb(*OUT); c.set_line_width(5); c.stroke()
    if blush > 0:
        for bx in (-48, 48):
            c.new_path(); c.arc(bx, 16, 12, 0, 2 * math.pi); c.set_source_rgba(1, 0.5, 0.5, 0.6 * blush); c.fill()
    if tears > 0:
        for k in range(2):
            ph = (t * 1.6 + k * 0.5) % 1
            c.new_path(); c.arc(32, -2 + ph * 70, 7 * tears, 0, 2 * math.pi); c.set_source_rgba(*TEAR, tears * (1 - ph)); c.fill()
    c.restore()
    c.restore()


def floor_fluff(c, x, y):
    for k in range(4):
        for j in range(3):
            c.new_path(); c.arc(x + k * 45 + (j - 1) * 9, y + (k % 2) * 14 + (j % 2) * 6, 12, 0, 2 * math.pi)
            c.set_source_rgb(1, 1, 1); c.fill_preserve(); c.set_source_rgba(*OUT, 0.5); c.set_line_width(2); c.stroke()


def fluff(c, t, t0, x, y, n=10, dur=2.5):
    d = t - t0
    if d < 0:
        return
    r = random.Random(21)
    for k in range(n):
        dl = r.uniform(0, 1.2); dd = d - dl
        if dd < 0 or dd > dur:
            continue
        px = x + r.uniform(-30, 30) + 60 * math.sin(dd * 3 + k) * dd
        py = min(FLOOR - 10, y + 120 * dd)
        a = 1 - prog(dd, dur - 0.5, dur)
        for j in range(3):
            c.new_path(); c.arc(px + (j - 1) * 9, py + (j % 2) * 6, 12, 0, 2 * math.pi); c.set_source_rgba(1, 1, 1, a); c.fill_preserve()
            c.set_source_rgba(*OUT, 0.5 * a); c.set_line_width(2); c.stroke()


# ------------------------------------------------------------------ Schattenmonster
def beast(c, x, y, s, t, rise=1.0, swipe=0.0, roar=0.0, dissolve=0.0, look=(0, 0), hurt=0.0):
    """Schattenmonster. (x, y) = Bodenmitte. Höhe bei s=1 ≈ 900."""
    if s <= 0.01 or rise <= 0.01 or dissolve >= 0.99:
        return
    a = 1 - dissolve
    c.save(); c.translate(x, y); c.scale(s, s * rise)
    r = random.Random(5)
    # Körper mit Rauchrand
    c.new_path()
    pts = []
    for k in range(28):
        an = math.pi + k / 27 * math.pi
        rr = 430 + 40 * math.sin(an * 5 + t * 4) + 25 * math.sin(an * 9 - t * 6)
        pts.append((math.cos(an) * rr * 0.85, -380 + math.sin(an) * rr * 1.25))
    c.move_to(-400, 0)
    for p_ in pts:
        c.line_to(*p_)
    c.line_to(400, 0)
    for k in range(8):
        xx = 400 - k * 100
        c.curve_to(xx - 20, 40 + 20 * math.sin(t * 5 + k), xx - 80, 40, xx - 100, 0)
    c.close_path()
    c.set_source_rgba(*SHADOW, 0.95 * a); c.fill_preserve(); c.set_source_rgba(*SHADOW2, a); c.set_line_width(14); c.stroke()
    # Arme mit Krallen
    for sg in (-1, 1):
        sa = swipe if sg == 1 else 0.3 * swipe
        c.save(); c.translate(sg * 300, -560); c.rotate(sg * (0.9 - 1.6 * sa) + 0.1 * math.sin(t * 3 + sg))
        c.new_path(); c.move_to(-50, 0); c.curve_to(-40, 200, -30, 330, -10, 420); c.line_to(40, 420); c.curve_to(50, 300, 60, 150, 50, 0); c.close_path()
        c.set_source_rgba(*SHADOW, a); c.fill_preserve(); c.set_source_rgba(*SHADOW2, a); c.set_line_width(10); c.stroke()
        for k in range(3):
            c.new_path(); c.move_to(-14 + k * 22, 410); c.curve_to(-20 + k * 26, 470, -40 + k * 30, 510, -60 + k * 38, 520)
            c.line_to(-4 + k * 22, 412); c.close_path(); c.set_source_rgba(*rgb("E8E0FF"), a); c.fill()
        c.restore()
    # Augen
    for ex in (-110, 110):
        g = cairo.RadialGradient(ex, -700, 4, ex, -700, 110)
        g.add_color_stop_rgba(0, *EYEY, 0.7 * a); g.add_color_stop_rgba(1, *EYEY, 0)
        c.set_source(g); c.arc(ex, -700, 110, 0, 2 * math.pi); c.fill()
        c.new_path(); c.save(); c.translate(ex, -700); c.rotate(-0.25 * (1 if ex < 0 else -1)); c.scale(1.5, 1 - 0.6 * hurt); c.arc(0, 0, 40, 0, 2 * math.pi); c.restore()
        c.set_source_rgba(*EYEY, a); c.fill()
        c.new_path(); c.save(); c.translate(ex + look[0] * 14, -700 + look[1] * 8); c.scale(0.35, 1 - 0.6 * hurt); c.arc(0, 0, 34, 0, 2 * math.pi); c.restore()
        c.set_source_rgba(0, 0, 0, a); c.fill()
    # Maul
    mo = 30 + 110 * roar + 10 * math.sin(t * 8)
    c.new_path(); c.move_to(-170, -520); c.curve_to(-100, -520 + mo, 100, -520 + mo, 170, -520); c.curve_to(100, -500, -100, -500, -170, -520); c.close_path()
    c.set_source_rgba(*rgb("12051F"), a); c.fill()
    for k in range(6):
        xx = -140 + k * 56
        c.new_path(); c.move_to(xx, -515); c.line_to(xx + 18, -515 + 22 + 0.3 * mo); c.line_to(xx + 36, -513); c.close_path(); c.set_source_rgba(1, 1, 1, a); c.fill()
    c.restore()
    # Staub beim Zerfallen
    if dissolve > 0.01:
        rr = random.Random(8)
        for k in range(70):
            px = x + rr.uniform(-380, 380) * s + rr.uniform(-1, 1) * 400 * dissolve
            py = y - rr.uniform(0, 900) * s - 500 * dissolve * rr.uniform(0.3, 1.2)
            sz = rr.uniform(6, 16) * (1 - dissolve * 0.6)
            c.new_path(); c.arc(px, py, sz, 0, 2 * math.pi)
            c.set_source_rgba(*lerp_c(SHADOW2, rgb("B9A5E0"), dissolve), (1 - dissolve) * 0.9); c.fill()


def monster_kid(c, x, y, s, t, look=(0, 0), mouth="o", tears=0.0, bear=1.0, happy=False, blink=1.0, peek=1.0):
    if s <= 0.01:
        return
    c.save(); c.translate(x, y); c.scale(s, s)
    for lx in (-40, 40):
        rrect(c, lx - 22, -60, 44, 70, 20); fill_out(c, KIDM, 6)
    c.new_path(); c.save(); c.translate(0, -170); c.scale(1, 1.05); c.arc(0, 0, 130, 0, 2 * math.pi); c.restore(); fill_out(c, KIDM, 8)
    c.new_path(); c.save(); c.translate(0, -130); c.scale(1, 0.9); c.arc(0, 0, 75, 0, 2 * math.pi); c.restore(); c.set_source_rgb(*rgb("C9B0FF")); c.fill()
    for sg in (-1, 1):
        c.new_path(); c.move_to(sg * 60, -280); c.curve_to(sg * 70, -330, sg * 95, -350, sg * 110, -345); c.curve_to(sg * 100, -320, sg * 95, -295, sg * 90, -270); c.close_path(); fill_out(c, rgb("FFE9A0"), 5)
    for ex in (-48, 48):
        c.new_path(); c.save(); c.translate(ex, -200); c.scale(1, max(0.1, blink)); c.arc(0, 0, 36, 0, 2 * math.pi); c.restore(); fill_out(c, WHITE, 5)
        if blink > 0.3:
            c.new_path(); c.arc(ex + look[0] * 12, -195 + look[1] * 10, 19, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
            c.new_path(); c.arc(ex + look[0] * 12 - 6, -202 + look[1] * 10, 7, 0, 2 * math.pi); c.set_source_rgb(1, 1, 1); c.fill()
    if happy:
        c.new_path(); c.arc(0, -140, 26, 0.2, math.pi - 0.2); c.set_source_rgb(*OUT); c.set_line_width(7); c.stroke()
    elif mouth == "o":
        c.new_path(); c.arc(0, -130, 14, 0, 2 * math.pi); c.set_source_rgb(*rgb("4A1E5A")); c.fill()
    else:
        c.new_path(); c.arc(0, -115, 20, math.pi + 0.4, 2 * math.pi - 0.4); c.set_source_rgb(*OUT); c.set_line_width(6); c.stroke()
    if tears > 0:
        for sg in (-1, 1):
            ph = (t * 1.4 + (sg + 1) * 0.25) % 1
            c.new_path(); c.arc(sg * 52, -160 + ph * 90, 10 * tears, 0, 2 * math.pi); c.set_source_rgba(*TEAR, tears * (1 - ph)); c.fill()
    # Mini-Teddy im Arm (kaputt: Ohr ab, Riss)
    if bear > 0.01:
        c.save(); c.translate(40, -40); c.rotate(-0.2); c.scale(0.42 * bear, 0.42 * bear)
        brummel(c, 0, 0, 1.0, t, mouth="frown", rip=1.0, arm_l=-0.2, arm_r=0.6, blink=0.4)
        c.restore()
    # Arme
    for sg in (-1, 1):
        rrect(c, sg * 110 - 22, -150, 44, 100, 22); fill_out(c, KIDM, 6)
    c.restore()


# ------------------------------------------------------------------ Requisiten
def block(c, x, y, s, rot, col, letter):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    rrect(c, -45, -45, 90, 90, 12); fill_out(c, col, 6)
    text_out(c, letter, 0, 20, 58, WHITE, sw=6)
    c.restore()


def pillow(c, x, y, s, rot, col=rgb("FFE0EC")):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    c.new_path(); c.move_to(-90, -50); c.curve_to(-30, -70, 30, -70, 90, -50); c.curve_to(110, 0, 110, 0, 90, 50)
    c.curve_to(30, 70, -30, 70, -90, 50); c.curve_to(-110, 0, -110, 0, -90, -50); c.close_path(); fill_out(c, col, 6)
    c.restore()


def trash_bin(c, x, y, s=1.0, lid=0.0):
    c.save(); c.translate(x, y); c.scale(s, s)
    c.new_path(); c.move_to(-90, -260); c.line_to(90, -260); c.line_to(70, 0); c.line_to(-70, 0); c.close_path(); fill_out(c, rgb("8A93A6"), 7)
    for k in (-40, 0, 40):
        line(c, [(k, -230), (k * 0.85, -30)], 6, rgb("6B7385"))
    c.save(); c.translate(-100, -265); c.rotate(-1.2 * lid)
    rrect(c, 0, -22, 200, 26, 10); fill_out(c, rgb("6B7385"), 6)
    c.restore()
    c.restore()


def sew_desk(c, x=560):
    rrect(c, x - 360, FLOOR - 420, 720, 44, 12); fill_out(c, WOOD, 8)
    for lx in (x - 330, x + 300):
        rrect(c, lx, FLOOR - 380, 30, 380, 8); fill_out(c, WOOD2, 6)
    # Garnrolle
    rrect(c, x + 200, FLOOR - 520, 70, 100, 8); fill_out(c, rgb("E9565F"), 6)
    rrect(c, x + 190, FLOOR - 530, 90, 18, 6); fill_out(c, WOOD, 5); rrect(c, x + 190, FLOOR - 430, 90, 18, 6); fill_out(c, WOOD, 5)
    # Schere
    for sg in (-1, 1):
        c.new_path(); c.arc(x - 260 + sg * 26, FLOOR - 445, 18, 0, 2 * math.pi); c.set_source_rgb(*rgb("FF8A1F")); c.set_line_width(9); c.stroke()
    line(c, [(x - 250, FLOOR - 458), (x - 170, FLOOR - 500)], 7, GREY); line(c, [(x - 270, FLOOR - 458), (x - 170, FLOOR - 470)], 7, GREY)
    # Lampe
    line(c, [(x - 300, FLOOR - 420), (x - 260, FLOOR - 700), (x - 120, FLOOR - 760)], 12, rgb("4A4E66"))
    c.new_path(); c.move_to(x - 170, FLOOR - 800); c.line_to(x - 60, FLOOR - 780); c.line_to(x - 90, FLOOR - 700); c.close_path(); fill_out(c, rgb("4A90E2"), 6)


def needle(c, x, y, ang, t, thread_to=None):
    if thread_to:
        line(c, [(x, y), ((x + thread_to[0]) / 2, (y + thread_to[1]) / 2 + 60), thread_to], 4, rgb("E9565F"))
    c.save(); c.translate(x, y); c.rotate(ang)
    line(c, [(0, -50), (0, 50)], 6, rgb("DDE3EA"))
    c.new_path(); c.save(); c.translate(0, -40); c.scale(0.5, 1); c.arc(0, 0, 6, 0, 2 * math.pi); c.restore(); c.set_source_rgb(*OUT); c.set_line_width(2); c.stroke()
    c.restore()


# ------------------------------------------------------------------ captions
CAPTIONS_RAW = [
    "Was wäre, wenn dein *Kuscheltier* nachts *lebendig* wird?",
    "Bobs alter Teddy *Brummel* – mit nur *einem* *Knopfauge.*",
    "Um *Mitternacht* blinzelt Brummel… und *steht* *auf!*",
    "Leise zieht er ein winziges *Holzschwert.*",
    "Der *Kleiderschrank* knarrt – *gelbe* *Augen!*",
    "Ein *Schattenmonster* mit langen *Krallen!*",
    "*„Nicht* *mein* *Bob!“*",
    "*Kissen,* *Bauklötze* und ein *Laserschwert!*",
    "Gegen die Wand – eine *Naht* *reißt* *auf!*",
    "*Watte* rieselt… doch Brummel *steht* *wieder* *auf.*",
    "Er knipst das *Nachtlicht* an – das Monster *zerfällt!*",
    "Am *Morgen* liegt der Teddy *kaputt* am Boden.",
    "Mama will ihn *wegwerfen* – Bob hält ihn *fest!*",
    "Er *näht* ihn selbst – *schief,* aber mit *Liebe.*",
    "Nachts flüstert Brummel: *„Danke,* *Partner.“*",
    "Doch dann öffnet sich der *Schrank* *wieder…*",
    "Ein *Monsterkind:* „Kannst du *meinen* auch *reparieren?“*",
]
CAPTIONS = [(ST[i], ST[i + 1], txt) for i, txt in enumerate(CAPTIONS_RAW)]
IMPACTS = []
LAB = []
SCR = []   # Bildschirm-Ebene (Sprechblasen), nicht vom Kamera-Zoom betroffen


# ------------------------------------------------------------------ scenes
def S0(t, u, d):
    """Hook: Nacht, Bob schläft, Teddy-Auge leuchtet, Teddy setzt sich auf."""
    w, ui = [], []
    a1 = F(0, 0.42); a2 = F(0, 0.72)
    w.append(lambda c: attic(c, t, 1.0))
    w.append(lambda c: wardrobe(c, t=t))
    w.append(lambda c: nightstand(c, lamp=0.0, t=t))
    p = sleep_bob(w, t, u)
    sit = eback(prog(u, a2, a2 + 0.5))
    ui.append(lambda c: brummel(c, BEDX + 150, FLOOR - 300 + 10 * sit, 0.55, t, glow=prog(u, a1 - 0.3, a1 + 0.2), rot=lerp(-1.2, 0.0, sit),
                                look=(1, 0) if sit > 0.5 else (0, 0), mouth="grin" if u > a2 else "smile", blink=1.0 if u > a1 else 0.1))
    ui.append(lambda c: zzz(c, BEDX - 40, FLOOR - 620, t, 1 - prog(u, a2, a2 + 0.4)))
    LAB.append(lambda c: wobble_text(c, "ER LEBT!", 540, 1730, 150 * eback(prog(u, a2, a2 + 0.25)), YEL, t, sw=16) if u > a2 else
               text_out(c, "WAS WÄRE, WENN…", 540, 1730, 100 * pop_in(u, 0.0), WHITE, sw=14))
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0, 0, 0.1), 0.55), lambda c: flash(c, t, ST[0] + a1, 0.14, (0.7, 0.9, 1))],
                cam=dict(z=lerp(1.5, 1.15, eo(prog(u, 0, a2))) + 0.25 * eio(prog(u, a2, d)), fx=lerp(BEDX + 150, BEDX + 120, prog(u, 0, d)),
                         fy=lerp(FLOOR - 450, FLOOR - 420, prog(u, 0, d))))


def S1(t, u, d):
    """Abend: Bob kuschelt Brummel, Namensschild + Knopfauge-Pfeil."""
    w, ui = [], []
    na = F(1, 0.45); kn = F(1, 0.78)
    w.append(lambda c: attic(c, t, 0.35))
    w.append(lambda c: wardrobe(c, t=t))
    w.append(lambda c: nightstand(c, lamp=0.0, t=t))
    sq = 1 + 0.06 * math.sin(t * 6)
    p = bob(x=380, s=0.62, look=(0.6, 0.3), mouth="grin", ma=1.1, happy=True, blush=0.6, arm_l=1.1, arm_r=-1.1, sx=sq, sy=1 / sq)
    w.append(X(p))
    w.append(lambda c: brummel(c, 410, FLOOR - 120, 0.55, t, rot=0.15, blink=0.1 if u < na else 1.0, mouth="smile"))
    ui.append(lambda c: hearts_burst(c, t, ST[1] + 0.3, 420, 1100, 8))
    if u > na:
        SCR.append(lambda c: say(c, 700, 720, "BRUMMEL", pop_in(u, na), tail=(-0.6, 1), size=72, col=rgb("FFF3B0")))
    if u > kn:
        q = pop_in(u, kn)
        SCR.append(lambda c: (line(c, [(700, 1000), (560, 1090)], 10, YEL, q), text_out(c, "1 Knopfauge!", 760, 970, 64 * q, YEL, sw=10)))
    LAB.append(lambda c: wobble_text(c, "MEIN TEDDY!", 540, 1730, 140 * eback(prog(u, 0.2, 0.45)), PINK, t, sw=16))
    return dict(world=w, ui=ui, cam=dict(z=lerp(1.05, 1.35, eio(prog(u, 0.3, kn + 0.5))), fx=lerp(480, 470, eio(prog(u, 0, d))), fy=lerp(1100, 1180, eio(prog(u, 0.3, kn + 0.5)))))


def S2(t, u, d):
    """Mitternacht: Uhr schlägt 12, Brummel blinzelt und steht auf."""
    w, ui = [], []
    mi = F(2, 0.35); bl = V(2, 10.2); ua = V(2, 11.42)
    hour = lerp(11.75, 12.0, eio(prog(u, 0.0, mi)))
    w.append(lambda c: attic(c, t, 1.0))
    w.append(lambda c: wardrobe(c, t=t))
    w.append(lambda c: wall_clock(c, 700, 720, t, hour, 1.0, 0.9))
    w.append(lambda c: cuckoo(c, 700, 720, eback(prog(u, mi, mi + 0.3)) * (1 - prog(u, mi + 1.4, mi + 1.7)), t))
    p = sleep_bob(w, t, u)
    stand = eback(prog(u, ua, ua + 0.45))
    blink = 1.0 if u < bl else (0.1 if (u - bl) % 0.5 < 0.15 else 1.0)
    ui.append(lambda c: brummel(c, BEDX + 150, FLOOR - 300 - 40 * stand, 0.55, t, glow=0.4, blink=blink, look=(0.6, 0) if u > bl else (0, 0),
                                arm_l=lerp(-0.4, -2.6, stand), arm_r=lerp(0.4, 2.6, stand), mouth="grin" if u > ua else "o"))
    ui.append(lambda c: zzz(c, BEDX - 40, FLOOR - 620, t))
    if u > mi:
        SCR.append(lambda c: wobble_text(c, "BONG!", 800, 640, 100 * pop_in(u, mi) * (1 - prog(u, mi + 1.5, mi + 1.8)), WHITE, t, sw=12))
    LAB.append(lambda c: wobble_text(c, "AUFGESTANDEN!", 540, 1730, 120 * eback(prog(u, ua, ua + 0.25)), YEL, t, sw=16) if u > ua else
               wobble_text(c, "MITTERNACHT!", 540, 1730, 130 * eback(prog(u, mi, mi + 0.25)), WHITE, t, sw=16) if u > mi else
               text_out(c, "00:00", 540, 1730, 120 * pop_in(u, 0.0), YEL, sw=14))
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0, 0, 0.1), 0.5)],
                cam=dict(z=lerp(1.25, 1.0, eio(prog(u, 0, mi))) + 0.35 * eio(prog(u, bl - 0.3, ua)), fx=lerp(700, BEDX + 150, eio(prog(u, mi + 0.4, bl))),
                         fy=lerp(760, FLOOR - 470, eio(prog(u, mi + 0.4, bl)))))


def S3(t, u, d):
    """Brummel klettert vom Bett und zieht das Holzschwert."""
    w, ui = [], []
    kl = F(3, 0.2); sw_ = F(3, 0.65)
    w.append(lambda c: attic(c, t, 1.0))
    w.append(lambda c: wardrobe(c, t=t))
    w.append(lambda c: nightstand(c, t=t))
    sleep_bob(w, t, u)
    q = eio(prog(u, kl, sw_ - 0.3))
    # Sprung vom Bett: Bogen
    bx = lerp(BEDX + 150, BEDX + 360, q); by = lerp(FLOOR - 340, FLOOR + 40, q) - 260 * math.sin(math.pi * q)
    tip = u < sw_ - 0.3 and u > kl
    pb = dict(look=(1, 0.3), mouth="o" if tip else "grin", sword=eback(prog(u, sw_, sw_ + 0.3)), sword_ang=lerp(0.8, -0.4, eo(prog(u, sw_, sw_ + 0.4))),
              arm_r=lerp(0.4, -2.2, eo(prog(u, sw_, sw_ + 0.4))), arm_l=-0.8, leg_l=0.4 * math.sin(t * 12) * tip, leg_r=-0.4 * math.sin(t * 12) * tip,
              glow=0.3, brow=-0.6 if u > sw_ else 0.0)
    ui.append(lambda c: brummel(c, bx, by, 0.6, t, **pb))
    if u > sw_:
        ui.append(lambda c: [sparkle(c, bx + 90 + 60 * math.cos(t * 4 + k * 2), by - 330 + 50 * math.sin(t * 4 + k * 2), 18) for k in range(3)])
    if tip:
        ui.append(lambda c: text_out(c, "tapp tapp", bx + 160, by - 80, 46, WHITE, 0.8, sw=8))
    LAB.append(lambda c: wobble_text(c, "BEREIT!", 540, 1730, 150 * eback(prog(u, sw_, sw_ + 0.25)), GOLD, t, sw=18) if u > sw_ else
               text_out(c, "PSSST…", 540, 1730, 120 * pop_in(u, 0.05), WHITE, sw=14))
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0, 0, 0.1), 0.5)],
                cam=dict(z=lerp(1.1, 1.45, eio(prog(u, sw_ - 0.5, sw_ + 0.4))), fx=lerp(BEDX + 200, BEDX + 360, eio(prog(u, 0, sw_))),
                         fy=lerp(FLOOR - 420, FLOOR - 260, eio(prog(u, 0, sw_)))))


def S4(t, u, d):
    """Schrank knarrt, gelbe Augen."""
    w, ui = [], []
    kn = F(4, 0.3); au = F(4, 0.62)
    w.append(lambda c: attic(c, t, 1.0))
    op = 0.25 * eo(prog(u, kn, kn + 0.8))
    w.append(lambda c: wardrobe(c, t=t, open_=op, eyes=eo(prog(u, au, au + 0.4)), shake=0.4 * (kn < u < kn + 0.9)))
    w.append(lambda c: nightstand(c, t=t))
    sleep_bob(w, t, u)
    ui.append(lambda c: brummel(c, 660, FLOOR + 40, 0.6, t, look=(1, -0.3), mouth="o" if u > au else "smile", sword=1.0, sword_ang=-0.4,
                                arm_r=-2.2 if u < au else -1.0, arm_l=-0.8, brow=0.6 if u > au else 0, glow=0.3))
    if kn < u < au + 0.3:
        SCR.append(lambda c: wobble_text(c, "KNARRZ…", 640, 660, 90 * pop_in(u, kn), rgb("C9B0FF"), t, sw=12))
    LAB.append(lambda c: wobble_text(c, "AUGEN!!!", 540, 1730, 150 * eback(prog(u, au, au + 0.25)), EYEY, t, sw=18) if u > au else
               text_out(c, "DER SCHRANK…", 540, 1730, 110 * pop_in(u, 0.05), WHITE, sw=14))
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0, 0, 0.1), 0.65)],
                cam=dict(z=lerp(1.0, 1.5, eio(prog(u, kn, au + 0.4))), fx=lerp(700, WARD, eio(prog(u, kn, au + 0.4))), fy=lerp(1150, FLOOR - 560, eio(prog(u, kn, au + 0.4)))))


def S5(t, u, d):
    """Schattenmonster kriecht heraus."""
    w, ui = [], []
    kr = F(5, 0.25); kl = F(5, 0.75)
    w.append(lambda c: attic(c, t, 1.0))
    w.append(lambda c: wardrobe(c, t=t, open_=lerp(0.25, 1.0, eo(prog(u, 0, kr))), eyes=1.0))
    w.append(lambda c: nightstand(c, t=t))
    sleep_bob(w, t, u)
    rise = eo(prog(u, kr - 0.4, kl))
    ui.append(lambda c: beast(c, lerp(WARD, 820, rise), FLOOR + 30, 0.9, t, rise=max(0.02, rise), swipe=0.5 * prog(u, kl, kl + 0.4), roar=prog(u, kl, kl + 0.3), look=(-1, 0.4)))
    ui.append(lambda c: brummel(c, 560, FLOOR + 40, 0.6, t, look=(1, -1), mouth="o", sword=1.0, sword_ang=0.3, arm_r=-0.9, arm_l=-0.6,
                                es=None, brow=0.8, glow=0.3, leg_l=0.05 * math.sin(t * 40), rot=-0.05) if False else
              brummel(c, 560 + 4 * math.sin(t * 40), FLOOR + 40, 0.6, t, look=(1, -1), mouth="o", sword=1.0, sword_ang=0.3, arm_r=-0.9, arm_l=-0.6, brow=0.8, glow=0.3))
    LAB.append(lambda c: wobble_text(c, "KRALLEN!", 540, 1730, 150 * eback(prog(u, kl, kl + 0.25)), rgb("C9B0FF"), t, sw=18) if u > kl else
               wobble_text(c, "RIESIG!", 540, 1730, 150 * eback(prog(u, kr, kr + 0.25)), rgb("C9B0FF"), t, sw=18) if u > kr else None)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.05, 0, 0.12), 0.75)],
                cam=dict(z=lerp(1.4, 0.85, eio(prog(u, 0, kl))), fx=lerp(WARD, 700, eio(prog(u, 0, kl))), fy=lerp(FLOOR - 560, 1050, eio(prog(u, 0, kl))),
                         rot=0.02 * math.sin(t * 30) * (u > kl)))


def S6(t, u, d):
    """Brummel springt dazwischen: Nicht mein Bob!"""
    w, ui = [], []
    sp = F(6, 0.2); ni = F(6, 0.5)
    w.append(lambda c: attic(c, t, 1.0))
    w.append(lambda c: wardrobe(c, t=t, open_=1.0, eyes=1.0))
    sleep_bob(w, t, u)
    w.append(lambda c: beast(c, 860, FLOOR + 30, 0.85, t, swipe=0.2, roar=0.4 + 0.3 * math.sin(t * 3), look=(-1, 0.5)))
    j = eo(prog(u, sp, ni))
    bx = lerp(560, 640, j); by = FLOOR + 40 - 300 * math.sin(math.pi * j)
    ui.append(lambda c: brummel(c, bx, by, 0.7, t, look=(1, -0.5), mouth="shout" if u > ni else "grin", sword=1.0, sword_ang=-0.2,
                                arm_r=-2.6, arm_l=-1.8 if u > ni else -0.8, brow=-1.0, glow=0.5, leg_l=-0.3 * (j < 1), leg_r=0.3 * (j < 1)))
    if u > ni:
        SCR.append(lambda c: say(c, 540, 700, "NICHT MEIN BOB!", pop_in(u, ni), tail=(0.1, 1), size=76, col=rgb("FFF3B0")))
    LAB.append(lambda c: wobble_text(c, "HELD!", 540, 1730, 170 * eback(prog(u, ni, ni + 0.25)), GOLD, t, sw=18) if u > ni else
               wobble_text(c, "HOPP!", 540, 1730, 150 * eback(prog(u, sp, sp + 0.25)), WHITE, t, sw=18))
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.05, 0, 0.12), 0.6), lambda c: flash(c, t, ST[6] + ni, 0.12, (1, 1, 0.7))],
                cam=dict(z=lerp(0.95, 1.3, eio(prog(u, sp, ni + 0.3))), fx=lerp(700, 620, eio(prog(u, sp, ni))), fy=lerp(1050, FLOOR - 380, eio(prog(u, sp, ni + 0.3)))))


def S7(t, u, d):
    """Kampf: Kissen, Bauklötze, Taschenlampen-Laserschwert."""
    w, ui = [], []
    ki = F(7, 0.22); ba = F(7, 0.45); la = F(7, 0.72)
    w.append(lambda c: attic(c, t, 1.0))
    w.append(lambda c: wardrobe(c, t=t, open_=1.0))
    hurt = max(prog(u, ki + 0.35, ki + 0.5) * (1 - prog(u, ki + 0.8, ki + 1.0)), prog(u, la + 0.25, la + 0.4))
    w.append(lambda c: beast(c, 840 + 30 * math.sin(t * 6), FLOOR + 30, 0.85, t, swipe=0.5 + 0.5 * math.sin(t * 5), roar=0.5 + 0.5 * hurt, hurt=hurt, look=(-1, 0.5)))
    hop = abs(math.sin(t * 9)) * 60
    phase_fl = u > la
    pb = dict(look=(1, -0.5), mouth="shout", brow=-1.0, glow=0.5,
              pillow=1.0 if u < ki + 0.2 else 0.0, arm_r=-2.6 if u < ki + 0.2 else (-1.6 if not phase_fl else -1.9),
              sword=0.0, flash_k=eo(prog(u, la, la + 0.25)) if phase_fl else 0.0, flash_ang=0.6 + 0.25 * math.sin(t * 6),
              leg_l=0.4 * math.sin(t * 18), leg_r=-0.4 * math.sin(t * 18))
    ui.append(lambda c: brummel(c, 380, FLOOR + 40 - hop, 0.65, t, **pb))
    # Kissen fliegt
    q = prog(u, ki + 0.15, ki + 0.45)
    if 0 < q < 1:
        ui.append(lambda c: pillow(c, lerp(430, 760, q), lerp(1250, 900, q) - 120 * math.sin(math.pi * q), 0.9, q * 6))
    if u > ki + 0.45 and u < ki + 1.0:
        SCR.append(lambda c: wobble_text(c, "PAFF!", 760, 680, 110 * pop_in(u, ki + 0.45), WHITE, t, sw=12))
    # Bauklötze
    for k, (col, L) in enumerate(((RED, "A"), (BLUE, "B"), (GREEN, "C"))):
        tq = prog(u, ba + k * 0.18, ba + k * 0.18 + 0.4)
        if 0 < tq < 1:
            ui.append((lambda col_, L_, tq_, k_: lambda c: block(c, lerp(420, 800, tq_), lerp(1200, 820 + k_ * 70, tq_) - 150 * math.sin(math.pi * tq_), 0.9, tq_ * 8, col_, L_))(col, L, tq, k))
    if ba + 0.3 < u < la:
        SCR.append(lambda c: wobble_text(c, "BONK!", 780, 680, 100 * pop_in(u, ba + 0.4), YEL, t, sw=12))
    if phase_fl:
        SCR.append(lambda c: wobble_text(c, "ZSCHUUU!", 600, 660, 100 * pop_in(u, la + 0.1), rgb("9FFFFF"), t, sw=12))
    LAB.append(lambda c: wobble_text(c, "LASERSCHWERT!", 540, 1730, 125 * eback(prog(u, la, la + 0.25)), rgb("9FFFFF"), t, sw=16) if u > la else
               wobble_text(c, "BAUKLÖTZE!", 540, 1730, 140 * eback(prog(u, ba, ba + 0.25)), YEL, t, sw=16) if u > ba else
               wobble_text(c, "KISSEN-ATTACKE!", 540, 1730, 120 * eback(prog(u, ki, ki + 0.25)), PINK, t, sw=16))
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.05, 0, 0.12), 0.5), lambda c: flash(c, t, ST[7] + la, 0.12, (0.7, 1, 1))],
                cam=dict(z=0.95 + 0.05 * math.sin(u * 2), fx=620 + 20 * math.sin(t * 3), fy=1080, rot=0.015 * math.sin(t * 4)))


def S8(t, u, d):
    """Monster schleudert Brummel gegen die Wand, Naht reißt."""
    w, ui = [], []
    sc_ = F(8, 0.22); hit = F(8, 0.45); ri = V(8, 33.42)
    w.append(lambda c: attic(c, t, 1.0))
    w.append(lambda c: wardrobe(c, t=t, open_=1.0))
    w.append(lambda c: beast(c, 820, FLOOR + 30, 0.85, t, swipe=eio(prog(u, sc_ - 0.2, sc_ + 0.2)), roar=0.8, look=(-1, 0.2)))
    q = eio(prog(u, sc_, hit))
    bx = lerp(560, 130, q); by = lerp(FLOOR + 40, FLOOR - 520, q) - 120 * math.sin(math.pi * q)
    if u > hit:
        slide = eio(prog(u, hit + 0.3, ri + 0.4))
        by = lerp(FLOOR - 520, FLOOR + 40, slide); bx = 130
    rot = lerp(0, -4 * math.pi, q) if u < hit else (math.pi / 2 * (1 - eio(prog(u, hit + 0.3, ri + 0.4))))
    ui.append(lambda c: brummel(c, bx, by, 0.6, t, rot=rot, look=(0, 0), mouth="o", rip=eback(prog(u, ri, ri + 0.3)), blink=0.3 if u > hit else 1.0,
                                arm_l=-1.5, arm_r=1.5, sword=0.0))
    if u > hit:
        ui.append(lambda c: (wobble_text(c, "KRACH!", 260, 820, 120 * pop_in(u, hit) * (1 - prog(u, ri, ri + 0.2)), WHITE, t, sw=12),
                             [star(c, 130 + 90 * math.cos(t * 5 + k * 2.1), 880 + 40 * math.sin(t * 5 + k * 2.1), 20, t * 3, YEL) for k in range(3)] if u < ri else None))
    if u > ri:
        ui.append(lambda c: wobble_text(c, "RATSCH!", 380, 1000, 120 * pop_in(u, ri), RED, t, sw=14))
    LAB.append(lambda c: wobble_text(c, "DIE NAHT!", 540, 1730, 150 * eback(prog(u, ri, ri + 0.25)), RED, t, sw=18) if u > ri else
               wobble_text(c, "AUTSCH!", 540, 1730, 150 * eback(prog(u, hit, hit + 0.25)), WHITE, t, sw=18) if u > hit else None)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.05, 0, 0.12), 0.6), lambda c: flash(c, t, ST[8] + hit, 0.12)],
                cam=dict(z=lerp(0.95, 1.25, eio(prog(u, hit, ri + 0.3))), fx=lerp(600, 260, eio(prog(u, sc_, ri))), fy=lerp(1080, FLOOR - 380, eio(prog(u, hit, ri + 0.5)))))


def S9(t, u, d):
    """Watte rieselt, Brummel steht wieder auf."""
    w, ui = [], []
    up = V(9, 36.56)
    w.append(lambda c: attic(c, t, 1.0))
    w.append(lambda c: nightstand(c, t=t))
    stand = eback(prog(u, up, up + 0.8))
    wob = 0.15 * math.sin(t * 7) * (1 - prog(u, up + 0.8, up + 1.4))
    ui.append(lambda c: brummel(c, 300, FLOOR + 40, 0.75, t, rot=lerp(1.2, wob, stand), mouth="frown" if u < up else "grin", rip=1.0,
                                tears=0.9 * (1 - prog(u, up, up + 0.6)), blink=0.5 if u < up else 1.0, brow=-0.8 if u > up else 0.6,
                                arm_l=-0.4, arm_r=lerp(0.6, -2.4, stand), sword=prog(u, up + 0.3, up + 0.6), sword_ang=-0.3, look=(1, -0.3), glow=0.5 * stand))
    ui.append(lambda c: fluff(c, t, ST[9] + 0.1, 270, FLOOR - 160, 12))
    w.append(lambda c: beast(c, 1020, FLOOR + 30, 0.75, t, swipe=0.2, roar=0.3, look=(-1, 0.6)))
    LAB.append(lambda c: wobble_text(c, "NIEMALS AUFGEBEN!", 540, 1730, 105 * eback(prog(u, up + 0.3, up + 0.55)), GOLD, t, sw=16) if u > up + 0.3 else
               text_out(c, "WATTE…", 540, 1730, 110 * pop_in(u, 0.05), WHITE, sw=14))
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.05, 0.05, 0.2), 0.75 - 0.25 * stand)],
                cam=dict(z=lerp(1.5, 1.2, eio(prog(u, up, up + 1.0))), fx=lerp(310, 420, eio(prog(u, up, d))), fy=lerp(FLOOR - 250, FLOOR - 330, eio(prog(u, up, up + 1.0)))))


def S10(t, u, d):
    """Nachtlicht an – Monster zerfällt zu Staub."""
    w, ui = [], []
    kn = V(10, 39.9); st = V(10, 41.0); zf = V(10, 42.0)
    lamp = eo(prog(u, kn, kn + 0.4))
    w.append(lambda c: attic(c, t, 1.0 - 0.35 * lamp))
    w.append(lambda c: wardrobe(c, t=t, open_=1.0 - 0.8 * prog(u, zf + 0.4, d)))
    w.append(lambda c: nightstand(c, lamp=0.0, t=t))
    dis = eio(prog(u, st, zf + 0.6))
    w.append(lambda c: beast(c, 880, FLOOR + 30, 0.85, t, swipe=0.6 * (1 - lamp), roar=0.3 + 0.7 * lamp, hurt=lamp, dissolve=dis, look=(-1, 0)))
    climb = eio(prog(u, 0.0, kn - 0.3))
    bx = lerp(460, NSX - 30, climb); by = lerp(FLOOR + 40, FLOOR - 230, climb) - 60 * math.sin(math.pi * climb)
    ui.append(lambda c: brummel(c, bx, by, 0.48, t, rip=1.0, look=(0, -1) if u < kn else (1, 0), mouth="grin" if u > st else "frown",
                                arm_r=-2.8 if u > kn - 0.3 else -1.2, arm_l=-0.5, brow=-0.8, glow=0.6))
    ui.append(lambda c: nightlight(c, NSX, FLOOR - 230, lamp, t))
    if u > kn - 0.1 and u < st:
        ui.append(lambda c: wobble_text(c, "KLICK!", NSX, 1080, 100 * pop_in(u, kn - 0.1), YEL, t, sw=12))
    if u > st:
        ui.append(lambda c: wobble_text(c, "PUFF!", 880, 700, 130 * pop_in(u, st + 0.3), rgb("E8E0FF"), t, sw=14))
    LAB.append(lambda c: wobble_text(c, "ZU STAUB!", 540, 1730, 150 * eback(prog(u, st, st + 0.25)), YEL, t, sw=18) if u > st else
               wobble_text(c, "LICHT AN!", 540, 1730, 150 * eback(prog(u, kn, kn + 0.25)), YEL, t, sw=18) if u > kn else
               text_out(c, "LETZTE KRAFT…", 540, 1730, 105 * pop_in(u, 0.05), WHITE, sw=14))
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.05, 0, 0.12), 0.6 * (1 - lamp)), lambda c: flash(c, t, ST[10] + kn, 0.25, (1, 0.95, 0.6))],
                cam=dict(z=lerp(1.25, 0.95, eio(prog(u, kn, st + 0.5))), fx=lerp(NSX - 40, 720, eio(prog(u, kn, st + 0.5))), fy=lerp(FLOOR - 420, 1050, eio(prog(u, kn, st + 0.5)))))


def S11(t, u, d):
    """Morgen: Bob findet den kaputten Teddy."""
    w, ui = [], []
    fi = F(11, 0.4); ka = F(11, 0.65)
    w.append(lambda c: attic(c, t, 0.0, 1.0))
    w.append(lambda c: wardrobe(c, t=t))
    w.append(lambda c: nightstand(c, t=t))
    w.append(lambda c: bed(c))
    kneel = eo(prog(u, fi, fi + 0.5))
    p = bob(x=lerp(260, 520, eo(prog(u, 0, fi))), y=FLOOR + 60 + 40 * kneel, s=0.62, look=(0.6, 0.8), mouth="o" if u < ka else "frown", ma=1.2,
            es=1.0 if u < fi else 1.4, brow=0.8 if u < ka else -0.8, tears=prog(u, ka, ka + 0.6), tt=t, arm_l=-0.4, arm_r=lerp(0.3, 0.9, kneel))
    if u < fi:
        walk(p, u, 12, 0.4)
    w.append(X(p))
    w.append(lambda c: brummel(c, 740, FLOOR + 90, 0.55, t, rot=1.45, rip=1.0, blink=0.1, mouth="frown"))
    w.append(lambda c: floor_fluff(c, 700, FLOOR + 110))
    LAB.append(lambda c: wobble_text(c, "BRUMMEL?!", 540, 1730, 140 * eback(prog(u, ka, ka + 0.25)), TEAR, t, sw=16) if u > ka else
               text_out(c, "AM MORGEN…", 540, 1730, 105 * pop_in(u, 0.05), WHITE, sw=14))
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0, 0, 0.15), 0.35 * prog(u, ka, d))],
                cam=dict(z=lerp(1.0, 1.4, eio(prog(u, fi, d))), fx=lerp(480, 640, eio(prog(u, fi, d))), fy=lerp(1080, FLOOR - 300, eio(prog(u, fi, d)))))


def S12(t, u, d):
    """Mama mit Mülleimer, Bob drückt Brummel fest."""
    w, ui = [], []
    we = F(12, 0.28); dr = F(12, 0.62)
    w.append(lambda c: attic(c, t, 0.0, 1.0))
    w.append(lambda c: wardrobe(c, t=t))
    lid = eo(prog(u, we - 0.2, we + 0.3))
    pm = mama(x=830, s=0.72, mirror=True, look=(-1, 0.3), mouth="line" if u < dr else "o", ma=1.0, es=1.0 if u < dr else 1.4,
              arm_l=-0.5, arm_r=-1.4 if u < dr else -0.6, brow=None)
    w.append(X(pm))
    w.append(lambda c: trash_bin(c, 640, FLOOR + 30, 0.9, lid))
    hug = eo(prog(u, dr - 0.2, dr + 0.3))
    sq = 1 + 0.06 * math.sin(t * 7) * hug
    p = bob(x=lerp(400, 300, hug), s=0.6, look=(1, 0) if u < dr else (0.3, 0.3), mouth="frown" if u < dr else "line", ma=1.2, brow=-0.8,
            tears=0.6, tt=t, arm_l=lerp(-0.3, 1.1, hug), arm_r=lerp(0.6, -1.1, hug), sx=sq, sy=1 / sq)
    w.append(X(p))
    bx = lerp(520, p["x"] + 30, hug); by = lerp(FLOOR - 160, FLOOR - 120, hug)
    w.append(lambda c: brummel(c, bx, by, 0.5, t, rot=lerp(0.6, 0.15, hug), rip=1.0, blink=0.1, mouth="frown"))
    if u > we - 0.2:
        SCR.append(lambda c: say(c, 740, 680, "Weg damit!", pop_in(u, we - 0.1) * (1 - prog(u, dr, dr + 0.2)), tail=(0.1, 1), size=62))
    if u > dr:
        SCR.append(lambda c: say(c, 470, 700, "NEIN! Er ist MEINER!", pop_in(u, dr + 0.1), tail=(-0.2, 1), size=58, col=rgb("FFE0EC")))
        ui.append(lambda c: hearts_burst(c, t, ST[12] + dr + 0.3, 320, 1100, 8))
    LAB.append(lambda c: wobble_text(c, "GANZ FEST!", 540, 1730, 150 * eback(prog(u, dr, dr + 0.25)), PINK, t, sw=18) if u > dr else
               wobble_text(c, "MAMA?!", 540, 1730, 150 * eback(prog(u, we, we + 0.25)), MAMA, t, sw=18))
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.95, 1.2, eio(prog(u, dr - 0.3, dr + 0.6))), fx=lerp(600, 420, eio(prog(u, dr - 0.3, dr + 0.6))), fy=lerp(1080, 1100, eio(prog(u, dr, d)))))


def S13(t, u, d):
    """Bob näht Brummel – schief, mit Liebe."""
    w, ui = [], []
    sch = V(13, 51.66); li = V(13, 52.44)
    w.append(lambda c: attic(c, t, 0.15, 0.8))
    w.append(lambda c: sew_desk(c, 560))
    sewn = prog(u, 0.2, sch)
    p = bob(x=330, y=FLOOR + 20, s=0.6, look=(1, 0.6), mouth="line" if u < li else "grin", ma=1.0, brow=-0.6 if u < li else None, happy=u > li,
            arm_l=-0.6, arm_r=-1.6 + 0.4 * math.sin(t * 8) * (u < sch), blush=0.4 * prog(u, li, li + 0.4))
    w.append(X(p))
    bxx, byy = 600, FLOOR - 420
    w.append(lambda c: brummel(c, bxx, byy, 0.55, t, rot=-0.1, rip=1.0, sewn=sewn, blink=0.1, mouth="smile" if u > li else "frown"))
    nx = 560 + 30 * math.sin(t * 8) * (u < sch); ny = byy - 90 + 30 * math.cos(t * 8) * (u < sch)
    ui.append(lambda c: needle(c, nx, ny, 0.6, t, thread_to=(770, FLOOR - 480)))
    if u > sch:
        SCR.append(lambda c: wobble_text(c, "SCHIEF…", 800, 680, 90 * pop_in(u, sch) * (1 - prog(u, li, li + 0.2)), WHITE, t, sw=10))
    if u > li:
        ui.append(lambda c: hearts_burst(c, t, ST[13] + li, 590, 1000, 12))
    LAB.append(lambda c: wobble_text(c, "MIT LIEBE!", 540, 1730, 150 * eback(prog(u, li, li + 0.25)), PINK, t, sw=18) if u > li else
               text_out(c, "NÄHEN…", 540, 1730, 110 * pop_in(u, 0.05), WHITE, sw=14))
    return dict(world=w, ui=ui, cam=dict(z=lerp(1.05, 1.25, eio(prog(u, 0, sch))) - 0.15 * eio(prog(u, li, d)), fx=lerp(520, 560, eio(prog(u, 0, d))), fy=lerp(1050, FLOOR - 580, eio(prog(u, 0, sch)))))


def S14(t, u, d):
    """Nächste Nacht: Danke, Partner."""
    w, ui = [], []
    fl = F(14, 0.35); da = V(14, 56.32)
    w.append(lambda c: attic(c, t, 1.0))
    w.append(lambda c: wardrobe(c, t=t))
    w.append(lambda c: nightstand(c, lamp=0.35, t=t))
    p = sleep_bob(w, t, u, eyes_open=0.1, smile=True, blush=0.3)
    ui.append(lambda c: brummel(c, BEDX + 120, FLOOR - 300, 0.55, t, rot=-0.15, sewn=1.0, rip=1.0, look=(-1, 0), mouth="smile", wink=prog(u, da + 0.6, da + 0.8),
                                glow=0.4, blush=0.5, arm_l=-1.1 * prog(u, fl, fl + 0.4)))
    if u > da - 0.1:
        SCR.append(lambda c: say(c, 600, 700, "Danke, Partner.", pop_in(u, da - 0.1), tail=(-0.3, 1), size=62, col=rgb("FFF3B0")))
    ui.append(lambda c: zzz(c, BEDX - 60, FLOOR - 620, t, 0.8))
    if u > da:
        ui.append(lambda c: heart(c, BEDX + 20 + 20 * math.sin(t * 2), FLOOR - 640 - 30 * prog(u, da, d), max(0.01, 0.9 * pop_in(u, da + 0.3))))
    LAB.append(lambda c: wobble_text(c, "PARTNER!", 540, 1730, 150 * eback(prog(u, da, da + 0.25)), GOLD, t, sw=18) if u > da else
               text_out(c, "NÄCHSTE NACHT…", 540, 1730, 100 * pop_in(u, 0.05), WHITE, sw=14))
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0, 0, 0.1), 0.45)],
                cam=dict(z=lerp(1.0, 1.45, eio(prog(u, 0, da + 0.5))), fx=lerp(540, BEDX + 80, eio(prog(u, 0, da))), fy=lerp(1080, FLOOR - 470, eio(prog(u, 0, da)))))


def S15(t, u, d):
    """Schranktür öffnet sich wieder."""
    w, ui = [], []
    op = F(15, 0.45)
    w.append(lambda c: attic(c, t, 1.0))
    o = 0.45 * eio(prog(u, op - 0.4, d))
    w.append(lambda c: wardrobe(c, t=t, open_=o, eyes=0.0, shake=0.2 * (u > op - 0.4)))
    w.append(lambda c: nightstand(c, lamp=0.35, t=t))
    sleep_bob(w, t, u, smile=True)
    ui.append(lambda c: brummel(c, BEDX + 120, FLOOR - 300, 0.55, t, rot=-0.15, sewn=1.0, rip=1.0, look=(1, 0) if u > op - 0.6 else (-1, 0),
                                mouth="o" if u > op else "smile", blink=1.0, brow=0.8 if u > op else 0, glow=0.4))
    if u > op - 0.4:
        SCR.append(lambda c: wobble_text(c, "QUIIIETSCH…", 640, 680, 80 * pop_in(u, op - 0.4), rgb("C9B0FF"), t, sw=12))
    LAB.append(lambda c: wobble_text(c, "OH NEIN…", 540, 1730, 150 * eback(prog(u, op, op + 0.25)), RED, t, sw=18) if u > op else
               text_out(c, "DOCH DANN…", 540, 1730, 110 * pop_in(u, 0.05), WHITE, sw=14))
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.05, 0, 0.12), 0.7)],
                cam=dict(z=lerp(1.0, 1.4, eio(prog(u, 0, d))), fx=lerp(600, WARD, eio(prog(u, 0, d))), fy=lerp(1080, FLOOR - 500, eio(prog(u, 0, d)))))


def S16(t, u, d):
    """Twist: Monsterkind mit kaputtem Teddy."""
    w, ui = [], []
    he = F(16, 0.25); te = F(16, 0.45); ka = V(16, 64.4)
    w.append(lambda c: attic(c, t, 1.0))
    w.append(lambda c: wardrobe(c, t=t, open_=lerp(0.45, 0.8, eo(prog(u, 0, he)))))
    w.append(lambda c: nightstand(c, lamp=0.35, t=t))
    q = eo(prog(u, 0.1, he + 0.6))
    mx = lerp(WARD, 760, q)
    sit_up = eo(prog(u, ka + 0.3, ka + 0.9))
    p = bob(x=BEDX - 60, y=FLOOR - 250, s=0.5, sit=1.0, blink=lerp(0.1, 1.0, prog(u, te, te + 0.3)), mouth="o" if u < ka + 1.4 else "grin", ma=1.2,
            es=1.0 + 0.4 * prog(u, te, te + 0.3), look=(1, 0.2), head_rot=0, arm_l=-0.3, arm_r=0.3)
    w.append(lambda c: bed(c))
    w.append(X(p))
    w.append(lambda c: blanket(c))
    ui.append(lambda c: brummel(c, BEDX + 160, FLOOR - 300, 0.55, t, sewn=1.0, rip=1.0, look=(1, 0.3), mouth="o" if u < ka + 1.4 else "grin",
                                sword=1.0 - prog(u, ka + 0.6, ka + 1.0), sword_ang=-0.3, arm_r=-1.6, brow=0.6, glow=0.4))
    ui.append(lambda c: monster_kid(c, mx + 6 * math.sin(t * 9) * (q < 1), FLOOR + 40 - abs(math.sin(t * 9)) * 15 * (q < 1), 0.62, t,
                                    look=(-1, -0.2), mouth="sad", tears=0.8, bear=pop_in(u, te - 0.2) if u > te - 0.2 else 0.0))
    if u > ka - 0.1:
        SCR.append(lambda c: say(c, 540, 740, ["Kannst du meinen", "auch reparieren?"], pop_in(u, ka - 0.1), tail=(0.5, 1), size=58, col=rgb("E9DDFF")))
    if u > ka + 1.4:
        ui.append(lambda c: hearts_burst(c, t, ST[16] + ka + 1.4, 600, 1250, 10, spread=200))
    LAB.append(lambda c: wobble_text(c, "EIN MONSTERKIND?!", 540, 1730, 105 * eback(prog(u, he, he + 0.25)), KIDM, t, sw=16) if u > he else
               text_out(c, "…UND…", 540, 1730, 110 * pop_in(u, 0.05), WHITE, sw=14))
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.05, 0, 0.12), 0.5)],
                cam=dict(z=lerp(1.3, 0.95, eio(prog(u, 0, he + 0.6))) + 0.2 * eio(prog(u, ka, ka + 1.0)), fx=lerp(WARD, 600, eio(prog(u, 0, he + 0.6))),
                         fy=lerp(FLOOR - 400, 1150, eio(prog(u, 0, he + 0.6)))))


def S17(t, u, d):
    w, ui = [], []
    schreib = V(17, 68.54)
    folge = V(17, 69.94)
    w.append(lambda c: attic(c, t, 1.0))
    kq = prog(u, 0, 0.3)

    def endcard(c):
        c.set_source_rgba(0.04, 0.04, 0.12, 0.75 * kq); c.paint()
        s1 = max(0.001, eback(prog(u, 0.05, 0.35)))
        text_out(c, "Hättest DU gern einen", 540, 480, 66 * s1, WHITE)
        text_out(c, "BESCHÜTZER?", 540, 620, 120 * s1, YEL, sw=18)
        s2 = max(0.001, eback(prog(u, 0.4, 0.7)))
        p = bob(x=400, y=1180, s=0.5 * s2, look=(1, -0.2), mouth="grin", ma=1.2, happy=True, arm_l=-2.2, arm_r=2.2, blush=0.4)
        p["y"] -= abs(math.sin(t * 6)) * 30
        draw_bob(c, p)
        brummel(c, 700, 1180 - abs(math.sin(t * 6 + 1)) * 30, 0.6 * s2, t, sewn=1.0, rip=1.0, mouth="grin", arm_l=-2.4, arm_r=2.4, sword=1.0, sword_ang=-0.5)
        s3 = max(0.001, eback(prog(u, schreib, schreib + 0.3)))
        text_out(c, "Schreib's in die Kommentare!", 540, 1300, 56 * s3, YEL)
        s4 = max(0.001, eback(prog(u, folge, folge + 0.3)))
        pul = 1 + 0.06 * math.sin(max(0, u - folge - 0.3) * 8)
        c.save(); c.translate(540, 1440); c.scale(s4 * pul, s4 * pul)
        rrect(c, -330, -75, 660, 150, 75); fill_out(c, RED, 8)
        c.restore()
        text_out(c, "+ Folge Bob", 540, 1465, 72 * s4 * pul, WHITE, sw=10)
    return dict(world=w, ui=ui, cam=dict(z=1.0), post=[endcard])


FNS = [S0, S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16, S17]
IMPACTS += [(FA(0, 0.72), 0.3), (FA(2, 0.35), 0.3), (VA(2, 11.42), 0.3), (FA(5, 0.75), 0.6), (FA(6, 0.5), 0.4),
            (FA(7, 0.22) + 0.45, 0.4), (FA(7, 0.45) + 0.4, 0.4), (FA(7, 0.72), 0.4), (FA(8, 0.45), 0.7), (VA(8, 33.42), 0.3),
            (VA(10, 41.0), 0.6), (FA(12, 0.62), 0.2), (FA(15, 0.45), 0.3)]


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
        os.makedirs("stills34", exist_ok=True)
        for ts in sys.argv[2:]:
            render_png(float(ts), f"stills34/f_{float(ts):05.2f}.png")
    elif sys.argv[1] == "st":
        print(ST, DUR)
    else:
        render_range(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
