#!/usr/bin/env python3
"""Was wäre, wenn eines Nachts alle Sterne vom Himmel fallen – direkt in Bobs Garten? (>60 s)

Neu: Bobs Garten bei Nacht (Holzzaun, Gemüsebeet mit Möhren + Kohl, Gartenhaus-Rückseite, Wäscheleine),
Teleskop auf Stativ, Sterne-Regen mit Glüh-Kratern, Sternenkind Funki (gelber Stern mit Gesicht + Glüh-Aura),
Flug über den Zaun und durch Wolkenmeer, stockdunkle Stadt mit Taschenlampen-Silhouetten,
Kevin mit Kescher und Glas-Regal voller gefangener Sterne (Preisschild), flackernde Gläser, Deckel fliegen,
Sterne schießen in den Himmel zurück (Sternbilder füllen sich), Dach-Wurf mit Schornstein,
Fensterblick mit neuem Stern, Morgen-Beet mit leuchtendem Ei, das einen Riss bekommt."""
import sys, os, math, random, subprocess
import cairo
import bob as B
from bob import (W, H, FPS, FLOOR, rgb, clamp, lerp, prog, eo, ei, eio, eback, bob, walk, draw_bob,
                 sparkle, heart, text_out, rrect, fill_out, line, background, head_pos, hearts_burst,
                 star, OUT, WHITE, YEL, GOLD, GREEN, GREY, RED, BLUE, PINK, TEAR, SKIN, FONT)
from bob9 import confetti
from bob12 import vignette
from bob13 import flash, moon
from bob14 import say, pop_in, wobble_text
from bob25 import lerp_c
from bob35 import town, sky, puff, X, hand_pos, room, bob_room, WOOD, WOOD2, NIGHT
from bob40 import kev
from bob41 import speed_lines

try:
    from vo42_segments import SEGS
except Exception:
    SEGS = [(i * 4.0, i * 4.0 + 3.8) for i in range(18)]

PADS = [0.6] * 17 + [1.8]
PADS[2] = 0.7; PADS[3] = 0.5; PADS[6] = 0.6; PADS[7] = 0.8; PADS[10] = 0.8; PADS[13] = 0.8; PADS[15] = 0.9; PADS[16] = 1.0
VO_DELAY = 0.05
ST = [0.0]
for (a, b), pd in zip(SEGS, PADS):
    ST.append(round(ST[-1] + (b - a) + pd, 2))
DUR = ST[-1]


def F(i, f):
    return VO_DELAY + f * (SEGS[i][1] - SEGS[i][0])


def FA(i, f):
    return ST[i] + F(i, f)


SKY1 = rgb("0E1236"); SKY2 = rgb("2A2F6B"); GRASSN = rgb("1F4A35"); SOIL = rgb("5A3A28"); SOIL2 = rgb("3E2618")
STARY = rgb("FFE45C"); STARG = (1.0, 0.9, 0.45); FENCE = rgb("A9774B"); FENCE2 = rgb("7C5433")
MORN1 = rgb("FFB88C"); MORN2 = rgb("FFE9C7")


# ------------------------------------------------------------------ Requisiten
def glow(c, x, y, r, col=STARG, a=1.0):
    if a <= 0.01 or r <= 1:
        return
    g = cairo.RadialGradient(x, y, 0, x, y, r)
    g.add_color_stop_rgba(0, *col, 0.7 * a); g.add_color_stop_rgba(0.4, *col, 0.25 * a); g.add_color_stop_rgba(1, *col, 0)
    c.new_path(); c.arc(x, y, r, 0, 2 * math.pi); c.set_source(g); c.fill()


def sky_stars(c, t, a=1.0, n=60, seed=3, ymax=1000):
    if a <= 0.01:
        return
    r = random.Random(seed)
    for k in range(n):
        x = r.uniform(-300, 1380); y = r.uniform(-500, ymax); rr = r.uniform(4, 10)
        tw = 0.55 + 0.45 * math.sin(t * 3 + k * 1.7)
        if k % 5 == 0:
            star(c, x, y, rr * 1.8, 0.2 * k, STARY, a * tw)
        else:
            c.new_path(); c.arc(x, y, rr * 0.6, 0, 2 * math.pi); c.set_source_rgba(1, 1, 0.85, a * tw); c.fill()


def fence(c, t, y=FLOOR - 60, col=FENCE, night=0.6):
    fc = lerp_c(col, rgb("2A2035"), night * 0.5)
    for k in range(-8, 22):
        x = k * 90
        c.new_path(); c.move_to(x - 34, y); c.line_to(x - 34, y - 330); c.line_to(x, y - 380); c.line_to(x + 34, y - 330); c.line_to(x + 34, y); c.close_path()
        fill_out(c, fc, 6)
    for yy in (y - 260, y - 110):
        rrect(c, -900, yy, W + 1800, 34, 6); fill_out(c, lerp_c(FENCE2, rgb("201828"), night * 0.5), 6)


def shed(c, x, t, night=0.6, win=1.0):
    col = lerp_c(rgb("C4553F"), rgb("3A2440"), night * 0.6)
    c.save(); c.translate(x, FLOOR - 60)
    rrect(c, -220, -520, 440, 520, 0); fill_out(c, col, 8)
    c.new_path(); c.move_to(-260, -520); c.line_to(0, -720); c.line_to(260, -520); c.close_path(); fill_out(c, lerp_c(rgb("6B3A2E"), rgb("241830"), night * 0.6), 8)
    rrect(c, -110, -400, 220, 180, 12); fill_out(c, rgb("FFD866") if win > 0.5 else rgb("1E2240"), 7)
    line(c, [(0, -400), (0, -220)], 8); line(c, [(-110, -310), (110, -310)], 8)
    c.restore()


def clothesline(c, t, x0=-100, x1=1200, y=FLOOR - 560, sway=1.0):
    pts = [(lerp(x0, x1, k / 20), y + math.sin(k / 20 * math.pi) * 70) for k in range(21)]
    line(c, pts, 5, rgb("DDDDDD"), 0.9)
    cols = [PINK, BLUE, YEL, GREEN]
    for k, f in enumerate((0.2, 0.38, 0.62, 0.8)):
        px = lerp(x0, x1, f); py = y + math.sin(f * math.pi) * 70
        c.save(); c.translate(px, py); c.rotate(0.08 * math.sin(t * 2 + k) * sway)
        rrect(c, -55, 0, 110, 120 + 20 * (k % 2), 10); fill_out(c, lerp_c(cols[k], rgb("2A2550"), 0.35), 5)
        c.restore()


