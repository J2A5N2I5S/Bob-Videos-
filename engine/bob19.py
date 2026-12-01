#!/usr/bin/env python3
"""Was wäre, wenn jeder Mensch nur noch 100 Wörter am Tag sprechen dürfte? (>60 s)"""
import sys, os, math, random, subprocess
import cairo
import bob as B
from bob import (W, H, FPS, FLOOR, S, rgb, clamp, lerp, prog, eo, ei, eio, eback, bob, walk, draw_bob,
                 dust, hearts_burst, sparkle, heart, text_out, rrect, fill_out, line, background, head_pos,
                 star, OUT, WHITE, YEL, GOLD, GREEN, GREY, RED, BLUE, PINK, SKIN, TEAR, FONT)
from bob3 import sweat, speed_lines, night_sky
from bob4 import skyline, tree, park_ground
from bob5 import bed, blanket, truck
from bob7 import bread
from bob9 import confetti
from bob10 import badge, bench
from bob11 import sunny_bg, crowd_heads
from bob12 import lena, kev, vignette, street_bg
from bob13 import desat, flash, tom, ali, mia, bedroom_bg, dark_bg
from bob14 import say, pop_in, wobble_text, talk, dog

try:
    from vo19_segments import SEGS
except Exception:
    SEGS = [(i * 4.2, i * 4.2 + 4.0) for i in range(18)]

PADS = [0.45] * 17 + [1.6]
PADS[0] = 0.3; PADS[8] = 0.3; PADS[9] = 0.6; PADS[10] = 0.8; PADS[12] = 0.7; PADS[16] = 0.8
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


CREAM = rgb("F6E7C8"); WOOD = rgb("A86B3C"); WOOD2 = rgb("7A4A28"); ROLL = rgb("E3A857"); NAVY = rgb("1b1b24")
LENA_C = rgb("F5C542"); KEV_C = rgb("5DBB63"); ORANGE = rgb("F28C38")
BULBS = [rgb("FFD84D"), rgb("FF7AA8"), rgb("6EC6FF"), rgb("7BE38F"), rgb("FFA24D")]


# ------------------------------------------------------------------ helpers
def counter(ctx, p, val, sc=1.0, kind="normal", glow=0.0, dy=0, shake=0.0, t=0.0):
    """word counter above a figure's head"""
    if sc <= 0.01:
        return
    hx, hy = head_pos(p)
    sx = shake * 12 * math.sin(t * 60)
    badge(ctx, hx + sx, hy - 260 * p["s"] / S * 1.0 - 40 + dy, val, sc * (p["s"] / 1.0) ** 0.5, kind, glow)


def countdown(u, a, b, v0, v1):
    return int(round(lerp(v0, v1, clamp((u - a) / max(1e-3, b - a)))))


def word_fly(ctx, t, t0, x, y, words, dirx=1, seed=1, dur=1.1, size=50, col=WHITE):
    """little words shooting out of a mouth"""
    r = random.Random(seed)
    for k, wd in enumerate(words):
        d = t - t0 - k * 0.12
        if d < 0 or d > dur:
            continue
        an = r.uniform(-0.9, 0.3)
        sp = r.uniform(500, 800)
        px = x + dirx * math.cos(an) * sp * d; py = y + math.sin(an) * sp * d
        text_out(ctx, wd, px, py, size * (0.6 + 0.4 * eback(min(1, d * 4))), col, 1 - prog(d, dur * 0.6, dur), sw=8)


def chef_hat(ctx, p):
    hx, hy = head_pos(p); s = p["s"]
    ctx.save(); ctx.translate(hx, hy - 150 * s * 1.25); ctx.scale(s, s)
    rrect(ctx, -110, -20, 220, 70, 16); fill_out(ctx, WHITE, 7)
    for dx, dy, r in ((-75, -60, 62), (0, -95, 75), (75, -60, 62)):
        ctx.new_path(); ctx.arc(dx, dy, r, 0, 2 * math.pi); fill_out(ctx, WHITE, 7)
    rrect(ctx, -104, -14, 208, 60, 14); ctx.set_source_rgb(*WHITE); ctx.fill()
    ctx.restore()


def tape_mouth(ctx, p, k=1.0):
    if k <= 0:
        return
    hx, hy = head_pos(p); s = p["s"] * 1.25
    ctx.save(); ctx.translate(hx, hy + 75 * s); ctx.scale(s * k, s * k)
    for rot in (0.35, -0.35):
        ctx.save(); ctx.rotate(rot); rrect(ctx, -70, -16, 140, 32, 6); fill_out(ctx, rgb("D9CBB0"), 5); ctx.restore()
    ctx.restore()


def zipper(ctx, p, k=1.0):
    if k <= 0:
        return
    hx, hy = head_pos(p); s = p["s"] * 1.25
    ctx.save(); ctx.translate(hx, hy + 75 * s); ctx.scale(s, s)
    w = 120 * k
    line(ctx, [(-60, 0), (-60 + w, 0)], 12, rgb("707080"))
    for i in range(int(w / 16)):
        line(ctx, [(-56 + i * 16, -10), (-56 + i * 16, 10)], 5, rgb("C8C8D8"))
    rrect(ctx, -60 + w - 6, -12, 26, 40, 6); fill_out(ctx, GOLD, 4)
    ctx.restore()


def bouquet(ctx, x, y, s=1.0, rot=0.0):
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s)
    for dx in (-20, 0, 20):
        line(ctx, [(0, 80), (dx * 2, -40)], 8, rgb("3FA35A"))
    cols = (PINK, RED, YEL, rgb("B388FF"), PINK)
    for i, (dx, dy) in enumerate(((-50, -60), (0, -90), (50, -60), (-25, -20), (25, -20))):
        for k in range(5):
            an = k * 2 * math.pi / 5
            ctx.new_path(); ctx.arc(dx + math.cos(an) * 16, dy + math.sin(an) * 16, 14, 0, 2 * math.pi); fill_out(ctx, cols[i], 3)
        ctx.new_path(); ctx.arc(dx, dy, 9, 0, 2 * math.pi); ctx.set_source_rgb(*YEL); ctx.fill()
    ctx.new_path(); ctx.move_to(-45, 20); ctx.line_to(45, 20); ctx.line_to(14, 100); ctx.line_to(-14, 100); ctx.close_path()
    fill_out(ctx, rgb("FFF1D6"), 5)
    ctx.restore()


def string_lights(ctx, t, pts, sag=80, n=10, a=1.0, seed=0):
    """garland between consecutive points"""
    for (x0, y0), (x1, y1) in zip(pts[:-1], pts[1:]):
        path = []
        for k in range(21):
            f = k / 20
            path.append((lerp(x0, x1, f), lerp(y0, y1, f) + sag * 4 * f * (1 - f)))
        line(ctx, path, 5, OUT, a)
        for k in range(1, n):
            f = k / n
            bx, by = lerp(x0, x1, f), lerp(y0, y1, f) + sag * 4 * f * (1 - f) + 16
            col = BULBS[(k + seed) % len(BULBS)]
            tw = 0.7 + 0.3 * math.sin(t * 4 + k * 1.7 + seed)
            g = cairo.RadialGradient(bx, by, 2, bx, by, 60)
            g.add_color_stop_rgba(0, *col, 0.55 * tw * a); g.add_color_stop_rgba(1, *col, 0)
            ctx.new_path(); ctx.arc(bx, by, 60, 0, 2 * math.pi); ctx.set_source(g); ctx.fill()
            ctx.new_path(); ctx.save(); ctx.translate(bx, by); ctx.scale(0.8, 1.1); ctx.arc(0, 0, 13, 0, 2 * math.pi); ctx.restore()
            fill_out(ctx, tuple(min(1, c * (0.75 + 0.35 * tw)) for c in col), 4)


