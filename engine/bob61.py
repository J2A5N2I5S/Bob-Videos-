#!/usr/bin/env python3
"""Was wäre, wenn Bobs Schatten über Nacht in eine andere Stadt umzieht? (>60 s)

Neu: Schatten als eigene Figur (Silhouette mit weißen Augen, Sonnenbrille, Koffer), echter Boden-Schatten
unter den Figuren (Bob hat keinen), Zettel „Bin weg. Brauche Urlaub.“, Schulhof mit Backstein-Schule,
Hüpfkästchen + Basketballkorb, Postkarte „Grüße aus Sonnenhafen“ mit schwarzem Daumenabdruck,
Jahrmarkt mit Riesenrad, Zelten + Wimpeln, Heißluftballon-Flug über Felder, Fluss, Windräder und Meer,
Sonnenhafen-Strand mit bunten Häusern, Sonnenschirmen und Muscheln, Rückblende „Bob vor dem Bildschirm“,
Kevins Kescher + Riesen-Glas mit Deckel, Preisschild 1.000.000 €, Hafen mit Booten in einer Reihe,
Hafenmauer mit Poller, Fang in Zeitlupe, Sonnenuntergangs-Heimflug,
Twist: Kevins Schatten fehlt – Zettel „Bin bei Bob.“"""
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
from bob35 import puff
from bob41 import speed_lines
from bob44 import glow, hot_air_balloon
from bob21 import bedroom as bedroom21, bed, blanket
from bob60 import sky, cloud, town, hand, kevin, lena, mia, tom, ali, night_sky, KEV, LENA, MIA, TOM, ALI, WOOD, WOOD2

try:
    from vo61_segments import SEGS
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


SH = (0.07, 0.07, 0.13)
SAND = rgb("F4D9A0"); SAND2 = rgb("E2BC78")
SEA = rgb("2FA6D9"); SEA2 = rgb("1B7FB0")
BRICK = rgb("C8664A")


def D(p):
    return lambda c: draw_bob(c, p)


# ------------------------------------------------------------------ Schatten
def silhouette(c, p, col=SH, a=1.0):
    c.push_group()
    draw_bob(c, p)
    pat = c.pop_group()
    c.set_source_rgba(*col, a); c.mask(pat)


def ground_shadow(c, p, a=0.35, side=1.0):
    """Flacher Boden-Schatten einer Figur (Sonne von links oben)."""
    q = dict(p); q.update(x=0, y=0, rot=0)
    c.save(); c.translate(p["x"], p["y"])
    c.transform(cairo.Matrix(1, 0, -1.1 * side, -0.16, 0, 0))
    silhouette(c, q, SH, a)
    c.restore()


def shadow_guy(c, p, a=1.0, shades=0.0, eyes=1.0, sad=0.0, happy=0.0, suitcase=0.0):
    """Stehender Schatten als eigene Figur (Silhouette + weiße Augen)."""
    silhouette(c, p, SH, a)
    hx, hy = head_pos(p)
    s = p["s"] * p.get("sy", 1.0)
    m = -1 if p.get("mirror") else 1
    lx, ly = p.get("look", (0, 0))
    if eyes > 0.01 and shades < 0.5:
        for ex in (-55, 55):
            ex_ = hx + (ex + p.get("head_dx", 0)) * s * m
            ey = hy - 10 * s
            if happy > 0.5:
                c.new_path(); c.arc(ex_, ey + 10 * s, 26 * s, math.pi * 1.1, math.pi * 1.9)
                c.set_source_rgba(1, 1, 1, a); c.set_line_width(10 * s); c.stroke()
            else:
                c.new_path(); c.save(); c.translate(ex_ + lx * 8 * s * m, ey + ly * 8 * s); c.scale(1, eyes)
                c.arc(0, 0, 28 * s, 0, 2 * math.pi); c.restore(); c.set_source_rgba(1, 1, 1, a); c.fill()
                if sad > 0.01:
                    c.new_path(); c.move_to(ex_ - 30 * s, ey - 40 * s - (8 if ex < 0 else -8) * s * sad * m)
                    c.line_to(ex_ + 30 * s, ey - 40 * s + (8 if ex < 0 else -8) * s * sad * m)
                    c.set_source_rgba(1, 1, 1, a * sad); c.set_line_width(7 * s); c.stroke()
    if shades > 0.01:
        c.save(); c.translate(hx, hy - 10 * s); c.scale(s, s)
        for ex in (-58, 58):
            rrect(c, ex - 48, -30, 96, 62, 24); c.set_source_rgba(0.15, 0.15, 0.2, a * shades); c.fill_preserve()
            c.set_source_rgba(1, 1, 1, a * shades); c.set_line_width(6); c.stroke()
            c.new_path(); c.move_to(ex - 30, -16); c.line_to(ex - 8, -16); c.set_source_rgba(1, 1, 1, 0.7 * a * shades); c.set_line_width(6); c.stroke()
        line(c, [(-10, -10), (10, -10)], 6, WHITE, a * shades)
        c.restore()


def suitcase(c, x, y, s, rot=0.0, col=rgb("C0392B")):
    """y = Unterkante."""
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    rrect(c, -110, -170, 220, 170, 22); fill_out(c, col, 7)
    rrect(c, -40, -205, 80, 40, 14); c.set_source_rgb(*OUT); c.set_line_width(9); c.stroke()
    for sx in (-60, 60):
        line(c, [(sx, -170), (sx, 0)], 8, rgb("8E2A20"))
    rrect(c, -50, -110, 60, 40, 8); fill_out(c, WHITE, 4)
    c.restore()


def note(c, x, y, s, rot, lines_, a=1.0, col=rgb("FFF7C2")):
    if s <= 0.01:
        return
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    c.push_group()
    rrect(c, -230, -150, 460, 300, 10); fill_out(c, col, 7)
    for k in range(5):
        line(c, [(-200, -80 + k * 52), (200, -80 + k * 52)], 2, rgb("9FC6E8"), 0.8)
    line(c, [(-160, -150), (-160, 150)], 2, rgb("F08080"), 0.8)
    for k, l in enumerate(lines_):
        text_out(c, l, 20, -60 + k * 78 + (40 if len(lines_) == 1 else 0), 54, rgb("2A2D6A"), sw=0)
    # Schatten-Daumen
    c.new_path(); c.save(); c.translate(165, 105); c.scale(30, 38); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore()
    c.set_source_rgb(*SH); c.fill()
    c.pop_group_to_source(); c.paint_with_alpha(a)
    c.restore()


def thumbprint(c, x, y, s, a=1.0):
    c.save(); c.translate(x, y); c.scale(s, s)
    c.new_path(); c.save(); c.scale(0.8, 1); c.arc(0, 0, 60, 0, 2 * math.pi); c.restore()
    c.set_source_rgba(*SH, a); c.fill()
    for k in range(5):
        c.new_path(); c.save(); c.scale(0.8, 1); c.arc(0, 6, 12 + k * 10, math.pi * 1.1, math.pi * 1.9); c.restore()
        c.set_source_rgba(0.35, 0.35, 0.45, 0.8 * a); c.set_line_width(4); c.stroke()
    c.restore()


def postcard(c, x, y, s, rot, t, a=1.0):
    if s <= 0.01:
        return
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    rrect(c, -360, -240, 720, 480, 18); fill_out(c, rgb("FFFDF5"), 8)
    # Bild links: Strand
    c.save(); rrect(c, -330, -210, 400, 420, 12); c.clip()
    c.rectangle(-330, -210, 400, 420); c.set_source_rgb(*rgb("8FD8FF")); c.fill()
    c.new_path(); c.arc(-60, -110, 50, 0, 2 * math.pi); c.set_source_rgb(*YEL); c.fill()
    c.rectangle(-330, 10, 400, 100); c.set_source_rgb(*SEA); c.fill()
    for k in range(4):
        line(c, [(-320 + k * 100, 40 + k % 2 * 30), (-270 + k * 100, 40 + k % 2 * 30)], 5, WHITE, 0.7)
    c.rectangle(-330, 100, 400, 120); c.set_source_rgb(*SAND); c.fill()
    # Palme
    line(c, [(-230, 140), (-210, 40), (-200, -40)], 16, rgb("8B5A2B"))
    for k in range(5):
        an = -2.6 + k * 0.55
        c.new_path(); c.move_to(-200, -40); c.curve_to(-200 + math.cos(an) * 60, -40 + math.sin(an) * 60 - 20, -200 + math.cos(an) * 110, -40 + math.sin(an) * 110,
                                                       -200 + math.cos(an) * 130, -40 + math.sin(an) * 110 + 30)
        c.set_source_rgb(*rgb("3FA35A")); c.set_line_width(18); c.stroke()
    c.restore()
    rrect(c, -330, -210, 400, 420, 12); c.set_source_rgb(*OUT); c.set_line_width(6); c.stroke()
    text_out(c, "SONNENHAFEN", -130, 185, 40, WHITE, sw=6)
    # rechts: Briefmarke, Text, Daumen
    rrect(c, 220, -210, 110, 130, 6); fill_out(c, rgb("FF9F43"), 5)
    c.new_path(); c.arc(275, -145, 34, 0, 2 * math.pi); c.set_source_rgb(*YEL); c.fill()
    text_out(c, "Grüße", 200, -20, 50, rgb("2A2D6A"), sw=0)
    text_out(c, "aus", 200, 40, 44, rgb("2A2D6A"), sw=0)
    text_out(c, "Sonnenhafen!", 200, 100, 46, rgb("2A2D6A"), sw=0)
    thumbprint(c, 250, 175, 0.75)
    c.restore()


