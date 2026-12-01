#!/usr/bin/env python3
"""Was wäre, wenn dein Handy jeden Gedanken sofort postet? (>60 s)"""
import sys, os, math, random, subprocess
import cairo
import bob as B
from bob import (W, H, FPS, FLOOR, S, rgb, clamp, lerp, prog, eo, ei, eio, eback, bob, walk, draw_bob,
                 dust, hearts_burst, sparkle, heart, text_out, rrect, fill_out, line, background, head_pos,
                 star, OUT, WHITE, YEL, GOLD, GREEN, GREY, RED, BLUE, PINK, SKIN, TEAR, FONT)
from bob3 import sweat, speed_lines, poof
from bob4 import skyline, tree
from bob5 import bed, blanket, zzz
from bob9 import confetti
from bob11 import sunny_bg, crowd_heads
from bob12 import lena, kev, vignette, desk
from bob13 import desat, flash, tom, ali, mia, classroom_bg, bedroom_bg, dark_bg
from bob14 import say, pop_in, wobble_text, talk
from bob16 import teacher, glasses

try:
    from vo18_segments import SEGS
except Exception:
    SEGS = [(i * 4.4, i * 4.4 + 4.2) for i in range(18)]

PADS = [0.45] * 17 + [1.8]
PADS[0] = 0.3; PADS[7] = 0.3; PADS[13] = 0.6; PADS[16] = 0.8
VO_DELAY = 0.05
ST = [0.0]
for (a, b), pd in zip(SEGS, PADS):
    ST.append(round(ST[-1] + (b - a) + pd, 2))
DUR = ST[-1]


def K(i, vo_t):
    """scene-local time of VO time vo_t (sentence i)"""
    return VO_DELAY + vo_t - SEGS[i][0]


def KA(i, vo_t):
    return ST[i] + K(i, vo_t)


ORANGE = rgb("F28C38"); CARD = rgb("FFFFFF"); LIKE = rgb("FF3B6B"); NAVY = rgb("1b1b24")
SCREEN1 = (0.55, 0.85, 1.0); SCREEN2 = (0.75, 0.55, 1.0); LENA_C = rgb("F5C542"); KEV_C = rgb("5DBB63")
RIVER = (0.25, 0.55, 0.85); BRICK = rgb("C9785A")


# ------------------------------------------------------------------ helpers
def ptext(ctx, txt, x, y, size, col=OUT, a=1.0, align="c"):
    ctx.select_font_face(FONT, cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD); ctx.set_font_size(size)
    e = ctx.text_extents(txt)
    xx = x - e.width / 2 - e.x_bearing if align == "c" else x
    ctx.move_to(xx, y); ctx.set_source_rgba(*col, a); ctx.show_text(txt); ctx.new_path()


def avatar(ctx, x, y, r, col):
    ctx.new_path(); ctx.arc(x, y, r, 0, 2 * math.pi); fill_out(ctx, col, max(3, r * 0.12))
    for ex in (-0.32, 0.32):
        ctx.new_path(); ctx.arc(x + ex * r, y - 0.1 * r, r * 0.13, 0, 2 * math.pi); ctx.set_source_rgb(*OUT); ctx.fill()
    ctx.new_path(); ctx.arc(x, y + 0.15 * r, r * 0.35, 0.2, math.pi - 0.2); ctx.set_source_rgb(*OUT); ctx.set_line_width(r * 0.1); ctx.stroke()


def post_card(ctx, x, y, lines_, sc, likes=None, author="@bob", acol=RED, a=1.0, w=780, rot=0.0, txt_size=58):
    """social media post card centered at x,y"""
    if sc <= 0.01 or a <= 0:
        return
    if isinstance(lines_, str):
        lines_ = [lines_]
    h = 170 + len(lines_) * txt_size * 1.2 + (80 if likes is not None else 10)
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc)
    ctx.push_group()
    rrect(ctx, -w / 2 + 12, -h / 2 + 16, w, h, 40); ctx.set_source_rgba(0, 0, 0, 0.25); ctx.fill()
    rrect(ctx, -w / 2, -h / 2, w, h, 40); fill_out(ctx, CARD, 8)
    avatar(ctx, -w / 2 + 80, -h / 2 + 80, 44, acol)
    ptext(ctx, author, -w / 2 + 145, -h / 2 + 75, 42, OUT, 1, "l")
    ptext(ctx, "gerade eben", -w / 2 + 145, -h / 2 + 118, 30, GREY, 1, "l")
    for i, l in enumerate(lines_):
        ptext(ctx, l, -w / 2 + 50, -h / 2 + 200 + i * txt_size * 1.2, txt_size, OUT, 1, "l")
    if likes is not None:
        fy = h / 2 - 50
        heart(ctx, -w / 2 + 80, fy - 6, 0.7, LIKE)
        ptext(ctx, f"{int(likes):,}".replace(",", "."), -w / 2 + 125, fy + 12, 42, LIKE, 1, "l")
        ptext(ctx, "Teilen", w / 2 - 170, fy + 12, 38, GREY, 1, "l")
    ctx.pop_group_to_source(); ctx.paint_with_alpha(a)
    ctx.restore()


def big_phone(ctx, x, y, s, rot=0.0, screen=None, buzz=0.0, t=0.0, dark=False):
    """phone ~360x700 at s=1, screen drawn by screen(ctx) in local coords (screen 300x580, centered)"""
    bx = buzz * 10 * math.sin(t * 90)
    ctx.save(); ctx.translate(x + bx, y); ctx.rotate(rot + buzz * 0.04 * math.sin(t * 70)); ctx.scale(s, s)
    rrect(ctx, -180, -350, 360, 700, 52); fill_out(ctx, NAVY, 10)
    rrect(ctx, -150, -300, 300, 600, 22)
    if dark:
        ctx.set_source_rgb(0.05, 0.05, 0.1)
    else:
        g = cairo.LinearGradient(0, -300, 0, 300)
        g.add_color_stop_rgb(0, *SCREEN1); g.add_color_stop_rgb(1, *SCREEN2); ctx.set_source(g)
    ctx.fill()
    rrect(ctx, -45, -332, 90, 16, 8); ctx.set_source_rgb(0.3, 0.3, 0.4); ctx.fill()
    if screen:
        ctx.save(); rrect(ctx, -150, -300, 300, 600, 22); ctx.clip(); screen(ctx); ctx.restore()
    ctx.restore()
    if buzz > 0.05:
        for sd in (-1, 1):
            for k in range(2):
                xx = x + sd * (200 + k * 34) * s
                line(ctx, [(xx, y - 80 * s), (xx + sd * 14 * s, y), (xx, y + 80 * s)], 8, WHITE, buzz * 0.9)


def mini_card(ctx, lines_, likes=None, author="@bob", acol=RED, y=0, size=30):
    """post card inside a big_phone screen (local coords)"""
    if isinstance(lines_, str):
        lines_ = [lines_]
    h = 100 + len(lines_) * size * 1.25 + (50 if likes is not None else 0)
    rrect(ctx, -135, y - h / 2, 270, h, 22); fill_out(ctx, CARD, 5)
    avatar(ctx, -95, y - h / 2 + 45, 26, acol)
    ptext(ctx, author, -58, y - h / 2 + 55, 26, OUT, 1, "l")
    for i, l in enumerate(lines_):
        ptext(ctx, l, -118, y - h / 2 + 115 + i * size * 1.25, size, OUT, 1, "l")
    if likes is not None:
        heart(ctx, -95, y + h / 2 - 32, 0.45, LIKE)
        ptext(ctx, f"{int(likes):,}".replace(",", "."), -68, y + h / 2 - 22, 28, LIKE, 1, "l")


def thought(ctx, x, y, lines_, sc, src=None, a=1.0, size=54, col=WHITE, txtcol=OUT, icon=None):
    """thought cloud; src = (x,y) of the thinker's head"""
    if sc <= 0.01 or a <= 0:
        return
    if isinstance(lines_, str):
        lines_ = [lines_]
    ctx.save()
    ctx.push_group()
    if src:
        for k, r in enumerate((14, 22, 32)):
            f = (k + 1) / 4
            ctx.new_path(); ctx.arc(lerp(src[0], x, f), lerp(src[1], y, f), r * sc, 0, 2 * math.pi); fill_out(ctx, col, 5)
    ctx.translate(x, y); ctx.scale(sc, sc)
    ctx.select_font_face(FONT, cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD); ctx.set_font_size(size)
    ws = [ctx.text_extents(l).x_advance for l in lines_] if lines_ else [0]
    w = max(max(ws) + 90, 260); h = size * 1.2 * max(1, len(lines_)) + (190 if icon else 70)
    puffs = []
    n = 12
    for k in range(n):
        an = k / n * 2 * math.pi
        puffs.append((math.cos(an) * w / 2, math.sin(an) * h / 2, 0.32 * min(w, h) + 22))
    for (px, py, r) in puffs:
        ctx.new_path(); ctx.arc(px, py, r, 0, 2 * math.pi); fill_out(ctx, col, 7)
    ctx.new_path(); ctx.save(); ctx.scale(w / 2, h / 2); ctx.arc(0, 0, 1, 0, 2 * math.pi); ctx.restore(); ctx.set_source_rgb(*col); ctx.fill()
    for (px, py, r) in puffs:
        ctx.new_path(); ctx.arc(px * 0.97, py * 0.97, r - 6, 0, 2 * math.pi); ctx.set_source_rgb(*col); ctx.fill()
    top = -h / 2 + 40
    if icon:
        icon(ctx, 0, top + 70)
        top += 150
    for i, (l, lw) in enumerate(zip(lines_, ws)):
        ctx.move_to(-lw / 2, top + size * (i * 1.2 + 0.85)); ctx.set_source_rgb(*txtcol); ctx.show_text(l)
    ctx.new_path()
    ctx.pop_group_to_source(); ctx.paint_with_alpha(a)
    ctx.restore()


