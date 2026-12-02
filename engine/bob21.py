#!/usr/bin/env python3
"""Was wäre, wenn deine Hausaufgaben lebendig werden – und zurückschlagen? (>60 s)"""
import sys, os, math, random, subprocess
import cairo
import bob as B
from bob import (W, H, FPS, FLOOR, S, rgb, clamp, lerp, prog, eo, ei, eio, eback, bob, walk, draw_bob,
                 dust, hearts_burst, sparkle, heart, text_out, rrect, fill_out, line, background, head_pos,
                 star, popup, OUT, WHITE, YEL, GOLD, GREEN, GREY, RED, BLUE, PINK, TEAR)
from bob3 import sweat, speed_lines
from bob9 import confetti
from bob12 import lena, vignette
from bob13 import desat, flash
from bob14 import say, pop_in, wobble_text, talk

try:
    from vo21_segments import SEGS
except Exception:
    SEGS = [(i * 3.6, i * 3.6 + 3.4) for i in range(18)]

PADS = [0.45] * 17 + [1.6]
PADS[0] = 0.3; PADS[2] = 0.5; PADS[3] = 0.6; PADS[7] = 0.5; PADS[9] = 0.7; PADS[10] = 0.7; PADS[13] = 0.6; PADS[14] = 0.6; PADS[15] = 0.5; PADS[16] = 0.9
VO_DELAY = 0.05
ST = [0.0]
for (a, b), pd in zip(SEGS, PADS):
    ST.append(round(ST[-1] + (b - a) + pd, 2))
DUR = ST[-1]


def F(i, f):
    return VO_DELAY + f * (SEGS[i][1] - SEGS[i][0])


def FA(i, f):
    return ST[i] + F(i, f)


WALL = rgb("4B6A9B"); WALL_N = rgb("1E2A4A"); WOOD = rgb("9A6A3E"); WOOD2 = rgb("6A4424")
BOOKB = rgb("3D7BE0"); LENA_C = rgb("F5C542"); PAPER = rgb("FFFDF2"); PENC = rgb("F6C445")
ATLAS = rgb("3FAE6A"); DICT = rgb("C8443F"); CALC = rgb("5A6070")


# ------------------------------------------------------------------ props
def bedroom(ctx, t, night=1.0, moon=True, sunrise=0.0):
    wc = tuple(lerp(a, b, night) for a, b in zip(WALL, WALL_N))
    ctx.new_path(); ctx.rectangle(-700, -700, W + 1400, FLOOR + 700); ctx.set_source_rgb(*wc); ctx.fill()
    for i in range(-6, 16):
        ctx.rectangle(i * 110, -700, 55, FLOOR + 700); ctx.set_source_rgba(1, 1, 1, 0.035); ctx.fill()
    # window
    rrect(ctx, 610, 560, 330, 380, 12); fill_out(ctx, WOOD2, 10)
    sky = tuple(lerp(a, b, night) for a, b in zip(rgb("9fd0ff"), rgb("0b1030")))
    if sunrise > 0:
        sky = tuple(lerp(a, b, sunrise) for a, b in zip(sky, rgb("FFB46B")))
    ctx.rectangle(630, 580, 290, 340); ctx.set_source_rgb(*sky); ctx.fill()
    if moon and night > 0.5 and sunrise < 0.5:
        ctx.new_path(); ctx.arc(840, 670, 46, 0, 2 * math.pi); ctx.set_source_rgb(*rgb("FFF4C2")); ctx.fill()
        ctx.new_path(); ctx.arc(822, 655, 40, 0, 2 * math.pi); ctx.set_source_rgb(*sky); ctx.fill()
        for k in range(5):
            star(ctx, 660 + k * 55, 620 + (k * 37) % 120 + 90, 8, t + k, WHITE, 0.6 + 0.4 * math.sin(t * 3 + k))
    if sunrise > 0:
        ctx.new_path(); ctx.arc(775, 940 - 180 * sunrise, 60, 0, 2 * math.pi); fill_out(ctx, YEL, 6)
    line(ctx, [(775, 580), (775, 920)], 10, WOOD2); line(ctx, [(630, 750), (920, 750)], 10, WOOD2)
    # poster
    ctx.save(); ctx.translate(250, 700); ctx.rotate(-0.06)
    rrect(ctx, -120, -150, 240, 300, 8); fill_out(ctx, rgb("FF8C5A"), 7)
    star(ctx, 0, -30, 70, 0.3, YEL); text_out(ctx, "BOB", 0, 110, 52, WHITE, sw=6)
    ctx.restore()
    # floor
    ctx.rectangle(-700, FLOOR, W + 1400, H); ctx.set_source_rgb(*rgb("7A5236")); ctx.fill()
    for i in range(-6, 16):
        line(ctx, [(-700, FLOOR + 60 + i * 70), (W + 700, FLOOR + 60 + i * 70)], 4, rgb("5E3D27"))
    line(ctx, [(-700, FLOOR), (W + 700, FLOOR)], 6, OUT)
    if night > 0:
        ctx.new_path(); ctx.rectangle(-700, -700, W + 1400, H + 1400); ctx.set_source_rgba(0.02, 0.02, 0.1, 0.35 * night); ctx.fill()


def bed(ctx, x=300, w=560, blanket=True, shake=0.0):
    ctx.save(); ctx.translate(shake, 0)
    rrect(ctx, x - w / 2 - 20, FLOOR - 520, 50, 520, 14); fill_out(ctx, WOOD, 8)
    rrect(ctx, x - w / 2, FLOOR - 300, w, 150, 16); fill_out(ctx, WOOD, 8)
    for lx in (x - w / 2 + 10, x + w / 2 - 40):
        rrect(ctx, lx, FLOOR - 160, 30, 160, 6); fill_out(ctx, WOOD2, 6)
    rrect(ctx, x - w / 2 + 10, FLOOR - 360, w - 20, 80, 30); fill_out(ctx, WHITE, 7)
    rrect(ctx, x - w / 2 + 30, FLOOR - 420, 150, 80, 35); fill_out(ctx, rgb("E8F0FF"), 6)
    ctx.restore()


def blanket(ctx, x=300, w=560, shake=0.0):
    ctx.save(); ctx.translate(shake, 0)
    ctx.new_path(); ctx.move_to(x - w / 2 + 120, FLOOR - 300)
    ctx.curve_to(x - w / 2 + 120, FLOOR - 470, x + w / 2 - 10, FLOOR - 430, x + w / 2 + 10, FLOOR - 360)
    ctx.line_to(x + w / 2 + 10, FLOOR - 230); ctx.line_to(x - w / 2 + 120, FLOOR - 230); ctx.close_path()
    fill_out(ctx, rgb("5BB6A0"), 8)
    for k in range(3):
        line(ctx, [(x - w / 2 + 200 + k * 110, FLOOR - 420 + k * 10), (x - w / 2 + 180 + k * 110, FLOOR - 240)], 5, rgb("3E8C7A"))
    ctx.restore()


def pencil(ctx, x, y, L, ang, w=26, col=PENC):
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang)
    ctx.new_path(); ctx.rectangle(-w / 2, 0, w, L * 0.72); fill_out(ctx, col, 5)
    ctx.new_path(); ctx.move_to(-w / 2, L * 0.72); ctx.line_to(0, L); ctx.line_to(w / 2, L * 0.72); ctx.close_path(); fill_out(ctx, rgb("F2D2A9"), 5)
    ctx.new_path(); ctx.move_to(-w / 6, L * 0.9); ctx.line_to(0, L); ctx.line_to(w / 6, L * 0.9); ctx.close_path(); ctx.set_source_rgb(*OUT); ctx.fill()
    ctx.new_path(); ctx.rectangle(-w / 2, -14, w, 14); fill_out(ctx, PINK, 4)
    ctx.restore()


