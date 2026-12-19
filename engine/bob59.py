#!/usr/bin/env python3
"""Was wäre, wenn jede Silvester-Rakete einen Wunsch mitnimmt – und Kevin alle Raketen klaut? (>60 s)

Neu: Wunsch-Raketen mit Leuchten + Summ-Noten, Flüster-Funken, Marktplatz mit Riesen-Tanne, Lichterkette und
Raketen-Ständer, Uhrturm mit 23-Uhr-BONG, Konfetti-Spur mit grünen Fußabdrücken, Hafen bei Nacht (Kran, Boote,
Lagerhalle 7), Lagerhallen-Inneres (Wellblech, Holzbalken, Kisten, Hängelampen, Dachluke), Raketen-Turm,
Blechdose, Wunderkerze, Countdown, Massenstart durch die Dachluke, Feuerwerks-Explosionen, Raketen fliegen
nach Hause (Schnee für Lena, Papa für Mia, Oma Inge mit Familie), Kevin allein im Rauch,
Twist: winzige grüne Rakete flüstert mit Kevins Stimme „Ich will einen Freund.“"""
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
from bob35 import puff, snowfall, snowflake, town
from bob41 import speed_lines, PA
from bob44 import glow
from bob48 import oma, draw_oma

try:
    from vo59_segments import SEGS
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


KEV = rgb("5DBB63"); LENA = rgb("F5C542"); MIA = rgb("4A90E2"); TOM = rgb("9B59B6")
N1 = rgb("0D1033"); N2 = rgb("2C2A6B"); N3 = rgb("553A7A")
SNOWC = rgb("F4F8FF"); SNOWS = rgb("C9D6EE")
WOODA = rgb("8A5A33"); WOODB = rgb("5E3A1E"); WOODC = rgb("B07A48")
METAL = rgb("5C6B82"); METAL2 = rgb("46546B"); CONC = rgb("6E7180"); CONC2 = rgb("595C6B")
WATER = rgb("1B3A6B"); WATER2 = rgb("0F2550")
RCOLS = [rgb("FF4D4D"), rgb("FFC93C"), rgb("4ECDC4"), rgb("A06CD5"), rgb("FF8FB1"), rgb("3DDC84"), rgb("4A90E2"), rgb("FF9F43")]
FWC = [(1, 0.35, 0.35), (1, 0.85, 0.3), (0.4, 0.9, 1), (0.75, 0.5, 1), (1, 0.6, 0.85), (0.5, 1, 0.6)]


def kevin(**kw):
    d = dict(body=KEV, cap=True, euro=True); d.update(kw); return bob(**d)


def lena(**kw):
    d = dict(body=LENA, bow=True); d.update(kw); return bob(**d)


def mia(**kw):
    d = dict(body=MIA, bow=True); d.update(kw); return bob(**d)


def tom(**kw):
    d = dict(body=TOM); d.update(kw); return bob(**d)


def hand(p, side=1):
    a = p["arm_r"] if side > 0 else p["arm_l"]
    s = p["s"]; m = -1 if p["mirror"] else 1
    hx = side * 122 + math.sin(a) * 172; hy = -92 + math.cos(a) * 172
    return p["x"] + hx * s * p["sx"] * m, p["y"] + (-240 + p["sit"] * 110 + hy) * s * p["sy"]


def D(p):
    return lambda c: draw_bob(c, p)


# ------------------------------------------------------------------ Requisiten
def night_sky(c, t, top=N1, bot=N2, n=45, seed=5):
    g = cairo.LinearGradient(0, -900, 0, 1700)
    g.add_color_stop_rgb(0, *top); g.add_color_stop_rgb(1, *bot)
    c.rectangle(-1200, -1200, W + 2400, 4400); c.set_source(g); c.fill()
    r = random.Random(seed)
    for k in range(n):
        star(c, r.uniform(-500, 1600), r.uniform(-700, 1100), r.uniform(5, 12), t * 0.3 + k, rgb("FFF4C2"),
             0.35 + 0.35 * math.sin(t * 3 + k))


def wish_rocket(c, x, y, rot, s, col, t, fire=0.0, glow_a=0.0, face=0.0, stick=True):
    """(x, y) = Rumpfmitte; rot=0 zeigt nach oben."""
    if s <= 0.005:
        return
    if glow_a > 0.01:
        glow(c, x, y, 260 * s, (1, 0.9, 0.5), glow_a)
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    if fire > 0.01:
        fl = 1 + 0.25 * math.sin(t * 60)
        c.new_path(); c.move_to(-26, 80); c.curve_to(-30, 80 + 120 * fire * fl, 30, 80 + 120 * fire * fl, 26, 80); c.close_path()
        c.set_source_rgba(1, 0.55, 0.1, 0.9); c.fill()
        c.new_path(); c.move_to(-14, 80); c.curve_to(-16, 80 + 70 * fire * fl, 16, 80 + 70 * fire * fl, 14, 80); c.close_path()
        c.set_source_rgba(1, 0.95, 0.5, 1); c.fill()
    if stick:
        line(c, [(18, 70), (18, 300)], 9, WOODC)
    for sg in (-1, 1):
        c.new_path(); c.move_to(sg * 30, 30); c.line_to(sg * 58, 92); c.line_to(sg * 30, 80); c.close_path(); fill_out(c, lerp_c(col, OUT, 0.25), 5)
    rrect(c, -32, -95, 64, 180, 14); fill_out(c, col, 6)
    line(c, [(-32, -20), (32, -20)], 9, WHITE, 0.8)
    line(c, [(-32, 25), (32, 25)], 9, WHITE, 0.8)
    c.new_path(); c.move_to(-36, -95); c.line_to(0, -170); c.line_to(36, -95); c.close_path(); fill_out(c, rgb("FFE9A8"), 6)
    if not fire:
        c.new_path(); c.move_to(0, 85); c.curve_to(-20, 105, 20, 120, -6, 140); c.set_source_rgb(*OUT); c.set_line_width(4); c.stroke()
    if face > 0.01:
        for sg in (-1, 1):
            c.new_path(); c.arc(sg * 13, -55, 8, 0, 2 * math.pi); c.set_source_rgba(*OUT, face); c.fill()
        c.new_path(); c.arc(0, -40, 10, 0.2, math.pi - 0.2); c.set_source_rgba(*OUT, face); c.set_line_width(4); c.stroke()
    c.restore()


def notes(c, x, y, t, k, a=1.0):
    ph = (t * 0.8 + k * 0.37) % 1
    text_out(c, "♪" if k % 2 else "♫", x + 30 * math.sin(t * 3 + k), y - 120 * ph, 46, rgb("FFE9A8"), a * (1 - ph), sw=5)


def burst(c, t, t0, x, y, col=(1, 0.8, 0.3), R=320, n=26, dur=1.6, seed=1):
    d = t - t0
    if d < 0 or d > dur:
        return
    q = d / dur; r = random.Random(seed)
    if q < 0.15:
        glow(c, x, y, R * 0.8, col, 0.7 * (1 - q / 0.15))
    for k in range(n):
        a = k / n * 2 * math.pi + r.uniform(-0.1, 0.1)
        v = R * r.uniform(0.75, 1.05)
        rr = v * eo(min(1, q * 1.6))
        px = x + math.cos(a) * rr; py = y + math.sin(a) * rr + 160 * q * q
        tx = x + math.cos(a) * rr * 0.75; ty = y + math.sin(a) * rr * 0.75 + 120 * q * q
        al = 1 - q
        c.new_path(); c.move_to(tx, ty); c.line_to(px, py); c.set_source_rgba(*col, al * 0.6); c.set_line_width(6)
        c.set_line_cap(cairo.LINE_CAP_ROUND); c.stroke()
        c.new_path(); c.arc(px, py, 9 * (1 - q * 0.5), 0, 2 * math.pi); c.set_source_rgba(*[min(1, v_ + 0.25) for v_ in col], al); c.fill()


def bursts_loop(c, t, spots, period=2.4, seed=3, R=280):
    for k, (bx, by) in enumerate(spots):
        t0 = math.floor((t + k * period / len(spots)) / period) * period - k * period / len(spots)
        burst(c, t, t0, bx, by, FWC[(k + int(t0 / period)) % len(FWC)], R, 24, 1.6, seed + k + int(t0 * 7))


def trail(c, pts, col=(1, 0.85, 0.4), a=0.8, w=10):
    if len(pts) < 2:
        return
    for k in range(1, len(pts)):
        f = k / len(pts)
        line(c, [pts[k - 1], pts[k]], w * f, col, a * f)


def string_lights(c, t, x0, x1, y, sag=90, n=16):
    c.new_path(); c.move_to(x0, y); c.curve_to(x0 + (x1 - x0) * 0.3, y + sag * 1.3, x0 + (x1 - x0) * 0.7, y + sag * 1.3, x1, y)
    c.set_source_rgb(*OUT); c.set_line_width(4); c.stroke()
    for k in range(n + 1):
        f = k / n
        bx = lerp(x0, x1, f); by = y + sag * 4 * f * (1 - f)
        col = RCOLS[k % len(RCOLS)]
        on = 0.6 + 0.4 * math.sin(t * 5 + k * 1.3)
        glow(c, bx, by + 14, 40, col, 0.35 * on)
        c.new_path(); c.arc(bx, by + 14, 11, 0, 2 * math.pi); fill_out(c, lerp_c(col, WHITE, 0.3 * on), 3)


