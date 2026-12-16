#!/usr/bin/env python3
"""Was wäre, wenn Bob jedes Mal die Größe wechselt, wenn er niest? (>60 s)

Neu: Schnupfen-Nase, Niese-Wolke mit Tröpfchen, Frühstückstisch in Makro-Perspektive (Riesenerbse,
Riesenlöffel, Riesentasse), Milch-Ozean in der Müslischüssel mit Cornflake-Boot, Pfefferstreuer,
Kopf durchs Dach, Vogelnest auf Bobs Kopf, Kirchturm mit Wetterhahn-Pfeil, Kätzchen auf der Turmspitze,
Blick in die Tiefe, Feder aus dem Nest, jubelnde Stadt, Twist: das Kätzchen niest und wird haushoch."""
import sys, os, math, random, subprocess
import cairo
import bob as B
from bob import (W, H, FPS, FLOOR, rgb, clamp, lerp, prog, eo, ei, eio, eback, bob, walk, draw_bob,
                 sparkle, heart, text_out, rrect, fill_out, line, background, head_pos, hearts_burst,
                 star, OUT, WHITE, YEL, GOLD, GREEN, GREY, RED, BLUE, PINK, TEAR, SKIN, FONT)
from bob12 import vignette
from bob13 import flash
from bob14 import say, pop_in, wobble_text, cat, bird, flying_bird
from bob17 import flake
from bob25 import lerp_c
from bob33 import feather
from bob35 import sky, town, puff
from bob37 import kitchen, bob_house
from bob41 import speed_lines
from bob44 import confetti, glow

try:
    from vo50_segments import SEGS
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


# Niese-Zeitpunkte (Anteil am Satz)
SN1, SN4, SN9, SN12, SN15 = 0.795, 0.74, 0.02, 0.80, 0.43

WOOD = rgb("C98B55"); WOOD2 = rgb("A86F3E"); MILK = rgb("FFFBF0"); MILK2 = rgb("EDE6D6")
BOWLC = rgb("4FB3E8"); BOWL2 = rgb("2F8FC6"); PEA = rgb("7BC043"); PEA2 = rgb("5A9A2E")
MUG = rgb("FF7F6E"); STONE = rgb("B8A89A"); STONE2 = rgb("8E7E72"); SPIRE = rgb("3F6E8C")
NESTC = rgb("8B5A2B"); KIT = rgb("F2A65A")
FOLK = [rgb("F7D046"), rgb("5DADE2"), rgb("9B59B6"), rgb("E67E22"), rgb("1ABC9C"), rgb("F06292")]


# ------------------------------------------------------------------ Hilfen
def nose(c, p, a=1.0, glowk=0.0):
    hx, hy = head_pos(p)
    s = p["s"] * p["sy"]
    x = hx + (p.get("head_dx", 0)) * p["s"]
    y = hy + 30 * s
    if glowk > 0:
        glow(c, x, y, 60 * s, (1, 0.3, 0.3), 0.5 * glowk)
    c.new_path(); c.save(); c.translate(x, y); c.scale(1.25, 1)
    c.arc(0, 0, 24 * p["s"], 0, 2 * math.pi); c.restore()
    c.set_source_rgba(*rgb("FF5A5A"), a); c.fill_preserve(); c.set_source_rgba(*OUT, a); c.set_line_width(max(1, 5 * p["s"])); c.stroke()
    c.new_path(); c.arc(x - 8 * p["s"], y - 8 * p["s"], 6 * p["s"], 0, 2 * math.pi); c.set_source_rgba(1, 1, 1, 0.7 * a); c.fill()


def sneeze_pose(u, t0, **kw):
    """Gesichts-/Kopfhaltung rund um einen Nieser bei t0 (szenenlokal)."""
    d = u - t0
    if -0.9 < d < 0:
        k = eio(clamp((d + 0.9) / 0.9))
        kw.update(head_rot=-0.22 * k, blink=lerp(1.0, 0.25, k), mouth="o", ma=0.6 + 0.6 * k, brow=0.3, brow_up=20 * k,
                  arm_l=-0.4 - 0.4 * k, arm_r=0.4 + 0.4 * k)
    elif 0 <= d < 0.45:
        kw.update(head_rot=0.25 * (1 - d / 0.45), blink=0.1, mouth="grin", ma=1.0, arm_l=-1.2, arm_r=1.2)
    return kw


def sneeze_cloud(c, t, t0, x, y, s=1.0, dirn=1):
    d = t - t0
    if d < 0 or d > 1.3:
        return
    k = eo(clamp(d / 0.5)); a = 1 - clamp((d - 0.5) / 0.8)
    r = random.Random(int(t0 * 100))
    for j in range(12):
        an = r.uniform(-0.9, 0.9) + (0 if dirn > 0 else math.pi)
        dist = r.uniform(60, 260) * k * s
        rr = r.uniform(35, 80) * s * (0.4 + 0.6 * k)
        c.new_path(); c.arc(x + math.cos(an) * dist, y + math.sin(an) * dist * 0.7, rr, 0, 2 * math.pi)
        c.set_source_rgba(0.93, 0.97, 1.0, 0.8 * a); c.fill()
    for j in range(16):
        an = r.uniform(-0.7, 0.7) + (0 if dirn > 0 else math.pi)
        dist = r.uniform(120, 420) * k * s
        c.new_path(); c.arc(x + math.cos(an) * dist, y + math.sin(an) * dist * 0.6 + 200 * d * d * s, 8 * s, 0, 2 * math.pi)
        c.set_source_rgba(*rgb("9FD8FF"), a); c.fill()


def burst_lines(c, x, y, r0, r1, t, a=1.0, n=14, col=YEL):
    if a <= 0.01:
        return
    for j in range(n):
        an = j * 2 * math.pi / n + 0.1 * math.sin(t * 9)
        line(c, [(x + math.cos(an) * r0, y + math.sin(an) * r0), (x + math.cos(an) * r1, y + math.sin(an) * r1)], 10, col, a)


def hatschi(u, t0, x=540, y=900, size=170, col=YEL, t=0.0):
    if u > t0:
        SCR.append(lambda c: WT(c, "HATSCHI!!", x, y, size * pop_in(u, t0, 0.2), col, t, sw=20))
    elif u > t0 - 0.9:
        SCR.append(lambda c: WT(c, "HA… HAA…", x, y + 30, 100 * pop_in(u, t0 - 0.9), WHITE, t, sw=14))


def size_k(u, t0, d=0.35):
    return eback(clamp((u - t0) / d))


def nest(c, x, y, s, t, eggs=True, feathers=3):
    c.save(); c.translate(x, y); c.scale(s, s)
    if eggs:
        for ex in (-30, 0, 30):
            c.new_path(); c.save(); c.translate(ex, -40); c.scale(0.8, 1); c.arc(0, 0, 26, 0, 2 * math.pi); c.restore(); fill_out(c, rgb("D6F0FF"), 4)
    for k in range(feathers):
        feather(c, -60 + k * 55, -55 - 10 * k, 0.45, -0.9 + 0.5 * k + 0.08 * math.sin(t * 3 + k))
    c.new_path(); c.save(); c.scale(1.6, 0.6); c.arc(0, 0, 70, 0, math.pi); c.restore(); c.close_path(); fill_out(c, NESTC, 6)
    r = random.Random(4)
    for k in range(14):
        x0 = r.uniform(-110, 90); y0 = r.uniform(-10, 30)
        line(c, [(x0, y0), (x0 + r.uniform(30, 60), y0 + r.uniform(-14, 14))], 5, rgb("5E3A16"))
    c.restore()


def twig(c, x, y, rot):
    c.save(); c.translate(x, y); c.rotate(rot)
    line(c, [(-45, 0), (45, 0)], 7, rgb("5E3A16")); line(c, [(10, 0), (30, -18)], 5, rgb("5E3A16"))
    c.restore()


# ------------------------------------------------------------------ Orte
def macro_table(c, t=0.0, wall=rgb("CDEBF2")):
    c.rectangle(-900, -900, W + 1800, 2400); c.set_source_rgb(*wall); c.fill()
    for i in range(-3, 6):
        for j in range(-2, 4):
            rrect(c, i * 380 + 10, j * 380 + 10, 360, 360, 20); c.set_source_rgba(1, 1, 1, 0.22); c.fill()
    # Fenster mit Wintersonne (unscharf)
    rrect(c, 600, -200, 520, 700, 30); c.set_source_rgba(1, 0.96, 0.8, 0.6); c.fill()
    c.rectangle(-900, 1250, W + 1800, H + 900); c.set_source_rgb(*WOOD); c.fill()
    for k in range(-2, 10):
        line(c, [(-900, 1250 + k * 140), (W + 900, 1250 + k * 140)], 5, WOOD2, 0.6)
    line(c, [(-900, 1250), (W + 900, 1250)], 8)