def lamp_head(ctx, x, a=1.0):
    line(ctx, [(x, FLOOR), (x, FLOOR - 900)], 20, rgb("3a3a5a"))
    g = cairo.RadialGradient(x, FLOOR - 900, 10, x, FLOOR - 900, 420)
    g.add_color_stop_rgba(0, 1, 0.9, 0.6, 0.35 * a); g.add_color_stop_rgba(1, 1, 0.9, 0.6, 0)
    ctx.new_path(); ctx.arc(x, FLOOR - 900, 420, 0, 2 * math.pi); ctx.set_source(g); ctx.fill()
    ctx.new_path(); ctx.arc(x, FLOOR - 910, 36, 0, 2 * math.pi); fill_out(ctx, rgb("FFE9A0"), 6)


def heart_beat(t):
    ph = (t * 1.6) % 1
    return 1 + 0.25 * math.exp(-ph * 12) + 0.15 * math.exp(-max(0, ph - 0.22) * 12) * (ph > 0.22)


def tower_clock(ctx, x, y, r, hh, mm, glow=0.0):
    rrect(ctx, x - r - 40, y - r - 60, 2 * r + 80, 2 * r + 2000, 10); fill_out(ctx, rgb("4a3f66"), 9)
    ctx.new_path(); ctx.move_to(x - r - 70, y - r - 60); ctx.line_to(x, y - r - 260); ctx.line_to(x + r + 70, y - r - 60); ctx.close_path()
    fill_out(ctx, rgb("6b3f4a"), 9)
    if glow > 0:
        g = cairo.RadialGradient(x, y, r * 0.5, x, y, r * 2.2)
        g.add_color_stop_rgba(0, 1, 0.95, 0.6, 0.6 * glow); g.add_color_stop_rgba(1, 1, 0.95, 0.6, 0)
        ctx.new_path(); ctx.arc(x, y, r * 2.2, 0, 2 * math.pi); ctx.set_source(g); ctx.fill()
    ctx.new_path(); ctx.arc(x, y, r, 0, 2 * math.pi); fill_out(ctx, rgb("FFF6DA"), 10)
    for k in range(12):
        an = k * math.pi / 6
        line(ctx, [(x + math.cos(an) * r * 0.78, y + math.sin(an) * r * 0.78), (x + math.cos(an) * r * 0.9, y + math.sin(an) * r * 0.9)], 8)
    ma = mm / 60 * 2 * math.pi; ha = (hh % 12 + mm / 60) / 12 * 2 * math.pi
    line(ctx, [(x, y), (x + math.sin(ha) * r * 0.5, y - math.cos(ha) * r * 0.5)], 16)
    line(ctx, [(x, y), (x + math.sin(ma) * r * 0.78, y - math.cos(ma) * r * 0.78)], 10, RED)
    ctx.new_path(); ctx.arc(x, y, 12, 0, 2 * math.pi); ctx.set_source_rgb(*OUT); ctx.fill()


# ------------------------------------------------------------------ backgrounds
def bakery_bg(ctx, t):
    ctx.new_path(); ctx.rectangle(-600, -600, W + 1200, FLOOR + 600); ctx.set_source_rgb(*rgb("F2D6A2")); ctx.fill()
    for i in range(-6, 14):
        ctx.rectangle(i * 110, -600, 55, FLOOR + 600); ctx.set_source_rgba(1, 1, 1, 0.12); ctx.fill()
    # shelves with bread on the wall
    for sy in (640, 860):
        rrect(ctx, 60, sy, 960, 26, 8); fill_out(ctx, WOOD2, 7)
        for k in range(5):
            bread(ctx, 160 + k * 190, sy - 38, 0.55, 0.05 * (k - 2), 0.0)
    # sign
    rrect(ctx, 290, 460, 500, 110, 30); fill_out(ctx, rgb("B5562E"), 8)
    text_out(ctx, "BÄCKEREI", 540, 538, 70, CREAM, sw=8)
    ctx.rectangle(-600, FLOOR, W + 1200, H); ctx.set_source_rgb(*rgb("C79B6B")); ctx.fill()
    for i in range(-6, 16):
        line(ctx, [(i * 120, FLOOR), (i * 120 - 120, H)], 4, rgb("A97F55"))
    line(ctx, [(-600, FLOOR), (W + 600, FLOOR)], 6, OUT)


def bakery_counter(ctx, t, rolls=6, take=0.0):
    # glass display counter in the foreground
    rrect(ctx, -100, FLOOR - 330, 1280, 340, 16); fill_out(ctx, WOOD, 9)
    rrect(ctx, -60, FLOOR - 520, 1200, 200, 12)
    ctx.set_source_rgba(0.8, 0.95, 1, 0.35); ctx.fill_preserve(); ctx.set_source_rgb(*OUT); ctx.set_line_width(8); ctx.stroke()
    for k in range(rolls):
        x = 640 + k * 85; y = FLOOR - 375
        if k == 0 and take > 0:
            continue
        ctx.new_path(); ctx.save(); ctx.translate(x, y); ctx.scale(1.25, 0.9); ctx.arc(0, 0, 38, 0, 2 * math.pi); ctx.restore()
        fill_out(ctx, ROLL, 6)
        line(ctx, [(x - 20, y - 6), (x + 20, y - 6)], 5, rgb("B8782E"))
    for k in range(4):   # pretzels
        x = 60 + k * 120; y = FLOOR - 390
        ctx.new_path(); ctx.arc(x - 18, y, 28, 0, 2 * math.pi); ctx.set_source_rgb(*rgb("8B4A1E")); ctx.set_line_width(16); ctx.stroke()
        ctx.new_path(); ctx.arc(x + 18, y, 28, 0, 2 * math.pi); ctx.stroke()
    line(ctx, [(-60, FLOOR - 330), (1140, FLOOR - 330)], 8, OUT)


def quiet_street_bg(ctx, t, off=0.0):
    street_bg(ctx, off)
    # shop fronts
    cols = [rgb("E8B07A"), rgb("9FC7A8"), rgb("A9B8E0"), rgb("D98A8A")]
    for i in range(-1, 6):
        x = i * 300 - (off * 0.6) % 300
        rrect(ctx, x, FLOOR - 640, 280, 600, 6); fill_out(ctx, cols[i % 4], 7)
        rrect(ctx, x + 30, FLOOR - 560, 220, 200, 8); fill_out(ctx, rgb("9fd3ff"), 5)
        # awning
        for k in range(5):
            ctx.new_path(); ctx.rectangle(x + k * 56, FLOOR - 640, 56, 60)
            ctx.set_source_rgb(*(WHITE if k % 2 else RED)); ctx.fill()
        line(ctx, [(x, FLOOR - 580), (x + 280, FLOOR - 580)], 6)
    ctx.rectangle(-600, FLOOR - 40, W + 1200, 90); ctx.set_source_rgb(*rgb("C9C3B6")); ctx.fill()
    line(ctx, [(-600, FLOOR + 50), (W + 600, FLOOR + 50)], 10, rgb("8a857a"))