def burger(ctx, x, y, s=1.0):
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s)
    ctx.new_path(); ctx.arc(0, -10, 70, math.pi, 2 * math.pi); ctx.close_path(); fill_out(ctx, rgb("E8A54B"), 6)
    rrect(ctx, -78, -10, 156, 18, 8); fill_out(ctx, GREEN, 5)
    rrect(ctx, -74, 6, 148, 24, 10); fill_out(ctx, rgb("7A3E22"), 5)
    rrect(ctx, -70, 28, 140, 24, 10); fill_out(ctx, rgb("E8A54B"), 6)
    ctx.restore()


def vacuum(ctx, x, y, s=1.0, t=0.0):
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s)
    rrect(ctx, -70, -60, 120, 110, 40); fill_out(ctx, rgb("8A6DDB"), 6)
    ctx.new_path(); ctx.arc(-40, 52, 18, 0, 2 * math.pi); fill_out(ctx, OUT, 3)
    ctx.new_path(); ctx.arc(30, 52, 18, 0, 2 * math.pi); fill_out(ctx, OUT, 3)
    line(ctx, [(50, -20), (110, -70), (130, 40)], 10, rgb("444455"))
    rrect(ctx, 100, 40, 70, 20, 8); fill_out(ctx, rgb("444455"), 4)
    ctx.restore()
    for k in range(3):
        ph = (t * 1.5 + k / 3) % 1
        ctx.new_path(); ctx.arc(x + 150 * s, y + 50 * s, (20 + ph * 60) * s, -1.2, 1.2)
        ctx.set_source_rgba(*OUT, 1 - ph); ctx.set_line_width(5); ctx.stroke()


def teddy(ctx, x, y, s=1.0, rot=0.0):
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s)
    TB = rgb("B9824E"); TB2 = rgb("E2B98A")
    for ex in (-48, 48):
        ctx.new_path(); ctx.arc(ex, -118, 26, 0, 2 * math.pi); fill_out(ctx, TB, 6)
    ctx.new_path(); ctx.arc(0, 10, 72, 0, 2 * math.pi); fill_out(ctx, TB, 7)
    ctx.new_path(); ctx.arc(0, 20, 40, 0, 2 * math.pi); ctx.set_source_rgb(*TB2); ctx.fill()
    ctx.new_path(); ctx.arc(0, -80, 58, 0, 2 * math.pi); fill_out(ctx, TB, 7)
    ctx.new_path(); ctx.arc(0, -66, 22, 0, 2 * math.pi); ctx.set_source_rgb(*TB2); ctx.fill()
    for ex in (-20, 20):
        ctx.new_path(); ctx.arc(ex, -92, 7, 0, 2 * math.pi); ctx.set_source_rgb(*OUT); ctx.fill()
    ctx.new_path(); ctx.arc(0, -72, 8, 0, 2 * math.pi); ctx.set_source_rgb(*OUT); ctx.fill()
    ctx.restore()


def fish(ctx, x, y, s=1.0, rot=0.0, t=0.0, phone_k=0.0):
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s)
    wag = 0.25 * math.sin(t * 14)
    ctx.save(); ctx.translate(-110, 0); ctx.rotate(wag)
    ctx.new_path(); ctx.move_to(0, 0); ctx.line_to(-80, -60); ctx.line_to(-70, 0); ctx.line_to(-80, 60); ctx.close_path(); fill_out(ctx, ORANGE, 7)
    ctx.restore()
    ctx.new_path(); ctx.save(); ctx.scale(1.5, 1); ctx.arc(0, 0, 80, 0, 2 * math.pi); ctx.restore(); fill_out(ctx, rgb("FF9D4D"), 8)
    ctx.new_path(); ctx.move_to(-20, -70); ctx.curve_to(0, -130, 40, -110, 50, -70); fill_out(ctx, ORANGE, 6)
    ctx.new_path(); ctx.arc(60, -20, 22, 0, 2 * math.pi); fill_out(ctx, WHITE, 5)
    ctx.new_path(); ctx.arc(66, -18, 10, 0, 2 * math.pi); ctx.set_source_rgb(*OUT); ctx.fill()
    for k in range(3):
        ctx.new_path(); ctx.arc(-40 + k * 30, 10, 18, -1.2, 1.2); ctx.set_source_rgba(*OUT, 0.4); ctx.set_line_width(4); ctx.stroke()
    if phone_k > 0:
        ctx.save(); ctx.translate(125, 15); ctx.rotate(-0.3)
        rrect(ctx, -22, -40, 44, 80, 8); fill_out(ctx, NAVY, 5)
        rrect(ctx, -16, -32, 32, 62, 4); ctx.set_source_rgb(*SCREEN1); ctx.fill()
        ctx.restore()
    ctx.restore()


def small_phone(ctx, x, y, s=1.0, rot=0.0, lit=1.0):
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s)
    rrect(ctx, -40, -72, 80, 144, 14); fill_out(ctx, NAVY, 6)
    rrect(ctx, -32, -60, 64, 120, 6); ctx.set_source_rgb(lerp(0.1, SCREEN1[0], lit), lerp(0.1, SCREEN1[1], lit), lerp(0.15, SCREEN1[2], lit)); ctx.fill()
    if lit > 0.3:
        heart(ctx, 0, -10, 0.5, LIKE, lit)
        rrect(ctx, -22, 22, 44, 10, 4); ctx.set_source_rgba(1, 1, 1, 0.7 * lit); ctx.fill()
    ctx.restore()


def red_badge(ctx, x, y, n, sc=1.0):
    if sc <= 0.01:
        return
    ctx.new_path(); ctx.arc(x, y, 34 * sc, 0, 2 * math.pi); fill_out(ctx, LIKE, 5)
    text_out(ctx, str(n), x, y + 14 * sc, 40 * sc, WHITE, sw=1)


# ------------------------------------------------------------------ backgrounds
def bus_bg(ctx, t, off=0.0):
    ctx.new_path(); ctx.rectangle(-600, -600, W + 1200, FLOOR + 600); ctx.set_source_rgb(*rgb("D9E2EC")); ctx.fill()
    # windows with the city scrolling past
    ctx.save(); ctx.rectangle(-600, 560, W + 1200, 420); ctx.clip()
    g = cairo.LinearGradient(0, 560, 0, 980); g.add_color_stop_rgb(0, 0.45, 0.7, 0.95); g.add_color_stop_rgb(1, 0.8, 0.9, 1)
    ctx.rectangle(-600, 560, W + 1200, 420); ctx.set_source(g); ctx.fill()
    skyline(ctx, off, base=1010, a=1.0, sc=0.55, seed=5)
    for k in range(-1, 6):
        tx = (k * 420 - off * 1.6) % 2100 - 500
        tree(ctx, tx, 0.55)
    ctx.restore()
    for wx in range(-600, W + 600, 330):
        rrect(ctx, wx - 14, 550, 28, 440, 6); fill_out(ctx, rgb("8C99AB"), 6)
    line(ctx, [(-600, 560), (W + 600, 560)], 10); line(ctx, [(-600, 980), (W + 600, 980)], 10)
    # ceiling rail + straps
    line(ctx, [(-600, 470), (W + 600, 470)], 16, rgb("C8C8D0"))
    for sx in (140, 420, 700, 980):
        sw = 8 * math.sin(t * 3 + sx)
        line(ctx, [(sx, 470), (sx + sw, 540)], 6, rgb("555566"))
        ctx.new_path(); ctx.arc(sx + sw, 560, 22, 0, 2 * math.pi); ctx.set_source_rgb(*OUT); ctx.set_line_width(8); ctx.stroke()
    ctx.rectangle(-600, FLOOR, W + 1200, H); ctx.set_source_rgb(*rgb("5A6070")); ctx.fill()
    line(ctx, [(-600, FLOOR), (W + 600, FLOOR)], 6, OUT)
    # yellow pole
    line(ctx, [(880, 470), (880, FLOOR)], 26, rgb("F2C230"))


def bus_seat(ctx, x):
    rrect(ctx, x - 150, FLOOR - 420, 50, 330, 20); fill_out(ctx, rgb("3B6FB6"), 8)
    rrect(ctx, x - 150, FLOOR - 170, 300, 70, 20); fill_out(ctx, rgb("3B6FB6"), 8)
    rrect(ctx, x - 20, FLOOR - 100, 40, 100, 8); fill_out(ctx, rgb("707090"), 6)


