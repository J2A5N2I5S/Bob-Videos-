#!/usr/bin/env python3
"""Was wäre, wenn Tiere plötzlich sprechen könnten – und alle Geheimnisse ausplaudern? (>60 s)"""
import sys, os, math, random, subprocess
import cairo
import bob as B
from bob import (W, H, FPS, FLOOR, S, rgb, clamp, lerp, prog, eo, ei, eio, eback, bob, walk, draw_bob,
                 dust, hearts_burst, sparkle, heart, text_out, rrect, fill_out, line, background, head_pos,
                 star, rain, OUT, WHITE, YEL, GOLD, GREEN, GREY, RED, BLUE, PINK, SKIN, TEAR, FONT)
from bob3 import hand_pos, sweat, speed_lines, puff, lamp_post
from bob4 import tree, park_ground, house
from bob5 import bed, blanket, zzz
from bob6 import overlay
from bob9 import confetti
from bob10 import bench
from bob11 import sunny_bg, spot
from bob12 import kev, lena, vignette, desk, school_bg, street_bg
from bob13 import bedroom_bg, desat, flash, tom, ali, mia, dark_bg

# voiceover segments (start, end in VO file) – one per sentence (from word-level transcript)
SEGS = [(0.0, 5.58), (5.58, 11.57), (11.57, 13.72), (13.72, 18.0), (18.0, 21.58), (21.58, 26.12),
        (26.12, 29.5), (29.5, 36.36), (36.36, 41.06), (41.06, 44.6), (44.6, 47.95), (47.95, 52.2),
        (52.2, 55.1), (55.1, 58.92), (58.92, 61.65), (61.65, 67.76), (67.76, 73.04)]
PADS = [0.3, 0.4, 0.3, 0.3, 0.3, 0.3, 0.3, 0.4, 0.3, 0.3, 0.4, 0.4, 0.3, 0.3, 0.4, 0.6, 1.8]
VO_DELAY = 0.05
ST = [0.0]
for (a, b), pd in zip(SEGS, PADS):
    ST.append(round(ST[-1] + (b - a) + pd, 2))
DUR = ST[-1]


def V(i, vo_t):
    return ST[i] + VO_DELAY + (vo_t - SEGS[i][0])


def U(i, vo_t):
    return V(i, vo_t) - ST[i]


def talk(u, a, b, sp=17):
    """mouth flap 0..1 while speaking between a and b"""
    if a <= u <= b:
        return 0.25 + 0.75 * abs(math.sin((u - a) * sp))
    return 0.0


# ------------------------------------------------------------------ animals
BROWN = rgb("C68B59"); BROWN2 = rgb("8B5A3C"); SNOUT = rgb("F1D3B0")
CATC = rgb("F2A65A"); CAT2 = rgb("D9823B")


def _eye(ctx, x, y, r, look=(0, 0), blink=1.0, happy=False, glow=None):
    if happy:
        ctx.new_path(); ctx.set_line_cap(cairo.LINE_CAP_ROUND)
        ctx.arc(x, y + r * 0.4, r * 0.8, math.pi * 1.15, math.pi * 1.85)
        ctx.set_source_rgb(*OUT); ctx.set_line_width(r * 0.3); ctx.stroke()
        return
    ctx.save(); ctx.translate(x, y); ctx.scale(1, max(0.08, blink))
    ctx.new_path(); ctx.arc(0, 0, r, 0, 2 * math.pi); fill_out(ctx, WHITE if glow is None else glow, r * 0.22)
    ctx.new_path(); ctx.arc(look[0] * r * 0.45, look[1] * r * 0.45, r * 0.42, 0, 2 * math.pi)
    ctx.set_source_rgb(*(OUT if glow is None else (0.5, 0, 0.05))); ctx.fill()
    ctx.new_path(); ctx.arc(look[0] * r * 0.45 - r * 0.15, look[1] * r * 0.45 - r * 0.15, r * 0.13, 0, 2 * math.pi)
    ctx.set_source_rgb(1, 1, 1); ctx.fill()
    ctx.restore()


def _mouth(ctx, x, y, w, open_, smile=0.0, tongue=True):
    ctx.new_path()
    if open_ < 0.05:
        ctx.move_to(x - w, y); ctx.curve_to(x - w / 2, y + w * 0.6 * smile, x + w / 2, y + w * 0.6 * smile, x + w, y)
        ctx.set_source_rgb(*OUT); ctx.set_line_width(w * 0.22); ctx.set_line_cap(cairo.LINE_CAP_ROUND); ctx.stroke()
        return
    ctx.save(); ctx.translate(x, y); ctx.scale(w, w * (0.25 + 0.9 * open_))
    ctx.arc(0, 0.2, 1, 0, 2 * math.pi); ctx.restore()
    ctx.set_source_rgb(*OUT); ctx.fill_preserve()
    if tongue:
        ctx.save(); ctx.clip()
        ctx.new_path(); ctx.arc(x, y + w * (0.25 + 0.9 * open_) * 0.9, w * 0.6, 0, 2 * math.pi); ctx.set_source_rgb(*RED); ctx.fill()
        ctx.restore()
    ctx.new_path()


def dog(ctx, x, y, s, t, tk=0.0, look=(0, 0), happy=False, wag=1.0, back=0.0, smirk=0.0, glow=None, sx=1.0, brow=None):
    """sitting cartoon dog facing camera (Bello). back=1 shows back of head (turned away). y = floor."""
    ctx.new_path(); ctx.save(); ctx.translate(x, y); ctx.scale(s * sx, s)
    # tail
    wg = math.sin(t * 16) * wag
    ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    line(ctx, [(70, -60), (150 + 25 * wg, -150), (175 + 50 * wg, -220)], 34, OUT)
    line(ctx, [(70, -60), (150 + 25 * wg, -150), (175 + 50 * wg, -220)], 20, BROWN)
    # body
    ctx.new_path(); ctx.save(); ctx.translate(0, -120); ctx.scale(1, 1.1); ctx.arc(0, 0, 115, 0, 2 * math.pi); ctx.restore()
    fill_out(ctx, BROWN, 9)
    if back < 0.5:
        ctx.new_path(); ctx.save(); ctx.translate(0, -100); ctx.scale(0.65, 0.85); ctx.arc(0, 0, 90, 0, 2 * math.pi); ctx.restore()
        ctx.set_source_rgb(*SNOUT); ctx.fill()
    for px in (-55, 55):
        ctx.new_path(); ctx.save(); ctx.translate(px, -12); ctx.scale(1.3, 0.7); ctx.arc(0, 0, 32, 0, 2 * math.pi); ctx.restore()
        fill_out(ctx, BROWN, 8)
    # collar
    rrect(ctx, -80, -235, 160, 30, 14); fill_out(ctx, RED, 7)
    ctx.new_path(); ctx.arc(0, -195, 16, 0, 2 * math.pi); fill_out(ctx, GOLD, 6)
    # head
    hy = -330
    for sg in (-1, 1):   # floppy ears
        ctx.new_path(); ctx.save(); ctx.translate(sg * 118, hy + 10 + 8 * math.sin(t * 5 + sg)); ctx.rotate(sg * 0.25)
        ctx.scale(0.55, 1.15); ctx.arc(0, 0, 80, 0, 2 * math.pi); ctx.restore(); fill_out(ctx, BROWN2, 8)
    ctx.new_path(); ctx.arc(0, hy, 130, 0, 2 * math.pi); fill_out(ctx, BROWN, 9)
    if back >= 0.5:
        ctx.restore(); return
    # eyes
    for ex in (-50, 50):
        _eye(ctx, ex, hy - 35, 34, look, 1.0, happy, glow)
    if brow is not None:
        for sg in (-1, 1):
            line(ctx, [(sg * 18, hy - 85 - 15 * brow), (sg * 80, hy - 85 + 12 * brow)], 11)
    # snout
    ctx.new_path(); ctx.save(); ctx.translate(0, hy + 50); ctx.scale(1.25, 0.85); ctx.arc(0, 0, 62, 0, 2 * math.pi); ctx.restore()
    fill_out(ctx, SNOUT, 7)
    ctx.new_path(); ctx.save(); ctx.translate(0, hy + 22); ctx.scale(1.4, 1); ctx.arc(0, 0, 18, 0, 2 * math.pi); ctx.restore()
    ctx.set_source_rgb(*OUT); ctx.fill()
    if smirk > 0 and tk < 0.05:
        ctx.new_path(); ctx.move_to(-35, hy + 75); ctx.curve_to(-5, hy + 85, 25, hy + 80, 45, hy + 55 - 10 * smirk)
        ctx.set_source_rgb(*OUT); ctx.set_line_width(10); ctx.stroke()
    else:
        _mouth(ctx, 0, hy + 78, 34, tk, 0.6 if happy else 0.3)
    ctx.restore()


