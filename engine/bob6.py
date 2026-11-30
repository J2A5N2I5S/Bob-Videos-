#!/usr/bin/env python3
"""Was wäre, wenn keiner mehr schlafen würde?"""
import sys, os, math, random, subprocess
import cairo
import bob as B
from bob import (W, H, FPS, FLOOR, S, rgb, clamp, lerp, prog, eo, ei, eio, eback, bob, walk, draw_bob,
                 dust, hearts_burst, sparkle, heart, text_out, rrect, fill_out, line, background, head_pos,
                 wobble, star, bubble, OUT, WHITE, YEL, GOLD, GREEN, GREY, RED, BLUE, PINK, SKIN, TEAR)
from bob3 import hand_pos, poof, sweat, faded, wall_clock, note, night_sky
from bob5 import bed, blanket, zzz, jitter

LENA = rgb("F5C542"); TOM = rgb("9B6DDB"); ALI = rgb("F28C38"); KEV = rgb("5DBB63")


def overlay(c, col, a):
    if a > 0:
        c.set_source_rgba(*col, a); c.paint()


def sign(ctx, x, y, txt, sc=1.0, col=WHITE, w=360):
    if sc <= 0.01:
        return
    ctx.new_path(); ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc)
    rrect(ctx, -w / 2, -60, w, 120, 26); fill_out(ctx, rgb("1b1b30"), 8)
    ctx.restore()
    text_out(ctx, txt, x, y + 24 * sc, 70 * sc, col, sw=10)


def guitar(ctx, x, y, rot=0.0):
    ctx.new_path(); ctx.save(); ctx.translate(x, y); ctx.rotate(rot)
    rrect(ctx, 40, -22, 260, 44, 10); fill_out(ctx, rgb("7A4E2D"), 7)
    for cx, r in ((-40, 95), (60, 75)):
        ctx.new_path(); ctx.arc(cx, 0, r, 0, 2 * math.pi); fill_out(ctx, rgb("E07A3F"), 8)
    ctx.new_path(); ctx.arc(0, 0, 30, 0, 2 * math.pi); ctx.set_source_rgb(*OUT); ctx.fill()
    for i in range(3):
        line(ctx, [(-100, -12 + i * 12), (300, -12 + i * 12)], 2, WHITE, 0.8)
    ctx.restore()


def pan(ctx, x, y, rot=0.0):
    ctx.new_path(); ctx.save(); ctx.translate(x, y); ctx.rotate(rot)
    line(ctx, [(-40, 0), (-200, 0)], 26)
    ctx.new_path(); ctx.save(); ctx.scale(1, 0.35); ctx.arc(80, 0, 120, 0, 2 * math.pi); ctx.restore()
    fill_out(ctx, rgb("2a2a3a"), 8)
    ctx.restore()


def pancake(ctx, x, y, rot):
    ctx.new_path(); ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(1, 0.4)
    ctx.arc(0, 0, 80, 0, 2 * math.pi); ctx.restore(); fill_out(ctx, rgb("F2B45A"), 6)


def disco(ctx, x, y, t):
    line(ctx, [(x, 0), (x, y - 90)], 6, GREY)
    ctx.new_path(); ctx.arc(x, y, 90, 0, 2 * math.pi); fill_out(ctx, rgb("C9CDD8"), 7)
    ctx.save(); ctx.arc(x, y, 86, 0, 2 * math.pi); ctx.clip()
    for i in range(-5, 6):
        for j in range(-5, 6):
            if (i + j + int(t * 8)) % 3 == 0:
                ctx.rectangle(x + i * 20, y + j * 20, 18, 18)
    ctx.set_source_rgba(1, 1, 1, 0.9); ctx.fill(); ctx.restore()


def beams(ctx, x, y, t, a=1.0):
    cols = [PINK, YEL, rgb("4CC9F0"), rgb("8E7DFF"), GREEN]
    for i, col in enumerate(cols):
        an = math.pi / 2 + 0.7 * math.sin(t * 2 + i * 1.3)
        ctx.new_path(); ctx.move_to(x, y)
        ctx.line_to(x + math.cos(an - 0.08) * 1800, y + math.sin(an - 0.08) * 1800)
        ctx.line_to(x + math.cos(an + 0.08) * 1800, y + math.sin(an + 0.08) * 1800); ctx.close_path()
        ctx.set_source_rgba(*col, 0.16 * a); ctx.fill()


