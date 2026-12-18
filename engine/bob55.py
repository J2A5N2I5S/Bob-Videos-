#!/usr/bin/env python3
"""Was wäre, wenn Bob jeden Tag ein Haustier mehr bekommt – und am siebten Tag ist es ein Drache? (>60 s)

Neu: Wochentags-Kalenderkarte mit Tierzähler, Karton vor der Haustür mit Goldfisch Blubb, Nacht-Zimmer mit
quietschendem Hamsterrad, Klassenzimmer mit singendem Papagei + Musiknoten, Garten-Jagd Welpe mit Papas Pantoffel,
Pinguin-Bauchrutscher + Eiswürfel-Badewanne, Känguru in der Küche + fliegende Geburtstagstorte an der Decke,
wackelndes Haus voller Tiere, Riesenschatten über der Stadt, Drachen-Auge im Fenster, Drache neben dem Bus,
Nachbarn kreischen, Kevin mit Netz-Wagen, Netz über dem Drachen, Drachenritt über die Dächer, Kevin im Heißluftballon,
Drachen-Nieser, Ententeich-PLATSCH, Kuschelsofa mit allen sieben Tieren, Twist: Kevin mit Halsband vor der Tür."""
import sys, os, math, random, subprocess
import cairo
import bob as B
from bob import (W, H, FPS, FLOOR, rgb, clamp, lerp, prog, eo, ei, eio, eback, bob, walk, draw_bob,
                 sparkle, heart, text_out, rrect, fill_out, line, background, head_pos, hearts_burst,
                 star, OUT, WHITE, YEL, GOLD, GREEN, GREY, RED, BLUE, PINK, TEAR, SKIN, FONT)
from bob12 import vignette
from bob13 import flash, moon
from bob14 import say, pop_in, wobble_text, dog, bird, fishbowl
from bob15 import hamster
from bob25 import lerp_c, porch, doorbell
from bob35 import town, puff, stars, room, NIGHT, WOOD, WOOD2
from bob35 import sky as sky35
from bob41 import speed_lines, box, draw_papa, draw_mama
from bob44 import glow, hot_air_balloon, kitchen
from bob32 import pond_bg, duck, bus
from bob53 import rooftops, big_net, net_over
from bob30 import crowd_row
from bob54 import sofa

try:
    from vo55_segments import SEGS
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


LENA = rgb("F5C542"); KEV = rgb("5DBB63"); MIA = rgb("4A90E2"); TOM = rgb("9B6DDB"); ALI = rgb("F28C38")
DRAG = rgb("8E6BE8"); DRAG2 = rgb("6B4FC4"); BELLY = rgb("FFD866"); HORN = rgb("FFF1C9"); WINGC = rgb("B79CFF")
PENG = rgb("2A2D3A"); KANG = rgb("C98A4E"); KANG2 = rgb("E8B987"); PARROT = rgb("3CC46B"); PARROT_H = rgb("FF5A5A")
FISHO = rgb("FF8C1A"); ICE = rgb("CFF1FF"); WATER = rgb("7FC8F0"); MAMA = rgb("FF8FB1"); PAPA = rgb("4A90E2")


def kevin(**kw):
    d = dict(body=KEV, cap=True, euro=True); d.update(kw); return bob(**d)


