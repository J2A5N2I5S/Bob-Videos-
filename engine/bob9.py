#!/usr/bin/env python3
"""Was wäre, wenn dein Spiegelbild dir 5 Sekunden voraus wäre?"""
import sys, os, math, random, subprocess
import cairo
import bob as B
from bob import (W, H, FPS, FLOOR, S, rgb, clamp, lerp, prog, eo, ei, eio, eback, bob, walk, draw_bob,
                 dust, hearts_burst, sparkle, heart, text_out, rrect, fill_out, line, background, head_pos,
                 wobble, star, bubble, banana, OUT, WHITE, YEL, GOLD, GREEN, GREY, RED, BLUE, PINK, SKIN, TEAR)
from bob3 import hand_pos, poof, sweat, faded, note, speed_lines
from bob6 import overlay, sign
from bob8 import bulb

LENA = rgb("F5C542"); TOM = rgb("9B6DDB"); ALI = rgb("F28C38"); KEV = rgb("5DBB63")
MX0, MX1, MTOP = 560, 1010, FLOOR - 980


def mirror_frame(ctx, fn_reflect, x0=MX0, x1=MX1, top=MTOP, glow=0.0, crack=0.0):
    ctx.new_path(); rrect(ctx, x0 - 30, top - 30, x1 - x0 + 60, FLOOR - top + 20, 30); fill_out(ctx, GOLD, 9)
    ctx.save(); rrect(ctx, x0, top, x1 - x0, FLOOR - top - 10, 18); ctx.clip()
    g = cairo.LinearGradient(x0, top, x1, FLOOR)
    g.add_color_stop_rgb(0, 0.30, 0.33, 0.55); g.add_color_stop_rgb(1, 0.20, 0.22, 0.42)
    ctx.set_source(g); ctx.paint()
    ctx.translate(0, 0)
    fn_reflect(ctx)
    ctx.set_source_rgba(0.6, 0.8, 1.0, 0.12); ctx.paint()
    for k, (a, w) in enumerate(((0.12, 60), (0.08, 30))):
        ctx.new_path(); ctx.move_to(x0 + 60 + k * 120, top); ctx.line_to(x0 + 60 + k * 120 + w, top)
        ctx.line_to(x0 - 200 + k * 120 + w, FLOOR); ctx.line_to(x0 - 200 + k * 120, FLOOR); ctx.close_path()
        ctx.set_source_rgba(1, 1, 1, a); ctx.fill()
    if glow > 0:
        ctx.set_source_rgba(0.9, 0.2, 0.3, 0.25 * glow); ctx.paint()
    ctx.restore()
    if crack > 0:
        cx, cy = (x0 + x1) / 2, top + 350
        for i in range(7):
            an = i * 2 * math.pi / 7 + 0.3
            pts = [(cx, cy)]
            for k in range(1, 4):
                pts.append((cx + math.cos(an + 0.2 * (k % 2)) * 70 * k * crack, cy + math.sin(an + 0.2 * (k % 2)) * 70 * k * crack))
            line(ctx, pts, 4, WHITE, 0.8)


def countdown(ctx, n, frac, x=540, y=760):
    sc = 1 + 0.5 * (1 - eo(frac / 0.3)) if frac < 0.3 else 1
    a = 1 - prog(frac, 0.8, 1.0)
    ctx.new_path(); ctx.arc(x, y - 60, 130 * sc, 0, 2 * math.pi); ctx.set_source_rgba(0.9, 0.15, 0.2, 0.85 * a); ctx.fill()
    text_out(ctx, str(n), x, y, 200 * sc, WHITE, a, sw=26)


def handmirror(ctx, x, y, rot, fn):
    ctx.new_path(); ctx.save(); ctx.translate(x, y); ctx.rotate(rot)
    line(ctx, [(0, 60), (0, 190)], 26, rgb("8B5A3C"))
    ctx.new_path(); ctx.arc(0, -40, 120, 0, 2 * math.pi); fill_out(ctx, GOLD, 9)
    ctx.save(); ctx.arc(0, -40, 105, 0, 2 * math.pi); ctx.clip()
    ctx.set_source_rgb(0.30, 0.33, 0.55); ctx.paint()
    fn(ctx)
    ctx.set_source_rgba(0.6, 0.8, 1.0, 0.15); ctx.paint()
    ctx.restore()
    ctx.restore()


