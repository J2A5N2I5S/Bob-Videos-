#!/usr/bin/env python3
"""Bob TikTok: 'Was wäre, wenn du für jeden Sturz 1.000€ bekommst?'"""
import cairo, math, sys, subprocess, random, os

W, H, FPS = 1080, 1920, 30
DUR = 35.0
FLOOR = 1480
S = 1.25


def rgb(h):
    return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))


BG = rgb("262649"); BG2 = rgb("1d1d3a"); FLOORLINE = rgb("33335e")
OUT = rgb("15152a"); SKIN = rgb("F2EEE8"); RED = rgb("E9565F"); BLUE = rgb("4A90E2")
GOLD = rgb("FFC93C"); GOLD2 = rgb("D99A1E"); GREEN = rgb("3DDC84"); YEL = rgb("FFE14D")
PINK = rgb("FF7AA8"); WHITE = (1, 1, 1); GREY = rgb("9a9ab5"); TEAR = rgb("6EC6FF")
BILL = rgb("7BD88F"); BILL2 = rgb("3FA35A")
FONT = "Poppins"


def clamp(x, a=0.0, b=1.0):
    return a if x < a else b if x > b else x


def lerp(a, b, t):
    return a + (b - a) * t


def prog(t, a, b):
    return clamp((t - a) / (b - a))


def eo(t):
    t = clamp(t); return 1 - (1 - t) ** 3


def ei(t):
    t = clamp(t); return t * t


def eio(t):
    t = clamp(t); return t * t * (3 - 2 * t)


def eback(t):
    t = clamp(t); c = 1.9
    return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2


# ---------------------------------------------------------------- primitives
def rrect(ctx, x, y, w, h, r):
    ctx.new_sub_path()
    ctx.arc(x + w - r, y + r, r, -math.pi / 2, 0)
    ctx.arc(x + w - r, y + h - r, r, 0, math.pi / 2)
    ctx.arc(x + r, y + h - r, r, math.pi / 2, math.pi)
    ctx.arc(x + r, y + r, r, math.pi, 1.5 * math.pi)
    ctx.close_path()


def fill_out(ctx, col, lw, outc=OUT):
    ctx.set_source_rgb(*col); ctx.fill_preserve()
    ctx.set_source_rgb(*outc); ctx.set_line_width(lw); ctx.stroke()


def limb(ctx, x1, y1, x2, y2, w, col):
    ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    ctx.move_to(x1, y1); ctx.line_to(x2, y2)
    ctx.set_source_rgb(*OUT); ctx.set_line_width(w + 18); ctx.stroke()
    ctx.move_to(x1, y1); ctx.line_to(x2, y2)
    ctx.set_source_rgb(*col); ctx.set_line_width(w); ctx.stroke()


def line(ctx, pts, w, col=OUT, a=1.0):
    ctx.set_line_cap(cairo.LINE_CAP_ROUND); ctx.set_line_join(cairo.LINE_JOIN_ROUND)
    ctx.move_to(*pts[0])
    for p in pts[1:]:
        ctx.line_to(*p)
    ctx.set_source_rgba(*col, a); ctx.set_line_width(w); ctx.stroke()


def text_out(ctx, txt, x, y, size, col=WHITE, a=1.0, sw=None, align="c"):
    if size <= 1 or a <= 0:
        return
    ctx.select_font_face(FONT, cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD)
    ctx.set_font_size(size)
    ext = ctx.text_extents(txt)
    xx = x - ext.width / 2 - ext.x_bearing if align == "c" else x
    ctx.move_to(xx, y)
    ctx.text_path(txt)
    ctx.set_line_join(cairo.LINE_JOIN_ROUND)
    ctx.set_source_rgba(*OUT, a); ctx.set_line_width(sw if sw else size * 0.2); ctx.stroke_preserve()
    ctx.set_source_rgba(*col, a); ctx.fill()


def star(ctx, x, y, r, rot, col, a=1.0):
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot)
    for i in range(10):
        rr = r if i % 2 == 0 else r * 0.45
        an = i * math.pi / 5 - math.pi / 2
        (ctx.move_to if i == 0 else ctx.line_to)(math.cos(an) * rr, math.sin(an) * rr)
    ctx.close_path(); ctx.set_source_rgba(*col, a); ctx.fill_preserve()
    ctx.set_source_rgba(*OUT, a); ctx.set_line_width(4); ctx.stroke()
    ctx.restore()


def sparkle(ctx, x, y, r, a=1.0):
    ctx.new_path(); ctx.save(); ctx.translate(x, y)
    ctx.move_to(0, -r); ctx.curve_to(0, 0, 0, 0, r, 0); ctx.curve_to(0, 0, 0, 0, 0, r)
    ctx.curve_to(0, 0, 0, 0, -r, 0); ctx.curve_to(0, 0, 0, 0, 0, -r)
    ctx.set_source_rgba(1, 1, 0.85, a); ctx.fill(); ctx.restore()


def heart(ctx, x, y, s, col=PINK, a=1.0):
    ctx.new_path(); ctx.save(); ctx.translate(x, y); ctx.scale(s, s)
    ctx.move_to(0, 30)
    ctx.curve_to(-60, -10, -35, -55, 0, -25)
    ctx.curve_to(35, -55, 60, -10, 0, 30)
    ctx.close_path()
    ctx.set_source_rgba(*col, a); ctx.fill_preserve()
    ctx.set_source_rgba(*OUT, a); ctx.set_line_width(6 / max(s, 0.01) * 0.8); ctx.stroke()
    ctx.restore()


def coin(ctx, x, y, r, spin):
    if r <= 1:
        return
    ctx.new_path()
    ctx.save(); ctx.translate(x, y); ctx.scale(max(0.18, abs(math.cos(spin))), 1)
    ctx.arc(0, 0, r, 0, 2 * math.pi); fill_out(ctx, GOLD, 5)
    ctx.arc(0, 0, r * 0.66, 0, 2 * math.pi); ctx.set_source_rgb(*GOLD2); ctx.set_line_width(3); ctx.stroke()
    ctx.select_font_face(FONT, cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD)
    ctx.set_font_size(r * 1.05); e = ctx.text_extents("€")
    ctx.move_to(-e.width / 2 - e.x_bearing, e.height / 2); ctx.set_source_rgb(*GOLD2); ctx.show_text("€")
    ctx.new_path(); ctx.restore()


def bill(ctx, x, y, ang, sc=1.0):
    ctx.new_path(); ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(sc, sc)
    rrect(ctx, -60, -30, 120, 60, 6); fill_out(ctx, BILL, 4)
    rrect(ctx, -47, -19, 94, 38, 4); ctx.set_source_rgb(*BILL2); ctx.set_line_width(3); ctx.stroke()
    ctx.arc(0, 0, 11, 0, 2 * math.pi); ctx.set_source_rgb(*BILL2); ctx.fill()
    ctx.restore()


