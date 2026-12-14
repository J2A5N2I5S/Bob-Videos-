#!/usr/bin/env python3
"""Was wäre, wenn Bob eines Morgens aufwacht und alle Erwachsenen sind Kinder? (>60 s)

Neu: Spielplatz mit Wippe + Erwachsenen mit Schnuller, Papa auf dem Küchentisch mit Breischüssel
(Brei-Kleckse, Klecks im Gesicht), Hüpfen auf dem Sofa + wegfliegende Zahnbürste, Busfahrer-Cockpit
mit Lenkrad, Lätzchen und Hupe, Frontscheibe mit Zebrastreifen + Entenfamilie, Notbremse,
Klassenzimmer mit tanzender Lehrerin auf dem Pult + Papierfliegern, Süßigkeiten-Supermarkt mit Lollis
und leerer Kasse, weinende Nachtstadt, Krawatte + Nudeltopf + Gutenachtgeschichte,
brennende Bäckerei (Außenansicht), Feuerwehrleute im Sandkasten, Hydrant + Wasserstrahl,
Pfannkuchen-Morgen – Twist: grauer Schnurrbart im Spiegel."""
import sys, os, math, random, subprocess
import cairo
import bob as B
from bob import (W, H, FPS, FLOOR, rgb, clamp, lerp, prog, eo, ei, eio, eback, bob, walk, draw_bob,
                 sparkle, heart, text_out, rrect, fill_out, line, background, head_pos, hearts_burst,
                 star, OUT, WHITE, YEL, GOLD, GREEN, GREY, RED, BLUE, PINK, TEAR, SKIN, FONT)
from bob3 import sweat
from bob4 import clouds, flame
from bob6 import pan, pancake
from bob8 import goods_shelf
from bob12 import vignette, table
from bob13 import flash
from bob14 import say, pop_in, wobble_text
from bob23 import sofa, living_room
from bob24 import fire_truck
from bob25 import lerp_c
from bob29 import story_book
from bob30 import CROWD
from bob31 import mustache, ampel
from bob32 import kitchen_bg
from bob33 import body_y
from bob34 import zzz
from bob35 import sky, puff, X, hand_pos, lena, think_cloud, HOUSES
from bob37 import kevin, mia, stand_mirror, bathroom
from bob38 import dad
from bob39 import tie
from bob41 import speed_lines
from bob42 import dark_town
from bob43 import classroom, school_desk, teacher
from bob44 import confetti, town_bg, glow

try:
    from vo45_segments import SEGS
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


SKY1 = rgb("5BB8F5"); SKY2 = rgb("CFEFFF")
BREI = rgb("F3E2B3"); PACI = rgb("FF7AA8"); BIB = rgb("BDE8FF")
GROWN = [rgb("8E7CC3"), rgb("4F8A8B"), rgb("C0392B"), rgb("D35400"), rgb("2E86C1"), rgb("7D6608")]
WATER = rgb("7FD3FF")
GREYHAIR = rgb("C9CCD3")


# ------------------------------------------------------------------ Zubehör
def pacifier(c, p, a=1.0):
    if a <= 0.01:
        return
    hx, hy = head_pos(p); s = p["s"]
    d = -1 if p.get("mirror") else 1
    x = hx + d * 10 * s; y = hy + 95 * s
    c.save(); c.translate(x, y); c.scale(s / 0.55, s / 0.55)
    c.new_path(); c.save(); c.scale(1.0, 0.6); c.arc(0, 0, 46, 0, 2 * math.pi); c.restore(); fill_out(c, PACI, 6)
    c.new_path(); c.arc(0, 18, 22, 0.2, math.pi - 0.2); c.set_source_rgb(*OUT); c.set_line_width(7); c.stroke()
    c.new_path(); c.arc(0, -4, 12, 0, 2 * math.pi); fill_out(c, WHITE, 4)
    c.restore()


def bib(c, p, col=BIB):
    s = p["s"]; x = p["x"]; y0 = body_y(p, -1.0) + 4 * s
    c.new_path(); c.move_to(x - 70 * s, y0); c.curve_to(x - 90 * s, y0 + 120 * s, x + 90 * s, y0 + 120 * s, x + 70 * s, y0); c.close_path(); fill_out(c, col, 5)
    c.new_path(); c.arc(x, y0 + 50 * s, 14 * s, 0, 2 * math.pi); c.set_source_rgb(*RED); c.fill()


def grown(kind="a", **kw):
    """großer Erwachsener (als Kind)."""
    d = dict(s=0.6, body=GROWN[0]); d.update(kw)
    return bob(**d)


def draw_grown(c, p, paci=True, b=True, stache=False):
    draw_bob(c, p)
    if b:
        bib(c, p)
    if stache:
        mustache(c, p)
    if paci:
        pacifier(c, p)


def helmet(c, p):
    hx, hy = head_pos(p); s = p["s"]
    c.save(); c.translate(hx, hy - 110 * s); c.scale(s / 0.55, s / 0.55)
    c.new_path(); c.save(); c.scale(170, 110); c.arc(0, 0, 1, math.pi, 2 * math.pi); c.restore(); c.close_path(); fill_out(c, RED, 7)
    rrect(c, -200, -12, 400, 34, 14); fill_out(c, RED, 7)
    rrect(c, -30, -100, 60, 70, 10); fill_out(c, YEL, 5)
    c.restore()


def grey_stache(c, p, k=1.0):
    if k <= 0.01:
        return
    hx, hy = head_pos(p); s = p["s"]
    for sg in (-1, 1):
        c.save(); c.translate(hx + sg * 55 * s, hy + 60 * s); c.rotate(sg * 0.25); c.scale(k, 0.5 * k)
        c.new_path(); c.arc(0, 0, 62 * s, 0, 2 * math.pi); c.restore()
        c.set_source_rgb(*GREYHAIR); c.fill_preserve(); c.set_source_rgb(*OUT); c.set_line_width(5); c.stroke()


def lolly(c, x, y, s, col, rot=0.0):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    line(c, [(0, 0), (0, 160)], 12, WHITE)
    c.new_path(); c.arc(0, -40, 60, 0, 2 * math.pi); fill_out(c, col, 6)
    c.new_path()
    for k in range(40):
        an = k * 0.35; r = 4 + k * 1.3
        (c.move_to if k == 0 else c.line_to)(r * math.cos(an), -40 + r * math.sin(an))
    c.set_source_rgba(1, 1, 1, 0.8); c.set_line_width(8); c.stroke()
    c.restore()


def candy(c, x, y, s, col, rot=0.0):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    for sg in (-1, 1):
        c.new_path(); c.move_to(sg * 40, 0); c.line_to(sg * 80, -30); c.line_to(sg * 80, 30); c.close_path(); fill_out(c, col, 5)
    c.new_path(); c.save(); c.scale(1.0, 0.7); c.arc(0, 0, 46, 0, 2 * math.pi); c.restore(); fill_out(c, col, 6)
    c.restore()


def brei_blob(c, x, y, r, a=1.0):
    c.new_path()
    for k in range(13):
        an = k / 12 * 2 * math.pi; rr = r * (1 + 0.18 * math.sin(k * 2.7))
        (c.move_to if k == 0 else c.line_to)(x + rr * math.cos(an), y + rr * math.sin(an))
    c.close_path(); c.set_source_rgba(*BREI, a); c.fill_preserve(); c.set_source_rgba(*OUT, a); c.set_line_width(5); c.stroke()


def seesaw(c, x, t, ang):
    c.new_path(); c.move_to(x - 60, FLOOR - 40); c.line_to(x, FLOOR - 160); c.line_to(x + 60, FLOOR - 40); c.close_path(); fill_out(c, GREY, 7)
    c.save(); c.translate(x, FLOOR - 160); c.rotate(ang)
    rrect(c, -380, -20, 760, 40, 14); fill_out(c, rgb("FF9F43"), 7)
    for sx in (-330, 330):
        line(c, [(sx, -20), (sx, -90)], 10); line(c, [(sx - 30, -90), (sx + 30, -90)], 10)
    c.restore()