def school(c, t):
    sky(c, rgb("86CFFF"), rgb("EAF8FF"))
    cloud(c, 180 + 20 * math.sin(t * 0.4), 220, 1.0); cloud(c, 860, 140, 0.8)
    c.new_path(); c.arc(960, 260, 80, 0, 2 * math.pi); fill_out(c, YEL, 6)
    # Schulgebäude
    rrect(c, -300, 420, 1700, FLOOR - 140 - 420, 0); fill_out(c, BRICK, 9)
    for row in range(int((FLOOR - 140 - 420) / 60) + 1):
        y = 420 + row * 60
        line(c, [(-300, y), (1400, y)], 3, rgb("A5503A"), 0.7)
    c.new_path(); c.move_to(-360, 430); c.line_to(540, 220); c.line_to(1440, 430); c.close_path(); fill_out(c, rgb("6B4A6B"), 9)
    rrect(c, 330, 470, 420, 100, 14); fill_out(c, WHITE, 6)
    text_out(c, "SCHULE", 540, 545, 70, BRICK, sw=0)
    c.new_path(); c.arc(540, 330, 60, 0, 2 * math.pi); fill_out(c, WHITE, 6)
    line(c, [(540, 330), (540, 290)], 7); line(c, [(540, 330), (570, 340)], 7)
    for row in range(2):
        for col in range(5):
            x = -180 + col * 300
            if 400 < x < 700 and row == 1:
                continue
            rrect(c, x, 640 + row * 260, 170, 180, 16); fill_out(c, rgb("BFE8FF"), 6)
            line(c, [(x + 85, 640 + row * 260), (x + 85, 820 + row * 260)], 5)
    rrect(c, 450, 900, 180, FLOOR - 140 - 900, 20); fill_out(c, rgb("2E6E8E"), 7)
    # Hof
    c.rectangle(-1400, FLOOR - 140, W + 2800, 3000); c.set_source_rgb(*rgb("B8BCC6")); c.fill()
    line(c, [(-1400, FLOOR - 140), (W + 1400, FLOOR - 140)], 6)
    # Hüpfkästchen
    for k, (dx, dy) in enumerate(((0, 0), (0, 1), (-1, 2), (1, 2), (0, 3))):
        c.save(); c.translate(560 + dx * 70, FLOOR + 330 - dy * 60); c.transform(cairo.Matrix(1, 0, -0.5, 0.45, 0, 0))
        c.rectangle(-60, -60, 120, 120); c.set_source_rgb(*WHITE); c.set_line_width(7); c.stroke()
        c.restore()
    # Basketballkorb
    line(c, [(1180, FLOOR - 120), (1180, 700)], 16, GREY)
    rrect(c, 1040, 620, 200, 140, 8); fill_out(c, WHITE, 6)
    c.new_path(); c.save(); c.translate(1080, 760); c.scale(60, 16); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore()
    c.set_source_rgb(*rgb("E8590C")); c.set_line_width(8); c.stroke()


def fair(c, t, lift_off=0.0):
    sky(c, rgb("7EC8FF"), rgb("FFF1D9"))
    cloud(c, 150, 200, 0.9); cloud(c, 900 + 10 * math.sin(t), 330, 0.7)
    # Riesenrad
    cx, cy, R = 820, 700, 420
    for k in range(12):
        an = t * 0.25 + k / 12 * 2 * math.pi
        line(c, [(cx, cy), (cx + math.cos(an) * R, cy + math.sin(an) * R)], 6, rgb("D0D6E2"))
    c.new_path(); c.arc(cx, cy, R, 0, 2 * math.pi); c.set_source_rgb(*rgb("E9EEF6")); c.set_line_width(16); c.stroke()
    for k in range(12):
        an = t * 0.25 + k / 12 * 2 * math.pi
        gx, gy = cx + math.cos(an) * R, cy + math.sin(an) * R
        rrect(c, gx - 40, gy, 80, 60, 14); fill_out(c, [RED, YEL, rgb("4ECDC4"), PINK][k % 4], 5)
    line(c, [(cx - 260, FLOOR - 60), (cx, cy), (cx + 260, FLOOR - 60)], 18, rgb("8E9AAE"))
    # Zelte
    for k, (x, col) in enumerate(((-120, RED), (300, rgb("4A90E2")), (1300, rgb("9B59B6")))):
        c.new_path(); c.move_to(x - 230, FLOOR - 60); c.line_to(x - 230, FLOOR - 360); c.line_to(x, FLOOR - 560); c.line_to(x + 230, FLOOR - 360)
        c.line_to(x + 230, FLOOR - 60); c.close_path(); fill_out(c, WHITE, 8)
        for j in range(5):
            if j % 2 == 0:
                c.new_path(); c.move_to(x, FLOOR - 560); c.line_to(x - 230 + j * 92, FLOOR - 360); c.line_to(x - 230 + (j + 1) * 92, FLOOR - 360); c.close_path()
                c.set_source_rgb(*col); c.fill()
        line(c, [(x, FLOOR - 560), (x, FLOOR - 640)], 6); c.new_path(); c.move_to(x, FLOOR - 640); c.line_to(x + 60, FLOOR - 615); c.line_to(x, FLOOR - 595)
        c.close_path(); fill_out(c, YEL, 4)
    # Wimpelkette
    for k in range(-2, 16):
        x0 = -400 + k * 110
        yy = 380 + 40 * math.sin(k * 0.5)
        c.new_path(); c.move_to(x0, yy); c.line_to(x0 + 110, yy + 10); c.line_to(x0 + 55, yy + 90); c.close_path()
        fill_out(c, [RED, YEL, BLUE, GREEN, PINK][k % 5], 4)
    c.rectangle(-1400, FLOOR - 60, W + 2800, 3000); c.set_source_rgb(*rgb("8FD16F")); c.fill()
    line(c, [(-1400, FLOOR - 60), (W + 1400, FLOOR - 60)], 6)


def windmill(c, x, base, s, t):
    line(c, [(x, base), (x, base - 520 * s)], 16 * s, WHITE)
    c.new_path(); c.move_to(x - 14 * s, base); c.line_to(x - 6 * s, base - 520 * s); c.line_to(x + 6 * s, base - 520 * s); c.line_to(x + 14 * s, base); c.close_path()
    fill_out(c, WHITE, 5 * s)
    for k in range(3):
        an = t * 2.2 + k * 2 * math.pi / 3
        c.save(); c.translate(x, base - 520 * s); c.rotate(an)
        c.new_path(); c.move_to(0, -10 * s); c.curve_to(120 * s, -26 * s, 260 * s, -12 * s, 300 * s, 0); c.curve_to(260 * s, 10 * s, 120 * s, 16 * s, 0, 10 * s)
        c.close_path(); fill_out(c, WHITE, 5 * s)
        c.restore()
    c.new_path(); c.arc(x, base - 520 * s, 18 * s, 0, 2 * math.pi); fill_out(c, rgb("D0D6E2"), 4 * s)


def landscape(c, t, off):
    """Weite Landschaft von oben-schräg: Felder, Fluss, Windräder, dann Meer. off = Weltverschiebung in x."""
    sky(c, rgb("74C2FF"), rgb("EAF8FF"))
    for k in range(7):
        cloud(c, (k * 520 - off * 0.3) % 3600 - 600, 200 + 120 * (k % 3), 1.2, 0.9)
    hor = 1100
    c.rectangle(-3000, hor, 9000, 4000); c.set_source_rgb(*rgb("8ED16F")); c.fill()
    cols = [rgb("F2D16B"), rgb("7CC46A"), rgb("B9DE7A"), rgb("D9A85B"), rgb("9ED86F")]
    sea_x = 3600 - off
    for k in range(-4, 30):
        x0 = k * 300 - off
        if x0 > sea_x:
            break
        for row in range(4):
            y0 = hor + row * 220
            c.new_path(); c.move_to(x0 - row * 40, y0); c.line_to(x0 + 300 - row * 40, y0); c.line_to(x0 + 300 - (row + 1) * 40, y0 + 220)
            c.line_to(x0 - (row + 1) * 40, y0 + 220); c.close_path()
            c.set_source_rgb(*cols[(k * 3 + row) % 5]); c.fill_preserve(); c.set_source_rgba(*OUT, 0.25); c.set_line_width(3); c.stroke()
    # Fluss
    rx = 1500 - off
    c.new_path(); c.move_to(rx, hor)
    for j in range(12):
        c.line_to(rx + 80 * math.sin(j * 0.9) + j * 25, hor + j * 90)
    for j in range(11, -1, -1):
        c.line_to(rx + 80 * math.sin(j * 0.9) + j * 25 + 70 + j * 10, hor + j * 90)
    c.close_path(); fill_out(c, rgb("5BC0F8"), 5)
    # Windräder
    for k, x in enumerate((700, 2300, 2700, 3100)):
        windmill(c, x - off, hor + 120 + 60 * (k % 2), 0.9 - 0.1 * (k % 2), t + k)
    # Meer
    c.rectangle(sea_x, hor - 2, 6000, 4000); c.set_source_rgb(*SEA); c.fill()
    for k in range(30):
        yy = hor + 40 + (k % 8) * 100
        xx = sea_x + 80 + (k * 230) % 2000
        line(c, [(xx, yy), (xx + 70, yy)], 6, WHITE, 0.6)
    c.new_path(); c.move_to(sea_x - 60, hor); c.curve_to(sea_x + 40, hor + 300, sea_x - 40, hor + 600, sea_x + 30, hor + 1200)
    c.set_source_rgb(*SAND); c.set_line_width(60); c.stroke()


