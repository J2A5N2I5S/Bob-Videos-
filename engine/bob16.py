#!/usr/bin/env python3
"""Was wäre, wenn du jedes Mal schrumpfst, wenn du lügst? (>60 s)"""
import sys, os, math, random, subprocess
import cairo
import bob as B
from bob import (W, H, FPS, FLOOR, S, rgb, clamp, lerp, prog, eo, ei, eio, eback, bob, walk, draw_bob,
                 dust, hearts_burst, sparkle, heart, text_out, rrect, fill_out, line, background, head_pos,
                 star, OUT, WHITE, YEL, GOLD, GREEN, GREY, RED, BLUE, PINK, SKIN, TEAR, FONT)
from bob3 import hand_pos, sweat, speed_lines, poof, TOM, ALI
from bob6 import overlay
from bob9 import confetti
from bob11 import sunny_bg, magnifier
from bob12 import lena, kev, vignette, desk
from bob13 import desat, flash, classroom_bg, tom, ali, mia
from bob14 import say, pop_in, wobble_text, talk, cat

try:
    from vo16_segments import SEGS, WORDS
except Exception:  # placeholder until the voiceover is analysed
    SEGS = [(i * 3.6, i * 3.6 + 3.4) for i in range(18)]
    WORDS = {}

PADS = [0.35] * 17 + [1.6]
PADS[10] = 0.5; PADS[16] = 0.6
VO_DELAY = 0.05
ST = [0.0]
for (a, b), pd in zip(SEGS, PADS):
    ST.append(round(ST[-1] + (b - a) + pd, 2))
DUR = ST[-1]


def K(i, f):
    """time (relative to scene i start) at fraction f of sentence i – or exact word time if known"""
    if (i, f) in WORDS:
        return VO_DELAY + WORDS[(i, f)] - SEGS[i][0]
    return VO_DELAY + f * (SEGS[i][1] - SEGS[i][0])


def KA(i, f):
    return ST[i] + K(i, f)


ORANGE = rgb("F28C38"); TILE = rgb("D8F0F0"); TILE2 = rgb("BFE3E3"); SWEAT = rgb("4AA3DF"); PANTS = rgb("3B5BA8")
DRAIN = rgb("1a1a24")


# ------------------------------------------------------------------ helpers
def shrink_s(u, steps, s0):
    """steps = [(time, new_scale)], bouncy transitions"""
    s = s0
    for tt, ns in steps:
        k = prog(u, tt, tt + 0.35)
        if k <= 0:
            break
        s = lerp(s, ns, eback(k))
    return s


def ruler(ctx, x, top=FLOOR - 900, h=900, a=1.0):
    ctx.save()
    rrect(ctx, x - 45, top, 90, h, 10); ctx.set_source_rgba(*rgb("FFE9A8"), a); ctx.fill_preserve()
    ctx.set_source_rgba(*OUT, a); ctx.set_line_width(7); ctx.stroke()
    for k in range(0, int(h / 50) + 1):
        y = FLOOR - k * 50
        if y < top + 10:
            break
        L = 40 if k % 2 == 0 else 22
        line(ctx, [(x - 45, y), (x - 45 + L, y)], 5, OUT, a)
        if k % 4 == 0 and k > 0:
            text_out(ctx, str(k * 5), x + 12, y + 12, 30, OUT, a, sw=1)
    ctx.restore()


def height_mark(ctx, x, y, col=RED, txt=None, sc=1.0):
    if sc <= 0.01:
        return
    line(ctx, [(x - 70, y), (x + 70, y)], 10, col)
    if txt:
        text_out(ctx, txt, x + 170, y + 20, 64 * sc, col, sw=10)


def bathroom_bg(ctx):
    ctx.new_path(); ctx.rectangle(-600, -600, W + 1200, FLOOR + 600); ctx.set_source_rgb(*TILE); ctx.fill()
    for i in range(-6, 16):
        line(ctx, [(i * 110, -600), (i * 110, FLOOR)], 4, TILE2)
    for j in range(-6, 16):
        line(ctx, [(-600, j * 110), (W + 600, j * 110)], 4, TILE2)
    ctx.rectangle(-600, FLOOR, W + 1200, H); ctx.set_source_rgb(*rgb("7FA8C9")); ctx.fill()
    line(ctx, [(-600, FLOOR), (W + 600, FLOOR)], 6, rgb("5B86A8"))


def sink(ctx, x):
    rrect(ctx, x - 40, FLOOR - 560, 80, 560, 14); fill_out(ctx, WHITE, 8)
    ctx.new_path(); ctx.move_to(x - 220, FLOOR - 640); ctx.line_to(x + 220, FLOOR - 640)
    ctx.curve_to(x + 200, FLOOR - 520, x - 200, FLOOR - 520, x - 220, FLOOR - 640); ctx.close_path(); fill_out(ctx, WHITE, 9)
    line(ctx, [(x + 60, FLOOR - 640), (x + 60, FLOOR - 720), (x - 20, FLOOR - 720), (x - 20, FLOOR - 690)], 22, rgb("A9B0C0"))
    # cup with toothbrush (dry, unused)
    rrect(ctx, x + 120, FLOOR - 760, 70, 100, 12); fill_out(ctx, PINK, 7)
    line(ctx, [(x + 140, FLOOR - 750), (x + 120, FLOOR - 880)], 14, rgb("5FE0C0"))
    rrect(ctx, x + 102, FLOOR - 910, 34, 44, 8); fill_out(ctx, WHITE, 5)


def sweater_tent(ctx, x, sc, k):
    """oversized blue pullover around shrunk Bob (k = 0..1 visibility)."""
    if k <= 0.01:
        return
    ctx.save(); ctx.translate(x, FLOOR); ctx.scale(sc, sc)
    ctx.new_path(); ctx.move_to(-150, -560); ctx.line_to(150, -560); ctx.line_to(250, 0); ctx.line_to(-250, 0); ctx.close_path()
    fill_out(ctx, BLUE, 10)
    for sg in (-1, 1):
        ctx.new_path(); ctx.move_to(sg * 140, -550); ctx.curve_to(sg * 300, -500, sg * 330, -200, sg * 300, 0)
        ctx.line_to(sg * 230, 0); ctx.curve_to(sg * 250, -250, sg * 230, -420, sg * 150, -460); ctx.close_path(); fill_out(ctx, BLUE, 9)
    for j in range(3):
        line(ctx, [(-200 + j * 10, -60 - j * 40), (200 - j * 10, -60 - j * 40)], 6, rgb("3570B8"))
    ctx.restore()


def pants_pile(ctx, x, y, k, s=1.0):
    """pants sliding from y (hip height) to the floor; k 0..1"""
    yy = lerp(y, FLOOR - 40, ei(k))
    ctx.save(); ctx.translate(x, yy); ctx.scale(s, s * lerp(1.0, 0.35, k))
    rrect(ctx, -130, -60, 260, 120, 30); fill_out(ctx, PANTS, 8)
    line(ctx, [(-120, -40), (120, -40)], 8, rgb("2A4580"))
    ctx.restore()


def teacher(**kw):
    d = dict(body=rgb("6E7F99"), s=1.25, brow=0.2); d.update(kw); return bob(**d)