def playground(c, t):
    town_bg(c, t)
    # Rutsche
    x0 = 860
    line(c, [(x0, FLOOR - 40), (x0, FLOOR - 520)], 14, GREY); line(c, [(x0 + 120, FLOOR - 40), (x0 + 120, FLOOR - 520)], 14, GREY)
    for k in range(5):
        line(c, [(x0, FLOOR - 120 - k * 90), (x0 + 120, FLOOR - 120 - k * 90)], 10, GREY)
    c.new_path(); c.move_to(x0 - 10, FLOOR - 520); c.curve_to(x0 - 200, FLOOR - 400, x0 - 300, FLOOR - 80, x0 - 420, FLOOR - 50)
    c.set_source_rgb(*OUT); c.set_line_width(48); c.stroke_preserve(); c.set_source_rgb(*YEL); c.set_line_width(34); c.stroke()


def wheel(c, x, y, r, ang):
    c.save(); c.translate(x, y); c.rotate(ang)
    c.new_path(); c.arc(0, 0, r, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.set_line_width(36); c.stroke()
    c.new_path(); c.arc(0, 0, r, 0, 2 * math.pi); c.set_source_rgb(*rgb("44485A")); c.set_line_width(24); c.stroke()
    for k in range(3):
        an = k * 2 * math.pi / 3 + math.pi / 2
        line(c, [(0, 0), (r * math.cos(an), r * math.sin(an))], 16, rgb("44485A"))
    c.new_path(); c.arc(0, 0, r * 0.28, 0, 2 * math.pi); fill_out(c, rgb("2A2D3A"), 6)
    c.restore()


def cockpit(c, t, off, brake=0.0, ducks=0.0, duck_x=540):
    """Busfahrer-Blick: Frontscheibe mit Straße, Armaturenbrett."""
    c.rectangle(-900, -900, W + 1800, H + 1800); c.set_source_rgb(*rgb("C9D3E0")); c.fill()
    # Frontscheibe
    c.save(); rrect(c, 40, 260, 1000, 760, 40); c.clip()
    sky(c, SKY1, SKY2)
    hor = 700
    c.rectangle(-900, hor, W + 1800, 900); c.set_source_rgb(*rgb("7CC46B")); c.fill()
    c.new_path(); c.move_to(480, hor); c.line_to(600, hor); c.line_to(1200, 1100); c.line_to(-120, 1100); c.close_path(); c.set_source_rgb(*rgb("5C6378")); c.fill()
    # Mittelstreifen fließen
    for k in range(6):
        q = ((k / 6) + off * 0.004) % 1
        y = hor + (1100 - hor) * q ** 2; hh = 8 + 70 * q ** 2; ww = 4 + 20 * q
        c.rectangle(540 - ww / 2, y, ww, hh); c.set_source_rgb(*WHITE); c.fill()
    # Häuser seitlich
    for sg in (-1, 1):
        for k in range(4):
            q = ((k / 4) + off * 0.003) % 1
            sc = 0.2 + 1.2 * q ** 2
            hx = 540 + sg * (120 + 700 * q ** 2); hy = hor + 20 + 300 * q ** 2
            rrect(c, hx - 90 * sc, hy - 260 * sc, 180 * sc, 260 * sc, 0); fill_out(c, HOUSES[(k + (sg > 0) * 2) % 6], max(2, 6 * sc))
    # Zebrastreifen + Ampel
    if ducks > 0:
        zy = lerp(hor + 30, 940, ducks)
        zs = lerp(0.3, 1.0, ducks)
        for k in range(-4, 5):
            c.rectangle(540 + k * 90 * zs - 30 * zs, zy, 60 * zs, 40 * zs); c.set_source_rgb(*WHITE); c.fill()
        ampel(c, 540 + 420 * zs, zy - 20, 0.7 * zs, on=1)
        from bob32 import duck
        for k in range(4):
            dx = duck_x - 140 * k * zs
            duck(c, dx, zy - 10 * zs - 8 * abs(math.sin(t * 8 + k)) * zs, (0.9 if k == 0 else 0.55) * zs, flip=False, t=t + k)
    c.restore()
    rrect(c, 40, 260, 1000, 760, 40); c.set_source_rgb(*OUT); c.set_line_width(14); c.stroke()
    # Armaturenbrett
    c.rectangle(-900, 1000, W + 1800, H + 900); c.set_source_rgb(*rgb("3A3F52")); c.fill()
    line(c, [(-900, 1000), (W + 900, 1000)], 8)
    for k, x in enumerate((180, 330)):
        c.new_path(); c.arc(x, 1100, 60, 0, 2 * math.pi); fill_out(c, rgb("1C1F2B"), 6)
        an = math.pi * 0.8 + (1.2 + 0.2 * math.sin(t * 9)) * (1 - brake) if k == 0 else math.pi * 1.2
        line(c, [(x, 1100), (x + 45 * math.cos(an), 1100 + 45 * math.sin(an))], 6, RED)
    # Notbremse-Hebel
    rrect(c, 880, 1040, 120, 60, 14); fill_out(c, rgb("1C1F2B"), 6)


def brake_lever(c, k):
    c.save(); c.translate(940, 1070); c.rotate(-0.6 + 1.3 * k)
    line(c, [(0, 0), (0, -200)], 26, GREY)
    c.new_path(); c.arc(0, -220, 44, 0, 2 * math.pi); fill_out(c, RED, 7)
    c.restore()
    text_out(c, "NOTBREMSE", 940, 1160, 34, YEL, sw=1)


def market_bg(c, t):
    c.rectangle(-900, -900, W + 1800, FLOOR + 900); c.set_source_rgb(*rgb("FDF2E4")); c.fill()
    for i in range(-8, 18):
        c.rectangle(i * 140, -900, 70, FLOOR + 900); c.set_source_rgba(1, 0.85, 0.9, 0.35); c.fill()
    # Neonschild
    rrect(c, 190, 220, 700, 140, 30); fill_out(c, rgb("2A2D3A"), 8)
    text_out(c, "SÜSSIGKEITEN", 540, 312, 70, PINK if math.sin(t * 6) > -0.6 else rgb("7A3B55"), sw=1)
    # Regale mit Lollis
    for sx in (60, 1020):
        rrect(c, sx - 160, 420, 320, FLOOR - 420, 10); fill_out(c, rgb("C98A5A"), 8)
        for k in range(4):
            yy = 560 + k * 230
            line(c, [(sx - 160, yy + 60), (sx + 160, yy + 60)], 10, rgb("8B5A3C"))
            for j in range(3):
                cols = [PINK, YEL, rgb("7BE495"), rgb("8FE3FF")]
                candy(c, sx - 100 + j * 100, yy + 20, 0.6, cols[(j + k) % 4], 0.2 * (j - 1))
    c.rectangle(-900, FLOOR, W + 1800, H + 900); c.set_source_rgb(*rgb("E8D9C5")); c.fill()
    for x in range(-900, W + 900, 120):
        line(c, [(x, FLOOR), (x - 60, H + 300)], 4, rgb("D2C2AA"), 0.8)
    line(c, [(-900, FLOOR), (W + 900, FLOOR)], 6)


def checkout(c, x, t):
    rrect(c, x - 200, FLOOR - 300, 400, 300, 10); fill_out(c, rgb("8FA3BF"), 8)
    rrect(c, x - 110, FLOOR - 440, 220, 140, 14); fill_out(c, rgb("4A4A5A"), 7)
    rrect(c, x - 90, FLOOR - 420, 180, 60, 8); fill_out(c, rgb("101820"), 5)
    text_out(c, "0,00 €", x, FLOOR - 375, 40, rgb("7BE495"), sw=1)
    rrect(c, x - 130, FLOOR - 600, 260, 80, 12); fill_out(c, WHITE, 6)
    text_out(c, "KASSE LEER", x, FLOOR - 545, 38, RED, sw=1)


def pot(c, x, y, t, steam=1.0, noodles=1.0):
    rrect(c, x - 150, y - 170, 300, 170, 30); fill_out(c, rgb("B0B8C8"), 8)
    line(c, [(x - 190, y - 140), (x - 150, y - 140)], 14); line(c, [(x + 150, y - 140), (x + 190, y - 140)], 14)
    if noodles > 0:
        for k in range(7):
            c.new_path(); c.move_to(x - 120 + k * 40, y - 160)
            c.curve_to(x - 100 + k * 40, y - 220 - 20 * math.sin(t * 6 + k), x - 80 + k * 40, y - 140, x - 60 + k * 40, y - 200)
            c.set_source_rgb(*rgb("F7D774")); c.set_line_width(12); c.stroke()
    for k in range(3):
        ph = (t * 0.7 + k / 3) % 1
        c.new_path(); c.arc(x - 60 + k * 60 + 20 * math.sin(t * 2 + k), y - 230 - ph * 260, 30 + 30 * ph, 0, 2 * math.pi)
        c.set_source_rgba(1, 1, 1, 0.6 * (1 - ph) * steam); c.fill()


def stove(c, x, t):
    rrect(c, x - 220, FLOOR - 380, 440, 380, 10); fill_out(c, WHITE, 8)
    rrect(c, x - 180, FLOOR - 300, 360, 220, 14); fill_out(c, rgb("2A2D3A"), 6)
    for k in range(3):
        c.new_path(); c.arc(x - 120 + k * 120, FLOOR - 400, 18, 0, 2 * math.pi); fill_out(c, rgb("FF6B35") if k == 1 else GREY, 4)


def bakery_front(c, t, fire=1.0, smoke=0.0, wet=0.0):
    sky(c, lerp_c(SKY1, rgb("FFB07A"), fire * 0.6), SKY2)
    clouds(c, t * 20, 2.0, 3, -200)
    for k in (-1, 4):
        hx = k * 260 + 60
        rrect(c, hx - 120, FLOOR - 600, 240, 560, 0); fill_out(c, HOUSES[k % 6], 7)
    bx = 540
    rrect(c, bx - 330, FLOOR - 820, 660, 780, 0); fill_out(c, rgb("F2D6A2"), 8)
    c.new_path(); c.move_to(bx - 380, FLOOR - 820); c.line_to(bx, FLOOR - 1050); c.line_to(bx + 380, FLOOR - 820); c.close_path(); fill_out(c, rgb("B5655A"), 8)
    # Markise
    c.new_path(); c.move_to(bx - 340, FLOOR - 560)
    for k in range(7):
        xx = bx - 340 + k * 97
        c.curve_to(xx + 10, FLOOR - 500, xx + 87, FLOOR - 500, xx + 97, FLOOR - 560)
    c.line_to(bx + 340, FLOOR - 640); c.line_to(bx - 340, FLOOR - 640); c.close_path(); fill_out(c, rgb("E74C3C"), 7)
    rrect(c, bx - 250, FLOOR - 790, 500, 110, 16); fill_out(c, rgb("8B5A3C"), 7)
    text_out(c, "BÄCKEREI", bx, FLOOR - 712, 76, YEL, sw=1)
    # Brezel-Schild
    c.new_path(); c.arc(bx + 400, FLOOR - 700, 55, 0, 2 * math.pi); c.set_source_rgb(*rgb("C98A3A")); c.set_line_width(22); c.stroke()
    # Fenster mit Glut
    for wx in (bx - 200, bx + 90):
        rrect(c, wx - 90, FLOOR - 460, 200, 220, 10)
        fill_out(c, lerp_c(rgb("FFF6D6"), rgb("FF8A3D"), fire), 7)
    rrect(c, bx - 60, FLOOR - 330, 120, 290, 10); fill_out(c, rgb("8B5A3C"), 7)
    if fire > 0.01:
        for k, (fx, fy) in enumerate(((bx - 100, FLOOR - 460), (bx + 190, FLOOR - 460), (bx - 200, FLOOR - 820), (bx + 120, FLOOR - 900), (bx + 280, FLOOR - 820))):
            glow(c, fx, fy - 80, 260 * fire, (1, 0.5, 0.1), fire)
            c.save(); c.translate(fx, fy); c.scale(2.6 * fire, -2.6 * fire)
            flame(c, 0, 0, 90, t, k * 7)
            c.translate(40, 0); flame(c, 0, 0, 60, t, k * 3 + 1)
            c.restore()
    if smoke > 0.01:
        for k in range(8):
            ph = (t * 0.25 + k / 8) % 1
            c.new_path(); c.arc(bx - 200 + (k * 97) % 450 + 60 * math.sin(t + k), FLOOR - 900 - ph * 900, 80 + 120 * ph, 0, 2 * math.pi)
            c.set_source_rgba(0.35, 0.35, 0.4, 0.45 * (1 - ph) * smoke); c.fill()
    c.rectangle(-900, FLOOR - 40, W + 1800, H + 900); c.set_source_rgb(*rgb("A9A9B5")); c.fill()
    line(c, [(-900, FLOOR - 40), (W + 900, FLOOR - 40)], 6)
    if wet > 0:
        for k in range(6):
            c.new_path(); c.save(); c.translate(120 + k * 170, FLOOR + 40 + 30 * (k % 2)); c.scale(1, 0.25); c.arc(0, 0, 90, 0, 2 * math.pi); c.restore()
            c.set_source_rgba(*WATER, 0.6 * wet); c.fill()


def sandbox(c, x, y, t):
    rrect(c, x - 300, y - 90, 600, 120, 16); fill_out(c, rgb("F2D38A"), 8)
    rrect(c, x - 320, y - 100, 640, 34, 10); fill_out(c, rgb("B07A4A"), 6)
    # Sandburg + Eimer
    c.new_path(); c.move_to(x + 120, y - 90); c.line_to(x + 140, y - 190); c.line_to(x + 220, y - 190); c.line_to(x + 240, y - 90); c.close_path(); fill_out(c, rgb("E8C273"), 6)
    for k in range(3):
        rrect(c, x + 135 + k * 32, y - 215, 22, 26, 4); fill_out(c, rgb("E8C273"), 4)
    c.new_path(); c.move_to(x - 220, y - 200); c.line_to(x - 140, y - 200); c.line_to(x - 155, y - 100); c.line_to(x - 205, y - 100); c.close_path(); fill_out(c, BLUE, 6)


def hydrant(c, x, y, k=0.0):
    rrect(c, x - 45, y - 200, 90, 200, 20); fill_out(c, RED, 7)
    c.new_path(); c.arc(x, y - 200, 50, math.pi, 2 * math.pi); fill_out(c, RED, 7)
    c.save(); c.translate(x + 60, y - 130); c.rotate(k * 6)
    c.new_path(); c.arc(0, 0, 30, 0, 2 * math.pi); fill_out(c, YEL, 6); line(c, [(-30, 0), (30, 0)], 6)
    c.restore()


def water_jet(c, x0, y0, x1, y1, t, k=1.0):
    if k <= 0.01:
        return
    mx = (x0 + x1) / 2; my = min(y0, y1) - 200
    for w, a in ((40, 0.5), (22, 0.9)):
        c.new_path(); c.move_to(x0, y0); c.curve_to(mx, my, mx, my, lerp(x0, x1, k), lerp(y0, y1, k))
        c.set_source_rgba(*WATER, a); c.set_line_width(w); c.stroke()
    r = random.Random(3)
    for j in range(14):
        q = (t * 2 + j / 14) % 1
        c.new_path(); c.arc(x1 + r.uniform(-120, 120) * q, y1 + r.uniform(-80, 120) * q, 10 * (1 - q) + 4, 0, 2 * math.pi)
        c.set_source_rgba(*WATER, (1 - q) * k); c.fill()


def fire_hose(c, pts):
    line(c, pts, 34, OUT); line(c, pts, 22, rgb("E0B040"))


def tear_stream(c, p, t, k=1.0):
    hx, hy = head_pos(p); s = p["s"]
    for sg in (-1, 1):
        for j in range(3):
            ph = (t * 2 + j / 3) % 1
            c.new_path(); c.arc(hx + sg * (60 + 120 * ph) * s, hy + (-10 + 200 * ph * ph) * s, 16 * s / 0.5, 0, 2 * math.pi)
            c.set_source_rgba(*TEAR, k * (1 - ph)); c.fill()


# ------------------------------------------------------------------ captions
CAPTIONS_RAW = [
    "Was wäre, wenn *alle* *Erwachsenen* plötzlich *Kinder* sind?",
    "*Papa* mit *Schnuller* auf dem Tisch – und wirft mit *Brei!*",
    "*Keine* *Regeln,* kein *Zähneputzen* – nur *Spaß!*",
    "Der *Busfahrer* mit *Lätzchen* hupt wie *verrückt!*",
    "*Kreuzung!* Bob *hechtet* nach vorn – *Notbremse!*",
    "Die *Lehrerin* tanzt auf dem *Pult:* „Pause für *immer!“*",
    "*Süßigkeiten* für alle – und *keiner* *bezahlt!*",
    "Es wird *dunkel…* die *ganze* *Stadt* *weint.*",
    "Bob merkt: Jetzt muss *er* der *Erwachsene* sein.",
    "*Krawatte* um, *Nudeln* kochen, *Geschichte* vorlesen.",
    "Die *Bäckerei* *brennt!* Die *Feuerwehr* spielt im *Sand!*",
    "Bob packt den *Schlauch* – *Wasser* *marsch!*",
    "Feuer *aus!* Alle *jubeln* Bob zu!",
    "Bob *schläft* ein – *Papa* *kuschelt* sich an ihn.",
    "Am Morgen ist alles wieder *normal…*",
    "Doch im *Spiegel…* ein *grauer* *Schnurrbart!*",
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


def childish(p, t, k=1.0, ph=0.0):
    """hüpfend, zappelnd, Arme wild."""
    p.update(mouth="grin", ma=1.4, happy=True, arm_l=-1.4 - 0.9 * math.sin(t * 9 + ph), arm_r=1.4 + 0.9 * math.sin(t * 9 + ph + 1))
    p["y"] -= abs(math.sin(t * 7 + ph)) * 40 * k
    return p


def crying(p, t):
    p.update(mouth="cry", ma=1.4, brow=0.8, arm_l=-1.0 + 0.2 * math.sin(t * 10), arm_r=1.0 - 0.2 * math.sin(t * 10), tears=1.0, tt=t)
    p["rot"] = p.get("rot", 0.0) + 0.05 * math.sin(t * 12)
    return p


# ------------------------------------------------------------------ scenes
def S0(t, u, d):
    """Hook: Spielplatz – Erwachsene mit Schnuller wippen und rutschen, Bob staunt."""
    w, ui = [], []
    rev = F(0, 0.45)
    w.append(lambda c: playground(c, t))
    ang = 0.28 * math.sin(t * 3.2)
    w.append(lambda c: seesaw(c, 330, t, ang))
    for k, sx in enumerate((-330, 330)):
        x = 330 + sx * math.cos(ang); y = FLOOR - 180 + sx * math.sin(ang)
        p = grown(x=x, y=y + 10, s=0.42, body=GROWN[k], look=(0, -0.3), sit=1.0)
        childish(p, t, 0.0, k)
        w.append(lambda c, p=p: draw_grown(c, p, stache=(k == 0)))
    # Rutscher
    q = (t * 0.45) % 1
    sx = lerp(850, 430, q); sy = lerp(FLOOR - 560, FLOOR - 90, q ** 1.3)
    ps = grown(x=sx, y=sy, s=0.4, body=GROWN[2], look=(-1, 0), rot=-0.3, sit=1.0)
    childish(ps, t, 0.0)
    w.append(lambda c: draw_grown(c, ps, b=False))
    pb = bob(x=560, y=FLOOR + 260, s=0.52, look=(0.2 * math.sin(t * 2), -0.4), mouth="o", ma=1.3, es=1.0 + 0.5 * (u > rev), brow_up=40 * (u > rev),
             arm_l=-0.3 - 2.0 * (u > rev), arm_r=0.3 + 2.0 * (u > rev))
    w.append(X(pb))
    if u > rev:
        SCR.append(lambda c: wobble_text(c, "HÄÄÄ?!", 540, 780, 150 * pop_in(u, rev), YEL, t, sw=18))
    ui.append(lambda c: [text_out(c, "JUHUU!", 200 + 600 * k, 980 + 40 * math.sin(t * 4 + k), 60, WHITE, 0.9, sw=8) for k in range(2)])
    label(u, t, rev, "WAS WÄRE, WENN…", "ALLE ERWACHSENEN KINDER SIND!", rgb("FFB3D1"), b_size=80)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[0] + rev, 0.2)],
                cam=dict(z=lerp(1.1, 0.88, eio(prog(u, 0, d))), fx=540, fy=lerp(1300, 1150, eio(prog(u, 0, d)))))