def park_night_bg(ctx, t, lights=1.0, mid=0.0):
    g = cairo.LinearGradient(0, 0, 0, FLOOR)
    g.add_color_stop_rgb(0, 0.05, 0.06, 0.2); g.add_color_stop_rgb(0.7, 0.16, 0.12, 0.35); g.add_color_stop_rgb(1, 0.35, 0.22, 0.42)
    ctx.rectangle(-600, -600, W + 1200, FLOOR + 600); ctx.set_source(g); ctx.fill()
    rnd = random.Random(77)
    for i in range(60):
        x = rnd.uniform(-200, W + 200); y = rnd.uniform(-300, FLOOR - 600)
        tw = 0.6 + 0.4 * math.sin(t * rnd.uniform(2, 5) + i)
        ctx.new_path(); ctx.arc(x, y, rnd.uniform(2, 5), 0, 2 * math.pi); ctx.set_source_rgba(1, 1, 0.9, tw); ctx.fill()
    ctx.new_path(); ctx.arc(880, 560, 70, 0, 2 * math.pi); fill_out(ctx, rgb("FFF3C4"), 6)
    ctx.new_path(); ctx.arc(905, 545, 60, 0, 2 * math.pi); ctx.set_source_rgb(0.1, 0.09, 0.25); ctx.fill()
    for tx in (-60, 1120):
        tree(ctx, tx, 1.25, 0.02 * math.sin(t + tx))
    ctx.rectangle(-600, FLOOR, W + 1200, H); ctx.set_source_rgb(*rgb("1f4a33")); ctx.fill()
    line(ctx, [(-600, FLOOR), (W + 600, FLOOR)], 8, rgb("2f7a4a"))
    lamp_head(ctx, 140, 0.8)
    if lights > 0:
        string_lights(ctx, t, [(-80, 700), (300, 760), (720, 700), (1160, 770)], 90, 9, lights)


# ------------------------------------------------------------------ captions
CAPTIONS_RAW = [
    "Was wäre, wenn jeder nur noch *100* *Wörter* am Tag sprechen dürfte?",
    "Bob gähnt *„Guten* *Morgen“* – und die Zahl springt auf *98!*",
    "Beim *Bäcker* zeigt er nur noch *stumm* auf die Brötchen.",
    "Die ganze Stadt ist plötzlich *mucksmäuschenstill.*",
    "Nur *Kevin* quasselt ohne Pause – um 9 Uhr steht er auf *NULL!*",
    "Jetzt kann er nur noch *wütend* mit den Armen *fuchteln.*",
    "Bob *spart* jedes Wort – heute Abend will er *Lena* etwas sagen.",
    "Doch ein kleiner *Hund* läuft auf die Straße – und ein *Laster* rast heran!",
    "*„Achtung!* *Weg* *da!* *Lauf,* *schnell!“*",
    "Der Hund ist *gerettet…* aber Bobs Zahl fällt auf *EINS.*",
    "Nur noch *ein* *einziges* *Wort.* Wie soll er Lena *alles* sagen?",
    "Am Abend wartet *Lena* im Park unter den *Lichterketten.*",
    "Bob holt tief Luft – und sagt nur: *„Lena.“*",
    "Lena hat den ganzen Tag *geschwiegen* – und *100* *Wörter* für ihn *gespart.*",
    "Sie redet, Bob hört zu. Sein *Herz* klopft wie *verrückt.*",
    "Um *Mitternacht* springen alle Zahlen zurück auf *100…*",
    "Doch da öffnet der kleine *Hund* sein Maul: *„Danke,* *Bob!“*",
]
CAPTIONS = [(ST[i], ST[i + 1], txt) for i, txt in enumerate(CAPTIONS_RAW)]
IMPACTS = []
LAB = []


# ------------------------------------------------------------------ scenes
def S0(t, u, d):
    """hook: Bob with a giant 100 over his head, words fly out and the counter ticks"""
    w, top, ui = [], [], []
    hu, wo, sp = K(0, 2.2), K(0, 2.64), K(0, 3.32)
    w.append(lambda c: dark_bg(c, t))
    p = bob(x=540, y=FLOOR + 90, s=1.1, look=(0, 0), mouth="o", ma=talk(u, 0.1, sp + 0.6) + 0.2, es=1.2)
    if u > sp:
        p.update(es=1.6, brow=0.9, arm_l=-2.5, arm_r=2.5, mouth="o", ma=1.3)
    w.append(lambda c: draw_bob(c, p))
    w.append(lambda c: crowd_heads(c, t, 8, FLOOR + 300, 0.3))
    val = 100 - countdown(u, sp, d, 0, 3)
    gk = pop_in(u, hu - 0.2, 0.35)
    ui.append(lambda c: counter(c, p, val, 1.4 * gk, "gold" if val == 100 else "normal", 1.0 if u < sp else 0.4, 60, 1.0 if u > sp else 0, t))
    ui.append(lambda c: word_fly(c, t, ST[0] + 0.2, 600, FLOOR - 560, ["Was", "wäre", "wenn", "nur", "100", "Wörter", "sprechen", "?!"], 1, 3, 1.2, 54, YEL))
    if u > sp:
        LAB.append(lambda c: wobble_text(c, "NUR 100 WÖRTER!", 540, 1730, 110 * eback(prog(u, sp, sp + 0.25)), YEL, t, sw=16))
    elif u > hu:
        LAB.append(lambda c: wobble_text(c, "100", 540, 1730, 140 * eback(prog(u, hu, hu + 0.25)), GOLD, t, sw=18))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[0] + hu, 0.2, (1, 0.95, 0.7))],
                cam=dict(z=1.15 - 0.15 * eo(prog(u, hu - 0.2, sp + 0.4)), fx=540, fy=lerp(980, 1000, prog(u, 0, d))))


def S1(t, u, d):
    w, top, ui = [], [], []
    au, ga, gm, sp, ac = K(1, 4.8), K(1, 5.55), K(1, 5.76), K(1, 8.2), K(1, 9.12)
    w.append(lambda c: bedroom_bg(c, t))
    w.append(lambda c: bed(c, 520))
    rise = eo(prog(u, au - 0.3, au + 0.3))
    p = bob(x=420, y=FLOOR - 200 - 40 * rise, s=0.9, sit=1.0, look=(0.3, 0), mouth="line", blink=lerp(0.1, 1.0, rise), es=1.0,
            arm_l=-0.5, arm_r=0.5)
    if ga < u < gm + 1.0:
        p.update(mouth="o", ma=1.5, blink=0.3, arm_l=-2.8, arm_r=2.8)
    if u > sp:
        p.update(look=(0, -1), es=1.6, brow=0.9, mouth="o", ma=1.0, blink=1.0, arm_l=-0.6, arm_r=0.6)
    w.append(lambda c: draw_bob(c, p))
    w.append(lambda c: blanket(c, 520))
    val = 100 if u < sp else 98
    ui.append(lambda c: counter(c, p, val, pop_in(u, au + 0.2) * (1 + 0.25 * eback(prog(u, sp, sp + 0.2)) * (1 - prog(u, sp + 0.4, sp + 0.8))),
                                "gold" if u < sp else "normal", 0.5 if u > sp else 0, 0, 0.8 if sp < u < sp + 0.5 else 0, t))
    if gm - 0.1 < u < sp:
        ui.append(lambda c: say(c, 700, 720, ["Guten", "Morgen!"], pop_in(u, gm - 0.1) * 0.9, (-1, 1)))
    if u > sp:
        ui.append(lambda c: text_out(c, "-2", 700, 760 - 80 * prog(u, sp, sp + 1), 110, RED, 1 - prog(u, sp + 0.6, sp + 1.2), sw=12))
        LAB.append(lambda c: wobble_text(c, "NOCH 98!", 540, 1730, 120 * eback(prog(u, sp, sp + 0.25)), YEL, t, sw=16))
    else:
        LAB.append(lambda c: text_out(c, "7:00 UHR", 540, 1730, 100 * pop_in(u, 0.1), WHITE, sw=14))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[1] + sp, 0.15)],
                cam=dict(z=1.05 + 0.15 * eio(prog(u, sp - 0.3, sp + 0.3)), fx=lerp(540, 470, prog(u, sp - 0.3, sp + 0.3)), fy=lerp(1000, 900, prog(u, sp - 0.3, sp + 0.3))))


