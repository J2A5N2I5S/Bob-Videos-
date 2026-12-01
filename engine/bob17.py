#!/usr/bin/env python3
"""Was wäre, wenn die Schwerkraft jeden Tag für 10 Sekunden ausfällt? (>60 s)"""
import sys, os, math, random, subprocess
import cairo
import bob as B
from bob import (W, H, FPS, FLOOR, S, rgb, clamp, lerp, prog, eo, ei, eio, eback, bob, walk, draw_bob,
                 dust, hearts_burst, sparkle, heart, text_out, rrect, fill_out, line, background, head_pos,
                 star, OUT, WHITE, YEL, GOLD, GREEN, GREY, RED, BLUE, PINK, SKIN, TEAR, FONT)
from bob3 import sweat, speed_lines, poof, wall_clock
from bob9 import confetti
from bob11 import sunny_bg
from bob12 import lena, kev, vignette, table, kitchen_bg
from bob13 import desat, flash, tom, ali, mia
from bob14 import say, pop_in, wobble_text, talk

try:
    from vo17_segments import SEGS, WORDS
except Exception:  # placeholder until the voiceover is analysed
    SEGS = [(i * 3.6, i * 3.6 + 3.4) for i in range(18)]
    WORDS = {}

PADS = [0.4] * 17 + [1.6]
PADS[3] = 0.5; PADS[11] = 0.5; PADS[16] = 0.7
VO_DELAY = 0.05
ST = [0.0]
for (a, b), pd in zip(SEGS, PADS):
    ST.append(round(ST[-1] + (b - a) + pd, 2))
DUR = ST[-1]


def K(i, f):
    if (i, f) in WORDS:
        return VO_DELAY + WORDS[(i, f)] - SEGS[i][0]
    return VO_DELAY + f * (SEGS[i][1] - SEGS[i][0])


def KA(i, f):
    return ST[i] + K(i, f)


ORANGE = rgb("F28C38"); MILK = rgb("FFFDF5"); FLAKE = rgb("F2B33D"); FLAKE2 = rgb("C9832A")
WATER = (0.35, 0.72, 0.95); TILE = rgb("CDEFF5"); TILE2 = rgb("A9DCE6"); TRUNKS = rgb("2E7D6B")


# ------------------------------------------------------------------ helpers
def floaty(t, seed, amp=1.0):
    r = random.Random(seed)
    a, b, c = r.uniform(0.7, 1.4), r.uniform(0.5, 1.2), r.uniform(0, 6)
    return amp * 30 * math.sin(t * a + c), amp * 24 * math.sin(t * b + c * 1.7), 0.25 * amp * math.sin(t * a * 0.8 + c)


def fbob(**kw):
    """floating Bob: x, y = body centre"""
    d = dict(center=True); d.update(kw); return bob(**d)


def grav_badge(ctx, x, y, secs, sc=1.0, warn=0.0, t=0.0):
    """small 'SCHWERKRAFT AUS 0:10' badge"""
    if sc <= 0.01:
        return
    pul = 1 + 0.08 * warn * math.sin(t * 18)
    ctx.save(); ctx.translate(x, y); ctx.scale(sc * pul, sc * pul)
    rrect(ctx, -190, -70, 380, 140, 34); fill_out(ctx, (lerp(0.2, 0.9, warn), lerp(0.4, 0.2, warn), lerp(0.9, 0.25, warn)), 8)
    ctx.restore()
    text_out(ctx, "SCHWERKRAFT", x, y - 18 * sc * pul, 30 * sc * pul, WHITE, sw=1)
    text_out(ctx, f"0:{max(0, int(math.ceil(secs))):02d}", x, y + 46 * sc * pul, 64 * sc * pul, YEL if warn < 0.5 else WHITE, sw=8)


def digital_clock(ctx, x, y, txt, sc=1.0, col=RED):
    ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc)
    rrect(ctx, -170, -80, 340, 160, 22); fill_out(ctx, rgb("22222e"), 9)
    ctx.restore()
    text_out(ctx, txt, x, y + 32 * sc, 96 * sc, col, sw=1)


def bowl(ctx, x, y, s=1.0, rot=0.0, full=1.0):
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s)
    if full > 0:
        ctx.new_path(); ctx.save(); ctx.scale(1, 0.3); ctx.arc(0, -40 / 0.3 * 0.3 - 0, 120, 0, 2 * math.pi); ctx.restore()
        ctx.set_source_rgb(*MILK); ctx.fill()
    ctx.new_path(); ctx.move_to(-130, -40); ctx.curve_to(-120, 60, 120, 60, 130, -40); ctx.close_path(); fill_out(ctx, rgb("4FB3E8"), 8)
    line(ctx, [(-90, 0), (90, 0)], 6, WHITE, 0.6)
    ctx.restore()


def flake(ctx, x, y, r, s=1.0):
    ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.scale(s, s)
    ctx.new_path(); ctx.move_to(-26, -8); ctx.curve_to(-20, -26, 18, -24, 26, -6); ctx.curve_to(22, 18, -18, 20, -26, -8); ctx.close_path()
    fill_out(ctx, FLAKE, 5)
    ctx.new_path(); ctx.arc(-4, -2, 5, 0, 2 * math.pi); ctx.set_source_rgb(*FLAKE2); ctx.fill()
    ctx.restore()


def blob(ctx, x, y, rx, ry, t, col=MILK, a=1.0, wob=0.08, outline=True, n=40):
    ctx.new_path()
    for k in range(n + 1):
        an = k / n * 2 * math.pi
        rr = 1 + wob * math.sin(an * 3 + t * 4) + wob * 0.6 * math.sin(an * 5 - t * 3)
        px, py = x + math.cos(an) * rx * rr, y + math.sin(an) * ry * rr
        ctx.line_to(px, py) if k else ctx.move_to(px, py)
    ctx.close_path()
    ctx.set_source_rgba(*col, a)
    if outline:
        ctx.fill_preserve(); ctx.set_source_rgba(*OUT, a); ctx.set_line_width(8); ctx.stroke()
    else:
        ctx.fill()
    # highlight
    ctx.new_path(); ctx.save(); ctx.translate(x - rx * 0.4, y - ry * 0.45); ctx.rotate(-0.5); ctx.scale(rx * 0.22, ry * 0.1)
    ctx.arc(0, 0, 1, 0, 2 * math.pi); ctx.restore(); ctx.set_source_rgba(1, 1, 1, 0.55 * a); ctx.fill()


def splats(ctx, pts, k):
    for (x, y, r) in pts:
        rr = r * eback(clamp(k))
        if rr <= 1:
            continue
        ctx.new_path()
        for j in range(13):
            an = j / 12 * 2 * math.pi
            q = rr * (1.25 if j % 2 else 0.8)
            ctx.line_to(x + math.cos(an) * q, y + math.sin(an) * q * 0.7)
        ctx.close_path(); fill_out(ctx, MILK, 5)


def bed(ctx, x, w=560):
    rrect(ctx, x - w / 2, FLOOR - 260, w, 150, 20); fill_out(ctx, rgb("8B5A3C"), 9)
    rrect(ctx, x - w / 2 - 20, FLOOR - 420, 50, 420, 14); fill_out(ctx, rgb("6B4428"), 9)
    rrect(ctx, x + w / 2 - 30, FLOOR - 330, 50, 330, 14); fill_out(ctx, rgb("6B4428"), 9)
    rrect(ctx, x - w / 2 + 10, FLOOR - 300, w - 20, 60, 24); fill_out(ctx, rgb("7FA8E8"), 8)
    rrect(ctx, x - w / 2 + 30, FLOOR - 345, 150, 60, 26); fill_out(ctx, WHITE, 7)