def banana(ctx, x, y, rot=0.0):
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot)
    ctx.set_line_join(cairo.LINE_JOIN_ROUND)
    for ang in (-0.9, 0.0, 0.9):
        ctx.save(); ctx.rotate(ang)
        ctx.move_to(-14, 0); ctx.curve_to(-30, -40, -10, -70, 6, -78); ctx.curve_to(10, -50, 18, -20, 14, 0)
        ctx.close_path(); fill_out(ctx, rgb("FFD93B"), 5)
        ctx.restore()
    ctx.save(); ctx.scale(1.6, 0.6); ctx.arc(0, 0, 22, 0, 2 * math.pi); ctx.restore()
    fill_out(ctx, rgb("F2C230"), 5)
    ctx.restore()


# ---------------------------------------------------------------- Bob
def bob(**kw):
    p = dict(x=540, y=FLOOR, s=S, rot=0.0, sx=1.0, sy=1.0, lift=True, center=False,
             body=RED, arm_l=-0.12, arm_r=0.12, leg_l=0.0, leg_r=0.0,
             head_dx=0, head_dy=0, head_rot=0.0,
             look=(0, 0), es=1.0, blink=1.0, happy=False,
             mouth="line", ma=1.0, brow=None, brow_up=0.0,
             tears=0.0, tt=0.0, blush=0.0, shades=0.0, bow=False, mirror=False,
             sit=0.0, stars=0.0, t=0.0)
    p.update(kw)
    return p


def walk(p, t, speed=14, amp=0.38):
    ph = t * speed
    sn = math.sin(ph)
    p.update(leg_l=amp * sn, leg_r=-amp * sn, arm_l=-0.15 - amp * sn, arm_r=0.15 - amp * sn)
    p["y"] = p["y"] - abs(math.sin(ph)) * 16
    return p


def head_pos(p):
    """approx world position of head center (unrotated figures only)"""
    return p["x"], p["y"] - (240 + 300 - p["sit"] * 110) * p["s"] * p["sy"]


def draw_bob(ctx, p):
    ctx.save()
    s = p["s"]; rot = p["rot"]
    if p["center"]:
        ctx.translate(p["x"], p["y"]); ctx.rotate(rot)
        ctx.scale(s * p["sx"], s * p["sy"]); ctx.translate(0, 105)
    else:
        lift = abs(math.sin(rot)) * 150 * s if p["lift"] else 0
        xs = -math.sin(rot) * 330 * s
        ctx.translate(p["x"] + xs, p["y"] - lift); ctx.rotate(rot)
        ctx.scale(s * p["sx"] * (-1 if p["mirror"] else 1), s * p["sy"])
        ctx.translate(0, -240 + p["sit"] * 110)
    ctx.set_line_join(cairo.LINE_JOIN_ROUND)
    sit = p["sit"]
    for hx, a, sg in ((-48, p["leg_l"], -1), (48, p["leg_r"], 1)):
        a = lerp(a, sg * 1.35, sit)
        L = 115
        limb(ctx, hx, 118, hx + math.sin(a) * L, 118 + math.cos(a) * L, 44, SKIN)
    rrect(ctx, -95, -130, 190, 260, 52); fill_out(ctx, p["body"], 9)
    for sx, a in ((-1, p["arm_l"]), (1, p["arm_r"])):
        x0 = sx * 122; y0 = -92; L = 172
        limb(ctx, x0, y0, x0 + math.sin(a) * L, y0 + math.cos(a) * L, 42, SKIN)
    ctx.save()
    ctx.translate(p["head_dx"], -300 + p["head_dy"]); ctx.rotate(p["head_rot"])
    draw_head(ctx, p)
    ctx.restore()
    ctx.restore()


def draw_head(ctx, p):
    R = 150
    ctx.arc(0, 0, R, 0, 2 * math.pi); fill_out(ctx, SKIN, 10)
    if p.get("rage", 0) > 0:
        ctx.arc(0, 0, R - 5, 0, 2 * math.pi); ctx.set_source_rgba(0.95, 0.2, 0.2, 0.38 * p["rage"]); ctx.fill()
    if p.get("cap"):
        ctx.save()
        ctx.arc(0, 0, R, 0, 2 * math.pi); ctx.clip()
        ctx.rectangle(-200, -260, 400, 165); ctx.set_source_rgb(*rgb("2E8B57")); ctx.fill()
        ctx.restore()
        ctx.new_path(); ctx.arc(0, 0, R, math.pi * 1.22, math.pi * 1.78); ctx.set_source_rgb(*OUT); ctx.set_line_width(10); ctx.stroke()
        line(ctx, [(-122, -95), (122, -95)], 10)
        rrect(ctx, 40, -112, 175, 30, 15); fill_out(ctx, rgb("246E45"), 8)
    if p["bow"]:
        ctx.save(); ctx.translate(92, -118); ctx.rotate(0.5)
        for sg in (-1, 1):
            ctx.move_to(0, 0); ctx.line_to(sg * 52, -30); ctx.line_to(sg * 52, 30); ctx.close_path()
            fill_out(ctx, PINK, 6)
        ctx.arc(0, 0, 15, 0, 2 * math.pi); fill_out(ctx, PINK, 6)
        ctx.restore()
    if p["blush"] > 0:
        for bx in (-98, 98):
            ctx.save(); ctx.translate(bx, 62); ctx.scale(1.5, 0.8)
            ctx.arc(0, 0, 22, 0, 2 * math.pi); ctx.restore()
            ctx.set_source_rgba(*PINK, 0.55 * p["blush"]); ctx.fill()
    es = p["es"]
    for ex in (-62, 62):
        ctx.save(); ctx.translate(ex, -15)
        if p["happy"]:
            ctx.set_line_cap(cairo.LINE_CAP_ROUND)
            ctx.arc(0, 22, 40, math.pi * 1.15, math.pi * 1.85)
            ctx.set_source_rgb(*OUT); ctx.set_line_width(15); ctx.stroke()
        else:
            ctx.scale(es, es * max(0.1, p["blink"]))
            ctx.arc(0, 0, 50, 0, 2 * math.pi); fill_out(ctx, WHITE, 14)
            px, py = p["look"]
            if p.get("euro"):
                ctx.select_font_face(FONT, cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD); ctx.set_font_size(62)
                e = ctx.text_extents("€")
                ctx.move_to(px * 12 - e.width / 2 - e.x_bearing, py * 12 + e.height / 2)
                ctx.text_path("€"); ctx.set_source_rgb(*rgb("1E9E4A")); ctx.fill()
            else:
                ctx.arc(px * 24, py * 24, 12.5, 0, 2 * math.pi); ctx.set_source_rgb(*OUT); ctx.fill()
        ctx.restore()
    if p.get("bags", 0) > 0:
        for ex in (-62, 62):
            ctx.new_path(); ctx.arc(ex, 30, 46, math.pi * 0.2, math.pi * 0.8)
            ctx.set_source_rgba(0.45, 0.3, 0.6, 0.8 * p["bags"]); ctx.set_line_width(10); ctx.stroke()
    if p["brow"] is not None:
        b = p["brow"]; up = p["brow_up"] + max(0, es - 1) * 60
        for sg in (-1, 1):
            line(ctx, [(sg * 26, -98 - 22 * b - up), (sg * 98, -98 + 16 * b - up)], 13)
    m = p["mouth"]; a = p["ma"]
    ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    if m == "line":
        line(ctx, [(-42, 80), (42, 80)], 13)
    elif m == "smile":
        ctx.move_to(-55, 68); ctx.curve_to(-25, 68 + 55 * a, 25, 68 + 55 * a, 55, 68)
        ctx.set_source_rgb(*OUT); ctx.set_line_width(13); ctx.stroke()
    elif m == "frown":
        ctx.move_to(-48, 100); ctx.curve_to(-20, 100 - 45 * a, 20, 100 - 45 * a, 48, 100)
        ctx.set_source_rgb(*OUT); ctx.set_line_width(13); ctx.stroke()
    elif m == "grin":
        ctx.save(); ctx.translate(0, 58); ctx.scale(1, a)
        ctx.move_to(-66, 0); ctx.line_to(66, 0); ctx.arc(0, 0, 66, 0, math.pi); ctx.close_path()
        ctx.set_source_rgb(*OUT); ctx.fill_preserve(); ctx.clip()
        ctx.arc(0, 70, 38, 0, 2 * math.pi); ctx.set_source_rgb(*RED); ctx.fill()
        ctx.restore()
    elif m == "o":
        ctx.save(); ctx.translate(0, 88); ctx.scale(22 * a, 30 * a)
        ctx.arc(0, 0, 1, 0, 2 * math.pi); ctx.restore(); ctx.set_source_rgb(*OUT); ctx.fill()
    elif m == "wavy":
        pts = [(-50 + i * 12.5, 84 + (8 if i % 2 else -8)) for i in range(9)]
        line(ctx, pts, 11)
    elif m == "cry":
        ctx.save(); ctx.translate(0, 112); ctx.scale(1, 0.8 * a)
        ctx.arc(0, 0, 46, math.pi, 2 * math.pi); ctx.close_path()
        ctx.set_source_rgb(*OUT); ctx.fill(); ctx.restore()
    if p["tears"] > 0:
        ta = p["tears"]; tt = p["tt"]
        for ex in (-62, 62):
            sg = 1 if ex > 0 else -1
            line(ctx, [(ex + sg * 6, 32), (ex + sg * 14, 120)], 12, TEAR, 0.6 * ta)
            for k in range(3):
                ph = (tt * 1.4 + k / 3) % 1
                yy = 40 + ph * 150
                ctx.save(); ctx.translate(ex + sg * (8 + ph * 14), yy); ctx.scale(1, 1.3)
                ctx.arc(0, 0, 11 * (1 - ph * 0.3), 0, 2 * math.pi); ctx.restore()
                ctx.set_source_rgba(*TEAR, ta * (1 - ph)); ctx.fill()
    if p["shades"] > 0:
        a = p["shades"]
        ctx.save(); ctx.translate(0, -(1 - a) * 300)
        for ex in (-62, 62):
            rrect(ctx, ex - 62, -50, 124, 78, 26)
            ctx.set_source_rgb(0.05, 0.05, 0.08); ctx.fill()
            line(ctx, [(ex - 30, -30), (ex - 5, -30)], 8, WHITE, 0.8)
        line(ctx, [(-10, -25), (10, -25)], 10, (0.05, 0.05, 0.08))
        ctx.restore()
    if p["stars"] > 0:
        for i in range(3):
            an = p["t"] * 6 + i * 2 * math.pi / 3
            star(ctx, math.cos(an) * 150, -175 + math.sin(an) * 35, 26, an, YEL, p["stars"])


