#!/usr/bin/env python3
"""Was wäre, wenn Bob für einen Tag Bürgermeister der Stadt wird? (>60 s)

Neu: Rathaus mit Balkon, Uhr und Fahne, Lostrommel mit goldenem Los, Amtskette, Gesetzes-Schriftrolle,
Schokoeis-Brunnen mit fliegenden Kugeln, Eistüten, Riesenrutsche vom Rathausbalkon mit fliegenden Hausaufgaben,
Bürgermeister-Büro (Holzvertäfelung, Fenster, Fahnen), Kevin mit Krawatte als Berater, Papierberg + Stempel,
Bagger mit Schaufel, Bauschild „KEVIN-CENTER – Eintritt 10 €“, Lena liest unterm Lieblingsbaum,
Lupe + Vertrag, Treppenhaus, Rathausdach mit Megafon, Setzlinge wachsen, Mitternachts-Uhrturm,
Samtkissen für die Kette, Kevin-Wahlplakate an jeder Wand."""
import sys, os, math, random, subprocess
import cairo
import bob as B
from bob import (W, H, FPS, FLOOR, rgb, clamp, lerp, prog, eo, ei, eio, eback, bob, walk, draw_bob,
                 sparkle, heart, text_out, rrect, fill_out, line, background, head_pos, hearts_burst,
                 star, coin, coin_burst, OUT, WHITE, YEL, GOLD, GREEN, GREY, RED, BLUE, PINK, TEAR, SKIN, FONT)
from bob9 import confetti, book
from bob11 import magnifier
from bob12 import vignette, LENA, KEV
from bob13 import flash
from bob14 import say, pop_in, wobble_text
from bob22 import stamp
from bob25 import lerp_c, stamp_tool
from bob30 import crowd_row
from bob33 import plaza_bg, park_bg, big_tree, body_y, LEAF
from bob35 import sky, stars, puff, X, hand_pos, WOOD, WOOD2, NIGHT, HOUSES
from bob36 import megaphone
from bob37 import clock_tower

try:
    from vo39_segments import SEGS
except Exception:
    SEGS = [(i * 4.0, i * 4.0 + 3.8) for i in range(18)]

PADS = [0.5] * 17 + [1.8]
PADS[3] = 0.6; PADS[5] = 0.7; PADS[7] = 0.6; PADS[9] = 0.6; PADS[10] = 0.8; PADS[13] = 0.7; PADS[14] = 0.7; PADS[15] = 0.8; PADS[16] = 1.0
VO_DELAY = 0.05
ST = [0.0]
for (a, b), pd in zip(SEGS, PADS):
    ST.append(round(ST[-1] + (b - a) + pd, 2))
DUR = ST[-1]


def F(i, f):
    return VO_DELAY + f * (SEGS[i][1] - SEGS[i][0])


def FA(i, f):
    return ST[i] + F(i, f)


GOLDT = rgb("FFC93C"); GOLD2 = rgb("E0A020"); CHOC = rgb("7B4A2E"); CHOC2 = rgb("A0663F"); STONE = rgb("E9DCC0")
STONE2 = rgb("CDBB98"); DOZER = rgb("FFB300"); TIE = rgb("5B2C83"); VELVET = rgb("B3263E"); PAPER = rgb("FFF8E6")
SCOOPS = [rgb("7B4A2E"), rgb("FF9EC4"), rgb("FFF3D6"), rgb("8EE08E")]


# ------------------------------------------------------------------ Figuren
def kev(**kw):
    d = dict(body=KEV, cap=True, euro=True); d.update(kw); return bob(**d)


def lena(**kw):
    d = dict(body=LENA, bow=True); d.update(kw); return bob(**d)


def chain(c, p, k=1.0):
    """Goldene Amtskette mit Medaillon."""
    if k <= 0.01:
        return
    s = p["s"]; x = p["x"]
    top = body_y(p, -1.0) + 10 * s; med = body_y(p, -0.15)
    c.save(); c.translate(x, top); c.scale(k, k); c.translate(-x, -top)
    for sg in (-1, 1):
        for j in range(6):
            q = j / 5
            lx = x + sg * lerp(110, 25, q) * s; ly = lerp(top, med - 40 * s, q) + 20 * s * math.sin(q * math.pi)
            c.new_path(); c.arc(lx, ly, 15 * s / 0.55, 0, 2 * math.pi); fill_out(c, GOLDT, 4)
    c.new_path(); c.arc(x, med, 46 * s / 0.55, 0, 2 * math.pi); fill_out(c, GOLDT, 6)
    star(c, x, med, 26 * s / 0.55, 0, GOLD2)
    c.restore()


def tie(c, p):
    s = p["s"]; x = p["x"]; y0 = body_y(p, -1.0) + 6 * s; y1 = body_y(p, 0.45)
    c.new_path(); c.move_to(x - 26 * s, y0); c.line_to(x + 26 * s, y0); c.line_to(x + 14 * s, y0 + 36 * s); c.line_to(x - 14 * s, y0 + 36 * s); c.close_path(); fill_out(c, TIE, 5)
    c.new_path(); c.move_to(x - 14 * s, y0 + 36 * s); c.line_to(x + 14 * s, y0 + 36 * s); c.line_to(x + 34 * s, y1 - 40 * s); c.line_to(x, y1); c.line_to(x - 34 * s, y1 - 40 * s); c.close_path()
    fill_out(c, TIE, 5)


# ------------------------------------------------------------------ Requisiten
def rathaus(c, t, x=540, night=0.0, flag=True, balcony=True, door_open=0.0):
    base = FLOOR - 40
    wall = lerp_c(STONE, rgb("4A4A6A"), night * 0.7); wall2 = lerp_c(STONE2, rgb("3A3A58"), night * 0.7)
    # Fahne
    if flag:
        line(c, [(x, base - 1330), (x, base - 1560)], 10)
        pts = [(x, base - 1560)]
        for j in range(7):
            pts.append((x + j * 30, base - 1560 + 10 * math.sin(t * 6 - j * 0.8)))
        for j in range(6, -1, -1):
            pts.append((x + j * 30, base - 1480 + 10 * math.sin(t * 6 - j * 0.8)))
        c.new_path(); c.move_to(*pts[0])
        for pp in pts[1:]:
            c.line_to(*pp)
        c.close_path(); fill_out(c, RED, 6)
        star(c, x + 95, base - 1520 + 10 * math.sin(t * 6 - 2.5), 22, 0, YEL)
    rrect(c, x - 470, base - 1050, 940, 1090, 0); fill_out(c, wall, 9)
    # Giebel mit Uhr
    c.new_path(); c.move_to(x - 520, base - 1050); c.line_to(x, base - 1340); c.line_to(x + 520, base - 1050); c.close_path(); fill_out(c, wall2, 9)
    c.new_path(); c.arc(x, base - 1140, 75, 0, 2 * math.pi); fill_out(c, rgb("FFF6D6"), 7)
    hh = (t * 0.3) % 12
    line(c, [(x, base - 1140), (x + 40 * math.sin(hh / 12 * 6.283), base - 1140 - 40 * math.cos(hh / 12 * 6.283))], 10)
    line(c, [(x, base - 1140), (x + 60 * math.sin(t * 2), base - 1140 - 60 * math.cos(t * 2))], 6)
    rrect(c, x - 500, base - 1070, 1000, 40, 8); fill_out(c, wall2, 7)
    # Säulen
    for k in range(6):
        cx = x - 375 + k * 150
        rrect(c, cx - 32, base - 1010, 64, 1010, 10); fill_out(c, lerp_c(rgb("FFFFFF"), rgb("6A6A8A"), night * 0.7), 6)
    # Fenster oben
    for k in range(5):
        wx = x - 300 + k * 150
        rrect(c, wx - 45, base - 960, 90, 150, 40); fill_out(c, lerp_c(rgb("8FD3FF"), rgb("FFD866"), night), 6)
    # Schild
    rrect(c, x - 230, base - 780, 460, 80, 14); fill_out(c, rgb("2E5FA8"), 7)
    text_out(c, "RATHAUS", x, base - 718, 56, WHITE, sw=0)
    # Balkon
    if balcony:
        rrect(c, x - 220, base - 600, 440, 40, 8); fill_out(c, wall2, 7)
        for k in range(9):
            line(c, [(x - 200 + k * 50, base - 600), (x - 200 + k * 50, base - 700)], 8)
        line(c, [(x - 215, base - 700), (x + 215, base - 700)], 12)
    # Tür
    rrect(c, x - 110, base - 380, 220, 420, 100); fill_out(c, rgb("6B4226"), 8)
    if door_open > 0.01:
        rrect(c, x - 110, base - 380, 220 * door_open, 420, 20); c.set_source_rgba(1, 0.9, 0.5, 0.8); c.fill()
    for k in range(3):
        rrect(c, x - 200 - k * 40, base + k * 25 - 20, 400 + k * 80, 30, 6); fill_out(c, wall2, 5)


