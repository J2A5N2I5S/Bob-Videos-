#!/usr/bin/env python3
"""Was wäre, wenn dein Lieblingsessen plötzlich lebendig wird und wegläuft? (>60 s)

Neu: lebendige Pizza „Peppi“ mit Beinchen, Küchentisch mit Messer + Gabel, Sprung durchs Küchenfenster,
Weihnachtsmarkt-Verfolgung (Buden, Lichterketten, drehendes Karussell), Salami-Frisbees,
Eisbahn-Schlitterpartie, aufwachende Würstchen/Brezeln/Zuckerwatte, Hafen mit Steg + Ruderboot,
Riesen-Möwe im Sturzflug, Sprung ins eiskalte Wasser, Sonnenuntergang auf dem Meer,
Käsebrot am Abend – Twist: das Käsebrot zwinkert „Wir sind die Nächsten!“."""
import sys, os, math, random, subprocess
import cairo
import bob as B
from bob import (W, H, FPS, FLOOR, rgb, clamp, lerp, prog, eo, ei, eio, eback, bob, walk, draw_bob,
                 sparkle, heart, text_out, rrect, fill_out, line, background, head_pos, hearts_burst,
                 star, OUT, WHITE, YEL, GOLD, GREEN, GREY, RED, BLUE, PINK, TEAR, SKIN, FONT)
from bob3 import sweat
from bob4 import clouds
from bob12 import vignette, table
from bob13 import flash, snow
from bob14 import say, pop_in, wobble_text, bird, _eye
from bob17 import drops
from bob25 import lerp_c
from bob28 import pretzel
from bob33 import body_y
from bob35 import sky, stars, puff, X, hand_pos, lena, think_cloud, HOUSES, WOOD, WOOD2, SNOW
from bob36 import stall, gingerbread_heart, ice_rink, xmas_tree
from bob19 import string_lights
from bob32 import kitchen_bg
from bob37 import fridge
from bob41 import speed_lines
from bob44 import confetti, glow

try:
    from vo46_segments import SEGS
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


CRUST = rgb("F2C266"); TOMATO = rgb("E9563F"); CHEESE = rgb("FFE08A"); SALAMI = rgb("B0213F")
SEA = rgb("2E7FC4"); SEA2 = rgb("1F5E99"); ICEW = rgb("9FD8F5")
SAUS = rgb("D9774A"); COTTON = rgb("FFB3D9"); BREAD = rgb("E8B66A"); BREAD_IN = rgb("FFF0C8")
DUSK1 = rgb("23285E"); DUSK2 = rgb("7A5C9E")


# ------------------------------------------------------------------ Gesichter + Essensfiguren
def face(c, x, y, r, look=(0, 0), mouth="grin", happy=False, wink=0.0, blink=1.0, ma=1.0, brow=0.0, tears=0.0, t=0.0):
    """Gesicht mit Mittelpunkt (x, y), r = Augenradius."""
    for sg in (-1, 1):
        ex = x + sg * r * 1.25
        if sg > 0 and wink > 0.5:
            c.new_path(); c.arc(ex, y + r * 0.2, r * 0.8, math.pi * 1.1, math.pi * 1.9)
            c.set_source_rgb(*OUT); c.set_line_width(r * 0.32); c.stroke()
        else:
            _eye(c, ex, y, r, look, blink, happy)
        if brow:
            line(c, [(ex - r * 0.9, y - r * 1.35 - sg * brow * r * 0.3), (ex + r * 0.9, y - r * 1.35 + sg * brow * r * 0.3)], r * 0.28)
        if tears > 0:
            ph = (t * 1.6 + (sg > 0) * 0.5) % 1
            c.new_path(); c.arc(ex + sg * r * 0.6, y + r + ph * r * 3, r * 0.35, 0, 2 * math.pi); c.set_source_rgba(*TEAR, tears * (1 - ph)); c.fill()
    my = y + r * 1.7
    w = r * 1.1
    c.new_path()
    if mouth == "grin":
        c.move_to(x - w, my); c.curve_to(x - w * 0.5, my + w * 1.1 * ma, x + w * 0.5, my + w * 1.1 * ma, x + w, my); c.close_path()
        fill_out(c, rgb("7A1F2B"), r * 0.25)
    elif mouth == "o":
        c.save(); c.translate(x, my + w * 0.3); c.scale(w * 0.55 * ma, w * 0.75 * ma); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore()
        fill_out(c, rgb("7A1F2B"), r * 0.25)
    elif mouth == "sad":
        c.move_to(x - w * 0.8, my + w * 0.5); c.curve_to(x - w * 0.3, my - w * 0.1, x + w * 0.3, my - w * 0.1, x + w * 0.8, my + w * 0.5)
        c.set_source_rgb(*OUT); c.set_line_width(r * 0.3); c.stroke()
    elif mouth == "smirk":
        c.move_to(x - w * 0.8, my + w * 0.1); c.curve_to(x - w * 0.2, my + w * 0.4, x + w * 0.5, my + w * 0.3, x + w * 0.9, my - w * 0.3)
        c.set_source_rgb(*OUT); c.set_line_width(r * 0.3); c.stroke()
    else:
        c.move_to(x - w * 0.7, my); c.curve_to(x - w * 0.3, my + w * 0.5, x + w * 0.3, my + w * 0.5, x + w * 0.7, my)
        c.set_source_rgb(*OUT); c.set_line_width(r * 0.3); c.stroke()


def legs(c, x, y, top, s, t, run=0.0, spread=40, col=OUT):
    for sg, ph in ((-1, 0.0), (1, math.pi)):
        sw = math.sin(t * 16 + ph) * run
        fx = x + sg * spread * s + sw * 60 * s; fy = y - max(0, -math.cos(t * 16 + ph)) * 30 * s * run
        line(c, [(x + sg * spread * s, top), (fx, fy)], 14 * s / 0.8 + 2, col)
        c.new_path(); c.save(); c.translate(fx + 14 * s, fy); c.scale(1.6, 1.0); c.arc(0, 0, 18 * s / 0.8, math.pi, 2 * math.pi); c.restore(); c.close_path()
        fill_out(c, RED, 4)


def arms(c, x0, y0, x1, y1, s, a_l, a_r):
    ln = 120 * s / 0.8
    for (ax, ay), a, sg in (((x0, y0), a_l, -1), ((x1, y1), a_r, 1)):
        hx = ax + sg * math.cos(a) * ln; hy = ay - math.sin(a) * ln
        line(c, [(ax, ay), (hx, hy)], 12 * s / 0.8 + 2)
        c.new_path(); c.arc(hx, hy, 16 * s / 0.8, 0, 2 * math.pi); fill_out(c, WHITE, 4)


def pizza_guy(c, x, y, s, t, run=0.0, look=(0, 0), mouth="grin", happy=False, wink=0.0, a_l=0.4, a_r=0.4,
              rot=0.0, legs_on=1.0, salami=6, ma=1.0, tears=0.0, brow=0.0, steam=0.0, face_on=True):
    """Lebendige Pizza „Peppi“. (x, y) = Füße. s ~ 0.8 = normal."""
    R = 150 * s
    cy = y - (110 * s if legs_on > 0 else 0) - R
    c.save(); c.translate(x, y); c.rotate(rot); c.translate(-x, -y)
    if legs_on > 0:
        legs(c, x, y, cy + R * 0.8, s * legs_on, t, run)
    arms(c, x - R * 0.92, cy + R * 0.1, x + R * 0.92, cy + R * 0.1, s, a_l, a_r)
    c.new_path(); c.arc(x, cy, R, 0, 2 * math.pi); fill_out(c, CRUST, 8)
    c.new_path(); c.arc(x, cy, R * 0.8, 0, 2 * math.pi); c.set_source_rgb(*TOMATO); c.fill()
    # Käse-Flecken
    r0 = random.Random(4)
    for k in range(9):
        an = r0.uniform(0, 2 * math.pi); rr = r0.uniform(0.1, 0.62) * R
        c.new_path(); c.arc(x + math.cos(an) * rr, cy + math.sin(an) * rr, R * r0.uniform(0.12, 0.2), 0, 2 * math.pi)
        c.set_source_rgb(*CHEESE); c.fill()
    for k in range(salami):
        an = k * 2 * math.pi / 6 + 0.5
        sx, sy = x + math.cos(an) * R * 0.56, cy + math.sin(an) * R * 0.56
        if face_on and abs(sy - cy) < R * 0.35 and abs(sx - x) < R * 0.5:
            continue
        c.new_path(); c.arc(sx, sy, R * 0.15, 0, 2 * math.pi); fill_out(c, SALAMI, 4)
        c.new_path(); c.arc(sx - R * 0.04, sy - R * 0.04, R * 0.03, 0, 2 * math.pi); c.set_source_rgba(1, 1, 1, 0.5); c.fill()
    # Basilikum
    for k in range(3):
        an = 2.2 + k * 1.7
        c.save(); c.translate(x + math.cos(an) * R * 0.4, cy + math.sin(an) * R * 0.66); c.rotate(an); c.scale(1, 0.5)
        c.new_path(); c.arc(0, 0, R * 0.09, 0, 2 * math.pi); c.restore(); c.set_source_rgb(*rgb("3C9A3C")); c.fill()
    if face_on:
        face(c, x, cy - R * 0.2, R * 0.16, look, mouth, happy, wink, ma=ma, tears=tears, brow=brow, t=t)
    c.restore()
    if steam > 0:
        for k in range(3):
            ph = (t * 0.8 + k / 3) % 1
            c.new_path(); c.move_to(x - 50 * s + k * 50 * s, cy - R - ph * 160 * s)
            c.curve_to(x - 70 * s + k * 50 * s, cy - R - ph * 160 * s - 40 * s, x - 30 * s + k * 50 * s, cy - R - ph * 160 * s - 80 * s, x - 50 * s + k * 50 * s, cy - R - ph * 160 * s - 120 * s)
            c.set_source_rgba(1, 1, 1, 0.7 * (1 - ph) * steam); c.set_line_width(10 * s); c.stroke()
    return cy


