#!/usr/bin/env python3
"""Was wäre, wenn jeder über seinem Kopf sehen könnte, wie viele Menschen gerade an ihn denken?"""
import sys, os, math, random, subprocess
import cairo
import bob as B
from bob import (W, H, FPS, FLOOR, S, rgb, clamp, lerp, prog, eo, ei, eio, eback, bob, walk, draw_bob,
                 dust, hearts_burst, sparkle, heart, text_out, rrect, fill_out, line, background, head_pos,
                 wobble, star, bubble, OUT, WHITE, YEL, GOLD, GREEN, GREY, RED, BLUE, PINK, SKIN, TEAR)
from bob3 import hand_pos, faded, note, night_sky, speed_lines
from bob6 import overlay, sign, beams
from bob8 import cloud_rain

LENA = rgb("F5C542"); TOM = rgb("9B6DDB"); ALI = rgb("F28C38"); KEV = rgb("5DBB63")


def fmtn(v):
    return f"{int(v):,}".replace(",", ".")


def badge(ctx, x, y, val, sc=1.0, kind="normal", glow=0.0):
    if sc <= 0.01:
        return
    txt = fmtn(val) if isinstance(val, (int, float)) else val
    col = {"normal": WHITE, "zero": GREY, "gold": GOLD, "love": PINK}[kind]
    ctx.select_font_face("Poppins", cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD); ctx.set_font_size(64)
    e = ctx.text_extents(txt)
    w = max(110, e.width + 60)
    ctx.new_path(); ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc)
    if glow > 0:
        g = cairo.RadialGradient(0, 0, 10, 0, 0, 220)
        g.add_color_stop_rgba(0, *col, 0.6 * glow); g.add_color_stop_rgba(1, *col, 0)
        ctx.arc(0, 0, 220, 0, 2 * math.pi); ctx.set_source(g); ctx.fill()
    rrect(ctx, -w / 2, -48, w, 96, 48); fill_out(ctx, rgb("1b1b30"), 7, col)
    ctx.restore()
    text_out(ctx, txt, x, y + 22 * sc, 64 * sc, col, sw=8)


def badge_over(ctx, p, val, sc=1.0, kind="normal", glow=0.0, dy=0):
    hx, hy = head_pos(p)
    badge(ctx, hx, hy - 260 * p["s"] / S - 40 + dy, val, sc, kind, glow)


def crown(ctx, x, y, s):
    ctx.new_path(); ctx.save(); ctx.translate(x, y); ctx.scale(s, s)
    ctx.move_to(-80, 30); ctx.line_to(-90, -50); ctx.line_to(-40, -10); ctx.line_to(0, -70); ctx.line_to(40, -10)
    ctx.line_to(90, -50); ctx.line_to(80, 30); ctx.close_path(); fill_out(ctx, GOLD, 7)
    ctx.restore()


def beanie(ctx, x, y, s):
    ctx.new_path(); ctx.save(); ctx.translate(x, y); ctx.scale(s, s)
    ctx.arc(0, 0, 150, math.pi, 2 * math.pi); ctx.close_path(); fill_out(ctx, rgb("E63946"), 8)
    rrect(ctx, -160, -20, 320, 50, 20); fill_out(ctx, rgb("F1FAEE"), 7)
    ctx.new_path(); ctx.arc(0, -160, 35, 0, 2 * math.pi); fill_out(ctx, rgb("F1FAEE"), 7)
    ctx.restore()


def trumpet(ctx, x, y):
    ctx.new_path(); ctx.save(); ctx.translate(x, y)
    line(ctx, [(0, 0), (160, -30)], 18, GOLD)
    ctx.move_to(150, -30); ctx.line_to(230, -80); ctx.line_to(240, 30); ctx.close_path(); fill_out(ctx, GOLD, 6)
    ctx.restore()


def bench(ctx, x):
    rrect(ctx, x - 260, FLOOR - 230, 520, 40, 12); fill_out(ctx, rgb("8B5A3C"), 8)
    rrect(ctx, x - 260, FLOOR - 400, 520, 40, 12); fill_out(ctx, rgb("8B5A3C"), 8)
    for dx in (-220, 220):
        line(ctx, [(x + dx, FLOOR - 190), (x + dx, FLOOR)], 18, rgb("4a4a5c"))