def S1(t, u, d):
    """Küche: Papa mit Schnuller sitzt auf dem Tisch und wirft Brei."""
    w, ui = [], []
    throw = F(1, 0.55); hit = throw + 0.45
    w.append(lambda c: kitchen_bg(c, t))
    w.append(lambda c: table(c, 640, 620, FLOOR - 330))
    pd = dad(x=640, y=FLOOR - 300, s=0.5, sit=1.0, look=(-1, 0), mirror=True)
    childish(pd, t, 0.4)
    pd["arm_r"] = 0.6 + (2.4 if throw - 0.4 < u < throw else 0.4 * math.sin(t * 8))
    w.append(lambda c: draw_grown(c, pd))
    hx, hy = hand_pos(pd, 1)
    w.append(lambda c: (c.new_path(), c.move_to(hx - 80, hy), c.curve_to(hx - 70, hy + 70, hx + 70, hy + 70, hx + 80, hy), c.close_path(), fill_out(c, WHITE, 6), brei_blob(c, hx, hy - 5, 50)))
    pb = bob(x=230, y=FLOOR + 40, s=0.5, look=(1, -0.2), mouth="o", ma=1.2, es=1.3, brow_up=30, arm_l=-0.3, arm_r=0.6)
    w.append(X(pb))
    bx, by = head_pos(pb)
    for j in range(3):
        t0 = throw + j * 0.35
        if t0 < u < t0 + 0.6 and not (j == 2):
            q = (u - t0) / 0.6
            ui.append(lambda c, q=q, j=j: brei_blob(c, lerp(hx, 100 + j * 300, q), lerp(hy, 600, q) - 300 * math.sin(q * math.pi), 34))
    if u > hit:
        ui.append(lambda c: brei_blob(c, bx + 20, by + 10, 70))
        SCR.append(lambda c: wobble_text(c, "PLATSCH!", 540, 760, 150 * pop_in(u, hit), BREI, t, sw=18))
    elif u > throw:
        q = (u - throw) / 0.45
        ui.append(lambda c: brei_blob(c, lerp(hx, bx, q), lerp(hy, by, q) - 260 * math.sin(q * math.pi), 45))
    if u < throw:
        SCR.append(lambda c: wobble_text(c, "BABABA!", 760, 760, 110 * pop_in(u, 0.3), PINK, t, sw=14))
    label(u, t, throw, "PAPA MIT SCHNULLER…", "UND ER WIRFT MIT BREI!", BREI)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[1] + hit, 0.12, (1, 0.95, 0.8))],
                cam=dict(z=lerp(0.92, 1.0, eio(prog(u, 0, d))), fx=480, fy=1150, rot=0.02 * math.sin(t * 30) * (hit < u < hit + 0.4)))


