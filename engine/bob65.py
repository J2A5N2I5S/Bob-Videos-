#!/usr/bin/env python3
"""Was wäre, wenn jeder Geburtstagswunsch sofort wahr wird – aber nur für den, der neben dir steht? (>60 s)

Neu: Geburtstags-Wohnzimmer mit Punkte-Tapete, Wimpelkette, Banner „ALLES GUTE, BOB!“, Luftballons,
Geschenkestapel und Fenster mit Gartenzaun; Tisch mit Tischdecke + Geburtstagstorte mit 10 Kerzen
(einzeln auspustbar), Partyhüte, Rennrad mit Schleife, Opa Heinz kopfüber im Riesen-Blumentopf,
Welpe leckt Mia, Postbote mit Tasche + Sonnenhut tanzt am Fenster vorbei, Kevins leerer Geldsack (€),
Puste-Windstoß, Frost-Erstarren, Tortenstück auf Teller, Disco-Lichter, Kevins grüne Geburtstagsparty.
Twist: Eine Woche später pustet Kevin – und Bob bekommt das knallrote Rennrad."""
import sys, os, math, random, subprocess
import cairo
import bob as B
from bob import (W, H, FPS, FLOOR, rgb, clamp, lerp, prog, eo, ei, eio, eback, bob, walk, draw_bob,
                 sparkle, heart, text_out, rrect, fill_out, line, background, head_pos, hearts_burst,
                 star, OUT, WHITE, YEL, GOLD, GREEN, GREY, RED, BLUE, PINK, FONT)
from bob12 import vignette
from bob13 import flash
from bob14 import say, pop_in, wobble_text, dog
from bob25 import lerp_c
from bob35 import puff
from bob41 import speed_lines
from bob44 import glow
from bob60 import kevin, lena, mia, tom, ali, hand, bulb, KEV, WOOD, WOOD2
from bob62 import confetti, thought
from bob37 import bicycle
from bob56 import opa_hair, OPA
from bob63 import flowerpot
from bob59 import burst, FWC

try:
    from vo65_segments import SEGS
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
    return VO_DELAY + (v - SEGS[i][0])


def VA(i, v):
    return ST[i] + V(i, v)


def D(p):
    return lambda c: draw_bob(c, p)


COLS = [RED, YEL, BLUE, GREEN, PINK, rgb("FF9F43"), rgb("4ECDC4"), rgb("C7B5FF")]
POSTBLUE = rgb("2E5EAA")
SACK = rgb("A8794A")


# ------------------------------------------------------------------ Requisiten
def rays_bg(c, t, c1=rgb("FF7AA8"), c2=rgb("FF9DC0")):
    c.rectangle(-3000, -3000, W + 6000, H + 6000); c.set_source_rgb(*c1); c.fill()
    cx, cy = 540, 1000
    for k in range(18):
        a0 = k * 2 * math.pi / 18 + t * 0.25
        c.new_path(); c.move_to(cx, cy)
        c.line_to(cx + math.cos(a0) * 4000, cy + math.sin(a0) * 4000)
        c.line_to(cx + math.cos(a0 + 0.17) * 4000, cy + math.sin(a0 + 0.17) * 4000); c.close_path()
        c.set_source_rgb(*c2); c.fill()
    glow(c, cx, cy, 700, (1, 0.95, 0.8), 0.35)


def balloon(c, x, y, s, col, t, k=0):
    c.save(); c.translate(x + 14 * math.sin(t * 1.4 + k), y + 10 * math.sin(t * 1.1 + k * 2)); c.scale(s, s)
    c.new_path(); c.move_to(0, 75)
    for j in range(6):
        c.line_to(12 * math.sin(t * 3 + j + k), 75 + j * 40)
    c.set_source_rgb(*OUT); c.set_line_width(3); c.stroke()
    c.new_path(); c.save(); c.scale(0.85, 1); c.arc(0, 0, 75, 0, 2 * math.pi); c.restore(); fill_out(c, col, 6)
    c.new_path(); c.move_to(-10, 72); c.line_to(10, 72); c.line_to(0, 86); c.close_path(); fill_out(c, col, 4)
    c.new_path(); c.save(); c.translate(-22, -28); c.scale(0.6, 1); c.arc(0, 0, 16, 0, 2 * math.pi); c.restore(); c.set_source_rgba(1, 1, 1, 0.55); c.fill()
    c.restore()


def bunting(c, t, y=230, x0=-500, x1=1600, sag=110, seed=0):
    pts = [(lerp(x0, x1, q), y + sag * math.sin(q * math.pi) + 6 * math.sin(t * 2 + q * 6)) for q in [k / 30 for k in range(31)]]
    line(c, pts, 5)
    for k in range(1, 30, 2):
        (x, yy) = pts[k]
        c.new_path(); c.move_to(x - 30, yy); c.line_to(x + 30, yy); c.line_to(x, yy + 64 + 6 * math.sin(t * 5 + k)); c.close_path()
        fill_out(c, COLS[(k + seed) % 6], 4)


def giftbox(c, x, base, w, h, col, rib=YEL):
    rrect(c, x - w / 2, base - h, w, h, 8); fill_out(c, col, 6)
    c.rectangle(x - 12, base - h, 24, h); c.set_source_rgb(*rib); c.fill()
    rrect(c, x - w / 2 - 10, base - h - 26, w + 20, 34, 8); fill_out(c, col, 6)
    c.rectangle(x - 12, base - h - 26, 24, 34); c.set_source_rgb(*rib); c.fill()
    for sg in (-1, 1):
        c.new_path(); c.save(); c.translate(x + sg * 26, base - h - 44); c.rotate(sg * 0.5); c.scale(30, 16); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore()
        fill_out(c, rib, 4)


def party_room(c, t, wall=rgb("FFE4F0"), dots=rgb("FFB3D1"), banner="ALLES GUTE, BOB!", ban_col=RED, window=None, dim=0.0, seed=0):
    """Party-Wohnzimmer. window(c) zeichnet etwas ins Fenster (Weltkoords, Fenster 640..990 x 470..900)."""
    c.rectangle(-3000, -3000, W + 6000, FLOOR + 3000); c.set_source_rgb(*wall); c.fill()
    for i in range(-20, 30):
        for j in range(-20, 14):
            c.new_path(); c.arc(i * 110 + (j % 2) * 55, j * 110, 14, 0, 2 * math.pi); c.set_source_rgb(*dots); c.fill()
    # Fenster
    c.save(); rrect(c, 650, 480, 330, 410, 14); c.clip()
    g = cairo.LinearGradient(0, 480, 0, 890); g.add_color_stop_rgb(0, 0.55, 0.82, 1); g.add_color_stop_rgb(1, 0.85, 0.95, 1)
    c.rectangle(600, 450, 420, 480); c.set_source(g); c.fill()
    c.new_path(); c.arc(920, 560, 45, 0, 2 * math.pi); c.set_source_rgb(*YEL); c.fill()
    c.rectangle(600, 800, 420, 200); c.set_source_rgb(*rgb("6FC46A")); c.fill()
    for k in range(9):
        rrect(c, 650 + k * 42, 740, 24, 90, 6); fill_out(c, WHITE, 4)
    line(c, [(640, 770), (1000, 770)], 8, WHITE)
    if window:
        window(c)
    c.restore()
    rrect(c, 650, 480, 330, 410, 14); c.set_source_rgb(*OUT); c.set_line_width(12); c.stroke()
    rrect(c, 650, 480, 330, 410, 14); c.set_source_rgb(*WHITE); c.set_line_width(6); c.stroke()
    line(c, [(815, 480), (815, 890)], 8, WHITE); line(c, [(650, 685), (980, 685)], 8, WHITE)
    rrect(c, 630, 890, 370, 26, 8); fill_out(c, WHITE, 6)
    # Banner
    rrect(c, 40, 840, 540, 120, 22); fill_out(c, WHITE, 8)
    line(c, [(40, 850), (110, 700)], 4); line(c, [(580, 850), (510, 700)], 4)
    text_out(c, banner, 310, 920, 54 if len(banner) < 17 else 48, ban_col, sw=0)
    bunting(c, t, 230, seed=seed)
    bunting(c, t + 1, 380, -800, 260, 60, seed + 2)
    # Ballons
    for k, (bx, by, col) in enumerate(((60, 760, RED), (170, 700, BLUE), (1060, 660, GREEN), (1150, 760, YEL), (-90, 700, PINK))):
        balloon(c, bx, by, 0.9, col, t, k)
    # Boden + Teppich
    c.rectangle(-3000, FLOOR, W + 6000, 3000); c.set_source_rgb(*rgb("C98E5A")); c.fill()
    for k in range(-20, 30):
        line(c, [(k * 160, FLOOR), (k * 160 - 300, FLOOR + 900)], 4, rgb("A8734A"))
    line(c, [(-3000, FLOOR), (W + 3000, FLOOR)], 7)
    c.new_path(); c.save(); c.translate(540, FLOOR + 200); c.scale(600, 110); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); fill_out(c, rgb("8FD3C9"), 7)
    # Geschenke
    giftbox(c, -120, FLOOR, 150, 120, BLUE, YEL); giftbox(c, 20, FLOOR, 110, 90, PINK, WHITE); giftbox(c, -60, FLOOR - 146, 100, 80, GREEN, RED)
    if dim > 0:
        c.rectangle(-4000, -4000, 10000, 10000); c.set_source_rgba(0.08, 0.04, 0.18, 0.55 * dim); c.fill()