def salami_disc(c, x, y, r, rot):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(1, 0.55)
    c.new_path(); c.arc(0, 0, r, 0, 2 * math.pi); fill_out(c, SALAMI, 5)
    for k in range(5):
        an = k * 1.3
        c.new_path(); c.arc(math.cos(an) * r * 0.5, math.sin(an) * r * 0.5, r * 0.12, 0, 2 * math.pi); c.set_source_rgba(1, 0.9, 0.9, 0.6); c.fill()
    c.restore()


def sausage_guy(c, x, y, s, t, run=0.0, look=(0, 0), mouth="grin", happy=False, rot=0.0, blink=1.0):
    top = y - 110 * s
    legs(c, x, y, top, s, t, run, spread=30)
    c.save(); c.translate(x, top - 110 * s); c.rotate(rot)
    rrect(c, -60 * s, -150 * s, 120 * s, 300 * s, 60 * s); fill_out(c, SAUS, 7)
    line(c, [(-30 * s, -120 * s), (-36 * s, 80 * s)], 6, rgb("F2A27A"), 0.7)
    face(c, 0, -60 * s, 18 * s, look, mouth, happy, blink=blink)
    c.restore()


def pretzel_guy(c, x, y, s, t, run=0.0, look=(0, 0), mouth="grin", happy=False, blink=1.0):
    top = y - 110 * s
    legs(c, x, y, top, s, t, run, spread=40)
    pretzel(c, x, top - 90 * s, 2.6 * s, 0.0)
    c.new_path(); c.arc(x, top - 100 * s, 70 * s, 0, 2 * math.pi); c.set_source_rgb(*rgb("B5652A")); c.fill()
    face(c, x, top - 120 * s, 17 * s, look, mouth, happy, blink=blink)


def cotton_guy(c, x, y, s, t, look=(0, 0), mouth="grin", happy=False, hop=0.0, blink=1.0):
    yy = y - hop
    line(c, [(x, yy), (x, yy - 220 * s)], 14 * s + 2, WHITE)
    line(c, [(x, yy), (x, yy - 220 * s)], 4, OUT, 0.5)
    r0 = random.Random(7)
    cx, cy = x, yy - 330 * s
    for k in range(9):
        an = k * 0.7; rr = 70 * s
        c.new_path(); c.arc(cx + math.cos(an) * rr, cy + math.sin(an) * rr * 0.9, r0.uniform(55, 75) * s, 0, 2 * math.pi); fill_out(c, COTTON, 5)
    c.new_path(); c.arc(cx, cy, 90 * s, 0, 2 * math.pi); c.set_source_rgb(*COTTON); c.fill()
    face(c, cx, cy - 20 * s, 18 * s, look, mouth, happy, blink=blink)


def cheese_bread(c, x, y, s, t, face_k=0.0, wink=0.0, look=(0, 0), mouth="smirk"):
    """Käsebrot auf Teller, (x, y) = Brotunterkante."""
    c.save(); c.translate(x, y); c.scale(s, s)
    c.new_path(); c.move_to(-170, 0); c.line_to(-170, -230); c.curve_to(-200, -360, -60, -380, 0, -320)
    c.curve_to(60, -380, 200, -360, 170, -230); c.line_to(170, 0); c.close_path(); fill_out(c, BREAD, 9)
    c.new_path(); c.move_to(-140, -20); c.line_to(-140, -225); c.curve_to(-165, -330, -60, -340, 0, -290)
    c.curve_to(60, -340, 165, -330, 140, -225); c.line_to(140, -20); c.close_path(); c.set_source_rgb(*BREAD_IN); c.fill()
    # Käse
    c.new_path(); c.move_to(-190, -250); c.line_to(190, -230); c.line_to(180, -40); c.line_to(120, 10); c.line_to(80, -40); c.line_to(-180, -60); c.close_path()
    fill_out(c, rgb("FFD23F"), 7)
    for hx, hy, hr in ((-110, -180, 22), (60, -110, 28), (120, -200, 16), (-40, -90, 14)):
        c.new_path(); c.arc(hx, hy, hr, 0, 2 * math.pi); c.set_source_rgb(*rgb("E8B520")); c.fill()
    if face_k > 0.01:
        c.push_group()
        face(c, 0, -190, 26, look, mouth, False, wink)
        c.pop_group_to_source(); c.paint_with_alpha(face_k)
    c.restore()


def plate(c, x, y, w=260):
    c.new_path(); c.save(); c.translate(x, y); c.scale(1, 0.22); c.arc(0, 0, w, 0, 2 * math.pi); c.restore(); fill_out(c, WHITE, 7)
    c.new_path(); c.save(); c.translate(x, y); c.scale(1, 0.22); c.arc(0, 0, w * 0.7, 0, 2 * math.pi); c.restore(); c.set_source_rgb(*rgb("E6EEF6")); c.fill()


def fork(c, x, y, rot, s=1.0):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    rrect(c, -10, 0, 20, 160, 8); fill_out(c, rgb("C9CCE0"), 5)
    rrect(c, -26, -70, 52, 76, 10); fill_out(c, rgb("C9CCE0"), 5)
    for k in range(3):
        line(c, [(-14 + k * 14, -70), (-14 + k * 14, -120)], 8, rgb("C9CCE0"))
    c.restore()


def knife(c, x, y, rot, s=1.0):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    rrect(c, -12, 0, 24, 140, 8); fill_out(c, rgb("8B5A3C"), 5)
    c.new_path(); c.move_to(-12, 0); c.line_to(-12, -170); c.curve_to(10, -170, 22, -120, 12, 0); c.close_path(); fill_out(c, rgb("D8DBEE"), 5)
    c.restore()


def gull(c, x, y, s, t, mirror=False, dive=0.0, beak=0.0):
    c.save(); c.translate(x, y); c.rotate((-0.5 if not mirror else 0.5) * dive); c.translate(-x, -y)
    bird(c, x, y, s, t, WHITE, WHITE, beak, mirror, 0.5 + 0.5 * math.sin(t * 14), 0, (1 if not mirror else 1, 0.5))
    # graue Flügelspitzen
    c.restore()


def boat(c, x, y, s, t, rock=True):
    ang = 0.05 * math.sin(t * 2.2) if rock else 0
    c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s)
    c.new_path(); c.move_to(-300, -90); c.line_to(300, -90); c.curve_to(270, 20, 170, 60, 0, 60); c.curve_to(-170, 60, -270, 20, -300, -90); c.close_path()
    fill_out(c, rgb("E27D3A"), 8)
    line(c, [(-285, -50), (285, -50)], 10, WHITE)
    text_out(c, "PEPPI", 0, 20, 46, WHITE, sw=6)
    c.restore()


def oar(c, x, y, ang, s=1.0):
    c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s)
    line(c, [(0, -160), (0, 200)], 14, rgb("C98A5A"))
    c.new_path(); c.save(); c.translate(0, 240); c.scale(0.45, 1); c.arc(0, 0, 70, 0, 2 * math.pi); c.restore(); fill_out(c, rgb("C98A5A"), 6)
    c.restore()


def water(c, t, y0, col=SEA, col2=SEA2, a=1.0, sun=None):
    c.rectangle(-900, y0, W + 1800, H + 900); c.set_source_rgba(*col, a); c.fill()
    for k in range(10):
        yy = y0 + 20 + k * k * 9
        c.new_path()
        for i in range(0, 40):
            xx = -300 + i * 50
            (c.move_to if i == 0 else c.line_to)(xx, yy + 8 * math.sin(i * 0.9 + t * 2.5 + k))
        c.set_source_rgba(1, 1, 1, 0.18); c.set_line_width(4 + k * 0.6); c.stroke()
    if sun:
        sx, sc = sun
        for k in range(8):
            ww = 260 - k * 26
            c.rectangle(sx - ww / 2 + 15 * math.sin(t * 2 + k), y0 + 20 + k * 45, ww, 14); c.set_source_rgba(1, 0.85, 0.4, 0.55 * sc); c.fill()


def harbor_bg(c, t, wy=None):
    wy = wy if wy is not None else FLOOR - 120
    sky(c, rgb("8EC9F2"), rgb("E3F3FF"))
    clouds(c, t * 20, 2.0, 7, -200)
    # Ferne: Leuchtturm + Hafenkräne
    lx = 900
    c.new_path(); c.move_to(lx - 45, wy); c.line_to(lx - 28, wy - 330); c.line_to(lx + 28, wy - 330); c.line_to(lx + 45, wy); c.close_path(); fill_out(c, WHITE, 6)
    for j in range(2):
        c.rectangle(lx - 40 + j * 6, wy - 90 - j * 110, 80 - j * 12, 36); c.set_source_rgb(*RED); c.fill()
    rrect(c, lx - 36, wy - 380, 72, 50, 8); fill_out(c, YEL, 5)
    for k, hx in enumerate((150, 330)):
        line(c, [(hx, wy), (hx, wy - 420)], 12, rgb("E8A33A")); line(c, [(hx - 40, wy - 420), (hx + 220, wy - 420)], 12, rgb("E8A33A"))
        line(c, [(hx + 180, wy - 420), (hx + 180, wy - 300 + 20 * math.sin(t + k))], 4)
    water(c, t, wy)


