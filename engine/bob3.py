#!/usr/bin/env python3
"""Was wäre, wenn alle Handys plötzlich verschwinden?"""
import sys, os, math, random, subprocess
import cairo
import bob as B
from bob import (W, H, FPS, FLOOR, S, rgb, clamp, lerp, prog, eo, ei, eio, eback, bob, walk, draw_bob,
                 dust, hearts_burst, sparkle, heart, text_out, rrect, fill_out, line, background, head_pos,
                 wobble, star, bubble, OUT, WHITE, YEL, GOLD, GREEN, GREY, RED, BLUE, PINK, SKIN, TEAR)

LENA = rgb("F5C542"); TOM = rgb("9B6DDB"); ALI = rgb("F28C38")
DUR = 37.5


def lena(**kw):
    d = dict(s=1.1, body=LENA); d.update(kw); return bob(**d)


def friend(col, **kw):
    d = dict(s=0.8, body=col, y=FLOOR - 30); d.update(kw); return bob(**d)


def hand_pos(p, side=1):
    a = p["arm_r"] if side > 0 else p["arm_l"]
    mir = -1 if p["mirror"] else 1
    lx = side * 122 + 172 * math.sin(a)
    ly = -92 + 172 * math.cos(a)
    return (p["x"] + mir * lx * p["s"] * p["sx"],
            p["y"] + (ly - 240 + p["sit"] * 110) * p["s"] * p["sy"])


def butt_fall(p, t, Ts, Th, x0, x1):
    if t < Ts:
        return p
    if t < Th:
        q = prog(t, Ts, Th)
        p.update(x=lerp(x0, x1, q), y=FLOOR - 120 * math.sin(math.pi * q), rot=-0.4 * math.sin(math.pi * q),
                 sit=eio(q), mouth="o", ma=1.2, es=1.3, brow=0.6, arm_l=-2.5, arm_r=2.5)
    else:
        k = eback(prog(t, Th, Th + 0.35))
        p.update(x=x1, sit=1.0, sy=lerp(0.75, 1.0, k), sx=lerp(1.2, 1.0, k), arm_l=-0.9, arm_r=0.9)
    return p


# ------------------------------------------------------------------ props
def phone(ctx, x, y, s=1.0, rot=0.0, glow=1.0):
    ctx.new_path(); ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s)
    rrect(ctx, -42, -78, 84, 156, 16); fill_out(ctx, rgb("1b1b24"), 6)
    rrect(ctx, -33, -66, 66, 128, 8)
    g = cairo.LinearGradient(0, -66, 0, 62)
    g.add_color_stop_rgb(0, 0.55, 0.85, 1.0); g.add_color_stop_rgb(1, 0.75, 0.55, 1.0)
    ctx.set_source(g); ctx.fill()
    for i in range(3):
        rrect(ctx, -24, -54 + i * 38, 48, 26, 6); ctx.set_source_rgba(1, 1, 1, 0.55); ctx.fill()
    ctx.restore()


def glow(ctx, x, y, r, a):
    if a <= 0:
        return
    g = cairo.RadialGradient(x, y, 10, x, y, r)
    g.add_color_stop_rgba(0, 0.6, 0.85, 1.0, 0.45 * a); g.add_color_stop_rgba(1, 0.6, 0.85, 1.0, 0)
    ctx.new_path(); ctx.arc(x, y, r, 0, 2 * math.pi); ctx.set_source(g); ctx.fill()


def poof(ctx, t, t0, x, y, sc=1.0, seed=1):
    d = t - t0
    if d < 0 or d > 0.6:
        return
    rnd = random.Random(seed)
    for i in range(8):
        an = i * math.pi / 4 + rnd.uniform(-0.3, 0.3)
        rr = (40 + 110 * eo(d / 0.6)) * sc
        ctx.new_path()
        ctx.arc(x + math.cos(an) * rr, y + math.sin(an) * rr * 0.8, (45 - 25 * d / 0.6) * sc, 0, 2 * math.pi)
        ctx.set_source_rgba(1, 1, 1, 0.9 * (1 - d / 0.6)); ctx.fill()
    for i in range(4):
        an = i * math.pi / 2 + 0.6
        sparkle(ctx, x + math.cos(an) * 150 * sc * eo(d / 0.5), y + math.sin(an) * 120 * sc * eo(d / 0.5),
                30 * sc * (1 - d / 0.6))


def sweat(ctx, hx, hy, t, s=1.0, a=1.0):
    for i in range(3):
        ph = (t * 2.2 + i / 3) % 1
        sg = 1 if i % 2 == 0 else -1
        x = hx + sg * (150 + ph * 90) * s; y = hy - 80 * s + ph * 220 * s - 120 * s * math.sin(ph * math.pi)
        ctx.new_path(); ctx.save(); ctx.translate(x, y); ctx.scale(1, 1.35)
        ctx.arc(0, 0, 13 * s, 0, 2 * math.pi); ctx.restore()
        ctx.set_source_rgba(*TEAR, a * (1 - ph)); ctx.fill()