def room_bg(ctx, dark=0.0, t=0.0):
    col = (lerp(0.98, 0.12, dark), lerp(0.86, 0.13, dark), lerp(0.62, 0.3, dark))
    ctx.new_path(); ctx.rectangle(-600, -600, W + 1200, FLOOR + 600); ctx.set_source_rgb(*col); ctx.fill()
    for i in range(-3, 14):
        ctx.rectangle(i * 100, -600, 40, FLOOR + 600); ctx.set_source_rgba(1, 1, 1, 0.06 * (1 - dark)); ctx.fill()
    rrect(ctx, 640, 560, 320, 300, 12)
    fill_out(ctx, (lerp(0.6, 0.05, dark), lerp(0.85, 0.06, dark), lerp(1.0, 0.2, dark)), 9)
    line(ctx, [(800, 560), (800, 860)], 8); line(ctx, [(640, 710), (960, 710)], 8)
    if dark < 0.5:
        ctx.new_path(); ctx.arc(720, 630, 40, 0, 2 * math.pi); ctx.set_source_rgba(1, 0.9, 0.3, 1 - dark * 2); ctx.fill()
    ctx.rectangle(-600, FLOOR, W + 1200, H); ctx.set_source_rgb(lerp(0.55, 0.12, dark), lerp(0.4, 0.1, dark), lerp(0.3, 0.2, dark)); ctx.fill()
    line(ctx, [(-600, FLOOR), (W + 600, FLOOR)], 6, OUT)


CEIL = 560
POOL_TOP = FLOOR + 10
POOL_BOT = FLOOR + 420


def pool_bg(ctx, t, level=1.0, tower=True):
    """indoor pool hall. level = water fill of the basin (0..1)"""
    ctx.new_path(); ctx.rectangle(-600, -600, W + 1200, FLOOR + 600); ctx.set_source_rgb(*TILE); ctx.fill()
    for i in range(-6, 16):
        line(ctx, [(i * 120, CEIL), (i * 120, FLOOR)], 4, TILE2)
    for j in range(0, 10):
        line(ctx, [(-600, CEIL + j * 120), (W + 600, CEIL + j * 120)], 4, TILE2)
    # ceiling with lamps
    ctx.rectangle(-600, -600, W + 1200, CEIL + 600); ctx.set_source_rgb(*rgb("5E6B86")); ctx.fill()
    line(ctx, [(-600, CEIL), (W + 600, CEIL)], 10, OUT)
    for lx in (120, 540, 960):
        rrect(ctx, lx - 80, CEIL - 6, 160, 26, 10); fill_out(ctx, YEL, 6)
    # big windows
    for wx in (-40, 300):
        rrect(ctx, wx, CEIL + 140, 260, 360, 10); fill_out(ctx, rgb("BFE6FF"), 8)
        line(ctx, [(wx + 130, CEIL + 140), (wx + 130, CEIL + 500)], 6)
    # floor rim + basin
    ctx.rectangle(-600, FLOOR - 20, W + 1200, 40); ctx.set_source_rgb(*rgb("E8E2D6")); ctx.fill()
    line(ctx, [(-600, FLOOR - 20), (W + 600, FLOOR - 20)], 6, OUT)
    ctx.rectangle(-600, POOL_TOP + 10, W + 1200, H); ctx.set_source_rgb(*rgb("7EC8D8")); ctx.fill()
    for i in range(-6, 16):
        line(ctx, [(i * 120, POOL_TOP + 10), (i * 120, H + 400)], 4, rgb("6AB2C4"))
    if level > 0.01:
        wy = lerp(POOL_BOT + 200, POOL_TOP + 30, level)
        ctx.new_path(); ctx.move_to(-600, H + 600)
        for k in range(0, 40):
            xx = -600 + k * 60
            ctx.line_to(xx, wy + 10 * math.sin(xx * 0.02 + t * 3))
        ctx.line_to(W + 600, H + 600); ctx.close_path()
        ctx.set_source_rgba(*WATER, 0.85); ctx.fill()
    # lane rope
    if level > 0.9:
        for k in range(-4, 20):
            ctx.new_path(); ctx.arc(k * 70, POOL_TOP + 40 + 6 * math.sin(t * 3 + k), 16, 0, 2 * math.pi)
            fill_out(ctx, RED if k % 2 else WHITE, 4)
    if tower:
        diving_tower(ctx)


TOWER_X = 900
TOWER_Y = FLOOR - 720


def diving_tower(ctx):
    for lx in (TOWER_X - 40, TOWER_X + 60):
        line(ctx, [(lx, FLOOR - 20), (lx, TOWER_Y)], 16, rgb("8A8FA3"))
    for k in range(8):
        y = FLOOR - 60 - k * 85
        line(ctx, [(TOWER_X - 40, y), (TOWER_X + 60, y)], 10, rgb("8A8FA3"))
    rrect(ctx, TOWER_X - 300, TOWER_Y - 30, 400, 40, 10); fill_out(ctx, rgb("3B6FB6"), 8)


def bubbles(ctx, t, x0, y0, n=8, spread=300, a=1.0):
    for k in range(n):
        ph = (t * 0.6 + k / n) % 1
        x = x0 + (k - n / 2) * spread / n + 20 * math.sin(t * 3 + k)
        y = y0 - ph * 400
        ctx.new_path(); ctx.arc(x, y, 10 + 8 * (k % 3), 0, 2 * math.pi)
        ctx.set_source_rgba(1, 1, 1, 0.6 * a * (1 - ph)); ctx.set_line_width(4); ctx.stroke()


def drops(ctx, t, t0, x, y, n=22, power=1.0, seed=3, grav=2200, col=WATER):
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


def rope(ctx, pts, w=14):
    line(ctx, pts, w + 8, OUT); line(ctx, pts, w, rgb("D9B36C"))


def big_num(ctx, txt, x, y, size, col, a=1.0):
    text_out(ctx, txt, x, y, size, col, a, sw=22)


# ------------------------------------------------------------------ captions
CAPTIONS_RAW = [
    "Was wäre, wenn die *Schwerkraft* jeden Tag für *10* *Sekunden* ausfällt?",
    "Punkt *8* *Uhr* beim Frühstück: Bobs *Cornflakes* schweben aus der Schüssel!",
    "Die *Milch* fliegt als riesige *Kugel* – und Bob *schlürft* sie aus der Luft.",
    "Dann *knallt* alles wieder runter. *Platsch!* Alles *klebt.*",
    "Am nächsten Tag ist Bob *vorbereitet:* Er bindet sich am *Bett* fest.",
    "Doch diesmal: *12* *Uhr* – mitten im *Hallenbad!*",
    "Das ganze *Wasser* steigt als *Blase* zur Decke – mit allen *Schwimmern!*",
    "Bob *schwimmt* durch die *Luft* wie ein *Fisch!*",
    "Aber *Kevin* grinst gemein und *schubst* Lena ganz nach *oben.*",
    "Die 10 Sekunden sind *gleich* *vorbei* – und Lena schwebt über dem *leeren* *Becken!*",
    "Bob stößt sich von der *Decke* ab – wie eine *Rakete!*",
    "*Drei…* *zwei…* *eins…*",
    "Er *packt* Lena genau in der Sekunde, als alles *herunterkracht!*",
    "Das *Wasser* klatscht zurück und fängt die beiden *weich* auf.",
    "Lena hält Bob ganz fest: *„Du* *hast* *mich* *gerettet.“*",
    "Und *Kevin?* Hängt *pitschnass* am Sprungturm – an seiner *Badehose.*",
    "Doch am nächsten Morgen *dreht* sich die Schwerkraft *um* – Bob fällt *nach* *oben!*",
]
CAPTIONS = [(ST[i], ST[i + 1], txt) for i, txt in enumerate(CAPTIONS_RAW)]
IMPACTS = []
BADGE = []

