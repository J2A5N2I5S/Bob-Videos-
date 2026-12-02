#!/usr/bin/env python3
"""Was wäre, wenn du jeden Morgen in einem anderen Land aufwachst? (>60 s)"""
import sys, os, math, random, subprocess
import cairo
import bob as B
from bob import (W, H, FPS, FLOOR, S, rgb, clamp, lerp, prog, eo, ei, eio, eback, bob, walk, draw_bob,
                 dust, hearts_burst, sparkle, heart, text_out, rrect, fill_out, line, background, head_pos,
                 star, popup, OUT, WHITE, YEL, GOLD, GREEN, GREY, RED, BLUE, PINK, TEAR)
from bob3 import sweat, speed_lines
from bob9 import confetti
from bob12 import lena, vignette, street_bg
from bob13 import desat, flash, portal, snow
from bob14 import say, pop_in, wobble_text, talk, bird, flying_bird
from bob16 import globe
from bob18 import thought, small_phone
from bob21 import bedroom as _bedroom, bed, blanket, WALL, WALL_N


def bedroom(ctx, t, night=1.0, moon=True, sunrise=0.0):
    # Bobs Zimmer ohne das hohe Poster (kollidiert sonst mit den Untertiteln) – stattdessen eine Weltkarte tiefer
    _bedroom(ctx, t, night, moon, sunrise)
    wc = tuple(lerp(a, b, night) for a, b in zip(WALL, WALL_N))
    ctx.new_path(); ctx.rectangle(100, 520, 300, 360); ctx.set_source_rgb(*wc); ctx.fill()
    for i in range(1, 4):
        ctx.rectangle(i * 110, 520, 55, 360); ctx.set_source_rgba(1, 1, 1, 0.035); ctx.fill()
    rrect(ctx, 110, 880, 280, 190, 8); fill_out(ctx, rgb("CFE8FF"), 7)
    for (x, y, rx, ry) in ((180, 940, 40, 28), (260, 990, 30, 45), (330, 930, 35, 22)):
        ctx.new_path(); ctx.save(); ctx.translate(x, y); ctx.scale(rx, ry); ctx.arc(0, 0, 1, 0, 2 * math.pi); ctx.restore(); ctx.set_source_rgb(*GREEN); ctx.fill()
    if night > 0:
        ctx.new_path(); ctx.rectangle(100, 520, 300, 560); ctx.set_source_rgba(0.02, 0.02, 0.1, 0.35 * night); ctx.fill()

try:
    from vo22_segments import SEGS
except Exception:
    SEGS = [(i * 3.6, i * 3.6 + 3.4) for i in range(18)]

PADS = [0.5] * 17 + [1.6]
PADS[0] = 0.35; PADS[3] = 0.6; PADS[4] = 0.6; PADS[7] = 0.7; PADS[9] = 0.7; PADS[10] = 0.6; PADS[11] = 0.7; PADS[14] = 0.6; PADS[15] = 0.5; PADS[16] = 1.0
VO_DELAY = 0.05
ST = [0.0]
for (a, b), pd in zip(SEGS, PADS):
    ST.append(round(ST[-1] + (b - a) + pd, 2))
DUR = ST[-1]


def F(i, f):
    return VO_DELAY + f * (SEGS[i][1] - SEGS[i][0])


def FA(i, f):
    return ST[i] + F(i, f)


SAKURA = rgb("FFB7D5"); SAKURA2 = rgb("F58DB8"); TORII = rgb("D8322E"); SAND = rgb("F2C46D"); SAND2 = rgb("D9A24A")
ICE = rgb("DFF4FF"); ICE2 = rgb("A9D8F0"); CAMEL = rgb("C99A5B"); CAMEL2 = rgb("9E7240"); JUNGLE = rgb("2E8B57")
CARDC = rgb("FFF6DF")


# ------------------------------------------------------------------ backgrounds
def sky(ctx, top, bot, y1=FLOOR):
    g = cairo.LinearGradient(0, -600, 0, y1)
    g.add_color_stop_rgb(0, *top); g.add_color_stop_rgb(1, *bot)
    ctx.new_path(); ctx.rectangle(-700, -700, W + 1400, y1 + 700); ctx.set_source(g); ctx.fill()


def ground(ctx, col, line_col=OUT, y=FLOOR):
    ctx.new_path(); ctx.rectangle(-700, y, W + 1400, H + 700); ctx.set_source_rgb(*col); ctx.fill()
    line(ctx, [(-700, y), (W + 700, y)], 6, line_col)


def sakura_tree(ctx, x, s, t):
    ctx.save(); ctx.translate(x, FLOOR); ctx.scale(s, s)
    ctx.new_path(); ctx.move_to(-30, 0); ctx.curve_to(-20, -200, -60, -320, -10, -460); ctx.line_to(30, -460)
    ctx.curve_to(10, -320, 40, -200, 30, 0); ctx.close_path(); fill_out(ctx, rgb("6B3F2A"), 7)
    line(ctx, [(0, -380), (-150, -520)], 18, rgb("6B3F2A")); line(ctx, [(10, -400), (160, -540)], 18, rgb("6B3F2A"))
    for k, (bx, by, r) in enumerate(((-170, -560, 120), (0, -620, 150), (170, -570, 125), (-80, -480, 100), (90, -480, 100))):
        ctx.new_path(); ctx.arc(bx + 6 * math.sin(t * 1.5 + k), by, r, 0, 2 * math.pi); fill_out(ctx, SAKURA if k % 2 == 0 else SAKURA2, 7)
    ctx.restore()


def petals(ctx, t, n=26, a=1.0, col=SAKURA):
    r = random.Random(4)
    for k in range(n):
        sp = r.uniform(60, 140); x0 = r.uniform(-100, W + 100); ph = r.uniform(0, 30)
        y = (ph * 60 + t * sp) % 1900 - 100
        x = x0 + 60 * math.sin(t * 1.3 + k) + y * 0.15
        ctx.save(); ctx.translate(x % (W + 200) - 100, y); ctx.rotate(t * 2 + k); ctx.scale(1, 0.55)
        ctx.new_path(); ctx.arc(0, 0, 13, 0, 2 * math.pi); ctx.set_source_rgba(*col, 0.9 * a); ctx.fill(); ctx.restore()


def japan_bg(ctx, t):
    sky(ctx, rgb("8EC9FF"), rgb("FFE3EE"))
    # mountain
    ctx.new_path(); ctx.move_to(60, FLOOR - 250); ctx.line_to(470, FLOOR - 900); ctx.line_to(610, FLOOR - 900); ctx.line_to(1020, FLOOR - 250); ctx.close_path()
    fill_out(ctx, rgb("7C8FB8"), 7)
    ctx.new_path(); ctx.move_to(470, FLOOR - 900); ctx.line_to(610, FLOOR - 900); ctx.line_to(680, FLOOR - 790); ctx.line_to(630, FLOOR - 820)
    ctx.line_to(580, FLOOR - 770); ctx.line_to(530, FLOOR - 820); ctx.line_to(470, FLOOR - 780); ctx.line_to(400, FLOOR - 790); ctx.close_path(); fill_out(ctx, WHITE, 6)
    # sun
    ctx.new_path(); ctx.arc(860, 560, 70, 0, 2 * math.pi); ctx.set_source_rgb(*rgb("FF5A5A")); ctx.fill()
    # torii gate
    for gx in (690, 930):
        rrect(ctx, gx - 18, FLOOR - 560, 36, 560, 6); fill_out(ctx, TORII, 6)
    ctx.new_path(); ctx.move_to(620, FLOOR - 620); ctx.curve_to(810, FLOOR - 600, 810, FLOOR - 600, 1000, FLOOR - 620)
    ctx.line_to(990, FLOOR - 580); ctx.line_to(630, FLOOR - 580); ctx.close_path(); fill_out(ctx, OUT, 4)
    rrect(ctx, 650, FLOOR - 590, 330, 40, 6); fill_out(ctx, TORII, 6)
    rrect(ctx, 660, FLOOR - 500, 310, 30, 6); fill_out(ctx, TORII, 6)
    ground(ctx, rgb("9BCB7A"))
    rrect(ctx, -700, FLOOR + 160, W + 1400, 80, 0); ctx.set_source_rgb(*rgb("C9B48A")); ctx.fill()
    sakura_tree(ctx, 150, 1.0, t)
    sakura_tree(ctx, 1050, 0.8, t + 2)


def pyramid(ctx, x, base, w, h, k=1.0):
    ctx.new_path(); ctx.move_to(x - w / 2, base); ctx.line_to(x, base - h); ctx.line_to(x + w / 2, base); ctx.close_path(); fill_out(ctx, SAND, 8)
    ctx.new_path(); ctx.move_to(x, base - h); ctx.line_to(x + w / 2, base); ctx.line_to(x + w * 0.12, base); ctx.close_path(); ctx.set_source_rgba(0.55, 0.35, 0.1, 0.35); ctx.fill()
    for j in range(1, 6):
        yy = base - h * j / 6; hw = w / 2 * (1 - j / 6)
        line(ctx, [(x - hw, yy), (x + hw, yy)], 3, SAND2)


