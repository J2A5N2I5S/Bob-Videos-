#!/usr/bin/env python3
"""Was wäre, wenn alle Uhren der Stadt plötzlich rückwärts laufen – und nur Bob merkt es? (>60 s)

Neu: Marktplatz mit Rathausturm, dessen Zeiger rückwärts rasen + Rückwärts-Pfeile, Wecker tickt falsch herum,
Bus fährt piepend rückwärts + Leute laufen rückwärts, Bäckerei: Brötchen schrumpfen zu Teigkugeln + Kakao-Strahl
fliegt zurück in die Kanne, Herbstpark: Laub fliegt hoch und klebt sich an den Baum, Opa Heinz mit grauen → braunen
Haaren + Handstand (Stock fliegt weg), Abreißkalender klebt Blätter zurück (18 → 17 → 16), Welpe Krümel flackert
durchsichtig, Sprint zum Rathaus, Turmspitze mit Kevin + Riesen-Schraubenschlüssel, Zeugnis wird leer, Zahnrad-Werk
mit schwingender Glocke, Bob stemmt sich gegen den Minutenzeiger, KNACK + Krümel springt in die Arme, Stadt läuft
wieder vorwärts, Twist: Spiegelbild im Bad läuft rückwärts aus dem Spiegel."""
import sys, os, math, random, subprocess
import cairo
import bob as B
from bob import (W, H, FPS, FLOOR, rgb, clamp, lerp, prog, eo, ei, eio, eback, bob, walk, draw_bob,
                 sparkle, heart, text_out, rrect, fill_out, line, background, head_pos, hearts_burst,
                 star, OUT, WHITE, YEL, GOLD, GREEN, GREY, RED, BLUE, PINK, TEAR, SKIN, FONT)
from bob12 import vignette
from bob13 import flash
from bob14 import say, pop_in, wobble_text, dog
from bob25 import lerp_c
from bob35 import town, puff, stars, room, alarm_clock, NIGHT, WOOD, WOOD2
from bob35 import sky as sky35
from bob41 import speed_lines
from bob44 import glow
from bob32 import bus
from bob19 import bakery_bg
from bob47 import wall_mirror, bathroom
from bob30 import crowd_row

try:
    from vo56_segments import SEGS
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


KEV = rgb("5DBB63"); LENA = rgb("F5C542"); MIA = rgb("4A90E2"); TOM = rgb("9B6DDB"); ALI = rgb("F28C38")
STONE = rgb("B9A88F"); STONE2 = rgb("8F7E66"); BRASS = rgb("D9A441"); BRASS2 = rgb("A8761E"); FACE = rgb("FFF6D6")
DOUGH = rgb("F6E7C8"); ROLLC = rgb("D9963E"); COCOA = rgb("7B4A2A"); OPA = rgb("8D6E63"); HAIR_G = rgb("E6E6EA"); HAIR_B = rgb("6B3F1F")
LEAF = [rgb("FF8C1A"), rgb("E8432E"), rgb("FFC93C"), rgb("C0622B")]
REV = rgb("7FE3FF")


def kevin(**kw):
    d = dict(body=KEV, cap=True, euro=True); d.update(kw); return bob(**d)


def ellipse(c, x, y, rx, ry, rot=0.0):
    c.new_path(); c.save(); c.translate(x, y); c.rotate(rot); c.scale(rx, ry); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore()