def pier(c, x1, y, t):
    """Holzsteg von links bis x1, Oberkante y."""
    for px in range(-200, int(x1), 140):
        rrect(c, px, y, 34, 420, 4); fill_out(c, WOOD2, 6)
    rrect(c, -900, y - 30, x1 + 900, 50, 4); fill_out(c, WOOD, 7)
    for px in range(-200, int(x1), 70):
        line(c, [(px, y - 28), (px, y + 18)], 3, WOOD2, 0.8)
    # Poller + Tau
    c.new_path(); rrect(c, x1 - 90, y - 90, 50, 64, 10); fill_out(c, rgb("44485A"), 6)
    c.new_path(); c.arc(x1 - 65, y - 92, 34, math.pi, 2 * math.pi); fill_out(c, rgb("44485A"), 6)


def market_scene(c, t, off=0.0, dusk=1.0, rink=False):
    sky(c, lerp_c(rgb("7FD0FF"), DUSK1, dusk), lerp_c(rgb("E6F7FF"), DUSK2, dusk))
    stars(c, t, dusk * 0.8, seed=3)
    snow(c, t, 0.6, 40)
    # Karussell (hinten, Parallaxe)
    kx = 540 - (off * 0.35) % 2200 + 700
    carousel(c, kx, FLOOR - 40, t)
    xmas_tree(c, kx - 700, FLOOR - 40, 0.9, t)
    # Buden
    labels = [("LEBKUCHEN", rgb("C0392B"), True), ("WÜRSTCHEN", rgb("2E86C1"), False), ("BREZELN", rgb("27AE60"), False), ("ZUCKERWATTE", PINK, False)]
    for k in range(-1, 8):
        bx = k * 480 - (off % 1920)
        lab, col, g = labels[k % 4]
        stall(c, bx, col, lab, t, 1.0, g)
        if lab == "WÜRSTCHEN":
            for j in range(3):
                rrect(c, bx - 110 + j * 80, FLOOR - 250, 60, 26, 13); fill_out(c, SAUS, 4)
        if lab == "BREZELN":
            for j in range(3):
                pretzel(c, bx - 90 + j * 90, FLOOR - 260, 0.8, 0.1 * j)
        if lab == "ZUCKERWATTE":
            for j in range(3):
                c.new_path(); c.arc(bx - 90 + j * 90, FLOOR - 290, 34, 0, 2 * math.pi); fill_out(c, COTTON, 4)
    # Lichterkette über allem
    pts = [(x - off % 400, 260 + 40 * (i % 2)) for i, x in enumerate(range(-400, 1600, 400))]
    string_lights(c, t, pts, 90, 10, 1.0)
    c.rectangle(-900, FLOOR - 40, W + 1800, H + 900); c.set_source_rgb(*SNOW); c.fill()
    line(c, [(-900, FLOOR - 40), (W + 900, FLOOR - 40)], 6)
    for k in range(-2, 12):
        xx = k * 160 - off % 160
        c.new_path(); c.arc(xx, FLOOR + 60 + (k % 3) * 70, 10, 0, 2 * math.pi); c.set_source_rgba(0.75, 0.85, 0.95, 0.8); c.fill()


def carousel(c, x, y, t):
    c.save(); c.translate(x, y); c.scale(0.9, 0.9)
    # Dach
    c.new_path(); c.move_to(-330, -620); c.line_to(0, -820); c.line_to(330, -620); c.close_path(); fill_out(c, rgb("E74C3C"), 7)
    for k in range(6):
        c.new_path(); c.move_to(-330 + k * 110, -620); c.line_to(0, -820); c.line_to(-330 + (k + 0.5) * 110, -620); c.close_path(); c.set_source_rgb(*WHITE); c.fill()
    rrect(c, -340, -630, 680, 50, 10); fill_out(c, GOLD, 6)
    rrect(c, -340, -60, 680, 60, 10); fill_out(c, GOLD, 6)
    line(c, [(0, -580), (0, -60)], 20, rgb("D99A1E"))
    for k in range(5):
        an = t * 1.6 + k * 2 * math.pi / 5
        px = 280 * math.sin(an); dep = math.cos(an)
        if dep < -0.2:
            continue
        line(c, [(px, -580), (px, -60)], 8, rgb("D99A1E"))
        hy = -300 + 40 * math.sin(t * 3 + k)
        c.new_path(); c.save(); c.translate(px, hy); c.scale(1.3, 0.8); c.arc(0, 0, 60, 0, 2 * math.pi); c.restore()
        fill_out(c, [WHITE, rgb("FFD180"), rgb("81D4FA"), PINK, rgb("A5D6A7")][k], 6)
        c.new_path(); c.arc(px + 70 * (1 if math.cos(an) > 0 else -1), hy - 50, 32, 0, 2 * math.pi)
        fill_out(c, [WHITE, rgb("FFD180"), rgb("81D4FA"), PINK, rgb("A5D6A7")][k], 6)
    for k in range(9):
        on = math.sin(t * 8 + k) > 0
        c.new_path(); c.arc(-300 + k * 75, -605, 9, 0, 2 * math.pi); c.set_source_rgb(*(YEL if on else WHITE)); c.fill()
    c.restore()


def sunset_sea(c, t, k=0.0):
    g = cairo.LinearGradient(0, -400, 0, FLOOR)
    g.add_color_stop_rgb(0, *lerp_c(rgb("FF8C42"), rgb("3B2C6B"), k))
    g.add_color_stop_rgb(0.6, *lerp_c(rgb("FFB36B"), rgb("C0507A"), k))
    g.add_color_stop_rgb(1, *lerp_c(rgb("FFE29A"), rgb("FF8C42"), k))
    c.rectangle(-900, -900, W + 1800, FLOOR + 900); c.set_source(g); c.fill()
    hy = FLOOR - 380
    sy = hy - 160 + 140 * k
    glow(c, 540, sy, 500, (1, 0.8, 0.4), 0.7)
    c.new_path(); c.arc(540, sy, 160, 0, 2 * math.pi); c.set_source_rgb(*rgb("FFD36B")); c.fill()
    for i in range(4):
        cx = (i * 380 + t * 18) % 1600 - 260
        c.new_path(); c.save(); c.translate(cx, 520 + i * 80); c.scale(150, 24); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore()
        c.set_source_rgba(1, 0.75, 0.75, 0.5); c.fill()
    water(c, t, hy, lerp_c(rgb("E0704A"), rgb("5A3A7A"), k), SEA2, 1.0, sun=(540, 1.0))


def home_kitchen(c, t, night=0.6):
    kitchen_bg(c, t)
    if night > 0:
        rrect(c, 120, 520, 320, 300, 14); fill_out(c, lerp_c(rgb("9FD7FF"), DUSK1, night), 10)
        stars_win = [(170, 580), (260, 640), (390, 560), (330, 760)]
        for sx, sy in stars_win:
            star(c, sx, sy, 10, t, YEL, night)
        line(c, [(280, 520), (280, 820)], 8, WOOD2); line(c, [(120, 670), (440, 670)], 8, WOOD2)
        c.rectangle(-900, -900, W + 1800, H + 1800); c.set_source_rgba(0.1, 0.1, 0.3, 0.25 * night); c.fill()
        # Lampe
        line(c, [(700, -400), (700, 380)], 6)
        c.new_path(); c.move_to(600, 460); c.line_to(640, 380); c.line_to(760, 380); c.line_to(800, 460); c.close_path(); fill_out(c, YEL, 6)
        glow(c, 700, 520, 420, (1, 0.9, 0.6), 0.35 * night)


def kitchen_window_open(c, k):
    """Fensterflügel aufschwingend (Fenster bei 120..440 x 520..820)."""
    if k <= 0:
        return
    rrect(c, 124, 524, 312, 292, 12); c.set_source_rgb(*rgb("7CC46B")); c.fill()
    c.new_path(); c.arc(330, 610, 50, 0, 2 * math.pi); c.set_source_rgb(*YEL); c.fill()
    for sg, x0 in ((-1, 120), (1, 440)):
        ww = 160 * (1 - 0.8 * k)
        xa = x0; xb = x0 - sg * ww
        c.new_path(); c.move_to(xa, 520); c.line_to(xb, 520 - 30 * k); c.line_to(xb, 820 + 30 * k); c.line_to(xa, 820); c.close_path()
        fill_out(c, rgb("BFE6FF"), 7)


def growl_lines(c, x, y, t, a=1.0):
    for k in range(3):
        r = 60 + k * 40 + 10 * math.sin(t * 20)
        c.new_path(); c.arc(x, y, r, -0.6, 0.6); c.set_source_rgba(*OUT, a * 0.8); c.set_line_width(7); c.stroke()
        c.new_path(); c.arc(x, y, r, math.pi - 0.6, math.pi + 0.6); c.stroke()


