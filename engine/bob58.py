#!/usr/bin/env python3
"""Was wäre, wenn Bobs Lieblingsbuch ihn hineinzieht – und er das letzte Kapitel selbst schreiben muss? (>60 s)

Neu: Riesenbuch mit Leuchten + Buchstaben-Strudel, Lesezelt unter der Bettdecke mit Taschenlampen-Glühen,
Papierwelt (Linienpapier, schraffierte Tinten-Hügel, Spiral-Sonne, Seiten-Bäume, Buchstaben-Vögel),
Papier-Ritter mit Füller-Schwert, Papierschiff auf dem Tintenmeer mit Tinten-Fischen, riesiger Radiergummi
mit Krümeln (radiert die Welt weiß), Kevin obendrauf, verblassender Ritter mit gestrichelten Umrissen,
Buch-Wand mit blätternden Seiten + leerem letzten Kapitel, Bleistift aus der Tasche, Handschrift erscheint,
Tinten-Drache steigt aus der Seite und pustet, Kevin im Tintenfass, ENDE + Farbwelle, Twist: Tintenfleck mit Flügeln."""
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
from bob35 import puff, room, WOOD, WOOD2
from bob35 import sky as sky35
from bob41 import speed_lines
from bob44 import glow
from bob21 import bed, blanket, pencil
import bob55 as B55

try:
    from vo58_segments import SEGS
except Exception:
    SEGS = [(i * 4.0, i * 4.0 + 3.8) for i in range(18)]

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


KEV = rgb("5DBB63")
GP = 1500                       # Boden der Papierwelt
PAPER = rgb("FBF3DF"); PAPER2 = rgb("EADDBF"); BLANK = rgb("FFFDF6")
INK = rgb("1F3A93"); INK2 = rgb("3A5BD9"); INKL = rgb("9DB2F0")
RULE = rgb("8FB8E8"); MARGIN = rgb("E57373")
ERASER = rgb("FF9EB5"); ERASER2 = rgb("3F6AD8")
COVER = rgb("A3312F"); COVER2 = rgb("6E1F1E")
KN_PAPER = rgb("EFE8D6"); KN_COL = rgb("4A90E2"); HELM_P = rgb("DCD4C0"); HELM_C = rgb("C9D3E6")
LETTERS = "ABCDEFGHKLMNOPRSTUWÄÖÜ"


def kevin(**kw):
    d = dict(body=KEV, cap=True, euro=True); d.update(kw); return bob(**d)


def hand(p, side=1):
    a = p["arm_r"] if side > 0 else p["arm_l"]
    s = p["s"]; m = -1 if p["mirror"] else 1
    hx = side * 122 + math.sin(a) * 172; hy = -92 + math.cos(a) * 172
    return p["x"] + hx * s * p["sx"] * m, p["y"] + (-240 + p["sit"] * 110 + hy) * s * p["sy"]


# ------------------------------------------------------------------ Requisiten
def ink_text(c, txt, x, y, size, col=INK, a=1.0, align="l", italic=True):
    if size <= 1 or a <= 0.01 or not txt:
        return 0
    c.select_font_face(FONT, cairo.FONT_SLANT_ITALIC if italic else cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD)
    c.set_font_size(size)
    e = c.text_extents(txt)
    xx = x if align == "l" else x - e.x_advance / 2
    c.move_to(xx, y); c.text_path(txt); c.set_source_rgba(*col, a); c.fill()
    return e.x_advance


def text_w(c, txt, size, italic=True):
    c.select_font_face(FONT, cairo.FONT_SLANT_ITALIC if italic else cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD)
    c.set_font_size(size)
    return c.text_extents(txt).x_advance


def hatch(c, path_fn, step=28, col=INK, a=0.45, lw=4):
    c.save(); c.new_path(); path_fn(c); c.clip()
    c.set_source_rgba(*col, a); c.set_line_width(lw)
    for x in range(-2400, 2600, step):
        c.move_to(x, -900); c.line_to(x + 1600, 2700)
    c.stroke(); c.restore()


def magic_book(c, x, y, s, open_k=1.0, glow_a=0.0, t=0.0, flutter=0.0):
    """(x, y) = Mitte. Geschlossen: Vorderseite; offen: zwei Seiten."""
    if s <= 0.005:
        return
    if glow_a > 0.01:
        glow(c, x, y - 40 * s, 620 * s, (1, 0.92, 0.55), glow_a)
    c.save(); c.translate(x, y); c.scale(s, s)
    if open_k < 0.08:
        rrect(c, -160, -210, 320, 420, 18); fill_out(c, COVER, 9)
        rrect(c, -120, -150, 240, 110, 12); fill_out(c, GOLD, 6)
        star(c, 0, 70, 50, t, GOLD)
        line(c, [(-140, -210), (-140, 210)], 8, COVER2)
    else:
        hw = 300 * open_k
        rrect(c, -hw - 24, -205, 2 * hw + 48, 420, 22); fill_out(c, COVER, 9)
        for sg in (-1, 1):
            c.new_path(); c.move_to(0, -170)
            c.curve_to(sg * hw * 0.3, -200, sg * hw * 0.7, -205, sg * hw, -185)
            c.line_to(sg * hw, 185); c.curve_to(sg * hw * 0.7, 165, sg * hw * 0.3, 165, 0, 190); c.close_path()
            fill_out(c, PAPER, 7)
            for k in range(6):
                yy = -120 + k * 50
                x0 = sg * hw * 0.15; x1 = sg * hw * (0.85 - 0.25 * (k % 3 == 2))
                line(c, [(x0, yy), (x1, yy)], 7, INK, 0.7 * open_k)
        line(c, [(0, -170), (0, 190)], 7)
        if flutter > 0:
            for k in range(3):
                ph = (t * 2.5 + k / 3) % 1
                fw = hw * math.cos(math.pi * ph)
                c.new_path(); c.move_to(0, -170); c.curve_to(fw * 0.4, -200 - 40 * flutter, fw * 0.8, -195, fw, -180)
                c.line_to(fw, 180); c.curve_to(fw * 0.6, 170, fw * 0.3, 175, 0, 190); c.close_path()
                c.set_source_rgba(*PAPER, 0.9 * flutter); c.fill_preserve()
                c.set_source_rgba(*OUT, flutter); c.set_line_width(5); c.stroke()
    c.restore()


def paper_world(c, t, off=0.0, erased_x=None, dim=0.0, trees=True, rust=0.3, birds=True):
    c.rectangle(-900, -900, W + 1800, 4000); c.set_source_rgb(*lerp_c(PAPER, rgb("C9C0AA"), dim)); c.fill()
    c.set_line_width(3)
    for y in range(-900, 2600, 95):
        c.move_to(-900, y); c.line_to(W + 900, y)
    c.set_source_rgba(*RULE, 0.35); c.stroke()
    mx = 150 - off * 0.3
    line(c, [(mx, -900), (mx, 2600)], 4, MARGIN, 0.45)
    # Spiral-Sonne
    sx, sy = 850 - off * 0.15, 330
    glow(c, sx, sy, 200, (1, 0.85, 0.3), 0.35)
    c.new_path(); c.arc(sx, sy, 85, 0, 2 * math.pi); c.set_source_rgba(1, 0.85, 0.3, 0.45); c.fill_preserve()
    c.set_source_rgb(*INK); c.set_line_width(7); c.stroke()
    c.new_path()
    for k in range(60):
        a = k * 0.32 + t * 2; r = 4 + k * 1.1
        (c.move_to if k == 0 else c.line_to)(sx + math.cos(a) * r, sy + math.sin(a) * r)
    c.set_line_width(4); c.stroke()
    for k in range(12):
        a = k / 12 * 2 * math.pi + t * 0.4
        line(c, [(sx + math.cos(a) * 110, sy + math.sin(a) * 110), (sx + math.cos(a) * 150, sy + math.sin(a) * 150)], 6, INK)
    # Wolken
    for k in range(4):
        cx = (k * 520 - off * 0.25 + t * 25) % 2200 - 600; cy = 560 + (k % 2) * 120
        c.new_path()
        for dx, r in ((-80, 55), (0, 80), (85, 60)):
            c.arc(cx + dx, cy, r, math.pi, 2 * math.pi)
        c.close_path(); c.set_source_rgb(*WHITE); c.fill_preserve(); c.set_source_rgb(*INK); c.set_line_width(6); c.stroke()
    # Hügel
    for k in range(-2, 6):
        hx = k * 640 - (off * 0.5) % 640 + 200
        hh = 300 + 90 * (k % 2)

        def hp(c, hx=hx, hh=hh):
            c.move_to(hx - 420, GP); c.curve_to(hx - 260, GP - hh, hx + 260, GP - hh, hx + 420, GP); c.close_path()
        c.new_path(); hp(c); c.set_source_rgb(*PAPER2); c.fill()
        hatch(c, hp, 30, INK, 0.25, 3)
        c.new_path(); hp(c); c.set_source_rgb(*INK); c.set_line_width(7); c.stroke()
    if trees:
        for k in range(-1, 5):
            tx = k * 430 - (off * 0.8) % 430 + 120
            page_tree(c, tx, GP, 0.8 + 0.15 * (k % 2), t, rust, k)
    c.rectangle(-900, GP, W + 1800, 1200); c.set_source_rgb(*PAPER2); c.fill()
    hatch(c, lambda c: c.rectangle(-900, GP, W + 1800, 1200), 36, INK, 0.18, 3)
    line(c, [(-900, GP), (W + 900, GP)], 7, INK)
    for k in range(-12, 30):
        gx = k * 70 - off % 70
        line(c, [(gx, GP), (gx + 10, GP - 26)], 4, INK); line(c, [(gx + 18, GP), (gx + 24, GP - 18)], 4, INK)
    if birds:
        letter_birds(c, t, off)
    if erased_x is not None and erased_x < W + 900:
        erase_area(c, erased_x, t)


