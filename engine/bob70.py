#!/usr/bin/env python3
"""Was wäre, wenn dein Lieblingslied nachts aus dem Radio klettert – und die ganze Stadt zum Tanzen zwingt? (>60 s)

Neu: Musiknote mit Gesicht `tralala()` (leuchtet, kichert, gähnt, tanzt), grummeliger schiefer Ton `grumpy_note()`,
Röhrenradio `radio70()` mit Knister-Blitzen, Nacht-Straße `night_street()` (scrollbar, Häuser mit Fenstern, Mond),
tanzende Laternen `street_lamp()`, Briefkasten `mailbox()`, Bank `bench70()`, Mülltonnen-Schlagzeug, Breakdance-Katzen,
Kreuzung mit Zebrastreifen + Ampel + Podest `crossing()`, Polizist mit Mütze + Trillerpfeife, Schlafanzug + Zipfelmütze
`pj()`, Marktplatz mit Lichterketten `market_night()`, Bäcker am Morgen, Oma Inge weint, Kevin mit Ohrstöpseln +
Riesen-Glas (umgedreht über der Note), Erstarren (Entsättigung + Eis-Glitzer), Summen (Noten aus dem Mund),
Glas zerspringt, Heimweg-Walzer, Lichter gehen aus.
Twist: In der nächsten Nacht knistert Kevins Radio – heraus klettert ein grummeliger, schiefer Ton."""
import sys, os, math, random, subprocess
import cairo
import bob as B
from bob import (W, H, FPS, FLOOR, rgb, clamp, lerp, prog, eo, ei, eio, eback, bob, walk, draw_bob,
                 sparkle, heart, text_out, rrect, fill_out, line, background, head_pos, hearts_burst,
                 star, OUT, WHITE, YEL, GOLD, GREEN, GREY, RED, BLUE, PINK, FONT)
from bob14 import say, pop_in, wobble_text, cat
from bob15 import shards
from bob19 import chef_hat
from bob21 import bedroom, bed, blanket
from bob25 import lerp_c
from bob29 import trash_can
from bob31 import ampel
from bob33 import plaza_bg
from bob41 import draw_papa, PAPA
from bob44 import glow
from bob45 import bakery_front
from bob48 import oma, draw_oma
from bob60 import kevin, lena, mia, tom, ali, hand, KEV, LENA, WOOD, WOOD2, sky, bulb
from bob61 import big_jar
from bob62 import confetti
from bob64 import rays_bg
import bob69 as P
from bob69 import tb, TB, WT, fit, tw, label, fx_text, talking, bubble, laugh_fx, LAB, SCR, POST

try:
    from vo70_segments import SEGS
except Exception:
    SEGS = [(i * 5.0, i * 5.0 + 4.8) for i in range(17)]

NS = len(SEGS)
PADS = [0.55] * (NS - 1) + [1.8]
VO_DELAY = 0.05
ST = [0.0]
for (a, b), pd in zip(SEGS, PADS):
    ST.append(round(ST[-1] + (b - a) + pd, 2))
DUR = ST[-1]


def F(i, f):
    return VO_DELAY + f * (SEGS[i][1] - SEGS[i][0])


def V(i, v):
    return VO_DELAY + (v - SEGS[i][0])


def FA(i, f):
    return ST[i] + F(i, f)


def VA(i, v):
    return ST[i] + V(i, v)


def D(p):
    return lambda c: draw_bob(c, p)


NOTEC = rgb("FFD23F"); NOTE2 = rgb("FF9F1C")
GRUMP = rgb("7D9D5A"); GRUMP2 = rgb("56703B")
NIGHT = rgb("141A3F"); NIGHT2 = rgb("2B3270")
POL = rgb("2C3E7A")
ICE = (0.75, 0.9, 1.0)
PJ_COLS = [rgb("8FD3FF"), rgb("FFB3C7"), rgb("B8F2A6"), rgb("FFE08A"), rgb("C9A7FF"), rgb("FFC48A")]


# ------------------------------------------------------------------ Figuren-Extras
def head_tf(c, p):
    """Transformation wie draw_bob bis zum Kopf (Koordinaten: Kopfmitte = 0,0)."""
    s = p["s"]; rot = p["rot"]
    lift = abs(math.sin(rot)) * 150 * s if p["lift"] else 0
    xs = -math.sin(rot) * 330 * s
    c.translate(p["x"] + xs, p["y"] - lift); c.rotate(rot)
    c.scale(s * p["sx"] * (-1 if p["mirror"] else 1), s * p["sy"])
    c.translate(0, -240 + p["sit"] * 110)
    c.translate(p["head_dx"], -300 + p["head_dy"]); c.rotate(p["head_rot"])


def body_tf(c, p):
    s = p["s"]; rot = p["rot"]
    lift = abs(math.sin(rot)) * 150 * s if p["lift"] else 0
    xs = -math.sin(rot) * 330 * s
    c.translate(p["x"] + xs, p["y"] - lift); c.rotate(rot)
    c.scale(s * p["sx"] * (-1 if p["mirror"] else 1), s * p["sy"])
    c.translate(0, -240 + p["sit"] * 110)


def nightcap(c, p, col=BLUE):
    c.save(); head_tf(c, p)
    c.new_path(); c.move_to(-150, -70); c.curve_to(-120, -230, 60, -260, 150, -70); c.close_path()
    fill_out(c, col, 8)
    c.new_path(); c.move_to(-60, -200); c.curve_to(60, -300, 190, -240, 240, -110); c.line_to(130, -150); c.close_path()
    fill_out(c, col, 8)
    rrect(c, -165, -100, 330, 50, 24); fill_out(c, WHITE, 7)
    c.new_path(); c.arc(240, -100, 34, 0, 2 * math.pi); fill_out(c, WHITE, 6)
    c.restore()


def pj(c, p, col, cap=True):
    """Schlafanzug: Streifen über den Körper + Zipfelmütze."""
    draw_bob(c, p)
    c.save(); body_tf(c, p)
    rrect(c, -95, -130, 190, 260, 52); c.clip()
    for k in range(-3, 4):
        c.rectangle(-120 + k * 64, -140, 26, 290); c.set_source_rgba(1, 1, 1, 0.55); c.fill()
    c.restore()
    c.save(); body_tf(c, p)
    for k in range(3):
        c.new_path(); c.arc(0, -70 + k * 60, 11, 0, 2 * math.pi); fill_out(c, WHITE, 4)
    c.restore()
    if cap:
        nightcap(c, p, lerp_c(col, OUT, 0.25))


def police_gear(c, p, whistle=1.0, blow=0.0):
    c.save(); head_tf(c, p)
    rrect(c, -150, -175, 300, 70, 12); fill_out(c, POL, 8)
    c.new_path(); c.move_to(-165, -175); c.line_to(-120, -260); c.line_to(120, -260); c.line_to(165, -175); c.close_path(); fill_out(c, POL, 8)
    rrect(c, -150, -120, 300, 26, 8); fill_out(c, OUT, 4)
    star(c, 0, -205, 30, 0.0, GOLD)
    if whistle > 0.01:
        c.save(); c.translate(70, 75); c.rotate(-0.2)
        rrect(c, 0, -14, 90, 28, 10); fill_out(c, rgb("C9D3DD"), 5)
        c.new_path(); c.arc(95, 0, 26, 0, 2 * math.pi); fill_out(c, rgb("C9D3DD"), 5)
        c.restore()
        if blow > 0.01:
            for k in range(3):
                q = (p["t"] * 3 + k / 3) % 1
                line(c, [(200 + q * 120, 40 - 60 + k * 60), (240 + q * 140, 40 - 80 + k * 80)], 8, WHITE, blow * (1 - q))
    c.restore()


def earplugs(c, p):
    c.save(); head_tf(c, p)
    for sg in (-1, 1):
        c.new_path(); c.arc(sg * 165, 10, 26, 0, 2 * math.pi); fill_out(c, rgb("FFB347"), 5)
    c.restore()


def eye_bags(c, p, k=1.0):
    c.save(); head_tf(c, p)
    for ex in (-62, 62):
        c.new_path(); c.arc(ex, 40, 44, 0.3, math.pi - 0.3); c.set_source_rgba(0.45, 0.3, 0.55, 0.8 * k); c.set_line_width(10); c.stroke()
    c.restore()


def dance(p, t, k=1.0, style=0, sp=7.0, ph=0.0):
    """Tanz-Pose auf p anwenden (k = Stärke)."""
    a = t * sp + ph
    sn = math.sin(a); cs = math.cos(a)
    if style == 0:      # Arme hoch abwechselnd
        p["arm_l"] = lerp(p["arm_l"], -2.5 + 0.5 * sn, k); p["arm_r"] = lerp(p["arm_r"], 2.5 + 0.5 * sn, k)
        p["rot"] = p["rot"] + 0.08 * sn * k
    elif style == 1:    # Disco-Zeigen
        up = sn > 0
        p["arm_r"] = lerp(p["arm_r"], 2.8 if up else 0.6, k); p["arm_l"] = lerp(p["arm_l"], -0.6 if up else -2.8, k)
        p["rot"] = p["rot"] + 0.1 * (1 if up else -1) * k
    elif style == 2:    # Seitschritt / Cha-Cha
        p["x"] += 40 * math.sin(a * 0.5) * k
        p["leg_l"] = lerp(p["leg_l"], 0.5 * max(0, sn), k); p["leg_r"] = lerp(p["leg_r"], -0.5 * max(0, -sn), k)
        p["arm_l"] = lerp(p["arm_l"], -1.4 + 0.4 * cs, k); p["arm_r"] = lerp(p["arm_r"], 1.4 + 0.4 * cs, k)
        p["rot"] = p["rot"] + 0.06 * sn * k
    elif style == 3:    # Wackeln, Arme seitlich
        p["arm_l"] = lerp(p["arm_l"], -1.6 + 0.6 * sn, k); p["arm_r"] = lerp(p["arm_r"], 1.6 - 0.6 * sn, k)
        p["head_rot"] = p["head_rot"] + 0.15 * sn * k
        p["leg_l"] = lerp(p["leg_l"], 0.3 * sn, k); p["leg_r"] = lerp(p["leg_r"], 0.3 * sn, k)
    p["y"] -= abs(math.sin(a)) * 30 * k
    p["sy"] = p["sy"] * (1 + 0.04 * math.sin(2 * a) * k)
    return p