def shiver(p, t, k=1.0):
    p["x"] += 8 * math.sin(t * 60) * k
    return p


# ------------------------------------------------------------------ captions
CAPTIONS_RAW = [
    "Was wäre, wenn dein *Lieblingsessen* *lebendig* wird – und *wegläuft?*",
    "Bob will *reinbeißen…* doch die *Pizza* *hüpft* vom Teller!",
    "*„Nicht* *essen!“* – und *raus* aus dem *Fenster!*",
    "*Verfolgungsjagd* über den *Weihnachtsmarkt!*",
    "*Salami-Frisbees* fliegen Bob um die *Ohren!*",
    "Die Pizza *schlittert* – Bob landet auf dem *Hintern!*",
    "*Würstchen,* *Brezeln,* *Zuckerwatte* – *alle* wachen *auf!*",
    "Alle *flüchten* zum *Hafen* – ins *Ruderboot!*",
    "*„Wir* wollen die *Welt* *sehen!“*",
    "Bobs *Magen* *knurrt…* aber sein *Herz* ist *größer.*",
    "Eine *riesige* *Möwe* stürzt sich auf die *Pizza!*",
    "Bob *springt* ins *eiskalte* *Wasser!*",
    "Die Pizza *umarmt* ihn – *warm* wie aus dem *Ofen.*",
    "*Tschüss,* Peppi! Ab in den *Sonnenuntergang.*",
    "Zu Hause gibt's nur ein *Käsebrot…*",
    "Doch das *Käsebrot* *zwinkert:* *„Wir* sind die *Nächsten!“*",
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


# ------------------------------------------------------------------ scenes
def S0(t, u, d):
    """Hook: Pizza auf dem Teller springt auf, kriegt Beine, schaut in die Kamera."""
    w, ui = [], []
    rev = F(0, 0.45)
    w.append(lambda c: kitchen_bg(c, t))
    w.append(lambda c: table(c, 540, 900, FLOOR - 330))
    w.append(lambda c: plate(c, 540, FLOOR - 340, 260))
    q = eback(prog(u, rev - 0.4, rev + 0.1))
    hop = abs(math.sin(t * 6)) * 60 * (u > rev)
    w.append(lambda c: fork(c, 230, FLOOR - 360, -0.3)); w.append(lambda c: knife(c, 850, FLOOR - 360, 0.3))
    if u < rev - 0.4:
        def flat(c):
            c.save(); c.translate(540, FLOOR - 350); c.scale(1, 0.3); c.translate(-540, -(FLOOR - 350))
            pizza_guy(c, 540, FLOOR - 350 + 150 * 1.1, 1.1, t, legs_on=0, face_on=False, a_l=-1.6, a_r=-1.6)
            c.restore()
        w.append(flat)
    else:
        w.append(lambda c: pizza_guy(c, 540, FLOOR - 340 - hop, 1.0 * q + 0.01, t, run=0.3 * (u > rev), look=(0, 0), mouth="grin", ma=1.3,
                                     a_l=1.2 + 0.4 * math.sin(t * 9), a_r=1.2 - 0.4 * math.sin(t * 9)))
    pb = bob(x=170, y=FLOOR + 330, s=0.48, look=(1, -0.4), mouth="o" if u > rev else "grin", ma=1.4, es=1.0 + 0.5 * (u > rev), brow_up=40 * (u > rev),
             arm_l=-0.3 - 2.0 * (u > rev), arm_r=0.3 + 2.0 * (u > rev))
    w.append(X(pb))
    if u > rev:
        SCR.append(lambda c: wobble_text(c, "HÄÄÄ?!", 720, 1180, 160 * pop_in(u, rev), YEL, t, sw=18))
        ui.append(lambda c: puff(c, t, ST[0] + rev - 0.1, 540, FLOOR - 380, 10, WHITE, 0.8, 220))
    label(u, t, rev, "WAS WÄRE, WENN…", "DEIN ESSEN WEGLÄUFT!", rgb("FFB36B"))
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[0] + rev, 0.2)],
                cam=dict(z=lerp(1.15, 0.9, eio(prog(u, 0, d))), fx=540, fy=lerp(1150, 1080, eio(prog(u, 0, d)))))


def S1(t, u, d):
    """Bob freut sich, beißt zu – die Pizza hüpft weg, Bob beißt auf den Teller."""
    w, ui = [], []
    bite = F(1, 0.72); hop = F(1, 0.8)
    w.append(lambda c: kitchen_bg(c, t))
    w.append(lambda c: table(c, 600, 900, FLOOR - 330))
    w.append(lambda c: plate(c, 640, FLOOR - 340, 240))
    lean = eio(prog(u, bite - 0.9, bite))
    pb = bob(x=lerp(300, 420, lean), y=FLOOR + 120, s=0.56, look=(1, 0.3), mouth="o" if u > bite - 0.5 else "grin", ma=1.3 + 0.6 * lean,
             happy=u < bite - 0.9, rot=0.35 * lean, arm_l=-0.4, arm_r=1.4 + 0.3 * math.sin(t * 7))
    w.append(X(pb))
    if u < hop:
        wig = 0.06 * math.sin(t * 30) * (u > bite - 0.6)
        w.append(lambda c: (c.save(), c.translate(640, FLOOR - 360), c.scale(1, 0.32), c.rotate(wig), c.translate(-640, -(FLOOR - 360)),
                            pizza_guy(c, 640, FLOOR - 360 + 150, 1.0, t, legs_on=0, face_on=False, a_l=-1.6, a_r=-1.6), c.restore()))
        if u < bite - 0.8:
            ui.append(lambda c: [heart(c, 420 + 60 * k, 760 - 40 * k - 20 * math.sin(t * 4 + k), 0.8, PINK) for k in range(3)])
            hx, hy = head_pos(pb)
            ui.append(lambda c: (c.new_path(), c.arc(hx + 60, hy + 70 + (t * 80) % 60, 10, 0, 2 * math.pi), c.set_source_rgba(*TEAR, 0.9), c.fill()))
    else:
        q = eo(prog(u, hop, hop + 0.8))
        w.append(lambda c: pizza_guy(c, lerp(640, 900, q), FLOOR - 340 - 420 * math.sin(q * math.pi), 0.8, t, run=1.0, look=(-1, 0), mouth="o",
                                     a_l=2.2, a_r=2.2, rot=q * 2 * math.pi))
        SCR.append(lambda c: wobble_text(c, "HÜPF!", 760, 800, 130 * pop_in(u, hop), YEL, t, sw=16))
        ui.append(lambda c: text_out(c, "KNIRSCH!", 360, 980, 70 * pop_in(u, hop + 0.1), WHITE, sw=10))
    label(u, t, hop, "DIE GANZE WOCHE GEFREUT…", "DOCH SIE HÜPFT WEG!", YEL, a_size=84)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.95, 1.05, lean), fx=560, fy=1150, rot=0.015 * math.sin(t * 30) * (hop < u < hop + 0.4)))


def S2(t, u, d):
    """„Nicht essen!“ – Pizza rennt über die Arbeitsplatte und springt aus dem Fenster."""
    w, ui = [], []
    scream = F(2, 0.25); run = F(2, 0.55); jump = F(2, 0.8)
    w.append(lambda c: kitchen_bg(c, t))
    w.append(lambda c: kitchen_window_open(c, eo(prog(u, run, run + 0.4))))
    if u < run:
        px, py, rot = 760, FLOOR - 40, 0.0
        ru = 0.0
    elif u < jump:
        q = prog(u, run, jump)
        px, py, rot = lerp(760, 300, q), lerp(FLOOR - 40, FLOOR - 380, eo(min(1, q * 2))) - abs(math.sin(t * 12)) * 30, 0.0
        ru = 1.0
    else:
        q = prog(u, jump, jump + 0.7)
        px, py, rot = lerp(300, 290, q), lerp(FLOOR - 380, 640, eo(q)) - 200 * math.sin(q * math.pi), -q * 1.0
        ru = 1.0
    sc = lerp(0.75, 0.3, eo(prog(u, jump, jump + 0.7)))
    vis = u < jump + 0.75
    if vis:
        w.append(lambda c: pizza_guy(c, px, py, sc, t, run=ru, look=(-1, 0) if u > run else (0.2, 0), mouth="o", ma=1.5, brow=0.8,
                                     a_l=2.0 + 0.3 * math.sin(t * 20), a_r=2.0 - 0.3 * math.sin(t * 20), rot=rot))
    pb = bob(x=900, y=FLOOR + 300, s=0.5, look=(-1, -0.4), mouth="o", ma=1.5, es=1.3, brow_up=35, mirror=True,
             arm_l=-0.3, arm_r=0.3 + 2.2 * (u > jump))
    w.append(X(pb))
    if scream < u < run + 0.6:
        SCR.append(lambda c: say(c, 640, 760, ["NICHT ESSEN!"], pop_in(u, scream), tail=(0.6, 1), size=80, col=rgb("FFF3B0"), txtcol=RED))
    if u > run:
        ui.append(lambda c: speed_lines(c, t, 0.4, cx=px, cy=py - 200))
    if u > jump + 0.5:
        SCR.append(lambda c: wobble_text(c, "TSCHÜSSI!", 380, 800, 110 * pop_in(u, jump + 0.5), YEL, t, sw=14))
    label(u, t, jump, "„NICHT ESSEN!“", "RAUS AUS DEM FENSTER!", RED)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.86, 0.95, eio(prog(u, 0, d))), fx=540, fy=lerp(1150, 1000, eio(prog(u, jump - 0.5, d)))))


