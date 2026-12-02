#!/usr/bin/env python3
"""Was wäre, wenn deine Katze heimlich die Welt regiert? (>60 s)"""
import sys, os, math, random, subprocess
import cairo
import bob as B
from bob import (W, H, FPS, FLOOR, S, rgb, clamp, lerp, prog, eo, ei, eio, eback, bob, walk, draw_bob,
                 dust, hearts_burst, sparkle, heart, text_out, rrect, fill_out, line, background, head_pos,
                 star, OUT, WHITE, YEL, GOLD, GREEN, GREY, RED, BLUE, PINK, TEAR)
from bob3 import sweat, speed_lines
from bob9 import confetti
from bob10 import crown
from bob12 import vignette, street_bg
from bob13 import desat, flash
from bob14 import say, pop_in, wobble_text, cat, dog, fishbowl
from bob18 import small_phone

try:
    from vo23_segments import SEGS
except Exception:
    SEGS = [(i * 3.6, i * 3.6 + 3.4) for i in range(18)]

PADS = [0.5] * 17 + [1.6]
PADS[0] = 0.35; PADS[3] = 0.6; PADS[8] = 0.6; PADS[9] = 0.7; PADS[10] = 0.6; PADS[13] = 0.6; PADS[15] = 0.6; PADS[16] = 1.0
VO_DELAY = 0.05
ST = [0.0]
for (a, b), pd in zip(SEGS, PADS):
    ST.append(round(ST[-1] + (b - a) + pd, 2))
DUR = ST[-1]


def F(i, f):
    return VO_DELAY + f * (SEGS[i][1] - SEGS[i][0])


def FA(i, f):
    return ST[i] + F(i, f)


WALLD = rgb("F3D9B1"); WALLN = rgb("2B2950"); SOFA = rgb("4FA3A5"); SOFA2 = rgb("37807F"); RUG = rgb("C8553D")
NAVY = rgb("121A33"); PANEL = rgb("2C3E66"); SCREEN = rgb("1FE0A0"); TUNA = rgb("8FA9C7"); TUB = rgb("F4F7FB")
LASER = rgb("FF2D55")


# ------------------------------------------------------------------ props
def sky(ctx, top, bot, y1=FLOOR):
    g = cairo.LinearGradient(0, -600, 0, y1)
    g.add_color_stop_rgb(0, *top); g.add_color_stop_rgb(1, *bot)
    ctx.new_path(); ctx.rectangle(-700, -700, W + 1400, y1 + 700); ctx.set_source(g); ctx.fill()


def ground(ctx, col, y=FLOOR):
    ctx.new_path(); ctx.rectangle(-700, y, W + 1400, H + 700); ctx.set_source_rgb(*col); ctx.fill()
    line(ctx, [(-700, y), (W + 700, y)], 6)


def sofa(ctx, x, shake=0.0, glow=0.0, t=0.0):
    ctx.save(); ctx.translate(x + shake, FLOOR)
    if glow > 0:
        g = cairo.RadialGradient(0, 0, 10, 0, 0, 420)
        g.add_color_stop_rgba(0, 1, 0.15, 0.2, 0.75 * glow); g.add_color_stop_rgba(1, 1, 0.15, 0.2, 0)
        ctx.new_path(); ctx.rectangle(-500, -200, 1000, 300); ctx.set_source(g); ctx.fill()
    for lx in (-300, 300):
        rrect(ctx, lx - 18, -40, 36, 40, 6); fill_out(ctx, rgb("6A4424"), 6)
    rrect(ctx, -360, -380, 720, 230, 50); fill_out(ctx, SOFA2, 8)
    rrect(ctx, -380, -200, 760, 170, 40); fill_out(ctx, SOFA, 8)
    for sx in (-170, 170):
        rrect(ctx, sx - 165, -230, 330, 70, 30); fill_out(ctx, SOFA, 7)
    for sx in (-400, 400):
        rrect(ctx, sx - 60, -300, 120, 280, 50); fill_out(ctx, SOFA2, 8)
    if glow > 0:
        ctx.new_path(); ctx.rectangle(-330, -30, 660, 30); ctx.set_source_rgba(1, 0.2, 0.2, glow * (0.6 + 0.4 * math.sin(t * 12))); ctx.fill()
    ctx.restore()


def living_room(ctx, t, night=0.0, sofa_x=540, shake=0.0, glow=0.0):
    wc = tuple(lerp(a, b, night) for a, b in zip(WALLD, WALLN))
    ctx.new_path(); ctx.rectangle(-700, -700, W + 1400, FLOOR + 700); ctx.set_source_rgb(*wc); ctx.fill()
    for i in range(-6, 16):
        ctx.rectangle(i * 120, -700, 40, FLOOR + 700); ctx.set_source_rgba(1, 1, 1, 0.05); ctx.fill()
    # window
    rrect(ctx, 640, 560, 330, 380, 12); fill_out(ctx, tuple(lerp(a, b, night) for a, b in zip(rgb("9ED8FF"), rgb("0B1033"))), 9)
    if night > 0.5:
        ctx.new_path(); ctx.arc(860, 660, 45, 0, 2 * math.pi); ctx.set_source_rgb(*rgb("FFF4C2")); ctx.fill()
        for k in range(6):
            star(ctx, 680 + (k * 53) % 260, 600 + (k * 71) % 300, 6, k, WHITE, 0.5 + 0.5 * math.sin(t * 3 + k))
    else:
        ctx.new_path(); ctx.arc(860, 660, 55, 0, 2 * math.pi); ctx.set_source_rgb(*YEL); ctx.fill()
        ctx.new_path(); ctx.arc(720 + 20 * math.sin(t * 0.5), 800, 40, 0, 2 * math.pi); ctx.arc(770 + 20 * math.sin(t * 0.5), 790, 50, 0, 2 * math.pi); ctx.set_source_rgb(*WHITE); ctx.fill()
    line(ctx, [(805, 560), (805, 940)], 8); line(ctx, [(640, 750), (970, 750)], 8)
    # picture frame with fish
    rrect(ctx, 130, 640, 220, 170, 10); fill_out(ctx, rgb("FFF6DF"), 8)
    ctx.new_path(); ctx.arc(240, 725, 45, 0, 2 * math.pi); ctx.set_source_rgb(*rgb("FF8C1A")); ctx.fill()
    # lamp
    line(ctx, [(70, FLOOR), (70, FLOOR - 520)], 10)
    ctx.new_path(); ctx.move_to(0, FLOOR - 520); ctx.line_to(140, FLOOR - 520); ctx.line_to(110, FLOOR - 640); ctx.line_to(30, FLOOR - 640); ctx.close_path(); fill_out(ctx, YEL, 7)
    if night > 0:
        ctx.new_path(); ctx.rectangle(-700, -700, W + 1400, FLOOR + 700); ctx.set_source_rgba(0.02, 0.02, 0.12, 0.35 * night); ctx.fill()
    ground(ctx, tuple(lerp(a, b, night) for a, b in zip(rgb("B07A4F"), rgb("3B2A3A"))))
    ctx.new_path(); ctx.save(); ctx.translate(540, FLOOR + 130); ctx.scale(1, 0.18); ctx.arc(0, 0, 520, 0, 2 * math.pi); ctx.restore(); ctx.set_source_rgba(*RUG, 0.8); ctx.fill()
    if sofa_x is not None:
        sofa(ctx, sofa_x, shake, glow, t)