def projector_screen(ctx, k=1.0, content=None):
    rrect(ctx, 150, 520, 780, 400, 6); fill_out(ctx, rgb("F4F6FA"), 9)
    line(ctx, [(130, 510), (950, 510)], 16, rgb("707090"))
    if content and k > 0:
        ctx.save(); rrect(ctx, 160, 530, 760, 380, 4); ctx.clip()
        ctx.set_source_rgba(0.6, 0.85, 1.0, 0.35 * k); ctx.paint()
        content(ctx); ctx.restore()


def beamer(ctx, x, y, on=0.0):
    line(ctx, [(x, 0), (x, y - 40)], 10, rgb("707090"))
    rrect(ctx, x - 80, y - 40, 160, 70, 14); fill_out(ctx, rgb("DDE"), 7) if False else fill_out(ctx, rgb("D8DCE6"), 7)
    ctx.new_path(); ctx.arc(x - 85, y - 5, 22, 0, 2 * math.pi); fill_out(ctx, rgb("333344"), 5)
    if on > 0:
        ctx.new_path(); ctx.move_to(x - 100, y - 20); ctx.line_to(160, 530); ctx.line_to(160, 910); ctx.line_to(x - 100, y + 10); ctx.close_path()
        ctx.set_source_rgba(1, 1, 0.85, 0.18 * on); ctx.fill()


def market_bg(ctx, t, glow=0.0, dusk=0.0):
    g = cairo.LinearGradient(0, 0, 0, FLOOR)
    g.add_color_stop_rgb(0, lerp(0.35, 0.25, dusk), lerp(0.6, 0.25, dusk), lerp(0.92, 0.55, dusk))
    g.add_color_stop_rgb(1, lerp(0.75, 0.95, dusk), lerp(0.88, 0.6, dusk), lerp(0.98, 0.55, dusk))
    ctx.rectangle(-600, -600, W + 1200, FLOOR + 600); ctx.set_source(g); ctx.fill()
    cols = [rgb("E8B07A"), rgb("D98A8A"), rgb("9FC7A8"), rgb("E6D27A"), rgb("A9B8E0"), rgb("E8B07A")]
    for i, cx in enumerate(range(-300, W + 400, 230)):
        hgt = 700 + 120 * ((i * 37) % 3)
        rrect(ctx, cx, FLOOR - hgt, 230, hgt, 0); fill_out(ctx, cols[i % 6], 8)
        ctx.new_path(); ctx.move_to(cx - 10, FLOOR - hgt); ctx.line_to(cx + 115, FLOOR - hgt - 120); ctx.line_to(cx + 240, FLOOR - hgt); ctx.close_path()
        fill_out(ctx, BRICK, 8)
        for r in range(3):
            for c_ in range(2):
                rrect(ctx, cx + 40 + c_ * 90, FLOOR - hgt + 80 + r * 170, 60, 90, 6); fill_out(ctx, rgb("9fd3ff"), 5)
    ctx.rectangle(-600, FLOOR, W + 1200, H); ctx.set_source_rgb(*rgb("B8AFA0")); ctx.fill()
    for r in range(6):
        for c_ in range(-4, 16):
            ctx.new_path(); ctx.arc(c_ * 90 + (r % 2) * 45, FLOOR + 30 + r * 70, 30, 0, 2 * math.pi)
            ctx.set_source_rgba(0, 0, 0, 0.08); ctx.fill()
    line(ctx, [(-600, FLOOR), (W + 600, FLOOR)], 6, OUT)


def led_board(ctx, x, y, w, h, lines_, k=1.0, t=0.0, scroll=0.0):
    for lx in (x - w / 2 + 80, x + w / 2 - 80):
        rrect(ctx, lx - 20, y + h / 2, 40, 900, 8); fill_out(ctx, rgb("555566"), 7)
    rrect(ctx, x - w / 2 - 20, y - h / 2 - 20, w + 40, h + 40, 20); fill_out(ctx, rgb("333344"), 9)
    rrect(ctx, x - w / 2, y - h / 2, w, h, 8); ctx.set_source_rgb(0.04, 0.04, 0.08); ctx.fill()
    ctx.save(); rrect(ctx, x - w / 2, y - h / 2, w, h, 8); ctx.clip()
    # dot grid
    for gx in range(int(x - w / 2), int(x + w / 2), 22):
        for gy in range(int(y - h / 2), int(y + h / 2), 22):
            ctx.rectangle(gx + 8, gy + 8, 6, 6)
    ctx.set_source_rgba(1, 1, 1, 0.05); ctx.fill()
    if k > 0:
        n = len(lines_)
        for i, l in enumerate(lines_):
            yy = y - (n - 1) * 60 + i * 120 + 40
            fl = 0.85 + 0.15 * math.sin(t * 20 + i)
            ctx.select_font_face(FONT, cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD); ctx.set_font_size(100)
            e = ctx.text_extents(l)
            xx = x - e.width / 2 - e.x_bearing + scroll
            for gw, al in ((14, 0.25), (6, 0.5)):
                ctx.move_to(xx, yy); ctx.text_path(l); ctx.set_source_rgba(1, 0.4, 0.6, al * k * fl); ctx.set_line_width(gw); ctx.stroke()
            ctx.move_to(xx, yy); ctx.text_path(l); ctx.set_source_rgba(1, 0.85, 0.9, k * fl); ctx.fill()
    ctx.restore()


def river_bg(ctx, t, dusk=0.0):
    g = cairo.LinearGradient(0, 0, 0, FLOOR)
    g.add_color_stop_rgb(0, lerp(0.4, 0.35, dusk), lerp(0.55, 0.3, dusk), lerp(0.8, 0.5, dusk))
    g.add_color_stop_rgb(1, lerp(0.7, 0.9, dusk), lerp(0.78, 0.6, dusk), lerp(0.9, 0.6, dusk))
    ctx.rectangle(-600, -600, W + 1200, FLOOR + 600); ctx.set_source(g); ctx.fill()
    # grey clouds
    for k, (cx, cy) in enumerate(((180, 640), (700, 560), (980, 720))):
        cx2 = cx + 20 * math.sin(t * 0.4 + k)
        for dx, dy, r in ((-60, 10, 60), (0, -20, 80), (70, 10, 60)):
            ctx.new_path(); ctx.arc(cx2 + dx, cy + dy, r, 0, 2 * math.pi); ctx.set_source_rgba(0.8, 0.82, 0.88, 0.9); ctx.fill()
    for tx in (-40, 220, 900, 1100):
        tree(ctx, tx, 0.9, 0.02 * math.sin(t + tx))
    # grass bank left, water right/bottom
    ctx.rectangle(-600, FLOOR - 40, W + 1200, H); ctx.set_source_rgb(*rgb("6BBF59")); ctx.fill()
    ctx.new_path(); ctx.move_to(380, FLOOR - 40)
    for k in range(0, 30):
        xx = 380 + k * 40
        ctx.line_to(xx, FLOOR - 30 + 8 * math.sin(xx * 0.03 + t * 2))
    ctx.line_to(W + 600, FLOOR - 30); ctx.line_to(W + 600, H + 600); ctx.line_to(250, H + 600); ctx.close_path()
    ctx.set_source_rgb(*RIVER); ctx.fill()
    for k in range(8):
        xx = 450 + (k * 130 + t * 60) % 700
        yy = FLOOR + 60 + (k % 4) * 90
        line(ctx, [(xx, yy), (xx + 60, yy)], 6, WHITE, 0.5)
    # railing
    for px in range(-40, 420, 110):
        line(ctx, [(px, FLOOR - 40), (px, FLOOR - 200)], 14, rgb("8B5A3C"))
    line(ctx, [(-100, FLOOR - 190), (400, FLOOR - 190)], 14, rgb("8B5A3C"))


def river_front(ctx, t):
    ctx.new_path(); ctx.move_to(250, H + 600)
    for k in range(0, 30):
        xx = 300 + k * 40
        ctx.line_to(xx, FLOOR + 30 + 10 * math.sin(xx * 0.025 + t * 2.4 + 1))
    ctx.line_to(W + 600, H + 600); ctx.close_path(); ctx.set_source_rgba(*RIVER, 0.75); ctx.fill()


def drops(ctx, t, t0, x, y, n=22, power=1.0, seed=3, grav=2200, col=(0.7, 0.85, 1.0)):
    d = t - t0
    if d < 0 or d > 1.4:
        return
    r = random.Random(seed)
    for k in range(n):
        an = r.uniform(-math.pi * 0.95, -math.pi * 0.05)
        sp = r.uniform(500, 1300) * power
        px = x + math.cos(an) * sp * d; py = y + math.sin(an) * sp * d + 0.5 * grav * d * d
        ctx.new_path(); ctx.save(); ctx.translate(px, py); ctx.scale(1, 1.4); ctx.arc(0, 0, r.uniform(10, 22), 0, 2 * math.pi); ctx.restore()
        ctx.set_source_rgba(*col, 0.9 * (1 - d / 1.4)); ctx.fill()