def city_map(ctx, x, y, rot=0.0, flap=0.0, s=1.0):
    ctx.new_path(); ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * (1 + 0.04 * flap), s * (1 - 0.06 * flap))
    w, h = 460, 300
    for i in range(3):
        ctx.rectangle(-w / 2 + i * w / 3, -h / 2 + (8 if i == 1 else 0), w / 3, h)
        ctx.set_source_rgb(*(rgb("F4E7C5") if i != 1 else rgb("E8D8AE"))); ctx.fill()
    ctx.rectangle(-w / 2, -h / 2, w, h); ctx.set_source_rgb(*OUT); ctx.set_line_width(6); ctx.stroke()
    rnd = random.Random(4)
    for i in range(6):
        y0 = rnd.uniform(-120, 120)
        line(ctx, [(-w / 2 + 10, y0), (w / 2 - 10, y0 + rnd.uniform(-40, 40))], 6, rgb("C9B48A"))
    for i in range(5):
        x0 = rnd.uniform(-200, 200)
        line(ctx, [(x0, -h / 2 + 10), (x0 + rnd.uniform(-40, 40), h / 2 - 10)], 6, rgb("C9B48A"))
    ctx.set_dash([12, 12]); line(ctx, [(-180, 100), (-60, 20), (40, 60), (150, -80)], 6, RED); ctx.set_dash([])
    line(ctx, [(135, -95), (165, -65)], 8, RED); line(ctx, [(165, -95), (135, -65)], 8, RED)
    ctx.restore()


def lamp_post(ctx, x, wob=0.0):
    ctx.new_path(); ctx.save(); ctx.translate(x, FLOOR); ctx.rotate(wob)
    rrect(ctx, -22, -1150, 44, 1150, 14); fill_out(ctx, rgb("6b6f8a"), 7)
    rrect(ctx, -60, -25, 120, 30, 10); fill_out(ctx, rgb("55597a"), 7)
    ctx.move_to(-22, -1130); ctx.curve_to(-22, -1230, -160, -1230, -160, -1160)
    ctx.set_source_rgb(*OUT); ctx.set_line_width(26); ctx.stroke()
    ctx.move_to(-22, -1130); ctx.curve_to(-22, -1230, -160, -1230, -160, -1160)
    ctx.set_source_rgb(*rgb("6b6f8a")); ctx.set_line_width(14); ctx.stroke()
    rrect(ctx, -205, -1165, 90, 55, 18); fill_out(ctx, rgb("FFE9A0"), 7)
    ctx.restore()


def wall_clock(ctx, x, y, t, speed=1.0):
    ctx.new_path(); ctx.arc(x, y, 115, 0, 2 * math.pi); fill_out(ctx, WHITE, 10)
    for i in range(12):
        an = i * math.pi / 6
        line(ctx, [(x + math.cos(an) * 88, y + math.sin(an) * 88), (x + math.cos(an) * 100, y + math.sin(an) * 100)], 6)
    a1 = t * speed * 1.0 - math.pi / 2; a2 = t * speed * 12 - math.pi / 2
    line(ctx, [(x, y), (x + math.cos(a1) * 55, y + math.sin(a1) * 55)], 12)
    line(ctx, [(x, y), (x + math.cos(a2) * 85, y + math.sin(a2) * 85)], 8, RED)
    ctx.new_path(); ctx.arc(x, y, 10, 0, 2 * math.pi); ctx.set_source_rgb(*OUT); ctx.fill()


def night_sky(ctx, t, a, t0=18.6):
    if a <= 0:
        return
    g = cairo.LinearGradient(0, 0, 0, FLOOR)
    g.add_color_stop_rgba(0, 0.05, 0.06, 0.2, a); g.add_color_stop_rgba(0.7, 0.18, 0.12, 0.35, a)
    g.add_color_stop_rgba(1, 0.45, 0.25, 0.45, a)
    ctx.rectangle(-600, -600, W + 1200, FLOOR + 600); ctx.set_source(g); ctx.fill()
    rnd = random.Random(77)
    for i in range(70):
        x = rnd.uniform(-200, W + 200); y = rnd.uniform(-300, FLOOR - 450); ap = rnd.uniform(0, 1.6)
        tw = 0.6 + 0.4 * math.sin(t * rnd.uniform(2, 5) + i)
        vis = clamp((t - t0 - ap) / 0.4)
        r = rnd.uniform(2, 6)
        ctx.new_path(); ctx.arc(x, y, r, 0, 2 * math.pi); ctx.set_source_rgba(1, 1, 0.9, a * tw * vis); ctx.fill()
        if r > 5:
            sparkle(ctx, x, y, 16 * vis * tw, a * vis)
    # moon
    ctx.new_path(); ctx.arc(820, 470, 90, 0, 2 * math.pi); ctx.set_source_rgba(1, 0.97, 0.85, a); ctx.fill()
    ctx.new_path(); ctx.arc(855, 445, 80, 0, 2 * math.pi); ctx.set_source_rgba(0.08, 0.08, 0.24, a); ctx.fill()
    # shooting star
    d = t - (t0 + 1.6)
    if 0 <= d < 0.7:
        q = d / 0.7
        x = lerp(-50, 900, q); y = lerp(250, 650, q)
        g2 = cairo.LinearGradient(x - 260, y - 110, x, y)
        g2.add_color_stop_rgba(0, 1, 1, 1, 0); g2.add_color_stop_rgba(1, 1, 1, 1, a)
        ctx.set_line_cap(cairo.LINE_CAP_ROUND)
        ctx.move_to(x - 260, y - 110); ctx.line_to(x, y); ctx.set_source(g2); ctx.set_line_width(8); ctx.stroke()
        star(ctx, x, y, 22, q * 8, YEL, a)


