#!/usr/bin/env python3
"""Was wäre, wenn Bobs Klassenzimmer über Nacht zum Unterwasser-Palast wird? (>60 s)

Neu: Wasser steigt im nächtlichen Klassenzimmer, Flur mit Klassentür + Riesenwelle, Unterwasser-Palast
(Säulen, Bögen, Lichtstrahlen, Sandboden), Korallen-Tische, Aquarium-Tafel, bunte Fischschwärme,
Lena mit Taucherbrille, Seestern-Federmäppchen, Luftblasen-Saltos, Krake mit Brille am Lehrerpult,
Muscheln statt Noten, Muschelthron mit goldener Perle, Kevin auf Turbo-Roller, trübes Wasser
(Farben verblassen), weinende Krake, Riesenschildkröte, Quallen-Tunnel, Seetang-Wald,
Twist: der neue Lehrer hat acht Arme."""
import sys, os, math, random, subprocess
import cairo
import bob as B
from bob import (W, H, FPS, FLOOR, rgb, clamp, lerp, prog, eo, ei, eio, eback, bob, walk, draw_bob,
                 sparkle, heart, text_out, rrect, fill_out, line, background, head_pos, hearts_burst,
                 star, OUT, WHITE, YEL, GOLD, GREEN, GREY, RED, BLUE, PINK, TEAR, SKIN, FONT)
from bob12 import vignette
from bob13 import flash
from bob14 import say, pop_in, wobble_text, _eye, _mouth
from bob18 import fish
from bob35 import puff
from bob41 import speed_lines
from bob43 import classroom, school_desk
from bob44 import confetti, glow

try:
    from vo51_segments import SEGS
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


LENA = rgb("F5C542"); KEV = rgb("5DBB63"); TEACH = rgb("D46A9F")
SEA1 = rgb("39B5E0"); SEA2 = rgb("0B3D6B"); SAND = rgb("F2D49B"); SAND2 = rgb("D9B676")
CORAL = [rgb("FF7F8E"), rgb("FFA552"), rgb("C77DFF"), rgb("FF5FA2")]
OCTO = rgb("B06AD9"); OCTO2 = rgb("8E4BB8"); TURT = rgb("6CC46A"); TURT2 = rgb("3E8E41")
PEARLC = rgb("FFE9A8"); SHELLC = rgb("FFC2D1"); JELLY = [rgb("FF9BE8"), rgb("8FF0FF"), rgb("C8A2FF"), rgb("FFE57A")]
WEED = rgb("4CAF50"); WEED2 = rgb("2E7D32")
FISHC = [rgb("FFD23F"), rgb("FF6B6B"), rgb("4ECDC4"), rgb("A06CD5"), rgb("FF9F43")]


def lena(**kw):
    d = dict(body=LENA, bow=True); d.update(kw); return bob(**d)


def kevin(**kw):
    d = dict(body=KEV, cap=True, euro=True); d.update(kw); return bob(**d)


# ------------------------------------------------------------------ Requisiten
def rays(c, t, a=1.0):
    for k in range(6):
        x0 = -200 + k * 260 + 60 * math.sin(t * 0.7 + k)
        c.new_path(); c.move_to(x0, -900); c.line_to(x0 + 140, -900); c.line_to(x0 + 520, FLOOR); c.line_to(x0 + 260, FLOOR); c.close_path()
        c.set_source_rgba(1, 1, 1, (0.06 + 0.04 * math.sin(t * 1.3 + k * 2)) * a); c.fill()