def glasses(ctx, p):
    hx, hy = head_pos(p); s = p["s"]
    for ex in (-62, 62):
        ctx.new_path(); ctx.arc(hx + ex * s, hy - 15 * s, 58 * s, 0, 2 * math.pi); ctx.set_source_rgb(*OUT); ctx.set_line_width(10 * s); ctx.stroke()
    line(ctx, [(hx - 8 * s, hy - 20 * s), (hx + 8 * s, hy - 20 * s)], 10 * s)


def globe(ctx, x, y, t):
    line(ctx, [(x, y + 110), (x, y + 200)], 14, rgb("8B5A3C"))
    rrect(ctx, x - 80, y + 190, 160, 24, 10); fill_out(ctx, rgb("8B5A3C"), 6)
    ctx.new_path(); ctx.arc(x, y, 110, 0, 2 * math.pi); fill_out(ctx, rgb("4A90E2"), 8)
    ctx.save(); ctx.arc(x, y, 104, 0, 2 * math.pi); ctx.clip()
    off = (t * 60) % 220
    for k in range(-1, 3):
        cx = x - 110 + k * 220 - off + 110
        ctx.new_path(); ctx.save(); ctx.translate(cx, y - 20); ctx.scale(1.3, 0.8); ctx.arc(0, 0, 45, 0, 2 * math.pi); ctx.restore()
        ctx.set_source_rgb(*GREEN); ctx.fill()
        ctx.new_path(); ctx.arc(cx + 60, y + 50, 30, 0, 2 * math.pi); ctx.set_source_rgb(*GREEN); ctx.fill()
    ctx.restore()


def pencil_case(ctx, x, y, open_=1.0, front=False):
    """big pencil case on a desk top, y = bottom"""
    if not front:
        rrect(ctx, x - 330, y - 260, 660, 260, 70); fill_out(ctx, rgb("8E5BD6"), 10)
        rrect(ctx, x - 300, y - 250, 600, 60, 30); ctx.set_source_rgb(*rgb("5c3a96")); ctx.fill()
        cols = [RED, YEL, GREEN, BLUE, ORANGE, PINK]
        for k in range(6):
            px = x - 250 + k * 55 + (0 if k < 3 else 210)
            ctx.save(); ctx.translate(px, y - 230); ctx.rotate(-0.12 + 0.05 * k)
            rrect(ctx, -16, -230, 32, 230, 6); fill_out(ctx, cols[k], 6)
            ctx.new_path(); ctx.move_to(-16, -230); ctx.line_to(16, -230); ctx.line_to(0, -275); ctx.close_path(); fill_out(ctx, SKIN, 5)
            ctx.restore()
    else:
        ctx.new_path(); rrect(ctx, x - 340, y - 170, 680, 170, 60); fill_out(ctx, rgb("A77BEA"), 10)
        for k in range(16):
            line(ctx, [(x - 300 + k * 40, y - 172), (x - 285 + k * 40, y - 160)], 6, GOLD)
        rrect(ctx, x + 250, y - 190, 40, 70, 12); fill_out(ctx, GOLD, 6)


def eraser(ctx, x, y, s=1.0, col=PINK):
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s)
    rrect(ctx, -120, -90, 240, 90, 16); fill_out(ctx, col, 8)
    rrect(ctx, -120, -90, 100, 90, 16); fill_out(ctx, rgb("4A90E2"), 8)
    ctx.restore()


def sneaker(ctx, x, y, s=1.0, mirror=False):
    ctx.save(); ctx.translate(x, y); ctx.scale(-s if mirror else s, s)
    ctx.new_path(); ctx.move_to(-260, 0); ctx.line_to(-260, -260); ctx.curve_to(-180, -300, -80, -300, -40, -230)
    ctx.curve_to(40, -170, 200, -150, 260, -90); ctx.line_to(260, 0); ctx.close_path(); fill_out(ctx, WHITE, 9)
    rrect(ctx, -275, -50, 550, 50, 20); fill_out(ctx, RED, 8)
    for k in range(4):
        line(ctx, [(-150 + k * 50, -250 + k * 20), (-110 + k * 50, -210 + k * 20)], 9, OUT)
    ctx.restore()


def pipe_mouth(ctx, x, y, r=230, dark=1.0):
    ctx.new_path(); ctx.arc(x, y, r + 40, 0, 2 * math.pi); fill_out(ctx, rgb("8A8FA3"), 10)
    ctx.new_path(); ctx.arc(x, y, r, 0, 2 * math.pi); ctx.set_source_rgb(*DRAIN); ctx.fill()
    for k in range(-2, 3):
        line(ctx, [(x + k * 80, y - r * 0.95), (x + k * 80, y + r * 0.95)], 14, rgb("5a5f73"), 0.5 * dark)


def tunnel_bg(ctx, t, light=0.0):
    ctx.new_path(); ctx.rectangle(-600, -600, W + 1200, H + 1200); ctx.set_source_rgb(0.03, 0.03, 0.06); ctx.paint()
    for k in range(9, 0, -1):
        r = 140 * k * (1 + 0.04 * math.sin(t * 1.5 + k))
        ctx.new_path(); ctx.arc(540, 1000, r, 0, 2 * math.pi)
        g = 0.05 + 0.025 * (9 - k)
        ctx.set_source_rgb(g, g, g + 0.04); ctx.fill_preserve()
        ctx.set_source_rgba(0.35, 0.38, 0.5, 0.6); ctx.set_line_width(6); ctx.stroke()
    ctx.new_path(); ctx.save(); ctx.translate(540, FLOOR + 40); ctx.scale(1, 0.18); ctx.arc(0, 0, 500, 0, 2 * math.pi); ctx.restore()
    ctx.set_source_rgba(0.25, 0.35, 0.5, 0.7); ctx.fill()
    if light > 0:
        gg = cairo.RadialGradient(540, 900, 50, 540, 900, 900)
        gg.add_color_stop_rgba(0, 1, 0.95, 0.6, 0.6 * light); gg.add_color_stop_rgba(1, 1, 0.95, 0.6, 0)
        ctx.set_source(gg); ctx.paint()


def drips(ctx, t, x0=300, n=4):
    for k in range(n):
        ph = (t * 0.7 + k * 0.37) % 1
        x = x0 + k * 160
        y = 520 + ph * 900
        ctx.new_path(); ctx.save(); ctx.translate(x, y); ctx.scale(1, 1.4); ctx.arc(0, 0, 12, 0, 2 * math.pi); ctx.restore()
        ctx.set_source_rgba(0.5, 0.75, 1, 0.8 * (1 - ph)); ctx.fill()