FLAKES = [(random.Random(i).uniform(-1, 1), random.Random(i + 50).uniform(0, 1), random.Random(i + 99).uniform(0, 6)) for i in range(26)]


# ------------------------------------------------------------------ scenes
def S0(t, u, d):
    """hook: in the street, everything lifts off"""
    w, top, ui = [], [], []
    off = K(0, 0.5)
    k = eio(prog(u, off - 0.3, d))
    w.append(lambda c: sunny_bg(c))
    # bench, ball, dog-less street props lifting
    props = [(160, FLOOR - 40, 0), (880, FLOOR - 60, 1), (700, FLOOR - 30, 2), (300, FLOOR - 30, 3)]

    def draw_props(c):
        for x, y, kind in props:
            fx, fy, fr = floaty(u, kind + 3, k)
            yy = y - k * (260 + 140 * kind) + fy
            c.save(); c.translate(x + fx, yy); c.rotate(fr * 2 * k)
            if kind == 0:
                rrect(c, -140, -30, 280, 40, 10); fill_out(c, rgb("8B5A3C"), 7)
                for lx in (-110, 100):
                    rrect(c, lx, 10, 20, 70, 6); fill_out(c, rgb("5a5a7a"), 5)
            elif kind == 1:
                c.new_path(); c.arc(0, -40, 50, 0, 2 * math.pi); fill_out(c, ORANGE, 7)
                line(c, [(-50, -40), (50, -40)], 5); line(c, [(0, -90), (0, 10)], 5)
            elif kind == 2:
                rrect(c, -50, -100, 100, 100, 14); fill_out(c, rgb("6E7F99"), 7)
                rrect(c, -60, -115, 120, 24, 8); fill_out(c, rgb("4E5F79"), 6)
            else:
                c.new_path(); c.arc(0, -60, 55, 0, 2 * math.pi); fill_out(c, PINK, 7)
                line(c, [(0, -5), (10, 140)], 4)
            c.restore()
    w.append(draw_props)
    fx, fy, fr = floaty(u, 1, k)
    p = fbob(x=540 + fx, y=FLOOR - 330 * 1.1 - k * 520 + fy, s=1.1, rot=fr * 1.5 * k + 0.3 * k,
             mouth="o" if u > off else "grin", ma=1.3 if u > off else 0.9, es=1.0 + 0.5 * prog(u, off, off + 0.3),
             brow=0.9 if u > off else None, arm_l=-2.2 * k - 0.2, arm_r=2.2 * k + 0.2, leg_l=-0.5 * k, leg_r=0.5 * k)
    w.append(lambda c: draw_bob(c, p))
    BADGE.append(lambda c: grav_badge(c, 870, 730, 10 - max(0, u - off) * 1.0, pop_in(u, off - 0.1), 0, t))
    if u > off:
        ui.append(lambda c: wobble_text(c, "SCHWERELOS!", 540, 1730, 120 * eback(prog(u, off, off + 0.25)), YEL, t, sw=16))
    else:
        ui.append(lambda c: text_out(c, "10 SEKUNDEN?!", 540, 1730, 110 * pop_in(u, 0.05), WHITE, sw=16))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[0] + off, 0.18, (0.8, 0.9, 1))],
                cam=dict(z=1.0 + 0.08 * eio(prog(u, 0, d)), fx=540, fy=lerp(1000, 820, k)))


def S1(t, u, d):
    w, top, ui = [], [], []
    acht, sch = K(1, 0.2), K(1, 0.6)
    w.append(kitchen_bg)
    w.append(lambda c: wall_clock(c, 260, 700, 0.0))
    w.append(lambda c: table(c, 600, 640))
    p = bob(x=330, y=FLOOR - 40, s=1.0, sit=1.0, look=(0.8, 0.3), mouth="smile", ma=0.7)
    if u > sch:
        p.update(look=(0.5, -0.8), mouth="o", ma=1.3, es=1.5, brow=0.9, arm_l=-2.4, arm_r=2.0)
    w.append(lambda c: draw_bob(c, p))
    w.append(lambda c: bowl(c, 640, FLOOR - 420, 1.0))
    k = prog(u, sch - 0.3, d)

    def fl(c):
        for i, (dx, sp, ph) in enumerate(FLAKES):
            kk = clamp(k * 1.3 - sp * 0.3)
            if kk <= 0:
                continue
            x = 640 + dx * 120 + math.sin(u * 2 + ph) * 160 * kk
            y = FLOOR - 450 - kk * (250 + sp * 600)
            flake(c, x, y, ph + u * (1 + sp), 1.2)
    w.append(fl)
    if acht - 0.1 < u < sch + 0.3:
        ui.append(lambda c: digital_clock(c, 820, 930, "08:00", pop_in(u, acht - 0.1)))
    BADGE.append(lambda c: grav_badge(c, 870, 730, 10 - max(0, u - sch), pop_in(u, sch + 0.3), 0, t))
    if u > sch:
        ui.append(lambda c: text_out(c, "SCHWEB!", 540, 1730, 120 * eback(prog(u, sch, sch + 0.25)), YEL, sw=16))
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.0 + 0.12 * eio(prog(u, 0, d)), fx=lerp(540, 600, prog(u, sch, d)), fy=lerp(1050, 950, prog(u, sch, d))))


def S2(t, u, d):
    w, top, ui = [], [], []
    mi, sl = K(2, 0.15), K(2, 0.6)
    w.append(kitchen_bg)
    w.append(lambda c: table(c, 600, 640))
    w.append(lambda c: bowl(c, 640, FLOOR - 420, 1.0, 0.0, 0))

    def fl(c):
        for i, (dx, sp, ph) in enumerate(FLAKES):
            x = 540 + dx * 480 + math.sin(u * 1.5 + ph) * 60
            y = 700 + sp * 600 + math.cos(u * 1.2 + ph) * 50
            flake(c, x, y, ph + u * (1 + sp), 1.2)
    w.append(fl)
    # milk ball travels and shrinks when slurped
    mk = 1 - prog(u, sl, d - 0.2)
    mx = lerp(820, 600, eio(prog(u, 0, sl)))
    my = 900 + 40 * math.sin(u * 2)
    if mk > 0.02:
        w.append(lambda c: blob(c, mx, my, 170 * mk + 10, 140 * mk + 8, t, MILK, 1.0, 0.1))
    fx, fy, fr = floaty(u, 7, 1)
    p = fbob(x=lerp(260, 420, eio(prog(u, 0, sl))) + fx * 0.5, y=1020 + fy, s=0.95, rot=0.35 + fr * 0.4,
             mouth="grin", ma=1.0, es=1.2, happy=u < mi, look=(1, -0.2), arm_l=-1.8, arm_r=1.6, leg_l=-0.4, leg_r=0.6)
    if u > sl:
        p.update(mouth="o", ma=0.5 + 0.4 * abs(math.sin(u * 14)), happy=False, look=(1, -0.3))
    w.append(lambda c: draw_bob(c, p))
    if u > sl:
        def straw(c):
            line(c, [(p["x"] + 80, p["y"] - 330), (mx - 120 * mk, my)], 14, PINK)
        w.insert(-1, straw)
        ui.append(lambda c: wobble_text(c, "SCHLÜÜÜRF!", 540, 1730, 110 * eback(prog(u, sl, sl + 0.25)), WHITE, t, sw=16))
    elif u > mi:
        ui.append(lambda c: text_out(c, "MILCH-KUGEL!", 540, 1730, 110 * eback(prog(u, mi, mi + 0.25)), WHITE, sw=16))
    BADGE.append(lambda c: grav_badge(c, 870, 730, 9 - u * 1.2, 1.0, 0, t))
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.05, fx=540 + 20 * math.sin(u), fy=960))