def mini_fish(c, x, y, s, col, t, dirn=1):
    c.save(); c.translate(x, y); c.scale(s * dirn, s)
    wag = 0.35 * math.sin(t * 16 + x * 0.01)
    c.save(); c.translate(-55, 0); c.rotate(wag)
    c.new_path(); c.move_to(0, 0); c.line_to(-45, -32); c.line_to(-45, 32); c.close_path(); fill_out(c, col, 5)
    c.restore()
    c.new_path(); c.save(); c.scale(1.5, 1); c.arc(0, 0, 40, 0, 2 * math.pi); c.restore(); fill_out(c, col, 6)
    line(c, [(-10, -36), (-10, 36)], 5, WHITE, 0.7)
    c.new_path(); c.arc(30, -8, 10, 0, 2 * math.pi); fill_out(c, WHITE, 3)
    c.new_path(); c.arc(33, -8, 5, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
    c.restore()


def school_of_fish(c, t, y0=600, n=9, speed=260, dirn=1, seed=1, s=0.6, a=1.0):
    r = random.Random(seed)
    for k in range(n):
        off = r.uniform(0, 1800); yy = y0 + r.uniform(-260, 260) + 30 * math.sin(t * 2 + k)
        x = (off + t * speed) % 1900 - 400
        if dirn < 0:
            x = W - x
        mini_fish(c, x, yy, s * r.uniform(0.7, 1.2), FISHC[k % 5], t, dirn)


def bubbles_rise(c, t, n=18, a=1.0, seed=3, x0=0, x1=W, y_bot=FLOOR, h=1700):
    r = random.Random(seed)
    for k in range(n):
        x = r.uniform(x0, x1); sp = r.uniform(90, 220); ph = r.uniform(0, 10)
        y = y_bot - ((t + ph) * sp) % h
        rr = r.uniform(10, 30)
        c.new_path(); c.arc(x + 25 * math.sin(t * 2 + k), y, rr, 0, 2 * math.pi)
        c.set_source_rgba(1, 1, 1, 0.22 * a); c.fill_preserve(); c.set_source_rgba(0.8, 0.95, 1, 0.8 * a); c.set_line_width(3); c.stroke()
        c.new_path(); c.arc(x + 25 * math.sin(t * 2 + k) - rr * 0.35, y - rr * 0.35, rr * 0.22, 0, 2 * math.pi); c.set_source_rgba(1, 1, 1, 0.7 * a); c.fill()


def seaweed(c, x, base, h, t, col=WEED, w=34, ph=0.0):
    pts = []
    for k in range(13):
        q = k / 12
        pts.append((x + 45 * q * math.sin(t * 1.8 + ph + q * 4), base - h * q))
    line(c, pts, w + 10)
    line(c, pts, w, col)


def coral_desk(c, x, y, s, col, t):
    """Korallen-Tisch. y = Boden."""
    c.save(); c.translate(x, y); c.scale(s, s)
    for sx, rot in ((-120, -0.15), (120, 0.15)):
        c.save(); c.translate(sx, 0); c.rotate(rot)
        line(c, [(0, 0), (0, -150), (-30, -210)], 40); line(c, [(0, 0), (0, -150), (-30, -210)], 26, col)
        line(c, [(0, -90), (40, -140)], 34); line(c, [(0, -90), (40, -140)], 20, col)
        c.restore()
    rrect(c, -210, -260, 420, 60, 30); fill_out(c, col, 8)
    for k in range(7):
        c.new_path(); c.arc(-170 + k * 56, -232 + 8 * (k % 2), 7, 0, 2 * math.pi); c.set_source_rgba(1, 1, 1, 0.5); c.fill()
    c.restore()


def aquarium_board(c, t, x=540, y=650, w=860, h=360):
    rrect(c, x - w / 2, y - h / 2, w, h, 14); fill_out(c, rgb("8B5A3C"), 14)
    rrect(c, x - w / 2 + 22, y - h / 2 + 22, w - 44, h - 44, 8)
    g = cairo.LinearGradient(0, y - h / 2, 0, y + h / 2); g.add_color_stop_rgb(0, *rgb("7FE0FF")); g.add_color_stop_rgb(1, *rgb("1F8FC4"))
    c.set_source(g); c.fill()
    c.save(); rrect(c, x - w / 2 + 22, y - h / 2 + 22, w - 44, h - 44, 8); c.clip()
    for k in range(4):
        fx = x - w / 2 + ((t * (90 + 30 * k) + k * 250) % (w + 100)) - 50
        mini_fish(c, fx, y - 90 + k * 60, 0.45, FISHC[k], t, 1)
    for k in range(5):
        seaweed(c, x - w / 2 + 60 + k * 180, y + h / 2 - 22, 110 + 30 * (k % 2), t, WEED, 16, k)
    c.restore()


def palace_bg(c, t, murk=0.0, fade_k=0.0):
    g = cairo.LinearGradient(0, -900, 0, FLOOR)
    g.add_color_stop_rgb(0, *SEA1); g.add_color_stop_rgb(1, *SEA2)
    c.rectangle(-900, -900, W + 1800, FLOOR + 900); c.set_source(g); c.fill()
    pa = 1.0 - 0.75 * fade_k * (0.6 + 0.4 * math.sin(t * 20))
    # Palast-Bögen + Säulen
    for k in range(-1, 4):
        cx = 40 + k * 340
        c.new_path(); c.move_to(cx - 120, FLOOR); c.line_to(cx - 120, 260); c.arc(cx, 260, 120, math.pi, 0); c.line_to(cx + 120, FLOOR); c.close_path()
        c.set_source_rgba(*rgb("0E4F80"), 0.55 * pa); c.fill()
        rrect(c, cx + 150, 120, 50, FLOOR - 120, 20); c.set_source_rgba(*rgb("7ED1F2"), 0.5 * pa); c.fill()
        c.new_path(); c.arc(cx + 175, 115, 42, 0, 2 * math.pi); c.set_source_rgba(*GOLD, 0.7 * pa); c.fill()
    # Kuppel mit Muschel-Ornament
    c.new_path(); c.arc(540, -150, 520, 0, math.pi); c.set_source_rgba(1, 1, 1, 0.07 * pa); c.fill()
    rays(c, t, 1 - 0.7 * murk)
    c.rectangle(-900, FLOOR, W + 1800, H + 900); c.set_source_rgb(*SAND); c.fill()
    for k in range(-6, 16):
        c.new_path(); c.arc(k * 90 + 30 * (k % 3), FLOOR + 80 + 50 * (k % 4), 10, 0, 2 * math.pi); c.set_source_rgb(*SAND2); c.fill()
    line(c, [(-900, FLOOR), (W + 900, FLOOR)], 6)
    for k, (sx, hh) in enumerate(((-30, 520), (60, 380), (1020, 560), (1110, 400))):
        seaweed(c, sx, FLOOR + 20, hh, t, WEED if k % 2 else WEED2, 30, k)


def starfish(c, x, y, r, rot, col=rgb("FF8C42"), face=True, t=0.0, happy=False):
    c.save(); c.translate(x, y); c.rotate(rot)
    c.new_path()
    for k in range(10):
        an = -math.pi / 2 + k * math.pi / 5
        rr = r if k % 2 == 0 else r * 0.45
        (c.move_to if k == 0 else c.line_to)(math.cos(an) * rr, math.sin(an) * rr)
    c.close_path(); c.set_line_join(cairo.LINE_JOIN_ROUND); fill_out(c, col, max(3, r * 0.08))
    for k in range(5):
        an = -math.pi / 2 + k * 2 * math.pi / 5
        for j in (0.55, 0.75):
            c.new_path(); c.arc(math.cos(an) * r * j, math.sin(an) * r * j, r * 0.05, 0, 2 * math.pi); c.set_source_rgba(1, 1, 1, 0.6); c.fill()
    if face:
        for ex in (-0.16, 0.16):
            _eye(c, ex * r, -0.05 * r, r * 0.11, (0, 0), 1.0, happy)
        _mouth(c, 0, r * 0.14, r * 0.09, 0.0, 1.0)
    c.restore()


def goggles(c, p, a=1.0):
    hx, hy = head_pos(p)
    s = p["s"]
    c.save(); c.translate(hx + p.get("head_dx", 0) * s, hy); c.rotate(p.get("head_rot", 0)); c.scale(s, s)
    line(c, [(-150, -25), (150, -25)], 22, rgb("2D3A4A"), a)
    for ex in (-62, 62):
        c.new_path(); c.save(); c.translate(ex, -15); c.scale(1.1, 0.95); c.arc(0, 0, 64, 0, 2 * math.pi); c.restore()
        c.set_source_rgba(0.6, 0.9, 1.0, 0.35 * a); c.fill_preserve(); c.set_source_rgba(*rgb("FF6B35"), a); c.set_line_width(16); c.stroke()
        line(c, [(ex - 30, -45), (ex - 10, -55)], 7, WHITE, 0.8 * a)
    c.restore()


def shell(c, x, y, s, col=SHELLC, rot=0.0, glit=0.0, t=0.0):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    if glit > 0:
        glow(c, 0, -40, 160, (1, 0.9, 0.6), glit)
    c.new_path(); c.move_to(0, 20)
    for k in range(9):
        an = math.pi + k * math.pi / 8
        c.line_to(math.cos(an) * 100 + math.cos(an + 0.2) * 12, -20 + math.sin(an) * 95)
        c.line_to(math.cos(an + math.pi / 16) * 108, -20 + math.sin(an + math.pi / 16) * 104)
    c.close_path(); fill_out(c, col, 7)
    for k in range(1, 8):
        an = math.pi + k * math.pi / 8
        line(c, [(0, 15), (math.cos(an) * 90, -20 + math.sin(an) * 86)], 4, OUT, 0.5)
    rrect(c, -34, 10, 68, 28, 10); fill_out(c, col, 6)
    if glit > 0:
        for k in range(3):
            sparkle(c, -60 + k * 60, -110 + 20 * math.sin(t * 6 + k), 18 * (0.6 + 0.4 * math.sin(t * 9 + k)), glit)
    c.restore()


def pearl(c, x, y, r, t, glowk=1.0, grey=0.0):
    if glowk > 0:
        glow(c, x, y, r * 4.5 * (1 + 0.08 * math.sin(t * 5)), (1, 0.85, 0.4), glowk)
    col = (lerp(PEARLC[0], 0.75, grey), lerp(PEARLC[1], 0.75, grey), lerp(PEARLC[2], 0.75, grey))
    c.new_path(); c.arc(x, y, r, 0, 2 * math.pi); fill_out(c, col, max(3, r * 0.12))
    c.new_path(); c.arc(x - r * 0.35, y - r * 0.35, r * 0.28, 0, 2 * math.pi); c.set_source_rgba(1, 1, 1, 0.85); c.fill()


def throne(c, x, y, s, t, pearl_on=True, grey=0.0):
    c.save(); c.translate(x, y); c.scale(s, s)
    shell(c, 0, -120, 2.6, rgb("FF9EBB"))
    rrect(c, -170, -120, 340, 120, 30); fill_out(c, rgb("FFD1DC"), 8)
    rrect(c, -110, -170, 220, 60, 20); fill_out(c, rgb("FFB3C6"), 7)
    if pearl_on:
        pearl(c, 0, -230, 55, t, 1.0 - grey, grey)
    c.restore()


def tentacle(c, x0, y0, ang, L, t, ph, w=30, col=OCTO, curl=1.0):
    pts = []
    for k in range(15):
        q = k / 14
        a = ang + curl * 0.9 * q * math.sin(t * 3 + ph + q * 3)
        if k == 0:
            px, py = x0, y0
        else:
            px += math.cos(a) * L / 14; py += math.sin(a) * L / 14
        pts.append((px, py))
    for k in range(14):
        ww = w * (1 - 0.7 * k / 14)
        line(c, [pts[k], pts[k + 1]], ww + 10)
    for k in range(14):
        ww = w * (1 - 0.7 * k / 14)
        line(c, [pts[k], pts[k + 1]], ww, col)
    return pts[-1]


def octopus(c, x, y, s, t, glasses=True, cry=0.0, happy=False, look=(0, 0.2), mouth=0.6, wave=0.0, blink=1.0):
    """Krake. (x,y) = Kopfmitte."""
    c.save(); c.translate(x, y); c.scale(s, s)
    for k in range(8):
        ang = math.pi * (0.15 + 0.7 * k / 7)
        L = 300 if k not in (0, 7) else 260
        if k == 7 and wave > 0:
            ang = -0.4 - 0.5 * wave + 0.3 * math.sin(t * 8)
        tentacle(c, math.cos(ang) * 110, 90 + math.sin(ang) * 30, ang, L, t, k * 0.8, 34, OCTO)
    c.new_path(); c.save(); c.scale(1.0, 1.12); c.arc(0, -20, 160, 0, 2 * math.pi); c.restore(); fill_out(c, OCTO, 10)
    for k in range(5):
        c.new_path(); c.arc(-90 + k * 45, -130 + 20 * (k % 2), 12, 0, 2 * math.pi); c.set_source_rgb(*OCTO2); c.fill()
    for ex in (-58, 58):
        _eye(c, ex, 10, 42, look, blink, happy)
    if glasses:
        for ex in (-58, 58):
            c.new_path(); c.arc(ex, 10, 56, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.set_line_width(10); c.stroke()
        line(c, [(-4, 6), (4, 6)], 10)
    if cry > 0:
        for ex in (-58, 58):
            for k in range(3):
                ph = (t * 1.3 + k / 3) % 1
                c.new_path(); c.arc(ex + (ex / 58) * (20 + ph * 50), 60 + ph * 200, 13 * (1 - 0.4 * ph), 0, 2 * math.pi)
                c.set_source_rgba(*TEAR, cry * (1 - ph)); c.fill()
    if happy or cry <= 0:
        _mouth(c, 0, 95, 34, 0.0 if mouth < 0.3 else mouth * 0.6, 1.0 if cry <= 0 else -1.0)
    else:
        c.new_path(); c.move_to(-34, 112); c.curve_to(-15, 85, 15, 85, 34, 112); c.set_source_rgb(*OUT); c.set_line_width(9); c.stroke()
    c.restore()


def turtle(c, x, y, s, t, mirror=False, swim=1.0):
    c.save(); c.translate(x, y); c.scale(s * (-1 if mirror else 1), s)
    fl = 0.5 * math.sin(t * 6) * swim
    for (fx, fy, rot0, sg) in ((150, 40, 0.5, 1), (-140, 40, 2.6, -1)):
        c.save(); c.translate(fx, fy); c.rotate(rot0 + fl * sg)
        c.new_path(); c.save(); c.scale(1.9, 0.55); c.arc(60, 0, 60, 0, 2 * math.pi); c.restore(); fill_out(c, TURT, 7)
        c.restore()
    c.save(); c.translate(250, -10); c.rotate(0.08 * math.sin(t * 3))
    c.new_path(); c.save(); c.scale(1.25, 1); c.arc(0, 0, 75, 0, 2 * math.pi); c.restore(); fill_out(c, TURT, 8)
    _eye(c, 25, -20, 22, (0.6, 0), 1.0, False)
    _mouth(c, 45, 25, 22, 0.0, 1.0)
    c.restore()
    c.new_path(); c.save(); c.scale(1.6, 0.85); c.arc(0, 0, 150, math.pi, 2 * math.pi); c.restore(); c.close_path(); fill_out(c, TURT2, 10)
    for k in range(-2, 3):
        c.new_path()
        for j in range(6):
            an = j * math.pi / 3
            (c.move_to if j == 0 else c.line_to)(k * 85 + math.cos(an) * 34, -60 - 25 * (abs(k) == 0) + math.sin(an) * 34 + 20 * abs(k))
        c.close_path(); c.set_source_rgba(1, 1, 1, 0.18); c.fill()
    rrect(c, -245, -12, 490, 34, 17); fill_out(c, rgb("C9E7A0"), 7)
    c.restore()


def jellyfish(c, x, y, s, t, col, ph=0.0, a=1.0):
    pul = 1 + 0.12 * math.sin(t * 4 + ph)
    glow(c, x, y, 220 * s, col, 0.8 * a)
    c.save(); c.translate(x, y); c.scale(s * pul, s / pul)
    for k in range(5):
        pts = [(-60 + k * 30 + 18 * math.sin(t * 3 + ph + j * 0.8), 10 + j * 32) for j in range(8)]
        line(c, pts, 8, col, 0.9 * a)
    c.new_path(); c.arc(0, 10, 90, math.pi, 2 * math.pi); c.close_path()
    c.set_source_rgba(*col, 0.85 * a); c.fill_preserve(); c.set_source_rgba(*OUT, a); c.set_line_width(7); c.stroke()
    c.new_path(); c.arc(-30, -30, 18, 0, 2 * math.pi); c.set_source_rgba(1, 1, 1, 0.6 * a); c.fill()
    c.restore()


def scooter(c, x, y, s, t, flame=1.0, tilt=0.0):
    """Turbo-Roller. (x,y) = Deck-Mitte."""
    c.save(); c.translate(x, y); c.rotate(tilt); c.scale(s, s)
    if flame > 0:
        for k in range(3):
            L = (160 + 60 * math.sin(t * 40 + k)) * flame
            c.new_path(); c.move_to(-200, -30 + k * 20); c.line_to(-200 - L, -20 + k * 20 + 10 * math.sin(t * 30)); c.line_to(-200, -10 + k * 20)
            c.set_source_rgba(*(rgb("FFD23F") if k == 1 else rgb("FF6B35")), 0.9); c.fill()
    rrect(c, -200, -50, 80, 60, 20); fill_out(c, GREY, 6)
    rrect(c, -180, 0, 380, 40, 18); fill_out(c, rgb("2E8B57"), 7)
    line(c, [(170, 10), (220, -300)], 18); line(c, [(170, 10), (220, -300)], 10, GREY)
    line(c, [(170, -300), (270, -300)], 20)
    for wx in (-130, 170):
        c.new_path(); c.arc(wx, 60, 42, 0, 2 * math.pi); fill_out(c, rgb("333344"), 6)
        c.new_path(); c.arc(wx, 60, 14, 0, 2 * math.pi); c.set_source_rgb(*GREY); c.fill()
    c.restore()


def hallway(c, t, door_k=0.0, light=0.0):
    c.rectangle(-900, -900, W + 1800, FLOOR + 900); c.set_source_rgb(*rgb("DCE8C8")); c.fill()
    c.rectangle(-900, 900, W + 1800, FLOOR - 900); c.set_source_rgb(*rgb("A9C98C")); c.fill()
    line(c, [(-900, 900), (W + 900, 900)], 6)
    for k in range(-2, 6):
        rrect(c, k * 260 - 60, 980, 120, 420, 10); fill_out(c, rgb("6FA8DC"), 6)  # Spinde
        c.new_path(); c.arc(k * 260 + 30, 1180, 8, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
    # Tür
    dx, dw, dy, dh = 600, 360, 520, FLOOR - 520
    rrect(c, dx - 20, dy - 20, dw + 40, dh + 20, 8); fill_out(c, rgb("8B5A3C"), 8)
    g = cairo.LinearGradient(0, dy, 0, FLOOR); g.add_color_stop_rgb(0, *SEA1); g.add_color_stop_rgb(1, *SEA2)
    c.rectangle(dx, dy, dw, dh); c.set_source(g); c.fill()
    if light > 0:
        glow(c, dx + dw / 2, dy + dh / 2, 600, (0.6, 0.9, 1.0), light)
        for k in range(4):
            mini_fish(c, dx + 60 + ((t * 120 + k * 90) % 260), dy + 200 + k * 180, 0.4, FISHC[k], t, 1)
    pw = dw * (1 - 0.85 * door_k)
    rrect(c, dx, dy, pw, dh, 6); fill_out(c, rgb("C98B55"), 8)
    if door_k < 0.6:
        rrect(c, dx + pw * 0.2, dy + 120, pw * 0.6, 90, 10); fill_out(c, WHITE, 5)
        text_out(c, "3b", dx + pw * 0.5, dy + 185, 64 * (1 - door_k), OUT, sw=1)
        c.new_path(); c.arc(dx + pw - 40, dy + dh * 0.55, 18, 0, 2 * math.pi); fill_out(c, GOLD, 5)
    c.rectangle(-900, FLOOR, W + 1800, H + 900); c.set_source_rgb(*rgb("C7B299")); c.fill()
    line(c, [(-900, FLOOR), (W + 900, FLOOR)], 6)


def big_wave(c, t, x_front, top=200, a=1.0):
    """Wasserwand, die von links nach rechts bis x_front reicht."""
    c.new_path(); c.move_to(-900, FLOOR + 300); c.line_to(-900, top + 200)
    c.curve_to(x_front - 500, top - 60, x_front - 100, top - 120, x_front + 60, top + 120)
    c.curve_to(x_front - 60, top + 140, x_front - 120, top + 260, x_front + 40, top + 330)
    c.line_to(x_front + 80, FLOOR + 300); c.close_path()
    g = cairo.LinearGradient(0, top, 0, FLOOR); g.add_color_stop_rgba(0, *rgb("5FD0FF"), a); g.add_color_stop_rgba(1, *rgb("1565C0"), a)
    c.set_source(g); c.fill_preserve(); c.set_source_rgba(*OUT, a); c.set_line_width(8); c.stroke()
    for k in range(9):
        c.new_path(); c.arc(x_front - 40 + 50 * math.cos(k + t * 6), top + 60 + k * 30, 34 + 8 * math.sin(t * 9 + k), 0, 2 * math.pi)
        c.set_source_rgba(1, 1, 1, 0.85 * a); c.fill()


def desat(c, k):
    if k <= 0.01:
        return
    c.save(); c.set_operator(cairo.OPERATOR_HSL_SATURATION); c.set_source_rgba(0.5, 0.5, 0.5, clamp(k)); c.paint(); c.restore()
    c.set_source_rgba(0.35, 0.33, 0.2, 0.28 * k); c.paint()


def bubble_from(c, t, x, y, a=1.0):
    for k in range(3):
        ph = (t * 0.8 + k / 3) % 1
        c.new_path(); c.arc(x + 15 * math.sin(t * 4 + k), y - ph * 260, 9 + 6 * k, 0, 2 * math.pi)
        c.set_source_rgba(0.85, 0.95, 1, 0.8 * a * (1 - ph)); c.set_line_width(4); c.stroke()


def octo_teacher(c, p, t, extra=1.0):
    """6 Extra-Arme für die Lehrerin (Twist)."""
    if extra <= 0.01:
        return
    s = p["s"]
    x0, y0 = p["x"], p["y"] - (240 + 40) * s
    for k in range(6):
        sg = -1 if k % 2 == 0 else 1
        ang = (math.pi + 0.5 - 0.35 * (k // 2)) if sg < 0 else (-0.5 + 0.35 * (k // 2))
        ang += 0.25 * math.sin(t * 5 + k)
        L = 230 * s * eback(clamp(extra))
        tentacle(c, x0 + sg * 80 * s, y0 + (k // 2) * 40 * s, ang, L, t, k, 30 * s, OCTO, 1.2)


def bob_glasses(c, p):
    hx, hy = head_pos(p); s = p["s"]
    for ex in (-62, 62):
        c.new_path(); c.arc(hx + ex * s, hy - 15 * s, 60 * s, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.set_line_width(10 * s); c.stroke()


# ------------------------------------------------------------------ captions
CAPTIONS_RAW = [
    "Was wäre, wenn dein *Klassenzimmer* zum *Unterwasser-Palast* wird?",
    "Bob öffnet die *Tür* – eine *riesige* *Welle!*",
    "*Korallen-Tische,* eine *Aquarium-Tafel* und *bunte* *Fische!*",
    "Lena mit *Taucherbrille* – das Mäppchen ist ein *Seestern!*",
    "Bob *atmet* unter Wasser und macht *Saltos!*",
    "Eine *Krake* mit *Brille* verteilt *Muscheln* statt Noten.",
    "Die Tür *knallt* auf – *Kevin* klaut die *goldene* *Perle!*",
    "Mit dem *Turbo-Roller* rast er *davon!*",
    "Das Wasser wird *trüb* – die *Farben* *verschwinden …*",
    "Ohne die *Perle* verschwindet der *ganze* *Palast!*",
    "Bob springt auf eine *Riesenschildkröte:* *HINTERHER!*",
    "Durch einen *Tunnel* aus *leuchtenden* *Quallen!*",
    "Kevin *verheddert* sich im *Seetang!*",
    "*„Ich* wollte doch nur auch mal etwas *Besonderes* *haben …“*",
    "Eine *glitzernde* *Muschel* – und *alles* wird *bunt!*",
    "Am Morgen ist alles normal … doch der *neue* *Lehrer* …",
    "",
]
CAPTIONS = [(ST[i], ST[i + 1], txt) for i, txt in enumerate(CAPTIONS_RAW) if txt]
IMPACTS = []
LAB = []
SCR = []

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
    a_size = fit(a_txt, a_size); b_size = fit(b_txt, b_size, 900)
    if u > t_switch:
        LAB.append(lambda c: WT(c, b_txt, 540, 1730, b_size * eback(prog(u, t_switch, t_switch + 0.25)), b_col, t, sw=16))
    else:
        LAB.append(lambda c: text_out(c, a_txt, 540, 1730, a_size * pop_in(u, 0.0), WHITE, sw=14))


def water_room_front(c, t, lvl, a=1.0):
    """steigendes Wasser im Klassenzimmer (Wasseroberfläche bei y=lvl)."""
    c.new_path(); c.move_to(-900, H + 900)
    for k in range(0, 61):
        xx = -900 + k * 48
        c.line_to(xx, lvl + 18 * math.sin(xx * 0.01 + t * 4) + 10 * math.sin(xx * 0.023 - t * 3))
    c.line_to(W + 900, H + 900); c.close_path()
    c.set_source_rgba(0.15, 0.55, 0.9, 0.55 * a); c.fill_preserve(); c.set_source_rgba(1, 1, 1, 0.8 * a); c.set_line_width(8); c.stroke()


# ------------------------------------------------------------------ Szenen
def S0(t, u, d):
    """Hook: nächtliches Klassenzimmer, Wasser steigt blitzschnell, Fische schwimmen herein."""
    w, ui = [], []
    sw_ = F(0, 0.45)
    w.append(lambda c: classroom(c, t))
    w.append(lambda c: (c.set_source_rgba(0.05, 0.05, 0.25, 0.45 * (1 - prog(u, sw_, d))), c.rectangle(-900, -900, W + 1800, H + 1800), c.fill()))
    for k, x in enumerate((250, 830)):
        w.append(lambda c, x=x: school_desk(c, x, FLOOR - 260, 380))
    lvl = lerp(FLOOR + 50, -200, eio(prog(u, 0.15, d - 0.2)))
    p = bob(x=540, y=FLOOR + 10 - max(0, (FLOOR - lvl) * 0.3), s=0.85, look=(0, -0.7), es=1.3, mouth="o", ma=1.0, brow=0.3, brow_up=20,
            arm_l=-2.4 + 0.3 * math.sin(t * 9), arm_r=2.4 - 0.3 * math.sin(t * 9), t=t, rot=0.1 * math.sin(t * 3) * (u > sw_))
    w.append(lambda c: draw_bob(c, p))
    w.append(lambda c: water_room_front(c, t, lvl))
    if u > sw_:
        w.append(lambda c: school_of_fish(c, t, 900, 7, 420, 1, 2, 0.6))
        w.append(lambda c: bubbles_rise(c, t, 14))
    SCR.append(lambda c: WT(c, "BLUBB!", 800, 1150, 140 * pop_in(u, 0.1, 0.15), rgb("8FE3FF"), t, sw=16))
    if u > sw_:
        SCR.append(lambda c: WT(c, "FISCHE IM KLASSENZIMMER!", 540, 1000, 100 * pop_in(u, sw_), YEL, t, sw=16))
    label(u, t, sw_, "WAS WÄRE, WENN…", "ALLES UNTER WASSER?!", rgb("8FE3FF"))
    return dict(world=w, ui=ui, cam=dict(z=lerp(1.25, 0.95, eio(prog(u, 0, d))), fx=540, fy=lerp(1100, 980, eio(prog(u, 0, d))), rot=0.01 * math.sin(t * 6)))


def S1(t, u, d):
    """Flur: Bob öffnet die Klassentür – blaues Licht – eine Riesenwelle spült ihn hinein."""
    w, ui = [], []
    op = F(1, 0.3); wave = F(1, 0.6)
    dk = eio(prog(u, op, op + 0.5))
    w.append(lambda c: hallway(c, t, dk, light=dk))
    if u < wave + 0.25:
        p = bob(x=lerp(250, 470, eio(prog(u, 0, op))), y=FLOOR + 10, s=0.8, look=(1, -0.2) if u < op else (0.8, 0), mouth="smile" if u < op else "o",
                es=1.0 + 0.3 * (u > op), t=t, brow=0.3 if u > op else None, brow_up=20 * (u > op))
        if u < op:
            walk(p, t)
        else:
            p.update(arm_r=1.6 * (1 - dk) + 0.3, arm_l=-0.3)
        w.append(lambda c: draw_bob(c, p))
    if u > wave - 0.6:
        xf = lerp(-700, 1300, eio(prog(u, wave - 0.6, wave + 0.9)))
        w.append(lambda c: big_wave(c, t, xf, 250))
        if u > wave + 0.25:
            q = prog(u, wave + 0.25, wave + 1.2)
            p2 = bob(x=lerp(480, 800, eo(q)), y=lerp(FLOOR - 200, 1000, eo(q)), s=lerp(0.8, 0.45, q), rot=8 * q, mouth="o", es=1.3,
                     arm_l=-2.6, arm_r=2.6, leg_l=-0.6, leg_r=0.6, t=t, center=True)
            w.append(lambda c: draw_bob(c, p2))
            SCR.append(lambda c: WT(c, "WUSCHHH!", 540, 700, 160 * pop_in(u, wave + 0.25, 0.2), rgb("8FE3FF"), t, sw=20))
            IMPACTS.append((FA(1, 0.6) + 0.25, 0.7))
    if op < u < wave:
        SCR.append(lambda c: WT(c, "KNARR…", 720, 1150, 110 * pop_in(u, op), WHITE, t, sw=14))
    label(u, t, op, "BOB ÖFFNET DIE TÜR…", "EINE RIESIGE WELLE!", rgb("8FE3FF"))
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.9, 1.05, eio(prog(u, 0, wave))), fx=lerp(480, 640, eio(prog(u, 0, wave))), fy=1050,
                                         rot=0.02 * math.sin(t * 30) * (wave < u < wave + 1.0)))


def palace_room(c, t, murk=0.0, fade_k=0.0, pearl_on=True, octo_desk=False):
    palace_bg(c, t, murk, fade_k)
    aquarium_board(c, t)
    throne(c, 540, 1080, 0.55, t, pearl_on, grey=murk)
    coral_desk(c, 230, FLOOR, 0.85, CORAL[0], t)
    coral_desk(c, 850, FLOOR, 0.85, CORAL[1], t)


def S2(t, u, d):
    """Unterwasser-Palast: Korallen-Tische, Aquarium-Tafel, Fischschwärme. Bob staunt, schwebt."""
    w, ui = [], []
    k1 = F(2, 0.05); k2 = F(2, 0.35); k3 = F(2, 0.65)
    w.append(lambda c: palace_room(c, t))
    w.append(lambda c: school_of_fish(c, t, 1100, 10, 300, 1, 5, 0.65))
    w.append(lambda c: school_of_fish(c, t, 450, 8, 220, -1, 9, 0.5))
    p = bob(x=540 + 80 * math.sin(t * 0.9), y=1250 + 30 * math.sin(t * 1.7), s=0.55, look=(0.6 * math.sin(t * 1.2), -0.4), es=1.3, mouth="o", ma=1.0,
            arm_l=-2.0 + 0.4 * math.sin(t * 3), arm_r=2.0 - 0.4 * math.sin(t * 3), leg_l=-0.3 + 0.3 * math.sin(t * 4), leg_r=0.3 - 0.3 * math.sin(t * 4), t=t)
    w.append(lambda c: draw_bob(c, p))
    hx, hy = head_pos(p)
    ui.append(lambda c: bubble_from(c, t, hx + 30, hy - 60))
    ui.append(lambda c: bubbles_rise(c, t, 16))
    for (tt, txt, x, y, col) in ((k1, "KORALLEN-TISCHE!", 280, 1100, CORAL[0]), (k2, "AQUARIUM-TAFEL!", 540, 880, rgb("8FE3FF")), (k3, "FISCHE!!", 760, 1400, FISHC[0])):
        if u > tt:
            SCR.append(lambda c, tt=tt, txt=txt, x=x, y=y, col=col: WT(c, txt, x, y, 90 * pop_in(u, tt), col, t, sw=14))
    label(u, t, k1, "WOW…", "EIN UNTERWASSER-PALAST!", rgb("8FE3FF"))
    zz = eio(prog(u, 0, d))
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[2], 0.2, (0.6, 0.9, 1.0))],
                cam=dict(z=lerp(1.3, 0.85, zz), fx=540, fy=lerp(1150, 1000, zz)))


def S3(t, u, d):
    """Lena schwimmt mit Taucherbrille heran; Bobs Federmäppchen verwandelt sich in einen Seestern."""
    w, ui = [], []
    sf = F(3, 0.55)
    w.append(lambda c: palace_bg(c, t))
    w.append(lambda c: coral_desk(c, 540, FLOOR, 1.1, CORAL[2], t))
    lx = lerp(1300, 760, eo(prog(u, 0, 0.9)))
    pl = lena(x=lx, y=1060 + 25 * math.sin(t * 2), s=0.6, look=(-0.8, 0), mouth="grin", arm_l=-2.2 + 0.4 * math.sin(t * 8), arm_r=0.4, t=t,
              leg_l=0.3 * math.sin(t * 6), leg_r=-0.3 * math.sin(t * 6))
    w.append(lambda c: draw_bob(c, pl))
    w.append(lambda c: goggles(c, pl))
    pb = bob(x=320, y=1100 + 20 * math.sin(t * 1.8 + 1), s=0.6, look=(0.8, 0.2) if u < sf else (0.6, 0.8), mouth="smile" if u < sf else "o",
             es=1.0 + 0.3 * (u > sf), arm_l=-0.3, arm_r=1.4, t=t)
    w.append(lambda c: draw_bob(c, pb))
    # Mäppchen -> Seestern auf dem Tisch
    mk = clamp((u - sf) / 0.4)
    def case(c):
        x, y = 560, FLOOR - 1.1 * 260 - 40
        if mk < 1:
            c.save(); c.translate(x, y); c.scale(1 - mk, 1 - mk)
            rrect(c, -110, -40, 220, 80, 36); fill_out(c, rgb("4A90E2"), 7); line(c, [(-80, -10), (80, -10)], 5, YEL)
            c.restore()
        if mk > 0:
            hop = 80 * abs(math.sin(t * 5)) * (u > sf + 0.6)
            starfish(c, x, y - 40 - hop, 95 * eback(mk), 0.3 * math.sin(t * 4), t=t, happy=u > sf + 1.0)
    w.append(case)
    if u > sf:
        ui.append(lambda c: puff(c, t, ST[3] + sf, 560, FLOOR - 330, 10, YEL, 0.6, 140))
        SCR.append(lambda c: WT(c, "PLOPP! EIN SEESTERN!", 540, 880, 96 * pop_in(u, sf), rgb("FF8C42"), t, sw=16))
    else:
        SCR.append(lambda c: WT(c, "COOLE BRILLE!", 700, 1330, 90 * pop_in(u, 0.6), WHITE, t, sw=14))
    label(u, t, sf, "LENA MIT TAUCHERBRILLE…", "DAS MÄPPCHEN LEBT!", rgb("FF8C42"))
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[3] + sf, 0.1, (1, 0.9, 0.5))],
                cam=dict(z=lerp(0.95, 1.15, eio(prog(u, sf - 0.5, sf + 0.6))), fx=lerp(540, 560, eio(prog(u, sf - 0.5, sf + 0.6))), fy=lerp(1050, 1100, eio(prog(u, sf - 0.5, sf + 0.6)))))


