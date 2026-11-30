#!/usr/bin/env python3
"""Was wäre, wenn wir nur noch Energydrinks trinken würden?"""
import sys, os, math, random, subprocess
import cairo
import bob as B
from bob import (W, H, FPS, FLOOR, S, rgb, clamp, lerp, prog, eo, ei, eio, eback, bob, walk, draw_bob,
                 dust, hearts_burst, sparkle, heart, text_out, rrect, fill_out, line, background, head_pos,
                 wobble, star, bubble, OUT, WHITE, YEL, GOLD, GREEN, GREY, RED, BLUE, PINK, SKIN, TEAR)
from bob3 import hand_pos, poof, sweat, faded, speed_lines, wall_clock, note, puff
from bob4 import steam

LENA = rgb("F5C542"); TOM = rgb("9B6DDB"); ALI = rgb("F28C38"); KEV = rgb("5DBB63")
CANC = rgb("3A86FF"); SILVER = rgb("D8DCE6")


def can(ctx, x, y, s=1.0, rot=0.0):
    ctx.new_path(); ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s)
    rrect(ctx, -38, -80, 76, 160, 14); fill_out(ctx, CANC, 6)
    ctx.save(); rrect(ctx, -38, -80, 76, 160, 14); ctx.clip()
    ctx.move_to(-40, 30); ctx.line_to(40, -10); ctx.line_to(40, 10); ctx.line_to(-40, 50); ctx.close_path()
    ctx.set_source_rgb(*SILVER); ctx.fill()
    ctx.restore()
    bolt(ctx, 0, -20, 0.55, 0.15)
    rrect(ctx, -34, -88, 68, 16, 6); fill_out(ctx, SILVER, 5)
    rrect(ctx, -34, 74, 68, 14, 6); fill_out(ctx, SILVER, 5)
    ctx.restore()


def bolt(ctx, x, y, s=1.0, rot=0.0, a=1.0):
    ctx.new_path(); ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s)
    pts = [(10, -80), (-35, 10), (0, 10), (-15, 80), (40, -15), (5, -15), (25, -80)]
    ctx.move_to(*pts[0])
    for p in pts[1:]:
        ctx.line_to(*p)
    ctx.close_path(); ctx.set_source_rgba(*YEL, a); ctx.fill_preserve()
    ctx.set_source_rgba(*OUT, a); ctx.set_line_width(6); ctx.stroke()
    ctx.restore()


def aura(ctx, hx, hy, t, a=1.0, r=300, n=6):
    if a <= 0:
        return
    for i in range(n):
        if (int(t * 18) + i) % 3 == 0:
            continue
        an = i * 2 * math.pi / n + t * 2
        bolt(ctx, hx + math.cos(an) * r, hy + 150 + math.sin(an) * r * 1.2, 0.7, an, a)


def jitter(t, amp=8):
    return amp * math.sin(t * 77) + amp * 0.6 * math.sin(t * 53)


def afterimages(ctx, p, dx, n=3):
    for k in range(n, 0, -1):
        q = dict(p); q["x"] = p["x"] - dx * k
        faded(ctx, lambda c, q=q: draw_bob(c, q), 0.18 * (n + 1 - k) / n)


def bed(ctx, x):
    ctx.new_path(); rrect(ctx, x - 420, FLOOR - 230, 840, 160, 20); fill_out(ctx, rgb("8B5A3C"), 8)
    rrect(ctx, x - 440, FLOOR - 380, 50, 380, 14); fill_out(ctx, rgb("7A4E2D"), 8)
    rrect(ctx, x + 390, FLOOR - 300, 50, 300, 14); fill_out(ctx, rgb("7A4E2D"), 8)
    rrect(ctx, x - 400, FLOOR - 290, 800, 80, 30); fill_out(ctx, WHITE, 7)


def blanket(ctx, x):
    ctx.new_path(); rrect(ctx, x - 200, FLOOR - 360, 590, 170, 50); fill_out(ctx, rgb("4A5BD4"), 8)
    for i in range(4):
        line(ctx, [(x - 150 + i * 130, FLOOR - 350), (x - 150 + i * 130, FLOOR - 200)], 6, rgb("6C7BE8"))