def hw_book(ctx, x, y, s, t, open_=0.6, look=(0, 0), angry=1.0, sad=0.0, teeth=1.0, col=BOOKB, corner=0.0,
            glow=0.0, label="MATHE", eyes=1.0, mirror=False, rot=0.0, tears=0.0, happy=False, pages_gold=0.0, title_a=1.0):
    """living homework book. (x, y) = bottom center of the lower cover; opens like a jaw."""
    if s <= 0.01:
        return
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * (-1 if mirror else 1), s)
    ctx.push_group()
    if glow > 0:
        g = cairo.RadialGradient(0, -150, 20, 0, -150, 420)
        g.add_color_stop_rgba(0, 1, 0.85, 0.3, 0.6 * glow); g.add_color_stop_rgba(1, 1, 0.85, 0.3, 0)
        ctx.new_path(); ctx.arc(0, -150, 420, 0, 2 * math.pi); ctx.set_source(g); ctx.fill()
    ang = -0.9 * open_
    # lower cover + pages
    rrect(ctx, -200, -60, 400, 60, 14); fill_out(ctx, col, 8)
    pg = tuple(lerp(a, b, pages_gold) for a, b in zip(PAPER, rgb("FFE27A")))
    rrect(ctx, -185, -90, 370, 40, 8); fill_out(ctx, pg, 6)
    # mouth interior
    ctx.save()
    ctx.translate(-200, -80)
    ctx.new_path(); ctx.move_to(0, 0); ctx.line_to(400, 0)
    ctx.line_to(400 * math.cos(ang), 400 * math.sin(ang)); ctx.close_path()
    ctx.set_source_rgb(*rgb("5a1020")); ctx.fill()
    # tongue
    if open_ > 0.25:
        ctx.save(); ctx.translate(260, -10 - 30 * open_); ctx.scale(1, 0.45)
        ctx.new_path(); ctx.arc(0, 0, 70, 0, 2 * math.pi); ctx.set_source_rgb(*rgb("E86A7A")); ctx.fill(); ctx.restore()
    # pencil teeth lower
    if teeth > 0:
        for k in range(5):
            px = 60 + k * 70
            pencil(ctx, px, 8, -70 * teeth, 0, 22, (PENC, rgb("6EC6FF"), PENC, rgb("FF7AA8"), PENC)[k])
    ctx.restore()
    # upper cover (rotated jaw)
    ctx.save(); ctx.translate(-200, -80); ctx.rotate(ang)
    if teeth > 0:
        for k in range(5):
            px = 60 + k * 70
            pencil(ctx, px, 10, 70 * teeth, 0, 22, (rgb("9CFF8A"), PENC, rgb("B59BFF"), PENC, rgb("FFB36B"))[k])
    rrect(ctx, -6, -40, 412, 40, 8); fill_out(ctx, pg, 6)
    for k in range(3):
        line(ctx, [(30, -12 - k * 8), (380, -12 - k * 8)], 2, rgb("9ab0d0"))
    rrect(ctx, -14, -100, 428, 64, 14); fill_out(ctx, col, 8)
    if label and title_a > 0:
        ctx.save(); ctx.translate(200, -58); ctx.scale(-1 if mirror else 1, 1)
        text_out(ctx, label, 0, 14, 40, WHITE, title_a, sw=6)
        ctx.restore()
    # eyes on top of upper cover
    if eyes > 0:
        for ex in (120, 280):
            ctx.save(); ctx.translate(ex, -125)
            if happy:
                ctx.new_path(); ctx.arc(0, 18, 34, math.pi * 1.15, math.pi * 1.85); ctx.set_source_rgb(*OUT); ctx.set_line_width(13); ctx.stroke()
            else:
                ctx.scale(eyes, eyes)
                ctx.new_path(); ctx.arc(0, 0, 44, 0, 2 * math.pi); fill_out(ctx, WHITE, 9)
                lx, ly = look
                ctx.new_path(); ctx.arc(lx * 18, ly * 18, 15, 0, 2 * math.pi); ctx.set_source_rgb(*OUT); ctx.fill()
                ctx.new_path(); ctx.arc(lx * 18 - 5, ly * 18 - 5, 5, 0, 2 * math.pi); ctx.set_source_rgb(*WHITE); ctx.fill()
            ctx.restore()
            if not happy:
                sg = -1 if ex < 200 else 1
                if angry > 0:
                    line(ctx, [(ex - 40 * sg * -1 - 0, -185 + 0), (ex + 40 * sg * -1, -185 + 26 * angry)], 12)
                if sad > 0:
                    line(ctx, [(ex - 40 * sg * -1, -180 + 22 * sad), (ex + 40 * sg * -1, -190)], 12)
            if tears > 0:
                for kk in range(2):
                    ph = (t * 1.3 + kk / 2) % 1
                    ctx.save(); ctx.translate(ex + (-30 if ex < 200 else 30) * ph, -100 + ph * 130); ctx.scale(1, 1.3)
                    ctx.new_path(); ctx.arc(0, 0, 11, 0, 2 * math.pi); ctx.restore()
                    ctx.set_source_rgba(*TEAR, tears * (1 - ph)); ctx.fill()
    ctx.restore()
    # torn corner
    if corner > 0:
        ctx.save(); ctx.translate(-200, -80); ctx.rotate(ang)
        ctx.new_path(); ctx.move_to(330 + 70 * (1 - corner), -100); ctx.line_to(420, -100); ctx.line_to(420, -100 + 110 * corner)
        ctx.close_path(); ctx.set_operator(cairo.OPERATOR_CLEAR); ctx.fill(); ctx.set_operator(cairo.OPERATOR_OVER)
        ctx.restore()
    ctx.pop_group_to_source(); ctx.paint()
    if corner > 0:
        ctx.save(); ctx.translate(-200, -80); ctx.rotate(ang)
        line(ctx, [(330 + 70 * (1 - corner), -100), (360, -75), (385, -60), (420, -100 + 110 * corner)], 6)
        ctx.restore()
    ctx.restore()


wcur = [rgb("1E2A4A")]


def paper_plane(ctx, x, y, s, ang, txt="7×8"):
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s)
    ctx.new_path(); ctx.move_to(80, 0); ctx.line_to(-70, -45); ctx.line_to(-40, 0); ctx.line_to(-70, 45); ctx.close_path(); fill_out(ctx, WHITE, 6)
    line(ctx, [(80, 0), (-40, 0)], 4)
    ctx.restore()
    text_out(ctx, txt, x, y - 55 * s, 40 * s, RED, sw=6)


def ruler(ctx, x, y, s, t, jaw=0.0, mirror=False):
    ctx.save(); ctx.translate(x, y); ctx.scale(s * (-1 if mirror else 1), s)
    # lower piece
    rrect(ctx, -200, -40, 400, 40, 6); fill_out(ctx, YEL, 6)
    ctx.save(); ctx.translate(-200, -40); ctx.rotate(-0.6 * jaw)
    rrect(ctx, 0, -40, 400, 40, 6); fill_out(ctx, YEL, 6)
    for k in range(13):
        line(ctx, [(20 + k * 29, 0), (20 + k * 29, -14 if k % 2 else -24)], 4)
    for k in range(6):
        ctx.new_path(); ctx.move_to(250 + k * 25, 0); ctx.line_to(262 + k * 25, 20); ctx.line_to(274 + k * 25, 0); ctx.close_path(); fill_out(ctx, WHITE, 3)
    ctx.new_path(); ctx.arc(330, -22, 13, 0, 2 * math.pi); fill_out(ctx, WHITE, 4)
    ctx.new_path(); ctx.arc(334, -22, 5, 0, 2 * math.pi); ctx.set_source_rgb(*OUT); ctx.fill()
    line(ctx, [(312, -44), (350, -34)], 7)
    ctx.restore()
    ctx.restore()


def atlas(ctx, x, y, s, t, k=1.0, look=(0, 0), yell=0.0):
    if k <= 0.01:
        return
    ctx.save(); ctx.translate(x, y); ctx.scale(s * k, s * k)
    rrect(ctx, -120, -320, 240, 320, 14); fill_out(ctx, ATLAS, 8)
    ctx.new_path(); ctx.arc(0, -190, 70, 0, 2 * math.pi); fill_out(ctx, rgb("6EC6FF"), 6)
    ctx.new_path(); ctx.move_to(-40, -230); ctx.curve_to(-10, -250, 20, -200, -5, -180); ctx.curve_to(-30, -170, -50, -200, -40, -230); ctx.set_source_rgb(*rgb("3DDC84")); ctx.fill()
    _face(ctx, 0, -70, look, yell)
    text_out(ctx, "ATLAS", 0, -275, 34, WHITE, sw=5)
    ctx.restore()


def dictionary(ctx, x, y, s, t, k=1.0, look=(0, 0), yell=0.0):
    if k <= 0.01:
        return
    ctx.save(); ctx.translate(x, y); ctx.scale(s * k, s * k)
    rrect(ctx, -150, -260, 300, 260, 16); fill_out(ctx, DICT, 8)
    rrect(ctx, -150, -260, 60, 260, 12); fill_out(ctx, rgb("8E2A27"), 6)
    text_out(ctx, "A-Z", 30, -195, 60, YEL, sw=6)
    _face(ctx, 30, -90, look, yell)
    ctx.restore()


