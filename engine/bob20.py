#!/usr/bin/env python3
"""Was wäre, wenn du deine Erinnerungen verkaufen könntest? (>60 s)"""
import sys, os, math, random, subprocess
import cairo
import bob as B
from bob import (W, H, FPS, FLOOR, S, rgb, clamp, lerp, prog, eo, ei, eio, eback, bob, walk, draw_bob,
                 dust, hearts_burst, sparkle, heart, text_out, rrect, fill_out, line, background, head_pos,
                 star, bill, coin, coin_burst, bill_rain, popup, OUT, WHITE, YEL, GOLD, GREEN, GREY, RED, BLUE, PINK, TEAR)
from bob3 import sweat, speed_lines, qmark
from bob4 import tree
from bob7 import beach, palm
from bob9 import confetti
from bob11 import sunny_bg, silhouette
from bob12 import lena, kev, vignette, street_bg
from bob13 import desat, flash, dark_bg
from bob14 import say, pop_in, wobble_text, talk
from bob16 import sneaker

try:
    from vo20_segments import SEGS
except Exception:
    SEGS = [(i * 3.6, i * 3.6 + 3.4) for i in range(18)]

PADS = [0.45] * 17 + [1.6]
PADS[0] = 0.3; PADS[6] = 0.6; PADS[8] = 0.8; PADS[9] = 0.3; PADS[11] = 0.6; PADS[14] = 0.7; PADS[15] = 0.6; PADS[16] = 0.9
VO_DELAY = 0.05
ST = [0.0]
for (a, b), pd in zip(SEGS, PADS):
    ST.append(round(ST[-1] + (b - a) + pd, 2))
DUR = ST[-1]


def F(i, f):
    """scene-local time at fraction f of sentence i"""
    return VO_DELAY + f * (SEGS[i][1] - SEGS[i][0])


def FA(i, f):
    return ST[i] + F(i, f)


PURPLE = rgb("2a1a4a"); WOOD = rgb("8A5A34"); WOOD2 = rgb("5E3A1E"); LENA_C = rgb("F5C542")
GLOWS = [rgb("7CF3FF"), rgb("FF9AE0"), rgb("FFE066"), rgb("9CFF8A"), rgb("B59BFF"), rgb("FFB36B")]


# ------------------------------------------------------------------ props
def jar(ctx, x, y, s=1.0, col=None, fill=1.0, t=0.0, label=None, glow=1.0, a=1.0, icon=None, rot=0.0):
    """glass memory jar, bottom center at (x, y)"""
    col = col or GLOWS[0]
    if s <= 0.01:
        return
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s)
    if glow > 0 and fill > 0:
        g = cairo.RadialGradient(0, -110, 10, 0, -110, 230)
        g.add_color_stop_rgba(0, *col, 0.55 * glow * fill * a); g.add_color_stop_rgba(1, *col, 0)
        ctx.new_path(); ctx.arc(0, -110, 230, 0, 2 * math.pi); ctx.set_source(g); ctx.fill()
    # content
    if fill > 0:
        h = 190 * fill
        ctx.save(); rrect(ctx, -68, -200, 136, 200, 26); ctx.clip()
        ctx.new_path(); ctx.move_to(-80, 0); ctx.line_to(-80, -h)
        for k in range(9):
            xx = -80 + k * 20
            ctx.line_to(xx, -h + 8 * math.sin(t * 5 + k))
        ctx.line_to(80, 0); ctx.close_path()
        ctx.set_source_rgba(*col, 0.85 * a); ctx.fill()
        r = random.Random(int(x) + 7)
        for k in range(7):
            px = r.uniform(-50, 50); py = -((t * 40 * r.uniform(0.6, 1.4) + r.uniform(0, 200)) % max(10, h))
            ctx.new_path(); ctx.arc(px, py, r.uniform(4, 9), 0, 2 * math.pi); ctx.set_source_rgba(1, 1, 1, 0.75 * a); ctx.fill()
        ctx.restore()
        if icon:
            icon(ctx, 0, -95)
    rrect(ctx, -70, -200, 140, 200, 28)
    ctx.set_source_rgba(0.85, 0.95, 1, 0.18 * a); ctx.fill_preserve()
    ctx.set_source_rgba(*OUT, a); ctx.set_line_width(8); ctx.stroke()
    line(ctx, [(-40, -175), (-40, -60)], 9, WHITE, 0.55 * a)
    rrect(ctx, -60, -232, 120, 38, 10); fill_out(ctx, rgb("C9A36A"), 7)
    ctx.restore()
    if label:
        text_out(ctx, label, x, y + 46 * s, 34 * s, WHITE, a, sw=7)


def ico_tooth(c, x, y):
    c.new_path(); c.move_to(x - 30, y - 30); c.curve_to(x - 40, y + 10, x - 25, y + 40, x - 15, y + 40)
    c.line_to(x - 5, y + 10); c.line_to(x + 5, y + 10); c.line_to(x + 15, y + 40); c.curve_to(x + 25, y + 40, x + 40, y + 10, x + 30, y - 30)
    c.curve_to(x + 15, y - 40, x - 15, y - 40, x - 30, y - 30); c.close_path(); fill_out(c, WHITE, 5)


def ico_cake(c, x, y):
    rrect(c, x - 40, y - 5, 80, 45, 8); fill_out(c, PINK, 5)
    line(c, [(x, y - 5), (x, y - 35)], 7, WHITE)
    c.new_path(); c.arc(x, y - 42, 8, 0, 2 * math.pi); fill_out(c, YEL, 3)


def ico_sun(c, x, y):
    c.new_path(); c.arc(x, y - 10, 22, 0, 2 * math.pi); fill_out(c, YEL, 4)
    c.new_path(); c.move_to(x - 45, y + 30)
    for k in range(5):
        c.curve_to(x - 45 + k * 18 + 5, y + 18, x - 45 + k * 18 + 13, y + 18, x - 45 + (k + 1) * 18, y + 30)
    c.set_source_rgb(*BLUE); c.set_line_width(8); c.stroke()


def ico_friends(c, x, y):
    for dx, col in ((-20, B.RED), (20, LENA_C)):
        c.new_path(); c.arc(x + dx, y - 12, 15, 0, 2 * math.pi); fill_out(c, col, 4)
        rrect(c, x + dx - 10, y + 5, 20, 30, 6); fill_out(c, col, 4)
    heart(c, x, y - 42, 0.3, RED)


def shop_front(ctx, t, x=540, glow=1.0, sign_k=1.0, price=None, bigjar=0.0):
    ctx.save(); ctx.translate(x, FLOOR); ctx.scale(0.8, 0.8); ctx.translate(-x, -FLOOR)
    _shop_front(ctx, t, x, glow, sign_k, price, bigjar)
    ctx.restore()