def cloth_table(c, x, top, w=760, col=rgb("FFFFFF"), trim=rgb("FFC2DA")):
    rrect(c, x - w / 2, top, w, 40, 10); fill_out(c, col, 7)
    c.rectangle(x - w / 2 + 6, top + 36, w - 12, FLOOR + 30 - top - 36); c.set_source_rgb(*col); c.fill()
    line(c, [(x - w / 2 + 6, top + 36), (x - w / 2 + 6, FLOOR + 30)], 7); line(c, [(x + w / 2 - 6, top + 36), (x + w / 2 - 6, FLOOR + 30)], 7)
    c.save(); c.rectangle(x - w / 2, top + 36, w, 80); c.clip()
    for k in range(int(w / 80) + 1):
        c.new_path(); c.arc(x - w / 2 + k * 80 + 40, top + 40, 40, 0, math.pi); c.set_source_rgb(*trim); c.fill()
    c.restore()
    line(c, [(x - w / 2 + 6, FLOOR + 30), (x + w / 2 - 6, FLOOR + 30)], 7)


def flame(c, x, y, s, t, k=0, a=1.0):
    fl = 1 + 0.18 * math.sin(t * 19 + k * 1.7)
    glow(c, x, y - 6 * s, 55 * s, (1, 0.8, 0.3), 0.7 * a)
    c.new_path(); c.save(); c.translate(x + 2 * math.sin(t * 13 + k), y); c.scale(15 * s, 26 * s * fl); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore()
    c.set_source_rgba(1, 0.65, 0.1, a); c.fill()
    c.new_path(); c.save(); c.translate(x, y + 6 * s); c.scale(7 * s, 12 * s * fl); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore()
    c.set_source_rgba(1, 0.95, 0.6, a); c.fill()


def smoke(c, x, y, u, t0, s=1.0):
    d = u - t0
    if d < 0 or d > 1.6:
        return
    for k in range(4):
        q = clamp((d - k * 0.12) / 1.3)
        if q <= 0:
            continue
        c.new_path(); c.arc(x + 18 * math.sin(q * 7 + k) * s, y - q * 150 * s, (8 + 18 * q) * s, 0, 2 * math.pi)
        c.set_source_rgba(0.8, 0.8, 0.85, 0.6 * (1 - q)); c.fill()


def bday_cake(c, x, top, s, t, lit, u=0.0, outs=None, col1=rgb("FF8FB8"), col2=rgb("FFF3E0")):
    """Torte, steht auf y=top. lit = Liste bool pro Kerze; outs = Liste Auspust-Zeitpunkte (lokal) für Rauch."""
    c.save(); c.translate(x, top); c.scale(s, s)
    rrect(c, -200, -150, 400, 150, 26); fill_out(c, col1, 8)
    rrect(c, -150, -265, 300, 125, 22); fill_out(c, col2, 8)
    c.new_path(); c.move_to(-150, -235)
    for k in range(8):
        xx = -150 + k * 37.5
        c.curve_to(xx + 5, -195, xx + 32, -195, xx + 37.5, -235)
    c.line_to(150, -265); c.line_to(-150, -265); c.close_path(); c.set_source_rgb(*rgb("C0392B")); c.fill()
    for k in range(9):
        c.new_path(); c.arc(-160 + k * 40, -80 + 15 * (k % 2), 10, 0, 2 * math.pi); c.set_source_rgb(*COLS[k % 6]); c.fill()
    text_out(c, "10", 0, -30, 70, WHITE, sw=8)
    n = len(lit)
    for k in range(n):
        cx = -125 + k * 250 / max(1, n - 1) if n > 1 else 0
        rrect(c, cx - 9, -335, 18, 72, 5); fill_out(c, COLS[k % 8], 4)
        if lit[k]:
            flame(c, cx, -355, 1.0, t, k)
        elif outs and outs[k] is not None:
            smoke(c, cx, -345, u, outs[k], 1.0)
    c.restore()


def party_hat(c, p, col=BLUE, col2=YEL, tilt=0.15):
    hx, hy = head_pos(p); s = p["s"]
    c.save(); c.translate(hx + 20 * s * (-1 if p["mirror"] else 1), hy - 125 * s); c.rotate(tilt * (-1 if p["mirror"] else 1)); c.scale(s, s)
    c.new_path(); c.move_to(-75, 0); c.line_to(0, -210); c.line_to(75, 0); c.close_path(); fill_out(c, col, 7)
    for k in range(3):
        c.new_path(); c.arc(-30 + k * 30, -40 - k * 55, 11, 0, 2 * math.pi); c.set_source_rgb(*col2); c.fill()
    c.new_path(); c.arc(0, -215, 24, 0, 2 * math.pi); fill_out(c, col2, 5)
    c.restore()


def opa(**kw):
    d = dict(body=OPA); d.update(kw); return bob(**d)


def draw_opa(c, p, hat=True):
    draw_bob(c, p); opa_hair(c, p, 0.0, True)
    if hat:
        party_hat(c, p, GREEN, WHITE)


def bow(c, x, y, s, t):
    c.save(); c.translate(x, y); c.scale(s, s); c.rotate(0.08 * math.sin(t * 4))
    for sg in (-1, 1):
        c.new_path(); c.move_to(0, 0); c.curve_to(sg * 90, -90, sg * 140, 30, 0, 0); fill_out(c, GOLD, 6)
        line(c, [(0, 0), (sg * 50, 90)], 14, GOLD)
    c.new_path(); c.arc(0, 0, 22, 0, 2 * math.pi); fill_out(c, rgb("F0B800"), 5)
    c.restore()


def big_pot(c, x, base, s, t):
    c.save(); c.translate(x, base); c.scale(s, s)
    c.new_path(); c.move_to(-170, -260); c.line_to(170, -260); c.line_to(125, 0); c.line_to(-125, 0); c.close_path(); fill_out(c, rgb("D2693C"), 8)
    rrect(c, -190, -290, 380, 60, 12); fill_out(c, rgb("B85A30"), 7)
    c.new_path(); c.save(); c.translate(0, -290); c.scale(175, 24); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); c.set_source_rgb(*rgb("5B3A22")); c.fill()
    c.restore()


def pot_leaves(c, x, base, s, t, k=0.0):
    c.save(); c.translate(x, base - 290 * s); c.scale(s, s)
    for j in range(7):
        an = -math.pi / 2 + (j - 3) * 0.42 + 0.06 * math.sin(t * 3 + j) + k * 0.3 * math.sin(t * 20 + j)
        L = 230 + 40 * (j % 2)
        c.new_path(); c.save(); c.rotate(an); c.translate(L / 2, 0); c.scale(L / 2, 34); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore()
        fill_out(c, rgb("3FA35A") if j % 2 else rgb("5CC46A"), 5)
    c.restore()


def puppy(c, x, y, s, t, lick=0.0, dirn=-1):
    dog(c, x, y, s, t, look=(dirn * 0.6, -0.3), happy=True, wag=1.5)
    if lick > 0.01:
        hy = y - 330 * s
        c.save(); c.translate(x + dirn * 20 * s, hy + 70 * s); c.rotate(dirn * (0.9 - 0.5 * lick))
        c.new_path(); c.save(); c.scale(26 * s, (40 + 60 * lick) * s); c.arc(0, 1, 1, 0, math.pi * 2); c.restore(); fill_out(c, rgb("FF7FA0"), 5 * s / 0.3)
        c.restore()


def postman(c, p, hat=0.0, t=0.0):
    draw_bob(c, p)
    hx, hy = head_pos(p); s = p["s"]
    # Tasche
    bx, by = p["x"] + 60 * s, p["y"] - 260 * s
    line(c, [(hx - 60 * s, hy + 120 * s), (bx + 40 * s, by - 20 * s)], 10 * s / 0.4, rgb("8B5A2B"))
    rrect(c, bx - 20 * s, by - 30 * s, 150 * s, 120 * s, 16 * s); fill_out(c, YEL, 6 * s / 0.4)
    rrect(c, bx - 20 * s, by - 30 * s, 150 * s, 40 * s, 12 * s); fill_out(c, rgb("F0B800"), 5 * s / 0.4)
    if hat < 0.5:
        # Mütze
        rrect(c, hx - 120 * s, hy - 175 * s, 240 * s, 70 * s, 20 * s); fill_out(c, POSTBLUE, 7 * s / 0.4)
        c.new_path(); c.save(); c.translate(hx + 60 * s, hy - 105 * s); c.scale(110 * s, 22 * s); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); fill_out(c, rgb("1B3A70"), 6 * s / 0.4)
        c.new_path(); c.arc(hx, hy - 145 * s, 16 * s, 0, 2 * math.pi); c.set_source_rgb(*YEL); c.fill()
    else:
        sunhat(c, hx, hy - 120 * s, s * eback(clamp((hat - 0.5) * 2)), t)


def sunhat(c, x, y, s, t):
    if s <= 0.01:
        return
    c.save(); c.translate(x, y); c.rotate(0.1 * math.sin(t * 6)); c.scale(s, s)
    c.new_path(); c.save(); c.scale(230, 50); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); fill_out(c, rgb("F6D776"), 7)
    c.new_path(); c.arc(0, -10, 115, math.pi, 2 * math.pi); c.close_path(); fill_out(c, rgb("F6D776"), 7)
    rrect(c, -115, -40, 230, 30, 8); fill_out(c, RED, 5)
    for k in range(3):
        c.new_path(); c.arc(60 + k * 20, -60 - k * 14, 16, 0, 2 * math.pi); fill_out(c, [PINK, YEL, BLUE][k], 3)
    c.restore()


