#!/usr/bin/env python3
"""Was wäre, wenn Weihnachtsgeschenke selbst entscheiden dürften, zu wem sie wollen? (>60 s)

Neu: Wohnzimmer mit Kamin, Socken und Weihnachtsbaum, Pendel-Wanduhr (18:00), Geschenke mit Augen + Beinen,
Geschenke-Armee in der Abendstadt, Kevins Villa mit goldenem Riesenbaum, Balkon, Lichterkette und Megafon,
Weihnachtsmarkt mit Buden und Lichterketten, Eisbahn, Lebkuchenstand mit fliegenden Lebkuchenherzen,
schmiedeeisernes Tor, zerknittertes Päckchen ohne Schleife, Schal, Preisschilder, Geschenke-Stampede,
Bobs Haus mit Kranz, leuchtendes Päckchen mit Mini-Weihnachtsmann, Zipfelmütze für Bob."""
import sys, os, math, random, subprocess
import cairo
import bob as B
from bob import (W, H, FPS, FLOOR, rgb, clamp, lerp, prog, eo, ei, eio, eback, bob, walk, draw_bob,
                 sparkle, heart, text_out, rrect, fill_out, line, background, head_pos, hearts_burst,
                 star, OUT, WHITE, YEL, GOLD, GREEN, GREY, RED, BLUE, PINK, TEAR, SKIN, FONT)
from bob12 import vignette, LENA, KEV
from bob13 import flash
from bob14 import say, pop_in, wobble_text
from bob25 import lerp_c
from bob35 import town, snowfall, sky, stars, room, lamp, puff, X, kev, WOOD, WOOD2, SNOW, SNOWS, NIGHT, ICEB, HOUSES

try:
    from vo36_segments import SEGS
except Exception:
    SEGS = [(i * 4.0, i * 4.0 + 3.8) for i in range(18)]

PADS = [0.5] * 17 + [1.8]
PADS[2] = 0.7; PADS[7] = 0.7; PADS[8] = 0.6; PADS[9] = 0.8; PADS[13] = 0.6; PADS[15] = 0.7; PADS[16] = 1.0
VO_DELAY = 0.05
ST = [0.0]
for (a, b), pd in zip(SEGS, PADS):
    ST.append(round(ST[-1] + (b - a) + pd, 2))
DUR = ST[-1]


def V(i, vt):
    return VO_DELAY + vt - SEGS[i][0]


def F(i, f):
    return VO_DELAY + f * (SEGS[i][1] - SEGS[i][0])


def VA(i, vt):
    return ST[i] + V(i, vt)


def FA(i, f):
    return ST[i] + F(i, f)


PINE = rgb("2E9D5A"); PINE2 = rgb("1F7A44"); GOLDT = rgb("FFC93C"); GOLDD = rgb("D99A1E")
GCOLS = [rgb("E53935"), rgb("1E88E5"), rgb("43A047"), rgb("8E24AA"), rgb("FB8C00"), rgb("00ACC1"), rgb("F06292")]
RIBS = [GOLD, WHITE, rgb("FFEB3B"), rgb("FF5252"), WHITE, rgb("FFD54F"), rgb("FFFFFF")]
BIGC = rgb("1E88E5"); BIGR = rgb("FFD54F")
CRUMP = rgb("B79B7A")
GINGER = rgb("C7834A")


