#!/usr/bin/env python3
"""Was wäre, wenn die Zeit stehen bleibt, sobald du die Luft anhältst? (>60 s)"""
import sys, os, math, random, subprocess
import cairo
import bob as B
from bob import (W, H, FPS, FLOOR, S, rgb, clamp, lerp, prog, eo, ei, eio, eback, bob, walk, draw_bob,
                 dust, hearts_burst, sparkle, heart, text_out, rrect, fill_out, line, background, head_pos,
                 wobble, star, bubble, OUT, WHITE, YEL, GOLD, GREEN, GREY, RED, BLUE, PINK, SKIN, TEAR)
from bob3 import hand_pos, poof, sweat, faded, wall_clock, speed_lines, puff
from bob4 import car, skyline, honk, tree
from bob6 import overlay
from bob9 import confetti
from bob11 import sunny_bg, spot

LENA = rgb("F5C542"); TOM = rgb("9B6DDB"); ALI = rgb("F28C38"); KEV = rgb("5DBB63"); MIA = BLUE
ICE = (0.45, 0.75, 1.0)

# voiceover segments (start, end in VO file) – one per sentence
SEGS = [(0.0, 3.7), (3.7, 7.65), (7.65, 11.4), (11.4, 13.7), (13.7, 18.45), (18.45, 21.05), (21.05, 22.6),
        (22.6, 25.65), (25.65, 30.53), (30.53, 31.98), (31.98, 34.43), (34.43, 38.03), (38.03, 40.9),
        (40.9, 44.45), (44.45, 49.3), (49.3, 53.1), (53.1, 57.44)]
PADS = [0.3, 0.4, 0.4, 0.4, 0.4, 0.4, 0.6, 0.4, 0.4, 0.7, 0.4, 0.4, 0.6, 0.4, 0.4, 0.6, 2.0]
VO_DELAY = 0.05
ST = [0.0]
for (a, b), pd in zip(SEGS, PADS):
    ST.append(round(ST[-1] + (b - a) + pd, 2))
DUR = ST[-1]


def V(i, vo_t):
    """video time of VO time vo_t inside segment i"""
    return ST[i] + VO_DELAY + (vo_t - SEGS[i][0])


def U(i, vo_t):
    """scene-relative time of VO time vo_t"""
    return V(i, vo_t) - ST[i]


# ------------------------------------------------------------------ helpers
def puffer(ctx, p, k):
    """Bob holding breath: puffed cheeks"""
    draw_bob(ctx, p)
    if k <= 0.01 or p["rot"] != 0:
        return
    hx, hy = head_pos(p)
    s = p["s"] * p["sy"]
    mir = -1 if p["mirror"] else 1
    hx += p["head_dx"] * p["s"] * mir; hy += p["head_dy"] * s
    for sg in (-1, 1):
        ctx.new_path(); ctx.arc(hx + sg * 112 * p["s"], hy + 55 * s, 52 * p["s"] * k, 0, 2 * math.pi)
        fill_out(ctx, SKIN, 8 * p["s"])
        ctx.new_path(); ctx.arc(hx + sg * 118 * p["s"], hy + 60 * s, 26 * p["s"] * k, 0, 2 * math.pi)
        ctx.set_source_rgba(*PINK, 0.6 * k); ctx.fill()


def wink(ctx, p, side=1):
    hx, hy = head_pos(p)
    s = p["s"]
    ex = hx + side * 62 * s; ey = hy - 15 * s
    ctx.new_path(); ctx.arc(ex, ey, 58 * s * p["es"], 0, 2 * math.pi); ctx.set_source_rgb(*SKIN); ctx.fill()
    ctx.new_path(); ctx.arc(ex, ey + 22 * s, 40 * s, math.pi * 1.15, math.pi * 1.85)
    ctx.set_source_rgb(*OUT); ctx.set_line_width(15 * s); ctx.stroke()


def freeze_fx(ctx, k, col=ICE):
    if k <= 0:
        return
    ctx.save(); ctx.identity_matrix()
    ctx.set_operator(cairo.OPERATOR_HSL_SATURATION)
    ctx.set_source_rgba(0.5, 0.5, 0.5, 0.85 * k); ctx.paint()
    ctx.set_operator(cairo.OPERATOR_OVER)
    ctx.set_source_rgba(*col, 0.2 * k); ctx.paint()
    ctx.restore()


def ripple(ctx, t, t0, x, y, col=WHITE):
    d = t - t0
    if 0 <= d < 0.7:
        for k in (0, 0.12):
            dd = d - k
            if dd > 0:
                ctx.new_path(); ctx.arc(x, y, 60 + dd * 2600, 0, 2 * math.pi)
                ctx.set_source_rgba(*col, 0.8 * (1 - d / 0.7)); ctx.set_line_width(28 * (1 - d / 0.7) + 4); ctx.stroke()


def stopwatch(ctx, x, y, r, val, k=1.0, frozen=True, pulse=0.0):
    if k <= 0.01:
        return
    ctx.save(); ctx.translate(x, y); sc = k * (1 + 0.15 * pulse); ctx.scale(sc, sc)
    rrect(ctx, -22, -r - 40, 44, 34, 8); fill_out(ctx, GREY, 6)
    ctx.new_path(); ctx.arc(0, 0, r, 0, 2 * math.pi); fill_out(ctx, WHITE, 10)
    an = -math.pi / 2 + val * 2 * math.pi / 60
    line(ctx, [(0, 0), (math.cos(an) * r * 0.78, math.sin(an) * r * 0.78)], 9, RED)
    ctx.new_path(); ctx.arc(0, 0, 9, 0, 2 * math.pi); ctx.set_source_rgb(*OUT); ctx.fill()
    ctx.restore()
    if frozen:
        text_out(ctx, "II", x + r * 0.95 * k, y - r * 0.8 * k, 50 * k, ICE, sw=8)


def air_bar(ctx, x, y, lvl, t, a=1.0):
    if a <= 0:
        return
    ctx.new_path(); rrect(ctx, x - 300, y - 48, 600, 96, 30); fill_out(ctx, rgb("1b1b30"), 8)
    col = GREEN if lvl > 0.5 else (YEL if lvl > 0.25 else RED)
    blink = lvl > 0.25 or int(t * 8) % 2 == 0
    if lvl > 0.005 and blink:
        rrect(ctx, x - 284, y - 32, max(16, 568 * lvl), 64, 22); ctx.set_source_rgb(*col); ctx.fill()
    text_out(ctx, "LUFT", x, y + 22, 56, WHITE, sw=8)


