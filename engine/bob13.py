#!/usr/bin/env python3
"""Was wäre, wenn du jede Nacht im Traum eines anderen aufwachst? (>60 s)"""
import sys, os, math, random, subprocess
import cairo
import bob as B
from bob import (W, H, FPS, FLOOR, S, rgb, clamp, lerp, prog, eo, ei, eio, eback, bob, walk, draw_bob,
                 dust, hearts_burst, sparkle, heart, text_out, rrect, fill_out, line, background, head_pos,
                 star, bubble, OUT, WHITE, YEL, GOLD, GREEN, GREY, RED, BLUE, PINK, SKIN, TEAR)
from bob3 import hand_pos, sweat, speed_lines, puff
from bob5 import bed, blanket, zzz
from bob6 import overlay
from bob9 import confetti
from bob11 import sunny_bg, spot, silhouette
from bob12 import kev, lena, vignette, desk

TOM = rgb("9B6DDB"); ALI = rgb("F28C38"); MIA = BLUE
DREAM = (0.75, 0.55, 1.0)

# voiceover segments (start, end in VO file) – one per sentence (from word-level transcript)
SEGS = [(0.0, 4.14), (4.14, 9.61), (9.61, 13.42), (13.42, 17.42), (17.42, 20.98), (20.98, 25.16),
        (25.16, 28.78), (28.78, 32.34), (32.34, 34.58), (34.58, 38.36), (38.36, 42.08), (42.08, 45.72),
        (45.72, 48.76), (48.76, 51.88), (51.88, 54.47), (54.47, 58.78), (58.78, 62.96)]
PADS = [0.3, 0.3, 0.4, 0.3, 0.4, 0.4, 0.4, 0.5, 0.5, 0.4, 0.4, 0.3, 0.3, 0.4, 0.3, 0.8, 1.8]
VO_DELAY = 0.05
ST = [0.0]
for (a, b), pd in zip(SEGS, PADS):
    ST.append(round(ST[-1] + (b - a) + pd, 2))
DUR = ST[-1]


def V(i, vo_t):
    return ST[i] + VO_DELAY + (vo_t - SEGS[i][0])


def U(i, vo_t):
    return V(i, vo_t) - ST[i]


# ------------------------------------------------------------------ props
def bedroom_bg(ctx, t):
    ctx.new_path(); ctx.rectangle(-600, -600, W + 1200, FLOOR + 600); ctx.set_source_rgb(*rgb("1c2148")); ctx.fill()
    rrect(ctx, 600, 520, 340, 340, 14); fill_out(ctx, rgb("0d1030"), 10, rgb("4a3a6e"))
    ctx.save(); rrect(ctx, 600, 520, 340, 340, 14); ctx.clip()
    ctx.new_path(); ctx.arc(820, 620, 60, 0, 2 * math.pi); ctx.set_source_rgb(1, 0.97, 0.85); ctx.fill()
    ctx.new_path(); ctx.arc(845, 600, 52, 0, 2 * math.pi); ctx.set_source_rgb(*rgb("0d1030")); ctx.fill()
    for i, (sx, sy) in enumerate(((650, 580), (700, 760), (900, 800), (760, 650))):
        sparkle(ctx, sx, sy, 14 * (0.6 + 0.4 * math.sin(t * 3 + i)))
    ctx.restore()
    line(ctx, [(770, 520), (770, 860)], 8, rgb("4a3a6e")); line(ctx, [(600, 690), (940, 690)], 8, rgb("4a3a6e"))
    ctx.rectangle(-600, FLOOR, W + 1200, H); ctx.set_source_rgb(*rgb("2a2450")); ctx.fill()


def portal(ctx, x, y, r, t, a=1.0):
    if r <= 1 or a <= 0:
        return
    for k in range(7):
        rr = r * (1 - k / 7)
        ctx.new_path(); ctx.arc(x, y, rr, 0, 2 * math.pi)
        col = (0.55 + 0.3 * math.sin(k + t * 3), 0.35 + 0.2 * k / 7, 0.95)
        ctx.set_source_rgba(*col, a * (0.5 + 0.07 * k)); ctx.fill()
    for i in range(10):
        an = t * 4 + i * math.pi / 5
        rr = r * (0.3 + 0.6 * ((t * 0.8 + i / 10) % 1))
        sparkle(ctx, x + math.cos(an) * rr, y + math.sin(an) * rr, 18 * a, a)


def dream_sky(ctx, t, top=rgb("FF9AD5"), bot=rgb("FFD6A5")):
    g = cairo.LinearGradient(0, 0, 0, FLOOR)
    g.add_color_stop_rgb(0, *top); g.add_color_stop_rgb(1, *bot)
    ctx.rectangle(-600, -600, W + 1200, FLOOR + 600); ctx.set_source(g); ctx.fill()
    rnd = random.Random(4)
    for i in range(7):
        x = (rnd.uniform(-100, W + 100) + t * 30 * (1 + i % 3)) % (W + 400) - 200
        y = rnd.uniform(500, 1100)
        for dx, dy, r in ((-50, 0, 45), (0, -25, 60), (55, 0, 45)):
            ctx.new_path(); ctx.arc(x + dx, y + dy, r, 0, 2 * math.pi); ctx.set_source_rgba(1, 1, 1, 0.6); ctx.fill()


def cake_mountain(ctx, cx=540, base=FLOOR + 20, k=1.0):
    layers = [(900, 170, rgb("F7C59F")), (680, 160, rgb("FF8FB1")), (460, 150, rgb("F7C59F"))]
    y = base
    for w, h, col in layers:
        w *= k
        rrect(ctx, cx - w / 2, y - h, w, h, 30); fill_out(ctx, col, 9)
        ctx.new_path(); ctx.move_to(cx - w / 2, y - h + 20)
        n = 7
        for i in range(n + 1):
            xx = cx - w / 2 + i * w / n
            ctx.line_to(xx, y - h + 20 + (40 if i % 2 else 0))
        ctx.line_to(cx + w / 2, y - h); ctx.line_to(cx - w / 2, y - h); ctx.close_path()
        ctx.set_source_rgb(1, 0.98, 0.95); ctx.fill()
        y -= h
    for i, dx in enumerate((-120, 0, 120)):
        rrect(ctx, cx + dx - 14, y - 110, 28, 110, 8); fill_out(ctx, rgb("8ED1FC"), 6)
        ctx.new_path(); ctx.move_to(cx + dx, y - 160); ctx.curve_to(cx + dx + 22, y - 130, cx + dx + 12, y - 115, cx + dx, y - 112)
        ctx.curve_to(cx + dx - 12, y - 115, cx + dx - 22, y - 130, cx + dx, y - 160); ctx.set_source_rgb(*YEL); ctx.fill()
    return y   # top of cake