def S2(t, u, d):
    w, top, ui = [], [], []
    la, ze, fi, br = K(2, 10.48), K(2, 11.8), K(2, 13.04), K(2, 13.56)
    w.append(lambda c: bakery_bg(c, t))
    baker = tom(x=820, y=FLOOR - 130, s=0.9, mirror=True, look=(-0.6, 0.2), mouth="smile", ma=0.6,
                arm_l=-0.3, arm_r=0.3)
    if u > br:
        baker.update(mouth="grin", happy=True, arm_l=-2.0)
    w.append(lambda c: (draw_bob(c, baker), chef_hat(c, baker)))
    w.append(lambda c: bakery_counter(c, t, 6, 1.0 if u > br + 0.2 else 0))
    bx = lerp(-100, 300, eo(prog(u, 0, ze)))
    p = bob(x=bx, s=1.0, look=(1, 0.3), mouth="line", ma=0.7, es=1.0)
    if u < ze:
        walk(p, u, 14, 0.4)
    if u > ze:
        p.update(arm_r=lerp(0.2, 2.0, eo(prog(u, ze, ze + 0.3))), es=1.2, brow=-0.3)
    if u > la - 0.4 and u < ze:
        p.update(mouth="grin", happy=True)
    w.append(lambda c: draw_bob(c, p))
    if u > ze:
        def point(c):
            hx, hy = head_pos(p)
            k = 0.5 + 0.5 * math.sin(u * 10)
            c.new_path(); c.arc(640, FLOOR - 375, 70 + 10 * k, 0, 2 * math.pi); c.set_source_rgba(*YEL, 0.8); c.set_line_width(8); c.stroke()
        ui.append(point)
        ui.append(lambda c: say(c, 330, 700, ["…"], pop_in(u, fi - 0.2) * 0.9, (0, 1), size=80))
    if u > br + 0.2:
        rk = eo(prog(u, br + 0.2, br + 0.9))
        ui.append(lambda c: (c.new_path(), c.save(), c.translate(lerp(640, 460, rk), lerp(FLOOR - 375, FLOOR - 560, rk) - 100 * math.sin(math.pi * rk)),
                             c.scale(1.25, 0.9), c.arc(0, 0, 38, 0, 2 * math.pi), c.restore(), fill_out(c, ROLL, 6)))
    ui.append(lambda c: counter(c, p, 98, 0.85, "normal", 0, 0, 0, t))
    if u > fi:
        LAB.append(lambda c: wobble_text(c, "PSSST!", 540, 1730, 130 * eback(prog(u, fi, fi + 0.25)), WHITE, t, sw=16))
    else:
        LAB.append(lambda c: text_out(c, "BÄCKEREI", 540, 1730, 100 * pop_in(u, 0.1), CREAM, sw=14))
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.0 + 0.1 * eio(prog(u, ze, d)), fx=lerp(540, 520, prog(u, 0, d)), fy=1000))


def S3(t, u, d):
    w, top, ui = [], [], []
    st_, mu = K(3, 15.04), K(3, 16.04)
    off = u * 120
    w.append(lambda c: quiet_street_bg(c, t, off))
    people = [(mia, 160, 73, 0.8, False), (ali, 900, 64, 0.85, True), (tom, 700, 81, 0.7, True)]
    figs = []
    for fn, x, v, s, mr in people:
        f = fn(x=x + 10 * math.sin(u * 2 + x), s=s, mirror=mr, look=(0.3 if not mr else -0.3, 0), mouth="line", ma=0.5,
               arm_r=2.6 if not mr else 0.2, arm_l=-2.6 if mr else -0.2)
        figs.append((f, v))
        w.append(lambda c, f=f: draw_bob(c, f))
    p = bob(x=lerp(200, 460, prog(u, 0, d)), s=0.95, look=(-0.4, -0.2), mouth="line", es=1.2)
    walk(p, u, 10, 0.3)
    w.append(lambda c: draw_bob(c, p))
    for i, (f, v) in enumerate(figs):
        ui.append(lambda c, f=f, v=v, i=i: counter(c, f, v, pop_in(u, 0.2 + 0.15 * i) * 0.8, "normal", 0, 0, 0, t))
    ui.append(lambda c: counter(c, p, 98, 0.8, "normal", 0, 0, 0, t))
    for i, (xx, yy) in enumerate(((260, 820), (820, 760), (560, 690))):
        ui.append(lambda c, xx=xx, yy=yy, i=i: text_out(c, "pssst…", xx, yy - 20 * math.sin(t * 2 + i), 52 * pop_in(u, st_ - 0.3 + 0.3 * i), GREY, 0.85, sw=8))
    if u > mu:
        LAB.append(lambda c: wobble_text(c, "STILLE…", 540, 1730, 120 * eback(prog(u, mu, mu + 0.25)), WHITE, t, sw=16))
    return dict(world=w, top=top, ui=ui, post=[lambda c: desat(c, 0.25 * prog(u, mu, d))],
                cam=dict(z=1.0 + 0.08 * eio(prog(u, 0, d)), fx=540, fy=1000))


def S4(t, u, d):
    w, top, ui = [], [], []
    ke, ne, nu = K(4, 18.4), K(4, 20.56), K(4, 22.24)
    w.append(lambda c: quiet_street_bg(c, t, 300))
    w.append(lambda c: (rrect(c, 760, 620, 260, 130, 20), fill_out(c, rgb("22222e"), 8),
                        text_out(c, "8:5" + str(min(9, int(prog(u, ke, ne) * 9))) if u < ne else "9:00", 890, 712, 80, RED, sw=1)))
    Kv = kev(x=470 + 12 * math.sin(u * 18), s=1.05, look=(0.3, 0), mouth="o", ma=talk(u, 0.0, nu, 22) + 0.1, happy=False,
             arm_l=-1.2 - 0.8 * math.sin(u * 11), arm_r=1.2 + 0.8 * math.sin(u * 9))
    if u > nu:
        Kv.update(mouth="line", ma=0.6, es=1.7, brow=0.9, arm_l=-0.3, arm_r=0.3)
    w.append(lambda c: draw_bob(c, Kv))
    val = 100 - countdown(u, ke - 0.3, nu, 0, 100)
    ui.append(lambda c: counter(c, Kv, val, 1.15 if u < nu else 1.15 + 0.4 * eback(prog(u, nu, nu + 0.25)), "zero" if val == 0 else "normal",
                                0, -20, 0.6 if u < nu else 0, t))
    if u < nu:
        ui.append(lambda c: word_fly(c, t, ST[4] + 0.1, 560, FLOOR - 580, ["bla", "BLA", "laber", "bla", "und", "dann", "bla", "BLA", "echt", "jaja",
                                                                             "bla", "laber", "BLA", "hihi", "bla", "bla", "BLA", "…", "bla", "BLA",
                                                                             "laber", "bla", "BLA", "bla"], 1, 5, 1.0, 54, WHITE))
        ui.append(lambda c: word_fly(c, t, ST[4] + 0.2, 380, FLOOR - 580, ["bla", "laber", "BLA", "bla", "nee", "bla", "BLA", "bla", "laber", "bla",
                                                                             "BLA", "bla", "jaja", "bla", "BLA", "bla", "bla"], -1, 9, 1.0, 50, YEL))
    if u > nu:
        LAB.append(lambda c: wobble_text(c, "NULL!", 540, 1730, 150 * eback(prog(u, nu, nu + 0.25)), RED, t, sw=18))
    else:
        LAB.append(lambda c: text_out(c, "BLA BLA BLA", 540 + 8 * math.sin(t * 20), 1730, 100 * pop_in(u, ke - 0.2), GREEN, sw=14))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[4] + nu, 0.2, (1, 0.3, 0.3))],
                cam=dict(z=1.05 + 0.12 * eio(prog(u, nu - 0.2, nu + 0.3)), fx=470, fy=lerp(1000, 940, prog(u, nu - 0.2, nu + 0.3))))


