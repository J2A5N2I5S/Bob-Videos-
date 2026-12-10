#!/usr/bin/env python3
"""Was wäre, wenn jeder deiner Wünsche wahr wird – aber immer falsch herum? (>60 s)

Neu: magische Wunschkerze mit Gesicht (schwebender Begleiter), Geburtstagsparty mit Girlande, Luftballons und Torte,
platzendes Sparschwein mit nach oben fliegenden Münzen, Gedankenblase mit Mini-Strand, Sommerstrand der zufriert
(Eis-Meer mit Rissen, verschneite Palme mit Eiszapfen, Schneesturm), Schwimmring, Fitnessstudio mit Hantelregal,
Feder + Hamster, Kevins Handy mit REC, Regenbank unter Laterne, Brunnenplatz mit Wasserfontänen, Glühbirnen-Idee,
Kätzchen im Baum + Schwebe-Pfad, umgestülpte Hosentaschen mit Motte, Münzregen + Goldhaufen, Nacht-Flüsterkerze."""
import sys, os, math, random, subprocess
import cairo
import bob as B
from bob import (W, H, FPS, FLOOR, rgb, clamp, lerp, prog, eo, ei, eio, eback, bob, walk, draw_bob,
                 sparkle, heart, text_out, rrect, fill_out, line, background, head_pos, hearts_burst,
                 star, coin, OUT, WHITE, YEL, GOLD, GOLD2, GREEN, GREY, RED, BLUE, PINK, TEAR, SKIN, FONT)
from bob9 import confetti
from bob12 import vignette, LENA, TOM, ALI, KEV
from bob13 import flash, MIA, snow
from bob14 import say, pop_in, wobble_text, cat
from bob15 import hamster
from bob24 import sky, ground, balloon
from bob25 import lerp_c
from bob29 import bulb

try:
    from vo33_segments import SEGS
except Exception:
    SEGS = [(i * 4.6, i * 4.6 + 4.4) for i in range(18)]

PADS = [0.5] * 17 + [1.8]
PADS[0] = 0.4; PADS[3] = 0.7; PADS[5] = 0.6; PADS[7] = 0.7; PADS[9] = 0.7; PADS[10] = 0.6; PADS[12] = 0.4
PADS[13] = 0.7; PADS[15] = 0.8; PADS[16] = 1.2
VO_DELAY = 0.05
ST = [0.0]
for (a, b), pd in zip(SEGS, PADS):
    ST.append(round(ST[-1] + (b - a) + pd, 2))
DUR = ST[-1]


def V(i, vt):
    return VO_DELAY + vt - SEGS[i][0]


def VA(i, vt):
    return ST[i] + V(i, vt)


def FA(i, f):
    return ST[i] + VO_DELAY + f * (SEGS[i][1] - SEGS[i][0])


WOOD = rgb("8B5A3C"); WOOD2 = rgb("6B4226"); ICE = rgb("BFEFFF"); ICE2 = rgb("8FD3F0"); SAND = rgb("F3D9A4")
SEA = rgb("2E9BE0"); LEAF = rgb("3FA35A"); PIG = rgb("FF9EC4"); NIGHT = rgb("141A3A"); ORANGE = rgb("FF8A1F")
PROD = [rgb("E9565F"), rgb("4A90E2"), rgb("3DDC84"), rgb("FFC93C"), rgb("B05CFF"), rgb("FF8A1F")]


def X(p):
    return lambda c: draw_bob(c, p)


def lena(**kw):
    d = dict(body=LENA, bow=True); d.update(kw); return bob(**d)


def kev(**kw):
    d = dict(body=KEV, cap=True, euro=True); d.update(kw); return bob(**d)


def body_y(p, f=0.0):
    """Weltkoordinate y auf dem Körper (f=-1 Brust oben, 0 Mitte, 1 Hüfte)."""
    return p["y"] - (240 - p["sit"] * 110) * p["s"] + f * 120 * p["s"]