def cream_slope(ctx):
    ctx.new_path(); ctx.move_to(-600, 1000); ctx.curve_to(200, 1050, 500, 1450, W + 600, FLOOR + 60)
    ctx.line_to(W + 600, H); ctx.line_to(-600, H); ctx.close_path(); fill_out(ctx, rgb("FFF4EC"), 10)
    for i in range(8):
        x = -100 + i * 170
        ctx.new_path(); ctx.arc(x, slope_y(x) + 70, 18, 0, 2 * math.pi); ctx.set_source_rgb(*(RED if i % 2 else GREEN)); ctx.fill()


def slope_y(x):
    # approx bezier y for x along cream slope
    tt = clamp((x + 600) / (W + 1200))
    p0, p1, p2, p3 = 1000, 1050, 1450, FLOOR + 60
    return (1 - tt) ** 3 * p0 + 3 * (1 - tt) ** 2 * tt * p1 + 3 * (1 - tt) * tt ** 2 * p2 + tt ** 3 * p3


def space_bg(ctx, t, off=0.0):
    ctx.new_path(); ctx.rectangle(-600, -600, W + 1200, H + 1200); ctx.set_source_rgb(*rgb("0b0b2a")); ctx.fill()
    rnd = random.Random(11)
    for i in range(90):
        x = (rnd.uniform(-300, W + 300) - off * rnd.uniform(0.3, 1.2)) % (W + 600) - 300
        y = (rnd.uniform(-300, H + 300) + off * 0.6 * rnd.uniform(0.3, 1.2)) % (H + 600) - 300
        r = rnd.uniform(2, 6)
        ctx.new_path(); ctx.arc(x, y, r, 0, 2 * math.pi); ctx.set_source_rgba(1, 1, 0.9, 0.5 + 0.5 * math.sin(t * 3 + i)); ctx.fill()


def moon(ctx, x, y, r):
    ctx.new_path(); ctx.arc(x, y, r, 0, 2 * math.pi); fill_out(ctx, rgb("EDE7D9"), 10)
    for dx, dy, rr in ((-0.35, -0.2, 0.18), (0.3, 0.25, 0.22), (0.1, -0.45, 0.1), (-0.2, 0.45, 0.12)):
        ctx.new_path(); ctx.arc(x + dx * r, y + dy * r, rr * r, 0, 2 * math.pi); ctx.set_source_rgb(*rgb("CFC6B3")); ctx.fill()


def rocket(ctx, x, y, rot, t, s=1.0, rider=None):
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s)
    for i in range(3):
        fl = 120 + 40 * math.sin(t * 30 + i)
        ctx.new_path(); ctx.move_to(-40 + i * 40 - 25, 230); ctx.line_to(-40 + i * 40, 230 + fl); ctx.line_to(-40 + i * 40 + 25, 230)
        ctx.set_source_rgb(*(YEL if i == 1 else rgb("FF7A2F"))); ctx.fill()
    for sg in (-1, 1):
        ctx.new_path(); ctx.move_to(sg * 90, 100); ctx.line_to(sg * 170, 250); ctx.line_to(sg * 90, 220); ctx.close_path()
        fill_out(ctx, RED, 8)
    ctx.new_path(); ctx.move_to(0, -300); ctx.curve_to(120, -180, 110, 120, 95, 240); ctx.line_to(-95, 240)
    ctx.curve_to(-110, 120, -120, -180, 0, -300); ctx.close_path(); fill_out(ctx, WHITE, 9)
    ctx.new_path(); ctx.arc(0, -60, 62, 0, 2 * math.pi); fill_out(ctx, rgb("9fd3ff"), 9)
    ctx.restore()


def snow(ctx, t, a=1.0, n=50):
    rnd = random.Random(8)
    for i in range(n):
        x = (rnd.uniform(0, W) + math.sin(t * 1.5 + i) * 40) % W
        y = (rnd.uniform(0, H) + t * rnd.uniform(80, 200)) % H
        r = rnd.uniform(4, 10)
        ctx.new_path(); ctx.arc(x, y, r, 0, 2 * math.pi); ctx.set_source_rgba(1, 1, 1, 0.8 * a); ctx.fill()


def frost(ctx, k):
    if k <= 0:
        return
    g = cairo.RadialGradient(540, 960, 450, 540, 960, 1150)
    g.add_color_stop_rgba(0, 0.7, 0.9, 1, 0); g.add_color_stop_rgba(1, 0.8, 0.95, 1, 0.55 * k)
    ctx.set_source(g); ctx.paint()


def desat(ctx, k):
    if k <= 0:
        return
    ctx.save(); ctx.identity_matrix()
    ctx.set_operator(cairo.OPERATOR_HSL_SATURATION)
    ctx.set_source_rgba(0.5, 0.5, 0.5, 0.95 * k); ctx.paint()
    ctx.set_operator(cairo.OPERATOR_OVER)
    ctx.set_source_rgba(0.3, 0.3, 0.35, 0.25 * k); ctx.paint()
    ctx.restore()


def classroom_bg(ctx):
    ctx.new_path(); ctx.rectangle(-600, -600, W + 1200, FLOOR + 600); ctx.set_source_rgb(*rgb("5a8a7a")); ctx.fill()
    rrect(ctx, 140, 560, 800, 330, 10); fill_out(ctx, rgb("1f3b33"), 12, rgb("8B5A3C"))
    ctx.rectangle(-600, FLOOR, W + 1200, H); ctx.set_source_rgb(*rgb("8a6a50")); ctx.fill()


