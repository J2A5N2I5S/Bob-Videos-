#!/usr/bin/env python3
"""Was wäre, wenn Monster unter dem Bett mehr Angst vor dir hätten als du vor ihnen? (>60 s)

Neu: Monster Fusel (lila, ein Auge, Hörner, Fell) + weitere Monster (1–3 Augen), Sternen-Kinderzimmer mit Teppich/Spielzeug,
Taschenlampen-Lichtkegel unter dem Bett, Gruselbuch "Das Kind", Keks, Loch-Strudel unter dem Bett, Höhlen-Monsterstadt
mit Tropfsteinen + Pilzlampen, Mülltonnen mit Deckel-Hüpfern, Monsterkino mit Vorhang/Leinwand/Popcorn-Explosion,
Punkte-Tafel "ERSCHRECKT: 0", Haus von außen das wackelt, Siegerpodest mit Goldmedaille, Augen-Gewimmel unterm Bett."""
import sys, os, math, random, subprocess
import cairo
import bob as B
from bob import (W, H, FPS, FLOOR, rgb, clamp, lerp, prog, eo, ei, eio, eback, bob, walk, draw_bob,
                 sparkle, heart, text_out, rrect, fill_out, line, background, head_pos, hearts_burst,
                 star, OUT, WHITE, YEL, GOLD, GREEN, GREY, RED, BLUE, PINK, TEAR, SKIN)
from bob3 import sweat
from bob9 import confetti
from bob12 import vignette
from bob13 import flash, portal
from bob14 import say, pop_in, wobble_text
from bob18 import thought
from bob24 import sky, ground
from bob25 import lerp_c

try:
    from vo29_segments import SEGS
except Exception:
    SEGS = [(i * 3.8, i * 3.8 + 3.5) for i in range(18)]

PADS = [0.5] * 17 + [1.8]
PADS[0] = 0.4; PADS[2] = 0.7; PADS[5] = 0.6; PADS[6] = 0.7; PADS[9] = 0.7; PADS[10] = 0.7; PADS[12] = 0.8; PADS[13] = 0.8; PADS[15] = 0.7; PADS[16] = 1.1
VO_DELAY = 0.05
ST = [0.0]
for (a, b), pd in zip(SEGS, PADS):
    ST.append(round(ST[-1] + (b - a) + pd, 2))
DUR = ST[-1]


def F(i, f):
    return VO_DELAY + f * (SEGS[i][1] - SEGS[i][0])


def FA(i, f):
    return ST[i] + F(i, f)


PURPLE = rgb("9B5DE5"); PURPLE2 = rgb("6A3DB0"); MGREEN = rgb("6DD47E"); MORANGE = rgb("FF9F1C"); MBLUE = rgb("4CC9F0")
MPINK = rgb("FF6FB5"); CAVE = rgb("2B1E47"); CAVE2 = rgb("1A1230"); WOOD = rgb("8B5A3C"); WOOD2 = rgb("6B4226")
POP = rgb("FFF1B8"); BEAM = (1.0, 0.97, 0.7)


def X(p):
    return lambda c: draw_bob(c, p)


# ------------------------------------------------------------------ Monster
def monster(ctx, x, y, s=1.0, t=0.0, col=PURPLE, eyes=1, mouth="smile", look=(0, 0), es=1.0, shake=0.0, arms=0.0,
            tears=0.0, wob=0.0, horns=True, blush=0.0, sx=1.0, sy=1.0, rot=0.0, a=1.0):
    """Pelziges Monster. y = Bodenpunkt. arms: 0 = unten, 1 = Hände hoch."""
    if s <= 0.01 or a <= 0:
        return
    ctx.save()
    jx = shake * 14 * math.sin(t * 70)
    ctx.translate(x + jx, y); ctx.rotate(rot)
    wx = 1 + wob * 0.12 * math.sin(t * 28); wy = 1 - wob * 0.12 * math.sin(t * 28)
    ctx.scale(s * sx * wx, s * sy * wy)
    if a < 1:
        ctx.push_group()
    dark = tuple(c_ * 0.72 for c_ in col)
    # Füße
    for sg in (-1, 1):
        ctx.new_path(); ctx.save(); ctx.translate(sg * 60, -14); ctx.scale(48, 24); ctx.arc(0, 0, 1, 0, 2 * math.pi); ctx.restore()
        fill_out(ctx, dark, 7)
    # Arme
    for sg in (-1, 1):
        an = lerp(0.35, 2.5, arms) * sg + 0.15 * math.sin(t * 9 + sg) * (arms > 0.5)
        x0, y0 = sg * 130, -170
        x1, y1 = x0 + math.sin(an) * 110, y0 + math.cos(an) * 110
        line(ctx, [(x0, y0), (x1, y1)], 34, OUT); line(ctx, [(x0, y0), (x1, y1)], 22, col)
        for k in (-1, 0, 1):
            line(ctx, [(x1, y1), (x1 + math.sin(an + k * 0.5) * 30, y1 + math.cos(an + k * 0.5) * 30)], 9, OUT)
    # Hörner
    if horns:
        for sg in (-1, 1):
            ctx.new_path(); ctx.move_to(sg * 60, -300); ctx.curve_to(sg * 80, -380, sg * 120, -400, sg * 135, -390)
            ctx.curve_to(sg * 120, -360, sg * 110, -320, sg * 105, -290); ctx.close_path(); fill_out(ctx, YEL, 6)
    # Fell-Körper
    ctx.new_path()
    n = 44
    for k in range(n + 1):
        an = k / n * 2 * math.pi
        r = 160 + (12 if k % 2 == 0 else -4)
        px, py = math.cos(an) * r * 1.0, -170 + math.sin(an) * r * 1.02
        ctx.line_to(px, py) if k else ctx.move_to(px, py)
    ctx.close_path(); fill_out(ctx, col, 8)
    # Bauch
    ctx.new_path(); ctx.save(); ctx.translate(0, -105); ctx.scale(95, 70); ctx.arc(0, 0, 1, 0, 2 * math.pi); ctx.restore()
    ctx.set_source_rgba(1, 1, 1, 0.22); ctx.fill()
    # Augen
    pos = {1: [(0, -235, 62)], 2: [(-52, -235, 42), (52, -235, 42)], 3: [(-70, -225, 34), (0, -265, 38), (70, -225, 34)]}[eyes]
    for ex, ey, er in pos:
        er *= es
        ctx.new_path(); ctx.arc(ex, ey, er, 0, 2 * math.pi); fill_out(ctx, WHITE, 6)
        pr = er * (0.38 if es > 1.15 else 0.5)
        ctx.new_path(); ctx.arc(ex + look[0] * er * 0.4, ey + look[1] * er * 0.4, pr, 0, 2 * math.pi); ctx.set_source_rgb(*OUT); ctx.fill()
        ctx.new_path(); ctx.arc(ex + look[0] * er * 0.4 - pr * 0.35, ey + look[1] * er * 0.4 - pr * 0.35, pr * 0.3, 0, 2 * math.pi)
        ctx.set_source_rgb(1, 1, 1); ctx.fill()
    if tears > 0:
        for ex, ey, er in pos[:1] if eyes == 1 else [pos[0], pos[-1]]:
            for k in range(2):
                ph = (t * 1.6 + k * 0.5) % 1
                for sg in ((-1, 1) if eyes == 1 else (1,)):
                    ctx.new_path(); ctx.arc(ex + sg * er * 0.85, ey + er * 0.6 + ph * 150, 11, 0, 2 * math.pi)
                    ctx.set_source_rgba(*TEAR, tears * (1 - ph)); ctx.fill()
    if blush > 0:
        for sg in (-1, 1):
            ctx.new_path(); ctx.save(); ctx.translate(sg * 95, -160); ctx.scale(28, 16); ctx.arc(0, 0, 1, 0, 2 * math.pi); ctx.restore()
            ctx.set_source_rgba(1, 0.4, 0.55, 0.6 * blush); ctx.fill()
    # Mund
    my = -140
    if mouth == "scream":
        ctx.new_path(); ctx.save(); ctx.translate(0, my + 10); ctx.scale(52, 46 + 6 * math.sin(t * 30)); ctx.arc(0, 0, 1, 0, 2 * math.pi); ctx.restore()
        fill_out(ctx, rgb("7A1530"), 6)
        for k in (-1, 1):
            ctx.new_path(); ctx.move_to(k * 26 - 10, my - 30); ctx.line_to(k * 26 + 10, my - 30); ctx.line_to(k * 26, my - 10); ctx.close_path(); fill_out(ctx, WHITE, 3)
    elif mouth == "o":
        ctx.new_path(); ctx.arc(0, my, 18, 0, 2 * math.pi); fill_out(ctx, rgb("7A1530"), 6)
    elif mouth in ("smile", "grin"):
        ctx.new_path(); ctx.arc(0, my - 30, 60, 0.2 * math.pi, 0.8 * math.pi)
        if mouth == "grin":
            ctx.close_path(); fill_out(ctx, rgb("7A1530"), 6)
            for k in (-1, 1):
                ctx.new_path(); ctx.move_to(k * 22 - 10, my + 4); ctx.line_to(k * 22 + 10, my + 4); ctx.line_to(k * 22, my + 22); ctx.close_path(); fill_out(ctx, WHITE, 3)
        else:
            ctx.set_source_rgb(*OUT); ctx.set_line_width(9); ctx.stroke()
    elif mouth == "cry":
        ctx.new_path(); ctx.arc(0, my + 40, 50, 1.2 * math.pi, 1.8 * math.pi); ctx.set_source_rgb(*OUT); ctx.set_line_width(9); ctx.stroke()
    elif mouth == "wavy":
        ctx.new_path(); ctx.move_to(-50, my)
        for k in range(1, 11):
            ctx.line_to(-50 + k * 10, my + 9 * (1 if k % 2 else -1))
        ctx.set_source_rgb(*OUT); ctx.set_line_width(8); ctx.stroke()
    if a < 1:
        ctx.pop_group_to_source(); ctx.paint_with_alpha(a)
    ctx.restore()


