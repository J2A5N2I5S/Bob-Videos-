#!/usr/bin/env python3
"""Was wäre, wenn dein Spiegelbild dir 5 Sekunden voraus wäre? – TEIL 2: Spiegel-Bob steigt aus dem Spiegel (>60 s)"""
import sys, os, math, random, subprocess
import cairo
import bob as B
from bob import (W, H, FPS, FLOOR, S, rgb, clamp, lerp, prog, eo, ei, eio, eback, bob, walk, draw_bob,
                 dust, hearts_burst, sparkle, heart, text_out, rrect, fill_out, line, background, head_pos,
                 star, rain, OUT, WHITE, YEL, GOLD, GREEN, GREY, RED, BLUE, PINK, SKIN, TEAR, FONT)
from bob3 import hand_pos, sweat, speed_lines, puff
from bob4 import tree, park_ground, house, skyline
from bob5 import bed, blanket, zzz
from bob6 import overlay
from bob8 import bulb
from bob9 import mirror_frame, confetti
from bob11 import sunny_bg
from bob12 import lena, vignette, desk, wink, street_bg
from bob13 import bedroom_bg, desat, flash, school_front, classroom_bg
from bob14 import say, pop_in, wobble_text, talk

# voiceover segments (start, end in VO file) – one per sentence (from word-level transcript)
SEGS = [(0.0, 5.14), (5.14, 9.5), (9.5, 13.82), (13.82, 19.48), (19.48, 23.6), (23.6, 26.62),
        (26.62, 30.8), (30.8, 34.28), (34.28, 39.8), (39.8, 42.76), (42.76, 47.0), (47.0, 50.92),
        (50.92, 54.68), (54.68, 59.92), (59.92, 63.16), (63.16, 69.66), (69.66, 75.04)]
PADS = [0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.4, 0.3, 0.3, 0.3, 0.3, 0.3, 0.4, 0.4, 0.6, 1.8]
VO_DELAY = 0.05
ST = [0.0]
for (a, b), pd in zip(SEGS, PADS):
    ST.append(round(ST[-1] + (b - a) + pd, 2))
DUR = ST[-1]


def V(i, vo_t):
    return ST[i] + VO_DELAY + (vo_t - SEGS[i][0])


def U(i, vo_t):
    return V(i, vo_t) - ST[i]


LILA = rgb("8E5BD6"); MINT = rgb("5FE0C0"); EVIL = rgb("FF3B5C")


# ------------------------------------------------------------------ helpers
def sbob(**kw):
    """Spiegel-Bob: looks like Bob, but mirrored with a sly brow"""
    d = dict(mirror=True, brow=-0.7, mouth="grin", ma=0.7); d.update(kw); return bob(**d)


def evil_eyes(ctx, p, a=1.0):
    if a <= 0:
        return
    hx, hy = head_pos(p); s = p["s"]
    for sg in (-1, 1):
        g = cairo.RadialGradient(hx + sg * 62 * s, hy - 15 * s, 0, hx + sg * 62 * s, hy - 15 * s, 70 * s)
        g.add_color_stop_rgba(0, 1, 0.2, 0.3, 0.7 * a); g.add_color_stop_rgba(1, 1, 0.2, 0.3, 0)
        ctx.set_source(g); ctx.arc(hx + sg * 62 * s, hy - 15 * s, 70 * s, 0, 2 * math.pi); ctx.fill()


def crack_lines(ctx, cx, cy, k, r=80, n=8, seed=2, col=WHITE, w=5):
    if k <= 0:
        return
    rnd = random.Random(seed)
    for i in range(n):
        an = i * 2 * math.pi / n + rnd.uniform(-0.3, 0.3)
        pts = [(cx, cy)]
        for j in range(1, 4):
            rr = r * j * k
            pts.append((cx + math.cos(an + rnd.uniform(-0.25, 0.25)) * rr, cy + math.sin(an + rnd.uniform(-0.25, 0.25)) * rr))
        line(ctx, pts, w, col, 0.9)


def shards(ctx, t, t0, x, y, n=18, col=(0.75, 0.88, 1.0), power=1.0, seed=4, grav=1600):
    d = t - t0
    if d < 0 or d > 1.8:
        return
    rnd = random.Random(seed)
    for i in range(n):
        an = rnd.uniform(0, 2 * math.pi); sp = rnd.uniform(500, 1300) * power
        px = x + math.cos(an) * sp * d; py = y + math.sin(an) * sp * d + 0.5 * grav * d * d
        sz = rnd.uniform(18, 46)
        ctx.save(); ctx.translate(px, py); ctx.rotate(d * rnd.uniform(-9, 9))
        ctx.new_path(); ctx.move_to(-sz, -sz * 0.4); ctx.line_to(sz * 0.7, -sz * 0.7); ctx.line_to(sz * 0.2, sz); ctx.close_path()
        ctx.set_source_rgba(*col, 0.9 * (1 - d / 1.8)); ctx.fill_preserve()
        ctx.set_source_rgba(1, 1, 1, 0.9 * (1 - d / 1.8)); ctx.set_line_width(3); ctx.stroke()
        ctx.restore()


def ghost_hand(ctx, x, y, s=1.0, rot=0.0, col=RED):
    ctx.new_path(); ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s)
    for k in range(4):
        an = -0.6 + k * 0.4
        line(ctx, [(0, 0), (math.cos(an) * 70, math.sin(an) * 70)], 30, OUT)
        line(ctx, [(0, 0), (math.cos(an) * 70, math.sin(an) * 70)], 16, SKIN)
    ctx.new_path(); ctx.arc(0, 0, 42, 0, 2 * math.pi); fill_out(ctx, SKIN, 8)
    ctx.restore()


def arm_from(ctx, x0, y0, x1, y1, col=RED):
    line(ctx, [(x0, y0), (x1, y1)], 46, OUT)
    line(ctx, [(x0, y0), (x1, y1)], 30, col)


def mirror_world_bg(ctx, t, off=0.0):
    g = cairo.LinearGradient(0, 0, 0, FLOOR)
    g.add_color_stop_rgb(0, 0.35, 0.12, 0.55); g.add_color_stop_rgb(1, 0.78, 0.45, 0.9)
    ctx.rectangle(-600, -600, W + 1200, FLOOR + 600); ctx.set_source(g); ctx.fill()
    # green moon & floating glass shards in sky
    ctx.new_path(); ctx.arc(250, 380, 90, 0, 2 * math.pi); ctx.set_source_rgb(*MINT); ctx.fill()
    for i in range(7):
        x = (130 + i * 170 + off * 0.2) % 1300 - 100; y = 520 + 90 * math.sin(t * 1.3 + i * 1.7)
        ctx.save(); ctx.translate(x, y); ctx.rotate(t * 0.6 + i)
        ctx.new_path(); ctx.move_to(-30, -12); ctx.line_to(22, -22); ctx.line_to(6, 30); ctx.close_path()
        ctx.set_source_rgba(0.85, 0.95, 1, 0.55); ctx.fill(); ctx.restore()
    skyline(ctx, -off, base=FLOOR - 40, a=0.35, sc=0.9, seed=8)
    ctx.rectangle(-600, FLOOR - 40, W + 1200, H); ctx.set_source_rgb(*rgb("2BA889")); ctx.fill()
    line(ctx, [(-600, FLOOR - 40), (W + 600, FLOOR - 40)], 8, MINT)


def rev_text(ctx, txt, x, y, size, col=WHITE, a=1.0):
    ctx.save(); ctx.translate(x, y); ctx.scale(-1, 1); text_out(ctx, txt, 0, 0, size, col, a); ctx.restore()


def rev_sign(ctx, x, y, txt, sc=1.0, w=420):
    if sc <= 0.01:
        return
    ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc)
    line(ctx, [(0, 60), (0, FLOOR - y)], 18, rgb("6b5a8a"))
    rrect(ctx, -w / 2, -70, w, 140, 24); fill_out(ctx, rgb("FFE9A8"), 8)
    rev_text(ctx, txt, 0, 26, 72, OUT)
    ctx.restore()


def clock(ctx, x, y, r, t, rev=True, sc=1.0):
    if sc <= 0.01:
        return
    ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc)
    ctx.new_path(); ctx.arc(0, 0, r, 0, 2 * math.pi); fill_out(ctx, WHITE, 10)
    for k in range(12):
        an = k * math.pi / 6
        line(ctx, [(math.cos(an) * r * 0.8, math.sin(an) * r * 0.8), (math.cos(an) * r * 0.92, math.sin(an) * r * 0.92)], 8)
    sg = -1 if rev else 1
    line(ctx, [(0, 0), (math.sin(sg * t * 6) * r * 0.75, -math.cos(sg * t * 6) * r * 0.75)], 10, RED)
    line(ctx, [(0, 0), (math.sin(sg * t * 0.6) * r * 0.5, -math.cos(sg * t * 0.6) * r * 0.5)], 14)
    ctx.new_path(); ctx.arc(0, 0, 12, 0, 2 * math.pi); ctx.set_source_rgb(*OUT); ctx.fill()
    ctx.restore()


