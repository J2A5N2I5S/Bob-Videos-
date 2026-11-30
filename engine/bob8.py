#!/usr/bin/env python3
"""Was wäre, wenn es kein Geld auf der Erde gäbe?"""
import sys, os, math, random, subprocess
import cairo
import bob as B
from bob import (W, H, FPS, FLOOR, S, rgb, clamp, lerp, prog, eo, ei, eio, eback, bob, walk, draw_bob,
                 dust, hearts_burst, sparkle, heart, text_out, rrect, fill_out, line, background, head_pos,
                 wobble, star, bubble, coin, bill, OUT, WHITE, YEL, GOLD, GREEN, GREY, RED, BLUE, PINK, SKIN, TEAR)
from bob3 import hand_pos, poof, sweat, faded, note, speed_lines
from bob6 import overlay, sign, fish, floor_marks
from bob7 import bread

LENA = rgb("F5C542"); TOM = rgb("9B6DDB"); ALI = rgb("F28C38"); KEV = rgb("5DBB63")
BOXC = [rgb("FF6B6B"), rgb("4CC9F0"), rgb("FFD166"), rgb("06D6A0"), rgb("8E7DFF"), rgb("F78C6B")]


def wallet(ctx, x, y, open_=0.0):
    ctx.new_path(); ctx.save(); ctx.translate(x, y)
    rrect(ctx, -80, -50, 160, 100, 16); fill_out(ctx, rgb("8B5A3C"), 7)
    ctx.save(); ctx.translate(0, -50); ctx.rotate(-1.2 * open_)
    rrect(ctx, -80, -12, 160, 24, 8); fill_out(ctx, rgb("A0693F"), 6); ctx.restore()
    ctx.restore()


def goods_shelf(ctx, x, fill, seed=3):
    ctx.new_path(); ctx.rectangle(x - 330, FLOOR - 820, 660, 830); fill_out(ctx, rgb("3a3a5c"), 9)
    rnd = random.Random(seed)
    for i in range(4):
        y = FLOOR - 780 + i * 200
        rrect(ctx, x - 320, y + 150, 640, 26, 6); fill_out(ctx, rgb("8a8aa8"), 6)
        for j in range(6):
            if rnd.random() < fill:
                h = rnd.uniform(70, 130)
                rrect(ctx, x - 300 + j * 102, y + 150 - h, 86, h, 10); fill_out(ctx, rnd.choice(BOXC), 6)


def cart(ctx, x, y, n, t, wob=0.0):
    ctx.new_path(); ctx.save(); ctx.translate(x, y)
    rnd = random.Random(9)
    for i in range(n):
        bx = rnd.uniform(-120, 120); by = -150 - i * 55
        ctx.save(); ctx.translate(bx + math.sin(t * 6 + i) * wob * i * 3, by); ctx.rotate(rnd.uniform(-0.3, 0.3) + wob * math.sin(t * 5 + i) * 0.1)
        rrect(ctx, -60, -40, 120, 80, 10); fill_out(ctx, BOXC[i % 6], 6); ctx.restore()
    ctx.move_to(-180, -160); ctx.line_to(160, -160); ctx.line_to(130, -40); ctx.line_to(-150, -40); ctx.close_path()
    ctx.set_source_rgba(0.75, 0.78, 0.85, 0.5); ctx.fill_preserve(); ctx.set_source_rgb(*OUT); ctx.set_line_width(8); ctx.stroke()
    for i in range(5):
        line(ctx, [(-150 + i * 70, -160), (-130 + i * 60, -40)], 4, OUT)
    line(ctx, [(-180, -160), (-240, -220)], 12)
    for wx in (-120, 100):
        ctx.new_path(); ctx.arc(wx, -10, 28, 0, 2 * math.pi); fill_out(ctx, rgb("2a2a3a"), 6)
    ctx.restore()