def monitor(ctx, x, y, w, h, t, kind=0, a=1.0):
    rrect(ctx, x, y, w, h, 12); fill_out(ctx, NAVY, 7)
    ctx.save(); ctx.new_path(); ctx.rectangle(x + 12, y + 12, w - 24, h - 24); ctx.clip()
    ctx.set_source_rgb(*rgb("0B2A2A")); ctx.paint()
    if kind == 0:   # radar
        cx, cy = x + w / 2, y + h / 2; r = min(w, h) * 0.4
        for k in (1, 2, 3):
            ctx.new_path(); ctx.arc(cx, cy, r * k / 3, 0, 2 * math.pi); ctx.set_source_rgba(*SCREEN, 0.5); ctx.set_line_width(3); ctx.stroke()
        an = t * 3
        line(ctx, [(cx, cy), (cx + r * math.cos(an), cy + r * math.sin(an))], 4, SCREEN)
        ctx.new_path(); ctx.arc(cx + r * 0.5 * math.cos(1.3), cy + r * 0.5 * math.sin(1.3), 8, 0, 2 * math.pi); ctx.set_source_rgb(*LASER); ctx.fill()
    elif kind == 1:  # graph
        ctx.new_path()
        for i in range(12):
            px = x + 20 + i * (w - 40) / 11; py = y + h * 0.7 - (h * 0.45) * abs(math.sin(i * 0.9 + t * 2))
            (ctx.move_to if i == 0 else ctx.line_to)(px, py)
        ctx.set_source_rgb(*SCREEN); ctx.set_line_width(6); ctx.stroke()
    elif kind == 2:  # cat face icon
        cx, cy = x + w / 2, y + h / 2 + 10
        for sg in (-1, 1):
            ctx.new_path(); ctx.move_to(cx + sg * 20, cy - 30); ctx.line_to(cx + sg * 45, cy - 65); ctx.line_to(cx + sg * 50, cy - 10); ctx.close_path(); ctx.set_source_rgb(*SCREEN); ctx.fill()
        ctx.new_path(); ctx.arc(cx, cy, 45, 0, 2 * math.pi); ctx.set_source_rgb(*SCREEN); ctx.fill()
        for sg in (-1, 1):
            ctx.new_path(); ctx.arc(cx + sg * 17, cy - 5, 7, 0, 2 * math.pi); ctx.set_source_rgb(*rgb("0B2A2A")); ctx.fill()
    else:            # bars
        for i in range(5):
            bh = (h - 40) * (0.3 + 0.6 * abs(math.sin(t * 2 + i)))
            ctx.new_path(); ctx.rectangle(x + 20 + i * (w - 40) / 5, y + h - 20 - bh, (w - 40) / 5 - 8, bh); ctx.set_source_rgb(*(SCREEN if i % 2 else YEL)); ctx.fill()
    ctx.restore()
    if a < 1:
        rrect(ctx, x, y, w, h, 12); ctx.set_source_rgba(0, 0, 0, 1 - a); ctx.fill()


def control_room(ctx, t, red=0.0):
    sky(ctx, rgb("0D1226"), rgb("1E2B52"), FLOOR)
    for k in range(9):
        x = 40 + (k % 3) * 340; y = 540 + (k // 3) * 250
        monitor(ctx, x, y, 300, 210, t + k, k % 4)
    # blinking lights
    for k in range(14):
        on = math.sin(t * 6 + k * 1.7) > 0
        ctx.new_path(); ctx.arc(60 + k * 72, 1300, 12, 0, 2 * math.pi); ctx.set_source_rgb(*((LASER if k % 3 == 0 else GREEN) if on else rgb("333A55"))); ctx.fill()
    ground(ctx, rgb("23283F"))
    for k in range(-3, 14):
        line(ctx, [(k * 120, FLOOR), (k * 120 - 300, H)], 3, rgb("3A4266"))
    if red > 0:
        ctx.new_path(); ctx.rectangle(-700, -700, W + 1400, H + 1400); ctx.set_source_rgba(0.6, 0, 0.05, 0.3 * red); ctx.fill()


def throne(ctx, x, s=1.0):
    ctx.save(); ctx.translate(x, FLOOR); ctx.scale(s, s)
    rrect(ctx, -190, -720, 380, 720, 60); fill_out(ctx, GOLD, 9)
    rrect(ctx, -140, -660, 280, 420, 40); fill_out(ctx, rgb("B0223A"), 7)
    for k in (-1, 0, 1):
        ctx.new_path(); ctx.arc(k * 120, -740, 30, 0, 2 * math.pi); fill_out(ctx, GOLD, 7)
    rrect(ctx, -240, -260, 480, 100, 30); fill_out(ctx, GOLD, 9)
    for sg in (-1, 1):
        rrect(ctx, sg * 220 - 30, -380, 60, 240, 26); fill_out(ctx, GOLD, 8)
    rrect(ctx, -200, -160, 60, 160, 10); fill_out(ctx, GOLD, 7)
    rrect(ctx, 140, -160, 60, 160, 10); fill_out(ctx, GOLD, 7)
    ctx.restore()


def muffin(ctx, x, y, s, t, crowned=True, laser=0.0, look=(0, 0), happy=False, blink=1.0, tk=0.0, glow=0.0):
    cat(ctx, x, y, s, t, tk, look, happy, blink)
    if crowned:
        crown(ctx, x + 10 * s * math.sin(t * 2), y - 395 * s, 1.0 * s)
        for k in (-1, 0, 1):
            ctx.new_path(); ctx.arc(x + k * 45 * s + 10 * s * math.sin(t * 2), y - 410 * s, 9 * s, 0, 2 * math.pi); ctx.set_source_rgb(*(RED, BLUE, GREEN)[k + 1]); ctx.fill()
    if glow > 0:
        for sg in (-1, 1):
            g = cairo.RadialGradient(x + sg * 45 * s, y - 280 * s, 0, x + sg * 45 * s, y - 280 * s, 70 * s)
            g.add_color_stop_rgba(0, 1, 0.1, 0.2, 0.95 * glow); g.add_color_stop_rgba(0.5, 1, 0.1, 0.2, 0.5 * glow); g.add_color_stop_rgba(1, 1, 0.1, 0.2, 0)
            ctx.new_path(); ctx.arc(x + sg * 45 * s, y - 280 * s, 70 * s, 0, 2 * math.pi); ctx.set_source(g); ctx.fill()


def cat_eyes(x, y, s):
    return [(x - 45 * s, y - 280 * s), (x + 45 * s, y - 280 * s)]


def cat_back(ctx, x, y, s, t):
    """cat seen from behind (on throne)."""
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s)
    sw = math.sin(t * 3)
    line(ctx, [(0, -40), (30 * sw, -120), (-20 + 40 * sw, -220)], 34, OUT)
    line(ctx, [(0, -40), (30 * sw, -120), (-20 + 40 * sw, -220)], 20, rgb("F2A65A"))
    ctx.new_path(); ctx.save(); ctx.translate(0, -100); ctx.scale(0.9, 1.1); ctx.arc(0, 0, 100, 0, 2 * math.pi); ctx.restore(); fill_out(ctx, rgb("F2A65A"), 8)
    for sg in (-1, 1):
        ctx.new_path(); ctx.move_to(sg * 40, -345); ctx.line_to(sg * 105, -430); ctx.line_to(sg * 115, -300); ctx.close_path(); fill_out(ctx, rgb("F2A65A"), 8)
    ctx.new_path(); ctx.save(); ctx.translate(0, -260); ctx.scale(1.15, 1); ctx.arc(0, 0, 110, 0, 2 * math.pi); ctx.restore(); fill_out(ctx, rgb("F2A65A"), 9)
    for k in range(3):
        line(ctx, [(-40 + k * 40, -350), (-30 + k * 40, -300)], 10, rgb("D9823B"))
    ctx.restore()
    crown(ctx, x, y - 395 * s, s)


