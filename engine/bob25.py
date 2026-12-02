#!/usr/bin/env python3
"""Was wäre, wenn du dein jüngeres Ich für einen Tag triffst? (>60 s)

Neu: Mini-Bob mit Propellermütze, Opa-Bob mit Bart + Stock (Zubehör im Kopf-Koordinatensystem),
Dachboden, Kissenburg, Treppenrutsche, Drachen-Malbild, Sternenfenster, graues Büro, Sonnenuntergangs-Hügel,
Haustür am Morgen, magische Taschenuhr."""
import sys, os, math, random, subprocess
import cairo
import bob as B
from bob import (W, H, FPS, FLOOR, rgb, clamp, lerp, prog, eo, ei, eio, eback, bob, walk, draw_bob,
                 dust, hearts_burst, sparkle, heart, text_out, rrect, fill_out, line, background, head_pos,
                 star, coin, OUT, WHITE, YEL, GOLD, GREEN, GREY, RED, BLUE, PINK, TEAR)
from bob3 import sweat, speed_lines, note
from bob9 import confetti
from bob12 import vignette, kev
from bob13 import flash, rocket, moon, portal
from bob14 import say, pop_in, wobble_text
from bob18 import teddy

try:
    from vo25_segments import SEGS
except Exception:
    SEGS = [(i * 3.8, i * 3.8 + 3.5) for i in range(18)]

PADS = [0.5] * 17 + [1.8]
PADS[0] = 0.4; PADS[2] = 0.6; PADS[6] = 0.7; PADS[8] = 0.6; PADS[13] = 0.7; PADS[14] = 0.6; PADS[15] = 0.8; PADS[16] = 0.9
VO_DELAY = 0.05
ST = [0.0]
for (a, b), pd in zip(SEGS, PADS):
    ST.append(round(ST[-1] + (b - a) + pd, 2))
DUR = ST[-1]


def F(i, f):
    return VO_DELAY + f * (SEGS[i][1] - SEGS[i][0])


def FA(i, f):
    return ST[i] + F(i, f)


WOOD = rgb("9A6A3E"); WOOD2 = rgb("7A4E2B"); WOOD3 = rgb("B9854F"); DUSTC = rgb("C9B79A")
ORANGE = rgb("FF9F1C"); PURPLE = rgb("9B6DDB"); TEAL = rgb("2EC4B6"); BEIGE = rgb("F4E1C1")
OFFICE = rgb("B8BCC4"); OFFICE2 = rgb("9CA1AB")
KIDBODY = RED
CAPCOLS = [YEL, BLUE, RED, GREEN]


def lerp_c(a, b, k):
    return tuple(lerp(x, y, k) for x, y in zip(a, b))


# ------------------------------------------------------------------ figure helpers
def head_tf(ctx, p):
    s = p["s"]; rot = p["rot"]
    if p["center"]:
        ctx.translate(p["x"], p["y"]); ctx.rotate(rot)
        ctx.scale(s * p["sx"], s * p["sy"]); ctx.translate(0, 105)
    else:
        lift_ = abs(math.sin(rot)) * 150 * s if p["lift"] else 0
        xs = -math.sin(rot) * 330 * s
        ctx.translate(p["x"] + xs, p["y"] - lift_); ctx.rotate(rot)
        ctx.scale(s * p["sx"] * (-1 if p["mirror"] else 1), s * p["sy"])
        ctx.translate(0, -240 + p["sit"] * 110)


def prop_cap(ctx, t, spin=1.0):
    """Propellermütze im Kopf-Koordinatensystem (R=150)."""
    ctx.save()
    ctx.new_path(); ctx.arc(0, 0, 156, math.pi * 1.06, math.pi * 1.94); ctx.close_path()
    ctx.save(); ctx.clip()
    for k in range(4):
        ctx.new_path(); ctx.rectangle(-160 + k * 80, -170, 80, 120); ctx.set_source_rgb(*CAPCOLS[k]); ctx.fill()
    ctx.restore()
    ctx.new_path(); ctx.arc(0, 0, 156, math.pi * 1.06, math.pi * 1.94); ctx.close_path()
    ctx.set_source_rgb(*OUT); ctx.set_line_width(10); ctx.stroke()
    line(ctx, [(0, -150), (0, -195)], 10)
    w = 120 * abs(math.cos(t * 22 * spin)) + 14
    for sg, col in ((-1, RED), (1, BLUE)):
        ctx.new_path(); ctx.save(); ctx.translate(sg * w / 2, -200); ctx.scale(max(4, w / 2), 18); ctx.arc(0, 0, 1, 0, 2 * math.pi); ctx.restore()
        fill_out(ctx, col, 6)
    ctx.new_path(); ctx.arc(0, -200, 12, 0, 2 * math.pi); fill_out(ctx, YEL, 5)
    # Sommersprossen
    for sg in (-1, 1):
        for (dx, dy) in ((70, 40), (88, 52), (78, 64)):
            ctx.new_path(); ctx.arc(sg * dx, dy, 5, 0, 2 * math.pi); ctx.set_source_rgba(0.75, 0.45, 0.3, 0.8); ctx.fill()
    ctx.restore()


def beard(ctx, t, talk=0.0):
    """weißer Bart + Haar + Brille im Kopf-Koordinatensystem."""
    BW = rgb("F4F4F8")
    ctx.save()
    dy = 6 * talk * abs(math.sin(t * 14))
    for (x, y, r) in ((-110, 95, 55), (110, 95, 55), (-75, 160, 62), (75, 160, 62), (0, 205 + dy, 72), (0, 140 + dy, 60), (-40, 240 + dy, 40), (40, 240 + dy, 40)):
        ctx.new_path(); ctx.arc(x, y, r, 0, 2 * math.pi); fill_out(ctx, BW, 7)
    for (x, y, r) in ((-110, 95, 50), (110, 95, 50), (-75, 160, 57), (75, 160, 57), (0, 205 + dy, 67), (0, 140 + dy, 55), (-40, 240 + dy, 35), (40, 240 + dy, 35)):
        ctx.new_path(); ctx.arc(x, y, r, 0, 2 * math.pi); ctx.set_source_rgb(*BW); ctx.fill()
    # Schnurrbart
    for sg in (-1, 1):
        ctx.new_path(); ctx.save(); ctx.translate(sg * 45, 62 - dy * 0.3); ctx.rotate(sg * 0.25); ctx.scale(55, 22); ctx.arc(0, 0, 1, 0, 2 * math.pi); ctx.restore()
        fill_out(ctx, BW, 6)
    # Haarbüschel
    for sg in (-1, 1):
        for k in range(3):
            ctx.new_path(); ctx.arc(sg * (140 + k * 6), -60 + k * 35, 30, 0, 2 * math.pi); fill_out(ctx, BW, 5)
    # Brille
    for sg in (-1, 1):
        ctx.new_path(); ctx.arc(sg * 55, -20, 46, 0, 2 * math.pi); ctx.set_source_rgb(*OUT); ctx.set_line_width(8); ctx.stroke()
    line(ctx, [(-10, -22), (10, -22)], 8)
    ctx.restore()


def draw_acc(ctx, p, acc):
    draw_bob(ctx, p)
    ctx.save(); head_tf(ctx, p)
    if acc == "cane":
        a = p["arm_r"]; hx_, hy_ = 122 + math.sin(a) * 172, -92 + math.cos(a) * 172
        line(ctx, [(hx_, hy_ - 30), (hx_ + 10, 240)], 22, WOOD2)
        ctx.new_path(); ctx.arc(hx_ - 22, hy_ - 30, 26, math.pi, 2 * math.pi); ctx.set_source_rgb(*WOOD2); ctx.set_line_width(22); ctx.stroke()
    ctx.translate(p["head_dx"], -300 + p["head_dy"]); ctx.rotate(p["head_rot"])
    if acc == "kid":
        prop_cap(ctx, p.get("t", 0.0), p.get("spin", 1.0))
    elif acc in ("old", "cane"):
        beard(ctx, p.get("t", 0.0), p.get("talk", 0.0))
    ctx.restore()


def kid(**kw):
    d = dict(s=0.42, body=KIDBODY); d.update(kw); return bob(**d)


def oldbob(**kw):
    d = dict(s=0.66, body=rgb("C0392B"), head_dy=10); d.update(kw); return bob(**d)


def KID(p):
    return lambda c: draw_acc(c, p, "kid")


def BIG(p):
    return lambda c: draw_bob(c, p)


# ------------------------------------------------------------------ props
def pocket_watch(ctx, x, y, s, t, glow_=0.0, rot=0.0, spin=1.0, chain=True):
    if s <= 0.01:
        return
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s)
    if glow_ > 0:
        g = cairo.RadialGradient(0, 0, 0, 0, 0, 260)
        g.add_color_stop_rgba(0, 1, 0.95, 0.5, 0.8 * glow_); g.add_color_stop_rgba(1, 1, 0.8, 0.2, 0)
        ctx.new_path(); ctx.arc(0, 0, 260, 0, 2 * math.pi); ctx.set_source(g); ctx.fill()
        for k in range(10):
            an = k * math.pi / 5 + t * 1.5
            line(ctx, [(math.cos(an) * 120, math.sin(an) * 120), (math.cos(an) * (180 + 30 * math.sin(t * 8 + k)), math.sin(an) * (180 + 30 * math.sin(t * 8 + k)))], 10, YEL, glow_)
    if chain:
        for k in range(7):
            ctx.new_path(); ctx.arc(-20 - k * 22 + 6 * math.sin(t * 3 + k), -110 - k * 18 - 4 * k * k * 0.3, 10, 0, 2 * math.pi)
            ctx.set_source_rgb(*GOLD); ctx.set_line_width(6); ctx.stroke()
    rrect(ctx, -22, -122, 44, 36, 10); fill_out(ctx, GOLD, 7)
    ctx.new_path(); ctx.arc(0, -126, 16, 0, 2 * math.pi); ctx.set_source_rgb(*OUT); ctx.set_line_width(6); ctx.stroke()
    ctx.new_path(); ctx.arc(0, 0, 100, 0, 2 * math.pi); fill_out(ctx, GOLD, 9)
    ctx.new_path(); ctx.arc(0, 0, 80, 0, 2 * math.pi); fill_out(ctx, rgb("FFF8E1"), 6)
    for k in range(12):
        an = k * math.pi / 6
        line(ctx, [(math.cos(an) * 62, math.sin(an) * 62), (math.cos(an) * 72, math.sin(an) * 72)], 5)
    line(ctx, [(0, 0), (math.sin(t * 5 * spin) * 58, -math.cos(t * 5 * spin) * 58)], 7, RED)
    line(ctx, [(0, 0), (math.sin(t * 0.8 * spin) * 38, -math.cos(t * 0.8 * spin) * 38)], 9)
    ctx.new_path(); ctx.arc(0, 0, 8, 0, 2 * math.pi); ctx.set_source_rgb(*OUT); ctx.fill()
    ctx.new_path(); ctx.arc(-40, -45, 16, 0, 2 * math.pi); ctx.set_source_rgba(1, 1, 1, 0.6); ctx.fill()
    ctx.restore()