def drum(c, x, y, s, rot, t, k=1.0):
    """Lostrommel auf Gestell."""
    c.save(); c.translate(x, y); c.scale(s * k, s * k)
    line(c, [(-150, 260), (0, 0), (150, 260)], 22, rgb("6A6F80"))
    c.save(); c.rotate(rot)
    c.new_path()
    for j in range(8):
        an = j * math.pi / 4 + math.pi / 8
        (c.move_to if j == 0 else c.line_to)(math.cos(an) * 190, math.sin(an) * 190)
    c.close_path(); c.set_source_rgba(0.75, 0.9, 1, 0.55); c.fill_preserve(); c.set_source_rgb(*OUT); c.set_line_width(9); c.stroke()
    r = random.Random(3)
    for j in range(10):
        an = r.uniform(0, 6.283); rr = r.uniform(30, 130)
        c.save(); c.translate(math.cos(an) * rr, math.sin(an) * rr); c.rotate(r.uniform(0, 3))
        rrect(c, -30, -16, 60, 32, 6); fill_out(c, [WHITE, PINK, YEL, BLUE][j % 4], 4); c.restore()
    c.restore()
    line(c, [(0, 0), (230, -40)], 14, rgb("6A6F80"))
    c.new_path(); c.arc(0, 0, 26, 0, 2 * math.pi); fill_out(c, RED, 6)
    c.restore()


def ticket(c, x, y, s, rot=0.0, glow=1.0):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    if glow > 0.01:
        g = cairo.RadialGradient(0, 0, 10, 0, 0, 230); g.add_color_stop_rgba(0, 1, 0.9, 0.4, 0.7 * glow); g.add_color_stop_rgba(1, 1, 0.9, 0.4, 0)
        c.new_path(); c.arc(0, 0, 230, 0, 2 * math.pi); c.set_source(g); c.fill()
    rrect(c, -110, -60, 220, 120, 16); fill_out(c, GOLDT, 7)
    star(c, 0, 0, 40, 0, WHITE)
    c.restore()


def scroll(c, x, y, k, lines_, cols=None, w=620):
    if k <= 0.01:
        return
    h = 150 + 90 * len(lines_)
    c.save(); c.translate(x, y); c.scale(k, k)
    rrect(c, -w / 2, -h / 2, w, h, 20); fill_out(c, PAPER, 8)
    for sg in (-1, 1):
        rrect(c, -w / 2 - 30, sg * h / 2 - 28, w + 60, 56, 28); fill_out(c, rgb("E8D3A8"), 7)
    for j, ln in enumerate(lines_):
        col = (cols[j] if cols else OUT)
        text_out(c, ln, 0, -h / 2 + 130 + j * 92, 64 if j == 0 else 58, col, sw=0)
    c.restore()


def cone(c, x, y, s, col, rot=0.0):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    c.new_path(); c.move_to(-45, 0); c.line_to(45, 0); c.line_to(0, 130); c.close_path(); fill_out(c, rgb("E8B26A"), 6)
    c.new_path(); c.arc(0, -20, 50, 0, 2 * math.pi); fill_out(c, col, 6)
    c.restore()


def ice_fountain(c, x, t, a=1.0):
    """Brunnen, aus dem Schokoeis sprudelt."""
    rrect(c, x - 330, FLOOR - 260, 660, 220, 30); fill_out(c, STONE2, 8)
    rrect(c, x - 300, FLOOR - 250, 600, 60, 20); c.set_source_rgb(*CHOC); c.fill()
    if a > 0.01:
        for k in range(7):
            an = -math.pi / 2 + (k - 3) * 0.24
            pts = []
            for j in range(12):
                tt = j / 11
                pts.append((x + math.cos(an) * 420 * tt * a, FLOOR - 520 + math.sin(an) * 560 * tt * a + 640 * tt * tt * a))
            line(c, pts, 26, OUT, a)
            line(c, pts, 18, CHOC2, a)
        r = random.Random(8)
        for k in range(10):
            ph = (t * 0.7 + k / 10) % 1
            an = -math.pi / 2 + r.uniform(-0.9, 0.9)
            bx = x + math.cos(an) * 500 * ph; by = FLOOR - 520 + math.sin(an) * 700 * ph + 700 * ph * ph
            c.new_path(); c.arc(bx, by, 34 * a, 0, 2 * math.pi); fill_out(c, SCOOPS[k % 4], 5)
    rrect(c, x - 40, FLOOR - 500, 80, 240, 14); fill_out(c, STONE, 7)
    c.new_path(); c.save(); c.translate(x, FLOOR - 510); c.scale(150, 44); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); fill_out(c, STONE, 7)
    c.new_path(); c.arc(x, FLOOR - 540, 70 * max(0.3, a), math.pi, 2 * math.pi); c.close_path(); fill_out(c, CHOC, 6)


def big_slide(c, x0, y0, x1, y1, t, k=1.0):
    """Riesenrutsche vom Balkon (x0,y0) zum Boden (x1,y1)."""
    if k <= 0.01:
        return
    c.save()
    cols = [RED, YEL, BLUE, GREEN, PINK]
    xm = lerp(x0, x1, k); ym = lerp(y0, y1, k)
    c.new_path(); c.move_to(x0, y0); c.curve_to(x0 + 200 * k, y0 + 50 * k, lerp(x0, x1, 0.6 * k), lerp(y0, y1, 0.9 * k), xm, ym)
    c.set_source_rgb(*OUT); c.set_line_width(110); c.stroke()
    for j, col in enumerate(cols):
        c.new_path(); c.move_to(x0, y0); c.curve_to(x0 + 200 * k, y0 + 50 * k, lerp(x0, x1, 0.6 * k), lerp(y0, y1, 0.9 * k), xm, ym)
        c.set_source_rgb(*col); c.set_line_width(90 - j * 18); c.stroke()
    c.restore()


def slide_pt(x0, y0, x1, y1, q):
    p0 = (x0, y0); p1 = (x0 + 200, y0 + 50); p2 = (lerp(x0, x1, 0.6), lerp(y0, y1, 0.9)); p3 = (x1, y1)
    return tuple((1 - q) ** 3 * a + 3 * (1 - q) ** 2 * q * b + 3 * (1 - q) * q * q * cc + q ** 3 * d for a, b, cc, d in zip(p0, p1, p2, p3))


def homework(c, x, y, rot, s=1.0):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    rrect(c, -55, -70, 110, 140, 6); fill_out(c, WHITE, 5)
    for j in range(4):
        line(c, [(-35, -40 + j * 25), (35, -40 + j * 25)], 4, GREY)
    text_out(c, "6", 25, 60, 40, RED, sw=0)
    c.restore()


def office(c, t, dark=0.0):
    c.rectangle(-900, -900, W + 1800, FLOOR + 900); c.set_source_rgb(*lerp_c(rgb("C98F5A"), rgb("3A2A30"), dark)); c.fill()
    for i in range(-8, 18):
        rrect(c, i * 160 + 10, 760, 140, 520, 10); c.set_source_rgba(0, 0, 0, 0.08); c.fill()
    # Fenster mit Stadt
    rrect(c, 90, 140, 520, 520, 16); fill_out(c, lerp_c(rgb("8FD6FF"), rgb("1A2050"), dark), 9)
    for k in range(5):
        hx = 130 + k * 100; hh = 160 + 60 * (k % 3)
        rrect(c, hx, 640 - hh, 80, hh, 0); fill_out(c, lerp_c(HOUSES[k], rgb("2E3358"), dark * 0.7), 4)
    line(c, [(350, 140), (350, 660)], 12, WOOD2); line(c, [(90, 400), (610, 400)], 12, WOOD2)
    # Fahnen
    for fx, col in ((760, RED), (900, BLUE)):
        line(c, [(fx, 1100), (fx, 300)], 10, rgb("6B4226"))
        c.new_path(); c.move_to(fx, 310); c.curve_to(fx + 60, 340 + 10 * math.sin(t * 3), fx + 60, 520, fx, 560); c.close_path(); fill_out(c, col, 6)
    c.rectangle(-900, FLOOR, W + 1800, H + 900); c.set_source_rgb(*rgb("7A2E3A")); c.fill()
    line(c, [(-900, FLOOR), (W + 900, FLOOR)], 6)