def veg_bed(c, x, y, w, t, crater=0.0, glowk=0.0, flung=0.0, morning=0.0):
    c.save(); c.translate(x, y)
    c.new_path(); c.save(); c.scale(w / 2, 90); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); fill_out(c, lerp_c(SOIL, rgb("7A5236"), morning), 8)
    for k in range(5):
        line(c, [(-w / 2 + 60, -50 + k * 25), (w / 2 - 60, -50 + k * 25)], 4, SOIL2, 0.5)
    r = random.Random(11)
    for k in range(7):
        px = -w / 2 + 70 + k * (w - 140) / 6; py = -30 + r.uniform(-15, 15)
        if crater > 0.01 and abs(px) < 140:
            continue
        if k % 2 == 0:
            for j in range(3):
                c.new_path(); c.save(); c.translate(px - 18 + j * 18, py - 50); c.rotate(-0.4 + j * 0.4); c.scale(10, 40); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); fill_out(c, GREEN, 3)
            c.new_path(); c.move_to(px - 16, py - 15); c.line_to(px, py + 30); c.line_to(px + 16, py - 15); c.close_path(); fill_out(c, rgb("FF8A2A"), 4)
        else:
            c.new_path(); c.arc(px, py - 25, 38, 0, 2 * math.pi); fill_out(c, rgb("6BCB77"), 5)
            line(c, [(px - 20, py - 25), (px + 20, py - 25)], 3, OUT, 0.4)
    if crater > 0.01:
        c.new_path(); c.save(); c.scale(150 * crater, 50 * crater); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); fill_out(c, rgb("2A1810"), 6)
        glow(c, 0, -20, 260 * crater, STARG, glowk)
    c.restore()
    if flung > 0.01:
        r = random.Random(5)
        for k in range(8):
            an = -math.pi / 2 + r.uniform(-1.2, 1.2); d = flung * r.uniform(300, 650)
            px = x + math.cos(an) * d; py = y - 40 + math.sin(an) * d + 900 * flung * flung * 0.6
            c.save(); c.translate(px, py); c.rotate(flung * 9 + k)
            if k % 2 == 0:
                c.new_path(); c.move_to(-14, -30); c.line_to(0, 34); c.line_to(14, -30); c.close_path(); fill_out(c, rgb("FF8A2A"), 4)
                line(c, [(0, -30), (0, -60)], 8, GREEN)
            else:
                c.new_path(); c.arc(0, 0, 22, 0, 2 * math.pi); fill_out(c, SOIL, 4)
            c.restore()


def garden(c, t, night=1.0, starsa=1.0, black=0.0, moona=1.0, glowk=0.0, crater=0.0, flung=0.0, morning=0.0, many=0.0, seed=3):
    top = lerp_c(lerp_c(SKY1, rgb("050510"), black), MORN1, morning)
    bot = lerp_c(lerp_c(SKY2, rgb("0C0C1E"), black), MORN2, morning)
    sky(c, top, bot)
    sky_stars(c, t, starsa * (1 - black) * (1 - morning), seed=seed)
    if moona > 0.01 and morning < 0.5:
        c.save(); c.translate(860, 160); c.scale(0.9, 0.9)
        glow(c, 0, 0, 240, (1, 1, 0.85), 0.5 * moona)
        moon(c, 0, 0, 90); c.restore()
    if morning > 0.01:
        glow(c, 200, 600, 500, (1, 0.85, 0.5), morning)
        c.new_path(); c.arc(200, 650, 110, 0, 2 * math.pi); c.set_source_rgba(*rgb("FFD54A"), morning); c.fill()
    shed(c, 170, t, night=lerp(night, 0.0, morning), win=1.0 - morning)
    fence(c, t, night=lerp(night, 0.0, morning))
    c.rectangle(-900, FLOOR - 60, W + 1800, H + 900); c.set_source_rgb(*lerp_c(GRASSN, rgb("5DBB63"), morning)); c.fill()
    line(c, [(-900, FLOOR - 60), (W + 900, FLOOR - 60)], 6)
    r = random.Random(8)
    for k in range(40):
        gx = r.uniform(-300, 1400); gy = r.uniform(FLOOR - 40, FLOOR + 500)
        line(c, [(gx, gy), (gx - 8, gy - 30)], 4, lerp_c(rgb("2E6B47"), rgb("3E9E4E"), morning), 0.8)
    veg_bed(c, 600, FLOOR + 230, 760, t, crater=crater, glowk=glowk, flung=flung, morning=morning)
    if many > 0.01:
        rr = random.Random(21)
        for k in range(16):
            gx = rr.uniform(-100, 1180); gy = rr.uniform(FLOOR - 30, FLOOR + 520)
            if 260 < gx < 940 and FLOOR + 150 < gy < FLOOR + 330:
                continue
            q = clamp(many * 1.6 - k / 16 * 0.6)
            if q <= 0.01:
                continue
            glow(c, gx, gy, 170 * q, STARG, 0.8)
            star(c, gx, gy, 30 * q, k + 0.2 * math.sin(t * 2 + k), STARY, 1.0)


def telescope(c, x, y, s, rot=-0.6, t=0.0):
    c.save(); c.translate(x, y); c.scale(s, s)
    for a in (-0.35, 0.0, 0.35):
        line(c, [(0, -300), (math.sin(a) * 260, 0)], 14, rgb("5A5F72"))
    c.save(); c.translate(0, -320); c.rotate(rot)
    rrect(c, -40, -60, 420, 120, 30); fill_out(c, rgb("3D7DD8"), 8)
    rrect(c, 340, -78, 90, 156, 20); fill_out(c, rgb("2B5FAF"), 8)
    rrect(c, -110, -32, 80, 64, 14); fill_out(c, rgb("2B2D38"), 6)
    for k in range(3):
        line(c, [(60 + k * 90, -60), (60 + k * 90, 60)], 5, OUT, 0.35)
    c.restore()
    c.new_path(); c.arc(0, -320, 26, 0, 2 * math.pi); fill_out(c, GOLD, 5)
    c.restore()


def funki(c, x, y, s, t, rot=0.0, mouth="smile", blink=False, dim=0.0, glowk=1.0, look=(0, 0), tear=0.0, eyes=1.0):
    """Sternenkind Funki."""
    if s <= 0.01:
        return
    br = 1 - dim
    glow(c, x, y, 300 * s, STARG, glowk * br)
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    pts = []
    for i in range(10):
        rr = 150 if i % 2 == 0 else 72
        an = i * math.pi / 5 - math.pi / 2
        pts.append((math.cos(an) * rr, math.sin(an) * rr))
    c.new_path()
    for i, (px, py) in enumerate(pts):
        (c.move_to if i == 0 else c.line_to)(px, py)
    c.close_path(); c.set_line_join(cairo.LINE_JOIN_ROUND)
    fill_out(c, lerp_c(rgb("8A8A9A"), STARY, br), 9)
    c.new_path(); c.arc(-30, -45, 18, 0, 2 * math.pi); c.set_source_rgba(1, 1, 1, 0.55 * br); c.fill()
    lx, ly = look
    for sg in (-1, 1):
        ex = sg * 34 + lx * 8; ey = -8 + ly * 6
        if blink:
            line(c, [(ex - 16, ey), (ex + 16, ey)], 7)
        else:
            c.new_path(); c.save(); c.translate(ex, ey); c.scale(1, 1.25 * eyes); c.arc(0, 0, 17, 0, 2 * math.pi); c.restore(); c.set_source_rgb(*OUT); c.fill()
            c.new_path(); c.arc(ex - 5, ey - 7, 6, 0, 2 * math.pi); c.set_source_rgb(*WHITE); c.fill()
    for sg in (-1, 1):
        c.new_path(); c.arc(sg * 62, 22, 13, 0, 2 * math.pi); c.set_source_rgba(1, 0.5, 0.6, 0.5 * br); c.fill()
    if mouth == "smile":
        c.new_path(); c.arc(0, 26, 22, 0.2, math.pi - 0.2); c.set_source_rgb(*OUT); c.set_line_width(7); c.stroke()
    elif mouth == "o":
        c.new_path(); c.save(); c.translate(0, 36); c.scale(13, 17); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); c.set_source_rgb(*OUT); c.fill()
    elif mouth == "sad":
        c.new_path(); c.arc(0, 52, 20, math.pi + 0.3, 2 * math.pi - 0.3); c.set_source_rgb(*OUT); c.set_line_width(7); c.stroke()
    if tear > 0.01:
        ph = (t * 0.8) % 1
        c.new_path(); c.save(); c.translate(-34, 15 + ph * 60); c.scale(8, 12); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); c.set_source_rgba(*TEAR, tear * (1 - ph)); c.fill()
    c.restore()


