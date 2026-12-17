#!/usr/bin/env python3
"""Was wäre, wenn jede Tür, die Bob öffnet, in ein anderes Jahrhundert führt? (>60 s)

Neu: Zeit-Strudel-Tür mit fliegenden Jahreszahlen, Kinderzimmertür, Ritterburg (Türme, Fahnen, Zugbrücke),
rostiger Ritter, der scheppernd umfällt (Helm rollt), Wüsten-Tür + Pyramiden, Kamel klaut Bobs Mütze,
Wilder Westen (Kakteen, Saloon, Postkutsche frontal), Saloon-Pendeltüren, Zukunftsstadt 3000 (Silber-Türme,
fliegende Autos, Roboter), kleiner Roboter mit Display-Countdown, Gedankenblasen (Mama/Bett/Lena),
Eiszeit mit niesendem Mammut, Steinzeit-Höhlenmenschen mit Keulen, letzte leuchtende Tür im Nichts,
Pfannkuchen-Duft, Küche mit Pfannkuchen-Turm. Twist: der Ritter steht hinter Mama und will Pfannkuchen."""
import sys, os, math, random, subprocess
import cairo
import bob as B
from bob import (W, H, FPS, FLOOR, rgb, clamp, lerp, prog, eo, ei, eio, eback, bob, walk, draw_bob,
                 sparkle, heart, text_out, rrect, fill_out, line, background, head_pos, hearts_burst,
                 star, OUT, WHITE, YEL, GOLD, GREEN, GREY, RED, BLUE, PINK, TEAR, SKIN, FONT)
from bob12 import vignette
from bob13 import flash
from bob14 import say, pop_in, wobble_text, _eye, _mouth
from bob21 import bedroom
from bob22 import desert_bg, camel, sky, ground
from bob30 import mama, draw_mama
from bob35 import puff, snowfall
from bob41 import speed_lines
from bob44 import glow

try:
    from vo52_segments import SEGS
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


LENA = rgb("F5C542")
STONE = rgb("B9B2A6"); STONE2 = rgb("8E877B"); FLAG = rgb("E84855"); ARMOR = rgb("C7CDD4"); RUST = rgb("B5651D")
WOODD = rgb("8B5A3C"); WOODL = rgb("C98B55"); CACT = rgb("4CAF50"); DUST = rgb("E9B872")
SILV = rgb("D9E2EC"); NEON = rgb("3EE6FF"); NEON2 = rgb("FF4FD8"); MAMMUT = rgb("8D5A3B"); MAMMUT2 = rgb("6B4026")
FUR = rgb("A0522D"); CAVE = rgb("6D5D4B"); PANC = rgb("F2B45A"); CAPC = rgb("2F80ED")


def lena(**kw):
    d = dict(body=LENA, bow=True); d.update(kw); return bob(**d)


# ------------------------------------------------------------------ Requisiten
def door(c, x, base, w=300, h=560, open_k=0.0, col=WOODL, inner=None, t=0.0, frame_col=WOODD, glowk=0.0, num=None):
    """Tür mit Rahmen. inner(c, x0, y0, w, h) zeichnet, was hinter der Tür ist."""
    x0, y0 = x - w / 2, base - h
    if glowk > 0:
        glow(c, x, base - h / 2, h * 0.9, (1, 0.9, 0.6), glowk)
    rrect(c, x0 - 24, y0 - 24, w + 48, h + 24, 10); fill_out(c, frame_col, 9)
    c.save(); c.rectangle(x0, y0, w, h); c.clip()
    if inner and open_k > 0:
        inner(c, x0, y0, w, h)
    else:
        c.rectangle(x0, y0, w, h); c.set_source_rgb(0.1, 0.08, 0.15); c.fill()
    c.restore()
    pw = w * (1 - 0.82 * open_k)
    rrect(c, x0, y0, pw, h, 6); fill_out(c, col, 8)
    if pw > 80:
        for k in range(2):
            rrect(c, x0 + pw * 0.15, y0 + 40 + k * h * 0.48, pw * 0.7, h * 0.4, 8); c.set_source_rgba(0, 0, 0, 0.12); c.fill()
        c.new_path(); c.arc(x0 + pw - 36, y0 + h * 0.55, 16, 0, 2 * math.pi); fill_out(c, GOLD, 5)
        if num:
            text_out(c, num, x0 + pw / 2, y0 + 110, 60 * pw / w, WHITE, sw=8)


def vortex(c, cx, cy, r, t, a=1.0):
    for k in range(14):
        rr = r * (1 - k / 14)
        c.new_path(); c.arc(cx, cy, rr, t * (2 + k * 0.3) + k, t * (2 + k * 0.3) + k + 4.2)
        col = (NEON, NEON2, YEL)[k % 3]
        c.set_source_rgba(*col, 0.8 * a); c.set_line_width(14); c.stroke()
    glow(c, cx, cy, r * 0.8, (1, 1, 1), a)


def clock_face(c, x, y, r, t, rot=0.0):
    c.save(); c.translate(x, y); c.rotate(rot)
    c.new_path(); c.arc(0, 0, r, 0, 2 * math.pi); fill_out(c, rgb("FFF4D6"), max(4, r * 0.08))
    for k in range(12):
        an = k * math.pi / 6
        line(c, [(math.cos(an) * r * 0.78, math.sin(an) * r * 0.78), (math.cos(an) * r * 0.9, math.sin(an) * r * 0.9)], max(2, r * 0.05))
    line(c, [(0, 0), (math.cos(t * 9 - 1.57) * r * 0.7, math.sin(t * 9 - 1.57) * r * 0.7)], max(3, r * 0.07))
    line(c, [(0, 0), (math.cos(t * 2 - 1.57) * r * 0.45, math.sin(t * 2 - 1.57) * r * 0.45)], max(3, r * 0.09))
    c.restore()