def cat(ctx, x, y, s, t, tk=0.0, look=(0, 0), happy=False, blink=1.0):
    """sitting cat facing camera. y = bottom."""
    ctx.new_path(); ctx.save(); ctx.translate(x, y); ctx.scale(s, s)
    sw = math.sin(t * 3)
    line(ctx, [(60, -40), (150, -60 + 20 * sw), (160, -170 + 30 * sw), (120, -220)], 30, OUT)
    line(ctx, [(60, -40), (150, -60 + 20 * sw), (160, -170 + 30 * sw), (120, -220)], 18, CATC)
    ctx.new_path(); ctx.save(); ctx.translate(0, -100); ctx.scale(0.9, 1.1); ctx.arc(0, 0, 100, 0, 2 * math.pi); ctx.restore()
    fill_out(ctx, CATC, 8)
    for k in range(3):
        line(ctx, [(-50 + k * 8, -160 + k * 35), (-20 + k * 8, -150 + k * 35)], 10, CAT2)
    hy = -260
    for sg in (-1, 1):
        ctx.new_path(); ctx.move_to(sg * 40, hy - 85); ctx.line_to(sg * 105, hy - 170); ctx.line_to(sg * 115, hy - 40); ctx.close_path()
        fill_out(ctx, CATC, 8)
        ctx.new_path(); ctx.move_to(sg * 58, hy - 88); ctx.line_to(sg * 100, hy - 140); ctx.line_to(sg * 102, hy - 70); ctx.close_path()
        ctx.set_source_rgb(*PINK); ctx.fill()
    ctx.new_path(); ctx.save(); ctx.translate(0, hy); ctx.scale(1.15, 1); ctx.arc(0, 0, 110, 0, 2 * math.pi); ctx.restore()
    fill_out(ctx, CATC, 9)
    for ex in (-45, 45):
        _eye(ctx, ex, hy - 20, 30, look, blink, happy)
    ctx.new_path(); ctx.move_to(-14, hy + 25); ctx.line_to(14, hy + 25); ctx.line_to(0, hy + 40); ctx.close_path()
    ctx.set_source_rgb(*PINK); ctx.fill()
    for sg in (-1, 1):
        for k in (-1, 0, 1):
            line(ctx, [(sg * 55, hy + 40 + k * 14), (sg * 150, hy + 30 + k * 26)], 5, OUT)
    _mouth(ctx, 0, hy + 62, 24, tk, 0.6, tongue=True)
    ctx.restore()


def bird(ctx, x, y, s, t, body, head=None, tk=0.0, mirror=False, flap=0.0, tail=0, look=(0.6, 0), happy=False):
    """side-view bird facing right (mirror -> left). y = feet."""
    head = head or body
    ctx.new_path(); ctx.save(); ctx.translate(x, y); ctx.scale(-s if mirror else s, s)
    for lx in (-20, 20):
        line(ctx, [(lx, -60), (lx, 0)], 8, rgb("E0A030"))
    if tail:
        ctx.new_path(); ctx.move_to(-70, -110); ctx.line_to(-200, -40); ctx.line_to(-170, -10); ctx.line_to(-60, -80); ctx.close_path()
        fill_out(ctx, BLUE, 7)
    else:
        ctx.new_path(); ctx.move_to(-70, -110); ctx.line_to(-140, -90); ctx.line_to(-130, -60); ctx.line_to(-60, -80); ctx.close_path()
        fill_out(ctx, body, 7)
    ctx.new_path(); ctx.save(); ctx.translate(0, -110); ctx.scale(1.15, 1); ctx.arc(0, 0, 75, 0, 2 * math.pi); ctx.restore()
    fill_out(ctx, body, 8)
    # wing
    ctx.new_path(); ctx.save(); ctx.translate(-15, -115); ctx.rotate(-0.3 - 1.0 * flap)
    ctx.scale(1.4, 0.7); ctx.arc(-20, 0, 40, 0, 2 * math.pi); ctx.restore()
    fill_out(ctx, tuple(c * 0.8 for c in body), 7)
    # head
    hx, hy = 55, -195
    ctx.new_path(); ctx.arc(hx, hy, 58, 0, 2 * math.pi); fill_out(ctx, head, 8)
    _eye(ctx, hx + 12, hy - 12, 22, look, 1.0, happy)
    # beak (opens with talk)
    op = 0.5 * tk
    ctx.save(); ctx.translate(hx + 48, hy + 8)
    ctx.save(); ctx.rotate(-op)
    ctx.new_path(); ctx.move_to(0, -18); ctx.line_to(55 if not tail else 40, 4 if not tail else 18); ctx.line_to(0, 4); ctx.close_path()
    fill_out(ctx, rgb("FFB347") if not tail else rgb("F5E6C8"), 6); ctx.restore()
    ctx.save(); ctx.rotate(op)
    ctx.new_path(); ctx.move_to(0, 4); ctx.line_to(40, 8); ctx.line_to(0, 20); ctx.close_path()
    fill_out(ctx, rgb("E0902A") if not tail else rgb("D8C8A8"), 6); ctx.restore()
    ctx.restore()
    ctx.restore()


def flying_bird(ctx, x, y, s, t, body, head=None, mirror=False, tail=0):
    bird(ctx, x, y, s, t, body, head, 0.0, mirror, 0.5 + 0.5 * math.sin(t * 25), tail)


def butterfly(ctx, x, y, t, s=1.0):
    ctx.new_path(); ctx.save(); ctx.translate(x, y); ctx.scale(s, s)
    f = abs(math.sin(t * 14))
    for sg in (-1, 1):
        ctx.save(); ctx.scale(sg * (0.3 + 0.7 * f), 1)
        ctx.new_path(); ctx.save(); ctx.translate(38, -20); ctx.scale(1, 1.2); ctx.arc(0, 0, 36, 0, 2 * math.pi); ctx.restore()
        fill_out(ctx, rgb("C792EA"), 6)
        ctx.new_path(); ctx.arc(30, 30, 24, 0, 2 * math.pi); fill_out(ctx, PINK, 6)
        ctx.restore()
    rrect(ctx, -8, -45, 16, 90, 8); fill_out(ctx, OUT, 2)
    line(ctx, [(0, -45), (-15, -75)], 4); line(ctx, [(0, -45), (15, -75)], 4)
    ctx.restore()