def big_desk(c, x, y=FLOOR):
    rrect(c, x - 420, y - 380, 840, 50, 12); fill_out(c, WOOD2, 8)
    rrect(c, x - 400, y - 340, 800, 340, 10); fill_out(c, WOOD, 8)
    for k in (-1, 1):
        rrect(c, x + k * 200 - 110, y - 290, 220, 110, 10); fill_out(c, WOOD2, 5)
        c.new_path(); c.arc(x + k * 200, y - 235, 12, 0, 2 * math.pi); fill_out(c, GOLDT, 3)


def bulldozer(c, x, base, s, t, blade=0.0, d=-1, rumble=1.0):
    """Bagger: fährt in Richtung d (-1 = nach links)."""
    c.save(); c.translate(x, base + 2 * rumble * math.sin(t * 40)); c.scale(s * (-d), s)
    # Ketten
    rrect(c, -260, -130, 520, 130, 65); fill_out(c, rgb("3A3A48"), 8)
    for k in range(6):
        c.new_path(); c.arc(-200 + k * 80, -65, 34, 0, 2 * math.pi); fill_out(c, GREY, 5)
    # Körper + Kabine
    rrect(c, -230, -330, 360, 200, 20); fill_out(c, DOZER, 8)
    rrect(c, -200, -560, 220, 240, 20); fill_out(c, DOZER, 8)
    rrect(c, -170, -530, 160, 130, 14); fill_out(c, rgb("8FD6FF"), 6)
    rrect(c, 60, -400, 40, 90, 8); fill_out(c, rgb("5A5A68"), 5)
    if rumble > 0.01:
        for k in range(3):
            ph = (t * 1.2 + k / 3) % 1
            c.new_path(); c.arc(80 + 20 * ph, -420 - ph * 220, 20 + 40 * ph, 0, 2 * math.pi); c.set_source_rgba(0.3, 0.3, 0.35, 0.6 * (1 - ph) * rumble); c.fill()
    # Arm + Schaufel (vorne = -x Richtung nach Spiegelung -> d)
    ang = -0.3 - 0.6 * blade
    c.save(); c.translate(-200, -260); c.rotate(-ang)
    rrect(c, -330, -24, 340, 48, 20); fill_out(c, DOZER, 7)
    c.translate(-330, 0)
    c.new_path(); c.move_to(0, -60); c.line_to(-110, -60); c.line_to(-140, 100); c.line_to(0, 70); c.close_path(); fill_out(c, rgb("8A8A98"), 7)
    for k in range(4):
        c.new_path(); c.move_to(-140 + k * 30, 100 - k * 8); c.line_to(-150 + k * 30, 135 - k * 8); c.line_to(-115 + k * 30, 95 - k * 8); fill_out(c, GREY, 3)
    c.restore()
    c.restore()


def mall_sign(c, x, y, k, t):
    if k <= 0.01:
        return
    c.save(); c.translate(x, y); c.scale(k, k)
    line(c, [(-200, 0), (-200, 380)], 20, WOOD2); line(c, [(200, 0), (200, 380)], 20, WOOD2)
    rrect(c, -330, -260, 660, 300, 20); fill_out(c, rgb("1F7A4F"), 9)
    text_out(c, "KEVIN-CENTER", 0, -150, 70, YEL, sw=0)
    rrect(c, -250, -110, 500, 110, 18); fill_out(c, WHITE, 6)
    text_out(c, "EINTRITT 10 €", 0, -35, 60, RED, sw=0)
    c.restore()


def mall_ghost(c, x, k, t):
    """durchsichtiger Plan des Einkaufszentrums."""
    if k <= 0.01:
        return
    c.save()
    c.set_source_rgba(0.6, 0.9, 1, 0.25 * k)
    rrect(c, x - 420, FLOOR - 1000, 840, 1000, 30); c.fill_preserve()
    c.set_source_rgba(0.6, 0.9, 1, 0.8 * k); c.set_line_width(8); c.set_dash([30, 20]); c.stroke(); c.set_dash([])
    for i in range(3):
        for j in range(4):
            rrect(c, x - 340 + i * 250, FLOOR - 920 + j * 200, 170, 120, 10); c.set_source_rgba(0.6, 0.9, 1, 0.5 * k); c.set_line_width(6); c.stroke()
    text_out(c, "€", x, FLOOR - 1060, 140, GOLDT, a=k, sw=10)
    c.restore()


def sapling(c, x, y, k, t):
    if k <= 0.01:
        return
    c.save(); c.translate(x, y); c.scale(k, k)
    line(c, [(0, 0), (0, -150)], 20, WOOD)
    for dx, dy, r in ((-40, -170, 60), (40, -175, 60), (0, -230, 70)):
        c.new_path(); c.arc(dx + 4 * math.sin(t * 2 + dx), dy, r, 0, 2 * math.pi); fill_out(c, LEAF, 6)
    c.new_path(); c.save(); c.scale(80, 20); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); fill_out(c, rgb("7A5A3A"), 5)
    c.restore()


def shovel(c, x, y, rot):
    c.save(); c.translate(x, y); c.rotate(rot)
    line(c, [(0, -120), (0, 120)], 14, WOOD)
    c.new_path(); c.move_to(-40, 110); c.line_to(40, 110); c.line_to(30, 190); c.line_to(0, 210); c.line_to(-30, 190); c.close_path(); fill_out(c, GREY, 5)
    c.restore()


def stairwell(c, t, off=0.0):
    """Treppenhaus, scrollt mit off nach unten (= Bob steigt nach oben)."""
    c.rectangle(-900, -900, W + 1800, H + 1800); c.set_source_rgb(*rgb("E9DCC0")); c.fill()
    for j in range(-4, 14):
        y = j * 300 + (off % 300)
        line(c, [(-900, y), (W + 900, y)], 4, STONE2, 0.7)
    # Stufen: diagonale Zickzack-Treppe
    for k in range(-6, 30):
        sx = 1180 - k * 70 - ((off * 0.5) % 140)
        sy = 1700 - k * 70 + (off % 140) * 0.5
        rrect(c, sx - 70, sy, 140, 40, 6); fill_out(c, WOOD, 5)
    line(c, [(1200, 1500 + (off % 140) * 0.5 - 40), (-500, -200 + (off % 140) * 0.5 - 40)], 14, WOOD2)
    # Fenster
    for j in range(-2, 5):
        y = j * 600 + (off % 600) - 200
        rrect(c, 80, y, 160, 260, 70); fill_out(c, rgb("8FD6FF"), 6)


def roof_bg(c, t, a_park=1.0):
    sky(c, rgb("6EC6FF"), rgb("E6F7FF"))
    for k in range(3):
        cx = (k * 480 + t * 30) % 1600 - 250
        for dx, rr in ((0, 55), (60, 75), (130, 55)):
            c.new_path(); c.arc(cx + dx, 250 + k * 110, rr, 0, 2 * math.pi); c.set_source_rgba(1, 1, 1, 0.9); c.fill()
    # Stadt unten, klein
    for k in range(-2, 10):
        hx = k * 150; hh = 120 + 70 * (k % 3)
        rrect(c, hx, 1180 - hh, 130, hh + 40, 0); fill_out(c, HOUSES[k % 6], 5)
    c.rectangle(-900, 1200, W + 1800, 300); c.set_source_rgb(*rgb("63BF5E")); c.fill()
    # Mini-Park mit Baum + Bagger
    c.new_path(); c.arc(700, 1150, 60, 0, 2 * math.pi); fill_out(c, LEAF, 5)
    line(c, [(700, 1200), (700, 1170)], 10, WOOD)
    c.save(); c.translate(900, 1210); c.scale(0.14, 0.14); bulldozer(c, 0, 0, 1.0, t, 0.3, -1, 0.5); c.restore()
    c.save(); c.translate(420, 1210); c.scale(-0.14, 0.14); bulldozer(c, 0, 0, 1.0, t, 0.3, -1, 0.5); c.restore()
    # Dachkante
    c.rectangle(-900, FLOOR - 200, W + 1800, H + 900); c.set_source_rgb(*rgb("A88A6A")); c.fill()
    rrect(c, -900, FLOOR - 260, W + 1800, 80, 0); fill_out(c, STONE2, 8)


def poster(c, x, y, s, k, rot=0.0):
    if k <= 0.01:
        return
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s * k, s * k)
    rrect(c, -170, -230, 340, 460, 10); fill_out(c, rgb("1F7A4F"), 8)
    pk = kev(x=0, y=60, s=0.28, look=(0, 0.2), mouth="grin", ma=1.1, brow=0.4, arm_l=-2.2, arm_r=-0.3)
    draw_bob(c, pk)
    rrect(c, -150, 80, 300, 130, 10); fill_out(c, YEL, 5)
    text_out(c, "KEVIN", 0, 140, 60, OUT, sw=0)
    text_out(c, "WÄHLT MICH!", 0, 190, 34, RED, sw=0)
    c.restore()