def mhead(x, y, s):
    return x, y - 235 * s


# ------------------------------------------------------------------ props
def kidroom(ctx, t, night=1.0, lamp=0.0):
    wall = lerp_c(rgb("7FB7E8"), rgb("1E2A5C"), night)
    ctx.new_path(); ctx.rectangle(-700, -700, W + 1400, FLOOR + 700); ctx.set_source_rgb(*wall); ctx.fill()
    # Sterne-Tapete
    r = random.Random(3)
    for k in range(40):
        star(ctx, r.uniform(-300, 1380), r.uniform(-200, FLOOR - 50), r.uniform(10, 18), r.uniform(0, 1), lerp_c(rgb("FFFFFF"), YEL, night), 0.25 + 0.35 * night)
    # rundes Fenster mit Mond
    ctx.new_path(); ctx.arc(820, 720, 150, 0, 2 * math.pi); fill_out(ctx, WOOD2, 10)
    ctx.new_path(); ctx.arc(820, 720, 125, 0, 2 * math.pi); ctx.set_source_rgb(*lerp_c(rgb("9fd0ff"), rgb("0b1030"), night)); ctx.fill()
    if night > 0.5:
        ctx.new_path(); ctx.arc(860, 690, 44, 0, 2 * math.pi); ctx.set_source_rgb(*rgb("FFF4C2")); ctx.fill()
        ctx.new_path(); ctx.arc(842, 676, 38, 0, 2 * math.pi); ctx.set_source_rgb(*rgb("0b1030")); ctx.fill()
    line(ctx, [(695, 720), (945, 720)], 8, WOOD2); line(ctx, [(820, 595), (820, 845)], 8, WOOD2)
    # Regal mit Spielzeug
    rrect(ctx, 640, 1000, 360, 24, 6); fill_out(ctx, WOOD, 6)
    ctx.new_path(); ctx.arc(700, 965, 34, 0, 2 * math.pi); fill_out(ctx, RED, 6)
    line(ctx, [(668, 965), (732, 965)], 5, WHITE)
    rrect(ctx, 770, 920, 70, 80, 8); fill_out(ctx, MBLUE, 6); text_out(ctx, "A", 805, 980, 50, WHITE, sw=5)
    rrect(ctx, 860, 940, 100, 60, 8); fill_out(ctx, GREEN, 6)
    # Boden + Teppich
    ctx.rectangle(-700, FLOOR, W + 1400, H + 700); ctx.set_source_rgb(*lerp_c(rgb("C9905F"), rgb("4A3424"), night)); ctx.fill()
    line(ctx, [(-700, FLOOR), (W + 700, FLOOR)], 6)
    ctx.new_path(); ctx.save(); ctx.translate(560, FLOOR + 120); ctx.scale(420, 70); ctx.arc(0, 0, 1, 0, 2 * math.pi); ctx.restore()
    fill_out(ctx, lerp_c(rgb("FF8FB1"), rgb("7A3B5C"), night), 6)
    if lamp > 0:
        g = cairo.RadialGradient(900, 1150, 30, 900, 1150, 800)
        g.add_color_stop_rgba(0, 1, 0.9, 0.6, 0.45 * lamp); g.add_color_stop_rgba(1, 1, 0.9, 0.6, 0)
        ctx.set_source(g); ctx.paint()


BEDX = 330


def kbed(ctx, x=BEDX, shake=0.0, t=0.0, gap_dark=1.0):
    ctx.save(); ctx.translate(shake * 10 * math.sin(t * 60), -abs(shake * 12 * math.sin(t * 45)))
    w = 600
    rrect(ctx, x - w / 2 - 20, FLOOR - 520, 50, 520, 14); fill_out(ctx, rgb("3F6FB5"), 8)
    rrect(ctx, x + w / 2 - 30, FLOOR - 400, 50, 400, 14); fill_out(ctx, rgb("3F6FB5"), 8)
    # dunkler Spalt unter dem Bett
    ctx.rectangle(x - w / 2 + 20, FLOOR - 150, w - 40, 150); ctx.set_source_rgba(0.02, 0.02, 0.06, 0.85 * gap_dark); ctx.fill()
    rrect(ctx, x - w / 2, FLOOR - 300, w, 150, 16); fill_out(ctx, rgb("5B8FD9"), 8)
    rrect(ctx, x - w / 2 + 10, FLOOR - 360, w - 20, 80, 30); fill_out(ctx, WHITE, 7)
    rrect(ctx, x - w / 2 + 30, FLOOR - 420, 150, 80, 35); fill_out(ctx, rgb("FFF2B3"), 6)
    ctx.restore()


def kblanket(ctx, x=BEDX, shake=0.0, t=0.0):
    ctx.save(); ctx.translate(shake * 10 * math.sin(t * 60), -abs(shake * 12 * math.sin(t * 45)))
    w = 600
    ctx.new_path(); ctx.move_to(x - w / 2 + 130, FLOOR - 300)
    ctx.curve_to(x - w / 2 + 130, FLOOR - 470, x + w / 2 - 10, FLOOR - 430, x + w / 2 + 10, FLOOR - 360)
    ctx.line_to(x + w / 2 + 10, FLOOR - 230); ctx.line_to(x - w / 2 + 130, FLOOR - 230); ctx.close_path()
    fill_out(ctx, rgb("F7B32B"), 8)
    for k in range(4):
        star(ctx, x - w / 2 + 220 + k * 100, FLOOR - 330 + (k % 2) * 40, 20, 0.2, WHITE, 0.9)
    ctx.restore()


def eyes_dark(ctx, x, y, s, t, a=1.0, seed=0):
    """leuchtende Augenpaare im Dunkeln (blinzeln)."""
    bl = 0.15 if math.sin(t * 2.3 + seed) > 0.96 else 1.0
    for sg in (-1, 1):
        ctx.new_path(); ctx.save(); ctx.translate(x + sg * 26 * s, y); ctx.scale(14 * s, 14 * s * bl); ctx.arc(0, 0, 1, 0, 2 * math.pi); ctx.restore()
        ctx.set_source_rgba(1, 0.95, 0.3, a); ctx.fill()
        ctx.new_path(); ctx.arc(x + sg * 26 * s, y, 5 * s * bl, 0, 2 * math.pi); ctx.set_source_rgba(0, 0, 0, a); ctx.fill()


def flashlight(ctx, x, y, ang, on=1.0, length=700, spread=0.32):
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang)
    if on > 0:
        g = cairo.LinearGradient(0, 0, length, 0)
        g.add_color_stop_rgba(0, *BEAM, 0.75 * on); g.add_color_stop_rgba(1, *BEAM, 0.0)
        ctx.new_path(); ctx.move_to(40, -16); ctx.line_to(length, -length * spread); ctx.line_to(length, length * spread); ctx.line_to(40, 16); ctx.close_path()
        ctx.set_source(g); ctx.fill()
    rrect(ctx, -60, -20, 100, 40, 10); fill_out(ctx, rgb("4A4E69"), 6)
    rrect(ctx, 30, -28, 26, 56, 8); fill_out(ctx, YEL, 6)
    ctx.restore()


def story_book(ctx, x, y, s, k=1.0):
    if k <= 0.01:
        return
    ctx.save(); ctx.translate(x, y); ctx.scale(s * k, s * k)
    for sg in (-1, 1):
        ctx.new_path(); ctx.move_to(0, -150); ctx.curve_to(sg * 80, -170, sg * 170, -165, sg * 210, -150); ctx.line_to(sg * 210, 140)
        ctx.curve_to(sg * 170, 125, sg * 80, 130, 0, 150); ctx.close_path(); fill_out(ctx, rgb("FFF8E6"), 7)
    # linke Seite: Kind-Silhouette mit Glubschaugen (gruselig aus Monstersicht)
    ctx.new_path(); ctx.arc(-105, -55, 48, 0, 2 * math.pi); fill_out(ctx, RED, 5)
    line(ctx, [(-105, -10), (-105, 70)], 10, OUT); line(ctx, [(-105, 10), (-150, -20)], 8, OUT); line(ctx, [(-105, 10), (-60, -20)], 8, OUT)
    line(ctx, [(-105, 70), (-135, 115)], 8, OUT); line(ctx, [(-105, 70), (-75, 115)], 8, OUT)
    for sg in (-1, 1):
        ctx.new_path(); ctx.arc(-105 + sg * 16, -62, 10, 0, 2 * math.pi); fill_out(ctx, WHITE, 3)
    line(ctx, [(-125, -35), (-85, -35)], 5, OUT)
    # rechte Seite: Text
    text_out(ctx, "DAS", 105, -60, 42, RED, sw=5)
    text_out(ctx, "KIND!", 105, 0, 52, RED, sw=5)
    for k_ in range(3):
        line(ctx, [(50, 40 + k_ * 26), (165, 40 + k_ * 26)], 4, GREY)
    ctx.restore()