def S5(t, u, d):
    w, top, ui = [], [], []
    wu, fu = K(5, 23.8), K(5, 24.88)
    w.append(lambda c: quiet_street_bg(c, t, 300))
    Kv = kev(x=620 + 30 * math.sin(u * 6), y=FLOOR - abs(math.sin(u * 8)) * 60, s=1.0, look=(-0.4, 0), mouth="line", ma=0.6, es=1.4, brow=0.9,
             rage=prog(u, wu - 0.2, wu + 0.4), arm_l=-1.6 - 1.2 * math.sin(u * 16), arm_r=1.6 + 1.2 * math.sin(u * 14 + 1), head_rot=0.1 * math.sin(u * 12))
    w.append(lambda c: draw_bob(c, Kv))
    w.append(lambda c: zipper(c, Kv, eo(prog(u, 0.0, 0.5))))
    p = bob(x=230, s=0.95, look=(0.6, 0), mouth="grin", ma=1.0, happy=u > fu - 0.3, arm_l=-0.4, arm_r=2.2)
    w.append(lambda c: draw_bob(c, p))
    ui.append(lambda c: counter(c, Kv, 0, 0.95, "zero", 0, 0, 0.4, t))
    ui.append(lambda c: counter(c, p, 98, 0.8, "normal", 0, 0, 0, t))
    if u > wu:
        ui.append(lambda c: [text_out(c, s_, 640 + 260 * math.cos(t * 3 + k * 2.1), 880 + 120 * math.sin(t * 4 + k), 70, RED, 0.9, sw=10)
                             for k, s_ in enumerate(("MMPF!", "#!@?", "GRR!"))])
        LAB.append(lambda c: wobble_text(c, "MMMPF!", 540, 1730, 130 * eback(prog(u, wu, wu + 0.25)), RED, t, sw=18))
    else:
        LAB.append(lambda c: text_out(c, "STUMM!", 540, 1730, 110 * pop_in(u, 0.1), WHITE, sw=14))
    if u > fu - 0.3:
        ui.append(lambda c: text_out(c, "HIHI", 230, 900 - 20 * math.sin(t * 8), 60, YEL, sw=8))
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.0 + 0.06 * math.sin(u * 3), fx=480, fy=1000))


def S6(t, u, d):
    w, top, ui = [], [], []
    sp, le, wi = K(6, 26.0), K(6, 28.4), K(6, 29.04)
    w.append(lambda c: sunny_bg(c, True))
    w.append(lambda c: quiet_street_bg(c, t, 900 + u * 40))
    p = bob(x=480, s=1.1, look=(0.2, -0.1), mouth="line", ma=0.6, es=1.0, brow=-0.6, arm_l=-0.4, arm_r=2.0)
    w.append(lambda c: draw_bob(c, p))
    tk = eo(prog(u, sp - 0.2, sp + 0.2))
    w.append(lambda c: tape_mouth(c, p, tk))
    hx, hy = head_pos(p)
    w.append(lambda c: bouquet(c, hx + 210, hy + 230, 1.1, 0.15 + 0.05 * math.sin(u * 3)))
    ui.append(lambda c: counter(c, p, 98, 1.0 + 0.08 * math.sin(t * 5), "gold", 0.6 + 0.3 * math.sin(t * 4), 0, 0, t))
    if u > le - 0.3:
        L = lena(x=0, y=0, s=0.32, mouth="smile", ma=0.6, happy=True, look=(0, 0))

        def tc(c):
            def icon(cc, x, y):
                L["x"], L["y"] = x, y + 75
                draw_bob(cc, L)
                heart(cc, x + 65, y - 70, 0.5 + 0.08 * math.sin(t * 8), PINK)
            from bob18 import thought
            thought(c, 300, 640, [], pop_in(u, le - 0.3) * 0.85, (hx - 60, hy - 140), 1, icon=icon)
        ui.append(tc)
        LAB.append(lambda c: wobble_text(c, "FÜR LENA!", 540, 1730, 120 * eback(prog(u, le, le + 0.25)), PINK, t, sw=16))
    else:
        LAB.append(lambda c: wobble_text(c, "SPAREN!", 540, 1730, 120 * eback(prog(u, sp, sp + 0.25)), GOLD, t, sw=16))
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.05 + 0.1 * eio(prog(u, 0, d)), fx=lerp(540, 480, prog(u, 0, d)), fy=980))


def small_dog(ctx, x, s, t, run=0.0, **kw):
    y = FLOOR + 10 - abs(math.sin(t * 14)) * 30 * run
    dog(ctx, x, y, s, t, **kw)


def S7(t, u, d):
    w, top, ui = [], [], []
    hu, st_, la, ra = K(7, 31.84), K(7, 32.32), K(7, 33.32), K(7, 34.04)
    w.append(lambda c: street_bg(c, 0))
    dx = lerp(-150, 560, eo(prog(u, hu - 0.8, st_ + 0.5)))
    tx = lerp(1700, 900, eio(prog(u, la - 0.3, d))) + 30 * math.sin(u * 40) * prog(u, la, d)
    w.append(lambda c: small_dog(c, dx, 0.42, t, 1.0 if u < st_ + 0.5 else 0.0, look=(1, 0) if u < la else (0.8, -0.3),
                                 happy=u < la, wag=1.0 if u < la else 0.1))
    w.append(lambda c: truck(c, tx, t, tom(mouth="o", es=1.6)))
    if u > la:
        w.append(lambda c: speed_lines(c, tx + 200, FLOOR - 300, 1, 1.0, 6, t))
        ui.append(lambda c: [line(c, [(tx - 320, FLOOR - 120 + k * 30), (tx - 420 - 60 * k, FLOOR - 120 + k * 30)], 8, YEL, 0.8) for k in range(3)])
    p = bob(x=160, s=0.8, look=(1, 0), mouth="o" if u > la else "smile", ma=1.2, es=1.6 if u > la else 1.0, brow=0.9 if u > la else None,
            arm_l=-2.5 if u > la else -0.2, arm_r=2.5 if u > la else 0.2)
    w.append(lambda c: draw_bob(c, p))
    ui.append(lambda c: counter(c, p, 98, 0.8, "normal", 0, 0, 0, t))
    if u > la:
        LAB.append(lambda c: wobble_text(c, "GEFAHR!", 540, 1730, 140 * eback(prog(u, la, la + 0.25)), RED, t, sw=18))
    elif u > hu:
        LAB.append(lambda c: text_out(c, "WUFF?", 540, 1730, 110 * pop_in(u, hu), WHITE, sw=14))
    post = [lambda c: vignette(c, (0.6, 0, 0), 0.5 * prog(u, la, d) * (0.7 + 0.3 * math.sin(t * 20)))]
    return dict(world=w, top=top, ui=ui, post=post,
                cam=dict(z=1.0 + 0.15 * eio(prog(u, la - 0.2, d)), fx=lerp(540, 620, prog(u, la, d)), fy=lerp(1000, 1080, prog(u, la, d))))


