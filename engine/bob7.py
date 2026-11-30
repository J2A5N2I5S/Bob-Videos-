#!/usr/bin/env python3
"""Was wäre, wenn keiner mehr arbeiten würde?"""
import sys, os, math, random, subprocess
import cairo
import bob as B
from bob import (W, H, FPS, FLOOR, S, rgb, clamp, lerp, prog, eo, ei, eio, eback, bob, walk, draw_bob,
                 dust, hearts_burst, sparkle, heart, text_out, rrect, fill_out, line, background, head_pos,
                 wobble, star, bubble, OUT, WHITE, YEL, GOLD, GREEN, GREY, RED, BLUE, PINK, SKIN, TEAR)
from bob3 import hand_pos, poof, sweat, faded, wall_clock, note, lamp_post, speed_lines
from bob5 import bed, blanket, zzz, jitter
from bob6 import overlay, sign

LENA = rgb("F5C542"); TOM = rgb("9B6DDB"); ALI = rgb("F28C38"); KEV = rgb("5DBB63")


def desk(ctx, x, t, typing=True):
    ctx.new_path(); rrect(ctx, x - 300, FLOOR - 330, 600, 36, 10); fill_out(ctx, rgb("8B5A3C"), 8)
    line(ctx, [(x - 260, FLOOR - 295), (x - 260, FLOOR)], 22, rgb("7A4E2D"))
    line(ctx, [(x + 260, FLOOR - 295), (x + 260, FLOOR)], 22, rgb("7A4E2D"))
    rrect(ctx, x - 20, FLOOR - 600, 280, 190, 16); fill_out(ctx, rgb("2a2a3a"), 8)
    rrect(ctx, x - 5, FLOOR - 585, 250, 160, 8); ctx.set_source_rgb(*rgb("4CC9F0")); ctx.fill()
    for i in range(4):
        w = 60 + (i * 47 + int(t * 6) * 13) % 140 if typing else 120
        rrect(ctx, x + 15, FLOOR - 570 + i * 34, w, 16, 6); ctx.set_source_rgba(1, 1, 1, 0.8); ctx.fill()
    line(ctx, [(x + 120, FLOOR - 410), (x + 120, FLOOR - 335)], 18, rgb("2a2a3a"))


def paper(ctx, x, y, rot):
    ctx.new_path(); ctx.save(); ctx.translate(x, y); ctx.rotate(rot)
    ctx.rectangle(-45, -60, 90, 120); fill_out(ctx, WHITE, 5)
    for i in range(4):
        line(ctx, [(-30, -35 + i * 22), (30, -35 + i * 22)], 4, GREY)
    ctx.restore()


def beach(ctx, t):
    ctx.new_path(); ctx.rectangle(-600, FLOOR - 120, W + 1200, 140); ctx.set_source_rgb(*rgb("2E86C1")); ctx.fill()
    for i in range(8):
        x = (i * 180 + t * 60) % 1440 - 180
        ctx.new_path(); ctx.arc(x, FLOOR - 95, 40, math.pi, 2 * math.pi); ctx.set_source_rgba(1, 1, 1, 0.5); ctx.set_line_width(6); ctx.stroke()
    ctx.new_path(); ctx.rectangle(-600, FLOOR, W + 1200, H); ctx.set_source_rgb(*rgb("E9C46A")); ctx.fill()
    ctx.new_path(); ctx.arc(820, 520, 110, 0, 2 * math.pi); fill_out(ctx, YEL, 8)
    for i in range(10):
        an = i * math.pi / 5 + t * 0.5
        line(ctx, [(820 + math.cos(an) * 140, 520 + math.sin(an) * 140), (820 + math.cos(an) * 185, 520 + math.sin(an) * 185)], 10, YEL)