def toaster(ctx, x, y, eyes=True):
    ctx.new_path(); rrect(ctx, x - 130, y - 150, 260, 150, 40); fill_out(ctx, rgb("C9CDD8"), 8)
    line(ctx, [(x - 60, y - 150), (x - 20, y - 150)], 14); line(ctx, [(x + 20, y - 150), (x + 60, y - 150)], 14)
    rrect(ctx, x + 125, y - 100, 30, 18, 6); fill_out(ctx, OUT, 3)
    if eyes:
        for ex in (-45, 45):
            ctx.new_path(); ctx.arc(x + ex, y - 85, 16, 0, 2 * math.pi); ctx.set_source_rgb(*OUT); ctx.fill()


def toast(ctx, x, y, rot):
    ctx.new_path(); ctx.save(); ctx.translate(x, y); ctx.rotate(rot)
    rrect(ctx, -45, -50, 90, 100, 30); fill_out(ctx, rgb("D9A35B"), 7)
    rrect(ctx, -32, -36, 64, 72, 22); ctx.set_source_rgb(*rgb("F2D29B")); ctx.fill()
    ctx.restore()


def fish(ctx, x, y, s, rot, col):
    ctx.new_path(); ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s)
    ctx.move_to(-60, 0); ctx.curve_to(-20, -50, 50, -50, 70, 0); ctx.curve_to(50, 50, -20, 50, -60, 0); ctx.close_path()
    fill_out(ctx, col, 6)
    ctx.move_to(-60, 0); ctx.line_to(-110, -35); ctx.line_to(-110, 35); ctx.close_path(); fill_out(ctx, col, 6)
    ctx.new_path(); ctx.arc(40, -10, 9, 0, 2 * math.pi); ctx.set_source_rgb(*OUT); ctx.fill()
    ctx.restore()


def donut(ctx, x, y, s, rot):
    ctx.new_path(); ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s)
    ctx.arc(0, 0, 80, 0, 2 * math.pi); fill_out(ctx, rgb("E8B97A"), 7)
    ctx.new_path(); ctx.arc(0, 0, 66, 0, 2 * math.pi); ctx.set_source_rgb(*PINK); ctx.fill()
    for i in range(8):
        an = i * math.pi / 4
        line(ctx, [(math.cos(an) * 45, math.sin(an) * 45), (math.cos(an) * 55, math.sin(an) * 55 + 6)], 6,
             [YEL, rgb("4CC9F0"), WHITE][i % 3])
    ctx.new_path(); ctx.arc(0, 0, 26, 0, 2 * math.pi); fill_out(ctx, rgb("262649"), 6)
    ctx.restore()


def cobweb(ctx, x, y, s, sg=1):
    for i in range(5):
        an = i * math.pi / 8
        line(ctx, [(x, y), (x + sg * math.cos(an) * 160 * s, y + math.sin(an) * 160 * s)], 3, WHITE, 0.6)
    for r in (50, 95, 140):
        pts = [(x + sg * math.cos(i * math.pi / 8) * r * s, y + math.sin(i * math.pi / 8) * r * s) for i in range(5)]
        line(ctx, pts, 3, WHITE, 0.6)


def spotlight(ctx, x, a):
    if a <= 0:
        return
    g = cairo.LinearGradient(0, 0, 0, FLOOR)
    g.add_color_stop_rgba(0, 1, 0.95, 0.7, 0.0); g.add_color_stop_rgba(1, 1, 0.95, 0.7, 0.3 * a)
    ctx.new_path(); ctx.move_to(x - 80, -300); ctx.line_to(x + 80, -300); ctx.line_to(x + 520, FLOOR); ctx.line_to(x - 520, FLOOR)
    ctx.close_path(); ctx.set_source(g); ctx.fill()