def ball(ctx, x, y, rot):
    ctx.new_path(); ctx.arc(x, y, 42, 0, 2 * math.pi); fill_out(ctx, WHITE, 7)
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot)
    for i in range(5):
        an = i * 2 * math.pi / 5
        ctx.new_path(); ctx.arc(math.cos(an) * 26, math.sin(an) * 26, 10, 0, 2 * math.pi)
        ctx.set_source_rgb(*OUT); ctx.fill()
    ctx.new_path(); ctx.arc(0, 0, 12, 0, 2 * math.pi); ctx.fill()
    ctx.restore()


def note(ctx, x, y, s, a=1.0):
    ctx.new_path(); ctx.save(); ctx.translate(x, y); ctx.scale(s, s)
    ctx.save(); ctx.scale(1.3, 1); ctx.arc(0, 0, 16, 0, 2 * math.pi); ctx.restore()
    ctx.set_source_rgba(*YEL, a); ctx.fill()
    line(ctx, [(19, 0), (19, -70), (45, -55)], 8, YEL, a)
    ctx.restore()


def faded(ctx, fn, a):
    ctx.push_group(); fn(ctx); ctx.pop_group_to_source(); ctx.paint_with_alpha(a)


def speed_lines(ctx, x, y, dirn=1, a=1.0, seed=1, t=0):
    rnd = random.Random(seed)
    ctx.new_path(); ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    for i in range(6):
        yy = y + rnd.uniform(-380, 120); L = rnd.uniform(110, 230)
        xx = x - dirn * (rnd.uniform(150, 280) + (t * 900 + i * 50) % 120)
        ctx.move_to(xx, yy); ctx.line_to(xx - dirn * L, yy)
    ctx.set_source_rgba(1, 1, 1, 0.55 * a); ctx.set_line_width(9); ctx.stroke()


def puff(ctx, x, y, t, t0, a=1.0):
    d = t - t0
    if 0 <= d < 0.9:
        for i in range(3):
            ctx.new_path(); ctx.arc(x + 40 * i * eo(d / 0.9) + 20, y - 20 * i - 30 * d, 18 + 12 * i, 0, 2 * math.pi)
            ctx.set_source_rgba(1, 1, 1, 0.7 * (1 - d / 0.9) * a); ctx.fill()


def qmark(ctx, x, y, t, i):
    ph = (t * 0.9 + i * 0.33) % 1
    text_out(ctx, "?", x + math.sin(ph * 6 + i) * 25, y - ph * 160, 80 * min(1, ph * 5), WHITE, 1 - ph)


# ------------------------------------------------------------------ scenes
CAPTIONS = [
    (0.0, 3.4, "Was wäre, wenn *alle* *Handys* plötzlich *verschwinden?*"),
    (3.4, 7.2, "Erst: *totale* *Panik!*"),
    (7.2, 11.0, "Bob scrollte… *in* *die* *Luft.*"),
    (11.0, 14.8, "Ohne Navi? *Sofort* *verlaufen.*"),
    (14.8, 18.6, "Und Langeweile. *Sooo* *viel* *Langeweile.*"),
    (18.6, 22.4, "Doch dann sah er zum ersten Mal… *nach* *oben.*"),
    (22.4, 26.6, "Die Menschen *redeten* wieder miteinander."),
    (26.6, 28.6, "Sie lachten. *Echt.*"),
    (28.6, 30.6, 'Nicht nur *"haha"* im Chat.'),
    (30.6, 32.2, "Und als das Handy *zurückkam…*"),
    (32.2, 33.8, "…blieb es in der *Tasche.*"),
]
IMPACTS = [(1.2, 0.4), (1.5, 0.9), (13.0, 1.3), (13.35, 0.5), (26.7, 0.2), (27.35, 0.2), (30.6, 0.5), (32.6, 0.4)]