def door_bg(ctx, t, door_k=0.0, light=1.0):
    g = cairo.LinearGradient(0, 0, 0, FLOOR)
    g.add_color_stop_rgb(0, 0.22, 0.16, 0.42); g.add_color_stop_rgb(1, 0.95, 0.55, 0.45)
    ctx.rectangle(-600, -600, W + 1200, FLOOR + 600); ctx.set_source(g); ctx.fill()
    for i, (sx, sy) in enumerate(((120, 300), (300, 420), (980, 350), (850, 220))):
        sparkle(ctx, sx, sy, 12 * (0.6 + 0.4 * math.sin(t * 3 + i)))
    # house wall
    rrect(ctx, -200, 520, 1480, FLOOR - 520, 0); fill_out(ctx, rgb("E6C9A0"), 10)
    for by in range(560, FLOOR, 70):
        line(ctx, [(-200, by), (1280, by)], 3, rgb("CDAE84"))
    # window
    rrect(ctx, 80, 700, 220, 240, 10); fill_out(ctx, rgb("FFE9A8"), 8)
    line(ctx, [(190, 700), (190, 940)], 7); line(ctx, [(80, 820), (300, 820)], 7)
    # door frame + opening
    rrect(ctx, 520, 780, 340, FLOOR - 780, 6); fill_out(ctx, rgb("2a2040"), 10)
    ctx.new_path(); ctx.rectangle(530, 790, 320, FLOOR - 790); ctx.set_source_rgba(1, 0.85, 0.5, 0.6 * door_k); ctx.fill()
    dw = 320 * (1 - 0.8 * door_k)
    rrect(ctx, 530, 790, dw, FLOOR - 790, 4); fill_out(ctx, rgb("8B3A3A"), 8)
    if dw > 60:
        ctx.new_path(); ctx.arc(530 + dw - 40, 1150, 14, 0, 2 * math.pi); fill_out(ctx, GOLD, 4)
    # lamp
    rrect(ctx, 905, 760, 50, 80, 10); fill_out(ctx, rgb("FFE14D"), 6)
    if light > 0:
        gl = cairo.RadialGradient(930, 800, 10, 930, 800, 260)
        gl.add_color_stop_rgba(0, 1, 0.9, 0.5, 0.45 * light); gl.add_color_stop_rgba(1, 1, 0.9, 0.5, 0)
        ctx.set_source(gl); ctx.arc(930, 800, 260, 0, 2 * math.pi); ctx.fill()
    ctx.rectangle(-600, FLOOR, W + 1200, H); ctx.set_source_rgb(*rgb("7a6a5a")); ctx.fill()
    line(ctx, [(-600, FLOOR), (W + 600, FLOOR)], 6, OUT)


def holding(p, side=1, ang=2.2):
    """arm raised in front to hold a phone; returns approx hand position"""
    s = p["s"]
    a = ang if side > 0 else -ang
    if side > 0:
        p["arm_r"] = a
    else:
        p["arm_l"] = a
    x0 = p["x"] + side * 122 * s * (-1 if p.get("mirror") else 1)
    y0 = p["y"] - (240 + 92) * s
    return x0 + math.sin(a) * 172 * s * (-1 if p.get("mirror") else 1), y0 + math.cos(a) * 172 * s


# ------------------------------------------------------------------ captions
CAPTIONS_RAW = [
    "Was wäre, wenn dein *Handy* jeden *Gedanken* sofort *postet?*",
    "Montagmorgen im *Bus:* Bob denkt *„Ich* *hab* *Hunger“* – und *zack,* online!",
    "*100* *Likes* in drei Sekunden! Bob ist plötzlich *berühmt!*",
    "Doch in *Mathe* denkt er: *„Der* *Lehrer* *klingt* *wie* *ein* *Staubsauger.“*",
    "*Gepostet!* Auf jedem Handy – und auf dem *Beamer!*",
    "Der Lehrer wird *knallrot* – und die ganze Klasse *lacht.*",
    "Bob versucht, an *gar* *nichts* zu denken… dann läuft *Lena* vorbei.",
    "*Nicht* *denken…* *nicht* *denken…* *nicht* *denken…*",
    "*Zu* *spät!* *„Lena* *ist* *wunderschön“* – auf der riesigen *Anzeigetafel!*",
    "*Kevin* lacht sich kaputt und *teilt* den Post mit der *ganzen* *Stadt.*",
    "Bob rennt zum *Fluss* und wirft sein Handy ins *Wasser.*",
    "Aber ein *Fisch* bringt es zurück – und es postet: *„Mir* *ist* *kalt.“*",
    "Am Abend *klopft* es: *Lena* steht vor der Tür.",
    "Auf ihrem Display erscheint ein neuer Post…",
    "Beide werden *knallrot* – und zum ersten Mal ist es *ganz* *still* in Bobs Kopf.",
    "Und *Kevin?* Sein Handy postet: *„Ich* *schlafe* *noch* *mit* *Teddy.“*",
    "Doch dann vibriert Bobs Handy wieder…",
]
CAPTIONS = [(ST[i], ST[i + 1], txt) for i, txt in enumerate(CAPTIONS_RAW)]
IMPACTS = []
LAB = []


# ------------------------------------------------------------------ scenes
def S0(t, u, d):
    """hook: Bob thinks – the phone posts it instantly, cards burst out"""
    w, top, ui = [], [], []
    hk, gd, po = K(0, 1.2), K(0, 1.92), K(0, 3.12)
    w.append(lambda c: dark_bg(c, t))
    p = bob(x=380, s=1.05, look=(0.6, -0.3), mouth="smile", ma=0.7)
    hx, hy = holding(p, 1, 2.3)
    if u > po:
        p.update(mouth="o", ma=1.3, es=1.6, brow=0.9, arm_l=-2.4, look=(0.8, -0.5))
    w.append(lambda c: draw_bob(c, p))
    bz = 1.0 if u > po else (0.5 if u > hk else 0)
    w.append(lambda c: big_phone(c, hx + 70, hy - 120, 0.62, -0.1, None, bz, t))
    if u > gd - 0.2 and u < po + 0.2:
        ui.append(lambda c: thought(c, 680, 780, ["Hmm…?"], pop_in(u, gd - 0.2), (440, 860), 1 - prog(u, po, po + 0.2)))
    if u > po - 0.1:
        def cards(c):
            for i in range(6):
                k = eo(prog(u, po + i * 0.05, po + 0.6 + i * 0.05))
                an = -2.6 + i * 0.42
                cx = hx + 70 + math.cos(an) * 430 * k; cy = hy - 60 + math.sin(an) * 330 * k
                post_card(c, cx, cy, ["…"], 0.45 * k, likes=None, rot=(i - 2.5) * 0.15, w=520)
        ui.append(cards)
        LAB.append(lambda c: wobble_text(c, "GEPOSTET?!", 540, 1730, 130 * eback(prog(u, po, po + 0.25)), YEL, t, sw=18))
    else:
        LAB.append(lambda c: text_out(c, "ACHTUNG…", 540, 1730, 110 * pop_in(u, 0.05), WHITE, sw=16))
    for k, xx in enumerate((150, 920, 820)):
        ui.append(lambda c, k=k, xx=xx: red_badge(c, xx, 1100 - k * 180, 1 + k * 4, pop_in(u, po + 0.1 * k)))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[0] + po, 0.18, (0.8, 0.9, 1))],
                cam=dict(z=1.15 - 0.15 * eo(prog(u, po - 0.2, po + 0.4)), fx=lerp(480, 540, prog(u, 0, d)), fy=lerp(1000, 960, prog(u, 0, d))))


def S1(t, u, d):
    w, top, ui = [], [], []
    bu, hu, za, on = K(1, 4.96), K(1, 6.8), K(1, 7.84), K(1, 8.96)
    off = u * 260
    shake = 6 * math.sin(u * 23)
    w.append(lambda c: bus_bg(c, t, off))
    w.append(lambda c: bus_seat(c, 420))
    other = tom(x=860, s=0.8, mirror=True, mouth="line", look=(-0.3, 0.3), arm_r=-2.7)
    w.append(lambda c: draw_bob(c, other))
    p = bob(x=420, y=FLOOR - 70 + shake * 0.3, s=0.95, sit=1.0, look=(0.6, 0.4), mouth="line", ma=0.6, es=0.8, blink=0.6)
    hx, hy = holding(p, 1, 2.0)
    if u > hu:
        p.update(mouth="wavy", ma=0.9, look=(0.3, -0.6), es=1.0, blink=1.0)
    if u > za:
        p.update(mouth="o", ma=1.3, es=1.6, brow=0.9, look=(0.9, 0.5))
    w.append(lambda c: draw_bob(c, p))
    w.append(lambda c: big_phone(c, hx + 50, hy - 70, 0.42, 0.15, (lambda cc: mini_card(cc, ["Ich hab", "Hunger"], likes=int(3 * max(0, u - za) * 10)) if u > za else None), 1.0 if za < u < za + 0.6 else 0, t))
    if u > hu - 0.2:
        ui.append(lambda c: thought(c, 330, 720, ["Ich hab Hunger…"], pop_in(u, hu - 0.2) * 0.85, (420, 980), 1, 50, icon=lambda cc, x, y: burger(cc, x, y, 0.8)))
    if u > za:
        ui.append(lambda c: speed_lines(c, hx + 60, hy - 160, 1, 0.8, 5, t))
        LAB.append(lambda c: wobble_text(c, "ZACK – ONLINE!", 540, 1730, 110 * eback(prog(u, za, za + 0.25)), YEL, t, sw=16))
    else:
        LAB.append(lambda c: text_out(c, "MONTAG, 7:45", 540, 1730, 96 * pop_in(u, 0.1), WHITE, sw=14))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[1] + za, 0.15)],
                cam=dict(z=1.0 + 0.2 * eio(prog(u, za - 0.4, za + 0.3)), fx=lerp(540, 520, prog(u, za, d)), fy=lerp(1000, 980, prog(u, za, d)) + shake * 0.2))


