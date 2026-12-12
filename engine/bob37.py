#!/usr/bin/env python3
"""Was wäre, wenn Bob einen Tag lang mit Kevin den Körper tauscht? (>60 s)

Neu: Kevins goldenes Schlafzimmer mit Himmelbett und €-Tapete, goldener Standspiegel, Sternschnuppen-Hügel
(Rückblende), Marmorhalle mit Säulen, Roboter-Butler mit Torte, Pool voller Goldmünzen + Sprungbrett,
leere Riesenhalle mit Handy (0 Nachrichten) und Echo, Edelstahl-Kühlschrank mit Zettel, Flohmarkt vor Bobs Haus
(Fahrrad mit Preisschild, Teddy, Kiste), Mias selbstgemaltes Bild, Uhrturm am Stadtplatz um Mitternacht,
Regen-Hügel mit Blitzen, Körpertausch-Blitz, Badezimmer mit Fliesen und Zahnbürste.
Körpertausch: Körperfarbe = wessen Körper, Augen = wer drin ist (€-Augen = Kevin)."""
import sys, os, math, random, subprocess
import cairo
import bob as B
from bob import (W, H, FPS, FLOOR, rgb, clamp, lerp, prog, eo, ei, eio, eback, bob, walk, draw_bob,
                 sparkle, heart, text_out, rrect, fill_out, line, background, head_pos, hearts_burst,
                 star, coin, coin_burst, rain, OUT, WHITE, YEL, GOLD, GOLD2, GREEN, GREY, RED, BLUE, PINK, TEAR, SKIN, FONT)
from bob12 import vignette, LENA, KEV
from bob13 import flash
from bob14 import say, pop_in, wobble_text
from bob25 import lerp_c
from bob35 import town, sky, stars, room, lamp, puff, X, hand_pos, think_cloud, WOOD, WOOD2, NIGHT, HOUSES

try:
    from vo37_segments import SEGS
except Exception:
    SEGS = [(i * 4.0, i * 4.0 + 3.8) for i in range(18)]

PADS = [0.5] * 17 + [1.8]
PADS[1] = 0.6; PADS[4] = 0.7; PADS[6] = 0.7; PADS[10] = 0.8; PADS[13] = 0.6; PADS[15] = 0.8; PADS[16] = 1.0
VO_DELAY = 0.05
ST = [0.0]
for (a, b), pd in zip(SEGS, PADS):
    ST.append(round(ST[-1] + (b - a) + pd, 2))
DUR = ST[-1]


def F(i, f):
    """Szenen-lokale Zeit bei Bruchteil f des Satzes i."""
    return VO_DELAY + f * (SEGS[i][1] - SEGS[i][0])


def FA(i, f):
    return ST[i] + F(i, f)


MARBLE = rgb("EDE7DC"); MARBLE2 = rgb("C9BFAE"); GOLDT = rgb("FFC93C"); PURP = rgb("6A4C93"); STEEL = rgb("C7CED6")
MIA = BLUE


# ------------------------------------------------------------------ Figuren
def bob_in_kev(**kw):
    """Kevins Körper (grün, Kappe), Bob steckt drin (normale Augen)."""
    d = dict(body=KEV, cap=True); d.update(kw); return bob(**d)


def kev_in_bob(**kw):
    """Bobs Körper (rot), Kevin steckt drin (€-Augen)."""
    d = dict(body=RED, euro=True); d.update(kw); return bob(**d)


def kevin(**kw):
    d = dict(body=KEV, cap=True, euro=True); d.update(kw); return bob(**d)


def mia(**kw):
    d = dict(body=MIA, bow=True); d.update(kw); return bob(**d)


def lena(**kw):
    d = dict(body=LENA, bow=True); d.update(kw); return bob(**d)


def badge(c, p, txt, col, k=1.0):
    """Namensschild über dem Kopf: wer steckt drin?"""
    if k <= 0.01:
        return
    hx, hy = head_pos(p)
    y = hy - 150 * p["s"] * p["sy"] - 70
    c.save(); c.translate(hx, y); c.scale(k, k)
    c.select_font_face(FONT, cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD); c.set_font_size(44)
    w = c.text_extents(txt).x_advance + 50
    rrect(c, -w / 2, -36, w, 72, 30); fill_out(c, col, 6)
    c.new_path(); c.move_to(-14, 34); c.line_to(0, 56); c.line_to(14, 34); c.close_path(); fill_out(c, col, 5)
    rrect(c, -w / 2 + 5, -31, w - 10, 62, 26); c.set_source_rgb(*col); c.fill()
    c.restore()
    text_out(c, txt, hx, y + 16, 44 * k, WHITE, sw=6)


# ------------------------------------------------------------------ Requisiten / Orte
def gold_bedroom(c, t, night=0.0):
    c.rectangle(-900, -900, W + 1800, FLOOR + 900); c.set_source_rgb(*lerp_c(rgb("F6E3A8"), rgb("3A3050"), night)); c.fill()
    for i in range(-8, 20):
        for j in range(-8, 20):
            if (i + j) % 2 == 0:
                text_out(c, "€", i * 120 + 60, j * 120 + 40, 40, lerp_c(rgb("E8C56A"), rgb("4A3E60"), night), sw=0)
    # Kronleuchter
    line(c, [(540, -400), (540, 120)], 8, GOLD2)
    rrect(c, 380, 120, 320, 40, 20); fill_out(c, GOLDT, 6)
    for k in range(5):
        x = 400 + k * 70
        line(c, [(x, 160), (x, 230 + 20 * math.sin(t * 2 + k))], 4, GOLD2)
        c.new_path(); c.arc(x, 240 + 20 * math.sin(t * 2 + k), 16, 0, 2 * math.pi); fill_out(c, rgb("FFF7C2"), 4)
    c.rectangle(-900, FLOOR, W + 1800, H + 900); c.set_source_rgb(*rgb("8E2A3A")); c.fill()
    for x in range(-900, W + 900, 120):
        line(c, [(x, FLOOR), (x - 60, H + 300)], 3, rgb("6E1E2C"), 0.6)
    line(c, [(-900, FLOOR), (W + 900, FLOOR)], 6)


def canopy_bed(c, x, t):
    """Himmelbett in Gold; Liegefläche bei FLOOR-240."""
    for px in (x - 330, x + 330):
        rrect(c, px - 22, FLOOR - 980, 44, 980, 10); fill_out(c, GOLDT, 7)
        c.new_path(); c.arc(px, FLOOR - 1000, 34, 0, 2 * math.pi); fill_out(c, GOLDT, 6)
    rrect(c, x - 360, FLOOR - 990, 720, 70, 20); fill_out(c, PURP, 7)
    for sg in (-1, 1):
        c.new_path(); c.move_to(x + sg * 310, FLOOR - 930); c.curve_to(x + sg * 260, FLOOR - 700, x + sg * 340, FLOOR - 500, x + sg * 300, FLOOR - 300)
        c.line_to(x + sg * 345, FLOOR - 300); c.line_to(x + sg * 345, FLOOR - 930); c.close_path(); fill_out(c, rgb("8E6CC0"), 6)
    rrect(c, x - 340, FLOOR - 260, 680, 200, 30); fill_out(c, GOLDT, 8)
    rrect(c, x - 320, FLOOR - 300, 640, 70, 30); fill_out(c, WHITE, 7)
    for lx in (x - 300, x + 300):
        rrect(c, lx - 20, FLOOR - 70, 40, 70, 8); fill_out(c, GOLD2, 6)
    text_out(c, "K", x, FLOOR - 120, 90, PURP, sw=8)


def blanket(c, x, t, k=1.0):
    rrect(c, x - 310, FLOOR - 330, 620 * k, 110, 40); fill_out(c, rgb("8E6CC0"), 7)
    for j in range(5):
        text_out(c, "€", x - 250 + j * 120, FLOOR - 255, 50, GOLDT, sw=0)