def cookie(ctx, x, y, s=1.0, bite=0.0):
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s)
    ctx.new_path(); ctx.arc(0, 0, 60, 0, 2 * math.pi); fill_out(ctx, rgb("D9A05B"), 6)
    if bite > 0:
        for k in range(int(1 + bite * 3)):
            ctx.new_path(); ctx.arc(48 - k * 6, -38 + k * 22, 26, 0, 2 * math.pi); ctx.set_source_rgb(*rgb("2B1E47")); ctx.set_operator(cairo.OPERATOR_CLEAR); ctx.set_operator(cairo.OPERATOR_OVER)
    for (dx, dy) in ((-25, -15), (15, -28), (20, 15), (-10, 25), (-30, 10)):
        ctx.new_path(); ctx.arc(dx, dy, 8, 0, 2 * math.pi); ctx.set_source_rgb(*rgb("5A3418")); ctx.fill()
    ctx.restore()


def cave_bg(ctx, t, light=1.0):
    sky(ctx, CAVE2, CAVE)
    # Tropfsteine oben
    r = random.Random(5)
    for k in range(16):
        x = -200 + k * 100 + r.uniform(-20, 20); h = r.uniform(120, 360)
        ctx.new_path(); ctx.move_to(x - 50, -300); ctx.line_to(x + 50, -300); ctx.line_to(x, 180 + h - 300 + 200); ctx.close_path()
        fill_out(ctx, rgb("3D2C63"), 6)
    # Monsterhäuser (schief)
    houses = [(-60, 340, MORANGE, -0.06), (230, 420, MGREEN, 0.05), (560, 360, MPINK, -0.04), (860, 450, MBLUE, 0.07), (1150, 380, PURPLE, -0.05)]
    for x, hgt, col, rot in houses:
        ctx.save(); ctx.translate(x, FLOOR - 180); ctx.rotate(rot)
        rrect(ctx, -120, -hgt, 240, hgt, 30); fill_out(ctx, lerp_c(col, CAVE, 0.45), 7)
        ctx.new_path(); ctx.move_to(-150, -hgt + 10); ctx.line_to(0, -hgt - 140); ctx.line_to(150, -hgt + 10); ctx.close_path(); fill_out(ctx, lerp_c(col, CAVE, 0.65), 7)
        for wy in range(-hgt + 70, -60, 120):
            for wx in (-55, 55):
                ctx.new_path(); ctx.arc(wx, wy, 30, 0, 2 * math.pi); fill_out(ctx, (1, 0.9, 0.45), 5)
        ctx.restore()
    # Pilzlampen
    for k, x in enumerate((80, 420, 720, 1010)):
        line(ctx, [(x, FLOOR - 180), (x, FLOOR - 380)], 14, rgb("E8DCC8"))
        ctx.new_path(); ctx.arc(x, FLOOR - 380, 70, math.pi, 2 * math.pi); ctx.close_path(); fill_out(ctx, [MPINK, MGREEN, MBLUE, YEL][k], 6)
        g = cairo.RadialGradient(x, FLOOR - 390, 10, x, FLOOR - 390, 260)
        g.add_color_stop_rgba(0, 1, 1, 0.8, 0.35 * light * (0.8 + 0.2 * math.sin(t * 3 + k))); g.add_color_stop_rgba(1, 1, 1, 0.8, 0)
        ctx.set_source(g); ctx.arc(x, FLOOR - 390, 260, 0, 2 * math.pi); ctx.fill()
    ground(ctx, rgb("3A2A55"), FLOOR - 180)
    for k in range(-6, 16):
        ctx.new_path(); ctx.arc(k * 120 + 40, FLOOR + (k % 3) * 90, 30, 0, 2 * math.pi); ctx.set_source_rgba(0, 0, 0, 0.18); ctx.fill()


def trash_can(ctx, x, y, s=1.0, lid=0.0, t=0.0, who=None):
    """Mülltonne, lid 0..1 = Deckel gehoben; who = (col, eyes) Monster lugt raus."""
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s)
    if who and lid > 0.05:
        ctx.save(); rrect(ctx, -110, -400, 220, 400 - 250 + 10, 0); ctx.clip()
        monster(ctx, 0, -250 + 210 * (1 - lid) + 40, 0.5, t, who[0], who[1], mouth="o", es=1.3, look=(0.3 * math.sin(t * 4), 0), horns=True)
        ctx.restore()
    ctx.new_path(); ctx.move_to(-95, -250); ctx.line_to(95, -250); ctx.line_to(80, 0); ctx.line_to(-80, 0); ctx.close_path(); fill_out(ctx, rgb("9AA3B5"), 7)
    for k in (-45, 0, 45):
        line(ctx, [(k, -225), (k * 0.85, -25)], 6, rgb("6F7890"))
    ly = -260 - 120 * lid
    ctx.save(); ctx.translate(0, ly); ctx.rotate(-0.4 * lid)
    rrect(ctx, -110, -22, 220, 30, 12); fill_out(ctx, rgb("B4BCCB"), 7)
    rrect(ctx, -22, -46, 44, 26, 8); fill_out(ctx, rgb("B4BCCB"), 6)
    ctx.restore()
    ctx.restore()


def cinema_bg(ctx, t, glow=1.0, content=None):
    ctx.new_path(); ctx.rectangle(-700, -700, W + 1400, H + 1400); ctx.set_source_rgb(*rgb("1A0F1F")); ctx.fill()
    # Leinwand
    rrect(ctx, 110, 500, 860, 470, 8); fill_out(ctx, rgb("EDEDF5"), 9)
    if content:
        ctx.save(); rrect(ctx, 120, 510, 840, 450, 6); ctx.clip(); content(ctx); ctx.restore()
    g = cairo.RadialGradient(540, 740, 100, 540, 900, 900)
    g.add_color_stop_rgba(0, 0.7, 0.8, 1, 0.18 * glow); g.add_color_stop_rgba(1, 0.7, 0.8, 1, 0)
    ctx.set_source(g); ctx.paint()
    # Vorhänge
    for sg in (-1, 1):
        x0 = 540 + sg * 560
        ctx.new_path(); ctx.move_to(x0 + sg * 300, -200); ctx.line_to(540 + sg * 440, -200)
        ctx.curve_to(540 + sg * 400, 500, 540 + sg * 470, 1000, 540 + sg * 420, FLOOR + 200); ctx.line_to(x0 + sg * 300, FLOOR + 200); ctx.close_path()
        fill_out(ctx, rgb("B0213F"), 8)
        for k in range(3):
            line(ctx, [(540 + sg * (470 + k * 50), 0), (540 + sg * (480 + k * 50), FLOOR)], 5, rgb("7E1530"))
    rrect(ctx, -200, 380, W + 400, 90, 0); fill_out(ctx, rgb("B0213F"), 8)
    for k in range(12):
        ctx.new_path(); ctx.arc(k * 100, 470, 50, 0, math.pi); fill_out(ctx, rgb("B0213F"), 6)


def kids_movie(t):
    def f(c):
        c.set_source_rgb(*rgb("2A3A6A")); c.paint()
        ctx_moon = (820, 600)
        c.new_path(); c.arc(*ctx_moon, 50, 0, 2 * math.pi); c.set_source_rgb(*rgb("FFF4C2")); c.fill()
        # Kind schleicht – riesige Silhouette mit Glubschaugen
        x = 380 + 60 * math.sin(t * 1.2)
        p = bob(x=x, y=1020, s=0.55, look=(1, 0), mouth="grin", ma=1.2, es=1.4, brow=-1.0, arm_l=-2.2, arm_r=2.2)
        draw_bob(c, p)
        text_out(c, "DIE NACHT DER KINDER", 540, 940, 56, RED, sw=10)
    return f


def seat_row(ctx, y, t, cols, scared=0.0, popk=0.0, jump=0.0):
    for k, col in enumerate(cols):
        x = 100 + k * 220 + (y % 3) * 10
        jy = -jump * abs(math.sin(t * 9 + k)) * 90
        # Kopf von hinten
        ctx.new_path(); ctx.arc(x, y - 60 + jy, 85, 0, 2 * math.pi); fill_out(ctx, col, 7)
        for sg in (-1, 1):
            ctx.new_path(); ctx.move_to(x + sg * 35, y - 130 + jy); ctx.line_to(x + sg * 60, y - 185 + jy - 20 * scared); ctx.line_to(x + sg * 70, y - 115 + jy); ctx.close_path(); fill_out(ctx, YEL, 5)
        if scared > 0:
            for sg in (-1, 1):
                line(ctx, [(x + sg * 80, y - 60 + jy), (x + sg * (100 + 40 * scared), y - 170 * scared - 60 + jy)], 22, OUT)
                line(ctx, [(x + sg * 80, y - 60 + jy), (x + sg * (100 + 40 * scared), y - 170 * scared - 60 + jy)], 12, col)
    rrect(ctx, -100, y, W + 200, 160, 20); fill_out(ctx, rgb("7A1E2E"), 8)
    for k in range(6):
        rrect(ctx, 20 + k * 210, y + 20, 170, 120, 20); ctx.set_source_rgba(0, 0, 0, 0.18); ctx.fill()


