#!/usr/bin/env python3
"""Was wäre, wenn Bobs Schneemann nachts lebendig wird – und vor dem Tauwetter fliehen muss? (>60 s)

Neu: Schneemann Knopf mit Augen-Hook, Bau-Szene (Kugeln wachsen, Karotte fliegt, Hut fällt),
Mitternachts-Garten mit Turmuhr, Rodelhang + Schneeballschlacht, Wohnzimmer mit Sofa + Röhren-TV-Wetterbericht
(+20 °C-Sonne), tropfende Karottennase im Close-up, Schlitten-Jagd durch die tauende Stadt mit Sonne,
Eiswagen (Kühlwagen) mit Erdbeereis- und Fischstäbchen-Kartons, Kevin mit Riesen-Föhn, Hitzewellen,
Schneeball in den Föhn (PUFF + Rußgesicht), Seilbahn-Gondel durchs Gebirge, Gipfel mit Becher-Vergleich,
Schal-Geschenk, Schneemann-Armee, Twist: Kevin ist im Eisblock eingefroren."""
import sys, os, math, random, subprocess
import cairo
import bob as B
from bob import (W, H, FPS, FLOOR, rgb, clamp, lerp, prog, eo, ei, eio, eback, bob, walk, draw_bob,
                 sparkle, heart, text_out, rrect, fill_out, line, background, head_pos, hearts_burst,
                 star, OUT, WHITE, YEL, GOLD, GREEN, GREY, RED, BLUE, PINK, TEAR, SKIN, FONT)
from bob12 import vignette
from bob13 import flash, moon
from bob14 import say, pop_in, wobble_text
from bob25 import lerp_c
from bob35 import (snowfall, town, tree, carrot, sled, snowball, puff, stars, room, SNOW, SNOWS, CARROT, ICEB,
                   NIGHT, WOOD, WOOD2)
from bob35 import sky as sky35
from bob36 import bob_scarf
from bob38 import snow_hill, slope_y
from bob41 import speed_lines
from bob44 import glow

try:
    from vo54_segments import SEGS
except Exception:
    SEGS = [(i * 4.0, i * 4.0 + 3.8) for i in range(17)]

NS = len(SEGS)
PADS = [0.6] * (NS - 1) + [1.8]
VO_DELAY = 0.05
ST = [0.0]
for (a, b), pd in zip(SEGS, PADS):
    ST.append(round(ST[-1] + (b - a) + pd, 2))
DUR = ST[-1]


def F(i, f):
    return VO_DELAY + f * (SEGS[i][1] - SEGS[i][0])


def FA(i, f):
    return ST[i] + F(i, f)


LENA = rgb("F5C542"); KEV = rgb("5DBB63"); MIA = rgb("4A90E2"); TOM = rgb("9B6DDB"); ALI = rgb("F28C38")
HOT = rgb("FF7A3D"); HOT2 = rgb("FFC24A"); FROST = rgb("BFEFFF"); STRAW = rgb("FF8FB1"); FISHB = rgb("5AA9E6")
TRUCK = rgb("FFF3E0"); MTN = rgb("6C7FA8"); MTN2 = rgb("4E5F86"); CAB = rgb("E9565F")


def kevin(**kw):
    d = dict(body=KEV, cap=True, euro=True); d.update(kw); return bob(**d)