def stand_mirror(c, x, y, w, h, t, inner=None, crack=0.0):
    """Goldener Standspiegel, (x, y) = Fuß. inner(c) zeichnet das Spiegelbild (Weltkoordinaten)."""
    rrect(c, x - w / 2 - 34, y - h - 34, w + 68, h + 68, 60); fill_out(c, GOLDT, 9)
    rrect(c, x - w / 2, y - h, w, h, 40); c.set_source_rgb(*rgb("BFE4F5")); c.fill()
    if inner:
        c.save(); rrect(c, x - w / 2, y - h, w, h, 40); c.clip(); inner(c); c.restore()
    c.save(); rrect(c, x - w / 2, y - h, w, h, 40); c.clip()
    for k in range(2):
        xx = x - w / 2 + 60 + k * 90 + 30 * math.sin(t * 0.7)
        c.new_path(); c.move_to(xx, y - h); c.line_to(xx + 60, y - h); c.line_to(xx - 140, y); c.line_to(xx - 200, y); c.close_path()
        c.set_source_rgba(1, 1, 1, 0.25); c.fill()
    c.restore()
    rrect(c, x - w / 2, y - h, w, h, 40); c.set_source_rgb(*OUT); c.set_line_width(7); c.stroke()
    star(c, x, y - h - 50, 40, 0, GOLDT)


def hill_bg(c, t, night=1.0, rain_=0.0, bolt=0.0):
    top = lerp_c(rgb("101640"), rgb("1A1A2A"), rain_); bot = lerp_c(rgb("3A3F8A"), rgb("3A3E52"), rain_)
    sky(c, top, bot)
    stars(c, t, night * (1 - rain_), seed=21, n=40)
    if rain_ < 0.5:
        c.new_path(); c.arc(880, 150, 70, 0, 2 * math.pi); c.set_source_rgb(*rgb("FFF4C2")); c.fill()
        c.new_path(); c.arc(855, 130, 62, 0, 2 * math.pi); c.set_source_rgb(*top); c.fill()
    else:
        for k in range(4):
            cx = (k * 330 + t * 20) % 1500 - 200
            for dx, rr in ((-90, 90), (0, 120), (100, 95)):
                c.new_path(); c.arc(cx + dx, 120 + (k % 2) * 60, rr, 0, 2 * math.pi); c.set_source_rgb(*rgb("2C2E3E")); c.fill()
    if bolt > 0.01:
        c.set_source_rgba(1, 1, 1, 0.5 * bolt); c.paint()
        pts = [(700, 150), (640, 420), (720, 440), (620, 760)]
        line(c, pts, 26, rgb("FFF59D"), bolt); line(c, pts, 10, WHITE, bolt)
    # Stadt in der Ferne
    for k in range(9):
        hx = k * 140 - 40; hh = 120 + 60 * ((k * 5) % 3)
        c.rectangle(hx, FLOOR - 380 - hh, 120, hh + 40); c.set_source_rgb(*lerp_c(rgb("2A2F5B"), rgb("1E2030"), rain_)); c.fill()
        for j in range(2):
            if (k + j) % 2 == 0:
                c.rectangle(hx + 30 + j * 40, FLOOR - 360 - hh + 30, 20, 26); c.set_source_rgba(*rgb("FFD866"), 0.8); c.fill()
    # Hügel
    c.new_path(); c.move_to(-900, FLOOR + 100); c.curve_to(-100, FLOOR - 420, 1100, FLOOR - 420, 1980, FLOOR + 100)
    c.line_to(1980, H + 900); c.line_to(-900, H + 900); c.close_path()
    fill_out(c, lerp_c(rgb("2E6B4A"), rgb("24402F"), rain_), 7)
    # einsamer Baum
    c.save(); c.translate(860, FLOOR - 230)
    line(c, [(0, 0), (0, -330)], 26, rgb("3A2A20"))
    for an, ln in ((-0.7, 150), (0.6, 170), (0.1, 140)):
        line(c, [(0, -230), (math.sin(an) * ln, -230 - math.cos(an) * ln)], 14, rgb("3A2A20"))
    for dx, dy, rr in ((-90, -370, 110), (90, -390, 120), (0, -470, 110)):
        c.new_path(); c.arc(dx + 4 * math.sin(t * 2 + dx), dy, rr, 0, 2 * math.pi); fill_out(c, lerp_c(rgb("2F7A4F"), rgb("1F4030"), rain_), 7)
    c.restore()


def hill_y(x):
    # Kurve aus hill_bg (nur grob, für die Figuren)
    u = (x + 900) / 2880.0
    return FLOOR + 100 - 0.75 * 520 * 4 * u * (1 - u) * 0.95


def shooting_star(c, t, t0, x0, y0, x1, y1, dur=1.2, size=1.0):
    d = (t - t0) / dur
    if d < 0 or d > 1.3:
        return
    q = eio(clamp(d))
    x = lerp(x0, x1, q); y = lerp(y0, y1, q)
    a = 1 - prog(d, 1.0, 1.3)
    for k in range(14):
        qq = clamp(q - k * 0.025)
        tx = lerp(x0, x1, qq); ty = lerp(y0, y1, qq)
        c.new_path(); c.arc(tx, ty, (26 - k * 1.6) * size, 0, 2 * math.pi); c.set_source_rgba(1, 0.95, 0.6, a * (1 - k / 14) * 0.8); c.fill()
    star(c, x, y, 46 * size, t * 6, rgb("FFF59D"), a)


def marble_hall(c, t, dark=0.0, cols=True):
    c.rectangle(-900, -900, W + 1800, FLOOR + 900); c.set_source_rgb(*lerp_c(rgb("F4EEE2"), rgb("4A4660"), dark)); c.fill()
    for k in range(-2, 7) if cols else []:
        x = k * 260 + 30
        rrect(c, x - 45, 160, 90, FLOOR - 160, 6); fill_out(c, lerp_c(MARBLE, rgb("6A6680"), dark), 7)
        for j in range(3):
            line(c, [(x - 20 + j * 20, 180), (x - 20 + j * 20, FLOOR - 20)], 3, lerp_c(MARBLE2, rgb("55526A"), dark), 0.7)
        rrect(c, x - 65, 130, 130, 40, 8); fill_out(c, lerp_c(GOLDT, rgb("7A6A50"), dark), 6)
        rrect(c, x - 65, FLOOR - 40, 130, 40, 8); fill_out(c, lerp_c(GOLDT, rgb("7A6A50"), dark), 6)
    c.rectangle(-900, FLOOR, W + 1800, H + 900); c.set_source_rgb(*lerp_c(rgb("E8DFCF"), rgb("3A3650"), dark)); c.fill()
    for i in range(-8, 18):
        for j in range(0, 8):
            if (i + j) % 2 == 0:
                c.rectangle(i * 140, FLOOR + j * 70, 140, 70); c.set_source_rgba(*lerp_c(MARBLE2, rgb("2A2640"), dark), 0.5); c.fill()
    line(c, [(-900, FLOOR), (W + 900, FLOOR)], 6)


def coin_pool(c, x, y, w, t, splash_k=0.0):
    """Pool voller Goldmünzen, Oberkante bei y."""
    rrect(c, x - w / 2 - 30, y - 30, w + 60, 280, 30); fill_out(c, rgb("BFE4F5"), 8)
    rrect(c, x - w / 2, y, w, 230, 20); fill_out(c, GOLD2, 6)
    r = random.Random(7)
    for k in range(70):
        cx = x + r.uniform(-w / 2 + 30, w / 2 - 30); cy = y + r.uniform(20, 210)
        coin(c, cx, cy + 4 * math.sin(t * 3 + k), r.uniform(18, 26), r.uniform(0, 6) + t * 0.5 * (k % 3 == 0))
    for k in range(5):
        sparkle(c, x + r.uniform(-w / 2, w / 2), y + r.uniform(20, 200), 22, 0.5 + 0.5 * math.sin(t * 5 + k))


def diving_board(c, x, y, bend=0.0):
    rrect(c, x - 40, y, 80, FLOOR - y + 300, 8); fill_out(c, STEEL, 6)
    c.save(); c.translate(x, y)
    c.new_path(); c.move_to(-60, 0); c.curve_to(150, 10 + bend * 30, 300, 10 + bend * 60, 420, bend * 80)
    c.line_to(420, bend * 80 + 30); c.curve_to(300, 40 + bend * 60, 150, 40 + bend * 30, -60, 30); c.close_path(); fill_out(c, rgb("3FA9F5"), 6)
    c.restore()