def falling_star(c, t, x0, y0, x1, y1, q, size=1.0, a=1.0):
    """Stern mit Feuerschweif, q = Fortschritt 0..1."""
    if q <= 0 or q >= 1.0:
        return
    for k in range(16):
        qq = clamp(q - k * 0.02)
        tx = lerp(x0, x1, qq); ty = lerp(y0, y1, qq)
        c.new_path(); c.arc(tx, ty, (34 - k * 2) * size, 0, 2 * math.pi)
        c.set_source_rgba(1, lerp(0.95, 0.5, k / 16), lerp(0.6, 0.2, k / 16), a * (1 - k / 16) * 0.8); c.fill()
    x = lerp(x0, x1, q); y = lerp(y0, y1, q)
    glow(c, x, y, 160 * size, STARG, a)
    star(c, x, y, 50 * size, t * 6, rgb("FFF59D"), a)


def star_rain(c, t, a=1.0, n=18, seed=4, speed=1.0, y1=FLOOR + 200):
    r = random.Random(seed)
    for k in range(n):
        ph = (t * 0.6 * speed * r.uniform(0.7, 1.3) + r.uniform(0, 1)) % 1
        x0 = r.uniform(-200, 1300); x1 = x0 + r.uniform(-300, 100)
        falling_star(c, t, x0, -500, x1, r.uniform(FLOOR - 100, y1), ph, r.uniform(0.4, 0.9), a)


def net(c, x, y, s, rot, t, stars_in=0, dimk=0.0):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    line(c, [(0, 0), (0, -420)], 16, WOOD2)
    c.new_path(); c.save(); c.translate(0, -520); c.scale(110, 100); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore()
    c.set_source_rgb(*OUT); c.set_line_width(10); c.stroke()
    c.new_path(); c.move_to(-110, -520); c.curve_to(-120, -300, 120, -300, 110, -520); c.set_source_rgba(1, 1, 1, 0.25); c.fill_preserve(); c.set_source_rgba(1, 1, 1, 0.7); c.set_line_width(4); c.stroke()
    for k in range(stars_in):
        star(c, -40 + k * 40, -420 + 15 * math.sin(t * 5 + k), 26, t + k, lerp_c(STARY, rgb("9A9AAA"), dimk))
    c.restore()