def beach(c, t, sun=1.0, dusk=0.0):
    top = lerp_c(rgb("7FD0FF"), rgb("FF8A5B"), dusk); bot = lerp_c(rgb("E6F7FF"), rgb("FFD59A"), dusk)
    sky(c, top, bot)
    c.new_path(); c.arc(860, lerp(260, 900, dusk), 90, 0, 2 * math.pi); fill_out(c, lerp_c(YEL, rgb("FF7043"), dusk), 6)
    # Sonnenhafen: bunte Häuser auf dem Hügel
    c.new_path(); c.move_to(-1400, 1000); c.curve_to(-200, 640, 500, 700, 600, 880); c.line_to(600, 1100); c.line_to(-1400, 1100); c.close_path()
    fill_out(c, lerp_c(rgb("9ED86F"), rgb("6A8A5A"), dusk), 7)
    for k in range(7):
        x = -420 + k * 130; y = 820 + abs(k - 3) * 30
        col = [rgb("FFB3C6"), rgb("FFE29A"), rgb("9FE3D9"), rgb("FFC48C"), rgb("C7B5FF"), WHITE, rgb("FFD1DC")][k]
        rrect(c, x - 50, y - 110, 100, 120, 6); fill_out(c, col, 5)
        c.new_path(); c.move_to(x - 62, y - 108); c.line_to(x, y - 170); c.line_to(x + 62, y - 108); c.close_path(); fill_out(c, BRICK, 5)
        rrect(c, x - 18, y - 80, 36, 36, 4); fill_out(c, rgb("BFE8FF"), 3)
    text_out(c, "SONNENHAFEN", 90, 640, 54, WHITE, sw=8)
    # Meer
    c.rectangle(-1400, 1000, W + 2800, 300); c.set_source_rgb(*lerp_c(SEA, rgb("C96A7A"), dusk * 0.6)); c.fill()
    for k in range(18):
        x = (k * 170 + t * 40) % 2200 - 600; y = 1030 + (k % 4) * 60
        line(c, [(x, y), (x + 80, y)], 6, WHITE, 0.6)
    # Strand
    c.new_path(); c.move_to(-1400, 1260); c.curve_to(0, 1210, 600, 1240, W + 1400, 1230); c.line_to(W + 1400, 4000); c.line_to(-1400, 4000); c.close_path()
    c.set_source_rgb(*lerp_c(SAND, rgb("D9A870"), dusk)); c.fill()
    for k in range(40):
        r = random.Random(k)
        c.new_path(); c.arc(r.uniform(-500, 1600), r.uniform(1300, 2200), r.uniform(4, 8), 0, 2 * math.pi); c.set_source_rgba(*SAND2, 0.7); c.fill()


def umbrella(c, x, base, s, col, rot=0.0):
    c.save(); c.translate(x, base); c.rotate(rot); c.scale(s, s)
    line(c, [(0, 0), (0, -520)], 12, WOOD2)
    c.new_path(); c.move_to(-280, -460); c.curve_to(-240, -640, 240, -640, 280, -460); c.close_path(); fill_out(c, WHITE, 7)
    for j in range(5):
        if j % 2 == 0:
            c.new_path(); c.move_to(0, -600); c.line_to(-280 + j * 112, -460); c.line_to(-280 + (j + 1) * 112, -460); c.close_path(); c.set_source_rgb(*col); c.fill()
    c.new_path(); c.move_to(-280, -460); c.curve_to(-240, -640, 240, -640, 280, -460); c.close_path(); c.set_source_rgb(*OUT); c.set_line_width(7); c.stroke()
    c.restore()


def shell(c, x, y, s, col=rgb("FFB3C6")):
    c.save(); c.translate(x, y); c.scale(s, s)
    c.new_path(); c.move_to(-40, 0); c.curve_to(-50, -50, 50, -50, 40, 0); c.close_path(); fill_out(c, col, 4)
    for k in range(-2, 3):
        line(c, [(0, 5), (k * 15, -30)], 3)
    c.restore()


def tv_room(c, t, glow_a=1.0):
    c.rectangle(-1400, -1400, W + 2800, H + 2800); c.set_source_rgb(*rgb("2B2840")); c.fill()
    # Fenster mit zugezogenen Vorhängen, Sonne dahinter
    rrect(c, 640, 300, 360, 420, 10); fill_out(c, rgb("FFE29A"), 9)
    for sg in (-1, 1):
        rrect(c, 820 + sg * 95 - 95, 290, 190, 450, 20); fill_out(c, rgb("6E3A5E"), 7)
    glow(c, 820, 300, 200, (1, 0.9, 0.5), 0.35)
    c.rectangle(-1400, FLOOR, W + 2800, 900); c.set_source_rgb(*rgb("3D2F3A")); c.fill()
    line(c, [(-1400, FLOOR), (W + 1400, FLOOR)], 6)
    # Bildschirm rechts vorne (Rückseite schräg), Lichtschein
    if glow_a > 0.01:
        c.new_path(); c.move_to(980, FLOOR - 520); c.line_to(180, FLOOR - 760); c.line_to(180, FLOOR + 60); c.line_to(980, FLOOR - 260); c.close_path()
        c.set_source_rgba(0.45, 0.7, 1.0, 0.18 * glow_a); c.fill()
    rrect(c, 900, FLOOR - 600, 260, 380, 18); fill_out(c, rgb("1E1E2A"), 8)
    rrect(c, 912, FLOOR - 585, 40, 350, 6); c.set_source_rgba(0.5, 0.8, 1, 0.9 * glow_a); c.fill()
    rrect(c, 980, FLOOR - 220, 100, 220, 10); fill_out(c, rgb("1E1E2A"), 6)


def sofa(c, x, base, w=560, col=rgb("7A5CA8")):
    rrect(c, x - w / 2, base - 380, w, 220, 40); fill_out(c, lerp_c(col, OUT, 0.15), 8)
    rrect(c, x - w / 2 - 50, base - 250, 110, 230, 40); fill_out(c, col, 8)
    rrect(c, x + w / 2 - 60, base - 250, 110, 230, 40); fill_out(c, col, 8)
    rrect(c, x - w / 2 + 40, base - 200, w - 80, 140, 30); fill_out(c, col, 8)


def kescher(c, x, y, s, rot, t, full=0.0):
    """Netz an Stange; (x,y) = Griff-Ende, Netz zeigt in Richtung rot."""
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    line(c, [(0, 0), (520, 0)], 16, WOOD)
    c.new_path(); c.save(); c.translate(660, 0); c.scale(140, 120); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore()
    c.set_source_rgb(*OUT); c.set_line_width(12); c.stroke()
    c.save(); c.new_path(); c.move_to(660, -120)
    c.curve_to(860, -110, 900, 110, 660, 120); c.close_path(); c.clip()
    for k in range(-8, 9):
        line(c, [(600 + k * 30, -140), (900 + k * 30, 140)], 3, WHITE, 0.8)
        line(c, [(600 + k * 30, 140), (900 + k * 30, -140)], 3, WHITE, 0.8)
    if full > 0.01:
        c.new_path(); c.arc(760, 0, 80, 0, 2 * math.pi); c.set_source_rgba(*SH, full); c.fill()
    c.restore()
    c.new_path(); c.move_to(660, -120); c.curve_to(860, -110, 900, 110, 660, 120); c.set_source_rgb(*OUT); c.set_line_width(6); c.stroke()
    c.restore()


def big_jar(c, x, y, s, rot, t, inside=1.0, lid=1.0, lid_off=0.0, look=(0, 0), sad=1.0, sticker=True):
    """Riesen-Glas, (x,y) = Boden-Mitte. Schatten-Figur drin."""
    if s <= 0.01:
        return
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    rrect(c, -170, -440, 340, 440, 60); c.set_source_rgba(0.85, 0.95, 1, 0.35); c.fill()
    if inside > 0.01:
        c.save(); rrect(c, -160, -430, 320, 420, 55); c.clip()
        p = bob(x=0, y=-10, s=0.6, t=t, arm_l=-2.4 + 0.3 * math.sin(t * 9), arm_r=2.4 - 0.3 * math.sin(t * 9), look=look, rot=0.04 * math.sin(t * 7))
        shadow_guy(c, p, inside, sad=sad)
        c.restore()
    rrect(c, -170, -440, 340, 440, 60); c.set_source_rgb(*OUT); c.set_line_width(9); c.stroke()
    rrect(c, -130, -400, 40, 300, 20); c.set_source_rgba(1, 1, 1, 0.5); c.fill()
    if sticker:
        rrect(c, -110, -160, 220, 80, 10); fill_out(c, WHITE, 5)
        text_out(c, "SCHATTEN", 0, -105, 40, RED, sw=0)
    if lid > 0.01:
        c.save(); c.translate(lid_off * 40, -470 - 260 * lid_off); c.rotate(lid_off * 2.5)
        rrect(c, -160, -10, 320, 70, 18); fill_out(c, rgb("D9A21E"), 8)
        for k in range(6):
            line(c, [(-140 + k * 56, -5), (-140 + k * 56, 55)], 4, rgb("A87818"))
        c.restore()
    c.restore()


def price_sign(c, x, y, s, rot=0.0):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    line(c, [(0, 0), (0, 300)], 14, WOOD2)
    rrect(c, -260, -150, 520, 160, 16); fill_out(c, YEL, 8)
    text_out(c, "1.000.000 €", 0, -45, 84, RED, sw=8)
    c.restore()


def water(c, t, y0, col=SEA):
    c.rectangle(-3000, y0, 9000, 4000); c.set_source_rgb(*col); c.fill()
    for k in range(9):
        yy = y0 + 30 + k * k * 12
        c.new_path()
        for i in range(0, 90):
            xx = -1500 + i * 60
            (c.move_to if i == 0 else c.line_to)(xx, yy + 9 * math.sin(i * 0.8 + t * 2.2 + k))
        c.set_source_rgba(1, 1, 1, 0.2); c.set_line_width(4 + k * 0.7); c.stroke()