def S4(t, u, d):
    """Bob macht Saltos durch Luftblasen-Ringe, lacht. Lena klatscht."""
    w, ui = [], []
    w.append(lambda c: palace_bg(c, t))
    w.append(lambda c: bubbles_rise(c, t, 26, seed=7))
    # Blasen-Ringe
    for k in range(3):
        rx = 300 + k * 240; ry = 850 - 80 * math.sin(k)
        w.append(lambda c, rx=rx, ry=ry, k=k: (c.new_path(), c.save(), c.translate(rx, ry), c.scale(0.45, 1), c.arc(0, 0, 150, 0, 2 * math.pi), c.restore(),
                                            c.set_source_rgba(0.8, 0.95, 1, 0.7), c.set_line_width(14), c.stroke()))
    q = prog(u, 0.0, d - 0.2)
    bx = lerp(120, 960, q); by = 880 + 220 * math.sin(q * math.pi * 3 + math.pi / 2) * 0.5
    p = bob(x=bx, y=by, s=0.5, rot=q * 4 * math.pi, center=True, mouth="grin", happy=True, arm_l=-2.6, arm_r=2.6, leg_l=-0.5, leg_r=0.5, t=t)
    w.append(lambda c: draw_bob(c, p))
    pl = lena(x=820, y=FLOOR + 10, s=0.55, look=(-0.5, -0.6), mouth="grin", happy=math.sin(t * 6) > 0, arm_l=-1.6 + 0.6 * math.sin(t * 14), arm_r=1.6 - 0.6 * math.sin(t * 14), t=t)
    w.append(lambda c: draw_bob(c, pl)); w.append(lambda c: goggles(c, pl))
    w.append(lambda c: starfish(c, 260, FLOOR - 60 - 60 * abs(math.sin(t * 5)), 70, t * 2, t=t, happy=True))
    SCR.append(lambda c: WT(c, "HAHAHA!", 540, 1250, 130 * pop_in(u, 0.2), YEL, t, sw=18))
    if u > F(4, 0.5):
        SCR.append(lambda c: WT(c, "SALTO!", 760, 1480, 110 * pop_in(u, F(4, 0.5)), PINK, t, sw=16))
    label(u, t, F(4, 0.45), "BOB ATMET UNTER WASSER…", "UND MACHT SALTOS!", PINK)
    return dict(world=w, ui=ui, cam=dict(z=0.9, fx=lerp(480, 600, q), fy=1000))


