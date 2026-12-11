#!/usr/bin/env python3
"""Was wäre, wenn es nur noch einen einzigen Tag Winter gäbe – und Bob ihn verpasst? (>60 s)

Neu: Riesen-Schneeflocke über der Stadt, Retro-Radio mit Schallwellen, 24-h-Countdown, Schlitten, Bommelmütze,
Schneeballkanone, Doppelglocken-Wecker mit herausspringender Feder, Schmelz-Stadt mit tropfenden Dächern,
Dächer-Parkour in Zipfelmütze, schmelzender Schneemann mit Karottennase, Matsch-Hang, Kevins Schnee-Stand (100 €/Glas),
grüner Mitternachtspark mit Laterne, Träne die zur Schneeflocke gefriert, Gedankenwolke, Nachtlauf mit leuchtendem Glas,
Lenas Krankenzimmer mit Fieberthermometer, Schnee im Zimmer, Mini-Schneemann auf der Fensterbank,
schwebender Schneemann am Fenster, Schneefall über der ganzen Stadt."""
import sys, os, math, random, subprocess
import cairo
import bob as B
from bob import (W, H, FPS, FLOOR, rgb, clamp, lerp, prog, eo, ei, eio, eback, bob, walk, draw_bob,
                 sparkle, heart, text_out, rrect, fill_out, line, background, head_pos, hearts_burst,
                 star, coin_burst, OUT, WHITE, YEL, GOLD, GREEN, GREY, RED, BLUE, PINK, TEAR, SKIN, FONT)
from bob12 import vignette, LENA, KEV
from bob13 import flash
from bob14 import say, pop_in, wobble_text
from bob25 import lerp_c
from bob20 import jar
from bob34 import bed, blanket, zzz

try:
    from vo35_segments import SEGS
except Exception:
    SEGS = [(i * 4.0, i * 4.0 + 3.8) for i in range(18)]

PADS = [0.5] * 17 + [1.8]
PADS[0] = 0.4; PADS[3] = 0.6; PADS[6] = 0.6; PADS[8] = 0.6; PADS[9] = 0.7; PADS[10] = 0.8
PADS[12] = 0.6; PADS[13] = 0.6; PADS[15] = 0.6; PADS[16] = 1.2
VO_DELAY = 0.05
ST = [0.0]
for (a, b), pd in zip(SEGS, PADS):
    ST.append(round(ST[-1] + (b - a) + pd, 2))
DUR = ST[-1]


def V(i, vt):
    return VO_DELAY + vt - SEGS[i][0]


def F(i, f):
    return VO_DELAY + f * (SEGS[i][1] - SEGS[i][0])


def VA(i, vt):
    return ST[i] + V(i, vt)


def FA(i, f):
    return ST[i] + F(i, f)


WOOD = rgb("8B5A3C"); WOOD2 = rgb("6B4226")
SNOW = rgb("F4FAFF"); SNOWS = rgb("C9DFF2"); GRASS = rgb("63BF5E"); MUD = rgb("8A6A4A"); MUD2 = rgb("6E5238")
CARROT = rgb("FF8A1F"); ICEB = rgb("9FE6FF"); NIGHT = rgb("0B1030")
HOUSES = [rgb("FF8A80"), rgb("FFD180"), rgb("A5D6A7"), rgb("81D4FA"), rgb("CE93D8"), rgb("FFAB91")]


def X(p):
    return lambda c: draw_bob(c, p)


def lena(**kw):
    d = dict(body=LENA, bow=True); d.update(kw); return bob(**d)


def kev(**kw):
    d = dict(body=KEV, cap=True, euro=True); d.update(kw); return bob(**d)


def hand_pos(p, side=1):
    s = p["s"]; m = -1 if p["mirror"] else 1
    a = p["arm_r"] if side > 0 else p["arm_l"]
    x = p["x"] + s * p["sx"] * m * (side * 122 + math.sin(a) * 172)
    y = p["y"] + s * p["sy"] * (-240 + p["sit"] * 110 - 92 + math.cos(a) * 172)
    return x, y


# ------------------------------------------------------------------ Kleidung
def beanie(c, p, col=BLUE, k=1.0, cap=False, t=0.0):
    """Bommelmütze (cap=False) oder Zipfelmütze (cap=True) auf Bobs Kopf."""
    if k <= 0.01:
        return
    hx, hy = head_pos(p)
    s = p["s"]
    c.save(); c.translate(hx, hy - (1 - k) * 250 * s); c.rotate(p.get("head_rot", 0.0)); c.scale(s, s)
    if cap:
        sw = 30 * math.sin(t * 9)
        c.new_path(); c.move_to(-150, -60); c.curve_to(-120, -230, 60, -250, 140, -150)
        c.curve_to(220, -110 + sw * 0.5, 250, -40 + sw, 230, 40 + sw); c.curve_to(190, -30, 160, -70, 150, -60); c.close_path()
        fill_out(c, rgb("5E7CE2"), 9)
        for k2 in range(3):
            c.new_path(); c.arc(-60 + k2 * 70, -150 + k2 * 10, 12, 0, 2 * math.pi); c.set_source_rgb(*YEL); c.fill()
        rrect(c, -165, -85, 330, 52, 26); fill_out(c, WHITE, 8)
        c.new_path(); c.arc(232, 52 + sw, 34, 0, 2 * math.pi); fill_out(c, WHITE, 7)
    else:
        c.new_path(); c.arc(0, -40, 160, math.pi * 1.04, math.pi * 1.96); c.close_path(); fill_out(c, col, 9)
        for k2 in range(-2, 3):
            line(c, [(k2 * 50, -190 + abs(k2) * 18), (k2 * 58, -80)], 6, lerp_c(col, WHITE, 0.35))
        rrect(c, -170, -95, 340, 62, 30); fill_out(c, lerp_c(col, WHITE, 0.5), 8)
        c.new_path(); c.arc(0, -215, 44, 0, 2 * math.pi); fill_out(c, WHITE, 7)
    c.restore()


# ------------------------------------------------------------------ Hintergründe
def sky(c, top, bot):
    g = cairo.LinearGradient(0, -700, 0, FLOOR)
    g.add_color_stop_rgb(0, *top); g.add_color_stop_rgb(1, *bot)
    c.rectangle(-900, -900, W + 1800, FLOOR + 900); c.set_source(g); c.fill()


def stars(c, t, a, seed=6, n=30):
    if a <= 0.01:
        return
    r = random.Random(seed)
    for k in range(n):
        star(c, r.uniform(-300, 1380), r.uniform(-500, 820), r.uniform(5, 11), 0, WHITE, a * (0.5 + 0.5 * math.sin(t * 3 + k)))


def snowfall(c, t, a=1.0, n=60, seed=8, x0=-400, x1=W + 400, y0=-600, y1=H + 200, big=1.0):
    if a <= 0.01:
        return
    rnd = random.Random(seed)
    for i in range(n):
        sp = rnd.uniform(90, 220)
        x = x0 + (rnd.uniform(0, x1 - x0) + math.sin(t * 1.5 + i) * 40) % (x1 - x0)
        y = y0 + (rnd.uniform(0, y1 - y0) + t * sp) % (y1 - y0)
        r = rnd.uniform(5, 12) * big
        c.new_path(); c.arc(x, y, r, 0, 2 * math.pi); c.set_source_rgba(1, 1, 1, 0.85 * a); c.fill()


def town(c, t, snow=0.0, slush=0.0, night=0.0, off=0.0, drip=0.0, lit=None):
    """Häuserzeile mit Dächern. snow = Schneedecke, slush = Matsch/Schmelze, night = Nacht."""
    top = lerp_c(lerp_c(rgb("7FD0FF"), rgb("A9C3DE"), snow * (1 - slush)), NIGHT, night)
    bot = lerp_c(lerp_c(rgb("E6F7FF"), rgb("EEF4FA"), snow), rgb("2A2F5B"), night)
    sky(c, top, bot)
    stars(c, t, night)
    if night > 0.3:
        c.new_path(); c.arc(860, 120, 70, 0, 2 * math.pi); c.set_source_rgba(*rgb("FFF4C2"), night); c.fill()
        c.new_path(); c.arc(835, 100, 62, 0, 2 * math.pi); c.set_source_rgb(*top); c.fill()
    elif slush > 0.3:
        c.new_path(); c.arc(200, 150, 90, 0, 2 * math.pi); c.set_source_rgb(*rgb("FFD54A")); c.fill()
        for k in range(12):
            an = k * math.pi / 6 + t * 0.4
            line(c, [(200 + math.cos(an) * 115, 150 + math.sin(an) * 115), (200 + math.cos(an) * 160, 150 + math.sin(an) * 160)], 9, rgb("FFD54A"))
    k0 = int(math.floor(off / 260)) - 3
    for k in range(k0, k0 + 10):
        hx = k * 260 - off + 130
        hh = 420 + 110 * ((k * 7) % 3)
        base = FLOOR - 40
        col = lerp_c(HOUSES[k % 6], rgb("2E3358"), night * 0.75)
        rrect(c, hx - 115, base - hh, 230, hh + 40, 0); fill_out(c, col, 7)
        rt = base - hh - 130
        c.new_path(); c.move_to(hx - 140, base - hh); c.line_to(hx, rt); c.line_to(hx + 140, base - hh); c.close_path()
        fill_out(c, lerp_c(rgb("B5655A"), rgb("3A2440"), night * 0.6), 7)
        cap = snow * (1 - slush * 0.85)
        if cap > 0.02:
            c.new_path(); c.move_to(hx - 148, base - hh + 4); c.line_to(hx, rt - 10 * cap)
            c.line_to(hx + 148, base - hh + 4)
            for j in range(6):
                xx = hx + 148 - j * 49
                c.curve_to(xx - 10, base - hh + 4 + 22 * cap, xx - 40, base - hh + 4 + 22 * cap, xx - 49, base - hh + 4)
            c.close_path(); fill_out(c, SNOW, 6)
        for wy in range(int(base - hh + 60), int(base - 120), 130):
            for wx in (-70, 25):
                on = night > 0.3 and (lit is None or (k * 3 + wy) % 5 != 0)
                rrect(c, hx + wx, wy, 45, 70, 12); fill_out(c, rgb("FFD866") if on else lerp_c(rgb("FFF6D6"), rgb("1E2240"), night), 5)
        if drip > 0.01:
            for j in range(3):
                ph = (t * 1.3 + j * 0.33 + k * 0.17) % 1
                dx = hx - 140 + j * 140
                c.new_path(); c.save(); c.translate(dx, base - hh + 10 + ph * (hh - 20)); c.scale(0.7, 1)
                c.arc(0, 0, 9, 0, 2 * math.pi); c.restore(); c.set_source_rgba(*ICEB, drip * (1 - ph * 0.6)); c.fill()
    gcol = lerp_c(lerp_c(lerp_c(GRASS, SNOW, snow), MUD, slush * snow), rgb("1E3A2A"), night * 0.6)
    c.rectangle(-900, FLOOR - 40, W + 1800, H + 900); c.set_source_rgb(*gcol); c.fill()
    line(c, [(-900, FLOOR - 40), (W + 900, FLOOR - 40)], 6)
    if snow > 0.3 and slush < 0.5:
        r = random.Random(2)
        for k in range(14):
            bx = r.uniform(-300, 1400) - off % 1700
            c.new_path(); c.save(); c.translate(bx, FLOOR + r.uniform(40, 400)); c.scale(1, 0.35); c.arc(0, 0, r.uniform(60, 120), math.pi, 2 * math.pi); c.restore()
            c.set_source_rgba(*SNOWS, 0.6); c.fill()
    if slush > 0.2:
        r = random.Random(4)
        for k in range(8):
            px = (r.uniform(-300, 1600) - off) % 1900 - 400
            py = FLOOR + r.uniform(60, 420)
            c.new_path(); c.save(); c.translate(px, py); c.scale(r.uniform(90, 160), 28); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore()
            c.set_source_rgba(*lerp_c(rgb("7FB6E0"), rgb("2A3A6A"), night), 0.8 * slush); c.fill()