def castle_bg(c, t):
    sky(c, rgb("6EC6FF"), rgb("D8F1FF"))
    for k in range(3):
        cx = 120 + k * 380
        c.new_path(); c.arc(cx + 60 * math.sin(t * 0.2 + k), 330 + 40 * k, 70, 0, 2 * math.pi); c.set_source_rgba(1, 1, 1, 0.8); c.fill()
        c.new_path(); c.arc(cx + 70 + 60 * math.sin(t * 0.2 + k), 310 + 40 * k, 60, 0, 2 * math.pi); c.fill()
    # Mauer + Türme
    rrect(c, -200, 760, W + 400, FLOOR - 760, 0); fill_out(c, STONE, 9)
    for k in range(-1, 12):
        rrect(c, k * 120 - 20, 700, 70, 70, 4); fill_out(c, STONE, 7)
    for by in range(820, FLOOR, 80):
        for bx in range(-200 + (by // 80 % 2) * 60, W + 200, 120):
            rrect(c, bx, by, 110, 70, 6); c.set_source_rgba(0, 0, 0, 0.07); c.fill()
    for tx in (90, 990):
        rrect(c, tx - 110, 480, 220, FLOOR - 480, 0); fill_out(c, STONE2, 9)
        c.new_path(); c.move_to(tx - 130, 490); c.line_to(tx, 260); c.line_to(tx + 130, 490); c.close_path(); fill_out(c, FLAG, 8)
        line(c, [(tx, 260), (tx, 150)], 8)
        c.new_path(); c.move_to(tx, 150)
        for k in range(9):
            c.line_to(tx + k * 18, 160 + 12 * math.sin(t * 6 + k * 0.7) + k * 2)
        c.line_to(tx + 150, 220); c.line_to(tx, 210); c.close_path(); fill_out(c, YEL, 5)
        rrect(c, tx - 30, 620, 60, 110, 30); fill_out(c, rgb("2a2040"), 6)
    # Banner
    for bx in (360, 720):
        c.new_path(); c.move_to(bx - 70, 860); c.line_to(bx + 70, 860); c.line_to(bx + 70, 1110); c.line_to(bx, 1060); c.line_to(bx - 70, 1110); c.close_path(); fill_out(c, FLAG, 7)
        star(c, bx, 950, 40, 0.3, YEL)
    ground(c, rgb("A3A08F"))
    for k in range(-4, 14):
        rrect(c, k * 110, FLOOR + 30 + 70 * (k % 2), 90, 50, 10); c.set_source_rgba(0, 0, 0, 0.08); c.fill()


def knight(c, x, y, s, t, rot=0.0, helmet=True, look=(0, 0), mouth="line", visor=0.0, fork=False, wave=0.0, happy=False):
    """Ritter in rostiger Rüstung. (x,y) = Füße (rot um Füße)."""
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    for lx in (-50, 50):
        rrect(c, lx - 28, -130, 56, 130, 18); fill_out(c, ARMOR, 7)
        rrect(c, lx - 34, -26, 68, 30, 10); fill_out(c, rgb("8E99A4"), 6)
    rrect(c, -105, -400, 210, 290, 50); fill_out(c, ARMOR, 9)
    for k in range(4):
        c.new_path(); c.arc(-60 + k * 38, -320 + 40 * (k % 2), 14 + 4 * (k % 3), 0, 2 * math.pi); c.set_source_rgba(*RUST, 0.8); c.fill()
    line(c, [(-100, -230), (100, -230)], 6, rgb("8E99A4"))
    # Arme
    ar = -0.25 + wave * (-2.2 + 0.3 * math.sin(t * 10))
    for sx, a in ((-1, ar), (1, 0.25 if not fork else 2.4)):
        x0 = sx * 130; y0 = -360
        x1 = x0 + math.sin(a) * 170 * sx * (1 if sx > 0 else -1); y1 = y0 + math.cos(a) * 170
        if sx < 0:
            x1 = x0 + math.sin(a) * 170; y1 = y0 + math.cos(a) * 170
        line(c, [(x0, y0), (x1, y1)], 56); line(c, [(x0, y0), (x1, y1)], 42, ARMOR)
        c.new_path(); c.arc(x1, y1, 30, 0, 2 * math.pi); fill_out(c, rgb("8E99A4"), 6)
        if fork and sx > 0:
            line(c, [(x1, y1), (x1 + 20, y1 - 150)], 12); line(c, [(x1, y1), (x1 + 20, y1 - 150)], 6, GREY)
            for k in (-16, 0, 16):
                line(c, [(x1 + 20 + k, y1 - 150), (x1 + 20 + k, y1 - 200)], 7, GREY)
    # Kopf
    c.save(); c.translate(0, -560)
    if helmet:
        rrect(c, -150, -170, 300, 330, 120); fill_out(c, ARMOR, 10)
        c.new_path(); c.arc(-80, -80, 22, 0, 2 * math.pi); c.set_source_rgba(*RUST, 0.85); c.fill()
        c.new_path(); c.move_to(0, -170); c.curve_to(40, -280, 120, -260, 140, -320); c.set_source_rgb(*FLAG); c.set_line_width(30); c.stroke()
        rrect(c, -120, -40 - 10 * visor, 240, 70 + 60 * visor, 20); c.set_source_rgb(0.1, 0.1, 0.15); c.fill()
        for ex in (-50, 50):
            if happy:
                _eye(c, ex, -5 + 10 * visor, 20, look, 1.0, True)
            else:
                c.new_path(); c.arc(ex + look[0] * 8, -5 + 10 * visor + look[1] * 6, 13, 0, 2 * math.pi); c.set_source_rgb(1, 1, 1); c.fill()
        for k in range(-2, 3):
            line(c, [(k * 40, 50), (k * 40, 120)], 6, rgb("8E99A4"))
    c.restore()
    c.restore()


def helmet_obj(c, x, y, r, rot):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(r / 150, r / 150)
    rrect(c, -150, -170, 300, 330, 120); fill_out(c, ARMOR, 10)
    rrect(c, -120, -40, 240, 70, 20); c.set_source_rgb(0.1, 0.1, 0.15); c.fill()
    c.new_path(); c.move_to(0, -170); c.curve_to(40, -280, 120, -260, 140, -320); c.set_source_rgb(*FLAG); c.set_line_width(30); c.stroke()
    c.restore()


def cap(c, x, y, s, rot=0.0):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    c.new_path(); c.arc(0, 0, 110, math.pi, 2 * math.pi); c.close_path(); fill_out(c, CAPC, 8)
    rrect(c, 60, -18, 120, 30, 14); fill_out(c, CAPC, 7)
    c.new_path(); c.arc(0, -110, 16, 0, 2 * math.pi); fill_out(c, YEL, 5)
    c.restore()


def bob_cap(c, p):
    hx, hy = head_pos(p); s = p["s"]
    m = -1 if p.get("mirror") else 1
    c.save(); c.translate(hx, hy - 120 * s); c.scale(m, 1); cap(c, 0, 0, 1.35 * s); c.restore()


def cactus(c, x, base, h, s=1.0):
    c.save(); c.translate(x, base); c.scale(s, s)
    rrect(c, -40, -h, 80, h, 40); fill_out(c, CACT, 8)
    rrect(c, -120, -h * 0.65, 50, h * 0.35, 25); fill_out(c, CACT, 7)
    rrect(c, -120, -h * 0.42, 100, 40, 20); fill_out(c, CACT, 7)
    rrect(c, 70, -h * 0.8, 50, h * 0.35, 25); fill_out(c, CACT, 7)
    rrect(c, 20, -h * 0.5, 100, 40, 20); fill_out(c, CACT, 7)
    c.restore()


def west_bg(c, t):
    sky(c, rgb("FF9E5E"), rgb("FFE0A3"))
    c.new_path(); c.arc(540, 820, 160, 0, 2 * math.pi); c.set_source_rgba(1, 0.95, 0.6, 0.9); c.fill()
    for k, (mx, mh) in enumerate(((150, 300), (520, 220), (930, 340))):
        rrect(c, mx - 170, FLOOR - 160 - mh, 340, mh + 160, 20); fill_out(c, rgb("C8553D"), 8)
    ground(c, DUST)
    for k in range(-3, 14):
        line(c, [(k * 120, FLOOR + 90 + 60 * (k % 3)), (k * 120 + 50, FLOOR + 90 + 60 * (k % 3))], 5, rgb("C9974C"))
    cactus(c, 90, FLOOR + 30, 380, 0.9)
    cactus(c, 1000, FLOOR + 40, 300, 0.8)


def tumbleweed(c, x, y, r, rot):
    c.save(); c.translate(x, y); c.rotate(rot)
    for k in range(7):
        c.new_path(); c.arc(0, 0, r * (0.4 + 0.1 * k), k, k + 4.5); c.set_source_rgb(*rgb("9C7A3C")); c.set_line_width(7); c.stroke()
    c.restore()


def stagecoach(c, x, y, s, t):
    """Kutsche frontal (auf Kamera zu). (x,y) = Boden-Mitte."""
    c.save(); c.translate(x, y); c.scale(s, s)
    bob_ = 10 * math.sin(t * 22)
    # Pferde
    for hx in (-170, 170):
        c.save(); c.translate(hx, -40 + bob_ * (1 if hx > 0 else -1))
        rrect(c, -70, -260, 140, 200, 60); fill_out(c, rgb("7B4A2A"), 8)
        rrect(c, -60, -380, 120, 170, 55); fill_out(c, rgb("7B4A2A"), 8)
        for ex in (-28, 28):
            _eye(c, ex, -330, 16, (0, 0.3), 1.0, False)
        c.new_path(); c.move_to(-60, -390); c.line_to(-40, -450); c.line_to(-15, -395); c.close_path(); fill_out(c, rgb("7B4A2A"), 6)
        c.new_path(); c.move_to(60, -390); c.line_to(40, -450); c.line_to(15, -395); c.close_path(); fill_out(c, rgb("7B4A2A"), 6)
        rrect(c, -40, -260, 80, 60, 25); fill_out(c, rgb("5A3420"), 6)
        for lx in (-40, 40):
            line(c, [(lx, -70), (lx + 15 * math.sin(t * 25 + lx), 0)], 26, rgb("5A3420"))
        c.restore()
    # Wagen dahinter (höher)
    rrect(c, -260, -620, 520, 330, 30); fill_out(c, rgb("B23A48"), 9)
    rrect(c, -200, -580, 400, 150, 16); fill_out(c, rgb("FFE9A8"), 7)
    line(c, [(-280, -630), (280, -630)], 16, GOLD)
    for wx in (-300, 300):
        c.new_path(); c.save(); c.translate(wx, -300); c.scale(0.35, 1); c.arc(0, 0, 120, 0, 2 * math.pi); c.restore(); fill_out(c, WOODD, 7)
    c.restore()


def saloon(c, t, swing=0.0, x=540, base=FLOOR):
    rrect(c, x - 380, base - 820, 760, 820, 0); fill_out(c, rgb("A86B3C"), 9)
    for k in range(10):
        line(c, [(x - 380, base - 820 + k * 82), (x + 380, base - 820 + k * 82)], 4, rgb("7A4A26"))
    rrect(c, x - 300, base - 940, 600, 140, 10); fill_out(c, rgb("7A4A26"), 8)
    text_out(c, "SALOON", x, base - 840, 96, YEL, sw=10)
    rrect(c, x - 170, base - 560, 340, 560, 0); c.set_source_rgb(0.15, 0.08, 0.05); c.fill()
    for sg in (-1, 1):
        c.save(); c.translate(x + sg * 170, base - 430)
        c.scale(max(0.15, abs(math.cos(swing))) , 1)
        rrect(c, -165 if sg > 0 else 0, 0, 165, 260, 10); fill_out(c, rgb("D9A066"), 7)
        for k in range(4):
            xx = (-145 + k * 38) if sg > 0 else (20 + k * 38)
            line(c, [(xx, 20), (xx, 240)], 4, rgb("A86B3C"))
        c.restore()


def future_bg(c, t, a=1.0):
    sky(c, rgb("1C2541"), rgb("5BC0EB"))
    for k in range(18):
        star(c, (k * 211) % 1080, 150 + (k * 89) % 400, 5, k, WHITE, 0.4 + 0.4 * math.sin(t * 3 + k))
    for k, (bx, bh, bw) in enumerate(((60, 900, 160), (260, 1150, 180), (480, 800, 150), (700, 1250, 200), (940, 1000, 170))):
        rrect(c, bx - bw / 2, FLOOR - bh, bw, bh, 40); fill_out(c, SILV, 8)
        c.new_path(); c.arc(bx, FLOOR - bh, bw * 0.45, math.pi, 2 * math.pi); fill_out(c, NEON if k % 2 else NEON2, 7)
        for j in range(int(bh / 120)):
            rrect(c, bx - bw / 2 + 25, FLOOR - bh + 60 + j * 120, bw - 50, 40, 12)
            c.set_source_rgba(*(NEON if (j + k) % 3 else YEL), 0.55 + 0.35 * math.sin(t * 2 + j + k)); c.fill()
    for k in range(3):
        y = 560 + k * 220
        line(c, [(-200, y), (W + 200, y + 40)], 10, NEON, 0.25)
    ground(c, rgb("9AA6B8"))
    line(c, [(-700, FLOOR + 120), (W + 700, FLOOR + 120)], 8, NEON, 0.7)


def flying_car(c, x, y, s, col, t, dirn=1):
    c.save(); c.translate(x, y + 12 * math.sin(t * 4 + x * 0.01)); c.scale(s * dirn, s)
    c.new_path(); c.save(); c.scale(1.9, 0.6); c.arc(0, 0, 100, 0, 2 * math.pi); c.restore(); fill_out(c, col, 8)
    c.new_path(); c.arc(30, -40, 70, math.pi, 2 * math.pi); c.close_path(); c.set_source_rgba(0.7, 0.95, 1, 0.8); c.fill_preserve(); c.set_source_rgb(*OUT); c.set_line_width(7); c.stroke()
    for k in range(3):
        L = 60 + 30 * math.sin(t * 30 + k)
        c.new_path(); c.move_to(-185, -20 + k * 20); c.line_to(-185 - L, -10 + k * 20); c.line_to(-185, 0 + k * 20); c.set_source_rgba(*NEON, 0.8); c.fill()
    c.restore()


def robot(c, x, y, s, t, screen="", look=(0, 0), eye_col=NEON, hop=0.0, arm=0.0, sad=False):
    """kleiner Roboter. (x,y)= Boden."""
    c.save(); c.translate(x, y - hop); c.scale(s, s)
    c.new_path(); c.arc(0, -40, 40, 0, 2 * math.pi); fill_out(c, rgb("8E99A4"), 7)
    rrect(c, -110, -300, 220, 230, 40); fill_out(c, SILV, 9)
    rrect(c, -70, -250, 140, 110, 16); fill_out(c, rgb("1C2541"), 6)
    if screen:
        text_out(c, screen, 0, -165, 90, eye_col if not sad else rgb("FF5A5A"), sw=6)
    for sx in (-1, 1):
        a = sx * (0.4 + arm * (1.8 + 0.3 * math.sin(t * 12)))
        line(c, [(sx * 110, -250), (sx * 110 + math.sin(a) * 120, -250 - math.cos(a) * -120 * -1 + 0)], 18)
        line(c, [(sx * 110, -250), (sx * 110 + math.sin(a) * 120, -250 + math.cos(a) * 120)], 12, GREY)
    rrect(c, -100, -480, 200, 170, 50); fill_out(c, SILV, 9)
    for ex in (-45, 45):
        c.new_path(); c.arc(ex + look[0] * 10, -400 + look[1] * 8, 26, 0, 2 * math.pi); c.set_source_rgb(*eye_col); c.fill()
        glow(c, ex + look[0] * 10, -400, 50, eye_col, 0.5)
    line(c, [(0, -480), (0, -540)], 8)
    c.new_path(); c.arc(0, -550, 18, 0, 2 * math.pi); fill_out(c, rgb("FF5A5A") if math.sin(t * 8) > 0 else YEL, 5)
    c.restore()


def thought(c, x, y, r, a, kind, t):
    if a <= 0.01:
        return
    c.save(); c.translate(x, y); c.scale(a, a)
    for k in range(8):
        an = k * math.pi / 4
        c.new_path(); c.arc(math.cos(an) * r * 0.75, math.sin(an) * r * 0.65, r * 0.42, 0, 2 * math.pi); c.set_source_rgb(1, 1, 1); c.fill()
    c.new_path(); c.arc(0, 0, r * 0.85, 0, 2 * math.pi); c.set_source_rgb(1, 1, 1); c.fill()
    if kind == "mama":
        draw_mama(c, mama(x=0, y=r * 0.55, s=0.28, mouth="smile", happy=True, arm_l=-0.3, arm_r=2.4))
    elif kind == "bett":
        rrect(c, -r * 0.6, -10, r * 1.2, 70, 14); fill_out(c, WOODD, 6)
        rrect(c, -r * 0.55, -50, r * 1.1, 60, 20); fill_out(c, BLUE, 6)
        rrect(c, -r * 0.55, -80, 110, 50, 20); fill_out(c, WHITE, 5)
        text_out(c, "Zzz", r * 0.3, -110, 50, BLUE, sw=6)
    else:
        draw_bob(c, lena(x=0, y=r * 0.55, s=0.28, mouth="grin", happy=True, arm_l=-2.4, arm_r=0.3))
    c.restore()


def ice_bg(c, t):
    sky(c, rgb("9ED8F5"), rgb("EAF8FF"))
    for bx, bh, bw in ((150, 520, 420), (900, 620, 500), (540, 360, 380)):
        c.new_path(); c.move_to(bx - bw / 2, FLOOR); c.line_to(bx - bw / 6, FLOOR - bh); c.line_to(bx + bw / 8, FLOOR - bh + 80); c.line_to(bx + bw / 3, FLOOR - bh - 20)
        c.line_to(bx + bw / 2, FLOOR); c.close_path(); fill_out(c, rgb("DFF4FF"), 8)
        c.new_path(); c.move_to(bx - bw / 6, FLOOR - bh); c.line_to(bx - bw / 10, FLOOR - bh + 120); c.line_to(bx + bw / 8, FLOOR - bh + 80); c.close_path(); c.set_source_rgb(1, 1, 1); c.fill()
    ground(c, rgb("F4FBFF"))


def mammoth(c, x, y, s, t, sneeze=0.0, pre=0.0, mirror=False):
    """Mammut, Blick nach links. (x,y)= Füße."""
    c.save(); c.translate(x, y); c.scale(-s if mirror else s, s)
    c.rotate(-0.08 * pre + 0.12 * sneeze)
    for lx in (-200, -90, 90, 200):
        rrect(c, lx - 50, -260, 100, 260, 40); fill_out(c, MAMMUT2, 8)
    c.new_path(); c.save(); c.translate(40, -380); c.scale(1.35, 0.95); c.arc(0, 0, 250, 0, 2 * math.pi); c.restore(); fill_out(c, MAMMUT, 9)
    for k in range(10):
        line(c, [(-200 + k * 50, -200), (-210 + k * 50, -140)], 8, MAMMUT2)
    # Kopf
    c.save(); c.translate(-260, -520)
    c.new_path(); c.arc(0, 0, 170, 0, 2 * math.pi); fill_out(c, MAMMUT, 9)
    c.new_path(); c.arc(60, -30, 130, -1.2, 1.6); c.set_source_rgb(*MAMMUT2); c.set_line_width(40); c.stroke()
    _eye(c, -60, -40, 26, (-0.5, 0), 1.0 - 0.9 * pre, False)
    # Stoßzahn
    c.new_path(); c.move_to(-90, 90); c.curve_to(-250, 180, -300, 60, -240, -10); c.set_source_rgb(*OUT); c.set_line_width(40); c.stroke()
    c.new_path(); c.move_to(-90, 90); c.curve_to(-250, 180, -300, 60, -240, -10); c.set_source_rgb(*rgb("FFF4D6")); c.set_line_width(28); c.stroke()
    # Rüssel
    cur = 0.6 - 1.2 * sneeze + 0.4 * pre
    pts = []
    for k in range(12):
        q = k / 11
        pts.append((-110 - 170 * q - 40 * math.sin(q * 3) * cur, 60 + 330 * q * (1 - 0.8 * sneeze) - 160 * q * q * sneeze))
    line(c, pts, 74); line(c, pts, 60, MAMMUT)
    c.restore()
    c.restore()
    return x - 260 * s * (-1 if mirror else 1) - 280 * s, y - 520 * s + 380 * s * (1 - 0.8 * sneeze)


def club(c, x, y, ang, s=1.0):
    c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s)
    c.new_path(); c.move_to(-14, 0); c.line_to(-40, -200); c.curve_to(-50, -270, 50, -270, 40, -200); c.line_to(14, 0); c.close_path(); fill_out(c, rgb("A0703C"), 7)
    c.restore()


def caveman(x, y, s, t, ph=0.0, **kw):
    p = bob(x=x, y=y, s=s, body=FUR, mouth="o", es=1.15, brow=-0.6, t=t, **kw)
    walk(p, t + ph, 16, 0.5)
    return p


def draw_caveman(c, p, t, ph=0.0):
    draw_bob(c, p)
    hx, hy = head_pos(p); s = p["s"]
    c.new_path(); c.arc(hx, hy - 120 * s, 120 * s, math.pi, 2 * math.pi); c.set_source_rgb(*rgb("3B2414")); c.fill()
    for k in range(3):
        c.new_path(); c.arc(p["x"] - 60 * s + k * 60 * s, p["y"] - (240 + 40) * s, 14 * s, 0, 2 * math.pi); c.set_source_rgba(0, 0, 0, 0.35); c.fill()
    club(c, p["x"] + 150 * s * (-1 if p.get("mirror") else 1), p["y"] - 330 * s, (-0.6 + 0.7 * math.sin(t * 9 + ph)) * (-1 if p.get("mirror") else 1), 0.9 * s / 0.6)


def stone_bg(c, t):
    sky(c, rgb("FFB36B"), rgb("FFE7B8"))
    c.new_path(); c.move_to(-300, FLOOR)
    for k in range(-3, 14):
        c.line_to(k * 120, FLOOR - 380 - 120 * math.sin(k * 1.3))
    c.line_to(W + 300, FLOOR); c.close_path(); fill_out(c, CAVE, 8)
    c.new_path(); c.arc(300, FLOOR, 170, math.pi, 2 * math.pi); c.close_path(); c.set_source_rgb(0.12, 0.08, 0.05); c.fill()
    # Höhlenmalerei
    line(c, [(620, 1180), (700, 1160), (760, 1185)], 7, rgb("FFE2A8"))
    for k in range(3):
        line(c, [(840 + k * 40, 1180), (840 + k * 40, 1230)], 6, rgb("FFE2A8"))
    ground(c, rgb("C79A5B"))


def void_bg(c, t, warm=0.0):
    g = cairo.RadialGradient(540, 1000, 50, 540, 1000, 1400)
    g.add_color_stop_rgb(0, *tuple(lerp(a, b, warm) for a, b in zip(rgb("2A1E5C"), rgb("FFB46B"))))
    g.add_color_stop_rgb(1, *tuple(lerp(a, b, warm) for a, b in zip(rgb("05030F"), rgb("6B3A1A"))))
    c.rectangle(-900, -900, W + 1800, H + 1800); c.set_source(g); c.fill()
    for k in range(30):
        star(c, (k * 173) % 1180 - 50, (k * 311) % 1900, 5 + (k % 3) * 2, k, WHITE, 0.3 + 0.3 * math.sin(t * 2 + k))
    c.rectangle(-900, FLOOR, W + 1800, H + 900); c.set_source_rgba(0, 0, 0, 0.3); c.fill()


def kitchen_bg(c, t):
    c.rectangle(-900, -900, W + 1800, FLOOR + 900); c.set_source_rgb(*rgb("FFF1C9")); c.fill()
    for k in range(-6, 16):
        for j in range(0, 6):
            rrect(c, k * 120 + (j % 2) * 60, 900 + j * 100, 110, 90, 6); c.set_source_rgba(0.4, 0.7, 0.9, 0.15); c.fill()
    rrect(c, 640, 380, 330, 380, 12); fill_out(c, rgb("8B5A3C"), 10)
    c.rectangle(660, 400, 290, 340); c.set_source_rgb(*rgb("9FD0FF")); c.fill()
    c.new_path(); c.arc(870, 480, 50, 0, 2 * math.pi); fill_out(c, YEL, 6)
    line(c, [(805, 400), (805, 740)], 10, WOODD); line(c, [(660, 570), (950, 570)], 10, WOODD)
    rrect(c, -100, 1100, 520, FLOOR - 1100, 10); fill_out(c, rgb("E8E8E8"), 8)  # Herd
    for k in range(2):
        c.new_path(); c.arc(80 + k * 200, 1100, 60, math.pi, 2 * math.pi); c.set_source_rgb(*rgb("444444")); c.fill()
    c.rectangle(-900, FLOOR, W + 1800, H + 900); c.set_source_rgb(*rgb("D9A066")); c.fill()
    line(c, [(-900, FLOOR), (W + 900, FLOOR)], 6)


def pancakes(c, x, y, s, n=6, t=0.0, steam=1.0):
    c.save(); c.translate(x, y); c.scale(s, s)
    c.new_path(); c.save(); c.scale(1.7, 0.4); c.arc(0, 0, 120, 0, 2 * math.pi); c.restore(); fill_out(c, WHITE, 7)
    for k in range(n):
        c.new_path(); c.save(); c.translate(0, -20 - k * 30); c.scale(1.6, 0.42); c.arc(0, 0, 100, 0, 2 * math.pi); c.restore(); fill_out(c, PANC, 6)
    rrect(c, -40, -40 - n * 30, 80, 40, 10); fill_out(c, rgb("FFE88A"), 5)
    c.new_path(); c.move_to(-90, -30 - n * 30); c.curve_to(-60, 20 - n * 20, 60, 10 - n * 20, 100, -20 - n * 30); c.set_source_rgba(*rgb("B5651D"), 0.9); c.set_line_width(16); c.stroke()
    if steam > 0:
        for k in range(3):
            ph = (t * 0.7 + k / 3) % 1
            pts = [(-50 + k * 50 + 25 * math.sin(t * 3 + j + k), -70 - n * 30 - j * 30 - ph * 60) for j in range(6)]
            line(c, pts, 9, WHITE, 0.7 * steam * (1 - ph))
    c.restore()


def smell_lines(c, t, x0, y0, x1, y1, a=1.0):
    for k in range(3):
        pts = []
        for j in range(16):
            q = j / 15
            pts.append((lerp(x0, x1, q) + 30 * math.sin(q * 12 + t * 5 + k), lerp(y0, y1, q) + (k - 1) * 50 + 25 * math.sin(q * 9 - t * 4)))
        line(c, pts, 12, rgb("FFD08A"), 0.8 * a)


# ------------------------------------------------------------------ captions
CAPTIONS_RAW = [
    "Was wäre, wenn jede *Tür* dich in ein *anderes* *Jahrhundert* bringt?",
    "Bob öffnet seine *Zimmertür* – eine *Ritterburg!*",
    "Ein *rostiger* *Ritter* kracht zu *Boden!*",
    "Nächste Tür: die *Wüste* – eine *riesige* *Pyramide!*",
    "Ein *Kamel* klaut seine *Mütze!*",
    "Der *Wilde* *Westen!* Eine *Kutsche* rast auf ihn zu!",
    "Im *letzten* *Moment* – durch die *Saloon-Tür!*",
    "Alles *silbern:* *fliegende* *Autos* – das Jahr *3000!*",
    "*„Noch* *drei* *Türen.* Dann bleibst du *für* *immer* *hier.“*",
    "Bob denkt an *Mama,* sein *Bett,* an *Lena …*",
    "Tür eins: *Eiszeit!* Ein *Mammut* *niest* ihn *weg!*",
    "Tür zwei: *Steinzeit!* *Höhlenmenschen* mit *Keulen!*",
    "Die *letzte* *Tür.* Ganz *tief* *durchatmen …",
    "… und es riecht nach *Mamas* *Pfannkuchen!*",
    "*Zuhause!* *Nie* *wieder* fremde Türen!",
    "Doch hinter Mama steht … der *Ritter!*",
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


def year_tag(u, t, y, txt, col=YEL, t0=0.1):
    if u > t0 + 1.7:
        return
    SCR.append(lambda c: (c.save(), c.translate(540, 700), c.rotate(-0.05),
                          rrect(c, -230 * pop_in(u, t0), -70 * pop_in(u, t0), 460 * pop_in(u, t0), 130 * pop_in(u, t0), 30) if pop_in(u, t0) > 0.01 else None,
                          fill_out(c, rgb("1C2541"), 8) if pop_in(u, t0) > 0.01 else None,
                          c.restore(),
                          WT(c, txt, 540, 725, 90 * pop_in(u, t0), col, t, sw=10)))


# ------------------------------------------------------------------ Szenen
def S0(t, u, d):
    """Hook: Tür im Nichts, Zeit-Strudel, Jahreszahlen und Uhren fliegen heraus, Bob wird hineingezogen."""
    w, ui = [], []
    op = F(0, 0.2); pull = F(0, 0.7)
    ok = eio(prog(u, op, op + 0.5))
    w.append(lambda c: void_bg(c, t))
    w.append(lambda c: door(c, 640, FLOOR, 320, 600, ok, rgb("7E57C2"), inner=lambda c, x0, y0, ww, hh: vortex(c, x0 + ww / 2, y0 + hh / 2, 320, t), t=t, glowk=ok))
    if u > op:
        r = random.Random(4)
        for k, yr in enumerate(("1200", "3000", "1850", "-10000", "1969", "2500")):
            ph = (u - op) * 0.9 + k / 6
            q = ph % 1
            sx = 640 + (r.uniform(-1, 1) * 600) * q; sy = 1180 + (r.uniform(-1, 0.3) * 900) * q
            ui.append(lambda c, sx=sx, sy=sy, q=q, yr=yr, k=k: text_out(c, yr, sx, sy, 40 + 70 * q, (NEON, NEON2, YEL)[k % 3], a=clamp(1.3 - q), sw=8))
        for k in range(3):
            q = ((u - op) * 0.7 + k / 3) % 1
            ui.append(lambda c, q=q, k=k: clock_face(c, 640 + (k - 1) * 500 * q, 1180 - 700 * q, 30 + 70 * q, t, t * 3 + k))
    pq = prog(u, pull, d)
    p = bob(x=lerp(280, 600, ei(pq)), y=FLOOR + 10 - 200 * ei(pq), s=0.7 * (1 - 0.6 * ei(pq)), look=(1, -0.2), es=1.0 + 0.4 * (u > op), mouth="o" if u > op else "smile",
            brow=0.3 if u > op else None, brow_up=25 * (u > op), t=t, arm_l=-2.5 if u > pull else -0.3, arm_r=2.5 if u > pull else 1.4, rot=3 * ei(pq),
            leg_l=-0.5 * (u > pull), leg_r=0.5 * (u > pull))
    w.append(lambda c: draw_bob(c, p))
    if u > pull:
        SCR.append(lambda c: WT(c, "WOOOSCH!", 540, 980, 140 * pop_in(u, pull, 0.15), NEON, t, sw=18))
    label(u, t, op, "WAS WÄRE, WENN…", "JEDE TÜR = NEUE ZEIT?!", NEON)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[0] + op, 0.15, (0.8, 0.9, 1.0))],
                cam=dict(z=lerp(1.2, 0.95, eio(prog(u, 0, op))) + 0.25 * ei(pq), fx=lerp(540, 640, ei(pq)), fy=lerp(1050, 1150, ei(pq)), rot=0.03 * math.sin(t * 20) * (u > pull)))