SPLATS = [(380, FLOOR - 560, 60), (520, FLOOR - 200, 70), (700, FLOOR - 430, 50), (300, FLOOR - 120, 45), (820, FLOOR - 120, 60)]


def S3(t, u, d):
    w, top, ui = [], [], []
    kn, pl, kl = K(3, 0.2), K(3, 0.5), K(3, 0.85)
    w.append(kitchen_bg)
    w.append(lambda c: table(c, 600, 640))
    w.append(lambda c: bowl(c, 640, FLOOR - 420, 1.0, 0.0, 0))
    fk = ei(prog(u, kn - 0.35, kn))

    def fl(c):
        for i, (dx, sp, ph) in enumerate(FLAKES):
            x = 540 + dx * 480
            y0 = 700 + sp * 600
            y = lerp(y0, FLOOR - 20 - (i % 4) * 8, fk)
            flake(c, x, y, ph, 1.2)
    w.append(fl)
    by = lerp(980, FLOOR - 40, fk)
    p = bob(x=420, y=by + 300 if fk < 1 else FLOOR, s=0.95, rot=lerp(0.35, 0.0, fk) if fk < 1 else 0,
            mouth="o", ma=1.4, es=1.6, brow=0.9, arm_l=-2.5, arm_r=2.5)
    if fk >= 1:
        p.update(sy=lerp(0.75, 1.0, eback(prog(u, kn, kn + 0.4))), mouth="wavy", ma=1.0, es=1.3, look=(0, -0.5),
                 arm_l=-0.6, arm_r=0.6)
    w.append(lambda c: draw_bob(c, p))
    # milk falls as a sheet and splats
    mk = prog(u, pl - 0.3, pl)
    if mk < 1:
        w.append(lambda c: blob(c, 520, lerp(780, FLOOR - 450, ei(mk)), 160, 120 * (1 - 0.4 * mk), t, MILK))
    w.append(lambda c: splats(c, SPLATS, prog(u, pl, pl + 0.3)))
    ui.append(lambda c: dust(c, t, ST[3] + kn, 420, FLOOR, 8))
    if kn < u < pl:
        ui.append(lambda c: text_out(c, "KRACH!", 540, 1730, 130 * eback(prog(u, kn, kn + 0.2)), RED, sw=18))
    if u > pl:
        ui.append(lambda c: wobble_text(c, "PLATSCH!", 540, 1730, 130 * eback(prog(u, pl, pl + 0.2)), WHITE, t, sw=18))
    if u > kl:
        ui.append(lambda c: text_out(c, "…klebt.", 760, 1300, 70 * eback(prog(u, kl, kl + 0.2)), YEL, sw=10))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[3] + kn, 0.15), lambda c: flash(c, t, ST[3] + pl, 0.2, (1, 1, 0.95))],
                cam=dict(z=1.0 + 0.1 * eio(prog(u, pl, d)), fx=500, fy=1050))


def S4(t, u, d):
    w, top, ui = [], [], []
    vb, se = K(4, 0.3), K(4, 0.6)
    w.append(lambda c: room_bg(c))
    w.append(lambda c: bed(c, 620))
    # Bob ties himself to the bed
    k = eo(prog(u, se - 0.3, se + 0.6))
    p = bob(x=lerp(250, 470, k), s=1.0, look=(0.8, 0), mouth="smile", ma=0.8, brow=-0.3, arm_l=-0.3, arm_r=0.3)
    if k < 1 and u > 0.2:
        walk(p, u, 12, 0.35)
    if u > se + 0.6:
        p.update(mouth="grin", ma=1.0, happy=True, arm_r=-2.7, arm_l=-0.3, look=(0.3, -0.2))
    w.append(lambda c: draw_bob(c, p))
    if u > se:
        rk = prog(u, se, se + 0.7)

        def rp(c):
            bx = p["x"]
            pts = [(bx - 110, FLOOR - 320), (bx + 110, FLOOR - 300)]
            rope(c, pts)
            rope(c, [(bx + 110, FLOOR - 300), (lerp(bx + 110, 900, rk), lerp(FLOOR - 300, FLOOR - 200, rk))])
        w.append(rp)
    if u < vb + 0.4:
        ui.append(lambda c: text_out(c, "TAG 2", 540, 1730, 120 * pop_in(u, 0.05), YEL, sw=16))
    elif u > se + 0.6:
        ui.append(lambda c: say(c, 330, 680, "Diesmal nicht!", pop_in(u, se + 0.6) * 0.9, (0.1, 1)))
        ui.append(lambda c: text_out(c, "VORBEREITET!", 540, 1730, 110 * eback(prog(u, se + 0.6, se + 0.85)), GREEN, sw=16))
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.0 + 0.1 * eio(prog(u, 0, d)), fx=560, fy=1000))


def S5(t, u, d):
    w, top, ui = [], [], []
    zw, ha = K(5, 0.3), K(5, 0.75)
    w.append(lambda c: pool_bg(c, t))
    # Bob on the pool edge, rope still around him, other swimmers in water
    sw_ = [mia(x=200, y=FLOOR + 160, s=0.6, mouth="grin", happy=True, arm_l=-2.4, arm_r=2.4),
           tom(x=640, y=FLOOR + 170, s=0.6, mouth="smile", arm_l=-2.0, arm_r=2.0)]
    for f in sw_:
        w.append(lambda c, f=f: draw_bob(c, f))
    w.append(lambda c: pool_bg_water_front(c, t))
    p = bob(x=420, y=FLOOR - 20, s=0.95, body=RED, look=(0.4, -0.6), mouth="smile", ma=0.7)
    if u > zw:
        p.update(mouth="o", ma=1.2, es=1.5, brow=0.8, look=(0.6, -1))
    w.append(lambda c: draw_bob(c, p))
    w.append(lambda c: rrect(c, 420 - 95 * 0.95, FLOOR - 20 - 110 * 0.95 - 40, 190 * 0.95, 60, 20) or fill_out(c, TRUNKS, 7))
    if u > zw - 0.1:
        ui.append(lambda c: digital_clock(c, 540, 700, "12:00", pop_in(u, zw - 0.1), RED if int(u * 4) % 2 else YEL))
    if u > ha:
        ui.append(lambda c: wobble_text(c, "OH NEIN…", 540, 1730, 110 * eback(prog(u, ha, ha + 0.25)), YEL, t, sw=16))
    else:
        ui.append(lambda c: text_out(c, "SEIL VERGESSEN!", 540, 1730, 96 * pop_in(u, 0.1), WHITE, sw=14))
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.0 + 0.1 * eio(prog(u, zw, d)), fx=500, fy=lerp(1050, 980, prog(u, zw, d))))