# ------------------------------------------------------------------ kleine Helfer
def eye(c, x, y, r, look=(0, 0), blink=1.0, happy=False):
    if happy:
        c.new_path(); c.arc(x, y + r * 0.4, r * 0.8, math.pi * 1.15, math.pi * 1.85)
        c.set_source_rgb(*OUT); c.set_line_width(r * 0.35); c.stroke(); return
    c.new_path(); c.save(); c.translate(x, y); c.scale(1, max(0.08, blink)); c.arc(0, 0, r, 0, 2 * math.pi); c.restore()
    fill_out(c, WHITE, max(3, r * 0.18))
    if blink > 0.3:
        c.new_path(); c.arc(x + look[0] * r * 0.4, y + look[1] * r * 0.4, r * 0.55, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
        c.new_path(); c.arc(x + look[0] * r * 0.4 - r * 0.2, y + look[1] * r * 0.4 - r * 0.22, r * 0.18, 0, 2 * math.pi); c.set_source_rgb(1, 1, 1); c.fill()


def ellipse(c, x, y, rx, ry, rot=0.0):
    c.new_path(); c.save(); c.translate(x, y); c.rotate(rot); c.scale(rx, ry); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore()


def tear_drops(c, x, y, t, a=1.0, sc=1.0):
    if a <= 0.01:
        return
    for k in range(2):
        ph = (t * 1.4 + k * 0.5) % 1
        c.new_path(); c.save(); c.translate(x, y + ph * 140 * sc); c.scale(0.7 * sc, 1 * sc); c.arc(0, 0, 14, 0, 2 * math.pi); c.restore()
        c.set_source_rgba(*TEAR, a * (1 - ph)); c.fill()


def notes(c, t, x, y, a=1.0, n=4):
    for k in range(n):
        ph = (t * 0.7 + k / n) % 1
        nx = x + 160 * math.sin(ph * 5 + k) ; ny = y - ph * 380
        c.save(); c.translate(nx, ny); c.rotate(0.2 * math.sin(t * 4 + k))
        ellipse(c, 0, 0, 26, 19, -0.4); c.set_source_rgba(*OUT, a * (1 - ph)); c.fill()
        line(c, [(22, -6), (22, -90)], 8, OUT, a * (1 - ph))
        if k % 2:
            line(c, [(22, -90), (60, -70)], 8, OUT, a * (1 - ph))
        c.restore()


# ------------------------------------------------------------------ Tiere
def penguin(c, x, y, s, t, slide=0.0, look=(0.4, 0), happy=False, flap=0.0, dirn=1, blink=1.0):
    """(x,y) = Füße. slide=1 → liegt auf dem Bauch (Rutschpose)."""
    if s <= 0.01:
        return
    c.save(); c.translate(x, y); c.scale(dirn * s, s)
    if slide > 0.01:
        c.translate(0, -60 * slide); c.rotate(math.pi / 2 * slide); c.translate(0, 60 * slide)
    for fx in (-45, 45):
        ellipse(c, fx, -8, 46, 18); fill_out(c, rgb("FF9F1C"), 6)
    fa = 0.4 + 0.6 * flap * abs(math.sin(t * 14))
    for sg in (-1, 1):
        c.save(); c.translate(sg * 100, -200); c.rotate(sg * fa)
        ellipse(c, sg * 10, 70, 28, 90, sg * 0.2); fill_out(c, PENG, 7)
        c.restore()
    ellipse(c, 0, -180, 115, 180); fill_out(c, PENG, 8)
    ellipse(c, 0, -150, 80, 130); c.set_source_rgb(*WHITE); c.fill()
    for ex in (-36, 36):
        eye(c, ex, -270, 22, look, blink, happy)
    c.new_path(); c.move_to(-26, -232); c.line_to(26, -232); c.line_to(0, -200); c.close_path(); fill_out(c, rgb("FF9F1C"), 5)
    for ex in (-62, 62):
        c.new_path(); c.arc(ex, -225, 12, 0, 2 * math.pi); c.set_source_rgba(1, 0.5, 0.6, 0.6); c.fill()
    c.restore()


def kangaroo(c, x, y, s, t, hop=0.0, dirn=1, look=(0.5, 0), happy=True, mouth="grin", baby=True):
    """(x,y)=Boden. Seitenansicht nach rechts (dirn=-1 links). hop = Sprunghöhe in px (Welt)."""
    if s <= 0.01:
        return
    c.save(); c.translate(x, y - hop); c.scale(dirn * s, s)
    tuck = clamp(hop / 120)
    # Schwanz
    c.new_path(); c.move_to(-90, -170); c.curve_to(-260, -120, -330, -40 + 60 * tuck, -380, -10 + 40 * tuck)
    c.curve_to(-300, -60, -220, -110, -80, -120); c.close_path(); fill_out(c, KANG, 8)
    # Fuß
    c.save(); c.translate(-20, -60); c.rotate(0.5 * tuck)
    rrect(c, -40, -20, 70, 90, 30); fill_out(c, KANG, 7)
    rrect(c, -30, 40, 190, 44, 22); fill_out(c, KANG, 7)
    c.restore()
    # Körper
    ellipse(c, 10, -230, 120, 175, 0.25); fill_out(c, KANG, 8)
    ellipse(c, 40, -200, 70, 110, 0.25); c.set_source_rgb(*KANG2); c.fill()
    # Beutel mit Baby
    c.new_path(); c.arc(55, -180, 62, 0.2, math.pi - 0.2); c.set_source_rgb(*OUT); c.set_line_width(6); c.stroke()
    if baby:
        c.new_path(); c.arc(55, -195, 34, 0, 2 * math.pi); fill_out(c, KANG, 5)
        eye(c, 62, -200, 9, (0.5, 0))
    # Ärmchen
    c.save(); c.translate(110, -300); c.rotate(0.6 + 0.3 * math.sin(t * 6))
    rrect(c, -14, 0, 28, 100, 14); fill_out(c, KANG, 6)
    c.restore()
    # Kopf
    c.save(); c.translate(80, -440)
    for ex, rot in ((-40, -0.25), (10, 0.15)):
        ellipse(c, ex, -95, 26, 70, rot); fill_out(c, KANG, 6)
        ellipse(c, ex, -95, 12, 45, rot); c.set_source_rgb(*PINK); c.fill()
    ellipse(c, 0, 0, 85, 70); fill_out(c, KANG, 8)
    ellipse(c, 70, 20, 60, 40); fill_out(c, KANG2, 6)
    c.new_path(); c.arc(118, 8, 12, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
    eye(c, 15, -15, 22, look, 1.0, happy and mouth == "grin" and False)
    if mouth == "grin":
        c.new_path(); c.arc(80, 30, 26, 0.3, math.pi - 0.6); c.set_source_rgb(*OUT); c.set_line_width(6); c.stroke()
    else:
        c.new_path(); c.arc(85, 42, 14, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
    c.restore()
    c.restore()


def parrot(c, x, y, s, t, sing=0.0, mirror=False, flap=0.0, look=(0.6, 0)):
    tk = sing * abs(math.sin(t * 9))
    bird(c, x, y, s, t, PARROT, PARROT_H, tk, mirror, flap, 0, look, False)


def hamster_wheel(c, x, y, s, t, spin=1.0, run=1.0):
    """Rad mit Hamster, (x,y)=Boden."""
    c.save(); c.translate(x, y); c.scale(s, s)
    line(c, [(-150, 0), (0, -220)], 14, GREY); line(c, [(150, 0), (0, -220)], 14, GREY)
    rrect(c, -200, -16, 400, 26, 10); fill_out(c, rgb("8A8AA0"), 6)
    ang = t * 9 * spin
    c.new_path(); c.arc(0, -220, 200, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.set_line_width(22); c.stroke()
    c.new_path(); c.arc(0, -220, 200, 0, 2 * math.pi); c.set_source_rgb(*rgb("5AC8FA")); c.set_line_width(12); c.stroke()
    for k in range(12):
        a = ang + k * math.pi / 6
        line(c, [(0, -220), (math.cos(a) * 195, -220 + math.sin(a) * 195)], 5, rgb("5AC8FA"), 0.9)
    c.new_path(); c.arc(0, -220, 20, 0, 2 * math.pi); fill_out(c, GREY, 5)
    hb = abs(math.sin(t * 22)) * 14 * run
    hamster(c, 0, -40 - hb, 0.62, t)
    if run > 0.3:
        for k in range(3):
            line(c, [(-230, -260 + k * 50), (-300 - 30 * k, -260 + k * 50)], 7, OUT, 0.5)
    c.restore()


def slipper(c, x, y, s, rot=0.0):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    ellipse(c, 0, 0, 110, 46); fill_out(c, rgb("4A6FD8"), 7)
    ellipse(c, 40, -6, 70, 38); fill_out(c, rgb("6D8CF0"), 6)
    c.new_path(); c.arc(40, -10, 18, 0, 2 * math.pi); fill_out(c, WHITE, 4)
    c.restore()


def ice_tub(c, x, y, s, t, ice=1.0):
    """Badewanne voller Eiswürfel, (x,y)=Boden."""
    c.save(); c.translate(x, y); c.scale(s, s)
    for lx in (-200, 200):
        c.new_path(); c.arc(lx, -18, 24, 0, 2 * math.pi); fill_out(c, GOLD, 6)
    r = random.Random(5)
    for k in range(int(14 * ice)):
        bx = r.uniform(-230, 230); by = -300 - r.uniform(0, 60) - 6 * math.sin(t * 2 + k)
        c.save(); c.translate(bx, by); c.rotate(r.uniform(-0.5, 0.5))
        rrect(c, -36, -36, 72, 72, 12); c.set_source_rgba(0.85, 0.96, 1, 0.95); c.fill_preserve()
        c.set_source_rgb(*OUT); c.set_line_width(5); c.stroke()
        line(c, [(-20, -18), (-4, -24)], 6, WHITE)
        c.restore()
    c.new_path(); c.move_to(-280, -300); c.line_to(280, -300); c.curve_to(280, -50, 200, -36, 170, -36); c.line_to(-170, -36)
    c.curve_to(-200, -36, -280, -50, -280, -300); c.close_path(); fill_out(c, rgb("F4F8FF"), 9)
    text_out(c, "EISBECKEN", 0, -150, 46, rgb("5AA9E6"), sw=6)
    c.restore()


def fish_free(c, x, y, s, t, look=(0.6, 0), happy=False, dirn=1):
    c.save(); c.translate(x, y); c.scale(dirn * s, s)
    c.new_path(); c.move_to(-60, 0); c.curve_to(-20, -55, 50, -55, 70, 0); c.curve_to(50, 55, -20, 55, -60, 0); c.close_path(); fill_out(c, FISHO, 6)
    c.new_path(); c.move_to(-60, 0); c.line_to(-110, -40 + 8 * math.sin(t * 9)); c.line_to(-110, 40 + 8 * math.sin(t * 9)); c.close_path(); fill_out(c, FISHO, 6)
    eye(c, 30, -12, 16, look, 1.0, happy)
    c.restore()


def dragon_wing(c, ax, ay, ang, col, k=1.0):
    c.save(); c.translate(ax, ay); c.rotate(ang); c.scale(k, k)
    pts = [(0, 0), (-60, -260), (-170, -420), (-420, -470), (-360, -330), (-300, -300), (-280, -190), (-190, -170), (-160, -70), (-70, -40)]
    c.new_path(); c.move_to(*pts[0])
    for p_ in pts[1:]:
        c.line_to(*p_)
    c.close_path(); fill_out(c, col, 8)
    for ex, ey in ((-420, -470), (-300, -300), (-190, -170)):
        line(c, [(-40, -150), (ex * 0.95, ey * 0.95)], 6, DRAG2, 0.8)
    c.restore()


def dragon(c, x, y, s, t, dirn=1, flap=0.0, mouth=0.0, tears=0.0, happy=False, blink=1.0, look=(0.5, 0.1), sniff=0.0,
           blush=0.0, sleep=0.0, legs=1.0, head_dy=0.0):
    """Freundlicher lila Drache. (x,y) = Boden zwischen den Füßen, Blick nach rechts (dirn=-1 links). s=1 ≈ 1000 px hoch."""
    if s <= 0.01:
        return
    c.save(); c.translate(x, y); c.scale(dirn * s, s)
    wa = flap * 0.7 * math.sin(t * 9)
    dragon_wing(c, -40, -520, -0.15 + wa, DRAG2, 0.95)
    # Schwanz
    tw = 0.3 * math.sin(t * 3)
    c.new_path(); c.move_to(-250, -320); c.curve_to(-480, -260, -560, -120 + 60 * tw, -720, -150 + 80 * tw)
    c.curve_to(-560, -60 + 40 * tw, -420, -130, -230, -200); c.close_path(); fill_out(c, DRAG, 9)
    tx, ty = -720, -150 + 80 * tw
    c.new_path(); c.move_to(tx, ty); c.line_to(tx - 70, ty - 60); c.line_to(tx - 20, ty + 10); c.line_to(tx - 70, ty + 70); c.close_path(); fill_out(c, BELLY, 6)
    # Beine
    if legs > 0.01:
        for lx, col in ((-170, DRAG2), (150, DRAG2), (-90, DRAG), (230, DRAG)):
            rrect(c, lx - 55, -260, 110, 260, 50); fill_out(c, col, 8)
            for k in range(3):
                c.new_path(); c.arc(lx - 30 + k * 30, -8, 16, math.pi, 2 * math.pi); fill_out(c, HORN, 4)
    # Körper
    ellipse(c, 0, -380, 330, 230); fill_out(c, DRAG, 10)
    ellipse(c, 110, -330, 190, 150, -0.2); c.set_source_rgb(*BELLY); c.fill()
    for k in range(4):
        c.new_path(); c.arc(110, -330 + k * 10, 60 + k * 35, 0.35 * math.pi, 0.75 * math.pi); c.set_source_rgba(*rgb("E0B040"), 0.8); c.set_line_width(6); c.stroke()
    # Rückenzacken
    for k in range(7):
        q = k / 6
        bx = lerp(-300, 180, q); by = -380 - 225 * math.sin(lerp(0.35, 2.4, q)) + 10
        c.new_path(); c.move_to(bx - 34, by + 12); c.line_to(bx, by - 60); c.line_to(bx + 34, by + 12); c.close_path(); fill_out(c, BELLY, 6)
    # Hals
    hx, hy = 360, -790 + head_dy + 14 * math.sin(t * 2.5)
    c.new_path(); c.move_to(120, -560); c.curve_to(200, -700, hx - 120, hy + 40, hx - 60, hy + 40); c.line_to(hx + 40, hy + 120)
    c.curve_to(330, -520, 300, -460, 260, -430); c.close_path(); fill_out(c, DRAG, 9)
    # Kopf
    c.save(); c.translate(hx, hy)
    for hxx in (-70, 10):
        c.new_path(); c.move_to(hxx - 22, -95); c.curve_to(hxx - 30, -170, hxx - 70, -200, hxx - 90, -215); c.curve_to(hxx - 20, -190, hxx + 20, -140, hxx + 26, -95)
        c.close_path(); fill_out(c, HORN, 6)
    ellipse(c, 0, 0, 165, 135); fill_out(c, DRAG, 9)
    ellipse(c, 150, 45, 125, 85); fill_out(c, DRAG, 9)
    sn = 1 + 0.25 * sniff * abs(math.sin(t * 12))
    for nx in (215, 250):
        ellipse(c, nx, 20, 12 * sn, 9 * sn); c.set_source_rgb(*OUT); c.fill()
    if mouth > 0.05:
        c.new_path(); c.move_to(60, 75); c.curve_to(120, 75 + 70 * mouth, 220, 80 + 60 * mouth, 260, 70); c.curve_to(200, 90, 120, 90, 60, 75); c.close_path()
        fill_out(c, rgb("7A1F3D"), 6)
        for tx_ in (110, 170, 225):
            c.new_path(); c.move_to(tx_ - 10, 80); c.line_to(tx_, 98); c.line_to(tx_ + 10, 80); c.close_path(); fill_out(c, WHITE, 3)
    else:
        c.new_path(); c.move_to(60, 80); c.curve_to(130, 110 if happy or sleep > 0.5 else 95, 210, 100, 255, 72)
        c.set_source_rgb(*OUT); c.set_line_width(8); c.stroke()
    if blush > 0.01:
        ellipse(c, 60, 40, 34, 20); c.set_source_rgba(1, 0.45, 0.6, 0.6 * blush); c.fill()
    bl = blink if sleep < 0.5 else 0.08
    for ex in (-30, 55):
        eye(c, ex, -35, 42, look, bl, happy and sleep < 0.5)
    if sleep > 0.5:
        for ex in (-30, 55):
            c.new_path(); c.arc(ex, -40, 30, 0.2, math.pi - 0.2); c.set_source_rgb(*OUT); c.set_line_width(8); c.stroke()
    c.restore()
    if tears > 0.01:
        c.save(); c.translate(hx, hy)
        tear_drops(c, -30, 10, t, tears, 1.2); tear_drops(c, 55, 10, t + 0.3, tears, 1.2)
        c.restore()
    dragon_wing(c, 60, -540, 0.1 - wa, WINGC, 1.05)
    c.restore()


def dragon_seat(x, y, s, dirn=1):
    return x + dirn * s * (-40), y - s * 600


def sneeze_cloud(c, t, t0, x, y, dirn=1, sc=1.0):
    d = t - t0
    if d < 0 or d > 1.4:
        return
    r = random.Random(7)
    for k in range(18):
        an = r.uniform(-0.5, 0.5); sp = r.uniform(250, 700)
        px = x + dirn * math.cos(an) * sp * d * sc; py = y + math.sin(an) * sp * d * sc
        rr = (40 + 60 * d) * sc * r.uniform(0.6, 1.2)
        col = (1, 0.55 + 0.3 * r.random(), 0.2) if k % 3 == 0 else (1, 1, 1)
        c.new_path(); c.arc(px, py, rr, 0, 2 * math.pi); c.set_source_rgba(*col, 0.85 * (1 - d / 1.4)); c.fill()


def collar(c, p, k=1.0, tag="8"):
    if k <= 0.01:
        return
    hx, hy = head_pos(p); s = p["s"]
    ny = hy + 150 * s
    c.save(); c.translate(hx, ny); c.scale(k, k)
    rrect(c, -110 * s, -22 * s, 220 * s, 44 * s, 20 * s); fill_out(c, RED, 6)
    for k2 in range(5):
        c.new_path(); c.arc(-80 * s + k2 * 40 * s, 0, 7 * s, 0, 2 * math.pi); c.set_source_rgb(*GOLD); c.fill()
    c.new_path(); c.arc(0, 60 * s, 34 * s, 0, 2 * math.pi); fill_out(c, GOLD, 5)
    text_out(c, tag, 0, 75 * s, 46 * s, OUT, sw=1)
    c.restore()


def day_card(c, t, name, n, k, col=YEL):
    """Kalenderkarte oben (Bildschirm-Koordinaten)."""
    if k <= 0.01:
        return
    c.save(); c.translate(540, 640); c.scale(0.62 * k, 0.62 * k); c.rotate(0.04 * math.sin(t * 2))
    rrect(c, -330, -110, 660, 220, 30); fill_out(c, WHITE, 10)
    rrect(c, -330, -110, 660, 70, 30); c.set_source_rgb(*RED); c.fill()
    rrect(c, -330, -110, 660, 220, 30); c.set_source_rgb(*OUT); c.set_line_width(10); c.stroke()
    for rx in (-200, 200):
        line(c, [(rx, -135), (rx, -85)], 16, GREY)
    text_out(c, name, 0, 40, 80, OUT, sw=1)
    if n:
        for j in range(7):
            cx = -240 + j * 80
            c.new_path(); c.arc(cx, 85, 22, 0, 2 * math.pi)
            if j < n:
                fill_out(c, col if j < 6 else DRAG, 5)
            else:
                c.set_source_rgb(*OUT); c.set_line_width(4); c.stroke()
    c.restore()


def my_house(c, x, base, t, shake=0.0, night=0.0, inner=None):
    """Bobs Haus von außen, (x, base) = Boden Mitte, 760 breit."""
    sh = shake * 8 * math.sin(t * 45)
    c.save(); c.translate(x + sh, base); c.rotate(shake * 0.02 * math.sin(t * 30))
    rrect(c, -380, -640, 760, 640, 10); fill_out(c, rgb("FFE3B3"), 10)
    c.new_path(); c.move_to(-440, -630); c.line_to(0, -950); c.line_to(440, -630); c.close_path(); fill_out(c, rgb("D9534F"), 10)
    rrect(c, 200, -900, 90, 170, 6); fill_out(c, rgb("A33A36"), 7)
    for (wx, wy) in ((-250, -520), (110, -520), (-250, -270)):
        rrect(c, wx, wy, 140, 150, 10); fill_out(c, lerp_c(rgb("BFE6FF"), rgb("FFE08A"), night), 7)
    rrect(c, 90, -260, 170, 260, 10); fill_out(c, rgb("A0522D"), 8)
    c.new_path(); c.arc(230, -130, 12, 0, 2 * math.pi); fill_out(c, GOLD, 4)
    if inner:
        inner(c)
    c.restore()


# ------------------------------------------------------------------ captions
CAPTIONS_RAW = [
    "Was wäre, wenn du *jeden* *Tag* ein *Haustier* *mehr* bekommst?",
    "*Montag:* ein Karton – darin Goldfisch *Blubb!*",
    "*Dienstag:* ein Hamster im Laufrad – *quietsch,* *quietsch!*",
    "*Mittwoch:* ein Papagei singt Bobs *Duschlied* vor der *Klasse!*",
    "*Donnerstag:* ein Welpe klaut Papas *Pantoffeln!*",
    "*Freitag:* ein Pinguin macht die Badewanne zum *Eisbecken!*",
    "*Samstag:* ein Känguru – und die *Torte* fliegt an die *Decke!*",
    "Das Haus *platzt* aus allen Nähten … morgen ist *Sonntag.*",
    "Die Erde *bebt.* Ein *riesiger* *Schatten* …",
    "Ein *DRACHE!* So groß wie ein *Bus!*",
    "Die Nachbarn *kreischen* – *Kevin* kommt mit einem *Netz!*",
    "*„Den* *verkaufe* *ich* *an* *den* *Zirkus!“*",
    "Bob reißt das Netz los – sie *fliegen* über die *Dächer!*",
    "Der Drache *niest* – Kevin landet im *Ententeich!*",
    "Alle *sieben* Tiere kuscheln – der Drache ist die *Heizung.*",
    "Montag klingelt es … *Kevin* *mit* *Halsband!*",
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


def card(u, t, name, n, col=YEL):
    POST.append(lambda c: day_card(c, t, name, n, eback(prog(u, 0.0, 0.3)), col))


def garden(c, t, night=0.0, off=0.0):
    town(c, t, snow=0.0, night=night, off=off)


# ------------------------------------------------------------------ Szenen
def S0(t, u, d):
    """Hook: Tiere ploppen um Bob auf (1..6), dann Riesen-Drachenkopf hinter dem Haus: !?"""
    w, ui = [], []
    drag_t = F(0, 0.82)
    w.append(lambda c: garden(c, t, 0.15 * prog(u, drag_t - 0.3, drag_t)))
    dq = eback(prog(u, drag_t - 0.25, drag_t + 0.3))
    if dq > 0.01:
        w.append(lambda c: dragon(c, 760, FLOOR + 900 - 700 * dq, 1.15, t, dirn=-1, mouth=0.6 * (u > drag_t), look=(-0.6, 0.4), flap=0.5))
        ui.append(lambda c: glow(c, 600, 700, 500, (0.7, 0.5, 1), 0.4 * dq))
    sc = u > drag_t
    p = bob(x=540, y=FLOOR + 260, s=0.62, mouth="o" if sc else "grin", happy=not sc and u > 0.4, es=1.5 if sc else 1.0, brow_up=35 * sc,
            t=t, look=(0, -0.6) if sc else (0, 0), arm_l=-2.6 if sc else -1.0, arm_r=2.6 if sc else 1.0)
    p["y"] -= 90 * eback(prog(u, drag_t, drag_t + 0.25)) * (1 - prog(u, drag_t + 0.25, drag_t + 0.6))
    w.append(lambda c: draw_bob(c, p))
    pets = [lambda c, k: fishbowl(c, 160, FLOOR + 150, 0.55 * k, t),
            lambda c, k: hamster(c, 920, FLOOR + 150, 0.55 * k, t),
            lambda c, k: parrot(c, 170, FLOOR - 260, 0.9 * k, t, sing=1.0),
            lambda c, k: dog(c, 900, FLOOR + 300, 0.5 * k, t, happy=True),
            lambda c, k: penguin(c, 300, FLOOR + 330, 0.55 * k, t, flap=1.0),
            lambda c, k: kangaroo(c, 780, FLOOR + 340, 0.55 * k, t, hop=60 * abs(math.sin(t * 6)), dirn=-1)]
    for k, f in enumerate(pets):
        t0 = 0.25 + k * 0.42
        kk = eback(prog(u, t0, t0 + 0.25))
        if kk > 0.01:
            w.append(lambda c, f=f, kk=kk: f(c, kk))
            ui.append(lambda c, t0=t0, k=k: puff(c, t, ST[0] + t0, [160, 920, 170, 900, 300, 780][k], [1550, 1550, 1150, 1650, 1700, 1700][k], 8, WHITE, 0.5, 120))
    n = sum(1 for k in range(6) if u > 0.25 + k * 0.42)
    if not sc and n:
        SCR.append(lambda c: WT(c, f"+{n}", 540, 760, 160 * pop_in(u, 0.25 + (n - 1) * 0.42, 0.12), YEL, t, sw=18))
    if sc:
        SCR.append(lambda c: WT(c, "!?", 540, 720, 220 * pop_in(u, drag_t, 0.15), RED, t, sw=20))
        IMPACTS.append((FA(0, 0.82), 0.6))
    label(u, t, drag_t, "WAS WÄRE, WENN…", "AM 7. TAG: EIN DRACHE?!", rgb("C9B4FF"), b_size=96)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[0] + drag_t, 0.15)],
                cam=dict(z=lerp(1.0, 0.78, eio(prog(u, drag_t - 0.3, drag_t + 0.4))), fx=540, fy=lerp(1250, 1050, eio(prog(u, drag_t - 0.3, drag_t + 0.4))),
                         rot=0.02 * math.sin(t * 30) * (drag_t < u < drag_t + 0.6)))


def S1(t, u, d):
    """Montag: Karton vor der Tür, Deckel springt auf, Goldglas mit Blubb steigt heraus."""
    w, ui = [], []
    card(u, t, "MONTAG", 1)
    lid_t = F(1, 0.4); out_t = F(1, 0.62)
    w.append(lambda c: porch(c, t, door_k=1.0))
    lid = eback(prog(u, lid_t, lid_t + 0.3))
    fq = eo(prog(u, out_t, out_t + 0.4))
    w.append(lambda c: fishbowl(c, 560, FLOOR + 140 - 260 * fq, 0.6 * max(0.01, fq), t, tk=abs(math.sin(t * 8)) * (u > out_t + 0.4)))
    w.append(lambda c: box(c, 560, FLOOR + 160, 0.8, lid))
    sc = u > lid_t
    p = bob(x=230, y=FLOOR + 250, s=0.55, mouth="grin" if u > out_t else ("o" if sc else "smile"), happy=u > out_t + 0.3, t=t, look=(1, 0.3),
            es=1.3 if sc and u < out_t else 1.0, arm_l=-0.3, arm_r=2.4 if u > out_t else 0.4)
    if u < 0.8:
        p["x"] = lerp(-100, 230, eo(prog(u, 0, 0.8))); walk(p, t, 14, 0.35)
    w.append(lambda c: draw_bob(c, p))
    if u > lid_t:
        ui.append(lambda c: puff(c, t, ST[1] + lid_t, 560, FLOOR - 40, 8, WHITE, 0.5, 140))
        ui.append(lambda c: sparkle(c, 700, FLOOR - 220, 34 * eback(prog(u, lid_t, lid_t + 0.3)), 0.9))
    if u > out_t + 0.3:
        SCR.append(lambda c: say(c, 780, 800, ["Blubb!"], pop_in(u, out_t + 0.3), tail=(-0.3, 1), size=70))
        ui.append(lambda c: hearts_burst(c, t, ST[1] + out_t + 0.3, 560, 1200, 5))
    label(u, t, out_t, "MONTAG…", "GOLDFISCH BLUBB!", rgb("FFB347"))
    return dict(world=w, ui=ui, cam=dict(z=lerp(1.12, 1.25, eio(prog(u, 0, d))), fx=480, fy=1230))


def S2(t, u, d):
    """Dienstag: Nachtzimmer, Hamsterrad quietscht, Bob hält Kissen auf die Ohren."""
    w, ui = [], []
    card(u, t, "DIENSTAG", 2)
    q_t = F(2, 0.68)
    w.append(lambda c: room(c, t, rgb("9FB4E8"), rgb("6A5A8A"), night=1.0, win=(700, 400, 280, 320),
                            outside=lambda c: (sky35(c, NIGHT, rgb("2A2F5B")), stars(c, t, 1.0))))
    w.append(lambda c: glow(c, 840, 560, 200, (1, 1, 0.8), 0.3))
    # Bett
    def bed(c):
        rrect(c, 60, FLOOR - 60, 560, 140, 20); fill_out(c, WOOD, 8)
        rrect(c, 40, FLOOR - 280, 60, 360, 16); fill_out(c, WOOD2, 8)
        rrect(c, 120, FLOOR - 120, 480, 80, 30); fill_out(c, rgb("7FB2FF"), 7)
    w.append(bed)
    shake = (u > q_t) * 6 * math.sin(t * 40)
    p = bob(x=300 + shake, y=FLOOR - 30, s=0.5, sit=1.0, mouth="frown" if u > 0.4 else "line", t=t, blink=0.15 if u < 0.4 else 1.0,
            es=1.0 + 0.3 * (u > q_t), brow=0.8 if u > 0.4 else None, arm_l=-2.7 if u > 0.4 else -0.2, arm_r=2.7 if u > 0.4 else 0.2, look=(0.6, 0))
    w.append(lambda c: draw_bob(c, p))
    w.append(lambda c: hamster_wheel(c, 820, FLOOR + 120, 0.95, t, spin=1.0 + 0.8 * (u > q_t)))
    if u < 0.4:
        SCR.append(lambda c: WT(c, "Z z z …", 320, 900, 80 * pop_in(u, 0.05), WHITE, t, sw=12))
    for k in range(3):
        tk = 0.5 + k * 0.45 if u < q_t else q_t + k * 0.3
        if u > tk:
            SCR.append(lambda c, k=k, tk=tk: WT(c, "QUIETSCH!", [760, 380, 640][k], [760, 880, 1000][k], 90 * pop_in(u, tk, 0.12), YEL, t + k, sw=14))
    label(u, t, F(2, 0.3), "DIENSTAG…", "EIN HAMSTER – DIE GANZE NACHT!", YEL, b_size=86)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0, 0, 0.15), 0.35)],
                cam=dict(z=0.95, fx=540, fy=1080, rot=0.01 * math.sin(t * 20) * (u > q_t)))