def fishbowl(ctx, x, y, s, t, tk=0.0):
    ctx.new_path(); ctx.save(); ctx.translate(x, y); ctx.scale(s, s)
    ctx.new_path(); ctx.arc(0, -150, 150, 0, 2 * math.pi); ctx.set_source_rgba(0.6, 0.85, 1.0, 0.55); ctx.fill_preserve()
    ctx.set_source_rgb(*OUT); ctx.set_line_width(9); ctx.stroke()
    rrect(ctx, -90, -310, 180, 30, 14); fill_out(ctx, rgb("BDE6FF"), 7)
    fx = 25 * math.sin(t * 2)
    ctx.save(); ctx.translate(fx, -150)
    ctx.new_path(); ctx.move_to(-60, 0); ctx.curve_to(-20, -55, 50, -55, 70, 0); ctx.curve_to(50, 55, -20, 55, -60, 0); ctx.close_path()
    fill_out(ctx, rgb("FF8C1A"), 6)
    ctx.new_path(); ctx.move_to(-60, 0); ctx.line_to(-110, -40 + 8 * math.sin(t * 9)); ctx.line_to(-110, 40 + 8 * math.sin(t * 9)); ctx.close_path()
    fill_out(ctx, rgb("FF8C1A"), 6)
    _eye(ctx, 35, -14, 15, (0.6, 0))
    ctx.new_path(); ctx.save(); ctx.translate(66, 12); ctx.scale(8, 6 + 10 * tk); ctx.arc(0, 0, 1, 0, 2 * math.pi); ctx.restore()
    ctx.set_source_rgb(*OUT); ctx.fill()
    ctx.restore()
    for i in range(3):
        ph = (t * 0.8 + i / 3) % 1
        ctx.new_path(); ctx.arc(fx + 90 + 10 * math.sin(t * 4 + i), -160 - ph * 130, 8 + 4 * i, 0, 2 * math.pi)
        ctx.set_source_rgba(1, 1, 1, 0.8 * (1 - ph)); ctx.set_line_width(4); ctx.stroke()
    ctx.restore()


def say(ctx, x, y, lines_, sc, tail=(0, 1), a=1.0, size=58, col=WHITE, txtcol=OUT):
    """speech bubble with 1–2 lines; tail = direction (dx, dy) the tail points to."""
    if sc <= 0.01 or a <= 0:
        return
    if isinstance(lines_, str):
        lines_ = [lines_]
    ctx.new_path(); ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc)
    ctx.push_group()
    ctx.select_font_face(FONT, cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD); ctx.set_font_size(size)
    ws = [ctx.text_extents(l).x_advance for l in lines_]
    lh = size * 1.18
    w = max(ws) + 80; h = lh * len(lines_) + 50
    tx, ty = tail
    bx = tx * (w / 2 - 70); by = ty * (h / 2 - 5)
    rrect(ctx, -w / 2, -h / 2, w, h, 46)
    ctx.move_to(bx - 28, by - 4 * ty); ctx.line_to(bx + tx * 60 + 10, by + ty * 70); ctx.line_to(bx + 28, by - 4 * ty)
    fill_out(ctx, col, 7)
    rrect(ctx, -w / 2 + 6, -h / 2 + 6, w - 12, h - 12, 40); ctx.set_source_rgb(*col); ctx.fill()
    for i, (l, lw) in enumerate(zip(lines_, ws)):
        ctx.move_to(-lw / 2, -h / 2 + 25 + lh * (i + 0.78)); ctx.set_source_rgb(*txtcol); ctx.show_text(l)
    ctx.new_path()
    ctx.pop_group_to_source(); ctx.paint_with_alpha(a)
    ctx.restore()


def pop_in(u, a, d=0.25):
    return eback(prog(u, a, a + d))


def wobble_text(ctx, txt, x, y, size, col, t, a=1.0, sw=None):
    text_out(ctx, txt, x + 6 * math.sin(t * 13), y, size * (1 + 0.05 * math.sin(t * 17)), col, a, sw)


def city_bg(ctx, off=0.0):
    street_bg(ctx, off)


def park_bg(ctx, t, dark=0.0):
    sunny_bg(ctx, True)
    tree(ctx, 160, 1.3, 0.03 * math.sin(t * 1.5))
    tree(ctx, 940, 1.1, 0.03 * math.sin(t * 1.5 + 1))
    park_ground(ctx)


def lockicon(ctx, x, y, s, open_=0.0, a=1.0):
    ctx.new_path(); ctx.save(); ctx.translate(x, y); ctx.scale(s, s)
    ctx.push_group()
    ctx.save(); ctx.translate(30 * open_, -20 * open_); ctx.rotate(0.6 * open_)
    ctx.new_path(); ctx.arc(0, -40, 38, math.pi, 2 * math.pi); ctx.set_source_rgb(*OUT); ctx.set_line_width(18); ctx.stroke()
    ctx.new_path(); ctx.arc(0, -40, 38, math.pi, 2 * math.pi); ctx.set_source_rgb(*GREY); ctx.set_line_width(8); ctx.stroke()
    ctx.restore()
    rrect(ctx, -60, -42, 120, 95, 16); fill_out(ctx, GOLD, 8)
    ctx.new_path(); ctx.arc(0, 0, 13, 0, 2 * math.pi); ctx.set_source_rgb(*OUT); ctx.fill()
    ctx.pop_group_to_source(); ctx.paint_with_alpha(a)
    ctx.restore()


# ------------------------------------------------------------------ captions
CAPTIONS_RAW = [
    "Was wäre, wenn *Tiere* *sprechen* könnten – und deine *Geheimnisse* ausplaudern?",
    "Sein Hund *Bello* sagte: *„Du* *schnarchst* *wie* *ein* *Traktor!“*",
    "Bob fiel vor *Schreck* aus dem *Bett!*",
    "Auf dem Schulweg gurrte eine *Taube:* „Bob hat Angst vor *Schmetterlingen!“*",
    "*Alle* *lachten* – und Bob wurde *knallrot.*",
    "In der Klasse krächzte ein *Papagei:* „Kevin hat *abgeschrieben!“*",
    "Kevin wurde *kreidebleich* und versteckte sich unter dem *Tisch.*",
    "Bald kannte die *ganze* *Stadt* jedes *Geheimnis!*",
    "Doch dann piepste ein *Spatz* zu *Lena:* *„Bob* *ist* *in* *dich* *verliebt!“*",
    "Bob *erstarrte.* Sein Herz klopfte wie *verrückt.*",
    "Lena sagte *kein* *Wort…* und lief einfach *weg.*",
    "Bob saß *allein* auf der Bank. Eine *Träne* lief über sein Gesicht.",
    "Da kam *Lena* *zurück* – mit ihrer *Katze* auf dem Arm.",
    "Und die Katze miaute: *„Lena* *ist* *auch* *in* *Bob* *verliebt.“*",
    "Beide wurden *knallrot…* und *lachten.*",
    "Doch dann drehte sich *Bello* um… *„Ich* *kenne* *auch* *DEIN* *Geheimnis.“*",
]
CAPTIONS = [(ST[i], ST[i + 1], txt) for i, txt in enumerate(CAPTIONS_RAW)]
IMPACTS = []


# ------------------------------------------------------------------ scenes
def S0(t, u, d):
    w, top, ui = [], [], []
    w.append(lambda c: park_bg(c, t))
    sh = U(0, 3.84)   # "Geheimnisse"
    p = bob(x=540, s=1.0, mouth="smile", ma=0.6, look=(0.6 * math.sin(u * 3), 0))
    if u > 1.0:
        p.update(mouth="o", ma=1.0, es=1.3, brow=0.6, look=(-0.7 if (u % 1.2) < 0.6 else 0.7, 0.1))
    if u > sh:
        k = eback(prog(u, sh, sh + 0.25))
        p.update(mouth="o", ma=1.5, es=1.5, brow=0.9, arm_l=-2.6 * k, arm_r=2.6 * k, sy=1 + 0.06 * math.sin(u * 30) * (1 - prog(u, sh, sh + 0.5)))
    w.append(lambda c: draw_bob(c, p))
    # animals pop in
    kd, kc, kp, kf = (pop_in(u, a, 0.3) for a in (0.05, U(0, 1.0), U(0, 1.9), U(0, 3.3)))
    w.append(lambda c: dog(c, 200, FLOOR, 0.85 * kd, t, talk(u, 0.4, 5.2, 14), (0.5, 0)) if kd > 0.01 else None)
    w.append(lambda c: cat(c, 880, FLOOR, 0.9 * kc, t, talk(u, U(0, 1.4), 5.2, 12), (-0.5, 0)) if kc > 0.01 else None)
    w.append(lambda c: fishbowl(c, 930, FLOOR - 560, 0.75 * kf, t, talk(u, U(0, 3.5), 5.2, 10)) if kf > 0.01 else None)
    if kp > 0.01:
        px = lerp(-150, 200, eo(prog(u, U(0, 1.9), U(0, 2.5))))
        w.append(lambda c: bird(c, px, 900 + 20 * math.sin(t * 4), 0.8 * kp, t, GREEN, RED, talk(u, U(0, 2.4), 5.2, 16),
                                flap=0.5 + 0.5 * math.sin(t * 22), tail=1))
    ui.append(lambda c: say(c, 260, 1000, "Psst!", pop_in(u, 0.5) * 0.9, (-0.3, 1)))
    ui.append(lambda c: say(c, 840, 1080, "Geheim!", pop_in(u, U(0, 1.5)) * 0.9, (0.3, 1)))
    ui.append(lambda c: say(c, 300, 760, "Ich weiß was!", pop_in(u, U(0, 2.5)) * 0.85, (-0.4, 1)))
    ui.append(lambda c: say(c, 760, 760, "Blubb!", pop_in(u, U(0, 3.5)) * 0.9, (0.4, 1)))
    if u > sh:
        ui.append(lambda c: lockicon(c, 540, 1660, 1.2 * eback(prog(u, sh, sh + 0.3)), prog(u, sh + 0.3, sh + 0.6)))
    z = 1.05 - 0.05 * eo(prog(u, 0, 1.5)) + 0.1 * eio(prog(u, sh, d))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[0] + sh, 0.2)], cam=dict(z=z, fx=540, fy=900))