def calculator(ctx, x, y, s, t, k=1.0, look=(0, 0), yell=0.0, screen="0"):
    if k <= 0.01:
        return
    ctx.save(); ctx.translate(x, y); ctx.scale(s * k, s * k)
    rrect(ctx, -110, -330, 220, 330, 24); fill_out(ctx, CALC, 8)
    rrect(ctx, -85, -305, 170, 90, 10); fill_out(ctx, rgb("B8E0A0"), 5)
    # eyes in the screen
    for ex in (-35, 35):
        ctx.new_path(); ctx.arc(ex, -260, 20, 0, 2 * math.pi); fill_out(ctx, WHITE, 4)
        ctx.new_path(); ctx.arc(ex + look[0] * 8, -260 + look[1] * 8, 8, 0, 2 * math.pi); ctx.set_source_rgb(*OUT); ctx.fill()
    for r_ in range(3):
        for c_ in range(3):
            rrect(ctx, -80 + c_ * 58, -190 + r_ * 50, 44, 36, 8); fill_out(ctx, rgb("9aa0b5") if (r_ + c_) % 2 else rgb("FF8C5A"), 4)
    if yell > 0:
        ctx.save(); ctx.translate(0, -30); ctx.scale(1, yell)
        ctx.new_path(); ctx.arc(0, 0, 30, 0, 2 * math.pi); ctx.set_source_rgb(*OUT); ctx.fill(); ctx.restore()
    else:
        line(ctx, [(-25, -30), (25, -30)], 9)
    ctx.restore()


def _face(ctx, x, y, look, yell):
    for ex in (-40, 40):
        ctx.new_path(); ctx.arc(x + ex, y - 30, 24, 0, 2 * math.pi); fill_out(ctx, WHITE, 5)
        ctx.new_path(); ctx.arc(x + ex + look[0] * 9, y - 30 + look[1] * 9, 9, 0, 2 * math.pi); ctx.set_source_rgb(*OUT); ctx.fill()
    if yell > 0:
        ctx.save(); ctx.translate(x, y + 25); ctx.scale(1, yell)
        ctx.new_path(); ctx.arc(0, 0, 28, 0, 2 * math.pi); ctx.set_source_rgb(*OUT); ctx.fill(); ctx.restore()
    else:
        line(ctx, [(x - 25, y + 25), (x + 25, y + 25)], 8)


def eraser(ctx, x, y, s, rot=0.0):
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s)
    rrect(ctx, -110, -55, 220, 110, 22); fill_out(ctx, PINK, 8)
    rrect(ctx, -110, -55, 90, 110, 18); fill_out(ctx, rgb("4A90E2"), 7)
    ctx.restore()


def crumbs(ctx, t, t0, x, y, n=10):
    d = t - t0
    if d < 0:
        return
    r = random.Random(int(t0 * 100))
    for k in range(n):
        vx = r.uniform(-300, 300); vy = r.uniform(-500, -200)
        px = x + vx * d; py = y + vy * d + 900 * d * d
        if py > FLOOR:
            continue
        ctx.new_path(); ctx.arc(px, py, r.uniform(6, 11), 0, 2 * math.pi); ctx.set_source_rgb(*PINK); ctx.fill()


def school_desk(ctx, x, lamp=1.0, papers=0):
    rrect(ctx, x - 300, FLOOR - 360, 600, 36, 10); fill_out(ctx, WOOD, 8)
    for lx in (x - 270, x + 240):
        rrect(ctx, lx, FLOOR - 325, 30, 325, 6); fill_out(ctx, WOOD2, 6)
    rrect(ctx, x + 60, FLOOR - 325, 200, 160, 8); fill_out(ctx, WOOD, 6)
    if lamp > 0:
        line(ctx, [(x + 230, FLOOR - 360), (x + 210, FLOOR - 560), (x + 120, FLOOR - 620)], 14, rgb("5a5a6a"))
        ctx.new_path(); ctx.move_to(x + 60, FLOOR - 600); ctx.line_to(x + 170, FLOOR - 680); ctx.line_to(x + 200, FLOOR - 600); ctx.close_path(); fill_out(ctx, rgb("4A90E2"), 7)
        g = cairo.RadialGradient(x + 60, FLOOR - 400, 20, x + 60, FLOOR - 400, 360)
        g.add_color_stop_rgba(0, 1, 0.95, 0.6, 0.45 * lamp); g.add_color_stop_rgba(1, 1, 0.95, 0.6, 0)
        ctx.new_path(); ctx.arc(x + 60, FLOOR - 400, 360, 0, 2 * math.pi); ctx.set_source(g); ctx.fill()


def wall_clock(ctx, x, y, t, speed=1.0):
    ctx.new_path(); ctx.arc(x, y, 80, 0, 2 * math.pi); fill_out(ctx, WHITE, 8)
    for k in range(12):
        an = k * math.pi / 6
        line(ctx, [(x + 62 * math.cos(an), y + 62 * math.sin(an)), (x + 72 * math.cos(an), y + 72 * math.sin(an))], 4)
    a1 = t * speed; a2 = t * speed / 12
    line(ctx, [(x, y), (x + 60 * math.sin(a1), y - 60 * math.cos(a1))], 6)
    line(ctx, [(x, y), (x + 40 * math.sin(a2), y - 40 * math.cos(a2))], 9)


def check(ctx, x, y, s, col=GREEN, a=1.0):
    line(ctx, [(x - 30 * s, y), (x - 8 * s, y + 24 * s), (x + 36 * s, y - 30 * s)], 16 * s, OUT, a)
    line(ctx, [(x - 30 * s, y), (x - 8 * s, y + 24 * s), (x + 36 * s, y - 30 * s)], 9 * s, col, a)


def classroom(ctx, t):
    ctx.new_path(); ctx.rectangle(-700, -700, W + 1400, FLOOR + 700); ctx.set_source_rgb(*rgb("E9D8A6")); ctx.fill()
    for i in range(-6, 16):
        ctx.rectangle(i * 110, -700, 55, FLOOR + 700); ctx.set_source_rgba(1, 1, 1, 0.08); ctx.fill()
    rrect(ctx, 90, 660, 900, 360, 10); fill_out(ctx, rgb("2f5d50"), 14, rgb("8B5A3C"))
    text_out(ctx, "HAUSAUFGABEN", 540, 770, 70, WHITE, 0.85, sw=1)
    text_out(ctx, "3x + 7 = 22", 540, 870, 60, WHITE, 0.7, sw=1)
    text_out(ctx, "x = 5", 540, 960, 60, YEL, 0.8, sw=1)
    ctx.rectangle(-700, FLOOR, W + 1400, H); ctx.set_source_rgb(*rgb("9a7a5a")); ctx.fill()
    line(ctx, [(-700, FLOOR), (W + 700, FLOOR)], 6, OUT)


def teacher_desk(ctx, x):
    rrect(ctx, x - 260, FLOOR - 330, 520, 330, 12); fill_out(ctx, WOOD, 8)
    rrect(ctx, x - 280, FLOOR - 350, 560, 34, 10); fill_out(ctx, WOOD2, 7)
    for k in range(3):
        rrect(ctx, x - 200 + k * 30, FLOOR - 380 - k * 18, 200, 22, 4); fill_out(ctx, PAPER, 4)


def stamp_one(ctx, x, y, k, t):
    if k <= 0:
        return
    s = 1.8 - 0.8 * eback(k)
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.2); ctx.scale(s, s)
    ctx.new_path(); ctx.arc(0, 0, 90, 0, 2 * math.pi); ctx.set_source_rgba(*RED, 0.15); ctx.fill_preserve()
    ctx.set_source_rgb(*RED); ctx.set_line_width(10); ctx.stroke()
    text_out(ctx, "1", 0, 45, 140, RED, sw=1)
    ctx.restore()


def backpack(ctx, x, y, s=1.0):
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s)
    rrect(ctx, -110, -230, 220, 230, 50); fill_out(ctx, rgb("B59BFF"), 8)
    rrect(ctx, -80, -110, 160, 90, 24); fill_out(ctx, rgb("8F6FE0"), 6)
    ctx.restore()