# ------------------------------------------------------------------ Requisiten
def gift(c, x, y, w, h, col, rib=GOLD, t=0.0, legs=0.0, eyes=0.0, ph=None, look=(0, 0), blink=1.0, mouth=None,
         crumple=0.0, tag=0.0, bow=True, rot=0.0, lid=0.0, a=1.0, sx=1.0, sy=1.0, glow=0.0, scarf=0.0):
    """Geschenk, (x, y) = Boden unter den Füßen."""
    s = w / 200.0
    c.save(); c.translate(x, y)
    L = 75 * s * legs
    if legs > 0.01:
        for k, lx in enumerate((-w * 0.22, w * 0.22)):
            an = 0.0 if ph is None else 0.55 * math.sin(ph + k * math.pi)
            ex, ey = lx + math.sin(an) * L, -L + math.cos(an) * L
            line(c, [(lx, -L), (ex, ey)], 15 * s + 4, OUT)
            line(c, [(lx, -L), (ex, ey)], 7 * s + 2, SKIN)
            c.new_path(); c.save(); c.translate(ex + 10 * s, ey); c.scale(1.6, 0.8); c.arc(0, -6 * s, 16 * s, math.pi, 2 * math.pi); c.restore()
            fill_out(c, OUT if k else rgb("3A2A2A"), 4)
    c.translate(0, -L); c.rotate(rot); c.scale(sx, sy)
    if glow > 0.01:
        g = cairo.RadialGradient(0, -h * 0.6, 10, 0, -h * 0.6, max(w, h) * 1.6)
        g.add_color_stop_rgba(0, 1, 0.95, 0.6, 0.8 * glow); g.add_color_stop_rgba(1, 1, 0.9, 0.5, 0)
        c.new_path(); c.arc(0, -h * 0.6, max(w, h) * 1.6, 0, 2 * math.pi); c.set_source(g); c.fill()
    if crumple > 0.01:
        r = random.Random(5)
        pts = []
        for k in range(14):
            fx = [(-0.5, -1), (-0.2, -1), (0.15, -1), (0.5, -1), (0.5, -0.65), (0.5, -0.3), (0.5, 0),
                  (0.2, 0), (-0.15, 0), (-0.5, 0), (-0.5, -0.3), (-0.5, -0.65), (-0.5, -1), (-0.5, -1)][k]
            pts.append((fx[0] * w + r.uniform(-1, 1) * 14 * s * crumple, fx[1] * h + r.uniform(-1, 1) * 14 * s * crumple))
        c.new_path(); c.move_to(*pts[0])
        for pp in pts[1:12]:
            c.line_to(*pp)
        c.close_path(); fill_out(c, col, 7)
        r = random.Random(9)
        for k in range(4):
            x0 = r.uniform(-0.4, 0.3) * w; y0 = -r.uniform(0.2, 0.9) * h
            line(c, [(x0, y0), (x0 + r.uniform(20, 50) * s, y0 + r.uniform(-30, 30) * s), (x0 + r.uniform(50, 90) * s, y0 + r.uniform(-20, 20) * s)], 3, lerp_c(col, OUT, 0.4), 0.8)
        line(c, [(-w * 0.5, -h * 0.62), (-w * 0.1, -h * 0.58), (w * 0.15, -h * 0.66)], 6, rgb("D9CBB0"))
    else:
        rrect(c, -w / 2, -h, w, h, 12 * s); fill_out(c, col, 7)
        c.rectangle(-w * 0.08, -h, w * 0.16, h); c.set_source_rgb(*rib); c.fill()
        c.rectangle(-w / 2 + 3, -h * 0.66, w - 6, h * 0.13); c.set_source_rgb(*rib); c.fill()
        rrect(c, -w / 2, -h, w, h, 12 * s); c.set_source_rgb(*OUT); c.set_line_width(7); c.stroke()
    # Deckel
    if not crumple:
        c.save(); c.translate(-w / 2 - 10 * s, -h); c.rotate(-lid * 1.9)
        rrect(c, 0, -28 * s, w + 20 * s, 32 * s, 8 * s); fill_out(c, lerp_c(col, WHITE, 0.15), 6)
        c.rectangle((w + 20 * s) / 2 - w * 0.08, -28 * s, w * 0.16, 32 * s); c.set_source_rgb(*rib); c.fill()
        if bow:
            bx = (w + 20 * s) / 2
            for sg in (-1, 1):
                c.new_path(); c.save(); c.translate(bx + sg * 30 * s, -48 * s); c.rotate(sg * 0.4); c.scale(1.4, 0.8)
                c.arc(0, 0, 24 * s, 0, 2 * math.pi); c.restore(); fill_out(c, rib, 5)
            c.new_path(); c.arc(bx, -38 * s, 13 * s, 0, 2 * math.pi); fill_out(c, rib, 5)
        c.restore()
    # Gesicht
    if eyes > 0.01:
        er = w * 0.11 * eyes
        for ex in (-w * 0.25, w * 0.25):
            c.new_path(); c.save(); c.translate(ex, -h * 0.34); c.scale(1, max(0.1, blink)); c.arc(0, 0, er, 0, 2 * math.pi); c.restore()
            fill_out(c, WHITE, 5)
            if blink > 0.3:
                c.new_path(); c.arc(ex + look[0] * er * 0.4, -h * 0.34 + look[1] * er * 0.4, er * 0.5, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
                c.new_path(); c.arc(ex + look[0] * er * 0.4 - er * 0.15, -h * 0.34 + look[1] * er * 0.4 - er * 0.18, er * 0.15, 0, 2 * math.pi); c.set_source_rgb(1, 1, 1); c.fill()
        my = -h * 0.14
        if mouth == "o":
            c.new_path(); c.arc(0, my, w * 0.06, 0, 2 * math.pi); fill_out(c, rgb("7A1F2B"), 4)
        elif mouth == "smile":
            c.new_path(); c.arc(0, my - w * 0.06, w * 0.1, 0.3, math.pi - 0.3); c.set_source_rgb(*OUT); c.set_line_width(6); c.stroke()
        elif mouth == "frown":
            c.new_path(); c.arc(0, my + w * 0.06, w * 0.09, math.pi + 0.4, 2 * math.pi - 0.4); c.set_source_rgb(*OUT); c.set_line_width(6); c.stroke()
    if tag > 0.01:
        c.save(); c.translate(w * 0.5, -h * 0.8); c.rotate(0.5 + 0.1 * math.sin(t * 6)); c.scale(eback(clamp(tag)) * s * 1.3, eback(clamp(tag)) * s * 1.3)
        line(c, [(0, 0), (30, 20)], 3, OUT)
        c.new_path(); c.move_to(30, 0); c.line_to(140, 0); c.line_to(140, 60); c.line_to(30, 60); c.line_to(15, 30); c.close_path(); fill_out(c, WHITE, 5)
        text_out(c, "99 €", 82, 44, 36, RED, sw=0)
        c.restore()
    if scarf > 0.01:
        c.save(); c.scale(1, 1)
        rrect(c, -w * 0.56, -h * 0.62, w * 1.12 * scarf, h * 0.3, 18 * s); fill_out(c, RED, 6)
        for k in range(int(5 * scarf)):
            line(c, [(-w * 0.45 + k * w * 0.2, -h * 0.6), (-w * 0.45 + k * w * 0.2, -h * 0.34)], 6, WHITE, 0.8)
        if scarf > 0.9:
            c.save(); c.translate(w * 0.45, -h * 0.4); c.rotate(0.3 + 0.1 * math.sin(t * 4))
            rrect(c, -20, 0, 44, h * 0.55, 14); fill_out(c, RED, 6); c.restore()
        c.restore()
    c.restore()


def xmas_tree(c, x, y, s, t, gold=False, lights=1.0, sparkle_=0.0):
    c.save(); c.translate(x, y); c.scale(s, s)
    rrect(c, -40, -110, 80, 110, 10); fill_out(c, WOOD, 7)
    c1 = GOLDT if gold else PINE; c2 = GOLDD if gold else PINE2
    for k, (yb, wb, hb) in enumerate(((-90, 330, 330), (-300, 270, 290), (-490, 200, 250))):
        c.new_path(); c.move_to(-wb, yb); c.line_to(0, yb - hb); c.line_to(wb, yb); c.close_path(); fill_out(c, c1, 8)
        c.new_path(); c.move_to(-wb * 0.6, yb - 10); c.line_to(0, yb - hb + 40); c.line_to(wb * 0.2, yb - 10); c.close_path(); c.set_source_rgba(*c2, 0.5); c.fill()
    r = random.Random(3)
    cols = [RED, BLUE, rgb("FFEB3B"), PINK, WHITE] if not gold else [RED, WHITE, rgb("FF5252"), rgb("FFFDE7")]
    for k in range(18):
        lv = r.random(); yy = -110 - lv * 600; ww = (1 - lv) * 300 * 0.8
        xx = r.uniform(-ww, ww)
        on = lights * (0.5 + 0.5 * math.sin(t * 5 + k * 1.7))
        c.new_path(); c.arc(xx, yy, 18, 0, 2 * math.pi); fill_out(c, lerp_c(cols[k % len(cols)], WHITE, 0.4 * on), 4)
    star(c, 0, -760, 70 + 6 * math.sin(t * 4), t * 0.5, rgb("FFEB3B"))
    if sparkle_ > 0.01:
        for k in range(8):
            an = k * math.pi / 4 + t
            sparkle(c, math.cos(an) * 360, -400 + math.sin(an) * 360, 30, sparkle_)
    c.restore()


def fireplace(c, x, t, on=1.0):
    rrect(c, x - 220, FLOOR - 470, 440, 470, 10); fill_out(c, rgb("B5523B"), 8)
    for j in range(6):
        for k in range(4):
            line(c, [(x - 220, FLOOR - 470 + j * 78), (x + 220, FLOOR - 470 + j * 78)], 3, rgb("8C3A2A"), 0.6)
    rrect(c, x - 250, FLOOR - 510, 500, 50, 10); fill_out(c, WOOD, 7)
    rrect(c, x - 140, FLOOR - 330, 280, 330, 120); fill_out(c, rgb("2A1A1A"), 7)
    if on > 0.01:
        for k in range(5):
            fx = x - 80 + k * 40; hh = 120 + 50 * math.sin(t * 9 + k * 1.3)
            c.new_path(); c.move_to(fx - 35, FLOOR - 30); c.curve_to(fx - 40, FLOOR - 30 - hh * 0.6, fx, FLOOR - 30 - hh, fx, FLOOR - 30 - hh)
            c.curve_to(fx, FLOOR - 30 - hh, fx + 40, FLOOR - 30 - hh * 0.6, fx + 35, FLOOR - 30); c.close_path()
            c.set_source_rgba(*(rgb("FF9800") if k % 2 else rgb("FFD54F")), on); c.fill()
    for k, col in enumerate((RED, GREEN, BLUE)):
        sx_ = x - 160 + k * 160
        c.save(); c.translate(sx_, FLOOR - 470); c.rotate(0.05 * math.sin(t * 2 + k))
        c.new_path(); c.move_to(-28, 0); c.line_to(28, 0); c.line_to(28, 110); c.curve_to(28, 150, 70, 150, 70, 130)
        c.line_to(70, 160); c.curve_to(10, 175, -28, 160, -28, 120); c.close_path(); fill_out(c, col, 5)
        rrect(c, -34, -6, 68, 30, 10); fill_out(c, WHITE, 4)
        c.restore()


def liv_room(c, t, night=0.25, outside_night=0.6, door=0.0, fire=1.0):
    out = lambda cc: (town(cc, t, snow=1.0, night=outside_night), snowfall(cc, t, 1.0, 40, big=2.0))
    room(c, t, rgb("F3DDBA"), rgb("B5703F"), night=night, win=(560, 300, 300, 380), outside=out, curtain=rgb("2E8B57"), dots=rgb("C0392B"))
    # Girlande
    pts = [(x, 160 + 40 * math.sin(x / 130)) for x in range(-200, 1300, 40)]
    line(c, pts, 26, PINE2)
    for k, (px, py) in enumerate(pts[::3]):
        c.new_path(); c.arc(px, py + 18, 11, 0, 2 * math.pi)
        c.set_source_rgb(*([RED, YEL, BLUE, PINK][k % 4] if math.sin(t * 6 + k) > -0.3 else lerp_c(RED, OUT, 0.5))); c.fill()
    # Tür rechts
    dx = 1010
    rrect(c, dx - 140, FLOOR - 600, 280, 600, 10); fill_out(c, rgb("2A1E3E") if door > 0.05 else WOOD2, 8)
    if door > 0.05:
        c.save(); c.rectangle(dx - 130, FLOOR - 590, 260, 590); c.clip()
        c.translate(dx - 130, FLOOR - 590); c.scale(0.26, 0.26); c.translate(0, -400)
        town(c, t, snow=1.0, night=outside_night); c.restore()
    c.save(); c.translate(dx - 140, 0); c.scale(max(0.08, 1 - door), 1)
    rrect(c, 0, FLOOR - 600, 280, 600, 10); fill_out(c, rgb("A0522D"), 8)
    c.new_path(); c.arc(240, FLOOR - 300, 14, 0, 2 * math.pi); fill_out(c, GOLD, 4)
    c.new_path(); c.arc(140, FLOOR - 430, 70, 0, 2 * math.pi); c.set_source_rgb(*PINE); c.set_line_width(28); c.stroke()
    c.restore()


def wall_clock(c, x, y, s, t, hour=5.9, dong=0.0):
    c.save(); c.translate(x + 6 * math.sin(t * 50) * dong, y); c.scale(s, s)
    rrect(c, -110, -150, 220, 520, 30); fill_out(c, WOOD, 8)
    rrect(c, -60, 120, 120, 220, 20); fill_out(c, rgb("3A2A20"), 5)
    sw = 0.45 * math.sin(t * 3.5)
    c.save(); c.translate(0, 120); c.rotate(sw)
    line(c, [(0, 0), (0, 170)], 6, GOLD); c.new_path(); c.arc(0, 180, 26, 0, 2 * math.pi); fill_out(c, GOLD, 5)
    c.restore()
    c.new_path(); c.arc(0, -20, 95, 0, 2 * math.pi); fill_out(c, rgb("FFF6E0"), 7)
    for k in range(12):
        a = k / 12 * 2 * math.pi
        line(c, [(math.sin(a) * 72, -20 - math.cos(a) * 72), (math.sin(a) * 84, -20 - math.cos(a) * 84)], 5, OUT)
    ha = hour / 12 * 2 * math.pi; ma = (hour % 1) * 2 * math.pi
    line(c, [(0, -20), (math.sin(ha) * 45, -20 - math.cos(ha) * 45)], 10, OUT)
    line(c, [(0, -20), (math.sin(ma) * 70, -20 - math.cos(ma) * 70)], 6, OUT)
    c.restore()


def villa(c, x, t, night=0.5, balcony=True):
    base = FLOOR - 40
    rrect(c, x - 430, base - 980, 860, 980, 0); fill_out(c, lerp_c(rgb("F5E6C8"), rgb("4A4260"), night * 0.6), 8)
    c.new_path(); c.move_to(x - 480, base - 980); c.line_to(x, base - 1250); c.line_to(x + 480, base - 980); c.close_path()
    fill_out(c, lerp_c(rgb("6A4C93"), rgb("2A2040"), night * 0.5), 8)
    text_out(c, "K", x, base - 1040, 120, GOLD, sw=10)
    for cx in (x - 330, x - 130, x + 130, x + 330):
        rrect(c, cx - 28, base - 560, 56, 560, 8); fill_out(c, WHITE, 6)
    for wx in (x - 300, x + 300):
        for wy in (base - 900, base - 520):
            rrect(c, wx - 60, wy, 120, 160, 16); fill_out(c, rgb("FFD866"), 6)
    rrect(c, x - 110, base - 380, 220, 380, 100); fill_out(c, rgb("5A3A2A"), 7)
    c.new_path(); c.arc(x + 70, base - 190, 14, 0, 2 * math.pi); fill_out(c, GOLD, 4)
    rrect(c, x - 110, base - 860, 220, 220, 20); fill_out(c, rgb("FFD866"), 6)
    # Lichterkette am Dach
    for k in range(20):
        px = x - 470 + k * 49; py = base - 980 + 20 + 14 * math.sin(k * 1.3)
        on = math.sin(t * 7 + k) > 0
        c.new_path(); c.arc(px, py, 12, 0, 2 * math.pi); fill_out(c, [RED, YEL, BLUE, GREEN][k % 4] if on else rgb("555555"), 3)


def balcony_front(c, x, t, lights=1.0):
    base = FLOOR - 40
    by = base - 640
    rrect(c, x - 200, by, 400, 34, 8); fill_out(c, WHITE, 7)
    for k in range(9):
        line(c, [(x - 180 + k * 45, by), (x - 180 + k * 45, by - 130)], 10, WHITE)
    rrect(c, x - 205, by - 150, 410, 26, 10); fill_out(c, WHITE, 7)
    for k in range(9):
        px = x - 190 + k * 47; py = by - 110 + 18 * math.sin(k * 0.7 + 1)
        on = lights * (0.5 + 0.5 * math.sin(t * 9 + k * 2))
        c.new_path(); c.arc(px, py, 14, 0, 2 * math.pi); fill_out(c, lerp_c(rgb("555555"), [RED, YEL, BLUE, GREEN, PINK][k % 5], on), 3)


def fence(c, x, t, open_=0.0, y=FLOOR + 120, h=360):
    """Schmiedeeiserner Zaun über die ganze Breite, Tor (Breite 360) bei x."""
    def bars(x0, x1):
        for bx in range(int(x0), int(x1), 44):
            line(c, [(bx, y), (bx, y - h)], 12, rgb("2A2A33"))
            c.new_path(); c.move_to(bx - 12, y - h); c.line_to(bx, y - h - 34); c.line_to(bx + 12, y - h); c.close_path(); fill_out(c, GOLD, 3)
        line(c, [(x0 - 6, y - h + 40), (x1, y - h + 40)], 10, rgb("2A2A33")); line(c, [(x0 - 6, y - 40), (x1, y - 40)], 10, rgb("2A2A33"))
    bars(-900, x - 200)
    bars(x + 220, W + 900)
    for sg in (-1, 1):
        c.save(); c.translate(x + sg * 180, 0); c.scale(-sg * max(0.06, 1 - open_), 1)
        for k in range(5):
            bx = k * 40
            line(c, [(bx, y), (bx, y - h - 20)], 12, rgb("2A2A33"))
            c.new_path(); c.move_to(bx - 12, y - h - 20); c.line_to(bx, y - h - 54); c.line_to(bx + 12, y - h - 20); c.close_path(); fill_out(c, GOLD, 3)
        line(c, [(0, y - h + 20), (170, y - h + 20)], 10, rgb("2A2A33")); line(c, [(0, y - 40), (170, y - 40)], 10, rgb("2A2A33"))
        c.new_path(); c.arc(110, y - h / 2, 40, 0, 2 * math.pi); c.set_source_rgb(*GOLD); c.set_line_width(8); c.stroke()
        c.restore()
    for px in (x - 200, x + 200):
        rrect(c, px - 30, y - h - 70, 60, h + 70, 8); fill_out(c, rgb("8A8A99"), 7)
        c.new_path(); c.arc(px, y - h - 90, 32, 0, 2 * math.pi); fill_out(c, GOLD, 6)


def stall(c, x, col, label, t, snow=1.0, ginger=False, hit=0.0):
    y = FLOOR - 20
    rrect(c, x - 180, y - 380, 360, 380, 6); fill_out(c, WOOD, 7)
    for k in range(5):
        line(c, [(x - 180 + k * 90, y - 380), (x - 180 + k * 90, y)], 4, WOOD2, 0.7)
    rrect(c, x - 200, y - 190, 400, 40, 8); fill_out(c, lerp_c(WOOD, WHITE, 0.2), 7)
    c.new_path(); c.move_to(x - 230, y - 380); c.line_to(x, y - 560); c.line_to(x + 230, y - 380); c.close_path(); fill_out(c, col, 8)
    if snow:
        c.new_path(); c.move_to(x - 230, y - 384); c.line_to(x, y - 566); c.line_to(x + 230, y - 384); c.line_to(x + 200, y - 360); c.line_to(x, y - 530); c.line_to(x - 200, y - 360); c.close_path()
        fill_out(c, SNOW, 5)
    rrect(c, x - 130, y - 500, 260, 70, 14); fill_out(c, rgb("FFF6D6"), 5)
    text_out(c, label, x, y - 450, 38, OUT, sw=0)
    for k in range(7):
        px = x - 170 + k * 57; py = y - 370 + 16 * math.sin(k * 0.9)
        on = math.sin(t * 6 + k * 1.9 + x) > -0.2
        c.new_path(); c.arc(px, py, 10, 0, 2 * math.pi); fill_out(c, [RED, YEL, BLUE, GREEN][k % 4] if on else rgb("666666"), 3)
    if ginger:
        for k in range(4):
            hx = x - 120 + k * 80; hy = y - 300 + 10 * math.sin(t * 3 + k)
            line(c, [(hx, y - 360), (hx, hy - 30)], 3, OUT)
            heart(c, hx, hy, 1.0, GINGER)
        for k in range(3):
            rrect(c, x - 140 + k * 100, y - 260, 80, 70, 8); fill_out(c, rgb("FFCC80"), 4)


def gingerbread_heart(c, x, y, s, rot):
    c.save(); c.translate(x, y); c.rotate(rot)
    heart(c, 0, 0, s, GINGER)
    c.restore()


def ice_rink(c, t, off=0.0):
    sky(c, rgb("1A2350"), rgb("4A5A9A"))
    stars(c, t, 0.8, seed=12)
    for k in range(-2, 8):
        bx = k * 300 - off % 300
        rrect(c, bx - 120, FLOOR - 460 - 60 * (k % 2), 240, 460, 0); fill_out(c, lerp_c(HOUSES[k % 6], rgb("2E3358"), 0.6), 6)
    c.rectangle(-900, FLOOR - 40, W + 1800, H + 900); c.set_source_rgb(*rgb("BFE7FF")); c.fill()
    line(c, [(-900, FLOOR - 40), (W + 900, FLOOR - 40)], 6)
    for k in range(6):
        x0 = (k * 330 - off * 1.0) % 2000 - 500
        line(c, [(x0, FLOOR + 80 + k * 60), (x0 + 220, FLOOR + 60 + k * 60)], 5, WHITE, 0.7)
    # Bande
    rrect(c, -900, FLOOR - 120, W + 1800, 80, 0); fill_out(c, rgb("E8F6FF"), 6)
    for k in range(-3, 8):
        bx = k * 260 - off % 260
        rrect(c, bx, FLOOR - 112, 120, 64, 6); c.set_source_rgb(*([RED, BLUE][k % 2])); c.fill()


def house_front(c, x, t, night=0.6):
    base = FLOOR - 40
    sky(c, lerp_c(rgb("7FD0FF"), NIGHT, night), lerp_c(rgb("E6F7FF"), rgb("2A2F5B"), night))
    stars(c, t, night)
    rrect(c, x - 360, base - 700, 720, 740, 0); fill_out(c, rgb("FF8A80"), 8)
    c.new_path(); c.move_to(x - 420, base - 700); c.line_to(x, base - 1000); c.line_to(x + 420, base - 700); c.close_path(); fill_out(c, rgb("B5655A"), 8)
    c.new_path(); c.move_to(x - 430, base - 696); c.line_to(x, base - 1010); c.line_to(x + 430, base - 696); c.line_to(x + 380, base - 670); c.line_to(x, base - 960); c.line_to(x - 380, base - 670); c.close_path(); fill_out(c, SNOW, 6)
    text_out(c, "BOB", x, base - 640, 60, WHITE, sw=9)
    for wx in (x - 230, x + 230):
        rrect(c, wx - 75, base - 600, 150, 180, 16); fill_out(c, rgb("FFD866"), 6)
    rrect(c, x - 110, base - 420, 220, 420, 20); fill_out(c, rgb("A0522D"), 8)
    c.new_path(); c.arc(x, base - 300, 70, 0, 2 * math.pi); c.set_source_rgb(*PINE); c.set_line_width(28); c.stroke()
    c.new_path(); c.arc(x, base - 235, 16, 0, 2 * math.pi); fill_out(c, RED, 4)
    c.rectangle(-900, base, W + 1800, H + 900); c.set_source_rgb(*SNOW); c.fill()
    line(c, [(-900, base), (W + 900, base)], 6)


def mini_santa(c, x, y, s, t, wink=0.0, wave=0.0, a=1.0):
    """Winziger Weihnachtsmann, (x, y) = Füße."""
    if s <= 0.01:
        return
    c.save(); c.translate(x, y); c.scale(s, s)
    for sg in (-1, 1):
        rrect(c, sg * 30 - 22, -40, 44, 40, 10); fill_out(c, OUT, 4)
    c.new_path(); c.save(); c.translate(0, -120); c.scale(1, 1.05); c.arc(0, 0, 95, 0, 2 * math.pi); c.restore(); fill_out(c, RED, 7)
    rrect(c, -95, -110, 190, 30, 8); fill_out(c, OUT, 4)
    rrect(c, -22, -114, 44, 38, 6); fill_out(c, GOLD, 4)
    # Arme
    line(c, [(-85, -150), (-140, -90)], 30, OUT); line(c, [(-85, -150), (-140, -90)], 20, RED)
    an = -1.0 - 0.6 * math.sin(t * 9) * wave
    ex, ey = 85 + math.sin(-an) * 80, -150 - math.cos(an) * 80
    line(c, [(85, -150), (ex, ey)], 30, OUT); line(c, [(85, -150), (ex, ey)], 20, RED)
    c.new_path(); c.arc(ex, ey, 20, 0, 2 * math.pi); fill_out(c, WHITE, 4)
    c.new_path(); c.arc(-140, -90, 20, 0, 2 * math.pi); fill_out(c, WHITE, 4)
    # Kopf
    c.new_path(); c.arc(0, -270, 75, 0, 2 * math.pi); fill_out(c, rgb("FFD7B5"), 6)
    c.new_path(); c.move_to(-80, -270); c.curve_to(-90, -150, -30, -120, 0, -110); c.curve_to(30, -120, 90, -150, 80, -270)
    c.curve_to(50, -230, -50, -230, -80, -270); c.close_path(); fill_out(c, WHITE, 6)
    c.new_path(); c.arc(0, -262, 16, 0, 2 * math.pi); fill_out(c, rgb("FF8A80"), 4)
    for ex_, wk in ((-30, 0.0), (30, wink)):
        if wk > 0.5:
            c.new_path(); c.arc(ex_, -290, 12, math.pi + 0.3, 2 * math.pi - 0.3); c.set_source_rgb(*OUT); c.set_line_width(6); c.stroke()
        else:
            c.new_path(); c.arc(ex_, -292, 10, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
    c.new_path(); c.arc(0, -240, 22, 0.3, math.pi - 0.3); c.set_source_rgb(*OUT); c.set_line_width(5); c.stroke()
    # Mütze
    c.new_path(); c.move_to(-75, -320); c.curve_to(-60, -420, 40, -440, 110, -380); c.line_to(70, -330); c.close_path(); fill_out(c, RED, 6)
    rrect(c, -85, -340, 170, 36, 18); fill_out(c, WHITE, 5)
    c.new_path(); c.arc(112, -378, 24, 0, 2 * math.pi); fill_out(c, WHITE, 5)
    c.restore()


def santa_hat(c, p, k=1.0, t=0.0):
    if k <= 0.01:
        return
    hx, hy = head_pos(p)
    s = p["s"]
    c.save(); c.translate(hx, hy - (1 - k) * 600 * s); c.rotate(p.get("head_rot", 0.0) + (1 - k) * 2); c.scale(s, s)
    sw = 20 * math.sin(t * 6)
    c.new_path(); c.move_to(-160, -80); c.curve_to(-130, -300, 80, -330, 200, -200 + sw); c.line_to(150, -80); c.close_path(); fill_out(c, RED, 9)
    rrect(c, -175, -110, 350, 64, 32); fill_out(c, WHITE, 8)
    c.new_path(); c.arc(205, -195 + sw, 38, 0, 2 * math.pi); fill_out(c, WHITE, 7)
    c.restore()


def bob_scarf(c, p):
    s = p["s"]; sy = p["sy"]
    top = p["y"] + s * sy * (-240 + p["sit"] * 110 - 130)
    c.save(); c.translate(p["x"], top); c.scale(s, s)
    rrect(c, -110, -20, 220, 56, 26); fill_out(c, RED, 7)
    rrect(c, 40, 10, 54, 150, 20); fill_out(c, RED, 7)
    for k in range(3):
        line(c, [(48 + k * 18, 140), (48 + k * 18, 170)], 6, RED)
    c.restore()


def megaphone(c, x, y, s, rot, t, blast=0.0):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    c.new_path(); c.move_to(0, -24); c.line_to(150, -70); c.line_to(150, 70); c.line_to(0, 24); c.close_path(); fill_out(c, rgb("FFEB3B"), 7)
    rrect(c, -30, -26, 40, 52, 10); fill_out(c, RED, 6)
    if blast > 0.01:
        for k in range(3):
            ph = (t * 2.5 + k / 3) % 1
            c.new_path(); c.arc(150, 0, 60 + 200 * ph, -0.6, 0.6); c.set_source_rgba(*WHITE, blast * (1 - ph)); c.set_line_width(10); c.stroke()
    c.restore()


def army(c, t, u, x0, speed, n=24, seed=4, y_rows=(FLOOR + 40, FLOOR + 180, FLOOR + 320), scale=(0.55, 0.7, 0.85), tags=0.0, eyes=1.0, span=3200, look=(1, 0), stop=None):
    """Viele laufende Geschenke, x wächst mit speed (px/s)."""
    r = random.Random(seed)
    items = []
    for k in range(n):
        row = k % len(y_rows)
        sc = scale[row] * r.uniform(0.85, 1.15)
        w = r.uniform(150, 230) * sc; h = r.uniform(120, 200) * sc
        bx = (r.uniform(0, span) - span * 0.6) if span else r.uniform(-450, 450)
        items.append((row, bx, w, h, k, r.uniform(0, 6)))
    items.sort(key=lambda it: it[0])
    for row, bx, w, h, k, ph0 in items:
        x = x0 + bx + speed * u
        if speed > 0:
            x = (x + 900) % span - 900 if span else x
        if stop is not None:
            x = max(x, stop + (bx + 450) * 0.6)
        if -400 < x < W + 400:
            ph = t * 16 + ph0
            gift(c, x, y_rows[row] - abs(math.sin(ph)) * 14, w, h, GCOLS[k % 7], RIBS[k % 7], t, legs=1.0, eyes=eyes, ph=ph,
                 look=look, mouth="smile" if k % 3 else "o", tag=tags, rot=0.05 * math.sin(ph))


# ------------------------------------------------------------------ captions
CAPTIONS_RAW = [
    "Was wäre, wenn *Geschenke* *selbst* *entscheiden,* zu wem sie wollen?",
    "Heiligabend, *18* *Uhr:* Allen Geschenken wachsen *Beine!*",
    "Bobs *Riesen-Paket* blinzelt – und *rennt* *weg!*",
    "Eine *Armee* aus *Geschenken* marschiert durch die Stadt!",
    "Alle wollen zu *Kevin* und seinem *goldenen* *Baum.*",
    "Kevin: „Hier gibt's die *meisten* *Lichter!“*",
    "Bob jagt sein Paket über den *Weihnachtsmarkt!*",
    "Über die *Eisbahn* – mitten in den *Lebkuchenstand!*",
    "Das *Tor* knallt *zu.* Sein Paket ist *drinnen.*",
    "*Allein* im Schnee. *Kein* *Weihnachten.*",
    "Da *raschelt* es…",
    "Ein *zerknittertes* *Päckchen* – keiner wollte es.",
    "Bob wickelt es in seinen *Schal.*",
    "Kevin klebt *Preisschilder* auf alle Geschenke!",
    "Alle *flüchten* – direkt zu *Bob!*",
    "Im Päckchen: ein *winziger* *Weihnachtsmann!*",
    "„Nächstes Jahr suchst *DU* die Geschenke aus!“",
]
CAPTIONS = [(ST[i], ST[i + 1], txt) for i, txt in enumerate(CAPTIONS_RAW)]
IMPACTS = []
LAB = []
SCR = []

TREEX = 250
ROOM_GIFTS = [(120, 170, 140, 0), (420, 150, 120, 2), (540, 120, 100, 3)]


def room_gifts(w, t, u, eyes=0.0, legs=0.0, wob=0.0, look=(0, 0), skip_big=False, big=None):
    for gx, gw, gh, ci in ROOM_GIFTS:
        rot = wob * 0.12 * math.sin(t * 14 + gx)
        w.append(lambda c, gx=gx, gw=gw, gh=gh, ci=ci, rot=rot: gift(c, gx, FLOOR + 10, gw, gh, GCOLS[ci], RIBS[ci], t, legs=legs, eyes=eyes,
                                                                    look=look, mouth="o" if eyes > 0.5 else None, rot=rot))


# ------------------------------------------------------------------ scenes
def S0(t, u, d):
    """Hook: Geschenke unterm Baum wackeln und öffnen die Augen."""
    w, ui = [], []
    wob0 = V(0, 1.12); ey = V(0, 3.8)
    wob = prog(u, wob0, wob0 + 0.3)
    eyes = eback(prog(u, ey - 0.1, ey + 0.25))
    w.append(lambda c: liv_room(c, t))
    w.append(lambda c: fireplace(c, 820, t))
    w.append(lambda c: xmas_tree(c, TREEX, FLOOR + 10, 0.85, t))
    room_gifts(w, t, u, eyes=eyes, wob=wob * (1 - eyes), look=(1, 0))
    w.append(lambda c: gift(c, 300, FLOOR + 30, 250, 220, BIGC, BIGR, t, eyes=eyes, look=(1, 0), mouth="smile" if eyes > 0.5 else None,
                            rot=wob * (1 - eyes) * 0.1 * math.sin(t * 12)))
    surpr = u > ey
    p = bob(x=720, s=0.6, look=(-1, 0.3), mouth="o" if surpr else "grin", ma=1.0 + 0.5 * surpr, es=1.0 + 0.5 * surpr,
            arm_l=-0.3 if not surpr else -2.3, arm_r=0.3 if not surpr else 2.3, brow_up=18 * surpr)
    if surpr:
        p["y"] -= abs(math.sin((u - ey) * 9)) * 70 * math.exp(-(u - ey) * 1.5)
    w.append(X(p))
    if u > ey:
        SCR.append(lambda c: wobble_text(c, "?!", 760, 760, 120 * pop_in(u, ey), YEL, t, sw=12))
    LAB.append(lambda c: wobble_text(c, "GESCHENKE LEBEN?!", 540, 1730, 100 * eback(prog(u, ey, ey + 0.25)), YEL, t, sw=16) if u > ey else
               text_out(c, "WAS WÄRE, WENN…", 540, 1730, 100 * pop_in(u, 0.0), WHITE, sw=14))
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[0] + ey, 0.2, (1, 0.95, 0.7))],
                cam=dict(z=lerp(1.45, 1.05, eio(prog(u, 0, ey))), fx=lerp(320, 480, eio(prog(u, 0, ey))), fy=lerp(1300, 1150, eio(prog(u, 0, ey)))))