def S1(t, u, d):
    w, top, ui = [], [], []
    mo, tr = U(1, 8.4), U(1, 9.24)
    w.append(lambda c: bedroom_bg(c, t))
    w.append(lambda c: bed(c, 420))
    awake = u > mo + 0.2
    p = bob(rot=-1.5708, x=520, y=FLOOR - 250, mouth="smile" if not awake else "o", ma=0.4 if not awake else 0.9,
            blink=0.1 if not awake else 1.0, es=1.0 if not awake else 1.35, brow=None if not awake else 0.6,
            look=(0.8, 0.6), lift=False, sy=1 + (0.03 * math.sin(u * 4) if not awake else 0))
    w.append(lambda c: draw_bob(c, p))
    w.append(lambda c: blanket(c, 420))
    if not awake:
        ui.append(lambda c: zzz(c, 360, 1020, t, 1.0, 1.2))
        ui.append(lambda c: wobble_text(c, "SCHNARCH!", 300, 820, 70, WHITE, t, 0.8))
    jump = eback(prog(u, mo - 0.2, mo + 0.1))
    w.append(lambda c: dog(c, 900, FLOOR - 40 * math.sin(math.pi * prog(u, mo - 0.2, mo + 0.3)), 0.75, t,
                           talk(u, mo, U(1, 9.2), 16) + talk(u, tr, U(1, 11.5), 16), (-0.7, 0.2), wag=1.0 + jump))
    ui.append(lambda c: say(c, 760, 860, "Morgen!", pop_in(u, mo) * (1 - prog(u, tr - 0.1, tr)), (0.3, 1)))
    if u > tr - 0.1:
        ui.append(lambda c: say(c, 600, 820, ["Du schnarchst", "wie ein Traktor!"], pop_in(u, tr), (0.6, 1)))
    if u > tr + 1.6:
        ui.append(lambda c: [puff(c, 470 + i * 40, 1100, t, ST[1] + tr + 1.6 + i * 0.3, 0.6) for i in range(2)])
    z = 1.0 + 0.12 * eio(prog(u, mo, d))
    return dict(world=w, top=top, ui=ui, cam=dict(z=z, fx=lerp(540, 640, prog(u, mo, d)), fy=1050))


def S2(t, u, d):
    w, top, ui = [], [], []
    fall, land = U(2, 11.84), U(2, 12.6)
    w.append(lambda c: bedroom_bg(c, t))
    w.append(lambda c: bed(c, 420))
    k = prog(u, fall, land)
    if u < fall:
        p = bob(rot=-1.5708, x=520, y=FLOOR - 250, mouth="o", ma=1.3, es=1.5, brow=0.9, look=(0.8, 0.6), lift=False,
                sy=1 + 0.05 * math.sin(u * 40))
    elif u < land:
        p = bob(rot=lerp(-1.5708, -3.4, k), x=lerp(520, 120, k), y=lerp(FLOOR - 250, FLOOR - 40, ei(k)) - 260 * math.sin(math.pi * k),
                mouth="o", ma=1.4, es=1.5, brow=0.9, arm_l=-2.6, arm_r=2.6, leg_l=0.6 * math.sin(u * 30), lift=False)
    else:
        p = bob(rot=-3.1416 + 0.0 * u, x=80, y=FLOOR - 20, mouth="wavy", ma=1.0, es=1.2, lift=False, stars=1.0, t=u,
                arm_l=-1.2, arm_r=1.2)
        p.update(rot=1.5708, x=200, y=FLOOR - 120, look=(0, 0))
    w.append(lambda c: draw_bob(c, p))
    if u < fall:
        w.append(lambda c: blanket(c, 420))
    happy = u > land + 0.1
    w.append(lambda c: dog(c, 900, FLOOR, 0.75, t, abs(math.sin(u * 14)) if happy else 0.3, (-0.7, 0.3), happy=happy))
    if u > land:
        ui.append(lambda c: dust(c, t, ST[2] + land, 200, FLOOR))
        ui.append(lambda c: text_out(c, "RUMMS!", 540, 1700, 160 * eback(prog(u, land, land + 0.2)), YEL, sw=18))
        ui.append(lambda c: wobble_text(c, "HAHA!", 900, 1000, 80 * eback(prog(u, land + 0.2, land + 0.4)), WHITE, t))
    ui.append(lambda c: text_out(c, "!!", 640, 950, 140 * eback(prog(u, 0.0, 0.2)) * (1 - prog(u, fall, fall + 0.2)), RED, sw=16))
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.05, fx=540, fy=1050))


def S3(t, u, d):
    w, top, ui = [], [], []
    tb, sp, sm = U(3, 15.36), U(3, 16.08), U(3, 16.96)
    stopk = prog(u, 0, tb)
    off = 600 * eo(stopk)
    w.append(lambda c: street_bg(c, off))
    w.append(lambda c: lamp_post(c, 820 - off * 0.0))
    # pigeon on top of lamp post
    w.append(lambda c: bird(c, 770, FLOOR - 1180, 0.75, t, rgb("A3A8C3"), rgb("8C91B0"), talk(u, sp, U(3, 17.95), 15), mirror=True,
                            look=(0.7, 0.4)))
    p = bob(x=lerp(150, 380, eo(stopk)), s=1.05, mouth="smile", ma=0.5, look=(0.6, -0.3))
    if stopk < 1:
        walk(p, u, 12, 0.35)
    if u > sp:
        p.update(mouth="o", ma=0.8, es=1.25, look=(0.7, -0.7))
    if u > sm:
        k = eback(prog(u, sm, sm + 0.25))
        p.update(mouth="wavy", es=1.5, brow=0.9, arm_l=-2.5 * k, arm_r=2.5 * k, x=p["x"] - 60 * eo(prog(u, sm, sm + 0.4)),
                 sy=1 + 0.03 * math.sin(u * 50))
        bx, by = 420 + 120 * math.sin(u * 3), 720 + 60 * math.sin(u * 5)
        ui.append(lambda c: butterfly(c, bx, by, t, 1.1 * pop_in(u, sm)))
        hx, hy = head_pos(p)
        ui.append(lambda c: sweat(c, hx, hy, u, 1.0))
    w.append(lambda c: draw_bob(c, p))
    if u > sp:
        ui.append(lambda c: say(c, 560, 650, ["Bob hat Angst vor", "Schmetterlingen!"], pop_in(u, sp) * 0.95, (0.5, -1) if False else (0.6, 1)))
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.0 + 0.06 * eio(prog(u, sp, d)), fx=540, fy=lerp(980, 900, prog(u, sp, d))))