def popcorn(ctx, t, t0, x, y, n=40, seed=3, spread=700):
    d = t - t0
    if d < 0:
        return
    r = random.Random(seed)
    for k in range(n):
        vx = r.uniform(-1, 1) * spread; vy = -r.uniform(700, 1500)
        px = x + vx * d * 0.9; py = y + vy * d + 1300 * d * d
        if py > H + 100:
            continue
        rot = d * r.uniform(-8, 8)
        ctx.save(); ctx.translate(px, py); ctx.rotate(rot)
        for j in range(3):
            ctx.new_path(); ctx.arc(-10 + j * 10, (j % 2) * -8, 13, 0, 2 * math.pi); fill_out(ctx, POP, 3)
        ctx.restore()


def pop_bucket(ctx, x, y, s=1.0):
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s)
    for j in range(7):
        ctx.new_path(); ctx.arc(-60 + j * 20, -110 + (j % 2) * -14, 22, 0, 2 * math.pi); fill_out(ctx, POP, 4)
    ctx.new_path(); ctx.move_to(-75, -110); ctx.line_to(75, -110); ctx.line_to(55, 0); ctx.line_to(-55, 0); ctx.close_path(); fill_out(ctx, WHITE, 6)
    for k in (-40, 0, 40):
        ctx.new_path(); ctx.move_to(k - 10, -110); ctx.line_to(k + 10, -110); ctx.line_to(k * 0.75 + 8, 0); ctx.line_to(k * 0.75 - 8, 0); ctx.close_path(); ctx.set_source_rgb(*RED); ctx.fill()
    ctx.restore()


def score_board(ctx, x, y, s, n="0"):
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s)
    line(ctx, [(-120, 0), (-120, 260)], 16, WOOD2); line(ctx, [(120, 0), (120, 260)], 16, WOOD2)
    rrect(ctx, -230, -150, 460, 200, 18); fill_out(ctx, rgb("2E3B2E"), 9)
    text_out(ctx, "ERSCHRECKTE KINDER", 0, -90, 34, WHITE, sw=4)
    text_out(ctx, n, 0, 25, 110, YEL, sw=8)
    ctx.restore()


def bulb(ctx, x, y, s, t):
    if s <= 0.01:
        return
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s)
    for k in range(8):
        an = k * math.pi / 4 + t
        line(ctx, [(math.cos(an) * 80, math.sin(an) * 80), (math.cos(an) * 115, math.sin(an) * 115)], 8, YEL)
    ctx.new_path(); ctx.arc(0, -10, 58, 0, 2 * math.pi); fill_out(ctx, YEL, 7)
    rrect(ctx, -26, 44, 52, 36, 6); fill_out(ctx, GREY, 6)
    ctx.restore()


def house_ext(ctx, t, shake=0.0):
    sky(ctx, rgb("0B1030"), rgb("2A2F6B"))
    r = random.Random(8)
    for k in range(30):
        star(ctx, r.uniform(-100, 1180), r.uniform(-300, 900), r.uniform(6, 12), 0, WHITE, 0.4 + 0.4 * math.sin(t * 3 + k))
    ctx.new_path(); ctx.arc(880, 640, 70, 0, 2 * math.pi); ctx.set_source_rgb(*rgb("FFF4C2")); ctx.fill()
    ground(ctx, rgb("23402A"))
    # Bäume
    for x in (60, 1020):
        ctx.new_path(); ctx.arc(x, FLOOR - 380, 140, 0, 2 * math.pi); fill_out(ctx, rgb("1F5A34"), 7)
        rrect(ctx, x - 22, FLOOR - 260, 44, 260, 8); fill_out(ctx, WOOD2, 6)
    ctx.save()
    jx = shake * 16 * math.sin(t * 55); jr = shake * 0.03 * math.sin(t * 40)
    ctx.translate(540 + jx, FLOOR); ctx.rotate(jr)
    rrect(ctx, -300, -560, 600, 560, 10); fill_out(ctx, rgb("F2E3C6"), 9)
    lift = shake * 60 * abs(math.sin(t * 22))
    ctx.new_path(); ctx.move_to(-360, -560 - lift); ctx.line_to(0, -860 - lift); ctx.line_to(360, -560 - lift); ctx.close_path(); fill_out(ctx, rgb("C0392B"), 9)
    rrect(ctx, 150, -800 - lift, 70, 140, 6); fill_out(ctx, rgb("8E2B22"), 7)
    for wx, wy in ((-170, -430), (170, -430), (-170, -230)):
        rrect(ctx, wx - 80, wy - 70, 160, 140, 8); fill_out(ctx, (1, 0.88, 0.45), 7)
        line(ctx, [(wx, wy - 70), (wx, wy + 70)], 6, WOOD2); line(ctx, [(wx - 80, wy), (wx + 80, wy)], 6, WOOD2)
    rrect(ctx, 100, -260, 140, 260, 10); fill_out(ctx, WOOD, 8)
    ctx.restore()


def medal(ctx, x, y, s, t=0.0):
    if s <= 0.01:
        return
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(0.1 * math.sin(t * 3))
    for sg in (-1, 1):
        ctx.new_path(); ctx.move_to(sg * 10, -150); ctx.line_to(sg * 60, -150); ctx.line_to(sg * 20, -30); ctx.line_to(sg * -20, -30); ctx.close_path(); fill_out(ctx, RED if sg < 0 else BLUE, 5)
    ctx.new_path(); ctx.arc(0, 20, 60, 0, 2 * math.pi); fill_out(ctx, GOLD, 7)
    star(ctx, 0, 20, 32, 0, YEL)
    ctx.restore()


def podium(ctx, x, y):
    for dx, h, n in ((-230, 120, "2"), (0, 200, "1"), (230, 80, "3")):
        rrect(ctx, x + dx - 110, y - h, 220, h, 10); fill_out(ctx, rgb("F5F5FA"), 8)
        text_out(ctx, n, x + dx, y - h + 80, 70, GOLD if n == "1" else GREY, sw=7)


CROWD = [(MGREEN, 2), (MORANGE, 3), (MBLUE, 1), (MPINK, 2), (rgb("F25F5C"), 1), (rgb("43AA8B"), 3)]


# ------------------------------------------------------------------ captions
CAPTIONS_RAW = [
    "Was wäre, wenn *Monster* mehr *Angst* vor dir hätten?",
    "*Mitternacht.* Bobs Bett fängt an zu *wackeln* – klapper, klapper!",
    "Er leuchtet unters Bett… *„Aaah!* *Ein* *Kind!“*",
    "Das Monster heißt *Fusel* – und zittert wie ein *Wackelpudding.*",
    "*„Tu* *mir* *nichts!* Bei uns gibt's *Gruselgeschichten* über *Kinder!“*",
    "Bob muss *lachen* und schenkt Fusel einen *Keks.*",
    "Fusel zieht ihn durch ein *Loch* unter dem Bett – in die *Monsterstadt!*",
    "Hier springen Monster bei jedem *Geräusch* in die *Mülltonne.*",
    "Im *Monsterkino* läuft der Horrorfilm: *„Die* *Nacht* *der* *Kinder“.*",
    "Als Bob reinkommt, *kreischen* alle – und *Popcorn* fliegt!",
    "Doch Fusel wird *ausgelacht:* Er hat noch *nie* ein Kind erschreckt.",
    "Bob hat eine *Idee:* *„Erschreck* *mich!* *Ich* *spiel* *mit!“*",
    "Zurück im Zimmer springt Fusel hervor… *„Buh?“*",
    "Bob *schreit* so laut, dass das ganze *Haus* *wackelt!*",
    "Die Monsterstadt *jubelt* – Fusel bekommt eine *goldene* *Medaille!*",
    "Doch in der Nacht hört Bob unter dem Bett… *Gekicher.*",
    "Die *ganze* *Monsterstadt* ist bei ihm *eingezogen!*",
]
CAPTIONS = [(ST[i], ST[i + 1], txt) for i, txt in enumerate(CAPTIONS_RAW)]
IMPACTS = []
LAB = []


def room_bob_bed(w, u, t, p, shake=0.0):
    w.append(lambda c: kbed(c, BEDX, shake, t))
    w.append(X(p))
    w.append(lambda c: kblanket(c, BEDX, shake, t))


# ------------------------------------------------------------------ scenes
def S0(t, u, d):
    """Hook: Bob und Monster schreien sich gegenseitig an."""
    w, top, ui = [], [], []
    pp = 0.35
    w.append(lambda c: kidroom(c, t, 1.0))
    w.append(lambda c: kbed(c, BEDX, 0.0, t))
    up = eback(prog(u, pp, pp + 0.35))
    sc = u > pp + 0.2
    p = bob(x=780, s=0.75, look=(-1, 0.2), mouth="o", ma=1.6 if sc else 0.9, es=1.7 if sc else 1.0, brow=1.0 if sc else None,
            arm_l=-2.7 if sc else -0.2, arm_r=2.7 if sc else 0.2, sy=1 + 0.05 * math.sin(t * 40) * sc)
    w.append(X(p))
    ui.append(lambda c: monster(c, 330, FLOOR + 380 - 380 * up, 0.95, t, PURPLE, 1, mouth="scream" if sc else "o", es=1.5, shake=1.0 if sc else 0.0, arms=1.0 if sc else 0.0, look=(1, 0)))
    if sc:
        ui.append(lambda c: wobble_text(c, "AAAH!", 330, 1000, 120 * pop_in(u, pp + 0.2), PURPLE, t, sw=14))
        ui.append(lambda c: wobble_text(c, "AAAH!", 780, 1050, 120 * pop_in(u, pp + 0.35), RED, t + 1, sw=14))
    LAB.append(lambda c: wobble_text(c, "WER HAT HIER ANGST?!", 540, 1730, 96 * eback(prog(u, 0.6, 0.9)), YEL, t, sw=16))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, pp + 0.2, 0.2)],
                cam=dict(z=1.15 - 0.15 * eo(prog(u, 0, d)), fx=560, fy=1080, rot=0.02 * math.sin(u * 25) * (u > pp + 0.2) * clamp(1.6 - u)))