def attic(ctx, t, glow_=0.0):
    ctx.new_path(); ctx.rectangle(-700, -700, W + 1400, FLOOR + 700); ctx.set_source_rgb(*rgb("5B4130")); ctx.fill()
    # Schräge Dachbalken
    for k in range(-4, 14):
        x = k * 140
        ctx.new_path(); ctx.move_to(x, -400); ctx.line_to(x + 40, -400); ctx.line_to(x + 40 + 260, FLOOR); ctx.line_to(x + 260, FLOOR); ctx.close_path()
        ctx.set_source_rgba(0.3, 0.2, 0.12, 0.35); ctx.fill()
    ctx.new_path(); ctx.move_to(-700, 380); ctx.line_to(540, -200); ctx.line_to(W + 700, 380)
    ctx.set_source_rgb(*WOOD2); ctx.set_line_width(60); ctx.stroke()
    line(ctx, [(-700, 700), (W + 700, 700)], 46, WOOD2)
    # rundes Fenster mit Lichtstrahl
    ctx.new_path(); ctx.arc(540, 560, 110, 0, 2 * math.pi); fill_out(ctx, rgb("BFE6FF"), 10)
    line(ctx, [(430, 560), (650, 560)], 8); line(ctx, [(540, 450), (540, 670)], 8)
    ctx.new_path(); ctx.move_to(450, 610); ctx.line_to(630, 610); ctx.line_to(900, FLOOR); ctx.line_to(250, FLOOR); ctx.close_path()
    ctx.set_source_rgba(1, 0.95, 0.7, 0.12); ctx.fill()
    # Boden
    ctx.new_path(); ctx.rectangle(-700, FLOOR, W + 1400, H + 700); ctx.set_source_rgb(*WOOD); ctx.fill()
    for k in range(-6, 16):
        line(ctx, [(k * 110, FLOOR), (k * 110 - 200, H + 100)], 4, WOOD2)
    line(ctx, [(-700, FLOOR), (W + 700, FLOOR)], 6)
    # Kisten
    for (x, w_, h_, lab) in ((40, 220, 200, "ALT"), (150, 180, 150, None), (900, 260, 240, "SPIELZEUG")):
        y0 = FLOOR - h_ - (200 if lab is None else 0)
        rrect(ctx, x - w_ / 2, y0, w_, h_, 8); fill_out(ctx, rgb("C8955A"), 8)
        line(ctx, [(x - w_ / 2, y0 + 40), (x + w_ / 2, y0 + 40)], 5, WOOD2)
        if lab:
            text_out(ctx, lab, x, y0 + h_ / 2 + 30, 34 if len(lab) > 4 else 44, OUT, sw=1)
    # Spinnweben
    for (cx, cy, sg) in ((-20, 760, 1), (1100, 760, -1)):
        for k in range(5):
            an = k * 0.35
            line(ctx, [(cx, cy), (cx + sg * math.cos(an) * 200, cy + math.sin(an) * 200)], 3, rgb("D8D0C0"))
        for r in (60, 120, 180):
            ctx.new_path(); ctx.arc(cx, cy, r, 0, math.pi / 2 * 1.0) if sg > 0 else ctx.arc_negative(cx, cy, r, math.pi, math.pi / 2)
            ctx.set_source_rgb(*rgb("D8D0C0")); ctx.set_line_width(3); ctx.stroke()
    # Staubkörner im Licht
    r = random.Random(5)
    for k in range(30):
        x = r.uniform(250, 900) + 30 * math.sin(t * 0.7 + k); y = (r.uniform(600, 1500) - t * 25 * r.uniform(0.5, 1.5)) % 900 + 600
        ctx.new_path(); ctx.arc(x, y, r.uniform(3, 7), 0, 2 * math.pi); ctx.set_source_rgba(1, 0.95, 0.75, 0.5 + 0.3 * math.sin(t * 3 + k)); ctx.fill()
    if glow_ > 0:
        ctx.set_source_rgba(1, 0.9, 0.5, 0.25 * glow_); ctx.paint()


def chest(ctx, x, open_k=0.0):
    rrect(ctx, x - 150, FLOOR - 170, 300, 170, 14); fill_out(ctx, WOOD3, 8)
    line(ctx, [(x - 150, FLOOR - 100), (x + 150, FLOOR - 100)], 8, GOLD)
    ctx.save(); ctx.translate(x - 150, FLOOR - 170); ctx.rotate(-1.9 * open_k)
    ctx.new_path(); ctx.move_to(0, 0); ctx.curve_to(0, -90, 300, -90, 300, 0); ctx.close_path(); fill_out(ctx, WOOD3, 8)
    ctx.restore()
    rrect(ctx, x - 18, FLOOR - 150, 36, 40, 6); fill_out(ctx, GOLD, 5)


def living(ctx, t, dusk=0.0):
    wall = lerp_c(rgb("FFE8B8"), rgb("C98B7A"), dusk)
    ctx.new_path(); ctx.rectangle(-700, -700, W + 1400, FLOOR + 700); ctx.set_source_rgb(*wall); ctx.fill()
    for k in range(-6, 16):
        ctx.new_path(); ctx.arc(k * 120 + 60, 200 + (k % 2) * 90, 14, 0, 2 * math.pi); ctx.set_source_rgba(1, 0.55, 0.3, 0.25); ctx.fill()
    # Bilderrahmen mit Familienfoto (zwei Strichfiguren)
    rrect(ctx, 120, 640, 230, 190, 8); fill_out(ctx, WOOD3, 8)
    rrect(ctx, 140, 660, 190, 150, 4); fill_out(ctx, rgb("BFE6FF"), 4)
    for (x, r) in ((205, 26), (275, 18)):
        ctx.new_path(); ctx.arc(x, 720, r, 0, 2 * math.pi); fill_out(ctx, rgb("FFD7B0"), 4)
        rrect(ctx, x - r * 0.8, 720 + r, r * 1.6, r * 2.2, 6); fill_out(ctx, RED, 4)
    # Lampe
    line(ctx, [(880, -300), (880, 560)], 6)
    ctx.new_path(); ctx.move_to(800, 640); ctx.line_to(960, 640); ctx.line_to(920, 560); ctx.line_to(840, 560); ctx.close_path(); fill_out(ctx, TEAL, 7)
    ctx.new_path(); ctx.rectangle(-700, FLOOR, W + 1400, H + 700); ctx.set_source_rgb(*rgb("B07A4F")); ctx.fill()
    # Teppich
    ctx.new_path(); ctx.save(); ctx.translate(540, FLOOR + 160); ctx.scale(520, 110); ctx.arc(0, 0, 1, 0, 2 * math.pi); ctx.restore(); fill_out(ctx, rgb("7FB7E6"), 7)
    ctx.new_path(); ctx.save(); ctx.translate(540, FLOOR + 160); ctx.scale(400, 80); ctx.arc(0, 0, 1, 0, 2 * math.pi); ctx.restore(); ctx.set_source_rgb(*rgb("A9D2F2")); ctx.fill()
    line(ctx, [(-700, FLOOR), (W + 700, FLOOR)], 6)
    if dusk > 0:
        ctx.set_source_rgba(0.9, 0.4, 0.2, 0.18 * dusk); ctx.paint()


PILLOWS = [(330, 0, rgb("FF6B6B")), (530, 0, rgb("FFD93D")), (730, 0, rgb("6BCB77")),
           (430, 1, rgb("4D96FF")), (630, 1, rgb("C77DFF")), (530, 2, rgb("FF9F1C"))]


def pillow(ctx, x, y, col, s=1.0, rot=0.0):
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s)
    ctx.new_path(); ctx.move_to(-100, -55); ctx.curve_to(-30, -75, 30, -75, 100, -55); ctx.curve_to(115, 0, 115, 0, 100, 55)
    ctx.curve_to(30, 75, -30, 75, -100, 55); ctx.curve_to(-115, 0, -115, 0, -100, -55); ctx.close_path(); fill_out(ctx, col, 7)
    ctx.new_path(); ctx.arc(-40, -20, 14, 0, 2 * math.pi); ctx.set_source_rgba(1, 1, 1, 0.4); ctx.fill()
    ctx.restore()


def pillow_fort(ctx, t, k):
    """k: 0..1 wie viele Kissen schon liegen."""
    n = len(PILLOWS)
    for i, (x, row, col) in enumerate(PILLOWS):
        kk = clamp(k * (n + 1) - i)
        if kk <= 0:
            continue
        y = FLOOR - 65 - row * 120
        drop_ = (1 - eback(kk)) * 500
        pillow(ctx, x, y - drop_, col, 1.0, 0.3 * (1 - kk))
    if k > 0.85:
        fk = eback(prog(k, 0.85, 1.0))
        line(ctx, [(530, FLOOR - 300), (530, FLOOR - 300 - 200 * fk)], 8)
        ctx.new_path(); ctx.move_to(530, FLOOR - 300 - 200 * fk); ctx.line_to(530 + 110 * fk + 10 * math.sin(t * 8), FLOOR - 270 - 200 * fk); ctx.line_to(530, FLOOR - 240 - 200 * fk); ctx.close_path(); fill_out(ctx, RED, 5)