def S4(t, u, d):
    w, top, ui = [], [], []
    rot_ = U(4, 20.44)
    w.append(lambda c: street_bg(c, 600))
    kids = []
    for i, (x, f) in enumerate(((640, tom), (820, ali), (1000, mia))):
        bt = u * 10 + i
        kd = f(x=x, s=0.85, y=FLOOR - abs(math.sin(bt)) * 25, mouth="grin", ma=0.9 + 0.2 * math.sin(bt * 2), happy=True, mirror=True,
               arm_l=-1.4 + 0.3 * math.sin(bt), arm_r=1.8, head_rot=0.15 * math.sin(bt), sy=1 + 0.03 * math.sin(bt * 2))
        w.append(lambda c, kd=kd: draw_bob(c, kd))
    rk = eo(prog(u, rot_ - 0.6, rot_ + 0.2))
    p = bob(x=250, s=1.05, mouth="wavy", ma=0.8, es=1.1, look=(0.9, 0.2), brow=-0.5, blush=1.0 * rk + 0.3, arm_l=0.3, arm_r=-0.3,
            head_dy=12 * rk)
    p["rage"] = 0.0
    w.append(lambda c: draw_bob(c, p))
    hx, hy = head_pos(p)

    def redface(c):
        if rk <= 0:
            return
        c.new_path(); c.arc(hx, hy + 12 * rk * 1.05, 150 * 1.05 - 6, 0, 2 * math.pi); c.set_source_rgba(0.95, 0.15, 0.2, 0.45 * rk); c.fill()
    top.append(redface)
    if u > rot_:
        top.append(lambda c: [puff(c, hx + sg * 120, hy - 150, t, ST[4] + rot_ + 0.1 * i, 0.8) for i, sg in enumerate((-1, 1))])
        ui.append(lambda c: wobble_text(c, "KNALLROT!", 280, 1720, 100 * eback(prog(u, rot_, rot_ + 0.2)), RED, t, sw=16))
    for i, (x, y) in enumerate(((650, 700), (900, 820), (760, 1000))):
        ui.append(lambda c, x=x, y=y, i=i: wobble_text(c, "HAHA!", x, y, 85 * eback(prog(u, 0.1 + i * 0.4, 0.3 + i * 0.4)), YEL, t + i))
    ui.append(lambda c: butterfly(c, hx + 160 * math.cos(t * 2.5), hy - 220 + 50 * math.sin(t * 5), t, 0.9))
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.0 + 0.1 * eio(prog(u, rot_ - 0.6, d)), fx=lerp(540, 420, prog(u, rot_ - 0.6, d)), fy=1000))


def perch(ctx, x, y):
    line(ctx, [(x, y), (x, FLOOR)], 16, rgb("8B5A3C"))
    line(ctx, [(x - 110, y), (x + 110, y)], 18, rgb("8B5A3C"))
    rrect(ctx, x - 100, FLOOR - 20, 200, 30, 10); fill_out(ctx, rgb("707090"), 6)


def S5(t, u, d):
    w, top, ui = [], [], []
    kr, sp, ab = U(5, 22.32), U(5, 23.95), U(5, 24.88)
    w.append(school_bg)
    w.append(lambda c: perch(c, 870, FLOOR - 520))
    land = prog(u, kr - 0.6, kr + 0.3)
    if land < 1:
        bx = lerp(1300, 870, eo(land)); by = lerp(500, FLOOR - 520, eo(land))
        w.append(lambda c: flying_bird(c, bx, by, 0.8, t, GREEN, RED, mirror=True, tail=1))
    else:
        w.append(lambda c: bird(c, 870, FLOOR - 520, 0.8, t, GREEN, RED, talk(u, kr, kr + 0.4, 18) + talk(u, sp, U(5, 26.05), 17),
                                mirror=True, tail=1, flap=0.4 * talk(u, sp, U(5, 26.05), 9), look=(0.8, 0.3)))
    sh = u > ab
    K = kev(x=470, y=FLOOR - 40, s=0.9, sit=1.0, mouth="smile" if not sh else "o", ma=0.5 if not sh else 1.1, es=1.0 if not sh else 1.45,
            brow=None if not sh else 0.8, look=(0, 0.6) if not sh else (0.8, -0.3), arm_r=0.9, arm_l=-0.9)
    w.append(lambda c: draw_bob(c, K))
    w.append(lambda c: desk(c, 470, 1))
    p = bob(x=150, y=FLOOR - 40, s=0.8, sit=1.0, mouth="smile", ma=0.4, look=(0.9, 0) if u < sp else (0.9, -0.5))
    if sh:
        p.update(mouth="o", ma=1.0, es=1.3)
    w.append(lambda c: draw_bob(c, p))
    if u > sp:
        ui.append(lambda c: say(c, 600, 820, ["Kevin hat beim Test", "abgeschrieben!"], pop_in(u, sp) * 0.92, (0.7, 1)))
    if sh:
        ui.append(lambda c: text_out(c, "!", 470, 1000, 150 * eback(prog(u, ab, ab + 0.2)), RED, sw=16))
    ui.append(lambda c: text_out(c, "KRÄÄH!", 880, 690, 80 * eback(prog(u, kr, kr + 0.2)), YEL, 1 - prog(u, kr + 0.8, kr + 1.1)))
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.0 + 0.08 * eio(prog(u, sp, d)), fx=600, fy=1050))


def S6(t, u, d):
    w, top, ui = [], [], []
    pale, hide = U(6, 26.76), U(6, 27.84)
    w.append(school_bg)
    w.append(lambda c: perch(c, 870, FLOOR - 520))
    w.append(lambda c: bird(c, 870, FLOOR - 520, 0.8, t, GREEN, RED, abs(math.sin(u * 12)) if u > hide else 0.0, mirror=True, tail=1,
                            happy=u > hide + 0.3))
    pk = eo(prog(u, pale - 0.3, pale + 0.4))
    hk = prog(u, hide, hide + 0.6)
    body = tuple(lerp(a, b, pk) for a, b in zip(rgb("3DBE5A"), (0.93, 0.93, 0.9)))
    shake = 6 * math.sin(u * 55) * pk
    if hk < 0.5:
        K = kev(x=470 + shake, y=FLOOR - 40 - 120 * math.sin(math.pi * hk * 2) * (hk > 0), s=0.9, sit=1.0, mouth="wavy", ma=0.9, es=1.45,
                brow=0.9, look=(0, -0.3), arm_r=0.9, arm_l=-0.9, body=body)
    else:
        K = kev(x=470 + shake, y=FLOOR, s=lerp(0.9, 0.45, eo((hk - 0.5) * 2)), sit=0.6, mouth="wavy", ma=0.9, es=1.45, brow=0.9,
                look=(0.5 * math.sin(u * 3), 0), arm_l=-2.4, arm_r=2.4, body=body)
    if pk > 0:
        K["rage"] = 0
    kfront = hk >= 0.5
    if not kfront:
        w.append(lambda c: draw_bob(c, K))
    w.append(lambda c: desk(c, 470, 1))
    if kfront:
        w.append(lambda c: draw_bob(c, K))

    def paleface(c):
        if pk <= 0:
            return
        hx, hy = head_pos(K)
        c.new_path(); c.arc(hx, hy, 150 * K["s"] - 4, 0, 2 * math.pi); c.set_source_rgba(0.85, 0.95, 1.0, 0.45 * pk); c.fill()
    top.append(paleface)
    if u > pale:
        ui.append(lambda c: wobble_text(c, "KREIDEBLEICH!", 540, 1730, 95 * eback(prog(u, pale, pale + 0.2)), WHITE, t))
    if u > hide + 0.3:
        ui.append(lambda c: say(c, 780, 820, "Hehehe!", pop_in(u, hide + 0.3) * 0.9, (0.4, 1)))
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.05 + 0.1 * eio(prog(u, 0, d)), fx=520, fy=1150))