def S2(t, u, d):
    """Bob findet's mega: hüpft aufs Sofa, Zahnbürste fliegt weg."""
    w, ui = [], []
    toss = F(2, 0.4)
    w.append(lambda c: living_room(c, t))
    w.append(lambda c: sofa(c, 540))
    jump = abs(math.sin(t * 5.5))
    pb = bob(x=540 + 120 * math.sin(t * 1.6), y=FLOOR - 230 - 200 * jump, s=0.5, look=(0, -0.3), mouth="grin", ma=1.5, happy=True,
             arm_l=-2.5, arm_r=2.5 if u > toss else 1.0, leg_l=-0.4 * jump, leg_r=0.4 * jump, rot=0.15 * math.sin(t * 5.5))
    brei = lambda c: brei_blob(c, head_pos(pb)[0] + 70 * pb['s'] / 0.5, head_pos(pb)[1] - 90 * pb['s'] / 0.5, 24, 0.9)
    w.append(X(pb)); w.append(brei)
    if u > toss:
        q = prog(u, toss, toss + 1.2)
        from bob31 import toothbrush
        ui.append(lambda c: toothbrush(c, lerp(560, 1100, q), lerp(900, 300, q) - 300 * math.sin(q * math.pi), t * 12))
        SCR.append(lambda c: wobble_text(c, "TSCHÜSS ZÄHNEPUTZEN!", 540, 760, 86 * pop_in(u, toss), rgb("8FE3FF"), t, sw=14))
    ui.append(lambda c: [candy(c, 540 + 420 * math.cos(t * 1.5 + k * 1.6), 900 + 260 * math.sin(t * 2 + k), 0.7, [PINK, YEL, rgb("7BE495"), rgb("8FE3FF")][k % 4], t * 3 + k) for k in range(4)])
    label(u, t, toss, "ERST FINDET BOB DAS…", "MEGA! KEINE REGELN!", YEL)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.86, 0.95, eio(prog(u, 0, d))), fx=540, fy=1050))