def floor_marks(ctx, off):
    for i in range(8):
        xx = (i * 180 - off) % 1440 - 180
        line(ctx, [(xx, FLOOR + 60), (xx + 80, FLOOR + 60)], 10, rgb("33335e"))


CAPTIONS = [
    (0.0, 3.4, "Was wäre, wenn *keiner* *mehr* *schlafen* würde?"),
    (3.4, 7.0, "Erst: Der Tag hat jetzt *24* *Stunden!*"),
    (7.0, 10.6, "Bob lernte Gitarre, Kochen und Jonglieren… *in* *einer* *Nacht.*"),
    (10.6, 14.2, "Partys gingen einfach… *nie* *zu* *Ende.*"),
    (14.2, 17.8, "Doch nach drei Tagen… wurde es *komisch.*"),
    (17.8, 21.4, "Bob redete mit seinem *Toaster.*"),
    (21.4, 25.0, "Und dann sah er Dinge, die *gar* *nicht* *da* waren!"),
    (25.0, 28.6, "Die ganze Stadt lief herum wie *Zombies.*"),
    (28.6, 31.45, "Bis Bob ein altes, vergessenes Ding fand…"),
    (31.45, 32.2, "…ein *Bett.*"),
    (32.2, 35.6, "Und er schlief… *zwölf* *Stunden* lang."),
]
IMPACTS = [(1.1, 0.8), (1.35, 0.5), (19.6, 0.3), (32.85, 0.5)]
NIGHT = (0.02, 0.02, 0.12)


def sc1(t):
    world, ui = [], []
    Tp = 1.0
    world.append(lambda c: night_sky(c, t, 1.0, -5))
    if t < Tp:
        p = bob(x=400, y=FLOOR - 255, s=0.85, rot=-math.pi / 2, lift=False, blink=0.1, mouth="smile", ma=0.5)
        world += [lambda c: bed(c, 500), lambda c: draw_bob(c, p), lambda c: blanket(c, 500)]
        ui.append(lambda c: zzz(c, 300, 1050, t))
    else:
        d = t - Tp
        p = bob(x=400, s=0.85, rot=-math.pi / 2, blink=0.1, mouth="smile", ma=0.5)
        p["y"] = lerp(FLOOR - 255, FLOOR, ei(prog(d, 0, 0.12)))
        p["lift"] = d > 0.12
        if d > 0.35:
            k = eback(prog(d, 0.35, 0.5))
            p.update(blink=1, es=lerp(1, 1.45, k), mouth="o", ma=1.2, brow=0.5, look=(0, -0.6))
        if d > 0.6:
            k = eio(prog(d, 0.6, 1.0))
            p.update(rot=-math.pi / 2 * (1 - k), s=lerp(0.85, S, k), x=lerp(400, 540, k))
        if d > 1.1:
            p.update(look=(math.sin(d * 4) * 0.8, 0), mouth="o", ma=0.9, es=1.4, arm_l=-0.5, arm_r=0.5)
        world.append(lambda c: draw_bob(c, p))
        world.append(lambda c: poof(c, t, Tp, 500, FLOOR - 250, 2.0, 3))
        world.append(lambda c: dust(c, t, 1.12, 500, FLOOR, 6, 2))
    world.append(lambda c: wall_clock(c, 860, 700, t, 0.5))
    return world, ui, dict(z=1.0 + 0.04 * prog(t, 0, 3.4))


def sc2(t):
    u = t - 3.4
    world, ui = [], []
    an = u * 2.2
    def sky(c):
        cx, cy, r = 540, 1100, 650
        sx, sy = cx + math.cos(an) * r, cy - abs(math.sin(an)) * r
        c.new_path(); c.arc(sx, sy, 70, 0, 2 * math.pi); fill_out(c, YEL, 7)
        mx, my = cx + math.cos(an + math.pi) * r, cy - abs(math.sin(an + math.pi)) * r
        c.new_path(); c.arc(mx, my, 55, 0, 2 * math.pi); fill_out(c, rgb("FFF4D6"), 7)
    world.append(sky)
    bt = u * 7
    p = bob(x=540, y=FLOOR - abs(math.sin(bt)) * 90, mouth="grin", ma=1.0, es=1.25, brow=-0.2,
            arm_l=-2.6 + 0.3 * math.sin(bt), arm_r=2.6 - 0.3 * math.sin(bt), leg_l=-0.3 * abs(math.sin(bt)),
            leg_r=0.3 * abs(math.sin(bt)))
    world.append(lambda c: draw_bob(c, p))
    sc = eback(prog(u, 0.2, 0.45))
    ui.append(lambda c: text_out(c, "24h", 540, 760, 200 * sc * (1 + 0.05 * math.sin(u * 8)), YEL, sw=30))
    for i in range(4):
        a2 = u * 1.5 + i * math.pi / 2
        ui.append(lambda c, a2=a2: sparkle(c, 540 + math.cos(a2) * 330, 1000 + math.sin(a2) * 300, 30))
    return world, ui, dict(z=1.0)