def S7(t, u, d):
    w, top, ui = [], [], []
    tc, td, tf = U(7, 32.4), U(7, 33.08), U(7, 34.24)
    post = []
    if u < tc:
        off = u * 300
        w.append(lambda c: street_bg(c, off))
        rnd = random.Random(5)
        spots = [(180, FLOOR - 300, "Psst!"), (900, FLOOR - 950, "Geheim!"), (420, FLOOR - 820, "Er lügt!"), (760, FLOOR - 480, "Hihi!"),
                 (260, FLOOR - 1000, "Wusstest du…?")]
        for i in range(3):
            x = 250 + i * 290
            f = (tom, ali, mia)[i]
            kd = f(x=x, s=0.7, mouth="o", ma=1.2, es=1.4, brow=0.8, look=(0.6 * math.sin(u * 4 + i), -0.5), arm_l=-2.4, arm_r=2.4,
                   y=FLOOR - abs(math.sin(u * 9 + i)) * 20)
            w.append(lambda c, kd=kd: draw_bob(c, kd))
        w.append(lambda c: dog(c, 980, FLOOR, 0.5, t, abs(math.sin(u * 15)), (-0.6, 0)))
        w.append(lambda c: cat(c, 90, FLOOR, 0.5, t, abs(math.sin(u * 13)), (0.6, 0)))
        for i, (x, y, s_) in enumerate(spots):
            ui.append(lambda c, x=x, y=y, s_=s_, i=i: say(c, x, y, s_, pop_in(u, 0.15 + i * 0.4) * 0.75, (0.3 * (-1) ** i, 1)))
        for i in range(3):
            bx = (u * 500 + i * 450) % 1500 - 200
            ui.append(lambda c, bx=bx, i=i: flying_bird(c, bx, 640 + i * 90, 0.35, t + i, rgb("A3A8C3")))
        cam = dict(z=1.0 + 0.04 * math.sin(u * 4), fx=540, fy=1000)
    elif u < td:
        w.append(lambda c: park_bg(c, t))
        w.append(lambda c: cat(c, 330, FLOOR, 1.15, t, talk(u, tc, td, 14), (0.4, 0)))
        T_ = tom(x=820, s=1.0, mirror=True, mouth="o", ma=1.3, es=1.5, brow=0.9, look=(-0.7, 0), arm_l=-2.0, arm_r=2.0,
                 sy=1 + 0.03 * math.sin(u * 40))
        w.append(lambda c: draw_bob(c, T_))
        ui.append(lambda c: say(c, 420, 760, ["Tom popelt", "heimlich!"], pop_in(u, tc) * 0.95, (-0.4, 1)))
        cam = dict(z=1.05, fx=540, fy=1050)
        post.append(lambda c: flash(c, t, ST[7] + tc, 0.15))
    elif u < tf:
        w.append(lambda c: street_bg(c, 900))
        w.append(lambda c: dog(c, 330, FLOOR, 1.0, t, talk(u, td, tf, 15), (0.4, 0)))
        A_ = ali(x=820, s=1.0, mirror=True, mouth="o", ma=1.3, es=1.5, brow=0.9, look=(-0.7, 0), arm_l=-1.0, arm_r=2.6)
        w.append(lambda c: draw_bob(c, A_))
        ui.append(lambda c: say(c, 440, 760, ["Ali schläft mit", "Kuscheltier!"], pop_in(u, td) * 0.95, (-0.4, 1)))
        cam = dict(z=1.05, fx=540, fy=1050)
        post.append(lambda c: flash(c, t, ST[7] + td, 0.15))
    else:
        w.append(lambda c: bedroom_bg(c, t))
        rrect_tbl = lambda c: (rrect(c, 120, FLOOR - 330, 520, 40, 12), fill_out(c, rgb("C69C6D"), 8),
                               line(c, [(170, FLOOR - 290), (170, FLOOR)], 18, rgb("707090")),
                               line(c, [(590, FLOOR - 290), (590, FLOOR)], 18, rgb("707090")))
        w.append(rrect_tbl)
        w.append(lambda c: fishbowl(c, 380, FLOOR - 330, 1.25, t, talk(u, tf + 0.4, d, 12)))
        M_ = mia(x=850, s=1.0, mirror=True, mouth="o", ma=1.3, es=1.5, brow=0.9, look=(-0.7, 0), arm_l=-2.6, arm_r=2.6,
                 y=FLOOR - abs(math.sin(prog(u, tf + 0.6, tf + 1.0) * math.pi)) * 120)
        w.append(lambda c: draw_bob(c, M_))
        ui.append(lambda c: say(c, 470, 720, ["Mia singt unter", "der Dusche!"], pop_in(u, tf + 0.3) * 0.95, (-0.4, 1)))
        cam = dict(z=1.05, fx=540, fy=1050)
        post.append(lambda c: flash(c, t, ST[7] + tf, 0.15))
    return dict(world=w, top=top, ui=ui, post=post, cam=cam)


def park_bench_scene(ctx, t):
    park_bg(ctx, t)
    bench(ctx, 540)


SIT_Y = FLOOR - 140


def S8(t, u, d):
    w, top, ui = [], [], []
    ln, sp = U(8, 37.6), U(8, 39.44)
    post = []
    w.append(lambda c: park_bench_scene(c, t))
    p = bob(x=380, y=SIT_Y, s=1.1, sit=1.0, mouth="smile", ma=0.6, look=(0.8, 0), arm_l=-0.3, arm_r=0.3, blush=0.3)
    L = lena(x=700, y=SIT_Y, s=1.1, sit=1.0, mirror=True, mouth="smile", ma=0.6, look=(-0.8, 0) if u < ln else (0, -0.8))
    if u > sp:
        p.update(mouth="o", ma=1.3, es=1.5, brow=0.9, look=(0.3, -0.6), sy=1 + 0.03 * math.sin(u * 40))
        L.update(mouth="o", ma=0.9, es=1.3, look=(-0.6, -0.2), blush=0.5)
    w += [lambda c: draw_bob(c, p), lambda c: draw_bob(c, L)]
    hx, hy = head_pos(L)
    fk = prog(u, ln - 1.0, ln)
    if fk < 1:
        bx, by = lerp(1250, hx + 20, eo(fk)), lerp(450, hy - 160, eo(fk))
        top.append(lambda c: flying_bird(c, bx, by, 0.45, t, rgb("B5835A"), rgb("9A6A45"), mirror=True))
    else:
        top.append(lambda c: bird(c, hx + 20, hy - 160, 0.45, t, rgb("B5835A"), rgb("9A6A45"), talk(u, sp, U(8, 41.04), 18) +
                                  talk(u, U(8, 38.68), U(8, 39.12), 18), mirror=True, look=(0.6, 0.6)))
        ui.append(lambda c: text_out(c, "PIEP!", hx + 150, hy - 330, 70 * eback(prog(u, ln, ln + 0.2)), YEL, 1 - prog(u, ln + 0.8, ln + 1.0)))
    if u > sp:
        post.append(lambda c: say(c, 540, 1660, ["Bob ist in", "dich verliebt!"], pop_in(u, sp), (0.6, -1)))
        ui.append(lambda c: hearts_burst(c, t, ST[8] + sp, 540, 900, 8, 4, 380))
    return dict(world=w, top=top, ui=ui, post=post, cam=dict(z=1.0 + 0.08 * eio(prog(u, 0, d)), fx=540, fy=900))