def S3(t, u, d):
    """Busfahrer-Kind mit Lätzchen am Lenkrad hupt wie verrückt."""
    w, ui = [], []
    honk = F(3, 0.55)
    off = t * 300
    w.append(lambda c: cockpit(c, t, off))
    pdrv = grown(x=560, y=FLOOR + 110, s=0.6, body=GROWN[4], look=(-0.6, -0.2), mirror=True, sit=1.0)
    childish(pdrv, t, 0.2)
    pdrv["arm_l"] = -1.0 + 0.6 * math.sin(t * 14)
    w.append(lambda c: wheel(c, 560, 1180, 210, 0.8 * math.sin(t * 3)))
    w.append(lambda c: draw_grown(c, pdrv))
    pb = bob(x=230, y=FLOOR + 150, s=0.5, look=(1, -0.2), mouth="wavy", ma=1.3, es=1.3, brow_up=30, arm_l=-0.4, arm_r=1.0)
    w.append(X(pb))
    ui.append(lambda c: sweat(c, *head_pos(pb), t, 0.5))
    if u > honk:
        hb = 1 + 0.15 * abs(math.sin(t * 16))
        SCR.append(lambda c: wobble_text(c, "TUUUT! TUUUT!", 540, 760, 130 * pop_in(u, honk) * hb, YEL, t, sw=18))
    label(u, t, honk, "IM BUS…", "DER FAHRER HUPT WIE VERRÜCKT!", YEL, b_size=86)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.88, 0.95, eio(prog(u, 0, d))), fx=540, fy=1050, rot=0.01 * math.sin(t * 13)))


def S4(t, u, d):
    """Kreuzung! Entenfamilie auf dem Zebrastreifen – Bob reißt die Notbremse."""
    w, ui = [], []
    dive = F(4, 0.4); pull = F(4, 0.62)
    br = prog(u, pull, pull + 0.4)
    speed = 1.0 - br
    off = (t * 420) if u < pull else (ST[4] + pull) * 420 + (u - pull) * 80
    ducks = eio(prog(u, 0.0, pull + 0.3))
    w.append(lambda c: cockpit(c, t, off, brake=br, ducks=ducks, duck_x=640 + 80 * math.sin(t * 2)))
    w.append(lambda c: brake_lever(c, eo(br)))
    pdrv = grown(x=560, y=FLOOR + 110, s=0.6, body=GROWN[4], look=(0, -0.5), mirror=True, sit=1.0, mouth="o", ma=1.5)
    w.append(lambda c: wheel(c, 560, 1180, 210, 0.0))
    w.append(lambda c: draw_grown(c, pdrv))
    q = eo(prog(u, dive, pull))
    pb = bob(x=lerp(230, 860, q), y=FLOOR + 150 - 250 * math.sin(q * math.pi), s=0.5, look=(1, 0.3), mouth="o", ma=1.6, es=1.4,
             arm_l=-2.5, arm_r=2.7, rot=0.9 * q * (1 - br * 0.5), brow_up=40)
    w.append(X(pb))
    if dive < u < pull:
        ui.append(lambda c: speed_lines(c, t, 0.6, cx=pb["x"], cy=pb["y"] - 200))
    if u > pull:
        SCR.append(lambda c: wobble_text(c, "QUIIIETSCH!", 540, 700, 140 * pop_in(u, pull), RED, t, sw=18))
    if u > pull + 1.0:
        ui.append(lambda c: [heart(c, 600 + 70 * k, 820 - 30 * k - 20 * math.sin(t * 3 + k), 0.7, PINK) for k in range(3)])
    label(u, t, pull, "DIE KREUZUNG!", "NOTBREMSE!", RED)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[4] + pull, 0.15)],
                cam=dict(z=lerp(0.9, 1.0, eio(prog(u, 0, pull))), fx=540, fy=1050,
                         rot=0.04 * math.sin(t * 40) * (pull < u < pull + 0.5) + 0.01 * math.sin(t * 13) * speed))


def S5(t, u, d):
    """Klassenzimmer: Lehrerin tanzt auf dem Pult, Papierflieger."""
    w, ui = [], []
    shout = F(5, 0.62)
    w.append(lambda c: classroom(c, t))
    w.append(lambda c: school_desk(c, 540, FLOOR - 300, 520))
    pt = teacher(x=540, y=FLOOR - 330, s=0.5, look=(0, -0.2))
    childish(pt, t, 1.0)
    pt["rot"] = 0.2 * math.sin(t * 6)
    w.append(lambda c: (draw_bob(c, pt), pacifier(c, pt) if u < shout else None))
    for k, (x, fn) in enumerate(((160, lena), (920, mia))):
        p = fn(x=x, y=FLOOR + 260, s=0.44, look=(0.6 if k == 0 else -0.6, -0.8), mouth="o", ma=1.3, es=1.3, brow_up=30, mirror=k == 1)
        w.append(X(p))
    pb = bob(x=540, y=FLOOR + 330, s=0.46, look=(0, -1), mouth="o", ma=1.0, es=1.2)
    w.append(X(pb))
    # Papierflieger
    for k in range(4):
        q = (t * 0.5 + k / 4) % 1
        x = lerp(-100, 1180, q) if k % 2 == 0 else lerp(1180, -100, q)
        y = 500 + k * 120 + 60 * math.sin(q * 8)
        dr = 1 if k % 2 == 0 else -1
        ui.append(lambda c, x=x, y=y, dr=dr: (c.new_path(), c.move_to(x + 60 * dr, y), c.line_to(x - 50 * dr, y - 30), c.line_to(x - 30 * dr, y + 6),
                                              c.line_to(x - 50 * dr, y + 30), c.close_path(), fill_out(c, WHITE, 5)))
    if u > shout:
        SCR.append(lambda c: say(c, 540, 700, ["PAUSE FÜR IMMER!"], pop_in(u, shout), tail=(0, 1), size=70, col=rgb("FFF3B0")))
    label(u, t, shout, "DIE LEHRERIN AUF DEM PULT…", "PAUSE FÜR IMMER!", YEL, a_size=84)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.85, 0.92, eio(prog(u, 0, d))), fx=540, fy=1200))