# ------------------------------------------------------------------ Knopf, der Schneemann
def knopf(c, x, y, s, t, k1=1.0, k2=1.0, k3=1.0, nose=1.0, hat=1.0, scarf=1.0, melt=0.0, mouth="smile", look=(0, 0),
          blink=1.0, wave=0.0, sweat=0.0, drip=0.0, eyes=1.0, hop=0.0, glowk=0.0, cheeks=0.0, arms=1.0):
    """Schneemann, (x, y) = Boden. Höhe bei s=1 ≈ 760 (mit Hut)."""
    if s <= 0.01:
        return
    if melt > 0.01:
        c.new_path(); c.save(); c.translate(x, y); c.scale(220 * s * (1 + melt), 32 * s); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore()
        c.set_source_rgba(*rgb("7FB6E0"), 0.85 * min(1, melt * 2)); c.fill()
    if glowk > 0.01:
        glow(c, x, y - 380 * s, 650 * s, (0.75, 0.95, 1), glowk)
    c.save(); c.translate(x, y - hop * s); c.scale(s, s * (1 - 0.25 * melt))
    if arms > 0.01:
        for sg in (-1, 1):
            an = sg * (1.1 - (0.9 + 0.4 * math.sin(t * 10)) * wave * (sg > 0))
            bx, by = sg * 100, -400
            ex, ey = bx + math.sin(an) * 220 * arms, by - math.cos(an) * 220 * arms + 120 * arms
            line(c, [(bx, by), (ex, ey)], 14, WOOD2)
            line(c, [(lerp(bx, ex, 0.7), lerp(by, ey, 0.7)), (lerp(bx, ex, 0.7) + sg * 40, lerp(by, ey, 0.7) - 50)], 10, WOOD2)
    for cy, r, k in ((-150, 160, k1), (-390, 115, k2), (-560, 85, k3)):
        if k <= 0.01:
            continue
        rr = r * eback(clamp(k))
        c.new_path(); c.save(); c.translate(0, cy); c.scale(1 + 0.25 * melt * (cy == -150), 1); c.arc(0, 0, rr, 0, 2 * math.pi); c.restore()
        fill_out(c, SNOW, 8)
        c.new_path(); c.arc(rr * 0.18, cy + rr * 0.15, rr * 0.82, -0.2, 1.6); c.set_source_rgba(*SNOWS, 0.6); c.set_line_width(rr * 0.16); c.stroke()
    if k2 > 0.9:
        for by in (-430, -380, -330):
            c.new_path(); c.arc(0, by, 11, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
    if scarf > 0.01 and k3 > 0.9:
        c.save(); c.translate(0, -475); c.scale(scarf, scarf); c.translate(0, 475)
        rrect(c, -100, -495, 200, 40, 18); fill_out(c, RED, 6)
        c.save(); c.translate(55, -470); c.rotate(0.25 + 0.15 * math.sin(t * 4))
        rrect(c, -18, 0, 40, 130, 14); fill_out(c, RED, 6)
        c.restore(); c.restore()
    if k3 > 0.9 and eyes > 0.01:
        lx, ly = look[0] * 8, look[1] * 6
        er = 12 * eyes
        for ex in (-32, 32):
            if eyes > 1.2:
                c.new_path(); c.arc(ex, -592, er + 6, 0, 2 * math.pi); fill_out(c, WHITE, 4)
            c.new_path(); c.save(); c.translate(ex + lx, -590 + ly); c.scale(1, max(0.12, blink)); c.arc(0, 0, min(er, 14), 0, 2 * math.pi); c.restore()
            c.set_source_rgb(*OUT); c.fill()
        if cheeks > 0.01:
            for ex in (-55, 55):
                c.new_path(); c.arc(ex, -548, 16, 0, 2 * math.pi); c.set_source_rgba(1, 0.5, 0.6, 0.5 * cheeks); c.fill()
        if mouth == "smile":
            for k in range(5):
                an = math.pi * (0.2 + 0.15 * k)
                c.new_path(); c.arc(math.cos(an) * 45, -555 + math.sin(an) * 35, 6, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
        elif mouth == "frown":
            for k in range(5):
                an = math.pi * (1.2 + 0.15 * k)
                c.new_path(); c.arc(math.cos(an) * 40, -505 + math.sin(an) * 28, 6, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
        elif mouth == "o":
            c.new_path(); c.arc(0, -525, 16, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
    if nose > 0.01 and k3 > 0.9:
        carrot(c, 0, -565, 0.05 + 0.25 * drip, eback(clamp(nose)))
        if drip > 0.01:
            for k in range(3):
                ph = (t * 1.6 + k / 3) % 1
                c.new_path(); c.save(); c.translate(88, -545 + ph * 260); c.scale(0.7, 1); c.arc(0, 0, 13, 0, 2 * math.pi); c.restore()
                c.set_source_rgba(*ICEB, drip * (1 - ph * 0.7)); c.fill_preserve(); c.set_source_rgba(*OUT, drip * (1 - ph)); c.set_line_width(3); c.stroke()
    if sweat > 0.01 and k3 > 0.9:
        for k in range(2):
            ph = (t * 1.5 + k * 0.5) % 1
            c.new_path(); c.save(); c.translate(-80 + k * 160, -620 + ph * 90); c.scale(0.7, 1); c.arc(0, 0, 13, 0, 2 * math.pi); c.restore()
            c.set_source_rgba(*ICEB, sweat * (1 - ph)); c.fill()
    if hat > 0.01 and k3 > 0.9:
        c.save(); c.translate(0, -(1 - hat) * 500); c.rotate((1 - hat) * 1.2)
        rrect(c, -95, -655, 190, 22, 8); fill_out(c, rgb("2A2A3A"), 6)
        rrect(c, -62, -760, 124, 110, 10); fill_out(c, rgb("2A2A3A"), 6)
        rrect(c, -62, -680, 124, 20, 4); c.set_source_rgb(*rgb("9B6DDB")); c.fill()
        star(c, 0, -715, 22, t, YEL)
        c.restore()
    c.restore()


def magic_hat(c, x, y, s, rot, t, glowk=0.6):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    glow(c, 0, -50, 200, (0.8, 0.6, 1), glowk)
    rrect(c, -95, -10, 190, 22, 8); fill_out(c, rgb("2A2A3A"), 6)
    rrect(c, -62, -115, 124, 110, 10); fill_out(c, rgb("2A2A3A"), 6)
    rrect(c, -62, -35, 124, 20, 4); c.set_source_rgb(*rgb("9B6DDB")); c.fill()
    star(c, 0, -70, 22, t, YEL)
    c.restore()


# ------------------------------------------------------------------ Requisiten
def snow_garden(c, t, night=0.0, off=0.0, slush=0.0):
    town(c, t, snow=1.0, night=night, off=off, slush=slush)
    if night < 0.5:
        c.new_path(); c.arc(880, 200, 90, 0, 2 * math.pi); c.set_source_rgba(1, 0.95, 0.6, 0.9 * (1 - night)); c.fill()
    for fx in range(-200, 1400, 70):
        rrect(c, fx, FLOOR - 190, 40, 170, 10); fill_out(c, rgb("F2E6D0"), 6)
        c.new_path(); c.arc(fx + 20, FLOOR - 195, 26, math.pi, 2 * math.pi); fill_out(c, SNOW, 5)
    line(c, [(-200, FLOOR - 140), (1400, FLOOR - 140)], 12, rgb("D9C9AA"))


def tower_clock(c, x, y, s, t, hand=0.0):
    c.save(); c.translate(x, y); c.scale(s, s)
    rrect(c, -110, -40, 220, 700, 10); fill_out(c, rgb("3A3F6B"), 8)
    c.new_path(); c.move_to(-140, -40); c.line_to(0, -260); c.line_to(140, -40); c.close_path(); fill_out(c, rgb("2A2E52"), 8)
    c.new_path(); c.arc(0, 90, 90, 0, 2 * math.pi); fill_out(c, rgb("FFF1B8"), 7)
    glow(c, 0, 90, 220, (1, 0.95, 0.6), 0.5)
    for k in range(12):
        a = k / 12 * 2 * math.pi
        line(c, [(math.sin(a) * 70, 90 - math.cos(a) * 70), (math.sin(a) * 80, 90 - math.cos(a) * 80)], 5)
    ha = lerp(-0.5, 0.0, hand)
    line(c, [(0, 90), (math.sin(ha) * 50, 90 - math.cos(ha) * 50)], 10)
    line(c, [(0, 90), (math.sin(ha * 12) * 72, 90 - math.cos(ha * 12) * 72)], 6)
    c.restore()


def sofa(c, x, y, s=1.0):
    c.save(); c.translate(x, y); c.scale(s, s)
    rrect(c, -330, -330, 660, 220, 50); fill_out(c, rgb("4E7AC7"), 8)
    rrect(c, -380, -200, 760, 170, 40); fill_out(c, rgb("5B8BDB"), 8)
    for sx in (-380, 300):
        rrect(c, sx, -260, 80, 230, 36); fill_out(c, rgb("4E7AC7"), 8)
    for lx in (-320, 300):
        rrect(c, lx, -30, 30, 40, 6); fill_out(c, WOOD2, 5)
    c.restore()


def tv_set(c, x, y, s, t, warm=0.0):
    """Röhrenfernseher mit Wetterkarte; warm = Sonne/+20°C erscheint. (x,y)=Unterkante Schrank."""
    c.save(); c.translate(x, y); c.scale(s, s)
    rrect(c, -260, -160, 520, 160, 14); fill_out(c, WOOD, 8)
    rrect(c, -230, -130, 210, 100, 10); fill_out(c, WOOD2, 5)
    rrect(c, 20, -130, 210, 100, 10); fill_out(c, WOOD2, 5)
    line(c, [(-40, -560), (-140, -700)], 8); line(c, [(40, -560), (150, -690)], 8)
    rrect(c, -300, -580, 600, 420, 40); fill_out(c, rgb("3A3A44"), 9)
    c.save(); rrect(c, -250, -540, 440, 340, 30); c.clip()
    g = cairo.LinearGradient(0, -540, 0, -200)
    g.add_color_stop_rgb(0, *lerp_c(rgb("9FD8FF"), rgb("FFD28A"), warm)); g.add_color_stop_rgb(1, *lerp_c(rgb("D9F2FF"), rgb("FFB36B"), warm))
    c.rectangle(-250, -540, 440, 340); c.set_source(g); c.fill()
    # Karte
    c.new_path(); c.move_to(-200, -260); c.curve_to(-220, -380, -120, -470, -40, -440); c.curve_to(40, -500, 140, -420, 120, -330)
    c.curve_to(160, -260, 40, -220, -60, -240); c.close_path(); fill_out(c, lerp_c(rgb("8BD17C"), rgb("D9A15A"), warm), 5)
    if warm < 0.5:
        for k, (sx, sy) in enumerate(((-110, -380), (20, -330))):
            c.new_path(); c.arc(sx, sy, 34, 0, 2 * math.pi); fill_out(c, WHITE, 4)
    sk = eback(clamp(warm))
    if sk > 0.01:
        sx, sy = -40, -370
        for k in range(10):
            an = k * math.pi / 5 + t * 1.5
            line(c, [(sx + math.cos(an) * 75 * sk, sy + math.sin(an) * 75 * sk), (sx + math.cos(an) * 105 * sk, sy + math.sin(an) * 105 * sk)], 9, HOT2)
        c.new_path(); c.arc(sx, sy, 62 * sk, 0, 2 * math.pi); fill_out(c, HOT2, 6)
        for ex in (-20, 20):
            c.new_path(); c.arc(sx + ex * sk, sy - 8 * sk, 7 * sk, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
        c.new_path(); c.arc(sx, sy + 10 * sk, 26 * sk, 0.3, math.pi - 0.3); c.set_source_rgb(*OUT); c.set_line_width(5); c.stroke()
        p_ = 1 + 0.08 * math.sin(t * 10)
        text_out(c, "+20°C", 40, -250, 70 * sk * p_, RED, sw=8)
    c.restore()
    rrect(c, 205, -520, 70, 300, 18); fill_out(c, rgb("2A2A30"), 5)
    for k in range(3):
        c.new_path(); c.arc(240, -470 + k * 70, 18, 0, 2 * math.pi); fill_out(c, GREY, 4)
    c.restore()


def mug(c, x, y, s=1.0):
    c.save(); c.translate(x, y); c.scale(s, s)
    c.new_path(); c.arc(70, -70, 38, -1.4, 1.4); c.set_source_rgb(*OUT); c.set_line_width(22); c.stroke()
    c.new_path(); c.arc(70, -70, 38, -1.4, 1.4); c.set_source_rgb(*rgb("FFD866")); c.set_line_width(10); c.stroke()
    rrect(c, -70, -150, 140, 150, 20); fill_out(c, rgb("FFD866"), 7)
    heart(c, 0, -80, 0.25, RED)
    c.restore()


def ice_truck(c, x, y, s, t, door=0.0):
    """Eiswagen, (x,y)=Boden Mitte. Tür hinten rechts öffnet sich (door 0..1)."""
    c.save(); c.translate(x, y); c.scale(s, s)
    rrect(c, -420, -560, 640, 470, 40); fill_out(c, TRUCK, 9)
    for k in range(6):
        rrect(c, -400 + k * 105, -560, 52, 60, 0); c.set_source_rgb(*STRAW); c.fill()
    line(c, [(-420, -500), (220, -500)], 7)
    rrect(c, 220, -420, 230, 330, 30); fill_out(c, rgb("8FD3F0"), 9)
    rrect(c, 260, -390, 150, 130, 16); fill_out(c, rgb("D9F2FF"), 6)
    text_out(c, "EIS", -100, -330, 120, STRAW, sw=12)
    text_out(c, "* KÜHLWAGEN *", -100, -200, 44, rgb("5AA9E6"), sw=6)
    # Eistüte auf dem Dach
    c.save(); c.translate(-100, -560)
    c.new_path(); c.move_to(-58, -40); c.line_to(58, -40); c.line_to(0, 60); c.close_path()
    fill_out(c, rgb("E9B872"), 6)
    for k, col in enumerate((STRAW, rgb("FFF6D6"), rgb("8B5A3C"))):
        c.new_path(); c.arc(0, -70 - k * 55, 55 - k * 6, 0, 2 * math.pi); fill_out(c, col, 6)
    c.restore()
    for wx in (-280, 260):
        c.new_path(); c.arc(wx, -80, 80, 0, 2 * math.pi); fill_out(c, rgb("2A2A30"), 8)
        c.new_path(); c.arc(wx, -80, 34, 0, 2 * math.pi); fill_out(c, GREY, 5)
    # Hecktür (links), dreht sich auf
    if door > 0.01:
        rrect(c, -400, -520, 200, 400, 10); c.set_source_rgb(*rgb("1E3A5A")); c.fill()
        glow(c, -300, -330, 260, (0.6, 0.9, 1), 0.7 * door)
    c.save(); c.translate(-400, -520)
    c.scale(1 - door * 0.9, 1)
    rrect(c, 0, 0, 200, 400, 10); fill_out(c, rgb("E8E2D6"), 7)
    rrect(c, 150, 180, 30, 60, 8); fill_out(c, GREY, 4)
    c.restore()
    c.restore()


def freezer_room(c, t, door=0.0, warm=0.0):
    """Innenraum Kühlwagen: frostige Regale mit Kartons."""
    c.rectangle(-900, -900, W + 1800, H + 1800); c.set_source_rgb(*lerp_c(rgb("CFEFFF"), rgb("FFE0C2"), warm)); c.fill()
    for k in range(-6, 18):
        line(c, [(k * 120, -900), (k * 120 - 300, H + 900)], 3, WHITE, 0.25)
    for sy in (520, 860, 1200):
        rrect(c, -200, sy, 1500, 28, 6); fill_out(c, rgb("9AB0C8"), 6)
        r = random.Random(sy)
        x = -120
        while x < 1250:
            bw = r.uniform(120, 170); bh = r.uniform(130, 190)
            straw = r.random() < 0.5
            rrect(c, x, sy - bh, bw, bh, 10); fill_out(c, STRAW if straw else FISHB, 6)
            if straw:
                c.save(); c.translate(x + bw / 2, sy - bh / 2)
                c.new_path(); c.move_to(0, 30); c.curve_to(-40, 0, -30, -30, 0, -25); c.curve_to(30, -30, 40, 0, 0, 30); fill_out(c, RED, 4)
                for dx, dy in ((-8, -5), (8, 0), (0, 12)):
                    c.new_path(); c.arc(dx, dy, 3, 0, 2 * math.pi); c.set_source_rgb(*YEL); c.fill()
                c.restore()
            else:
                c.save(); c.translate(x + bw / 2, sy - bh / 2)
                c.new_path(); c.save(); c.scale(1.6, 1); c.arc(0, 0, 22, 0, 2 * math.pi); c.restore(); fill_out(c, rgb("FFB347"), 4)
                c.new_path(); c.move_to(30, 0); c.line_to(55, -20); c.line_to(55, 20); c.close_path(); fill_out(c, rgb("FFB347"), 4)
                c.new_path(); c.arc(-18, -5, 4, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
                c.restore()
            c.new_path(); c.move_to(x, sy - bh + 6); c.line_to(x + bw, sy - bh + 6); c.set_source_rgba(1, 1, 1, 0.9); c.set_line_width(10); c.stroke()
            x += bw + 18
    for k in range(14):
        ix = -60 + k * 90
        ln = 40 + 30 * ((k * 7) % 3)
        c.new_path(); c.move_to(ix - 14, 120); c.line_to(ix + 14, 120); c.line_to(ix, 120 + ln * (1 - warm)); c.close_path(); fill_out(c, FROST, 4)
    rrect(c, -900, 80, W + 1800, 50, 0); fill_out(c, rgb("9AB0C8"), 6)
    c.rectangle(-900, FLOOR, W + 1800, H + 900); c.set_source_rgb(*rgb("AFC4D8")); c.fill()
    line(c, [(-900, FLOOR), (W + 900, FLOOR)], 6)
    if door > 0.01:
        dx = 1080 - 420 * door
        c.rectangle(dx, 300, 1200, FLOOR - 300); c.set_source_rgb(*rgb("FFF2C2")); c.fill()
        glow(c, dx + 100, 900, 700, (1, 0.9, 0.5), door)
        line(c, [(dx, 300), (dx, FLOOR)], 10)


def breath(c, x, y, t, a=1.0):
    for k in range(3):
        ph = (t * 0.9 + k / 3) % 1
        c.new_path(); c.arc(x + 70 * ph, y - 60 * ph, 18 + 30 * ph, 0, 2 * math.pi); c.set_source_rgba(1, 1, 1, 0.6 * a * (1 - ph)); c.fill()


def hairdryer(c, x, y, s, rot, t, on=1.0, broken=0.0, mirror=True):
    """Riesen-Föhn, (x,y)=Griffunterkante, Düse zeigt nach +x (mirror: nach -x)."""
    if s <= 0.01:
        return
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(-s if mirror else s, s)
    rrect(c, -55, -300, 110, 300, 40); fill_out(c, rgb("FF5FA2"), 9)
    for k in range(3):
        line(c, [(-35, -70 - k * 40), (35, -70 - k * 40)], 6, rgb("C2407A"))
    rrect(c, -170, -520, 420, 240, 110); fill_out(c, rgb("FF7AB8"), 9)
    rrect(c, 230, -480, 170, 160, 30); fill_out(c, rgb("8A8AA0"), 8)
    for k in range(4):
        line(c, [(260 + k * 35, -470), (260 + k * 35, -330)], 5, rgb("5A5A70"))
    c.new_path(); c.arc(-80, -400, 70, 0, 2 * math.pi); fill_out(c, rgb("C2407A"), 7)
    for k in range(5):
        an = k * 2 * math.pi / 5 + t * 30 * on
        line(c, [(-80, -400), (-80 + math.cos(an) * 55, -400 + math.sin(an) * 55)], 8, WHITE)
    c.new_path(); c.arc(40, -230, 18, 0, 2 * math.pi); fill_out(c, RED if on > 0.5 else GREY, 4)
    if broken > 0.01:
        line(c, [(-100, -500), (-40, -430), (-90, -380), (-20, -320)], 8, OUT, broken)
        for k in range(6):
            an = k * 1.05 + t * 7
            star(c, 300 + math.cos(an) * 120 * broken, -420 + math.sin(an) * 120 * broken, 26, an, YEL, broken)
    c.restore()


def heat_waves(c, x0, y0, x1, t, a=1.0, spread=220):
    if a <= 0.01:
        return
    for k in range(7):
        yy = y0 + (k - 3) * spread / 3
        pts = []
        for j in range(30):
            xx = lerp(x0, x1, j / 29)
            ph = (t * 3 - j / 6)
            pts.append((xx, yy + 22 * math.sin(ph * 4 + k) * (j / 29 + 0.3) + (k - 3) * j * 4))
        line(c, pts, 12, HOT if k % 2 else HOT2, 0.7 * a)


def soot(c, p, k):
    if k <= 0.01:
        return
    hx, hy = head_pos(p)
    s = p["s"]
    for dx, dy, rr in ((-60, -30, 90), (50, 10, 80), (0, 60, 70), (-90, 60, 50), (90, -60, 50)):
        c.new_path(); c.arc(hx + dx * s, hy + dy * s, rr * s, 0, 2 * math.pi); c.set_source_rgba(0.12, 0.12, 0.14, 0.55 * k); c.fill()


def mountains(c, t, dusk=0.0, off=0.0):
    sky35(c, lerp_c(rgb("7FC8FF"), rgb("6A4C93"), dusk), lerp_c(rgb("E6F7FF"), rgb("FFB38A"), dusk))
    stars(c, t, dusk * 0.6)
    for k, (mx, mh, col) in enumerate(((-100, 1000, MTN2), (380, 1250, MTN), (900, 1100, MTN2), (1300, 900, MTN))):
        x = mx - off * (0.3 + 0.1 * k)
        c.new_path(); c.move_to(x - 520, FLOOR + 200); c.line_to(x, FLOOR + 200 - mh); c.line_to(x + 520, FLOOR + 200); c.close_path(); fill_out(c, col, 8)
        c.new_path(); c.move_to(x - 150, FLOOR + 200 - mh + 290); c.line_to(x, FLOOR + 200 - mh); c.line_to(x + 150, FLOOR + 200 - mh + 290)
        for j in range(4):
            c.line_to(x + 150 - j * 75 - 37, FLOOR + 200 - mh + 290 + (30 if j % 2 == 0 else -10))
        c.close_path(); fill_out(c, SNOW, 6)
    for k in range(-2, 8):
        tx = k * 210 - off * 0.8 % 210
        c.save(); c.translate(tx, FLOOR + 260)
        c.new_path(); c.move_to(-70, 0); c.line_to(0, -230); c.line_to(70, 0); c.close_path(); fill_out(c, rgb("2F6A4F"), 6)
        c.new_path(); c.move_to(-40, -120); c.line_to(0, -230); c.line_to(40, -120); c.close_path(); fill_out(c, SNOW, 5)
        c.restore()


def gondola(c, x, y, s, t, inner=None, sway=0.0):
    c.save(); c.translate(x, y); c.rotate(sway); c.scale(s, s)
    line(c, [(0, -30), (0, 120)], 14, GREY)
    rrect(c, -50, -60, 100, 50, 14); fill_out(c, rgb("5A5A70"), 6)
    rrect(c, -230, 120, 460, 380, 50); fill_out(c, CAB, 9)
    c.save(); rrect(c, -190, 160, 380, 200, 30); c.clip()
    c.rectangle(-190, 160, 380, 200); c.set_source_rgb(*rgb("D9F2FF")); c.fill()
    if inner:
        inner(c)
    c.restore()
    rrect(c, -190, 160, 380, 200, 30); c.set_source_rgb(*OUT); c.set_line_width(8); c.stroke()
    line(c, [(-230, 420), (230, 420)], 8, rgb("B8343C"))
    c.restore()


def summit(c, t, night=0.0, snowa=1.0):
    sky35(c, lerp_c(rgb("8FB8E8"), rgb("1E2A5A"), night), lerp_c(rgb("F0F6FF"), rgb("6A6FA8"), night))
    stars(c, t, night)
    for k, (mx, mh) in enumerate(((-200, 520), (1250, 600), (520, 380))):
        c.new_path(); c.move_to(mx - 420, FLOOR - 60); c.line_to(mx, FLOOR - 60 - mh); c.line_to(mx + 420, FLOOR - 60); c.close_path()
        fill_out(c, lerp_c(rgb("B8C8E0"), rgb("4E5F86"), night), 7)
    c.new_path(); c.move_to(-900, FLOOR + 40); c.curve_to(200, FLOOR - 160, 860, FLOOR - 160, 1980, FLOOR + 40)
    c.line_to(1980, H + 900); c.line_to(-900, H + 900); c.close_path(); fill_out(c, SNOW, 8)
    line(c, [(860, FLOOR - 120), (860, FLOOR - 420)], 10, WOOD2)
    c.new_path(); c.move_to(860, FLOOR - 420); c.line_to(1000, FLOOR - 380 + 10 * math.sin(t * 5)); c.line_to(860, FLOOR - 340); c.close_path(); fill_out(c, RED, 6)
    snowfall(c, t, snowa, 40, 11)


def ice_block(c, x, y, w, h, a=1.0):
    rrect(c, x - w / 2, y - h, w, h, 30)
    c.set_source_rgba(0.75, 0.93, 1, 0.55 * a); c.fill_preserve(); c.set_source_rgba(*OUT, a); c.set_line_width(9); c.stroke()
    line(c, [(x - w / 2 + 40, y - h + 50), (x - w / 2 + 40, y - h + 240)], 14, WHITE, 0.7 * a)
    line(c, [(x - w / 2 + 75, y - h + 50), (x - w / 2 + 75, y - h + 130)], 10, WHITE, 0.6 * a)
    for k in range(5):
        ix = x - w / 2 + 40 + k * (w - 80) / 4
        c.new_path(); c.move_to(ix - 14, y - h + 8); c.line_to(ix + 14, y - h + 8); c.line_to(ix, y - h + 60 + 20 * (k % 2)); c.close_path(); fill_out(c, FROST, 4)
    c.new_path(); c.save(); c.translate(x, y - h); c.scale(1, 0.4); c.arc(0, 0, w / 2 + 20, math.pi, 2 * math.pi); c.restore(); fill_out(c, SNOW, 6)


# ------------------------------------------------------------------ captions
CAPTIONS_RAW = [
    "Was wäre, wenn dein *Schneemann* *nachts* *lebendig* wird?",
    "Bob baut den *dicksten* *Schneemann* der Stadt: *Knopf!*",
    "Um *Mitternacht* blinzelt Knopf: *„Hallo,* *Bob!“*",
    "*Rodeln* und die *wildeste* *Schneeballschlacht* aller Zeiten!",
    "Wetterbericht: *Morgen* *20* *Grad* *warm!*",
    "Knopfs *Karottennase* fängt an zu *tropfen!*",
    "Bob packt ihn auf den *Schlitten* – *quer* *durch* *die* *Stadt!*",
    "Versteckt im *Kühlwagen* – zwischen *Erdbeereis* und *Fischstäbchen.*",
    "Plötzlich: *Kevin* mit einem *RIESIGEN* *FÖHN!*",
    "Er will den *magischen* *Hut* – Knopf wird *immer* *kleiner!*",
    "Bob wirft einen *Schneeball* in den Föhn – *PUFF,* *kaputt!*",
    "Mit der *letzten* *Seilbahn* hoch auf den *Gipfel.*",
    "Abschied … Knopf ist nur noch so groß wie ein *Becher.*",
    "*„Damit* *du* *mich* *nie* *vergisst.“*",
    "Bob weint – da winken *HUNDERT* *Schneemänner!*",
    "Einer trägt eine *grüne* *Kappe* … *Kevin* ist *eingefroren!*",
    "",
]
CAPTIONS = [(ST[i], ST[i + 1], txt) for i, txt in enumerate(CAPTIONS_RAW) if txt]
IMPACTS = []
LAB = []
SCR = []

_MS = cairo.Context(cairo.ImageSurface(cairo.FORMAT_RGB24, 10, 10))


def fit(txt, size, maxw=960):
    _MS.select_font_face(FONT, cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD); _MS.set_font_size(size)
    w = _MS.text_extents(txt).x_advance
    return size if w <= maxw else size * maxw / w


def WT(c, txt, x, y, size, col=WHITE, t=0.0, sw=14):
    if size <= 0.5:
        return
    s_ = fit(txt, size, 920)
    _MS.set_font_size(s_)
    w_ = _MS.text_extents(txt).x_advance
    x = clamp(x, w_ / 2 + 70, W - w_ / 2 - 70)
    wobble_text(c, txt, x, y, s_, col, t, sw=sw)


def label(u, t, t_switch, a_txt, b_txt, b_col=YEL, a_size=100, b_size=110):
    a_size = fit(a_txt, a_size); b_size = fit(b_txt, b_size, 900) if b_txt else 0
    if u > t_switch and b_txt:
        LAB.append(lambda c: WT(c, b_txt, 540, 1730, b_size * eback(prog(u, t_switch, t_switch + 0.25)), b_col, t, sw=16))
    elif u <= t_switch:
        LAB.append(lambda c: text_out(c, a_txt, 540, 1730, a_size * pop_in(u, 0.0), WHITE, sw=14))


# ------------------------------------------------------------------ Szenen
def S0(t, u, d):
    """Hook: Close-up Knopf, Augen springen auf (!?), dann hüpft er vor der aufgehenden Sonne davon."""
    w, ui = [], []
    open_t = 0.35; run = F(0, 0.5)
    sun_k = eo(prog(u, run - 0.4, d))
    w.append(lambda c: snow_garden(c, t, night=1.0 - sun_k * 0.8, slush=0.3 * sun_k))
    if sun_k > 0.01:
        def sun(c):
            sx, sy = 180, lerp(1300, 520, sun_k)
            glow(c, sx, sy, 520, (1, 0.7, 0.3), sun_k)
            for k in range(12):
                an = k * math.pi / 6 + t
                line(c, [(sx + math.cos(an) * 170, sy + math.sin(an) * 170), (sx + math.cos(an) * 240, sy + math.sin(an) * 240)], 14, HOT2)
            c.new_path(); c.arc(sx, sy, 150, 0, 2 * math.pi); fill_out(c, HOT2, 9)
            for ex in (-50, 50):
                line(c, [(sx + ex - 30, sy - 60 + (10 if ex < 0 else -10)), (sx + ex + 30, sy - 60 - (10 if ex < 0 else -10))], 10)
                c.new_path(); c.arc(sx + ex, sy - 25, 14, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
            c.new_path(); c.arc(sx, sy + 40, 60, 0.2, math.pi - 0.2); c.set_source_rgb(*OUT); c.set_line_width(10); c.stroke()
        w.append(sun)
    if u < run:
        es = 0.05 if u < open_t else 1.0 + 0.6 * eback(prog(u, open_t, open_t + 0.2))
        w.append(lambda c: knopf(c, 540, FLOOR + 120, 1.25, t, blink=es if u < open_t else 1.0, eyes=1.0 if u < open_t else es,
                                 mouth="o" if u > open_t else "smile", look=(0.6 * math.sin(t * 8) * (u > open_t + 0.3), 0)))
        if u > open_t:
            SCR.append(lambda c: WT(c, "!?", 760, 780, 170 * pop_in(u, open_t, 0.15), YEL, t, sw=18))
    else:
        q = prog(u, run, d)
        hop = abs(math.sin(q * 12)) * 160
        w.append(lambda c: knopf(c, lerp(540, 1250, ei(q)), FLOOR + 160, 0.85, t, hop=hop / 0.85, mouth="o", look=(-1, 0), eyes=1.4, sweat=1.0,
                                 wave=0.0))
        ui.append(lambda c: speed_lines(c, t, 0.6, 700, 1000))
        SCR.append(lambda c: WT(c, "HILFE, DIE SONNE!", 540, 820, 110 * pop_in(u, run), YEL, t, sw=16))
    w.append(lambda c: snowfall(c, t, 0.8 * (1 - sun_k), 50))
    label(u, t, open_t, "WAS WÄRE, WENN…", "DEIN SCHNEEMANN LEBT?!", rgb("9FE6FF"))
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[0] + open_t, 0.15)],
                cam=dict(z=lerp(1.35, 0.95, eio(prog(u, open_t, run + 0.3))), fx=540, fy=lerp(780, 1000, eio(prog(u, open_t, run + 0.3)))))


def S1(t, u, d):
    """Bau: Bob rollt die Riesenkugel, Kugeln wachsen, Karotte fliegt, Hut fällt, Schild KNOPF."""
    w, ui = [], []
    k1 = prog(u, 0.2, F(1, 0.35)); k2 = prog(u, F(1, 0.35), F(1, 0.5)); k3 = prog(u, F(1, 0.5), F(1, 0.62))
    kn = prog(u, F(1, 0.65), F(1, 0.75)); kh = prog(u, F(1, 0.75), F(1, 0.85)); name = F(1, 0.85)
    w.append(lambda c: snow_garden(c, t, 0.0))
    bx = lerp(150, 300, prog(u, 0.2, F(1, 0.35))) if u < F(1, 0.4) else 260
    p = bob(x=bx, y=FLOOR + 220, s=0.55, mouth="grin", happy=u > name, t=t, look=(1, -0.3), arm_l=-1.6, arm_r=-1.4 if u < F(1, 0.6) else 2.4,
            body=RED)
    if u < F(1, 0.35):
        walk(p, t, 10, 0.3)
    w.append(lambda c: draw_bob(c, p))
    w.append(lambda c: bob_scarf(c, p))
    w.append(lambda c: knopf(c, 640, FLOOR + 220, 0.9, t, k1=k1, k2=k2, k3=k3, nose=kn, hat=kh if u > F(1, 0.75) else 0, scarf=1.0 if u > F(1, 0.62) else 0,
                             blink=1.0, arms=1.0 if k2 > 0.9 else 0.0))
    if F(1, 0.6) < u < F(1, 0.67):
        q = prog(u, F(1, 0.6), F(1, 0.66))
        w.append(lambda c: carrot(c, lerp(330, 640, q), lerp(1150, 1000, q) - 200 * math.sin(q * math.pi), q * 12, 1.2))
    for k, kk in enumerate((k1, k2, k3)):
        if 0.05 < kk < 0.95:
            ui.append(lambda c, k=k: puff(c, t, ST[1] + [0.2, F(1, 0.35), F(1, 0.5)][k], 640, FLOOR + 100 - k * 220, 8, WHITE, 0.6, 180))
    if u > name:
        def sign(c):
            q = eback(prog(u, name, name + 0.3))
            c.save(); c.translate(900, FLOOR + 240); c.scale(q, q)
            line(c, [(0, 0), (0, -260)], 12, WOOD2)
            rrect(c, -130, -360, 260, 110, 14); fill_out(c, rgb("FFF6D6"), 7)
            text_out(c, "KNOPF", 0, -290, 62, RED, sw=7)
            c.restore()
        w.append(sign)
        ui.append(lambda c: hearts_burst(c, t, ST[1] + name, 640, 1050, 6))
    if u < F(1, 0.35):
        SCR.append(lambda c: WT(c, "RUMPEL… RUMPEL…", 540, 820, 90 * pop_in(u, 0.2), WHITE, t, sw=14))
    label(u, t, name, "BOB BAUT…", "DEN DICKSTEN SCHNEEMANN!", YEL, b_size=96)
    return dict(world=w, ui=ui, cam=dict(z=0.95, fx=lerp(480, 560, eio(prog(u, 0, d))), fy=1020))


def S2(t, u, d):
    """Mitternacht: Turmuhr schlägt 12, Knopf blinzelt, schüttelt sich, winkt: Hallo, Bob!"""
    w, ui = [], []
    blink_t = F(2, 0.22); shake = F(2, 0.45); hallo = F(2, 0.75)
    w.append(lambda c: snow_garden(c, t, 1.0))
    w.append(lambda c: tower_clock(c, 900, 420, 0.7, t, prog(u, 0, blink_t)))
    sh = 18 * math.sin(t * 50) * (shake < u < shake + 0.6)
    bl = 0.05 if u < blink_t else (0.1 if (u - blink_t) % 0.5 < 0.08 else 1.0)
    w.append(lambda c: knopf(c, 600 + sh, FLOOR + 220, 0.95, t, blink=bl, wave=1.0 if u > hallo else 0.0, mouth="smile", look=(-0.7, 0) if u > hallo else (0, 0),
                             glowk=0.5 * prog(u, blink_t - 0.3, blink_t + 0.3)))
    sc = u > hallo - 0.3
    p = bob(x=220, y=FLOOR + 260, s=0.5, mouth="o" if sc else "line", es=1.0 + 0.5 * sc, brow_up=30 * sc, t=t, look=(1, -0.3),
            arm_l=-2.6 if sc else -0.2, arm_r=2.6 if sc else 0.2, blink=0.6 if not sc else 1.0)
    p["y"] -= 80 * eback(prog(u, hallo - 0.3, hallo)) * (1 - prog(u, hallo, hallo + 0.4))
    w.append(lambda c: draw_bob(c, p))
    w.append(lambda c: snowfall(c, t, 0.9, 60))
    if u < blink_t:
        SCR.append(lambda c: WT(c, "DONG… DONG…", 540, 820, 100 * pop_in(u, 0.1), YEL, t, sw=14))
    if u > shake:
        ui.append(lambda c: puff(c, t, ST[2] + shake, 600, FLOOR - 300, 14, WHITE, 0.8, 320))
        SCR.append(lambda c: WT(c, "SCHÜTTEL!", 540, 800, 100 * pop_in(u, shake), WHITE, t, sw=14) if u < hallo else None)
    if u > hallo:
        SCR.append(lambda c: say(c, 720, 820, ["Hallo, Bob!"], pop_in(u, hallo), tail=(-0.1, 1), size=70))
        SCR.append(lambda c: WT(c, "ER LEBT!", 230, 1160, 90 * pop_in(u, hallo + 0.2), YEL, t, sw=14))
    label(u, t, blink_t, "UM MITTERNACHT…", "KNOPF BLINZELT!", rgb("9FE6FF"))
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0, 0, 0.15), 0.35)],
                cam=dict(z=lerp(0.92, 1.05, eio(prog(u, 0, d))), fx=lerp(560, 520, eio(prog(u, 0, d))), fy=1050))