def lamp(ctx, x, a=1.0):
    line(ctx, [(x, FLOOR), (x, FLOOR - 1000)], 22, rgb("4a4a6a"))
    g = cairo.RadialGradient(x, FLOOR - 1000, 10, x, FLOOR - 1000, 600)
    g.add_color_stop_rgba(0, 1, 0.9, 0.6, 0.35 * a); g.add_color_stop_rgba(1, 1, 0.9, 0.6, 0)
    ctx.new_path(); ctx.arc(x, FLOOR - 1000, 600, 0, 2 * math.pi); ctx.set_source(g); ctx.fill()
    ctx.new_path(); ctx.arc(x, FLOOR - 1010, 40, 0, 2 * math.pi); fill_out(ctx, rgb("FFE9A0"), 6)


CAPTIONS = [
    (0.0, 4.2, "Was wäre, wenn jeder *über* *seinem* *Kopf* sehen könnte, wie viele *an* *ihn* *denken?*"),
    (4.2, 7.0, "Stars hatten *Millionen.*"),
    (7.0, 10.6, "Verliebte hatten genau eine *Eins…* füreinander."),
    (10.6, 14.2, "Und Bob? *Null.*"),
    (14.2, 17.8, "Jeden Tag. *Null.*"),
    (17.8, 21.4, "Er versteckte die Zahl unter einer *Mütze…*"),
    (21.4, 25.0, "…er machte die *verrücktesten* Sachen…"),
    (25.0, 28.6, "…aber die Zahl blieb bei *Null.*"),
    (28.6, 30.4, "Bis eines Abends…"),
    (30.4, 32.2, "…eine *Eins* erschien."),
    (32.2, 35.6, "Es war *Lena.* Sie hatte die ganze Zeit an ihn gedacht."),
    (35.6, 37.9, "Und jetzt gerade? Denkst *du* an Bob."),
    (37.9, 40.4, "*Folge* *ihm,* damit seine Zahl wächst!"),
]
IMPACTS = [(10.8, 0.3), (23.0, 0.4), (30.75, 0.5), (36.5, 0.4)]


def sc1(t):
    world, ui = [], []
    figs = [(LENA, 170, 0.85, 1, 0.3, "love"), (TOM, 420, 0.85, 3, 0.7, "normal"), (ALI, 900, 0.85, 27, 1.1, "normal")]
    for col, x, s, v, ts, kind in figs:
        f = bob(x=x, s=s, body=col, mouth="smile", ma=0.6, look=(0.3 * math.sin(t * 2 + x), -0.4))
        walk(f, t + x, 10, 0.15)
        world.append(lambda c, f=f: draw_bob(c, f))
        ui.append(lambda c, f=f, v=v, ts=ts, kind=kind: badge_over(c, f, v, eback(prog(t, ts, ts + 0.25)), kind))
    p = bob(x=660, mouth="smile", ma=0.5, look=(0, -0.9))
    if t > 1.9:
        p.update(mouth="o", ma=0.8, es=1.25, brow=0.5)
    world.append(lambda c: draw_bob(c, p))
    ui.append(lambda c: badge_over(c, p, 0, eback(prog(t, 1.6, 1.85)), "zero"))
    return world, ui, dict(z=1.0 + 0.04 * prog(t, 0, 3.4))


def sc2(t):
    u = t - 3.4
    world, ui = [], []
    world.append(lambda c: beams(c, 540, 300, t, 1.0))
    world.append(lambda c: (c.new_path(), rrect(c, 140, FLOOR - 160, 800, 170, 20), fill_out(c, rgb("3a2a5c"), 8)))
    bt = u * 8
    st = bob(x=540, y=FLOOR - 160 - abs(math.sin(bt)) * 30, body=PINK, shades=1, mouth="grin", ma=0.9,
             arm_l=-2.6 + 0.3 * math.sin(bt), arm_r=2.6 - 0.3 * math.sin(bt))
    world.append(lambda c: draw_bob(c, st))
    hx, hy = head_pos(st)
    world.append(lambda c: crown(c, hx, hy - 150 * S - 20, 1.0))
    v = round(1000000 * eo(prog(u, 0.3, 2.0)))
    ui.append(lambda c: badge(c, hx, hy - 420, v, 1.15, "gold", 0.8))
    for i in range(6):
        fx = 80 + i * 185
        f = bob(x=fx, s=0.5, y=FLOOR + 30, body=[LENA, TOM, ALI, BLUE, KEV, RED][i], mouth="grin", ma=0.8, happy=True,
                arm_l=-2.6 + 0.3 * math.sin(u * 10 + i), arm_r=2.6 - 0.3 * math.sin(u * 10 + i))
        world.append(lambda c, f=f: draw_bob(c, f))
    for i in range(6):
        an = u * 2 + i * math.pi / 3
        ui.append(lambda c, an=an: sparkle(c, hx + math.cos(an) * 360, hy - 300 + math.sin(an) * 150, 30))
    return world, ui, dict(z=1.0)