def desert_bg(ctx, t, night=0.0):
    top = tuple(lerp(a, b, night) for a, b in zip(rgb("5FB8F5"), rgb("0E1330")))
    bot = tuple(lerp(a, b, night) for a, b in zip(rgb("FFE2A8"), rgb("3A2B5A")))
    sky(ctx, top, bot)
    if night < 0.5:
        ctx.new_path(); ctx.arc(820, 520, 90, 0, 2 * math.pi); fill_out(ctx, YEL, 7)
        for k in range(10):
            an = k * math.pi / 5 + t * 0.4
            line(ctx, [(820 + 115 * math.cos(an), 520 + 115 * math.sin(an)), (820 + 150 * math.cos(an), 520 + 150 * math.sin(an))], 8, YEL)
    else:
        for k in range(22):
            star(ctx, (k * 173) % 1080, 300 + (k * 97) % 700, 6, k, WHITE, 0.5 + 0.5 * math.sin(t * 3 + k))
    pyramid(ctx, 330, FLOOR - 80, 620, 520)
    pyramid(ctx, 780, FLOOR - 60, 460, 380)
    pyramid(ctx, 1000, FLOOR - 70, 300, 230)
    ctx.new_path(); ctx.move_to(-700, FLOOR - 40)
    for k in range(-7, 19):
        ctx.curve_to(k * 100 + 30, FLOOR - 90, k * 100 + 70, FLOOR - 90, k * 100 + 100, FLOOR - 40)
    ctx.line_to(W + 700, H + 700); ctx.line_to(-700, H + 700); ctx.close_path(); fill_out(ctx, SAND, 6)
    if night > 0:
        ctx.new_path(); ctx.rectangle(-700, -700, W + 1400, H + 1400); ctx.set_source_rgba(0.02, 0.02, 0.12, 0.4 * night); ctx.fill()


def camel(ctx, x, y, s, t, lick=0.0, mirror=False, chew=0.0):
    """side camel facing right (mirror -> left). y = feet."""
    ctx.save(); ctx.translate(x, y); ctx.scale(-s if mirror else s, s)
    for k, lx in enumerate((-150, -90, 90, 150)):
        sw = 0.08 * math.sin(t * 3 + k)
        line(ctx, [(lx, -260), (lx + 200 * sw, 0)], 26, CAMEL2)
    ctx.new_path(); ctx.save(); ctx.translate(0, -300); ctx.scale(1.0, 0.55); ctx.arc(0, 0, 210, 0, 2 * math.pi); ctx.restore(); fill_out(ctx, CAMEL, 8)
    ctx.new_path(); ctx.arc(-40, -380, 110, math.pi, 2 * math.pi); fill_out(ctx, CAMEL, 8)
    # neck
    ctx.new_path(); ctx.move_to(150, -360); ctx.curve_to(260, -380, 260, -520, 300, -600); ctx.line_to(360, -580)
    ctx.curve_to(320, -480, 320, -330, 190, -260); ctx.close_path(); fill_out(ctx, CAMEL, 8)
    # head
    ctx.save(); ctx.translate(350, -620); ctx.rotate(0.15 * math.sin(t * 2))
    ctx.new_path(); ctx.save(); ctx.scale(1.5, 0.85); ctx.arc(30, 0, 60, 0, 2 * math.pi); ctx.restore(); fill_out(ctx, CAMEL, 8)
    ctx.new_path(); ctx.arc(10, -25, 20, 0, 2 * math.pi); fill_out(ctx, WHITE, 5)
    ctx.new_path(); ctx.arc(16, -24, 9, 0, 2 * math.pi); ctx.set_source_rgb(*OUT); ctx.fill()
    line(ctx, [(-10, -50), (30, -46)], 6)
    ctx.new_path(); ctx.arc(-30, -55, 18, 0, 2 * math.pi); fill_out(ctx, CAMEL2, 5)
    m = 8 + 14 * chew
    line(ctx, [(70, 22), (120, 22 + m * 0.3)], 6)
    if lick > 0:
        ctx.new_path(); ctx.save(); ctx.translate(120 + 60 * lick, 30); ctx.rotate(0.3); ctx.scale(1, 0.5)
        ctx.arc(0, 0, 30 + 50 * lick, 0, 2 * math.pi); ctx.restore(); fill_out(ctx, rgb("FF7A9A"), 6)
    ctx.restore()
    ctx.restore()


def arctic_bg(ctx, t):
    sky(ctx, rgb("1B2A5A"), rgb("6FA8D8"))
    for k in range(3):
        ctx.new_path()
        for i in range(0, 41):
            x = -200 + i * 40; y = 520 + k * 90 + 60 * math.sin(i * 0.3 + t * 0.8 + k)
            (ctx.move_to if i == 0 else ctx.line_to)(x, y)
        ctx.set_source_rgba(*(rgb("5CFFB0"), rgb("7AE0FF"), rgb("C08CFF"))[k], 0.35); ctx.set_line_width(46); ctx.stroke()
    # icebergs
    for bx, bh, bw in ((180, 420, 360), (820, 330, 420)):
        ctx.new_path(); ctx.move_to(bx - bw / 2, FLOOR - 40); ctx.line_to(bx - bw / 4, FLOOR - bh); ctx.line_to(bx + 10, FLOOR - bh + 60)
        ctx.line_to(bx + bw / 5, FLOOR - bh - 30); ctx.line_to(bx + bw / 2, FLOOR - 40); ctx.close_path(); fill_out(ctx, ICE, 7)
    ground(ctx, ICE)
    for k in range(6):
        line(ctx, [(k * 220 - 80, FLOOR + 120 + 40 * (k % 2)), (k * 220 + 60, FLOOR + 110 + 40 * (k % 2))], 4, ICE2)


def polar_bear(ctx, x, y, s, t, bite=0.0, mirror=False, look=(-1, 0)):
    """facing left by default (mirror -> right). y = feet."""
    ctx.save(); ctx.translate(x, y); ctx.scale(-s if mirror else s, s)
    for k, lx in enumerate((-160, -70, 80, 170)):
        rrect(ctx, lx - 35, -170, 70, 170, 30); fill_out(ctx, WHITE, 8)
    ctx.new_path(); ctx.save(); ctx.translate(20, -250); ctx.scale(1.2, 0.7); ctx.arc(0, 0, 210, 0, 2 * math.pi); ctx.restore(); fill_out(ctx, WHITE, 8)
    # head (left side)
    ctx.save(); ctx.translate(-240, -330 + 10 * math.sin(t * 3))
    for ex in (-50, 50):
        ctx.new_path(); ctx.arc(ex, -95, 30, 0, 2 * math.pi); fill_out(ctx, WHITE, 7)
    ctx.new_path(); ctx.arc(0, 0, 115, 0, 2 * math.pi); fill_out(ctx, WHITE, 8)
    for ex in (-40, 40):
        ctx.new_path(); ctx.arc(ex, -25, 22, 0, 2 * math.pi); fill_out(ctx, WHITE, 5)
        ctx.new_path(); ctx.arc(ex + look[0] * 8, -25 + look[1] * 8, 10, 0, 2 * math.pi); ctx.set_source_rgb(*OUT); ctx.fill()
    ctx.new_path(); ctx.save(); ctx.translate(-20, 45); ctx.scale(1.3, 1); ctx.arc(0, 0, 50, 0, 2 * math.pi); ctx.restore(); fill_out(ctx, rgb("EEF3F7"), 6)
    ctx.new_path(); ctx.save(); ctx.translate(-30, 25); ctx.scale(1.4, 1); ctx.arc(0, 0, 16, 0, 2 * math.pi); ctx.restore(); ctx.set_source_rgb(*OUT); ctx.fill()
    if bite > 0:
        ctx.new_path(); ctx.save(); ctx.translate(-20, 75); ctx.scale(1.2, bite); ctx.arc(0, 0, 32, 0, 2 * math.pi); ctx.restore(); fill_out(ctx, rgb("5a1020"), 5)
    ctx.restore()
    ctx.restore()


def pillow(ctx, x, y, s, rot=0.0, torn=0.0):
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s)
    rrect(ctx, -110, -55, 220, 110, 40); fill_out(ctx, rgb("E8F0FF"), 7)
    if torn > 0:
        line(ctx, [(60, -55), (40, -20), (70, 10), (50, 55)], 6)
    ctx.restore()


def feathers(ctx, t, t0, x, y, n=14):
    d = t - t0
    if d < 0:
        return
    r = random.Random(int(t0 * 100))
    for k in range(n):
        vx = r.uniform(-260, 260); vy = r.uniform(-420, -150)
        px = x + vx * d + 40 * math.sin(d * 4 + k); py = y + vy * d + 260 * d * d
        ctx.save(); ctx.translate(px, py); ctx.rotate(math.sin(d * 5 + k) * 0.8); ctx.scale(1, 0.4)
        ctx.new_path(); ctx.arc(0, 0, 22, 0, 2 * math.pi); ctx.set_source_rgba(1, 1, 1, clamp(1.6 - d * 0.5)); ctx.fill_preserve()
        ctx.set_source_rgba(*OUT, 0.5 * clamp(1.6 - d * 0.5)); ctx.set_line_width(3); ctx.stroke(); ctx.restore()


def bed_bob(w, x, t, p, blank=True, shake=0.0):
    w.append(lambda c: bed(c, x, shake=shake))
    w.append(lambda c: draw_bob(c, p))
    if blank:
        w.append(lambda c: blanket(c, x, shake=shake))