def xmas_tree(c, x, base, s, t):
    c.save(); c.translate(x, base); c.scale(s, s)
    rrect(c, -30, -80, 60, 80, 6); fill_out(c, WOODB, 6)
    for k, (w_, y_) in enumerate(((260, -80), (210, -250), (160, -400), (110, -530))):
        c.new_path(); c.move_to(-w_, y_); c.line_to(0, y_ - 230); c.line_to(w_, y_); c.close_path(); fill_out(c, rgb("2E8B57"), 7)
        c.new_path(); c.move_to(-w_ + 15, y_ - 4); c.line_to(w_ - 15, y_ - 4); c.set_source_rgba(*SNOWC, 0.9); c.set_line_width(14); c.stroke()
    r = random.Random(2)
    for k in range(18):
        yy = r.uniform(-680, -110); ww = (yy + 760) * 0.33
        bx = r.uniform(-ww, ww)
        col = RCOLS[k % len(RCOLS)]
        glow(c, bx, yy, 30, col, 0.4 + 0.3 * math.sin(t * 4 + k))
        c.new_path(); c.arc(bx, yy, 13, 0, 2 * math.pi); fill_out(c, col, 3)
    star(c, 0, -790, 60, t * 0.5, GOLD)
    c.restore()


def rack(c, x, base, n, t, cols_seed=1, present=None, hum=1.0, my_red=None, w=None):
    """Holztrog mit n Raketen. present(k) -> 0..1 sichtbar."""
    w = w or n * 80 + 40
    r = random.Random(cols_seed)
    for k in range(n):
        vis = 1.0 if present is None else present(k)
        col = RCOLS[r.randrange(len(RCOLS))]
        if my_red is not None and k == my_red:
            col = rgb("FF2E2E")
        if vis > 0.02:
            rx = x - w / 2 + 40 + k * (w - 80) / max(1, n - 1)
            wig = hum * 0.08 * math.sin(t * 9 + k * 1.7)
            wish_rocket(c, rx, base - 150 - 10 * math.sin(k), wig, 0.55 * vis, col, t, glow_a=0.25 * hum * vis)
    rrect(c, x - w / 2, base - 90, w, 90, 12); fill_out(c, WOODA, 7)
    for k in range(int(w // 120)):
        line(c, [(x - w / 2 + 60 + k * 120, base - 85), (x - w / 2 + 60 + k * 120, base - 5)], 4, WOODB, 0.6)
    c.new_path(); c.move_to(x - w / 2 + 8, base - 88); c.curve_to(x - w / 4, base - 104, x + w / 4, base - 104, x + w / 2 - 8, base - 88)
    c.set_source_rgb(*SNOWC); c.set_line_width(14); c.stroke()


def rack_xs(x, n, w=None):
    w = w or n * 80 + 40
    return [x - w / 2 + 40 + k * (w - 80) / max(1, n - 1) for k in range(n)]


def clock_tower(c, x, base, t, hour_a, min_a, s=1.0, bong=0.0):
    c.save(); c.translate(x, base); c.scale(s, s)
    rrect(c, -150, -1100, 300, 1100, 0); fill_out(c, rgb("8C7A6B"), 8)
    for yy in range(-1050, 0, 90):
        line(c, [(-150, yy), (150, yy)], 3, rgb("6E5E50"), 0.6)
    c.new_path(); c.move_to(-190, -1100); c.line_to(0, -1400); c.line_to(190, -1100); c.close_path(); fill_out(c, rgb("3E4A7A"), 8)
    c.new_path(); c.move_to(-196, -1096); c.line_to(0, -1395); c.line_to(196, -1096); c.set_source_rgb(*SNOWC); c.set_line_width(12); c.stroke()
    cy = -880; R = 125 * (1 + 0.06 * bong)
    glow(c, 0, cy, 260, (1, 0.95, 0.7), 0.4 + 0.4 * bong)
    c.new_path(); c.arc(0, cy, R, 0, 2 * math.pi); fill_out(c, rgb("FFF6DC"), 8)
    for k in range(12):
        a = k / 12 * 2 * math.pi
        line(c, [(math.sin(a) * R * 0.82, cy - math.cos(a) * R * 0.82), (math.sin(a) * R * 0.95, cy - math.cos(a) * R * 0.95)], 6 if k % 3 == 0 else 3)
    line(c, [(0, cy), (math.sin(hour_a) * 70, cy - math.cos(hour_a) * 70)], 12)
    line(c, [(0, cy), (math.sin(min_a) * 105, cy - math.cos(min_a) * 105)], 7)
    c.new_path(); c.arc(0, cy, 10, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
    rrect(c, -60, -560, 120, 200, 55); fill_out(c, rgb("FFD866"), 6)
    rrect(c, -70, -200, 140, 200, 60); fill_out(c, WOODB, 6)
    c.restore()


def market_bg(c, t, clock=True, tree=True, lights=True, hour=11, minute=0, bong=0.0):
    town(c, t, snow=1.0, night=0.9)
    if clock:
        clock_tower(c, -60, FLOOR - 40, t, (hour % 12 + minute / 60) / 12 * 2 * math.pi, minute / 60 * 2 * math.pi, 0.9, bong)
    if tree:
        xmas_tree(c, 1000, FLOOR - 40, 1.0, t)
    if lights:
        string_lights(c, t, -300, 700, 520, 120)
        string_lights(c, t, 300, 1400, 460, 100)
    snowfall(c, t, 0.8, 45, seed=11)


def footprints(c, x0, x1, base, t, a=1.0, step=150):
    k = 0; x = x0
    while x < x1:
        yy = base + (24 if k % 2 else -24)
        c.save(); c.translate(x, yy); c.rotate(0.1); c.scale(46, 22)
        c.new_path(); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore()
        c.set_source_rgba(*KEV, 0.85 * a); c.fill()
        for j in range(3):
            c.new_path(); c.arc(x + 42, yy - 14 + j * 14, 7, 0, 2 * math.pi); c.set_source_rgba(*KEV, 0.85 * a); c.fill()
        x += step; k += 1


def confetti_trail(c, x0, x1, base, seed=4, n=60, a=1.0):
    r = random.Random(seed)
    for k in range(n):
        x = r.uniform(x0, x1); y = base + r.uniform(-90, 90)
        c.save(); c.translate(x, y); c.rotate(r.uniform(0, 3))
        c.rectangle(-9, -5, 18, 10); c.set_source_rgba(*RCOLS[k % len(RCOLS)], a); c.fill()
        c.restore()


def harbor_bg(c, t, off=0.0):
    night_sky(c, t, N1, rgb("23306A"))
    moon(c, 820 - off * 0.05, 260, 85)
    # Kran
    cx = 160 - off * 0.3
    line(c, [(cx, 1260), (cx, 520)], 26, rgb("C8553D"))
    line(c, [(cx - 120, 560), (cx + 520, 560)], 22, rgb("C8553D"))
    for k in range(7):
        line(c, [(cx - 100 + k * 85, 560), (cx - 60 + k * 85, 520)], 6, rgb("8E3A2A"))
    line(c, [(cx + 420, 560), (cx + 420, 820 + 30 * math.sin(t * 1.5))], 4)
    rrect(c, cx + 380, 820 + 30 * math.sin(t * 1.5), 80, 60, 6); fill_out(c, rgb("2E86DE"), 5)
    # Wasser
    c.rectangle(-1200, 1180, W + 2400, 400); c.set_source_rgb(*WATER); c.fill()
    for k in range(10):
        yy = 1210 + k * 28
        c.new_path()
        for j in range(60):
            xx = -900 + j * 60
            (c.move_to if j == 0 else c.line_to)(xx, yy + 6 * math.sin(xx * 0.02 + t * 2 + k))
        c.set_source_rgba(*rgb("6EA8FF"), 0.25); c.set_line_width(3); c.stroke()
    # Boote
    for k in range(2):
        bx = 250 + k * 420 - off * 0.5; by = 1250 + 10 * math.sin(t * 2 + k)
        c.new_path(); c.move_to(bx - 130, by - 40); c.line_to(bx + 130, by - 40); c.line_to(bx + 90, by + 30); c.line_to(bx - 90, by + 30); c.close_path()
        fill_out(c, [rgb("F2F2F2"), rgb("FFB347")][k], 6)
        line(c, [(bx, by - 40), (bx, by - 230)], 6)
        c.new_path(); c.move_to(bx + 6, by - 220); c.line_to(bx + 100, by - 60); c.line_to(bx + 6, by - 60); c.close_path(); fill_out(c, WHITE, 5)
    # Lagerhalle 7
    hx = 820 - off * 0.8
    c.new_path(); c.move_to(hx - 320, FLOOR - 40); c.line_to(hx - 320, 820); c.line_to(hx, 650); c.line_to(hx + 320, 820); c.line_to(hx + 320, FLOOR - 40); c.close_path()
    fill_out(c, METAL, 8)
    c.save(); c.new_path(); c.move_to(hx - 320, FLOOR - 40); c.line_to(hx - 320, 820); c.line_to(hx, 650); c.line_to(hx + 320, 820); c.line_to(hx + 320, FLOOR - 40); c.close_path(); c.clip()
    for k in range(-8, 9):
        line(c, [(hx + k * 40, 600), (hx + k * 40, FLOOR)], 4, METAL2, 0.7)
    c.restore()
    c.new_path(); c.move_to(hx - 330, 822); c.line_to(hx, 646); c.line_to(hx + 330, 822); c.set_source_rgb(*SNOWC); c.set_line_width(16); c.stroke()
    rrect(c, hx - 130, 860, 260, 100, 14); fill_out(c, rgb("F2E6C8"), 6)
    text_out(c, "HALLE 7", hx, 935, 62, rgb("8E3A2A"), sw=0)
    rrect(c, hx - 120, FLOOR - 400, 240, 360, 8); fill_out(c, METAL2, 7)
    glow(c, hx, FLOOR - 220, 200, (1, 0.8, 0.4), 0.3 + 0.1 * math.sin(t * 7))
    line(c, [(hx - 8, FLOOR - 400), (hx - 8, FLOOR - 40)], 14, rgb("FFD27A"), 0.9)
    # Pier
    c.rectangle(-1200, FLOOR - 40, W + 2400, 900); c.set_source_rgb(*SNOWC); c.fill()
    line(c, [(-1200, FLOOR - 40), (W + 1200, FLOOR - 40)], 6)
    for k in range(-6, 20):
        bx = k * 140 - off % 140
        line(c, [(bx, FLOOR - 40), (bx - 60, FLOOR + 400)], 3, SNOWS, 0.8)
    snowfall(c, t, 0.7, 40, seed=21)


def crate(c, x, base, w, h, col=WOODA):
    rrect(c, x - w / 2, base - h, w, h, 6); fill_out(c, col, 7)
    rrect(c, x - w / 2 + 16, base - h + 16, w - 32, h - 32, 4); c.set_source_rgb(*OUT); c.set_line_width(4); c.stroke()
    line(c, [(x - w / 2 + 16, base - h + 16), (x + w / 2 - 16, base - 16)], 6, WOODB)


def hanging_lamp(c, x, y_top, y, t, a=1.0, sw=0.0):
    sx = x + sw * math.sin(t * 2)
    line(c, [(x, y_top), (sx, y)], 4)
    c.new_path(); c.move_to(sx - 60, y + 50); c.line_to(sx - 25, y); c.line_to(sx + 25, y); c.line_to(sx + 60, y + 50); c.close_path(); fill_out(c, METAL2, 5)
    c.new_path(); c.move_to(sx - 60, y + 50); c.line_to(sx - 260, FLOOR); c.line_to(sx + 260, FLOOR); c.line_to(sx + 60, y + 50); c.close_path()
    c.set_source_rgba(1, 0.9, 0.55, 0.12 * a); c.fill()
    c.new_path(); c.arc(sx, y + 52, 18, 0, math.pi); c.set_source_rgba(1, 0.95, 0.7, a); c.fill()


HATCH_X, HATCH_Y, HATCH_W = 540, 200, 300


def warehouse(c, t, off=0.0, hatch=0.0, dim=0.0, lamps=True, sky_t=None, crates=True):
    # Himmel hinter der Dachluke
    night_sky(c, t, N1, N2, 30, 7)
    # Rückwand
    c.rectangle(-1200, 330, W + 2400, FLOOR); c.set_source_rgb(*lerp_c(rgb("4B5874"), rgb("2A3145"), dim)); c.fill()
    for k in range(-30, 60):
        xx = k * 50 - (off * 0.6) % 50
        line(c, [(xx, 330), (xx, FLOOR)], 4, rgb("3A4560"), 0.7)
    # Dach
    c.new_path(); c.rectangle(-1200, -1200, W + 2400, 1530)
    c.rectangle(HATCH_X - HATCH_W / 2 - off * 0.6, HATCH_Y - 70, HATCH_W, 140)
    c.set_fill_rule(cairo.FILL_RULE_EVEN_ODD); c.set_source_rgb(*lerp_c(rgb("39425A"), rgb("1E2333"), dim)); c.fill()
    c.set_fill_rule(cairo.FILL_RULE_WINDING)
    hx = HATCH_X - off * 0.6
    if hatch < 0.98:
        c.save(); c.translate(hx - HATCH_W / 2, HATCH_Y - 70); c.scale(1, 1 - hatch)
        c.rectangle(0, 0, HATCH_W, 140); fill_out(c, METAL2, 6); c.restore()
    if hatch > 0.02:
        glow(c, hx, HATCH_Y, 260, (0.6, 0.7, 1), 0.3 * hatch)
    # Balken
    for k in range(-3, 6):
        bx = k * 360 - (off * 0.6) % 360
        line(c, [(bx, 330), (bx + 180, 0), (bx + 360, 330)], 22, WOODB)
    line(c, [(-1200, 330), (W + 1200, 330)], 30, WOODB)
    # Boden
    c.rectangle(-1200, FLOOR, W + 2400, 900); c.set_source_rgb(*lerp_c(CONC, rgb("33353F"), dim)); c.fill()
    line(c, [(-1200, FLOOR), (W + 1200, FLOOR)], 7)
    for k in range(-10, 30):
        xx = k * 200 - off % 200
        line(c, [(xx, FLOOR), (xx - 180, FLOOR + 400)], 3, CONC2, 0.7)
    if crates:
        for k, (cx_, w_, h_) in enumerate(((-150, 260, 240), (110, 220, 200), (-20, 200, 180))):
            xx = cx_ - off
            crate(c, xx, FLOOR - (240 if k == 2 else 0), w_, h_)
        crate(c, 1250 - off, FLOOR, 280, 260, WOODC)
    if lamps:
        for k in range(-1, 4):
            hanging_lamp(c, k * 420 + 120 - (off * 0.8) % 420, 330, 420, t, 1 - dim * 0.8, 8)


def rocket_tower(c, cx, base, t, build=1.0, gone=None, seed=7, rows=6):
    """Pyramide aus Raketen. gone(k) -> 0..1 schon gestartet."""
    r = random.Random(seed); k = 0
    shown = int(round(build * rows * 8))
    for row in range(rows):
        n = 8 - row
        for j in range(n):
            col = RCOLS[r.randrange(len(RCOLS))]
            if k < shown and (gone is None or gone(k) < 0.5):
                x = cx + (j - (n - 1) / 2) * 78
                y = base - 140 - row * 150
                wish_rocket(c, x, y, 0.04 * math.sin(k * 2.1 + t * 6), 0.5, col, t, glow_a=0.12)
            k += 1
    return k


def tower_pos(cx, base, k, rows=6):
    kk = 0
    for row in range(rows):
        n = 8 - row
        for j in range(n):
            if kk == k:
                return cx + (j - (n - 1) / 2) * 78, base - 140 - row * 150
            kk += 1
    return cx, base


def sparkler(c, x, y, t, s=1.0, ang=-0.6):
    tx = x + math.sin(ang) * 220 * s; ty = y - math.cos(ang) * 220 * s
    line(c, [(x, y), (tx, ty)], 7 * s, GREY)
    glow(c, tx, ty, 150 * s, (1, 0.9, 0.5), 0.7)
    r = random.Random(int(t * 30))
    for k in range(22):
        a = r.uniform(0, 2 * math.pi); L = r.uniform(30, 110) * s
        line(c, [(tx, ty), (tx + math.cos(a) * L, ty + math.sin(a) * L)], 3, (1, 0.95, 0.6), r.uniform(0.5, 1))
    return tx, ty


def tin_can(c, x, y, rot=0.0, s=1.0):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    rrect(c, -45, -110, 90, 110, 10); fill_out(c, rgb("B8C2CF"), 6)
    for yy in (-85, -55, -25):
        line(c, [(-45, yy), (45, yy)], 3, rgb("8A94A3"))
    rrect(c, -45, -80, 90, 40, 0); fill_out(c, rgb("E85D5D"), 4)
    c.restore()


def smoke(c, t, a=1.0, n=14, seed=5, y0=900, y1=1500):
    r = random.Random(seed)
    for k in range(n):
        x = (r.uniform(-300, 1400) + t * r.uniform(10, 40)) % 1700 - 300
        y = r.uniform(y0, y1) - 20 * math.sin(t + k)
        rr = r.uniform(110, 230)
        c.new_path(); c.arc(x, y, rr, 0, 2 * math.pi); c.set_source_rgba(0.62, 0.64, 0.7, 0.28 * a); c.fill()


def big_num(u, t, txt, t0, col=YEL, size=330, dur=0.42):
    if t0 <= u < t0 + dur:
        q = prog(u, t0, t0 + dur)
        SCR.append(lambda c: text_out(c, txt, 540, 1000, size * eback(prog(u, t0, t0 + 0.15)) * (1 + 0.2 * q), col, 1 - q * q, sw=22))


def cottage(c, x, base, t, win_inner=None, s=1.0, door_open=0.0, door_inner=None):
    c.save(); c.translate(x, base); c.scale(s, s)
    rrect(c, -300, -520, 600, 520, 0); fill_out(c, rgb("E8B07A"), 8)
    c.new_path(); c.move_to(-360, -510); c.line_to(0, -800); c.line_to(360, -510); c.close_path(); fill_out(c, rgb("9C3D3D"), 8)
    c.new_path(); c.move_to(-366, -506); c.line_to(0, -795); c.line_to(366, -506); c.set_source_rgb(*SNOWC); c.set_line_width(22); c.stroke()
    rrect(c, 180, -900, 70, 200, 4); fill_out(c, rgb("8C5A4A"), 6)
    # Fenster
    c.save(); rrect(c, -250, -430, 300, 240, 16); c.clip()
    c.rectangle(-250, -430, 300, 240); c.set_source_rgb(*rgb("FFE29A")); c.fill()
    if win_inner:
        win_inner(c)
    c.restore()
    rrect(c, -250, -430, 300, 240, 16); c.set_source_rgb(*OUT); c.set_line_width(8); c.stroke()
    line(c, [(-100, -430), (-100, -190)], 7); line(c, [(-250, -310), (50, -310)], 7)
    # Tür
    rrect(c, 110, -330, 150, 330, 10); fill_out(c, rgb("3A2A20"), 6)
    if door_inner:
        c.save(); c.rectangle(110, -330, 150, 330); c.clip(); door_inner(c); c.restore()
    c.save(); c.translate(110, -330); c.scale(1 - 0.85 * door_open, 1)
    rrect(c, 0, 0, 150, 330, 10); fill_out(c, rgb("6E3B22"), 6)
    c.new_path(); c.arc(125, 170, 9, 0, 2 * math.pi); c.set_source_rgb(*GOLD); c.fill()
    c.restore()
    # Kranz
    c.new_path(); c.arc(185, -250, 34, 0, 2 * math.pi); c.set_source_rgb(*rgb("2E8B57")); c.set_line_width(14); c.stroke()
    c.restore()


def circus_icon(c, x, y, s):
    c.save(); c.translate(x, y); c.scale(s, s)
    c.new_path(); c.move_to(-60, 40); c.line_to(0, -50); c.line_to(60, 40); c.close_path(); fill_out(c, rgb("FF5A5A"), 5)
    line(c, [(0, -50), (0, 40)], 10, WHITE); line(c, [(-30, -5), (-30, 40)], 8, WHITE); line(c, [(30, -5), (30, 40)], 8, WHITE)
    line(c, [(0, -50), (0, -80)], 4)
    c.new_path(); c.move_to(0, -80); c.line_to(30, -70); c.line_to(0, -60); c.close_path(); fill_out(c, YEL, 3)
    c.restore()


def think(c, x, y, sc, icon, a=1.0, tail=-1):
    if sc <= 0.01:
        return
    c.save(); c.translate(x, y); c.scale(sc, sc)
    for k, (dx, dy, r) in enumerate(((tail * 90, 150, 14), (tail * 60, 115, 22))):
        c.new_path(); c.arc(dx, dy, r, 0, 2 * math.pi); fill_out(c, WHITE, 4)
    c.new_path()
    for k in range(9):
        a_ = k / 9 * 2 * math.pi
        c.arc(math.cos(a_) * 95, math.sin(a_) * 62, 42, 0, 2 * math.pi)
    c.set_source_rgb(*OUT); c.set_line_width(10); c.stroke_preserve(); c.set_source_rgb(*WHITE); c.fill()
    c.new_path(); c.save(); c.scale(1, 0.66); c.arc(0, 0, 100, 0, 2 * math.pi); c.restore(); c.set_source_rgb(*WHITE); c.fill()
    icon(c)
    c.restore()


# ------------------------------------------------------------------ Bild-Helfer
CAPTIONS_RAW = [
    "Was wäre, wenn jede *Rakete* einen *Wunsch* mitnimmt?",
    "Bob flüstert: *Oma Inge* soll nie mehr *allein* sein.",
    "*Tausend* Raketen – jede *summt* ihren Wunsch!",
    "*Schnee* für Lena, ein *Zirkus* für Tom, *Papa* für Mia …",
    "*23 Uhr* – alle Raketen sind *WEG!*",
    "*Konfetti* … und *grüne* *Fußabdrücke!*",
    "Die Spur führt zum *Hafen* – *Halle 7!*",
    "Kevin baut einen *Raketen-Turm!*",
    "Kevin: Jeder *Wunsch* gehört *MIR!*",
    "*Psst* … *KLONK!*",
    "Kevin jagt Bob mit der *Wunderkerze!*",
    "Bob reißt die *Dachluke* auf – *10, 9, 8 …*",
    "*3, 2, 1* – *ZÜNDUNG!*",
    "Jede Rakete fliegt *nach Hause!*",
    "*Wünsche* werden *wahr!*",
    "Nur Kevin bleibt *allein* …",
    "Eine *grüne* Rakete flüstert: Ich will einen *Freund.*",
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


# ------------------------------------------------------------------ Szenen
def S0(t, u, d):
    """Hook: Feuerwerks-Himmel, Wunsch-Raketen steigen – Kevin saugt sie alle in seinen Sack."""
    w, ui = [], []
    grab = F(0, 0.55)
    w.append(lambda c: town(c, t, snow=1.0, night=1.0))
    w.append(lambda c: bursts_loop(c, t, [(250, 350), (800, 250), (520, 520)], 1.8, 3, 300))
    kq = eo(prog(u, grab - 0.4, grab))
    kp = kevin(x=540, y=FLOOR + 520 * (1 - kq), s=0.55, mouth="grin", es=1.1, t=t, arm_l=-2.7, arm_r=2.7, brow=-1)
    sx, sy = 540, kp["y"] - 560
    r = random.Random(4)
    for k in range(9):
        x0 = r.uniform(80, 1000); sp = r.uniform(380, 520); col = RCOLS[k % len(RCOLS)]
        y = 1600 - sp * (u + 0.3 + k * 0.12)
        x = x0 + 40 * math.sin(u * 3 + k)
        q = eio(prog(u, grab + k * 0.06, grab + 0.5 + k * 0.06))
        xx = lerp(x, sx, q); yy = lerp(y, sy, q)
        rot = lerp(0.1 * math.sin(k), math.atan2(sx - x, -(sy - y)) + math.pi, q) if q > 0 else 0.1 * math.sin(k)
        if q < 0.97:
            pts = [(xx - 20 * j * math.sin(rot) * (1 - q), yy + 40 * j * (1 - q)) for j in range(8)]
            w.append(lambda c, pts=pts: trail(c, pts[::-1], (1, 0.85, 0.4), 0.7))
            w.append(lambda c, xx=xx, yy=yy, rot=rot, col=col, q=q: wish_rocket(c, xx, yy, rot, 0.5 * (1 - 0.6 * q), col, t, fire=1 - q, glow_a=0.35))

    def sack(c):
        c.save(); c.translate(sx, sy); c.scale(1 + 0.08 * math.sin(t * 20) * (u > grab), 1)
        c.new_path(); c.move_to(-170, 40); c.curve_to(-220, -150, -120, -190, 0, -195); c.curve_to(120, -190, 220, -150, 170, 40)
        c.curve_to(120, 140, -120, 140, -170, 40); c.close_path(); fill_out(c, rgb("A07A4A"), 8)
        c.new_path(); c.save(); c.scale(1, 0.3); c.arc(0, -620, 130, 0, 2 * math.pi); c.restore(); fill_out(c, rgb("3A2A1A"), 6)
        text_out(c, "€", 0, 70, 110, GOLD, sw=8)
        c.restore()
    if kq > 0.01:
        w.append(sack)
        w.append(D(kp))
    if u > grab:
        SCR.append(lambda c: WT(c, "SCHLÜRF!", 540, 700, 160 * pop_in(u, grab, 0.12), KEV, t, sw=20))
        IMPACTS.append((FA(0, 0.55), 0.6))
    else:
        SCR.append(lambda c: WT(c, "WUSCH!", 540, 700, 140 * pop_in(u, 0.1, 0.15), YEL, t, sw=18))
    label(u, t, F(0, 0.5), "WAS WÄRE, WENN…", "KEVIN ALLE RAKETEN KLAUT?!", KEV, b_size=90)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[0] + grab, 0.15, (0.7, 1, 0.7))],
                cam=dict(z=lerp(0.8, 0.9, eio(prog(u, 0, d))), fx=540, fy=lerp(1000, 1100, prog(u, 0, d)),
                         rot=0.02 * math.sin(t * 25) * (grab < u < grab + 0.5)))


def S1(t, u, d):
    """Bob vor Oma Inges Haus, flüstert in die rote Rakete – Oma allein am Fenster."""
    w, ui = [], []
    wh = F(1, 0.3); lit = F(1, 0.85)

    def bg(c):
        night_sky(c, t, rgb("1A1E4E"), rgb("4A3F7A"))
        moon(c, 180, 260, 70)
        c.rectangle(-1200, FLOOR - 40, W + 2400, 900); c.set_source_rgb(*SNOWC); c.fill()
        line(c, [(-1200, FLOOR - 40), (W + 1200, FLOOR - 40)], 6)

    def inner(c):
        p = oma(x=-120, y=-150, s=0.4, mouth="line", es=0.9, look=(-0.4, 0.3), t=t, tears=0.25 * (u < lit), tt=t, sit=1.0)
        if u > lit:
            p.update(mouth="smile", look=(-1, 0.2))
        draw_oma(c, p)
        c.new_path(); c.arc(-20, -240, 18, 0, 2 * math.pi); c.set_source_rgb(*rgb("FFF4C2")); c.fill()
    w.append(bg)
    w.append(lambda c: cottage(c, 760, FLOOR - 40, t, inner, 0.95))
    w.append(lambda c: snowfall(c, t, 0.8, 40, seed=31))
    p = bob(x=300, y=FLOOR - 40, s=0.55, mouth="o" if u > wh and u < lit else "smile", es=1.0, t=t, look=(0.6, -0.4),
            arm_r=2.35, arm_l=-0.4, head_rot=0.12)
    hx, hy = hand(p, 1)
    gl = prog(u, wh, lit)
    w.append(lambda c: wish_rocket(c, hx + 10, hy - 40, 0.15, 0.55, rgb("FF2E2E"), t, glow_a=0.2 + 0.8 * gl, face=0))
    w.append(D(p))
    if wh < u:
        for k in range(10):
            ph = ((u - wh) * 0.9 + k / 10) % 1
            if u - wh < ph:
                continue
            hx_, hy_ = head_pos(p)
            px = lerp(hx_ + 60, hx + 10, ph) + 18 * math.sin(k + t * 5); py = lerp(hy_ + 30, hy - 60, ph)
            ui.append(lambda c, px=px, py=py, ph=ph, k=k: (heart(c, px, py, 0.18, GOLD, 1 - ph) if k % 3 == 0 else sparkle(c, px, py, 14, 1 - ph)))
        ui.append(lambda c: say(c, 380, 760, ["„Oma soll nie mehr", "allein sein …“"], pop_in(u, wh, 0.2) * 0.95, (-0.3, 1), size=54))
    if u > lit:
        IMPACTS.append((FA(1, 0.85), 0.3))
        SCR.append(lambda c: WT(c, "*bling*", 540, 1560, 100 * pop_in(u, lit, 0.15), GOLD, t, sw=12))
    label(u, t, wh, "SILVESTER-ABEND…", "BOBS WUNSCH!", GOLD)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.03, 0.02, 0.12), 0.4)],
                cam=dict(z=lerp(0.9, 1.05, eio(prog(u, 0, d))), fx=lerp(520, 480, prog(u, 0, d)), fy=1080))