def flowers_grow(ctx, k, t):
    rnd = random.Random(2)
    for i in range(9):
        x = 60 + i * 120 + rnd.uniform(-20, 20)
        kk = eback(clamp(k * 1.6 - i * 0.07))
        if kk <= 0:
            continue
        h = 160 * kk
        line(ctx, [(x, FLOOR), (x + 8 * math.sin(t * 2 + i), FLOOR - h)], 9, GREEN)
        col = [PINK, YEL, RED, rgb("8ED1FC"), rgb("C792EA")][i % 5]
        for a in range(5):
            an = a * 2 * math.pi / 5 + t
            ctx.new_path(); ctx.arc(x + math.cos(an) * 26 * kk, FLOOR - h + math.sin(an) * 26 * kk, 20 * kk, 0, 2 * math.pi)
            ctx.set_source_rgb(*col); ctx.fill()
        ctx.new_path(); ctx.arc(x, FLOOR - h, 16 * kk, 0, 2 * math.pi); ctx.set_source_rgb(*YEL); ctx.fill()


def rainbow(ctx, k):
    if k <= 0:
        return
    cols = [RED, rgb("FF9F1C"), YEL, GREEN, BLUE, rgb("9B6DDB")]
    for i, c in enumerate(cols):
        ctx.new_path(); ctx.arc(540, FLOOR - 200, 640 - i * 40, math.pi, math.pi + math.pi * eo(k))
        ctx.set_source_rgba(*c, 0.85); ctx.set_line_width(40); ctx.stroke()


def dark_bg(ctx, t=0):
    g = cairo.LinearGradient(0, 0, 0, FLOOR)
    g.add_color_stop_rgb(0, 0.02, 0.02, 0.06); g.add_color_stop_rgb(1, 0.1, 0.08, 0.18)
    ctx.rectangle(-600, -600, W + 1200, FLOOR + 600); ctx.set_source(g); ctx.fill()
    ctx.rectangle(-600, FLOOR, W + 1200, H); ctx.set_source_rgb(*rgb("0c0a16")); ctx.fill()
    line(ctx, [(-600, FLOOR), (W + 600, FLOOR)], 6, rgb("2a2244"))


def shadow_monster(ctx, x, s, t, laugh=1.0, a=1.0, seed=0):
    p = bob(x=x, s=s, mouth="grin", ma=0.9 + 0.3 * laugh * abs(math.sin(t * 9 + seed)),
            arm_l=-0.6 - 0.5 * math.sin(t * 5 + seed), arm_r=0.6 + 0.5 * math.sin(t * 5 + seed + 1),
            head_rot=0.12 * math.sin(t * 6 + seed), sy=1 + 0.03 * math.sin(t * 9 + seed))
    hx0, hy0 = head_pos(p)
    g = cairo.RadialGradient(x, hy0 + 200 * s, 50, x, hy0 + 200 * s, 520 * s)
    g.add_color_stop_rgba(0, 0.75, 0.2, 0.9, 0.55 * a); g.add_color_stop_rgba(1, 0.75, 0.2, 0.9, 0)
    ctx.new_path(); ctx.arc(x, hy0 + 200 * s, 520 * s, 0, 2 * math.pi); ctx.set_source(g); ctx.fill()
    silhouette(ctx, p, 0.97 * a)
    # glowing red eyes
    hx, hy = head_pos(p)
    for ex in (-55, 55):
        ctx.new_path(); ctx.arc(hx + ex * s, hy - 15 * s, 20 * s, 0, 2 * math.pi); ctx.set_source_rgba(1, 0.15, 0.2, a); ctx.fill()


def bubble_pop(ctx, t, t0, x, y, r=200):
    d = t - t0
    if 0 <= d < 0.5:
        q = d / 0.5
        for i in range(12):
            an = i * math.pi / 6
            rr = r * (0.8 + 0.8 * q)
            line(ctx, [(x + math.cos(an) * rr, y + math.sin(an) * rr), (x + math.cos(an) * (rr + 50), y + math.sin(an) * (rr + 50))],
                 10, (0.8, 0.9, 1.0), 1 - q)


def school_front(ctx):
    sunny_bg(ctx)
    rrect(ctx, 100, FLOOR - 820, 880, 820, 10); fill_out(ctx, rgb("E8B07A"), 10)
    ctx.new_path(); ctx.move_to(60, FLOOR - 820); ctx.line_to(540, FLOOR - 1060); ctx.line_to(1020, FLOOR - 820); ctx.close_path()
    fill_out(ctx, rgb("B84A4A"), 10)
    text_out(ctx, "SCHULE", 540, FLOOR - 880, 70, WHITE)
    for wx in (180, 400, 680, 860):
        rrect(ctx, wx - 60, FLOOR - 760, 120, 140, 8); fill_out(ctx, rgb("9fd3ff"), 7)
    rrect(ctx, 460, FLOOR - 300, 160, 300, 10); fill_out(ctx, rgb("8B5A3C"), 8)
    ctx.rectangle(-600, FLOOR, W + 1200, H); ctx.set_source_rgb(*rgb("C9C3B6")); ctx.fill()


def tom(**kw):
    d = dict(body=TOM); d.update(kw); return bob(**d)


def ali(**kw):
    d = dict(body=ALI); d.update(kw); return bob(**d)


def mia(**kw):
    d = dict(body=MIA, bow=True); d.update(kw); return bob(**d)


def flash(ctx, t, t0, dur=0.25, col=(1, 1, 1)):
    d = t - t0
    if 0 <= d < dur:
        ctx.set_source_rgba(*col, 0.9 * (1 - d / dur)); ctx.paint()


# ------------------------------------------------------------------ captions
CAPTIONS_RAW = [
    "Was wäre, wenn du jede Nacht im *Traum* eines *anderen* aufwachst?",
    "Bob schlief ein… und landete im Traum von *Tom* – auf einem *Kuchenberg!*",
    "Er rutschte die *Sahne* runter und wachte *lachend* auf.",
    "Nächste Nacht: *Alis* Traum – eine *Rakete* zum *Mond!*",
    "Bob war *begeistert.* Jede Nacht ein neues *Abenteuer!*",
    "Doch dann landete er im Traum von *Mia…* und alles war *grau.*",
    "Mia saß ganz *allein* in einem leeren Klassenzimmer und *weinte.*",
    "Bob setzte sich neben sie: *„Du* *bist* *nicht* *allein.“*",
    "Und plötzlich wurde der Traum wieder *bunt.*",
    "Aber in der nächsten Nacht wurde es *dunkel…* und *eiskalt.*",
    "Bob stand im Traum von *Kevin.* Und Kevin war *winzig* *klein.*",
    "Riesige *Schatten* lachten ihn aus. Kevin *zitterte.*",
    "Bob packte seine Hand: *„Lauf!* *Wir* *schaffen* *das!“*",
    "Sie rannten, bis die Schatten *platzten* wie *Seifenblasen.*",
    "Am Morgen in der Schule kam *Kevin* auf Bob zu…",
    "…und flüsterte: *„Danke* *für* *heute* *Nacht.“* Er *erinnerte* sich an *alles!*",
]
CAPTIONS = [(ST[i], ST[i + 1], txt) for i, txt in enumerate(CAPTIONS_RAW)]
IMPACTS = []


