#!/usr/bin/env python3
"""Was wäre, wenn dein Regenschirm dich bei jedem Windstoß in eine andere Stadt fliegt? (>60 s)

Neu: Flug am Schirm (`flyer`, `umb68`, `wind_gust`), Kanalstadt mit bunten Häusern, Bogenbrücke,
Pfählen + Gondel + Gondoliere (`canal_city`, `gondola`, `gondolier`, `oar`), verschneiter Berggipfel
mit Gipfelfahne (`peak`), Bergziege (`goat`, auch mit eigenem Schirm), Insel mit Palmen + rauchendem
Vulkan (`island`, `palm`, `volcano`), Riesen-Ventilator (`big_fan`), Schatzkarte (`treasure_map`),
Goldtruhe (`gold_chest`), Panorama-Heimflug (`panorama`), Kakao-Tassen mit Dampf (`cocoa`).
Twist: am nächsten Morgen steht die Bergziege mit eigenem Regenschirm vor der Tür."""
import sys, os, math, random, subprocess
import cairo
import bob as B
from bob import (W, H, FPS, FLOOR, rgb, clamp, lerp, prog, eo, ei, eio, eback, bob, walk, draw_bob,
                 sparkle, heart, text_out, rrect, fill_out, line, background, head_pos, hearts_burst,
                 star, coin, OUT, WHITE, YEL, GOLD, GOLD2, GREEN, GREY, RED, BLUE, PINK, FONT, SKIN)
from bob14 import say, pop_in, wobble_text
from bob25 import lerp_c
from bob35 import snowfall
from bob40 import rainfall, rain_street, puddle, splash
from bob41 import speed_lines, draw_mama, MAMA
from bob44 import roofs_below, glow
from bob42 import cloud_sea
from bob60 import kevin, hand, KEV, WOOD, WOOD2, sky, cloud
from bob62 import confetti, thought
from bob63 import porch, ring_fx
from bob64 import rays_bg

try:
    from vo68_segments import SEGS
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


def FA(i, f):
    return ST[i] + F(i, f)


def V(i, v):
    return VO_DELAY + (v - SEGS[i][0])


def VA(i, v):
    return ST[i] + V(i, v)


def D(p):
    return lambda c: draw_bob(c, p)


UMB = rgb("FFD23F"); UMB2 = rgb("FF8FB1")
WATER = rgb("3FA7C9"); WATER2 = rgb("2A7FA8")
SNOW = rgb("F4F8FF"); SNOW2 = rgb("C9D8EE"); ROCK = rgb("8C93A8")
SAND = rgb("F6D98B"); SEA = rgb("27B3C9"); SEA2 = rgb("1B7FA6")
PALM = rgb("9A6B3F"); LEAF = rgb("3DBB5A"); LEAF2 = rgb("2A8F44")
GOAT = rgb("F2EFE8"); GOAT2 = rgb("C8BFAE"); HORN = rgb("A08A6A")
PAPER = rgb("F3E2B3")
HOUSES = [rgb("FF9F80"), rgb("FFD27F"), rgb("9BD4C4"), rgb("F7B2C8"), rgb("C5B4F0"), rgb("FFC07A")]
STRIPE = rgb("2B3A67")


# ------------------------------------------------------------------ Schirm + Flug
def umb68(c, x, y, s, rot=0.0, col=UMB, open_=1.0, flip=0.0):
    """Regenschirm. (x, y) = Mitte der Schirm-Unterkante; Griff hängt 330*s darunter.
    flip = 0..1 stülpt den Schirm im Wind nach oben."""
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    line(c, [(0, -10), (0, 330), (30, 372), (62, 340)], 15, OUT)
    line(c, [(0, -10), (0, 330), (30, 372), (62, 340)], 7, rgb("8B4A2B"))
    w = 300 * max(0.15, open_)
    hgt = 260 * open_ * (1 - 2 * flip)
    c.new_path(); c.move_to(-w, 0)
    c.curve_to(-w, -hgt, w, -hgt, w, 0)
    for k in range(4, 0, -1):
        x1 = -w + (k - 1) * w / 2; x0 = -w + k * w / 2
        c.curve_to(x0 - w * 0.12, -40 * (1 - 2 * flip), x1 + w * 0.12, -40 * (1 - 2 * flip), x1, 0)
    c.close_path(); fill_out(c, col, 9)
    # Streifen
    for k in (-1, 1):
        c.new_path(); c.move_to(k * w * 0.5, -6); c.curve_to(k * w * 0.5, -hgt * 0.6, k * w * 0.2, -hgt * 0.75, 0, -hgt * 0.74)
        c.set_source_rgba(1, 1, 1, 0.45); c.set_line_width(16); c.stroke()
    c.new_path(); c.arc(0, -hgt * 0.75 - 10, 16, 0, 2 * math.pi); fill_out(c, col, 5)
    c.restore()


def hold_umb(c, p, s, rot=0.0, col=UMB, flip=0.0, side=1):
    hx, hy = hand(p, side)
    L = 340 * s
    ox = hx + math.sin(rot) * L; oy = hy - math.cos(rot) * L
    umb68(c, ox, oy, s, rot, col, 1.0, flip)


def flyer(x, y, s, t, scared=0.0, body=None, mirror=False, **kw):
    """Figur hängt mit der rechten Hand am Schirm, Beine baumeln."""
    d = dict(x=x, y=y, s=s, t=t, arm_r=2.72, arm_l=-0.9 - 0.6 * math.sin(t * 7) * scared - 0.4,
             leg_l=0.35 * math.sin(t * 8), leg_r=-0.35 * math.sin(t * 8 + 0.7),
             mouth="o" if scared > 0.5 else "grin", ma=1.1, es=1.0 + 0.3 * scared, brow=0.6 * scared,
             look=(0.3, 0.6) if scared > 0.5 else (0.6, -0.2), mirror=mirror)
    if body is not None:
        d["body"] = body
    d.update(kw)
    return bob(**d)


def draw_flyer(c, p, t, us=0.62, rot=None, col=UMB, flip=0.0, kevin_=False):
    r = -0.12 + 0.06 * math.sin(t * 3) if rot is None else rot
    if kevin_:
        draw_bob(c, p)
    else:
        draw_bob(c, p)
    hold_umb(c, p, us * p["s"] / 0.58, r, col, flip)


def wind_gust(c, t, k, y0=900, dirn=1, a=1.0, n=7, seed=3, spread=700):
    """Geschwungene Windlinien mit Kringeln; k = 0..1 Fortschritt über den Bildschirm."""
    if a <= 0.01:
        return
    r = random.Random(seed)
    c.set_line_cap(cairo.LINE_CAP_ROUND)
    for i in range(n):
        yy = y0 + r.uniform(-spread / 2, spread / 2)
        ph = r.uniform(0, 0.5)
        q = k * 1.6 - ph
        if q < -0.2 or q > 1.3:
            continue
        xx = -300 + q * 1700
        if dirn < 0:
            xx = W - xx
        ln = r.uniform(260, 460)
        c.new_path(); c.move_to(xx - dirn * ln, yy + 30 * math.sin(t * 3 + i))
        c.curve_to(xx - dirn * ln * 0.5, yy - 40, xx - dirn * ln * 0.3, yy + 40, xx, yy)
        rr = r.uniform(26, 46)
        c.arc(xx, yy - rr, rr, math.pi / 2, math.pi / 2 + dirn * 1.6 * math.pi) if dirn > 0 else c.arc_negative(xx, yy - rr, rr, math.pi / 2, math.pi / 2 - 1.6 * math.pi)
        c.set_source_rgba(1, 1, 1, 0.8 * a * clamp(1.3 - q)); c.set_line_width(12); c.stroke()