def S2(t, u, d):
    w, top, ui = [], [], []
    hu, se, be = K(2, 10.13), K(2, 11.28), K(2, 13.04)
    w.append(lambda c: bus_bg(c, t, 1000 + u * 260))
    likes = int(100 * eo(prog(u, hu, se + 0.5)))
    # passengers all look at their phones and cheer
    fans = [ali(x=150, s=0.75, mouth="grin", happy=u > se, arm_l=-2.6 * (u > se), look=(0.4, 0.3)),
            mia(x=920, s=0.75, mirror=True, mouth="grin", happy=u > se, look=(-0.4, 0.3)),
            tom(x=760, s=0.72, mirror=True, mouth="o" if u < be else "grin", ma=1.0, look=(-0.6, 0))]
    for f in fans:
        hx, hy = holding(f, 1, 2.3)
        w.append(lambda c, f=f, hx=hx, hy=hy: (draw_bob(c, f), small_phone(c, hx, hy - 50, 0.8, 0.1, 1.0)))
    jump = abs(math.sin(u * 7)) * 90 * prog(u, be - 0.2, be)
    p = bob(x=460, y=FLOOR - jump, s=1.0, mouth="grin", ma=1.1, happy=True, arm_l=-2.6, arm_r=2.6, stars=prog(u, be, be + 0.3))
    w.append(lambda c: draw_bob(c, p))
    ui.append(lambda c: post_card(c, 540, 820, ["Ich hab Hunger"], eback(prog(u, 0.0, 0.35)) * 0.9, likes=likes, w=720, rot=0.04 * math.sin(u * 3)))
    for k in range(0, 4):
        ui.append(lambda c, k=k: hearts_burst(c, t, ST[2] + hu + k * 0.45, 300 + k * 160, 900, 6, 20 + k, 260))
    if u > be:
        LAB.append(lambda c: wobble_text(c, "BERÜHMT!", 540, 1730, 130 * eback(prog(u, be, be + 0.25)), YEL, t, sw=18))
        ui.append(lambda c: confetti(c, t, ST[2] + be, 40))
    elif u > hu:
        LAB.append(lambda c: text_out(c, f"{likes} LIKES!", 540, 1730, 120 * eback(prog(u, hu, hu + 0.25)), LIKE, sw=16))
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.0 + 0.05 * math.sin(u * 2), fx=540, fy=1000))


def school_room(c, t):
    classroom_bg(c)


def S3(t, u, d):
    w, top, ui = [], [], []
    ma, le, sa = K(3, 14.24), K(3, 15.92), K(3, 16.8)
    w.append(lambda c: classroom_bg(c))
    w.append(lambda c: text_out(c, "a² + b² = c²", 540, 760, 80, WHITE, 0.85, sw=1))
    T_ = teacher(x=800, s=1.05, mirror=True, look=(-0.7, 0), mouth="o", ma=0.4 + 0.6 * abs(math.sin(u * 13)), arm_l=-2.0 - 0.3 * math.sin(u * 4))
    w.append(lambda c: (draw_bob(c, T_), glasses(c, T_)))

    def waves(c):
        hx, hy = head_pos(T_)
        for k in range(4):
            ph = (u * 1.6 + k / 4) % 1
            c.new_path(); c.arc(hx - 120, hy + 40, 60 + ph * 200, math.pi - 0.6, math.pi + 0.6)
            c.set_source_rgba(1, 1, 1, 0.7 * (1 - ph)); c.set_line_width(8); c.stroke()
    w.append(waves)
    p = bob(x=300, s=0.95, sit=1.0, look=(0.9, -0.3), mouth="line", ma=0.6, es=0.7, blink=0.55, head_rot=0.12 * math.sin(u * 2))
    if u > sa:
        p.update(mouth="grin", ma=0.8, es=1.0, blink=1.0)
    w.append(lambda c: draw_bob(c, p))
    w.append(lambda c: desk(c, 300))
    if u > le - 0.3:
        ui.append(lambda c: thought(c, 400, 640, ["klingt wie ein", "Staubsauger…"], pop_in(u, le - 0.3) * 0.85, (300, 920), 1, 50,
                                    icon=lambda cc, x, y: vacuum(cc, x - 30, y, 0.8, t)))
    if u > sa:
        ui.append(lambda c: text_out(c, "WRRRRR…", 760, 1200, 70 * eback(prog(u, sa, sa + 0.2)), GREY, sw=10))
        LAB.append(lambda c: wobble_text(c, "OH-OH…", 540, 1730, 110 * eback(prog(u, sa + 0.3, sa + 0.55)), YEL, t, sw=16))
    else:
        LAB.append(lambda c: text_out(c, "MATHE", 540, 1730, 110 * pop_in(u, ma - 0.1), WHITE, sw=16))
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.0 + 0.1 * eio(prog(u, 0, d)), fx=lerp(600, 450, prog(u, le - 0.3, le + 0.5)), fy=1000))


def S4(t, u, d):
    w, top, ui = [], [], []
    ge, ha, be = K(4, 18.07), K(4, 19.76), K(4, 21.52)
    on = prog(u, be - 0.2, be + 0.2)
    w.append(lambda c: classroom_bg(c))
    w.append(lambda c: projector_screen(c, on, lambda cc: post_card(cc, 540, 720, ["Der Lehrer klingt wie", "ein Staubsauger."], eback(on) * 0.85, likes=int(30 * prog(u, be, d) * 10), w=820, txt_size=50)))
    w.append(lambda c: beamer(c, 540, 260, on))
    # students in the front row (backs), phones buzzing
    studs = [(mia, 130, 0), (ali, 380, 1), (tom, 700, 2), (lena, 950, 3)]
    for fn, x, i in studs:
        f = fn(x=x, y=FLOOR + 200, s=0.7, look=(0, -1), mouth="o" if u > ha else "line", ma=1.0, es=1.2, arm_l=-2.2, arm_r=2.2 if u > ha else 0.2)
        lit = prog(u, ha + 0.12 * i, ha + 0.12 * i + 0.15)
        w.append(lambda c, f=f, x=x, lit=lit: (draw_bob(c, f), small_phone(c, x + 70, FLOOR - 60, 0.9, 0.2, lit) if lit > 0 else None))
    p = bob(x=540, y=FLOOR + 40, s=0.9, look=(0, -0.8), mouth="o", ma=1.3, es=1.7, brow=0.9, arm_l=-2.6, arm_r=2.6)
    if u < ge:
        p.update(mouth="line", es=1.0, brow=None, arm_l=-0.2, arm_r=0.2)
    w.append(lambda c: draw_bob(c, p))
    if u > ge:
        ui.append(lambda c: sweat(c, 540, FLOOR - 470, t, 0.8))
    if u > be:
        LAB.append(lambda c: wobble_text(c, "AUF DEM BEAMER!", 540, 1730, 100 * eback(prog(u, be, be + 0.25)), RED, t, sw=16))
    elif u > ge:
        LAB.append(lambda c: wobble_text(c, "GEPOSTET!", 540, 1730, 130 * eback(prog(u, ge, ge + 0.2)), RED, t, sw=18))
    for i in range(4):
        ui.append(lambda c, i=i: red_badge(c, studs[i][1] + 100, FLOOR - 150, 1, pop_in(u, ha + 0.12 * i)))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[4] + ge, 0.2, (1, 0.9, 0.9)), lambda c: flash(c, t, ST[4] + be, 0.15)],
                cam=dict(z=1.0 + 0.08 * eio(prog(u, be, d)), fx=540, fy=lerp(1050, 900, prog(u, be - 0.3, be + 0.5))))