def S2(t, u, d):
    """Marktplatz: Riesen-Tanne, Lichterkette, Raketen-Ständer summt – Bob stellt seine Rakete dazu."""
    w, ui = [], []
    put = F(2, 0.38); hum = F(2, 0.62)
    N = 13
    xs = rack_xs(560, N)
    w.append(lambda c: market_bg(c, t, clock=False, hour=10, minute=0))
    placed = u > put
    w.append(lambda c: rack(c, 560, FLOOR - 40, N, t, 1, present=lambda k: 0.0 if (k == 6 and not placed) else 1.0,
                            hum=0.3 + 0.7 * prog(u, hum - 0.3, hum), my_red=6))
    if u > hum - 0.3:
        for k in range(0, N, 2):
            ui.append(lambda c, k=k: notes(c, xs[k] + 20, FLOOR - 330, t, k, prog(u, hum - 0.3, hum)))
    bq = prog(u, 0, put)
    p = bob(x=lerp(-150, xs[6] - 150, eo(bq)), y=FLOOR + 30, s=0.5, mouth="smile", t=t, look=(1, 0.2))
    if bq < 1:
        walk(p, t, 13); p["arm_r"] = 2.4
        hx, hy = hand(p, 1)
        w.append(lambda c: wish_rocket(c, hx + 20, hy - 40, 0.1, 0.55, rgb("FF2E2E"), t))
    else:
        p.update(arm_r=0.3, mouth="grin", happy=u > hum, arm_l=-2.5 if u > hum else -0.2)
    w.append(D(p))
    if u > put:
        ui.append(lambda c: sparkle(c, xs[6], FLOOR - 330, 50 * eback(prog(u, put, put + 0.3)), 1 - prog(u, put + 0.4, put + 1.0)))
    if u > hum:
        SCR.append(lambda c: WT(c, "SUMMMM …", 540, 760, 130 * pop_in(u, hum, 0.15), rgb("FFE9A8"), t, sw=16))
    label(u, t, hum, "AUF DEM MARKTPLATZ…", "TAUSEND WÜNSCHE!", GOLD)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.75, 0.88, eio(prog(u, 0, d))), fx=lerp(380, 600, eio(prog(u, 0, d))), fy=1080))