def cup(ctx, x, y, rot=0.0, s=1.0, steam=0.0, t=0.0):
    ctx.new_path(); ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s)
    ctx.new_path(); ctx.arc(62, -5, 34, -math.pi / 2, math.pi / 2); ctx.set_source_rgb(*OUT); ctx.set_line_width(26); ctx.stroke()
    ctx.new_path(); ctx.arc(62, -5, 34, -math.pi / 2, math.pi / 2); ctx.set_source_rgb(*rgb("F2EEE8")); ctx.set_line_width(12); ctx.stroke()
    rrect(ctx, -60, -60, 120, 125, 18); fill_out(ctx, rgb("F2EEE8"), 8)
    rrect(ctx, -45, -48, 90, 22, 8); ctx.set_source_rgb(*rgb("7A4A2A")); ctx.fill()
    ctx.new_path(); ctx.arc(0, 15, 18, 0, 2 * math.pi); ctx.set_source_rgb(*RED); ctx.fill()
    ctx.restore()
    if steam > 0:
        for i in range(3):
            ph = (t * 0.8 + i / 3) % 1
            line(ctx, [(x - 30 + i * 30 + 10 * math.sin(ph * 6 + i), y - 80 - ph * 120),
                       (x - 30 + i * 30 - 10 * math.sin(ph * 6 + i), y - 120 - ph * 120)], 8, WHITE, 0.5 * steam * (1 - ph))


def table(ctx, x, w=520, top=FLOOR - 360):
    ctx.new_path()
    for lx in (x - w / 2 + 40, x + w / 2 - 70):
        rrect(ctx, lx, top, 30, FLOOR - top, 8); fill_out(ctx, rgb("8B5A3C"), 7)
    rrect(ctx, x - w / 2, top - 30, w, 44, 14); fill_out(ctx, rgb("B07A4A"), 8)


def kitchen_bg(ctx):
    ctx.new_path(); ctx.rectangle(-600, -600, W + 1200, FLOOR + 600); ctx.set_source_rgb(*rgb("3a4a6e")); ctx.fill()
    for i in range(-2, 12):
        ctx.rectangle(i * 120, 0, 4, FLOOR); ctx.set_source_rgba(1, 1, 1, 0.04); ctx.fill()
    ctx.new_path(); rrect(ctx, 640, 560, 330, 300, 12); fill_out(ctx, rgb("9fd3ff"), 9)
    line(ctx, [(805, 560), (805, 860)], 8); line(ctx, [(640, 710), (970, 710)], 8)
    ctx.rectangle(-600, FLOOR, W + 1200, H); ctx.set_source_rgb(*rgb("6b5345")); ctx.fill()
    line(ctx, [(-600, FLOOR), (W + 600, FLOOR)], 6, rgb("4a3a30"))


def fries(ctx, x, y, s=1.0, rot=0.0):
    ctx.new_path(); ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s)
    for i in range(6):
        rrect(ctx, -50 + i * 18, -95 - (i % 3) * 14, 16, 90, 5); fill_out(ctx, rgb("FFD34D"), 4)
    ctx.new_path(); ctx.move_to(-60, -30); ctx.line_to(60, -30); ctx.line_to(45, 60); ctx.line_to(-45, 60); ctx.close_path()
    fill_out(ctx, RED, 7)
    ctx.restore()


def fish_hook(ctx, x, y, a=1.0, swing=0.0):
    ctx.save(); ctx.translate(x, y); ctx.rotate(swing)
    line(ctx, [(0, -1400), (0, 0)], 5, WHITE, 0.8 * a)
    ctx.new_path(); ctx.move_to(0, 0); ctx.line_to(0, 90); ctx.arc_negative(-45, 90, 45, 0, math.pi)
    ctx.line_to(-90, 60)
    ctx.set_source_rgba(*OUT, a); ctx.set_line_width(26); ctx.stroke_preserve()
    ctx.set_source_rgba(0.85, 0.85, 0.9, a); ctx.set_line_width(12); ctx.stroke()
    ctx.restore()


def school_bg(ctx):
    ctx.new_path(); ctx.rectangle(-600, -600, W + 1200, FLOOR + 600); ctx.set_source_rgb(*rgb("2f5d50")); ctx.fill()
    rrect(ctx, 120, 540, 840, 360, 10); fill_out(ctx, rgb("1f3b33"), 12, rgb("8B5A3C"))
    text_out(ctx, "TEST", 540, 700, 110, WHITE, 0.8, sw=1)
    text_out(ctx, "2 + 2 = ?", 540, 820, 70, WHITE, 0.7, sw=1)
    ctx.rectangle(-600, FLOOR, W + 1200, H); ctx.set_source_rgb(*rgb("8a6a50")); ctx.fill()


def desk(ctx, x, paper=0.0, grade=None, gk=0.0):
    ctx.new_path(); rrect(ctx, x - 160, FLOOR - 260, 320, 34, 10); fill_out(ctx, rgb("C69C6D"), 7)
    for lx in (x - 130, x + 110):
        rrect(ctx, lx, FLOOR - 230, 22, 230, 6); fill_out(ctx, rgb("707090"), 6)
    ctx.save(); ctx.translate(x, FLOOR - 275); ctx.scale(1, 0.35)
    rrect(ctx, -90, -110, 180, 220, 6); fill_out(ctx, WHITE, 6)
    ctx.restore()
    if grade and gk > 0:
        text_out(ctx, grade, x + 30, FLOOR - 330, 110 * eback(gk), RED, sw=10)


def street_bg(ctx, off=0.0, sky=True):
    if sky:
        g = cairo.LinearGradient(0, 0, 0, FLOOR)
        g.add_color_stop_rgb(0, 0.33, 0.55, 0.85); g.add_color_stop_rgb(1, 0.65, 0.8, 0.95)
        ctx.rectangle(-600, -600, W + 1200, FLOOR + 600); ctx.set_source(g); ctx.fill()
        skyline(ctx, off, base=FLOOR - 40, a=0.45, sc=0.9)
    ctx.rectangle(-600, FLOOR - 40, W + 1200, 90); ctx.set_source_rgb(*rgb("C9C3B6")); ctx.fill()
    line(ctx, [(-600, FLOOR + 50), (W + 600, FLOOR + 50)], 10, rgb("8a857a"))
    ctx.rectangle(-600, FLOOR + 55, W + 1200, H); ctx.set_source_rgb(*rgb("44444f")); ctx.fill()
    for i in range(-2, 9):
        xx = i * 220 - (off % 220)
        rrect(ctx, xx, FLOOR + 240, 120, 18, 9); ctx.set_source_rgb(*WHITE); ctx.fill()