def S3(t, u, d):
    """Rodeln den Hang hinunter, dann Schneeballschlacht."""
    w, ui = [], []
    fight = F(3, 0.48)
    if u < fight:
        w.append(lambda c: snow_hill(c, t, 0.0, u * 200))
        q = ei(prog(u, 0, fight))
        sx = lerp(-250, 1300, q)
        sy = slope_y(sx) - 30
        ang = math.atan2(slope_y(sx + 20) - slope_y(sx - 20), 40)
        def ride(c):
            c.save(); c.translate(sx, sy); c.rotate(ang)
            knopf(c, 80, -80, 0.32, t, mouth="o", eyes=1.3, look=(1, 0))
            draw_bob(c, bob(x=-90, y=-60, s=0.38, sit=1.0, mouth="grin", happy=True, arm_l=-2.6, arm_r=2.6, t=t))
            sled(c, 0, 0, 0.9, 0)
            c.restore()
        w.append(ride)
        ui.append(lambda c: puff(c, t, ST[3] + (u - u % 0.3), sx - 150, sy, 6, WHITE, 0.3, 90))
        SCR.append(lambda c: WT(c, "JUHUUUU!", 540, 800, 130 * pop_in(u, 0.2), YEL, t, sw=18))
        label(u, t, 9, "RODELN!", "", YEL)
        return dict(world=w, ui=ui, cam=dict(z=1.45, fx=clamp(sx + 60, -100, 1100), fy=sy - 120, rot=0.03 * math.sin(t * 5)))
    else:
        w.append(lambda c: snow_garden(c, t, 0.0))
        v = u - fight
        bp = bob(x=200, y=FLOOR + 260, s=0.5, mouth="grin", happy=True, t=t, look=(1, 0), arm_l=-0.3, arm_r=2.8 * abs(math.sin(v * 5)))
        w.append(lambda c: draw_bob(c, bp))
        w.append(lambda c: bob_scarf(c, bp))
        w.append(lambda c: knopf(c, 860, FLOOR + 260, 0.6, t, wave=abs(math.sin(v * 5 + 1.5)), mouth="smile", look=(-1, 0), cheeks=1.0))
        for k in range(5):
            ph = (v * 1.3 + k / 5) % 1
            to_right = k % 2 == 0
            x0, x1 = (300, 820) if to_right else (800, 260)
            bx_ = lerp(x0, x1, ph); by_ = lerp(1080, 1080, ph) - 300 * math.sin(ph * math.pi)
            ui.append(lambda c, bx_=bx_, by_=by_: snowball(c, bx_, by_, 30))
        for k in range(3):
            ui.append(lambda c, k=k: puff(c, t, ST[3] + fight + 0.4 + k * 0.38, 820 if k % 2 == 0 else 260, 1000, 8, WHITE, 0.4, 120))
        SCR.append(lambda c: WT(c, "SCHNEEBALLSCHLACHT!", 540, 800, 100 * pop_in(u, fight), WHITE, t, sw=16))
        label(u, t, -1, "", "WILDESTE SCHLACHT ALLER ZEITEN!", YEL, b_size=86)
    return dict(world=w, ui=ui, cam=dict(z=0.9, fx=540, fy=1000, rot=0.02 * math.sin(t * 3)))