def schoolyard_bg(ctx, t, sunset=0.0):
    g = cairo.LinearGradient(0, 0, 0, FLOOR)
    top = (lerp(0.36, 0.55, sunset), lerp(0.62, 0.3, sunset), lerp(0.92, 0.55, sunset))
    bot = (lerp(0.75, 1.0, sunset), lerp(0.9, 0.65, sunset), lerp(0.98, 0.45, sunset))
    g.add_color_stop_rgb(0, *top); g.add_color_stop_rgb(1, *bot)
    ctx.rectangle(-600, -600, W + 1200, FLOOR + 600); ctx.set_source(g); ctx.fill()
    if sunset > 0:
        ctx.new_path(); ctx.arc(820, FLOOR - 380, 170, 0, 2 * math.pi); ctx.set_source_rgba(1, 0.8, 0.35, sunset); ctx.fill()
    # school wall + windows
    rrect(ctx, -200, FLOOR - 760, 820, 760, 0); fill_out(ctx, rgb("E8B07A"), 10)
    for wx in (40, 260, 480):
        rrect(ctx, wx - 70, FLOOR - 680, 140, 160, 8); fill_out(ctx, rgb("9fd3ff"), 7)
    # basketball hoop
    line(ctx, [(930, FLOOR), (930, FLOOR - 900)], 22, rgb("5a5a7a"))
    rrect(ctx, 780, FLOOR - 1050, 220, 160, 10); fill_out(ctx, WHITE, 8)
    rrect(ctx, 840, FLOOR - 1000, 100, 70, 4); ctx.set_source_rgb(*RED); ctx.set_line_width(7); ctx.stroke()
    ctx.new_path(); ctx.save(); ctx.translate(890, FLOOR - 900); ctx.scale(1, 0.3); ctx.arc(0, 0, 70, 0, 2 * math.pi); ctx.restore()
    ctx.set_source_rgb(*ORANGE); ctx.set_line_width(9); ctx.stroke()
    for k in range(5):
        line(ctx, [(830 + k * 30, FLOOR - 895), (845 + k * 22, FLOOR - 800)], 4, WHITE)
    ctx.rectangle(-600, FLOOR, W + 1200, H); ctx.set_source_rgb(*rgb("C66A4A")); ctx.fill()
    for k in range(-2, 8):
        line(ctx, [(k * 260 - 100, FLOOR + 120), (k * 260 + 20, FLOOR + 120)], 8, WHITE, 0.8)


def ant(ctx, x, y, s, t):
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s)
    for k in range(3):
        sw = 10 * math.sin(t * 20 + k)
        line(ctx, [(-30 + k * 30, -30), (-50 + k * 35 + sw, 0)], 6)
        line(ctx, [(-30 + k * 30, -30), (-10 + k * 35 - sw, 0)], 6)
    for cx, r in ((-60, 22), (0, 18), (55, 32)):
        ctx.new_path(); ctx.arc(cx, -38, r, 0, 2 * math.pi); ctx.set_source_rgb(*OUT); ctx.fill()
    line(ctx, [(-70, -55), (-100, -95)], 5); line(ctx, [(-60, -58), (-75, -100)], 5)
    ctx.new_path(); ctx.arc(-66, -42, 6, 0, 2 * math.pi); ctx.set_source_rgb(1, 1, 1); ctx.fill()
    ctx.restore()


def claw_paw(ctx, x, y, s, rot=0.0):
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s)
    rrect(ctx, -90, -500, 180, 500, 80); fill_out(ctx, rgb("F2A65A"), 9)
    ctx.new_path(); ctx.arc(0, 0, 110, 0, 2 * math.pi); fill_out(ctx, rgb("F2A65A"), 9)
    for k in (-1, 0, 1):
        ctx.new_path(); ctx.move_to(k * 60 - 15, 80); ctx.line_to(k * 60 + 15, 80); ctx.line_to(k * 70, 190); ctx.close_path()
        fill_out(ctx, WHITE, 6)
    ctx.restore()


def glow_eyes(ctx, x, y, s, a=1.0):
    for sg in (-1, 1):
        g = cairo.RadialGradient(x + sg * 45 * s, y, 0, x + sg * 45 * s, y, 80 * s)
        g.add_color_stop_rgba(0, 1, 0.9, 0.2, 0.7 * a); g.add_color_stop_rgba(1, 1, 0.9, 0.2, 0)
        ctx.set_source(g); ctx.arc(x + sg * 45 * s, y, 80 * s, 0, 2 * math.pi); ctx.fill()


def lie_meter(ctx, x, y, n, sc=1.0):
    """little 'LÜGEN: n' badge"""
    if sc <= 0.01:
        return
    ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc)
    rrect(ctx, -150, -55, 300, 110, 30); fill_out(ctx, RED, 8)
    ctx.restore()
    text_out(ctx, f"LÜGEN: {n}", x, y + 20 * sc, 52 * sc, WHITE, sw=8)


def shrink_fx(ctx, t, t0, x, y, sc=1.0, txt="SCHRUMPF!", tx=None, ty=None):
    d = t - t0
    if d < 0 or d > 1.1:
        return
    poof(ctx, t, t0, x, y, sc)
    text_out(ctx, txt, tx if tx is not None else x, ty if ty is not None else y - 200 * sc,
             100 * eback(prog(d, 0, 0.2)), YEL, 1 - prog(d, 0.8, 1.1), sw=16)


def grow_fx(ctx, t, t0, x, y, sc=1.0, txt="WACHS!", ty=None):
    d = t - t0
    if d < 0 or d > 1.1:
        return
    for k in range(6):
        an = k * math.pi / 3 + d * 2
        sparkle(ctx, x + math.cos(an) * 170 * sc * eo(d), y + math.sin(an) * 140 * sc * eo(d), 34 * sc * (1 - d / 1.1))
    text_out(ctx, txt, x if ty is None else 540, y - 220 * sc if ty is None else ty, 100 * eback(prog(d, 0, 0.2)), GREEN, 1 - prog(d, 0.8, 1.1), sw=16)


# ------------------------------------------------------------------ captions
CAPTIONS_RAW = [
    "Was wäre, wenn du jedes Mal *schrumpfst,* wenn du *lügst?*",
    "Bob zu Mama: *„Ich* *hab* *Zähne* *geputzt!“* – zack, *10* *cm* *kleiner!*",
    "Seine *Hose* rutschte, sein *Pulli* war plötzlich ein *Zelt!*",
    "Der Lehrer: *„Hausaufgaben* *gemacht?“* Bob: *„Klar!“* – *schrumpf!*",
    "Jetzt passte er in Lenas *Federmäppchen.*",
    "*Kevin* grinste: „Du traust dich nicht, die *Wahrheit* zu sagen!“",
    "Bob log: *„Ich* *hab* *vor* *nichts* *Angst!“* – klein wie eine *Maus.*",
    "Dann kam die *Schulkatze.* Riesige *Augen.* Riesige *Krallen!*",
    "Bob *rannte* – durch *Turnschuhe,* über *Radiergummis,* ins *Abflussrohr!*",
    "Allein im *Dunkeln:* „Ich hab *gelogen.* Die *ganze* Zeit.“",
    "Und plötzlich… *wuchs* er ein kleines *Stück.*",
    "Die *Wahrheit* macht *groß!* Bob rief *alles* *raus!*",
    "Mit jedem Satz wurde er *größer* – bis er wieder ganz der *Alte* war!",
    "Kevin lachte: *„Ich* *lüge* *nie!“* – und schrumpfte auf *Ameisengröße.*",
    "Alle *jubelten* – und Lena *umarmte* Bob ganz *fest.*",
    "Dann flüsterte sie: *„Magst* *du* *mich* *eigentlich?“*",
    "Bob wurde *knallrot:* *„Nein.“* … Und *schrumpfte.*",
]
CAPTIONS = [(ST[i], ST[i + 1], txt) for i, txt in enumerate(CAPTIONS_RAW)]
IMPACTS = []