# ---------------------------------------------------------------- effects
def coin_burst(ctx, t, t0, x, y, n=10, seed=1, power=1.0):
    dt = t - t0
    if dt < 0 or dt > 1.7:
        return
    rnd = random.Random(seed)
    g = 2600
    for i in range(n):
        vx = rnd.uniform(-620, 620) * power; vy = rnd.uniform(-1350, -750) * power
        sp = rnd.uniform(7, 15); r = rnd.uniform(26, 36)
        fl = FLOOR - r + rnd.uniform(-10, 25)
        # landing time
        disc = vy * vy + 2 * g * (fl - y)
        tl = (-vy + math.sqrt(max(disc, 0))) / g
        d = min(dt, tl)
        px = x + vx * d; py = y + vy * d + 0.5 * g * d * d
        sh = 1 - prog(dt, 1.25, 1.7)
        coin(ctx, px, py, r * sh, sp * d)


def popup(ctx, t, t0, x, y, txt="+1.000€", col=GREEN, size=110, dur=1.15):
    dt = t - t0
    if dt < 0 or dt > dur:
        return
    sc = eback(dt / 0.28)
    yy = y - 170 * eo(dt / dur)
    a = 1 - prog(dt, dur * 0.7, dur)
    text_out(ctx, txt, x, yy, size * sc, col, a)


def dust(ctx, t, t0, x, y, n=6, seed=3):
    dt = t - t0
    if dt < 0 or dt > 0.7:
        return
    rnd = random.Random(seed)
    for i in range(n):
        d = rnd.uniform(-1, 1)
        px = x + d * 260 * eo(dt / 0.7) + d * 60
        r = 30 + 50 * eo(dt / 0.7)
        ctx.arc(px, y - 20 - abs(d) * 30 * eo(dt / 0.5), r, 0, 2 * math.pi)
        ctx.set_source_rgba(0.75, 0.75, 0.85, 0.5 * (1 - dt / 0.7)); ctx.fill()


def hearts_burst(ctx, t, t0, x, y, n=8, seed=9, spread=300):
    dt = t - t0
    if dt < 0 or dt > 2.2:
        return
    rnd = random.Random(seed)
    for i in range(n):
        delay = rnd.uniform(0, 0.4)
        d = dt - delay
        if d < 0:
            continue
        px = x + rnd.uniform(-spread, spread) * eo(d / 1.2) + math.sin(d * 5 + i) * 20
        py = y - rnd.uniform(250, 600) * eo(d / 1.8)
        s = rnd.uniform(0.8, 1.5) * eback(d / 0.3)
        heart(ctx, px, py, s, PINK, 1 - prog(d, 1.3, 1.8))


def bill_rain(ctx, t, t0, n=22, seed=5, a=1.0):
    rnd = random.Random(seed)
    for i in range(n):
        x = rnd.uniform(-40, W + 40); sp = rnd.uniform(450, 800); off = rnd.uniform(0, 2300)
        rs = rnd.uniform(-3, 3); sw = rnd.uniform(20, 60)
        dt = t - t0
        y = (off + dt * sp) % 2300 - 150
        bill(ctx, x + math.sin(dt * 3 + i) * sw, y, rs * dt + i, 0.9)


def rain(ctx, t, a):
    if a <= 0:
        return
    rnd = random.Random(42)
    ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    for i in range(90):
        x = rnd.uniform(-100, W + 100); sp = rnd.uniform(1600, 2300); off = rnd.uniform(0, 2100)
        y = (off + t * sp) % 2100 - 100
        ctx.move_to(x, y); ctx.line_to(x - 18, y + 70)
    ctx.set_source_rgba(0.65, 0.75, 1.0, 0.35 * a); ctx.set_line_width(4); ctx.stroke()


PILE_CACHE = {}