def giant_bowl(c, x, y, s, t, slosh=0.0):
    c.save(); c.translate(x, y); c.scale(s, s)
    c.new_path(); c.save(); c.scale(1, 0.25); c.arc(0, -120 * 4, 330, 0, 2 * math.pi); c.restore(); c.set_source_rgb(*MILK); c.fill()
    for k in range(5):
        flake(c, -200 + k * 95, -128 + 6 * math.sin(t * 3 + k), 0.4 * k, 1.6)
    c.new_path(); c.move_to(-340, -120); c.curve_to(-320, 160, 320, 160, 340, -120); c.close_path(); fill_out(c, BOWLC, 9)
    line(c, [(-250, -40), (250, -40)], 10, WHITE, 0.5)
    c.restore()


def giant_mug(c, x, y, s, t):
    c.save(); c.translate(x, y); c.scale(s, s)
    c.new_path(); c.arc(170, -170, 70, -1.4, 1.4); c.set_source_rgb(*OUT); c.set_line_width(40); c.stroke()
    c.new_path(); c.arc(170, -170, 70, -1.4, 1.4); c.set_source_rgb(*MUG); c.set_line_width(24); c.stroke()
    rrect(c, -170, -340, 340, 340, 40); fill_out(c, MUG, 9)
    heart(c, 0, -170, 1.4, WHITE, 0.9)
    for k in range(3):
        ph = (t * 0.6 + k / 3) % 1
        line(c, [(-60 + k * 60 + 20 * math.sin(t * 3 + k + ph * 6), -360 - ph * 220), (-60 + k * 60 + 20 * math.sin(t * 3 + k + ph * 6 + 1), -420 - ph * 220)], 12, WHITE, 0.6 * (1 - ph))
    c.restore()


def giant_spoon(c, x, y, s, rot):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    rrect(c, -500, -22, 560, 44, 22); fill_out(c, rgb("D9DEE6"), 7)
    c.new_path(); c.save(); c.translate(150, 0); c.scale(1.5, 1); c.arc(0, 0, 90, 0, 2 * math.pi); c.restore(); fill_out(c, rgb("E6EAF0"), 8)
    c.new_path(); c.save(); c.translate(130, -20); c.scale(1.5, 0.6); c.arc(0, 0, 40, 0, 2 * math.pi); c.restore(); c.set_source_rgba(1, 1, 1, 0.8); c.fill()
    c.restore()


def pea(c, x, y, r, rot=0.0):
    c.save(); c.translate(x, y); c.rotate(rot)
    c.new_path(); c.arc(0, 0, r, 0, 2 * math.pi); fill_out(c, PEA, 7)
    c.new_path(); c.arc(-r * 0.35, -r * 0.35, r * 0.25, 0, 2 * math.pi); c.set_source_rgba(1, 1, 1, 0.45); c.fill()
    line(c, [(r * 0.2, r * 0.5), (r * 0.5, r * 0.2)], 5, PEA2)
    c.restore()


def milk_ocean(c, t, storm=0.0, level=1000):
    g = cairo.LinearGradient(0, 0, 0, level)
    g.add_color_stop_rgb(0, *rgb("8FD3FF")); g.add_color_stop_rgb(1, *BOWL2)
    c.rectangle(-900, -900, W + 1800, 3000); c.set_source(g); c.fill()
    # Schüsselrand oben
    c.new_path(); c.save(); c.translate(540, -600); c.scale(1.6, 0.6); c.arc(0, 0, 900, 0, math.pi); c.restore()
    c.set_source_rgba(1, 1, 1, 0.25); c.set_line_width(40); c.stroke()
    amp = 40 + 60 * storm

    def wave_y(x, ph=0.0):
        return level + amp * math.sin(x * 0.006 + t * 2.4 + ph) + 0.5 * amp * math.sin(x * 0.013 - t * 3.1 + ph)
    for layer, (col, ph, dy) in enumerate(((MILK2, 1.3, -60), (MILK, 0.0, 0))):
        c.new_path(); c.move_to(-900, H + 900)
        for k in range(0, 61):
            xx = -900 + k * 48
            c.line_to(xx, wave_y(xx, ph) + dy)
        c.line_to(W + 900, H + 900); c.close_path(); fill_out(c, col, 7)
    return wave_y