def S1(t, u, d):
    """18:00 – Wanduhr schlägt, Geschenke bekommen Beine."""
    w, ui = [], []
    sechs = V(1, 6.08); gr0 = V(1, 7.95); bein = V(1, 9.12)
    lg = eback(prog(u, gr0, bein))
    hour = 5.9 + 0.1 * eo(prog(u, 0, sechs))
    dong = clamp(1 - (u - sechs) * 1.5) if u > sechs else 0.0
    w.append(lambda c: liv_room(c, t))
    w.append(lambda c: wall_clock(c, 820, 520, 0.9, t, hour=hour, dong=dong))
    w.append(lambda c: xmas_tree(c, TREEX, FLOOR + 10, 0.85, t))
    room_gifts(w, t, u, eyes=1.0, legs=lg, look=(0, 1) if u > gr0 else (1, -0.5))
    w.append(lambda c: gift(c, 300, FLOOR + 30, 250, 220, BIGC, BIGR, t, eyes=1.0, legs=lg, look=(0, 1) if u > gr0 else (1, -0.5),
                            mouth="o" if u > gr0 else "smile", rot=0.06 * math.sin(t * 10) * lg))
    p = bob(x=780, s=0.6, look=(-1, 0.5), mouth="o", ma=1.2 + 0.4 * (u > bein), es=1.3 + 0.3 * (u > bein), arm_l=-0.4, arm_r=0.4, brow_up=20)
    w.append(X(p))
    if sechs - 0.1 < u:
        SCR.append(lambda c: wobble_text(c, "DONG!", 820, 720, 100 * pop_in(u, sechs), YEL, t, sw=12))
    if u > bein - 0.2:
        SCR.append(lambda c: wobble_text(c, "BEINE?!", 330, 900, 110 * pop_in(u, bein - 0.2), WHITE, t, sw=12))
    LAB.append(lambda c: wobble_text(c, "18:00 UHR!", 540, 1730, 120 * eback(prog(u, sechs, sechs + 0.25)), RED, t, sw=16) if u > sechs else
               text_out(c, "HEILIGABEND…", 540, 1730, 100 * pop_in(u, 0.05), WHITE, sw=14))
    z = lerp(1.0, 1.0, 1) + 0.35 * eio(prog(u, gr0 - 0.3, bein))
    return dict(world=w, ui=ui, cam=dict(z=z, fx=lerp(540, 330, eio(prog(u, gr0 - 0.3, bein))), fy=lerp(1050, 1320, eio(prog(u, gr0 - 0.3, bein)))))