def sheep(ctx, x, y, s=1.0, leg=0.0):
    ctx.new_path(); ctx.save(); ctx.translate(x, y); ctx.scale(s, s)
    for dx in (-30, 30):
        line(ctx, [(dx, 20), (dx + leg * 20, 60)], 12)
    for dx, dy, r in ((-30, 0, 34), (0, -15, 38), (30, 0, 34), (0, 12, 34)):
        ctx.new_path(); ctx.arc(dx, dy, r, 0, 2 * math.pi); ctx.set_source_rgb(*WHITE); ctx.fill()
    ctx.new_path(); ctx.arc(62, -10, 22, 0, 2 * math.pi); ctx.set_source_rgb(*OUT); ctx.fill()
    ctx.restore()


def thought(ctx, x, y, w, h, a=1.0):
    ctx.new_path(); rrect(ctx, x - w / 2, y - h / 2, w, h, 70); ctx.set_source_rgba(1, 1, 1, 0.92 * a); ctx.fill_preserve()
    ctx.set_source_rgba(*OUT, a); ctx.set_line_width(7); ctx.stroke()
    for i, (dx, dy, r) in enumerate(((-w * 0.25, h / 2 + 30, 22), (-w * 0.32, h / 2 + 75, 14))):
        ctx.new_path(); ctx.arc(x + dx, y + dy, r, 0, 2 * math.pi); ctx.set_source_rgba(1, 1, 1, 0.92 * a); ctx.fill_preserve()
        ctx.set_source_rgba(*OUT, a); ctx.stroke()


def energy_bar(ctx, x, y, lvl, blink=True):
    ctx.new_path(); rrect(ctx, x - 230, y - 45, 460, 90, 22); fill_out(ctx, rgb("1b1b24"), 8)
    col = GREEN if lvl > 0.5 else (YEL if lvl > 0.2 else RED)
    if blink and lvl > 0.005:
        rrect(ctx, x - 216, y - 31, max(10, 432 * lvl), 62, 14); ctx.set_source_rgb(*col); ctx.fill()
    bolt(ctx, x - 290, y, 0.55)


def zzz(ctx, x, y, t, a=1.0, s=1.0):
    for i in range(3):
        ph = (t * 0.6 + i / 3) % 1
        text_out(ctx, "Z", x + ph * 120 * s + math.sin(ph * 6) * 15, y - ph * 240 * s, (40 + ph * 50) * s, WHITE, a * (1 - ph))


def glass(ctx, x, y, s=1.0, rot=0.0, fill=1.0):
    ctx.new_path(); ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s)
    ctx.move_to(-45, -80); ctx.line_to(-35, 80); ctx.line_to(35, 80); ctx.line_to(45, -80); ctx.close_path()
    ctx.set_source_rgba(0.8, 0.95, 1, 0.35); ctx.fill_preserve()
    ctx.save(); ctx.clip()
    top = 80 - 150 * fill
    ctx.rectangle(-60, top, 120, 200); ctx.set_source_rgba(0.35, 0.75, 1.0, 0.85); ctx.fill()
    ctx.restore()
    ctx.move_to(-45, -80); ctx.line_to(-35, 80); ctx.line_to(35, 80); ctx.line_to(45, -80)
    ctx.set_source_rgb(*OUT); ctx.set_line_width(7); ctx.stroke()
    line(ctx, [(-25, -55), (-20, 40)], 6, WHITE, 0.7)
    ctx.restore()


def flower(ctx, x, k, col):
    if k <= 0:
        return
    h = 200 * k
    line(ctx, [(x, FLOOR), (x, FLOOR - h)], 10, rgb("3FA35A"))
    for i in range(6):
        an = i * math.pi / 3
        ctx.new_path(); ctx.arc(x + math.cos(an) * 28 * k, FLOOR - h + math.sin(an) * 28 * k, 20 * k, 0, 2 * math.pi)
        fill_out(ctx, col, 5)
    ctx.new_path(); ctx.arc(x, FLOOR - h, 16 * k, 0, 2 * math.pi); fill_out(ctx, YEL, 5)