# ------------------------------------------------------------------ scenes
def S0(t, u, d):
    w, top, ui = [], [], []
    tp = U(0, 2.1)           # portal opens on "Traum"
    w.append(lambda c: bedroom_bg(c, t))
    w.append(lambda c: bed(c, 420))
    pk = eo(prog(u, tp, tp + 0.5))
    suck = ei(prog(u, tp + 0.9, d))
    sleeping = u < tp + 0.3
    p = bob(x=lerp(260, 540, suck), y=lerp(FLOOR - 230, 760, suck), rot=lerp(-1.5708, 0.0, eo(prog(u, tp + 0.3, tp + 0.9))) + 6 * suck,
            s=S * (1 - 0.7 * suck), mouth="smile" if sleeping else "o", ma=0.4 if sleeping else 1.2,
            blink=0.1 if sleeping else 1.0, es=1.0 if sleeping else 1.4, brow=None if sleeping else 0.7,
            arm_l=-0.2 if sleeping else -2.6, arm_r=0.2 if sleeping else 2.6, lift=False)
    if sleeping:
        p.update(rot=-1.5708, x=520, y=FLOOR - 250)
    w.append(lambda c: draw_bob(c, p))
    if sleeping:
        w.append(lambda c: blanket(c, 420))
        ui.append(lambda c: zzz(c, 360, 1020, t, 1.0, 1.2))
    w.append(lambda c: portal(c, 540, 760, 330 * pk + 15 * math.sin(t * 6) * pk, t, pk))
    if not sleeping:
        top.append(lambda c: draw_bob(c, p))
        ui.append(lambda c: speed_lines(c, p["x"], p["y"] - 100, 1, 0.7 * (1 - suck), 4, u))
    post = [lambda c: flash(c, t, ST[0] + tp, 0.2, DREAM)]
    z = 1.0 + 0.15 * eio(prog(u, tp, d))
    return dict(world=w, top=top, ui=ui, post=post, cam=dict(z=z, fx=540, fy=lerp(960, 820, prog(u, tp, d))))


def S1(t, u, d):
    w, top, ui = [], [], []
    land = U(1, 5.6)
    w.append(lambda c: dream_sky(c, t))
    ctop = [0]
    w.append(lambda c: ctop.__setitem__(0, cake_mountain(c)))
    cy = FLOOR + 20 - 480
    bt = u * 8
    T_ = tom(x=720, y=cy - abs(math.sin(bt)) * 60, s=0.62, mouth="grin", ma=0.9, happy=True, mirror=True,
             arm_l=-2.6 + 0.4 * math.sin(bt), arm_r=2.6 - 0.4 * math.sin(bt))
    w.append(lambda c: draw_bob(c, T_))
    if u < land:
        k = prog(u, 0, land)
        p = bob(x=380, y=lerp(-300, cy, ei(k)), s=0.62, mouth="o", ma=1.3, es=1.4, brow=0.7, arm_l=-2.7, arm_r=2.7,
                leg_l=0.4 * math.sin(u * 20), leg_r=-0.4 * math.sin(u * 20), rot=0.2 * math.sin(u * 4))
    else:
        k = prog(u, land, land + 0.3)
        sq = math.sin(k * math.pi) * 0.25
        p = bob(x=380, y=cy, s=0.62, sy=1 - sq, sx=1 + sq, mouth="grin", ma=0.9, es=1.25, look=(0.8, -0.2),
                arm_l=-0.8, arm_r=0.8 + 0.5 * math.sin(u * 6), happy=u > land + 1.0)
        ui.append(lambda c: dust(c, t, ST[1] + land, 380, cy))
        ui.append(lambda c: text_out(c, "PLATSCH!", 540, 1720, 90 * eback(prog(u, land, land + 0.2)), WHITE, 1 - prog(u, land + 1.0, land + 1.4)))
    w.append(lambda c: draw_bob(c, p))
    ui.append(lambda c: [star(c, 540 + math.cos(t * 1.4 + a) * 460, 900 + math.sin(t * 1.4 + a) * 280, 26, t + a, YEL) for a in (0, 2.1, 4.2)])
    z = 1.0 + 0.08 * u / d
    return dict(world=w, top=top, ui=ui, cam=dict(z=z, fx=540, fy=lerp(900, 1000, prog(u, 0, d))))


def S2(t, u, d):
    w, top, ui = [], [], []
    wake = U(2, 12.0)
    if u < wake:
        k = prog(u, 0, wake)
        w.append(lambda c: dream_sky(c, t))
        w.append(cream_slope)
        x = lerp(120, 1000, ei(k))
        y = slope_y(x) + 40
        ang = math.atan2(slope_y(x + 5) - slope_y(x - 5), 10)
        p = bob(x=x, y=y, s=0.9, sit=1.0, rot=ang * 0.6, mouth="grin", ma=1.0, happy=True, arm_l=-2.6, arm_r=2.6, lift=False,
                head_rot=0.15 * math.sin(u * 12), blush=0.6)
        w.append(lambda c: draw_bob(c, p))
        ui.append(lambda c: speed_lines(c, x - 120, y - 150, -1, 0.8, 5, u))
        ui.append(lambda c: text_out(c, "HAHAHA!", 540, 1650, 100 * (1 + 0.08 * math.sin(t * 18)), YEL))
        cam = dict(z=1.05, fx=lerp(450, 650, k), fy=lerp(1050, 1250, k))
    else:
        w.append(lambda c: bedroom_bg(c, t))
        w.append(lambda c: bed(c, 420))
        k = prog(u, wake, wake + 0.4)
        bt = (u - wake) * 9
        p = bob(x=300, y=FLOOR - 230, sit=1.0, mouth="grin", ma=1.0, happy=True, arm_l=-2.2 + 0.3 * math.sin(bt),
                arm_r=2.2 - 0.3 * math.sin(bt), head_rot=0.15 * math.sin(bt), blush=0.7, sy=1 + 0.04 * math.sin(bt))
        w.append(lambda c: draw_bob(c, p))
        w.append(lambda c: blanket(c, 420))
        ui.append(lambda c: text_out(c, "HAHA!", 640, 920, 90 * eback(k), YEL))
        cam = dict(z=1.05)
    post = [lambda c: flash(c, t, ST[2] + wake, 0.3)]
    return dict(world=w, top=top, ui=ui, post=post, cam=cam)