def S5(t, u, d):
    w, top, ui = [], [], []
    kn, la = K(5, 23.12), K(5, 25.12)
    rk = eio(prog(u, kn - 0.2, kn + 0.6))
    w.append(lambda c: classroom_bg(c))
    w.append(lambda c: projector_screen(c, 1, lambda cc: post_card(cc, 540, 720, ["Der Lehrer klingt wie", "ein Staubsauger."], 0.85, likes=300 + int(u * 400), w=820, txt_size=50)))
    tcol = (lerp(0.43, 0.95, rk), lerp(0.5, 0.2, rk), lerp(0.6, 0.2, rk))
    puff = 1 + 0.05 * rk * math.sin(u * 20)
    T_ = teacher(x=560, s=1.15, body=tcol, sx=puff, look=(0, 0.2), mouth="wavy" if u > kn else "line", ma=1.0, es=1.3, brow=0.9,
                 blush=rk * 1.5, arm_l=-0.6, arm_r=0.6, head_rot=0.03 * math.sin(u * 30) * rk)
    w.append(lambda c: (draw_bob(c, T_), glasses(c, T_)))
    if u > kn:
        def steam(c):
            hx, hy = head_pos(T_)
            for sd in (-1, 1):
                for k in range(3):
                    ph = (u * 1.5 + k / 3) % 1
                    c.new_path(); c.arc(hx + sd * (190 + ph * 80), hy - 120 - ph * 200, 25 + ph * 30, 0, 2 * math.pi)
                    c.set_source_rgba(1, 1, 1, 0.8 * (1 - ph)); c.fill()
        w.append(steam)
    w.append(lambda c: crowd_heads(c, t, 7, FLOOR + 260, prog(u, la - 0.4, la)))
    if u > la:
        LAB.append(lambda c: wobble_text(c, "HAHAHA!", 540, 1730, 130 * eback(prog(u, la, la + 0.2)), YEL, t, sw=18))
    elif u > kn:
        LAB.append(lambda c: wobble_text(c, "KNALLROT!", 540, 1730, 120 * eback(prog(u, kn, kn + 0.2)), RED, t, sw=16))
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.25 - 0.25 * eio(prog(u, la - 0.5, la + 0.2)), fx=560, fy=lerp(880, 1000, prog(u, la - 0.5, la + 0.2))))


def S6(t, u, d):
    w, top, ui = [], [], []
    ve, ni, le = K(6, 26.08), K(6, 26.88), K(6, 29.12)
    w.append(lambda c: B.background(c))
    from bob16 import schoolyard_bg
    w.append(lambda c: schoolyard_bg(c, t))
    p = bob(x=360, s=1.0, look=(0, 0), mouth="line", ma=0.5, blink=0.0 if u < le else 1.0, brow=-0.6, arm_l=-0.8, arm_r=0.8)
    if u > le:
        p.update(look=(1, 0), es=1.5, mouth="o", ma=1.0, blush=prog(u, le, le + 0.4), brow=None)
    w.append(lambda c: draw_bob(c, p))
    lx = lerp(1250, 760, eo(prog(u, le - 0.9, le + 0.4))) - 120 * prog(u, le + 0.4, d)
    L = lena(x=lx, s=1.0, mirror=True, look=(-0.4, 0), mouth="smile", ma=0.7, happy=True)
    walk(L, u, 10, 0.3)
    w.append(lambda c: draw_bob(c, L))
    if u < le:
        ui.append(lambda c: thought(c, 360, 650, ["…"], pop_in(u, ni - 0.2) * 0.8, (360, 840)))
        LAB.append(lambda c: text_out(c, "LEER DENKEN…", 540, 1730, 100 * pop_in(u, ve), WHITE, sw=14))
    else:
        ui.append(lambda c: hearts_burst(c, t, ST[6] + le, 360, 900, 6, 3, 160))
        LAB.append(lambda c: wobble_text(c, "OH NEIN… LENA!", 540, 1730, 100 * eback(prog(u, le, le + 0.25)), PINK, t, sw=16))
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.0 + 0.12 * eio(prog(u, le - 0.3, d)), fx=lerp(540, 500, prog(u, le, d)), fy=1000))


def S7(t, u, d):
    w, top, ui = [], [], []
    n1, n2, n3 = K(7, 30.31), K(7, 31.32), K(7, 32.36)
    from bob16 import schoolyard_bg
    w.append(lambda c: schoolyard_bg(c, t))
    stress = prog(u, 0, d)
    p = bob(x=540 + 8 * math.sin(u * 30) * stress, s=1.15, look=(0, 0), mouth="wavy", ma=1.0, es=1.4, brow=0.9,
            arm_l=-2.9, arm_r=2.9, blush=0.5, head_rot=0.06 * math.sin(u * 9))
    w.append(lambda c: draw_bob(c, p))
    ui.append(lambda c: sweat(c, 540, FLOOR - 640, t, 1.0))
    # heart cloud growing despite trying
    hk = prog(u, n1, d)
    ui.append(lambda c: thought(c, 560, 600, [], 0.4 + 0.5 * eo(hk), (540, 820), 1, icon=lambda cc, x, y: heart(cc, x, y + 10, 1.4 + 0.25 * math.sin(t * 9), PINK)))
    for i, (tt, yy) in enumerate(((n1, 1560), (n2, 1680), (n3, 1800))):
        if u > tt:
            LAB.append(lambda c, tt=tt, yy=yy, i=i: text_out(c, "NICHT DENKEN!", 540 + 10 * math.sin(t * 20 + i), yy - 60, (86 + 10 * i) * eback(prog(u, tt, tt + 0.2)), [WHITE, YEL, RED][i], sw=14))
    return dict(world=w, top=top, ui=ui, post=[lambda c: vignette(c, (0.5, 0, 0.2), 0.2 + 0.3 * stress)],
                cam=dict(z=1.05 + 0.25 * eio(stress), fx=540, fy=lerp(1000, 900, stress)))


def S8(t, u, d):
    w, top, ui = [], [], []
    zs, le, an = K(8, 33.76), K(8, 34.96), K(8, 38.0)
    on = prog(u, le - 0.15, le + 0.1)
    w.append(lambda c: market_bg(c, t))
    w.append(lambda c: led_board(c, 540, 780, 900, 330, ["Lena ist", "wunderschön"], on, t))
    if on > 0:
        w.append(lambda c: (heart(c, 140, 630, 0.8 + 0.1 * math.sin(t * 8), PINK, on), heart(c, 940, 630, 0.8 + 0.1 * math.sin(t * 8 + 1), PINK, on)))
    w.append(lambda c: crowd_heads(c, t, 8, FLOOR + 300, 0.3 + 0.7 * prog(u, an - 0.3, an)))
    p = bob(x=540, y=FLOOR + 80, s=0.75, look=(0, -1), mouth="o", ma=1.3, es=1.8, brow=0.9, arm_l=-2.7, arm_r=2.7, blush=0.6)
    w.append(lambda c: draw_bob(c, p))
    if u > zs:
        LAB.append(lambda c: wobble_text(c, "ZU SPÄT!", 540, 1730, 130 * eback(prog(u, zs, zs + 0.2)), RED, t, sw=18))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[8] + le, 0.2, (1, 0.8, 0.9))],
                cam=dict(z=lerp(1.35, 1.0, eio(prog(u, an - 0.6, an + 0.3))), fx=540, fy=lerp(650, 1000, eio(prog(u, an - 0.6, an + 0.3)))))


def S9(t, u, d):
    w, top, ui = [], [], []
    ke, te, st_ = K(9, 39.76), K(9, 41.24), K(9, 42.72)
    w.append(lambda c: market_bg(c, t, dusk=0.0))
    Kv = kev(x=520, s=1.0, look=(0.4, 0.2), mouth="grin", ma=1.2, happy=True, brow=-0.8, head_rot=0.08 * math.sin(u * 12),
             arm_l=-0.5 - 0.2 * math.sin(u * 14))
    hx, hy = holding(Kv, 1, 2.3)
    if u > te:
        Kv.update(arm_r=2.8)
        hx, hy = Kv["x"] + 122 + math.sin(2.8) * 172, Kv["y"] - 332 + math.cos(2.8) * 172
    w.append(lambda c: (draw_bob(c, Kv), small_phone(c, hx + 10, hy - 60, 1.1, 0.1, 1.0)))
    if u < te:
        ui.append(lambda c: text_out(c, "HAHA!", 300 + 10 * math.sin(t * 15), 900, 80 * pop_in(u, ke), GREEN, sw=12))
    if u > te:
        def share(c):
            for i in range(14):
                k = prog(u, te + i * 0.08, te + i * 0.08 + 0.9)
                if k <= 0:
                    continue
                an = -math.pi + i / 13 * math.pi
                r = 120 + 800 * eo(k)
                px, py = hx + math.cos(an) * r, hy - 60 + math.sin(an) * r * 0.9
                small_phone(c, px, py, 0.55 * eback(min(1, k * 2)), an + math.pi / 2, 1.0)
                if k > 0.6:
                    heart(c, px + 30, py - 50, 0.4, LIKE, 1 - prog(k, 0.8, 1))
        ui.append(share)
    if u > st_:
        LAB.append(lambda c: wobble_text(c, "10.000× GETEILT!", 540, 1730, 100 * eback(prog(u, st_, st_ + 0.2)), GREEN, t, sw=16))
    elif u > te:
        LAB.append(lambda c: text_out(c, "TEILEN!", 540, 1730, 120 * eback(prog(u, te, te + 0.2)), GREEN, sw=16))
    else:
        LAB.append(lambda c: text_out(c, "KEVIN!", 540, 1730, 120 * pop_in(u, ke - 0.05), GREEN, sw=16))
    return dict(world=w, top=top, ui=ui, post=[lambda c: vignette(c, (0.1, 0.3, 0.1), 0.35)],
                cam=dict(z=1.15 - 0.2 * eio(prog(u, te, d)), fx=lerp(560, 540, prog(u, te, d)), fy=lerp(1050, 900, prog(u, te, d))))


