#!/usr/bin/env python3
"""Schatten TEIL 2: Was wäre, wenn Kevins Schatten bei Bob einzieht? (>60 s)

Neu: Haustür-Veranda bei Nacht/Tag (Tür schwingt auf, warmes Licht, Fußmatte, Lampe), Kevins Schatten als
Figur mit Kappe + Koffer im Regen, Bob mit ZWEI Boden-Schatten (links Bob, rechts Kevin-Form),
Frühstücks-Teller fliegen, Gießkanne + wachsende Blumentöpfe, Rückgabe-Runde (Fahrrad, Ball, Teddy),
leere Goldhalle der Villa mit Kronleuchter + Riesen-Thron, Riesen-Schatten-Staubsauger mit Schlauch,
Tank-Anzeige und Hebel, Schatten-Klekse werden eingesaugt, Hitze-Spielplatz (glühende Rutsche,
schmelzendes Eis, Riesen-Thermometer, Schweißtropfen, Hitzeflimmern), offener Kühlschrank mit
frierenden Schatten, Gartenzaun-Sturm, Umarmung + KNALL, Schatten-Vogelschwarm über der Stadt.
Twist: Am nächsten Morgen steht Kevin selbst mit Koffer vor der Tür."""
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
from bob35 import puff, tree as tree35
from bob41 import speed_lines
from bob44 import glow
from bob60 import sky, cloud, town, hand, kevin, lena, mia, tom, ali, night_sky, kitchen, table, KEV, LENA, MIA, TOM, ALI, WOOD, WOOD2
from bob61 import silhouette, ground_shadow, shadow_guy, suitcase, SH
from bob36 import villa as villa36
from bob37 import bicycle
from bob18 import teddy
from bob45 import playground

try:
    from vo63_segments import SEGS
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


def V(i, v):
    """lokale Szenenzeit zu einem Zeitstempel v im Voiceover."""
    return VO_DELAY + (v - SEGS[i][0])


def VA(i, v):
    return ST[i] + V(i, v)


def D(p):
    return lambda c: draw_bob(c, p)


def KS(c, p, **kw):
    """Kevins Schatten (Silhouette mit Kappe)."""
    q = dict(p); q.update(cap=True, euro=False)
    shadow_guy(c, q, **kw)


GOLDW = rgb("F3D27A"); MARBLE = rgb("EDE7DA"); MARBLE2 = rgb("CFC6B4")
HOT = rgb("FF6A2B")


# ------------------------------------------------------------------ Requisiten
def porch(c, t, open_k=0.0, night=1.0, rain_a=0.0):
    """Haustür groß: Tür-Mitte x=540, Unterkante FLOOR."""
    wall = lerp_c(rgb("F4A38C"), rgb("4A3D6A"), night)
    c.rectangle(-1600, -1600, W + 3200, FLOOR + 1600); c.set_source_rgb(*wall); c.fill()
    for row in range(-10, 30):
        y = row * 70
        line(c, [(-1600, y), (W + 1600, y)], 3, lerp_c(rgb("D98670"), rgb("3A2F58"), night), 0.6)
    # Fenster links
    rrect(c, -80, 560, 300, 330, 14); fill_out(c, lerp_c(rgb("BFE8FF"), rgb("FFD866"), night * 0.8), 8)
    line(c, [(70, 560), (70, 890)], 6); line(c, [(-80, 725), (220, 725)], 6)
    # Lampe
    line(c, [(860, 520), (860, 560)], 10)
    c.new_path(); c.move_to(810, 560); c.line_to(910, 560); c.line_to(880, 660); c.line_to(840, 660); c.close_path(); fill_out(c, rgb("FFE29A"), 6)
    if night > 0.3:
        glow(c, 860, 620, 300, (1, 0.9, 0.55), 0.8 * night)
    # Türrahmen + Innenraum
    x0, y0, w, h = 340, FLOOR - 820, 400, 820
    rrect(c, x0 - 40, y0 - 40, w + 80, h + 40, 16); fill_out(c, WOOD2, 9)
    c.rectangle(x0, y0, w, h); c.set_source_rgb(*rgb("FFE7A8")); c.fill()
    glow(c, x0 + w / 2, y0 + h / 2, 420, (1, 0.85, 0.5), 0.6 * open_k)
    # Tür (schwingt nach links auf)
    dw = w * (1 - 0.85 * open_k)
    c.save(); c.translate(x0, y0)
    rrect(c, 0, 0, dw, h, 8); fill_out(c, rgb("2E86DE"), 8)
    if dw > 120:
        rrect(c, dw * 0.15, 80, dw * 0.7, 260, 10); c.set_source_rgba(1, 1, 1, 0.15); c.fill()
        rrect(c, dw * 0.15, 420, dw * 0.7, 300, 10); c.set_source_rgba(1, 1, 1, 0.15); c.fill()
        c.new_path(); c.arc(dw - 50, 460, 20, 0, 2 * math.pi); fill_out(c, GOLD, 5)
    c.restore()
    # Klingel
    rrect(c, 790, FLOOR - 520, 50, 80, 10); fill_out(c, WHITE, 5)
    c.new_path(); c.arc(815, FLOOR - 480, 14, 0, 2 * math.pi); fill_out(c, RED, 4)
    # Boden + Fußmatte
    c.rectangle(-1600, FLOOR, W + 3200, 3000); c.set_source_rgb(*lerp_c(rgb("B8BCC6"), rgb("3A3A50"), night)); c.fill()
    line(c, [(-1600, FLOOR), (W + 1600, FLOOR)], 7)
    c.save(); c.translate(540, FLOOR + 90); c.transform(cairo.Matrix(1, 0, 0, 0.35, 0, 0))
    rrect(c, -260, -110, 520, 220, 20); fill_out(c, rgb("C98E4A"), 7)
    c.restore()
    text_out(c, "BOB", 540, FLOOR + 108, 46, rgb("7A4E2A"), sw=0)
    if night > 0.01:
        c.rectangle(-1600, -1600, W + 3200, H + 3200); c.set_source_rgba(0.05, 0.05, 0.2, 0.2 * night); c.fill()
    if rain_a > 0.01:
        r = random.Random(5)
        c.set_line_cap(cairo.LINE_CAP_ROUND)
        for k in range(140):
            x = r.uniform(-500, 1600); sp = r.uniform(1500, 2200); off = r.uniform(0, 2600)
            y = (off + t * sp) % 2600 - 400
            c.move_to(x, y); c.line_to(x - 16, y + 70)
        c.set_source_rgba(0.7, 0.8, 1.0, 0.45 * rain_a); c.set_line_width(4); c.stroke()


def ring_fx(c, x, y, t, a=1.0):
    for k in range(3):
        r = 50 + k * 45 + 30 * ((t * 3) % 1)
        for sg in (0, math.pi):
            c.new_path(); c.arc(x, y, r, sg - 0.6, sg + 0.6); c.set_source_rgba(*YEL, a * (1 - k * 0.3)); c.set_line_width(9); c.stroke()


def plate(c, x, y, s=1.0, food=0):
    c.save(); c.translate(x, y); c.scale(s, s)
    c.new_path(); c.save(); c.scale(1, 0.35); c.arc(0, 0, 110, 0, 2 * math.pi); c.restore(); fill_out(c, WHITE, 6)
    if food == 0:
        c.new_path(); c.arc(0, -12, 34, 0, 2 * math.pi); fill_out(c, WHITE, 4)
        c.new_path(); c.arc(0, -12, 16, 0, 2 * math.pi); c.set_source_rgb(*YEL); c.fill()
    elif food == 1:
        rrect(c, -55, -40, 110, 40, 12); fill_out(c, rgb("F2C27B"), 5)
    c.restore()


def mug(c, x, y, s=1.0, col=RED):
    c.save(); c.translate(x, y); c.scale(s, s)
    rrect(c, -40, -90, 80, 90, 12); fill_out(c, col, 5)
    c.new_path(); c.arc(48, -48, 22, -1.4, 1.4); c.set_source_rgb(*OUT); c.set_line_width(9); c.stroke()
    c.restore()


def flowerpot(c, x, base, s, grow, col, t, k=0):
    c.save(); c.translate(x, base); c.scale(s, s)
    g = clamp(grow)
    if g > 0.01:
        line(c, [(0, -90), (6 * math.sin(t * 2 + k), -90 - 170 * g)], 9, rgb("3FA35A"))
        for sg in (-1, 1):
            c.new_path(); c.save(); c.translate(sg * 28, -90 - 80 * g); c.rotate(sg * 0.6); c.scale(30 * g, 14 * g + 0.1)
            c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); fill_out(c, rgb("5CC46A"), 4)
        fx, fy = 6 * math.sin(t * 2 + k), -90 - 170 * g
        for j in range(6):
            an = j * math.pi / 3 + t * 0.5
            c.new_path(); c.arc(fx + math.cos(an) * 30 * g, fy + math.sin(an) * 30 * g, 22 * g, 0, 2 * math.pi); fill_out(c, col, 4)
        c.new_path(); c.arc(fx, fy, 18 * g, 0, 2 * math.pi); fill_out(c, YEL, 4)
    c.new_path(); c.move_to(-70, -100); c.line_to(70, -100); c.line_to(50, 0); c.line_to(-50, 0); c.close_path(); fill_out(c, rgb("D2693C"), 6)
    rrect(c, -80, -112, 160, 28, 8); fill_out(c, rgb("B85A30"), 5)
    c.restore()


def watering_can(c, x, y, s, rot=0.0):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    c.new_path(); c.move_to(70, -40); c.line_to(220, -130); c.line_to(232, -112); c.line_to(80, -10); c.close_path(); fill_out(c, rgb("4ECDC4"), 6)
    rrect(c, -90, -110, 180, 130, 26); fill_out(c, rgb("4ECDC4"), 7)
    c.new_path(); c.arc(-10, -110, 70, math.pi, 2 * math.pi); c.set_source_rgb(*OUT); c.set_line_width(10); c.stroke()
    c.new_path(); c.save(); c.translate(232, -125); c.rotate(-0.5); c.scale(18, 30); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); fill_out(c, rgb("3AB0A8"), 5)
    c.restore()