def S3(t, u, d):
    w, top, ui = [], [], []
    k = prog(u, 0, d)
    w.append(lambda c: space_bg(c, t, u * 300))
    mr = lerp(90, 260, eio(k))
    w.append(lambda c: moon(c, 820, lerp(560, 640, k), mr))
    rx = lerp(150, 620, eio(k)); ry = lerp(1700, 1000, eio(k))
    rot = 0.55 + 0.05 * math.sin(u * 8)
    w.append(lambda c: rocket(c, rx, ry, rot, t, 1.1))
    # Ali in the window, Bob riding on top
    A = ali(x=0, y=0, s=0.28, center=True, mouth="grin", ma=0.9, happy=True)
    def ali_win(c):
        c.save(); c.translate(rx, ry); c.rotate(rot); c.translate(0, -66 * 1.1)
        A["x"], A["y"] = 0, 0; draw_bob(c, A); c.restore()
    w.append(ali_win)
    P = bob(x=0, y=0, s=0.55, center=True, mouth="grin", ma=1.0, happy=True, arm_l=-2.7 + 0.3 * math.sin(u * 10), arm_r=2.7,
            sit=0.6, blush=0.5)
    def bob_ride(c):
        c.save(); c.translate(rx, ry); c.rotate(rot); c.translate(0, -330 * 1.1 - 40)
        draw_bob(c, P); c.restore()
    w.append(bob_ride)
    ui.append(lambda c: speed_lines(c, rx - 260, ry + 300, -1, 0.9, 7, u))
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.0 + 0.04 * math.sin(u * 5), fx=540, fy=lerp(1050, 950, k)))


def S4(t, u, d):
    w, top, ui = [], [], []
    w.append(lambda c: spot(c, 540, 1.0))
    bt = u * 9
    p = bob(x=540 + 120 * math.sin(u * 3), y=FLOOR - abs(math.sin(bt)) * 150, mouth="grin", ma=1.0, happy=True,
            arm_l=-2.7 + 0.4 * math.sin(bt), arm_r=2.7 - 0.4 * math.sin(bt), leg_l=0.4 * math.sin(bt), leg_r=-0.4 * math.sin(bt),
            head_rot=0.2 * math.sin(bt), blush=0.7)
    w.append(lambda c: draw_bob(c, p))
    w.append(lambda c: confetti(c, t, ST[4]))
    # orbiting little dream portals (cake, rocket ...)
    for i in range(4):
        an = i * math.pi / 2 + t * 1.3
        ui.append(lambda c, an=an, i=i: portal(c, 540 + math.cos(an) * 400, 1000 + math.sin(an) * 330, 70, t + i, 0.9))
    ui.append(lambda c: text_out(c, "JAAA!", 540, 1730, 140 * eback(prog(u, 0.4, 0.7)) * (1 + 0.06 * math.sin(t * 20)), YEL, sw=18))
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.0 + 0.04 * math.sin(u * 6)))


def S5(t, u, d):
    w, top, ui = [], [], []
    land, grey = U(5, 21.7), U(5, 24.4)
    w.append(lambda c: dream_sky(c, t, rgb("8ED1FC"), rgb("C7F9CC")))
    w.append(lambda c: flowers_grow(c, 1.0, t))
    if u < land:
        k = prog(u, 0, land)
        p = bob(x=540, y=lerp(-300, FLOOR, ei(k)), mouth="o", ma=1.2, es=1.3, arm_l=-2.6, arm_r=2.6, rot=0.3 * math.sin(u * 5))
    else:
        sq = math.sin(prog(u, land, land + 0.3) * math.pi) * 0.25
        p = bob(x=540, sy=1 - sq, sx=1 + sq, mouth="smile", ma=0.6, look=(0.9 * math.sin((u - land) * 2), -0.2))
        if u > grey:
            p.update(mouth="o", ma=0.9, es=1.35, brow=0.6, look=(0, 0), happy=False)
        ui.append(lambda c: dust(c, t, ST[5] + land, 540, FLOOR))
    w.append(lambda c: draw_bob(c, p))
    gk = eio(prog(u, grey - 0.6, grey + 0.4))
    post = [lambda c: desat(c, gk)]
    return dict(world=w, top=top, ui=ui, post=post, cam=dict(z=1.0 + 0.12 * gk, fx=540, fy=1000))


def S6(t, u, d):
    w, top, ui = [], [], []
    w.append(classroom_bg)
    for x in (230, 850):
        w.append(lambda c, x=x: desk(c, x))
    w.append(lambda c: desk(c, 540))
    sob = math.sin(u * 7)
    M = mia(x=540, y=FLOOR - 40, s=0.9, sit=1.0, mouth="cry", ma=0.8 + 0.2 * sob, tears=1.0, tt=u, blink=0.5,
            head_dy=20 + 8 * sob, look=(0, 0.6), brow=-0.6, sy=1 + 0.02 * sob)
    w.append(lambda c: draw_bob(c, M))
    p = bob(x=110, s=0.85, mouth="frown", ma=0.6, look=(0.9, 0.2), es=1.1, brow=-0.4)
    w.append(lambda c: draw_bob(c, p))
    post = [lambda c: desat(c, 1.0), lambda c: vignette(c, (0, 0, 0.05), 0.5)]
    z = 1.0 + 0.2 * eio(prog(u, 0, d))
    return dict(world=w, top=top, ui=ui, post=post, cam=dict(z=z, fx=540, fy=1150))