def robot_butler(c, x, y, s, t, tray=True, wave=0.0):
    c.save(); c.translate(x, y + 6 * math.sin(t * 4)); c.scale(s, s)
    c.new_path(); c.arc(0, -40, 50, 0, 2 * math.pi); fill_out(c, rgb("555A66"), 6)
    rrect(c, -110, -360, 220, 290, 40); fill_out(c, STEEL, 8)
    rrect(c, -70, -320, 140, 100, 20); fill_out(c, OUT, 5)
    c.new_path(); c.arc(0, -230, 24, 0, 2 * math.pi); fill_out(c, RED, 4)
    # Fliege
    c.new_path(); c.move_to(0, -360); c.line_to(-40, -385); c.line_to(-40, -335); c.close_path(); fill_out(c, OUT, 3)
    c.new_path(); c.move_to(0, -360); c.line_to(40, -385); c.line_to(40, -335); c.close_path(); fill_out(c, OUT, 3)
    rrect(c, -90, -520, 180, 150, 40); fill_out(c, STEEL, 8)
    for ex in (-40, 40):
        c.new_path(); c.arc(ex, -450, 24, 0, 2 * math.pi); fill_out(c, rgb("6EE7FF"), 5)
    line(c, [(0, -520), (0, -580)], 6); c.new_path(); c.arc(0, -590, 14, 0, 2 * math.pi); fill_out(c, RED if math.sin(t * 8) > 0 else YEL, 4)
    line(c, [(-30, -410), (30, -410)], 6)
    an = -1.2 - 0.5 * math.sin(t * 8) * wave
    line(c, [(-110, -320), (-110 + math.sin(an) * 150, -320 + math.cos(an) * 150)], 22, OUT)
    line(c, [(-110, -320), (-110 + math.sin(an) * 150, -320 + math.cos(an) * 150)], 12, STEEL)
    line(c, [(110, -320), (200, -260)], 22, OUT); line(c, [(110, -320), (200, -260)], 12, STEEL)
    if tray:
        rrect(c, 140, -275, 200, 20, 8); fill_out(c, rgb("D7DCE2"), 5)
        rrect(c, 180, -370, 120, 95, 20); fill_out(c, rgb("FF9EC4"), 6)
        rrect(c, 180, -370, 120, 30, 14); fill_out(c, WHITE, 5)
        c.new_path(); c.arc(240, -390, 16, 0, 2 * math.pi); fill_out(c, RED, 4)
    c.restore()


def phone(c, x, y, s, t, msg="0 Nachrichten", glow=0.0):
    c.save(); c.translate(x, y); c.scale(s, s)
    if glow > 0.01:
        g = cairo.RadialGradient(0, -170, 10, 0, -170, 360); g.add_color_stop_rgba(0, 0.6, 0.8, 1, 0.5 * glow); g.add_color_stop_rgba(1, 0.6, 0.8, 1, 0)
        c.new_path(); c.arc(0, -170, 360, 0, 2 * math.pi); c.set_source(g); c.fill()
    rrect(c, -100, -340, 200, 340, 30); fill_out(c, OUT, 6)
    rrect(c, -84, -320, 168, 300, 18); c.set_source_rgb(*rgb("2A3A6A")); c.fill()
    text_out(c, "0", 0, -170, 110, WHITE, sw=0)
    text_out(c, msg, 0, -80, 24, GREY, sw=0)
    c.restore()


def fridge(c, x, t, note=1.0, flap=0.0):
    rrect(c, x - 230, FLOOR - 1000, 460, 1000, 30); fill_out(c, STEEL, 9)
    line(c, [(x - 230, FLOOR - 640), (x + 230, FLOOR - 640)], 7)
    for yy in (FLOOR - 900, FLOOR - 560):
        rrect(c, x + 160, yy, 30, 160, 12); fill_out(c, rgb("8A9099"), 5)
    for k in range(3):
        line(c, [(x - 180 + k * 40, FLOOR - 980), (x - 260 + k * 40, FLOOR - 20)], 6, WHITE, 0.35)
    if note > 0.01:
        c.save(); c.translate(x - 20, FLOOR - 520); c.rotate(-0.06 + 0.05 * math.sin(t * 3) * flap)
        rrect(c, -150, -40, 300, 250, 6); fill_out(c, rgb("FFF7B0"), 6)
        for k, txt in enumerate(("Sind auf", "Geschäftsreise.", "Wieder mal.")):
            text_out(c, txt, 0, 40 + k * 58, 34, rgb("3A3A6A"), sw=0)
        c.new_path(); c.arc(0, -40, 24, 0, 2 * math.pi); fill_out(c, RED, 5)
        c.restore()


def kitchen(c, t):
    room(c, t, rgb("D8EEF0"), rgb("9AA3AE"), night=0.35, win=(820, 300, 300, 360),
         outside=lambda cc: town(cc, t, night=0.9), curtain=rgb("6A4C93"), dots=WHITE)
    for k in range(-3, 10):
        rrect(c, k * 140, FLOOR - 520, 140, 90, 0); c.set_source_rgba(1, 1, 1, 0.25 if k % 2 else 0.12); c.fill()


def bob_house(c, x, t):
    base = FLOOR - 40
    sky(c, rgb("8FD8FF"), rgb("E8F8FF"))
    c.new_path(); c.arc(150, 170, 80, 0, 2 * math.pi); c.set_source_rgb(*rgb("FFD54A")); c.fill()
    for k in range(3):
        cx = (k * 420 + t * 25) % 1500 - 200
        for dx, rr in ((-60, 55), (0, 75), (65, 58)):
            c.new_path(); c.arc(cx + dx, 260 + k * 40, rr, 0, 2 * math.pi); c.set_source_rgb(1, 1, 1); c.fill()
    rrect(c, x - 360, base - 700, 720, 740, 0); fill_out(c, rgb("FF8A80"), 8)
    c.new_path(); c.move_to(x - 420, base - 700); c.line_to(x, base - 1000); c.line_to(x + 420, base - 700); c.close_path(); fill_out(c, rgb("B5655A"), 8)
    text_out(c, "BOB", x, base - 640, 60, WHITE, sw=9)
    for wx in (x - 230, x + 230):
        rrect(c, wx - 75, base - 600, 150, 180, 16); fill_out(c, rgb("BFE8FF"), 6)
    rrect(c, x - 110, base - 420, 220, 420, 20); fill_out(c, rgb("A0522D"), 8)
    c.rectangle(-900, base, W + 1800, H + 900); c.set_source_rgb(*rgb("63BF5E")); c.fill()
    line(c, [(-900, base), (W + 900, base)], 6)