def S3(t, u, d):
    """Weihnachtsmarkt: Verfolgungsjagd an Buden + Karussell vorbei."""
    w, ui = [], []
    turn = F(3, 0.6)
    off = t * 520
    w.append(lambda c: market_scene(c, t, off, dusk=0.75))
    pz = 780 + 40 * math.sin(t * 2)
    w.append(lambda c: pizza_guy(c, pz, FLOOR + 130 - abs(math.sin(t * 16)) * 30, 0.6, t, run=1.0, look=(-1, 0) if u > turn else (1, 0),
                                 mouth="grin" if u > turn else "o", a_l=1.8, a_r=1.8 + 0.4 * math.sin(t * 20)))
    pb = bob(x=320 + 30 * math.sin(t * 1.5), y=FLOOR + 300, s=0.5, look=(1, 0), mouth="o", ma=1.3, brow=0.6, rot=0.15)
    walk(pb, t, 18, 0.6)
    w.append(X(pb))
    ui.append(lambda c: speed_lines(c, t, 0.35, cx=540, cy=1200))
    for k in range(4):
        q = (t * 0.6 + k / 4) % 1
        ui.append(lambda c, q=q, k=k: gingerbread_heart(c, lerp(1200, -150, q), 700 + 100 * k + 40 * math.sin(q * 9), 1.2, q * 6))
    if u > turn:
        SCR.append(lambda c: say(c, 760, 760, ["FANG MICH DOCH!"], pop_in(u, turn), tail=(0.3, 1), size=62, col=rgb("FFF3B0")))
    label(u, t, turn, "QUER ÜBER DEN…", "WEIHNACHTSMARKT!", rgb("FF8A80"))
    return dict(world=w, ui=ui, cam=dict(z=0.9, fx=540, fy=1100, rot=0.01 * math.sin(t * 9)))


def S4(t, u, d):
    """Salami-Frisbees – Bob duckt sich, eine klatscht ihm ins Gesicht."""
    w, ui = [], []
    th = F(4, 0.3); hit = F(4, 0.8)
    off = (ST[4] + 0) * 520 + u * 200
    w.append(lambda c: market_scene(c, t, off, dusk=0.8))
    pz = 800
    w.append(lambda c: pizza_guy(c, pz, FLOOR + 120, 0.65, t, run=0.2, look=(-1, 0), mouth="smirk",
                                 a_l=0.3, a_r=1.6 + 1.2 * math.sin(t * 9), salami=max(0, 6 - int(prog(u, th, hit) * 5))))
    duck_k = 1.0 if (th + 0.3 < u < hit - 0.2) else 0.0
    pb = bob(x=300, y=FLOOR + 300, s=0.5, look=(1, -0.2), mouth="o", ma=1.3, es=1.3, brow_up=30, sy=1.0 - 0.3 * duck_k,
             arm_l=-2.4 * duck_k - 0.3, arm_r=2.4 * duck_k + 0.3)
    w.append(X(pb))
    bx, by = head_pos(pb)
    for j in range(5):
        t0 = th + j * 0.3
        tgt_y = by - 160 if j < 4 else by
        if t0 < u < t0 + 0.7 and not (j == 4 and u > hit):
            q = (u - t0) / 0.7
            ui.append(lambda c, q=q, j=j, ty=tgt_y: salami_disc(c, lerp(pz - 80, -150 if j < 4 else bx, q) if j < 4 else lerp(pz - 80, bx, min(1, q * 0.7 / max(0.01, hit - t0))),
                                                         lerp(FLOOR - 300, ty, q) - 120 * math.sin(q * math.pi), 50, t * 20 + j))
    if u > hit:
        ui.append(lambda c: salami_disc(c, bx, by + 10, 70, 0.0))
        SCR.append(lambda c: wobble_text(c, "KLATSCH!", 540, 800, 150 * pop_in(u, hit), SALAMI, t, sw=18))
    else:
        SCR.append(lambda c: wobble_text(c, "FRISBEE!", 540, 800, 120 * pop_in(u, th), YEL, t, sw=16))
    label(u, t, hit, "SALAMI-FRISBEES!", "VOLL INS GESICHT!", SALAMI)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[4] + hit, 0.12, (1, 0.8, 0.8))],
                cam=dict(z=lerp(0.9, 1.0, eio(prog(u, 0, d))), fx=520, fy=1150, rot=0.03 * math.sin(t * 40) * (hit < u < hit + 0.4)))


def S5(t, u, d):
    """Eisbahn: Pizza dreht Pirouetten, Bob rutscht aus und landet auf dem Hintern."""
    w, ui = [], []
    slip = F(5, 0.55); land = slip + 0.55
    off = t * 160
    w.append(lambda c: ice_rink(c, t, off))
    q = prog(u, 0, d)
    w.append(lambda c: pizza_guy(c, lerp(900, 640, q), FLOOR + 60, 0.55, t, run=0.0, look=(-1, -0.2), mouth="grin", happy=True,
                                 a_l=2.5, a_r=2.5, rot=0.15 * math.sin(t * 4)))
    # Pizza-Pirouetten-Spuren
    ui.append(lambda c: [c.new_path() or c.arc(lerp(900, 640, q) - 80 * k, FLOOR + 80, 90, 0, math.pi) or c.set_source_rgba(1, 1, 1, 0.5) or c.set_line_width(5) or c.stroke() for k in range(3)])
    if u < slip:
        pb = bob(x=lerp(150, 380, eo(prog(u, 0, slip))), y=FLOOR + 260, s=0.5, look=(1, 0), mouth="wavy", ma=1.2, brow=0.6,
                 arm_l=-1.4 + 0.6 * math.sin(t * 12), arm_r=1.4 - 0.6 * math.sin(t * 12), rot=0.15 * math.sin(t * 8), leg_l=0.4 * math.sin(t * 9), leg_r=-0.4 * math.sin(t * 9))
    elif u < land:
        k = prog(u, slip, land)
        pb = bob(x=lerp(380, 460, k), y=FLOOR + 260 - 260 * math.sin(k * math.pi), s=0.5, look=(0, -1), mouth="o", ma=1.7, es=1.4,
                 arm_l=-2.6, arm_r=2.6, leg_l=-1.2 * k, leg_r=-1.4 * k, rot=-0.9 * k)
    else:
        pb = bob(x=470, y=FLOOR + 290, s=0.5, look=(0, 0), mouth="wavy", ma=1.2, sit=1.0, stars=1.0, t=t, arm_l=-0.9, arm_r=0.9)
    w.append(X(pb))
    if u > land:
        SCR.append(lambda c: wobble_text(c, "AUTSCH!", 540, 800, 160 * pop_in(u, land), YEL, t, sw=18))
        ui.append(lambda c: puff(c, t, ST[5] + land, 470, FLOOR + 290, 8, WHITE, 0.7, 180))
    else:
        SCR.append(lambda c: wobble_text(c, "WUIIII!", 760, 800, 110 * pop_in(u, 0.3), rgb("8FE3FF"), t, sw=14))
    label(u, t, land, "AB AUFS EIS…", "BOB LANDET AUF DEM HINTERN!", rgb("8FE3FF"), b_size=84)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[5] + land, 0.1)],
                cam=dict(z=lerp(0.9, 0.98, eio(prog(u, 0, d))), fx=540, fy=1150, rot=0.04 * math.sin(t * 40) * (land < u < land + 0.4)))


def S6(t, u, d):
    """Würstchen, Brezeln und Zuckerwatte wachen auf und hüpfen von den Buden."""
    w, ui = [], []
    w1 = F(6, 0.35); w2 = F(6, 0.55); w3 = F(6, 0.75)
    off = 300
    w.append(lambda c: market_scene(c, t, off, dusk=0.85))
    def wake(tw):
        return eback(prog(u, tw, tw + 0.35))
    for k, (tw, fn, x) in enumerate(((w1, "s", 220), (w2, "p", 540), (w3, "c", 860))):
        on = u > tw
        hop = abs(math.sin(t * 7 + k)) * 80 * on
        if fn == "s":
            w.append(lambda c, on=on, hop=hop, tw=tw: (sausage_guy(c, 200, FLOOR + 200 - hop, 0.75 * max(0.4, wake(tw)) if on else 0.3, t, run=0.6 * on, look=(0.5, -0.3), mouth="grin" if on else "line", happy=on, blink=1.0 if on else 0.08)))
        elif fn == "p":
            w.append(lambda c, on=on, hop=hop, tw=tw: pretzel_guy(c, 540, FLOOR + 240 - hop, 0.8 * max(0.4, wake(tw)) if on else 0.3, t, run=0.6 * on, mouth="grin" if on else "line", happy=on, blink=1.0 if on else 0.08))
        else:
            w.append(lambda c, on=on, hop=hop, tw=tw: cotton_guy(c, 880, FLOOR + 220, 0.75 * max(0.4, wake(tw)) if on else 0.3, t, look=(-0.5, -0.3), mouth="grin" if on else "line", happy=on, hop=hop, blink=1.0 if on else 0.08))
        if on:
            ui.append(lambda c, tw=tw, x=x: puff(c, t, ST[6] + tw, x, FLOOR + 50, 8, WHITE, 0.6, 140))
            ui.append(lambda c, tw=tw, x=x: sparkle(c, x + 80, FLOOR - 280, 40 * pop_in(u, tw), 1.0))
    pb = bob(x=540, y=FLOOR + 500, s=0.42, look=(0.6 * math.sin(t * 2), -0.5), mouth="grin", ma=1.4, es=1.3, brow_up=30, arm_l=-2.0, arm_r=2.0)
    pb["y"] -= abs(math.sin(t * 6)) * 20
    w.append(X(pb))
    w.append(lambda c: pizza_guy(c, 700, FLOOR + 500, 0.45, t, run=0.5, look=(-0.5, -0.3), mouth="grin", happy=True, a_l=2.4, a_r=2.4))
    if u > w1:
        SCR.append(lambda c: wobble_text(c, "SIE LEBEN!", 540, 800, 140 * pop_in(u, w1), YEL, t, sw=18))
    label(u, t, w1, "PLÖTZLICH…", "WÜRSTCHEN! BREZELN! ZUCKERWATTE!", rgb("FFB3D9"), b_size=72)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.82, 0.9, eio(prog(u, 0, d))), fx=540, fy=1200))