def pepper_shaker(c, x, y, s, rot, t, shake=0.0):
    c.save(); c.translate(x + 8 * math.sin(t * 40) * shake, y); c.rotate(rot); c.scale(s, s)
    rrect(c, -120, -420, 240, 420, 50); fill_out(c, rgb("F4F4F8"), 9)
    c.rectangle(-112, -300, 224, 260); c.set_source_rgba(0.15, 0.15, 0.18, 0.75); c.fill()
    for k in range(40):
        r = random.Random(k)
        c.new_path(); c.arc(r.uniform(-100, 100), r.uniform(-290, -50), 5, 0, 2 * math.pi); c.set_source_rgb(0.05, 0.05, 0.05); c.fill()
    c.new_path(); c.save(); c.translate(0, -420); c.scale(1, 0.55); c.arc(0, 0, 125, math.pi, 2 * math.pi); c.restore(); c.close_path(); fill_out(c, rgb("B8BEC8"), 8)
    for k in range(-2, 3):
        c.new_path(); c.arc(k * 34, -470 + abs(k) * 9, 7, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
    c.restore()


def church(c, x, base, t, s=1.0, bell=0.0):
    """Kirchturm. Ursprung = Fuß Mitte. Gibt (Spitze, Pfeilhöhe) zurück."""
    c.save(); c.translate(x, base); c.scale(s, s)
    rrect(c, -150, -900, 300, 900, 0); fill_out(c, STONE, 8)
    for j in range(12):
        off = 40 if j % 2 else 0
        for i in range(-2, 3):
            c.rectangle(i * 80 - 40 + off - 150 * 0, -880 + j * 72, 72, 64); c.set_source_rgba(0, 0, 0, 0.05); c.fill()
    rrect(c, -55, -200, 110, 200, 55); fill_out(c, rgb("5D4037"), 7)
    # Glockenstube
    c.new_path(); c.move_to(-60, -700); c.line_to(-60, -790); c.arc(0, -790, 60, math.pi, 2 * math.pi); c.line_to(60, -700); c.close_path(); fill_out(c, rgb("2A2D3A"), 6)
    c.save(); c.translate(0, -770); c.rotate(0.35 * math.sin(t * 6) * bell)
    c.new_path(); c.move_to(-30, 50); c.curve_to(-30, -10, 30, -10, 30, 50); c.close_path(); fill_out(c, GOLD, 4)
    c.restore()
    # Uhr
    c.new_path(); c.arc(0, -520, 80, 0, 2 * math.pi); fill_out(c, rgb("FFF6D6"), 7)
    line(c, [(0, -520), (0, -580)], 7); line(c, [(0, -520), (40, -520)], 9)
    # Spitze
    c.new_path(); c.move_to(-175, -900); c.line_to(0, -1350); c.line_to(175, -900); c.close_path(); fill_out(c, SPIRE, 8)
    for k in range(1, 5):
        yy = -900 - k * 90; hw = 175 * (1 - k * 90 / 450)
        line(c, [(-hw, yy), (hw, yy)], 3, rgb("2C5068"))
    c.new_path(); c.arc(0, -1360, 22, 0, 2 * math.pi); fill_out(c, GOLD, 5)
    line(c, [(0, -1380), (0, -1520)], 8)
    c.new_path(); c.move_to(-95, -1470); c.line_to(95, -1470); c.set_source_rgb(*OUT); c.set_line_width(9); c.stroke()
    c.new_path(); c.move_to(95, -1490); c.line_to(130, -1470); c.line_to(95, -1450); c.close_path(); fill_out(c, GOLD, 4)
    c.restore()
    return (x, base - 1470 * s)


def street_bg(c, t, cheer=0.0):
    town(c, t, night=0.0, off=40.0)


def tower_close(c, t, wind=0.0, off=0.0):
    """Nahaufnahme Turmspitze: Wetter-Pfeil bei y=900, Stange bei x=540."""
    sky(c, rgb("5FB8F0"), rgb("D6EEFF"))
    sp = 80 + 600 * wind
    for k in range(7):
        cx = (k * 330 - t * sp - off) % 1800 - 400; cy = 200 + (k * 211) % 1100
        for dx, rr in ((-70, 60), (0, 85), (75, 62)):
            c.new_path(); c.arc(cx + dx, cy, rr, 0, 2 * math.pi); c.set_source_rgba(1, 1, 1, 0.85); c.fill()
    # Spitze von unten
    c.new_path(); c.move_to(540 - 760, H + 200); c.line_to(540, 1270); c.line_to(540 + 760, H + 200); c.close_path(); fill_out(c, SPIRE, 10)
    for k in range(1, 8):
        yy = 1270 + k * 110; hw = 760 * (k * 110) / (H + 200 - 1270)
        line(c, [(540 - hw, yy), (540 + hw, yy)], 5, rgb("2C5068"))
    c.new_path(); c.arc(540, 1240, 60, 0, 2 * math.pi); fill_out(c, GOLD, 8)
    line(c, [(540, 1190), (540, 520)], 26)
    line(c, [(540, 1190), (540, 520)], 12, rgb("4A4A55"))
    wob = 0.03 * math.sin(t * 7) * wind
    c.save(); c.translate(540, 900); c.rotate(wob)
    rrect(c, -380, -14, 760, 28, 14); fill_out(c, rgb("4A4A55"), 7)
    c.new_path(); c.move_to(380, -50); c.line_to(470, 0); c.line_to(380, 50); c.close_path(); fill_out(c, GOLD, 7)
    c.new_path(); c.move_to(-380, -10); c.line_to(-460, -70); c.line_to(-430, 0); c.line_to(-460, 70); c.line_to(-380, 10); c.close_path(); fill_out(c, GOLD, 7)
    c.restore()
    if wind > 0:
        r = random.Random(int(t * 12))
        for k in range(10):
            yy = r.uniform(100, 1700); x0 = (r.uniform(0, 1400) - t * 2500) % 1600 - 300
            line(c, [(x0, yy), (x0 + 260, yy - 20)], 6, WHITE, 0.6 * wind)


def look_down(c, t, spin=0.0):
    c.save(); c.translate(540, 1050); c.rotate(spin)
    c.rectangle(-1400, -1400, 2800, 2800); c.set_source_rgb(*rgb("7CC46A")); c.fill()
    r = random.Random(5)
    for i in range(-6, 7):
        for j in range(-6, 7):
            if (i, j) == (0, 0):
                continue
            cx, cy = i * 120, j * 120
            col = FOLK[(i * 3 + j) % 6]
            rrect(c, cx - 40, cy - 40, 80, 80, 6); fill_out(c, lerp_c(col, rgb("B5655A"), 0.5), 3)
            line(c, [(cx - 40, cy), (cx + 40, cy)], 3)
    for k in range(-6, 7):
        c.rectangle(k * 120 - 60 - 8, -1400, 16, 2800); c.set_source_rgba(0.5, 0.5, 0.55, 0.8); c.fill()
    # Turmwände laufen zusammen
    s0 = 70
    for (a, b, cc) in ((((-1400, -1400), (1400, -1400)), ((s0, -s0), (-s0, -s0)), STONE2),
                       (((1400, -1400), (1400, 1400)), ((s0, s0), (s0, -s0)), STONE),
                       (((1400, 1400), (-1400, 1400)), ((-s0, s0), (s0, s0)), STONE2),
                       (((-1400, 1400), (-1400, -1400)), ((-s0, -s0), (-s0, s0)), STONE)):
        pass
    c.restore()
    c.save(); c.translate(540, 1050); c.rotate(spin)
    pts_out = [(-900, -1300), (900, -1300), (900, 1300), (-900, 1300)]
    pts_in = [(-70, -70), (70, -70), (70, 70), (-70, 70)]
    for k in range(4):
        a0, a1 = pts_out[k], pts_out[(k + 1) % 4]; b1, b0 = pts_in[(k + 1) % 4], pts_in[k]
        c.new_path(); c.move_to(*a0); c.line_to(*a1); c.line_to(*b1); c.line_to(*b0); c.close_path()
        c.set_source_rgba(*(SPIRE if k % 2 else rgb("2C5068")), 0.55); c.fill()
    c.restore()
    # Spirale
    c.save(); c.translate(540, 1050)
    for k in range(3):
        c.new_path()
        for j in range(80):
            an = j * 0.25 + t * 4 + k * 2.1; rr = 20 + j * 6
            (c.move_to if j == 0 else c.line_to)(math.cos(an) * rr, math.sin(an) * rr)
        c.set_source_rgba(1, 1, 1, 0.18); c.set_line_width(6); c.stroke()
    c.restore()


def folk(c, x, y, s, t, k, cheer=0.0, stare=0.0):
    col = FOLK[k % 6]
    jump = abs(math.sin(t * 9 + k)) * 60 * cheer
    p = bob(x=x, y=y - jump, s=s, body=col, bow=(k % 3 == 1), mouth="grin" if cheer > 0.5 else ("o" if stare > 0.5 else "smile"),
            look=(0, -0.8) if stare > 0.5 else (0, -0.3), es=1.0 + 0.25 * stare, happy=cheer > 0.5 and k % 2 == 0,
            arm_l=-2.6 * cheer - 0.2, arm_r=2.6 * cheer + 0.2, t=t, cap=(k % 4 == 3))
    draw_bob(c, p)


# ------------------------------------------------------------------ captions
CAPTIONS_RAW = [
    "Was wäre, wenn du bei jedem *Niesen* die *Größe* wechselst?",
    "Bob hat *Schnupfen* … *HATSCHI!*",
    "Plötzlich *so* *klein* wie eine *Erbse!*",
    "Die *Müslischüssel* wird zum *Ozean!*",
    "Dann fliegt *Pfeffer* in seine Nase … *HATSCHI!*",
    "Jetzt ist Bob *riesig* – sein Kopf kracht *durchs* *Dach!*",
    "Die Nachbarn *starren* – ein *Vogel* baut ein *Nest!*",
    "Ein *Kätzchen* hängt ganz oben am *Kirchturm!*",
    "Bob streckt die *Hand* aus – doch es *kitzelt* wieder …",
    "*HATSCHI!* Winzig klein – *ganz* *oben* auf der *Turmspitze!*",
    "Der *Wind* heult – der Boden ist *so* *weit* *weg!*",
    "*„Keine* *Angst,* ich habe einen *Plan.“*",
    "Eine *Feder* aus dem *Vogelnest* … an der *Nase* …",
    "Bob wird wieder *riesig* – das Kätzchen ist *gerettet!*",
    "Die *ganze* *Stadt* jubelt – das Kätzchen *schnurrt.*",
    "Doch dann *niest* das *Kätzchen* …",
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
    a_size = fit(a_txt, a_size); b_size = fit(b_txt, b_size, 900)
    if u > t_switch:
        LAB.append(lambda c: WT(c, b_txt, 540, 1730, b_size * eback(prog(u, t_switch, t_switch + 0.25)), b_col, t, sw=16))
    else:
        LAB.append(lambda c: text_out(c, a_txt, 540, 1730, a_size * pop_in(u, 0.0), WHITE, sw=14))


def BOBP(**kw):
    p = bob(**kw)
    return p


# ------------------------------------------------------------------ Szenen
def S0(t, u, d):
    """Hook: Küche, Bob mit roter Schnupfnase, Nase zuckt – HA… HAA…"""
    w, ui = [], []
    sw_ = F(0, 0.5)
    w.append(lambda c: kitchen(c, t))
    tw = 0.06 * math.sin(t * 30) * (u > 0.2)
    p = bob(x=540, y=FLOOR + 40, s=1.15, look=(0, -0.6), es=1.0 + 0.2 * (u > sw_), mouth="o", ma=0.5 + 0.3 * math.sin(t * 12),
            brow=0.3, brow_up=10 * (u > sw_), head_rot=tw, arm_l=-0.3, arm_r=1.9 + 0.2 * math.sin(t * 8), t=t, blush=0.3)
    w.append(lambda c: draw_bob(c, p))
    w.append(lambda c: nose(c, p, glowk=0.6 + 0.4 * math.sin(t * 10)))
    # Taschentuch in der Hand
    hx, hy = head_pos(p)
    w.append(lambda c: (c.save(), c.translate(hx + 300, hy + 300), c.rotate(0.3 + 0.2 * math.sin(t * 6)), rrect(c, -60, -60, 120, 120, 14), fill_out(c, WHITE, 6), c.restore()))
    SCR.append(lambda c: WT(c, "HA…", 800, 1180, 140 * pop_in(u, 0.0, 0.15), WHITE, t, sw=16))
    if u > sw_:
        SCR.append(lambda c: WT(c, "HAAA…", 330, 980, 150 * pop_in(u, sw_), YEL, t, sw=18))
    label(u, t, sw_, "WAS WÄRE, WENN…", "NIESEN = NEUE GRÖSSE?!", rgb("8FE3FF"))
    return dict(world=w, ui=ui, cam=dict(z=lerp(1.35, 1.6, eio(prog(u, 0, d))), fx=540, fy=lerp(950, 880, eio(prog(u, 0, d))), rot=0.01 * math.sin(t * 20)))


def table_front(c, top=FLOOR - 300):
    rrect(c, 60, top, 960, 50, 10); fill_out(c, WOOD, 8)
    rrect(c, 100, top + 50, 880, 30, 6); fill_out(c, WOOD2, 6)
    for lx in (140, 900):
        rrect(c, lx, top + 80, 40, FLOOR - top - 40, 8); fill_out(c, WOOD2, 6)


def S1(t, u, d):
    """Am Frühstückstisch: Schnupfen, Nase kitzelt – HATSCHI! Bob schrumpft auf Erbsengröße."""
    w, ui = [], []
    sn = F(1, SN1)
    top = FLOOR - 300
    w.append(lambda c: kitchen(c, t))
    if u < sn:
        kw = sneeze_pose(u, sn, x=540, y=FLOOR + 10, s=0.95, look=(0, 0.3), mouth="frown", ma=0.6, blink=0.7, t=t, arm_l=-0.4, arm_r=0.4, tears=0.0)
        p = bob(**kw)
        w.append(lambda c: draw_bob(c, p))
        w.append(lambda c: nose(c, p, glowk=0.5))
    w.append(lambda c: table_front(c, top))
    w.append(lambda c: giant_bowl(c, 330, top + 5, 0.4, t))
    w.append(lambda c: giant_mug(c, 820, top + 5, 0.4, t))
    w.append(lambda c: pepper_shaker(c, 940, top + 5, 0.3, 0.0, t))
    if u >= sn:
        k = size_k(u, sn)
        s = lerp(0.95, 0.06, eo(clamp((u - sn) / 0.3)))
        y = lerp(FLOOR + 10, top + 8, clamp((u - sn) / 0.15))
        p = bob(x=560, y=y, s=s, look=(0, -0.8), es=1.3, mouth="o", t=t, arm_l=-1.5, arm_r=1.5)
        w.append(lambda c: draw_bob(c, p))
        ui.append(lambda c: sneeze_cloud(c, t, ST[1] + sn, 560, FLOOR - 640, 1.2))
        if u > sn + 0.5:
            ui.append(lambda c: (c.save(), c.set_dash([14, 10]), c.new_path(), c.arc(560, top - 22, 60 * pop_in(u, sn + 0.5), 0, 2 * math.pi), c.set_source_rgb(*RED), c.set_line_width(7), c.stroke(), c.restore()))
            SCR.append(lambda c: WT(c, "WO IST BOB?!", 540, 1300, 100 * pop_in(u, sn + 0.5), WHITE, t, sw=14))
    hatschi(u, sn, 540, 700, t=t)
    label(u, t, sn, "BOB HAT SCHNUPFEN…", "HATSCHI!!", YEL, b_size=140)
    zoom = eio(prog(u, sn + 0.5, d))
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[1] + sn, 0.12)],
                cam=dict(z=lerp(1.0, 1.0, 0) + 0.15 * zoom, fx=lerp(540, 560, zoom), fy=lerp(1050, 1000, zoom)))