def lamp(c, x, on=1.0, t=0.0):
    if on > 0.01:
        g = cairo.RadialGradient(x, FLOOR - 700, 10, x, FLOOR - 700, 520)
        g.add_color_stop_rgba(0, 1, 0.92, 0.6, 0.55 * on); g.add_color_stop_rgba(1, 1, 0.9, 0.5, 0)
        c.new_path(); c.arc(x, FLOOR - 700, 520, 0, 2 * math.pi); c.set_source(g); c.fill()
    line(c, [(x, FLOOR - 30), (x, FLOOR - 680)], 18, rgb("2A2E3C"))
    c.new_path(); c.move_to(x - 55, FLOOR - 690); c.line_to(x + 55, FLOOR - 690); c.line_to(x + 35, FLOOR - 760); c.line_to(x - 35, FLOOR - 760); c.close_path()
    fill_out(c, rgb("FFE9A0") if on > 0.3 else rgb("555A66"), 6)


def bench(c, x, y=FLOOR):
    rrect(c, x - 230, y - 400, 460, 36, 10); fill_out(c, WOOD, 7)
    rrect(c, x - 230, y - 330, 460, 36, 10); fill_out(c, WOOD, 7)
    rrect(c, x - 250, y - 200, 500, 40, 10); fill_out(c, WOOD, 7)
    for lx in (x - 200, x + 200):
        line(c, [(lx, y - 400), (lx, y)], 16, rgb("2A2E3C"))


def tree(c, x, t, s=1.0, snowk=0.0, green=0.0, night=0.0):
    c.save(); c.translate(x, FLOOR - 40); c.scale(s, s)
    rrect(c, -40, -520, 80, 520, 16); fill_out(c, lerp_c(WOOD, rgb("3A2A20"), night * 0.6), 8)
    for an, ln in ((-0.7, 220), (0.6, 240), (-0.2, 200), (0.2, 180)):
        line(c, [(0, -380), (math.sin(an) * ln, -380 - math.cos(an) * ln)], 18, lerp_c(WOOD, rgb("3A2A20"), night * 0.6))
        if snowk > 0.05:
            line(c, [(0, -390), (math.sin(an) * ln * 0.9, -390 - math.cos(an) * ln * 0.9)], 9, SNOW, snowk)
    if green > 0.01:
        for dx, dy, rr in ((-120, -600, 150), (110, -620, 160), (0, -720, 150)):
            c.new_path(); c.arc(dx + 5 * math.sin(t * 1.5 + dx), dy, rr * green, 0, 2 * math.pi)
            fill_out(c, lerp_c(rgb("5CC46A"), rgb("1F5A34"), night * 0.7), 8)
    c.restore()


def room(c, t, wall, floor_col, night=0.0, win=(800, 380, 360, 420), outside=None, curtain=RED, dots=WHITE):
    c.rectangle(-900, -900, W + 1800, FLOOR + 900); c.set_source_rgb(*lerp_c(wall, rgb("1E2246"), night * 0.75)); c.fill()
    for i in range(-10, 24):
        for j in range(-6, 18):
            if (i + j) % 2 == 0:
                c.new_path(); c.arc(i * 90 + 45, j * 90 + 20, 7, 0, 2 * math.pi); c.set_source_rgba(*dots, 0.18 * (1 - night * 0.6)); c.fill()
    if win:
        wx, wy, ww, wh = win
        rrect(c, wx - ww / 2 - 22, wy - 22, ww + 44, wh + 44, 18); fill_out(c, WOOD2, 9)
        c.save(); c.rectangle(wx - ww / 2, wy, ww, wh); c.clip()
        if outside:
            sc = ww / 1080.0
            c.save(); c.translate(wx - ww / 2, wy); c.scale(sc, sc); c.translate(0, -430)
            outside(c)
            c.restore()
        c.restore()
        line(c, [(wx, wy), (wx, wy + wh)], 12, WOOD2); line(c, [(wx - ww / 2, wy + wh / 2), (wx + ww / 2, wy + wh / 2)], 12, WOOD2)
        rrect(c, wx - ww / 2 - 50, wy + wh + 10, ww + 100, 36, 10); fill_out(c, WOOD, 7)
        for sg in (-1, 1):
            c.new_path(); x0 = wx + sg * (ww / 2 + 40)
            c.move_to(x0, wy - 50); c.line_to(x0 - sg * 80, wy - 50)
            c.curve_to(x0 - sg * 50, wy + 200, x0 - sg * 100, wy + 300, x0 - sg * 30, wy + wh + 60); c.line_to(x0, wy + wh + 60); c.close_path()
            fill_out(c, lerp_c(curtain, rgb("3A1E3E"), night * 0.6), 7)
        line(c, [(wx - ww / 2 - 70, wy - 50), (wx + ww / 2 + 70, wy - 50)], 12, WOOD2)
    c.rectangle(-900, FLOOR, W + 1800, H + 900); c.set_source_rgb(*lerp_c(floor_col, rgb("2E2420"), night * 0.7)); c.fill()
    for x in range(-900, W + 900, 140):
        line(c, [(x, FLOOR), (x - 80, H + 300)], 4, lerp_c(lerp_c(floor_col, OUT, 0.2), rgb("221A16"), night * 0.7), 0.7)
    line(c, [(-900, FLOOR), (W + 900, FLOOR)], 6)


# ------------------------------------------------------------------ Requisiten
def snowflake(c, x, y, r, rot=0.0, a=1.0, glow=0.0, col=WHITE):
    if r <= 0.5 or a <= 0.01:
        return
    if glow > 0.01:
        g = cairo.RadialGradient(x, y, 2, x, y, r * 2.6)
        g.add_color_stop_rgba(0, 0.75, 0.95, 1, 0.8 * glow * a); g.add_color_stop_rgba(1, 0.75, 0.95, 1, 0)
        c.new_path(); c.arc(x, y, r * 2.6, 0, 2 * math.pi); c.set_source(g); c.fill()
    c.save(); c.translate(x, y); c.rotate(rot)
    for pass_, (lw, colr) in enumerate(((r * 0.2, OUT), (r * 0.1, col))):
        for k in range(6):
            an = k * math.pi / 3
            ca, sa = math.cos(an), math.sin(an)
            line(c, [(0, 0), (ca * r, sa * r)], lw, colr, a)
            for f in (0.5, 0.75):
                bx, by = ca * r * f, sa * r * f
                for sg in (-1, 1):
                    an2 = an + sg * 0.8
                    line(c, [(bx, by), (bx + math.cos(an2) * r * 0.28, by + math.sin(an2) * r * 0.28)], lw, colr, a)
    c.restore()


def carrot(c, x, y, rot, s=1.0):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    c.new_path(); c.move_to(0, -16); c.line_to(95, 0); c.line_to(0, 16); c.close_path(); fill_out(c, CARROT, 5)
    for k in (25, 50):
        line(c, [(k, -10 + k * 0.1), (k, -2)], 3, rgb("C0601A"))
    c.restore()