def _shop_front(ctx, t, x, glow, sign_k, price, bigjar):
    rrect(ctx, x - 460, FLOOR - 900, 920, 900, 10); fill_out(ctx, rgb("3B2B5C"), 10)
    # roof trim
    for k in range(10):
        ctx.new_path(); ctx.rectangle(x - 460 + k * 92, FLOOR - 940, 92, 70)
        ctx.set_source_rgb(*(rgb("8F5FD0") if k % 2 else rgb("5A3A8C"))); ctx.fill()
    line(ctx, [(x - 470, FLOOR - 870), (x + 470, FLOOR - 870)], 8)
    # sign
    if sign_k > 0:
        ctx.save(); ctx.translate(x, FLOOR - 990); ctx.scale(sign_k, sign_k)
        rrect(ctx, -400, -70, 800, 130, 30); fill_out(ctx, rgb("1d1233"), 8)
        g = 0.75 + 0.25 * math.sin(t * 7)
        text_out(ctx, "ERINNERUNGEN", 0, 10, 74, tuple(min(1, cc * g + 0.1) for cc in GLOWS[1]), sw=8)
        text_out(ctx, "AN- & VERKAUF", 0, 55, 34, GLOWS[2], sw=6)
        ctx.restore()
    # window
    rrect(ctx, x - 410, FLOOR - 800, 520, 520, 16); fill_out(ctx, rgb("1a1030"), 9)
    gw = cairo.RadialGradient(x - 150, FLOOR - 540, 20, x - 150, FLOOR - 540, 420)
    gw.add_color_stop_rgba(0, 1, 0.85, 1, 0.35 * glow); gw.add_color_stop_rgba(1, 1, 0.85, 1, 0)
    ctx.new_path(); ctx.rectangle(x - 410, FLOOR - 800, 520, 520); ctx.set_source(gw); ctx.fill()
    if bigjar > 0:
        jar(ctx, x - 150, FLOOR - 330, 1.55, rgb("FF9AE0"), 1.0, t, None, 1.3 * bigjar, icon=lambda c, a_, b_: ico_friends(c, a_, b_ - 10))
        if price:
            ctx.save(); ctx.translate(x - 10, FLOOR - 700); ctx.rotate(0.15 + 0.05 * math.sin(t * 3))
            rrect(ctx, -110, -45, 220, 90, 14); fill_out(ctx, WHITE, 7)
            text_out(ctx, price, 0, 18, 52, RED, sw=1)
            ctx.restore()
            text_out(ctx, "BOB & LENA", x - 150, FLOOR - 245, 46, WHITE, sw=8)
    else:
        for k in range(6):
            jx = x - 340 + (k % 3) * 140; jy = FLOOR - 560 + (k // 3) * 240
            jar(ctx, jx, jy, 0.62, GLOWS[k], 0.5 + 0.4 * ((k * 37) % 5) / 5, t + k, None, glow)
        line(ctx, [(x - 410, FLOOR - 560), (x + 110, FLOOR - 560)], 8, WOOD)
    # door
    rrect(ctx, x + 160, FLOOR - 640, 250, 640, 10); fill_out(ctx, rgb("6B3A7A"), 9)
    rrect(ctx, x + 195, FLOOR - 590, 180, 220, 12); fill_out(ctx, rgb("FFD6F5"), 6)
    ctx.new_path(); ctx.arc(x + 375, FLOOR - 300, 14, 0, 2 * math.pi); fill_out(ctx, GOLD, 4)


def shop_inside(ctx, t, dim=0.0, newjar=0.0):
    ctx.new_path(); ctx.rectangle(-600, -600, W + 1200, FLOOR + 600); ctx.set_source_rgb(*PURPLE); ctx.fill()
    for i in range(-6, 14):
        ctx.rectangle(i * 120, -600, 60, FLOOR + 600); ctx.set_source_rgba(1, 1, 1, 0.04); ctx.fill()
    # shelves full of jars
    for row, sy in enumerate((700, 960, 1220)):
        for k in range(8):
            jx = -40 + k * 165 + (row % 2) * 70
            if newjar > 0 and row == 0 and k == 3:
                continue
            jar(ctx, jx, sy - 8, 0.55, GLOWS[(k + row * 3) % 6], 0.35 + 0.6 * (((k + 2) * (row + 3)) % 7) / 7, t + k + row, None, 0.6 * (1 - dim))
        rrect(ctx, -300, sy, W + 600, 26, 6); fill_out(ctx, WOOD2, 7)
    ctx.rectangle(-600, FLOOR, W + 1200, H); ctx.set_source_rgb(*rgb("3a2a2a")); ctx.fill()
    for i in range(-6, 16):
        line(ctx, [(i * 120, FLOOR), (i * 120 - 120, H)], 4, rgb("2a1d1d"))
    line(ctx, [(-600, FLOOR), (W + 600, FLOOR)], 6, OUT)
    if dim > 0:
        ctx.new_path(); ctx.rectangle(-600, -600, W + 1200, H + 1200); ctx.set_source_rgba(0.05, 0.02, 0.1, 0.55 * dim); ctx.fill()


def counter_desk(ctx, x=540, w=900, top=FLOOR - 300, money=None):
    rrect(ctx, x - w / 2, top, w, FLOOR - top + 20, 12); fill_out(ctx, WOOD, 9)
    rrect(ctx, x - w / 2 - 20, top - 20, w + 40, 34, 10); fill_out(ctx, WOOD2, 7)
    for k in range(3):
        rrect(ctx, x - w / 2 + 40 + k * (w - 80) / 3, top + 50, (w - 80) / 3 - 30, FLOOR - top - 90, 10)
        ctx.set_source_rgba(0, 0, 0, 0.15); ctx.fill()


def register(ctx, x, y, txt, col=GREEN):
    rrect(ctx, x - 150, y - 140, 300, 140, 16); fill_out(ctx, rgb("4a4a5a"), 8)
    rrect(ctx, x - 125, y - 120, 250, 70, 10); fill_out(ctx, rgb("101820"), 5)
    text_out(ctx, txt, x, y - 66, 48, col, sw=1)


def hose(ctx, p, x1, y1, t, k=1.0, col=GLOWS[0], rev=False):
    hx, hy = head_pos(p)
    x0, y0 = hx, hy - 150 * p["s"]
    pts = []
    for i in range(25):
        f = i / 24 * k
        mx = lerp(x0, x1, f); my = lerp(y0, y1, f) - 260 * math.sin(math.pi * f) + 12 * math.sin(t * 10 + f * 12)
        pts.append((mx, my))
    line(ctx, pts, 34, OUT)
    line(ctx, pts, 22, rgb("9FB4C8"))
    # glowing blobs travelling
    if k >= 1:
        for j in range(5):
            ph = (t * 1.6 + j / 5) % 1
            if rev:
                ph = 1 - ph
            idx = int(ph * 24)
            px, py = pts[idx]
            ctx.new_path(); ctx.arc(px, py, 13, 0, 2 * math.pi); ctx.set_source_rgba(*col, 0.95); ctx.fill()


def trampoline(ctx, x, y, s=1.0, dip=0.0):
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s)
    for lx in (-280, -120, 120, 280):
        line(ctx, [(lx, 0), (lx * 0.95, -160)], 16, rgb("3a3a4a"))
    ctx.new_path(); ctx.save(); ctx.translate(0, -165); ctx.scale(1, 0.22); ctx.arc(0, 0, 320, 0, 2 * math.pi); ctx.restore()
    fill_out(ctx, BLUE, 9)
    ctx.new_path(); ctx.move_to(-280, -165); ctx.curve_to(-100, -165 + 120 * dip, 100, -165 + 120 * dip, 280, -165)
    ctx.set_source_rgb(*rgb("1b1b30")); ctx.set_line_width(14); ctx.stroke()
    ctx.restore()


def ice_mountain(ctx, x, y, s=1.0, k=1.0):
    if k <= 0:
        return
    ctx.save(); ctx.translate(x, y); ctx.scale(s * k, s * k)
    ctx.new_path(); ctx.move_to(-120, -10); ctx.line_to(0, 140); ctx.line_to(120, -10); ctx.close_path(); fill_out(ctx, rgb("D9A35E"), 7)
    for i in range(4):
        line(ctx, [(-90 + i * 50, 10), (-40 + i * 40, 80)], 4, rgb("A87436"))
    cols = [PINK, rgb("FFF3D6"), rgb("8B5A3C"), rgb("9CFF8A"), PINK, rgb("FFE066")]
    for i, (dx, dy, r) in enumerate(((-70, -40, 70), (70, -40, 70), (0, -70, 80), (-40, -150, 65), (40, -150, 65), (0, -220, 60))):
        ctx.new_path(); ctx.arc(dx, dy, r, 0, 2 * math.pi); fill_out(ctx, cols[i], 7)
    ctx.new_path(); ctx.arc(0, -295, 22, 0, 2 * math.pi); fill_out(ctx, RED, 5)
    ctx.restore()


