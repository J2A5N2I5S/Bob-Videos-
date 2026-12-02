#!/usr/bin/env python3
"""Was wäre, wenn die Farben verschwinden – eine nach der anderen? (>60 s)

Neu: echter Farbfilter pro Farbton (numpy auf der Cairo-Fläche). Alles im 'world'/'top'-Layer
verliert die gerade verschwundenen Farben; 'ui' wird NACH dem Filter gezeichnet und bleibt bunt
(Kevin, Farbtropfen, Farbdosen, Tank)."""
import sys, os, math, random, subprocess
import cairo
import numpy as np
import bob as B
from bob import (W, H, FPS, FLOOR, S, rgb, clamp, lerp, prog, eo, ei, eio, eback, bob, walk, draw_bob,
                 dust, hearts_burst, sparkle, heart, text_out, rrect, fill_out, line, background, head_pos,
                 star, rain, OUT, WHITE, YEL, GOLD, GREEN, GREY, RED, BLUE, PINK, TEAR)
from bob3 import sweat, speed_lines, note
from bob9 import confetti
from bob12 import vignette, street_bg, kev, lena
from bob13 import flash, rainbow
from bob14 import say, pop_in, wobble_text, bird
from bob21 import bed, blanket

try:
    from vo24_segments import SEGS
except Exception:
    SEGS = [(i * 3.8, i * 3.8 + 3.5) for i in range(18)]

PADS = [0.5] * 17 + [1.8]
PADS[0] = 0.4; PADS[1] = 0.6; PADS[6] = 0.6; PADS[7] = 0.7; PADS[9] = 0.6; PADS[13] = 0.4; PADS[14] = 0.7; PADS[15] = 0.7; PADS[16] = 0.9
VO_DELAY = 0.05
ST = [0.0]
for (a, b), pd in zip(SEGS, PADS):
    ST.append(round(ST[-1] + (b - a) + pd, 2))
DUR = ST[-1]


def F(i, f):
    return VO_DELAY + f * (SEGS[i][1] - SEGS[i][0])


def FA(i, f):
    return ST[i] + F(i, f)


ORANGE = rgb("FF9F1C"); PURPLE = rgb("9B6DDB"); SKYB = rgb("5FB8FF"); SEA = rgb("1E7FD8"); SAND = rgb("F3D58A")
GRASS = rgb("57C84D"); TREE = rgb("2FA84F"); TRUNK = rgb("8A5A2B"); METAL = rgb("8C93A3"); METAL2 = rgb("5E6575")
BRICK = rgb("A0583C"); STRAW = rgb("E8283C")
GREYB = (131 / 255, 131 / 255, 131 / 255)
PAINTS = [rgb("FF2D3D"), rgb("FFD21F"), rgb("2FD25A"), rgb("2F7BFF"), rgb("B05CFF"), rgb("FF8A1F")]


# ------------------------------------------------------------------ colour removal
def ramp(t, t0, d=0.8):
    return eio(prog(t, t0, t0 + d))


def KS(t):
    """(rot, gelb, grün, blau) – 1 = Farbe verschwunden."""
    if t < ST[1]:
        return tuple(ramp(t, FA(0, f), 0.3) for f in (0.22, 0.4, 0.58, 0.76))
    if t >= FA(14, 0.04):
        return (0.0, 0.0, 0.0, 0.0)
    return (ramp(t, FA(1, 0.62)), ramp(t, FA(3, 0.3)), ramp(t, FA(5, 0.25)), ramp(t, FA(6, 0.25)))


_XP = np.array([0, 22, 38, 68, 85, 165, 185, 255, 285, 315, 360], np.float32)


def color_filter(surf, ks):
    r_, y_, g_, b_ = ks
    if max(ks) <= 0.001:
        return
    surf.flush()
    arr = np.ndarray((H, W, 4), np.uint8, surf.get_data())
    px = arr[..., :3].astype(np.float32)
    b, g, r = px[..., 0], px[..., 1], px[..., 2]
    hue = (np.degrees(np.arctan2(1.7320508 * (g - b), 2 * r - g - b)) + 360.0) % 360.0
    fp = np.array([r_, r_, y_, y_, g_, g_, b_, b_, b_, r_, r_], np.float32)
    amt = np.interp(hue, _XP, fp).astype(np.float32)
    sat = px.max(axis=2) - px.min(axis=2)
    amt *= np.clip(sat / 30.0, 0, 1)
    lum = 0.3 * r + 0.59 * g + 0.11 * b
    out = px + (lum[..., None] - px) * amt[..., None]
    arr[..., :3] = np.clip(out, 0, 255).astype(np.uint8)
    surf.mark_dirty()


# ------------------------------------------------------------------ props
def sky(ctx, top, bot, y1=FLOOR):
    g = cairo.LinearGradient(0, -600, 0, y1)
    g.add_color_stop_rgb(0, *top); g.add_color_stop_rgb(1, *bot)
    ctx.new_path(); ctx.rectangle(-700, -700, W + 1400, y1 + 700); ctx.set_source(g); ctx.fill()


def ground(ctx, col, y=FLOOR):
    ctx.new_path(); ctx.rectangle(-700, y, W + 1400, H + 700); ctx.set_source_rgb(*col); ctx.fill()
    line(ctx, [(-700, y), (W + 700, y)], 6)


HOUSES = [(-120, 420, rgb("FF5A5F")), (180, 560, rgb("FFC93C")), (420, 380, rgb("3DDC84")), (640, 620, rgb("4A90E2")),
          (900, 470, rgb("FF8A1F")), (1130, 540, rgb("B05CFF"))]


def town(ctx, t, rainy=0.0):
    sky(ctx, lerp_c(SKYB, rgb("6F7480"), rainy), lerp_c(rgb("BFE6FF"), rgb("9AA0AA"), rainy))
    for k, (x, h, col) in enumerate(HOUSES):
        rrect(ctx, x - 120, FLOOR - h, 240, h + 20, 10); fill_out(ctx, col, 8)
        ctx.new_path(); ctx.move_to(x - 140, FLOOR - h); ctx.line_to(x, FLOOR - h - 120); ctx.line_to(x + 140, FLOOR - h); ctx.close_path(); fill_out(ctx, rgb("B0223A") if k % 2 else rgb("6A4424"), 8)
        for j in range(int(h / 160)):
            for i in (-1, 1):
                rrect(ctx, x + i * 60 - 32, FLOOR - h + 60 + j * 150, 64, 80, 8); fill_out(ctx, rgb("FFF4B0"), 5)
    ground(ctx, rgb("8C8C99"))
    ctx.new_path(); ctx.rectangle(-700, FLOOR + 120, W + 1400, 60); ctx.set_source_rgb(*rgb("6E6E7A")); ctx.fill()


def lerp_c(a, b, k):
    return tuple(lerp(x, y, k) for x, y in zip(a, b))


def balloon(ctx, x, y, s, col, t, k=0):
    ctx.save(); ctx.translate(x + 15 * math.sin(t * 1.5 + k), y); ctx.scale(s, s)
    line(ctx, [(0, 70), (10 * math.sin(t * 2 + k), 200)], 3)
    ctx.new_path(); ctx.save(); ctx.scale(0.85, 1); ctx.arc(0, 0, 70, 0, 2 * math.pi); ctx.restore(); fill_out(ctx, col, 6)
    ctx.new_path(); ctx.arc(-22, -25, 14, 0, 2 * math.pi); ctx.set_source_rgba(1, 1, 1, 0.5); ctx.fill()
    ctx.restore()


def bedroom2(ctx, t):
    ctx.new_path(); ctx.rectangle(-700, -700, W + 1400, FLOOR + 700); ctx.set_source_rgb(*rgb("FFE3C7")); ctx.fill()
    for i in range(-6, 16):
        ctx.rectangle(i * 100, -700, 50, FLOOR + 700); ctx.set_source_rgba(1, 0.6, 0.6, 0.12); ctx.fill()
    # window with sun
    rrect(ctx, 620, 660, 360, 340, 12); fill_out(ctx, SKYB, 9)
    ctx.new_path(); ctx.arc(840, 770, 60, 0, 2 * math.pi); ctx.set_source_rgb(*YEL); ctx.fill()
    line(ctx, [(800, 660), (800, 1000)], 8); line(ctx, [(620, 830), (980, 830)], 8)
    # curtains
    for sg, cx in ((1, 600), (-1, 1000)):
        ctx.new_path(); ctx.move_to(cx, 630); ctx.line_to(cx + sg * 90, 630); ctx.curve_to(cx + sg * 60, 800, cx + sg * 110, 930, cx + sg * 70, 1030); ctx.line_to(cx, 1030); ctx.close_path(); fill_out(ctx, rgb("FF5A5F"), 7)
    # poster: heart
    rrect(ctx, 110, 700, 220, 260, 8); fill_out(ctx, WHITE, 7)
    heart(ctx, 220, 820, 0.6, RED)
    ground(ctx, rgb("B07A4F"))
    # night stand + red alarm clock
    rrect(ctx, 720, FLOOR - 260, 200, 260, 10); fill_out(ctx, rgb("9A6A3E"), 8)
    ctx.new_path(); ctx.arc(820, FLOOR - 330, 62, 0, 2 * math.pi); fill_out(ctx, RED, 8)
    ctx.new_path(); ctx.arc(820, FLOOR - 330, 44, 0, 2 * math.pi); fill_out(ctx, WHITE, 5)
    line(ctx, [(820, FLOOR - 330), (820, FLOOR - 362)], 6); line(ctx, [(820, FLOOR - 330), (842, FLOOR - 322)], 6)
    for sg in (-1, 1):
        ctx.new_path(); ctx.arc(820 + sg * 45, FLOOR - 392, 22, 0, 2 * math.pi); fill_out(ctx, RED, 6)