def snowman(c, x, y, s, t, nose=1.0, melt=0.0, mouth="smile", look=(0, 0), glow=0.0, wave=0.0, hat=True, blink=1.0, sweat=0.0, a=1.0):
    """Schneemann, (x, y) = Boden. Höhe bei s=1 ≈ 720."""
    if s <= 0.01:
        return
    if melt > 0.01:
        c.new_path(); c.save(); c.translate(x, y); c.scale(220 * s * (1 + melt), 30 * s); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore()
        c.set_source_rgba(*rgb("7FB6E0"), 0.8 * melt); c.fill()
    if glow > 0.01:
        g = cairo.RadialGradient(x, y - 380 * s, 20, x, y - 380 * s, 650 * s)
        g.add_color_stop_rgba(0, 0.75, 0.95, 1, 0.7 * glow); g.add_color_stop_rgba(1, 0.75, 0.95, 1, 0)
        c.new_path(); c.arc(x, y - 380 * s, 650 * s, 0, 2 * math.pi); c.set_source(g); c.fill()
    c.save(); c.translate(x, y); c.scale(s, s * (1 - 0.3 * melt))
    # Stockarme
    for sg in (-1, 1):
        an = sg * (1.1 - (0.9 + 0.4 * math.sin(t * 10)) * wave * (sg > 0))
        bx, by = sg * 100, -400
        ex, ey = bx + math.sin(an) * 220, by - math.cos(an) * 220 + 120
        line(c, [(bx, by), (ex, ey)], 14, WOOD2)
        line(c, [(lerp(bx, ex, 0.7), lerp(by, ey, 0.7)), (lerp(bx, ex, 0.7) + sg * 40, lerp(by, ey, 0.7) - 50)], 10, WOOD2)
    for cy, r in ((-150, 160), (-390, 115), (-560, 85)):
        c.new_path(); c.save(); c.translate(0, cy); c.scale(1 + 0.25 * melt * (cy == -150), 1); c.arc(0, 0, r, 0, 2 * math.pi); c.restore()
        fill_out(c, SNOW, 8)
        c.new_path(); c.arc(r * 0.18, cy + r * 0.15, r * 0.82, -0.2, 1.6); c.set_source_rgba(*SNOWS, 0.6); c.set_line_width(r * 0.16); c.stroke()
    for by in (-430, -380, -330):
        c.new_path(); c.arc(0, by, 11, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
    # Schal
    rrect(c, -100, -495, 200, 40, 18); fill_out(c, RED, 6)
    c.save(); c.translate(55, -470); c.rotate(0.25 + 0.15 * math.sin(t * 4))
    rrect(c, -18, 0, 40, 130, 14); fill_out(c, RED, 6)
    c.restore()
    # Gesicht
    lx, ly = look[0] * 8, look[1] * 6
    for ex in (-32, 32):
        c.new_path(); c.save(); c.translate(ex + lx, -590 + ly); c.scale(1, max(0.12, blink)); c.arc(0, 0, 12, 0, 2 * math.pi); c.restore(); c.set_source_rgb(*OUT); c.fill()
    if mouth == "smile":
        for k in range(5):
            an = math.pi * (0.2 + 0.15 * k)
            c.new_path(); c.arc(math.cos(an) * 45, -555 + math.sin(an) * 35, 6, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
    elif mouth == "frown":
        for k in range(5):
            an = math.pi * (1.2 + 0.15 * k)
            c.new_path(); c.arc(math.cos(an) * 40, -505 + math.sin(an) * 28, 6, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
    elif mouth == "o":
        c.new_path(); c.arc(0, -525, 14, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
    if nose > 0.5:
        carrot(c, 0, -565, 0.05, 1.0)
    if sweat > 0.01:
        for k in range(2):
            ph = (t * 1.5 + k * 0.5) % 1
            c.new_path(); c.save(); c.translate(-80 + k * 160, -600 + ph * 80); c.scale(0.7, 1); c.arc(0, 0, 12, 0, 2 * math.pi); c.restore()
            c.set_source_rgba(*ICEB, sweat * (1 - ph)); c.fill()
    if hat:
        rrect(c, -95, -655, 190, 22, 8); fill_out(c, rgb("2A2A3A"), 6)
        rrect(c, -62, -760, 124, 110, 10); fill_out(c, rgb("2A2A3A"), 6)
        rrect(c, -62, -680, 124, 20, 4); c.set_source_rgb(*RED); c.fill()
    c.restore()


def radio(c, x, y, s, t, on=1.0):
    c.save(); c.translate(x, y); c.scale(s, s)
    if on > 0.01:
        for k in range(3):
            ph = (t * 1.4 + k / 3) % 1
            c.new_path(); c.arc(80, -130, 140 + 220 * ph, -1.1, 0.2); c.set_source_rgba(*YEL, on * (1 - ph)); c.set_line_width(10); c.stroke()
    line(c, [(-90, -200), (-170, -330 + 6 * math.sin(t * 6))], 8, GREY)
    c.new_path(); c.arc(-170, -330 + 6 * math.sin(t * 6), 12, 0, 2 * math.pi); fill_out(c, RED, 4)
    sq = 1 + 0.03 * math.sin(t * 20) * on
    c.scale(sq, 1 / sq)
    rrect(c, -170, -210, 340, 210, 36); fill_out(c, rgb("E07A3E"), 8)
    c.new_path(); c.arc(-75, -105, 70, 0, 2 * math.pi); fill_out(c, rgb("F3D9A4"), 6)
    for k in range(-2, 3):
        line(c, [(-75 + k * 22, -160 + abs(k) * 6), (-75 + k * 22, -50 - abs(k) * 6)], 5, rgb("B5865A"))
    rrect(c, 20, -170, 120, 50, 10); fill_out(c, rgb("FFF6D6"), 5)
    line(c, [(40 + 70 * (0.5 + 0.5 * math.sin(t * 0.7)), -165), (40 + 70 * (0.5 + 0.5 * math.sin(t * 0.7)), -125)], 5, RED)
    for kx in (45, 115):
        c.new_path(); c.arc(kx, -70, 22, 0, 2 * math.pi); fill_out(c, rgb("6B4226"), 5)
    c.restore()


def alarm_clock(c, x, y, s, t, hour=3.0, broken=0.0, ring=0.0, spring_t=0.0):
    c.save(); c.translate(x + 8 * math.sin(t * 60) * ring, y); c.scale(s, s)
    for sg in (-1, 1):
        line(c, [(sg * 70, -20), (sg * 95, 10)], 14)
        bo = (1 if sg > 0 else 0) * broken
        c.save(); c.translate(sg * 85 + bo * 60, -230 + bo * 120); c.rotate(sg * 0.5 + bo * 1.8)
        c.new_path(); c.arc(0, 0, 50, math.pi, 2 * math.pi); c.close_path(); fill_out(c, GOLD, 6)
        c.restore()
    line(c, [(0, -230), (0, -200)], 10)
    c.new_path(); c.arc(0, -110, 115, 0, 2 * math.pi); fill_out(c, RED, 9)
    c.new_path(); c.arc(0, -110, 90, 0, 2 * math.pi); fill_out(c, rgb("FFF6E0"), 6)
    for k in range(12):
        a = k / 12 * 2 * math.pi
        line(c, [(math.sin(a) * 72, -110 - math.cos(a) * 72), (math.sin(a) * 82, -110 - math.cos(a) * 82)], 5, OUT)
    ha = hour / 12 * 2 * math.pi; ma = (hour % 1) * 2 * math.pi
    line(c, [(0, -110), (math.sin(ha) * 45, -110 - math.cos(ha) * 45)], 10, OUT)
    line(c, [(0, -110), (math.sin(ma) * 68, -110 - math.cos(ma) * 68)], 6, OUT)
    c.new_path(); c.arc(0, -110, 9, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
    if broken > 0.01:
        line(c, [(-30, -190), (-5, -140), (-40, -100), (-10, -50)], 5, OUT, broken)
        ext = 200 * eback(clamp(broken * 1.5)) + 25 * math.sin(spring_t * 25) * math.exp(-spring_t * 3)
        pts = []
        for k in range(13):
            pts.append((18 * (1 if k % 2 else -1), -225 - ext * k / 12))
        line(c, pts, 7, GREY)
        c.new_path(); c.arc(0, -230 - ext, 16, 0, 2 * math.pi); fill_out(c, GREY, 5)
    c.restore()


def sled(c, x, y, s=1.0, rot=0.0):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    c.new_path(); c.move_to(-200, 0); c.line_to(170, 0); c.curve_to(240, 0, 250, -70, 205, -80)
    c.set_source_rgb(*OUT); c.set_line_width(22); c.stroke()
    c.new_path(); c.move_to(-200, 0); c.line_to(170, 0); c.curve_to(240, 0, 250, -70, 205, -80)
    c.set_source_rgb(*RED); c.set_line_width(12); c.stroke()
    for lx in (-150, 0, 140):
        line(c, [(lx, 0), (lx, -60)], 12, WOOD2)
    rrect(c, -210, -95, 400, 40, 12); fill_out(c, WOOD, 7)
    for k in range(4):
        line(c, [(-170 + k * 100, -90), (-170 + k * 100, -60)], 4, WOOD2)
    c.restore()


def snow_cannon(c, x, y, s, t, recoil=0.0, balls=True):
    c.save(); c.translate(x, y); c.scale(s, s)
    if balls:
        for k, (bx, by) in enumerate(((-210, -30), (-150, -30), (-180, -80), (-90, -30))):
            c.new_path(); c.arc(bx, by, 32, 0, 2 * math.pi); fill_out(c, SNOW, 5)
    c.save(); c.translate(-30 * recoil, -150); c.rotate(-0.55)
    rrect(c, -50, -60, 270, 120, 50); fill_out(c, rgb("7A8499"), 8)
    rrect(c, 200, -75, 50, 150, 16); fill_out(c, rgb("5A6378"), 7)
    for k in range(3):
        line(c, [(-10 + k * 60, -55), (-10 + k * 60, 55)], 5, rgb("5A6378"))
    c.restore()
    for wx in (-50, 70):
        c.new_path(); c.arc(wx, -40, 60, 0, 2 * math.pi); fill_out(c, WOOD, 8)
        for k in range(4):
            an = k * math.pi / 4 + t * 0.0
            line(c, [(wx - math.cos(an) * 50, -40 - math.sin(an) * 50), (wx + math.cos(an) * 50, -40 + math.sin(an) * 50)], 5, WOOD2)
    c.restore()


def snowball(c, x, y, r=34):
    c.new_path(); c.arc(x, y, r, 0, 2 * math.pi); fill_out(c, SNOW, 5)


def stand(c, x, t):
    # Schild
    line(c, [(x + 330, FLOOR - 40), (x + 330, FLOOR - 620)], 14, WOOD2)
    c.save(); c.translate(x + 330, FLOOR - 700); c.rotate(0.04 * math.sin(t * 2))
    rrect(c, -200, -70, 400, 150, 16); fill_out(c, rgb("FFF6D6"), 8)
    text_out(c, "SCHNEE", 0, -8, 58, RED, sw=7)
    text_out(c, "100 € / GLAS", 0, 55, 44, OUT, sw=0)
    c.restore()


def snow_jar(c, x, y, s, t, a=1.0, glow=0.8, open_=0.0, label=None):
    jar(c, x, y, s, col=rgb("E8F6FF"), fill=0.85, t=t, label=label, glow=glow, a=a)


def thermometer(c, x, y, rot=0.3):
    c.save(); c.translate(x, y); c.rotate(rot)
    rrect(c, 0, -8, 110, 16, 8); fill_out(c, WHITE, 4)
    rrect(c, 4, -4, 70, 8, 4); c.set_source_rgb(*RED); c.fill()
    c.new_path(); c.arc(108, 0, 13, 0, 2 * math.pi); fill_out(c, RED, 4)
    c.restore()


def think_cloud(c, x, y, rw, rh, k, bx, by, inner=None):
    if k <= 0.01:
        return
    for j, f in enumerate((0.25, 0.5, 0.75)):
        q = clamp(k * 3 - j)
        if q > 0:
            c.new_path(); c.arc(lerp(bx, x, f * 0.8), lerp(by, y + rh * 0.8, f), 16 + 14 * j * q, 0, 2 * math.pi); fill_out(c, WHITE, 6)
    q = eback(clamp(k * 1.4 - 0.3))
    if q <= 0.01:
        return
    c.save(); c.translate(x, y); c.scale(q, q)
    c.new_path()
    for j in range(12):
        an = j / 12 * 2 * math.pi
        c.arc(math.cos(an) * rw * 0.92, math.sin(an) * rh * 0.92, rw * 0.28, 0, 2 * math.pi); c.close_path()
    c.set_source_rgb(*OUT); c.save(); c.set_line_width(16); c.stroke_preserve(); c.restore(); c.set_source_rgb(1, 1, 1); c.fill()
    c.new_path(); c.save(); c.scale(rw, rh); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); c.set_source_rgb(1, 1, 1); c.fill()
    if inner:
        c.save(); c.new_path(); c.save(); c.scale(rw * 0.95, rh * 0.95); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); c.clip()
        inner(c)
        c.restore()
    c.restore()


def mud_splash(c, t, t0, x, y, n=14, power=1.0, col=MUD):
    d = t - t0
    if d < 0 or d > 1.2:
        return
    r = random.Random(17)
    for k in range(n):
        an = -math.pi / 2 + r.uniform(-1.2, 1.2)
        v = r.uniform(300, 700) * power
        px = x + math.cos(an) * v * d
        py = y + math.sin(an) * v * d + 900 * d * d
        c.new_path(); c.arc(px, py, r.uniform(10, 22) * (1 - d * 0.5), 0, 2 * math.pi); c.set_source_rgba(*col, 1 - d / 1.2); c.fill()


def puff(c, t, t0, x, y, n=10, col=WHITE, dur=0.8, rad=160):
    d = t - t0
    if d < 0 or d > dur:
        return
    q = d / dur
    r = random.Random(23)
    for k in range(n):
        an = k / n * 2 * math.pi + r.uniform(-0.2, 0.2)
        c.new_path(); c.arc(x + math.cos(an) * rad * eo(q), y + math.sin(an) * rad * eo(q), 30 * (1 - q) + 6, 0, 2 * math.pi)
        c.set_source_rgba(*col, 1 - q); c.fill()


def flake_burst(c, t, t0, x, y, n=16, dur=1.6, power=1.0):
    d = t - t0
    if d < 0 or d > dur:
        return
    r = random.Random(31)
    for k in range(n):
        an = r.uniform(0, 2 * math.pi); v = r.uniform(250, 650) * power
        px = x + math.cos(an) * v * eo(d / dur); py = y + math.sin(an) * v * eo(d / dur) + 80 * d
        snowflake(c, px, py, r.uniform(14, 30), d * 3 + k, 1 - d / dur)


# ------------------------------------------------------------------ Szenen-Hintergründe
BEDX = 300


def bob_room(c, t, night=0.0, outside=None):
    room(c, t, rgb("BFD8F2"), rgb("C9905F"), night=night, win=(810, 360, 360, 440), outside=outside, curtain=rgb("4A90E2"))


def lena_room(c, t, night=0.0, outside=None, win=(560, 330, 460, 520)):
    room(c, t, rgb("FFE3EE"), rgb("D9A878"), night=night, win=win, outside=outside, curtain=rgb("FF7AA8"), dots=rgb("FFFFFF"))


def nightstand(c, x, t):
    rrect(c, x - 90, FLOOR - 250, 180, 250, 14); fill_out(c, WOOD, 7)
    rrect(c, x - 70, FLOOR - 205, 140, 74, 10); fill_out(c, rgb("A87148"), 5)
    c.new_path(); c.arc(x, FLOOR - 168, 8, 0, 2 * math.pi); fill_out(c, GOLD, 3)


def in_bed(w, t, x=BEDX, who=bob, breathe=True, **kw):
    br = math.sin(t * 2.2) if breathe else 0.0
    d = dict(x=x - 60, y=FLOOR - 250, s=0.5, sit=1.0, look=(0.4, 0), arm_l=-0.3, arm_r=0.3); d.update(kw)
    p = who(**d)
    w.append(lambda c: bed(c, x))
    w.append(X(p))
    w.append(lambda c: blanket(c, x, breathe=br))
    return p


# ------------------------------------------------------------------ captions
CAPTIONS_RAW = [
    "Was wäre, wenn es nur noch *einen* *einzigen* *Tag* *Winter* gäbe?",
    "Radio: *Morgen* *Schnee* – aber nur *24* *Stunden!*",
    "Bob legt *Schlitten,* *Mütze* und *Schneeballkanone* bereit.",
    "Doch nachts bleibt sein *Wecker* *stehen…*",
    "Schon *Nachmittag* – der Schnee *schmilzt!*",
    "Im *Schlafanzug* über *tropfende* *Dächer!*",
    "Der Schneemann verliert seine *Karottennase.*",
    "Auf den *Schlitten* – und nur *Matsch!*",
    "*Kevin* verkauft den letzten Schnee: *100* *€* *pro* *Glas!*",
    "*Mitternacht.* Alles *grün.* Bob *weint.*",
    "Eine *Träne* gefriert zur *Schneeflocke!*",
    "Da denkt Bob an *Lena* – sie war *krank.*",
    "Flocke ins *Glas* – und *quer* *durch* *die* *Stadt!*",
    "Lena öffnet das Glas – es *schneit* *im* *Zimmer!*",
    "Ein *Mini-Schneemann* auf der *Fensterbank!*",
    "Doch dann *klopft* es am *Fenster…*",
    "„Wer den Winter *teilt,* bekommt ihn *zurück!“*",
]
CAPTIONS = [(ST[i], ST[i + 1], txt) for i, txt in enumerate(CAPTIONS_RAW)]
IMPACTS = []
LAB = []
SCR = []


# ------------------------------------------------------------------ scenes
def S0(t, u, d):
    """Hook: Riesen-Schneeflocke fällt auf die grüne Stadt – alles wird weiß."""
    w, ui = [], []
    hit = F(0, 0.5)
    sn = eo(prog(u, hit, hit + 0.5))
    w.append(lambda c: town(c, t, snow=sn))
    w.append(lambda c: tree(c, 120, t, 0.9, snowk=sn, green=1 - sn))
    w.append(lambda c: tree(c, 980, t, 0.8, snowk=sn, green=1 - sn))
    if u < hit:
        q = eio(prog(u, 0, hit))
        fy = lerp(-100, 1100, q)
        ui.append(lambda c: snowflake(c, 540 + 80 * math.sin(u * 3), fy, 150, u * 2.5, 1.0, glow=0.8))
    ui.append(lambda c: flake_burst(c, t, ST[0] + hit, 540, 1100, 22, 1.8, 1.4))
    ui.append(lambda c: snowfall(c, t, sn, 50))
    jump = u > hit + 0.2
    p = bob(x=540, s=0.62, look=(0, -1) if not jump else (0, 0.3), mouth="o" if not jump else "grin", ma=1.2,
            es=1.0 + 0.3 * prog(u, hit - 0.8, hit), arm_l=-2.4 if jump else -0.3, arm_r=2.4 if jump else 0.3, happy=jump and u > hit + 0.8)
    if jump:
        p["y"] -= abs(math.sin((u - hit) * 7)) * 120
    w.append(X(p))
    w.append(lambda c: beanie(c, p, BLUE, k=sn))
    LAB.append(lambda c: wobble_text(c, "NUR 1 TAG WINTER!", 540, 1730, 105 * eback(prog(u, hit, hit + 0.25)), WHITE, t, sw=16) if u > hit else
               text_out(c, "WAS WÄRE, WENN…", 540, 1730, 100 * pop_in(u, 0.0), WHITE, sw=14))
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[0] + hit, 0.25)],
                cam=dict(z=lerp(1.35, 1.0, eio(prog(u, 0, hit))) + 0.15 * eio(prog(u, hit, d)), fx=540,
                         fy=lerp(700, 1150, eio(prog(u, 0, hit)))))