def sc3(t):
    world, ui = [], []
    world.append(lambda c: night_sky(c, t, 0.85, -5))
    clock_t = prog(t, 7.0, 10.6)
    if t < 8.2:
        u = t - 7.0
        st = math.sin(u * 18)
        p = bob(x=540, arm_l=0.9, arm_r=1.3 + 0.25 * st, mouth="grin", ma=0.8, happy=True, head_rot=0.12 * math.sin(u * 6))
        world.append(lambda c: draw_bob(c, p))
        world.append(lambda c: guitar(c, 520, FLOOR - 270 * S, -0.35))
        for i in range(4):
            ph = (u * 0.9 + i / 4) % 1
            ui.append(lambda c, i=i, ph=ph: note(c, 300 + i * 160 + math.sin(ph * 6) * 30, FLOOR - 820 - ph * 300, 1.0, 1 - ph))
    elif t < 9.4:
        u = t - 8.2
        q = (u * 1.6) % 1
        p = bob(x=480, arm_r=1.35 - 0.3 * math.sin(math.pi * q) * (q < 0.25), mouth="grin", ma=0.8, look=(0.6, -0.8 * math.sin(math.pi * q)))
        hx, hy = hand_pos(p)
        world.append(lambda c: draw_bob(c, p))
        world.append(lambda c: pan(c, hx + 190, hy - 10, 0))
        world.append(lambda c: pancake(c, hx + 270, hy - 25 - 420 * math.sin(math.pi * q), q * 2 * math.pi))
    else:
        u = t - 9.4
        p = bob(x=540, arm_l=-1.4 - 0.4 * math.sin(u * 14), arm_r=1.4 - 0.4 * math.sin(u * 14 + math.pi),
                mouth="grin", ma=0.8, look=(0, -0.9), es=1.15)
        world.append(lambda c: draw_bob(c, p))
        cols = [RED, YEL, rgb("4CC9F0")]
        for i in range(3):
            q = (u * 1.4 + i / 3) % 1
            x = lerp(330, 750, q) if int(u * 1.4 + i / 3) % 2 == 0 else lerp(750, 330, q)
            y = FLOOR - 520 - 280 * math.sin(math.pi * q)
            world.append(lambda c, x=x, y=y, col=cols[i]: (c.new_path(), c.arc(x, y, 38, 0, 2 * math.pi), fill_out(c, col, 6)))
    ui.append(lambda c: wall_clock(c, 900, 660, clock_t * 30, 1))
    return world, ui, dict(z=1.0)