def cushion(c, x, y, s=1.0):
    c.save(); c.translate(x, y); c.scale(s, s)
    rrect(c, -160, -50, 320, 90, 40); fill_out(c, VELVET, 7)
    for sg in (-1, 1):
        c.new_path(); c.arc(sg * 160, 40, 16, 0, 2 * math.pi); fill_out(c, GOLDT, 4)
    c.restore()


def wall_bg(c, t):
    sky(c, rgb("FFD7A8"), rgb("FFF1DC"))
    for k in range(-1, 6):
        hx = k * 300 + 40; hh = 820 + 120 * (k % 2)
        rrect(c, hx - 145, FLOOR - 40 - hh, 290, hh + 40, 0); fill_out(c, HOUSES[(k + 2) % 6], 7)
    c.rectangle(-900, FLOOR - 40, W + 1800, H + 900); c.set_source_rgb(*rgb("C9BFA8")); c.fill()
    line(c, [(-900, FLOOR - 40), (W + 900, FLOOR - 40)], 6)


# ------------------------------------------------------------------ captions
CAPTIONS_RAW = [
    "Was wäre, wenn *Bob* für einen Tag *Bürgermeister* wäre?",
    "Das *goldene* *Los!* Die *Amtskette* gehört Bob!",
    "Gesetz Nr. 1: *Eis* *zum* *Frühstück!*",
    "Der Brunnen sprudelt *Schokoeis!*",
    "Gesetz Nr. 2: *Keine* *Hausaufgaben* – *Riesenrutsche!*",
    "Der neue Berater… ist *Kevin.*",
    "Kevin: Nur noch *schnell* *unterschreiben!*",
    "Bob *stempelt* alles – *ohne* *zu* *lesen.*",
    "*Bagger* im *Stadtpark!*",
    "Kevins Plan: ein *Einkaufszentrum* – mit *Eintritt!*",
    "Zuerst soll *Lenas* *Lieblingsbaum* fallen…",
    "Ein Bürgermeister muss *lesen,* was er *unterschreibt!*",
    "Bob *rennt* aufs *Dach* – zum *Megafon!*",
    "Bob: Der *Park* gehört *allen* – *für* *immer!*",
    "Die Bagger *stoppen!* Die Stadt *pflanzt* Bäume!",
    "Um Mitternacht gibt Bob die *Kette* zurück.",
    "Am Morgen: *Kevin* will *Bürgermeister* werden!",
]
CAPTIONS = [(ST[i], ST[i + 1], txt) for i, txt in enumerate(CAPTIONS_RAW)]
IMPACTS = []
LAB = []
SCR = []


def label(u, t, t_switch, a_txt, b_txt, b_col=YEL, a_size=100, b_size=110):
    if u > t_switch:
        LAB.append(lambda c: wobble_text(c, b_txt, 540, 1730, b_size * eback(prog(u, t_switch, t_switch + 0.25)), b_col, t, sw=16))
    else:
        LAB.append(lambda c: text_out(c, a_txt, 540, 1730, a_size * pop_in(u, 0.0), WHITE, sw=14))


# ------------------------------------------------------------------ scenes
def S0(t, u, d):
    """Hook: goldene Amtskette schwebt vom Himmel auf Bob vor dem Rathaus."""
    w, ui = [], []
    land = F(0, 0.6)
    w.append(lambda c: plaza_bg(c, t))
    w.append(lambda c: rathaus(c, t))
    p = bob(x=540, y=FLOOR + 140, s=0.6, look=(0, -1) if u < land else (0, 0), mouth="o" if u < land else "grin", ma=1.3,
            es=1.0 + 0.4 * (u > land), happy=u > land + 0.4, arm_l=-0.4 if u < land else -2.4, arm_r=0.4 if u < land else 2.4)
    if u > land:
        p["y"] -= abs(math.sin((u - land) * 9)) * 40
    w.append(X(p))
    if u < land:
        q = eo(prog(u, 0, land))
        cy = lerp(-300, body_y(p, -1.0), q)
        ui.append(lambda c: (c.save(), c.translate(0, cy - body_y(p, -1.0)), c.translate(540, body_y(p, -1.0)), c.rotate(0.3 * math.sin(t * 4) * (1 - q)),
                             c.translate(-540, -body_y(p, -1.0)), chain(c, p, 1.3 - 0.3 * q), c.restore()))
        ui.append(lambda c: [sparkle(c, 540 + 160 * math.cos(t * 4 + k * 2), cy + 120 + 120 * math.sin(t * 4 + k * 2), 26, 1.0) for k in range(3)])
    else:
        w.append(lambda c: chain(c, p, 1.0))
        ui.append(lambda c: [sparkle(c, 540 + 300 * math.cos(t * 3 + k), 1100 + 260 * math.sin(t * 3 + k), 30, 1.0) for k in range(6)])
    label(u, t, land, "WAS WÄRE, WENN…", "BÜRGERMEISTER BOB!", GOLDT, b_size=88)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[0] + land, 0.25, (1, 0.95, 0.7))],
                cam=dict(z=lerp(0.62, 0.9, eio(prog(u, 0, land))), fx=540, fy=lerp(780, 1050, eio(prog(u, 0, land)))))


def S1(t, u, d):
    """Lostrommel dreht, Bob zieht das goldene Los, Kette fällt um seinen Hals, Konfetti."""
    w, ui = [], []
    pull = F(1, 0.3); kette = F(1, 0.65)
    w.append(lambda c: plaza_bg(c, t))
    rot = t * 6 if u < pull else t * 6 * math.exp(-(u - pull) * 2)
    w.append(lambda c: drum(c, 760, FLOOR - 420, 1.0, rot, t))
    p = bob(x=380, s=0.6, look=(1, -0.3), mouth="o" if u < pull else "grin", ma=1.2, es=1.0 + 0.5 * (pull < u < kette),
            arm_r=1.8 if u < pull else 2.6, arm_l=-0.3 if u < kette else -2.4, happy=u > kette + 0.3)
    if u > kette:
        p["y"] -= abs(math.sin((u - kette) * 9)) * 40
    w.append(X(p))
    hx, hy = hand_pos(p, 1)
    if u > pull:
        w.append(lambda c: ticket(c, hx, hy - 40, 0.8, 0.2 * math.sin(t * 5), 1.0))
    if u > kette - 0.4:
        q = eo(prog(u, kette - 0.4, kette))
        w.append(lambda c: (c.save(), c.translate(0, lerp(-600, 0, q)), chain(c, p, 1.0), c.restore()))
    w.append(lambda c: crowd_row(c, t, FLOOR + 380, laugh=prog(u, kette, kette + 0.3), seed=2, n=6, x0=60, dx=190))
    if u > kette:
        ui.append(lambda c: confetti(c, t, ST[1] + kette, 50))
        SCR.append(lambda c: wobble_text(c, "GEWONNEN!", 540, 750, 120 * pop_in(u, kette), GOLDT, t, sw=14))
    elif u > pull:
        SCR.append(lambda c: wobble_text(c, "DAS GOLDENE LOS!", 540, 750, 90 * pop_in(u, pull), YEL, t, sw=12))
    label(u, t, kette, "DIE VERLOSUNG…", "DIE AMTSKETTE!", GOLDT)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[1] + pull, 0.2, (1, 0.95, 0.6))],
                cam=dict(z=lerp(0.85, 0.95, eio(prog(u, 0, d))), fx=560, fy=1150))