# ------------------------------------------------------------------ Tralala + schiefer Ton
def tralala(c, x, y, s, t, rot=0.0, dim=0.0, happy=False, mouth="smile", ma=1.0, look=(0, 0), yawn=0.0, blink=1.0,
            glow_k=1.0, squash=0.0, arms=True):
    """Leuchtende Achtelnote mit Gesicht. (x, y) = Mitte des Notenkopfs."""
    if s <= 0.01:
        return
    col = lerp_c(NOTEC, rgb("7A7A8A"), dim)
    if glow_k * (1 - dim * 0.8) > 0.01:
        glow(c, x, y - 60 * s, 300 * s, (1, 0.9, 0.4), 0.7 * glow_k * (1 - 0.8 * dim))
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s * (1 + 0.15 * squash), s * (1 - 0.15 * squash))
    # Hals + Fähnchen
    wv = 10 * math.sin(t * 6)
    line(c, [(72, -20), (72, -330)], 34, OUT); line(c, [(72, -20), (72, -330)], 20, col)
    c.new_path(); c.move_to(72, -330); c.curve_to(150, -300 + wv, 200, -230, 160, -140 + wv)
    c.curve_to(170, -210, 130, -250, 72, -260); c.close_path(); fill_out(c, lerp_c(col, NOTE2, 0.5), 8)
    # Ärmchen
    if arms:
        aw = math.sin(t * 8) * 0.5
        line(c, [(-70, 10), (-150, -40 - 50 * aw)], 14, OUT)
        line(c, [(90, 20), (170, -10 + 50 * aw)], 14, OUT)
    # Kopf
    c.new_path(); c.save(); c.rotate(-0.35); c.scale(1.25, 1.0); c.arc(0, 0, 80, 0, 2 * math.pi); c.restore()
    fill_out(c, col, 9)
    c.new_path(); c.save(); c.rotate(-0.35); c.translate(-30, -30); c.scale(1.2, 0.6); c.arc(0, 0, 22, 0, 2 * math.pi); c.restore()
    c.set_source_rgba(1, 1, 1, 0.6 * (1 - dim)); c.fill()
    # Gesicht
    bl = blink * (1 - yawn * 0.9)
    for ex in (-34, 22):
        if happy or bl < 0.25:
            c.new_path(); c.arc(ex, -8, 14, math.pi * 1.1, math.pi * 1.9); c.set_source_rgb(*OUT); c.set_line_width(7); c.stroke()
        else:
            c.save(); c.translate(ex, -8); c.scale(1, max(0.1, bl))
            c.new_path(); c.arc(0, 0, 15, 0, 2 * math.pi); fill_out(c, WHITE, 4)
            c.new_path(); c.arc(6 * look[0], 5 * look[1], 8, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
            c.restore()
    if yawn > 0.05:
        c.new_path(); c.save(); c.translate(-6, 34); c.scale(1, 1.3 * yawn); c.arc(0, 0, 20, 0, 2 * math.pi); c.restore(); fill_out(c, rgb("7A2A2A"), 5)
    elif mouth == "o":
        c.new_path(); c.arc(-6, 32, 12 * ma, 0, 2 * math.pi); fill_out(c, rgb("7A2A2A"), 5)
    elif mouth == "frown":
        c.new_path(); c.arc(-6, 48, 18, math.pi * 1.15, math.pi * 1.85); c.set_source_rgb(*OUT); c.set_line_width(7); c.stroke()
    else:
        c.new_path(); c.arc(-6, 22, 22 * ma, 0.2, math.pi - 0.2); c.set_source_rgb(*OUT); c.set_line_width(7); c.stroke()
    for sg in (-1, 1):
        c.new_path(); c.arc(-6 + sg * 50, 18, 11, 0, 2 * math.pi); c.set_source_rgba(1, 0.45, 0.5, 0.6 * (1 - dim)); c.fill()
    c.restore()


def grumpy_note(c, x, y, s, t, rot=0.0, climb=1.0):
    """Grummeliger, schiefer Ton: grau-grün, krummer Hals, böse Brauen."""
    if s <= 0.01:
        return
    c.save(); c.translate(x, y); c.rotate(rot + 0.25 + 0.06 * math.sin(t * 13)); c.scale(s, s)
    pts = [(72, -20), (95, -110), (55, -200), (90, -290), (70, -340)]
    line(c, pts, 34, OUT); line(c, pts, 20, GRUMP)
    c.new_path(); c.move_to(70, -340); c.line_to(170, -300); c.line_to(120, -260); c.line_to(180, -200); c.line_to(80, -240); c.close_path()
    fill_out(c, GRUMP2, 8)
    c.new_path(); c.save(); c.rotate(-0.2); c.scale(1.3, 0.95); c.arc(0, 0, 80, 0, 2 * math.pi); c.restore()
    fill_out(c, GRUMP, 9)
    for ex, sg in ((-34, 1), (26, -1)):
        c.new_path(); c.arc(ex, -2, 13, 0, 2 * math.pi); fill_out(c, rgb("FFF3A0"), 4)
        c.new_path(); c.arc(ex, 0, 6, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
        line(c, [(ex - 20, -30 - sg * 8), (ex + 20, -30 + sg * 8)], 9)
    line(c, [(-40, 44), (-20, 34), (0, 46), (20, 34), (36, 44)], 7)
    # Stinke-/Grummel-Wölkchen
    for k in range(3):
        q = (t * 0.9 + k / 3) % 1
        c.new_path(); c.arc(-120 - 40 * q + k * 20, -120 - 160 * q, 16 + 14 * q, 0, 2 * math.pi); c.set_source_rgba(0.45, 0.55, 0.35, 0.6 * (1 - q)); c.fill()
    c.restore()


def notes_fx(c, x, y, t, a=1.0, n=3, spread=1.0, col=YEL, size=1.0, seed=0):
    """Kleine Noten steigen auf."""
    if a <= 0.01:
        return
    r = random.Random(seed)
    for k in range(n):
        q = (t * 0.7 + k / n + r.random() * 0.2) % 1
        xx = x + (r.uniform(-60, 60) + 80 * math.sin(t * 2 + k * 2)) * spread
        yy = y - q * 260 * spread
        s = size * (0.7 + 0.5 * q)
        aa = a * (1 - q) * min(1, q * 5)
        c.save(); c.translate(xx, yy); c.scale(s, s)
        c.new_path(); c.save(); c.rotate(-0.35); c.scale(1.3, 1); c.arc(0, 0, 16, 0, 2 * math.pi); c.restore()
        c.set_source_rgba(*col, aa); c.fill_preserve(); c.set_source_rgba(*OUT, aa); c.set_line_width(4); c.stroke()
        line(c, [(16, -4), (16, -60)], 6, OUT, aa)
        line(c, [(16, -60), (36, -44)], 6, OUT, aa)
        c.restore()


def radio70(c, x, y, s, t, crackle=0.0, face_col=rgb("C8743A"), on=1.0):
    """Altes Röhrenradio, (x, y) = Boden-Mitte."""
    c.save(); c.translate(x + crackle * 6 * math.sin(t * 50), y); c.scale(s, s)
    sq = 1 + 0.03 * math.sin(t * 16) * on
    c.scale(sq, 1 / sq)
    # Antenne
    line(c, [(90, -300), (170, -430 + 8 * math.sin(t * 5))], 9, GREY)
    c.new_path(); c.arc(170, -430 + 8 * math.sin(t * 5), 13, 0, 2 * math.pi); fill_out(c, RED, 4)
    # Gehäuse mit Rundbogen
    c.new_path(); c.move_to(-200, 0); c.line_to(-200, -180); c.curve_to(-200, -330, 200, -330, 200, -180); c.line_to(200, 0); c.close_path()
    fill_out(c, face_col, 9)
    c.new_path(); c.move_to(-160, -40); c.line_to(-160, -170); c.curve_to(-160, -275, 160, -275, 160, -170); c.line_to(160, -40); c.close_path()
    fill_out(c, rgb("F3D9A4"), 6)
    for k in range(-5, 6):
        line(c, [(k * 26, -240 + abs(k) * 6), (k * 26, -60)], 6, rgb("B5865A"))
    rrect(c, -150, -40, 300, 34, 8); fill_out(c, rgb("FFF6D6"), 5)
    nx = -120 + 240 * (0.5 + 0.5 * math.sin(t * 0.8))
    line(c, [(nx, -38), (nx, -8)], 5, RED)
    for kx in (-110, 110):
        c.new_path(); c.arc(kx, 20, 24, 0, 2 * math.pi); fill_out(c, rgb("6B4226"), 5)
    rrect(c, -190, 0, 380, 30, 8); fill_out(c, rgb("6B4226"), 6)
    c.restore()
    if crackle > 0.01:
        r = random.Random(int(t * 12))
        for k in range(4):
            ang = r.uniform(-2.8, -0.3); L = r.uniform(80, 170) * s
            x0 = x + math.cos(ang) * 200 * s; y0 = y - 180 * s + math.sin(ang) * 160 * s
            pts = [(x0, y0)]
            for j in range(4):
                pts.append((x0 + math.cos(ang) * L * (j + 1) / 4 + r.uniform(-18, 18) * s, y0 + math.sin(ang) * L * (j + 1) / 4 + r.uniform(-18, 18) * s))
            line(c, pts, 9 * s / 0.6, rgb("7FE0FF"), crackle)
            line(c, pts, 4 * s / 0.6, WHITE, crackle)


def zap_ring(c, x, y, k, col=YEL, R=220):
    if 0 < k < 1:
        c.new_path(); c.arc(x, y, R * eo(k), 0, 2 * math.pi); c.set_source_rgba(*col, 1 - k); c.set_line_width(14 * (1 - k) + 2); c.stroke()


# ------------------------------------------------------------------ Schauplätze
def night_street(c, t, off=0.0, night=1.0, lights_out=0.0, road=True):
    top = lerp_c(rgb("7FD0FF"), NIGHT, night); bot = lerp_c(rgb("E9F8FF"), NIGHT2, night)
    c.rectangle(-4000, -4000, 10000, 10000); c.set_source_rgb(*top); c.fill()
    sky(c, top, bot)
    if night > 0.3:
        r = random.Random(11)
        for k in range(70):
            sx = r.uniform(-1500, 3000) - off * 0.05; sy = r.uniform(-400, FLOOR - 900)
            a = night * (0.5 + 0.5 * math.sin(t * 3 + k))
            c.new_path(); c.arc(sx, sy, r.uniform(2, 5), 0, 2 * math.pi); c.set_source_rgba(1, 1, 0.9, a); c.fill()
        mx = 880 - off * 0.08
        glow(c, mx, 230, 260, (1, 1, 0.8), 0.4 * night)
        c.new_path(); c.arc(mx, 230, 95, 0, 2 * math.pi); fill_out(c, rgb("FFF4C2"), 6)
        c.new_path(); c.arc(mx - 30, 210, 18, 0, 2 * math.pi); c.set_source_rgba(0.85, 0.8, 0.6, 0.8); c.fill()
    cols = [rgb("8E6BBF"), rgb("4F7CAC"), rgb("C46A6A"), rgb("5E9C8F"), rgb("B58A4C"), rgb("7A6FA8")]
    for k in range(-8, 16):
        hx = k * 330 - off
        h_ = 560 + (k * 137 % 5) * 70
        col = lerp_c(cols[k % 6], rgb("20244A"), 0.45 * night)
        rrect(c, hx - 150, FLOOR - 260 - h_, 300, h_ + 20, 0); fill_out(c, col, 7)
        c.new_path(); c.move_to(hx - 175, FLOOR - 260 - h_); c.line_to(hx, FLOOR - 400 - h_); c.line_to(hx + 175, FLOOR - 260 - h_); c.close_path()
        fill_out(c, lerp_c(rgb("8A3A3A"), rgb("301830"), 0.5 * night), 7)
        for j in range(int(h_ / 180)):
            for ii in (-1, 1):
                wid = (k * 7 + j * 3 + ii) % 5
                on_ = night > 0.3 and wid != 0 and lights_out < (wid / 5.0 + 0.1)
                wc = rgb("FFE9A0") if on_ else lerp_c(rgb("BFE3FF"), rgb("2A2F5B"), night)
                rrect(c, hx + ii * 70 - 40, FLOOR - 200 - h_ + 60 + j * 180, 80, 100, 8); fill_out(c, wc, 5)
    # Gehweg + Straße
    c.rectangle(-4000, FLOOR - 260, 10000, 180); c.set_source_rgb(*lerp_c(rgb("C9CED8"), rgb("4A4F72"), night)); c.fill()
    for k in range(-20, 40):
        line(c, [(k * 160 - off % 160, FLOOR - 260), (k * 160 - off % 160, FLOOR - 80)], 4, lerp_c(rgb("A8AEBC"), rgb("363A5C"), night))
    line(c, [(-4000, FLOOR - 260), (6000, FLOOR - 260)], 6)
    c.rectangle(-4000, FLOOR - 80, 10000, 4000); c.set_source_rgb(*lerp_c(rgb("6E7382"), rgb("2A2D48"), night)); c.fill()
    line(c, [(-4000, FLOOR - 80), (6000, FLOOR - 80)], 8)
    if road:
        for k in range(-20, 40):
            xx = k * 260 - off % 260
            rrect(c, xx, FLOOR + 240, 140, 24, 8); c.set_source_rgba(1, 1, 0.8, 0.7); c.fill()


def street_lamp(c, x, base, t, wob=0.0, on=1.0, face=True, s=1.0):
    c.save(); c.translate(x, base); c.rotate(wob); c.scale(s, s)
    if on > 0.01:
        g = cairo.RadialGradient(0, -760, 10, 0, -760, 420)
        g.add_color_stop_rgba(0, 1, 0.92, 0.6, 0.6 * on); g.add_color_stop_rgba(1, 1, 0.9, 0.5, 0)
        c.set_source(g); c.arc(0, -760, 420, 0, 2 * math.pi); c.fill()
    rrect(c, -40, -40, 80, 40, 10); fill_out(c, rgb("2F3452"), 6)
    line(c, [(0, -30), (0, -700)], 30, OUT); line(c, [(0, -30), (0, -700)], 18, rgb("3C4270"))
    c.new_path(); c.move_to(-70, -700); c.line_to(70, -700); c.line_to(50, -820); c.line_to(-50, -820); c.close_path()
    fill_out(c, lerp_c(rgb("8A8FA8"), rgb("FFF1B0"), on), 7)
    c.new_path(); c.move_to(-90, -820); c.line_to(90, -820); c.line_to(0, -880); c.close_path(); fill_out(c, rgb("2F3452"), 7)
    if face:
        for ex in (-22, 22):
            c.new_path(); c.arc(ex, -770, 9, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
        c.new_path(); c.arc(0, -748, 16, 0.2, math.pi - 0.2); c.set_source_rgb(*OUT); c.set_line_width(5); c.stroke()
    c.restore()


def mailbox(c, x, base, s=1.0, wob=0.0, hop=0.0, t=0.0):
    c.save(); c.translate(x, base - hop); c.rotate(wob); c.scale(s, s)
    line(c, [(0, 0), (0, -220)], 24, OUT); line(c, [(0, 0), (0, -220)], 12, GREY)
    rrect(c, -110, -420, 220, 220, 50); fill_out(c, YEL, 8)
    rrect(c, -70, -370, 140, 24, 8); fill_out(c, OUT, 3)
    for ex in (-35, 35):
        c.new_path(); c.arc(ex, -300, 16, 0, 2 * math.pi); fill_out(c, WHITE, 4)
        c.new_path(); c.arc(ex + 4, -298, 7, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
    c.new_path(); c.arc(0, -260, 22, 0.2, math.pi - 0.2); c.set_source_rgb(*OUT); c.set_line_width(6); c.stroke()
    c.restore()


def bench70(c, x, base, s=1.0, hop=0.0, wob=0.0):
    c.save(); c.translate(x, base - hop); c.rotate(wob); c.scale(s, s)
    for sg in (-1, 1):
        line(c, [(sg * 140, 0), (sg * 140, -130)], 20, OUT)
    rrect(c, -200, -150, 400, 34, 8); fill_out(c, WOOD, 6)
    for k in range(2):
        rrect(c, -200, -260 + k * 50, 400, 30, 8); fill_out(c, WOOD, 6)
    for ex in (-50, 50):
        c.new_path(); c.arc(ex, -205, 12, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
    c.restore()


def crossing(c, t, amp_on=0):
    night_street(c, t, off=200, night=1.0, road=False)
    # Zebrastreifen in Perspektive
    for k in range(7):
        x0 = 120 + k * 135
        c.new_path(); c.move_to(x0, FLOOR - 60); c.line_to(x0 + 80, FLOOR - 60); c.line_to(x0 + 80 + (x0 - 540) * 0.5, H + 400); c.line_to(x0 + (x0 - 540) * 0.5, H + 400)
        c.close_path(); c.set_source_rgba(1, 1, 1, 0.85); c.fill()


def podium(c, x, base, s=1.0):
    c.save(); c.translate(x, base); c.scale(s, s)
    c.new_path(); c.move_to(-150, 0); c.line_to(150, 0); c.line_to(120, -120); c.line_to(-120, -120); c.close_path()
    fill_out(c, WHITE, 8)
    for k in range(3):
        c.new_path(); c.move_to(-140 + k * 100, 0); c.line_to(-90 + k * 100, 0); c.line_to(-70 + k * 100, -120); c.line_to(-115 + k * 100, -120); c.close_path()
        c.set_source_rgb(*RED); c.fill()
    c.restore()


def string_lights(c, t, y0=560, x0=-300, x1=1400, sag=120, dim=0.0):
    n = 18
    pts = []
    for k in range(n + 1):
        q = k / n
        pts.append((lerp(x0, x1, q), y0 + sag * 4 * q * (1 - q)))
    line(c, pts, 5, OUT)
    for k, (px, py) in enumerate(pts[1:-1]):
        col = [YEL, PINK, rgb("7FE0FF"), rgb("7CF29A"), rgb("FFB38A")][k % 5]
        on_ = 0.6 + 0.4 * math.sin(t * 5 + k)
        col2 = lerp_c(col, rgb("555566"), dim)
        if dim < 0.8:
            glow(c, px, py + 24, 50, col2, 0.5 * on_ * (1 - dim))
        c.new_path(); c.arc(px, py + 24, 16, 0, 2 * math.pi); fill_out(c, col2, 4)


def market_night(c, t, dark=0.85, lights=1.0, dim=0.0):
    plaza_bg(c, t, dark)
    string_lights(c, t, 520, -400, 1500, 140, dim)
    string_lights(c, t, 680, -300, 1400, 110, dim)


def desat(c, k, col=(0.55, 0.6, 0.7)):
    if k > 0.01:
        c.save(); c.identity_matrix()
        c.set_operator(cairo.OPERATOR_HSL_SATURATION)
        c.set_source_rgba(0.5, 0.5, 0.5, k * 0.85); c.paint()
        c.set_operator(cairo.OPERATOR_OVER)
        c.set_source_rgba(*col, 0.18 * k); c.paint()
        c.restore()


def ice_glitter(c, t, k, seed=4):
    if k <= 0.01:
        return
    r = random.Random(seed)
    for j in range(26):
        x = r.uniform(40, W - 40); y = r.uniform(600, 1650)
        tw_ = 0.5 + 0.5 * math.sin(t * 6 + j)
        sparkle(c, x, y, 18 * tw_ * k + 2, k * tw_)


def crack_lines(c, x, y, s, k):
    if k <= 0.01:
        return
    r = random.Random(3)
    for j in range(7):
        ang = r.uniform(0, 2 * math.pi); L = r.uniform(60, 180) * k
        pts = [(x, y)]
        for q in range(1, 4):
            pts.append((x + math.cos(ang) * L * q / 3 * s + r.uniform(-15, 15) * s, y + math.sin(ang) * L * q / 3 * s + r.uniform(-15, 15) * s))
        line(c, pts, 6 * s, WHITE, 0.95)


def people_row(u, t, y, s, freeze=None, k=1.0, seed=0, n=6, x0=40, dx=200, pj_=True):
    """Hintere Reihe tanzender Leute (Liste von (p, col))."""
    r = random.Random(seed)
    out = []
    for j in range(n):
        col = PJ_COLS[(j + seed) % 6]
        tt = t if freeze is None else min(t, freeze)
        p = bob(x=x0 + j * dx + r.uniform(-20, 20), y=y, s=s, t=tt, body=col, mirror=j % 2 == 1, look=(0.3 * (1 if j % 2 else -1), -0.4),
                mouth="grin" if k > 0.5 else "line", happy=k > 0.5 and (tt * 2 + j) % 3 < 1.2)
        dance(p, tt, k, j % 4, 6 + j * 0.4, j * 1.3)
        out.append((p, col))
    return out


def draw_people(w, row, pj_=True):
    for p, col in row:
        if pj_:
            w.append(lambda c, p=p, col=col: pj(c, p, col))
        else:
            w.append(D(p))


# ------------------------------------------------------------------ Texte
CAPTIONS_RAW = [
    "Dein *Lieblingslied* klettert aus dem *Radio?!*",
    "*Mitternacht* – das Radio *knistert* …",
    "Das ist *Tralala!*",
    "Überall, wo sie *landet,* wird *getanzt!*",
    "*Laternen,* *Mülltonnen* und *Katzen* tanzen!",
    "Sogar der *Polizist:* *Cha-Cha-Cha!*",
    "Die *ganze Stadt* im *Schlafanzug!*",
    "Am Morgen: *keiner* kann *aufhören!*",
    "*Kevin* mit einem *Riesen-Glas!*",
    "*„Dann tanzt die Stadt für MICH.“*",
    "*KLONK!* Alle *erstarren!*",
    "Die Stadt ist *still.* *Ganz still.*",
    "Bob hat eine *Idee* – er *summt!*",
    "*Alle* singen – das *Glas zerspringt!*",
    "Alle tanzen *nach Hause* …",
    "Kevins *Radio* knistert – ein *schiefer Ton!*",
    "",
]
CAPTIONS = [(ST[i], ST[i + 1], txt) for i, txt in enumerate(CAPTIONS_RAW) if txt]
IMPACTS = []


def impact(u, t0, s=1.0):
    if t0 < u < t0 + 0.6:
        IMPACTS.append((0, 0))  # Platzhalter, Kamera-Shake über B.IMPACTS
    return None


SHAKES = []   # (abs time, strength) – wird unten aus V-Zeiten gebaut


# ------------------------------------------------------------------ Szenen
def S0(t, u, d):
    """Hook: Radio spuckt Tralala aus, Bob + Lena tanzen."""
    w, ui = [], []
    w.append(lambda c: rays_bg(c, t, rgb("3C2A8C"), rgb("5A3FC0")))
    kl = V(0, 2.96); ta = V(0, 4.96)
    w.append(lambda c: radio70(c, 540, FLOOR + 120, 1.15, t, crackle=prog(u, kl - 0.8, kl) * (1 - prog(u, kl, kl + 0.3))))
    q = prog(u, kl, kl + 0.7)
    nx = lerp(540, 560, q); ny = lerp(FLOOR - 200, 900, eo(q)) - 180 * math.sin(q * math.pi)
    if u > kl - 0.05:
        w.append(lambda c: tralala(c, nx + 20 * math.sin(t * 5) * (q >= 1), ny + 14 * math.sin(t * 9) * (q >= 1), 0.85 * pop_in(u, kl, 0.25), t,
                                   rot=0.2 * math.sin(t * 6), happy=True, mouth="o"))
        w.append(lambda c: notes_fx(c, nx, ny - 100, t, 1.0 * (u > kl + 0.5), 5, 1.4, YEL, 1.3, 1))
        w.append(lambda c: zap_ring(c, 540, FLOOR - 250, prog(u, kl, kl + 0.5)))
    dk = prog(u, ta - 0.4, ta)
    p = bob(x=230, y=FLOOR + 160, s=0.55, t=t, look=(0.8, -0.8), mouth="o" if u < ta else "grin", es=1.2, brow_up=20 * (u > kl))
    dance(p, t, dk, 0, 8)
    lp_ = lena(x=860, y=FLOOR + 160, s=0.52, t=t, mirror=True, look=(-0.8, -0.8), mouth="o" if u < ta else "grin")
    dance(lp_, t, dk, 1, 8, 1.0)
    w.append(D(p)); w.append(D(lp_))
    fx_text(u, kl, t, "TRALALA!", YEL, 150, 1560, 1.6)
    fx_text(u, ta, t, "TANZ!", rgb("FF7AD9"), 170, 1560, 1.4)
    label(u, t, F(0, 0.35), "WAS WÄRE, WENN…", "…DEIN LIED DIE STADT TANZEN LÄSST?!", YEL, b_size=70)
    return dict(world=w, ui=ui, cam=dict(z=1.0 + 0.06 * prog(u, kl, d), fx=540, fy=1010))


def nightstand70(c, x):
    rrect(c, x - 130, FLOOR - 250, 260, 250, 12); fill_out(c, WOOD, 7)
    rrect(c, x - 110, FLOOR - 200, 220, 70, 8); fill_out(c, WOOD2, 5)
    c.new_path(); c.arc(x, FLOOR - 165, 10, 0, 2 * math.pi); fill_out(c, GOLD, 3)


def S1(t, u, d):
    """Mitternacht: Radio knistert, eine leuchtende Note hüpft heraus."""
    w, ui = [], []
    mi = V(1, 6.5); kn = V(1, 7.04); hu = V(1, 9.57); mu = V(1, 11.32)
    w.append(lambda c: bedroom(c, t, night=1.0))
    w.append(lambda c: nightstand70(c, 820))
    cr = prog(u, kn - 0.1, kn + 0.2) * (1 - prog(u, hu, hu + 0.3))
    w.append(lambda c: radio70(c, 820, FLOOR - 250, 0.55, t, crackle=cr, on=0.3 + 0.7 * (u > hu)))
    awake = u > kn + 0.3
    p = bob(x=340, y=FLOOR - 240, s=0.6, t=t, sit=1.0, look=(1, -0.2) if awake else (0, 0), mouth="o" if u > hu else "line",
            ma=1.0 + 0.5 * (u > hu), blink=1.0 if awake else 0.1, es=1.0 + 0.4 * (u > hu), brow_up=30 * (u > hu),
            arm_l=-0.5, arm_r=0.5 + 0.8 * prog(u, hu + 0.3, hu + 0.7))
    w.append(lambda c: bed(c, 360))
    w.append(D(p))
    w.append(lambda c: blanket(c, 360))
    if not awake:
        ui.append(lambda c: [text_out(c, "z", 520 + k * 40, 980 - k * 60 - ((t * 0.8) % 1) * 30, 50 + k * 10, WHITE, 0.8, sw=6) for k in range(3)])
    # Uhr 00:00
    ui.append(lambda c: (rrect(c, 700, 760, 240, 100, 16), fill_out(c, rgb("1B1B2E"), 6),
                         text_out(c, "00:00", 820, 832, 62, RED if (t * 2) % 1 < 0.6 else rgb("7A2A2A"), sw=0)))
    if u > hu - 0.05:
        q = prog(u, hu, hu + 0.6)
        ny = lerp(FLOOR - 430, FLOOR - 640, math.sin(q * math.pi)) if q < 1 else FLOOR - 560 - 40 * abs(math.sin(t * 6))
        nx = lerp(820, 800, q)
        w.append(lambda c: tralala(c, nx, ny, 0.5 * pop_in(u, hu, 0.2), t, rot=0.15 * math.sin(t * 7), happy=u > mu, mouth="o" if u < mu else "smile"))
        w.append(lambda c: zap_ring(c, 820, FLOOR - 450, prog(u, hu, hu + 0.5), YEL, 200))
    fx_text(u, kn, t, "KNISTER!", rgb("7FE0FF"), 140, 1560, 1.5)
    fx_text(u, hu, t, "HÜPF!", YEL, 160, 1560, 1.3)
    label(u, t, hu - 0.1, "UM MITTERNACHT…", "EINE LEUCHTENDE NOTE!", YEL, b_size=110)
    zq = eio(prog(u, hu - 0.3, hu + 0.8))
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.95, 1.1, zq), fx=lerp(520, 640, zq), fy=lerp(1040, 1000, zq)))


def S2(t, u, d):
    """Tralala kichert und tanzt wild über die Bettdecke."""
    w, ui = [], []
    he = V(2, 13.32); ki = V(2, 14.56); ta = V(2, 15.2)
    w.append(lambda c: bedroom(c, t, night=1.0))
    w.append(lambda c: nightstand70(c, 820))
    w.append(lambda c: radio70(c, 820, FLOOR - 250, 0.55, t, on=1.0))
    lau = u > V(2, 12.56)
    p = bob(x=340, y=FLOOR - 240, s=0.6, t=t, sit=1.0, look=(0.6, -0.2), mouth="grin" if lau else "o", ma=1.2 + 0.3 * abs(math.sin(t * 9)) * lau,
            happy=u > ki, arm_l=-0.5 - 1.6 * (u > ta) * abs(math.sin(t * 5)), arm_r=0.5 + 1.6 * (u > ta) * abs(math.sin(t * 5 + 1)),
            head_dy=-8 * abs(math.sin(t * 9)) * lau)
    w.append(lambda c: bed(c, 360))
    w.append(D(p))
    w.append(lambda c: blanket(c, 360))
    # Tralala hüpft über die Decke
    if u < ta:
        nx = lerp(700, 560, prog(u, 0, ta)); ny = FLOOR - 470 - 30 * abs(math.sin(t * 5))
        rot = 0.2 * math.sin(t * 10) * (u > ki)
    else:
        q = (u - ta) * 0.9
        nx = 420 + 200 * math.sin(q * 2.5); ny = FLOOR - 470 - 160 * abs(math.sin(q * 5))
        rot = 0.5 * math.sin(q * 5)
    sq = max(0, 1 - abs(math.sin(((u - ta) * 0.9) * 5)) * 4) if u > ta else 0
    w.append(lambda c: tralala(c, nx, ny, 0.55, t, rot=rot, happy=u > ki, mouth="o" if he < u < ki else "smile", ma=1.2, squash=sq))
    w.append(lambda c: notes_fx(c, nx, ny - 120, t, 1.0, 4, 1.2, YEL, 1.0, 3))
    bubble(ui, u, he - 0.1, ki + 0.6, 640, 820, ["Ich bin", "TRALALA!"], tail=(0.2, 1), size=60)
    if u > ki:
        ui.append(lambda c: laugh_fx(c, nx, ny - 200, t, 1.0, "HIHI"))
    fx_text(u, ta, t, "WILD!", rgb("FF7AD9"), 160, 1560, 1.5)
    label(u, t, he - 0.2, "SIE HEISST…", "TRALALA!", YEL, b_size=150)
    return dict(world=w, ui=ui, cam=dict(z=1.05, fx=lerp(560, 480, prog(u, ta, d)), fy=1000))


def S3(t, u, d):
    """Tralala springt aus dem Fenster – überall, wo sie landet, beginnt alles zu tanzen."""
    w, ui = [], []
    sp = V(3, 17.52); fe = V(3, 18.32); la = V(3, 20.08); ta = V(3, 21.56)
    off = lerp(0, 700, eio(prog(u, fe, d)))
    w.append(lambda c: night_street(c, t, off))
    # Bobs Haus-Fenster links (Wand im Vordergrund)
    def wall(c):
        rrect(c, -600 - off, 200, 700, FLOOR - 250, 0); fill_out(c, rgb("C46A6A"), 8)
        rrect(c, -180 - off, 640, 240, 280, 10); fill_out(c, rgb("FFE9A0"), 8)
        line(c, [(-60 - off, 640), (-60 - off, 920)], 6); line(c, [(-180 - off, 780), (60 - off, 780)], 6)
        pp = bob(x=-60 - off, y=1130, s=0.35, t=t, look=(1, 0.3), mouth="o")
        c.save(); rrect(c, -180 - off, 640, 240, 280, 10); c.clip(); draw_bob(c, pp); c.restore()
    w.append(wall)
    # Dinge, die tanzen
    bx, mx_, px = 620, 1050, 1420
    hops = [(la, bx), (la + 0.7, mx_), (ta - 0.2, px)]
    def act(i):
        return prog(u, hops[i][0], hops[i][0] + 0.2)
    w.append(lambda c: bench70(c, bx, FLOOR - 120, 1.0, hop=60 * abs(math.sin(t * 8)) * act(0), wob=0.12 * math.sin(t * 8) * act(0)))
    w.append(lambda c: mailbox(c, mx_, FLOOR - 120, 1.0, wob=0.2 * math.sin(t * 7) * act(1), hop=40 * abs(math.sin(t * 7)) * act(1)))
    def pot(c):
        a_ = act(2)
        c.save(); c.translate(px, FLOOR - 120 - 40 * abs(math.sin(t * 9)) * a_); c.rotate(0.25 * math.sin(t * 9) * a_)
        c.new_path(); c.move_to(-80, 0); c.line_to(80, 0); c.line_to(100, -150); c.line_to(-100, -150); c.close_path(); fill_out(c, rgb("D9774A"), 7)
        for k in range(5):
            ang = -math.pi / 2 + (k - 2) * 0.4 + 0.2 * math.sin(t * 6 + k) * a_
            line(c, [(0, -150), (math.cos(ang) * 160, -150 + math.sin(ang) * 160)], 12, rgb("3FAE55"))
            c.new_path(); c.arc(math.cos(ang) * 170, -150 + math.sin(ang) * 170, 26, 0, 2 * math.pi); fill_out(c, [PINK, YEL, rgb("7FE0FF")][k % 3], 5)
        c.restore()
    w.append(pot)
    # Flugbahn der Note: Fenster -> Bank -> Briefkasten -> Topf
    keys = [(sp, (-60 - 0, 760)), (la, (bx, FLOOR - 420)), (la + 0.7, (mx_, FLOOR - 600)), (ta - 0.2, (px, FLOOR - 420)), (d + 1, (px + 100, FLOOR - 600))]
    nx, ny = keys[0][1]
    for (t0, a), (t1, b) in zip(keys, keys[1:]):
        if t0 <= u < t1:
            q = prog(u, t0, t0 + min(0.6, t1 - t0))
            nx = lerp(a[0], b[0], q); ny = lerp(a[1], b[1], q) - 250 * math.sin(q * math.pi)
            break
        elif u >= t1:
            nx, ny = b
    if u < sp:
        nx, ny = -60, 760
    nx_ = nx - (off if u < la else 0) * 0  # Weltkoordinaten
    if u < sp:
        nx_ = -60 - off
    w.append(lambda c: tralala(c, nx_, ny, 0.45, t, rot=0.4 * math.sin(t * 8), happy=True, mouth="o"))
    for (t0, xx) in hops:
        w.append(lambda c, t0=t0, xx=xx: zap_ring(c, xx, FLOOR - 300, prog(u, t0, t0 + 0.5), YEL, 260))
    if u > la:
        ui.append(lambda c: notes_fx(c, bx, FLOOR - 450, t, 1.0, 3, 1.0, YEL, 1.0, 5))
    fx_text(u, sp, t, "SPRUNG!", YEL, 150, 780, 1.2)
    fx_text(u, ta, t, "ALLES TANZT!", rgb("FF7AD9"), 130, 780, 1.6)
    label(u, t, la - 0.2, "AUS DEM FENSTER…", "…UND ALLES TANZT!", rgb("7FE0FF"), b_size=120)
    return dict(world=w, ui=ui, cam=dict(z=0.85, fx=lerp(300, 1000, eio(prog(u, 0.2, d))), fy=lerp(1000, 1060, u / d)))


def S4(t, u, d):
    """Laternen wackeln, Mülltonnen trommeln, Katzen machen Breakdance."""
    w, ui = [], []
    lat = V(4, 22.4); mu = V(4, 24.1); tr = V(4, 25.2); ka = V(4, 26.2); br = V(4, 26.8)
    w.append(lambda c: night_street(c, t, 900))
    for k, x in enumerate((60, 420, 780)):
        w.append(lambda c, k=k, x=x: street_lamp(c, x, FLOOR - 100, t, wob=0.22 * math.sin(t * 6 + k * 1.5) * prog(u, lat - 0.3, lat + 0.3), s=0.9))
    # Mülltonnen
    beat = (t * 4) % 1
    for k, x in enumerate((1180, 1440)):
        lid = 0.6 * abs(math.sin(t * 8 + k * 1.5)) * prog(u, mu - 0.2, mu + 0.2)
        hop = 50 * abs(math.sin(t * 8 + k * 1.5)) * prog(u, mu - 0.2, mu + 0.2)
        w.append(lambda c, x=x, lid=lid, hop=hop: trash_can(c, x, FLOOR - 60 - hop, 1.0, lid, t))
    if u > tr:
        ui.append(lambda c: [text_out(c, txt, 1310 + 160 * math.sin(k * 2.1), 1000 - ((t * 1.2 + k / 2) % 1) * 160, 60, YEL, 1 - ((t * 1.2 + k / 2) % 1), sw=8)
                             for k, txt in enumerate(("BUMM!", "TSCHAK!"))])
    # Katzen Breakdance
    for k, x in enumerate((1720, 2280)):
        spin = (u - br) * 9 if u > br else 0
        upside = prog(u, br - 0.4, br)
        def cdraw(c, k=k, x=x, spin=spin, upside=upside):
            c.save(); c.translate(x, FLOOR - 60 - 200 * 0.7 * upside - (0 if upside < 1 else 0)); c.rotate(math.pi * upside + spin * (1 if k == 0 else -1))
            cat(c, 0, 200 * 0.7 * upside, 0.9, t, look=(0, 0), happy=u > ka)
            c.restore()
        w.append(cdraw)
    # Tralala dirigiert und fliegt mit
    tx = lerp(400, 1900, eio(prog(u, 0, d))); ty = 800 + 60 * math.sin(t * 3)
    w.append(lambda c: tralala(c, tx, ty, 0.42, t, rot=0.3 * math.sin(t * 5), happy=True))
    w.append(lambda c: notes_fx(c, tx, ty - 100, t, 1.0, 4, 1.4, YEL, 1.2, 7))
    fx_text(u, lat, t, "WACKEL!", YEL, 130, 780, 1.3, x=400)
    fx_text(u, br, t, "BREAKDANCE!", rgb("FF7AD9"), 120, 780, 1.6)
    label(u, t, mu - 0.2, "DIE LATERNEN…", "MÜLLTONNEN-SCHLAGZEUG!", YEL, b_size=100) if u < ka else label(u, t, 0, "", "KATZEN-BREAKDANCE!", rgb("FF7AD9"), b_size=110)
    # Kamera-Fahrt: Laternen -> Tonnen -> Katzen
    if u < mu:
        fx = 420
    elif u < ka:
        fx = lerp(420, 1310, eio(prog(u, mu - 0.2, mu + 0.6)))
    else:
        fx = lerp(1310, 2000, eio(prog(u, ka - 0.3, ka + 0.5)))
    return dict(world=w, ui=ui, cam=dict(z=0.82, fx=fx, fy=1040))


def S5(t, u, d):
    """Polizist auf der Kreuzung tanzt Cha-Cha-Cha mit der Trillerpfeife."""
    w, ui = [], []
    po = V(5, 28.32); kr = V(5, 29.2); au = V(5, 30.0); ta = V(5, 30.88); tr = V(5, 31.6); ch = V(5, 32.4)
    w.append(lambda c: crossing(c, t))
    amp = int(t * 2) % 3
    w.append(lambda c: ampel(c, 130, FLOOR - 560, 0.9, on=1))
    w.append(lambda c: street_lamp(c, 980, FLOOR - 100, t, wob=0.18 * math.sin(t * 6), s=0.9))
    w.append(lambda c: podium(c, 540, FLOOR + 60, 1.2))
    dk = prog(u, au - 0.4, au + 0.2)
    pp = bob(x=540, y=FLOOR - 80, s=0.62, t=t, body=POL, look=(0, -0.2), mouth="o" if u < au else "grin",
             es=1.0 + 0.4 * prog(u, po, po + 0.3) * (1 - dk), brow=0.6 if u < au else -0.2, arm_l=-0.4, arm_r=lerp(0.4, 2.6, prog(u, po - 0.2, po + 0.2)) if u < au else 0.4)
    if u > ch:
        # drei Cha-Schritte
        k3 = int(clamp((u - ch) / 0.32, 0, 2.99))
        pp["x"] += (-120, 0, 120)[k3] * 0.8; pp["rot"] = (-0.15, 0.0, 0.15)[k3]
        pp["arm_l"] = -2.4; pp["arm_r"] = 2.4; pp["leg_l"] = 0.5 * (k3 % 2); pp["leg_r"] = -0.5 * (k3 % 2 == 0)
    else:
        dance(pp, t, dk, 2, 8)
    w.append(lambda c: (draw_bob(c, pp), police_gear(c, pp, 1.0, prog(u, tr, tr + 0.2) * (1 - prog(u, ch, ch + 0.2)))))
    # Tralala auf der Ampel
    w.append(lambda c: tralala(c, 130, FLOOR - 980 - 30 * abs(math.sin(t * 5)), 0.38, t, rot=0.2 * math.sin(t * 6), happy=True))
    # Autofahrer hupen/tanzen: Scheinwerfer
    for sg in (-1, 1):
        w.append(lambda c, sg=sg: glow(c, 540 + sg * 700, FLOOR + 240, 200, (1, 1, 0.7), 0.5))
    if u > ch:
        for k, txt in enumerate(("CHA!", "CHA!", "CHA!")):
            fx_text(u, ch + k * 0.32, t, txt, [YEL, rgb("FF7AD9"), rgb("7FE0FF")][k], 150, 800 + k * 0, 0.9, x=300 + k * 240)
    fx_text(u, tr, t, "TRILLER!", WHITE, 130, 1560, 0.8)
    label(u, t, po - 0.2, "SOGAR DER…", "…POLIZIST TANZT!", rgb("7FE0FF"), b_size=130)
    zq = eio(prog(u, 0, po + 0.5))
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.8, 1.0, zq), fx=540, fy=lerp(1000, 980, zq)))