def S7(t, u, d):
    """Hafen: alle Leckereien springen vom Steg ins Ruderboot."""
    w, ui = [], []
    wy = FLOOR - 120
    w.append(lambda c: harbor_bg(c, t, wy))
    w.append(lambda c: boat(c, 760, wy + 70, 0.9, t))
    w.append(lambda c: pier(c, 480, wy - 20, t))
    jumpers = [("pz", F(7, 0.2)), ("s", F(7, 0.4)), ("p", F(7, 0.6)), ("c", F(7, 0.8))]
    for k, (kind, tj) in enumerate(jumpers):
        q = eio(prog(u, tj, tj + 0.6))
        x0 = 80 + k * 90; x1 = 600 + k * 100
        x = lerp(x0, x1, q); y = lerp(wy - 50, wy + 10, q) - 300 * math.sin(q * math.pi)
        if q >= 1:
            y = wy + 10 + 8 * math.sin(t * 2.2 + k)
        r = 0.0 if q in (0, 1) else 0
        if kind == "pz":
            w.append(lambda c, x=x, y=y, q=q: pizza_guy(c, x, y, 0.42, t, run=1.0 * (q < 1), look=(1, 0), mouth="grin", happy=q >= 1, a_l=2.2, a_r=2.2, legs_on=1.0))
        elif kind == "s":
            w.append(lambda c, x=x, y=y, q=q: sausage_guy(c, x, y, 0.42, t, run=1.0 * (q < 1), look=(1, 0), happy=q >= 1))
        elif kind == "p":
            w.append(lambda c, x=x, y=y, q=q: pretzel_guy(c, x, y, 0.45, t, run=1.0 * (q < 1), look=(1, 0), happy=q >= 1))
        else:
            w.append(lambda c, x=x, y=y, q=q: cotton_guy(c, x, y, 0.4, t, look=(1, 0), happy=q >= 1))
        if tj + 0.55 < u < tj + 0.9:
            ui.append(lambda c, x1=x1, tj=tj: drops(c, t, ST[7] + tj + 0.55, x1, wy + 40, 10, 0.5, seed=int(x1)))
    pb = bob(x=150, y=wy + 30, s=0.42, look=(1, 0), mouth="o", ma=1.4, brow_up=20, arm_l=-0.4, arm_r=1.8)
    walk(pb, t, 16, 0.5) if u < F(7, 0.3) else None
    w.append(X(pb))
    SCR.append(lambda c: wobble_text(c, "ALLE AN BORD!", 540, 800, 120 * pop_in(u, F(7, 0.3)), YEL, t, sw=16))
    label(u, t, F(7, 0.5), "AB ZUM HAFEN…", "INS RUDERBOOT!", rgb("8FE3FF"))
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.8, 0.88, eio(prog(u, 0, d))), fx=480, fy=1150))


def S8(t, u, d):
    """Pizza im Boot ruft traurig: „Wir wollen die Welt sehen!“"""
    w, ui = [], []
    wy = FLOOR - 120
    call = F(8, 0.25)
    w.append(lambda c: harbor_bg(c, t, wy))
    def crew(c):
        for k, kind in enumerate(("s", "p", "c")):
            xx = 600 + k * 120
            if kind == "s":
                sausage_guy(c, xx, wy + 20, 0.36, t, look=(-1, 0), mouth="sad")
            elif kind == "p":
                pretzel_guy(c, xx, wy + 20, 0.38, t, look=(-1, 0), mouth="sad")
            else:
                cotton_guy(c, xx, wy + 20, 0.34, t, look=(-1, 0), mouth="sad")
    w.append(crew)
    w.append(lambda c: pizza_guy(c, 640, wy + 40, 0.62, t, look=(-1, -0.2), mouth="sad" if u < call else "o", ma=1.0, tears=1.0, brow=-0.6,
                                 a_l=1.4 + 0.3 * math.sin(t * 3), a_r=0.2))
    w.append(lambda c: boat(c, 720, wy + 90, 1.05, t))
    w.append(lambda c: pier(c, 380, wy - 20, t))
    pb = bob(x=240, y=wy + 30, s=0.5, look=(1, 0), mouth="sad", ma=1.0, brow=0.6, arm_l=-0.3, arm_r=0.3)
    w.append(X(pb))
    if u > call:
        SCR.append(lambda c: say(c, 620, 640, ["Wir wollen die", "WELT SEHEN!"], pop_in(u, call), tail=(0.1, 1), size=66, col=rgb("FFF3DA")))
    ui.append(lambda c: [star(c, 640 + 300 * math.cos(t * 0.7 + k * 2), 900 + 60 * math.sin(t + k), 14, t, WHITE, 0.6) for k in range(3)])
    label(u, t, call, "DIE PIZZA RUFT…", "„WIR WOLLEN DIE WELT SEHEN!“", rgb("FFF3DA"), b_size=78)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.05, 0.08, 0.3), 0.3)],
                cam=dict(z=lerp(0.92, 1.05, eio(prog(u, 0, d))), fx=540, fy=1150))


def S9(t, u, d):
    """Close-up: Bobs Magen knurrt – dann leuchtet sein Herz."""
    w, ui = [], []
    growl = F(9, 0.15); heart_t = F(9, 0.6)
    wy = FLOOR - 120
    w.append(lambda c: harbor_bg(c, t, wy))
    w.append(lambda c: pier(c, 1300, wy - 20, t))
    pb = bob(x=540, y=wy - 30, s=0.75, look=(0.3 * math.sin(t * 1.2), 0.2), mouth="wavy" if u < heart_t else "smile", ma=1.0,
             brow=0.5 if u < heart_t else 0.0, arm_l=-0.3, arm_r=0.3 + (1.0 if u < heart_t else 0.0))
    if growl < u < heart_t:
        pb["sx"] = 1 + 0.04 * math.sin(t * 40)
    w.append(X(pb))
    by = body_y(pb, 0.3)
    if growl < u < heart_t:
        ui.append(lambda c: growl_lines(c, 540, by, t, 1.0))
        SCR.append(lambda c: wobble_text(c, "KNUUURR!", 540, 800, 140 * pop_in(u, growl), rgb("E8A33A"), t, sw=18))
        ui.append(lambda c: think_cloud(c, 820, 700, 170, 140, prog(u, growl + 0.3, growl + 0.7), 640, 760,
                                        lambda cc: pizza_guy(cc, 0, 120, 0.5, t, legs_on=0, face_on=False, a_l=-1.6, a_r=-1.6)))
    if u > heart_t:
        k = eback(prog(u, heart_t, heart_t + 0.4))
        hy = body_y(pb, -0.4)
        ui.append(lambda c: glow(c, 540, hy, 360 * k, (1, 0.5, 0.6), 0.7))
        ui.append(lambda c: heart(c, 540, hy, 2.2 * k * (1 + 0.08 * math.sin(t * 10)), PINK))
        SCR.append(lambda c: wobble_text(c, "BADUMM!", 540, 800, 130 * pop_in(u, heart_t), PINK, t, sw=16))
    label(u, t, heart_t, "BOBS MAGEN KNURRT…", "ABER SEIN HERZ IST GRÖSSER!", PINK, b_size=80)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.95, 1.12, eio(prog(u, 0, d))), fx=540, fy=lerp(1050, 1000, eio(prog(u, 0, d)))))