def S1(t, u, d):
    """Radio: Morgen Schnee – nur 24 Stunden."""
    w, ui = [], []
    m = V(1, 6.08); h = V(1, 7.32)
    out = lambda c: town(c, t)
    w.append(lambda c: bob_room(c, t, outside=out))
    w.append(lambda c: (rrect(c, 140, FLOOR - 330, 330, 40, 10), fill_out(c, WOOD, 7), line(c, [(180, FLOOR - 290), (180, FLOOR)], 16, WOOD2),
                        line(c, [(430, FLOOR - 290), (430, FLOOR)], 16, WOOD2)))
    w.append(lambda c: radio(c, 300, FLOOR - 330, 0.9, t, on=1.0))
    happy = u > m
    p = bob(x=700, s=0.6, look=(-1, 0) if not happy else (0, 0), mouth="o" if not happy else "grin", ma=1.2, es=1.0 + 0.25 * (u > m),
            arm_l=-2.5 if happy else -0.2, arm_r=2.5 if happy else 0.9, brow_up=0)
    if happy:
        p["y"] -= abs(math.sin((u - m) * 8)) * 110
    w.append(X(p))
    if u > m - 0.15:
        SCR.append(lambda c: say(c, 400, 690, "MORGEN: SCHNEE!", pop_in(u, m - 0.15), tail=(-0.3, 1), size=64, col=rgb("FFF3B0")))
    if u > h:
        q = pop_in(u, h)
        SCR.append(lambda c: (c.save(), c.translate(760, 1000), c.scale(q, q), rrect(c, -190, -70, 380, 140, 30), fill_out(c, OUT, 6),
                              text_out(c, "24:00:00", 0, 26, 74, rgb("FF5A5A"), sw=0), c.restore()))
    LAB.append(lambda c: wobble_text(c, "NUR 24 STUNDEN!", 540, 1730, 110 * eback(prog(u, h, h + 0.25)), RED, t, sw=16) if u > h else
               text_out(c, "RADIO…", 540, 1730, 100 * pop_in(u, 0.05), WHITE, sw=14))
    return dict(world=w, ui=ui, cam=dict(z=lerp(1.3, 1.0, eio(prog(u, 0, m + 0.3))), fx=lerp(330, 540, eio(prog(u, 0.3, m + 0.4))),
                                         fy=lerp(1150, 1080, eio(prog(u, 0, m + 0.3)))))


def S2(t, u, d):
    """Schlitten, Mütze, Schneeballkanone."""
    w, ui = [], []
    a1 = F(2, 0.18); a2 = F(2, 0.42); a3 = F(2, 0.62)
    out = lambda c: town(c, t)
    w.append(lambda c: bob_room(c, t, outside=out))
    sx = lerp(-400, 250, eback(prog(u, a1, a1 + 0.5)))
    w.append(lambda c: sled(c, sx, FLOOR - 10, 0.9))
    cx = lerp(1400, 860, eo(prog(u, a3, a3 + 0.6)))
    w.append(lambda c: snow_cannon(c, cx, FLOOR, 0.9, t, recoil=math.exp(-max(0, u - a3 - 1.2) * 8) * (u > a3 + 1.2)))
    p = bob(x=560, s=0.6, look=(-1, 0) if u < a2 else ((1, 0) if u > a3 else (0, -0.3)), mouth="grin", ma=1.1, happy=a2 < u < a2 + 0.8,
            arm_l=-0.5 if u < a2 else -2.6, arm_r=0.5 if u < a3 else 1.6, blush=0.4)
    p["y"] -= abs(math.sin(t * 5)) * 30
    w.append(X(p))
    w.append(lambda c: beanie(c, p, BLUE, k=eback(prog(u, a2, a2 + 0.35))))
    if u > a3 + 1.2:
        q = prog(u, a3 + 1.2, a3 + 2.0)
        ui.append(lambda c: snowball(c, cx + 80 + 600 * q, FLOOR - 260 - 500 * q + 700 * q * q, 30))
        ui.append(lambda c: puff(c, t, ST[2] + a3 + 1.2, cx + 120, FLOOR - 300, 8))
    for tt, txt, x, y in ((a1, "SCHLITTEN!", 250, 1500), (a2, "MÜTZE!", 540, 680), (a3, "KANONE!", 830, 1500)):
        if u > tt:
            q = pop_in(u, tt)
            SCR.append(lambda c, q=q, txt=txt, x=x, y=y: wobble_text(c, txt, x, y, 62 * q, YEL, t, sw=10))
    LAB.append(lambda c: wobble_text(c, "BEREIT!", 540, 1730, 150 * eback(prog(u, a3, a3 + 0.25)), GREEN, t, sw=18) if u > a3 else
               text_out(c, "PACKEN…", 540, 1730, 110 * pop_in(u, 0.05), WHITE, sw=14))
    return dict(world=w, ui=ui, cam=dict(z=lerp(1.05, 0.95, eio(prog(u, 0, d))), fx=540, fy=1120))