def sc3(t):
    u = t - 7.0
    world, ui = [], []
    k = eio(prog(u, 0.2, 0.8))
    a = bob(x=lerp(250, 380, k), s=1.0, body=TOM, mouth="smile", ma=0.9, look=(0.8, 0), blush=0.8, arm_r=lerp(0.12, 0.8, k))
    b = bob(x=lerp(830, 700, k), s=1.0, body=ALI, mirror=True, bow=True, mouth="smile", ma=0.9, look=(0.8, 0), blush=0.8, arm_r=lerp(0.12, 0.8, k))
    world += [lambda c: draw_bob(c, a), lambda c: draw_bob(c, b)]
    for f, ts in ((a, 0.9), (b, 1.1)):
        ui.append(lambda c, f=f, ts=ts: badge_over(c, f, 1, eback(prog(u, ts, ts + 0.25)) * (1 + 0.08 * math.sin(t * 6)), "love", 0.6))
    ui.append(lambda c: hearts_burst(c, t, 8.4, 540, FLOOR - 750, 12, 7, 300))
    return world, ui, dict(z=1.0)


def sc4(t):
    u = t - 10.6
    world, ui = [], []
    for i, (col, x) in enumerate(((LENA, 120), (TOM, 960))):
        f = bob(x=x + (u * 140 if i else -u * 140), s=0.7, y=FLOOR - 40, body=col, mouth="smile", ma=0.6, mirror=i == 0)
        walk(f, u + i, 10, 0.3)
        world.append(lambda c, f=f: faded(c, lambda cc: draw_bob(cc, f), 0.6))
    p = bob(x=540, mouth="smile", ma=0.5, look=(0, -0.9))
    if u > 0.9:
        p.update(mouth="frown", ma=0.7, brow=0.8, look=(0, -0.9))
    if u > 2.2:
        p.update(head_dy=12, look=(0, 0.6), tears=prog(u, 2.2, 2.6), tt=u)
    world.append(lambda c: draw_bob(c, p))
    ui.append(lambda c: badge_over(c, p, 0, 1.3, "zero"))
    f = eio(prog(u, 0.2, 1.0))
    hx, hy = head_pos(p)
    return world, ui, dict(z=1 + 0.35 * f, fx=lerp(540, hx, f), fy=lerp(960, hy - 120, f), ax=540, ay=lerp(960, 1000, f))


def sc5(t):
    u = t - 14.2
    world, ui = [], []
    day = int(u / 0.9)
    names = ["MONTAG", "DIENSTAG", "MITTWOCH", "DONNERSTAG"]
    nite = 0.5 + 0.5 * math.sin(u * math.pi / 0.9 * 2)
    world.append(lambda c: night_sky(c, t, nite * 0.8, 9e9))
    x = lerp(-150, 1230, (u % 0.9) / 0.9)
    p = bob(x=x, mouth="frown", ma=0.6, brow=0.7, look=(0.6, 0.4), head_dy=10)
    walk(p, u, 11, 0.3)
    world.append(lambda c: draw_bob(c, p))
    ui.append(lambda c: badge_over(c, p, 0, 1.0, "zero"))
    ui.append(lambda c: sign(c, 540, 700, names[min(3, day)], 1.0, WHITE, 460))
    ui.append(lambda c: cloud_rain(c, p["x"], FLOOR - 1050, t, 0.9))
    return world, ui, dict(z=1.0)


def sc6(t):
    u = t - 17.8
    world, ui = [], []
    k = eio(prog(u, 0.4, 1.0))
    p = bob(x=540, mouth="wavy", brow=0.5, look=(0, -0.9), arm_l=lerp(-0.12, -2.8, k * (1 - prog(u, 1.2, 1.5))),
            arm_r=lerp(0.12, 2.8, k * (1 - prog(u, 1.2, 1.5))))
    if u > 1.5:
        p.update(mouth="smile", ma=0.6, brow=None, look=(0, 0))
    if u > 2.3:
        p.update(mouth="o", ma=1.0, es=1.3, brow=0.8, look=(0, -1))
    hx, hy = head_pos(p)
    world.append(lambda c: draw_bob(c, p))
    hy_hat = lerp(hy - 500, hy - 60, k)
    world.append(lambda c: beanie(c, hx, hy_hat, 1.0 * S))
    by = hy - 300 - 40 if u < 2.0 else hy - 300 - 40 - 220 * eback(prog(u, 2.0, 2.3))
    ui.append(lambda c: badge(c, hx, by, 0, 1.2, "zero") if u > 1.95 or u < 0.9 else None)
    if u > 2.3:
        ui.append(lambda c: text_out(c, "PLOPP!", 820, 780, 90 * eback(prog(u, 2.0, 2.2)) * (1 - prog(u, 3.0, 3.2)), YEL))
    return world, ui, dict(z=1.0)