def strawberry(ctx, x, y, s):
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s)
    ctx.new_path(); ctx.move_to(0, 50); ctx.curve_to(-55, 10, -50, -40, 0, -35); ctx.curve_to(50, -40, 55, 10, 0, 50); ctx.close_path(); fill_out(ctx, STRAW, 5)
    for (dx, dy) in ((-18, -10), (12, -14), (0, 10), (-12, 24), (16, 16)):
        ctx.new_path(); ctx.arc(dx, dy, 3.5, 0, 2 * math.pi); ctx.set_source_rgb(*rgb("FFE9A0")); ctx.fill()
    for k in range(5):
        an = -math.pi / 2 + (k - 2) * 0.5
        ctx.new_path(); ctx.move_to(0, -34); ctx.line_to(30 * math.cos(an), -34 + 22 * math.sin(an) - 6); ctx.line_to(8 * math.cos(an + 0.3), -38); ctx.close_path(); ctx.set_source_rgb(*GREEN); ctx.fill()
    ctx.restore()


def market_stand(ctx, x, t):
    # awning
    for k in range(6):
        ctx.new_path(); ctx.rectangle(x - 300 + k * 100, FLOOR - 640, 100, 90); ctx.set_source_rgb(*(RED if k % 2 == 0 else WHITE)); ctx.fill()
    rrect(ctx, x - 300, FLOOR - 640, 600, 90, 4); ctx.set_source_rgb(*OUT); ctx.set_line_width(7); ctx.stroke()
    for lx in (x - 280, x + 260):
        rrect(ctx, lx, FLOOR - 560, 20, 560, 4); fill_out(ctx, rgb("9A6A3E"), 6)
    rrect(ctx, x - 300, FLOOR - 300, 600, 300, 12); fill_out(ctx, rgb("C98A4B"), 8)
    rrect(ctx, x - 260, FLOOR - 360, 520, 70, 20); fill_out(ctx, rgb("7A4E2B"), 7)
    for k in range(9):
        strawberry(ctx, x - 220 + k * 55, FLOOR - 360 - (k % 2) * 30, 0.75)
    rrect(ctx, x - 120, FLOOR - 220, 240, 90, 10); fill_out(ctx, WHITE, 6)
    text_out(ctx, "ERDBEEREN", x, FLOOR - 160, 40, RED, sw=1)


def fire_truck(ctx, x, t, s=1.0):
    ctx.save(); ctx.translate(x, FLOOR + 60); ctx.scale(s, s)
    rrect(ctx, -360, -330, 520, 260, 20); fill_out(ctx, RED, 9)
    rrect(ctx, 150, -300, 230, 230, 30); fill_out(ctx, RED, 9)
    rrect(ctx, 210, -270, 140, 100, 14); fill_out(ctx, rgb("BFE6FF"), 6)
    for k in range(5):
        line(ctx, [(-330 + k * 90, -360), (-300 + k * 90, -400)], 8, METAL)
    line(ctx, [(-340, -380), (120, -380)], 12, METAL2)
    rrect(ctx, -330, -230, 440, 30, 6); fill_out(ctx, WHITE, 5)
    on = math.sin(t * 14) > 0
    ctx.new_path(); ctx.arc(260, -320, 26, math.pi, 2 * math.pi); fill_out(ctx, (BLUE if on else rgb("FF2D3D")), 6)
    for wx in (-240, 0, 270):
        ctx.save(); ctx.translate(wx, -60); ctx.rotate(t * 8)
        ctx.new_path(); ctx.arc(0, 0, 62, 0, 2 * math.pi); fill_out(ctx, rgb("2A2A35"), 7)
        ctx.new_path(); ctx.arc(0, 0, 24, 0, 2 * math.pi); fill_out(ctx, METAL, 5)
        line(ctx, [(-24, 0), (24, 0)], 5)
        ctx.restore()
    ctx.restore()


def sun_face(ctx, x, y, r, t, sad=0.0):
    for k in range(12):
        an = k * math.pi / 6 + t * 0.4
        line(ctx, [(x + math.cos(an) * (r + 25), y + math.sin(an) * (r + 25)), (x + math.cos(an) * (r + 80 + 10 * math.sin(t * 4 + k)), y + math.sin(an) * (r + 80 + 10 * math.sin(t * 4 + k)))], 16, ORANGE)
    ctx.new_path(); ctx.arc(x, y, r, 0, 2 * math.pi); fill_out(ctx, YEL, 9)
    for sg in (-1, 1):
        ctx.new_path(); ctx.arc(x + sg * r * 0.35, y - r * 0.15, r * 0.1, 0, 2 * math.pi); ctx.set_source_rgb(*OUT); ctx.fill()
    ctx.new_path()
    if sad < 0.5:
        ctx.arc(x, y + r * 0.1, r * 0.4, 0.2, math.pi - 0.2)
    else:
        ctx.arc_negative(x, y + r * 0.55, r * 0.35, -0.3, -math.pi + 0.3)
    ctx.set_source_rgb(*OUT); ctx.set_line_width(9); ctx.stroke()
    for sg in (-1, 1):
        ctx.new_path(); ctx.arc(x + sg * r * 0.55, y + r * 0.2, r * 0.12, 0, 2 * math.pi); ctx.set_source_rgba(1, 0.4, 0.3, 0.5); ctx.fill()


def banana(ctx, x, y, s, rot=0.0):
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s)
    ctx.new_path(); ctx.move_to(-80, -20); ctx.curve_to(-40, 50, 40, 50, 80, -20); ctx.curve_to(40, 20, -40, 20, -80, -20); ctx.close_path(); fill_out(ctx, YEL, 6)
    line(ctx, [(80, -20), (92, -36)], 9, rgb("6A4424"))
    ctx.restore()


def park(ctx, t):
    sky(ctx, SKYB, rgb("CFF0FF"))
    for k, (x, h) in enumerate(((-60, 600), (180, 480), (880, 560), (1120, 460))):
        rrect(ctx, x - 30, FLOOR - h, 60, h, 10); fill_out(ctx, TRUNK, 7)
        for (dx, dy, r) in ((0, -h - 40, 170), (-110, -h + 50, 120), (110, -h + 50, 120)):
            ctx.new_path(); ctx.arc(x + dx + 6 * math.sin(t * 1.5 + k), FLOOR + dy, r, 0, 2 * math.pi); fill_out(ctx, TREE, 8)
    # hills
    ctx.new_path(); ctx.move_to(-700, FLOOR - 60); ctx.curve_to(200, FLOOR - 260, 600, FLOOR - 40, W + 700, FLOOR - 160); ctx.line_to(W + 700, FLOOR); ctx.line_to(-700, FLOOR); ctx.close_path(); fill_out(ctx, rgb("7ED957"), 7)
    ground(ctx, GRASS)
    r = random.Random(4)
    for k in range(40):
        x = r.uniform(-100, 1180); y = FLOOR + r.uniform(20, 420)
        line(ctx, [(x, y), (x - 8, y - 30)], 5, rgb("2E8B3A")); line(ctx, [(x, y), (x + 10, y - 26)], 5, rgb("2E8B3A"))


def beach(ctx, t):
    sky(ctx, rgb("2F8FFF"), rgb("A8DBFF"), FLOOR - 260)
    for k in range(3):
        cx = (k * 420 + t * 30) % 1500 - 200
        for (dx, r) in ((0, 60), (60, 80), (130, 55)):
            ctx.new_path(); ctx.arc(cx + dx, 640 + k * 90, r, 0, 2 * math.pi); ctx.set_source_rgb(*WHITE); ctx.fill()
    ctx.new_path(); ctx.rectangle(-700, FLOOR - 260, W + 1400, 300); ctx.set_source_rgb(*SEA); ctx.fill()
    for j in range(4):
        ctx.new_path()
        for i in range(-2, 30):
            x = i * 60; y = FLOOR - 230 + j * 70 + 12 * math.sin(i * 0.9 + t * 3 + j)
            (ctx.move_to if i == -2 else ctx.line_to)(x, y)
        ctx.set_source_rgba(*rgb("8FD0FF"), 0.9); ctx.set_line_width(7); ctx.stroke()
    ctx.new_path(); ctx.move_to(-700, FLOOR + 20); ctx.curve_to(300, FLOOR - 30, 700, FLOOR + 40, W + 700, FLOOR); ctx.line_to(W + 700, H + 700); ctx.line_to(-700, H + 700); ctx.close_path()
    ctx.set_source_rgb(*SAND); ctx.fill()
    # umbrella
    line(ctx, [(880, FLOOR + 140), (880, FLOOR - 340)], 10)
    for k in range(5):
        a0 = math.pi + k * math.pi / 5; a1 = a0 + math.pi / 5
        ctx.new_path(); ctx.move_to(880, FLOOR - 340); ctx.arc(880, FLOOR - 340, 230, a0, a1); ctx.close_path(); fill_out(ctx, (BLUE, WHITE)[k % 2], 6)