def stamp(ctx, x, y, txt, k, col=RED, rot=-0.15, size=70):
    if k <= 0:
        return
    s = 1.8 - 0.8 * eback(k)
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s)
    ctx.select_font_face(B.FONT, cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD); ctx.set_font_size(size)
    tw = ctx.text_extents(txt).x_advance
    rrect(ctx, -tw / 2 - 26, -size * 0.75, tw + 52, size * 1.3, 18)
    ctx.set_source_rgba(*col, 0.12); ctx.fill_preserve(); ctx.set_source_rgb(*col); ctx.set_line_width(9); ctx.stroke()
    ctx.restore()
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s)
    text_out(ctx, txt, 0, size * 0.33, size, col, sw=1)
    ctx.restore()


def sushi(ctx, x, y, s=1.0):
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s)
    ctx.new_path(); ctx.save(); ctx.scale(1.6, 0.4); ctx.arc(0, 0, 150, 0, 2 * math.pi); ctx.restore(); fill_out(ctx, WHITE, 7)
    for k in range(3):
        sx = -140 + k * 140
        rrect(ctx, sx - 55, -70, 110, 60, 24); fill_out(ctx, WHITE, 6)
        rrect(ctx, sx - 60, -100, 120, 40, 18); fill_out(ctx, (rgb("FF8A5C"), rgb("FF6A6A"), rgb("FFD15C"))[k], 6)
        rrect(ctx, sx - 12, -100, 24, 90, 4); ctx.set_source_rgb(*rgb("1F3A2A")); ctx.fill()
    ctx.restore()


def igloo(ctx, x, y, s=1.0, k=1.0):
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s)
    ctx.new_path(); ctx.arc(0, 0, 260, math.pi, math.pi + math.pi * k); ctx.line_to(0, 0); ctx.close_path(); fill_out(ctx, WHITE, 8)
    for j in range(1, 4):
        r = 260 * (1 - j * 0.0)
        yy = -j * 65
        hw = math.sqrt(max(0, 260 ** 2 - yy ** 2))
        line(ctx, [(-hw, yy), (-hw + 2 * hw * min(1, k * 1.0), yy)], 4, ICE2)
    if k > 0.95:
        ctx.new_path(); ctx.arc(110, 0, 80, math.pi, 2 * math.pi); ctx.close_path(); fill_out(ctx, rgb("2a3a5a"), 7)
    ctx.restore()


def jungle_bg(ctx, t):
    sky(ctx, rgb("8EE0B0"), rgb("D8FFD0"))
    for k in range(7):
        x = -60 + k * 190
        ctx.new_path(); ctx.arc(x, 700 + 60 * (k % 2), 220, 0, 2 * math.pi); ctx.set_source_rgb(*rgb("3FA86A") if k % 2 else rgb("2E8B57")); ctx.fill()
    for k in range(5):
        x = k * 260 + 30
        rrect(ctx, x - 35, 700, 70, FLOOR - 700, 20); fill_out(ctx, rgb("7A5236"), 7)
        for j in range(4):
            line(ctx, [(x, 760 + j * 40), (x + 120 * math.cos(j * 1.6 + t), 900 + j * 50)], 8, rgb("1F7A3F"))
    for k in range(6):
        vx = 90 + k * 180
        ctx.new_path(); ctx.move_to(vx, -200); ctx.curve_to(vx + 40 * math.sin(t + k), 300, vx - 30, 600, vx + 10 * math.sin(t * 1.3 + k), 860)
        ctx.set_source_rgb(*rgb("2E6B3A")); ctx.set_line_width(8); ctx.stroke()
    ground(ctx, rgb("5A8C3A"))
    for k in range(9):
        x = k * 140 - 40
        ctx.new_path(); ctx.move_to(x, FLOOR + 10); ctx.curve_to(x - 60, FLOOR - 120, x + 40, FLOOR - 160, x + 30, FLOOR - 200)
        ctx.curve_to(x + 70, FLOOR - 120, x + 60, FLOOR - 60, x + 50, FLOOR + 10); ctx.close_path(); fill_out(ctx, rgb("3FBF6A"), 5)


def foreign_street(ctx, t, off=0.0):
    sky(ctx, rgb("F7B267"), rgb("FFE3B0"))
    ctx.save(); ctx.translate(-off % 360, 0)
    for k in range(-2, 6):
        x = k * 360 - 120
        h = 520 + 120 * ((k * 7) % 3)
        rrect(ctx, x, FLOOR - h, 300, h, 8); fill_out(ctx, (rgb("E07A5F"), rgb("81B29A"), rgb("F2CC8F"), rgb("3D405B"))[k % 4], 7)
        # domed / pointed roofs
        if k % 2 == 0:
            ctx.new_path(); ctx.arc(x + 150, FLOOR - h, 110, math.pi, 2 * math.pi); fill_out(ctx, GOLD, 7)
        else:
            ctx.new_path(); ctx.move_to(x - 20, FLOOR - h); ctx.line_to(x + 150, FLOOR - h - 150); ctx.line_to(x + 320, FLOOR - h); ctx.close_path(); fill_out(ctx, rgb("B5523B"), 7)
        for j in range(3):
            rrect(ctx, x + 40 + j * 85, FLOOR - h + 100, 55, 90, 26); fill_out(ctx, rgb("FFE9A8"), 5)
        # lanterns
        line(ctx, [(x, FLOOR - h + 260), (x + 300, FLOOR - h + 290)], 3)
        for j in range(4):
            ctx.new_path(); ctx.arc(x + 40 + j * 75, FLOOR - h + 280 + 6 * j, 16, 0, 2 * math.pi); fill_out(ctx, (RED, YEL, GREEN, PINK)[j], 4)
    ctx.restore()
    ground(ctx, rgb("C9A27A"))


def lighthouse_bg(ctx, t):
    sky(ctx, rgb("0B1033"), rgb("2B2F6A"))
    for k in range(24):
        star(ctx, (k * 211) % 1080, 260 + (k * 89) % 560, 6, k, WHITE, 0.5 + 0.5 * math.sin(t * 2 + k))
    ctx.new_path(); ctx.arc(200, 560, 60, 0, 2 * math.pi); ctx.set_source_rgb(*rgb("FFF4C2")); ctx.fill()
    # sea
    ctx.new_path(); ctx.rectangle(-700, FLOOR - 220, W + 1400, 300); ctx.set_source_rgb(*rgb("1C3B6E")); ctx.fill()
    for k in range(8):
        y = FLOOR - 200 + k * 26
        ctx.new_path()
        for i in range(0, 30):
            x = -100 + i * 45
            (ctx.move_to if i == 0 else ctx.line_to)(x, y + 8 * math.sin(i + t * 2 + k))
        ctx.set_source_rgba(1, 1, 1, 0.12); ctx.set_line_width(4); ctx.stroke()
    # lighthouse
    lx = 860
    ctx.new_path(); ctx.move_to(lx - 90, FLOOR - 60); ctx.line_to(lx - 55, FLOOR - 640); ctx.line_to(lx + 55, FLOOR - 640); ctx.line_to(lx + 90, FLOOR - 60); ctx.close_path(); fill_out(ctx, WHITE, 8)
    for j in range(3):
        y0 = FLOOR - 160 - j * 170
        ctx.new_path(); ctx.rectangle(lx - 85 + j * 10, y0 - 60, 170 - j * 20, 60); ctx.set_source_rgb(*RED); ctx.fill()
    rrect(ctx, lx - 70, FLOOR - 740, 140, 100, 10); fill_out(ctx, YEL, 7)
    ctx.new_path(); ctx.move_to(lx - 80, FLOOR - 740); ctx.line_to(lx, FLOOR - 810); ctx.line_to(lx + 80, FLOOR - 740); ctx.close_path(); fill_out(ctx, RED, 7)
    an = t * 1.2
    ctx.new_path(); ctx.move_to(lx, FLOOR - 690)
    ctx.line_to(lx + 1400 * math.cos(an - 0.12), FLOOR - 690 + 300 * math.sin(an - 0.12))
    ctx.line_to(lx + 1400 * math.cos(an + 0.12), FLOOR - 690 + 300 * math.sin(an + 0.12)); ctx.close_path()
    ctx.set_source_rgba(1, 0.95, 0.6, 0.18); ctx.fill()
    # cliff
    ctx.new_path(); ctx.move_to(-700, FLOOR - 40); ctx.line_to(700, FLOOR - 60); ctx.line_to(1100, FLOOR - 40); ctx.line_to(W + 700, FLOOR); ctx.line_to(W + 700, H + 700); ctx.line_to(-700, H + 700); ctx.close_path()
    fill_out(ctx, rgb("4A4E69"), 7)


def postcard(ctx, x, y, s, rot=0.0, pic=0, sent=False):
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s)
    rrect(ctx, -170, -110, 340, 220, 12); fill_out(ctx, CARDC, 7)
    rrect(ctx, -150, -90, 150, 180, 8); fill_out(ctx, (SAKURA, SAND, ICE2, rgb("7AD99A"))[pic % 4], 5)
    if pic % 4 == 1:
        ctx.new_path(); ctx.move_to(-130, 60); ctx.line_to(-75, -30); ctx.line_to(-20, 60); ctx.close_path(); fill_out(ctx, SAND2, 4)
    elif pic % 4 == 0:
        ctx.new_path(); ctx.arc(-75, -10, 40, 0, 2 * math.pi); fill_out(ctx, SAKURA2, 4)
    elif pic % 4 == 2:
        ctx.new_path(); ctx.arc(-75, 60, 55, math.pi, 2 * math.pi); fill_out(ctx, WHITE, 4)
    else:
        ctx.new_path(); ctx.arc(-75, 0, 35, 0, 2 * math.pi); fill_out(ctx, rgb("2E8B57"), 4)
    rrect(ctx, 80, -90, 60, 70, 4); fill_out(ctx, PINK, 4)
    for k in range(3):
        line(ctx, [(30, 0 + k * 30), (150, 0 + k * 30)], 3, GREY)
    text_out(ctx, "LENA", 75, -25 + 0, 26, OUT, sw=1)
    ctx.restore()