def chicken(ctx, x, y, s=1.0, t=0.0, mirror=False):
    ctx.new_path(); ctx.save(); ctx.translate(x, y); ctx.scale(s * (-1 if mirror else 1), s)
    line(ctx, [(-15, 40), (-15, 75)], 7, rgb("FF9F1C")); line(ctx, [(15, 40), (15, 75)], 7, rgb("FF9F1C"))
    ctx.new_path(); ctx.save(); ctx.scale(1.2, 1); ctx.arc(0, 0, 50, 0, 2 * math.pi); ctx.restore(); fill_out(ctx, WHITE, 6)
    fl = math.sin(t * 20) * 0.5
    ctx.save(); ctx.translate(-10, 0); ctx.rotate(-0.3 + fl)
    ctx.new_path(); ctx.save(); ctx.scale(1.3, 0.7); ctx.arc(-20, 0, 25, 0, 2 * math.pi); ctx.restore(); fill_out(ctx, rgb("EDEDF5"), 5)
    ctx.restore()
    ctx.new_path(); ctx.arc(45, -40, 28, 0, 2 * math.pi); fill_out(ctx, WHITE, 6)
    ctx.new_path(); ctx.move_to(70, -42); ctx.line_to(95, -35); ctx.line_to(70, -28); ctx.close_path(); ctx.set_source_rgb(*rgb("FF9F1C")); ctx.fill()
    for i in range(3):
        ctx.new_path(); ctx.arc(35 + i * 12, -70, 9, 0, 2 * math.pi); ctx.set_source_rgb(*RED); ctx.fill()
    ctx.new_path(); ctx.arc(52, -45, 5, 0, 2 * math.pi); ctx.set_source_rgb(*OUT); ctx.fill()
    ctx.restore()


def cow(ctx, x, y, s=1.0, t=0.0, lean=0.0, mood="neutral"):
    ctx.new_path(); ctx.save(); ctx.translate(x, y); ctx.rotate(lean); ctx.scale(s, s)
    for lx in (-130, -70, 70, 130):
        line(ctx, [(lx, 40), (lx + lean * 60, 200)], 26, OUT); line(ctx, [(lx, 40), (lx + lean * 60, 195)], 14, WHITE)
    rrect(ctx, -190, -110, 380, 170, 70); fill_out(ctx, WHITE, 8)
    for cx, cy, r in ((-90, -50, 40), (40, -20, 50), (120, -70, 28)):
        ctx.new_path(); ctx.arc(cx, cy, r, 0, 2 * math.pi); ctx.set_source_rgb(*OUT); ctx.fill()
    line(ctx, [(-190, -60), (-240, -10 + 20 * math.sin(t * 6))], 8)
    ctx.save(); ctx.translate(230, -110)
    rrect(ctx, -60, -70, 130, 130, 50); fill_out(ctx, WHITE, 8)
    rrect(ctx, -30, 10, 110, 60, 28); fill_out(ctx, rgb("F7B2C4"), 7)
    for nx in (5, 45):
        ctx.new_path(); ctx.arc(nx, 40, 8, 0, 2 * math.pi); ctx.set_source_rgb(*OUT); ctx.fill()
    for ex in (-15, 40):
        ctx.new_path(); ctx.arc(ex, -25, 14, 0, 2 * math.pi); fill_out(ctx, WHITE, 5)
        ctx.new_path(); ctx.arc(ex + 4, -25, 6, 0, 2 * math.pi); ctx.set_source_rgb(*OUT); ctx.fill()
    if mood == "angry":
        line(ctx, [(-32, -50), (0, -40)], 7); line(ctx, [(28, -40), (58, -50)], 7)
    elif mood == "sad":
        line(ctx, [(-32, -40), (0, -50)], 7); line(ctx, [(28, -50), (58, -40)], 7)
    for hx, sg in ((-40, -1), (60, 1)):
        ctx.new_path(); ctx.move_to(hx, -65); ctx.curve_to(hx + sg * 20, -100, hx + sg * 30, -110, hx + sg * 40, -105)
        ctx.set_source_rgb(*rgb("D9C9A3")); ctx.set_line_width(14); ctx.stroke()
    ctx.restore()
    ctx.restore()


def rope(ctx, x0, y0, x1, y1, slack=40):
    ctx.new_path(); ctx.move_to(x0, y0); ctx.curve_to(lerp(x0, x1, 0.33), lerp(y0, y1, 0.33) + slack, lerp(x0, x1, 0.66), lerp(y0, y1, 0.66) + slack, x1, y1)
    ctx.set_source_rgb(*rgb("A0763F")); ctx.set_line_width(9); ctx.stroke()


def scissors(ctx, x, y, t):
    ctx.save(); ctx.translate(x, y)
    a = 0.3 * abs(math.sin(t * 12))
    for sg in (-1, 1):
        ctx.save(); ctx.rotate(sg * a)
        line(ctx, [(0, 0), (110, 0)], 10, GREY)
        ctx.new_path(); ctx.arc(-25, sg * 18, 18, 0, 2 * math.pi); ctx.set_source_rgb(*RED); ctx.set_line_width(8); ctx.stroke()
        ctx.restore()
    ctx.restore()


