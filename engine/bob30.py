#!/usr/bin/env python3
"""Was wäre, wenn Bob plötzlich unsichtbar wird – aber nur Lena kann ihn sehen? (>60 s)

Neu: Unsichtbarkeits-Effekt (glasige Silhouette + Funkeln, Teil-Enthüllung Füße/Bauch/Kopf), Stadtbus von innen mit
vorbeiziehender Stadt + Haltestangen + Busfahrer mit Lenkrad, Nies-Wolke "HATSCHI", Museum mit Säulen, Gemälden,
Absperrkordel und goldenem Königsthron, Wachmann, Esszimmer mit nur einem Teller + Familienfoto, aus dem Bob verschwindet,
Mama (rosa, Dutt), Bücherei mit hohen Regalen, Leiter, Staubkörnern und leuchtendem Fluch-Buch, Schulaula mit Mikrofon,
Lach-Zähler 1/2/3, Lena wird am Ende unsichtbar."""
import sys, os, math, random, subprocess
import cairo
import bob as B
from bob import (W, H, FPS, FLOOR, rgb, clamp, lerp, prog, eo, ei, eio, eback, bob, walk, draw_bob,
                 sparkle, heart, text_out, rrect, fill_out, line, background, head_pos, hearts_burst,
                 star, OUT, WHITE, YEL, GOLD, GREEN, GREY, RED, BLUE, PINK, TEAR, SKIN)
from bob9 import confetti
from bob12 import vignette, LENA, TOM, ALI, KEV, table
from bob13 import flash
from bob14 import say, pop_in, wobble_text
from bob24 import sky, ground
from bob25 import lerp_c
from bob29 import kidroom, kbed, kblanket

try:
    from vo30_segments import SEGS
except Exception:
    SEGS = [(i * 4.6, i * 4.6 + 4.3) for i in range(18)]

PADS = [0.5] * 17 + [1.8]
PADS[0] = 0.4; PADS[1] = 0.6; PADS[2] = 0.7; PADS[5] = 0.6; PADS[8] = 0.7; PADS[10] = 0.6; PADS[12] = 0.9; PADS[13] = 0.9
PADS[14] = 0.6; PADS[15] = 0.8; PADS[16] = 1.1
VO_DELAY = 0.05
ST = [0.0]
for (a, b), pd in zip(SEGS, PADS):
    ST.append(round(ST[-1] + (b - a) + pd, 2))
DUR = ST[-1]


def F(i, f):
    return VO_DELAY + f * (SEGS[i][1] - SEGS[i][0])


def V(i, vt):
    """Szenen-relative Zeit eines Worts bei VO-Zeit vt."""
    return VO_DELAY + vt - SEGS[i][0]


def FA(i, f):
    return ST[i] + F(i, f)


def VA(i, vt):
    return ST[i] + V(i, vt)


MAMA = rgb("FF8FB1"); HAIR = rgb("7A4A2A"); WOOD = rgb("8B5A3C"); WOOD2 = rgb("6B4226")
GLASS = (0.72, 0.9, 1.0); MUSEUM = rgb("E9DCC0"); BOOKC = [rgb(h) for h in ("E9565F", "4A90E2", "3DDC84", "FFC93C", "9B6DDB", "F28C38", "4CC9F0")]


def X(p):
    return lambda c: draw_bob(c, p)


def lena(**kw):
    d = dict(body=LENA, bow=True); d.update(kw); return bob(**d)


def mama(**kw):
    d = dict(body=MAMA); d.update(kw); return bob(**d)


def draw_mama(c, p):
    hx, hy = head_pos(p); s = p["s"]
    c.new_path(); c.arc(hx + 10 * s, hy - 165 * s, 62 * s, 0, 2 * math.pi); fill_out(c, HAIR, 7)
    draw_bob(c, p)
    c.save(); c.new_path(); c.arc(hx, hy, 150 * s, 0, 2 * math.pi); c.clip()
    c.new_path(); c.arc(hx, hy - 150 * s, 150 * s, 0, math.pi * 2); c.set_source_rgb(*HAIR); c.fill()
    c.restore()


def M(p):
    return lambda c: draw_mama(c, p)


# ------------------------------------------------------------------ Unsichtbarkeit
def ghost(c, p, a=1.0, t=0.0, solid_below=None, feat=0.28, glint=True):
    """glasige, fast unsichtbare Figur. solid_below: Welt-y, unterhalb ist sie wieder sichtbar."""
    if a <= 0:
        return
    c.push_group(); draw_bob(c, p); pat = c.pop_group()
    c.set_source_rgba(*GLASS, 0.22 * a); c.mask(pat)
    c.set_source(pat); c.paint_with_alpha(feat * a)
    if solid_below is not None:
        c.save(); c.rectangle(-3000, solid_below, 8000, 6000); c.clip(); c.set_source(pat); c.paint(); c.restore()
        line(c, [(p["x"] - 260 * p["s"], solid_below), (p["x"] + 260 * p["s"], solid_below)], 10, YEL, 0.8)
    if glint:
        hx, hy = head_pos(p); s = p["s"]
        for k in range(4):
            an = t * 2.2 + k * 1.57
            sparkle(c, hx + math.cos(an) * 230 * s, hy + 200 * s + math.sin(an) * 330 * s, 18 * s / 0.6 * (0.6 + 0.4 * math.sin(t * 7 + k)), 0.8 * a)


def G(p, t, a=1.0, **kw):
    return lambda c: ghost(c, p, a, t, **kw)


def puff_cloud(c, t, t0, x, y, s=1.0, col=(0.9, 0.92, 1.0)):
    d = t - t0
    if d < 0 or d > 1.2:
        return
    k = eo(clamp(d / 0.5)); fa = 1 - clamp((d - 0.4) / 0.8)
    r = random.Random(5)
    for j in range(11):
        an = j / 11 * 2 * math.pi + r.uniform(-0.2, 0.2)
        rr = (60 + 170 * k) * s
        c.new_path(); c.arc(x + math.cos(an) * rr, y + math.sin(an) * rr * 0.8, (55 + 45 * k) * s * r.uniform(0.8, 1.2), 0, 2 * math.pi)
        c.set_source_rgba(*col, 0.9 * fa); c.fill()
    c.new_path(); c.arc(x, y, (90 + 120 * k) * s, 0, 2 * math.pi); c.set_source_rgba(1, 1, 1, 0.9 * fa); c.fill()
    for j in range(6):
        an = j * 1.05 + 0.3
        star(c, x + math.cos(an) * (150 + 200 * k) * s, y + math.sin(an) * (150 + 200 * k) * s, 26 * s, d * 4, YEL, fa)


# ------------------------------------------------------------------ Bus
def bus_bg(c, t, off=0.0):
    c.new_path(); c.rectangle(-700, -700, W + 1400, H + 1400); c.set_source_rgb(*rgb("DDE6F0")); c.fill()
    # Fensterband mit Stadt draußen
    c.save(); rrect(c, -300, 520, W + 600, 430, 20); c.clip()
    sky(c, rgb("6FB7F0"), rgb("BFE3FF"), 960)
    r = random.Random(2)
    for k in range(-2, 30):
        x = (k * 190 - off) % 5700 - 600
        h = 180 + (k * 73) % 230
        col = [rgb("F2A65A"), rgb("8FB8DE"), rgb("E07A5F"), rgb("81B29A"), rgb("F2CC8F")][k % 5]
        rrect(c, x, 960 - h, 170, h + 20, 6); fill_out(c, col, 6)
        for wy in range(int(960 - h + 30), 930, 60):
            for wx in (25, 100):
                rrect(c, x + wx, wy, 40, 34, 4); c.set_source_rgba(1, 1, 0.8, 0.8); c.fill()
    for k in range(-1, 14):
        x = (k * 420 - off * 1.6) % 5900 - 600
        line(c, [(x, 960), (x, 860)], 10, rgb("4A4E69")); c.new_path(); c.arc(x, 840, 50, 0, 2 * math.pi); fill_out(c, rgb("2E8B57"), 6)
    c.restore()
    for x in range(-300, W + 400, 360):
        rrect(c, x - 12, 520, 24, 430, 4); fill_out(c, rgb("B8C4D4"), 6)
    rrect(c, -300, 500, W + 600, 30, 6); fill_out(c, rgb("9AA8BC"), 6)
    rrect(c, -300, 940, W + 600, 30, 6); fill_out(c, rgb("9AA8BC"), 6)
    # Haltestangen + Schlaufen
    line(c, [(-300, 330), (W + 300, 330)], 14, YEL)
    for x in (120, 520, 920):
        line(c, [(x, 330), (x, FLOOR)], 16, YEL)
    for k in range(7):
        x = 60 + k * 160; sw = 8 * math.sin(t * 3 + k)
        line(c, [(x, 330), (x + sw, 420)], 6, rgb("555B6E"))
        c.new_path(); c.arc(x + sw, 445, 26, 0, 2 * math.pi); c.set_source_rgb(*rgb("555B6E")); c.set_line_width(8); c.stroke()
    c.new_path(); c.rectangle(-700, FLOOR, W + 1400, H + 700); c.set_source_rgb(*rgb("5C6378")); c.fill()
    line(c, [(-700, FLOOR), (W + 700, FLOOR)], 6)
    for x in range(-300, W + 300, 80):
        line(c, [(x, FLOOR + 30), (x + 40, FLOOR + 30)], 6, rgb("6E768C"))