def S1(t, u, d):
    """Kinderzimmer: Bob öffnet die Zimmertür – Burg dahinter – Schnitt: Bob steht in der Ritterburg."""
    w, ui = [], []
    op = F(1, 0.15); sw_ = F(1, 0.55)
    if u < sw_:
        ok = eio(prog(u, op, op + 0.5))
        w.append(lambda c: bedroom(c, t, night=0.0, moon=False))
        w.append(lambda c: door(c, 820, FLOOR, 300, 620, ok, WOODL, inner=lambda c, x0, y0, ww, hh: (c.save(), c.translate(x0 - 150, y0 - 300), c.scale(0.5, 0.5), castle_bg(c, t), c.restore()), t=t))
        p = bob(x=lerp(350, 600, eio(prog(u, 0, op))), y=FLOOR + 10, s=0.7, look=(1, -0.2), mouth="smile" if u < op + 0.3 else "o", es=1.0 + 0.35 * (u > op + 0.3), t=t,
                brow=0.3 if u > op + 0.3 else None, brow_up=20 * (u > op + 0.3))
        if u < op:
            walk(p, t)
        else:
            p.update(arm_r=1.5 - ok)
        w.append(lambda c: draw_bob(c, p)); w.append(lambda c: bob_cap(c, p))
        if u > op:
            SCR.append(lambda c: WT(c, "KNARR…", 820, 760, 100 * pop_in(u, op), WHITE, t, sw=14))
        cam = dict(z=lerp(0.9, 1.25, eio(prog(u, op, sw_))), fx=lerp(540, 760, eio(prog(u, op, sw_))), fy=lerp(1050, 1150, eio(prog(u, op, sw_))))
    else:
        w.append(lambda c: castle_bg(c, t))
        p = bob(x=540, y=FLOOR + 40, s=0.7, look=(0.7 * math.sin(t * 2.5), -0.4), mouth="o", ma=1.0, es=1.35, brow=0.3, brow_up=25, t=t,
                arm_l=-2.3 + 0.2 * math.sin(t * 8), arm_r=2.3 - 0.2 * math.sin(t * 8))
        w.append(lambda c: draw_bob(c, p)); w.append(lambda c: bob_cap(c, p))
        SCR.append(lambda c: WT(c, "EINE RITTERBURG?!", 540, 980, 110 * pop_in(u, sw_), YEL, t, sw=16))
        year_tag(u, t, 700, "JAHR 1250", YEL, sw_ + 0.2)
        cam = dict(z=lerp(1.1, 0.9, eio(prog(u, sw_, d))), fx=540, fy=1000)
    label(u, t, sw_, "BOB ÖFFNET SEINE TÜR…", "MITTELALTER!", YEL)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[1] + sw_, 0.2, (1, 1, 0.9))], cam=cam)