# ------------------------------------------------------------------ Kanalstadt
def canal_house(c, x, w, h, col, base, k):
    rrect(c, x - w / 2, base - h, w, h + 300, 0); fill_out(c, col, 7)
    # Dach-Gesims
    rrect(c, x - w / 2 - 14, base - h - 26, w + 28, 30, 6); fill_out(c, lerp_c(col, OUT, 0.3), 6)
    for row in range(int((h - 120) // 170)):
        yy = base - h + 60 + row * 170
        for cx in (x - w * 0.25, x + w * 0.25):
            c.new_path(); c.move_to(cx - 30, yy + 110); c.line_to(cx - 30, yy + 30); c.arc(cx, yy + 30, 30, math.pi, 2 * math.pi)
            c.line_to(cx + 30, yy + 110); c.close_path(); fill_out(c, rgb("3D5A80") if (row + k) % 3 else rgb("FFE9A8"), 5)
            line(c, [(cx - 44, yy + 112), (cx + 44, yy + 112)], 8, WHITE)
        if row == 1:
            rrect(c, x - w * 0.42, yy + 112, w * 0.84, 18, 4); fill_out(c, rgb("E9E2D6"), 5)
            for fx in range(5):
                c.new_path(); c.arc(x - w * 0.36 + fx * w * 0.18, yy + 106, 13, 0, 2 * math.pi); fill_out(c, [RED, PINK, YEL][fx % 3], 3)
    # Tür zum Wasser
    c.new_path(); c.move_to(x - 40, base + 10); c.line_to(x - 40, base - 90); c.arc(x, base - 90, 40, math.pi, 2 * math.pi); c.line_to(x + 40, base + 10)
    c.close_path(); fill_out(c, WOOD2, 5)


def canal_city(c, t, off=0.0, wind=0.0):
    sky(c, rgb("8FD3FF"), rgb("FFF1D6"))
    c.new_path(); c.arc(880 - off * 0.05, 250, 90, 0, 2 * math.pi); c.set_source_rgb(*rgb("FFE066")); c.fill()
    for k in range(4):
        cloud(c, (k * 420 + t * 30 * (1 + 4 * wind) - off * 0.2) % 1900 - 400, 180 + (k % 2) * 110, 1.0)
    base = FLOOR - 40
    # Bogenbrücke hinten
    c.save()
    bx = 540 - off * 0.5
    c.new_path(); c.move_to(bx - 520, base - 230); c.curve_to(bx - 200, base - 330, bx + 200, base - 330, bx + 520, base - 230)
    c.line_to(bx + 520, base - 170); c.line_to(bx + 300, base - 170); c.curve_to(bx + 200, base - 330, bx - 200, base - 330, bx - 300, base - 170)
    c.line_to(bx - 520, base - 170); c.close_path(); fill_out(c, rgb("E9D8BE"), 7)
    for k in range(-4, 5):
        rrect(c, bx + k * 100 - 10, base - 300 - 10 * (1 - abs(k) / 4), 20, 40, 4); fill_out(c, rgb("E9D8BE"), 4)
    c.restore()
    # Häuserzeilen links + rechts (verschoben mit off)
    k0 = int(math.floor(off / 300)) - 4
    for k in range(k0, k0 + 11):
        hx = k * 300 - off + 150
        if 180 < hx < 900:
            continue
        hh = 700 + 160 * ((k * 7) % 3)
        canal_house(c, hx, 290, hh, HOUSES[k % 6], base, k)
    # Wasser
    g = cairo.LinearGradient(0, base, 0, base + 900)
    g.add_color_stop_rgb(0, *WATER); g.add_color_stop_rgb(1, *WATER2)
    c.rectangle(-3000, base, W + 6000, 3000); c.set_source(g); c.fill()
    line(c, [(-3000, base), (W + 3000, base)], 7)
    for row in range(8):
        yy = base + 50 + row * 70
        for k in range(-4, 10):
            xx = k * 220 + ((t * 60 + row * 70) % 220) - off * (0.6 + row * 0.05)
            xx = (xx + 4000) % 2400 - 700
            c.new_path(); c.move_to(xx, yy); c.curve_to(xx + 30, yy - 14, xx + 60, yy - 14, xx + 90, yy)
            c.set_source_rgba(1, 1, 1, 0.5); c.set_line_width(5); c.stroke()
    # Pfähle
    for k in range(-3, 8):
        px = k * 480 + 120 - off * 0.9
        if -300 < px < 1400:
            rrect(c, px - 16, base - 220, 32, 320, 8); fill_out(c, WHITE, 6)
            for j in range(4):
                rrect(c, px - 16, base - 200 + j * 70, 32, 30, 0); c.set_source_rgb(*rgb("2E6FD8")); c.fill()
            c.new_path(); c.arc(px, base - 230, 20, 0, 2 * math.pi); fill_out(c, GOLD, 5)


def gondola(c, x, y, s, rock=0.0):
    c.save(); c.translate(x, y); c.rotate(rock); c.scale(s, s)
    c.new_path(); c.move_to(-560, -120); c.curve_to(-420, 40, 420, 40, 560, -160)
    c.curve_to(520, -60, 400, -20, 360, -40); c.line_to(-360, -40); c.curve_to(-420, -30, -500, -60, -560, -120)
    c.close_path(); fill_out(c, rgb("1F1F2E"), 9)
    # Bug-Zier
    c.new_path(); c.move_to(520, -150); c.line_to(600, -250); c.line_to(560, -160); c.line_to(610, -200); c.line_to(560, -120); c.close_path()
    fill_out(c, GOLD, 5)
    rrect(c, -330, -70, 660, 26, 8); fill_out(c, rgb("B23A48"), 5)
    line(c, [(-300, -20), (300, -20)], 5, GOLD, 0.9)
    c.restore()


def straw_hat(c, x, y, s, rot=0.0):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    c.new_path(); c.save(); c.scale(1, 0.3); c.arc(0, 0, 180, 0, 2 * math.pi); c.restore(); fill_out(c, rgb("F2CF6B"), 7)
    rrect(c, -100, -90, 200, 90, 30); fill_out(c, rgb("F2CF6B"), 7)
    rrect(c, -100, -40, 200, 30, 4); fill_out(c, RED, 5)
    c.restore()


def gondolier(x, y, s, t, **kw):
    d = dict(x=x, y=y, s=s, t=t, body=rgb("F4F4F4")); d.update(kw)
    return bob(**d)


def draw_gondolier(c, p):
    draw_bob(c, p)
    # Streifen über den Körper (geclippt auf Körperbereich grob)
    s = p["s"]; m = -1 if p["mirror"] else 1
    bx, by = p["x"], p["y"] - 240 * s
    c.save(); c.new_path(); c.save(); c.translate(bx, by); c.scale(118 * s, 150 * s); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); c.clip()
    for k in range(-3, 4):
        c.rectangle(bx - 200 * s, by + k * 52 * s, 400 * s, 24 * s); c.set_source_rgba(*STRIPE, 0.9); c.fill()
    c.restore()
    hx, hy = head_pos(p)
    straw_hat(c, hx, hy - 120 * s, s * 0.85, p.get("head_rot", 0) * m)


def oar(c, x, y, s, rot):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    line(c, [(0, -480), (0, 420)], 20, OUT); line(c, [(0, -480), (0, 420)], 11, WOOD)
    c.new_path(); c.move_to(-34, 380); c.line_to(34, 380); c.line_to(26, 560); c.line_to(-26, 560); c.close_path(); fill_out(c, WOOD, 6)
    c.restore()


# ------------------------------------------------------------------ Berg
def peak(c, t, night=0.0, wind=0.0):
    top = lerp_c(rgb("7FC8FF"), rgb("4A5A9A"), night); bot = lerp_c(rgb("E8F4FF"), rgb("A8B4D8"), night)
    sky(c, top, bot)
    # ferne Gipfel
    for layer, (col, base_y, hh, sc, seed) in enumerate(((rgb("AFC0DE"), FLOOR - 250, 650, 1.0, 2), (rgb("93A6CC"), FLOOR - 120, 520, 1.3, 5))):
        r = random.Random(seed)
        c.new_path(); c.move_to(-1200, base_y + 400)
        xx = -1200
        pts = []
        while xx < W + 1300:
            pk = r.uniform(0.6, 1.0) * hh
            pts.append((xx + 220 * sc, base_y - pk)); xx += 440 * sc
        for px, py in pts:
            c.line_to(px - 220 * sc, base_y + 60); c.line_to(px, py)
        c.line_to(W + 1300, base_y + 400); c.close_path()
        fill_out(c, lerp_c(col, rgb("5A6690"), night * 0.5), 6)
        for px, py in pts:
            c.new_path(); c.move_to(px, py); c.line_to(px - 90 * sc, py + 130 * sc); c.line_to(px - 30 * sc, py + 110 * sc)
            c.line_to(px + 20 * sc, py + 150 * sc); c.line_to(px + 90 * sc, py + 130 * sc); c.close_path()
            c.set_source_rgb(*lerp_c(SNOW, SNOW2, night)); c.fill()
    # Gipfel-Kuppe
    c.new_path(); c.move_to(-1500, FLOOR + 900); c.line_to(-600, FLOOR + 250); c.curve_to(-100, FLOOR - 30, 300, FLOOR - 50, 540, FLOOR - 40)
    c.curve_to(800, FLOOR - 50, 1200, FLOOR - 20, 1700, FLOOR + 300); c.line_to(2600, FLOOR + 900); c.close_path()
    fill_out(c, lerp_c(SNOW, SNOW2, night * 0.7), 8)
    for xx, yy, ww in ((-220, FLOOR + 220, 120), (1180, FLOOR + 240, 150), (300, FLOOR + 300, 90)):
        c.new_path(); c.move_to(xx - ww, yy + 60); c.line_to(xx, yy - 30); c.line_to(xx + ww, yy + 60); c.close_path(); fill_out(c, ROCK, 6)
    # Gipfelfahne
    fx = 930
    line(c, [(fx, FLOOR - 40), (fx, FLOOR - 470)], 14)
    wv = math.sin(t * 8) * (10 + 30 * wind)
    c.new_path(); c.move_to(fx, FLOOR - 470); c.curve_to(fx + 80, FLOOR - 480 + wv, fx + 140, FLOOR - 440 - wv, fx + 210, FLOOR - 450 + wv)
    c.line_to(fx + 210, FLOOR - 350 + wv); c.curve_to(fx + 140, FLOOR - 340 - wv, fx + 80, FLOOR - 380 + wv, fx, FLOOR - 370); c.close_path()
    fill_out(c, RED, 6)
    if night > 0.01:
        c.rectangle(-3000, -3000, W + 6000, H + 6000); c.set_source_rgba(0.1, 0.15, 0.4, 0.22 * night); c.fill()


def goat(c, x, y, s, t, look=(-1, 0), blink=1.0, chew=0.0, flip=False, bleat=0.0, umb=0.0, happy=False, hop=0.0):
    """Bergziege; (x, y) = Bodenpunkt Körpermitte. flip=False schaut nach links."""
    c.save(); c.translate(x, y - hop); c.scale(-s if flip else s, s)
    # Beine
    for lx, ph in ((-110, 0), (-60, 1.5), (90, 0.8), (140, 2.3)):
        sw = 10 * math.sin(t * 10 + ph) * (hop > 1)
        line(c, [(lx, -170), (lx + sw, -10)], 26, OUT); line(c, [(lx, -170), (lx + sw, -10)], 14, GOAT2)
        rrect(c, lx + sw - 18, -22, 36, 24, 6); fill_out(c, rgb("4A3B2A"), 4)
    # Körper
    rrect(c, -170, -330, 360, 190, 90); fill_out(c, GOAT, 8)
    for k in range(5):
        c.new_path(); c.arc(-110 + k * 60, -320, 30, math.pi, 2 * math.pi); c.set_source_rgba(*GOAT2, 0.5); c.set_line_width(5); c.stroke()
    # Schwanz
    c.new_path(); c.move_to(185, -310); c.line_to(235, -350 + 12 * math.sin(t * 9)); c.line_to(190, -280); c.close_path(); fill_out(c, GOAT, 6)
    # Hals + Kopf
    c.save(); c.translate(-150, -320); c.rotate(-0.15 + 0.05 * math.sin(t * 2))
    rrect(c, -60, -170, 110, 200, 50); fill_out(c, GOAT, 8)
    # Hörner
    for hx in (-30, 20):
        c.new_path(); c.move_to(hx, -250); c.curve_to(hx + 40, -370, hx + 140, -380, hx + 150, -300)
        c.set_source_rgb(*OUT); c.set_line_width(30); c.stroke()
        c.new_path(); c.move_to(hx, -250); c.curve_to(hx + 40, -370, hx + 140, -380, hx + 150, -300)
        c.set_source_rgb(*HORN); c.set_line_width(18); c.stroke()
    # Ohr
    c.new_path(); c.save(); c.translate(40, -220); c.rotate(0.5 + 0.1 * math.sin(t * 5)); c.scale(70, 26); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); fill_out(c, GOAT, 6)
    # Kopf
    c.new_path(); c.move_to(-40, -300); c.curve_to(30, -320, 60, -250, 40, -190); c.curve_to(20, -120, -60, -80, -130, -100)
    c.curve_to(-180, -115, -170, -170, -120, -200); c.curve_to(-90, -230, -90, -290, -40, -300); c.close_path(); fill_out(c, GOAT, 8)
    # Bart
    c.new_path(); c.move_to(-110, -100); c.line_to(-90, -20 + 10 * math.sin(t * 6) * chew); c.line_to(-70, -95); c.close_path(); fill_out(c, rgb("E6DFD0"), 5)
    # Auge
    if happy:
        c.new_path(); c.arc(-30, -225, 22, math.pi * 1.1, math.pi * 1.9); c.set_source_rgb(*OUT); c.set_line_width(7); c.stroke()
    else:
        c.new_path(); c.save(); c.translate(-30, -230); c.scale(28, 28 * max(0.1, blink)); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); fill_out(c, rgb("FFE08A"), 5)
        if blink > 0.3:
            rrect(c, -30 + look[0] * 8 - 14, -236 + look[1] * 6, 28, 12, 6); c.set_source_rgb(*OUT); c.fill()
    # Nase + Maul
    c.new_path(); c.arc(-145, -150, 8, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
    if bleat > 0.05:
        c.new_path(); c.save(); c.translate(-125, -112); c.scale(24, 20 * bleat + 4); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); fill_out(c, rgb("7A2E3A"), 5)
    else:
        c.new_path(); c.move_to(-150, -118); c.curve_to(-130, -105 + 6 * chew * math.sin(t * 12), -110, -110, -95, -118)
        c.set_source_rgb(*OUT); c.set_line_width(6); c.stroke()
    c.restore()
    c.restore()
    if umb > 0.01:
        # Schirm im Maul/Huf: rosa Schirm über dem Kopf
        hx = x + (-150 - 60) * s * (-1 if flip else 1)
        umb68(c, hx, y - hop - 900 * s, 0.75 * s * umb, 0.1 * math.sin(t * 2) * (-1 if flip else 1), UMB2)