def bus_seat(c, x, y=FLOOR):
    rrect(c, x - 120, y - 330, 50, 260, 18); fill_out(c, rgb("3F6FB5"), 7)
    rrect(c, x - 120, y - 160, 240, 60, 18); fill_out(c, rgb("3F6FB5"), 7)
    rrect(c, x - 20, y - 100, 40, 100, 6); fill_out(c, GREY, 6)


def wheel(c, x, y, s, rot):
    c.save(); c.translate(x, y); c.scale(s, s); c.rotate(rot)
    c.new_path(); c.arc(0, 0, 110, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.set_line_width(26); c.stroke()
    for k in range(3):
        an = k * 2.09
        line(c, [(0, 0), (math.cos(an) * 105, math.sin(an) * 105)], 16, OUT)
    c.new_path(); c.arc(0, 0, 26, 0, 2 * math.pi); fill_out(c, GREY, 6)
    c.restore()


# ------------------------------------------------------------------ Museum
def museum_bg(c, t):
    c.new_path(); c.rectangle(-700, -700, W + 1400, H + 1400); c.set_source_rgb(*MUSEUM); c.fill()
    for x in (-60, 1140):
        rrect(c, x - 70, 150, 140, FLOOR - 150, 6); fill_out(c, rgb("F7F0DF"), 7)
        for k in range(4):
            line(c, [(x - 40 + k * 27, 190), (x - 40 + k * 27, FLOOR - 40)], 4, rgb("D9CBA8"))
    # Gemälde
    frames = [(220, 640, 230, 290, "sun"), (860, 640, 230, 290, "face")]
    for fx, fy, fw, fh, kind in frames:
        rrect(c, fx - fw / 2 - 26, fy - fh / 2 - 26, fw + 52, fh + 52, 8); fill_out(c, GOLD, 8)
        rrect(c, fx - fw / 2, fy - fh / 2, fw, fh, 4); fill_out(c, rgb("2E4057") if kind == "sun" else rgb("A3C4BC"), 5)
        if kind == "sun":
            c.new_path(); c.arc(fx, fy - 30, 60, 0, 2 * math.pi); c.set_source_rgb(*YEL); c.fill()
            line(c, [(fx - 115, fy + 90), (fx - 30, fy + 20), (fx + 40, fy + 80), (fx + 115, fy + 10)], 8, rgb("81B29A"))
        else:
            c.new_path(); c.arc(fx, fy - 20, 70, 0, 2 * math.pi); fill_out(c, SKIN, 5)
            for sg in (-1, 1):
                c.new_path(); c.arc(fx + sg * 25, fy - 30, 9, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
            c.new_path(); c.arc(fx, fy - 5, 22, 0.2 * math.pi, 0.8 * math.pi); c.set_source_rgb(*OUT); c.set_line_width(5); c.stroke()
            rrect(c, fx - 80, fy + 60, 160, 80, 30); fill_out(c, rgb("6D597A"), 5)
    # Teppich + Boden
    ground(c, rgb("C9B58E"))
    for x in range(-600, W + 600, 160):
        line(c, [(x, FLOOR), (x - 120, H + 300)], 4, rgb("B5A07A"))
    # Absperrkordel
    for x in (120, 960):
        rrect(c, x - 14, FLOOR - 230, 28, 230, 8); fill_out(c, GOLD, 6)
        c.new_path(); c.arc(x, FLOOR - 240, 22, 0, 2 * math.pi); fill_out(c, GOLD, 6)
    c.new_path(); c.move_to(120, FLOOR - 220); c.curve_to(400, FLOOR - 120, 680, FLOOR - 120, 960, FLOOR - 220)
    c.set_source_rgb(*rgb("B0213F")); c.set_line_width(16); c.stroke()


def throne(c, x, y, s=1.0):
    c.save(); c.translate(x, y); c.scale(s, s)
    rrect(c, -170, -620, 340, 420, 90); fill_out(c, GOLD, 9)
    rrect(c, -125, -570, 250, 340, 70); fill_out(c, rgb("B0213F"), 6)
    for k in (-1, 0, 1):
        c.new_path(); c.arc(k * 120, -640 + abs(k) * 40, 30, 0, 2 * math.pi); fill_out(c, rgb("E9565F") if k == 0 else rgb("4CC9F0"), 6)
    rrect(c, -210, -240, 420, 90, 20); fill_out(c, rgb("B0213F"), 8)
    rrect(c, -220, -160, 440, 60, 14); fill_out(c, GOLD, 8)
    for sg in (-1, 1):
        rrect(c, sg * 180 - 22, -110, 44, 110, 10); fill_out(c, GOLD2 if False else GOLD, 7)
        rrect(c, sg * 215 - 25, -330, 50, 190, 20); fill_out(c, GOLD, 7)
    c.restore()


def guard(c, x, t, s=0.6, look=(0, 0), mouth="line", es=1.0, mirror=False):
    p = bob(x=x, s=s, body=rgb("34495E"), look=look, mouth=mouth, es=es, mirror=mirror, ma=1.0)
    draw_bob(c, p)
    hx, hy = head_pos(p)
    rrect(c, hx - 150 * s, hy - 200 * s, 300 * s, 80 * s, 20 * s); fill_out(c, rgb("2C3E50"), 6)
    rrect(c, hx - 170 * s, hy - 135 * s, 340 * s, 34 * s, 10 * s); fill_out(c, rgb("1F2D3A"), 6)
    star(c, hx, hy - 162 * s, 22 * s, 0, GOLD)


# ------------------------------------------------------------------ Esszimmer
def dining_bg(c, t, cold=0.0):
    wall = lerp_c(rgb("F4D6A0"), rgb("9AA6C2"), cold)
    c.new_path(); c.rectangle(-700, -700, W + 1400, H + 1400); c.set_source_rgb(*wall); c.fill()
    for x in range(-600, W + 600, 90):
        c.rectangle(x, -700, 30, FLOOR + 700); c.set_source_rgba(1, 1, 1, 0.12); c.fill()
    # Lampe
    line(c, [(540, -200), (540, 560)], 6)
    c.new_path(); c.move_to(440, 640); c.line_to(640, 640); c.line_to(580, 560); c.line_to(500, 560); c.close_path(); fill_out(c, rgb("E07A5F"), 6)
    g = cairo.RadialGradient(540, 700, 20, 540, 900, 600)
    g.add_color_stop_rgba(0, 1, 0.95, 0.7, 0.35 * (1 - cold)); g.add_color_stop_rgba(1, 1, 0.95, 0.7, 0)
    c.set_source(g); c.paint()
    ground(c, lerp_c(rgb("B5835A"), rgb("6E6A7A"), cold))


def family_photo(c, x, y, s, bob_a=1.0):
    c.save(); c.translate(x, y); c.scale(s, s)
    rrect(c, -170, -130, 340, 260, 10); fill_out(c, WOOD2, 8)
    rrect(c, -145, -105, 290, 210, 6); fill_out(c, rgb("BFE3FF"), 5)
    pm = mama(x=-50, y=100, s=0.27, mouth="smile", happy=True)
    draw_mama(c, pm)
    if bob_a > 0:
        pb = bob(x=60, y=100, s=0.22, mouth="grin", ma=0.8, happy=True)
        c.push_group(); draw_bob(c, pb); c.pop_group_to_source(); c.paint_with_alpha(bob_a)
    c.restore()


def plate(c, x, y, s=1.0, food=True):
    c.save(); c.translate(x, y); c.scale(s, s)
    c.new_path(); c.save(); c.scale(1, 0.32); c.arc(0, 0, 120, 0, 2 * math.pi); c.restore(); fill_out(c, WHITE, 6)
    c.new_path(); c.save(); c.scale(1, 0.32); c.arc(0, 0, 80, 0, 2 * math.pi); c.restore(); c.set_source_rgba(0, 0, 0, 0.08); c.fill()
    if food:
        for k, col in enumerate((rgb("F2CC8F"), rgb("81B29A"), rgb("E07A5F"))):
            c.new_path(); c.arc(-40 + k * 40, -14, 26, math.pi, 2 * math.pi); fill_out(c, col, 4)
    c.restore()


# ------------------------------------------------------------------ Bücherei
def library_bg(c, t, dim=0.0):
    c.new_path(); c.rectangle(-700, -700, W + 1400, H + 1400); c.set_source_rgb(*lerp_c(rgb("5A3E2B"), rgb("2B1D14"), dim)); c.fill()
    r = random.Random(4)
    for sx in (-120, 330, 780, 1230):
        rrect(c, sx - 200, 80, 400, FLOOR - 80, 6); fill_out(c, WOOD, 8)
        for sy in range(200, FLOOR - 60, 210):
            x = sx - 180
            while x < sx + 170:
                bw = r.uniform(26, 48); bh = r.uniform(120, 175)
                rrect(c, x, sy + 175 - bh, bw, bh, 4); fill_out(c, BOOKC[r.randrange(7)], 4)
                x += bw + 3
            rrect(c, sx - 200, sy + 175, 400, 24, 2); fill_out(c, WOOD2, 5)
    # Leiter
    c.save(); c.translate(980, FLOOR); c.rotate(0.18)
    for sg in (-1, 1):
        line(c, [(sg * 60, 0), (sg * 60, -1100)], 16, rgb("C8A26B"))
    for k in range(9):
        line(c, [(-60, -80 - k * 120), (60, -80 - k * 120)], 12, rgb("C8A26B"))
    c.restore()
    ground(c, rgb("6B3F2A"))
    # Staub im Licht
    for k in range(30):
        px = (k * 97 + t * 20) % 1100; py = 300 + (k * 211 + t * 35 * (1 + k % 3)) % 1100
        c.new_path(); c.arc(px, py, 3 + k % 3, 0, 2 * math.pi); c.set_source_rgba(1, 0.95, 0.75, 0.35); c.fill()


def magic_book(c, x, y, s, open_=0.0, glow=1.0, t=0.0, page=None):
    if s <= 0.01:
        return
    c.save(); c.translate(x, y); c.scale(s, s)
    if glow > 0:
        g = cairo.RadialGradient(0, 0, 20, 0, 0, 420)
        g.add_color_stop_rgba(0, 0.75, 0.5, 1, 0.55 * glow * (0.8 + 0.2 * math.sin(t * 5))); g.add_color_stop_rgba(1, 0.75, 0.5, 1, 0)
        c.set_source(g); c.arc(0, 0, 420, 0, 2 * math.pi); c.fill()
    if open_ < 0.5:
        rrect(c, -170, -220, 340, 440, 20); fill_out(c, rgb("5B2A86"), 9)
        rrect(c, -140, -190, 280, 380, 12); c.set_source_rgba(1, 0.85, 0.3, 0.9); c.set_line_width(6); c.stroke()
        text_out(c, "DER FLUCH", 0, -60, 44, GOLD, sw=6)
        text_out(c, "DES", 0, 0, 40, GOLD, sw=6)
        text_out(c, "NIESENS", 0, 60, 50, GOLD, sw=6)
        for k in range(4):
            c.new_path(); c.arc(-120 + k * 80, 150 + (k % 2) * 20, 14, 0, 2 * math.pi); c.set_source_rgba(0.85, 0.8, 0.7, 0.5); c.fill()
    else:
        for sg in (-1, 1):
            c.new_path(); c.move_to(0, -200); c.curve_to(sg * 100, -225, sg * 220, -220, sg * 270, -200); c.line_to(sg * 270, 190)
            c.curve_to(sg * 220, 170, sg * 100, 175, 0, 200); c.close_path(); fill_out(c, rgb("F6EBC8"), 8)
        if page:
            page(c)
    c.restore()


def laugh_face(c, x, y, r, k=1.0, t=0.0):
    if k <= 0.01:
        return
    c.save(); c.translate(x, y); c.scale(k, k)
    c.new_path(); c.arc(0, 0, r, 0, 2 * math.pi); fill_out(c, YEL, 5)
    for sg in (-1, 1):
        c.new_path(); c.arc(sg * r * 0.35, -r * 0.2, r * 0.22, math.pi * 1.15, math.pi * 1.85); c.set_source_rgb(*OUT); c.set_line_width(5); c.stroke()
    c.new_path(); c.move_to(-r * 0.5, r * 0.15); c.line_to(r * 0.5, r * 0.15); c.arc(0, r * 0.15, r * 0.5, 0, math.pi); c.close_path(); fill_out(c, rgb("7A1530"), 4)
    c.restore()


# ------------------------------------------------------------------ Aula
def hall_bg(c, t, lights=1.0):
    c.new_path(); c.rectangle(-700, -700, W + 1400, H + 1400); c.set_source_rgb(*rgb("2D2A4A")); c.fill()
    # Bühne
    rrect(c, -200, FLOOR - 60, W + 400, 120, 4); fill_out(c, rgb("7A4E33"), 8)
    for sg in (-1, 1):
        c.new_path(); c.move_to(540 + sg * 900, -200); c.line_to(540 + sg * 420, -200)
        c.curve_to(540 + sg * 460, 400, 540 + sg * 400, 900, 540 + sg * 460, FLOOR - 60); c.line_to(540 + sg * 900, FLOOR - 60); c.close_path()
        fill_out(c, rgb("1F6F8B"), 8)
    rrect(c, -200, 240, W + 400, 90, 0); fill_out(c, rgb("1F6F8B"), 8)
    text_out(c, "SCHULAULA", 540, 305, 54, YEL, sw=6)
    if lights > 0:
        g = cairo.RadialGradient(540, 1200, 50, 540, 1200, 700)
        g.add_color_stop_rgba(0, 1, 0.95, 0.75, 0.35 * lights); g.add_color_stop_rgba(1, 1, 0.95, 0.75, 0)
        c.set_source(g); c.paint()
    ground(c, rgb("3A2F4F"), FLOOR + 60)


def mic(c, x, y, s=1.0):
    c.save(); c.translate(x, y); c.scale(s, s)
    line(c, [(0, 0), (0, -420)], 12, GREY)
    line(c, [(-80, 0), (80, 0)], 14, GREY)
    rrect(c, -26, -500, 52, 90, 24); fill_out(c, rgb("333344"), 6)
    c.restore()


CROWD = [TOM, ALI, KEV, BLUE, RED, rgb("43AA8B"), PINK]


def crowd_row(c, t, y, laugh=0.0, seed=0, n=6, x0=60, dx=190):
    for k in range(n):
        x = x0 + k * dx
        jy = -abs(math.sin(t * 10 + k + seed)) * 40 * laugh
        p = bob(x=x, y=y + jy, s=0.42, body=CROWD[(k + seed) % len(CROWD)], mouth="grin" if laugh > 0.3 else "smile", ma=1.2,
                happy=laugh > 0.3, look=(0, -0.4), arm_l=-0.4 - 2.0 * laugh, arm_r=0.4 + 2.0 * laugh, cap=(k + seed) % 4 == 2)
        draw_bob(c, p)


def counter_badge(c, x, y, n, k):
    if k <= 0.01:
        return
    c.save(); c.translate(x, y); c.scale(k, k)
    c.new_path(); c.arc(0, 0, 95, 0, 2 * math.pi); fill_out(c, YEL, 9)
    text_out(c, f"{n}/3", 0, 28, 80, OUT, sw=1)
    c.restore()


# ------------------------------------------------------------------ captions
CAPTIONS_RAW = [
    "Was wäre, wenn du *unsichtbar* wirst – aber *eine* Person sieht dich *trotzdem?*",
    "Bob *niest* im Bus… und – *puff!* – er ist *verschwunden!*",
    "Der Busfahrer schreit: *„Ein* *Geist!“* – alle rennen *raus!*",
    "*„Ich* *bin* *unsichtbar!* Jetzt kann ich *alles* machen!“",
    "Er tanzt im *Museum* auf dem *Thron* des Königs – keiner merkt's!",
    "*„Bob?* Warum tanzt du auf dem Thron?“ Es ist *Lena!*",
    "*Lena* ist die *Einzige* auf der Welt, die ihn noch *sieht.*",
    "Mama deckt nur *einen* *Teller.* Sie weiß nicht mehr, dass sie einen *Sohn* hat.",
    "Bob *weint* in sein Kissen. Unsichtbar ist *gar* *nicht* *lustig.*",
    "In der Bücherei: *„Der* *Fluch* *des* *Niesens“.*",
    "Nur wenn *dreimal* laut über dich *gelacht* wird, kommst du *zurück.*",
    "Lena erzählt der *ganzen* *Schule* Bobs *peinlichste* *Geschichte!*",
    "*1. Lachen:* die *Füße!* *2. Lachen:* der *Bauch!*",
    "*3. Lachen:* sein *Kopf!* *Bob* *ist* *zurück!*",
    "Mama drückt ihn *ganz* *fest* – Bob umarmt *Lena!*",
    "Doch dann *niest* Lena… *puff* – jetzt ist *SIE* *weg!*",
    "Und Bob? Er ist der *Einzige,* der sie noch *sehen* kann.",
]
CAPTIONS = [(ST[i], ST[i + 1], txt) for i, txt in enumerate(CAPTIONS_RAW)]
IMPACTS = []
LAB = []


# ------------------------------------------------------------------ scenes
def S0(t, u, d):
    """Hook: Bob halb unsichtbar, Leute laufen durch ihn – Lena zeigt auf ihn."""
    w, ui = [], []
    w.append(lambda c: museum_bg(c, t))
    fade_k = eo(prog(u, 0.3, 1.6))
    p = bob(x=540, s=0.72, look=(0.6, 0), mouth="o", ma=1.4, es=1.5, brow=0.8, arm_l=-2.4, arm_r=-0.3 + 0.4 * math.sin(t * 6))
    w.append(lambda c: ghost(c, p, 1.0, t, feat=lerp(1.0, 0.28, fade_k)) if fade_k > 0 else draw_bob(c, p))
    if fade_k < 1:
        w.append(lambda c: (c.push_group(), draw_bob(c, p), c.pop_group_to_source(), c.paint_with_alpha(1 - fade_k)))
    # Passant läuft durch ihn hindurch
    px = lerp(-200, 1300, prog(u, 0.6, d))
    pp = bob(x=px, s=0.6, body=TOM, look=(1, 0), mouth="smile")
    walk(pp, u, 12, 0.35)
    w.append(X(pp))
    lk = prog(u, V(0, 2.9), V(0, 3.3))
    pl = lena(x=900, s=0.6, mirror=True, look=(-1, 0), mouth="o" if lk > 0 else "smile", ma=1.3, es=1.0 + 0.5 * lk, arm_r=lerp(0.2, 1.7, eo(lk)))
    w.append(X(pl))
    if lk > 0:
        ui.append(lambda c: say(c, 820, 880, ["Ich seh", "dich!"], pop_in(u, V(0, 3.0)) * 1.25, tail=(0.2, 1), size=62, col=rgb("FFF3B0")))
    LAB.append(lambda c: wobble_text(c, "UNSICHTBAR?!", 540, 1730, 120 * eback(prog(u, 0.05, 0.35)), rgb("9FE3FF"), t, sw=16))
    return dict(world=w, ui=ui, cam=dict(z=1.12 - 0.12 * eo(prog(u, 0, d)), fx=600, fy=1080))


def S1(t, u, d):
    """Bus: Bob niest – puff – weg."""
    w, ui = [], []
    hat = V(1, 7.2); pf = V(1, 9.2)
    off = t * 260
    w.append(lambda c: bus_bg(c, t, off))
    w.append(lambda c: bus_seat(c, 330))
    w.append(lambda c: bus_seat(c, 760))
    bump = 6 * math.sin(t * 9)
    pre = u < hat
    p = bob(x=370, y=FLOOR - 120 + bump, s=0.55, sit=1.0, look=(0.3, -0.3), mouth="o" if pre else "grin", ma=0.6 + 0.6 * prog(u, hat - 0.9, hat),
            es=0.6 if (hat - 0.9 < u < hat) else 1.0, head_rot=-0.25 * prog(u, hat - 0.9, hat) + 0.45 * eo(prog(u, hat, hat + 0.15)) * (u < pf),
            arm_l=-0.6, arm_r=0.6)
    if u < pf:
        w.append(X(p))
    else:
        w.append(lambda c: ghost(c, p, clamp(prog(u, pf + 0.4, pf + 1.2)) * 0.6, t, glint=False))
    w.append(lambda c: draw_bob(c, bob(x=800, y=FLOOR - 120 + bump, s=0.5, sit=1.0, body=ALI, mouth="smile", look=(-1, 0), mirror=True,
                                         es=1.6 if u > pf else 1.0)))
    if u > hat:
        ui.append(lambda c: wobble_text(c, "HATSCHI!", 380, 820, 110 * pop_in(u, hat), WHITE, t, sw=14))
    ui.append(lambda c: puff_cloud(c, t, ST[1] + pf, 370, FLOOR - 400, 0.9))
    LAB.append(lambda c: text_out(c, "LINIE 7", 540, 1730, 100 * pop_in(u, 0.05), YEL, sw=14) if u < pf else
               wobble_text(c, "PUFF!", 540, 1730, 170 * eback(prog(u, pf, pf + 0.25)), WHITE, t, sw=18))
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[1] + pf, 0.2)],
                cam=dict(z=lerp(1.0, 1.35, eio(prog(u, 0.2, hat))) if u < pf else lerp(1.35, 1.05, eo(prog(u, pf, pf + 0.8))),
                         fx=lerp(540, 400, prog(u, 0, hat)), fy=lerp(1080, 1050, prog(u, 0, hat)), rot=0.02 * math.sin(u * 30) * (hat < u < hat + 0.4)))