def S2(t, u, d):
    """Ritter stapft, stolpert, kracht scheppernd zu Boden, Helm rollt weg."""
    w, ui = [], []
    trip = F(2, 0.35); crash = F(2, 0.62)
    w.append(lambda c: castle_bg(c, t))
    kx = lerp(900, 640, eio(prog(u, 0, trip)))
    rot = -1.45 * ei(prog(u, trip, crash))
    stomp = 8 * abs(math.sin(t * 7)) * (u < trip)
    w.append(lambda c: knight(c, kx, FLOOR + 30 - stomp, 0.75, t, rot=rot, helmet=u < crash, look=(-0.8, 0.3)))
    if u > crash:
        hq = prog(u, crash, crash + 1.4)
        hx = lerp(kx - 600 * 0.75, 120, eo(hq)); hy = FLOOR - 60 - 140 * abs(math.sin(hq * 7)) * (1 - hq)
        w.append(lambda c: helmet_obj(c, hx, hy, 70, -hq * 10))
        SCR.append(lambda c: WT(c, "SCHEPPER!!", 540, 800, 160 * pop_in(u, crash, 0.15), ARMOR, t, sw=20))
        ui.append(lambda c: puff(c, t, ST[2] + crash, 380, FLOOR, 12, DUST, 0.9, 220))
        for k in range(5):
            q = prog(u, crash, crash + 0.9)
            ui.append(lambda c, k=k, q=q: rrect(c, 400 + (k - 2) * 160 * q, FLOOR - 100 - 400 * q + 600 * q * q, 30, 30, 6) if q < 1 else None)
    p = bob(x=230, y=FLOOR + 50, s=0.62, look=(1, -0.2), mouth="o" if u > trip else "line", es=1.0 + 0.4 * (u > crash), t=t,
            brow=0.4, brow_up=25 * (u > crash), arm_l=-0.3 - 2.0 * (u > crash), arm_r=0.3 + 2.0 * (u > crash))
    if u > crash:
        p["y"] -= 60 * abs(math.sin(prog(u, crash, crash + 0.4) * math.pi))
    w.append(lambda c: draw_bob(c, p)); w.append(lambda c: bob_cap(c, p))
    if u < trip:
        SCR.append(lambda c: WT(c, "STAPF! STAPF!", 760, 720, 100 * pop_in(u, 0.2), WHITE, t, sw=14))
    label(u, t, crash, "EIN RITTER IN RÜSTUNG…", "KRACHT ZU BODEN!", ARMOR)
    return dict(world=w, ui=ui, cam=dict(z=0.9, fx=540, fy=1000, rot=0.03 * math.sin(t * 40) * (crash < u < crash + 0.5)))