def S3(t, u, d):
    """Nacht: Wecker bleibt stehen, Feder springt raus."""
    w, ui = [], []
    br = F(3, 0.55)
    out = lambda c: (town(c, t, snow=0.3, night=1.0), snowfall(c, t, 1.0, 40, big=2.2))
    w.append(lambda c: bob_room(c, t, night=1.0, outside=out))
    w.append(lambda c: nightstand(c, 650, t))
    hour = 23.5 + (u if u < br else br) * 0.4
    w.append(lambda c: alarm_clock(c, 650, FLOOR - 250, 0.75, t, hour=hour, broken=prog(u, br, br + 0.3), spring_t=max(0, u - br)))
    in_bed(w, t, blink=0.08, mouth="o", ma=0.6, head_rot=-0.25)
    ui.append(lambda c: zzz(c, BEDX - 40, FLOOR - 620, t))
    if u > br:
        SCR.append(lambda c: wobble_text(c, "BOING!", 760, 700, 90 * pop_in(u, br), YEL, t, sw=12))
    LAB.append(lambda c: wobble_text(c, "WECKER KAPUTT!", 540, 1730, 110 * eback(prog(u, br, br + 0.25)), RED, t, sw=16) if u > br else
               text_out(c, "IN DER NACHT…", 540, 1730, 100 * pop_in(u, 0.05), WHITE, sw=14))
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0, 0, 0.1), 0.5)],
                cam=dict(z=lerp(1.0, 1.6, eio(prog(u, 0, br))), fx=lerp(480, 650, eio(prog(u, 0, br))), fy=lerp(1080, FLOOR - 360, eio(prog(u, 0, br)))))


def S4(t, u, d):
    """Aufwachen: Nachmittag, draußen schmilzt alles."""
    w, ui = [], []
    wk = F(4, 0.2); jp = F(4, 0.45); win = F(4, 0.62)
    out = lambda c: town(c, t, snow=1.0, slush=0.85, drip=1.0)
    w.append(lambda c: bob_room(c, t, outside=out))
    w.append(lambda c: nightstand(c, 650, t))
    w.append(lambda c: alarm_clock(c, 650, FLOOR - 250, 0.75, t, hour=3.0, broken=1.0, spring_t=3))
    if u < jp:
        in_bed(w, t, blink=lerp(0.08, 1.0, prog(u, wk, wk + 0.2)), mouth="o", ma=0.6 + 0.6 * (u > wk), es=1.0 + 0.5 * prog(u, wk, wk + 0.2),
               head_rot=-0.25 * (1 - prog(u, wk, wk + 0.2)))
    else:
        w.append(lambda c: bed(c, BEDX)); w.append(lambda c: blanket(c, BEDX))
        q = eo(prog(u, jp, jp + 0.5))
        p = bob(x=lerp(260, 560, q), s=0.6, mouth="o", ma=1.4, es=1.5, brow=0.6, brow_up=20, arm_l=-2.6, arm_r=2.6, look=(1, -0.3))
        p["y"] -= math.sin(math.pi * q) * 260
        w.append(X(p))
    if u > wk:
        SCR.append(lambda c: (c.save(), c.translate(330, 700), c.scale(pop_in(u, wk), pop_in(u, wk)), rrect(c, -170, -65, 340, 130, 28), fill_out(c, OUT, 6),
                              text_out(c, "15:00", 0, 26, 80, rgb("FF5A5A"), sw=0), c.restore()))
    LAB.append(lambda c: wobble_text(c, "NACHMITTAG?!", 540, 1730, 115 * eback(prog(u, wk, wk + 0.25)), RED, t, sw=16) if u > wk else
               text_out(c, "MORGEN…", 540, 1730, 100 * pop_in(u, 0.05), WHITE, sw=14))
    return dict(world=w, ui=ui, cam=dict(z=lerp(1.0, 1.15, eio(prog(u, 0, jp))) + 0.45 * eio(prog(u, win, d)),
                                         fx=lerp(480, 810, eio(prog(u, win, d))), fy=lerp(1080, 600, eio(prog(u, win, d)))))


ROOFY = 1250


def roof_row(c, off, t):
    k0 = int(math.floor(off / 440)) - 2
    for k in range(k0, k0 + 6):
        x0 = k * 440 - off
        col = HOUSES[k % 6]
        rrect(c, x0 + 20, ROOFY + 30, 320, 900, 0); fill_out(c, col, 7)
        for wy in (ROOFY + 140, ROOFY + 320):
            for wx in (60, 200):
                rrect(c, x0 + wx, wy, 60, 90, 14); fill_out(c, rgb("FFF6D6"), 5)
        c.new_path(); c.move_to(x0, ROOFY + 40); c.line_to(x0 + 30, ROOFY); c.line_to(x0 + 330, ROOFY); c.line_to(x0 + 360, ROOFY + 40); c.close_path()
        fill_out(c, rgb("B5655A"), 7)
        # Schneereste
        rrect(c, x0 + 60, ROOFY - 14, 120, 22, 11); fill_out(c, SNOW, 4)
        # Eiszapfen tropfen
        for j in range(4):
            ix = x0 + 30 + j * 95
            c.new_path(); c.move_to(ix - 12, ROOFY + 40); c.line_to(ix, ROOFY + 95); c.line_to(ix + 12, ROOFY + 40); c.close_path(); fill_out(c, ICEB, 4)
            ph = (t * 1.6 + j * 0.27 + k * 0.4) % 1
            c.new_path(); c.save(); c.translate(ix, ROOFY + 100 + ph * 300); c.scale(0.7, 1); c.arc(0, 0, 10, 0, 2 * math.pi); c.restore()
            c.set_source_rgba(*ICEB, 1 - ph); c.fill()
        # Kamin
        rrect(c, x0 + 250, ROOFY - 120, 60, 120, 6); fill_out(c, rgb("8E4B40"), 6)


def S5(t, u, d):
    """Dächer-Parkour im Schlafanzug."""
    w, ui = [], []
    spd = 560
    off = spd * u - 300
    bx = 420
    # Sprünge über Lücken (Lücke von 360..440 je Haus)
    loc = (bx + off) % 440
    if loc > 330 or loc < 20:
        gq = ((loc - 330) % 440) / 130.0
        jy = math.sin(math.pi * clamp(gq)) * 170
    else:
        jy = 0
    w.append(lambda c: town(c, t, snow=1.0, slush=0.9, off=off * 0.3, drip=1.0))
    w.append(lambda c: roof_row(c, off, t))
    p = bob(x=bx, y=ROOFY - jy, s=0.5, mouth="o", ma=1.1, es=1.2, look=(1, 0), brow=0.5)
    walk(p, t, speed=18, amp=0.55)
    if jy > 1:
        p.update(leg_l=-0.8, leg_r=0.8, arm_l=-2.4, arm_r=2.4)
    w.append(X(p))
    w.append(lambda c: beanie(c, p, cap=True, t=t))
    for k in range(int((bx + off) // 440) - 1, int((bx + off) // 440) + 2):
        tl = (k * 440 + 20 - bx + 300) / spd
        ui.append(lambda c, tl=tl, k=k: puff(c, u, tl, k * 440 + 40 - off, ROOFY, 8, ICEB, 0.6, 90))
    LAB.append(lambda c: wobble_text(c, "SCHNELL!!", 540, 1730, 140 * eback(prog(u, 0.1, 0.35)), YEL, t, sw=16))
    return dict(world=w, ui=ui, cam=dict(z=0.95, fx=bx + 160, fy=1080))


def S6(t, u, d):
    """Park: Schneemann verliert seine Karottennase."""
    w, ui = [], []
    nf = F(6, 0.62)
    w.append(lambda c: town(c, t, snow=1.0, slush=0.8, drip=0.6))
    w.append(lambda c: tree(c, 980, t, 0.9, snowk=0.2))
    mlt = lerp(0.25, 0.55, prog(u, 0, d))
    w.append(lambda c: snowman(c, 640, FLOOR + 60, 0.75, t, nose=0.0 if u > nf else 1.0, melt=mlt, mouth="frown" if u > nf else "o",
                               look=(0.6, 0.8) if u > nf else (-0.6, 0), sweat=1.0, blink=0.8))
    if u > nf:
        q = prog(u, nf, nf + 0.5)
        nx = 640 + 40 + 120 * q; ny = FLOOR + 60 - 560 * 0.75 * (1 - 0.3 * mlt) + (520 * q * q)
        ui.append(lambda c: carrot(c, nx, min(ny, FLOOR + 40), 0.05 + 2.2 * q, 0.75))
        ui.append(lambda c: puff(c, t, ST[6] + nf + 0.5, 760, FLOOR + 40, 8, rgb("7FB6E0"), 0.6, 80))
    q = eo(prog(u, 0, 0.8))
    p = bob(x=lerp(-200, 240, q), s=0.55, mouth="o", ma=1.0 + 0.4 * (u > nf), es=1.0 + 0.4 * (u > nf), look=(1, 0.2), brow=0.4,
            arm_l=-2.9 if u > nf else -0.3, arm_r=2.9 if u > nf else 0.3)
    if q < 1:
        walk(p, t, 18, 0.5)
    w.append(X(p))
    w.append(lambda c: beanie(c, p, cap=True, t=t))
    LAB.append(lambda c: wobble_text(c, "NEIN!!", 540, 1730, 150 * eback(prog(u, nf, nf + 0.25)), RED, t, sw=18) if u > nf else
               text_out(c, "IM PARK…", 540, 1730, 100 * pop_in(u, 0.05), WHITE, sw=14))
    return dict(world=w, ui=ui, cam=dict(z=lerp(1.0, 1.5, eio(prog(u, 0.6, nf))) - 0.4 * eio(prog(u, nf + 0.3, d)),
                                         fx=lerp(540, 680, eio(prog(u, 0.6, nf))), fy=lerp(1080, FLOOR - 450, eio(prog(u, 0.6, nf)))))


def hill_y(x):
    return 900 + (x + 200) * 0.42


def S7(t, u, d):
    """Schlitten – nur Matsch."""
    w, ui = [], []
    on = F(7, 0.22); st = F(7, 0.55)

    def hill(c):
        town(c, t, snow=1.0, slush=0.9)
        c.new_path(); c.move_to(-900, hill_y(-900)); c.line_to(W + 900, hill_y(W + 900)); c.line_to(W + 900, H + 900); c.line_to(-900, H + 900); c.close_path()
        fill_out(c, MUD, 8)
        r = random.Random(9)
        for k in range(16):
            px = r.uniform(-400, 1500); py = hill_y(px) + r.uniform(40, 500)
            c.new_path(); c.save(); c.translate(px, py); c.rotate(0.4); c.scale(r.uniform(40, 90), 16); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore()
            c.set_source_rgba(*(MUD2 if k % 3 else SNOW), 0.9); c.fill()
    w.append(hill)
    if u < on:
        sx = 150; bx = lerp(-150, 150, eo(prog(u, 0, on)))
    else:
        slide = eo(prog(u, on, st))
        sx = 150 + 330 * slide; bx = sx
    srot = math.atan(0.42)
    w.append(lambda c: sled(c, sx, hill_y(sx) - 10, 0.75, srot))
    fallen = u > st
    if u < on:
        p = bob(x=bx, y=hill_y(bx) - 0, s=0.5, mouth="grin", ma=1.0, look=(1, 0.3))
        walk(p, t, 16, 0.5)
        p["y"] -= math.sin(math.pi * prog(u, on - 0.35, on)) * 150
    elif not fallen:
        p = bob(x=sx - 20, y=hill_y(sx) - 50, s=0.5, sit=1.0, mouth="grin", ma=1.2, rot=srot, lift=False, arm_l=-2.4, arm_r=2.4, happy=True)
    else:
        q = eo(prog(u, st, st + 0.35))
        p = bob(x=sx + 120 * q, y=hill_y(sx + 120 * q) - 30, s=0.5, mouth="cry", ma=1.0, rot=srot + 1.2 * q, lift=False,
                arm_l=-2.0, arm_r=2.0, stars=prog(u, st + 0.3, st + 0.6), t=t)
    w.append(X(p))
    if not fallen:
        w.append(lambda c: beanie(c, p, cap=True, t=t) if p["rot"] == 0 else None)
    ui.append(lambda c: mud_splash(c, t, ST[7] + st, sx + 160, hill_y(sx + 160) - 20, 20, 1.2))
    if fallen:
        SCR.append(lambda c: wobble_text(c, "PLATSCH!", 700, 700, 100 * pop_in(u, st), rgb("C9A36A"), t, sw=12))
    LAB.append(lambda c: wobble_text(c, "MATSCH!", 540, 1730, 160 * eback(prog(u, st, st + 0.25)), rgb("C9A36A"), t, sw=18) if fallen else
               text_out(c, "LOS GEHT'S!", 540, 1730, 110 * pop_in(u, 0.05), WHITE, sw=14))
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.95, 1.2, eio(prog(u, on, st))), fx=lerp(250, sx + 80, eio(prog(u, 0, st))), fy=lerp(1050, hill_y(sx) - 250, eio(prog(u, 0, st)))))