def goat_head(x, y, s, flip=False):
    m = -1 if flip else 1
    return x + m * (-150 - 80) * s, y - (320 + 200) * s


# ------------------------------------------------------------------ Insel
def palm(c, x, base, s, t, lean=0.2, shake=0.0, coconuts=3):
    c.save(); c.translate(x, base); c.scale(s, s)
    n = 9
    pts = []
    for k in range(n + 1):
        q = k / n
        pts.append((math.sin(q * 1.2) * 420 * lean + shake * 14 * math.sin(t * 30) * q, -q * 900))
    for k in range(n):
        (x0, y0), (x1, y1) = pts[k], pts[k + 1]
        w = 60 - k * 3
        c.save(); c.translate(x0, y0); c.rotate(math.atan2(x1 - x0, -(y1 - y0)))
        rrect(c, -w / 2, -105, w, 110, 18); fill_out(c, PALM if k % 2 else lerp_c(PALM, OUT, 0.15), 6)
        c.restore()
    tx, ty = pts[-1]
    for k in range(7):
        an = -math.pi / 2 + (k - 3) * 0.55 + 0.08 * math.sin(t * 2 + k) + shake * 0.2 * math.sin(t * 25 + k)
        L = 360
        ex = tx + math.cos(an) * L; ey = ty + math.sin(an) * L * 0.5 + 160 * abs(math.cos(an))
        c.new_path(); c.move_to(tx, ty)
        c.curve_to(tx + math.cos(an) * L * 0.5, ty + math.sin(an) * L * 0.5 - 90, ex - math.cos(an) * 60, ey - 40, ex, ey)
        c.curve_to(ex - math.cos(an) * 120, ey + 20, tx + math.cos(an) * L * 0.4, ty + 30, tx, ty)
        c.close_path(); fill_out(c, LEAF if k % 2 else LEAF2, 6)
    for k in range(coconuts):
        c.new_path(); c.arc(tx - 40 + k * 40, ty + 40, 30, 0, 2 * math.pi); fill_out(c, rgb("6B4A2A"), 5)
    c.restore()
    return x + tx * s, base + ty * s


def volcano(c, x, base, s, t, smoke=1.0, glow_a=0.6):
    c.save(); c.translate(x, base); c.scale(s, s)
    c.new_path(); c.move_to(-700, 0); c.line_to(-150, -620); c.line_to(150, -620); c.line_to(700, 0); c.close_path(); fill_out(c, rgb("7B6A6A"), 8)
    c.new_path(); c.move_to(-150, -620); c.line_to(-80, -560); c.line_to(-30, -610); c.line_to(40, -550); c.line_to(150, -620); c.close_path()
    c.set_source_rgb(*rgb("FF6B3D")); c.fill()
    glow(c, 0, -620, 260, (1, 0.5, 0.2), glow_a)
    for k in range(6):
        q = ((t * 0.25 + k / 6) % 1)
        r = 60 + q * 160
        c.new_path(); c.arc(math.sin(q * 5 + k) * 60 + q * 200, -660 - q * 700, r, 0, 2 * math.pi)
        c.set_source_rgba(0.55, 0.55, 0.6, 0.75 * (1 - q) * smoke); c.fill()
    c.restore()


def island(c, t, off=0.0, wind=0.0):
    sky(c, rgb("6FD6FF"), rgb("FFF3C8"))
    c.new_path(); c.arc(200, 230, 100, 0, 2 * math.pi); c.set_source_rgb(*rgb("FFE066")); c.fill()
    for k in range(3):
        cloud(c, (k * 520 + t * 25 * (1 + 4 * wind)) % 1800 - 300, 160 + (k % 2) * 120, 0.9)
    volcano(c, 760 - off * 0.2, FLOOR - 160, 0.9, t)
    # Meer
    g = cairo.LinearGradient(0, FLOOR - 200, 0, FLOOR + 800)
    g.add_color_stop_rgb(0, *SEA); g.add_color_stop_rgb(1, *SEA2)
    c.rectangle(-3000, FLOOR - 200, W + 6000, 3000); c.set_source(g); c.fill()
    for row in range(4):
        yy = FLOOR - 170 + row * 40
        for k in range(-4, 10):
            xx = (k * 200 + t * 40 + row * 90 - off * 0.3) % 2400 - 700
            c.new_path(); c.move_to(xx, yy); c.curve_to(xx + 25, yy - 10, xx + 50, yy - 10, xx + 75, yy)
            c.set_source_rgba(1, 1, 1, 0.55); c.set_line_width(5); c.stroke()
    # Sandstrand
    c.new_path(); c.move_to(-2000, FLOOR + 1400); c.line_to(-2000, FLOOR - 40); c.curve_to(-600, FLOOR - 90, 1400, FLOOR - 90, 3000, FLOOR - 40)
    c.line_to(3000, FLOOR + 1400); c.close_path(); fill_out(c, SAND, 8)
    r = random.Random(7)
    for k in range(30):
        c.new_path(); c.arc(r.uniform(-400, 1500), r.uniform(FLOOR, FLOOR + 600), r.uniform(3, 7), 0, 2 * math.pi); c.set_source_rgba(*rgb("D9B565"), 0.8); c.fill()


def big_fan(c, x, base, s, t, spin=0.0, on=0.0, flip=False):
    c.save(); c.translate(x, base); c.scale(-s if flip else s, s)
    c.new_path(); c.save(); c.scale(1, 0.3); c.arc(0, 0, 180, 0, 2 * math.pi); c.restore(); fill_out(c, rgb("5A6478"), 8)
    rrect(c, -30, -560, 60, 560, 20); fill_out(c, rgb("8E9AAE"), 7)
    c.save(); c.translate(0, -760)
    c.new_path(); c.arc(0, 0, 300, 0, 2 * math.pi); fill_out(c, rgb("DDE3EE"), 9)
    c.save(); c.rotate(spin)
    for k in range(3):
        c.save(); c.rotate(k * 2 * math.pi / 3)
        c.new_path(); c.move_to(0, 0); c.curve_to(80, -80, 90, -250, 10, -270); c.curve_to(-70, -250, -60, -90, 0, 0); c.close_path()
        fill_out(c, rgb("4CC9F0") if on < 0.5 else rgb("7FE0FF"), 6)
        c.restore()
    c.restore()
    if on > 0.5:
        c.new_path(); c.arc(0, 0, 270, 0, 2 * math.pi); c.set_source_rgba(1, 1, 1, 0.35); c.fill()
    for k in range(12):
        an = k / 12 * math.pi * 2
        line(c, [(0, 0), (math.cos(an) * 295, math.sin(an) * 295)], 4, OUT, 0.6)
    for r in (120, 210, 295):
        c.new_path(); c.arc(0, 0, r, 0, 2 * math.pi); c.set_source_rgba(*OUT, 0.7); c.set_line_width(5); c.stroke()
    c.new_path(); c.arc(0, 0, 50, 0, 2 * math.pi); fill_out(c, RED, 6)
    c.restore()
    rrect(c, -90, -140, 180, 80, 14); fill_out(c, rgb("2D3142"), 6)
    for k in range(3):
        c.new_path(); c.arc(-50 + k * 50, -100, 16, 0, 2 * math.pi); fill_out(c, [GREEN, YEL, RED][k] if on > 0.5 and k == 2 else WHITE, 4)
    c.restore()
    return x + (-1 if flip else 1) * 0, base - 760 * s


def treasure_map(c, x, y, s, rot=0.0, k=1.0, t=0.0):
    if k <= 0.01:
        return
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s * k, s * k)
    c.new_path(); c.move_to(-260, -180); c.line_to(260, -190); c.line_to(250, 180); c.line_to(-250, 190); c.close_path(); fill_out(c, PAPER, 8)
    c.new_path(); c.move_to(-120, -40); c.curve_to(-160, -130, 40, -150, 60, -70); c.curve_to(160, -60, 180, 80, 60, 100)
    c.curve_to(-60, 130, -160, 60, -120, -40); c.close_path(); fill_out(c, rgb("BFE3A0"), 5)
    c.new_path(); c.move_to(-200, 140)
    c.curve_to(-120, 60, -60, 120, 0, 40); c.curve_to(30, 0, 60, 40, 80, 20)
    c.set_source_rgb(*RED); c.set_line_width(7); c.set_dash([18, 12]); c.stroke(); c.set_dash([])
    line(c, [(60, -5), (110, 45)], 14, RED); line(c, [(110, -5), (60, 45)], 14, RED)
    text_out(c, "GOLD", -40, -110, 48, rgb("8B5A2B"), sw=0)
    c.restore()