# ------------------------------------------------------------------ captions
CAPTIONS_RAW = [
    "Was wäre, wenn deine *Hausaufgaben* *lebendig* werden – und *zurückschlagen?*",
    "Bob schiebt sein *Mathe-Heft* zum *hundertsten* Mal unters Bett.",
    "Doch um *Mitternacht* raschelt es… und das Heft *öffnet* *die* *Augen.*",
    "Es hat *Zähne* *aus* *Bleistiften* und brüllt: *„Du* *hast* *mich* *vergessen!“*",
    "Das Heft springt aufs Bett und schießt *Rechenaufgaben* wie *Papierflieger!*",
    "Bob *flieht* – das *Lineal* schnappt nach seinen Füßen!",
    "Plötzlich wachen *Atlas,* *Wörterbuch* und *Taschenrechner* auf.",
    "Sie *umzingeln* Bob: *„Lös* *uns!* *Lös* *uns!“*",
    "Bob schnappt sich einen *Radiergummi* und radiert eine *Ecke* *weg.*",
    "Das Heft *wimmert* leise… und Bob *hält* *inne.*",
    "„Du willst gar nicht *kämpfen.* Du willst nur *gelöst* *werden.“*",
    "Bob setzt sich hin und rechnet *die* *ganze* *Nacht.*",
    "Mit jeder Lösung *leuchtet* eine Seite *golden* auf.",
    "Bei der letzten Aufgabe fliegen alle Bücher *jubelnd* durchs Zimmer!",
    "Am Morgen gibt Bob stolz sein Heft ab – *eine* *glatte* *Eins!*",
    "Doch dann zieht *Lena* *ihr* *Heft* aus der Tasche…",
    "…und es *knurrt* – mit *riesigen* *Bleistiftzähnen!*",
]
CAPTIONS = [(ST[i], ST[i + 1], txt) for i, txt in enumerate(CAPTIONS_RAW)]
IMPACTS = []
LAB = []


def chomp(u, sp=9):
    return 0.35 + 0.45 * abs(math.sin(u * sp))


# ------------------------------------------------------------------ scenes
def S0(t, u, d):
    w, top, ui = [], [], []
    a1 = F(0, 0.62)
    wcur[0] = WALL_N
    w.append(lambda c: bedroom(c, t, 1.0))
    bk = eback(prog(u, 0.05, 0.5))
    p = bob(x=260 + 12 * math.sin(u * 40) * (u > a1), y=FLOOR + 40, s=0.72, look=(1, -0.5), mouth="o", ma=1.4, es=1.6, brow=0.9,
            arm_l=-2.5 - 0.2 * math.sin(u * 30), arm_r=2.5 + 0.2 * math.sin(u * 30))
    w.append(lambda c: hw_book(c, 680, 1330 + 20 * math.sin(u * 5), 1.15 * bk, t, chomp(u, 7) + 0.3 * (u > a1), (-0.8, 0.3), 1.0, mirror=False))
    top.append(lambda c: draw_bob(c, p))
    if u > a1:
        ui.append(lambda c: [paper_plane(c, 540 + (300 + 700 * ((u * 0.8 + k * 0.25) % 1)) * math.cos(k * 1.7), 760 + (200 + 500 * ((u * 0.8 + k * 0.25) % 1)) * math.sin(k * 1.7), 0.8, k * 1.7, ("7×8", "√81", "3x=?", "12:4")[k % 4]) for k in range(6)])
        LAB.append(lambda c: wobble_text(c, "SCHLAGEN ZURÜCK!", 540, 1730, 100 * eback(prog(u, a1, a1 + 0.25)), RED, t, sw=16))
    else:
        LAB.append(lambda c: wobble_text(c, "HAUSAUFGABEN", 540, 1730, 110 * eback(prog(u, 0.1, 0.4)), YEL, t, sw=16))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[0] + a1, 0.18, (1, 0.6, 0.6))],
                cam=dict(z=1.25 - 0.2 * eo(prog(u, 0, 1.0)) + 0.08 * eo(prog(u, a1, d)), fx=540, fy=1000, rot=0.02 * math.sin(u * 9) * (u > a1)))


def S1(t, u, d):
    w, top, ui = [], [], []
    sh = F(1, 0.35)
    wcur[0] = WALL
    w.append(lambda c: bedroom(c, t, 0.35))
    w.append(lambda c: bed(c, 360))
    w.append(lambda c: blanket(c, 360))
    k = eo(prog(u, sh, sh + 0.6))
    bx = lerp(760, 380, k); by = lerp(FLOOR - 330, FLOOR - 20, k)
    p = bob(x=880 - 120 * k, s=0.85, look=(-1, 0.4), mouth="smile", ma=0.6, es=0.8, brow=-0.3, arm_l=lerp(-1.4, -1.9, k), arm_r=0.3)
    w.append(lambda c: draw_bob(c, p))
    w.append(lambda c: hw_book(c, bx, by, 0.45, t, 0.0, (0, 0), 0, teeth=0, eyes=0))
    # under-bed shadow covers book when shoved in
    if k > 0.9:
        w.append(lambda c: (c.new_path(), c.rectangle(80, FLOOR - 150, 560, 150), c.set_source_rgba(0, 0, 0, 0.55), c.fill()))
    # pile of stuff under bed
    ui.append(lambda c: text_out(c, "×100", 760, 820 + 10 * math.sin(t * 4), 110 * pop_in(u, 0.2), YEL, sw=14))
    if u > sh + 0.6:
        LAB.append(lambda c: wobble_text(c, "SPÄTER… 😴" if False else "SPÄTER…", 540, 1730, 120 * eback(prog(u, sh + 0.6, sh + 0.85)), WHITE, t, sw=16))
    else:
        LAB.append(lambda c: wobble_text(c, "KEINE LUST!", 540, 1730, 110 * eback(prog(u, 0.05, 0.3)), YEL, t, sw=16))
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.0 + 0.08 * eio(prog(u, 0, d)), fx=lerp(600, 480, prog(u, 0, d)), fy=1000))


def S2(t, u, d):
    w, top, ui = [], [], []
    ra, ey = F(2, 0.15), F(2, 0.66)
    wcur[0] = WALL_N
    sh = 6 * math.sin(u * 50) * (ra < u < ey)
    w.append(lambda c: bedroom(c, t, 1.0))
    w.append(lambda c: bed(c, 420, shake=sh))
    p = bob(x=470 + sh, y=FLOOR - 240, s=0.55, look=(0, 0), mouth="line", ma=0.5, es=1.0, blink=0.1 if u < ey else 1.0, sit=1.0)
    if u > ey:
        p.update(look=(-0.3, 0.8), mouth="o", ma=0.8, es=1.6, brow=0.9, blink=1.0)
    w.append(lambda c: draw_bob(c, p))
    w.append(lambda c: blanket(c, 420, shake=sh))
    w.append(lambda c: (c.new_path(), c.rectangle(140, FLOOR - 150, 560, 150), c.set_source_rgba(0, 0, 0, 0.7), c.fill()))
    if u > ey:
        ek = eback(prog(u, ey, ey + 0.3))
        def eyes_(c):
            for ex in (330, 420):
                c.new_path(); c.save(); c.translate(ex, FLOOR - 70); c.scale(1, ek); c.arc(0, 0, 26, 0, 2 * math.pi); c.restore()
                fill_out(c, rgb("FFE66D"), 4)
                c.new_path(); c.arc(ex + 4, FLOOR - 70, 9 * ek, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
        w.append(eyes_)
    if u < ey:
        ui.append(lambda c: [text_out(c, "zZ", 560 + 30 * k, 980 - 60 * ((u + k * 0.5) % 1.5), 50, WHITE, 0.7, sw=6) for k in range(2)])
    if u > ra:
        ui.append(lambda c: [text_out(c, "RASCHEL", 380 + 140 * math.sin(k * 2.3 + t), FLOOR - 220 - 60 * k, 44, GREY, 0.8, sw=6) for k in range(2)] if u < ey + 0.3 else None)
    if u > ey:
        LAB.append(lambda c: wobble_text(c, "!!!", 540, 1730, 150 * eback(prog(u, ey, ey + 0.25)), YEL, t, sw=16))
    else:
        LAB.append(lambda c: text_out(c, "MITTERNACHT…", 540, 1730, 100 * pop_in(u, 0.05), WHITE, sw=14))
    return dict(world=w, top=top, ui=ui, post=[lambda c: vignette(c, (0, 0, 0.05), 0.55)],
                cam=dict(z=1.0 + 0.45 * eio(prog(u, ey - 0.4, ey + 0.5)), fx=lerp(520, 380, eio(prog(u, ey - 0.4, ey + 0.5))), fy=lerp(1050, 1300, eio(prog(u, ey - 0.4, ey + 0.5)))))


def S3(t, u, d):
    w, top, ui = [], [], []
    ze, br = F(3, 0.12), F(3, 0.5)
    wcur[0] = WALL_N
    w.append(lambda c: bedroom(c, t, 1.0))
    tk = eback(prog(u, ze, ze + 0.4))
    op = 0.25 + 0.5 * prog(u, ze, br) if u < br else 0.75 + 0.2 * abs(math.sin(u * 14))
    w.append(lambda c: hw_book(c, 640 + 6 * math.sin(u * 40) * (u > br), FLOOR - 40, 1.25, t, op, (-0.7, 0.2), 1.0, teeth=tk))
    p = bob(x=190, s=0.8, look=(1, -0.2), mouth="o", ma=1.2, es=1.6, brow=0.9, arm_l=-0.6, arm_r=-0.2 - 0.6 * (u > br),
            sx=1 - 0.05 * (u > br), rot=-0.06 * (u > br))
    w.append(lambda c: draw_bob(c, p))
    if u > br:
        ui.append(lambda c: say(c, 620, 780, ["Du hast mich", "VERGESSEN!"], pop_in(u, br, 0.3), (0.1, 1), size=64, col=rgb("FFD6D6")))
        ui.append(lambda c: speed_lines(c, 640, 1150, 1, 0.6, 3, t))
        hx, hy = head_pos(p)
        ui.append(lambda c: sweat(c, hx + 120, hy - 40, t))
        LAB.append(lambda c: wobble_text(c, "BRÜLL!", 540, 1730, 140 * eback(prog(u, br, br + 0.25)), RED, t, sw=18))
    else:
        LAB.append(lambda c: wobble_text(c, "BLEISTIFTZÄHNE!", 540, 1730, 100 * eback(prog(u, ze, ze + 0.25)), PENC, t, sw=16))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[3] + br, 0.15, (1, 0.5, 0.5))],
                cam=dict(z=1.0 + 0.1 * eio(prog(u, br - 0.2, br + 0.3)) + 0.03 * math.sin(u * 30) * (u > br), fx=560, fy=lerp(1000, 960, prog(u, br, d))))