def S2(t, u, d):
    """Balkon: Gesetz 1 – Eis zum Frühstück."""
    w, ui = [], []
    law = F(2, 0.25); alle = F(2, 0.8)
    w.append(lambda c: plaza_bg(c, t))
    w.append(lambda c: rathaus(c, t))
    bal = FLOOR - 40 - 600
    p = bob(x=540, y=bal + 10, s=0.42, look=(0, 0.3), mouth="grin", ma=1.4, happy=u < law, arm_l=-2.5 if u > law else -0.3, arm_r=2.5, blink=1.0)
    p["y"] -= abs(math.sin(t * 7)) * 15 * (u < law)
    w.append(X(p))
    w.append(lambda c: chain(c, p))
    # Balkongeländer vorne nochmal
    w.append(lambda c: (line(c, [(540 - 215, bal - 100), (540 + 215, bal - 100)], 12), [line(c, [(340 + k * 50, bal), (340 + k * 50, bal - 100)], 8) for k in range(9)]))
    w.append(lambda c: crowd_row(c, t, FLOOR + 380, laugh=prog(u, alle, alle + 0.3), seed=0, n=6, x0=60, dx=190))
    if u > law:
        SCR.append(lambda c: scroll(c, 540, 1330, pop_in(u, law), ["GESETZ NR. 1", "EIS ZUM", "FRÜHSTÜCK!"], [RED, OUT, CHOC]))
    if u > alle:
        ui.append(lambda c: [cone(c, 160 + k * 190, FLOOR + 140 - abs(math.sin(t * 9 + k)) * 40, 0.8, SCOOPS[k % 4], 0.2 * math.sin(t * 4 + k)) for k in range(5)])
        SCR.append(lambda c: wobble_text(c, "JAAA!", 540, 1060, 130 * pop_in(u, alle), YEL, t, sw=14))
    label(u, t, law, "SEIN ERSTES GESETZ…", "EIS FÜR ALLE!", rgb("FF9EC4"), a_size=86)
    return dict(world=w, ui=ui, cam=dict(z=lerp(1.1, 0.85, eio(prog(u, law, alle))), fx=540, fy=lerp(820, 1000, eio(prog(u, law, alle)))))


def S3(t, u, d):
    """Schokoeis-Brunnen, Kinder fangen Kugeln."""
    w, ui = [], []
    spr = F(3, 0.25); jub = F(3, 0.75)
    a = eback(prog(u, spr, spr + 0.6))
    w.append(lambda c: plaza_bg(c, t))
    w.append(lambda c: ice_fountain(c, 540, t, a))
    p = bob(x=230, s=0.5, look=(1, -0.6), mouth="grin" if u > spr else "o", ma=1.4, es=1.2, happy=u > jub, arm_l=-2.4, arm_r=2.6)
    p["y"] -= abs(math.sin(t * 8)) * 40 * (u > spr)
    w.append(X(p)); w.append(lambda c: chain(c, p))
    hx, hy = hand_pos(p, 1)
    w.append(lambda c: cone(c, hx, hy - 20, 0.7, SCOOPS[0]) if u > spr else None)
    pl = lena(x=860, s=0.5, look=(-1, -0.6), mouth="grin", ma=1.3, happy=True, arm_l=-2.6, arm_r=2.3)
    pl["y"] -= abs(math.sin(t * 8 + 1.5)) * 40 * (u > jub)
    w.append(X(pl))
    lx, ly = hand_pos(pl, -1)
    w.append(lambda c: cone(c, lx, ly - 20, 0.7, SCOOPS[1]))
    w.append(lambda c: crowd_row(c, t, FLOOR + 380, laugh=prog(u, jub, jub + 0.3), seed=3, n=6, x0=60, dx=190))
    if u > spr:
        SCR.append(lambda c: wobble_text(c, "BLUBB!", 540, 750, 120 * pop_in(u, spr), CHOC2, t, sw=14))
    if u > jub:
        ui.append(lambda c: confetti(c, t, ST[3] + jub, 40))
    label(u, t, spr, "DER BRUNNEN…", "SCHOKOEIS!", CHOC2)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[3] + spr, 0.2, (1, 0.9, 0.8))],
                cam=dict(z=lerp(0.95, 0.82, eio(prog(u, 0, d))), fx=540, fy=lerp(1050, 1120, eio(prog(u, 0, d)))))


def S4(t, u, d):
    """Gesetz 2: keine Hausaufgaben – Rutsche vom Balkon."""
    w, ui = [], []
    law = F(4, 0.1); rut = F(4, 0.55); go = F(4, 0.7)
    bal = FLOOR - 40 - 600
    x0, y0, x1, y1 = 700, bal - 30, 1250, FLOOR + 20
    w.append(lambda c: plaza_bg(c, t))
    w.append(lambda c: rathaus(c, t))
    w.append(lambda c: big_slide(c, x0, y0, x1, y1, t, eo(prog(u, rut, rut + 0.4))))
    if u < go:
        p = bob(x=540, y=bal + 10, s=0.42, look=(1, 0.2), mouth="grin", ma=1.3, arm_l=-2.4 if u > law else -0.3, arm_r=2.4, happy=u > rut)
    else:
        q = prog(u, go, d - 0.2)
        sx, sy = slide_pt(x0, y0, x1, y1, ei(q))
        p = bob(x=sx, y=sy - 20, s=0.42, sit=1.0, rot=0.4 + 0.2 * q, look=(1, 0.3), mouth="grin", ma=1.6, es=1.3, happy=True, arm_l=-2.7, arm_r=2.7)
    w.append(X(p)); w.append(lambda c: chain(c, p))
    if u < go:
        w.append(lambda c: (line(c, [(540 - 215, bal - 100), (540 + 215, bal - 100)], 12), [line(c, [(340 + k * 50, bal), (340 + k * 50, bal - 100)], 8) for k in range(9)]))
    if u > law:
        r = random.Random(4)
        hw = [(r.uniform(-300, 1300), r.uniform(0.6, 1.2), r.uniform(0, 6)) for _ in range(9)]
        ui.append(lambda c: [homework(c, hx + 60 * math.sin(t * 2 + ph), -200 + ((t - ST[4] - law) * 500 * sp + ph * 100) % 1800, t * 2 + ph, 0.9) for hx, sp, ph in hw])
        SCR.append(lambda c: scroll(c, 540, 1330, pop_in(u, law), ["GESETZ NR. 2", "KEINE", "HAUSAUFGABEN!"], [RED, OUT, BLUE]) if u < rut else None)
    if u > go:
        SCR.append(lambda c: wobble_text(c, "JUHUUU!", 540, 750, 130 * pop_in(u, go), YEL, t, sw=14))
    label(u, t, rut, "GESETZ NR. 2…", "RIESENRUTSCHE!", rgb("FF8A5A"))
    if u < go:
        cam = dict(z=lerp(1.0, 0.75, eio(prog(u, rut, go))), fx=lerp(540, 760, eio(prog(u, rut, go))), fy=lerp(900, 1000, eio(prog(u, rut, go))))
    else:
        cam = dict(z=0.75, fx=lerp(760, 900, eio(prog(u, go, d))), fy=lerp(1000, 1150, eio(prog(u, go, d))))
    return dict(world=w, ui=ui, cam=cam)


def S5(t, u, d):
    """Büro: der neue Berater lächelt zu freundlich – Kevin."""
    w, ui = [], []
    smile = F(5, 0.3); kevin = F(5, 0.82)
    w.append(lambda c: office(c, t, 0.35))
    w.append(lambda c: big_desk(c, 540))
    p = bob(x=380, y=FLOOR - 120, s=0.55, look=(1, 0) if u > kevin else (-0.3, 0.2), mouth="o" if u > kevin else "smile", ma=1.2,
            es=1.0 + 0.5 * (u > kevin), arm_l=-0.3, arm_r=0.3, brow_up=20 * (u > kevin))
    w.append(X(p)); w.append(lambda c: chain(c, p))
    w.append(lambda c: big_desk(c, 540) if False else None)
    kx = lerp(1350, 760, eo(prog(u, 0.1, smile)))
    pk = kev(x=kx, s=0.6, look=(-1, 0), mouth="grin", ma=1.0 + 0.3 * (u > smile), brow=0.6, arm_l=-0.3, arm_r=0.3, mirror=True, blush=0.0)
    if u < smile:
        walk(pk, t, 6, 0.2)
    w.append(X(pk)); w.append(lambda c: tie(c, pk))
    # Schreibtisch vor beiden
    w.append(lambda c: (rrect(c, 540 - 420, FLOOR - 200, 840, 40, 12), fill_out(c, WOOD2, 8), rrect(c, 540 - 400, FLOOR - 170, 800, 220, 10), fill_out(c, WOOD, 8)))
    if u > smile:
        ui.append(lambda c: [sparkle(c, kx + 40 + 30 * math.cos(t * 5), head_pos(pk)[1] + 40, 26, 0.9)])
    if u > kevin:
        SCR.append(lambda c: wobble_text(c, "KEVIN?!", 540, 750, 140 * pop_in(u, kevin), GREEN, t, sw=14))
    label(u, t, kevin, "DER NEUE BERATER…", "ES IST KEVIN!", GREEN, a_size=86)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.05, 0.0, 0.08), 0.55)],
                cam=dict(z=lerp(0.85, 1.25, eio(prog(u, smile, d))), fx=lerp(540, 680, eio(prog(u, smile, d))), fy=lerp(1050, 900, eio(prog(u, smile, d)))))