def S5(t, u, d):
    """Lehrerpult: Krake mit Brille verteilt Muscheln statt Noten – eine fliegt zu Bob."""
    w, ui = [], []
    give = F(5, 0.55)
    w.append(lambda c: palace_bg(c, t))
    w.append(lambda c: aquarium_board(c, t, 540, 560, 760, 320))
    w.append(lambda c: octopus(c, 540, 1040, 0.85, t, look=(0.3 * math.sin(t), 0.3), mouth=0.6, wave=prog(u, give - 0.5, give), happy=u > give + 1.0))
    w.append(lambda c: (rrect(c, 140, 1180, 800, 70, 14), fill_out(c, rgb("7ED1F2"), 9), rrect(c, 180, 1250, 720, FLOOR - 1250, 10), fill_out(c, rgb("4FA3C7"), 8)))
    for k in range(3):
        w.append(lambda c, k=k: shell(c, 300 + k * 120, 1170, 0.4, [SHELLC, rgb("FFE29A"), rgb("B8F2E6")][k]))
    if u > give:
        q = prog(u, give, give + 1.0)
        sx = lerp(860, 200, eo(q)); sy = lerp(900, 1550, eo(q)) - 250 * math.sin(math.pi * q)
        ui.append(lambda c: shell(c, sx, sy, 0.6, rgb("FFE29A"), q * 6, glit=1.0, t=t))
        SCR.append(lambda c: WT(c, "EINE MUSCHEL STATT EINER 1!", 540, 1280, 76 * pop_in(u, give + 0.3), rgb("FFE29A"), t, sw=14))
    p = bob(x=150, y=FLOOR + 380, s=0.55, look=(0.8, -0.6), mouth="grin" if u > give + 0.8 else "smile", t=t, arm_l=-0.3, arm_r=2.6 * (u > give + 0.6) + 0.2)
    w.append(lambda c: draw_bob(c, p))
    SCR.append(lambda c: WT(c, "GUTEN MORGEN, KLASSE!", 540, 820, 82 * pop_in(u, 0.3), WHITE, t, sw=14))
    label(u, t, give, "AM LEHRERPULT: EINE KRAKE!", "MUSCHELN STATT NOTEN!", rgb("FFE29A"), a_size=90)
    return dict(world=w, ui=ui, cam=dict(z=lerp(1.2, 0.85, eio(prog(u, 0, give))), fx=540, fy=lerp(1000, 1150, eio(prog(u, 0, give)))))