def S10(t, u, d):
    """Riesige Möwe stürzt sich aus dem Himmel auf die Pizza."""
    w, ui = [], []
    wy = FLOOR - 120
    grab = F(10, 0.7)
    w.append(lambda c: harbor_bg(c, t, wy))
    w.append(lambda c: pier(c, 330, wy - 20, t))
    q = prog(u, 0.2, grab)
    gx = lerp(1250, 700, eio(q)); gy = lerp(80, wy - 160, eio(q))
    lift = prog(u, grab, grab + 1.0)
    if u > grab:
        gx = lerp(700, 860, lift); gy = lerp(wy - 160, wy - 500, eo(lift))
    # Schatten über dem Boot
    w.append(lambda c: (c.new_path(), c.save(), c.translate(gx, wy + 60), c.scale(1, 0.2), c.arc(0, 0, 220 * (0.5 + q), 0, 2 * math.pi), c.restore(), c.set_source_rgba(0, 0, 0, 0.25 * q), c.fill()))
    pzx = 700; pzy = wy + 40
    if u > grab:
        pzx = gx + 90; pzy = gy + 160
    w.append(lambda c: pizza_guy(c, pzx, pzy, 0.5, t, run=1.0 * (u > grab), look=(0.5, -1), mouth="o", ma=1.6, brow=0.8,
                                 a_l=2.6 + 0.3 * math.sin(t * 25), a_r=2.6 - 0.3 * math.sin(t * 25), rot=0.2 * math.sin(t * 12) * (u > grab)))
    w.append(lambda c: boat(c, 720, wy + 90, 1.0, t))
    w.append(lambda c: gull(c, gx, gy, 1.6, t, mirror=True, dive=1.0 - lift, beak=1.0 if u < grab else 0.2))
    pb = bob(x=200, y=wy + 30, s=0.46, look=(1, -0.6), mouth="o", ma=1.7, es=1.5, brow_up=40, arm_l=-2.5, arm_r=2.5)
    pb["y"] -= abs(math.sin(t * 12)) * 15
    w.append(X(pb))
    if u < grab:
        ui.append(lambda c: speed_lines(c, t, 0.5 * q, cx=gx, cy=gy))
        SCR.append(lambda c: wobble_text(c, "KRÄÄÄH!", 540, 800, 150 * pop_in(u, 0.3), WHITE, t, sw=18))
    else:
        SCR.append(lambda c: wobble_text(c, "HIIILFE!", 760, 800, 140 * pop_in(u, grab), RED, t, sw=18))
    label(u, t, grab, "DA – EINE RIESEN-MÖWE!", "SIE SCHNAPPT SICH DIE PIZZA!", RED, b_size=80)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[10] + grab, 0.12)],
                cam=dict(z=lerp(0.82, 0.88, eio(prog(u, 0, d))), fx=540, fy=1100, rot=0.03 * math.sin(t * 35) * (grab < u < grab + 0.5)))


def S11(t, u, d):
    """Bob springt ins eiskalte Wasser und reißt die Pizza zurück."""
    w, ui = [], []
    wy = FLOOR - 120
    jump = F(11, 0.15); splash_t = F(11, 0.42); grab = F(11, 0.75)
    w.append(lambda c: harbor_bg(c, t, wy))
    w.append(lambda c: pier(c, 250, wy - 20, t))
    # Möwe hält Pizza knapp über dem Wasser
    gx = 760 + 30 * math.sin(t * 3); gy = wy - 260
    if u > grab:
        gx = lerp(760, 1300, prog(u, grab, grab + 0.8)); gy = lerp(wy - 260, 100, prog(u, grab, grab + 0.8))
    w.append(lambda c: gull(c, gx, gy, 1.4, t, mirror=False, dive=0.0, beak=0.2 if u < grab else 1.0))
    if u < jump:
        bx, byy, rot = 180, wy - 50, 0.0
        pose = dict(look=(1, -0.3), mouth="line", brow=0.7, arm_l=-2.6, arm_r=2.6, sy=0.9)
    elif u < splash_t:
        k = prog(u, jump, splash_t)
        bx, byy, rot = lerp(180, 520, k), lerp(wy - 50, wy + 120, k) - 400 * math.sin(k * math.pi), 1.2 * k
        pose = dict(look=(1, 0.5), mouth="o", ma=1.5, arm_l=-2.8, arm_r=2.8)
    else:
        k = eo(prog(u, splash_t, grab))
        bx, byy, rot = lerp(520, 700, k), wy + 260 - 140 * k + 12 * math.sin(t * 6), 0.0
        pose = dict(look=(1, -0.6), mouth="wavy" if u < grab else "grin", ma=1.3, brow=0.7, arm_l=-0.5, arm_r=2.9)
    pb = bob(x=bx, y=byy, s=0.5, rot=rot, **pose)
    if u > splash_t:
        shiver(pb, t, 0.6)
    w.append(X(pb))
    if u > splash_t:
        w.append(lambda c: water(c, t, wy + 40, SEA, SEA2, 0.85))
        ui.append(lambda c: [c.new_path() or c.arc(bx - 60 + k * 50, wy + 30 - ((t * 120 + k * 40) % 120), 10, 0, 2 * math.pi) or c.set_source_rgba(1, 1, 1, 0.8) or c.fill() for k in range(3)])
    hx, hy = hand_pos(pb, 1)
    if u < grab:
        w.append(lambda c: pizza_guy(c, gx + 60, gy + 170, 0.45, t, run=1.0, look=(-1, 0.5), mouth="o", ma=1.4, a_l=2.6, a_r=2.6))
    else:
        w.append(lambda c: pizza_guy(c, hx + 20, hy + 120, 0.45, t, run=0.0, look=(-1, 0), mouth="grin", happy=True, a_l=2.4, a_r=1.0))
        ui.append(lambda c: [text_out(c, "FEDERN!", 1000, 400 - 30 * k, 40, WHITE, 0.0) for k in range(1)])
        r0 = random.Random(5)
        for j in range(6):
            fq = prog(u, grab, grab + 1.4)
            ui.append(lambda c, j=j, fq=fq, dx=r0.uniform(-200, 200): (c.save(), c.translate(gx + dx * fq, gy + 300 * fq + 30 * math.sin(t * 4 + j)), c.rotate(t * 2 + j),
                                                                    c.scale(1, 0.4), c.new_path(), c.arc(0, 0, 30, 0, 2 * math.pi), c.restore(), c.set_source_rgba(1, 1, 1, 1 - fq), c.fill()))
    ui.append(lambda c: drops(c, t, ST[11] + splash_t, 520, wy + 40, 28, 1.2, seed=11))
    if splash_t < u < grab:
        SCR.append(lambda c: wobble_text(c, "PLATSCH!", 540, 800, 160 * pop_in(u, splash_t), rgb("8FE3FF"), t, sw=18))
        SCR.append(lambda c: wobble_text(c, "BRRR!", 540, 940, 90 * pop_in(u, splash_t + 0.5), WHITE, t, sw=12))
    if u > grab:
        SCR.append(lambda c: wobble_text(c, "HAB DICH!", 540, 800, 150 * pop_in(u, grab), YEL, t, sw=18))
    label(u, t, grab, "INS EISKALTE WASSER…", "IN LETZTER SEKUNDE!", rgb("8FE3FF"))
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[11] + splash_t, 0.12, (0.8, 0.9, 1))],
                cam=dict(z=lerp(0.85, 0.95, eio(prog(u, 0, d))), fx=560, fy=1050, rot=0.03 * math.sin(t * 35) * (splash_t < u < splash_t + 0.5)))


def S12(t, u, d):
    """Pizza umarmt den nassen Bob – warm wie frisch aus dem Ofen."""
    w, ui = [], []
    wy = FLOOR - 120
    hug = F(12, 0.2); warm = F(12, 0.55)
    w.append(lambda c: harbor_bg(c, t, wy))
    w.append(lambda c: pier(c, 1400, wy - 20, t))
    k = eio(prog(u, 0, hug))
    wk = prog(u, warm - 0.3, warm + 0.6)
    pb = bob(x=460, y=wy - 30, s=0.62, look=(1, 0), mouth="wavy" if u < warm else "grin", ma=1.0, happy=u > warm, blush=wk,
             arm_l=-0.3, arm_r=0.3 + 1.6 * k)
    if u < warm:
        shiver(pb, t, 1 - wk)
    w.append(X(pb))
    w.append(lambda c: pizza_guy(c, lerp(900, 640, k), wy - 30, 0.6, t, look=(-1, 0), mouth="grin", happy=u > hug, a_l=2.4 * k + 0.2, a_r=0.4, steam=wk,
                                 rot=-0.15 * k))
    if u < warm:
        hx, hy = head_pos(pb)
        ui.append(lambda c: [c.new_path() or c.arc(hx - 80 + j * 60, hy + 20 + ((t * 200 + j * 50) % 160), 12, 0, 2 * math.pi) or c.set_source_rgba(*TEAR, 0.9) or c.fill() for j in range(4)])
    ui.append(lambda c: glow(c, 560, 1000, 520 * wk, (1, 0.7, 0.3), 0.55 * wk))
    if u > hug:
        ui.append(lambda c: hearts_burst(c, t, ST[12] + hug, 560, 900, 9))
        SCR.append(lambda c: wobble_text(c, "KNUDDEL!", 540, 800, 140 * pop_in(u, hug), PINK, t, sw=18))
    if u > warm:
        SCR.append(lambda c: wobble_text(c, "SCHÖN WARM…", 540, 940, 100 * pop_in(u, warm), rgb("FFB36B"), t, sw=14))
    label(u, t, warm, "DIE PIZZA UMARMT IHN…", "WARM WIE AUS DEM OFEN!", rgb("FFB36B"))
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.95, 1.1, eio(prog(u, 0, d))), fx=560, fy=1060))