def S3(t, u, d):
    """Mittwoch: Klassenzimmer, Papagei auf Bobs Kopf singt, Noten, Klasse lacht, Bob wird rot."""
    w, ui = [], []
    card(u, t, "MITTWOCH", 3)
    sing_t = F(3, 0.45)
    w.append(lambda c: room(c, t, rgb("F3E3B5"), rgb("C98B55"), win=None))
    def board(c):
        rrect(c, 120, 430, 840, 360, 12); fill_out(c, rgb("2F5D50"), 14, rgb("8B5A3C"))
        text_out(c, "Mittwoch", 540, 540, 66, WHITE, 0.85, sw=1)
        text_out(c, "Musik", 540, 650, 54, YEL, 0.85, sw=1)
    w.append(board)
    sing = u > sing_t
    p = bob(x=540, y=FLOOR + 80, s=0.55, mouth="o" if sing else "smile", t=t, blush=1.0 * prog(u, sing_t + 0.3, sing_t + 0.8), es=1.0 + 0.3 * sing,
            look=(0, -0.5) if sing else (0, 0), arm_l=-0.3, arm_r=0.3)
    w.append(lambda c: draw_bob(c, p))
    hx, hy = head_pos(p)
    w.append(lambda c: parrot(c, hx - 10, hy - 70, 0.75, t, sing=1.0 if sing else 0.0, flap=0.6 * sing, look=(0.6, -0.2)))
    if sing:
        ui.append(lambda c: notes(c, t, hx + 140, hy - 140, 1.0, 5))
        SCR.append(lambda c: say(c, 800, 760, ["Lalala-", "laaa!"], pop_in(u, sing_t), tail=(-0.4, 1), size=56))
    ui.append(lambda c: crowd_row(c, t, FLOOR + 330, laugh=prog(u, sing_t + 0.4, sing_t + 0.8), seed=3, n=6, x0=60, dx=190))
    if u > sing_t + 0.6:
        SCR.append(lambda c: WT(c, "HAHAHA!", 820, 1150, 100 * pop_in(u, sing_t + 0.6), YEL, t, sw=16))
    label(u, t, sing_t, "MITTWOCH…", "DER PAPAGEI SINGT BOBS DUSCHLIED!", PARROT, b_size=80)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.92, 1.02, eio(prog(u, 0, d))), fx=540, fy=1150))