def stairs(ctx, t):
    ctx.new_path(); ctx.rectangle(-700, -700, W + 1400, FLOOR + 700); ctx.set_source_rgb(*rgb("FFE8B8")); ctx.fill()
    for k in range(-6, 16):
        ctx.new_path(); ctx.rectangle(k * 100, -700, 50, FLOOR + 700); ctx.set_source_rgba(0.9, 0.7, 0.4, 0.15); ctx.fill()
    ctx.new_path(); ctx.rectangle(-700, FLOOR, W + 1400, H + 700); ctx.set_source_rgb(*rgb("B07A4F")); ctx.fill()
    line(ctx, [(-700, FLOOR), (W + 700, FLOOR)], 6)
    # Treppe von oben links nach unten rechts
    n = 9
    for k in range(n):
        x0 = -120 + k * 115; y0 = 560 + k * 102
        ctx.new_path(); ctx.move_to(x0, y0); ctx.line_to(x0 + 115, y0); ctx.line_to(x0 + 115, FLOOR); ctx.line_to(x0, FLOOR); ctx.close_path()
        fill_out(ctx, WOOD3 if k % 2 else WOOD, 6)
    # Geländer
    line(ctx, [(-120, 360), (-120 + n * 115, 360 + n * 102)], 18, WOOD2)
    for k in range(n):
        line(ctx, [(-60 + k * 115, 400 + k * 102 + 20), (-60 + k * 115, 560 + k * 102 + 50)], 8, WOOD2)


def stair_y(x):
    return 560 + (x + 120) / 115 * 102


def drawing_board(ctx, t, k):
    """großes Papier am Boden, grüner Drache wird nach und nach gemalt (k 0..1)."""
    ctx.save(); ctx.translate(540, 1000)
    rrect(ctx, -330, -250, 660, 480, 10); fill_out(ctx, WHITE, 9)
    for sg in (-1, 1):
        ctx.new_path(); ctx.arc(sg * 300, -220, 14, 0, 2 * math.pi); fill_out(ctx, RED, 4)
    if k > 0:
        ctx.save(); ctx.rectangle(-330, -250, 660 * clamp(k * 1.05), 480); ctx.clip()
        DR = rgb("3DBE5A")
        # Körper
        ctx.new_path(); ctx.move_to(-240, 80); ctx.curve_to(-200, -60, 60, -80, 120, 20); ctx.curve_to(160, 90, -100, 140, -240, 80); ctx.close_path(); fill_out(ctx, DR, 8)
        # Hals + Kopf
        ctx.new_path(); ctx.move_to(80, -10); ctx.curve_to(140, -100, 170, -140, 200, -150); ctx.line_to(230, -110); ctx.curve_to(190, -60, 160, 0, 130, 40); ctx.close_path(); fill_out(ctx, DR, 8)
        ctx.new_path(); ctx.save(); ctx.translate(230, -150); ctx.scale(70, 45); ctx.arc(0, 0, 1, 0, 2 * math.pi); ctx.restore(); fill_out(ctx, DR, 8)
        ctx.new_path(); ctx.arc(245, -165, 10, 0, 2 * math.pi); ctx.set_source_rgb(*OUT); ctx.fill()
        # Flügel
        ctx.new_path(); ctx.move_to(-80, -30); ctx.line_to(-20, -200); ctx.line_to(20, -120); ctx.line_to(70, -190); ctx.line_to(60, -20); ctx.close_path(); fill_out(ctx, rgb("7BE38F"), 7)
        # Stacheln
        for i in range(5):
            x = -200 + i * 55
            ctx.new_path(); ctx.move_to(x, -20 + i * -6); ctx.line_to(x + 25, -70 + i * -6); ctx.line_to(x + 50, -30 + i * -6); ctx.close_path(); fill_out(ctx, ORANGE, 5)
        # Feuer
        fl = 1 + 0.15 * math.sin(t * 20)
        ctx.new_path(); ctx.move_to(290, -150); ctx.line_to(330 * fl, -200); ctx.line_to(320 * fl, -150); ctx.line_to(340 * fl, -110); ctx.close_path(); fill_out(ctx, ORANGE, 5)
        ctx.restore()
    ctx.restore()


def crayon(ctx, x, y, col, rot=0.7):
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot)
    rrect(ctx, -14, -120, 28, 120, 6); fill_out(ctx, col, 5)
    ctx.new_path(); ctx.move_to(-14, 0); ctx.line_to(14, 0); ctx.line_to(0, 34); ctx.close_path(); fill_out(ctx, col, 5)
    ctx.restore()


def night_window(ctx, t):
    ctx.new_path(); ctx.rectangle(-700, -700, W + 1400, FLOOR + 700); ctx.set_source_rgb(*rgb("2B2D5C")); ctx.fill()
    rrect(ctx, 200, 520, 680, 640, 14); fill_out(ctx, rgb("0B0B2A"), 12)
    ctx.save(); rrect(ctx, 206, 526, 668, 628, 10); ctx.clip()
    r = random.Random(3)
    for k in range(40):
        star(ctx, r.uniform(210, 870), r.uniform(530, 1150), r.uniform(6, 14), k, WHITE, 0.4 + 0.6 * abs(math.sin(t * 2 + k)))
    moon(ctx, 720, 680, 80)
    # Sternschnuppe
    ph = (t * 0.5) % 1
    if ph < 0.4:
        q = ph / 0.4
        line(ctx, [(260 + 500 * q, 600 + 200 * q), (200 + 500 * q, 570 + 200 * q)], 6, YEL, 1 - q)
    ctx.restore()
    line(ctx, [(540, 520), (540, 1160)], 14, rgb("E8E8F0")); line(ctx, [(200, 840), (880, 840)], 14, rgb("E8E8F0"))
    rrect(ctx, 170, 1150, 740, 40, 8); fill_out(ctx, rgb("E8E8F0"), 7)
    ctx.new_path(); ctx.rectangle(-700, FLOOR, W + 1400, H + 700); ctx.set_source_rgb(*rgb("1E1F44")); ctx.fill()
    line(ctx, [(-700, FLOOR), (W + 700, FLOOR)], 6)


def thought_cloud(ctx, x, y, w, h, sc, src_x, src_y, a=1.0, inner=None):
    if sc <= 0.01:
        return
    for k, rr in enumerate((14, 22, 32)):
        q = (k + 1) / 4
        ctx.new_path(); ctx.arc(lerp(src_x, x, q), lerp(src_y, y + h / 2, q), rr * sc, 0, 2 * math.pi); fill_out(ctx, WHITE, 5)
    ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc)
    ctx.new_path()
    for k in range(10):
        an = k / 10 * 2 * math.pi
        ctx.arc(math.cos(an) * w / 2 * 0.85, math.sin(an) * h / 2 * 0.85, min(w, h) * 0.22, 0, 2 * math.pi)
    ctx.set_source_rgb(*OUT); ctx.set_line_width(14); ctx.stroke_preserve(); ctx.set_source_rgb(*WHITE); ctx.fill()
    ctx.new_path(); ctx.save(); ctx.scale(w / 2, h / 2); ctx.arc(0, 0, 1, 0, 2 * math.pi); ctx.restore(); ctx.set_source_rgb(*WHITE); ctx.fill()
    if inner:
        inner(ctx)
    ctx.restore()


def office(ctx, t):
    ctx.new_path(); ctx.rectangle(-700, -700, W + 1400, FLOOR + 700); ctx.set_source_rgb(*OFFICE); ctx.fill()
    for k in range(-6, 16):
        line(ctx, [(k * 160, -700), (k * 160, FLOOR)], 4, OFFICE2)
    # Neonröhren
    for x in (240, 840):
        rrect(ctx, x - 160, 480, 320, 30, 12); fill_out(ctx, rgb("F2F6FF"), 6)
        line(ctx, [(x - 120, 400), (x - 120, 480)], 4); line(ctx, [(x + 120, 400), (x + 120, 480)], 4)
    # Wanduhr
    ctx.new_path(); ctx.arc(880, 760, 90, 0, 2 * math.pi); fill_out(ctx, WHITE, 8)
    line(ctx, [(880, 760), (880 + 70 * math.sin(t * 6), 760 - 70 * math.cos(t * 6))], 5, RED)
    line(ctx, [(880, 760), (880 + 45 * math.sin(t * 0.5), 760 - 45 * math.cos(t * 0.5))], 9)
    # Pflanze (traurig)
    rrect(ctx, 60, FLOOR - 160, 110, 160, 10); fill_out(ctx, rgb("8A8F99"), 7)
    for k in range(3):
        line(ctx, [(115, FLOOR - 160), (60 + k * 50, FLOOR - 230 + k * 10), (40 + k * 60, FLOOR - 150)], 8, rgb("7C8F6A"))
    ctx.new_path(); ctx.rectangle(-700, FLOOR, W + 1400, H + 700); ctx.set_source_rgb(*rgb("6E7480")); ctx.fill()
    line(ctx, [(-700, FLOOR), (W + 700, FLOOR)], 6)


def office_desk(ctx, x):
    rrect(ctx, x - 330, FLOOR - 330, 660, 36, 10); fill_out(ctx, rgb("7D838F"), 8)
    for lx in (x - 290, x + 290):
        line(ctx, [(lx, FLOOR - 295), (lx, FLOOR)], 22, rgb("5E6575"))


def paper_stack(ctx, x, base, n, wob=0.0):
    for k in range(n):
        y = base - k * 16
        ctx.save(); ctx.translate(x + wob * math.sin(k * 0.7) * k * 0.6, y); ctx.rotate(0.03 * math.sin(k * 2.3))
        rrect(ctx, -80, -14, 160, 16, 2); fill_out(ctx, WHITE, 4)
        ctx.restore()


def stamp_tool(ctx, x, y, down=0.0):
    rrect(ctx, x - 40, y - 140 + 40 * down, 80, 90, 14); fill_out(ctx, rgb("4A4E5C"), 6)
    rrect(ctx, x - 60, y - 60 + 40 * down, 120, 50, 10); fill_out(ctx, rgb("2A2A35"), 6)