def beach_ball(ctx, x, y, r, rot):
    cols = [BLUE, WHITE, rgb("2F7BFF"), WHITE, rgb("1EB0FF"), WHITE]
    for k in range(6):
        ctx.new_path(); ctx.move_to(x, y); ctx.arc(x, y, r, rot + k * math.pi / 3, rot + (k + 1) * math.pi / 3); ctx.close_path(); ctx.set_source_rgb(*cols[k]); ctx.fill()
    ctx.new_path(); ctx.arc(x, y, r, 0, 2 * math.pi); ctx.set_source_rgb(*OUT); ctx.set_line_width(6); ctx.stroke()


def easel(ctx, x, t, k=0.0):
    line(ctx, [(x - 120, FLOOR), (x, FLOOR - 620)], 12, rgb("9A6A3E")); line(ctx, [(x + 120, FLOOR), (x, FLOOR - 620)], 12, rgb("9A6A3E"))
    rrect(ctx, x - 170, FLOOR - 560, 340, 300, 6); fill_out(ctx, WHITE, 7)
    line(ctx, [(x - 190, FLOOR - 250), (x + 190, FLOOR - 250)], 12, rgb("9A6A3E"))


def drop(ctx, x, y, r, col, a=1.0):
    ctx.new_path(); ctx.move_to(x, y - r * 1.8); ctx.curve_to(x + r * 0.9, y - r * 0.6, x + r, y + r, x, y + r); ctx.curve_to(x - r, y + r, x - r * 0.9, y - r * 0.6, x, y - r * 1.8); ctx.close_path()
    ctx.set_source_rgba(*col, a); ctx.fill_preserve(); ctx.set_source_rgba(*OUT, a); ctx.set_line_width(5); ctx.stroke()
    ctx.new_path(); ctx.arc(x - r * 0.35, y - r * 0.1, r * 0.22, 0, 2 * math.pi); ctx.set_source_rgba(1, 1, 1, 0.6 * a); ctx.fill()


def puddle(ctx, x, y, r, col, a=1.0):
    ctx.new_path(); ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.35); ctx.arc(0, 0, r, 0, 2 * math.pi); ctx.restore()
    ctx.set_source_rgba(*col, a); ctx.fill_preserve(); ctx.set_source_rgba(*OUT, a); ctx.set_line_width(4); ctx.stroke()


def glow(ctx, x, y, r, col, a):
    g = cairo.RadialGradient(x, y, 0, x, y, r)
    g.add_color_stop_rgba(0, *col, a); g.add_color_stop_rgba(1, *col, 0)
    ctx.new_path(); ctx.arc(x, y, r, 0, 2 * math.pi); ctx.set_source(g); ctx.fill()


def factory_out(ctx, t):
    sky(ctx, rgb("1A1C2E"), rgb("4A4E66"))
    for k in range(25):
        star(ctx, (k * 197) % 1080, 120 + (k * 113) % 700, 6, k, WHITE, 0.3 + 0.5 * abs(math.sin(t * 2 + k)))
    # chimneys
    for (x, h) in ((300, 900), (780, 1000)):
        rrect(ctx, x - 60, FLOOR - h, 120, h, 6); fill_out(ctx, BRICK, 8)
        for k in range(5):
            ph = (t * 0.4 + k * 0.2) % 1
            ctx.new_path(); ctx.arc(x + 40 * math.sin(k + t) + ph * 120, FLOOR - h - 60 - ph * 400, 50 + ph * 60, 0, 2 * math.pi); ctx.set_source_rgba(0.6, 0.6, 0.65, 0.6 * (1 - ph)); ctx.fill()
    rrect(ctx, 0, FLOOR - 620, 1080, 640, 10); fill_out(ctx, BRICK, 9)
    for j in range(8):
        line(ctx, [(0, FLOOR - 560 + j * 70), (1080, FLOOR - 560 + j * 70)], 3, rgb("7A3F2A"))
    ctx.new_path(); ctx.move_to(-20, FLOOR - 620)
    for k in range(6):
        ctx.line_to(k * 200 + 100, FLOOR - 760); ctx.line_to(k * 200 + 200, FLOOR - 620)
    ctx.close_path(); fill_out(ctx, rgb("6A6E7A"), 8)
    rrect(ctx, 430, FLOOR - 330, 220, 330, 8); fill_out(ctx, rgb("3A2A22"), 8)
    ground(ctx, rgb("3B3B48"))


FWIN = [(150, FLOOR - 480), (820, FLOOR - 480), (150, FLOOR - 260), (820, FLOOR - 260)]


def factory_windows(ctx, t, a=1.0):
    for k, (x, y) in enumerate(FWIN):
        col = PAINTS[(k + int(t * 3)) % 6]
        rrect(ctx, x - 90, y - 70, 180, 140, 8); ctx.set_source_rgba(*col, 0.85 * a); ctx.fill()
        rrect(ctx, x - 90, y - 70, 180, 140, 8); ctx.set_source_rgba(*OUT, a); ctx.set_line_width(7); ctx.stroke()
        line(ctx, [(x, y - 70), (x, y + 70)], 6, OUT, a); line(ctx, [(x - 90, y), (x + 90, y)], 6, OUT, a)
        glow(ctx, x, y, 200, col, 0.35 * a)
    # door crack
    ctx.new_path(); ctx.rectangle(536, FLOOR - 330, 8, 330); ctx.set_source_rgba(*PAINTS[int(t * 4) % 6], a); ctx.fill()


def factory_in(ctx, t):
    ctx.new_path(); ctx.rectangle(-700, -700, W + 1400, FLOOR + 700); ctx.set_source_rgb(*rgb("4A4E5C")); ctx.fill()
    for k in range(-3, 14):
        line(ctx, [(k * 130, -700), (k * 130, FLOOR)], 5, rgb("3C404C"))
    for j in range(3):
        line(ctx, [(-700, 560 + j * 60), (W + 700, 560 + j * 60)], 10, METAL2)
    # pipes
    line(ctx, [(-100, 700), (300, 700), (300, 520)], 40, METAL)
    line(ctx, [(-100, 700), (300, 700), (300, 520)], 22, rgb("A7AEBD"))
    ground(ctx, rgb("33343F"))
    for k in range(-3, 14):
        line(ctx, [(k * 160, FLOOR), (k * 160 - 260, H)], 3, rgb("4A4C5A"))


def vac_body(ctx, x, s=1.0, shake=0.0, swell=0.0, t=0.0):
    """grauer Metallkörper des Farbsaugers (welt)."""
    ctx.save(); ctx.translate(x + shake, FLOOR); ctx.scale(s, s)
    for wx in (-200, 200):
        ctx.new_path(); ctx.arc(wx, -50, 60, 0, 2 * math.pi); fill_out(ctx, rgb("2A2A35"), 8)
        ctx.new_path(); ctx.arc(wx, -50, 22, 0, 2 * math.pi); fill_out(ctx, METAL, 5)
    rrect(ctx, -300, -330, 600, 260, 40); fill_out(ctx, METAL2, 9)
    for k in range(5):
        ctx.new_path(); ctx.arc(-200 + k * 100, -200, 22, 0, 2 * math.pi); fill_out(ctx, (RED, YEL, GREEN, BLUE, PURPLE)[k], 5)
    rrect(ctx, -120, -400, 240, 80, 16); fill_out(ctx, METAL, 8)
    ctx.restore()


def tank_pos(x, s=1.0):
    return x, FLOOR - (400 + 230) * s


def vac_tank(ctx, x, s, t, swell=0.0, shake=0.0, crack=0.0):
    """Glastank voller wirbelnder Farben (ui-Layer, bleibt bunt)."""
    cx, cy = tank_pos(x + shake, s)
    rx = 210 * s * (1 + 0.35 * swell); ry = 240 * s * (1 + 0.3 * swell)
    ctx.save(); ctx.new_path(); ctx.save(); ctx.translate(cx, cy); ctx.scale(rx, ry); ctx.arc(0, 0, 1, 0, 2 * math.pi); ctx.restore(); ctx.clip()
    ctx.set_source_rgb(*rgb("221833")); ctx.paint()
    for k in range(12):
        an = t * (1.5 + 0.2 * k) + k * 0.9
        rr = (0.25 + 0.06 * (k % 5)) * rx * 1.6
        ctx.new_path(); ctx.arc(cx + math.cos(an) * rx * 0.45, cy + math.sin(an * 1.3) * ry * 0.45, rr * 0.5, 0, 2 * math.pi)
        ctx.set_source_rgba(*PAINTS[k % 6], 0.8); ctx.fill()
    ctx.restore()
    ctx.new_path(); ctx.save(); ctx.translate(cx, cy); ctx.scale(rx, ry); ctx.arc(0, 0, 1, 0, 2 * math.pi); ctx.restore()
    ctx.set_source_rgba(*OUT, 1); ctx.set_line_width(10); ctx.stroke()
    ctx.new_path(); ctx.save(); ctx.translate(cx - rx * 0.4, cy - ry * 0.45); ctx.rotate(-0.6); ctx.scale(rx * 0.18, ry * 0.08); ctx.arc(0, 0, 1, 0, 2 * math.pi); ctx.restore()
    ctx.set_source_rgba(1, 1, 1, 0.55); ctx.fill()
    if crack > 0:
        r = random.Random(7)
        for k in range(7):
            an = r.uniform(0, 2 * math.pi); L = r.uniform(0.4, 0.9) * crack
            pts = [(cx + math.cos(an) * rx * 0.1, cy + math.sin(an) * ry * 0.1)]
            for j in range(3):
                pts.append((cx + math.cos(an + r.uniform(-0.3, 0.3)) * rx * L * (j + 1) / 3, cy + math.sin(an + r.uniform(-0.3, 0.3)) * ry * L * (j + 1) / 3))
            line(ctx, pts, 6, WHITE)
    # label
    rrect(ctx, cx - 150 * s, cy + ry - 30 * s, 300 * s, 70 * s, 14 * s); fill_out(ctx, OUT, 4)
    text_out(ctx, "FARB-SAUGER", cx, cy + ry + 18 * s, 38 * s, YEL, sw=1)