def star_jar(c, x, y, s, t, dim=0.0, lid=0.0, empty=False, seed=0):
    """Glas mit Stern; lid 0=zu, 1=weg geflogen."""
    c.save(); c.translate(x, y); c.scale(s, s)
    if not empty:
        fl = 1.0 if dim < 0.5 else (0.6 + 0.4 * (math.sin(t * 23 + seed) > -0.2))
        br = (1 - dim) * fl
        glow(c, 0, -110, 220, STARG, br)
        star(c, 0, -110, 52, 0.3 * math.sin(t * 2 + seed), lerp_c(rgb("7A7A8C"), STARY, br), 1.0)
        for sg in (-1, 1):
            c.new_path(); c.arc(sg * 15, -115, 6, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
    rrect(c, -80, -220, 160, 220, 30)
    c.set_source_rgba(0.85, 0.95, 1, 0.22); c.fill_preserve(); c.set_source_rgb(*OUT); c.set_line_width(7); c.stroke()
    line(c, [(-50, -190), (-50, -40)], 8, WHITE, 0.45)
    if lid < 0.99:
        c.save(); c.translate(0, -230 - 500 * lid * lid); c.rotate(lid * 6)
        rrect(c, -90, -24, 180, 48, 12); fill_out(c, RED, 6)
        c.restore()
    c.restore()


def shelf(c, x, y, w):
    rrect(c, x - w / 2, y, w, 34, 8); fill_out(c, WOOD, 7)
    for sx in (x - w / 2 + 30, x + w / 2 - 30):
        line(c, [(sx, y + 34), (sx, FLOOR + 300)], 16, WOOD2)


def price_tag(c, x, y, txt, rot=0.15):
    c.save(); c.translate(x, y); c.rotate(rot)
    c.new_path(); c.move_to(-90, -40); c.line_to(80, -40); c.line_to(120, 0); c.line_to(80, 40); c.line_to(-90, 40); c.close_path(); fill_out(c, YEL, 6)
    text_out(c, txt, -5, 18, 50, OUT, sw=0)
    c.restore()


def cloud_sea(c, t, off=0.0, a=1.0, ybase=1200):
    r = random.Random(14)
    for layer in range(3):
        for k in range(9):
            x = (k * 300 - off * (0.6 + layer * 0.4) + r.uniform(0, 200)) % 2600 - 700
            y = ybase + layer * 200 + r.uniform(-60, 60)
            sc = 0.9 + layer * 0.4
            for dx, dy, rr in ((0, 0, 110), (110, -50, 130), (230, 0, 100), (115, 30, 110)):
                c.new_path(); c.arc(x + dx * sc, y + dy * sc, rr * sc, 0, 2 * math.pi)
                c.set_source_rgba(*lerp_c(rgb("8E9AD8"), rgb("E6EAFF"), layer / 2), a); c.fill()


def dark_town(c, t, lights=0.0):
    sky(c, rgb("030308"), rgb("0B0B18"))
    for k in range(-1, 6):
        hx = k * 240 + 120; hh = 380 + 120 * ((k * 5) % 3)
        base = FLOOR - 40
        rrect(c, hx - 105, base - hh, 210, hh + 40, 0); fill_out(c, rgb("141628"), 6)
        c.new_path(); c.move_to(hx - 125, base - hh); c.line_to(hx, base - hh - 120); c.line_to(hx + 125, base - hh); c.close_path(); fill_out(c, rgb("1B1630"), 6)
        for wy in range(int(base - hh + 60), int(base - 120), 130):
            for wx in (-65, 20):
                rrect(c, hx + wx, wy, 45, 70, 10); fill_out(c, rgb("FFD866") if lights > 0.5 and (k + wy) % 3 == 0 else rgb("0E1020"), 4)
    c.rectangle(-900, FLOOR - 40, W + 1800, H + 900); c.set_source_rgb(*rgb("0F1418")); c.fill()


def flashlight_beam(c, x, y, ang, a=1.0, ln=700):
    c.save(); c.translate(x, y); c.rotate(ang)
    g = cairo.LinearGradient(0, 0, ln, 0)
    g.add_color_stop_rgba(0, 1, 0.95, 0.7, 0.55 * a); g.add_color_stop_rgba(1, 1, 0.95, 0.7, 0)
    c.new_path(); c.move_to(0, -10); c.line_to(ln, -140); c.line_to(ln, 140); c.line_to(0, 10); c.close_path(); c.set_source(g); c.fill()
    c.restore()


def roof(c, t, night=1.0):
    sky(c, SKY1, SKY2)
    base = FLOOR + 100
    c.new_path(); c.move_to(-300, base + 500); c.line_to(-300, base); c.line_to(540, base - 380); c.line_to(1380, base); c.line_to(1380, base + 500); c.close_path()
    fill_out(c, rgb("6B2E2E"), 9)
    for k in range(10):
        yy = base - 380 + k * 60
        xl = 540 - (k * 60) * 840 / 380; xr = 540 + (k * 60) * 840 / 380
        line(c, [(xl, yy), (xr, yy)], 5, OUT, 0.35)
    rrect(c, 760, base - 520, 120, 320, 6); fill_out(c, rgb("8A4A3A"), 8)
    rrect(c, 740, base - 540, 160, 40, 6); fill_out(c, rgb("5A3030"), 7)
    r = random.Random(2)
    for k in range(6):
        hx = r.uniform(-200, 1300); hy = base + r.uniform(220, 420)
        rrect(c, hx, hy, 50, 60, 8); fill_out(c, rgb("FFD866"), 4)


def egg(c, x, y, s, t, crack=0.0, wob=0.0):
    c.save(); c.translate(x, y); c.rotate(0.12 * wob * math.sin(t * 18)); c.scale(s, s)
    glow(c, 0, -120, 330, STARG, 0.9 + 0.1 * math.sin(t * 4))
    c.new_path(); c.save(); c.translate(0, -120); c.scale(95, 125); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore()
    g = cairo.LinearGradient(0, -245, 0, 5)
    g.add_color_stop_rgb(0, 1, 0.98, 0.8); g.add_color_stop_rgb(1, 1, 0.82, 0.35)
    c.set_source(g); c.fill_preserve(); c.set_source_rgb(*OUT); c.set_line_width(8); c.stroke()
    for k in range(5):
        star(c, -50 + k * 25, -160 + 40 * ((k * 7) % 3), 12, k, WHITE, 0.6)
    if crack > 0.01:
        pts = [(-70, -140), (-40, -115), (-15, -150), (10, -112), (35, -148), (60, -118), (80, -135)]
        n = max(2, int(len(pts) * crack))
        line(c, pts[:n], 7, OUT)
        glow(c, 0, -135, 140, (1, 1, 0.8), crack)
    c.restore()


# ------------------------------------------------------------------ captions
CAPTIONS_RAW = [
    "Was wäre, wenn alle *Sterne* in Bobs *Garten* fallen?",
    "*Mitternacht.* Bob schaut durchs *Teleskop…* Himmel *SCHWARZ!*",
    "*BUMM!* Ein *glühender* *Stern* im *Gemüsebeet!*",
    "Noch einer – noch *TAUSEND!* Der *Garten* *leuchtet!*",
    "Der *kleinste* Stern *blinzelt:* *„Hallo?“*",
    "Bob nennt ihn *Funki* – und er kann *fliegen!*",
    "Über den *Zaun,* durch die *Wolken* – *festhalten!*",
    "Die Stadt ist *stockdunkel.* Kein *Mond.* *Nichts.*",
    "*Kevin* mit *Netz:* *„Die* *verkaufe* *ich!“*",
    "Sterne in *Gläsern* – ihr *Licht* wird *schwächer…*",
    "*Funki* *flackert:* *„Sonst* *gehen* *wir* *aus!“*",
    "Bob *reißt* jeden *Deckel* *auf!*",
    "Die Sterne *schießen* zurück in den *Himmel!*",
    "Nur *Funki* bleibt *liegen…* zu *schwach.*",
    "Aufs *Dach* – und mit *aller* *Kraft* *WERFEN!*",
    "Ein *neuer* *Stern* – genau über Bobs *Fenster.*",
    "Am *Morgen:* ein *leuchtendes* *Ei…* mit *RISS!*",
]
CAPTIONS = [(ST[i], ST[i + 1], txt) for i, txt in enumerate(CAPTIONS_RAW)]
IMPACTS = []
LAB = []
SCR = []

_MS = cairo.Context(cairo.ImageSurface(cairo.FORMAT_RGB24, 10, 10))


def fit(txt, size, maxw=960):
    _MS.select_font_face(FONT, cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD); _MS.set_font_size(size)
    w = _MS.text_extents(txt).x_advance
    return size if w <= maxw else size * maxw / w


def label(u, t, t_switch, a_txt, b_txt, b_col=YEL, a_size=100, b_size=110):
    a_size = fit(a_txt, a_size); b_size = fit(b_txt, b_size, 900)
    if u > t_switch:
        LAB.append(lambda c: wobble_text(c, b_txt, 540, 1730, b_size * eback(prog(u, t_switch, t_switch + 0.25)), b_col, t, sw=16))
    else:
        LAB.append(lambda c: text_out(c, a_txt, 540, 1730, a_size * pop_in(u, 0.0), WHITE, sw=14))


# ------------------------------------------------------------------ scenes
def S0(t, u, d):
    """Hook: Sterne regnen, Bob schreit nach oben."""
    w, ui = [], []
    hit = F(0, 0.45)
    w.append(lambda c: garden(c, t, starsa=1 - prog(u, 0, hit), many=prog(u, hit, d)))
    w.append(lambda c: star_rain(c, t, 1.0, n=14, speed=1.4))
    pb = bob(x=540, y=FLOOR + 330, s=0.55, look=(0, -1), mouth="o", ma=1.5, es=1.4, arm_l=-2.6 + 0.3 * math.sin(t * 9), arm_r=2.6 - 0.3 * math.sin(t * 9), brow_up=30)
    pb["y"] -= abs(math.sin(t * 7)) * 30
    w.append(X(pb))
    ui.append(lambda c: falling_star(c, t, 1100, -300, 540, 1000, prog(u, 0, hit), 1.6))
    post = [lambda c: flash(c, t, ST[0] + hit, 0.25, (1, 0.95, 0.7))]
    if u > hit:
        ui.append(lambda c: puff(c, t, ST[0] + hit, 540, 1000, 14, (1, 0.9, 0.5), 0.9, 320))
        SCR.append(lambda c: wobble_text(c, "WAAAH!", 540, 760, 120 * pop_in(u, hit), YEL, t, sw=14))
    label(u, t, hit, "WAS WÄRE, WENN…", "DIE STERNE FALLEN!", STARY, b_size=90)
    return dict(world=w, ui=ui, post=post, cam=dict(z=lerp(0.8, 0.92, eio(prog(u, 0, d))), fx=540, fy=1080, rot=0.01 * math.sin(t * 25) * (u > hit)))


def S1(t, u, d):
    """Bob am Teleskop – Sterne verschwinden, Himmel wird schwarz."""
    w, ui = [], []
    look = F(1, 0.35); black = F(1, 0.75)
    bk = prog(u, black - 0.6, black + 0.2)
    w.append(lambda c: garden(c, t, starsa=1.0, black=bk, moona=1 - bk))
    w.append(lambda c: clothesline(c, t))
    w.append(lambda c: telescope(c, 640, FLOOR + 300, 0.9, -0.75, t))
    pb = bob(x=lerp(250, 420, eo(prog(u, 0, look))), y=FLOOR + 330, s=0.5, look=(1, -0.6), mouth="smile" if u < black else "o", ma=1.0 + 0.5 * (u > black),
             es=1.0 + 0.5 * (u > black), arm_l=-0.3, arm_r=1.7, brow_up=25 * (u > black))
    if u < look:
        walk(pb, t, 10, 0.3)
    w.append(X(pb))
    ui.append(lambda c: wobble_text(c, "00:00", 820, 880, 90 * pop_in(u, 0.1), WHITE, t, sw=12) if u < black else None)
    if u > black:
        SCR.append(lambda c: wobble_text(c, "WAS?!", 300, 900, 120 * pop_in(u, black), WHITE, t, sw=14))
    label(u, t, black, "MITTERNACHT…", "DER HIMMEL IST LEER!", rgb("BFD7FF"), b_size=92)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.85, 0.98, eio(prog(u, 0, d))), fx=lerp(520, 600, eio(prog(u, 0, d))), fy=1100))