def pool_bg_water_front(ctx, t, level=1.0):
    if level <= 0.01:
        return
    wy = lerp(POOL_BOT + 200, POOL_TOP + 30, level)
    ctx.new_path(); ctx.move_to(-600, H + 600)
    for k in range(0, 40):
        xx = -600 + k * 60
        ctx.line_to(xx, wy + 60 + 10 * math.sin(xx * 0.02 + t * 3 + 1))
    ctx.line_to(W + 600, H + 600); ctx.close_path()
    ctx.set_source_rgba(*WATER, 0.6); ctx.fill()


def water_blob_with_swimmers(ctx, t, x, y, rx, ry, k=1.0, swimmers=True, phase=0.0):
    blob(ctx, x, y, rx, ry, t, WATER, 0.75, 0.06)
    if swimmers:
        for i, (fn, dx, dy, sd) in enumerate(((mia, -200, 20, 11), (tom, 60, -40, 12), (ali, 230, 40, 13))):
            fx, fy, fr = floaty(t, sd, 1.2)
            q = fn(center=True, x=x + dx * rx / 380 + fx, y=y + dy + fy, s=0.42, rot=fr * 2 + phase * i,
                   mouth="o", ma=1.0, es=1.3, arm_l=-2.2, arm_r=2.2, leg_l=-0.5, leg_r=0.5)
            draw_bob(ctx, q)
        bubbles(ctx, t, x, y + ry * 0.6, 10, rx * 1.4, 1.0)
    blob(ctx, x, y, rx, ry, t, WATER, 0.22, 0.06, outline=False)


def S6(t, u, d):
    w, top, ui = [], [], []
    wa, bl, sw = K(6, 0.15), K(6, 0.4), K(6, 0.75)
    k = eio(prog(u, 0, bl + 0.6))
    w.append(lambda c: pool_bg(c, t, 1 - k))
    by = lerp(FLOOR + 250, CEIL + 300, k)
    rx = lerp(560, 400, k); ry = lerp(160, 260, k)
    w.append(lambda c: water_blob_with_swimmers(c, t, 540, by, rx, ry, k, u > 0.2))
    fx, fy, fr = floaty(u, 4, 1)
    p = fbob(x=200 + fx, y=lerp(FLOOR - 300, 1300, k) + fy, s=0.75, rot=fr, mouth="o", ma=1.3, es=1.6, brow=0.9,
             look=(0.5, -1), arm_l=-2.4, arm_r=2.4)
    w.append(lambda c: draw_bob(c, p))
    if u > bl:
        ui.append(lambda c: wobble_text(c, "WASSER-BLASE!", 540, 1730, 110 * eback(prog(u, bl, bl + 0.25)), WHITE, t, sw=16))
    else:
        ui.append(lambda c: text_out(c, "BLUBB?!", 540, 1730, 110 * pop_in(u, wa), WHITE, sw=16))
    BADGE.append(lambda c: grav_badge(c, 870, 730, 10 - u * 0.6, pop_in(u, 0.1), 0, t))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[6] + wa, 0.15, (0.8, 0.95, 1))],
                cam=dict(z=1.0 - 0.05 * k, fx=540, fy=lerp(1100, 960, k)))


def S7(t, u, d):
    w, top, ui = [], [], []
    fi, la = K(7, 0.55), K(7, 0.8)
    w.append(lambda c: pool_bg(c, t, 0.0))
    w.append(lambda c: water_blob_with_swimmers(c, t, 540, CEIL + 300, 400, 260, 1, True, 0.3))
    # Bob swims through the air in a sine path, breast stroke arms
    xx = lerp(-80, 1160, prog(u, 0, d))
    yy = 1250 + 120 * math.sin(u * 3)
    st = math.sin(u * 9)
    p = fbob(x=xx, y=yy, s=0.75, rot=1.4 + 0.2 * math.cos(u * 3), mouth="grin", ma=1.0, happy=u > la, es=1.2,
             look=(0, -1), arm_l=-2.0 - 0.9 * st, arm_r=2.0 + 0.9 * st, leg_l=0.5 * st, leg_r=-0.5 * st)
    w.append(lambda c: draw_bob(c, p))
    w.append(lambda c: bubbles(c, t, xx - 150, yy + 80, 5, 120, 0.8))
    # a floating rubber duck + pool noodle
    def toys(c):
        fx, fy, fr = floaty(u, 9, 1.5)
        c.save(); c.translate(250 + fx, 1500 + fy); c.rotate(fr)
        c.new_path(); c.save(); c.scale(1.3, 1); c.arc(0, 0, 55, 0, 2 * math.pi); c.restore(); fill_out(c, YEL, 7)
        c.new_path(); c.arc(40, -55, 38, 0, 2 * math.pi); fill_out(c, YEL, 7)
        c.new_path(); c.move_to(72, -60); c.line_to(110, -50); c.line_to(72, -40); c.close_path(); fill_out(c, ORANGE, 5)
        c.new_path(); c.arc(48, -64, 7, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
        c.restore()
        fx, fy, fr = floaty(u, 10, 1.5)
        c.save(); c.translate(820 + fx, 1620 + fy); c.rotate(0.5 + fr)
        rrect(c, -220, -30, 440, 60, 30); fill_out(c, PINK, 7); c.restore()
    w.insert(2, toys)
    if u > fi:
        ui.append(lambda c: text_out(c, "WIE EIN FISCH!", 540, 1730, 110 * eback(prog(u, fi, fi + 0.25)), YEL, sw=16))
    else:
        ui.append(lambda c: text_out(c, "WIIIIH!", 540, 1730, 120 * pop_in(u, 0.05), WHITE, sw=16))
    if u > la:
        ui.append(lambda c: text_out(c, "HAHAHA!", xx, yy - 250, 70, GREEN, sw=10))
    BADGE.append(lambda c: grav_badge(c, 870, 730, lerp(6.7, 5.4, prog(u, 0, d)), 1.0, 0, t))
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.0, fx=540 + 0.15 * (xx - 540), fy=1000))


def S8(t, u, d):
    w, top, ui = [], [], []
    gr, sc = K(8, 0.2), K(8, 0.6)
    w.append(lambda c: pool_bg(c, t, 0.0))
    w.append(lambda c: water_blob_with_swimmers(c, t, 380, CEIL + 300, 380, 240, 1, False))
    Kv = kev(x=TOWER_X - 150, y=TOWER_Y - 10, s=0.85, mirror=True, look=(-0.8, 0), mouth="grin", ma=0.9, brow=-0.8,
             arm_l=-0.3, arm_r=0.3)
    if u > gr:
        Kv.update(head_rot=0.06 * math.sin(u * 8))
    pk = eo(prog(u, sc, sc + 0.5))
    if u > sc - 0.2:
        Kv.update(arm_l=lerp(-0.3, -2.6, pk), arm_r=lerp(0.3, -2.2, pk), mouth="grin", ma=1.0)
    w.append(lambda c: draw_bob(c, Kv))
    lx = lerp(TOWER_X - 330, 420, prog(u, sc, d))
    ly = lerp(TOWER_Y - 200, CEIL + 600, eo(prog(u, sc, d)))
    fx, fy, fr = floaty(u, 2, 0.6)
    L = lena(center=True, x=lx + fx, y=ly + fy, s=0.7, rot=-0.5 + fr - 1.5 * prog(u, sc, d), mouth="o", ma=1.1 if u > sc else 0.5,
             es=1.2 + 0.4 * pk, brow=0.8 if u > sc else 0.2, arm_l=-2.4, arm_r=2.4, look=(0.5, 0.6))
    w.append(lambda c: draw_bob(c, L))
    if gr < u < sc:
        ui.append(lambda c: text_out(c, "HEHE…", TOWER_X - 400, TOWER_Y - 300, 80 * eback(prog(u, gr, gr + 0.2)), GREEN, sw=12))
    if u > sc:
        ui.append(lambda c: text_out(c, "SCHUBS!", 540, 1730, 120 * eback(prog(u, sc, sc + 0.2)), RED, sw=16))
        ui.append(lambda c: speed_lines(c, lx + 80, ly + 200, -1, 0.7, 4, t))
    else:
        ui.append(lambda c: text_out(c, "KEVIN!", 540, 1730, 110 * pop_in(u, 0.05), GREEN, sw=16))
    return dict(world=w, top=top, ui=ui, post=[lambda c: vignette(c, (0.1, 0.3, 0.1), 0.35)],
                cam=dict(z=1.0 + 0.12 * eio(prog(u, 0, sc)), fx=lerp(640, 600, prog(u, sc, d)), fy=lerp(TOWER_Y - 100, 1000, prog(u, sc, d))))