def button_panel(ctx, x, y, s, press=-1, pk=0.0, t=0.0):
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s)
    ctx.new_path(); ctx.move_to(-260, 0); ctx.line_to(260, 0); ctx.line_to(220, -120); ctx.line_to(-220, -120); ctx.close_path(); fill_out(ctx, PANEL, 8)
    for k in range(3):
        bx = -150 + k * 150
        dn = 12 * pk if k == press else 0
        ctx.new_path(); ctx.save(); ctx.translate(bx, -110 + dn); ctx.scale(1, 0.5); ctx.arc(0, 0, 50, 0, 2 * math.pi); ctx.restore()
        fill_out(ctx, (RED, rgb("FF8A2A"), RED)[k], 7)
        if k == press and pk > 0.5:
            ctx.new_path(); ctx.arc(bx, -110, 70, 0, 2 * math.pi); ctx.set_source_rgba(1, 0.3, 0.3, 0.3); ctx.fill()
    ctx.restore()


def paw(ctx, x, y, s, rot=0.0):
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s)
    rrect(ctx, -70, -520, 140, 520, 60); fill_out(ctx, rgb("F2A65A"), 9)
    ctx.new_path(); ctx.save(); ctx.scale(1.15, 1); ctx.arc(0, 0, 90, 0, 2 * math.pi); ctx.restore(); fill_out(ctx, rgb("F2A65A"), 9)
    ctx.new_path(); ctx.save(); ctx.translate(0, 25); ctx.scale(1.3, 1); ctx.arc(0, 0, 30, 0, 2 * math.pi); ctx.restore(); ctx.set_source_rgb(*PINK); ctx.fill()
    for k in (-1, 0, 1):
        ctx.new_path(); ctx.arc(k * 42, -30 - (12 if k == 0 else 0), 16, 0, 2 * math.pi); ctx.set_source_rgb(*PINK); ctx.fill()
    ctx.restore()


def world_map(ctx, x, y, w, h, t, ncat=0, pulse=1.0):
    rrect(ctx, x - 20, y - 20, w + 40, h + 40, 20); fill_out(ctx, NAVY, 9)
    rrect(ctx, x, y, w, h, 10); ctx.set_source_rgb(*rgb("123B6B")); ctx.fill()
    for i in range(1, 6):
        line(ctx, [(x + w * i / 6, y), (x + w * i / 6, y + h)], 2, rgb("2A5A8F"))
    for j in range(1, 4):
        line(ctx, [(x, y + h * j / 4), (x + w, y + h * j / 4)], 2, rgb("2A5A8F"))
    blobs = [(0.2, 0.32, 0.14, 0.18), (0.27, 0.68, 0.08, 0.2), (0.5, 0.3, 0.08, 0.12), (0.52, 0.62, 0.1, 0.2),
             (0.72, 0.35, 0.18, 0.18), (0.85, 0.75, 0.08, 0.08)]
    for (bx, by, rx, ry) in blobs:
        ctx.new_path(); ctx.save(); ctx.translate(x + bx * w, y + by * h); ctx.scale(rx * w, ry * h); ctx.arc(0, 0, 1, 0, 2 * math.pi); ctx.restore()
        ctx.set_source_rgb(*rgb("3FBF6A")); ctx.fill()
    pts = [(0.15, 0.3), (0.25, 0.4), (0.27, 0.7), (0.5, 0.28), (0.53, 0.6), (0.7, 0.3), (0.8, 0.4), (0.85, 0.75),
           (0.48, 0.72), (0.65, 0.42), (0.2, 0.22), (0.75, 0.25)]
    for k in range(min(ncat, len(pts))):
        px, py = x + pts[k][0] * w, y + pts[k][1] * h
        bl = 0.6 + 0.4 * math.sin(t * 8 + k * 1.3)
        g = cairo.RadialGradient(px, py, 0, px, py, 50)
        g.add_color_stop_rgba(0, 1, 0.3, 0.4, 0.8 * bl * pulse); g.add_color_stop_rgba(1, 1, 0.3, 0.4, 0)
        ctx.new_path(); ctx.arc(px, py, 50, 0, 2 * math.pi); ctx.set_source(g); ctx.fill()
        for sg in (-1, 1):
            ctx.new_path(); ctx.move_to(px + sg * 8, py - 12); ctx.line_to(px + sg * 20, py - 30); ctx.line_to(px + sg * 22, py - 4); ctx.close_path(); ctx.set_source_rgb(*rgb("FFB0C0")); ctx.fill()
        ctx.new_path(); ctx.arc(px, py, 18, 0, 2 * math.pi); ctx.set_source_rgb(*rgb("FFB0C0")); ctx.fill()


def tuna_fish(ctx, x, y, s, rot=0.0):
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s)
    ctx.new_path(); ctx.move_to(-70, 0); ctx.curve_to(-20, -45, 50, -40, 70, 0); ctx.curve_to(50, 40, -20, 45, -70, 0); ctx.close_path(); fill_out(ctx, TUNA, 6)
    ctx.new_path(); ctx.move_to(-65, 0); ctx.line_to(-110, -35); ctx.line_to(-110, 35); ctx.close_path(); fill_out(ctx, TUNA, 6)
    ctx.new_path(); ctx.arc(40, -8, 8, 0, 2 * math.pi); ctx.set_source_rgb(*OUT); ctx.fill()
    ctx.restore()


def tuna_rain(ctx, t, n=22, a=1.0):
    r = random.Random(11)
    for k in range(n):
        sp = r.uniform(500, 900); x0 = r.uniform(0, W); ph = r.uniform(0, 3)
        y = ((t + ph) * sp) % 1900 - 150
        tuna_fish(ctx, x0 + 40 * math.sin(t * 2 + k), y, r.uniform(0.6, 1.0), 1.2 + 0.4 * math.sin(t * 3 + k))


def bathtub(ctx, x, s, t):
    ctx.save(); ctx.translate(x, FLOOR); ctx.scale(s, s)
    for lx in (-170, 170):
        ctx.new_path(); ctx.arc(lx, -15, 22, 0, 2 * math.pi); fill_out(ctx, GOLD, 6)
    ctx.restore()


def tub_front(ctx, x, s, t):
    ctx.save(); ctx.translate(x, FLOOR); ctx.scale(s, s)
    ctx.new_path(); ctx.move_to(-250, -260); ctx.line_to(250, -260); ctx.curve_to(250, -40, 180, -30, 150, -30); ctx.line_to(-150, -30)
    ctx.curve_to(-180, -30, -250, -40, -250, -260); ctx.close_path(); fill_out(ctx, TUB, 9)
    for k in range(9):
        bx = -220 + k * 55; by = -265 - 18 * abs(math.sin(t * 2 + k))
        ctx.new_path(); ctx.arc(bx, by, 34 + 6 * math.sin(k), 0, 2 * math.pi); fill_out(ctx, WHITE, 4, rgb("BCD8F0"))
    ctx.restore()


def bubbles_up(ctx, t, n=16, a=1.0):
    r = random.Random(3)
    for k in range(n):
        x0 = r.uniform(80, 1000); sp = r.uniform(80, 200); ph = r.uniform(0, 10)
        y = 1400 - ((t + ph) * sp) % 900
        ctx.new_path(); ctx.arc(x0 + 30 * math.sin(t * 2 + k), y, r.uniform(12, 30), 0, 2 * math.pi)
        ctx.set_source_rgba(1, 1, 1, 0.25 * a); ctx.fill_preserve(); ctx.set_source_rgba(0.6, 0.8, 1, 0.8 * a); ctx.set_line_width(3); ctx.stroke()