def track_bg(ctx):
    sunny_bg(ctx, True)
    ctx.rectangle(-600, FLOOR, W + 1200, H); ctx.set_source_rgb(*rgb("C0583A")); ctx.fill()
    for i in range(4):
        line(ctx, [(-600, FLOOR + 60 + i * 90), (W + 600, FLOOR + 60 + i * 90)], 6, WHITE, 0.7)


def kev(**kw):
    d = dict(body=KEV, cap=True, euro=True); d.update(kw); return bob(**d)


def lena(**kw):
    d = dict(body=LENA, s=1.1); d.update(kw); return bob(**d)


# ------------------------------------------------------------------ captions
CAPTIONS_RAW = [
    "Was wäre, wenn die *Zeit* stehen bleibt, sobald du die *Luft* *anhältst?*",
    "Bob merkte es, als ihm eine *Tasse* vom Tisch fiel…",
    "Er hielt die Luft an… und die Tasse *schwebte!*",
    "Bob war *begeistert!*",
    "Pommes *klauen.* Jedes *Rennen* gewinnen. *Nie* zu spät.",
    "In der Schule schrieb er einfach *ab.*",
    "Doch es gab einen *Haken.*",
    "Die Zeit stand nur still, solange er *nicht* *atmete.*",
    "Dann sah Bob, wie *Lena* stolperte… direkt vor ein *Auto!*",
    "Bob hielt die *Luft* *an!*",
    "Alles *erstarrte.* Er rannte *los.*",
    "Zehn Sekunden… zwanzig… seine Lunge *brannte.*",
    "Er zog Lena zur Seite – und brach *zusammen.*",
    "Er atmete aus… und die Zeit lief *weiter.*",
    "Lena war *gerettet.* Sie umarmte ihn *ganz* *fest.*",
    "Doch dann flüsterte Lena: *„Du* *kannst* *das* *also* *auch?“*",
]
CAPTIONS = [(ST[i], ST[i + 1], txt) for i, txt in enumerate(CAPTIONS_RAW)]
IMPACTS = []


# ------------------------------------------------------------------ scenes
# Each returns dict(world=[...], frz=0..1, top=[...], ui=[...], cam=dict, post=[...])

def S0(t, u, d):
    w, top, ui = [], [], []
    tf = U(0, 1.2)          # freeze on "Zeit"
    tt = min(u, tf)
    frz = eo(prog(u, tf, tf + 0.25))
    w.append(lambda c: sunny_bg(c))
    w.append(lambda c: tree(c, 140, 1.0, 0.04 * math.sin(tt * 3)))
    # bouncing ball, birds, falling leaves – all freeze
    bx = 1000 - tt * 180; by = FLOOR - 40 - abs(math.sin(tt * 4.2)) * 520
    w.append(lambda c: (c.new_path(), c.arc(bx, by, 48, 0, 2 * math.pi), fill_out(c, rgb("FF6B6B"), 8)))
    for i in range(3):
        xx = (tt * 260 + i * 330) % 1300 - 100; yy = 700 + i * 90 + 25 * math.sin(tt * 6 + i)
        wing = math.sin(tt * 18 + i) * 30
        w.append(lambda c, xx=xx, yy=yy, wing=wing: line(c, [(xx - 40, yy - wing), (xx, yy), (xx + 40, yy - wing)], 9))
    for i in range(5):
        lx = 80 + i * 210 + 30 * math.sin(tt * 2 + i); ly = 560 + ((tt * 160 + i * 190) % 900)
        w.append(lambda c, lx=lx, ly=ly, i=i: (c.new_path(), c.save(), c.translate(lx, ly), c.rotate(tt * 2 + i), c.scale(1.6, 0.8),
                                              c.arc(0, 0, 18, 0, 2 * math.pi), c.restore(), fill_out(c, rgb("F2A33A"), 5)))
    inh = eo(prog(u, 0.55, 1.15))
    p = bob(x=420, mouth="o" if u < 1.15 else "line", ma=0.7, es=1.0 + 0.25 * inh, sy=1 + 0.05 * inh, sx=1 + 0.05 * inh,
            look=(0.6, -0.3), arm_l=-0.12 - 0.5 * inh, arm_r=0.12 + 0.5 * inh, brow=0.3 * inh)
    if u > tf + 0.4:
        p.update(look=(0.9 * math.sin((u - tf) * 2.5), -0.2), es=1.3)
    top.append(lambda c: puffer(c, p, eback(prog(u, 1.0, 1.25))))
    hx, hy = head_pos(p)
    ui.append(lambda c: ripple(c, t, ST[0] + tf, hx, hy))
    ui.append(lambda c: stopwatch(c, 900, 1660, 90, tt * 6, eback(prog(u, tf, tf + 0.3))))
    return dict(world=w, frz=frz, top=top, ui=ui, cam=dict(z=1.0 + 0.05 * u / d))


def S1(t, u, d):
    w, top, ui = [], [], []
    w.append(kitchen_bg)
    w.append(lambda c: table(c, 640))
    knock = U(1, 6.3)
    # Bob reaches for the newspaper/plate, elbow knocks cup
    k = eio(prog(u, knock - 0.5, knock))
    p = bob(x=330, mouth="smile", ma=0.6, look=(0.8, 0.2), arm_r=lerp(0.12, 1.7, k) + 0.1 * math.sin(u * 3), head_rot=0.05 * math.sin(u * 2))
    if u > knock + 0.15:
        p.update(mouth="o", ma=1.2, es=1.35, brow=0.6, look=(0.9, 0.6), arm_l=-0.6, arm_r=1.0)
    # cup slides to the edge, then teeters
    cx = 560 if u < knock else lerp(560, 860, eo(prog(u, knock, knock + 0.35)))
    rot = 0.0 if u < knock + 0.35 else 0.35 * math.sin((u - knock) * 16) * (0.6 + 0.4 * prog(u, knock + 0.35, d))
    w.append(lambda c: cup(c, cx, FLOOR - 455, rot, 1.0, 1.0, t))
    w.append(lambda c: draw_bob(c, p))
    if u > knock:
        ui.append(lambda c: dust(c, t, ST[1] + knock, 600, FLOOR - 400))
        ui.append(lambda c: text_out(c, "!", 900, FLOOR - 640, 130 * eback(prog(u, knock + 0.3, knock + 0.5)), YEL))
    z = 1.0 + 0.25 * eio(prog(u, knock + 0.2, d))
    return dict(world=w, top=top, ui=ui, cam=dict(z=z, fx=lerp(540, 700, prog(z, 1, 1.25)), fy=lerp(960, 1100, prog(z, 1, 1.25))))