def boat2(c, x, y, s, t, col, name, k=0):
    ang = 0.06 * math.sin(t * 2 + k)
    c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s)
    c.new_path(); c.move_to(-260, -80); c.line_to(260, -80); c.curve_to(240, 20, 150, 60, 0, 60); c.curve_to(-150, 60, -240, 20, -260, -80); c.close_path()
    fill_out(c, col, 8)
    line(c, [(-250, -45), (250, -45)], 9, WHITE)
    text_out(c, name, 0, 25, 40, WHITE, sw=6)
    if k % 2 == 0:
        line(c, [(40, -80), (40, -480)], 10, WOOD2)
        c.new_path(); c.move_to(55, -460); c.line_to(220, -120); c.line_to(55, -120); c.close_path(); fill_out(c, WHITE, 6)
    else:
        rrect(c, -120, -200, 200, 120, 14); fill_out(c, WHITE, 6)
        rrect(c, -90, -175, 60, 50, 8); fill_out(c, rgb("BFE8FF"), 4)
    c.restore()


def harbor(c, t, off=0.0):
    sky(c, rgb("8EC9F2"), rgb("E3F3FF"))
    for k in range(6):
        cloud(c, (k * 600 - off * 0.2 + t * 15) % 3600 - 600, 180 + 90 * (k % 3), 1.0)
    # Hafenstadt am Horizont
    for k in range(18):
        x = k * 230 - off * 0.4 - 400
        h = 180 + 70 * (k % 3)
        rrect(c, x, 900 - h, 190, h + 20, 6); fill_out(c, [rgb("FFB3C6"), rgb("FFE29A"), rgb("9FE3D9"), rgb("C7B5FF")][k % 4], 5)
        rrect(c, x + 30, 900 - h + 30, 40, 40, 4); fill_out(c, rgb("BFE8FF"), 3)
        rrect(c, x + 110, 900 - h + 30, 40, 40, 4); fill_out(c, rgb("BFE8FF"), 3)
    water(c, t, 900)


BOATS = [(-200, RED, "LOTTE"), (420, rgb("2E86DE"), "MÖWE"), (1040, rgb("27AE60"), "WELLE"), (1660, rgb("F39C12"), "ANKER"),
         (2280, rgb("8E44AD"), "ELLI"), (2900, RED, "FINN")]
BOAT_Y = 1360


def harbor_wall(c, x0, t):
    """Steinmauer ab x0 nach rechts, Oberkante FLOOR - 120."""
    top = FLOOR - 120
    rrect(c, x0, top, 4000, 3000, 0); fill_out(c, rgb("A39E93"), 8)
    for row in range(10):
        for col in range(30):
            bx = x0 + col * 160 + (row % 2) * 80
            c.rectangle(bx, top + 20 + row * 90, 150, 80); c.set_source_rgba(1, 1, 1, 0.1); c.fill()
    for px in (x0 + 260, x0 + 900):
        rrect(c, px - 30, top - 80, 60, 80, 10); fill_out(c, rgb("44485A"), 6)
        c.new_path(); c.arc(px, top - 82, 40, math.pi, 2 * math.pi); fill_out(c, rgb("44485A"), 6)


def town_room(c, t):
    bedroom21(c, t, night=0.0)


# ------------------------------------------------------------------ Bild-Helfer
CAPTIONS_RAW = [
    "Dein *Schatten* packt die *Koffer* …",
    "Morgens: *kein Schatten* auf dem Boden!",
    "*Zettel:* Bin weg. Brauche *Urlaub.*",
    "Alle *zeigen* auf Bob!",
    "Eine *Postkarte* – *Grüße aus Sonnenhafen!*",
    "Ab in den *Heißluftballon!*",
    "Felder, Flüsse, *Windräder* … das *Meer!*",
    "Der *Schatten* tanzt am *Strand!*",
    "*Komm nach Hause!* – *Kopfschütteln.*",
    "Bob sitzt *immer drinnen* …",
    "*ZISCH!* Kevin fängt den *Schatten!*",
    "Für *eine Million* verkaufen!",
    "Von *Boot* zu *Boot!*",
    "Kevin *stolpert* – das *Glas* fliegt!",
    "*Gefangen!* Der Schatten ist *zurück!*",
    "*Jeden Tag draußen spielen!*",
    "*Kevins* Schatten ist *weg* …",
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


def sunbeam(c, x0, y0, x1, w0, w1, a=0.3):
    c.new_path(); c.move_to(x0 - w0 / 2, y0); c.line_to(x0 + w0 / 2, y0); c.line_to(x1 + w1 / 2, FLOOR + 40); c.line_to(x1 - w1 / 2, FLOOR + 40); c.close_path()
    c.set_source_rgba(1, 0.95, 0.6, a); c.fill()


# ------------------------------------------------------------------ Szenen
def S0(t, u, d):
    """Hook: Nacht – Bobs Schatten löst sich von der Wand, packt den Koffer, klettert aus dem Fenster."""
    w, ui = [], []
    peel = F(0, 0.2); pack = F(0, 0.5); out = F(0, 0.78)
    w.append(lambda c: bedroom21(c, t, night=1.0))
    w.append(lambda c: bed(c, 300, 560))
    sp = bob(x=200, y=FLOOR - 300, s=0.42, sit=1.0, rot=-1.3, lift=False, mouth="smile", blink=0.1, t=t, arm_l=-0.3, arm_r=0.3)
    w.append(D(sp))
    w.append(lambda c: blanket(c, 300, 560))
    ui.append(lambda c: [text_out(c, "z", 120 + k * 50, FLOOR - 560 - ((t * 60 + k * 50) % 150), 50 - k * 8, WHITE, 0.7, sw=0) for k in range(3)])
    # Schatten an der Wand → steht auf → Koffer → Fenster
    if u < peel:
        w.append(lambda c: (c.save(), c.translate(380, FLOOR - 40), c.transform(cairo.Matrix(1, 0, 0.4, -0.25, 0, 0)),
                            silhouette(c, bob(x=0, y=0, s=0.45, t=t), SH, 0.6), c.restore()))
    else:
        q = eo(prog(u, peel, peel + 0.5))
        x = lerp(380, 560, prog(u, peel, pack)) if u < out else lerp(560, 780, eio(prog(u, out, out + 0.7)))
        y = FLOOR + 20 if u < out else lerp(FLOOR + 20, 900, eio(prog(u, out, out + 0.7)))
        p = bob(x=x, y=y, s=0.45, t=t, sy=q, look=(1, 0) if u > pack else (-1, 0), arm_l=-0.3, arm_r=0.3 if u < pack else 1.6)
        if pack < u < out:
            walk(p, t, 10, 0.3)
            p["arm_r"] = 1.5
        w.append(lambda c: shadow_guy(c, p, 1.0, eyes=q))
        if u > pack:
            hx, hy = hand(p, 1)
            w.append(lambda c: suitcase(c, hx + 30, hy + 110, 0.7))
        if u > out:
            ui.append(lambda c: say(c, 700, 720, ["Tschüss!"], pop_in(u, out + 0.1, 0.2), (0.3, 1), size=56))
    SCR.append(lambda c: WT(c, "PSSST…", 540, 760, 120 * pop_in(u, peel, 0.15), GREY, t, sw=14)) if peel < u < pack else None
    label(u, t, F(0, 0.5), "WAS WÄRE, WENN…", "…DEIN SCHATTEN AUSZIEHT?!", YEL, b_size=90)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.02, 0.02, 0.1), 0.4)],
                cam=dict(z=lerp(0.95, 0.85, eio(prog(u, 0, d))), fx=lerp(420, 600, eio(prog(u, 0, d))), fy=lerp(1100, 1000, eio(prog(u, 0, d)))))


def S1(t, u, d):
    """Morgen: Sonnenstrahl, Bob steht im Licht – unter ihm: nichts."""
    w, ui = [], []
    look = F(1, 0.55); none_ = F(1, 0.85)
    w.append(lambda c: bedroom21(c, t, night=0.0, sunrise=1.0))
    w.append(lambda c: bed(c, 300, 560))
    w.append(lambda c: sunbeam(c, 775, 580, 520, 300, 560, 0.3))
    p = bob(x=lerp(250, 540, eo(prog(u, 0.0, look - 0.4))), y=FLOOR + 40, s=0.55, t=t, mouth="smile" if u < look else "o",
            es=1.0 + 0.6 * (u > none_), brow_up=40 * (u > none_), look=(0, 1) if u > look else (1, -0.3), arm_l=-0.3, arm_r=0.3)
    if u < look - 0.4:
        walk(p, t, 12, 0.35)
    if u > none_:
        p.update(arm_l=-2.5, arm_r=2.5)
    w.append(lambda c: (c.new_path(), c.save(), c.translate(380, FLOOR - 20), c.transform(cairo.Matrix(1, 0, -0.9, -0.16, 0, 0)),
                        c.rectangle(-280, 0, 560, 300), c.set_source_rgba(*SH, 0.3), c.fill(), c.restore()))  # Bett-Schatten
    w.append(D(p))
    if u > look:
        ui.append(lambda c: (c.new_path(), c.save(), c.translate(700, FLOOR + 80), c.scale(200, 40), c.arc(0, 0, 1, 0, 2 * math.pi), c.restore(),
                             c.set_source_rgba(1, 0.2, 0.2, 0.9 * pop_in(u, look, 0.2)), c.set_line_width(10), c.stroke()))
        ui.append(lambda c: text_out(c, "???", 700, FLOOR + 230, 90 * pop_in(u, look + 0.2, 0.2), YEL, sw=10))
    if u > none_:
        SCR.append(lambda c: WT(c, "NICHTS?!", 540, 760, 160 * pop_in(u, none_, 0.12), WHITE, t, sw=18))
        IMPACTS.append((FA(1, 0.85), 0.4))
    label(u, t, none_, "AM MORGEN…", "KEIN SCHATTEN?!", YEL)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.8, 1.0, eio(prog(u, 0, d))), fx=lerp(520, 600, eio(prog(u, 0, d))), fy=lerp(1050, 1200, eio(prog(u, 0, d)))))