def S6(t, u, d):
    """Kevin schiebt einen Papierberg hin."""
    w, ui = [], []
    push = F(6, 0.55)
    w.append(lambda c: office(c, t, 0.2))
    p = bob(x=300, y=FLOOR - 120, s=0.55, look=(1, -0.2), mouth="o", ma=1.0 + 0.4 * (u > push), es=1.0 + 0.4 * (u > push), arm_l=-0.3, arm_r=0.3)
    w.append(X(p)); w.append(lambda c: chain(c, p))
    pk = kev(x=850, y=FLOOR - 120, s=0.6, look=(-1, 0), mouth="grin", ma=1.2, brow=0.5, arm_l=-1.4, arm_r=0.3, mirror=True)
    w.append(X(pk)); w.append(lambda c: tie(c, pk))
    sx = lerp(760, 560, eo(prog(u, push - 0.3, push + 0.3)))
    w.append(lambda c: (rrect(c, 540 - 440, FLOOR - 200, 880, 40, 12), fill_out(c, WOOD2, 8), rrect(c, 540 - 420, FLOOR - 170, 840, 220, 10), fill_out(c, WOOD, 8)))
    n = int(lerp(6, 34, prog(u, 0.1, push)))

    def stack(c):
        for k in range(n):
            yy = FLOOR - 200 - k * 18
            c.save(); c.translate(sx + 6 * math.sin(k * 1.7 + t * 2 * (k > 20)), yy); c.rotate(0.04 * math.sin(k * 2.3))
            rrect(c, -110, -16, 220, 18, 3); fill_out(c, WHITE, 4); c.restore()
    w.append(stack)
    SCR.append(lambda c: say(c, 760, 720, ["Nur noch schnell", "unterschreiben!"], pop_in(u, 0.15), tail=(0.2, 1), size=54, col=rgb("D8FFD8")))
    if u > push:
        SCR.append(lambda c: wobble_text(c, "SCHUBS!", 380, 800, 100 * pop_in(u, push), WHITE, t, sw=12))
    label(u, t, push, "„HERR BÜRGERMEISTER…“", "EIN PAPIERBERG!", WHITE, a_size=76)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.9, 1.0, eio(prog(u, 0, d))), fx=lerp(600, 520, eio(prog(u, push - 0.3, d))), fy=1050))


def S7(t, u, d):
    """Bob stempelt blind alles ab."""
    w, ui = [], []
    w.append(lambda c: office(c, t, 0.2))
    p = bob(x=400, y=FLOOR - 120, s=0.6, look=(0.3, -0.5), mouth="grin", ma=1.0, happy=True, blink=1.0, arm_l=-0.3, arm_r=1.6)
    w.append(X(p)); w.append(lambda c: chain(c, p))
    w.append(lambda c: (rrect(c, 540 - 440, FLOOR - 200, 880, 40, 12), fill_out(c, WOOD2, 8), rrect(c, 540 - 420, FLOOR - 170, 840, 220, 10), fill_out(c, WOOD, 8)))
    rate = 5.0
    ph = (u * rate) % 1
    down = clamp(1 - abs(ph - 0.5) * 4)
    n_done = int(u * rate)
    w.append(lambda c: [ (c.save(), c.translate(800, FLOOR - 200 - k * 18), rrect(c, -110, -16, 220, 18, 3), fill_out(c, WHITE, 4), c.restore()) for k in range(max(2, 30 - n_done))])
    w.append(lambda c: [ (c.save(), c.translate(620, FLOOR - 200 - k * 18), rrect(c, -110, -16, 220, 18, 3), fill_out(c, PAPER, 4), c.restore()) for k in range(min(20, n_done))])
    w.append(lambda c: stamp_tool(c, 620, FLOOR - 220 - min(20, n_done) * 18, down))
    r = random.Random(2)
    marks = [(r.uniform(700, 960), r.uniform(700, 1150), r.uniform(-0.4, 0.4)) for _ in range(30)]
    SCR.append(lambda c: [stamp(c, mx, my, "OK", 1.0, RED, rot, 70) for (mx, my, rot) in marks[:n_done]])
    ui.append(lambda c: [line(c, [(560 + k * 40, FLOOR - 300 - min(20, n_done) * 18), (540 + k * 60, FLOOR - 360 - min(20, n_done) * 18)], 6, OUT, down) for k in range(3)])
    SCR.append(lambda c: say(c, 300, 720, "Lalala~", pop_in(u, 0.3), tail=(0.1, 1), size=56, col=rgb("FFF3B0")))
    label(u, t, F(7, 0.5), "ZACK! ZACK! ZACK!", "OHNE ZU LESEN!", RED, a_size=90)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.9, 1.05, eio(prog(u, 0, d))), fx=560, fy=lerp(1050, 1000, eio(prog(u, 0, d))), rot=0.01 * down))


def S8(t, u, d):
    """Bagger rollen in den Park."""
    w, ui = [], []
    roll = F(8, 0.3)
    w.append(lambda c: park_bg(c, t))
    w.append(lambda c: big_tree(c, 200, t))
    bx1 = lerp(1500, 820, eo(prog(u, 0, d)))
    bx2 = lerp(1900, 1180, eo(prog(u, 0.3, d)))
    w.append(lambda c: bulldozer(c, bx2, FLOOR + 40, 0.55, t, 0.2))
    w.append(lambda c: bulldozer(c, bx1, FLOOR + 160, 0.7, t, 0.5 + 0.3 * math.sin(t * 3)))
    p = bob(x=420, y=FLOOR + 240, s=0.55, look=(1, 0), mouth="o", ma=1.6, es=1.6, brow_up=25, arm_l=-2.6, arm_r=2.6)
    p["y"] -= 40 * math.exp(-max(0, u - roll) * 4) * (u > roll)
    w.append(X(p)); w.append(lambda c: chain(c, p))
    ui.append(lambda c: [puff(c, t, ST[8] + k * 0.25, bx1 + 200, FLOOR + 160, 5, rgb("C9B38A"), 0.8, 120) for k in range(int(u / 0.25) + 1) if u - k * 0.25 < 0.8])
    if u > roll:
        SCR.append(lambda c: wobble_text(c, "RUMMS!", 700, 750, 140 * pop_in(u, roll), DOZER, t, sw=14))
    label(u, t, roll, "AM MITTAG…", "BAGGER IM PARK!", DOZER)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.2, 0.05, 0.0), 0.3)],
                cam=dict(z=lerp(0.8, 0.9, eio(prog(u, 0, d))), fx=lerp(700, 640, eio(prog(u, 0, d))), fy=1150))


def S9(t, u, d):
    """Kevin mit Bauschild: Einkaufszentrum mit Eintritt."""
    w, ui = [], []
    plan = F(9, 0.35); ein = F(9, 0.8)
    w.append(lambda c: park_bg(c, t))
    w.append(lambda c: mall_ghost(c, 540, prog(u, plan - 0.2, plan + 0.4), t))
    w.append(lambda c: mall_sign(c, 640, FLOOR - 330, eback(prog(u, 0.1, 0.5)), t))
    pk = kev(x=300, s=0.6, look=(1, -0.3), mouth="grin", ma=1.3, brow=0.5, arm_l=-2.4, arm_r=1.2, happy=u > ein)
    pk["y"] -= abs(math.sin(t * 6)) * 20 * (u > ein)
    w.append(X(pk)); w.append(lambda c: tie(c, pk))
    if u > ein:
        ui.append(lambda c: coin_burst(c, t, ST[9] + ein, 640, FLOOR - 600, n=14, seed=5, power=0.9))
        SCR.append(lambda c: wobble_text(c, "10 € !", 760, 750, 130 * pop_in(u, ein), RED, t, sw=14))
    SCR.append(lambda c: wobble_text(c, "€ €", 300, 750, 100 * pop_in(u, 0.3), GOLDT, t, sw=12) if u < ein else None)
    label(u, t, ein, "KEVINS PLAN…", "MIT EINTRITT!", GREEN)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.75, 0.9, eio(prog(u, 0, d))), fx=540, fy=lerp(900, 1050, eio(prog(u, 0, d)))))