def gold_shoes(ctx, x, y, s=0.3):
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s)
    ctx.new_path(); ctx.move_to(-260, 0); ctx.line_to(-260, -260); ctx.curve_to(-180, -300, -80, -300, -40, -230)
    ctx.curve_to(40, -170, 200, -150, 260, -90); ctx.line_to(260, 0); ctx.close_path(); fill_out(ctx, GOLD, 9)
    rrect(ctx, -275, -50, 550, 50, 20); fill_out(ctx, WHITE, 8)
    ctx.restore()
    sparkle(ctx, x + 40 * s / 0.3, y - 80 * s / 0.3, 16)


def money_stack(ctx, x, y, s=1.0, n=6):
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s)
    for k in range(n):
        rrect(ctx, -110, -26 - k * 22, 220, 26, 6); fill_out(ctx, rgb("7FCB7A"), 5)
        ctx.new_path(); ctx.arc(0, -13 - k * 22, 8, 0, 2 * math.pi); ctx.set_source_rgb(*rgb("3f8a3a")); ctx.fill()
    rrect(ctx, -20, -26 - (n - 1) * 22 - 4, 40, n * 22 + 8, 4); ctx.set_source_rgba(*rgb("E8D9A8"), 0.95); ctx.fill()
    ctx.restore()


def crack_heart(ctx, x, y, s, k, t):
    if s <= 0.01:
        return
    if k <= 0:
        heart(ctx, x, y, s, PINK); return
    off = 40 * s * eo(k)
    for side in (-1, 1):
        ctx.save(); ctx.translate(x + side * off, y + 30 * s * k * k); ctx.rotate(side * 0.25 * k)
        ctx.new_path(); ctx.rectangle(-200 * s if side < 0 else 0, -200 * s, 200 * s, 400 * s); ctx.clip()
        heart(ctx, 0, 0, s, PINK)
        ctx.restore()
    line(ctx, [(x, y - 60 * s), (x - 15 * s, y - 20 * s), (x + 15 * s, y + 10 * s), (x, y + 60 * s)], 6, OUT, k)


def memory_bubble(ctx, x, y, r, k, t, a=1.0):
    """bubble showing tiny Bob & Lena on a swing set"""
    if k <= 0:
        return
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k)
    ctx.new_path(); ctx.arc(0, 0, r, 0, 2 * math.pi)
    g = cairo.RadialGradient(0, 0, 10, 0, 0, r)
    g.add_color_stop_rgba(0, 1, 0.95, 0.85, 0.95 * a); g.add_color_stop_rgba(1, 1, 0.75, 0.9, 0.9 * a)
    ctx.set_source(g); ctx.fill_preserve(); ctx.set_source_rgba(*OUT, a); ctx.set_line_width(8); ctx.stroke()
    ctx.save(); ctx.new_path(); ctx.arc(0, 0, r - 6, 0, 2 * math.pi); ctx.clip()
    line(ctx, [(-r * 0.7, r * 0.5), (-r * 0.55, -r * 0.5), (r * 0.55, -r * 0.5), (r * 0.7, r * 0.5)], 10, rgb("6a4a3a"), a)
    for i, (dx, col) in enumerate(((-r * 0.25, B.RED), (r * 0.25, LENA_C))):
        sw_ = 0.35 * math.sin(t * 3 + i * 0.6)
        px = dx + math.sin(sw_) * r * 0.5; py = -r * 0.5 + math.cos(sw_) * r * 0.75
        line(ctx, [(dx, -r * 0.5), (px, py)], 4, OUT, a)
        ctx.new_path(); ctx.arc(px, py - 30, 22, 0, 2 * math.pi); fill_out(ctx, col, 5)
        rrect(ctx, px - 14, py - 10, 28, 34, 8); fill_out(ctx, col, 5)
    ctx.restore()
    ctx.restore()
    heart(ctx, x, y - r * k - 20, 0.35 * k, RED, a)


def swirl_jars(ctx, cx, cy, t, n=6, r=330, k=1.0):
    for i in range(n):
        an = t * 1.2 + i * 2 * math.pi / n
        jx = cx + math.cos(an) * r * k; jy = cy + math.sin(an) * r * 0.45 * k + 100
        jar(ctx, jx, jy, 0.55 * k, GLOWS[i % 6], 0.8, t + i, None, 1.0, rot=0.2 * math.sin(an))


# ------------------------------------------------------------------ captions
CAPTIONS_RAW = [
    "Was wäre, wenn du deine *Erinnerungen* *verkaufen* könntest?",
    "Über Nacht öffnet ein *seltsamer* *Laden* voller *leuchtender* *Gläser.*",
    "Bob ist *pleite* – er verkauft den langweiligen *Zahnarztbesuch.*",
    "*Zisch!* Ab ins Glas – und Bob bekommt *50* *Euro!*",
    "Bob ist im *Rausch!* Geburtstag, Tag am Meer – *alles* *weg!*",
    "*Trampolin,* *goldene* *Schuhe* und ein *Berg* *Eis!*",
    "Doch der Ladenbesitzer ist *Kevin* – und er *grinst…*",
    "Lena winkt fröhlich… und Bob fragt: *„Wer* *bist* *du?“*",
    "Er hat den Tag *verkauft,* an dem sie *beste* *Freunde* wurden.",
    "Bob *rennt* zurück zum Laden!",
    "Im Schaufenster: *„Bob* *&* *Lena“* – *1.000* *Euro!*",
    "Er verkauft *alles* zurück – doch es *reicht* *nicht.*",
    "Da geht die Tür auf – *Lena* legt *Geld* auf die Theke!",
    "Sie kauft das Glas und gießt die Erinnerung *zurück.*",
    "Bob *erinnert* sich an *alles* – und *umarmt* sie.",
    "Doch im Regal steht ein *neues* *Glas:* *„Lenas* *Erinnerung“…*",
    "Sie hat *ihre* *eigene* verkauft – um *seine* zu *retten.*",
]
CAPTIONS = [(ST[i], ST[i + 1], txt) for i, txt in enumerate(CAPTIONS_RAW)]
IMPACTS = []
LAB = []


def seller_sil(x, s=1.0, look=(-0.5, 0)):
    return kev(x=x, y=FLOOR - 300, s=s, look=look, mouth="line", ma=0.6, mirror=True)


# ------------------------------------------------------------------ scenes
def S0(t, u, d):
    w, top, ui = [], [], []
    a1, a2 = F(0, 0.45), F(0, 0.7)
    w.append(lambda c: dark_bg(c, t))
    p = bob(x=540, y=FLOOR + 40, s=1.05, look=(0.3 * math.sin(u * 3), -0.3), mouth="o", ma=talk(u, 0.1, d - 0.3) + 0.3, es=1.3,
            arm_l=-2.2 - 0.3 * math.sin(u * 6), arm_r=2.2 + 0.3 * math.sin(u * 6))
    w.append(lambda c: draw_bob(c, p))
    hx, hy = head_pos(p)
    k = pop_in(u, 0.1, 0.5)
    top.append(lambda c: swirl_jars(c, hx, hy - 150, t, 6, 360, k))
    if u > a2:
        ui.append(lambda c: bill_rain(c, t, ST[0] + a2, 18, 4, 1.0))
        LAB.append(lambda c: wobble_text(c, "FÜR ECHTES GELD?!", 540, 1730, 100 * eback(prog(u, a2, a2 + 0.25)), GREEN, t, sw=16))
    else:
        LAB.append(lambda c: wobble_text(c, "ERINNERUNGEN", 540, 1730, 110 * eback(prog(u, 0.1, 0.4)), GLOWS[1], t, sw=16))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[0] + a2, 0.2, (1, 1, 0.7))],
                cam=dict(z=1.2 - 0.2 * eo(prog(u, 0, a1)) + 0.06 * eo(prog(u, a2, d)), fx=540, fy=lerp(900, 960, prog(u, 0, d))))