def S2(t, u, d):
    """Riesen-Paket blinzelt Bob an und rennt durch die Tür."""
    w, ui = [], []
    bl = V(2, 11.56); rn = V(2, 12.88)
    door = eo(prog(u, rn - 0.3, rn + 0.1)) * (1 - 0.0)
    w.append(lambda c: liv_room(c, t, door=door))
    w.append(lambda c: xmas_tree(c, TREEX, FLOOR + 10, 0.85, t))
    room_gifts(w, t, u, eyes=1.0, legs=1.0, look=(1, 0))
    blink = 1.0
    if bl < u < bl + 0.6:
        blink = 0.1 if (u - bl) % 0.3 < 0.12 else 1.0
    q = prog(u, rn, rn + 1.2)
    bx = lerp(330, 1300, ei(q))
    ph = t * 22
    w.append(lambda c: gift(c, bx, FLOOR + 30 - (abs(math.sin(ph)) * 30 if u > rn else 0), 250, 220, BIGC, BIGR, t, eyes=1.0, legs=1.0,
                            ph=ph if u > rn else None, look=(-1, -0.3) if u < rn else (1, 0), blink=blink,
                            mouth="smile" if u < rn else "o", rot=0.15 * (u > rn)))
    reach = u > rn
    p = bob(x=640, s=0.6, look=(-1, 0.2) if u < rn else (1, 0), mouth="o" if u > bl else "line", ma=1.4, es=1.0 + 0.5 * (u > bl),
            arm_l=-0.3, arm_r=0.3 if not reach else 2.0, brow_up=22 * (u > bl), mirror=False)
    w.append(X(p))
    if bl < u:
        SCR.append(lambda c: wobble_text(c, "*ZWINKER*", 300, 1060, 64 * pop_in(u, bl), WHITE, t, sw=10))
    if u > rn:
        ui.append(lambda c: puff(c, t, ST[2] + rn + 0.2, 330, FLOOR - 20, 10, WHITE, 0.7, 160))
        SCR.append(lambda c: say(c, 640, 760, "HEY! WARTE!", pop_in(u, rn + 0.2), tail=(0, 1), size=64))
    LAB.append(lambda c: wobble_text(c, "ES HAUT AB!", 540, 1730, 130 * eback(prog(u, rn, rn + 0.25)), RED, t, sw=16) if u > rn else
               text_out(c, "BOBS PAKET…", 540, 1730, 100 * pop_in(u, 0.05), WHITE, sw=14))
    return dict(world=w, ui=ui, cam=dict(z=lerp(1.3, 1.0, eio(prog(u, 0, bl + 0.4))) , fx=lerp(400, 600, eio(prog(u, 0, rn + 0.6))),
                                         fy=lerp(1200, 1080, eio(prog(u, 0, bl + 0.4)))))