def bulb(ctx, x, y, sc, glow=1.0):
    if sc <= 0.01:
        return
    ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc)
    for i in range(8):
        an = i * math.pi / 4
        line(ctx, [(math.cos(an) * 100, math.sin(an) * 100 - 10), (math.cos(an) * 135, math.sin(an) * 135 - 10)], 9, YEL, glow)
    ctx.new_path(); ctx.arc(0, -10, 70, 0, 2 * math.pi); fill_out(ctx, rgb("FFF3B0"), 8)
    rrect(ctx, -32, 55, 64, 45, 10); fill_out(ctx, GREY, 7)
    ctx.restore()


def cloud_rain(ctx, x, y, t, a=1.0):
    for dx, dy, r in ((-60, 0, 50), (0, -25, 65), (65, 0, 50)):
        ctx.new_path(); ctx.arc(x + dx, y + dy, r, 0, 2 * math.pi); ctx.set_source_rgba(0.55, 0.58, 0.68, a); ctx.fill()
    for i in range(6):
        ph = (t * 2 + i / 6) % 1
        xx = x - 90 + i * 36
        line(ctx, [(xx, y + 40 + ph * 200), (xx - 6, y + 70 + ph * 200)], 6, rgb("6EC6FF"), a * (1 - ph))


def printer(ctx, x, t, run=1.0):
    ctx.new_path(); rrect(ctx, x - 220, FLOOR - 420, 440, 420, 30); fill_out(ctx, rgb("6b6f8a"), 9)
    rrect(ctx, x - 160, FLOOR - 360, 320, 70, 14); fill_out(ctx, rgb("2a2a3a"), 6)
    for i in range(3):
        on = (int(t * 8) + i) % 3 == 0
        ctx.new_path(); ctx.arc(x - 120 + i * 50, FLOOR - 200, 16, 0, 2 * math.pi)
        ctx.set_source_rgb(*(GREEN if on else rgb("335533"))); ctx.fill()
    text_out(ctx, "€", x + 100, FLOOR - 160, 110, YEL)


CAPTIONS = [
    (0.0, 3.4, "Was wäre, wenn es *kein* *Geld* auf der Erde gäbe?"),
    (3.4, 7.0, "Erst: *Alles* *war* *gratis!*"),
    (7.0, 10.6, "Bob räumte den *ganzen* *Laden* leer."),
    (10.6, 14.2, "Doch dann wollte jeder *tauschen.*"),
    (14.2, 17.8, "Ein Haarschnitt? Kostet *zwei* *Hühner.*"),
    (17.8, 21.4, "Bob schleppte eine *Kuh* durch die ganze Stadt…"),
    (21.4, 25.0, "…und *keiner* wollte sie haben."),
    (25.0, 28.6, "Also probierten die Menschen etwas *Neues…*"),
    (28.6, 30.4, "Sie *halfen* sich einfach gegenseitig."),
    (30.4, 33.0, "Und plötzlich waren *alle* *reich.* Nur anders."),
    (33.0, 35.5, "Moment… *Kevin* hat das Geld *neu* *erfunden?!*"),
]
IMPACTS = [(1.0, 0.6), (1.3, 0.5), (19.0, 0.3), (20.2, 0.3), (25.5, 0.4), (33.3, 0.5), (33.65, 0.6), (34.05, 0.8)]


def sc1(t):
    world, ui = [], []
    Tp = 1.0
    p = bob(x=480, arm_r=1.6, mouth="smile", ma=0.8, look=(0.8, 0.3))
    if t >= 1.3:
        k = eback(prog(t, 1.3, 1.5))
        p.update(es=lerp(1, 1.45, k), mouth="o", ma=1.3, brow=0.5, look=(0.6, 0.0), arm_l=lerp(-0.12, -2.4, k))
    hx, hy = hand_pos(p)
    world.append(lambda c: draw_bob(c, p))
    world.append(lambda c: wallet(c, hx + 50, hy - 30, eo(prog(t, 0.2, 0.5))))
    if t < Tp:
        for i in range(4):
            q = clamp((t - 0.4 - i * 0.12) / 0.6)
            if q > 0:
                world.append(lambda c, i=i, q=q: bill(c, hx + 60 + i * 30, hy - 80 - q * 200, -0.3 + i * 0.25, 0.9))
    else:
        for i in range(4):
            world.append(lambda c, i=i: poof(c, t, Tp + i * 0.06, hx + 60 + i * 50, hy - 280 + (i % 2) * 40, 0.6, i))
    return world, ui, dict(z=1.0 + 0.04 * prog(t, 0, 3.4))