def S1(t, u, d):
    w, top, ui = [], [], []
    po = F(1, 0.13)
    def bg(c):
        street_bg(c, 0)
        c.new_path(); c.rectangle(-600, -600, W + 1200, H + 1200); c.set_source_rgba(0.05, 0.03, 0.2, 0.45); c.fill()
    w.append(bg)
    sk = eback(prog(u, po, po + 0.4))
    if u > po:
        w.append(lambda c: (c.save(), c.translate(540, FLOOR), c.scale(1, max(0.01, sk)), c.translate(-540, -FLOOR),
                            shop_front(c, t, 540, 1.0, pop_in(u, po + 0.4)), c.restore()))
    p = bob(x=lerp(-120, 230, eo(prog(u, 0, po + 0.6))), s=0.75, look=(1, -0.3), mouth="o" if u > po else "smile", ma=0.9,
            es=1.5 if u > po else 1.0, brow=0.8 if u > po else None)
    if u < po + 0.6:
        walk(p, u, 12, 0.35)
    w.append(lambda c: draw_bob(c, p))
    if u > po:
        ui.append(lambda c: dust(c, t, ST[1] + po, 540, FLOOR, 12, 2))
        ui.append(lambda c: [sparkle(c, 140 + k * 200, 560 + 50 * math.sin(k * 2 + t * 2), 20 * (0.6 + 0.4 * math.sin(t * 5 + k))) for k in range(5)])
        LAB.append(lambda c: wobble_text(c, "POOF!", 540, 1730, 130 * eback(prog(u, po, po + 0.25)), GLOWS[1], t, sw=16))
    else:
        LAB.append(lambda c: text_out(c, "MITTERNACHT…", 540, 1730, 100 * pop_in(u, 0.05), WHITE, sw=14))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[1] + po, 0.18, (1, 0.8, 1))],
                cam=dict(z=0.95 + 0.08 * eio(prog(u, po, d)), fx=lerp(540, 480, prog(u, po, d)), fy=lerp(1000, 960, prog(u, po, d))))


def S2(t, u, d):
    w, top, ui = [], [], []
    pl, za = F(2, 0.1), F(2, 0.5)
    w.append(lambda c: shop_inside(c, t))
    sel = seller_sil(830, 0.95)
    w.append(lambda c: silhouette(c, sel, 0.96, True))
    w.append(lambda c: counter_desk(c, 760, 700))
    p = bob(x=300, s=1.0, look=(0.6, 0.2), mouth="wavy", ma=0.7, es=1.1, arm_l=-0.4, arm_r=1.6)
    if u > pl:
        p.update(arm_r=lerp(0.3, 1.9, eo(prog(u, pl, pl + 0.3))), look=(0.2, 0.5))
    w.append(lambda c: draw_bob(c, p))
    hx, hy = head_pos(p)
    if u > pl:
        # empty pocket: moth flying out
        ui.append(lambda c: [text_out(c, "0,00 €", hx + 230, hy + 200 - 30 * prog(u, pl, d), 66, RED, 1 - 0.5 * prog(u, pl + 1.5, d), sw=10)])
        def moth(c):
            mx = hx + 180 + 80 * math.sin(t * 3); my = hy + 120 - 260 * prog(u, pl, d)
            fl = abs(math.sin(t * 22))
            for sd in (-1, 1):
                c.new_path(); c.save(); c.translate(mx, my); c.scale(sd, 1); c.move_to(0, 0); c.curve_to(30, -40 * fl, 60, -30 * fl, 50, 10); c.close_path(); c.restore()
                fill_out(c, rgb("BBAA99"), 4)
        ui.append(moth)
    if u > za - 0.3:
        def tc(c):
            from bob18 import thought
            thought(c, 300, 640, [], pop_in(u, za - 0.3) * 0.8, (hx - 40, hy - 150), 1,
                    icon=lambda cc, x, y: (ico_tooth(cc, x - 40, y + 10), text_out(cc, "GÄHN", x + 60, y + 20, 40, GREY, sw=6)))
        ui.append(tc)
        LAB.append(lambda c: wobble_text(c, "ZAHNARZT = LANGWEILIG", 540, 1730, 80 * eback(prog(u, za, za + 0.25)), WHITE, t, sw=14))
    else:
        LAB.append(lambda c: wobble_text(c, "PLEITE!", 540, 1730, 130 * eback(prog(u, pl, pl + 0.25)), RED, t, sw=16))
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.0 + 0.1 * eio(prog(u, 0, d)), fx=lerp(540, 420, prog(u, 0, d)), fy=980))


def S3(t, u, d):
    w, top, ui = [], [], []
    zi, eu = F(3, 0.08), F(3, 0.75)
    w.append(lambda c: shop_inside(c, t))
    sel = seller_sil(880, 0.95)
    w.append(lambda c: silhouette(c, sel, 0.96, True))
    w.append(lambda c: counter_desk(c, 760, 700))
    jf = eo(prog(u, zi + 0.2, eu - 0.2))
    w.append(lambda c: jar(c, 640, FLOOR - 320, 1.05, GLOWS[0], jf, t, None, 1.0, icon=ico_tooth if jf > 0.5 else None))
    p = bob(x=290 + 10 * math.sin(u * 30) * (zi < u < eu), s=1.0, look=(0, -1), mouth="o", ma=1.2, es=1.5, brow=0.6,
            arm_l=-0.6, arm_r=0.6, sy=1 + 0.05 * math.sin(u * 25) * (zi < u < eu), stars=0.5 if zi < u < eu else 0)
    if u > eu:
        p.update(look=(0.6, 0), mouth="grin", happy=True, es=1.0, arm_l=-2.6, arm_r=2.6, sy=1.0)
    w.append(lambda c: draw_bob(c, p))
    hk = eo(prog(u, 0, zi + 0.15))
    if u < eu + 0.3:
        top.append(lambda c: hose(c, p, 640, FLOOR - 560, t, hk, GLOWS[0]))
    if u > zi:
        LAB.append(lambda c: wobble_text(c, "ZISCH!", 540, 1730, 130 * eback(prog(u, zi, zi + 0.25)), GLOWS[0], t, sw=16))
    if u > eu:
        ui.append(lambda c: popup(c, t, ST[3] + eu, 300, 800, "+50 €", GREEN, 120))
        ui.append(lambda c: coin_burst(c, t, ST[3] + eu, 300, 900, 10, 3))
        LAB.clear()
        LAB.append(lambda c: wobble_text(c, "50 EURO!", 540, 1730, 130 * eback(prog(u, eu, eu + 0.25)), GREEN, t, sw=16))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[3] + eu, 0.15, (0.8, 1, 0.8))],
                cam=dict(z=1.05 + 0.04 * math.sin(u * 20) * (zi < u < eu), fx=470, fy=lerp(980, 920, prog(u, 0, d))))