def palm(ctx, x, t):
    ctx.new_path(); ctx.move_to(x - 25, FLOOR); ctx.curve_to(x - 10, FLOOR - 300, x + 40, FLOOR - 500, x + 80, FLOOR - 760)
    ctx.line_to(x + 115, FLOOR - 755); ctx.curve_to(x + 80, FLOOR - 500, x + 40, FLOOR - 300, x + 30, FLOOR); ctx.close_path()
    fill_out(ctx, rgb("8B5A3C"), 8)
    for i in range(5):
        an = -math.pi + i * math.pi / 4 + 0.08 * math.sin(t * 2 + i)
        ctx.new_path(); ctx.save(); ctx.translate(x + 98, FLOOR - 760); ctx.rotate(an)
        ctx.move_to(0, 0); ctx.curve_to(80, -70, 200, -40, 260, 30); ctx.curve_to(180, 0, 100, 10, 0, 0); ctx.close_path()
        fill_out(ctx, rgb("3FA35A"), 7); ctx.restore()


def deck_chair(ctx, x):
    line(ctx, [(x - 200, FLOOR), (x + 120, FLOOR - 260)], 16, rgb("8B5A3C"))
    line(ctx, [(x + 160, FLOOR), (x - 120, FLOOR - 140)], 16, rgb("8B5A3C"))
    ctx.new_path(); ctx.move_to(x - 170, FLOOR - 110); ctx.line_to(x + 100, FLOOR - 300); ctx.line_to(x + 150, FLOOR - 250)
    ctx.line_to(x - 110, FLOOR - 60); ctx.close_path(); fill_out(ctx, rgb("FF6B6B"), 7)


def drink(ctx, x, y):
    ctx.new_path(); ctx.move_to(x - 30, y - 50); ctx.line_to(x - 22, y + 40); ctx.line_to(x + 22, y + 40); ctx.line_to(x + 30, y - 50)
    ctx.close_path(); fill_out(ctx, rgb("FF9F1C"), 6)
    line(ctx, [(x + 10, y - 50), (x + 30, y - 100)], 6, PINK)
    ctx.new_path(); ctx.arc(x - 12, y - 80, 30, math.pi, 2 * math.pi); ctx.close_path(); fill_out(ctx, rgb("4CC9F0"), 5)


def shelf(ctx, x):
    ctx.new_path(); ctx.rectangle(x - 300, FLOOR - 820, 600, 830); fill_out(ctx, rgb("3a3a5c"), 9)
    for i in range(4):
        y = FLOOR - 780 + i * 200
        rrect(ctx, x - 290, y + 150, 580, 26, 6); fill_out(ctx, rgb("8a8aa8"), 6)
    sign(ctx, x, FLOOR - 900, "AUSVERKAUFT", 1.0, RED, 520)


def tumbleweed(ctx, x, y, rot):
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot)
    rnd = random.Random(7)
    for i in range(12):
        a0 = rnd.uniform(0, 2 * math.pi); r = rnd.uniform(40, 75)
        ctx.new_path(); ctx.arc(0, 0, r, a0, a0 + rnd.uniform(2, 4))
        ctx.set_source_rgb(*rgb("A0763F")); ctx.set_line_width(6); ctx.stroke()
    ctx.restore()


def icon_badge(ctx, x, y, kind, sc, xk):
    if sc <= 0.01:
        return
    ctx.new_path(); ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc)
    ctx.arc(0, 0, 110, 0, 2 * math.pi); fill_out(ctx, WHITE, 9)
    if kind == "brot":
        ctx.new_path(); ctx.move_to(-70, 30); ctx.curve_to(-80, -60, 80, -60, 70, 30); ctx.close_path(); fill_out(ctx, rgb("D9A35B"), 7)
        for i in range(3):
            line(ctx, [(-35 + i * 30, -25), (-20 + i * 30, 5)], 6, rgb("A8743A"))
    elif kind == "bus":
        rrect(ctx, -80, -50, 160, 90, 16); fill_out(ctx, YEL, 7)
        for i in range(3):
            rrect(ctx, -65 + i * 48, -38, 38, 30, 6); ctx.set_source_rgb(*rgb("4CC9F0")); ctx.fill()
        for wx in (-45, 45):
            ctx.new_path(); ctx.arc(wx, 45, 18, 0, 2 * math.pi); fill_out(ctx, OUT, 3)
    else:
        for i, r in enumerate((80, 55, 30)):
            ctx.new_path(); ctx.arc(0, 40, r, math.pi * 1.25, math.pi * 1.75)
            ctx.set_source_rgb(*OUT); ctx.set_line_width(14); ctx.stroke()
        ctx.new_path(); ctx.arc(0, 40, 10, 0, 2 * math.pi); ctx.set_source_rgb(*OUT); ctx.fill()
    if xk > 0:
        L = 90 * xk
        line(ctx, [(-L, -L), (L, L)], 20, RED); line(ctx, [(L, -L), (-L, L)], 20, RED)
    ctx.restore()