def S2(t, u, d):
    """Zettel auf dem Kopfkissen – Bob zittert."""
    w, ui = [], []
    grab = F(2, 0.35); read = F(2, 0.6)
    w.append(lambda c: bedroom21(c, t, night=0.0, sunrise=1.0))
    w.append(lambda c: bed(c, 300, 560))
    w.append(lambda c: sunbeam(c, 775, 580, 520, 300, 560, 0.25))
    sh = 0.04 * math.sin(t * 40) * (u > read)
    p = bob(x=560, y=FLOOR + 40, s=0.55, t=t, mouth="o", es=1.5 if u < read else 1.3, brow_up=45, look=(-1, 0) if u < grab else (0, 0.4),
            arm_l=-0.3, arm_r=0.3 if u < grab else 2.2, rot=sh, tears=0.4 * prog(u, read, d), tt=t)
    w.append(D(p))
    if u < grab:
        w.append(lambda c: note(c, 170, FLOOR - 330, 0.35, -0.1, ["Bin weg."]))
    if u > grab:
        nq = eback(prog(u, grab, grab + 0.4))
        ui.append(lambda c: note(c, 540, 830, 1.25 * nq, 0.05 * math.sin(t * 3), ["Bin weg.", "Brauche Urlaub!"] if u > read else ["Bin weg."]))
    if u < grab:
        SCR.append(lambda c: WT(c, "KEIN SCHATTEN!", 540, 760, 130 * pop_in(u, 0.0, 0.15), RED, t, sw=18))
        IMPACTS.append((ST[2] + 0.1, 0.5))
    label(u, t, read, "EIN ZETTEL…", "BRAUCHE URLAUB?!", YEL)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.85, 0.95, eio(prog(u, 0, d))), fx=lerp(400, 540, eio(prog(u, 0, grab))), fy=lerp(1150, 1100, eio(prog(u, 0, d)))))


def S3(t, u, d):
    """Schulhof: alle zeigen auf Bob – alle haben Schatten, nur er nicht. Lena flüstert."""
    w, ui = [], []
    point = F(3, 0.15); whisper = F(3, 0.5)
    w.append(lambda c: school(c, t))
    kids = []
    for k, (fn, x, y) in enumerate(((lena, 300, FLOOR + 120), (tom, 820, FLOOR + 60), (mia, 980, FLOOR + 200), (ali, 120, FLOOR + 260))):
        q = fn(x=x, y=y, s=0.42, t=t, mouth="o", es=1.3, look=(1 if x < 540 else -1, 0), mirror=x > 540,
               arm_r=1.6 if u > point else 0.3, arm_l=-0.3)
        kids.append(q)
    p = bob(x=560, y=FLOOR + 160, s=0.48, t=t, mouth="frown" if u > point else "smile", es=1.0, look=(0, 1) if u > whisper else (-1, 0),
            arm_l=-0.4, arm_r=0.4, sy=1 - 0.05 * prog(u, whisper, whisper + 0.6))
    for q in kids:
        w.append(lambda c, q=q: ground_shadow(c, q, 0.35))
    for q in sorted(kids + [p], key=lambda z: z["y"]):
        w.append(D(q))
    if u > whisper:
        ui.append(lambda c: say(c, 300, 820, ["Bob… du hast ja", "keinen Schatten!"], pop_in(u, whisper, 0.2), (0.0, 1), size=52))
    if u > point:
        ui.append(lambda c: text_out(c, "!", 560, FLOOR - 450 + 10 * math.sin(t * 8), 140 * pop_in(u, point, 0.15), RED, sw=12))
    label(u, t, whisper, "IN DER SCHULE…", "ALLE STARREN!", YEL)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.65, 0.85, eio(prog(u, 0, d))), fx=lerp(540, 480, eio(prog(u, 0, d))), fy=lerp(1000, 1150, eio(prog(u, 0, d)))))


def S4(t, u, d):
    """Postkarte flattert herein – Daumenabdruck, Grüße aus Sonnenhafen."""
    w, ui = [], []
    land = F(4, 0.25); thumb = F(4, 0.45); greet = F(4, 0.7)
    w.append(lambda c: town(c, t))
    p = bob(x=380, y=FLOOR + 80, s=0.5, t=t, mouth="o" if u < greet else "grin", es=1.0 + 0.5 * (u > thumb), look=(1, -0.8) if u < land else (0.6, -0.3),
            arm_l=-0.4, arm_r=2.2 if u > land else 0.3, happy=u > greet + 0.8)
    w.append(D(p))
    # Briefkasten
    w.append(lambda c: (rrect(c, 780, FLOOR - 420, 180, 230, 30), fill_out(c, YEL, 7), line(c, [(870, FLOOR - 190), (870, FLOOR - 40)], 16),
                        rrect(c, 800, FLOOR - 340, 140, 20, 6), fill_out(c, OUT, 3)))
    if u < land:
        q = prog(u, 0, land)
        ui.append(lambda c: postcard(c, lerp(1300, 600, eo(q)), lerp(200, 800, q) + 60 * math.sin(q * 9), 0.3, 0.6 * math.sin(q * 12), t))
    else:
        zq = eio(prog(u, land, land + 0.5))
        ui.append(lambda c: postcard(c, lerp(600, 540, zq), lerp(800, 720, zq), lerp(0.3, 1.25, zq), lerp(0.2, -0.04, zq), t))
        if u > thumb:
            ui.append(lambda c: (c.new_path(), c.arc(540 + 250 * 1.25 - 15, 720 + 175 * 1.25 - 30, 90 * pop_in(u, thumb, 0.2), 0, 2 * math.pi),
                                 c.set_source_rgba(1, 0.2, 0.2, 0.9), c.set_line_width(10), c.stroke()))
    if u > greet:
        SCR.append(lambda c: WT(c, "SONNENHAFEN!", 540, 1300, 130 * pop_in(u, greet, 0.15), rgb("FF9F43"), t, sw=18))
    label(u, t, thumb, "POST!", "VOM SCHATTEN!", YEL)
    return dict(world=w, ui=ui, post=[], cam=dict(z=lerp(0.75, 0.85, eio(prog(u, 0, d))), fx=540, fy=lerp(1050, 1100, prog(u, 0, d))))


def S5(t, u, d):
    """Jahrmarkt: Bob rennt zum alten Ballon, springt rein, Ballon hebt ab."""
    w, ui = [], []
    jump = F(5, 0.4); up = F(5, 0.6)
    w.append(lambda c: fair(c, t))
    by = FLOOR - 60 - lerp(0, 1400, ei(prog(u, up, d + 0.6)))
    bx = 640 + 40 * math.sin(t * 0.8) * (u > up)
    w.append(lambda c: hot_air_balloon(c, bx, by, 0.75, t, burner=1.0 if u > up else 0.0))
    if u < jump:
        p = bob(x=lerp(-150, 420, prog(u, 0, jump - 0.2)), y=FLOOR + 40, s=0.45, t=t, mouth="grin", look=(1, -0.3))
        walk(p, t, 18, 0.5)
        if u > jump - 0.2:
            jq = prog(u, jump - 0.2, jump)
            p.update(x=lerp(420, bx, eio(jq)), y=lerp(FLOOR + 40, by - 110, jq) - 260 * math.sin(math.pi * jq), arm_l=-2.6, arm_r=2.6)
        w.append(D(p))
    else:
        p = bob(x=bx - 20, y=by - 110, s=0.4, t=t, mouth="grin", happy=u > up + 0.5, arm_l=-2.6, arm_r=2.6 + 0.3 * math.sin(t * 9))
        # Korbrand vor Bob
        w.append(D(p))
        w.append(lambda c: (rrect(c, bx - 170, by - 190, 340, 190, 20), fill_out(c, rgb("B07A48"), 8),
                            [line(c, [(bx - 150 + k * 50, by - 180), (bx - 150 + k * 50, by - 10)], 4, rgb("7A4E2A")) for k in range(7)]))
    if u > jump:
        SCR.append(lambda c: WT(c, "HOPP!", 540, 700, 150 * pop_in(u, jump, 0.12), YEL, t, sw=18)) if u < up else None
    if u > up:
        SCR.append(lambda c: WT(c, "LOS GEHT'S!", 540, 700, 150 * pop_in(u, up, 0.12), YEL, t, sw=18))
        IMPACTS.append((FA(5, 0.6), 0.3))
    label(u, t, up, "AUF DEM JAHRMARKT…", "AB IN DEN BALLON!", YEL, b_size=96)
    fy = lerp(1000, by - 500, eio(prog(u, up, d))) if u > up else 1000
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.62, 0.7, eio(prog(u, 0, d))), fx=lerp(500, bx, eio(prog(u, 0, d))), fy=fy))