# ------------------------------------------------------------------ Requisiten
def clock(c, x, y, r, hh, mm=None, col=FACE, rim=BRASS, lw=None, numbers=False):
    """Zifferblatt; hh in Stunden (float), Minutenzeiger aus Nachkommastelle wenn mm None."""
    if mm is None:
        mm = (hh % 1) * 60
    lw = lw or max(4, r * 0.07)
    c.new_path(); c.arc(x, y, r * 1.1, 0, 2 * math.pi); fill_out(c, rim, lw)
    c.new_path(); c.arc(x, y, r, 0, 2 * math.pi); fill_out(c, col, lw * 0.8)
    for k in range(12):
        a = k / 12 * 2 * math.pi
        line(c, [(x + math.sin(a) * r * 0.78, y - math.cos(a) * r * 0.78), (x + math.sin(a) * r * 0.9, y - math.cos(a) * r * 0.9)],
             max(2, r * (0.06 if k % 3 == 0 else 0.03)))
    if numbers:
        for k, n in ((0, "12"), (3, "3"), (6, "6"), (9, "9")):
            a = k / 12 * 2 * math.pi
            text_out(c, n, x + math.sin(a) * r * 0.62, y - math.cos(a) * r * 0.62 + r * 0.08, r * 0.22, OUT, sw=1)
    ha = hh / 12 * 2 * math.pi; ma = mm / 60 * 2 * math.pi
    line(c, [(x, y), (x + math.sin(ha) * r * 0.5, y - math.cos(ha) * r * 0.5)], max(3, r * 0.1))
    line(c, [(x, y), (x + math.sin(ma) * r * 0.78, y - math.cos(ma) * r * 0.78)], max(2, r * 0.06))
    c.new_path(); c.arc(x, y, max(3, r * 0.08), 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()


def rev_arrow(c, x, y, r, t, a=1.0, col=REV, spin=-3.0):
    """kreisender Rückwärts-Pfeil (gegen den Uhrzeigersinn)."""
    if a <= 0.01:
        return
    c.save(); c.translate(x, y); c.rotate(t * spin)
    c.new_path(); c.arc_negative(0, 0, r, -0.3, -math.pi * 1.55)
    c.set_source_rgba(*OUT, a); c.set_line_width(r * 0.32); c.stroke()
    c.new_path(); c.arc_negative(0, 0, r, -0.3, -math.pi * 1.55)
    c.set_source_rgba(*col, a); c.set_line_width(r * 0.18); c.stroke()
    an = -math.pi * 1.55
    hx, hy = math.cos(an) * r, math.sin(an) * r
    c.save(); c.translate(hx, hy); c.rotate(an - math.pi / 2)
    c.new_path(); c.move_to(-r * 0.35, 0); c.line_to(r * 0.35, 0); c.line_to(0, -r * 0.45); c.close_path()
    c.set_source_rgba(*col, a); c.fill_preserve(); c.set_source_rgba(*OUT, a); c.set_line_width(r * 0.08); c.stroke()
    c.restore()
    c.restore()


def gear(c, x, y, r, ang, teeth=12, col=BRASS, hole=True):
    c.save(); c.translate(x, y); c.rotate(ang)
    c.new_path()
    for k in range(teeth * 2):
        a0 = k / (teeth * 2) * 2 * math.pi; a1 = (k + 1) / (teeth * 2) * 2 * math.pi
        rr = r * (1.0 if k % 2 == 0 else 0.84)
        c.arc(0, 0, rr, a0, a1)
    c.close_path(); fill_out(c, col, max(4, r * 0.05))
    c.new_path(); c.arc(0, 0, r * 0.62, 0, 2 * math.pi); c.set_source_rgb(*BRASS2); c.set_line_width(r * 0.06); c.stroke()
    for k in range(4):
        a = k * math.pi / 2
        line(c, [(math.cos(a) * r * 0.18, math.sin(a) * r * 0.18), (math.cos(a) * r * 0.6, math.sin(a) * r * 0.6)], r * 0.1, BRASS2)
    if hole:
        c.new_path(); c.arc(0, 0, r * 0.16, 0, 2 * math.pi); fill_out(c, GREY, 5)
    c.restore()


def wrench(c, x, y, s, rot):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    rrect(c, -30, -20, 60, 520, 26); fill_out(c, rgb("A9B2BD"), 8)
    c.new_path(); c.arc(0, -40, 95, 0, 2 * math.pi); fill_out(c, rgb("A9B2BD"), 8)
    rrect(c, -40, -170, 80, 120, 10); c.set_source_rgb(*rgb("7FD0FF")); c.fill()
    line(c, [(-40, -170), (-40, -60)], 8); line(c, [(40, -170), (40, -60)], 8)
    rrect(c, -36, 380, 72, 160, 30); fill_out(c, RED, 7)
    c.restore()


def report_card(c, x, y, s, rot, blank=0.0):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    rrect(c, -190, -250, 380, 500, 14); fill_out(c, WHITE, 8)
    text_out(c, "ZEUGNIS", 0, -175, 56, BLUE, sw=1)
    rows = (("Mathe", "5"), ("Deutsch", "6"), ("Sport", "5"), ("Musik", "6"))
    for k, (n, g) in enumerate(rows):
        yy = -90 + k * 85
        line(c, [(-150, yy + 20), (150, yy + 20)], 3, GREY)
        a = 1 - blank
        if a > 0.01:
            text_out(c, n, -60, yy + 5, 40, OUT, a, sw=1)
            text_out(c, g, 110, yy + 8, 56, RED, a, sw=1)
    if blank > 0.5:
        for k in range(3):
            sparkle(c, -100 + k * 100, -40 + 60 * k, 22 * blank, blank)
    c.restore()


def tear_calendar(c, x, y, s, day, flip=0.0, col=RED):
    """Abreißkalender; flip>0: ein Blatt klappt von oben zurück."""
    c.save(); c.translate(x, y); c.scale(s, s)
    rrect(c, -200, -250, 400, 500, 20); fill_out(c, WHITE, 10)
    rrect(c, -200, -250, 400, 120, 20); c.set_source_rgb(*col); c.fill()
    rrect(c, -200, -250, 400, 500, 20); c.set_source_rgb(*OUT); c.set_line_width(10); c.stroke()
    text_out(c, "DEZEMBER", 0, -170, 54, WHITE, sw=6)
    text_out(c, str(day), 0, 140, 230, OUT, sw=1)
    for rx in (-110, 0, 110):
        c.new_path(); c.arc(rx, -250, 16, 0, 2 * math.pi); fill_out(c, GREY, 5)
    if flip > 0.01:
        # Blatt fliegt von unten herauf und klappt zu
        fy = lerp(700, 0, eo(flip)); rot = lerp(-1.2, 0, eo(flip))
        c.save(); c.translate(0, fy); c.rotate(rot)
        rrect(c, -190, -120, 380, 370, 12); fill_out(c, WHITE, 8)
        text_out(c, str(day - 1), 0, 140, 230, OUT, sw=1)
        c.restore()
    c.restore()


def roll(c, x, y, k, s=1.0):
    """k=0 Brötchen, k=1 Teigkugel."""
    c.save(); c.translate(x, y); c.scale(s * lerp(1.25, 0.85, k), s * lerp(0.9, 0.85, k))
    c.new_path(); c.arc(0, 0, 40, 0, 2 * math.pi); fill_out(c, lerp_c(ROLLC, DOUGH, k), 6)
    if k < 0.6:
        line(c, [(-22, -6), (22, -6)], 5, rgb("B8782E"), 1 - k / 0.6)
    c.restore()


def cocoa_jug(c, x, y, s):
    c.save(); c.translate(x, y); c.scale(s, s)
    c.new_path(); c.move_to(-90, 0); c.line_to(-110, -230); c.line_to(80, -230); c.line_to(130, -280); c.line_to(110, -200); c.line_to(90, 0); c.close_path()
    fill_out(c, rgb("E8F3FF"), 8)
    c.new_path(); c.arc(-115, -120, 55, math.pi * 0.5, math.pi * 1.5); c.set_source_rgb(*OUT); c.set_line_width(14); c.stroke()
    rrect(c, -85, -120, 170, 110, 10); c.set_source_rgb(*COCOA); c.fill()
    c.restore()


def mug(c, x, y, s, fill=1.0):
    c.save(); c.translate(x, y); c.scale(s, s)
    c.new_path(); c.arc(80, -80, 40, -math.pi / 2, math.pi / 2); c.set_source_rgb(*OUT); c.set_line_width(14); c.stroke()
    rrect(c, -70, -160, 150, 160, 18); fill_out(c, RED, 8)
    if fill > 0.01:
        ellipse(c, 5, -150, 60, 12); c.set_source_rgba(*COCOA, fill); c.fill()
    c.restore()


def autumn_tree(c, x, base, s, t, leaves=1.0, bare=0.0):
    c.save(); c.translate(x, base); c.scale(s, s)
    rrect(c, -45, -560, 90, 560, 18); fill_out(c, WOOD, 8)
    for an, ln in ((-0.75, 260), (0.65, 270), (-0.2, 230), (0.25, 210)):
        line(c, [(0, -420), (math.sin(an) * ln, -420 - math.cos(an) * ln)], 20, WOOD)
    r = random.Random(11)
    n = int(70 * leaves)
    pts = [(r.uniform(-330, 330), r.uniform(-900, -420)) for _ in range(70)]
    pts = [p for p in pts if (p[0] / 330) ** 2 + ((p[1] + 660) / 260) ** 2 < 1.1]
    for k, (lx, ly) in enumerate(pts[:n]):
        leaf(c, lx + 4 * math.sin(t * 2 + k), ly, 1.0, k * 0.7, LEAF[k % 4])
    c.restore()


def leaf(c, x, y, s, rot, col):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    c.new_path(); c.move_to(-34, 0); c.curve_to(-14, -26, 14, -26, 34, 0); c.curve_to(14, 26, -14, 26, -34, 0); c.close_path()
    fill_out(c, col, 4)
    line(c, [(-30, 0), (30, 0)], 3, OUT, 0.7)
    c.restore()


def opa_hair(c, p, brown=0.0, moust=True):
    hx, hy = head_pos(p); s = p["s"]
    col = lerp_c(HAIR_G, HAIR_B, brown)
    c.save(); c.translate(hx, hy); c.scale(s, s)
    if p.get("rot", 0):
        pass
    for sg in (-1, 1):
        ellipse(c, sg * 135, -40, 40, 70, sg * 0.3); fill_out(c, col, 6)
    full = brown
    if full > 0.01:
        c.new_path(); c.arc(0, -40, 150, math.pi * 1.1, math.pi * 1.9); c.line_to(120, -70); c.curve_to(40, -110, -40, -110, -120, -70); c.close_path()
        c.set_source_rgba(*HAIR_B, full); c.fill_preserve(); c.set_source_rgba(*OUT, full); c.set_line_width(7); c.stroke()
    if moust:
        for sg in (-1, 1):
            ellipse(c, sg * 38, 55, 42, 18, sg * 0.25); fill_out(c, col, 5)
    c.restore()


def cane(c, x, y, s, rot):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    line(c, [(0, 0), (0, -420)], 18, WOOD2)
    c.new_path(); c.arc(-50, -420, 50, math.pi * 2, math.pi, ); c.set_source_rgb(*OUT); c.set_line_width(26); c.stroke()
    c.new_path(); c.arc(-50, -420, 50, math.pi * 2, math.pi); c.set_source_rgb(*WOOD2); c.set_line_width(14); c.stroke()
    c.restore()


def town_hall(c, x, base, t, hh, s=1.0):
    """Rathaus mit hohem Turm; (x, base) Fuß Mitte, Turm ~1500 hoch * s."""
    c.save(); c.translate(x, base); c.scale(s, s)
    rrect(c, -420, -520, 840, 520, 0); fill_out(c, STONE, 9)
    for k in range(5):
        rrect(c, -360 + k * 160, -440, 90, 150, 45); fill_out(c, rgb("BFE6FF"), 6)
    rrect(c, -80, -230, 160, 230, 80); fill_out(c, rgb("6B4A2A"), 7)
    rrect(c, -170, -1450, 340, 940, 0); fill_out(c, STONE2, 9)
    c.new_path(); c.move_to(-220, -1450); c.line_to(0, -1800); c.line_to(220, -1450); c.close_path(); fill_out(c, rgb("2E6B8A"), 9)
    c.new_path(); c.arc(0, -1810, 22, 0, 2 * math.pi); fill_out(c, GOLD, 5)
    clock(c, 0, -1180, 140, hh, numbers=True)
    c.restore()


def bath2(c, t):
    c.rectangle(-900, -900, W + 1800, FLOOR + 900); c.set_source_rgb(*rgb("BEE7E8")); c.fill()
    for i in range(-10, 22):
        line(c, [(i * 110, -900), (i * 110, FLOOR)], 3, WHITE, 0.6)
    for j in range(-8, 18):
        line(c, [(-900, j * 110), (W + 900, j * 110)], 3, WHITE, 0.6)
    c.rectangle(-900, FLOOR, W + 1800, H + 900); c.set_source_rgb(*rgb("7FB3C9")); c.fill()
    line(c, [(-900, FLOOR), (W + 900, FLOOR)], 6)
    rrect(c, 420, 1210, 360, 70, 20); fill_out(c, WHITE, 8)
    rrect(c, 560, 1280, 80, FLOOR - 1280, 14); fill_out(c, WHITE, 8)
    line(c, [(600, 1210), (600, 1170), (650, 1170)], 14, GREY)
    rrect(c, 450, 1140, 60, 70, 10); fill_out(c, PINK, 5)
    line(c, [(470, 1140), (460, 1080)], 8, BLUE); line(c, [(490, 1140), (500, 1085)], 8, GREEN)


def calendar_wall(c, t):
    room(c, t, rgb("FFE3B3"), rgb("C98B55"), win=(720, 380, 280, 320), outside=lambda c: town(c, t))


# ------------------------------------------------------------------ Bild-Helfer
CAPTIONS_RAW = [
    "Was wäre, wenn *alle* *Uhren* *rückwärts* laufen – und nur *du* merkst es?",
    "Bobs Wecker tickt *falsch* *herum:* *Tack,* *tick!*",
    "Der *Bus* fährt *rückwärts* – alle *laufen* *rückwärts!*",
    "Brötchen werden zu *Teig* – der *Kakao* springt zurück!",
    "Das *Laub* fliegt *hoch* und klebt sich an die *Bäume!*",
    "*Opa* *Heinz:* braune Haare – und ein *Handstand!*",
    "Auch die *Tage* laufen rückwärts: *morgen* *ist* *gestern!*",
    "Welpe *Krümel* hat Bob erst seit *einer* *Woche* …",
    "Bob *rennt* zum *Rathausturm!*",
    "Oben wartet *Kevin* – mit einem *Riesen-Schlüssel!*",
    "*„Dann* *wird* *mein* *Zeugnis* *wieder* *leer!“*",
    "Über die *Zahnräder* – die Glocke dröhnt: *BONG!*",
    "Bob drückt *mit* *aller* *Kraft* gegen den *Zeiger!*",
    "*KNACK!* Die Uhr tickt *richtig* – *Krümel* ist zurück!",
    "Alle Uhren laufen wieder *vorwärts.* *Puh!*",
    "Am nächsten Morgen … das *Spiegelbild* läuft *rückwärts!*",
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


def rev_hours(t, t0, speed=3.0, start=8.0):
    """Uhrzeit, die ab t0 rückwärts läuft."""
    return start - max(0.0, t - t0) * speed


# ------------------------------------------------------------------ Szenen
def S0(t, u, d):
    """Hook: Marktplatz, Rathausuhr rast rückwärts, kleine Uhren ploppen auf, alle rückwärts, Bob staunt."""
    w, ui = [], []
    rev_t = F(0, 0.45)
    w.append(lambda c: town(c, t, off=80))
    hh = rev_hours(u, rev_t, 4.0, 3.0)
    w.append(lambda c: town_hall(c, 540, FLOOR + 40, t, hh, 0.78))
    if u > rev_t:
        ui.append(lambda c: rev_arrow(c, 540, FLOOR + 40 - 1180 * 0.78, 190, t, eback(prog(u, rev_t, rev_t + 0.3))))
    for k, (cx, cy, tk) in enumerate(((170, 700, 1.2), (910, 650, 1.6), (150, 1180, 2.0), (930, 1150, 2.4))):
        kk = eback(prog(u, tk, tk + 0.25))
        if kk > 0.01:
            ui.append(lambda c, cx=cx, cy=cy, kk=kk, k=k: clock(c, cx, cy, 85 * kk, rev_hours(u, 0, 5.0 + k, 7 + k)))
            ui.append(lambda c, cx=cx, cy=cy, tk=tk: puff(c, t, ST[0] + tk, cx, cy, 6, WHITE, 0.4, 110))
    sc = u > rev_t
    p = bob(x=540, y=FLOOR + 380, s=0.8, mouth="o" if sc else "smile", es=1.5 if sc else 1.0, brow_up=35 * sc, t=t,
            look=(0, -0.8) if sc else (0, 0), arm_l=-2.5 if sc else -0.2, arm_r=2.5 if sc else 0.2)
    p["y"] -= 80 * eback(prog(u, rev_t, rev_t + 0.2)) * (1 - prog(u, rev_t + 0.2, rev_t + 0.5))
    w.append(lambda c: draw_bob(c, p))
    if sc:
        SCR.append(lambda c: WT(c, "RÜCKWÄRTS?!", 540, 760, 150 * pop_in(u, rev_t, 0.15), REV, t, sw=18))
        IMPACTS.append((FA(0, 0.45), 0.5))
    label(u, t, rev_t, "WAS WÄRE, WENN…", "ALLE UHREN LAUFEN RÜCKWÄRTS?!", REV, b_size=90)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[0] + rev_t, 0.12, (0.7, 0.95, 1))],
                cam=dict(z=lerp(0.62, 0.72, eio(prog(u, 0, d))), fx=540, fy=lerp(1050, 1000, eio(prog(u, 0, d))),
                         rot=0.02 * math.sin(t * 30) * (rev_t < u < rev_t + 0.5)))