def S1(t, u, d):
    """Mitternacht, Bett wackelt."""
    w, top, ui = [], [], []
    wk = F(1, 0.3)
    w.append(lambda c: kidroom(c, t, 1.0))
    sh = 1.0 if u > wk else 0.0
    p = bob(x=BEDX + 60, y=FLOOR - 300, s=0.55, sit=1.0 if u > wk + 0.4 else 0.0, rot=-1.45 if u < wk + 0.4 else 0.0,
            look=(math.sin(u * 8), -0.3), mouth="o" if u > wk else "line", ma=1.2, es=0.2 if u < wk else 1.7, brow=1.0 if u > wk else None)
    room_bob_bed(w, u, t, p, sh)
    ui.append(lambda c: [eyes_dark(c, BEDX - 120 + j * 200, FLOOR - 70, 1.0, t, 1.0 * (u > wk), j) for j in range(2)])
    # Uhr
    ui.append(lambda c: (c.new_path(), c.arc(880, 1180, 90, 0, 2 * math.pi), fill_out(c, WHITE, 8),
                         line(c, [(880, 1180), (880, 1110)], 10), line(c, [(880, 1180), (880, 1120)], 6),
                         text_out(c, "12", 880, 1125, 34, OUT, sw=2)))
    if u > wk:
        for j, (x, y) in enumerate(((180, 960), (640, 860), (420, 1090))):
            ui.append((lambda x_, y_, j_: (lambda c: wobble_text(c, "KLAPPER!", x_, y_, 70 * pop_in(u, wk + j_ * 0.35), WHITE, t + j_, sw=10)))(x, y, j))
    LAB.append(lambda c: text_out(c, "00:00 UHR", 540, 1730, 110 * pop_in(u, 0.05), MBLUE, sw=14) if u < wk else
               wobble_text(c, "WACKEL WACKEL!", 540, 1730, 120 * eback(prog(u, wk, wk + 0.25)), YEL, t, sw=16))
    return dict(world=w, top=top, ui=ui, post=[lambda c: vignette(c, (0, 0, 0.1), 0.5)],
                cam=dict(z=1.1, fx=480, fy=1100, rot=0.01 * math.sin(t * 40) * (u > wk)))


def S2(t, u, d):
    """Taschenlampe unters Bett – Monster schreit."""
    w, top, ui = [], [], []
    sc = F(2, 0.5)
    w.append(lambda c: kidroom(c, t, 1.0))
    w.append(lambda c: kbed(c, BEDX, 0.0, t, gap_dark=1.0))
    # Monster unterm Bett, sichtbar im Lichtkegel
    def mon(c):
        c.save(); c.rectangle(BEDX - 280, FLOOR - 150, 560, 150); c.clip()
        monster(c, BEDX - 40, FLOOR + 80, 0.62, t, PURPLE, 1, mouth="scream" if u > sc else "o", es=1.6 if u > sc else 1.0,
                shake=1.0 if u > sc else 0.0, look=(1, 0), arms=1.0 if u > sc else 0.0)
        c.restore()
    w.append(mon)
    on = clamp(prog(u, 0.3, 0.6))
    p = bob(x=720, y=FLOOR - 10, s=0.55, rot=-0.0, sit=0.6, look=(-1, 0.4), mouth="line" if u < sc else "o", ma=1.5, es=1.0 if u < sc else 1.8,
            brow=1.0 if u > sc else None, arm_l=-1.4, arm_r=-1.2, mirror=True)
    w.append(X(p))
    ui.append(lambda c: flashlight(c, 660, FLOOR - 90, math.pi + 0.08, on, 560, 0.22))
    if u < sc:
        ui.append(lambda c: [c.new_path() or c.rectangle(BEDX - 280, FLOOR - 150, 560, 150) or c.set_source_rgba(0, 0, 0.05, 0.55 * (1 - on)) or c.fill()])
    if u > sc:
        ui.append(lambda c: say(c, 330, 1170, ["AAAH!", "EIN KIND!"], pop_in(u, sc) * 0.95, tail=(0, 1), size=68, col=rgb("E8D8FF")))
    LAB.append(lambda c: text_out(c, "*KLICK*", 540, 1730, 120 * pop_in(u, 0.3), YEL, sw=14) if u < sc else
               wobble_text(c, "EIN MONSTER!", 540, 1730, 130 * eback(prog(u, sc, sc + 0.25)), PURPLE, t, sw=16))
    zq = eio(prog(u, 0.2, sc))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[2] + sc, 0.18)],
                cam=dict(z=lerp(1.0, 1.35, zq), fx=lerp(560, 420, zq), fy=lerp(1100, FLOOR - 200, zq), rot=0.02 * math.sin(u * 30) * (u > sc)))


def S3(t, u, d):
    """Fusel zittert wie Wackelpudding."""
    w, top, ui = [], [], []
    wp = F(3, 0.55)
    w.append(lambda c: kidroom(c, t, 0.85, lamp=1.0))
    w.append(lambda c: monster(c, 540, FLOOR + 40, 1.25, t, PURPLE, 1, mouth="wavy", es=1.4, shake=0.4, wob=1.0 if u > wp else 0.3, arms=0.2, look=(0.4 * math.sin(t * 3), 0)))

    def tag(c):
        k = max(0.001, pop_in(u, 0.3))
        c.save(); c.translate(540, 1560); c.rotate(-0.05); c.scale(k, k)
        rrect(c, -170, -60, 340, 110, 20); fill_out(c, WHITE, 7)
        text_out(c, "FUSEL", 0, 25, 70, PURPLE, sw=8)
        c.restore()
    ui.append(tag)
    if u > wp:
        def pudding(c):
            k = max(0.001, pop_in(u, wp))
            c.save(); c.translate(890, 1200); c.scale(k, k)
            c.new_path(); c.move_to(-90, 60); c.curve_to(-90, -80, 90, -80, 90, 60); c.close_path()
            fill_out(c, rgb("7BE07B"), 7)
            c.new_path(); c.save(); c.scale(120, 22); c.arc(0, 4, 1, 0, 2 * math.pi); c.restore(); fill_out(c, WHITE, 5)
            c.restore()
            text_out(c, "=", 770, 1220, 90 * k, WHITE, sw=8)
        ui.append(pudding)
    for sg in (-1, 1):
        ui.append((lambda sg_: (lambda c: [line(c, [(540 + sg_ * (260 + 30 * j), 1000 + j * 60), (540 + sg_ * (300 + 30 * j), 1030 + j * 60)], 8, WHITE) for j in range(3)]))(sg))
    LAB.append(lambda c: wobble_text(c, "ZITTER ZITTER", 540, 1730, 120 * eback(prog(u, 0.05, 0.3)), MBLUE, t, sw=16) if u < wp else
               wobble_text(c, "WACKELPUDDING!", 540, 1730, 115 * eback(prog(u, wp, wp + 0.25)), rgb("7BE07B"), t, sw=16))
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.0 + 0.08 * eio(prog(u, 0, d)), fx=540, fy=1100))


def S4(t, u, d):
    """Fusel weint, zeigt Gruselbuch über Kinder."""
    w, top, ui = [], [], []
    bk = F(4, 0.38)
    w.append(lambda c: kidroom(c, t, 0.85, lamp=1.0))
    w.append(lambda c: monster(c, 300, FLOOR + 40, 0.9, t, PURPLE, 1, mouth="cry", es=1.2, tears=1.0, shake=0.15, arms=0.5 if u > bk else 0.1, look=(1, -0.3)))
    p = bob(x=860, s=0.6, look=(-1, 0), mouth="o", ma=1.0, es=1.2, mirror=True, brow=-0.3)
    w.append(X(p))
    if u < bk:
        ui.append(lambda c: say(c, 360, 830, ["Bitte tu", "mir nichts!"], pop_in(u, 0.1) * 0.9, tail=(-0.2, 1), size=60, col=rgb("E8D8FF")))
    else:
        ui.append(lambda c: story_book(c, 580, 1060, 1.05, eback(prog(u, bk, bk + 0.4))))
    LAB.append(lambda c: wobble_text(c, "SCHLUCHZ!", 540, 1730, 130 * eback(prog(u, 0.05, 0.3)), TEAR, t, sw=16) if u < bk else
               wobble_text(c, "ÜBER KINDER?!", 540, 1730, 130 * eback(prog(u, bk, bk + 0.25)), RED, t, sw=16))
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.05, fx=lerp(520, 560, prog(u, 0, d)), fy=1080))