def drops(c, x, y, t, a=1.0, n=7):
    for k in range(n):
        q = (t * 2.2 + k / n) % 1
        dx = x + (k - n / 2) * 10 + q * 30; dy = y + q * 260
        c.new_path(); c.save(); c.translate(dx, dy); c.scale(1, 1.4); c.arc(0, 0, 8, 0, 2 * math.pi); c.restore()
        c.set_source_rgba(0.35, 0.7, 1.0, a * (1 - q)); c.fill()


def ball2(c, x, y, r, rot, col=rgb("E8590C")):
    c.save(); c.translate(x, y); c.rotate(rot)
    c.new_path(); c.arc(0, 0, r, 0, 2 * math.pi); fill_out(c, col, 6)
    line(c, [(-r, 0), (r, 0)], 5); line(c, [(0, -r), (0, r)], 5)
    c.new_path(); c.arc(-r * 1.5, 0, r * 1.15, -0.7, 0.7); c.set_source_rgb(*OUT); c.set_line_width(5); c.stroke()
    c.new_path(); c.arc(r * 1.5, 0, r * 1.15, math.pi - 0.7, math.pi + 0.7); c.stroke()
    c.restore()


def villa_hall(c, t, dim=0.0):
    wall = lerp_c(GOLDW, rgb("6B5A3A"), dim)
    c.rectangle(-2000, -2000, W + 4000, FLOOR + 2000); c.set_source_rgb(*wall); c.fill()
    # Säulen
    for k in range(-3, 7):
        x = k * 330 + 30
        rrect(c, x - 55, 200, 110, FLOOR - 200, 0); fill_out(c, lerp_c(rgb("FFF3D0"), rgb("8A7A5A"), dim), 7)
        for j in range(3):
            line(c, [(x - 30 + j * 30, 230), (x - 30 + j * 30, FLOOR - 40)], 3, rgb("D9C08A"), 0.7)
        rrect(c, x - 75, 170, 150, 40, 8); fill_out(c, GOLD, 6)
        rrect(c, x - 75, FLOOR - 50, 150, 50, 8); fill_out(c, GOLD, 6)
    # Gemälde mit Kevin
    rrect(c, 380, 360, 320, 380, 10); fill_out(c, GOLD2, 12)
    rrect(c, 410, 390, 260, 320, 6); fill_out(c, rgb("8E2A20"), 5)
    draw_bob(c, kevin(x=540, y=700, s=0.33, mouth="grin", brow=-1, arm_l=-0.4, arm_r=2.4))
    # Marmorboden kariert
    c.rectangle(-2000, FLOOR, W + 4000, 3000); c.set_source_rgb(*MARBLE); c.fill()
    for i in range(-14, 22):
        for j in range(0, 12):
            if (i + j) % 2 == 0:
                c.save(); c.translate(540, FLOOR); c.transform(cairo.Matrix(1, 0, 0.0, 0.5, 0, 0))
                c.rectangle(i * 140 - 540 + j * 0, j * 140, 140, 140); c.set_source_rgb(*MARBLE2); c.fill()
                c.restore()
    line(c, [(-2000, FLOOR), (W + 2000, FLOOR)], 7)
    if dim > 0.01:
        c.rectangle(-2000, -2000, W + 4000, H + 4000); c.set_source_rgba(0.05, 0.05, 0.15, 0.35 * dim); c.fill()


def chandelier(c, x, y, s, t):
    c.save(); c.translate(x, y + 0); c.rotate(0.03 * math.sin(t * 1.2)); c.scale(s, s)
    line(c, [(0, -800), (0, 0)], 8, GOLD2)
    c.new_path(); c.save(); c.scale(1, 0.35); c.arc(0, 60, 220, 0, 2 * math.pi); c.restore(); c.set_source_rgb(*GOLD2); c.set_line_width(14); c.stroke()
    for k in range(7):
        xx = -210 + k * 70
        line(c, [(xx, 30), (xx, 90)], 6, GOLD2)
        c.new_path(); c.move_to(xx, 90); c.line_to(xx - 14, 120); c.line_to(xx, 160); c.line_to(xx + 14, 120); c.close_path(); fill_out(c, rgb("D8F4FF"), 3)
        glow(c, xx, 20, 50, (1, 0.95, 0.7), 0.6)
        c.new_path(); c.arc(xx, 20, 9, 0, 2 * math.pi); c.set_source_rgb(*YEL); c.fill()
    c.restore()


def throne(c, x, base, s):
    c.save(); c.translate(x, base); c.scale(s, s)
    rrect(c, -260, -1100, 520, 900, 120); fill_out(c, RED, 9)
    rrect(c, -200, -1040, 400, 760, 90); fill_out(c, rgb("A61E2A"), 6)
    for sg in (-1, 1):
        rrect(c, sg * 300 - 70, -560, 140, 420, 40); fill_out(c, GOLD, 8)
    rrect(c, -300, -330, 600, 160, 40); fill_out(c, RED, 8)
    for sg in (-1, 1):
        rrect(c, sg * 230 - 30, -170, 60, 170, 14); fill_out(c, GOLD, 7)
    star(c, 0, -1130, 70, 0, GOLD, 1.0)
    c.restore()


def big_vacuum(c, x, base, s, t, nozzle, swell=0.0, gauge=0.0, on=1.0, shake=1.0, kev=None, lever=0.0):
    """Riesen-Staubsauger: Tank auf Rädern (x, base = Mitte unten), Schlauch zu nozzle=(nx, ny, ang)."""
    sh = 6 * math.sin(t * 50) * on * shake
    sw = 1 + 0.25 * swell + 0.04 * swell * math.sin(t * 30)
    tx, ty = x + sh, base - 260 * s
    # Schlauch
    nx, ny, ang = nozzle
    hx, hy = tx - 300 * s, ty - 200 * s
    c.new_path(); c.move_to(hx, hy)
    c.curve_to(hx - 300 * s, hy - 300 * s, nx + math.cos(ang) * 500 * s, ny + math.sin(ang) * 500 * s - 200 * s, nx + math.cos(ang) * 200 * s, ny + math.sin(ang) * 200 * s)
    c.set_source_rgb(*OUT); c.set_line_width(110 * s); c.stroke_preserve()
    c.set_source_rgb(*rgb("8E44AD")); c.set_line_width(86 * s); c.stroke_preserve()
    c.set_dash([18 * s, 30 * s]); c.set_source_rgba(0, 0, 0, 0.25); c.set_line_width(86 * s); c.stroke(); c.set_dash([])
    # Düse
    c.save(); c.translate(nx, ny); c.rotate(ang); c.scale(s, s)
    c.new_path(); c.move_to(200, -55); c.line_to(0, -150); c.line_to(0, 150); c.line_to(200, 55); c.close_path(); fill_out(c, rgb("44485A"), 9)
    c.new_path(); c.save(); c.scale(0.3, 1); c.arc(0, 0, 150, 0, 2 * math.pi); c.restore(); fill_out(c, rgb("1E1E2A"), 8)
    c.restore()
    # Tank
    c.save(); c.translate(tx, ty); c.scale(s * sw, s * sw)
    for wx in (-300, 300):
        c.new_path(); c.arc(wx, 200, 90, 0, 2 * math.pi); fill_out(c, rgb("2A2D3A"), 8)
        c.new_path(); c.arc(wx, 200, 35, 0, 2 * math.pi); fill_out(c, GREY, 5)
    rrect(c, -420, -380, 840, 560, 160); fill_out(c, rgb("8E44AD"), 10)
    rrect(c, -360, -330, 260, 140, 60); c.set_source_rgba(1, 1, 1, 0.2); c.fill()
    # Sichtfenster mit Schatten-Wirbel
    c.new_path(); c.arc(80, -60, 170, 0, 2 * math.pi); fill_out(c, rgb("BFE8FF"), 8)
    c.save(); c.new_path(); c.arc(80, -60, 160, 0, 2 * math.pi); c.clip()
    lvl = 100 - 300 * gauge
    c.rectangle(-100, lvl, 360, 400); c.set_source_rgb(*SH); c.fill()
    for k in range(6):
        an = t * 4 + k
        c.new_path(); c.arc(80 + math.cos(an) * 90, -60 + math.sin(an) * 90, 30, 0, 2 * math.pi); c.set_source_rgba(*SH, 0.8); c.fill()
    c.restore()
    text_out(c, "SCHATTEN-SAUGER 3000", 0, 150, 52, WHITE, sw=8)
    # Hebel oben rechts
    rrect(c, 230, -440, 140, 80, 16); fill_out(c, rgb("44485A"), 6)
    la = lerp(0.6, -0.6, lever)
    line(c, [(300, -420), (300 + math.sin(la) * 170, -420 - math.cos(la) * 170)], 18)
    c.new_path(); c.arc(300 + math.sin(la) * 170, -420 - math.cos(la) * 170, 36, 0, 2 * math.pi); fill_out(c, RED if lever < 0.5 else GREEN, 6)
    c.restore()
    if on > 0.01:
        for k in range(3):
            q = (t * 2 + k / 3) % 1
            c.new_path(); c.arc(tx + 420 * s + q * 200 * s, ty - 200 * s - q * 200 * s, (20 + q * 50) * s, 0, 2 * math.pi); c.set_source_rgba(0.8, 0.8, 0.85, 0.6 * (1 - q) * on); c.fill()
    return tx, ty


def lever_pos(x, base, s, lever=0.0):
    tx, ty = x, base - 260 * s
    la = lerp(0.6, -0.6, lever)
    return tx + (300 + math.sin(la) * 170) * s, ty + (-420 - math.cos(la) * 170) * s