def S10(t, u, d):
    """Lena liest unter ihrem Lieblingsbaum, der Bagger kommt."""
    w, ui = [], []
    lena_t = F(10, 0.4); sad_ = F(10, 0.75)
    w.append(lambda c: park_bg(c, t))
    w.append(lambda c: big_tree(c, 360, t))
    pl = lena(x=300, y=FLOOR + 60, s=0.5, sit=1.0, look=(0.2, 0.7) if u < lena_t else (1, 0), mouth="smile" if u < lena_t else "frown",
              ma=1.0, arm_l=-1.2, arm_r=1.2, tears=prog(u, sad_, sad_ + 0.6), tt=t, es=1.0 + 0.3 * (u > lena_t))
    w.append(X(pl))
    lx, ly = hand_pos(pl, 1)
    w.append(lambda c: (book(c, pl["x"] - 30, ly + 10, -0.2, BLUE), book(c, pl["x"] + 40, ly + 10, 0.2, rgb("FF8A5A"))))
    bx = lerp(1500, 900, eo(prog(u, 0.2, d)))
    w.append(lambda c: bulldozer(c, bx, FLOOR + 120, 0.75, t, 0.6))
    if u > lena_t:
        SCR.append(lambda c: wobble_text(c, "NEIN…", 300, 750, 110 * pop_in(u, lena_t), TEAR, t, sw=12))
        ui.append(lambda c: (c.save(), c.set_dash([24, 16]), line(c, [(360, FLOOR - 400), (360, FLOOR - 1100)], 8, RED, 0.8), c.set_dash([]), c.restore()))
    label(u, t, sad_, "LENAS LIEBLINGSBAUM…", "SOLL FALLEN!", TEAR, a_size=78)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.02, 0.03, 0.12), 0.25 + 0.35 * prog(u, sad_, d))],
                cam=dict(z=lerp(0.85, 1.05, eio(prog(u, 0, d))), fx=lerp(600, 480, eio(prog(u, 0, d))), fy=lerp(1050, 1150, eio(prog(u, 0, d)))))


def S11(t, u, d):
    """Bob liest den Vertrag mit der Lupe und begreift."""
    w, ui = [], []
    read = F(11, 0.25); idea = F(11, 0.55)
    w.append(lambda c: office(c, t, 0.3))
    p = bob(x=540, y=FLOOR + 40, s=0.7, look=(0, 0.6) if u < idea else (0, 0), mouth="o" if u > idea else "line", ma=1.2, es=1.0 + 0.5 * (u > idea),
            brow=0.4 if u > idea + 0.5 else None, arm_l=-1.3, arm_r=1.3)
    w.append(X(p)); w.append(lambda c: chain(c, p))
    hx, hy = hand_pos(p, -1)

    def contract(c):
        c.save(); c.translate(540, hy + 60)
        rrect(c, -230, -150, 460, 300, 10); fill_out(c, PAPER, 7)
        text_out(c, "PARK ABREISSEN", 0, -80, 40, RED, sw=0)
        for j in range(3):
            line(c, [(-180, -30 + j * 40), (180, -30 + j * 40)], 5, GREY)
        stamp(c, 90, 100, "OK", 1.0, RED, -0.2, 46)
        c.restore()
    w.append(contract)
    mx = lerp(380, 640, (math.sin(t * 2) + 1) / 2) if u > read else 760
    w.append(lambda c: magnifier(c, mx, hy + 40, -0.5) if u > read else None)
    if u > idea:
        SCR.append(lambda c: wobble_text(c, "OH NEIN!", 540, 750, 130 * pop_in(u, idea), RED, t, sw=14))
    label(u, t, idea, "BOB LIEST…", "ERST LESEN!", YEL)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[11] + idea, 0.2)],
                cam=dict(z=lerp(1.0, 1.35, eio(prog(u, 0, d))), fx=540, fy=lerp(1000, 980, eio(prog(u, 0, d)))))


def S12(t, u, d):
    """Treppenhaus hoch, Tür aufs Dach, Megafon schnappen."""
    w, ui = [], []
    grab = F(12, 0.72)
    if u < grab:
        off = u * 900
        w.append(lambda c: stairwell(c, t, off))
        p = bob(x=560, y=1150, s=0.5, rot=-0.15, look=(-0.6, -0.4), mouth="o", ma=1.1, brow=0.5)
        walk(p, t, 20, 0.6)
        w.append(X(p)); w.append(lambda c: chain(c, p))
        ui.append(lambda c: [line(c, [(700 + k * 40, 900 + k * 90), (820 + k * 40, 960 + k * 90)], 8, OUT, 0.5) for k in range(4)])
        SCR.append(lambda c: wobble_text(c, "TAPTAPTAP!", 540, 750, 100 * pop_in(u, 0.2), WHITE, t, sw=12))
    else:
        w.append(lambda c: roof_bg(c, t))
        q = prog(u, grab, grab + 0.4)
        p = bob(x=lerp(-100, 400, eo(q)), y=FLOOR - 200, s=0.6, look=(1, 0), mouth="grin", ma=1.2, brow=0.5, arm_r=2.0, arm_l=-0.3)
        w.append(X(p)); w.append(lambda c: chain(c, p))
        hx, hy = hand_pos(p, 1)
        w.append(lambda c: megaphone(c, lerp(760, hx, eo(q)), lerp(FLOOR - 400, hy, eo(q)), 1.0, -0.3, t))
        SCR.append(lambda c: wobble_text(c, "SCHNAPP!", 700, 750, 120 * pop_in(u, grab), YEL, t, sw=14))
    label(u, t, grab, "SCHNELL!", "DAS MEGAFON!", rgb("FFEB3B"))
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[12] + grab, 0.2)],
                cam=dict(z=1.0 if u < grab else 0.95, fx=540, fy=980 if u < grab else 1050, rot=0.02 * math.sin(t * 8) * (u < grab)))


def S13(t, u, d):
    """Auf dem Dach: das letzte Gesetz durchs Megafon."""
    w, ui = [], []
    shout = F(13, 0.08); allen = F(13, 0.55)
    w.append(lambda c: roof_bg(c, t))
    p = bob(x=380, y=FLOOR - 200, s=0.65, look=(1, -0.1), mouth="o", ma=1.6, es=1.2, brow=0.6, arm_r=2.0, arm_l=-2.6 if u > allen else -0.3)
    w.append(X(p)); w.append(lambda c: chain(c, p))
    hx, hy = hand_pos(p, 1)
    w.append(lambda c: megaphone(c, hx, hy, 1.2, -0.3, t, blast=prog(u, shout, shout + 0.2)))
    SCR.append(lambda c: scroll(c, 640, 1330, 0.85 * pop_in(u, shout), ["LETZTES GESETZ:", "DER PARK", "GEHÖRT ALLEN!"], [RED, OUT, rgb("2F8A4F")]))
    if u > allen:
        SCR.append(lambda c: wobble_text(c, "FÜR IMMER!", 560, 760, 130 * pop_in(u, allen), YEL, t, sw=14))
    label(u, t, allen, "AUF DEM DACH…", "FÜR IMMER!", rgb("8EE08E"))
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.95, 1.1, eio(prog(u, 0, d))), fx=lerp(520, 560, eio(prog(u, 0, d))), fy=1050, rot=0.012 * math.sin(t * 20) * (u > shout)))


def S14(t, u, d):
    """Bagger stoppt vor Lenas Baum, die Stadt pflanzt Setzlinge."""
    w, ui = [], []
    stop = F(14, 0.15); plant = F(14, 0.55)
    w.append(lambda c: park_bg(c, t))
    w.append(lambda c: big_tree(c, 360, t))
    bx = lerp(1100, 700, eo(prog(u, 0, stop))) if u < plant else lerp(700, 1500, ei(prog(u, plant, plant + 1.2)))
    w.append(lambda c: bulldozer(c, bx, FLOOR + 120, 0.75, t, 0.6, rumble=0.0 if stop < u < plant else 1.0))
    xs = [180, 620, 880, 1000]
    for k, sx_ in enumerate(xs):
        w.append(lambda c, sx_=sx_, k=k: sapling(c, sx_, FLOOR + 300 + (k % 2) * 60, eback(prog(u, plant + k * 0.25, plant + k * 0.25 + 0.4)), t))
    pl = lena(x=250, y=FLOOR + 140, s=0.5, look=(1, -0.2), mouth="grin" if u > stop + 0.3 else "o", ma=1.3, happy=u > plant, arm_l=-2.4, arm_r=2.4)
    pl["y"] -= abs(math.sin(t * 8)) * 30 * (u > plant)
    w.append(X(pl))
    p = bob(x=520, y=FLOOR + 380, s=0.5, look=(-0.5, -0.3), mouth="grin", ma=1.2, happy=u > plant, arm_l=-1.2, arm_r=1.5)
    w.append(X(p)); w.append(lambda c: chain(c, p))
    hx, hy = hand_pos(p, 1)
    w.append(lambda c: shovel(c, hx + 10, hy, 0.3 + 0.2 * math.sin(t * 6)))
    w.append(lambda c: crowd_row(c, t, FLOOR + 520, laugh=prog(u, plant, plant + 0.3), seed=4, n=4, x0=700, dx=170) if u > plant else None)
    if stop < u < plant + 0.4:
        SCR.append(lambda c: wobble_text(c, "STOPP!", 760, 750, 140 * pop_in(u, stop), RED, t, sw=14))
    if u > plant:
        ui.append(lambda c: hearts_burst(c, t, ST[14] + plant, 400, FLOOR - 600, 12, seed=7, spread=380))
    label(u, t, plant, "STOPP!", "NEUE BÄUME!", rgb("8EE08E"))
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[14] + stop, 0.2)],
                cam=dict(z=lerp(0.85, 0.75, eio(prog(u, plant - 0.3, d))), fx=lerp(560, 600, eio(prog(u, 0, d))), fy=lerp(1100, 1250, eio(prog(u, plant - 0.3, d)))))