def pile(ctx, cx, base, w, h, seed=7, n=60):
    key = (cx, base, w, h, seed, n)
    if key not in PILE_CACHE:
        rnd = random.Random(seed); items = []
        for i in range(n):
            u = rnd.uniform(-0.92, 0.92)
            top = base - 0.75 * h * (1 - u * u)
            y = top + rnd.uniform(0, 0.85) * (base - top)
            items.append((cx + u * w / 2, y, rnd.uniform(-0.6, 0.6)))
        items.sort(key=lambda q: q[1])
        PILE_CACHE[key] = items
    ctx.move_to(cx - w / 2, base)
    ctx.curve_to(cx - w * 0.33, base - h, cx + w * 0.33, base - h, cx + w / 2, base)
    ctx.close_path(); fill_out(ctx, BILL2, 7)
    for x, y, an in PILE_CACHE[key]:
        bill(ctx, x, y, an, 0.95)
    # coins on top
    rnd = random.Random(seed + 1)
    for i in range(10):
        u = rnd.uniform(-0.7, 0.7)
        coin(ctx, cx + u * w / 2, base - 0.75 * h * (1 - u * u) + rnd.uniform(5, 40), 26, rnd.uniform(0, 1))


def pile_top(cx, base, w, h, x):
    u = (x - cx) / (w / 2)
    return base - 0.75 * h * (1 - u * u)


def bubble(ctx, x, y, txt, sc, a=1.0):
    if sc <= 0.01:
        return
    ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc)
    ctx.select_font_face(FONT, cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD); ctx.set_font_size(64)
    e = ctx.text_extents(txt); w = e.width + 80; h = 120
    rrect(ctx, -w / 2, -h / 2, w, h, 50)
    ctx.move_to(-20, h / 2 - 2); ctx.line_to(30, h / 2 + 50); ctx.line_to(30, h / 2 - 2)
    fill_out(ctx, WHITE, 7)
    rrect(ctx, -w / 2 + 6, -h / 2 + 6, w - 12, h - 12, 44); ctx.set_source_rgb(*WHITE); ctx.fill()
    ctx.move_to(-e.width / 2 - e.x_bearing, 22); ctx.set_source_rgb(*OUT); ctx.show_text(txt)
    ctx.new_path(); ctx.restore()


def fmt(v):
    return f"{int(v):,}".replace(",", ".") + " €"


def counter(ctx, val, pulse=0.0, grey=False, a=1.0, sc=1.0):
    if a <= 0:
        return
    txt = fmt(val)
    ctx.save(); ctx.translate(540, 212); s = sc * (1 + 0.25 * pulse); ctx.scale(s, s)
    ctx.select_font_face(FONT, cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD); ctx.set_font_size(58)
    e = ctx.text_extents(txt); w = e.width + 150; h = 100
    ctx.push_group()
    rrect(ctx, -w / 2, -h / 2, w, h, 50)
    ctx.set_source_rgb(0.08, 0.08, 0.16); ctx.fill_preserve()
    ctx.set_source_rgb(*(GREY if grey else GOLD)); ctx.set_line_width(6); ctx.stroke()
    coin(ctx, -w / 2 + 55, 0, 30, 0)
    ctx.move_to(-w / 2 + 100, 21); ctx.set_source_rgb(*(GREY if grey else YEL)); ctx.show_text(txt); ctx.new_path()
    ctx.pop_group_to_source(); ctx.paint_with_alpha(a)
    ctx.restore()


# ---------------------------------------------------------------- captions
CAPTIONS = [
    (0.0, 3.2, "Was wäre, wenn du für *jeden* *Sturz* *1.000€* bekommst?"),
    (3.2, 5.35, "Bob hat's natürlich *sofort* getestet…"),
    (5.35, 8.0, "…immer. und. immer. *wieder.*"),
    (8.0, 9.6, "Er fiel *überall.*"),
    (9.6, 11.2, "Sogar *vom* *Dach.*"),
    (11.2, 13.0, "Nach einer Woche: *1.000.000€*"),
    (13.0, 15.2, "Dann traf Bob *Mia…*"),
    (15.2, 18.2, "…und merkte: Er kann *nicht* *mehr* *aufhören* zu fallen."),
    (18.2, 19.5, "Mia ging."),
    (19.5, 22.1, "Er hatte jetzt *Millionen*…"),
    (22.1, 25.0, "…aber niemanden, der ihm *aufhilft.*"),
    (25.0, 27.6, "Bis jemand *zurückkam.*"),
    (27.6, 30.5, "Und zum ersten Mal… *fiel* *er* *nicht.*"),
    (31.4, 32.9, "Moment… *WAS?!*"),
]


def draw_caption(ctx, t):
    for a, b, txt in CAPTIONS:
        if a <= t < b:
            break
    else:
        return
    dt = t - a
    sc = lerp(0.75, 1.0, eback(dt / 0.22))
    size = 76
    ctx.select_font_face(FONT, cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD)
    ctx.set_font_size(size)
    words = []
    for wd in txt.split(" "):
        hl = wd.startswith("*") and wd.endswith("*") and len(wd) > 1
        words.append((wd.strip("*"), hl))
    space = ctx.text_extents("a a").x_advance - ctx.text_extents("aa").x_advance
    lines = [[]]; lw = 0; maxw = 920
    for wd, hl in words:
        w = ctx.text_extents(wd).x_advance
        if lines[-1] and lw + space + w > maxw:
            lines.append([]); lw = 0
        lw += (space if lines[-1] else 0) + w
        lines[-1].append((wd, hl, w))
    ctx.save(); ctx.translate(540, 400); ctx.scale(sc, sc)
    lh = 94
    y0 = -(len(lines) - 1) * lh / 2 + 26
    for pass_ in (0, 1):
        for li, ln in enumerate(lines):
            tw = sum(w for _, _, w in ln) + space * (len(ln) - 1)
            x = -tw / 2; y = y0 + li * lh
            for wd, hl, w in ln:
                ctx.move_to(x, y); ctx.text_path(wd)
                if pass_ == 0:
                    ctx.set_source_rgb(*OUT); ctx.set_line_width(16)
                    ctx.set_line_join(cairo.LINE_JOIN_ROUND); ctx.stroke()
                else:
                    ctx.set_source_rgb(*(YEL if hl else WHITE)); ctx.fill()
                x += w + space
    ctx.restore()


# ---------------------------------------------------------------- timeline helpers
def fall_rot(t, t0, t1, target):
    return target * ei(prog(t, t0, t1))


def wobble(t, t0, amp=0.07):
    d = t - t0
    if d < 0:
        return 0
    return amp * math.sin(d * 26) * math.exp(-d * 7)


IMPACTS = []  # (time, strength) for camera


def shake_offset(t):
    sx = sy = 0.0; z = 0.0
    for ti, st in IMPACTS:
        d = t - ti
        if 0 <= d < 0.6:
            e = math.exp(-d * 9)
            sx += st * 26 * e * math.sin(d * 70)
            sy += st * 20 * e * math.cos(d * 63)
            z += st * 0.07 * math.exp(-d * 7)
    return sx, sy, z