def S4(t, u, d):
    w, top, ui = [], [], []
    ra, ge, me, al = F(4, 0.15), F(4, 0.45), F(4, 0.65), F(4, 0.85)
    w.append(lambda c: shop_inside(c, t))
    w.append(lambda c: counter_desk(c, 540, 1000, FLOOR - 260))
    p = bob(x=540, y=FLOOR - 250 - abs(math.sin(u * 7)) * 50, s=0.95, look=(0, -0.6), mouth="grin", ma=1.2, happy=True, es=1.2,
            arm_l=-2.5 + 0.4 * math.sin(u * 9), arm_r=2.5 - 0.4 * math.sin(u * 9), shades=0.0)
    w.append(lambda c: draw_bob(c, p))
    hx, hy = head_pos(p)
    items = [(ra, ico_cake, GLOWS[1], "GEBURTSTAG", -1), (ge, ico_sun, GLOWS[0], "MEER", 1), (me, ico_friends, GLOWS[2], "???", -1),
             (al - 0.2, None, GLOWS[3], "", 1), (al, None, GLOWS[4], "", -1), (al + 0.2, None, GLOWS[5], "", 1)]
    for k, (t0, ic, col, lb, sd) in enumerate(items):
        dd = u - t0
        if dd < 0:
            continue
        f = eo(clamp(dd / 0.7))
        jx = hx + sd * (120 + 260 * f) + sd * 40 * (k // 2)
        jy = hy - 120 - 380 * math.sin(math.pi * f * 0.5) + 520 * f * f + 60 * k
        ui.append(lambda c, jx=jx, jy=jy, ic=ic, col=col, lb=lb, f=f: jar(c, jx, jy, 0.7, col, 1.0, t, lb if f > 0.6 else None, 1.0, icon=ic))
    ui.append(lambda c: coin_burst(c, t, ST[4] + ra, hx, hy - 200, 10, 5))
    ui.append(lambda c: coin_burst(c, t, ST[4] + ge, hx, hy - 200, 10, 6))
    if u > al:
        ui.append(lambda c: bill_rain(c, t, ST[4] + al, 26, 9, 1.0))
        LAB.append(lambda c: wobble_text(c, "ALLES!", 540, 1730, 140 * eback(prog(u, al, al + 0.25)), GOLD, t, sw=18))
    else:
        LAB.append(lambda c: wobble_text(c, "IM RAUSCH!", 540, 1730, 120 * eback(prog(u, ra, ra + 0.25)), YEL, t, sw=16))
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.0 + 0.04 * math.sin(u * 8), fx=540, fy=960, rot=0.015 * math.sin(u * 5)))


def S5(t, u, d):
    w, top, ui = [], [], []
    tr, sh, ei_ = F(5, 0.25), F(5, 0.5), F(5, 0.8)
    w.append(lambda c: sunny_bg(c, True))
    w.append(lambda c: tree(c, 980, 1.0, 0.03 * math.sin(t)))
    w.append(lambda c: (c.rectangle(-600, FLOOR, W + 1200, H), c.set_source_rgb(*rgb("6FBF5A")), c.fill(),
                        line(c, [(-600, FLOOR), (W + 600, FLOOR)], 6, OUT)))
    ph = (u * 1.6) % 1
    jump = 4 * ph * (1 - ph)
    dip = max(0, 1 - ph * 6) + max(0, (ph - 0.85) * 6)
    w.append(lambda c: trampoline(c, 380, FLOOR, 0.9, dip))
    p = bob(x=380, y=FLOOR - 165 * 0.9 - 380 * jump + 30 * dip, s=0.8, look=(0.4, -0.2), mouth="grin", ma=1.2, happy=True,
            arm_l=-2.6, arm_r=2.6, leg_l=-0.3 * jump, leg_r=0.3 * jump, rot=0.25 * math.sin(u * 3), lift=False)
    w.append(lambda c: draw_bob(c, p))
    if u > sh:
        hk = pop_in(u, sh, 0.35)
        ui.append(lambda c: gold_shoes(c, 780, FLOOR - 40, 0.32 * hk))
    if u > ei_:
        w.append(lambda c: ice_mountain(c, 840, FLOOR - 330, 1.0, eback(prog(u, ei_, ei_ + 0.4))))
    if u > ei_:
        LAB.append(lambda c: wobble_text(c, "EIS-BERG!", 540, 1730, 120 * eback(prog(u, ei_, ei_ + 0.25)), PINK, t, sw=16))
    elif u > sh:
        LAB.append(lambda c: wobble_text(c, "GOLDSCHUHE!", 540, 1730, 120 * eback(prog(u, sh, sh + 0.25)), GOLD, t, sw=16))
    else:
        LAB.append(lambda c: wobble_text(c, "BOING!", 540, 1730, 130 * eback(prog(u, tr, tr + 0.25)), BLUE, t, sw=16))
    return dict(world=w, top=top, ui=ui, cam=dict(z=0.95 + 0.05 * math.sin(u * 2), fx=560, fy=lerp(950, 900, jump)))


def S6(t, u, d):
    w, top, ui = [], [], []
    kv, gr = F(6, 0.3), F(6, 0.56)
    w.append(lambda c: shop_inside(c, t, 0.5 * prog(u, kv, d)))
    rv = eo(prog(u, kv - 0.4, kv + 0.2))
    Kv = kev(x=540, y=FLOOR - 120, s=1.1, look=(0, 0.1), mouth="grin" if u > kv else "line", ma=lerp(0.6, 1.8, prog(u, kv, d)), happy=False,
             es=1.0, brow=0.7, arm_l=-0.4 - 1.6 * prog(u, gr, gr + 0.4), arm_r=0.4 + 1.6 * prog(u, gr, gr + 0.4), head_rot=0.04 * math.sin(u * 6))
    w.append(lambda c: draw_bob(c, Kv))
    if rv < 1:
        w.append(lambda c: silhouette(c, Kv, 0.96 * (1 - rv), True))
    w.append(lambda c: counter_desk(c, 540, 900, FLOOR - 260))
    # jars on counter he caresses
    for k, col in enumerate((GLOWS[1], GLOWS[0], GLOWS[2])):
        w.append(lambda c, k=k, col=col: jar(c, 300 + k * 240, FLOOR - 280, 0.8, col, 1.0, t + k, None, 1.2,
                                             icon=(ico_cake, ico_sun, ico_friends)[k]))
    if u > gr:
        ui.append(lambda c: [text_out(c, s_, 540 + 330 * math.cos(t * 2 + k * 2.1), 760 + 90 * math.sin(t * 3 + k), 64, KEV_C, 0.9, sw=10)
                             for k, s_ in enumerate(("HEHE", "HÖHÖ", "MUAHA"))])
    if u > kv:
        LAB.append(lambda c: wobble_text(c, "KEVIN!", 540, 1730, 140 * eback(prog(u, kv, kv + 0.25)), KEV_C, t, sw=18))
    else:
        LAB.append(lambda c: text_out(c, "DER VERKÄUFER…", 540, 1730, 100 * pop_in(u, 0.1), WHITE, sw=14))
    return dict(world=w, top=top, ui=ui, post=[lambda c: vignette(c, (0.1, 0.4, 0.1), 0.3 * prog(u, kv, d)), lambda c: flash(c, t, ST[6] + kv, 0.15, (0.6, 1, 0.6))],
                cam=dict(z=1.0 + 0.3 * eio(prog(u, kv - 0.2, d)), fx=540, fy=lerp(960, 760, eio(prog(u, kv - 0.2, d)))))


KEV_C = rgb("5DBB63")


def S7(t, u, d):
    w, top, ui = [], [], []
    wi, we = F(7, 0.18), F(7, 0.78)
    w.append(lambda c: sunny_bg(c, True))
    w.append(lambda c: street_bg(c, 400, sky=False))
    L = lena(x=lerp(1200, 760, eo(prog(u, 0, wi + 0.3))), s=0.95, look=(-0.6, 0), mouth="grin", ma=1.0, happy=True, mirror=True,
             arm_l=-0.3, arm_r=2.6 + 0.4 * math.sin(u * 12) if u > wi else 0.3)
    if u < wi + 0.3:
        walk(L, u, 12, 0.35)
    w.append(lambda c: draw_bob(c, L))
    p = bob(x=320, s=0.95, look=(0.6, 0), mouth="line", ma=0.6, es=1.0, brow=None)
    if u > we - 0.4:
        p.update(es=1.2, brow=0.4, mouth="o", ma=0.7, head_rot=0.12)
    w.append(lambda c: draw_bob(c, p))
    if u > wi:
        ui.append(lambda c: say(c, 820, 700, ["Hi Bob!"], pop_in(u, wi, 0.3) * 0.9, (-0.2, 1), size=62, col=rgb("FFF3B0")))
    if u > we:
        ui.append(lambda c: say(c, 300, 700, ["Wer bist du?"], pop_in(u, we, 0.3) * 0.95, (0.1, 1), size=62))
        LAB.append(lambda c: wobble_text(c, "WER BIST DU?!", 540, 1730, 120 * eback(prog(u, we, we + 0.25)), RED, t, sw=16))
    else:
        LAB.append(lambda c: text_out(c, "AM MORGEN…", 540, 1730, 100 * pop_in(u, 0.05), WHITE, sw=14))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[7] + we, 0.12)],
                cam=dict(z=1.0 + 0.15 * eio(prog(u, we - 0.3, we + 0.4)), fx=lerp(540, 380, eio(prog(u, we - 0.3, we + 0.4))), fy=lerp(980, 920, prog(u, we - 0.3, d))))