def hose(ctx, pts, t, flow=1.0, a=1.0):
    line(ctx, pts, 54, OUT, a); line(ctx, pts, 40, METAL, a)
    if flow > 0:
        n = 14
        for k in range(n):
            f = ((k / n) + t * 1.2) % 1
            # position along polyline
            segs = list(zip(pts[:-1], pts[1:]))
            Ls = [math.hypot(b[0] - a_[0], b[1] - a_[1]) for a_, b in segs]
            dd = f * sum(Ls)
            for (p0, p1), L in zip(segs, Ls):
                if dd <= L:
                    q = dd / L; x = lerp(p0[0], p1[0], q); y = lerp(p0[1], p1[1], q); break
                dd -= L
            ctx.new_path(); ctx.arc(x, y, 14, 0, 2 * math.pi); ctx.set_source_rgba(*PAINTS[k % 6], flow * a); ctx.fill()


def paint_can(ctx, x, y, s, col, label=None, rot=0.0, price=None):
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s)
    rrect(ctx, -70, -150, 140, 150, 14); fill_out(ctx, METAL, 7)
    ctx.new_path(); ctx.rectangle(-70, -120, 140, 80); ctx.set_source_rgb(*col); ctx.fill()
    ctx.new_path(); ctx.move_to(-70, -150); ctx.curve_to(-70, -175, 70, -175, 70, -150); ctx.set_source_rgb(*col); ctx.fill_preserve(); ctx.set_source_rgb(*OUT); ctx.set_line_width(6); ctx.stroke()
    ctx.new_path(); ctx.arc(0, -150, 75, math.pi * 1.1, math.pi * 1.9); ctx.set_source_rgb(*OUT); ctx.set_line_width(5); ctx.stroke()
    rrect(ctx, -70, -150, 140, 150, 14); ctx.set_source_rgb(*OUT); ctx.set_line_width(7); ctx.stroke()
    if label:
        text_out(ctx, label, 0, -68, 30, WHITE, sw=6)
    ctx.restore()
    if price:
        ctx.save(); ctx.translate(x + 50 * s, y - 170 * s); ctx.rotate(0.2)
        rrect(ctx, -60, -28, 120, 56, 10); fill_out(ctx, YEL, 5)
        text_out(ctx, price, 0, 12, 34, OUT, sw=1)
        ctx.restore()


def plug(ctx, x, y, s, rot):
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s)
    rrect(ctx, -40, -50, 80, 100, 20); fill_out(ctx, rgb("2A2A35"), 6)
    for sg in (-1, 1):
        rrect(ctx, sg * 18 - 6, -95, 12, 50, 4); fill_out(ctx, METAL, 3)
    ctx.restore()


def socket(ctx, x, y):
    rrect(ctx, x - 60, y - 60, 120, 120, 20); fill_out(ctx, WHITE, 6)
    for sg in (-1, 1):
        ctx.new_path(); ctx.arc(x + sg * 22, y, 10, 0, 2 * math.pi); ctx.set_source_rgb(*OUT); ctx.fill()


def color_burst(ctx, t, t0, x, y, n=40, power=1.0, seed=3):
    d = t - t0
    if d < 0:
        return
    r = random.Random(seed)
    for k in range(n):
        an = r.uniform(0, 2 * math.pi); sp = r.uniform(600, 1700) * power
        px = x + math.cos(an) * sp * d; py = y + math.sin(an) * sp * d + 900 * d * d
        rr = r.uniform(30, 75) * (1 + 0.6 * clamp(d * 2))
        ctx.new_path()
        for j in range(11):
            a2 = j / 10 * 2 * math.pi
            q = rr * (1.2 if j % 2 else 0.85)
            ctx.line_to(px + math.cos(a2) * q, py + math.sin(a2) * q)
        ctx.close_path(); ctx.set_source_rgb(*PAINTS[k % 6]); ctx.fill_preserve(); ctx.set_source_rgb(*OUT); ctx.set_line_width(4); ctx.stroke()


def color_rain(ctx, t, n=34, a=1.0):
    r = random.Random(12)
    for k in range(n):
        sp = r.uniform(500, 900); x0 = r.uniform(0, W); ph = r.uniform(0, 3)
        y = ((t + ph) * sp) % 1900 - 150
        drop(ctx, x0 + 30 * math.sin(t * 2 + k), y, r.uniform(16, 30), PAINTS[k % 6], a)


def splash_spots(ctx, t, t0, a=1.0):
    r = random.Random(21)
    for k in range(18):
        x = r.uniform(-50, 1130); y = r.uniform(500, 1700); rr = r.uniform(40, 110)
        kk = eback(prog(t, t0 + k * 0.05, t0 + k * 0.05 + 0.3))
        if kk <= 0:
            continue
        ctx.new_path()
        for j in range(13):
            an = j / 12 * 2 * math.pi
            q = rr * kk * (1.25 if j % 2 else 0.8)
            ctx.line_to(x + math.cos(an) * q, y + math.sin(an) * q * 0.8)
        ctx.close_path(); ctx.set_source_rgba(*PAINTS[k % 6], 0.55 * a); ctx.fill()


def mute_icon(ctx, x, y, s, a=1.0):
    if s <= 0.01:
        return
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s)
    ctx.new_path(); ctx.arc(0, 0, 90, 0, 2 * math.pi); ctx.set_source_rgba(1, 1, 1, 0.92 * a); ctx.fill_preserve(); ctx.set_source_rgba(*OUT, a); ctx.set_line_width(8); ctx.stroke()
    ctx.new_path(); ctx.move_to(-45, -20); ctx.line_to(-20, -20); ctx.line_to(10, -50); ctx.line_to(10, 50); ctx.line_to(-20, 20); ctx.line_to(-45, 20); ctx.close_path(); ctx.set_source_rgba(*OUT, a); ctx.fill()
    line(ctx, [(25, -25), (60, 25)], 10, RED, a); line(ctx, [(25, 25), (60, -25)], 10, RED, a)
    ctx.restore()


def sound_vac(ctx, x, y, s, t, suck=1.0):
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s)
    rrect(ctx, -120, -90, 240, 180, 50); fill_out(ctx, PURPLE, 8)
    rrect(ctx, -90, -130, 180, 50, 16); fill_out(ctx, METAL, 6)
    text_out(ctx, "TÖNE", 0, 20, 52, WHITE, sw=8)
    ctx.restore()
    line(ctx, [(x - 110 * s, y), (x - 300 * s, y - 200 * s)], 40 * s, OUT); line(ctx, [(x - 110 * s, y), (x - 300 * s, y - 200 * s)], 26 * s, METAL)
    for k in range(4):
        ph = (t * 1.3 + k / 4) % 1
        note(ctx, lerp(x - 700 * s, x - 310 * s, ph), lerp(y - 520 * s + 60 * math.sin(k * 2), y - 210 * s, ph), 0.8 * (1 - 0.6 * ph), (1 - ph) * suck)


# ------------------------------------------------------------------ captions
CAPTIONS_RAW = [
    "Was wäre, wenn die *Farben* *verschwinden* – eine nach der anderen?",
    "Am *Montag* wacht Bob auf… und alles *Rote* ist *weg.*",
    "Erdbeeren *grau,* Feuerwehrautos *grau* – sogar *Bob* ist grau!",
    "Am *Dienstag* verschwindet *Gelb.* Die Sonne wird *blass.*",
    "*Lena* weint um ihren gelben *Lieblingspulli.*",
    "Am *Mittwoch* ist *Grün* weg – Bäume wie *Beton.*",
    "Am *Donnerstag* verschwindet *Blau.* Meer und Himmel: *grau.*",
    "Niemand *lacht* mehr. Niemand *malt* mehr. Die Welt ist *traurig.*",
    "Doch dann entdeckt Bob eine Spur aus *bunten* *Tropfen…*",
    "Sie führt zu einer *alten* *Fabrik.*",
    "Drinnen steht *Kevin* – mit einem riesigen *Farb-Staubsauger!*",
    "*„Eine* *Dose* *Blau?* *Nur* *99* *Euro!“*",
    "Bob rennt los, springt auf den Sauger und zieht den *Stecker!*",
    "Doch der Tank *wackelt…* er *bläht* sich auf…",
    "*BUMM!* Eine riesige *Farbexplosion!*",
    "Rot, Gelb, Grün und Blau regnen auf die Stadt – *bunter* *als* *je* *zuvor!*",
    "Doch am nächsten Morgen: *totenstill…* Kevin saugt jetzt *Geräusche!*",
]
CAPTIONS = [(ST[i], ST[i + 1], txt) for i, txt in enumerate(CAPTIONS_RAW)]
IMPACTS = []
LAB = []