def gold_chest(c, x, y, s, open_k=0.0, t=0.0):
    c.save(); c.translate(x, y); c.scale(s, s)
    if open_k > 0.05:
        glow(c, 0, -160, 320, (1, 0.85, 0.3), 0.9 * open_k)
        for k in range(7):
            coin(c, -110 + k * 36, -170 - 20 * math.sin(k * 1.7), 26, t * 2 + k) if True else None
    rrect(c, -160, -170, 320, 170, 16); fill_out(c, rgb("8B5A2B"), 8)
    line(c, [(-160, -100), (160, -100)], 10, GOLD)
    c.save(); c.translate(-160, -170); c.rotate(-1.9 * open_k)
    c.new_path(); c.move_to(0, 0); c.curve_to(0, -100, 320, -100, 320, 0); c.close_path(); fill_out(c, rgb("8B5A2B"), 8)
    c.restore()
    rrect(c, -20, -150, 40, 44, 6); fill_out(c, GOLD, 5)
    c.restore()


# ------------------------------------------------------------------ Heimflug / Zuhause
def panorama(c, t, off):
    """Blick von oben beim Heimflug: Meer -> Berge -> Kanäle -> Dächer. off = Scroll."""
    sky(c, rgb("FF9E6B"), rgb("FFE3A8"))
    c.new_path(); c.arc(540, 720, 160, 0, 2 * math.pi); c.set_source_rgba(*rgb("FFD45E"), 0.9); c.fill()
    base = FLOOR + 80
    c.save(); c.translate(-off, 0)
    # Meer
    c.rectangle(-800, base, 1900, 2000); c.set_source_rgb(*SEA); c.fill()
    for k in range(14):
        xx = -700 + k * 130; c.new_path(); c.move_to(xx, base + 80 + (k % 3) * 60); c.curve_to(xx + 25, base + 70, xx + 50, base + 70, xx + 75, base + 80 + (k % 3) * 60)
        c.set_source_rgba(1, 1, 1, 0.6); c.set_line_width(5); c.stroke()
    palm(c, -200, base + 40, 0.35, t, 0.3)
    # Berge
    for k in range(5):
        px = 1100 + k * 330
        c.new_path(); c.move_to(px - 260, base + 60); c.line_to(px, base - 420 - (k % 2) * 120); c.line_to(px + 260, base + 60); c.close_path(); fill_out(c, rgb("93A6CC"), 7)
        c.new_path(); c.move_to(px, base - 420 - (k % 2) * 120); c.line_to(px - 80, base - 300 - (k % 2) * 120); c.line_to(px + 80, base - 300 - (k % 2) * 120); c.close_path()
        c.set_source_rgb(*SNOW); c.fill()
    c.rectangle(1000, base + 40, 1800, 2000); c.set_source_rgb(*rgb("7BCB6A")); c.fill()
    # Kanäle
    c.rectangle(2700, base + 40, 1800, 2000); c.set_source_rgb(*WATER); c.fill()
    for k in range(6):
        hx = 2800 + k * 260
        rrect(c, hx - 100, base - 300 - (k % 3) * 80, 200, 340 + (k % 3) * 80, 0); fill_out(c, HOUSES[k % 6], 6)
    # Dächer zuhause
    c.rectangle(4400, base + 40, 2500, 2000); c.set_source_rgb(*rgb("7BCB6A")); c.fill()
    for k in range(8):
        hx = 4500 + k * 280
        rrect(c, hx - 110, base - 260, 220, 300, 0); fill_out(c, HOUSES[(k + 2) % 6], 6)
        c.new_path(); c.move_to(hx - 135, base - 260); c.line_to(hx, base - 380); c.line_to(hx + 135, base - 260); c.close_path(); fill_out(c, rgb("B5655A"), 6)
    c.restore()


def cocoa(c, x, y, s, t, col=RED, steam=1.0):
    c.save(); c.translate(x, y); c.scale(s, s)
    rrect(c, -50, -110, 100, 110, 16); fill_out(c, col, 6)
    c.new_path(); c.arc(60, -58, 28, -1.4, 1.4); c.set_source_rgb(*OUT); c.set_line_width(12); c.stroke()
    c.new_path(); c.save(); c.translate(0, -108); c.scale(44, 12); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); c.set_source_rgb(*rgb("7A4A2A")); c.fill()
    heart(c, 0, -62, 0.7, WHITE)
    if steam > 0.01:
        for k in range(3):
            q = (t * 0.7 + k / 3) % 1
            xx = -25 + k * 25 + 14 * math.sin(t * 3 + k + q * 6)
            c.new_path(); c.move_to(xx, -130 - q * 40); c.curve_to(xx + 20, -160 - q * 40, xx - 20, -190 - q * 40, xx, -220 - q * 40)
            c.set_source_rgba(1, 1, 1, 0.7 * steam * (1 - q)); c.set_line_width(8); c.stroke()
    c.restore()


def mama(**kw):
    d = dict(body=MAMA, s=0.58); d.update(kw); return bob(**d)


def shiver(t, k):
    return 6 * k * math.sin(t * 50)