def S8(t, u, d):
    w, top, ui = [], [], []
    ac, we, lf, sc = K(8, 34.72), K(8, 35.52), K(8, 36.16), K(8, 36.64)
    w.append(lambda c: street_bg(c, u * 900))
    sh = 14 * math.sin(u * 45)
    p = bob(x=400 + sh, s=1.0, look=(0.8, 0.2), mouth="o", ma=1.0 + 0.6 * abs(math.sin(u * 10)), es=1.6, brow=0.9,
            arm_l=-2.8, arm_r=2.0 + 0.5 * math.sin(u * 12), head_rot=0.06 * math.sin(u * 20))
    w.append(lambda c: draw_bob(c, p))
    val = 98 - countdown(u, ac, d, 0, 92)
    ui.append(lambda c: counter(c, p, val, 1.1, "normal", 0.3, 0, 1.0, t))
    for i, (tt, txt, xx, yy) in enumerate(((ac, "ACHTUNG!", 720, 640), (we, "WEG DA!", 780, 860), (lf, "LAUF!", 690, 1060), (sc, "SCHNELL!", 760, 1250))):
        if u > tt - 0.1:
            ui.append(lambda c, tt=tt, txt=txt, xx=xx, yy=yy, i=i: say(c, xx + 6 * math.sin(t * 30 + i), yy, [txt], pop_in(u, tt - 0.1, 0.2) * 1.0,
                                                                        (-1, 0.6), size=74, col=[YEL, WHITE, YEL, WHITE][i]))
    ui.append(lambda c: speed_lines(c, 400, 1000, 1, 1.0, 6, t))
    LAB.append(lambda c: wobble_text(c, "SO LAUT ER KANN!", 540, 1730, 100 * pop_in(u, 0.05), RED, t, sw=16))
    return dict(world=w, top=top, ui=ui, post=[lambda c: vignette(c, (0.6, 0, 0), 0.45)],
                cam=dict(z=1.08 + 0.04 * math.sin(u * 30), fx=540, fy=980, rot=0.02 * math.sin(u * 17)))


def S9(t, u, d):
    w, top, ui = [], [], []
    ge, ab, ei_ = K(9, 38.12), K(9, 39.08), K(9, 40.48)
    w.append(lambda c: street_bg(c, 0))
    # truck vanishes to the left, dust
    tx = lerp(700, -900, eo(prog(u, 0, 0.9)))
    if u < 0.9:
        w.append(lambda c: truck(c, tx, t, tom(mouth="o", es=1.6)))
    ui.append(lambda c: dust(c, t, ST[9] + 0.1, 600, FLOOR, 10, 4))
    p = bob(x=380, s=1.0, look=(0.5, 0.3), mouth="grin", ma=1.0, happy=u > ge and u < ab, arm_l=-0.4, arm_r=0.8)
    if u > ab:
        p.update(look=(0, -1), mouth="o", ma=1.2, es=1.7, brow=0.9, happy=False, arm_l=-2.4, arm_r=2.4)
    w.append(lambda c: draw_bob(c, p))
    w.append(lambda c: small_dog(c, 700, 0.42, t, 0, look=(-0.8, -0.3), happy=True, wag=1.2))
    if ge < u < ab + 0.3:
        ui.append(lambda c: hearts_burst(c, t, ST[9] + ge, 700, FLOOR - 220, 6, 4, 200))
    val = 6 if u < ei_ else 1
    ui.append(lambda c: counter(c, p, val, (1.0 if u < ei_ else 1.0 + 0.5 * eback(prog(u, ei_, ei_ + 0.25))),
                                "normal" if u < ei_ else "love", 1.0 if u > ei_ else 0, -10, 1.0 if ab < u < ei_ else 0, t))
    if u > ei_:
        LAB.append(lambda c: wobble_text(c, "NUR NOCH 1!", 540, 1730, 130 * eback(prog(u, ei_, ei_ + 0.25)), RED, t, sw=18))
    else:
        LAB.append(lambda c: wobble_text(c, "GERETTET!", 540, 1730, 120 * eback(prog(u, ge, ge + 0.25)), GREEN, t, sw=16))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[9] + ei_, 0.25, (1, 0.3, 0.3))],
                cam=dict(z=1.0 + 0.25 * eio(prog(u, ab, ei_ + 0.3)), fx=lerp(540, 380, prog(u, ab, ei_ + 0.3)), fy=lerp(1000, 760, prog(u, ab, ei_ + 0.3))))


def S10(t, u, d):
    w, top, ui = [], [], []
    ei2, wi = K(10, 41.76), K(10, 43.36)
    w.append(lambda c: street_bg(c, 0))
    p = bob(x=470, y=FLOOR + 30, s=1.0, sit=1.0, look=(0, 0.6), mouth="wavy", ma=0.8, tears=1.0, tt=t, es=0.9, brow=0.7,
            arm_l=-0.9, arm_r=0.9)
    w.append(lambda c: draw_bob(c, p))
    w.append(lambda c: small_dog(c, 790, 0.36, t, 0, look=(-0.8, 0.2), happy=False, wag=0.2))
    ui.append(lambda c: counter(c, p, 1, 1.25 + 0.08 * math.sin(t * 6), "love", 0.6 + 0.3 * math.sin(t * 4), -10, 0, t))
    if u > wi - 0.2:
        ui.append(lambda c: text_out(c, "?", 230, 760 - 15 * math.sin(t * 3), 180 * pop_in(u, wi - 0.2), WHITE, 0.9, sw=14))
        ui.append(lambda c: text_out(c, "?", 820, 700 - 15 * math.sin(t * 3 + 1), 140 * pop_in(u, wi), WHITE, 0.9, sw=12))
    LAB.append(lambda c: text_out(c, "1 WORT…", 540, 1730, 120 * pop_in(u, ei2 - 0.3), TEAR, sw=16))
    return dict(world=w, top=top, ui=ui, post=[lambda c: desat(c, 0.6), lambda c: B.rain(c, t, 0.7)],
                cam=dict(z=1.15 - 0.1 * eio(prog(u, 0, d)), fx=500, fy=980))


def S11(t, u, d):
    w, top, ui = [], [], []
    ab, le, li = K(11, 45.84), K(11, 46.56), K(11, 47.68)
    lk = clamp(0.25 + prog(u, li - 0.3, li + 0.4))
    w.append(lambda c: park_night_bg(c, t, lk))
    w.append(lambda c: bench(c, 620))
    L = lena(x=720, y=FLOOR - 120, s=0.95, sit=1.0, look=(-0.5, 0), mouth="smile", ma=0.6, mirror=True)
    w.append(lambda c: draw_bob(c, L))
    p = bob(x=lerp(-150, 260, eo(prog(u, 0.2, d - 0.2))), s=1.0, look=(1, 0), mouth="smile", ma=0.5, es=1.1)
    walk(p, u, 10, 0.3)
    w.append(lambda c: draw_bob(c, p))
    ui.append(lambda c: counter(c, p, 1, 0.9, "love", 0.5, 0, 0, t))
    if u > li:
        ui.append(lambda c: [sparkle(c, 200 + k * 190, 640 + 40 * math.sin(k), 18 * (0.6 + 0.4 * math.sin(t * 4 + k))) for k in range(5)])
        LAB.append(lambda c: wobble_text(c, "LICHTERKETTEN", 540, 1730, 100 * eback(prog(u, li, li + 0.25)), YEL, t, sw=14))
    else:
        LAB.append(lambda c: text_out(c, "AM ABEND…", 540, 1730, 110 * pop_in(u, 0.05), WHITE, sw=14))
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.0 + 0.1 * eio(prog(u, 0, d)), fx=lerp(540, 560, prog(u, 0, d)), fy=lerp(1000, 980, prog(u, 0, d))))