def erase_area(c, ex, t, seed=3):
    r = random.Random(seed)
    c.new_path(); c.move_to(ex, -900)
    for k in range(0, 40):
        c.line_to(ex + r.uniform(-25, 25), -900 + k * 90)
    c.line_to(W + 1800, 2700); c.line_to(W + 1800, -900); c.close_path()
    c.set_source_rgb(*BLANK); c.fill()
    crumbs(c, ex + 40, ex + 900, GP, seed)


def crumbs(c, x0, x1, base, seed=1, n=18):
    r = random.Random(seed)
    for k in range(n):
        x = r.uniform(x0, x1); y = base - r.uniform(0, 14)
        c.save(); c.translate(x, y); c.rotate(r.uniform(-0.6, 0.6))
        rrect(c, -22, -10, 44, 20, 10); fill_out(c, lerp_c(ERASER, GREY, r.random() * 0.5), 3)
        c.restore()


def page_tree(c, x, base, s, t, rust=0.3, k0=0):
    line(c, [(x, base), (x, base - 270 * s)], 16 * s, INK)
    line(c, [(x, base - 170 * s), (x - 60 * s, base - 240 * s)], 10 * s, INK)
    line(c, [(x, base - 200 * s), (x + 70 * s, base - 270 * s)], 10 * s, INK)
    pos = ((-95, -330), (95, -330), (0, -400), (-50, -270), (55, -270), (0, -320))
    for k, (dx, dy) in enumerate(pos):
        rot = 0.35 * math.sin(k * 1.7 + k0) + rust * 0.3 * math.sin(t * 14 + k * 1.3 + k0)
        c.save(); c.translate(x + dx * s, base + dy * s); c.rotate(rot)
        rrect(c, -62 * s, -82 * s, 124 * s, 164 * s, 6 * s); fill_out(c, WHITE, 5)
        for j in range(4):
            line(c, [(-42 * s, (-50 + j * 30) * s), ((36 - 22 * (j == 3)) * s, (-50 + j * 30) * s)], 4, INK, 0.6)
        c.restore()


def letter_bird(c, x, y, ch, size, t, k):
    fl = math.sin(t * 12 + k * 1.7)
    for sg in (-1, 1):
        c.new_path(); c.move_to(x + sg * size * 0.28, y - size * 0.3)
        c.curve_to(x + sg * size * 0.6, y - size * (0.5 + 0.5 * fl), x + sg * size * 0.85, y - size * (0.3 + 0.6 * fl),
                   x + sg * size * 1.05, y - size * (0.2 + 0.7 * fl))
        c.set_source_rgb(*INK); c.set_line_width(7); c.set_line_cap(cairo.LINE_CAP_ROUND); c.stroke()
    text_out(c, ch, x, y, size, INK2, sw=7)


def letter_birds(c, t, off=0.0, n=7, seed=4, ymin=420, ymax=820, a=1.0):
    r = random.Random(seed)
    for k in range(n):
        by = r.uniform(ymin, ymax); sp = r.uniform(110, 190)
        x = (r.uniform(0, 1700) + t * sp - off * 0.3) % 1900 - 400
        y = by + 30 * math.sin(t * 2 + k)
        letter_bird(c, x, y, LETTERS[r.randrange(len(LETTERS))], r.uniform(60, 90), t, k)


def fountain_pen(c, x, y, ang, L, col=INK, nib=GOLD):
    c.save(); c.translate(x, y); c.rotate(ang)
    rrect(c, -16, -L * 0.15, 32, L * 0.8, 12); fill_out(c, col, 5)
    c.new_path(); c.move_to(-16, L * 0.65); c.line_to(0, L); c.line_to(16, L * 0.65); c.close_path(); fill_out(c, nib, 5)
    line(c, [(0, L * 0.72), (0, L * 0.95)], 3)
    rrect(c, -20, -L * 0.15, 40, 30, 8); fill_out(c, GOLD, 4)
    c.restore()


def knight(c, x, y, s, t, fade=0.0, colk=0.0, **kw):
    body = lerp_c(KN_PAPER, KN_COL, colk)
    p = bob(x=x, y=y, s=s, body=body, t=t, **kw)
    al = 1 - 0.9 * fade
    if al > 0.02:
        c.push_group()
        draw_bob(c, p)
        hx, hy = head_pos(p)
        c.save(); c.translate(hx, hy); c.scale(s * p["sx"], s * p["sy"])
        c.save(); c.new_path(); c.arc(0, 0, 150, 0, 2 * math.pi); c.clip()
        c.rectangle(-200, -260, 400, 165); c.set_source_rgb(*lerp_c(HELM_P, HELM_C, colk)); c.fill()
        c.restore()
        c.new_path(); c.arc(0, 0, 150, math.pi * 1.22, math.pi * 1.78); c.set_source_rgb(*OUT); c.set_line_width(10); c.stroke()
        line(c, [(-122, -95), (122, -95)], 10)
        for rx in (-80, 0, 80):
            c.new_path(); c.arc(rx, -125, 9, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
        c.new_path(); c.move_to(-10, -150); c.curve_to(-60, -300 - 10 * math.sin(t * 6), -200, -260, -230, -150 + 10 * math.sin(t * 6))
        c.curve_to(-170, -200, -90, -190, 20, -140); c.close_path(); fill_out(c, lerp_c(KN_PAPER, RED, colk), 7)
        c.restore()
        hxr, hyr = hand(p, 1)
        a = p["arm_r"]
        fountain_pen(c, hxr, hyr, -a, 300 * s, lerp_c(rgb("B9B2A0"), INK, colk), GOLD)
        c.pop_group_to_source(); c.paint_with_alpha(al)
    if fade > 0.3:
        oa = prog(fade, 0.3, 0.75)
        c.save(); c.set_dash([16, 12]); c.set_source_rgba(*INK, oa); c.set_line_width(6)
        rrect(c, x - 95 * s, y + (-130 - 240) * s, 190 * s, 260 * s, 52 * s); c.stroke()
        hx, hy = head_pos(p)
        c.new_path(); c.arc(hx, hy, 150 * s, 0, 2 * math.pi); c.stroke()
        c.restore()
    return p


def paper_boat(c, x, y, s, rock=0.0, part="all"):
    c.save(); c.translate(x, y); c.rotate(rock); c.scale(s, s)
    if part in ("all", "sail"):
        c.new_path(); c.move_to(0, -40); c.line_to(0, -420); c.line_to(230, -70); c.close_path(); fill_out(c, WHITE, 7)
        line(c, [(0, -420), (90, -60)], 4, INK, 0.6)
    if part in ("all", "hull"):
        c.new_path(); c.move_to(-330, -50); c.line_to(330, -50); c.line_to(220, 80); c.line_to(-220, 80); c.close_path()
        fill_out(c, WHITE, 8)
        line(c, [(-330, -50), (0, 40), (330, -50)], 5, INK, 0.7)
        for k in range(3):
            line(c, [(-150 + k * 100, 0), (-100 + k * 100, 0)], 4, INK, 0.5)
    c.restore()


def ink_sea(c, t, y, off=0.0):
    g = cairo.LinearGradient(0, y, 0, y + 900)
    g.add_color_stop_rgb(0, *INK2); g.add_color_stop_rgb(1, *rgb("10205A"))
    c.new_path(); c.move_to(-900, y + 1500)
    for k in range(0, 3000, 30):
        xx = -900 + k
        c.line_to(xx, y + 18 * math.sin(t * 3 + (xx + off) * 0.012) + 10 * math.sin(t * 5 + xx * 0.03))
    c.line_to(W + 2100, y + 1500); c.close_path(); c.set_source(g); c.fill()
    for j in range(4):
        yy = y + 90 + j * 120
        for k in range(8):
            xx = ((k * 260 + j * 130 - off * (0.6 + 0.2 * j) - t * 40) % 2200) - 600
            c.new_path(); c.arc(xx, yy, 40, math.pi * 1.1, math.pi * 1.9)
            c.set_source_rgba(*INKL, 0.6); c.set_line_width(6); c.stroke()


def ink_fish(c, x, y, s, ang):
    c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s)
    c.new_path(); c.move_to(-60, 0); c.curve_to(-20, -40, 40, -35, 60, 0); c.curve_to(40, 35, -20, 40, -60, 0); c.close_path()
    fill_out(c, INK2, 6)
    c.new_path(); c.move_to(-55, 0); c.line_to(-95, -30); c.line_to(-95, 30); c.close_path(); fill_out(c, INK2, 6)
    c.new_path(); c.arc(30, -8, 8, 0, 2 * math.pi); c.set_source_rgb(*WHITE); c.fill()
    c.restore()