def sc2(t):
    u = t - 3.4
    world, ui = [], []
    world.append(lambda c: goods_shelf(c, 680, 0.95))
    sc = eback(prog(u, 0.2, 0.45))
    ui.append(lambda c: sign(c, 680, FLOOR - 920, "ALLES GRATIS!", sc * (1 + 0.05 * math.sin(u * 8)), YEL, 560))
    p = bob(x=lerp(-150, 250, eo(prog(u, 0, 1.0))), mouth="smile", ma=0.8, look=(0.8, -0.3))
    if u < 1.0:
        walk(p, u, 12, 0.35 * (1 - prog(u, 0.7, 1.0)))
    if u > 1.2:
        k = eback(prog(u, 1.2, 1.4))
        p.update(es=lerp(1, 1.35, k), mouth="grin", ma=1.0, brow=-0.2, arm_l=-2.6, arm_r=2.6,
                 y=FLOOR - 100 * abs(math.sin((u - 1.2) * 6)))
        for i in range(4):
            an = u * 2 + i * math.pi / 2
            ui.append(lambda c, an=an: sparkle(c, 250 + math.cos(an) * 280, 950 + math.sin(an) * 250, 30))
    world.append(lambda c: draw_bob(c, p))
    return world, ui, dict(z=1.0)


def sc3(t):
    u = t - 7.0
    world, ui = [], []
    world.append(lambda c: goods_shelf(c, 540, max(0.0, 0.95 - u * 0.3), 3))
    x = 540 + 380 * math.sin(u * 3.2)
    vx = math.cos(u * 3.2)
    n = min(9, 2 + int(u * 2.5))
    p = bob(x=x - 150 * (1 if vx > 0 else -1), mouth="grin", ma=1.1, es=1.3, brow=-0.2, mirror=vx < 0, look=(0.8, 0))
    walk(p, u, 24, 0.6); p.update(arm_r=1.4, arm_l=-0.6)
    world.append(lambda c: draw_bob(c, p))
    world.append(lambda c: cart(c, x + 60 * (1 if vx > 0 else -1), FLOOR, n, t, 1.0))
    world.append(lambda c: speed_lines(c, x, FLOOR - 300, 1 if vx > 0 else -1, abs(vx), 3, u))
    return world, ui, dict(z=1.0)


def sc4(t):
    u = t - 10.6
    world, ui = [], []
    figs = [(LENA, 180, "huhn"), (TOM, 420, "fisch"), (ALI, 900, "brot")]
    for i, (col, x, item) in enumerate(figs):
        f = bob(x=x, s=0.9, body=col, mouth="smile" if i % 2 else "line", ma=0.6, arm_r=1.9 + 0.15 * math.sin(u * 5 + i),
                look=(0.6 if x < 540 else -0.6, -0.2), brow=0.3)
        world.append(lambda c, f=f: draw_bob(c, f))
        hx, hy = hand_pos(f)
        if item == "huhn":
            world.append(lambda c, hx=hx, hy=hy: chicken(c, hx + 20, hy - 60, 0.7, t))
        elif item == "fisch":
            world.append(lambda c, hx=hx, hy=hy: fish(c, hx + 30, hy - 40, 0.7, 0.2 * math.sin(t * 6), rgb("4CC9F0")))
        else:
            world.append(lambda c, hx=hx, hy=hy: bread(c, hx + 20, hy - 30, 0.5, 0, 0.0))
    p = bob(x=660, mouth="wavy", brow=0.6, es=1.15, look=(math.sin(u * 3) * 0.9, 0), arm_l=-0.6, arm_r=0.6)
    world.append(lambda c: draw_bob(c, p))
    hpx, hpy = head_pos(p)
    for i in range(3):
        ph = (u * 0.9 + i * 0.33) % 1
        ui.append(lambda c, i=i, ph=ph: text_out(c, "?", hpx - 120 + i * 120 + math.sin(ph * 6 + i) * 25, hpy - 220 - ph * 160,
                                                 80 * min(1, ph * 5), WHITE, 1 - ph))
    ui.append(lambda c: text_out(c, "⇄" if False else "<->", 300, 800, 90 * eback(prog(u, 0.5, 0.7)), YEL))
    return world, ui, dict(z=1.0)