def S2(t, u, d):
    """Makro: winziger Bob auf dem Tisch, Riesenerbse rollt heran, Riesenlöffel, Riesentasse."""
    w, ui = [], []
    roll = F(2, 0.15); bump = F(2, 0.55)
    w.append(macro_table)
    w.append(lambda c: giant_mug(c, 120, 1330, 2.2, t))
    w.append(lambda c: giant_spoon(c, 700, 1560, 1.8, -0.12))
    q = eo(prog(u, roll, bump))
    px = lerp(-200, 380, q)
    bk = clamp((u - bump) / 0.6)
    bx = 640 + 120 * eo(bk)
    w.append(lambda c: pea(c, px, 1250 - 135, 135, px * 0.01))
    hop = 120 * math.sin(math.pi * bk) if 0 < bk < 1 else 0
    p = bob(x=bx, y=1260 - hop, s=0.38, look=(-0.8, 0) if u < bump else (-0.5, -0.4), es=1.35, mouth="o", brow=0.4, brow_up=20,
            arm_l=-0.6 - 1.5 * (u > bump), arm_r=0.6 + 1.5 * (u > bump), t=t)
    w.append(lambda c: draw_bob(c, p))
    w.append(lambda c: nose(c, p))
    if u > bump:
        SCR.append(lambda c: WT(c, "BOING!", 520, 760, 120 * pop_in(u, bump), PEA, t, sw=16))
        ui.append(lambda c: burst_lines(c, 515, 1100, 60, 140, t, 1 - bk))
    SCR.append(lambda c: WT(c, "SO KLEIN WIE EINE ERBSE?!", 540, 1000 if u < bump else 1460, 84 * pop_in(u, 0.3), WHITE, t, sw=14))
    label(u, t, bump, "PLÖTZLICH…", "MITTEN AUF DEM FRÜHSTÜCKSTISCH!", PEA, b_size=82)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.9, 1.0, eio(prog(u, 0, d))), fx=540, fy=lerp(1100, 1050, eio(prog(u, 0, d)))))


def S3(t, u, d):
    """Milch-Ozean in der Müslischüssel: Bob surft auf einem Cornflake, der Riesenlöffel taucht ein."""
    w, ui = [], []
    boat = F(3, 0.5); spoon = F(3, 0.75)
    storm = clamp((u - spoon) / 0.5)
    holder = {}

    def bg(c):
        holder["wy"] = milk_ocean(c, t, storm=0.3 + 0.7 * storm, level=1180)
    w.append(bg)
    for k, fx0 in enumerate((120, 900, 1000)):
        w.append(lambda c, fx0=fx0, k=k: flake(c, fx0, holder["wy"](fx0) - 10, 0.3 * k + 0.2 * math.sin(t * 2 + k), 3.0))
    bx = lerp(380, 560, eio(prog(u, 0, d)))

    def rider(c):
        wy = holder["wy"]
        y = wy(bx) - 15
        sl = (wy(bx + 40) - wy(bx - 40)) / 80
        rot = math.atan(sl)
        c.save(); c.translate(bx, y); c.rotate(rot)
        if u > boat:
            p = bob(x=0, y=-55, s=0.42, look=(0.6, -0.2), mouth="grin" if u < spoon else "o", es=1.0 + 0.3 * (u > spoon), happy=False,
                    arm_l=-2.4 + 0.3 * math.sin(t * 7), arm_r=1.2 + 0.4 * math.sin(t * 9), leg_l=-0.35, leg_r=0.35, t=t)
            draw_bob(c, p)
        flake(c, 0, -20, 0.0, 7.0)
        c.restore()
        if u < boat:
            # Bob paddelt im Wasser bis zum Flake
            p = bob(x=bx - 150, y=wy(bx - 150) + 120, s=0.42, look=(1, -0.3), mouth="o", es=1.3, arm_l=-2.5 + 0.8 * math.sin(t * 16),
                    arm_r=2.5 - 0.8 * math.sin(t * 16), t=t)
            draw_bob(c, p)
    w.append(rider)
    if u > spoon - 0.3:
        sy = lerp(-500, 600, eio(prog(u, spoon - 0.3, spoon + 0.4)))
        w.append(lambda c: giant_spoon(c, 900, sy, 2.4, 1.2))
    if u > spoon + 0.1:
        ui.append(lambda c: puff(c, t, ST[3] + spoon + 0.1, 820, 1150, 12, MILK, 0.9, 260))
        SCR.append(lambda c: WT(c, "PLATSCH!", 640, 760, 140 * pop_in(u, spoon + 0.1), WHITE, t, sw=18))
    if u > boat:
        SCR.append(lambda c: WT(c, "RETTUNGSBOOT!", 420, 1500, 100 * pop_in(u, boat), YEL, t, sw=16))
    label(u, t, boat, "DIE SCHÜSSEL WIRD ZUM OZEAN…", "EIN CORNFLAKE ALS BOOT!", YEL, a_size=86)
    return dict(world=w, ui=ui, cam=dict(z=1.0, fx=540, fy=1000 + 15 * math.sin(t * 2.4), rot=0.03 * math.sin(t * 1.7) + 0.02 * storm * math.sin(t * 30)))