def S7(t, u, d):
    w, top, ui = [], [], []
    sitk, wh = U(7, 29.3), U(7, 30.9)
    w.append(classroom_bg)
    w.append(lambda c: desk(c, 640))
    sob = math.sin(u * 7) * (1 - prog(u, wh, wh + 0.8))
    M = mia(x=640, y=FLOOR - 40, s=0.9, sit=1.0, mouth="cry" if u < wh + 0.6 else "o", ma=0.8, tears=1.0 - prog(u, wh, wh + 1.0), tt=u,
            blink=0.5 if u < wh else 1.0, head_dy=20 + 8 * sob, look=(0, 0.6) if u < wh else (-0.8, 0), brow=-0.6, es=1.0 if u < wh else 1.2)
    w.append(lambda c: draw_bob(c, M))
    k = eio(prog(u, 0, sitk))
    p = bob(x=lerp(-100, 330, k), y=FLOOR - 40, s=0.9, sit=eo(prog(u, sitk - 0.2, sitk + 0.2)), mouth="smile", ma=0.4,
            look=(0.8, 0), arm_r=lerp(0.12, 1.3, eo(prog(u, wh, wh + 0.4))))
    if 0 < k < 1:
        walk(p, u, 12, 0.3)
    w.append(lambda c: draw_bob(c, p))
    if u > wh:
        ui.append(lambda c: bubble(c, 420, 880, "Du bist nicht allein.", eback(prog(u, wh, wh + 0.3))))
    post = [lambda c: desat(c, 1.0 - 0.15 * prog(u, wh, d))]
    return dict(world=w, top=top, ui=ui, post=post, cam=dict(z=1.12, fx=lerp(400, 500, k), fy=1100))


def S8(t, u, d):
    w, top, ui = [], [], []
    bunt = U(8, 33.92)
    ck = eio(prog(u, 0.2, bunt + 0.3))
    w.append(lambda c: dream_sky(c, t, rgb("8ED1FC"), rgb("FFD6A5")))
    w.append(lambda c: rainbow(c, ck))
    w.append(lambda c: flowers_grow(c, ck, t))
    bt = u * 8
    M = mia(x=650, y=FLOOR - abs(math.sin(bt)) * 60 * ck, s=0.95, mouth="grin", ma=0.9, happy=True, mirror=True,
            arm_l=-2.4, arm_r=2.4, blush=0.6)
    p = bob(x=400, s=0.95, mouth="smile", ma=0.8, happy=True, look=(0.8, -0.2), blush=0.5, arm_l=-0.4, arm_r=-2.2 * ck)
    w += [lambda c: draw_bob(c, p), lambda c: draw_bob(c, M)]
    ui.append(lambda c: hearts_burst(c, t, ST[8] + bunt, 540, 900, 10, 4, 420))
    ui.append(lambda c: [sparkle(c, 540 + math.cos(t * 2 + a) * 380, 900 + math.sin(t * 2 + a) * 300, 34 * ck) for a in (0, 1.6, 3.2, 4.8)])
    post = [lambda c: desat(c, 1.0 - ck)]
    return dict(world=w, top=top, ui=ui, post=post, cam=dict(z=1.0 + 0.05 * u / d))


def S9(t, u, d):
    w, top, ui = [], [], []
    dk, ice = U(9, 36.3), U(9, 37.3)
    lk = prog(u, 0, dk)
    w.append(lambda c: dream_sky(c, t, rgb("8ED1FC"), rgb("FFD6A5")))
    w.append(lambda c: overlay(c, (0.02, 0.02, 0.06), 0.92 * eio(lk)))
    shiver = 7 * math.sin(u * 55) * prog(u, ice, ice + 0.3)
    p = bob(x=540 + shiver, mouth="o" if u < ice else "wavy", ma=0.9, es=1.35, brow=0.5, look=(0.7 * math.sin(u * 2), -0.3),
            arm_l=0.9 if u > ice else -0.3, arm_r=-0.9 if u > ice else 0.3)
    w.append(lambda c: draw_bob(c, p))
    hx, hy = head_pos(p)
    if u > ice:
        ui.append(lambda c: snow(c, t, prog(u, ice, ice + 0.4)))
        ui.append(lambda c: puff(c, hx + 90, hy + 80, t, ST[9] + ice + 0.2, 0.7))
        ui.append(lambda c: puff(c, hx + 90, hy + 80, t, ST[9] + ice + 0.9, 0.7))
        ui.append(lambda c: text_out(c, "BRRR!", 780, 820, 90 * eback(prog(u, ice, ice + 0.2)), rgb("BDE6FF")))
    post = [lambda c: frost(c, prog(u, ice - 0.2, ice + 0.4))]
    return dict(world=w, top=top, ui=ui, post=post, cam=dict(z=1.0 + 0.15 * eio(prog(u, 0, d)), fx=540, fy=1000))


def S10(t, u, d):
    w, top, ui = [], [], []
    kv, tiny = U(10, 39.52), U(10, 41.0)
    w.append(dark_bg)
    w.append(lambda c: snow(c, t, 0.4, 25))
    p = bob(x=300, mouth="o", ma=0.8, es=1.3, brow=0.5, look=(0.9, 0.4), arm_l=-0.3, arm_r=0.3 + 0.2 * math.sin(u * 3))
    w.append(lambda c: draw_bob(c, p))
    sk = 0.42 + 0.3 * (1 - eo(prog(u, tiny - 0.3, tiny + 0.2))) * (1 if u > kv else 0)
    if u < kv:
        sk = 0.72
    shake = 4 * math.sin(u * 45)
    K = kev(x=740 + shake, s=sk, mouth="frown", ma=0.7, es=1.3, brow=-0.6, mirror=True, look=(-0.6, -0.5), arm_l=0.9, arm_r=-0.9,
            tears=0.6, tt=u)
    w.append(lambda c: draw_bob(c, K))
    if u > tiny:
        ui.append(lambda c: text_out(c, "winzig!", 760, FLOOR - 560, 70 * eback(prog(u, tiny, tiny + 0.2)), YEL))
        ui.append(lambda c: line(c, [(820, FLOOR - 400), (790, FLOOR - 330)], 8, YEL))
    z = 1.0 + 0.12 * eio(prog(u, tiny - 0.4, d))
    return dict(world=w, top=top, ui=ui, post=[lambda c: vignette(c, (0, 0, 0.05), 0.6)],
                cam=dict(z=z, fx=lerp(540, 700, prog(z, 1, 1.2)), fy=lerp(960, 1250, prog(z, 1, 1.2))))