def sandwich(ctx, x, y, s=1.0, bite=0.0):
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s)
    ctx.push_group()
    rrect(ctx, -80, -20, 160, 40, 14); fill_out(ctx, rgb("E8C07A"), 6)
    ctx.new_path(); ctx.rectangle(-86, -34, 172, 14); ctx.set_source_rgb(*GREEN); ctx.fill()
    ctx.new_path(); ctx.rectangle(-80, -44, 160, 12); ctx.set_source_rgb(*rgb("FF8FA0")); ctx.fill()
    rrect(ctx, -80, -78, 160, 36, 14); fill_out(ctx, rgb("E8C07A"), 6)
    if bite > 0:
        ctx.set_operator(cairo.OPERATOR_CLEAR)
        for k in range(int(1 + bite * 2)):
            ctx.new_path(); ctx.arc(80 - k * 10, -30 - k * 18, 34, 0, 2 * math.pi); ctx.fill()
        ctx.set_operator(cairo.OPERATOR_OVER)
    ctx.pop_group_to_source(); ctx.paint()
    ctx.restore()


def pencil(ctx, x, y, rot=0.6, s=1.0):
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s)
    rrect(ctx, -12, -110, 24, 110, 4); fill_out(ctx, YEL, 5)
    ctx.new_path(); ctx.move_to(-12, 0); ctx.line_to(12, 0); ctx.line_to(0, 30); ctx.close_path(); fill_out(ctx, SKIN, 5)
    ctx.restore()


def ferris(ctx, x, y, r, t, a=1.0):
    ctx.save(); ctx.translate(x, y)
    line(ctx, [(-r * 0.6, FLOOR - y), (0, 0), (r * 0.6, FLOOR - y)], 22, rgb("5a5a8a"), a)
    ctx.new_path(); ctx.arc(0, 0, r, 0, 2 * math.pi); ctx.set_source_rgba(*rgb("FFD86B"), a); ctx.set_line_width(14); ctx.stroke()
    rot = t * 0.35
    cols = [RED, BLUE, GREEN, PINK, YEL, LILA, rgb("F28C38"), MINT]
    for k in range(8):
        an = rot + k * math.pi / 4
        line(ctx, [(0, 0), (math.cos(an) * r, math.sin(an) * r)], 7, rgb("FFE9A8"), a)
        cx, cy = math.cos(an) * r, math.sin(an) * r
        rrect(ctx, cx - 38, cy, 76, 60, 14); ctx.set_source_rgba(*cols[k], a); ctx.fill_preserve()
        ctx.set_source_rgba(*OUT, a); ctx.set_line_width(6); ctx.stroke()
        if int(t * 4 + k) % 2 == 0:
            ctx.new_path(); ctx.arc(cx, cy, 9, 0, 2 * math.pi); ctx.set_source_rgba(1, 1, 0.8, a); ctx.fill()
    ctx.new_path(); ctx.arc(0, 0, 30, 0, 2 * math.pi); ctx.set_source_rgba(*GOLD, a); ctx.fill()
    ctx.restore()


def fair_bg(ctx, t):
    g = cairo.LinearGradient(0, 0, 0, FLOOR)
    g.add_color_stop_rgb(0, 0.08, 0.06, 0.25); g.add_color_stop_rgb(1, 0.45, 0.2, 0.45)
    ctx.rectangle(-600, -600, W + 1200, FLOOR + 600); ctx.set_source(g); ctx.fill()
    rnd = random.Random(11)
    for i in range(30):
        sx, sy = rnd.uniform(-200, 1280), rnd.uniform(-200, 600)
        ctx.new_path(); ctx.arc(sx, sy, rnd.uniform(2, 5) * (0.7 + 0.3 * math.sin(t * 3 + i)), 0, 2 * math.pi)
        ctx.set_source_rgba(1, 1, 1, 0.8); ctx.fill()
    ferris(ctx, 820, FLOOR - 820, 420, t, 0.9)
    # light strings
    for row, yy in enumerate((260, 340)):
        pts = [(-100 + k * 60, yy + 40 * math.sin(k * 0.3 + row)) for k in range(22)]
        line(ctx, pts, 4, rgb("3a3a5a"))
        for k, (px, py) in enumerate(pts):
            on = (int(t * 5) + k + row) % 3 != 0
            ctx.new_path(); ctx.arc(px, py + 12, 11, 0, 2 * math.pi)
            ctx.set_source_rgba(*((YEL, PINK, MINT)[k % 3]), 1.0 if on else 0.35); ctx.fill()
    ctx.rectangle(-600, FLOOR, W + 1200, H); ctx.set_source_rgb(*rgb("5a4030")); ctx.fill()
    line(ctx, [(-600, FLOOR), (W + 600, FLOOR)], 8, rgb("8a6a50"))


def tent(ctx, x, sc=1.0, door=0.0, t=0.0):
    ctx.save(); ctx.translate(x, FLOOR); ctx.scale(sc, sc)
    ctx.new_path(); ctx.move_to(-360, 0); ctx.line_to(-360, -520); ctx.line_to(0, -860); ctx.line_to(360, -520); ctx.line_to(360, 0)
    ctx.close_path(); fill_out(ctx, WHITE, 10)
    ctx.save(); ctx.new_path(); ctx.move_to(-360, 0); ctx.line_to(-360, -520); ctx.line_to(0, -860); ctx.line_to(360, -520); ctx.line_to(360, 0)
    ctx.close_path(); ctx.clip()
    for k in range(-6, 7, 2):
        ctx.new_path(); ctx.move_to(k * 60, -900); ctx.line_to(k * 60 + 60, -900); ctx.line_to(k * 60 + 60, 0); ctx.line_to(k * 60, 0); ctx.close_path()
        ctx.set_source_rgb(*RED); ctx.fill()
    ctx.restore()
    ctx.new_path(); ctx.move_to(-360, 0); ctx.line_to(-360, -520); ctx.line_to(0, -860); ctx.line_to(360, -520); ctx.line_to(360, 0)
    ctx.set_source_rgb(*OUT); ctx.set_line_width(10); ctx.stroke()
    rrect(ctx, -140, -360, 280, 360, 30); fill_out(ctx, rgb("1a1030"), 8)
    ctx.save(); rrect(ctx, -140, -360, 280, 360, 30); ctx.clip()
    for k in range(3):
        ctx.new_path(); ctx.rectangle(-120 + k * 85, -330, 70, 330); ctx.set_source_rgba(0.6, 0.8, 1, 0.25 + 0.15 * math.sin(t * 4 + k)); ctx.fill()
    ctx.restore()
    rrect(ctx, -320, -640, 640, 130, 30); fill_out(ctx, rgb("2b1d55"), 9, GOLD)
    for k in range(12):
        on = (int(t * 6) + k) % 2
        ctx.new_path(); ctx.arc(-290 + k * 52.7, -655, 10, 0, 2 * math.pi); ctx.set_source_rgba(*YEL, 1 if on else 0.3); ctx.fill()
    text_out(ctx, "SPIEGELKABINETT", 0, -555, 58, YEL, sw=10)
    ctx.restore()


def hall_bg(ctx, t):
    ctx.new_path(); ctx.rectangle(-600, -600, W + 1200, FLOOR + 600); ctx.set_source_rgb(*rgb("16123a")); ctx.fill()
    for k in range(8):
        ctx.new_path(); ctx.arc(540, -200, 400 + k * 160, 0, math.pi); ctx.set_source_rgba(0.5, 0.4, 1, 0.04); ctx.set_line_width(60); ctx.stroke()
    ctx.rectangle(-600, FLOOR, W + 1200, H); ctx.set_source_rgb(*rgb("2a2060")); ctx.fill()
    for k in range(-6, 12):
        line(ctx, [(540 + (k - 3) * 40, FLOOR), (540 + (k - 3) * 260, H + 200)], 4, rgb("3d3480"))


def panel(ctx, x0, y0, w, h, fn, glow=0.0, crack=0.0, frame=GOLD):
    rrect(ctx, x0 - 16, y0 - 16, w + 32, h + 32, 20); fill_out(ctx, frame, 7)
    ctx.save(); rrect(ctx, x0, y0, w, h, 12); ctx.clip()
    g = cairo.LinearGradient(x0, y0, x0 + w, y0 + h)
    g.add_color_stop_rgb(0, 0.30, 0.33, 0.6); g.add_color_stop_rgb(1, 0.18, 0.2, 0.45)
    ctx.set_source(g); ctx.paint()
    fn(ctx)
    ctx.set_source_rgba(0.6, 0.8, 1.0, 0.12); ctx.paint()
    ctx.new_path(); ctx.move_to(x0 + w * 0.15, y0); ctx.line_to(x0 + w * 0.3, y0); ctx.line_to(x0 - w * 0.2, y0 + h); ctx.line_to(x0 - w * 0.35, y0 + h)
    ctx.close_path(); ctx.set_source_rgba(1, 1, 1, 0.1); ctx.fill()
    if glow > 0:
        ctx.set_source_rgba(1, 0.2, 0.3, 0.3 * glow); ctx.paint()
    ctx.restore()
    crack_lines(ctx, x0 + w / 2, y0 + h * 0.4, crack, min(w, h) * 0.2, 7, int(x0) % 7)