def letter(c, x, y, s, rot):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    rrect(c, -60, -40, 120, 80, 6); fill_out(c, WHITE, 5)
    line(c, [(-58, -38), (0, 8), (58, -38)], 4)
    c.rectangle(30, -30, 20, 20); c.set_source_rgb(*RED); c.fill()
    c.restore()


def money_sack(c, x, y, s, t, open_k=1.0, rot=0.0, empty=True):
    """y = Boden des Sacks."""
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    c.new_path(); c.move_to(-90, -250); c.curve_to(-230, -180, -230, 0, -100, 0); c.line_to(100, 0); c.curve_to(230, 0, 230, -180, 90, -250); c.close_path()
    fill_out(c, SACK, 8)
    # Öffnung
    ow = lerp(60, 130, open_k)
    c.new_path(); c.save(); c.translate(0, -255); c.scale(ow, 28 + 20 * open_k); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); fill_out(c, rgb("8A6038"), 7)
    if open_k > 0.3:
        c.new_path(); c.save(); c.translate(0, -250); c.scale(ow * 0.8, (28 + 20 * open_k) * 0.6); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); c.set_source_rgb(*rgb("2A1A10")); c.fill()
    line(c, [(-90, -225), (90, -225)], 12, rgb("6B4A2A"))
    text_out(c, "€", 0, -55, 160, GOLD, sw=10)
    c.restore()


def cake_slice(c, x, y, s, t):
    c.save(); c.translate(x, y); c.scale(s, s)
    c.new_path(); c.save(); c.scale(130, 30); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); fill_out(c, WHITE, 6)
    c.new_path(); c.move_to(-90, -10); c.line_to(90, -10); c.line_to(60, -130); c.line_to(-90, -130); c.close_path(); fill_out(c, rgb("FF8FB8"), 6)
    c.rectangle(-88, -80, 166, 18); c.set_source_rgb(*rgb("FFF3E0")); c.fill()
    c.new_path(); c.move_to(-95, -130); c.line_to(65, -130); c.line_to(60, -150); c.line_to(-95, -150); c.close_path(); fill_out(c, rgb("C0392B"), 5)
    c.new_path(); c.arc(-20, -170, 22, 0, 2 * math.pi); fill_out(c, RED, 5)
    c.restore()


def blow_wind(c, x0, y0, dirn, u, t0, L=500, a=1.0):
    q = prog(u, t0, t0 + 0.7)
    if q <= 0 or q >= 1:
        return
    for k in range(6):
        yy = y0 + (k - 2.5) * 22
        xa = x0 + dirn * L * max(0, q - 0.1 * k)
        xb = x0 + dirn * L * min(1, q + 0.25 - 0.05 * k)
        c.new_path(); c.move_to(xa, yy)
        c.curve_to(lerp(xa, xb, 0.3), yy - 14, lerp(xa, xb, 0.7), yy + 14, xb, yy)
        c.set_source_rgba(1, 1, 1, 0.85 * a * (1 - q)); c.set_line_width(9); c.stroke()


def disco(c, t, a=1.0):
    for k in range(8):
        an = t * 0.8 + k * math.pi / 4
        x = 540 + math.cos(an) * 500; y = 900 + math.sin(an * 1.3) * 400
        col = COLS[k % 8]
        c.new_path(); c.arc(x, y, 160, 0, 2 * math.pi); c.set_source_rgba(*col, 0.22 * a); c.fill()
    # Discokugel
    c.save(); c.translate(540, 140)
    line(c, [(0, -600), (0, -90)], 5)
    c.new_path(); c.arc(0, 0, 90, 0, 2 * math.pi); fill_out(c, rgb("C9D2E0"), 7)
    for i in range(-3, 4):
        for j in range(-3, 4):
            if i * i + j * j < 12:
                c.rectangle(i * 24 - 10, j * 24 - 10, 20, 20)
                c.set_source_rgba(1, 1, 1, 0.4 + 0.5 * abs(math.sin(t * 6 + i * 2 + j))); c.fill()
    c.restore()


def wish_mark(c, x, y, s, t, a=1.0):
    """leuchtender Pfeil von Bob zum Nachbarn."""
    if a <= 0.01:
        return
    glow(c, x, y, 120 * s, (1, 0.95, 0.5), 0.6 * a)
    for k in range(5):
        sparkle(c, x + 80 * s * math.cos(t * 3 + k * 1.26), y + 80 * s * math.sin(t * 3 + k * 1.26), 14 * s, a)


def calendar(c, x, y, s, t, day_from=31, day_to=7, q=1.0):
    c.save(); c.translate(x, y); c.scale(s, s)
    rrect(c, -150, -170, 300, 340, 18); fill_out(c, WHITE, 8)
    rrect(c, -150, -170, 300, 90, 18); fill_out(c, KEV, 8)
    text_out(c, "1 WOCHE", 0, -108, 46, WHITE, sw=0)
    txt = str(day_from) if q < 0.5 else str(day_to)
    text_out(c, txt, 0, 110, 150, OUT, sw=0)
    if 0.0 < q < 1.0:
        c.save(); c.translate(0, -80); c.rotate(-1.4 * q); c.translate(0, 80)
        rrect(c, -140, -80, 280, 240, 10); c.set_source_rgba(1, 1, 1, 0.9 * (1 - q)); c.fill()
        c.restore()
    c.restore()


# ------------------------------------------------------------------ Bild-Helfer
CAPTIONS_RAW = [
    "Dein *Wunsch* wird wahr – aber für den *NEBEN dir?!*",
    "Bobs *10. Geburtstag:* Er wünscht sich ein *Rennrad!*",
    "*PUFF!* Das Rennrad bekommt … *OPA HEINZ!*",
    "Opa rast los – *kopfüber* in den *Blumentopf!*",
    "Jeder Wunsch landet beim *Nachbarn!*",
    "*Hund?* Mia drängelt – *SCHLABBER!*",
    "*Ferien für immer?* Der *Postbote* jubelt!",
    "Nur noch *EINE Kerze.*",
    "Kevin: *„Wünsch dir 1 Million Euro!“*",
    "Kevin hält schon den *Geldsack* auf!",
    "Bob holt *tief Luft* …",
    "*„… dass der neben mir einen echten Freund findet.“*",
    "Kevin *erstarrt!*",
    "Bob reicht ihm ein *Stück Torte.*",
    "Kevin *lächelt* – ganz *ohne Euro* in den Augen.",
    "Die *ganze Party* tanzt!",
    "*Kevins Geburtstag:* Bob kriegt das *Rennrad!*",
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


def badge(c, u, t, txt, col=RED, x=850, y=700):
    s = eback(prog(u, 0.05, 0.4))
    if s <= 0.01:
        return
    c.save(); c.translate(x, y); c.rotate(0.12 + 0.04 * math.sin(t * 5)); c.scale(s, s)
    rrect(c, -190, -60, 380, 120, 30); fill_out(c, col, 8)
    text_out(c, txt, 0, 22, fit(txt, 62, 330), WHITE, sw=8)
    c.restore()


def table_scene(w, t, u, lit, outs=None, cake_x=540, top=FLOOR - 60, room=None):
    w.append(lambda c: cloth_table(c, 540, top, 900))
    w.append(lambda c: bday_cake(c, cake_x, top + 8, 0.5, t, lit, u, outs))


# ------------------------------------------------------------------ Szenen
def S0(t, u, d):
    """Hook: Bob mit Partyhut, Torte, leuchtender Platz NEBEN ihm."""
    w, ui = [], []
    w.append(lambda c: rays_bg(c, t))
    nb = V(0, 4.56)
    p = bob(x=380, y=FLOOR + 60, s=0.62, t=t, mouth="grin" if u < nb else "o", es=1.0 + 0.4 * (u > nb), brow_up=40 * (u > nb),
            look=(0.8, 0) if u > nb else (0, 0), arm_l=-0.3, arm_r=2.5 if u > nb else 0.3)
    w.append(D(p)); w.append(lambda c: party_hat(c, p, BLUE, YEL))
    w.append(lambda c: bday_cake(c, 380, FLOOR + 140, 0.55, t, [True] * 10))
    # leerer Platz daneben -> Fragezeichen-Silhouette
    if u > V(0, 3.6):
        q = pop_in(u, V(0, 3.6), 0.3)

        def ghost(c):
            gp = bob(x=820, y=FLOOR + 60, s=0.62 * max(0.001, q), t=t, body=rgb("FFFFFF"), mouth="line", look=(-1, 0), mirror=True)
            c.push_group(); draw_bob(c, gp); c.pop_group_to_source(); c.paint_with_alpha(0.35)
            text_out(c, "?", 820, FLOOR - 230, 240 * q, YEL, sw=14)
        w.append(ghost)
        ui.append(lambda c: wish_mark(c, 820, FLOOR - 300, 1.4, t, pop_in(u, nb, 0.3)))
    for k in range(6):
        ui.append(lambda c, k=k: balloon(c, 100 + k * 180, 1250 - ((u * 120 + k * 90) % 900), 0.7, COLS[k], t, k))
    label(u, t, F(0, 0.25), "WAS WÄRE, WENN…", "…DEIN WUNSCH DEN NACHBARN TRIFFT?!", YEL, b_size=74)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.78, 0.9, eio(prog(u, 0, d))), fx=lerp(560, 600, eio(prog(u, 0, d))), fy=lerp(1000, 1020, eio(prog(u, 0, d)))))