def S6(t, u, d):
    """KNALL – Tür fliegt auf, Kevin schwimmt rein und reißt die goldene Perle vom Muschelthron."""
    w, ui = [], []
    bang = F(6, 0.08); grab = F(6, 0.7)
    w.append(lambda c: palace_bg(c, t))
    w.append(lambda c: throne(c, 600, 1380, 1.0, t, pearl_on=u < grab))
    kq = eo(prog(u, bang, grab))
    kx = lerp(-200, 480, kq); ky = lerp(800, 1000, kq)
    if u > grab:
        kx = lerp(480, 300, eo(prog(u, grab, d))); ky = lerp(1000, 950, eo(prog(u, grab, d)))
    pk = kevin(x=kx, y=ky + 20 * math.sin(t * 3), s=0.6, look=(1, 0.3) if u < grab else (-0.5, 0), mouth="grin", arm_r=2.3 if u < grab else 2.8,
               arm_l=-0.6, t=t, brow=-0.5)
    w.append(lambda c: draw_bob(c, pk))
    if u > grab:
        x0 = pk["x"] + 122 * 0.6; y0 = pk["y"] - (240 + 92) * 0.6
        ex = x0 + math.sin(2.8) * 172 * 0.6; ey = y0 + math.cos(2.8) * 172 * 0.6
        w.append(lambda c: pearl(c, ex, ey - 30, 40, t))
        SCR.append(lambda c: WT(c, "MEINS!!", 740, 820, 140 * pop_in(u, grab), KEV, t, sw=18))
    if bang < u < grab:
        SCR.append(lambda c: WT(c, "KNALL!", 300, 820, 160 * pop_in(u, bang, 0.15), rgb("FF6B4D"), t, sw=20))
        ui.append(lambda c: puff(c, t, ST[6] + bang, 0, 900, 12, WHITE, 0.7, 260))
    label(u, t, grab, "DIE TÜR KNALLT AUF…", "KEVIN KLAUT DIE PERLE!", KEV)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[6] + bang, 0.15)],
                cam=dict(z=lerp(0.85, 1.0, eio(prog(u, bang, grab))), fx=lerp(540, 520, eio(prog(u, bang, grab))), fy=lerp(1050, 1000, eio(prog(u, bang, grab))),
                         rot=0.02 * math.sin(t * 40) * (bang < u < bang + 0.5)))