def S12(t, u, d):
    w, top, ui = [], [], []
    se, lu, le = K(12, 49.04), K(12, 50.96), K(12, 52.8)
    w.append(lambda c: park_night_bg(c, t, 1.0))
    w.append(lambda c: bench(c, 620))
    L = lena(x=720, y=FLOOR - 120, s=0.95, sit=1.0, look=(-0.6, 0), mouth="smile", ma=0.6, mirror=True)
    if u > le:
        L.update(es=1.3, blush=0.8)
    w.append(lambda c: draw_bob(c, L))
    breath = math.sin(math.pi * prog(u, lu - 0.3, le - 0.1))
    p = bob(x=500, y=FLOOR - 120, s=1.0, sit=1.0, look=(0.7, 0), mouth="line" if u < le else "o", ma=0.8 if u > le else 0.5,
            sx=1 + 0.08 * breath, sy=1 + 0.06 * breath, blush=0.6, es=1.0 + 0.3 * breath)
    w.append(lambda c: draw_bob(c, p))
    val = 1 if u < le else 0
    if u < le - 0.1:
        ui.append(lambda c: counter(c, p, val, 0.95 + 0.3 * breath, "love" if val else "zero", 0.5 if val else 0, 0, 0, t))
    if u > le - 0.1:
        ui.append(lambda c: say(c, 330, 690, ["Lena."], pop_in(u, le - 0.1, 0.35) * 1.0, (0.4, 1), size=80, col=rgb("FFE3EE")))
        ui.append(lambda c: hearts_burst(c, t, ST[12] + le, 600, 950, 8, 6, 260))
        LAB.append(lambda c: wobble_text(c, "„LENA.“", 540, 1730, 130 * eback(prog(u, le, le + 0.3)), PINK, t, sw=18))
    elif u > lu - 0.3:
        LAB.append(lambda c: text_out(c, "TIEF LUFT HOLEN…", 540, 1730, 96 * pop_in(u, lu - 0.3), WHITE, sw=14))
    return dict(world=w, top=top, ui=ui, post=[lambda c: vignette(c, (0.3, 0.05, 0.25), 0.3)],
                cam=dict(z=1.15 + 0.15 * eio(prog(u, lu - 0.3, le)), fx=lerp(600, 560, prog(u, 0, d)), fy=lerp(950, 880, prog(u, lu - 0.3, le))))


def S13(t, u, d):
    w, top, ui = [], [], []
    la, ge, hu, gs = K(13, 54.08), K(13, 55.96), K(13, 57.12), K(13, 58.08)
    w.append(lambda c: park_night_bg(c, t, 1.0))
    w.append(lambda c: bench(c, 620))
    L = lena(x=640, y=FLOOR - 120, s=1.0, sit=1.0, look=(-0.4, 0.1), mouth="smile", ma=0.9, happy=u > la, blush=0.6, mirror=True)
    w.append(lambda c: draw_bob(c, L))
    p = bob(x=280, y=FLOOR - 120, s=0.95, sit=1.0, look=(0.8, -0.2), mouth="o", ma=0.7, es=1.4, blush=0.7)
    w.append(lambda c: draw_bob(c, p))
    gk = pop_in(u, hu - 0.2, 0.35)
    ui.append(lambda c: counter(c, L, 100, 0.9 + 0.35 * gk, "gold", 0.4 + 0.6 * gk, 30, 0, t))
    ui.append(lambda c: counter(c, p, 0, 0.8, "zero", 0, 0, 0, t))
    if u > hu:
        ui.append(lambda c: confetti(c, t, ST[13] + hu, 30))
        LAB.append(lambda c: wobble_text(c, "100 FÜR IHN!", 540, 1730, 120 * eback(prog(u, hu, hu + 0.25)), GOLD, t, sw=16))
    else:
        LAB.append(lambda c: text_out(c, "SIE LÄCHELT…", 540, 1730, 100 * pop_in(u, la - 0.2), PINK, sw=14))
    return dict(world=w, top=top, ui=ui, post=[lambda c: vignette(c, (0.3, 0.05, 0.25), 0.3)],
                cam=dict(z=1.05 + 0.1 * eio(prog(u, 0, d)), fx=lerp(560, 600, prog(u, 0, d)), fy=lerp(980, 900, prog(u, 0, d))))


def S14(t, u, d):
    w, top, ui = [], [], []
    re, hz = K(14, 59.12), K(14, 62.0)
    w.append(lambda c: park_night_bg(c, t, 1.0))
    w.append(lambda c: bench(c, 560))
    L = lena(x=700, y=FLOOR - 120, s=1.0, sit=1.0, look=(-0.6, 0), mouth="o", ma=talk(u, re - 0.2, d, 15) + 0.1, happy=False, blush=0.5,
             mirror=True, arm_l=-0.8 - 0.4 * math.sin(u * 5), arm_r=0.6)
    w.append(lambda c: draw_bob(c, L))
    p = bob(x=400, y=FLOOR - 120, s=1.0, sit=1.0, look=(0.7, -0.1), mouth="smile", ma=0.8, happy=True, blush=1.0, es=1.1,
            head_rot=0.05 * math.sin(u * 2))
    w.append(lambda c: draw_bob(c, p))
    # little bubbles with icons drifting up from Lena
    def chat(c):
        for k in range(8):
            ph = (u * 0.45 + k / 8) % 1
            if u < re - 0.2 + k * 0.1:
                continue
            x = 940 + 50 * math.sin(k * 2.3 + ph * 3); y = 1150 - ph * 450
            a = 1 - ph
            rrect(c, x - 55, y - 40, 110, 80, 30); c.set_source_rgba(1, 1, 1, 0.9 * a); c.fill()
            if k % 3 == 0:
                heart(c, x, y, 0.35, PINK, a)
            elif k % 3 == 1:
                star(c, x, y, 24, t, YEL, a)
            else:
                text_out(c, "…", x, y + 10, 50, OUT, a, sw=1)
    ui.append(chat)
    hb = heart_beat(t)
    if u > hz - 0.3:
        hx, hy = head_pos(p)
        ui.append(lambda c: heart(c, hx, hy - 330, 1.3 * hb * pop_in(u, hz - 0.3), RED))
        LAB.append(lambda c: text_out(c, "BUMM BUMM!", 540, 1730, 120 * hb * pop_in(u, hz - 0.2), RED, sw=16))
    else:
        ui.append(lambda c: counter(c, L, 100 - countdown(u, re, d, 0, 30), 0.9, "gold", 0.3, 0, 0, t))
        LAB.append(lambda c: text_out(c, "SIE REDET…", 540, 1730, 100 * pop_in(u, re - 0.2), WHITE, sw=14))
    return dict(world=w, top=top, ui=ui, post=[lambda c: vignette(c, (0.4, 0.05, 0.2), 0.25 + 0.1 * (hb - 1))],
                cam=dict(z=1.05 + 0.03 * (hb - 1) + 0.1 * eio(prog(u, hz - 0.5, hz + 0.5)), fx=lerp(560, 420, prog(u, hz - 0.5, hz + 0.5)), fy=lerp(980, 900, prog(u, hz - 0.5, hz + 0.5))))