def S6(t, u, d):
    """Flug über Felder, Fluss, Windräder – dann das Meer."""
    w, ui = [], []
    sea = F(6, 0.72)
    off = lerp(-200, 3300, eio(prog(u, 0, sea + 0.6)))
    w.append(lambda c: landscape(c, t, off))
    bx, by = 540, 620 + 30 * math.sin(t * 1.5)
    w.append(lambda c: hot_air_balloon(c, bx, by, 0.5, t, burner=0.6 * (math.sin(t * 3) > 0.6)))
    p = bob(x=bx - 10, y=by - 75, s=0.27, t=t, mouth="grin" if u < sea else "o", es=1.0 + 0.5 * (u > sea), look=(1, 0.6), arm_l=-0.4, arm_r=2.2 if u > sea else 1.2)
    w.append(D(p))
    w.append(lambda c: (rrect(c, bx - 113, by - 127, 226, 127, 14), fill_out(c, rgb("B07A48"), 6)))
    # Vögel
    ui.append(lambda c: [line(c, [(x - 20, y - 10), (x, y), (x + 20, y - 10)], 5) for x, y in
                         [((300 + k * 140 - t * 60) % 1300 - 100, 330 + 40 * k + 10 * math.sin(t * 4 + k)) for k in range(3)]])
    if u > sea:
        SCR.append(lambda c: WT(c, "DAS MEER!", 540, 1300, 150 * pop_in(u, sea, 0.15), WHITE, t, sw=18))
    label(u, t, sea, "ÜBER FELDER UND FLÜSSE…", "…BIS ANS MEER!", rgb("6EC6FF"), a_size=84)
    return dict(world=w, ui=ui, cam=dict(z=0.62, fx=540, fy=lerp(900, 1000, prog(u, 0, d))))


def S7(t, u, d):
    """Sonnenhafen: Schatten tanzt mit Sonnenbrille am Strand – ganz allein."""
    w, ui = [], []
    alone = F(7, 0.75)
    w.append(lambda c: beach(c, t))
    w.append(lambda c: umbrella(c, 150, FLOOR + 40, 0.8, RED, -0.08))
    w.append(lambda c: umbrella(c, 980, FLOOR - 40, 0.6, rgb("4ECDC4"), 0.06))
    w.append(lambda c: (shell(c, 320, FLOOR + 200, 0.8), shell(c, 860, FLOOR + 250, 0.7, rgb("FFE29A"))))
    dx = 120 * math.sin(t * 2)
    hop = abs(math.sin(t * 6)) * 50
    p = bob(x=560 + dx, y=FLOOR + 140 - hop, s=0.5, t=t, arm_l=-2.6 + 0.6 * math.sin(t * 6), arm_r=2.2 + 0.6 * math.sin(t * 6 + 1),
            leg_l=0.4 * math.sin(t * 6), leg_r=-0.4 * math.sin(t * 6), rot=0.15 * math.sin(t * 3))
    w.append(lambda c: shadow_guy(c, p, 1.0, shades=1.0))
    ui.append(lambda c: [text_out(c, "♪", 560 + dx + 220 * math.cos(t * 2 + k * 2), FLOOR - 520 + 60 * math.sin(t * 3 + k), 70, rgb("FFE29A"), sw=6) for k in range(3)])
    if u > alone:
        ui.append(lambda c: say(c, 300, 820, ["ganz allein …"], pop_in(u, alone, 0.2), (0.4, 1), size=52, col=rgb("E6E6F0")))
    label(u, t, F(7, 0.4), "IN SONNENHAFEN…", "DER SCHATTEN TANZT!", YEL)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.6, 0.8, eio(prog(u, 0, d))), fx=lerp(540, 560, prog(u, 0, d)), fy=lerp(1000, 1150, eio(prog(u, 0, d)))))


def S8(t, u, d):
    """Bob ruft 'Komm nach Hause!' – Schatten schüttelt den Kopf."""
    w, ui = [], []
    call = F(8, 0.1); shake = F(8, 0.55)
    w.append(lambda c: beach(c, t))
    w.append(lambda c: umbrella(c, 980, FLOOR - 40, 0.6, rgb("4ECDC4"), 0.06))
    p = bob(x=300, y=FLOOR + 160, s=0.5, t=t, mouth="o" if u < shake else "frown", es=1.0, look=(1, 0), arm_l=-0.4,
            arm_r=1.8 if u < shake else 0.3, tears=0.5 * prog(u, shake, d), tt=t)
    w.append(D(p))
    hr = 0.35 * math.sin(t * 9) * (u > shake) * (1 - prog(u, shake + 1.6, shake + 2.0))
    sp = bob(x=760, y=FLOOR + 140, s=0.5, t=t, look=(-1, 0), mirror=True, head_rot=hr, arm_l=-0.3, arm_r=-0.6 if u > shake else 0.3)
    w.append(lambda c: shadow_guy(c, sp, 1.0, shades=1.0 - prog(u, call, call + 0.3) * 1.0, sad=0.6 * (u > shake)))
    if u > call:
        ui.append(lambda c: say(c, 330, 820, ["Komm nach", "Hause!"], pop_in(u, call, 0.2), (0.0, 1), size=60))
    if u > shake:
        SCR.append(lambda c: WT(c, "NÖ.", 760, 760, 150 * pop_in(u, shake, 0.12), GREY, t, sw=16))
    label(u, t, shake, "BOB RUFT…", "DER SCHATTEN SAGT NEIN.", rgb("C8CCD8"), b_size=96)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.05, 0.05, 0.12), 0.35 * prog(u, shake, d))],
                cam=dict(z=lerp(0.85, 0.95, eio(prog(u, 0, d))), fx=lerp(520, 560, prog(u, 0, d)), fy=lerp(1150, 1200, prog(u, 0, d))))


def S9(t, u, d):
    """Rückblende: Bob sitzt drinnen vor dem Bildschirm, Schatten zusammengequetscht hinter dem Sofa."""
    w, ui = [], []
    flash_t = F(9, 0.15); sun = F(9, 0.62)
    w.append(lambda c: tv_room(c, t))
    w.append(lambda c: sofa(c, 420, FLOOR + 40))
    sp = bob(x=430, y=FLOOR - 340, s=0.3, t=t, sy=0.85, look=(1, -1) if u > sun else (0, 0), arm_l=-0.2, arm_r=1.8 if u > sun else 0.2)
    w.append(lambda c: shadow_guy(c, sp, 1.0, sad=1.0))
    p = bob(x=420, y=FLOOR - 120, s=0.45, sit=1.0, t=t, mouth="line", es=0.7, look=(1, 0), arm_l=-0.6, arm_r=-0.5 + 0.08 * math.sin(t * 20))
    w.append(D(p))
    w.append(lambda c: (rrect(c, 300, FLOOR - 250, 120, 50, 18), fill_out(c, rgb("44485A"), 5)))
    # bläuliches Licht auf Bob
    w.append(lambda c: (c.new_path(), c.arc(500, FLOOR - 350, 260, 0, 2 * math.pi), c.set_source_rgba(0.4, 0.6, 1, 0.12), c.fill()))
    if u > sun:
        ui.append(lambda c: say(c, 640, 760, ["Ich will", "die Sonne sehen!"], pop_in(u, sun, 0.2), (-0.5, 1), size=52, col=rgb("E6E6F0")))
    POST.append(lambda c: (c.set_source_rgba(0.95, 0.85, 0.6, 0.12), c.paint()))
    POST.append(lambda c: [rrect(c, 20, 20, W - 40, H - 40, 40), c.set_source_rgba(1, 1, 1, 0.8), c.set_line_width(14), c.stroke()])
    if u < 0.6:
        SCR.append(lambda c: WT(c, "RÜCKBLENDE", 540, 300, 90 * pop_in(u, 0.0, 0.2), WHITE, t, sw=12))
    label(u, t, sun, "BOB SITZT IMMER DRINNEN…", "DER SCHATTEN SIEHT NIE DIE SONNE!", YEL, a_size=84, b_size=80)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[9], 0.25), lambda c: vignette(c, (0.05, 0.03, 0.1), 0.5)],
                cam=dict(z=lerp(0.9, 1.0, eio(prog(u, 0, d))), fx=lerp(520, 520, prog(u, 0, d)), fy=lerp(1100, 1050, prog(u, 0, d))))


def S10(t, u, d):
    """ZISCH – Kevin springt hinter dem Sonnenschirm hervor, Netz, Schatten ins Riesen-Glas."""
    w, ui = [], []
    swoosh = F(10, 0.12); caught = F(10, 0.35); jar_t = F(10, 0.6)
    w.append(lambda c: beach(c, t))
    w.append(lambda c: umbrella(c, 980, FLOOR - 40, 0.6, rgb("4ECDC4"), 0.06))
    p = bob(x=260, y=FLOOR + 160, s=0.5, t=t, mouth="o", es=1.0 + 0.6 * (u > swoosh), brow_up=40 * (u > swoosh), look=(1, 0),
            arm_l=-2.5 if u > swoosh else -0.4, arm_r=2.5 if u > swoosh else 0.4)
    w.append(D(p))
    kx = lerp(1100, 820, eo(prog(u, 0, swoosh)))
    kp = kevin(x=kx, y=FLOOR + 140, s=0.5, t=t, mouth="grin", brow=-1, look=(-1, 0), mirror=True, arm_l=-1.4, arm_r=-1.2)
    w.append(D(kp))
    if u < jar_t:
        sw = lerp(-2.2, -3.3, eio(prog(u, swoosh, caught))) if u > swoosh else -2.0
        hx, hy = hand(kp, -1)
        sp = bob(x=560, y=FLOOR + 140, s=0.5, t=t, look=(1, 0), arm_l=-2.0, arm_r=2.0, mirror=True)
        if u < caught:
            w.append(lambda c: shadow_guy(c, sp, 1.0, sad=0.0))
        w.append(lambda c: kescher(c, hx, hy, 0.7, sw + 0.2 * math.sin(t * 20) * (u > caught), t, full=1.0 if u > caught else 0.0))
    else:
        jq = eback(prog(u, jar_t, jar_t + 0.4))
        w.append(lambda c: big_jar(c, 560, FLOOR + 160, 0.8 * jq, 0.0, t, lid_off=0.0, look=(-1, 0)))
    if u > swoosh:
        SCR.append(lambda c: WT(c, "ZIIISCH!", 540, 760, 160 * pop_in(u, swoosh, 0.12), KEV, t, sw=18)) if u < jar_t else None
        IMPACTS.append((FA(10, 0.12), 0.4))
    if u > jar_t:
        SCR.append(lambda c: WT(c, "KLACK!", 540, 760, 170 * pop_in(u, jar_t, 0.12), WHITE, t, sw=18))
        IMPACTS.append((FA(10, 0.6), 0.6))
    label(u, t, swoosh, "PLÖTZLICH…", "KEVIN FÄNGT DEN SCHATTEN!", KEV, b_size=90)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.85, 0.9, eio(prog(u, 0, d))), fx=lerp(600, 560, prog(u, 0, d)), fy=lerp(1150, 1150, prog(u, 0, d)),
                                        rot=0.02 * math.sin(t * 30) * (swoosh < u < swoosh + 0.4)))