def sc7(t):
    world, ui = [], []
    walkers = []
    for i, (col, x0) in enumerate(((LENA, 1250), (TOM, -200))):
        d = 1 if x0 < 0 else -1
        f = bob(x=x0 + d * (t - 21.4) * 380, s=0.75, y=FLOOR - 30, body=col, mouth="line", mirror=d < 0, look=(0.9 * d, 0))
        walk(f, t, 10, 0.3)
        walkers.append(f)
    for f in walkers:
        world.append(lambda c, f=f: faded(c, lambda cc: draw_bob(cc, f), 0.75))
    if t < 23.2:
        u = t - 21.4
        q = prog(u, 0.4, 1.2)
        p = bob(x=540, y=FLOOR - 400 * math.sin(math.pi * q) - 450 * S * (0 < q < 1), center=0 < q < 1,
                rot=-2 * math.pi * eio(q), mouth="grin", ma=1.0, es=1.3, arm_l=-2.6, arm_r=2.6)
        if not (0 < q < 1):
            p.update(center=False, y=FLOOR)
        world.append(lambda c: draw_bob(c, p))
        if not p["center"]:
            ui.append(lambda c: badge_over(c, p, 0, 1.0, "zero"))
        if u > 1.25:
            ui.append(lambda c: text_out(c, "TADAAA!", 540, 760, 100 * eback(prog(u, 1.25, 1.45)), YEL))
    else:
        u = t - 23.2
        p = bob(x=480, arm_r=1.4, arm_l=-1.2, mouth="o", ma=0.8, es=1.2, head_rot=0.1 * math.sin(u * 10),
                y=FLOOR - abs(math.sin(u * 8)) * 25)
        hx, hy = hand_pos(p)
        world.append(lambda c: draw_bob(c, p))
        hpx, hpy = head_pos(p)
        world.append(lambda c: trumpet(c, hpx + 20, hpy + 90))
        for i in range(4):
            ph = (u * 1.2 + i / 4) % 1
            ui.append(lambda c, i=i, ph=ph: note(c, hpx + 280 + ph * 300, hpy - ph * 300 + math.sin(ph * 8 + i) * 40, 1.0, 1 - ph))
        ui.append(lambda c: badge_over(c, p, 0, 1.0, "zero"))
    return world, ui, dict(z=1.0)


def sc8(t):
    u = t - 25.0
    world, ui = [], []
    world.append(lambda c: night_sky(c, t, 0.9, 25.0))
    world.append(lambda c: lamp(c, 900))
    world.append(lambda c: bench(c, 480))
    p = bob(x=480, sit=1, y=FLOOR - 160, mouth="frown", ma=1.0, brow=1.0, head_dy=18, look=(0, 0.7),
            tears=1.0, tt=u, arm_l=-0.35, arm_r=0.35, sy=1 + 0.02 * math.sin(u * 8))
    world.append(lambda c: draw_bob(c, p))
    ui.append(lambda c: badge_over(c, p, 0, 0.9, "zero", dy=40))
    return world, ui, dict(z=1.0 + 0.12 * eio(u / 3.6), fx=480, fy=1050, ax=540, ay=1050)


def sc9(t):
    u = t - 28.6
    world, ui = [], []
    world.append(lambda c: night_sky(c, t, 0.9, 25.0))
    world.append(lambda c: lamp(c, 900))
    world.append(lambda c: bench(c, 480))
    T1 = 30.75
    p = bob(x=480, sit=1, y=FLOOR - 160, mouth="frown", ma=1.0, brow=1.0, head_dy=18, look=(0, 0.7),
            tears=1.0, tt=u, arm_l=-0.35, arm_r=0.35)
    if t >= T1 + 0.3:
        k = eback(prog(t, T1 + 0.3, T1 + 0.6))
        p.update(head_dy=lerp(18, -10, k), look=(0, -1), es=lerp(1, 1.4, k), mouth="o", ma=0.9, brow=0.3, tears=0.5)
    world.append(lambda c: draw_bob(c, p))
    flick = 1 if (int(u * 12) % 3) else 0
    if t < T1:
        ui.append(lambda c: badge_over(c, p, 0, 0.9, "zero", dy=40) if (u < 1.0 or flick) else None)
    else:
        ui.append(lambda c: badge_over(c, p, 1, 1.0 + 0.4 * eback(prog(t, T1, T1 + 0.3)), "gold", 1.0, dy=40))
        hx, hy = head_pos(p)
        for i in range(6):
            an = i * math.pi / 3 + t
            ui.append(lambda c, an=an: sparkle(c, hx + math.cos(an) * 200, hy - 300 + math.sin(an) * 120, 30))
    f = eio(prog(u, 0, 1.5))
    return world, ui, dict(z=1.0 + 0.3 * f, fx=480, fy=lerp(1050, 820, f), ax=540, ay=1000)