def S6(t, u, d):
    """Die ganze Stadt tanzt im Schlafanzug auf dem Marktplatz."""
    w, ui = [], []
    ba = V(6, 34.05); sc = V(6, 35.72); ma = V(6, 36.72)
    w.append(lambda c: market_night(c, t, 0.85))
    w.append(lambda c: glow(c, 540, 700, 600, (1, 0.9, 0.5), 0.35))
    w.append(lambda c: tralala(c, 540, 720 + 30 * math.sin(t * 3), 0.6, t, rot=0.2 * math.sin(t * 4), happy=True, mouth="o"))
    w.append(lambda c: notes_fx(c, 540, 620, t, 1.0, 6, 2.0, YEL, 1.4, 9))
    back = people_row(u, t, FLOOR - 70, 0.36, seed=2, n=7, x0=-40, dx=190)
    draw_people(w, back)
    front = []
    for k, (fn, x, col) in enumerate(((bob, 140, BLUE), (lena, 380, PINK), (tom, 640, rgb("FFE08A")), (mia, 900, rgb("B8F2A6")))):
        p = fn(x=x, y=FLOOR + 190, s=0.5, t=t, mirror=k % 2 == 1, look=(0.3, -0.6), mouth="grin", happy=(t * 2 + k) % 3 < 1.3)
        dance(p, t, 1.0, k % 4, 7 + k * 0.5, k)
        front.append((p, col))
    draw_people(w, front)
    fx_text(u, sc, t, "IM SCHLAFANZUG!", rgb("FFB3C7"), 110, 780, 1.6)
    label(u, t, ba, "BALD TANZT…", "…DIE GANZE STADT!", YEL, b_size=130)
    zq = eio(prog(u, 0, d))
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.78, 0.9, zq), fx=540, fy=lerp(1000, 1060, zq)))