def trash_bag(ctx, x, y, s, rot=0.0):
    ctx.new_path(); ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s)
    ctx.move_to(-90, 60); ctx.curve_to(-120, -20, -60, -90, -15, -95); ctx.line_to(15, -95)
    ctx.curve_to(60, -90, 120, -20, 90, 60); ctx.close_path(); fill_out(ctx, rgb("2E2E3A"), 7)
    line(ctx, [(-15, -95), (-30, -130)], 8, YEL); line(ctx, [(15, -95), (30, -130)], 8, YEL)
    line(ctx, [(-40, -30), (-50, 20)], 5, rgb("4A4A5C"))
    ctx.restore()


def stink(ctx, x, y, t, a=1.0):
    for i in range(3):
        ph = (t * 0.8 + i / 3) % 1
        pts = [(x + (i - 1) * 90 + 20 * math.sin(k * 0.8 + t * 4), y - k * 25 - ph * 120) for k in range(6)]
        line(ctx, pts, 7, rgb("8BD17C"), a * (1 - ph))


def bus(ctx, x, y, rot, t, drv, s=1.0):
    ctx.new_path(); ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s)
    rrect(ctx, -330, -260, 660, 250, 40); fill_out(ctx, YEL, 9)
    ctx.save(); ctx.rectangle(160, -240, 150, 140); ctx.clip()
    d = dict(drv); d.update(x=235, y=40, s=0.45); draw_bob(ctx, d); ctx.restore()
    rrect(ctx, 165, -235, 140, 130, 16); ctx.set_source_rgba(0.7, 0.9, 1, 0.25); ctx.fill_preserve()
    ctx.set_source_rgb(*OUT); ctx.set_line_width(7); ctx.stroke()
    for i in range(3):
        rrect(ctx, -300 + i * 150, -235, 120, 100, 12); fill_out(ctx, rgb("4CC9F0"), 6)
    line(ctx, [(-320, -60), (320, -60)], 8, rgb("E09F3E"))
    for wx in (-200, 200):
        ctx.new_path(); ctx.arc(wx, -5, 52, 0, 2 * math.pi); fill_out(ctx, rgb("2a2a3a"), 8)
        ctx.new_path(); ctx.arc(wx, -5, 20, 0, 2 * math.pi); ctx.set_source_rgb(0.75, 0.75, 0.8); ctx.fill()
    ctx.restore()


def router(ctx, x, y, broken=1.0, t=0.0):
    ctx.new_path(); rrect(ctx, x - 140, y - 70, 280, 90, 20); fill_out(ctx, rgb("2a2a3a"), 8)
    line(ctx, [(x - 90, y - 70), (x - 120 - 30 * broken, y - 200)], 12)
    line(ctx, [(x + 90, y - 70), (x + 120, y - 200 + 60 * broken)], 12)
    for i in range(4):
        on = (int(t * 6) + i) % 2 == 0
        ctx.new_path(); ctx.arc(x - 75 + i * 50, y - 25, 10, 0, 2 * math.pi)
        ctx.set_source_rgb(*((RED if on else rgb("552222")) if broken > 0.5 else GREEN)); ctx.fill()


def smoke(ctx, x, y, t, a=1.0):
    for i in range(5):
        ph = (t * 1.2 + i / 5) % 1
        ctx.new_path(); ctx.arc(x + math.sin(ph * 5 + i) * 40, y - ph * 300, 25 + ph * 45, 0, 2 * math.pi)
        ctx.set_source_rgba(0.35, 0.35, 0.4, 0.7 * (1 - ph) * a); ctx.fill()