def sunset_hill(ctx, t, k=0.0):
    g = cairo.LinearGradient(0, -400, 0, FLOOR)
    g.add_color_stop_rgb(0, *lerp_c(rgb("FF8C42"), rgb("3B2C6B"), k))
    g.add_color_stop_rgb(0.6, *lerp_c(rgb("FFC26B"), rgb("C0507A"), k))
    g.add_color_stop_rgb(1, *lerp_c(rgb("FFE29A"), rgb("FF8C42"), k))
    ctx.new_path(); ctx.rectangle(-700, -700, W + 1400, FLOOR + 700); ctx.set_source(g); ctx.fill()
    sy = lerp(900, 1260, eio(k))
    gg = cairo.RadialGradient(540, sy, 0, 540, sy, 420)
    gg.add_color_stop_rgba(0, 1, 0.9, 0.5, 0.7); gg.add_color_stop_rgba(1, 1, 0.6, 0.3, 0)
    ctx.new_path(); ctx.arc(540, sy, 420, 0, 2 * math.pi); ctx.set_source(gg); ctx.fill()
    ctx.new_path(); ctx.arc(540, sy, 170, 0, 2 * math.pi); ctx.set_source_rgb(*rgb("FFD36B")); ctx.fill()
    for i in range(4):
        cx = (i * 380 + t * 20) % 1600 - 260
        ctx.new_path(); ctx.save(); ctx.translate(cx, 640 + i * 70); ctx.scale(150, 26); ctx.arc(0, 0, 1, 0, 2 * math.pi); ctx.restore()
        ctx.set_source_rgba(1, 0.75, 0.75, 0.55); ctx.fill()
    for k2 in range(5):
        x = (k2 * 260 + t * 60) % 1400 - 200; y = 760 + 40 * k2
        ctx.new_path(); ctx.move_to(x - 20, y); ctx.line_to(x, y + 10); ctx.line_to(x + 20, y)
        ctx.set_source_rgb(*OUT); ctx.set_line_width(5); ctx.stroke()
    ctx.new_path(); ctx.move_to(-700, FLOOR + 40); ctx.curve_to(100, FLOOR - 180, 900, FLOOR - 180, W + 700, FLOOR + 40)
    ctx.line_to(W + 700, H + 700); ctx.line_to(-700, H + 700); ctx.close_path()
    ctx.set_source_rgb(*lerp_c(rgb("4E8A3A"), rgb("2A3A40"), k)); ctx.fill_preserve(); ctx.set_source_rgb(*OUT); ctx.set_line_width(7); ctx.stroke()


def porch(ctx, t, door_k=0.0):
    sky_ = cairo.LinearGradient(0, -400, 0, FLOOR)
    sky_.add_color_stop_rgb(0, *rgb("9AD8FF")); sky_.add_color_stop_rgb(1, *rgb("FFF2C9"))
    ctx.new_path(); ctx.rectangle(-700, -700, W + 1400, FLOOR + 700); ctx.set_source(sky_); ctx.fill()
    # Hauswand innen (wir schauen von innen zur Tür)
    ctx.new_path(); ctx.rectangle(-700, -700, W + 1400, FLOOR + 700)
    ctx.rectangle(330, 560, 420, FLOOR - 560)
    ctx.set_fill_rule(cairo.FILL_RULE_EVEN_ODD); ctx.set_source_rgb(*rgb("FFD9A8")); ctx.fill(); ctx.set_fill_rule(cairo.FILL_RULE_WINDING)
    # Außen: Garten, Briefkasten, Vögel, Morgensonne
    ctx.save(); ctx.rectangle(330, 560, 420, FLOOR - 560); ctx.clip()
    ctx.new_path(); ctx.arc(680, 660, 60, 0, 2 * math.pi); ctx.set_source_rgb(*YEL); ctx.fill()
    ctx.new_path(); ctx.rectangle(330, FLOOR - 160, 420, 160); ctx.set_source_rgb(*rgb("7ED957")); ctx.fill()
    ctx.restore()
    rrect(ctx, 310, 540, 460, FLOOR - 540, 8); ctx.set_source_rgb(*WOOD2); ctx.set_line_width(26); ctx.stroke()
    # Tür schwingt auf (nach innen links)
    dw = 420 * (1 - eo(door_k) * 0.85)
    rrect(ctx, 330, 560, dw, FLOOR - 560, 6); fill_out(ctx, rgb("A0522D"), 8)
    if dw > 120:
        for (yy, hh) in ((620, 300), (980, 400)):
            rrect(ctx, 330 + dw * 0.18, yy, dw * 0.64, hh, 8); ctx.set_source_rgb(*rgb("8B4513")); ctx.set_line_width(6); ctx.stroke()
        ctx.new_path(); ctx.arc(330 + dw - 40, 1040, 18, 0, 2 * math.pi); fill_out(ctx, GOLD, 5)
    # Fußmatte + Garderobe
    rrect(ctx, 340, FLOOR + 30, 400, 60, 10); fill_out(ctx, rgb("C0392B"), 6)
    text_out(ctx, "HALLO", 540, FLOOR + 75, 40, WHITE, sw=1)
    line(ctx, [(80, 700), (220, 700)], 14, WOOD2)
    for x in (110, 190):
        line(ctx, [(x, 700), (x, 740)], 8, WOOD2)
    ctx.new_path(); ctx.rectangle(-700, FLOOR, W + 1400, H + 700); ctx.set_source_rgb(*rgb("B07A4F")); ctx.fill()
    line(ctx, [(-700, FLOOR), (W + 700, FLOOR)], 6)


def doorbell(ctx, x, y, t, a=1.0):
    for k in range(3):
        r = 60 + k * 50 + 30 * ((t * 3) % 1)
        ctx.new_path(); ctx.arc(x, y, r, -0.7, 0.7); ctx.set_source_rgba(*YEL, a * (1 - k * 0.3)); ctx.set_line_width(10); ctx.stroke()
        ctx.new_path(); ctx.arc(x, y, r, math.pi - 0.7, math.pi + 0.7); ctx.set_source_rgba(*YEL, a * (1 - k * 0.3)); ctx.set_line_width(10); ctx.stroke()


def flash_sparkles(ctx, t, t0, x, y, n=24, seed=4):
    d = t - t0
    if d < 0 or d > 2.5:
        return
    r = random.Random(seed)
    for k in range(n):
        an = r.uniform(0, 2 * math.pi); sp = r.uniform(150, 600)
        px = x + math.cos(an) * sp * d; py = y + math.sin(an) * sp * d - 120 * d
        star(ctx, px, py, r.uniform(14, 30) * (1 - d / 2.5), an + t * 3, (YEL, WHITE, rgb("BFE6FF"))[k % 3], 1 - d / 2.5)


def euro_spin(ctx, x, y, t, n=6, rad=220, a=1.0):
    for k in range(n):
        an = t * 2.5 + k * 2 * math.pi / n
        coin(ctx, x + math.cos(an) * rad, y + math.sin(an) * rad * 0.45, 44, t * 6 + k)


# ------------------------------------------------------------------ captions
CAPTIONS_RAW = [
    "Was wäre, wenn du dein *jüngeres* *Ich* für einen Tag *triffst?*",
    "Bob findet auf dem *Dachboden* eine alte *Taschenuhr* – und drückt den *Knopf.*",
    "*ZACK!* Vor ihm steht ein *kleiner* *Bob* mit Zahnlücke!",
    "*„Bist* *du* *ich?* Du bist ja *riesig!“*",
    "Sie bauen eine *Kissenburg* und rutschen die *Treppe* runter!",
    "Der Kleine malt *Drachen,* singt *laut* – und hat vor *nichts* Angst.",
    "Und der große Bob merkt: Er hat *aufgehört* zu *träumen.*",
    "*„Werde* *ich* *später* *Astronaut?“*",
    "Bob *schluckt.* Er sitzt nur im *Büro* und stapelt *Papier.*",
    "Da stürmt *Kevin* herein und schnappt sich die *Uhr!*",
    "*„Ich* *verkaufe* *eure* *Kindheit!“*",
    "Der kleine Bob springt Kevin *mutig* auf den *Rücken!*",
    "Jetzt fasst auch der große Bob *Mut* – und schnappt die *Uhr* *zurück!*",
    "Doch die Sonne geht *unter.* Der Tag ist fast *vorbei.*",
    "*„Versprich* *mir,* dass du wieder *träumst!“*",
    "Ein *Blitz…* und der kleine Bob ist *verschwunden.*",
    "Am nächsten Morgen klingelt es. Vor der Tür: ein *ALTER* *Bob!*",
]
CAPTIONS = [(ST[i], ST[i + 1], txt) for i, txt in enumerate(CAPTIONS_RAW)]
IMPACTS = []
LAB = []


# ------------------------------------------------------------------ scenes
def S0(t, u, d):
    w, top, ui = [], [], []
    w.append(lambda c: attic(c, t, 0.6))
    w.append(lambda c: portal(c, 540, 1050, 330 + 20 * math.sin(t * 3), t, 0.85))
    ap = eback(prog(u, 0.15, 0.6))
    p = bob(x=lerp(380, 300, ap), s=0.72, look=(1, 0.5), mouth="o", ma=1.4, es=1.7, brow=1.0, arm_l=-0.6, arm_r=1.6 + 0.2 * math.sin(u * 8))
    k = kid(x=lerp(700, 780, ap), s=0.44 * max(0.01, ap), look=(-1, -0.6), mouth="grin", ma=1.2, es=1.3, happy=u > 2.2,
            arm_l=-2.4 + 0.4 * math.sin(u * 10), arm_r=2.4 - 0.4 * math.sin(u * 10), t=t, y=FLOOR - 60 * abs(math.sin(u * 6)))
    w.append(BIG(p))
    if ap > 0.02:
        w.append(KID(k))
    ui.append(lambda c: pocket_watch(c, 540, 790, 0.6 + 0.05 * math.sin(t * 4), t, 1.0, 0.1 * math.sin(t * 2), 3.0, chain=False))
    LAB.append(lambda c: wobble_text(c, "DU + DU?!", 540, 1730, 140 * eback(prog(u, 0.6, 0.9)), YEL, t, sw=16) if u > 0.6 else None)
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[0] + 0.15, 0.25, (1, 0.95, 0.7))],
                cam=dict(z=1.35 - 0.3 * eo(prog(u, 0, d)), fx=540, fy=1050, rot=0.02 * math.sin(u * 3)))