def S5(t, u, d):
    """Bob lacht, schenkt einen Keks."""
    w, top, ui = [], [], []
    kk = F(5, 0.55)
    w.append(lambda c: kidroom(c, t, 0.85, lamp=1.0))
    lau = u < kk
    p = bob(x=720, s=0.66, look=(-1, 0), mouth="grin", ma=1.3, happy=True, mirror=True, arm_l=-0.3, arm_r=1.6 if u > kk else 0.3,
            sy=1 + 0.04 * math.sin(t * 30) * lau, blush=0.3)
    w.append(X(p))
    take = prog(u, kk + 0.7, kk + 1.1)
    w.append(lambda c: monster(c, 300, FLOOR + 40, 0.85, t, PURPLE, 1, mouth="o" if take < 1 else "grin", es=1.3, arms=0.4 + 0.4 * take, look=(1, 0), blush=take))
    hx, hy = head_pos(p)
    if lau:
        ui.append(lambda c: [wobble_text(c, "HA", hx + 180 * math.cos(j * 2.1 + t), hy - 200 - 40 * j, 70 * pop_in(u, j * 0.25), YEL, t + j, sw=10) for j in range(3)])
    if u > kk:
        cx = lerp(560, 430, eio(take)); cy = lerp(1120, 1180, eio(take))
        ui.append(lambda c: cookie(c, cx, cy, eback(prog(u, kk, kk + 0.3)) * 0.9))
        ui.append(lambda c: sparkle(c, cx + 60, cy - 60, 22 * abs(math.sin(t * 5))))
        ui.append(lambda c: hearts_burst(c, t, ST[5] + kk + 1.1, 320, 900, 8))
    LAB.append(lambda c: wobble_text(c, "HAHAHA!", 540, 1730, 140 * eback(prog(u, 0.05, 0.3)), YEL, t, sw=16) if u < kk else
               wobble_text(c, "EIN KEKS!", 540, 1730, 140 * eback(prog(u, kk, kk + 0.25)), rgb("D9A05B"), t, sw=16))
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.05, fx=520, fy=1100))


def S6(t, u, d):
    """Strudel unter dem Bett -> Monsterstadt."""
    w, top, ui = [], [], []
    pl = F(6, 0.3); rv = F(6, 0.68)
    if u < rv:
        w.append(lambda c: kidroom(c, t, 0.9))
        w.append(lambda c: kbed(c, BEDX, 0.0, t))
        r = 40 + 360 * eo(prog(u, 0.0, pl))
        w.append(lambda c: portal(c, BEDX, FLOOR - 60, r, t, 1.0))
        q = ei(prog(u, pl, rv))
        p = bob(x=lerp(760, BEDX, q), y=lerp(FLOOR, FLOOR - 60, q), s=0.6 * (1 - 0.85 * q) + 0.01, center=q > 0, rot=q * 8, look=(-1, 0), mouth="o", ma=1.5, es=1.6,
                arm_l=-2.5, arm_r=-1.8, mirror=True)
        w.append(X(p))
        w.append(lambda c: monster(c, lerp(500, BEDX, q), FLOOR - 60 * q, 0.6 * (1 - 0.85 * q) + 0.01, t, PURPLE, 1, mouth="grin", arms=0.6, look=(1, 0), rot=q * 6))
        cam = dict(z=lerp(1.0, 1.8, ei(prog(u, pl, rv))), fx=lerp(560, BEDX, prog(u, 0, rv)), fy=lerp(1100, FLOOR - 60, prog(u, 0, rv)), rot=0.5 * ei(prog(u, pl, rv)))
    else:
        k = prog(u, rv, rv + 0.5)
        w.append(lambda c: cave_bg(c, t))
        p = bob(x=640, y=FLOOR + 40, s=0.6, look=(0, -0.4), mouth="o", ma=1.5, es=1.7, arm_l=-2.5, arm_r=2.5)
        w.append(X(p))
        w.append(lambda c: monster(c, 360, FLOOR + 40, 0.65, t, PURPLE, 1, mouth="grin", arms=1.0, look=(1, 0)))
        ui.append(lambda c: sparkle(c, 540, 700, 40 * abs(math.sin(t * 4))))
        cam = dict(z=lerp(1.4, 0.95, eo(k)), fx=540, fy=lerp(1300, 1060, eo(k)))
    LAB.append(lambda c: wobble_text(c, "WUUUSCH!", 540, 1730, 140 * eback(prog(u, pl, pl + 0.25)), MBLUE, t, sw=16) if u < rv else
               wobble_text(c, "MONSTERSTADT!", 540, 1730, 125 * eback(prog(u, rv, rv + 0.25)), MPINK, t, sw=16))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[6] + rv, 0.25, (0.8, 0.6, 1))], cam=cam)


def S7(t, u, d):
    """Monster springen in Mülltonnen."""
    w, top, ui = [], [], []
    ns = F(7, 0.35)
    w.append(lambda c: cave_bg(c, t))
    cans = [(170, MGREEN, 2), (430, MORANGE, 3), (690, MBLUE, 1), (940, MPINK, 2)]
    bx = lerp(-150, 560, eo(prog(u, 0.0, 1.4)))
    p = bob(x=bx, y=FLOOR + 140, s=0.5, look=(1, 0), mouth="smile" if u < ns else "o", ma=1.2, es=1.0 if u < ns else 1.5)
    if u < 1.4:
        walk(p, u, 12, 0.35)
    for j, (x, col, ey) in enumerate(cans):
        hop = prog(u, ns + j * 0.12, ns + j * 0.12 + 0.45)
        if hop < 1:
            # Monster springt in die Tonne
            def mm(c, x_=x, col_=col, ey_=ey, hop_=hop):
                yy = FLOOR - 30 - 350 * math.sin(math.pi * hop_) * (hop_ > 0) + 260 * hop_ ** 3
                monster(c, x_ + (1 - hop_) * 0 , yy, 0.42, t, col_, ey_, mouth="scream" if hop_ > 0 else "smile", es=1.4 if hop_ > 0 else 1.0, arms=1.0 if hop_ > 0 else 0.2, look=(0, 0))
            w.append(mm)
        lid = 0.0
        if hop >= 1:
            lid = 0.25 + 0.25 * max(0, math.sin(t * 5 + j)) if u > ns + 1.2 else eo(prog(u, ns + j * 0.12 + 0.45, ns + j * 0.12 + 0.6)) * 0.0
        w.append((lambda x_, col_, ey_, lid_: (lambda c: trash_can(c, x_, FLOOR - 20, 0.85, lid_, t, (col_, ey_))))(x, col, ey, lid))
    w.append(X(p))
    if u > ns:
        ui.append(lambda c: wobble_text(c, "*KNACKS*", 540, 820, 80 * pop_in(u, ns - 0.1), WHITE, t, sw=10))
        ui.append(lambda c: [wobble_text(c, "KLONG!", 170 + j * 260, 900 + (j % 2) * 80, 60 * pop_in(u, ns + j * 0.12 + 0.45), YEL, t + j, sw=8) for j in range(4)])
    LAB.append(lambda c: text_out(c, "SO VIELE MONSTER!", 540, 1730, 100 * pop_in(u, 0.05), MGREEN, sw=14) if u < ns else
               wobble_text(c, "AB IN DIE TONNE!", 540, 1730, 110 * eback(prog(u, ns, ns + 0.25)), YEL, t, sw=16))
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.0, fx=560, fy=lerp(1100, 1060, prog(u, 0, d))))


def S8(t, u, d):
    """Monsterkino: Horrorfilm über Kinder."""
    w, top, ui = [], [], []
    w.append(lambda c: cinema_bg(c, t, 1.0, kids_movie(t)))
    sc = clamp(prog(u, F(8, 0.6), F(8, 0.75)))
    w.append(lambda c: seat_row(c, 1250, t, [MGREEN, MORANGE, MBLUE, MPINK, rgb("F25F5C")], scared=sc * 0.6))
    w.append(lambda c: pop_bucket(c, 330, 1250, 0.7))
    w.append(lambda c: seat_row(c, 1500, t, [rgb("43AA8B"), PURPLE, MORANGE, MGREEN, MBLUE], scared=sc))
    LAB.append(lambda c: wobble_text(c, "MONSTERKINO", 540, 1730, 120 * eback(prog(u, 0.05, 0.3)), MPINK, t, sw=16) if u < F(8, 0.6) else
               wobble_text(c, "HORROR!", 540, 1730, 150 * eback(prog(u, F(8, 0.6), F(8, 0.6) + 0.25)), RED, t, sw=16))
    zq = eio(prog(u, 0, d))
    return dict(world=w, top=top, ui=ui, cam=dict(z=lerp(0.95, 1.1, zq), fx=540, fy=lerp(1000, 900, zq)))