def truck(ctx, x, t, drv):
    ctx.new_path(); ctx.save(); ctx.translate(x, FLOOR - 90)
    rrect(ctx, -60, -430, 560, 380, 20); fill_out(ctx, WHITE, 9)
    for i in range(5):
        for j in range(2):
            can(ctx, 20 + i * 100, -330 + j * 170, 0.75)
    rrect(ctx, -290, -330, 250, 280, 40); fill_out(ctx, KEV, 9)
    ctx.save(); ctx.rectangle(-280, -320, 200, 140); ctx.clip()
    d = dict(drv); d.update(x=-170, y=-60, s=0.45, mirror=True)
    draw_bob(ctx, d)
    ctx.restore()
    rrect(ctx, -270, -315, 190, 130, 20); ctx.set_source_rgba(0.7, 0.9, 1, 0.25); ctx.fill_preserve()
    ctx.set_source_rgb(*OUT); ctx.set_line_width(8); ctx.stroke()
    for wx in (-180, 120, 400):
        ctx.new_path(); ctx.arc(wx, -40, 55, 0, 2 * math.pi); fill_out(ctx, rgb("2a2a3a"), 8)
        ctx.new_path(); ctx.arc(wx, -40, 22, 0, 2 * math.pi); ctx.set_source_rgb(0.75, 0.75, 0.8); ctx.fill()
    ctx.restore()


def spray(ctx, t, t0, x, y):
    d = t - t0
    if 0 <= d < 0.5:
        rnd = random.Random(5)
        for i in range(14):
            an = -math.pi / 2 + rnd.uniform(-0.7, 0.7); sp = rnd.uniform(200, 500)
            ctx.new_path(); ctx.arc(x + math.cos(an) * sp * d, y + math.sin(an) * sp * d + 500 * d * d, 7, 0, 2 * math.pi)
            ctx.set_source_rgba(0.9, 0.95, 1, 1 - d / 0.5); ctx.fill()


CAPTIONS = [
    (0.0, 3.4, "Was wäre, wenn wir *nur* *noch* *Energydrinks* trinken würden?"),
    (3.4, 7.0, "Erst: *unendlich* *Energie!*"),
    (7.0, 10.6, "Bald trank die *ganze* *Welt* nichts anderes."),
    (10.6, 14.2, "Aber schlafen? *Unmöglich.*"),
    (14.2, 17.8, "Sein Herz *raste* wie verrückt."),
    (17.8, 21.4, "Und dann kam… *der* *Crash.*"),
    (21.4, 25.0, "Die ganze Welt *schlief* *ein.* Überall."),
    (25.0, 28.6, "Bis jemand ihm etwas *ganz* *Neues* gab…"),
    (28.6, 29.8, "*Wasser.*"),
    (29.8, 32.2, "Langweilig? Vielleicht. Aber es *wirkt.*"),
    (32.3, 34.6, "Oh nein… *Kevin* hat *Nachschub!*"),
]
IMPACTS = [(1.5, 1.0), (19.7, 1.0), (20.0, 0.4), (20.3, 0.4), (20.6, 0.4), (29.7, 0.4), (32.4, 0.5)]