def crowd_phones(t, panic_t=1.2):
    out = []
    for i, (x, col) in enumerate(((150, LENA), (930, TOM))):
        f = friend(col, x=x, s=0.6, y=FLOOR - 60, arm_r=2.2, head_dy=15, look=(0.5, 0.5), blink=0.5)
        if t >= panic_t + 0.2:
            f.update(arm_r=2.6, arm_l=-2.6, es=1.4, mouth="o", ma=1.3, blink=1, head_dy=0, look=(0, 0))
        out.append(f)
    return out


def sc1(t):
    world, ui = [], []
    Tp = 1.2
    crowd = crowd_phones(t, Tp)
    for f in crowd:
        def dr(c, f=f):
            draw_bob(c, f)
            if t < Tp:
                hx, hy = hand_pos(f)
                phone(c, hx - 10, hy - 30, 0.6)
        world.append(lambda c, dr=dr: faded(c, dr, 0.55))
    p = bob(x=540, arm_r=2.2, head_dy=15, head_rot=0.06 * math.sin(t * 2), look=(0.6, 0.45), blink=0.5,
            mouth="line")
    if t >= 1.45:
        k = eback(prog(t, 1.45, 1.65))
        p.update(es=lerp(1, 1.45, k), mouth="o", ma=lerp(0.6, 1.4, k), blink=1, head_dy=0, head_rot=0, brow=0.4,
                 look=(0.4, -0.2), arm_l=lerp(-0.12, -2.5, k), arm_r=lerp(2.2, 2.6, k))
    elif t >= Tp:
        p.update(look=(0.6, 0.45), blink=1, es=1.05)
    hx, hy = hand_pos(p)
    world.append(lambda c: draw_bob(c, p))
    if t < Tp:
        world.append(lambda c: phone(c, hx - 25, hy - 40, 0.95, -0.15))
        hpx, hpy = head_pos(p)
        world.append(lambda c: glow(c, hpx + 60, hpy + 40, 260, 1.0))
    world.append(lambda c: poof(c, t, Tp, hx - 25, hy - 40, 1.0, 1))
    for f in crowd:
        fx, fy = hand_pos(f)
        world.append(lambda c, fx=fx, fy=fy: poof(c, t, Tp, fx - 10, fy - 30, 0.55, 2))
    return world, ui, dict(z=1.0 + 0.04 * prog(t, 0, 3.4))


def sc2(t):
    u = t - 3.4
    world, ui = [], []
    # background crowd running
    for i, col in enumerate((LENA, TOM, ALI, BLUE)):
        sp = (1 if i % 2 == 0 else -1) * (500 + i * 90)
        x = (i * 330 + u * sp) % 1500 - 200
        f = friend(col, x=x, s=0.55, y=FLOOR - 70, mouth="cry", es=1.3, brow=1.0, arm_l=-2.5 + 0.5 * math.sin(u * 30 + i),
                   arm_r=2.5 + 0.5 * math.sin(u * 30 + i + 1))
        walk(f, u + i, 26, 0.6)
        f["arm_l"] = -2.5 + 0.5 * math.sin(u * 30 + i); f["arm_r"] = 2.5 + 0.5 * math.sin(u * 30 + i + 1)
        world.append(lambda c, f=f: faded(c, lambda cc: draw_bob(cc, f), 0.5))
    if u < 2.0:
        x = 540 + 330 * math.sin(u * math.pi * 1.4)
        vx = math.cos(u * math.pi * 1.4)
        p = bob(x=x, mouth="cry", ma=1.2, es=1.3, brow=1.0, rot=0.15 * vx)
        walk(p, u, 26, 0.6)
        p.update(arm_l=-2.5 + 0.5 * math.sin(u * 32), arm_r=2.5 + 0.5 * math.sin(u * 32 + 1.5), look=(0.8 * vx, 0))
        world.append(lambda c: speed_lines(c, x, FLOOR - 300, 1 if vx > 0 else -1, abs(vx), 5, u))
    else:
        k = u - 2.0
        p = bob(x=540, mouth="wavy", brow=0.9, es=1.15, look=(0.5 * math.sin(k * 6), 0.85),
                arm_l=-0.35 + 0.3 * math.sin(k * 22), arm_r=0.35 - 0.3 * math.sin(k * 22 + 1),
                head_rot=0.15 * math.sin(k * 6), head_dy=10)
        if k > 1.0:
            p.update(look=(0.8 * math.sin(k * 5), 0.95), head_dy=25, mouth="cry", ma=0.8)
    hpx, hpy = head_pos(p)
    world.append(lambda c: draw_bob(c, p))
    world.append(lambda c: sweat(c, hpx, hpy, u, S))
    return world, ui, dict(z=1.0)