def S1(t, u, d):
    """Schlafzimmer: Bob wacht auf, Wecker auf dem Nachttisch tickt rückwärts – TACK, TICK."""
    w, ui = [], []
    wake = F(1, 0.12); tick0 = F(1, 0.62)
    w.append(lambda c: room(c, t, rgb("BFD7FF"), rgb("A97A55"), win=(140, 380, 300, 340),
                            outside=lambda c: (sky35(c, rgb("FFB37A"), rgb("FFE8C2")))))
    def bed(c):
        rrect(c, 80, FLOOR - 60, 640, 150, 20); fill_out(c, WOOD, 8)
        rrect(c, 60, FLOOR - 300, 70, 400, 16); fill_out(c, WOOD2, 8)
    w.append(bed)
    sit = eo(prog(u, wake, wake + 0.5))
    p = bob(x=330, y=FLOOR - 40, s=0.5, sit=1.0, rot=lerp(-1.35, 0, sit), lift=False, mouth="o" if u > tick0 else "line",
            blink=0.1 if u < wake else 1.0, es=1.0 + 0.4 * (u > tick0), brow_up=30 * (u > tick0), t=t, look=(1, 0.2),
            arm_l=-0.3, arm_r=0.3)
    w.append(lambda c: draw_bob(c, p))
    def blanket(c):
        rrect(c, 200, FLOOR - 120, 520, 110, 40); fill_out(c, rgb("FF8FB1"), 7)
        for k in range(4):
            c.new_path(); c.arc(260 + k * 120, FLOOR - 70, 16, 0, 2 * math.pi); c.set_source_rgb(*WHITE); c.fill()
    w.append(blanket)
    def nightstand(c):
        rrect(c, 760, FLOOR - 200, 260, 290, 14); fill_out(c, WOOD2, 8)
    w.append(nightstand)
    # Wecker zeigt 7:00 und springt in Rucken zurück
    steps = int(max(0, u - tick0) / 0.45)
    hh = 7.0 - steps / 12.0
    ring = 1.0 if u > tick0 else 0.0
    w.append(lambda c: alarm_clock(c, 890, FLOOR - 200, 0.95, t, hour=hh, ring=ring * 0.4))
    if u > tick0:
        ui.append(lambda c: rev_arrow(c, 890, FLOOR - 305, 160, t, 0.7))
        for k in range(4):
            tk = tick0 + k * 0.45
            if u > tk:
                SCR.append(lambda c, k=k, tk=tk: WT(c, ["TACK!", "TICK!", "TACK!", "TICK!"][k], [700, 380, 760, 420][k], [760, 860, 960, 1060][k],
                                                     100 * pop_in(u, tk, 0.12), YEL if k % 2 else REV, t + k, sw=14))
    elif u < wake:
        SCR.append(lambda c: WT(c, "Z z z …", 330, 900, 80 * pop_in(u, 0.05), WHITE, t, sw=12))
    label(u, t, tick0, "MORGENS…", "DER WECKER TICKT FALSCH HERUM!", YEL, b_size=86)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.95, 1.08, eio(prog(u, tick0 - 0.3, tick0 + 0.5))), fx=lerp(520, 700, eio(prog(u, tick0 - 0.3, tick0 + 0.5))), fy=1150))