def eraser(c, x, y, s, rot=0.0):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    c.new_path(); rrect(c, -270, -150, 540, 300, 60); fill_out(c, ERASER, 10)
    c.save(); c.new_path(); rrect(c, -270, -150, 540, 300, 60); c.clip()
    c.rectangle(10, -170, 300, 340); c.set_source_rgb(*ERASER2); c.fill()
    for k in range(3):
        line(c, [(40 + k * 80, -150), (40 + k * 80, 150)], 8, WHITE, 0.5)
    c.restore()
    line(c, [(10, -150), (10, 150)], 8)
    c.new_path(); rrect(c, -270, -150, 540, 300, 60); c.set_source_rgb(*OUT); c.set_line_width(10); c.stroke()
    line(c, [(-230, -100), (-120, -100)], 10, WHITE, 0.6)
    c.restore()


def inkwell(c, x, base, s):
    c.save(); c.translate(x, base); c.scale(s, s)
    rrect(c, -150, -240, 300, 240, 50); fill_out(c, rgb("26306A"), 9)
    line(c, [(-100, -200), (-100, -60)], 16, rgb("7F8FD6"), 0.6)
    rrect(c, -80, -300, 160, 75, 14); fill_out(c, rgb("26306A"), 8)
    rrect(c, -100, -320, 200, 36, 14); fill_out(c, rgb("3A4590"), 7)
    rrect(c, -90, -170, 180, 90, 12); fill_out(c, PAPER, 6)
    text_out(c, "TINTE", 0, -110, 44, INK, sw=4)
    c.save(); c.translate(0, -318); c.scale(80, 14); c.new_path(); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore()
    c.set_source_rgb(*rgb("0B1240")); c.fill()
    c.restore()


def splash(c, t, t0, x, y, n=16, seed=6, dur=0.9, spread=360, col=INK2):
    d = t - t0
    if d < 0 or d > dur:
        return
    r = random.Random(seed); q = d / dur
    for k in range(n):
        a = -math.pi * r.uniform(0.05, 0.95); v = r.uniform(0.4, 1) * spread
        px = x + math.cos(a) * v * q * 1.4; py = y + math.sin(a) * v * q * 1.6 + 900 * q * q
        rr = r.uniform(12, 30) * (1 - q * 0.4)
        c.new_path(); c.arc(px, py, rr, 0, 2 * math.pi); c.set_source_rgba(*col, 1 - q * 0.6); c.fill()


INKDRAG = dict(DRAG=rgb("2E4FC9"), DRAG2=rgb("1F3A93"), BELLY=rgb("9DB8FF"), HORN=rgb("E2EAFF"), WINGC=rgb("6A88FF"))


def ink_dragon(c, x, y, s, t, **kw):
    old = {k: getattr(B55, k) for k in INKDRAG}
    for k, v in INKDRAG.items():
        setattr(B55, k, v)
    try:
        B55.dragon(c, x, y, s, t, **kw)
    finally:
        for k, v in old.items():
            setattr(B55, k, v)


def ink_blob(c, x, y, s, t, wings=0.0, eyes=0.0, flap=0.0):
    c.save(); c.translate(x, y); c.scale(s, s)
    if wings > 0.01:
        for sg in (-1, 1):
            c.save(); c.scale(sg, 1); c.rotate(-0.3 - 0.5 * flap * math.sin(t * 22))
            c.new_path(); c.move_to(30, -10); c.curve_to(80 * wings, -110 * wings, 170 * wings, -90 * wings, 190 * wings, -20 * wings)
            c.curve_to(150 * wings, -30 * wings, 130 * wings, 0, 100 * wings, -10 * wings); c.curve_to(80 * wings, 10, 50, 10, 30, 10)
            c.close_path(); fill_out(c, INK2, 6)
            c.restore()
    c.new_path()
    r = random.Random(9)
    for k in range(13):
        a = k / 12 * 2 * math.pi; rr = 70 + r.uniform(-14, 18) + 4 * math.sin(t * 5 + k)
        (c.move_to if k == 0 else c.line_to)(math.cos(a) * rr * 1.25, math.sin(a) * rr * 0.8)
    c.close_path(); fill_out(c, INK, 6)
    for dx, dy, rr in ((-110, 40, 14), (100, 55, 10), (60, -70, 9)):
        c.new_path(); c.arc(dx, dy, rr, 0, 2 * math.pi); c.set_source_rgb(*INK); c.fill()
    if eyes > 0.01:
        for sg in (-1, 1):
            c.new_path(); c.save(); c.translate(sg * 30, -10); c.scale(1, eyes); c.arc(0, 0, 18, 0, 2 * math.pi); c.restore()
            c.set_source_rgb(*WHITE); c.fill()
            c.new_path(); c.arc(sg * 30 + 4, -8, 8 * eyes, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
    c.restore()


def book_wall(c, t, flip=None, header=True, dim=0.0, blank_bg=True):
    if blank_bg:
        c.rectangle(-900, -900, W + 1800, 4000); c.set_source_rgb(*lerp_c(BLANK, rgb("BDB6A6"), dim)); c.fill()
        c.set_line_width(3)
        for y in range(-900, 2600, 95):
            c.move_to(-900, y); c.line_to(W + 900, y)
        c.set_source_rgba(*RULE, 0.25); c.stroke()
        c.rectangle(-900, GP, W + 1800, 1200); c.set_source_rgb(*PAPER2); c.fill()
        line(c, [(-900, GP), (W + 900, GP)], 7, INK)
        crumbs(c, -200, 1300, GP, 11, 26)
    rrect(c, 20, 600, 1040, 860, 30); fill_out(c, COVER, 10)
    for px in (60, 550):
        rrect(c, px, 630, 470, 800, 14); fill_out(c, PAPER, 7)
    line(c, [(540, 630), (540, 1430)], 9, COVER2)
    r = random.Random(2)
    for k in range(13):
        yy = 700 + k * 55
        line(c, [(100, yy), (100 + r.uniform(230, 390), yy)], 7, INK, 0.65)
    if header:
        ink_text(c, "Kapitel 12", 785, 710, 56, INK, align="c")
        line(c, [(640, 735), (930, 735)], 5, INK, 0.7)
    if flip is not None and 0 < flip < 1:
        fw = 470 * math.cos(math.pi * flip)
        c.new_path(); c.move_to(540, 630); c.line_to(540 + fw, 630 - 30 * math.sin(math.pi * flip)); c.line_to(540 + fw, 1430 - 20 * math.sin(math.pi * flip))
        c.line_to(540, 1430); c.close_path(); c.set_source_rgb(*lerp_c(PAPER, PAPER2, 0.5 * abs(math.sin(math.pi * flip)))); c.fill_preserve()
        c.set_source_rgb(*OUT); c.set_line_width(6); c.stroke()


WRITE_LINES = ["Und dann kam", "ein Drache und", "half dem", "Helden!"]
WX, WY0, WLH, WSZ = 585, 820, 76, 54


def handwriting(c, q, lines=WRITE_LINES, x=WX, y0=WY0, lh=WLH, size=WSZ):
    """zeigt Anteil q der Buchstaben; gibt Stiftposition zurück."""
    total = sum(len(l) for l in lines)
    n = int(round(q * total))
    tip = (x, y0)
    for i, l in enumerate(lines):
        if n <= 0:
            break
        part = l[:n]
        wd = ink_text(c, part, x, y0 + i * lh, size, INK)
        tip = (x + wd, y0 + i * lh - 10)
        n -= len(l)
    return tip


# ------------------------------------------------------------------ Bild-Helfer
CAPTIONS_RAW = [
    "Was wäre, wenn dein *Lieblingsbuch* dich *verschluckt?*",
    "Bob liest *heimlich* – *SCHWUPP* – er wird *hineingezogen!*",
    "Eine Welt aus *Papier* – mit *Tinte* gezeichnet!",
    "*Seiten-Bäume* rascheln, *Buchstaben* fliegen wie *Vögel!*",
    "Ein *Papier-Ritter:* „Endlich, der *Held* ist da!“",
    "Mit dem *Papierschiff* übers *Tintenmeer!*",
    "Doch dann: ein *RIESEN-RADIERGUMMI!*",
    "Obendrauf: *KEVIN!* Er will das Buch *löschen!*",
    "Der Ritter wird *blasser* und *blasser* …",
    "Die *letzte* *Seite* ist *LEER!*",
    "In der Tasche: sein *Bleistift!*",
    "Bob *schreibt* das letzte Kapitel …",
    "*WUSCH!* Ein *Tinten-Drache* pustet!",
    "Kevin landet im *Tintenfass* – *PLATSCH!*",
    "*ENDE* – der Ritter bekommt seine *Farben* zurück!",
    "Puh … Bob ist wieder im *Bett.*",
    "Doch der *Tintenfleck* hat *Flügel!*",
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


def night_room(c, t, night=0.9):
    room(c, t, rgb("BFD7FF"), rgb("A97A55"), night=night, win=(780, 380, 300, 340),
         outside=lambda c: (sky35(c, lerp_c(rgb("FFB37A"), rgb("1A1F45"), night), lerp_c(rgb("FFE8C2"), rgb("3A3F7B"), night)),
                            [star(c, 200 + k * 170, 520 + (k % 2) * 90, 16, t, YEL, night) for k in range(5)],
                            c.new_path(), c.arc(800, 560, 70, 0, 2 * math.pi), c.set_source_rgba(1, 1, 0.85, night), c.fill()))
    rrect(c, 760, FLOOR - 260, 240, 260, 14); fill_out(c, WOOD2, 8)
    for k, col in enumerate((rgb("4A90E2"), rgb("3DDC84"), rgb("FF7AA8"))):
        rrect(c, 790 + k * 60, FLOOR - 400, 50, 140, 6); fill_out(c, col, 5)


# ------------------------------------------------------------------ Szenen
def S0(t, u, d):
    """Hook: nachts, das Buch leuchtet und saugt Bob im Strudel hinein."""
    w, ui = [], []
    pull = F(0, 0.25); gulp = F(0, 0.72)

    def bg(c):
        c.rectangle(-900, -900, W + 1800, 4000); c.set_source_rgb(*rgb("141838")); c.fill()
        for k in range(30):
            r = random.Random(k)
            star(c, r.uniform(-200, 1300), r.uniform(-100, 2200), r.uniform(6, 14), t + k, YEL, 0.4 + 0.4 * math.sin(t * 3 + k))
        # Strudel
        for k in range(40):
            a = k * 0.45 - t * 4; rr = (k * 28 + t * 200) % 1100
            line(c, [(540 + math.cos(a) * rr, 1300 + math.sin(a) * rr * 0.6),
                     (540 + math.cos(a + 0.25) * (rr - 60), 1300 + math.sin(a + 0.25) * (rr - 60) * 0.6)], 8, rgb("FFE9A8"), 0.35)
    w.append(bg)
    w.append(lambda c: magic_book(c, 540, 1320, 1.3, 1.0, 0.7 + 0.3 * math.sin(t * 8), t, flutter=1.0))
    # Buchstaben fliegen hinein
    for k in range(12):
        ph = (t * 0.7 + k / 12) % 1
        a = k * 2.1 + ph * 5
        rr = 900 * (1 - ph)
        lx = 540 + math.cos(a) * rr; ly = 1250 + math.sin(a) * rr * 0.7
        ui.append(lambda c, lx=lx, ly=ly, k=k, ph=ph: text_out(c, LETTERS[k % len(LETTERS)], lx, ly, 90 * (1 - ph * 0.7), INK2, sw=8))
    q = prog(u, pull, gulp)
    sc = 0.5 * (1 - eio(q)) + 0.001
    bx = 540 + 220 * math.sin(q * 9) * (1 - q); by = lerp(950, 1260, ei(q))
    p = bob(x=bx, y=by, s=max(0.01, sc), center=True, rot=q * 12 + 0.3 * math.sin(t * 6), mouth="o", es=1.5, brow_up=35, t=t,
            arm_l=-2.6 + 0.4 * math.sin(t * 20), arm_r=2.6 - 0.4 * math.sin(t * 20), leg_l=0.6 * math.sin(t * 18), leg_r=-0.6 * math.sin(t * 18))
    if u < gulp:
        w.append(lambda c: draw_bob(c, p))
        SCR.append(lambda c: WT(c, "HILFEEE!", 540, 760, 130 * pop_in(u, 0.1, 0.15), WHITE, t, sw=16))
    else:
        SCR.append(lambda c: WT(c, "SCHLUCK!", 540, 760, 170 * pop_in(u, gulp, 0.12), YEL, t, sw=20))
        ui.append(lambda c: sparkle(c, 540, 1240, 80 * eback(prog(u, gulp, gulp + 0.3)), 1 - prog(u, gulp + 0.3, gulp + 0.8)))
        IMPACTS.append((FA(0, 0.72), 0.6))
    label(u, t, F(0, 0.35), "WAS WÄRE, WENN…", "DEIN BUCH DICH VERSCHLUCKT?!", YEL, b_size=86)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[0] + gulp, 0.15, (1, 0.95, 0.7))],
                cam=dict(z=lerp(0.78, 0.9, eio(prog(u, 0, d))), fx=540, fy=lerp(1150, 1200, prog(u, 0, d)),
                         rot=0.02 * math.sin(t * 25) * (gulp < u < gulp + 0.5)))