def counter_val(t):
    if t < 1.38: return None
    if t < 5.35: return 1000
    if t < 6.35: return 2000
    if t < 7.15: return 3000
    if t < 8.0: return 4000
    if t < 11.6:
        v = 4000 * 250 ** prog(t, 8.0, 11.6)
        return round(v / 1000) * 1000
    if t < 15.5: return 1000000
    if t < 16.9: return 1001000
    if t < 18.0: return 1002000
    return 1003000


COUNT_PULSES = [1.38, 5.35, 6.35, 7.15, 8.3, 8.7, 9.1, 9.4, 10.05, 11.6, 15.5, 16.9, 18.0]


def counter_pulse(t):
    v = 0.0
    for p in COUNT_PULSES:
        d = t - p
        if 0 <= d < 0.35:
            v = max(v, math.sin(d / 0.35 * math.pi) * (2.0 if p == 11.6 else 1.0))
    return v


# ---------------------------------------------------------------- scenes
def scene1(t):
    Ts, Th = 1.0, 1.38
    bx = 560
    world = []
    bn_x = bx + 340 * eo(prog(t, Ts, 1.6)); bn_r = 5 * eo(prog(t, Ts, 1.6))
    world.append(lambda c: banana(c, bn_x, FLOOR - 12, bn_r))
    if t < Ts:
        p = bob(x=lerp(-150, bx - 10, t / Ts), mouth="smile", ma=0.6, look=(0.7, 0.1), brow=0.0)
        walk(p, t)
    elif t < Th:
        u = prog(t, Ts, Th)
        p = bob(x=bx - 10 + 60 * u, rot=fall_rot(t, Ts, Th, -math.pi / 2),
                arm_l=-2.5 + 0.4 * math.sin(t * 40), arm_r=2.5 - 0.4 * math.sin(t * 40),
                leg_l=-0.4, leg_r=0.6, mouth="o", ma=1.3, es=1.3, brow=0.6, look=(0, -0.6))
    else:
        p = bob(x=bx + 50, rot=-math.pi / 2 + wobble(t, Th, 0.1),
                arm_l=-1.3, arm_r=1.4, leg_r=0.2, mouth="wavy", brow=0.5,
                look=(math.cos(t * 11) * 0.7, math.sin(t * 11) * 0.7), stars=1.0, t=t)
    world.append(lambda c: draw_bob(c, p))
    world.append(lambda c: coin_burst(c, t, Th, bx + 50, FLOOR - 200, 12, 11))
    world.append(lambda c: dust(c, t, Th, bx + 50, FLOOR))
    ui = [lambda c: popup(c, t, Th, 540, FLOOR - 620, size=130)]
    cam = dict(z=1.0 + 0.05 * prog(t, 0, 3.2))
    return world, ui, cam


S2_IMPACTS = [5.35, 6.35, 7.15]


def scene2(t):
    u = t - 3.2
    fx = 610
    world = []
    rnd = random.Random(21)
    floor_coins = [(fx + 150 + rnd.uniform(0, 300), FLOOR - 26, rnd.uniform(0, 1)) for _ in range(7)]
    world.append(lambda c: [coin(c, x, y, 28, sp) for x, y, sp in floor_coins])
    p = bob(x=fx, look=(0.7, 0.6))
    if u < 0.5:
        p.update(rot=-math.pi / 2 * (1 - eio(u / 0.5)), mouth="wavy", brow=0.4)
    elif u < 1.5:
        k = eback(prog(u, 0.9, 1.15))
        p.update(es=lerp(1.0, 1.32, k), brow=-0.1 if u > 0.9 else 0.3,
                 mouth="grin" if u > 1.15 else ("o" if u > 0.9 else "line"), ma=1.0,
                 look=(0.75, 0.65) if u < 1.15 else (0.2, 0.2))
        if u > 1.15:
            a = eback(prog(u, 1.15, 1.35))
            p.update(arm_l=lerp(-0.12, -2.7, a), arm_r=lerp(0.12, 2.7, a), happy=False)
    elif u < 1.62:
        k = math.sin(prog(u, 1.5, 1.62) * math.pi)
        p.update(sy=1 - 0.15 * k, sx=1 + 0.1 * k, mouth="grin", arm_l=-2.7, arm_r=2.7, es=1.2)
    elif u < 2.15:
        q = prog(u, 1.62, 2.15)
        p.update(y=FLOOR - 320 * math.sin(math.pi * q),
                 rot=math.pi / 2 * ei(prog(u, 1.8, 2.15)), mouth="grin", happy=True,
                 arm_l=-2.6, arm_r=2.6, leg_l=-0.3, leg_r=0.3)
    else:
        # sequence of falls
        def state(u):
            if u < 2.5: return math.pi / 2 + wobble(u, 2.15), "lie"
            if u < 2.75: return math.pi / 2 * (1 - eio(prog(u, 2.5, 2.75))), "up"
            if u < 2.8: return 0.0, "stand"
            if u < 3.15: return -math.pi / 2 * ei(prog(u, 2.8, 3.15)), "fall"
            if u < 3.35: return -math.pi / 2 + wobble(u, 3.15), "lie"
            if u < 3.6: return -math.pi / 2 * (1 - eio(prog(u, 3.35, 3.6))), "up"
            if u < 3.65: return 0.0, "stand"
            if u < 3.95: return math.pi / 2 * ei(prog(u, 3.65, 3.95)), "fall"
            return math.pi / 2 + wobble(u, 3.95) + 0.025 * math.sin(u * 30), "giggle"
        r, st = state(u)
        p.update(rot=r, mouth="grin", happy=st in ("lie", "giggle", "fall"), ma=1.0,
                 arm_l=-2.4 if st != "stand" else -2.7, arm_r=2.4 if st != "stand" else 2.7,
                 brow=-0.1, blush=0.6 if st == "giggle" else 0)
    world.append(lambda c: draw_bob(c, p))
    ui = []
    for i, ti in enumerate(S2_IMPACTS):
        cx = fx + (60 if i != 1 else -60)
        world.append(lambda c, ti=ti, cx=cx, i=i: coin_burst(c, t, ti, cx, FLOOR - 150, 10, 30 + i))
        world.append(lambda c, ti=ti, cx=cx: dust(c, t, ti, cx, FLOOR))
        ui.append(lambda c, ti=ti, cx=cx: popup(c, t, ti, 540, FLOOR - 560))
    if 0.9 <= u < 1.6:
        k = prog(u, 0.9, 1.6)
        for j, (dx, dy) in enumerate(((-150, -330), (150, -360), (0, -440))):
            hx, hy = fx + dx, FLOOR - 675 + dy + 300
            ui.append(lambda c, hx=hx, hy=hy, j=j: sparkle(c, hx, hy, 40 * math.sin(math.pi * clamp(k * 1.4 - j * 0.15)), 1))
    return world, ui, dict(z=1.04)