def S2(t, u, d):
    w, top, ui = [], [], []
    tf = U(2, 8.45)
    w.append(kitchen_bg)
    w.append(lambda c: table(c, 640))
    fall = min(u, tf) - 0.2
    cy = FLOOR - 455 + 520 * max(0, fall) ** 2
    cx = 870 + 60 * max(0, fall)
    crot = 0.35 + 3.0 * max(0, fall)
    frz = eo(prog(u, tf, tf + 0.25))
    w.append(lambda c: cup(c, cx, cy, crot, 1.0, 0.0, t))
    # coffee drops frozen mid-air
    for i in range(5):
        dx = (i - 2) * 26; dy = -40 - i * 18
        w.append(lambda c, dx=dx, dy=dy: (c.new_path(), c.arc(cx + dx - 60, cy + dy - 40, 11, 0, 2 * math.pi), c.set_source_rgb(*rgb("7A4A2A")), c.fill()))
    p = bob(x=430, mouth="o", ma=1.3, es=1.4, brow=0.7, look=(0.9, 0.4), arm_l=-1.0, arm_r=1.2)
    pk = 0
    if u > tf - 0.1:
        pk = eback(prog(u, tf - 0.15, tf + 0.05))
        p.update(mouth="line", ma=0.5, es=1.2)
    if u > tf + 0.6:
        # Bob walks up and pokes the floating cup
        k = eio(prog(u, tf + 0.6, tf + 1.4))
        p.update(x=lerp(430, 580, k), look=(0.9, 0.2), es=1.45 + 0.05 * math.sin(u * 8), brow=0.2)
        if 0 < k < 1:
            walk(p, u, 12, 0.3)
        poke = max(0, math.sin((u - tf - 1.5) * 9)) if u > tf + 1.5 else 0
        p["arm_r"] = 1.6 + 0.35 * poke
    top.append(lambda c: puffer(c, p, pk))
    hx, hy = head_pos(p)
    ui.append(lambda c: ripple(c, t, ST[2] + tf, cx, cy))
    if u > U(2, 9.76):
        ui.append(lambda c: [sparkle(c, cx + math.cos(t * 2 + a) * 150, cy + math.sin(t * 2 + a) * 150, 30) for a in (0, 2.1, 4.2)])
        ui.append(lambda c: text_out(c, "WOW…", 420, 1660, 90 * eback(prog(u, U(2, 9.8), U(2, 10.0))), WHITE))
    ui.append(lambda c: stopwatch(c, 900, 1700, 80, 12, eback(prog(u, tf, tf + 0.3))))
    return dict(world=w, frz=frz, top=top, ui=ui, cam=dict(z=1.25 - 0.2 * eio(prog(u, 0, 0.6)) + 0.05 * u / d, fx=700, fy=1050))


def S3(t, u, d):
    w, top, ui = [], [], []
    w.append(lambda c: spot(c, 540, 1.0))
    bt = u * 9
    p = bob(x=540 + 120 * math.sin(u * 3), y=FLOOR - abs(math.sin(bt)) * 140, mouth="grin", ma=1.0, happy=True,
            arm_l=-2.7 + 0.4 * math.sin(bt), arm_r=2.7 - 0.4 * math.sin(bt), leg_l=0.4 * math.sin(bt), leg_r=-0.4 * math.sin(bt),
            head_rot=0.2 * math.sin(bt), blush=0.7)
    w.append(lambda c: draw_bob(c, p))
    w.append(lambda c: confetti(c, t, ST[3]))
    ui.append(lambda c: text_out(c, "JAAA!", 540, 1730, 140 * eback(prog(u, 0.6, 0.9)) * (1 + 0.06 * math.sin(t * 20)), YEL, sw=18))
    for i in range(6):
        an = i * math.pi / 3 + t * 1.5
        ui.append(lambda c, an=an: star(c, 540 + math.cos(an) * 380, 1050 + math.sin(an) * 300, 34, an, YEL))
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.0 + 0.04 * math.sin(u * 6)))


def S4(t, u, d):
    w, top, ui = [], [], []
    b1, b2 = U(4, 15.42), U(4, 16.84)
    if u < b1:
        # Kevin frozen mid-bite, Bob takes his fries
        k = prog(u, 0.0, b1)
        w.append(lambda c: sunny_bg(c))
        kv = kev(x=840, mouth="o", ma=1.2, look=(0.8, -0.4), arm_r=1.9, mirror=True, head_rot=-0.1)
        w.append(lambda c: draw_bob(c, kv))
        kx, ky = hand_pos(kv)
        p = bob(x=lerp(120, 360, eio(prog(k, 0, 0.5))), mouth="grin", ma=0.7, look=(0.8, -0.3), arm_r=lerp(0.12, 1.6, eo(prog(k, 0.4, 0.6))))
        if k < 0.5:
            walk(p, u, 14, 0.3); p["arm_r"] = 0.3
        px, py = hand_pos(p)
        grab = eo(prog(k, 0.6, 0.85))
        fx = lerp(kx - 40, px + 20, grab); fy = lerp(ky - 20, py - 20, grab)
        top.append(lambda c: puffer(c, p, 1.0))
        top.append(lambda c: fries(c, fx, fy, 1.0, 0.2 * (1 - grab)))
        frz = 1.0
    elif u < b2:
        k = prog(u, b1, b2)
        w.append(track_bg)
        rx = 1200 - 900 * eio(k)
        for col, x0, i in ((TOM, 420, 0), (ALI, 640, 1)):
            r = bob(x=x0, s=0.95, body=col, mouth="grin", ma=0.9, leg_l=0.6, leg_r=-0.6, arm_l=-0.8, arm_r=0.8, rot=0.15, look=(0.9, 0))
            w.append(lambda c, r=r: draw_bob(c, r))
        w.append(lambda c: (line(c, [(960, FLOOR - 650), (960, FLOOR)], 12, WHITE), text_out(c, "ZIEL", 960, FLOOR - 680, 60, WHITE)))
        p = bob(x=lerp(200, 860, eo(k)), mouth="grin", ma=0.7, look=(0.9, 0), es=1.1)
        walk(p, u, 10, 0.35)
        top.append(lambda c: puffer(c, p, 1.0))
        frz = 1.0 if k < 0.8 else 1 - eo(prog(k, 0.8, 0.95))
        if k > 0.75:
            ui.append(lambda c: text_out(c, "1.", 660, 640, 150 * eback(prog(k, 0.75, 0.9)), GOLD, sw=18))
    else:
        k = prog(u, b2, d)
        w.append(kitchen_bg)
        w.append(lambda c: wall_clock(c, 300, 680, 7.95 * 2 * math.pi / 12 * 1.0 / 1.0, 1.0))
        w.append(lambda c: (rrect(c, 700, FLOOR - 640, 260, 640, 12), fill_out(c, rgb("8B5A3C"), 9), text_out(c, "SCHULE", 830, FLOOR - 670, 54, WHITE)))
        p = bob(x=lerp(150, 800, eio(prog(k, 0, 0.75))), mouth="grin", ma=0.8, look=(0.9, 0), happy=k > 0.75)
        walk(p, u, 13, 0.35 * (1 - prog(k, 0.7, 0.8)))
        top.append(lambda c: puffer(c, p, 1.0 - eo(prog(k, 0.75, 0.85))))
        frz = 1.0 - eo(prog(k, 0.75, 0.85))
        if k > 0.8:
            ui.append(lambda c: text_out(c, "PÜNKTLICH!", 540, 760, 100 * eback(prog(k, 0.8, 0.92)), GREEN))
    return dict(world=w, frz=frz, top=top, ui=ui, cam=dict(z=1.02 + 0.03 * math.sin(u * 4)))