def S4(t, u, d):
    """Donnerstag: Welpe mit Pantoffel flitzt durch den Garten, Papa rennt im Socken hinterher."""
    w, ui = [], []
    card(u, t, "DONNERSTAG", 4)
    off = u * 900
    w.append(lambda c: garden(c, t, 0.0, off))
    def fence(c):
        for k in range(-3, 20):
            fx = k * 90 - off % 90
            rrect(c, fx, FLOOR - 170, 46, 170, 10); fill_out(c, WHITE, 6)
        line(c, [(-300, FLOOR - 120), (1400, FLOOR - 120)], 12, rgb("D9C9AA"))
    w.append(fence)
    def grass(c):
        c.rectangle(-900, FLOOR, W + 1800, 900); c.set_source_rgb(*rgb("7ED957")); c.fill()
        line(c, [(-900, FLOOR), (W + 900, FLOOR)], 6)
    w.append(grass)
    dx = 760 + 60 * math.sin(t * 3)
    hop = abs(math.sin(t * 14)) * 50
    w.append(lambda c: dog(c, dx, FLOOR + 230 - hop, 0.42, t, happy=True, wag=1.5))
    w.append(lambda c: slipper(c, dx + 20, FLOOR + 230 - hop - 115, 0.5, 0.3 * math.sin(t * 14)))
    pp = bob(x=280, y=FLOOR + 250, s=0.55, body=PAPA, mouth="o", es=1.3, brow=-0.4, t=t, look=(1, 0), rage=0.3)
    walk(pp, t, 18, 0.55); pp.update(arm_r=-2.4 + 0.3 * math.sin(t * 18))
    w.append(lambda c: draw_papa(c, pp))
    w.append(lambda c: slipper(c, 230, FLOOR + 250, 0.4, 0.0))
    ui.append(lambda c: speed_lines(c, t, 0.5, 540, 1100))
    SCR.append(lambda c: say(c, 320, 760, ["Mein", "Pantoffel!"], pop_in(u, 0.3), tail=(0, 1), size=58))
    if u > F(4, 0.7):
        SCR.append(lambda c: WT(c, "WUFF!", 820, 1650 - 160, 110 * pop_in(u, F(4, 0.7)), YEL, t, sw=16))
    label(u, t, F(4, 0.25), "DONNERSTAG…", "EIN WELPE KLAUT PAPAS PANTOFFEL!", rgb("C98A4E"), b_size=80)
    return dict(world=w, ui=ui, cam=dict(z=0.9, fx=540, fy=1080, rot=0.012 * math.sin(t * 6)))