def S3(t, u, d):
    """Bob rennt durch eine Tür in der Burgmauer – Wüste mit Pyramiden."""
    w, ui = [], []
    thr = F(3, 0.3)
    if u < thr:
        w.append(lambda c: castle_bg(c, t))
        ok = eio(prog(u, 0.0, 0.4))
        w.append(lambda c: door(c, 800, FLOOR, 280, 560, ok, WOODD, inner=lambda c, x0, y0, ww, hh: (c.save(), c.translate(x0 - 250, y0 - 450), c.scale(0.55, 0.55), desert_bg(c, t), c.restore()), t=t))
        p = bob(x=lerp(250, 800, ei(prog(u, 0, thr))), y=FLOOR + 10, s=0.65, look=(1, 0), mouth="o", es=1.2, brow=0.5, t=t)
        walk(p, t, 22, 0.6)
        w.append(lambda c: draw_bob(c, p)); w.append(lambda c: bob_cap(c, p))
        ui.append(lambda c: speed_lines(c, t, 0.4, cx=800, cy=1100))
        cam = dict(z=lerp(0.9, 1.4, ei(prog(u, 0, thr))), fx=lerp(540, 800, ei(prog(u, 0, thr))), fy=lerp(1000, 1200, ei(prog(u, 0, thr))))
    else:
        w.append(lambda c: desert_bg(c, t))
        q = prog(u, thr, thr + 0.6)
        p = bob(x=lerp(-100, 420, eo(q)), y=FLOOR + 60, s=0.65, look=(0.6, -0.6) if q >= 1 else (1, 0), mouth="o", es=1.35, brow=0.3, brow_up=25, t=t,
                arm_l=-2.2 if q >= 1 else -0.3, arm_r=2.2 if q >= 1 else 0.3)
        if q < 1:
            walk(p, t, 22, 0.6)
        w.append(lambda c: draw_bob(c, p)); w.append(lambda c: bob_cap(c, p))
        SCR.append(lambda c: WT(c, "PYRAMIDEN!", 560, 880, 130 * pop_in(u, thr + 0.5), rgb("F2C46D"), t, sw=18))
        year_tag(u, t, 700, "ÄGYPTEN – 2500 v. Chr.", YEL, thr + 0.3)
        cam = dict(z=lerp(1.2, 0.9, eio(prog(u, thr, d))), fx=540, fy=1000)
    label(u, t, thr, "BOB RENNT DURCH DIE NÄCHSTE TÜR…", "DIE WÜSTE!", rgb("F2C46D"), a_size=80)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[3] + thr, 0.2, (1, 0.95, 0.7))], cam=cam)


def S4(t, u, d):
    """Kamel schnappt Bobs Mütze und galoppiert davon. Bob lacht/jammert."""
    w, ui = [], []
    snap = F(4, 0.3); run = F(4, 0.6)
    w.append(lambda c: desert_bg(c, t))
    cx = lerp(1300, 860, eo(prog(u, 0, snap))) if u < run else lerp(860, -700, ei(prog(u, run, d + 0.3)))
    gal = 25 * abs(math.sin(t * 12)) * (u > run)
    mir = u > run
    p = bob(x=380, y=FLOOR + 60, s=0.65, look=(1, -0.3) if u < run else (-0.6, -0.2), mouth="grin" if u < snap else "o", es=1.0 + 0.3 * (u > snap),
            brow=0.4 if u > snap else None, brow_up=20 * (u > snap), t=t, arm_l=-0.3, arm_r=0.3 if u < snap else 2.6)
    w.append(lambda c: draw_bob(c, p))
    if u < snap:
        w.append(lambda c: bob_cap(c, p))
    w.append(lambda c: camel(c, cx, FLOOR + 40 - gal, 0.85, t * (3 if u > run else 1), mirror=not mir, chew=0.5 * (u > snap)))
    if u > snap:
        hx = cx + (-1 if not mir else 1) * 0.85 * 380 + (-1 if not mir else 1) * 0.85 * 120
        hy = FLOOR + 40 - gal - 0.85 * 600
        w.append(lambda c: cap(c, hx, hy, 0.6, 0.3 * math.sin(t * 10)))
        SCR.append(lambda c: WT(c, "SCHNAPP!", 760, 700, 130 * pop_in(u, snap, 0.15), YEL, t, sw=18) if u < run + 0.4 else WT(c, "MEINE MÜTZE!!", 420, 780, 110 * pop_in(u, run + 0.4), CAPC, t, sw=16))
    if u > run:
        ui.append(lambda c: puff(c, t, ST[4] + run, cx, FLOOR + 20, 10, DUST, 1.0, 200))
    label(u, t, snap, "EIN KAMEL…", "KLAUT BOBS MÜTZE!", CAPC)
    return dict(world=w, ui=ui, cam=dict(z=0.85, fx=lerp(540, 460, eio(prog(u, run, d))), fy=1000))