def S5(t, u, d):
    w, top, ui = [], [], []
    w.append(school_bg)
    for x, col, extra in ((330, MIA, dict(bow=True)), (750, TOM, {})):
        f = bob(x=x, y=FLOOR - 40, s=0.75, body=col, sit=1.0, mouth="line", look=(0, 0.8), head_dy=10, arm_r=2.0, **extra)
        w.append(lambda c, f=f: draw_bob(c, f))
        w.append(lambda c, x=x: desk(c, x))
    path = [(120, 0.0), (330, 0.25), (330, 0.45), (750, 0.65), (750, 0.82), (920, 1.0)]
    k = prog(u, 0, d - 0.25)
    for (x0, k0), (x1, k1) in zip(path, path[1:]):
        if k0 <= k <= k1:
            bx = lerp(x0, x1, eio(prog(k, k0, k1))); moving = x0 != x1
            break
    else:
        bx, moving = 920, False
    p = bob(x=bx + (0 if moving else 0), y=FLOOR - (0 if moving else 0), s=0.95, mouth="smile", ma=0.6, look=(0.3, 0.9) if not moving else (0.9, 0),
            es=1.1, arm_r=1.4)
    if moving:
        walk(p, u, 14, 0.3)
    else:
        p.update(head_rot=0.15 * math.sin(u * 10), rot=0.12)
    top.append(lambda c: puffer(c, p, 1.0))
    frz = 1.0 - eo(prog(k, 0.92, 1.0))
    if k > 0.9:
        ui.append(lambda c: text_out(c, "1+", 600, 1060, 160 * eback(prog(u, d - 0.7, d - 0.45)), RED, sw=18))
    else:
        ui.append(lambda c: text_out(c, "psst…", bx + 150, 1010, 56, WHITE, 0.9))
    return dict(world=w, frz=frz, top=top, ui=ui, cam=dict(z=1.0 + 0.05 * u / d))


def S6(t, u, d):
    w, top, ui = [], [], []
    w.append(lambda c: spot(c, 540, 0.8))
    p = bob(x=540, mouth="line", ma=0.6, look=(0, -0.6), brow=0.5)
    hk = eo(prog(u, 0.25, 0.75))
    if u > 0.75:
        p.update(es=1.45, mouth="o", ma=1.0, brow=0.8, look=(0, -0.9))
    w.append(lambda c: draw_bob(c, p))
    hy = lerp(-400, 470, hk)
    ui.append(lambda c: fish_hook(c, 560, hy, 1.0, 0.12 * math.sin(u * 5) * (1 - prog(u, 1.0, 1.8))))
    post = [lambda c: overlay(c, (0.02, 0.02, 0.1), 0.35)]
    return dict(world=w, top=top, ui=ui, post=post, cam=dict(z=1.0 + 0.25 * eio(prog(u, 0.6, d)), fx=540, fy=760, ax=540, ay=900))


def S7(t, u, d):
    w, top, ui = [], [], []
    tf, te = 0.15, U(7, 25.1)
    w.append(lambda c: sunny_bg(c))
    lvl = 1 - prog(u, tf, te)
    tt = u if u < tf else (tf if u < te else tf + (u - te))
    for i in range(3):
        xx = (tt * 300 + i * 330 + 200) % 1300 - 100; yy = 720 + i * 90
        wing = math.sin(tt * 18 + i) * 30
        w.append(lambda c, xx=xx, yy=yy, wing=wing: line(c, [(xx - 40, yy - wing), (xx, yy), (xx + 40, yy - wing)], 9))
    frz = 1.0 if tf < u < te else (0.0 if u >= te + 0.2 else (1 - prog(u, te, te + 0.2) if u >= te else prog(u, 0, tf)))
    p = bob(x=540, mouth="line", ma=0.6, es=1.1 + 0.3 * (1 - lvl), look=(0, -0.3), rage=0.8 * (1 - lvl) if u < te else 0,
            brow=0.6 * (1 - lvl), jx=0)
    if lvl < 0.35 and u < te:
        p["x"] += 6 * math.sin(u * 60)
    if u >= te:
        p.update(mouth="o", ma=1.5, es=1.2, rage=0, look=(0, 0), sy=1 - 0.08 * math.sin(prog(u, te, te + 0.4) * math.pi))
    pk = 1.0 if u < te else 0.0
    top.append(lambda c: puffer(c, p, pk))
    hx, hy = head_pos(p)
    if lvl < 0.5 and u < te:
        top.append(lambda c: sweat(c, hx, hy, u, S))
    if u >= te:
        ui.append(lambda c: puff(c, hx + 60, hy + 80, t, ST[7] + te, 1.0))
        ui.append(lambda c: text_out(c, "HAAAH!", 760, 840, 90 * eback(prog(u, te, te + 0.2)), WHITE))
    ui.append(lambda c: air_bar(c, 540, 1700, lvl, t))
    return dict(world=w, frz=frz, top=top, ui=ui, cam=dict(z=1.0 + 0.08 * prog(u, 0, te)))