def S4(t, u, d):
    """Wohnzimmer: Sofa, Röhren-TV mit Wetterkarte, +20°C-Sonne erscheint."""
    w, ui = [], []
    warm_t = F(4, 0.5)
    wk = prog(u, warm_t, warm_t + 0.4)
    out = lambda c: (town(c, t, snow=1.0, night=1.0), snowfall(c, t, 1.0))
    w.append(lambda c: room(c, t, rgb("F2D7B5"), rgb("C98B55"), night=0.4, win=(160, 360, 260, 360), outside=out))
    w.append(lambda c: tv_set(c, 700, FLOOR + 20, 0.95, t, wk))
    w.append(lambda c: sofa(c, 420, FLOOR + 330, 0.8))
    sc = u > warm_t + 0.2
    p = bob(x=280, y=FLOOR + 230, s=0.48, sit=1.0, mouth="o" if sc else "line", es=1.0 + 0.4 * sc, brow_up=25 * sc, t=t, look=(1, -0.4),
            arm_l=-0.4, arm_r=0.4)
    w.append(lambda c: draw_bob(c, p))
    w.append(lambda c: knopf(c, 560, FLOOR + 250, 0.5, t, mouth="o" if sc else "smile", eyes=1.6 if sc else 1.0, look=(1, -0.5), sweat=1.0 * sc))
    if u > warm_t:
        ui.append(lambda c: glow(c, 650, 1150, 500, (1, 0.6, 0.2), 0.4 * wk))
        SCR.append(lambda c: WT(c, "ZWANZIG GRAD?!", 540, 760, 110 * pop_in(u, warm_t + 0.2), HOT, t, sw=16))
    else:
        SCR.append(lambda c: say(c, 640, 780, ["Der Wetterbericht…"], pop_in(u, 0.2), tail=(0.1, 1), size=56))
    label(u, t, warm_t, "DER WETTERBERICHT…", "MORGEN: +20°C!", HOT)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.92, 1.05, eio(prog(u, 0, d))), fx=lerp(540, 620, eio(prog(u, 0, d))), fy=1080))