def shelf_wall(ctx, x, y, rot=0.0, books=True):
    ctx.new_path(); ctx.save(); ctx.translate(x, y); ctx.rotate(rot)
    rrect(ctx, -230, -20, 460, 40, 10); fill_out(ctx, rgb("8B5A3C"), 8)
    if books:
        cols = [RED, BLUE, YEL, GREEN, TOM, ALI, PINK]
        for i in range(7):
            h = 110 + (i * 37) % 60
            rrect(ctx, -210 + i * 60, -20 - h, 48, h, 6); fill_out(ctx, cols[i], 5)
    ctx.restore()


def trophy(ctx, x, y, s):
    if s <= 0.01:
        return
    ctx.new_path(); ctx.save(); ctx.translate(x, y); ctx.scale(s, s)
    ctx.move_to(-70, -120); ctx.line_to(70, -120); ctx.curve_to(70, -20, 30, 0, 0, 0); ctx.curve_to(-30, 0, -70, -20, -70, -120)
    ctx.close_path(); fill_out(ctx, GOLD, 8)
    rrect(ctx, -15, 0, 30, 50, 6); fill_out(ctx, GOLD, 7)
    rrect(ctx, -55, 50, 110, 30, 8); fill_out(ctx, rgb("8B5A3C"), 7)
    ctx.restore()


def confetti(ctx, t, t0, n=40):
    d = t - t0
    if d < 0:
        return
    rnd = random.Random(5)
    cols = [RED, YEL, BLUE, GREEN, PINK, TOM]
    for i in range(n):
        x = rnd.uniform(0, W) + math.sin(d * 3 + i) * 40; y = -50 + (d * rnd.uniform(400, 700) + rnd.uniform(0, 300))
        if y > FLOOR:
            continue
        ctx.save(); ctx.translate(x, y); ctx.rotate(d * 5 + i)
        ctx.rectangle(-10, -6, 20, 12); ctx.set_source_rgb(*cols[i % 6]); ctx.fill(); ctx.restore()


def book(ctx, x, y, rot, col):
    ctx.new_path(); ctx.save(); ctx.translate(x, y); ctx.rotate(rot)
    rrect(ctx, -40, -55, 80, 110, 6); fill_out(ctx, col, 6); ctx.restore()


CAPTIONS = [
    (0.0, 3.4, "Was wäre, wenn dein *Spiegelbild* dir *5* *Sekunden* voraus wäre?"),
    (3.4, 7.0, "Erst war es nur *komisch.*"),
    (7.0, 10.6, "Doch dann merkte Bob: Er konnte in die *Zukunft* sehen!"),
    (10.6, 14.2, "Er wich *jeder* *Bananenschale* aus…"),
    (14.2, 17.8, "…und gewann *jedes* *Spiel.*"),
    (17.8, 21.4, "Doch eines Morgens… *erschrak* sein Spiegelbild."),
    (21.4, 25.0, "Es *schrie.* Und *rannte* *weg.*"),
    (25.0, 28.6, "Bob hatte genau *5* *Sekunden!*"),
    (28.6, 29.85, "Er sprang zur Seite…"),
    (29.85, 33.0, "…und das Regal krachte genau dorthin, wo er *gestanden* hatte."),
    (33.0, 36.2, "Dann *lächelte* sein Spiegelbild. Aber Bob *nicht.*"),
]
IMPACTS = [(12.2, 0.3), (16.0, 0.4), (19.0, 0.6), (29.5, 0.4), (30.5, 1.6), (33.8, 0.4), (34.3, 0.6)]


def refl(**kw):
    d = dict(x=785, s=1.1, mirror=True); d.update(kw); return bob(**d)


def sc1(t):
    world, ui = [], []
    r = refl(mouth="smile", ma=0.6, look=(-0.8, 0))
    p = bob(x=280, s=1.1, mouth="line", look=(0.8, 0))
    if 0.4 <= t < 1.4:
        r.update(arm_r=2.7 + 0.35 * math.sin(t * 14), mouth="grin", ma=0.8)
        p.update(es=1.25, mouth="o", ma=0.9, brow=0.5)
    if t >= 1.4:
        p.update(es=1.3, mouth="o", ma=1.0, brow=0.6)
    if t >= 2.0:
        p.update(arm_r=2.7 + 0.35 * math.sin(t * 14), mouth="wavy", es=1.2)
        r.update(mouth="smile", ma=0.6, look=(-0.8, -0.2))
    world.append(lambda c: mirror_frame(c, lambda cc: draw_bob(cc, r)))
    world.append(lambda c: draw_bob(c, p))
    ui.append(lambda c: countdown(c, 5, (t % 1.0), 900, 800) if t < 1.4 else None)
    return world, ui, dict(z=1.0 + 0.05 * prog(t, 0, 3.4))