def S7(t, u, d):
    """Kevin rast auf dem Turbo-Roller davon und lacht. Fischschwarm stiebt auseinander."""
    w, ui = [], []
    w.append(lambda c: palace_bg(c, t))
    off = (u * 900) % 340
    q = prog(u, 0, d)
    kx = lerp(250, 780, eio(q)); ky = 1050 + 30 * math.sin(t * 5)
    w.append(lambda c: bubbles_rise(c, t * 2.5, 20, seed=11))
    w.append(lambda c: scooter(c, kx, ky + 160, 0.75, t, flame=1.0, tilt=-0.05))
    pk = kevin(x=kx + 40, y=ky + 150, s=0.55, look=(1, 0), mouth="grin", arm_l=2.2, arm_r=2.0, t=t, head_rot=0.08 * math.sin(t * 14), brow=-0.5)
    w.append(lambda c: draw_bob(c, pk))
    hx, hy = head_pos(pk)
    w.append(lambda c: pearl(c, hx - 60, hy + 200, 34, t))
    w.append(lambda c: school_of_fish(c, t * 2, 700, 8, 500, -1, 4, 0.55))
    ui.append(lambda c: speed_lines(c, t, 0.8, cx=kx, cy=ky))
    SCR.append(lambda c: WT(c, "HAHAHA!", 560, 620, 140 * pop_in(u, F(7, 0.6)), KEV, t, sw=18) if u > F(7, 0.6) else None)
    SCR.append(lambda c: WT(c, "WRUUUMM!", 400, 1350, 120 * pop_in(u, 0.1), rgb("FFD23F"), t, sw=18))
    label(u, t, F(7, 0.5), "AUF DEM TURBO-ROLLER…", "KEVIN RAST DAVON!", rgb("FFD23F"))
    return dict(world=w, ui=ui, cam=dict(z=0.95, fx=lerp(450, 650, eio(q)), fy=1050, rot=0.01 * math.sin(t * 25)))


def S8(t, u, d):
    """Das Wasser wird trüb, Korallen verlieren die Farben, Fische verstecken sich. Bob besorgt."""
    w, ui = [], []
    mk = eio(prog(u, 0.2, F(8, 0.9)))
    w.append(lambda c: palace_room(c, t, murk=mk, pearl_on=False))
    w.append(lambda c: school_of_fish(c, t, 900, int(lerp(9, 2, mk)), 180, 1, 6, 0.5))
    p = bob(x=540, y=FLOOR + 30, s=0.7, look=(0.7 * math.sin(t * 1.5), -0.4), mouth="frown", es=1.15, brow=0.6, t=t, arm_l=-0.8, arm_r=0.8)
    w.append(lambda c: draw_bob(c, p))
    pl = lena(x=820, y=FLOOR + 30, s=0.55, look=(-0.6, -0.3), mouth="o", brow=0.6, t=t, arm_l=-1.0, arm_r=1.0)
    w.append(lambda c: draw_bob(c, pl)); w.append(lambda c: goggles(c, pl))
    SCR.append(lambda c: WT(c, "OH NEIN…", 540, 820, 120 * pop_in(u, F(8, 0.15)), WHITE, t, sw=16) if u > F(8, 0.15) else None)
    if u > F(8, 0.6):
        SCR.append(lambda c: WT(c, "DIE FARBEN!", 540, 980, 110 * pop_in(u, F(8, 0.6)), GREY, t, sw=16))
    label(u, t, F(8, 0.5), "DAS WASSER WIRD TRÜB…", "DIE KORALLEN WERDEN GRAU!", GREY)
    return dict(world=w, ui=ui, post=[lambda c: desat(c, 0.85 * mk), lambda c: vignette(c, (0.1, 0.1, 0.05), 0.4 * mk)],
                cam=dict(z=lerp(0.85, 1.0, eio(prog(u, 0, d))), fx=540, fy=lerp(1050, 1150, eio(prog(u, 0, d)))))


def S9(t, u, d):
    """Die Krake weint – der Palast flackert und verblasst."""
    w, ui = [], []
    fk = prog(u, F(9, 0.4), d)
    w.append(lambda c: palace_bg(c, t, murk=1.0, fade_k=fk))
    w.append(lambda c: throne(c, 820, 1500, 0.6, t, pearl_on=False, grey=1.0))
    w.append(lambda c: octopus(c, 460, 1050, 0.95, t, cry=1.0, look=(0, 0.6), blink=0.8))
    pb = bob(x=880, y=FLOOR + 220, s=0.55, look=(-0.8, -0.3), mouth="frown", tears=0.6, tt=t, brow=0.7, t=t)
    w.append(lambda c: draw_bob(c, pb))
    SCR.append(lambda c: WT(c, "SCHLUCHZ…", 460, 640, 120 * pop_in(u, 0.2), TEAR, t, sw=16))
    if u > F(9, 0.4):
        SCR.append(lambda c: say(c, 540, 1320, ["Ohne die Perle…", "verschwindet alles!"], pop_in(u, F(9, 0.4)), tail=(-0.5, -1), size=52))
    label(u, t, F(9, 0.4), "DIE KRAKE WEINT…", "DER PALAST VERSCHWINDET!", TEAR)
    return dict(world=w, ui=ui, post=[lambda c: desat(c, 0.85), lambda c: vignette(c, (0.05, 0.05, 0.15), 0.5)],
                cam=dict(z=lerp(0.9, 1.1, eio(prog(u, 0, d))), fx=lerp(540, 500, eio(prog(u, 0, d))), fy=lerp(1050, 980, eio(prog(u, 0, d)))))