# ------------------------------------------------------------------ scenes
def S0(t, u, d):
    w, top, ui = [], [], []
    a, b = K(0, 0.45), K(0, 0.88)
    w.append(lambda c: sunny_bg(c))
    w.append(lambda c: ruler(c, 840))
    s = shrink_s(u, [(a, 1.0), (b, 0.62)], 1.3)
    p = bob(x=430, s=s, mouth="o" if u > a else "grin", ma=1.2 if u > a else 1.0, es=1.0 + 0.5 * prog(u, a, a + 0.3),
            brow=0.8 if u > a else None, arm_l=-2.4 if u > a else -0.2, arm_r=2.4 if u > a else 0.2,
            sy=1 + 0.06 * math.sin(u * 40) * prog(u, a, a + 0.5))
    w.append(lambda c: draw_bob(c, p))
    hy = FLOOR - 690 * s
    w.append(lambda c: height_mark(c, 840, hy, RED))
    if u < a:
        ui.append(lambda c: say(c, 690, 700, "Ich lüge nie!", pop_in(u, 0.05) * 0.9, (-0.6, 1)))
    ui.append(lambda c: shrink_fx(c, t, ST[0] + a, 430, FLOOR - 500, 1.0, "SCHRUMPF!", 540, 1730))
    ui.append(lambda c: shrink_fx(c, t, ST[0] + b, 430, FLOOR - 350, 0.8, "LÜGE?!", 540, 1730))
    z = 1.0 + 0.06 * eio(prog(u, 0, d))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[0] + a, 0.18, (1, 1, 0.7))],
                cam=dict(z=z, fx=560, fy=lerp(980, 1060, prog(u, a, d))))


def S1(t, u, d):
    w, top, ui = [], [], []
    sp, zk = K(1, 0.12), K(1, 0.62)
    w.append(bathroom_bg)
    w.append(lambda c: sink(c, 800))
    s = shrink_s(u, [(zk, 1.08)], 1.25)
    p = bob(x=380, s=s, mouth="grin", ma=0.9, look=(-0.3, -0.2), brow=0.1, arm_r=0.3, arm_l=-0.3)
    if sp < u < zk:
        p.update(mouth="grin", ma=talk(u, sp, zk - 0.1, 15) * 0.6 + 0.5, look=(-0.8, -0.3), arm_r=-0.5, arm_l=-2.6 + 0.2 * math.sin(u * 8))
    if u > zk:
        p.update(mouth="o", ma=1.3, es=1.5, brow=0.9, look=(0, 1), arm_l=-0.4, arm_r=0.4)
    w.append(lambda c: draw_bob(c, p))
    if u < zk:
        ui.append(lambda c: say(c, 650, 740, ["Ich hab schon", "Zähne geputzt!"], pop_in(u, sp) * 0.9, (-0.7, 1)))
    if u < sp + 0.6:
        ui.append(lambda c: text_out(c, "Mama: „Zähne?“", 150, 1720, 0.1 + 66 * pop_in(u, 0.0), PINK, sw=10, align="l"))
    ui.append(lambda c: shrink_fx(c, t, ST[1] + zk, 380, FLOOR - 450, 1.0, "– 10 cm!", 380, 1700))
    if u > zk:
        hx, hy = head_pos(p)
        ui.append(lambda c: sweat(c, hx, hy, t, 1.0))
    z = 1.0 + 0.15 * eio(prog(u, zk, d))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[1] + zk, 0.15)],
                cam=dict(z=z, fx=lerp(540, 420, prog(u, zk, d)), fy=lerp(980, 1040, prog(u, zk, d))))


def S2(t, u, d):
    w, top, ui = [], [], []
    ho, pu = K(2, 0.2), K(2, 0.55)
    w.append(bathroom_bg)
    w.append(lambda c: sink(c, 900))
    s = 0.95
    p = bob(x=470, s=s, body=BLUE, mouth="o", ma=1.0, es=1.4, brow=0.8, look=(0, 1), arm_l=-0.2, arm_r=0.2)
    pk = prog(u, ho, ho + 0.6)
    if u > ho:
        p.update(mouth="o", ma=1.3 + 0.2 * math.sin(u * 20), look=(0, 1))
    sk = eback(prog(u, pu, pu + 0.4))
    if u > pu:
        p.update(arm_l=-2.0 + 0.4 * math.sin(u * 10), arm_r=2.0 - 0.4 * math.sin(u * 10), look=(0.6 * math.sin(u * 4), -0.3),
                 mouth="wavy", es=1.5)
    w.append(lambda c: sweater_tent(c, 470, 1.25, sk))
    w.append(lambda c: draw_bob(c, p))
    w.append(lambda c: pants_pile(c, 470, FLOOR - 180, pk, 1.3))
    if u > ho:
        ui.append(lambda c: text_out(c, "RUTSCH!", 760, 1420, 100 * eback(prog(u, ho, ho + 0.2)), YEL, 1 - prog(u, pu, pu + 0.3), sw=14))
    if u > pu:
        ui.append(lambda c: wobble_text(c, "ZELT?!", 540, 1720, 120 * eback(prog(u, pu, pu + 0.2)), WHITE, t, sw=16))
    z = 1.0 + 0.08 * math.sin(u * 2)
    return dict(world=w, top=top, ui=ui, cam=dict(z=z, fx=520, fy=1020))


def S3(t, u, d):
    w, top, ui = [], [], []
    q, kl, sc = K(3, 0.1), K(3, 0.68), K(3, 0.82)
    w.append(classroom_bg)
    w.append(lambda c: text_out(c, "Hausaufgaben!", 540, 760, 90, WHITE, 0.75, sw=1))
    w.append(lambda c: globe(c, 120, FLOOR - 560, t))
    T_ = teacher(x=860, mirror=True, look=(-0.8, 0.2), mouth="o", ma=talk(u, q, kl - 0.2, 14) + 0.2, arm_l=-1.8 if u < kl else -0.3)
    w.append(lambda c: draw_bob(c, T_))
    w.append(lambda c: glasses(c, T_))
    s = shrink_s(u, [(sc, 0.78)], 1.0)
    p = bob(x=420, y=FLOOR - 40, s=s, sit=1.0, look=(0.8, -0.3), mouth="line", brow=0.5)
    if u > kl - 0.15:
        p.update(mouth="grin", ma=1.0, arm_r=-2.6 if u < sc else 0.2)
    if u > sc:
        p.update(mouth="o", ma=1.2, es=1.5, brow=0.9, look=(0, 1))
    w.append(lambda c: draw_bob(c, p))
    w.append(lambda c: desk(c, 420))
    if q - 0.1 < u < kl:
        ui.append(lambda c: say(c, 700, 1700, ["Hausaufgaben", "gemacht?"], pop_in(u, q - 0.1) * 0.9, (0.4, -1)))
    if kl - 0.15 < u < sc + 0.6:
        ui.append(lambda c: say(c, 330, 700, "Klar!", pop_in(u, kl - 0.15) * 1.0, (0.2, 1)))
    ui.append(lambda c: shrink_fx(c, t, ST[3] + sc, 420, FLOOR - 550, 0.9, "SCHRUMPF!", 540, 1730))
    if u > sc:
        ui.append(lambda c: lie_meter(c, 860, 610, 2, eback(prog(u, sc, sc + 0.3))))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[3] + sc, 0.15)],
                cam=dict(z=1.0 + 0.1 * eio(prog(u, sc, d)), fx=lerp(560, 440, prog(u, sc, d)), fy=1000))