def sc1(t):
    world, ui = [], []
    hyper = t >= 1.5
    p = bob(x=540 + (jitter(t) if hyper else 0), arm_r=2.3, mouth="smile", ma=0.6, look=(0.6, -0.3))
    crot = -0.2
    if 0.6 <= t < 1.4:
        k = eio(prog(t, 0.6, 0.8))
        p.update(arm_r=lerp(2.3, 3.0, k), head_rot=-0.25 * k, head_dy=-10 * k, blink=0.3, mouth="o", ma=0.6,
                 look=(0.5, -0.8))
        crot = lerp(-0.2, -2.3, k)
    if hyper:
        k = eback(prog(t, 1.5, 1.7))
        p.update(es=lerp(1, 1.5, k), mouth="grin", ma=1.2, brow=-0.4, brow_up=15, look=(0, 0),
                 arm_l=lerp(-0.12, -2.6, k), arm_r=lerp(3.0, 2.6, k), head_rot=0, head_dy=0, blink=1)
    hx, hy = hand_pos(p)
    hpx, hpy = head_pos(p)
    world.append(lambda c: aura(c, hpx, hpy, t, eo(prog(t, 1.5, 1.8))))
    world.append(lambda c: draw_bob(c, p))
    if t < 1.75:
        world.append(lambda c: can(c, hx - 30, hy - 50, 1.0, crot))
        world.append(lambda c: spray(c, t, 0.3, hx - 30, hy - 140))
    else:
        d = t - 1.75
        world.append(lambda c: can(c, hx + 700 * d, hy - 50 - 900 * d + 1500 * d * d, 1.0, d * 15))
    if hyper:
        ui.append(lambda c: text_out(c, "ZING!", 300, 760, 120 * eback(prog(t, 1.5, 1.7)) * (1 - prog(t, 2.4, 2.6)), YEL))
    return world, ui, dict(z=1.0 + 0.05 * prog(t, 0, 3.4))


def sc2(t):
    world, ui = [], []
    if t < 4.6:
        u = t - 3.4
        x = 540 + 380 * math.sin(u * 7)
        vx = math.cos(u * 7)
        p = bob(x=x, rot=0.2 * vx, mouth="grin", ma=1.2, es=1.4, brow=-0.3, arm_l=-1.8 - 0.4 * vx, arm_r=1.8 - 0.4 * vx)
        walk(p, u, 40, 0.7); p.update(arm_l=-1.8, arm_r=1.8)
        world.append(lambda c: afterimages(c, p, 90 * vx, 3))
        world.append(lambda c: draw_bob(c, p))
        world.append(lambda c: speed_lines(c, x, FLOOR - 300, 1 if vx > 0 else -1, 1, 5, u))
    elif t < 5.8:
        u = t - 4.6
        ph = math.sin(u * 28)
        k = (ph + 1) / 2
        p = bob(x=540, y=FLOOR - 60 * k, mouth="grin", ma=1.0, es=1.4, brow=-0.3,
                arm_l=lerp(-0.3, -2.8, k), arm_r=lerp(0.3, 2.8, k), leg_l=lerp(0, -0.5, k), leg_r=lerp(0, 0.5, k))
        world.append(lambda c: draw_bob(c, p))
        n = int(prog(u, 0, 1.1) * 100)
        ui.append(lambda c: text_out(c, f"{n}!", 860, 900, 110, YEL))
    else:
        u = t - 5.8
        p = bob(x=540, y=FLOOR - 450 * S + 40, center=True, rot=u * 25, mouth="grin", ma=1.0, es=1.4,
                arm_l=-1.6, arm_r=1.6, sy=1.0)
        world.append(lambda c: dust(c, t, 5.8, 540, FLOOR, 8, 2))
        world.append(lambda c: dust(c, t, 6.3, 540, FLOOR, 8, 3))
        world.append(lambda c: draw_bob(c, p))
        for i in range(6):
            an = u * 9 + i
            world.append(lambda c, an=an: line(c, [(540 + math.cos(an) * 380, 1000 + math.sin(an) * 120),
                                                   (540 + math.cos(an + 0.5) * 380, 1000 + math.sin(an + 0.5) * 120)], 8, WHITE, 0.5))
    hpx, hpy = head_pos(p) if not p["center"] else (p["x"], p["y"] - 200)
    world.append(lambda c: aura(c, hpx, hpy, t, 0.8, 330))
    return world, ui, dict(z=1.0)