def S5(t, u, d):
    """Close-up: Knopf erschrickt, Nase tropft, warme Vignette."""
    w, ui = [], []
    drip_t = F(5, 0.45)
    w.append(lambda c: snow_garden(c, t, 0.5, slush=0.4))
    sh = 12 * math.sin(t * 40) * (u < 0.6)
    w.append(lambda c: knopf(c, 540 + sh, FLOOR + 560, 1.55, t, mouth="o", eyes=1.8, sweat=1.0, drip=prog(u, drip_t - 0.3, drip_t + 0.2), look=(0.4, 0.8)))
    SCR.append(lambda c: WT(c, "AAAH!", 540, 760, 160 * pop_in(u, 0.05, 0.15), WHITE, t, sw=18) if u < drip_t else None)
    if u > drip_t:
        for k in range(3):
            SCR.append(lambda c, k=k: WT(c, "TROPF!", 300 + k * 240, 1250 + 90 * (k % 2), 80 * pop_in(u, drip_t + 0.35 * k), ICEB, t, sw=12))
    label(u, t, drip_t, "KNOPF ERSCHRICKT…", "SEINE NASE TROPFT!", ICEB)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.5, 0.2, 0.0), 0.35 + 0.25 * prog(u, drip_t, d))],
                cam=dict(z=lerp(0.95, 1.1, eio(prog(u, 0, d))), fx=540, fy=940, rot=0.02 * math.sin(t * 30) * (u < 0.6)))