def S4(t, u, d):
    w, top, ui = [], [], []
    fe = K(4, 0.55)
    # desk top close-up
    def bg(c):
        c.new_path(); c.rectangle(-600, -600, W + 1200, H + 1200); c.set_source_rgb(*rgb("5a8a7a")); c.paint()
        c.rectangle(-600, FLOOR - 200, W + 1200, H); c.set_source_rgb(*rgb("C69C6D")); c.fill()
        line(c, [(-600, FLOOR - 200), (W + 600, FLOOR - 200)], 10, rgb("8B5A3C"))
    w.append(bg)
    L = lena(x=930, y=FLOOR + 900, s=2.4, mirror=True, look=(-0.9, 0.7), mouth="smile", ma=0.6, es=1.0)
    if u > fe:
        L.update(es=1.25, mouth="o", ma=0.7, brow=0.6)
    w.append(lambda c: draw_bob(c, L))
    peek = eo(prog(u, 0.3, 1.1))
    w.append(lambda c: pencil_case(c, 420, FLOOR - 120))
    p = bob(x=420, y=FLOOR - 140 - 220 * peek, s=0.36, look=(0.8, -0.3), mouth="smile", ma=0.6, brow=0.3,
            arm_l=-2.2 if u > fe else -0.4, arm_r=2.2 if u > fe else 0.4)
    if u > fe:
        p.update(mouth="grin", ma=0.9, y=FLOOR - 360 - 12 * abs(math.sin(u * 8)))
    w.append(lambda c: draw_bob(c, p))
    w.append(lambda c: pencil_case(c, 420, FLOOR - 120, front=True))
    if u > fe:
        hx, hy = head_pos(p)
        ui.append(lambda c: say(c, 330, 720, "Hi Lena…", pop_in(u, fe) * 0.85, (0.1, 1)))
        ui.append(lambda c: text_out(c, "WINZIG!", 540, 1760, 110 * eback(prog(u, fe, fe + 0.2)), YEL, sw=14))
    z = 1.05 + 0.1 * eio(prog(u, 0, d))
    return dict(world=w, top=top, ui=ui, cam=dict(z=z, fx=520, fy=lerp(1000, 1080, prog(u, 0, d))))


def S5(t, u, d):
    w, top, ui = [], [], []
    gr, we = K(5, 0.12), K(5, 0.3)
    w.append(lambda c: schoolyard_bg(c, t))
    k = eo(prog(u, 0, 0.9))
    Kv = kev(x=lerp(1250, 760, k), mirror=True, look=(-0.8, 0.5), mouth="grin", ma=0.8, brow=-0.7, arm_l=-0.3, arm_r=0.3)
    if k < 1:
        walk(Kv, u, 12, 0.35)
        Kv.update(mirror=True)
    if u > we:
        Kv.update(ma=talk(u, we, d - 0.4, 14) * 0.6 + 0.4, arm_l=-1.4, head_rot=-0.08 * math.sin(u * 5))
    w.append(lambda c: draw_bob(c, Kv))
    p = bob(x=330, s=0.75, look=(0.8, -0.4), mouth="wavy", ma=0.8, es=1.2, brow=0.6)
    w.append(lambda c: draw_bob(c, p))
    if u > gr:
        hx, hy = head_pos(Kv)
        ui.append(lambda c: text_out(c, "HEHE…", hx, hy - 240, 80 * eback(prog(u, gr, gr + 0.2)), rgb("3DDC84"), 1 - prog(u, we, we + 0.3), sw=12))
    if u > we:
        ui.append(lambda c: say(c, 600, 1700, ["Du traust dich nicht,", "die Wahrheit zu sagen!"], pop_in(u, we) * 0.85, (0.5, -1)))
    hx2, hy2 = head_pos(p)
    ui.append(lambda c: sweat(c, hx2, hy2, t, 0.8))
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.0 + 0.08 * eio(prog(u, 0, d)), fx=lerp(600, 560, prog(u, 0, d)), fy=1000))


def S6(t, u, d):
    w, top, ui = [], [], []
    lo, kl = K(6, 0.08), K(6, 0.62)
    post_ = []
    w.append(lambda c: schoolyard_bg(c, t))
    Kv = kev(x=800, mirror=True, look=(-0.8, 0.5), mouth="grin", ma=0.8, brow=-0.7)
    if u > kl + 0.3:
        Kv.update(mouth="grin", ma=1.0, happy=True, y=FLOOR - abs(math.sin(u * 10)) * 25, head_rot=0.08 * math.sin(u * 10))
    w.append(lambda c: draw_bob(c, Kv))
    s = shrink_s(u, [(kl, 0.24)], 0.75)
    p = bob(x=330, s=s, look=(0.8, -0.4), mouth="grin", ma=1.0, brow=-0.4, sx=1.1, arm_l=-0.9, arm_r=0.9)
    if u > kl:
        p.update(mouth="o", ma=1.3, es=1.6, brow=0.9, look=(0.6, -1), sx=1.0, arm_l=-2.5, arm_r=2.5)
    w.append(lambda c: draw_bob(c, p))
    if lo < u < kl + 0.2:
        ui.append(lambda c: say(c, 330, 700, ["Ich hab vor gar", "nichts Angst!"], pop_in(u, lo) * 0.9, (0.0, 1)))
    if u < kl + 1.0:
        ui.append(lambda c: shrink_fx(c, t, ST[6] + kl, 330, FLOOR - 200, 1.0, "MAUS-GRÖSSE!", 540, 1730))
    if u > kl + 0.3:
        hx, hy = head_pos(Kv)
        if u > kl + 1.0:
            post_.append(lambda c: wobble_text(c, "HAHAHA!", 540, 1730, 110, rgb("3DDC84"), t, sw=14))
        ui.append(lambda c: lie_meter(c, 300, 1720 - 180, 3, eback(prog(u, kl + 0.3, kl + 0.6))))
    z = 1.0 + 0.35 * eio(prog(u, kl + 0.2, d))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[6] + kl, 0.18)] + post_,
                cam=dict(z=z, fx=lerp(560, 360, prog(u, kl + 0.2, d)), fy=lerp(1000, 1280, prog(u, kl + 0.2, d))))


def S7(t, u, d):
    w, top, ui = [], [], []
    ka, au, kr = K(7, 0.1), K(7, 0.45), K(7, 0.75)
    post = []
    w.append(lambda c: schoolyard_bg(c, t))
    k = eo(prog(u, ka, ka + 1.0))
    cs = 3.4
    cy = FLOOR + 80
    cx = lerp(1500, 680, k)
    bl = 1.0 if (u % 2.3) > 0.15 else 0.1
    w.append(lambda c: cat(c, cx, cy, cs, t, 0.0 if u < kr else 0.9, (-0.7, 0.6), False, bl))
    if u > au:
        hy = cy - 260 * cs - 20 * cs
        ui.append(lambda c: glow_eyes(c, cx, hy, cs, 0.6 + 0.4 * math.sin(u * 8)))
    if u > kr:
        kk = eback(prog(u, kr, kr + 0.3))
        top.append(lambda c: claw_paw(c, 460, lerp(700, 1150, kk), 1.0, 0.25))
        ui.append(lambda c: text_out(c, "KRALLEN!", 540, 1740, 120 * kk, RED, sw=16))
    p = bob(x=260, s=0.24, mouth="o", ma=1.4, es=1.6, brow=0.9, look=(0.9, -1), arm_l=-2.5, arm_r=2.5,
            sy=1 + 0.06 * math.sin(u * 45))
    top.append(lambda c: draw_bob(c, p))
    if au < u < kr:
        ui.append(lambda c: text_out(c, "AUGEN!", 540, 1740, 120 * eback(prog(u, au, au + 0.2)), YEL, sw=16))
    if u < au:
        ui.append(lambda c: text_out(c, "MIAU.", 760, 1740, 120 * eback(prog(u, ka + 0.3, ka + 0.5)), WHITE, sw=16))
    post.append(lambda c: vignette(c, (0.2, 0, 0.1), 0.7 * prog(u, ka, au)))
    z = 1.0 + 0.12 * eio(prog(u, au, d))
    return dict(world=w, top=top, ui=ui, post=post, cam=dict(z=z, fx=lerp(540, 520, prog(u, au, d)), fy=lerp(980, 1000, prog(u, au, d))))