def S10(t, u, d):
    w, top, ui = [], [], []
    re, wi, wa = K(10, 43.68), K(10, 44.83), K(10, 45.76)
    w.append(lambda c: river_bg(c, t, 0.3))
    bx = lerp(-150, 300, eo(prog(u, 0, wi)))
    p = bob(x=bx, s=0.95, look=(1, 0), mouth="wavy", ma=1.0, tears=1.0, tt=t, brow=0.7, es=1.1)
    if u < wi:
        walk(p, u, 20, 0.6)
    tk = prog(u, wi - 0.15, wi + 0.1)
    if u > wi - 0.2:
        p.update(arm_r=lerp(-2.6, 2.6, eo(tk)), arm_l=-0.6)
    w.append(lambda c: draw_bob(c, p))
    # phone arc
    fk = prog(u, wi, wa)
    if 0 < fk < 1:
        px = lerp(bx + 200, 820, fk); py = lerp(FLOOR - 560, FLOOR + 60, fk) - 520 * math.sin(math.pi * fk)
        w.append(lambda c: small_phone(c, px, py, 1.0, fk * 9, 1.0))
    elif u < wi:
        w.append(lambda c: small_phone(c, bx + 200, FLOOR - 560, 0.9, 0.3, 1.0))
    w.append(lambda c: river_front(c, t))
    ui.append(lambda c: drops(c, t, ST[10] + wa, 820, FLOOR + 60, 26, 1.0, 5))
    if u > wa:
        LAB.append(lambda c: wobble_text(c, "PLATSCH!", 540, 1730, 130 * eback(prog(u, wa, wa + 0.2)), TEAR, t, sw=18))
    elif u > wi:
        LAB.append(lambda c: text_out(c, "WEG DAMIT!", 540, 1730, 120 * eback(prog(u, wi, wi + 0.2)), WHITE, sw=16))
    else:
        LAB.append(lambda c: text_out(c, "SCHNIEF…", 540, 1730, 100 * pop_in(u, re), TEAR, sw=14))
    return dict(world=w, top=top, ui=ui, post=[lambda c: desat(c, 0.35)],
                cam=dict(z=1.0 + 0.06 * eio(prog(u, wi, d)), fx=lerp(400, 620, prog(u, 0, d)), fy=1080))


def S11(t, u, d):
    w, top, ui = [], [], []
    fi, zu, ka = K(11, 46.88), K(11, 47.48), K(11, 49.2)
    w.append(lambda c: river_bg(c, t, 0.3))
    p = bob(x=300, s=0.95, look=(1, 0.1), mouth="wavy", ma=0.8, tears=0.6, tt=t, es=1.0)
    if u > fi:
        p.update(mouth="o", ma=1.3, es=1.6, brow=0.9, tears=0.0)
    # fish jumps out, tosses phone back
    jk = prog(u, fi - 0.3, zu + 0.4)
    fx = lerp(820, 650, jk); fy = FLOOR + 120 - 520 * math.sin(math.pi * jk)
    if 0 < jk < 1:
        w.append(lambda c: fish(c, fx, fy, 0.9, -1.0 + 2.0 * jk, t, 1.0 if u < zu else 0.0))
    pk = prog(u, zu, zu + 0.6)
    if u > zu:
        hx, hy = holding(p, 1, 2.4)
        ppx = lerp(fx + 100, hx, eo(pk)) if pk < 1 else hx
        ppy = (lerp(fy, hy - 60, pk) - 200 * math.sin(math.pi * pk)) if pk < 1 else hy - 60
        w.append(lambda c: draw_bob(c, p))
        w.append(lambda c: small_phone(c, ppx, ppy, 1.0 if pk < 1 else 1.0, 0.1, 1.0))
    else:
        w.append(lambda c: draw_bob(c, p))
    w.append(lambda c: river_front(c, t))
    ui.append(lambda c: drops(c, t, ST[11] + fi - 0.3, 820, FLOOR + 80, 20, 0.8, 7))
    if u > ka - 0.1:
        ui.append(lambda c: post_card(c, 660, 740, ["Mir ist kalt."], eback(prog(u, ka - 0.1, ka + 0.2)) * 0.85, likes=int(500 + (u - ka) * 900), w=640, rot=-0.05))
        LAB.append(lambda c: wobble_text(c, "BRRR!", 540, 1730, 130 * eback(prog(u, ka, ka + 0.2)), TEAR, t, sw=18))
    elif u > fi:
        LAB.append(lambda c: wobble_text(c, "EIN FISCH?!", 540, 1730, 120 * eback(prog(u, fi, fi + 0.2)), ORANGE, t, sw=16))
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.0 + 0.1 * eio(prog(u, ka - 0.3, d)), fx=lerp(560, 560, prog(u, 0, d)), fy=lerp(1050, 950, prog(u, ka - 0.3, d))))


def S12(t, u, d):
    w, top, ui = [], [], []
    kl, le, ha = K(12, 51.04), K(12, 52.0), K(12, 53.56)
    dk = eo(prog(u, le - 0.4, le + 0.1))
    w.append(lambda c: door_bg(c, t, dk))
    L = lena(x=690, s=0.95, look=(-0.6, 0), mouth="smile", ma=0.6, blush=0.5, es=1.1)
    hx, hy = holding(L, 1, 2.2) if u > ha - 0.2 else (0, 0)
    if dk > 0.3:
        w.append(lambda c: (draw_bob(c, L), small_phone(c, hx + 15, hy - 60, 0.9, 0.1, 1.0) if u > ha - 0.2 else None))
    # Bob inside walking to the door? He's indoors -> show him in front, back to camera
    p = bob(x=lerp(200, 330, eo(prog(u, kl, le))), s=1.0, look=(1, 0), mouth="smile", ma=0.5, es=1.0)
    if u > le:
        p.update(mouth="o", ma=1.2, es=1.6, brow=0.8, blush=0.8)
    if kl < u < le:
        walk(p, u, 12, 0.35)
    w.append(lambda c: draw_bob(c, p))
    if kl - 0.1 < u < le:
        ui.append(lambda c: wobble_text(c, "KLOPF KLOPF", 780, 880, 80 * eback(prog(u, kl, kl + 0.2)), WHITE, t, sw=12))
    if u > le:
        LAB.append(lambda c: wobble_text(c, "LENA?!", 540, 1730, 130 * eback(prog(u, le, le + 0.2)), LENA_C, t, sw=18))
    else:
        LAB.append(lambda c: text_out(c, "AM ABEND…", 540, 1730, 100 * pop_in(u, 0.05), WHITE, sw=14))
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.0 + 0.15 * eio(prog(u, le, d)), fx=lerp(540, 600, prog(u, le, d)), fy=lerp(1000, 960, prog(u, le, d))))


def S13(t, u, d):
    w, top, ui = [], [], []
    di, po, ic = K(13, 55.04), K(13, 56.32), K(13, 57.12)
    w.append(lambda c: door_bg(c, t, 1.0))
    ck = pop_in(u, ic - 0.2, 0.4)

    def scr(cc):
        if u > po - 0.2:
            mini_card(cc, ["Ich mag", "Bob auch."], likes=None, author="@lena", acol=LENA_C, y=-20, size=40)
            if u > ic:
                heart(cc, 0, 200, 1.1 + 0.15 * math.sin(t * 8), PINK)
        else:
            ptext(cc, "…", 0, 0, 80, WHITE)
    w.append(lambda c: big_phone(c, 540, 1020, 1.2 + 0.25 * eio(prog(u, 0, d)), 0.03 * math.sin(u), scr, 0.6 if po - 0.2 < u < po + 0.3 else 0, t))
    ui.append(lambda c: hearts_burst(c, t, ST[13] + ic, 540, 1000, 12, 5, 420))
    post = [lambda c: vignette(c, (0.5, 0.1, 0.3), 0.35)]
    if u > ic:
        post.append(lambda c: text_out(c, "♥", 540, 1730, 10, PINK) if False else wobble_text(c, "AWWW!", 540, 1730, 130 * eback(prog(u, ic + 0.2, ic + 0.45)), PINK, t, sw=18))
    return dict(world=w, top=top, ui=ui, post=post, cam=dict(z=1.0, fx=540, fy=1000))