def S6(t, u, d):
    """Schlitten-Jagd durch die tauende Stadt, Sonne steigt."""
    w, ui = [], []
    off = u * 1400
    sk = prog(u, 0, d)
    w.append(lambda c: town(c, t, snow=1.0, slush=0.2 + 0.6 * sk, off=off, drip=sk))
    def sun(c):
        sx, sy = 160, lerp(900, 380, sk)
        glow(c, sx, sy, 400, (1, 0.7, 0.3), 0.8)
        c.new_path(); c.arc(sx, sy, 110, 0, 2 * math.pi); fill_out(c, HOT2, 8)
        for ex in (-35, 35):
            c.new_path(); c.arc(sx + ex, sy - 15, 10, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
        c.new_path(); c.arc(sx, sy + 25, 40, 0.2, math.pi - 0.2); c.set_source_rgb(*OUT); c.set_line_width(8); c.stroke()
    w.append(sun)
    p = bob(x=720, y=FLOOR + 230, s=0.5, mouth="o", es=1.2, t=t, look=(1, 0), arm_l=-1.4, arm_r=-1.6, brow=0.5)
    walk(p, t, 18, 0.5)
    w.append(lambda c: line(c, [(560, FLOOR + 120), (370, FLOOR + 210)], 7, rgb("C9A26B")))
    w.append(lambda c: (sled(c, 300, FLOOR + 240, 0.8, 0), knopf(c, 300, FLOOR + 170, 0.42, t, mouth="o", eyes=1.4, sweat=1.0, drip=0.8, look=(1, 0),
                                                              hop=25 * abs(math.sin(t * 12)))))
    w.append(lambda c: draw_bob(c, p))
    w.append(lambda c: bob_scarf(c, p))
    ui.append(lambda c: speed_lines(c, t, 0.7, 540, 1000))
    SCR.append(lambda c: WT(c, "SCHNELLER!", 540, 780, 120 * pop_in(u, 0.15), YEL, t, sw=16))
    if u > F(6, 0.55):
        SCR.append(lambda c: WT(c, "ES TAUT!", 760, 1650 - 100, 90 * pop_in(u, F(6, 0.55)), ICEB, t, sw=14))
    label(u, t, F(6, 0.4), "AUF DEN SCHLITTEN…", "QUER DURCH DIE STADT!", YEL)
    return dict(world=w, ui=ui, cam=dict(z=0.9, fx=540, fy=1040, rot=0.015 * math.sin(t * 6)))


def S7(t, u, d):
    """Eiswagen: Tür auf, rein – innen Frost, Erdbeereis & Fischstäbchen, Bob bibbert, Knopf glücklich."""
    w, ui = [], []
    inside = F(7, 0.3)
    if u < inside:
        w.append(lambda c: town(c, t, snow=1.0, slush=0.8))
        dq = eo(prog(u, 0.1, 0.6))
        w.append(lambda c: ice_truck(c, 600, FLOOR + 130, 0.95, t, dq))
        jq = prog(u, 0.5, inside)
        p = bob(x=lerp(120, 300, jq), y=FLOOR + 240 - 200 * math.sin(jq * math.pi), s=0.42, mouth="grin", t=t, look=(1, 0), arm_l=-2.5, arm_r=2.5)
        w.append(lambda c: knopf(c, lerp(-60, 240, jq), FLOOR + 240 - 160 * math.sin(jq * math.pi), 0.36, t, mouth="o", look=(1, 0), drip=0.8))
        w.append(lambda c: draw_bob(c, p))
        SCR.append(lambda c: WT(c, "SCHNELL, REIN!", 540, 780, 110 * pop_in(u, 0.1), YEL, t, sw=16))
        label(u, t, 9, "DER EISWAGEN!", "", STRAW)
    else:
        w.append(lambda c: freezer_room(c, t))
        shv = 6 * math.sin(t * 60)
        p = bob(x=350 + shv, y=FLOOR + 240, s=0.55, mouth="o", t=t, look=(1, 0), arm_l=0.9, arm_r=-0.9, blush=0.0, body=RED, es=0.9)
        w.append(lambda c: draw_bob(c, p))
        w.append(lambda c: bob_scarf(c, p))
        w.append(lambda c: breath(c, 420, 980, t))
        w.append(lambda c: knopf(c, 760, FLOOR + 240, 0.62, t, mouth="smile", cheeks=1.0, wave=1.0, look=(-0.6, 0), glowk=0.4))
        ui.append(lambda c: hearts_burst(c, t, ST[7] + inside + 0.3, 760, 950, 7))
        SCR.append(lambda c: WT(c, "BRRRRR!", 330, 820, 110 * pop_in(u, inside + 0.1), ICEB, t, sw=16))
        SCR.append(lambda c: WT(c, "HERRLICH KALT!", 760, 1650 - 120, 80 * pop_in(u, inside + 0.6), WHITE, t, sw=12))
        label(u, t, -1, "", "ERDBEEREIS & FISCHSTÄBCHEN!", STRAW, b_size=90)
    return dict(world=w, ui=ui, cam=dict(z=0.92, fx=540, fy=1020))


def S8(t, u, d):
    """Tür reißt auf: Licht flutet, Kevin mit Riesen-Föhn."""
    w, ui = [], []
    rip = F(8, 0.22); dryer = F(8, 0.6)
    dq = eo(prog(u, rip, rip + 0.3))
    w.append(lambda c: freezer_room(c, t, door=dq, warm=0.3 * dq))
    w.append(lambda c: draw_bob(c, bob(x=260, y=FLOOR + 240, s=0.5, mouth="o", es=1.5, brow_up=30, t=t, look=(1, 0), arm_l=-2.5 * (u > rip), arm_r=2.5 * (u > rip))))
    w.append(lambda c: knopf(c, 520, FLOOR + 240, 0.55, t, mouth="o", eyes=1.6, look=(1, 0)))
    if u > rip:
        kx = lerp(1250, 880, dq)
        kp = kevin(x=kx, y=FLOOR + 250, s=0.62, mouth="grin", es=0.7, brow=-0.7, rage=0.4, t=t, look=(-1, 0), arm_l=-1.2, arm_r=0.3, mirror=True)
        w.append(lambda c: draw_bob(c, kp))
        if u > dryer:
            hq = eback(prog(u, dryer, dryer + 0.3))
            w.append(lambda c: hairdryer(c, kx - 140, FLOOR - 40, 0.95 * hq, 0.0, t, on=1.0))
            SCR.append(lambda c: WT(c, "WRUUUMMM!", 540, 780, 140 * pop_in(u, dryer, 0.15), rgb("FF7AB8"), t, sw=18))
            IMPACTS.append((FA(8, 0.6), 0.5))
        SCR.append(lambda c: WT(c, "KEVIN!", 820, 1650 - 100, 100 * pop_in(u, rip), KEV, t, sw=16) if u < dryer else None)
    label(u, t, dryer, "PLÖTZLICH…", "KEVIN MIT EINEM RIESEN-FÖHN!", rgb("FF7AB8"), b_size=90)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[8] + rip, 0.2, (1, 0.95, 0.8))],
                cam=dict(z=lerp(0.95, 0.88, dq), fx=lerp(400, 620, dq), fy=1020))


def S9(t, u, d):
    """Hitzewellen: Knopf schrumpft, Hut wackelt Richtung Kevin, Bob springt dazwischen."""
    w, ui = [], []
    shrink0 = F(9, 0.3); jump = F(9, 0.72)
    sq = prog(u, shrink0, d + 0.3)
    w.append(lambda c: freezer_room(c, t, door=1.0, warm=0.7))
    kp = kevin(x=960, y=FLOOR + 250, s=0.62, mouth="grin", es=0.7, brow=-0.7, rage=0.5, t=t, look=(-1, 0), arm_l=-1.2, arm_r=0.3, mirror=True)
    w.append(lambda c: draw_bob(c, kp))
    w.append(lambda c: hairdryer(c, 820, FLOOR - 40, 0.95, 0.0, t, on=1.0))
    ks = lerp(0.6, 0.3, sq)
    hat_up = 0.4 * abs(math.sin(t * 12)) * (u > shrink0) * (u < jump)
    w.append(lambda c: knopf(c, 260, FLOOR + 240, ks, t, mouth="o", eyes=1.6, sweat=1.0, drip=1.0, melt=0.4 + 0.4 * sq, look=(1, 0), hat=1.0 - hat_up))
    ui.append(lambda c: heat_waves(c, 500, 1040, -100, t, 1.0 if u < jump + 0.2 else 0.5))
    if u > jump:
        jq = eback(prog(u, jump, jump + 0.3))
        p = bob(x=lerp(-100, 420, jq), y=FLOOR + 250 - 120 * math.sin(prog(u, jump, jump + 0.3) * math.pi), s=0.55, mouth="grin", brow=-0.5, t=t, look=(1, 0),
                arm_l=-2.0, arm_r=2.0, rage=0.3)
        w.append(lambda c: draw_bob(c, p))
        w.append(lambda c: bob_scarf(c, p))
        SCR.append(lambda c: WT(c, "STOPP!", 420, 760, 140 * pop_in(u, jump, 0.15), RED, t, sw=18))
    else:
        SCR.append(lambda c: WT(c, "HEISS! HEISS!", 540, 780, 110 * pop_in(u, 0.1), HOT, t, sw=16))
        SCR.append(lambda c: say(c, 830, 1650 - 600, ["Her mit dem", "magischen Hut!"], pop_in(u, 0.3), tail=(0.2, 1), size=50, col=rgb("E8FFE8")))
    label(u, t, shrink0, "HEISSE LUFT…", "KNOPF WIRD IMMER KLEINER!", HOT, b_size=90)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.6, 0.2, 0.0), 0.35)],
                cam=dict(z=0.9, fx=540, fy=1020, rot=0.01 * math.sin(t * 20)))