def S9(t, u, d):
    w, top, ui = [], [], []
    gv, le = K(9, 0.3), K(9, 0.7)
    w.append(lambda c: pool_bg(c, t, 0.0))
    w.append(lambda c: water_blob_with_swimmers(c, t, 260, CEIL + 280, 330, 220, 1, False))
    fx, fy, fr = floaty(u, 5, 0.7)
    L = lena(center=True, x=600 + fx, y=CEIL + 520 + fy, s=0.7, rot=0.2 + fr, mouth="o", ma=1.2, es=1.6, brow=0.9,
             arm_l=-2.5 + 0.3 * math.sin(u * 9), arm_r=2.5 - 0.3 * math.sin(u * 9), look=(0, 1))
    w.append(lambda c: draw_bob(c, L))
    fx2, fy2, fr2 = floaty(u, 6, 0.7)
    p = fbob(x=180 + fx2, y=1350 + fy2, s=0.7, rot=-0.3 + fr2, mouth="o", ma=1.2, es=1.5, brow=0.9, look=(0.9, -0.9), arm_l=-0.8, arm_r=2.6)
    w.append(lambda c: draw_bob(c, p))
    ui.append(lambda c: sweat(c, p["x"], p["y"] - 230, t, 0.7))
    warn = prog(u, 0, gv)
    BADGE.append(lambda c: grav_badge(c, 870, 730, lerp(5, 3.4, prog(u, 0, d)), 1.2, warn, t))
    if u > le:
        # arrow down to empty pool
        ui.append(lambda c: (line(c, [(600, CEIL + 760), (600, FLOOR + 150)], 12, RED, 0.8 * (0.5 + 0.5 * math.sin(t * 10))),
                             text_out(c, "LEER!", 600, FLOOR + 300, 110 * eback(prog(u, le, le + 0.2)), RED, sw=16)))
    elif u > gv:
        ui.append(lambda c: wobble_text(c, "GLEICH VORBEI!", 540, 1730, 100 * eback(prog(u, gv, gv + 0.25)), RED, t, sw=16))
    return dict(world=w, top=top, ui=ui, post=[lambda c: vignette(c, (0.4, 0, 0), 0.25 + 0.35 * warn)],
                cam=dict(z=1.0 + 0.08 * math.sin(u * 2) * 0.5, fx=540, fy=lerp(1050, 1100, prog(u, 0, d))))


def S10(t, u, d):
    w, top, ui = [], [], []
    de, ra = K(10, 0.3), K(10, 0.75)
    w.append(lambda c: pool_bg(c, t, 0.0))
    # Bob first drifts up to the ceiling, crouches, then launches diagonally
    k1 = eio(prog(u, 0, de))
    k2 = ei(prog(u, de + 0.15, d))
    if u < de + 0.15:
        x = lerp(200, 180, k1); y = lerp(1350, CEIL + 260, k1); rot = lerp(-0.3, math.pi, k1); sy = 1.0 - 0.25 * prog(u, de, de + 0.15)
    else:
        x = lerp(180, 900, k2); y = lerp(CEIL + 260, 1250, k2); rot = math.pi - 0.9 - 0.2 * k2; sy = 1.0
    p = fbob(x=x, y=y, s=0.7, rot=rot, sy=sy, mouth="line" if u < de else "o", ma=1.0, brow=-0.8, es=1.1,
             arm_l=-2.9 if u > de else -1.0, arm_r=2.9 if u > de else 1.0, leg_l=-0.2, leg_r=0.2)
    w.append(lambda c: draw_bob(c, p))
    if u > de:
        ui.append(lambda c: speed_lines(c, x - 120, y + 200, 1, 1.0, 7, t))
        ui.append(lambda c: poof(c, t, ST[10] + de + 0.15, 180, CEIL + 40, 1.0))
    if u > ra:
        ui.append(lambda c: wobble_text(c, "RAKETE!", 540, 1730, 130 * eback(prog(u, ra, ra + 0.2)), ORANGE, t, sw=18))
    elif u > de:
        ui.append(lambda c: text_out(c, "ABSTOSSEN!", 540, 1730, 110 * eback(prog(u, de, de + 0.2)), YEL, sw=16))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[10] + de + 0.15, 0.15)],
                cam=dict(z=1.0 + 0.1 * k2, fx=lerp(400, 700, k2), fy=lerp(900, 1050, k2)))


def S11(t, u, d):
    w, top, ui = [], [], []
    nums = [K(11, 0.1), K(11, 0.45), K(11, 0.8)]
    w.append(lambda c: pool_bg(c, t, 0.0))
    k = prog(u, 0, d)
    L = lena(center=True, x=720, y=CEIL + 560 + 30 * math.sin(u * 2), s=0.7, rot=0.3, mouth="o", ma=1.2, es=1.6, brow=0.9,
             arm_l=-2.0, arm_r=-2.6, look=(-0.9, 0.4))
    w.append(lambda c: draw_bob(c, L))
    bx = lerp(200, 560, eo(k)); by = lerp(1300, CEIL + 640, eo(k))
    p = fbob(x=bx, y=by, s=0.7, rot=0.9, mouth="o", ma=1.0, brow=-0.8, es=1.1, arm_l=-2.0, arm_r=2.3, look=(1, -0.3))
    w.append(lambda c: draw_bob(c, p))
    ui.append(lambda c: speed_lines(c, bx - 60, by + 220, 1, 0.8, 9, t * 0.3))
    for i, (tt, txt) in enumerate(zip(nums, ("3", "2", "1"))):
        nx = nums[i + 1] if i < 2 else d
        if tt < u < nx:
            q = prog(u, tt, tt + 0.25)
            post_txt = (txt, q)
    post = [lambda c: desat(c, 0.35), lambda c: vignette(c, (0.4, 0, 0), 0.4 + 0.2 * k)]
    for i, (tt, txt) in enumerate(zip(nums, ("3", "2", "1"))):
        nx = nums[i + 1] if i < 2 else d + 1
        if tt - 0.05 < u < nx:
            post.append(lambda c, tt=tt, txt=txt: big_num(c, txt, 540, 1150, 420 * eback(prog(u, tt - 0.05, tt + 0.2)),
                                                       [YEL, ORANGE, RED][int(txt == "2") + 2 * int(txt == "1")], 0.85))
    BADGE.append(lambda c: grav_badge(c, 870, 730, 3 - (u / d) * 3 + 0.01, 1.0, 1.0, t))
    return dict(world=w, top=top, ui=ui, post=post, cam=dict(z=1.0 + 0.25 * eio(k), fx=lerp(540, 640, k), fy=lerp(1000, CEIL + 650, k)))