def S3(t, u, d):
    """Lena, Tom und Mia flüstern ihre Wünsche: Schnee, Zirkus, Papa."""
    w, ui = [], []
    tl, tt_, tm = F(3, 0.02), F(3, 0.3), F(3, 0.52)
    w.append(lambda c: market_bg(c, t, clock=False))
    w.append(lambda c: rack(c, 540, FLOOR - 40, 12, t, 2, hum=0.6))
    kids = [(lena, 200, tl, (1, 0.85, 0.3)), (tom, 540, tt_, (0.8, 0.6, 1)), (mia, 880, tm, (0.6, 0.8, 1))]
    for k, (fn, x, t0, _) in enumerate(kids):
        act = u > t0
        p = fn(x=x, y=FLOOR + 120, s=0.5, t=t, mouth="o" if act and u < t0 + 1.2 else "smile", look=(0, -0.5),
               arm_l=-0.4, arm_r=2.2 if act else 0.2, tears=0.35 if (k == 2 and act) else 0.0, tt=t, sy=1 + 0.02 * math.sin(t * 4 + k))
        if act:
            hx, hy = hand(p, 1)
            col = [rgb("FFC93C"), rgb("A06CD5"), rgb("4A90E2")][k]
            w.append(lambda c, hx=hx, hy=hy, col=col, t0=t0: wish_rocket(c, hx + 15, hy - 40, 0.12, 0.5, col, t, glow_a=0.6 * prog(u, t0, t0 + 0.8)))
        w.append(D(p))
    sc = [pop_in(u, tl + 0.3, 0.25), pop_in(u, tt_ + 0.3, 0.25), pop_in(u, tm + 0.3, 0.25)]
    ui.append(lambda c: think(c, 250, 720, sc[0], lambda c: snowflake(c, 0, 0, 55, t, 1.0, 0.4, rgb("9FD8FF")), tail=-1))
    ui.append(lambda c: think(c, 560, 560, sc[1], lambda c: circus_icon(c, 0, 0, 0.8), tail=-0.2))
    ui.append(lambda c: think(c, 830, 720, sc[2], lambda c: (heart(c, 0, 5, 0.55, PINK), text_out(c, "PAPA", 0, 18, 40, WHITE, sw=6)), tail=0.6))
    label(u, t, tm + 0.5, "JEDER FLÜSTERT…", "SEINEN GRÖSSTEN WUNSCH!", GOLD, b_size=92)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.9, 0.95, eio(prog(u, 0, d))), fx=540, fy=lerp(1100, 1050, prog(u, 0, d))))