def hamster(ctx, x, y, s, t, a=1.0):
    if s <= 0.01:
        return
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s)
    ctx.push_group()
    for sg in (-1, 1):
        ctx.new_path(); ctx.arc(sg * 70, -120, 34, 0, 2 * math.pi); fill_out(ctx, rgb("E8A860"), 7)
        ctx.new_path(); ctx.arc(sg * 70, -120, 16, 0, 2 * math.pi); ctx.set_source_rgb(*PINK); ctx.fill()
    ctx.new_path(); ctx.save(); ctx.scale(1.15, 1); ctx.arc(0, -40, 110, 0, 2 * math.pi); ctx.restore(); fill_out(ctx, rgb("E8A860"), 8)
    ctx.new_path(); ctx.save(); ctx.scale(1.2, 0.8); ctx.arc(0, 0, 70, 0, 2 * math.pi); ctx.restore(); ctx.set_source_rgb(*rgb("FFF0D8")); ctx.fill()
    for sg in (-1, 1):
        ctx.new_path(); ctx.arc(sg * 42, -60, 14, 0, 2 * math.pi); ctx.set_source_rgb(*OUT); ctx.fill()
        ctx.new_path(); ctx.arc(sg * 42 - 4, -64, 5, 0, 2 * math.pi); ctx.set_source_rgb(1, 1, 1); ctx.fill()
        ctx.new_path(); ctx.arc(sg * 75, -20, 18, 0, 2 * math.pi); ctx.set_source_rgba(1, 0.5, 0.6, 0.6); ctx.fill()
    ctx.new_path(); ctx.arc(0, -30, 9, 0, 2 * math.pi); ctx.set_source_rgb(*PINK); ctx.fill()
    # cookie
    ctx.new_path(); ctx.arc(0, 40, 42, 0, 2 * math.pi); fill_out(ctx, rgb("C68B59"), 6)
    for cx, cy in ((-14, 28), (12, 48), (16, 22)):
        ctx.new_path(); ctx.arc(cx, cy, 6, 0, 2 * math.pi); ctx.set_source_rgb(*rgb("5a3520")); ctx.fill()
    ctx.pop_group_to_source(); ctx.paint_with_alpha(a)
    ctx.restore()


def puddle(ctx, x, y, w, k=0.0):
    ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.22)
    ctx.new_path(); ctx.arc(0, 0, w, 0, 2 * math.pi); fill_out(ctx, rgb("7ab6ff"), 10)
    ctx.restore()


def window_frame(ctx, x, y, w, h):
    rrect(ctx, x - w / 2 - 18, y - h / 2 - 18, w + 36, h + 36, 12); fill_out(ctx, rgb("E8D5B7"), 8)
    rrect(ctx, x - w / 2, y - h / 2, w, h, 8); fill_out(ctx, rgb("9fd3ff"), 6)
    line(ctx, [(x, y - h / 2), (x, y + h / 2)], 10, rgb("E8D5B7")); line(ctx, [(x - w / 2, y), (x + w / 2, y)], 10, rgb("E8D5B7"))


def spoon(ctx, x, y, s, rot, fn):
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s)
    rrect(ctx, -30, 150, 60, 520, 30); fill_out(ctx, rgb("C9CCE0"), 8)
    ctx.new_path(); ctx.save(); ctx.scale(0.75, 1); ctx.arc(0, 0, 210, 0, 2 * math.pi); ctx.restore(); fill_out(ctx, rgb("D8DBEE"), 9)
    ctx.save(); ctx.new_path(); ctx.save(); ctx.scale(0.68, 0.93); ctx.arc(0, 0, 210, 0, 2 * math.pi); ctx.restore(); ctx.clip()
    ctx.set_source_rgb(*rgb("A9AED0")); ctx.paint()
    fn(ctx)
    ctx.restore()
    ctx.restore()


# ------------------------------------------------------------------ captions
CAPTIONS_RAW = [
    "*Teil* *2:* Bobs *Spiegelbild* hat gelächelt – und jetzt *steigt* *es* *aus* *dem* *Spiegel!*",
    "Mitten in der *Nacht* knackte das *Glas…* und eine *Hand* griff heraus.",
    "Das Spiegelbild *packte* Bob und zog ihn hinein – in die *Spiegelwelt!*",
    "Hier war alles *verkehrt:* Schrift *rückwärts,* Himmel *lila,* Uhren liefen *zurück.*",
    "Bob *hämmerte* gegen das Glas. Aber draußen hörte ihn *niemand.*",
    "Denn draußen lebte jetzt *Spiegel-Bob* sein Leben.",
    "Er ging in Bobs *Schule,* aß Bobs *Pausenbrot* und lachte mit *Lena.*",
    "Doch Lena wunderte sich: *„Seit* *wann* *schreibst* *du* *mit* *links?“*",
    "Bob hatte eine *Idee!* Von Spiegel zu Spiegel – *Pfützen,* *Fenster,* *Löffel!*",
    "Und landete im *Spiegelkabinett* auf dem *Jahrmarkt.*",
    "*Hundert* *Bobs* starrten ihn an. Und einer davon war *Spiegel-Bob!*",
    "Sie rannten *aufeinander* *zu.* Glas *klirrte,* Scherben *flogen!*",
    "Lena rief: „Der *Echte* weiß, was ich mir zum *Geburtstag* wünsche!“",
    "Bob schrie: *„Einen* *Hamster* *namens* *Keks!“* – und Spiegel-Bob *zersprang!*",
    "Bob war *frei* und umarmte Lena *ganz* *fest.*",
    "Doch zu Hause… sein Spiegelbild blieb einfach *stehen.* Und *zwinkerte.*",
]
CAPTIONS = [(ST[i], ST[i + 1], txt) for i, txt in enumerate(CAPTIONS_RAW)]
IMPACTS = []

MX0, MX1, MTOP = 560, 1010, FLOOR - 980
RX = 785   # reflection x inside big mirror


# ------------------------------------------------------------------ scenes
def S0(t, u, d):
    w, top, ui = [], [], []
    st = U(0, 3.68)   # "steigt"
    sp = U(0, 4.64)   # "Spiegel!"
    w.append(lambda c: bedroom_bg(c, t))
    out = eo(prog(u, st, sp + 0.3))
    grin = eio(prog(u, 1.2, 2.6))
    r = sbob(x=RX, s=1.1, look=(-0.8, 0), ma=lerp(0.3, 1.0, grin), brow=-0.9 * grin)
    w.append(lambda c: mirror_frame(c, lambda cc: draw_bob(cc, r) if out < 0.05 else None, glow=0.6 * grin, crack=1.0))
    p = bob(x=280, s=1.1, mouth="line", es=1.1, look=(0.8, 0))
    if u > 1.8:
        p.update(mouth="o", ma=1.1, es=1.45, brow=0.7)
    if u > st:
        k = eback(prog(u, st, st + 0.3))
        p.update(mouth="o", ma=1.5, es=1.6, brow=0.95, arm_l=-2.5 * k, arm_r=2.5 * k, x=280 - 90 * eo(prog(u, st, st + 0.6)),
                 sy=1 + 0.05 * math.sin(u * 40))
    w.append(lambda c: draw_bob(c, p))
    if out >= 0.05:
        # stepping out of the mirror: first a leg & arm, then the whole body
        sx = lerp(RX, 640, out)
        r2 = sbob(x=sx, s=1.1, look=(-0.9, 0), ma=1.0, brow=-0.9, arm_r=lerp(0.1, 1.6, out), leg_r=0.5 * math.sin(math.pi * out))
        top.append(lambda c: draw_bob(c, r2))
        top.append(lambda c: evil_eyes(c, r2, out))
        ui.append(lambda c: shards(c, t, ST[0] + st, 600, FLOOR - 600, 14))
    if u < 1.3:
        ui.append(lambda c: text_out(c, "TEIL 2", 540, 1700, 190 * eback(prog(u, 0.0, 0.25)), YEL, sw=24))
    if u > sp:
        ui.append(lambda c: wobble_text(c, "HE HE HE…", 640, 1700, 90 * eback(prog(u, sp, sp + 0.2)), EVIL, t, sw=14))
    z = 1.0 + 0.12 * eio(prog(u, 0, st)) - 0.08 * eo(prog(u, st, st + 0.4))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[0] + st, 0.25, (1, 0.3, 0.4))],
                cam=dict(z=z, fx=lerp(540, 620, prog(u, 0, st)), fy=980))