def bread(ctx, x, y, s=1.0, rot=0.0, burnt=1.0):
    ctx.new_path(); ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s)
    col = tuple(lerp(a, b, burnt) for a, b in zip(rgb("D9A35B"), rgb("2B1D14")))
    ctx.move_to(-130, 40); ctx.curve_to(-150, -70, 150, -70, 130, 40); ctx.close_path(); fill_out(ctx, col, 8)
    for i in range(3):
        line(ctx, [(-60 + i * 50, -30), (-40 + i * 50, 15)], 7, tuple(c * 0.7 for c in col))
    ctx.restore()


def hammer(ctx, x, y, rot):
    ctx.new_path(); ctx.save(); ctx.translate(x, y); ctx.rotate(rot)
    line(ctx, [(0, 0), (0, -150)], 16, rgb("8B5A3C"))
    rrect(ctx, -55, -190, 110, 50, 10); fill_out(ctx, GREY, 7)
    ctx.restore()


def calendar(ctx, x, y, sc):
    if sc <= 0.01:
        return
    ctx.new_path(); ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc)
    rrect(ctx, -170, -150, 340, 300, 24); fill_out(ctx, WHITE, 9)
    rrect(ctx, -170, -150, 340, 90, 24); fill_out(ctx, RED, 9)
    ctx.restore()
    text_out(ctx, "MONTAG", x, y - 85 * sc, 56 * sc, WHITE, sw=8)
    text_out(ctx, "1", x, y + 110 * sc, 170 * sc, OUT, sw=1)


CAPTIONS = [
    (0.0, 3.4, "Was wäre, wenn *keiner* *mehr* *arbeiten* würde?"),
    (3.4, 7.0, "Erst: *Für* *immer* *Urlaub!*"),
    (7.0, 10.6, "Bob schlief aus und chillte am Strand… *jeden* *Tag.*"),
    (10.6, 14.2, "Doch dann… blieb der *Supermarkt* *leer.*"),
    (14.2, 17.8, "Kein Bäcker. Kein Busfahrer. *Kein* *WLAN!*"),
    (17.8, 21.4, "Und der Müll stapelte sich *bis* *zum* *Himmel!*"),
    (21.4, 25.0, "Bob versuchte, alles *selbst* zu machen…"),
    (25.0, 28.6, "Das Brot? *Steinhart.*"),
    (28.6, 30.4, "Also packten *alle* wieder mit an."),
    (30.4, 32.9, "Und plötzlich machte Arbeit… *sogar* *Spaß.*"),
    (32.9, 34.6, "Moment… *Montag?!*"),
]
IMPACTS = [(1.0, 0.6), (16.7, 0.9), (22.6, 0.8), (27.1, 1.1), (33.1, 0.5), (33.45, 0.6), (33.9, 0.8)]


def sc1(t):
    world, ui = [], []
    world.append(lambda c: wall_clock(c, 860, 640, t, 4))
    Tf = 1.0
    p = bob(x=330, arm_l=-0.9 + 0.15 * math.sin(t * 30), arm_r=0.9 - 0.15 * math.sin(t * 30 + 1), look=(0.8, -0.2),
            mouth="line", blink=0.6, bags=0.5)
    if t >= Tf:
        k = eback(prog(t, Tf, Tf + 0.2))
        p.update(arm_l=lerp(-0.9, -2.7, k), arm_r=lerp(0.9, 2.7, k), mouth="grin", ma=1.0, es=1.3, blink=1, bags=0,
                 y=FLOOR - 120 * math.sin(math.pi * prog(t, Tf, Tf + 0.5)), look=(0, -0.3))
    world.append(lambda c: draw_bob(c, p))
    world.append(lambda c: desk(c, 560, t, t < Tf))
    if t >= Tf:
        d = t - Tf
        rnd = random.Random(4)
        for i in range(9):
            vx = rnd.uniform(-500, 500); vy = rnd.uniform(-1300, -800); r0 = rnd.uniform(-3, 3)
            x = 400 + vx * d; y = FLOOR - 400 + vy * d + 900 * d * d
            world.append(lambda c, x=x, y=y, r=r0 * d * 3: paper(c, x, min(y, FLOOR - 20), r))
        ui.append(lambda c: text_out(c, "FEIERABEND!", 540, 610, 110 * eback(prog(t, Tf + 0.1, Tf + 0.3)), YEL, sw=22))
    return world, ui, dict(z=1.0 + 0.05 * prog(t, 0, 3.4))