def S1(t, u, d):
    """Geburtstag: alle singen, Bob wünscht sich ein Rennrad (Gedankenblase)."""
    w, ui = [], []
    sing = V(1, 9.2); wish = V(1, 10.32); rad = V(1, 11.84)
    w.append(lambda c: party_room(c, t))
    figs = [(lena, 120), (tom, 300), (None, 540), (opa, 770), (mia, 960)]
    for k, (fn, x) in enumerate(figs):
        if fn is None:
            p = bob(x=540, y=FLOOR - 20, s=0.52, t=t, mouth="grin" if u < wish else "smile", happy=u > wish, look=(0, -0.2) if u < wish else (0.3, -0.6),
                    arm_l=-0.3, arm_r=0.3, blink=0.0 if wish < u < rad else 1.0)
            w.append(D(p)); w.append(lambda c, p=p: party_hat(c, p, BLUE, YEL))
            bp = p
            continue
        jy = abs(math.sin(t * 6 + k)) * 18 * (u > sing)
        q = fn(x=x, y=FLOOR - 40 - jy, s=0.44, t=t, mouth="o" if (u > sing and (t * 3 + k) % 1 < 0.5) else "smile", look=((540 - x) / 500, 0),
               mirror=x > 540, arm_l=-0.3, arm_r=0.3 if u < sing else 2.0 + 0.3 * math.sin(t * 5 + k))
        if fn is opa:
            w.append(lambda c, q=q: draw_opa(c, q))
        else:
            w.append(D(q)); w.append(lambda c, q=q, k=k: party_hat(c, q, COLS[k + 2], WHITE))
    table_scene(w, t, u, [True] * 10)
    if u > sing:
        for k in range(6):
            ui.append(lambda c, k=k: text_out(c, "♪", 150 + k * 160 + 30 * math.sin(t * 2 + k), 820 - ((u - sing) * 90 + k * 40) % 220, 70, COLS[k], sw=8))
    if u > rad - 0.3:
        hx, hy = head_pos(bp)
        sc = max(0.001, pop_in(u, rad - 0.3, 0.3))

        def th(c):
            thought(c, hx + 160, hy - 470, 0.75 * sc)
            bicycle(c, hx + 160, hy - 400, 0.45 * sc, t, t * 2, tag=0.0)
        ui.append(th)
    label(u, t, rad - 0.3, "BOBS 10. GEBURTSTAG…", "EIN KNALLROTES RENNRAD!", RED)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.82, 0.92, eio(prog(u, 0, d))), fx=lerp(540, 560, prog(u, 0, d)), fy=lerp(1100, 1060, eio(prog(u, 0, d)))))


def S2(t, u, d):
    """PUFF – Opa Heinz sitzt neben Bob auf einem nagelneuen Rennrad."""
    w, ui = [], []
    bl = V(2, 12.84); pf = V(2, 13.707); op = V(2, 15.92); new = V(2, 17.04)
    w.append(lambda c: party_room(c, t))
    infl = prog(u, 0, bl) * (1 - prog(u, bl, bl + 0.6))
    p = bob(x=430, y=FLOOR - 20, s=0.52, t=t, mouth="o" if u > bl else "line", es=1.0 + 0.5 * (u > op), brow_up=45 * (u > op),
            look=(1, 0) if u > pf + 0.3 else (0, 0.5), arm_l=-0.3, arm_r=0.3, sx=1 + 0.08 * infl, sy=1 + 0.03 * infl)
    w.append(D(p)); w.append(lambda c: party_hat(c, p, BLUE, YEL))
    hx, hy = head_pos(p)
    # Opa auf Rennrad erscheint rechts
    if u > pf:
        sc = eback(prog(u, pf, pf + 0.35))
        bike_x = 800
        w.append(lambda c: bicycle(c, bike_x, FLOOR - 60, max(0.001, 0.48 * sc), t, 0.0, tag=0.0))
        op_p = opa(x=bike_x - 20, y=FLOOR - 190, s=max(0.001, 0.44 * sc), t=t, sit=1.0, mouth="grin" if u > op else "o", es=1.3, look=(-0.6, 0), mirror=True,
                   arm_l=1.3, arm_r=1.3)
        w.append(lambda c: draw_opa(c, op_p))
        ui.append(lambda c: puff(c, t, ST[2] + pf, bike_x, FLOOR - 300, 12, WHITE, 0.9, 260))
        ui.append(lambda c: [sparkle(c, bike_x + 260 * math.cos(k * 1.1 + t), FLOOR - 350 + 200 * math.sin(k * 1.7 + t * 1.3), 18, 0.9) for k in range(7)])
        if u < op:
            SCR.append(lambda c: WT(c, "PUFF!", 540, 780, 180 * pop_in(u, pf, 0.12), YEL, t, sw=18))
        else:
            SCR.append(lambda c: WT(c, "OPA HEINZ?!", 540, 780, 150 * pop_in(u, op, 0.12), rgb("C98A4E"), t, sw=18))
        IMPACTS.append((VA(2, 13.707), 0.6))
    table_scene(w, t, u, [False] + [True] * 9, [bl + 0.35] + [None] * 9, cake_x=430)
    if bl < u < pf + 0.3:
        ui.append(lambda c: blow_wind(c, hx, hy + 40, 1, u, bl, 400))
    label(u, t, op, "BOB PUSTET…", "OPA KRIEGT DAS RENNRAD!", RED)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[2] + pf, 0.2)],
                cam=dict(z=lerp(0.95, 0.88, eio(prog(u, pf, pf + 0.6))), fx=lerp(520, 600, eio(prog(u, pf, pf + 0.6))), fy=1080))


def S3(t, u, d):
    """Opa rast quer durchs Wohnzimmer – kopfüber in den Blumentopf."""
    w, ui = [], []
    go = V(3, 18.92); land = V(3, 21.6)
    w.append(lambda c: party_room(c, t))
    potx = 960
    w.append(lambda c: big_pot(c, potx, FLOOR + 40, 0.9, t))
    if u < land - 0.35:
        q = ei(prog(u, go - 0.2, land - 0.35))
        bx = lerp(-150, potx - 160, q)
        w.append(lambda c: bicycle(c, bx, FLOOR + 120, 0.48, t, t * 14 * (u > go), tag=0.0))
        op_p = opa(x=bx - 20, y=FLOOR - 10, s=0.44, t=t, sit=1.0, mouth="o", es=1.5, brow_up=50, look=(1, 0), arm_l=1.3, arm_r=1.3,
                   rot=0.05 * math.sin(t * 25))
        w.append(lambda c: draw_opa(c, op_p))
        if u > go:
            POST.append(lambda c: speed_lines(c, t, 0.35))
            ui.append(lambda c: text_out(c, "JUHUUU!", bx, FLOOR - 470, 80, YEL, sw=10))
    else:
        q = prog(u, land - 0.35, land)
        # Flug: Rad bleibt liegen, Opa überschlägt sich in den Topf
        w.append(lambda c: (c.save(), c.translate(potx - 200, FLOOR + 100), c.rotate(-0.4), bicycle(c, 0, 0, 0.48, t, 0.0, tag=0.0), c.restore()))
        if q < 1:
            ox = lerp(potx - 160, potx, q); oy = lerp(FLOOR - 250, FLOOR - 700, math.sin(math.pi * q) * 0.6) + q * 200
            rr = q * math.pi

            def fly(c):
                c.save(); c.translate(ox, oy); c.rotate(rr)
                pp = opa(x=0, y=0, s=0.42, t=t, center=True, mouth="o", es=1.5, arm_l=-2.5, arm_r=2.5)
                draw_opa(c, pp, hat=False); c.restore()
            w.append(fly)
        else:
            def legs(c):
                c.save(); c.translate(potx, FLOOR - 600 + 8 * math.sin(t * 20) * (u < land + 1.0)); c.rotate(math.pi)
                pp = opa(x=0, y=0, s=0.42, t=t, lift=False, mouth="o", leg_l=0.4 * math.sin(t * 14), leg_r=-0.4 * math.sin(t * 14), arm_l=-0.6, arm_r=0.6)
                draw_bob(c, pp); c.restore()
            w.append(legs)
            w.append(lambda c: big_pot(c, potx, FLOOR + 40, 0.9, t))
            w.append(lambda c: pot_leaves(c, potx, FLOOR + 40, 0.9, t, 1.0 if u < land + 0.8 else 0.0))
            SCR.append(lambda c: WT(c, "PLOPP!", 540, 1450, 180 * pop_in(u, land, 0.12), rgb("3FA35A"), t, sw=18))
            IMPACTS.append((VA(3, 21.6), 0.7))
            ui.append(lambda c: [sparkle(c, potx + 120 * math.cos(t * 4 + k * 2.1), FLOOR - 650 + 50 * math.sin(t * 4 + k * 2.1), 16, 0.8) for k in range(3)])
        if q >= 1:
            pass
        else:
            w.append(lambda c: pot_leaves(c, potx, FLOOR + 40, 0.9, t))
    if u < land - 0.35:
        w.append(lambda c: pot_leaves(c, potx, FLOOR + 40, 0.9, t))
    p = bob(x=140, y=FLOOR + 100, s=0.45, t=t, mouth="o", es=1.4, brow_up=50, look=(1, 0), arm_l=-2.5, arm_r=2.5 if u > land else 0.3)
    w.append(D(p)); w.append(lambda c: party_hat(c, p, BLUE, YEL))
    label(u, t, land, "OPA RAST LOS…", "KOPFÜBER IN DEN BLUMENTOPF!", rgb("5CC46A"), b_size=88)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[3] + land, 0.15)],
                cam=dict(z=0.8, fx=lerp(420, 700, eio(prog(u, go, land))), fy=lerp(1150, 1100, prog(u, 0, d)), rot=0.01 * math.sin(t * 40) * (land < u < land + 0.5)))