def S4(t, u, d):
    w, top, ui = [], [], []
    ju, sch = F(4, 0.18), F(4, 0.5)
    wcur[0] = WALL_N
    w.append(lambda c: bedroom(c, t, 1.0))
    w.append(lambda c: bed(c, 330))
    w.append(lambda c: blanket(c, 330))
    jk = prog(u, ju, ju + 0.6)
    bx = lerp(150, 330, jk); by = lerp(FLOOR - 20, FLOOR - 400, jk) - 350 * math.sin(math.pi * jk)
    if u > ju + 0.6:
        by = FLOOR - 400 - 25 * abs(math.sin(u * 8))
    w.append(lambda c: hw_book(c, bx, by, 0.75, t, chomp(u, 10), (1, 0), 1.0))
    p = bob(x=820, s=0.85, look=(-1, 0), mouth="o", ma=1.0, es=1.5, brow=0.8, arm_l=-1.0, arm_r=-2.4)
    if u > sch:
        dk = abs(math.sin((u - sch) * 4))
        p.update(y=FLOOR + 60 * dk, sy=1 - 0.2 * dk, head_dx=-30 * dk)
    w.append(lambda c: draw_bob(c, p))
    if u > sch:
        def planes(c):
            for k in range(7):
                ph = (u - sch) * 0.9 - k * 0.22
                if ph < 0:
                    continue
                ph = ph % 1.2
                x = bx + 150 + ph * 900; y = by - 200 + 120 * math.sin(k * 1.9) - 160 * ph + 300 * ph * ph
                paper_plane(c, x, y, 0.75, 0.2 * math.sin(k) + 0.5 * ph - 0.2, ("7×8", "√81", "3x=?", "12:4", "9²", "x+y", "%")[k])
        ui.append(planes)
        LAB.append(lambda c: wobble_text(c, "ANGRIFF!", 540, 1730, 140 * eback(prog(u, sch, sch + 0.25)), RED, t, sw=18))
    else:
        LAB.append(lambda c: wobble_text(c, "HOPP!", 540, 1730, 130 * eback(prog(u, ju, ju + 0.25)), BOOKB, t, sw=16))
    return dict(world=w, top=top, ui=ui, cam=dict(z=0.98 + 0.04 * math.sin(u * 6), fx=lerp(480, 560, prog(u, 0, d)), fy=lerp(1000, 940, jk), rot=0.012 * math.sin(u * 7)))


def S5(t, u, d):
    w, top, ui = [], [], []
    wcur[0] = WALL_N
    off = u * 700
    w.append(lambda c: (c.save(), c.translate(-off % 1100 - 0, 0), bedroom(c, t, 1.0), c.restore()))
    p = bob(x=720, s=0.8, look=(1, 0), mouth="o", ma=1.4, es=1.7, brow=0.9, rot=0.1)
    walk(p, u, 26, 0.75)
    w.append(lambda c: draw_bob(c, p))
    rx = 300 + 40 * math.sin(u * 3)
    w.append(lambda c: ruler(c, rx, FLOOR - 10, 1.35, t, abs(math.sin(u * 9)), mirror=False))
    hx, hy = head_pos(p)
    ui.append(lambda c: sweat(c, hx - 120, hy - 60, t))
    ui.append(lambda c: speed_lines(c, 420, 1150, -1, 1.0, 8, t))
    ui.append(lambda c: [text_out(c, "SCHNAPP!", rx + 180, FLOOR - 200 - 30 * k, 54, YEL, abs(math.sin(u * 4.5 + k)), sw=8) for k in range(1)])
    LAB.append(lambda c: wobble_text(c, "LAUF, BOB!", 540 + 8 * math.sin(t * 30), 1730, 120 * eback(prog(u, 0.05, 0.3)), RED, t, sw=16))
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.02 + 0.03 * math.sin(u * 30), fx=540, fy=1000, rot=0.02 * math.sin(u * 15)))


def S6(t, u, d):
    w, top, ui = [], [], []
    a1, a2, a3 = F(6, 0.38), F(6, 0.6), F(6, 0.85)
    wcur[0] = WALL_N
    w.append(lambda c: bedroom(c, t, 1.0))
    # shelf
    def shelf(c):
        rrect(c, 40, 1060, 1000, 34, 8); fill_out(c, WOOD2, 7)
        for k in range(6):
            rrect(c, 640 + k * 55, 860, 45, 200, 6); fill_out(c, (rgb("8F5FD0"), rgb("FF8C5A"), rgb("3DDC84"), rgb("4A90E2"), PINK, YEL)[k], 5)
    w.append(shelf)
    wob = lambda t0: 0.06 * math.sin((u - t0) * 20) * max(0, 1 - (u - t0)) if u > t0 else 0
    lk = (0.6 * math.sin(t * 2), 0.3)
    w.append(lambda c: (c.save(), c.translate(180, 1060), c.rotate(wob(a1)), atlas(c, 0, 0, 0.8, t, 1, lk if u > a1 else (0, 0), 0.5 * (u > a1)), c.restore()))
    w.append(lambda c: (c.save(), c.translate(450, 1060), c.rotate(wob(a2)), dictionary(c, 0, 0, 0.75, t, 1, lk if u > a2 else (0, 0), 0.5 * (u > a2)), c.restore()))
    w.append(lambda c: (c.save(), c.translate(540, FLOOR), c.rotate(wob(a3)), calculator(c, 0, 0, 0.75, t, 1, lk if u > a3 else (0, 0), 0.5 * (u > a3)), c.restore()))
    # sleeping overlays: closed eyes until wake
    def lids(c):
        for x0, y0, t0, sc in ((180, 1060 - 0.8 * 100, a1, 0.8), (450 + 0.75 * 30, 1060 - 0.75 * 120, a2, 0.75)):
            if u < t0:
                for ex in (-40, 40):
                    c.new_path(); c.arc(x0 + ex * sc, y0 + (-30 if True else 0) * sc + 0, 27 * sc, 0, 2 * math.pi); c.set_source_rgb(*(ATLAS if t0 == a1 else DICT)); c.fill()
                    line(c, [(x0 + (ex - 20) * sc, y0 - 30 * sc), (x0 + (ex + 20) * sc, y0 - 30 * sc)], 6)
        if u < a3:
            c.new_path(); c.rectangle(540 - 0.75 * 85, FLOOR - 0.75 * 305, 0.75 * 170, 0.75 * 90); c.set_source_rgb(*rgb("B8E0A0")); c.fill()
            for ex in (-35, 35):
                line(c, [(540 + (ex - 18) * 0.75, FLOOR - 260 * 0.75), (540 + (ex + 18) * 0.75, FLOOR - 260 * 0.75)], 5)
    w.append(lids)
    p = bob(x=880, s=0.75, look=(-1, 0), mouth="o", ma=1.0, es=1.4, brow=0.7, arm_l=-0.5, arm_r=0.3)
    w.append(lambda c: draw_bob(c, p))
    for t0, x, y, txt in ((a1, 180, 760, "ATLAS!"), (a2, 470, 840, "WÖRTERBUCH!"), (a3, 540, 1180, "RECHNER!")):
        if u > t0:
            ui.append(lambda c, t0=t0, x=x, y=y, txt=txt: text_out(c, txt, x, y, 54 * pop_in(u, t0), YEL, sw=9))
    LAB.append(lambda c: wobble_text(c, "SIE WACHEN AUF!", 540, 1730, 100 * eback(prog(u, 0.1, 0.35)), PENC, t, sw=16))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[6] + a1, 0.1), lambda c: flash(c, t, ST[6] + a2, 0.1), lambda c: flash(c, t, ST[6] + a3, 0.1)],
                cam=dict(z=1.0 + 0.05 * math.sin(u), fx=lerp(400, 560, prog(u, 0, d)), fy=1080))