def S4(t, u, d):
    """Uhrturm: 23 Uhr BONG – PUFF, der Raketen-Ständer ist leer."""
    w, ui = [], []
    bong = F(4, 0.12); gone = F(4, 0.48)
    N = 12; xs = rack_xs(560, N)
    bq = math.exp(-max(0, u - bong) * 5) * (u > bong)
    w.append(lambda c: market_bg(c, t, clock=False))

    def tower(c):
        clock_tower(c, 200, FLOOR - 40, t, 11 / 12 * 2 * math.pi, 0.0 if u > bong else -0.15, 0.95, bq)
    w.append(tower)
    w.append(lambda c: rack(c, 620, FLOOR - 40, N, t, 3, present=lambda k: 1.0 - prog(u, gone + k * 0.02, gone + 0.05 + k * 0.02), hum=0.5, w=N * 80 + 40))
    if u > gone:
        for k in range(0, N, 2):
            ui.append(lambda c, k=k: puff(c, t, ST[4] + gone + k * 0.02, xs[k] + 60, FLOOR - 230, 8, rgb("C7F0C9"), 0.7, 120))
    sh = u > gone + 0.2
    for k, (fn, x) in enumerate(((bob, 500), (lena, 680), (mia, 860))):
        p = fn(x=x, y=FLOOR + 140, s=0.48, t=t, mouth="o" if sh else "smile", es=1.0 + 0.6 * sh, brow_up=40 * sh,
               arm_l=-2.5 if sh else -0.2, arm_r=2.5 if sh else 0.2, look=(0, -0.6) if not sh else (0, 0),
               sx=1 + 0.03 * math.sin(t * 40) * sh)
        w.append(D(p))
    if u > gone:
        SCR.append(lambda c: WT(c, "WEG?!", 540, 760, 200 * pop_in(u, gone, 0.12), RED, t, sw=22))
        IMPACTS.append((FA(4, 0.48), 0.8))
    elif u > bong:
        SCR.append(lambda c: WT(c, "BONG!", 540, 640, 180 * pop_in(u, bong, 0.12), YEL, t, sw=20))
        IMPACTS.append((FA(4, 0.12), 0.4))
    label(u, t, gone, "23 UHR…", "ALLE RAKETEN SIND WEG!", RED, b_size=92)
    camq = eio(prog(u, gone - 0.6, gone))
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[4] + gone, 0.15, (0.8, 1, 0.8))],
                cam=dict(z=lerp(1.15, 0.85, camq), fx=lerp(260, 560, camq), fy=lerp(820, 1080, camq),
                         rot=0.02 * math.sin(t * 30) * (gone < u < gone + 0.5)))


def S5(t, u, d):
    """Konfetti-Spur und grüne Fußabdrücke im Schnee."""
    w, ui = [], []
    feet = F(5, 0.55)
    off = 700 * eio(prog(u, 0, d))

    def bg(c):
        night_sky(c, t, rgb("1A1E4E"), rgb("3A3570"))
        town(c, t, snow=1.0, night=0.95, off=off * 0.3)
        c.rectangle(-1200, FLOOR - 40, W + 3400, 900); c.set_source_rgb(*SNOWC); c.fill()
        line(c, [(-1200, FLOOR - 40), (W + 3400, FLOOR - 40)], 6)
        confetti_trail(c, -300, 2200, FLOOR + 140, 4, 90)
        footprints(c, 200, 2400, FLOOR + 160, t, prog(u, feet - 0.4, feet))
        snowfall(c, t, 0.8, 45, seed=41, x1=W + 1400)
    w.append(bg)
    sp = u > feet
    p = bob(x=380 + off, y=FLOOR + 40, s=0.55, t=t, mouth="o" if sp else "line", es=1.0 + 0.6 * sp, brow_up=35 * sp,
            look=(0.5, 1) if not sp else (1, 0.6), head_rot=0.15)
    walk(p, t, 10, 0.3)
    if sp:
        p.update(arm_l=-0.4, arm_r=1.9)
    w.append(D(p))
    if sp:
        SCR.append(lambda c: WT(c, "GRÜNE FÜSSE?!", 540, 760, 130 * pop_in(u, feet, 0.15), KEV, t, sw=18))
        IMPACTS.append((FA(5, 0.55), 0.35))
    label(u, t, feet, "EINE SPUR…", "KEVIN!", KEV)
    return dict(world=w, ui=ui, cam=dict(z=0.95, fx=lerp(540, 540 + 700, eio(prog(u, 0, d))) - 80, fy=1130))


def S6(t, u, d):
    """Hafen bei Nacht: Bob rennt zur Lagerhalle 7."""
    w, ui = [], []
    arr = F(6, 0.62)
    w.append(lambda c: harbor_bg(c, t))
    q = prog(u, 0, arr)
    p = bob(x=lerp(-120, 560, eo(q)), y=FLOOR - 40, s=0.45, t=t, mouth="o" if u > arr else "line", es=1.0 + 0.4 * (u > arr), look=(1, -0.2))
    if q < 1:
        walk(p, t, 20, 0.6)
    else:
        p.update(arm_l=-0.4, arm_r=0.4, sy=1 + 0.03 * math.sin(t * 6))
    w.append(D(p))
    if q < 1:
        ui.append(lambda c: [line(c, [(p["x"] - 120 - k * 40, p["y"] - 150 - k * 50), (p["x"] - 220 - k * 40, p["y"] - 150 - k * 50)], 7, WHITE, 0.6) for k in range(3)])
    if u > arr:
        SCR.append(lambda c: WT(c, "HALLE 7 …", 540, 640, 130 * pop_in(u, arr, 0.15), YEL, t, sw=16))
    label(u, t, arr, "AM HAFEN…", "DIE ALTE LAGERHALLE!", YEL, b_size=96)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.02, 0.02, 0.1), 0.45)],
                cam=dict(z=lerp(0.85, 1.0, eio(prog(u, 0, d))), fx=lerp(400, 700, eio(prog(u, 0, d))), fy=lerp(1100, 1000, prog(u, 0, d))))