def S9(t, u, d):
    """Bob kommt rein – alle kreischen, Popcorn fliegt."""
    w, top, ui = [], [], []
    kr = F(9, 0.35)
    w.append(lambda c: cinema_bg(c, t, 0.6, kids_movie(t)))
    # Tür-Lichtspalt rechts
    dk = clamp(prog(u, 0, 0.4))

    def door(c):
        c.new_path(); c.move_to(1000, 600); c.line_to(1000 - 300 * dk, 600); c.line_to(1000 - 300 * dk - 200, FLOOR + 300); c.line_to(1000, FLOOR + 300); c.close_path()
        c.set_source_rgba(1, 0.95, 0.7, 0.35 * dk); c.fill()
    w.append(door)
    p = bob(x=lerp(1150, 900, eo(prog(u, 0, 0.8))), y=1230, s=0.5, look=(-1, 0), mouth="smile" if u < kr else "o", ma=1.3, es=1.0 if u < kr else 1.6, mirror=True, arm_l=-0.2, arm_r=2.4 if u < kr else 0.2)
    j = 1.0 if u > kr else 0.0
    w.append(lambda c: seat_row(c, 1250, t, [MGREEN, MORANGE, MBLUE, MPINK, rgb("F25F5C")], scared=j, jump=j))
    w.append(X(p))
    w.append(lambda c: seat_row(c, 1500, t, [rgb("43AA8B"), PURPLE, MORANGE, MGREEN, MBLUE], scared=j, jump=j))
    if u > kr:
        ui.append(lambda c: popcorn(c, t, ST[9] + kr, 330, 1200, 40, 3, 600))
        ui.append(lambda c: popcorn(c, t, ST[9] + kr + 0.2, 760, 1400, 30, 6, 600))
        ui.append(lambda c: [wobble_text(c, "IIIEK!", 160 + k * 380, 1050 - (k % 2) * 120, 80 * pop_in(u, kr + k * 0.15), WHITE, t + k, sw=10) for k in range(3)])
    else:
        ui.append(lambda c: say(c, 700, 900, "Hallo!", pop_in(u, 0.3) * 0.8, tail=(0.5, 1), size=60))
    LAB.append(lambda c: wobble_text(c, "EIN KIND!!!", 540, 1730, 150 * eback(prog(u, kr, kr + 0.25)), RED, t, sw=18) if u > kr else None)
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[9] + kr, 0.2, (1, 0.95, 0.7))],
                cam=dict(z=1.0, fx=560, fy=1000, rot=0.02 * math.sin(u * 30) * (u > kr) * clamp(kr + 1.5 - u)))


def S10(t, u, d):
    """Fusel wird ausgelacht – 0 erschreckte Kinder."""
    w, top, ui = [], [], []
    nv = F(10, 0.5)
    w.append(lambda c: cave_bg(c, t, 0.7))
    w.append(lambda c: score_board(c, 760, 1120, 0.9, "0"))
    for j, (x, (col, ey)) in enumerate(zip((120, 960), CROWD[:2])):
        w.append((lambda x_, col_, ey_, j_: (lambda c: monster(c, x_, FLOOR + 60 - 25 * abs(math.sin(t * 10 + j_)), 0.48, t, col_, ey_, mouth="grin", arms=0.7, look=(1 if x_ < 500 else -1, 0))))(x, col, ey, j))
    w.append(lambda c: monster(c, 470, FLOOR + 80, 0.62, t, PURPLE, 1, mouth="cry", es=0.9, tears=clamp(prog(u, nv, nv + 0.5)), look=(0, 0.6), sy=0.92))
    ui.append(lambda c: [wobble_text(c, "HAHA!", 150 + k * 780, 1000 - 60 * k, 70 * pop_in(u, 0.2 + k * 0.2), YEL, t + k, sw=10) for k in range(2)])
    if u > nv:
        ui.append(lambda c: (c.new_path(), c.arc(760, 1150, 90 + 10 * math.sin(t * 6), 0, 2 * math.pi), c.set_source_rgb(*RED), c.set_line_width(12), c.stroke()))
    LAB.append(lambda c: text_out(c, "AUSGELACHT…", 540, 1730, 120 * pop_in(u, 0.05), TEAR, sw=14) if u < nv else
               wobble_text(c, "NOCH NIE!", 540, 1730, 150 * eback(prog(u, nv, nv + 0.25)), RED, t, sw=16))
    return dict(world=w, top=top, ui=ui, post=[lambda c: vignette(c, (0, 0, 0.15), 0.5 * prog(u, 0, d))],
                cam=dict(z=1.05 + 0.08 * eio(prog(u, 0, d)), fx=560, fy=1100))


def S11(t, u, d):
    """Bob hat eine Idee."""
    w, top, ui = [], [], []
    sp = F(11, 0.42)
    w.append(lambda c: cave_bg(c, t, 1.0))
    p = bob(x=720, s=0.62, look=(-1, -0.2), mouth="grin" if u > sp else "smile", ma=1.2, happy=u > sp, mirror=True,
            arm_l=-0.2, arm_r=2.6 if u < sp else 1.5, blush=0.2)
    w.append(X(p))
    w.append(lambda c: monster(c, 300, FLOOR + 40, 0.75, t, PURPLE, 1, mouth="o" if u > sp else "cry", es=1.3 if u > sp else 1.0, look=(1, -0.2), tears=0.4 * (1 - prog(u, 0, sp))))
    hx, hy = head_pos(p)
    ui.append(lambda c: bulb(c, hx, hy - 250, eback(prog(u, 0.1, 0.45)) * 0.9, t))
    if u > sp:
        ui.append(lambda c: say(c, 590, 820, ["Erschreck mich!", "Ich spiel mit!"], pop_in(u, sp) * 0.9, tail=(0.3, 1), size=60))
    LAB.append(lambda c: wobble_text(c, "IDEE!", 540, 1730, 160 * eback(prog(u, 0.1, 0.35)), YEL, t, sw=18) if u < sp else
               wobble_text(c, "DER PLAN!", 540, 1730, 140 * eback(prog(u, sp, sp + 0.25)), MGREEN, t, sw=16))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[11] + 0.15, 0.15, (1, 1, 0.7))], cam=dict(z=1.05, fx=540, fy=1080))


def S12(t, u, d):
    """Zurück im Zimmer: Fusel springt hervor – 'Buh?'"""
    w, top, ui = [], [], []
    jp = F(12, 0.35); bu = F(12, 0.78)
    w.append(lambda c: kidroom(c, t, 0.7, lamp=0.6))
    w.append(lambda c: kbed(c, BEDX, 0.0, t))
    p = bob(x=780, s=0.62, look=(-1, 0.2), mouth="line", ma=1.0, mirror=True, arm_l=-0.2, arm_r=0.2, brow=0.6 if u > bu else None)
    w.append(X(p))
    q = prog(u, jp, jp + 0.5)
    my = FLOOR + 320 - 360 * math.sin(math.pi * min(q, 0.5)) if q < 0.5 else FLOOR + 40 - 0 * q
    ui.append(lambda c: monster(c, lerp(BEDX, 470, eo(q)), my, 0.8, t, PURPLE, 1, mouth="o" if u > bu else "grin", es=1.0, arms=1.0 if q > 0 else 0.0, look=(1, 0),
                                blush=0.6 if u > bu else 0.0))
    if u > bu:
        ui.append(lambda c: say(c, 360, 960, "Buh?", pop_in(u, bu) * 0.8, tail=(0.1, 1), size=56, col=rgb("E8D8FF")))
        ui.append(lambda c: text_out(c, ".", 900, 950, 60 * pop_in(u, bu + 0.5), WHITE, sw=6))
    LAB.append(lambda c: text_out(c, "JETZT!", 540, 1730, 130 * pop_in(u, jp), PURPLE, sw=16) if u < bu else
               text_out(c, "…buh?", 540, 1730, 90 * pop_in(u, bu), GREY, sw=10))
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.05 + 0.1 * eio(prog(u, bu, d)), fx=560, fy=1100))


def S13(t, u, d):
    """Bob schreit, das Haus wackelt."""
    w, top, ui = [], [], []
    sc = F(13, 0.12); out = F(13, 0.5)
    if u < out:
        w.append(lambda c: kidroom(c, t, 0.7, lamp=0.6))
        p = bob(x=640, s=0.75, look=(0, -0.3), mouth="o", ma=2.0 * (u > sc) + 0.8, es=1.8, brow=1.0, arm_l=-2.7, arm_r=2.7, sy=1 + 0.05 * math.sin(t * 50))
        w.append(X(p))
        hx, hy = head_pos(p)
        w.append(lambda c: monster(c, 280, FLOOR + 40, 0.7, t, PURPLE, 1, mouth="grin", es=1.3, arms=1.0, look=(1, -0.3)))
        ui.append(lambda c: [(c.new_path(), c.arc(hx, hy + 60, 120 + ((t * 2 + k / 3) % 1) * 500, -0.9, 0.9), c.set_source_rgba(1, 1, 1, 0.8 * (1 - (t * 2 + k / 3) % 1)), c.set_line_width(14), c.stroke()) for k in range(3)])
        cam = dict(z=1.2, fx=600, fy=1000, rot=0.02 * math.sin(t * 50))
    else:
        w.append(lambda c: house_ext(c, t, 1.0))
        ui.append(lambda c: wobble_text(c, "AAAAAAHHH!", 540, 820, 120 * pop_in(u, out), WHITE, t, sw=14))
        cam = dict(z=lerp(1.2, 0.95, eo(prog(u, out, out + 0.6))), fx=540, fy=1100, rot=0.015 * math.sin(t * 50))
    LAB.append(lambda c: wobble_text(c, "AAAAH!!!", 540, 1730, 170 * eback(prog(u, sc, sc + 0.25)), RED, t, sw=18) if u < out else
               wobble_text(c, "WACKEL!", 540, 1730, 160 * eback(prog(u, out, out + 0.25)), YEL, t, sw=18))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[13] + out, 0.15)], cam=cam)