def sc10(t):
    u = t - 32.2
    world, ui = [], []
    world.append(lambda c: night_sky(c, t, 0.9, 25.0))
    world.append(lambda c: lamp(c, 900))
    world.append(lambda c: bench(c, 380))
    p = bob(x=380, sit=1, y=FLOOR - 160, mouth="o", ma=0.8, es=1.3, look=(0.9, 0), tears=0.4, tt=u, arm_l=-0.35, arm_r=0.35)
    m = bob(x=lerp(1250, 800, eo(prog(u, 0, 1.2))), s=1.1, body=LENA, mirror=True, mouth="smile", ma=0.8, blush=0.6, look=(-0.8, 0))
    if u < 1.2:
        walk(m, u, 10, 0.3 * (1 - prog(u, 0.9, 1.2)))
    if u > 1.4:
        p.update(mouth="grin", ma=0.8, happy=True, blush=0.8, tears=0.6)
        m.update(mouth="grin", ma=0.8, happy=True, blush=0.8)
    world += [lambda c: draw_bob(c, p), lambda c: draw_bob(c, m)]
    ui.append(lambda c: badge_over(c, p, 1, 1.0 + 0.08 * math.sin(t * 6), "gold", 0.8, dy=40))
    ui.append(lambda c: badge_over(c, m, 1, eback(prog(u, 1.2, 1.45)) * (1 + 0.08 * math.sin(t * 6)), "love", 0.6))
    ui.append(lambda c: hearts_burst(c, t, 33.8, 600, FLOOR - 800, 12, 17, 350))
    return world, ui, dict(z=1.0)


def sc11(t):
    u = t - 35.6
    world, ui = [], []
    p = bob(x=540, mouth="grin", ma=0.9, es=1.15, look=(0, 0), arm_r=2.7 + 0.35 * math.sin(u * 12), blush=0.5)
    world.append(lambda c: draw_bob(c, p))
    v = 1 if u < 0.6 else round(10 ** (1 + 3 * eio(prog(u, 0.6, 2.2))))
    kind = "gold"
    ui.append(lambda c: badge_over(c, p, v, 1.2 + 0.2 * eo(prog(u, 0.6, 2.2)), kind, 1.0))
    for i in range(8):
        an = i * math.pi / 4 + t
        ui.append(lambda c, an=an: sparkle(c, 540 + math.cos(an) * 400, 900 + math.sin(an) * 300, 30 * (u > 0.8)))
    post = []
    if u > 2.3:
        def cta(c):
            k = eback(prog(u, 2.3, 2.6))
            pul = 1 + 0.06 * math.sin(max(0, u - 2.6) * 8)
            c.save(); c.translate(540, 1620); c.scale(k * pul, k * pul)
            rrect(c, -330, -75, 660, 150, 75); fill_out(c, RED, 8)
            c.restore()
            text_out(c, "+ Folge Bob", 540, 1645, 76 * k * pul, WHITE, sw=10)
        post.append(cta)
    f = eio(prog(u, 0, 2.0))
    return world, ui, dict(z=1.0 + 0.15 * f, fx=540, fy=850, ax=540, ay=960), post


SCENES = [(0, 3.4, sc1), (3.4, 7.0, sc2), (7.0, 10.6, sc3), (10.6, 14.2, sc4), (14.2, 17.8, sc5),
          (17.8, 21.4, sc6), (21.4, 25.0, sc7), (25.0, 28.6, sc8), (28.6, 32.2, sc9), (32.2, 35.6, sc10), (35.6, 99, sc11)]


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
        os.makedirs("stills10", exist_ok=True)
        for ts in sys.argv[2:]:
            render_png(float(ts), f"stills10/f_{float(ts):05.2f}.png")
    else:
        render_range(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