# smaller night mirror for the bed scenes
NX0, NX1, NTOP = 760, 1050, FLOOR - 860


def night_room(c, t):
    bedroom_bg(c, t)
    bed(c, 330)


def S1(t, u, d):
    w, top, ui = [], [], []
    kn, hd = U(1, 6.48), U(1, 8.32)
    w.append(lambda c: night_room(c, t))
    p = bob(rot=-1.5708, x=420, y=FLOOR - 250, mouth="smile", ma=0.4, blink=0.1, look=(0.8, 0.6), lift=False,
            sy=1 + 0.03 * math.sin(u * 4))
    if u > hd + 0.5:
        p.update(blink=1.0, es=1.3, mouth="o", ma=0.8, brow=0.5)
    w.append(lambda c: draw_bob(c, p))
    w.append(lambda c: blanket(c, 330))
    ck = eo(prog(u, kn, kn + 0.3))
    r = sbob(x=905, s=0.75, look=(-0.8, 0.4), ma=0.8, brow=-0.9)
    w.append(lambda c: mirror_frame(c, lambda cc: draw_bob(cc, r), NX0, NX1, NTOP, glow=0.4 + 0.3 * math.sin(u * 6) * ck, crack=ck))
    if u < hd + 0.5:
        ui.append(lambda c: zzz(c, 300, 1080, t, 1.0, 1.0))
    if u > kn:
        ui.append(lambda c: text_out(c, "KNACK!", 760, FLOOR + 220, 110 * eback(prog(u, kn, kn + 0.2)), WHITE, 1 - prog(u, kn + 1.0, kn + 1.3), sw=16))
    hk = eo(prog(u, hd, hd + 0.9))
    if hk > 0:
        hx = lerp(NX0 + 40, 560, hk); hy = lerp(FLOOR - 520, FLOOR - 430, hk)
        top.append(lambda c: arm_from(c, NX0 + 10, FLOOR - 540, hx, hy))
        top.append(lambda c: ghost_hand(c, hx, hy, 1.0, math.pi + 0.2 * math.sin(u * 5)))
    post = [lambda c: overlay(c, (0.02, 0.02, 0.12), 0.35), lambda c: vignette(c, (0, 0, 0.05), 0.7)]
    z = 1.0 + 0.15 * eio(prog(u, hd - 0.5, d))
    return dict(world=w, top=top, ui=ui, post=post, cam=dict(z=z, fx=lerp(600, 680, prog(u, 0, d)), fy=1100))


def S2(t, u, d):
    w, top, ui = [], [], []
    pk, hin, sw = U(2, 10.6), U(2, 11.76), U(2, 12.72)
    post = []
    if u < sw - 0.1:
        w.append(lambda c: night_room(c, t))
        k = eio(prog(u, pk, hin + 0.3))
        # Bob is yanked out of bed towards the mirror
        if u < pk:
            p = bob(rot=-1.5708, x=420, y=FLOOR - 250, mouth="o", ma=1.2, es=1.5, brow=0.9, look=(0.8, 0.4), lift=False,
                    sy=1 + 0.05 * math.sin(u * 40))
        else:
            p = bob(x=lerp(420, 900, k), y=lerp(FLOOR - 250, FLOOR - 200, k), s=lerp(1.0, 0.25, ei(prog(u, hin - 0.2, sw - 0.1))),
                    rot=lerp(-1.5708, 0.6, eo(prog(u, pk, pk + 0.4))) + 6 * ei(prog(u, hin, sw)),
                    mouth="o", ma=1.5, es=1.6, brow=0.9, arm_l=-2.6, arm_r=2.6, leg_l=0.6 * math.sin(u * 30), lift=False, center=True)
        hx, hy = (p["x"] + 80, p["y"] - 120) if u >= pk else (560, FLOOR - 430)
        w.append(lambda c: blanket(c, 330) if u < pk + 0.2 else None)
        swirl = prog(u, hin - 0.3, sw)
        r = sbob(x=905, s=0.75, look=(-0.8, 0.2), ma=1.0, brow=-0.9)

        def inside(cc):
            draw_bob(cc, r)
            if swirl > 0:
                for k2 in range(6):
                    cc.new_path(); cc.arc(905, FLOOR - 450, 40 + k2 * 45 * swirl, t * 8 + k2, t * 8 + k2 + 4)
                    cc.set_source_rgba(0.8, 0.6, 1, 0.8 * swirl); cc.set_line_width(14); cc.stroke()
        w.append(lambda c: mirror_frame(c, inside, NX0, NX1, NTOP, glow=0.6, crack=1.0))
        if u < hin:
            top.append(lambda c: arm_from(c, NX0 + 10, FLOOR - 540, hx, hy))
            top.append(lambda c: ghost_hand(c, hx, hy, 1.0, math.pi))
        top.append(lambda c: draw_bob(c, p))
        if u > pk:
            ui.append(lambda c: text_out(c, "HILFE!", 380, 900, 120 * eback(prog(u, pk, pk + 0.2)), WHITE, sw=16))
            ui.append(lambda c: speed_lines(c, p["x"] - 200, p["y"] - 200, 1, 0.8, 3, t))
        post.append(lambda c: overlay(c, (0.02, 0.02, 0.12), 0.3))
        cam = dict(z=1.0 + 0.3 * eio(prog(u, hin, sw)), fx=lerp(600, 905, prog(u, hin, sw)), fy=lerp(1100, 1030, prog(u, hin, sw)))
    else:
        w.append(lambda c: mirror_world_bg(c, t))
        land = prog(u, sw, sw + 0.5)
        p = bob(x=540, y=FLOOR - 40 - 500 * (1 - eo(land)) if land < 1 else FLOOR - 40, s=1.1, mouth="o", ma=1.3, es=1.5, brow=0.9,
                arm_l=-2.4, arm_r=2.4, look=(0.6 * math.sin(u * 5), -0.3))
        w.append(lambda c: draw_bob(c, p))
        if land >= 1:
            ui.append(lambda c: dust(c, t, ST[2] + sw + 0.5, 540, FLOOR - 40))
        ui.append(lambda c: text_out(c, "SPIEGELWELT!", 540, 1730, 120 * eback(prog(u, sw, sw + 0.25)), MINT, sw=18))
        post.append(lambda c: flash(c, t, ST[2] + sw, 0.35, (0.8, 0.5, 1)))
        cam = dict(z=1.05, fx=540, fy=1000)
    return dict(world=w, top=top, ui=ui, post=post, cam=cam)


def S3(t, u, d):
    w, top, ui = [], [], []
    vk, sch, him, uhr = U(3, 14.84), U(3, 15.76), U(3, 17.04), U(3, 18.16)
    off = u * 120
    w.append(lambda c: mirror_world_bg(c, t, off))
    w.append(lambda c: rev_sign(c, 270, FLOOR - 640, "BÄCKEREI", 1.1 * pop_in(u, sch, 0.3)))
    w.append(lambda c: rev_sign(c, 860, FLOOR - 420, "SCHULE", 1.1 * pop_in(u, sch + 0.25, 0.3), 360))
    w.append(lambda c: clock(c, 800, 820, 140, t * (3 if u > uhr else 0.3), True, pop_in(u, uhr, 0.3)))
    p = bob(x=lerp(160, 560, eo(prog(u, 0, vk))), s=1.05, mouth="o", ma=0.9, es=1.3, brow=0.6, look=(math.sin(u * 2.5), -0.4))
    if u < vk:
        walk(p, u, 12, 0.35)
    if u > sch:
        p.update(look=(-0.6, -0.8))
    if u > him:
        p.update(look=(0, -1), es=1.45)
    if u > uhr:
        p.update(look=(0.8, -0.8), mouth="wavy")
    w.append(lambda c: draw_bob(c, p))
    hx, hy = head_pos(p)
    if u > him:
        pass
    if him < u < uhr:
        ui.append(lambda c: text_out(c, "LILA?!", 540, 1720, 100 * eback(prog(u, him, him + 0.2)), PINK, sw=14))
    if u > him:
        ui.append(lambda c: [text_out(c, "?", hx - 140 + i * 140, hy - 230 - 20 * math.sin(t * 5 + i), 90, WHITE) for i in range(3)])
    if u > uhr:
        ui.append(lambda c: text_out(c, "RÜCKWÄRTS!", 540, 1720, 90 * eback(prog(u, uhr, uhr + 0.2)), YEL, sw=12))
    post = [lambda c: flash(c, t, ST[3] + him, 0.2, (0.9, 0.5, 1))]
    z = 1.0 + 0.04 * math.sin(u * 2)
    return dict(world=w, top=top, ui=ui, post=post, cam=dict(z=z, fx=540, fy=980))