def S4(t, u, d):
    """Bob kapiert: Wunsch landet beim Nachbarn (Glühbirne + Pfeil)."""
    w, ui = [], []
    kap = V(4, 22.88); jw = V(4, 24.08); nb = V(4, 26.24)
    w.append(lambda c: party_room(c, t))
    p = bob(x=380, y=FLOOR + 40, s=0.58, t=t, mouth="o" if u > kap else "line", es=1.0 + 0.4 * (u > kap), brow_up=40 * (u > kap),
            look=(1, -0.2) if u > nb else (0, -0.6), arm_l=-0.3, arm_r=2.6 if u > kap else 0.3)
    w.append(D(p)); w.append(lambda c: party_hat(c, p, BLUE, YEL))
    hx, hy = head_pos(p)
    ui.append(lambda c: bulb(c, hx, hy - 330, max(0.001, pop_in(u, kap, 0.3)) * 1.1, 1.0))
    if u > jw:
        q = eo(prog(u, jw, jw + 0.8))

        def arrow(c):
            x0, x1 = hx + 120, lerp(hx + 120, 840, q)
            y = hy - 30
            c.new_path(); c.move_to(x0, y)
            c.curve_to(lerp(x0, x1, 0.3), y - 120, lerp(x0, x1, 0.7), y - 120, x1, y)
            c.set_source_rgb(*OUT); c.set_line_width(26); c.stroke_preserve(); c.set_source_rgb(*YEL); c.set_line_width(14); c.stroke()
            if q > 0.9:
                c.new_path(); c.move_to(x1 - 40, y - 40); c.line_to(x1 + 10, y + 10); c.line_to(x1 - 50, y + 20); c.close_path(); fill_out(c, YEL, 6)
        ui.append(arrow)
    if u > nb - 0.3:
        q = pop_in(u, nb - 0.3, 0.3)
        ui.append(lambda c: (c.save(), c.new_path(), c.arc(840, FLOOR - 250, 200 * q, 0, 2 * math.pi), c.set_dash([30, 20]), c.set_source_rgb(*YEL), c.set_line_width(12), c.stroke(), c.set_dash([]), c.restore(),
                             text_out(c, "NEBEN DIR", 840, FLOOR - 230, 64 * q, WHITE, sw=10)))
        IMPACTS.append((VA(4, 26.24), 0.3))
    label(u, t, jw, "BOB KAPIERT…", "JEDER WUNSCH TRIFFT DEN NACHBARN!", YEL, b_size=80)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.85, 0.95, eio(prog(u, 0, d))), fx=lerp(520, 600, eio(prog(u, 0, d))), fy=lerp(1100, 1080, prog(u, 0, d))))


def S5(t, u, d):
    """Hund gewünscht – Mia drängelt sich dazwischen, Welpe leckt ihr Gesicht."""
    w, ui = [], []
    hund = V(5, 28.16); mia_t = V(5, 29.04); bl = V(5, 30.2); wp = V(5, 30.84)
    w.append(lambda c: party_room(c, t))
    p = bob(x=330, y=FLOOR - 20, s=0.52, t=t, mouth="smile" if u < bl else ("o" if u < wp + 0.4 else "frown"), look=(1, 0) if u > wp else (0, -0.4),
            arm_l=-0.3, arm_r=0.3, blink=0.0 if hund < u < bl else 1.0, brow=0.5 if u > wp + 0.4 else None)
    w.append(D(p)); w.append(lambda c: party_hat(c, p, BLUE, YEL))
    hx, hy = head_pos(p)
    if hund < u < bl + 0.3:
        sc = max(0.001, pop_in(u, hund, 0.3))
        ui.append(lambda c: (thought(c, hx + 170, hy - 460, 0.7 * sc), dog(c, hx + 170, hy - 330, 0.4 * sc, t, happy=True)))
    mx = lerp(1300, 640, eo(prog(u, mia_t - 0.3, bl - 0.2)))
    mp = mia(x=mx, y=FLOOR - 20, s=0.5, t=t, look=(-1, 0), mirror=True, mouth="grin" if u > wp else "smile", happy=u > wp + 0.2,
             arm_l=-1.4 if u > wp else -0.3, arm_r=1.4 if u > wp else 0.3, rot=0.06 * math.sin(t * 9) * (u > wp))
    if u < bl - 0.2 and u > mia_t - 0.3:
        walk(mp, t, 16, 0.4)
    w.append(D(mp)); w.append(lambda c: party_hat(c, mp, PINK, WHITE))
    table_scene(w, t, u, [False] + [False] + [True] * 8, [None, bl + 0.3] + [None] * 8, cake_x=470)
    if bl < u < bl + 0.6:
        ui.append(lambda c: blow_wind(c, hx, hy + 40, 1, u, bl, 300))
    if u > wp:
        mhx, mhy = head_pos(mp)
        sc = eback(prog(u, wp, wp + 0.3))
        lick = abs(math.sin((u - wp) * 7))
        ui.append(lambda c: puff(c, t, ST[5] + wp, mhx, mhy + 120, 10, WHITE, 0.7, 180))
        ui.append(lambda c: puppy(c, mhx + 110, mhy + 330 * 0.42 + 70, max(0.001, 0.42 * sc), t, lick, -1))
        if u > V(5, 31.68):
            SCR.append(lambda c: WT(c, "SCHLABBER!", 540, 780, 150 * pop_in(u, V(5, 31.68), 0.12), PINK, t, sw=18))
            ui.append(lambda c: [heart(c, mhx - 150 + k * 120, mhy - 220 - 30 * math.sin(t * 4 + k), 0.4, PINK) for k in range(3)])
        IMPACTS.append((VA(5, 30.84), 0.3))
    label(u, t, mia_t, "EIN HUND, BITTE…", "MIA DRÄNGELT SICH DAZWISCHEN!", rgb("6FB6FF"), b_size=84)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.92, 0.98, eio(prog(u, 0, d))), fx=lerp(500, 540, eio(prog(u, 0, d))), fy=1060))


def S6(t, u, d):
    """Ferien für immer – Postbote am Fenster bekommt Sonnenhut und tanzt davon."""
    w, ui = [], []
    fer = V(6, 34.56); pb = V(6, 36.16); dance = V(6, 37.36)
    hat = prog(u, dance - 0.5, dance)
    px = 820 if u < dance else lerp(820, 1250, prog(u, dance + 0.4, d))
    pp = bob(x=px, y=1060 - abs(math.sin(t * 8)) * 30 * (u > dance), s=0.5, t=t, body=POSTBLUE, mouth="line" if u < dance - 0.4 else "grin",
             happy=u > dance, look=(-1, 0) if u < dance else (0.5, -0.3), mirror=True, arm_l=-2.6 if u > dance else -0.3,
             arm_r=2.6 + 0.4 * math.sin(t * 9) if u > dance else 0.4, rot=0.15 * math.sin(t * 8) * (u > dance), lift=False)

    def win(c):
        postman(c, pp, hat, t)
        if u > dance:
            for k in range(5):
                q = (u - dance) * 0.7 + k * 0.2
                letter(c, px - 60 + 150 * math.sin(k * 2 + q * 3), 900 - (q % 1) * 400, 0.6, q * 4 + k)
    w.append(lambda c: party_room(c, t, window=win))
    p = bob(x=330, y=FLOOR + 30, s=0.55, t=t, mouth="smile" if u < dance else "o", es=1.0 + 0.4 * (u > dance), look=(1, -0.4) if u > pb else (0, -0.5),
            arm_l=-0.3, arm_r=0.3, blink=0.0 if fer - 0.3 < u < pb - 0.3 else 1.0, brow_up=30 * (u > dance))
    w.append(D(p)); w.append(lambda c: party_hat(c, p, BLUE, YEL))
    hx, hy = head_pos(p)
    if fer - 0.3 < u < pb:
        sc = max(0.001, pop_in(u, fer - 0.3, 0.3))

        def th(c):
            thought(c, hx + 60, hy - 450, 0.7 * sc)
            c.save(); c.translate(hx + 60, hy - 450); c.scale(sc, sc)
            c.new_path(); c.arc(-60, 0, 50, 0, 2 * math.pi); c.set_source_rgb(*YEL); c.fill()
            c.new_path(); c.save(); c.translate(40, 70); c.scale(140, 30); c.arc(0, 0, 1, math.pi, 2 * math.pi); c.restore(); c.set_source_rgb(*rgb("F6D776")); c.fill()
            line(c, [(60, 60), (80, -60)], 14, rgb("8B5A2B"))
            for k in range(4):
                an = -math.pi / 2 + (k - 1.5) * 0.7
                c.new_path(); c.save(); c.translate(80, -60); c.rotate(an); c.translate(50, 0); c.scale(50, 14); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); fill_out(c, rgb("3FA35A"), 4)
            c.restore()
        ui.append(th)
    if u > dance - 0.5:
        ui.append(lambda c: puff(c, t, ST[6] + dance - 0.5, 820, 760, 10, WHITE, 0.7, 160))
        IMPACTS.append((VA(6, 37.36) - 0.5, 0.3))
    if u > dance:
        SCR.append(lambda c: WT(c, "FERIEN! JUHU!", 540, 1480, 140 * pop_in(u, dance, 0.12), YEL, t, sw=18))
    label(u, t, pb, "FERIEN FÜR IMMER…", "DER POSTBOTE TANZT DAVON!", rgb("6FB6FF"), b_size=88)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.9, 1.0, eio(prog(u, pb - 0.5, pb + 0.5))), fx=lerp(520, 640, eio(prog(u, pb - 0.5, pb + 0.5))), fy=lerp(1100, 960, eio(prog(u, pb - 0.5, pb + 0.5)))))