def friends_row(uu, sad=False, dance=False, t=0.0, y=FLOOR):
    out = []
    cols = (rgb("9B6DDB"), rgb("F28C38"), BLUE)
    for k, px in enumerate((170, 540, 910)):
        if dance:
            q = bob(x=px, y=y - 40 * abs(math.sin(uu * 6 + k)), s=0.6, body=cols[k], mouth="grin", ma=1.2, happy=True,
                    arm_l=-2.4 + 0.6 * math.sin(uu * 8 + k), arm_r=2.4 - 0.6 * math.sin(uu * 8 + k + 1), rot=0.1 * math.sin(uu * 6 + k))
        else:
            q = bob(x=px, y=y, s=0.6, body=cols[k], mouth="line", ma=0.8, look=(0, 0.5), brow=-0.6, arm_l=-0.05, arm_r=0.05, head_dy=12,
                    tears=0.5 if sad else 0.0, tt=t)
        out.append(q)
    return out


# ------------------------------------------------------------------ scenes
def S0(t, u, d):
    w, top, ui = [], [], []
    w.append(lambda c: town(c, t))
    w.append(lambda c: rainbow(c, 1.0))
    for k in range(5):
        w.append(lambda c, k=k: balloon(c, 120 + k * 210, 820 - 60 * (k % 2) - 40 * u, 0.9, PAINTS[k], t, k))
    names = [("ROT", 0.22), ("GELB", 0.4), ("GRÜN", 0.58), ("BLAU", 0.76)]
    p = bob(x=540, s=0.8, look=(0, -0.7), mouth="grin", ma=1.0, es=1.2, arm_l=-2.4, arm_r=2.4)
    if u > F(0, 0.3):
        p.update(mouth="o", ma=1.4, es=1.7, brow=0.9, arm_l=-0.4 - 0.2 * math.sin(u * 9), arm_r=0.4 + 0.2 * math.sin(u * 9), look=(0.6 * math.sin(u * 4), -0.4))
    w.append(lambda c: draw_bob(c, p))
    cur = None
    for nm, f in names:
        if u > F(0, f):
            cur = (nm, f)
    if cur:
        nm, f = cur
        k = eback(prog(u, F(0, f), F(0, f) + 0.2))
        def lab(c, nm=nm, k=k):
            wobble_text(c, nm + " WEG!", 540, 1730, 120 * k, WHITE, t, sw=16)
        LAB.append(lab)
    else:
        LAB.append(lambda c: wobble_text(c, "SO BUNT!", 540, 1730, 130 * eback(prog(u, 0.0, 0.3)), YEL, t, sw=16))
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.3 - 0.3 * eo(prog(u, 0, d)), fx=540, fy=1100, rot=0.015 * math.sin(u * 4)))


def S1(t, u, d):
    w, top, ui = [], [], []
    rk = F(1, 0.62)
    w.append(lambda c: bedroom2(c, t))
    up = eback(prog(u, 0.3, 0.9))
    w.append(lambda c: bed(c, 330))
    p = bob(x=300, y=FLOOR - 210, s=0.7, sit=1.0, look=(0.3, -0.2), mouth="o" if u < 1.2 else "smile", ma=0.8,
            blink=0.1 if u < 0.4 else 1.0, arm_l=-2.6 * up + 0.2 * math.sin(u * 5), arm_r=2.6 * up - 0.2 * math.sin(u * 5))
    if u > rk:
        p.update(mouth="o", ma=1.6, es=1.8, brow=1.0, arm_l=-0.9, arm_r=0.9, look=(0.2, 0.6), head_dy=-10)
    w.append(lambda c: draw_bob(c, p))
    w.append(lambda c: blanket(c, 330))
    if u < 1.0:
        ui.append(lambda c: [text_out(c, "RRRING!", 820 + 8 * math.sin(u * 60), FLOOR - 460 - 20 * k, 56, WHITE, 1 - u, sw=8) for k in range(1)])
    hx, hy = head_pos(p)
    if u > rk:
        ui.append(lambda c: text_out(c, "?!", hx + 150, hy - 120, 100 * pop_in(u, rk), YEL, sw=12))
        LAB.append(lambda c: wobble_text(c, "ROT IST WEG!", 540, 1730, 120 * eback(prog(u, rk, rk + 0.25)), WHITE, t, sw=16))
    else:
        LAB.append(lambda c: text_out(c, "MONTAG", 540, 1730, 120 * pop_in(u, 0.05), YEL, sw=14))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[1] + rk, 0.2, (1, 0.7, 0.7))],
                cam=dict(z=1.05 + 0.15 * eio(prog(u, rk - 0.4, rk + 0.4)), fx=lerp(520, 420, eio(prog(u, rk - 0.4, rk + 0.4))), fy=lerp(1100, 1080, prog(u, 0, d))))


def S2(t, u, d):
    w, top, ui = [], [], []
    tr, me = F(2, 0.25), F(2, 0.58)
    w.append(lambda c: street_bg(c, 0))
    if u < me:
        w.append(lambda c: market_stand(c, 330, t))
        if u > tr:
            tx = lerp(1500, -700, prog(u, tr, me + 0.3))
            w.append(lambda c: fire_truck(c, tx, t, 0.9))
            ui.append(lambda c: speed_lines(c, tx + 450, FLOOR - 150, 1, 0.8, 2, t))
        p = bob(x=820, s=0.7, look=(-1, 0.2), mouth="o", ma=1.2, es=1.5, brow=0.7, arm_l=-0.3, arm_r=0.5)
        w.append(lambda c: draw_bob(c, p))
        lab = "ERDBEEREN: GRAU" if u < tr else "FEUERWEHR: GRAU"
        LAB.append(lambda c: text_out(c, lab, 540, 1730, 90 * pop_in(u, 0.05 if u < tr else tr), WHITE, sw=14))
        cam = dict(z=1.0, fx=540, fy=1050)
    else:
        uu = u - me
        p = bob(x=540, s=0.95, look=(0, 0.8), mouth="o", ma=1.7, es=1.9, brow=1.0, arm_l=-1.7 + 0.15 * math.sin(uu * 10), arm_r=1.7 - 0.15 * math.sin(uu * 10), head_dy=10)
        w.append(lambda c: draw_bob(c, p))
        hx, hy = head_pos(p)
        ui.append(lambda c: sweat(c, hx + 120, hy - 40, t))
        LAB.append(lambda c: wobble_text(c, "BOB IST GRAU?!", 540, 1730, 120 * eback(prog(uu, 0, 0.25)), WHITE, t, sw=16))
        cam = dict(z=1.25 - 0.1 * eo(prog(uu, 0, 0.5)), fx=540, fy=1000, rot=0.01 * math.sin(uu * 20))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[2] + me, 0.15)], cam=cam)


def S3(t, u, d):
    w, top, ui = [], [], []
    yk = F(3, 0.3)
    w.append(lambda c: (sky(c, SKYB, rgb("DDF3FF")), ground(c, rgb("C9C3B6"))))
    sad = u > yk + 0.5
    w.append(lambda c: sun_face(c, 560, 820 + 30 * eo(prog(u, yk, yk + 1.5)), 170 * (1 - 0.12 * eo(prog(u, yk, yk + 1.0))), t, 1.0 if sad else 0.0))
    for k in range(3):
        w.append(lambda c, k=k: banana(c, 170 + k * 110, FLOOR + 90 - k * 15, 1.5, -0.2 + k * 0.2))
    p = bob(x=820, s=0.75, look=(-0.5, -0.8), mouth="grin" if u < yk else "o", ma=1.0, es=1.2 if u < yk else 1.7, brow=0.0 if u < yk else 0.9,
            arm_l=-0.3, arm_r=2.2 if u < yk else 0.5, shades=1.0 if u < yk else 0.0)
    w.append(lambda c: draw_bob(c, p))
    if u > yk:
        LAB.append(lambda c: wobble_text(c, "GELB IST WEG!", 540, 1730, 120 * eback(prog(u, yk, yk + 0.25)), WHITE, t, sw=16))
    else:
        LAB.append(lambda c: text_out(c, "DIENSTAG", 540, 1730, 120 * pop_in(u, 0.05), YEL, sw=14))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[3] + yk, 0.2, (1, 1, 0.7))],
                cam=dict(z=1.0 + 0.12 * eio(prog(u, 0, d)), fx=lerp(540, 560, prog(u, 0, d)), fy=lerp(1050, 950, prog(u, 0, d))))