def S2(t, u, d):
    """Busfahrer schreit 'Ein Geist!' – alle rennen raus."""
    w, ui = [], []
    gs = V(2, 12.4); rn = V(2, 14.6)
    w.append(lambda c: bus_bg(c, t, ST[2] * 260 + 260 * min(u, gs)))
    # Fahrer vorne links
    sc = u > gs
    pd = bob(x=260, s=0.62, body=rgb("34495E"), cap=True, look=(1, -0.1), mouth="o" if sc else "line", ma=1.8 if sc else 1, es=1.8 if sc else 1.0,
             brow=1.0 if sc else None, arm_l=-2.6 if sc else 1.0, arm_r=2.6 if sc else -1.0, sy=1 + 0.05 * math.sin(t * 40) * sc)
    w.append(X(pd))
    w.append(lambda c: wheel(c, 380, FLOOR - 420, 0.9, t * 0.5 + (8 * math.sin(t * 20) if sc else 0)))
    gp = bob(x=640, s=0.55, look=(-1, 0), mouth="o", ma=1.0, mirror=True)
    w.append(lambda c: ghost(c, gp, 0.7, t))
    # Fahrgäste rennen raus nach rechts
    for k, (col, x0) in enumerate(((ALI, 760), (TOM, 900), (KEV, 1020), (BLUE, 820))):
        q = prog(u, rn + k * 0.12, rn + k * 0.12 + 1.0)
        pp = bob(x=x0 + 800 * ei(q), s=0.5, body=col, look=(1, 0), mouth="o", ma=1.6, es=1.7, brow=1.0, arm_l=-2.5, arm_r=2.5, cap=col == KEV)
        if q > 0:
            walk(pp, u, 22, 0.6)
        w.append(X(pp))
    if sc:
        ui.append(lambda c: say(c, 330, 820, "EIN GEIST!", pop_in(u, gs) * 0.95, tail=(-0.2, 1), size=72))
    if u > rn:
        ui.append(lambda c: [wobble_text(c, "AAAH!", 700 + k * 150, 950 + (k % 2) * 90, 64 * pop_in(u, rn + k * 0.15), WHITE, t + k, sw=10) for k in range(3)])
    LAB.append(lambda c: wobble_text(c, "QUIETSCH!", 540, 1730, 120 * eback(prog(u, 0.05, 0.3)), YEL, t, sw=16) if u < rn else
               wobble_text(c, "PANIK!", 540, 1730, 160 * eback(prog(u, rn, rn + 0.25)), RED, t, sw=18))
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[2] + gs, 0.15)],
                cam=dict(z=1.05, fx=560, fy=1080, rot=0.025 * math.sin(u * 30) * (gs < u < gs + 0.8)))