def wind(ctx, t, a=1.0, n=10):
    for k in range(n):
        y = 500 + (k * 137) % 1100
        x = ((t * 1400 + k * 400) % 1800) - 400
        line(ctx, [(x, y), (x + 260, y - 30)], 6, WHITE, 0.5 * a)


def big_globe(ctx, x, y, r, t, pins=0):
    if r <= 2:
        return
    ctx.save(); ctx.translate(x, y)
    g = cairo.RadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r * 1.4)
    g.add_color_stop_rgba(0, 0.4, 0.8, 1, 0.5); g.add_color_stop_rgba(1, 0.4, 0.8, 1, 0)
    ctx.new_path(); ctx.arc(0, 0, r * 1.4, 0, 2 * math.pi); ctx.set_source(g); ctx.fill()
    ctx.new_path(); ctx.arc(0, 0, r, 0, 2 * math.pi); fill_out(ctx, rgb("3E8EDE"), 9)
    ctx.save(); ctx.new_path(); ctx.arc(0, 0, r - 5, 0, 2 * math.pi); ctx.clip()
    off = (t * 0.35 * r) % (2 * r)
    for k in range(-2, 3):
        cx = k * 2 * r - off
        for (dx, dy, rx, ry) in ((-0.3, -0.35, 0.45, 0.28), (0.35, 0.1, 0.3, 0.5), (-0.45, 0.45, 0.25, 0.2), (0.7, -0.5, 0.2, 0.15)):
            ctx.new_path(); ctx.save(); ctx.translate(cx + dx * r, dy * r); ctx.scale(rx * r, ry * r); ctx.arc(0, 0, 1, 0, 2 * math.pi); ctx.restore()
            ctx.set_source_rgb(*GREEN); ctx.fill()
    ctx.restore()
    ctx.restore()
    pp = [(-0.4, -0.3, RED), (0.3, 0.05, YEL), (-0.2, 0.5, PINK), (0.5, -0.45, WHITE), (0.05, -0.6, GREEN)]
    for k in range(min(pins, len(pp))):
        px, py, col = pp[k]
        line(ctx, [(x + px * r, y + py * r), (x + px * r, y + py * r - 60)], 6)
        ctx.new_path(); ctx.arc(x + px * r, y + py * r - 70, 18, 0, 2 * math.pi); fill_out(ctx, col, 5)


# ------------------------------------------------------------------ captions
CAPTIONS_RAW = [
    "Was wäre, wenn du jeden Morgen in einem *anderen* *Land* aufwachst?",
    "Bob schläft ein… und wacht in *Japan* auf – unter *Kirschblüten!*",
    "Am nächsten Morgen steht sein Bett in der *Wüste* – neben den *Pyramiden.*",
    "Ein *Kamel* schleckt ihm quer durchs *Gesicht!*",
    "Dann: *Eis,* *Schnee* – und ein *Eisbär* beißt in sein *Kissen!*",
    "Bob findet das *genial:* jeden Tag ein *neues* *Abenteuer!*",
    "*Sushi* essen, *Iglus* bauen, mit *Papageien* tanzen!",
    "Doch bald merkt er: *Niemand* *versteht* *ihn* … er ist überall *fremd.*",
    "Er vermisst sein *Zimmer,* sein *Kissen* … und *Lena.*",
    "Jeden Abend schreibt er eine *Postkarte* – aber er kann sie *nirgends* *abschicken.*",
    "Eines Nachts klammert er sich ans Bett: *„Ich* *will* *nach* *Hause!“*",
    "Das Bett fängt an zu *leuchten* und *wirbelt* durch die Luft!",
    "Am Morgen öffnet Bob die Augen … *sein* *eigenes* *Zimmer!*",
    "Er rennt zu *Lena* und umarmt sie, *so* *fest* *er* *kann.*",
    "*„Zuhause* ist das *schönste* *Land* der Welt!“",
    "Doch am nächsten Morgen *klingelt* Bobs *Handy.*",
    "Lena: *„Bob…* warum steht ein *Kamel* vor *meinem* *Bett?“*",
]
CAPTIONS = [(ST[i], ST[i + 1], txt) for i, txt in enumerate(CAPTIONS_RAW)]
IMPACTS = []
LAB = []


# ------------------------------------------------------------------ scenes
def S0(t, u, d):
    w, top, ui = [], [], []
    a1 = F(0, 0.55)
    w.append(lambda c: (sky(c, rgb("101540"), rgb("3A2E7A"), H + 600), [star(c, (k * 211) % 1080, 150 + (k * 131) % 1500, 7, k, WHITE, 0.4 + 0.6 * abs(math.sin(t * 2 + k))) for k in range(30)]))
    gk = eback(prog(u, 0.0, 0.5))
    w.append(lambda c: big_globe(c, 540, 1150, 330 * gk, t * 3, int(clamp((u - a1) / 0.25, 0, 5)) if u > a1 else 0))
    an = u * 2.6
    bx = 540 + 470 * math.cos(an); by = 1150 + 470 * math.sin(an) * 0.75
    def flyer(c):
        c.save(); c.translate(bx, by); c.rotate(0.2 * math.sin(u * 6)); c.scale(0.55, 0.55); c.translate(-360, -(FLOOR - 250))
        bed(c, 360)
        draw_bob(c, bob(x=410, y=FLOOR - 240, s=0.6, sit=1.0, look=(1, -0.5), mouth="o", ma=1.4, es=1.6, brow=0.9, arm_l=-2.5, arm_r=2.5))
        blanket(c, 360)
        c.restore()
    top.append(flyer)
    ui.append(lambda c: speed_lines(c, bx, by, -1 if math.sin(an) > 0 else 1, 0.6, 3, t))
    if u > a1:
        LAB.append(lambda c: wobble_text(c, "JEDEN MORGEN?!", 540, 1730, 110 * eback(prog(u, a1, a1 + 0.25)), YEL, t, sw=16))
    else:
        LAB.append(lambda c: wobble_text(c, "ANDERES LAND!", 540, 1730, 110 * eback(prog(u, 0.05, 0.35)), WHITE, t, sw=16))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[0] + a1, 0.15, (0.8, 0.9, 1))],
                cam=dict(z=1.2 - 0.18 * eo(prog(u, 0, 1.2)), fx=540, fy=1100, rot=0.02 * math.sin(u * 3)))


def S1(t, u, d):
    w, top, ui = [], [], []
    wk = F(1, 0.45)
    if u < wk:
        nk = 1.0
        w.append(lambda c: bedroom(c, t, 1.0))
    else:
        w.append(lambda c: japan_bg(c, t))
    p = bob(x=410, y=FLOOR - 240, s=0.6, sit=1.0, look=(0, 0), mouth="line", ma=0.5, blink=0.1)
    if u > wk:
        p.update(look=(0.6 * math.sin(u * 3), -0.4), mouth="o", ma=1.2, es=1.6, brow=0.9, blink=1.0, arm_l=-2.0, arm_r=2.0)
    bed_bob(w, 360, t, p)
    if u < wk:
        ui.append(lambda c: [text_out(c, "zZ", 520 + 30 * k, 1000 - 60 * ((u + k * 0.5) % 1.5), 50, WHITE, 0.7, sw=6) for k in range(2)])
        LAB.append(lambda c: text_out(c, "GUTE NACHT…", 540, 1730, 100 * pop_in(u, 0.05), WHITE, sw=14))
    else:
        ui.append(lambda c: petals(c, t))
        ui.append(lambda c: stamp(c, 790, 800, "JAPAN", prog(u, wk + 0.2, wk + 0.5), TORII, -0.12, 80))
        LAB.append(lambda c: wobble_text(c, "WO BIN ICH?!", 540, 1730, 110 * eback(prog(u, wk, wk + 0.25)), SAKURA, t, sw=16))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[1] + wk, 0.2)],
                cam=dict(z=1.25 - 0.25 * eo(prog(u, wk, wk + 0.8)) if u > wk else 1.25, fx=lerp(400, 540, eo(prog(u, wk, wk + 0.8))), fy=lerp(1250, 1050, eo(prog(u, wk, wk + 0.8)))))