def S11(t, u, d):
    """Kevin grinst mit Glas + Preisschild 1.000.000 €."""
    w, ui = [], []
    sign = F(11, 0.45)
    w.append(lambda c: beach(c, t))
    kp = kevin(x=380, y=FLOOR + 160, s=0.55, t=t, mouth="grin", brow=-1, look=(1, -0.2), arm_l=-0.4, arm_r=2.0)
    w.append(D(kp))
    hx, hy = hand(kp, 1)
    w.append(lambda c: big_jar(c, hx + 120, hy + 230, 0.6, 0.05 * math.sin(t * 3), t, look=(-1, 0)))
    if u > sign:
        w.append(lambda c: price_sign(c, 860, FLOOR - 380, 0.9 * eback(prog(u, sign, sign + 0.3)), 0.08 * math.sin(t * 2)))
        ui.append(lambda c: [B.coin(c, 860 + 260 * math.cos(t * 2 + k * 1.3), FLOOR - 650 + 80 * math.sin(t * 3 + k), 30, t * 4 + k) for k in range(5)])
        SCR.append(lambda c: WT(c, "EINE MILLION!", 540, 700, 140 * pop_in(u, sign, 0.12), GOLD, t, sw=18))
        IMPACTS.append((FA(11, 0.45), 0.4))
    ui.append(lambda c: say(c, 330, 820, ["Ein ECHTER", "Schatten!"], pop_in(u, 0.3, 0.2), (0.0, 1), size=58, col=rgb("E8FFE8")) if u < sign else None)
    label(u, t, sign, "KEVIN GRINST…", "ER WILL IHN VERKAUFEN!", KEV, b_size=96)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.85, 0.75, eio(prog(u, 0, d))), fx=lerp(480, 600, eio(prog(u, 0, d))), fy=lerp(1150, 1100, prog(u, 0, d))))


def boat_hop(x0, x1, q, base, h=260):
    return lerp(x0, x1, q), base - math.sin(math.pi * q) * h


def S12(t, u, d):
    """Hafen: Bob springt von Boot zu Boot, Kevin rennt vorne weg."""
    w, ui = [], []
    run0 = 0.2; run1 = d - 0.3
    q = prog(u, run0, run1)
    pos = q * 4.5
    i = int(min(pos, 4.999)); fr = pos - i
    bx0 = BOATS[i][0] + 80; bx1 = BOATS[min(i + 1, len(BOATS) - 1)][0] + 80
    hq = clamp((fr - 0.55) / 0.45)
    bx, by = boat_hop(bx0, bx1, eio(hq), BOAT_Y - 80, 300)
    if fr <= 0.55:
        bx = lerp(BOATS[i][0] - 80, bx0 + 80, fr / 0.55)
    kq = clamp(q + 0.18, 0, 1) * 4.5
    ki = int(min(kq, 4.999)); kfr = kq - ki
    kx0 = BOATS[ki][0] + 80; kx1 = BOATS[min(ki + 1, len(BOATS) - 1)][0] + 80
    khq = clamp((kfr - 0.55) / 0.45)
    kx, ky = boat_hop(kx0, kx1, eio(khq), BOAT_Y - 80, 300)
    if kfr <= 0.55:
        kx = lerp(BOATS[ki][0] - 80, kx0 + 80, kfr / 0.55)
    w.append(lambda c: harbor(c, t, off=bx - 540))
    for k, (x, col, name) in enumerate(BOATS):
        w.append(lambda c, x=x, col=col, name=name, k=k: boat2(c, x, BOAT_Y, 0.9, t, col, name, k))
    kp = kevin(x=kx, y=ky, s=0.4, t=t, mouth="grin", brow=-1, look=(-1, 0) if math.sin(t * 2) > 0.7 else (1, 0), arm_l=-0.6, arm_r=2.4)
    if khq <= 0:
        walk(kp, t, 18, 0.5); kp["arm_r"] = 2.4
    w.append(D(kp))
    hx, hy = hand(kp, 1)
    w.append(lambda c: big_jar(c, hx + 40, hy + 140, 0.3, 0.1 * math.sin(t * 8), t, look=(-1, 0)))
    p = bob(x=bx, y=by, s=0.4, t=t, mouth="line", brow=-1, look=(1, 0), arm_l=-0.6, arm_r=0.6)
    if hq <= 0:
        walk(p, t, 18, 0.5)
    else:
        p.update(arm_l=-2.6, arm_r=2.6, leg_l=0.5, leg_r=-0.5)
    w.append(D(p))
    for k in range(5):
        tj = ST[12] + run0 + (run1 - run0) * (k + 0.55 + 0.45) / 4.5
        IMPACTS.append((tj, 0.15))
    SCR.append(lambda c: WT(c, "HOPP! HOPP!", 540, 700, 130 * pop_in(u, 0.3, 0.15), YEL, t, sw=16))
    label(u, t, d * 0.45, "JAGD DURCH DEN HAFEN…", "VON BOOT ZU BOOT!", YEL, a_size=90)
    return dict(world=w, ui=ui, post=[lambda c: speed_lines(c, t, 0.25)],
                cam=dict(z=0.8, fx=(bx + kx) / 2, fy=1180))


def S13(t, u, d):
    """Hafenmauer: Kevin stolpert über den Poller – Glas fliegt hoch, dreht sich (Zeitlupe)."""
    w, ui = [], []
    trip = F(13, 0.3); fly = F(13, 0.45)
    w.append(lambda c: harbor(c, t, off=300))
    w.append(lambda c: harbor_wall(c, -1400, t))
    kx = lerp(300, 1160, prog(u, 0, trip)) if u < trip else 1160 + 120 * eo(prog(u, trip, trip + 0.5))
    kp = kevin(x=kx, y=FLOOR - 120, s=0.45, t=t, mouth="grin" if u < trip else "o", es=1.0 + 0.6 * (u > trip), brow=-1 if u < trip else None,
               look=(1, 0), arm_l=-0.4, arm_r=2.4 if u < trip else 2.8, rot=lerp(0, 1.4, eo(prog(u, trip, trip + 0.5))))
    if u < trip:
        walk(kp, t, 18, 0.5); kp["arm_r"] = 2.4
    w.append(D(kp))
    if u < fly:
        hx, hy = hand(kp, 1)
        w.append(lambda c: big_jar(c, hx + 40, hy + 160, 0.32, 0.1, t, look=(-1, 0)))
    else:
        jq = prog(u, fly, d)
        jx = lerp(1160, 700, jq); jy = FLOOR - 600 - math.sin(math.pi * min(1, jq * 1.2)) * 500
        ui.append(lambda c: big_jar(c, jx, jy, 0.5, t * 2.2, t, look=(0, -1)))
        ui.append(lambda c: [line(c, [(jx + 120 + k * 30, jy - 200 + k * 60), (jx + 260 + k * 30, jy - 160 + k * 60)], 7, WHITE, 0.6) for k in range(3)])
    p = bob(x=lerp(-200, 520, eo(prog(u, 0, d))), y=FLOOR - 120, s=0.45, t=t, mouth="o" if u > fly else "line", brow=-1 if u < fly else None,
            es=1.0 + 0.5 * (u > fly), look=(1, -0.8) if u > fly else (1, 0), arm_l=-0.6, arm_r=0.6)
    walk(p, t, 18, 0.5)
    w.append(D(p))
    if u > trip:
        SCR.append(lambda c: WT(c, "STOLPER!", 540, 700, 150 * pop_in(u, trip, 0.12), KEV, t, sw=18)) if u < fly else None
        IMPACTS.append((FA(13, 0.3), 0.5))
    if u > fly:
        SCR.append(lambda c: WT(c, "ZEITLUPE …", 540, 1330, 110 * pop_in(u, fly, 0.2), WHITE, t, sw=14))
    label(u, t, fly, "AUF DER HAFENMAUER…", "DAS GLAS FLIEGT!", YEL)
    z = lerp(0.6, 0.7, eio(prog(u, fly, d)))
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.05, 0.05, 0.12), 0.35 * prog(u, fly, fly + 0.4))],
                cam=dict(z=z, fx=lerp(700, 820, eio(prog(u, 0, d))), fy=lerp(1100, 900, eio(prog(u, fly, d)))))