def S3(t, u, d):
    """Bob jubelt im leeren Bus / auf der Straße."""
    w, ui = [], []
    ib = V(3, 17.6); al = V(3, 19.7)
    w.append(lambda c: bus_bg(c, t, ST[3] * 260))
    jump = abs(math.sin(t * 7)) * 120 * (u > ib)
    p = bob(x=540, y=FLOOR - jump, s=0.72, look=(0, -0.3), mouth="grin", ma=1.4, happy=u > ib + 0.4, arm_l=-2.7, arm_r=2.7, blush=0.4,
            leg_l=-0.4 * math.sin(t * 14), leg_r=0.4 * math.sin(t * 14))
    w.append(lambda c: ghost(c, p, 1.0, t, feat=0.4))
    ui.append(lambda c: [wobble_text(c, "HAHA", 540 + 300 * math.cos(j * 2.3 + t), 800 - 50 * j, 70 * pop_in(u, 0.1 + j * 0.25), YEL, t + j, sw=10) for j in range(3)])
    if u > al:
        for k, txt in enumerate(("Kino gratis!", "Keine Hausi!", "Eis futtern!")):
            ui.append((lambda k_, txt_: (lambda c: say(c, 260 + k_ * 280, 1050 + (k_ % 2) * 140, txt_, pop_in(u, al + k_ * 0.3) * 0.95, tail=(0, 1), size=56)))(k, txt))
    LAB.append(lambda c: wobble_text(c, "UNSICHTBAR!", 540, 1730, 140 * eback(prog(u, ib, ib + 0.25)), rgb("9FE3FF"), t, sw=16) if u > ib else
               wobble_text(c, "JUHUUU!", 540, 1730, 140 * eback(prog(u, 0.05, 0.3)), YEL, t, sw=16))
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[3] + ib, 0.15, (0.8, 0.95, 1))], cam=dict(z=1.0, fx=540, fy=1050))