def day_room(c, t):
    c.new_path(); c.rectangle(-600, -600, W + 1200, FLOOR + 600); c.set_source_rgb(*rgb("F2D7A6")); c.fill()
    for k in range(-3, 12):
        line(c, [(k * 120, -600), (k * 120, FLOOR)], 30, rgb("EAC98F"))
    rrect(c, 90, 520, 300, 300, 14); fill_out(c, rgb("9fd3ff"), 10, rgb("8B5A3C"))
    line(c, [(240, 520), (240, 820)], 8, rgb("8B5A3C")); line(c, [(90, 670), (390, 670)], 8, rgb("8B5A3C"))
    c.rectangle(-600, FLOOR, W + 1200, H); c.set_source_rgb(*rgb("B07A50")); c.fill()


def S4(t, u, d):
    w, top, ui = [], [], []
    ham, nie = U(4, 19.92), U(4, 22.96)
    w.append(lambda c: day_room(c, t))
    hits = [ham + k * 0.42 for k in range(7)]
    hit = 0.0
    for hh in hits:
        if hh <= u < hh + 0.3:
            hit = 1 - (u - hh) / 0.3
    arm = 2.4 + 0.5 * hit
    r = bob(x=RX, s=1.0, mirror=False, mouth="frown" if u < nie else "frown", ma=1.0, es=1.2, brow=-0.6 if u < nie else -0.8,
            arm_l=-arm, arm_r=arm, look=(-0.3, 0), tears=prog(u, nie - 0.5, nie + 0.5), tt=u, sx=1 - 0.05 * hit)

    def inside(cc):
        mirror_world_bg(cc, t, 0)
        draw_bob(cc, r)
    w.append(lambda c: mirror_frame(c, inside, crack=0.6))
    for i, hh in enumerate(hits):
        if hh <= u < hh + 0.5:
            ui.append(lambda c, hh=hh, i=i: text_out(c, "BONK!", 700 + 100 * (i % 3), 1150 + 80 * (i % 2), 80 * eback(prog(u, hh, hh + 0.15)), WHITE,
                                                      1 - prog(u, hh + 0.3, hh + 0.5), sw=12))
    post = [lambda c: desat(c, 0.7 * prog(u, nie - 0.6, d))]
    if u > nie - 0.3:
        post.append(lambda c: say(c, 540, 1700, "Hallo…? Hört mich wer?", pop_in(u, nie - 0.3) * 0.9, (0.3, -1), col=rgb("DDE6FF")))
    z = 1.0 + 0.25 * eio(prog(u, 0, d))
    return dict(world=w, top=top, ui=ui, post=post, cam=dict(z=z, fx=lerp(540, RX, prog(u, 0, d)), fy=lerp(980, 850, prog(u, 0, d))))


def backpack(ctx, x, y, s=1.0):
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s)
    rrect(ctx, -70, -100, 140, 170, 30); fill_out(ctx, BLUE, 7)
    rrect(ctx, -45, -10, 90, 50, 14); fill_out(ctx, rgb("6aa8f0"), 6)
    ctx.restore()


def S5(t, u, d):
    w, top, ui = [], [], []
    sb_t = U(5, 25.2)
    off = 400 + u * 220
    w.append(lambda c: street_bg(c, off))
    w.append(lambda c: house(c, 1080 - u * 220, FLOOR - 620))
    p = sbob(x=lerp(820, 540, eo(prog(u, 0, 1.2))), s=1.05, mirror=False, look=(0.6, -0.1), ma=0.8, brow=-0.6,
             arm_l=-0.6, arm_r=0.3)
    walk(p, u, 11, 0.32)
    p.update(mirror=True)
    w.append(lambda c: backpack(c, p["x"] + 150, p["y"] - 470))
    w.append(lambda c: draw_bob(c, p))
    hx, hy = head_pos(p)
    ui.append(lambda c: [sparkle(c, hx + 170 * math.cos(t * 3 + a), hy - 40 + 120 * math.sin(t * 3 + a), 20) for a in (0, 2.1, 4.2)])
    if u > sb_t - 0.2:
        k = eback(prog(u, sb_t - 0.2, sb_t + 0.1))

        def tag(c):
            c.save(); c.translate(hx, hy - 300); c.scale(k, k)
            rrect(c, -230, -60, 460, 110, 30); fill_out(c, EVIL, 8)
            c.new_path(); c.move_to(-30, 50); c.line_to(30, 50); c.line_to(0, 95); c.close_path(); fill_out(c, EVIL, 7)
            c.restore()
            text_out(c, "SPIEGEL-BOB", hx, hy - 300 + 22 * k, 62 * k, WHITE, sw=10)
        ui.append(tag)
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.05, fx=540, fy=980))


def S6(t, u, d):
    w, top, ui = [], [], []
    sch, brot, la = U(6, 27.24), U(6, 28.4), U(6, 29.68)
    w.append(school_front)
    bite = prog(u, brot + 0.2, brot + 1.0)
    p = sbob(x=380, s=1.05, mirror=False, look=(0.7, 0), ma=0.8, brow=-0.5, arm_r=1.7 if u > brot - 0.3 else 0.3)
    laugh = u > la - 0.1
    L = lena(x=760, mirror=True, mouth="smile", ma=0.6, look=(-0.8, 0))
    if laugh:
        bt = u * 10
        p.update(mouth="grin", ma=1.0, happy=True, y=FLOOR - abs(math.sin(bt)) * 30, arm_r=0.4, head_rot=0.1 * math.sin(bt))
        L.update(mouth="grin", ma=1.0, happy=True, y=FLOOR - abs(math.sin(bt + 1)) * 30, head_rot=-0.1 * math.sin(bt + 1))
    elif u > brot:
        p.update(mouth="o", ma=0.6 + 0.5 * abs(math.sin(u * 14)), brow=-0.2)
    p.update(mirror=True)
    w.append(lambda c: draw_bob(c, p))
    w.append(lambda c: draw_bob(c, L))
    if brot - 0.3 < u < la:
        hx, hy = head_pos(p)
        top.append(lambda c: sandwich(c, hx - 120, hy + 120, 0.9, bite))
        ui.append(lambda c: text_out(c, "MAMPF!", 380, 760, 90 * eback(prog(u, brot + 0.2, brot + 0.4)), YEL, 1 - prog(u, la - 0.3, la), sw=12))
    if u < brot:
        ui.append(lambda c: say(c, 380, 760, "Bobs Schule!", pop_in(u, sch) * 0.8, (0.0, 1)))
    if laugh:
        ui.append(lambda c: wobble_text(c, "HAHAHA!", 560, 760, 100 * eback(prog(u, la, la + 0.2)), WHITE, t))
        ui.append(lambda c: hearts_burst(c, t, ST[6] + la, 760, 900, 6, 3, 260))
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.0 + 0.06 * eio(prog(u, 0, d)), fx=560, fy=1000))


def S7(t, u, d):
    w, top, ui = [], [], []
    wu, sei, li = U(7, 31.52), U(7, 32.48), U(7, 33.52)
    post = []
    w.append(classroom_bg)
    w.append(lambda c: text_out(c, "Aufsatz", 540, 700, 100, WHITE, 0.7, sw=1))
    # Spiegel-Bob sits facing camera, writes with the LEFT hand (screen right)
    p = sbob(x=400, y=FLOOR - 40, s=0.9, sit=1.0, mirror=False, look=(0, 0.7), ma=0.6, brow=-0.4,
             arm_l=-0.9, arm_r=1.0 + 0.15 * math.sin(u * 18))
    w.append(lambda c: draw_bob(c, p))
    w.append(lambda c: desk(c, 400))
    hx, hy = hand_pos(p, 1)
    w.append(lambda c: pencil(c, hx - 10, hy - 10 + 6 * math.sin(u * 18), 0.5))
    L = lena(x=820, y=FLOOR - 40, s=0.95, sit=1.0, mirror=True, mouth="line", ma=0.6, look=(-0.8, 0.3), brow=0.3)
    if u > wu:
        L.update(look=(-0.9, 0.5), brow=0.6, es=1.2, head_rot=0.15)
    if u > sei:
        L.update(mouth="o", ma=talk(u, sei, U(7, 34.24), 15) + 0.3)
    w.append(lambda c: draw_bob(c, L))
    w.append(lambda c: desk(c, 820))
    if u > wu:
        lx, ly = head_pos(L)
        ui.append(lambda c: text_out(c, "?", lx + 120, ly - 200 - 20 * math.sin(t * 4), 120 * eback(prog(u, wu, wu + 0.2)), YEL, sw=14))
    if u > sei:
        post.append(lambda c: say(c, 540, 1680, ["Seit wann schreibst", "du mit links?"], pop_in(u, sei) * 0.95, (0.5, -1)))
    if u > li:
        k = eback(prog(u, li, li + 0.25))

        def ring(c):
            c.new_path(); c.arc(hx, hy, 110 * k, 0, 2 * math.pi); c.set_source_rgb(*EVIL); c.set_line_width(12); c.stroke()
        ui.append(ring)
        ui.append(lambda c: text_out(c, "LINKS?!", hx, hy + 230, 90 * k, EVIL, sw=14))
        p.update(es=1.4, mouth="o", ma=0.8, look=(0.8, 0))
    z = 1.0 + 0.25 * eio(prog(u, li - 0.2, li + 0.5))
    return dict(world=w, top=top, ui=ui, post=post, cam=dict(z=z, fx=lerp(600, hx, prog(u, li - 0.2, li + 0.5)), fy=lerp(1050, hy + 40, prog(u, li - 0.2, li + 0.5))))