def S2(t, u, d):
    """BUMM: Riesenstern kracht ins Gemüsebeet."""
    w, ui = [], []
    hit = F(2, 0.12)
    w.append(lambda c: garden(c, t, starsa=0.0, black=1.0, moona=0.0, crater=eo(prog(u, hit, hit + 0.3)), glowk=prog(u, hit, hit + 0.5),
                              flung=prog(u, hit, hit + 1.6) if u < hit + 1.6 else 0.0))
    if u < hit:
        ui.append(lambda c: falling_star(c, t, 1200, -500, 600, FLOOR + 230, prog(u, -0.3, hit), 2.0))
    else:
        ui.append(lambda c: (glow(c, 600, FLOOR + 180, 380, STARG, 0.9 + 0.1 * math.sin(t * 8)), star(c, 600, FLOOR + 190, 80, 0.3, STARY)))
        ui.append(lambda c: puff(c, t, ST[2] + hit, 600, FLOOR + 200, 16, (0.55, 0.4, 0.3), 1.2, 420))
    pb = bob(x=230 - 60 * eo(prog(u, hit, hit + 0.3)), y=FLOOR + 330, s=0.48, look=(1, 0.3), mouth="o", ma=1.5, es=1.5, arm_l=-2.4, arm_r=2.4,
             rot=-0.25 * eo(prog(u, hit, hit + 0.3)), brow_up=35)
    w.append(X(pb))
    post = [lambda c: flash(c, t, ST[2] + hit, 0.3, (1, 0.95, 0.7))]
    if u > hit:
        SCR.append(lambda c: wobble_text(c, "BUMM!", 620, 820, 180 * pop_in(u, hit), RED, t, sw=18))
    label(u, t, F(2, 0.5), "BUMM!", "IM GEMÜSEBEET!", rgb("FF8A2A"))
    return dict(world=w, ui=ui, post=post, cam=dict(z=0.9, fx=560, fy=1150))


def S3(t, u, d):
    """Tausend Sterne regnen, Garten leuchtet, Bob dreht sich staunend."""
    w, ui = [], []
    many = F(3, 0.3); lit = F(3, 0.6)
    w.append(lambda c: garden(c, t, starsa=0.0, black=1.0 - 0.7 * prog(u, lit, lit + 0.6), moona=0.0, crater=1.0, glowk=1.0, many=prog(u, 0.2, lit + 0.4)))
    w.append(lambda c: star(c, 600, FLOOR + 190, 80, 0.3, STARY))
    ui.append(lambda c: star_rain(c, t, 1.0, n=10 + int(20 * prog(u, 0, many)), seed=7, speed=1.8))
    pb = bob(x=540, y=FLOOR + 380, s=0.5, look=(math.sin(t * 4), -0.6), mouth="grin" if u > lit else "o", ma=1.4, es=1.3, happy=u > lit,
             arm_l=-2.5, arm_r=2.5, sx=math.cos(t * 5) if u > lit else 1.0)
    w.append(X(pb))
    ui.append(lambda c: [sparkle(c, 540 + 380 * math.cos(t * 2 + k * 1.3), 1100 + 300 * math.sin(t * 2.4 + k * 1.3), 30, 1.0) for k in range(5)])
    if u > many:
        SCR.append(lambda c: wobble_text(c, "TAUSEND!", 540, 740, 130 * pop_in(u, many), STARY, t, sw=16))
    label(u, t, lit, "UND NOCH EINER…", "ALLES LEUCHTET!", STARY)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.95, 0.8, eio(prog(u, 0, d))), fx=540, fy=1100, rot=0.012 * math.sin(t * 3)))


def S4(t, u, d):
    """Close: kleinster Stern im Krater blinzelt – „Hallo?“"""
    w, ui = [], []
    bl = F(4, 0.4); hi = F(4, 0.78)
    w.append(lambda c: garden(c, t, starsa=0.0, black=0.4, moona=0.0, crater=1.0, glowk=1.0, many=1.0))
    blink = bl < u < bl + 0.5 and int(u * 6) % 2 == 0
    ui.append(lambda c: funki(c, 600, FLOOR + 140 - 8 * math.sin(t * 3), 0.5 + 0.03 * math.sin(t * 4), t, mouth="o" if u > hi else "smile",
                              blink=blink or u < bl - 0.4, look=(-0.6, -0.3)))
    pb = bob(x=300, y=FLOOR + 380, s=0.5, look=(1, 0.5), mouth="o", ma=1.0, es=1.2 + 0.4 * (u > hi), arm_l=-0.3, arm_r=1.2, sit=0.3, brow_up=25 * (u > hi))
    w.append(X(pb))
    if u > hi:
        SCR.append(lambda c: say(c, 700, 860, ["Hallo?"], pop_in(u, hi), tail=(-0.2, 1), size=72, col=rgb("FFF6C8")))
    label(u, t, bl, "PSSST…", "ER BLINZELT!", STARY)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.05, 0.02, 0.1), 0.4)],
                cam=dict(z=lerp(1.0, 1.3, eio(prog(u, 0, d))), fx=lerp(500, 540, eio(prog(u, 0, d))), fy=lerp(1250, 1350, eio(prog(u, 0, d)))))


def S5(t, u, d):
    """Funki! – er fliegt Loopings um Bob."""
    w, ui = [], []
    up = F(5, 0.5)
    w.append(lambda c: garden(c, t, starsa=0.0, black=0.4, moona=0.0, crater=1.0, glowk=0.8, many=1.0))
    pb = bob(x=420, y=FLOOR + 340, s=0.5, look=(1, -0.5) if u < up else (math.cos(t * 4), -0.7), mouth="grin", ma=1.4, happy=u > up + 0.4, arm_l=-0.3, arm_r=2.4,
             es=1.2)
    w.append(X(pb))
    if u < up:
        fx_, fy_ = 620, FLOOR + 140 - 300 * eo(prog(u, up - 0.6, up))
    else:
        ph = (u - up) * 4
        fx_, fy_ = 420 + 330 * math.cos(ph), 1000 + 230 * math.sin(ph)
    trail = [(420 + 330 * math.cos((u - up - k * 0.05) * 4), 1000 + 230 * math.sin((u - up - k * 0.05) * 4)) for k in range(14)] if u > up + 0.3 else []
    ui.append(lambda c: [sparkle(c, px, py, 24 - k, 1 - k / 14) for k, (px, py) in enumerate(trail)])
    ui.append(lambda c: funki(c, fx_, fy_, 0.42, t, rot=(u - up) * 6 if u > up else 0.0, mouth="smile"))
    SCR.append(lambda c: wobble_text(c, "FUNKI!", 540, 760, 130 * pop_in(u, F(5, 0.15)), STARY, t, sw=16))
    label(u, t, up, "SEIN NAME…", "ER KANN FLIEGEN!", STARY)
    return dict(world=w, ui=ui, cam=dict(z=0.88, fx=500, fy=1100))


def S6(t, u, d):
    """Flug: über den Zaun, dann durch das Wolkenmeer."""
    w, ui = [], []
    up = F(6, 0.4)
    if u < up:
        q = prog(u, 0, up)
        w.append(lambda c: garden(c, t, starsa=0.0, black=0.4, moona=0.0, crater=1.0, glowk=0.8, many=1.0))
        fx_, fy_ = lerp(200, 900, q), lerp(FLOOR + 100, 300, eio(q))
        rot = -0.5
    else:
        q = prog(u, up, d)
        w.append(lambda c: (sky(c, rgb("10164A"), rgb("3B3F8A")), cloud_sea(c, t, off=u * 900, a=1.0, ybase=1250)))
        w.append(lambda c: [star(c, (k * 350 - u * 200) % 1500 - 200, 300 + 90 * (k % 3), 18, 0, WHITE, 0.6) for k in range(6)])
        fx_, fy_ = 600 + 60 * math.sin(t * 3), 800 + 80 * math.sin(t * 2)
        rot = -0.15 + 0.1 * math.sin(t * 4)
    ui.append(lambda c: funki(c, fx_, fy_, 0.36, t, rot=rot, mouth="smile"))
    pb = bob(x=fx_ - 40, y=fy_ + 520, s=0.45, center=False, look=(1, -0.3), mouth="o" if u < up + 0.6 else "grin", ma=1.5, es=1.3, arm_l=3.0, arm_r=3.1,
             leg_l=0.6 * math.sin(t * 14), leg_r=-0.6 * math.sin(t * 14), rot=0.1 * math.sin(t * 5))
    pb["lift"] = False
    ui.append(X(pb))
    ui.append(lambda c: speed_lines(c, t, 0.8, cx=fx_, cy=fy_ + 200))
    if u > up:
        ui.append(lambda c: cloud_sea(c, t, off=u * 1500 + 600, a=0.6, ybase=1650))
        SCR.append(lambda c: wobble_text(c, "WUUUSCH!", 540, 760, 120 * pop_in(u, up), WHITE, t, sw=14))
    label(u, t, up, "ÜBER DEN ZAUN…", "DURCH DIE WOLKEN!", rgb("BFD7FF"))
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[6] + up, 0.2)], cam=dict(z=0.9, fx=540, fy=1050, rot=0.02 * math.sin(t * 6)))