def S2(t, u, d):
    w, top, ui = [], [], []
    pk = F(2, 0.6)
    w.append(lambda c: desert_bg(c, t))
    p = bob(x=610, y=FLOOR - 240, s=0.6, sit=1.0, look=(-0.8, -0.3), mouth="o", ma=1.0, es=1.5, brow=0.7, arm_l=-0.5, arm_r=1.5)
    if u > pk:
        p.update(mouth="grin", ma=1.0, look=(-1, -0.6), arm_r=2.4)
    bed_bob(w, 560, t, p)
    ui.append(lambda c: [line(c, [(x, 1100 + 20 * math.sin(t * 5 + x)), (x + 40, 1080 + 20 * math.sin(t * 5 + x))], 4, WHITE, 0.25) for x in range(60, 1000, 160)])
    hx, hy = head_pos(p)
    ui.append(lambda c: sweat(c, hx + 110, hy - 40, t))
    ui.append(lambda c: stamp(c, 300, 760, "WÜSTE", prog(u, 0.3, 0.6), rgb("C0661E"), 0.1, 80))
    if u > pk:
        LAB.append(lambda c: wobble_text(c, "PYRAMIDEN!", 540, 1730, 120 * eback(prog(u, pk, pk + 0.25)), GOLD, t, sw=16))
    else:
        LAB.append(lambda c: wobble_text(c, "SO HEISS!", 540, 1730, 120 * eback(prog(u, 0.1, 0.35)), RED, t, sw=16))
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.0 + 0.1 * eio(prog(u, 0, d)), fx=lerp(500, 560, prog(u, 0, d)), fy=lerp(1000, 1080, prog(u, 0, d))))


def S3(t, u, d):
    w, top, ui = [], [], []
    lk = F(3, 0.35)
    w.append(lambda c: desert_bg(c, t))
    lick = abs(math.sin((u - lk) * 7)) if u > lk else 0
    cx = lerp(-150, 60, eo(prog(u, 0, lk)))
    p = bob(x=640, y=FLOOR - 240, s=0.6, sit=1.0, look=(-1, 0), mouth="o", ma=1.4, es=1.7, brow=0.9,
            head_rot=-0.25 * lick, sx=1 - 0.05 * lick, arm_l=-2.4, arm_r=0.6)
    bed_bob(w, 560, t, p)
    w.append(lambda c: camel(c, cx, FLOOR + 40, 0.95, t, lick, chew=abs(math.sin(u * 6))))
    if u > lk:
        ui.append(lambda c: [text_out(c, "SCHLABBER!", 650 + 30 * math.sin(t * 9), 820 - 40 * k, 70, PINK, abs(math.sin(u * 4 + k)), sw=10) for k in range(1)])
        hx, hy = head_pos(p)
        ui.append(lambda c: [c.new_path() or c.arc(hx - 40 + 30 * k, hy + 60 + ((u * 200 + k * 40) % 120), 10, 0, 2 * math.pi) or c.set_source_rgba(*TEAR, 0.8) or c.fill() for k in range(4)])
        LAB.append(lambda c: wobble_text(c, "IIIIH!", 540 + 6 * math.sin(t * 40), 1730, 140 * eback(prog(u, lk, lk + 0.25)), GREEN, t, sw=18))
    else:
        LAB.append(lambda c: text_out(c, "WER IST DA…?", 540, 1730, 100 * pop_in(u, 0.05), WHITE, sw=14))
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.05 + 0.25 * eio(prog(u, lk - 0.3, lk + 0.4)), fx=lerp(460, 560, eio(prog(u, lk - 0.3, lk + 0.4))), fy=lerp(1050, 900, eio(prog(u, lk - 0.3, lk + 0.4))),
                                                  rot=0.015 * math.sin(u * 20) * (u > lk)))


def S4(t, u, d):
    w, top, ui = [], [], []
    br, bi = F(4, 0.4), F(4, 0.72)
    w.append(lambda c: arctic_bg(c, t))
    shiver = 5 * math.sin(u * 60)
    p = bob(x=380 + shiver, y=FLOOR - 240, s=0.6, sit=1.0, look=(1, 0), mouth="o", ma=1.2, es=1.6, brow=0.9, arm_l=-0.4, arm_r=0.4, body=rgb("C9DFFF") if u < br else RED)
    p["body"] = tuple(lerp(a, b, 0.35) for a, b in zip(RED, rgb("8EC7FF")))
    bed_bob(w, 330, t, p)
    bk = eo(prog(u, br - 0.4, br + 0.3))
    w.append(lambda c: polar_bear(c, lerp(1350, 900, bk), FLOOR + 20, 0.85, t, abs(math.sin(u * 8)) if u > bi else 0.3 * bk, look=(-1, 0.2)))
    if u < bi:
        w.append(lambda c: pillow(c, 210, FLOOR - 400, 0.7))
    else:
        top.append(lambda c: pillow(c, lerp(210, 640, eo(prog(u, bi, bi + 0.3))), lerp(FLOOR - 400, FLOOR - 520, eo(prog(u, bi, bi + 0.3))) + 10 * math.sin(u * 30), 0.7, 0.3 * math.sin(u * 15), 1))
        ui.append(lambda c: feathers(c, t, ST[4] + bi + 0.2, 640, FLOOR - 520, 18))
    ui.append(lambda c: snow(c, t, 1.0, 60))
    if u > bi:
        ui.append(lambda c: text_out(c, "MAMPF!", 800, 900, 80 * pop_in(u, bi), WHITE, sw=10))
        LAB.append(lambda c: wobble_text(c, "MEIN KISSEN!", 540, 1730, 120 * eback(prog(u, bi, bi + 0.25)), TEAR, t, sw=16))
    elif u > br:
        LAB.append(lambda c: wobble_text(c, "EISBÄR!!", 540, 1730, 140 * eback(prog(u, br, br + 0.25)), WHITE, t, sw=16))
    else:
        LAB.append(lambda c: wobble_text(c, "BRRRR!", 540 + 6 * math.sin(t * 50), 1730, 130 * eback(prog(u, 0.05, 0.3)), ICE2, t, sw=16))
    return dict(world=w, top=top, ui=ui, post=[lambda c: vignette(c, (0.6, 0.85, 1.0), 0.35)],
                cam=dict(z=1.0 + 0.06 * eio(prog(u, br, d)), fx=lerp(480, 600, eio(prog(u, br, d))), fy=1060, rot=0.01 * math.sin(u * 25) * (u > bi)))


def S5(t, u, d):
    w, top, ui = [], [], []
    ge = F(5, 0.25)
    w.append(lambda c: (sky(c, rgb("FFB86B"), rgb("FFE9A8"), H + 600)))
    w.append(lambda c: big_globe(c, 540, 1060, 380, t * 2, 5))
    jump = abs(math.sin(u * 5.5))
    p = bob(x=540, y=FLOOR - 200 - 160 * jump, s=0.85, look=(0, -0.6), mouth="grin", ma=1.2, happy=True, es=1.2,
            arm_l=-2.6 + 0.3 * math.sin(u * 11), arm_r=2.6 - 0.3 * math.sin(u * 11), sy=1 + 0.08 * jump)
    top.append(lambda c: draw_bob(c, p))
    for k, (txt, col) in enumerate((("JAPAN", TORII), ("WÜSTE", rgb("C0661E")), ("ARKTIS", BLUE))):
        tk = ge + k * 0.35
        if u > tk:
            ui.append(lambda c, k=k, txt=txt, col=col, tk=tk: stamp(c, (230, 820, 300)[k], (760, 820, 1280)[k], txt, prog(u, tk, tk + 0.3), col, (-0.2, 0.15, 0.1)[k], 64))
    ui.append(lambda c: [sparkle(c, 540 + 420 * math.cos(t * 1.3 + k * 1.26), 1060 + 300 * math.sin(t * 1.3 + k * 1.26), 24) for k in range(5)])
    LAB.append(lambda c: wobble_text(c, "ABENTEUER!", 540, 1730, 140 * eback(prog(u, ge, ge + 0.25)), YEL, t, sw=18))
    return dict(world=w, top=top, ui=ui, post=[lambda c: confetti(c, t, ST[5] + ge, 40)],
                cam=dict(z=1.0 + 0.04 * math.sin(u * 5), fx=540, fy=1000, rot=0.012 * math.sin(u * 4)))