def S8(t, u, d):
    w, top, ui = [], [], []
    idee, sp, pf, fe, lo = U(8, 35.04), U(8, 35.92), U(8, 37.92), U(8, 38.53), U(8, 39.12)
    post = []
    if u < sp:
        w.append(lambda c: mirror_world_bg(c, t))
        p = bob(x=540, s=1.1, mouth="frown", ma=0.8, look=(0, 0.5), brow=-0.4)
        if u > idee:
            p.update(mouth="grin", ma=1.0, es=1.3, look=(0, -0.6), brow=0.4, arm_r=2.6 * eback(prog(u, idee, idee + 0.3)))
        w.append(lambda c: draw_bob(c, p))
        hx, hy = head_pos(p)
        ui.append(lambda c: bulb(c, hx + 300, hy - 120, 1.1 * eback(prog(u, idee, idee + 0.3))))
        cam = dict(z=1.05, fx=540, fy=950)
        post.append(lambda c: flash(c, t, ST[8] + idee, 0.15, (1, 1, 0.7)))
    elif u < pf:
        # mirror -> mirror: Bob dives through a row of mirrors
        k = prog(u, sp, pf)
        w.append(lambda c: mirror_world_bg(c, t, k * 2000))
        for i in range(4):
            mx = 200 + i * 520 - k * 1500
            w.append(lambda c, mx=mx: (rrect(c, mx - 110, FLOOR - 700, 220, 620, 20), fill_out(c, GOLD, 8),
                                       rrect(c, mx - 90, FLOOR - 680, 180, 580, 14), fill_out(c, rgb("8fb4ff"), 5)))
        hop = abs(math.sin(k * math.pi * 3))
        p = bob(x=lerp(180, 860, k), y=FLOOR - 40 - 520 * hop, s=0.9, rot=0.3 * math.sin(k * 20), mouth="grin", ma=1.0, es=1.3,
                arm_l=-2.4, arm_r=2.4, leg_l=0.5, leg_r=-0.5)
        w.append(lambda c: draw_bob(c, p))
        ui.append(lambda c: speed_lines(c, p["x"] - 220, p["y"] - 250, 1, 0.9, 5, t))
        cam = dict(z=1.0, fx=540, fy=980)
    elif u < fe:
        # out of a puddle
        w.append(lambda c: street_bg(c, 1200))
        w.append(lambda c: puddle(c, 540, FLOOR + 180, 300))
        k = prog(u, pf, fe)
        p = bob(x=540, y=FLOOR + 180 - 900 * math.sin(math.pi * min(1, k * 1.2)), s=0.8, mouth="o", ma=1.2, es=1.4, arm_l=-2.5, arm_r=2.5)
        w.append(lambda c: draw_bob(c, p))
        ui.append(lambda c: [c.arc(540 + 260 * math.cos(a) * (0.4 + k), FLOOR + 100 - 300 * k * math.sin(a), 18, 0, 2 * math.pi) or
                             c.set_source_rgba(0.5, 0.75, 1, 1 - k) or c.fill() for a in (0.4, 1.0, 1.6, 2.2, 2.8)])
        ui.append(lambda c: text_out(c, "PLATSCH!", 540, 1300, 110 * eback(prog(u, pf, pf + 0.15)), rgb("9fd3ff"), sw=14))
        post.append(lambda c: flash(c, t, ST[8] + pf, 0.12))
        cam = dict(z=1.0, fx=540, fy=1050)
    elif u < lo:
        # through a window
        w.append(lambda c: day_room(c, t))
        k = prog(u, fe, lo)
        w.append(lambda c: window_frame(c, 540, 900, 520, 640))
        p = bob(x=540, y=lerp(1500, 1300, k), s=lerp(0.4, 0.9, eo(k)), mouth="grin", ma=1.0, es=1.3, arm_l=-2.0, arm_r=2.0)
        top.append(lambda c: draw_bob(c, p))
        ui.append(lambda c: text_out(c, "ZACK!", 800, 1350, 100 * eback(prog(u, fe, fe + 0.15)), YEL, sw=14))
        post.append(lambda c: flash(c, t, ST[8] + fe, 0.12))
        cam = dict(z=1.0, fx=540, fy=980)
    else:
        # squished inside a soup spoon – funny
        w.append(lambda c: day_room(c, t))
        k = prog(u, lo, d)
        r = bob(x=0, y=150, s=0.55, sx=1.7, sy=0.6, mouth="o", ma=1.3, es=1.6, arm_l=-2.4, arm_r=2.4)
        w.append(lambda c: spoon(c, 540, 820, 1.25, 0.08 * math.sin(u * 6), lambda cc: draw_bob(cc, r)))
        ui.append(lambda c: text_out(c, "LÖFFEL?!", 540, 1650, 110 * eback(prog(u, lo, lo + 0.2)), WHITE, sw=14))
        post.append(lambda c: flash(c, t, ST[8] + lo, 0.12))
        cam = dict(z=1.0 + 0.1 * k, fx=540, fy=900)
    return dict(world=w, top=top, ui=ui, post=post, cam=cam)


def S9(t, u, d):
    w, top, ui = [], [], []
    la, ka = U(9, 40.04), U(9, 40.64)
    w.append(lambda c: fair_bg(c, t))
    w.append(lambda c: tent(c, 540, 1.0, 0, t))
    k = prog(u, 0, la + 0.3)
    if k < 1:
        p = bob(x=lerp(150, 300, k), y=lerp(-200, FLOOR, ei(k)), s=0.9, rot=k * 6, mouth="o", ma=1.3, es=1.5, arm_l=-2.5, arm_r=2.5)
    else:
        p = bob(x=300, s=0.9, mouth="o", ma=1.0, es=1.4, look=(0.6, -0.7), brow=0.5, arm_l=-0.2, arm_r=0.2)
    w.append(lambda c: draw_bob(c, p))
    if k >= 1:
        ui.append(lambda c: dust(c, t, ST[9] + la + 0.3, 300, FLOOR))
        ui.append(lambda c: text_out(c, "WOW…", 300, 760, 90 * eback(prog(u, la + 0.5, la + 0.7)), YEL, sw=12))
    z = 1.0 + 0.2 * eio(prog(u, ka, d))
    return dict(world=w, top=top, ui=ui, cam=dict(z=z, fx=lerp(540, 520, prog(u, ka, d)), fy=lerp(960, 1050, prog(u, ka, d))))


GRID = [(x, y) for y in (420, 900) for x in (60, 400, 740)]


def S10(t, u, d):
    w, top, ui = [], [], []
    hu, ei_, sbt = U(10, 42.8), U(10, 44.96), U(10, 45.92)
    w.append(lambda c: hall_bg(c, t))
    EV = 4   # index of the evil one (bottom middle)
    bt = math.sin(u * 3)
    for i, (x0, y0) in enumerate(GRID):
        evil = i == EV and u > ei_
        ref = bob(x=x0 + 140, y=y0 + 420, s=0.48, mirror=True, mouth="o", ma=0.9, es=1.3, look=(0.3 * bt, 0.2), arm_l=-0.3 + 0.2 * bt,
                  arm_r=0.3 - 0.2 * bt)
        if evil:
            ref.update(mouth="grin", ma=1.0, brow=-0.9, look=(0, 0), es=1.05)
        w.append(lambda c, x0=x0, y0=y0, ref=ref, evil=evil: panel(c, x0, y0, 280, 420, lambda cc: (draw_bob(cc, ref), evil_eyes(cc, ref, 1.0 if evil else 0)),
                                                             glow=(0.6 + 0.3 * math.sin(t * 8)) if evil else 0.0))
    p = bob(x=540, y=FLOOR + 320, s=1.0, mouth="o", ma=1.1, es=1.45, brow=0.7, look=(0.6 * math.sin(u * 4), -0.9))
    if u > ei_:
        p.update(look=(0, -1), es=1.6, mouth="wavy")
    x0, y0 = GRID[EV]
    f = eio(prog(u, ei_, sbt + 0.3))
    if f < 0.15:
        top.append(lambda c: draw_bob(c, p))
    post = [lambda c: vignette(c, (0.4, 0, 0.1), 0.5 * f)]
    if u < ei_:
        ui.append(lambda c: text_out(c, "100 BOBS!", 540, 1780, 110 * eback(prog(u, hu, hu + 0.2)), YEL, sw=16))
    else:
        post.append(lambda c: text_out(c, "ER IST ES!", 540, 1720, 130 * eback(prog(u, sbt, sbt + 0.2)), EVIL, sw=16))
    return dict(world=w, top=top, ui=ui, post=post, cam=dict(z=1.0 + 0.55 * f, fx=lerp(540, x0 + 140, f), fy=lerp(1000, y0 + 230, f)))