def S7(t, u, d):
    """Stadt stockdunkel: kein Mond, keine Sterne, Taschenlampen."""
    w, ui = [], []
    nm = F(7, 0.55); nt = F(7, 0.85)
    w.append(lambda c: dark_town(c, t))
    peop = []
    for k, (px, col) in enumerate(((220, rgb("4A90E2")), (520, rgb("3DDC84")), (840, rgb("B07CFF")))):
        p = bob(x=px, y=FLOOR + 300, s=0.4, body=lerp_c(col, rgb("101018"), 0.55), look=(0.3 * math.sin(t * 2 + k), -0.6), mouth="o", ma=1.0, es=1.3,
                arm_l=-0.3, arm_r=1.3 + 0.25 * math.sin(t * 2 + k), mirror=k == 2)
        peop.append(p)
        hx, hy = hand_pos(p, 1)
        ang = -1.9 + 0.5 * math.sin(t * 1.3 + k * 2) if k != 2 else -1.2 + 0.5 * math.sin(t * 1.3 + k * 2)
        w.append(lambda c, hx=hx, hy=hy, ang=ang: flashlight_beam(c, hx, hy, ang, 1.0))
        w.append(X(p))
    if u > F(7, 0.4):
        SCR.append(lambda c: wobble_text(c, "KEIN MOND?", 540, 740, 96 * pop_in(u, F(7, 0.4)), GREY, t, sw=12) if u < nt else None)
    if u > nt:
        SCR.append(lambda c: wobble_text(c, "NICHTS!", 540, 740, 130 * pop_in(u, nt), WHITE, t, sw=16))
    label(u, t, nm, "UNTEN IN DER STADT…", "STOCKDUNKEL!", GREY, a_size=86)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0, 0, 0), 0.6)],
                cam=dict(z=lerp(0.95, 0.85, eio(prog(u, 0, d))), fx=540, fy=1050))


def S8(t, u, d):
    """Kevin schleicht mit Kescher durch den Garten."""
    w, ui = [], []
    grab = F(8, 0.35); sayk = F(8, 0.6)
    w.append(lambda c: garden(c, t, starsa=0.0, black=0.5, moona=0.0, crater=1.0, glowk=0.7, many=1.0 - 0.5 * prog(u, grab, d)))
    tip = abs(math.sin(t * 5))
    pk = kev(x=lerp(-100, 520, eo(prog(u, 0, grab))), y=FLOOR + 330, s=0.52, look=(1, 0.3), mouth="grin", ma=1.3, brow=0.8, arm_l=-0.3,
             arm_r=lerp(1.0, 2.4, prog(u, grab - 0.3, grab)) + 0.4 * math.sin(t * 8) * (u > grab))
    if u < grab:
        walk(pk, t, 8, 0.25); pk["y"] += 20 * tip
    w.append(X(pk))
    hx, hy = hand_pos(pk, 1)
    ui.append(lambda c: net(c, hx, hy, 0.7, 0.7 + 0.5 * math.sin(t * 8) * (u > grab), t, stars_in=min(3, int(prog(u, grab, d) * 5))))
    if u > sayk:
        SCR.append(lambda c: say(c, 600, 800, ["Die verkaufe", "ich alle!"], pop_in(u, sayk), tail=(-0.3, 1), size=62, col=rgb("D8FFD8")))
        SCR.append(lambda c: wobble_text(c, "€ € €", 300, 1000, 90 * pop_in(u, sayk + 0.2), GREEN, t, sw=12))
    label(u, t, grab, "DA SCHLEICHT KEVIN…", "MIT EINEM NETZ!", GREEN, a_size=86)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0, 0.05, 0), 0.4)],
                cam=dict(z=lerp(0.85, 0.95, eio(prog(u, 0, d))), fx=lerp(400, 560, eio(prog(u, 0, d))), fy=1120))


def JARS(t, dim, lid=None, empties=()):
    out = []
    for row, yy in enumerate((FLOOR - 260, FLOOR + 120)):
        for k in range(4):
            idx = row * 4 + k
            x = 200 + k * 230
            ld = lid[idx] if lid else 0.0
            out.append(lambda c, x=x, yy=yy, idx=idx, ld=ld: star_jar(c, x, yy, 0.8, t, dim=dim, lid=ld, empty=idx in empties, seed=idx))
    return out


def S9(t, u, d):
    """Glas-Regal: Licht wird schwächer."""
    w, ui = [], []
    dimk = eio(prog(u, F(9, 0.4), d))
    w.append(lambda c: (sky(c, rgb("1A1030"), rgb("2A1E40")), c.rectangle(-900, FLOOR, W + 1800, H + 900), c.set_source_rgb(*rgb("2A1E18")), c.fill()))
    w.append(lambda c: (shelf(c, 540, FLOOR - 260, 1000), shelf(c, 540, FLOOR + 120, 1000)))
    w += JARS(t, dimk)
    ui.append(lambda c: price_tag(c, 860, 700, "10 €"))
    pk = kev(x=540, y=FLOOR + 520, s=0.6, look=(0, -0.3), mouth="grin", ma=1.4, brow=0.9, arm_l=-1.8 + 0.3 * math.sin(t * 9), arm_r=1.8 - 0.3 * math.sin(t * 9))
    ui.append(X(pk))
    if u > F(9, 0.6):
        SCR.append(lambda c: wobble_text(c, "SCHWÄCHER…", 540, 760, 110 * pop_in(u, F(9, 0.6)), GREY, t, sw=14))
    label(u, t, F(9, 0.55), "IN GLÄSER GESPERRT!", "DAS LICHT STIRBT…", GREY)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.05, 0, 0.1), 0.3 + 0.3 * dimk)],
                cam=dict(z=lerp(0.82, 0.9, eio(prog(u, 0, d))), fx=540, fy=1150))


def S10(t, u, d):
    """Funki im Glas flackert – sonst gehen wir aus."""
    w, ui = [], []
    talk = F(10, 0.3)
    w.append(lambda c: (sky(c, rgb("120A22"), rgb("1E1430")), c.rectangle(-900, FLOOR, W + 1800, H + 900), c.set_source_rgb(*rgb("221812")), c.fill()))
    fl = 0.5 + 0.35 * (math.sin(t * 19) > 0.3)
    ui.append(lambda c: star_jar(c, 540, 1500, 2.6, t, empty=True))
    ui.append(lambda c: funki(c, 540, 1180, 0.65, t, mouth="sad", dim=fl, glowk=0.8, look=(0, 0.3), tear=1.0 * (u > talk)))
    pb = bob(x=880, y=FLOOR + 420, s=0.46, mirror=True, look=(-1, -0.3), mouth="cry", ma=1.0, es=1.2, arm_l=-0.3, arm_r=1.6, tears=prog(u, talk, talk + 0.6), tt=t)
    ui.append(X(pb))
    if u > talk:
        SCR.append(lambda c: say(c, 470, 720, ["Wir müssen", "nach oben…"], pop_in(u, talk), tail=(0.1, 1), size=60, col=rgb("FFF6C8")))
    label(u, t, F(10, 0.6), "FUNKI FLACKERT…", "SONST GEHEN WIR AUS!", rgb("FFD6A5"), b_size=88)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.0, 0.0, 0.1), 0.6)],
                cam=dict(z=lerp(0.9, 1.0, eio(prog(u, 0, d))), fx=600, fy=1100))