def S4(t, u, d):
    """Pfefferstreuer kippt, Pfeffer wirbelt in Bobs Nase – HATSCHI! Bob schießt in die Höhe."""
    w, ui = [], []
    tilt = F(4, 0.1); sn = F(4, SN4)
    w.append(macro_table)
    rot = -1.0 * eio(prog(u, tilt, tilt + 0.5)) * (1 if u < sn else 0.6)
    w.append(lambda c: pepper_shaker(c, 260, 1250, 1.6, rot, t, shake=1.0 if tilt < u < sn else 0.0))
    if tilt + 0.4 < u < sn + 0.2:
        def pep(c):
            r = random.Random(3)
            for k in range(70):
                ph = (t * 0.9 + r.random()) % 1
                x0, y0 = 470, 500
                xx = lerp(x0, 640, ph) + 60 * math.sin(ph * 9 + k)
                yy = lerp(y0, 960, ph) + 40 * math.cos(ph * 7 + k)
                c.new_path(); c.arc(xx, yy, r.uniform(4, 9), 0, 2 * math.pi); c.set_source_rgba(0.08, 0.08, 0.08, 0.85); c.fill()
        w.append(pep)
    if u < sn:
        kw = sneeze_pose(u, sn, x=640, y=1260, s=0.42, look=(-0.6, -0.5), es=1.2, mouth="o", t=t, brow=0.3)
        p = bob(**kw)
        w.append(lambda c: draw_bob(c, p))
        w.append(lambda c: nose(c, p, glowk=1.0))
    else:
        g = eo(clamp((u - sn) / 0.6))
        p = bob(x=640, y=1260 + 600 * g, s=lerp(0.42, 4.0, g), look=(0, -1), es=1.3, mouth="grin", t=t, arm_l=-2.6, arm_r=2.6)
        w.append(lambda c: draw_bob(c, p))
        ui.append(lambda c: sneeze_cloud(c, t, ST[4] + sn, 640, 1000, 2.0))
        ui.append(lambda c: speed_lines(c, t, 0.6, cx=640, cy=900))
        IMPACTS.append((FA(4, SN4), 0.8))
    hatschi(u, sn, 540, 760, size=180, t=t)
    label(u, t, sn, "DANN FLIEGT PFEFFER…", "HATSCHI!!!", YEL, b_size=150)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[4] + sn, 0.14)],
                cam=dict(z=lerp(1.0, 1.25, eio(prog(u, tilt, sn))), fx=lerp(480, 600, eio(prog(u, tilt, sn))), fy=lerp(1050, 950, eio(prog(u, tilt, sn)))))


def house_walls(c, x=540):
    base = FLOOR - 40
    rrect(c, x - 360, base - 700, 720, 740, 0); fill_out(c, rgb("FF8A80"), 8)
    text_out(c, "BOB", x, base - 640, 60, WHITE, sw=9)
    for wx in (x - 230, x + 230):
        rrect(c, wx - 75, base - 600, 150, 180, 16); fill_out(c, rgb("BFE8FF"), 6)
    rrect(c, x - 110, base - 420, 220, 420, 20); fill_out(c, rgb("A0522D"), 8)
    c.rectangle(-900, base, W + 1800, H + 900); c.set_source_rgb(*rgb("63BF5E")); c.fill()
    line(c, [(-900, base), (W + 900, base)], 6)


def roof_broken(c, x=540):
    base = FLOOR - 40
    c.new_path(); c.move_to(x - 420, base - 700); c.line_to(x - 150, base - 890); c.line_to(x - 230, base - 800); c.line_to(x - 120, base - 760)
    c.line_to(x + 140, base - 770); c.line_to(x + 220, base - 820); c.line_to(x + 170, base - 880); c.line_to(x + 420, base - 700); c.close_path()
    fill_out(c, rgb("B5655A"), 8)


def tiles(c, t, t0, x, y, n=14):
    d = t - t0
    if d < 0 or d > 2.0:
        return
    r = random.Random(8)
    for k in range(n):
        vx = r.uniform(-700, 700); vy = r.uniform(-1500, -700)
        xx = x + vx * d; yy = y + vy * d + 1600 * d * d
        c.save(); c.translate(xx, yy); c.rotate(d * r.uniform(-12, 12))
        rrect(c, -40, -22, 80, 44, 8); fill_out(c, rgb("B5655A"), 5)
        c.restore()


def giant_house_bob(t, u, w, grow_t=None, look=(0, 0), mouth="grin", happy=False, nest_k=0.0, laugh=False, blink=1.0):
    s = 1.9
    if grow_t is not None:
        s = lerp(0.6, 1.9, eback(clamp((u - grow_t) / 0.45)))
    p = bob(x=540, y=FLOOR - 40, s=s, look=look, mouth=mouth, ma=1.0, happy=happy, es=1.0, arm_l=-2.75 + 0.1 * math.sin(t * 5),
            arm_r=2.75 - 0.1 * math.sin(t * 5), t=t, head_rot=0.06 * math.sin(t * 12) if laugh else 0.0, blink=blink)
    w.append(lambda c: draw_bob(c, p))
    w.append(lambda c: nose(c, p))
    if nest_k > 0:
        hx, hy = head_pos(p)
        w.append(lambda c: nest(c, hx + 40, hy - 255, 1.2 * eback(clamp(nest_k)), t, eggs=nest_k > 0.9, feathers=3 if nest_k > 0.6 else 1))
    return p


def S5(t, u, d):
    """Bobs Haus: der Kopf kracht durchs Dach, Ziegel fliegen."""
    w, ui = [], []
    crash = F(5, 0.45)
    w.append(lambda c: bob_house(c, 540, t) if u < crash else (bob_house(c, 540, t)))
    if u >= crash:
        w.append(lambda c: roof_broken(c))
        giant_house_bob(t, u, w, grow_t=crash, look=(0.3, -0.2), mouth="o" if u < crash + 0.8 else "grin")
        w.append(lambda c: house_walls(c))
        ui.append(lambda c: tiles(c, t, ST[5] + crash, 540, 760))
        SCR.append(lambda c: WT(c, "KRAAACH!", 540, 700, 170 * pop_in(u, crash, 0.2), rgb("FF6B4D"), t, sw=20))
    else:
        sh = 8 * math.sin(t * 50) * (u > crash - 1.0)
        w.append(lambda c: (c.save(), c.translate(sh, 0), c.restore()))
        SCR.append(lambda c: WT(c, "RUMMS… RUMMS…", 540, 1150, 100 * pop_in(u, 0.2), WHITE, t, sw=14))
    label(u, t, crash, "JETZT IST BOB…", "RIESIG – DURCHS DACH!", rgb("FF6B4D"))
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[5] + crash, 0.12)],
                cam=dict(z=0.85, fx=540, fy=950, rot=0.015 * math.sin(t * 45) * (u < crash)))


def S6(t, u, d):
    """Nachbarn starren, ein Vogel fliegt mit Zweigen heran und baut ein Nest auf Bobs Kopf."""
    w, ui = [], []
    b0 = F(6, 0.4)
    w.append(lambda c: bob_house(c, 540, t))
    w.append(lambda c: roof_broken(c))
    nk = clamp((u - b0) / 2.0)
    p = giant_house_bob(t, u, w, look=(0, -0.9), mouth="grin" if u > b0 + 1.2 else "smile", happy=u > b0 + 1.6, nest_k=nk, laugh=u > b0 + 1.6)
    w.append(lambda c: house_walls(c))
    for k, (fx, fy) in enumerate(((120, FLOOR + 220), (300, FLOOR + 300), (800, FLOOR + 260), (960, FLOOR + 320))):
        w.append(lambda c, fx=fx, fy=fy, k=k: folk(c, fx, fy, 0.38, t, k, stare=1.0))
    hx, hy = head_pos(p)
    if u > b0 - 0.6:
        q = clamp((u - b0 + 0.6) / 1.0)
        bxx = lerp(1250, hx + 140, eo(q)) + 30 * math.sin(t * 4) * (q >= 1)
        byy = lerp(300, hy - 330, eo(q)) - 40 * abs(math.sin(t * 5)) * (q >= 1)
        w.append(lambda c: flying_bird(c, bxx, byy, 0.55, t, BLUE, mirror=True) if q < 1 else bird(c, bxx, byy, 0.55, t, BLUE, mirror=True, flap=0.5 + 0.5 * math.sin(t * 20)))
        if q < 1:
            w.append(lambda c: twig(c, bxx - 60, byy - 100, 0.3))
    SCR.append(lambda c: WT(c, "STARR…", 300, 1300, 100 * pop_in(u, 0.2), WHITE, t, sw=14))
    if u > b0 + 0.8:
        SCR.append(lambda c: WT(c, "EIN NEST?!", 700, 1250, 120 * pop_in(u, b0 + 0.8), YEL, t, sw=16))
    if u > b0 + 1.6:
        SCR.append(lambda c: WT(c, "HIHIHI!", 300, 1450, 110 * pop_in(u, b0 + 1.6), PINK, t, sw=16))
    label(u, t, b0, "DIE NACHBARN STARREN…", "EIN VOGEL BAUT EIN NEST!", rgb("8FE3FF"))
    zz = eio(prog(u, b0 - 0.5, b0 + 1.0))
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.78, 0.95, zz), fx=540, fy=lerp(1100, 500, zz)))