def sc2(t):
    u = t - 3.4
    world, ui = [], []
    bt = u * 8
    r = refl(mouth="grin", ma=0.9, happy=True, y=FLOOR - abs(math.sin(bt)) * 40,
             arm_l=-2.5 + 0.5 * math.sin(bt), arm_r=2.5 + 0.5 * math.sin(bt + math.pi), head_rot=0.15 * math.sin(bt))
    bt2 = (u - 0.9) * 8
    p = bob(x=280, s=1.1, mouth="o", ma=0.8, es=1.2, look=(0.8, 0), brow=0.5)
    if u > 0.9:
        p.update(y=FLOOR - abs(math.sin(bt2)) * 40, arm_l=-2.5 + 0.5 * math.sin(bt2), arm_r=2.5 + 0.5 * math.sin(bt2 + math.pi),
                 head_rot=0.15 * math.sin(bt2), mouth="wavy" if u < 2.2 else "grin", happy=u > 2.2, ma=0.8)
    world.append(lambda c: mirror_frame(c, lambda cc: draw_bob(cc, r)))
    world.append(lambda c: draw_bob(c, p))
    return world, ui, dict(z=1.0)


def sc3(t):
    u = t - 7.0
    world, ui = [], []
    r = refl(mouth="grin", ma=0.8, look=(-0.6, -0.6), arm_r=2.9)
    p = bob(x=280, s=1.1, mouth="o", ma=0.7, look=(0.8, 0), brow=0.4)
    if u > 0.8:
        k = eback(prog(u, 0.8, 1.0))
        p.update(es=lerp(1, 1.45, k), mouth="grin", ma=1.1, brow=-0.2, arm_l=-2.6, arm_r=2.6,
                 y=FLOOR - 80 * abs(math.sin((u - 0.8) * 7)))
    world.append(lambda c: mirror_frame(c, lambda cc: draw_bob(cc, r)))
    world.append(lambda c: draw_bob(c, p))
    hpx, hpy = head_pos(dict(x=280, y=FLOOR, s=1.1, sy=1, sit=0))
    ui.append(lambda c: bulb(c, hpx + 230, hpy - 150, eback(prog(u, 0.7, 0.95)), 0.6 + 0.4 * math.sin(t * 10)))
    ui.append(lambda c: text_out(c, "ZUKUNFT!", 780, 640, 100 * eback(prog(u, 1.2, 1.4)), YEL, sw=20))
    for i in range(5):
        an = u * 2 + i * 2 * math.pi / 5
        ui.append(lambda c, an=an: sparkle(c, 785 + math.cos(an) * 260, 1000 + math.sin(an) * 330, 30 * (u > 1.0)))
    return world, ui, dict(z=1.0)


def sc4(t):
    u = t - 10.6
    world, ui = [], []
    world.append(lambda c: banana(c, 640, FLOOR - 12, 0))
    Tj = 12.0
    x = lerp(-150, 900, prog(t, 10.6, 13.6))
    p = bob(x=x, mouth="smile", ma=0.7, arm_r=2.0, look=(0.6, -0.5))
    walk(p, u, 12, 0.35)
    p["arm_r"] = 2.0
    if 11.7 <= t < 12.6:
        q = prog(t, 11.8, 12.5)
        p.update(y=FLOOR - 300 * math.sin(math.pi * q), leg_l=-0.6 * math.sin(math.pi * q), leg_r=0.6 * math.sin(math.pi * q),
                 mouth="grin", ma=1.0, arm_l=-2.6, look=(0.4, 0.6))
    if t >= 12.6:
        p.update(mouth="grin", ma=0.9, happy=True, arm_l=-2.6)
    hx, hy = hand_pos(p)
    ghost_q = prog(t, 11.0, 11.6)

    def refl_mini(c):
        rr = bob(x=hx, y=hy + 130, s=0.4, mirror=True, rot=-math.pi / 2 * ei(ghost_q), mouth="o", ma=1.2, es=1.3)
        draw_bob(c, rr)
    world.append(lambda c: draw_bob(c, p))
    world.append(lambda c: handmirror(c, hx + 30, hy - 60, 0.15, refl_mini))
    if t >= 12.6:
        ui.append(lambda c: text_out(c, "AUSGEWICHEN!", 540, 780, 90 * eback(prog(t, 12.6, 12.8)) * (1 - prog(t, 13.8, 14.0)), YEL))
    return world, ui, dict(z=1.0)