def S1(t, u, d):
    """Lesezelt unter der Bettdecke, Seite leuchtet, SCHWUPP – Bob verschwindet im Buch."""
    w, ui = [], []
    lit = F(1, 0.4); sw_ = F(1, 0.64)
    w.append(lambda c: night_room(c, t, 0.9))
    w.append(lambda c: bed(c, 320, 560))
    bkx, bky = 300, FLOOR - 420
    q = prog(u, sw_, sw_ + 0.45)
    if u < sw_ + 0.45:
        p = bob(x=lerp(240, bkx, eio(q)), y=lerp(FLOOR - 300, bky + 40, ei(q)), s=0.42 * (1 - ei(q)) + 0.001, sit=1.0,
                mouth="smile" if u < lit else "o", es=1.0 + 0.5 * (u > lit), brow_up=30 * (u > lit), t=t, look=(0.3, 0.6) if u < lit else (0, -0.3),
                arm_l=0.9, arm_r=-0.9, rot=q * 6)
        w.append(lambda c: draw_bob(c, p))
    gl = 0.35 + 0.65 * prog(u, lit, sw_)
    bs = 0.24 if u < sw_ else lerp(0.24, 0.2, prog(u, sw_, sw_ + 0.4))
    by_ = bky if u < sw_ + 0.4 else lerp(bky, FLOOR - 360, eo(prog(u, sw_ + 0.4, sw_ + 0.8)))
    w.append(lambda c: magic_book(c, bkx + 10, by_, bs, 1.0, gl, t, flutter=prog(u, lit, sw_) * (u < sw_ + 0.6)))
    # Bettdecken-Zelt
    peak = FLOOR - 720 if u < sw_ + 0.3 else lerp(FLOOR - 720, FLOOR - 420, eo(prog(u, sw_ + 0.3, sw_ + 0.8)))

    def tent(c):
        c.new_path(); c.move_to(60, FLOOR - 300); c.curve_to(80, peak + 60, 200, peak, 300, peak)
        c.curve_to(420, peak, 560, peak + 120, 600, FLOOR - 300); c.close_path()
        c.set_source_rgba(*rgb("5BB6A0"), 0.38); c.fill_preserve(); c.set_source_rgb(*OUT); c.set_line_width(8); c.stroke()
        for k in range(3):
            line(c, [(170 + k * 120, peak + 40), (150 + k * 130, FLOOR - 300)], 5, rgb("3E8C7A"), 0.7)
    w.append(tent)
    w.append(lambda c: blanket(c, 320, 560))
    if u > sw_:
        SCR.append(lambda c: WT(c, "SCHWUPP!", 540, 760, 170 * pop_in(u, sw_, 0.12), YEL, t, sw=20))
        ui.append(lambda c: puff(c, t, ST[1] + sw_ + 0.3, bkx, bky, 10, rgb("FFE9A8"), 0.7, 200))
        IMPACTS.append((FA(1, 0.64), 0.5))
    elif u > lit:
        SCR.append(lambda c: WT(c, "ES LEUCHTET?!", 540, 760, 110 * pop_in(u, lit, 0.15), rgb("FFE9A8"), t, sw=16))
    else:
        SCR.append(lambda c: WT(c, "PSST …", 540, 760, 100 * pop_in(u, 0.2, 0.15), WHITE, t, sw=14))
    label(u, t, sw_, "BOB LIEST HEIMLICH…", "WEG IST ER!", YEL)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.02, 0.02, 0.1), 0.45), lambda c: flash(c, t, ST[1] + sw_, 0.2, (1, 0.95, 0.7))],
                cam=dict(z=lerp(0.95, 1.15, eio(prog(u, 0, sw_))), fx=lerp(420, 330, eio(prog(u, 0, sw_))), fy=lerp(1150, 1080, eio(prog(u, 0, sw_)))))


def S2(t, u, d):
    """Papierwelt erscheint im Tintenkreis, Bob plumpst herein und staunt."""
    w, ui = [], []
    land = F(2, 0.22); wow = F(2, 0.5)
    rq = eio(prog(u, 0.0, 1.4))

    def world(c):
        c.rectangle(-900, -900, W + 1800, 4000); c.set_source_rgb(*rgb("141838")); c.fill()
        c.save(); c.new_path(); c.arc(540, 1250, 1900 * rq + 1, 0, 2 * math.pi); c.clip()
        paper_world(c, t, rust=0.2)
        c.restore()
        if rq < 1:
            c.new_path(); c.arc(540, 1250, 1900 * rq + 1, 0, 2 * math.pi); c.set_source_rgb(*INK); c.set_line_width(24); c.stroke()
    w.append(world)
    fq = prog(u, 0.0, land)
    if u < land:
        p = bob(x=540, y=lerp(300, GP, ei(fq)), s=0.5, mouth="o", es=1.4, brow_up=30, t=t, arm_l=-2.8, arm_r=2.8,
                leg_l=0.5, leg_r=-0.5, rot=0.4 * math.sin(t * 9))
    else:
        am = u > wow
        p = bob(x=540, y=GP, s=0.5, mouth="o" if am else "line", es=1.0 + 0.6 * am, brow_up=40 * am, t=t,
                look=(math.sin(t * 2.5), -0.5), arm_l=-2.5 if am else -0.3, arm_r=2.5 if am else 0.3,
                sy=1 - 0.25 * math.exp(-(u - land) * 9))
    w.append(lambda c: draw_bob(c, p))
    if u > land:
        ui.append(lambda c: puff(c, t, ST[2] + land, 540, GP - 20, 10, PAPER2, 0.7, 180))
        IMPACTS.append((FA(2, 0.22), 0.6))
        SCR.append(lambda c: WT(c, "PLUMPS!", 540, 760, 120 * pop_in(u, land, 0.12), WHITE, t, sw=16))
    if u > wow:
        SCR.append(lambda c: WT(c, "WOOOW!", 540, 920, 140 * pop_in(u, wow, 0.15), INK2, t, sw=16))
        ui.append(lambda c: sparkle(c, 700, GP - 420, 40, 0.8))
    label(u, t, wow, "BOB LANDET…", "IN EINER PAPIERWELT!", INK2)
    return dict(world=w, ui=ui, cam=dict(z=0.85, fx=540, fy=lerp(1050, 1150, eio(prog(u, 0, land)))))