def S7(t, u, d):
    """Nur noch eine Kerze – Nahaufnahme, dunkel."""
    w, ui = [], []
    one = V(7, 40.56); last = V(7, 42.48)
    w.append(lambda c: party_room(c, t, dim=0.8))
    p = bob(x=540, y=FLOOR - 20, s=0.52, t=t, mouth="frown", es=0.9, look=(0, 0.7), arm_l=-0.3, arm_r=0.3, brow=0.7, tears=prog(u, last, last + 1.0), tt=t)
    w.append(D(p)); w.append(lambda c: party_hat(c, p, BLUE, YEL))
    lit = [False] * 10; lit[9] = True
    table_scene(w, t, u, lit, None, cake_x=540)
    w.append(lambda c: glow(c, 540 + 125 * 0.5, FLOOR - 60 + 8 - 355 * 0.5, 260, (1, 0.8, 0.4), 0.5))
    if u > last:
        SCR.append(lambda c: badge(c, u - last, t, "LETZTER WUNSCH", RED, 540, 780))
    label(u, t, one, "NUR NOCH…", "EINE EINZIGE KERZE.", rgb("FFB3C7"))
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.1, 0.02, 0.15), 0.5)],
                cam=dict(z=lerp(1.0, 1.35, eio(prog(u, 0, d))), fx=lerp(560, 580, prog(u, 0, d)), fy=lerp(1180, 1260, eio(prog(u, 0, d)))))


def S8(t, u, d):
    """Kevin schiebt sich daneben und zischt."""
    w, ui = [], []
    kv = V(8, 44.56); zs = V(8, 46.24)
    w.append(lambda c: party_room(c, t, dim=0.7))
    p = bob(x=430, y=FLOOR - 20, s=0.52, t=t, mouth="o" if u > kv else "frown", es=1.0 + 0.3 * (u > kv), look=(1, 0) if u > kv else (0, 0.6), arm_l=-0.3, arm_r=0.3)
    w.append(D(p)); w.append(lambda c: party_hat(c, p, BLUE, YEL))
    kx = lerp(1350, 720, eo(prog(u, kv - 0.5, kv + 0.3)))
    kp = kevin(x=kx, y=FLOOR - 20, s=0.52, t=t, look=(-1, 0), mirror=True, mouth="grin", brow=-0.8, arm_l=-0.3, arm_r=1.2 if u > zs else 0.3,
               rot=-0.15 * (1 - prog(u, kv, kv + 0.4)))
    w.append(D(kp))
    lit = [False] * 10; lit[9] = True
    table_scene(w, t, u, lit, None, cake_x=430)
    if u > kv:
        SCR.append(lambda c: WT(c, "KEVIN!", 540, 760, 160 * pop_in(u, kv, 0.12), KEV, t, sw=18)) if u < zs else None
        IMPACTS.append((VA(8, 44.56), 0.4))
    if u > zs:
        khx, khy = head_pos(kp)
        ui.append(lambda c: say(c, khx - 60, khy - 270, ["Wünsch dir", "1 MILLION €!"], pop_in(u, zs, 0.2), (0.3, 1), size=62, col=rgb("E8FFE8")))
    label(u, t, zs, "DA SCHIEBT SICH KEVIN…", "„EINE MILLION EURO!“", KEV)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.05, 0.12, 0.05), 0.4)],
                cam=dict(z=lerp(0.95, 1.05, eio(prog(u, 0, d))), fx=lerp(560, 600, prog(u, 0, d)), fy=lerp(1150, 1120, prog(u, 0, d))))


def S9(t, u, d):
    """Kevin hält seinen leeren Geldsack auf, grinst."""
    w, ui = [], []
    sack = V(9, 49.84); gr = V(9, 50.72)
    w.append(lambda c: party_room(c, t, dim=0.7))
    kp = kevin(x=620, y=FLOOR + 60, s=0.62, t=t, look=(-0.4, 0), mirror=True, mouth="grin", happy=u > gr, brow=-0.8, es=1.2,
               arm_l=-1.5, arm_r=1.5)
    w.append(D(kp))
    hx, hy = head_pos(kp)
    sc = eback(prog(u, sack - 0.6, sack))
    w.append(lambda c: money_sack(c, 620, FLOOR + 140, max(0.001, 0.85 * sc), t, 0.4 + 0.6 * abs(math.sin(t * 3))))
    ui.append(lambda c: glow(c, hx - 40, hy - 10, 200, (1, 0.85, 0.2), 0.5 + 0.3 * math.sin(t * 8)))
    if u > gr:
        ui.append(lambda c: [text_out(c, "€", 620 + 330 * math.cos(t * 2 + k * 1.05), FLOOR - 350 + 260 * math.sin(t * 2 + k * 1.05), 90, GOLD, sw=8) for k in range(6)])
        SCR.append(lambda c: WT(c, "HEHEHE!", 540, 780, 150 * pop_in(u, gr, 0.12), GOLD, t, sw=18))
    p = bob(x=150, y=FLOOR + 40, s=0.45, t=t, mouth="frown", look=(1, 0), arm_l=-0.3, arm_r=0.3, brow=0.5)
    w.append(D(p)); w.append(lambda c: party_hat(c, p, BLUE, YEL))
    label(u, t, sack, "KEVIN HÄLT SCHON…", "SEINEN LEEREN GELDSACK AUF!", GOLD, b_size=88)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.05, 0.12, 0.05), 0.4)],
                cam=dict(z=lerp(0.85, 0.95, eio(prog(u, 0, d))), fx=lerp(480, 520, prog(u, 0, d)), fy=lerp(1150, 1120, prog(u, 0, d))))


def S10(t, u, d):
    """Augen zu, tief Luft – ganz fest pusten."""
    w, ui = [], []
    eyes = V(10, 53.2); luft = V(10, 54.12); bl = V(10, 55.36)
    w.append(lambda c: party_room(c, t, dim=0.5))
    infl = prog(u, luft, bl) * (1 - prog(u, bl, bl + 0.5))
    p = bob(x=430, y=FLOOR - 20, s=0.52, t=t, mouth="line" if u < bl else "o", ma=1.4, blink=0.0 if u > eyes else 1.0, look=(0, 0),
            sx=1 + 0.18 * infl, sy=1 + 0.06 * infl, arm_l=-0.3, arm_r=0.3)
    w.append(D(p)); w.append(lambda c: party_hat(c, p, BLUE, YEL, 0.15 - 0.6 * prog(u, bl, bl + 0.4)))
    kp = kevin(x=720, y=FLOOR - 20, s=0.52, t=t, look=(-1, 0), mirror=True, mouth="grin" if u < bl else "o", brow=-0.8 if u < bl else None,
               es=1.0 + 0.4 * (u > bl), arm_l=-0.3, arm_r=1.2, rot=0.12 * prog(u, bl, bl + 0.3))
    w.append(D(kp))
    lit = [False] * 10; lit[9] = u < bl + 0.15
    outs = [None] * 10; outs[9] = bl + 0.15
    table_scene(w, t, u, lit, outs, cake_x=430)
    hx, hy = head_pos(p)
    if u > bl:
        ui.append(lambda c: blow_wind(c, hx, hy + 40, 1, u, bl, 700))
        POST.append(lambda c: speed_lines(c, t, 0.25 * (1 - prog(u, bl, bl + 1.0))))
        IMPACTS.append((VA(10, 55.36), 0.4))
        SCR.append(lambda c: WT(c, "FFFFFFF!", 540, 780, 150 * pop_in(u, bl, 0.12), WHITE, t, sw=18))
    elif u > luft:
        ui.append(lambda c: text_out(c, "TIEF LUFT…", 540, 800, 90 * pop_in(u, luft, 0.2), rgb("9FD7FF"), sw=12))
    label(u, t, eyes, "BOB SCHLIESST DIE AUGEN…", "UND PUSTET GANZ FEST!", YEL, b_size=96)
    return dict(world=w, ui=ui, cam=dict(z=lerp(1.0, 1.2, eio(prog(u, 0, bl))), fx=lerp(540, 470, eio(prog(u, 0, bl))), fy=lerp(1150, 1180, prog(u, 0, d))))


def S11(t, u, d):
    """Der Wunsch: Kevin soll einen echten Freund finden – magischer Glanz."""
    w, ui = [], []
    fr = V(11, 59.6)
    w.append(lambda c: party_room(c, t, dim=0.75))
    p = bob(x=400, y=FLOOR - 20, s=0.52, t=t, mouth="smile", blink=0.0, look=(0, 0), arm_l=-0.3, arm_r=0.3, blush=0.3)
    w.append(D(p)); w.append(lambda c: party_hat(c, p, BLUE, YEL))
    kp = kevin(x=720, y=FLOOR - 20, s=0.52, t=t, look=(-1, 0), mirror=True, mouth="o", es=1.2, arm_l=-0.3, arm_r=0.3)
    w.append(lambda c: glow(c, 720, FLOOR - 300, 380, (1, 0.9, 0.6), 0.5 * prog(u, 0.3, 1.5)))
    w.append(D(kp))
    lit = [False] * 10
    table_scene(w, t, u, lit, None, cake_x=430)
    hx, hy = head_pos(p)
    r = random.Random(5)
    pts = [(r.uniform(-1, 1), r.uniform(0, 1)) for _ in range(18)]
    ui.append(lambda c: [sparkle(c, 720 + 260 * a * math.cos(t * 1.5 + b * 6), FLOOR - 300 + 260 * math.sin(t * 1.5 + b * 6) * a, 12 + 6 * math.sin(t * 4 + b * 9), prog(u, 0.5, 1.5))
                         for a, b in pts])
    if u > fr:
        ui.append(lambda c: hearts_burst(c, u, fr, 720, FLOOR - 400, 8, 3, 260))
    label(u, t, fr, "BOB FLÜSTERT…", "EINEN ECHTEN FREUND!", PINK)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.12, 0.05, 0.2), 0.45)],
                cam=dict(z=lerp(0.92, 1.0, eio(prog(u, 0, d))), fx=lerp(560, 600, prog(u, 0, d)), fy=lerp(1100, 1080, prog(u, 0, d))))