def sc3(t):
    u = t - 7.0
    world, ui = [], []
    for i, col in enumerate((LENA, TOM, ALI, BLUE, KEV)):
        sp = (1 if i % 2 == 0 else -1) * (700 + i * 120)
        x = (i * 290 + u * sp) % 1500 - 200
        f = bob(x=x, s=0.6, y=FLOOR - 80, body=col, mouth="grin", ma=1.1, es=1.4, brow=-0.3,
                cap=(col == KEV), arm_r=2.6, arm_l=-2.6 + 0.5 * math.sin(u * 30 + i))
        walk(f, u + i, 40, 0.7); f["arm_r"] = 2.6
        dx = 50 * (1 if sp > 0 else -1)
        world.append(lambda c, f=f, dx=dx: afterimages(c, f, dx, 2))
        world.append(lambda c, f=f: faded(c, lambda cc: draw_bob(cc, f), 0.85))
        hx, hy = hand_pos(f)
        world.append(lambda c, hx=hx, hy=hy: can(c, hx, hy - 40, 0.55, -0.3))
    bt = u * 14
    p = bob(x=540 + jitter(t, 5), y=FLOOR - abs(math.sin(bt)) * 50, mouth="grin", ma=1.1, es=1.4, brow=-0.3,
            arm_l=-2.5 + 0.5 * math.sin(bt), arm_r=2.5 + 0.5 * math.sin(bt + math.pi), head_rot=0.2 * math.sin(bt),
            leg_l=0.3 * math.sin(bt), leg_r=-0.3 * math.sin(bt))
    hpx, hpy = head_pos(p)
    world.append(lambda c: aura(c, hpx, hpy, t, 1.0, 320, 8))
    world.append(lambda c: draw_bob(c, p))
    rnd = random.Random(8)
    for i in range(6):
        x0 = rnd.uniform(100, 980); ph = rnd.uniform(0, 1)
        q = (u * 0.7 + ph) % 1
        ui.append(lambda c, x0=x0, q=q, i=i: can(c, x0, lerp(FLOOR, 600, math.sin(math.pi * q)), 0.6, q * 12 + i))
    return world, ui, dict(z=1.0)


def sc4(t):
    u = t - 10.6
    world, ui = [], []
    world.append(lambda c: wall_clock(c, 860, 650, t, 30))
    world.append(lambda c: bed(c, 500))
    jit = 0.3 * math.sin(t * 40)
    p = bob(x=400, y=FLOOR - 255, s=0.85, rot=-math.pi / 2, lift=False, es=1.45, look=(jit, -0.7 + 0.2 * math.sin(t * 33)),
            mouth="wavy", brow=0.6, arm_l=-0.3, arm_r=0.3)
    world.append(lambda c: draw_bob(c, p))
    world.append(lambda c: blanket(c, 500))
    tx, ty = 400, 760

    def thought_sheep(c):
        thought(c, tx, ty, 520, 300, eo(prog(u, 0.4, 0.8)))
        if u > 0.6:
            c.save(); c.rectangle(tx - 250, ty - 140, 500, 280); c.clip()
            line(c, [(tx - 20, ty + 110), (tx - 20, ty + 40), (tx + 40, ty + 40), (tx + 40, ty + 110)], 10, rgb("8B5A3C"))
            for i in range(3):
                q = (u * 2.6 + i / 3) % 1
                sheep(c, lerp(tx - 300, tx + 320, q), ty + 60 - 110 * math.sin(math.pi * q), 0.7, math.sin(u * 40))
            c.restore()
    ui.append(thought_sheep)
    n = int(clamp(u / 3.4) * 1000) + 1
    ui.append(lambda c: text_out(c, f"Schaf Nr. {n}", tx, ty - 190, 54 * eo(prog(u, 0.7, 0.9)), WHITE))
    post = [lambda c: (c.set_source_rgba(0.02, 0.02, 0.12, 0.45), c.paint())]
    return world, ui, dict(z=1.0), post