# ------------------------------------------------------------------ Wunschkerze
def magic_candle(c, x, y, s, t, flare=0.0, face=True, mood="smile", a=1.0, talk=0.0, flick=0.0):
    """Goldene Kerze mit Gesicht. (x, y) = Unterkante."""
    if s <= 0.01 or a <= 0.01:
        return
    c.save(); c.translate(x, y); c.scale(s, s)
    # Glow
    gr = 260 + 80 * flare + 20 * math.sin(t * 9)
    g = cairo.RadialGradient(0, -330, 10, 0, -330, gr)
    g.add_color_stop_rgba(0, 1, 0.9, 0.4, 0.75 * a); g.add_color_stop_rgba(1, 1, 0.8, 0.2, 0)
    c.set_source(g); c.arc(0, -330, gr, 0, 2 * math.pi); c.fill()
    # Körper
    rrect(c, -70, -250, 140, 250, 26); fill_out(c, GOLD, 8)
    c.save(); rrect(c, -70, -250, 140, 250, 26); c.clip()
    for k in range(5):
        line(c, [(-90, -230 + k * 60), (90, -280 + k * 60)], 16, rgb("FFE38A"), 0.8)
    c.restore()
    rrect(c, -70, -250, 140, 250, 26); c.set_source_rgba(*OUT, a); c.set_line_width(8); c.stroke()
    # Wachstropfen
    c.new_path(); c.move_to(-70, -225); c.curve_to(-70, -170, -40, -170, -40, -225); c.close_path(); c.set_source_rgb(*rgb("FFF2C2")); c.fill()
    line(c, [(0, -250), (0, -290)], 7, OUT)
    # Flamme
    fl = 1 + 0.12 * math.sin(t * 17) + 0.6 * flare - 0.5 * flick * (0.5 + 0.5 * math.sin(t * 40))
    sway = 10 * math.sin(t * 7) + 30 * flick * math.sin(t * 23)
    c.save(); c.translate(0, -290); c.scale(fl * 0.9 + 0.1, fl)
    for col, k in ((rgb("FF7A1F"), 1.0), (YEL, 0.62), (WHITE, 0.3)):
        c.new_path(); c.move_to(0, 0); c.curve_to(-55 * k, -20 * k, -40 * k, -90 * k, sway * k, -150 * k)
        c.curve_to(40 * k, -90 * k, 55 * k, -20 * k, 0, 0); c.close_path(); c.set_source_rgba(*col, a); c.fill()
    c.restore()
    if face:
        for ex in (-28, 28):
            c.new_path(); c.arc(ex, -165, 15, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
            c.new_path(); c.arc(ex - 5, -170, 5, 0, 2 * math.pi); c.set_source_rgb(1, 1, 1); c.fill()
        if mood == "smile" and talk <= 0:
            c.new_path(); c.arc(0, -130, 24, 0.2, math.pi - 0.2); c.set_source_rgb(*OUT); c.set_line_width(6); c.stroke()
        elif mood == "sly":
            c.new_path(); c.arc(8, -132, 22, 0.1, math.pi - 0.8); c.set_source_rgb(*OUT); c.set_line_width(6); c.stroke()
            line(c, [(-48, -195), (-12, -188)], 6); line(c, [(12, -188), (48, -195)], 6)
        else:
            op = 10 + 12 * abs(math.sin(t * 14)) * max(talk, 0.3)
            c.new_path(); c.save(); c.translate(0, -125); c.scale(1, op / 18); c.arc(0, 0, 18, 0, 2 * math.pi); c.restore()
            c.set_source_rgb(*OUT); c.fill()
        c.new_path(); c.arc(-48, -138, 11, 0, 2 * math.pi); c.set_source_rgba(1, 0.5, 0.5, 0.5); c.fill()
        c.new_path(); c.arc(48, -138, 11, 0, 2 * math.pi); c.set_source_rgba(1, 0.5, 0.5, 0.5); c.fill()
    c.restore()


def float_candle(c, x, y, s, t, **kw):
    magic_candle(c, x, y + 18 * math.sin(t * 2.5), s, t, **kw)
    for k in range(3):
        ph = (t * 0.8 + k / 3) % 1
        sparkle(c, x + 70 * s * math.sin(k * 2 + t), y - 60 * s - ph * 200 * s, 16 * (1 - ph), 1 - ph)


def magic_burst(c, t, t0, x, y, n=14, col=YEL, dur=1.2):
    d = t - t0
    if d < 0 or d > dur:
        return
    r = random.Random(13)
    for k in range(n):
        an = k / n * 2 * math.pi + r.uniform(-0.2, 0.2)
        rr = eo(d / dur) * r.uniform(200, 380)
        star(c, x + math.cos(an) * rr, y + math.sin(an) * rr, 26 * (1 - d / dur) + 4, d * 6, col, 1 - d / dur)


def flip_text(c, txt, x, y, size, col, ang, sw=14):
    c.save(); c.translate(x, y); c.rotate(ang); text_out(c, txt, 0, size * 0.35, size, col, sw=sw); c.restore()


# ------------------------------------------------------------------ Party
def party_bg(c, t):
    c.new_path(); c.rectangle(-700, -700, W + 1400, H + 1400); c.set_source_rgb(*rgb("E9D7FF")); c.fill()
    for i in range(-8, 20):
        c.rectangle(i * 110, -700, 55, FLOOR + 700); c.set_source_rgba(1, 1, 1, 0.25); c.fill()
    # Girlande
    for row, (y0, amp) in enumerate(((560, 70), (720, 50))):
        pts = [(x, y0 + amp * math.sin((x + 60) / 1200 * math.pi * 2)) for x in range(-200, 1300, 40)]
        line(c, pts, 5, OUT)
        for k in range(0, len(pts) - 2, 3):
            x0, y_ = pts[k]
            c.new_path(); c.move_to(x0, y_); c.line_to(x0 + 70, y_ + 3); c.line_to(x0 + 35, y_ + 75); c.close_path(); fill_out(c, PROD[(k // 3 + row) % 6], 4)
    # Banner
    rrect(c, 60, 840, 470, 100, 20); fill_out(c, WHITE, 8)
    text_out(c, "ALLES GUTE, BOB!", 295, 908, 46, RED, sw=1)
    for k, (bx, by, col) in enumerate(((90, 1040, RED), (180, 980, BLUE), (960, 1000, GREEN), (1040, 1070, YEL))):
        balloon(c, bx, by, 0.9, col, t, k)
    ground(c, rgb("C98F5E"))
    for x in range(-700, W + 700, 160):
        line(c, [(x, FLOOR), (x - 120, H + 300)], 4, rgb("A87148"), 0.6)


def table(c, x0=-300, x1=1400, top=1270):
    rrect(c, x0, top, x1 - x0, 50, 10); fill_out(c, rgb("FFFFFF"), 8)
    c.save(); c.rectangle(x0, top + 45, x1 - x0, 200); c.clip()
    for k in range(int((x1 - x0) / 80) + 1):
        c.new_path(); c.arc(x0 + k * 80 + 40, top + 45, 40, 0, math.pi); c.set_source_rgb(*rgb("FFC2DA")); c.fill()
    c.restore()
    rrect(c, x0 + 40, top + 50, x1 - x0 - 80, FLOOR - top - 50, 0); c.set_source_rgba(1, 0.75, 0.85, 0.6); c.fill()


def cake(c, x, top=1270, s=1.0):
    c.save(); c.translate(x, top); c.scale(s, s)
    rrect(c, -190, -150, 380, 150, 24); fill_out(c, rgb("FF8FB8"), 8)
    rrect(c, -140, -260, 280, 120, 22); fill_out(c, rgb("FFF3E0"), 8)
    c.new_path(); c.move_to(-140, -230)
    for k in range(8):
        xx = -140 + k * 35
        c.curve_to(xx + 5, -190, xx + 30, -190, xx + 35, -230)
    c.line_to(140, -260); c.line_to(-140, -260); c.close_path(); c.set_source_rgb(*rgb("C0392B")); c.fill()
    for k in range(9):
        c.new_path(); c.arc(-160 + k * 40, -80 + 15 * (k % 2), 9, 0, 2 * math.pi); c.set_source_rgb(*PROD[k % 6]); c.fill()
    c.restore()


def piggy(c, x, y, s=1.0, shake=0.0, t=0.0):
    c.save(); c.translate(x + 8 * math.sin(t * 60) * shake, y); c.scale(s, s)
    for lx in (-60, -20, 25, 65):
        rrect(c, lx - 14, -40, 28, 50, 8); fill_out(c, PIG, 6)
    c.new_path(); c.save(); c.translate(0, -110); c.scale(1.35, 1); c.arc(0, 0, 100, 0, 2 * math.pi); c.restore(); fill_out(c, PIG, 8)
    c.new_path(); c.move_to(-60, -195); c.line_to(-30, -250); c.line_to(-10, -200); c.close_path(); fill_out(c, PIG, 6)
    c.new_path(); c.save(); c.translate(125, -110); c.scale(0.7, 1); c.arc(0, 0, 40, 0, 2 * math.pi); c.restore(); fill_out(c, rgb("FF7FAF"), 6)
    for nx in (115, 135):
        c.new_path(); c.arc(nx, -110, 7, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
    c.new_path(); c.arc(70, -140, 10, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
    rrect(c, -30, -212, 60, 12, 6); c.set_source_rgb(*OUT); c.fill()
    line(c, [(-135, -120), (-165, -140), (-150, -100)], 6)
    c.restore()


def pig_shards(c, t, t0, x, y):
    d = t - t0
    if d < 0 or d > 1.6:
        return
    r = random.Random(9)
    for k in range(10):
        vx = r.uniform(-700, 700); vy = r.uniform(-900, -300)
        px = x + vx * d; py = min(FLOOR - 220, y + vy * d + 1900 * d * d)
        c.save(); c.translate(px, py); c.rotate(d * r.uniform(-9, 9))
        c.new_path(); c.move_to(-30, -20); c.line_to(35, -10); c.line_to(5, 30); c.close_path(); fill_out(c, PIG, 5)
        c.restore()


def coins_up(c, t, t0, x, y, n=26):
    d = t - t0
    if d < 0:
        return
    r = random.Random(4)
    for k in range(n):
        dl = k * 0.035
        dd = d - dl
        if dd < 0:
            continue
        vx = r.uniform(-500, 500); vy = r.uniform(-700, -350)
        px = x + vx * dd * 0.7 + 30 * math.sin(dd * 5 + k); py = y + vy * dd - 900 * dd * dd
        if py < -900:
            continue
        coin(c, px, py, r.uniform(22, 34), dd * 9 + k)


def thought(c, x, y, sc, t, fn, w=440, h=300, tail=(-1, 1)):
    if sc <= 0.01:
        return
    c.save(); c.translate(x, y); c.scale(sc, sc)
    for k, rr in enumerate((18, 28)):
        c.new_path(); c.arc(tail[0] * (w / 2 - 20 - k * 40) * 0.9, h / 2 + 90 - k * 45, rr, 0, 2 * math.pi); fill_out(c, WHITE, 6)
    c.new_path()
    for k in range(10):
        an = k / 10 * 2 * math.pi
        c.arc(math.cos(an) * w / 2 * 0.86, math.sin(an) * h / 2 * 0.82, 70, 0, 2 * math.pi)
    c.set_source_rgb(*OUT); c.set_line_width(14); c.stroke_preserve(); c.set_source_rgb(1, 1, 1); c.fill()
    c.new_path(); c.save(); c.scale(w / 2, h / 2); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); c.set_source_rgb(1, 1, 1); c.fill()
    c.save(); c.rectangle(-w / 2 + 10, -h / 2 + 10, w - 20, h - 20); c.clip(); fn(c); c.restore()
    c.restore()


def mini_beach(c):
    rrect(c, -200, -140, 400, 280, 30); c.set_source_rgb(*rgb("9FDCFF")); c.fill()
    c.new_path(); c.arc(110, -70, 40, 0, 2 * math.pi); c.set_source_rgb(*YEL); c.fill()
    c.rectangle(-200, 20, 400, 50); c.set_source_rgb(*SEA); c.fill()
    c.rectangle(-200, 65, 400, 80); c.set_source_rgb(*SAND); c.fill()
    line(c, [(-90, 90), (-60, -40)], 7, OUT)
    c.new_path(); c.move_to(-150, -20); c.curve_to(-120, -90, 20, -90, 30, -50); c.close_path(); fill_out(c, RED, 5)


# ------------------------------------------------------------------ Strand (friert zu)
def beach_bg(c, t, frz=0.0, storm=0.0):
    sky(c, lerp_c(rgb("5CC4FF"), rgb("8A9BB0"), frz), lerp_c(rgb("D8F3FF"), rgb("D4DCE6"), frz))
    sa = 1 - frz
    if sa > 0.01:
        c.new_path(); c.arc(850, 420, 110, 0, 2 * math.pi); c.set_source_rgba(*YEL, sa); c.fill()
        for k in range(10):
            an = k * math.pi / 5 + t * 0.4
            line(c, [(850 + math.cos(an) * 140, 420 + math.sin(an) * 140), (850 + math.cos(an) * 190, 420 + math.sin(an) * 190)], 10, YEL, sa)
    # Meer
    seay = 1060
    c.new_path(); c.rectangle(-700, seay, W + 1400, FLOOR - seay + 10); c.set_source_rgb(*lerp_c(SEA, ICE, frz)); c.fill()
    if frz < 1:
        for k in range(5):
            yy = seay + 40 + k * 75
            pts = [(x, yy + 14 * math.sin(x / 60 + t * 3 + k) * (1 - frz)) for x in range(-200, 1300, 30)]
            line(c, pts, 6, WHITE, 0.6 * (1 - frz))
    if frz > 0.3:
        r = random.Random(2)
        for k in range(9):
            x0 = r.uniform(-50, 1100); y0 = r.uniform(seay + 30, FLOOR - 60)
            pts = [(x0, y0)]
            for j in range(3):
                pts.append((pts[-1][0] + r.uniform(30, 90), pts[-1][1] + r.uniform(-25, 25)))
            line(c, pts, 4, ICE2, (frz - 0.3) / 0.7)
    line(c, [(-700, seay), (W + 700, seay)], 6)
    # Sand mit Schnee
    ground(c, lerp_c(SAND, rgb("F4F8FC"), frz))
    # Palme
    px = 140
    c.new_path(); c.move_to(px - 30, FLOOR); c.curve_to(px - 20, FLOOR - 300, px + 40, FLOOR - 600, px + 80, FLOOR - 820)
    c.line_to(px + 120, FLOOR - 810); c.curve_to(px + 80, FLOOR - 590, px + 30, FLOOR - 300, px + 40, FLOOR); c.close_path(); fill_out(c, WOOD, 8)
    for k in range(5):
        an = -2.6 + k * 0.55 + 0.05 * math.sin(t * 2 + k) * (1 - frz) + 0.15 * storm * math.sin(t * 9 + k)
        tx, ty = px + 100, FLOOR - 820
        ex, ey = tx + math.cos(an) * 300, ty + math.sin(an) * 170 + 120
        c.new_path(); c.move_to(tx, ty); c.curve_to(tx + math.cos(an) * 150, ty - 90, ex, ey - 80, ex, ey)
        c.curve_to(ex - 20, ey - 30, tx + math.cos(an) * 120, ty - 20, tx, ty); c.close_path()
        fill_out(c, lerp_c(LEAF, rgb("CDE7D6"), frz * 0.8), 7)
        if frz > 0.5:
            for j in range(2):
                ix = tx + (ex - tx) * (0.5 + 0.3 * j); iy = ty + (ey - ty) * (0.5 + 0.3 * j) - 30
                c.new_path(); c.move_to(ix - 10, iy); c.line_to(ix + 10, iy); c.line_to(ix, iy + 50 * (frz - 0.5) * 2); c.close_path(); fill_out(c, ICE, 3)
    # Sonnenschirm
    ux = 980
    line(c, [(ux, FLOOR + 40), (ux - 20, FLOOR - 380)], 10, OUT)
    c.save(); c.translate(ux - 20, FLOOR - 380); c.rotate(0.1 + 0.5 * storm * (0.6 + 0.4 * math.sin(t * 6)))
    c.new_path(); c.move_to(-200, 40); c.curve_to(-160, -120, 160, -120, 200, 40); c.close_path(); fill_out(c, RED, 8)
    for k in (-1, 1):
        c.new_path(); c.move_to(k * 70, 0); c.curve_to(k * 60, -70, k * 20, -90, 0, -95); c.set_source_rgb(1, 1, 1); c.set_line_width(22); c.stroke()
    if frz > 0.4:
        c.new_path(); c.move_to(-170, -10); c.curve_to(-120, -110, 120, -110, 170, -10); c.curve_to(100, -60, -100, -60, -170, -10)
        c.set_source_rgba(1, 1, 1, (frz - 0.4) / 0.6); c.fill()
    c.restore()


def blizzard(c, t, a=1.0, n=90):
    if a <= 0.01:
        return
    r = random.Random(31)
    for k in range(n):
        sp = r.uniform(500, 1000)
        x = (r.uniform(-200, 1400) + t * sp * 0.9) % 1600 - 250
        y = (r.uniform(-100, 2000) + t * sp * 0.5) % 2100 - 100
        rr = r.uniform(5, 13)
        c.new_path(); c.arc(x, y, rr, 0, 2 * math.pi); c.set_source_rgba(1, 1, 1, 0.85 * a); c.fill()
        line(c, [(x, y), (x - 40, y - 20)], rr * 0.8, WHITE, 0.25 * a)


def swim_ring(c, p, front=True):
    s = p["s"]; x = p["x"]; y = body_y(p, 0.55)
    c.save(); c.translate(x, y); c.scale(1, 0.38)
    if front:
        c.new_path(); c.arc(0, 0, 160 * s, 0, math.pi); c.arc_negative(0, 0, 90 * s, math.pi, 0); c.close_path()
    else:
        c.new_path(); c.arc(0, 0, 160 * s, 0, 2 * math.pi)
    c.restore()
    c.set_source_rgb(*ORANGE); c.fill_preserve(); c.set_source_rgb(*OUT); c.set_line_width(7); c.stroke()
    for k in range(3):
        an = 0.5 + k * 1.05
        c.new_path(); c.save(); c.translate(x + math.cos(an) * 125 * s, y + math.sin(an) * 125 * s * 0.38); c.scale(1, 0.6)
        c.arc(0, 0, 26 * s, 0, 2 * math.pi); c.restore(); c.set_source_rgb(1, 1, 1); c.fill()


def chatter(c, x, y, t, a=1.0):
    for k in range(2):
        text_out(c, "KLAPPER", x + 12 * math.sin(t * 40 + k), y + k * 60, 44, ICE, a, sw=8)


# ------------------------------------------------------------------ Fitnessstudio
def gym_bg(c, t):
    c.new_path(); c.rectangle(-700, -700, W + 1400, H + 1400); c.set_source_rgb(*rgb("D9E2EC")); c.fill()
    rrect(c, -700, 1020, W + 1400, 26, 0); c.set_source_rgb(*rgb("FF5A5F")); c.fill()
    # Spiegel
    rrect(c, 300, 480, 620, 520, 10); fill_out(c, rgb("EAF6FF"), 9)
    for k in range(3):
        line(c, [(360 + k * 160, 980), (520 + k * 160, 500)], 14, WHITE, 0.6)
    rrect(c, 400, 380, 420, 80, 14); fill_out(c, rgb("2D3142"), 7)
    text_out(c, "FITNESS", 610, 440, 54, YEL, sw=1)
    # Hantelregal
    rrect(c, -80, 980, 320, 30, 6); fill_out(c, rgb("555A66"), 6)
    rrect(c, -80, 1180, 320, 30, 6); fill_out(c, rgb("555A66"), 6)
    for k in range(3):
        for yy in (960, 1160):
            hx = -40 + k * 100
            line(c, [(hx - 30, yy), (hx + 30, yy)], 10, rgb("888888"))
            for sg in (-1, 1):
                rrect(c, hx + sg * 34 - 14, yy - 34, 28, 68, 8); fill_out(c, rgb("2D3142"), 5)
    line(c, [(-60, 1210), (-60, FLOOR)], 12, rgb("555A66")); line(c, [(220, 1210), (220, FLOOR)], 12, rgb("555A66"))
    # Langhantel am Ständer rechts
    for sx in (900, 1160):
        line(c, [(sx, FLOOR), (sx, 1110)], 14, rgb("555A66"))
    line(c, [(830, 1110), (1230, 1110)], 12, rgb("999999"))
    for bx in (860, 1200):
        rrect(c, bx - 25, 1030, 50, 160, 14); fill_out(c, rgb("2D3142"), 6)
    ground(c, rgb("4A4E5C"))
    for x in range(-700, W + 700, 200):
        rrect(c, x + 6, FLOOR + 6, 188, 400, 0); c.set_source_rgba(1, 1, 1, 0.05); c.fill()


def feather(c, x, y, s=1.0, rot=0.0):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    c.new_path(); c.move_to(-90, 0); c.curve_to(-40, -50, 60, -45, 90, 0); c.curve_to(50, 30, -40, 25, -90, 0); c.close_path(); fill_out(c, WHITE, 5)
    line(c, [(-110, 6), (90, 0)], 4, GREY)
    for k in range(6):
        xx = -60 + k * 25
        line(c, [(xx, 0), (xx + 15, -25)], 3, GREY, 0.7); line(c, [(xx, 0), (xx + 15, 20)], 3, GREY, 0.7)
    c.restore()


def rec_phone(c, x, y, s, t, rot=0.0):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    rrect(c, -55, -95, 110, 190, 18); fill_out(c, rgb("2D3142"), 7)
    rrect(c, -45, -80, 90, 160, 8); c.set_source_rgb(*rgb("9FD7FF")); c.fill()
    if math.sin(t * 8) > -0.3:
        c.new_path(); c.arc(-22, -58, 10, 0, 2 * math.pi); c.set_source_rgb(*RED); c.fill()
    text_out(c, "REC", 14, -48, 24, RED, sw=1)
    c.restore()


# ------------------------------------------------------------------ Regenbank
def rain_park_bg(c, t):
    sky(c, rgb("2B3150"), rgb("59607A"))
    for k in range(4):
        cx = (k * 400 + t * 15) % 1600 - 250
        for dx, rr in ((0, 80), (80, 100), (170, 75)):
            c.new_path(); c.arc(cx + dx, 260 + (k % 2) * 80, rr, 0, 2 * math.pi); c.set_source_rgba(0.3, 0.33, 0.42, 0.95); c.fill()
    # Bäume dunkel
    for tx in (-40, 1120):
        rrect(c, tx - 30, FLOOR - 520, 60, 520, 10); fill_out(c, rgb("3C2E2A"), 7)
        c.new_path(); c.arc(tx, FLOOR - 640, 220, 0, 2 * math.pi); fill_out(c, rgb("2E4A3A"), 8)
    ground(c, rgb("3D4250"))
    for px, pw in ((200, 260), (820, 320)):
        c.new_path(); c.save(); c.translate(px, FLOOR + 110); c.scale(pw, 34); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore()
        c.set_source_rgba(0.55, 0.65, 0.85, 0.5); c.fill()
        for k in range(2):
            ph = (t * 1.2 + k * 0.5) % 1
            c.new_path(); c.save(); c.translate(px + 40 * k, FLOOR + 110); c.scale(20 + 90 * ph, 6 + 22 * ph); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore()
            c.set_source_rgba(1, 1, 1, 0.5 * (1 - ph)); c.set_line_width(3); c.stroke()


def streetlamp(c, x, t, a=1.0):
    g = cairo.RadialGradient(x + 120, FLOOR - 1060, 10, x + 120, FLOOR - 800, 600)
    g.add_color_stop_rgba(0, 1, 0.9, 0.55, 0.45 * a); g.add_color_stop_rgba(1, 1, 0.9, 0.55, 0)
    c.new_path(); c.move_to(x + 70, FLOOR - 1060); c.line_to(x + 170, FLOOR - 1060); c.line_to(x + 520, FLOOR); c.line_to(x - 280, FLOOR); c.close_path()
    c.set_source(g); c.fill()
    rrect(c, x - 20, FLOOR - 1150, 40, 1150, 12); fill_out(c, rgb("4A4E66"), 7)
    line(c, [(x, FLOOR - 1140), (x + 120, FLOOR - 1140)], 16, rgb("4A4E66"))
    c.new_path(); c.move_to(x + 70, FLOOR - 1140); c.line_to(x + 170, FLOOR - 1140); c.line_to(x + 150, FLOOR - 1060); c.line_to(x + 90, FLOOR - 1060); c.close_path()
    fill_out(c, rgb("FFE9A0"), 6)


def bench3(c, x, y=FLOOR):
    rrect(c, x - 230, y - 400, 460, 36, 10); fill_out(c, WOOD, 7)
    rrect(c, x - 230, y - 330, 460, 36, 10); fill_out(c, WOOD, 7)
    rrect(c, x - 250, y - 200, 500, 40, 10); fill_out(c, WOOD, 7)
    for lx in (x - 200, x + 200):
        line(c, [(lx, y - 400), (lx, y)], 16, rgb("2A2E3C"))


# ------------------------------------------------------------------ Brunnenplatz
def plaza_bg(c, t, dark=0.0):
    sky(c, lerp_c(rgb("7FD0FF"), NIGHT, dark), lerp_c(rgb("FFF0D6"), rgb("2A2F5B"), dark))
    if dark > 0.4:
        r = random.Random(6)
        for k in range(30):
            star(c, r.uniform(-100, 1180), r.uniform(-300, 820), r.uniform(5, 11), 0, WHITE, (dark - 0.4) * (0.5 + 0.5 * math.sin(t * 3 + k)))
    cols = [rgb("FF8A80"), rgb("FFD180"), rgb("A5D6A7"), rgb("81D4FA"), rgb("CE93D8"), rgb("FFAB91")]
    for k in range(7):
        hx = -220 + k * 250; hh = 520 + 90 * ((k * 7) % 3)
        col = lerp_c(cols[k % 6], rgb("2E3358"), dark * 0.75)
        rrect(c, hx - 125, FLOOR - 200 - hh, 250, hh + 200, 0); fill_out(c, col, 7)
        c.new_path(); c.move_to(hx - 125, FLOOR - 200 - hh); c.line_to(hx - 125, FLOOR - 260 - hh); c.line_to(hx - 60, FLOOR - 260 - hh)
        c.line_to(hx - 60, FLOOR - 230 - hh); c.line_to(hx + 60, FLOOR - 230 - hh); c.line_to(hx + 60, FLOOR - 260 - hh); c.line_to(hx + 125, FLOOR - 260 - hh)
        c.line_to(hx + 125, FLOOR - 200 - hh); c.close_path(); fill_out(c, col, 7)
        for wy in range(FLOOR - 140 - hh, FLOOR - 260, 140):
            for wx in (-75, 25):
                rrect(c, hx + wx, wy, 50, 80, 20); fill_out(c, lerp_c(rgb("FFF6D6"), rgb("FFD866"), dark), 5)
    ground(c, lerp_c(rgb("D8C7A8"), rgb("3B3A55"), dark))
    for x in range(-700, W + 700, 110):
        for y in range(FLOOR + 20, H + 200, 70):
            off = 55 if ((y - FLOOR) // 70) % 2 else 0
            rrect(c, x + off + 4, y + 4, 102, 62, 10); c.set_source_rgba(1, 1, 1, 0.12 * (1 - dark)); c.fill()


def fountain(c, x, t, a=1.0):
    # Fontäne
    for k in range(7):
        an = -math.pi / 2 + (k - 3) * 0.22
        ph = (t * 1.5 + k * 0.13) % 1
        pts = []
        for j in range(12):
            tt = j / 11
            pts.append((x + math.cos(an) * 400 * tt, FLOOR - 470 + math.sin(an) * 520 * tt + 600 * tt * tt))
        line(c, pts, 10, rgb("BFE8FF"), 0.7 * a)
        jj = int(ph * 11)
        c.new_path(); c.arc(pts[jj][0], pts[jj][1], 9, 0, 2 * math.pi); c.set_source_rgba(1, 1, 1, 0.9 * a); c.fill()
    rrect(c, x - 40, FLOOR - 470, 80, 200, 14); fill_out(c, rgb("B8B0A0"), 7)
    c.new_path(); c.save(); c.translate(x, FLOOR - 480); c.scale(140, 40); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); fill_out(c, rgb("C9C1B0"), 7)
    rrect(c, x - 330, FLOOR - 260, 660, 220, 30); fill_out(c, rgb("C9C1B0"), 8)
    rrect(c, x - 300, FLOOR - 250, 600, 60, 20); c.set_source_rgb(*rgb("6EC6FF")); c.fill()


# ------------------------------------------------------------------ Baum mit Kätzchen
def park_bg(c, t):
    sky(c, rgb("8FD6FF"), rgb("E6F7FF"))
    for k in range(3):
        cx = (k * 480 + t * 25) % 1600 - 250
        for dx, rr in ((0, 55), (60, 75), (130, 55)):
            c.new_path(); c.arc(cx + dx, 300 + k * 90, rr, 0, 2 * math.pi); c.set_source_rgba(1, 1, 1, 0.9); c.fill()
    c.new_path(); c.move_to(-700, FLOOR - 200); c.curve_to(100, FLOOR - 420, 700, FLOOR - 300, W + 700, FLOOR - 360); c.line_to(W + 700, FLOOR); c.line_to(-700, FLOOR); c.close_path()
    c.set_source_rgb(*rgb("8ED37E")); c.fill()
    ground(c, rgb("63BF5E"))
    r = random.Random(3)
    for k in range(20):
        fx = r.uniform(-100, 1180); fy = r.uniform(FLOOR + 40, H - 100)
        for j in range(5):
            an = j * 1.256
            c.new_path(); c.arc(fx + math.cos(an) * 12, fy + math.sin(an) * 12, 9, 0, 2 * math.pi); c.set_source_rgb(*(WHITE if k % 2 else YEL)); c.fill()


BRANCH = (760, 690)   # Ast-Punkt, auf dem das Kätzchen sitzt


def big_tree(c, x, t):
    rrect(c, x - 70, FLOOR - 900, 140, 900, 20); fill_out(c, WOOD, 9)
    c.new_path(); c.move_to(x + 30, FLOOR - 780); c.curve_to(x + 120, FLOOR - 820, BRANCH[0] - 60, BRANCH[1] + 40, BRANCH[0] + 120, BRANCH[1] + 10)
    c.set_source_rgb(*OUT); c.set_line_width(46); c.stroke()
    c.new_path(); c.move_to(x + 30, FLOOR - 780); c.curve_to(x + 120, FLOOR - 820, BRANCH[0] - 60, BRANCH[1] + 40, BRANCH[0] + 120, BRANCH[1] + 10)
    c.set_source_rgb(*WOOD); c.set_line_width(30); c.stroke()
    for dx, dy, rr in ((-160, -1000, 220), (120, -1050, 230), (0, -1230, 220), (-280, -880, 150)):
        c.new_path(); c.arc(x + dx + 6 * math.sin(t * 1.5 + dx), FLOOR + dy, rr, 0, 2 * math.pi); fill_out(c, LEAF, 9)
        c.new_path(); c.arc(x + dx - rr * 0.3, FLOOR + dy - rr * 0.3, rr * 0.3, 0, 2 * math.pi); c.set_source_rgba(1, 1, 1, 0.12); c.fill()


def sparkle_path(c, t, x0, y0, x1, y1, k):
    for j in range(8):
        q = (j / 8 + t * 0.6) % 1
        if q > k:
            continue
        px = lerp(x0, x1, q) + 60 * math.sin(q * 8 + t * 2); py = lerp(y0, y1, q)
        sparkle(c, px, py, 18, 0.9)


def pockets(c, p, k, t):
    """umgestülpte weiße Hosentaschen."""
    if k <= 0.01:
        return
    s = p["s"]; y = body_y(p, 0.75)
    for sg in (-1, 1):
        x = p["x"] + sg * 100 * s
        c.save(); c.translate(x, y); c.scale(k, k)
        c.new_path(); c.move_to(-35 * s, 0); c.line_to(35 * s, 0); c.curve_to(40 * s, 80 * s, -40 * s, 80 * s, -35 * s, 0); c.close_path()
        fill_out(c, WHITE, 6)
        c.restore()


def moth(c, x, y, t, a=1.0):
    if a <= 0.01:
        return
    fl = abs(math.sin(t * 25))
    for sg in (-1, 1):
        c.new_path(); c.save(); c.translate(x + sg * 18, y); c.scale(1, 0.3 + 0.7 * fl); c.arc(0, 0, 22, 0, 2 * math.pi); c.restore()
        c.set_source_rgba(*rgb("B9A88A"), a); c.fill_preserve(); c.set_source_rgba(*OUT, a); c.set_line_width(4); c.stroke()
    c.new_path(); c.save(); c.translate(x, y); c.scale(0.4, 1); c.arc(0, 0, 16, 0, 2 * math.pi); c.restore(); c.set_source_rgba(*OUT, a); c.fill()


def coin_rain(c, t, t0, n=40, ground_y=FLOOR):
    d = t - t0
    if d < 0:
        return
    r = random.Random(7)
    for k in range(n):
        dl = r.uniform(0, 2.5)
        dd = d - dl
        if dd < 0:
            continue
        x = r.uniform(80, 1000); y = -300 + 1100 * dd + 500 * dd * dd
        if y > ground_y - 30:
            continue
        coin(c, x, y, r.uniform(24, 34), dd * 8 + k)


def gold_pile(c, x, base, k):
    if k <= 0.01:
        return
    w = 520 * (0.4 + 0.6 * k); h = 230 * k
    c.new_path(); c.move_to(x - w / 2, base); c.curve_to(x - w * 0.3, base - h, x + w * 0.3, base - h, x + w / 2, base); c.close_path()
    fill_out(c, GOLD, 7)
    r = random.Random(5)
    for j in range(int(18 * k) + 2):
        u = r.uniform(-0.8, 0.8)
        coin(c, x + u * w / 2, base - 0.7 * h * (1 - u * u) + r.uniform(0, 30), 24, r.uniform(0, 3))


# ------------------------------------------------------------------ captions
CAPTIONS_RAW = [
    "Was wäre, wenn jeder *Wunsch* wahr wird – aber *falsch* *herum?*",
    "Auf Bobs *Torte* brennt eine *goldene* *Kerze…*",
    "„Ich wünsche mir, dass es *Geld* *regnet!“*",
    "Das *Sparschwein* platzt – das Geld fliegt *nach* *OBEN!*",
    "Dann eben ein *Sommertag* am *Strand…*",
    "Das Meer *friert* *zu* – *Schneesturm* in Badehose!",
    "„Ich will der *Stärkste* der Welt sein!“",
    "Er schafft nicht mal eine *Feder* – ein *Hamster* schubst ihn um!",
    "*Kevin* lacht und *filmt* alles.",
    "„Ich wünsche mir, dass mich *alle* *vergessen…“*",
    "Plötzlich *liebt* ihn die *ganze* *Stadt!*",
    "Bob versteht: *Das* *Gegenteil* wünschen!",
    "„Das Kätzchen soll *für* *immer* da oben bleiben!“",
    "Es *schwebt* direkt in *Lenas* *Arme!*",
    "*Kevin* klaut die Kerze: „Ich will *reich* sein!“",
    "Seine Taschen sind *leer* – das Geld regnet zu *Bob!*",
    "„Dein letzter Wunsch wird *RICHTIG* *herum* wahr…“",
]
CAPTIONS = [(ST[i], ST[i + 1], txt) for i, txt in enumerate(CAPTIONS_RAW)]
IMPACTS = []
LAB = []


# ------------------------------------------------------------------ scenes
def S0(t, u, d):
    """Hook: Nachthimmel, Sternschnuppe, Wunsch-Text dreht sich auf den Kopf."""
    w, ui = [], []
    wu = V(0, 1.893); fa = V(0, 3.68)
    w.append(lambda c: plaza_bg(c, t, 0.9))
    # Sternschnuppe
    q = prog(u, 0.0, 1.2)
    if q < 1:
        sx_, sy_ = lerp(1100, 200, q), lerp(250, 700, q)
        w.append(lambda c: (line(c, [(sx_, sy_), (sx_ + 260, sy_ - 130)], 14, YEL, 0.6), star(c, sx_, sy_, 40, t * 6, YEL)))
    p = bob(x=540, s=0.68, look=(0.3, -0.6), mouth="grin" if u < fa else "o", ma=1.2 if u < fa else 1.5, happy=wu < u < fa,
            arm_l=-2.5 if wu < u < fa else -0.3, arm_r=2.5 if wu < u < fa else 0.3, es=1.0 if u < fa else 1.6, brow=0.9 if u > fa else None)
    if u > fa:
        p["rot"] = math.pi * eio(prog(u, fa, fa + 0.6)) * 0.12 * math.sin(t * 20)
    w.append(X(p))
    ui.append(lambda c: float_candle(c, 860, 1250, 0.6 * pop_in(u, 0.3), t, flare=0.5 * (u > wu)))
    ui.append(lambda c: magic_burst(c, t, ST[0] + wu, 860, 1000))
    if u > wu:
        ui.append(lambda c: [star(c, 540 + math.cos(t * 2 + k * 1.26) * 330, 900 + math.sin(t * 2 + k * 1.26) * 120, 22, t * 3, YEL) for k in range(5)])
    ang = math.pi * eback(prog(u, fa, fa + 0.5))
    LAB.append(lambda c: flip_text(c, "FALSCH HERUM!", 540, 1730, 120 * pop_in(u, fa - 0.05), RED, ang, 16) if u > fa - 0.05 else
               wobble_text(c, "WÜNSCHE?!", 540, 1730, 150 * eback(prog(u, wu, wu + 0.3)), YEL, t, sw=16) if u > wu else
               text_out(c, "WAS WÄRE, WENN…", 540, 1730, 100 * pop_in(u, 0.0), WHITE, sw=14))
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[0] + fa, 0.18)],
                cam=dict(z=lerp(1.3, 1.05, eo(prog(u, 0, 2.0))), fx=lerp(700, 560, prog(u, 0, d)), fy=lerp(1000, 1080, prog(u, 0, d)),
                         rot=0.04 * math.sin(eio(prog(u, fa, fa + 0.6)) * math.pi)))


def S1(t, u, d):
    """Party: Torte mit goldener Kerze, Kerze flüstert."""
    w, ui = [], []
    to = V(1, 5.28); ke = V(1, 7.2); fl = V(1, 8.56); wd = V(1, 9.387)
    w.append(lambda c: party_bg(c, t))
    p = bob(x=330, y=FLOOR + 40, s=0.62, look=(1, -0.1) if u > ke else (0.3, 0), mouth="grin" if u < fl else "o", ma=1.2, es=1.0 if u < ke else 1.4,
            happy=u < ke, arm_l=-2.3 if u < to + 1 else -0.3, arm_r=2.3 if u < to + 1 else 0.3, blush=0.3)
    if u < to + 1:
        p["y"] -= abs(math.sin(t * 8)) * 40
    w.append(X(p))
    w.append(lambda c: table(c))
    w.append(lambda c: cake(c, 740, 1270, 1.0))
    ui.append(lambda c: magic_candle(c, 740, 1010, 0.55 * pop_in(u, ke - 0.3), t, flare=0.6 * prog(u, ke, ke + 0.4), mood="talk" if u > wd else "smile", talk=1.0))
    if u > fl:
        ui.append(lambda c: say(c, 760, 560, "Wünsch dir was!", pop_in(u, wd - 0.2), tail=(0, 1), size=58, col=rgb("FFF3B0")))
    ui.append(lambda c: magic_burst(c, t, ST[1] + ke, 740, 790))
    LAB.append(lambda c: wobble_text(c, "PSSST…", 540, 1730, 130 * eback(prog(u, fl, fl + 0.25)), YEL, t, sw=16) if u > fl else
               wobble_text(c, "MAGISCH!", 540, 1730, 130 * eback(prog(u, ke, ke + 0.25)), GOLD, t, sw=16) if u > ke else
               text_out(c, "GEBURTSTAG!", 540, 1730, 110 * pop_in(u, 0.05), WHITE, sw=14))
    return dict(world=w, ui=ui, cam=dict(z=lerp(1.0, 1.25, eio(prog(u, ke - 0.5, fl))), fx=lerp(540, 700, eio(prog(u, ke - 0.5, fl))), fy=lerp(1050, 880, eio(prog(u, ke - 0.5, fl)))))


def S2(t, u, d):
    """Bob wünscht sich Geldregen."""
    w, ui = [], []
    ru = V(2, 10.96); ge = V(2, 12.68); re = V(2, 13.08)
    w.append(lambda c: party_bg(c, t))
    p = bob(x=400, y=FLOOR + 40, s=0.62, look=(0.2, -0.5), mouth="grin", ma=1.4, happy=u > re, es=1.2, arm_l=-2.6, arm_r=2.6, blush=0.3)
    p["arm_l"] = -2.6 + 0.3 * math.sin(t * 10); p["arm_r"] = 2.6 - 0.3 * math.sin(t * 10)
    w.append(X(p))
    w.append(lambda c: table(c))
    w.append(lambda c: cake(c, 800, 1270, 0.9))
    ui.append(lambda c: magic_candle(c, 800, 1036, 0.5, t, flare=1.2 * prog(u, re, re + 0.3) * (0.7 + 0.3 * math.sin(t * 20)), mood="sly" if u > re else "smile"))
    if u > ru:
        ui.append(lambda c: say(c, 470, 760, ["Ich wünsche mir", "GELDREGEN!"], pop_in(u, ru + 0.1), tail=(-0.3, 1), size=60))
    if u > ge:
        ui.append(lambda c: [coin(c, 200 + k * 170, 980 + 30 * math.sin(t * 4 + k), 36 * pop_in(u, ge + k * 0.08), t * 5 + k) for k in range(5)])
    ui.append(lambda c: magic_burst(c, t, ST[2] + re, 800, 820, 18))
    LAB.append(lambda c: wobble_text(c, "GELD!!!", 540, 1730, 160 * eback(prog(u, ge, ge + 0.25)), GOLD, t, sw=18) if u > ge else
               text_out(c, "SEIN WUNSCH:", 540, 1730, 100 * pop_in(u, 0.05), WHITE, sw=14))
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[2] + re, 0.15, (1, 0.95, 0.6))],
                cam=dict(z=lerp(1.0, 1.15, eio(prog(u, 0, d))), fx=480, fy=lerp(1060, 960, eio(prog(u, 0, d)))))