def S8(t, u, d):
    """Kevins Schnee-Stand."""
    w, ui = [], []
    la = F(8, 0.12); pr = F(8, 0.72)
    w.append(lambda c: town(c, t, snow=1.0, slush=0.95))
    w.append(lambda c: stand(c, 620, t))
    pk = kev(x=620, y=FLOOR - 300, s=0.55, mouth="grin", ma=1.2 + 0.2 * math.sin(t * 20), look=(-1, 0), arm_l=-2.2 if u > la else -0.3, arm_r=0.4)
    pk["y"] -= abs(math.sin(t * 9)) * 20 * (u > la)
    w.append(X(pk))
    w.append(lambda c: stand_front(c, 620))
    for k, jx in enumerate((400, 840)):
        w.append(lambda c, jx=jx, k=k: snow_jar(c, jx, FLOOR - 420, 0.6, t + k, label=None))
    p = bob(x=200, s=0.55, mouth="frown", ma=1.0, look=(1, -0.2), arm_l=-0.6, arm_r=0.6, tears=0.3 * prog(u, pr, d), tt=t, brow=-0.4)
    w.append(X(p))
    w.append(lambda c: beanie(c, p, cap=True, t=t))
    if u > la:
        SCR.append(lambda c: wobble_text(c, "HA HA HA!", 760, 680, 80 * pop_in(u, la), KEV, t, sw=12))
    if u > pr:
        ui.append(lambda c: coin_burst(c, t, ST[8] + pr, 620, FLOOR - 560, 10))
        SCR.append(lambda c: wobble_text(c, "100 €?!", 300, 800, 90 * pop_in(u, pr), YEL, t, sw=12))
    LAB.append(lambda c: wobble_text(c, "100 € PRO GLAS!", 540, 1730, 108 * eback(prog(u, pr, pr + 0.25)), YEL, t, sw=16) if u > pr else
               wobble_text(c, "KEVIN…", 540, 1730, 130 * eback(prog(u, la, la + 0.25)), KEV, t, sw=16))
    return dict(world=w, ui=ui, cam=dict(z=lerp(1.0, 1.15, eio(prog(u, 0, d))), fx=lerp(500, 560, eio(prog(u, 0, d))), fy=lerp(1100, 1050, eio(prog(u, 0, d)))))


def stand_front(c, x):
    rrect(c, x - 300, FLOOR - 420, 600, 50, 12); fill_out(c, WOOD, 8)
    rrect(c, x - 280, FLOOR - 380, 560, 340, 10); fill_out(c, rgb("E9565F"), 8)
    for k in range(4):
        rrect(c, x - 280 + k * 140, FLOOR - 380, 70, 340, 0); c.set_source_rgba(1, 1, 1, 0.55); c.fill()
    line(c, [(x - 280, FLOOR - 380), (x + 280, FLOOR - 380)], 8)


def night_park(c, t, green=1.0, snowk=0.0):
    town(c, t, snow=snowk, night=1.0)
    for x in (80, 1000):
        tree(c, x, t, 0.85, green=green, night=1.0)
    # Turmuhr
    rrect(c, 760, 260, 200, 520, 0); fill_out(c, rgb("3A3F6A"), 7)
    c.new_path(); c.move_to(740, 260); c.line_to(860, 140); c.line_to(980, 260); c.close_path(); fill_out(c, rgb("2A2E50"), 7)
    c.new_path(); c.arc(860, 380, 70, 0, 2 * math.pi); fill_out(c, rgb("FFF3B0"), 6)
    line(c, [(860, 380), (860, 325)], 8); line(c, [(860, 380), (860, 335)], 5)


def S9(t, u, d):
    """Mitternacht, alles grün, Bob weint auf der Parkbank."""
    w, ui = [], []
    bs = V(9, 38.68)
    w.append(lambda c: night_park(c, t))
    w.append(lambda c: lamp(c, 200, 1.0, t))
    w.append(lambda c: bench(c, 560))
    p = bob(x=560, y=FLOOR - 160, s=0.5, sit=1.0, mouth="cry" if u > bs else "frown", ma=0.9, tears=prog(u, bs - 0.5, bs + 0.4), tt=t,
            look=(0, 0.6), head_rot=0.12 * math.sin(t * 2), arm_l=0.3, arm_r=-0.3, brow=-0.6)
    w.append(X(p))
    w.append(lambda c: beanie(c, p, cap=True, t=t * 0.3))
    LAB.append(lambda c: wobble_text(c, "ALLES GRÜN…", 540, 1730, 120 * eback(prog(u, 0.6, 0.85)), GREEN, t, sw=16) if u < bs else
               text_out(c, "DER WINTER IST WEG.", 540, 1730, 90 * pop_in(u, bs), WHITE, sw=14))
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0, 0, 0.1), 0.65)],
                cam=dict(z=lerp(0.85, 1.0, eio(prog(u, 0, bs))) + 0.5 * eio(prog(u, bs, d)), fx=lerp(540, 560, eio(prog(u, bs, d))),
                         fy=lerp(1000, FLOOR - 460, eio(prog(u, bs, d)))))


def big_hand(c, x, y, s=1.0):
    c.save(); c.translate(x, y); c.scale(s, s)
    for k, (fx, fl) in enumerate(((-150, 230), (-60, 290), (40, 300), (130, 260))):
        rrect(c, fx - 38, -fl - 60, 76, fl + 80, 38); fill_out(c, SKIN, 9)
    c.save(); c.translate(-230, -40); c.rotate(-0.8)
    rrect(c, -40, -200, 80, 220, 40); fill_out(c, SKIN, 9)
    c.restore()
    c.new_path(); c.save(); c.scale(1.15, 0.9); c.arc(0, 40, 200, 0, 2 * math.pi); c.restore(); fill_out(c, SKIN, 9)
    rrect(c, -150, 150, 300, 600, 60); fill_out(c, SKIN, 9)
    c.new_path(); c.arc(0, 40, 120, 0.3, math.pi - 0.3); c.set_source_rgba(*OUT, 0.25); c.set_line_width(6); c.stroke()
    c.restore()


def S10(t, u, d):
    """Träne gefriert zur Schneeflocke."""
    w, ui = [], []
    land = F(10, 0.35); fr = V(10, 44.26)

    def bg(c):
        night_park(c, t)
        c.set_source_rgba(0.02, 0.03, 0.1, 0.55); c.rectangle(-900, -900, W + 1800, H + 1800); c.fill()
        r = random.Random(12)
        for k in range(14):
            bx = r.uniform(0, 1080); by = r.uniform(500, 1500)
            c.new_path(); c.arc(bx, by + 10 * math.sin(t + k), r.uniform(30, 70), 0, 2 * math.pi); c.set_source_rgba(1, 0.9, 0.6, 0.08); c.fill()
    w.append(bg)
    w.append(lambda c: big_hand(c, 540, 1350, 1.0))
    py = 1260
    if u < land:
        q = ei(prog(u, 0, land))
        ty = lerp(560, py, q)
        ui.append(lambda c: (c.new_path(), c.save(), c.translate(540, ty), c.scale(1, 1.35), c.arc(0, 0, 34, 0, 2 * math.pi), c.restore(),
                             fill_out(c, TEAR, 6)))
    elif u < fr:
        wob = 1 + 0.15 * math.sin((u - land) * 18) * math.exp(-(u - land) * 3)
        ui.append(lambda c: (c.new_path(), c.save(), c.translate(540, py), c.scale(1.3 * wob, 0.8 / wob), c.arc(0, 0, 38, 0, 2 * math.pi), c.restore(),
                             fill_out(c, TEAR, 6)))
    else:
        q = eback(prog(u, fr, fr + 0.5))
        ui.append(lambda c: snowflake(c, 540, py - 120 * eo(prog(u, fr, fr + 1.0)), 30 + 90 * q, (u - fr) * 0.8, 1.0, glow=1.0, col=rgb("E8F8FF")))
        ui.append(lambda c: [sparkle(c, 540 + math.cos(k * 1.3 + u * 2) * 220, py - 120 + math.sin(k * 1.3 + u * 2) * 220, 26, prog(u, fr, fr + 0.4)) for k in range(6)])
    if u > fr:
        ui.append(lambda c: flash(c, t, ST[10] + fr, 0.3, (0.8, 0.95, 1)))
    LAB.append(lambda c: wobble_text(c, "EINE SCHNEEFLOCKE!", 540, 1730, 92 * eback(prog(u, fr, fr + 0.25)), ICEB, t, sw=16) if u > fr else
               text_out(c, "EINE TRÄNE…", 540, 1730, 100 * pop_in(u, 0.05), TEAR, sw=14))
    return dict(world=w, ui=ui, cam=dict(z=lerp(1.0, 1.2, eio(prog(u, 0, d))), fx=540, fy=lerp(1050, 1150, eio(prog(u, 0, d)))))