def S3(t, u, d):
    """Geschenke-Armee marschiert durch die verschneite Abendstadt."""
    w, ui = [], []
    ar = V(3, 16.88)
    off = u * 140
    w.append(lambda c: town(c, t, snow=1.0, night=0.55, off=off))
    w.append(lambda c: lamp(c, 900 - (off * 1.0) % 1400, 1.0, t))
    w.append(lambda c: army(c, t, u, -300, 420, n=30, seed=4, span=2600))
    ui.append(lambda c: snowfall(c, t, 0.8, 50))
    p = bob(x=110, s=0.5, look=(1, 0.3), mouth="o", ma=1.5, es=1.5, arm_l=-2.4, arm_r=-0.3, brow_up=20)
    p["y"] = FLOOR + 420
    w.append(X(p))
    LAB.append(lambda c: wobble_text(c, "GESCHENKE-ARMEE!", 540, 1730, 94 * eback(prog(u, ar, ar + 0.25)), YEL, t, sw=16) if u > ar else
               text_out(c, "DRAUSSEN…", 540, 1730, 100 * pop_in(u, 0.05), WHITE, sw=14))
    for k in range(3):
        if u > 0.6 + k * 0.9:
            SCR.append(lambda c, k=k: text_out(c, "TRAPP!", 260 + k * 280, 760 + 40 * (k % 2), 64 * pop_in(u, 0.6 + k * 0.9), WHITE, sw=9))
    return dict(world=w, ui=ui, cam=dict(z=lerp(1.0, 0.85, eio(prog(u, 0, d))), fx=540, fy=lerp(1200, 1250, eio(prog(u, 0, d)))))


def S4(t, u, d):
    """Kevins Villa mit goldenem Riesenbaum – alle Geschenke strömen hin."""
    w, ui = [], []
    kv = V(4, 20.64); gd = V(4, 21.68)
    w.append(lambda c: (sky(c, rgb("1B2A5A"), rgb("5A6AAA")), stars(c, t, 0.8)))
    w.append(lambda c: villa(c, 600, t, night=0.4))
    w.append(lambda c: (c.rectangle(-900, FLOOR - 40, W + 1800, H + 900), c.set_source_rgb(*SNOW), c.fill(), line(c, [(-900, FLOOR - 40), (W + 900, FLOOR - 40)], 6)))
    w.append(lambda c: xmas_tree(c, 0, FLOOR, 1.2, t, gold=True, sparkle_=prog(u, gd, gd + 0.3)))
    w.append(lambda c: army(c, t, u, -900, 360, n=26, seed=7, span=2200, y_rows=(FLOOR + 60, FLOOR + 200, FLOOR + 340)))
    if u > kv:
        q = pop_in(u, kv)
        SCR.append(lambda c: (c.save(), c.translate(760, 860), c.scale(q, q), rrect(c, -150, -60, 300, 120, 30), fill_out(c, GREEN, 7),
                              text_out(c, "KEVIN", 0, 22, 64, WHITE, sw=8), c.restore()))
    LAB.append(lambda c: wobble_text(c, "ALLE ZU KEVIN?!", 540, 1730, 110 * eback(prog(u, kv, kv + 0.25)), GREEN, t, sw=16) if u > kv else
               text_out(c, "ALLE WOLLEN…", 540, 1730, 100 * pop_in(u, 0.05), WHITE, sw=14))
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.62, 0.8, eio(prog(u, 0, d))), fx=lerp(540, 380, eio(prog(u, gd - 0.3, d))), fy=lerp(950, 1000, eio(prog(u, 0, d)))))


def S5(t, u, d):
    """Kevin auf dem Balkon mit Megafon."""
    w, ui = [], []
    lg0 = 0.0; lg1 = V(5, 23.92); sh = V(5, 26.72)
    BY = FLOOR - 40 - 640
    w.append(lambda c: (sky(c, rgb("1B2A5A"), rgb("5A6AAA")), stars(c, t, 0.8)))
    w.append(lambda c: villa(c, 540, t, night=0.4))
    w.append(lambda c: (c.rectangle(-900, FLOOR - 40, W + 1800, H + 900), c.set_source_rgb(*SNOW), c.fill(), line(c, [(-900, FLOOR - 40), (W + 900, FLOOR - 40)], 6)))
    laugh = u < lg1 + 0.2
    pk = kev(x=540, y=BY, s=0.5, mouth="grin", ma=1.3 if laugh else 1.0, happy=laugh, look=(0, 0.6),
             arm_l=-0.4 if laugh else -2.6, arm_r=-2.0 if not laugh else 0.4)
    if laugh:
        pk["y"] -= abs(math.sin(t * 12)) * 20
    w.append(X(pk))
    if not laugh:
        hx = 540 + 0.5 * 122 + math.sin(-2.0) * 0.5 * 172 * 0
        w.append(lambda c: megaphone(c, 600, BY - 250, 0.8, -0.25, t, blast=1.0 if u > sh - 0.1 else 0.3))
    w.append(lambda c: balcony_front(c, 540, t))
    w.append(lambda c: army(c, t, u, -200, 0, n=18, seed=9, span=0, y_rows=(FLOOR + 60, FLOOR + 200), scale=(0.6, 0.75), look=(0, -1)))
    w.append(lambda c: xmas_tree(c, 60, FLOOR, 1.2, t, gold=True, sparkle_=0.6))
    if laugh:
        SCR.append(lambda c: wobble_text(c, "HAHAHA!", 540, 720, 100 * pop_in(u, 0.1), GREEN, t, sw=12))
    if u > sh - 0.1:
        SCR.append(lambda c: say(c, 540, 1250, ["HIER GIBT'S DIE", "MEISTEN LICHTER!"], pop_in(u, sh - 0.1), tail=(0.3, -1), size=62, col=rgb("FFF3B0")))
    LAB.append(lambda c: wobble_text(c, "KEVIN LOCKT SIE!", 540, 1730, 105 * eback(prog(u, lg1, lg1 + 0.25)), GREEN, t, sw=16) if u > lg1 else
               text_out(c, "KEVIN…", 540, 1730, 100 * pop_in(u, 0.05), WHITE, sw=14))
    return dict(world=w, ui=ui, cam=dict(z=lerp(1.25, 0.95, eio(prog(u, sh - 1.0, d))), fx=540, fy=lerp(BY - 180, BY + 200, eio(prog(u, sh - 1.0, d)))))