def S3(t, u, d):
    """Sparschwein platzt – Münzen fliegen nach oben."""
    w, ui = [], []
    sp = V(3, 14.24); pl = V(3, 15.04); mu = V(3, 16.08); ob = V(3, 17.12)
    w.append(lambda c: party_bg(c, t))
    p = bob(x=640, y=FLOOR + 40, s=0.62, look=(-0.6, -0.4) if u < mu else (0, -1), mouth="smile" if u < pl else "o", ma=1.0 if u < pl else 1.6,
            es=1.0 if u < pl else 1.7, brow=0.9 if u > pl else None, arm_l=-0.3 if u < pl else -2.4, arm_r=0.3 if u < pl else 2.4, sweat=1 if u > mu else 0)
    w.append(X(p))
    w.append(lambda c: table(c))
    w.append(lambda c: cake(c, 1000, 1270, 0.85))
    if u < pl:
        w.append(lambda c: piggy(c, 290, 1275, 1.0, prog(u, sp, pl), t))
    ui.append(lambda c: pig_shards(c, t, ST[3] + pl, 290, 1160))
    ui.append(lambda c: coins_up(c, t, ST[3] + pl, 290, 1150, 30))
    if u > pl:
        ui.append(lambda c: wobble_text(c, "PENG!", 300, 1020, 130 * pop_in(u, pl), YEL, t, sw=14))
    if u > ob:
        ui.append(lambda c: [B.line(c, [(250 + k * 180, 700), (250 + k * 180, 520)], 14, WHITE, 0.6) for k in range(4)])
    LAB.append(lambda c: wobble_text(c, "NACH OBEN?!", 540, 1730, 130 * eback(prog(u, ob, ob + 0.25)), RED, t, sw=16) if u > ob else
               wobble_text(c, "MEIN GELD!", 540, 1730, 140 * eback(prog(u, pl, pl + 0.25)), GOLD, t, sw=16) if u > pl else
               text_out(c, "ABER…", 540, 1730, 110 * pop_in(u, 0.05), WHITE, sw=14))
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[3] + pl, 0.15)],
                cam=dict(z=lerp(1.1, 1.0, eio(prog(u, pl, pl + 0.6))), fx=lerp(400, 540, eio(prog(u, pl, d))), fy=lerp(1100, 860, eio(prog(u, mu, d)))))