def S8(t, u, d):
    w, top, ui = [], [], []
    trip, carT = U(8, 28.4), U(8, 29.3)
    w.append(lambda c: street_bg(c, u * 40))
    # Lena walks, trips and falls onto the road
    if u < trip:
        L = lena(x=lerp(660, 820, u / trip), s=0.95, mouth="smile", ma=0.6, look=(0.8, 0))
        walk(L, u, 11, 0.3)
    else:
        k = prog(u, trip, trip + 0.6)
        L = lena(x=lerp(820, 760, eo(k)), y=lerp(FLOOR, FLOOR + 210, ei(k)), s=0.95, rot=lerp(0, -1.45, ei(k)),
                 mouth="o", ma=1.2, es=1.3, brow=0.6, arm_l=-2.4, arm_r=2.0, look=(0, -0.5))
    w.append(lambda c: draw_bob(c, L))
    p = bob(x=250, mouth="smile", ma=0.6, look=(0.8, 0), arm_r=2.6 + 0.3 * math.sin(u * 12) if u < trip else 0.12)
    if u > trip + 0.2:
        p.update(mouth="o", ma=1.4, es=1.45, brow=0.8, look=(0.9, 0.3), arm_l=-2.4, arm_r=2.4)
    w.append(lambda c: draw_bob(c, p))
    if u > carT - 0.5:
        k = prog(u, carT - 0.5, d + 0.5)
        cxp = lerp(1500, 1000, eo(k))
        w.append(lambda c: car(c, cxp, FLOOR + 240, 1.05, 0, rgb("4CC9F0"), mirror=True, t=t))
        ui.append(lambda c: honk(c, t, ST[8] + carT + 0.1, 1050, FLOOR - 40, "HUP! HUP!", 80))
        post = [lambda c: overlay(c, (0.9, 0.1, 0.1), 0.18 * (0.5 + 0.5 * math.sin(u * 16)) * prog(u, carT, carT + 0.2))]
    else:
        post = []
    if u > trip:
        ui.append(lambda c: text_out(c, "!!", 470, 760, 120 * eback(prog(u, trip + 0.2, trip + 0.4)), YEL))
    z = 1.0 + 0.12 * eio(prog(u, trip, d))
    return dict(world=w, top=top, ui=ui, post=post, cam=dict(z=z, fx=640, fy=1150))


def S9(t, u, d):
    w, top, ui = [], [], []
    tf = U(9, 31.4)
    w.append(lambda c: street_bg(c, 0))
    w.append(lambda c: car(c, 1100, FLOOR + 240, 1.05, 0, rgb("4CC9F0"), mirror=True, t=t))
    inh = eo(prog(u, 0.1, tf))
    p = bob(x=380, mouth="o", ma=1.0 + 0.4 * inh, es=1.3, brow=-0.6 * inh, look=(0.9, 0.3), sy=1 + 0.06 * inh, sx=1 + 0.06 * inh,
            arm_l=-0.4, arm_r=0.4)
    pk = eback(prog(u, tf - 0.1, tf + 0.1))
    if u > tf:
        p.update(mouth="line", ma=0.4)
    frz = eo(prog(u, tf, tf + 0.25))
    top.append(lambda c: puffer(c, p, pk))
    hx, hy = head_pos(p)
    ui.append(lambda c: ripple(c, t, ST[9] + tf, hx, hy))
    z = lerp(1.0, 1.55, eio(prog(u, 0, tf)))
    return dict(world=w, frz=frz, top=top, ui=ui, cam=dict(z=z, fx=lerp(540, hx, prog(z, 1, 1.55)), fy=lerp(960, hy + 230, prog(z, 1, 1.55))))


def S10(t, u, d):
    w, top, ui = [], [], []
    run = U(10, 33.36)
    w.append(lambda c: street_bg(c, 0))
    L = lena(x=760, y=FLOOR + 210, s=0.95, rot=-1.45, mouth="o", ma=1.2, es=1.3, brow=0.6, arm_l=-2.4, arm_r=2.0, look=(0, -0.5))
    w.append(lambda c: draw_bob(c, L))
    w.append(lambda c: car(c, 1100, FLOOR + 240, 1.05, 0, rgb("4CC9F0"), mirror=True, t=t))
    w.append(lambda c: speed_lines(c, 1450, FLOOR + 260, -1, 0.9, 3, 0))
    if u < run:
        p = bob(x=110, mouth="line", ma=0.4, es=1.3, brow=-0.5, look=(0.9 * math.sin(u * 3), 0))
    else:
        k = prog(u, run, d)
        p = bob(x=lerp(110, 230, eo(k)), mouth="line", ma=0.4, es=1.3, brow=-0.7, look=(0.9, 0.3), rot=0.12)
        walk(p, u, 22, 0.6)
        ui.append(lambda c: speed_lines(c, p["x"], FLOOR - 200, 1, 1, 6, u))
    top.append(lambda c: puffer(c, p, 1.0))
    pan = eio(prog(u, 0, run))
    return dict(world=w, frz=1.0, top=top, ui=ui,
                cam=dict(z=1.2 - 0.15 * pan, fx=lerp(900, 540, pan), fy=1100))