def S4(t, u, d):
    w, top, ui = [], [], []
    w.append(lambda c: town(c, t, 0.3))
    sob = abs(math.sin(u * 7))
    l = lena(x=420, s=0.85, look=(0, 0.4), mouth="o", ma=1.0 + 0.4 * sob, es=1.1, brow=-0.8, tears=1.0, tt=t,
             arm_l=-2.2 + 0.2 * sob, arm_r=2.2 - 0.2 * sob, head_dy=6 * sob)
    w.append(lambda c: draw_bob(c, l))
    p = bob(x=820, s=0.72, look=(-1, 0), mouth="line", ma=0.8, brow=-0.5, arm_l=-1.3, arm_r=0.3)
    w.append(lambda c: draw_bob(c, p))
    hx, hy = head_pos(l)
    ui.append(lambda c: [c.new_path() or c.arc(hx + sg * (110 + 120 * ((u * 1.6 + k * 0.33) % 1)), hy + 20 + 260 * ((u * 1.6 + k * 0.33) % 1) ** 2, 12, 0, 2 * math.pi) or c.set_source_rgba(*TEAR, 1 - (u * 1.6 + k * 0.33) % 1) or c.fill() for k in range(3) for sg in (-1, 1)])
    ui.append(lambda c: say(c, 420, 790, ["Mein gelber", "Pulli! BUHUU!"], pop_in(u, 0.2, 0.3), (0, 1), size=50, col=WHITE))
    LAB.append(lambda c: wobble_text(c, "BUHUUU…", 540, 1730, 130 * eback(prog(u, 0.05, 0.3)), TEAR, t, sw=16))
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.05 + 0.1 * eio(prog(u, 0, d)), fx=lerp(560, 500, prog(u, 0, d)), fy=1050))


def S5(t, u, d):
    w, top, ui = [], [], []
    gk = F(5, 0.25)
    w.append(lambda c: park(c, t))
    wk = prog(u, 0, gk)
    p = bob(x=lerp(150, 540, eo(wk)), s=0.7, look=(1, 0), mouth="smile", ma=0.8, arm_l=-0.3, arm_r=0.3)
    if u < gk:
        walk(p, u, 10, 0.3)
    else:
        p.update(look=(0.5 * math.sin(u * 3), -0.5), mouth="o", ma=1.3, es=1.6, brow=0.8, arm_l=-0.8, arm_r=0.8)
    w.append(lambda c: draw_bob(c, p))
    if u < gk:
        ui.append(lambda c: [bird(c, 300 + k * 400 + 40 * math.sin(t * 2 + k), 640 + 30 * math.sin(t * 3 + k), 0.4, t + k, GREEN, flap=abs(math.sin(t * 10 + k))) for k in range(2)] and None)
        LAB.append(lambda c: text_out(c, "MITTWOCH", 540, 1730, 120 * pop_in(u, 0.05), YEL, sw=14))
    else:
        LAB.append(lambda c: wobble_text(c, "GRÜN IST WEG!", 540, 1730, 120 * eback(prog(u, gk, gk + 0.25)), WHITE, t, sw=16))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[5] + gk, 0.2, (0.7, 1, 0.7))],
                cam=dict(z=1.0 + 0.1 * eio(prog(u, gk, d)), fx=lerp(480, 540, prog(u, 0, gk)), fy=lerp(1050, 1000, prog(u, gk, d))))


def S6(t, u, d):
    w, top, ui = [], [], []
    bk = F(6, 0.25)
    w.append(lambda c: beach(c, t))
    by = FLOOR - 120 - 380 * abs(math.sin(u * 2.6))
    w.append(lambda c: beach_ball(c, 300, by, 70, u * 4))
    p = bob(x=620, s=0.72, look=(-0.6, -0.4), mouth="grin" if u < bk else "o", ma=1.0, es=1.2 if u < bk else 1.8, brow=0.0 if u < bk else 1.0,
            arm_l=-2.4 if u < bk else -0.5, arm_r=0.4, shades=0.0)
    w.append(lambda c: draw_bob(c, p))
    if u > bk:
        LAB.append(lambda c: wobble_text(c, "BLAU IST WEG!", 540, 1730, 120 * eback(prog(u, bk, bk + 0.25)), WHITE, t, sw=16))
    else:
        LAB.append(lambda c: text_out(c, "DONNERSTAG", 540, 1730, 110 * pop_in(u, 0.05), YEL, sw=14))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[6] + bk, 0.2, (0.7, 0.8, 1))],
                cam=dict(z=1.15 - 0.15 * eo(prog(u, 0, d)), fx=540, fy=lerp(1000, 1080, prog(u, 0, d))))


def S7(t, u, d):
    w, top, ui = [], [], []
    m1, m2 = F(7, 0.24), F(7, 0.54)
    w.append(lambda c: town(c, t, 1.0))
    if u < m1:
        for q in friends_row(u, sad=True, t=t):
            w.append(lambda c, q=q: draw_bob(c, q))
        LAB.append(lambda c: text_out(c, "KEIN LACHEN…", 540, 1730, 100 * pop_in(u, 0.05), WHITE, sw=14))
    elif u < m2:
        w.append(lambda c: easel(c, 700, t))
        pp = bob(x=330, s=0.72, look=(1, 0.3), mouth="line", ma=0.8, brow=-0.7, arm_l=-0.1, arm_r=0.2, tears=0.5, tt=t)
        w.append(lambda c: draw_bob(c, pp))
        ui.append(lambda c: (line(c, [(500, FLOOR + 40), (560, FLOOR + 30)], 14, rgb("9a9ab5")), text_out(c, "…", 700, FLOOR - 400, 90, GREY, sw=8)))
        LAB.append(lambda c: text_out(c, "KEIN MALEN…", 540, 1730, 100 * pop_in(u, m1), WHITE, sw=14))
    else:
        p = bob(x=540, s=0.85, look=(0, 0.6), mouth="line", ma=0.9, brow=-0.9, tears=1.0, tt=t, arm_l=-0.05, arm_r=0.05, head_dy=16)
        w.append(lambda c: draw_bob(c, p))
        LAB.append(lambda c: wobble_text(c, "SO TRAURIG…", 540, 1730, 120 * eback(prog(u, m2, m2 + 0.3)), TEAR, t, sw=16))
    top.append(lambda c: rain(c, t, 1.0))
    return dict(world=w, top=top, ui=ui, post=[lambda c: vignette(c, (0.05, 0.05, 0.1), 0.5)],
                cam=dict(z=1.0 + 0.1 * eio(prog(u, m2, d)), fx=540, fy=1050))


TRAIL = [(140, FLOOR + 220), (300, FLOOR + 150), (460, FLOOR + 210), (620, FLOOR + 140), (780, FLOOR + 200), (940, FLOOR + 130), (1100, FLOOR + 190)]


def S8(t, u, d):
    w, top, ui = [], [], []
    sp = F(8, 0.45)
    w.append(lambda c: town(c, t, 1.0))
    p = bob(x=260, s=0.75, look=(0.3, 0.7), mouth="line", ma=0.8, brow=-0.6, arm_l=-0.1, arm_r=0.1)
    if u > sp:
        p.update(look=(1, 0.5), mouth="o", ma=1.4, es=1.8, brow=0.9, arm_r=1.8, head_dy=-12)
    w.append(lambda c: draw_bob(c, p))
    n = int(clamp(u / max(0.3, sp)) * len(TRAIL) + 0.999)
    for k in range(min(n, len(TRAIL))):
        x, y = TRAIL[k]
        ui.append(lambda c, x=x, y=y, k=k: (glow(c, x, y, 90, PAINTS[k % 6], 0.5 + 0.2 * math.sin(t * 6 + k)), puddle(c, x, y, 34 * eback(prog(u, k * 0.15, k * 0.15 + 0.3)), PAINTS[k % 6])))
    ui.append(lambda c: [drop(c, 940 + 60 * k, 700 + ((t * 600 + k * 200) % 760), 20, PAINTS[(k + 2) % 6]) for k in range(3)])
    hx, hy = head_pos(p)
    if u > sp:
        ui.append(lambda c: [sparkle(c, hx + 100 + 120 * k, hy - 60 - 40 * math.sin(t * 5 + k), 24) for k in range(3)])
        LAB.append(lambda c: wobble_text(c, "FARBE?!", 540, 1730, 140 * eback(prog(u, sp, sp + 0.25)), PAINTS[int(t * 4) % 6], t, sw=16))
    else:
        LAB.append(lambda c: text_out(c, "MOMENT MAL…", 540, 1730, 100 * pop_in(u, 0.05), WHITE, sw=14))
    top.append(lambda c: rain(c, t, 0.6))
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.0 + 0.15 * eio(prog(u, sp, d)), fx=lerp(540, 640, eio(prog(u, sp, d))), fy=lerp(1100, 1250, eio(prog(u, sp, d)))))