def S10(t, u, d):
    """Bob wirft Schneeball in den Föhn: PUFF, Funken, Kevin mit Rußgesicht."""
    w, ui = [], []
    throw = F(10, 0.25); hit = F(10, 0.55)
    w.append(lambda c: freezer_room(c, t, door=1.0, warm=0.5 * (1 - prog(u, hit, d))))
    kp = kevin(x=960, y=FLOOR + 250, s=0.62, mouth="grin" if u < hit else "o", es=0.7 if u < hit else 1.5, brow=-0.7 if u < hit else 0.6, t=t, look=(-1, 0),
               arm_l=-1.2, arm_r=0.3 if u < hit else 2.6, mirror=True, rage=0.3)
    w.append(lambda c: draw_bob(c, kp))
    w.append(lambda c: soot(c, kp, prog(u, hit, hit + 0.2)))
    w.append(lambda c: hairdryer(c, 820, FLOOR - 40 + 30 * prog(u, hit, hit + 0.5), 0.95, -0.4 * prog(u, hit, hit + 0.5), t, on=0.0 if u > hit else 1.0,
                                 broken=prog(u, hit, hit + 0.3)))
    wind = prog(u, 0, throw)
    p = bob(x=330, y=FLOOR + 250, s=0.55, mouth="grin", t=t, look=(1, 0), arm_l=-0.3, arm_r=lerp(1.5, -2.8, wind) if u < throw else lerp(-2.8, 1.4, eo(prog(u, throw, throw + 0.2))),
            brow=-0.4)
    w.append(lambda c: draw_bob(c, p))
    w.append(lambda c: bob_scarf(c, p))
    w.append(lambda c: knopf(c, 140, FLOOR + 240, 0.3, t, mouth="o" if u < hit else "smile", eyes=1.5, look=(1, 0), melt=0.6, cheeks=1.0 * (u > hit)))
    if throw < u < hit:
        q = prog(u, throw, hit)
        bx_ = lerp(400, 505, q); by_ = lerp(980, 1040, q) - 220 * math.sin(q * math.pi)
        ui.append(lambda c: snowball(c, bx_, by_, 34))
    if u > hit:
        ui.append(lambda c: puff(c, t, ST[10] + hit, 520, 1040, 16, rgb("6A6A70"), 1.2, 360))
        ui.append(lambda c: puff(c, t, ST[10] + hit + 0.15, 520, 1040, 12, WHITE, 1.0, 260))
        SCR.append(lambda c: WT(c, "PUFF!", 540, 780, 190 * pop_in(u, hit, 0.15), WHITE, t, sw=22))
        if u > hit + 0.5:
            SCR.append(lambda c: WT(c, "KAPUTT!", 800, 1650 - 120, 110 * pop_in(u, hit + 0.5), YEL, t, sw=16))
    label(u, t, hit, "BOB WIRFT…", "VOLLTREFFER!", YEL)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[10] + hit, 0.15)],
                cam=dict(z=lerp(0.95, 0.88, prog(u, hit, d)), fx=540, fy=1020, rot=0.03 * math.sin(t * 40) * (hit < u < hit + 0.4)))


def S11(t, u, d):
    """Seilbahn-Gondel fährt durchs Gebirge zum Gipfel."""
    w, ui = [], []
    q = eio(prog(u, 0, d))
    w.append(lambda c: mountains(c, t, dusk=0.3 + 0.5 * q, off=q * 400))
    x0, y0, x1, y1 = -200, 1500, 1300, 200
    w.append(lambda c: line(c, [(x0, y0), (x1, y1)], 8, rgb("2A2A30")))
    w.append(lambda c: (rrect(c, 1000 - q * 160, 460 + q * 140, 40, 1400, 8), fill_out(c, GREY, 6)))
    gx = lerp(80, 1000, q); gy = lerp(y0, y1, (gx - x0) / (x1 - x0))
    sway = 0.06 * math.sin(t * 2.5)

    def inner(c):
        draw_bob(c, bob(x=-60, y=430, s=0.32, mouth="smile", t=t, look=(1, 0), arm_l=-0.3, arm_r=1.8))
        knopf(c, 90, 380, 0.19, t, mouth="smile", look=(-1, 0), cheeks=1.0)
    w.append(lambda c: gondola(c, gx, gy, 0.85, t, inner, sway))
    w.append(lambda c: snowfall(c, t, 0.5 + 0.5 * q, 50))
    SCR.append(lambda c: WT(c, "ZUM GIPFEL!", 540, 800, 120 * pop_in(u, 0.2), YEL, t, sw=16))
    if u > F(11, 0.7):
        SCR.append(lambda c: WT(c, "HIER SCHMILZT NIE WAS!", 540, 1650 - 120, 80 * pop_in(u, F(11, 0.7)), ICEB, t, sw=12))
    label(u, t, F(11, 0.35), "DIE LETZTE SEILBAHN…", "HOCH AUF DEN GIPFEL!", WHITE)
    return dict(world=w, ui=ui, cam=dict(z=0.9, fx=lerp(400, 700, q), fy=lerp(1150, 850, q)))


def S12(t, u, d):
    """Gipfel: Abschied, Knopf so klein wie ein Becher (Becher daneben)."""
    w, ui = [], []
    cup = F(12, 0.5)
    w.append(lambda c: summit(c, t, night=0.6))
    p = bob(x=380, y=FLOOR + 160, s=0.6, sit=1.0, mouth="frown", tears=prog(u, 0.4, 2.0), tt=t, brow=0.8, look=(1, 0.6), t=t, arm_l=-0.5, arm_r=0.5)
    w.append(lambda c: draw_bob(c, p))
    w.append(lambda c: bob_scarf(c, p))
    w.append(lambda c: knopf(c, 640, FLOOR + 140, 0.22, t, mouth="frown", look=(-1, -0.4), blink=1.0))
    if u > cup:
        w.append(lambda c: mug(c, 820, FLOOR + 140, 1.1 * eback(prog(u, cup, cup + 0.3))))
        SCR.append(lambda c: WT(c, "SO KLEIN WIE EIN BECHER…", 540, 1650 - 100, 80 * pop_in(u, cup + 0.1), TEAR, t, sw=12))
    SCR.append(lambda c: WT(c, "TSCHÜSS, KNOPF…", 540, 780, 100 * pop_in(u, 0.2), TEAR, t, sw=14))
    label(u, t, cup, "DER ABSCHIED…", "", TEAR)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.02, 0.05, 0.25), 0.55)],
                cam=dict(z=lerp(0.95, 1.15, eio(prog(u, 0, d))), fx=lerp(540, 600, eio(prog(u, 0, d))), fy=lerp(1050, 1150, eio(prog(u, 0, d)))))


def S13(t, u, d):
    """Knopf schenkt Bob seinen Schal – der Schal fliegt zu Bob, Herzen."""
    w, ui = [], []
    give = F(13, 0.15); on = F(13, 0.5)
    w.append(lambda c: summit(c, t, night=0.6))
    w.append(lambda c: glow(c, 520, 1200, 500, (1, 0.7, 0.5), 0.5 * prog(u, on, on + 0.5)))
    p = bob(x=380, y=FLOOR + 160, s=0.6, sit=1.0, mouth="smile" if u > on else "frown", tears=0.6 if u < on else 0.3, tt=t, brow=0.5, look=(1, 0.6), t=t,
            arm_l=-0.5, arm_r=0.5 + 1.0 * (give < u < on), blush=0.6 * (u > on))
    w.append(lambda c: draw_bob(c, p))
    w.append(lambda c: knopf(c, 640, FLOOR + 140, 0.22, t, mouth="smile", look=(-1, -0.4), scarf=0.0 if u > give else 1.0, cheeks=1.0, wave=1.0 * (u > on)))
    if u > give:
        q = eio(prog(u, give, on))
        hx, hy = head_pos(p)
        if u < on:
            def flying(c):
                x = lerp(640, hx, q); y = lerp(FLOOR + 30, hy + 120, q) - 200 * math.sin(q * math.pi)
                c.save(); c.translate(x, y); c.rotate(q * 6); c.scale(lerp(0.22, 0.6, q), lerp(0.22, 0.6, q))
                rrect(c, -100, -20, 200, 40, 18); fill_out(c, RED, 6)
                c.restore()
            ui.append(flying)
        else:
            w.append(lambda c: bob_scarf(c, p))
            ui.append(lambda c: hearts_burst(c, t, ST[13] + on, 500, 1000, 9))
    if u > give:
        SCR.append(lambda c: say(c, 640, 760, ["Damit du mich", "nie vergisst."], pop_in(u, give + 0.1), tail=(0.1, 1), size=58))
    label(u, t, on, "KNOPF SCHENKT IHM…", "SEINEN SCHAL!", PINK)
    return dict(world=w, ui=ui, cam=dict(z=lerp(1.1, 1.0, eio(prog(u, 0, d))), fx=520, fy=1100))