def suck_stream(c, t, nx, ny, srcs, a=1.0):
    """Schatten-Klekse fliegen von srcs [(x,y)] spiralig zur Düse."""
    for k, (sx, sy) in enumerate(srcs):
        for j in range(3):
            q = (t * 0.9 + k * 0.13 + j / 3) % 1
            qq = ei(q)
            x = lerp(sx, nx, qq) + math.sin(q * 9 + k) * 60 * (1 - q)
            y = lerp(sy, ny, qq) - math.sin(math.pi * q) * 120
            r = 46 * (1 - 0.6 * q)
            c.new_path(); c.save(); c.translate(x, y); c.rotate(q * 6); c.scale(1.4, 0.7); c.arc(0, 0, r, 0, 2 * math.pi); c.restore()
            c.set_source_rgba(*SH, 0.9 * a); c.fill()
    for k in range(10):
        q = (t * 2 + k / 10) % 1
        an = k * 0.63
        r0 = 380 * (1 - q)
        line(c, [(nx + math.cos(an) * r0 - 140, ny + math.sin(an) * r0), (nx + math.cos(an) * (r0 * 0.7) - 140, ny + math.sin(an) * (r0 * 0.7))], 6, WHITE, 0.5 * a * q)


def long_shadow(c, p, a=0.5, side=1.0, yy=0.42):
    """Langer, gut sichtbarer Boden-Schatten (Abendsonne)."""
    q = dict(p); q.update(x=0, y=0, rot=0)
    c.save(); c.translate(p["x"], p["y"])
    c.transform(cairo.Matrix(1, 0, -0.9 * side, -yy, 0, 0))
    silhouette(c, q, SH, a)
    c.restore()


def tree_shadow(c, x, base, s, a=0.3):
    c.new_path(); c.save(); c.translate(x - 40 * s, base + 50 * s); c.scale(260 * s, 50 * s); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore()
    c.set_source_rgba(*SH, a); c.fill()


def hot_sun(c, x, y, r, t, heat=1.0):
    glow(c, x, y, r * 3.2, (1, 0.6, 0.2), 0.8 * heat)
    for k in range(14):
        an = k * 2 * math.pi / 14 + t * 0.6
        c.new_path(); c.move_to(x + math.cos(an - 0.1) * r * 1.1, y + math.sin(an - 0.1) * r * 1.1)
        c.line_to(x + math.cos(an) * r * (1.7 + 0.15 * math.sin(t * 6 + k)), y + math.sin(an) * r * (1.7 + 0.15 * math.sin(t * 6 + k)))
        c.line_to(x + math.cos(an + 0.1) * r * 1.1, y + math.sin(an + 0.1) * r * 1.1); c.close_path(); fill_out(c, rgb("FFB020"), 5)
    c.new_path(); c.arc(x, y, r, 0, 2 * math.pi); fill_out(c, lerp_c(YEL, rgb("FF8A20"), heat), 8)
    # Gesicht schwitzt
    for ex in (-0.3, 0.3):
        c.new_path(); c.arc(x + ex * r, y - 0.1 * r, 0.1 * r, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
    c.new_path(); c.arc(x, y + 0.3 * r, 0.25 * r, 0.1 * math.pi, 0.9 * math.pi); c.set_source_rgb(*OUT); c.set_line_width(8); c.stroke()


def big_thermo(c, x, y, s, lvl, t):
    c.save(); c.translate(x, y); c.scale(s, s)
    rrect(c, -50, -520, 100, 520, 50); fill_out(c, WHITE, 8)
    c.new_path(); c.arc(0, 40, 90, 0, 2 * math.pi); fill_out(c, RED, 8)
    hh = 60 + 420 * lvl
    rrect(c, -26, -hh, 52, hh + 20, 26); c.set_source_rgb(*RED); c.fill()
    for k in range(6):
        line(c, [(50, -80 - k * 75), (90, -80 - k * 75)], 5)
    if lvl > 0.95:
        for k in range(5):
            an = -math.pi / 2 + (k - 2) * 0.4
            line(c, [(math.cos(an) * 80, -540 + math.sin(an) * 80), (math.cos(an) * 160, -540 + math.sin(an) * 160)], 9, HOT)
    c.restore()


def ice_cone(c, x, y, s, melt, t):
    """(x,y) = Spitze der Waffel."""
    c.save(); c.translate(x, y); c.scale(s, s)
    sq = 1 - 0.55 * melt
    c.save(); c.translate(0, -200); c.scale(1 + 0.4 * melt, sq)
    for k, col in enumerate((PINK, rgb("FFF4C2"))):
        c.new_path(); c.arc(0, -40 - k * 70, 75, 0, 2 * math.pi); fill_out(c, col, 6)
    c.restore()
    # Tropfen
    for k in range(4):
        dx = -60 + k * 40
        ln = melt * (60 + 40 * (k % 2)) + 20 * melt * math.sin(t * 3 + k)
        rrect(c, dx - 10, -210, 20, 30 + ln, 10); c.set_source_rgb(*PINK); c.fill()
        c.new_path(); c.arc(dx, -180 + ln, 13, 0, 2 * math.pi); c.set_source_rgb(*PINK); c.fill()
    c.new_path(); c.move_to(-80, -200); c.line_to(80, -200); c.line_to(0, 0); c.close_path(); fill_out(c, rgb("E0A458"), 6)
    for k in range(-2, 3):
        line(c, [(-60 + k * 30 + 60, -200), (k * 10, -40)], 3, rgb("B07A48"))
    c.restore()


def sweat(c, x, y, s, t, a=1.0):
    for k in range(3):
        q = (t * 1.6 + k / 3) % 1
        dx = x + (k - 1) * 110 * s; dy = y + q * 120 * s
        c.new_path(); c.save(); c.translate(dx, dy); c.scale(s, s * 1.4)
        c.move_to(0, -26); c.curve_to(18, 0, 18, 20, 0, 20); c.curve_to(-18, 20, -18, 0, 0, -26); c.restore()
        c.set_source_rgba(0.5, 0.8, 1.0, a * (1 - q)); c.fill_preserve(); c.set_source_rgba(*OUT, a * (1 - q)); c.set_line_width(3); c.stroke()


def heat_waves(c, t, a=1.0, y0=300, y1=1700):
    for k in range(9):
        y = y0 + (y1 - y0) * ((k / 9 + t * 0.15) % 1)
        c.new_path()
        for i in range(40):
            x = -100 + i * 35
            (c.move_to if i == 0 else c.line_to)(x, y + 12 * math.sin(i * 0.9 + t * 6 + k))
        c.set_source_rgba(1, 0.75, 0.4, 0.28 * a); c.set_line_width(6); c.stroke()


def fridge_open(c, x, t, open_k, inside=None):
    base = FLOOR
    rrect(c, x - 230, base - 1000, 460, 1000, 30); fill_out(c, rgb("D7DEE8"), 9)
    # Innen
    rrect(c, x - 205, base - 975, 410, 950, 20); c.set_source_rgb(*rgb("EAF8FF")); c.fill()
    glow(c, x, base - 700, 420, (0.8, 0.95, 1.0), 0.9 * open_k)
    for yy in (base - 720, base - 420):
        line(c, [(x - 205, yy), (x + 205, yy)], 8, rgb("9FC6E8"))
    # Gemüse / Milch
    rrect(c, x + 80, base - 860, 80, 140, 10); fill_out(c, WHITE, 5)
    c.new_path(); c.arc(x - 120, base - 450, 40, 0, 2 * math.pi); fill_out(c, RED, 5)
    c.new_path(); c.arc(x + 110, base - 460, 36, 0, 2 * math.pi); fill_out(c, rgb("7CC46A"), 5)
    if inside:
        inside(c)
    # Eiskristalle
    for k in range(8):
        r = random.Random(k)
        sparkle(c, x + r.uniform(-180, 180), base - r.uniform(80, 940), 16 + 6 * math.sin(t * 4 + k), 0.8 * open_k)
    # Tür (öffnet nach rechts)
    dw = 460 * (1 - open_k)
    if dw > 4:
        rrect(c, x + 230 - dw, base - 1000, dw, 1000, 30); fill_out(c, rgb("C9D2E0"), 9)
        if dw > 100:
            rrect(c, x + 230 - dw + 30, base - 880, 24, 220, 12); fill_out(c, GREY, 5)
    else:
        pass
    # offene Tür als schmales Band rechts
    if open_k > 0.01:
        ow = 140 * open_k
        c.new_path(); c.move_to(x + 230, base - 1000); c.line_to(x + 230 + ow, base - 1040); c.line_to(x + 230 + ow, base + 40); c.line_to(x + 230, base); c.close_path()
        fill_out(c, rgb("C9D2E0"), 8)


def garden_fence(c, x0, x1, base, col=WHITE):
    for x in range(int(x0), int(x1), 110):
        c.new_path(); c.move_to(x, base); c.line_to(x, base - 300); c.line_to(x + 35, base - 350); c.line_to(x + 70, base - 300); c.line_to(x + 70, base); c.close_path()
        fill_out(c, col, 6)
    for yy in (base - 240, base - 90):
        rrect(c, x0 - 20, yy, x1 - x0 + 40, 36, 8); fill_out(c, col, 6)


def shadow_bird(c, x, y, s, t, k=0, a=1.0):
    fl = math.sin(t * 14 + k * 1.7)
    c.save(); c.translate(x, y); c.scale(s, s)
    c.new_path(); c.move_to(-90, -40 * fl); c.curve_to(-50, -20, -20, -5, 0, 10); c.curve_to(20, -5, 50, -20, 90, -40 * fl)
    c.curve_to(50, 10 - 10 * fl, 20, 25, 0, 30); c.curve_to(-20, 25, -50, 10 - 10 * fl, -90, -40 * fl); c.close_path()
    c.set_source_rgba(*SH, a); c.fill()
    c.new_path(); c.arc(-8, 6, 5, 0, 2 * math.pi); c.arc(10, 6, 5, 0, 2 * math.pi); c.set_source_rgba(1, 1, 1, a); c.fill()
    c.restore()


def park(c, t, cool=1.0):
    town(c, t)
    for x, s in ((100, 1.0), (980, 0.9)):
        tree_shadow(c, x, FLOOR - 40, s, 0.35 * cool)
        tree35(c, x, t, s=s, green=1.0)


# ------------------------------------------------------------------ Bild-Helfer
CAPTIONS_RAW = [
    "*Teil 2!* Kevins *Schatten* zieht bei *dir* ein?",
    "*Ding-Dong!* Kevins *Schatten* mit *Koffer!*",
    "*Darf ich bei dir wohnen?*",
    "Bob hat jetzt *zwei Schatten!*",
    "Der *netteste* Schatten der *Welt!*",
    "Er bringt *alles zurück,* was Kevin *geklaut* hat!",
    "Kevin ist *ganz allein* …",
    "*Dann hat KEINER einen!*",
    "Der *Riesen-Staubsauger:* *SCHLÜRRRF!*",
    "*Kein Schatten* mehr – alle *schwitzen!*",
    "Versteckt im *Kühlschrank!*",
    "Bob hält sich am *Zaun* fest!",
    "*Kevin, hör auf!*",
    "*Ich wollte doch nur, dass du zurückkommst.*",
    "*KNALL!* Tausend Schatten fliegen *heim!*",
    "Kevin *lacht* mit Bob!",
    "*Darf ich auch einziehen?*",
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


def badge(c, u, t):
    s = eback(prog(u, 0.05, 0.4))
    if s <= 0.01:
        return
    c.save(); c.translate(860, 640); c.rotate(0.12 + 0.04 * math.sin(t * 5)); c.scale(s, s)
    rrect(c, -150, -60, 300, 120, 30); fill_out(c, RED, 8)
    text_out(c, "TEIL 2", 0, 22, 70, WHITE, sw=8)
    c.restore()


# ------------------------------------------------------------------ Szenen
def S0(t, u, d):
    """Hook: Regennacht – Kevins Schatten schleppt den Koffer zu Bobs Haus."""
    w, ui = [], []
    w.append(lambda c: porch(c, t, 0.0, 1.0, rain_a=1.0))
    x = lerp(-250, 760, eo(prog(u, 0, d * 0.8)))
    p = kevin(x=x, y=FLOOR + 60, s=0.5, t=t, look=(1, 0), arm_l=-0.3, arm_r=0.3)
    if u < d * 0.8:
        walk(p, t, 9, 0.3)
    p["arm_r"] = 0.25
    w.append(lambda c: KS(c, p, sad=0.8))
    hx, hy = hand(p, 1)
    w.append(lambda c: suitcase(c, hx + 40, hy + 120, 0.6, 0.05 * math.sin(t * 9)))
    SCR.append(lambda c: badge(c, u, t))
    label(u, t, F(0, 0.3), "WAS WÄRE, WENN…", "…KEVINS SCHATTEN BEI DIR EINZIEHT?!", YEL, b_size=80)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.02, 0.02, 0.1), 0.45)],
                cam=dict(z=lerp(0.62, 0.75, eio(prog(u, 0, d))), fx=lerp(400, 600, eio(prog(u, 0, d))), fy=lerp(1050, 1150, eio(prog(u, 0, d)))))