def S12(t, u, d):
    """Kevin erstarrt (Frost), Geldsack rutscht aus der Hand – PLUMPS."""
    w, ui = [], []
    fz = V(12, 61.04); sl = V(12, 62.53)
    w.append(lambda c: party_room(c, t, dim=0.5))
    fq = prog(u, fz - 0.2, fz + 0.3)
    kp = kevin(x=560, y=FLOOR + 60, s=0.62, t=t if u < fz else ST[12] + fz, look=(0, 0), mouth="o", es=1.5, brow_up=40, arm_l=-1.5, arm_r=1.5 if u < sl else 0.6)
    w.append(D(kp))

    def frost(c):
        if fq <= 0:
            return
        hx, hy = head_pos(kp)
        c.save(); c.new_path(); c.save(); c.translate(560, FLOOR - 250); c.scale(330, 520); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore()
        c.set_source_rgba(0.7, 0.88, 1.0, 0.32 * fq); c.fill(); c.restore()
        for k in range(10):
            an = k * 0.63
            line(c, [(560 + math.cos(an) * 240, FLOOR - 250 + math.sin(an) * 420), (560 + math.cos(an) * 300, FLOOR - 250 + math.sin(an) * 500)], 6, WHITE, fq)
    w.append(frost)
    # Sack: in Hand, dann fallen
    lhx, lhy = hand(kp, 1)
    if u < sl:
        w.append(lambda c: money_sack(c, lhx + 40, lhy + 120, 0.6, t, 0.6))
    else:
        q = prog(u, sl, sl + 0.5)
        sy = lerp(lhy + 120, FLOOR + 160, ei(q))
        w.append(lambda c: money_sack(c, lhx + 40 + 60 * q, sy, 0.6, t, 0.6, rot=0.9 * eo(q)))
        if q >= 1:
            SCR.append(lambda c: WT(c, "PLUMPS!", 540, 780, 160 * pop_in(u, sl + 0.5, 0.12), SACK, t, sw=18))
            ui.append(lambda c: puff(c, t, ST[12] + sl + 0.5, lhx + 100, FLOOR + 140, 8, rgb("E8D8C0"), 0.7, 160))
            IMPACTS.append((VA(12, 62.53) + 0.5, 0.5))
    if u > fz:
        SCR.append(lambda c: WT(c, "ERSTARRT!", 540, 780, 140 * pop_in(u, fz, 0.12), rgb("9FD7FF"), t, sw=18)) if u < sl + 0.5 else None
    label(u, t, fz, "KEVIN…", "ERSTARRT!", rgb("9FD7FF"))
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.9, 1.0, eio(prog(u, 0, d))), fx=560, fy=lerp(1120, 1180, prog(u, 0, d))))


def S13(t, u, d):
    """Bob reicht Kevin ein Stück Torte."""
    w, ui = [], []
    reach = V(13, 64.4); bob_t = V(13, 66.8)
    w.append(lambda c: party_room(c, t, dim=0.2))
    q = eo(prog(u, reach - 0.4, reach + 0.4))
    p = bob(x=330, y=FLOOR + 60, s=0.58, t=t, mouth="smile", blush=0.4, look=(1, 0), arm_l=-0.3, arm_r=lerp(0.3, 1.5, q))
    w.append(D(p)); w.append(lambda c: party_hat(c, p, BLUE, YEL))
    kp = kevin(x=770, y=FLOOR + 60, s=0.58, t=t, look=(-1, 0.3), mirror=True, mouth="o" if u < bob_t else "wavy", es=1.1, arm_l=-0.3, arm_r=0.3,
               tears=prog(u, bob_t, bob_t + 0.8), tt=t, brow=0.6 if u > bob_t else None)
    w.append(D(kp))
    bhx, bhy = hand(p, 1)
    ui.append(lambda c: cake_slice(c, bhx + 30, bhy - 10, 0.75, t))
    if u > bob_t:
        ui.append(lambda c: glow(c, 330, FLOOR - 300, 300, (1, 0.9, 0.6), 0.35))
        ui.append(lambda c: [heart(c, 550 + 40 * math.sin(t * 3 + k), FLOOR - 500 - k * 70 - ((u - bob_t) * 60) % 80, 0.35, PINK, 0.8) for k in range(3)])
    label(u, t, bob_t, "JEMAND REICHT IHM TORTE…", "ES IST BOB.", PINK)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.88, 1.0, eio(prog(u, 0, d))), fx=lerp(540, 520, prog(u, 0, d)), fy=lerp(1150, 1130, prog(u, 0, d))))


def S14(t, u, d):
    """Kevin schluckt – lächelt zum ersten Mal, Euro-Augen verschwinden."""
    w, ui = [], []
    sch = V(14, 67.84); sm = V(14, 69.8); eu = V(14, 71.28)
    w.append(lambda c: (party_room(c, t), c.rectangle(-4000, -4000, 10000, 10000), c.set_source_rgba(1, 0.6, 0.3, 0.1), c.fill()))
    kp = kevin(x=540, y=FLOOR + 120, s=0.7, t=t, look=(0, 0), mouth="line" if u < sm else "grin", happy=u > eu + 0.3, es=1.0,
               euro=u < eu, arm_l=-0.3, arm_r=1.4, blush=0.6 * prog(u, sm, sm + 0.5), tears=0.5 * (1 - prog(u, sm, sm + 1.0)), tt=t)
    w.append(D(kp))
    hx, hy = hand(kp, 1)
    ui.append(lambda c: cake_slice(c, hx + 10, hy - 10, 0.8, t))
    if sch < u < sm:
        ui.append(lambda c: text_out(c, "*schluck*", 540, 820, 90 * pop_in(u, sch, 0.2), rgb("9FD7FF"), sw=12))
    if u > eu - 0.2:
        khx, khy = head_pos(kp)
        ui.append(lambda c: [sparkle(c, khx + ex, khy - 40, 40 * (1 - prog(u, eu, eu + 0.8)), 1.0) for ex in (-60, 60)] if u < eu + 0.8 else None)
    if u > sm:
        ui.append(lambda c: hearts_burst(c, u, sm, 540, FLOOR - 650, 10, 6, 360))
        IMPACTS.append((VA(14, 69.8), 0.25))
    label(u, t, sm, "KEVIN SCHLUCKT…", "UND LÄCHELT – OHNE EURO!", YEL, b_size=96)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.85, 1.05, eio(prog(u, 0, d))), fx=540, fy=lerp(1100, 1000, eio(prog(u, 0, d)))))


def S15(t, u, d):
    """Die ganze Party tanzt: Opa auf Rennrad, Mia mit Welpe, Kevin mittendrin."""
    w, ui = [], []
    op_t = V(15, 74.16); mia_t = V(15, 75.4); kev_t = V(15, 76.76)
    w.append(lambda c: (party_room(c, t, dim=0.35), disco(c, t, 1.0)))
    # Opa fährt Kreise
    ang = t * 1.6
    bx = 540 + math.cos(ang) * 420
    w.append(lambda c: bicycle(c, bx, FLOOR + 80, 0.42, t, t * 10, tag=0.0))
    op_p = opa(x=bx - 15, y=FLOOR - 40, s=0.38, t=t, sit=1.0, mouth="grin", happy=True, look=(-math.sin(ang), 0), mirror=math.sin(ang) > 0, arm_l=-2.6, arm_r=1.3)
    w.append(lambda c: draw_opa(c, op_p))
    figs = [(lena, 100), (tom, 980)]
    for k, (fn, x) in enumerate(figs):
        jy = abs(math.sin(t * 7 + k)) * 60
        q = fn(x=x, y=FLOOR + 200 - jy, s=0.4, t=t, mouth="grin", happy=True, look=(0, 0), arm_l=-2.5 + 0.4 * math.sin(t * 8 + k), arm_r=2.5, mirror=x > 540)
        w.append(D(q)); w.append(lambda c, q=q, k=k: party_hat(c, q, COLS[k + 2], WHITE))
    mp = mia(x=300, y=FLOOR + 230 - abs(math.sin(t * 7 + 2)) * 50, s=0.42, t=t, mouth="grin", happy=True, look=(0.5, 0), arm_l=-1.4, arm_r=1.4)
    w.append(D(mp)); w.append(lambda c: party_hat(c, mp, PINK, WHITE))
    mhx, mhy = head_pos(mp)
    w.append(lambda c: puppy(c, mhx + 40, mhy + 270, 0.3, t, 0.0, 1))
    kp = kevin(x=620, y=FLOOR + 250 - abs(math.sin(t * 7 + 1)) * 70, s=0.46, t=t, mouth="grin", happy=True, euro=False, look=(0, 0), arm_l=-2.6, arm_r=2.6 + 0.3 * math.sin(t * 8),
               rot=0.12 * math.sin(t * 7))
    pb = bob(x=820, y=FLOOR + 240 - abs(math.sin(t * 7 + 3)) * 60, s=0.44, t=t, mouth="grin", happy=True, arm_l=-2.6, arm_r=2.2, mirror=True)
    w.append(D(pb)); w.append(lambda c: party_hat(c, pb, BLUE, YEL))
    w.append(D(kp)); w.append(lambda c: party_hat(c, kp, KEV, YEL))
    POST.append(lambda c: confetti(c, t, ST[15] + 0.1))
    tag = None
    if u > kev_t:
        tag = ("KEVIN!", KEV)
    elif u > mia_t:
        tag = ("MIA + WELPE!", rgb("6FB6FF"))
    elif u > op_t:
        tag = ("OPA!", rgb("C98A4E"))
    if tag:
        tt0 = kev_t if u > kev_t else (mia_t if u > mia_t else op_t)
        SCR.append(lambda c: WT(c, tag[0], 540, 760, 140 * pop_in(u, tt0, 0.12), tag[1], t, sw=18))
    label(u, t, op_t, "DIE GANZE PARTY…", "TANZT!", YEL)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.72, 0.78, eio(prog(u, 0, d))), fx=540, fy=lerp(1100, 1150, prog(u, 0, d)), rot=0.01 * math.sin(t * 3)))