def sc5(t):
    u = t - 14.2
    world, ui = [], []
    world.append(lambda c: (c.new_path(), rrect(c, 640, FLOOR - 1000, 380, 220, 24), fill_out(c, WHITE, 8)))
    world.append(lambda c: text_out(c, "Haarschnitt =", 830, FLOOR - 930, 46, OUT, sw=1))
    for i in range(2):
        world.append(lambda c, i=i: chicken(c, 760 + i * 140, FLOOR - 840, 0.55, t + i, False))
    barber = bob(x=830, s=1.0, body=TOM, mirror=True, mouth="smile", ma=0.7, look=(-0.8, 0), arm_r=1.8, brow=-0.3)
    hx, hy = hand_pos(barber)
    world.append(lambda c: draw_bob(c, barber))
    world.append(lambda c: scissors(c, hx - 40, hy - 20, t))
    p = bob(x=330, mouth="smile", ma=0.6, look=(0.8, -0.3))
    if u > 1.4:
        p.update(es=1.25, mouth="o", ma=1.0, brow=0.5, look=(0.7, -0.8))
    if u > 2.4:
        p.update(mouth="frown", ma=0.8, brow=0.9, look=(0, 0), arm_l=-0.9, arm_r=0.9, es=1.1)
    world.append(lambda c: draw_bob(c, p))
    bx, by = head_pos(p)
    sc = eback(prog(u, 2.5, 2.7)) * (1 - prog(u, 3.45, 3.6))
    ui.append(lambda c: bubble(c, bx + 60, by - 280, "Ich hab doch keine Haare!", sc * 0.75))
    return world, ui, dict(z=1.0)


def sc6(t):
    u = t - 17.8
    world, ui = [], []
    world.append(lambda c: floor_marks(c, u * 150))
    tug = math.sin(u * 4)
    p = bob(x=840, rot=0.18 + 0.05 * tug, mouth="frown", ma=0.6, brow=0.9, es=1.2, look=(-0.8, 0),
            arm_l=-1.4, arm_r=-1.0, leg_l=-0.3 + 0.2 * tug, leg_r=0.3 - 0.2 * tug, mirror=False)
    hx, hy = hand_pos(p, -1)
    cx = 220 - 20 * tug
    world.append(lambda c: cow(c, cx, FLOOR - 205 * 1.35, 1.35, t, -0.12 - 0.04 * tug, "angry"))
    world.append(lambda c: rope(c, cx + 330, FLOOR - 440, hx, hy, 20 + 20 * tug))
    world.append(lambda c: draw_bob(c, p))
    hpx, hpy = head_pos(p)
    world.append(lambda c: sweat(c, hpx, hpy, u, S))
    for ts in (1.2, 2.4):
        d = u - ts
        if 0 <= d < 0.9:
            ui.append(lambda c, d=d: text_out(c, "MUUUH!", 300, 900 - 40 * d, 90 * eback(d / 0.2), WHITE, 1 - prog(d, 0.6, 0.9)))
    return world, ui, dict(z=1.0)


def sc7(t):
    u = t - 21.4
    world, ui = [], []
    world.append(lambda c: cow(c, 230, FLOOR - 205 * 1.25, 1.25, t, 0, "sad"))
    p = bob(x=700, mouth="smile", ma=0.6, arm_l=-1.4, look=(-0.8, 0), brow=0.4)
    figs = []
    for i, (col, x, ts) in enumerate(((LENA, 900, 0.4), (TOM, 900, 1.4), (ALI, 900, 2.4))):
        d = u - ts
        if 0 <= d < 1.0:
            xx = lerp(1250, 900, eo(d / 0.3)) if d < 0.6 else lerp(900, 1300, ei((d - 0.6) / 0.4))
            f = bob(x=xx, s=0.95, body=col, mirror=d < 0.6, mouth="frown", ma=0.6, brow=0.4, look=(-0.7, 0),
                    head_rot=0.25 * math.sin(d * 25) if 0.2 < d < 0.6 else 0)
            figs.append(f)
            sc = eback(prog(d, 0.25, 0.4)) * (1 - prog(d, 0.55, 0.65))
            hx, hy = head_pos(f)
            ui.append(lambda c, hx=hx, hy=hy, sc=sc: bubble(c, hx - 30, hy - 260, "Nein!", sc * 0.85))
    for f in figs:
        world.append(lambda c, f=f: draw_bob(c, f))
    if u > 2.9:
        p.update(mouth="frown", ma=1.0, brow=1.0, arm_l=-0.4, head_dy=15, look=(0, 0.6), tears=prog(u, 3.0, 3.3), tt=u)
    world.append(lambda c: draw_bob(c, p))
    if u > 2.9:
        world.append(lambda c: cloud_rain(c, 520, 640, t, eo(prog(u, 2.9, 3.3))))
    return world, ui, dict(z=1.0)