def sc4(t):
    u = t - 10.6
    world, ui = [], []
    na = 1 - eio(prog(u, 1.8, 2.6))
    world.append(lambda c: night_sky(c, t, na, -5))
    world.append(lambda c: beams(c, 540, 330, t, 1.0))
    world.append(lambda c: disco(c, 540, 330 + 20 * math.sin(t * 2), t))
    bt = u * 9
    figs = [(ALI, 165, 0.85, 0.0), (RED, 410, S, 1.0), (LENA, 680, 1.1, 2.0), (TOM, 925, 0.85, 3.0)]
    for col, x, s, ph in figs:
        yb = abs(math.sin(bt + ph)) * 40
        f = bob(x=x, y=FLOOR - yb, s=s, body=col, mouth="grin", ma=0.8, happy=True,
                arm_l=-2.5 + 0.5 * math.sin(bt + ph), arm_r=2.5 + 0.5 * math.sin(bt + ph + math.pi),
                head_rot=0.15 * math.sin(bt + ph), leg_l=0.25 * math.sin(bt + ph), leg_r=-0.25 * math.sin(bt + ph),
                bags=prog(u, 2.4, 3.6) * 0.6)
        world.append(lambda c, f=f: draw_bob(c, f))
    times = ["03:00", "09:00", "15:00", "21:00"]
    idx = min(3, int(u / 0.9))
    ui.append(lambda c: sign(c, 860, 620, times[idx], 1 + 0.15 * math.sin(math.pi * clamp((u % 0.9) / 0.2)), YEL, 300))
    post = [lambda c: overlay(c, [PINK, rgb("4CC9F0"), YEL][int(t * 4) % 3], 0.06)]
    return world, ui, dict(z=1.0), post


def sc5(t):
    u = t - 14.2
    world, ui = [], []
    k = prog(u, 0.2, 2.0)
    blink = 0.15 if (u % 0.8) < 0.07 else lerp(1, 0.55, k)
    p = bob(x=540 + jitter(t, 3) * k, bags=k, blink=blink, sy=1 - 0.06 * k, head_dy=25 * k, head_rot=0.12 * k * math.sin(u * 2),
            mouth="wavy" if u > 1.2 else "line", brow=0.6 * k, look=(0.1 * math.sin(u * 13), 0.2), arm_l=-0.05, arm_r=0.05)
    world.append(lambda c: draw_bob(c, p))
    d = min(2, int(u / 0.6))
    flip = 1 - 0.3 * math.sin(math.pi * clamp((u % 0.6) / 0.15)) if u < 1.8 else 1
    ui.append(lambda c: sign(c, 540, 650, f"Tag {d + 1}", flip, YEL if d == 2 else WHITE, 320))
    post = [lambda c: overlay(c, (0.15, 0.15, 0.2), 0.25 * k)]
    return world, ui, dict(z=1.0 + 0.1 * eio(u / 3.6), fx=540, fy=1000, ax=540, ay=1000), post


def sc6(t):
    u = t - 17.8
    world, ui = [], []
    world.append(lambda c: (c.new_path(), rrect(c, 560, FLOOR - 330, 460, 40, 12), fill_out(c, rgb("8B5A3C"), 8),
                            line(c, [(620, FLOOR - 290), (620, FLOOR)], 20, rgb("7A4E2D")),
                            line(c, [(960, FLOOR - 290), (960, FLOOR)], 20, rgb("7A4E2D"))))
    Tt = 19.6
    if t >= Tt:
        d = t - Tt
        world.append(lambda c: toast(c, 770 + 80 * d, FLOOR - 400 - 600 * d + 900 * d * d, d * 6))
        world.append(lambda c: toast(c, 830 + 140 * d, FLOOR - 400 - 650 * d + 900 * d * d, -d * 7))
    world.append(lambda c: toaster(c, 790, FLOOR - 330))
    p = bob(x=330, bags=1.0, blink=0.6, mouth="smile" if (u % 0.5) < 0.25 else "o", ma=0.6, look=(0.9, 0.3),
            head_rot=0.12, arm_r=0.9 + 0.2 * math.sin(u * 6), brow=0.3)
    if t > Tt:
        p.update(mouth="o", ma=0.8, es=1.2, blink=1)
    if t > Tt + 0.6:
        p.update(mouth="smile", ma=0.7, blink=0.6, es=1.0, head_dy=12 * abs(math.sin(u * 5)))
    world.append(lambda c: draw_bob(c, p))
    hx, hy = head_pos(p)
    for a0, a1, txt in ((0.1, 1.7, "Na, Toaster? Alles gut?"), (2.3, 3.5, "Verstehe…")):
        sc = eback(prog(u, a0, a0 + 0.2)) * (1 - prog(u, a1 - 0.12, a1))
        ui.append(lambda c, txt=txt, sc=sc: bubble(c, hx + 120, hy - 270, txt, sc * 0.8))
    return world, ui, dict(z=1.0)