def S7(t, u, d):
    """Morgen vor der Bäckerei: erschöpfte Bäcker, Oma Inge weint vor Müdigkeit."""
    w, ui = [], []
    mo = V(7, 37.96); au = V(7, 39.12); bae = V(7, 40.12); er = V(7, 40.56); om = V(7, 41.52); we = V(7, 42.2)
    w.append(lambda c: bakery_front(c, t, 0.0, 0.0))
    w.append(lambda c: (glow(c, 900, 420, 300, (1, 0.75, 0.4), 0.6), c.new_path(), c.arc(900, 420 - 40 * prog(u, 0, d), 90, 0, 2 * math.pi), fill_out(c, rgb("FFB347"), 6)))
    tt = t * 0.5   # müde, langsam
    bakers = []
    for k, x in enumerate((180, 900)):
        p = bob(x=x, y=FLOOR + 90, s=0.5, t=t, body=WHITE, mirror=k == 1, look=(0, 0.4), mouth="frown" if u > er else "line",
                blink=0.35 + 0.1 * math.sin(t * 2), brow=0.8)
        dance(p, tt, 0.8, 3, 5, k)
        bakers.append(p)
    for p in bakers:
        w.append(lambda c, p=p: (draw_bob(c, p), chef_hat(c, p), eye_bags(c, p)))
    op = oma(x=540, y=FLOOR + 160, s=0.5, t=t, look=(0, 0.2), mouth="frown", brow=0.9, blink=0.5, tears=prog(u, we - 0.3, we + 0.6), tt=u)
    dance(op, tt, 0.7, 2, 4)
    w.append(lambda c: (draw_oma(c, op), eye_bags(c, op)))
    # Tralala hüpft fröhlich weiter
    w.append(lambda c: tralala(c, 540 + 300 * math.sin(t * 1.5), 760 + 40 * abs(math.sin(t * 5)), 0.38, t, rot=0.3 * math.sin(t * 6), happy=True))
    if u > er:
        for p in bakers:
            hx, hy = head_pos(p)
            ui.append(lambda c, hx=hx, hy=hy: [c.new_path() or c.arc(hx + 110 + 10 * k, hy - 40 + ((t + k * 0.3) % 1) * 90, 10, 0, 2 * math.pi) or c.set_source_rgba(0.5, 0.8, 1, 0.9) or c.fill() for k in range(2)])
    fx_text(u, au, t, "HILFE! STOPP!", rgb("FF8A8A"), 120, 780, 1.6)
    fx_text(u, er, t, "GÄÄÄHN…", rgb("CFE8FF"), 140, 1560, 1.4)
    fx_text(u, we, t, "SCHLUCHZ!", rgb("7FE0FF"), 130, 1560, 1.4)
    label(u, t, au - 0.3, "AM MORGEN…", "KEINER KANN AUFHÖREN!", rgb("FF8A8A"), b_size=110)
    zq = eio(prog(u, om - 0.8, om + 0.4))
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.85, 1.05, zq), fx=540, fy=lerp(1020, 1100, zq)))