def scene3(t):
    world = []; ui = []
    if t < 9.6:
        u = t - 8.0
        x = lerp(-250, 1330, u / 1.6)
        p = bob(x=x, y=FLOOR - 330 * S - abs(math.sin(u * 9)) * 40, center=True, rot=u / 1.6 * 4 * math.pi,
                mouth="grin", happy=True, arm_l=-1.6, arm_r=1.6, leg_l=-0.5, leg_r=0.5)
        world.append(lambda c: draw_bob(c, p))
        for i, ti in enumerate((8.3, 8.7, 9.1, 9.4)):
            bx = lerp(-250, 1330, (ti - 8.0) / 1.6)
            world.append(lambda c, ti=ti, bx=bx, i=i: coin_burst(c, t, ti, bx, FLOOR - 200, 7, 50 + i, 0.8))
            ui.append(lambda c, ti=ti, bx=bx: popup(c, t, ti, clamp(bx, 220, 860), FLOOR - 640, size=95, dur=0.9))
        cam = dict(z=1.0)
    elif t < 11.2:
        u = t - 9.6
        Tl = 10.05
        if t < Tl:
            yy = lerp(-700, FLOOR, ei(prog(t, 9.6, Tl)))
            p = bob(x=540, y=yy, arm_l=-2.4 + 0.6 * math.sin(t * 45), arm_r=2.4 + 0.6 * math.sin(t * 45 + 1),
                    leg_l=-0.4 + 0.3 * math.sin(t * 40), leg_r=0.4 - 0.3 * math.sin(t * 40),
                    mouth="o", ma=1.5, es=1.35, brow=0.8, look=(0, 0.9))
        else:
            k = eback(prog(t, Tl, Tl + 0.4))
            p = bob(x=540, sy=lerp(0.5, 1.0, k), sx=lerp(1.35, 1.0, k), mouth="wavy", brow=0.4,
                    look=(math.cos(t * 12) * 0.7, math.sin(t * 12) * 0.7), stars=1.0 if t > Tl + 0.2 else 0, t=t,
                    arm_l=-0.6, arm_r=0.6)
        world.append(lambda c: dust(c, t, Tl, 540, FLOOR, 8))
        world.append(lambda c: draw_bob(c, p))
        world.append(lambda c: coin_burst(c, t, Tl, 540, FLOOR - 250, 18, 70, 1.25))
        ui.append(lambda c: popup(c, t, Tl, 540, FLOOR - 640, size=150))
        cam = dict(z=1.0)
    else:
        u = t - 11.2
        world.append(lambda c: bill_rain(c, t, 11.2, 18, 5))
        world.append(lambda c: pile(c, 540, FLOOR + 10, 1000, 360, 7, 70))
        top = pile_top(540, FLOOR + 10, 1000, 360, 540) + 25
        bt = u * 8
        p = bob(x=540, s=0.95, y=top - abs(math.sin(bt)) * 35, shades=eo(prog(u, 0.0, 0.3)), mouth="grin",
                arm_l=-2.6 + 0.45 * math.sin(bt), arm_r=2.6 + 0.45 * math.sin(bt + math.pi),
                head_rot=0.12 * math.sin(bt), leg_l=0.15 * math.sin(bt), leg_r=-0.15 * math.sin(bt), brow=-0.2)
        world.append(lambda c: draw_bob(c, p))
        world.append(lambda c: bill_rain(c, t, 11.2, 10, 6))
        if t > 11.6:
            k = prog(t, 11.6, 13.0)
            for j in range(6):
                an = j * math.pi / 3 + t
                ui.append(lambda c, an=an, k=k: sparkle(c, 540 + math.cos(an) * 330, 212 + math.sin(an) * 90,
                                                        30 * math.sin(math.pi * clamp(k * 3 % 1)), 1))
        cam = dict(z=1.0 + 0.05 * u)
    return world, ui, cam


def scene4(t):
    u = t - 13.0
    world = []; ui = []
    # Mia
    if u < 1.1:
        m = bob(x=lerp(1250, 850, eo(u / 1.1)), s=1.15, body=BLUE, bow=True, mirror=True, mouth="smile", ma=0.7,
                look=(-0.8, 0), brow=0.0)
        walk(m, u, amp=0.35 * (1 - prog(u, 0.8, 1.1)))
    elif u < 5.3:
        m = bob(x=850, s=1.15, body=BLUE, bow=True, mirror=True, look=(0.6, 0.3), brow=0.0)
        if u < 2.5:
            m.update(mouth="grin", ma=0.8, arm_r=2.7 + 0.35 * math.sin(u * 14) if u < 2.3 else 0.12, look=(0.8, 0))
        elif u < 3.9:
            m.update(mouth="o", ma=1.0, es=1.2, brow=0.5, look=(0.7, 0.6))
        elif u < 5.0:
            m.update(mouth="frown", ma=0.6, brow=0.9, look=(0.7, 0.6))
        else:
            m.update(mouth="frown", ma=1.0, brow=1.0, look=(-0.6, 0.3), head_dy=10)
    else:
        m = bob(x=lerp(850, 1400, ei(prog(u, 5.3, 6.5))), s=1.15, body=BLUE, bow=True, mirror=False,
                mouth="frown", ma=1.0, brow=1.0, look=(0.8, 0.3), head_dy=10)
        walk(m, u, speed=11, amp=0.3)
    world.append(lambda c: draw_bob(c, m))
    hx, hy = head_pos(dict(x=850, y=FLOOR, s=1.15, sy=1, sit=0))
    sc = eback(prog(u, 1.1, 1.35)) * (1 - prog(u, 2.3, 2.45))
    ui.append(lambda c: bubble(c, hx - 60, hy - 270, "Hey Bob!", sc))
    # Bob
    falls = [(2.2, 2.5, 330, 380), (3.6, 3.9, 380, 430), (4.7, 5.0, 430, 470)]
    ups = [(2.9, 3.3), (4.2, 4.5)]
    p = bob(x=330, mouth="smile", ma=0.8, look=(0.8, 0), brow=0.0)
    if u < 2.0:
        if u > 1.2:
            p.update(es=lerp(1, 1.2, eback(prog(u, 1.2, 1.4))), mouth="grin", blush=prog(u, 1.2, 1.5), ma=0.8)
    else:
        rot = 0.0; x = 330; st = "stand"
        for i, (a, b, x0, x1) in enumerate(falls):
            if u >= a - 0.2:
                x = lerp(x0, x1, eio(prog(u, a - 0.2, a)))
                if u >= a:
                    rot = math.pi / 2 * ei(prog(u, a, b)) + (wobble(u, b) if u >= b else 0)
                    st = "fall" if u < b else "lie"
                    if i < 2 and u >= ups[i][0]:
                        rot = math.pi / 2 * (1 - eio(prog(u, *ups[i])))
                        st = "up" if u < ups[i][1] else "stand"
        p.update(x=x, rot=rot)
        lvl = sum(1 for a, b, _, _ in falls if u >= b)
        if st in ("fall",):
            p.update(mouth="o", ma=1.2, es=1.25, brow=0.7, arm_l=-2.3, arm_r=2.3, look=(0, -0.6))
        elif st == "lie" and lvl < 3:
            p.update(mouth="wavy", brow=0.6, look=(0, -0.5), arm_l=-1.2, arm_r=1.2)
        elif lvl >= 3:
            reach = eo(prog(u, 5.3, 5.8))
            p.update(mouth="frown" if u < 5.6 else "cry", ma=1.0, brow=1.0, look=(0.1, -0.9),
                     arm_r=lerp(1.2, 2.95, reach), arm_l=-1.0, tears=prog(u, 5.6, 6.0), tt=u)
        else:
            p.update(mouth="wavy" if lvl else "smile", brow=0.5 if lvl else 0.0, look=(0.8, 0.1),
                     leg_r=0.35 * math.sin(prog(u, 3.4, 3.6) * math.pi) if 3.3 < u < 3.6 else 0)
    world.append(lambda c: draw_bob(c, p))
    for i, (a, b, x0, x1) in enumerate(falls):
        ui.append(lambda c, b=b, x1=x1: popup(c, t, 13.0 + b, 170, FLOOR - 280, col=GREY, size=80, dur=0.9))
        world.append(lambda c, b=b, x1=x1: dust(c, t, 13.0 + b, x1, FLOOR, 5))
    if 1.4 <= u < 3.0:
        ui.append(lambda c: hearts_burst(c, t, 14.4, 330, FLOOR - 820, 3, 4, 120))
    return world, ui, dict(z=1.0)