def bicycle(c, x, y, s, t, spin=0.0, tag=1.0):
    c.save(); c.translate(x, y); c.scale(s, s)
    for wx in (-170, 170):
        c.new_path(); c.arc(wx, -110, 110, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.set_line_width(16); c.stroke()
        for k in range(6):
            an = k * math.pi / 3 + spin
            line(c, [(wx, -110), (wx + math.cos(an) * 100, -110 + math.sin(an) * 100)], 4, GREY)
    line(c, [(-170, -110), (-40, -270), (120, -270), (170, -110)], 18, RED)
    line(c, [(-40, -270), (0, -110), (-170, -110)], 18, RED)
    line(c, [(0, -110), (120, -270)], 18, RED)
    line(c, [(-40, -270), (-60, -320)], 12, OUT); rrect(c, -120, -340, 120, 30, 14); fill_out(c, OUT, 4)
    line(c, [(120, -270), (140, -350), (100, -370)], 12, OUT)
    if tag > 0.01:
        c.save(); c.translate(40, -420); c.rotate(0.15 * math.sin(t * 4)); c.scale(eback(clamp(tag)), eback(clamp(tag)))
        line(c, [(0, 60), (0, 140)], 4, OUT)
        rrect(c, -110, -40, 220, 100, 16); fill_out(c, YEL, 6)
        text_out(c, "50 €", 0, 32, 64, RED, sw=0)
        c.restore()
    c.restore()


def market_table(c, x, t):
    rrect(c, x - 260, FLOOR - 260, 520, 40, 8); fill_out(c, WOOD, 7)
    for lx in (x - 230, x + 230):
        line(c, [(lx, FLOOR - 220), (lx, FLOOR + 20)], 14, WOOD2)
    # Teddy
    tx, ty = x - 150, FLOOR - 260
    for ex in (-34, 34):
        c.new_path(); c.arc(tx + ex, ty - 150, 22, 0, 2 * math.pi); fill_out(c, rgb("B07A4A"), 5)
    c.new_path(); c.arc(tx, ty - 50, 56, 0, 2 * math.pi); fill_out(c, rgb("B07A4A"), 6)
    c.new_path(); c.arc(tx, ty - 120, 48, 0, 2 * math.pi); fill_out(c, rgb("B07A4A"), 6)
    for ex in (-16, 16):
        c.new_path(); c.arc(tx + ex, ty - 126, 6, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
    rrect(c, tx + 30, ty - 110, 90, 50, 10); fill_out(c, WHITE, 4); text_out(c, "2 €", tx + 75, ty - 74, 30, RED, sw=0)
    # Kiste mit Comics
    rrect(c, x + 20, ty - 120, 200, 120, 10); fill_out(c, rgb("D9A066"), 6)
    for k in range(4):
        rrect(c, x + 40 + k * 42, ty - 160 - 10 * (k % 2), 36, 60, 4); fill_out(c, [BLUE, YEL, PINK, GREEN][k], 4)
    # Schild
    rrect(c, x - 200, FLOOR - 520, 400, 110, 16); fill_out(c, WHITE, 7)
    text_out(c, "FLOHMARKT", x, FLOOR - 448, 60, RED, sw=0)
    line(c, [(x, FLOOR - 410), (x, FLOOR - 260)], 10, WOOD2)


def drawing_paper(c, x, y, s, rot=0.0):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    rrect(c, -150, -190, 300, 380, 6); fill_out(c, WHITE, 6)
    # gemalte Strichfigur (krakelig)
    c.new_path(); c.arc(0, -60, 50, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.set_line_width(6); c.stroke()
    rrect(c, -40, -10, 80, 100, 20); c.set_source_rgb(*RED); c.fill()
    line(c, [(-40, 20), (-90, -20)], 6); line(c, [(40, 20), (90, -20)], 6)
    for ex in (-18, 18):
        c.new_path(); c.arc(ex, -66, 6, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
    c.new_path(); c.arc(0, -50, 22, 0.3, math.pi - 0.3); c.set_source_rgb(*OUT); c.set_line_width(5); c.stroke()
    heart(c, 90, -140, 0.8, PINK)
    heart(c, -95, -150, 0.6, RED)
    text_out(c, "FREUNDE!", 0, 155, 40, BLUE, sw=0)
    c.restore()


def clock_tower(c, x, t, hour=11.98, glow=0.0):
    base = FLOOR - 40
    rrect(c, x - 170, base - 1100, 340, 1140, 0); fill_out(c, rgb("8A7A9A"), 8)
    for j in range(8):
        line(c, [(x - 170, base - 1100 + j * 140), (x + 170, base - 1100 + j * 140)], 3, rgb("6A5A7A"), 0.7)
    c.new_path(); c.move_to(x - 210, base - 1100); c.line_to(x, base - 1420); c.line_to(x + 210, base - 1100); c.close_path(); fill_out(c, rgb("4A3A6A"), 8)
    cy = base - 880
    if glow > 0.01:
        g = cairo.RadialGradient(x, cy, 20, x, cy, 380); g.add_color_stop_rgba(0, 1, 0.95, 0.6, 0.7 * glow); g.add_color_stop_rgba(1, 1, 0.9, 0.5, 0)
        c.new_path(); c.arc(x, cy, 380, 0, 2 * math.pi); c.set_source(g); c.fill()
    c.new_path(); c.arc(x, cy, 130, 0, 2 * math.pi); fill_out(c, rgb("FFF6D6"), 8)
    for k in range(12):
        a = k / 12 * 2 * math.pi
        line(c, [(x + math.sin(a) * 100, cy - math.cos(a) * 100), (x + math.sin(a) * 118, cy - math.cos(a) * 118)], 7, OUT)
    ha = hour / 12 * 2 * math.pi; ma = (hour % 1) * 2 * math.pi
    line(c, [(x, cy), (x + math.sin(ha) * 60, cy - math.cos(ha) * 60)], 14, OUT)
    line(c, [(x, cy), (x + math.sin(ma) * 100, cy - math.cos(ma) * 100)], 8, OUT)
    c.new_path(); c.arc(x, cy, 12, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
    rrect(c, x - 70, base - 300, 140, 300, 70); fill_out(c, rgb("3A2A40"), 7)


def square_bg(c, t):
    sky(c, rgb("0B1030"), rgb("2A2F5B"))
    stars(c, t, 1.0, seed=31, n=40)
    for k in range(-1, 6):
        hx = k * 300 + 40; hh = 380 + 90 * (k % 3)
        rrect(c, hx - 120, FLOOR - 40 - hh, 240, hh + 40, 0); fill_out(c, lerp_c(HOUSES[k % 6], rgb("2E3358"), 0.7), 7)
        for wy in range(int(FLOOR - hh + 20), int(FLOOR - 160), 130):
            rrect(c, hx - 60, wy, 45, 70, 10); fill_out(c, rgb("FFD866") if (k + wy) % 3 else rgb("1E2240"), 4)
    c.rectangle(-900, FLOOR - 40, W + 1800, H + 900); c.set_source_rgb(*rgb("4A4A66")); c.fill()
    for i in range(-8, 16):
        for j in range(0, 8):
            c.new_path(); c.arc(i * 110 + (j % 2) * 55, FLOOR + j * 60, 4, 0, 2 * math.pi); c.set_source_rgba(1, 1, 1, 0.15); c.fill()
    line(c, [(-900, FLOOR - 40), (W + 900, FLOOR - 40)], 6)


def bathroom(c, t):
    c.rectangle(-900, -900, W + 1800, FLOOR + 900); c.set_source_rgb(*rgb("CFEFF5")); c.fill()
    for i in range(-8, 20):
        for j in range(-8, 20):
            c.rectangle(i * 110 + 4, j * 110 + 4, 102, 102); c.set_source_rgba(1, 1, 1, 0.45 if (i + j) % 2 else 0.25); c.fill()
    c.rectangle(-900, FLOOR, W + 1800, H + 900); c.set_source_rgb(*rgb("7FB8C8")); c.fill()
    line(c, [(-900, FLOOR), (W + 900, FLOOR)], 6)
    # Wandspiegel
    rrect(c, 140, 420, 560, 520, 30); fill_out(c, rgb("8FD3E8"), 9)
    for k in range(2):
        c.new_path(); c.move_to(200 + k * 120, 430); c.line_to(260 + k * 120, 430); c.line_to(170 + k * 120, 930); c.line_to(150 + k * 120, 930); c.close_path()
        c.set_source_rgba(1, 1, 1, 0.35); c.fill()
    # Waschbecken rechts
    rrect(c, 720, FLOOR - 560, 330, 90, 40); fill_out(c, WHITE, 8)
    rrect(c, 830, FLOOR - 470, 110, 470, 20); fill_out(c, WHITE, 8)
    line(c, [(885, FLOOR - 560), (885, FLOOR - 640), (930, FLOOR - 640)], 18, STEEL)
    rrect(c, 980, FLOOR - 680, 70, 120, 14); fill_out(c, rgb("FF7AA8"), 6)
    line(c, [(1015, FLOOR - 660), (1040, FLOOR - 800)], 12, BLUE)
    rrect(c, 1022, FLOOR - 830, 40, 40, 8); fill_out(c, WHITE, 4)


# ------------------------------------------------------------------ captions
CAPTIONS_RAW = [
    "Was wäre, wenn du im *Körper* deines *schlimmsten* *Feindes* aufwachst?",
    "Bob schaut in den *Spiegel* – und sieht *Kevins* *Körper!*",
    "Schuld war die *Sternschnuppe:* „Ich will *DEIN* *Leben!“*",
    "Kevins Villa: ein *Roboter-Butler* und ein Pool voller *Goldmünzen!*",
    "Bob springt mit einem *Bauchklatscher* hinein!",
    "Aber dann wird es *still.* Niemand *lacht* mit ihm.",
    "Am Kühlschrank nur ein *Zettel:* „Sind auf *Geschäftsreise.“*",
    "Kevin in Bobs Körper *verkauft* Bobs *Fahrrad!*",
    "Doch plötzlich *umarmt* ihn *Lena* ganz fest.",
    "Mia schenkt ihm ein *selbstgemaltes* *Bild.* Einfach so.",
    "Kevins *Euro-Augen* werden zum ersten Mal ganz *weich.*",
    "*Mitternacht:* Beide müssen sich *zurückwünschen!*",
    "Bob *rennt* durch den *Regen* auf den Hügel!",
    "Doch Kevin *zögert.* Er will nicht zurück in sein *leeres* *Leben.*",
    "„Komm morgen zu uns. Du *gehörst* jetzt *dazu.“*",
    "*Zwölf* *Uhr!* *Blitz!* Beide sind wieder *sie* *selbst!*",
    "Aber am nächsten Morgen… *Euro-Zeichen* in Bobs *Augen!*",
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
    """Hook: Bob wacht in Kevins Himmelbett auf – mit grünen Armen."""
    w, ui = [], []
    up = F(0, 0.35); sh = F(0, 0.7)
    sit = eo(prog(u, up - 0.3, up + 0.2))
    w.append(lambda c: gold_bedroom(c, t))
    w.append(lambda c: canopy_bed(c, 540, t))
    shock = u > sh
    p = bob_in_kev(x=540, y=FLOOR - 260 + 60, s=0.55, sit=1.0, rot=-1.45 * (1 - sit), lift=False,
                   mouth="o" if shock else ("wavy" if sit > 0.5 else "line"), ma=1.4, es=1.0 + 0.6 * shock,
                   blink=0.15 if sit < 0.5 else 1.0, look=(0, 1) if not shock else (0, -0.2),
                   arm_l=-0.6 if not shock else -2.5, arm_r=0.6 if not shock else 2.5, brow_up=24 * shock)
    if shock:
        p["y"] -= abs(math.sin((u - sh) * 10)) * 60 * math.exp(-(u - sh) * 1.5)
    w.append(X(p))
    w.append(lambda c: blanket(c, 540, t, 1.0))
    if u > sh:
        SCR.append(lambda c: wobble_text(c, "GRÜN?!", 820, 820, 120 * pop_in(u, sh), GREEN, t, sw=12))
        ui.append(lambda c: badge(c, p, "BOB?!", RED, pop_in(u, sh + 0.2)))
    label(u, t, sh, "WAS WÄRE, WENN…", "FALSCHER KÖRPER!", RED, b_size=96)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[0] + sh, 0.2)],
                cam=dict(z=lerp(1.5, 1.1, eio(prog(u, 0, sh))), fx=540, fy=lerp(1100, 1100, 1)))


def S1(t, u, d):
    """Spiegel: Spiegelbild zeigt Kevins Körper."""
    w, ui = [], []
    look_ = F(1, 0.3); sc = F(1, 0.62)
    scream = u > sc
    w.append(lambda c: gold_bedroom(c, t))
    px = lerp(-150, 330, eo(prog(u, 0, look_)))
    p = bob_in_kev(x=px, s=0.6, look=(1, 0), mouth="o" if scream else "smile", ma=1.6 if scream else 0.6, es=1.0 + 0.7 * scream,
                   arm_l=-0.3 if not scream else -2.6, arm_r=0.3 if not scream else 2.6, brow_up=28 * scream)
    if u < look_:
        walk(p, t, 12, 0.3)
    if scream:
        p["x"] += 8 * math.sin(t * 60) * math.exp(-(u - sc))

    def refl(c):
        q = dict(p); q["mirror"] = True; q["look"] = (1, 0)
        q["x"] = 780 - (p["x"] - 330) * 0.35
        q["s"] = 0.5; q["y"] = FLOOR - 60
        draw_bob(c, q)
    w.append(lambda c: stand_mirror(c, 780, FLOOR - 20, 380, 820, t, inner=refl))
    w.append(X(p))
    if scream:
        SCR.append(lambda c: wobble_text(c, "AAAH!", 330, 720, 140 * pop_in(u, sc), YEL, t, sw=14))
        ui.append(lambda c: badge(c, p, "BOB", RED, pop_in(u, sc + 0.1)))
    label(u, t, sc, "IM SPIEGEL…", "ICH BIN KEVIN?!", GREEN)
    return dict(world=w, ui=ui, cam=dict(z=lerp(1.0, 1.15, eio(prog(u, sc - 0.3, sc + 0.3))), fx=lerp(540, 560, eio(prog(u, 0, d))), fy=1120))


def S2(t, u, d):
    """Rückblende: Sternschnuppe, beide wünschen sich das Leben des anderen."""
    w, ui = [], []
    ss = F(2, 0.1); wish = F(2, 0.55); zap = F(2, 0.92)
    w.append(lambda c: hill_bg(c, t))
    pb = bob(x=300, y=hill_y(300) + 10, s=0.5, look=(0.5, -1), mouth="smile", happy=u > wish, arm_l=-2.9, arm_r=2.9)
    pk = kevin(x=780, y=hill_y(780) + 10, s=0.5, look=(-0.5, -1), mouth="grin", happy=u > wish, arm_l=-2.9, arm_r=2.9, mirror=True)
    w.append(X(pb)); w.append(X(pk))
    w.append(lambda c: shooting_star(c, t, ST[2] + ss, -100, 150, 1200, 480, 1.4))
    if u > wish:
        SCR.append(lambda c: say(c, 300, 760, ["Ich will", "DEIN Leben!"], pop_in(u, wish), tail=(0, 1), size=52))
        SCR.append(lambda c: say(c, 780, 760, ["Ich will", "DEIN Leben!"], pop_in(u, wish + 0.25), tail=(0, 1), size=52, col=rgb("D8FFD8")))
    if u > zap:
        ui.append(lambda c: [sparkle(c, 540 + 300 * math.cos(t * 6 + k), FLOOR - 500 + 120 * math.sin(t * 6 + k), 34, 1.0) for k in range(6)])
    label(u, t, wish, "GESTERN NACHT…", "DER WUNSCH!", YEL)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.2, 0.1, 0.3), 0.5), lambda c: flash(c, t, ST[2] + zap, 0.4, (1, 1, 0.8))],
                cam=dict(z=lerp(0.9, 1.05, eio(prog(u, 0, d))), fx=540, fy=lerp(900, 1050, eio(prog(u, 0, d)))))