def S16(t, u, d):
    """TWIST: Kevins Geburtstag eine Woche später – er pustet, Bob bekommt das Rennrad."""
    w, ui = [], []
    wk = V(16, 78.8); kg = V(16, 80.08); bl = V(16, 81.36); pf = V(16, 82.4); bb = V(16, 83.28); rr = V(16, 84.16)
    if u < kg - 0.2:
        w.append(lambda c: rays_bg(c, t, rgb("2ECC71"), rgb("58D68D")))
        ui.append(lambda c: calendar(c, 540, 1000, 1.3 * max(0.001, pop_in(u, 0.1, 0.3)), t, 31, 7, prog(u, wk, wk + 0.8)))
        label(u, t, wk, "", "EINE WOCHE SPÄTER…", YEL)
        return dict(world=w, ui=ui, cam=dict(z=0.8, fx=540, fy=1000))
    w.append(lambda c: party_room(c, t, wall=rgb("E2FBE6"), dots=rgb("A8E8B8"), banner="ALLES GUTE, KEVIN!", ban_col=KEV, seed=3))
    kp = kevin(x=560, y=FLOOR - 20, s=0.52, t=t, mouth="o" if bl < u < pf + 0.2 else "grin", euro=False, happy=u > bb + 0.3, look=(0, -0.3) if u < pf else (1, 0),
               arm_l=-0.3, arm_r=0.3, mirror=False)
    w.append(D(kp)); w.append(lambda c: party_hat(c, kp, KEV, YEL))
    bx = 860
    p = bob(x=bx, y=FLOOR - 20, s=0.5, t=t, mouth="smile" if u < bb else "o", es=1.0 + 0.6 * (u > bb), brow_up=55 * (u > bb), look=(-1, 0) if u < bb else (0, 0.5),
            mirror=True, arm_l=-2.6 if u > rr else -0.3, arm_r=2.6 if u > rr else 0.3)
    w.append(D(p)); w.append(lambda c: party_hat(c, p, BLUE, YEL))
    lit = [u < pf] * 10
    outs = [pf] * 10
    w.append(lambda c: cloth_table(c, 540, FLOOR - 60, 900, rgb("FFFFFF"), rgb("A8E8B8")))
    w.append(lambda c: bday_cake(c, 560, FLOOR - 52, 0.5, t, lit, u, outs, rgb("58D68D"), rgb("FFF3E0")))
    khx, khy = head_pos(kp)
    if bl < u < pf + 0.5:
        ui.append(lambda c: blow_wind(c, khx, khy + 40, -1, u, bl, 300))
        ui.append(lambda c: blow_wind(c, khx, khy + 40, 1, u, bl + 0.1, 300))
    if u > pf:
        sc = eback(prog(u, pf, pf + 0.35))
        ui.append(lambda c: puff(c, t, ST[16] + pf, bx, FLOOR - 200, 12, WHITE, 0.9, 260))
        ui.append(lambda c: (bicycle(c, bx - 60, FLOOR + 300, max(0.001, 0.8 * sc), t, 0.0, tag=0.0), bow(c, bx - 60, FLOOR + 300 - 290 * 0.8 * sc, max(0.001, 0.9 * sc), t)))
        IMPACTS.append((VA(16, 82.4), 0.6))
        ui.append(lambda c: [sparkle(c, bx + 240 * math.cos(k * 1.1 + t * 2), FLOOR + 80 + 150 * math.sin(k * 1.7 + t * 2), 18, 0.9) for k in range(7)])
    if u > bb:
        SCR.append(lambda c: WT(c, "MEIN RENNRAD!", 540, 780, 150 * pop_in(u, bb, 0.12), RED, t, sw=18) if u < bb + 0.6 else None)
        ui.append(lambda c: say(c, khx - 80, khy - 280, ["Für DICH,", "Bob!"], pop_in(u, bb + 0.6, 0.2), (0.2, 1), size=64, col=rgb("E8FFE8")))
        POST.append(lambda c: confetti(c, t, ST[16] + bb))
    label(u, t, pf, "KEVINS GEBURTSTAG…", "BOB KRIEGT DAS RENNRAD!", RED)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[16] + pf, 0.2)],
                cam=dict(z=lerp(0.92, 0.8, eio(prog(u, pf, pf + 0.6))), fx=lerp(600, 680, eio(prog(u, pf, pf + 0.6))), fy=lerp(1080, 1180, eio(prog(u, pf, pf + 0.6)))))


def S17(t, u, d):
    schreib = F(17, 0.5)
    folge = F(17, 0.8)
    w = [lambda c: rays_bg(c, t, rgb("2E86DE"), rgb("4A9BEE"))]
    kq = prog(u, 0, 0.3)

    def endcard(c):
        c.set_source_rgba(0.03, 0.04, 0.15, 0.45 * kq); c.paint()
        s1 = max(0.001, eback(prog(u, 0.05, 0.35)))
        c.save(); c.translate(540, 540); c.scale(s1, s1); c.translate(-540, -540)
        text_out(c, "Was würdest DU dir", 540, 420, 84, WHITE, sw=14)
        text_out(c, "wünschen –", 540, 545, 110, YEL, sw=16)
        text_out(c, "für deinen Nachbarn?", 540, 665, 80, rgb("FF9F43"), sw=16)
        c.restore()
        s2 = max(0.001, eback(prog(u, 0.4, 0.7)))
        pb = bob(x=360, y=1320, s=0.42 * s2, mouth="grin", happy=True, arm_l=-2.6, arm_r=2.6, t=t)
        kb = kevin(x=720, y=1320 - abs(math.sin(t * 5)) * 30, s=0.42 * s2, mouth="grin", euro=False, arm_l=-2.6, arm_r=2.6 + 0.3 * math.sin(t * 8), t=t, mirror=True)
        draw_bob(c, pb); party_hat(c, pb, BLUE, YEL); draw_bob(c, kb); party_hat(c, kb, KEV, YEL)
        text_out(c, "Schreib's in die Kommentare!", 540, 1430, 56 * max(0.001, eback(prog(u, schreib, schreib + 0.3))), YEL)
        s4 = max(0.001, eback(prog(u, folge, folge + 0.3)))
        pul = 1 + 0.06 * math.sin(max(0, u - folge - 0.3) * 8)
        c.save(); c.translate(540, 1570); c.scale(s4 * pul, s4 * pul)
        rrect(c, -330, -75, 660, 150, 75); fill_out(c, RED, 8)
        c.restore()
        text_out(c, "+ Folge Bob", 540, 1595, 72 * s4 * pul, WHITE, sw=10)
    return dict(world=w, ui=[], cam=dict(z=0.7, fx=540, fy=1000), post=[endcard])


FNS = [S0, S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16, S17]
BASE_IMPACTS = []
ZBOOST = {0: (1.0, 0), 7: (1.0, 0), 17: (1.0, 0), 3: (1.1, 80), 15: (1.2, 100), 16: (1.1, 40)}


def frame(ctx, t):
    B.CAPTIONS = CAPTIONS
    IMPACTS.clear(); IMPACTS.extend(BASE_IMPACTS)
    LAB.clear(); SCR.clear(); POST.clear()
    i = max(k for k in range(len(FNS)) if ST[k] <= t)
    i = min(i, len(FNS) - 1)
    r = FNS[i](t, t - ST[i], ST[i + 1] - ST[i])
    B.IMPACTS[:] = IMPACTS
    cam = dict(r.get("cam", {}))
    zb = ZBOOST.get(i, (1.15, 60))
    cam["z"] = cam.get("z", 1.0) * zb[0]; cam["fy"] = cam.get("fy", 960) + zb[1]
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
        os.makedirs("stills65", exist_ok=True)
        for ts in sys.argv[2:]:
            render_png(float(ts), f"stills65/f_{float(ts):05.2f}.png")
    elif sys.argv[1] == "st":
        print(ST, DUR)
    elif sys.argv[1] == "sheet":
        os.makedirs("stills65", exist_ok=True)
        ts = []
        for i in range(len(FNS)):
            for f in (0.3, 0.85):
                ts.append(round(ST[i] + f * (ST[i + 1] - ST[i]), 2))
        for tt in ts:
            render_png(tt, f"stills65/s_{tt:06.2f}.png")
        print(" ".join(f"stills65/s_{tt:06.2f}.png" for tt in ts))
    else:
        render_range(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