def sc8(t):
    u = t - 25.0
    world, ui = [], []
    world.append(lambda c: cow(c, 200, FLOOR - 205 * 1.15, 1.15, t, 0, "neutral"))
    p = bob(x=640, mouth="frown", ma=0.6, look=(0.3, -0.8), brow=0.6, arm_r=2.4, head_rot=0.1)
    if u > 0.5:
        k = eback(prog(u, 0.5, 0.7))
        p.update(es=lerp(1, 1.35, k), mouth="grin", ma=0.9, brow=-0.2, look=(0, -0.9), arm_r=2.9, head_rot=0)
    world.append(lambda c: draw_bob(c, p))
    hpx, hpy = head_pos(p)
    ui.append(lambda c: bulb(c, hpx + 250, hpy - 170, eback(prog(u, 0.5, 0.75)), 0.6 + 0.4 * math.sin(t * 10)))
    figs = [(LENA, 950, 0.8), (TOM, 1020, 0.7)]
    for col, x, s in figs:
        f = bob(x=x, s=s, body=col, y=FLOOR - 40, mouth="o", ma=0.6, look=(-0.8, -0.2), es=1.15 if u > 0.8 else 1)
        world.insert(0, lambda c, f=f: draw_bob(c, f))
    return world, ui, dict(z=1.0)


def sc9(t):
    u = t - 28.6
    world, ui = [], []
    if u < 1.8:
        m = bob(x=780, s=1.1, body=LENA, mouth="grin", ma=0.7, happy=True, arm_l=-1.4, arm_r=1.4)
        p = bob(x=330, mouth="grin", ma=0.7, happy=True, arm_l=-1.4, arm_r=1.4)
        world += [lambda c: draw_bob(c, p), lambda c: draw_bob(c, m)]
        bx = lerp(330, 780, 0.5)
        world.append(lambda c: (c.new_path(), rrect(c, 380, FLOOR - 520, 360, 180, 16), fill_out(c, rgb("C9A26B"), 8)))
        sc = eback(prog(u, 0.6, 0.8)) * (1 - prog(u, 1.6, 1.75))
        ui.append(lambda c: bubble(c, 800, FLOOR - 920, "Danke!", sc * 0.9))
    else:
        k = u - 1.8
        world.append(lambda c: cow(c, 860, FLOOR - 205, 0.75, t, 0, "neutral"))
        figs = [(ALI, 160, 0.85), (RED, 400, S), (LENA, 620, 1.05)]
        for i, (col, x, s) in enumerate(figs):
            bt = k * 6 + i
            f = bob(x=x, s=s, body=col, mouth="grin", ma=0.8, happy=True, blush=0.5, y=FLOOR - abs(math.sin(bt)) * 25,
                    arm_l=-2.4 + 0.3 * math.sin(bt), arm_r=2.4 - 0.3 * math.sin(bt))
            world.append(lambda c, f=f: draw_bob(c, f))
        for i in range(8):
            an = k * 2 + i * math.pi / 4
            ui.append(lambda c, an=an: sparkle(c, 540 + math.cos(an) * 400, 950 + math.sin(an) * 300, 34 * (0.6 + 0.4 * math.sin(t * 5 + an))))
        ui.append(lambda c: hearts_burst(c, t, 30.5, 420, FLOOR - 800, 10, 111, 380))
    return world, ui, dict(z=1.0)