def S1(t, u, d):
    """DING DONG – Bob öffnet, davor steht Kevins Schatten mit Koffer."""
    w, ui = [], []
    ring = F(1, 0.02); op = F(1, 0.45); who = V(1, 8.12)
    ok = eio(prog(u, op - 0.3, op + 0.3))
    w.append(lambda c: porch(c, t, ok, 1.0, rain_a=1.0))
    if ok > 0.3:
        p = bob(x=540, y=FLOOR - 10, s=0.5, t=t, mouth="o" if u > who else "line", es=1.0 + 0.7 * (u > who), brow_up=45 * (u > who),
                look=(1, 0.3), arm_l=-0.3, arm_r=0.3, blink=1.0 if u > op else 0.4)
        if u > who:
            p.update(arm_l=-2.4, arm_r=2.4)
        w.append(D(p))
    sp = kevin(x=820, y=FLOOR + 140, s=0.5, t=t, look=(-1, 0), mirror=True, arm_l=-0.3, arm_r=0.3, rot=0.02 * math.sin(t * 3))
    w.append(lambda c: KS(c, sp, sad=0.8))
    hx, hy = hand(sp, 1)
    w.append(lambda c: suitcase(c, hx - 40, hy + 120, 0.6))
    if ring < u < op:
        ui.append(lambda c: ring_fx(c, 815, FLOOR - 480, t))
        SCR.append(lambda c: WT(c, "DING DONG!", 540, 760, 150 * pop_in(u, ring, 0.12), YEL, t, sw=18))
    if u > who:
        SCR.append(lambda c: WT(c, "KEVINS SCHATTEN?!", 540, 760, 120 * pop_in(u, who, 0.12), WHITE, t, sw=16))
        IMPACTS.append((VA(1, 8.12), 0.4))
    label(u, t, who, "MITTEN IN DER NACHT…", "MIT KOFFER!", YEL)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.02, 0.02, 0.1), 0.35)],
                cam=dict(z=lerp(0.7, 0.8, eio(prog(u, 0, d))), fx=lerp(600, 660, eio(prog(u, 0, d))), fy=lerp(1100, 1150, eio(prog(u, 0, d)))))


def S2(t, u, d):
    """Nah: Schatten mit traurigen Augen im Regen flüstert; Bob schmilzt."""
    w, ui = [], []
    q2 = V(2, 12.5); yes = F(2, 0.9)
    w.append(lambda c: porch(c, t, 1.0, 1.0, rain_a=1.0))
    p = bob(x=430, y=FLOOR - 10, s=0.55, t=t, mouth="frown" if u < q2 else "smile", es=1.0, look=(1, 0.2), arm_l=-0.3, arm_r=0.3,
            brow=0.6 if u < q2 else None, blush=0.6 * (u > q2))
    w.append(D(p))
    sp = kevin(x=760, y=FLOOR + 120, s=0.6, t=t, look=(-1, -0.4), mirror=True, arm_l=-0.4, arm_r=-0.2, sy=0.97 + 0.03 * math.sin(t * 3))
    w.append(lambda c: KS(c, sp, sad=1.0))
    ui.append(lambda c: say(c, 640, 800, ["Kevin ist so", "gemein zu mir …"] if u < q2 else ["Darf ich bei", "dir wohnen?"], pop_in(u, 0.2, 0.2), (0.3, 1), size=54,
                            col=rgb("E6E6F0")))
    if u > q2 + 0.4:
        ui.append(lambda c: hearts_burst(c, u, q2 + 0.4, 430, FLOOR - 560, 6, 4, 220))
    label(u, t, q2, "ER FLÜSTERT…", "DARF ICH BEI DIR WOHNEN?", rgb("C7B5FF"), b_size=90)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.02, 0.02, 0.12), 0.4)],
                cam=dict(z=lerp(0.85, 1.0, eio(prog(u, 0, d))), fx=lerp(620, 600, prog(u, 0, d)), fy=lerp(1150, 1120, prog(u, 0, d))))


def S3(t, u, d):
    """Sonniger Tag: Bob läuft, ZWEI Boden-Schatten links (Bob) und rechts (Kevin-Form)."""
    w, ui = [], []
    left = V(3, 16.24); right = V(3, 16.88)
    w.append(lambda c: town(c, t))
    x = lerp(250, 540, eio(prog(u, 0, d * 0.75)))
    p = bob(x=x, y=FLOOR + 40, s=0.55, t=t, mouth="grin", look=(1, 0), arm_l=-0.3, arm_r=0.3)
    if u < d * 0.75:
        walk(p, t, 12, 0.35)
    else:
        p.update(arm_l=-2.5, arm_r=2.5, happy=True)
    kq = dict(p); kq.update(cap=True, body=KEV)
    w.append(lambda c: long_shadow(c, p, 0.55, side=1.0))
    w.append(lambda c: long_shadow(c, kq, 0.55, side=-1.0))
    w.append(D(p))
    if u > left:
        ui.append(lambda c: text_out(c, "BOB", x - 330, FLOOR + 230, 64 * pop_in(u, left, 0.2), WHITE, sw=10))
    if u > right:
        ui.append(lambda c: text_out(c, "KEVIN", x + 330, FLOOR + 230, 64 * pop_in(u, right, 0.2), KEV, sw=10))
    SCR.append(lambda c: WT(c, "2 SCHATTEN!", 540, 760, 150 * pop_in(u, V(3, 14.96), 0.15), YEL, t, sw=18)) if u > V(3, 14.96) else None
    label(u, t, V(3, 14.96), "AB JETZT…", "ZWEI SCHATTEN!", YEL)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.72, 0.82, eio(prog(u, 0, d))), fx=lerp(420, 540, eio(prog(u, 0, d))), fy=lerp(1100, 1200, prog(u, 0, d))))