def S3(t, u, d):
    """Marmorhalle: Roboter-Butler mit Torte, Münzpool."""
    w, ui = [], []
    rb = F(3, 0.3); pool = F(3, 0.7)
    w.append(lambda c: marble_hall(c, t))
    w.append(lambda c: coin_pool(c, 600, FLOOR + 120, 760, t))
    rx = lerp(1300, 860, eo(prog(u, rb - 0.4, rb + 0.3)))
    w.append(lambda c: robot_butler(c, rx, FLOOR + 20, 0.75, t, wave=1.0 if u > rb + 0.3 else 0.0))
    p = bob_in_kev(x=230, s=0.55, look=(1, 0.2) if u < pool else (0.6, 1), mouth="grin", ma=1.2, es=1.3,
                   arm_l=-2.2, arm_r=2.2, happy=u > pool + 0.4)
    p["y"] -= abs(math.sin(t * 7)) * 30 * (u > pool)
    w.append(X(p))
    if u > rb:
        SCR.append(lambda c: say(c, 820, 700, "Torte, Sir?", pop_in(u, rb + 0.3), tail=(0.3, 1), size=54, col=rgb("DFF6FF")))
    if u > pool:
        ui.append(lambda c: [sparkle(c, 300 + k * 120, FLOOR + 140 + 40 * math.sin(t * 4 + k), 30, 0.6 + 0.4 * math.sin(t * 6 + k)) for k in range(6)])
    label(u, t, pool, "KEVINS VILLA…", "GOLD-POOL!", GOLDT)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.8, 0.95, eio(prog(u, 0, d))), fx=lerp(540, 560, eio(prog(u, 0, d))), fy=lerp(1100, 1200, eio(prog(u, 0, d)))))