def S11(t, u, d):
    w, top, ui = [], [], []
    t20, burn = U(11, 35.84), U(11, 37.12)
    w.append(lambda c: street_bg(c, 0))
    k = prog(u, 0, d)
    lx = lerp(760, 700, eio(k))
    L = lena(x=lx, y=FLOOR + 210, s=0.95, rot=-1.45, mouth="o", ma=1.2, es=1.3, brow=0.6, arm_l=-2.4, arm_r=2.0, look=(0, -0.5))
    w.append(lambda c: draw_bob(c, L))
    w.append(lambda c: car(c, 1100, FLOOR + 240, 1.05, 0, rgb("4CC9F0"), mirror=True, t=t))
    strain = k
    p = bob(x=lx - 500 + 8 * math.sin(u * 40) * strain, y=FLOOR + 60, mouth="line", ma=0.4, es=1.2 + 0.2 * strain, brow=0.9,
            look=(0.9, 0.5), rot=-0.22, arm_l=1.7, arm_r=1.9, leg_l=-0.5, leg_r=0.5, rage=0.3 + 0.7 * strain)
    top.append(lambda c: puffer(c, p, 1.0 + 0.1 * math.sin(u * 20) * strain))
    hx, hy = head_pos(p)
    top.append(lambda c: sweat(c, hx, hy, u, S))
    val = 10 if u < t20 else 20
    pulse = max(0, 1 - (u if u < t20 else u - t20) * 4)
    hb = 0.5 + 0.5 * math.sin(u * 9)
    post = [lambda c: vignette(c, (0.8, 0.0, 0.05), (0.25 + 0.35 * prog(u, burn - 0.3, burn + 0.3)) * hb),
            lambda c: stopwatch(c, 380, 1640, 95, val, 1.0, True, pulse),
            lambda c: text_out(c, f"{val} s", 640, 1675, 120 * (1 + 0.2 * pulse), WHITE, sw=14),
            lambda c: air_bar(c, 540, 1830, lerp(0.3, 0.02, strain), t)]
    return dict(world=w, frz=1.0, top=top, ui=ui, post=post,
                cam=dict(z=1.08 + 0.08 * strain, fx=500, fy=1080 + 20 * math.sin(u * 2)))


def vignette(c, col, a):
    if a <= 0:
        return
    g = cairo.RadialGradient(540, 960, 380, 540, 960, 1150)
    g.add_color_stop_rgba(0, *col, 0); g.add_color_stop_rgba(1, *col, a)
    c.set_source(g); c.paint()


def S12(t, u, d):
    w, top, ui = [], [], []
    pull_end, col = U(12, 39.4), U(12, 39.96)
    w.append(lambda c: street_bg(c, 0))
    w.append(lambda c: car(c, 1100, FLOOR + 240, 1.05, 0, rgb("4CC9F0"), mirror=True, t=t))
    k = eio(prog(u, 0.1, pull_end))
    L = lena(x=lerp(700, 790, k), y=lerp(FLOOR + 210, FLOOR - 20, k), s=0.95, rot=lerp(-1.45, -1.5, k),
             mouth="o", ma=1.2, es=1.3, brow=0.6, arm_l=-2.4, arm_r=2.0, look=(0, -0.5))
    w.append(lambda c: draw_bob(c, L))
    if u < col:
        p = bob(x=lerp(200, 170, k), y=FLOOR + 60 * (1 - k), mouth="line", ma=0.4, es=1.3, brow=0.9, look=(0.9, 0.3),
                rot=lerp(-0.22, -0.35, k), arm_l=1.7, arm_r=lerp(1.9, 2.6, k), rage=1.0)
        if u > pull_end:
            kk = prog(u, pull_end, col)
            p.update(rot=lerp(-0.35, 0.0, kk), es=lerp(1.3, 0.8, kk), look=(0, 0), blink=lerp(1, 0.3, kk), arm_l=-0.2, arm_r=0.2)
        top.append(lambda c: puffer(c, p, 1.0))
    else:
        kk = eo(prog(u, col, col + 0.35))
        p = bob(x=170, mouth="frown", ma=0.5, es=1.0, blink=0.2, sit=kk, head_dy=30 * kk, head_rot=0.35 * kk,
                stars=1.0 if kk >= 1 else 0, t=u, arm_l=-0.5, arm_r=0.5, rage=0.5)
        top.append(lambda c: draw_bob(c, p))
        ui.append(lambda c: dust(c, t, ST[12] + col + 0.35, 170, FLOOR))
    return dict(world=w, frz=1.0, top=top, ui=ui, cam=dict(z=1.05, fx=520, fy=1080))


def S13(t, u, d):
    w, top, ui = [], [], []
    ex, go = U(13, 41.2), U(13, 43.44)
    w.append(lambda c: street_bg(c, 0))
    if u < go + 0.3:
        L = lena(x=790, y=FLOOR - 20, s=0.95, rot=-1.5, mouth="o", ma=1.0, es=1.2, look=(0, -0.5))
    else:
        L = lena(x=700, s=0.95, sit=eo(prog(u, go + 0.3, go + 0.6)), mouth="o", ma=1.1, es=1.35, look=(-0.9, 0.3), brow=0.5, mirror=True)
    w.append(lambda c: draw_bob(c, L))
    if u < go:
        w.append(lambda c: car(c, 1100, FLOOR + 240, 1.05, 0, rgb("4CC9F0"), mirror=True, t=t))
    else:
        cx = lerp(1100, -900, ei(prog(u, go, go + 0.7)))
        w.append(lambda c: car(c, cx, FLOOR + 240, 1.05, 0, rgb("4CC9F0"), mirror=True, t=t))
        w.append(lambda c: speed_lines(c, cx + 400, FLOOR + 260, -1, 1, 5, u))
    br = prog(u, ex, ex + 0.6)
    p = bob(x=170, sit=1.0, mouth="o" if u > ex else "frown", ma=1.6 - 0.6 * br if u > ex else 0.5, blink=0.25 if u < ex else 1.0,
            head_dy=30 * (1 - br), head_rot=0.35 * (1 - br), es=1.0 + 0.15 * br, arm_l=-0.5, arm_r=0.5, rage=0.5 * (1 - br),
            look=(0.8, 0) if u > ex + 0.6 else (0, 0), sy=1 + 0.06 * math.sin(prog(u, ex, ex + 0.8) * math.pi))
    if u > go:
        p.update(mouth="o", ma=1.2, es=1.35, look=(0.9, 0.2))
    top.append(lambda c: draw_bob(c, p))
    hx, hy = head_pos(p)
    if u > ex:
        ui.append(lambda c: puff(c, hx + 60, hy + 120, t, ST[13] + ex))
        ui.append(lambda c: puff(c, hx + 60, hy + 120, t, ST[13] + ex + 0.45))
        ui.append(lambda c: text_out(c, "HAAAH…", 560, 840, 80 * eback(prog(u, ex, ex + 0.2)), WHITE, 1 - prog(u, go - 0.3, go)))
    if u > go:
        ui.append(lambda c: text_out(c, "WUUUSCH!", 700, 1000, 100 * eback(prog(u, go, go + 0.2)), WHITE))
    frz = 1.0 if u < go else 1 - eo(prog(u, go, go + 0.3))
    return dict(world=w, frz=frz, top=top, ui=ui, cam=dict(z=1.05 + 0.04 * u / d, fx=520, fy=1080))