def S9(t, u, d):
    w, top, ui = [], [], []
    w.append(lambda c: factory_out(c, t))
    wk = prog(u, 0, d)
    p = bob(x=lerp(80, 400, wk), s=0.6, look=(1, -0.3), mouth="o", ma=0.5, es=1.4, brow=0.6, sx=1.0, sy=0.94)
    walk(p, u, 6, 0.25)
    p.update(arm_l=-1.0, arm_r=1.2, y=FLOOR + 140)
    top.append(lambda c: draw_bob(c, p))
    ui.append(lambda c: factory_windows(c, t))
    ui.append(lambda c: [puddle(c, x * 0.5 + 0, FLOOR + 230, 22, PAINTS[k % 6]) for k, (x, y) in enumerate(TRAIL[:5])])
    hx, hy = head_pos(p)
    ui.append(lambda c: text_out(c, "psst…", hx + 120, hy - 110, 54 * pop_in(u, 0.2), WHITE, 0.9, sw=8))
    LAB.append(lambda c: text_out(c, "DIE ALTE FABRIK", 540, 1730, 96 * pop_in(u, 0.05), WHITE, sw=14))
    return dict(world=w, top=top, ui=ui, post=[lambda c: vignette(c, (0, 0, 0.08), 0.55)],
                cam=dict(z=1.1 - 0.1 * eo(prog(u, 0, d)), fx=540, fy=lerp(1100, 1050, prog(u, 0, d))))


VX = 700


def factory_core(w, ui, t, u, flow=1.0, swell=0.0, shake=0.0, crack=0.0, kev_p=None, cans=False):
    w.append(lambda c: factory_in(c, t))
    w.append(lambda c: vac_body(c, VX, 0.85, shake, swell, t))
    tx, ty = tank_pos(VX + shake, 0.85)
    hose_pts = [(tx - 120, ty - 150), (tx - 260, 480), (60, 330), (-80, 330)]
    ui.append(lambda c: hose(c, hose_pts, t, flow))
    ui.append(lambda c: vac_tank(c, VX, 0.85, t, swell, shake, crack))
    if kev_p is not None:
        ui.append(lambda c: draw_bob(c, kev_p))


def S10(t, u, d):
    w, top, ui = [], [], []
    vr = F(10, 0.38)
    kp = kev(x=400, s=0.72, look=(1, -0.2), mouth="grin", ma=1.2, brow=-0.9, arm_l=-0.3, arm_r=1.6 + 0.3 * math.sin(u * 8))
    if u < vr:
        w.append(lambda c: factory_in(c, t))
        kp.update(x=540, look=(0, 0.1), s=0.9, arm_l=-2.0, arm_r=2.0)
        ui.append(lambda c: draw_bob(c, kp))
        LAB.append(lambda c: wobble_text(c, "KEVIN?!", 540, 1730, 140 * eback(prog(u, 0.05, 0.3)), rgb("5DBB63"), t, sw=16))
        cam = dict(z=1.3 - 0.15 * eo(prog(u, 0, vr)), fx=540, fy=1000)
    else:
        factory_core(w, ui, t, u, 1.0, kev_p=kp)
        p = bob(x=110, s=0.55, look=(1, -0.5), mouth="o", ma=1.4, es=1.8, brow=1.0, arm_l=-2.4, arm_r=2.4, head_dx=0)
        w.append(lambda c: draw_bob(c, p))
        LAB.append(lambda c: wobble_text(c, "FARB-SAUGER!", 540, 1730, 120 * eback(prog(u, vr, vr + 0.25)), PAINTS[int(t * 4) % 6], t, sw=16))
        cam = dict(z=1.0, fx=540, fy=1050 - 40 * eo(prog(u, vr, d)))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[10] + vr, 0.18, (1, 0.9, 1))], cam=cam)


def S11(t, u, d):
    w, top, ui = [], [], []
    q = F(11, 0.3)
    w.append(lambda c: factory_in(c, t))
    # shelf
    w.append(lambda c: (rrect(c, 520, FLOOR - 640, 540, 30, 6), fill_out(c, METAL2, 6), rrect(c, 520, FLOOR - 330, 540, 30, 6), fill_out(c, METAL2, 6)))
    cans = [(600, FLOOR - 640, 0), (720, FLOOR - 640, 1), (840, FLOOR - 640, 2), (960, FLOOR - 640, 4),
            (600, FLOOR - 330, 5), (840, FLOOR - 330, 0), (960, FLOOR - 330, 1)]
    for (x, y, ci) in cans:
        ui.append(lambda c, x=x, y=y, ci=ci: paint_can(c, x, y, 0.75, PAINTS[ci]))
    lift = eback(prog(u, q - 0.2, q + 0.2))
    laugh = abs(math.sin(u * 12)) if u < q else 0.3 * abs(math.sin(u * 8))
    kp = kev(x=330, s=0.8, look=(0.3, -0.1), mouth="grin", ma=1.0 + 0.5 * laugh, brow=-0.9, arm_l=-0.4, arm_r=lerp(0.3, 2.5, lift), head_dy=-6 * laugh)
    ui.append(lambda c: draw_bob(c, kp))
    hx, hy = head_pos(kp)
    ui.append(lambda c: paint_can(c, hx + 250 + 10 * math.sin(u * 6), lerp(hy + 420, hy - 40, lift), 0.9, PAINTS[3], "BLAU", 0.1 * math.sin(u * 5), "99 €"))
    if u < q:
        ui.append(lambda c: [text_out(c, "HAHA", hx - 130 + 260 * k, hy - 220 - 20 * abs(math.sin(u * 10 + k)), 60, WHITE, sw=8) for k in range(2)])
    else:
        ui.append(lambda c: say(c, 330, 790, ["Eine Dose Blau?", "Nur 99 Euro!"], pop_in(u, q, 0.3), (0, 1), size=54, col=rgb("E8FFE8")))
    LAB.append(lambda c: wobble_text(c, "99 EURO?!", 540, 1730, 140 * eback(prog(u, q, q + 0.25)), GOLD, t, sw=16) if u > q else None)
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.0 + 0.1 * eio(prog(u, 0, d)), fx=lerp(540, 500, prog(u, 0, d)), fy=1050))


def S12(t, u, d):
    w, top, ui = [], [], []
    j0, j1, pl = F(12, 0.28), F(12, 0.55), F(12, 0.78)
    kp = kev(x=180, s=0.62, look=(1, -0.3), mouth="o" if u > pl else "grin", ma=1.3, brow=0.9 if u > pl else -0.9, es=1.7 if u > pl else 1.0, arm_l=-0.4, arm_r=0.6)
    factory_core(w, ui, t, u, 1.0 - prog(u, pl, pl + 0.4), kev_p=kp)
    w.append(lambda c: socket(c, 1010, FLOOR - 160))
    sx, sy = 1010, FLOOR - 160
    # cable from vac to socket / plug
    cable_end = (sx, sy) if u < pl else (lerp(sx, 760, eo(prog(u, pl, pl + 0.4))), lerp(sy, sy - 380, eo(prog(u, pl, pl + 0.4))) + 400 * prog(u, pl + 0.4, d) ** 2)
    w.append(lambda c: line(c, [(VX + 200, FLOOR - 150), (900, FLOOR - 40), cable_end], 14))
    w.append(lambda c: plug(c, cable_end[0] - 50, cable_end[1], 0.9, -1.57 + (u - pl) * 6 * (u > pl)))
    if u < j0:
        p = bob(x=lerp(-150, 330, prog(u, 0, j0)), s=0.65, look=(1, -0.3), mouth="grin", ma=1.0, brow=-0.9, sx=1.0)
        walk(p, u, 18, 0.5)
        p.update(rot=0.15)
        ui.append(lambda c: speed_lines(c, p["x"] - 150, FLOOR - 220, -1, 1.0, 3, t))
    elif u < j1:
        k = prog(u, j0, j1)
        p = bob(x=lerp(330, 900, k), y=lerp(FLOOR, FLOOR - 330, k) - 260 * math.sin(math.pi * k), s=0.65, look=(1, 0), mouth="grin", ma=1.0, brow=-0.9,
                arm_l=-2.6, arm_r=2.6, leg_l=-0.7, leg_r=0.7)
    else:
        pullk = eo(prog(u, pl - 0.2, pl))
        p = bob(x=930, y=FLOOR - 330, s=0.65, look=(1, 0.5), mouth="grin" if u > pl else "line", ma=1.2, brow=-0.9, arm_r=lerp(0.8, 2.6, pullk), arm_l=-0.6, rot=-0.15 * pullk)
    p["body"] = GREYB
    ui.append(lambda c: draw_bob(c, p))
    if u > pl:
        ui.append(lambda c: [sparkle(c, sx + 80 * math.cos(t * 9 + k * 2), sy + 80 * math.sin(t * 9 + k * 2), 22, clamp(1 - (u - pl) * 1.5)) for k in range(3)])
        LAB.append(lambda c: wobble_text(c, "STECKER RAUS!", 540, 1730, 115 * eback(prog(u, pl, pl + 0.25)), WHITE, t, sw=16))
    elif u > j0:
        LAB.append(lambda c: wobble_text(c, "HOPP!", 540, 1730, 140 * eback(prog(u, j0, j0 + 0.25)), YEL, t, sw=16))
    else:
        LAB.append(lambda c: wobble_text(c, "LOS, BOB!", 540, 1730, 130 * eback(prog(u, 0.05, 0.3)), YEL, t, sw=16))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[12] + pl, 0.12)],
                cam=dict(z=1.0 + 0.1 * eio(prog(u, j1, d)), fx=lerp(540, 680, eio(prog(u, j1, d))), fy=1050))