def S6(t, u, d):
    w, top, ui = [], [], []
    seg = d / 3
    k = min(2, int(u / seg)); uu = u - k * seg
    if k == 0:
        w.append(lambda c: japan_bg(c, t))
        w.append(lambda c: (rrect(c, 200, FLOOR - 330, 680, 40, 10), fill_out(c, rgb("8B5A3C"), 7)))
        p = bob(x=260, s=0.8, look=(1, 0.5), mouth="o" if math.sin(uu * 14) > 0 else "grin", ma=1.0, happy=False, es=1.2, arm_r=1.8 + 0.3 * math.sin(uu * 14))
        w.append(lambda c: draw_bob(c, p))
        top.append(lambda c: sushi(c, 640, FLOOR - 340, 0.9))
        ui.append(lambda c: petals(c, t, 14))
        LAB.append(lambda c: wobble_text(c, "MJAM!", 540, 1730, 140 * eback(prog(uu, 0, 0.25)), rgb("FF8A5C"), t, sw=18))
    elif k == 1:
        w.append(lambda c: arctic_bg(c, t))
        ik = prog(uu, 0, seg * 0.8)
        w.append(lambda c: igloo(c, 650, FLOOR, 0.9, ik))
        p = bob(x=300, s=0.8, look=(1, -0.2), mouth="grin", ma=1.0, es=1.2, arm_l=-0.4, arm_r=-2.0 + 0.8 * math.sin(uu * 10))
        w.append(lambda c: draw_bob(c, p))
        ui.append(lambda c: snow(c, t, 1.0, 40))
        LAB.append(lambda c: wobble_text(c, "IGLU!", 540, 1730, 140 * eback(prog(uu, 0, 0.25)), WHITE, t, sw=18))
    else:
        w.append(lambda c: jungle_bg(c, t))
        p = bob(x=540, s=0.8, look=(0.6 * math.sin(uu * 4), -0.5), mouth="grin", ma=1.2, happy=True, es=1.2,
                arm_l=-2.3 + 0.6 * math.sin(uu * 12), arm_r=2.3 + 0.6 * math.sin(uu * 12), rot=0.15 * math.sin(uu * 6), y=FLOOR - 30 * abs(math.sin(uu * 6)))
        w.append(lambda c: draw_bob(c, p))
        top.append(lambda c: bird(c, 230, FLOOR - 40 * abs(math.sin(uu * 6 + 1)), 0.75, t, RED, rgb("3DDC84"), tk=abs(math.sin(uu * 9)), flap=abs(math.sin(uu * 12)), tail=1, look=(0.8, 0)))
        top.append(lambda c: bird(c, 850, FLOOR - 40 * abs(math.sin(uu * 6 + 2)), 0.75, t, BLUE, YEL, tk=abs(math.sin(uu * 9 + 1)), mirror=True, flap=abs(math.sin(uu * 12 + 1)), tail=1, look=(0.8, 0)))
        ui.append(lambda c: [text_out(c, "♪", 540 + 360 * math.cos(t * 2 + j * 2.1), 900 + 120 * math.sin(t * 2.5 + j), 70, YEL, 0.9, sw=8) for j in range(3)])
        LAB.append(lambda c: wobble_text(c, "PARTY!", 540, 1730, 140 * eback(prog(uu, 0, 0.25)), GREEN, t, sw=18))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[6] + seg, 0.12), lambda c: flash(c, t, ST[6] + 2 * seg, 0.12)],
                cam=dict(z=1.0 + 0.06 * eo(prog(uu, 0, seg)), fx=540, fy=1050))


def S7(t, u, d):
    w, top, ui = [], [], []
    ni, fr = F(7, 0.3), F(7, 0.72)
    w.append(lambda c: foreign_street(c, t, u * 60))
    p = bob(x=540, s=0.8, look=(0.8 * math.sin(u * 2.5), -0.2), mouth="o", ma=0.7, es=1.2, brow=0.6, arm_l=-0.9, arm_r=0.9)
    if u > fr:
        p.update(mouth="line", look=(0, 0.6), brow=-0.6, es=1.0, tears=prog(u, fr, fr + 0.6), tt=t, arm_l=-0.2, arm_r=0.2)
    people = []
    for k, (px, col) in enumerate(((140, rgb("5DBB63")), (330, rgb("8F5FD0")), (780, rgb("FF9F43")), (960, rgb("4A90E2")))):
        q = bob(x=px + 30 * math.sin(t * 0.8 + k), s=0.7, body=col, look=(-1 if px > 540 else 1, 0), mouth="o" if math.sin(t * 9 + k) > 0 else "line", ma=0.8, mirror=px > 540)
        people.append(q)
    for q in people:
        w.append(lambda c, q=q: draw_bob(c, q))
    w.append(lambda c: draw_bob(c, p))
    if u > ni:
        for k, (bx, by, txt) in enumerate(((200, 820, "¿#@*!?"), (860, 760, "%&§…!"), (360, 640, "?!¿¡"), (760, 1000, "@#…?"))):
            tk = ni + k * 0.25
            ui.append(lambda c, bx=bx, by=by, txt=txt, tk=tk: say(c, bx, by, [txt], pop_in(u, tk, 0.25), (0.2 if bx < 540 else -0.2, 1), size=54))
    hx, hy = head_pos(p)
    if u > ni:
        ui.append(lambda c: text_out(c, "???", hx, hy - 200 - 10 * math.sin(t * 4), 80, YEL, sw=10))
    if u > fr:
        LAB.append(lambda c: text_out(c, "ALLEIN…", 540, 1730, 120 * pop_in(u, fr), TEAR, sw=14))
    else:
        LAB.append(lambda c: wobble_text(c, "HÄ?!", 540, 1730, 140 * eback(prog(u, ni, ni + 0.25)), WHITE, t, sw=16))
    return dict(world=w, top=top, ui=ui, post=[lambda c: desat(c, 0.6 * prog(u, fr, d))],
                cam=dict(z=1.0 + 0.15 * eio(prog(u, fr - 0.3, d)), fx=540, fy=lerp(1000, 980, prog(u, 0, d))))


def S8(t, u, d):
    w, top, ui = [], [], []
    a1, a2, a3 = F(8, 0.15), F(8, 0.45), F(8, 0.8)
    w.append(lambda c: lighthouse_bg(c, t))
    p = bob(x=300, y=FLOOR - 50, s=0.8, sit=1.0, look=(0.7, -0.6), mouth="line", ma=0.5, es=1.0, brow=-0.7, arm_l=-0.4, arm_r=0.4, tears=0.6, tt=t)
    w.append(lambda c: draw_bob(c, p))
    hx, hy = head_pos(p)
    tk = pop_in(u, a1 - 0.2, 0.4)
    def dream(c):
        thought(c, 650, 820, [" "], tk, src=(hx + 60, hy - 120), size=60)
        if tk > 0.5:
            c.save(); c.translate(650, 820); c.scale(0.4 * tk, 0.4 * tk); c.translate(-540, -1100)
            c.new_path(); c.arc(540, 1100, 560, 0, 2 * math.pi); c.clip()
            bedroom(c, t, 0.0)
            if u > a2:
                pillow(c, 540, 1150, 1.6 + 0.1 * math.sin(t * 3))
            if u > a3:
                draw_bob(c, lena(x=540 + 260, s=1.0, look=(-0.8, 0), mouth="smile", ma=0.8, mirror=True, arm_r=2.3 + 0.3 * math.sin(t * 6)))
            c.restore()
    ui.append(dream)
    ui.append(lambda c: [heart(c, 650 + 250 * math.cos(t + k * 2.1), 830 + 200 * math.sin(t + k * 2.1), 0.25, PINK, 0.7) for k in range(3)] if u > a3 else None)
    if u > a3:
        LAB.append(lambda c: wobble_text(c, "…UND LENA.", 540, 1730, 110 * eback(prog(u, a3, a3 + 0.25)), LENA_C if False else YEL, t, sw=16))
    elif u > a2:
        LAB.append(lambda c: text_out(c, "MEIN KISSEN…", 540, 1730, 100 * pop_in(u, a2), WHITE, sw=14))
    else:
        LAB.append(lambda c: text_out(c, "HEIMWEH…", 540, 1730, 110 * pop_in(u, 0.05), TEAR, sw=14))
    return dict(world=w, top=top, ui=ui, post=[lambda c: vignette(c, (0, 0, 0.1), 0.5)],
                cam=dict(z=1.0 + 0.1 * eio(prog(u, 0, d)), fx=lerp(480, 600, prog(u, 0, d)), fy=lerp(1100, 950, prog(u, 0, d))))


def S9(t, u, d):
    w, top, ui = [], [], []
    ab = F(9, 0.55)
    w.append(lambda c: desert_bg(c, t, 1.0))
    # campfire
    def fire(c):
        for k in range(3):
            line(c, [(470 + k * 30, FLOOR + 30), (560 - k * 20, FLOOR - 10)], 12, rgb("7A5236"))
        for k in range(4):
            h = 90 + 30 * math.sin(t * 9 + k * 1.7)
            c.new_path(); c.move_to(470 + k * 30, FLOOR); c.curve_to(470 + k * 30, FLOOR - h * 0.6, 500 + k * 25, FLOOR - h * 0.8, 495 + k * 28, FLOOR - h)
            c.curve_to(520 + k * 25, FLOOR - h * 0.6, 525 + k * 25, FLOOR - 30, 520 + k * 30, FLOOR); c.close_path()
            c.set_source_rgba(*(rgb("FFB347") if k % 2 else rgb("FF6B3D")), 0.9); c.fill()
        g = cairo.RadialGradient(510, FLOOR - 60, 20, 510, FLOOR - 60, 420)
        g.add_color_stop_rgba(0, 1, 0.7, 0.3, 0.35); g.add_color_stop_rgba(1, 1, 0.7, 0.3, 0)
        c.new_path(); c.arc(510, FLOOR - 60, 420, 0, 2 * math.pi); c.set_source(g); c.fill()
    w.append(fire)
    p = bob(x=260, y=FLOOR - 40, s=0.75, sit=1.0, look=(0.8, 0.6), mouth="line", ma=0.5, brow=-0.6, arm_r=1.6 + 0.2 * math.sin(u * 20), arm_l=1.0)
    w.append(lambda c: draw_bob(c, p))
    n = min(6, 1 + int(u / max(0.3, d / 6)))
    for k in range(n):
        top.append(lambda c, k=k: postcard(c, 760 + 18 * k, FLOOR - 30 - 34 * k, 0.6, 0.12 * math.sin(k * 2.3), k))
    top.append(lambda c: postcard(c, 420, FLOOR - 250, 0.45, -0.3, 2))
    if u > ab:
        # mailbox with X
        def mb(c):
            x, y = 860, 860
            s_ = eback(prog(u, ab, ab + 0.3))
            c.save(); c.translate(x, y); c.scale(s_, s_)
            rrect(c, -90, -70, 180, 140, 30); fill_out(c, rgb("F2C94C"), 7)
            line(c, [(-60, -10), (60, -10)], 8)
            c.restore()
            line(c, [(x - 130 * s_, y - 110 * s_), (x + 130 * s_, y + 110 * s_)], 22, RED)
            line(c, [(x + 130 * s_, y - 110 * s_), (x - 130 * s_, y + 110 * s_)], 22, RED)
        ui.append(mb)
        LAB.append(lambda c: wobble_text(c, "KEINE POST!", 540, 1730, 120 * eback(prog(u, ab, ab + 0.25)), RED, t, sw=16))
    else:
        LAB.append(lambda c: text_out(c, "LIEBE LENA…", 540, 1730, 100 * pop_in(u, 0.05), WHITE, sw=14))
    return dict(world=w, top=top, ui=ui, post=[lambda c: vignette(c, (0.05, 0, 0.1), 0.45)],
                cam=dict(z=1.05 + 0.08 * eio(prog(u, 0, d)), fx=lerp(480, 620, prog(u, 0, d)), fy=lerp(1150, 1050, prog(u, 0, d))))