def sad_overlay(ctx, a):
    if a > 0:
        ctx.set_source_rgba(0.03, 0.03, 0.10, a); ctx.paint()


def scene5(t):
    u = t - 19.5
    world = []
    world.append(lambda c: pile(c, 200, FLOOR + 10, 460, 240, 8, 22))
    p = bob(x=560, sit=1.0, head_dy=12, look=(0.1, 0.75), mouth="cry" if (u % 2.6) < 1.6 else "frown", ma=1.0,
            brow=1.0, tears=1.0, tt=u, sy=1 + 0.02 * math.sin(u * 9), arm_l=-0.35, arm_r=0.35)
    world.append(lambda c: draw_bob(c, p))
    z = 1.0 + 0.3 * eio(u / 5.5)
    cam = dict(z=z, fx=560, fy=lerp(960, 900, eio(u / 5.5)), ax=540, ay=lerp(960, 1000, eio(u / 5.5)))
    post = [lambda c: sad_overlay(c, 0.45), lambda c: rain(c, t, 1.0)]
    return world, [], cam, post


def scene6(t):
    u = t - 25.0
    world = []; ui = []
    dark = 0.45 * (1 - eio(prog(u, 2.2, 3.6)))
    bxp = 470
    world.append(lambda c: pile(c, 130, FLOOR + 10, 460, 240, 8, 22))
    # Mia
    if u < 1.4:
        m = bob(x=lerp(1300, 860, eo(u / 1.4)), s=1.15, body=BLUE, bow=True, mirror=True, mouth="smile", ma=0.4,
                brow=0.5, look=(0.6, 0.5))
        walk(m, u, amp=0.35 * (1 - prog(u, 1.1, 1.4)))
    else:
        reach = eo(prog(u, 1.4, 1.8))
        m = bob(x=860, s=1.15, body=BLUE, bow=True, mirror=True, mouth="smile", ma=0.7, brow=0.3,
                look=(0.6, 0.6) if u < 2.7 else (0.6, 0.1), arm_r=lerp(0.12, 1.75, reach))
        if 2.1 <= u < 2.7:
            m.update(arm_r=lerp(1.75, 1.2, eio(prog(u, 2.1, 2.7))), rot=-0.08 * math.sin(prog(u, 2.1, 2.7) * math.pi))
        if u >= 2.7:
            m.update(arm_r=lerp(1.2, 0.12, eio(prog(u, 2.7, 3.0))))
        if u >= 3.4:
            m.update(mouth="grin", ma=0.8, happy=True, brow=None, blush=0.7)
        if u >= 3.8:
            m.update(x=lerp(860, 720, eio(prog(u, 3.8, 4.4))), arm_r=lerp(0.12, 2.0, eio(prog(u, 3.8, 4.4))),
                     arm_l=lerp(-0.12, -0.5, eio(prog(u, 3.8, 4.4))),
                     rot=-0.05 * math.sin((u - 4.4) * 3) if u > 4.4 else 0)
    # Bob
    p = bob(x=bxp, sit=1.0, tears=lerp(1.0, 0.0, prog(u, 2.0, 3.0)), tt=u, brow=1.0, mouth="frown",
            look=(0.1, 0.75), head_dy=12, arm_l=-0.35, arm_r=0.35)
    if u >= 1.0:
        p.update(head_dy=lerp(12, 0, eo(prog(u, 1.0, 1.3))), look=(0.7, -0.45), es=lerp(1, 1.18, eback(prog(u, 1.0, 1.3))),
                 mouth="o", ma=0.8, brow=0.6)
    if u >= 1.8:
        p.update(arm_r=lerp(0.35, 1.9, eo(prog(u, 1.8, 2.1))))
    if u >= 2.1:
        k = eio(prog(u, 2.1, 2.7))
        p.update(sit=1 - k, arm_r=lerp(1.9, 1.3, k), x=lerp(bxp, bxp + 30, k))
    if u >= 2.7:
        k = prog(u, 3.0, 3.3)
        p.update(arm_r=lerp(1.3, 0.12, eio(prog(u, 2.7, 2.95))), look=(0.1, 0.85), mouth="wavy", brow=0.6,
                 x=lerp(bxp + 30, bxp + 80, eio(k)), leg_r=0.45 * math.sin(k * math.pi), es=1.0)
    if u >= 3.4:
        p.update(mouth="grin", ma=1.0, happy=True, brow=None, blush=0.8, tears=0.7, tt=u, look=(0, 0),
                 arm_l=lerp(-0.12, -2.6, eback(prog(u, 3.4, 3.65))), arm_r=lerp(0.12, 2.6, eback(prog(u, 3.4, 3.65))),
                 y=FLOOR - 60 * math.sin(math.pi * prog(u, 3.4, 3.75)))
    if u >= 3.8:
        k = eio(prog(u, 3.8, 4.4))
        p.update(x=lerp(bxp + 80, 560, k), arm_l=lerp(-2.6, -0.5, k), arm_r=lerp(2.6, 2.0, k), tears=0.4,
                 rot=0.05 * math.sin((u - 4.4) * 3) if u > 4.4 else 0)
    world.append(lambda c: draw_bob(c, p))
    if u >= 3.8:  # draw Mia in front for the hug
        world.append(lambda c: draw_bob(c, m))
    else:
        world.insert(1, lambda c: draw_bob(c, m))
    ui.append(lambda c: hearts_burst(c, t, 29.25, 630, FLOOR - 750, 10, 12, 330))
    if 1.85 <= u < 2.4:
        ui.append(lambda c: sparkle(c, 640, FLOOR - 560, 50 * math.sin(math.pi * prog(u, 1.85, 2.4))))
    post = [lambda c: sad_overlay(c, dark), lambda c: rain(c, t, dark / 0.45)]
    return world, ui, dict(z=1.0), post