def sc5(t):
    u = t - 14.2
    world, ui = [], []
    k = bob(x=820, s=1.0, body=KEV, cap=True, mirror=True, mouth="smile", ma=0.6, look=(-0.8, 0), brow=-0.4)
    p = bob(x=260, s=1.05, mouth="smile", ma=0.7, look=(0.8, 0), arm_r=1.3 + 0.3 * abs(math.sin(u * 8)) * (u < 1.6))
    Tw = 16.0
    if t >= Tw:
        kk = eback(prog(t, Tw, Tw + 0.2))
        p.update(mouth="grin", ma=1.0, happy=True, arm_l=-2.6, arm_r=2.6, y=FLOOR - 90 * abs(math.sin((t - Tw) * 7)))
        k.update(mouth="frown", ma=1.0, brow=-1.0, rage=0.7, es=1.1)
    world += [lambda c: draw_bob(c, k), lambda c: draw_bob(c, p)]
    if t < Tw:
        rhx, rhy = hand_pos(p)
        world.append(lambda c: handmirror(c, 120, FLOOR - 650, -0.2, lambda cc: draw_bob(cc, bob(x=120, y=FLOOR - 560, s=0.35, mirror=True, mouth="grin", happy=True, arm_l=-2.6, arm_r=2.6))))
    ui.append(lambda c: trophy(c, 260, FLOOR - 900 + 30 * math.sin(t * 4), eback(prog(t, Tw, Tw + 0.3))))
    world.append(lambda c: confetti(c, t, Tw))
    ui.append(lambda c: text_out(c, "GEWONNEN!", 540, 720, 100 * eback(prog(t, Tw + 0.1, Tw + 0.3)), YEL))
    return world, ui, dict(z=1.0)


def sc6(t):
    u = t - 17.8
    world, ui = [], []
    Ts = 19.0
    r = refl(mouth="o", ma=0.8, blink=0.5, look=(-0.6, 0), arm_r=2.9)
    if t >= Ts:
        kk = eback(prog(t, Ts, Ts + 0.15))
        r.update(es=lerp(1, 1.5, kk), mouth="cry", ma=1.4, blink=1, brow=1.0, arm_l=-2.6, arm_r=2.6,
                 x=785 + 8 * math.sin(t * 60), look=(0.0, -0.9))
    p = bob(x=280, s=1.1, mouth="o", ma=1.1, blink=0.4, arm_r=2.9, head_rot=-0.15, brow=0.2)
    if t >= Ts + 0.3:
        p.update(mouth="o", ma=0.8, blink=1, es=1.3, arm_r=0.2, head_rot=0, look=(0.8, 0), brow=0.6)
    world.append(lambda c: mirror_frame(c, lambda cc: draw_bob(cc, r), glow=prog(t, Ts, Ts + 0.3)))
    world.append(lambda c: draw_bob(c, p))
    if t >= Ts:
        ui.append(lambda c: text_out(c, "AAAAH!", 785, 660, 110 * eback(prog(t, Ts, Ts + 0.15)) * (1 - prog(t, 20.6, 20.9)), WHITE))
    post = [lambda c: overlay(c, (0.02, 0.02, 0.1), 0.15 * prog(t, Ts, Ts + 0.5))]
    return world, ui, dict(z=1.0 + 0.2 * eo(prog(t, Ts, Ts + 0.2)) - 0.2 * eio(prog(t, Ts + 0.6, 21.4)),
                           fx=785, fy=900, ax=540, ay=960), post