def S3(t, u, d):
    """Seiten-Bäume rascheln, Buchstaben-Vögel, Bob fängt ein B."""
    w, ui = [], []
    catch = F(3, 0.62)
    off = 260 * eio(prog(u, 0, d))
    w.append(lambda c: paper_world(c, t, off=off, rust=1.0))
    bx = 520 + off * 0.0
    lk = (0.5 * math.sin(t * 2), -1)
    caught = u > catch
    p = bob(x=bx, y=GP, s=0.5, mouth="grin" if caught else "o", es=1.2, happy=caught and u > catch + 0.6, t=t, look=lk,
            arm_l=-0.3, arm_r=2.9 if u > catch - 0.6 else 0.6)
    if catch - 0.6 < u < catch:
        p["y"] -= 120 * math.sin(math.pi * prog(u, catch - 0.6, catch))
    w.append(lambda c: draw_bob(c, p))
    # ein B fliegt auf Bobs Hand zu
    hx, hy = hand(p, 1)
    if u < catch:
        q = prog(u, catch - 1.6, catch)
        lx = lerp(1300, hx, eio(q)); ly = lerp(500, hy - 30, eio(q))
        ui.append(lambda c: letter_bird(c, lx, ly, "B", 90, t, 3))
    else:
        ui.append(lambda c: letter_bird(c, hx, hy - 30, "B", 90, t * 0.3, 3))
        SCR.append(lambda c: WT(c, "B wie BOB!", 540, 900, 110 * pop_in(u, catch, 0.15), INK2, t, sw=14))
        ui.append(lambda c: sparkle(c, hx + 40, hy - 80, 30, 1 - prog(u, catch, catch + 0.8)))
    SCR.append(lambda c: WT(c, "RASCHEL!", 300, 760, 100 * pop_in(u, 0.2, 0.15), WHITE, t, sw=14))
    label(u, t, catch, "DIE BÄUME RASCHELN…", "BUCHSTABEN-VÖGEL!", INK2)
    return dict(world=w, ui=ui, cam=dict(z=0.85, fx=540, fy=1150))


def S4(t, u, d):
    """Papier-Ritter marschiert herbei, hebt das Füller-Schwert: Endlich, der Held ist da!"""
    w, ui = [], []
    arr = F(4, 0.35); call = F(4, 0.58)
    w.append(lambda c: paper_world(c, t, off=260, rust=0.4))
    kq = prog(u, 0.0, arr)
    kx = lerp(1250, 740, eo(kq))
    kw = dict(mouth="grin" if u > call else "smile", es=1.0, look=(-1, 0), arm_l=-0.3,
              arm_r=2.6 if u > call else 0.5, mirror=False)
    if u < arr:
        tmp = walk(bob(x=kx, y=GP, s=0.5), t, 12, 0.4)
        kw.update(leg_l=tmp["leg_l"], leg_r=tmp["leg_r"], arm_l=tmp["arm_l"])
    w.append(lambda c: knight(c, kx, GP - (abs(math.sin(t * 12)) * 16 if u < arr else 0), 0.5, t, **kw))
    me = u > call + 0.7
    p = bob(x=300, y=GP, s=0.5, mouth="o" if me else "smile", es=1.0 + 0.4 * me, brow_up=25 * me, t=t, look=(1, 0),
            arm_l=-0.3, arm_r=0.9 if me else 0.2)
    w.append(lambda c: draw_bob(c, p))
    if u > call:
        SCR.append(lambda c: say(c, 700, 880, ["Endlich!", "Der HELD ist da!"], pop_in(u, call), tail=(0.2, 1), size=60, col=WHITE))
        ui.append(lambda c: sparkle(c, 960, GP - 560, 40, 0.9))
    if me:
        SCR.append(lambda c: WT(c, "ICH?!", 300, 820, 120 * pop_in(u, call + 0.7, 0.15), YEL, t, sw=16))
    label(u, t, call, "EIN PAPIER-RITTER…", "MIT FÜLLER-SCHWERT!", INK2)
    return dict(world=w, ui=ui, cam=dict(z=0.85, fx=540, fy=1150))


def S5(t, u, d):
    """Papierschiff auf dem Tintenmeer, Tinten-Fische springen."""
    w, ui = [], []
    off = u * 260
    rock = 0.08 * math.sin(t * 2.2)
    by = GP - 40 + 14 * math.sin(t * 2.2 + 1)

    def scene(c):
        paper_world(c, t, off=off, trees=False, birds=True)
        ink_sea(c, t, GP - 120, off)
        for k in range(2):
            ph = (u * 0.55 + k * 0.5) % 1
            fx = 200 + k * 650 - ph * 200; fy = GP + 40 - 420 * math.sin(math.pi * ph)
            if ph < 0.95:
                ink_fish(c, fx, fy, 0.9, -1.2 + 2.4 * ph)
        paper_boat(c, 540, by, 1.0, rock, "sail")
        knight(c, 400 + rock * 300, by + 10, 0.42, t, mouth="grin", es=1.0, look=(1, -0.2), arm_l=-0.3, arm_r=2.5)
        bp = bob(x=650 + rock * 300, y=by + 10, s=0.42, mouth="grin", happy=u > 1.0, t=t, look=(0.6, -0.3), arm_l=-0.3, arm_r=2.7)
        draw_bob(c, bp)
        paper_boat(c, 540, by, 1.0, rock, "hull")
        c.new_path(); ink_sea_front(c, t, by + 60, off)
    w.append(scene)
    SCR.append(lambda c: WT(c, "AHOI!", 540, 760, 140 * pop_in(u, 0.3, 0.15), WHITE, t, sw=16))
    if u > 2.0:
        SCR.append(lambda c: WT(c, "PLITSCH!", 260, 1000, 90 * pop_in(u, 2.0, 0.15), INKL, t, sw=12))
    label(u, t, 1.0, "ZUSAMMEN…", "ÜBER DAS TINTENMEER!", INK2)
    return dict(world=w, ui=ui, cam=dict(z=0.85, fx=540, fy=1150, rot=0.012 * math.sin(t * 2.2)))


def ink_sea_front(c, t, y, off):
    c.new_path(); c.move_to(-900, y + 400)
    for k in range(0, 3000, 30):
        xx = -900 + k
        c.line_to(xx, y + 14 * math.sin(t * 3.4 + (xx + off) * 0.015))
    c.line_to(W + 2100, y + 400); c.close_path(); c.set_source_rgba(*INK2, 0.85); c.fill()


def S6(t, u, d):
    """Riesiger Radiergummi rollt heran und radiert die Welt weiß."""
    w, ui = [], []
    see = F(6, 0.2); er_t = F(6, 0.55)
    ex = lerp(1600, 700, eio(prog(u, 0.0, er_t))) if u < er_t else lerp(700, 560, prog(u, er_t, d))
    erot = 0.18 * math.sin(t * 7)
    ey = GP - 150 - 40 * abs(math.sin(t * 7))
    w.append(lambda c: paper_world(c, t, off=0, erased_x=ex - 150, rust=0.6))
    w.append(lambda c: eraser(c, ex, ey, 1.0, erot))
    for k in range(6):
        ph = (t * 1.8 + k / 6) % 1
        ui.append(lambda c, k=k, ph=ph: (c.save(), c.translate(ex - 120 + 260 * ph, GP - 40 - 120 * math.sin(math.pi * ph) + k * 4), c.rotate(ph * 6),
                                          rrect(c, -18, -8, 36, 16, 8), fill_out(c, ERASER, 3), c.restore()))
    sh = u > see
    p = bob(x=260, y=GP, s=0.5, mouth="o" if sh else "smile", es=1.0 + 0.6 * sh, brow_up=40 * sh, t=t, look=(1, -0.2),
            arm_l=-2.5 if sh else -0.3, arm_r=2.5 if sh else 0.3, sx=1 + 0.04 * math.sin(t * 40) * sh)
    w.append(lambda c: knight(c, 110, GP, 0.46, t, mouth="o" if sh else "smile", es=1.0 + 0.4 * sh, look=(1, 0), arm_l=-0.3, arm_r=2.5 if sh else 0.5))
    w.append(lambda c: draw_bob(c, p))
    if u > er_t:
        SCR.append(lambda c: WT(c, "RADIER!", 540, 760, 160 * pop_in(u, er_t, 0.12), ERASER, t, sw=20))
        IMPACTS.append((FA(6, 0.55), 0.7))
    elif sh:
        SCR.append(lambda c: WT(c, "OH NEIN!", 540, 760, 120 * pop_in(u, see, 0.15), WHITE, t, sw=16))
    for k in range(4):
        IMPACTS.append((ST[6] + 0.4 + k * 0.6, 0.2))
    label(u, t, er_t, "DOCH DANN…", "ALLES WIRD WEGRADIERT!", ERASER)
    return dict(world=w, ui=ui, cam=dict(z=0.82, fx=lerp(800, 540, prog(u, 0, er_t)), fy=1150))