def S2(t, u, d):
    """Straße: Bus fährt piepend rückwärts, Leute laufen rückwärts, Bob staunt."""
    w, ui = [], []
    w.append(lambda c: town(c, t, off=-u * 120))
    def road(c):
        c.rectangle(-900, FLOOR - 40, W + 1800, 500); c.set_source_rgb(*rgb("5A5A6E")); c.fill()
        for k in range(-4, 12):
            rrect(c, k * 260 + (u * 300) % 260, FLOOR + 110, 140, 22, 8); c.set_source_rgb(*WHITE); c.fill()
        line(c, [(-900, FLOOR - 40), (W + 900, FLOOR - 40)], 6)
    w.append(road)
    bx = lerp(1300, -250, prog(u, 0.0, d))
    w.append(lambda c: bus(c, bx, FLOOR + 80, 1.0, 0.0, t, empty=False))
    w.append(lambda c: rev_arrow(c, bx, FLOOR - 470, 90, t, 0.9))
    for k in range(4):
        px = (lerp(-150, 1250, (u * 0.18 + k * 0.27) % 1))
        col = [LENA, TOM, ALI, MIA][k]
        pp = bob(x=px, y=FLOOR + 420, s=0.38, body=col, mouth="smile", t=t + k, look=(1, 0), mirror=True)   # schaut nach links, läuft nach rechts
        walk(pp, -(t + k), 12, 0.4)
        w.append(lambda c, pp=pp: draw_bob(c, pp))
    p = bob(x=140, y=FLOOR + 330, s=0.5, mouth="o", es=1.4, brow_up=30, t=t, look=(1, 0), arm_l=-0.3, arm_r=2.4)
    w.append(lambda c: draw_bob(c, p))
    for k in range(3):
        tk = 0.3 + k * 0.6
        if u > tk:
            SCR.append(lambda c, k=k, tk=tk: WT(c, "PIEP!", [760, 540, 860][k], [760, 860, 960][k], 90 * pop_in(u, tk, 0.1), YEL, t + k, sw=14))
    label(u, t, F(2, 0.4), "DRAUSSEN…", "ALLES LÄUFT RÜCKWÄRTS!", REV)
    return dict(world=w, ui=ui, cam=dict(z=0.82, fx=540, fy=1150))


def S3(t, u, d):
    """Bäckerei: Brötchen schrumpfen zu Teig, Kakao fliegt aus der Tasse zurück in die Kanne."""
    w, ui = [], []
    dough_t = F(3, 0.25); cocoa_t = F(3, 0.6)
    w.append(lambda c: bakery_bg(c, t))
    def counter(c):
        rrect(c, -100, FLOOR - 330, 1280, 340, 16); fill_out(c, WOOD, 9)
        line(c, [(-100, FLOOR - 330), (1180, FLOOR - 330)], 8)
    baker = bob(x=620, y=FLOOR - 260, s=0.5, body=WHITE, mouth="o" if u > dough_t else "smile", es=1.0 + 0.5 * (u > dough_t), brow_up=30 * (u > dough_t),
                t=t, look=(-1, 0.3), arm_l=-2.3 if u > dough_t else -0.3, arm_r=2.3 if u > dough_t else 0.3)
    def hat(c):
        hx, hy = head_pos(baker)
        rrect(c, hx - 95, hy - 230, 190, 120, 40); fill_out(c, WHITE, 7)
        for k in range(3):
            c.new_path(); c.arc(hx - 70 + k * 70, hy - 240, 50, 0, 2 * math.pi); fill_out(c, WHITE, 7)
    w.append(lambda c: draw_bob(c, baker)); w.append(hat)
    w.append(counter)
    dk = eio(prog(u, dough_t, dough_t + 0.9))
    for k in range(5):
        w.append(lambda c, k=k: roll(c, 90 + k * 110, FLOOR - 375, clamp(dk * 1.3 - k * 0.07), 1.0))
    if dough_t < u < dough_t + 1.2:
        for k in range(5):
            ui.append(lambda c, k=k: sparkle(c, 90 + k * 110, FLOOR - 430, 20, 0.8))
    # Kakao
    w.append(lambda c: cocoa_jug(c, 990, FLOOR - 330, 0.9))
    cq = prog(u, cocoa_t, cocoa_t + 0.8)
    w.append(lambda c: mug(c, 780, FLOOR - 330, 0.9, 1 - cq))
    if 0 < cq < 1:
        def stream(c):
            c.new_path(); c.move_to(785, FLOOR - 470)
            c.curve_to(800, FLOOR - 750, 920, FLOOR - 760, 970, FLOOR - 560)
            c.set_source_rgb(*OUT); c.set_line_width(30); c.stroke()
            c.new_path(); c.move_to(785, FLOOR - 470)
            c.curve_to(800, FLOOR - 750, 920, FLOOR - 760, 970, FLOOR - 560)
            c.set_source_rgb(*COCOA); c.set_line_width(20); c.stroke()
            for k in range(5):
                q = (cq * 3 + k / 5) % 1
                bx = (1 - q) ** 3 * 785 + 3 * (1 - q) ** 2 * q * 800 + 3 * (1 - q) * q * q * 920 + q ** 3 * 970
                by = (1 - q) ** 3 * (FLOOR - 470) + 3 * (1 - q) ** 2 * q * (FLOOR - 750) + 3 * (1 - q) * q * q * (FLOOR - 760) + q ** 3 * (FLOOR - 560)
                c.new_path(); c.arc(bx, by, 14, 0, 2 * math.pi); c.set_source_rgb(*COCOA); c.fill()
        w.append(stream)
        SCR.append(lambda c: WT(c, "SCHLÜRF – ZURÜCK!", 600, 1250, 100 * pop_in(u, cocoa_t, 0.15), rgb("E8B987"), t, sw=14))
    elif u > dough_t and u < cocoa_t:
        SCR.append(lambda c: WT(c, "WIEDER TEIG?!", 600, 1250, 110 * pop_in(u, dough_t, 0.15), DOUGH, t, sw=16))
    p = bob(x=150, y=FLOOR + 330, s=0.5, mouth="o", es=1.4, t=t, look=(1, -0.3), arm_l=0.9, arm_r=-0.9)
    w.append(lambda c: draw_bob(c, p))
    label(u, t, cocoa_t, "BEIM BÄCKER…", "DER KAKAO SPRINGT ZURÜCK!", rgb("E8B987"), b_size=92)
    return dict(world=w, ui=ui, cam=dict(z=0.92, fx=540, fy=1250))