def lena_sick(c, t):
    """Inhalt der Gedankenwolke: Lena krank im Bett."""
    c.save(); c.scale(0.85, 0.85); c.translate(-500, -1110)
    c.rectangle(-900, -900, 3000, 3000); c.set_source_rgb(*rgb("FFE3EE")); c.fill()
    bed(c, 540)
    p = lena(x=480, y=FLOOR - 250, s=0.5, sit=1.0, mouth="frown", ma=0.8, look=(1, -0.3), blush=1.0, arm_l=-0.3, arm_r=0.3, blink=0.7)
    draw_bob(c, p)
    hx, hy = head_pos(p)
    thermometer(c, hx + 10, hy + 45, 0.35)
    blanket(c, 540)
    c.restore()


def S11(t, u, d):
    """Bob denkt an Lena."""
    w, ui = [], []
    th = F(11, 0.12); de = F(11, 0.8)
    w.append(lambda c: night_park(c, t))
    w.append(lambda c: lamp(c, 200, 1.0, t))
    w.append(lambda c: bench(c, 380))
    p = bob(x=380, y=FLOOR - 160, s=0.5, sit=1.0, mouth="frown" if u < de else "line", ma=0.8, look=(1, -1), arm_l=0.3, arm_r=-1.8,
            brow=-0.5 if u < de else 0.6, tears=0.3 * (1 - prog(u, de - 0.5, de)), tt=t)
    w.append(X(p))
    w.append(lambda c: beanie(c, p, cap=True, t=t * 0.3))
    hx, hy = hand_pos(p, 1)
    ui.append(lambda c: snowflake(c, hx + 10, hy - 50 + 8 * math.sin(t * 3), 34, t * 0.8, 1.0, glow=1.0))
    k = prog(u, th, th + 0.6)
    ui.append(lambda c: think_cloud(c, 720, 700, 300, 230, k, 470, 950, inner=lambda cc: lena_sick(cc, t)))
    if u > de:
        SCR.append(lambda c: wobble_text(c, "ICH HAB EINE IDEE!", 540, 1600, 70 * pop_in(u, de), YEL, t, sw=10))
    LAB.append(lambda c: wobble_text(c, "LENA…", 540, 1730, 140 * eback(prog(u, th + 0.3, th + 0.55)), LENA, t, sw=16))
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0, 0, 0.1), 0.5)],
                cam=dict(z=lerp(1.05, 0.95, eio(prog(u, 0, d))), fx=lerp(480, 560, eio(prog(u, 0, d))), fy=lerp(1100, 1000, eio(prog(u, 0, d)))))


def S12(t, u, d):
    """Flocke ins Glas, quer durch die Stadt rennen."""
    w, ui = [], []
    jt = F(12, 0.12); bl = F(12, 0.3); run = F(12, 0.45)
    spd = 620
    bx = 380
    off = spd * max(0.0, u - run)
    w.append(lambda c: town(c, t, night=1.0, off=off * 0.6))
    for lx in range(0, 6000, 700):
        if -600 < lx - off < 1700:
            w.append(lambda c, lx=lx: lamp(c, lx - off, 1.0, t))
    if u < run:
        p = bob(x=bx, s=0.55, mouth="o" if u > bl else "line", ma=0.8, look=(1, -0.2), arm_l=-0.4, arm_r=-1.9, brow=0.5)
    else:
        p = bob(x=bx, s=0.55, mouth="grin", ma=1.0, look=(1, 0), brow=0.6)
        walk(p, t, 19, 0.55)
        p["arm_r"] = -2.0
    w.append(X(p))
    w.append(lambda c: beanie(c, p, cap=True, t=t))
    hx, hy = hand_pos(p, 1)
    js = eback(prog(u, jt, jt + 0.3))
    ui.append(lambda c: snow_jar(c, hx + 20, hy + 70, 0.45 * js, t, glow=1.0 * prog(u, bl + 0.3, bl + 0.6) + 0.2))
    if u < bl + 0.4:
        q = eio(prog(u, bl, bl + 0.4))
        fx = lerp(hx + 140, hx + 20, q); fy = lerp(hy - 220, hy - 10, q)
        ui.append(lambda c: snowflake(c, fx, fy, 30 * (1 - 0.5 * q), t, 1.0, glow=1.0))
    if u > bl:
        ui.append(lambda c: puff(c, t, ST[12] + bl, hx + 40, hy - 60, 8, WHITE, 0.6, 80))
    if u > run:
        ui.append(lambda c: [line(c, [(bx - 200 - k * 60, 1000 + k * 120), (bx - 360 - k * 60, 1000 + k * 120)], 8, WHITE, 0.5) for k in range(3)])
    LAB.append(lambda c: wobble_text(c, "ZU LENA!", 540, 1730, 150 * eback(prog(u, run, run + 0.25)), LENA, t, sw=18) if u > run else
               text_out(c, "PUSTEN…", 540, 1730, 100 * pop_in(u, 0.05), WHITE, sw=14))
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0, 0, 0.1), 0.4)],
                cam=dict(z=lerp(1.35, 0.95, eio(prog(u, run - 0.4, run + 0.4))), fx=bx + 160 * prog(u, run, run + 0.6), fy=lerp(FLOOR - 450, 1080, eio(prog(u, run - 0.4, run + 0.4)))))


def S13(t, u, d):
    """Lena öffnet das Glas – Schnee im Zimmer."""
    w, ui = [], []
    op = F(13, 0.4)
    sn = prog(u, op, d)
    out = lambda c: town(c, t, night=1.0)
    w.append(lambda c: lena_room(c, t, night=0.3, outside=out, win=(780, 330, 360, 440)))
    happy = u > op + 0.4
    pl = in_bed(w, t, who=lena, x=330, blink=1.0, mouth="grin" if happy else "o", ma=1.0, es=1.0 + 0.4 * (op < u < op + 0.8), look=(1, -0.3) if happy else (1, 0.4),
                blush=1.0 * (1 - sn), arm_r=1.9, arm_l=-0.3 if not happy else -2.2, breathe=False)
    p = bob(x=760, s=0.55, mouth="grin" if happy else "smile", ma=1.0, look=(-1, 0.2), arm_l=-1.2, arm_r=0.3, happy=happy and u > op + 1.2)
    p["y"] -= abs(math.sin(t * 7)) * 50 * happy
    w.append(X(p))
    w.append(lambda c: beanie(c, p, cap=True, t=t))
    hx, hy = hand_pos(pl, 1)
    ui.append(lambda c: snow_jar(c, hx + 30, hy + 60, 0.45, t, glow=1.0))
    if u > op:
        q = prog(u, op, op + 0.6)
        ui.append(lambda c: (c.save(), c.translate(hx + 30 + 200 * q, hy + 60 - 100 - 300 * q + 500 * q * q), c.rotate(q * 8),
                             rrect(c, -27, -10, 54, 20, 6), fill_out(c, rgb("C9A36A"), 4), c.restore()))
        ui.append(lambda c: flake_burst(c, t, ST[13] + op, hx + 30, hy - 40, 24, 1.8, 1.5))
        ui.append(lambda c: snowfall(c, t, sn, 70, seed=3))
        ui.append(lambda c: (rrect(c, -900, FLOOR - 30 * sn, W + 1800, 40 * sn + 6, 0), c.set_source_rgb(*SNOW), c.fill()) if sn > 0.02 else None)
    LAB.append(lambda c: wobble_text(c, "ES SCHNEIT!", 540, 1730, 150 * eback(prog(u, op, op + 0.25)), WHITE, t, sw=18) if u > op else
               text_out(c, "FÜR DICH, LENA!", 540, 1730, 100 * pop_in(u, 0.05), LENA, sw=14))
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[13] + op, 0.25, (0.85, 0.95, 1))],
                cam=dict(z=lerp(1.25, 1.0, eio(prog(u, op - 0.2, op + 0.6))), fx=lerp(480, 540, eio(prog(u, op - 0.2, op + 0.6))),
                         fy=lerp(FLOOR - 450, 1080, eio(prog(u, op - 0.2, op + 0.6)))))


WINX, WINY, WINW, WINH = 540, 420, 520, 560


def sill_scene(c, t, night=1.0, outside=None):
    lena_room(c, t, night=0.2, outside=outside, win=(WINX, WINY, WINW, WINH))


def mini_snowman(c, x, y, s, t, k1, k2, k3, nose, a=1.0):
    if k1 > 0.01:
        c.new_path(); c.arc(x, y - 60 * s, 60 * s * eback(k1), 0, 2 * math.pi); fill_out(c, SNOW, 6)
    if k2 > 0.01:
        c.new_path(); c.arc(x, y - 155 * s, 44 * s * eback(k2), 0, 2 * math.pi); fill_out(c, SNOW, 6)
    if k3 > 0.01:
        c.new_path(); c.arc(x, y - 225 * s, 32 * s * eback(k3), 0, 2 * math.pi); fill_out(c, SNOW, 6)
        if k3 > 0.8:
            for ex in (-11, 11):
                c.new_path(); c.arc(x + ex * s, y - 232 * s, 5 * s, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
            c.new_path(); c.arc(x, y - 218 * s, 12 * s, 0.3, math.pi - 0.3); c.set_source_rgb(*OUT); c.set_line_width(4); c.stroke()
    if nose > 0.01:
        carrot(c, x + 4 * s, y - 224 * s, 0.05, 0.4 * s * eback(nose))


def S14(t, u, d):
    """Mini-Schneemann auf der Fensterbank."""
    w, ui = [], []
    k1 = prog(u, F(14, 0.05), F(14, 0.2)); k2 = prog(u, F(14, 0.25), F(14, 0.4)); k3 = prog(u, F(14, 0.45), F(14, 0.6)); kn = prog(u, F(14, 0.7), F(14, 0.85))
    out = lambda c: (town(c, t, night=1.0), snowfall(c, t, 0.0))
    w.append(lambda c: sill_scene(c, t, outside=out))
    sy = WINY + WINH + 10
    w.append(lambda c: mini_snowman(c, WINX, sy, 1.2, t, k1, k2, k3, kn))
    bh = abs(math.sin(t * 8)) * 30
    pb = bob(x=WINX - 380, y=FLOOR - bh, s=0.62, mouth="grin", ma=1.2, happy=True, arm_l=-0.4, arm_r=2.2, blush=0.5)
    pl = lena(x=WINX + 380, y=FLOOR - abs(math.sin(t * 8 + 1.5)) * 30, s=0.62, mouth="grin", ma=1.2, happy=True, arm_l=-2.2, arm_r=0.4, blush=0.5)
    w.append(X(pb)); w.append(X(pl))
    w.append(lambda c: beanie(c, pb, cap=True, t=t))
    ui.append(lambda c: snowfall(c, t, 0.9, 60, seed=5))
    ui.append(lambda c: (rrect(c, -900, FLOOR - 30, W + 1800, 40, 0), c.set_source_rgb(*SNOW), c.fill()))
    if kn > 0.5:
        ui.append(lambda c: hearts_burst(c, t, ST[14] + F(14, 0.8), WINX, sy - 300, 10))
    SCR.append(lambda c: wobble_text(c, "HA HA!", 260, 700, 70 * pop_in(u, 0.3), YEL, t, sw=10))
    LAB.append(lambda c: wobble_text(c, "MINI-SCHNEEMANN!", 540, 1730, 98 * eback(prog(u, 0.2, 0.45)), WHITE, t, sw=16))
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.95, 1.15, eio(prog(u, 0, d))), fx=540, fy=lerp(1080, sy - 120, eio(prog(u, 0, d)))))