def S4(t, u, d):
    """Bauchklatscher in den Münzpool."""
    w, ui = [], []
    run = F(4, 0.15); jump = F(4, 0.45); hit = F(4, 0.75)
    w.append(lambda c: marble_hall(c, t))
    w.append(lambda c: coin_pool(c, 700, FLOOR + 120, 760, t))
    bend = 0.0
    if jump - 0.2 < u < jump + 0.4:
        bend = math.sin((u - jump + 0.2) * 20) * math.exp(-(u - jump) * 4)
    w.append(lambda c: diving_board(c, 120, FLOOR - 260, bend))
    if u < jump:
        x = lerp(80, 480, eio(prog(u, run, jump))); y = FLOOR - 260 + bend * 40
        p = bob_in_kev(x=x, y=y, s=0.5, look=(1, 0), mouth="grin", ma=1.3, es=1.3, arm_l=-2.5, arm_r=2.5)
        if u > run:
            walk(p, t, 16, 0.45)
    else:
        q = prog(u, jump, hit)
        x = lerp(480, 700, q); y = FLOOR - 260 - 500 * math.sin(math.pi * q) + 380 * q * q
        p = bob_in_kev(x=x, y=min(y, FLOOR + 160), s=0.5, rot=lerp(0, 1.5, eo(q)), lift=False, center=True,
                       look=(1, 1), mouth="o" if u < hit else "grin", ma=1.6, es=1.5, arm_l=-2.8, arm_r=2.8,
                       happy=u > hit + 0.3)
        if u > hit:
            p["y"] = FLOOR + 170 + 10 * math.sin(t * 6); p["rot"] = 1.5
    w.append(X(p))
    if u > hit:
        ui.append(lambda c: coin_burst(c, t, ST[4] + hit, 700, FLOOR + 120, n=26, seed=4, power=1.2))
        ui.append(lambda c: puff(c, t, ST[4] + hit, 700, FLOOR + 120, 10, GOLDT, 0.8, 220))
        SCR.append(lambda c: wobble_text(c, "KLATSCH!", 540, 760, 140 * pop_in(u, hit), GOLDT, t, sw=14))
    label(u, t, hit, "ANLAUF…", "BAUCHKLATSCHER!", GOLDT, b_size=90)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[4] + hit, 0.2, (1, 0.9, 0.5))],
                cam=dict(z=lerp(0.85, 1.0, eio(prog(u, jump, hit))), fx=lerp(400, 640, eio(prog(u, run, hit))), fy=lerp(1150, 1250, eio(prog(u, jump, hit)))))


def S5(t, u, d):
    """Stille: winziger Bob in der riesigen leeren Halle, Handy: 0 Nachrichten."""
    w, ui = [], []
    still = F(5, 0.15); ph = F(5, 0.45); lach = F(5, 0.75)
    w.append(lambda c: marble_hall(c, t, dark=0.55))
    w.append(lambda c: (rrect(c, 640, FLOOR - 300, 260, 30, 8), fill_out(c, WOOD, 6), line(c, [(670, FLOOR - 270), (670, FLOOR)], 10, WOOD2),
                        line(c, [(870, FLOOR - 270), (870, FLOOR)], 10, WOOD2)))
    w.append(lambda c: phone(c, 770, FLOOR - 300, 0.45, t, glow=prog(u, ph, ph + 0.3)))
    p = bob_in_kev(x=430, s=0.45, look=(1, 0.4), mouth="frown" if u > lach else "line", ma=0.8, es=0.95, arm_l=-0.1, arm_r=0.1,
                   tears=0.6 * prog(u, lach, lach + 0.5), tt=t)
    w.append(X(p))
    for k in range(3):
        tk = 0.3 + k * 0.5
        if u > tk:
            a = clamp(1 - (u - tk) / 1.5)
            SCR.append(lambda c, k=k, a=a: text_out(c, "Hallo?", 430 + k * 120, 780 - k * 70, (80 - 18 * k), WHITE, a=a, sw=8))
    label(u, t, ph, "STILLE…", "0 NACHRICHTEN", GREY, b_size=100)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.02, 0.02, 0.08), 0.7)],
                cam=dict(z=lerp(1.2, 0.75, eio(prog(u, 0, d))), fx=lerp(500, 560, eio(prog(u, 0, d))), fy=lerp(1250, 1050, eio(prog(u, 0, d)))))


def S6(t, u, d):
    """Kühlschrank-Zettel."""
    w, ui = [], []
    rd = F(6, 0.3); wm = F(6, 0.8)
    w.append(lambda c: kitchen(c, t))
    w.append(lambda c: fridge(c, 680, t, flap=1.0))
    p = bob_in_kev(x=260, s=0.55, look=(1, -0.3), mouth="frown", ma=1.0, es=1.0, arm_l=-0.1, arm_r=0.1,
                   tears=prog(u, wm - 0.4, wm + 0.2), tt=t, head_rot=0.1 * (u > wm))
    w.append(X(p))
    label(u, t, wm, "AM KÜHLSCHRANK…", "WIEDER MAL.", TEAR, b_size=110)
    z = lerp(0.9, 1.6, eio(prog(u, 0.2, rd + 0.4))); z = lerp(z, 1.15, eio(prog(u, wm - 0.3, wm + 0.3)))
    fx = lerp(540, 660, eio(prog(u, 0.2, rd + 0.4))); fx = lerp(fx, 480, eio(prog(u, wm - 0.3, wm + 0.3)))
    fy = lerp(1100, 1020, eio(prog(u, 0.2, rd + 0.4))); fy = lerp(fy, 1150, eio(prog(u, wm - 0.3, wm + 0.3)))
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.05, 0.05, 0.15), 0.5)], cam=dict(z=z, fx=fx, fy=fy))


def S7(t, u, d):
    """Flohmarkt: Kevin in Bobs Körper verkauft Bobs Fahrrad."""
    w, ui = [], []
    bike = F(7, 0.55); sold = F(7, 0.85)
    w.append(lambda c: bob_house(c, 540, t))
    w.append(lambda c: market_table(c, 330, t))
    bx = 830 if u < sold else lerp(830, 1500, ei(prog(u, sold, sold + 1.0)))
    w.append(lambda c: bicycle(c, bx, FLOOR + 160, 0.75, t, spin=-t * 8 * (u > sold), tag=prog(u, bike - 0.2, bike + 0.1)))
    if u > sold:
        pt = tom = bob(body=rgb("9B6DDB"), x=bx - 40, y=FLOOR + 160 - 170, s=0.42, look=(1, 0), mouth="grin", arm_l=-1.4, arm_r=-1.4, leg_l=-0.8, leg_r=0.8)
        w.append(X(pt))
    p = kev_in_bob(x=330, y=FLOOR + 80, s=0.55, look=(1, 0) if u < sold else (1, -0.3), mouth="grin", ma=1.3, es=1.15,
                   arm_l=-0.3, arm_r=2.4 if u > bike else 0.3, brow=0.6)
    p["y"] -= abs(math.sin(t * 8)) * 15 * (u > sold)
    w.append(X(p))
    if u > 0.4:
        ui.append(lambda c: badge(c, p, "KEVIN", GREEN, pop_in(u, 0.4)))
    if u > sold:
        ui.append(lambda c: coin_burst(c, t, ST[7] + sold, 330, FLOOR - 300, n=8, seed=2, power=0.6))
        SCR.append(lambda c: wobble_text(c, "KA-CHING!", 540, 760, 120 * pop_in(u, sold), GOLDT, t, sw=12))
    label(u, t, bike, "UND KEVIN?", "BOBS FAHRRAD?!", RED)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.8, 0.95, eio(prog(u, 0, d))), fx=lerp(540, 520, eio(prog(u, 0, d))), fy=lerp(1100, 1180, eio(prog(u, 0, d)))))


def S8(t, u, d):
    """Lena rennt herbei und umarmt Kevin (in Bobs Körper)."""
    w, ui = [], []
    run = F(8, 0.15); hug = F(8, 0.6)
    w.append(lambda c: bob_house(c, 540, t))
    w.append(lambda c: market_table(c, 820, t))
    hugged = u > hug
    lx = lerp(-250, 470, eo(prog(u, run, hug)))
    pl = lena(x=lx, s=0.55, look=(1, 0), mouth="grin", ma=1.2, happy=hugged, arm_l=-2.3 if not hugged else 1.3, arm_r=2.3 if not hugged else -1.0)
    if not hugged:
        walk(pl, t, 16, 0.45); pl["arm_l"] = -2.3; pl["arm_r"] = 2.3
    p = kev_in_bob(x=640, s=0.55, look=(-1, 0), mouth="o", ma=1.0 + 0.5 * hugged, es=1.0 + 0.5 * hugged, arm_l=-0.4, arm_r=0.4,
                   blush=0.7 * prog(u, hug + 0.3, hug + 0.8), mirror=False)
    w.append(X(p)); w.append(X(pl))
    ui.append(lambda c: badge(c, p, "KEVIN", GREEN, 1.0))
    if hugged:
        ui.append(lambda c: hearts_burst(c, t, ST[8] + hug, 560, FLOOR - 450, 10))
        SCR.append(lambda c: say(c, 300, 720, "Bob!!!", pop_in(u, hug - 0.2), tail=(0.4, 1), size=64, col=rgb("FFF3B0")))
        SCR.append(lambda c: wobble_text(c, "?!", 860, 700, 110 * pop_in(u, hug + 0.2), YEL, t, sw=12))
    label(u, t, hug, "PLÖTZLICH…", "UMARMUNG!", PINK)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.9, 1.2, eio(prog(u, hug - 0.3, hug + 0.4))), fx=lerp(480, 560, eio(prog(u, 0, hug))), fy=lerp(1150, 1200, eio(prog(u, 0, d)))))