def S12(t, u, d):
    w, top, ui = [], [], []
    pa, kr = K(12, 0.1), K(12, 0.75)
    fk = ei(prog(u, kr - 0.4, kr + 0.1))
    w.append(lambda c: pool_bg(c, t, 0.0))
    # big water blob above, falling at kr
    wy = lerp(CEIL + 250, FLOOR + 200, fk)
    w.append(lambda c: water_blob_with_swimmers(c, t, 540, wy, 520 + 80 * fk, 240 - 60 * fk, 1, True, 0.5))
    hy = lerp(CEIL + 640, FLOOR + 50, fk)
    L = lena(center=True, x=600, y=hy, s=0.7, rot=0.3 - 0.3 * prog(u, pa, pa + 0.4), mouth="o", ma=1.2, es=1.6, brow=0.9,
             arm_l=-2.6, arm_r=-1.2, look=(-0.9, -0.3), blush=0.3)
    p = fbob(x=500, y=hy + 10, s=0.7, rot=0.4 - 0.4 * prog(u, pa, pa + 0.4), mouth="o", ma=1.0, brow=0.8, es=1.4,
             arm_l=-2.6, arm_r=1.4, look=(1, 0))
    w += [lambda c: draw_bob(c, p), lambda c: draw_bob(c, L)]
    if u > pa:
        ui.append(lambda c: text_out(c, "GEPACKT!", 540, 1730, 120 * eback(prog(u, pa, pa + 0.2)), GREEN, 1 - prog(u, kr - 0.3, kr), sw=16))
    if u > kr:
        ui.append(lambda c: wobble_text(c, "KRAAACH!", 540, 1730, 140 * eback(prog(u, kr, kr + 0.2)), RED, t, sw=18))
        BADGE.append(lambda c: grav_badge(c, 870, 730, 0, 1.0, 1.0, t))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[12] + kr, 0.25)],
                cam=dict(z=1.15 - 0.15 * fk, fx=560, fy=lerp(CEIL + 700, 1150, fk)))


def S13(t, u, d):
    w, top, ui = [], [], []
    kl, we = K(13, 0.2), K(13, 0.7)
    lvl = eo(prog(u, 0, kl + 0.4))
    w.append(lambda c: pool_bg(c, t, lvl))
    bob_y = lerp(FLOOR + 400, FLOOR + 120, eo(prog(u, kl, d))) + 12 * math.sin(u * 3)
    L = lena(x=640, y=bob_y, s=0.75, mirror=True, mouth="o" if u < we else "smile", ma=1.0, es=1.3, arm_l=-2.0, arm_r=2.0,
             look=(-0.6, -0.4))
    p = bob(x=430, y=bob_y + 10, s=0.75, mouth="o" if u < we else "grin", ma=1.0, es=1.3, arm_l=-2.0, arm_r=2.0, look=(0.6, -0.4))
    w += [lambda c: draw_bob(c, p), lambda c: draw_bob(c, L)]
    w.append(lambda c: pool_bg_water_front(c, t, lvl))
    ui.append(lambda c: drops(c, t, ST[13] + 0.05, 540, FLOOR + 50, 30, 1.2, 4))
    ui.append(lambda c: drops(c, t, ST[13] + kl, 300, FLOOR + 80, 18, 0.8, 8))
    ui.append(lambda c: drops(c, t, ST[13] + kl, 820, FLOOR + 80, 18, 0.8, 9))
    if u < we:
        ui.append(lambda c: wobble_text(c, "SPLAAASH!", 540, 1730, 130 * eback(prog(u, 0.05, 0.3)), WHITE, t, sw=18))
    else:
        ui.append(lambda c: text_out(c, "WEICH!", 540, 1730, 120 * eback(prog(u, we, we + 0.2)), GREEN, sw=16))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[13], 0.2, (0.85, 0.95, 1))],
                cam=dict(z=1.05 + 0.1 * eio(prog(u, kl, d)), fx=540, fy=lerp(1250, 1300, prog(u, 0, d))))


def S14(t, u, d):
    w, top, ui = [], [], []
    hu, ge = K(14, 0.2), K(14, 0.6)
    w.append(lambda c: pool_bg(c, t, 1.0))
    k = eo(prog(u, hu - 0.3, hu + 0.3))
    by = FLOOR + 120 + 10 * math.sin(u * 2.5)
    p = bob(x=lerp(400, 470, k), y=by, s=0.85, mouth="smile", ma=0.8, blush=0.6 * k, look=(0.8, 0), es=1.1,
            arm_r=lerp(0.3, 1.25, k), arm_l=-0.4)
    L = lena(x=lerp(720, 630, k), y=by, mirror=True, s=0.85, mouth="smile", ma=0.8, happy=u > hu, blush=0.6 * k,
             look=(-0.8, 0), arm_l=-1.25 * k, arm_r=1.25 * k)
    w += [lambda c: draw_bob(c, p), lambda c: draw_bob(c, L)]
    w.append(lambda c: pool_bg_water_front(c, t, 1.0))
    if u > ge - 0.1:
        ui.append(lambda c: hearts_burst(c, t, ST[14] + ge, 550, 1100, 12, 7, 420))
    post = [lambda c: vignette(c, (0.4, 0.1, 0.2), 0.3)]
    if u > ge - 0.1:
        post.append(lambda c: say(c, 600, 1680, ["Du hast mich", "gerettet."], pop_in(u, ge - 0.1) * 0.9, (0.1, -1), col=rgb("FFE0EE")))
    return dict(world=w, top=top, ui=ui, post=post,
                cam=dict(z=1.15 + 0.1 * eio(prog(u, 0, d)), fx=550, fy=lerp(1250, 1180, prog(u, 0, d))))