def giant_street_bob(t, u, w, x=330, s=1.5, **kw):
    base = dict(x=x, y=FLOOR + 30, s=s, look=(0.6, -0.5), mouth="o", t=t, arm_l=-0.2, arm_r=0.3)
    base.update(kw)
    p = bob(**base)
    w.append(lambda c: draw_bob(c, p))
    w.append(lambda c: nose(c, p))
    return p


def street_nest(w, p, t, k=1.0):
    hx, hy = head_pos(p)
    s = p["s"]
    w.append(lambda c: nest(c, hx + 20 * s, hy - 135 * s, 0.6 * s * k, t, eggs=True))


def kitten_top(c, x, y, s, t, scared=1.0):
    sh = 4 * math.sin(t * 50) * scared
    cat(c, x + sh, y, s, t, look=(0, 0.6), blink=1.0, happy=False)


def S7(t, u, d):
    """Straße: Schrei! Kätzchen ganz oben auf dem Kirchturm-Pfeil. Bob dreht sich um."""
    w, ui = [], []
    cry = F(7, 0.1); show = F(7, 0.45)
    w.append(lambda c: street_bg(c, t))
    tip = (820, FLOOR - 40 - 1470)
    w.append(lambda c: church(c, 820, FLOOR - 40, t))
    w.append(lambda c: kitten_top(c, 790, tip[1] - 5, 0.13, t))
    turn = eio(prog(u, cry, cry + 0.5))
    p = giant_street_bob(t, u, w, look=(lerp(-0.6, 0.9, turn), lerp(0, -0.8, turn)), mouth="o", es=1.0 + 0.3 * (u > cry), brow=0.3, brow_up=20 * (u > cry),
                         head_rot=lerp(-0.15, 0.1, turn))
    street_nest(w, p, t)
    if u > cry:
        SCR.append(lambda c: WT(c, "MIIIAUUU!", 640, 1250, 130 * pop_in(u, cry), rgb("FFB36B"), t, sw=18))
    if u > show:
        ui.append(lambda c: (c.save(), c.set_dash([14, 10]), c.new_path(), c.arc(790, tip[1] - 35, 70 * pop_in(u, show), 0, 2 * math.pi), c.set_source_rgb(*RED), c.set_line_width(8), c.stroke(), c.restore()))
    label(u, t, show, "DA HÖRT BOB EINEN SCHREI…", "EIN KÄTZCHEN AUF DEM KIRCHTURM!", rgb("FFB36B"), a_size=86, b_size=84)
    zz = eio(prog(u, show, d))
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[7] + cry, 0.08)],
                cam=dict(z=lerp(0.72, 1.5, zz), fx=lerp(560, 780, zz), fy=lerp(900, 150, zz)))


def S8(t, u, d):
    """Bob streckt die Hand aus – kurz vor dem Kätzchen kitzelt die Nase wieder."""
    w, ui = [], []
    tick = F(8, 0.58)
    tip = (820, FLOOR - 40 - 1470)
    w.append(lambda c: street_bg(c, t))
    w.append(lambda c: church(c, 820, FLOOR - 40, t))
    w.append(lambda c: kitten_top(c, 790, tip[1] - 5, 0.13, t))
    reach = eio(prog(u, 0.1, tick))
    kw = sneeze_pose(u, d + 0.3, look=(0.9, -0.8), mouth="smile" if u < tick else "o", arm_r=lerp(0.3, 2.35, reach), arm_l=-0.3,
                     brow=0.2, head_rot=0.1)
    if u > tick:
        kw.update(blink=lerp(1.0, 0.3, prog(u, tick, d)), head_rot=lerp(0.1, -0.2, prog(u, tick, d)), es=1.0)
    p = giant_street_bob(t, u, w, **kw)
    street_nest(w, p, t)
    if u > tick:
        hx, hy = head_pos(p)
        SCR.append(lambda c: WT(c, "OH NEIN… HA… HAA…", 540, 1450, 100 * pop_in(u, tick), YEL, t, sw=16))
        w.append(lambda c: nose(c, p, glowk=1.0))
    label(u, t, tick, "BOB STRECKT DIE HAND AUS…", "DOCH DANN KITZELT ES WIEDER!", YEL, a_size=86, b_size=88)
    return dict(world=w, ui=ui, cam=dict(z=0.8 + 0.1 * eio(prog(u, tick, d)), fx=lerp(560, 520, eio(prog(u, tick, d))), fy=lerp(860, 800, eio(prog(u, tick, d))),
                                         rot=0.012 * math.sin(t * 30) * (u > tick)))


def close_cast(w, t, u, bob_x=380, bob_kw=None, kit_x=700, kit_scared=1.0, kit_kw=None, nest_x=180, bob_on=True, kit_s=0.42, bird_on=True):
    bar = 900 - 14
    if nest_x is not None:
        w.append(lambda c: nest(c, nest_x, bar + 10, 0.8, t, eggs=True))
        if bird_on:
            w.append(lambda c: bird(c, nest_x + 10, bar - 60, 0.4, t, BLUE, mirror=False, flap=0.3 * (math.sin(t * 6) > 0.8)))
    ck = dict(look=(0, 0.5), blink=1.0, happy=False)
    if kit_kw:
        ck.update(kit_kw)
    sh = 5 * math.sin(t * 50) * kit_scared
    w.append(lambda c: cat(c, kit_x + sh, bar, kit_s, t, **ck))
    p = None
    if bob_on:
        kw = dict(x=bob_x, y=bar, s=0.5, look=(0.8, 0.2), mouth="o", es=1.2, t=t, arm_l=-0.3, arm_r=0.3)
        if bob_kw:
            kw.update(bob_kw)
        p = bob(**kw)
        w.append(lambda c: draw_bob(c, p))
        w.append(lambda c: nose(c, p))
    return p


def S9(t, u, d):
    """HATSCHI! Bob schrumpft und segelt zur Turmspitze – Nahaufnahme: neben dem Kätzchen gelandet."""
    w, ui = [], []
    sn = F(9, SN9); cut = F(9, 0.35); land = F(9, 0.5)
    tip = (820, FLOOR - 40 - 1470)
    if u < cut:
        w.append(lambda c: street_bg(c, t))
        w.append(lambda c: church(c, 820, FLOOR - 40, t))
        w.append(lambda c: kitten_top(c, 790, tip[1] - 5, 0.13, t))
        q = clamp((u - sn) / (cut - sn))
        s = lerp(1.5, 0.05, eo(clamp((u - sn) / 0.3)))
        hand = (330 + 1.5 * (122 + math.sin(2.35) * 172), FLOOR + 30 - 1.5 * (240 - 92 * -1 + 0) + 1.5 * (math.cos(2.35) * 172))
        bx = lerp(330, 760, eo(q)); by = lerp(FLOOR + 30, tip[1] + 20, eo(q)) - 300 * math.sin(math.pi * q)
        p = bob(x=bx, y=by, s=s, look=(0.8, -0.5), mouth="o", es=1.3, t=t, arm_l=-2.5, arm_r=2.5, rot=6 * q)
        w.append(lambda c: draw_bob(c, p))
        ui.append(lambda c: sneeze_cloud(c, t, ST[9] + sn, 380, 400, 2.0))
        IMPACTS.append((FA(9, SN9), 0.6))
    else:
        w.append(lambda c: tower_close(c, t, wind=0.4))
        q = eo(clamp((u - cut) / (land - cut)))
        by = lerp(300, 886, q) if u < land else 886
        bx = lerp(-100, 380, q)
        landed = u >= land
        close_cast(w, t, u, bob_kw=dict(x=bx, y=by, rot=0 if landed else 3 * (1 - q), mouth="o", es=1.3, arm_l=-2.0 * (1 - landed) - 0.3, arm_r=2.0 * (1 - landed) + 0.3,
                                        look=(0.8, 0.3)), kit_kw=dict(look=(-0.8, 0.3)))
        if landed:
            ui.append(lambda c: puff(c, t, ST[9] + land, bx, 900, 8, WHITE, 0.6, 120))
            SCR.append(lambda c: WT(c, "GANZ OBEN!", 540, 640, 130 * pop_in(u, land), YEL, t, sw=18))
        else:
            SCR.append(lambda c: WT(c, "WIIIIII!", 540, 640, 120 * pop_in(u, cut), WHITE, t, sw=16))
    hatschi(u, sn, 540, 700, t=t) if u < cut else None
    label(u, t, cut, "HATSCHI! WINZIG KLEIN…", "HOCH OBEN AUF DER TURMSPITZE!", YEL, a_size=90, b_size=88)
    if u < cut:
        cam = dict(z=lerp(0.8, 1.2, eio(prog(u, sn + 0.2, cut))), fx=lerp(520, 780, eio(prog(u, sn + 0.2, cut))), fy=lerp(800, 300, eio(prog(u, sn + 0.2, cut))))
    else:
        cam = dict(z=lerp(0.9, 1.0, eio(prog(u, cut, d))), fx=540, fy=lerp(1000, 960, eio(prog(u, cut, d))))
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[9] + sn, 0.14), lambda c: flash(c, t, ST[9] + cut, 0.08)], cam=cam)