def sc3(t):
    u = t - 7.2
    world, ui = [], []
    jx = 7 * math.sin(u * 73) + 4 * math.sin(u * 51)
    blink = 0.15 if (u % 0.7) < 0.07 else 1.0
    scroll = math.sin(u * 11)
    p = bob(x=540 + jx, arm_r=2.0 + 0.12 * scroll, mouth="wavy", brow=0.8, look=(0.75, -0.15), blink=blink,
            es=1.15, sy=1 + 0.012 * math.sin(u * 40))
    if u > 2.4:
        p.update(mouth="grin", ma=0.6, es=1.3, brow=0.9, look=(0.75, -0.25))
    hx, hy = hand_pos(p)
    hpx, hpy = head_pos(p)
    world.append(lambda c: draw_bob(c, p))

    def ghost(c):
        c.save(); c.set_dash([14, 12])
        rrect(c, hx - 70, hy - 120, 84, 156, 16)
        c.set_source_rgba(1, 1, 1, 0.55); c.set_line_width(6); c.stroke(); c.set_dash([]); c.restore()
        for i in range(3):
            yy = hy - 60 - i * 40 - (u * 120 % 40)
            line(c, [(hx + 40, yy), (hx + 40, yy - 25)], 6, WHITE, 0.6)
    world.append(ghost)
    world.append(lambda c: sweat(c, hpx, hpy, u, S, 0.9))
    cam = dict(z=1.0 + 0.15 * eio(u / 3.8), fx=600, fy=900, ax=540, ay=960)
    return world, ui, cam


def sc4(t):
    u = t - 11.0
    world, ui = [], []
    Tb = 13.0
    wob = 0.04 * math.sin((t - Tb) * 30) * math.exp(-(t - Tb) * 4) if t >= Tb else 0
    world.append(lambda c: lamp_post(c, 900, wob))
    if t < Tb:
        x = lerp(130, 710, u / 2.0)
        p = bob(x=x, arm_l=-1.05, arm_r=1.05, look=(0, 0.85), brow=0.6, mouth="wavy", head_rot=0.12 * math.sin(u * 4))
        walk(p, u, 11, 0.3)
        p.update(arm_l=-1.05, arm_r=1.05)
        mx, my = x, FLOOR - 270 * S
        world.append(lambda c: draw_bob(c, p))
        world.append(lambda c: city_map(c, mx, my, 0.05 * math.sin(u * 5), math.sin(u * 9)))
        hpx, hpy = head_pos(p)
        for i in range(3):
            ui.append(lambda c, i=i: qmark(c, hpx - 120 + i * 120, hpy - 220, u, i))
    else:
        p = bob(x=710, arm_l=-1.05, arm_r=1.05)
        butt_fall(p, t, Tb, Tb + 0.35, 710, 600)
        if t >= Tb + 0.35:
            p.update(mouth="wavy", brow=0.5, stars=1, t=t, look=(math.cos(t * 11) * 0.7, math.sin(t * 11) * 0.7))
        world.append(lambda c: draw_bob(c, p))
        d = t - Tb
        mxx = lerp(710, 300, eo(d / 1.2)); myy = FLOOR - 270 * S - 500 * math.sin(math.pi * clamp(d / 1.4)) + 300 * clamp((d - 1.0) / 0.5)
        world.append(lambda c: city_map(c, mxx, min(myy, FLOOR - 20), d * 5, math.sin(d * 12), 0.8))
        ui.append(lambda c: star(c, 850, FLOOR - 740, 50 * (1 - prog(t, Tb, Tb + 0.5)), t * 5, YEL))
        ui.append(lambda c: text_out(c, "BONK!", 760, FLOOR - 820, 110 * eback(prog(t, Tb, Tb + 0.2)) * (1 - prog(t, Tb + 0.9, Tb + 1.1)), YEL))
    return world, ui, dict(z=1.0)