def S4(t, u, d):
    """Herbstpark: Blätter am Boden fliegen nach oben und kleben sich an den Baum."""
    w, ui = [], []
    up_t = F(4, 0.25)
    w.append(lambda c: town(c, t, off=300))
    def grass(c):
        c.rectangle(-900, FLOOR - 40, W + 1800, 900); c.set_source_rgb(*rgb("8BCF5A")); c.fill()
        line(c, [(-900, FLOOR - 40), (W + 900, FLOOR - 40)], 6)
    w.append(grass)
    lq = prog(u, up_t, up_t + 2.2)
    w.append(lambda c: autumn_tree(c, 600, FLOOR - 20, 1.05, t, leaves=lq))
    r = random.Random(3)
    for k in range(40):
        gx = r.uniform(80, 1050); gy = FLOOR + r.uniform(-10, 120)
        tx = 600 + r.uniform(-330, 330) * 1.05; ty = FLOOR - 20 + r.uniform(-900, -440) * 1.05
        st = up_t + k * 0.05
        q = eio(prog(u, st, st + 1.0))
        if q >= 1:
            continue
        x = lerp(gx, tx, q) + 60 * math.sin(q * 6 + k); y = lerp(gy, ty, q)
        w.append(lambda c, x=x, y=y, k=k, q=q: leaf(c, x, y, 1.0, k + q * 8 + t * 3, LEAF[k % 4]))
    p = bob(x=200, y=FLOOR + 330, s=0.5, mouth="o" if u > up_t else "smile", es=1.3, t=t, look=(1, -0.8) if u > up_t else (1, 0),
            arm_l=-0.4, arm_r=-0.6 if u < up_t else 2.2)
    w.append(lambda c: draw_bob(c, p))
    if u > up_t:
        SCR.append(lambda c: WT(c, "SCHWUPP – HOCH!", 540, 760, 110 * pop_in(u, up_t, 0.15), LEAF[0], t, sw=16))
    label(u, t, up_t, "IM PARK…", "DAS LAUB FLIEGT ZURÜCK!", LEAF[2])
    return dict(world=w, ui=ui, cam=dict(z=0.8, fx=560, fy=1000))


def S5(t, u, d):
    """Opa Heinz: grau → braune Haare, Stock fliegt weg, Handstand, Bob lacht."""
    w, ui = [], []
    hair_t = F(5, 0.45); hand_t = F(5, 0.78)
    w.append(lambda c: town(c, t, off=520))
    def bench(c):
        rrect(c, 520, FLOOR + 90, 480, 40, 10); fill_out(c, WOOD, 6)
        rrect(c, 520, FLOOR - 20, 480, 40, 10); fill_out(c, WOOD, 6)
        for lx in (560, 940):
            rrect(c, lx, FLOOR + 120, 20, 120, 6); fill_out(c, GREY, 4)
    w.append(bench)
    bq = prog(u, hair_t, hair_t + 0.6)
    hq = eio(prog(u, hand_t, hand_t + 0.5))
    if hq < 0.01:
        op = bob(x=760, y=FLOOR + 330, s=0.5, body=OPA, mouth="grin" if u > hair_t else "smile", es=1.0 + 0.3 * (u > hair_t), t=t,
                 look=(-0.5, 0), arm_l=-0.3, arm_r=-0.5 if u < hair_t else 2.4)
        w.append(lambda c: draw_bob(c, op))
        w.append(lambda c: opa_hair(c, op, bq))
        w.append(lambda c: cane(c, 900, FLOOR + 330, 0.6, 0.15))
        if u > hair_t:
            ui.append(lambda c: sparkle(c, 760, 1090, 40 * eback(prog(u, hair_t, hair_t + 0.3)), 0.9))
            SCR.append(lambda c: WT(c, "BRAUNE HAARE!", 540, 760, 110 * pop_in(u, hair_t, 0.15), rgb("C98A4E"), t, sw=16))
    else:
        op = bob(x=760, s=0.5, body=OPA, mouth="grin", happy=True, t=t, arm_l=-2.9, arm_r=2.9, leg_l=-0.3 + 0.2 * math.sin(t * 8),
                 leg_r=0.3 - 0.2 * math.sin(t * 8), rot=math.pi * hq, center=True, y=lerp(FLOOR + 330 - 0.5 * 240, FLOOR + 330 - 0.5 * 360, hq))
        def opa_hs(c):
            draw_bob(c, op)
        w.append(opa_hs)
        cq = prog(u, hand_t, hand_t + 1.0)
        w.append(lambda c: cane(c, lerp(900, 1250, cq), FLOOR + 330 - 600 * math.sin(cq * math.pi), 0.6, cq * 9))
        SCR.append(lambda c: WT(c, "HANDSTAND!", 540, 760, 140 * pop_in(u, hand_t, 0.15), YEL, t, sw=18))
        ui.append(lambda c: hearts_burst(c, t, ST[5] + hand_t, 760, 1300, 5))
    p = bob(x=230, y=FLOOR + 330, s=0.5, mouth="grin" if u > hair_t else "smile", happy=u > hand_t, t=t, look=(1, 0),
            arm_l=-0.3, arm_r=0.3, sy=1 + 0.03 * math.sin(t * 30) * (u > hand_t))
    w.append(lambda c: draw_bob(c, p))
    if u > hand_t + 0.4:
        SCR.append(lambda c: WT(c, "HAHAHA!", 260, 1000, 90 * pop_in(u, hand_t + 0.4), WHITE, t, sw=14))
    label(u, t, hair_t, "OPA HEINZ…", "WIRD IMMER JÜNGER!", rgb("C98A4E"))
    return dict(world=w, ui=ui, cam=dict(z=0.88, fx=540, fy=1100))


def S6(t, u, d):
    """Abreißkalender: Blätter fliegen zurück, 18 → 17 → 16 … MORGEN = GESTERN."""
    w, ui = [], []
    flip0 = F(6, 0.3); shock = F(6, 0.68)
    w.append(lambda c: calendar_wall(c, t))
    n = int(max(0, u - flip0) / 0.7)
    day = 18 - n
    fl = (max(0, u - flip0) % 0.7) / 0.5 if u > flip0 else 0.0
    w.append(lambda c: tear_calendar(c, 380, 1000, 0.95, day, flip=min(1.0, fl) if u > flip0 else 0.0))
    if u > flip0:
        ui.append(lambda c: rev_arrow(c, 380, 1000, 320, t, 0.35, spin=-1.5))
    p = bob(x=760, y=FLOOR + 300, s=0.55, mouth="o" if u > shock else "line", es=1.0 + 0.6 * (u > shock), brow_up=35 * (u > shock), t=t,
            look=(-1, -0.4), arm_l=-2.5 if u > shock else -0.3, arm_r=2.5 if u > shock else 0.3, sx=1 + 0.03 * math.sin(t * 40) * (u > shock))
    w.append(lambda c: draw_bob(c, p))
    if u > shock:
        SCR.append(lambda c: WT(c, "MORGEN = GESTERN!", 540, 760, 120 * pop_in(u, shock, 0.15), RED, t, sw=18))
        IMPACTS.append((FA(6, 0.68), 0.5))
    label(u, t, flip0, "DOCH DANN…", "AUCH DIE TAGE LAUFEN RÜCKWÄRTS!", REV, b_size=84)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[6] + shock, 0.1)],
                cam=dict(z=lerp(0.9, 1.0, eio(prog(u, 0, d))), fx=560, fy=1050))


def S7(t, u, d):
    """Traurig: Krümel flackert durchsichtig, Foto 'vor 1 Woche', Bob weint."""
    w, ui = [], []
    fade_t = F(7, 0.35); week = F(7, 0.65)
    w.append(lambda c: room(c, t, rgb("C9D3E8"), rgb("8E7A6A"), night=0.35, win=(720, 380, 280, 320),
                            outside=lambda c: sky35(c, rgb("6B7BA8"), rgb("B8C2DD"))))
    flick = 1.0
    if u > fade_t:
        flick = clamp(0.55 + 0.35 * math.sin(t * 13) * math.sin(t * 5.3) - 0.25 * prog(u, fade_t, d))
    def pup(c):
        c.push_group(); dog(c, 640, FLOOR + 260, 0.42, t, happy=u < fade_t, look=(-0.6, 0)); c.pop_group_to_source(); c.paint_with_alpha(flick)
    w.append(pup)
    if u > fade_t:
        for k in range(3):
            ui.append(lambda c, k=k: sparkle(c, 640 + [-120, 110, 0][k], 1290 + [0, -60, -170][k], 22, flick * 0.8))
    p = bob(x=300, y=FLOOR + 320, s=0.55, mouth="frown", tears=1.0 * (u > week), tt=t, es=1.2, brow=0.8, t=t, look=(1, 0.3),
            arm_l=-0.3, arm_r=1.6 if u < fade_t else 2.3)
    w.append(lambda c: draw_bob(c, p))
    if u > week:
        def photo(c):
            c.save(); c.translate(780, 760); c.rotate(0.08); s_ = eback(prog(u, week, week + 0.3))
            c.scale(s_, s_)
            rrect(c, -160, -140, 320, 300, 10); fill_out(c, WHITE, 8)
            rrect(c, -135, -115, 270, 200, 6); c.set_source_rgb(*rgb("BFE6FF")); c.fill()
            dog(c, 0, 80, 0.2, t, happy=True)
            text_out(c, "vor 1 Woche", 0, 140, 38, OUT, sw=1)
            c.restore()
        SCR.append(photo)
    SCR.append(lambda c: WT(c, "KRÜMEL?!", 540, 1220, 110 * pop_in(u, fade_t, 0.15), TEAR, t, sw=16) if u > fade_t else None)
    label(u, t, fade_t, "OH NEIN…", "KRÜMEL VERSCHWINDET!", TEAR)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.05, 0.05, 0.2), 0.4)], cam=dict(z=0.95, fx=500, fy=1120))