def S8(t, u, d):
    w, top, ui = [], [], []
    zb, ve = F(8, 0.15), F(8, 0.55)
    w.append(lambda c: sunny_bg(c, False))
    w.append(lambda c: street_bg(c, 400, sky=False))
    L = lena(x=700, s=1.0, look=(-0.5, 0.3), mouth="wavy", ma=0.8, mirror=True, tears=prog(u, zb, zb + 0.6), tt=t, es=1.0, brow=0.7,
             arm_l=-0.3, arm_r=0.3)
    w.append(lambda c: draw_bob(c, L))
    p = bob(x=260, s=0.9, look=(0.6, 0), mouth="line", ma=0.5, es=1.0, head_rot=0.12)
    w.append(lambda c: draw_bob(c, p))
    hx, hy = head_pos(L)
    ck = prog(u, zb, zb + 0.5)
    ui.append(lambda c: crack_heart(c, hx, hy - 330, 0.9 * pop_in(u, 0.05), ck, t))
    if u > ve:
        mk = pop_in(u, ve, 0.4) * (1 - eo(prog(u, d - 1.2, d - 0.2)))
        ui.append(lambda c: memory_bubble(c, lerp(420, 150, prog(u, d - 1.2, d - 0.2)), lerp(700, 1200, ei(prog(u, d - 1.2, d - 0.2))), 190, mk, t))
        ui.append(lambda c: jar(c, 150, 1420, 0.8, GLOWS[2], prog(u, d - 1.0, d - 0.1), t, None, 1.0))
        LAB.append(lambda c: wobble_text(c, "BESTE FREUNDE…", 540, 1730, 110 * eback(prog(u, ve, ve + 0.25)), PINK, t, sw=16))
    else:
        LAB.append(lambda c: text_out(c, "KNACKS.", 540, 1730, 110 * pop_in(u, zb), TEAR, sw=14))
    return dict(world=w, top=top, ui=ui, post=[lambda c: desat(c, 0.55 * prog(u, zb, zb + 0.6)), lambda c: B.rain(c, t, 0.6 * prog(u, zb, d))],
                cam=dict(z=1.05 + 0.08 * eio(prog(u, 0, d)), fx=lerp(620, 480, prog(u, ve, d)), fy=lerp(900, 980, prog(u, ve, d))))


def S9(t, u, d):
    w, top, ui = [], [], []
    w.append(lambda c: street_bg(c, u * 1500))
    p = bob(x=520, s=0.95, look=(1, 0), mouth="o", ma=1.4, es=1.7, brow=0.9, rot=0.12)
    walk(p, u, 26, 0.7)
    w.append(lambda c: draw_bob(c, p))
    hx, hy = head_pos(p)
    ui.append(lambda c: sweat(c, hx - 120, hy - 60, t) if True else None)
    ui.append(lambda c: speed_lines(c, 300, 1100, -1, 1.0, 8, t))
    ui.append(lambda c: dust(c, t, ST[9] + 0.05, 420, FLOOR, 8, 7))
    LAB.append(lambda c: wobble_text(c, "SCHNELL!", 540 + 8 * math.sin(t * 30), 1730, 130 * eback(prog(u, 0.05, 0.3)), RED, t, sw=16))
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.05 + 0.03 * math.sin(u * 30), fx=560, fy=980, rot=0.02 * math.sin(u * 15)))


def S10(t, u, d):
    w, top, ui = [], [], []
    gl, pr = F(10, 0.3), F(10, 0.77)
    def bg(c):
        street_bg(c, 0)
    w.append(bg)
    w.append(lambda c: shop_front(c, t, 600, 1.0, 1.0 - prog(u, gl, gl + 0.3), "1.000 €" if u > pr else None, pop_in(u, gl, 0.4)))
    p = bob(x=lerp(-100, 250, eo(prog(u, 0, 0.5))), s=0.85, look=(1, -0.4), mouth="o", ma=1.0 + 0.6 * (u > pr), es=1.3 + 0.5 * (u > pr),
            brow=0.8, arm_l=-0.4, arm_r=2.0 if u > 0.5 else 0.3)
    w.append(lambda c: draw_bob(c, p))
    if u > pr:
        ui.append(lambda c: text_out(c, "!!", 250, 820, 120 * pop_in(u, pr), RED, sw=12))
        LAB.append(lambda c: wobble_text(c, "1.000 EURO!", 540, 1730, 130 * eback(prog(u, pr, pr + 0.25)), RED, t, sw=18))
    else:
        LAB.append(lambda c: wobble_text(c, "BOB & LENA", 540, 1730, 120 * eback(prog(u, gl, gl + 0.25)), PINK, t, sw=16))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[10] + pr, 0.15, (1, 0.4, 0.4))],
                cam=dict(z=1.0 + 0.25 * eio(prog(u, gl, pr + 0.3)), fx=lerp(540, 470, eio(prog(u, gl, pr + 0.3))), fy=lerp(1050, 1090, eio(prog(u, gl, pr + 0.3)))))


def S11(t, u, d):
    w, top, ui = [], [], []
    a1, a2, a3, nr = F(11, 0.33), F(11, 0.5), F(11, 0.62), F(11, 0.82)
    w.append(lambda c: shop_inside(c, t, 0.2))
    Kv = kev(x=820, y=FLOOR - 300, s=0.9, look=(-0.5, 0), mouth="grin", ma=1.2, mirror=True, arm_l=-0.3, arm_r=0.3)
    w.append(lambda c: draw_bob(c, Kv))
    w.append(lambda c: counter_desk(c, 700, 760))
    amt = 12 if u < a1 else (312 if u < a2 else (451 if u < a3 else 612))
    w.append(lambda c: register(c, 870, FLOOR - 320, f"{amt} €", GREEN if u < nr else RED))
    def flying(c):
        for k, (t0, fn) in enumerate(((a1, "tr"), (a2, "sh"), (a3, "ei"))):
            if u < t0 - 0.5:
                continue
            f = eo(clamp((u - t0 + 0.5) / 0.5))
            x = lerp(250, 560 + k * 60, f); y = lerp(1250, 1150 - k * 20, f) - 200 * math.sin(math.pi * f)
            if fn == "tr":
                trampoline(c, x, y + 30, 0.35)
            elif fn == "sh":
                gold_shoes(c, x, y, 0.2)
            else:
                ice_mountain(c, x, y - 40, 0.4)
    w.append(flying)
    p = bob(x=230, s=0.9, look=(0.6, -0.1), mouth="o", ma=0.8, es=1.3, arm_l=-0.4, arm_r=1.8 + 0.4 * math.sin(u * 10))
    if u > nr:
        p.update(mouth="wavy", es=1.0, brow=0.8, arm_r=0.3, tears=0.6, tt=t)
    w.append(lambda c: draw_bob(c, p))
    for t0 in (a1, a2, a3):
        ui.append(lambda c, t0=t0: coin_burst(c, t, ST[11] + t0, 870, FLOOR - 460, 6, int(t0 * 10)))
    if u > nr:
        LAB.append(lambda c: wobble_text(c, "ZU WENIG!", 540, 1730, 130 * eback(prog(u, nr, nr + 0.25)), RED, t, sw=18))
    else:
        LAB.append(lambda c: wobble_text(c, "ALLES ZURÜCK!", 540, 1730, 110 * eback(prog(u, 0.1, 0.35)), YEL, t, sw=16))
    return dict(world=w, top=top, ui=ui, post=[lambda c: desat(c, 0.4 * prog(u, nr, d))],
                cam=dict(z=1.0 + 0.08 * eio(prog(u, nr - 0.2, d)), fx=lerp(540, 600, prog(u, 0, d)), fy=980))