def S6(t, u, d):
    """Verfolgungsjagd über den Weihnachtsmarkt."""
    w, ui = [], []
    wm = V(6, 31.28)
    off = u * 650
    labels = [("GLÜHOBST", RED), ("MANDELN", GREEN), ("KUGELN", BLUE), ("SOCKEN", rgb("8E24AA")), ("KERZEN", rgb("FB8C00"))]

    def bg(c):
        sky(c, rgb("1A2350"), rgb("4A5A9A")); stars(c, t, 0.8, seed=3)
        k0 = int(math.floor(off / 460)) - 2
        for k in range(k0, k0 + 6):
            lab, col = labels[k % 5]
            stall(c, k * 460 - off + 230, col, lab, t)
        c.rectangle(-900, FLOOR - 20, W + 1800, H + 900); c.set_source_rgb(*SNOW); c.fill()
        line(c, [(-900, FLOOR - 20), (W + 900, FLOOR - 20)], 6)
        pts = [(x, 260 + 60 * math.sin((x + off) / 200)) for x in range(-300, 1400, 40)]
        line(c, pts, 4, OUT)
        for j, (px, py) in enumerate(pts):
            on = math.sin(t * 8 + j) > 0
            c.new_path(); c.arc(px, py + 14, 12, 0, 2 * math.pi); fill_out(c, [RED, YEL, BLUE, GREEN, PINK][(j + int(off / 40)) % 5] if on else rgb("666666"), 3)
    w.append(bg)
    ph = t * 22
    gx = 820 + 40 * math.sin(t * 2)
    w.append(lambda c: gift(c, gx, FLOOR + 120 - abs(math.sin(ph)) * 40, 250, 220, BIGC, BIGR, t, eyes=1.0, legs=1.0, ph=ph, look=(-1, 0), mouth="smile", rot=0.1))
    p = walk(bob(x=300, y=FLOOR + 140, s=0.58, mouth="o", ma=1.2, es=1.2, look=(1, 0), brow=0.5), t, speed=20, amp=0.6)
    p["arm_r"] = 1.9 + 0.2 * math.sin(t * 20)
    w.append(X(p))
    ui.append(lambda c: snowfall(c, t, 0.7, 40))
    SCR.append(lambda c: say(c, 330, 760, "HALT! STOPP!", pop_in(u, 0.3), tail=(0, 1), size=62))
    LAB.append(lambda c: wobble_text(c, "WEIHNACHTSMARKT!", 540, 1730, 100 * eback(prog(u, wm, wm + 0.25)), YEL, t, sw=16) if u > wm else
               text_out(c, "HINTERHER!", 540, 1730, 110 * pop_in(u, 0.05), WHITE, sw=14))
    return dict(world=w, ui=ui, cam=dict(z=0.92, fx=540, fy=1150 + 10 * math.sin(t * 20)))


def S7(t, u, d):
    """Eisbahn – Bob schlittert und kracht in den Lebkuchenstand."""
    w, ui = [], []
    sl = V(7, 32.4); kr = V(7, 33.8)
    hit = u > kr
    w.append(lambda c: ice_rink(c, t, off=0))
    w.append(lambda c: stall(c, 900, rgb("8D5524"), "LEBKUCHEN", t, ginger=not hit))
    q = prog(u, sl - 0.2, kr)
    bx = lerp(120, 760, eio(q))
    if not hit:
        p = bob(x=bx, y=FLOOR + 60, s=0.55, rot=0.25 * math.sin(t * 6), mouth="o", ma=1.4, es=1.5, arm_l=-1.8 + 0.6 * math.sin(t * 14),
                arm_r=1.8 - 0.6 * math.sin(t * 14), leg_l=-0.5, leg_r=0.6, brow_up=20)
    else:
        v = u - kr
        p = bob(x=880 + 20 * math.sin(v * 30) * math.exp(-v * 4), y=FLOOR - 230, s=0.5, center=True, rot=2.7 + 0.1 * math.sin(t * 6), mouth="o", ma=1.0,
                stars=1.0, blink=0.3, arm_l=-2.4, arm_r=2.4, leg_l=0.6, leg_r=-0.6)
    w.append(X(p))
    if not hit:
        for k in range(5):
            ui.append(lambda c, k=k: line(c, [(bx - 60 - k * 50, FLOOR + 70 + k * 4), (bx - 100 - k * 50, FLOOR + 70 + k * 4)], 6, WHITE, 0.8 - k * 0.15))
        SCR.append(lambda c: wobble_text(c, "WUUUSCH!", 360, 760, 80 * pop_in(u, sl), WHITE, t, sw=10))
    else:
        v = u - kr
        r = random.Random(13)
        for k in range(12):
            an = -math.pi / 2 + r.uniform(-1.4, 1.4); vv = r.uniform(400, 900)
            hx = 860 + math.cos(an) * vv * v; hy = FLOOR - 350 + math.sin(an) * vv * v + 900 * v * v
            rr = r.uniform(-5, 5)
            ui.append(lambda c, hx=hx, hy=hy, rr=rr: gingerbread_heart(c, hx, hy, 1.3, rr * v))
        SCR.append(lambda c: wobble_text(c, "KRACH!", 640, 760, 140 * pop_in(u, kr), RED, t, sw=14))
    LAB.append(lambda c: wobble_text(c, "VOLL REIN!", 540, 1730, 130 * eback(prog(u, kr, kr + 0.25)), RED, t, sw=16) if hit else
               text_out(c, "EISBAHN!", 540, 1730, 110 * pop_in(u, 0.05), ICEB, sw=14))
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[7] + kr, 0.2)],
                cam=dict(z=lerp(0.95, 1.2, eio(prog(u, kr - 0.4, kr + 0.3))), fx=lerp(540, 760, eio(prog(u, 0, kr))), fy=lerp(1150, 1150, 1)))


def S8(t, u, d):
    """Tor knallt zu – Paket ist drinnen."""
    w, ui = [], []
    kn = V(8, 37.2); dr = V(8, 39.64)
    op = 1 - eo(prog(u, kn - 0.25, kn + 0.05))
    w.append(lambda c: (sky(c, rgb("1B2A5A"), rgb("5A6AAA")), stars(c, t, 0.8)))
    w.append(lambda c: villa(c, 540, t, night=0.5))
    w.append(lambda c: (c.rectangle(-900, FLOOR - 40, W + 1800, H + 900), c.set_source_rgb(*SNOW), c.fill(), line(c, [(-900, FLOOR - 40), (W + 900, FLOOR - 40)], 6)))
    gy = FLOOR + 20
    w.append(lambda c: gift(c, 540 + 30 * math.sin(t * 2), gy, 200, 175, BIGC, BIGR, t, eyes=1.0, legs=1.0, look=(0, 1), mouth="o" if u > kn else "smile"))
    w.append(lambda c: fence(c, 540, t, open_=op))
    bx = lerp(-200, 540, eo(prog(u, 0, kn - 0.1)))
    sad = u > kn + 0.3
    p = bob(x=bx, y=FLOOR + 300, s=0.6, mouth="o" if not sad else "frown", ma=1.2, es=1.2, look=(0, -0.6), tears=prog(u, dr, dr + 0.4),
            arm_l=-2.3 if sad else -0.3, arm_r=2.3 if sad else 0.3, brow=0.6 if sad else None)
    if u < kn - 0.1:
        walk(p, t, speed=18, amp=0.5)
    w.append(X(p))
    if u > kn - 0.05:
        SCR.append(lambda c: wobble_text(c, "KNALL!", 540, 760, 130 * pop_in(u, kn - 0.05), WHITE, t, sw=14))
    LAB.append(lambda c: wobble_text(c, "ZU SPÄT!", 540, 1730, 140 * eback(prog(u, kn, kn + 0.25)), RED, t, sw=16) if u > kn else
               text_out(c, "KEVINS TOR…", 540, 1730, 100 * pop_in(u, 0.05), WHITE, sw=14))
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.05, 0, 0.15), 0.35 * prog(u, kn, dr))],
                cam=dict(z=lerp(0.85, 1.1, eio(prog(u, 0, d))), fx=540, fy=lerp(1050, 1250, eio(prog(u, 0, d)))))


def curb_scene(c, t, night=1.0):
    town(c, t, snow=1.0, night=night, off=300)
    lamp(c, 880, 1.0, t)
    rrect(c, -900, FLOOR - 60, W + 1800, 50, 0); fill_out(c, rgb("9AA3B5"), 6)