def S8(t, u, d):
    """Sprint durch die Stadt zum Rathaus, Turm wächst im Hintergrund."""
    w, ui = [], []
    off = u * 1400
    w.append(lambda c: town(c, t, off=off))
    tq = eo(prog(u, 0.0, d))
    w.append(lambda c: town_hall(c, lerp(1500, 760, tq), FLOOR + 40, t, rev_hours(t, 0, 3.0, 9.0), lerp(0.4, 0.7, tq)))
    def road(c):
        c.rectangle(-900, FLOOR + 40, W + 1800, 500); c.set_source_rgb(*rgb("9C9CB0")); c.fill()
        for k in range(-4, 12):
            line(c, [(k * 200 - off % 200, FLOOR + 40), (k * 200 - off % 200 - 100, H)], 4, rgb("7C7C90"))
        line(c, [(-900, FLOOR + 40), (W + 900, FLOOR + 40)], 6)
    w.append(road)
    p = bob(x=300, y=FLOOR + 380, s=0.6, mouth="frown", brow=-0.6, es=1.0, t=t, look=(1, 0), rot=0.12)
    walk(p, t, 22, 0.7)
    w.append(lambda c: draw_bob(c, p))
    for k in range(3):
        ui.append(lambda c, k=k: puff(c, t, ST[8] + 0.2 + k * 0.6, 180, FLOOR + 370, 5, WHITE, 0.4, 80))
    ui.append(lambda c: speed_lines(c, t, 0.6, 540, 1100))
    SCR.append(lambda c: WT(c, "SCHNELL!", 540, 760, 130 * pop_in(u, 0.2, 0.15), YEL, t, sw=16))
    label(u, t, F(8, 0.4), "BOB RENNT LOS…", "ZUM RATHAUSTURM!", YEL)
    return dict(world=w, ui=ui, cam=dict(z=0.8, fx=560, fy=1000, rot=0.01 * math.sin(t * 9)))


def tower_top(c, t, hh, mm=None):
    """Nahaufnahme Turmspitze: riesiges Zifferblatt bei (540, 820) r=330, Plattform bei y=1380."""
    sky35(c, rgb("7FD0FF"), rgb("FFE8C2"))
    for k in range(4):
        cx = (k * 360 + t * 25) % 1500 - 200
        for dx, rr in ((0, 60), (60, 80), (130, 55)):
            c.new_path(); c.arc(cx + dx, 260 + k * 150, rr, 0, 2 * math.pi); c.set_source_rgba(1, 1, 1, 0.8); c.fill()
    rrect(c, -500, 360, 2080, 2400, 0); fill_out(c, STONE2, 10)
    for j in range(12):
        line(c, [(-500, 400 + j * 120), (1580, 400 + j * 120)], 3, STONE, 0.7)
    clock(c, 540, 900, 300, hh, mm, numbers=True)
    rrect(c, -500, 1380, 2080, 60, 8); fill_out(c, rgb("6B5A4A"), 8)
    for k in range(-4, 13):
        line(c, [(k * 140, 1380), (k * 140, 1260)], 10, rgb("4A3A2A"))
    line(c, [(-500, 1260), (1580, 1260)], 12, rgb("4A3A2A"))


def S9(t, u, d):
    """Ganz oben: Kevin mit Riesen-Schraubenschlüssel am Uhrwerk, grinst."""
    w, ui = [], []
    grin_t = F(9, 0.82)
    hh = rev_hours(t, 0, 2.5, 12.0)
    w.append(lambda c: tower_top(c, t, hh))
    w.append(lambda c: rev_arrow(c, 540, 900, 380, t, 0.35, spin=-1.2))
    kp = kevin(x=780, y=1380, s=0.55, mouth="grin", es=0.7, brow=-0.8, t=t, look=(-0.6, 0), arm_l=-0.4, arm_r=-2.6 + 0.3 * math.sin(t * 6),
               rage=0.2 * (u > grin_t))
    w.append(lambda c: draw_bob(c, kp))
    hx, hy = head_pos(kp)
    w.append(lambda c: wrench(c, 930, hy - 60 + 20 * math.sin(t * 6), 0.75, -0.5 + 0.25 * math.sin(t * 6)))
    if u > grin_t:
        for k in range(4):
            an = t * 3 + k * math.pi / 2
            ui.append(lambda c, an=an: star(c, 780 + math.cos(an) * 200, 900 + math.sin(an) * 60, 26, an, GOLD))
        SCR.append(lambda c: WT(c, "HEHEHE!", 760, 1530, 110 * pop_in(u, grin_t, 0.15), KEV, t, sw=16))
    else:
        SCR.append(lambda c: WT(c, "KEVIN!", 760, 1530, 120 * pop_in(u, F(9, 0.3), 0.15), KEV, t, sw=16) if u > F(9, 0.3) else None)
    label(u, t, F(9, 0.3), "GANZ OBEN…", "KEVIN DREHT DIE ZEIT ZURÜCK!", KEV, b_size=90)
    return dict(world=w, ui=ui, cam=dict(z=lerp(1.0, 0.92, eio(prog(u, 0, d))), fx=600, fy=1000))


def S10(t, u, d):
    """Kevin flüstert: Zeugnis mit Fünfen wird leer."""
    w, ui = [], []
    blank_t = F(10, 0.6)
    hh = rev_hours(t, 0, 2.5, 12.0)
    w.append(lambda c: tower_top(c, t, hh))
    kp = kevin(x=330, y=1380, s=0.6, mouth="grin", es=0.75, brow=-0.7, t=t, look=(1, -0.2), arm_l=-0.3, arm_r=-2.2)
    w.append(lambda c: draw_bob(c, kp))
    bq = prog(u, blank_t, blank_t + 0.8)
    w.append(lambda c: report_card(c, 720, 1020, 0.9, 0.08 * math.sin(t * 2), bq))
    SCR.append(lambda c: say(c, 520, 1720 - 80 - 120, ["Psst … dann wird mein", "Zeugnis wieder leer!"], pop_in(u, 0.1), tail=(-0.3, -1), size=52,
                             col=rgb("E8FFE8")) if u > 0.1 else None)
    if u > blank_t + 0.4:
        SCR.append(lambda c: WT(c, "LEER!", 720, 1250, 130 * pop_in(u, blank_t + 0.4, 0.15), YEL, t, sw=16))
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.05, 0.15, 0.05), 0.3)], cam=dict(z=0.95, fx=540, fy=1050))