def S7(t, u, d):
    """Kamera fährt hoch: Kevin sitzt obendrauf und lacht."""
    w, ui = [], []
    rev = F(7, 0.12); lau = F(7, 0.4); say_t = F(7, 0.66)
    ex, ey = 640, GP - 150
    w.append(lambda c: paper_world(c, t, off=0, erased_x=420, rust=0.2))
    w.append(lambda c: eraser(c, ex, ey, 1.0, 0.0))
    shake = 6 * math.sin(t * 40) * (lau < u < say_t)
    kp = kevin(x=ex + 20 + shake, y=ey - 150 + 4, s=0.42, sit=1.0, mouth="grin" if u > rev else "smile", es=0.8, brow=-0.7, t=t,
               look=(-1, 0.2), arm_l=-2.6 if lau < u < say_t else -0.6, arm_r=2.6 if lau < u < say_t else 0.6,
               sy=1 + 0.05 * math.sin(t * 30) * (lau < u < say_t))
    w.append(lambda c: draw_bob(c, kp))
    p = bob(x=230, y=GP, s=0.45, mouth="o", es=1.5, brow_up=35, t=t, look=(1, -0.6), arm_l=-0.6, arm_r=0.6)
    w.append(lambda c: knight(c, 90, GP, 0.42, t, mouth="o", es=1.3, look=(1, -0.5), arm_l=-0.3, arm_r=0.5))
    w.append(lambda c: draw_bob(c, p))
    if u > rev:
        SCR.append(lambda c: WT(c, "KEVIN?!", 540, 760, 170 * pop_in(u, rev, 0.12), KEV, t, sw=20))
        IMPACTS.append((FA(7, 0.12), 0.5))
    if lau < u < say_t:
        for k in range(3):
            SCR.append(lambda c, k=k: WT(c, "HA", 820 + 70 * k, 980 - 70 * k, 80 * pop_in(u, lau + k * 0.25, 0.1), KEV, t + k, sw=12))
    if u > say_t:
        SCR.append(lambda c: say(c, 330, 860, ["Ich lösche", "das GANZE Buch!"], pop_in(u, say_t), tail=(1, 0.4), size=58, col=rgb("E8FFE0")))
    label(u, t, rev, "UND OBENDRAUF…", "SITZT KEVIN!", KEV)
    return dict(world=w, ui=ui, cam=dict(z=lerp(1.1, 0.85, eio(prog(u, 0, rev + 0.6))), fx=lerp(640, 520, eio(prog(u, 0, rev + 0.6))),
                                       fy=lerp(1350, 1150, eio(prog(u, 0, rev + 0.6)))))


def S8(t, u, d):
    """Der Ritter verblasst bis zu gestrichelten Umrissen; Bob weint."""
    w, ui = [], []
    fade_end = F(8, 0.6)

    def bg(c):
        c.rectangle(-900, -900, W + 1800, 4000); c.set_source_rgb(*BLANK); c.fill()
        c.set_line_width(3)
        for y in range(-900, 2600, 95):
            c.move_to(-900, y); c.line_to(W + 900, y)
        c.set_source_rgba(*RULE, 0.25); c.stroke()
        line(c, [(-900, GP), (W + 900, GP)], 5, GREY, 0.6)
        crumbs(c, -300, 1300, GP, 5, 24)
    w.append(bg)
    fq = eio(prog(u, 0.2, fade_end))
    w.append(lambda c: knight(c, 640, GP, 0.52, t, fade=fq, mouth="frown" if fq < 0.5 else "line", es=1.0, brow=0.6, look=(-1, 0.2),
                              arm_l=-0.4, arm_r=0.3))
    p = bob(x=330, y=GP, s=0.5, mouth="frown" if u < fade_end else "cry", tears=1.0 * (u > 0.8), tt=t, es=1.2, brow=0.9, t=t, look=(1, 0),
            arm_l=-0.3, arm_r=1.5 + 0.2 * math.sin(t * 3))
    w.append(lambda c: draw_bob(c, p))
    if u > fade_end:
        SCR.append(lambda c: WT(c, "NUR NOCH UMRISSE …", 540, 760, 100 * pop_in(u, fade_end, 0.2), GREY, t, sw=14))
    else:
        SCR.append(lambda c: WT(c, "NEIN …", 540, 760, 110 * pop_in(u, 0.3, 0.2), TEAR, t, sw=14))
    label(u, t, 99, "DER RITTER VERBLASST…", "", GREY)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.1, 0.1, 0.25), 0.4)],
                cam=dict(z=lerp(0.85, 1.0, eio(prog(u, 0, d))), fx=490, fy=lerp(1150, 1220, prog(u, 0, d))))


def S9(t, u, d):
    """Bob rennt zur Buch-Wand, Seiten blättern, die letzte Seite ist leer."""
    w, ui = [], []
    stop = F(9, 0.36); empty = F(9, 0.58)
    fl = None
    for k in range(4):
        a = 0.15 + k * (stop - 0.15) / 4
        if a <= u < a + (stop - 0.15) / 4:
            fl = prog(u, a, a + (stop - 0.15) / 4)
    w.append(lambda c: book_wall(c, t, flip=fl, header=u > stop))
    if u < stop:
        bx = lerp(-100, 860, prog(u, 0, stop))
        p = walk(bob(x=bx, y=GP, s=0.5, mouth="o", es=1.2, brow=0.4, t=t, look=(1, -0.5)), t, 22, 0.6)
    else:
        sh = u > empty
        p = bob(x=860, y=GP, s=0.5, mouth="o", es=1.0 + 0.6 * sh, brow_up=40 * sh, t=t, look=(-0.6, -1),
                arm_l=-2.5 if sh else -0.4, arm_r=2.5 if sh else 0.4, sx=1 + 0.04 * math.sin(t * 40) * sh)
    w.append(lambda c: draw_bob(c, p))
    if u < stop:
        ui.append(lambda c: speed_lines(c, t, 0.5, 540, 1100))
        SCR.append(lambda c: WT(c, "SCHNELL!", 540, 760, 120 * pop_in(u, 0.1, 0.15), WHITE, t, sw=16))
    if u > stop:
        SCR.append(lambda c: WT(c, "LEER?!", 785, 1000, 150 * pop_in(u, stop + 0.2, 0.15), RED, t, sw=18))
        IMPACTS.append((FA(9, 0.58), 0.5))
    label(u, t, empty, "BOB RENNT ZUR LETZTEN SEITE…", "DAS LETZTE KAPITEL FEHLT!", RED, a_size=84, b_size=86)
    return dict(world=w, ui=ui, cam=dict(z=0.8, fx=540, fy=1150))


def S10(t, u, d):
    """Bob klopft seine Taschen ab und zieht den Bleistift heraus."""
    w, ui = [], []
    pull = F(10, 0.52)
    w.append(lambda c: book_wall(c, t))
    pat = u < pull
    if pat:
        sw_ = math.sin(t * 12)
        p = bob(x=860, y=GP, s=0.5, mouth="line", es=1.0, brow=0.3, t=t, look=(0, 0.8), arm_l=0.5 + 0.3 * sw_, arm_r=-0.5 + 0.3 * sw_)
    else:
        p = bob(x=860, y=GP, s=0.5, mouth="grin", happy=u > pull + 0.8, es=1.3, t=t, look=(0.4, -1), arm_l=-0.3, arm_r=2.9)
    w.append(lambda c: draw_bob(c, p))
    if not pat:
        hx, hy = hand(p, 1)
        q = eback(prog(u, pull, pull + 0.4))
        w.append(lambda c: (glow(c, hx, hy - 120, 260, (1, 0.9, 0.4), 0.6 * q),
                            pencil(c, hx - 4, hy + 40 - 60 * q, 300 * q + 1, math.pi, 34)))
        ui.append(lambda c: sparkle(c, hx + 40, hy - 260 * q, 50 * q, 0.9))
        SCR.append(lambda c: WT(c, "MEIN BLEISTIFT!", 540, 760, 120 * pop_in(u, pull, 0.15), GOLD, t, sw=16))
        IMPACTS.append((FA(10, 0.52), 0.3))
    else:
        SCR.append(lambda c: WT(c, "KLOPF KLOPF …", 540, 760, 100 * pop_in(u, 0.2, 0.15), WHITE, t, sw=14))
    label(u, t, pull, "IN DER TASCHE…", "SEIN ALTER BLEISTIFT!", GOLD)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.8, 0.92, eio(prog(u, 0, d))), fx=lerp(540, 700, eio(prog(u, 0, d))), fy=1150))


def write_q(i, u):
    return prog(u, F(i, 0.28), F(i, 0.96))