def sc5(t):
    u = t - 14.8
    world, ui = [], []
    world.append(lambda c: wall_clock(c, 830, 720, t, 6 + u * 4))
    droop = 25 * eio(u / 3.0)
    p = bob(x=480, sit=1, head_dy=droop, blink=0.45, mouth="line", look=(0, 0.4), brow=0.3, arm_l=-0.4, arm_r=0.4,
            head_rot=0.08 * math.sin(u * 1.5))
    if 2.8 <= u < 3.6:
        k = math.sin(math.pi * prog(u, 2.8, 3.6))
        p.update(mouth="o", ma=1 + 0.8 * k, blink=lerp(0.45, 0.1, k), head_dy=droop - 25 * k, arm_r=lerp(0.4, 2.4, k))
    hpx, hpy = head_pos(p)
    world.append(lambda c: draw_bob(c, p))
    for ts in (15.5, 16.9):
        world.append(lambda c, ts=ts: puff(c, hpx + 30, hpy + 90 + droop, t, ts))
    # fly
    fx = hpx + math.cos(u * 4) * 230 + math.sin(u * 13) * 20
    fy = hpy - 40 + math.sin(u * 6) * 120
    def fly(c):
        c.new_path(); c.arc(fx, fy, 9, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
        for sg in (-1, 1):
            c.new_path(); c.save(); c.translate(fx + sg * 10, fy - 8); c.scale(1, 0.6 + 0.4 * math.sin(t * 90))
            c.arc(0, 0, 9, 0, 2 * math.pi); c.restore(); c.set_source_rgba(1, 1, 1, 0.8); c.fill()
    world.append(fly)
    post = [lambda c: (c.set_source_rgba(0.02, 0.02, 0.1, 0.3 * prog(u, 0.5, 3.8)), c.paint())]
    return world, ui, dict(z=1.0), post


def sc6(t):
    u = t - 18.6
    world, ui = [], []
    a = eio(prog(u, 0, 0.6))
    world.append(lambda c: night_sky(c, t, a))
    k = eio(prog(u, 0.3, 1.2))
    p = bob(x=480, sit=1, head_dy=lerp(25, -12, k), look=(0.1, lerp(0.4, -0.9, k)), blink=lerp(0.45, 1, k),
            es=lerp(1, 1.25, eback(prog(u, 0.8, 1.2))), mouth="o" if u < 1.8 else "smile", ma=0.8 if u < 1.8 else 0.9,
            brow=None if u > 0.9 else 0.3, arm_l=-0.4, arm_r=0.4)
    if u > 2.4:
        p.update(tears=0.4, tt=u, blush=0.4)
    hpx, hpy = head_pos(p)
    world.append(lambda c: draw_bob(c, p))
    if u > 1.0:
        for i, (dx, dy) in enumerate(((-62, -25), (62, -25))):
            ui.append(lambda c, dx=dx, dy=dy, i=i: sparkle(c, hpx + dx * S + 12, hpy + dy * S - 25 * S - 10,
                                                           14 * (0.6 + 0.4 * math.sin(t * 6 + i)), 0.9))
    cam = dict(z=1.0 + 0.12 * eio(u / 3.8), fx=540, fy=lerp(960, 820, eio(u / 3.8)), ax=540, ay=960)
    return world, ui, cam


def sc7(t):
    u = t - 22.4
    world, ui = [], []
    na = 1 - eio(prog(u, 0, 0.5))
    world.append(lambda c: night_sky(c, t, na))
    k = eio(prog(u, 0.1, 0.6))
    p = bob(x=lerp(480, 380, k), sit=1 - k, mouth="smile", ma=0.8, look=(0.8, 0))
    if 1.4 <= u < 2.6:
        p.update(arm_r=2.7 + 0.35 * math.sin(u * 14), mouth="grin", ma=0.8)
    if u >= 2.6:
        p.update(mouth="grin" if int(u * 4) % 2 == 0 else "smile", ma=0.8, happy=u > 3.4, blush=0.5)
    m = lena(x=lerp(1250, 800, eo(prog(u, 0.2, 1.2))), mirror=True, mouth="smile", ma=0.8, look=(-0.8, 0))
    if u < 1.2:
        walk(m, u, 13, 0.35 * (1 - prog(u, 0.9, 1.2)))
    elif u < 2.2:
        m.update(arm_r=2.7 + 0.35 * math.sin(u * 14), mouth="grin", ma=0.8)
    else:
        m.update(mouth="grin" if int(u * 4 + 1) % 2 == 0 else "smile", ma=0.8, happy=u > 3.4, blush=0.5)
    fa = eo(prog(u, 2.0, 2.8))
    tom = friend(TOM, x=lerp(1250, 950, fa), mirror=True, mouth="smile", ma=0.8, look=(-0.6, 0))
    ali = friend(ALI, x=lerp(-200, 140, fa), mouth="smile", ma=0.8, look=(0.6, 0))
    if u > 2.8:
        tom.update(arm_r=2.6 + 0.3 * math.sin(u * 13)); ali.update(arm_r=2.6 + 0.3 * math.sin(u * 13 + 1))
    if u < 2.8:
        walk(tom, u, 13, 0.3); walk(ali, u, 13, 0.3)
    world += [lambda c: draw_bob(c, tom), lambda c: draw_bob(c, ali), lambda c: draw_bob(c, m), lambda c: draw_bob(c, p)]
    bhx, bhy = head_pos(p); mhx, mhy = head_pos(m)
    bubs = [(1.2, 2.2, mhx - 40, mhy - 270, "Hi!"), (1.6, 2.6, bhx + 40, bhy - 270, "Hey!"),
            (2.6, 3.4, mhx - 60, mhy - 270, "Wie geht's?"), (3.1, 3.9, bhx + 30, bhy - 270, "Super!"),
            (3.6, 4.2, mhx - 30, mhy - 290, "haha"), (3.75, 4.2, bhx + 20, bhy - 290, "haha")]
    for a0, a1, x, y, txt in bubs:
        sc = eback(prog(u, a0, a0 + 0.2)) * (1 - prog(u, a1 - 0.12, a1))
        ui.append(lambda c, x=x, y=y, txt=txt, sc=sc: bubble(c, x, y, txt, sc * 0.9))
    return world, ui, dict(z=1.0)


def sc8(t):
    world, ui = [], []
    if t < 28.0:
        u = t - 26.6
        kicks = [(26.7, 250, 830), (27.35, 830, 250)]
        bx, by, br = 250 + 60, FLOOR - 42, 0
        for tk, x0, x1 in kicks:
            if t >= tk:
                q = prog(t, tk, tk + 0.65)
                bx = lerp(x0 + (60 if x0 < x1 else -60), x1 + (-60 if x0 < x1 else 60), q)
                by = FLOOR - 42 - 380 * math.sin(math.pi * q); br = (t - tk) * 12
        p = bob(x=250, mouth="grin", ma=0.9, happy=True, blush=0.5,
                leg_r=0.9 * math.sin(math.pi * prog(t, 26.6, 26.8)), arm_l=-0.7, arm_r=0.5)
        m = lena(x=830, mirror=True, mouth="grin", ma=0.9, happy=True, blush=0.5,
                 leg_r=0.9 * math.sin(math.pi * prog(t, 27.25, 27.45)), arm_l=-0.5, arm_r=0.7)
        if 27.0 < t < 27.4:
            p.update(happy=False, look=(0.8, -0.2))
        world += [lambda c: draw_bob(c, p), lambda c: draw_bob(c, m), lambda c: ball(c, bx, by, br)]
    elif t < 29.3:
        u = t - 28.0
        bt = u * 9
        figs = [(ALI, 165, 0.85, 0.0), (RED, 410, S, 1.0), (LENA, 680, 1.1, 2.0), (TOM, 925, 0.85, 3.0)]
        for col, x, s, ph in figs:
            yb = abs(math.sin(bt + ph)) * 40
            f = bob(x=x, y=FLOOR - yb, s=s, body=col, mouth="grin", ma=0.8, happy=True,
                    arm_l=-2.5 + 0.5 * math.sin(bt + ph), arm_r=2.5 + 0.5 * math.sin(bt + ph + math.pi),
                    head_rot=0.15 * math.sin(bt + ph), leg_l=0.25 * math.sin(bt + ph), leg_r=-0.25 * math.sin(bt + ph))
            world.append(lambda c, f=f: draw_bob(c, f))
        for i in range(5):
            ph = (u * 0.8 + i / 5) % 1
            ui.append(lambda c, i=i, ph=ph: note(c, 150 + i * 190 + math.sin(ph * 6) * 30, FLOOR - 880 - ph * 300, 1.0, 1 - ph))
    else:
        u = t - 29.3
        k = eio(prog(u, 0, 0.45))
        figs = [(ALI, lerp(165, 270, k), 0.85, 1), (TOM, lerp(925, 820, k), 0.85, -1),
                (RED, lerp(410, 450, k), S, 1), (LENA, lerp(680, 640, k), 1.1, -1)]
        for col, x, s, d in figs:
            f = bob(x=x, s=s, body=col, mouth="grin", ma=0.8, happy=True, blush=0.6,
                    arm_l=lerp(-0.12, -1.9 if d > 0 else -1.0, k), arm_r=lerp(0.12, 1.9 if d < 0 else 1.0, k),
                    rot=0.04 * math.sin(u * 4) * d)
            world.append(lambda c, f=f: draw_bob(c, f))
        ui.append(lambda c: hearts_burst(c, t, 29.7, 540, FLOOR - 900, 12, 51, 400))
    return world, ui, dict(z=1.0)


def sc9(t):
    u = t - 30.6
    world, ui = [], []
    Tp = 30.6
    tom = friend(TOM, x=950, mirror=True, mouth="grin", ma=0.8, happy=True)
    ali = friend(ALI, x=140, mouth="grin", ma=0.8, happy=True)
    m = lena(x=780, mirror=True, mouth="grin", ma=0.8, happy=True)
    p = bob(x=380, arm_r=2.2, mouth="grin", ma=0.8, happy=True)
    if u >= 0.1:
        for f in (tom, ali, m):
            f.update(happy=False, mouth="line", brow=0.6, es=1.15, look=(-0.7 if f["x"] > 380 else 0.7, -0.1))
        p.update(happy=False, mouth="o", ma=0.8, es=1.2, look=(0.7, -0.3), brow=0.3)
    if u >= 0.6:
        p.update(mouth="line", es=1.05, look=(0.7, -0.35), brow=0.5)
    has_phone = u < 1.7
    if u >= 1.4:
        p.update(mouth="smile", ma=0.8, brow=None, look=(0.3, 0))
    if u >= 1.4:
        p.update(arm_r=lerp(2.2, 0.15, eio(prog(u, 1.4, 1.8))))
    if u >= 2.0:
        k = eback(prog(u, 2.0, 2.25))
        p.update(mouth="grin", ma=1.0, happy=True, arm_l=lerp(-0.12, -2.5, k), arm_r=lerp(0.15, 2.5, k), blush=0.6,
                 y=FLOOR - 70 * math.sin(math.pi * prog(u, 2.0, 2.4)))
        for f in (tom, ali, m):
            f.update(mouth="grin", ma=0.9, happy=True, brow=None, arm_l=lerp(-0.12, -2.5, k), arm_r=lerp(0.12, 2.5, k),
                     y=f["y"] - 60 * math.sin(math.pi * prog(u, 2.05, 2.45)))
    hx, hy = hand_pos(p)
    hpx, hpy = head_pos(p)
    world += [lambda c: draw_bob(c, tom), lambda c: draw_bob(c, ali), lambda c: draw_bob(c, m), lambda c: draw_bob(c, p)]
    if has_phone:
        ps = eback(prog(u, 0, 0.25))
        world.append(lambda c: phone(c, hx - 25, hy - 40, 0.95 * max(ps, 0.01), -0.15))
        world.append(lambda c: glow(c, hpx + 60, hpy + 40, 260, ps * (1 - prog(u, 1.4, 1.7))))
    world.append(lambda c: poof(c, t, Tp, hx - 25, hy - 40, 1.0, 9))
    ui.append(lambda c: hearts_burst(c, t, 32.65, 540, FLOOR - 850, 12, 61, 420))
    f = eio(prog(u, 0.25, 0.7)) * (1 - eio(prog(u, 1.6, 2.0)))
    cam = dict(z=1 + 0.5 * f, fx=lerp(540, hpx + 80, f), fy=lerp(960, hpy + 60, f), ax=540, ay=lerp(960, 1050, f))
    return world, ui, cam


def sc10(t):
    u = t - 33.8
    world, ui = [], []
    bt = u * 7
    figs = [(ALI, 165, 0.85, 0.0), (RED, 410, S, 1.0), (LENA, 680, 1.1, 2.0), (TOM, 925, 0.85, 3.0)]
    for col, x, s, ph in figs:
        yb = abs(math.sin(bt + ph)) * 30
        f = bob(x=x, y=FLOOR - yb, s=s, body=col, mouth="grin", ma=0.8, happy=True,
                arm_l=-2.5 + 0.4 * math.sin(bt + ph), arm_r=2.5 + 0.4 * math.sin(bt + ph + math.pi))
        world.append(lambda c, f=f: draw_bob(c, f))
    kq = prog(t, 33.8, 34.1)

    def endcard(c):
        c.set_source_rgba(0.04, 0.04, 0.12, 0.74 * kq); c.paint()
        s1 = max(0.001, eback(prog(t, 33.85, 34.15)))
        text_out(c, "Und du?", 540, 640, 150 * s1, YEL, sw=26)
        s2 = max(0.001, eback(prog(t, 34.3, 34.6)))
        text_out(c, "Könntest du ohne", 540, 820, 76 * s2, WHITE)
        text_out(c, "Handy leben?", 540, 915, 76 * s2, WHITE)
        s3 = max(0.001, eback(prog(t, 36.3, 36.6)))
        text_out(c, "Schreib's in die Kommentare!", 540, 1060, 56 * s3, YEL)
        s4 = max(0.001, eback(prog(t, 36.8, 37.1)))
        pul = 1 + 0.06 * math.sin(max(0, t - 37.1) * 8)
        c.save(); c.translate(540, 1240); c.scale(s4 * pul, s4 * pul)
        rrect(c, -330, -70, 660, 140, 70); fill_out(c, RED, 8)
        heart(c, -262, 6, 0.85, WHITE)
        c.restore()
        text_out(c, "Liken & Folgen", 595, 1265, 66 * s4 * pul, WHITE, sw=10)
    return world, ui, dict(z=1.0), [endcard]


SCENES = [(0, 3.4, sc1), (3.4, 7.2, sc2), (7.2, 11.0, sc3), (11.0, 14.8, sc4), (14.8, 18.6, sc5),
          (18.6, 22.4, sc6), (22.4, 26.6, sc7), (26.6, 30.6, sc8), (30.6, 33.8, sc9), (33.8, 99, sc10)]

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
        os.makedirs("stills3", exist_ok=True)
        for ts in sys.argv[2:]:
            render_png(float(ts), f"stills3/f_{float(ts):05.2f}.png")
    else:
        render_range(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