def S7(t, u, d):
    """In der Halle: Kevin stapelt den Raketen-Turm, Bob lugt hinter einer Kiste hervor."""
    w, ui = [], []
    build = 0.55 + 0.45 * prog(u, 0, d * 0.85)
    w.append(lambda c: warehouse(c, t, dim=0.2))
    w.append(lambda c: rocket_tower(c, 600, FLOOR, t, build))
    tk = int(round(build * 48))
    tx, ty = tower_pos(600, FLOOR, min(47, tk))
    ladder_h = clamp(FLOOR - ty + 120, 200, 900)
    kx = 600 + 330
    w.append(lambda c: (line(c, [(kx - 60, FLOOR), (kx - 30, FLOOR - ladder_h)], 10, WOODC), line(c, [(kx + 60, FLOOR), (kx + 30, FLOOR - ladder_h)], 10, WOODC),
                        [line(c, [(kx - 58 + j * 1, FLOOR - 60 - j * 90), (kx + 58 - j * 1, FLOOR - 60 - j * 90)], 8, WOODC) for j in range(int(ladder_h // 90))]))
    kp = kevin(x=kx, y=FLOOR - ladder_h + 140, s=0.45, mouth="grin", t=t, mirror=True, look=(-1, 0), arm_l=-2.2 + 0.4 * math.sin(t * 6), arm_r=0.4)
    w.append(D(kp))
    hx, hy = hand(kp, -1)
    w.append(lambda c: wish_rocket(c, hx - 10, hy - 30, -0.4, 0.45, RCOLS[int(t * 2) % 8], t))
    # Bob lugt hervor
    pq = eo(prog(u, 0.3, 0.9))
    pb = bob(x=lerp(-40, 70, pq), y=FLOOR + 90, s=0.6, t=t, mouth="o", es=1.4, look=(1, -0.3), brow_up=30)
    w.append(D(pb))
    w.append(lambda c: crate(c, -20, FLOOR + 140, 320, 330, WOODC))
    ui.append(lambda c: say(c, 250, 1060, "*psst*", pop_in(u, 0.9, 0.2) * 0.8, (-0.5, 1), size=50))
    label(u, t, F(7, 0.35), "DRINNEN…", "EIN RIESIGER RAKETEN-TURM!", YEL, b_size=90)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.02, 0.02, 0.08), 0.5)],
                cam=dict(z=lerp(0.62, 0.72, eio(prog(u, 0, d))), fx=lerp(520, 560, prog(u, 0, d)), fy=lerp(980, 1020, prog(u, 0, d))))


def S8(t, u, d):
    """Kevin ganz nah, Streichholz, Uhr 23:58 – 'Jeder Wunsch gehört MIR!'"""
    w, ui = [], []
    mir = F(8, 0.55)
    w.append(lambda c: warehouse(c, t, dim=0.35, off=120))
    w.append(lambda c: rocket_tower(c, 230, FLOOR, t, 1.0))
    kp = kevin(x=700, y=FLOOR + 80, s=0.7, mouth="grin", t=t, brow=-1, look=(0, 0), arm_r=2.3 + 0.2 * math.sin(t * 8), arm_l=-0.5 if u < mir else -2.6,
               sx=1 + 0.02 * math.sin(t * 30) * (u > mir), head_rot=0.06 * math.sin(t * 3))
    w.append(D(kp))
    hx, hy = hand(kp, 1)

    def match(c):
        line(c, [(hx, hy), (hx + 40, hy - 160)], 10, WOODC)
        c.new_path(); c.arc(hx + 42, hy - 168, 16, 0, 2 * math.pi); c.set_source_rgb(*rgb("D9472B")); c.fill()
        fl = 1 + 0.2 * math.sin(t * 40)
        glow(c, hx + 44, hy - 200, 120, (1, 0.7, 0.3), 0.6)
        c.new_path(); c.move_to(hx + 26, hy - 180); c.curve_to(hx + 20, hy - 230 * fl, hx + 60, hy - 250 * fl, hx + 58, hy - 180); c.close_path()
        c.set_source_rgba(1, 0.65, 0.15, 0.95); c.fill()
    w.append(match)
    # Wanduhr
    w.append(lambda c: (c.new_path(), c.arc(880, 560, 80, 0, 2 * math.pi), fill_out(c, rgb("FFF6DC"), 7),
                        line(c, [(880, 560), (880 - 30, 560 - 25)], 10), line(c, [(880, 560), (880 - 14, 560 - 66)], 6)))
    ui.append(lambda c: text_out(c, "23:58", 880, 700, 60, RED, sw=8))
    if u > mir:
        ui.append(lambda c: say(c, 520, 600, ["JEDER WUNSCH", "GEHÖRT MIR!"], pop_in(u, mir - 0.4, 0.2), (0.5, 1), size=70, col=rgb("E8FFE8")))
        SCR.append(lambda c: WT(c, "HAHAHA!", 540, 1560, 130 * pop_in(u, mir, 0.15), KEV, t, sw=18))
        IMPACTS.append((FA(8, 0.55), 0.4))
    else:
        ui.append(lambda c: say(c, 520, 600, ["Um Mitternacht …"], pop_in(u, 0.2, 0.2), (0.5, 1), size=66, col=rgb("E8FFE8")))
    label(u, t, mir, "KEVINS PLAN…", "ALLE WÜNSCHE FÜR IHN!", KEV, b_size=96)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.05, 0.12, 0.05), 0.5)],
                cam=dict(z=lerp(0.85, 1.05, eio(prog(u, 0, d))), fx=lerp(620, 640, prog(u, 0, d)), fy=lerp(1050, 900, eio(prog(u, 0, d)))))


def S9(t, u, d):
    """Bob schleicht – Blechdose kippt – KLONK! Kevin dreht sich um."""
    w, ui = [], []
    klonk = F(9, 0.72)
    w.append(lambda c: warehouse(c, t, dim=0.3, off=-200))
    w.append(lambda c: rocket_tower(c, 860, FLOOR, t, 1.0))
    kp = kevin(x=1040, y=FLOOR, s=0.5, t=t, mirror=u > klonk + 0.15, mouth="o" if u > klonk + 0.15 else "grin",
               es=1.0 + 0.4 * (u > klonk + 0.15), look=(1, 0) if u < klonk + 0.15 else (-1, 0))
    w.append(D(kp))
    q = prog(u, 0, klonk)
    p = bob(x=lerp(80, 420, q), y=FLOOR + 40, s=0.5, t=t, mouth="line" if u < klonk else "o", es=1.0 + 0.7 * (u > klonk),
            brow_up=40 * (u > klonk), look=(1, 0) if u < klonk else (0.5, 1))
    if u < klonk:
        walk(p, t, 6, 0.22); p["arm_l"] = -1.3; p["arm_r"] = 1.3
        p["y"] = FLOOR + 40 - 10 * abs(math.sin(t * 6))
    else:
        p.update(arm_l=-2.7, arm_r=2.7, sx=1 + 0.04 * math.sin(t * 50))
    w.append(D(p))
    cq = prog(u, klonk - 0.15, klonk + 0.25)
    cx = 470 + 280 * eo(prog(u, klonk, klonk + 1.2))
    w.append(lambda c: tin_can(c, cx, FLOOR + 40, -math.pi / 2 * eo(cq) + (cx - 470) * 0.02, 0.9))
    if u > klonk:
        SCR.append(lambda c: WT(c, "KLONK!", 540, 700, 210 * pop_in(u, klonk, 0.1), rgb("B8C2CF"), t, sw=22))
        IMPACTS.append((FA(9, 0.72), 0.9))
        if u > klonk + 0.2:
            ui.append(lambda c: text_out(c, "?!", 1040, FLOOR - 400, 110 * pop_in(u, klonk + 0.2, 0.15), YEL, sw=12))
    else:
        SCR.append(lambda c: WT(c, "*schleich*", 540, 700, 100 * pop_in(u, 0.2, 0.2), WHITE, t, sw=12))
    label(u, t, klonk, "BOB SCHLEICHT…", "ERWISCHT!", RED)
    return dict(world=w, ui=ui, cam=dict(z=0.72, fx=lerp(500, 620, prog(u, 0, d)), fy=1070,
                                        rot=0.02 * math.sin(t * 30) * (klonk < u < klonk + 0.5)))


def S10(t, u, d):
    """Verfolgungsjagd: Kevin mit Wunderkerze, Bob rennt über Kisten."""
    w, ui = [], []
    off = 900 * prog(u, 0, d)
    w.append(lambda c: warehouse(c, t, dim=0.25, off=off))
    bx = 640 + off; kx = 250 + off + 60 * math.sin(t * 2)
    jump = abs(math.sin(t * 6)) * 120 if (u % 1.4) > 0.8 else 0
    p = bob(x=bx, y=FLOOR + 30 - jump, s=0.5, t=t, mouth="o", es=1.5, brow_up=40, look=(-1, -0.2))
    walk(p, t, 22, 0.7); p["arm_l"] = -2.4; p["arm_r"] = 2.4 + 0.3 * math.sin(t * 22)
    w.append(D(p))
    kp = kevin(x=kx, y=FLOOR + 30, s=0.52, t=t, mouth="grin", brow=-1, look=(1, 0))
    walk(kp, t, 20, 0.6); kp["arm_r"] = 2.6
    w.append(D(kp))
    hx, hy = hand(kp, 1)
    w.append(lambda c: sparkler(c, hx, hy, t, 1.0, 0.9 + 0.3 * math.sin(t * 9)))
    ui.append(lambda c: [line(c, [(bx - 140 - k * 50, FLOOR - 120 - k * 60), (bx - 260 - k * 50, FLOOR - 120 - k * 60)], 7, WHITE, 0.6) for k in range(3)])
    SCR.append(lambda c: WT(c, "LAUF, BOB!", 540, 700, 150 * pop_in(u, 0.15, 0.15), YEL, t, sw=18))
    label(u, t, F(10, 0.45), "DIE JAGD BEGINNT!", "MIT DER WUNDERKERZE!", rgb("FFE9A8"), b_size=92)
    return dict(world=w, ui=ui, post=[lambda c: speed_lines(c, t, 0.35)],
                cam=dict(z=0.78, fx=500 + off, fy=1080 - 20 * math.sin(t * 9)))