def S11(t, u, d):
    """Bob schreibt mit dem Riesen-Bleistift: Und dann kam ein Drache und half dem Helden!"""
    w, ui = [], []
    q = write_q(11, u)
    tips = {}

    def scene(c):
        book_wall(c, t)
        tips["tip"] = handwriting(c, q)
    w.append(scene)
    p = bob(x=880, y=GP, s=0.5, mouth="line" if q < 0.98 else "grin", es=1.0, brow=-0.5, t=t, look=(-0.6, -1),
            arm_l=-0.3, arm_r=2.6 + 0.1 * math.sin(t * 20) * (0 < q < 1))
    w.append(lambda c: draw_bob(c, p))

    def pen(c):
        tx, ty = tips.get("tip", (WX, WY0))
        ty += 6 * math.sin(t * 30) * (0 < q < 1)
        hx, hy = hand(p, 1)
        dx, dy = tx - hx, ty - hy
        L = math.hypot(dx, dy)
        pencil(c, hx, hy, L + 30, math.atan2(-dx, dy), 40)
    w.append(pen)
    if u > F(11, 0.28):
        SCR.append(lambda c: WT(c, "KRITZEL KRITZEL", 540, 1500, 80 * pop_in(u, F(11, 0.28), 0.15), INK2, t, sw=12))
    label(u, t, F(11, 0.28), "BOB SCHREIBT…", "DAS LETZTE KAPITEL!", INK2)
    return dict(world=w, ui=ui, cam=dict(z=0.88, fx=700, fy=1100))


def S12(t, u, d):
    """WUSCH: Tinten-Drache steigt aus der Seite und pustet Kevin samt Radiergummi weg."""
    w, ui = [], []
    rise0 = F(12, 0.08); rise1 = F(12, 0.5); blow = F(12, 0.62)
    w.append(lambda c: book_wall(c, t))
    w.append(lambda c: handwriting(c, 1.0))
    rq = eback(prog(u, rise0, rise1))
    ui_splash = u > rise0
    dx, dyb = 760, GP
    w.append(lambda c: ink_dragon(c, dx, dyb, 0.55 * rq + 0.001, t, dirn=-1, flap=1.0 if u > rise1 else 0.4, mouth=0.9 if u > blow else 0.3,
                                  happy=False, look=(-1, 0)))
    if ui_splash:
        ui.append(lambda c: splash(c, t, ST[12] + rise0, 780, 1100, 22, 8, 1.0, 420))
    # Radiergummi + Kevin links
    fq = prog(u, blow + 0.2, d)
    ex = 230 - 1500 * fq * fq; ey = GP - 150 - 900 * fq * fq
    er = -6 * fq * fq
    w.append(lambda c: eraser(c, ex, ey, 0.6, er))
    kp = kevin(x=ex - 400 * fq, y=ey - 90 - 500 * fq, s=0.36, sit=1.0, mouth="o" if u > blow else "grin", es=1.2 if u > blow else 0.8,
               brow_up=30 * (u > blow), t=t, look=(1, -0.2), arm_l=-2.6 if u > blow else -0.6, arm_r=2.6 if u > blow else 0.6, rot=-4 * fq)
    w.append(lambda c: draw_bob(c, kp))
    p = bob(x=960, y=GP, s=0.42, mouth="grin", happy=u > blow + 0.5, es=1.3, t=t, look=(-1, -0.6),
            arm_l=-2.6 if u > blow else -0.3, arm_r=2.6 if u > blow else 0.3)
    w.append(lambda c: draw_bob(c, p))
    if u > blow:
        for k in range(10):
            ph = (t * 2.5 + k / 10) % 1
            yy = 1050 + k * 45
            ui.append(lambda c, ph=ph, yy=yy: line(c, [(560 - ph * 700, yy), (560 - ph * 700 - 160, yy)], 10, INKL, 0.8 * (1 - ph)))
        SCR.append(lambda c: WT(c, "PUUUUH!", 540, 860, 140 * pop_in(u, blow, 0.12), INKL, t, sw=18))
        IMPACTS.append((FA(12, 0.62), 0.7))
    SCR.append(lambda c: WT(c, "WUSCH!", 540, 700, 150 * pop_in(u, rise0, 0.12) * (1 - prog(u, blow - 0.2, blow)), INK2, t, sw=18))
    label(u, t, rise1, "AUS DER SEITE STEIGT…", "EIN TINTEN-DRACHE!", INK2)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[12] + rise0, 0.18, (0.7, 0.8, 1))],
                cam=dict(z=0.8, fx=540, fy=1150))


def S13(t, u, d):
    """Kevin fliegt im Bogen ins Tintenfass – PLATSCH – und taucht blau bekleckert wieder auf."""
    w, ui = [], []
    land = F(13, 0.72); pop_t = F(13, 0.86)
    ix, ibase, isc = 760, GP, 1.0
    rim = ibase - 320 * isc
    w.append(lambda c: paper_world(c, t, off=120, rust=0.3))
    w.append(lambda c: inkwell(c, ix, ibase, isc))
    fq = prog(u, 0.0, land)
    if u < land:
        kx = lerp(-150, ix, fq); ky = lerp(1000, rim, fq) - 380 * math.sin(math.pi * fq) * (1 - fq * 0.3)
        kp = kevin(x=kx, y=ky, s=0.36, center=True, rot=fq * 10, mouth="o", es=1.4, brow_up=35, t=t, arm_l=-2.6, arm_r=2.6,
                   leg_l=0.6, leg_r=-0.6)
        ui.append(lambda c: draw_bob(c, kp))
        SCR.append(lambda c: WT(c, "UAAAH!", 540, 1560, 120 * pop_in(u, 0.15, 0.15), KEV, t, sw=16))
    else:
        ui.append(lambda c: splash(c, t, ST[13] + land, ix, rim, 22, 4, 1.1, 380))
        SCR.append(lambda c: WT(c, "PLATSCH!", 540, 760, 180 * pop_in(u, land, 0.12), INK2, t, sw=20))
        IMPACTS.append((FA(13, 0.72), 0.9))
        if u > pop_t:
            pq = eback(prog(u, pop_t, pop_t + 0.4))
            kp = kevin(x=ix, y=rim + 330 * 0.36 - 230 * pq, s=0.36, mouth="frown", es=1.1, brow=0.6, t=t, look=(-0.5, 0), arm_l=-0.3, arm_r=0.3)

            def kv(c):
                c.save(); c.rectangle(-900, -900, W + 1800, rim + 900); c.clip()
                draw_bob(c, kp)
                hx, hy = head_pos(kp)
                c.save(); c.new_path(); c.arc(hx, hy, 150 * 0.36 + 2, 0, 2 * math.pi); c.clip()
                c.rectangle(hx - 80, hy - 80, 160, 50); c.set_source_rgba(*INK2, 0.9); c.fill()
                for k in range(5):
                    c.new_path(); c.arc(hx - 40 + k * 20, hy - 30 + 10 * (k % 2), 9, 0, 2 * math.pi); c.fill()
                c.restore(); c.restore()
                c.save(); c.translate(ix, rim + 2); c.scale(80, 14); c.new_path(); c.arc(0, 0, 1, 0, math.pi); c.restore()
                c.set_source_rgb(*rgb("0B1240")); c.fill()
            w.append(kv)
    lau = u > land
    p = bob(x=220, y=GP, s=0.45, mouth="grin" if lau else "o", happy=lau and u > land + 0.4, es=1.2, t=t, look=(1, -0.4),
            arm_l=-2.6 if lau else -0.4, arm_r=2.6 if lau else 0.4, sy=1 + 0.05 * math.sin(t * 25) * lau)
    w.append(lambda c: draw_bob(c, p))
    w.append(lambda c: ink_dragon(c, 380, GP, 0.3, t, dirn=1, flap=0.5, mouth=0.4, happy=lau, look=(1, -0.3)))
    label(u, t, land, "KEVIN FLIEGT…", "DIREKT INS TINTENFASS!", INK2)
    return dict(world=w, ui=ui, cam=dict(z=0.82, fx=lerp(400, 620, eio(prog(u, 0, land))), fy=1150))