def S13(t, u, d):
    w, top, ui = [], [], []
    bl = F(13, 0.43)
    sw_ = 0.3 * eo(prog(u, 0, bl)) + 0.7 * eo(prog(u, bl, d))
    sh = (10 + 30 * sw_) * math.sin(u * 45)
    kp = kev(x=180, s=0.62, look=(1, -0.6), mouth="o", ma=1.6, es=1.9, brow=1.0, arm_l=-2.5, arm_r=2.5)
    factory_core(w, ui, t, u, 0.0, swell=sw_, shake=sh, crack=prog(u, bl, d), kev_p=kp)
    p = bob(x=1000, s=0.6, look=(-1, -0.5), mouth="o", ma=1.5, es=1.8, brow=1.0, arm_l=-2.4, arm_r=0.3)
    p["body"] = GREYB
    ui.append(lambda c: draw_bob(c, p))
    hx, hy = head_pos(p)
    ui.append(lambda c: sweat(c, hx - 100, hy - 40, t))
    ui.append(lambda c: sweat(c, kp["x"] + 110, head_pos(kp)[1] - 40, t))
    if u > bl:
        LAB.append(lambda c: wobble_text(c, "ER BLÄHT SICH AUF!", 540 + 6 * math.sin(t * 40), 1730, 96 * eback(prog(u, bl, bl + 0.25)), RED, t, sw=16))
    else:
        LAB.append(lambda c: wobble_text(c, "WACKEL… WACKEL…", 540, 1730, 100 * eback(prog(u, 0.05, 0.3)), WHITE, t, sw=16))
    return dict(world=w, top=top, ui=ui, post=[lambda c: vignette(c, (0.2, 0, 0.05), 0.5 * prog(u, bl, d))],
                cam=dict(z=1.0 + 0.2 * eio(prog(u, 0, d)), fx=lerp(540, VX, eio(prog(u, 0, d))), fy=lerp(1050, 900, eio(prog(u, 0, d))), rot=0.01 * math.sin(u * 30) * sw_))


def S14(t, u, d):
    w, top, ui = [], [], []
    bx = F(14, 0.04)
    w.append(lambda c: factory_in(c, t))
    tx, ty = tank_pos(VX, 0.85)
    ui.append(lambda c: splash_spots(c, t, ST[14] + bx + 0.1))
    ui.append(lambda c: color_burst(c, t, ST[14] + bx, tx, ty, 50, 1.0))
    p = bob(x=380, y=FLOOR - 200 + 200 * eo(prog(u, bx, bx + 0.8)), s=0.7, rot=-0.4 * (1 - eo(prog(u, bx, bx + 1.0))), look=(0.6, -0.4), mouth="grin", ma=1.6, es=1.6,
            arm_l=-2.6, arm_r=2.6, body=RED, happy=u > 1.2)
    ui.append(lambda c: draw_bob(c, p))
    kp = kev(x=880, y=FLOOR, s=0.62, look=(-0.6, -0.3), mouth="o", ma=1.6, es=1.9, brow=1.0, arm_l=-2.5, arm_r=2.5, rot=0.3 * (1 - eo(prog(u, bx, bx + 1.0))))
    ui.append(lambda c: draw_bob(c, kp))
    ui.append(lambda c: rainbow(c, eo(prog(u, bx + 0.6, bx + 1.6))))
    LAB.append(lambda c: wobble_text(c, "BUMM!!!", 540 + 6 * math.sin(t * 40), 1730, 170 * eback(prog(u, bx, bx + 0.25)), PAINTS[int(t * 6) % 6], t, sw=18))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[14] + bx, 0.45)],
                cam=dict(z=1.15 - 0.15 * eo(prog(u, bx, bx + 0.8)), fx=540, fy=1000, rot=0.03 * math.sin(u * 25) * clamp(1 - u)))


def S15(t, u, d):
    w, top, ui = [], [], []
    w.append(lambda c: town(c, t))
    w.append(lambda c: rainbow(c, 1.0))
    for q in friends_row(u, dance=True, t=t, y=FLOOR + 20):
        w.append(lambda c, q=q: draw_bob(c, q))
    hugk = eo(prog(u, d * 0.45, d * 0.6))
    l = lena(x=lerp(260, 470, hugk), s=0.75, look=(1, 0), mouth="grin", ma=1.2, happy=True, arm_r=lerp(0.4, 1.9, hugk), arm_l=-0.4, y=FLOOR + 160)
    p = bob(x=lerp(820, 610, hugk), s=0.72, look=(-1, 0), mouth="grin", ma=1.2, happy=True, arm_l=lerp(-0.4, -1.9, hugk), arm_r=0.4, y=FLOOR + 160, blush=hugk)
    w.append(lambda c: draw_bob(c, l)); w.append(lambda c: draw_bob(c, p))
    ui.append(lambda c: color_rain(c, t, 30))
    if hugk > 0.5:
        ui.append(lambda c: hearts_burst(c, t, ST[15] + d * 0.6, 540, 900, 10))
    LAB.append(lambda c: wobble_text(c, "BUNTER ALS JE!", 540, 1730, 120 * eback(prog(u, 0.05, 0.3)), PAINTS[int(t * 4) % 6], t, sw=16))
    return dict(world=w, top=top, ui=ui, post=[lambda c: confetti(c, t, ST[15], 50)],
                cam=dict(z=1.0 + 0.08 * math.sin(u * 2), fx=540, fy=1080, rot=0.01 * math.sin(u * 3)))


def S16(t, u, d):
    w, top, ui = [], [], []
    kv = F(16, 0.66)
    w.append(lambda c: town(c, t))
    p = bob(x=300, s=0.75, look=(0.6 * math.sin(u * 1.5), -0.3), mouth="o", ma=1.4, es=1.5, brow=0.7, arm_l=-1.0, arm_r=-0.2)
    if u > kv:
        p.update(look=(1, 0), es=1.9, brow=1.0, arm_l=-2.5, arm_r=2.5, ma=1.7)
    w.append(lambda c: draw_bob(c, p))
    w.append(lambda c: bird(c, 760, 900, 0.55, t, rgb("FF8A1F"), tk=abs(math.sin(u * 8)), flap=0.0) or None)
    hx, hy = head_pos(p)
    if u < kv:
        ui.append(lambda c: say(c, hx + 40, hy - 260, ["…"], pop_in(u, 0.4, 0.3), (0, 1), size=80))
        ui.append(lambda c: mute_icon(c, 760, 690, 0.9 * pop_in(u, 0.8, 0.3)))
        LAB.append(lambda c: text_out(c, "TOTENSTILL…", 540, 1730, 110 * pop_in(u, 0.05), WHITE, sw=14))
    else:
        kp = kev(x=lerp(1300, 820, eo(prog(u, kv, kv + 0.6))), s=0.72, look=(-1, -0.2), mouth="grin", ma=1.2, brow=-0.9, arm_l=-1.2, arm_r=0.3)
        ui.append(lambda c: draw_bob(c, kp))
        ui.append(lambda c: sound_vac(c, kp["x"] - 40, FLOOR - 120, 0.85, t, 1.0))
        LAB.append(lambda c: wobble_text(c, "TÖNE-SAUGER?!", 540 + 5 * math.sin(t * 40), 1730, 115 * eback(prog(u, kv, kv + 0.25)), PURPLE, t, sw=16))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[16] + kv, 0.15, (0.9, 0.8, 1))],
                cam=dict(z=1.0 + 0.15 * eio(prog(u, kv - 0.3, kv + 0.5)), fx=lerp(540, 620, eio(prog(u, kv - 0.3, kv + 0.5))), fy=lerp(1050, 1000, prog(u, 0, d))))


def S17(t, u, d):
    w, top, ui = [], [], []
    schreib = F(17, 0.6)
    folge = F(17, 0.85)
    w.append(lambda c: town(c, t))
    kq = prog(u, 0, 0.3)

    def endcard(c):
        c.set_source_rgba(0.04, 0.04, 0.12, 0.72 * kq); c.paint()
        s1 = max(0.001, eback(prog(u, 0.05, 0.35)))
        text_out(c, "Welche Farbe würdest", 540, 500, 76 * s1, WHITE)
        text_out(c, "DU vermissen?", 540, 620, 92 * s1, YEL, sw=20)
        for k in range(4):
            s2 = max(0.001, eback(prog(u, 0.4 + k * 0.15, 0.7 + k * 0.15)))
            paint_can(c, 210 + k * 220, 1150 + 12 * math.sin(t * 3 + k), 1.3 * s2, PAINTS[k], ("ROT", "GELB", "GRÜN", "BLAU")[k])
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
IMPACTS += [(FA(1, 0.62), 0.3), (FA(2, 0.58), 0.3), (FA(3, 0.3), 0.3), (FA(5, 0.25), 0.3), (FA(6, 0.25), 0.3),
            (FA(10, 0.38), 0.4), (FA(12, 0.78), 0.4), (FA(14, 0.04), 0.9), (FA(16, 0.66), 0.4)]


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
    color_filter(ctx.get_target(), KS(t))
    ctx.save()
    ctx.translate(540 + sx, 960 + sy); ctx.rotate(cam.get("rot", 0.0)); ctx.scale(z, z); ctx.translate(-fx, -fy)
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
        os.makedirs("stills24", exist_ok=True)
        for ts in sys.argv[2:]:
            render_png(float(ts), f"stills24/f_{float(ts):05.2f}.png")
    elif sys.argv[1] == "st":
        print(ST, DUR)
    else:
        render_range(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