def S11(t, u, d):
    w, top, ui = [], [], []
    ra, gl, sc = U(11, 47.28), U(11, 48.68), U(11, 49.76)
    w.append(lambda c: hall_bg(c, t))
    for i, x0 in enumerate((-120, 270, 660, 1050)):
        w.append(lambda c, x0=x0, i=i: panel(c, x0, 600, 300, 760, lambda cc: None, crack=prog(u, gl, gl + 0.3) * (1 if i in (1, 2) else 0.5)))
    k = eio(prog(u, ra, gl))
    p = bob(x=lerp(-100, 420, k), s=1.0, mouth="wavy", ma=1.0, es=1.3, brow=-0.8, look=(0.9, 0))
    q = sbob(x=lerp(1180, 660, k), s=1.0, look=(-0.9, 0), ma=1.0, brow=-0.9)
    if u < gl:
        walk(p, u, 18, 0.5); walk(q, u + 0.3, 18, 0.5)
        q.update(mirror=True)
    else:
        bk = eo(prog(u, gl, gl + 0.3))
        p.update(x=420 - 160 * bk, rot=-0.3 * bk, mouth="o", ma=1.3, es=1.5)
        q.update(x=660 + 160 * bk, rot=0.3 * bk, mouth="o", ma=1.3, es=1.5)
    w += [lambda c: draw_bob(c, p), lambda c: draw_bob(c, q), lambda c: evil_eyes(c, q, 0.8)]
    if u < gl:
        ui.append(lambda c: speed_lines(c, p["x"] - 220, p["y"] - 300, 1, 0.9, 2, t))
        ui.append(lambda c: speed_lines(c, q["x"] + 220, q["y"] - 300, -1, 0.9, 3, t))
    if u > gl:
        ui.append(lambda c: shards(c, t, ST[11] + gl, 540, 900, 26, power=1.2))
        ui.append(lambda c: text_out(c, "KLIRR!", 540, 1720, 160 * eback(prog(u, gl, gl + 0.15)), WHITE, sw=20))
    if u > sc:
        ui.append(lambda c: shards(c, t, ST[11] + sc, 300, 600, 14, seed=7, power=0.8))
        ui.append(lambda c: shards(c, t, ST[11] + sc + 0.2, 800, 650, 14, seed=9, power=0.8))
    post = [lambda c: flash(c, t, ST[11] + gl, 0.25)]
    return dict(world=w, top=top, ui=ui, post=post, cam=dict(z=1.0 + 0.1 * eio(prog(u, ra, gl)), fx=540, fy=980))


def giftbox(ctx, x, y, s):
    if s <= 0.01:
        return
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s)
    rrect(ctx, -80, -60, 160, 120, 10); fill_out(ctx, PINK, 7)
    rrect(ctx, -92, -90, 184, 40, 10); fill_out(ctx, rgb("FF9AC0"), 7)
    ctx.new_path(); ctx.rectangle(-14, -90, 28, 150); ctx.set_source_rgb(*YEL); ctx.fill()
    for sg in (-1, 1):
        ctx.new_path(); ctx.save(); ctx.translate(sg * 30, -110); ctx.scale(1.4, 0.8); ctx.arc(0, 0, 24, 0, 2 * math.pi); ctx.restore()
        fill_out(ctx, YEL, 6)
    text_out(ctx, "?", 0, 40, 80, WHITE, sw=8)
    ctx.restore()


def S12(t, u, d):
    w, top, ui = [], [], []
    ri, ec = U(12, 51.12), U(12, 52.2)
    post = []
    w.append(lambda c: hall_bg(c, t))
    for x0 in (-120, 1050):
        w.append(lambda c, x0=x0: panel(c, x0, 600, 300, 760, lambda cc: None, crack=0.8))
    # two identical Bobs, scuffed, both pointing at each other
    pa = bob(x=230, s=0.95, mouth="wavy", ma=0.9, es=1.25, brow=0.5, look=(0.9, 0), arm_r=1.5 + 0.1 * math.sin(u * 9))
    pb = bob(x=560, s=0.95, mirror=True, mouth="wavy", ma=0.9, es=1.25, brow=0.5, look=(-0.9, 0), arm_r=1.5 + 0.1 * math.sin(u * 9 + 1))
    if u > ri:
        pa.update(look=(0.9, -0.2)); pb.update(look=(0.9, -0.2), mirror=True)
    w += [lambda c: draw_bob(c, pa), lambda c: draw_bob(c, pb)]
    k = eo(prog(u, 0, 0.8))
    L = lena(x=lerp(1250, 880, k), mirror=True, mouth="o", ma=talk(u, ri, U(12, 54.59), 14) + 0.2, es=1.2, brow=0.5,
             look=(-0.9, 0), arm_l=-2.2 if u > ec else -0.3, arm_r=0.3)
    if k < 1:
        walk(L, u, 12, 0.35)
    w.append(lambda c: draw_bob(c, L))
    for P in (pa, pb):
        hx, hy = head_pos(P)
        ui.append(lambda c, hx=hx, hy=hy: text_out(c, "?", hx, hy - 220 - 15 * math.sin(t * 5 + hx), 110, YEL, sw=12))
    if u > ri:
        post.append(lambda c: say(c, 540, 1700, ["Der Echte weiß, was", "ich mir wünsche!"], pop_in(u, ri) * 0.95, (0.6, -1)))
        ui.append(lambda c: giftbox(c, 880, 1560, eback(prog(u, ec, ec + 0.3))))
    return dict(world=w, top=top, ui=ui, post=post, cam=dict(z=1.0, fx=560, fy=1000))


def S13(t, u, d):
    w, top, ui = [], [], []
    sch, ham, cr, zs = U(13, 54.84), U(13, 55.68), U(13, 57.36), U(13, 58.0)
    post = []
    w.append(lambda c: hall_bg(c, t))
    pa = bob(x=230, s=0.95, mouth="o", ma=talk(u, sch, U(13, 57.15), 15) + 0.6, es=1.3, brow=0.6, look=(0.6, -0.3), arm_l=-2.5, arm_r=2.5,
             y=FLOOR - 30 * abs(math.sin(prog(u, sch, sch + 0.6) * math.pi)))
    w.append(lambda c: draw_bob(c, pa))
    L = lena(x=880, mirror=True, mouth="o", ma=0.8, es=1.3, look=(-0.9, 0), arm_l=-1.4, arm_r=0.3)
    if u > zs + 0.3:
        L.update(mouth="grin", happy=True)
    w.append(lambda c: draw_bob(c, L))
    if u < zs:
        ck = eo(prog(u, cr, zs))
        pb = sbob(x=560, s=0.95, mouth="o", ma=1.2, es=1.55, brow=0.9, look=(-0.8, 0), sx=1 + 0.03 * math.sin(u * 50) * ck)
        w.append(lambda c: draw_bob(c, pb))
        w.append(lambda c: evil_eyes(c, pb, 0.6))
        hx, hy = head_pos(pb)
        top.append(lambda c: crack_lines(c, hx, hy + 120, ck, 120, 9, 5, WHITE, 7))
    else:
        ui.append(lambda c: shards(c, t, ST[13] + zs, 560, 1150, 34, col=(0.95, 0.4, 0.45), power=1.3, seed=12))
        ui.append(lambda c: shards(c, t, ST[13] + zs, 560, 1100, 20, power=1.0, seed=13))
        ui.append(lambda c: text_out(c, "ZERSPRUNGEN!", 540, 1760, 110 * eback(prog(u, zs, zs + 0.2)), YEL, sw=16))
        post.append(lambda c: flash(c, t, ST[13] + zs, 0.3))
    if ham - 0.2 < u < zs:
        post.append(lambda c: say(c, 540, 1700, ["Einen Hamster", "namens Keks!"], pop_in(u, ham - 0.2) * 0.95, (-0.5, -1)))
        ui.append(lambda c: hamster(c, 250, 690, 0.9 * eback(prog(u, ham + 0.4, ham + 0.7)), t))
    z = 1.0 + 0.12 * eio(prog(u, cr - 0.3, zs)) - 0.12 * eo(prog(u, zs, zs + 0.3))
    return dict(world=w, top=top, ui=ui, post=post, cam=dict(z=z, fx=lerp(540, 560, prog(u, cr, zs)), fy=1000))