def S8(t, u, d):
    w, top, ui = [], [], []
    tu, ra, ab = K(8, 0.3), K(8, 0.55), K(8, 0.8)
    post = []
    # side-scroll chase: world moves left
    off = u * 520
    def bg(c):
        c.new_path(); c.rectangle(-600, -600, W + 1200, H + 1200); c.set_source_rgb(*rgb("C66A4A")); c.paint()
        c.rectangle(-600, -600, W + 1200, FLOOR - 300 + 600); c.set_source_rgb(*rgb("E8B07A")); c.fill()
        for k in range(-2, 10):
            xx = k * 300 - (off * 0.4) % 300
            line(c, [(xx, -600), (xx, FLOOR - 300)], 6, rgb("D99A6A"))
    w.append(bg)
    w.append(lambda c: sneaker(c, 600 - off + 600, FLOOR, 1.1))
    w.append(lambda c: sneaker(c, 1300 - off + 600, FLOOR, 1.0, True))
    w.append(lambda c: eraser(c, 2100 - off + 600, FLOOR, 1.1))
    w.append(lambda c: eraser(c, 2500 - off + 600, FLOOR, 0.9, YEL))
    pipe_x = 3150 - off + 600
    w.append(lambda c: pipe_mouth(c, pipe_x, FLOOR - 200, 220))
    bx = 300 + 40 * math.sin(u * 3)
    hop = abs(math.sin(u * 9)) * 60
    in_pipe = pipe_x < bx + 120 and u > ab
    if 1900 - off + 600 < bx < 2700 - off + 600:
        hop += 120
    p = bob(x=bx, y=FLOOR - hop, s=0.3, mouth="o", ma=1.3, es=1.5, brow=0.9, look=(1, 0), arm_l=-2.3, arm_r=2.3)
    walk(p, u, 24, 0.7)
    if in_pipe:
        k2 = prog(u, ab, ab + 0.4)
        p.update(s=0.3 * (1 - 0.8 * k2), y=lerp(FLOOR - hop, FLOOR - 200, k2), x=lerp(bx, pipe_x, k2))
    w.append(lambda c: draw_bob(c, p))
    # chasing cat paw from the left
    px = 60 + 60 * math.sin(u * 6)
    top.append(lambda c: claw_paw(c, px, 1000 + 120 * math.sin(u * 7), 1.0, -1.2 + 0.3 * math.sin(u * 7)))
    ui.append(lambda c: speed_lines(c, bx - 150, FLOOR - 200, 1, 0.9, 3, t))
    words = [(tu, "TURNSCHUHE!", WHITE), (ra, "RADIERGUMMIS!", PINK), (ab, "ROHR!", YEL)]
    for i, (tt, txt, col) in enumerate(words):
        nxt = words[i + 1][0] if i + 1 < len(words) else d
        if tt < u < nxt:
            ui.append(lambda c, tt=tt, txt=txt, col=col: text_out(c, txt, 540, 1740, 110 * eback(prog(u, tt, tt + 0.2)), col, sw=16))
    if u < tu:
        ui.append(lambda c: text_out(c, "LAUF, BOB!", 540, 1740, 110 * eback(prog(u, 0, 0.2)), YEL, sw=16))
    return dict(world=w, top=top, ui=ui, post=post, cam=dict(z=1.0, fx=540, fy=1050 + 10 * math.sin(u * 9)))


def S9(t, u, d):
    w, top, ui = [], [], []
    sch = K(9, 0.35)
    w.append(lambda c: tunnel_bg(c, t))
    w.append(lambda c: drips(c, t))
    p = bob(x=540, y=FLOOR + 20, s=0.42, sit=1.0, mouth="cry", ma=0.8, es=1.1, brow=0.8, look=(0, 0.6),
            tears=prog(u, 0.2, 1.0), tt=u, arm_l=-0.7, arm_r=0.7, sy=1 + 0.03 * math.sin(u * 14))
    w.append(lambda c: draw_bob(c, p))
    post = [lambda c: desat(c, 0.55), lambda c: vignette(c, (0, 0, 0.03), 0.8)]
    if u > sch:
        post.append(lambda c: say(c, 540, 1660, ["Ich hab gelogen.", "Die ganze Zeit."], pop_in(u, sch) * 0.9, (0, -1), col=rgb("DDE6FF")))
    z = 1.1 + 0.3 * eio(prog(u, 0, d))
    return dict(world=w, top=top, ui=ui, post=post, cam=dict(z=z, fx=540, fy=lerp(1100, 1250, prog(u, 0, d))))


def S10(t, u, d):
    w, top, ui = [], [], []
    wu = K(10, 0.55)
    w.append(lambda c: tunnel_bg(c, t, 0.4 * prog(u, wu, wu + 0.6)))
    s = shrink_s(u, [(wu, 0.55)], 0.42)
    p = bob(x=540, y=FLOOR + 20, s=s, sit=lerp(1.0, 0.0, prog(u, wu - 0.2, wu + 0.3)), mouth="cry" if u < wu else "o", ma=0.8,
            es=1.1 + 0.4 * prog(u, wu, wu + 0.3), brow=0.8 if u < wu else 0.9, look=(0, 0.6) if u < wu else (0, 1),
            tears=0.6 * (1 - prog(u, wu, wu + 0.5)), tt=u, arm_l=-0.7, arm_r=0.7)
    w.append(lambda c: draw_bob(c, p))
    ui.append(lambda c: grow_fx(c, t, ST[10] + wu, 540, FLOOR - 250, 0.9, "+1 cm?!"))
    post = [lambda c: desat(c, 0.55 * (1 - prog(u, wu, wu + 0.5))), lambda c: vignette(c, (0, 0, 0.03), 0.8)]
    if u < wu:
        post.append(lambda c: text_out(c, "…", 540, 1700, 160, WHITE, sw=16))
    z = 1.4 - 0.15 * eio(prog(u, wu, d))
    return dict(world=w, top=top, ui=ui, post=post + [lambda c: flash(c, t, ST[10] + wu, 0.2, (1, 1, 0.7))],
                cam=dict(z=z, fx=540, fy=1250))


TRUTHS = [(0.45, "Keine Zähne geputzt!"), (0.62, "Keine Hausaufgaben!"), (0.82, "Angst vor Katzen!")]