def S9(t, u, d):
    """Bob sitzt allein im Schnee."""
    w, ui = [], []
    kg = V(9, 42.16)
    w.append(lambda c: curb_scene(c, t))
    p = bob(x=480, y=FLOOR - 40, s=0.6, sit=1.0, mouth="frown", ma=1.0, look=(0, 0.8), brow=0.8, tears=prog(u, 0.3, 1.0), tt=t,
            head_rot=-0.1, arm_l=-0.2, arm_r=0.2)
    w.append(X(p))
    w.append(lambda c: bob_scarf(c, p))
    ui.append(lambda c: snowfall(c, t, 0.9, 45, big=0.9))
    LAB.append(lambda c: wobble_text(c, "KEIN WEIHNACHTEN…", 540, 1730, 98 * eback(prog(u, kg, kg + 0.3)), ICEB, t, sw=16) if u > kg else
               text_out(c, "ALLEIN…", 540, 1730, 100 * pop_in(u, 0.1), WHITE, sw=14))
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.02, 0.02, 0.12), 0.65)],
                cam=dict(z=lerp(0.9, 1.25, eio(prog(u, 0, d))), fx=480, fy=lerp(1000, 1180, eio(prog(u, 0, d)))))


def S10(t, u, d):
    """Da raschelt es."""
    w, ui = [], []
    ra = V(10, 44.88)
    w.append(lambda c: curb_scene(c, t))
    turned = u > ra + 0.4
    p = bob(x=480, y=FLOOR - 40, s=0.6, sit=1.0, mouth="o" if turned else "frown", ma=0.8, look=(1, 0.5) if turned else (0, 0.8),
            brow=None if turned else 0.8, es=1.0 + 0.3 * turned, tears=0.5 * (1 - turned), arm_l=-0.2, arm_r=0.2)
    w.append(X(p))
    w.append(lambda c: bob_scarf(c, p))
    shake = 8 * math.sin(t * 40) * (u > ra)
    w.append(lambda c: gift(c, 790 + shake, FLOOR - 20, 130, 105, CRUMP, t=t, crumple=1.0, eyes=0.0))
    ui.append(lambda c: snowfall(c, t, 0.9, 45, big=0.9))
    if u > ra:
        SCR.append(lambda c: wobble_text(c, "RASCHEL…", 760, 900, 80 * pop_in(u, ra), WHITE, t, sw=10))
    LAB.append(lambda c: text_out(c, "PSST…", 540, 1730, 100 * pop_in(u, 0.05), WHITE, sw=14))
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.02, 0.02, 0.12), 0.65)],
                cam=dict(z=lerp(1.25, 1.5, eio(prog(u, 0, d))), fx=lerp(480, 650, eio(prog(u, 0, d))), fy=1180))


def S11(t, u, d):
    """Zerknittertes Päckchen zittert in der Kälte."""
    w, ui = [], []
    kw = V(11, 50.48)
    w.append(lambda c: curb_scene(c, t))
    p = bob(x=430, y=FLOOR - 40, s=0.6, sit=1.0, mouth="o", ma=0.7, look=(1, 0.6), es=1.1, arm_l=-0.2, arm_r=0.6, brow=0.4)
    w.append(X(p))
    w.append(lambda c: bob_scarf(c, p))
    shiv = 4 * math.sin(t * 50)
    opn = eback(prog(u, 0.2, 0.6))
    w.append(lambda c: gift(c, 760 + shiv, FLOOR - 20, 130, 105, CRUMP, t=t, crumple=1.0, eyes=opn, look=(-1, -0.3), mouth="frown",
                            blink=1.0 if (t % 2.2) > 0.12 else 0.1))
    if u > kw:
        ui.append(lambda c: (c.save(), c.translate(800, FLOOR - 170), c.scale(1, 1),
                             c.new_path(), c.arc(0, 0, 9, 0, 2 * math.pi), c.set_source_rgba(*TEAR, 1), c.fill(), c.restore()))
    ui.append(lambda c: snowfall(c, t, 0.9, 45, big=0.9))
    for k in range(3):
        ui.append(lambda c, k=k: text_out(c, "~", 700 + k * 50 + 8 * math.sin(t * 9 + k), FLOOR - 220 - 20 * k, 50, ICEB, 0.8, sw=0))
    LAB.append(lambda c: wobble_text(c, "KEINER WOLLTE ES…", 540, 1730, 96 * eback(prog(u, kw, kw + 0.3)), ICEB, t, sw=16) if u > kw else
               text_out(c, "OHNE SCHLEIFE…", 540, 1730, 96 * pop_in(u, 0.05), WHITE, sw=14))
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.02, 0.02, 0.12), 0.55)],
                cam=dict(z=lerp(1.7, 1.95, eio(prog(u, 0, d))), fx=lerp(700, 740, eio(prog(u, 0, d))), fy=FLOOR - 160))


def S12(t, u, d):
    """Bob wickelt es in seinen Schal und trägt es heim."""
    w, ui = [], []
    wk = V(12, 52.32); tr = V(12, 53.8)
    if u < tr:
        w.append(lambda c: curb_scene(c, t))
        p = bob(x=560, y=FLOOR - 40, s=0.6, sit=1.0, mouth="smile", ma=1.0, look=(1, 0.6), arm_l=-0.3, arm_r=1.2, blush=0.5)
        w.append(X(p))
        sc = eo(prog(u, wk, tr - 0.1))
        w.append(lambda c: gift(c, 760, FLOOR - 20, 130, 105, CRUMP, t=t, crumple=1.0, eyes=1.0, look=(-1, -0.4),
                                mouth="smile" if sc > 0.5 else "o", scarf=sc))
        cam = dict(z=1.4, fx=660, fy=FLOOR - 200)
    else:
        v = u - tr
        off = v * 260
        w.append(lambda c: town(c, t, snow=1.0, night=1.0, off=600 + off))
        p = walk(bob(x=500, y=FLOOR + 80, s=0.6, mouth="smile", ma=1.0, look=(1, 0), blush=0.5), t, speed=10, amp=0.3)
        p["arm_l"] = -1.3; p["arm_r"] = 1.3
        w.append(X(p))
        hy = p["y"] - 300 * 0.6
        w.append(lambda c: gift(c, 500, hy + 40, 130, 105, CRUMP, t=t, crumple=1.0, eyes=1.0, look=(-1, -0.5), mouth="smile", scarf=1.0,
                                blink=1.0 if (t % 2) > 0.12 else 0.1))
        ui.append(lambda c: hearts_burst(c, t, ST[12] + tr + 0.2, 500, hy - 120, 6))
        cam = dict(z=1.05, fx=540, fy=1150)
    ui.append(lambda c: snowfall(c, t, 0.9, 45, big=0.9))
    LAB.append(lambda c: wobble_text(c, "KOMM MIT MIR!", 540, 1730, 110 * eback(prog(u, wk, wk + 0.25)), PINK, t, sw=16) if u > wk else
               text_out(c, "BOB…", 540, 1730, 100 * pop_in(u, 0.05), WHITE, sw=14))
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.05, 0.02, 0.1), 0.35)], cam=cam)


def S13(t, u, d):
    """Kevins Tor fliegt auf – Preisschilder!"""
    w, ui = [], []
    au = V(13, 55.84); ps = V(13, 58.72)
    op = eback(prog(u, au, au + 0.3))
    tg = prog(u, ps - 0.2, ps + 0.3)
    w.append(lambda c: (sky(c, rgb("1B2A5A"), rgb("5A6AAA")), stars(c, t, 0.8)))
    w.append(lambda c: villa(c, 540, t, night=0.5))
    w.append(lambda c: (c.rectangle(-900, FLOOR - 40, W + 1800, H + 900), c.set_source_rgb(*SNOW), c.fill(), line(c, [(-900, FLOOR - 40), (W + 900, FLOOR - 40)], 6)))
    angry = u > ps
    pk = kev(x=540, y=FLOOR - 10, s=0.5, mouth="o" if angry else "grin", ma=1.3, es=1.0 + 0.4 * angry, look=(0, 0.3),
             arm_l=-2.5 if angry else -0.3, arm_r=2.5 if angry else 1.4)
    w.append(X(pk))
    w.append(lambda c: fence(c, 540, t, open_=op))
    sp = 0 if u < au else 520
    w.append(lambda c: army(c, t, u - au if u > au else 0, 540, -sp, n=14, seed=11, span=0,
                            y_rows=(FLOOR + 220, FLOOR + 360), scale=(0.65, 0.8), tags=tg, look=(-1, 0)))
    if u > au:
        SCR.append(lambda c: wobble_text(c, "BAMM!", 540, 760, 120 * pop_in(u, au), WHITE, t, sw=14))
    if u > ps:
        SCR.append(lambda c: (c.save(), c.translate(800, 880), c.rotate(0.2), c.scale(pop_in(u, ps), pop_in(u, ps)),
                              rrect(c, -170, -60, 340, 120, 20), fill_out(c, WHITE, 8), text_out(c, "99 €", 0, 26, 80, RED, sw=0), c.restore()))
    LAB.append(lambda c: wobble_text(c, "PREISSCHILDER?!", 540, 1730, 105 * eback(prog(u, ps, ps + 0.25)), RED, t, sw=16) if u > ps else
               text_out(c, "PLÖTZLICH…", 540, 1730, 100 * pop_in(u, 0.05), WHITE, sw=14))
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[13] + au, 0.2)],
                cam=dict(z=lerp(0.8, 1.0, eio(prog(u, 0, d))), fx=540, fy=lerp(1050, 1150, eio(prog(u, 0, d)))))