def S1(t, u, d):
    w, top, ui = [], [], []
    fnd, blow, prs = F(1, 0.42), F(1, 0.6), F(1, 0.9)
    w.append(lambda c: attic(c, t, eo(prog(u, prs, prs + 0.3))))
    w.append(lambda c: chest(c, 720, eo(prog(u, fnd - 0.6, fnd))))
    if u < fnd:
        p = bob(x=lerp(-120, 460, eo(prog(u, 0, fnd - 0.5))), s=0.7, look=(1, 0.2), mouth="o", ma=0.8, es=1.2, brow=0.4)
        if u < fnd - 0.5:
            walk(p, u, 10, 0.3)
        else:
            p.update(arm_r=1.0, look=(1, 0.7), head_dy=10)
        w.append(BIG(p))
        LAB.append(lambda c: text_out(c, "DER DACHBODEN", 540, 1730, 96 * pop_in(u, 0.05), WHITE, sw=14))
        cam = dict(z=1.0, fx=540, fy=1080)
    else:
        p = bob(x=460, s=0.7, look=(1, -0.6), mouth="o" if u < prs else "grin", ma=1.3, es=1.6, brow=0.8,
                arm_l=-0.3, arm_r=2.2)
        w.append(BIG(p))
        hx, hy = head_pos(p)
        wx, wy = hx + 240, hy - 80
        gl = eo(prog(u, prs, prs + 0.3))
        ui.append(lambda c: pocket_watch(c, wx, wy, 0.75, t, gl, 0.15 * math.sin(u * 4), 1 + 8 * gl))
        if blow < u < blow + 1.2:
            ui.append(lambda c: dust(c, t, ST[1] + blow, wx, wy, 10, 5))
        if u > prs:
            ui.append(lambda c: text_out(c, "KLICK!", wx + 40, wy - 170, 70 * pop_in(u, prs), YEL, sw=10))
        LAB.append(lambda c: wobble_text(c, "EINE ZAUBER-UHR?", 540, 1730, 100 * eback(prog(u, fnd, fnd + 0.25)), GOLD, t, sw=14))
        cam = dict(z=1.0 + 0.3 * eio(prog(u, fnd, fnd + 1.0)), fx=lerp(540, 640, eio(prog(u, fnd, fnd + 1.0))), fy=lerp(1080, 960, eio(prog(u, fnd, fnd + 1.0))))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[1] + prs, 0.3, (1, 0.95, 0.7))], cam=cam)


def S2(t, u, d):
    w, top, ui = [], [], []
    ap = F(2, 0.2)
    w.append(lambda c: attic(c, t, clamp(1 - u)))
    pk = 1 - eo(prog(u, ap, ap + 1.2))
    w.append(lambda c: portal(c, 700, 1180, 260 * pk, t, pk))
    p = bob(x=300, s=0.72, look=(1, 0.4), mouth="o", ma=1.7, es=1.9, brow=1.0, arm_l=-2.3 + 0.1 * math.sin(u * 20), arm_r=2.3 - 0.1 * math.sin(u * 20),
            rot=-0.12 * eback(prog(u, ap, ap + 0.3)) * (1 - prog(u, ap + 1.0, ap + 1.6)))
    w.append(BIG(p))
    if u > ap:
        kk = eback(prog(u, ap, ap + 0.35))
        k = kid(x=720, s=0.44 * max(0.02, kk), look=(-1, -0.4), mouth="grin", ma=1.3, es=1.2, arm_l=-2.6, arm_r=0.3 + 0.5 * abs(math.sin(u * 9)), t=t)
        w.append(KID(k))
        ui.append(lambda c: flash_sparkles(c, t, ST[2] + ap, 720, 1250))
        hx, hy = head_pos(k)
        ui.append(lambda c: say(c, hx + 40, hy - 230, ["Hallo!"], pop_in(u, ap + 0.8), (-0.3, 1), size=56))
        LAB.append(lambda c: wobble_text(c, "MINI-BOB?!", 540, 1730, 140 * eback(prog(u, ap, ap + 0.25)), YEL, t, sw=16))
    else:
        LAB.append(lambda c: wobble_text(c, "ZACK!", 540, 1730, 170 * eback(prog(u, 0.0, 0.2)), WHITE, t, sw=18))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[2] + 0.02, 0.4)],
                cam=dict(z=1.2 - 0.2 * eo(prog(u, 0, 0.8)) + 0.1 * eio(prog(u, ap + 1.0, d)), fx=lerp(540, 620, eio(prog(u, ap + 1.0, d))), fy=1100,
                         rot=0.03 * math.sin(u * 30) * clamp(1 - u * 2)))


def S3(t, u, d):
    w, top, ui = [], [], []
    q = F(3, 0.48)
    w.append(lambda c: attic(c, t))
    jump = abs(math.sin(u * 7))
    p = bob(x=640, s=0.95, look=(-0.5, 0.8), mouth="o" if u < q else "grin", ma=1.2, es=1.4, brow=0.6, arm_l=-0.6, arm_r=0.4, head_dy=10)
    k = kid(x=300, y=FLOOR - 120 * jump, s=0.5, look=(1, -1), mouth="grin", ma=1.4 + 0.3 * jump, es=1.5, brow=0.8,
            arm_l=-2.6 + 0.3 * jump, arm_r=2.6 - 0.3 * jump, leg_l=-0.4 * jump, leg_r=0.4 * jump, t=t)
    w.append(BIG(p)); w.append(KID(k))
    hx, hy = head_pos(k)
    ui.append(lambda c: say(c, 360, 760, ["Bist du ich?", "Du bist RIESIG!"], pop_in(u, 0.15), (-0.2, 1), size=54))
    if u > q:
        ui.append(lambda c: [text_out(c, "HIHI", 160 + 220 * j, 1000 - 30 * abs(math.sin(u * 10 + j)), 54, YEL, sw=8) for j in range(2)])
    # Größenvergleich
    LAB.append(lambda c: wobble_text(c, "QUIETSCH!" if u > q else "RIESIG?!", 540, 1730, 130 * eback(prog(u, q if u > q else 0.05, (q if u > q else 0.05) + 0.25)), YEL, t, sw=16))
    return dict(world=w, top=top, ui=ui, cam=dict(z=0.95 + 0.1 * eio(prog(u, 0, d)), fx=lerp(520, 460, prog(u, 0, d)), fy=lerp(1050, 1150, prog(u, 0, d))))


def S4(t, u, d):
    w, top, ui = [], [], []
    sw_ = F(4, 0.5)
    if u < sw_:
        w.append(lambda c: living(c, t))
        fk = prog(u, 0.1, sw_ - 0.3)
        w.append(lambda c: pillow_fort(c, t, fk))
        th = (u * 2.5) % 1
        p = bob(x=880, s=0.65, look=(-1, 0), mouth="grin", ma=1.1, happy=True, arm_l=-2.0 + 1.0 * th, arm_r=0.3)
        k = kid(x=170, y=FLOOR - 70 * abs(math.sin(u * 8)), look=(1, -0.3), mouth="grin", ma=1.3, happy=True, arm_l=-2.5, arm_r=2.5 - 0.6 * math.sin(u * 8), t=t)
        w.append(BIG(p)); w.append(KID(k))
        if th < 0.6:
            ui.append(lambda c: pillow(c, lerp(760, 560, th / 0.6), 1050 - 220 * math.sin(math.pi * th / 0.6), PILLOWS[int(u * 2.5) % 6][2], 0.7, th * 6))
        LAB.append(lambda c: wobble_text(c, "KISSENBURG!", 540, 1730, 130 * eback(prog(u, 0.05, 0.3)), YEL, t, sw=16))
        cam = dict(z=1.0, fx=540, fy=1080)
    else:
        uu = u - sw_; dd = d - sw_
        w.append(lambda c: stairs(c, t))
        q = prog(uu, 0, dd * 0.9)
        x1 = lerp(-40, 1150, q)
        k = kid(x=x1 + 220, y=stair_y(x1 + 220) + 30, s=0.42, rot=1.25, look=(1, 0), mouth="grin", ma=1.5, happy=True, arm_l=-2.8, arm_r=2.8, leg_l=0.0, leg_r=0.0, t=t, lift=False, spin=2.0)
        p = bob(x=x1 - 80, y=stair_y(x1 - 80) + 30, s=0.6, rot=1.25, look=(1, 0), mouth="grin", ma=1.5, happy=True, arm_l=-2.8, arm_r=2.8, lift=False)
        ui.append(KID(k)); ui.append(BIG(p))
        ui.append(lambda c: speed_lines(c, x1 - 260, stair_y(x1 - 260) - 60, -1, 1.0, 3, t))
        LAB.append(lambda c: wobble_text(c, "WIIIIE!", 540, 1730, 150 * eback(prog(uu, 0.0, 0.25)), YEL, t, sw=16))
        cam = dict(z=1.05, fx=lerp(380, 700, q), fy=lerp(900, 1250, q), rot=-0.04)
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[4] + sw_, 0.12)], cam=cam)


def S5(t, u, d):
    w, top, ui = [], [], []
    sing, brave = F(5, 0.38), F(5, 0.68)
    w.append(lambda c: living(c, t))
    if u < brave:
        w.append(lambda c: drawing_board(c, t, prog(u, 0.05, sing + 0.4)))
        k = kid(x=lerp(260, 830, prog(u, 0.05, sing + 0.4)), y=FLOOR + 40, look=(-0.4, -0.6), mouth="grin", ma=1.0, es=1.1, arm_l=-0.4,
                arm_r=2.5 + 0.3 * math.sin(u * 20), t=t)
        if u > sing:
            k.update(mouth="o", ma=1.4 + 0.4 * abs(math.sin(u * 12)), happy=True, arm_l=-2.4, arm_r=2.4, head_rot=0.2 * math.sin(u * 6), x=830)
            hx, hy = head_pos(k)
            ui.append(lambda c: [note(c, hx + 80 + 70 * j + 20 * math.sin(t * 4 + j), hy - 120 - ((u * 120 + j * 60) % 260), 0.9, 1 - ((u * 0.5 + j * 0.25) % 1)) for j in range(3)])
            LAB.append(lambda c: wobble_text(c, "LA LA LAAA!", 540, 1730, 130 * eback(prog(u, sing, sing + 0.25)), PINK, t, sw=16))
        else:
            ui.append(lambda c: crayon(c, k["x"] + 110, FLOOR - 250, GREEN, 0.5 + 0.2 * math.sin(u * 20)))
            LAB.append(lambda c: text_out(c, "EIN DRACHE!", 540, 1730, 120 * pop_in(u, 0.05), rgb("3DBE5A"), sw=14))
        w.append(KID(k))
        cam = dict(z=1.0, fx=540, fy=1050)
    else:
        uu = u - brave
        w.append(lambda c: drawing_board(c, t, 1.0))
        k = kid(x=540, s=0.55, look=(0, 0), mouth="grin", ma=1.3, brow=-0.6, arm_l=-1.9, arm_r=1.9, sx=1.0 + 0.05 * math.sin(uu * 10), t=t)
        k.update(arm_l=-2.0 + 0.2 * math.sin(uu * 12), arm_r=2.0 - 0.2 * math.sin(uu * 12))
        w.append(KID(k))
        hx, hy = head_pos(k)
        ui.append(lambda c: [star(c, hx + math.cos(t * 3 + j * 2.1) * 220, hy + 40 + math.sin(t * 3 + j * 2.1) * 90, 26, t * 4 + j, YEL) for j in range(3)])
        ui.append(lambda c: (line(c, [(860, 560), (860, 560 + 300 * eo(prog(uu, 0, 0.4)))], 3, WHITE),
                             [c.new_path() or c.arc(860, 560 + 300 * eo(prog(uu, 0, 0.4)) + 30, 30, 0, 2 * math.pi) or fill_out(c, OUT, 3) for _ in range(1)],
                             [line(c, [(860 + sg * 20, 880 + 300 * eo(prog(uu, 0, 0.4)) - 300), (860 + sg * 60, 900 + 300 * eo(prog(uu, 0, 0.4)) - 300 + j * 18)], 5) for sg in (-1, 1) for j in range(3)]))
        LAB.append(lambda c: wobble_text(c, "KEINE ANGST!", 540, 1730, 130 * eback(prog(uu, 0, 0.25)), YEL, t, sw=16))
        cam = dict(z=1.25 - 0.1 * eo(prog(uu, 0, 0.6)), fx=540, fy=1150)
    return dict(world=w, top=top, ui=ui, cam=cam)