def sc5(t):
    u = t - 14.2
    world, ui = [], []
    beat = abs(math.sin(t * 9))
    blink = 0.2 if (u % 0.55) < 0.06 else 1.0
    p = bob(x=540 + jitter(t, 6), es=1.35, blink=blink, look=(0.2 * math.sin(t * 30), 0), mouth="wavy", brow=0.9,
            arm_l=-0.3, arm_r=0.3)
    hpx, hpy = head_pos(p)
    world.append(lambda c: draw_bob(c, p))
    world.append(lambda c: heart(c, 540 + jitter(t, 6) + 20, FLOOR - 240 * S - 10, 2.6 + 1.1 * beat, RED))
    world.append(lambda c: sweat(c, hpx, hpy, u, S))
    ui.append(lambda c: text_out(c, "BA-BUMM", 820, 1060, 60 * (0.8 + 0.4 * beat), WHITE))
    post = [lambda c: (c.set_source_rgba(0.9, 0.1, 0.1, 0.18 * beat), c.paint())]
    cam = dict(z=1.0 + 0.2 * eio(u / 3.6), fx=540, fy=1000, ax=540, ay=1000)
    return world, ui, cam, post


def sc6(t):
    u = t - 17.8
    world, ui = [], []
    lvl = 1 - prog(u, 0, 1.8)
    sag = prog(u, 0.6, 1.9)
    figs = []
    for i, (x, col) in enumerate(((150, LENA), (950, TOM))):
        f = bob(x=x, s=0.65, y=FLOOR - 40, body=col, blink=lerp(1, 0.3, sag), mouth="line", sy=1 - 0.08 * sag,
                head_dy=20 * sag)
        tf = 20.0 + i * 0.3
        if t >= tf:
            f.update(rot=(math.pi / 2 if i == 0 else -math.pi / 2) * ei(prog(t, tf, tf + 0.3)), blink=0.1, mouth="o", ma=0.6)
        figs.append(f)
    for f in figs:
        world.append(lambda c, f=f: faded(c, lambda cc: draw_bob(cc, f), 0.7))
    p = bob(x=540, blink=lerp(1, 0.25, sag), es=lerp(1.35, 1.0, sag), mouth="line", sy=1 - 0.1 * sag,
            head_dy=30 * sag, arm_l=lerp(-0.3, -0.05, sag), arm_r=lerp(0.3, 0.05, sag), brow=lerp(0.9, 0.3, sag))
    if t >= 19.4:
        p.update(rot=math.pi / 2 * ei(prog(t, 19.4, 19.7)) + (wobble(t, 19.7) if t >= 19.7 else 0), blink=0.1,
                 mouth="o", ma=0.6, arm_l=-2.0, arm_r=2.0)
    world.append(lambda c: draw_bob(c, p))
    world.append(lambda c: dust(c, t, 19.7, 540, FLOOR, 8, 3))
    blink = lvl > 0.2 or int(u * 6) % 2 == 0
    ui.append(lambda c: energy_bar(c, 560, 640, lvl, blink))
    if t > 19.8:
        ui.append(lambda c: zzz(c, 760, 1200, t, eo(prog(t, 19.8, 20.2))))
    return world, ui, dict(z=1.0)


def sc7(t):
    u = t - 21.4
    world, ui = [], []
    f1 = bob(x=170, s=0.75, body=TOM, blink=0.1, head_rot=0.3, mouth="o", ma=0.5, head_dy=20, sy=0.98)
    f2 = bob(x=920, s=0.75, body=ALI, sit=1, blink=0.1, head_rot=-0.4, mouth="o", ma=0.5, head_dy=25)
    p = bob(x=540, rot=math.pi / 2, blink=0.1, mouth="o", ma=0.6 + 0.1 * math.sin(t * 2), arm_l=-2.0, arm_r=2.0,
            sy=1 + 0.015 * math.sin(t * 2))
    world += [lambda c: draw_bob(c, f1), lambda c: draw_bob(c, f2), lambda c: draw_bob(c, p)]
    cx = lerp(-100, 1180, u / 3.6)
    world.append(lambda c: can(c, cx, FLOOR - 40, 0.6, u * 4 + math.pi / 2))
    sb = 0.6 + 0.4 * math.sin(t * 2)
    world.append(lambda c: (c.new_path(), c.arc(540 + 330, FLOOR - 180, 28 * sb, 0, 2 * math.pi),
                            c.set_source_rgba(0.7, 0.9, 1, 0.7), c.fill()))
    ui += [lambda c: zzz(c, 870, FLOOR - 250, t, 1, 1.1), lambda c: zzz(c, 200, FLOOR - 650, t + 0.4, 1, 0.8),
           lambda c: zzz(c, 950, FLOOR - 480, t + 0.8, 1, 0.8)]
    post = [lambda c: (c.set_source_rgba(0.02, 0.02, 0.12, 0.35), c.paint())]
    return world, ui, dict(z=1.0 + 0.08 * eio(u / 3.6), fx=600, fy=1150, ax=540, ay=1150), post