def S7(t, u, d):
    w, top, ui = [], [], []
    ch1, ch2 = F(7, 0.5), F(7, 0.75)
    wcur[0] = WALL_N
    w.append(lambda c: bedroom(c, t, 1.0))
    p = bob(x=540, s=0.75, look=(0.8 * math.sin(u * 4), -0.2), mouth="o", ma=1.0, es=1.5, brow=0.9, arm_l=-0.7, arm_r=0.7)
    w.append(lambda c: draw_bob(c, p))
    rk = 1 - 0.35 * eo(prog(u, 0, ch1))
    an0 = u * 0.8
    yell = 0.8 * abs(math.sin(u * 8)) if u > ch1 else 0
    def ring(c):
        items = [(0, lambda x, y: hw_book(c, x, y, 0.55, t, 0.3 + yell * 0.5, (0, 0), 1.0)),
                 (1, lambda x, y: atlas(c, x, y, 0.6, t, 1, (0, 0), yell)),
                 (2, lambda x, y: dictionary(c, x, y, 0.55, t, 1, (0, 0), yell)),
                 (3, lambda x, y: calculator(c, x, y, 0.55, t, 1, (0, 0), yell)),
                 (4, lambda x, y: ruler(c, x, y, 0.55, t, abs(math.sin(u * 9))))]
        order = sorted(items, key=lambda it: math.sin(an0 + it[0] * 2 * math.pi / 5))
        for k, fn in order:
            an = an0 + k * 2 * math.pi / 5
            x = 540 + math.cos(an) * 430 * rk; y = FLOOR + 40 + math.sin(an) * 150 * rk
            fn(x, y)
    w.append(ring)
    if u > ch1:
        ui.append(lambda c: say(c, 300, 740, ["LÖS UNS!"], pop_in(u, ch1, 0.3), (0.4, 1), size=66, col=rgb("FFF3B0")))
    if u > ch2:
        ui.append(lambda c: say(c, 790, 860, ["LÖS UNS!"], pop_in(u, ch2, 0.3), (-0.4, 1), size=66, col=rgb("D6F5FF")))
    LAB.append(lambda c: wobble_text(c, "UMZINGELT!", 540, 1730, 120 * eback(prog(u, 0.1, 0.35)), RED, t, sw=16))
    return dict(world=w, top=top, ui=ui, post=[lambda c: vignette(c, (0.2, 0, 0), 0.4 * prog(u, 0, d))],
                cam=dict(z=1.0 + 0.12 * eio(prog(u, 0, d)), fx=540, fy=lerp(1050, 1000, prog(u, 0, d)), rot=0.03 * math.sin(u * 2)))


def S8(t, u, d):
    w, top, ui = [], [], []
    gr, ra = F(8, 0.3), F(8, 0.62)
    wcur[0] = WALL_N
    w.append(lambda c: bedroom(c, t, 1.0))
    ck = eo(prog(u, ra, ra + 0.8))
    w.append(lambda c: hw_book(c, 700, FLOOR - 30, 0.95, t, 0.35 + 0.2 * abs(math.sin(u * 8)) if u < ra else 0.2, (-1, -0.2) if u < ra else (0, -1), 1.0 if u < ra else 0, corner=ck, sad=0.6 if u > ra else 0))
    p = bob(x=290, s=0.85, look=(0.8, 0), mouth="smile" if u > gr else "o", ma=0.8, es=1.1, brow=-0.6 if u > gr else 0.6, arm_l=-0.3, arm_r=0.3)
    if u > gr:
        p["arm_r"] = 2.2
    w.append(lambda c: draw_bob(c, p))
    if u > gr:
        if u < ra:
            ex, ey = 440, FLOOR - 520 - 60 * eback(prog(u, gr, gr + 0.3))
            er = 0.3
        else:
            ex = 700 + 160 + 50 * math.sin((u - ra) * 18); ey = FLOOR - 30 - 0.95 * 210 + 30 * math.cos((u - ra) * 18)
            er = 0.5 * math.sin((u - ra) * 18)
        top.append(lambda c: eraser(c, ex, ey, 0.75, er))
        if u > ra:
            ui.append(lambda c: crumbs(c, t, ST[8] + ra, 860, FLOOR - 240, 14))
            ui.append(lambda c: crumbs(c, t, ST[8] + ra + 0.5, 860, FLOOR - 240, 10))
            LAB.append(lambda c: wobble_text(c, "RATSCH!", 540, 1730, 140 * eback(prog(u, ra, ra + 0.25)), PINK, t, sw=18))
        else:
            LAB.append(lambda c: wobble_text(c, "RADIERGUMMI!", 540, 1730, 110 * eback(prog(u, gr, gr + 0.25)), PINK, t, sw=16))
    else:
        LAB.append(lambda c: text_out(c, "GENUG!", 540, 1730, 120 * pop_in(u, 0.05), WHITE, sw=14))
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.0 + 0.2 * eio(prog(u, ra - 0.3, ra + 0.3)), fx=lerp(540, 700, eio(prog(u, ra - 0.3, ra + 0.3))), fy=lerp(1000, 1180, eio(prog(u, ra - 0.3, ra + 0.3)))))


def S9(t, u, d):
    w, top, ui = [], [], []
    wi, hi = F(9, 0.05), F(9, 0.62)
    wcur[0] = WALL_N
    w.append(lambda c: bedroom(c, t, 1.0))
    sob = 0.05 * math.sin(u * 12)
    w.append(lambda c: hw_book(c, 680, FLOOR - 30, 0.95, t, 0.12 + 0.05 * abs(math.sin(u * 6)), (0, 0.6), 0, sad=1.0, teeth=0.4, corner=1.0, tears=prog(u, wi, wi + 0.5), rot=sob))
    p = bob(x=280, s=0.85, look=(0.8, 0.2), mouth="smile", ma=0.4, es=1.0, brow=-0.6, arm_l=-0.3, arm_r=2.0)
    if u > hi:
        p.update(mouth="o", ma=0.6, brow=0.5, es=1.2, arm_r=lerp(2.0, 0.4, eo(prog(u, hi, hi + 0.5))))
    w.append(lambda c: draw_bob(c, p))
    er_y = lerp(FLOOR - 560, FLOOR - 20, ei(prog(u, hi, hi + 0.5)))
    top.append(lambda c: eraser(c, 440, er_y, 0.6, 0.3 + 2 * prog(u, hi, hi + 0.5)))
    ui.append(lambda c: [text_out(c, "schnief", 820 + 30 * math.sin(t * 2 + k), 1010 - 50 * k - 30 * ((u * 0.6 + k * 0.5) % 1), 40, TEAR, 0.8, sw=6) for k in range(2)])
    if u > hi:
        LAB.append(lambda c: text_out(c, "…", 540, 1730, 140 * pop_in(u, hi), WHITE, sw=14))
    else:
        LAB.append(lambda c: text_out(c, "WIMMER…", 540, 1730, 110 * pop_in(u, wi), TEAR, sw=14))
    return dict(world=w, top=top, ui=ui, post=[lambda c: desat(c, 0.5 * prog(u, wi, wi + 0.8))],
                cam=dict(z=1.05 + 0.1 * eio(prog(u, 0, d)), fx=lerp(600, 480, prog(u, 0, d)), fy=1060))