def S5(t, u, d):
    """Freitag: Pinguin rutscht durchs Wohnzimmer, dann Badewanne voller Eiswürfel."""
    w, ui = [], []
    card(u, t, "FREITAG", 5)
    tub_t = F(5, 0.5)
    if u < tub_t:
        w.append(lambda c: room(c, t, rgb("BFE3C8"), rgb("C98B55"), win=(700, 420, 300, 320),
                                outside=lambda c: town(c, t)))
        w.append(lambda c: sofa(c, 330, FLOOR + 40, 0.6))
        q = prog(u, 0.1, tub_t)
        px = lerp(-150, 1250, q)
        w.append(lambda c: penguin(c, px, FLOOR + 230, 0.55, t, slide=1.0, look=(1, 0), happy=True))
        ui.append(lambda c: speed_lines(c, t, 0.5, 540, 1100))
        for k in range(4):
            ui.append(lambda c, k=k: puff(c, t, ST[5] + 0.3 + k * 0.4, lerp(-150, 1250, prog(0.3 + k * 0.4, 0.1, tub_t)) - 80, FLOOR + 220, 6, ICE, 0.5, 90))
        p = bob(x=820, y=FLOOR + 240, s=0.5, mouth="o", es=1.4, brow_up=30, t=t, look=(-1, 0.3), arm_l=-2.0, arm_r=2.0)
        w.append(lambda c: draw_bob(c, p))
        SCR.append(lambda c: WT(c, "WIIIIEEE!", 540, 780, 130 * pop_in(u, 0.2), ICE, t, sw=16))
    else:
        def bathroom(c):
            c.rectangle(-900, -900, W + 1800, FLOOR + 900); c.set_source_rgb(*rgb("D9F2FF")); c.fill()
            for i in range(-8, 20):
                for j in range(-8, 20):
                    rrect(c, i * 120 + 4, j * 120 + 4, 112, 112, 10); c.set_source_rgba(1, 1, 1, 0.5); c.fill()
            c.rectangle(-900, FLOOR, W + 1800, 900); c.set_source_rgb(*rgb("9FC5E8")); c.fill()
            line(c, [(-900, FLOOR), (W + 900, FLOOR)], 6)
        w.append(bathroom)
        w.append(lambda c: penguin(c, 640, FLOOR - 150 + 10 * math.sin(t * 4), 0.5, t, look=(-0.5, 0), happy=True, flap=1.0))
        w.append(lambda c: ice_tub(c, 620, FLOOR + 140, 1.0, t))
        p = bob(x=200, y=FLOOR + 250, s=0.52, mouth="o", es=1.3, t=t, look=(1, 0), arm_l=0.9, arm_r=-0.9, sx=1 + 0.03 * math.sin(t * 50))
        w.append(lambda c: draw_bob(c, p))
        ui.append(lambda c: sparkle(c, 620, 1100, 34, 0.8))
        SCR.append(lambda c: WT(c, "BRRRR!", 220, 820, 120 * pop_in(u, tub_t + 0.1), ICE, t, sw=16))
    label(u, t, tub_t, "FREITAG: EIN PINGUIN!", "BADEWANNE = EISBECKEN!", ICE, b_size=96)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[5] + tub_t, 0.12, (0.8, 0.95, 1))], cam=dict(z=0.92, fx=540, fy=1080))


def S6(t, u, d):
    """Samstag: Känguru hüpft durch die Küche, Mamas Torte fliegt an die Decke – KLATSCH."""
    w, ui = [], []
    card(u, t, "SAMSTAG", 6)
    fly_t = F(6, 0.55); splat = F(6, 0.8)
    w.append(lambda c: kitchen(c, t))
    kx = lerp(1250, 620, eo(prog(u, 0.0, fly_t)))
    hop = abs(math.sin(t * 7)) * 180
    w.append(lambda c: kangaroo(c, kx, FLOOR + 260, 0.62, t, hop=hop, dirn=-1, look=(-0.6, 0)))
    m = bob(x=300, y=FLOOR + 260, s=0.55, body=MAMA, mouth="o" if u > fly_t else "smile", es=1.0 + 0.5 * (u > fly_t), brow_up=30 * (u > fly_t),
            t=t, look=(0, -0.8) if u > fly_t else (1, 0), arm_l=-0.4, arm_r=-1.4 if u < fly_t else 2.6)
    w.append(lambda c: draw_mama(c, m))
    if u < fly_t:
        hx, hy = head_pos(m)
        w.append(lambda c: cake_small(c, hx + 140, hy + 160, 0.5, t))
    elif u < splat:
        q = prog(u, fly_t, splat)
        w.append(lambda c: cake_small(c, lerp(440, 560, q), lerp(1250, 380, eo(q)), 0.5, t, rot=q * 8))
    else:
        def ceiling_cake(c):
            c.save(); c.translate(560, 330)
            for k in range(9):
                an = k * 0.7
                ellipse(c, math.cos(an) * 120, math.sin(an) * 40 + 20, 70, 36, an); c.set_source_rgb(*rgb("FFC2D6")); c.fill()
            ellipse(c, 0, 10, 170, 70); fill_out(c, rgb("FF8FB8"), 7)
            for k in range(4):
                ph = (t * 1.2 + k / 4) % 1
                c.new_path(); c.arc(-90 + k * 60, 80 + ph * 500, 16, 0, 2 * math.pi); c.set_source_rgba(1, 0.75, 0.85, 1 - ph); c.fill()
            c.restore()
        w.append(ceiling_cake)
        SCR.append(lambda c: WT(c, "KLATSCH!", 540, 760, 160 * pop_in(u, splat, 0.15), PINK, t, sw=18))
    if u < splat:
        SCR.append(lambda c: WT(c, "HÜPF! HÜPF!", 540, 780, 110 * pop_in(u, 0.2), YEL, t, sw=16))
    label(u, t, fly_t, "SAMSTAG: EIN KÄNGURU!", "DIE TORTE FLIEGT AN DIE DECKE!", PINK, b_size=86)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[6] + splat, 0.12, (1, 0.85, 0.9))],
                cam=dict(z=lerp(0.9, 0.85, prog(u, fly_t, splat)), fx=540, fy=lerp(1100, 900, eio(prog(u, fly_t, splat))),
                         rot=0.03 * math.sin(t * 40) * (splat < u < splat + 0.4)))


def cake_small(c, x, y, s, t, rot=0.0):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    rrect(c, -150, -120, 300, 120, 20); fill_out(c, rgb("FF8FB8"), 8)
    rrect(c, -110, -210, 220, 100, 18); fill_out(c, rgb("FFF3E0"), 8)
    for k in range(5):
        rrect(c, -80 + k * 40, -280, 14, 70, 5); fill_out(c, [BLUE, YEL, GREEN, RED, PINK][k], 4)
        c.new_path(); c.arc(-73 + k * 40, -292 + 4 * math.sin(t * 12 + k), 10, 0, 2 * math.pi); c.set_source_rgb(*rgb("FFB347")); c.fill()
    c.restore()


def S7(t, u, d):
    """Haus platzt: wackelt, überall Tiere in Fenstern; Kalender springt auf SONNTAG, Bob schluckt."""
    w, ui = [], []
    sun_t = F(7, 0.55)
    w.append(lambda c: garden(c, t, 0.35 * prog(u, sun_t, d)))
    def inner(c):
        fishbowl(c, -180, -380, 0.4, t)
        dog(c, 180, -380, 0.3, t, happy=True)
        hamster(c, -180, -130, 0.35, t)
        parrot(c, -60, -940, 0.7, t, sing=1.0)
        penguin(c, 245, -880, 0.32, t, flap=1.0)
        kangaroo(c, 175, -20, 0.38, t, hop=20 * abs(math.sin(t * 6)), dirn=-1)
    w.append(lambda c: my_house(c, 560, FLOOR + 140, t, shake=1.0, inner=inner))
    p = bob(x=200, y=FLOOR + 300, s=0.5, mouth="o" if u > sun_t else "frown", es=1.3 + 0.3 * (u > sun_t), brow=0.6, t=t, look=(1, -0.4),
            arm_l=-0.3, arm_r=0.3, sx=1 + 0.03 * math.sin(t * 40) * (u > sun_t))
    w.append(lambda c: draw_bob(c, p))
    for k in range(4):
        ui.append(lambda c, k=k: puff(c, t, ST[7] + 0.3 + k * 0.5, 560 + [-300, 300, -200, 250][k], 900 + 200 * (k % 2), 6, WHITE, 0.5, 110))
    SCR.append(lambda c: WT(c, "KNARZ! KNACK!", 540, 760, 110 * pop_in(u, 0.15), YEL, t, sw=16) if u < sun_t else None)
    if u > sun_t:
        POST.append(lambda c: day_card(c, t, "SONNTAG", 6, eback(prog(u, sun_t, sun_t + 0.3)), YEL))
        SCR.append(lambda c: WT(c, "SCHLUCK …", 760, 1590, 90 * pop_in(u, sun_t + 0.3), WHITE, t, sw=14))
    label(u, t, sun_t, "DAS HAUS PLATZT…", "UND MORGEN IST SONNTAG …", rgb("C9B4FF"), b_size=90)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.82, 0.92, eio(prog(u, 0, d))), fx=520, fy=1000, rot=0.01 * math.sin(t * 25)))