def S4(t, u, d):
    """Küche: Schatten deckt den Tisch (Teller fliegen), dann gießt er Omas Blumen am Fenster."""
    w, ui = [], []
    deck = V(4, 20.72); water = V(4, 22.16)
    w.append(lambda c: kitchen(c, t))
    w.append(lambda c: table(c, 320, FLOOR - 220, 560))
    p = bob(x=250, y=FLOOR + 40, s=0.45, sit=0.0, t=t, mouth="grin", happy=u > deck + 0.8, look=(1, -0.3), arm_l=-0.3, arm_r=0.3)
    w.append(D(p))
    # Teller fliegen nacheinander auf den Tisch
    for k in range(3):
        t0 = deck + k * 0.25
        q = eo(prog(u, t0, t0 + 0.4))
        if u > t0:
            px = lerp(760, 180 + k * 150, q); py = lerp(FLOOR - 620, FLOOR - 225, q) - 160 * math.sin(math.pi * q)
            w.append(lambda c, px=px, py=py, k=k, q=q: plate(c, px, py, 0.6, k % 2))
            if q > 0.99:
                w.append(lambda c, k=k: mug(c, 245 + k * 150, FLOOR - 228, 0.45, [RED, YEL, rgb("4ECDC4")][k]))
    # Schatten an der Spüle / Fenster
    sx = lerp(820, 760, prog(u, water - 0.5, water))
    sp = kevin(x=sx, y=FLOOR + 40, s=0.45, t=t, look=(-1, 0) if u < water else (1, -0.6), mirror=u < water, arm_l=-0.3,
               arm_r=2.2 + 0.25 * math.sin(t * 10) if u < water else 2.1, happy=False)
    w.append(lambda c: KS(c, sp, happy=1.0))
    pots = [(650, rgb("FF6FA8")), (800, rgb("C7B5FF")), (950, rgb("FF9F43"))]
    for k, (px, col) in enumerate(pots):
        g = 0.15 + 0.85 * eback(prog(u, water + 0.3 + k * 0.3, water + 0.9 + k * 0.3))
        w.append(lambda c, px=px, col=col, g=g, k=k: flowerpot(c, px, FLOOR - 400, 0.55, g, col, t, k))
    if u > water:
        hx, hy = hand(sp, 1)
        w.append(lambda c: watering_can(c, hx - 20, hy + 40, 0.5, 0.45))
        ui.append(lambda c: drops(c, hx + 105, hy - 10, t))
        SCR.append(lambda c: WT(c, "BLUB BLUB!", 760, 760, 120 * pop_in(u, water, 0.12), rgb("4ECDC4"), t, sw=14))
    if deck < u < water:
        SCR.append(lambda c: WT(c, "KLIRR!", 540, 760, 130 * pop_in(u, deck, 0.12), WHITE, t, sw=16))
    label(u, t, deck, "DER NETTESTE SCHATTEN…", "TISCH DECKEN + BLUMEN GIESSEN!", YEL, a_size=88, b_size=80)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.68, 0.74, eio(prog(u, 0, d))), fx=lerp(480, 640, eio(prog(u, 0, d))), fy=lerp(1000, 1020, prog(u, 0, d))))


def S5(t, u, d):
    """Rückgabe-Runde: Fahrrad für Lena, Ball für Tom, Teddy für Mia – Jubel."""
    w, ui = [], []
    tl = V(5, 27.08); tt_ = V(5, 28.04); tm = V(5, 29.12)
    w.append(lambda c: town(c, t))
    kids = [(lena, 200, tl, "FAHRRAD!"), (tom, 540, tt_, "BALL!"), (mia, 880, tm, "TEDDY!")]
    for k, (fn, x, t0, txt) in enumerate(kids):
        got = u > t0 + 0.35
        jump = abs(math.sin((u - t0) * 7)) * 70 * got * (1 - prog(u, t0 + 1.8, t0 + 2.4))
        q = fn(x=x, y=FLOOR + 120 - jump, s=0.42, t=t, mouth="grin" if got else "frown", happy=got, look=(0, 0),
               arm_l=-2.5 if got else -0.3, arm_r=2.5 if got else 0.3)
        w.append(lambda c, q=q: ground_shadow(c, q, 0.3))
        w.append(D(q))
        if got:
            if k == 0:
                w.append(lambda c, x=x: bicycle(c, x + 120, FLOOR + 160, 0.45, t, tag=0.0))
            elif k == 1:
                ui.append(lambda c, x=x, jump=jump: ball2(c, x + 140, FLOOR - 80 - jump, 40, t * 3))
            else:
                ui.append(lambda c, x=x, jump=jump: teddy(c, x - 120, FLOOR - 90 - jump, 0.7, 0.2))
            ui.append(lambda c, x=x, t0=t0: hearts_burst(c, u, t0 + 0.35, x, FLOOR - 400, 5, k + 2, 160))
    # Schatten flitzt von Kind zu Kind
    if u < tl:
        sx = lerp(-200, 200, eo(prog(u, 0, tl)))
    elif u < tt_:
        sx = lerp(200, 540, eio(prog(u, tl + 0.3, tt_)))
    elif u < tm:
        sx = lerp(540, 880, eio(prog(u, tt_ + 0.3, tm)))
    else:
        sx = lerp(880, 1400, ei(prog(u, tm + 0.6, d)))
    sp = kevin(x=sx, y=FLOOR + 260, s=0.42, t=t, look=(1, 0), arm_l=-2.4, arm_r=2.4)
    walk(sp, t, 16, 0.45); sp.update(arm_l=-2.4, arm_r=2.4)
    w.append(lambda c: KS(c, sp, happy=1.0))
    # was er gerade trägt
    hx, hy = head_pos(sp)
    if u < tl:
        ui.append(lambda c: bicycle(c, sx, hy - 90, 0.35, t, tag=0.0))
    elif u < tt_:
        ui.append(lambda c: ball2(c, sx, hy - 130, 40, t * 3))
    elif u < tm:
        ui.append(lambda c: teddy(c, sx, hy - 150, 0.6))
    for k, (_, _, t0, txt) in enumerate(kids):
        if t0 < u < t0 + 1.4:
            SCR.append(lambda c, txt=txt, t0=t0, k=k: WT(c, txt, 200 + k * 340, 760, 110 * pop_in(u, t0, 0.12), YEL, t, sw=14))
    label(u, t, tl, "HEIMLICH BRINGT ER…", "ALLES ZURÜCK!", YEL)
    return dict(world=w, ui=ui, cam=dict(z=0.68, fx=lerp(480, 600, prog(u, 0, d)), fy=1150))


def S6(t, u, d):
    """Kevin winzig auf dem Riesen-Thron in der leeren Goldhalle – ohne Schatten."""
    w, ui = [], []
    none_ = V(6, 33.41); friends = V(6, 34.56)
    w.append(lambda c: villa_hall(c, t, dim=0.35))
    w.append(lambda c: chandelier(c, 540, 280, 0.9, t))
    w.append(lambda c: (c.new_path(), c.save(), c.translate(560, FLOOR + 30), c.scale(320, 50), c.arc(0, 0, 1, 0, 2 * math.pi), c.restore(),
                        c.set_source_rgba(*SH, 0.35), c.fill()))
    w.append(lambda c: throne(c, 540, FLOOR + 20, 0.75))
    kp = kevin(x=540, y=FLOOR - 230, s=0.28, sit=1.0, t=t, mouth="frown", es=0.9, look=(0, 0.6), arm_l=-0.4, arm_r=0.4,
               tears=0.6 * prog(u, friends, d), tt=t, brow=0.7)
    w.append(D(kp))
    if u > none_:
        ui.append(lambda c: (c.new_path(), c.save(), c.translate(560, FLOOR - 120), c.scale(150, 40), c.arc(0, 0, 1, 0, 2 * math.pi), c.restore(),
                             c.set_source_rgba(1, 0.2, 0.2, 0.9 * pop_in(u, none_, 0.2)), c.set_line_width(9), c.stroke()))
        SCR.append(lambda c: WT(c, "KEIN SCHATTEN …", 540, 760, 110 * pop_in(u, none_, 0.15), rgb("C8CCD8"), t, sw=14))
    if u > friends:
        SCR.append(lambda c: [text_out(c, "Hallo …?", 300 + k * 260, 1150 + k * 60, 70 - k * 15, WHITE, 0.8 - k * 0.25, sw=6) for k in range(3)])
    label(u, t, none_, "GANZ ALLEIN…", "OHNE SCHATTEN. OHNE FREUNDE.", rgb("C8CCD8"), b_size=84)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.05, 0.03, 0.1), 0.5)],
                cam=dict(z=lerp(0.9, 0.55, eio(prog(u, 0, d))), fx=540, fy=lerp(1250, 1000, eio(prog(u, 0, d)))))


def S7(t, u, d):
    """Kevin rastet aus: rot glühend, springt auf, Faust, Dampf."""
    w, ui = [], []
    yell = V(7, 37.28); none_ = V(7, 39.2)
    w.append(lambda c: villa_hall(c, t, dim=0.2))
    rage = prog(u, 0.0, 0.8)
    kp = kevin(x=540, y=FLOOR + 60, s=0.6, t=t, mouth="grin" if u > yell else "line", brow=-1, es=1.1, look=(0, 0.2),
               arm_l=-0.3, arm_r=2.8 + 0.25 * math.sin(t * 14) if u > yell else 0.3, rage=rage, rot=0.03 * math.sin(t * 40) * rage)
    w.append(lambda c: (c.new_path(), c.save(), c.translate(560, FLOOR + 80), c.scale(300, 40), c.arc(0, 0, 1, 0, 2 * math.pi), c.restore(),
                        c.set_source_rgba(1, 0.3, 0.3, 0.15), c.fill()))
    w.append(D(kp))
    hx, hy = head_pos(kp)
    for k in range(2):
        ui.append(lambda c, k=k: puff(c, t, ST[7] + 0.3 + k * 0.7 + ((t - ST[7]) // 1.4) * 1.4, hx + (k * 2 - 1) * 120, hy - 140, 6, WHITE, 0.8, 120))
    if u > yell:
        ui.append(lambda c: say(c, 540, 690, ["Dann hat", "KEINER einen!"] if u > none_ - 0.4 else ["Wenn ich keinen", "Schatten habe …"], pop_in(u, yell, 0.2), (0.0, 1), size=62, col=rgb("FFD6D6")))
    if u > none_:
        IMPACTS.append((VA(7, 39.2), 0.6))
        SCR.append(lambda c: WT(c, "KEINER!", 540, 1300, 170 * pop_in(u, none_, 0.12), RED, t, sw=18))
    label(u, t, 0.6, "", "KEVIN RASTET AUS!", RED)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.5, 0.0, 0.0), 0.45 * rage), lambda c: flash(c, t, ST[7] + none_, 0.2, (1, 0.3, 0.3))],
                cam=dict(z=lerp(0.75, 0.95, eio(prog(u, 0, d))), fx=540, fy=lerp(1150, 1000, eio(prog(u, 0, d))), rot=0.015 * math.sin(t * 35) * (u > none_)))