def S9(t, u, d):
    w, top, ui = [], [], []
    fr, hz = U(9, 41.36), U(9, 42.72)
    w.append(lambda c: park_bench_scene(c, t))
    p = bob(x=380, y=SIT_Y, s=1.1, sit=1.0, mouth="o", ma=1.0, es=1.5, brow=0.9, look=(0.3, 0), arm_l=-0.3, arm_r=0.3, blush=0.8)
    L = lena(x=700, y=SIT_Y, s=1.1, sit=1.0, mirror=True, mouth="line", ma=0.5, es=1.3, look=(-0.8, 0), blush=0.6)
    w += [lambda c: draw_bob(c, p), lambda c: draw_bob(c, L)]
    beat = 0.0
    if u > hz:
        ph = ((u - hz) * 2.6) % 1
        beat = math.exp(-ph * 9) + 0.6 * math.exp(-max(0, ph - 0.22) * 9) * (ph > 0.22)
        bx, by = 400, SIT_Y - 330

        def bigheart(c):
            heart(c, bx, by, 2.2 + 1.3 * beat * eback(prog(u, hz, hz + 0.3)), RED)
        top.append(bigheart)
        ui.append(lambda c: wobble_text(c, "BA-DUMM!", 400, 1720, 110 * (1 + 0.2 * beat), RED, t, sw=16))
    fz = prog(u, fr, fr + 0.15)
    z = 1.0 + 0.45 * eo(prog(u, fr, fr + 0.4)) + 0.04 * beat
    post = [lambda c: overlay(c, (0.6, 0.85, 1.0), 0.25 * fz * (1 - prog(u, hz, hz + 0.3))),
            lambda c: flash(c, t, ST[9] + fr, 0.2)]
    return dict(world=w, top=top, ui=ui, post=post, cam=dict(z=z, fx=lerp(540, 400, eo(prog(u, fr, fr + 0.4))), fy=lerp(900, 820, eo(prog(u, fr, fr + 0.4)))))


def S10(t, u, d):
    w, top, ui = [], [], []
    kw, lf = U(10, 45.6), U(10, 46.76)
    w.append(lambda c: park_bench_scene(c, t))
    reach = eo(prog(u, lf, lf + 0.5))
    p = bob(x=380, y=SIT_Y, s=1.1, sit=1.0, mouth="o", ma=0.7, es=1.25, brow=-0.3, look=(0.8, 0), arm_l=-0.3, arm_r=lerp(0.3, 1.6, reach))
    stand = eo(prog(u, kw, kw + 0.4))
    L = lena(x=700, y=lerp(SIT_Y, FLOOR, stand), s=1.1, sit=1.0 - stand, mirror=True, mouth="line", ma=0.5, es=1.25, look=(-0.8, 0.2),
             blush=0.7, brow=-0.3)
    if u > lf:
        k = prog(u, lf, d)
        L.update(x=lerp(700, 1300, ei(k)), mirror=False, look=(0.9, 0.3), mouth="frown", ma=0.5)
        walk(L, u, 14, 0.4)
    w += [lambda c: draw_bob(c, p), lambda c: draw_bob(c, L)]
    if kw < u < lf + 0.3:
        hx, hy = head_pos(L)
        ui.append(lambda c: say(c, hx + 40, hy - 300, "…", pop_in(u, kw) * 0.9, (0.0, 1)))
    if u > lf + 0.5:
        ui.append(lambda c: text_out(c, "Lena…?", 380, 1720, 90 * eback(prog(u, lf + 0.5, lf + 0.7)), WHITE))
    post = [lambda c: desat(c, 0.5 * prog(u, lf, d))]
    return dict(world=w, top=top, ui=ui, post=post, cam=dict(z=1.05, fx=lerp(540, 480, prog(u, lf, d)), fy=900))


def S11(t, u, d):
    w, top, ui = [], [], []
    tr = U(11, 50.4)
    w.append(lambda c: park_bench_scene(c, t))
    sob = math.sin(u * 6)
    p = bob(x=540, y=SIT_Y, s=1.1, sit=1.0, mouth="frown", ma=1.0, es=1.0, brow=-0.7, look=(0, 0.7), head_dy=22 + 6 * sob,
            arm_l=-0.35, arm_r=0.35, tears=prog(u, tr - 0.3, tr + 0.5), tt=u)
    w.append(lambda c: draw_bob(c, p))
    w.append(lambda c: rain(c, t, 1.0))
    bx = lerp(700, 1400, prog(u, 0, 2.0))
    ui.append(lambda c: flying_bird(c, bx, lerp(700, 300, prog(u, 0, 2.0)), 0.4, t, rgb("B5835A"), rgb("9A6A45")) if bx < 1350 else None)
    post = [lambda c: desat(c, 0.85), lambda c: vignette(c, (0, 0, 0.08), 0.6)]
    z = 1.0 + 0.3 * eio(prog(u, 0, d))
    return dict(world=w, top=top, ui=ui, post=post, cam=dict(z=z, fx=540, fy=lerp(900, 800, prog(u, 0, d))))


def S12(t, u, d):
    w, top, ui = [], [], []
    km = U(12, 52.52)
    w.append(lambda c: park_bench_scene(c, t))
    k = eo(prog(u, km, km + 1.6))
    up = prog(u, km + 0.2, km + 0.7)
    p = bob(x=400, y=SIT_Y, s=1.1, sit=1.0, mouth="frown" if up < 1 else "o", ma=0.8, es=lerp(1.0, 1.3, up), brow=-0.5 * (1 - up),
            look=(lerp(0, 0.9, up), lerp(0.7, -0.1, up)), head_dy=22 * (1 - up), tears=0.6 * (1 - up), tt=u)
    L = lena(x=lerp(1250, 760, k), mirror=True, mouth="smile", ma=0.4, look=(-0.9, 0.1), blush=0.6, arm_l=-1.25, arm_r=1.25)
    if 0 < k < 1:
        walk(L, u, 12, 0.3)
        L.update(arm_l=-1.25, arm_r=1.25)
    w += [lambda c: draw_bob(c, p), lambda c: draw_bob(c, L)]
    cx, cy = L["x"], L["y"] - 300 * L["s"]
    top.append(lambda c: cat(c, cx, cy, 0.42, t, 0.0, (-0.6, 0), blink=1.0))
    post = [lambda c: desat(c, 0.85 * (1 - eo(prog(u, km, d))))]
    if u < km + 0.8:
        w.append(lambda c: rain(c, t, 1 - prog(u, km, km + 0.8)))
    ui.append(lambda c: [sparkle(c, cx + math.cos(t * 3 + a) * 200, cy - 100 + math.sin(t * 3 + a) * 120, 22 * prog(u, km + 1.0, km + 1.5)) for a in (0, 2.1, 4.2)])
    return dict(world=w, top=top, ui=ui, post=post, cam=dict(z=1.0, fx=560, fy=900))


def S13(t, u, d):
    w, top, ui = [], [], []
    mi, sp = U(13, 56.0), U(13, 56.88)
    post = []
    w.append(lambda c: park_bench_scene(c, t))
    sh = u > U(13, 58.16)
    p = bob(x=420, y=SIT_Y, s=1.1, sit=1.0, mouth="o", ma=0.8 if not sh else 1.4, es=1.3 if not sh else 1.55, brow=0.5 if not sh else 0.9,
            look=(0.9, -0.1) if u < sp else (0.8, -0.4), blush=0.3 + 0.6 * sh)
    L = lena(x=760, mirror=True, mouth="smile", ma=0.4, look=(-0.9, 0.1), blush=0.6 + 0.4 * (u > sp), arm_l=-1.25, arm_r=1.25,
             head_rot=-0.12 * prog(u, sp, sp + 0.5))
    w += [lambda c: draw_bob(c, p), lambda c: draw_bob(c, L)]
    cx, cy = 760, L["y"] - 300 * L["s"]
    top.append(lambda c: cat(c, cx, cy, 0.42, t, talk(u, mi, mi + 0.5, 14) + talk(u, sp, U(13, 58.84), 12), (-0.7, 0)))
    if u > mi and u < sp:
        ui.append(lambda c: text_out(c, "Miau…", cx - 100, cy - 330, 70 * eback(prog(u, mi, mi + 0.2)), WHITE))
    if u > sp:
        post.append(lambda c: say(c, 540, 1660, ["Lena ist auch in", "Bob verliebt."], pop_in(u, sp), (0.4, -1), size=56, col=rgb("FFE3EE")))
    if sh:
        ui.append(lambda c: hearts_burst(c, t, ST[13] + U(13, 58.16), 420, 800, 10, 5, 400))
    z = 1.0 + 0.15 * eio(prog(u, 0, d))
    return dict(world=w, top=top, ui=ui, post=post, cam=dict(z=z, fx=lerp(560, 540, prog(u, 0, d)), fy=lerp(920, 860, prog(u, 0, d))))