def S4(t, u, d):
    """Bob überlegt: Sommertag am Strand (Gedankenblase)."""
    w, ui = [], []
    ng = V(4, 18.453); so = V(4, 20.373); stt = V(4, 21.04)
    w.append(lambda c: party_bg(c, t))
    p = bob(x=380, y=FLOOR + 40, s=0.62, look=(0.6, -0.5), mouth="line" if u < so else "smile", ma=1.0, brow=-0.5 if u < so else None,
            arm_l=-0.3, arm_r=-2.6 if u < so else 0.3, happy=u > stt)
    w.append(X(p))
    w.append(lambda c: table(c))
    w.append(lambda c: cake(c, 860, 1270, 0.85))
    ui.append(lambda c: float_candle(c, 860, 1050, 0.45, t))
    if u < so:
        ui.append(lambda c: text_out(c, "?", 560, 900 + 10 * math.sin(t * 5), 130 * pop_in(u, ng), YEL, sw=12))
    ui.append(lambda c: thought(c, 700, 640, pop_in(u, so - 0.2) * 0.9, t, mini_beach))
    LAB.append(lambda c: wobble_text(c, "STRAND!", 540, 1730, 150 * eback(prog(u, stt, stt + 0.25)), YEL, t, sw=18) if u > stt else
               text_out(c, "NA GUT…", 540, 1730, 110 * pop_in(u, ng), WHITE, sw=14))
    return dict(world=w, ui=ui, cam=dict(z=lerp(1.05, 1.15, eio(prog(u, 0, d))), fx=lerp(480, 560, eio(prog(u, 0, d))), fy=lerp(1050, 950, eio(prog(u, 0, d)))))