def S8(t, u, d):
    """Sonntagmorgen: Erde bebt, riesiger Schatten zieht über die Stadt, Vögel fliehen."""
    w, ui = [], []
    quake = F(8, 0.3); shadow = F(8, 0.55)
    sq = eio(prog(u, shadow, d + 0.4))
    w.append(lambda c: garden(c, t, 0.15))
    w.append(lambda c: my_house(c, 760, FLOOR + 60, t, shake=1.0 * (u > quake), night=0.0))
    def shad(c):
        c.save(); c.translate(lerp(-900, 500, sq), 700)
        ellipse(c, 0, 0, 1100, 500); c.set_source_rgba(0.05, 0.02, 0.15, 0.6 * min(1, sq * 2)); c.fill()
        c.restore()
    w.append(shad)
    for k in range(5):
        ph = (t * 0.6 + k / 5) % 1
        w.append(lambda c, k=k, ph=ph: bird(c, lerp(500, 1300, ph) + k * 30, 500 + k * 70 - 200 * ph, 0.35, t, rgb("8A8AA0"), None, 0, False, 0.5 + 0.5 * math.sin(t * 25 + k)))
    p = bob(x=300, y=FLOOR + 290, s=0.52, mouth="o", es=1.4, brow=0.6, t=t, look=(0.3, -1), arm_l=0.9, arm_r=-0.9,
            sx=1 + 0.04 * math.sin(t * 50) * (u > quake))
    w.append(lambda c: draw_bob(c, p))
    if u < quake:
        SCR.append(lambda c: WT(c, "Psst …", 540, 780, 90 * pop_in(u, 0.1), WHITE, t, sw=12))
    else:
        SCR.append(lambda c: WT(c, "RUMMS … RUMMS …", 540, 780, 100 * pop_in(u, quake), YEL, t, sw=16))
        IMPACTS.append((FA(8, 0.3), 0.6)); IMPACTS.append((FA(8, 0.45), 0.6)); IMPACTS.append((FA(8, 0.6), 0.6))
    label(u, t, shadow, "SONNTAGMORGEN…", "EIN RIESIGER SCHATTEN!", rgb("C9B4FF"))
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.05, 0, 0.15), 0.3 + 0.5 * sq)],
                cam=dict(z=lerp(0.9, 0.8, sq), fx=560, fy=1000))


def window_scene(c, t, u, open_eye, sniff, bob_pull=0.0):
    wx, wy, ww, wh = 520, 360, 500, 600
    c.rectangle(-900, -900, W + 1800, FLOOR + 900); c.set_source_rgb(*rgb("F2D7B5")); c.fill()
    c.rectangle(-900, FLOOR, W + 1800, 900); c.set_source_rgb(*rgb("C98B55")); c.fill()
    line(c, [(-900, FLOOR), (W + 900, FLOOR)], 6)
    c.save(); rrect(c, wx, wy, ww, wh, 10); c.clip()
    c.rectangle(wx, wy, ww, wh); c.set_source_rgb(*rgb("9FD8FF")); c.fill()
    dragon(c, wx + ww / 2 - 360 * 2.4 - 40 * sniff * math.sin(t * 10), wy + wh / 2 + 790 * 2.4 - 60, 2.4, t, dirn=1,
           blink=max(0.08, open_eye), look=(0.6, 0.2), sniff=sniff)
    c.restore()
    rrect(c, wx, wy, ww, wh, 10); c.set_source_rgb(*WOOD2); c.set_line_width(26); c.stroke()
    line(c, [(wx + ww / 2, wy), (wx + ww / 2, wy + wh)], 14, WOOD2)
    for sg, cx in ((-1, wx - 40), (1, wx + ww + 40)):
        sw_ = 40 * sniff * math.sin(t * 10)
        c.new_path(); c.move_to(cx - 70, wy - 40); c.line_to(cx + 70, wy - 40); c.curve_to(cx + 60 + sw_, wy + 300, cx + 80 + sw_, wy + 500, cx + 60 + sw_ * 1.5, wy + wh + 60)
        c.line_to(cx - 60 + sw_ * 1.5, wy + wh + 60); c.curve_to(cx - 60 + sw_, wy + 400, cx - 80, wy + 200, cx - 70, wy - 40); c.close_path(); fill_out(c, RED, 7)
    rrect(c, wx - 160, wy - 60, ww + 320, 30, 14); fill_out(c, WOOD, 6)


def S9(t, u, d):
    """DRACHE! Riesiges Auge im Fenster → Straße mit Bus zum Größenvergleich → Schnüffeln am Fenster."""
    w, ui = [], []
    a_end = F(9, 0.3); b_end = F(9, 0.62)
    if u < a_end:
        oe = prog(u, 0.1, 0.45)
        w.append(lambda c: window_scene(c, t, u, oe, 0.0))
        p = bob(x=230, y=FLOOR + 250, s=0.5, mouth="o", es=1.6, brow_up=35, t=t, look=(1, -0.5), arm_l=-2.6, arm_r=2.6)
        p["y"] -= 70 * eback(prog(u, 0.45, 0.65)) * (1 - prog(u, 0.65, 1.0))
        w.append(lambda c: draw_bob(c, p))
        SCR.append(lambda c: WT(c, "EIN DRACHE!", 540, 1650 - 420, 150 * pop_in(u, 0.45, 0.15), RED, t, sw=20))
        IMPACTS.append((FA(9, 0.1), 0.8))
        label(u, t, 9, "EIN…", "", RED)
        return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[9] + 0.45, 0.12)], cam=dict(z=lerp(1.0, 0.95, prog(u, 0, a_end)), fx=600, fy=900))
    if u < b_end:
        w.append(lambda c: garden(c, t, 0.0))
        w.append(lambda c: bus(c, 260, FLOOR + 200, 1.0, 0.0, t))
        w.append(lambda c: dragon(c, 760, FLOOR + 220, 0.62, t, dirn=-1, look=(-0.5, 0.3), happy=True, flap=0.4))
        def ruler(c):
            line(c, [(-80, 1150), (-80, 1700)], 8, YEL); line(c, [(-110, 1150), (-50, 1150)], 8, YEL); line(c, [(-110, 1700), (-50, 1700)], 8, YEL)
        w.append(ruler)
        SCR.append(lambda c: WT(c, "SO GROSS WIE EIN BUS!", 540, 760, 110 * pop_in(u, a_end), YEL, t, sw=16))
        label(u, t, -1, "", "SO GROSS WIE EIN BUS!", YEL)
        return dict(world=w, ui=ui, cam=dict(z=0.78, fx=500, fy=1050))
    w.append(lambda c: window_scene(c, t, u, 1.0, 1.0))
    p = bob(x=lerp(230, 330, abs(math.sin(t * 5))), y=FLOOR + 250, s=0.5, mouth="o", es=1.3, t=t, look=(1, -0.5), arm_l=-0.5, arm_r=2.0,
            rot=0.15 * math.sin(t * 10))
    w.append(lambda c: draw_bob(c, p))
    for k in range(3):
        ui.append(lambda c, k=k: puff(c, t, ST[9] + b_end + 0.1 + k * 0.35, 650, 700, 6, WHITE, 0.5, 120))
    SCR.append(lambda c: WT(c, "SCHNÜFFEL!", 540, 1650 - 420, 120 * pop_in(u, b_end + 0.1), YEL, t, sw=16))
    label(u, t, -1, "", "ER SCHNÜFFELT AM FENSTER!", YEL, b_size=96)
    return dict(world=w, ui=ui, cam=dict(z=0.95, fx=600, fy=920, rot=0.015 * math.sin(t * 9)))


def S10(t, u, d):
    """Nachbarn kreischen und rennen, Kevin rollt mit Netz-Wagen heran."""
    w, ui = [], []
    kev_t = F(10, 0.38)
    w.append(lambda c: garden(c, t, 0.0))
    w.append(lambda c: dragon(c, 820, FLOOR + 40, 0.5, t, dirn=-1, look=(-0.6, 0), mouth=0.0, flap=0.2))
    if u < kev_t + 0.5:
        r = random.Random(4)
        for k in range(5):
            ph = (u * 0.7 + k / 5) % 1
            x = lerp(-200, 1250, ph) if k % 2 else lerp(1250, -200, ph)
            col = [LENA, MIA, TOM, ALI, rgb("FF6B6B")][k]
            p = bob(x=x, y=FLOOR + 280 + 30 * (k % 3), s=0.42, body=col, mouth="o", ma=1.4, es=1.5, brow_up=30, t=t + k, arm_l=-2.6, arm_r=2.6,
                    look=(0, -0.5), mirror=k % 2 == 0)
            walk(p, t + k, 18, 0.5); p.update(arm_l=-2.6, arm_r=2.6)
            w.append(lambda c, p=p: draw_bob(c, p))
        SCR.append(lambda c: WT(c, "AAAAAH!", 540, 760, 140 * pop_in(u, 0.1), WHITE, t, sw=18))
    if u > kev_t:
        q = eo(prog(u, kev_t, kev_t + 0.9))
        kx = lerp(-300, 300, q)
        def cart(c):
            rrect(c, kx - 170, FLOOR + 150, 340, 90, 12); fill_out(c, rgb("C8955A"), 8)
            for wx in (-110, 110):
                c.save(); c.translate(kx + wx, FLOOR + 250); c.rotate(t * 8 * (1 - q))
                c.new_path(); c.arc(0, 0, 45, 0, 2 * math.pi); fill_out(c, GREY, 7); line(c, [(-40, 0), (40, 0)], 6); c.restore()
        w.append(cart)
        kp = kevin(x=kx, y=FLOOR + 160, s=0.5, mouth="grin", es=0.7, brow=-0.7, t=t, look=(1, 0), arm_l=-0.4, arm_r=-2.0)
        w.append(lambda c: big_net(c, kx + 100, FLOOR + 120, 0.75, 0.25, t))
        w.append(lambda c: draw_bob(c, kp))
        SCR.append(lambda c: WT(c, "KEVIN!", 300, 900, 110 * pop_in(u, kev_t + 0.3), KEV, t, sw=16))
    label(u, t, kev_t, "DIE NACHBARN KREISCHEN…", "KEVIN KOMMT MIT EINEM NETZ!", KEV, b_size=90)
    return dict(world=w, ui=ui, cam=dict(z=0.85, fx=540, fy=1050, rot=0.01 * math.sin(t * 12)))