def S13(t, u, d):
    """Sonnenuntergang: das Boot schaukelt davon, Bob winkt mit Träne."""
    w, ui = [], []
    wave = F(13, 0.1)
    hy = FLOOR - 380
    q = prog(u, 0, d)
    w.append(lambda c: sunset_sea(c, t, 0.3 * q))
    bxp = lerp(640, 560, q); bs = lerp(0.6, 0.25, eio(q)); byp = lerp(hy + 160, hy + 30, eio(q))

    def far_boat(c):
        c.save(); c.translate(bxp, byp); c.scale(bs, bs)
        pizza_guy(c, -40, -40, 0.7, t, look=(-1, 0), mouth="grin", happy=True, a_l=2.4 + 0.4 * math.sin(t * 8), a_r=0.3)
        sausage_guy(c, 150, -50, 0.5, t, look=(-1, 0), happy=True)
        cotton_guy(c, -200, -50, 0.45, t, look=(-1, 0), happy=True)
        boat(c, 0, 50, 1.2, t)
        oar(c, 260, -40, 0.6 + 0.3 * math.sin(t * 3), 1.0)
        c.restore()
    w.append(far_boat)
    w.append(lambda c: pier(c, 340, FLOOR - 40, t))
    pb = bob(x=220, y=FLOOR - 50, s=0.62, look=(1, -0.2), mouth="smile", ma=1.0, brow=0.4, tears=0.8, tt=t, arm_l=-0.3,
             arm_r=2.4 + 0.5 * math.sin(t * 8) * (u > wave))
    w.append(X(pb))
    ui.append(lambda c: [c.new_path() or c.move_to(x0 - 20, 600 + 40 * k) or c.line_to(x0, 612 + 40 * k) or c.line_to(x0 + 20, 600 + 40 * k) or c.set_source_rgb(*OUT) or c.set_line_width(5) or c.stroke()
                         for k, x0 in enumerate(((t * 50 + 200) % 1300 - 100, (t * 40 + 700) % 1300 - 100))])
    SCR.append(lambda c: wobble_text(c, "TSCHÜSS, PEPPI!", 540, 800, 110 * pop_in(u, wave + 0.3), rgb("FFE29A"), t, sw=16))
    label(u, t, F(13, 0.45), "BOB WINKT ZUM ABSCHIED…", "AB IN DEN SONNENUNTERGANG!", rgb("FFB36B"), a_size=84, b_size=80)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.9, 0.85, eio(q)), fx=lerp(480, 540, eio(q)), fy=1080))


def S14(t, u, d):
    """Abends zu Hause: hungriger Bob schmiert sich ein Käsebrot."""
    w, ui = [], []
    spread = F(14, 0.55)
    w.append(lambda c: home_kitchen(c, t, 0.8))
    w.append(lambda c: table(c, 640, 760, FLOOR - 330))
    w.append(lambda c: plate(c, 640, FLOOR - 340, 220))
    w.append(lambda c: cheese_bread(c, 640, FLOOR - 345, 0.55 * prog(u, 0.2, 0.6) + 0.01, t))
    pb = bob(x=300, y=FLOOR + 160, s=0.55, look=(1, 0.4), mouth="sad", ma=1.0, brow=0.6, arm_l=-0.3, arm_r=1.5 + 0.35 * math.sin(t * 9) * (u > spread))
    w.append(X(pb))
    hx, hy = hand_pos(pb, 1)
    w.append(lambda c: knife(c, hx + 10, hy, 1.4 + 0.3 * math.sin(t * 9) * (u > spread), 0.8))
    by = body_y(pb, 0.3)
    ui.append(lambda c: growl_lines(c, pb["x"], by, t, 0.6 * (0.5 + 0.5 * math.sin(t * 2))))
    SCR.append(lambda c: wobble_text(c, "SEUFZ…", 540, 800, 110 * pop_in(u, 0.4), WHITE, t, sw=14))
    label(u, t, spread, "HUNGRIG NACH HAUSE…", "NUR EIN KÄSEBROT.", rgb("FFD23F"))
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.05, 0.05, 0.25), 0.3)],
                cam=dict(z=lerp(0.9, 0.98, eio(prog(u, 0, d))), fx=520, fy=1100))


def S15(t, u, d):
    """TWIST: Das Käsebrot zwinkert – „Wir sind die Nächsten!“, Kühlschrank wackelt."""
    w, ui = [], []
    wink = F(15, 0.35); talk = F(15, 0.62)
    w.append(lambda c: home_kitchen(c, t, 0.8))
    shake = 1.0 if u > talk else 0.0
    w.append(lambda c: (c.save(), c.translate(14 * math.sin(t * 50) * shake, 0), fridge(c, 900, t, note=0.0), c.restore()))
    if u > talk:
        for k in range(4):
            ui.append(lambda c, k=k: _eye(c, 830 + (k % 2) * 140, FLOOR - 860 + (k // 2) * 340, 22, (-1, 0.3), 1.0))
    w.append(lambda c: table(c, 560, 760, FLOOR - 330))
    w.append(lambda c: plate(c, 560, FLOOR - 340, 220))
    fk = prog(u, wink - 0.4, wink)
    wk = 1.0 if wink < u < wink + 0.6 or u > talk + 0.9 else 0.0
    w.append(lambda c: cheese_bread(c, 560, FLOOR - 345, 0.55, t, face_k=fk, wink=wk, look=(-1, 0), mouth="smirk" if u < talk else "grin"))
    pb = bob(x=310, y=FLOOR + 160, s=0.55, look=(1, 0.3), mouth="o" if u > wink else "sad", ma=1.5, es=1.0 + 0.5 * (u > wink), brow_up=40 * (u > wink),
             arm_l=-0.3 - 2.2 * (u > wink), arm_r=0.3 + 2.2 * (u > wink))
    if u > wink:
        pb["y"] -= abs(math.sin(t * 10)) * 20 * (1 - prog(u, wink, wink + 1.2))
    w.append(X(pb))
    if u > talk:
        SCR.append(lambda c: say(c, 620, 720, ["Wir sind die", "NÄCHSTEN!"], pop_in(u, talk), tail=(-0.1, 1), size=72, col=rgb("FFF3B0"), txtcol=RED))
    elif u > wink:
        SCR.append(lambda c: wobble_text(c, "*ZWINKER*", 600, 800, 110 * pop_in(u, wink), YEL, t, sw=14))
    label(u, t, talk, "DOCH DA… ZWINKERT DAS KÄSEBROT!", "„WIR SIND DIE NÄCHSTEN!“", RED, a_size=76, b_size=84)
    zq = eio(prog(u, wink - 0.3, wink + 0.5))
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[15] + talk, 0.15)],
                cam=dict(z=lerp(0.92, 1.3, zq), fx=lerp(540, 580, zq), fy=lerp(1100, 1080, zq),
                         rot=0.02 * math.sin(t * 30) * (talk < u < talk + 0.5)))


def S16(t, u, d):
    w, ui = [], []
    schreib = F(16, 0.5)
    folge = F(16, 0.8)
    w.append(lambda c: market_scene(c, t, t * 60, dusk=0.9))
    kq = prog(u, 0, 0.3)

    def endcard(c):
        c.set_source_rgba(0.04, 0.08, 0.15, 0.72 * kq); c.paint()
        s1 = max(0.001, eback(prog(u, 0.05, 0.35)))
        text_out(c, "Welches Essen", 540, 430, 84 * s1, WHITE, sw=14)
        text_out(c, "würde bei DIR", 540, 550, 84 * s1, rgb("FFB36B"), sw=14)
        text_out(c, "abhauen?", 540, 680, 110 * s1, YEL, sw=16)
        s2 = max(0.001, eback(prog(u, 0.4, 0.7)))
        pb = bob(x=360, y=1260, s=0.3 * s2, look=(0.5, -0.2), mouth="grin", ma=1.3, happy=True, arm_l=-0.3, arm_r=2.3)
        draw_bob(c, pb)
        pizza_guy(c, 720, 1260, 0.55 * s2, t, look=(-0.5, 0), mouth="grin", happy=True, wink=1.0 if math.sin(t * 3) > 0.7 else 0.0,
                  a_l=2.4 + 0.4 * math.sin(t * 8), a_r=0.6)
        text_out(c, "Schreib's in die Kommentare!", 540, 1360, 56 * max(0.001, eback(prog(u, schreib, schreib + 0.3))), YEL)
        s4 = max(0.001, eback(prog(u, folge, folge + 0.3)))
        pul = 1 + 0.06 * math.sin(max(0, u - folge - 0.3) * 8)
        c.save(); c.translate(540, 1500); c.scale(s4 * pul, s4 * pul)
        rrect(c, -330, -75, 660, 150, 75); fill_out(c, RED, 8)
        c.restore()
        text_out(c, "+ Folge Bob", 540, 1525, 72 * s4 * pul, WHITE, sw=10)
    return dict(world=w, ui=ui, cam=dict(z=0.85, fx=540, fy=1100), post=[endcard])


FNS = [S0, S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16]
IMPACTS += [(FA(0, 0.45), 0.4), (FA(1, 0.8), 0.3), (FA(4, 0.8), 0.4), (FA(5, 0.55) + 0.55, 0.6), (FA(10, 0.7), 0.4),
            (FA(11, 0.42), 0.6), (FA(15, 0.62), 0.5)]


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
        os.makedirs("stills46", exist_ok=True)
        for ts in sys.argv[2:]:
            render_png(float(ts), f"stills46/f_{float(ts):05.2f}.png")
    elif sys.argv[1] == "st":
        print(ST, DUR)
    else:
        render_range(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