def S8(t, u, d):
    """Kevin taucht auf – mit Ohrstöpseln und einem Riesen-Glas."""
    w, ui = [], []
    ke = V(8, 44.64); ri = V(8, 46.0); gl = V(8, 46.56); tr = V(8, 47.08)
    w.append(lambda c: bakery_front(c, t, 0.0, 0.0))
    back = people_row(u, t * 0.6, FLOOR - 40, 0.36, seed=4, n=6, x0=40, dx=200)
    draw_people(w, back)
    kin = eo(prog(u, ke - 0.5, ke + 0.3))
    kp = kevin(x=lerp(1350, 760, kin), y=FLOOR + 170, s=0.6, t=t, mirror=True, look=(-0.8, -0.6), mouth="grin", ma=1.2, brow=-0.8,
               arm_l=-2.6, arm_r=2.6)
    if kin < 1:
        walk(kp, t, 14, 0.3); kp["arm_l"] = -2.6; kp["arm_r"] = 2.6
    w.append(lambda c: (draw_bob(c, kp), earplugs(c, kp)))
    jk = pop_in(u, ri - 0.3, 0.3)
    hx, hy = head_pos(kp)
    w.append(lambda c: glow(c, kp["x"], hy - 280, 300 * jk + 1, (0.85, 0.95, 1.0), 0.7 * jk))
    w.append(lambda c: big_jar(c, kp["x"], hy - 120, 0.75 * jk + 0.001, 0.05 * math.sin(t * 3), t, inside=0.0, lid=1.0, lid_off=0.0, sticker=False))
    # Tralala tanzt ahnungslos
    w.append(lambda c: tralala(c, 250, 1060 - 40 * abs(math.sin(t * 5)), 0.42, t, rot=0.3 * math.sin(t * 6), happy=u < tr, mouth="smile" if u < tr else "o",
                               look=(1, 0)))
    if u > tr:
        ui.append(lambda c: text_out(c, "!", 250, 870, 90 * pop_in(u, tr, 0.2), YEL, sw=10))
    fx_text(u, ke, t, "KEVIN!", rgb("7CF29A"), 150, 1560, 1.2)
    fx_text(u, gl, t, "RIESEN-GLAS!", GOLD, 120, 1560, 1.6)
    ui.append(lambda c: text_out(c, "Ohrstöpsel!", hx + 20, hy - 140, 40, rgb("FFB347"), pop_in(u, ke + 0.6, 0.2), sw=7)) if ke + 0.6 < u < gl else None
    label(u, t, ke - 0.2, "UND DANN…", "…KOMMT KEVIN!", rgb("7CF29A"), b_size=140)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.88, 0.95, u / d), fx=lerp(620, 600, u / d), fy=1060))