def S11(t, u, d):
    """Kevin: 'Den verkaufe ich an den Zirkus!' – Netz fällt über den Drachen, Drache weint."""
    w, ui = [], []
    drop = F(11, 0.5)
    w.append(lambda c: garden(c, t, 0.0))
    nq = eo(prog(u, drop, drop + 0.35))
    sad = u > drop + 0.3
    w.append(lambda c: dragon(c, 700, FLOOR + 120, 0.5, t, dirn=-1, look=(-0.5, 0.4) if sad else (-0.6, 0), tears=1.0 if sad else 0.0,
                              mouth=0.0, flap=0.0, head_dy=60 * nq))
    if u > drop:
        w.append(lambda c: net_over(c, 720, lerp(200, 1230, nq), 420, t, wig=1.0 if sad else 0.0, a=1.0))
    kp = kevin(x=230, y=FLOOR + 270, s=0.55, mouth="grin", es=0.7, brow=-0.8, rage=0.3, t=t, look=(1, 0), arm_l=-0.3,
               arm_r=-2.5 if u < drop else 2.4)
    w.append(lambda c: draw_bob(c, kp))
    if u < drop + 0.3:
        SCR.append(lambda c: say(c, 420, 760, ["Den verkaufe ich", "an den Zirkus!"], pop_in(u, 0.1), tail=(-0.2, 1), size=56, col=rgb("E8FFE8")))
        for k in range(4):
            an = t * 3 + k * math.pi / 2
            ui.append(lambda c, an=an: star(c, 230 + math.cos(an) * 180, 1080 + math.sin(an) * 60, 26, an, GOLD))
    else:
        SCR.append(lambda c: WT(c, "WIMMER …", 700, 760, 110 * pop_in(u, drop + 0.3), TEAR, t, sw=14))
    label(u, t, drop, "KEVIN:", "DAS NETZ FÄLLT!", KEV)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.1, 0.05, 0.2), 0.35 * prog(u, drop, d))],
                cam=dict(z=lerp(0.9, 1.0, eio(prog(u, 0, d))), fx=lerp(480, 640, eio(prog(u, drop - 0.3, drop + 0.4))), fy=1050))


def S12(t, u, d):
    """Bob klettert auf den Rücken, reißt das Netz weg – Abflug über die Dächer."""
    w, ui = [], []
    climb = F(12, 0.2); rip = F(12, 0.38); fly = F(12, 0.6)
    if u < fly:
        w.append(lambda c: garden(c, t, 0.0))
        sx, sy = dragon_seat(700, FLOOR + 120, 0.5, -1)
        w.append(lambda c: dragon(c, 700, FLOOR + 120, 0.5, t, dirn=-1, look=(0.5, -0.4) if u > climb else (-0.5, 0.4), tears=0.0 if u > rip else 0.8,
                                  happy=u > rip + 0.3, flap=1.0 if u > rip + 0.3 else 0.0, head_dy=60 * (1 - prog(u, rip, rip + 0.3))))
        cq = eo(prog(u, 0, climb))
        p = bob(x=lerp(150, sx, cq), y=lerp(FLOOR + 280, sy + 60, cq) - 160 * math.sin(cq * math.pi), s=0.38, sit=1.0 * (u > climb), mouth="grin",
                brow=-0.4, t=t, look=(1, 0), arm_l=-2.5 if u > rip else -0.5, arm_r=2.5 if u > rip else 1.5)
        w.append(lambda c: draw_bob(c, p))
        if u < rip:
            w.append(lambda c: net_over(c, 720, 1230, 420, t, wig=1.0))
        else:
            q = eo(prog(u, rip, rip + 0.5))
            w.append(lambda c: (c.save(), c.translate(720 + 700 * q, 1230 - 500 * q), c.rotate(q * 4), c.scale(1 - 0.6 * q, 1 - 0.6 * q),
                                net_over(c, 0, 0, 420, t), c.restore()))
            SCR.append(lambda c: WT(c, "RATSCH!", 540, 760, 150 * pop_in(u, rip, 0.15), YEL, t, sw=18))
        label(u, t, rip, "BOB KLETTERT HOCH…", "UND REISST DAS NETZ LOS!", YEL, b_size=96)
        return dict(world=w, ui=ui, cam=dict(z=0.88, fx=560, fy=1020))
    off = (u - fly) * 900
    w.append(lambda c: sky35(c, rgb("7FD0FF"), rgb("FFE8C2")))
    for k in range(4):
        cx = (k * 400 - off * 0.5) % 1600 - 250
        w.append(lambda c, cx=cx, k=k: [(c.new_path(), c.arc(cx + dx, 300 + k * 120, rr, 0, 2 * math.pi), c.set_source_rgba(1, 1, 1, 0.85), c.fill())
                                       for dx, rr in ((0, 60), (60, 80), (130, 55))])
    w.append(lambda c: rooftops(c, t, off, 1500))
    dy = 1380 + 40 * math.sin(t * 3)
    sx, sy = dragon_seat(520, dy, 0.75, 1)
    w.append(lambda c: dragon(c, 520, dy, 0.75, t, dirn=1, flap=1.0, happy=True, legs=0.0, look=(0.6, 0)))
    p = bob(x=sx, y=sy + 80, s=0.5, sit=1.0, mouth="grin", happy=True, t=t, arm_l=-2.6, arm_r=2.6)
    w.append(lambda c: draw_bob(c, p))
    ui.append(lambda c: speed_lines(c, t, 0.6, 540, 900))
    SCR.append(lambda c: WT(c, "JUHUUU!", 540, 760, 150 * pop_in(u, fly, 0.15), YEL, t, sw=18))
    label(u, t, -1, "", "ÜBER DIE DÄCHER!", YEL)
    return dict(world=w, ui=ui, cam=dict(z=0.9, fx=540, fy=1080, rot=0.02 * math.sin(t * 2)))


def S13(t, u, d):
    """Kevin im Heißluftballon jagt sie – Drache niest – PLATSCH in den Ententeich."""
    w, ui = [], []
    sneeze = F(13, 0.52); pond = F(13, 0.7)
    if u < pond:
        off = u * 600
        w.append(lambda c: sky35(c, rgb("7FD0FF"), rgb("FFE8C2")))
        w.append(lambda c: rooftops(c, t, off, 1560))
        dy = 1250 + 30 * math.sin(t * 3)
        w.append(lambda c: dragon(c, 760, dy, 0.6, t, dirn=-1, flap=1.0, legs=0.0, look=(-0.7, 0), mouth=0.5 * (sneeze - 0.4 < u < sneeze), happy=u > sneeze + 0.2))
        sx, sy = dragon_seat(760, dy, 0.6, -1)
        w.append(lambda c: draw_bob(c, bob(x=sx, y=sy + 70, s=0.42, sit=1.0, mouth="grin", t=t, look=(-1, 0), arm_l=-2.5, arm_r=0.3, mirror=True)))
        bq = prog(u, sneeze, pond)
        bx = lerp(lerp(-200, 250, eo(prog(u, 0, sneeze))), -500, ei(bq)); by = lerp(1450, 900, bq)
        def inner(c):
            draw_bob(c, kevin(x=0, y=-120, s=0.3, mouth="grin" if u < sneeze else "o", es=0.7 if u < sneeze else 1.5, brow=-0.7 if u < sneeze else 0.5,
                              t=t, look=(1, 0), arm_l=-0.3, arm_r=-2.2))
        w.append(lambda c: hot_air_balloon(c, bx, by, 0.75, t, inner, burner=1.0 if u < sneeze else 0.0))
        if u > sneeze:
            hx = 760 - 0.6 * 610
            ui.append(lambda c: sneeze_cloud(c, t, ST[13] + sneeze, hx, dy - 0.6 * 760, -1, 1.4))
            SCR.append(lambda c: WT(c, "HAAA-TSCHI!", 540, 760, 150 * pop_in(u, sneeze, 0.15), WHITE, t, sw=18))
            IMPACTS.append((FA(13, 0.52), 0.7))
        else:
            SCR.append(lambda c: WT(c, "KEVIN JAGT SIE!", 540, 760, 110 * pop_in(u, 0.2), KEV, t, sw=16))
        label(u, t, sneeze, "IM HEISSLUFTBALLON…", "DER DRACHE NIEST!", WHITE)
        return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[13] + sneeze, 0.12)], cam=dict(z=0.85, fx=540, fy=1150))
    w.append(lambda c: pond_bg(c, t))
    fq = prog(u, pond, pond + 0.5)
    kp = kevin(x=720, y=lerp(300, FLOOR + 260, ei(fq)), s=0.45, mouth="o", es=1.5, brow=0.5, t=t, arm_l=-2.6, arm_r=2.6, rot=fq * 0.6)
    if fq < 1:
        w.append(lambda c: draw_bob(c, kp))
    else:
        def wet_kev(c):
            k2 = kevin(x=720, y=FLOOR + 330, s=0.45, mouth="frown", es=1.0, brow=0.6, t=t, arm_l=-0.3, arm_r=0.3)
            c.save(); c.rectangle(-900, -900, W + 1800, FLOOR + 170 + 900); c.clip(); draw_bob(c, k2); c.restore()
            duck(c, 730, FLOOR + 30 - 0.45 * 540, 0.8, False, t, abs(math.sin(t * 8)))
        w.append(wet_kev)
        for k, (dx_, fl) in enumerate(((480, False), (950, True))):
            w.append(lambda c, dx_=dx_, fl=fl: duck(c, dx_, FLOOR + 160 + 6 * math.sin(t * 3 + dx_), 0.9, fl, t, abs(math.sin(t * 7 + dx_))))
        ui.append(lambda c: puff(c, t, ST[13] + pond + 0.5, 720, FLOOR + 150, 16, rgb("BFE6FF"), 0.9, 300))
        SCR.append(lambda c: WT(c, "PLATSCH!", 540, 700, 160 * pop_in(u, pond + 0.5, 0.15), rgb("9FE6FF"), t, sw=18))
        if u > pond + 1.0:
            SCR.append(lambda c: WT(c, "QUAK!", 820, 1650 - 120, 100 * pop_in(u, pond + 1.0), YEL, t, sw=14))
        IMPACTS.append((FA(13, 0.7) + 0.5, 0.8))
    label(u, t, -1, "", "PLATSCH – INS ENTENTEICH!", rgb("9FE6FF"))
    return dict(world=w, ui=ui, cam=dict(z=0.9, fx=640, fy=1100))