def S14(t, u, d):
    """Alle Geschenke rennen zu Bob, vorneweg sein großes Paket."""
    w, ui = [], []
    bb = V(14, 62.4); gp = V(14, 63.68)
    w.append(lambda c: house_front(c, 380, t))
    ui.append(lambda c: snowfall(c, t, 0.8, 40))
    hugged = u > gp + 0.4
    p = bob(x=300, y=FLOOR + 200, s=0.6, mouth="grin" if u > bb else "o", ma=1.3, happy=hugged, look=(1, 0), es=1.3,
            arm_l=-2.4 if not hugged else -1.2, arm_r=2.4 if not hugged else 1.2, blush=0.5 * hugged)
    if hugged:
        p["y"] -= abs(math.sin(t * 8)) * 40
    w.append(X(p))
    w.append(lambda c: gift(c, 300, FLOOR + 150 - (abs(math.sin(t * 8)) * 40 if hugged else 0) - 130 * hugged, 130, 105, CRUMP, t=t, crumple=1.0,
                            eyes=1.0, mouth="smile", scarf=1.0, look=(1, -0.5)) if not hugged else None)
    q = prog(u, 0, gp + 0.4)
    gx = lerp(1300, 420, eo(q))
    if not hugged:
        w.append(lambda c: gift(c, gx, FLOOR + 220 - abs(math.sin(t * 20)) * 50, 230, 200, BIGC, BIGR, t, eyes=1.0, legs=1.0, ph=t * 20,
                                look=(-1, 0), mouth="smile", rot=-0.1))
    else:
        w.append(lambda c: gift(c, 420, FLOOR + 190 - abs(math.sin(t * 8)) * 40, 230, 200, BIGC, BIGR, t, eyes=1.0, legs=1.0, look=(-1, -0.4),
                                mouth="smile", rot=-0.25, blink=1.0 if (t % 1.5) > 0.12 else 0.1))
    w.append(lambda c: army(c, t, u, 1500, -520, n=20, seed=21, span=0, y_rows=(FLOOR + 100, FLOOR + 260, FLOOR + 400), scale=(0.55, 0.7, 0.85), look=(-1, 0), stop=560))
    if hugged:
        ui.append(lambda c: hearts_burst(c, t, ST[14] + gp + 0.4, 360, FLOOR - 250, 12))
    LAB.append(lambda c: wobble_text(c, "ALLE ZU BOB!", 540, 1730, 120 * eback(prog(u, bb, bb + 0.25)), YEL, t, sw=16) if u > bb else
               text_out(c, "SIE FLÜCHTEN!", 540, 1730, 100 * pop_in(u, 0.05), WHITE, sw=14))
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.85, 1.0, eio(prog(u, 0, d))), fx=lerp(600, 480, eio(prog(u, 0, d))), fy=lerp(1150, 1250, eio(prog(u, 0, d)))))


def S15(t, u, d):
    """Abends am Kamin: das kleine Päckchen öffnet sich – Mini-Weihnachtsmann."""
    w, ui = [], []
    op = V(15, 65.2); wm = V(15, 68.72)
    w.append(lambda c: liv_room(c, t, night=0.5, outside_night=1.0))
    w.append(lambda c: fireplace(c, 820, t))
    w.append(lambda c: xmas_tree(c, 150, FLOOR + 10, 0.8, t))
    w.append(lambda c: gift(c, 330, FLOOR + 20, 200, 175, BIGC, BIGR, t, eyes=1.0, legs=0.0, look=(1, 0), mouth="smile"))
    p = bob(x=560, y=FLOOR, s=0.55, sit=1.0, mouth="o" if u > op else "smile", ma=1.0 + 0.4 * (u > wm), es=1.0 + 0.5 * (u > wm), look=(0.6, 0.6),
            arm_l=-0.3, arm_r=0.3, brow_up=20 * (u > wm))
    w.append(X(p))
    lidk = prog(u, op, op + 0.6)
    gy = FLOOR + 60
    w.append(lambda c: gift(c, 760, gy, 160, 130, CRUMP, t=t, crumple=1.0, eyes=0.0, glow=lidk * (0.7 + 0.3 * math.sin(t * 6)), scarf=1.0 - lidk))
    if lidk > 0.01:
        ui.append(lambda c: (c.save(), c.new_path(), c.move_to(760 - 60, gy - 120), c.line_to(760 - 200, gy - 900), c.line_to(760 + 200, gy - 900),
                             c.line_to(760 + 60, gy - 120), c.close_path(), c.set_source_rgba(1, 0.95, 0.6, 0.35 * lidk), c.fill(), c.restore()))
        ui.append(lambda c: [sparkle(c, 760 + 120 * math.sin(t * 2 + k), gy - 300 - 80 * k + 30 * math.sin(t * 3 + k), 26, lidk) for k in range(5)])
    sq = eback(prog(u, wm - 0.15, wm + 0.25))
    w.append(lambda c: mini_santa(c, 760, gy - 120 - 30 * sq, 0.42 * sq, t))
    if u > wm:
        SCR.append(lambda c: wobble_text(c, "HO HO!", 760, 760, 90 * pop_in(u, wm + 0.2), WHITE, t, sw=12))
    LAB.append(lambda c: wobble_text(c, "MINI-WEIHNACHTSMANN!", 540, 1730, 72 * eback(prog(u, wm, wm + 0.25)), RED, t, sw=14) if u > wm else
               text_out(c, "DAS PÄCKCHEN…", 540, 1730, 100 * pop_in(u, 0.05), WHITE, sw=14))
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.1, 0.03, 0.0), 0.35)],
                cam=dict(z=lerp(1.0, 1.4, eio(prog(u, op, wm))), fx=lerp(560, 720, eio(prog(u, op, wm))), fy=lerp(1150, 1250, eio(prog(u, op, wm)))))


def S16(t, u, d):
    """Twist: Mini-Weihnachtsmann zwinkert – Bob bekommt die Mütze."""
    w, ui = [], []
    zw = V(16, 69.88); gl = V(16, 70.64); du = V(16, 72.72)
    w.append(lambda c: liv_room(c, t, night=0.5, outside_night=1.0))
    w.append(lambda c: fireplace(c, 820, t))
    w.append(lambda c: xmas_tree(c, 150, FLOOR + 10, 0.8, t, sparkle_=prog(u, du, du + 0.3)))
    w.append(lambda c: gift(c, 330, FLOOR + 20, 200, 175, BIGC, BIGR, t, eyes=1.0, look=(1, -0.3), mouth="o" if u > du else "smile"))
    hat = eo(prog(u, du - 0.1, du + 0.4))
    p = bob(x=560, y=FLOOR, s=0.55, sit=1.0, mouth="grin" if u > du + 0.3 else "o", ma=1.3, es=1.3, happy=u > du + 0.6, look=(0.6, 0.4),
            arm_l=-0.3 if u < du + 0.3 else -2.4, arm_r=0.3 if u < du + 0.3 else 2.4, blush=0.5 * hat)
    w.append(X(p))
    w.append(lambda c: santa_hat(c, p, hat, t))
    gy = FLOOR + 60
    w.append(lambda c: gift(c, 760, gy, 160, 130, CRUMP, t=t, crumple=1.0, glow=0.8))
    wink = 1.0 if zw < u < zw + 0.6 else 0.0
    w.append(lambda c: mini_santa(c, 760, gy - 150, 0.42, t, wink=wink, wave=1.0 if u > gl else 0.0))
    if u > gl - 0.1:
        SCR.append(lambda c: say(c, 540, 760, ["Nächstes Jahr suchst", "DU die Geschenke aus!"], pop_in(u, gl - 0.1), tail=(0.5, 1), size=56, col=rgb("FFF3B0")))
    if u > du + 0.3:
        ui.append(lambda c: hearts_burst(c, t, ST[16] + du + 0.3, 560, FLOOR - 500, 10))
    LAB.append(lambda c: wobble_text(c, "BOB = WEIHNACHTSMANN?!", 540, 1730, 64 * eback(prog(u, du, du + 0.25)), RED, t, sw=14) if u > du else
               text_out(c, "*ZWINKER*", 540, 1730, 100 * pop_in(u, zw), WHITE, sw=14))
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.1, 0.03, 0.0), 0.3)],
                cam=dict(z=lerp(1.4, 1.15, eio(prog(u, du - 0.5, du + 0.5))), fx=lerp(720, 620, eio(prog(u, du - 0.5, du + 0.5))), fy=1230))


def S17(t, u, d):
    w, ui = [], []
    schreib = V(17, 76.04)
    folge = V(17, 77.6)
    w.append(lambda c: town(c, t, snow=1.0, night=1.0))
    ui.append(lambda c: snowfall(c, t, 1.0, 80, seed=11))
    kq = prog(u, 0, 0.3)

    def endcard(c):
        c.set_source_rgba(0.04, 0.04, 0.12, 0.72 * kq); c.paint()
        s1 = max(0.001, eback(prog(u, 0.05, 0.35)))
        text_out(c, "Welches Geschenk würde", 540, 440, 66 * s1, WHITE)
        text_out(c, "zu DIR laufen?", 540, 570, 100 * s1, YEL, sw=16)
        s2 = max(0.001, eback(prog(u, 0.4, 0.7)))
        p = bob(x=330, y=1180, s=0.45 * s2, look=(1, -0.2), mouth="grin", ma=1.2, happy=True, arm_l=-2.2, arm_r=2.2, blush=0.4)
        p["y"] -= abs(math.sin(t * 6)) * 30
        draw_bob(c, p); santa_hat(c, p, 1.0, t)
        gift(c, 620, 1180 - abs(math.sin(t * 6 + 1)) * 30, 170 * s2, 150 * s2, BIGC, BIGR, t, eyes=1.0, legs=1.0, ph=t * 6, mouth="smile", look=(-1, 0))
        gift(c, 800, 1180 - abs(math.sin(t * 6 + 2)) * 30, 110 * s2, 90 * s2, CRUMP, t=t, crumple=1.0, eyes=1.0, mouth="smile", scarf=1.0, look=(-1, 0))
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
IMPACTS += [(VA(0, 3.8), 0.5), (VA(1, 6.08), 0.4), (VA(1, 9.12), 0.3), (VA(2, 12.88), 0.4), (VA(7, 33.8), 0.9), (VA(8, 37.2), 0.8),
            (VA(13, 55.84), 0.7), (VA(13, 58.72), 0.3), (VA(14, 63.68) + 0.4, 0.3), (VA(15, 68.72), 0.3), (VA(16, 72.72), 0.4)]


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
        os.makedirs("stills36", exist_ok=True)
        for ts in sys.argv[2:]:
            render_png(float(ts), f"stills36/f_{float(ts):05.2f}.png")
    elif sys.argv[1] == "st":
        print(ST, DUR)
    else:
        render_range(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