def sc2(t):
    u = t - 3.4
    world, ui = [], []
    world.append(lambda c: beach(c, t))
    world.append(lambda c: palm(c, 130, t))
    world.append(lambda c: deck_chair(c, 640))
    p = bob(x=600, y=FLOOR - 90, rot=-0.5, lift=False, mouth="grin", ma=0.8, shades=eo(prog(u, 0.2, 0.5)),
            arm_l=-2.7, arm_r=1.2 + 0.2 * math.sin(u * 3), leg_l=0.6, leg_r=0.9, head_rot=0.1 * math.sin(u * 2))
    world.append(lambda c: draw_bob(c, p))
    hx, hy = hand_pos(p)
    world.append(lambda c: drink(c, hx + 10, hy - 40))
    for i in range(3):
        ui.append(lambda c, i=i: hearts_burst(c, t, 3.7 + i * 1.0, 600, FLOOR - 600, 3, 90 + i, 150))
    return world, ui, dict(z=1.0)


def sc3(t):
    world, ui = [], []
    if t < 8.8:
        u = t - 7.0
        p = bob(x=400, y=FLOOR - 255, s=0.85, rot=-math.pi / 2, lift=False, blink=0.1, mouth="smile", ma=0.8, blush=0.4)
        world += [lambda c: bed(c, 500), lambda c: draw_bob(c, p), lambda c: blanket(c, 500)]
        ui.append(lambda c: zzz(c, 300, 1050, t))
        ui.append(lambda c: sign(c, 800, 700, "13:00", 1 + 0.1 * math.sin(u * 4), YEL, 280))
    else:
        u = t - 8.8
        world.append(lambda c: beach(c, t))
        world.append(lambda c: palm(c, 950, t))
        bt = u * 8
        p = bob(x=480, y=FLOOR - abs(math.sin(bt)) * 40, shades=1, mouth="grin", ma=0.9,
                arm_l=-2.4 + 0.4 * math.sin(bt), arm_r=2.4 + 0.4 * math.sin(bt + math.pi), head_rot=0.15 * math.sin(bt),
                leg_l=0.2 * math.sin(bt), leg_r=-0.2 * math.sin(bt))
        world.append(lambda c: draw_bob(c, p))
        for i in range(4):
            ph = (u * 0.8 + i / 4) % 1
            ui.append(lambda c, i=i, ph=ph: note(c, 200 + i * 220 + math.sin(ph * 6) * 30, FLOOR - 820 - ph * 300, 1.0, 1 - ph))
    return world, ui, dict(z=1.0)


def sc4(t):
    u = t - 10.6
    world, ui = [], []
    world.append(lambda c: shelf(c, 700))
    p = bob(x=lerp(-150, 300, eo(prog(u, 0, 1.2))), arm_r=0.9, mouth="smile", ma=0.6, look=(0.8, -0.2))
    if u < 1.2:
        walk(p, u, 12, 0.35 * (1 - prog(u, 0.9, 1.2))); p["arm_r"] = 0.9
    if u > 1.3:
        k = eback(prog(u, 1.3, 1.5))
        p.update(es=lerp(1, 1.3, k), mouth="o", ma=1.0, brow=0.6, look=(0.9, -0.5 + 0.4 * math.sin(u * 3)))
    if u > 2.6:
        p.update(mouth="frown", ma=0.8, look=(0.6, 0.6))
    hx, hy = hand_pos(p)
    world.append(lambda c: draw_bob(c, p))

    def basket(c):
        c.new_path(); c.move_to(hx - 70, hy + 10); c.line_to(hx - 55, hy + 110); c.line_to(hx + 55, hy + 110); c.line_to(hx + 70, hy + 10)
        c.close_path(); fill_out(c, RED, 7)
        c.new_path(); c.arc(hx, hy + 10, 60, math.pi, 2 * math.pi); c.set_source_rgb(*OUT); c.set_line_width(8); c.stroke()
    world.append(basket)
    tx = lerp(1250, -200, prog(u, 1.6, 3.6))
    world.append(lambda c: tumbleweed(c, tx, FLOOR - 70 - abs(math.sin(u * 6)) * 60, -u * 8))
    return world, ui, dict(z=1.0)