def S14(t, u, d):
    w, top, ui = [], [], []
    hug = U(14, 47.6)
    w.append(lambda c: spot(c, 540, 0.9))
    k = eio(prog(u, hug - 0.4, hug + 0.1))
    L = lena(x=lerp(800, 610, k), s=1.05, mirror=True, mouth="o" if u < hug - 0.6 else "smile", ma=0.8, look=(-0.8, 0),
             arm_r=lerp(0.12, -1.9, k), arm_l=lerp(-0.12, 1.9, k), happy=u > hug + 0.2, blush=0.6 * k, es=1.2 if u < hug else 1.0)
    p = bob(x=lerp(280, 470, k), mouth="smile", ma=0.5, look=(0.8, 0), es=1.1, arm_r=lerp(0.12, 1.9, k), arm_l=lerp(-0.12, -1.9, k),
            blush=0.7 * k, happy=u > hug + 0.4)
    w += [lambda c: draw_bob(c, p), lambda c: draw_bob(c, L)]
    if u < hug - 0.4:
        ui.append(lambda c: text_out(c, "?", 820, 700, 130 * eback(prog(u, 0.6, 0.8)), WHITE))
    ui.append(lambda c: hearts_burst(c, t, ST[14] + hug + 0.1, 540, 760, 12, 7, 420))
    ui.append(lambda c: hearts_burst(c, t, ST[14] + hug + 0.9, 540, 760, 10, 3, 380))
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.0 + 0.1 * eio(prog(u, 0, d)), fx=540, fy=1000))


def S15(t, u, d):
    w, top, ui = [], [], []
    wk, tf = U(15, 49.84), U(15, 52.9)
    w.append(lambda c: spot(c, 540, 0.9))
    L = lena(x=640, s=1.15, mirror=True, mouth="smile", ma=0.7, look=(-0.8, 0), blush=0.4)
    winking = wk <= u < wk + 0.8
    if u > tf - 0.2:
        L.update(mouth="line", ma=0.4)
    p = bob(x=260, s=1.0, mouth="smile", ma=0.5, look=(0.8, 0))
    if u > U(15, 52.2):
        p.update(mouth="o", ma=1.3, es=1.5, brow=0.8, arm_l=-2.2, arm_r=2.2)
    frz = eo(prog(u, tf, tf + 0.25))
    w.append(lambda c: draw_bob(c, p))
    w.append(lambda c: puffer(c, L, eback(prog(u, tf - 0.2, tf))))
    if winking:
        w.append(lambda c: wink(c, L, -1))
    hx, hy = head_pos(L)
    if U(15, 51.6) < u:
        ui.append(lambda c: text_out(c, "psst…", 820, 760, 60, WHITE, 0.9))
    ui.append(lambda c: ripple(c, t, ST[15] + tf, hx, hy, PINK))
    if u > U(15, 52.2):
        ui.append(lambda c: text_out(c, "!?", 260, 640, 130 * eback(prog(u, U(15, 52.2), U(15, 52.4))), YEL))
    z = 1.0 + 0.35 * eio(prog(u, 0, wk + 0.4)) - 0.25 * eio(prog(u, U(15, 52.0), U(15, 52.4)))
    return dict(world=w, frz=frz, frz_col=(1.0, 0.5, 0.75), top=top, ui=ui, cam=dict(z=z, fx=lerp(540, hx, prog(z, 1, 1.35)), fy=lerp(960, hy + 80, prog(z, 1, 1.35))))


SCHREIB = V(16, 54.88)
FOLGE = V(16, 56.6)


def S16(t, u, d):
    w, top, ui = [], [], []
    w.append(lambda c: sunny_bg(c, False))
    bt = u * 7
    for x, f in ((380, bob), (720, lena)):
        fg = f(x=x, s=1.1 if f is bob else 1.0, y=FLOOR - abs(math.sin(bt + x)) * 50, mouth="grin", ma=0.9, happy=True,
               arm_l=-2.5 + 0.4 * math.sin(bt), arm_r=2.5 - 0.4 * math.sin(bt + 1), mirror=f is lena)
        w.append(lambda c, fg=fg: draw_bob(c, fg))
    kq = prog(u, 0, 0.3)

    def endcard(c):
        c.set_source_rgba(0.04, 0.04, 0.12, 0.72 * kq); c.paint()
        s1 = max(0.001, eback(prog(u, 0.05, 0.35)))
        text_out(c, "Würdest DU", 540, 560, 92 * s1, WHITE)
        text_out(c, "die Zeit", 540, 690, 112 * s1, YEL, sw=22)
        text_out(c, "anhalten?", 540, 810, 92 * s1, WHITE)
        s2 = max(0.001, eback(prog(u, 0.4, 0.7)))
        stopwatch(c, 540, 1020, 90, u * 4, s2, True)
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
IMPACTS += [(V(1, 6.3), 0.3), (V(6, 21.9), 0.5), (V(8, 29.4), 0.6), (V(9, 31.4), 0.8), (V(12, 39.96) + 0.35, 0.6),
            (V(13, 43.44), 0.5), (V(15, 52.9), 0.8), (V(0, 1.2), 0.4), (V(2, 8.45), 0.4)]


def frame(ctx, t):
    B.CAPTIONS = CAPTIONS; B.IMPACTS[:] = IMPACTS
    i = max(k for k in range(len(FNS)) if ST[k] <= t)
    i = min(i, len(FNS) - 1)
    r = FNS[i](t, t - ST[i], ST[i + 1] - ST[i])
    cam = r.get("cam", {})
    sx, sy, zp = B.shake_offset(t)
    z = cam.get("z", 1.0) + zp
    fx, fy = cam.get("fx", 540), cam.get("fy", 960)
    ax, ay = cam.get("ax", 540), cam.get("ay", 960)
    ctx.save()
    ctx.translate(ax + sx, ay + sy); ctx.scale(z, z); ctx.translate(-fx, -fy)
    background(ctx)
    for f in r.get("world", []):
        f(ctx)
    freeze_fx(ctx, r.get("frz", 0.0), r.get("frz_col", ICE))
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
        os.makedirs("stills12", exist_ok=True)
        for ts in sys.argv[2:]:
            render_png(float(ts), f"stills12/f_{float(ts):05.2f}.png")
    elif sys.argv[1] == "st":
        print(ST, DUR)
    else:
        render_range(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