def S14(t, u, d):
    """ENDE wird geschrieben, dann bekommt der Ritter seine Farben zurück – Konfetti."""
    w, ui = [], []
    wend = F(14, 0.38); col0 = F(14, 0.48)
    if u < col0:
        q = prog(u, F(14, 0.05), wend)
        tips = {}

        def scene(c):
            book_wall(c, t)
            handwriting(c, 1.0)
            n = int(round(q * 4))
            wd = ink_text(c, "ENDE"[:n], 640, 1240, 130, INK, italic=False)
            tips["tip"] = (640 + wd, 1220)
        w.append(scene)

        def pen(c):
            tx, ty = tips.get("tip", (640, 1220))
            pencil(c, tx + 160, ty - 380 + 8 * math.sin(t * 30), 390, math.atan2(-(-160), 380), 46)
        w.append(pen)
        if u > wend:
            SCR.append(lambda c: WT(c, "ENDE!", 540, 760, 160 * pop_in(u, wend, 0.12), GOLD, t, sw=18))
        cam = dict(z=1.05, fx=760, fy=1150)
    else:
        ck = eio(prog(u, col0, col0 + 1.0))
        w.append(lambda c: paper_world(c, t, off=0, rust=0.6))

        def colour_wave(c):
            if ck <= 0:
                return
            c.save(); c.new_path(); c.arc(560, GP - 200, 1800 * ck, 0, 2 * math.pi); c.clip()
            g = cairo.LinearGradient(0, 0, 0, GP)
            g.add_color_stop_rgba(0, 0.45, 0.75, 1.0, 0.45); g.add_color_stop_rgba(1, 1.0, 0.85, 0.4, 0.35)
            c.rectangle(-900, -900, W + 1800, GP + 900); c.set_source(g); c.fill()
            c.restore()
        w.append(colour_wave)
        jump = abs(math.sin((u - col0) * 6)) if u > col0 + 1.0 else 0
        w.append(lambda c: knight(c, 560, GP - 90 * jump, 0.55, t, colk=ck, mouth="grin", happy=ck > 0.9, es=1.0, look=(0, 0),
                                  arm_l=-2.6 if ck > 0.5 else -0.4, arm_r=2.7 if ck > 0.5 else 0.4))
        p = bob(x=260, y=GP - 70 * abs(math.sin((u - col0) * 6 + 1)), s=0.45, mouth="grin", happy=True, t=t, arm_l=-2.7, arm_r=2.7)
        w.append(lambda c: draw_bob(c, p))
        w.append(lambda c: ink_dragon(c, 870, GP, 0.3, t, dirn=-1, flap=1.0, mouth=0.3, happy=True))
        r = random.Random(5)
        for k in range(26):
            cx = r.uniform(0, 1080); sp = r.uniform(300, 600); ph = r.random()
            cy = ((u - col0) * sp + ph * 1600) % 1800 - 100
            colc = [RED, YEL, BLUE, GREEN, PINK][k % 5]
            ui.append(lambda c, cx=cx, cy=cy, colc=colc, k=k: (c.save(), c.translate(cx + 30 * math.sin(t * 3 + k), cy), c.rotate(t * 4 + k),
                                                                c.rectangle(-14, -8, 28, 16), c.set_source_rgb(*colc), c.fill(), c.restore()))
        SCR.append(lambda c: WT(c, "FARBEN!", 540, 760, 150 * pop_in(u, col0 + 0.2, 0.15), YEL, t, sw=18))
        IMPACTS.append((FA(14, 0.48), 0.4))
        cam = dict(z=0.85, fx=540, fy=1150)
    label(u, t, col0, "BOB SCHREIBT: ENDE…", "DER RITTER HAT SEINE FARBEN!", GOLD, b_size=88)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[14] + col0, 0.25, (1, 1, 1))], cam=cam)


def morning_room(c, t, night=0.0):
    night_room(c, t, night)


def S15(t, u, d):
    """Zurück im Bett, Buch auf dem Bauch: PUH."""
    w, ui = [], []
    up_t = F(15, 0.12); puh = F(15, 0.5)
    w.append(lambda c: morning_room(c, t, 0.15))
    w.append(lambda c: bed(c, 320, 560))
    sq = eo(prog(u, up_t, up_t + 0.6))
    p = bob(x=lerp(150, 230, sq), y=FLOOR - 300, s=0.42, sit=1.0, rot=lerp(-1.3, 0, sq), lift=False,
            mouth="o" if u < puh else "smile", ma=0.8, es=1.0 + 0.3 * (u < puh), blink=0.1 if u < up_t else 1.0, t=t,
            happy=u > puh + 0.6, arm_l=-0.3, arm_r=2.8 if puh < u < puh + 1.2 else 0.3, head_rot=0.1 * (u > puh))
    w.append(lambda c: draw_bob(c, p))
    w.append(lambda c: blanket(c, 320, 560))
    w.append(lambda c: (c.save(), c.translate(340, FLOOR - 410), c.rotate(-0.15), magic_book(c, 0, 0, 0.32, 0.0, 0.0, t), c.restore()))
    if u > puh:
        SCR.append(lambda c: WT(c, "PUH!", 540, 760, 180 * pop_in(u, puh, 0.15), WHITE, t, sw=18))
        hx, hy = head_pos(p)
        ui.append(lambda c: sparkle(c, hx + 120, hy - 60, 30, 0.8))
    wq = 1 - prog(u, 0, 0.6)
    POST.append(lambda c: (c.set_source_rgba(1, 1, 1, wq), c.paint()) if wq > 0 else None)
    label(u, t, puh, "IM NÄCHSTEN MOMENT…", "WIEDER IM BETT!", YEL)
    return dict(world=w, ui=ui, cam=dict(z=lerp(1.0, 0.95, eio(prog(u, 0, d))), fx=480, fy=1150))


def S16(t, u, d):
    """TWIST: Tintenfleck auf der Bettdecke bekommt Augen und Flügel und flattert hoch."""
    w, ui = [], []
    eye_t = F(16, 0.3); wing_t = F(16, 0.62); fly = F(16, 0.78)
    w.append(lambda c: morning_room(c, t, 0.15))
    w.append(lambda c: bed(c, 320, 560))
    sc = u > wing_t
    p = bob(x=230, y=FLOOR - 300, s=0.42, sit=1.0, mouth="o" if sc else "smile", es=1.0 + 0.7 * sc, brow_up=40 * sc, t=t,
            look=(1, 0.6) if not sc else (1, -0.4), arm_l=-0.3 if not sc else -2.4, arm_r=0.3 if not sc else 2.4,
            sx=1 + 0.03 * math.sin(t * 40) * sc)
    w.append(lambda c: draw_bob(c, p))
    w.append(lambda c: blanket(c, 320, 560))
    w.append(lambda c: (c.save(), c.translate(560, FLOOR - 340), c.rotate(0.2), magic_book(c, 0, 0, 0.26, 0.0, 0.0, t), c.restore()))
    fq = prog(u, fly, d)
    bx = 430 + 140 * math.sin(fq * 5) * fq; by = FLOOR - 420 - 230 * eo(fq)
    w.append(lambda c: ink_blob(c, bx, by, 0.55 + 0.1 * fq, t, wings=eback(prog(u, wing_t, wing_t + 0.3)), eyes=eback(prog(u, eye_t, eye_t + 0.2)),
                                flap=1.0 if u > wing_t else 0.0))
    if u > wing_t:
        SCR.append(lambda c: WT(c, "FLÜGEL?!", 540, 1560, 170 * pop_in(u, wing_t, 0.12), INK2, t, sw=20))
        IMPACTS.append((FA(16, 0.62), 0.7))
        ui.append(lambda c: sparkle(c, bx + 90, by - 70, 30, 0.9))
    elif u > eye_t:
        SCR.append(lambda c: WT(c, "*blinzel*", 540, 760, 90 * pop_in(u, eye_t, 0.15), WHITE, t, sw=12))
    label(u, t, wing_t, "DOCH AUF DER DECKE…", "DER TINTENFLECK HAT FLÜGEL!", INK2, b_size=88)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[16] + wing_t, 0.15, (0.7, 0.8, 1))],
                cam=dict(z=lerp(0.95, 1.35, eio(prog(u, 0, wing_t))), fx=lerp(480, 420, eio(prog(u, 0, wing_t))),
                         fy=lerp(1150, 1000, eio(prog(u, 0, wing_t))), rot=0.015 * math.sin(t * 30) * (wing_t < u < wing_t + 0.5)))


def S17(t, u, d):
    schreib = F(17, 0.5)
    folge = F(17, 0.8)
    w = [lambda c: paper_world(c, t, off=t * 40, rust=0.5)]
    kq = prog(u, 0, 0.3)

    def endcard(c):
        c.set_source_rgba(0.03, 0.06, 0.2, 0.6 * kq); c.paint()
        s1 = max(0.001, eback(prog(u, 0.05, 0.35)))
        text_out(c, "Welches", 540, 420, 80 * s1, WHITE, sw=14)
        text_out(c, "BUCH", 540, 560, 150 * s1, rgb("FFE9A8"), sw=16)
        text_out(c, "würdest DU betreten?", 540, 680, 74 * s1, YEL, sw=14)
        s2 = max(0.001, eback(prog(u, 0.4, 0.7)))
        magic_book(c, 740, 1060, 0.62 * s2, 1.0, 0.6, t, flutter=0.6)
        ink_blob(c, 900, 840 + 20 * math.sin(t * 3), 0.4 * s2, t, wings=1.0, eyes=1.0, flap=1.0)
        pb = bob(x=290, y=1300, s=0.42 * s2, mouth="grin", happy=True, arm_l=-2.6, arm_r=2.6, t=t)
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
        os.makedirs("stills58", exist_ok=True)
        for ts in sys.argv[2:]:
            render_png(float(ts), f"stills58/f_{float(ts):05.2f}.png")
    elif sys.argv[1] == "st":
        print(ST, DUR)
    elif sys.argv[1] == "sheet":
        os.makedirs("stills58", exist_ok=True)
        ts = []
        for i in range(len(FNS)):
            for f in (0.3, 0.85):
                ts.append(round(ST[i] + f * (ST[i + 1] - ST[i]), 2))
        for tt in ts:
            render_png(tt, f"stills58/s_{tt:06.2f}.png")
        print(" ".join(f"stills58/s_{tt:06.2f}.png" for tt in ts))
    else:
        render_range(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