def S11(t, u, d):
    w, top, ui = [], [], []
    rise = eo(prog(u, 0, 1.0))
    w.append(dark_bg)
    for x, s, sd in ((170, 1.3, 0), (910, 1.35, 2), (540, 1.5, 4)):
        w.append(lambda c, x=x, s=s, sd=sd: shadow_monster(c, x, s * (0.6 + 0.4 * rise), t, 1.0, rise, sd))
    shake = 7 * math.sin(u * 60)
    K = kev(x=540 + shake, s=0.42, mouth="wavy", ma=0.8, es=1.4, brow=-0.7, look=(0, -0.8), arm_l=1.0, arm_r=-1.0, tears=1.0, tt=u)
    top.append(lambda c: draw_bob(c, K))
    hx, hy = head_pos(K)
    top.append(lambda c: sweat(c, hx, hy, u, 0.5))
    for i, (x, y) in enumerate(((200, 700), (850, 760), (540, 1700))):
        ui.append(lambda c, x=x, y=y, i=i: text_out(c, "HAHA!", x + 10 * math.sin(t * 9 + i), y, 80 * eback(prog(u, 0.4 + i * 0.4, 0.6 + i * 0.4)), rgb("FF4D5E")))
    return dict(world=w, top=top, ui=ui, post=[lambda c: vignette(c, (0.3, 0, 0.05), 0.5 + 0.2 * math.sin(u * 6))],
                cam=dict(z=1.0 + 0.04 * math.sin(u * 3), fx=540, fy=1000))


def S12(t, u, d):
    w, top, ui = [], [], []
    grab, lauf = U(12, 46.3), U(12, 47.04)
    w.append(dark_bg)
    w.append(lambda c: shadow_monster(c, 880, 1.4, t, 1.0, 1.0, 2))
    k = eio(prog(u, 0, grab))
    p = bob(x=lerp(150, 420, k), mouth="line", ma=0.5, es=1.3, brow=0.9, look=(0.9, 0.4), arm_r=lerp(0.12, 1.2, k))
    if 0 < k < 1:
        walk(p, u, 14, 0.4)
    K = kev(x=560, s=0.42, mouth="wavy", ma=0.8, es=1.4, brow=-0.7, look=(-0.8, -0.6), arm_l=1.0, arm_r=-1.0, mirror=True, tears=0.6, tt=u)
    if u > lauf:
        rk = prog(u, lauf, d)
        p.update(x=lerp(420, 250, eo(rk)), mouth="o", ma=1.4, es=1.4, brow=0.9, mirror=True, look=(0.9, 0), rot=0.12, arm_r=1.4)
        walk(p, u, 20, 0.6)
        K.update(x=lerp(560, 430, eo(rk)), mirror=False)
        walk(K, u, 24, 0.6)
        ui.append(lambda c: text_out(c, "LAUF!", 540, 1720, 150 * eback(prog(u, lauf, lauf + 0.2)) * (1 + 0.05 * math.sin(t * 25)), RED, sw=18))
    w += [lambda c: draw_bob(c, p), lambda c: draw_bob(c, K)]
    hx, hy = head_pos(p)
    return dict(world=w, top=top, ui=ui, post=[lambda c: vignette(c, (0.8, 0, 0.05), 0.35 + 0.25 * prog(u, lauf, d))],
                cam=dict(z=1.0, fx=540, fy=1000))


def S13(t, u, d):
    w, top, ui = [], [], []
    pop1, pop2, pop3 = U(13, 50.3), U(13, 50.6), U(13, 50.9)
    w.append(dark_bg)
    off = u * 900
    for i in range(-1, 6):
        xx = (i * 300 + off) % 1800 - 300
        w.append(lambda c, xx=xx: line(c, [(xx, FLOOR + 80), (xx + 120, FLOOR + 80)], 10, rgb("2a2244")))
    pops = (pop1, pop2, pop3)
    for (x, s, sd), tp in zip(((900, 1.3, 0), (1080, 1.4, 2), (720, 1.2, 4)), pops):
        if u < tp:
            w.append(lambda c, x=x, s=s, sd=sd: shadow_monster(c, x - 120 * prog(u, 0, tp) + 30 * math.sin(u * 3 + sd), s, t, 1.0, 1.0, sd))
        else:
            ui.append(lambda c, x=x, tp=tp: bubble_pop(c, t, ST[13] + tp, x - 120, 1000, 260))
            ui.append(lambda c, x=x, tp=tp: text_out(c, "PLOPP!", x - 200, 900, 90 * eback(prog(u, tp, tp + 0.15)), rgb("BDE6FF"), 1 - prog(u, tp + 0.5, tp + 0.8)))
    free = prog(u, pop3, pop3 + 0.5)
    p = bob(x=260, mouth="o" if free < 1 else "grin", ma=1.2, es=1.35, brow=0.8, mirror=True, look=(-0.9, 0), rot=0.14 * (1 - free), arm_r=1.4)
    walk(p, u, 22, 0.6 * (1 - free))
    K = kev(x=460, s=0.42 + 0.5 * eback(free), mouth="o" if free < 1 else "grin", ma=1.1, es=1.4, mirror=True, look=(-0.9, 0), rot=0.14 * (1 - free))
    walk(K, u, 26, 0.6 * (1 - free))
    if free > 0:
        p.update(mirror=False, look=(0.9, -0.2), happy=free >= 1, arm_l=-2.5 * free, arm_r=2.5 * free)
        K.update(mirror=True, look=(-0.9, -0.2), happy=free >= 1, euro=False, arm_l=-2.5 * free, arm_r=2.5 * free)
    w += [lambda c: draw_bob(c, p), lambda c: draw_bob(c, K)]
    if free < 1:
        ui.append(lambda c: speed_lines(c, 150, FLOOR - 200, -1, 1, 6, u))
    post = [lambda c: overlay(c, (1, 0.9, 0.7), 0.25 * free)]
    return dict(world=w, top=top, ui=ui, post=post, cam=dict(z=1.0 + 0.03 * math.sin(u * 10), fx=540, fy=1000))