def S5(t, u, d):
    """Wilder Westen: Steppenläufer, Kutsche rast frontal auf Bob zu."""
    w, ui = [], []
    door_t = 0.0; west = F(5, 0.08); coach = F(5, 0.45)
    w.append(lambda c: west_bg(c, t))
    w.append(lambda c: tumbleweed(c, (u * 500) % 1500 - 200, FLOOR + 20 - 60 * abs(math.sin(u * 6)), 70, u * 8))
    if u > coach:
        q = prog(u, coach, d + 0.3)
        sc = lerp(0.15, 1.3, q ** 2)
        w.append(lambda c: stagecoach(c, 560, lerp(FLOOR - 120, FLOOR + 380, q ** 2), sc, t))
        ui.append(lambda c: puff(c, t, ST[5] + coach + (t * 4 % 1) * 0, 560, FLOOR, 6, DUST, 0.8, 200 * sc))
    p = bob(x=540, y=FLOOR + 120, s=0.6, look=(0, 0.2) if u < coach else (0, -0.6), mouth="smile" if u < coach else "o", es=1.0 + 0.45 * (u > coach),
            brow=0.5 if u > coach else None, brow_up=30 * (u > coach), t=t, arm_l=-0.3 - 2.3 * (u > coach), arm_r=0.3 + 2.3 * (u > coach),
            sx=1 + 0.05 * math.sin(t * 40) * (u > coach))
    w.append(lambda c: draw_bob(c, p))
    if u > coach:
        SCR.append(lambda c: WT(c, "HÜÜÜ-HAA!", 540, 980, 130 * pop_in(u, coach + 0.2), rgb("FF6B35"), t, sw=18))
    year_tag(u, t, 700, "WILDER WESTEN – 1880", rgb("FF9E5E"), west)
    label(u, t, coach, "NÄCHSTE TÜR…", "EINE KUTSCHE RAST HERAN!", rgb("FF9E5E"))
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.9, 1.05, eio(prog(u, coach, d))), fx=540, fy=1050, rot=0.015 * math.sin(t * 30) * (u > coach)))


def S6(t, u, d):
    """Hechtsprung durch die Saloon-Pendeltür, Kutsche donnert vorbei."""
    w, ui = [], []
    jump = F(6, 0.2); through = F(6, 0.6)
    w.append(lambda c: west_bg(c, t))
    sw_ = math.sin((u - through) * 10) * math.exp(-(u - through) * 2) * 0.9 if u > through else 0.0
    w.append(lambda c: saloon(c, t, sw_, 640))
    q = prog(u, jump, through)
    bx = lerp(100, 640, q); by = lerp(FLOOR + 40, FLOOR - 200, q) - 250 * math.sin(math.pi * q)
    if u < through + 0.1:
        p = bob(x=bx, y=by, s=0.55, rot=1.3 * q, mouth="o", es=1.3, brow=0.5, t=t, arm_l=-2.6 * (u > jump), arm_r=2.6 * (u > jump) + 0.3, leg_l=-0.5, leg_r=0.5)
        w.append(lambda c: draw_bob(c, p))
    cq = prog(u, 0, through + 0.3)
    w.append(lambda c: (c.save(), c.translate(lerp(-600, 1700, cq), 0), stagecoach(c, 0, FLOOR + 260, 0.75, t), c.restore()))
    ui.append(lambda c: speed_lines(c, t, 0.6 * (u < through + 0.3), cx=540, cy=1200))
    if u > jump:
        SCR.append(lambda c: WT(c, "HECHTSPRUNG!", 540, 760, 130 * pop_in(u, jump), YEL, t, sw=18))
    if u > through:
        SCR.append(lambda c: WT(c, "QUIETSCH!", 820, 1000, 100 * pop_in(u, through), WHITE, t, sw=14))
    label(u, t, jump, "IM LETZTEN MOMENT…", "DURCH DIE SALOON-TÜR!", rgb("FF9E5E"))
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[6] + through + 0.3, 0.25, (0.7, 0.95, 1.0))],
                cam=dict(z=lerp(0.85, 1.0, eio(q)), fx=lerp(480, 620, eio(q)), fy=1050))


def S7(t, u, d):
    """Zukunftsstadt 3000: Silber-Türme, fliegende Autos, Roboter laufen vorbei, Bob staunt."""
    w, ui = [], []
    k1 = F(7, 0.3); k2 = F(7, 0.55); k3 = F(7, 0.8)
    w.append(lambda c: future_bg(c, t))
    for k, (yy, sp, col, dirn) in enumerate(((560, 300, NEON2, 1), (760, 420, YEL, -1), (420, 220, NEON, 1))):
        x = (t * sp + k * 500) % 1700 - 300
        if dirn < 0:
            x = W - x
        w.append(lambda c, x=x, yy=yy, col=col, dirn=dirn: flying_car(c, x, yy, 0.6, col, t, dirn))
    for k in range(2):
        rx = ((t * 120 + k * 700) % 1500) - 200
        w.append(lambda c, rx=rx: robot(c, rx, FLOOR + 80, 0.55, t, look=(1, 0), hop=10 * abs(math.sin(t * 8))))
    p = bob(x=540, y=FLOOR + 80, s=0.65, look=(0.8 * math.sin(t * 1.8), -0.6), mouth="o", es=1.4, brow=0.3, brow_up=30, t=t,
            arm_l=-0.4, arm_r=0.4, rot=0.05 * math.sin(t * 2))
    w.append(lambda c: draw_bob(c, p))
    for (tt, txt, x, y, col) in ((k1, "FLIEGENDE AUTOS!", 540, 700, NEON2), (k2, "ROBOTER!", 300, 840, NEON), (k3, "JAHR 3000!", 760, 980, YEL)):
        if u > tt:
            SCR.append(lambda c, tt=tt, txt=txt, x=x, y=y, col=col: WT(c, txt, x, y, 100 * pop_in(u, tt), col, t, sw=14))
    label(u, t, k1, "PLÖTZLICH IST ALLES SILBERN…", "DIE ZUKUNFT!", NEON, a_size=86)
    return dict(world=w, ui=ui, cam=dict(z=lerp(1.2, 0.85, eio(prog(u, 0, d))), fx=540, fy=lerp(1150, 980, eio(prog(u, 0, d)))))


def S8(t, u, d):
    """Kleiner Roboter rollt heran, Display zeigt 3, Warnung."""
    w, ui = [], []
    beep = F(8, 0.15); warn = F(8, 0.55)
    w.append(lambda c: future_bg(c, t))
    w.append(lambda c: (c.set_source_rgba(0.05, 0.05, 0.2, 0.35), c.rectangle(-900, -900, W + 1800, H + 1800), c.fill()))
    rx = lerp(1300, 720, eo(prog(u, 0, beep)))
    scr = "3" if u > beep else ""
    w.append(lambda c: robot(c, rx, FLOOR + 40, 1.0, t, screen=scr, look=(-1, 0.2), hop=20 * abs(math.sin(t * 10)) * (u < beep), arm=1.0 * (u > warn), sad=u > warn,
                              eye_col=NEON if u < warn else rgb("FF5A5A")))
    p = bob(x=280, y=FLOOR + 60, s=0.62, look=(1, 0), mouth="smile" if u < warn else "o", es=1.0 + 0.4 * (u > warn), brow=0.5 if u > warn else None, brow_up=25 * (u > warn), t=t,
            arm_l=-0.3, arm_r=0.3)
    w.append(lambda c: draw_bob(c, p))
    if u > beep:
        SCR.append(lambda c: WT(c, "PIEP! PIEP!", 760, 640, 100 * pop_in(u, beep), NEON, t, sw=14))
    if u > warn:
        SCR.append(lambda c: say(c, 600, 900, ["Noch 3 Türen…", "dann für IMMER hier!"], pop_in(u, warn), tail=(0.3, 1), size=54))
        IMPACTS.append((FA(8, 0.55), 0.3))
    label(u, t, warn, "EIN KLEINER ROBOTER…", "NOCH DREI TÜREN!", rgb("FF5A5A"))
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.4, 0, 0), 0.35 * prog(u, warn, warn + 0.5))],
                cam=dict(z=lerp(0.9, 1.1, eio(prog(u, warn - 0.5, warn + 0.5))), fx=lerp(540, 560, eio(prog(u, warn - 0.5, warn + 0.5))), fy=1050))