def sc7(t):
    u = t - 21.4
    world, ui = [], []
    cols = [rgb("FF6B6B"), rgb("4CC9F0"), rgb("FFD166"), rgb("8E7DFF")]
    for i in range(5):
        x = (i * 300 + u * (200 + i * 60) * (1 if i % 2 else -1)) % 1500 - 200
        y = 650 + i * 150 + 60 * math.sin(u * 3 + i)
        rot = 0.3 * math.sin(u * 4 + i) + (0 if i % 2 else math.pi)
        world.append(lambda c, x=x, y=y, i=i, rot=rot: fish(c, x, y, 1.0 + 0.2 * math.sin(t * 5 + i), rot, cols[i % 4]))
    world.append(lambda c: donut(c, 830 + 60 * math.sin(u * 2), 760 + 40 * math.cos(u * 3), 1.2, u * 3))
    world.append(lambda c: donut(c, 220 + 50 * math.cos(u * 2.5), 1150, 0.9, -u * 4))
    p = bob(x=540 + jitter(t, 4), bags=1.0, es=1.4, look=(math.cos(t * 6) * 0.8, math.sin(t * 6) * 0.8),
            mouth="cry" if u > 1.4 else "o", ma=1.2, brow=0.9, head_rot=0.2 * math.sin(u * 5), arm_l=-2.2, arm_r=2.2)
    hpx, hpy = head_pos(p)
    world.append(lambda c: draw_bob(c, p))
    world.append(lambda c: sweat(c, hpx, hpy, u, S))
    post = [lambda c: overlay(c, [rgb("FF4FD8"), rgb("4FFFE0"), rgb("FFE14D"), rgb("8E7DFF")][int(t * 3) % 4], 0.12)]
    return world, ui, dict(z=1.0 + 0.06 * math.sin(u * 3), fx=540 + 30 * math.sin(u * 2), fy=960, ax=540, ay=960), post


def sc8(t):
    u = t - 25.0
    world, ui = [], []
    world.append(lambda c: floor_marks(c, u * 120))
    figs = [(TOM, 170, 0.75, FLOOR - 40, 0), (ALI, 920, 0.75, FLOOR - 40, 1.5), (LENA, 720, 0.95, FLOOR - 15, 3), (RED, 400, S, FLOOR, 0.7)]
    for col, x, s, y, ph in figs:
        sw = math.sin(u * 3 + ph)
        f = bob(x=x + 20 * sw, y=y - 8 * abs(sw), s=s, body=col, bags=1.0, blink=0.5, mouth="o", ma=0.8,
                arm_l=-1.45 + 0.08 * sw, arm_r=1.45 + 0.08 * sw, head_rot=0.25 * sw, head_dy=15, look=(0, 0.3),
                leg_l=0.2 * sw, leg_r=-0.2 * sw, cap=(col == KEV))
        world.append(lambda c, f=f: draw_bob(c, f))
    for i, (x, y, ts) in enumerate(((300, 640, 0.3), (780, 760, 1.2), (480, 600, 2.1), (850, 640, 2.8))):
        d = u - ts
        if 0 <= d < 0.9:
            ui.append(lambda c, x=x, y=y, d=d: text_out(c, "Uuuh…", x, y - 40 * d, 60 * eback(d / 0.2), rgb("B5F5B0"), 1 - prog(d, 0.6, 0.9)))
    post = [lambda c: overlay(c, (0.2, 0.6, 0.2), 0.12)]
    return world, ui, dict(z=1.0), post