def S6(t, u, d):
    """Süßigkeiten-Supermarkt: Erwachsene stopfen sich voll, Kasse leer."""
    w, ui = [], []
    pay = F(6, 0.6)
    w.append(lambda c: market_bg(c, t))
    w.append(lambda c: checkout(c, 820, t))
    people = []
    for k, x in enumerate((220, 470, 700)):
        p = grown(x=x, y=FLOOR + 180 + 40 * (k % 2), s=0.5, body=GROWN[(k + 1) % 6], look=(0.3 * math.sin(t * 3 + k), -0.2), mirror=k == 2)
        childish(p, t, 0.6, k * 1.3)
        p["mouth"] = "o" if math.sin(t * 8 + k) > 0 else "grin"
        people.append(p)
        w.append(lambda c, p=p, k=k: (draw_grown(c, p, paci=False, stache=k == 1), lolly(c, *hand_pos(p, 1 if k != 2 else -1), 0.6, [PINK, YEL, rgb("7BE495")][k], 0.3)))
    # Süßigkeitenregen
    r = random.Random(9)
    for j in range(10):
        x = r.uniform(0, 1080); ph = (t * 0.5 + j / 10) % 1
        ui.append(lambda c, x=x, ph=ph, j=j: candy(c, x + 30 * math.sin(t * 3 + j), -100 + ph * 1900, 0.6, [PINK, YEL, rgb("7BE495"), rgb("8FE3FF")][j % 4], t * 4 + j))
    pb = bob(x=900, y=FLOOR + 380, s=0.42, look=(-1, -0.3), mouth="line", ma=1.0, brow=0.6, mirror=True, arm_l=-0.3, arm_r=0.3)
    w.append(X(pb))
    if u > pay:
        SCR.append(lambda c: wobble_text(c, "KEINER ZAHLT!", 540, 760, 130 * pop_in(u, pay), RED, t, sw=16))
    else:
        SCR.append(lambda c: wobble_text(c, "MAMPF MAMPF!", 540, 760, 110 * pop_in(u, 0.3), PINK, t, sw=14))
    label(u, t, pay, "IM SUPERMARKT…", "UND KEINER BEZAHLT!", RED)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.85, 0.92, eio(prog(u, 0, d))), fx=540, fy=1150))


def S7(t, u, d):
    """Nachts: die ganze Stadt weint."""
    w, ui = [], []
    cry = F(7, 0.45)
    w.append(lambda c: dark_town(c, t, lights=1.0))
    k_cry = prog(u, cry - 0.3, cry + 0.3)
    people = []
    for k, x in enumerate((120, 360, 720, 960)):
        p = grown(x=x, y=FLOOR + 120 + 60 * (k % 2), s=0.44, body=GROWN[k], look=(0, 0.3), sit=1.0)
        if u > cry:
            crying(p, t + k)
        else:
            p.update(mouth="sad", brow=0.6)
        people.append(p)
        w.append(lambda c, p=p: draw_grown(c, p, paci=False))
        if u > cry:
            ui.append(lambda c, p=p, k=k: tear_stream(c, p, t + k * 0.3, k_cry))
    pb = bob(x=540, y=FLOOR + 380, s=0.46, look=(0.6 * math.sin(t * 1.5), -0.2), mouth="wavy", ma=1.2, brow=0.6, es=1.2)
    w.append(X(pb))
    if u > cry:
        ui.append(lambda c: [text_out(c, "BUHUUU!", 200 + 340 * k, 950 + 60 * math.sin(t * 3 + k), 60, rgb("9CC3FF"), 0.9 * k_cry, sw=8) for k in range(3)])
    label(u, t, cry, "ES WIRD DUNKEL…", "DIE GANZE STADT WEINT!", rgb("9CC3FF"))
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.02, 0.04, 0.2), 0.5)],
                cam=dict(z=lerp(0.85, 0.95, eio(prog(u, 0, d))), fx=540, fy=1150))


def S8(t, u, d):
    """Bob allein, merkt: er muss der Erwachsene sein."""
    w, ui = [], []
    real = F(8, 0.5)
    w.append(lambda c: living_room(c, t, night=1.0))
    w.append(lambda c: sofa(c, 540))
    pd = dad(x=420, y=FLOOR - 120, s=0.48, sit=1.0, look=(0.5, 0.2))
    crying(pd, t)
    pm = grown(x=680, y=FLOOR - 120, s=0.48, sit=1.0, body=PINK, bow=True, look=(-0.5, 0.2), mirror=True)
    crying(pm, t + 1)
    w.append(lambda c: (draw_grown(c, pd), draw_grown(c, pm)))
    pb = bob(x=540, y=FLOOR + 330, s=0.55, look=(0, -0.3) if u < real else (0, 0), mouth="sad" if u < real else "line", ma=1.0, brow=0.6 if u < real else 0.2,
             tears=0.6 * (u < real), tt=t, arm_l=-0.2, arm_r=0.2)
    w.append(X(pb))
    hx, hy = head_pos(pb)

    def inner(c):
        c.set_source_rgb(*rgb("FFF3DA")); c.paint()
        pp = bob(x=0, y=180, s=0.3, look=(0, 0), mouth="smile", ma=1.0)
        draw_bob(c, pp); tie(c, pp)
        text_out(c, "?", 120, -40, 90, OUT, sw=1)
    if u > real:
        ui.append(lambda c: think_cloud(c, 780, 820, 230, 190, prog(u, real, real + 0.5), hx + 100, hy - 120, inner))
        SCR.append(lambda c: glow(c, hx, hy, 300, (1, 0.9, 0.5), 0.5 * prog(u, real, real + 0.6)))
    label(u, t, real, "KEINER KOCHT, KEINER TRÖSTET…", "BOB MUSS DER ERWACHSENE SEIN!", YEL, a_size=80, b_size=80)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.05, 0.08, 0.3), 0.45 * (1 - 0.6 * prog(u, real, real + 0.8)))],
                cam=dict(z=lerp(0.92, 1.12, eio(prog(u, 0, d))), fx=540, fy=lerp(1100, 1180, eio(prog(u, 0, d)))))


def S9(t, u, d):
    """Krawatte, Nudeln kochen, Gutenachtgeschichte."""
    w, ui = [], []
    tie_t = F(9, 0.1); story = F(9, 0.58)
    if u < story:
        w.append(lambda c: kitchen_bg(c, t))
        w.append(lambda c: stove(c, 720, t))
        w.append(lambda c: pot(c, 720, FLOOR - 400, t))
        pb = bob(x=420, y=FLOOR + 40, s=0.52, look=(1, 0), mouth="smile", ma=1.0, brow=0.3, arm_l=-0.3, arm_r=1.4 + 0.3 * math.sin(t * 6))
        w.append(X(pb))
        if u > tie_t:
            w.append(lambda c: tie(c, pb))
            ui.append(lambda c: sparkle(c, pb["x"] + 60, body_y(pb, -0.5), 40 * pop_in(u, tie_t), 1.0))
        # Kochlöffel
        hx, hy = hand_pos(pb, 1)
        w.append(lambda c: line(c, [(hx, hy), (hx + 160, hy - 120 + 20 * math.sin(t * 6))], 14, rgb("B07A4A")))
        SCR.append(lambda c: wobble_text(c, "NUDELN FÜR ALLE!", 540, 760, 110 * pop_in(u, F(9, 0.3)), rgb("F7D774"), t, sw=16))
        cam = dict(z=0.95, fx=560, fy=1100)
    else:
        w.append(lambda c: living_room(c, t, night=1.0))
        ppl = []
        for k, x in enumerate((180, 420, 680, 920)):
            p = grown(x=x, y=FLOOR + 300 + 30 * (k % 2), s=0.4, body=GROWN[k], look=(0, -0.5), sit=1.0, mouth="smile", ma=0.8, happy=True)
            ppl.append(p)
            w.append(lambda c, p=p: draw_grown(c, p, b=False))
        pb = bob(x=540, y=FLOOR - 40, s=0.5, look=(0, 0.5), mouth="smile", ma=1.0, arm_l=-1.3, arm_r=1.3)
        w.append(X(pb)); w.append(lambda c: tie(c, pb))
        w.append(lambda c: story_book(c, 540, body_y(pb, -0.3), 0.6, 1.0))
        ui.append(lambda c: [star(c, 540 + 380 * math.cos(t + k * 1.3), 700 + 120 * math.sin(t * 1.3 + k), 22, t, YEL) for k in range(5)])
        SCR.append(lambda c: say(c, 540, 680, ["Es war einmal…"], pop_in(u, story + 0.2), tail=(0, 1), size=60, col=rgb("FFF3DA")))
        cam = dict(z=0.88, fx=540, fy=1150)
    label(u, t, story, "KRAWATTE UM, NUDELN KOCHEN…", "GUTENACHTGESCHICHTE!", rgb("FFF3B0"), a_size=82)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[9] + story, 0.15, (0, 0, 0))], cam=cam)