def S4(t, u, d):
    """Museum: Bob tanzt auf dem Thron, Wachmann merkt nichts."""
    w, ui = [], []
    kn = V(4, 24.0)
    w.append(lambda c: museum_bg(c, t))
    w.append(lambda c: throne(c, 560, FLOOR - 40, 1.0))
    dance = math.sin(t * 9)
    p = bob(x=560 + 40 * math.sin(t * 4.5), y=FLOOR - 280, s=0.5, look=(dance * 0.5, -0.2), mouth="grin", ma=1.2, happy=True,
            arm_l=-2.4 + 0.8 * dance, arm_r=2.4 + 0.8 * dance, leg_l=0.5 * dance, leg_r=-0.5 * dance, rot=0.12 * dance, lift=False)
    w.append(lambda c: ghost(c, p, 1.0, t, feat=0.35))
    from bob10 import crown
    hx, hy = head_pos(p)
    ui.append(lambda c: crown(c, hx, hy - 160 * 0.5, 0.75))
    w.append(lambda c: guard(c, 150, t, 0.55, look=(1, 0) if u < kn else (0.2 * math.sin(t * 3), 0), mouth="line" if u < kn else "smile", es=0.9))
    ui.append(lambda c: [B.text_out(c, "♪", 380 + 340 * k + 30 * math.sin(t * 3 + k), 900 - ((t * 120 + k * 90) % 300), 80, YEL, 0.9, sw=6) for k in range(2)])
    if u > kn:
        ui.append(lambda c: say(c, 250, 900, ["Alles", "ruhig hier."], pop_in(u, kn) * 1.15, tail=(-0.3, 1), size=54))
    LAB.append(lambda c: wobble_text(c, "THRONTANZ!", 540, 1730, 130 * eback(prog(u, 0.05, 0.3)), GOLD, t, sw=16) if u < kn else
               wobble_text(c, "KEINER MERKT'S!", 540, 1730, 115 * eback(prog(u, kn, kn + 0.25)), rgb("9FE3FF"), t, sw=16))
    return dict(world=w, ui=ui, cam=dict(z=1.0 + 0.08 * eio(prog(u, 0, d)), fx=520, fy=1060))


def S5(t, u, d):
    """'Bob? Warum tanzt du auf dem Thron?' – Lena!"""
    w, ui = [], []
    bq = V(5, 26.9); le = V(5, 29.4)
    w.append(lambda c: museum_bg(c, t))
    w.append(lambda c: throne(c, 380, FLOOR - 40, 0.9))
    froz = u > bq
    p = bob(x=380, y=FLOOR - 250, s=0.46, look=(1, 0), mouth="o" if froz else "grin", ma=1.4, es=1.7 if froz else 1.0, brow=0.9 if froz else None,
            arm_l=-2.4, arm_r=2.4 if not froz else 1.8, happy=not froz)
    w.append(lambda c: ghost(c, p, 1.0, t, feat=0.4))
    lx = lerp(1250, 850, eo(prog(u, 0.0, bq)))
    pl = lena(x=lx, s=0.62, mirror=True, look=(-1, -0.3), mouth="o" if u < le else "grin", ma=1.0, arm_r=1.5 if froz else 0.2, arm_l=-0.3,
              brow=-0.3 if froz else None)
    if u < bq:
        walk(pl, u, 12, 0.35)
    w.append(X(pl))
    if froz:
        ui.append(lambda c: say(c, 700, 840, ["Bob? Warum tanzt", "du auf dem Thron?"], pop_in(u, bq) * 1.1, tail=(0.3, 1), size=56, col=rgb("FFF3B0")))
        ui.append(lambda c: wobble_text(c, "?!", 480, 1080, 110 * pop_in(u, bq + 0.3), WHITE, t, sw=12))
    if u > le:
        ui.append(lambda c: (lambda q: (c.new_path(), c.arc(850, FLOOR - 380, 260, 0, 2 * math.pi), c.set_source_rgba(1, 0.9, 0.3, 0.6 * q), c.set_line_width(14), c.stroke()))(pop_in(u, le)))
    LAB.append(lambda c: wobble_text(c, "ERWISCHT!", 540, 1730, 140 * eback(prog(u, bq, bq + 0.25)), RED, t, sw=16) if bq < u < le else
               (wobble_text(c, "LENA!", 540, 1730, 160 * eback(prog(u, le, le + 0.25)), LENA, t, sw=18) if u >= le else None))
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[5] + bq, 0.15)],
                cam=dict(z=lerp(1.0, 1.2, eio(prog(u, le, le + 0.6))), fx=lerp(560, 800, eio(prog(u, le, le + 0.6))), fy=lerp(1080, 1050, prog(u, 0, d))))


def S6(t, u, d):
    """Nur Lena sieht ihn – Spotlight, alle anderen schauen durch."""
    w, ui = [], []
    w.append(lambda c: museum_bg(c, t))
    w.append(lambda c: c.paint_with_alpha(0) or (c.set_source_rgba(0, 0, 0.08, 0.55), c.paint()))
    for k, (x, col) in enumerate(((140, TOM), (950, ALI))):
        w.append((lambda x_, col_, k_: (lambda c: draw_bob(c, bob(x=x_, s=0.5, body=col_, look=(0.8 * math.sin(t * 2 + k_), 0), mouth="line", es=0.9,
                                                               mirror=x_ > 540, cap=k_ == 0))))(x, col, k))
    for x in (360, 720):
        g_x = x
        w.append((lambda gx: (lambda c: (lambda g: (g.add_color_stop_rgba(0, 1, 0.95, 0.7, 0.5), g.add_color_stop_rgba(1, 1, 0.95, 0.7, 0),
                                                    c.set_source(g), c.paint()))(cairo.RadialGradient(gx, 1250, 30, gx, 1250, 420))))(g_x))
    p = bob(x=720, s=0.6, mirror=True, look=(-1, 0), mouth="smile", ma=0.8, blush=0.4, arm_l=-0.3, arm_r=0.5)
    w.append(lambda c: ghost(c, p, 1.0, t, feat=0.45))
    pl = lena(x=360, s=0.6, look=(1, 0), mouth="smile", ma=1.0, blush=0.5, arm_r=1.2)
    w.append(X(pl))
    # Blick-Linie
    ui.append(lambda c: [heart(c, lerp(430, 650, ((t * 0.6 + k / 3) % 1)), 950 - 40 * math.sin(((t * 0.6 + k / 3) % 1) * math.pi), 0.8, PINK,
                               math.sin(((t * 0.6 + k / 3) % 1) * math.pi)) for k in range(3)])
    ui.append(lambda c: text_out(c, "?", 140, 1000, 90 * pop_in(u, 0.6), WHITE, sw=8))
    ui.append(lambda c: text_out(c, "?", 950, 1000, 90 * pop_in(u, 0.9), WHITE, sw=8))
    LAB.append(lambda c: wobble_text(c, "NUR SIE!", 540, 1730, 150 * eback(prog(u, 0.05, 0.3)), LENA, t, sw=18))
    return dict(world=w, ui=ui, cam=dict(z=1.05 + 0.08 * eio(prog(u, 0, d)), fx=540, fy=1080))