def sc7(t):
    u = t - 21.4
    world, ui = [], []
    run = prog(u, 0.6, 1.4)
    r = refl(x=lerp(785, 1350, ei(run)), es=1.5, mouth="cry", ma=1.3, brow=1.0, arm_l=-2.6, arm_r=2.6, mirror=False,
             look=(0.9, 0))
    walk(r, u, 26, 0.6); r.update(arm_l=-2.6, arm_r=2.6)
    p = bob(x=280, s=1.1, es=1.3, mouth="o", ma=1.0, brow=0.7, look=(0.8 * math.sin(u * 3), 0))
    if u > 1.6:
        p.update(look=(0.9 * math.sin(u * 5), -0.2), mouth="wavy")
    world.append(lambda c: shelf_wall(c, 280, FLOOR - 880, 0.03 * math.sin(t * 3)))
    world.append(lambda c: mirror_frame(c, lambda cc: draw_bob(cc, r)))
    world.append(lambda c: draw_bob(c, p))
    hpx, hpy = head_pos(p)
    world.append(lambda c: sweat(c, hpx, hpy, u, 1.1, eo(prog(u, 1.6, 2.0))))
    for i in range(3):
        ph = (u * 0.9 + i * 0.33) % 1
        ui.append(lambda c, i=i, ph=ph: text_out(c, "?", hpx - 120 + i * 120, hpy - 220 - ph * 160, 80 * min(1, ph * 5), WHITE, (1 - ph) * (u > 1.6)))
    post = [lambda c: overlay(c, (0.02, 0.02, 0.1), 0.15)]
    return world, ui, dict(z=1.0), post


def sc8(t):
    u = t - 25.0
    world, ui = [], []
    wob = 0.03 * math.sin(t * 8) * (1 + u)
    world.append(lambda c: shelf_wall(c, 280, FLOOR - 880 + 10 * prog(u, 1.5, 3.6), wob * 2))
    world.append(lambda c: mirror_frame(c, lambda cc: None))
    p = bob(x=280 + 6 * math.sin(t * 50), s=1.1, es=1.4, mouth="cry", ma=1.1, brow=1.0, look=(0.5 * math.sin(u * 6), -0.6),
            arm_l=-2.0 + 0.3 * math.sin(u * 20), arm_r=2.0 - 0.3 * math.sin(u * 20))
    if u > 1.8:
        p.update(look=(0, -1.0), head_dy=-10)
    world.append(lambda c: draw_bob(c, p))
    hpx, hpy = head_pos(p)
    world.append(lambda c: sweat(c, hpx, hpy, u, 1.1))
    n = 5 - min(4, int(u / 0.72))
    ui.append(lambda c: countdown(c, n, (u % 0.72) / 0.72, 760, 760))
    post = [lambda c: overlay(c, (0.8, 0.05, 0.1), 0.12 * abs(math.sin(t * 6)))]
    return world, ui, dict(z=1.0 + 0.08 * eio(u / 3.6), fx=300, fy=900, ax=540, ay=960), post


def sc9(t):
    u = t - 28.6
    world, ui = [], []
    Tc = 30.5
    world.append(lambda c: mirror_frame(c, lambda cc: None, crack=eo(prog(t, Tc, Tc + 0.2))))
    slow = 0.35 if 29.2 < t < 30.3 else 1.0
    q = prog(t, 28.8, 30.3)
    qq = eio(q)
    p = bob(x=lerp(280, 520, qq), y=FLOOR - 260 * math.sin(math.pi * min(1, q * 1.1)), s=1.1,
            rot=math.pi / 2 * eio(prog(q, 0.2, 0.9)), mouth="cry", ma=1.2, es=1.4, brow=1.0, arm_l=-2.6, arm_r=2.6, lift=True)
    if t >= 30.4:
        p.update(rot=math.pi / 2, y=FLOOR, mouth="o", ma=0.9, es=1.3, look=(-0.8, 0))
    if t >= 31.3:
        p.update(mouth="smile", ma=0.6, brow=0.6, tears=0.5, tt=u, look=(-0.6, 0), sy=1 + 0.03 * math.sin(t * 9))
    sy = FLOOR - 880 + 820 * ei(prog(t, 30.1, Tc))
    srot = 0.4 * ei(prog(t, 30.1, Tc))
    world.append(lambda c: shelf_wall(c, 280, sy, srot, books=t < Tc))
    if t >= Tc:
        d = t - Tc
        rnd = random.Random(3)
        cols = [RED, BLUE, YEL, GREEN, TOM, ALI, PINK]
        for i in range(7):
            vx = rnd.uniform(-500, 500); vy = rnd.uniform(-900, -400)
            bx = 280 + vx * min(d, 0.6); by = min(FLOOR - 55, FLOOR - 120 + vy * d + 1500 * d * d)
            world.append(lambda c, bx=bx, by=by, i=i, d=d: book(c, bx, by, i + d * 6 * (by < FLOOR - 56), cols[i]))
        world.append(lambda c: dust(c, t, Tc, 280, FLOOR, 10, 5))
        ui.append(lambda c: text_out(c, "KRACH!", 300, 820, 140 * eback(prog(t, Tc, Tc + 0.15)) * (1 - prog(t, Tc + 0.8, Tc + 1.0)), YEL, sw=24))
    world.append(lambda c: draw_bob(c, p))
    if 29.2 < t < 30.3:
        world.append(lambda c: speed_lines(c, p["x"], p["y"] - 200, 1, 1, 7, u))
    post = [lambda c: overlay(c, (0.02, 0.02, 0.1), 0.12)]
    return world, ui, dict(z=1.0 + 0.1 * eio(prog(t, 29.2, 30.3)) - 0.1 * eio(prog(t, 30.4, 30.8)), fx=400, fy=1000, ax=540, ay=1000), post