def S10(t, u, d):
    w, top, ui = [], [], []
    b1, b2 = F(10, 0.05), F(10, 0.6)
    wcur[0] = WALL_N
    w.append(lambda c: bedroom(c, t, 1.0))
    lk = eo(prog(u, b2, b2 + 0.8))
    w.append(lambda c: hw_book(c, 680, FLOOR - 30, 0.95, t, 0.12 + 0.15 * lk, (-0.8, -0.3), 0, sad=1 - lk, teeth=0.4 * (1 - lk), corner=1.0, tears=0.6 * (1 - lk), glow=0.4 * lk))
    p = bob(x=380, s=0.85, sit=0.6, y=FLOOR + 20, look=(0.8, 0.3), mouth="smile", ma=0.6, es=1.0, brow=-0.4, arm_l=-0.3, arm_r=1.4, blush=0.3)
    w.append(lambda c: draw_bob(c, p))
    hx, hy = head_pos(p)
    if u > b1:
        ui.append(lambda c: say(c, 420, 760, ["Du willst gar", "nicht kämpfen…"], pop_in(u, b1, 0.3) * (1 - prog(u, b2 - 0.2, b2)), (-0.1, 1), size=56))
    if u > b2:
        ui.append(lambda c: say(c, 520, 760, ["…nur gelöst", "werden."], pop_in(u, b2, 0.3), (-0.2, 1), size=60, col=rgb("FFF3B0")))
        ui.append(lambda c: [heart(c, 680 + 160 * math.cos(t * 1.5 + k * 2.1), 1050 + 50 * math.sin(t * 2 + k), 0.3, PINK, 0.8 * lk) for k in range(3)])
        LAB.append(lambda c: wobble_text(c, "VERSTANDEN.", 540, 1730, 110 * eback(prog(u, b2, b2 + 0.25)), PINK, t, sw=16))
    else:
        LAB.append(lambda c: text_out(c, "*flüster*", 540, 1730, 100 * pop_in(u, 0.1), WHITE, sw=14))
    return dict(world=w, top=top, ui=ui, post=[lambda c: vignette(c, (0.4, 0.2, 0.0), 0.35)],
                cam=dict(z=1.1 + 0.08 * eio(prog(u, 0, d)), fx=lerp(520, 560, prog(u, 0, d)), fy=lerp(1050, 1000, prog(u, 0, d))))


def S11(t, u, d):
    w, top, ui = [], [], []
    ni = F(11, 0.5)
    sr = prog(u, ni, d)
    wcur[0] = WALL_N
    w.append(lambda c: bedroom(c, t, 1.0 - 0.6 * sr, True, sr))
    w.append(lambda c: wall_clock(c, 300, 640, t, 3 + 30 * prog(u, ni - 0.5, ni)))
    w.append(lambda c: school_desk(c, 540))
    p = bob(x=420, y=FLOOR - 40, s=0.8, sit=1.0, look=(0.5, 0.8), mouth="line", ma=0.6, es=1.0, brow=0.4,
            arm_r=1.9 + 0.25 * math.sin(u * 25), arm_l=1.0, head_rot=0.04 * math.sin(u * 3))
    top.append(lambda c: draw_bob(c, p))
    top.append(lambda c: hw_book(c, 690, FLOOR - 362, 0.5, t, 0.95, (-0.6, 0.8), 0, teeth=0, corner=1.0, happy=True, label="", eyes=0.8))
    top.append(lambda c: pencil(c, 560 + 25 * math.sin(u * 25), FLOOR - 520, 120, -0.5, 20))
    ui.append(lambda c: [text_out(c, ("2+2=4", "x=5", "7·8=56", "√81=9", "12:4=3")[k % 5], 700 + 220 * math.cos(k * 1.3), 1020 - ((u * 120 + k * 90) % 380), 46, WHITE, 0.85, sw=7) for k in range(5)])
    if u > ni:
        LAB.append(lambda c: wobble_text(c, "DIE GANZE NACHT!", 540, 1730, 100 * eback(prog(u, ni, ni + 0.25)), YEL, t, sw=16))
    else:
        LAB.append(lambda c: wobble_text(c, "RECHNEN!", 540, 1730, 120 * eback(prog(u, 0.05, 0.3)), WHITE, t, sw=16))
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.05 + 0.05 * eio(prog(u, 0, d)), fx=lerp(520, 560, prog(u, 0, d)), fy=1050))


def S12(t, u, d):
    w, top, ui = [], [], []
    l1 = F(12, 0.2)
    wcur[0] = WALL
    w.append(lambda c: bedroom(c, t, 0.4, False, 1.0))
    gk = prog(u, l1, d - 0.3)
    w.append(lambda c: hw_book(c, 540, FLOOR - 120, 1.25, t, 0.75, (0, -0.5), 0, teeth=0, corner=1.0, happy=True, glow=gk, pages_gold=gk))
    n = int(clamp((u - l1) / max(0.1, (d - 0.3 - l1)) * 5 + 1, 0, 5)) if u > l1 else 0
    for k in range(n):
        tk = l1 + k * (d - 0.3 - l1) / 5
        ui.append(lambda c, k=k, tk=tk: (check(c, 260 + k * 140, 760 - 40 * math.sin(k), 1.2 * pop_in(u, tk, 0.3)), sparkle(c, 260 + k * 140, 700, 22)))
    ui.append(lambda c: [sparkle(c, 540 + 320 * math.cos(t * 1.4 + k * 1.26), 1150 + 140 * math.sin(t * 1.4 + k * 1.26), 20 * gk) for k in range(5)])
    if u > l1:
        LAB.append(lambda c: wobble_text(c, f"{n}/5 GELÖST!" if n < 5 else "ALLES GOLD!", 540, 1730, 110 * eback(prog(u, l1, l1 + 0.25)), GOLD, t, sw=16))
    else:
        LAB.append(lambda c: text_out(c, "AUFGABE 1…", 540, 1730, 100 * pop_in(u, 0.05), WHITE, sw=14))
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.0 + 0.08 * eio(prog(u, 0, d)), fx=540, fy=lerp(1050, 1000, prog(u, 0, d))))


def S13(t, u, d):
    w, top, ui = [], [], []
    la = F(13, 0.3)
    wcur[0] = WALL
    w.append(lambda c: bedroom(c, t, 0.2, False, 1.0))
    p = bob(x=540, y=FLOOR - 60 * abs(math.sin(u * 6)) * (u > la), s=0.85, look=(0, -0.6), mouth="grin", ma=1.2, happy=u > la, es=1.2,
            arm_l=-2.6 + 0.3 * math.sin(u * 9), arm_r=2.6 - 0.3 * math.sin(u * 9))
    w.append(lambda c: draw_bob(c, p))
    fk = eo(prog(u, la - 0.4, la + 0.4))
    def fly(c):
        for k in range(5):
            an = t * 1.6 + k * 2 * math.pi / 5
            x = 540 + math.cos(an) * 380 * fk; y = 1040 + math.sin(an) * 200 * fk - 60 * fk
            if k == 0:
                hw_book(c, x, y + 80, 0.45, t, 0.5 + 0.3 * math.sin(t * 8), (0, 0), 0, teeth=0, corner=1.0, happy=True, pages_gold=1.0)
            elif k == 1:
                atlas(c, x, y + 120, 0.45, t, 1, (0, 0), 0.6)
            elif k == 2:
                dictionary(c, x, y + 100, 0.45, t, 1, (0, 0), 0.6)
            elif k == 3:
                calculator(c, x, y + 120, 0.45, t, 1, (0, 0), 0.6)
            else:
                ruler(c, x, y + 20, 0.45, t, abs(math.sin(t * 8)))
    top.append(fly)
    if u > la:
        ui.append(lambda c: confetti(c, t, ST[13] + la, 50))
        LAB.append(lambda c: wobble_text(c, "GESCHAFFT!", 540, 1730, 140 * eback(prog(u, la, la + 0.25)), GREEN, t, sw=18))
    else:
        LAB.append(lambda c: text_out(c, "LETZTE AUFGABE…", 540, 1730, 90 * pop_in(u, 0.05), WHITE, sw=14))
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.0 + 0.04 * math.sin(u * 5), fx=540, fy=980, rot=0.012 * math.sin(u * 4)))