def S9(t, u, d):
    """Traurig: Bob sitzt in der Zukunftsstadt, Gedankenblasen Mama/Bett/Lena, Tränen."""
    w, ui = [], []
    t1, t2, t3 = F(9, 0.05), F(9, 0.25), F(9, 0.45)
    w.append(lambda c: future_bg(c, t))
    p = bob(x=540, y=FLOOR + 80, s=0.72, look=(0, -0.5), mouth="frown", tears=prog(u, 0.5, 2.5), tt=t, brow=0.8, t=t, sit=1.0, arm_l=-0.5, arm_r=0.5)
    w.append(lambda c: draw_bob(c, p))
    for (tt, kind, x, y) in ((t1, "mama", 220, 820), (t2, "bett", 540, 640), (t3, "lena", 860, 820)):
        a = pop_in(u, tt, 0.35)
        ui.append(lambda c, a=a, kind=kind, x=x, y=y: thought(c, x, y + 10 * math.sin(t * 2 + x), 150, a, kind, t))
    for k, (tt, x, y) in enumerate(((t1, 330, 1000), (t2, 540, 870), (t3, 750, 1000))):
        if u > tt:
            ui.append(lambda c, x=x, y=y: (c.new_path(), c.arc(x, y, 22, 0, 2 * math.pi), c.set_source_rgb(1, 1, 1), c.fill()))
    if u > F(9, 0.7):
        SCR.append(lambda c: WT(c, "ICH WILL NACH HAUSE…", 540, 1600, 90 * pop_in(u, F(9, 0.7)), TEAR, t, sw=14))
    label(u, t, F(9, 0.7), "BOB DENKT AN ZUHAUSE…", "", TEAR)
    return dict(world=w, ui=ui, post=[lambda c: B.sad_overlay(c, 0.25) if hasattr(B, "sad_overlay") else None, lambda c: vignette(c, (0.02, 0.05, 0.2), 0.5)],
                cam=dict(z=lerp(0.85, 0.95, eio(prog(u, 0, d))), fx=540, fy=lerp(1000, 960, eio(prog(u, 0, d)))))


def S10(t, u, d):
    """Eiszeit: Mammut holt Luft – HATSCHI – Bob fliegt quer durchs Bild."""
    w, ui = [], []
    pre = F(10, 0.4); sn = F(10, 0.6)
    w.append(lambda c: ice_bg(c, t))
    w.append(lambda c: snowfall(c, t, 1.0, 50))
    pk = clamp((u - pre) / (sn - pre)) if u < sn else 0.0
    sk = eback(prog(u, sn, sn + 0.3)) * (1 - prog(u, sn + 1.2, sn + 1.8))
    w.append(lambda c: mammoth(c, 830, FLOOR + 40, 0.8, t, sneeze=sk, pre=pk))
    if u < sn:
        p = bob(x=380, y=FLOOR + 50, s=0.6, look=(1, -0.5), mouth="o", es=1.2, brow=0.4, t=t, arm_l=-0.4, arm_r=0.4, sx=1 + 0.04 * math.sin(t * 30))
    else:
        q = prog(u, sn, d)
        p = bob(x=lerp(380, -250, eo(q)), y=lerp(FLOOR - 100, 600, eo(q)) + 500 * q * q, s=0.6, rot=-q * 9, mouth="o", es=1.3, t=t, center=True,
                arm_l=-2.6, arm_r=2.6, leg_l=-0.6, leg_r=0.6)
    w.append(lambda c: draw_bob(c, p))
    if u > sn:
        ui.append(lambda c: puff(c, t, ST[10] + sn, 420, 1150, 14, WHITE, 1.0, 320))
        for k in range(8):
            q = prog(u, sn, sn + 1.0)
            ui.append(lambda c, k=k, q=q: (c.new_path(), c.arc(500 - 700 * q + 40 * math.sin(k), 1150 + (k - 4) * 60 * q, 16, 0, 2 * math.pi), c.set_source_rgba(1, 1, 1, 0.9 * (1 - q)), c.fill()))
        SCR.append(lambda c: WT(c, "HATSCHIII!!", 540, 760, 170 * pop_in(u, sn, 0.15), rgb("BDE9FF"), t, sw=20))
    elif u > pre:
        SCR.append(lambda c: WT(c, "HAA… HAAA…", 700, 760, 110 * pop_in(u, pre), WHITE, t, sw=16))
    year_tag(u, t, 700, "EISZEIT", rgb("BDE9FF"), 0.1)
    label(u, t, sn, "TÜR EINS: DIE EISZEIT…", "DAS MAMMUT NIEST!", rgb("BDE9FF"))
    return dict(world=w, ui=ui, cam=dict(z=0.85, fx=lerp(540, 420, eio(prog(u, sn, d))), fy=1000, rot=0.03 * math.sin(t * 40) * (sn < u < sn + 0.5)))


def S11(t, u, d):
    """Steinzeit: Höhlenmenschen jagen Bob mit Keulen (Seitenscroll)."""
    w, ui = [], []
    chase = F(11, 0.35)
    scroll = (u * 600) % 1200 if u > chase else 0
    def bg(c):
        c.save(); c.translate(-scroll * 0.3, 0); stone_bg(c, t); c.save(); c.translate(1200, 0); stone_bg(c, t); c.restore(); c.restore()
    w.append(bg)
    if u < chase:
        p = bob(x=540, y=FLOOR + 60, s=0.6, look=(-0.9, -0.2), mouth="smile", t=t, arm_r=1.6 + 0.4 * math.sin(t * 10), arm_l=-0.3)
        w.append(lambda c: draw_bob(c, p))
        for k in range(3):
            cp = caveman(120 + k * 70, FLOOR + 40 - k * 30, 0.55 - 0.04 * k, 0, mirror=False, look=(1, 0))
            cp.update(leg_l=0, leg_r=0)
            w.append(lambda c, cp=cp, k=k: draw_caveman(c, cp, 0, k))
        SCR.append(lambda c: WT(c, "ÄHM… HALLO?", 640, 940, 100 * pop_in(u, 0.3), WHITE, t, sw=14))
    else:
        p = bob(x=820, y=FLOOR + 60, s=0.6, look=(-1, 0), mouth="o", es=1.3, brow=0.6, t=t)
        walk(p, t, 24, 0.7)
        w.append(lambda c: draw_bob(c, p))
        for k in range(3):
            cp = caveman(120 + k * 200 + 30 * math.sin(t * 3 + k), FLOOR + 50 + (k % 2) * 30, 0.6, t, ph=k, look=(1, 0))
            w.append(lambda c, cp=cp, k=k: draw_caveman(c, cp, t, k))
        ui.append(lambda c: speed_lines(c, t, 0.5, cx=900, cy=1100))
        SCR.append(lambda c: WT(c, "UGA! UGA!", 340, 940, 130 * pop_in(u, chase), rgb("FFB36B"), t, sw=18))
        SCR.append(lambda c: WT(c, "HIIILFE!", 820, 1000, 110 * pop_in(u, chase + 0.4), WHITE, t, sw=16) if u > chase + 0.4 else None)
    year_tag(u, t, 700, "STEINZEIT", rgb("FFB36B"), 0.1)
    label(u, t, chase, "TÜR ZWEI: DIE STEINZEIT…", "HÖHLENMENSCHEN MIT KEULEN!", rgb("FFB36B"), b_size=90)
    return dict(world=w, ui=ui, cam=dict(z=0.9, fx=540, fy=1030, rot=0.01 * math.sin(t * 20) * (u > chase)))


def S12(t, u, d):
    """Letzte Tür im Nichts: Bob schließt die Augen, atmet tief durch (Herzschlag)."""
    w, ui = [], []
    eyes = F(12, 0.35)
    breathe = 1 + 0.06 * math.sin(max(0, u - eyes) * 2.5) * (u > eyes)
    w.append(lambda c: void_bg(c, t))
    w.append(lambda c: door(c, 760, FLOOR, 300, 600, 0.0, rgb("FFD08A"), t=t, glowk=0.6 + 0.3 * math.sin(t * 3), num="?"))
    p = bob(x=380, y=FLOOR + 30, s=0.72, look=(1, 0), mouth="line" if u < eyes else "o", ma=0.5, blink=1.0 if u < eyes else 0.05, brow=0.6, t=t, sy=breathe, sx=breathe,
            arm_l=-0.3, arm_r=0.3)
    w.append(lambda c: draw_bob(c, p))
    beat = 1 + 0.15 * max(0, math.sin(t * 7)) ** 8
    ui.append(lambda c: heart(c, 540, 700, 1.1 * beat, RED, 0.6) if u > 0.4 else None)
    if u > eyes:
        SCR.append(lambda c: WT(c, "EIN… AUS…", 380, 920, 100 * pop_in(u, eyes + 0.3), WHITE, t, sw=14))
    label(u, t, eyes, "DIE LETZTE TÜR…", "GANZ TIEF DURCHATMEN…", rgb("FFD08A"))
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0, 0, 0), 0.5)],
                cam=dict(z=lerp(0.85, 1.15, eio(prog(u, 0, d))), fx=lerp(540, 520, eio(prog(u, 0, d))), fy=lerp(1050, 1050, 0)))