def sc10(t):
    u = t - 33.0
    world, ui = [], []
    r = refl(x=lerp(1350, 785, eo(prog(u, 0, 0.5))), mouth="line", look=(-0.8, 0))
    if u > 0.6:
        kk = eio(prog(u, 0.6, 1.2))
        r.update(mouth="grin", ma=lerp(0.3, 1.0, kk), brow=-0.9, look=(-0.9, 0), es=1.05, head_rot=-0.1 * kk)
    p = bob(x=280, s=1.1, mouth="line", es=1.2, brow=0.4, look=(0.8, 0))
    if u > 0.9:
        p.update(es=1.45, mouth="o", ma=1.1, brow=0.6, brow_up=10)
    world.append(lambda c: mirror_frame(c, lambda cc: draw_bob(cc, r), glow=0.5 * prog(u, 0.6, 1.2), crack=1.0))
    world.append(lambda c: draw_bob(c, p))
    zs = [(33.8, 1.3), (34.3, 1.7)]
    z = 1.0
    for ti, zz in zs:
        if t >= ti:
            z = lerp(z, zz, eo(prog(t, ti, ti + 0.12)))
    f = prog(z, 1.0, 1.3)
    rx, ry = head_pos(dict(x=785, y=FLOOR, s=1.1, sy=1, sit=0))
    cam = dict(z=z, fx=lerp(540, rx, f), fy=lerp(960, ry + 30, f), ax=540, ay=lerp(960, 1000, f))
    post = [lambda c: overlay(c, (0.02, 0.02, 0.1), 0.2)]
    if t >= 36.2:
        kq = prog(t, 36.2, 36.5)

        def endcard(c):
            c.set_source_rgba(0.04, 0.04, 0.12, 0.74 * kq); c.paint()
            s1 = max(0.001, eback(prog(t, 36.25, 36.55)))
            text_out(c, "Was würdest du mit", 540, 620, 78 * s1, WHITE)
            text_out(c, "5 Sekunden Zukunft", 540, 740, 92 * s1, YEL, sw=20)
            text_out(c, "machen?", 540, 850, 78 * s1, WHITE)
            s3 = max(0.001, eback(prog(t, SCHREIB, SCHREIB + 0.3)))
            text_out(c, "Schreib's in die Kommentare!", 540, 1010, 56 * s3, YEL)
            s4 = max(0.001, eback(prog(t, SCHREIB + 0.5, SCHREIB + 0.8)))
            pul = 1 + 0.06 * math.sin(max(0, t - SCHREIB - 0.8) * 8)
            c.save(); c.translate(540, 1190); c.scale(s4 * pul, s4 * pul)
            rrect(c, -330, -70, 660, 140, 70); fill_out(c, RED, 8)
            heart(c, -262, 6, 0.85, WHITE)
            c.restore()
            text_out(c, "Liken & Folgen", 595, 1215, 66 * s4 * pul, WHITE, sw=10)
        post.append(endcard)
    return world, ui, cam, post


SCHREIB = 38.75
SCENES = [(0, 3.4, sc1), (3.4, 7.0, sc2), (7.0, 10.6, sc3), (10.6, 14.2, sc4), (14.2, 17.8, sc5),
          (17.8, 21.4, sc6), (21.4, 25.0, sc7), (25.0, 28.6, sc8), (28.6, 33.0, sc9), (33.0, 99, sc10)]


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
        os.makedirs("stills9", exist_ok=True)
        for ts in sys.argv[2:]:
            render_png(float(ts), f"stills9/f_{float(ts):05.2f}.png")
    else:
        render_range(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