def S10(t, u, d):
    """Bäckerei brennt – Feuerwehrleute spielen im Sandkasten."""
    w, ui = [], []
    sand = F(10, 0.5)
    fire = prog(u, 0.0, 0.5)
    if u < sand:
        w.append(lambda c: bakery_front(c, t, fire=fire, smoke=fire))
        pb = bob(x=540, y=FLOOR + 380, s=0.5, look=(0, -1), mouth="o", ma=1.7, es=1.5, brow_up=40, arm_l=-2.5, arm_r=2.5)
        pb["y"] -= abs(math.sin(t * 12)) * 18
        w.append(X(pb))
        SCR.append(lambda c: wobble_text(c, "FEUER!", 540, 760, 160 * pop_in(u, 0.3), rgb("FF8A3D"), t, sw=18))
        cam = dict(z=lerp(0.75, 0.82, eio(prog(u, 0, sand))), fx=540, fy=1000, rot=0.01 * math.sin(t * 20))
    else:
        w.append(lambda c: town_bg(c, t))
        w.append(lambda c: fire_truck(c, 820, t, 0.8))
        w.append(lambda c: sandbox(c, 380, FLOOR + 160, t))
        for k, x in enumerate((240, 500)):
            p = grown(x=x, y=FLOOR + 150, s=0.42, body=rgb("2C3E70"), look=(0.3 * math.sin(t * 3 + k), 0.4), sit=1.0)
            childish(p, t, 0.3, k * 2)
            w.append(lambda c, p=p: (draw_grown(c, p, b=False, paci=False), helmet(c, p)))
        ui.append(lambda c: [c.new_path() or c.arc(380 + 200 * math.cos(t * 5 + k), FLOOR - 80 - 100 * abs(math.sin(t * 5 + k)), 10, 0, 2 * math.pi) or c.set_source_rgb(*rgb("E8C273")) or c.fill() for k in range(5)])
        SCR.append(lambda c: wobble_text(c, "SANDKUCHEN!", 540, 760, 120 * pop_in(u, sand), rgb("F2D38A"), t, sw=16))
        cam = dict(z=0.85, fx=540, fy=1150)
    label(u, t, sand, "DIE BÄCKEREI BRENNT!", "FEUERWEHR IM SANDKASTEN!", rgb("FF8A3D"), b_size=86)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[10] + sand, 0.12)], cam=cam)


def S11(t, u, d):
    """Bob packt den Schlauch, Lena + Mia drehen den Hydranten auf – Wasser marsch."""
    w, ui = [], []
    grab = F(11, 0.2); turn = F(11, 0.5); go = F(11, 0.75)
    wk = prog(u, go, go + 0.6)
    w.append(lambda c: bakery_front(c, t, fire=1.0 - 0.6 * wk, smoke=1.0, wet=wk))
    w.append(lambda c: hydrant(c, 170, FLOOR + 300, prog(u, turn, go) * 3))
    pl = lena(x=130, y=FLOOR + 420, s=0.38, look=(1, -0.5), mouth="grin", ma=1.2, arm_l=-0.4, arm_r=1.8 + 0.3 * math.sin(t * 8))
    pm = mia(x=330, y=FLOOR + 440, s=0.38, look=(-1, -0.5), mouth="grin", ma=1.2, mirror=True, arm_l=-0.4, arm_r=1.8 - 0.3 * math.sin(t * 8))
    w.append(X(pl)); w.append(X(pm))
    pbx = lerp(640, 760, eo(prog(u, 0, grab)))
    pb = bob(x=pbx, y=FLOOR + 380, s=0.5, look=(-0.3, -1), mouth="grin" if u > go else "line", ma=1.4, brow=0.6, arm_l=-2.0, arm_r=-1.6 if u > grab else 0.3,
             rot=-0.12 * (u > go) + 0.02 * math.sin(t * 30) * (u > go))
    w.append(X(pb))
    nx, ny = hand_pos(pb, -1)
    if u > grab:
        w.append(lambda c: fire_hose(c, [(230, FLOOR + 170), (420, FLOOR + 480), (pbx - 60, FLOOR + 380), (nx, ny)]))
        w.append(lambda c: (rrect(c, nx - 30, ny - 70, 60, 90, 12), fill_out(c, GREY, 6)))
    if u > go:
        ui.append(lambda c: water_jet(c, nx, ny - 60, 440, FLOOR - 500, t, wk))
        SCR.append(lambda c: wobble_text(c, "WASSER MARSCH!", 540, 700, 130 * pop_in(u, go), WATER, t, sw=18))
    label(u, t, go, "BOB PACKT DEN SCHLAUCH…", "WASSER MARSCH!", WATER)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.72, 0.78, eio(prog(u, 0, d))), fx=540, fy=1050, rot=0.01 * math.sin(t * 25) * (u > go)))


def S12(t, u, d):
    """Feuer aus – alle jubeln Bob zu."""
    w, ui = [], []
    cheer = F(12, 0.35)
    w.append(lambda c: bakery_front(c, t, fire=0.0, smoke=0.4 * (1 - prog(u, 0, d)), wet=1.0))
    pb = bob(x=540, y=FLOOR + 220 - 160 * abs(math.sin(t * 5)) * (u > cheer), s=0.5, look=(0, -0.3), mouth="grin", ma=1.4, happy=True, arm_l=-2.6, arm_r=2.6)
    w.append(X(pb)); w.append(lambda c: tie(c, pb))
    for k, x in enumerate((100, 290, 790, 980)):
        p = grown(x=x, y=FLOOR + 430 + 30 * (k % 2), s=0.44, body=GROWN[k], look=((540 - x) / 500, -0.3), mirror=x > 540)
        childish(p, t, 0.8 * (u > cheer), k)
        w.append(lambda c, p=p, k=k: draw_grown(c, p, stache=k == 3))
    if u > cheer:
        ui.append(lambda c: confetti(c, t, ST[12] + cheer, 50))
        ui.append(lambda c: hearts_burst(c, t, ST[12] + cheer, 540, 1150, 10))
        SCR.append(lambda c: wobble_text(c, "HURRA BOB!", 540, 760, 150 * pop_in(u, cheer), YEL, t, sw=18))
    label(u, t, cheer, "DAS FEUER IST AUS…", "ALLE JUBELN BOB ZU!", YEL)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[12] + cheer, 0.12, (1, 1, 0.8))],
                cam=dict(z=lerp(0.85, 0.78, eio(prog(u, 0, d))), fx=540, fy=1150))