def S15(t, u, d):
    """Klopf klopf am Fenster."""
    w, ui = [], []
    kn = F(15, 0.45)
    sil = prog(u, kn + 0.1, d)

    def out(c):
        town(c, t, night=1.0)
        if sil > 0.01:
            c.save(); c.translate(540, 1500); c.scale(1.4, 1.4)
            for cy, r in ((-150, 160), (-390, 115), (-560, 85)):
                c.new_path(); c.arc(0, cy, r, 0, 2 * math.pi); c.set_source_rgba(0.02, 0.02, 0.08, 0.85 * sil); c.fill()
            c.restore()
    sh = 6 * math.sin(t * 70) * math.exp(-max(0, u - kn) * 5) * (u > kn)
    w.append(lambda c: (c.save(), c.translate(sh, 0), sill_scene(c, t, outside=out), c.restore()))
    sy = WINY + WINH + 10
    w.append(lambda c: mini_snowman(c, WINX, sy, 1.2, t, 1, 1, 1, 1))
    turned = u > kn + 0.2
    pb = bob(x=WINX - 380, s=0.62, mouth="o" if turned else "grin", ma=1.0, es=1.0 + 0.4 * turned, look=(1, -1) if turned else (0, 0), arm_l=-0.3, arm_r=0.3)
    pl = lena(x=WINX + 380, s=0.62, mouth="o" if turned else "grin", ma=1.0, es=1.0 + 0.4 * turned, look=(-1, -1) if turned else (0, 0), arm_l=-0.3, arm_r=0.3)
    w.append(X(pb)); w.append(X(pl))
    w.append(lambda c: beanie(c, pb, cap=True, t=t))
    ui.append(lambda c: snowfall(c, t, 0.6, 40, seed=5))
    ui.append(lambda c: (rrect(c, -900, FLOOR - 30, W + 1800, 40, 0), c.set_source_rgb(*SNOW), c.fill()))
    if u > kn:
        SCR.append(lambda c: wobble_text(c, "KLOPF! KLOPF!", 540, 690, 90 * pop_in(u, kn), WHITE, t, sw=12))
    LAB.append(lambda c: wobble_text(c, "WER IST DA?!", 540, 1730, 140 * eback(prog(u, kn + 0.3, kn + 0.55)), RED, t, sw=16) if u > kn + 0.3 else
               text_out(c, "DOCH DANN…", 540, 1730, 100 * pop_in(u, 0.05), WHITE, sw=14))
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.02, 0, 0.12), 0.6)],
                cam=dict(z=lerp(1.0, 1.2, eio(prog(u, 0, d))), fx=WINX, fy=lerp(1080, WINY + WINH / 2, eio(prog(u, 0, d)))))


def S16(t, u, d):
    """Twist: schwebender Schneemann – Wer den Winter teilt, bekommt ihn zurück. Schnee überall."""
    w, ui = [], []
    sp = V(16, 67.74); al = V(16, 70.36)
    if u < al:
        def out(c):
            town(c, t, night=1.0)
            snowman(c, 540, 1520 - 40 * math.sin(t * 2), 1.2, t, nose=1.0, glow=0.8 + 0.2 * math.sin(t * 3), mouth="smile", look=(0, 0.3),
                    wave=prog(u, 0.2, 0.6), hat=True)
        w.append(lambda c: sill_scene(c, t, outside=out))
        sy = WINY + WINH + 10
        w.append(lambda c: mini_snowman(c, WINX, sy, 1.2, t, 1, 1, 1, 1))
        pb = bob(x=WINX - 380, s=0.62, mouth="o", ma=1.3, es=1.4, look=(1, -1), arm_l=-0.3, arm_r=0.3)
        pl = lena(x=WINX + 380, s=0.62, mouth="o", ma=1.3, es=1.4, look=(-1, -1), arm_l=-0.3, arm_r=0.3)
        w.append(X(pb)); w.append(X(pl))
        w.append(lambda c: beanie(c, pb, cap=True, t=t))
        ui.append(lambda c: (rrect(c, -900, FLOOR - 30, W + 1800, 40, 0), c.set_source_rgb(*SNOW), c.fill()))
        if u > sp - 0.1:
            SCR.append(lambda c: say(c, 540, 1180, ["Wer den Winter teilt,", "bekommt ihn zurück."], pop_in(u, sp - 0.1), tail=(0, -1), size=56, col=rgb("E8F6FF")))
        LAB.append(lambda c: wobble_text(c, "DER SCHNEEMANN?!", 540, 1730, 98 * eback(prog(u, 0.4, 0.65)), ICEB, t, sw=16))
        cam = dict(z=lerp(1.2, 1.5, eio(prog(u, 0, sp))) - 0.5 * eio(prog(u, sp, sp + 1.0)), fx=WINX, fy=lerp(WINY + WINH / 2, 1000, eio(prog(u, sp, sp + 1.0))))
        post = [lambda c: vignette(c, (0.02, 0, 0.12), 0.4)]
    else:
        v = u - al
        sn = eo(prog(v, 0, 1.6))
        w.append(lambda c: town(c, t, snow=sn, night=1.0))
        w.append(lambda c: tree(c, 120, t, 0.9, snowk=sn, night=1.0))
        w.append(lambda c: tree(c, 980, t, 0.8, snowk=sn, night=1.0))
        w.append(lambda c: snowman(c, 540, 900 - 250 * eo(prog(v, 0, 2.0)), 0.55, t, glow=1.0, wave=1.0, mouth="smile"))
        p = bob(x=380, s=0.55, mouth="grin", ma=1.2, happy=True, arm_l=-2.5, arm_r=2.5)
        p["y"] -= abs(math.sin(t * 7)) * 90
        pl = lena(x=700, s=0.55, mouth="grin", ma=1.2, happy=True, arm_l=-2.5, arm_r=2.5)
        pl["y"] -= abs(math.sin(t * 7 + 1.4)) * 90
        w.append(X(p)); w.append(X(pl))
        w.append(lambda c: beanie(c, p, BLUE, t=t))
        ui.append(lambda c: snowfall(c, t, 1.0, 110, seed=11, big=1.3))
        ui.append(lambda c: flake_burst(c, t, ST[16] + al, 540, 700, 26, 2.0, 1.6))
        LAB.append(lambda c: wobble_text(c, "WINTER IST ZURÜCK!", 540, 1730, 92 * eback(prog(v, 0.1, 0.35)), WHITE, t, sw=16))
        cam = dict(z=lerp(1.2, 0.95, eio(prog(v, 0, 1.5))), fx=540, fy=lerp(900, 1080, eio(prog(v, 0, 1.5))))
        post = [lambda c: flash(c, t, ST[16] + al, 0.3, (0.9, 0.97, 1))]
    return dict(world=w, ui=ui, post=post, cam=cam)


def S17(t, u, d):
    w, ui = [], []
    schreib = V(17, 75.52)
    folge = V(17, 76.92)
    w.append(lambda c: town(c, t, snow=1.0, night=1.0))
    ui.append(lambda c: snowfall(c, t, 1.0, 80, seed=11))
    kq = prog(u, 0, 0.3)

    def endcard(c):
        c.set_source_rgba(0.04, 0.04, 0.12, 0.72 * kq); c.paint()
        s1 = max(0.001, eback(prog(u, 0.05, 0.35)))
        text_out(c, "Was würdest DU an deinem", 540, 440, 62 * s1, WHITE)
        text_out(c, "EINZIGEN WINTERTAG", 540, 570, 96 * s1, ICEB, sw=16)
        text_out(c, "machen?", 540, 680, 66 * s1, WHITE)
        s2 = max(0.001, eback(prog(u, 0.4, 0.7)))
        p = bob(x=300, y=1180, s=0.45 * s2, look=(1, -0.2), mouth="grin", ma=1.2, happy=True, arm_l=-2.2, arm_r=2.2, blush=0.4)
        p["y"] -= abs(math.sin(t * 6)) * 30
        draw_bob(c, p); beanie(c, p, BLUE, t=t)
        snowman(c, 540, 1180 - abs(math.sin(t * 6 + 0.7)) * 30, 0.45 * s2, t, wave=1.0, glow=0.5)
        pl = lena(x=780, y=1180, s=0.45 * s2, look=(-1, -0.2), mouth="grin", ma=1.2, happy=True, arm_l=-2.2, arm_r=2.2, blush=0.4)
        pl["y"] -= abs(math.sin(t * 6 + 1.4)) * 30
        draw_bob(c, pl)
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
IMPACTS += [(FA(0, 0.5), 0.7), (VA(1, 7.32), 0.3), (FA(2, 0.62) + 0.6, 0.3), (FA(3, 0.55), 0.4), (FA(4, 0.45), 0.5),
            (FA(6, 0.62) + 0.5, 0.3), (FA(7, 0.55), 0.8), (FA(8, 0.72), 0.3), (VA(10, 44.26), 0.4), (FA(13, 0.4), 0.6),
            (FA(15, 0.45), 0.3), (FA(15, 0.45) + 0.3, 0.3), (VA(16, 70.36), 0.6)]
ST_END = None


def frame(ctx, t):
    B.CAPTIONS = CAPTIONS; B.IMPACTS[:] = IMPACTS
    LAB.clear(); SCR.clear()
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
    for f in SCR:
        if f:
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
        os.makedirs("stills35", exist_ok=True)
        for ts in sys.argv[2:]:
            render_png(float(ts), f"stills35/f_{float(ts):05.2f}.png")
    elif sys.argv[1] == "st":
        print(ST, DUR)
    else:
        render_range(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