def S14(t, u, d):
    """Bob weint – dann ploppen überall Schneemänner auf und winken, Knopf wächst wieder."""
    w, ui = [], []
    army = F(14, 0.4)
    aq = prog(u, army, d)
    w.append(lambda c: summit(c, t, night=0.6 * (1 - aq) + 0.2))
    r = random.Random(14)
    spots = []
    for row in range(4):
        for k in range(9):
            x = -300 + k * 210 + (row % 2) * 105 + r.uniform(-30, 30)
            y = FLOOR - 120 + row * 70
            s = 0.16 + row * 0.04
            spots.append((x, y, s, row * 0.1 + r.uniform(0, 0.8), r.uniform(0, 6)))
    for (x, y, s, dl, ph) in spots:
        k = eback(prog(u, army + dl, army + dl + 0.3))
        if k > 0.02:
            w.append(lambda c, x=x, y=y, s=s, k=k, ph=ph: knopf(c, x, y, s * k, t + ph, wave=1.0, mouth="smile", look=(0, 0)))
    p = bob(x=380, y=FLOOR + 230, s=0.58, sit=1.0 * (u < army), mouth="frown" if u < army else "o", tears=1.0 if u < army + 0.5 else 0.3, tt=t, brow=0.8 if u < army else None,
            brow_up=30 * (u > army), es=1.0 + 0.4 * (u > army), look=(1, -0.2) if u > army else (0, 0.6), t=t, arm_l=-0.5, arm_r=0.5)
    w.append(lambda c: draw_bob(c, p))
    w.append(lambda c: bob_scarf(c, p))
    w.append(lambda c: knopf(c, 660, FLOOR + 230, lerp(0.22, 0.5, eo(prog(u, army + 0.5, army + 1.5))), t, mouth="smile", wave=1.0 * (u > army), cheeks=1.0, scarf=0.0,
                             glowk=0.5 * prog(u, army, army + 1)))
    if u < army:
        SCR.append(lambda c: WT(c, "SCHNIEF…", 540, 800, 100 * pop_in(u, 0.1), TEAR, t, sw=14))
    else:
        SCR.append(lambda c: WT(c, "HUNDERT SCHNEEMÄNNER!", 540, 780, 100 * pop_in(u, army + 0.2), YEL, t, sw=16))
        ui.append(lambda c: sparkle(c, 540 + 300 * math.sin(t * 2), 1000, 30, 0.8))
    label(u, t, army, "BOB WEINT…", "DA WINKEN ALLE!", YEL)
    return dict(world=w, ui=ui, cam=dict(z=lerp(1.0, 0.8, eio(aq)), fx=540, fy=lerp(1100, 1000, eio(aq))))


def S15(t, u, d):
    """TWIST: einer mit grüner Kappe – Kevin steckt im Eisblock, zittert. Alle lachen."""
    w, ui = [], []
    cap_t = F(15, 0.25); reveal = F(15, 0.55)
    w.append(lambda c: summit(c, t, night=0.2, snowa=0.8))
    for k, x in enumerate((-50, 150, 950, 1150)):
        w.append(lambda c, x=x, k=k: knopf(c, x, FLOOR - 40, 0.35, t + k, wave=1.0, mouth="smile"))
    rq = eio(prog(u, reveal, reveal + 0.5))
    kp = kevin(x=560, y=FLOOR + 200, s=0.55, mouth="o", es=1.3, brow=0.6, t=t, look=(math.sin(t * 6) * 0.6, 0), arm_l=0.2, arm_r=-0.2,
               sx=1 + 0.03 * math.sin(t * 50))
    w.append(lambda c: draw_bob(c, kp))
    w.append(lambda c: ice_block(c, 560, FLOOR + 230, 440, 560, 1.0))
    if u < reveal:
        # verdeckt von Schnee: sieht aus wie ein Schneemann
        def disguise(c):
            a = 1 - rq
            c.save(); c.push_group()
            knopf(c, 560, FLOOR + 230, 0.62, t, mouth="smile", hat=0.0, look=(0, 0))
            c.pop_group_to_source(); c.paint_with_alpha(a); c.restore()
        w.append(disguise)
        hx, hy = 560, FLOOR + 230 - 0.62 * 650
        def cap(c):
            c.save(); c.translate(560, FLOOR + 230 - 0.62 * 650); c.scale(0.9, 0.9)
            c.new_path(); c.arc(0, 0, 80, math.pi, 2 * math.pi); c.close_path(); fill_out(c, KEV, 7)
            rrect(c, 40, -16, 110, 26, 12); fill_out(c, rgb("3E8E41"), 6)
            c.restore()
        w.append(cap)
        if u > cap_t:
            ui.append(lambda c: (c.new_path(), c.arc(560, FLOOR + 230 - 0.62 * 650 - 20, 150 + 10 * math.sin(t * 8), 0, 2 * math.pi), c.set_source_rgba(*YEL, 0.9),
                                 c.set_line_width(10), c.stroke()))
            SCR.append(lambda c: WT(c, "EINE GRÜNE KAPPE…?", 540, 780, 100 * pop_in(u, cap_t), KEV, t, sw=14))
    else:
        for k in range(3):
            ph = (u * 1.2 + k / 3) % 1
            ui.append(lambda c, k=k, ph=ph: snowflake_small(c, 380 + k * 180, 900 + 300 * ph, 1 - ph))
        SCR.append(lambda c: WT(c, "KEVIN?!", 540, 760, 160 * pop_in(u, reveal, 0.15), KEV, t, sw=20))
        if u > reveal + 0.6:
            SCR.append(lambda c: say(c, 540, 1650 - 580, ["B-b-brrr…", "Ich wollte nur den Hut!"], pop_in(u, reveal + 0.6), tail=(0, 1), size=50, col=rgb("E8FFE8")))
        IMPACTS.append((FA(15, 0.55), 0.6))
        p = bob(x=180, y=FLOOR + 300, s=0.45, mouth="grin", happy=True, t=t, look=(1, -0.2), arm_l=-0.3, arm_r=0.3, rot=0.06 * math.sin(t * 14))
        w.append(lambda c: draw_bob(c, p))
        w.append(lambda c: bob_scarf(c, p))
        w.append(lambda c: knopf(c, 920, FLOOR + 300, 0.42, t, mouth="smile", cheeks=1.0, look=(-1, 0), hop=40 * abs(math.sin(t * 10)), scarf=0.0))
        if u > reveal + 0.3:
            SCR.append(lambda c: WT(c, "HAHAHA!", 200, 1650 - 140, 90 * pop_in(u, reveal + 0.3), YEL, t, sw=14))
    label(u, t, reveal, "UND EINER DAVON…", "KEVIN – EINGEFROREN!", ICEB)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[15] + reveal, 0.15, (0.8, 0.95, 1))],
                cam=dict(z=lerp(1.25, 0.95, rq), fx=560, fy=lerp(900, 1050, rq)))


def snowflake_small(c, x, y, a):
    star(c, x, y, 20, 0.3, WHITE, a)


def S16(t, u, d):
    schreib = F(16, 0.5)
    folge = F(16, 0.8)
    w = [lambda c: summit(c, t, night=0.4)]
    kq = prog(u, 0, 0.3)

    def endcard(c):
        c.set_source_rgba(0.02, 0.05, 0.2, 0.55 * kq); c.paint()
        s1 = max(0.001, eback(prog(u, 0.05, 0.35)))
        text_out(c, "Was würdest DU deinen", 540, 430, 76 * s1, WHITE, sw=14)
        text_out(c, "SCHNEEMANN", 540, 550, 110 * s1, rgb("9FE6FF"), sw=14)
        text_out(c, "fragen?", 540, 670, 96 * s1, YEL, sw=14)
        s2 = max(0.001, eback(prog(u, 0.4, 0.7)))
        pb = bob(x=330, y=1280, s=0.42 * s2, mouth="grin", happy=True, arm_l=-2.6, arm_r=2.6, t=t)
        draw_bob(c, pb); bob_scarf(c, pb)
        knopf(c, 760, 1290, 0.5 * s2, t, wave=1.0, mouth="smile", cheeks=1.0, scarf=0.0, hop=30 * abs(math.sin(t * 4)))
        text_out(c, "Schreib's in die Kommentare!", 540, 1420, 56 * max(0.001, eback(prog(u, schreib, schreib + 0.3))), YEL)
        s4 = max(0.001, eback(prog(u, folge, folge + 0.3)))
        pul = 1 + 0.06 * math.sin(max(0, u - folge - 0.3) * 8)
        c.save(); c.translate(540, 1560); c.scale(s4 * pul, s4 * pul)
        rrect(c, -330, -75, 660, 150, 75); fill_out(c, RED, 8)
        c.restore()
        text_out(c, "+ Folge Bob", 540, 1585, 72 * s4 * pul, WHITE, sw=10)
    return dict(world=w, ui=[], cam=dict(z=0.9, fx=540, fy=960), post=[endcard])


FNS = [S0, S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16]
BASE_IMPACTS = [(FA(0, 0.07), 0.3), (FA(2, 0.45), 0.3), (FA(5, 0.0), 0.5), (FA(10, 0.55), 1.0), (FA(14, 0.4), 0.3)]


def frame(ctx, t):
    B.CAPTIONS = CAPTIONS
    IMPACTS.clear(); IMPACTS.extend(BASE_IMPACTS)
    LAB.clear(); SCR.clear()
    i = max(k for k in range(len(FNS)) if ST[k] <= t)
    i = min(i, len(FNS) - 1)
    r = FNS[i](t, t - ST[i], ST[i + 1] - ST[i])
    B.IMPACTS[:] = IMPACTS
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
        os.makedirs("stills54", exist_ok=True)
        for ts in sys.argv[2:]:
            render_png(float(ts), f"stills54/f_{float(ts):05.2f}.png")
    elif sys.argv[1] == "st":
        print(ST, DUR)
    elif sys.argv[1] == "sheet":
        os.makedirs("stills54", exist_ok=True)
        ts = []
        for i in range(len(FNS)):
            for f in (0.3, 0.85):
                ts.append(round(ST[i] + f * (ST[i + 1] - ST[i]), 2))
        for tt in ts:
            render_png(tt, f"stills54/s_{tt:06.2f}.png")
        print(" ".join(f"stills54/s_{tt:06.2f}.png" for tt in ts))
    else:
        render_range(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