def S9(t, u, d):
    """Kevin flüstert: Wenn ich das Lied besitze, muss die Stadt für mich tanzen."""
    w, ui = [], []
    be = V(9, 49.32); mi = V(9, 51.17)
    w.append(lambda c: rays_bg(c, t * 0.3, rgb("14301C"), rgb("1F4A2A")))
    w.append(lambda c: glow(c, 540, 1100, 600, (0.5, 1.0, 0.5), 0.3))
    kp = kevin(x=560, y=FLOOR + 150, s=0.75, t=t, look=(-0.5, -0.2), mouth="grin" if not talking(u, 0.1, d - 0.4, t) else "o", brow=-1.0,
               arm_l=-0.5, arm_r=-0.3 + 0.2 * math.sin(t * 6), head_rot=0.05 * math.sin(t * 2))
    w.append(lambda c: (draw_bob(c, kp), earplugs(c, kp)))
    w.append(lambda c: big_jar(c, 900, FLOOR + 160, 0.7, 0.0, t, inside=0.0, lid=1.0, lid_off=0.0, sticker=False))
    # Tralala winzig im Hintergrund, spiegelt sich im Glas
    w.append(lambda c: tralala(c, 900, FLOOR - 60, 0.25, t, rot=0.3 * math.sin(t * 6), happy=True, glow_k=0.6))
    hx, hy = head_pos(kp)
    bubble(ui, u, 0.1, mi - 0.2, hx - 80, hy - 330, ["Wenn ich das Lied", "besitze …"], tail=(-0.2, 1), size=54)
    bubble(ui, u, mi - 0.2, d, hx - 80, hy - 330, ["… tanzt die Stadt", "für MICH!"], tail=(-0.2, 1), size=58)
    ui.append(lambda c: P.bill_rain(c, t, ST[9] + mi, 10, 3, 0.6) if hasattr(P, "bill_rain") else None)
    fx_text(u, 0.2, t, "PSSST…", rgb("CFE8FF"), 120, 1560, 1.4)
    fx_text(u, mi, t, "MUHAHA!", rgb("7CF29A"), 140, 1560, 1.5)
    label(u, t, be, "KEVIN FLÜSTERT…", "…DIE STADT GEHÖRT MIR!", rgb("7CF29A"), b_size=110)
    return dict(world=w, ui=ui, cam=dict(z=lerp(1.0, 1.15, eio(u / d)), fx=lerp(600, 560, u / d), fy=lerp(1060, 1020, u / d)))


JAR_X = 560


def frozen_crowd(u, t, freeze_abs, seed=6):
    return people_row(u, t, FLOOR - 60, 0.36, freeze=freeze_abs, seed=seed, n=7, x0=-40, dx=190)


def S10(t, u, d):
    """KLONK – Kevin stülpt das Glas über die Note, alle erstarren."""
    w, ui = [], []
    st_ = V(10, 52.56); gl = V(10, 53.12); no = V(10, 53.96); so = V(10, 54.52); er = V(10, 55.0)
    fr_abs = ST[10] + er
    w.append(lambda c: plaza_bg(c, t, 0.1))
    draw_people(w, frozen_crowd(u, t, fr_abs))
    gy = FLOOR + 170
    # Tralala tanzt vorne in der Mitte
    tx = JAR_X + 60 * math.sin(t * 3) * (u < no - 0.6)
    nk = 1.0
    ty = gy - 110 - 40 * abs(math.sin(t * 6)) * (u < no)
    if u > no:
        tx = JAR_X
    w.append(lambda c: tralala(c, tx, ty, 0.42, t, rot=0.25 * math.sin(t * 6) * (u < no), happy=u < no - 0.8, mouth="o" if u > gl else "smile", ma=1.3))
    # Kevin + Glas
    q = prog(u, st_ - 0.2, no)
    jx = lerp(900, JAR_X, eio(q))
    jy_top = lerp(gy - 900, gy - 0.75 * 440, ei(prog(u, no - 0.35, no))) if u > no - 0.35 else gy - 900 - 20 * math.sin(t * 4)
    kp = kevin(x=jx + 160, y=gy, s=0.6, t=t, mirror=True, look=(-0.6, 0.5), mouth="grin", ma=1.3, brow=-0.9,
               arm_l=-2.9 + 0.7 * prog(u, no - 0.35, no), arm_r=2.9 - 0.7 * prog(u, no - 0.35, no))
    if u < no - 0.35:
        walk(kp, t, 10, 0.2); kp["arm_l"] = -2.9; kp["arm_r"] = 2.9
    w.append(lambda c: (draw_bob(c, kp), earplugs(c, kp)))
    w.append(lambda c: big_jar(c, jx, jy_top, 0.75, math.pi, t, inside=0.0, lid=0.0, sticker=False))
    # Bob vorne links
    fk = u > er
    p = bob(x=170, y=FLOOR + 230, s=0.5, t=min(t, ST[10] + er), body=BLUE, look=(1, 0), mouth="o" if u > no else "grin", es=1.0 + 0.3 * (u > no))
    dance(p, min(t, ST[10] + er), 1.0, 1, 7)
    w.append(lambda c: pj(c, p, BLUE))
    if u > no:
        ui.append(lambda c: zap_ring(c, JAR_X, gy - 60, prog(u, no, no + 0.4), WHITE, 320))
    ik = prog(u, er - 0.1, er + 0.4)
    POST.append(lambda c: desat(c, 0.6 * ik))
    POST.append(lambda c: ice_glitter(c, t, ik))
    fx_text(u, no, t, "KLONK!", WHITE, 180, 780, 1.0)
    fx_text(u, er, t, "ERSTARRT!", rgb("BFE6FF"), 150, 1560, 1.8)
    label(u, t, no - 0.2, "KEVIN STÜLPT…", "…DAS GLAS DRÜBER!", rgb("7CF29A"), b_size=120)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.85, 0.95, eio(prog(u, 0, no))), fx=lerp(620, 560, prog(u, 0, no)), fy=lerp(1020, 1080, prog(u, 0, no))))


def S11(t, u, d):
    """Die Stadt ist still. Tralala leuchtet nur noch schwach hinter dem Glas."""
    w, ui = [], []
    still = V(11, 58.32); gs = V(11, 59.12); tr = V(11, 59.92); sw_ = V(11, 61.16)
    gy = FLOOR + 170
    w.append(lambda c: plaza_bg(c, t, 0.35))
    # alle stehen traurig still
    for j in range(7):
        col = PJ_COLS[(j + 6) % 6]
        pp = bob(x=-40 + j * 190, y=FLOOR - 60, s=0.36, t=t, body=col, mirror=j % 2 == 1, look=(0.2, 0.6), mouth="frown", brow=0.7, arm_l=-0.2, arm_r=0.2)
        w.append(lambda c, pp=pp, col=col: pj(c, pp, col))
    dimk = 0.4 + 0.5 * prog(u, tr, sw_ + 0.5)
    w.append(lambda c: tralala(c, JAR_X, gy - 110, 0.42, t, dim=dimk, mouth="frown", look=(0, 0.5), blink=0.6, glow_k=0.5, arms=True))
    w.append(lambda c: big_jar(c, JAR_X, gy - 0.75 * 440, 0.75, math.pi, t, inside=0.0, lid=0.0, sticker=False))
    # Kevin sitzt auf dem Glas? -> lehnt grinsend daneben
    kp = kevin(x=JAR_X + 300, y=gy, s=0.6, t=t, mirror=True, look=(-0.8, 0.2), mouth="grin", brow=-0.8, arm_l=-1.2, arm_r=0.2)
    w.append(lambda c: (draw_bob(c, kp), earplugs(c, kp)))
    p = bob(x=230, y=FLOOR + 230, s=0.52, t=t, body=BLUE, look=(1, 0.3), mouth="frown", brow=0.9, tears=prog(u, sw_, sw_ + 1.0), tt=u, arm_l=-0.3, arm_r=0.6)
    w.append(lambda c: pj(c, p, BLUE))
    POST.append(lambda c: desat(c, 0.75))
    if u > still:
        ui.append(lambda c: text_out(c, "…", 540, 820, 140 * pop_in(u, still, 0.3), WHITE, 0.8, sw=10))
    fx_text(u, gs, t, "GANZ STILL…", rgb("CFE8FF"), 120, 1560, 2.0)
    label(u, t, tr - 0.2, "DIE STADT IST STILL…", "TRALALA VERBLASST…", rgb("CFE8FF"), b_size=110)
    zq = eio(prog(u, tr - 0.5, d))
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.9, 1.2, zq), fx=lerp(540, 480, zq), fy=lerp(1060, 1140, zq)))