def S6(t, u, d):
    w, top, ui = [], [], []
    mk = F(6, 0.38)
    w.append(lambda c: attic(c, t))
    p = bob(x=380, y=FLOOR - 160, s=0.72, sit=1.0, look=(0.3, 0.6), mouth="line", ma=0.9, brow=-0.8, tears=clamp((u - mk) / 1.0), tt=t,
            arm_l=-0.2, arm_r=0.2, head_dy=12 * eo(prog(u, 0, mk)))
    w.append(lambda c: (rrect(c, 230, FLOOR - 170, 300, 170, 10), fill_out(c, rgb("C8955A"), 8)))
    w.append(BIG(p))
    k = kid(x=850, look=(-1, -0.2), mouth="grin", ma=1.0, happy=True, arm_l=-2.4 + 0.3 * math.sin(u * 8), arm_r=0.3, t=t, y=FLOOR - 30 * abs(math.sin(u * 6)))
    w.append(KID(k))
    hx, hy = head_pos(p)

    def dream(c):
        rocket(c, 0, 10, 0.3, t, 0.28)
        c.save(); c.new_path(); c.save(); c.scale(170, 130); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); c.clip()
        c.set_source_rgba(1, 1, 1, 0.75 * eo(prog(u, mk, mk + 1.2))); c.paint(); c.restore()
        line(c, [(-120, -100), (120, 100)], 14, RED, prog(u, mk + 0.5, mk + 0.9))
        line(c, [(120, -100), (-120, 100)], 14, RED, prog(u, mk + 0.5, mk + 0.9))
    ui.append(lambda c: thought_cloud(c, hx + 120, hy - 270, 300, 230, pop_in(u, 0.2, 0.4), hx + 40, hy - 120, inner=dream))
    LAB.append(lambda c: wobble_text(c, "KEINE TRÄUME MEHR…", 540, 1730, 92 * eback(prog(u, mk, mk + 0.3)), TEAR, t, sw=14) if u > mk else None)
    return dict(world=w, top=top, ui=ui, post=[lambda c: vignette(c, (0.05, 0.05, 0.12), 0.55 * eo(prog(u, 0, mk + 1)))],
                cam=dict(z=1.0 + 0.2 * eio(prog(u, 0, d)), fx=lerp(540, 420, eio(prog(u, 0, d))), fy=lerp(1050, 960, eio(prog(u, 0, d)))))


def S7(t, u, d):
    w, top, ui = [], [], []
    qq = F(7, 0.5)
    w.append(lambda c: night_window(c, t))
    k = kid(x=640, s=0.5, look=(0.2, -1), mouth="grin" if u < qq else "o", ma=1.2, es=1.5, stars=1.0, t=t, arm_l=-0.4, arm_r=2.6 if u > qq else 0.4)
    p = bob(x=230, s=0.7, look=(1, 0.2), mouth="line", ma=0.8, brow=-0.3, arm_l=-0.2, arm_r=0.3)
    w.append(BIG(p)); w.append(KID(k))
    hx, hy = head_pos(k)

    def dreams(c):
        c.save(); c.new_path(); c.save(); c.scale(160, 120); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); c.clip()
        c.set_source_rgb(*rgb("0B0B2A")); c.paint()
        for j in range(12):
            star(c, -150 + j * 27, -100 + (j * 53) % 200, 6, j, WHITE, 0.8)
        moon(c, 90, -50, 40)
        rocket(c, -40 + 20 * math.sin(t * 2), 30 - 20 * ((t * 0.6) % 1), 0.5, t, 0.22)
        c.restore()
    ui.append(lambda c: thought_cloud(c, 760, 700, 360, 270, pop_in(u, qq - 0.2, 0.4), hx + 60, hy - 120, inner=dreams))
    if u > qq:
        ui.append(lambda c: say(c, 400, 760, ["Werde ich", "Astronaut?"], pop_in(u, qq), (0.6, 1), size=56))
    LAB.append(lambda c: wobble_text(c, "ASTRONAUT?", 540, 1730, 130 * eback(prog(u, qq, qq + 0.25)), rgb("BFE6FF"), t, sw=16) if u > qq else
               text_out(c, "AM ABEND…", 540, 1730, 110 * pop_in(u, 0.05), WHITE, sw=14))
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.0 + 0.1 * eio(prog(u, 0, d)), fx=lerp(540, 600, prog(u, 0, d)), fy=lerp(1050, 980, prog(u, 0, d))))


def S8(t, u, d):
    w, top, ui = [], [], []
    gl = F(8, 0.2)
    if u < gl + 0.15:
        w.append(lambda c: night_window(c, t))
        p = bob(x=540, s=0.95, look=(0, 0.3), mouth="line", ma=0.7, es=1.3, brow=-0.5, arm_l=-0.1, arm_r=0.1, sy=1 - 0.04 * math.sin(math.pi * prog(u, 0.2, gl)))
        w.append(BIG(p))
        hx, hy = head_pos(p)
        ui.append(lambda c: sweat(c, hx + 140, hy - 40, t))
        ui.append(lambda c: text_out(c, "*schluck*", hx, hy + 260, 60 * pop_in(u, 0.15), WHITE, sw=8))
        LAB.append(lambda c: text_out(c, "SCHLUCK…", 540, 1730, 110 * pop_in(u, 0.05), WHITE, sw=14))
        cam = dict(z=1.3, fx=540, fy=1000)
    else:
        uu = u - gl
        w.append(lambda c: office(c, t))
        w.append(lambda c: office_desk(c, 540))
        n = 4 + int(uu * 6)
        w.append(lambda c: paper_stack(c, 300, FLOOR - 345, min(n, 32), 1.0))
        w.append(lambda c: paper_stack(c, 820, FLOOR - 345, min(n + 3, 34), 0.6))
        stamp = abs(math.sin(uu * 7))
        p = bob(x=560, y=FLOOR - 40, s=0.7, sit=0.0, look=(0, 0.6), mouth="line", ma=0.8, brow=-0.8, arm_l=-1.6 + 0.4 * stamp, arm_r=1.6 - 0.4 * stamp,
                head_dy=12, body=rgb("8E8E9A"), sx=1.0)
        w.append(BIG(p))
        ui.append(lambda c: stamp_tool(c, 820, FLOOR - 560 - 16 * min(n + 3, 34) + 220, stamp))
        ui.append(lambda c: [paper_stack(c, -40 + 1160 * ((uu * 0.25 + j * 0.33) % 1), 560 + ((uu * 160 + j * 300) % 400), 1) for j in range(3)])
        LAB.append(lambda c: wobble_text(c, "PAPIER… PAPIER…", 540, 1730, 100 * eback(prog(uu, 0, 0.25)), GREY, t, sw=14))
        cam = dict(z=1.05 - 0.05 * eo(prog(uu, 0, d - gl)), fx=540, fy=lerp(1100, 1050, prog(uu, 0, d - gl)))
    return dict(world=w, top=top, ui=ui, post=[lambda c: vignette(c, (0.1, 0.1, 0.12), 0.45)], cam=cam)


def S9(t, u, d):
    w, top, ui = [], [], []
    burst, grab = F(9, 0.12), F(9, 0.62)
    w.append(lambda c: living(c, t))
    # Tür rechts fliegt auf
    dk = eback(prog(u, burst, burst + 0.25))
    w.append(lambda c: (rrect(c, 900, 760, 260, FLOOR - 760, 6), fill_out(c, rgb("2A2033"), 8)))
    w.append(lambda c: (c.save(), c.translate(900, 760), c.scale(lerp(1, 0.25, dk), 1), rrect(c, 0, 0, 260, FLOOR - 760, 6), fill_out(c, rgb("A0522D"), 8), c.restore()))
    w.append(lambda c: (rrect(c, 460, FLOOR - 260, 260, 30, 6), fill_out(c, WOOD3, 6), line(c, [(500, FLOOR - 230), (500, FLOOR)], 14, WOOD2), line(c, [(680, FLOOR - 230), (680, FLOOR)], 14, WOOD2)))
    kx = lerp(1150, 620, eo(prog(u, burst, grab)))
    kp = kev(x=kx, s=0.72, look=(-1, 0.2), mouth="grin", ma=1.2, brow=-0.9, arm_l=-1.4 if u > grab - 0.2 else -0.3, arm_r=0.3)
    if u < grab:
        walk(kp, u, 16, 0.4)
    p = bob(x=180, s=0.66, look=(1, 0), mouth="o", ma=1.5, es=1.8, brow=1.0, arm_l=-2.3, arm_r=0.6)
    k = kid(x=330, look=(1, -0.2), mouth="o", ma=1.4, es=1.6, brow=1.0, arm_l=-2.5, arm_r=2.5, t=t)
    w.append(BIG(p)); w.append(KID(k))
    ui.append(lambda c: draw_bob(c, kp))
    if u < grab:
        ui.append(lambda c: pocket_watch(c, 590, FLOOR - 340, 0.55, t, 0.4, chain=False))
        ui.append(lambda c: speed_lines(c, kx + 200, FLOOR - 250, 1, 1.0, 3, t))
    else:
        hx, hy = head_pos(kp)
        ui.append(lambda c: pocket_watch(c, hx - 230, hy + 170 - 120 * eback(prog(u, grab, grab + 0.3)), 0.55, t, 0.6, chain=False))
    LAB.append(lambda c: wobble_text(c, "KEVIN?!", 540, 1730, 150 * eback(prog(u, burst, burst + 0.25)), rgb("5DBB63"), t, sw=16) if u > burst else None)
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[9] + burst, 0.15)],
                cam=dict(z=1.0 + 0.1 * eio(prog(u, grab, d)), fx=lerp(540, 600, eio(prog(u, grab, d))), fy=1080, rot=0.02 * math.sin(u * 30) * clamp(1 - abs(u - burst) * 3)))