def sc5(t):
    u = t - 14.2
    world, ui = [], []
    p = bob(x=540, mouth="o", ma=0.7, brow=0.5, look=(0, -0.7), es=1.1)
    if u > 1.2:
        p.update(es=1.25, mouth="frown", brow=0.8)
    if u > 2.5:
        k = eback(prog(u, 2.5, 2.7))
        p.update(es=lerp(1.25, 1.5, k), mouth="cry", ma=1.3, brow=1.0, arm_l=-2.5, arm_r=2.5, look=(0, -0.3))
    world.append(lambda c: draw_bob(c, p))
    for i, (kind, x, y, ts) in enumerate((("brot", 220, 760, 0.1), ("bus", 540, 640, 1.0), ("wlan", 860, 760, 2.2))):
        sc = eback(prog(u, ts, ts + 0.25)) * (1.25 if kind == "wlan" else 1.0)
        xk = eo(prog(u, ts + 0.35, ts + 0.55))
        ui.append(lambda c, kind=kind, x=x, y=y, sc=sc, xk=xk: icon_badge(c, x, y, kind, sc, xk))
    f = eio(prog(u, 2.5, 2.8))
    hx, hy = head_pos(p)
    return world, ui, dict(z=1 + 0.35 * f, fx=lerp(540, hx, f), fy=lerp(960, hy + 80, f), ax=540, ay=lerp(960, 1080, f))


def sc6(t):
    u = t - 17.8
    world, ui = [], []
    rnd = random.Random(12)
    bags = []
    for i in range(40):
        col = i % 7; row = i // 7
        x = 80 + col * 155 + rnd.uniform(-30, 30); y = FLOOR - 70 - row * 165 + rnd.uniform(-20, 10)
        ts = i * 0.07
        bags.append((x, y, ts, rnd.uniform(-0.3, 0.3), rnd.uniform(0.9, 1.15)))
    p = bob(x=540, mouth="wavy", brow=0.8, es=1.2, look=(0, -0.8), arm_r=2.9, arm_l=-0.4)
    if u > 1.6:
        p.update(es=1.4, mouth="cry", ma=1.0, look=(0, -1))
    world.append(lambda c: draw_bob(c, p))
    for x, y, ts, r, s in bags:
        if u < ts:
            continue
        k = prog(u, ts, ts + 0.3)
        yy = lerp(-200, y, ei(k))
        if abs(x - 540) < 150 and y > FLOOR - 400:
            continue
        world.append(lambda c, x=x, yy=yy, r=r, s=s: trash_bag(c, x, yy, s, r))
    world.append(lambda c: stink(c, 540, 900, t, eo(prog(u, 0.6, 1.2))))
    return world, ui, dict(z=1.0 - 0.12 * eio(u / 3.6), fx=540, fy=900, ax=540, ay=960)