def S12(t, u, d):
    """Bob hat eine Idee und summt das Lied ganz leise."""
    w, ui = [], []
    id_ = V(12, 63.52); fa = V(12, 64.32); su = V(12, 66.32)
    gy = FLOOR + 170
    w.append(lambda c: plaza_bg(c, t, 0.35))
    for j in range(7):
        col = PJ_COLS[j % 6]
        pp = bob(x=-40 + j * 190, y=FLOOR - 60, s=0.36, t=t, body=col, mirror=j % 2 == 1, look=(0.2, 0.6), mouth="frown", brow=0.7)
        w.append(lambda c, pp=pp, col=col: pj(c, pp, col))
    hum = prog(u, fa, fa + 0.5)
    w.append(lambda c: tralala(c, JAR_X + 80, gy - 110, 0.42, t, dim=0.85 - 0.35 * hum, mouth="o" if hum > 0.5 else "frown", look=(-1, -0.3), glow_k=0.5 + 0.5 * hum))
    w.append(lambda c: big_jar(c, JAR_X + 80, gy - 0.75 * 440, 0.75, math.pi, t, inside=0.0, lid=0.0, sticker=False))
    kp = kevin(x=JAR_X + 380, y=gy, s=0.6, t=t, mirror=True, look=(-0.8, 0.0), mouth="o" if hum > 0.5 else "grin", brow=0.5 if hum > 0.5 else -0.8, arm_l=-1.2, arm_r=0.2)
    w.append(lambda c: (draw_bob(c, kp), earplugs(c, kp)))
    p = bob(x=260, y=FLOOR + 230, s=0.55, t=t, body=BLUE, look=(0.3, -0.8) if u < fa else (0.5, 0), mouth="o" if u < fa else "line",
            ma=0.5, blink=1.0 if u < fa else 0.15, brow_up=30 * (id_ < u < fa), arm_l=-0.4, arm_r=0.4 + 0.3 * math.sin(t * 2) * hum,
            head_rot=0.1 * math.sin(t * 2) * hum)
    w.append(lambda c: pj(c, p, BLUE))
    hx, hy = head_pos(p)
    if u > id_:
        ui.append(lambda c: bulb(c, hx, hy - 260, 0.7 * pop_in(u, id_, 0.3) * (1 - prog(u, fa + 0.3, fa + 0.6)) + 0.001))
    if hum > 0.01:
        ui.append(lambda c: notes_fx(c, hx + 100, hy, t, hum, 4, 1.0, YEL, 0.9, 11))
        ui.append(lambda c: text_out(c, "hmm-hmm ♪", hx + 60, hy - 240, 52, YEL, hum * (0.7 + 0.3 * math.sin(t * 3)), sw=8))
    POST.append(lambda c: desat(c, 0.75 - 0.15 * hum))
    fx_text(u, id_, t, "IDEE!", YEL, 160, 1560, 1.2)
    label(u, t, fa - 0.2, "DA HAT BOB…", "…EINE IDEE: SUMMEN!", YEL, b_size=120)
    zq = eio(prog(u, 0, d))
    return dict(world=w, ui=ui, cam=dict(z=lerp(1.0, 1.08, zq), fx=lerp(440, 480, zq), fy=1090))


def S13(t, u, d):
    """Lena, Tom, Mia summen mit – die ganze Stadt singt – das Glas zerspringt!"""
    w, ui = [], []
    le = V(13, 66.95); to = V(13, 68.4); mi = V(13, 68.92); st_ = V(13, 70.04); si = V(13, 70.72); gl = V(13, 71.32); ze = V(13, 71.68)
    gy = FLOOR + 170
    col_k = prog(u, st_, ze)
    w.append(lambda c: plaza_bg(c, t, 0.35 - 0.25 * col_k))
    sing_all = prog(u, st_ - 0.2, st_ + 0.4)
    for j in range(7):
        col = PJ_COLS[j % 6]
        pp = bob(x=-40 + j * 190, y=FLOOR - 60, s=0.36, t=t, body=col, mirror=j % 2 == 1, look=(0.2, -0.6 * sing_all + 0.6 * (1 - sing_all)),
                 mouth="o" if sing_all > 0.5 else "frown", brow=0.7 * (1 - sing_all), head_rot=0.1 * math.sin(t * 2 + j) * sing_all)
        if u > ze:
            dance(pp, t, 1.0, j % 4, 7, j)
        w.append(lambda c, pp=pp, col=col: pj(c, pp, col))
        if sing_all > 0.01:
            hx_, hy_ = head_pos(pp)
            w.append(lambda c, hx_=hx_, hy_=hy_, j=j: notes_fx(c, hx_, hy_ - 40, t, sing_all, 2, 0.6, YEL, 0.6, 20 + j))
    tr_glow = 0.5 + 0.5 * col_k
    ty = gy - 110 if u < ze else gy - 110 - 500 * eo(prog(u, ze, ze + 0.8))
    w.append(lambda c: tralala(c, JAR_X + 80, ty, 0.42 * (1 + 0.3 * prog(u, ze, ze + 0.5)), t, dim=0.5 * (1 - col_k), mouth="o" if u < ze else "smile",
                               happy=u > ze, look=(-1, -0.3), glow_k=tr_glow, squash=0.3 * math.sin(t * 20) * prog(u, si, ze) * (u < ze)))
    if u < ze:
        jsh = 8 * math.sin(t * 60) * prog(u, si, ze)
        w.append(lambda c: big_jar(c, JAR_X + 80 + jsh, gy - 0.75 * 440, 0.75, math.pi, t, inside=0.0, lid=0.0, sticker=False))
        w.append(lambda c: crack_lines(c, JAR_X + 80, gy - 200, 1.0, prog(u, gl - 0.3, ze)))
    else:
        w.append(lambda c: shards(c, ST[13] + u, ST[13] + ze, JAR_X + 80, gy - 170, 26, (0.8, 0.93, 1.0), 1.0, 7, 1800))
    # Kevin fliegt auf den Hosenboden
    kb = prog(u, ze, ze + 0.4)
    kp = kevin(x=JAR_X + 380 + 120 * eo(kb), y=gy, s=0.6, t=t, mirror=True, look=(-0.8, -0.3), mouth="o", es=1.0 + 0.5 * kb, brow=0.8,
               arm_l=-1.2 - 1.2 * kb, arm_r=0.2 + 2.2 * kb, sit=kb, rot=-0.3 * kb * (1 - prog(u, ze + 0.4, ze + 0.8)))
    w.append(lambda c: (draw_bob(c, kp), earplugs(c, kp)))
    # Bob + Freunde vorne
    fr = [(bob, 160, BLUE, -1), (lena, 380, PINK, le), (tom, 860, rgb("FFE08A"), to), (mia, 1060, rgb("B8F2A6"), mi)]
    for k, (fn, x, col, t0) in enumerate(fr):
        a_ = 1.0 if t0 < 0 else eo(prog(u, t0 - 0.3, t0 + 0.2))
        if a_ <= 0.01:
            continue
        sx_ = x if k < 2 else x + 400 * (1 - a_)
        if k == 1:
            sx_ = x - 500 * (1 - a_)
        pp = fn(x=sx_, y=FLOOR + 240, s=0.5, t=t, mirror=k >= 2, look=(0.4 if k < 2 else -0.4, -0.5), mouth="o", blink=0.2 if u < ze else 1.0,
                happy=u > ze, head_rot=0.1 * math.sin(t * 2 + k))
        if u > ze:
            pp["mouth"] = "grin"; dance(pp, t, 1.0, k % 4, 8, k)
        w.append(lambda c, pp=pp, col=col: pj(c, pp, col))
        hx_, hy_ = head_pos(pp)
        w.append(lambda c, hx_=hx_, hy_=hy_, k=k, a_=a_: notes_fx(c, hx_ + 60, hy_ - 30, t, a_, 3, 0.9, YEL, 0.9, 30 + k))
    if u > ze:
        ui.append(lambda c: confetti(c, t, ST[13] + ze))
    POST.append(lambda c: desat(c, 0.6 * (1 - col_k)))
    fx_text(u, le, t, "LENA!", PINK, 120, 780, 0.9, x=300)
    fx_text(u, to, t, "TOM!", rgb("FFE08A"), 120, 780, 0.6, x=780)
    fx_text(u, mi, t, "MIA!", rgb("B8F2A6"), 120, 780, 0.9, x=540)
    fx_text(u, ze, t, "KLIRRR!", WHITE, 180, 780, 1.4)
    label(u, t, st_ - 0.2, "ALLE SUMMEN MIT…", "DAS GLAS ZERSPRINGT!", rgb("7FE0FF"), b_size=110)
    zq = eio(prog(u, 0, st_))
    return dict(world=w, ui=ui, cam=dict(z=lerp(1.0, 0.85, zq), fx=lerp(440, 580, zq), fy=lerp(1090, 1040, zq)))