def S13(t, u, d):
    """Tür öffnet sich, warmes Licht, Duftlinien von Pfannkuchen, Bob schnuppert, Augen auf."""
    w, ui = [], []
    op = F(13, 0.1); smell = F(13, 0.45)
    ok = eio(prog(u, op, op + 0.6))
    w.append(lambda c: void_bg(c, t, warm=0.6 * ok))
    w.append(lambda c: door(c, 760, FLOOR, 300, 600, ok, rgb("FFD08A"), inner=lambda c, x0, y0, ww, hh: (c.save(), c.translate(x0 - 200, y0 - 330), c.scale(0.6, 0.6), kitchen_bg(c, t), pancakes(c, 380, 1300, 1.0, 6, t), c.restore()), t=t, glowk=0.8 * ok))
    p = bob(x=380, y=FLOOR + 30, s=0.72, look=(1, -0.2), mouth="smile" if u > smell else "o", ma=0.6, blink=0.05 if u < smell else 1.0, happy=u > smell + 0.6,
            brow=-0.2 if u > smell else 0.5, t=t, head_rot=0.08 * math.sin(t * 6) * (u > smell), arm_l=-0.3, arm_r=0.3, rot=0.0)
    w.append(lambda c: draw_bob(c, p))
    if u > smell:
        ui.append(lambda c: smell_lines(c, t, 760, 1100, 420, 820, prog(u, smell, smell + 0.5)))
        SCR.append(lambda c: WT(c, "SCHNUPPER…", 540, 640, 110 * pop_in(u, smell), rgb("FFD08A"), t, sw=16))
        if u > smell + 0.8:
            SCR.append(lambda c: WT(c, "PFANNKUCHEN!!", 540, 800, 130 * pop_in(u, smell + 0.8), YEL, t, sw=18))
    label(u, t, smell, "ER ÖFFNET SIE…", "ES RIECHT NACH ZUHAUSE!", rgb("FFD08A"))
    return dict(world=w, ui=ui, cam=dict(z=lerp(1.1, 0.95, eio(prog(u, op, d))), fx=540, fy=1050))


def S14(t, u, d):
    """Zuhause: Bob umarmt die Tür, Herzen, schwört – Mütze ist auch wieder da? nein."""
    w, ui = [], []
    hug = F(14, 0.25); swear = F(14, 0.6)
    w.append(lambda c: bedroom(c, t, night=0.0, moon=False))
    w.append(lambda c: door(c, 700, FLOOR, 300, 620, 0.0, WOODL, t=t))
    bx = lerp(300, 560, eo(prog(u, 0, hug)))
    p = bob(x=bx, y=FLOOR + 30, s=0.72, look=(1, 0), mouth="grin", happy=True, t=t, blush=0.5,
            arm_l=-0.3 if u < hug else 1.6, arm_r=0.3 if u < hug else 2.0, rot=0.08 * math.sin(t * 5) * (u > hug))
    if u < hug:
        walk(p, t, 18, 0.5)
    if u > swear:
        p.update(arm_r=3.0, arm_l=-0.3, look=(-0.3, -0.3), mouth="grin", rot=0.0)
    w.append(lambda c: draw_bob(c, p))
    if u > hug:
        ui.append(lambda c: hearts_burst(c, t, ST[14] + hug, 620, 900, 10))
        SCR.append(lambda c: WT(c, "ZUHAUSE!!", 540, 700, 140 * pop_in(u, 0.1), YEL, t, sw=18))
    if u > swear:
        SCR.append(lambda c: say(c, 360, 900, ["Nie wieder", "fremde Türen!"], pop_in(u, swear), tail=(0.2, 1), size=58))
    label(u, t, hug, "ZUHAUSE!", "BOB UMARMT DIE TÜR!", PINK)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[14], 0.2, (1, 0.95, 0.8))], cam=dict(z=lerp(0.9, 1.0, eio(prog(u, 0, d))), fx=560, fy=1050))


def S15(t, u, d):
    """TWIST: Küche, Mama mit Pfannkuchen-Turm, dahinter taucht der Ritter mit Gabel auf."""
    w, ui = [], []
    call = F(15, 0.1); peek = F(15, 0.48); ask = F(15, 0.68)
    w.append(lambda c: kitchen_bg(c, t))
    rrect_tbl = lambda c: (rrect(c, 120, 1240, 840, 50, 12), fill_out(c, WOODD, 8), rrect(c, 160, 1290, 40, FLOOR - 1290, 8), fill_out(c, WOODD, 6), rrect(c, 880, 1290, 40, FLOOR - 1290, 8), fill_out(c, WOODD, 6))
    if u > peek:
        kq = eo(prog(u, peek, peek + 0.5))
        w.append(lambda c: knight(c, lerp(1250, 830, kq), FLOOR + 10, 0.72, t, rot=-0.15 * (1 - kq), look=(-0.6, 0.3), visor=1.0 if u > ask else 0.0,
                                  fork=u > ask, wave=0.0, happy=u > ask))
    pm = mama(x=660, y=FLOOR + 20, s=0.72, look=(-0.8, 0) if u < peek + 0.8 else (0.8, -0.2), mouth="grin" if u < peek + 0.8 else "o", es=1.0 + 0.3 * (u > peek + 0.8),
              t=t, arm_l=-1.5, arm_r=0.4)
    w.append(lambda c: draw_mama(c, pm))
    w.append(rrect_tbl)
    w.append(lambda c: pancakes(c, 400, 1240, 0.6, 6, t))
    pb = bob(x=230, y=FLOOR + 60, s=0.62, look=(1, -0.2), mouth="grin" if u < peek + 0.4 else "o", es=1.0 + 0.45 * (u > peek + 0.4), brow=0.5 if u > peek + 0.4 else None,
             brow_up=30 * (u > peek + 0.4), t=t, arm_l=-0.3 - 2.3 * (u > ask), arm_r=0.3 + 2.3 * (u > ask))
    w.append(lambda c: draw_bob(c, pb))
    if call < u < peek:
        SCR.append(lambda c: say(c, 640, 700, ["Frühstück!"], pop_in(u, call), tail=(0, 1), size=62))
    if u > ask:
        SCR.append(lambda c: say(c, 700, 640, ["Gibt's noch", "Pfannkuchen?"], pop_in(u, ask), tail=(0.3, 1), size=58))
        IMPACTS.append((FA(15, 0.68), 0.5))
        SCR.append(lambda c: WT(c, "DER RITTER?!", 320, 880, 120 * pop_in(u, ask + 0.4), ARMOR, t, sw=18) if u > ask + 0.4 else None)
    label(u, t, peek, "MAMA RUFT ZUM FRÜHSTÜCK…", "DOCH HINTER IHR…", ARMOR)
    zz = eio(prog(u, peek, ask))
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[15] + ask, 0.12)],
                cam=dict(z=lerp(0.85, 1.1, zz), fx=lerp(540, 700, zz), fy=lerp(1050, 1000, zz), rot=0.02 * math.sin(t * 35) * (ask < u < ask + 0.5)))


def S16(t, u, d):
    schreib = F(16, 0.62)
    folge = F(16, 0.85)
    w = [lambda c: void_bg(c, t), lambda c: vortex(c, 540, 1000, 520, t, 0.6)]
    kq = prog(u, 0, 0.3)

    def endcard(c):
        c.set_source_rgba(0.02, 0.02, 0.1, 0.65 * kq); c.paint()
        s1 = max(0.001, eback(prog(u, 0.05, 0.35)))
        text_out(c, "In welches", 540, 430, 90 * s1, WHITE, sw=14)
        text_out(c, "JAHRHUNDERT", 540, 550, 112 * s1, NEON, sw=14)
        text_out(c, "würdest DU gehen?", 540, 670, 84 * s1, YEL, sw=14)
        s2 = max(0.001, eback(prog(u, 0.4, 0.7)))
        p = bob(x=330, y=1300, s=0.5 * s2, mouth="grin", happy=math.sin(t * 2) > 0.6, arm_l=-0.3, arm_r=2.5 + 0.3 * math.sin(t * 9), t=t)
        draw_bob(c, p); bob_cap(c, p)
        knight(c, 780, 1300, 0.42 * s2, t, visor=1.0, happy=True, fork=True)
        text_out(c, "Schreib's in die Kommentare!", 540, 1390, 56 * max(0.001, eback(prog(u, schreib, schreib + 0.3))), YEL)
        s4 = max(0.001, eback(prog(u, folge, folge + 0.3)))
        pul = 1 + 0.06 * math.sin(max(0, u - folge - 0.3) * 8)
        c.save(); c.translate(540, 1530); c.scale(s4 * pul, s4 * pul)
        rrect(c, -330, -75, 660, 150, 75); fill_out(c, RED, 8)
        c.restore()
        text_out(c, "+ Folge Bob", 540, 1555, 72 * s4 * pul, WHITE, sw=10)
    return dict(world=w, ui=[], cam=dict(z=0.85, fx=540, fy=1000), post=[endcard])


FNS = [S0, S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16]
BASE_IMPACTS = [(FA(0, 0.7), 0.4), (FA(1, 0.55), 0.3), (FA(2, 0.62), 1.0), (FA(3, 0.3), 0.3), (FA(4, 0.3), 0.3),
                (FA(6, 0.6), 0.5), (FA(10, 0.6), 0.9), (FA(11, 0.35), 0.3), (FA(14, 0.25), 0.2)]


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
        os.makedirs("stills52", exist_ok=True)
        for ts in sys.argv[2:]:
            render_png(float(ts), f"stills52/f_{float(ts):05.2f}.png")
    elif sys.argv[1] == "st":
        print(ST, DUR)
    elif sys.argv[1] == "sheet":
        os.makedirs("stills52", exist_ok=True)
        ts = []
        for i in range(len(FNS)):
            for f in (0.3, 0.85):
                ts.append(round(ST[i] + f * (ST[i + 1] - ST[i]), 2))
        for tt in ts:
            render_png(tt, f"stills52/s_{tt:06.2f}.png")
        print(" ".join(f"stills52/s_{tt:06.2f}.png" for tt in ts))
    else:
        render_range(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