def S10(t, u, d):
    w, top, ui = [], [], []
    sc = F(10, 0.5)
    w.append(lambda c: (sky(c, rgb("14142E"), rgb("3A3A6A")), ground(c, rgb("2A2A44"))))
    def lightning(c):
        ph = (u * 1.3) % 1
        if ph < 0.06:
            c.new_path(); c.rectangle(-700, -700, W + 1400, H + 1400); c.set_source_rgba(1, 1, 1, 0.35); c.fill()
            line(c, [(820, 300), (760, 520), (840, 560), (760, 820)], 12, YEL)
    w.append(lightning)
    sh = 10 * math.sin(u * 45)
    p = bob(x=470 + sh, y=FLOOR - 240, s=0.6, sit=1.0, look=(0, -0.6), mouth="o", ma=1.2, es=1.5, brow=0.9, arm_l=-1.2, arm_r=1.2, tears=0.8, tt=t)
    if u > sc:
        p.update(mouth="o", ma=1.8, es=1.8, arm_l=-2.7, arm_r=2.7, head_dy=-20)
    c_rot = 0.04 * math.sin(u * 8)
    w.append(lambda c: (c.save(), c.translate(420, FLOOR), c.rotate(c_rot), c.translate(-420, -FLOOR)))
    bed_bob(w, 420, t, p, True, sh)
    w.append(lambda c: c.restore())
    ui.append(lambda c: wind(c, t, 1.0, 12))
    ui.append(lambda c: [c.new_path() or c.arc((k * 97 + t * 300) % 1100, (k * 131 + t * 1500) % 1700, 5, 0, 2 * math.pi) or c.set_source_rgba(0.7, 0.85, 1, 0.7) or c.fill() for k in range(40)])
    if u > sc:
        ui.append(lambda c: say(c, 560, 870, ["ICH WILL", "NACH HAUSE!"], pop_in(u, sc, 0.3), (-0.1, 1), size=72, col=rgb("FFF3B0")))
        LAB.append(lambda c: wobble_text(c, "NACH HAUSE!", 540 + 8 * math.sin(t * 30), 1730, 120 * eback(prog(u, sc, sc + 0.25)), YEL, t, sw=16))
    else:
        LAB.append(lambda c: wobble_text(c, "STURM!", 540, 1730, 130 * eback(prog(u, 0.05, 0.3)), WHITE, t, sw=16))
    return dict(world=w, top=top, ui=ui, post=[lambda c: vignette(c, (0, 0, 0.1), 0.5)],
                cam=dict(z=1.05 + 0.2 * eio(prog(u, sc - 0.3, sc + 0.3)), fx=lerp(480, 480, 0), fy=lerp(1150, 1100, eio(prog(u, sc - 0.3, sc + 0.3))), rot=0.02 * math.sin(u * 13)))


def S11(t, u, d):
    w, top, ui = [], [], []
    gl, wi = F(11, 0.05), F(11, 0.5)
    w.append(lambda c: (sky(c, rgb("1A1040"), rgb("4A2A8A"), H + 600), [star(c, (k * 173) % 1080, 150 + (k * 97) % 1500, 7, k, WHITE, 0.6) for k in range(30)]))
    gk = prog(u, gl, gl + 0.8)
    w.append(lambda c: portal(c, 540, 1000, 520 * eo(prog(u, wi - 0.4, wi + 0.6)), t, 0.9))
    lift = eo(prog(u, wi, d))
    spin = 4.0 * ei(prog(u, wi, d))
    bx = 540; by = lerp(FLOOR + 60, 1050, eo(prog(u, wi - 0.3, wi + 0.4)))
    def flyer(c):
        g = cairo.RadialGradient(bx, by - 150, 20, bx, by - 150, 520)
        g.add_color_stop_rgba(0, 1, 0.95, 0.5, 0.7 * gk); g.add_color_stop_rgba(1, 1, 0.95, 0.5, 0)
        c.new_path(); c.arc(bx, by - 150, 520, 0, 2 * math.pi); c.set_source(g); c.fill()
        s_ = 0.8 * (1 - 0.6 * lift)
        c.save(); c.translate(bx, by - 150); c.rotate(spin); c.scale(s_, s_); c.translate(-360, -(FLOOR - 250))
        bed(c, 360)
        draw_bob(c, bob(x=410, y=FLOOR - 240, s=0.6, sit=1.0, look=(0, -0.6), mouth="o", ma=1.6, es=1.8, brow=0.9, arm_l=-2.0, arm_r=2.0))
        blanket(c, 360)
        c.restore()
    top.append(flyer)
    ui.append(lambda c: [sparkle(c, bx + 300 * math.cos(t * 4 + k * 1.26), by - 150 + 300 * math.sin(t * 4 + k * 1.26), 26 * gk) for k in range(5)])
    if u > wi:
        LAB.append(lambda c: wobble_text(c, "WUUUSCH!", 540, 1730, 140 * eback(prog(u, wi, wi + 0.25)), rgb("C08CFF"), t, sw=18))
    else:
        LAB.append(lambda c: wobble_text(c, "ES LEUCHTET!", 540, 1730, 120 * eback(prog(u, gl, gl + 0.25)), YEL, t, sw=16))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[11] + wi, 0.2, (0.9, 0.8, 1))],
                cam=dict(z=1.0 + 0.05 * math.sin(u * 3), fx=540, fy=1000, rot=0.05 * math.sin(u * 2)))


def S12(t, u, d):
    w, top, ui = [], [], []
    op, si = F(12, 0.2), F(12, 0.62)
    w.append(lambda c: bedroom(c, t, 0.0, False, 0.0))
    p = bob(x=410, y=FLOOR - 240, s=0.6, sit=1.0, look=(0, 0), mouth="line", ma=0.5, blink=0.1 if u < op else 1.0)
    if u > op:
        p.update(look=(0.8 * math.sin(u * 3), -0.3), mouth="o", ma=1.0, es=1.4)
    if u > si:
        p.update(mouth="grin", ma=1.3, happy=True, arm_l=-2.5, arm_r=2.5, tears=0.7, tt=t)
    bed_bob(w, 360, t, p)
    if u > si:
        ui.append(lambda c: hearts_burst(c, t, ST[12] + si, 410, 950, 10))
        LAB.append(lambda c: wobble_text(c, "ZUHAUSE!!", 540, 1730, 150 * eback(prog(u, si, si + 0.25)), GREEN, t, sw=18))
    else:
        LAB.append(lambda c: text_out(c, "BLINZEL…", 540, 1730, 100 * pop_in(u, op), WHITE, sw=14))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[12] + 0.0, 0.35)],
                cam=dict(z=1.35 - 0.35 * eo(prog(u, si - 0.2, si + 0.6)), fx=lerp(420, 540, eo(prog(u, si - 0.2, si + 0.6))), fy=lerp(1250, 1050, eo(prog(u, si - 0.2, si + 0.6)))))


def S13(t, u, d):
    w, top, ui = [], [], []
    hg = F(13, 0.45)
    w.append(lambda c: street_bg(c, u * 80 if u < hg else hg * 80))
    rk = eo(prog(u, 0, hg))
    p = bob(x=lerp(-80, 440, rk), s=0.85, look=(1, -0.2), mouth="grin", ma=1.2, es=1.2, arm_l=-1.4, arm_r=1.4)
    if u < hg:
        walk(p, u, 24, 0.7)
    L = lena(x=700, s=0.9, look=(-1, 0), mouth="o", ma=0.8, mirror=True, es=1.3)
    if u > hg:
        sq = 1 + 0.04 * math.sin((u - hg) * 10)
        p.update(arm_r=2.8, arm_l=-0.4, happy=True, sx=sq, x=470)
        L.update(arm_r=2.8, arm_l=-0.4, happy=True, mouth="grin", x=650, sx=sq)
    w.append(lambda c: draw_bob(c, L))
    w.append(lambda c: draw_bob(c, p))
    if u < hg:
        ui.append(lambda c: speed_lines(c, p["x"] - 150, 1200, -1, 0.8, 5, t))
        ui.append(lambda c: dust(c, t, ST[13] + 0.1, 200, FLOOR))
        LAB.append(lambda c: wobble_text(c, "LENAAA!", 540, 1730, 130 * eback(prog(u, 0.05, 0.3)), YEL, t, sw=16))
    else:
        ui.append(lambda c: hearts_burst(c, t, ST[13] + hg, 560, 950, 12))
        LAB.append(lambda c: wobble_text(c, "KNUDDEL!", 540, 1730, 140 * eback(prog(u, hg, hg + 0.25)), PINK, t, sw=18))
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.0 + 0.18 * eio(prog(u, hg - 0.2, hg + 0.4)), fx=lerp(480, 560, eio(prog(u, hg - 0.2, hg + 0.4))), fy=lerp(1000, 1050, eio(prog(u, hg - 0.2, hg + 0.4)))))