def S5(t, u, d):
    """Strand friert zu, Schneesturm."""
    w, ui = [], []
    fr = V(5, 22.347); me = V(5, 22.8); ba = V(5, 24.347); sn = V(5, 25.44)
    frz = eio(prog(u, fr, me + 0.6))
    storm = prog(u, me, sn + 0.3)
    w.append(lambda c: beach_bg(c, t, frz, storm))
    shiv = 8 * math.sin(t * 45) * frz
    body = lerp_c(RED, rgb("8EC9F0"), 0.55 * frz)
    p = bob(x=560 + shiv, s=0.62, body=body, look=(0.2, -0.2) if u < fr else (0, 0.2), mouth="grin" if u < fr else "o", ma=1.1 if u < fr else 0.7,
            happy=u < fr, es=1.0 if u < fr else 1.5, brow=0.8 if u > fr else None,
            arm_l=-2.3 if u < fr else -0.9, arm_r=2.3 if u < fr else 0.9)
    w.append(lambda c: (swim_ring(c, p, False), draw_bob(c, p), swim_ring(c, p, True)))
    if u > me:
        hx, hy = head_pos(p)
        ui.append(lambda c: chatter(c, hx + 180, hy - 40, t, pop_in(u, me + 0.4)))
        ui.append(lambda c: [B.line(c, [(hx - 60 + k * 50, hy - 150), (hx - 60 + k * 50, hy - 110)], 8, ICE, 0.8) for k in range(3)])
    ui.append(lambda c: blizzard(c, t, storm))
    if u > ba:
        ui.append(lambda c: text_out(c, "-30°C", 860, 900, 90 * pop_in(u, ba), ICE, sw=12))
    LAB.append(lambda c: wobble_text(c, "SCHNEESTURM!", 540, 1730, 125 * eback(prog(u, sn, sn + 0.25)), ICE, t, sw=16) if u > sn else
               wobble_text(c, "EISKALT!", 540, 1730, 140 * eback(prog(u, fr, fr + 0.25)), ICE, t, sw=16) if u > fr else
               text_out(c, "SOMMER!", 540, 1730, 120 * pop_in(u, 0.05), YEL, sw=14))
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.7, 0.85, 1.0), 0.5 * frz), lambda c: flash(c, t, ST[5] + fr, 0.2, (0.85, 0.95, 1))],
                cam=dict(z=lerp(1.0, 1.15, eio(prog(u, fr, d))), fx=540 + 6 * math.sin(t * 30) * storm, fy=lerp(1000, 1100, eio(prog(u, fr, d)))))