def S7(t, u, d):
    """Mama deckt nur einen Teller, Bob verschwindet aus dem Foto."""
    w, ui = [], []
    tl = V(7, 36.4); sn = V(7, 37.2)
    w.append(lambda c: dining_bg(c, t, 0.0))
    w.append(lambda c: family_photo(c, 830, 700, 1.0, 1 - clamp(prog(u, sn, sn + 1.2))))
    pm = mama(x=lerp(180, 300, eo(prog(u, 0, tl))), s=0.62, look=(1, 0.3), mouth="smile", ma=0.8, arm_r=1.4, arm_l=-0.2)
    if u < tl:
        walk(pm, u, 10, 0.3)
    w.append(M(pm))
    w.append(lambda c: table(c, 640, 600, FLOOR - 330))
    w.append(lambda c: plate(c, 520, FLOOR - 340, 0.9))
    if u > tl:
        ui.append(lambda c: (c.new_path(), c.arc(760, FLOOR - 345, 70, 0, 2 * math.pi), c.set_source_rgba(*RED, 0.8 * pop_in(u, tl)), c.set_line_width(10), c.stroke(),
                             text_out(c, "?", 760, FLOOR - 325, 80 * pop_in(u, tl), RED, sw=8)))
    gp = bob(x=900, s=0.55, mirror=True, look=(-1, 0), mouth="frown", ma=1.0, es=1.3, brow=-0.6, arm_l=-0.2, arm_r=1.5)
    w.append(lambda c: ghost(c, gp, 1.0, t, feat=0.4))
    if u > sn:
        ui.append(lambda c: say(c, 470, 880, ["Ich hab", "keinen Sohn."], pop_in(u, sn) * 1.15, tail=(-0.3, 1), size=58))
    LAB.append(lambda c: text_out(c, "NUR 1 TELLER…", 540, 1730, 110 * pop_in(u, tl), WHITE, sw=14) if u < sn else
               wobble_text(c, "VERGESSEN?!", 540, 1730, 140 * eback(prog(u, sn, sn + 0.25)), TEAR, t, sw=16))
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0, 0, 0.12), 0.5 * prog(u, sn, d))],
                cam=dict(z=lerp(1.0, 1.12, eio(prog(u, sn, d))), fx=lerp(540, 720, eio(prog(u, sn, d))), fy=lerp(1080, 900, eio(prog(u, sn, d)))))


def S8(t, u, d):
    """Bob weint ins Kissen."""
    w, ui = [], []
    w.append(lambda c: kidroom(c, t, 0.55))
    w.append(lambda c: kbed(c, 540, 0.0, t, 0.6))
    sob = 1 + 0.06 * math.sin(t * 16)
    p = bob(x=600, y=FLOOR - 300, s=0.55, rot=-1.4, look=(0, 0.5), mouth="cry", ma=1.0, tears=1.0, tt=t, sy=sob, brow=-0.8)
    w.append(lambda c: ghost(c, p, 1.0, t, feat=0.75, glint=False))
    w.append(lambda c: kblanket(c, 540, 0.0, t))
    ui.append(lambda c: [c.new_path() or c.arc(300 + k * 70 + 10 * math.sin(t * 3 + k), 1180 + ((t * 120 + k * 60) % 220), 14, 0, 2 * math.pi) or
                         c.set_source_rgba(*TEAR, 0.8) or c.fill() for k in range(5)])
    ui.append(lambda c: (c.new_path(), c.arc(880, 760, 70, 0, 2 * math.pi), c.set_source_rgba(0.6, 0.7, 0.9, 0.5), c.fill()))
    LAB.append(lambda c: wobble_text(c, "SCHLUCHZ…", 540, 1730, 130 * eback(prog(u, 0.05, 0.3)), TEAR, t, sw=16) if u < V(8, 41.3) else
               wobble_text(c, "NICHT LUSTIG.", 540, 1730, 120 * eback(prog(u, V(8, 41.3), V(8, 41.3) + 0.25)), GREY, t, sw=16))
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0, 0, 0.15), 0.6)],
                cam=dict(z=1.15 + 0.1 * eio(prog(u, 0, d)), fx=560, fy=1120))


def S9(t, u, d):
    """Bücherei: Lena findet das Fluch-Buch."""
    w, ui = [], []
    bk = V(9, 47.3); fl = V(9, 48.0)
    w.append(lambda c: library_bg(c, t, 0.2))
    q = eo(prog(u, 0.0, 1.4))
    pl = lena(x=lerp(-120, 320, q), s=0.6, look=(1, -0.5 if u < bk else 0), mouth="o" if u > fl else "smile", ma=1.2, es=1.4 if u > fl else 1.0,
              arm_r=1.6 if u > bk else 0.2, arm_l=-0.3)
    if u < 1.4:
        walk(pl, u, 12, 0.35)
    w.append(X(pl))
    gp = bob(x=lerp(-280, 150, q), s=0.52, look=(1, 0), mouth="o", ma=0.8)
    if u < 1.4:
        walk(gp, u, 12, 0.35)
    w.append(lambda c: ghost(c, gp, 1.0, t, feat=0.4))
    by = lerp(-200, 1050, eback(prog(u, bk - 0.5, bk)))
    ui.append(lambda c: magic_book(c, 720, by, 0.95, 0.0, clamp(prog(u, bk, fl)), t))
    if u > fl:
        ui.append(lambda c: [sparkle(c, 720 + 300 * math.cos(t * 2 + k * 1.6), 1050 + 300 * math.sin(t * 2 + k * 1.6), 26) for k in range(4)])
    LAB.append(lambda c: text_out(c, "BÜCHEREI", 540, 1730, 110 * pop_in(u, 0.05), rgb("C8A26B"), sw=14) if u < fl else
               wobble_text(c, "DER FLUCH!", 540, 1730, 150 * eback(prog(u, fl, fl + 0.25)), rgb("C9A0FF"), t, sw=18))
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[9] + bk, 0.2, (0.85, 0.7, 1))],
                cam=dict(z=lerp(1.0, 1.15, eio(prog(u, bk, d))), fx=lerp(540, 640, eio(prog(u, bk, d))), fy=1080))


def S10(t, u, d):
    """Buchseite: 3× lachen."""
    w, ui = [], []
    dm = V(10, 51.6); zu = V(10, 54.1)
    w.append(lambda c: library_bg(c, t, 0.6))

    def page(c):
        text_out(c, "3×", -135, -60, 110, RED, sw=8)
        text_out(c, "LACHEN", -135, 40, 54, OUT, sw=2)
        for k in range(3):
            laugh_face(c, 135, -120 + k * 120, 46, pop_in(u, dm + k * 0.3), t)
        if u > zu:
            text_out(c, "= ZURÜCK!", 0, 165, 46, GREEN, sw=5)
    ui.append(lambda c: magic_book(c, 540, 1080, 1.55, 1.0 if u > 0.4 else 0.0, 0.8, t, page))
    if u < 0.4:
        ui.append(lambda c: magic_book(c, 540, 1080, 1.4, 0.0, 1.0, t))
    LAB.append(lambda c: wobble_text(c, "3× LACHEN!", 540, 1730, 140 * eback(prog(u, dm, dm + 0.25)), YEL, t, sw=18) if u > dm else
               text_out(c, "DARIN STEHT…", 540, 1730, 100 * pop_in(u, 0.05), rgb("C9A0FF"), sw=14))
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[10] + 0.4, 0.2, (1, 0.95, 0.8))],
                cam=dict(z=1.0 + 0.06 * eio(prog(u, 0, d)), fx=540, fy=1080))