def brush(ctx, x, y, s, rot=0.0):
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s)
    rrect(ctx, -30, 0, 60, 260, 26); fill_out(ctx, rgb("B5651D"), 7)
    rrect(ctx, -110, -110, 220, 120, 40); fill_out(ctx, rgb("E08E45"), 8)
    for k in range(-4, 5):
        line(ctx, [(k * 22, -110), (k * 22, -160)], 6)
    ctx.restore()


def fur(ctx, t, t0, x, y, n=12):
    d = t - t0
    if d < 0:
        return
    r = random.Random(int(t0 * 100))
    for k in range(n):
        vx = r.uniform(-300, 300); vy = r.uniform(-400, -150)
        px = x + vx * (d % 1.4); py = y + vy * (d % 1.4) + 300 * (d % 1.4) ** 2
        ctx.new_path(); ctx.save(); ctx.translate(px, py); ctx.rotate(d * 4 + k); ctx.scale(1, 0.5); ctx.arc(0, 0, 18, 0, 2 * math.pi); ctx.restore()
        ctx.set_source_rgba(0.95, 0.65, 0.35, clamp(1 - (d % 1.4) / 1.4)); ctx.fill()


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


def big_globe(ctx, x, y, r, t):
    if r <= 2:
        return
    ctx.save(); ctx.translate(x, y)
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


def laser_beams(ctx, srcs, tgt, t, a=1.0):
    for k, (sx, sy) in enumerate(srcs):
        jx = 8 * math.sin(t * 30 + k)
        for wdt, al in ((22, 0.25), (8, 0.9)):
            line(ctx, [(sx, sy), (tgt[0] + jx, tgt[1] + jx)], wdt, LASER, al * a)


def table(ctx, x, w=420):
    rrect(ctx, x - w / 2, FLOOR - 330, w, 40, 10); fill_out(ctx, rgb("9A6A3E"), 7)
    for lx in (x - w / 2 + 30, x + w / 2 - 50):
        rrect(ctx, lx, FLOOR - 295, 20, 295, 6); fill_out(ctx, rgb("6A4424"), 6)


# ------------------------------------------------------------------ captions
CAPTIONS_RAW = [
    "Was wäre, wenn deine *Katze* heimlich die *Welt* *regiert?*",
    "Bob dachte immer, *Muffin* schläft nur auf dem *Sofa.*",
    "Doch eines Nachts: ein leises *Piepen* unter dem Sofa…",
    "Eine *geheime* *Kommandozentrale* voller *Bildschirme!*",
    "Muffin auf einem *goldenen* *Thron* – mit *Krone!*",
    "Auf der Weltkarte blinken *Katzen* in *jedem* *Land.*",
    "Ein Pfotendruck – und überall regnet es *Thunfisch!*",
    "Noch ein Druck – alle *Hunde* müssen in die *Badewanne!*",
    "Dann dreht sich Muffin *langsam* um… und starrt Bob *an.*",
    "*„Du* *hast* *zu* *viel* *gesehen,* *Mensch.“*",
    "*Hundert* *Katzen* mit *Laseraugen* umzingeln ihn!",
    "Bob hat nur *eine* Chance… er greift zur *Bürste.*",
    "Er bürstet Muffin – und sie *schnurrt* *laut!*",
    "Die ganze *Katzenarmee* schnurrt mit… und *schläft* *ein.*",
    "Bob wird Muffins *Berater* – solange er *jeden* *Tag* bürstet.",
    "Bob atmet auf. Endlich ist alles *in* *Ordnung.*",
    "Doch am Morgen: Der *Goldfisch* *telefoniert* – mit *Krone!*",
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
    w.append(lambda c: big_globe(c, 540, 1350, 330 * gk, t * 3))
    ck = eo(prog(u, 0.2, a1))
    top.append(lambda c: muffin(c, 540, lerp(1650, 1260, ck), 1.2, t, True, look=(0, 0.4), glow=prog(u, a1, a1 + 0.3), tk=0.4 if u > a1 else 0))
    top.append(lambda c: paw(c, lerp(150, 330, ck), 1330 + 20 * math.sin(u * 8), 0.6, -0.4))
    top.append(lambda c: paw(c, lerp(930, 750, ck), 1330 + 20 * math.sin(u * 8 + 1), 0.6, 0.4))
    if u > a1:
        LAB.append(lambda c: wobble_text(c, "KATZE = BOSS?!", 540, 1730, 120 * eback(prog(u, a1, a1 + 0.25)), YEL, t, sw=16))
    else:
        LAB.append(lambda c: wobble_text(c, "MIAU.", 540, 1730, 130 * eback(prog(u, 0.05, 0.35)), WHITE, t, sw=16))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[0] + a1, 0.15, (1, 0.6, 0.6))],
                cam=dict(z=1.25 - 0.2 * eo(prog(u, 0, 1.4)), fx=540, fy=1150, rot=0.02 * math.sin(u * 3)))


def S1(t, u, d):
    w, top, ui = [], [], []
    sh = F(1, 0.55)
    w.append(lambda c: living_room(c, t, 0.0))
    p = bob(x=230, s=0.8, look=(1, 0), mouth="smile", ma=0.6, arm_l=-0.3, arm_r=0.3)
    if u > sh:
        p.update(arm_l=-1.6 - 0.3 * math.sin(u * 6), arm_r=1.6 + 0.3 * math.sin(u * 6), mouth="line", brow=0.4, look=(1, -0.3))
    w.append(lambda c: draw_bob(c, p))
    breathe = 1 + 0.04 * math.sin(t * 2.5)
    w.append(lambda c: (c.save(), c.translate(640, FLOOR - 200), c.scale(1.0, breathe), c.translate(-640, -(FLOOR - 200)), cat(c, 640, FLOOR - 200, 0.7, t, 0, (0, 0), True), c.restore()))
    ui.append(lambda c: [text_out(c, "zZ", 760 + 30 * k, 900 - 60 * ((u + k * 0.6) % 1.5), 56, WHITE, 0.8, sw=7) for k in range(3)])
    if u > sh:
        LAB.append(lambda c: wobble_text(c, "FAULE KATZE?", 540, 1730, 120 * eback(prog(u, sh, sh + 0.25)), YEL, t, sw=16))
    else:
        LAB.append(lambda c: text_out(c, "DAS IST MUFFIN", 540, 1730, 100 * pop_in(u, 0.05), WHITE, sw=14))
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.0 + 0.08 * eio(prog(u, 0, d)), fx=lerp(500, 560, prog(u, 0, d)), fy=1080))


def S2(t, u, d):
    w, top, ui = [], [], []
    pi_ = F(2, 0.5)
    bl = prog(u, pi_ - 0.4, pi_)
    w.append(lambda c: living_room(c, t, 1.0, 640, 3 * math.sin(u * 40) * bl, bl))
    walk_k = prog(u, 0, pi_)
    p = bob(x=lerp(-60, 260, eo(walk_k)), s=0.8, look=(1, 0.3), mouth="o", ma=0.6, es=1.3, brow=0.6, arm_l=-0.6, arm_r=0.9)
    if u < pi_:
        walk(p, u, 9, 0.3)
    else:
        p.update(es=1.6, mouth="o", ma=1.2, brow=0.9, head_dy=-10, arm_l=-1.8, arm_r=1.8)
    w.append(lambda c: draw_bob(c, p))
    if u > pi_ - 0.4:
        ui.append(lambda c: [text_out(c, "PIEP!", 640 + (k * 2 - 1) * 260, 1300 - 40 * abs(math.sin(u * 6 + k)), 70, LASER, abs(math.sin(u * 5 + k)), sw=10) for k in range(2)])
    hx, hy = head_pos(p)
    if u > pi_:
        ui.append(lambda c: text_out(c, "?!", hx + 120, hy - 120, 90 * pop_in(u, pi_), YEL, sw=12))
        LAB.append(lambda c: wobble_text(c, "PIEP…?", 540, 1730, 130 * eback(prog(u, pi_, pi_ + 0.25)), LASER, t, sw=16))
    else:
        LAB.append(lambda c: text_out(c, "MITTERNACHT…", 540, 1730, 100 * pop_in(u, 0.05), WHITE, sw=14))
    return dict(world=w, top=top, ui=ui, post=[lambda c: vignette(c, (0, 0, 0.1), 0.5)],
                cam=dict(z=1.0 + 0.2 * eio(prog(u, pi_ - 0.3, d)), fx=lerp(480, 600, eio(prog(u, pi_ - 0.3, d))), fy=lerp(1050, 1250, eio(prog(u, pi_ - 0.3, d)))))