def S14(t, u, d):
    w, top, ui = [], [], []
    kam = U(14, 53.04)
    w.append(school_front)
    p = bob(x=330, mouth="smile", ma=0.5, look=(0.7 * math.sin(u * 2), 0))
    w.append(lambda c: draw_bob(c, p))
    k = eio(prog(u, kam - 0.3, d))
    K = kev(x=lerp(1250, 720, k), mirror=True, mouth="line", ma=0.4, look=(-0.9, 0.2), brow=-0.3, head_dy=10)
    if 0 < k < 1:
        walk(K, u, 11, 0.3)
    w.append(lambda c: draw_bob(c, K))
    if u > kam + 0.4:
        p.update(mouth="line", es=1.2, look=(0.9, 0), brow=0.4)
        ui.append(lambda c: text_out(c, "?", 150, 900, 120 * eback(prog(u, kam + 0.4, kam + 0.6)), YEL))
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.0 + 0.1 * eio(prog(u, 0, d)), fx=540, fy=1100))


def S15(t, u, d):
    w, top, ui = [], [], []
    wh, sh = U(15, 55.5), U(15, 57.05)
    w.append(school_front)
    lean = eo(prog(u, 0.1, 0.5))
    K = kev(x=lerp(720, 640, lean), mirror=True, mouth="smile", ma=0.4, look=(-0.9, 0.2), head_rot=-0.18 * lean, blush=0.5 * lean,
            euro=False, head_dy=10)
    p = bob(x=390, mouth="line", ma=0.4, look=(0.9, 0), es=1.1)
    if u > sh:
        k = eback(prog(u, sh, sh + 0.25))
        p.update(mouth="o", ma=1.5, es=1.55, brow=0.9, arm_l=-2.4 * k, arm_r=2.4 * k, look=(0.9, -0.2),
                 sy=1 + 0.08 * math.sin(prog(u, sh, sh + 0.4) * math.pi))
        K.update(mouth="smile", ma=0.8, head_rot=0, look=(-0.9, 0))
    w += [lambda c: draw_bob(c, p), lambda c: draw_bob(c, K)]
    post = [lambda c: flash(c, t, ST[15] + sh, 0.25, DREAM)]
    if wh < u < sh + 0.6:
        post.append(lambda c: bubble(c, 540, 1690, "Danke für heute Nacht.", eback(prog(u, wh, wh + 0.3)) * (1 - prog(u, sh + 0.3, sh + 0.6))))
    if u > sh:
        hx, hy = head_pos(p)
        post.append(lambda c: text_out(c, "!?", 230, 1700, 170 * eback(prog(u, sh, sh + 0.2)), YEL, sw=18))
        ui.append(lambda c: [portal(c, 540 + math.cos(t * 2 + a) * 420, 1000 + math.sin(t * 2 + a) * 300, 55, t + a, prog(u, sh, sh + 0.4)) for a in (0, 2.1, 4.2)])
    z = 1.0 + 0.2 * eio(prog(u, 0, wh)) + (0.15 * eo(prog(u, sh, sh + 0.3)) if u > sh else 0)
    fx = lerp(540, 520, prog(u, 0, wh)) if u < sh else lerp(520, 390, eo(prog(u, sh, sh + 0.3)))
    return dict(world=w, top=top, ui=ui, post=post, cam=dict(z=z, fx=fx, fy=lerp(1000, 900, prog(u, 0, wh))))


SCHREIB = V(16, 60.52)
FOLGE = V(16, 61.92)


def S16(t, u, d):
    w, top, ui = [], [], []
    w.append(lambda c: dream_sky(c, t))
    bt = u * 7
    for x, f in ((380, bob), (720, kev)):
        fg = f(x=x, s=1.1 if f is bob else 1.0, y=FLOOR - abs(math.sin(bt + x)) * 50, mouth="grin", ma=0.9, happy=True,
               arm_l=-2.5 + 0.4 * math.sin(bt), arm_r=2.5 - 0.4 * math.sin(bt + 1), mirror=f is kev)
        w.append(lambda c, fg=fg: draw_bob(c, fg))
    kq = prog(u, 0, 0.3)

    def endcard(c):
        c.set_source_rgba(0.04, 0.04, 0.12, 0.72 * kq); c.paint()
        s1 = max(0.001, eback(prog(u, 0.05, 0.35)))
        text_out(c, "Wessen Traum", 540, 560, 100 * s1, YEL, sw=22)
        text_out(c, "würdest DU", 540, 690, 92 * s1, WHITE)
        text_out(c, "besuchen?", 540, 810, 92 * s1, WHITE)
        s2 = max(0.001, eback(prog(u, 0.4, 0.7)))
        portal(c, 540, 1020, 110 * s2, t, s2)
        s3 = max(0.001, eback(prog(t, SCHREIB, SCHREIB + 0.3)))
        text_out(c, "Schreib's in die Kommentare!", 540, 1230, 56 * s3, YEL)
        s4 = max(0.001, eback(prog(t, FOLGE, FOLGE + 0.3)))
        pul = 1 + 0.06 * math.sin(max(0, t - FOLGE - 0.3) * 8)
        c.save(); c.translate(540, 1400); c.scale(s4 * pul, s4 * pul)
        rrect(c, -330, -75, 660, 150, 75); fill_out(c, RED, 8)
        c.restore()
        text_out(c, "+ Folge Bob", 540, 1425, 72 * s4 * pul, WHITE, sw=10)
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.0), post=[endcard])


FNS = [S0, S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16]
IMPACTS += [(V(0, 2.1), 0.4), (V(1, 5.6), 0.5), (V(5, 21.7), 0.4), (V(9, 37.3), 0.4), (V(12, 47.04), 0.7),
            (V(13, 50.3), 0.4), (V(13, 50.6), 0.4), (V(13, 50.9), 0.5), (V(15, 57.05), 0.8)]


def frame(ctx, t):
    B.CAPTIONS = CAPTIONS; B.IMPACTS[:] = IMPACTS
    i = max(k for k in range(len(FNS)) if ST[k] <= t)
    i = min(i, len(FNS) - 1)
    r = FNS[i](t, t - ST[i], ST[i + 1] - ST[i])
    cam = r.get("cam", {})
    sx, sy, zp = B.shake_offset(t)
    z = cam.get("z", 1.0) + zp
    fx, fy = cam.get("fx", 540), cam.get("fy", 960)
    ctx.save()
    ctx.translate(540 + sx, 960 + sy); ctx.scale(z, z); ctx.translate(-fx, -fy)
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
        os.makedirs("stills13", exist_ok=True)
        for ts in sys.argv[2:]:
            render_png(float(ts), f"stills13/f_{float(ts):05.2f}.png")
    elif sys.argv[1] == "st":
        print(ST, DUR)
    else:
        render_range(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