def S11(t, u, d):
    """Bob stürmt herein und reißt Deckel auf."""
    w, ui = [], []
    run = F(11, 0.3)
    w.append(lambda c: (sky(c, rgb("1A1030"), rgb("2A1E40")), c.rectangle(-900, FLOOR, W + 1800, H + 900), c.set_source_rgb(*rgb("2A1E18")), c.fill()))
    w.append(lambda c: (shelf(c, 540, FLOOR - 260, 1000), shelf(c, 540, FLOOR + 120, 1000)))
    lids = [clamp((u - run - k * 0.32) / 0.6) for k in range(8)]
    w += JARS(t, 0.6 * (1 - prog(u, run, d)), lid=lids)
    bx = lerp(-200, 200, eo(prog(u, 0, run))) if u < run else 200 + 690 * clamp((u - run) / (0.32 * 7))
    pb = bob(x=bx, y=FLOOR + 560, s=0.5, look=(0.5, -1), mouth="grin" if u > run else "o", ma=1.4, brow=0.8, arm_l=-0.3, arm_r=2.8 + 0.4 * math.sin(t * 20))
    walk(pb, t, 16, 0.4)
    ui.append(X(pb))
    for k in range(8):
        if 0 < lids[k] < 0.6:
            SCR.append(lambda c, k=k: wobble_text(c, "PLOPP!", 200 + (k % 4) * 230, 760 if k < 4 else 860, 80 * pop_in(lids[k] * 0.6, 0.0), YEL, t, sw=10))
    label(u, t, run, "BOB STÜRMT LOS!", "DECKEL AUF!", RED)
    return dict(world=w, ui=ui, cam=dict(z=0.84, fx=540, fy=1150, rot=0.01 * math.sin(t * 22)))


def S12(t, u, d):
    """Sterne schießen in den Himmel zurück."""
    w, ui = [], []
    fill = prog(u, 0.3, d - 0.3)
    w.append(lambda c: garden(c, t, starsa=fill, black=0.5 * (1 - fill), moona=prog(u, d * 0.6, d), crater=1.0, glowk=0.4, many=0.0))
    r = random.Random(31)
    for k in range(16):
        x0 = r.uniform(100, 980); x1 = x0 + r.uniform(-300, 300); y1 = r.uniform(-300, 400); t0 = r.uniform(0, d * 0.75)
        q = prog(u, t0, t0 + 0.9)
        ui.append(lambda c, x0=x0, x1=x1, y1=y1, q=q: falling_star(c, t, x0, FLOOR + 200, x1, y1, q, 0.7))
    pb = bob(x=540, y=FLOOR + 400, s=0.5, look=(0, -1), mouth="grin", ma=1.5, happy=True, arm_l=-2.6 + 0.3 * math.sin(t * 10), arm_r=2.6 - 0.3 * math.sin(t * 10))
    pb["y"] -= abs(math.sin(t * 8)) * 40
    w.append(X(pb))
    ui.append(lambda c: confetti(c, t, ST[12] + 0.3, 40))
    SCR.append(lambda c: wobble_text(c, "FLIEGT!", 540, 760, 130 * pop_in(u, 0.3), STARY, t, sw=16))
    label(u, t, d * 0.5, "ZURÜCK NACH OBEN…", "EINER NACH DEM ANDEREN!", STARY, b_size=84)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.9, 0.75, eio(prog(u, 0, d))), fx=540, fy=lerp(1150, 950, eio(prog(u, 0, d)))))


def S13(t, u, d):
    """Funki bleibt liegen, zu schwach."""
    w, ui = [], []
    weak = F(13, 0.5)
    w.append(lambda c: garden(c, t, starsa=1.0, black=0.0, moona=1.0, crater=1.0, glowk=0.0, many=0.0))
    fl = 0.65 + 0.25 * (math.sin(t * 13) > 0.5)
    ui.append(lambda c: funki(c, 600, FLOOR + 200, 0.42, t, rot=1.2, mouth="sad", dim=fl, glowk=0.6, blink=u > weak, look=(0, 0.5)))
    pb = bob(x=lerp(250, 400, eo(prog(u, 0, 0.8))), y=FLOOR + 380, s=0.5, look=(1, 0.6), mouth="cry", ma=1.0, es=1.1, arm_l=-0.3, arm_r=1.0,
             sit=0.4 * prog(u, 0.8, 1.4), tears=prog(u, 0.5, 1.2), tt=t)
    w.append(X(pb))
    if u > weak:
        SCR.append(lambda c: wobble_text(c, "FUNKI?!", 540, 760, 120 * pop_in(u, weak), rgb("FFD6A5"), t, sw=14))
    label(u, t, weak, "NUR FUNKI BLEIBT…", "ZU SCHWACH…", rgb("FFD6A5"))
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.0, 0.0, 0.12), 0.55)],
                cam=dict(z=lerp(0.95, 1.2, eio(prog(u, 0, d))), fx=520, fy=lerp(1200, 1300, eio(prog(u, 0, d)))))


def S14(t, u, d):
    """Dach: Anlauf und Wurf."""
    w, ui = [], []
    run = F(14, 0.3); throw = F(14, 0.72)
    w.append(lambda c: roof(c, t))
    w.append(lambda c: sky_stars(c, t, 1.0, n=40, seed=9, ymax=600))
    base = FLOOR + 100
    if u < run:
        bx = lerp(120, 260, prog(u, 0, run)); by = base - (bx + 300) * 380 / 840 + 60
        pb = bob(x=bx, y=by, s=0.5, look=(1, -0.5), mouth="line", ma=1.0, brow=0.6, arm_l=-0.3, arm_r=2.0, rot=0.3)
        walk(pb, t, 8, 0.25)
    elif u < throw:
        q = prog(u, run, throw); bx = lerp(260, 500, q); by = base - min(380, (bx + 300) * 380 / 840) + 60
        pb = bob(x=bx, y=by, s=0.5, look=(1, -0.8), mouth="o", ma=1.4, brow=0.9, arm_l=-0.3, arm_r=lerp(2.0, -0.6, q), rot=0.25)
        walk(pb, t, 20, 0.5)
    else:
        pb = bob(x=520, y=base - 320 + 60, s=0.5, look=(0.5, -1), mouth="grin", ma=1.6, arm_l=-2.8, arm_r=3.0, brow_up=30)
    w.append(X(pb))
    if u < throw:
        hx, hy = hand_pos(pb, 1)
        ui.append(lambda c: funki(c, hx, hy - 50, 0.32, t, mouth="sad", dim=0.5, glowk=0.5, blink=True))
    else:
        q = eo(prog(u, throw, d))
        fxx = lerp(560, 640, q); fyy = lerp(base - 650, -250, q)
        ui.append(lambda c: [sparkle(c, lerp(560, 640, max(0, q - k * 0.04)), lerp(base - 650, -250, max(0, q - k * 0.04)), 26, 1 - k / 10) for k in range(10)])
        ui.append(lambda c: funki(c, fxx, fyy, 0.3 + 0.2 * q, t, rot=q * 10, mouth="smile", dim=lerp(0.5, 0.0, q), glowk=lerp(0.5, 1.6, q)))
        SCR.append(lambda c: wobble_text(c, "FLIEG, FUNKI!", 540, 760, 110 * pop_in(u, throw), STARY, t, sw=14))
    post = [lambda c: flash(c, t, ST[14] + throw, 0.25, (1, 0.95, 0.7))]
    label(u, t, throw, "AUFS DACH…", "MIT ALLER KRAFT!", STARY)
    return dict(world=w, ui=ui, post=post, cam=dict(z=lerp(0.85, 0.78, eio(prog(u, 0, d))), fx=540, fy=lerp(1050, 900, eio(prog(u, throw, d)))))