def S9(t, u, d):
    """Mia schenkt ihm ein selbstgemaltes Bild."""
    w, ui = [], []
    give = F(9, 0.35); ein = F(9, 0.8)
    w.append(lambda c: bob_house(c, 540, t))
    pm = mia(x=330, s=0.5, look=(1, 0), mouth="smile", ma=1.0, arm_l=-0.3, arm_r=1.9 if u > give - 0.3 else 0.3, blush=0.4)
    p = kev_in_bob(x=720, s=0.55, look=(-1, 0.3), mouth="o" if u < ein else "smile", ma=1.0, es=1.2, arm_l=-1.9 if u > give else -0.3, arm_r=0.3,
                   blush=0.8 * prog(u, give, give + 0.6))
    w.append(X(pm)); w.append(X(p))
    ui.append(lambda c: badge(c, p, "KEVIN", GREEN, 1.0))
    k = eback(prog(u, give - 0.3, give + 0.2))
    px_ = lerp(450, 560, k); py_ = FLOOR - 430
    zoom = eio(prog(u, give + 0.3, give + 0.9))
    ui.append(lambda c: drawing_paper(c, lerp(px_, 540, zoom), lerp(py_, FLOOR - 560, zoom), lerp(0.45, 0.8, zoom) * max(0.01, k), 0.08 * math.sin(t * 2)))
    if u > ein:
        ui.append(lambda c: hearts_burst(c, t, ST[9] + ein, 720, FLOOR - 500, 6, seed=3))
    label(u, t, give, "MIA…", "FÜR DICH!", BLUE)
    return dict(world=w, ui=ui, cam=dict(z=lerp(1.0, 1.25, eio(prog(u, 0, give + 0.9))), fx=540, fy=lerp(1150, 1100, eio(prog(u, 0, d)))))


def S10(t, u, d):
    """Großaufnahme: Kevins €-Augen werden weich."""
    w, ui = [], []
    melt = F(10, 0.55)
    soft = u > melt
    w.append(lambda c: bob_house(c, 540, t))
    p = kev_in_bob(x=540, s=0.85, euro=not soft, look=(0, 0), mouth="smile" if soft else "line", ma=0.8, es=1.0 + 0.15 * soft,
                   tears=0.7 * prog(u, melt + 0.3, melt + 0.8), tt=t, blush=0.5 * soft, happy=False)
    if not soft and u > melt - 0.6:
        p["head_dx"] = 5 * math.sin(t * 40)
    w.append(X(p))
    if u > melt:
        ui.append(lambda c: [sparkle(c, 540 + sg * 120, FLOOR - 470 - 60, 50 * (1 - prog(u, melt, melt + 1.0)), 1.0) for sg in (-1, 1)])
        ui.append(lambda c: hearts_burst(c, t, ST[10] + melt + 0.2, 540, FLOOR - 700, 8, seed=6, spread=250))
    label(u, t, melt, "KEVIN…", "ECHTE FREUNDE…", PINK, b_size=96)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[10] + melt, 0.3, (1, 0.9, 0.95)), lambda c: vignette(c, (0.3, 0.1, 0.2), 0.35)],
                cam=dict(z=lerp(1.2, 1.7, eio(prog(u, 0, d))), fx=540, fy=lerp(1000, 960, eio(prog(u, 0, d)))))


def S11(t, u, d):
    """Mitternacht: Uhrturm, Sternschnuppe kommt zurück."""
    w, ui = [], []
    ss = F(11, 0.3); bd = F(11, 0.65)
    hour = 11.9 + 0.08 * prog(u, 0, d)
    w.append(lambda c: square_bg(c, t))
    w.append(lambda c: clock_tower(c, 540, t, hour=hour, glow=prog(u, ss, ss + 0.5)))
    w.append(lambda c: shooting_star(c, t, ST[11] + ss, 1200, 100, 200, 300, 1.6, 1.3))
    if u > bd:
        SCR.append(lambda c: say(c, 540, 780, ["BEIDE müssen", "zurückwünschen!"], pop_in(u, bd), tail=(0, 1), size=56, col=rgb("FFF3B0")))
    label(u, t, ss, "23:59 UHR…", "MITTERNACHT!", YEL)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.05, 0.02, 0.15), 0.5)],
                cam=dict(z=lerp(0.7, 0.95, eio(prog(u, 0, d))), fx=540, fy=lerp(1100, 900, eio(prog(u, 0, d)))))


def S12(t, u, d):
    """Bob rennt durch den Regen."""
    w, ui = [], []
    bolt_t = F(12, 0.4)
    bolt = clamp(1 - abs(u - bolt_t) * 5)
    w.append(lambda c: hill_bg(c, t, rain_=1.0, bolt=bolt))
    x = lerp(-150, 1100, prog(u, 0.1, d))
    p = bob_in_kev(x=x, y=hill_y(x) + 30, s=0.5, look=(1, -0.3), mouth="o", ma=1.2, es=1.2, brow=0.4)
    walk(p, t, 18, 0.55)
    w.append(X(p))
    ui.append(lambda c: rain(c, t, 1.6))
    ui.append(lambda c: rain(c, t + 0.37, 1.2))
    if u > bolt_t:
        SCR.append(lambda c: wobble_text(c, "KRAWUMM!", 540, 760, 120 * pop_in(u, bolt_t), WHITE, t, sw=12))
    label(u, t, bolt_t, "SCHNELL!", "REGEN & BLITZE!", TEAR, b_size=96)
    return dict(world=w, ui=ui, cam=dict(z=0.9, fx=lerp(400, 700, prog(u, 0, d)), fy=1150))


def S13(t, u, d):
    """Kevin zögert auf dem Hügel."""
    w, ui = [], []
    zg = F(13, 0.25); leer = F(13, 0.65)
    w.append(lambda c: hill_bg(c, t, rain_=0.7))
    p = kev_in_bob(x=640, y=hill_y(640) + 30, s=0.55, sit=1.0, look=(0, 1), mouth="frown", ma=1.0, head_rot=0.15,
                   arm_l=0.6, arm_r=-0.6, tears=prog(u, leer, leer + 0.5), tt=t)
    w.append(X(p))
    ui.append(lambda c: rain(c, t, 0.8))
    if u > leer - 0.3:
        def inner(c):
            c.save(); c.translate(540, 760); c.scale(0.28, 0.28); c.translate(-540, -1100)
            marble_hall(c, t, dark=0.6, cols=True)
            c.restore()
        SCR.append(lambda c: think_cloud(c, 300, 820, 200, 130, pop_in(u, leer - 0.3), 560, 1000, None))
        SCR.append(lambda c: text_out(c, "LEER.", 300, 845, 64 * pop_in(u, leer), OUT, sw=0))
    ui.append(lambda c: badge(c, p, "KEVIN", GREEN, 1.0))
    label(u, t, zg, "DOCH KEVIN…", "ER ZÖGERT…", GREY)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.02, 0.02, 0.1), 0.6)],
                cam=dict(z=lerp(1.0, 1.25, eio(prog(u, 0, d))), fx=lerp(600, 620, 1), fy=lerp(1100, 1080, eio(prog(u, 0, d)))))