def S14(t, u, d):
    w, top, ui = [], [], []
    sh = F(14, 0.5)
    w.append(lambda c: (sky(c, rgb("FF8C5A"), rgb("FFD59A")), ground(c, rgb("7BBF5A"))))
    w.append(lambda c: (c.new_path(), c.arc(540, FLOOR - 40, 260, math.pi, 2 * math.pi), c.set_source_rgb(*rgb("FFE14D")), c.fill()))
    p = bob(x=400, s=0.85, look=(0.3, -0.5), mouth="grin", ma=1.0, happy=True, arm_l=-2.5, arm_r=0.8, blush=0.4)
    L = lena(x=680, s=0.9, look=(-0.3, -0.5), mouth="grin", ma=1.0, happy=True, mirror=True, arm_l=-0.8, arm_r=2.5, blush=0.4)
    w.append(lambda c: draw_bob(c, L)); w.append(lambda c: draw_bob(c, p))
    ui.append(lambda c: heart(c, 540, 820 + 15 * math.sin(t * 4), 0.9 + 0.08 * math.sin(t * 8), PINK))
    ui.append(lambda c: [sparkle(c, 540 + 330 * math.cos(t * 1.2 + k * 1.26), 900 + 220 * math.sin(t * 1.2 + k * 1.26), 20) for k in range(5)])
    if u > sh:
        ui.append(lambda c: stamp(c, 540, 1100, "ZUHAUSE ♥", prog(u, sh, sh + 0.3), RED, -0.08, 80))
    LAB.append(lambda c: wobble_text(c, "DAS SCHÖNSTE LAND!", 540, 1730, 90 * eback(prog(u, 0.1, 0.35)), YEL, t, sw=16))
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.0 + 0.1 * eio(prog(u, 0, d)), fx=540, fy=lerp(1050, 1000, prog(u, 0, d))))


def S15(t, u, d):
    w, top, ui = [], [], []
    ri = F(15, 0.45)
    w.append(lambda c: bedroom(c, t, 0.15, False, 0.6))
    p = bob(x=410, y=FLOOR - 240, s=0.6, sit=1.0, look=(0, 0), mouth="smile", ma=0.5, blink=0.1)
    if u > ri:
        p.update(look=(1, 0.3), blink=1.0, mouth="o", ma=0.8, es=1.4, arm_r=1.8)
    bed_bob(w, 360, t, p)
    w.append(lambda c: (rrect(c, 690, FLOOR - 260, 200, 260, 10), fill_out(c, rgb("9A6A3E"), 8)))
    buzz = 10 * math.sin(u * 70) if u > ri else 0
    top.append(lambda c: small_phone(c, 790 + buzz, FLOOR - 330, 1.1, 0.1 * math.sin(u * 50) * (u > ri), 1.0 if u > ri else 0.2))
    if u > ri:
        ui.append(lambda c: [text_out(c, "RING!", 790 + (k * 2 - 1) * 170, 940 - 30 * abs(math.sin(u * 8 + k)), 64, YEL, sw=10) for k in range(2)])
        LAB.append(lambda c: wobble_text(c, "RIIING!", 540 + 6 * math.sin(t * 40), 1730, 130 * eback(prog(u, ri, ri + 0.25)), YEL, t, sw=16))
    else:
        ui.append(lambda c: [text_out(c, "zZ", 520 + 30 * k, 1000 - 60 * ((u + k * 0.5) % 1.5), 50, WHITE, 0.7, sw=6) for k in range(2)])
        LAB.append(lambda c: text_out(c, "AM NÄCHSTEN MORGEN…", 540, 1730, 86 * pop_in(u, 0.05), WHITE, sw=14))
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.0 + 0.2 * eio(prog(u, ri - 0.2, ri + 0.4)), fx=lerp(540, 680, eio(prog(u, ri - 0.2, ri + 0.4))), fy=lerp(1050, 1150, eio(prog(u, ri - 0.2, ri + 0.4)))))


def S16(t, u, d):
    w, top, ui = [], [], []
    q, ka = F(16, 0.1), F(16, 0.6)
    w.append(lambda c: desert_bg(c, t))
    L = lena(x=610, y=FLOOR - 240, s=0.65, sit=1.0, look=(-0.6, 0), mouth="o", ma=0.8, es=1.4, brow=0.7, arm_r=2.3, mirror=False)
    if u > ka:
        L.update(mouth="o", ma=1.6, es=1.8, brow=0.9, look=(-1, -0.2), arm_l=-2.5)
    w.append(lambda c: bed(c, 560))
    w.append(lambda c: draw_bob(c, L))
    w.append(lambda c: blanket(c, 560))
    hx, hy = head_pos(L)
    top.append(lambda c: small_phone(c, hx + 95, hy + 10, 0.8, 0.2, 1.0))
    ck = eo(prog(u, ka - 0.8, ka))
    lick = abs(math.sin((u - ka) * 7)) if u > ka else 0
    w.append(lambda c: camel(c, lerp(-300, 60, ck), FLOOR + 40, 0.95, t, lick, chew=abs(math.sin(u * 6))))
    if u > q:
        ui.append(lambda c: say(c, 600, 720, ["Bob… warum steht", "ein KAMEL hier?!"], pop_in(u, q, 0.3), (0.1, 1), size=56, col=rgb("FFF3B0")))
    if u > ka:
        ui.append(lambda c: text_out(c, "SCHLABBER!", 420, 960, 70 * pop_in(u, ka), PINK, sw=10))
        LAB.append(lambda c: wobble_text(c, "JETZT LENA?!", 540 + 6 * math.sin(t * 40), 1730, 130 * eback(prog(u, ka, ka + 0.25)), RED, t, sw=18))
    else:
        LAB.append(lambda c: text_out(c, "*flüster*", 540, 1730, 100 * pop_in(u, 0.05), WHITE, sw=14))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[16] + ka, 0.18, (1, 0.9, 0.6))],
                cam=dict(z=1.05 + 0.15 * eio(prog(u, ka - 0.3, ka + 0.3)) + 0.02 * math.sin(u * 35) * (u > ka), fx=lerp(540, 480, prog(u, 0, d)), fy=lerp(1050, 980, prog(u, 0, d))))


def S17(t, u, d):
    w, top, ui = [], [], []
    schreib = F(17, 0.55)
    folge = F(17, 0.85)
    w.append(lambda c: japan_bg(c, t))
    p = bob(x=540, s=0.9, mouth="grin", ma=1.0, happy=True, arm_l=-2.4, arm_r=2.4)
    w.append(lambda c: draw_bob(c, p))
    kq = prog(u, 0, 0.3)

    def endcard(c):
        c.set_source_rgba(0.04, 0.04, 0.12, 0.72 * kq); c.paint()
        s1 = max(0.001, eback(prog(u, 0.05, 0.35)))
        text_out(c, "Welches Land", 540, 500, 84 * s1, WHITE)
        text_out(c, "würdest DU zuerst", 540, 620, 84 * s1, YEL, sw=20)
        text_out(c, "besuchen?", 540, 740, 84 * s1, WHITE)
        s2 = max(0.001, eback(prog(u, 0.4, 0.7)))
        big_globe(c, 540, 1010, 150 * s2, t * 3, 5 if s2 > 0.9 else 0)
        s3 = max(0.001, eback(prog(u, schreib, schreib + 0.3)))
        text_out(c, "Schreib's in die Kommentare!", 540, 1260, 56 * s3, YEL)
        s4 = max(0.001, eback(prog(u, folge, folge + 0.3)))
        pul = 1 + 0.06 * math.sin(max(0, u - folge - 0.3) * 8)
        c.save(); c.translate(540, 1420); c.scale(s4 * pul, s4 * pul)
        rrect(c, -330, -75, 660, 150, 75); fill_out(c, RED, 8)
        c.restore()
        text_out(c, "+ Folge Bob", 540, 1445, 72 * s4 * pul, WHITE, sw=10)
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.0), post=[endcard])


FNS = [S0, S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16, S17]
IMPACTS += [(FA(0, 0.55), 0.4), (FA(1, 0.45), 0.4), (FA(3, 0.35), 0.4), (FA(4, 0.4), 0.5), (FA(4, 0.72), 0.4),
            (FA(5, 0.25), 0.3), (FA(10, 0.5), 0.6), (FA(11, 0.5), 0.5), (FA(12, 0.62), 0.4), (FA(13, 0.45), 0.4), (FA(16, 0.6), 0.6)]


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
    ctx.restore()
    ctx.save()
    ctx.translate(540 + sx, 960 + sy); ctx.scale(z, z); ctx.translate(-fx, -fy)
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
        os.makedirs("stills22", exist_ok=True)
        for ts in sys.argv[2:]:
            render_png(float(ts), f"stills22/f_{float(ts):05.2f}.png")
    elif sys.argv[1] == "st":
        print(ST, DUR)
    else:
        render_range(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