def S12(t, u, d):
    w, top, ui = [], [], []
    tu, ge = F(12, 0.15), F(12, 0.72)
    w.append(lambda c: shop_inside(c, t, 0.2))
    # door light from left
    dk = eo(prog(u, tu - 0.2, tu + 0.4))
    def door(c):
        rrect(c, 20, FLOOR - 700, 300, 700, 8); fill_out(c, rgb("1d1233"), 9)
        c.new_path(); c.rectangle(30, FLOOR - 690, 280, 690); c.set_source_rgba(1, 0.92, 0.6, 0.9 * dk); c.fill()
        rrect(c, 30, FLOOR - 690, 280 * (1 - 0.85 * dk), 690, 6); fill_out(c, rgb("6B3A7A"), 8)
    w.append(door)
    Kv = kev(x=820, y=FLOOR - 300, s=0.9, look=(-0.7, 0), mouth="o" if u > ge else "grin", ma=1.3, mirror=True, es=1.0 + 0.8 * (u > ge),
             brow=0.9 if u > ge else None)
    w.append(lambda c: draw_bob(c, Kv))
    w.append(lambda c: counter_desk(c, 720, 720))
    if u > ge:
        mk = eback(prog(u, ge, ge + 0.3))
        w.append(lambda c: money_stack(c, 640, FLOOR - 300, mk, 8))
    lx = lerp(170, 470, eo(prog(u, tu + 0.2, ge)))
    L = lena(x=lx, s=0.95, look=(1, 0), mouth="line", ma=0.6, es=1.0, brow=-0.5, arm_r=2.0 if u > ge - 0.3 else 0.3)
    if tu + 0.2 < u < ge - 0.1:
        walk(L, u, 12, 0.35)
        L["arm_r"] = 1.2
    if u > tu:
        w.append(lambda c: draw_bob(c, L))
    p = bob(x=200, s=0.75, look=(0.8, 0), mouth="o", ma=1.0, es=1.5, y=FLOOR + 20)
    if u > tu:
        p["x"] = lerp(200, 70, eo(prog(u, tu, tu + 0.5))); p["look"] = (-0.3, 0)
    top.append(lambda c: draw_bob(c, p))
    if u > ge:
        ui.append(lambda c: [bill(c, 640 + 120 * math.cos(k * 1.3), 1080 - 200 * prog(u, ge, d) - 50 * k, t * 2 + k, 0.6) for k in range(4)])
        LAB.append(lambda c: wobble_text(c, "KLATSCH!", 540, 1730, 130 * eback(prog(u, ge, ge + 0.25)), GREEN, t, sw=18))
    elif u > tu:
        LAB.append(lambda c: wobble_text(c, "LENA?!", 540, 1730, 130 * eback(prog(u, tu, tu + 0.25)), LENA_C, t, sw=16))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[12] + ge, 0.12, (0.8, 1, 0.8))],
                cam=dict(z=1.0 + 0.1 * eio(prog(u, ge - 0.3, d)), fx=lerp(400, 600, prog(u, 0, d)), fy=980))


def S13(t, u, d):
    w, top, ui = [], [], []
    ka, gi = F(13, 0.06), F(13, 0.36)
    w.append(lambda c: shop_inside(c, t, 0.1))
    p = bob(x=360, y=FLOOR + 10, s=0.95, sit=0.0, look=(0.3, -0.5), mouth="o", ma=1.0, es=1.2, arm_l=-0.4, arm_r=0.4,
            stars=prog(u, gi, d) * 0.8)
    w.append(lambda c: draw_bob(c, p))
    L = lena(x=740, s=0.95, look=(-0.6, -0.4), mouth="smile", ma=0.7, mirror=True, arm_l=-0.3, arm_r=2.6)
    w.append(lambda c: draw_bob(c, L))
    lhx, lhy = head_pos(L)
    ph = head_pos(p)
    tilt = eo(prog(u, gi - 0.3, gi + 0.2))
    jx, jy = lhx - 150, lhy - 80
    fl = 1 - prog(u, gi, d - 0.2)
    top.append(lambda c: jar(c, jx, jy, 0.85, GLOWS[1], fl, t, None, 1.2, icon=ico_friends if fl > 0.4 else None, rot=-2.2 * tilt))
    if u > gi:
        def stream(c):
            sx, sy = jx - 170 * 0.85, jy - 120
            pts = []
            for k in range(20):
                f = k / 19
                pts.append((lerp(sx, ph[0], f), lerp(sy, ph[1] - 140, f) - 120 * math.sin(math.pi * f) + 10 * math.sin(t * 12 + f * 9)))
            line(c, pts, 34, GLOWS[1], 0.85)
            line(c, pts, 14, WHITE, 0.8)
            for k in range(6):
                ff = (t * 1.5 + k / 6) % 1
                x, y = pts[int(ff * 19)]
                sparkle(c, x, y, 16)
        top.append(stream)
        ui.append(lambda c: [heart(c, ph[0] + 140 * math.cos(t * 2 + k * 2.1), ph[1] - 160 + 60 * math.sin(t * 3 + k), 0.35, PINK) for k in range(3)])
        LAB.append(lambda c: wobble_text(c, "ZURÜCK!", 540, 1730, 130 * eback(prog(u, gi, gi + 0.25)), GLOWS[1], t, sw=16))
    else:
        LAB.append(lambda c: wobble_text(c, "GEKAUFT!", 540, 1730, 120 * eback(prog(u, ka, ka + 0.25)), GREEN, t, sw=16))
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.05 + 0.1 * eio(prog(u, 0, d)), fx=lerp(560, 480, prog(u, 0, d)), fy=lerp(960, 880, prog(u, 0, d))))


def S14(t, u, d):
    w, top, ui = [], [], []
    er, um = F(14, 0.1), F(14, 0.55)
    w.append(lambda c: shop_inside(c, t, 0.1))
    hk = eo(prog(u, um - 0.3, um + 0.3))
    p = bob(x=lerp(330, 470, hk), s=0.95, look=(0.6, 0) if u < um else (0.3, 0), mouth="grin", ma=1.0, happy=u > um, es=1.4 if u < um else 1.0,
            arm_l=-0.5 if u < um else -0.6, arm_r=lerp(0.5, 2.0, hk), tears=0.5 if u > um else 0, tt=t, blush=0.6)
    L = lena(x=lerp(750, 610, hk), s=0.95, look=(-0.6, 0), mouth="grin", ma=1.0, happy=u > um, mirror=True, arm_l=-0.3, arm_r=lerp(0.3, 2.0, hk), blush=0.7)
    w.append(lambda c: draw_bob(c, L)); w.append(lambda c: draw_bob(c, p))
    hx, hy = head_pos(p)
    if u < um + 0.3:
        mk = pop_in(u, er, 0.4) * (1 - prog(u, um, um + 0.3))
        ui.append(lambda c: memory_bubble(c, hx - 80, hy - 360, 150, mk, t))
        ui.append(lambda c: [jar(c, hx + 260 * math.cos(t * 2 + k * 2.1), hy - 300 + 70 * math.sin(t * 2 + k * 2.1), 0.45 * mk, GLOWS[k], 0.9, t + k, None, 1,
                                 icon=(ico_cake, ico_sun, ico_tooth)[k]) for k in range(3)])
    if u > um:
        ui.append(lambda c: hearts_burst(c, t, ST[14] + um, 540, 900, 10, 4, 320))
        LAB.append(lambda c: wobble_text(c, "UMARMUNG!", 540, 1730, 130 * eback(prog(u, um, um + 0.25)), PINK, t, sw=16))
    else:
        LAB.append(lambda c: wobble_text(c, "ER ERINNERT SICH!", 540, 1730, 100 * eback(prog(u, er, er + 0.25)), YEL, t, sw=16))
    return dict(world=w, top=top, ui=ui, post=[lambda c: vignette(c, (0.5, 0.1, 0.3), 0.25)],
                cam=dict(z=1.05 + 0.12 * eio(prog(u, um - 0.3, d)), fx=540, fy=lerp(960, 900, prog(u, um - 0.3, d))))