def S10(t, u, d):
    """Wind heult, Kätzchen zittert – Blick nach unten: der Boden ist so weit weg."""
    w, ui = [], []
    down = F(10, 0.55)
    if u < down:
        w.append(lambda c: tower_close(c, t, wind=1.0))
        close_cast(w, t, u, bob_kw=dict(look=(0.6, 0.6), mouth="frown", es=1.25, arm_l=-1.0, arm_r=2.4 + 0.2 * math.sin(t * 30),
                                        rot=0.05 * math.sin(t * 9)), kit_kw=dict(look=(0, 0.8), blink=0.6), kit_scared=1.5, bird_on=False)
        SCR.append(lambda c: WT(c, "HUUUIII!", 540, 600, 130 * pop_in(u, 0.1), rgb("D6F0FF"), t, sw=18))
        cam = dict(z=1.0, fx=540, fy=960, rot=0.03 * math.sin(t * 6))
    else:
        w.append(lambda c: look_down(c, t, spin=0.15 * math.sin(t * 1.5) + 0.1 * (u - down)))
        def heads(c):
            p1 = bob(x=330, y=H + 160, s=0.9, look=(0.2, 1), es=1.35, mouth="o", t=t, arm_l=-2.2, arm_r=2.2, rot=0.05 * math.sin(t * 4))
            draw_bob(c, p1); nose(c, p1)
            cat(c, 760 + 5 * math.sin(t * 50), H + 120, 0.95, t, look=(0, 1), blink=1.0)
        w.append(heads)
        SCR.append(lambda c: WT(c, "SO TIEF!!", 540, 780, 150 * pop_in(u, down), rgb("FF6B4D"), t, sw=20))
        cam = dict(z=lerp(1.0, 1.08, eio(prog(u, down, d))), fx=540, fy=960)
    label(u, t, down, "DER WIND HEULT…", "DER BODEN IST SO WEIT WEG!", rgb("8FE3FF"), b_size=96)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.05, 0.1, 0.25), 0.35)], cam=cam)


def S11(t, u, d):
    """Bob nimmt das Kätzchen in den Arm und flüstert: Keine Angst, ich habe einen Plan."""
    w, ui = [], []
    hug = F(11, 0.2); talk = F(11, 0.45)
    w.append(lambda c: tower_close(c, t, wind=0.5))
    hk = eio(prog(u, 0, hug))
    kx = lerp(700, 470, hk)
    close_cast(w, t, u, bob_x=380, bob_kw=dict(look=(0.8, 0.2), mouth="smile", es=1.0, brow=-0.2, arm_l=-0.4, arm_r=lerp(0.3, 1.9, hk), blush=0.4 * (u > talk)),
               kit_x=kx, kit_scared=lerp(1.0, 0.15, prog(u, hug, talk + 0.6)), kit_kw=dict(look=(-0.8, -0.3), blink=lerp(1.0, 0.5, prog(u, talk, d))), kit_s=0.36)
    if u > hug:
        ui.append(lambda c: hearts_burst(c, t, ST[11] + hug, 430, 620, 5))
    if u > talk:
        SCR.append(lambda c: say(c, 720, 580, ["Keine Angst…", "ich hab einen Plan."], pop_in(u, talk), tail=(-0.6, 1), size=52, col=WHITE))
    label(u, t, talk, "BOB FLÜSTERT…", "„ICH HABE EINEN PLAN.“", YEL)
    return dict(world=w, ui=ui, cam=dict(z=lerp(1.0, 1.2, eio(prog(u, 0, d))), fx=lerp(540, 440, eio(prog(u, 0, d))), fy=lerp(960, 820, eio(prog(u, 0, d)))))


def S12(t, u, d):
    """Bob zupft eine Feder aus dem Nest und kitzelt sich die Nase – HATSCHI!"""
    w, ui = [], []
    grab = F(12, 0.25); tickle = F(12, 0.5); sn = F(12, SN12)
    w.append(lambda c: tower_close(c, t, wind=0.4))
    if u < sn:
        kw = sneeze_pose(u, sn, x=360, look=(-0.8, 0.3) if u < grab else (0.3, -0.6), mouth="smile" if u < tickle else "o",
                         es=1.0, arm_l=-1.2 * (u < grab) - 0.3, arm_r=0.3 + 2.2 * (u > grab) if u > grab else 0.3, brow=0.2)
        kw.pop("x", None)
        p = close_cast(w, t, u, bob_x=360, bob_kw=kw, kit_x=560, kit_scared=0.2, kit_kw=dict(look=(-0.8, -0.3)), kit_s=0.36, nest_x=150)
        if u > grab:
            hx, hy = head_pos(p)
            wig = 0.4 * math.sin(t * 25) * (u > tickle)
            fxp = lerp(240, hx + 90, eio(prog(u, grab, tickle))); fyp = lerp(880, hy + 40, eio(prog(u, grab, tickle)))
            w.append(lambda c: feather(c, fxp, fyp, 0.6, -0.6 + wig))
            if u < grab + 0.5:
                SCR.append(lambda c: WT(c, "PIEP?!", 180, 700, 90 * pop_in(u, grab), BLUE, t, sw=12))
        if u > tickle:
            w.append(lambda c: nose(c, p, glowk=1.0))
            SCR.append(lambda c: WT(c, "KITZEL… KITZEL…", 600, 520, 100 * pop_in(u, tickle), WHITE, t, sw=14))
    else:
        close_cast(w, t, u, bob_on=False, kit_x=560, kit_scared=0.0, kit_kw=dict(look=(-0.8, -0.6)), kit_s=0.36, nest_x=150)
        g = eo(clamp((u - sn) / 0.5))
        p = bob(x=360, y=886 + 900 * g, s=lerp(0.5, 4.0, g), look=(0, -1), mouth="grin", es=1.2, t=t, arm_l=-2.6, arm_r=2.6)
        w.append(lambda c: draw_bob(c, p))
        ui.append(lambda c: sneeze_cloud(c, t, ST[12] + sn, 360, 600, 2.2))
        ui.append(lambda c: speed_lines(c, t, 0.6, cx=400, cy=800))
        IMPACTS.append((FA(12, SN12), 0.8))
    hatschi(u, sn, 600, 760, size=170, t=t) if u > sn - 0.9 else None
    label(u, t, grab, "EINE FEDER AUS DEM NEST…", "AN DER NASE KITZELN!", YEL, a_size=90)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[12] + sn, 0.14)],
                cam=dict(z=lerp(1.0, 1.3, eio(prog(u, grab, sn))), fx=lerp(540, 380, eio(prog(u, grab, sn))), fy=lerp(960, 720, eio(prog(u, grab, sn)))))


def palm_kitten(c, p, t, s=0.16, scared=0.0, happy=False):
    hx, hy = B.head_pos(p)
    sc = p["s"]
    x0 = p["x"] + 122 * sc; y0 = p["y"] - (240 + 92) * sc
    a = p["arm_r"]
    ex = x0 + math.sin(a) * 172 * sc; ey = y0 + math.cos(a) * 172 * sc
    # Handfläche
    c.new_path(); c.save(); c.translate(ex, ey); c.scale(1.6, 0.6); c.arc(0, 0, 36 * sc, 0, 2 * math.pi); c.restore(); fill_out(c, SKIN, 6)
    cat(c, ex + 4 * math.sin(t * 50) * scared, ey - 12 * sc, s * sc, t, look=(-0.6, 0.2), happy=happy)
    return ex, ey