def scene7(t):
    u = t - 30.5
    world = []; ui = []
    Ts, Th = 30.95, 31.3
    bn = 760 + 260 * eo(prog(t, Ts, Th + 0.3))
    world.append(lambda c: banana(c, bn, FLOOR - 12, 5 * eo(prog(t, Ts, Th + 0.3))))
    if t < Ts:
        mx = lerp(700, 735, eio(prog(t, 30.75, 30.95)))
        m = bob(x=mx, s=1.15, body=BLUE, bow=True, mirror=True, mouth="grin", ma=0.7, happy=True, blush=0.6)
    elif t < Th:
        q = prog(t, Ts, Th)
        m = bob(x=735 + 30 * q, y=FLOOR - 160 * math.sin(math.pi * q), s=1.15, body=BLUE, bow=True, mirror=True,
                rot=0.45 * math.sin(math.pi * q), sit=eio(q), mouth="o", ma=1.2, es=1.3, brow=0.6,
                arm_l=-2.5, arm_r=2.5)
    else:
        k = eback(prog(t, Th, Th + 0.35))
        m = bob(x=765, s=1.15, body=BLUE, bow=True, mirror=True, sit=1.0, sy=lerp(0.75, 1.0, k), sx=lerp(1.2, 1.0, k),
                mouth="wavy", brow=0.5, look=(math.cos(t * 11) * 0.7, math.sin(t * 11) * 0.7), stars=1, t=t,
                arm_l=-0.9, arm_r=0.9)
    world.append(lambda c: draw_bob(c, m))
    p = bob(x=400, mouth="grin", ma=0.8, happy=True, blush=0.6)
    if t >= 31.35:
        k = eback(prog(t, 31.35, 31.55))
        p.update(happy=False, es=lerp(1.0, 1.45, k), mouth="o", ma=lerp(0.6, 1.4, k), brow=0.2, brow_up=10,
                 look=(0.85, 0.35), arm_l=lerp(-0.12, -2.3, k), arm_r=lerp(0.12, 2.3, k), blush=0)
    world.append(lambda c: draw_bob(c, p))
    world.append(lambda c: coin_burst(c, t, Th, 765, FLOOR - 250, 12, 91))
    world.append(lambda c: dust(c, t, Th, 765, FLOOR))
    ui.append(lambda c: popup(c, t, Th, 760, FLOOR - 800, col=GOLD, size=120))
    hx, hy = head_pos(p)
    # dramatic zoom steps
    zs = [(31.5, 1.35), (31.85, 1.7), (32.3, 2.15)]
    z = 1.0
    for ti, zz in zs:
        if t >= ti:
            z = lerp(z, zz, eo(prog(t, ti, ti + 0.1)))
    f = prog(z, 1.0, 1.35)
    cam = dict(z=z, fx=lerp(540, hx, f), fy=lerp(960, hy + 20, f), ax=540, ay=lerp(960, 1050, f))
    post = []
    # end card
    if t >= 32.9:
        k = prog(t, 32.9, 33.2)

        def endcard(c, k=k):
            c.set_source_rgba(0.04, 0.04, 0.12, 0.72 * k); c.paint()
            s1 = max(0.001, eback(prog(t, 32.95, 33.25)))
            text_out(c, "Morgen kommt", 540, 760, 92 * s1, WHITE)
            text_out(c, "PART 2", 540, 920, 175 * s1, YEL, sw=30)
            s2 = max(0.001, eback(prog(t, 33.35, 33.65)))
            pul = 1 + 0.06 * math.sin(max(0, t - 33.65) * 8)
            c.save(); c.translate(540, 1130); c.scale(s2 * pul, s2 * pul)
            rrect(c, -330, -70, 660, 140, 70); fill_out(c, RED, 8)
            heart(c, -262, 6, 0.85, WHITE)
            c.restore()
            text_out(c, "Liken & Folgen", 595, 1130 + 25, 66 * s2 * pul, WHITE, sw=10)
            text_out(c, "damit du's nicht verpasst!", 540, 1290, 52 * eback(prog(t, 33.6, 33.9)), WHITE)
        post.append(endcard)
    return world, ui, cam, post


SCENES = [(0.0, 3.2, scene1), (3.2, 8.0, scene2), (8.0, 13.0, scene3), (13.0, 19.5, scene4),
          (19.5, 25.0, scene5), (25.0, 30.5, scene6), (30.5, 36.5, scene7)]

IMPACTS += [(1.38, 1.0), (5.35, 0.8), (6.35, 0.8), (7.15, 0.8), (8.3, 0.3), (8.7, 0.3), (9.1, 0.3), (9.4, 0.3),
            (10.05, 1.5), (11.6, 0.6), (15.5, 0.6), (16.9, 0.5), (18.0, 0.5), (31.3, 1.0), (31.5, 0.5),
            (31.85, 0.6), (32.3, 0.8)]


def background(ctx):
    ctx.set_source_rgb(*BG); ctx.paint()
    g = cairo.RadialGradient(540, 900, 200, 540, 900, 1300)
    g.add_color_stop_rgba(0, 1, 1, 1, 0.05); g.add_color_stop_rgba(1, 0, 0, 0, 0.35)
    ctx.set_source(g); ctx.paint()
    ctx.rectangle(-500, FLOOR, W + 1000, H); ctx.set_source_rgb(*BG2); ctx.fill()
    ctx.move_to(-500, FLOOR); ctx.line_to(W + 500, FLOOR)
    ctx.set_source_rgb(*FLOORLINE); ctx.set_line_width(6); ctx.stroke()


def frame(ctx, t):
    for a, b, fn in SCENES:
        if a <= t < b:
            res = fn(t); break
    world, ui, cam = res[0], res[1], res[2]
    post = res[3] if len(res) > 3 else []
    sx, sy, zp = shake_offset(t)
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
    v = counter_val(t)
    if v is not None and t < 30.5:
        grey = t >= 19.5
        a = 1.0
        sc = 1.0
        if t >= 28.4:
            k = prog(t, 28.4, 28.75); a = 1 - k; sc = 1 + 0.6 * k
        counter(ctx, v, counter_pulse(t), grey, a, sc)
    draw_caption(ctx, t)


def render_png(t, path):
    surf = cairo.ImageSurface(cairo.FORMAT_RGB24, W, H)
    ctx = cairo.Context(surf)
    frame(ctx, t)
    surf.write_to_png(path)


def render_range(f0, f1, out):
    tmp = out[:-4] + ".part.mp4"
    cmd = ["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "bgra", "-s", f"{W}x{H}",
           "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-crf", "18", "-preset", "veryfast",
           "-pix_fmt", "yuv420p", "-r", str(FPS), tmp]
    pr = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    surf = cairo.ImageSurface(cairo.FORMAT_RGB24, W, H)
    for fi in range(f0, f1):
        ctx = cairo.Context(surf)
        frame(ctx, fi / FPS)
        surf.flush()
        pr.stdin.write(bytes(surf.get_data()))
    pr.stdin.close()
    if pr.wait() == 0:
        os.replace(tmp, out)
    else:
        sys.exit(1)


if __name__ == "__main__":
    mode = sys.argv[1]
    if mode == "still":
        os.makedirs("stills", exist_ok=True)
        for ts in sys.argv[2:]:
            render_png(float(ts), f"stills/f_{float(ts):05.2f}.png")
    elif mode == "range":
        render_range(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