def S15(t, u, d):
    w, top, ui = [], [], []
    ne, la = F(15, 0.26), F(15, 0.43)
    w.append(lambda c: shop_inside(c, t, 0.65, newjar=1.0))
    nk = pop_in(u, ne - 0.2, 0.5)
    jx = -40 + 3 * 165
    def nj(c):
        g = 0.8 + 0.2 * math.sin(t * 6)
        jar(c, jx, 692, 0.75 * max(0.01, nk), LENA_C, 1.0, t, None, 1.8 * g, icon=ico_friends)
    w.append(nj)
    if u > la:
        def tag(c):
            k = pop_in(u, la, 0.35)
            c.save(); c.translate(jx, 820); c.scale(k, k); c.rotate(-0.05)
            rrect(c, -230, -50, 460, 130, 14); fill_out(c, rgb("FFF6DA"), 7)
            text_out(c, "LENAS ERINNERUNG:", 0, -5, 38, OUT, sw=1)
            text_out(c, "Der Tag mit Bob", 0, 50, 40, RED, sw=1)
            c.restore()
        ui.append(tag)
        LAB.append(lambda c: wobble_text(c, "LENAS ERINNERUNG?!", 540, 1730, 95 * eback(prog(u, la, la + 0.25)), LENA_C, t, sw=16))
    else:
        LAB.append(lambda c: text_out(c, "pssst…", 540, 1730, 100 * pop_in(u, 0.1), GREY, sw=14))
    return dict(world=w, top=top, ui=ui, post=[lambda c: vignette(c, (0, 0, 0), 0.6)],
                cam=dict(z=1.0 + 0.55 * eio(prog(u, 0.1, la + 0.5)), fx=lerp(540, jx, eio(prog(u, 0.1, la + 0.5))), fy=lerp(980, 680, eio(prog(u, 0.1, la + 0.5)))))


def S16(t, u, d):
    w, top, ui = [], [], []
    ei2, re = F(16, 0.2), F(16, 0.62)
    w.append(lambda c: street_bg(c, 200))
    w.append(lambda c: (c.new_path(), c.rectangle(-600, -600, W + 1200, H + 1200), c.set_source_rgba(0.95, 0.5, 0.3, 0.25), c.fill()))
    L = lena(x=700, s=0.95, look=(-0.5, -0.2), mouth="smile", ma=0.6, happy=False, mirror=True, es=1.0, brow=0.3)
    p = bob(x=330, s=0.95, look=(0.6, 0), mouth="wavy", ma=0.7, es=1.2, brow=0.8, tears=prog(u, re, d), tt=t)
    w.append(lambda c: draw_bob(c, L)); w.append(lambda c: draw_bob(c, p))
    lhx, lhy = head_pos(L)
    if u > ei2:
        ui.append(lambda c: text_out(c, "?", lhx + 30, lhy - 300 - 15 * math.sin(t * 3), 170 * pop_in(u, ei2), WHITE, sw=14))
    hx, hy = head_pos(p)
    ui.append(lambda c: crack_heart(c, hx, hy - 320, 0.6 * pop_in(u, re - 0.3), prog(u, re, re + 0.5), t))
    if u > re:
        LAB.append(lambda c: wobble_text(c, "FÜR IHN GEOPFERT.", 540, 1730, 95 * eback(prog(u, re, re + 0.25)), TEAR, t, sw=16))
    else:
        LAB.append(lambda c: text_out(c, "SIE KENNT IHN NICHT MEHR…", 540, 1730, 72 * pop_in(u, 0.1), WHITE, sw=12))
    return dict(world=w, top=top, ui=ui, post=[lambda c: desat(c, 0.3 + 0.3 * prog(u, re, d))],
                cam=dict(z=1.0 + 0.15 * eio(prog(u, 0, d)), fx=lerp(540, 450, prog(u, 0, d)), fy=lerp(980, 900, prog(u, 0, d))))


def S17(t, u, d):
    w, top, ui = [], [], []
    schreib = F(17, 0.55)
    folge = F(17, 0.85)
    w.append(lambda c: shop_inside(c, t))
    p = bob(x=540, s=0.9, mouth="grin", ma=1.0, happy=True, arm_l=-2.4, arm_r=2.4)
    w.append(lambda c: draw_bob(c, p))
    kq = prog(u, 0, 0.3)

    def endcard(c):
        c.set_source_rgba(0.04, 0.04, 0.12, 0.72 * kq); c.paint()
        s1 = max(0.001, eback(prog(u, 0.05, 0.35)))
        text_out(c, "Welche Erinnerung", 540, 500, 80 * s1, WHITE)
        text_out(c, "würdest du NIE", 540, 620, 92 * s1, YEL, sw=20)
        text_out(c, "verkaufen?", 540, 740, 84 * s1, WHITE)
        s2 = max(0.001, eback(prog(u, 0.4, 0.7)))
        jar(c, 540, 1110, 1.1 * s2, GLOWS[1], 1.0, t, None, 1.2, icon=ico_friends)
        s3 = max(0.001, eback(prog(u, schreib, schreib + 0.3)))
        text_out(c, "Schreib's in die Kommentare!", 540, 1250, 56 * s3, YEL)
        s4 = max(0.001, eback(prog(u, folge, folge + 0.3)))
        pul = 1 + 0.06 * math.sin(max(0, u - folge - 0.3) * 8)
        c.save(); c.translate(540, 1420); c.scale(s4 * pul, s4 * pul)
        rrect(c, -330, -75, 660, 150, 75); fill_out(c, RED, 8)
        c.restore()
        text_out(c, "+ Folge Bob", 540, 1445, 72 * s4 * pul, WHITE, sw=10)
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.0), post=[endcard])


FNS = [S0, S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16, S17]
IMPACTS += [(FA(0, 0.7), 0.4), (FA(1, 0.13), 0.5), (FA(3, 0.75), 0.4), (FA(4, 0.85), 0.5), (FA(6, 0.3), 0.5),
            (FA(7, 0.78), 0.4), (FA(10, 0.77), 0.5), (FA(11, 0.82), 0.5), (FA(12, 0.72), 0.6), (FA(15, 0.43), 0.4)]


def frame(ctx, t):
    B.CAPTIONS = CAPTIONS; B.IMPACTS[:] = IMPACTS
    LAB.clear()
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
    ctx.save()
    ctx.translate(540 + sx, 960 + sy); ctx.scale(z, z); ctx.translate(-fx, -fy)
    for f in r.get("ui", []):
        f(ctx)
    ctx.restore()
    for f in r.get("post", []):
        f(ctx)
    for f in LAB:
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
        os.makedirs("stills20", exist_ok=True)
        for ts in sys.argv[2:]:
            render_png(float(ts), f"stills20/f_{float(ts):05.2f}.png")
    elif sys.argv[1] == "st":
        print(ST, DUR)
    else:
        render_range(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