def S15(t, u, d):
    """Mitternacht: Bob legt die Kette aufs Samtkissen."""
    w, ui = [], []
    mid = F(15, 0.1); give = F(15, 0.45)
    w.append(lambda c: (sky(c, NIGHT, rgb("2A2F5B")), stars(c, t, 1.0)))
    w.append(lambda c: clock_tower(c, 860, t, hour=lerp(11.9, 12.0, prog(u, 0, mid)), glow=0.6 + 0.4 * (u > mid)))
    w.append(lambda c: (c.rectangle(-900, FLOOR - 40, W + 1800, H + 900), c.set_source_rgb(*rgb("3A3A55")), c.fill(), line(c, [(-900, FLOOR - 40), (W + 900, FLOOR - 40)], 6)))
    w.append(lambda c: (rrect(c, 420, FLOOR - 340, 160, 300, 10), fill_out(c, rgb("6A6A8A"), 7)))
    w.append(lambda c: cushion(c, 500, FLOOR - 370))
    p = bob(x=260, s=0.55, look=(1, 0.3), mouth="smile", ma=1.0, blink=0.4 if u > give + 0.5 else 1.0, arm_r=1.5 if u < give + 0.4 else 0.3, arm_l=-0.2,
            happy=u > give + 0.5)
    w.append(X(p))
    q = eio(prog(u, give - 0.2, give + 0.4))
    if q < 0.99:
        w.append(lambda c: (c.save(), c.translate(lerp(0, 500 - p["x"], q), lerp(0, FLOOR - 400 - body_y(p, -0.15), q)), chain(c, p, lerp(1.0, 0.8, q)), c.restore()))
    else:
        w.append(lambda c: (c.save(), c.translate(500 - p["x"], FLOOR - 400 - body_y(p, -0.15)), chain(c, p, 0.8), c.restore()))
    if u > mid:
        SCR.append(lambda c: wobble_text(c, "DONG!", 760, 750, 120 * pop_in(u, mid), YEL, t, sw=12) if u < give else None)
    if u > give + 0.5:
        SCR.append(lambda c: wobble_text(c, "Zzz…", 300, 760, 90 * pop_in(u, give + 0.5), WHITE, t, sw=10))
        ui.append(lambda c: [sparkle(c, 500 + 150 * math.cos(t * 3 + k * 2), FLOOR - 420 + 60 * math.sin(t * 3 + k * 2), 22, 0.8) for k in range(3)])
    label(u, t, give, "MITTERNACHT…", "MÜDE, ABER GLÜCKLICH.", rgb("BFD7FF"), b_size=76)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.02, 0.02, 0.1), 0.5)],
                cam=dict(z=lerp(0.85, 1.0, eio(prog(u, 0, d))), fx=lerp(560, 440, eio(prog(u, 0, d))), fy=lerp(1000, 1100, eio(prog(u, 0, d)))))


def S16(t, u, d):
    """Twist: überall Kevin-Plakate."""
    w, ui = [], []
    pl = F(16, 0.5); kv = F(16, 0.75)
    w.append(lambda c: wall_bg(c, t))
    spots = [(180, 700, -0.08), (540, 600, 0.05), (900, 720, -0.04), (330, 1080, 0.07), (760, 1060, -0.06), (180, 380, 0.04), (900, 380, -0.05)]
    for k, (sx_, sy_, r_) in enumerate(spots):
        w.append(lambda c, sx_=sx_, sy_=sy_, r_=r_, k=k: poster(c, sx_, sy_, 0.75, eback(prog(u, 0.3 + k * 0.35, 0.6 + k * 0.35)), r_))
    p = bob(x=300, y=FLOOR + 160, s=0.55, look=(1, -0.6), mouth="o", ma=1.5, es=1.5, brow_up=25, arm_l=-2.4, arm_r=2.4)
    w.append(X(p))
    if u > kv - 0.3:
        pk = kev(x=lerp(1400, 820, eo(prog(u, kv - 0.3, kv + 0.2))), y=FLOOR + 180, s=0.6, look=(-1, 0), mouth="grin", ma=1.3, brow=0.6,
                 arm_l=-2.3, arm_r=0.3, mirror=True, blink=0.1 if 0.4 < (u - kv) % 1.5 < 0.6 else 1.0)
        w.append(X(pk)); w.append(lambda c: tie(c, pk))
        SCR.append(lambda c: wobble_text(c, "HEHE…", 820, 840, 110 * pop_in(u, kv + 0.2), GREEN, t, sw=12))
    if u > pl:
        SCR.append(lambda c: wobble_text(c, "OH NEIN!", 300, 960, 100 * pop_in(u, pl), WHITE, t, sw=12) if u < kv else None)
    label(u, t, kv, "AM NÄCHSTEN MORGEN…", "KEVIN FÜR BÜRGERMEISTER?!", GREEN, a_size=80, b_size=70)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.85, 1.0, eio(prog(u, kv - 0.4, d))), fx=lerp(540, 600, eio(prog(u, kv - 0.4, d))), fy=lerp(950, 1150, eio(prog(u, kv - 0.4, d)))))


def S17(t, u, d):
    w, ui = [], []
    schreib = F(17, 0.55)
    folge = F(17, 0.82)
    w.append(lambda c: plaza_bg(c, t, dark=0.3))
    w.append(lambda c: rathaus(c, t, night=0.3))
    kq = prog(u, 0, 0.3)

    def endcard(c):
        c.set_source_rgba(0.04, 0.04, 0.12, 0.72 * kq); c.paint()
        s1 = max(0.001, eback(prog(u, 0.05, 0.35)))
        text_out(c, "Was wäre DEIN", 540, 420, 84 * s1, WHITE)
        text_out(c, "erstes Gesetz als", 540, 540, 76 * s1, GOLDT, sw=14)
        text_out(c, "Bürgermeister?", 540, 660, 96 * s1, YEL, sw=16)
        s2 = max(0.001, eback(prog(u, 0.4, 0.7)))
        pb = bob(x=540, y=1200, s=0.4 * s2, look=(0, -0.3), mouth="grin", ma=1.2, happy=True, arm_l=-2.2, arm_r=2.2)
        pb["y"] -= abs(math.sin(t * 6)) * 30
        draw_bob(c, pb); chain(c, pb, s2)
        text_out(c, "Schreib's in die Kommentare!", 540, 1310, 56 * max(0.001, eback(prog(u, schreib, schreib + 0.3))), YEL)
        s4 = max(0.001, eback(prog(u, folge, folge + 0.3)))
        pul = 1 + 0.06 * math.sin(max(0, u - folge - 0.3) * 8)
        c.save(); c.translate(540, 1450); c.scale(s4 * pul, s4 * pul)
        rrect(c, -330, -75, 660, 150, 75); fill_out(c, RED, 8)
        c.restore()
        text_out(c, "+ Folge Bob", 540, 1475, 72 * s4 * pul, WHITE, sw=10)
    return dict(world=w, ui=ui, cam=dict(z=0.7, fx=540, fy=900), post=[endcard])


FNS = [S0, S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16, S17]
IMPACTS += [(FA(0, 0.6), 0.4), (FA(1, 0.65), 0.4), (FA(3, 0.25), 0.4), (FA(5, 0.82), 0.3), (FA(8, 0.3), 0.9),
            (FA(11, 0.55), 0.4), (FA(13, 0.08), 0.6), (FA(14, 0.15), 0.7), (FA(15, 0.1), 0.3), (FA(16, 0.75), 0.3)]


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
        os.makedirs("stills39", exist_ok=True)
        for ts in sys.argv[2:]:
            render_png(float(ts), f"stills39/f_{float(ts):05.2f}.png")
    elif sys.argv[1] == "st":
        print(ST, DUR)
    else:
        render_range(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
