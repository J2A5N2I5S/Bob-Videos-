#!/usr/bin/env python3
"""Was wäre, wenn wir morgen fliegende Autos hätten?"""
import sys, os, math, random, subprocess
import cairo
import bob as B
from bob import (W, H, FPS, FLOOR, S, rgb, clamp, lerp, prog, eo, ei, eio, eback, bob, walk, draw_bob,
                 dust, hearts_burst, sparkle, heart, text_out, rrect, fill_out, line, background, head_pos,
                 wobble, star, bubble, OUT, WHITE, YEL, GOLD, GREEN, GREY, RED, BLUE, PINK, SKIN, TEAR)

TEAL = rgb("2EC4B6"); LENA = rgb("F5C542"); TOM = rgb("9B6DDB"); ALI = rgb("F28C38"); KEV = rgb("5DBB63")
CAR_COLS = [rgb("FF6B6B"), rgb("FFD166"), rgb("8E7DFF"), rgb("06D6A0"), rgb("F78C6B"), rgb("4CC9F0"), rgb("F15BB5")]
SHIRTS = [BLUE, LENA, TOM, ALI, KEV, PINK, RED]


# ------------------------------------------------------------------ props
def flame(ctx, x, y, L, t, seed=0):
    if L <= 2:
        return
    fl = L * (0.8 + 0.25 * math.sin(t * 47 + seed) + 0.1 * math.sin(t * 91 + seed * 3))
    for w, ln, col in ((34, fl, rgb("FF7A1A")), (20, fl * 0.65, rgb("FFE14D"))):
        ctx.new_path(); ctx.move_to(x - w, y); ctx.curve_to(x - w * 0.6, y + ln * 0.5, x - 5, y + ln * 0.8, x, y + ln)
        ctx.curve_to(x + 5, y + ln * 0.8, x + w * 0.6, y + ln * 0.5, x + w, y); ctx.close_path()
        ctx.set_source_rgb(*col); ctx.fill()


def car(ctx, x, y, s=1.0, rot=0.0, col=TEAL, fly=0.0, t=0.0, drv=None, flame_k=1.0, mirror=False, seed=0, smoke=0.0):
    ctx.new_path(); ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * (-1 if mirror else 1), s)
    if fly > 0:
        for wx in (-160, 160):
            flame(ctx, wx, 88, 110 * fly * flame_k, t, seed + wx)
    if drv is not None:
        d = dict(drv); d.update(x=-5, y=100, s=0.44)
        ctx.save(); ctx.rectangle(-400, -600, 800, 600); ctx.clip()
        draw_bob(ctx, d)
        ctx.restore()
    cab = [(-150, -40), (-108, -165), (98, -165), (168, -40)]
    ctx.move_to(*cab[0])
    for p in cab[1:]:
        ctx.line_to(*p)
    ctx.close_path(); ctx.set_source_rgba(0.7, 0.9, 1.0, 0.22); ctx.fill_preserve()
    ctx.set_source_rgb(*OUT); ctx.set_line_width(10); ctx.stroke()
    line(ctx, [(-90, -140), (-60, -70)], 8, WHITE, 0.6)
    rrect(ctx, -268, -48, 536, 120, 42); fill_out(ctx, col, 9)
    line(ctx, [(-230, 10), (230, 10)], 8, WHITE, 0.55)
    rrect(ctx, 228, -30, 34, 24, 8); fill_out(ctx, rgb("FFF3B0"), 5)
    rrect(ctx, -262, -30, 26, 24, 8); fill_out(ctx, rgb("FF4D4D"), 5)
    for wx in (-160, 160):
        ctx.save(); ctx.translate(wx, 72); ctx.scale(1, max(0.25, 1 - 0.75 * fly))
        ctx.new_path(); ctx.arc(0, 0, 46, 0, 2 * math.pi); fill_out(ctx, rgb("2a2a3a"), 8)
        ctx.new_path(); ctx.arc(0, 0, 18, 0, 2 * math.pi); ctx.set_source_rgb(0.75, 0.75, 0.8); ctx.fill()
        ctx.restore()
    ctx.restore()
    if smoke > 0:
        for i in range(4):
            ph = (t * 1.5 + i / 4) % 1
            ctx.new_path(); ctx.arc(x - 200 * s - ph * 180, y - 40 * s - ph * 120, (25 + ph * 45) * s, 0, 2 * math.pi)
            ctx.set_source_rgba(0.4, 0.4, 0.45, 0.6 * (1 - ph) * smoke); ctx.fill()


BUILD = None