# ------------------------------------------------------------------ Bild-Helfer
CAPTIONS_RAW = [
    "Dein *Schirm* fliegt dich in eine *andere Stadt?!*",
    "*WUSCH!* Der Wind reißt Bob in den *Himmel!*",
    "Hoch über *Dächern* und *Wolken* …",
    "Landung in der *Gondel!*",
    "Das *Ruder* fällt – *hopp,* wieder hoch!",
    "*Berggipfel!* Nase an Nase mit einer *Ziege!*",
    "Kalt, allein … er vermisst *Mama.*",
    "Eine *Insel* mit *Vulkan!*",
    "*„Der Schirm gehört jetzt mir!“*",
    "Kevin hat eine *Schatzkarte* …",
    "Kevin *klaut* den Schirm und *hebt ab!*",
    "Der Schirm hat *eigene Pläne!*",
    "*„Komm, wir fliegen zusammen.“*",
    "Über *Meer, Berge* und *Kanäle* zurück!",
    "Mama wartet mit *Kakao!*",
    "*DING DONG!* Die *Bergziege* ist da!",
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


def fx_text(u, t0, t, txt, col=YEL, size=130, y=780, dur=1.4):
    if t0 < u < t0 + dur:
        SCR.append(lambda c: WT(c, txt, 540, y, size * pop_in(u, t0, 0.15) * (1 - 0.3 * prog(u, t0 + dur - 0.3, t0 + dur)), col, t, sw=16))


def talking(u, a, b, t):
    return a < u < b and (t * 7) % 1 < 0.55


def bubble(ui, u, t0, t1, x, y, lines_, tail=(0, 1), size=54):
    if t0 < u < t1:
        ui.append(lambda c: say(c, x, y, lines_, pop_in(u, t0, 0.2) * (1 - prog(u, t1 - 0.2, t1)), tail=tail, size=size))


# ------------------------------------------------------------------ Szenen
def S0(t, u, d):
    """Hook: Bob saust am Schirm durch Windkringel, Städte-Stempel ploppen auf."""
    w, ui = [], []
    w.append(lambda c: rays_bg(c, t, rgb("3FA7F5"), rgb("6FC3FF")))
    w.append(lambda c: [cloud(c, (k * 380 - t * 500) % 1800 - 300, 500 + (k % 3) * 380, 1.2) for k in range(6)])
    w.append(lambda c: wind_gust(c, t, (u * 0.6) % 1.2, 1000, 1, 1.0, 9, 3, 1200))
    q = u / d
    x = lerp(180, 860, eio(clamp(q * 1.2))) + 40 * math.sin(t * 3)
    y = 1280 + 120 * math.sin(t * 2.4)
    p = flyer(x, y, 0.6, t, scared=0.0, mouth="grin", ma=1.2, es=1.3, look=(0.8, -0.3), brow_up=20)
    w.append(lambda c: draw_flyer(c, p, t, rot=-0.25 + 0.1 * math.sin(t * 3)))
    # Stempel: Kanal, Berg, Insel
    stamps = [("KANALSTADT", WATER, 0.9, 220), ("BERGGIPFEL", rgb("93A6CC"), 1.8, 760), ("INSEL", LEAF, 2.7, 330)]
    for i, (txt, col, t0, sx) in enumerate(stamps):
        k = pop_in(u, t0, 0.25)
        if k > 0.01:
            def st_(c, txt=txt, col=col, sx=sx, k=k, i=i):
                c.save(); c.translate(sx, 660 + (i % 2) * 130); c.rotate(-0.12 + 0.12 * i); c.scale(k, k)
                rrect(c, -190, -60, 380, 110, 20); fill_out(c, col, 8)
                c.set_dash([14, 10]); rrect(c, -175, -46, 350, 82, 14); c.set_source_rgb(1, 1, 1); c.set_line_width(4); c.stroke(); c.set_dash([])
                c.restore()
                text_out(c, txt, sx, 660 + (i % 2) * 130 + 18, 44 * k, WHITE, sw=8)
            ui.append(st_)
    label(u, t, F(0, 0.35), "WAS WÄRE, WENN…", "…DEIN SCHIRM DICH WEGFLIEGT?!", YEL, b_size=78)
    return dict(world=w, ui=ui, cam=dict(z=1.0, fx=540, fy=960))


def S1(t, u, d):
    """Regen-Schulweg: Bob spannt den gelben Schirm auf – WUSCH, hoch in den Himmel."""
    w, ui = [], []
    op = V(1, 7.2); wu = V(1, 8.32); hi = V(1, 10.08)
    w.append(lambda c: rain_street(c, t, 0.3, off=u * 60))
    w.append(lambda c: puddle(c, 700, FLOOR + 200, 160))
    rise = prog(u, wu, d)
    x = 420 + 80 * eo(rise)
    y = FLOOR + 130 - 1500 * ei(rise)
    opn = eback(prog(u, op, op + 0.5))
    if u < wu:
        p = bob(x=x, y=y, s=0.58, t=t, look=(0.2, -0.6 if u > op else 0.3), mouth="smile" if u > op + 0.4 else "frown",
                arm_r=lerp(0.4, 2.72, prog(u, op - 0.4, op)), arm_l=-0.3, brow=0.3 * (u < op))
        if u < op - 0.4:
            walk(p, t, 12, 0.3)
    else:
        p = flyer(x, y, 0.58, t, scared=1.0, es=1.5, brow_up=40)
    w.append(lambda c: rainfall(c, t, 1.0 - 0.6 * (u > op) * 0, 140))
    if u > op - 0.4:
        w.append(lambda c: (draw_bob(c, p), hold_umb(c, p, 0.62 * opn + 0.001, -0.1 + 0.25 * prog(u, wu - 0.3, wu), UMB, 0.0)))
    else:
        w.append(D(p))
        w.append(lambda c: umb68(c, hand(p, 1)[0] + 10, hand(p, 1)[1] - 40, 0.35, 0.2, UMB, 0.15))
    # Regen prallt vom Schirm ab
    if op < u < wu:
        hx, hy = hand(p, 1)
        ui.append(lambda c: [c.new_path() or c.arc(hx + r_ * 40 - 150, hy - 420 + ((t * 5 + r_ * 0.3) % 1) * -60, 8, 0, 2 * math.pi) or c.set_source_rgba(0.75, 0.88, 1, 0.9) or c.fill() for r_ in range(8)])
    ui.append(lambda c: wind_gust(c, t, prog(u, wu - 0.4, wu + 1.6), FLOOR - 500 - 600 * rise, 1, 1.0, 8, 5, 700))
    fx_text(u, wu, t, "WUSCH!", WHITE, 170, 800)
    if u > hi:
        fx_text(u, hi, t, "HILFEEE!", YEL, 130, 760)
    label(u, t, wu - 0.1, "AUF DEM SCHULWEG…", "DER WIND REISST IHN HOCH!", YEL, b_size=96)
    fy = lerp(1020, FLOOR - 1100, eio(rise))
    return dict(world=w, ui=ui, cam=dict(z=lerp(1.0, 0.9, rise), fx=lerp(520, 560, rise), fy=fy))


def S2(t, u, d):
    """Über Dächer, Kirchtürme und Wolken – die Füße baumeln über dem Nichts."""
    w, ui = [], []
    wo = V(2, 14.76); fu = V(2, 13.28)
    h = clamp(u / d * 1.1)
    w.append(lambda c: roofs_below(c, t, h, off=u * 500))
    w.append(lambda c: cloud_sea(c, t, off=u * 300, a=prog(u, wo - 1.0, wo), ybase=lerp(2200, 1350, eo(prog(u, wo - 1.2, wo + 0.6)))))
    x = 540 + 60 * math.sin(t * 1.7)
    y = 1100 + 40 * math.sin(t * 2.3)
    kick = prog(u, fu, fu + 2.0)
    p = flyer(x, y, 0.62, t, scared=1.0, es=1.4, brow_up=30, look=(0.2, 1.0),
              leg_l=0.5 * math.sin(t * 14) * (0.4 + kick), leg_r=-0.5 * math.sin(t * 14 + 1) * (0.4 + kick))
    w.append(lambda c: draw_flyer(c, p, t, rot=-0.08 + 0.12 * math.sin(t * 2)))
    # Tauben fliegen vorbei
    def birds(c):
        for k in range(3):
            bx = W + 200 - ((u * 420 + k * 260) % 1700)
            by = 760 + k * 90 + 20 * math.sin(t * 6 + k)
            fl = math.sin(t * 14 + k)
            c.new_path(); c.move_to(bx - 50, by - 20 * fl); c.curve_to(bx - 25, by - 30, bx - 10, by - 10, bx, by)
            c.curve_to(bx + 10, by - 10, bx + 25, by - 30, bx + 50, by - 20 * fl)
            c.set_source_rgb(*OUT); c.set_line_width(8); c.stroke()
    ui.append(birds)
    ui.append(lambda c: speed_lines(c, t, 0.5, 540, 1100))
    fx_text(u, fu, t, "BAUMEL-BAUMEL!", rgb("FFB3C7"), 110, 1650 - 120, 1.6)
    label(u, t, wo - 0.2, "ÜBER DÄCHER…", "…HOCH ÜBER DEN WOLKEN!", WHITE, b_size=100)
    return dict(world=w, ui=ui, cam=dict(z=1.0, fx=540, fy=960))


def S3(t, u, d):
    """Kanalstadt: Landung in der schaukelnden Gondel."""
    w, ui = [], []
    ka = V(3, 18.08); go = V(3, 20.2); la = V(3, 19.2)
    w.append(lambda c: canal_city(c, t, off=u * 40))
    rock = 0.0
    if u > la:
        rock = 0.09 * math.sin((u - la) * 6) * math.exp(-(u - la) * 0.6)
    gx, gy = 560, FLOOR + 170
    # Gondoliere hinten rechts
    gp = gondolier(gx + 300, gy - 60, 0.5, t, mirror=True, look=(-1, -0.3 if u < la else 0), mouth="o" if u > la else "smile",
                   arm_l=-1.2, arm_r=1.9, es=1.0 + 0.4 * (u > la))
    w.append(lambda c: oar(c, hand(gp, 1)[0] - 10, hand(gp, 1)[1] + 60, 0.55, -0.35 + 0.1 * math.sin(t * 2)))
    w.append(lambda c: draw_gondolier(c, gp))
    # Bob fällt vom Himmel in die Gondel
    q = prog(u, 0, la)
    bx = lerp(300, 440, eo(q)); by = lerp(300, gy - 60, ei(q))
    if u < la:
        p = flyer(bx, by, 0.55, t, scared=0.3, mouth="grin", es=1.2, look=(0.2, 1))
        w.append(lambda c: draw_flyer(c, p, t, rot=-0.1))
    else:
        p = bob(x=bx, y=gy - 60 + 6 * math.sin(t * 6) * rock * 10, s=0.55, t=t, look=(0.6, -0.2), mouth="grin", ma=1.3,
                happy=talking(u, la, d, t) and False, arm_l=-1.6 + 0.3 * math.sin(t * 5), arm_r=1.9, rot=rock * 0.6)
        w.append(D(p))
        w.append(lambda c: hold_umb(c, p, 0.55, 0.25, UMB, 0.0))
    w.append(lambda c: gondola(c, gx, gy, 0.9, rock))
    if u > la:
        ui.append(lambda c: splash(c, u, la, gx - 200, gy + 20, 10, size=1.2))
        ui.append(lambda c: splash(c, u, la + 0.1, gx + 250, gy + 20, 10, size=1.0))
    fx_text(u, la, t, "SCHAUKEL!", rgb("FFE066"), 140, 760)
    label(u, t, ka - 0.2, "DANN…", "EINE STADT VOLLER KANÄLE!", rgb("7FE0FF"), b_size=100)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.85, 1.0, eio(prog(u, 0, la + 0.5))), fx=540, fy=lerp(980, 1100, eio(prog(u, 0, la + 0.5)))))


def S4(t, u, d):
    """Gondoliere lässt das Ruder fallen – nächster Windstoß – hopp, wieder hoch."""
    w, ui = [], []
    ru = V(4, 22.76); fa = V(4, 23.16); wi = V(4, 24.72); ho = V(4, 25.41)
    w.append(lambda c: canal_city(c, t, off=40 * (ST[4] - ST[3]) + u * 40, wind=prog(u, wi - 0.5, wi)))
    gx, gy = 560, FLOOR + 170
    rock = 0.05 * math.sin(t * 2)
    stun = prog(u, 0.2, ru)
    gp = gondolier(gx + 300, gy - 60, 0.5, t, mirror=True, look=(-1, -0.5), mouth="o", ma=1.0 + 0.8 * stun, es=1.0 + 0.6 * stun,
                   brow_up=40 * stun, arm_l=-1.2 - 1.0 * prog(u, fa, fa + 0.3), arm_r=lerp(1.9, 2.8, prog(u, fa, fa + 0.3)))
    # Ruder fällt ins Wasser
    oq = prog(u, fa, fa + 0.8)
    ox = hand(gp, 1)[0] - 10 + 120 * oq; oy = hand(gp, 1)[1] + 60 + 400 * oq * oq
    w.append(lambda c: oar(c, ox, oy, 0.55, -0.35 + 1.3 * oq))
    w.append(lambda c: draw_gondolier(c, gp))
    if u > fa + 0.8:
        ui.append(lambda c: splash(c, u, fa + 0.8, ox + 60, gy + 60, 12, size=1.4))
    up = prog(u, ho - 0.3, d)
    bx = 440 + 200 * eo(up); by = gy - 60 - 1400 * ei(up)
    if u < ho - 0.3:
        p = bob(x=bx, y=gy - 60, s=0.55, t=t, look=(1, -0.3), mouth="grin", arm_r=2.72, arm_l=-0.6, es=1.0 + 0.4 * (u > wi))
        w.append(D(p))
        w.append(lambda c: hold_umb(c, p, 0.55, 0.15 + 0.3 * prog(u, wi, wi + 0.4) * math.sin(t * 12), UMB))
    else:
        p = flyer(bx, by, 0.55, t, scared=0.0, mouth="grin", ma=1.3, es=1.3, look=(0.5, -0.5))
        w.append(lambda c: draw_flyer(c, p, t, rot=0.2))
    w.append(lambda c: gondola(c, gx, gy, 0.9, rock))
    ui.append(lambda c: wind_gust(c, t, prog(u, wi - 0.6, wi + 1.6), 1050, 1, 1.0, 9, 7, 800))
    fx_text(u, fa + 0.75, t, "PLATSCH!", rgb("7FE0FF"), 130, 760, 1.0)
    fx_text(u, ho, t, "HOPP!", YEL, 170, 800)
    label(u, t, wi - 0.2, "DAS RUDER FÄLLT…", "NÄCHSTER WINDSTOSS!", WHITE, b_size=110)
    return dict(world=w, ui=ui, cam=dict(z=1.0, fx=540, fy=lerp(1100, 700, eio(up))))