def sc9(t):
    u = t - 28.6
    world, ui = [], []
    bx = 640
    world.append(lambda c: spotlight(c, bx, eo(prog(u, 0.3, 1.0))))
    world.append(lambda c: bed(c, bx))
    world.append(lambda c: (cobweb(c, bx - 440, FLOOR - 380, 0.8, 1), cobweb(c, bx + 440, FLOOR - 300, 0.7, -1)))
    for i in range(6):
        ph = (u * 0.5 + i / 6) % 1
        ui.append(lambda c, i=i, ph=ph: sparkle(c, bx - 300 + i * 120, FLOOR - 300 - ph * 300, 26 * math.sin(math.pi * ph)))
    walk_k = prog(u, 0, 1.6)
    sw = math.sin(u * 3)
    p = bob(x=lerp(-150, 230, walk_k) + 15 * sw, s=1.05, bags=1.0, blink=0.5, mouth="o", ma=0.8,
            arm_l=-1.45, arm_r=1.45, head_rot=0.2 * sw, head_dy=15)
    if u > 1.6:
        k = eback(prog(u, 1.6, 1.85))
        p.update(es=lerp(1, 1.35, k), blink=1, head_dy=0, head_rot=0, look=(0.9, 0.3), mouth="o", ma=1.0,
                 arm_l=-0.4, arm_r=lerp(1.45, 1.7, k), brow=0.4)
    if u > 2.4:
        p.update(tears=0.7, tt=u, mouth="smile", ma=0.9, blush=0.6)
    world.append(lambda c: draw_bob(c, p))
    f = eio(prog(u, 2.2, 3.6))
    post = [lambda c: overlay(c, NIGHT, 0.35 * (1 - 0.5 * eo(prog(u, 0.3, 1.0))))]
    return world, ui, dict(z=1.0 + 0.15 * f, fx=lerp(540, 520, f), fy=lerp(960, 1150, f), ax=540, ay=lerp(960, 1050, f)), post


def sc10(t):
    u = t - 32.2
    world, ui = [], []
    bx = 640
    cyc = 0.5 + 0.5 * math.sin((u - 0.8) * 4) if u > 0.8 else 0.6
    world.append(lambda c: night_sky(c, t, cyc * 0.9, -5))
    world.append(lambda c: bed(c, bx))
    Tj = 32.85
    if t < Tj:
        q = prog(t, 32.2, Tj)
        p = bob(x=lerp(230, 560, q), y=lerp(FLOOR, FLOOR - 255, q) - 380 * math.sin(math.pi * q), s=lerp(1.05, 0.85, q),
                rot=-math.pi / 2 * eio(q), lift=False, mouth="grin", ma=0.9, happy=True, arm_l=-2.6, arm_r=2.6)
        world.append(lambda c: draw_bob(c, p))
    else:
        p = bob(x=560, y=FLOOR - 255, s=0.85, rot=-math.pi / 2, lift=False, blink=0.1, mouth="smile", ma=0.8, blush=0.4,
                sy=1 + 0.02 * math.sin(t * 2))
        world += [lambda c: draw_bob(c, p), lambda c: blanket(c, bx)]
        ui.append(lambda c: zzz(c, 480, 1080, t, 1, 1.2))
        hrs = int(clamp((t - 32.9) / 2.4) * 12)
        ui.append(lambda c: wall_clock(c, 880, 640, (t - 32.9) * 40, 1))
        ui.append(lambda c: sign(c, 540, 860, f"{hrs} Std.", 1.0, YEL, 300))
    world.append(lambda c: dust(c, t, Tj, bx, FLOOR - 250, 6, 9))
    post = []
    if t >= 35.6:
        kq = prog(t, 35.6, 35.9)

        def endcard(c):
            c.set_source_rgba(0.04, 0.04, 0.12, 0.74 * kq); c.paint()
            s1 = max(0.001, eback(prog(t, 35.65, 35.95)))
            text_out(c, "Wie lange", 540, 620, 84 * s1, WHITE)
            text_out(c, "schläfst du", 540, 740, 110 * s1, YEL, sw=22)
            text_out(c, "jede Nacht?", 540, 850, 84 * s1, WHITE)
            s3 = max(0.001, eback(prog(t, 37.3, 37.6)))
            text_out(c, "Schreib's in die Kommentare!", 540, 1010, 56 * s3, YEL)
            s4 = max(0.001, eback(prog(t, 37.8, 38.1)))
            pul = 1 + 0.06 * math.sin(max(0, t - 38.1) * 8)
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
        os.makedirs("stills6", exist_ok=True)
        for ts in sys.argv[2:]:
            render_png(float(ts), f"stills6/f_{float(ts):05.2f}.png")
    else:
        render_range(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