def S8(t, u, d):
    """Riesen-Staubsauger in der Stadt saugt alle Schatten ein – SCHLÜRRRF."""
    w, ui = [], []
    on = V(8, 41.84); slurp = V(8, 43.89)
    suck = prog(u, on, d - 0.3)
    w.append(lambda c: town(c, t))
    trees = [(-150, 0.8), (230, 0.7)]
    for x, s in trees:
        w.append(lambda c, x=x, s=s: tree_shadow(c, x, FLOOR - 40, s, 0.4 * (1 - suck)))
        w.append(lambda c, x=x, s=s: tree35(c, x, t, s=s, green=1.0))
    vx, vb, vs = 1150, FLOOR + 60, 0.8
    nz = (620, FLOOR - 120, 0.0)
    w.append(lambda c: big_vacuum(c, vx, vb, vs, t, nz, gauge=0.2 + 0.8 * suck, on=1.0 if u > on else 0.0, lever=0.0 if u > on else 1.0))
    lx, ly = lever_pos(vx, vb, vs, 0.0 if u > on else 1.0)
    kp = kevin(x=vx - 120, y=vb - 260 * vs - 380 * vs, s=0.38, t=t, mouth="grin", brow=-1, look=(-1, 0.3), mirror=True, arm_l=-1.8, arm_r=0.3)
    w.append(D(kp))
    # Leute ohne Schatten
    people = [(lena, -60, FLOOR + 220), (tom, 300, FLOOR + 260)]
    for fn, x, y in people:
        q = fn(x=x, y=y, s=0.36, t=t, mouth="o" if u > slurp else "smile", es=1.0 + 0.5 * (u > slurp), look=(1, 0), arm_l=-0.3, arm_r=0.3)
        w.append(lambda c, q=q: ground_shadow(c, q, 0.35 * (1 - suck)))
        w.append(D(q))
    if u > on:
        srcs = [(x - 40, FLOOR - 0) for x, _ in trees] + [(x - 60, y + 30) for _, x, y in people] + [(-300, FLOOR - 300), (100, FLOOR - 500)]
        ui.append(lambda c: suck_stream(c, t, nz[0], nz[1], srcs, 1.0 - 0.6 * prog(u, d - 0.6, d)))
    if u > slurp:
        SCR.append(lambda c: WT(c, "SCHLÜRRRF!", 540, 760, 160 * pop_in(u, slurp, 0.12), rgb("C7B5FF"), t, sw=18))
        IMPACTS.append((VA(8, 43.89), 0.5))
    elif u > on:
        SCR.append(lambda c: WT(c, "WRRRUMM!", 540, 760, 130 * pop_in(u, on, 0.12), WHITE, t, sw=16))
    label(u, t, on, "MIT EINEM RIESEN-STAUBSAUGER…", "ALLE SCHATTEN WEG!", rgb("C7B5FF"), a_size=80)
    return dict(world=w, ui=ui, post=[lambda c: speed_lines(c, t, 0.15 * (u > on))],
                cam=dict(z=lerp(0.5, 0.56, eio(prog(u, 0, d))), fx=lerp(640, 560, eio(prog(u, 0, d))), fy=lerp(1000, 1050, prog(u, 0, d)),
                         rot=0.006 * math.sin(t * 40) * (u > on)))