def S15(t, u, d):
    """Fensterblick: neuer Stern blinkt über Bobs Fenster."""
    w, ui = [], []
    blink = F(15, 0.35)

    def outside(cc):
        sky(cc, SKY1, SKY2); sky_stars(cc, t, 1.0, n=30, seed=5)
        k = prog(u, blink - 0.3, blink + 0.3)
        glow(cc, 540, 900, 500 * k, STARG, 0.8 + 0.2 * math.sin(t * 5))
        star(cc, 540, 900, 150 * eback(k) if k > 0 else 0.01, 0.2 * math.sin(t * 2), STARY)
        if k > 0.5:
            for sg in (-1, 1):
                cc.new_path(); cc.arc(540 + sg * 36, 888, 14, 0, 2 * math.pi); cc.set_source_rgb(*OUT); cc.fill()
            cc.new_path(); cc.arc(540, 915, 20, 0.2, math.pi - 0.2); cc.set_source_rgb(*OUT); cc.set_line_width(6); cc.stroke()
    w.append(lambda c: room(c, t, rgb("BFD8F2"), rgb("C9905F"), night=1.0, win=(540, 640, 600, 520), outside=outside, curtain=rgb("4A90E2")))
    pb = bob(x=540, y=FLOOR + 330, s=0.55, look=(0, -1), mouth="smile", ma=1.2, es=1.1, arm_l=-0.3, arm_r=2.4 + 0.25 * math.sin(t * 6) * (u > blink + 0.5),
             tears=0.6, tt=t, happy=u > blink + 0.8)
    w.append(X(pb))
    if u > blink + 0.5:
        ui.append(lambda c: [heart(c, 540 + 200 * math.cos(t * 1.5 + k * 2.1), 900 + 80 * math.sin(t * 1.5 + k * 2.1), 0.45, PINK) for k in range(3)])
        SCR.append(lambda c: say(c, 820, 1250, ["Danke,", "Funki!"], pop_in(u, blink + 0.7), tail=(-0.5, 1), size=58, col=rgb("E3E6F5")))
    label(u, t, blink, "AM HIMMEL…", "EIN NEUER STERN!", STARY)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.85, 0.95, eio(prog(u, 0, d))), fx=540, fy=lerp(1100, 1050, eio(prog(u, 0, d)))))


def S16(t, u, d):
    """Twist: Morgen, leuchtendes Ei im Beet bekommt einen Riss."""
    w, ui = [], []
    see = F(16, 0.35); crk = F(16, 0.8)
    w.append(lambda c: garden(c, t, night=0.0, starsa=0.0, moona=0.0, morning=1.0, crater=0.7, glowk=0.0))
    pb = bob(x=lerp(-100, 300, eo(prog(u, 0, see))), y=FLOOR + 400, s=0.5, look=(1, 0.4), mouth="smile" if u < see else "o", ma=1.0 + 0.6 * (u > see),
             es=1.0 + 0.6 * (u > crk), arm_l=-0.3, arm_r=0.3, brow_up=35 * (u > crk))
    if u < see:
        walk(pb, t, 10, 0.3)
    w.append(X(pb))
    ui.append(lambda c: egg(c, 600, FLOOR + 240, 0.8, t, crack=prog(u, crk, crk + 0.5), wob=prog(u, crk - 0.3, crk)))
    if u > see:
        SCR.append(lambda c: wobble_text(c, "EIN EI?!", 330, 900, 110 * pop_in(u, see), YEL, t, sw=14) if u < crk else None)
    if u > crk:
        SCR.append(lambda c: wobble_text(c, "KNACKS!", 600, 860, 150 * pop_in(u, crk), RED, t, sw=16))
    label(u, t, crk, "AM NÄCHSTEN MORGEN…", "ES BEKOMMT EINEN RISS!", YEL, a_size=86, b_size=86)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[16] + crk, 0.15, (1, 1, 0.8))],
                cam=dict(z=lerp(0.85, 1.25, eio(prog(u, see, d))), fx=lerp(500, 600, eio(prog(u, see, d))), fy=lerp(1150, 1300, eio(prog(u, see, d)))))


def S17(t, u, d):
    w, ui = [], []
    schreib = F(17, 0.5)
    folge = F(17, 0.8)
    w.append(lambda c: garden(c, t, starsa=1.0, black=0.0, moona=1.0, crater=0.0, glowk=0.0))
    kq = prog(u, 0, 0.3)

    def endcard(c):
        c.set_source_rgba(0.04, 0.04, 0.12, 0.72 * kq); c.paint()
        s1 = max(0.001, eback(prog(u, 0.05, 0.35)))
        text_out(c, "Was würdest DU mit einem", 540, 420, 70 * s1, WHITE)
        text_out(c, "gefallenen", 540, 540, 92 * s1, STARY, sw=14)
        text_out(c, "Stern machen?", 540, 660, 92 * s1, YEL, sw=16)
        s2 = max(0.001, eback(prog(u, 0.4, 0.7)))
        funki(c, 380, 960, 0.4 * s2, t, rot=0.2 * math.sin(t * 3), mouth="smile")
        egg(c, 720, 1080, 0.55 * s2, t, crack=1.0, wob=0.5)
        pb = bob(x=540, y=1270, s=0.3 * s2, look=(0, -0.3), mouth="grin", ma=1.2, happy=True, arm_l=-2.2, arm_r=2.2)
        pb["y"] -= abs(math.sin(t * 6)) * 20
        draw_bob(c, pb)
        text_out(c, "Schreib's in die Kommentare!", 540, 1340, 56 * max(0.001, eback(prog(u, schreib, schreib + 0.3))), YEL)
        s4 = max(0.001, eback(prog(u, folge, folge + 0.3)))
        pul = 1 + 0.06 * math.sin(max(0, u - folge - 0.3) * 8)
        c.save(); c.translate(540, 1480); c.scale(s4 * pul, s4 * pul)
        rrect(c, -330, -75, 660, 150, 75); fill_out(c, RED, 8)
        c.restore()
        text_out(c, "+ Folge Bob", 540, 1505, 72 * s4 * pul, WHITE, sw=10)
    return dict(world=w, ui=ui, cam=dict(z=0.85, fx=540, fy=1000), post=[endcard])


FNS = [S0, S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16, S17]
IMPACTS += [(FA(0, 0.45), 0.5), (FA(2, 0.12), 0.8), (FA(3, 0.3), 0.3), (FA(6, 0.4), 0.3), (FA(14, 0.72), 0.5), (FA(16, 0.8), 0.5)]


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
        if f:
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
        os.makedirs("stills42", exist_ok=True)
        for ts in sys.argv[2:]:
            render_png(float(ts), f"stills42/f_{float(ts):05.2f}.png")
    elif sys.argv[1] == "st":
        print(ST, DUR)
    else:
        render_range(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