def S10(t, u, d):
    w, top, ui = [], [], []
    w.append(lambda c: living(c, t, 0.35))
    laugh = abs(math.sin(u * 12))
    kp = kev(x=540, s=0.95, look=(0, 0.1), mouth="grin", ma=1.0 + 0.6 * laugh, brow=-1.0, arm_l=-0.5, arm_r=2.6, head_dy=-8 * laugh)
    w.append(lambda c: draw_bob(c, kp))
    hx, hy = head_pos(kp)
    ui.append(lambda c: euro_spin(c, 540, hy + 280, t, 6, 360))
    ui.append(lambda c: pocket_watch(c, hx + 300, hy - 180 + 15 * math.sin(u * 5), 0.85, t, 0.8, 0.2 * math.sin(u * 4), 4.0, chain=False))
    ui.append(lambda c: (teddy(c, 160 + 40 * math.sin(u * 3), lerp(FLOOR - 50, hy - 200, eo(prog(u, 0.8, d))), 0.7 * (1 - prog(u, d - 0.4, d)), u * 3),
                         ))
    ui.append(lambda c: say(c, 520, 700, ["Ich verkaufe", "eure KINDHEIT!"], pop_in(u, 0.5), (0, 1), size=56, col=rgb("E8FFE8")))
    LAB.append(lambda c: wobble_text(c, "HEHEHE!", 540, 1730, 150 * eback(prog(u, 0.05, 0.3)), rgb("5DBB63"), t, sw=16))
    return dict(world=w, top=top, ui=ui, post=[lambda c: vignette(c, (0.15, 0, 0.1), 0.45)],
                cam=dict(z=1.15 - 0.1 * eo(prog(u, 0, d)), fx=540, fy=1000, rot=0.015 * math.sin(u * 6)))


def S11(t, u, d):
    w, top, ui = [], [], []
    jp = F(11, 0.5)
    w.append(lambda c: living(c, t, 0.35))
    ride = u > jp + 0.45
    spin = math.sin(u * 7) * (0.25 if ride else 0)
    kp = kev(x=620 + 120 * math.sin(u * 3) * ride, s=0.75, look=(-1 if not ride else math.sin(u * 9), -0.2), mouth="grin" if not ride else "o",
             ma=1.0 if not ride else 1.6, brow=-0.9 if not ride else 1.0, es=1.0 if not ride else 1.8, arm_l=-2.5 if ride else -0.4, arm_r=2.5 if ride else 2.4, rot=spin)
    w.append(lambda c: draw_bob(c, kp))
    khx, khy = head_pos(kp)
    if not ride:
        ui.append(lambda c: pocket_watch(c, khx + 270, khy - 160, 0.6, t, 0.6, chain=False))
    if u < jp:
        k = kid(x=200, s=0.46, look=(1, -0.3), mouth="line", ma=1.0, brow=-1.0, es=1.1, arm_l=-0.6, arm_r=0.6, sy=1 - 0.15 * prog(u, jp - 0.5, jp), t=t)
        LAB.append(lambda c: wobble_text(c, "MUTIG!", 540, 1730, 140 * eback(prog(u, 0.05, 0.3)), YEL, t, sw=16))
    else:
        q = prog(u, jp, jp + 0.45)
        if not ride:
            k = kid(x=lerp(200, khx - 60, q), y=lerp(FLOOR, khy + 40, q) - 380 * math.sin(math.pi * q), s=0.46, look=(1, -0.3), mouth="grin", ma=1.3, brow=-1.0, arm_l=-2.7, arm_r=2.7, leg_l=-0.6, leg_r=0.6, t=t)
        else:
            k = kid(x=khx - 60 * math.cos(spin), y=khy + 60, s=0.46, look=(1, 0.3), mouth="grin", ma=1.4, happy=True, arm_l=-2.6, arm_r=1.4, rot=spin, t=t, lift=False)
        ui.append(lambda c: text_out(c, "HEY!", khx + 200, khy - 200, 80 * pop_in(u, jp + 0.45), WHITE, sw=10) if ride else None)
        LAB.append(lambda c: wobble_text(c, "HÜÜÜ!" if ride else "SPRUNG!", 540, 1730, 150 * eback(prog(u, jp, jp + 0.25)), YEL, t, sw=16))
    ui.append(KID(k))
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.0 + 0.1 * eio(prog(u, jp, d)), fx=lerp(480, 600, eio(prog(u, 0, d))), fy=1080, rot=0.02 * spin))


def S12(t, u, d):
    w, top, ui = [], [], []
    run, grab = F(12, 0.38), F(12, 0.72)
    w.append(lambda c: living(c, t, 0.35))
    fall = eo(prog(u, grab, grab + 0.5))
    kp = kev(x=760, s=0.72, look=(math.sin(u * 9), -0.4), mouth="o", ma=1.6, es=1.8, brow=1.0, arm_l=-2.5, arm_r=2.5, rot=lerp(0.25 * math.sin(u * 7), 1.4, fall))
    w.append(lambda c: draw_bob(c, kp))
    k = kid(x=700 + 40 * math.sin(u * 7) * (1 - fall), y=FLOOR - 480 * (1 - fall) - 30 * fall, s=0.46, look=(-1, 0), mouth="grin", ma=1.3, happy=True, arm_l=-2.6, arm_r=2.6, t=t)
    ui.append(KID(k))
    wx0, wy0 = 1000, 760
    if u < run:
        p = bob(x=150, s=0.72, look=(1, -0.2), mouth="line", ma=1.0, brow=-1.0, arm_l=-0.4, arm_r=0.4, sy=1 - 0.08 * math.sin(u * 4))
        LAB.append(lambda c: wobble_text(c, "MUT!", 540, 1730, 160 * eback(prog(u, 0.05, 0.3)), RED, t, sw=16))
    elif u < grab:
        q = prog(u, run, grab)
        p = bob(x=lerp(150, 880, q), y=FLOOR - 520 * math.sin(math.pi * clamp((q - 0.5) * 2)) * (q > 0.5), s=0.72, look=(1, -0.5), mouth="grin", ma=1.2, brow=-1.0, arm_l=-0.6, arm_r=2.6 if q > 0.5 else 0.4)
        if q <= 0.5:
            walk(p, u, 20, 0.6)
        ui.append(lambda c: speed_lines(c, p["x"] - 220, FLOOR - 250, -1, 1.0, 3, t))
        LAB.append(lambda c: wobble_text(c, "LOOOS!", 540, 1730, 150 * eback(prog(u, run, run + 0.25)), YEL, t, sw=16))
    else:
        q = prog(u, grab, d)
        p = bob(x=880 - 200 * eo(q), y=FLOOR, s=0.72, look=(-0.6, -0.4), mouth="grin", ma=1.5, happy=True, arm_l=-0.4, arm_r=2.8, stars=0.0)
        LAB.append(lambda c: wobble_text(c, "UHR ZURÜCK!", 540, 1730, 130 * eback(prog(u, grab, grab + 0.25)), GOLD, t, sw=16))
    ui.append(BIG(p))
    if u < grab:
        wxy = (wx0 + 60 * math.sin(u * 5), wy0 + 120 * math.sin(u * 3)) if u < run else (lerp(wx0, 980, prog(u, run, grab)), lerp(wy0, 700, prog(u, run, grab)))
        ui.append(lambda c: pocket_watch(c, wxy[0], wxy[1], 0.6, t, 0.7, u * 6, chain=False))
        if u > run:
            ui.append(lambda c: text_out(c, "!", wxy[0], wxy[1] - 150, 90, YEL, sw=10))
    else:
        hx, hy = head_pos(p)
        ui.append(lambda c: pocket_watch(c, hx + 210, hy - 230, 0.6, t, 1.0, chain=False))
        ui.append(lambda c: [sparkle(c, hx + 210 + 120 * math.cos(t * 6 + j * 2), hy - 230 + 120 * math.sin(t * 6 + j * 2), 24) for j in range(3)])
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[12] + grab, 0.2, (1, 0.95, 0.6))],
                cam=dict(z=1.0 + 0.1 * eio(prog(u, grab, d)), fx=lerp(480, 700, eio(prog(u, run, grab))), fy=lerp(1100, 1000, eio(prog(u, run, grab)))))


def S13(t, u, d):
    w, top, ui = [], [], []
    k_ = eo(prog(u, 0, d))
    w.append(lambda c: sunset_hill(c, t, k_))
    p = bob(x=470, y=FLOOR - 140, s=0.62, sit=1.0, look=(0.2, -0.2), mouth="smile" if u < F(13, 0.4) else "line", ma=0.8, brow=-0.3 if u > F(13, 0.4) else 0.0, arm_l=-0.2, arm_r=1.2)
    k = kid(x=640, y=FLOOR - 120, s=0.4, sit=1.0, look=(-0.3, -0.2), mouth="smile", ma=0.8, arm_l=-1.2, arm_r=0.2, head_rot=-0.15, t=t, spin=0.2)
    w.append(BIG(p)); w.append(KID(k))
    hx, hy = head_pos(p)
    ui.append(lambda c: pocket_watch(c, 900, 760, 0.45, t, 0.3, 0.15 * math.sin(u * 2), 6.0, chain=False))
    LAB.append(lambda c: text_out(c, "DER TAG ENDET…", 540, 1730, 100 * pop_in(u, 0.05), rgb("FFD36B"), sw=14))
    return dict(world=w, top=top, ui=ui, post=[lambda c: vignette(c, (0.2, 0.05, 0.15), 0.35 * k_)],
                cam=dict(z=1.15 - 0.15 * eo(prog(u, 0, d)), fx=540, fy=lerp(1150, 1050, prog(u, 0, d))))