def S13(t, u, d):
    """Bob schläft auf dem Sofa, Papa kuschelt sich an."""
    w, ui = [], []
    snug = F(13, 0.5)
    w.append(lambda c: living_room(c, t, night=1.0))
    w.append(lambda c: sofa(c, 540))
    pb = bob(x=460, y=FLOOR - 160, s=0.5, look=(0, 0.5), mouth="smile", ma=0.6, blink=0.0, sit=1.0, rot=-0.35, arm_l=-0.2, arm_r=0.2)
    w.append(X(pb)); w.append(lambda c: tie(c, pb))
    q = eio(prog(u, snug - 0.6, snug + 0.3))
    pd = dad(x=lerp(1000, 690, q), y=FLOOR - 160 + 20 * math.sin(t * 2) * (q < 1), s=0.5, sit=q, look=(-1, 0.4), mouth="smile", ma=0.8, happy=True, blink=1.0 - q,
             mirror=True, rot=0.3 * q, arm_l=-0.3, arm_r=0.3 + 1.6 * q)
    w.append(lambda c: draw_grown(c, pd, b=False))
    ui.append(lambda c: zzz(c, head_pos(pb)[0] + 60, head_pos(pb)[1] - 120, t, 1.0))
    if u > snug:
        ui.append(lambda c: hearts_burst(c, t, ST[13] + snug, 580, 900, 7))
    ui.append(lambda c: (c.new_path(), c.arc(540, 1100, 500, 0, 2 * math.pi), c.set_source_rgba(1, 0.85, 0.5, 0.08), c.fill()))
    label(u, t, snug, "VÖLLIG ERSCHÖPFT…", "PAPA KUSCHELT SICH AN!", PINK)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.1, 0.05, 0.2), 0.35)],
                cam=dict(z=lerp(0.9, 1.08, eio(prog(u, 0, d))), fx=lerp(560, 580, eio(prog(u, 0, d))), fy=1150))


def S14(t, u, d):
    """Morgen: alles normal, Papa macht Pfannkuchen."""
    w, ui = [], []
    flip = F(14, 0.45)
    w.append(lambda c: kitchen_bg(c, t))
    w.append(lambda c: stove(c, 760, t))
    pd = dad(x=760, y=FLOOR + 40, s=0.6, look=(-1, -0.2) if u < flip else (0, -1), mouth="smile", ma=1.0, mirror=True, arm_l=-0.3, arm_r=1.2)
    w.append(X(pd))
    hx, hy = hand_pos(pd, 1)
    pq = prog(u, flip, flip + 0.9)
    w.append(lambda c: pan(c, hx - 100, hy - 40, rot=math.pi - 0.2 * math.sin(pq * math.pi)))
    w.append(lambda c: pancake(c, hx - 180, hy - 60 - 380 * math.sin(pq * math.pi), pq * 2 * math.pi))
    pb = bob(x=280, y=FLOOR + 40, s=0.52, look=(1, -0.3), mouth="grin" if u > flip + 0.5 else "smile", ma=1.2, happy=u > flip + 0.5,
             arm_l=-0.3, arm_r=0.3 + 2.0 * (u > flip + 0.5))
    w.append(X(pb))
    ui.append(lambda c: [line(c, [(hx - 220 + k * 40, hy - 140 - ((t * 120 + k * 50) % 150)), (hx - 210 + k * 40, hy - 180 - ((t * 120 + k * 50) % 150))], 6, WHITE, 0.6) for k in range(3)])
    if u > flip + 0.5:
        SCR.append(lambda c: wobble_text(c, "PUH… NORMAL!", 540, 760, 120 * pop_in(u, flip + 0.5), rgb("7BE495"), t, sw=16))
    label(u, t, flip, "AM NÄCHSTEN MORGEN…", "ALLES WIEDER NORMAL!", rgb("7BE495"))
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.9, 0.95, eio(prog(u, 0, d))), fx=540, fy=1100))


def S15(t, u, d):
    """TWIST: Spiegel – grauer Schnurrbart."""
    w, ui = [], []
    rev = F(15, 0.55)
    w.append(lambda c: bathroom(c, t))
    k = eback(prog(u, rev, rev + 0.4))
    pb = bob(x=830, y=FLOOR + 40, s=0.55, look=(-1, -0.2), mouth="smile" if u < rev else "o", ma=1.0 + 0.8 * (u > rev), es=1.0 + 0.6 * (u > rev),
             brow_up=45 * (u > rev), arm_l=-0.3 - 2.2 * (u > rev), arm_r=0.3 + 2.2 * (u > rev))
    if u > rev:
        pb["y"] -= abs(math.sin(t * 10)) * 20 * (1 - prog(u, rev, rev + 1.2))
    # Spiegelbild im Wandspiegel (bathroom: x 140..700, y 420..940)
    def refl(c):
        c.save(); rrect(c, 150, 430, 540, 500, 26); c.clip()
        pr = bob(x=420, y=940, s=0.5, look=(0.6, -0.2), mouth=pb["mouth"], ma=pb["ma"], es=pb["es"], brow_up=pb["brow_up"], mirror=True,
                 arm_l=pb["arm_l"], arm_r=pb["arm_r"])
        pr["y"] = 940 + (pb["y"] - FLOOR - 40) * 0.9
        draw_bob(c, pr); tie(c, pr)
        grey_stache(c, pr, k)
        if u > rev:
            hx, hy = head_pos(pr)
            glow(c, hx, hy + 30, 180, (1, 1, 1), 0.4 * k)
        c.restore()
    w.append(refl)
    w.append(X(pb)); w.append(lambda c: tie(c, pb))
    if u > rev:
        SCR.append(lambda c: wobble_text(c, "WAS?!", 330, 1250, 160 * pop_in(u, rev), YEL, t, sw=18))
    label(u, t, rev, "DOCH IM SPIEGEL…", "EIN GRAUER SCHNURRBART!", GREYHAIR)
    zq = eio(prog(u, rev - 0.2, rev + 0.6))
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[15] + rev, 0.2)],
                cam=dict(z=lerp(0.92, 1.25, zq), fx=lerp(540, 520, zq), fy=lerp(1100, 820, zq),
                         rot=0.02 * math.sin(t * 30) * (rev < u < rev + 0.5)))


def S16(t, u, d):
    w, ui = [], []
    schreib = F(16, 0.55)
    folge = F(16, 0.82)
    w.append(lambda c: playground(c, t))
    kq = prog(u, 0, 0.3)

    def endcard(c):
        c.set_source_rgba(0.04, 0.08, 0.15, 0.72 * kq); c.paint()
        s1 = max(0.001, eback(prog(u, 0.05, 0.35)))
        if s1 > 0.01:
            text_out(c, "Was würdest DU tun,", 540, 420, 76, WHITE)
        text_out(c, "wenn alle Erwachsenen", 540, 540, 74 * s1, rgb("FFB3D1"), sw=14)
        text_out(c, "Kinder wären?", 540, 660, 96 * s1, YEL, sw=16)
        s2 = max(0.001, eback(prog(u, 0.4, 0.7)))
        pb = bob(x=380, y=1240, s=0.3 * s2, look=(0.5, -0.2), mouth="grin", ma=1.3, happy=True, arm_l=-0.3, arm_r=2.3)
        draw_bob(c, pb); tie(c, pb); grey_stache(c, pb, 1.0)
        pd = dad(x=720, y=1240, s=0.3 * s2, look=(-0.5, -0.2), mirror=True)
        childish(pd, t, 0.4)
        draw_grown(c, pd)
        text_out(c, "Schreib's in die Kommentare!", 540, 1340, 56 * max(0.001, eback(prog(u, schreib, schreib + 0.3))), YEL)
        s4 = max(0.001, eback(prog(u, folge, folge + 0.3)))
        pul = 1 + 0.06 * math.sin(max(0, u - folge - 0.3) * 8)
        c.save(); c.translate(540, 1480); c.scale(s4 * pul, s4 * pul)
        rrect(c, -330, -75, 660, 150, 75); fill_out(c, RED, 8)
        c.restore()
        text_out(c, "+ Folge Bob", 540, 1505, 72 * s4 * pul, WHITE, sw=10)
    return dict(world=w, ui=ui, cam=dict(z=0.85, fx=540, fy=1100), post=[endcard])


FNS = [S0, S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16]
IMPACTS += [(FA(1, 0.55) + 0.45, 0.4), (FA(4, 0.62), 0.6), (FA(10, 0.0) + 0.3, 0.4), (FA(11, 0.75), 0.4), (FA(15, 0.55), 0.6)]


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
        os.makedirs("stills45", exist_ok=True)
        for ts in sys.argv[2:]:
            render_png(float(ts), f"stills45/f_{float(ts):05.2f}.png")
    elif sys.argv[1] == "st":
        print(ST, DUR)
    else:
        render_range(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