def S14(t, u, d):
    """Bob fängt das Glas, Deckel PLOPP, Schatten flutscht heraus und klebt an seinen Füßen."""
    w, ui = [], []
    catch = F(14, 0.15); pop_t = F(14, 0.45); stick = F(14, 0.75)
    w.append(lambda c: harbor(c, t, off=300))
    w.append(lambda c: harbor_wall(c, -1400, t))
    base = FLOOR - 120
    p = bob(x=540, y=base, s=0.5, t=t, mouth="o" if u < pop_t else "grin", es=1.2, look=(0, -1) if u < pop_t else (0, 0.5),
            arm_l=-2.6, arm_r=2.6, happy=u > stick + 0.3)
    if u > pop_t:
        p.update(arm_l=-1.4, arm_r=1.4)
    gq = eo(prog(u, stick, stick + 0.5))
    if u > stick:
        w.append(lambda c: ground_shadow(c, p, 0.45 * gq))
    w.append(D(p))
    hx, hy = head_pos(p)
    if u < catch:
        jq = prog(u, 0, catch)
        ui.append(lambda c: big_jar(c, 540, lerp(200, hy - 120, ei(jq)), 0.5, lerp(1.6, 0, jq), t, look=(0, 1)))
    elif u < pop_t:
        ui.append(lambda c: big_jar(c, 540, hy - 120, 0.5, 0.05 * math.sin(t * 20), t, look=(0, 1)))
    else:
        ui.append(lambda c: big_jar(c, 540, hy - 120, 0.5, 0.0, t, inside=0.0, lid_off=eo(prog(u, pop_t, pop_t + 0.6))))
        if u < stick:
            sq = prog(u, pop_t, stick)
            sp = bob(x=lerp(540, 680, sq), y=lerp(hy - 200, base, ei(sq)), s=lerp(0.3, 0.45, sq), t=t, rot=lerp(0, 6.3, sq), center=True,
                     arm_l=-2.6, arm_r=2.6)
            ui.append(lambda c: shadow_guy(c, sp, 1.0, happy=1.0))
    if u > catch:
        SCR.append(lambda c: WT(c, "GEFANGEN!", 540, 700, 150 * pop_in(u, catch, 0.12), YEL, t, sw=18)) if u < pop_t else None
        IMPACTS.append((FA(14, 0.15), 0.6))
    if u > pop_t:
        SCR.append(lambda c: WT(c, "PLOPP!", 540, 700, 160 * pop_in(u, pop_t, 0.12), WHITE, t, sw=18)) if u < stick else None
    if u > stick:
        SCR.append(lambda c: WT(c, "FLUTSCH!", 540, 700, 160 * pop_in(u, stick, 0.12), rgb("C7B5FF"), t, sw=18))
        ui.append(lambda c: hearts_burst(c, u, stick + 0.2, 540, hy - 100, 8, 5, 260))
    # Kevin klatschnass im Hintergrund? -> sitzt benommen am Poller
    kp = kevin(x=1000, y=base, s=0.4, t=t, mouth="o", es=0.8, look=(-1, 0), mirror=True, sit=0.6, stars=1.0, arm_l=-0.4, arm_r=0.4)
    w.append(D(kp))
    label(u, t, stick, "BOB FÄNGT ES!", "DER SCHATTEN IST ZURÜCK!", PINK, b_size=96)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[14] + catch, 0.15)],
                cam=dict(z=lerp(0.7, 0.85, eio(prog(u, 0, d))), fx=lerp(620, 580, prog(u, 0, d)), fy=lerp(900, 1100, eio(prog(u, 0, d)))))


def S15(t, u, d):
    """Versprechen + Heimflug im Sonnenuntergang – Bob und Schatten im Ballon, Schatten winkt."""
    w, ui = [], []
    prom = F(15, 0.2); fly = F(15, 0.62)
    if u < fly:
        w.append(lambda c: beach(c, t, dusk=0.6))
        p = bob(x=420, y=FLOOR + 160, s=0.5, t=t, mouth="smile", happy=True, look=(1, 0), arm_l=-0.4, arm_r=0.6)
        sp = bob(x=700, y=FLOOR + 160, s=0.5, t=t, mouth="smile", look=(-1, 0), mirror=True, arm_l=-0.4, arm_r=0.6)
        hand_q = prog(u, prom, prom + 0.4)
        p["arm_r"] = lerp(0.6, 1.7, hand_q); sp["arm_r"] = lerp(0.6, 1.7, hand_q)
        w.append(lambda c: ground_shadow(c, p, 0.4))
        w.append(D(p))
        w.append(lambda c: shadow_guy(c, sp, 1.0, happy=1.0 if u > prom + 0.6 else 0.0))
        if u > prom:
            ui.append(lambda c: say(c, 360, 800, ["Ab jetzt jeden Tag", "DRAUSSEN spielen!"], pop_in(u, prom, 0.2), (0.0, 1), size=52))
        if u > prom + 0.6:
            ui.append(lambda c: hearts_burst(c, u, prom + 0.6, 560, FLOOR - 360, 6, 3, 200))
        cam = dict(z=0.85, fx=560, fy=1150)
    else:
        w.append(lambda c: (sky(c, rgb("FF8A5B"), rgb("FFD59A")), c.new_path(), c.arc(540, 1250, 200, 0, 2 * math.pi), fill_out(c, rgb("FF7043"), 0),
                            water(c, t, 1300, rgb("C96A7A"))))
        q = prog(u, fly, d)
        bx = lerp(200, 820, q); by = lerp(1100, 800, q) + 20 * math.sin(t * 1.5)
        w.append(lambda c: hot_air_balloon(c, bx, by, 0.55, t))
        p = bob(x=bx - 50, y=by - 82, s=0.28, t=t, mouth="grin", happy=True, arm_l=-0.4, arm_r=2.6 + 0.3 * math.sin(t * 8))
        sp = bob(x=bx + 50, y=by - 82, s=0.28, t=t, arm_l=-2.6 - 0.3 * math.sin(t * 8), arm_r=0.4, mirror=True)
        w.append(D(p)); w.append(lambda c: shadow_guy(c, sp, 1.0, happy=1.0))
        w.append(lambda c: (rrect(c, bx - 125, by - 140, 250, 140, 14), fill_out(c, rgb("B07A48"), 6)))
        SCR.append(lambda c: WT(c, "AB NACH HAUSE!", 540, 1330, 130 * pop_in(u, fly, 0.15), YEL, t, sw=16))
        cam = dict(z=0.75, fx=lerp(400, 700, q), fy=lerp(800, 600, q))
    label(u, t, fly, "BOB VERSPRICHT…", "ZUSAMMEN NACH HAUSE!", PINK)
    return dict(world=w, ui=ui, cam=cam)


def S16(t, u, d):
    """TWIST: Kevins Zimmer am Morgen – kein Schatten, Zettel 'Bin bei Bob.'"""
    w, ui = [], []
    look = F(16, 0.25); read = F(16, 0.62)
    w.append(lambda c: bedroom21(c, t, night=0.0, sunrise=1.0))
    w.append(lambda c: sunbeam(c, 775, 580, 560, 300, 560, 0.28))
    kp = kevin(x=560, y=FLOOR + 40, s=0.55, t=t, mouth="smile" if u < look else "o", es=1.0 + 0.6 * (u > look), brow_up=40 * (u > look),
               look=(0, 1) if u > look else (1, -0.3), arm_l=-0.3, arm_r=0.3 if u < read else 2.2)
    w.append(D(kp))
    if look < u < read:
        ui.append(lambda c: (c.new_path(), c.save(), c.translate(720, FLOOR + 80), c.scale(200, 40), c.arc(0, 0, 1, 0, 2 * math.pi), c.restore(),
                             c.set_source_rgba(1, 0.2, 0.2, 0.9 * pop_in(u, look, 0.2)), c.set_line_width(10), c.stroke()))
        SCR.append(lambda c: WT(c, "HÄÄ?!", 540, 760, 160 * pop_in(u, look, 0.12), KEV, t, sw=18))
    if u > read:
        ui.append(lambda c: note(c, 540, 830, 1.25 * eback(prog(u, read, read + 0.4)), 0.04 * math.sin(t * 3), ["Bin bei Bob."]))
        IMPACTS.append((FA(16, 0.62), 0.4))
    label(u, t, read, "AM NÄCHSTEN MORGEN…", "KEVINS SCHATTEN IST WEG!", KEV, b_size=96)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.02, 0.02, 0.1), 0.25)],
                cam=dict(z=lerp(0.85, 0.95, eio(prog(u, 0, d))), fx=lerp(560, 560, prog(u, 0, d)), fy=lerp(1100, 1150, prog(u, 0, d))))


def S17(t, u, d):
    schreib = F(17, 0.5)
    folge = F(17, 0.8)
    w = [lambda c: (beach(c, t))]
    kq = prog(u, 0, 0.3)

    def endcard(c):
        c.set_source_rgba(0.03, 0.04, 0.15, 0.55 * kq); c.paint()
        s1 = max(0.001, eback(prog(u, 0.05, 0.35)))
        text_out(c, "Würdest DU deinen", 540, 420, 84 * s1, WHITE, sw=14)
        text_out(c, "SCHATTEN", 540, 540, 110 * s1, YEL, sw=16)
        text_out(c, "gehen lassen?", 540, 660, 90 * s1, rgb("FF9F43"), sw=16)
        s2 = max(0.001, eback(prog(u, 0.4, 0.7)))
        pb = bob(x=360, y=1320, s=0.42 * s2, mouth="grin", happy=True, arm_l=-2.6, arm_r=2.6, t=t)
        sb = bob(x=720, y=1320 - abs(math.sin(t * 5)) * 30, s=0.42 * s2, arm_l=-2.6, arm_r=2.6 + 0.3 * math.sin(t * 8), t=t, mirror=True)
        draw_bob(c, pb)
        shadow_guy(c, sb, 1.0, shades=1.0)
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
        os.makedirs("stills61", exist_ok=True)
        for ts in sys.argv[2:]:
            render_png(float(ts), f"stills61/f_{float(ts):05.2f}.png")
    elif sys.argv[1] == "st":
        print(ST, DUR)
    elif sys.argv[1] == "sheet":
        os.makedirs("stills61", exist_ok=True)
        ts = []
        for i in range(len(FNS)):
            for f in (0.3, 0.85):
                ts.append(round(ST[i] + f * (ST[i + 1] - ST[i]), 2))
        for tt in ts:
            render_png(tt, f"stills61/s_{tt:06.2f}.png")
        print(" ".join(f"stills61/s_{tt:06.2f}.png" for tt in ts))
    else:
        render_range(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