def S11(t, u, d):
    """Im Uhrwerk: Bob hüpft über drehende Zahnräder, Glocke schwingt – BONG!"""
    w, ui = [], []
    bong = F(11, 0.82)
    def works(c):
        c.rectangle(-900, -900, W + 1800, H + 1800); c.set_source_rgb(*rgb("3A3048")); c.fill()
        for j in range(16):
            line(c, [(-900, j * 140), (W + 900, j * 140)], 3, rgb("4A3E5A"))
        glow(c, 540, 600, 700, (1, 0.8, 0.4), 0.25)
    w.append(works)
    gs = [(200, 1500, 230, 1), (560, 1300, 170, -1), (860, 1530, 210, 1), (330, 1000, 140, -1), (840, 1010, 160, 1)]
    for gx, gy, gr, dirn in gs:
        w.append(lambda c, gx=gx, gy=gy, gr=gr, dirn=dirn: gear(c, gx, gy, gr, dirn * t * 0.9 * 230 / gr, 12 + int(gr / 40)))
    # Glocke oben
    sw_ = 0.5 * math.sin((u - bong) * 9) * math.exp(-max(0, u - bong) * 1.2) if u > bong - 0.15 else 0.05 * math.sin(t * 3)
    def bell(c):
        c.save(); c.translate(540, 520); c.rotate(sw_)
        line(c, [(0, -200), (0, 0)], 14)
        c.new_path(); c.move_to(-170, 330); c.curve_to(-160, 40, -110, 0, 0, 0); c.curve_to(110, 0, 160, 40, 170, 330); c.close_path(); fill_out(c, GOLD, 9)
        rrect(c, -200, 310, 400, 40, 18); fill_out(c, BRASS, 7)
        c.new_path(); c.arc(30 * math.sin(sw_ * 3), 390, 34, 0, 2 * math.pi); fill_out(c, BRASS2, 6)
        c.restore()
    w.append(bell)
    # Bob springt von Rad zu Rad
    path = [(200, 1500 - 230), (560, 1300 - 170), (860, 1530 - 210), (840, 1010 - 160)]
    seg = min(2.999, prog(u, 0.1, bong) * 3)
    i0 = int(seg); q = seg - i0
    (x0, y0), (x1, y1) = path[i0], path[i0 + 1]
    bx = lerp(x0, x1, eio(q)); by = lerp(y0, y1, eio(q)) - 260 * math.sin(q * math.pi)
    p = bob(x=bx, y=by, s=0.42, mouth="o" if u > bong else "grin", es=1.0 + 0.5 * (u > bong), brow=-0.4 if u < bong else None, t=t, look=(1, -0.3),
            arm_l=-2.6 if u > bong else -2.0, arm_r=2.6 if u > bong else 1.0, leg_l=0.5 * math.sin(q * math.pi), leg_r=-0.5 * math.sin(q * math.pi))
    w.append(lambda c: draw_bob(c, p))
    if u > bong:
        SCR.append(lambda c: WT(c, "BONG!", 540, 760, 200 * pop_in(u, bong, 0.12), GOLD, t, sw=20))
        IMPACTS.append((FA(11, 0.82), 0.9))
        for k in range(3):
            rr = 200 + 260 * ((u - bong) * 1.5 + k / 3) % 1 * 3
            ui.append(lambda c, rr=rr: (c.new_path(), c.arc(540, 900, rr, 0, 2 * math.pi), c.set_source_rgba(1, 0.9, 0.5, max(0, 0.6 - rr / 1200)),
                                        c.set_line_width(14), c.stroke()))
    else:
        SCR.append(lambda c: WT(c, "HOPP! HOPP!", 540, 760, 110 * pop_in(u, 0.2, 0.15), YEL, t, sw=16))
    label(u, t, -1, "", "IM UHRWERK!", GOLD)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[11] + bong, 0.12, (1, 0.95, 0.7))], cam=dict(z=0.9, fx=540, fy=1100))


def S12(t, u, d):
    """Bob hängt am großen Minutenzeiger und stemmt sich dagegen – Schweiß, Zittern."""
    w, ui = [], []
    push = F(12, 0.45)
    # Minutenzeiger zuckt zwischen rückwärts und stehen
    mm = 40 - 6 * prog(u, 0, push) + 1.2 * math.sin(t * 30) * (u > push)
    w.append(lambda c: tower_top(c, t, 9.6, mm))
    ma = mm / 60 * 2 * math.pi
    hx_, hy_ = 540 + math.sin(ma) * 300 * 0.7, 900 - math.cos(ma) * 300 * 0.7
    p = bob(x=hx_ + 70, y=hy_ + 380, s=0.5, mouth="frown", brow=-0.8, es=0.9, rage=0.5 * prog(u, push, d), t=t, look=(-1, -0.5),
            arm_l=-2.9, arm_r=-2.6, sx=1 + 0.03 * math.sin(t * 45) * (u > push), leg_l=-0.3, leg_r=0.4)
    w.append(lambda c: draw_bob(c, p))
    kp = kevin(x=900, y=1380, s=0.45, mouth="o" if u > push else "grin", es=1.0 + 0.4 * (u > push), brow=0.3 if u > push else -0.7, t=t, look=(-1, -0.4),
               arm_l=-0.3, arm_r=0.3)
    w.append(lambda c: draw_bob(c, kp))
    w.append(lambda c: wrench(c, 990, 1320, 0.6, 0.4))
    if u > push:
        for k in range(3):
            ph = (t * 1.5 + k / 3) % 1
            ui.append(lambda c, k=k, ph=ph: (c.new_path(), c.arc(hx_ + 70 + (k - 1) * 90 + 40 * ph * (k - 1), hy_ - 50 + ph * 120, 14, 0, 2 * math.pi),
                                             c.set_source_rgba(*TEAR, 1 - ph), c.fill()))
        SCR.append(lambda c: WT(c, "HNNNNGH!", 540, 1560, 130 * pop_in(u, push, 0.15), RED, t, sw=18))
    label(u, t, push, "ER PACKT DEN ZEIGER…", "", RED)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.92, 1.05, eio(prog(u, 0, d))), fx=lerp(540, hx_, 0.4), fy=lerp(1000, 950, prog(u, 0, d)),
                                       rot=0.01 * math.sin(t * 40) * (u > push)))


def S13(t, u, d):
    """KNACK! Uhr läuft vorwärts (grüner Pfeil), Krümel springt Bob in die Arme, Herzen."""
    w, ui = [], []
    jump = F(13, 0.65)
    mm = 34 + max(0, u - 0.3) * 6
    w.append(lambda c: tower_top(c, t, 9.6 + max(0, u - 0.3) * 0.1, mm))
    w.append(lambda c: rev_arrow(c, 540, 900, 380, -t, 0.45, col=rgb("7CFF8A"), spin=-1.5) if u > 0.4 else None)
    p = bob(x=480, y=1380, s=0.55, mouth="grin", happy=u > jump + 0.3, t=t, look=(1, 0), arm_l=-2.5 if u < jump else -1.2, arm_r=2.5 if u < jump else 1.2)
    w.append(lambda c: draw_bob(c, p))
    hx, hy = head_pos(p)
    jq = eo(prog(u, jump - 0.5, jump))
    def pup(c):
        x = lerp(1100, hx + 40, jq); y = lerp(1380, hy + 260, jq) - 260 * math.sin(jq * math.pi)
        dog(c, x, y, 0.3, t, happy=True, wag=2.0)
    if u > jump - 0.5:
        w.append(pup)
    if u > jump:
        ui.append(lambda c: hearts_burst(c, t, ST[13] + jump, hx, hy + 100, 10))
        SCR.append(lambda c: WT(c, "KRÜMEL!", 540, 1560, 130 * pop_in(u, jump, 0.15), PINK, t, sw=16))
    SCR.append(lambda c: WT(c, "KNACK!", 540, 760, 200 * pop_in(u, 0.0, 0.12), YEL, t, sw=20) if u < jump else None)
    label(u, t, 0.4, "", "TICK, TACK – RICHTIG HERUM!", rgb("7CFF8A"), b_size=90)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[13] + 0.05, 0.2)], cam=dict(z=0.92, fx=540, fy=1000))