def S14(t, u, d):
    w, top, ui = [], [], []
    fr, um = U(14, 60.64), U(14, 61.12)
    w.append(lambda c: fair_bg(c, t))
    k = eo(prog(u, um - 0.4, um + 0.3))
    bt = u * 8
    p = bob(x=lerp(330, 470, k), s=1.05, mouth="grin", ma=1.0, happy=u > um, blush=0.6 * k, look=(0.8, 0),
            arm_r=lerp(0.3, 1.25, k), arm_l=-0.3 if k < 0.5 else -0.3, y=FLOOR - (abs(math.sin(bt)) * 50 if u < um - 0.4 else 0))
    if u < um - 0.4:
        p.update(arm_l=-2.5, arm_r=2.5)
    L = lena(x=lerp(800, 650, k), mirror=True, mouth="grin", ma=1.0, happy=u > um, blush=0.6 * k, look=(-0.8, 0), arm_l=-1.25 * k, arm_r=1.25 * k)
    w += [lambda c: draw_bob(c, L), lambda c: draw_bob(c, p)]
    if u < um - 0.4:
        ui.append(lambda c: text_out(c, "FREI!", 330, 760, 130 * eback(prog(u, fr - 0.3, fr - 0.1)), YEL, sw=16))
    if u > um:
        ui.append(lambda c: hearts_burst(c, t, ST[14] + um, 560, 850, 12, 7, 450))
        w.append(lambda c: confetti(c, t, ST[14] + um))
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.05 + 0.08 * eio(prog(u, um, d)), fx=560, fy=lerp(960, 900, prog(u, um, d))))


def S15(t, u, d):
    w, top, ui = [], [], []
    vb, bl, zw = U(15, 64.88), U(15, 66.88), U(15, 68.72)
    w.append(lambda c: day_room(c, t))
    # Bob walks left->right past the mirror; the reflection should follow… but stops
    bx = lerp(-150, 1250, prog(u, 0.2, bl + 0.8))
    back = prog(u, bl + 1.0, zw - 0.2)
    if back > 0:
        bx = lerp(1250, 330, eo(back))
    p = bob(x=bx, s=1.0, mouth="smile", ma=0.6, happy=u < bl, look=(0.8, 0))
    if prog(u, 0.2, bl + 0.8) < 1 and back == 0:
        walk(p, u, 11, 0.32)
    elif 0 < back < 1:
        walk(p, u, 14, 0.4); p.update(mirror=True, look=(0.8, 0))
    if back >= 1:
        p.update(mirror=False, look=(0.9, 0), mouth="o", ma=1.2, es=1.55, brow=0.9, sy=1 + 0.03 * math.sin(u * 40))
    rx = min(lerp(-150, 1250, prog(u, 0.2, bl + 0.8)), RX) if u < bl else RX
    if u < bl:
        rx = lerp(-150, 1250, prog(u, 0.2, bl + 0.8))
        rx = min(rx, RX) if u > bl - 0.3 else rx
    r = bob(x=rx, s=1.0, mouth="smile", ma=0.6, happy=u < bl, look=(0.8, 0), mirror=False)
    if u < bl - 0.3:
        walk(r, u, 11, 0.32)
    else:
        r.update(x=RX, look=(-0.8, 0), mouth="smile", ma=0.5, happy=False, brow=-0.4 * prog(u, bl, bl + 0.5))
    winking = u > zw

    def inside(cc):
        draw_bob(cc, r)
        if winking:
            r.update(mouth="grin", ma=1.0, brow=-0.9)
            wink(cc, r, -1)
    w.append(lambda c: mirror_frame(c, inside, glow=0.5 * prog(u, zw, zw + 0.3)))
    top.append(lambda c: draw_bob(c, p))
    if u > zw:
        ui.append(lambda c: sparkle(c, RX + 60, MTOP + 420, 40 * eback(prog(u, zw, zw + 0.2))))
        ui.append(lambda c: wobble_text(c, "*zwinker*", RX, FLOOR + 120, 90 * eback(prog(u, zw, zw + 0.2)), EVIL, t))
    if back >= 1 and u < zw:
        hx, hy = head_pos(p)
        ui.append(lambda c: text_out(c, "?!", hx, hy - 230, 120, YEL, sw=14))
    f = eio(prog(u, zw - 0.3, zw + 0.5))
    post = [lambda c: vignette(c, (0.5, 0, 0.1), 0.6 * prog(u, bl, d)), lambda c: desat(c, 0.3 * prog(u, bl, zw))]
    return dict(world=w, top=top, ui=ui, post=post,
                cam=dict(z=1.0 + 0.6 * f, fx=lerp(540, RX, f), fy=lerp(980, MTOP + 380, f)))


SCHREIB = V(16, 72.0)
FOLGE = V(16, 73.44)


def S16(t, u, d):
    w, top, ui = [], [], []
    w.append(lambda c: day_room(c, t))
    r = sbob(x=RX, s=1.1, look=(-0.8, 0), ma=1.0, brow=-0.9)
    w.append(lambda c: mirror_frame(c, lambda cc: (draw_bob(cc, r), evil_eyes(cc, r, 0.7)), glow=0.5))
    bt = u * 7
    P = bob(x=290, s=1.1, mouth="o", ma=1.0, es=1.4, brow=0.7, look=(0.8, 0), y=FLOOR - abs(math.sin(bt)) * 20)
    w.append(lambda c: draw_bob(c, P))
    kq = prog(u, 0, 0.3)

    def endcard(c):
        c.set_source_rgba(0.04, 0.04, 0.12, 0.72 * kq); c.paint()
        s1 = max(0.001, eback(prog(u, 0.05, 0.35)))
        text_out(c, "Würdest du deinem", 540, 560, 84 * s1, WHITE)
        text_out(c, "Spiegelbild", 540, 690, 104 * s1, YEL, sw=22)
        text_out(c, "noch trauen?", 540, 810, 84 * s1, WHITE)
        s2 = max(0.001, eback(prog(u, 0.4, 0.7)))
        c.save(); c.translate(540, 1010); c.scale(s2, s2)
        rrect(c, -70, -110, 140, 200, 20); fill_out(c, GOLD, 8)
        rrect(c, -52, -92, 104, 164, 12); fill_out(c, rgb("8fb4ff"), 5)
        crack_lines(c, 0, -20, 0.8 + 0.2 * math.sin(t * 4), 25, 6, 3, WHITE, 4)
        c.restore()
        s3 = max(0.001, eback(prog(t, SCHREIB, SCHREIB + 0.3)))
        text_out(c, "Schreib's in die Kommentare!", 540, 1230, 56 * s3, YEL)
        s4 = max(0.001, eback(prog(t, FOLGE, FOLGE + 0.3)))
        pul = 1 + 0.06 * math.sin(max(0, t - FOLGE - 0.3) * 8)
        c.save(); c.translate(540, 1400); c.scale(s4 * pul, s4 * pul)
        rrect(c, -330, -75, 660, 150, 75); fill_out(c, RED, 8)
        c.restore()
        text_out(c, "+ Folge Bob", 540, 1425, 72 * s4 * pul, WHITE, sw=10)
        text_out(c, "Teil 3 kommt!", 540, 1580, 60 * s4, WHITE, sw=8)
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.0), post=[endcard])


FNS = [S0, S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16]
IMPACTS += [(V(0, 3.68), 0.8), (V(1, 6.48), 0.5), (V(2, 10.6), 0.5), (V(2, 12.72), 0.8), (V(4, 19.92), 0.3),
            (V(8, 37.92), 0.4), (V(9, 40.34), 0.6), (V(10, 44.96), 0.5), (V(11, 48.68), 1.4), (V(13, 58.0), 1.2),
            (V(15, 68.72), 0.5)]


def frame(ctx, t):
    B.CAPTIONS = CAPTIONS; B.IMPACTS[:] = IMPACTS
    i = max(k for k in range(len(FNS)) if ST[k] <= t)
    i = min(i, len(FNS) - 1)
    r = FNS[i](t, t - ST[i], ST[i + 1] - ST[i])
    cam = r.get("cam", {})
    sx, sy, zp = B.shake_offset(t)
    z = cam.get("z", 1.0) + zp
    fx, fy = cam.get("fx", 540), cam.get("fy", 960)
    ctx.save()
    ctx.translate(540 + sx, 960 + sy); ctx.scale(z, z); ctx.translate(-fx, -fy)
    background(ctx)
    for f in r.get("world", []):
        f(ctx)
    for f in r.get("top", []):
        f(ctx)
    for f in r.get("ui", []):
        f(ctx)
    ctx.restore()
    for f in r.get("post", []):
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
        os.makedirs("stills15", exist_ok=True)
        for ts in sys.argv[2:]:
            render_png(float(ts), f"stills15/f_{float(ts):05.2f}.png")
    elif sys.argv[1] == "st":
        print(ST, DUR)
    else:
        render_range(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