def S14(t, u, d):
    """Abends: alle sieben Tiere kuscheln mit Bob auf dem Sofa, Drache als warme Heizung dahinter."""
    w, ui = [], []
    heat = F(14, 0.55)
    w.append(lambda c: room(c, t, rgb("E8B98A"), rgb("A86B45"), night=0.5, win=(760, 380, 260, 300),
                            outside=lambda c: (sky35(c, NIGHT, rgb("2A2F5B")), stars(c, t, 1.0))))
    w.append(lambda c: glow(c, 540, 1150, 700, (1, 0.6, 0.3), 0.35 + 0.35 * prog(u, heat, heat + 0.6)))
    w.append(lambda c: dragon(c, 600, FLOOR + 60, 0.62, t, dirn=-1, sleep=1.0 if u < heat else 0.0, happy=u > heat, blush=1.0, legs=0.0, look=(0.3, 0.5)))
    w.append(lambda c: sofa(c, 540, FLOOR + 260, 0.95))
    w.append(lambda c: parrot(c, 330, FLOOR - 80, 0.55, t, mirror=False))
    w.append(lambda c: penguin(c, 760, FLOOR + 120, 0.34, t, happy=True, blink=1.0))
    p = bob(x=520, y=FLOOR + 130, s=0.42, sit=1.0, mouth="smile", happy=True, blush=0.5, t=t, arm_l=-0.3, arm_r=0.3)
    w.append(lambda c: draw_bob(c, p))
    w.append(lambda c: hamster(c, 400, FLOOR + 110, 0.3, t))
    w.append(lambda c: dog(c, 240, FLOOR + 300, 0.36, t, happy=True))
    w.append(lambda c: kangaroo(c, 920, FLOOR + 330, 0.42, t, dirn=-1, look=(-0.5, 0)))
    w.append(lambda c: fishbowl(c, 640, FLOOR + 110, 0.3, t))
    ui.append(lambda c: hearts_burst(c, t, ST[14] + heat, 540, 1050, 9))
    SCR.append(lambda c: WT(c, "SCHNURRR …", 540, 720, 100 * pop_in(u, 0.3), rgb("FFD28A"), t, sw=14) if u < heat else None)
    if u > heat:
        SCR.append(lambda c: WT(c, "KUSCHELIG WARM!", 540, 720, 110 * pop_in(u, heat), rgb("FFD28A"), t, sw=16))
    label(u, t, heat, "AM ABEND…", "DIE BESTE HEIZUNG DER WELT!", rgb("FFB347"), b_size=90)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.3, 0.1, 0.0), 0.3)],
                cam=dict(z=lerp(0.85, 0.95, eio(prog(u, 0, d))), fx=560, fy=1080))


def S15(t, u, d):
    """TWIST: Montag klingelt es – vor der Tür sitzt Kevin mit Halsband: 'Darf ich Nummer 8 sein?'"""
    w, ui = [], []
    open_t = F(15, 0.42); ask = F(15, 0.75)
    POST.append(lambda c: day_card(c, t, "MONTAG", 7, eback(prog(u, 0.0, 0.3)), YEL))
    dq = eo(prog(u, open_t, open_t + 0.4))
    w.append(lambda c: porch(c, t, door_k=dq))
    if u > open_t - 0.1:
        kp = kevin(x=545, y=FLOOR - 20, s=0.42, sit=1.0, mouth="smile", es=1.5, brow=0.8, t=t, look=(0, -0.3), arm_l=-0.6, arm_r=0.6,
                   blush=0.6, euro=False)
        def kev_d(c):
            c.save(); c.rectangle(330, 560, 420, FLOOR - 560 + 200); c.clip()
            draw_bob(c, kp); collar(c, kp, 1.0, "8")
            c.restore()
        w.insert(1, kev_d)
        w.append(lambda c: porch_door_only(c, dq))
    if u < open_t:
        ui.append(lambda c: doorbell(c, 540, 700, t, 1.0))
        SCR.append(lambda c: WT(c, "DING-DONG!", 540, 760, 130 * pop_in(u, 0.2), YEL, t, sw=16))
    p = bob(x=170, y=FLOOR + 260, s=0.52, mouth="o" if u > open_t + 0.3 else "smile", es=1.0 + 0.6 * (u > open_t + 0.3), brow_up=35 * (u > open_t + 0.3), t=t,
            look=(1, 0), arm_l=-0.3, arm_r=0.3)
    w.append(lambda c: draw_bob(c, p))
    w.append(lambda c: dragon(c, 1180, FLOOR + 160, 0.4, t, dirn=-1, look=(-0.8, 0.2), happy=u > ask + 0.5, legs=1.0))
    w.append(lambda c: parrot(c, 930, FLOOR - 120, 0.5, t, mirror=True, sing=1.0 if u > ask + 0.5 else 0.0))
    if u > open_t + 0.3:
        SCR.append(lambda c: WT(c, "KEVIN?!", 540, 700, 150 * pop_in(u, open_t + 0.3, 0.15), KEV, t, sw=20) if u < ask else None)
    if u > ask:
        SCR.append(lambda c: say(c, 600, 760, ["Darf ich", "Nummer 8 sein?"], pop_in(u, ask), tail=(-0.1, 1), size=62, col=rgb("E8FFE8")))
        if u > ask + 0.5:
            SCR.append(lambda c: WT(c, "HAHAHA!", 820, 1650 - 140, 100 * pop_in(u, ask + 0.5), YEL, t, sw=14))
        ui.append(lambda c: hearts_burst(c, t, ST[15] + ask, 545, 1200, 6))
    label(u, t, open_t + 0.3, "MONTAG… ES KLINGELT!", "KEVIN MIT HALSBAND!", KEV)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[15] + open_t + 0.3, 0.12)],
                cam=dict(z=lerp(0.92, 1.12, eio(prog(u, open_t, ask))), fx=lerp(540, 560, eio(prog(u, open_t, ask))), fy=lerp(1050, 1080, eio(prog(u, open_t, ask)))))


def porch_door_only(c, door_k):
    dw = 420 * (1 - eo(door_k) * 0.85)
    rrect(c, 330, 560, dw, FLOOR - 560, 6); fill_out(c, rgb("A0522D"), 8)
    if dw > 120:
        for (yy, hh) in ((620, 300), (980, 400)):
            rrect(c, 330 + dw * 0.18, yy, dw * 0.64, hh, 8); c.set_source_rgb(*rgb("8B4513")); c.set_line_width(6); c.stroke()
        c.new_path(); c.arc(330 + dw - 40, 1040, 18, 0, 2 * math.pi); fill_out(c, GOLD, 5)
    rrect(c, 310, 540, 460, FLOOR - 540, 8); c.set_source_rgb(*WOOD2); c.set_line_width(26); c.stroke()


def S16(t, u, d):
    schreib = F(16, 0.5)
    folge = F(16, 0.8)
    w = [lambda c: garden(c, t, 0.3)]
    kq = prog(u, 0, 0.3)

    def endcard(c):
        c.set_source_rgba(0.08, 0.03, 0.2, 0.55 * kq); c.paint()
        s1 = max(0.001, eback(prog(u, 0.05, 0.35)))
        text_out(c, "Welches", 540, 420, 80 * s1, WHITE, sw=14)
        text_out(c, "HAUSTIER", 540, 545, 120 * s1, rgb("C9B4FF"), sw=14)
        text_out(c, "hättest DU gern?", 540, 665, 86 * s1, YEL, sw=14)
        s2 = max(0.001, eback(prog(u, 0.4, 0.7)))
        dragon(c, 820, 1330, 0.32 * s2, t, dirn=-1, happy=True, flap=1.0, look=(-0.5, 0))
        pb = bob(x=320, y=1300, s=0.42 * s2, mouth="grin", happy=True, arm_l=-2.6, arm_r=2.6, t=t)
        draw_bob(c, pb)
        penguin(c, 520, 1320, 0.3 * s2, t, happy=True, flap=1.0)
        text_out(c, "Schreib's in die Kommentare!", 540, 1430, 56 * max(0.001, eback(prog(u, schreib, schreib + 0.3))), YEL)
        s4 = max(0.001, eback(prog(u, folge, folge + 0.3)))
        pul = 1 + 0.06 * math.sin(max(0, u - folge - 0.3) * 8)
        c.save(); c.translate(540, 1570); c.scale(s4 * pul, s4 * pul)
        rrect(c, -330, -75, 660, 150, 75); fill_out(c, RED, 8)
        c.restore()
        text_out(c, "+ Folge Bob", 540, 1595, 72 * s4 * pul, WHITE, sw=10)
    return dict(world=w, ui=[], cam=dict(z=0.9, fx=540, fy=960), post=[endcard])


FNS = [S0, S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16]
BASE_IMPACTS = [(FA(6, 0.8), 0.5), (FA(12, 0.38), 0.5)]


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
        f(ctx)
    for f in r.get("ui", []):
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
        os.makedirs("stills55", exist_ok=True)
        for ts in sys.argv[2:]:
            render_png(float(ts), f"stills55/f_{float(ts):05.2f}.png")
    elif sys.argv[1] == "st":
        print(ST, DUR)
    elif sys.argv[1] == "sheet":
        os.makedirs("stills55", exist_ok=True)
        ts = []
        for i in range(len(FNS)):
            for f in (0.3, 0.85):
                ts.append(round(ST[i] + f * (ST[i + 1] - ST[i]), 2))
        for tt in ts:
            render_png(tt, f"stills55/s_{tt:06.2f}.png")
        print(" ".join(f"stills55/s_{tt:06.2f}.png" for tt in ts))
    else:
        render_range(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