def S6(t, u, d):
    """Zitternd: Ich will der Stärkste sein!"""
    w, ui = [], []
    zi = V(6, 26.549); da = V(6, 27.627); stk = V(6, 28.88)
    w.append(lambda c: beach_bg(c, t, 1.0, 0.8))
    shiv = 8 * math.sin(t * 45)
    flex = prog(u, stk - 0.3, stk + 0.2)
    p = bob(x=500 + shiv * (1 - flex), s=0.62, body=lerp_c(RED, rgb("8EC9F0"), 0.55), look=(0.3, -0.3), mouth="o" if u < stk else "grin", ma=1.1,
            brow=-0.7 if u > da else 0.8, es=1.2, arm_l=lerp(-0.9, -2.0, flex), arm_r=lerp(0.9, 2.0, flex))
    w.append(lambda c: (swim_ring(c, p, False), draw_bob(c, p), swim_ring(c, p, True)))
    if flex > 0.5:
        hx, hy = head_pos(p)
        for sg in (-1, 1):
            ui.append((lambda sg_: (lambda c: (c.new_path(), c.arc(hx + sg_ * 150, hy + 110, 40 * pop_in(u, stk), 0, 2 * math.pi), fill_out(c, SKIN, 6)) if pop_in(u, stk) > 0.05 else None))(sg))
    ui.append(lambda c: float_candle(c, 870, 1200, 0.5, t, flare=0.8 * prog(u, stk, stk + 0.3)))
    if u > da:
        ui.append(lambda c: say(c, 600, 760, ["Ich will der", "STÄRKSTE sein!"], pop_in(u, da), tail=(-0.2, 1), size=60))
    ui.append(lambda c: blizzard(c, t, 0.7))
    ui.append(lambda c: magic_burst(c, t, ST[6] + stk + 0.3, 870, 950))
    LAB.append(lambda c: wobble_text(c, "MUSKELN!", 540, 1730, 150 * eback(prog(u, stk, stk + 0.25)), RED, t, sw=18) if u > stk else
               wobble_text(c, "BRRRR!", 540, 1730, 140 * eback(prog(u, zi, zi + 0.25)), ICE, t, sw=16))
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.7, 0.85, 1.0), 0.45)],
                cam=dict(z=lerp(1.0, 1.2, eio(prog(u, da, stk + 0.4))), fx=540, fy=lerp(1050, 960, eio(prog(u, da, stk + 0.4)))))


def S7(t, u, d):
    """Fitnessstudio: Feder zu schwer, Hamster schubst Bob um."""
    w, ui = [], []
    la = V(7, 30.4); fe = V(7, 32.28); hm = V(7, 33.68); sb = V(7, 34.12)
    w.append(lambda c: gym_bg(c, t))
    strain = math.sin(t * 30)
    fall = eo(prog(u, sb, sb + 0.45))
    lift_ = fe - 0.5 < u < sb
    p = bob(x=480 - 60 * fall, s=0.6, look=(0.4, 0.6) if u < sb else (0, -0.3), mouth="frown" if u < sb else "o", ma=1.2 if u < sb else 1.6,
            es=1.2 if u < sb else 1.7, brow=-0.8 if u < sb else 0.9, sweat=1 if lift_ else 0,
            arm_l=0.5 if lift_ else -0.3, arm_r=-0.5 + 0.1 * strain if lift_ else 0.3, rot=lerp(0.25 if lift_ else 0.0, -1.5, fall))
    if lift_:
        p["x"] += 4 * strain
    w.append(X(p))
    w.append(lambda c: feather(c, 560 + 3 * strain * lift_, FLOOR - 12 - 6 * abs(strain) * lift_, 0.9, 0.05))
    hx_ = lerp(1250, 640, eo(prog(u, hm - 0.3, sb))) if u < sb + 0.3 else 640 - 30 * math.sin(prog(u, sb + 0.3, d) * 3)
    ui.append(lambda c: hamster(c, hx_, FLOOR + 10 - abs(math.sin(t * 14)) * 25 * (u < sb), 0.55, t))
    if lift_:
        ui.append(lambda c: wobble_text(c, "HNNNG!", 300, 960, 90 * pop_in(u, fe - 0.4), WHITE, t, sw=12))
    if u > sb:
        ui.append(lambda c: wobble_text(c, "PLUMPS!", 560, 1180, 130 * pop_in(u, sb + 0.35), YEL, t, sw=14))
        ui.append(lambda c: B.dust(c, t, ST[7] + sb + 0.4, 360, FLOOR - 20))
    if u > la and u < fe:
        ui.append(lambda c: text_out(c, "1 g", 560, FLOOR - 110, 64 * pop_in(u, la + 0.3), WHITE, sw=10))
    LAB.append(lambda c: wobble_text(c, "UMGESCHUBST!", 540, 1730, 120 * eback(prog(u, sb + 0.3, sb + 0.55)), RED, t, sw=16) if u > sb + 0.3 else
               wobble_text(c, "ZU SCHWER?!", 540, 1730, 130 * eback(prog(u, fe, fe + 0.25)), WHITE, t, sw=16) if u > fe else
               text_out(c, "FITNESSSTUDIO", 540, 1730, 100 * pop_in(u, 0.05), YEL, sw=14))
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[7] + sb + 0.4, 0.12)],
                cam=dict(z=lerp(1.0, 1.3, eio(prog(u, fe - 0.6, fe + 0.4))) - 0.2 * eio(prog(u, hm - 0.4, hm + 0.2)),
                         fx=lerp(540, 560, eio(prog(u, fe - 0.6, fe + 0.4))) + 120 * eio(prog(u, hm - 0.4, hm + 0.2)) - 120 * eio(prog(u, sb, sb + 0.5)),
                         fy=lerp(1100, 1280, eio(prog(u, fe - 0.6, fe + 0.4))), rot=0.03 * math.sin(u * 40) * (sb + 0.4 < u < sb + 0.8)))


def S8(t, u, d):
    """Kevin lacht und filmt."""
    w, ui = [], []
    ke = V(8, 35.28); fi = V(8, 36.68)
    w.append(lambda c: gym_bg(c, t))
    p = bob(x=300, s=0.6, look=(0, -0.3), mouth="frown", ma=1.0, es=1.2, brow=-0.6, rot=-1.5)
    w.append(X(p))
    w.append(lambda c: hamster(c, 390, FLOOR - 120, 0.4, t))
    shake = math.sin(t * 22)
    pk = kev(x=780, y=FLOOR - abs(shake) * 25, s=0.6, mirror=True, look=(-1, 0), mouth="grin", ma=1.4, happy=True, arm_l=-0.4, arm_r=-1.9, rot=0.06 * shake)
    w.append(X(pk))
    hx, hy = head_pos(pk)
    if u > fi - 0.3:
        ui.append(lambda c: rec_phone(c, hx - 230, hy + 120, 0.9 * pop_in(u, fi - 0.3), t, -0.15))
    ui.append(lambda c: [wobble_text(c, "HAHA!", 860 + 40 * k, 760 + 120 * k, 80 * pop_in(u, ke + 0.2 + k * 0.25), YEL, t + k, sw=10) for k in range(2)])
    LAB.append(lambda c: wobble_text(c, "ER FILMT ALLES!", 540, 1730, 105 * eback(prog(u, fi, fi + 0.25)), RED, t, sw=16) if u > fi else
               wobble_text(c, "KEVIN…", 540, 1730, 130 * eback(prog(u, ke, ke + 0.25)), KEV, t, sw=16))
    return dict(world=w, ui=ui, cam=dict(z=lerp(1.0, 1.2, eio(prog(u, fi - 0.5, fi + 0.4))), fx=lerp(540, 680, eio(prog(u, fi - 0.5, fi + 0.4))), fy=lerp(1100, 1000, eio(prog(u, fi - 0.5, fi + 0.4)))))


def S9(t, u, d):
    """Regenbank, Bob allein."""
    w, ui = [], []
    re = V(9, 39.44); fl = V(9, 39.96); ve = V(9, 42.52)
    w.append(lambda c: rain_park_bg(c, t))
    w.append(lambda c: streetlamp(c, 780, t))
    w.append(lambda c: bench3(c, 540))
    sob = 1 + 0.04 * math.sin(t * 14) * (u > fl)
    p = bob(x=540, y=FLOOR - 150, s=0.55, look=(0, 0.5), mouth="frown", ma=1.0, brow=-0.8, tears=clamp(prog(u, fl, fl + 0.5)), tt=t, sy=sob, sit=1.0,
            arm_l=-0.1, arm_r=0.1, body=lerp_c(RED, rgb("8A4A60"), 0.3))
    w.append(X(p))
    ui.append(lambda c: B.rain(c, t, 1.0))
    if u > fl:
        ui.append(lambda c: say(c, 600, 700, ["Alle sollen mich", "vergessen…"], pop_in(u, fl + 0.3) * 0.95, tail=(-0.2, 1), size=54, col=rgb("D6E4F0")))
    ui.append(lambda c: float_candle(c, 880, 1180, 0.4, t, flare=0.5 * prog(u, ve, ve + 0.3)))
    LAB.append(lambda c: wobble_text(c, "GANZ ALLEIN…", 540, 1730, 120 * eback(prog(u, re, re + 0.3)), TEAR, t, sw=16) if u > re else
               text_out(c, "AM ABEND…", 540, 1730, 100 * pop_in(u, 0.05), WHITE, sw=14))
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0, 0, 0.15), 0.6)],
                cam=dict(z=lerp(1.0, 1.3, eio(prog(u, 0, d))), fx=lerp(540, 580, eio(prog(u, 0, d))), fy=lerp(1080, 1000, eio(prog(u, 0, d)))))