def S14(t, u, d):
    w, top, ui = [], [], []
    qq = F(14, 0.45)
    w.append(lambda c: sunset_hill(c, t, 1.0))
    hugk = eo(prog(u, 0.1, 0.9))
    p = bob(x=lerp(400, 470, hugk), s=0.68, look=(1, 0.5), mouth="smile", ma=0.9, brow=-0.4, tears=clamp((u - qq) / 0.8), tt=t,
            arm_r=lerp(0.3, 2.0, hugk), arm_l=-0.3, head_dy=20 * hugk, sy=0.94)
    k = kid(x=lerp(760, 610, hugk), s=0.44, look=(-1, -0.6), mouth="grin" if u < qq else "o", ma=1.0, happy=u < qq, arm_l=lerp(-0.4, -2.0, hugk), arm_r=0.3, t=t, spin=0.4)
    w.append(BIG(p)); w.append(KID(k))
    if hugk > 0.7:
        ui.append(lambda c: hearts_burst(c, t, ST[14] + 0.9, 560, 1000, 8))
    ui.append(lambda c: say(c, 660, 800, ["Versprich mir:", "Träum wieder!"], pop_in(u, qq), (-0.2, 1), size=56))
    LAB.append(lambda c: wobble_text(c, "VERSPROCHEN!", 540, 1730, 120 * eback(prog(u, qq + 1.2, qq + 1.45)), PINK, t, sw=16) if u > qq + 1.2 else
               text_out(c, "GANZ FEST…", 540, 1730, 110 * pop_in(u, 0.05), PINK, sw=14))
    return dict(world=w, top=top, ui=ui, post=[lambda c: vignette(c, (0.2, 0.05, 0.15), 0.35)],
                cam=dict(z=1.1 + 0.1 * eio(prog(u, 0, d)), fx=540, fy=lerp(1100, 1060, prog(u, 0, d))))


def S15(t, u, d):
    w, top, ui = [], [], []
    fl, gone = F(15, 0.1), F(15, 0.5)
    w.append(lambda c: sunset_hill(c, t, 1.0))
    p = bob(x=470, s=0.68, look=(1, 0.6) if u > gone else (1, 0.5), mouth="o" if u < gone + 0.5 else "line", ma=1.2, es=1.5 if u < gone + 0.5 else 1.0,
            brow=0.8 if u < gone else -0.7, tears=0.0 if u < gone + 0.6 else 1.0, tt=t, arm_r=lerp(2.0, 0.9, eo(prog(u, fl, fl + 0.5))), arm_l=-0.3, sy=0.96)
    w.append(BIG(p))
    fade_ = 1 - eo(prog(u, fl, gone))
    if fade_ > 0.02:
        k = kid(x=610, y=FLOOR - 80 * (1 - fade_), s=0.44 * fade_ + 0.0001, look=(-1, -0.6), mouth="smile", ma=1.0, happy=True, arm_l=-2.4, arm_r=0.3, t=t)
        w.append(KID(k))
    # Mütze bleibt zurück und fällt in Bobs Hand
    if u > fl:
        q = eo(prog(u, gone, gone + 0.8))
        cy = lerp(FLOOR - 270, FLOOR - 470, q) if u > gone else FLOOR - 270

        def capdraw(c):
            c.save(); c.translate(lerp(610, 650, q), cy); c.scale(0.4, 0.4); c.rotate(0.3 * math.sin(u * 3)); prop_cap(c, t, 0.15); c.restore()
        ui.append(capdraw)
    ui.append(lambda c: flash_sparkles(c, t, ST[15] + fl, 610, 1250, 30))
    ui.append(lambda c: glow_ring(c, 610, 1250, 300 * eo(prog(u, fl, gone)), 1 - prog(u, fl, gone + 0.3)))
    LAB.append(lambda c: wobble_text(c, "VERSCHWUNDEN…", 540, 1730, 110 * eback(prog(u, gone, gone + 0.3)), WHITE, t, sw=14) if u > gone else
               wobble_text(c, "BLITZ!", 540, 1730, 160 * eback(prog(u, fl, fl + 0.2)), YEL, t, sw=16))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[15] + fl, 0.5, (1, 1, 0.85)), lambda c: vignette(c, (0.1, 0.02, 0.15), 0.5)],
                cam=dict(z=1.0 + 0.2 * eio(prog(u, gone, d)), fx=lerp(540, 520, prog(u, 0, d)), fy=lerp(1080, 980, eio(prog(u, gone, d)))))


def glow_ring(c, x, y, r, a):
    if r <= 1 or a <= 0:
        return
    c.new_path(); c.arc(x, y, r, 0, 2 * math.pi); c.set_source_rgba(1, 0.95, 0.6, a); c.set_line_width(18); c.stroke()


def S16(t, u, d):
    w, top, ui = [], [], []
    ring, op, rev, says = F(16, 0.14), F(16, 0.26), F(16, 0.34), F(16, 0.66)
    w.append(lambda c: porch(c, t, eo(prog(u, op, op + 0.6))))
    if u < op + 0.2:
        p = bob(x=lerp(-80, 200, eo(prog(u, 0, op))), s=0.7, look=(1, 0), mouth="o" if u > ring else "smile", ma=0.9, es=1.3 if u > ring else 1.0,
                arm_l=-0.3, arm_r=0.4)
        if u < op:
            walk(p, u, 10, 0.3)
    else:
        p = bob(x=200, s=0.7, look=(1, 0), mouth="o", ma=1.7, es=1.9, brow=1.0, arm_l=-2.4, arm_r=2.4 - 0.1 * math.sin(u * 20),
                rot=-0.08 * eback(prog(u, rev, rev + 0.3)))
    w.append(BIG(p))
    hx, hy = head_pos(p)
    if u > op + 0.2:
        talk = 1.0 if u > says else 0.0
        ob = oldbob(x=600, look=(-1, 0.1), mouth="smile", ma=1.0, es=0.9, brow=-0.2, arm_l=-0.6 - 0.8 * (u > says) * abs(math.sin(u * 3)), arm_r=0.5, t=t, talk=talk,
                    sx=lerp(0.6, 1.0, eback(prog(u, op + 0.2, op + 0.6))))
        ui.append(lambda c: draw_acc(c, ob, "cane"))
        if u > says:
            ui.append(lambda c: say(c, 620, 700, ["Ich bin DU –", "in 50 Jahren!"], pop_in(u, says), (0, 1), size=56))
    if ring < u < op + 0.4:
        ui.append(lambda c: doorbell(c, 540, 900, t))
        ui.append(lambda c: wobble_text(c, "DING DONG!", 540, 900, 100 * pop_in(u, ring), YEL, t, sw=12))
    if u > rev:
        LAB.append(lambda c: wobble_text(c, "ALTER BOB?!", 540, 1730, 140 * eback(prog(u, rev, rev + 0.25)), WHITE, t, sw=16))
    else:
        LAB.append(lambda c: text_out(c, "AM MORGEN…", 540, 1730, 110 * pop_in(u, 0.05), YEL, sw=14))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[16] + rev, 0.2)],
                cam=dict(z=1.0 + 0.15 * eio(prog(u, rev, rev + 1.0)) - 0.1 * eio(prog(u, says, says + 0.8)), fx=lerp(540, 560, eio(prog(u, rev, d))), fy=lerp(1080, 1000, eio(prog(u, rev, d))),
                         rot=0.02 * math.sin(u * 30) * clamp(1 - abs(u - rev) * 3)))


def S17(t, u, d):
    w, top, ui = [], [], []
    schreib = F(17, 0.55)
    folge = F(17, 0.84)
    w.append(lambda c: sunset_hill(c, t, 0.3))
    kq = prog(u, 0, 0.3)

    def endcard(c):
        c.set_source_rgba(0.04, 0.04, 0.12, 0.72 * kq); c.paint()
        s1 = max(0.001, eback(prog(u, 0.05, 0.35)))
        text_out(c, "Was würdest du deinem", 540, 450, 70 * s1, WHITE)
        text_out(c, "JÜNGEREN ICH", 540, 570, 96 * s1, YEL, sw=20)
        text_out(c, "sagen?", 540, 680, 80 * s1, WHITE)
        s2 = max(0.001, eback(prog(u, 0.4, 0.7)))
        k = kid(x=330, y=1150, s=0.42 * s2, look=(1, -0.3), mouth="grin", ma=1.3, happy=True, arm_l=-0.4, arm_r=2.4 + 0.4 * math.sin(u * 8), t=t)
        ob = oldbob(x=760, y=1150, s=0.5 * s2, look=(-1, -0.2), mouth="smile", ma=1.0, arm_l=-2.2 - 0.3 * math.sin(u * 6), arm_r=0.5, t=t)
        p = bob(x=545, y=1150, s=0.55 * s2, look=(0, -0.2), mouth="grin", ma=1.2, happy=True, arm_l=-2.0, arm_r=2.0)
        draw_acc(c, k, "kid"); draw_acc(c, ob, "cane"); draw_bob(c, p)
        s3 = max(0.001, eback(prog(u, schreib, schreib + 0.3)))
        text_out(c, "Schreib's in die Kommentare!", 540, 1290, 56 * s3, YEL)
        s4 = max(0.001, eback(prog(u, folge, folge + 0.3)))
        pul = 1 + 0.06 * math.sin(max(0, u - folge - 0.3) * 8)
        c.save(); c.translate(540, 1440); c.scale(s4 * pul, s4 * pul)
        rrect(c, -330, -75, 660, 150, 75); fill_out(c, RED, 8)
        c.restore()
        text_out(c, "+ Folge Bob", 540, 1465, 72 * s4 * pul, WHITE, sw=10)
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.0), post=[endcard])


FNS = [S0, S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16, S17]
IMPACTS += [(FA(1, 0.9), 0.3), (FA(2, 0.0), 0.6), (FA(2, 0.2), 0.3), (FA(4, 0.5), 0.3), (FA(9, 0.12), 0.5), (FA(9, 0.62), 0.3),
            (FA(11, 0.5) + 0.45, 0.4), (FA(12, 0.72), 0.5), (FA(15, 0.1), 0.6), (FA(16, 0.34), 0.5)]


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
        os.makedirs("stills25", exist_ok=True)
        for ts in sys.argv[2:]:
            render_png(float(ts), f"stills25/f_{float(ts):05.2f}.png")
    elif sys.argv[1] == "st":
        print(ST, DUR)
    else:
        render_range(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