def S11(t, u, d):
    w, top, ui = [], [], []
    wa = K(11, 0.05)
    ts = [K(11, f) for f, _ in TRUTHS]
    light = 0.5 + 0.5 * prog(u, 0, d)
    w.append(lambda c: tunnel_bg(c, t, light))
    s = shrink_s(u, [(ts[0], 0.7), (ts[1], 0.86), (ts[2], 1.02)], 0.55)
    p = bob(x=540, s=s, mouth="grin", ma=1.0, es=1.25, brow=0.4, look=(0, -0.4), arm_l=-2.4, arm_r=2.4)
    if u > wa:
        p.update(y=FLOOR - 25 * abs(math.sin(u * 7)))
    w.append(lambda c: draw_bob(c, p))
    if u < ts[0]:
        ui.append(lambda c: text_out(c, "WAHRHEIT = GROSS!", 540, 1730, 96 * eback(prog(u, wa, wa + 0.25)), GREEN, sw=16))
    for i, (f, txt) in enumerate(TRUTHS):
        a = ts[i]; b = ts[i + 1] if i + 1 < 3 else d
        if a - 0.1 < u < b:
            ui.append(lambda c, a=a, txt=txt: say(c, 540, 1700, txt, pop_in(u, a - 0.1) * 0.95, (0, -1)))
        ui.append(lambda c, a=a: grow_fx(c, t, ST[11] + a, 540, FLOOR - 500 * s, 1.0, "WACHS!"))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[11] + ts[2], 0.2, (1, 1, 0.8))],
                cam=dict(z=1.15 - 0.15 * prog(u, 0, d), fx=540, fy=lerp(1150, 1000, prog(u, 0, d))))


def S12(t, u, d):
    w, top, ui = [], [], []
    gr, al = K(12, 0.4), K(12, 0.8)
    w.append(lambda c: schoolyard_bg(c, t))
    w.append(lambda c: ruler(c, 140))
    # bursts out of a drain grate in the schoolyard
    k = eo(prog(u, 0, 0.6))
    s = shrink_s(u, [(gr, 1.12), (al, 1.22)], 1.02)
    p = bob(x=480, y=FLOOR - 0 if k >= 1 else lerp(FLOOR + 600, FLOOR, k), s=s, mouth="grin", ma=1.0, happy=u > al, es=1.2,
            arm_l=-2.5, arm_r=2.5, look=(0.4, -0.3))
    if u > al:
        p.update(y=FLOOR - abs(math.sin(u * 9)) * 40)
    w.append(lambda c: draw_bob(c, p))
    w.append(lambda c: (rrect(c, 330, FLOOR - 15, 300, 40, 8), fill_out(c, rgb("5a5f73"), 7)))
    w.append(lambda c: height_mark(c, 140, FLOOR - 690 * s, GREEN))
    # the cat, now small next to Bob, runs away
    ck = prog(u, gr, d)
    w.append(lambda c: cat(c, lerp(860, 1400, ei(ck)), FLOOR, 0.9, t, 0.9, (-0.9, 0), False, 1.0))
    if u > gr:
        ui.append(lambda c: text_out(c, "MIAU?!", lerp(860, 1400, ei(ck)), FLOOR - 520, 70, WHITE, 1 - ck, sw=10))
    ui.append(lambda c: grow_fx(c, t, ST[12] + gr, 480, FLOOR - 500, 1.2, "GRÖSSER!", 1740))
    if u > al:
        ui.append(lambda c: text_out(c, "WIEDER GROSS!", 540, 1740, 110 * eback(prog(u, al, al + 0.2)), GREEN, sw=16))
        ui.append(lambda c: confetti(c, t, ST[12] + al))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[12] + 0.1, 0.25)],
                cam=dict(z=1.0, fx=540, fy=980))


def S13(t, u, d):
    w, top, ui = [], [], []
    la, sc = K(13, 0.15), K(13, 0.55)
    post = []
    w.append(lambda c: schoolyard_bg(c, t))
    s = shrink_s(u, [(sc, 0.085)], 1.25)
    Kv = kev(x=700, s=s, mirror=True, look=(-0.7, -0.2), mouth="grin", ma=0.9, brow=-0.6, arm_l=-0.3, arm_r=0.3)
    if la < u < sc:
        Kv.update(arm_l=-2.0, ma=talk(u, la, sc, 14) * 0.6 + 0.4)
    if u > sc:
        Kv.update(mouth="o", ma=1.3, es=1.6, brow=0.9, arm_l=-2.5, arm_r=2.5, look=(0, -1))
    w.append(lambda c: draw_bob(c, Kv))
    p = bob(x=300, s=1.25, look=(0.8, 0), mouth="smile", ma=0.6, brow=0.2)
    if u > sc + 0.3:
        p.update(mouth="grin", ma=1.0, happy=True, y=FLOOR - abs(math.sin(u * 10)) * 25)
    w.append(lambda c: draw_bob(c, p))
    if u > sc + 0.4:
        w.append(lambda c: ant(c, lerp(1100, 780, prog(u, sc + 0.4, d)), FLOOR, 0.9, t))
    if la < u < sc + 0.2:
        ui.append(lambda c: say(c, 700, 1700, "Ich lüge nie!", pop_in(u, la) * 0.95, (0.3, -1)))
    if u < sc + 0.5:
        ui.append(lambda c: shrink_fx(c, t, ST[13] + sc, 700, FLOOR - 400, 1.2, "SCHRUMPF!", 540, 1730))
    if u > sc + 0.5:
        ui.append(lambda c: magnifier(c, 700, FLOOR + 25, 0.0))
        post.append(lambda c: text_out(c, "AMEISEN-KEVIN!", 540, 1730, 100 * eback(prog(u, sc + 0.5, sc + 0.7)), YEL, sw=16))
    z = 1.0 + 0.5 * eio(prog(u, sc + 0.3, sc + 1.0))
    return dict(world=w, top=top, ui=ui, post=post,
                cam=dict(z=z, fx=lerp(540, 720, prog(u, sc + 0.3, sc + 1.0)), fy=lerp(1000, FLOOR - 140, prog(u, sc + 0.3, sc + 1.0))))


def S14(t, u, d):
    w, top, ui = [], [], []
    ju, um = K(14, 0.1), K(14, 0.5)
    w.append(lambda c: schoolyard_bg(c, t))
    bt = u * 9
    fr = [mia(x=120, s=0.85, mouth="grin", happy=True, arm_l=-2.5, arm_r=2.5, y=FLOOR - abs(math.sin(bt)) * 40),
          tom(x=960, s=0.85, mirror=True, mouth="grin", happy=True, arm_l=-2.5, arm_r=2.5, y=FLOOR - abs(math.sin(bt + 1)) * 40)]
    for f in fr:
        w.append(lambda c, f=f: draw_bob(c, f))
    k = eo(prog(u, um - 0.4, um + 0.3))
    p = bob(x=lerp(330, 460, k), s=1.1, mouth="grin", ma=1.0, happy=u > um, blush=0.6 * k, look=(0.8, 0),
            arm_r=lerp(0.3, 1.25, k), arm_l=-2.5 if k < 0.5 else -0.3)
    L = lena(x=lerp(800, 640, k), mirror=True, mouth="grin", ma=1.0, happy=u > um, blush=0.6 * k, look=(-0.8, 0),
             arm_l=-1.25 * k, arm_r=1.25 * k)
    w += [lambda c: draw_bob(c, L), lambda c: draw_bob(c, p)]
    w.append(lambda c: confetti(c, t, ST[14] + ju))
    if u < um:
        ui.append(lambda c: text_out(c, "JUHUU!", 540, 1740, 120 * eback(prog(u, ju, ju + 0.2)), YEL, sw=16))
    if u > um:
        ui.append(lambda c: hearts_burst(c, t, ST[14] + um, 560, 850, 12, 7, 450))
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.0 + 0.1 * eio(prog(u, um, d)), fx=560, fy=lerp(1000, 950, prog(u, um, d))))