def S15(t, u, d):
    w, top, ui = [], [], []
    mi, sp, hu = K(15, 64.04), K(15, 64.8), K(15, 66.28)
    mm = lerp(57, 60, prog(u, 0, sp))
    w.append(lambda c: park_night_bg(c, t, 1.0))
    w.append(lambda c: tower_clock(c, 820, 720, 120, 11 if mm < 60 else 12, mm % 60, prog(u, sp - 0.1, sp + 0.3) * (1 - prog(u, sp + 0.8, sp + 1.6))))
    w.append(lambda c: bench(c, 420))
    L = lena(x=530, y=FLOOR - 120, s=0.85, sit=1.0, look=(0.3, -0.8), mouth="o", ma=0.8, es=1.4, mirror=True)
    p = bob(x=300, y=FLOOR - 120, s=0.85, sit=1.0, look=(0.6, -0.8), mouth="o", ma=0.8, es=1.4)
    w += [lambda c: draw_bob(c, L), lambda c: draw_bob(c, p)]
    vb = 0 if u < sp else min(100, countdown(u, sp, hu, 0, 100))
    vl = 70 if u < sp else 70 + countdown(u, sp, hu, 0, 30)
    gk = 1 + 0.4 * eback(prog(u, hu, hu + 0.25))
    ui.append(lambda c: counter(c, p, vb, 0.8 * (gk if u > hu else 1), "gold" if vb == 100 else ("zero" if vb == 0 else "normal"), 0.8 if vb == 100 else 0, 0, 0.6 if sp < u < hu else 0, t))
    ui.append(lambda c: counter(c, L, vl, 0.8 * (gk if u > hu else 1), "gold", 0.8 if vl == 100 else 0.2, 0, 0.6 if sp < u < hu else 0, t))
    if u > hu:
        ui.append(lambda c: confetti(c, t, ST[15] + hu, 40))
    if u > sp:
        LAB.append(lambda c: wobble_text(c, "00:00", 540, 1730, 140 * eback(prog(u, sp, sp + 0.25)), YEL, t, sw=18))
    else:
        LAB.append(lambda c: text_out(c, "23:59…", 540, 1730, 110 * pop_in(u, mi - 0.2), WHITE, sw=14))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[15] + sp, 0.25, (1, 0.95, 0.7))],
                cam=dict(z=1.0, fx=540, fy=lerp(950, 1000, prog(u, 0, d))))


def S16(t, u, d):
    w, top, ui = [], [], []
    do, hu, ma, da = K(16, 67.154), K(16, 68.24), K(16, 68.64), K(16, 69.653)
    w.append(lambda c: park_night_bg(c, t, 1.0))
    w.append(lambda c: bench(c, 380))
    L = lena(x=500, y=FLOOR - 120, s=0.8, sit=1.0, look=(1, 0.3), mouth="o", ma=1.0, es=1.2, mirror=False)
    p = bob(x=280, y=FLOOR - 120, s=0.8, sit=1.0, look=(1, 0.3), mouth="smile", ma=0.5, es=1.0)
    if u > da:
        p.update(mouth="o", ma=1.4, es=1.9, brow=0.9, arm_l=-2.6, arm_r=2.6)
        L.update(mouth="o", ma=1.4, es=1.9, brow=0.9, arm_l=-2.6, arm_r=2.6)
    w += [lambda c: draw_bob(c, L), lambda c: draw_bob(c, p)]
    dxk = eo(prog(u, 0, hu))
    dk = dict(x=lerp(1250, 830, dxk), s=0.5)
    w.append(lambda c: small_dog(c, dk["x"], dk["s"], t, 1.0 if u < hu else 0, look=(-0.7, 0), happy=u < ma, tk=talk(u, da, da + 0.9, 14),
                                 wag=1.2))
    if hu < u < da - 0.1:
        dog_p = dict(x=dk["x"], y=FLOOR + 140, s=0.85, sit=0.0, sy=1.0)
        ui.append(lambda c: counter(c, dog_p, 100, pop_in(u, hu) * 0.85, "gold", 0.6, 0, 0, t))
    if u > da - 0.1:
        ui.append(lambda c: say(c, 760, 1080, ["Danke, Bob!"], pop_in(u, da - 0.1, 0.3) * 0.95, (0.3, 1), size=66, col=YEL))
        LAB.append(lambda c: wobble_text(c, "DER HUND?!", 540, 1730, 140 * eback(prog(u, da, da + 0.25)), ORANGE, t, sw=18))
    else:
        LAB.append(lambda c: text_out(c, "…WUFF?", 540, 1730, 100 * pop_in(u, hu), WHITE, sw=14))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[16] + da, 0.2, (1, 1, 0.8))],
                cam=dict(z=1.0 + 0.25 * eio(prog(u, ma - 0.3, da + 0.2)), fx=lerp(540, 760, eio(prog(u, ma - 0.3, da + 0.2))),
                         fy=lerp(1000, 1080, eio(prog(u, ma - 0.3, da + 0.2)))))


def S17(t, u, d):
    w, top, ui = [], [], []
    schreib = K(17, 73.0)
    folge = K(17, 74.48)
    w.append(lambda c: park_night_bg(c, t, 1.0))
    p = bob(x=540, s=0.9, mouth="grin", ma=1.0, happy=True, arm_l=-2.4, arm_r=2.4)
    w.append(lambda c: draw_bob(c, p))
    kq = prog(u, 0, 0.3)

    def endcard(c):
        c.set_source_rgba(0.04, 0.04, 0.12, 0.72 * kq); c.paint()
        s1 = max(0.001, eback(prog(u, 0.05, 0.35)))
        text_out(c, "Was würdest du mit", 540, 500, 76 * s1, WHITE)
        text_out(c, "NUR EINEM WORT", 540, 630, 96 * s1, YEL, sw=20)
        text_out(c, "sagen?", 540, 750, 84 * s1, WHITE)
        s2 = max(0.001, eback(prog(u, 0.4, 0.7)))
        badge(c, 540, 960, 1, 1.6 * s2, "love", 0.6 + 0.3 * math.sin(t * 5))
        s3 = max(0.001, eback(prog(u, schreib, schreib + 0.3)))
        text_out(c, "Schreib's in die Kommentare!", 540, 1220, 56 * s3, YEL)
        s4 = max(0.001, eback(prog(u, folge, folge + 0.3)))
        pul = 1 + 0.06 * math.sin(max(0, u - folge - 0.3) * 8)
        c.save(); c.translate(540, 1400); c.scale(s4 * pul, s4 * pul)
        rrect(c, -330, -75, 660, 150, 75); fill_out(c, RED, 8)
        c.restore()
        text_out(c, "+ Folge Bob", 540, 1425, 72 * s4 * pul, WHITE, sw=10)
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.0), post=[endcard])


FNS = [S0, S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16, S17]
IMPACTS += [(KA(0, 3.32), 0.4), (KA(1, 8.2), 0.4), (KA(4, 22.24), 0.7), (KA(7, 33.32), 0.6), (KA(8, 34.72), 0.6),
            (KA(8, 36.64), 0.5), (KA(9, 40.48), 0.7), (KA(15, 64.8), 0.4), (KA(16, 69.653), 0.7)]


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
        os.makedirs("stills19", exist_ok=True)
        for ts in sys.argv[2:]:
            render_png(float(ts), f"stills19/f_{float(ts):05.2f}.png")
    elif sys.argv[1] == "st":
        print(ST, DUR)
    else:
        render_range(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