def S14(t, u, d):
    """Stadt läuft wieder vorwärts: Bus fährt richtig, Leute laufen vorwärts, Bob wischt sich die Stirn – PUH."""
    w, ui = [], []
    puh = F(14, 0.78)
    w.append(lambda c: town(c, t, off=u * 120))
    w.append(lambda c: town_hall(c, 880, FLOOR - 60, t, 10.0 + t * 0.05, 0.5))
    def road(c):
        c.rectangle(-900, FLOOR - 40, W + 1800, 500); c.set_source_rgb(*rgb("5A5A6E")); c.fill()
        for k in range(-4, 12):
            rrect(c, k * 260 - (u * 300) % 260, FLOOR + 110, 140, 22, 8); c.set_source_rgb(*WHITE); c.fill()
        line(c, [(-900, FLOOR - 40), (W + 900, FLOOR - 40)], 6)
    w.append(road)
    bx = lerp(-300, 1300, prog(u, 0.0, d))
    w.append(lambda c: bus(c, bx, FLOOR + 80, 1.0, 0.0, t, empty=False))
    for k in range(4):
        px = lerp(-150, 1250, (u * 0.18 + k * 0.27) % 1)
        pp = bob(x=px, y=FLOOR + 420, s=0.38, body=[LENA, TOM, ALI, MIA][k], mouth="grin", happy=True, t=t + k, look=(1, 0))
        walk(pp, t + k, 12, 0.4)
        w.append(lambda c, pp=pp: draw_bob(c, pp))
    p = bob(x=200, y=FLOOR + 330, s=0.52, mouth="smile" if u < puh else "o", ma=0.8, happy=u > puh + 0.4, t=t, arm_l=-0.3,
            arm_r=2.8 if u > puh else 0.3, head_rot=0.1 * (u > puh))
    w.append(lambda c: draw_bob(c, p))
    w.append(lambda c: dog(c, 380, FLOOR + 360, 0.28, t, happy=True, wag=2.0))
    for k, (cx, cy) in enumerate(((150, 700), (930, 700))):
        ui.append(lambda c, cx=cx, cy=cy, k=k: clock(c, cx, cy, 75, 3 + t * (1 + k)))
    if u > puh:
        SCR.append(lambda c: WT(c, "PUH!", 540, 760, 180 * pop_in(u, puh, 0.15), WHITE, t, sw=18))
        ui.append(lambda c: sparkle(c, 290, 1080, 30, 0.8))
    else:
        SCR.append(lambda c: WT(c, "VORWÄRTS!", 540, 760, 120 * pop_in(u, 0.2, 0.15), rgb("7CFF8A"), t, sw=16))
    label(u, t, puh, "ALLES WIEDER NORMAL…", "PUH – GESCHAFFT!", YEL)
    return dict(world=w, ui=ui, cam=dict(z=0.82, fx=540, fy=1150))


def S15(t, u, d):
    """TWIST: Bad, Bob putzt Zähne, Spiegelbild läuft rückwärts aus dem Spiegel."""
    w, ui = [], []
    look_t = F(15, 0.42); rev_t = F(15, 0.62)
    w.append(lambda c: bath2(c, t))
    mx, my, mw, mh = 600, 520, 520, 600
    def refl(c):
        c.rectangle(mx - mw / 2, my, mw, mh); c.set_source_rgb(*rgb("CFEFFF")); c.fill()
        c.rectangle(mx - mw / 2, my, mw, mh); c.set_source_rgba(*rgb("BEE7E8"), 0.5); c.fill()
        q = eio(prog(u, rev_t, d))
        rp = bob(x=600 + 30 * q, y=1330 - 280 * q, s=0.55 * (1 - 0.45 * q), mouth="grin" if u > rev_t else "smile", t=t,
                 look=(0, 0) if u < rev_t else (0.3, 0), arm_l=-0.3, arm_r=2.5 if u < rev_t else -0.2 + 0.4 * math.sin(t * 6), mirror=True)
        if u > rev_t:
            walk(rp, -t, 10, 0.4); rp["arm_r"] = 2.6
        draw_bob(c, rp)
    w.append(lambda c: wall_mirror(c, mx, my, mw, mh, inner=refl))
    # echter Bob von hinten-ish (vorn, mit Zahnbürste)
    sc = u > rev_t + 0.2
    p = bob(x=230, y=FLOOR + 300, s=0.62, mouth="o" if sc else "smile", es=1.0 + 0.6 * sc, brow_up=35 * sc, t=t, look=(1, -0.6) if u > look_t else (1, 0),
            arm_l=-0.3, arm_r=2.5 if not sc else 0.4)
    w.append(lambda c: draw_bob(c, p))
    if not sc:
        hx, hy = head_pos(p)
        w.append(lambda c: (line(c, [(hx + 60, hy + 80), (hx + 160, hy + 10)], 14, BLUE), rrect(c, hx + 140, hy - 20, 40, 30, 8), fill_out(c, WHITE, 4)))
        SCR.append(lambda c: WT(c, "SCHRUBB, SCHRUBB …", 540, 1250, 90 * pop_in(u, 0.2), WHITE, t, sw=14))
    if u > rev_t:
        ui.append(lambda c: rev_arrow(c, 920, 640, 90, t, 0.9))
    if sc:
        SCR.append(lambda c: WT(c, "?!", 230, 1000, 200 * pop_in(u, rev_t + 0.2, 0.15), RED, t, sw=20))
        IMPACTS.append((FA(15, 0.62) + 0.2, 0.6))
    if u > rev_t + 1.2:
        SCR.append(lambda c: say(c, 860, 1250, ["Tschüss!"], pop_in(u, rev_t + 1.2), tail=(-0.3, -1), size=60))
    label(u, t, rev_t, "AM NÄCHSTEN MORGEN…", "DAS SPIEGELBILD LÄUFT RÜCKWÄRTS!", REV, b_size=80)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[15] + rev_t + 0.2, 0.12)],
                cam=dict(z=lerp(0.92, 1.05, eio(prog(u, look_t, rev_t + 0.5))), fx=lerp(540, 580, eio(prog(u, look_t, rev_t + 0.5))), fy=lerp(1100, 1020, eio(prog(u, look_t, rev_t + 0.5)))))


def S16(t, u, d):
    schreib = F(16, 0.45)
    folge = F(16, 0.8)
    w = [lambda c: town(c, t, night=0.3, off=80)]
    kq = prog(u, 0, 0.3)

    def endcard(c):
        c.set_source_rgba(0.03, 0.08, 0.2, 0.55 * kq); c.paint()
        s1 = max(0.001, eback(prog(u, 0.05, 0.35)))
        text_out(c, "Welche", 540, 420, 80 * s1, WHITE, sw=14)
        text_out(c, "UHR", 540, 545, 130 * s1, REV, sw=14)
        text_out(c, "würdest DU zurückdrehen?", 540, 665, 70 * s1, YEL, sw=14)
        s2 = max(0.001, eback(prog(u, 0.4, 0.7)))
        clock(c, 790, 1050, 150 * s2, rev_hours(t, 0, 4.0, 6.0), numbers=True)
        rev_arrow(c, 790, 1050, 200 * s2, t, 0.8)
        pb = bob(x=320, y=1300, s=0.42 * s2, mouth="grin", happy=True, arm_l=-2.6, arm_r=2.6, t=t)
        draw_bob(c, pb)
        text_out(c, "Schreib's in die Kommentare!", 540, 1430, 56 * max(0.001, eback(prog(u, schreib, schreib + 0.3))), YEL)
        s4 = max(0.001, eback(prog(u, folge, folge + 0.3)))
        pul = 1 + 0.06 * math.sin(max(0, u - folge - 0.3) * 8)
        c.save(); c.translate(540, 1570); c.scale(s4 * pul, s4 * pul)
        rrect(c, -330, -75, 660, 150, 75); fill_out(c, RED, 8)
        c.restore()
        text_out(c, "+ Folge Bob", 540, 1595, 72 * s4 * pul, WHITE, sw=10)
    return dict(world=w, ui=[], cam=dict(z=0.9, fx=540, fy=960), post=[endcard])


FNS = [S0, S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16]
BASE_IMPACTS = [(FA(13, 0.0) + 0.05, 0.8)]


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
        os.makedirs("stills56", exist_ok=True)
        for ts in sys.argv[2:]:
            render_png(float(ts), f"stills56/f_{float(ts):05.2f}.png")
    elif sys.argv[1] == "st":
        print(ST, DUR)
    elif sys.argv[1] == "sheet":
        os.makedirs("stills56", exist_ok=True)
        ts = []
        for i in range(len(FNS)):
            for f in (0.3, 0.85):
                ts.append(round(ST[i] + f * (ST[i + 1] - ST[i]), 2))
        for tt in ts:
            render_png(tt, f"stills56/s_{tt:06.2f}.png")
        print(" ".join(f"stills56/s_{tt:06.2f}.png" for tt in ts))
    else:
        render_range(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