def S14(t, u, d):
    w, top, ui = [], [], []
    ab, ei_ = F(14, 0.25), F(14, 0.62)
    w.append(lambda c: classroom(c, t))
    w.append(lambda c: teacher_desk(c, 760))
    hk = eo(prog(u, ab - 0.3, ab + 0.3))
    p = bob(x=lerp(260, 420, hk), s=0.85, look=(0.8, 0), mouth="grin", ma=0.9, happy=u > ei_, es=1.0, arm_l=-0.3, arm_r=lerp(0.4, 1.7, hk), blush=0.4)
    if u < ab - 0.3:
        walk(p, u, 12, 0.3)
    if u > ei_:
        p.update(arm_l=-2.6, arm_r=2.6, y=FLOOR - 40 * abs(math.sin((u - ei_) * 8)))
    w.append(lambda c: draw_bob(c, p))
    bx = lerp(lerp(420, 600, hk), 760, prog(u, ab, ab + 0.4))
    by = FLOOR - 360 if u > ab + 0.4 else lerp(FLOOR - 560, FLOOR - 360, prog(u, ab, ab + 0.4))
    top.append(lambda c: hw_book(c, bx, by, 0.4, t, 0.0, (0, 0), 0, teeth=0, corner=1.0, eyes=0, pages_gold=1.0))
    if u > ei_:
        ui.append(lambda c: stamp_one(c, 780, 880, prog(u, ei_, ei_ + 0.3), t))
        ui.append(lambda c: confetti(c, t, ST[14] + ei_, 40))
        LAB.append(lambda c: wobble_text(c, "EINE EINS!", 540, 1730, 140 * eback(prog(u, ei_, ei_ + 0.25)), GREEN, t, sw=18))
    else:
        LAB.append(lambda c: text_out(c, "AM MORGEN…", 540, 1730, 100 * pop_in(u, 0.05), WHITE, sw=14))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[14] + ei_, 0.12, (1, 1, 0.8))],
                cam=dict(z=1.0 + 0.12 * eio(prog(u, ei_ - 0.2, ei_ + 0.3)), fx=lerp(540, 640, eio(prog(u, ei_ - 0.2, d))), fy=lerp(1000, 980, prog(u, 0, d))))


def S15(t, u, d):
    w, top, ui = [], [], []
    zi = F(15, 0.35)
    w.append(lambda c: classroom(c, t))
    dim = prog(u, 0.2, d)
    p = bob(x=230, s=0.85, look=(0.8, 0), mouth="smile", ma=0.6, es=1.0, arm_l=-0.3, arm_r=0.3)
    if u > zi + 0.5:
        p.update(mouth="o", ma=0.6, es=1.3, brow=0.5)
    w.append(lambda c: draw_bob(c, p))
    L = lena(x=740, s=0.9, look=(-0.6, 0.3), mouth="smile", ma=0.4, mirror=True, arm_l=-0.3, arm_r=lerp(0.3, 1.2, eo(prog(u, zi, zi + 0.8))))
    w.append(lambda c: backpack(c, 960, FLOOR, 0.9))
    w.append(lambda c: draw_bob(c, L))
    bk = eo(prog(u, zi, zi + 0.9))
    top.append(lambda c: hw_book(c, lerp(960, 600, bk), lerp(FLOOR - 200, FLOOR - 400, bk), 0.4, t, 0.04 * abs(math.sin(u * 14)) * (u > zi + 0.9), (0, 0), 0, teeth=0, eyes=0, col=rgb("FF7AA8"), label="LENA"))
    LAB.append(lambda c: text_out(c, "Moment mal…", 540, 1730, 100 * pop_in(u, 0.1), WHITE, sw=14))
    return dict(world=w, top=top, ui=ui, post=[lambda c: vignette(c, (0, 0, 0), 0.55 * dim)],
                cam=dict(z=1.0 + 0.3 * eio(prog(u, zi, d)), fx=lerp(540, 620, eio(prog(u, zi, d))), fy=lerp(1000, 1020, eio(prog(u, zi, d)))))


def S16(t, u, d):
    w, top, ui = [], [], []
    kn, ri = F(16, 0.1), F(16, 0.45)
    w.append(lambda c: classroom(c, t))
    op = 0.15 + 0.3 * prog(u, kn, ri) if u < ri else 0.85 + 0.1 * abs(math.sin(u * 16))
    tk = eback(prog(u, ri - 0.1, ri + 0.35)) * 1.6
    p = bob(x=200 + 10 * math.sin(u * 40) * (u > ri), s=0.8, look=(1, -0.2), mouth="o", ma=1.4, es=1.7, brow=0.9, arm_l=-2.5, arm_r=-1.6,
            rot=-0.08 * (u > ri))
    w.append(lambda c: draw_bob(c, p))
    w.append(lambda c: hw_book(c, 620 + 8 * math.sin(u * 45) * (u > ri), FLOOR - 120, 1.1 + 0.15 * eback(prog(u, ri, ri + 0.4)), t, op, (-0.9, 0.1), 1.0, teeth=tk, col=rgb("FF7AA8"), label="LENA"))
    if u > kn:
        ui.append(lambda c: text_out(c, "GRRR…", 760, 760 - 10 * math.sin(t * 6), 80 * pop_in(u, kn), RED, sw=10))
    if u > ri:
        hx, hy = head_pos(p)
        ui.append(lambda c: sweat(c, hx + 120, hy - 40, t))
        LAB.append(lambda c: wobble_text(c, "NICHT SCHON WIEDER!", 540, 1730, 90 * eback(prog(u, ri, ri + 0.25)), RED, t, sw=16))
    else:
        LAB.append(lambda c: wobble_text(c, "KNURR!", 540, 1730, 130 * eback(prog(u, kn, kn + 0.25)), PINK, t, sw=16))
    return dict(world=w, top=top, ui=ui, post=[lambda c: vignette(c, (0.3, 0, 0), 0.5), lambda c: flash(c, t, ST[16] + ri, 0.18, (1, 0.3, 0.3))],
                cam=dict(z=1.05 + 0.12 * eio(prog(u, ri - 0.2, ri + 0.3)) + 0.03 * math.sin(u * 35) * (u > ri), fx=lerp(540, 580, prog(u, 0, d)), fy=990))


def S17(t, u, d):
    w, top, ui = [], [], []
    schreib = F(17, 0.55)
    folge = F(17, 0.85)
    wcur[0] = WALL
    w.append(lambda c: bedroom(c, t, 0.3))
    p = bob(x=540, s=0.9, mouth="grin", ma=1.0, happy=True, arm_l=-2.4, arm_r=2.4)
    w.append(lambda c: draw_bob(c, p))
    kq = prog(u, 0, 0.3)

    def endcard(c):
        c.set_source_rgba(0.04, 0.04, 0.12, 0.72 * kq); c.paint()
        s1 = max(0.001, eback(prog(u, 0.05, 0.35)))
        text_out(c, "Welche Hausaufgabe", 540, 500, 78 * s1, WHITE)
        text_out(c, "würde dich ZUERST", 540, 620, 88 * s1, YEL, sw=20)
        text_out(c, "angreifen?", 540, 740, 84 * s1, WHITE)
        s2 = max(0.001, eback(prog(u, 0.4, 0.7)))
        hw_book(c, 540, 1130, 0.6 * s2, t, chomp(u, 8), (0, 0), 1.0)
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
IMPACTS += [(FA(0, 0.62), 0.5), (FA(2, 0.66), 0.4), (FA(3, 0.5), 0.6), (FA(4, 0.18) + 0.6, 0.4), (FA(4, 0.5), 0.4),
            (FA(6, 0.38), 0.3), (FA(6, 0.85), 0.3), (FA(8, 0.62), 0.5), (FA(13, 0.3), 0.4), (FA(14, 0.62), 0.5), (FA(16, 0.45), 0.7)]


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
        os.makedirs("stills21", exist_ok=True)
        for ts in sys.argv[2:]:
            render_png(float(ts), f"stills21/f_{float(ts):05.2f}.png")
    elif sys.argv[1] == "st":
        print(ST, DUR)
    else:
        render_range(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