def S3(t, u, d):
    w, top, ui = [], [], []
    dv = F(3, 0.28)
    if u < dv:
        lk = eo(prog(u, 0, dv))
        w.append(lambda c: living_room(c, t, 1.0, None))
        w.append(lambda c: (c.save(), c.translate(640, FLOOR), c.rotate(-0.25 * lk), c.translate(-640, -FLOOR - 120 * lk), sofa(c, 640, 0, 1.0, t), c.restore()))
        p = bob(x=260, s=0.8, look=(1, 0.5), mouth="o", ma=1.0, es=1.4, arm_l=-0.4, arm_r=2.2 * lk, rot=0.15 * lk)
        w.append(lambda c: draw_bob(c, p))
        LAB.append(lambda c: text_out(c, "WAS IST DA…?", 540, 1730, 100 * pop_in(u, 0.05), WHITE, sw=14))
        cam = dict(z=1.15, fx=540, fy=1150)
    else:
        zk = eo(prog(u, dv, dv + 0.8))
        w.append(lambda c: control_room(c, t))
        p = bob(x=540, s=0.75, look=(0.8 * math.sin(u * 3), -0.6), mouth="o", ma=1.6, es=1.8, brow=0.9, arm_l=-2.6, arm_r=2.6)
        w.append(lambda c: draw_bob(c, p))
        ui.append(lambda c: [sparkle(c, 540 + 420 * math.cos(t * 1.5 + k * 1.26), 900 + 300 * math.sin(t * 1.5 + k * 1.26), 24) for k in range(5)])
        LAB.append(lambda c: wobble_text(c, "GEHEIM-ZENTRALE!", 540, 1730, 100 * eback(prog(u, dv, dv + 0.25)), SCREEN, t, sw=16))
        cam = dict(z=1.5 - 0.5 * zk, fx=540, fy=lerp(1200, 1000, zk), rot=0.05 * (1 - zk))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[3] + dv, 0.25, (0.6, 1, 0.8))], cam=cam)


def S4(t, u, d):
    w, top, ui = [], [], []
    cr, kn = F(4, 0.55), F(4, 0.78)
    w.append(lambda c: control_room(c, t))
    w.append(lambda c: throne(c, 640, 0.95))
    w.append(lambda c: muffin(c, 640, FLOOR - 250, 0.8, t, u > cr - 0.2, look=(-0.3, 0.3), tk=0.3 * abs(math.sin(u * 4))))
    if u < cr - 0.2:
        top.append(lambda c: crown(c, 640, lerp(500, FLOOR - 250 - 395 * 0.8, eo(prog(u, 0.3, cr - 0.2))), 0.8))
    pp = int(u * 3) % 3 if u > kn else -1
    top.append(lambda c: button_panel(c, 640, FLOOR + 120, 1.0, pp, abs(math.sin(u * 9))))
    p = bob(x=150, s=0.65, look=(1, -0.3), mouth="o", ma=1.0, es=1.5, brow=0.8, arm_l=-0.4, arm_r=1.2, head_dx=-10)
    top.append(lambda c: draw_bob(c, p))
    if u > cr:
        ui.append(lambda c: [sparkle(c, 640 + 200 * math.cos(t * 3 + k * 2.1), 870 + 80 * math.sin(t * 3 + k * 2.1), 22) for k in range(3)])
    if u > kn:
        ui.append(lambda c: text_out(c, "PIEP! PIEP!", 640, 1330, 60 * pop_in(u, kn), LASER, sw=8))
        LAB.append(lambda c: wobble_text(c, "KÖNIGIN MUFFIN!", 540, 1730, 105 * eback(prog(u, kn, kn + 0.25)), GOLD, t, sw=16))
    else:
        LAB.append(lambda c: wobble_text(c, "MUFFIN?!", 540, 1730, 130 * eback(prog(u, 0.05, 0.3)), WHITE, t, sw=16))
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.0 + 0.12 * eio(prog(u, 0, d)), fx=lerp(540, 600, prog(u, 0, d)), fy=lerp(1050, 1000, prog(u, 0, d))))


def S5(t, u, d):
    w, top, ui = [], [], []
    w.append(lambda c: control_room(c, t))
    nc = int(clamp(u / max(0.2, d - 0.8)) * 12)
    w.append(lambda c: world_map(c, 70, 560, 940, 620, t, nc))
    p = bob(x=230, s=0.7, look=(0.6, -0.8), mouth="o", ma=0.8, es=1.5, brow=0.7, arm_l=-0.3, arm_r=-0.8)
    top.append(lambda c: draw_bob(c, p))
    top.append(lambda c: (c.save(), c.translate(850, FLOOR), c.scale(-1, 1), c.translate(-850, -FLOOR), cat_back(c, 850, FLOOR, 0.65, t), c.restore()))
    LAB.append(lambda c: text_out(c, "ÜBERALL KATZEN…", 540, 1730, 100 * pop_in(u, 0.1), rgb("FFB0C0"), sw=14))
    return dict(world=w, top=top, ui=ui, post=[lambda c: vignette(c, (0, 0, 0.1), 0.45)],
                cam=dict(z=1.0 + 0.1 * eio(prog(u, 0, d)), fx=540, fy=lerp(1050, 950, prog(u, 0, d))))


def S6(t, u, d):
    w, top, ui = [], [], []
    pr, rn = F(6, 0.12), F(6, 0.3)
    if u < rn:
        w.append(lambda c: control_room(c, t))
        pk = eo(prog(u, 0, pr))
        top.append(lambda c: button_panel(c, 540, 1500, 2.0, 1, pk))
        top.append(lambda c: paw(c, 540 - 0, lerp(700, 1220, pk), 1.0))
        LAB.append(lambda c: wobble_text(c, "KLICK!", 540, 1730, 140 * eback(prog(u, pr, pr + 0.2)), WHITE, t, sw=16))
        cam = dict(z=1.0, fx=540, fy=1050)
    else:
        uu = u - rn
        w.append(lambda c: street_bg(c, 0))
        people = []
        for k, (px, col) in enumerate(((180, rgb("5DBB63")), (540, RED), (900, rgb("4A90E2")))):
            q = bob(x=px, s=0.7, body=col, look=(0, -0.8), mouth="o" if k != 1 else "grin", ma=1.2, es=1.5,
                    arm_l=-2.5 + 0.3 * math.sin(uu * 8 + k), arm_r=2.5 - 0.3 * math.sin(uu * 8 + k))
            people.append(q)
        for q in people:
            w.append(lambda c, q=q: draw_bob(c, q))
        w.append(lambda c: cat(c, 360, FLOOR + 60, 0.45, t, abs(math.sin(uu * 8)), (0, -0.8), True))
        w.append(lambda c: cat(c, 730, FLOOR + 60, 0.45, t + 1, abs(math.sin(uu * 8 + 1)), (0, -0.8), True))
        ui.append(lambda c: tuna_rain(c, t))
        LAB.append(lambda c: wobble_text(c, "THUNFISCH-REGEN!", 540, 1730, 100 * eback(prog(uu, 0, 0.25)), TUNA, t, sw=16))
        cam = dict(z=1.0 + 0.05 * math.sin(uu * 3), fx=540, fy=1050, rot=0.01 * math.sin(uu * 4))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[6] + rn, 0.15)], cam=cam)