def skyline(ctx, off, base=FLOOR + 10, a=1.0, sc=1.0, seed=3, dark=0.0):
    global BUILD
    rnd = random.Random(seed)
    blds = []
    x = 0
    while x < 2400:
        w = rnd.uniform(150, 240); h = rnd.uniform(500, 1150)
        lit = [(i, j) for i in range(int(w // 50)) for j in range(int(h // 70)) if rnd.random() < 0.35]
        blds.append((x, w, h, rnd.choice([rgb("1a1a38"), rgb("20204a"), rgb("181834")]), lit))
        x += w + rnd.uniform(10, 40)
    total = x
    ctx.push_group()
    for k in (0, 1):
        for bx, w, h, col, lit in blds:
            xx = (bx - off) % total - 200 + k * 0
            for rep in (0, -total, total):
                X = xx + rep
                if X > W + 300 or X + w < -300:
                    continue
                ctx.new_path(); ctx.rectangle(X * sc, base - h * sc, w * sc, h * sc)
                ctx.set_source_rgb(*col); ctx.fill()
                for i, j in lit:
                    ctx.rectangle((X + 18 + i * 50) * sc, base - h * sc + (25 + j * 70) * sc, 24 * sc, 34 * sc)
                ctx.set_source_rgba(1, 0.86, 0.45, 0.85); ctx.fill()
        break
    ctx.pop_group_to_source(); ctx.paint_with_alpha(a)


def clouds(ctx, off, a=1.0, seed=5, ybase=0):
    rnd = random.Random(seed)
    for i in range(7):
        x0 = rnd.uniform(0, 2000); y0 = rnd.uniform(150, 1100) + ybase; s = rnd.uniform(0.7, 1.4)
        x = (x0 - off * rnd.uniform(0.6, 1.0)) % 2000 - 400
        for dx, dy, r in ((0, 0, 70), (70, -30, 85), (150, 0, 65), (75, 20, 70)):
            ctx.new_path(); ctx.arc(x + dx * s, y0 + dy * s, r * s, 0, 2 * math.pi)
            ctx.set_source_rgba(1, 1, 1, 0.16 * a); ctx.fill()


def honk(ctx, t, t0, x, y, txt="HUP!", size=70):
    d = t - t0
    if 0 <= d < 0.8:
        text_out(ctx, txt, x + 10 * math.sin(d * 60), y - 60 * eo(d / 0.8), size * eback(d / 0.2), YEL, 1 - prog(d, 0.55, 0.8))


def house(ctx, x, roof_y):
    ctx.new_path(); ctx.rectangle(x - 330, roof_y, 660, FLOOR - roof_y + 10); fill_out(ctx, rgb("E8D5B7"), 9)
    rrect(ctx, x - 360, roof_y - 30, 720, 45, 12); fill_out(ctx, rgb("B5524A"), 9)
    ctx.new_path(); ctx.rectangle(x + 150, FLOOR - 260, 120, 270); fill_out(ctx, rgb("8B5A3C"), 8)


def parachute(ctx, x, y, s, rot, k):
    if k <= 0:
        return
    ctx.new_path(); ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s)
    R = 330 * k; cy = -560 * (0.4 + 0.6 * k)
    for sg in (-1, 1):
        line(ctx, [(sg * 150, -150), (sg * R, cy)], 5, WHITE, 0.9)
    line(ctx, [(0, -165), (0, cy - R * 0.2)], 5, WHITE, 0.9)
    n = 6
    for i in range(n):
        a0 = math.pi + i * math.pi / n; a1 = a0 + math.pi / n
        ctx.new_path(); ctx.move_to(0, cy); ctx.arc(0, cy, R, a0, a1); ctx.close_path()
        ctx.set_source_rgb(*(RED if i % 2 == 0 else WHITE)); ctx.fill()
    ctx.new_path(); ctx.arc(0, cy, R, math.pi, 2 * math.pi); ctx.close_path()
    ctx.set_source_rgb(*OUT); ctx.set_line_width(9); ctx.stroke()
    ctx.restore()


def tree(ctx, x, s=1.0, sway=0.0):
    ctx.new_path(); ctx.rectangle(x - 22 * s, FLOOR - 330 * s, 44 * s, 340 * s); fill_out(ctx, rgb("7A4E2D"), 8)
    ctx.save(); ctx.translate(x, FLOOR - 330 * s); ctx.rotate(sway)
    for dx, dy, r in ((0, -120, 130), (-100, -40, 100), (100, -40, 100), (0, 10, 110)):
        ctx.new_path(); ctx.arc(dx * s, dy * s, r * s, 0, 2 * math.pi); fill_out(ctx, rgb("3FA35A"), 8)
    ctx.restore()


def park_ground(ctx):
    ctx.new_path(); ctx.rectangle(-600, FLOOR, W + 1200, H); ctx.set_source_rgb(*rgb("2F6B45")); ctx.fill()
    line(ctx, [(-600, FLOOR), (W + 600, FLOOR)], 8, rgb("3FA35A"))


def birds(ctx, t, n=4, seed=2):
    rnd = random.Random(seed)
    for i in range(n):
        x = (rnd.uniform(0, 1400) + t * rnd.uniform(80, 160)) % 1400 - 150; y = rnd.uniform(500, 800)
        fl = 18 * math.sin(t * 12 + i)
        line(ctx, [(x - 30, y - fl), (x, y), (x + 30, y - fl)], 6, OUT)


def bike(ctx, x, y, s, t, spin, wings=0.0, fly=0.0):
    ctx.new_path(); ctx.save(); ctx.translate(x, y); ctx.scale(s, s)
    if fly > 0:
        for wx in (-120, 120):
            flame(ctx, wx, 75, 120 * fly, t, wx)
    for wx in (-120, 120):
        ctx.new_path(); ctx.arc(wx, 0, 75, 0, 2 * math.pi); ctx.set_source_rgb(*OUT); ctx.set_line_width(14); ctx.stroke()
        for k in range(4):
            an = spin + k * math.pi / 4
            line(ctx, [(wx - math.cos(an) * 70, -math.sin(an) * 70), (wx + math.cos(an) * 70, math.sin(an) * 70)], 4, GREY)
    line(ctx, [(-120, 0), (-20, 0), (60, -110), (-60, -110), (-120, 0)], 14, RED)
    line(ctx, [(-20, 0), (-60, -110), (-70, -135)], 14, RED)
    line(ctx, [(60, -110), (120, 0)], 14, RED)
    line(ctx, [(60, -110), (75, -170), (115, -175)], 12, OUT)
    line(ctx, [(-100, -140), (-40, -140)], 18, OUT)
    if wings > 0:
        fl = math.sin(t * 25) * 0.5
        for sg in (-1, 1):
            ctx.save(); ctx.translate(sg * 10 - 10, -100); ctx.rotate(-sg * (0.3 + fl)); ctx.scale(wings * sg, wings)
            ctx.new_path(); ctx.move_to(0, 0); ctx.curve_to(60, -120, 170, -110, 200, -60)
            ctx.curve_to(150, -50, 120, -20, 0, 0); fill_out(ctx, WHITE, 6)
            ctx.restore()
    ctx.restore()


def speed_lines_v(ctx, t, a=1.0):
    rnd = random.Random(9)
    ctx.new_path(); ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    for i in range(14):
        x = rnd.uniform(0, W); L = rnd.uniform(150, 300); y = (rnd.uniform(0, 2200) - t * 2600) % 2200 - 200
        ctx.move_to(x, y); ctx.line_to(x, y + L)
    ctx.set_source_rgba(1, 1, 1, 0.5 * a); ctx.set_line_width(7); ctx.stroke()


def speed_lines_h(ctx, t, a=1.0, seed=4):
    rnd = random.Random(seed)
    ctx.new_path(); ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    for i in range(12):
        y = rnd.uniform(200, 1700); L = rnd.uniform(150, 320); x = (rnd.uniform(0, 1600) - t * 2400) % 1600 - 250
        ctx.move_to(x, y); ctx.line_to(x + L, y)
    ctx.set_source_rgba(1, 1, 1, 0.4 * a); ctx.set_line_width(7); ctx.stroke()


def battery(ctx, x, y, level, blink):
    ctx.new_path(); rrect(ctx, x - 70, y - 35, 140, 70, 12); fill_out(ctx, rgb("1b1b24"), 7)
    rrect(ctx, x + 70, y - 14, 14, 28, 4); ctx.set_source_rgb(*OUT); ctx.fill()
    col = RED if level < 0.25 else GREEN
    if blink:
        rrect(ctx, x - 58, y - 23, max(4, 116 * level), 46, 6); ctx.set_source_rgb(*col); ctx.fill()


def puffs(ctx, t, t0, x, y, sc=1.0):
    d = t - t0
    if d < 0 or d > 0.6:
        return
    for i in range(8):
        an = i * math.pi / 4
        rr = (40 + 110 * eo(d / 0.6)) * sc
        ctx.new_path(); ctx.arc(x + math.cos(an) * rr, y + math.sin(an) * rr * 0.8, (45 - 25 * d / 0.6) * sc, 0, 2 * math.pi)
        ctx.set_source_rgba(1, 1, 1, 0.9 * (1 - d / 0.6)); ctx.fill()


def note(ctx, x, y, s, a=1.0):
    ctx.new_path(); ctx.save(); ctx.translate(x, y); ctx.scale(s, s)
    ctx.save(); ctx.scale(1.3, 1); ctx.arc(0, 0, 16, 0, 2 * math.pi); ctx.restore()
    ctx.set_source_rgba(*YEL, a); ctx.fill()
    line(ctx, [(19, 0), (19, -70), (45, -55)], 8, YEL, a)
    ctx.restore()


def steam(ctx, x, y, t, a=1.0, s=1.0):
    for i in range(4):
        ph = (t * 1.6 + i / 4) % 1
        sg = -1 if i % 2 else 1
        ctx.new_path(); ctx.arc(x + sg * (60 + ph * 30) * s, y - ph * 110 * s, (14 + ph * 20) * s, 0, 2 * math.pi)
        ctx.set_source_rgba(1, 1, 1, 0.75 * (1 - ph) * a); ctx.fill()


# ------------------------------------------------------------------ scenes
CAPTIONS = [
    (0.0, 3.4, "Was wäre, wenn wir *morgen* *fliegende* *Autos* hätten?"),
    (3.4, 7.0, "Erst: der *beste* *Tag* aller Zeiten!"),
    (7.0, 10.6, "Doch dann wollten *alle* fliegen."),
    (10.6, 14.2, "Stau. *Jetzt* *auch* in der Luft."),
    (14.2, 17.8, "Parken? Auf dem Dach vom *Nachbarn.*"),
    (17.8, 19.6, "Und dann… war der *Akku* *leer.*"),
    (19.6, 21.4, "Bob *stürzte* *ab!*"),
    (21.4, 25.0, "Zum Glück: *Fallschirm.*"),
    (25.0, 28.6, "Er landete mitten im *Park…*"),
    (28.6, 32.2, "…und plötzlich war das *Fahrrad* wieder *cool.*"),
    (32.6, 34.6, "Moment… *WAS?!*"),
]
IMPACTS = [(1.0, 0.5), (15.2, 0.7), (19.5, 0.4), (21.5, 1.0), (25.8, 0.5), (32.6, 0.6), (32.95, 0.6), (33.4, 0.8)]


def bobdrv(**kw):
    d = dict(body=RED, arm_l=-0.12, arm_r=0.12); d.update(kw); return bob(**d)


def sc1(t):
    world, ui = [], []
    lift = eio(prog(t, 1.2, 2.6))
    fly = eo(prog(t, 0.9, 1.3))
    cy = FLOOR - 118 - 620 * lift + 6 * math.sin(t * 40) * fly * (1 - lift)
    drv = bobdrv(mouth="grin", ma=0.7, look=(0.7, 0))
    if 0.5 <= t < 1.2:
        drv.update(look=(0.3, 0.8), mouth="smile")
    if t >= 1.2:
        k = eback(prog(t, 1.2, 1.4))
        drv.update(es=lerp(1, 1.4, k), mouth="o", ma=1.3, brow=0.5, look=(0, -0.5))
    if t >= 2.2:
        drv.update(es=1.2, mouth="grin", ma=1.0, brow=-0.2, look=(0.6, 0))
    world.append(lambda c: skyline(c, 0, a=0.5))
    world.append(lambda c: car(c, 540, cy, 1.0, -0.12 * lift, TEAL, fly, t, drv))
    world.append(lambda c: dust(c, t, 1.2, 540, FLOOR, 8, 4))
    # FLY button
    bs = eback(prog(t, 0.5, 0.7)) * (1 - prog(t, 1.2, 1.35))
    press = 0.85 if 0.95 < t < 1.1 else 1.0

    def btn(c):
        if bs <= 0.01:
            return
        c.save(); c.translate(820, FLOOR - 640); c.scale(bs * press, bs * press)
        c.new_path(); c.arc(0, 0, 95, 0, 2 * math.pi); fill_out(c, RED, 10)
        c.restore()
        text_out(c, "FLY", 820, FLOOR - 640 + 24 * bs, 70 * bs * press, WHITE, sw=10)
    ui.append(btn)
    return world, ui, dict(z=1.0 + 0.05 * prog(t, 0, 3.4))


def sc2(t):
    u = t - 3.4
    world, ui = [], []
    off = u * 900
    world.append(lambda c: clouds(c, off * 1.4))
    world.append(lambda c: skyline(c, off, a=0.9))
    loop = prog(u, 1.4, 2.3)
    if 0 < loop < 1:
        an = eio(loop) * 2 * math.pi
        cx = 540 + math.sin(an) * 230; cy = 900 - (1 - math.cos(an)) * 230
        rot = -an
    else:
        cx = 540 + 60 * math.sin(u * 2.5); cy = 900 + 80 * math.sin(u * 3.1); rot = -0.08 * math.cos(u * 3.1)
    drv = bobdrv(mouth="grin", ma=1.0, shades=eo(prog(u, 0.1, 0.4)), brow=-0.2)
    world.append(lambda c: speed_lines_h(c, u, 1.0))
    world.append(lambda c: car(c, cx, cy, 1.0, rot, TEAL, 1.0, t, drv))
    for i in range(3):
        ui.append(lambda c, i=i: hearts_burst(c, t, 3.6 + i * 1.1, cx, cy - 200, 3, 70 + i, 150))
    return world, ui, dict(z=1.0)


def sc3(t):
    u = t - 7.0
    world, ui = [], []
    world.append(lambda c: clouds(c, u * 200))
    world.append(lambda c: skyline(c, 300 + u * 60, a=0.9))
    starts = [(0.2, 180, 720), (0.6, 880, 650), (1.0, 300, 1250), (1.3, 820, 1180), (1.7, 150, 900), (2.0, 930, 880),
              (2.3, 540, 1350)]
    for i, (ts, x, ty) in enumerate(starts):
        k = eo(prog(u, ts, ts + 0.9))
        if u < ts:
            continue
        y = lerp(FLOOR + 300, ty, k)
        dr = bob(body=SHIRTS[i], mouth="grin", ma=0.7, happy=True)
        world.append(lambda c, x=x, y=y, i=i, dr=dr: car(c, x, y, 0.6, 0.05 * math.sin(t * 3 + i), CAR_COLS[i], 1.0, t,
                                                         dr, mirror=i % 2 == 1, seed=i))
        ui.append(lambda c, ts=ts, x=x, y=y: honk(c, t, ts + 0.9, x, y - 150, "HUP!", 60))
    drv = bobdrv(mouth="smile", ma=0.8, look=(0.4, 0.5))
    if u > 1.2:
        drv.update(mouth="o", ma=0.8, es=1.2, brow=0.6, look=(0.5 * math.sin(u * 3), 0.6))
    if u > 2.4:
        drv.update(mouth="frown", ma=0.6, es=1.1, brow=0.8)
    world.append(lambda c: car(c, 540, 860 + 15 * math.sin(u * 3), 0.9, 0, TEAL, 1.0, t, drv))
    return world, ui, dict(z=1.0)


def sc4(t):
    u = t - 10.6
    world, ui = [], []
    world.append(lambda c: skyline(c, 500, a=0.7))
    rows = [720, 1030, 1340]
    i = 0
    honks = []
    for r, yrow in enumerate(rows):
        for j in range(-1, 4):
            x = j * 420 + (r % 2) * 210 - 60 + 8 * math.sin(u * 2 + i)
            if r == 1 and j == 1:
                bx, by = x + 40, yrow
                i += 1
                continue
            dr = bob(body=SHIRTS[i % 7], mouth="frown", ma=0.8, brow=-0.8, rage=0.6, look=(0.7, 0))
            world.append(lambda c, x=x, y=yrow, i=i, dr=dr: car(c, x, y, 0.65, 0, CAR_COLS[i % 7], 1.0, t, dr, seed=i, flame_k=0.6))
            honks.append((x, yrow))
            i += 1
    drv = bobdrv(mouth="frown", ma=1.0, brow=-1.0, rage=eo(prog(u, 0.6, 1.4)), look=(0.8, 0))
    world.append(lambda c: car(c, bx, by, 0.75, 0, TEAL, 1.0, t, drv, flame_k=0.6))
    world.append(lambda c: steam(c, bx - 5, by - 220, u, eo(prog(u, 1.0, 1.4)), 0.75))
    # bird on roof
    def bird_on(c):
        x0, y0 = bx + 60, by - 160
        c.new_path(); c.save(); c.translate(x0, y0); c.scale(1.4, 1); c.arc(0, 0, 28, 0, 2 * math.pi); c.restore()
        fill_out(c, rgb("D9D9E6"), 6)
        c.new_path(); c.arc(x0 + 34, y0 - 22, 18, 0, 2 * math.pi); fill_out(c, rgb("D9D9E6"), 6)
        c.new_path(); c.move_to(x0 + 50, y0 - 24); c.line_to(x0 + 72, y0 - 18); c.line_to(x0 + 50, y0 - 12); c.close_path()
        c.set_source_rgb(*rgb("FF9F1C")); c.fill()
        c.new_path(); c.arc(x0 + 38, y0 - 26, 4, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
    if u > 1.6:
        world.append(bird_on)
    rnd = random.Random(3)
    for k in range(9):
        x, y = honks[rnd.randrange(len(honks))]
        ts = 10.8 + k * 0.38
        ui.append(lambda c, x=x, y=y, ts=ts, k=k: honk(c, t, ts, clamp(x, 120, 960), y - 120, "HUUUP!" if k % 3 == 0 else "HUP!", 62))
    return world, ui, dict(z=1.0 + 0.04 * u)


def sc5(t):
    u = t - 14.2
    world, ui = [], []
    roof = FLOOR - 560
    world.append(lambda c: skyline(c, 800, a=0.5))
    world.append(lambda c: house(c, 540, roof))
    Tl = 15.2
    k = ei(prog(t, 14.2, Tl))
    cy = lerp(200, roof - 30 - 118 * 0.85, k)
    sq = 1 - 0.12 * math.sin(math.pi * prog(t, Tl, Tl + 0.3)) if t >= Tl else 1
    drv = bobdrv(mouth="grin", ma=0.7, look=(0.5, 0.6))
    if t >= Tl + 0.9:
        drv.update(mouth="grin", ma=0.5, look=(0.3, 0.9), brow=0.5, blush=0.7)
    world.append(lambda c: car(c, 520, cy, 0.85, 0, TEAL, 1 - prog(t, Tl, Tl + 0.3), t, drv))
    world.append(lambda c: dust(c, t, Tl, 520, roof - 20, 6, 8))
    # Kevin in window
    wx, wy = 330, FLOOR - 330
    kk = eo(prog(u, 1.4, 1.8))

    def window(c):
        c.new_path(); c.rectangle(wx - 110, wy - 100, 220, 200); fill_out(c, rgb("23234a"), 9)
        c.save(); c.rectangle(wx - 105, wy - 95, 210, 190); c.clip()
        kv = bob(x=wx, y=wy + 360 - 220 * kk, s=0.62, body=KEV, cap=True, mouth="frown", ma=1.0, brow=-1.0,
                 rage=0.6, look=(0.6, -0.8), arm_r=2.7 + 0.35 * math.sin(u * 18), arm_l=-0.3)
        draw_bob(c, kv)
        c.restore()
        line(c, [(wx, wy - 100), (wx, wy + 100)], 7, OUT, 0.0)
    world.append(window)
    sc = eback(prog(u, 1.8, 2.0)) * (1 - prog(u, 3.2, 3.4))
    ui.append(lambda c: bubble(c, wx + 30, wy - 230, "HEY! Mein Dach!", sc * 0.85))
    return world, ui, dict(z=1.0)


def sc6(t):
    world, ui = [], []
    if t < 19.6:
        u = t - 17.8
        world.append(lambda c: clouds(c, u * 400))
        world.append(lambda c: skyline(c, 1000 + u * 400, a=0.9))
        sput = prog(u, 0.8, 1.6)
        fk = 1.0 if u < 0.8 else (0.3 + 0.7 * (math.sin(u * 40) > 0)) * (1 - sput)
        drv = bobdrv(mouth="smile", ma=0.6, look=(0.6, -0.6))
        if u > 0.5:
            drv.update(mouth="o", ma=0.8, es=1.2, brow=0.6, look=(0.4, -0.9))
        if u > 1.3:
            drv.update(mouth="wavy", es=1.3, brow=0.9, look=(0, 0))
        cy = 900 + 10 * math.sin(u * 30) * (u > 0.8)
        world.append(lambda c: car(c, 540, cy, 0.95, 0.03 * math.sin(u * 25) * (u > 0.8), TEAL, 1.0, t, drv,
                                   flame_k=fk, smoke=prog(u, 0.8, 1.2)))
        blink = (u < 0.3) or (int(u * 6) % 2 == 0)
        ui.append(lambda c: battery(c, 540, 560, lerp(0.22, 0.03, prog(u, 0, 1.6)), blink))
    else:
        u = t - 19.6
        off = u * 1600
        world.append(lambda c: skyline(c, 1700, base=FLOOR + 10 - off * 0.0 + 900 - off, a=0.9))
        world.append(lambda c: speed_lines_v(c, u))
        drv = bobdrv(mouth="cry", ma=1.3, es=1.45, brow=1.0, look=(0, -0.6))
        world.append(lambda c: car(c, 540 + 20 * math.sin(u * 20), 900, 0.95, 0.5 * math.sin(u * 4) + u * 0.5, TEAL, 0.0, t, drv))
    return world, ui, dict(z=1.0)


def sc7(t):
    u = t - 21.4
    world, ui = [], []
    off = 1.8 * 1600 + 600 * (1 - math.exp(-u * 1.2)) / 1.2 + u * 80
    world.append(lambda c: skyline(c, 1700, base=FLOOR + 10 + 900 - off, a=0.9))
    open_k = eback(prog(u, 0.1, 0.45))
    sw = 0.12 * math.sin(u * 2.4) * (1 - math.exp(-u * 1.5))
    jerk = -120 * math.sin(math.pi * prog(u, 0.1, 0.35))
    cy = 1250 + jerk
    drv = bobdrv(mouth="cry", ma=1.3, es=1.45, brow=1.0, look=(0, -0.6))
    if u > 0.6:
        drv.update(mouth="o", ma=0.8, es=1.2, brow=0.4, look=(0, -1))
    if u > 1.4:
        drv.update(mouth="smile", ma=0.9, es=1.0, brow=0.6, look=(0.3, 0), tears=0.0)
    if u > 2.2:
        drv.update(mouth="grin", ma=0.6, happy=True, brow=None)
    world.append(lambda c: parachute(c, 540, cy, 0.85, sw, open_k))
    world.append(lambda c: car(c, 540, cy, 0.85, sw, TEAL, 0.0, t, drv))
    world.append(lambda c: puffs(c, t, 21.5, 540, cy - 300, 1.3))
    return world, ui, dict(z=1.0)


def sc8(t):
    u = t - 25.0
    world, ui = [], []
    world.append(park_ground)
    world.append(lambda c: tree(c, 140, 1.1, 0.03 * math.sin(t * 1.5)))
    world.append(lambda c: tree(c, 960, 0.9, 0.03 * math.sin(t * 1.5 + 1)))
    world.append(lambda c: birds(c, t))
    Tl = 25.8
    k = eio(prog(t, 25.0, Tl))
    cy = lerp(700, FLOOR - 105, k)
    world.append(lambda c: parachute(c, 470, cy, 0.85, 0.06 * math.sin(u * 3) * (1 - k), 1 - 0.7 * prog(t, Tl, Tl + 0.6)))
    show_drv = u < 1.4
    drv = bobdrv(mouth="smile", ma=0.8, look=(0.4, 0.3)) if show_drv else None
    world.append(lambda c: car(c, 470, cy, 0.85, 0, TEAL, 0, t, drv))
    world.append(lambda c: dust(c, t, Tl, 470, FLOOR, 6, 5))
    if u >= 1.4:
        kk = eo(prog(u, 1.4, 1.9))
        p = bob(x=lerp(560, 800, kk), y=FLOOR - 120 * math.sin(math.pi * kk), s=1.0, mouth="wavy", brow=0.4, stars=1, t=t,
                look=(math.cos(t * 10) * 0.7, math.sin(t * 10) * 0.7), arm_l=-0.6, arm_r=0.6)
        if u > 2.6:
            p.update(stars=0, mouth="smile", ma=0.9, look=(0, -0.4), brow=None)
        world.append(lambda c: draw_bob(c, p))
    return world, ui, dict(z=1.0)


def sc9(t):
    u = t - 28.6
    world, ui = [], []
    world.append(park_ground)
    world.append(lambda c: tree(c, 140, 1.1, 0.03 * math.sin(t * 1.5)))
    world.append(lambda c: tree(c, 960, 0.9, 0.03 * math.sin(t * 1.5 + 1)))
    for i in range(5):
        x = (i * 260 + u * (140 + i * 30) * (1 if i % 2 else -1)) % 1400 - 150
        world.append(lambda c, x=x, i=i: car(c, x, 300 + (i % 3) * 110, 0.28, 0.05 * math.sin(t * 4 + i),
                                             CAR_COLS[i], 1.0, t, None, mirror=i % 2 == 0, seed=i))
    world.append(lambda c: car(c, 280, FLOOR - 92, 0.75, 0, TEAL, 0, t, None))
    if u < 1.3:
        p = bob(x=800, s=1.0, look=(0.2, -0.9), mouth="frown", ma=0.5, brow=0.6, head_dy=-8)
        if u > 0.7:
            p.update(look=(0.8, 0.4), mouth="o", ma=0.8, es=1.25, brow=0.2, head_dy=0)
        world.append(lambda c: bike(c, 990, FLOOR - 76, 0.8, t, 0))
        world.append(lambda c: draw_bob(c, p))
        if u > 0.75:
            ui.append(lambda c: sparkle(c, 990, FLOOR - 300, 50 * math.sin(math.pi * clamp((u - 0.75) / 0.5))))
    else:
        k = u - 1.3
        bx = lerp(990, 540, eo(prog(k, 0, 0.8)))
        spin = -k * 12
        ph = k * 12
        sy = FLOOR - 76 - 112 * 0.8
        p = bob(x=bx - 10, y=sy + 122 * 1.0, s=1.0, mouth="grin", ma=0.9, happy=True, blush=0.5,
                leg_l=0.6 * math.sin(ph), leg_r=-0.6 * math.sin(ph), arm_l=0.9, arm_r=1.0, rot=0.02 * math.sin(ph))
        world.append(lambda c: bike(c, bx, FLOOR - 76 + 4 * abs(math.sin(ph)), 0.8, t, spin))
        world.append(lambda c: draw_bob(c, p))
        for i in range(4):
            phs = (k * 0.8 + i / 4) % 1
            ui.append(lambda c, i=i, phs=phs: note(c, 220 + i * 210 + math.sin(phs * 6) * 30, FLOOR - 820 - phs * 300, 1.0, 1 - phs))
    return world, ui, dict(z=1.0)


def sc10(t):
    u = t - 32.2
    world, ui = [], []
    world.append(park_ground)
    world.append(lambda c: tree(c, 140, 1.1, 0.03 * math.sin(t * 1.5)))
    world.append(lambda c: tree(c, 960, 0.9, 0.03 * math.sin(t * 1.5 + 1)))
    wings = eback(prog(u, 0.25, 0.5))
    fly = eo(prog(u, 0.5, 0.8))
    lift = eio(prog(u, 0.6, 2.4)) * 520
    by = FLOOR - 76 - lift + 6 * math.sin(t * 40) * fly
    sy = by - 112 * 0.8
    p = bob(x=530, y=sy + 122, s=1.0, mouth="grin", ma=0.9, happy=True, arm_l=0.9, arm_r=1.0)
    if u > 0.3:
        k = eback(prog(u, 0.3, 0.5))
        p.update(happy=False, es=lerp(1, 1.45, k), mouth="o", ma=1.3, brow=0.4, brow_up=10, look=(0, 0.8),
                 leg_l=-0.4 + 0.3 * math.sin(t * 30), leg_r=0.4 - 0.3 * math.sin(t * 30))
    world.append(lambda c: bike(c, 540, by, 0.8, t, -u * 6, wings, fly))
    world.append(lambda c: draw_bob(c, p))
    world.append(lambda c: dust(c, t, 32.75, 540, FLOOR, 7, 6))
    hx, hy = head_pos(p)
    zs = [(32.6, 1.2), (32.95, 1.4), (33.4, 1.6)]
    z = 1.0
    for ti, zz in zs:
        if t >= ti:
            z = lerp(z, zz, eo(prog(t, ti, ti + 0.1)))
    f = prog(z, 1.0, 1.2)
    cam = dict(z=z, fx=lerp(540, hx, f), fy=lerp(960, hy + 260, f), ax=540, ay=lerp(960, 1100, f))
    post = []
    if t >= 34.6:
        kq = prog(t, 34.6, 34.9)

        def endcard(c):
            c.set_source_rgba(0.04, 0.04, 0.12, 0.74 * kq); c.paint()
            s1 = max(0.001, eback(prog(t, 34.65, 34.95)))
            text_out(c, "Würdest du ein", 540, 640, 84 * s1, WHITE)
            text_out(c, "fliegendes Auto", 540, 760, 110 * s1, YEL, sw=22)
            text_out(c, "fahren?", 540, 870, 84 * s1, WHITE)
            s3 = max(0.001, eback(prog(t, 36.5, 36.8)))
            text_out(c, "Schreib's in die Kommentare!", 540, 1020, 56 * s3, YEL)
            s4 = max(0.001, eback(prog(t, 37.0, 37.3)))
            pul = 1 + 0.06 * math.sin(max(0, t - 37.3) * 8)
            c.save(); c.translate(540, 1200); c.scale(s4 * pul, s4 * pul)
            rrect(c, -330, -70, 660, 140, 70); fill_out(c, RED, 8)
            heart(c, -262, 6, 0.85, WHITE)
            c.restore()
            text_out(c, "Liken & Folgen", 595, 1225, 66 * s4 * pul, WHITE, sw=10)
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
        os.makedirs("stills4", exist_ok=True)
        for ts in sys.argv[2:]:
            render_png(float(ts), f"stills4/f_{float(ts):05.2f}.png")
    else:
        render_range(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