def S9(t, u, d):
    """Hitze: Spielplatz ohne Schatten, Rutsche glüht, Eis schmilzt, Thermometer platzt, alle schwitzen."""
    w, ui = [], []
    ice = V(9, 47.6); slide_t = V(9, 48.64); sw_t = V(9, 49.64)
    heat = prog(u, 0, 1.2)
    w.append(lambda c: playground(c, t))
    w.append(lambda c: (c.rectangle(-2000, -2000, W + 4000, H + 4000), c.set_source_rgba(1, 0.5, 0.1, 0.18 * heat), c.fill()))
    w.append(lambda c: hot_sun(c, 200, 720, 110, t, heat))
    if u > slide_t:
        g = prog(u, slide_t, slide_t + 0.6)
        x0 = 860
        w.append(lambda c: (c.new_path(), c.move_to(x0 - 10, FLOOR - 520), c.curve_to(x0 - 200, FLOOR - 400, x0 - 300, FLOOR - 80, x0 - 420, FLOOR - 50),
                            c.set_source_rgba(1, 0.25, 0.05, g), c.set_line_width(34), c.stroke(), glow(c, x0 - 220, FLOOR - 280, 360, (1, 0.4, 0.1), 0.7 * g)))
        ui.append(lambda c: [puff(c, t, ST[9] + slide_t + k * 0.5 + ((t - ST[9] - slide_t) // 1.5) * 1.5, 700 + k * 60, FLOOR - 380 + k * 90, 4, rgb("DDDDDD"), 0.9, 80) for k in range(3)])
    lp = lena(x=200, y=FLOOR + 160, s=0.45, t=t, mouth="o" if u > ice else "smile", es=1.0 + 0.4 * (u > ice), look=(1, -0.6), arm_l=-0.3, arm_r=1.9)
    w.append(D(lp))
    hx, hy = hand(lp, 1)
    melt = prog(u, ice, ice + 1.6)
    w.append(lambda c: ice_cone(c, hx + 10, hy + 30, 0.6, melt, t))
    if melt > 0.3:
        w.append(lambda c: (c.new_path(), c.save(), c.translate(hx + 20, FLOOR + 190), c.scale(90 * melt, 22 * melt), c.arc(0, 0, 1, 0, 2 * math.pi), c.restore(), c.set_source_rgb(*PINK), c.fill()))
    tp = tom(x=560, y=FLOOR + 200, s=0.42, t=t, mouth="wavy", es=0.8, look=(0, -1), arm_l=-0.4, arm_r=0.4, sy=1 - 0.05 * math.sin(t * 3))
    w.append(D(tp))
    bp = bob(x=900, y=FLOOR + 180, s=0.45, t=t, mouth="o", es=1.2, look=(-1, -0.6), arm_l=-2.2 + 0.4 * math.sin(t * 12), arm_r=0.3)
    w.append(D(bp))
    if u > sw_t:
        for q in (lp, tp, bp):
            qx, qy = head_pos(q)
            ui.append(lambda c, qx=qx, qy=qy, q=q: sweat(c, qx, qy - 80, q["s"] * 1.2, t + qx))
    ui.append(lambda c: big_thermo(c, 1000, 900, 0.8, clamp(0.3 + 0.7 * prog(u, 0, sw_t + 0.3)), t))
    w.append(lambda c: heat_waves(c, t, heat, 500, 1600))
    if u > ice and u < slide_t:
        SCR.append(lambda c: WT(c, "SCHMELZ!", 540, 760, 130 * pop_in(u, ice, 0.12), PINK, t, sw=16))
    if slide_t < u < sw_t:
        SCR.append(lambda c: WT(c, "ZISCH!", 540, 760, 140 * pop_in(u, slide_t, 0.12), HOT, t, sw=16))
    if u > sw_t:
        SCR.append(lambda c: WT(c, "45 °C!", 540, 760, 160 * pop_in(u, sw_t, 0.12), RED, t, sw=18))
    label(u, t, V(9, 46.08), "PLÖTZLICH…", "NIRGENDWO MEHR SCHATTEN!", HOT, b_size=90)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.6, 0.68, eio(prog(u, 0, d))), fx=lerp(520, 580, prog(u, 0, d)), fy=lerp(1050, 1100, prog(u, 0, d))))


def S10(t, u, d):
    """Kühlschrank auf: zwei frierende Schatten winken – dann Sprint durch die Hitze."""
    w, ui = [], []
    op = V(10, 52.3); run = V(10, 53.62)
    if u < run:
        w.append(lambda c: kitchen(c, t))
        ok = eio(prog(u, op - 0.4, op + 0.1))

        def inside(c):
            for k, fn in enumerate((bob, kevin)):
                q = fn(x=650 + k * 200, y=FLOOR - 440, s=0.22, t=t, rot=0.05 * math.sin(t * 30 + k), arm_l=-2.4 + 0.3 * math.sin(t * 9 + k), arm_r=0.3)
                if k == 1:
                    KS(c, q, happy=1.0)
                else:
                    shadow_guy(c, q, happy=1.0)
        w.append(lambda c: fridge_open(c, 750, t, ok, inside))
        p = bob(x=lerp(150, 340, eo(prog(u, 0, op))), y=FLOOR + 60, s=0.5, t=t, mouth="o" if u > op else "frown", es=1.0 + 0.5 * (u > op),
                brow_up=40 * (u > op), look=(1, -0.4), arm_l=-0.3, arm_r=2.0 if u > op - 0.5 else 0.3)
        hx, hy = head_pos(p)
        w.append(D(p))
        w.append(lambda c: sweat(c, hx, hy - 90, 0.6, t))
        if u > op:
            ui.append(lambda c: puff(c, t, ST[10] + op, 740, FLOOR - 650, 10, (0.85, 0.95, 1.0), 1.2, 260))
            SCR.append(lambda c: WT(c, "BRRR!", 760, 760, 140 * pop_in(u, op, 0.12), rgb("9FE3FF"), t, sw=16))
        cam = dict(z=lerp(0.72, 0.8, eio(prog(u, 0, run))), fx=lerp(500, 640, eio(prog(u, 0, run))), fy=1000)
        label(u, t, op, "ABER…", "IM KÜHLSCHRANK VERSTECKT!", rgb("9FE3FF"), b_size=90)
    else:
        rq = u - run
        off = rq * 700
        w.append(lambda c: (town(c, t, off=off), c.rectangle(-4000, -4000, 10000, 10000), c.set_source_rgba(1, 0.5, 0.1, 0.2), c.fill()))
        w.append(lambda c: hot_sun(c, 880, 680, 100, t, 1.0))
        p = bob(x=640, y=FLOOR + 140, s=0.45, t=t, mouth="line", brow=-1, look=(1, 0))
        walk(p, t, 20, 0.6)
        figs = []
        for k, fn in enumerate((bob, kevin)):
            q = fn(x=380 - k * 220, y=FLOOR + 140, s=0.42, t=t + k * 0.3, look=(1, 0))
            walk(q, t + k * 0.3, 20, 0.6)
            figs.append((k, q))
        for k, q in figs:
            w.append(lambda c, k=k, q=q: KS(c, q) if k == 1 else shadow_guy(c, q))
        w.append(D(p))
        w.append(lambda c: heat_waves(c, t, 1.0, 600, 1500))
        SCR.append(lambda c: WT(c, "LOS, ZU KEVIN!", 540, 760, 120 * pop_in(u, run, 0.12), YEL, t, sw=16))
        POST.append(lambda c: speed_lines(c, t, 0.3))
        cam = dict(z=0.7, fx=540, fy=1100)
        label(u, t, run - 0.1, "", "DURCH DIE HITZE!", HOT)
    return dict(world=w, ui=ui, cam=cam)


def S11(t, u, d):
    """Villa-Garten: Düse zieht Bob – er hält sich waagerecht am Gartenzaun fest, die Schatten an seinen Füßen."""
    w, ui = [], []
    roar = V(11, 57.12); grip = V(11, 58.8)
    w.append(lambda c: (town(c, t), villa36(c, 1500, t, night=0.0)))
    nz = (1080, FLOOR - 420, math.pi)
    w.append(lambda c: big_vacuum(c, 1800, FLOOR + 60, 0.75, t, nz, gauge=0.95))
    w.append(lambda c: garden_fence(c, -500, 340, FLOOR + 40))
    pull = eo(prog(u, roar - 0.3, grip))
    ang = lerp(0.0, -math.pi / 2, pull)
    shake = 0.06 * math.sin(t * 25) * pull
    p = bob(x=lerp(500, 560, pull), y=lerp(FLOOR - 100, FLOOR - 300, pull), s=0.4, t=t, center=True, rot=ang + shake, mouth="o", es=1.3, brow_up=40,
            look=(-1, 0), arm_l=math.pi - 0.1, arm_r=math.pi + 0.1, leg_l=0.3 * math.sin(t * 20), leg_r=-0.3 * math.sin(t * 20))
    # Schatten hängen an den Füßen
    fx_ = p["x"] + 300 * pull + 40 * (1 - pull); fy_ = p["y"] + 110 * (1 - pull)
    for k, fn in enumerate((bob, kevin)):
        q = fn(x=fx_ + 170 + k * 190, y=fy_ + (k - 0.5) * 60, s=0.3, t=t, center=True, rot=ang + 0.15 * math.sin(t * 18 + k), arm_l=math.pi, arm_r=math.pi, sy=1.0 + 0.3 * pull)
        w.append(lambda c, k=k, q=q: KS(c, q, eyes=1.0) if k == 1 else shadow_guy(c, q))
    w.append(D(p))
    ui.append(lambda c: [line(c, [(x, y), (x + 220, y)], 8, WHITE, 0.6) for x, y in
                         [((k * 260 - t * 1800) % 1600 - 300, FLOOR - 700 + k * 90) for k in range(8)]])
    ui.append(lambda c: [B.sparkle(c, ((k * 300 - t * 1200) % 1400), FLOOR - 500 + 60 * math.sin(k + t * 4), 18, 0.6) for k in range(5)])
    if u > roar:
        SCR.append(lambda c: WT(c, "ROOOAAAR!", 540, 760, 140 * pop_in(u, roar, 0.12), rgb("C7B5FF"), t, sw=16)) if u < grip else None
    if u > grip:
        SCR.append(lambda c: WT(c, "FESTHALTEN!", 540, 760, 140 * pop_in(u, grip, 0.12), YEL, t, sw=16))
        IMPACTS.append((VA(11, 58.8), 0.3))
    label(u, t, grip, "DER SAUGER BRÜLLT…", "NUR NOCH DER ZAUN!", YEL)
    return dict(world=w, ui=ui, post=[lambda c: speed_lines(c, t, 0.35 * pull)],
                cam=dict(z=0.62, fx=lerp(620, 700, pull), fy=lerp(1100, 1050, pull), rot=0.01 * math.sin(t * 30) * pull))


def S12(t, u, d):
    """Kevins Schatten springt vor das Rohr, Arme ausgebreitet: 'Kevin, hör auf!'"""
    w, ui = [], []
    jump = V(12, 61.12); shout = V(12, 63.25); mine = V(12, 64.24)
    w.append(lambda c: (town(c, t), villa36(c, 1500, t, night=0.0)))
    nz = (1000, FLOOR - 360, math.pi)
    vx, vb, vs = 1650, FLOOR + 60, 0.75
    w.append(lambda c: big_vacuum(c, vx, vb, vs, t, nz, gauge=0.95))
    kp = kevin(x=vx - 80, y=vb - 260 * vs - 380 * vs, s=0.36, t=t, mouth="o" if u > shout else "grin", es=1.0 + 0.5 * (u > shout), brow=None if u > shout else -1,
               look=(-1, 0.4), mirror=True, arm_l=-1.8 if u < mine else -0.3, arm_r=0.3)
    w.append(D(kp))
    w.append(lambda c: garden_fence(c, -500, 340, FLOOR + 40))
    jq = eo(prog(u, jump - 0.2, jump + 0.4))
    sx = lerp(400, 760, jq); sy = FLOOR + 40 - 260 * math.sin(math.pi * jq)
    sp = kevin(x=sx, y=sy, s=0.45, t=t, look=(1, -0.3), arm_l=-2.0 if u > jump else -0.3, arm_r=2.0 if u > jump else 0.3,
               sx=1.0 + 0.08 * math.sin(t * 20) * (u > jump), rot=0.05 * math.sin(t * 16) * (u > jump))
    w.append(lambda c: KS(c, sp, eyes=1.0))
    p = bob(x=230, y=FLOOR + 40, s=0.4, t=t, mouth="o", es=1.2, look=(1, 0), arm_l=-0.4, arm_r=1.5)
    w.append(D(p))
    if u > shout:
        ui.append(lambda c: say(c, 560, 760, ["Kevin, hör auf!"] if u < mine else ["Ich bin doch", "dein Schatten!"], pop_in(u, shout, 0.2), (0.3, 1), size=60, col=rgb("E6E6F0")))
        IMPACTS.append((VA(12, 63.25), 0.4))
    label(u, t, jump, "DA SPRINGT…", "KEVINS SCHATTEN VORS ROHR!", YEL, b_size=86)
    return dict(world=w, ui=ui, post=[lambda c: speed_lines(c, t, 0.2)],
                cam=dict(z=lerp(0.62, 0.72, eio(prog(u, 0, d))), fx=lerp(700, 860, eio(prog(u, 0, d))), fy=lerp(1050, 1000, prog(u, 0, d))))


def S13(t, u, d):
    """Kevin nah: Hebel auf AUS, Träne, 'Ich wollte doch nur, dass du zurückkommst.'"""
    w, ui = [], []
    off = V(13, 66.72); tear = V(13, 68.08); line_ = V(13, 69.2)
    w.append(lambda c: (sky(c, rgb("8EC9F2"), rgb("E3F3FF")), cloud(c, 200, 300, 1.0), cloud(c, 850, 220, 0.8)))
    vx, vb, vs = 540, FLOOR + 900, 1.2
    lev = eo(prog(u, off - 0.2, off + 0.2))
    w.append(lambda c: big_vacuum(c, vx, vb, vs, t, (-600, FLOOR + 700, math.pi), gauge=0.95, on=1.0 - lev, shake=0.4, lever=lev))
    ty = vb - 260 * vs - 380 * vs
    kp = kevin(x=380, y=ty + 40, s=0.6, t=t, mouth="frown", brow=0.8, es=1.0, look=(0.6, 0.4) if u < line_ else (0.3, -0.2), arm_l=-0.3,
               arm_r=lerp(1.9, 0.6, prog(u, off + 0.3, off + 0.8)), tears=prog(u, tear, tear + 0.4), tt=t)
    w.append(D(kp))
    if u > line_:
        ui.append(lambda c: say(c, 540, 760, ["Ich wollte doch nur,", "dass du zurückkommst."], pop_in(u, line_, 0.2), (-0.3, 1), size=50, col=rgb("E6E6F0")))
    if u > off:
        SCR.append(lambda c: WT(c, "KLICK.", 760, 760, 120 * pop_in(u, off, 0.12), WHITE, t, sw=14)) if u < line_ else None
    label(u, t, off, "KEVIN…", "…LÄSST LOS.", rgb("9FC6E8"))
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.05, 0.08, 0.2), 0.5 * prog(u, off, d))],
                cam=dict(z=lerp(0.85, 1.0, eio(prog(u, 0, d))), fx=lerp(520, 440, eio(prog(u, 0, d))), fy=lerp(950, 900, prog(u, 0, d))))