def S5(t, u, d):
    """Verschneiter Berggipfel – Nase an Nase mit einer Bergziege."""
    w, ui = [], []
    la = V(5, 27.36); na = V(5, 29.84); zi = V(5, 31.24)
    w.append(lambda c: peak(c, t, 0.0, 0.3))
    w.append(lambda c: snowfall(c, t, 0.8, 50))
    q = prog(u, 0, la + 0.4)
    bx = lerp(200, 430, eo(q)); by = lerp(200, FLOOR + 40, ei(q))
    if u < la + 0.4:
        p = flyer(bx, by, 0.58, t, mouth="grin", look=(0.3, 1))
        w.append(lambda c: draw_flyer(c, p, t, rot=-0.15))
    else:
        close = prog(u, na - 0.6, na)
        p = bob(x=lerp(430, 470, close), y=FLOOR + 40, s=0.58, t=t, look=(1, 0), mouth="o" if u > na else "grin",
                es=1.0 + 0.5 * close, brow_up=30 * close, arm_l=-0.5, arm_r=2.5, head_dx=20 * close)
        w.append(D(p))
        w.append(lambda c: hold_umb(c, p, 0.58, 0.1, UMB))
        if u < la + 0.9:
            ui.append(lambda c: [c.new_path() or c.arc(430 + k * 60 - 150, FLOOR + 20 - 100 * prog(u, la + 0.4, la + 0.9), 18, 0, 2 * math.pi) or c.set_source_rgba(1, 1, 1, 1 - prog(u, la + 0.4, la + 0.9)) or c.fill() for k in range(6)])
    # Ziege kommt von rechts
    gq = eo(prog(u, la + 0.2, na - 0.3))
    gxx = lerp(1400, 880, gq)
    ble = prog(u, zi, zi + 0.2) * (1 - prog(u, zi + 0.9, zi + 1.2))
    w.append(lambda c: goat(c, gxx, FLOOR + 40, 0.6, t, look=(-1, 0), chew=1.0 if u < zi else 0.0, bleat=ble, hop=abs(math.sin(t * 9)) * 30 * (u < na - 0.3)))
    fx_text(u, la + 0.4, t, "PLUMPS!", WHITE, 130, 760, 1.0)
    fx_text(u, zi, t, "MÄÄÄH!", rgb("FFE066"), 160, 800, 1.6)
    if u > na - 0.2:
        SCR.append(lambda c: [sparkle(c, 700, 990 + 0, 40 * pop_in(u, na - 0.2), 1.0)])
    label(u, t, la - 0.2, "DIESMAL…", "EIN VERSCHNEITER BERGGIPFEL!", rgb("CFE8FF"), b_size=96)
    z = lerp(0.85, 1.25, eio(prog(u, na - 1.0, na + 0.3)))
    return dict(world=w, ui=ui, cam=dict(z=z, fx=lerp(540, 640, eio(prog(u, na - 1.0, na))), fy=lerp(1000, 1180, eio(prog(u, na - 1.0, na)))))


def S6(t, u, d):
    """Kalt und allein – Bob vermisst Mama und ihren warmen Kakao."""
    w, ui = [], []
    ka = V(6, 32.72); al = V(6, 34.08); ma_ = V(6, 35.52); kk = V(6, 36.64)
    w.append(lambda c: peak(c, t, lerp(0.3, 0.8, u / d), 0.8))
    w.append(lambda c: snowfall(c, t, 1.0, 90, seed=3, big=1.4))
    sh = shiver(t, 1.0)
    p = bob(x=480 + sh, y=FLOOR + 60, s=0.62, t=t, sit=1.0, look=(0.1, 0.6), mouth="frown", brow=0.8, tears=prog(u, al, al + 0.8), tt=u,
            arm_l=-2.2, arm_r=2.2, body=lerp_c(RED, rgb("B4C8FF"), 0.35), head_dy=10)
    w.append(D(p))
    w.append(lambda c: umb68(c, 820, FLOOR - 50, 0.45, 1.3, UMB, 0.0))
    # Eiszapfen an der Nase / Atemwölkchen
    hx, hy = head_pos(p)
    ui.append(lambda c: [c.new_path() or c.arc(hx + 110 + ((t * 0.8 + k / 3) % 1) * 90, hy + 40 - ((t * 0.8 + k / 3) % 1) * 90, 20 + 15 * ((t * 0.8 + k / 3) % 1), 0, 2 * math.pi) or c.set_source_rgba(1, 1, 1, 0.7 * (1 - (t * 0.8 + k / 3) % 1)) or c.fill() for k in range(3)])
    tk = pop_in(u, ma_ - 0.4, 0.35)
    if tk > 0.01:
        def th(c):
            thought(c, 700, 820, 0.95 * tk)
            mp = mama(x=620, y=930, s=0.3 * tk, t=t, mouth="smile", happy=True, arm_r=1.2, look=(0.6, 0))
            draw_mama(c, mp)
            cocoa(c, 800, 880, 0.9 * tk, t, RED, 1.0)
        ui.append(th)
    fx_text(u, ka, t, "BRRRR!", rgb("CFE8FF"), 150, 1520, 1.5)
    label(u, t, ka, "IHM IST KALT…", "ER VERMISST MAMA…", rgb("FFB3C7"), b_size=110)
    return dict(world=w, ui=ui, cam=dict(z=lerp(1.0, 1.1, u / d), fx=560, fy=1060))


def S7(t, u, d):
    """Nächster Windstoß – Insel mit Palmen und rauchendem Vulkan."""
    w, ui = [], []
    wi = V(7, 38.08); ins = V(7, 39.36); pa = V(7, 40.04); vu = V(7, 41.44)
    if u < wi + 0.6:
        w.append(lambda c: peak(c, t, 0.8, 1.0))
        w.append(lambda c: snowfall(c, t, 1.0, 90, seed=3, big=1.4))
        up = prog(u, wi - 0.4, wi + 0.6)
        p = flyer(480 + 200 * up, FLOOR + 60 - 1400 * ei(up), 0.62, t, scared=0.0, mouth="o", es=1.3)
        w.append(lambda c: draw_flyer(c, p, t, rot=0.25))
        ui.append(lambda c: wind_gust(c, t, prog(u, wi - 0.8, wi + 1.0), 1100, 1, 1.0, 9, 9, 800))
        cam = dict(z=1.0, fx=540, fy=lerp(1060, 800, prog(u, wi - 0.4, wi + 0.6)))
    else:
        w.append(lambda c: island(c, t))
        w.append(lambda c: palm(c, 160, FLOOR + 60, 0.9, t, 0.25))
        w.append(lambda c: palm(c, 980, FLOOR + 90, 0.8, t, -0.3))
        q = prog(u, wi + 0.6, d - 0.3)
        p = flyer(lerp(700, 540, eo(q)), lerp(300, FLOOR + 120, eo(q)), 0.58, t, mouth="grin", ma=1.2, es=1.2, look=(-0.4, 0.5))
        w.append(lambda c: draw_flyer(c, p, t, rot=-0.1 + 0.08 * math.sin(t * 2)))
        cam = dict(z=lerp(0.8, 0.95, q), fx=540, fy=lerp(900, 1050, q))
    fx_text(u, wi, t, "WUUUSCH!", WHITE, 150, 800, 1.0)
    if u > vu:
        fx_text(u, vu, t, "BLUBB-BLUBB…", rgb("FF8A5B"), 110, 760, 1.6)
    label(u, t, ins - 0.1, "DER NÄCHSTE WINDSTOSS…", "EINE INSEL MIT VULKAN!", rgb("7CF29A"), b_size=100)
    return dict(world=w, ui=ui, cam=cam)


KEVX = 860


def S8(t, u, d):
    """Kevin wartet mit einem Riesen-Ventilator: Der Schirm gehört jetzt mir!"""
    w, ui = [], []
    ke = V(8, 43.12); ve = V(8, 44.48); sa = V(8, 45.52); en = V(8, 47.36)
    w.append(lambda c: island(c, t))
    w.append(lambda c: palm(c, 160, FLOOR + 60, 0.9, t, 0.25))
    fk = pop_in(u, ve - 0.3, 0.4)
    w.append(lambda c: big_fan(c, 1000, FLOOR + 120, 0.75 * fk + 0.001, t, spin=t * 2.0, on=0.0))
    p = bob(x=300, y=FLOOR + 150, s=0.58, t=t, look=(1, 0), mouth="o" if u > ke else "smile", es=1.0 + 0.4 * (u > ke), brow_up=30 * (u > ke),
            arm_r=2.6, arm_l=-0.4)
    w.append(D(p))
    w.append(lambda c: hold_umb(c, p, 0.58, 0.1, UMB))
    kin = eo(prog(u, ke - 0.5, ke + 0.2))
    kp = kevin(x=lerp(1300, 720, kin), y=FLOOR + 150, s=0.58, t=t, mirror=True, look=(-1, 0), mouth="grin" if not talking(u, sa, en, t) else "o",
               brow=-0.7, arm_l=-0.4, arm_r=lerp(0.3, 1.9, prog(u, sa, sa + 0.3)))
    if u < ke + 0.2:
        walk(kp, t, 14, 0.35)
    w.append(D(kp))
    bubble(ui, u, sa - 0.1, d, 690, 860, ["Der Schirm gehört", "jetzt MIR!"], tail=(0.2, 1), size=58)
    fx_text(u, ve, t, "RIESEN-VENTILATOR!", rgb("7FE0FF"), 100, 760, 1.0)
    label(u, t, ke - 0.1, "DOCH DORT…", "WARTET KEVIN!", rgb("7CF29A"), b_size=120)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.85, 1.0, eio(prog(u, 0, d))), fx=lerp(600, 560, u / d), fy=1080))


def S9(t, u, d):
    """Flüster-Szene: Kevin zeigt die Schatzkarte, Goldtruhe in der Gedankenblase."""
    w, ui = [], []
    sk = V(9, 48.16); tr = V(9, 50.48); go = V(9, 51.36)
    w.append(lambda c: island(c, t))
    w.append(lambda c: c.rectangle(-3000, -3000, W + 6000, H + 6000) or c.set_source_rgba(0.05, 0.05, 0.2, 0.35) or c.fill())
    w.append(lambda c: big_fan(c, 1000, FLOOR + 120, 0.75, t, spin=t * 1.0, on=0.0))
    kp = kevin(x=720, y=FLOOR + 150, s=0.62, t=t, mirror=True, look=(-0.6, -0.2), mouth="grin", brow=-0.9, arm_l=-0.4, arm_r=1.2,
               head_rot=0.08 * math.sin(t * 2))
    w.append(D(kp))
    mk = pop_in(u, sk - 0.3, 0.35)
    hx, hy = hand(kp, 1)
    ui.append(lambda c: treasure_map(c, hx - 250, hy - 60, 0.75, -0.12, mk, t))
    gk = pop_in(u, tr - 0.3, 0.35)
    if gk > 0.01:
        def th(c):
            thought(c, 380, 900, 0.8 * gk)
            gold_chest(c, 380, 980, 0.85 * gk, prog(u, go - 0.2, go + 0.4), t)
        ui.append(th)
    hx2, hy2 = head_pos(kp)
    if u > go:
        ui.append(lambda c: glow(c, hx2, hy2, 200, (1, 0.85, 0.3), 0.6 * prog(u, go, go + 0.4)))
    fx_text(u, sk, t, "PSSST…", rgb("CFE8FF"), 120, 1540, 1.4)
    label(u, t, sk, "KEVINS GEHEIMNIS…", "EINE SCHATZKARTE!", GOLD, b_size=120)
    return dict(world=w, ui=ui, cam=dict(z=lerp(1.05, 1.2, u / d), fx=560, fy=1060))