def S7(t, u, d):
    w, top, ui = [], [], []
    pr, bt = F(7, 0.1), F(7, 0.25)
    if u < bt:
        w.append(lambda c: control_room(c, t))
        pk = eo(prog(u, 0, pr))
        top.append(lambda c: button_panel(c, 540, 1500, 2.0, 2, pk))
        top.append(lambda c: paw(c, 840, lerp(700, 1220, pk), 1.0, 0.1))
        LAB.append(lambda c: wobble_text(c, "KLICK!", 540, 1730, 140 * eback(prog(u, pr, pr + 0.2)), WHITE, t, sw=16))
        cam = dict(z=1.0, fx=540, fy=1050)
    else:
        uu = u - bt
        def bath_bg(c):
            c.new_path(); c.rectangle(-700, -700, W + 1400, FLOOR + 700); c.set_source_rgb(*rgb("BFE6F2")); c.fill()
            for i in range(-6, 16):
                for j in range(0, 20):
                    c.rectangle(i * 110 + (j % 2) * 55, -200 + j * 110, 104, 104); c.set_source_rgba(1, 1, 1, 0.35); c.fill()
            ground(c, rgb("8FB8C9"))
        w.append(bath_bg)
        for k, (bx, col) in enumerate(((220, None), (540, None), (860, None))):
            sq = abs(math.sin(uu * 5 + k))
            w.append(lambda c, bx=bx, k=k, sq=sq: bathtub(c, bx, 0.62, t))
            w.append(lambda c, bx=bx, k=k, sq=sq: dog(c, bx, FLOOR - 120 - 20 * sq, 0.6, t + k, tk=0.6 * sq, look=(0, -0.3), wag=2.0, brow=0.8))
            w.append(lambda c, bx=bx: tub_front(c, bx, 0.62, t))
        ui.append(lambda c: bubbles_up(c, t, 20))
        ui.append(lambda c: [text_out(c, "WUFF?!", (220, 540, 860)[k], 900 - 30 * abs(math.sin(uu * 6 + k)), 56, WHITE, sw=8) for k in range(3)])
        LAB.append(lambda c: wobble_text(c, "BADETAG!", 540, 1730, 140 * eback(prog(uu, 0, 0.25)), rgb("7AD0FF"), t, sw=18))
        cam = dict(z=1.0 + 0.06 * eo(prog(uu, 0, d - bt)), fx=540, fy=1080)
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[7] + bt, 0.15)], cam=cam)


def S8(t, u, d):
    w, top, ui = [], [], []
    tr, st = F(8, 0.35), F(8, 0.6)
    w.append(lambda c: control_room(c, t, prog(u, st, st + 0.4)))
    w.append(lambda c: throne(c, 700, 0.95))
    if u < tr:
        w.append(lambda c: cat_back(c, 700, FLOOR - 250, 0.8, t))
    else:
        rk = eo(prog(u, tr, tr + 0.4))
        w.append(lambda c: (c.save(), c.translate(700, 0), c.scale(max(0.05, rk), 1), c.translate(-700, 0),
                            muffin(c, 700, FLOOR - 250, 0.8, t, True, look=(-0.9, 0), glow=prog(u, st, st + 0.3)), c.restore()))
    frz = u > st
    p = bob(x=230, s=0.75, look=(1, -0.2), mouth="o", ma=0.5 if not frz else 1.0, es=1.2 if not frz else 1.9, brow=0.2 if not frz else 1.0,
            arm_l=-0.4, arm_r=0.6 + (0 if frz else 0.3 * math.sin(u * 8)))
    top.append(lambda c: draw_bob(c, p))
    hx, hy = head_pos(p)
    if frz:
        ui.append(lambda c: sweat(c, hx + 100, hy - 40, t))
        LAB.append(lambda c: wobble_text(c, "ERWISCHT…", 540 + 5 * math.sin(t * 40), 1730, 120 * eback(prog(u, st, st + 0.25)), LASER, t, sw=16))
    else:
        LAB.append(lambda c: text_out(c, "LANGSAM…", 540, 1730, 100 * pop_in(u, 0.05), WHITE, sw=14))
    return dict(world=w, top=top, ui=ui, post=[lambda c: vignette(c, (0.2, 0, 0.02), 0.5 * prog(u, st, d))],
                cam=dict(z=1.0 + 0.3 * eio(prog(u, tr, d)), fx=lerp(540, 700, eio(prog(u, tr, d))), fy=lerp(1050, 950, eio(prog(u, tr, d)))))


def S9(t, u, d):
    w, top, ui = [], [], []
    sp = F(9, 0.05)
    w.append(lambda c: control_room(c, t, 1.0))
    w.append(lambda c: muffin(c, 540, FLOOR + 380, 2.0, t, True, look=(0, 0.2), glow=0.8 + 0.2 * math.sin(t * 8), tk=0.5 * abs(math.sin(u * 14)) if u < d - 0.6 else 0))
    ui.append(lambda c: say(c, 540, 800, ["Du hast zu viel", "gesehen, Mensch."], pop_in(u, sp, 0.3), (0, 1), size=62, col=rgb("FFD0D8")))
    LAB.append(lambda c: wobble_text(c, "OH-OH…", 540 + 6 * math.sin(t * 40), 1730, 130 * eback(prog(u, 0.2, 0.45)), LASER, t, sw=16))
    return dict(world=w, top=top, ui=ui, post=[lambda c: vignette(c, (0.25, 0, 0.03), 0.6)],
                cam=dict(z=1.0 + 0.12 * eio(prog(u, 0, d)), fx=540, fy=lerp(1100, 1000, prog(u, 0, d)), rot=0.008 * math.sin(u * 20)))


ARMY = [(110, 1560, 0.42), (330, 1600, 0.45), (750, 1600, 0.45), (970, 1560, 0.42), (90, 1300, 0.32), (990, 1300, 0.32),
        (250, 1180, 0.28), (830, 1180, 0.28), (420, 1120, 0.25), (660, 1120, 0.25)]