def sc8(t):
    u = t - 25.0
    world, ui = [], []
    m = bob(x=lerp(1250, 920, eo(prog(u, 0, 1.2))), s=1.1, body=LENA, mirror=True, mouth="smile", ma=0.7,
            look=(-0.6, 0.6), arm_r=lerp(0.12, 1.6, eo(prog(u, 1.2, 1.6))))
    if u < 1.2:
        walk(m, u, 13, 0.35 * (1 - prog(u, 0.9, 1.2))); m["arm_r"] = 1.0
    p = bob(x=300, rot=math.pi / 2, blink=0.1, mouth="o", ma=0.6, arm_l=-2.0, arm_r=2.0)
    if u > 1.8:
        p.update(blink=lerp(0.1, 1, eo(prog(u, 1.8, 2.2))), look=(0, -0.8), mouth="line", es=0.9)
    world += [lambda c: draw_bob(c, p), lambda c: draw_bob(c, m)]
    hx, hy = hand_pos(m)
    world.append(lambda c: glass(c, hx, hy - 40, 0.9, 0))
    if u > 1.5:
        ui.append(lambda c: sparkle(c, hx + 40, hy - 140, 40 * (0.6 + 0.4 * math.sin(t * 7))))
        ui.append(lambda c: sparkle(c, hx - 50, hy - 60, 28 * (0.6 + 0.4 * math.sin(t * 7 + 2))))
    post = [lambda c: (c.set_source_rgba(0.02, 0.02, 0.12, 0.35 * (1 - prog(u, 0.0, 1.5))), c.paint())]
    return world, ui, dict(z=1.0), post


def sc9(t):
    u = t - 28.6
    world, ui = [], []
    for i, (x, col) in enumerate(((120, PINK), (330, rgb("8E7DFF")), (980, PINK), (760, rgb("FFB4A2")))):
        world.append(lambda c, x=x, col=col, i=i: flower(c, x, eback(prog(u, 1.2 + i * 0.15, 1.6 + i * 0.15)), col))
    m = bob(x=920, s=1.1, body=LENA, mirror=True, mouth="smile", ma=0.8, look=(-0.6, 0))
    k = eio(prog(u, 0, 0.4))
    p = bob(x=lerp(300, 500, k), rot=math.pi / 2 * (1 - k), arm_r=2.6, mouth="line", look=(0.5, -0.5), es=1.0)
    gl = None
    if u < 1.1:
        dk = eio(prog(u, 0.4, 0.6))
        p.update(arm_r=lerp(2.6, 3.0, dk), head_rot=-0.2 * dk, blink=0.5 if u > 0.5 else 1, mouth="o", ma=0.5)
        gl = (lerp(-0.3, -2.0, dk), 1 - prog(u, 0.5, 1.05))
    else:
        kk = eback(prog(u, 1.1, 1.35))
        p.update(arm_l=lerp(-0.12, -2.7, kk), arm_r=lerp(3.0, 2.7, kk), mouth="grin", ma=0.9, happy=True, blush=0.6,
                 head_rot=0.1 * math.sin(u * 3))
        m.update(mouth="grin", ma=0.8, happy=True, blush=0.5)
    world += [lambda c: draw_bob(c, m), lambda c: draw_bob(c, p)]
    if gl is not None:
        hx, hy = hand_pos(p)
        world.append(lambda c: glass(c, hx - 30, hy - 40, 0.9, gl[0], gl[1]))
    hpx, hpy = head_pos(p)
    if u > 1.1:
        for i in range(5):
            an = i * 2 * math.pi / 5 + u
            ui.append(lambda c, an=an: sparkle(c, hpx + math.cos(an) * 260, hpy + math.sin(an) * 200,
                                               36 * math.sin(math.pi * clamp((u - 1.1) / 1.2))))
    ui.append(lambda c: hearts_burst(c, t, 29.8, 700, FLOOR - 800, 6, 81, 250))
    return world, ui, dict(z=1.0)