def S14(t, u, d):
    """Monsterstadt jubelt, Goldmedaille."""
    w, top, ui = [], [], []
    md = F(14, 0.55)
    w.append(lambda c: cave_bg(c, t, 1.0))
    w.append(lambda c: podium(c, 540, FLOOR + 60))
    w.append(lambda c: monster(c, 540, FLOOR - 140 - 30 * abs(math.sin(t * 6)), 0.62, t, PURPLE, 1, mouth="grin", arms=1.0, look=(0, -0.3), blush=0.5))
    for j, (x, (col, ey)) in enumerate(zip((90, 300, 780, 990), CROWD[:4])):
        w.append((lambda x_, col_, ey_, j_: (lambda c: monster(c, x_, FLOOR + 240 - 50 * abs(math.sin(t * 8 + j_)), 0.42, t, col_, ey_, mouth="grin", arms=1.0, look=(0, -0.4))))(x, col, ey, j))
    ui.append(lambda c: medal(c, 540, FLOOR - 230 - 30 * abs(math.sin(t * 6)), eback(prog(u, md, md + 0.4)) * 0.9, t))
    ui.append(lambda c: confetti(c, t, ST[14] + 0.1))
    if u > md:
        ui.append(lambda c: [sparkle(c, 540 + 120 * math.cos(t * 3 + k * 2.1), FLOOR - 230 + 120 * math.sin(t * 3 + k * 2.1), 24) for k in range(3)])
    LAB.append(lambda c: wobble_text(c, "JUBEL!", 540, 1730, 150 * eback(prog(u, 0.05, 0.3)), MGREEN, t, sw=16) if u < md else
               wobble_text(c, "HELD FUSEL!", 540, 1730, 140 * eback(prog(u, md, md + 0.25)), GOLD, t, sw=16))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[14] + md, 0.15, (1, 0.95, 0.6))],
                cam=dict(z=1.0 + 0.1 * eio(prog(u, md, d)), fx=540, fy=lerp(1100, 1000, prog(u, md, d))))


def S15(t, u, d):
    """Nachts: Gekicher unter dem Bett."""
    w, top, ui = [], [], []
    gk = F(15, 0.7)
    w.append(lambda c: kidroom(c, t, 1.0))
    p = bob(x=BEDX + 60, y=FLOOR - 300, s=0.55, rot=-1.45 if u < gk else 0.0, sit=0.0 if u < gk else 1.0, look=(0, 0.5),
            mouth="line" if u < gk else "o", ma=1.0, es=0.2 if u < gk - 0.6 else 1.6, brow=1.0 if u > gk else None)
    room_bob_bed(w, u, t, p, 0.0)
    ui.append(lambda c: [eyes_dark(c, BEDX - 200 + j * 90, FLOOR - 60 - (j % 2) * 40, 0.8, t, clamp(prog(u, gk - 0.8 + j * 0.1, gk)), j) for j in range(6)])
    if u < gk - 0.6:
        ui.append(lambda c: [text_out(c, "z", 520 + 40 * k, 1000 - 70 * k - 20 * math.sin(t * 2 + k), 50 + 15 * k, WHITE, a=0.8, sw=5) for k in range(3)])
    if u > gk - 0.3:
        ui.append(lambda c: [wobble_text(c, "hihi", 120 + k * 230, 1180 - (k % 2) * 90, 58 * pop_in(u, gk - 0.3 + k * 0.2), MPINK, t + k, sw=8) for k in range(4)])
    LAB.append(lambda c: text_out(c, "SPÄTER…", 540, 1730, 110 * pop_in(u, 0.05), MBLUE, sw=14) if u < gk else
               wobble_text(c, "KICHER?!", 540, 1730, 140 * eback(prog(u, gk, gk + 0.25)), MPINK, t, sw=16))
    return dict(world=w, top=top, ui=ui, post=[lambda c: vignette(c, (0, 0, 0.1), 0.55)],
                cam=dict(z=1.1 + 0.15 * eio(prog(u, 0, d)), fx=lerp(480, 380, prog(u, 0, d)), fy=1150))


def S16(t, u, d):
    """Twist: Die ganze Monsterstadt wohnt jetzt unter Bobs Bett."""
    w, top, ui = [], [], []
    rv = F(16, 0.15); wv = F(16, 0.6)
    w.append(lambda c: kidroom(c, t, 0.9, lamp=0.4))

    def under(c):
        c.save(); c.rectangle(-200, FLOOR - 230, 1500, 260); c.clip()
        c.set_source_rgb(*rgb("2B1E47")); c.paint()
        r = random.Random(11)
        k = eo(prog(u, rv, rv + 0.6))
        for j in range(11):
            col, ey = CROWD[j % len(CROWD)]
            x = -80 + j * 120 + r.uniform(-20, 20)
            monster(c, x, FLOOR + 130 - 120 * k + r.uniform(-20, 20), 0.48, t, col, ey, mouth="grin", arms=1.0 if u > wv else 0.0,
                    look=(0.6, -0.3), es=1.0)
        # Fusel vorne mit Medaille
        monster(c, 540, FLOOR + 140 - 130 * k, 0.6, t, PURPLE, 1, mouth="grin", arms=1.0 if u > wv else 0.3, look=(0.5, -0.4), blush=0.5)
        medal(c, 540, FLOOR - 70 - 130 * k + 140, 0.45, t)
        c.restore()
    # Bett ohne Füße/Spalt: Bett hochgestellt-Ansicht -> Unterseite = Bühne über ganzer Breite
    w.append(under)
    w.append(lambda c: (rrect(c, -200, FLOOR - 300, 1500, 90, 10), fill_out(c, rgb("5B8FD9"), 8),
                        rrect(c, -200, FLOOR - 360, 1500, 70, 30), fill_out(c, WHITE, 7)))
    # Schild
    ui.append(lambda c: (c.save(), c.translate(860, 1030), c.rotate(0.06), c.scale(pop_in(u, wv) + 0.001, pop_in(u, wv) + 0.001),
                         rrect(c, -190, -60, 380, 120, 16), fill_out(c, rgb("FFE08A"), 7), text_out(c, "NEUES ZUHAUSE", 0, 15, 44, OUT, sw=2), c.restore()))
    p = bob(x=230, y=FLOOR - 330, s=0.5, sit=1.0, look=(0.3, 1), mouth="o" if u < wv else "grin", ma=1.6, es=1.7 if u < wv else 1.0, happy=u > wv + 0.5,
            arm_l=-2.5 if u < wv else -0.4, arm_r=2.5 if u < wv else 2.4, blush=0.4 * (u > wv))
    w.append(X(p))
    if u > wv:
        ui.append(lambda c: hearts_burst(c, t, ST[16] + wv, 540, FLOOR - 200, 12, spread=500))
    LAB.append(lambda c: wobble_text(c, "WAAAS?!", 540, 1730, 160 * eback(prog(u, rv, rv + 0.25)), YEL, t, sw=18) if u < wv else
               wobble_text(c, "EINGEZOGEN!", 540, 1730, 140 * eback(prog(u, wv, wv + 0.25)), MPINK, t, sw=16))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[16] + rv, 0.15)],
                cam=dict(z=lerp(1.2, 1.0, eo(prog(u, 0, d))), fx=540, fy=lerp(1250, 1150, prog(u, 0, d))))


def S17(t, u, d):
    w, top, ui = [], [], []
    schreib = F(17, 0.55)
    folge = F(17, 0.85)
    w.append(lambda c: kidroom(c, t, 1.0))
    kq = prog(u, 0, 0.3)

    def endcard(c):
        c.set_source_rgba(0.04, 0.04, 0.12, 0.75 * kq); c.paint()
        s1 = max(0.001, eback(prog(u, 0.05, 0.35)))
        text_out(c, "Hättest du Angst vor", 540, 470, 64 * s1, WHITE)
        text_out(c, "einem Monster", 540, 560, 64 * s1, WHITE)
        text_out(c, "UNTERM BETT?", 540, 690, 104 * s1, MPINK, sw=18)
        s2 = max(0.001, eback(prog(u, 0.4, 0.7)))
        p = bob(x=720, y=1170, s=0.5 * s2, look=(-1, -0.2), mouth="grin", ma=1.2, happy=True, arm_l=-2.0, arm_r=2.0, blush=0.4)
        draw_bob(c, p)
        monster(c, 380, 1170, 0.6 * s2, t, PURPLE, 1, mouth="grin", arms=1.0, look=(1, -0.2), blush=0.5)
        s3 = max(0.001, eback(prog(u, schreib, schreib + 0.3)))
        text_out(c, "Schreib's in die Kommentare!", 540, 1290, 56 * s3, YEL)
        s4 = max(0.001, eback(prog(u, folge, folge + 0.3)))
        pul = 1 + 0.06 * math.sin(max(0, u - folge - 0.3) * 8)
        c.save(); c.translate(540, 1440); c.scale(s4 * pul, s4 * pul)
        rrect(c, -330, -75, 660, 150, 75); fill_out(c, RED, 8)
        c.restore()
        text_out(c, "+ Folge Bob", 540, 1465, 72 * s4 * pul, WHITE, sw=10)
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.0), post=[endcard])


FNS = [S0, S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16, S17]
IMPACTS += [(0.55, 0.5), (FA(1, 0.3), 0.3), (FA(2, 0.5), 0.5), (FA(6, 0.68), 0.4), (FA(7, 0.35), 0.3), (FA(9, 0.35), 0.6),
            (FA(13, 0.12), 0.6), (FA(13, 0.5), 0.6), (FA(14, 0.55), 0.3), (FA(16, 0.15), 0.4)]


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
        os.makedirs("stills29", exist_ok=True)
        for ts in sys.argv[2:]:
            render_png(float(ts), f"stills29/f_{float(ts):05.2f}.png")
    elif sys.argv[1] == "st":
        print(ST, DUR)
    else:
        render_range(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