def S13(t, u, d):
    """Bob ist wieder riesig, steht neben dem Turm und hält das Kätzchen sicher in der Hand."""
    w, ui = [], []
    tip = (820, FLOOR - 40 - 1470)
    land = 0.35
    w.append(lambda c: street_bg(c, t))
    w.append(lambda c: church(c, 820, FLOOR - 40, t, bell=1.0))
    s = lerp(1.0, 1.5, eback(clamp(u / land)))
    p = bob(x=330, y=FLOOR + 30, s=s, look=(0.7, -0.3), mouth="grin", ma=0.9, es=1.0, t=t, arm_l=-0.3, arm_r=lerp(2.6, 2.0, eio(prog(u, land, land + 0.8))), blush=0.4)
    w.append(lambda c: draw_bob(c, p))
    w.append(lambda c: nose(c, p))
    street_nest(w, p, t)
    hold = {}
    w.append(lambda c: hold.setdefault("pt", palm_kitten(c, p, t, 0.32, scared=0.0, happy=u > land + 1.2)))
    ui.append(lambda c: puff(c, t, ST[13], 600, 300, 12, WHITE, 0.8, 260))
    if u > land + 0.6:
        SCR.append(lambda c: WT(c, "GERETTET!", 540, 760, 150 * pop_in(u, land + 0.6), rgb("7BD88F"), t, sw=20))
    label(u, t, land + 0.6, "BOB WIRD WIEDER RIESIG…", "DAS KÄTZCHEN IST SICHER!", rgb("7BD88F"))
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.72, 0.95, eio(prog(u, 0.2, d))), fx=lerp(560, 600, eio(prog(u, 0.2, d))), fy=lerp(900, 700, eio(prog(u, 0.2, d)))))


def S14(t, u, d):
    """Die ganze Stadt jubelt (Konfetti), das Kätzchen schnurrt an Bobs Wange."""
    w, ui = [], []
    purr = F(14, 0.55)
    w.append(lambda c: street_bg(c, t))
    w.append(lambda c: church(c, 900, FLOOR - 40, t, bell=1.0))
    p = bob(x=430, y=FLOOR + 30, s=1.5, look=(0.6, -0.2), mouth="grin", happy=u > purr, es=1.0, t=t, arm_l=-2.5 + 0.2 * math.sin(t * 6), arm_r=2.2, blush=0.6)
    w.append(lambda c: draw_bob(c, p))
    w.append(lambda c: nose(c, p))
    street_nest(w, p, t)
    w.append(lambda c: palm_kitten(c, p, t, 0.32, happy=True))
    for k in range(7):
        w.append(lambda c, k=k: folk(c, 80 + k * 150, FLOOR + 280 + 40 * (k % 2), 0.4, t, k, cheer=1.0))
    ui.append(lambda c: confetti(c, t, ST[14] + 0.1))
    SCR.append(lambda c: WT(c, "HURRAAA!", 540, 650, 150 * pop_in(u, 0.15), YEL, t, sw=20))
    if u > purr:
        ui.append(lambda c: hearts_burst(c, t, ST[14] + purr, 760, 500, 9))
        SCR.append(lambda c: WT(c, "SCHNURR…", 780, 880, 110 * pop_in(u, purr), PINK, t, sw=16))
    label(u, t, purr, "DIE GANZE STADT JUBELT…", "UND DAS KÄTZCHEN SCHNURRT!", PINK)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.78, 0.85, eio(prog(u, 0, d))), fx=540, fy=lerp(1050, 950, eio(prog(u, 0, d)))))


def S15(t, u, d):
    """TWIST: Das Kätzchen niest – und ist plötzlich so groß wie ein Haus."""
    w, ui = [], []
    sn = F(15, SN15)
    w.append(lambda c: street_bg(c, t))
    p = bob(x=300, y=FLOOR + 30, s=1.5, look=(0.8, -0.3) if u < sn else (1, -0.8), mouth="smile" if u < sn - 0.6 else "o", es=1.0 + 0.4 * (u > sn),
            brow=0.3 if u > sn else None, brow_up=30 * (u > sn), t=t, arm_l=-0.3 - 1.8 * (u > sn), arm_r=2.0 if u < sn else 1.4)
    w.append(lambda c: draw_bob(c, p))
    w.append(lambda c: nose(c, p))
    street_nest(w, p, t)
    if u < sn:
        tw = sn - u < 0.9
        w.append(lambda c: palm_kitten(c, p, t, 0.32, scared=1.0 if tw else 0.0))
        if tw:
            SCR.append(lambda c: WT(c, "hi… hiii…", 760, 760, 90 * pop_in(u, sn - 0.9), WHITE, t, sw=12))
    else:
        g = eback(clamp((u - sn) / 0.5))
        s = lerp(0.48, 2.6, g)
        x = lerp(560, 800, g)
        w.append(lambda c: cat(c, x, FLOOR + 40, s, t, look=(-0.6, 0.2), happy=u > sn + 1.5, blink=1.0))
        ui.append(lambda c: sneeze_cloud(c, t, ST[15] + sn, 640, 700, 1.4))
        SCR.append(lambda c: WT(c, "hatschi!", 780, 680, 110 * pop_in(u, sn, 0.15), WHITE, t, sw=14))
        if u > sn + 0.7:
            SCR.append(lambda c: WT(c, "SO GROSS WIE EIN HAUS!!", 540, 1350, 110 * pop_in(u, sn + 0.7), YEL, t, sw=18))
        if u > sn + 1.5:
            SCR.append(lambda c: WT(c, "MIAU?", 820, 1120, 120 * pop_in(u, sn + 1.5), rgb("FFB36B"), t, sw=16))
        IMPACTS.append((FA(15, SN15), 0.9))
    label(u, t, sn, "DOCH DANN NIEST DAS KÄTZCHEN…", "…UND IST SO GROSS WIE EIN HAUS!", YEL, a_size=84, b_size=84)
    zz = eio(prog(u, sn, sn + 0.6))
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[15] + sn, 0.12)],
                cam=dict(z=lerp(1.2, 0.7, zz), fx=lerp(560, 560, zz), fy=lerp(650, 850, zz), rot=0.02 * math.sin(t * 35) * (sn < u < sn + 0.5)))


def S16(t, u, d):
    schreib = F(16, 0.5)
    folge = F(16, 0.8)
    w = [lambda c: street_bg(c, t)]
    kq = prog(u, 0, 0.3)

    def endcard(c):
        c.set_source_rgba(0.04, 0.05, 0.15, 0.72 * kq); c.paint()
        s1 = max(0.001, eback(prog(u, 0.05, 0.35)))
        text_out(c, "Was würdest DU mit", 540, 430, 86 * s1, WHITE, sw=14)
        text_out(c, "Niese-Kräften", 540, 550, 104 * s1, rgb("8FE3FF"), sw=14)
        text_out(c, "machen?", 540, 690, 120 * s1, YEL, sw=16)
        s2 = max(0.001, eback(prog(u, 0.4, 0.7)))
        p = bob(x=380, y=1300, s=0.55 * s2, mouth="grin", happy=math.sin(t * 2) > 0.6, arm_l=-0.3, arm_r=2.5 + 0.3 * math.sin(t * 9), t=t)
        draw_bob(c, p); nose(c, p)
        cat(c, 740, 1300, 0.6 * s2, t, look=(-0.5, 0), happy=True)
        text_out(c, "Schreib's in die Kommentare!", 540, 1390, 56 * max(0.001, eback(prog(u, schreib, schreib + 0.3))), YEL)
        s4 = max(0.001, eback(prog(u, folge, folge + 0.3)))
        pul = 1 + 0.06 * math.sin(max(0, u - folge - 0.3) * 8)
        c.save(); c.translate(540, 1530); c.scale(s4 * pul, s4 * pul)
        rrect(c, -330, -75, 660, 150, 75); fill_out(c, RED, 8)
        c.restore()
        text_out(c, "+ Folge Bob", 540, 1555, 72 * s4 * pul, WHITE, sw=10)
    return dict(world=w, ui=[], cam=dict(z=0.85, fx=540, fy=1000), post=[endcard])


FNS = [S0, S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16]
BASE_IMPACTS = [(FA(1, SN1), 0.5), (FA(2, 0.55), 0.3), (FA(3, 0.85), 0.4), (FA(5, 0.45), 0.9), (FA(7, 0.1), 0.3),
                (FA(9, 0.5), 0.2), (ST[13], 0.5), (ST[14] + 0.15, 0.3)]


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
        os.makedirs("stills50", exist_ok=True)
        for ts in sys.argv[2:]:
            render_png(float(ts), f"stills50/f_{float(ts):05.2f}.png")
    elif sys.argv[1] == "st":
        print(ST, DUR)
    elif sys.argv[1] == "sheet":
        # Testbilder: pro Szene 2 Zeitpunkte
        os.makedirs("stills50", exist_ok=True)
        ts = []
        for i in range(len(FNS)):
            for f in (0.3, 0.85):
                ts.append(round(ST[i] + f * (ST[i + 1] - ST[i]), 2))
        for tt in ts:
            render_png(tt, f"stills50/s_{tt:06.2f}.png")
        print(" ".join(f"stills50/s_{tt:06.2f}.png" for tt in ts))
    else:
        render_range(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