def S10(t, u, d):
    """Die ganze Stadt jubelt Bob zu."""
    w, ui = [], []
    pz = V(10, 43.68); stt = V(10, 45.2); ru = V(10, 46.08); um = V(10, 47.12)
    w.append(lambda c: plaza_bg(c, t))
    w.append(lambda c: fountain(c, 540, t))
    cols = [(LENA, -1), (TOM, 1), (ALI, -1), (MIA, 1), (rgb("43AA8B"), -1), (rgb("F4A261"), 1)]
    hug = eio(prog(u, um - 0.3, um + 0.4))
    for k, (col, side) in enumerate(cols):
        run = eo(prog(u, pz + k * 0.12, stt + 0.6 + k * 0.1))
        far = 760 + 110 * k
        near = 200 + 55 * (k // 2)
        x = 540 + side * lerp(lerp(far, near, run), 130 + 25 * (k // 2), hug)
        pp = bob(x=x, y=FLOOR + 120 + (k % 3) * 30, s=0.42, body=col, mirror=side > 0, look=(-side, -0.2), mouth="grin", ma=1.3, happy=run > 0.9,
                 bow=col in (LENA, MIA), arm_l=-2.4 if run > 0.9 and hug < 0.5 else -0.8, arm_r=2.4 if run > 0.9 and hug < 0.5 else 0.8, blush=0.3)
        if run < 0.95:
            walk(pp, u + k, 20, 0.5)
        elif hug < 0.5:
            pp["y"] -= abs(math.sin(t * 9 + k)) * 40
        w.append(X(pp))
    p = bob(x=540, y=FLOOR + 140 - abs(math.sin(t * 8)) * 40 * (u > um), s=0.56, look=(0, -0.2), mouth="o" if u < ru else "grin", ma=1.3,
            es=1.5 if u < ru else 1.1, happy=u > ru, blush=0.5 * prog(u, um, um + 0.4), arm_l=-2.5 if u > ru else -0.4, arm_r=2.5 if u > ru else 0.4)
    w.append(X(p))
    if u > ru:
        ui.append(lambda c: [wobble_text(c, "BOB!", 200 + 680 * (k % 2), 820 + 110 * k, 90 * pop_in(u, ru + k * 0.2), YEL, t + k, sw=12) for k in range(3)])
    if u > um:
        ui.append(lambda c: hearts_burst(c, t, ST[10] + um, 540, 1050, 12))
    ui.append(lambda c: confetti(c, t, ST[10] + stt))
    LAB.append(lambda c: wobble_text(c, "GRUPPENKUSCHELN!", 540, 1730, 100 * eback(prog(u, um, um + 0.25)), PINK, t, sw=16) if u > um else
               wobble_text(c, "ALLE LIEBEN BOB!", 540, 1730, 110 * eback(prog(u, stt, stt + 0.25)), YEL, t, sw=16) if u > stt else
               text_out(c, "PLÖTZLICH…", 540, 1730, 110 * pop_in(u, pz - 0.2), WHITE, sw=14))
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[10] + pz, 0.2, (1, 0.95, 0.7))],
                cam=dict(z=lerp(0.95, 1.2, eio(prog(u, um - 0.5, d))), fx=540, fy=lerp(1050, 1150, eio(prog(u, um - 0.5, d)))))


def S11(t, u, d):
    """Idee: das Gegenteil wünschen!"""
    w, ui = [], []
    ve = V(11, 48.4); en = V(11, 49.16); ge = V(11, 50.8)
    w.append(lambda c: plaza_bg(c, t))
    w.append(lambda c: fountain(c, 860, t))
    p = bob(x=430, s=0.62, look=(0.3, -0.6) if u < en else (0.5, 0), mouth="line" if u < en else "grin", ma=1.2, happy=u > ge,
            es=1.0 if u < en else 1.4, brow=-0.5 if u < en else 0.6, arm_l=-0.3, arm_r=-2.6 if u > en else 0.3)
    w.append(X(p))
    hx, hy = head_pos(p)
    ui.append(lambda c: bulb(c, hx, hy - 260, 1.1 * pop_in(u, en), t))
    ui.append(lambda c: float_candle(c, 760, 1100, 0.5, t, mood="sly" if u > ge else "smile"))
    if u > ge:
        ang = math.pi * eio(prog(u, ge + 0.2, ge + 0.8)) * 2
        ui.append(lambda c: flip_text(c, "GEGENTEIL!", 540, 760, 120 * pop_in(u, ge), YEL, ang, 16))
    if ve < u < en:
        ui.append(lambda c: text_out(c, "Hmm…", hx + 220, hy - 120, 70 * pop_in(u, ve), WHITE, sw=10))
    LAB.append(lambda c: wobble_text(c, "DER TRICK!", 540, 1730, 140 * eback(prog(u, ge, ge + 0.25)), GREEN, t, sw=18) if u > ge else
               wobble_text(c, "AHA!", 540, 1730, 160 * eback(prog(u, en, en + 0.25)), YEL, t, sw=18) if u > en else None)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[11] + en, 0.15, (1, 1, 0.7))],
                cam=dict(z=lerp(1.0, 1.25, eio(prog(u, 0, en + 0.3))), fx=lerp(540, 470, eio(prog(u, 0, en))), fy=lerp(1050, 950, eio(prog(u, 0, en)))))


def S12(t, u, d):
    """Kätzchen im Baum – Bob wünscht das Gegenteil."""
    w, ui = [], []
    ka = V(12, 52.56); ba = V(12, 54.08); ru = V(12, 54.8); es_ = V(12, 55.52); bl = V(12, 56.88)
    w.append(lambda c: park_bg(c, t))
    w.append(lambda c: big_tree(c, 560, t))
    w.append(lambda c: cat(c, BRANCH[0], BRANCH[1] - 5, 0.28, t, 0.3 * abs(math.sin(t * 6)), look=(0, 0.6)))
    pl = lena(x=760, s=0.56, mirror=True, look=(0, -1) if u < es_ else (-1, 0), mouth="o" if u < es_ else "frown", ma=1.2, es=1.3 if u < es_ else 1.6,
              brow=0.8 if u < es_ else -0.8, arm_l=-2.3, arm_r=2.3 if u < es_ else 0.4, tears=0.6 * prog(u, 0, ba), tt=t)
    w.append(X(pl))
    p = bob(x=260, s=0.58, look=(1, -0.4), mouth="o" if u < ru else "grin", ma=1.3, brow=-0.4, arm_l=-0.3, arm_r=2.5 if u > ru else 0.3)
    w.append(X(p))
    ui.append(lambda c: float_candle(c, 120, 1050, 0.4, t, mood="sly"))
    if u > ka:
        ui.append(lambda c: say(c, BRANCH[0] + 170, BRANCH[1] - 170, "Miau!", pop_in(u, ka + 0.3) * 0.8, tail=(-0.5, 1), size=50))
    if u > es_:
        ui.append(lambda c: say(c, 360, 880, ["Bleib für immer", "da oben!"], pop_in(u, es_), tail=(-0.3, 1), size=56))
    if u > bl:
        ui.append(lambda c: wobble_text(c, "WAS?!", 860, 1000, 100 * pop_in(u, bl), WHITE, t, sw=12))
    LAB.append(lambda c: wobble_text(c, "FÜR IMMER?!", 540, 1730, 130 * eback(prog(u, es_ + 0.4, es_ + 0.65)), RED, t, sw=16) if u > es_ + 0.4 else
               wobble_text(c, "HOCH OBEN!", 540, 1730, 130 * eback(prog(u, ka + 0.6, ka + 0.85)), WHITE, t, sw=16) if u > ka + 0.6 else None)
    return dict(world=w, ui=ui, cam=dict(z=lerp(1.25, 1.0, eio(prog(u, 0.2, ba + 0.3))), fx=lerp(BRANCH[0], 540, eio(prog(u, 0.2, ba + 0.3))),
                                         fy=lerp(BRANCH[1] + 150, 1050, eio(prog(u, 0.2, ba + 0.3)))))


def S13(t, u, d):
    """Kätzchen schwebt in Lenas Arme, Lena umarmt Bob."""
    w, ui = [], []
    sw = V(13, 58.2); ar = V(13, 61.2); um = V(13, 62.32)
    w.append(lambda c: park_bg(c, t))
    w.append(lambda c: big_tree(c, 560, t))
    q = eio(prog(u, sw - 0.1, ar))
    hug = eo(prog(u, um - 0.4, um + 0.1))
    lx = lerp(760, 500, hug)
    cx_ = lerp(BRANCH[0], lx - 20, q) + 50 * math.sin(q * math.pi * 2) * (1 - q)
    cy_ = lerp(BRANCH[1] - 5, FLOOR - 170, q)
    pl = lena(x=lx, s=0.56, mirror=True, look=(0, -1) if u < ar else (-1, 0), mouth="o" if u < ar - 0.3 else "grin", ma=1.2, happy=u > ar,
              arm_l=-1.2 if u < um - 0.3 else -1.0, arm_r=1.2 if u < um - 0.3 else 1.6, blush=0.6 * prog(u, ar, um), rot=-0.12 * hug)
    p = bob(x=360, s=0.58, look=(1, -0.3), mouth="grin", ma=1.2, happy=u > um, blush=0.9 * hug, es=1.0 + 0.3 * hug)
    w.append(X(p))
    w.append(X(pl))
    ui.append(lambda c: sparkle_path(c, t, BRANCH[0], BRANCH[1], lx - 20, FLOOR - 200, q + 0.1) if q < 0.98 else None)
    if q > 0.02:
        ui.append(lambda c: cat(c, cx_, cy_ + 170 * 0.25 if q > 0.98 else cy_, 0.25, t, 0.4, look=(0, 0.3), happy=q > 0.98))
    else:
        w.append(lambda c: cat(c, BRANCH[0], BRANCH[1] - 5, 0.28, t))
    if u > um:
        ui.append(lambda c: hearts_burst(c, t, ST[13] + um, 430, 1050, 12))
        ui.append(lambda c: wobble_text(c, "DANKE, BOB!", 540, 820, 90 * pop_in(u, um), PINK, t, sw=12))
    LAB.append(lambda c: wobble_text(c, "UMARMUNG!", 540, 1730, 140 * eback(prog(u, um, um + 0.25)), PINK, t, sw=18) if u > um else
               wobble_text(c, "ES SCHWEBT!", 540, 1730, 130 * eback(prog(u, sw, sw + 0.25)), YEL, t, sw=16) if u > sw else None)
    return dict(world=w, ui=ui, cam=dict(z=lerp(1.0, 1.25, eio(prog(u, ar - 0.3, um + 0.5))), fx=lerp(lerp(BRANCH[0], 600, q), 470, eio(prog(u, ar, um))),
                                         fy=lerp(lerp(BRANCH[1] + 250, 1150, q), 1050, eio(prog(u, ar, um)))))