def S10(t, u, d):
    """Riesenschildkröte gleitet heran, Bob springt auf: HINTERHER!"""
    w, ui = [], []
    jump = F(10, 0.25); go = F(10, 0.6)
    w.append(lambda c: palace_bg(c, t, murk=0.6))
    tx = lerp(-400, 480, eo(prog(u, 0, jump))) + (lerp(0, 900, ei(prog(u, go + 0.4, d + 0.5))) if u > go + 0.4 else 0)
    ty = 1250 + 20 * math.sin(t * 2)
    w.append(lambda c: turtle(c, tx, ty, 1.1, t))
    if u < jump:
        p = bob(x=780, y=FLOOR + 30, s=0.55, look=(-0.9, 0), mouth="o", brow=0.4, t=t, arm_l=-0.4, arm_r=0.4)
    else:
        q = clamp((u - jump) / 0.5)
        x = lerp(780, tx + 30, eo(q)); y = lerp(FLOOR + 30, ty - 150, eo(q)) - 280 * math.sin(math.pi * q)
        p = bob(x=x, y=y, s=0.55, look=(1, -0.2), mouth="grin", brow=-0.5, t=t, arm_l=-0.4 if u < go else -2.7, arm_r=2.4 if u >= go else 1.5,
                leg_l=-0.6 * (1 - q) + 0.5 * (q >= 1), leg_r=0.6 * (1 - q) + 0.5 * (q >= 1))
    w.append(lambda c: draw_bob(c, p))
    if u > go:
        SCR.append(lambda c: WT(c, "HINTERHER!!", 540, 700, 160 * pop_in(u, go), YEL, t, sw=20))
        ui.append(lambda c: speed_lines(c, t, 0.7, cx=540, cy=1100))
    if jump < u < go:
        SCR.append(lambda c: WT(c, "HOPP!", 700, 820, 120 * pop_in(u, jump), WHITE, t, sw=16))
    label(u, t, jump, "EINE RIESENSCHILDKRÖTE…", "BOB SPRINGT AUF!", rgb("7BD88F"))
    return dict(world=w, ui=ui, post=[lambda c: desat(c, 0.55)], cam=dict(z=0.85, fx=lerp(540, 700, eio(prog(u, go + 0.4, d))), fy=1050))


def S11(t, u, d):
    """Verfolgungsjagd durch den Quallen-Tunnel (Perspektive), Kevin vorne klein."""
    w, ui = [], []
    def tunnel(c):
        g = cairo.RadialGradient(540, 820, 50, 540, 820, 1300)
        g.add_color_stop_rgb(0, *rgb("1B2A6B")); g.add_color_stop_rgb(1, *rgb("050A24"))
        c.rectangle(-900, -900, W + 1800, H + 1800); c.set_source(g); c.fill()
        for k in range(16):
            ph = (t * 0.45 + k / 16) % 1
            z = ph ** 2.2
            for side in (-1, 1):
                for row in (-1, 1):
                    x = 540 + side * lerp(90, 900, z); y = 820 + row * lerp(70, 820, z) + 40 * math.sin(t + k)
                    jellyfish(c, x, y, lerp(0.12, 1.3, z), t, JELLY[(k + side + row) % 4], k, a=min(1, ph * 3))
    w.append(tunnel)
    kx = 540 + 120 * math.sin(t * 1.6); ky = 760 + 40 * math.sin(t * 2.3)
    w.append(lambda c: (scooter(c, kx, ky, 0.28, t, flame=1.0), draw_bob(c, kevin(x=kx + 10, y=ky - 5, s=0.22, mirror=True, look=(0, 0.5), mouth="o", arm_l=2.0, arm_r=2.0, t=t))))
    bx = 540 - 60 * math.sin(t * 1.6 - 0.6); by = 1500
    w.append(lambda c: turtle(c, bx, by, 1.15, t))
    p = bob(x=bx + 30, y=by - 160, s=0.62, look=(0, -0.6), mouth="grin", brow=-0.5, t=t, arm_l=-2.6 + 0.2 * math.sin(t * 9), arm_r=1.6, rot=0.05 * math.sin(t * 3))
    w.append(lambda c: draw_bob(c, p))
    ui.append(lambda c: speed_lines(c, t, 0.6, cx=540, cy=820))
    SCR.append(lambda c: WT(c, "SCHNELLER!", 540, 1180, 110 * pop_in(u, F(11, 0.3)), rgb("8FF0FF"), t, sw=16) if u > F(11, 0.3) else None)
    label(u, t, F(11, 0.4), "DIE JAGD BEGINNT…", "DURCH DEN QUALLEN-TUNNEL!", JELLY[0])
    return dict(world=w, ui=ui, cam=dict(z=1.0, fx=540, fy=960, rot=0.04 * math.sin(t * 1.6)))


def S12(t, u, d):
    """Seetang-Wald: Kevin hängt fest und zappelt, Roller liegt im Sand, die Perle leuchtet schwach."""
    w, ui = [], []
    arr = F(12, 0.5)
    w.append(lambda c: palace_bg(c, t, murk=0.6))
    for k in range(8):
        w.append(lambda c, k=k: seaweed(c, -40 + k * 160, FLOOR + 40, 900 + 120 * (k % 3), t, WEED if k % 2 else WEED2, 40, k))
    w.append(lambda c: scooter(c, 820, FLOOR - 40, 0.6, t, flame=0.0, tilt=0.5))
    pk = kevin(x=500 + 25 * math.sin(t * 13), y=1150, s=0.62, look=(0.6 * math.sin(t * 7), 0.3), mouth="o", es=1.2, brow=0.6, t=t,
               arm_l=-2.4 + 0.6 * math.sin(t * 15), arm_r=2.4 - 0.6 * math.sin(t * 15 + 1), leg_l=0.5 * math.sin(t * 12), leg_r=-0.5 * math.sin(t * 12),
               rot=0.15 * math.sin(t * 9))
    w.append(lambda c: draw_bob(c, pk))
    def wrap(c):
        for k in range(4):
            y = 900 + k * 120
            c.new_path(); c.move_to(330, y); c.curve_to(450, y + 60 + 20 * math.sin(t * 8 + k), 560, y - 40, 680, y + 30)
            c.set_source_rgb(*OUT); c.set_line_width(32); c.stroke()
            c.new_path(); c.move_to(330, y); c.curve_to(450, y + 60 + 20 * math.sin(t * 8 + k), 560, y - 40, 680, y + 30)
            c.set_source_rgb(*WEED); c.set_line_width(20); c.stroke()
    w.append(wrap)
    w.append(lambda c: pearl(c, 300, FLOOR - 40, 34, t, 0.4, 0.5))
    SCR.append(lambda c: WT(c, "ZAPPEL! ZAPPEL!", 540, 650, 120 * pop_in(u, 0.2), KEV, t, sw=18))
    if u > arr:
        tx = lerp(1400, 900, eo(prog(u, arr, arr + 0.8)))
        w.append(lambda c: turtle(c, tx, 1380, 0.8, t, mirror=True))
        w.append(lambda c: draw_bob(c, bob(x=tx, y=1270, s=0.45, look=(-1, -0.3), mouth="o", t=t, arm_l=-0.4, arm_r=0.4)))
    label(u, t, arr, "IM SEETANG-WALD…", "KEVIN HÄNGT FEST!", rgb("7BD88F"))
    return dict(world=w, ui=ui, post=[lambda c: desat(c, 0.5)], cam=dict(z=lerp(0.9, 1.05, eio(prog(u, 0, d))), fx=lerp(520, 600, eio(prog(u, arr, d))), fy=1050))


def S13(t, u, d):
    """Nahaufnahme: Kevin traurig, flüstert. Bob hört zu, seine Miene wird weich."""
    w, ui = [], []
    talk = F(13, 0.3)
    w.append(lambda c: palace_bg(c, t, murk=0.6))
    for k in (0, 6, 7):
        w.append(lambda c, k=k: seaweed(c, -40 + k * 160, FLOOR + 40, 1000, t, WEED2, 40, k))
    pk = kevin(x=330, y=1450, s=0.85, look=(0.3, 0.6), mouth="frown", tears=prog(u, 0.2, talk + 0.5), tt=t, brow=0.8, t=t, arm_l=-0.2, arm_r=0.2, head_rot=0.1)
    w.append(lambda c: draw_bob(c, pk))
    pb = bob(x=790, y=1450, s=0.85, look=(-0.8, 0.2), mouth="line" if u < talk + 1.5 else "smile", ma=0.5, brow=0.5 if u < talk + 1.5 else -0.2, t=t, arm_l=-0.2, arm_r=0.2)
    w.append(lambda c: draw_bob(c, pb))
    if u > talk:
        SCR.append(lambda c: say(c, 540, 640, ["Ich wollte doch nur…", "auch mal was Besonderes."], pop_in(u, talk), tail=(-0.5, 1), size=50))
    ui.append(lambda c: bubble_from(c, t, 380, 700, 0.6))
    label(u, t, talk, "GANZ LEISE…", "KEVIN IST TRAURIG.", TEAR)
    return dict(world=w, ui=ui, post=[lambda c: desat(c, 0.5), lambda c: vignette(c, (0.02, 0.05, 0.15), 0.45)],
                cam=dict(z=lerp(0.95, 1.12, eio(prog(u, 0, d))), fx=540, fy=lerp(1050, 1000, eio(prog(u, 0, d)))))