def sc7(t):
    world, ui = [], []
    if t < 23.2:
        u = t - 21.4
        Tc = 22.6
        world.append(lambda c: lamp_post(c, 950, 0.05 * math.sin((t - Tc) * 30) * math.exp(-(t - Tc) * 4) if t >= Tc else 0))
        drv = bob(mouth="o", ma=1.0, es=1.3, brow=0.8, look=(0.8, 0))
        if t >= Tc:
            drv.update(mouth="wavy", stars=1, t=t, look=(math.cos(t * 11) * 0.7, math.sin(t * 11) * 0.7))
        bx = lerp(-400, 470, eo(prog(t, 21.4, Tc))) if t < Tc else 470 - 40 * eo(prog(t, Tc, Tc + 0.3))
        rot = 0.06 * math.sin(u * 14) * (t < Tc) + (-0.05 * math.sin(math.pi * prog(t, Tc, Tc + 0.4)) if t >= Tc else 0)
        world.append(lambda c: bus(c, bx, FLOOR - 75, rot, t, drv, 1.35))
        if t >= Tc:
            ui.append(lambda c: text_out(c, "BONK!", 800, 900, 110 * eback(prog(t, Tc, Tc + 0.2)) * (1 - prog(t, Tc + 0.5, Tc + 0.6)), YEL))
    else:
        u = t - 23.2
        world.append(lambda c: (c.new_path(), rrect(c, 560, FLOOR - 330, 460, 40, 12), fill_out(c, rgb("8B5A3C"), 8),
                                line(c, [(620, FLOOR - 290), (620, FLOOR)], 20, rgb("7A4E2D")),
                                line(c, [(960, FLOOR - 290), (960, FLOOR)], 20, rgb("7A4E2D"))))
        world.append(lambda c: router(c, 790, FLOOR - 340, 1, t))
        hit = abs(math.sin(u * 9))
        p = bob(x=380, arm_r=1.4 + 1.3 * hit, mouth="frown", ma=0.6, brow=-0.7, look=(0.9, 0.4), es=1.1)
        world.append(lambda c: draw_bob(c, p))
        hx, hy = hand_pos(p)
        world.append(lambda c: hammer(c, hx + 20, hy, 1.8 - 1.3 * hit))
        world.append(lambda c: smoke(c, 790, FLOOR - 450, t, eo(prog(u, 0.3, 0.8))))
        for i in range(3):
            ts = 23.4 + i * 0.35
            ui.append(lambda c, ts=ts: star(c, 760, FLOOR - 420, 40 * (1 - prog(t, ts, ts + 0.25)) * (t >= ts), t * 8, YEL))
    return world, ui, dict(z=1.0)


def sc8(t):
    u = t - 25.0
    world, ui = [], []
    world.append(lambda c: (c.new_path(), rrect(c, 300, FLOOR - 330, 560, 40, 12), fill_out(c, rgb("8B5A3C"), 8),
                            line(c, [(360, FLOOR - 290), (360, FLOOR)], 20, rgb("7A4E2D")),
                            line(c, [(800, FLOOR - 290), (800, FLOOR)], 20, rgb("7A4E2D"))))
    Tb = 27.1
    p = bob(x=280, mouth="smile", ma=0.8, look=(0.8, 0.4), arm_r=1.3)
    br = (600, FLOOR - 380, 0.0)
    if u > 0.8:
        k = eio(prog(u, 0.8, 1.4))
        p.update(arm_r=lerp(1.3, 2.9, k), look=(0.6, -0.4), mouth="grin", ma=0.7)
        hx, hy = hand_pos(p)
        br = (lerp(600, hx + 40, k), lerp(FLOOR - 380, hy - 20, k), 0.0)
    if t >= Tb - 0.1:
        p.update(mouth="o", ma=1.0, es=1.3, brow=0.5)
    if t >= Tb:
        p.update(mouth="cry", ma=1.0, es=1.35, brow=1.0, tears=0.8, tt=u, arm_r=lerp(2.9, 1.0, eo(prog(t, Tb, Tb + 0.3))),
                 arm_l=-2.0, look=(0.2, 0))
        d = t - Tb
        br = (lerp(br[0], 700, eo(d / 0.5)), lerp(br[1], FLOOR - 380, ei(clamp(d / 0.5))), d * 4)
    world.append(lambda c: draw_bob(c, p))
    world.append(lambda c: bread(c, br[0], br[1], 0.9, br[2], 1.0))
    if t >= Tb:
        ui.append(lambda c: text_out(c, "KLONK!", 760, 900, 120 * eback(prog(t, Tb, Tb + 0.2)) * (1 - prog(t, Tb + 0.8, Tb + 1.0)), YEL))
        ui.append(lambda c: star(c, 380, 760, 45 * (1 - prog(t, Tb, Tb + 0.5)), t * 6, YEL))
        world.append(lambda c: line(c, [(560, FLOOR - 330), (590, FLOOR - 310), (575, FLOOR - 296)], 5, OUT))
    return world, ui, dict(z=1.0)