def S11(t, u, d):
    """Bob klettert auf den Turm, reißt die Dachluke auf – 10, 9, 8."""
    w, ui = [], []
    open_t = F(11, 0.42)
    cnt = [F(11, 0.58), F(11, 0.72), F(11, 0.86)]
    hq = eo(prog(u, open_t, open_t + 0.35))
    w.append(lambda c: warehouse(c, t, dim=0.3, hatch=hq))
    w.append(lambda c: rocket_tower(c, 540, FLOOR, t, 1.0))
    cq = prog(u, 0, open_t)
    top_y = FLOOR - 140 - 5 * 150 - 60
    by = lerp(FLOOR, top_y, eio(cq))
    p = bob(x=540 + 20 * math.sin(t * 10) * (cq < 1), y=by, s=0.42, t=t, mouth="o" if u < open_t else "grin", es=1.2, look=(0, -1),
            arm_l=-2.8 + 0.5 * math.sin(t * 14) * (cq < 1), arm_r=2.8 - 0.5 * math.sin(t * 14) * (cq < 1),
            leg_l=0.5 * math.sin(t * 14) * (cq < 1), leg_r=-0.5 * math.sin(t * 14) * (cq < 1))
    w.append(D(p))
    if u > open_t:
        SCR.append(lambda c: WT(c, "RUMMS!", 540, 640, 140 * pop_in(u, open_t, 0.12), WHITE, t, sw=18)) if u < cnt[0] else None
        IMPACTS.append((FA(11, 0.42), 0.5))
        ui.append(lambda c: snowfall(c, t, hq * 0.9, 18, seed=51, x0=380, x1=700, y0=130, y1=900))
    for k, (tt0, txt) in enumerate(zip(cnt, ("10", "9", "8"))):
        big_num(u, t, txt, tt0, YEL, 300, 0.42)
    label(u, t, open_t, "BOB KLETTERT…", "DIE DACHLUKE IST OFFEN!", rgb("9FD8FF"), b_size=92)
    camq = eio(prog(u, 0, open_t + 0.3))
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.7, 0.95, camq), fx=540, fy=lerp(1100, 520, camq)))


def S12(t, u, d):
    """3, 2, 1 – Kevin zündet, tausend Raketen schießen durch die Dachluke."""
    w, ui = [], []
    cnt = [F(12, 0.0), F(12, 0.1), F(12, 0.2)]
    ign = F(12, 0.33); go = F(12, 0.42)
    w.append(lambda c: warehouse(c, t, dim=0.2 - 0.2 * prog(u, go, go + 0.3), hatch=1.0))
    gq = lambda k: prog(u, go + (47 - k) * 0.035, go + (47 - k) * 0.035 + 0.05)
    w.append(lambda c: rocket_tower(c, 540, FLOOR, t, 1.0, gone=gq))
    # Bob auf dem Dach (an der Luke)
    pb = bob(x=HATCH_X + 190, y=HATCH_Y - 60, s=0.32, t=t, mouth="o" if u < go else "grin", es=1.3, happy=u > go + 1.5,
             arm_l=-2.6, arm_r=2.6 + 0.3 * math.sin(t * 10), look=(-1, 0.6))
    w.append(D(pb))
    kp = kevin(x=920, y=FLOOR, s=0.48, t=t, mouth="grin" if u < go + 1.0 else "o", es=1.0 + 0.5 * (u > go + 1.0), mirror=True, look=(-1, -0.3),
               arm_l=-1.6, arm_r=0.2)
    w.append(D(kp))
    hx, hy = hand(kp, -1)
    w.append(lambda c: sparkler(c, hx, hy, t, 0.8, -1.2))
    if u > ign:
        fq = prog(u, ign, go)
        w.append(lambda c: (glow(c, lerp(760, 600, fq), FLOOR - 60, 100, (1, 0.8, 0.3), 0.8),
                            [sparkle(c, lerp(760, 600, fq) + 20 * math.sin(t * 40 + k), FLOOR - 60, 18, 0.9) for k in range(2)]))
    if u > go:
        for k in range(48):
            t0 = go + (47 - k) * 0.035
            if u > t0:
                sx, sy = tower_pos(540, FLOOR, k)
                fq = (u - t0)
                yy = sy - 900 * fq * fq - 200 * fq
                xx = lerp(sx, HATCH_X + 80 * math.sin(k), clamp(fq * 1.3))
                if yy > -600:
                    col = RCOLS[k % 8]
                    w.append(lambda c, xx=xx, yy=yy, sx=sx, sy=sy, col=col: (trail(c, [(lerp(sx, xx, f), lerp(sy, yy, f)) for f in [i / 8 for i in range(9)]], (1, 0.8, 0.4), 0.7, 14),
                                                                            wish_rocket(c, xx, yy, 0, 0.5, col, t, fire=1.0, glow_a=0.3)))
        ui.append(lambda c: smoke(c, t, prog(u, go, go + 1.0), 12, 7, 1150, 1550))
        SCR.append(lambda c: WT(c, "ZÜNDUNG!", 540, 1560, 190 * pop_in(u, go, 0.12), rgb("FF9F43"), t, sw=22))
        IMPACTS.append((FA(12, 0.42), 1.0))
    for tt0, txt in zip(cnt, ("3", "2", "1")):
        big_num(u, t, txt, tt0, rgb("FF9F43"), 320, 0.5)
    label(u, t, go, "MITTERNACHT…", "TAUSEND RAKETEN!", rgb("FF9F43"))
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[12] + go, 0.2, (1, 0.9, 0.6))],
                cam=dict(z=lerp(0.62, 0.55, eio(prog(u, go, d))), fx=560, fy=lerp(950, 900, prog(u, 0, d)),
                         rot=0.02 * math.sin(t * 30) * (go < u < go + 1.5)))


HOME_TARGETS = [(-100, 820), (150, 760), (400, 860), (650, 720), (900, 840), (1150, 780), (300, 640), (800, 600)]


def S13(t, u, d):
    """Draußen: die Raketen gehorchen nicht – jede fliegt zu ihrem Haus. Kevin: HEY!"""
    w, ui = [], []
    hey = F(13, 0.25)
    w.append(lambda c: town(c, t, snow=1.0, night=1.0))
    w.append(lambda c: bursts_loop(c, t, [(200, 300), (850, 200), (540, 420), (980, 480)], 1.4, 9, 260))
    for k in range(24):
        tx, ty = HOME_TARGETS[k % 8]
        tx += (k // 8) * 30; ty += (k // 8) * 20
        t0 = k * 0.12
        q = prog(u, t0, t0 + 2.4)
        if 0 < q < 1:
            sx, sy = 540, 1300
            mx, my = (sx + tx) / 2 + 200 * math.sin(k), -200 + 80 * (k % 3)
            def bez(f, sx=sx, sy=sy, mx=mx, my=my, tx=tx, ty=ty):
                return ((1 - f) ** 2 * sx + 2 * (1 - f) * f * mx + f * f * tx, (1 - f) ** 2 * sy + 2 * (1 - f) * f * my + f * f * ty)
            x, y = bez(q); x2, y2 = bez(min(1, q + 0.02))
            rot = math.atan2(x2 - x, -(y2 - y))
            pts = [bez(max(0, q - 0.03 * j)) for j in range(8)][::-1]
            col = RCOLS[k % 8]
            w.append(lambda c, pts=pts: trail(c, pts, (1, 0.85, 0.4), 0.8, 12))
            w.append(lambda c, x=x, y=y, rot=rot, col=col: wish_rocket(c, x, y, rot, 0.4, col, t, fire=1.0, glow_a=0.3, face=1.0))
        elif q >= 1:
            ui.append(lambda c, tx=tx, ty=ty, k=k, q=q: sparkle(c, tx, ty, 30, max(0, 1 - (u - t0 - 2.4) * 1.2)))
    kp = kevin(x=180, y=FLOOR + 200, s=0.55, t=t, mouth="o" if u > hey else "grin", es=1.0 + 0.6 * (u > hey), brow_up=30 * (u > hey),
               arm_r=2.9 if u > hey else 0.3, arm_l=-0.3 + (-0.4 * math.sin(t * 15) if u > hey else 0), look=(0.3, -1),
               sx=1 + 0.03 * math.sin(t * 40) * (u > hey))
    w.append(D(kp))
    if u > hey:
        ui.append(lambda c: say(c, 360, 1050, ["HEY! ZURÜCK!"], pop_in(u, hey, 0.2), (-0.5, 1), size=66, col=rgb("E8FFE8")))
    label(u, t, F(13, 0.5), "KEINE RAKETE GEHORCHT…", "JEDE FLIEGT NACH HAUSE!", GOLD, b_size=92)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.7, 0.8, eio(prog(u, 0, d))), fx=540, fy=lerp(1000, 900, prog(u, 0, d))))