def S14(t, u, d):
    """Bob schenkt Kevin eine glitzernde Muschel – Kevin gibt die Perle zurück, Farben explodieren zurück."""
    w, ui = [], []
    give = F(14, 0.2); bright = F(14, 0.55)
    ck = eio(prog(u, bright, bright + 0.8))
    w.append(lambda c: palace_room(c, t, murk=1 - ck, pearl_on=u > bright))
    if u > bright:
        w.append(lambda c: school_of_fish(c, t, 600, 12, 320, 1, 3, 0.6))
        w.append(lambda c: octopus(c, 900, 760, 0.4, t, happy=True, wave=1.0))
    pk = kevin(x=330, y=FLOOR + 30, s=0.7, look=(0.6, -0.2), mouth="smile" if u > give + 0.5 else "frown", happy=u > bright, blush=0.5 * (u > give), t=t,
               arm_l=-0.3, arm_r=1.5 if u > give else 0.3)
    w.append(lambda c: draw_bob(c, pk))
    pb = bob(x=760, y=FLOOR + 30, s=0.7, look=(-0.7, -0.2), mouth="grin", happy=u > bright, t=t, arm_l=-1.5 if u < bright else -2.6, arm_r=0.3 if u < bright else 2.6)
    w.append(lambda c: draw_bob(c, pb))
    q = eo(prog(u, give - 0.3, give + 0.5))
    w.append(lambda c: shell(c, lerp(640, 470, q), FLOOR - 330, 0.45, rgb("B8F2E6"), 0.0, glit=1.0, t=t))
    if u > bright:
        ui.append(lambda c: glow(c, 540, 840, 900 * ck, (1, 0.9, 0.5), 0.8))
        ui.append(lambda c: hearts_burst(c, t, ST[14] + bright, 540, 1000, 10))
        ui.append(lambda c: bubbles_rise(c, t, 26, seed=13))
        SCR.append(lambda c: WT(c, "ALLES WIRD BUNT!", 540, 1000, 130 * pop_in(u, bright + 0.2), YEL, t, sw=20))
    elif u > give:
        SCR.append(lambda c: WT(c, "FÜR DICH!", 700, 900, 110 * pop_in(u, give), rgb("B8F2E6"), t, sw=16))
    label(u, t, bright, "EIN GESCHENK FÜR KEVIN…", "DIE PERLE STRAHLT WIEDER!", YEL)
    return dict(world=w, ui=ui, post=[lambda c: desat(c, 0.6 * (1 - ck)), lambda c: flash(c, t, ST[14] + bright, 0.3, (1, 0.95, 0.7))],
                cam=dict(z=lerp(1.0, 0.85, eio(prog(u, bright, d))), fx=540, fy=lerp(1150, 1050, eio(prog(u, bright, d)))))


def S15(t, u, d):
    """TWIST: Normales Klassenzimmer am Morgen, neuer Lehrer kommt rein – mit acht Armen und Krakenbrille."""
    w, ui = [], []
    enter = F(15, 0.45); arms = F(15, 0.82)
    w.append(lambda c: classroom(c, t))
    for x in (250, 830):
        w.append(lambda c, x=x: school_desk(c, x, FLOOR - 260, 380))
    pb = bob(x=250, y=FLOOR + 140, s=0.62, look=(0.9, -0.3) if u > enter else (0, -0.2), mouth="smile" if u < arms else "o", es=1.0 + 0.4 * (u > arms),
             brow=0.3 if u > arms else None, brow_up=30 * (u > arms), t=t, arm_l=-0.3 - 2.2 * (u > arms), arm_r=0.3 + 2.2 * (u > arms))
    w.append(lambda c: draw_bob(c, pb))
    pl = lena(x=830, y=FLOOR + 140, s=0.6, look=(-0.9, -0.3) if u > enter else (0, -0.2), mouth="smile" if u < arms else "o", es=1.0 + 0.4 * (u > arms), t=t)
    w.append(lambda c: draw_bob(c, pl))
    if u > enter:
        tx = lerp(1300, 560, eo(prog(u, enter, enter + 0.9)))
        pt = bob(x=tx, y=FLOOR - 20, s=0.75, body=OCTO, look=(-0.3, 0), mouth="smile", t=t, arm_l=-0.5, arm_r=0.5 + 1.8 * (u > arms))
        if u < enter + 0.9:
            walk(pt, t, 10, 0.3)
        w.append(lambda c: octo_teacher(c, pt, t, prog(u, arms, arms + 0.4)))
        w.append(lambda c: draw_bob(c, pt))
        w.append(lambda c: bob_glasses(c, pt))
        if u > arms:
            SCR.append(lambda c: WT(c, "ACHT ARME?!", 540, 700, 160 * pop_in(u, arms, 0.2), OCTO, t, sw=20))
            IMPACTS.append((FA(15, 0.82), 0.6))
        else:
            SCR.append(lambda c: WT(c, "GUTEN MORGEN!", 700, 800, 96 * pop_in(u, enter + 0.5), WHITE, t, sw=14) if u > enter + 0.5 else None)
    w.append(lambda c: (c.new_path(), c.arc(1000, 170, 70, 0, 2 * math.pi), fill_out(c, WHITE, 7), line(c, [(1000, 170), (1000, 120)], 6), line(c, [(1000, 170), (1035, 180)], 6)))
    label(u, t, arms, "AM NÄCHSTEN MORGEN…", "DER NEUE LEHRER HAT ACHT ARME!", OCTO, b_size=86)
    zz = eio(prog(u, arms, arms + 0.5))
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[15] + arms, 0.12)],
                cam=dict(z=lerp(0.85, 1.15, zz), fx=lerp(540, 560, zz), fy=lerp(1050, 1050 - 0.75 * 540 * 0.5, zz), rot=0.02 * math.sin(t * 35) * (arms < u < arms + 0.5)))


def S16(t, u, d):
    schreib = F(16, 0.62)
    folge = F(16, 0.85)
    w = [lambda c: palace_bg(c, t), lambda c: school_of_fish(c, t, 900, 10, 250, 1, 8, 0.6)]
    kq = prog(u, 0, 0.3)

    def endcard(c):
        c.set_source_rgba(0.02, 0.08, 0.2, 0.7 * kq); c.paint()
        s1 = max(0.001, eback(prog(u, 0.05, 0.35)))
        text_out(c, "Was würdest DU im", 540, 430, 84 * s1, WHITE, sw=14)
        text_out(c, "Unterwasser-", 540, 545, 104 * s1, rgb("8FE3FF"), sw=14)
        text_out(c, "Klassenzimmer machen?", 540, 670, 70 * s1, YEL, sw=14)
        s2 = max(0.001, eback(prog(u, 0.4, 0.7)))
        p = bob(x=350, y=1300, s=0.5 * s2, mouth="grin", happy=math.sin(t * 2) > 0.6, arm_l=-0.3, arm_r=2.5 + 0.3 * math.sin(t * 9), t=t)
        draw_bob(c, p)
        octopus(c, 760, 1060, 0.4 * s2, t, happy=True, wave=1.0)
        text_out(c, "Schreib's in die Kommentare!", 540, 1390, 56 * max(0.001, eback(prog(u, schreib, schreib + 0.3))), YEL)
        s4 = max(0.001, eback(prog(u, folge, folge + 0.3)))
        pul = 1 + 0.06 * math.sin(max(0, u - folge - 0.3) * 8)
        c.save(); c.translate(540, 1530); c.scale(s4 * pul, s4 * pul)
        rrect(c, -330, -75, 660, 150, 75); fill_out(c, RED, 8)
        c.restore()
        text_out(c, "+ Folge Bob", 540, 1555, 72 * s4 * pul, WHITE, sw=10)
    return dict(world=w, ui=[], cam=dict(z=0.85, fx=540, fy=1000), post=[endcard])


FNS = [S0, S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16]
BASE_IMPACTS = [(FA(0, 0.45), 0.3), (FA(3, 0.55), 0.3), (FA(5, 0.55), 0.2), (FA(6, 0.08), 0.9), (FA(6, 0.7), 0.4),
                (FA(10, 0.25) + 0.5, 0.5), (FA(12, 0.0), 0.3), (FA(14, 0.55), 0.6)]


def frame(ctx, t):
    B.CAPTIONS = CAPTIONS
    IMPACTS.clear(); IMPACTS.extend(BASE_IMPACTS)
    LAB.clear(); SCR.clear()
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
        os.makedirs("stills51", exist_ok=True)
        for ts in sys.argv[2:]:
            render_png(float(ts), f"stills51/f_{float(ts):05.2f}.png")
    elif sys.argv[1] == "st":
        print(ST, DUR)
    elif sys.argv[1] == "sheet":
        os.makedirs("stills51", exist_ok=True)
        ts = []
        for i in range(len(FNS)):
            for f in (0.3, 0.85):
                ts.append(round(ST[i] + f * (ST[i + 1] - ST[i]), 2))
        for tt in ts:
            render_png(tt, f"stills51/s_{tt:06.2f}.png")
        print(" ".join(f"stills51/s_{tt:06.2f}.png" for tt in ts))
    else:
        render_range(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