def S15(t, u, d):
    w, top, ui = [], [], []
    ke, hae, ba = K(15, 0.1), K(15, 0.4), K(15, 0.8)
    w.append(lambda c: pool_bg(c, t, 1.0))
    # Kevin dangling from the tower board by his trunks
    sw_ = 0.25 * math.sin(u * 2.4)
    hx, hy = TOWER_X - 230, TOWER_Y + 10

    def kevin_hang(c):
        c.save(); c.translate(hx, hy); c.rotate(sw_)
        line(c, [(0, 0), (0, 110)], 12, TRUNKS)  # stretched trunks
        Kv = kev(x=0, y=110 + 330 * 0.8 * 0, s=0.8, mouth="wavy", ma=1.0, es=1.4, brow=0.8, look=(0, 1),
                 arm_l=-0.4 + 0.3 * math.sin(u * 7), arm_r=0.4 - 0.3 * math.sin(u * 7), leg_l=0.4 * math.sin(u * 6), leg_r=-0.4 * math.sin(u * 6),
                 rot=math.pi, lift=False)
        # upside-down: feet at the trunks
        draw_bob(c, Kv)
        rrect(c, -80, 30, 160, 70, 20); fill_out(c, TRUNKS, 7)
        c.restore()
        # drips
        for k in range(4):
            ph = (u * 1.3 + k / 4) % 1
            c.new_path(); c.arc(hx + (k - 1.5) * 50, hy + 600 + ph * 400, 12, 0, 2 * math.pi)
            c.set_source_rgba(*WATER, 1 - ph); c.fill()
    w.append(kevin_hang)
    bt = u * 9
    fr = [bob(x=200, y=FLOOR + 130 - abs(math.sin(bt)) * 20, s=0.7, mouth="grin", happy=True, arm_l=-2.5, arm_r=2.5),
          lena(x=400, y=FLOOR + 130 - abs(math.sin(bt + 1)) * 20, s=0.7, mouth="grin", happy=True, arm_l=-2.5, arm_r=2.5),
          mia(x=600, y=FLOOR + 130 - abs(math.sin(bt + 2)) * 20, s=0.6, mouth="grin", happy=True, arm_l=-2.3, arm_r=2.3)]
    if u > hae:
        for f in fr:
            w.append(lambda c, f=f: draw_bob(c, f))
    w.append(lambda c: pool_bg_water_front(c, t, 1.0))
    if u < hae:
        ui.append(lambda c: text_out(c, "UND KEVIN?", 540, 1730, 110 * pop_in(u, ke), GREEN, sw=16))
    elif u < ba:
        ui.append(lambda c: wobble_text(c, "PITSCHNASS!", 540, 1730, 110 * eback(prog(u, hae, hae + 0.2)), TEAR, t, sw=16))
    else:
        ui.append(lambda c: wobble_text(c, "HAHAHA!", 540, 1730, 120 * eback(prog(u, ba, ba + 0.2)), YEL, t, sw=16))
    z = 1.25 - 0.25 * eio(prog(u, hae - 0.3, hae + 0.3))
    return dict(world=w, top=top, ui=ui, cam=dict(z=z, fx=lerp(TOWER_X - 230, 560, prog(u, hae - 0.3, hae + 0.3)),
                                                    fy=lerp(TOWER_Y + 450, 1150, prog(u, hae - 0.3, hae + 0.3))))


def S16(t, u, d):
    w, top, ui = [], [], []
    mo, um, ob = K(16, 0.15), K(16, 0.55), K(16, 0.8)
    dark = 0.6 * (1 - prog(u, um - 0.2, um))
    w.append(lambda c: room_bg(c, dark, t))
    w.append(lambda c: bed(c, 620))
    fl = ei(prog(u, ob - 0.15, ob + 0.35))
    p = bob(x=470, y=FLOOR - 230, s=0.9, mouth="smile", ma=0.6, es=0.9, look=(0.6, -0.5), sit=1.0)
    if u > um:
        p.update(mouth="o", ma=1.3, es=1.6, brow=0.9, look=(0, 1), arm_l=-2.5, arm_r=2.5, sit=0.0,
                 y=lerp(FLOOR - 230, -40, fl), rot=math.pi * eo(prog(u, ob, ob + 0.5)), lift=False)
    w.append(lambda c: draw_bob(c, p))
    # loose stuff falling up
    if u > um:
        def up(c):
            for i, (x, s0) in enumerate(((180, 0), (300, 1), (820, 2), (950, 3))):
                yy = lerp(FLOOR - 60, 120, ei(prog(u, um + 0.1 * i, d)))
                c.save(); c.translate(x, yy); c.rotate(u * (1 + i))
                rrect(c, -40, -30, 80, 60, 10); fill_out(c, [BLUE, GREEN, PINK, YEL][i], 6); c.restore()
        w.append(up)
    rot = math.pi * eio(prog(u, um, um + 0.6))
    if u < um:
        ui.append(lambda c: text_out(c, "pssst…", 540, 1730, 90 * pop_in(u, mo), WHITE, 0.8, sw=12))
    elif u < ob:
        ui.append(lambda c: wobble_text(c, "UMGEDREHT?!", 540, 1730, 110 * eback(prog(u, um, um + 0.2)), YEL, t, sw=16))
    post = []
    if u > ob:
        post.append(lambda c: wobble_text(c, "NACH OBEN!", 540, 1730, 130 * eback(prog(u, ob, ob + 0.2)), RED, t, sw=18))
    return dict(world=w, top=top, ui=ui, post=post, cam=dict(z=1.0 + 0.1 * eio(prog(u, 0, um)), fx=540, fy=1000, rot=rot))


def S17(t, u, d):
    w, top, ui = [], [], []
    schreib = K(17, 0.45)
    folge = K(17, 0.75)
    w.append(lambda c: room_bg(c, 0.0, t))
    fx, fy, fr = floaty(u, 12, 1)
    p = fbob(x=540 + fx, y=1720 + fy, s=0.8, rot=math.pi + fr, mouth="o", ma=1.0, es=1.4, arm_l=-2.4, arm_r=2.4)
    w.append(lambda c: draw_bob(c, p))
    kq = prog(u, 0, 0.3)

    def endcard(c):
        c.set_source_rgba(0.04, 0.04, 0.12, 0.72 * kq); c.paint()
        s1 = max(0.001, eback(prog(u, 0.05, 0.35)))
        text_out(c, "Würdest du", 540, 560, 84 * s1, WHITE)
        text_out(c, "10 Sekunden", 540, 680, 96 * s1, YEL, sw=20)
        text_out(c, "schweben wollen?", 540, 800, 84 * s1, WHITE)
        s2 = max(0.001, eback(prog(u, 0.4, 0.7)))
        c.save(); c.translate(540, 1010); c.scale(s2, s2)
        bb = fbob(x=0, y=0, s=0.35, rot=0.3 * math.sin(u * 2), mouth="grin", ma=1.0, happy=True, arm_l=-2.4, arm_r=2.4)
        draw_bob(c, bb)
        c.restore()
        s3 = max(0.001, eback(prog(u, schreib, schreib + 0.3)))
        text_out(c, "Schreib's in die Kommentare!", 540, 1230, 56 * s3, YEL)
        s4 = max(0.001, eback(prog(u, folge, folge + 0.3)))
        pul = 1 + 0.06 * math.sin(max(0, u - folge - 0.3) * 8)
        c.save(); c.translate(540, 1400); c.scale(s4 * pul, s4 * pul)
        rrect(c, -330, -75, 660, 150, 75); fill_out(c, RED, 8)
        c.restore()
        text_out(c, "+ Folge Bob", 540, 1425, 72 * s4 * pul, WHITE, sw=10)
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.0), post=[endcard])


FNS = [S0, S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16, S17]
IMPACTS += [(KA(0, 0.5), 0.4), (KA(3, 0.2), 0.8), (KA(3, 0.5), 0.6), (KA(6, 0.15), 0.4), (KA(8, 0.6), 0.4),
            (KA(10, 0.3) + 0.15, 0.6), (KA(11, 0.1), 0.3), (KA(11, 0.45), 0.4), (KA(11, 0.8), 0.5), (KA(12, 0.75), 1.0),
            (ST[13], 0.7), (KA(16, 0.8), 0.8)]


def frame(ctx, t):
    B.CAPTIONS = CAPTIONS; B.IMPACTS[:] = IMPACTS
    BADGE.clear()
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
    # UI is not rotated with the world
    ctx.save()
    ctx.translate(540 + sx, 960 + sy); ctx.scale(z, z); ctx.translate(-fx, -fy)
    if cam.get("rot", 0.0):
        ctx.identity_matrix()
    for f in r.get("ui", []):
        f(ctx)
    ctx.restore()
    for f in r.get("post", []):
        f(ctx)
    for f in BADGE:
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
        os.makedirs("stills17", exist_ok=True)
        for ts in sys.argv[2:]:
            render_png(float(ts), f"stills17/f_{float(ts):05.2f}.png")
    elif sys.argv[1] == "st":
        print(ST, DUR)
    else:
        render_range(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