def S11(t, u, d):
    """Aula: Lena erzählt Bobs peinlichste Geschichte."""
    w, ui = [], []
    pe = V(11, 57.4)
    w.append(lambda c: hall_bg(c, t, 1.0))
    w.append(lambda c: mic(c, 600, FLOOR - 60, 0.9))
    pl = lena(x=480, y=FLOOR - 60, s=0.6, look=(0.3, 0.3), mouth="grin" if u > pe else "o", ma=1.0 + 0.3 * abs(math.sin(t * 14)), arm_r=1.4, arm_l=-1.8 + 0.5 * math.sin(t * 5))
    w.append(X(pl))
    gp = bob(x=850, y=FLOOR - 60, s=0.5, mirror=True, look=(-1, 0), mouth="o", ma=1.4, es=1.6, brow=1.0, arm_l=-2.5, arm_r=2.5, blush=1.0)
    w.append(lambda c: ghost(c, gp, 1.0, t, feat=0.45))
    w.append(lambda c: crowd_row(c, t, FLOOR + 330, 0.0, 0))
    if u > pe:
        ui.append(lambda c: say(c, 520, 900, ["…Bob hat in der", "Badewanne geweint,", "weil die Ente weg war!"], pop_in(u, pe) * 1.0, tail=(-0.1, 1), size=56, col=rgb("FFF3B0")))
        ui.append(lambda c: wobble_text(c, "NEEEIN!", 850, 960, 70 * pop_in(u, pe + 0.4), RED, t, sw=10))
    LAB.append(lambda c: text_out(c, "VOR DER GANZEN SCHULE!", 540, 1730, 80 * pop_in(u, 0.05), WHITE, sw=12) if u < pe else
               wobble_text(c, "PEINLICH!", 540, 1730, 160 * eback(prog(u, pe, pe + 0.25)), PINK, t, sw=18))
    return dict(world=w, ui=ui, cam=dict(z=lerp(1.1, 1.0, eo(prog(u, 0, 1.2))), fx=600, fy=1150))


def S12(t, u, d):
    """Erstes Lachen: Füße; zweites: Bauch."""
    w, ui = [], []
    l1 = V(12, 59.4); l2 = V(12, 61.5)
    w.append(lambda c: hall_bg(c, t, 1.0))
    p = bob(x=540, y=FLOOR - 60, s=0.68, look=(0, 0.6 if u < l2 else 0.3), mouth="o", ma=1.2, es=1.5, arm_l=-0.6, arm_r=0.6)
    s = p["s"]
    sb = None
    if u > l1:
        sb = FLOOR - 60 - lerp(0, 130, eo(prog(u, l1, l1 + 0.4))) * s
    if u > l2:
        sb = FLOOR - 60 - lerp(130, 380, eo(prog(u, l2, l2 + 0.4))) * s
    w.append(lambda c: ghost(c, p, 1.0, t, solid_below=sb, feat=0.4))
    lg = max(clamp(1 - (u - l1) / 1.2) if u > l1 else 0, clamp(1 - (u - l2) / 1.2) if u > l2 else 0)
    w.append(lambda c: crowd_row(c, t, FLOOR + 330, 1.0 if u > l1 else 0.0, 1))
    BADGE = lambda c: counter_badge(c, 940, 640, 1 if u < l2 else 2, pop_in(u, l1))
    for j, ll in enumerate((l1, l2)):
        if u > ll:
            ui.append((lambda ll_, j_: (lambda c: [wobble_text(c, "HAHA!", 170 + k * 740, 1150 - j_ * 110, 70 * pop_in(u, ll_ + k * 0.1), YEL, t + k, sw=10) for k in range(2)]))(ll, j))
    LAB.append(lambda c: (wobble_text(c, "DIE FÜSSE!", 540, 1730, 140 * eback(prog(u, l1, l1 + 0.25)), YEL, t, sw=16) if u < l2 else
                          wobble_text(c, "DER BAUCH!", 540, 1730, 140 * eback(prog(u, l2, l2 + 0.25)), RED, t, sw=16)) if u > l1 else
               text_out(c, "LACHT!", 540, 1730, 120 * pop_in(u, 0.05), WHITE, sw=14))
    return dict(world=w, ui=ui, post=[BADGE, lambda c: flash(c, t, ST[12] + l1, 0.12, (1, 1, 0.8)), lambda c: flash(c, t, ST[12] + l2, 0.12, (1, 1, 0.8))],
                cam=dict(z=1.12, fx=540, fy=lerp(1250, 1100, prog(u, 0, d))))


def S13(t, u, d):
    """Drittes Lachen: der Kopf – Bob ist zurück!"""
    w, ui = [], []
    l3 = V(13, 64.0); bz = V(13, 65.7)
    w.append(lambda c: hall_bg(c, t, 1.0 + 0.3 * (u > l3)))
    back = u > l3
    p = bob(x=540, y=FLOOR - 60, s=0.68, look=(0, -0.2), mouth="grin" if u > bz else "o", ma=1.3, es=1.0 if u > bz else 1.6, happy=u > bz + 0.3,
            arm_l=-2.7 if u > bz else -0.6, arm_r=2.7 if u > bz else 0.6, blush=0.4)
    s = p["s"]
    sb = FLOOR - 60 - lerp(380, 720, eo(prog(u, l3, l3 + 0.5))) * s
    if u < l3 + 0.5:
        w.append(lambda c: ghost(c, p, 1.0, t, solid_below=sb, feat=0.4))
    else:
        w.append(X(p))
    w.append(lambda c: crowd_row(c, t, FLOOR + 330, 1.0, 2))
    BADGE = (lambda c: counter_badge(c, 940, 640, 3 if back else 2, 1.0 + 0.25 * eback(prog(u, l3, l3 + 0.3)) * (1 - prog(u, l3 + 0.3, l3 + 0.6))))
    if back:
        ui.append(lambda c: confetti(c, t, ST[13] + bz))
        ui.append(lambda c: [sparkle(c, 540 + 330 * math.cos(t * 3 + k * 1.25), 1050 + 330 * math.sin(t * 3 + k * 1.25), 30) for k in range(5)])
    LAB.append(lambda c: wobble_text(c, "DER KOPF!", 540, 1730, 150 * eback(prog(u, l3, l3 + 0.25)), YEL, t, sw=18) if l3 < u < bz else
               (wobble_text(c, "BOB IST ZURÜCK!", 540, 1730, 115 * eback(prog(u, bz, bz + 0.25)), GREEN, t, sw=16) if u >= bz else
                text_out(c, "NOCH EINMAL…", 540, 1730, 100 * pop_in(u, 0.05), WHITE, sw=14)))
    return dict(world=w, ui=ui, post=[BADGE, lambda c: flash(c, t, ST[13] + l3 + 0.4, 0.25, (1, 1, 0.85))],
                cam=dict(z=lerp(1.25, 1.0, eo(prog(u, l3, bz))), fx=540, fy=lerp(950, 1100, eo(prog(u, l3, bz)))))


def S14(t, u, d):
    """Gruppenumarmung."""
    w, ui = [], []
    um = V(14, 69.0)
    w.append(lambda c: hall_bg(c, t, 1.0))
    sq = 1 + 0.05 * math.sin(t * 10)
    pm = mama(x=lerp(-100, 300, eo(prog(u, 0, 0.6))), y=FLOOR - 60, s=0.62, look=(1, 0), mouth="grin", ma=1.0, happy=True, arm_r=1.9, arm_l=-0.4, blush=0.5)
    pb = bob(x=520, y=FLOOR - 60, s=0.58, look=(1 if u > um else -1, 0), mouth="grin", ma=1.2, happy=True, arm_l=-1.9, arm_r=1.9 if u > um else 0.3, blush=0.5, sx=sq)
    pl = lena(x=lerp(1250, 740, eo(prog(u, um - 0.8, um))), y=FLOOR - 60, s=0.6, mirror=True, look=(-1, 0), mouth="grin", ma=1.0, happy=u > um,
              arm_r=1.9 if u > um else 0.3, blush=0.6)
    w += [M(pm), X(pl), X(pb)]
    ui.append(lambda c: hearts_burst(c, t, ST[14] + 0.3, 420, 900, 10))
    if u > um:
        ui.append(lambda c: hearts_burst(c, t, ST[14] + um, 640, 850, 12, spread=420))
    ui.append(lambda c: [heart(c, 200 + k * 230, 760 + 20 * math.sin(t * 3 + k), 0.6 + 0.1 * math.sin(t * 5 + k), PINK, 0.8) for k in range(4)])
    LAB.append(lambda c: wobble_text(c, "DRÜCK!", 540, 1730, 150 * eback(prog(u, 0.05, 0.3)), PINK, t, sw=18) if u < um else
               wobble_text(c, "BESTE FREUNDIN!", 540, 1730, 115 * eback(prog(u, um, um + 0.25)), LENA, t, sw=16))
    return dict(world=w, ui=ui, cam=dict(z=1.05, fx=540, fy=1080))