def S14(t, u, d):
    """Tralala fliegt zu Bob, gähnt – alle tanzen langsam heim und schlafen ein."""
    w, ui = [], []
    fl = V(14, 73.36); bo = V(14, 74.04); ga = V(14, 74.4); ta = V(14, 75.88); sc = V(14, 77.56)
    if u < ta - 0.2:
        w.append(lambda c: plaza_bg(c, t, 0.15 + 0.5 * prog(u, 0, ta)))
        p = bob(x=460, y=FLOOR + 220, s=0.62, t=t, body=BLUE, look=(0.5, -0.8), mouth="smile", happy=u > ga + 0.3, arm_l=-0.5, arm_r=lerp(0.5, 1.9, prog(u, fl, bo)))
        w.append(lambda c: pj(c, p, BLUE))
        hr = hand(p, 1)
        q = eo(prog(u, fl - 0.3, bo))
        nx = lerp(700, hr[0] + 10, q); ny = lerp(600, hr[1] - 80, q) - 120 * math.sin(q * math.pi)
        yk = prog(u, ga, ga + 0.3) * (1 - prog(u, ga + 0.8, ga + 1.1))
        w.append(lambda c: tralala(c, nx, ny, 0.45, t, rot=0.1 * math.sin(t * 3), yawn=yk, happy=u > ga + 1.0, blink=1.0 - 0.6 * prog(u, ga + 1.0, ga + 1.4)))
        if u > ga:
            ui.append(lambda c: text_out(c, "GÄÄHN…", nx + 40, ny - 220, 70 * pop_in(u, ga, 0.2), rgb("CFE8FF"), sw=9) if u < ga + 1.2 else None)
        if u > bo:
            ui.append(lambda c: hearts_burst(c, u, bo, nx, ny - 60, 5, 2, 160))
        label(u, t, fl - 0.2, "TRALALA FLIEGT…", "…ZU BOB!", YEL, b_size=150)
        return dict(world=w, ui=ui, cam=dict(z=lerp(1.0, 1.15, eio(prog(u, 0, ga))), fx=lerp(520, 480, u / d), fy=lerp(1040, 1000, prog(u, 0, ga))))
    elif u < sc - 0.1:
        lo = prog(u, ta, sc)
        w.append(lambda c: night_street(c, t, 300, 1.0, lights_out=lo))
        for k, (x, cols) in enumerate(((150, (PINK, BLUE)), (700, (rgb("FFE08A"), rgb("B8F2A6"))))):
            xx = x + 250 * prog(u, ta - 0.2, sc)
            for j, col in enumerate(cols):
                pp = bob(x=xx + j * 160, y=FLOOR + 60, s=0.42, t=t, body=col, mirror=j == 1, look=((1 if j == 0 else -1) * 0.8, 0), mouth="smile", blink=0.3)
                pp["arm_r" if j == 0 else "arm_l"] = 1.6 if j == 0 else -1.6
                pp["rot"] = 0.12 * math.sin(t * 2.5 + k); pp["y"] -= 20 * abs(math.sin(t * 2.5 + k))
                w.append(lambda c, pp=pp, col=col: pj(c, pp, col))
        ui.append(lambda c: notes_fx(c, 540, 1000, t, 0.7, 4, 1.5, rgb("CFE8FF"), 1.0, 40))
        fx_text(u, ta - 0.1, t, "LANGSAM-WALZER…", rgb("CFE8FF"), 110, 780, 1.6)
        label(u, t, 0, "", "…NACH HAUSE.", rgb("CFE8FF"), b_size=140)
        return dict(world=w, ui=ui, cam=dict(z=0.9, fx=lerp(560, 700, prog(u, ta, sc)), fy=1020))
    else:
        w.append(lambda c: bedroom(c, t, night=1.0))
        w.append(lambda c: nightstand70(c, 820))
        w.append(lambda c: radio70(c, 820, FLOOR - 250, 0.55, t, on=0.3))
        p = bob(x=340, y=FLOOR - 240, s=0.6, t=t, sit=1.0, look=(0, 0), mouth="smile", blink=0.08, arm_l=-0.5, arm_r=0.5)
        w.append(lambda c: bed(c, 360))
        w.append(D(p))
        w.append(lambda c: blanket(c, 360))
        w.append(lambda c: tralala(c, 560, FLOOR - 480 + 6 * math.sin(t * 2), 0.38, t, rot=-0.5, blink=0.05, glow_k=0.6, arms=False))
        ui.append(lambda c: [text_out(c, "z", 560 + k * 45, 1000 - k * 60 - ((t * 0.8) % 1) * 30, 50 + k * 12, WHITE, 0.8, sw=6) for k in range(3)])
        label(u, t, 0, "", "ENDLICH SCHLAFEN…", rgb("CFE8FF"), b_size=130)
        return dict(world=w, ui=ui, cam=dict(z=lerp(1.0, 1.1, prog(u, sc, d)), fx=480, fy=1020))


def kevin_room(c, t):
    bedroom(c, t, night=1.0)
    rrect(c, 60, 470, 230, 300, 10); fill_out(c, rgb("7CF29A"), 7)
    text_out(c, "€", 175, 680, 180, GOLD, sw=10)
    c.rectangle(-3000, -3000, W + 6000, H + 6000); c.set_source_rgba(0.1, 0.35, 0.15, 0.18); c.fill()


def S15(t, u, d):
    """Nächste Nacht: Kevins Radio knistert – heraus klettert ein grummeliger, schiefer Ton."""
    w, ui = [], []
    na = V(15, 80.48); kn = V(15, 81.28); he = V(15, 83.08); gr = V(15, 84.2); sc = V(15, 84.96); to = V(15, 85.8)
    w.append(lambda c: kevin_room(c, t))
    w.append(lambda c: nightstand70(c, 820))
    cr = prog(u, kn - 0.1, kn + 0.2) * (1 - prog(u, he, he + 0.3))
    w.append(lambda c: radio70(c, 820, FLOOR - 250, 0.55, t, crackle=cr, face_col=rgb("4E7A3A"), on=0.4))
    awake = u > kn + 0.2
    up = prog(u, to - 0.2, to + 0.3)
    kp = kevin(x=340, y=FLOOR - 240, s=0.6, t=t, sit=1.0 - up, look=(1, -0.4) if awake else (0, 0), mouth="o" if u > he else "line",
               ma=1.0 + 0.7 * (u > gr), blink=1.0 if awake else 0.1, es=1.0 + 0.5 * (u > he), brow_up=40 * (u > he), euro=False,
               arm_l=-0.5, arm_r=0.5)
    if up > 0.01:
        kp["y"] = FLOOR - 240 - 200 * up
        # schiefer Tanz: ruckelig, falsch herum
        a = t * 11
        kp["rot"] = 0.35 * math.sin(a) * up; kp["arm_l"] = -2.8 * up * (math.sin(a) > 0) - 0.5; kp["arm_r"] = 1.0 + 1.5 * math.sin(a * 1.7) * up
        kp["head_rot"] = 0.3 * math.sin(a * 1.3) * up
    w.append(lambda c: bed(c, 360))
    w.append(D(kp))
    if up < 0.99:
        w.append(lambda c: blanket(c, 360))
    if not awake:
        ui.append(lambda c: [text_out(c, "z", 520 + k * 40, 980 - k * 60 - ((t * 0.8) % 1) * 30, 50 + k * 10, WHITE, 0.8, sw=6) for k in range(3)])
    if u > he - 0.1:
        q = eo(prog(u, he, he + 1.0))
        gx = lerp(830, 720, q); gy = lerp(FLOOR - 330, FLOOR - 470, q)
        w.append(lambda c: grumpy_note(c, gx, gy, 0.75 * pop_in(u, he, 0.3), t))
        if u > gr:
            hx, hy = gx, gy
            bubble(ui, u, gr, d, 700, 770, ["GRRR… SCHRÄÄÄG!"], tail=(0.1, 1), size=54)
    fx_text(u, kn, t, "KNISTER!", rgb("7CF29A"), 140, 1560, 1.4)
    fx_text(u, sc, t, "SCHIEF!", rgb("B5E27A"), 160, 1560, 1.6)
    label(u, t, he - 0.2, "NÄCHSTE NACHT…", "…BEI KEVIN!", rgb("7CF29A"), b_size=140)
    zq = eio(prog(u, he - 0.3, he + 0.8))
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.95, 1.1, zq), fx=lerp(520, 620, zq), fy=lerp(1040, 1000, zq)))


def S16(t, u, d):
    schreib = V(16, 88.64)
    folge = V(16, 90.0)
    w = [lambda c: rays_bg(c, t, rgb("3C2A8C"), rgb("5A3FC0"))]
    kq = prog(u, 0, 0.3)

    def endcard(c):
        c.set_source_rgba(0.03, 0.04, 0.15, 0.35 * kq); c.paint()
        s1 = max(0.001, eback(prog(u, 0.05, 0.35)))
        c.save(); c.translate(540, 540); c.scale(s1, s1); c.translate(-540, -540)
        text_out(c, "Welches Lied würde aus", 540, 420, 72, WHITE, sw=14)
        text_out(c, "DEINEM Radio", 540, 545, 120, YEL, sw=16)
        text_out(c, "klettern?", 540, 665, 100, rgb("7FE0FF"), sw=16)
        c.restore()
        s2 = max(0.001, eback(prog(u, 0.4, 0.7)))
        radio70(c, 760, 1340, 0.6 * s2, t)
        tralala(c, 760, 1020 - 30 * abs(math.sin(t * 5)), 0.45 * s2, t, rot=0.25 * math.sin(t * 6), happy=True)
        notes_fx(c, 760, 900, t, s2, 4, 1.2, YEL, 1.0, 50)
        p = bob(x=330, y=1380, s=0.5 * s2, t=t, look=(0.6, -0.6), mouth="grin", ma=1.2)
        dance(p, t, 1.0, 0, 7)
        draw_bob(c, p)
        text_out(c, "Schreib's in die Kommentare!", 540, 1450, 56 * max(0.001, eback(prog(u, schreib, schreib + 0.3))), YEL)
        s4 = max(0.001, eback(prog(u, folge, folge + 0.3)))
        pul = 1 + 0.06 * math.sin(max(0, u - folge - 0.3) * 8)
        c.save(); c.translate(540, 1590); c.scale(s4 * pul, s4 * pul)
        rrect(c, -330, -75, 660, 150, 75); fill_out(c, RED, 8)
        c.restore()
        text_out(c, "+ Folge Bob", 540, 1615, 72 * s4 * pul, WHITE, sw=10)
    return dict(world=w, ui=[], cam=dict(z=0.7, fx=540, fy=1000), post=[endcard])


FNS = [S0, S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16]
# Kamera-Stöße (absolute Zeiten)
BASE_IMPACTS = [(VA(10, 53.96), 1.0), (VA(13, 71.68), 0.8), (VA(0, 2.96), 0.4), (VA(1, 9.57), 0.4)]
ZBOOST = {0: (1.0, 0), 16: (1.0, 0), 3: (1.0, 0), 4: (1.0, 0), 9: (1.0, 0)}


def frame(ctx, t):
    B.CAPTIONS = CAPTIONS
    B.IMPACTS[:] = BASE_IMPACTS
    LAB.clear(); SCR.clear(); POST.clear()
    i = max(k for k in range(len(FNS)) if ST[k] <= t)
    i = min(i, len(FNS) - 1)
    r = FNS[i](t, t - ST[i], ST[i + 1] - ST[i])
    cam = dict(r.get("cam", {}))
    zb = ZBOOST.get(i, (1.12, 50))
    cam["z"] = cam.get("z", 1.0) * zb[0]; cam["fy"] = cam.get("fy", 960) + zb[1]
    sx, sy, zp = B.shake_offset(t)
    z = cam.get("z", 1.0) + zp
    fx, fy = cam.get("fx", 540), cam.get("fy", 960)
    ctx.save()
    ctx.translate(540 + sx, 960 + sy); ctx.rotate(cam.get("rot", 0.0)); ctx.scale(z, z); ctx.translate(-fx, -fy)
    background(ctx)
    for f in r.get("world", []):
        if f:
            f(ctx)
    for f in r.get("ui", []):
        if f:
            f(ctx)
    ctx.restore()
    for f in r.get("post", []):
        if f:
            f(ctx)
    for f in POST:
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
        os.makedirs("stills70", exist_ok=True)
        for ts in sys.argv[2:]:
            render_png(float(ts), f"stills70/f_{float(ts):05.2f}.png")
    elif sys.argv[1] == "st":
        print(ST, DUR)
    elif sys.argv[1] == "sheet":
        os.makedirs("stills70", exist_ok=True)
        ts = []
        for i in range(len(FNS)):
            for f in (0.3, 0.85):
                ts.append(round(ST[i] + f * (ST[i + 1] - ST[i]), 2))
        for tt in ts:
            render_png(tt, f"stills70/s_{tt:06.2f}.png")
        print(" ".join(f"stills70/s_{tt:06.2f}.png" for tt in ts))
    else:
        render_range(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