def S14(t, u, d):
    """Kevin schnappt sich die Kerze."""
    w, ui = [], []
    sn = V(14, 63.84); ke = V(14, 64.76); br = V(14, 65.28); rc = V(14, 66.52)
    w.append(lambda c: plaza_bg(c, t))
    w.append(lambda c: fountain(c, 980, t, 0.8))
    grab = prog(u, sn, ke)
    kx = lerp(1250, 700, eo(grab))
    pk = kev(x=kx, s=0.6, mirror=True, look=(-1, 0) if u < br else (0, -0.3), mouth="grin" if u < br else "o", ma=1.5 if u > br else 1.1,
             brow=-0.8, arm_l=-2.6 if u > ke else -0.4, arm_r=0.4 if u > ke else -1.6, rage=0.3 * prog(u, br, br + 0.3))
    if grab < 1:
        walk(pk, u, 22, 0.55); pk["arm_r"] = -1.6
    w.append(X(pk))
    pl = lena(x=150, s=0.54, look=(1, 0), mouth="o", ma=1.3, es=1.5, brow=0.8, arm_l=-0.6, arm_r=0.6)
    p = bob(x=340, s=0.58, look=(1, 0), mouth="o" if u > sn else "grin", ma=1.3, es=1.5 if u > sn else 1.0, brow=0.8 if u > sn else None,
            arm_l=-0.4, arm_r=-2.0 if u > ke else 0.3)
    w.append(X(pl)); w.append(X(p))
    # Kerze: erst neben Bob, dann in Kevins Hand
    if u < ke:
        cxx = lerp(520, kx - 150, eio(prog(u, ke - 0.3, ke))); cyy = 1150
    else:
        hx, hy = head_pos(pk)
        cxx = kx - 30; cyy = hy - 140
    ui.append(lambda c: magic_candle(c, cxx, cyy + 10 * math.sin(t * 3), 0.42, t, mood="talk" if u > ke else "smile", talk=0.6, flare=0.5 * prog(u, rc, rc + 0.3)))
    if u > br:
        ui.append(lambda c: say(c, 640, 640, ["Ich will der", "REICHSTE sein!"], pop_in(u, br + 0.2), tail=(0.2, 1), size=60, col=rgb("D7F5DD")))
    if u > sn and u < ke + 0.3:
        ui.append(lambda c: wobble_text(c, "SCHNAPP!", 540, 1000, 110 * pop_in(u, ke - 0.1), YEL, t, sw=14))
    LAB.append(lambda c: wobble_text(c, "REICH! REICH!", 540, 1730, 130 * eback(prog(u, rc, rc + 0.25)), GREEN, t, sw=16) if u > rc else
               wobble_text(c, "KEVIN!!!", 540, 1730, 150 * eback(prog(u, sn, sn + 0.25)), KEV, t, sw=18) if u > sn else
               text_out(c, "DOCH DA…", 540, 1730, 110 * pop_in(u, 0.05), WHITE, sw=14))
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[14] + ke, 0.12)],
                cam=dict(z=lerp(1.0, 1.15, eio(prog(u, br - 0.3, rc))), fx=lerp(600, 700, eio(prog(u, sn, ke))), fy=lerp(1080, 1000, eio(prog(u, br - 0.3, rc)))))


def S15(t, u, d):
    """Kevins Taschen leer, Münzregen für Bob."""
    w, ui = [], []
    ta = V(15, 68.72); le = V(15, 69.92); hi = V(15, 70.8); mu = V(15, 71.88); bo = V(15, 72.72)
    w.append(lambda c: plaza_bg(c, t))
    pk = kev(x=820, s=0.6, mirror=True, look=(0, 0.6) if u > le else (-1, 0), mouth="o" if u < le + 0.4 else "frown", ma=1.3, es=1.4,
             brow=0.8 if u < le + 0.4 else -0.7, arm_l=-0.9, arm_r=0.9, tears=0.7 * prog(u, mu, mu + 0.5), tt=t)
    w.append(lambda c: (draw_bob(c, pk), pockets(c, pk, pop_in(u, le - 0.1), t)))
    pile_k = eo(prog(u, hi + 0.4, bo + 0.5))
    p = bob(x=330, y=FLOOR - 200 * pile_k - abs(math.sin(t * 8)) * 40 * (u > mu), s=0.56, look=(0, -0.8) if u > hi else (1, 0),
            mouth="o" if u < mu else "grin", ma=1.3, es=1.5, happy=u > mu, arm_l=-2.5 if u > hi else -0.4, arm_r=2.5 if u > hi else 0.4)
    w.append(lambda c: gold_pile(c, 330, FLOOR + 20, pile_k))
    w.append(X(p))
    if u > le:
        hx, hy = head_pos(pk)
        q = prog(u, le, d)
        ui.append(lambda c: moth(c, hx - 60 + 200 * q + 40 * math.sin(t * 6), body_y(pk, 0.7) - 500 * q, t, 1 - prog(u, le + 2.5, le + 3.2)))
    ui.append(lambda c: coin_rain(c, t, ST[15] + hi - 0.3, 46, FLOOR - 150 * pile_k))
    ui.append(lambda c: float_candle(c, 980, 900, 0.4, t, mood="sly"))
    if u > bo:
        ui.append(lambda c: sparkle(c, 330 + 140 * math.sin(t * 3), 900, 30))
    LAB.append(lambda c: wobble_text(c, "ZURÜCK ZU BOB!", 540, 1730, 115 * eback(prog(u, mu, mu + 0.25)), GOLD, t, sw=16) if u > mu else
               wobble_text(c, "LEER!", 540, 1730, 170 * eback(prog(u, le, le + 0.25)), WHITE, t, sw=18) if u > le else None)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[15] + le, 0.12)],
                cam=dict(z=lerp(1.2, 1.0, eio(prog(u, hi - 0.3, hi + 0.5))), fx=lerp(800, 540, eio(prog(u, hi - 0.3, hi + 0.5))), fy=lerp(1100, 1020, eio(prog(u, hi - 0.3, hi + 0.5))),
                         rot=0.012 * math.sin(t * 25) * (hi < u < mu + 1)))


def S16(t, u, d):
    """Nacht: die Kerze flackert und flüstert – Cliffhanger."""
    w, ui = [], []
    fk = V(16, 73.92); fl = V(16, 75.04); vo = V(16, 75.88); lz = V(16, 77.12); ri = V(16, 78.24)
    w.append(lambda c: plaza_bg(c, t, 1.0))
    p = bob(x=330, s=0.6, look=(1, -0.2), mouth="o" if u > vo else "smile", ma=1.0, es=1.0 if u < ri else 1.7, brow=0.8 if u > vo else None,
            sweat=1 if u > lz else 0, blush=0.0, arm_l=-0.3, arm_r=0.3 if u < ri else -2.2)
    w.append(X(p))
    flick = prog(u, fk, fk + 0.3) * (1 - prog(u, fl, fl + 0.3))
    ui.append(lambda c: magic_candle(c, 760, 1300, 0.95, t, flare=0.3, mood="talk" if u > vo else "sly", talk=0.5, flick=flick))
    if u > vo:
        ui.append(lambda c: say(c, 520, 770, ["Dein letzter Wunsch wird", "RICHTIG herum wahr!"], pop_in(u, vo + 0.1) * 0.9, tail=(0.4, 1), size=54, col=rgb("FFF3B0")))
    ui.append(lambda c: heart(c, 0, 0, 0) if False else None)
    LAB.append(lambda c: wobble_text(c, "RICHTIG HERUM!", 540, 1730, 120 * eback(prog(u, ri, ri + 0.25)), YEL, t, sw=16) if u > ri else
               wobble_text(c, "VORSICHT…", 540, 1730, 130 * eback(prog(u, vo, vo + 0.25)), RED, t, sw=16) if u > vo else
               text_out(c, "IN DER NACHT…", 540, 1730, 100 * pop_in(u, 0.05), WHITE, sw=14))
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0, 0, 0.05), 0.75), lambda c: flash(c, t, ST[16] + ri, 0.2, (1, 1, 0.7))],
                cam=dict(z=lerp(1.0, 1.3, eio(prog(u, fl, ri))) - 0.15 * eio(prog(u, ri, ri + 0.5)), fx=lerp(560, 640, eio(prog(u, fl, ri))), fy=lerp(1080, 980, eio(prog(u, fl, ri)))))


def S17(t, u, d):
    w, ui = [], []
    schreib = V(17, 81.16)
    folge = V(17, 82.72)
    w.append(lambda c: party_bg(c, t))
    kq = prog(u, 0, 0.3)

    def endcard(c):
        c.set_source_rgba(0.04, 0.04, 0.12, 0.75 * kq); c.paint()
        s1 = max(0.001, eback(prog(u, 0.05, 0.35)))
        text_out(c, "Was würdest DU dir", 540, 480, 70 * s1, WHITE)
        text_out(c, "WÜNSCHEN?", 540, 620, 130 * s1, YEL, sw=18)
        s2 = max(0.001, eback(prog(u, 0.4, 0.7)))
        p = bob(x=420, y=1180, s=0.5 * s2, look=(1, -0.2), mouth="grin", ma=1.2, happy=True, arm_l=-2.2, arm_r=2.2, blush=0.4)
        p["y"] -= abs(math.sin(t * 6)) * 30
        draw_bob(c, p)
        magic_candle(c, 720, 1180, 0.5 * s2, t, mood="smile")
        s3 = max(0.001, eback(prog(u, schreib, schreib + 0.3)))
        text_out(c, "Schreib's in die Kommentare!", 540, 1300, 56 * s3, YEL)
        s4 = max(0.001, eback(prog(u, folge, folge + 0.3)))
        pul = 1 + 0.06 * math.sin(max(0, u - folge - 0.3) * 8)
        c.save(); c.translate(540, 1440); c.scale(s4 * pul, s4 * pul)
        rrect(c, -330, -75, 660, 150, 75); fill_out(c, RED, 8)
        c.restore()
        text_out(c, "+ Folge Bob", 540, 1465, 72 * s4 * pul, WHITE, sw=10)
    return dict(world=w, ui=ui, cam=dict(z=1.0), post=[endcard])


FNS = [S0, S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16, S17]
IMPACTS += [(VA(0, 3.68), 0.3), (VA(2, 13.08), 0.3), (VA(3, 15.04), 0.6), (VA(5, 22.347), 0.4), (VA(6, 28.88), 0.3),
            (VA(7, 34.12) + 0.4, 0.6), (VA(10, 43.68), 0.3), (VA(11, 49.16), 0.3), (VA(14, 64.76), 0.4), (VA(15, 69.92), 0.4),
            (VA(15, 71.12), 0.3), (VA(16, 78.24), 0.4)]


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
    for f in r.get("ui", []):
        f(ctx)
    ctx.restore()
    for f in r.get("post", []):
        f(ctx)
    for f in LAB:
        if f:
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
        os.makedirs("stills33", exist_ok=True)
        for ts in sys.argv[2:]:
            render_png(float(ts), f"stills33/f_{float(ts):05.2f}.png")
    elif sys.argv[1] == "st":
        print(ST, DUR)
    else:
        render_range(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