def S15(t, u, d):
    """Lena niest – puff – sie ist weg."""
    w, ui = [], []
    ni = V(15, 72.0); pf = V(15, 73.0)
    w.append(lambda c: hall_bg(c, t, 1.0))
    pb = bob(x=320, y=FLOOR - 60, s=0.58, look=(1, 0), mouth="smile" if u < pf else "o", ma=1.5, es=1.0 if u < pf else 1.8, brow=1.0 if u > pf else None,
             arm_l=-0.3, arm_r=0.4 if u < pf else 2.6)
    w.append(X(pb))
    pl = lena(x=720, y=FLOOR - 60, s=0.6, mirror=True, look=(-0.3, -0.3), mouth="o", ma=0.6 + 0.6 * prog(u, ni - 0.6, ni), es=0.5 if ni - 0.7 < u < ni + 0.2 else 1.0,
              head_rot=-0.3 * prog(u, ni - 0.7, ni) + 0.5 * eo(prog(u, ni, ni + 0.15)) * (u < pf))
    if u < pf:
        w.append(X(pl))
    else:
        w.append(lambda c: ghost(c, pl, clamp(prog(u, pf + 0.4, pf + 1.3)) * 0.5, t, glint=False))
    if u > ni:
        ui.append(lambda c: wobble_text(c, "HATSCHI!", 720, 830, 110 * pop_in(u, ni), WHITE, t, sw=14))
    ui.append(lambda c: puff_cloud(c, t, ST[15] + pf, 720, FLOOR - 440, 0.95, (1, 0.95, 0.7)))
    LAB.append(lambda c: wobble_text(c, "OH NEIN…", 540, 1730, 130 * eback(prog(u, ni - 0.6, ni - 0.35)), WHITE, t, sw=16) if u < pf else
               wobble_text(c, "LENA IST WEG!", 540, 1730, 125 * eback(prog(u, pf, pf + 0.25)), RED, t, sw=16))
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[15] + pf, 0.2)],
                cam=dict(z=lerp(1.0, 1.3, eio(prog(u, 0.3, ni))) if u < pf else lerp(1.3, 1.0, eo(prog(u, pf, pf + 0.8))),
                         fx=lerp(540, 680, prog(u, 0, ni)) if u < pf else 540, fy=1060, rot=0.02 * math.sin(u * 30) * (pf < u < pf + 0.5)))


def S16(t, u, d):
    """Twist: Nur Bob sieht Lena – er zwinkert."""
    w, ui = [], []
    bo = V(16, 76.4); sh = V(16, 78.0)
    w.append(lambda c: hall_bg(c, t, 0.7))
    w.append(lambda c: (c.set_source_rgba(0, 0, 0.08, 0.4), c.paint()))
    g = lambda c: (lambda gg: (gg.add_color_stop_rgba(0, 1, 0.95, 0.7, 0.55), gg.add_color_stop_rgba(1, 1, 0.95, 0.7, 0), c.set_source(gg), c.paint()))(cairo.RadialGradient(540, 1200, 30, 540, 1200, 600))
    w.append(g)
    pm = mama(x=150, y=FLOOR - 60, s=0.55, look=(0.8 * math.sin(t * 2), 0), mouth="o", ma=0.8, es=1.2, arm_r=1.4)
    w.append(M(pm))
    pl = lena(x=720, y=FLOOR - 60, s=0.6, mirror=True, look=(-1, 0), mouth="smile", ma=0.9, arm_r=1.2 + 0.4 * math.sin(t * 6), blush=0.4)
    w.append(lambda c: ghost(c, pl, 1.0, t, feat=0.45))
    wink = u > sh
    pb = bob(x=430, y=FLOOR - 60, s=0.6, look=(1, 0) if not wink else (0, 0), mouth="smile" if not wink else "grin", ma=1.0, blush=0.5,
             blink=0.12 if wink and (u - sh) % 1.6 < 0.5 else 1.0, arm_r=1.3)
    w.append(X(pb))
    ui.append(lambda c: say(c, 200, 850, "Lena…?", pop_in(u, 0.3) * 1.1, tail=(0, 1), size=58))
    if u > bo:
        ui.append(lambda c: [heart(c, lerp(500, 680, ((t * 0.6 + k / 3) % 1)), 950 - 40 * math.sin(((t * 0.6 + k / 3) % 1) * math.pi), 0.8, PINK,
                                   math.sin(((t * 0.6 + k / 3) % 1) * math.pi)) for k in range(3)])
    LAB.append(lambda c: wobble_text(c, "WAAAS?!", 540, 1730, 160 * eback(prog(u, 0.05, 0.3)), YEL, t, sw=18) if u < bo else
               wobble_text(c, "NUR BOB SIEHT SIE!", 540, 1730, 100 * eback(prog(u, bo, bo + 0.25)), rgb("9FE3FF"), t, sw=16))
    return dict(world=w, ui=ui, cam=dict(z=lerp(1.0, 1.2, eio(prog(u, sh - 0.5, d))), fx=lerp(540, 470, eio(prog(u, sh - 0.5, d))), fy=lerp(1080, 1000, eio(prog(u, sh - 0.5, d)))))


def S17(t, u, d):
    w, ui = [], []
    schreib = V(17, 81.3)
    folge = V(17, 83.0)
    w.append(lambda c: museum_bg(c, t))
    kq = prog(u, 0, 0.3)

    def endcard(c):
        c.set_source_rgba(0.04, 0.04, 0.12, 0.75 * kq); c.paint()
        s1 = max(0.001, eback(prog(u, 0.05, 0.35)))
        text_out(c, "Was würdest du machen,", 540, 470, 64 * s1, WHITE)
        text_out(c, "wenn du", 540, 560, 64 * s1, WHITE)
        text_out(c, "UNSICHTBAR wärst?", 540, 690, 96 * s1, rgb("9FE3FF"), sw=18)
        s2 = max(0.001, eback(prog(u, 0.4, 0.7)))
        p = bob(x=400, y=1170, s=0.5 * s2, look=(1, -0.2), mouth="grin", ma=1.2, happy=True, arm_l=-2.0, arm_r=2.0, blush=0.4)
        draw_bob(c, p)
        pl = lena(x=700, y=1170, s=0.5 * s2, mirror=True, look=(-1, -0.2), mouth="grin", ma=1.0, happy=True, arm_l=-2.0, arm_r=2.0, blush=0.4)
        ghost(c, pl, 1.0, t, feat=0.5)
        s3 = max(0.001, eback(prog(u, schreib, schreib + 0.3)))
        text_out(c, "Schreib's in die Kommentare!", 540, 1290, 56 * s3, YEL)
        s4 = max(0.001, eback(prog(u, folge, folge + 0.3)))
        pul = 1 + 0.06 * math.sin(max(0, u - folge - 0.3) * 8)
        c.save(); c.translate(540, 1440); c.scale(s4 * pul, s4 * pul)
        rrect(c, -330, -75, 660, 150, 75); fill_out(c, RED, 8)
        c.restore()
        text_out(c, "+ Folge Bob", 540, 1465, 72 * s4 * pul, WHITE, sw=10)
    return dict(world=w, ui=ui, cam=dict(z=1.0), post=[endcard])


FNS = [S0, S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16, S17]
IMPACTS += [(VA(1, 9.2), 0.5), (VA(2, 12.4), 0.4), (VA(2, 14.6), 0.3), (VA(3, 17.6), 0.3), (VA(5, 26.9), 0.4), (VA(9, 47.3), 0.3),
            (VA(12, 59.4), 0.3), (VA(12, 61.5), 0.3), (VA(13, 64.0), 0.5), (VA(13, 65.7), 0.4), (VA(15, 73.0), 0.6), (ST[16] + 0.1, 0.3)]


def frame(ctx, t):
    B.CAPTIONS = CAPTIONS; B.IMPACTS[:] = IMPACTS
    LAB.clear()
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
    for f in r.get("top", []):
        f(ctx)
    for f in r.get("ui", []):
        f(ctx)
    ctx.restore()
    for f in r.get("post", []):
        f(ctx)
    for f in LAB:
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
        os.makedirs("stills30", exist_ok=True)
        for ts in sys.argv[2:]:
            render_png(float(ts), f"stills30/f_{float(ts):05.2f}.png")
    elif sys.argv[1] == "st":
        print(ST, DUR)
    else:
        render_range(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