def S14(t, u, d):
    w, top, ui = [], [], []
    kr, la = U(14, 59.76), U(14, 60.96)
    w.append(lambda c: park_bench_scene(c, t))
    bk = eo(prog(u, kr - 0.4, kr + 0.2))
    bt = u * 10
    laugh = u > la - 0.2
    p = bob(x=430, y=FLOOR - (abs(math.sin(bt)) * 40 if laugh else 0), s=1.1, mouth="grin" if laugh else "smile", ma=0.9, happy=laugh,
            look=(0.8, 0), blush=1.0 * bk, arm_l=-0.3, arm_r=0.3 if not laugh else 1.0, head_rot=0.1 * math.sin(bt) * laugh)
    L = lena(x=740, y=FLOOR - (abs(math.sin(bt + 1)) * 40 if laugh else 0), mirror=True, mouth="grin" if laugh else "smile", ma=0.9,
             happy=laugh, look=(-0.8, 0), blush=1.0 * bk, arm_l=-1.25, arm_r=1.25, head_rot=0.1 * math.sin(bt + 1) * laugh)
    w += [lambda c: draw_bob(c, p), lambda c: draw_bob(c, L)]
    cx, cy = L["x"], L["y"] - 300 * L["s"]
    top.append(lambda c: cat(c, cx, cy, 0.42, t, 0.0, (-0.4, -0.3), happy=True))
    for P in (p, L):
        hx, hy = head_pos(P)

        def rf(c, hx=hx, hy=hy):
            c.new_path(); c.arc(hx, hy, 150 * 1.1 - 6, 0, 2 * math.pi); c.set_source_rgba(1.0, 0.35, 0.45, 0.35 * bk); c.fill()
        top.append(rf)
    if laugh:
        ui.append(lambda c: hearts_burst(c, t, ST[14] + la - 0.2, 590, 850, 12, 7, 450))
        ui.append(lambda c: wobble_text(c, "HIHI!", 590, 1720, 110 * eback(prog(u, la - 0.2, la)), PINK, t, sw=16))
        w.append(lambda c: confetti(c, t, ST[14] + la - 0.2))
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.05 + 0.05 * math.sin(u * 3), fx=590, fy=880))


def S15(t, u, d):
    w, top, ui = [], [], []
    tu, dich, ich = U(15, 62.4), U(15, 64.24), U(15, 65.76)
    tu2 = tu + 0.7
    w.append(lambda c: park_bench_scene(c, t))
    # Bob & Lena small in background, Bello in foreground (back to camera at first)
    p = bob(x=380, y=FLOOR, s=0.8, mouth="smile", ma=0.6, happy=True, blush=0.6)
    L = lena(x=640, y=FLOOR, s=0.85, mirror=True, mouth="smile", ma=0.6, happy=True, blush=0.6)
    w += [lambda c: draw_bob(c, p), lambda c: draw_bob(c, L)]
    tk = prog(u, tu, tu2)
    back = 1.0 if tk < 0.5 else 0.0
    sx = abs(math.cos(math.pi * tk)) if 0 < tk < 1 else 1.0
    sx = max(0.08, sx)
    glow = rgb("FFF3A0") if u > ich + 0.8 else None
    dk = prog(u, tu - 0.5, tu2)
    w.append(lambda c: overlay(c, (0.03, 0.02, 0.08), 0.7 * dk))
    top.append(lambda c: dog(c, 540, FLOOR + 380, 1.6, t, talk(u, ich, U(15, 67.92), 13), (0, 0), back=back, sx=sx,
                             smirk=1.0 if u > tu2 else 0.0, wag=0.3, glow=glow, brow=0.6 if u > dich else None))
    z = 1.0 + 0.35 * eio(prog(u, dich - 0.3, dich + 0.6))
    if u > ich:
        pass
    post = [lambda c: vignette(c, (0.5, 0, 0.1), 0.6 * dk), lambda c: flash(c, t, ST[15] + dich, 0.2, (1, 0.2, 0.3))]
    if u > ich:
        post.append(lambda c: say(c, 540, 1790, ["Ich kenne auch", "DEIN Geheimnis."], pop_in(u, ich), (0, -1), size=62))
    return dict(world=w, top=top, ui=ui, post=post, cam=dict(z=z, fx=540, fy=lerp(1100, 1000, prog(u, dich - 0.3, dich + 0.6))))


SCHREIB = V(16, 70.52)
FOLGE = V(16, 72.32)


def S16(t, u, d):
    w, top, ui = [], [], []
    w.append(lambda c: park_bg(c, t))
    bt = u * 7
    P = bob(x=330, s=1.0, y=FLOOR - abs(math.sin(bt)) * 50, mouth="grin", ma=0.9, happy=True, arm_l=-2.5 + 0.4 * math.sin(bt), arm_r=2.5)
    w.append(lambda c: draw_bob(c, P))
    w.append(lambda c: dog(c, 560, FLOOR - abs(math.sin(bt + 1)) * 40, 0.8, t, abs(math.sin(u * 12)), (-0.3, 0), happy=True))
    w.append(lambda c: cat(c, 800, FLOOR, 0.8, t, abs(math.sin(u * 10 + 1)), (-0.5, 0)))
    w.append(lambda c: bird(c, 980, FLOOR - 650 + 20 * math.sin(t * 5), 0.6, t, GREEN, RED, abs(math.sin(u * 14)), mirror=True, tail=1,
                            flap=0.5 + 0.5 * math.sin(t * 20)))
    kq = prog(u, 0, 0.3)

    def endcard(c):
        c.set_source_rgba(0.04, 0.04, 0.12, 0.72 * kq); c.paint()
        s1 = max(0.001, eback(prog(u, 0.05, 0.35)))
        text_out(c, "Welches Geheimnis", 540, 540, 92 * s1, YEL, sw=22)
        text_out(c, "würde DEIN Haustier", 540, 670, 84 * s1, WHITE)
        text_out(c, "verraten?", 540, 790, 92 * s1, WHITE)
        s2 = max(0.001, eback(prog(u, 0.4, 0.7)))
        lockicon(c, 540, 1020, 1.3 * s2, 0.5 + 0.5 * math.sin(t * 3))
        s3 = max(0.001, eback(prog(t, SCHREIB, SCHREIB + 0.3)))
        text_out(c, "Schreib's in die Kommentare!", 540, 1230, 56 * s3, YEL)
        s4 = max(0.001, eback(prog(t, FOLGE, FOLGE + 0.3)))
        pul = 1 + 0.06 * math.sin(max(0, t - FOLGE - 0.3) * 8)
        c.save(); c.translate(540, 1400); c.scale(s4 * pul, s4 * pul)
        rrect(c, -330, -75, 660, 150, 75); fill_out(c, RED, 8)
        c.restore()
        text_out(c, "+ Folge Bob", 540, 1425, 72 * s4 * pul, WHITE, sw=10)
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.0), post=[endcard])


FNS = [S0, S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16]
IMPACTS += [(0.1, 0.3), (V(0, 3.84), 0.6), (V(1, 8.4), 0.4), (V(2, 12.6), 1.2), (V(3, 16.96), 0.4), (V(4, 20.44), 0.4),
            (V(5, 24.88), 0.5), (V(6, 27.84), 0.5), (V(8, 39.44), 0.6), (V(9, 41.36), 0.7), (V(13, 58.16), 0.4),
            (V(15, 64.24), 0.8)]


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
        os.makedirs("stills14", exist_ok=True)
        for ts in sys.argv[2:]:
            render_png(float(ts), f"stills14/f_{float(ts):05.2f}.png")
    elif sys.argv[1] == "st":
        print(ST, DUR)
    else:
        render_range(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