def S10(t, u, d):
    """Kevin reißt Bob den Schirm weg, Ventilator auf volle Kraft, hebt ab."""
    w, ui = [], []
    re = V(10, 53.12); ve = V(10, 54.88); kr = V(10, 55.92); ab = V(10, 56.88)
    w.append(lambda c: island(c, t, wind=prog(u, ve, kr)))
    w.append(lambda c: palm(c, 160, FLOOR + 60, 0.9, t, 0.25, shake=prog(u, kr, kr + 0.3)))
    on = prog(u, ve, kr)
    spin = t * (2 + 40 * on)
    w.append(lambda c: big_fan(c, 1000, FLOOR + 120, 0.75, t, spin=spin, on=on))
    grab = prog(u, re - 0.1, re + 0.3)
    p = bob(x=300 + 0 * grab, y=FLOOR + 150, s=0.58, t=t, look=(1, 0), mouth="o", es=1.3, brow_up=40 * grab,
            arm_r=lerp(2.6, 0.6, grab), arm_l=-0.4 - 1.2 * grab, rot=-0.15 * prog(u, kr, kr + 0.3))
    w.append(D(p))
    kx = lerp(720, 420, eo(prog(u, re - 0.5, re))) if u < re + 0.4 else lerp(420, 560, prog(u, re + 0.4, ve))
    up = prog(u, ab - 0.5, d)
    if u < re:
        w.append(lambda c: hold_umb(c, p, 0.58, 0.1, UMB))
        kp = kevin(x=kx, y=FLOOR + 150, s=0.58, t=t, mirror=True, look=(-1, 0), mouth="grin", brow=-0.8, arm_l=-1.6, arm_r=0.3)
        walk(kp, t, 16, 0.4)
        w.append(D(kp))
    elif u < ab - 0.5:
        kp = kevin(x=kx, y=FLOOR + 150, s=0.58, t=t, mirror=False, look=(1, -0.3), mouth="grin", ma=1.3, brow=-0.8, arm_r=2.72, arm_l=-0.5)
        w.append(D(kp))
        w.append(lambda c: hold_umb(c, kp, 0.58, 0.05 + 0.25 * on, UMB))
    else:
        kp = flyer(560 - 200 * up, FLOOR + 150 - 1100 * ei(up), 0.58, t, scared=0.0, body=KEV, mouth="grin", ma=1.4, es=1.2, look=(-0.5, 0.5))
        kp.update(cap=True, euro=True, brow=-0.8)
        w.append(lambda c: draw_flyer(c, kp, t, rot=-0.35))
    if u > ve:
        ui.append(lambda c: wind_gust(c, t, ((u - ve) * 0.8) % 1.2, 1050, -1, on, 10, 11, 800))
    fx_text(u, re, t, "ZACK!", RED, 150, 760, 0.9)
    fx_text(u, kr, t, "VOLLE KRAFT!", rgb("7FE0FF"), 130, 760, 1.2)
    label(u, t, re, "KEVIN…", "…KLAUT DEN SCHIRM!", rgb("7CF29A"), b_size=120)
    return dict(world=w, ui=ui, cam=dict(z=0.9, fx=lerp(560, 520, up), fy=lerp(1060, 900, eio(up))))


def S11(t, u, d):
    """Der Schirm hat eigene Pläne: dreht sich im Kreis, Kevin plumpst kopfüber in eine Palme."""
    w, ui = [], []
    pl = V(11, 59.44); kr = V(11, 60.8); ko = V(11, 61.92); pu = V(11, 63.36)
    w.append(lambda c: island(c, t))
    px, pb = 620, FLOOR + 80
    shake = prog(u, pu, pu + 0.2) * (1 - prog(u, pu + 0.8, pu + 1.2))
    crown = [None]
    w.append(lambda c: crown.__setitem__(0, palm(c, px, pb, 1.0, t, 0.1, shake=shake)))
    # Bob unten links schaut hoch
    p = bob(x=190, y=FLOOR + 160, s=0.55, t=t, look=(0.5, -1), mouth="o" if u < pu else "grin", es=1.2, ma=1.2,
            arm_l=-0.6, arm_r=0.6 + 0.8 * (u > pu))
    w.append(D(p))
    # Kevin kreist am Schirm
    if u < ko:
        spin_k = prog(u, kr - 0.5, ko)
        an = (u - kr + 0.5) * 7 * spin_k
        cx, cy = 560, 760
        R = 280 * spin_k + 60
        kx = cx + math.cos(an) * R; ky = cy + 380 + math.sin(an) * R * 0.6
        if u < kr - 0.5:
            kx, ky = 380 + 80 * math.sin(t * 2), 1120 + 30 * math.sin(t * 3)
        kp = flyer(kx, ky, 0.5, t, scared=spin_k, body=KEV, mouth="o" if spin_k > 0.2 else "grin", es=1.0 + 0.6 * spin_k,
                   look=(math.cos(an), math.sin(an)))
        kp.update(cap=True, euro=spin_k < 0.3, brow=0.8 * spin_k - 0.8 * (1 - spin_k))
        w.append(lambda c: draw_flyer(c, kp, t, rot=-0.3 + an * 0.5 if spin_k > 0 else -0.3))
        if spin_k > 0.1:
            ui.append(lambda c: [star(c, kx + math.cos(t * 6 + k * 2.1) * 120, ky - 380 + math.sin(t * 6 + k * 2.1) * 40, 22, t * 4, YEL) for k in range(3)])
    else:
        fq = prog(u, ko, pu)
        sx, sy = 560 + math.cos((ko - kr + 0.5) * 7) * 340, 760 + 380
        # Landepunkt = Palmenkrone
        tx, ty = px + 0.1 * 420 * math.sin(1.2) * 1.0, pb - 900
        kx = lerp(sx, tx, fq); ky = lerp(sy - 400, ty - 60, ei(fq)) - math.sin(fq * math.pi) * 250
        kp = kevin(x=kx, y=ky, s=0.5, t=t, rot=math.pi * eo(fq) if fq < 1 else math.pi, look=(0, 1), mouth="o", es=1.4,
                   leg_l=0.5 * math.sin(t * 16) * (fq >= 1), leg_r=-0.5 * math.sin(t * 16) * (fq >= 1), arm_l=-0.4, arm_r=0.4, euro=False)
        if fq >= 1:
            kp["y"] = ty - 240
        w.append(D(kp))
        if fq >= 1:
            # Palmwedel über Kevins Kopf nochmal drüber
            w.append(lambda c: palm(c, px, pb, 1.0, t, 0.1, shake=shake))
        # Schirm fliegt allein davon
        uq = prog(u, ko, d)
        w.append(lambda c: umb68(c, lerp(sx, 900, uq), lerp(sy - 400, 500, uq), 0.5, 0.6 * math.sin(t * 4), UMB))
        if u > pu:
            ui.append(lambda c: [c.new_path() or c.arc(tx - 60 + k * 60, ty + 40 + 900 * ei(prog(u, pu + 0.1 * k, pu + 0.7 + 0.1 * k)), 30, 0, 2 * math.pi) or fill_out(c, rgb("6B4A2A"), 5) for k in range(3)])
    fx_text(u, kr, t, "WIRBEL-WIRBEL!", YEL, 120, 760, 1.4)
    fx_text(u, pu, t, "PLUMPS!", rgb("7CF29A"), 170, 800, 1.6)
    label(u, t, pl, "ABER DER SCHIRM…", "…HAT EIGENE PLÄNE!", YEL, b_size=120)
    return dict(world=w, ui=ui, cam=dict(z=0.8, fx=560, fy=lerp(860, 880, u / d)))


def S12(t, u, d):
    """Bob hilft Kevin herunter: Komm, wir fliegen zusammen. Aber nach Hause."""
    w, ui = [], []
    ko = V(12, 65.52); ab = V(12, 67.36)
    w.append(lambda c: island(c, t))
    w.append(lambda c: palm(c, 160, FLOOR + 60, 0.9, t, 0.25))
    # Kevin sitzt benommen, Bob reicht die Hand, Schirm liegt bereit
    help_ = prog(u, 0.2, 1.4)
    kp = kevin(x=680, y=FLOOR + 150, s=0.58, t=t, mirror=True, look=(-1, 0.1), sit=1.0 - help_, mouth="frown" if u < ko else "o",
               brow=0.6, arm_r=lerp(0.6, 1.4, help_), arm_l=-0.5, euro=False, blush=prog(u, ab, ab + 0.5))
    w.append(D(kp))
    if u < 1.6:
        hx, hy = head_pos(kp)
        ui.append(lambda c: [star(c, hx + math.cos(t * 5 + k * 2.1) * 110, hy - 150 + math.sin(t * 5 + k * 2.1) * 30, 20, t * 4, YEL) for k in range(3)])
    p = bob(x=380, y=FLOOR + 150, s=0.58, t=t, look=(1, 0), mouth="smile", happy=u > ab, arm_r=lerp(0.3, 1.3, help_), arm_l=-2.72)
    w.append(D(p))
    w.append(lambda c: hold_umb(c, p, 0.58, -0.05, UMB, side=-1))
    bubble(ui, u, ko - 0.1, d, 470, 840, ["Komm, wir fliegen", "zusammen."] if u < ab else ["Aber", "nach Hause."], tail=(-0.2, 1), size=58)
    if u > ab + 0.3:
        ui.append(lambda c: hearts_burst(c, u, ab + 0.3, 540, 1350, 6, 3, 260))
    label(u, t, ko, "BOB HILFT IHM…", "ZUSAMMEN NACH HAUSE!", PINK, b_size=110)
    return dict(world=w, ui=ui, cam=dict(z=lerp(1.0, 1.1, u / d), fx=540, fy=1080))