def sc9(t):
    u = t - 28.6
    world, ui = [], []
    figs = [(LENA, 170, 0.85, "brot"), (TOM, 410, 0.85, "bus"), (ALI, 650, 0.85, "bag"), (RED, 890, 1.0, "wlan")]
    for i, (col, x, s, prop) in enumerate(figs):
        k = eback(prog(u, i * 0.3, i * 0.3 + 0.3))
        bt = u * 6 + i
        f = bob(x=x, s=s * max(k, 0.01), body=col, mouth="grin", ma=0.8, happy=True, blush=0.5,
                arm_r=1.4 + 0.3 * math.sin(bt), arm_l=-0.3, y=FLOOR - abs(math.sin(bt)) * 20)
        world.append(lambda c, f=f: draw_bob(c, f))
        if k > 0.5:
            hx, hy = hand_pos(f)
            if prop == "brot":
                world.append(lambda c, hx=hx, hy=hy: bread(c, hx + 20, hy - 20, 0.45, 0, 0.0))
            elif prop == "bus":
                world.append(lambda c, hx=hx, hy=hy: (c.new_path(), c.arc(hx + 10, hy - 10, 50, 0, 2 * math.pi),
                                                      c.set_source_rgb(*OUT), c.set_line_width(14), c.stroke()))
            elif prop == "bag":
                world.append(lambda c, hx=hx, hy=hy: trash_bag(c, hx + 20, hy + 40, 0.5))
            else:
                world.append(lambda c, hx=hx, hy=hy: icon_badge(c, hx + 30, hy - 60, "wlan", 0.5, 0))
    ui.append(lambda c: hearts_burst(c, t, 29.9, 540, FLOOR - 750, 12, 101, 420))
    return world, ui, dict(z=1.0)


def sc10(t):
    u = t - 32.2
    world, ui = [], []
    world.append(lambda c: desk(c, 560, t, True))
    p = bob(x=330, arm_l=-0.9 + 0.15 * math.sin(t * 30), arm_r=0.9 - 0.15 * math.sin(t * 30 + 1), look=(0.8, -0.2),
            mouth="grin", ma=0.6, happy=True)
    if u > 0.6:
        p.update(happy=False, look=(0.7, -0.8), mouth="smile", ma=0.5)
    if u > 0.9:
        k = eback(prog(u, 0.9, 1.1))
        p.update(es=lerp(1, 1.45, k), mouth="o", ma=1.3, brow=0.4, brow_up=10, arm_l=-2.3, arm_r=2.3, look=(0.7, -0.6))
    world.insert(0, lambda c: draw_bob(c, p))
    ui.append(lambda c: calendar(c, 820, 620, eback(prog(u, 0.4, 0.65))))
    zs = [(33.1, 1.3), (33.45, 1.6), (33.9, 1.9)]
    z = 1.0
    for ti, zz in zs:
        if t >= ti:
            z = lerp(z, zz, eo(prog(t, ti, ti + 0.1)))
    f = prog(z, 1.0, 1.3)
    hx, hy = head_pos(p)
    cam = dict(z=z, fx=lerp(540, hx, f), fy=lerp(960, hy + 30, f), ax=540, ay=lerp(960, 1050, f))
    post = []
    if t >= 34.6:
        kq = prog(t, 34.6, 34.9)

        def endcard(c):
            c.set_source_rgba(0.04, 0.04, 0.12, 0.74 * kq); c.paint()
            s1 = max(0.001, eback(prog(t, 34.65, 34.95)))
            text_out(c, "Was wäre", 540, 640, 90 * s1, WHITE)
            text_out(c, "dein Traumjob?", 540, 770, 110 * s1, YEL, sw=22)
            s3 = max(0.001, eback(prog(t, 36.3, 36.6)))
            text_out(c, "Schreib's in die Kommentare!", 540, 940, 56 * s3, YEL)
            s4 = max(0.001, eback(prog(t, 36.8, 37.1)))
            pul = 1 + 0.06 * math.sin(max(0, t - 37.1) * 8)
            c.save(); c.translate(540, 1120); c.scale(s4 * pul, s4 * pul)
            rrect(c, -330, -70, 660, 140, 70); fill_out(c, RED, 8)
            heart(c, -262, 6, 0.85, WHITE)
            c.restore()
            text_out(c, "Liken & Folgen", 595, 1145, 66 * s4 * pul, WHITE, sw=10)
        post.append(endcard)
    return world, ui, cam, post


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
        os.makedirs("stills7", exist_ok=True)
        for ts in sys.argv[2:]:
            render_png(float(ts), f"stills7/f_{float(ts):05.2f}.png")
    else:
        render_range(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