def S10(t, u, d):
    w, top, ui = [], [], []
    lz = F(10, 0.55)
    w.append(lambda c: control_room(c, t, 0.8))
    n = int(clamp(u / max(0.2, lz)) * len(ARMY)) if u < lz else len(ARMY)
    order = sorted(range(len(ARMY)), key=lambda k: ARMY[k][1])
    shown = order[:n]
    for k in shown:
        x, y, s = ARMY[k]
        w.append(lambda c, x=x, y=y, s=s, k=k: muffin(c, x, y, s, t + k, False, look=((540 - x) / 600, -0.3), glow=1.0 if u > lz else 0.4))
    sh = 8 * math.sin(u * 50)
    p = bob(x=540 + sh, s=0.75, look=(0.8 * math.sin(u * 7), -0.3), mouth="o", ma=1.5, es=1.8, brow=1.0, arm_l=-2.6, arm_r=2.6, tears=0.6, tt=t)
    w.append(lambda c: draw_bob(c, p))
    hx, hy = head_pos(p)
    if u > lz:
        def beams(c):
            srcs = []
            for k in shown:
                x, y, s = ARMY[k]
                srcs += cat_eyes(x, y, s)
            laser_beams(c, srcs, (hx, hy + 120), t, clamp((u - lz) / 0.2))
        top.append(beams)
        top.append(lambda c: draw_bob(c, p))
        ui.append(lambda c: sweat(c, hx + 110, hy - 40, t))
        LAB.append(lambda c: wobble_text(c, "LASERAUGEN!!", 540 + 6 * math.sin(t * 40), 1730, 120 * eback(prog(u, lz, lz + 0.25)), LASER, t, sw=16))
    else:
        LAB.append(lambda c: wobble_text(c, "MIAU! MIAU!", 540, 1730, 120 * eback(prog(u, 0.05, 0.3)), WHITE, t, sw=16))
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.0 + 0.08 * eio(prog(u, 0, d)), fx=540, fy=1150, rot=0.012 * math.sin(u * 23) * (u > lz)))


def S11(t, u, d):
    w, top, ui = [], [], []
    br = F(11, 0.68)
    w.append(lambda c: control_room(c, t, 0.6))
    for k in range(4):
        x, y, s = ARMY[k]
        w.append(lambda c, x=x, y=y, s=s, k=k: muffin(c, x, y, s, t + k, False, look=((540 - x) / 600, -0.3), glow=0.8))
    slow = u < br
    p = bob(x=540, s=0.8, look=(-0.6 * math.sin(u * 2), 0), mouth="line", ma=0.6, es=1.3, brow=0.6, arm_l=-0.4, arm_r=0.6, sweat=True)
    if not slow:
        p.update(look=(0.6, -0.6), mouth="grin", ma=1.0, es=1.2, brow=-0.3, arm_r=2.6)
    w.append(lambda c: draw_bob(c, p))
    hx, hy = head_pos(p)
    if slow:
        ui.append(lambda c: sweat(c, hx + 100, hy - 40, t))
        ui.append(lambda c: text_out(c, "1 CHANCE", 540, 860, 80 * pop_in(u, 0.3), WHITE, sw=10))
        LAB.append(lambda c: text_out(c, "DENK NACH, BOB…", 540, 1730, 96 * pop_in(u, 0.05), WHITE, sw=14))
    else:
        bk = eback(prog(u, br, br + 0.35))
        top.append(lambda c: brush(c, hx + 250, lerp(hy + 350, hy - 60, bk), 0.9, 0.3 + 0.1 * math.sin(u * 6)))
        ui.append(lambda c: [sparkle(c, hx + 250 + 200 * math.cos(t * 4 + k * 1.57), hy - 120 + 200 * math.sin(t * 4 + k * 1.57), 28) for k in range(4)])
        LAB.append(lambda c: wobble_text(c, "DIE BÜRSTE!", 540, 1730, 130 * eback(prog(u, br, br + 0.25)), GOLD, t, sw=16))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[11] + br, 0.2, (1, 0.95, 0.6))],
                cam=dict(z=1.15 + 0.15 * eio(prog(u, 0, br)) - 0.2 * eo(prog(u, br, br + 0.5)), fx=540, fy=lerp(1100, 1000, prog(u, 0, d))))


def S12(t, u, d):
    w, top, ui = [], [], []
    pu = F(12, 0.4)
    w.append(lambda c: control_room(c, t, 0.4 * (1 - prog(u, pu, pu + 0.6))))
    w.append(lambda c: throne(c, 680, 0.95))
    happy = u > pu
    w.append(lambda c: muffin(c, 680, FLOOR - 250, 0.8, t, True, look=(-0.6, 0), happy=happy, glow=0 if happy else 0.6))
    stroke = math.sin(u * 7)
    p = bob(x=300, s=0.8, look=(1, 0), mouth="grin" if happy else "line", ma=1.0, es=1.2, arm_r=1.6 + 0.5 * stroke, arm_l=-0.3, happy=happy)
    top.append(lambda c: draw_bob(c, p))
    top.append(lambda c: brush(c, 600 + 40 * stroke, 860 + 90 * stroke, 0.55, 1.2))
    ui.append(lambda c: fur(c, t, ST[12] + 0.2, 640, 900, 14))
    if happy:
        ui.append(lambda c: [text_out(c, "SCHNURR", 680 + 220 * math.cos(t * 2 + k * 2.1), 840 + 60 * math.sin(t * 2.5 + k), 54, PINK, 0.9, sw=8) for k in range(3)])
        ui.append(lambda c: hearts_burst(c, t, ST[12] + pu, 680, 850, 10))
        LAB.append(lambda c: wobble_text(c, "SCHNURRRR…", 540, 1730, 130 * eback(prog(u, pu, pu + 0.25)), PINK, t, sw=16))
    else:
        LAB.append(lambda c: text_out(c, "BÜRST, BÜRST…", 540, 1730, 100 * pop_in(u, 0.05), WHITE, sw=14))
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.1 + 0.08 * eio(prog(u, 0, d)), fx=lerp(500, 580, prog(u, 0, d)), fy=1000))


def S13(t, u, d):
    w, top, ui = [], [], []
    sl = F(13, 0.6)
    w.append(lambda c: control_room(c, t, 0.0))
    for k in range(len(ARMY)):
        x, y, s = ARMY[k]
        sleep = u > sl
        w.append(lambda c, x=x, y=y, s=s, k=k, sleep=sleep: muffin(c, x, y + (0 if not sleep else 4 * math.sin(t * 2 + k)), s, t + k, False, look=(0, 0),
                                                                    happy=True, blink=0.08 if sleep else 1.0))
    p = bob(x=540, s=0.75, look=(0.7 * math.sin(u * 2), -0.3), mouth="o" if u < sl else "grin", ma=1.0, es=1.3, arm_l=-0.4, arm_r=0.4)
    w.append(lambda c: draw_bob(c, p))
    if u < sl:
        ui.append(lambda c: [text_out(c, "SCHNURR", ARMY[k][0], ARMY[k][1] - 380 * ARMY[k][2] - 20 * abs(math.sin(u * 5 + k)), 38, PINK, 0.85, sw=6) for k in range(0, len(ARMY), 2)])
        LAB.append(lambda c: wobble_text(c, "ALLE SCHNURREN!", 540, 1730, 110 * eback(prog(u, 0.05, 0.3)), PINK, t, sw=16))
    else:
        ui.append(lambda c: [text_out(c, "zZ", ARMY[k][0] + 60, ARMY[k][1] - 400 * ARMY[k][2] - 50 * ((u + k * 0.3) % 1.2), 46, WHITE, 0.85, sw=6) for k in range(len(ARMY))])
        LAB.append(lambda c: wobble_text(c, "…UND SCHLAFEN!", 540, 1730, 115 * eback(prog(u, sl, sl + 0.25)), WHITE, t, sw=16))
    return dict(world=w, top=top, ui=ui, post=[lambda c: vignette(c, (0, 0, 0.15), 0.3 * prog(u, sl, d))],
                cam=dict(z=1.0 + 0.05 * eio(prog(u, 0, d)), fx=540, fy=1150))