def S14(t, u, d):
    """Umarmung – KNALL – Staubsauger platzt, tausend Schatten fliegen wie Vögel über die Stadt."""
    w, ui = [], []
    hug = V(14, 72.16); bang = V(14, 73.52); birds = V(14, 75.76)
    w.append(lambda c: (town(c, t), villa36(c, 1500, t, night=0.0)))
    vx, vb, vs = 1650, FLOOR + 60, 0.75
    if u < bang:
        sw = prog(u, hug, bang)
        w.append(lambda c: big_vacuum(c, vx, vb, vs, t, (1000, FLOOR - 360, math.pi), swell=sw, gauge=1.0, on=0.3, shake=2.0 * sw))
    else:
        ui.append(lambda c: puff(c, t, ST[14] + bang, vx, vb - 400, 16, rgb("C7B5FF"), 1.4, 600))
        w.append(lambda c: [(c.save(), c.translate(vx + (k - 2) * 260 * eo(prog(u, bang, bang + 1)), vb - 300 * math.sin(math.pi * prog(u, bang, bang + 1.2)) - 100 + k * 30 * prog(u, bang, d)),
                             c.rotate(k + t * 3), rrect(c, -60, -40, 120, 80, 16), fill_out(c, rgb("8E44AD"), 6), c.restore()) for k in range(5)])
    # Kevin + Schatten umarmen sich
    hq = eo(prog(u, hug - 0.3, hug + 0.3))
    kp = kevin(x=lerp(680, 700, hq), y=FLOOR + 60, s=0.45, t=t, mouth="frown" if u < bang else "o", brow=0.6 if u < bang else None, es=1.0 + 0.5 * (u > bang),
               look=(-1, 0), mirror=True, arm_l=-1.6 * hq, arm_r=0.3, tears=0.5, tt=t)
    sp = kevin(x=lerp(500, 600, hq), y=FLOOR + 60, s=0.45, t=t, look=(1, 0), arm_l=-0.3, arm_r=lerp(0.3, 1.6, hq))
    w.append(lambda c: KS(c, sp, happy=1.0 if u > hug + 0.3 else 0.0))
    w.append(D(kp))
    p = bob(x=230, y=FLOOR + 40, s=0.4, t=t, mouth="smile" if u < bang else "o", es=1.0 + 0.4 * (u > bang), look=(1, -0.5 if u > bang else 0), arm_l=-0.4, arm_r=0.4)
    w.append(D(p))
    if u > hug + 0.3 and u < bang:
        ui.append(lambda c: hearts_burst(c, u, hug + 0.3, 650, FLOOR - 450, 6, 8, 180))
    if u > bang:
        n = 36
        for k in range(n):
            r = random.Random(k)
            t0 = bang + r.uniform(0, 1.6)
            if u > t0:
                q = (u - t0) / 2.5
                bx = vx + (r.uniform(-1400, -200)) * q + r.uniform(-80, 80)
                by = vb - 500 - r.uniform(500, 1400) * min(q, 1.2) + 60 * math.sin(q * 6 + k)
                ui.append(lambda c, bx=bx, by=by, k=k: shadow_bird(c, bx, by, 0.7 + 0.3 * (k % 3), t, k))
        SCR.append(lambda c: WT(c, "KNALL!", 540, 760, 180 * pop_in(u, bang, 0.12), YEL, t, sw=20)) if u < birds else None
        IMPACTS.append((VA(14, 73.52), 0.9))
    if u > birds:
        SCR.append(lambda c: WT(c, "FLIEGT HEIM!", 540, 760, 130 * pop_in(u, birds, 0.12), WHITE, t, sw=16))
    label(u, t, bang, "EINE UMARMUNG…", "TAUSEND SCHATTEN FLIEGEN HEIM!", YEL, b_size=80)
    cz = lerp(0.62, 0.5, eio(prog(u, bang, d)))
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[14] + bang, 0.3)],
                cam=dict(z=cz, fx=lerp(700, 800, eio(prog(u, bang, d))), fy=lerp(1050, 850, eio(prog(u, bang, d)))))


def S15(t, u, d):
    """Park: kühl, große Baumschatten, Bob + Kevin lachen, jeder mit seinem Schatten."""
    w, ui = [], []
    laugh = V(15, 82.16)
    w.append(lambda c: park(c, t, 1.0))
    p = bob(x=380, y=FLOOR + 140, s=0.5, t=t, mouth="grin", happy=u > laugh, look=(1, 0), arm_l=-0.3, arm_r=0.6,
            rot=0.06 * math.sin(t * 12) * (u > laugh))
    kp = kevin(x=720, y=FLOOR + 140, s=0.5, t=t, mouth="grin", happy=u > laugh, look=(-1, 0), mirror=True, arm_l=-0.3, arm_r=0.6,
               rot=-0.06 * math.sin(t * 12) * (u > laugh), blush=0.5)
    w.append(lambda c: long_shadow(c, p, 0.45, side=1.0, yy=0.3))
    kq = dict(kp)
    w.append(lambda c: long_shadow(c, kq, 0.45, side=-1.0, yy=0.3))
    w.append(D(p)); w.append(D(kp))
    w.append(lambda c: ice_cone(c, hand(p, 1)[0] + 10, hand(p, 1)[1] + 40, 0.45, 0.0, t))
    w.append(lambda c: ice_cone(c, hand(kp, 1)[0] - 10, hand(kp, 1)[1] + 40, 0.45, 0.0, t))
    ui.append(lambda c: [shadow_bird(c, (k * 300 + t * 120) % 1600 - 300, 500 + 60 * math.sin(t + k), 0.5, t, k) for k in range(4)])
    if u > laugh:
        SCR.append(lambda c: WT(c, "HAHAHA!", 540, 760, 150 * pop_in(u, laugh, 0.12), YEL, t, sw=18))
        ui.append(lambda c: hearts_burst(c, u, laugh, 550, FLOOR - 450, 8, 11, 260))
    label(u, t, laugh, "ENDLICH WIEDER KÜHL…", "KEVIN LACHT MIT BOB!", PINK)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.62, 0.78, eio(prog(u, 0, d))), fx=550, fy=lerp(1050, 1150, eio(prog(u, 0, d)))))


def S16(t, u, d):
    """TWIST: Morgen, DING DONG – Kevin selbst mit Koffer, sein Schatten winkt dahinter."""
    w, ui = [], []
    ring = V(16, 85.2); op = V(16, 86.28); who = V(16, 87.24); ask = V(16, 88.77)
    ok = eio(prog(u, op - 0.3, op + 0.2))
    w.append(lambda c: porch(c, t, ok, 0.0))
    if ok > 0.3:
        p = bob(x=540, y=FLOOR - 10, s=0.5, t=t, mouth="o" if u > who else "smile", es=1.0 + 0.7 * (u > who), brow_up=45 * (u > who),
                look=(1, 0.3), arm_l=-0.3, arm_r=0.3)
        w.append(D(p))
    sp = kevin(x=980, y=FLOOR + 110, s=0.42, t=t, look=(-1, 0), mirror=True, arm_l=-0.3, arm_r=2.4 + 0.4 * math.sin(t * 9))
    w.append(lambda c: KS(c, sp, happy=1.0))
    kp = kevin(x=800, y=FLOOR + 150, s=0.5, t=t, mouth="grin", blush=0.6, look=(-1, -0.2), mirror=True, arm_l=-0.3, arm_r=0.3)
    w.append(lambda c: ground_shadow(c, kp, 0.0))
    w.append(D(kp))
    hx, hy = hand(kp, 1)
    w.append(lambda c: suitcase(c, hx - 40, hy + 120, 0.6, col=rgb("2E8B57")))
    if ring < u < op:
        ui.append(lambda c: ring_fx(c, 815, FLOOR - 480, t))
        SCR.append(lambda c: WT(c, "DING DONG!", 540, 760, 150 * pop_in(u, ring, 0.12), YEL, t, sw=18))
    if u > ask:
        ui.append(lambda c: say(c, 700, 790, ["Darf ich auch", "einziehen?"], pop_in(u, ask, 0.2), (0.2, 1), size=60, col=rgb("E8FFE8")))
        ui.append(lambda c: text_out(c, "?!", 400, FLOOR - 640 + 10 * math.sin(t * 8), 140 * pop_in(u, ask + 0.6, 0.15), RED, sw=12))
        IMPACTS.append((VA(16, 88.77), 0.4))
    elif u > who:
        SCR.append(lambda c: WT(c, "KEVIN?!", 540, 760, 160 * pop_in(u, who, 0.12), KEV, t, sw=18))
    label(u, t, who, "AM NÄCHSTEN MORGEN…", "KEVIN MIT KOFFER!", KEV)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.68, 0.78, eio(prog(u, 0, d))), fx=lerp(620, 700, eio(prog(u, 0, d))), fy=lerp(1100, 1150, eio(prog(u, 0, d)))))


def S17(t, u, d):
    schreib = F(17, 0.5)
    folge = F(17, 0.8)
    w = [lambda c: park(c, t)]
    kq = prog(u, 0, 0.3)

    def endcard(c):
        c.set_source_rgba(0.03, 0.04, 0.15, 0.55 * kq); c.paint()
        s1 = max(0.001, eback(prog(u, 0.05, 0.35)))
        text_out(c, "Würdest DU einen", 540, 420, 84 * s1, WHITE, sw=14)
        text_out(c, "SCHATTEN", 540, 540, 110 * s1, YEL, sw=16)
        text_out(c, "bei dir wohnen lassen?", 540, 660, 80 * s1, rgb("FF9F43"), sw=16)
        s2 = max(0.001, eback(prog(u, 0.4, 0.7)))
        pb = bob(x=360, y=1320, s=0.42 * s2, mouth="grin", happy=True, arm_l=-2.6, arm_r=2.6, t=t)
        sb = kevin(x=720, y=1320 - abs(math.sin(t * 5)) * 30, s=0.42 * s2, arm_l=-2.6, arm_r=2.6 + 0.3 * math.sin(t * 8), t=t, mirror=True)
        draw_bob(c, pb)
        KS(c, sb, happy=1.0)
        text_out(c, "Schreib's in die Kommentare!", 540, 1430, 56 * max(0.001, eback(prog(u, schreib, schreib + 0.3))), YEL)
        s4 = max(0.001, eback(prog(u, folge, folge + 0.3)))
        pul = 1 + 0.06 * math.sin(max(0, u - folge - 0.3) * 8)
        c.save(); c.translate(540, 1570); c.scale(s4 * pul, s4 * pul)
        rrect(c, -330, -75, 660, 150, 75); fill_out(c, RED, 8)
        c.restore()
        text_out(c, "+ Folge Bob", 540, 1595, 72 * s4 * pul, WHITE, sw=10)
    return dict(world=w, ui=[], cam=dict(z=0.7, fx=540, fy=1100), post=[endcard])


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
        os.makedirs("stills63", exist_ok=True)
        for ts in sys.argv[2:]:
            render_png(float(ts), f"stills63/f_{float(ts):05.2f}.png")
    elif sys.argv[1] == "st":
        print(ST, DUR)
    elif sys.argv[1] == "sheet":
        os.makedirs("stills63", exist_ok=True)
        ts = []
        for i in range(len(FNS)):
            for f in (0.3, 0.85):
                ts.append(round(ST[i] + f * (ST[i + 1] - ST[i]), 2))
        for tt in ts:
            render_png(tt, f"stills63/s_{tt:06.2f}.png")
        print(" ".join(f"stills63/s_{tt:06.2f}.png" for tt in ts))
    else:
        render_range(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