def S14(t, u, d):
    w, top, ui = [], [], []
    kn, sti = K(14, 59.44), K(14, 62.24)
    w.append(lambda c: door_bg(c, t, 1.0))
    bl = prog(u, kn - 0.2, kn + 0.5)
    L = lena(x=650, s=1.0, mirror=True, look=(-0.6, 0.2), mouth="smile", ma=0.8, happy=u > sti, blush=1.5 * bl, arm_l=-0.4, arm_r=0.4)
    p = bob(x=430, s=1.0, look=(0.6, 0.2), mouth="smile", ma=0.8, happy=u > sti, blush=1.5 * bl, arm_r=lerp(0.2, 1.2, eo(prog(u, sti - 0.5, sti))), arm_l=-0.3)
    w += [lambda c: draw_bob(c, p), lambda c: draw_bob(c, L)]
    if u > kn:
        ui.append(lambda c: hearts_burst(c, t, ST[14] + kn, 540, 900, 14, 7, 420))
    if u > sti - 0.3:
        ui.append(lambda c: thought(c, 300, 560, ["…"], pop_in(u, sti - 0.3) * 0.7, (430, 780), 0.9, 60))
        LAB.append(lambda c: text_out(c, "STILLE.", 540, 1730, 120 * eback(prog(u, sti, sti + 0.3)), WHITE, sw=16))
        ui.append(lambda c: [sparkle(c, 540 + 300 * math.cos(t + k * 1.3), 950 + 200 * math.sin(t * 1.3 + k), 20 * (0.6 + 0.4 * math.sin(t * 4 + k))) for k in range(5)])
    else:
        LAB.append(lambda c: text_out(c, "KNALLROT!", 540, 1730, 120 * eback(prog(u, kn, kn + 0.25)), PINK, sw=16))
    return dict(world=w, top=top, ui=ui, post=[lambda c: vignette(c, (0.5, 0.1, 0.3), 0.3)],
                cam=dict(z=1.1 + 0.15 * eio(prog(u, 0, d)), fx=540, fy=lerp(980, 900, prog(u, 0, d))))


def S15(t, u, d):
    w, top, ui = [], [], []
    ke, po, ic, al = K(15, 63.92), K(15, 65.2), K(15, 65.92), K(15, 67.44)
    w.append(lambda c: bedroom_bg(c, t))
    w.append(lambda c: bed(c, 500))
    Kv = kev(x=430, y=FLOOR - 200, s=0.85, sit=1.0, look=(0.5, 0.3), mouth="smile", ma=0.6, happy=u < po, arm_l=0.9, arm_r=-0.9)
    if u > ic:
        Kv.update(mouth="o", ma=1.4, es=1.8, brow=0.9, happy=False, arm_l=-2.7, arm_r=2.7, look=(0.8, 0.2), blush=1.0)
    w.append(lambda c: draw_bob(c, Kv))
    w.append(lambda c: teddy(c, 560 if u < ic else 640, FLOOR - 330 if u < ic else FLOOR - 300, 0.9, 0.2 if u < ic else -0.4))
    w.append(lambda c: blanket(c, 500))
    if u < po:
        w.append(lambda c: zzz(c, 520, FLOOR - 750, t, 1.0, 1.0))
    w.append(lambda c: small_phone(c, 860, FLOOR - 290, 1.0, 0.0, 1.0 if u > po else 0.2))
    if u > ic - 0.1:
        ui.append(lambda c: post_card(c, 640, 690, ["Ich schlafe noch", "mit Teddy."], eback(prog(u, ic - 0.1, ic + 0.2)) * 0.72, likes=int(max(0, u - ic) * 5000), author="@kevin", acol=KEV_C, w=720, rot=0.04))
    if u > al:
        ui.append(lambda c: crowd_heads(c, t, 7, FLOOR + 330, 1.0))
        LAB.append(lambda c: wobble_text(c, "AN ALLE!", 540, 1730, 130 * eback(prog(u, al, al + 0.2)), GREEN, t, sw=18))
    elif u > ic:
        LAB.append(lambda c: wobble_text(c, "NEEEIN!", 540, 1730, 120 * eback(prog(u, ic, ic + 0.2)), RED, t, sw=16))
    else:
        LAB.append(lambda c: text_out(c, "UND KEVIN?", 540, 1730, 110 * pop_in(u, ke - 0.1), GREEN, sw=16))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[15] + po, 0.15)],
                cam=dict(z=1.0 + 0.1 * eio(prog(u, ic, d)), fx=lerp(560, 560, 0), fy=lerp(1050, 950, prog(u, ic, al))))


def S16(t, u, d):
    w, top, ui = [], [], []
    vi, fo, du, we = K(16, 68.96), K(16, 70.8), K(16, 72.08), K(16, 72.88)
    w.append(lambda c: dark_bg(c, t))
    p = bob(x=540, s=1.0, look=(0, 0.6), mouth="smile", ma=0.5)
    hx, hy = holding(p, 1, 2.6)
    if u > du:
        p.update(mouth="o", ma=1.3, es=1.8, brow=0.9, look=(0, 0))
    gl = 0.6 + 0.4 * math.sin(t * 7)

    def scr(cc):
        if u > fo - 0.1:
            rrect(cc, -135, -200, 270, 170, 22); fill_out(cc, CARD, 5)
            ptext(cc, "Neuer Follower:", 0, -140, 30, OUT)
            ptext(cc, "DU", 0, -60, 70 * eback(prog(u, du, du + 0.25)) + 1, LIKE)
        if u > we - 0.1:
            rrect(cc, -135, 10, 270, 230, 22); fill_out(cc, (0.1, 0.05, 0.12), 5)
            for i, l in enumerate(("Ich weiß,", "was du gerade", "denkst.")):
                ptext(cc, l, 0, 70 + i * 50, 34, (1, 0.3, 0.35), clamp((u - we - i * 0.25) * 4))
    zoom = eio(prog(u, fo - 0.3, du + 0.2))
    w.append(lambda c: draw_bob(c, p))
    w.append(lambda c: big_phone(c, lerp(hx + 40, 540, zoom), lerp(hy - 90, 1000, zoom), lerp(0.42, 1.25, zoom), lerp(0.1, 0.0, zoom), scr, 1.0 if vi < u < vi + 0.8 else 0, t, dark=True))
    post = [lambda c: vignette(c, (0.5, 0, 0), 0.3 + 0.4 * prog(u, du, d))]
    if u > du:
        def glitch(c):
            r = random.Random(int(t * 12))
            for k in range(5):
                y = r.uniform(300, 1700)
                c.rectangle(0, y, W, r.uniform(4, 18)); c.set_source_rgba(1, 0.2, 0.3, 0.25 * r.random()); c.fill()
        post.append(glitch)
    if u > we:
        post.append(lambda c: wobble_text(c, "WAS DENKST DU?", 540, 1760, 100 * eback(prog(u, we + 0.6, we + 0.85)), RED, t, sw=16))
    elif u > vi:
        post.append(lambda c: text_out(c, "BZZZ… BZZZ…", 540, 1760, 100 * eback(prog(u, vi, vi + 0.2)), WHITE, sw=14))
    return dict(world=w, top=top, ui=ui, post=post + [lambda c: flash(c, t, ST[16] + du, 0.2, (1, 0.3, 0.3))],
                cam=dict(z=1.0, fx=540, fy=980))


def S17(t, u, d):
    w, top, ui = [], [], []
    schreib = K(17, 76.56)
    folge = K(17, 77.92)
    w.append(lambda c: dark_bg(c, t))
    p = bob(x=540, s=0.9, mouth="grin", ma=1.0, happy=True, arm_l=-2.4, arm_r=2.4)
    w.append(lambda c: draw_bob(c, p))
    kq = prog(u, 0, 0.3)

    def endcard(c):
        c.set_source_rgba(0.04, 0.04, 0.12, 0.72 * kq); c.paint()
        s1 = max(0.001, eback(prog(u, 0.05, 0.35)))
        text_out(c, "Würdest du", 540, 520, 84 * s1, WHITE)
        text_out(c, "so ein Handy", 540, 640, 96 * s1, YEL, sw=20)
        text_out(c, "wollen?", 540, 760, 84 * s1, WHITE)
        s2 = max(0.001, eback(prog(u, 0.4, 0.7)))
        big_phone(c, 540, 1000, 0.32 * s2, 0.15 * math.sin(u * 3), lambda cc: heart(cc, 0, 0, 2.0, LIKE), 0.4, t)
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
IMPACTS += [(KA(0, 3.12), 0.5), (KA(1, 7.84), 0.4), (KA(4, 18.07), 0.7), (KA(4, 21.52), 0.4), (KA(5, 25.12), 0.3),
            (KA(8, 33.76), 0.6), (KA(8, 34.96), 0.5), (KA(10, 45.76), 0.6), (KA(11, 46.88), 0.4), (KA(15, 65.92), 0.6),
            (KA(16, 72.08), 0.8)]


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
        os.makedirs("stills18", exist_ok=True)
        for ts in sys.argv[2:]:
            render_png(float(ts), f"stills18/f_{float(ts):05.2f}.png")
    elif sys.argv[1] == "st":
        print(ST, DUR)
    else:
        render_range(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