def S14(t, u, d):
    w, top, ui = [], [], []
    bd = F(14, 0.3)
    w.append(lambda c: control_room(c, t))
    w.append(lambda c: throne(c, 700, 0.95))
    w.append(lambda c: muffin(c, 700, FLOOR - 250, 0.8, t, True, look=(-0.7, 0.2), happy=u > bd + 0.6))
    stroke = math.sin(u * 6)
    p = bob(x=330, s=0.8, look=(1, -0.2), mouth="grin", ma=1.0, es=1.2, arm_r=1.5 + 0.4 * stroke, arm_l=-0.3)
    top.append(lambda c: draw_bob(c, p))
    top.append(lambda c: brush(c, 610 + 30 * stroke, 880 + 70 * stroke, 0.5, 1.2))
    hx, hy = head_pos(p)
    def tie(c):
        c.new_path(); c.move_to(hx - 22, hy + 260); c.line_to(hx + 22, hy + 260); c.line_to(hx + 12, hy + 390); c.line_to(hx, hy + 410); c.line_to(hx - 12, hy + 390); c.close_path(); fill_out(c, BLUE, 5)
    top.append(tie)
    ui.append(lambda c: stamp(c, 330, 760, "BERATER", prog(u, bd, bd + 0.3), GOLD, -0.1, 76))
    ui.append(lambda c: (rrect(c, 600, 1500, 300, 90, 16), fill_out(c, WHITE, 6), text_out(c, "BÜRSTEN: TÄGLICH", 750, 1558, 30, OUT, sw=1)) if u > bd + 0.6 else None)
    LAB.append(lambda c: wobble_text(c, "NEUER JOB!", 540, 1730, 130 * eback(prog(u, bd, bd + 0.25)), GOLD, t, sw=16))
    return dict(world=w, top=top, ui=ui, post=[lambda c: confetti(c, t, ST[14] + bd, 40)],
                cam=dict(z=1.0 + 0.06 * eio(prog(u, 0, d)), fx=540, fy=1050))


def S15(t, u, d):
    w, top, ui = [], [], []
    ah = F(15, 0.35)
    w.append(lambda c: living_room(c, t, 0.0))
    sag = eo(prog(u, 0.1, ah))
    p = bob(x=390, y=FLOOR - 140, s=0.75, sit=1.0, look=(0.3, -0.4), mouth="o", ma=0.6 + 0.4 * sag, es=1.0, sy=1 - 0.06 * sag, arm_l=-0.8 - 0.6 * sag, arm_r=0.8 + 0.6 * sag)
    if u > ah:
        p.update(mouth="smile", ma=1.0, happy=True, look=(0, 0))
    w.append(lambda c: draw_bob(c, p))
    w.append(lambda c: cat(c, 700, FLOOR - 200, 0.6, t, 0, (0, 0), True))
    hx, hy = head_pos(p)
    ui.append(lambda c: [c.new_path() or c.arc(hx + 120 + 60 * ((u * 1.5 + k * 0.3) % 1), hy + 40 - 30 * k, 20 + 8 * k, 0, 2 * math.pi) or c.set_source_rgba(1, 1, 1, 0.6 * (1 - (u * 1.5 + k * 0.3) % 1)) or c.fill() for k in range(3)] if u < ah + 0.6 else None)
    if u > ah:
        ui.append(lambda c: [heart(c, 700 + 120 * math.cos(t * 2 + k * 2.1), 900 + 60 * math.sin(t * 2 + k * 2.1), 0.3, PINK, 0.8) for k in range(3)])
        LAB.append(lambda c: wobble_text(c, "ALLES GUT!", 540, 1730, 130 * eback(prog(u, ah, ah + 0.25)), GREEN, t, sw=16))
    else:
        LAB.append(lambda c: text_out(c, "PUUUH…", 540, 1730, 120 * pop_in(u, 0.05), WHITE, sw=14))
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.0 + 0.1 * eio(prog(u, 0, d)), fx=lerp(540, 520, prog(u, 0, d)), fy=lerp(1050, 1000, prog(u, 0, d))))


def S16(t, u, d):
    w, top, ui = [], [], []
    sh, ph = F(16, 0.4), F(16, 0.62)
    w.append(lambda c: living_room(c, t, 0.0, None))
    w.append(lambda c: table(c, 720, 460))
    fx = 720
    fy = FLOOR - 330
    w.append(lambda c: fishbowl(c, fx, fy, 1.0, t, abs(math.sin(u * 10)) if u > ph else 0.2))
    def fishcrown(c):
        dx = 25 * math.sin(t * 2)
        crown(c, fx + dx + 5, fy - 150 - 60, 0.45)
        if u > ph:
            small_phone(c, fx + dx + 75, fy - 150 + 5, 0.55, -0.3, 1.0)
    top.append(fishcrown)
    p = bob(x=260, s=0.8, look=(1, 0), mouth="smile", ma=0.6, arm_l=-0.4, arm_r=0.3)
    if u > sh:
        p.update(mouth="o", ma=1.7, es=1.9, brow=1.0, arm_l=-2.6, arm_r=2.6, head_dy=-20, look=(1, -0.2))
    w.append(lambda c: draw_bob(c, p))
    if u > ph:
        ui.append(lambda c: say(c, 760, 860, ["Ja, Chef… die Katze", "hat keine Ahnung."], pop_in(u, ph, 0.3), (-0.1, 1), size=46, col=rgb("FFF3B0")))
        LAB.append(lambda c: wobble_text(c, "DER GOLDFISCH?!", 540 + 6 * math.sin(t * 40), 1730, 110 * eback(prog(u, ph, ph + 0.25)), rgb("FF8C1A"), t, sw=16))
    else:
        LAB.append(lambda c: text_out(c, "AM NÄCHSTEN MORGEN…", 540, 1730, 86 * pop_in(u, 0.05), WHITE, sw=14))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[16] + sh, 0.18, (1, 0.9, 0.6))],
                cam=dict(z=1.05 + 0.3 * eio(prog(u, sh - 0.3, sh + 0.5)) + 0.015 * math.sin(u * 35) * (u > sh), fx=lerp(540, 680, eio(prog(u, sh - 0.3, sh + 0.5))), fy=lerp(1050, 1000, eio(prog(u, sh - 0.3, sh + 0.5)))))


def S17(t, u, d):
    w, top, ui = [], [], []
    schreib = F(17, 0.5)
    folge = F(17, 0.85)
    w.append(lambda c: living_room(c, t, 0.0))
    kq = prog(u, 0, 0.3)

    def endcard(c):
        c.set_source_rgba(0.04, 0.04, 0.12, 0.72 * kq); c.paint()
        s1 = max(0.001, eback(prog(u, 0.05, 0.35)))
        text_out(c, "Wer regiert bei DIR", 540, 500, 84 * s1, WHITE)
        text_out(c, "zuhause wirklich?", 540, 620, 84 * s1, YEL, sw=20)
        s2 = max(0.001, eback(prog(u, 0.4, 0.7)))
        muffin(c, 380, 1110, 0.5 * s2, t, True, happy=True)
        fishbowl(c, 720, 1110, 0.75 * s2, t)
        crown(c, 720 + 25 * 0.75 * math.sin(t * 2), 1110 - 210 * 0.75 * s2, 0.35 * s2)
        text_out(c, "?", 550, 950, 110 * s2, YEL, sw=14)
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
IMPACTS += [(FA(0, 0.55), 0.4), (FA(2, 0.5), 0.3), (FA(3, 0.28), 0.5), (FA(6, 0.12), 0.4), (FA(7, 0.1), 0.4),
            (FA(8, 0.6), 0.4), (FA(10, 0.55), 0.6), (FA(11, 0.68), 0.4), (FA(16, 0.4), 0.6)]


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
        os.makedirs("stills23", exist_ok=True)
        for ts in sys.argv[2:]:
            render_png(float(ts), f"stills23/f_{float(ts):05.2f}.png")
    elif sys.argv[1] == "st":
        print(ST, DUR)
    else:
        render_range(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