def S14(t, u, d):
    """Bob nimmt Kevins Hand."""
    w, ui = [], []
    hand = F(14, 0.2); dz = F(14, 0.75)
    w.append(lambda c: hill_bg(c, t, rain_=lerp(0.6, 0.0, prog(u, dz - 0.5, dz + 0.5))))
    pb = bob_in_kev(x=360, y=hill_y(360) + 30, s=0.55, look=(1, 0), mouth="smile", ma=1.2, arm_r=lerp(0.2, 1.45, eo(prog(u, 0, hand))), arm_l=-0.2,
                    happy=u > dz)
    up = eo(prog(u, hand + 0.3, hand + 1.0))
    pk = kev_in_bob(x=680, y=hill_y(680) + 30, s=0.55, sit=1.0 - up, look=(-1, -0.2), mouth="smile" if u > dz else "o", ma=1.0,
                    arm_l=lerp(0.6, -1.45, eo(prog(u, hand, hand + 0.5))), arm_r=-0.4, mirror=False, blush=0.6 * (u > dz), happy=u > dz)
    w.append(X(pb)); w.append(X(pk))
    ui.append(lambda c: rain(c, t, 0.8 * (1 - prog(u, dz - 0.5, dz + 0.5))))
    if u > hand:
        SCR.append(lambda c: say(c, 540, 740, ["Komm morgen zu uns.", "Du gehörst dazu!"], pop_in(u, hand), tail=(-0.4, 1), size=52, col=rgb("FFF3B0")))
    if u > dz:
        ui.append(lambda c: hearts_burst(c, t, ST[14] + dz, 520, FLOOR - 550, 12))
    label(u, t, dz, "BOB…", "DU GEHÖRST DAZU!", PINK, b_size=90)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.95, 1.15, eio(prog(u, 0, d))), fx=520, fy=lerp(1150, 1150, 1)))


def S15(t, u, d):
    """Zwölf Uhr – Blitz – Rücktausch."""
    w, ui = [], []
    tw = F(15, 0.2); bl = F(15, 0.38); back = F(15, 0.62)
    swapped = u < bl + 0.1
    w.append(lambda c: hill_bg(c, t))
    w.append(lambda c: shooting_star(c, t, ST[15] - 0.4, 1200, 80, 540, 700, 1.0, 1.6))
    if swapped:
        pb = bob_in_kev(x=380, y=hill_y(380) + 30, s=0.55, look=(1, -1), mouth="o", ma=1.4, arm_l=-2.6, arm_r=-2.6 + 0.3)
        pk = kev_in_bob(x=700, y=hill_y(700) + 30, s=0.55, look=(-1, -1), mouth="o", ma=1.4, arm_l=2.6, arm_r=2.6)
    else:
        jj = abs(math.sin(t * 9)) * 50 * (u > back)
        pb = bob(x=380, y=hill_y(380) + 30 - jj, s=0.55, look=(1, 0), mouth="grin", ma=1.3, happy=u > back, arm_l=-2.5, arm_r=2.5)
        pk = kevin(x=700, y=hill_y(700) + 30 - abs(math.sin(t * 9 + 1)) * 50 * (u > back), s=0.55, look=(-1, 0), mouth="grin", ma=1.3,
                   arm_l=-2.5, arm_r=2.5)
    w.append(X(pb)); w.append(X(pk))
    if bl - 0.2 < u < bl + 0.4:
        ui.append(lambda c: [line(c, [(540, -200), (lerp(380, 700, k), FLOOR - 400)], 18, rgb("FFF59D"), 1 - abs(u - bl) * 3) for k in (0, 1)])
    if u > back:
        ui.append(lambda c: [sparkle(c, 540 + 420 * math.cos(t * 3 + k), FLOOR - 650 + 200 * math.sin(t * 3 + k), 36, 1.0) for k in range(8)])
        ui.append(lambda c: badge(c, pb, "BOB", RED, pop_in(u, back)))
        ui.append(lambda c: badge(c, pk, "KEVIN", GREEN, pop_in(u, back + 0.15)))
    if u > tw:
        SCR.append(lambda c: wobble_text(c, "DONG!", 540, 760, 110 * pop_in(u, tw), YEL, t, sw=12) if u < bl else
                   wobble_text(c, "ZACK!", 540, 760, 140 * pop_in(u, bl), WHITE, t, sw=14))
    label(u, t, back, "12 UHR!", "ZURÜCK GETAUSCHT!", YEL, b_size=86)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[15] + bl, 0.5)],
                cam=dict(z=lerp(0.9, 1.05, eio(prog(u, 0, d))), fx=540, fy=lerp(1050, 1150, eio(prog(u, 0, d)))))


def S16(t, u, d):
    """Twist: Bob am Morgen im Bad – €-Augen."""
    w, ui = [], []
    mo = F(16, 0.15); eu = F(16, 0.62)
    euro = u > eu
    w.append(lambda c: bathroom(c, t))
    yawn = u < mo + 0.6
    blink = 1.0
    if eu - 0.4 < u < eu:
        blink = 0.1 if (u - (eu - 0.4)) % 0.2 < 0.08 else 1.0
    p = bob(x=540, s=0.8, look=(0, 0), mouth="o" if yawn else ("grin" if euro else "line"), ma=1.0 + 0.3 * euro, es=1.0 + 0.25 * euro,
            euro=euro, blink=blink, arm_l=-0.2, arm_r=-2.4 if euro else 0.2, brow=0.5 if euro else None)
    p["x"] = 430; p["y"] = FLOOR + 120
    w.append(X(p))
    if euro:
        ui.append(lambda c: coin_burst(c, t, ST[16] + eu, 430, FLOOR - 400, n=12, seed=8, power=0.9))
        SCR.append(lambda c: wobble_text(c, "€ €", 430, 720, 140 * pop_in(u, eu), GOLDT, t, sw=14))
        SCR.append(lambda c: say(c, 820, 900, "Hehe…", pop_in(u, eu + 0.5), tail=(-0.6, 1), size=56, col=rgb("D8FFD8")))
    label(u, t, eu, "AM NÄCHSTEN MORGEN…", "EURO-AUGEN?!", GOLDT, a_size=80)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[16] + eu, 0.25, (1, 0.9, 0.4))],
                cam=dict(z=lerp(0.95, 1.4, eio(prog(u, eu - 0.6, eu + 0.2))), fx=lerp(540, 470, eio(prog(u, eu - 0.6, eu + 0.2))), fy=lerp(1150, 1080, eio(prog(u, eu - 0.6, eu + 0.2)))))


def S17(t, u, d):
    w, ui = [], []
    schreib = F(17, 0.5)
    folge = F(17, 0.8)
    w.append(lambda c: hill_bg(c, t))
    kq = prog(u, 0, 0.3)

    def endcard(c):
        c.set_source_rgba(0.04, 0.04, 0.12, 0.72 * kq); c.paint()
        s1 = max(0.001, eback(prog(u, 0.05, 0.35)))
        text_out(c, "Mit wem würdest DU", 540, 440, 72 * s1, WHITE)
        text_out(c, "einen Tag tauschen?", 540, 570, 88 * s1, YEL, sw=16)
        s2 = max(0.001, eback(prog(u, 0.4, 0.7)))
        pb = bob(x=360, y=1180, s=0.42 * s2, look=(1, -0.2), mouth="grin", ma=1.2, happy=True, arm_l=-2.2, arm_r=2.2)
        pb["y"] -= abs(math.sin(t * 6)) * 30
        pk = kevin(x=720, y=1180, s=0.42 * s2, look=(-1, -0.2), mouth="grin", ma=1.2, arm_l=-2.2, arm_r=2.2)
        pk["y"] -= abs(math.sin(t * 6 + 1.5)) * 30
        draw_bob(c, pb); draw_bob(c, pk)
        sw = 0.5 + 0.5 * math.sin(t * 3)
        line(c, [(470, 900), (610, 900)], 10, WHITE, s2); line(c, [(590, 880), (615, 900), (590, 920)], 10, WHITE, s2)
        line(c, [(470, 950), (610, 950)], 10, WHITE, s2); line(c, [(490, 930), (465, 950), (490, 970)], 10, WHITE, s2)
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
IMPACTS += [(FA(0, 0.7), 0.5), (FA(1, 0.62), 0.5), (FA(2, 0.92), 0.4), (FA(4, 0.75), 0.9), (FA(7, 0.85), 0.3), (FA(8, 0.6), 0.3),
            (FA(12, 0.4), 0.8), (FA(15, 0.38), 1.0), (FA(16, 0.62), 0.5)]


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
        os.makedirs("stills37", exist_ok=True)
        for ts in sys.argv[2:]:
            render_png(float(ts), f"stills37/f_{float(ts):05.2f}.png")
    elif sys.argv[1] == "st":
        print(ST, DUR)
    else:
        render_range(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