def S13(t, u, d):
    """Beide am Schirm – Heimflug über Meer, Berge und Kanäle."""
    w, ui = [], []
    me = V(13, 70.48); be = V(13, 71.08); ka = V(13, 71.84)
    q = u / d
    off = lerp(-300, 4700, eio(q))
    w.append(lambda c: panorama(c, t, off))
    x = 520 + 40 * math.sin(t * 1.5); y = 1330 + 40 * math.sin(t * 2.1)
    p = flyer(x - 60, y, 0.6, t, mouth="grin", ma=1.2, happy=True, look=(0.5, 0))
    kp = bob(x=x + 130, y=y + 70, s=0.58, t=t, body=KEV, cap=True, euro=False, mouth="grin", ma=1.0, look=(-0.3, 0.3),
             arm_l=-2.2, arm_r=0.6 + 0.4 * math.sin(t * 6), leg_l=0.35 * math.sin(t * 8 + 2), leg_r=-0.35 * math.sin(t * 8 + 3), blush=0.5)

    def duo(c):
        draw_bob(c, kp)
        draw_bob(c, p)
        hold_umb(c, p, 0.8, -0.05 + 0.06 * math.sin(t * 2), UMB)
    w.append(duo)
    ui.append(lambda c: wind_gust(c, t, (u * 0.35) % 1.2, 900, -1, 0.7, 6, 4, 900))
    if u > me:
        fx_text(u, me, t, "MEER!", rgb("7FE0FF"), 110, 760, 0.6)
    if u > be:
        fx_text(u, be, t, "BERGE!", WHITE, 110, 760, 0.7)
    if u > ka:
        fx_text(u, ka, t, "KANÄLE!", YEL, 110, 760, 1.0)
    label(u, t, me - 0.3, "BEIDE HALTEN SICH FEST…", "AB NACH HAUSE!", YEL, b_size=120)
    return dict(world=w, ui=ui, cam=dict(z=1.0, fx=540, fy=960))


def S14(t, u, d):
    """Landung vor Bobs Haustür – Mama wartet mit zwei Tassen Kakao."""
    w, ui = [], []
    la = V(14, 73.24); ma_ = V(14, 75.28); ka = V(14, 76.56)
    w.append(lambda c: porch(c, t, open_k=1.0, night=0.55))
    q = prog(u, 0, la + 0.3)
    bx = lerp(700, 250, eo(q)); by = lerp(200, FLOOR + 40, ei(q))
    mp = mama(x=540, y=FLOOR + 10, s=0.58, t=t, mouth="smile", happy=u > ka, arm_l=-1.3, arm_r=1.3, look=(-0.4, 0.1))
    w.append(lambda c: draw_mama(c, mp))
    mk = pop_in(u, ma_ - 0.2, 0.3)
    for sg, col in ((-1, RED), (1, rgb("4CC9F0"))):
        hx, hy = hand(mp, sg)
        w.append(lambda c, hx=hx, hy=hy, col=col: cocoa(c, hx, hy + 40, 0.9 * mk + 0.001, t, col, 1.0))
    if u < la + 0.3:
        p = flyer(bx, by, 0.55, t, mouth="grin")
        kp = bob(x=bx + 120, y=by + 60, s=0.52, t=t, body=KEV, cap=True, euro=False, mouth="grin", arm_l=-2.2, arm_r=0.6)
        w.append(lambda c: (draw_bob(c, kp), draw_bob(c, p), hold_umb(c, p, 0.72, -0.1, UMB)))
    else:
        p = bob(x=250, y=FLOOR + 40, s=0.55, t=t, look=(1, -0.2), mouth="grin", happy=u > ka, arm_r=2.6, arm_l=-0.4)
        kp = bob(x=830, y=FLOOR + 40, s=0.52, t=t, body=KEV, cap=True, euro=False, mirror=True, look=(-1, -0.2), mouth="smile",
                 blush=0.7, arm_l=-0.4, arm_r=0.4)
        w.append(D(p)); w.append(lambda c: hold_umb(c, p, 0.55, 0.05, UMB)); w.append(D(kp))
    if u > ka:
        ui.append(lambda c: hearts_burst(c, u, ka, 540, 1000, 8, 5, 300))
    fx_text(u, la, t, "ZUHAUSE!", YEL, 140, 760, 1.2)
    label(u, t, ma_ - 0.2, "SIE LANDEN…", "ZWEI TASSEN KAKAO!", rgb("FFB38A"), b_size=110)
    return dict(world=w, ui=ui, cam=dict(z=0.95, fx=540, fy=lerp(900, 1040, eio(q))))


def S15(t, u, d):
    """Twist: Am nächsten Morgen klingelt es – die Bergziege steht mit eigenem Schirm vor der Tür."""
    w, ui = [], []
    mo = V(15, 79.04); kl = V(15, 79.36); dr = V(15, 80.4); bz = V(15, 81.4); rs = V(15, 83.04)
    opn = eo(prog(u, dr - 0.2, dr + 0.5))
    w.append(lambda c: porch(c, t, open_k=opn, night=0.0))
    # Sonne-Glanz
    w.append(lambda c: glow(c, 940, 300, 400, (1, 0.9, 0.5), 0.6))
    # Bob in der Tür
    if u > dr:
        sh = prog(u, bz - 0.2, bz + 0.2)
        p = bob(x=470, y=FLOOR - 10, s=0.55, t=t, look=(1, 0), mouth="o" if u < rs + 0.2 else "grin", ma=1.4, es=1.0 + 0.6 * sh,
                brow_up=40 * sh, arm_l=-0.5 - 1.5 * sh, arm_r=0.5 + 1.5 * sh)
        w.append(D(p))
    # Ziege mit rosa Schirm
    gx = lerp(1250, 800, eo(prog(u, 0, kl)))
    ble = prog(u, rs, rs + 0.2) * (1 - prog(u, rs + 0.9, rs + 1.2))
    w.append(lambda c: goat(c, gx, FLOOR + 60, 0.55, t, look=(-1, 0), chew=1.0, bleat=ble, umb=1.0, happy=u > rs + 1.2,
                            hop=abs(math.sin(t * 9)) * 25 * (u < kl)))
    if kl < u < dr:
        ui.append(lambda c: ring_fx(c, 815, FLOOR - 480, t, 1.0))
    fx_text(u, kl, t, "DING DONG!", YEL, 150, 760, 1.1)
    fx_text(u, rs, t, "MÄÄÄH!", rgb("FFB3C7"), 170, 800, 1.6)
    label(u, t, bz - 0.2, "AM NÄCHSTEN MORGEN…", "DIE BERGZIEGE IST DA!", rgb("FFB3C7"), b_size=110)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.85, 0.95, eio(prog(u, bz - 0.5, bz + 0.5))), fx=lerp(600, 640, u / d), fy=1050))


def S16(t, u, d):
    schreib = V(16, 86.44)
    folge = V(16, 88.08)
    w = [lambda c: rays_bg(c, t, rgb("3FA7F5"), rgb("6FC3FF"))]
    kq = prog(u, 0, 0.3)

    def endcard(c):
        c.set_source_rgba(0.03, 0.04, 0.15, 0.35 * kq); c.paint()
        s1 = max(0.001, eback(prog(u, 0.05, 0.35)))
        c.save(); c.translate(540, 540); c.scale(s1, s1); c.translate(-540, -540)
        text_out(c, "Wohin würde dich", 540, 420, 84, WHITE, sw=14)
        text_out(c, "DEIN Schirm", 540, 545, 120, YEL, sw=16)
        text_out(c, "fliegen?", 540, 665, 100, rgb("7FE0FF"), sw=16)
        c.restore()
        s2 = max(0.001, eback(prog(u, 0.4, 0.7)))
        p = flyer(330, 1250 + 30 * math.sin(t * 2.5), 0.5 * s2, t, mouth="grin", ma=1.2, look=(0.5, -0.3))
        draw_flyer(c, p, t, rot=-0.15 + 0.1 * math.sin(t * 2))
        goat(c, 810, 1330 - abs(math.sin(t * 4)) * 20, 0.42 * s2, t, chew=1.0, umb=1.0, happy=True)
        text_out(c, "Schreib's in die Kommentare!", 540, 1430, 56 * max(0.001, eback(prog(u, schreib, schreib + 0.3))), YEL)
        s4 = max(0.001, eback(prog(u, folge, folge + 0.3)))
        pul = 1 + 0.06 * math.sin(max(0, u - folge - 0.3) * 8)
        c.save(); c.translate(540, 1570); c.scale(s4 * pul, s4 * pul)
        rrect(c, -330, -75, 660, 150, 75); fill_out(c, RED, 8)
        c.restore()
        text_out(c, "+ Folge Bob", 540, 1595, 72 * s4 * pul, WHITE, sw=10)
    return dict(world=w, ui=[], cam=dict(z=0.7, fx=540, fy=1000), post=[endcard])


FNS = [S0, S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16]
BASE_IMPACTS = []
ZBOOST = {0: (1.0, 0), 2: (1.0, 0), 13: (1.0, 0), 16: (1.0, 0), 11: (1.0, 0), 1: (1.05, 30)}


def frame(ctx, t):
    B.CAPTIONS = CAPTIONS
    IMPACTS.clear(); IMPACTS.extend(BASE_IMPACTS)
    LAB.clear(); SCR.clear(); POST.clear()
    i = max(k for k in range(len(FNS)) if ST[k] <= t)
    i = min(i, len(FNS) - 1)
    r = FNS[i](t, t - ST[i], ST[i + 1] - ST[i])
    B.IMPACTS[:] = IMPACTS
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
        os.makedirs("stills68", exist_ok=True)
        for ts in sys.argv[2:]:
            render_png(float(ts), f"stills68/f_{float(ts):05.2f}.png")
    elif sys.argv[1] == "st":
        print(ST, DUR)
    elif sys.argv[1] == "sheet":
        os.makedirs("stills68", exist_ok=True)
        ts = []
        for i in range(len(FNS)):
            for f in (0.3, 0.85):
                ts.append(round(ST[i] + f * (ST[i + 1] - ST[i]), 2))
        for tt in ts:
            render_png(tt, f"stills68/s_{tt:06.2f}.png")
        print(" ".join(f"stills68/s_{tt:06.2f}.png" for tt in ts))
    else:
        render_range(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