def sc10(t):
    u = t - 32.2
    world, ui = [], []
    world.append(lambda c: printer(c, 760, t))
    rnd = random.Random(3)
    for i in range(10):
        q = (u * 1.3 + i / 10) % 1
        bx = 640 + q * 200 + rnd.uniform(-40, 40); by = FLOOR - 300 - math.sin(q * math.pi) * 500
        world.append(lambda c, bx=bx, by=by, i=i, q=q: bill(c, bx, by, q * 6 + i, 0.8))
    kv = bob(x=960, s=0.95, body=KEV, cap=True, euro=True, mirror=True, mouth="grin", ma=1.0, brow=-0.9,
             arm_l=-2.4 + 0.3 * math.sin(u * 14), arm_r=2.4 - 0.3 * math.sin(u * 14))
    world.append(lambda c: draw_bob(c, kv))
    p = bob(x=280, mouth="grin", ma=0.6, happy=True)
    if u > 0.6:
        k = eback(prog(u, 0.6, 0.8))
        p.update(happy=False, es=lerp(1, 1.45, k), mouth="o", ma=1.3, brow=0.4, brow_up=10, arm_l=-2.3, arm_r=2.3, look=(0.85, 0))
    world.append(lambda c: draw_bob(c, p))
    sc = eback(prog(u, 0.3, 0.5))
    khx, khy = head_pos(kv)
    ui.append(lambda c: bubble(c, khx - 60, khy - 250, "Neues Geld!", sc * 0.85))
    zs = [(33.3, 1.3), (33.65, 1.6), (34.05, 1.9)]
    z = 1.0
    for ti, zz in zs:
        if t >= ti:
            z = lerp(z, zz, eo(prog(t, ti, ti + 0.1)))
    f = prog(z, 1.0, 1.3)
    hx, hy = head_pos(p)
    cam = dict(z=z, fx=lerp(540, hx, f), fy=lerp(960, hy + 30, f), ax=540, ay=lerp(960, 1050, f))
    post = []
    if t >= 35.5:
        kq = prog(t, 35.5, 35.8)

        def endcard(c):
            c.set_source_rgba(0.04, 0.04, 0.12, 0.74 * kq); c.paint()
            s1 = max(0.001, eback(prog(t, 35.55, 35.85)))
            text_out(c, "Was würdest du", 540, 620, 84 * s1, WHITE)
            text_out(c, "ohne Geld", 540, 740, 110 * s1, YEL, sw=22)
            text_out(c, "vermissen?", 540, 850, 84 * s1, WHITE)
            s3 = max(0.001, eback(prog(t, 37.6, 37.9)))
            text_out(c, "Schreib's in die Kommentare!", 540, 1010, 56 * s3, YEL)
            s4 = max(0.001, eback(prog(t, 38.1, 38.4)))
            pul = 1 + 0.06 * math.sin(max(0, t - 38.4) * 8)
            c.save(); c.translate(540, 1190); c.scale(s4 * pul, s4 * pul)
            rrect(c, -330, -70, 660, 140, 70); fill_out(c, RED, 8)
            heart(c, -262, 6, 0.85, WHITE)
            c.restore()
            text_out(c, "Liken & Folgen", 595, 1215, 66 * s4 * pul, WHITE, sw=10)
        post.append(endcard)
    return world, ui, cam, post


SCENES = [(0, 3.4, sc1), (3.4, 7.0, sc2), (7.0, 10.6, sc3), (10.6, 14.2, sc4), (14.2, 17.8, sc5),
          (17.8, 21.4, sc6), (21.4, 25.0, sc7), (25.0, 28.6, sc8), (28.6, 32.2, sc9), (32.2, 99, sc10)]

B.CAPTIONS = CAPTIONS
B.IMPACTS[:] = IMPACTS


def frame(ctx, t):
    B.CAPTIONS = CAPTIONS; B.IMPACTS[:] = IMPACTS
    for a, b, fn in SCENES:
        if a <= t < b:
            res = fn(t); break
    world, ui, cam = res[0], res[1], res[2]
    post = res[3] if len(res) > 3 else []
    sx, sy, zp = B.shake_offset(t)
    z = cam.get("z", 1.0) + zp
    fx, fy = cam.get("fx", 540), cam.get("fy", 960)
    ax, ay = cam.get("ax", 540), cam.get("ay", 960)
    ctx.save()
    ctx.translate(ax + sx, ay + sy); ctx.scale(z, z); ctx.translate(-fx, -fy)
    background(ctx)
    for f in world:
        f(ctx)
    for f in ui:
        f(ctx)
    ctx.restore()
    for f in post:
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
        os.makedirs("stills8", exist_ok=True)
        for ts in sys.argv[2:]:
            render_png(float(ts), f"stills8/f_{float(ts):05.2f}.png")
    else:
        render_range(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