def sc10(t):
    u = t - 32.2
    world, ui = [], []
    tx = lerp(1300, 780, eo(prog(u, 0, 0.6)))
    kv = bob(body=KEV, cap=True, euro=False, mouth="grin", ma=1.0, brow=-0.8, look=(-0.8, 0))
    p = bob(x=190, mouth="grin", ma=0.7, happy=True)
    m = bob(x=420, s=1.1, body=LENA, mouth="grin", ma=0.7, happy=True)
    run = prog(u, 1.0, 2.2)
    if u > 0.35:
        k = eback(prog(u, 0.35, 0.55))
        for f in (p, m):
            f.update(happy=False, es=lerp(1, 1.45, k), mouth="o", ma=1.3, brow=0.6, look=(0.9, 0), arm_l=-2.4, arm_r=2.4)
    if u > 1.0:
        for f, x0 in ((p, 190), (m, 420)):
            f.update(x=lerp(x0, x0 - 900, ei(run)), mouth="cry", ma=1.2, look=(-0.9, 0), mirror=False)
            walk(f, u, 30, 0.7); f.update(arm_l=-2.4 + 0.4 * math.sin(u * 30), arm_r=2.4 + 0.4 * math.sin(u * 30 + 1))
    world.append(lambda c: truck(c, tx, t, kv))
    world += [lambda c: draw_bob(c, m), lambda c: draw_bob(c, p)]
    if u > 1.0:
        world.append(lambda c: speed_lines(c, p["x"], FLOOR - 300, -1, 1, 3, u))
    sc = eback(prog(u, 0.6, 0.8))
    ui.append(lambda c: bubble(c, tx - 60, FLOOR - 640, "Wer will Nachschub?", sc * 0.85))
    post = []
    if t >= 34.6:
        kq = prog(t, 34.6, 34.9)

        def endcard(c):
            c.set_source_rgba(0.04, 0.04, 0.12, 0.74 * kq); c.paint()
            s1 = max(0.001, eback(prog(t, 34.65, 34.95)))
            text_out(c, "Wie viele", 540, 620, 84 * s1, WHITE)
            text_out(c, "Energydrinks", 540, 740, 110 * s1, YEL, sw=22)
            text_out(c, "trinkst du pro Woche?", 540, 850, 74 * s1, WHITE)
            s3 = max(0.001, eback(prog(t, 36.9, 37.2)))
            text_out(c, "Schreib's in die Kommentare!", 540, 1010, 56 * s3, YEL)
            s4 = max(0.001, eback(prog(t, 37.4, 37.7)))
            pul = 1 + 0.06 * math.sin(max(0, t - 37.7) * 8)
            c.save(); c.translate(540, 1190); c.scale(s4 * pul, s4 * pul)
            rrect(c, -330, -70, 660, 140, 70); fill_out(c, RED, 8)
            heart(c, -262, 6, 0.85, WHITE)
            c.restore()
            text_out(c, "Liken & Folgen", 595, 1215, 66 * s4 * pul, WHITE, sw=10)
        post.append(endcard)
    return world, ui, dict(z=1.0), post


SCENES = [(0, 3.4, sc1), (3.4, 7.0, sc2), (7.0, 10.6, sc3), (10.6, 14.2, sc4), (14.2, 17.8, sc5),
          (17.8, 21.4, sc6), (21.4, 25.0, sc7), (25.0, 28.6, sc8), (28.6, 32.2, sc9), (32.2, 99, sc10)]

B.CAPTIONS = CAPTIONS
B.IMPACTS[:] = IMPACTS


def frame(ctx, t):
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
        os.makedirs("stills5", exist_ok=True)
        for ts in sys.argv[2:]:
            render_png(float(ts), f"stills5/f_{float(ts):05.2f}.png")
    else:
        render_range(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