def S14(t, u, d):
    """Wünsche werden wahr: Schnee für Lena, Papa für Mia, Oma Inge mit der ganzen Familie."""
    w, ui = [], []
    p1, p2 = F(14, 0.3), F(14, 0.55)
    if u < p1:
        w.append(lambda c: (night_sky(c, t, rgb("1A2A5E"), rgb("5A6AA8")), town(c, t, snow=1.0, night=0.7)))
        w.append(lambda c: burst(c, t, ST[14] + 0.1, 540, 450, (0.8, 0.95, 1), 380, 30, 1.5, 4))
        w.append(lambda c: snowfall(c, t, prog(u, 0.2, 0.8), 90, seed=61, big=1.6))
        p = lena(x=540, y=FLOOR + 60, s=0.55, t=t, mouth="grin", happy=True, arm_l=-2.6 + 0.2 * math.sin(t * 8), arm_r=2.6 - 0.2 * math.sin(t * 8))
        p["y"] -= abs(math.sin(t * 7)) * 50
        w.append(D(p))
        SCR.append(lambda c: WT(c, "SCHNEE!", 540, 720, 150 * pop_in(u, 0.3, 0.15), rgb("9FD8FF"), t, sw=18))
        cam = dict(z=0.9, fx=540, fy=1050)
    elif u < p2:
        u2 = u - p1
        w.append(lambda c: (night_sky(c, t), c.rectangle(-1200, FLOOR - 40, W + 2400, 900), c.set_source_rgb(*SNOWC), c.fill()))
        w.append(lambda c: cottage(c, 400, FLOOR - 40, t, None, 1.0, door_open=eo(prog(u2, 0, 0.4))))
        hug = u2 > 0.6
        pa = bob(x=lerp(720, 600, eo(prog(u2, 0.2, 0.6))), y=FLOOR - 40, s=0.55, body=rgb("3D7DD8"), t=t, mouth="grin", happy=True,
                 arm_l=-1.9 if hug else -0.3, arm_r=1.9 if hug else 0.3, mirror=True)
        pm = mia(x=lerp(1000, 760, eo(prog(u2, 0, 0.6))), y=FLOOR - 40, s=0.45, t=t, mouth="grin", happy=True, mirror=True,
                 arm_l=-2.0 if hug else -2.5, arm_r=2.0 if hug else 2.5, tears=0.5, tt=t)
        w.append(PA(pa))
        w.append(D(pm))
        w.append(lambda c: burst(c, t, ST[14] + p1 + 0.1, 600, 400, (1, 0.6, 0.85), 330, 26, 1.5, 6))
        if hug:
            ui.append(lambda c: hearts_burst(c, u2, 0.6, 680, FLOOR - 500, 10, 3, 320))
        SCR.append(lambda c: WT(c, "PAPA!", 540, 720, 170 * pop_in(u2, 0.25, 0.15), PINK, t, sw=18))
        cam = dict(z=0.85, fx=560, fy=1050)
    else:
        u3 = u - p2

        def inner(c):
            c.rectangle(-250, -430, 300, 240); c.set_source_rgb(*rgb("FFD08A")); c.fill()
            rrect(c, -240, -250, 280, 60, 8); fill_out(c, WOODA, 4)
            for k, (fx_, col) in enumerate(((-190, None), (-110, rgb("FF2E2E")), (-30, rgb("FF8FB1")))):
                jig = 6 * math.sin(t * 9 + k)
                if col is None:
                    po = oma(x=fx_, y=-180 + jig, s=0.22, mouth="grin", happy=True, t=t)
                    draw_oma(c, po)
                else:
                    draw_bob(c, bob(x=fx_, y=-180 + jig, s=0.22, body=col, mouth="grin", happy=True, t=t))
        w.append(lambda c: (night_sky(c, t, rgb("1A1E4E"), rgb("4A3F7A")), c.rectangle(-1200, FLOOR - 40, W + 2400, 900), c.set_source_rgb(*SNOWC), c.fill()))
        w.append(lambda c: bursts_loop(c, t, [(250, 300), (800, 250)], 1.2, 13, 260))
        w.append(lambda c: cottage(c, 560, FLOOR - 40, t, inner, 1.25))
        w.append(lambda c: snowfall(c, t, 0.6, 30, seed=71))
        ui.append(lambda c: hearts_burst(c, u3, 0.3, 450, 900, 10, 7, 300))
        SCR.append(lambda c: WT(c, "HAHAHA!", 540, 640, 140 * pop_in(u3, 0.3, 0.15), GOLD, t, sw=18))
        cam = dict(z=lerp(0.8, 1.0, eio(prog(u3, 0, d - p2))), fx=lerp(560, 440, eio(prog(u3, 0, d - p2))), fy=lerp(1000, 980, prog(u3, 0, d - p2)))
    label(u, t, p2, "WÜNSCHE WERDEN WAHR…", "OMA INGE IST NICHT ALLEIN!", GOLD, b_size=88)
    return dict(world=w, ui=ui, cam=cam)


def S15(t, u, d):
    """Kevin allein im Rauch, leere Hände."""
    w, ui = [], []
    w.append(lambda c: warehouse(c, t, dim=0.7, hatch=1.0, lamps=True))
    w.append(lambda c: smoke(c, t, 1.0, 16, 3, 700, 1600))
    tear = prog(u, F(15, 0.5), F(15, 0.9))
    kp = kevin(x=540, y=FLOOR, s=0.6, t=t, mouth="frown", es=0.9, look=(0, 0.6), arm_l=-1.0, arm_r=1.0, tears=tear, tt=t,
               head_rot=0.06 * math.sin(t * 1.5), sy=1 - 0.02 * math.sin(t * 2))
    w.append(D(kp))
    ui.append(lambda c: smoke(c, t + 3, 0.7, 6, 9, 1300, 1700))
    SCR.append(lambda c: WT(c, "… leer.", 540, 640, 110 * pop_in(u, F(15, 0.6), 0.2), rgb("C8CCD8"), t, sw=14))
    label(u, t, F(15, 0.4), "UND KEVIN?", "GANZ ALLEIN …", rgb("C8CCD8"))
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.05, 0.05, 0.1), 0.65)],
                cam=dict(z=lerp(0.85, 1.15, eio(prog(u, 0, d))), fx=540, fy=lerp(1100, 1000, prog(u, 0, d))))


def S16(t, u, d):
    """TWIST: eine winzige grüne Rakete landet vor Bob und flüstert mit Kevins Stimme."""
    w, ui = [], []
    land = F(16, 0.22); talk = F(16, 0.58)
    w.append(lambda c: harbor_bg(c, t, off=200))
    w.append(lambda c: bursts_loop(c, t, [(200, 260), (900, 330)], 2.0, 17, 240))
    # Kevin klein an der Hallentür
    w.append(D(kevin(x=640, y=FLOOR - 50, s=0.22, t=t, mouth="frown", look=(-1, 0.4), mirror=True)))
    q = prog(u, 0, land)
    rx = lerp(1100, 470, eo(q)) + 60 * math.sin(q * 12) * (1 - q)
    ry = lerp(300, FLOOR + 150, ei(q)) if q < 1 else FLOOR + 150
    rot = 2.6 * (1 - q) + (0.15 * math.sin((u - land) * 14) * math.exp(-(u - land) * 2) if q >= 1 else 0)
    w.append(lambda c: wish_rocket(c, rx, ry - 90 * 0.3, rot, 0.3, KEV, t, fire=1.0 - q if q < 1 else 0.0, glow_a=0.5, face=prog(u, land, land + 0.5), stick=False))
    sc = u > land
    p = bob(x=260, y=FLOOR + 160, s=0.55, t=t, mouth="o" if sc and u < talk + 2.2 else ("smile" if u > talk + 2.2 else "line"),
            es=1.0 + 0.5 * sc, brow_up=35 * sc, look=(1, 0.7) if u < talk + 1.8 else (1, -0.5),
            arm_l=-0.3, arm_r=0.3 if u < talk + 2.2 else 1.6)
    w.append(D(p))
    if sc:
        ui.append(lambda c: puff(c, t, ST[16] + land, rx, FLOOR + 160, 8, WHITE, 0.6, 120))
        IMPACTS.append((FA(16, 0.22), 0.35))
    if u > talk:
        ui.append(lambda c: say(c, 640, 1250, ["„Ich will", "einen Freund.“"], pop_in(u, talk, 0.25) * 0.85, (-0.6, 1), size=58, col=rgb("E8FFE8")))
    if u > talk + 2.2:
        ui.append(lambda c: heart(c, 260, FLOOR - 330 - 30 * prog(u, talk + 2.2, talk + 3.2), 0.5 * eback(prog(u, talk + 2.2, talk + 2.5)), PINK))
    label(u, t, talk, "EINE WINZIGE RAKETE…", "KEVINS GEHEIMER WUNSCH!", KEV, b_size=92)
    cq = eio(prog(u, land, talk + 0.3))
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.8, 1.2, cq), fx=lerp(600, 420, cq), fy=lerp(1000, 1200, cq)))


def S17(t, u, d):
    schreib = F(17, 0.5)
    folge = F(17, 0.8)
    w = [lambda c: town(c, t, snow=1.0, night=1.0), lambda c: bursts_loop(c, t, [(200, 300), (850, 220), (540, 480)], 1.6, 23, 300)]
    kq = prog(u, 0, 0.3)

    def endcard(c):
        c.set_source_rgba(0.03, 0.04, 0.15, 0.6 * kq); c.paint()
        s1 = max(0.001, eback(prog(u, 0.05, 0.35)))
        text_out(c, "Was würdest DU in", 540, 400, 78, WHITE, sw=14) if s1 > 0.01 else None
        text_out(c, "DEINE RAKETE", 540, 540, 130 * s1, rgb("FF9F43"), sw=16)
        text_out(c, "flüstern?", 540, 660, 90 * s1, YEL, sw=14)
        s2 = max(0.001, eback(prog(u, 0.4, 0.7)))
        wish_rocket(c, 760, 1020, 0.15 + 0.05 * math.sin(t * 3), 0.9 * s2, rgb("FF2E2E"), t, glow_a=0.8, face=1.0)
        wish_rocket(c, 900, 1120, -0.2 + 0.05 * math.sin(t * 3 + 1), 0.5 * s2, KEV, t, glow_a=0.6, face=1.0)
        pb = bob(x=320, y=1300, s=0.42 * s2, mouth="grin", happy=True, arm_l=-2.6, arm_r=2.6, t=t)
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
        os.makedirs("stills59", exist_ok=True)
        for ts in sys.argv[2:]:
            render_png(float(ts), f"stills59/f_{float(ts):05.2f}.png")
    elif sys.argv[1] == "st":
        print(ST, DUR)
    elif sys.argv[1] == "sheet":
        os.makedirs("stills59", exist_ok=True)
        ts = []
        for i in range(len(FNS)):
            for f in (0.3, 0.85):
                ts.append(round(ST[i] + f * (ST[i + 1] - ST[i]), 2))
        for tt in ts:
            render_png(tt, f"stills59/s_{tt:06.2f}.png")
        print(" ".join(f"stills59/s_{tt:06.2f}.png" for tt in ts))
    else:
        render_range(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