def S15(t, u, d):
    w, top, ui = [], [], []
    fl = K(15, 0.35)
    post_ = []
    w.append(lambda c: schoolyard_bg(c, t, 1.0))
    p = bob(x=400, s=1.1, mouth="smile", ma=0.6, look=(0.8, 0), blush=0.2)
    L = lena(x=690, mirror=True, mouth="smile", ma=0.5, look=(-0.8, 0.1), blush=0.5, head_rot=-0.12, arm_l=-0.3, arm_r=0.3)
    if u > fl:
        L.update(mouth="o", ma=talk(u, fl, d - 0.3, 12) * 0.5 + 0.2)
        p.update(es=1.3, mouth="o", ma=0.6, brow=0.6, blush=0.6 * prog(u, fl, d))
    w += [lambda c: draw_bob(c, p), lambda c: draw_bob(c, L)]
    if u > fl:
        post_.append(lambda c: say(c, 640, 1680, ["Magst du mich", "eigentlich?"], pop_in(u, fl) * 0.85, (0.2, -1), col=rgb("FFE0EE")))
        lx, ly = head_pos(L)
        ui.append(lambda c: heart(c, lx + 150, ly - 200 - 20 * math.sin(t * 3), 0.9, PINK))
    z = 1.0 + 0.25 * eio(prog(u, 0, d))
    return dict(world=w, top=top, ui=ui, post=[lambda c: vignette(c, (0.4, 0.1, 0.2), 0.4)] + post_,
                cam=dict(z=z, fx=550, fy=lerp(1000, 900, prog(u, 0, d))))


def S16(t, u, d):
    w, top, ui = [], [], []
    ro, ne, sc = K(16, 0.15), K(16, 0.45), K(16, 0.8)
    post = []
    w.append(lambda c: schoolyard_bg(c, t, 1.0))
    s = shrink_s(u, [(sc, 0.7)], 1.1)
    rage = prog(u, ro, ro + 0.5)
    p = bob(x=400, s=s, mouth="wavy", ma=0.8, look=(0, 0.6), blush=1.0, es=1.2, brow=0.5)
    p["rage"] = rage * 0.8
    if u > ne:
        p.update(look=(-0.6, 0.6), mouth="line")
    if u > sc:
        p.update(mouth="o", ma=1.2, es=1.6, brow=0.9, look=(0, -1))
    L = lena(x=690, mirror=True, mouth="smile", ma=0.5, look=(-0.8, 0.3), blush=0.5, head_rot=-0.12)
    if u > sc + 0.3:
        L.update(mouth="grin", ma=0.9, happy=True, head_rot=-0.15)
    w += [lambda c: draw_bob(c, p), lambda c: draw_bob(c, L)]
    if ne - 0.1 < u < sc + 0.2:
        post.append(lambda c: say(c, 470, 1650, "Nein.", pop_in(u, ne - 0.1) * 1.1, (-0.4, -1)))
    if u > ro:
        hx, hy = head_pos(p)
        ui.append(lambda c: sweat(c, hx, hy, t, s))
    if u < sc + 1.0:
        ui.append(lambda c: shrink_fx(c, t, ST[16] + sc, 400, FLOOR - 500, 0.9, "LÜGE!", 540, 1730))
    if u > sc + 0.4:
        lx, ly = head_pos(L)
        ui.append(lambda c: [heart(c, lx - 100 + 100 * i, ly - 230 - 20 * math.sin(t * 4 + i), 0.8, PINK) for i in range(3)])
    if u > sc + 1.0:
        post.append(lambda c: wobble_text(c, "ERWISCHT!", 540, 1730, 110 * eback(prog(u, sc + 1.0, sc + 1.2)), PINK, t, sw=16))
    z = 1.0 + 0.3 * eio(prog(u, sc - 0.2, sc + 0.5))
    return dict(world=w, top=top, ui=ui, post=post,
                cam=dict(z=z, fx=lerp(540, 470, prog(u, sc - 0.2, sc + 0.5)), fy=lerp(1000, 1150, prog(u, sc - 0.2, sc + 0.5))))


def S17(t, u, d):
    w, top, ui = [], [], []
    schreib = K(17, 0.62)
    folge = K(17, 0.85)
    w.append(lambda c: schoolyard_bg(c, t, 1.0))
    p = bob(x=380, s=0.77, mouth="wavy", ma=0.8, blush=1.0, look=(0.8, -0.4), es=1.2)
    L = lena(x=690, mirror=True, mouth="grin", happy=True, blush=0.5)
    w += [lambda c: draw_bob(c, p), lambda c: draw_bob(c, L)]
    kq = prog(u, 0, 0.3)

    def endcard(c):
        c.set_source_rgba(0.04, 0.04, 0.12, 0.72 * kq); c.paint()
        s1 = max(0.001, eback(prog(u, 0.05, 0.35)))
        text_out(c, "Lieber schrumpfen", 540, 560, 84 * s1, WHITE)
        text_out(c, "oder immer", 540, 680, 84 * s1, WHITE)
        text_out(c, "die Wahrheit?", 540, 810, 104 * s1, YEL, sw=22)
        s2 = max(0.001, eback(prog(u, 0.4, 0.7)))
        c.save(); c.translate(540, 1010); c.scale(s2, s2)
        for i, sc_ in enumerate((0.3, 0.2, 0.12)):
            bb = bob(x=-110 + i * 110, y=90, s=sc_, mouth="o", ma=1.0, es=1.3)
            draw_bob(c, bb)
        c.restore()
        s3 = max(0.001, eback(prog(u, schreib, schreib + 0.3)))
        text_out(c, "Schreib's in die Kommentare!", 540, 1230, 56 * s3, YEL)
        s4 = max(0.001, eback(prog(u, folge, folge + 0.3)))
        pul = 1 + 0.06 * math.sin(max(0, u - folge - 0.3) * 8)
        c.save(); c.translate(540, 1400); c.scale(s4 * pul, s4 * pul)
        rrect(c, -330, -75, 660, 150, 75); fill_out(c, RED, 8)
        c.restore()
        text_out(c, "+ Folge Bob", 540, 1425, 72 * s4 * pul, WHITE, sw=10)
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.0), post=[endcard])


FNS = [S0, S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16, S17]
IMPACTS += [(KA(0, 0.45), 0.6), (KA(1, 0.62), 0.4), (KA(3, 0.82), 0.4), (KA(6, 0.62), 0.7), (KA(7, 0.75), 0.9),
            (KA(8, 0.8), 0.4), (KA(11, 0.82), 0.5), (KA(12, 0.1), 0.8), (KA(13, 0.55), 0.6), (KA(16, 0.8), 0.5)]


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
        os.makedirs("stills16", exist_ok=True)
        for ts in sys.argv[2:]:
            render_png(float(ts), f"stills16/f_{float(ts):05.2f}.png")
    elif sys.argv[1] == "st":
        print(ST, DUR)
    else:
        render_range(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
