#!/usr/bin/env python3
"""Was wäre, wenn Bobs Fahrrad eines Morgens sprechen kann – und nur noch dorthin fährt, wo es selbst hin will? (>60 s)

Neu: sprechendes Fahrrad „Flitzer“ (türkis, Gesichts-Schild am Lenker, Klingel, gähnt, weint, nass),
Dreirad „Klingel“ (rosa, verbeult + Rost, später blitzblank), Bergab-Straße mit Schul-Schild,
Wochenmarkt mit gestreiften Markisen, Apfel-/Tomaten-Kisten, Gemüsehändler mit Besen,
See mit Holzsteg + Schilf, empörte Enten, Rost-Zaun mit Wellblech, Schrottplatz am Tag,
Raupen-Kran mit Kevin im Führerhaus + Riesenmagnet (Funken), Reifenberge + Autowracks (Scroll-Jagd),
Schrottpresse, Kevin am Gürtel baumelnd, Abend-Garage mit Lochwand + Werkzeug, Papas altes Auto mit Gesicht.
Twist: Papas Auto räuspert sich – es will auch mal selbst bestimmen."""
import sys, os, math, random, subprocess
import cairo
import bob as B
from bob import (W, H, FPS, FLOOR, rgb, clamp, lerp, prog, eo, ei, eio, eback, bob, walk, draw_bob,
                 sparkle, heart, text_out, rrect, fill_out, line, background, head_pos, hearts_burst,
                 star, OUT, WHITE, YEL, GOLD, GREEN, GREY, RED, BLUE, PINK, FONT)
from bob12 import vignette
from bob13 import flash
from bob14 import say, pop_in, wobble_text
from bob25 import lerp_c
from bob35 import puff
from bob41 import speed_lines
from bob44 import glow
from bob60 import kevin, hand, bulb, KEV, WOOD, WOOD2, sky, cloud, town
from bob62 import confetti
from bob63 import ring_fx
from bob32 import duck
from bob43 import apple
from bob47 import broom
from bob49 import junk_pile

try:
    from vo66_segments import SEGS
except Exception:
    SEGS = [(i * 4.0, i * 4.0 + 3.8) for i in range(18)]

NS = len(SEGS)
PADS = [0.5] * (NS - 1) + [1.8]
VO_DELAY = 0.05
ST = [0.0]
for (a, b), pd in zip(SEGS, PADS):
    ST.append(round(ST[-1] + (b - a) + pd, 2))
DUR = ST[-1]


def F(i, f):
    return VO_DELAY + f * (SEGS[i][1] - SEGS[i][0])


def FA(i, f):
    return ST[i] + F(i, f)


def V(i, v):
    return VO_DELAY + (v - SEGS[i][0])


def VA(i, v):
    return ST[i] + V(i, v)


def D(p):
    return lambda c: draw_bob(c, p)


COLS = [RED, YEL, BLUE, GREEN, PINK, rgb("FF9F43"), rgb("4ECDC4"), rgb("C7B5FF")]
TEAL = rgb("1FC8B8"); TEAL2 = rgb("12A092")
KPINK = rgb("FF8FC0"); RUST = rgb("B5651D")
WATER = rgb("4FA8E8"); WATER2 = rgb("2F7FC4")
CRANEY = rgb("FFB81C"); STEELG = rgb("5B6170")
VEND = rgb("A1724E")
OLDCAR = rgb("D9A05B")


# ------------------------------------------------------------------ Figuren-Requisiten
def face_plate(c, cx, cy, w, h, t, look=(0, 0), mouth="smile", blink=1.0, ma=1.0, tear=0.0, happy=False, brow=0.0, col=WHITE, angry=0.0, wet=0.0):
    rrect(c, cx - w / 2, cy - h / 2, w, h, h * 0.45); fill_out(c, col, 7)
    ex = w * 0.2; ey = cy - h * 0.1; er = h * 0.2
    for sg in (-1, 1):
        x = cx + sg * ex
        if happy:
            c.new_path(); c.arc(x, ey + er * 0.4, er * 0.9, math.pi * 1.1, math.pi * 1.9)
            c.set_source_rgb(*OUT); c.set_line_width(7); c.stroke()
        else:
            bl = max(0.08, blink)
            c.new_path(); c.save(); c.translate(x, ey); c.scale(er, er * 1.15 * bl); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore()
            fill_out(c, WHITE, 5)
            if bl > 0.3:
                c.new_path(); c.arc(x + look[0] * er * 0.45, ey + look[1] * er * 0.45, er * 0.5, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
                c.new_path(); c.arc(x + look[0] * er * 0.45 + er * 0.18, ey + look[1] * er * 0.45 - er * 0.2, er * 0.16, 0, 2 * math.pi); c.set_source_rgb(1, 1, 1); c.fill()
        if brow or angry:
            b = brow - angry
            line(c, [(x - er, ey - er * 1.5 - sg * b * er * 0.5), (x + er, ey - er * 1.5 + sg * b * er * 0.5)], 6)
    my = cy + h * 0.27
    if mouth == "smile":
        c.new_path(); c.arc(cx, my - h * 0.1, w * 0.16, 0.2 * math.pi, 0.8 * math.pi); c.set_source_rgb(*OUT); c.set_line_width(6); c.stroke()
    elif mouth == "grin":
        c.new_path(); c.arc(cx, my - h * 0.08, w * 0.17, 0, math.pi); c.close_path(); fill_out(c, rgb("C0392B"), 5)
    elif mouth == "frown":
        c.new_path(); c.arc(cx, my + h * 0.1, w * 0.13, 1.2 * math.pi, 1.8 * math.pi); c.set_source_rgb(*OUT); c.set_line_width(6); c.stroke()
    elif mouth == "o":
        c.new_path(); c.save(); c.translate(cx, my); c.scale(w * 0.07 * ma, h * 0.12 * ma); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); fill_out(c, rgb("7A1F1F"), 4)
    elif mouth == "yawn":
        c.new_path(); c.save(); c.translate(cx, my); c.scale(w * 0.12, h * 0.2 * ma); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); fill_out(c, rgb("7A1F1F"), 5)
    elif mouth == "wavy":
        c.new_path(); c.move_to(cx - w * 0.15, my)
        for k in range(1, 7):
            c.line_to(cx - w * 0.15 + k * w * 0.05, my + (6 if k % 2 else -6))
        c.set_source_rgb(*OUT); c.set_line_width(5); c.stroke()
    else:
        line(c, [(cx - w * 0.12, my), (cx + w * 0.12, my)], 6)
    if tear > 0.01:
        for sg in (-1, 1):
            q = (t * 0.9 + (0.5 if sg > 0 else 0)) % 1
            x = cx + sg * ex + sg * er * 0.6; y = ey + er + q * h * 0.9
            c.new_path(); c.arc(x, y, er * 0.35, 0, 2 * math.pi); c.set_source_rgba(0.43, 0.78, 1.0, tear * (1 - q * 0.6)); c.fill()
    if wet > 0.01:
        for k in range(3):
            q = (t * 1.3 + k * 0.33) % 1
            c.new_path(); c.arc(cx - w * 0.45 + k * w * 0.45, cy + h * 0.5 + q * 60, 7, 0, 2 * math.pi); c.set_source_rgba(0.5, 0.8, 1, wet * (1 - q)); c.fill()


def wheel(c, x, y, r, spin, col=OUT, w=16, hub=GREY):
    c.new_path(); c.arc(x, y, r, 0, 2 * math.pi); c.set_source_rgb(*col); c.set_line_width(w); c.stroke()
    c.new_path(); c.arc(x, y, r - w * 0.7, 0, 2 * math.pi); c.set_source_rgba(1, 1, 1, 0.25); c.set_line_width(3); c.stroke()
    for k in range(6):
        an = k * math.pi / 3 + spin
        line(c, [(x, y), (x + math.cos(an) * (r - 8), y + math.sin(an) * (r - 8))], 4, hub)
    c.new_path(); c.arc(x, y, 12, 0, 2 * math.pi); fill_out(c, hub, 3)


def flitzer(c, x, y, s, t, spin=0.0, rot=0.0, shine=0.0, **face):
    """Sprechendes Fahrrad. y = Bodenlinie unter den Rädern."""
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    for wx in (-170, 170):
        wheel(c, wx, -110, 110, spin)
    line(c, [(-170, -110), (-40, -270), (120, -270), (170, -110)], 20, TEAL)
    line(c, [(-40, -270), (0, -110), (-170, -110)], 20, TEAL)
    line(c, [(0, -110), (120, -270)], 20, TEAL)
    c.new_path(); c.arc(0, -110, 26, 0, 2 * math.pi); fill_out(c, GREY, 4)
    line(c, [(-40, -270), (-60, -320)], 12, OUT); rrect(c, -125, -342, 130, 32, 15); fill_out(c, OUT, 4)
    line(c, [(120, -270), (140, -360), (95, -385)], 12, OUT)
    # Klingel am Lenker
    c.new_path(); c.arc(112, -392, 16, math.pi, 2 * math.pi); c.close_path(); fill_out(c, GOLD, 4)
    # Schutzblech
    c.new_path(); c.arc(170, -110, 130, math.pi * 1.15, math.pi * 1.6); c.set_source_rgb(*TEAL2); c.set_line_width(12); c.stroke()
    face_plate(c, 215, -315, 185, 145, t, **face)
    if shine > 0.01:
        for k in range(4):
            sparkle(c, -180 + k * 130 + 20 * math.sin(t * 3 + k), -260 - 60 * math.sin(t * 2 + k * 1.7), 22, shine * (0.5 + 0.5 * math.sin(t * 6 + k)))
    c.restore()


def rider(bx, by, bs, t, spin=0.0, **kw):
    d = dict(x=bx - 42 * bs, y=by - 270 * bs, s=0.917 * bs, t=t, sit=1.0, arm_l=1.3, arm_r=1.35, look=(1, 0),
             leg_l=0.35 * math.sin(spin), leg_r=-0.35 * math.sin(spin))
    d.update(kw)
    return bob(**d)


def klingel(c, x, y, s, t, spin=0.0, rot=0.0, rust=1.0, shine=0.0, **face):
    """Kleines Dreirad. y = Boden."""
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    wheel(c, -95, -55, 55, spin * 1.4, w=14)
    wheel(c, -135, -55, 55, spin * 1.4, w=14)
    line(c, [(-115, -55), (-40, -150), (90, -85)], 20, KPINK)
    line(c, [(-40, -150), (40, -190)], 20, KPINK)
    wheel(c, 90, -85, 85, spin, w=15)
    line(c, [(90, -85), (70, -230), (30, -250)], 12, OUT)
    rrect(c, -95, -182, 100, 28, 13); fill_out(c, OUT, 4)
    c.new_path(); c.arc(40, -262, 12, math.pi, 2 * math.pi); c.close_path(); fill_out(c, rgb("D8D8E0"), 3)
    if rust > 0.01:
        r = random.Random(4)
        for k in range(6):
            px, py = r.choice([(-80, -110), (0, -170), (40, -120), (-10, -130), (60, -100), (-60, -150)])
            c.new_path(); c.arc(px + r.uniform(-8, 8), py, r.uniform(8, 14), 0, 2 * math.pi); c.set_source_rgba(*RUST, 0.85 * rust); c.fill()
        line(c, [(-20, -160), (0, -150), (-10, -140)], 4, OUT, rust)
    face_plate(c, 95, -210, 105, 85, t, col=rgb("FFF0F6"), **face)
    if shine > 0.01:
        for k in range(3):
            sparkle(c, -120 + k * 110, -200 - 40 * math.sin(t * 2 + k), 16, shine * (0.5 + 0.5 * math.sin(t * 6 + k)))
    c.restore()


def magnet(c, x, y, s, t, on=1.0):
    c.save(); c.translate(x, y); c.scale(s, s)
    line(c, [(0, -90), (-70, -30)], 6); line(c, [(0, -90), (70, -30)], 6)
    rrect(c, -120, -40, 240, 70, 14); fill_out(c, rgb("3A3F4E"), 7)
    rrect(c, -120, 20, 240, 28, 10); fill_out(c, RED, 6)
    text_out(c, "N", -70, 8, 34, WHITE, sw=0); text_out(c, "S", 70, 8, 34, WHITE, sw=0)
    if on > 0.01:
        r = random.Random(int(t * 12))
        for k in range(4):
            x0 = r.uniform(-110, 110)
            pts = [(x0, 48)]
            for j in range(4):
                pts.append((x0 + r.uniform(-24, 24), 48 + (j + 1) * 26))
            line(c, pts, 5, rgb("8FE3FF"), on)
    c.restore()


CR_PIV = (60, -330)


def crane_tip(x, base, s, ang, L=900):
    px, py = x + CR_PIV[0] * s, base + CR_PIV[1] * s
    return px + math.cos(ang) * L * s, py - math.sin(ang) * L * s


def crane(c, x, base, s, t, ang=0.9, cable=300, drv=None, on=1.0, L=900, rumble=0.0, tread=0.0, mag=True):
    """Raupenkran. drv = Kevin-Figur (Koordinaten relativ zum Führerhaus-Fenster, wird geclippt)."""
    ry = rumble * 4 * math.sin(t * 50)
    c.save(); c.translate(x, base + ry); c.scale(s, s)
    # Raupe
    rrect(c, -330, -110, 660, 110, 55); fill_out(c, rgb("2E2E38"), 8)
    for k in range(7):
        wheel(c, -270 + k * 90, -55, 36, tread + k, col=rgb("4A4A58"), w=10)
    # Aufbau
    rrect(c, -290, -330, 560, 230, 20); fill_out(c, CRANEY, 8)
    for k in range(5):
        c.new_path(); c.move_to(-280 + k * 110, -100); c.line_to(-230 + k * 110, -150); c.line_to(-180 + k * 110, -100); c.close_path(); c.set_source_rgb(*OUT); c.fill()
    # Führerhaus
    rrect(c, -260, -600, 280, 290, 18); fill_out(c, CRANEY, 8)
    c.save(); rrect(c, -230, -570, 220, 170, 14); c.clip()
    c.rectangle(-240, -580, 240, 190); c.set_source_rgb(*rgb("BFE6FF")); c.fill()
    if drv is not None:
        d = dict(drv); d.update(x=-120 + d.get("x", 0), y=-250 + d.get("y", 0))
        draw_bob(c, d)
    line(c, [(-200, -560), (-170, -460)], 10, WHITE, 0.5)
    c.restore()
    rrect(c, -230, -570, 220, 170, 14); c.set_source_rgb(*OUT); c.set_line_width(8); c.stroke()
    text_out(c, "SCHROTT-KEV", 5, -180, 52, OUT, sw=0)
    c.restore()
    # Ausleger (Gitter)
    px, py = x + CR_PIV[0] * s, base + ry + CR_PIV[1] * s
    tx, ty = px + math.cos(ang) * L * s, py - math.sin(ang) * L * s
    nx, ny = -math.sin(ang) * 40 * s, -math.cos(ang) * 40 * s
    line(c, [(px + nx, py + ny), (tx + nx, ty + ny)], 14 * s / 0.6, CRANEY)
    line(c, [(px - nx, py - ny), (tx - nx, ty - ny)], 14 * s / 0.6, CRANEY)
    for k in range(12):
        q0, q1 = k / 12, (k + 1) / 12
        line(c, [(lerp(px, tx, q0) + nx, lerp(py, ty, q0) + ny), (lerp(px, tx, q1) - nx, lerp(py, ty, q1) - ny)], 6 * s / 0.6, rgb("D99A1E"))
    c.new_path(); c.arc(px, py, 30 * s, 0, 2 * math.pi); fill_out(c, STEELG, 5)
    c.new_path(); c.arc(tx, ty, 22 * s, 0, 2 * math.pi); fill_out(c, STEELG, 5)
    if mag:
        line(c, [(tx, ty), (tx, ty + cable)], 5)
        magnet(c, tx, ty + cable + 90 * s, s * 1.1, t, on)
    return tx, ty + cable + 90 * s


def mag_bottom(tx, ty_mag, s):
    return tx, ty_mag + 50 * s * 1.1


def old_car(c, x, base, s, t, look=(-1, 0), mouth="smile", blink=1.0, ma=1.0, brow=0.0, bounce=0.0):
    """Papas altes Auto mit Gesicht, fährt nach links."""
    c.save(); c.translate(x, base - bounce); c.scale(s, s)
    # Karosserie
    c.new_path(); c.move_to(-380, -90); c.curve_to(-380, -200, -330, -220, -240, -225)
    c.line_to(-150, -360); c.curve_to(-100, -420, 160, -420, 210, -360); c.line_to(280, -230)
    c.curve_to(370, -225, 390, -180, 390, -90); c.close_path(); fill_out(c, OLDCAR, 9)
    # Fenster = Augen
    rrect(c, -170, -370, 400, 140, 40); fill_out(c, WHITE, 7)
    for k, ex in enumerate((-70, 130)):
        bl = max(0.08, blink)
        c.new_path(); c.save(); c.translate(ex, -300); c.scale(58, 58 * bl); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); fill_out(c, WHITE, 5)
        if bl > 0.3:
            c.new_path(); c.arc(ex + look[0] * 24, -300 + look[1] * 20, 26, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
            c.new_path(); c.arc(ex + look[0] * 24 + 8, -310 + look[1] * 20, 8, 0, 2 * math.pi); c.set_source_rgb(1, 1, 1); c.fill()
        if brow:
            line(c, [(ex - 60, -375 - brow * 14), (ex + 60, -375 + brow * 6)], 9)
    # Stoßstange + Mund (vorne links)
    rrect(c, -410, -110, 120, 40, 16); fill_out(c, rgb("C9D2E0"), 6)
    rrect(c, 330, -110, 90, 40, 16); fill_out(c, rgb("C9D2E0"), 6)
    c.new_path(); c.arc(-360, -175, 26, 0, 2 * math.pi); fill_out(c, rgb("FFF3B0"), 5)
    if mouth == "o":
        c.new_path(); c.save(); c.translate(-270, -150); c.scale(30 * ma, 34 * ma); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); fill_out(c, rgb("7A1F1F"), 5)
    elif mouth == "grin":
        c.new_path(); c.arc(-250, -170, 60, 0.25 * math.pi, 0.85 * math.pi); c.close_path(); fill_out(c, rgb("7A1F1F"), 5)
    else:
        c.new_path(); c.arc(-250, -190, 60, 0.3 * math.pi, 0.8 * math.pi); c.set_source_rgb(*OUT); c.set_line_width(8); c.stroke()
    # Rost-Fleck + Tür
    line(c, [(40, -225), (40, -100)], 5); c.new_path(); c.arc(170, -150, 16, 0, 2 * math.pi); c.set_source_rgba(*RUST, 0.7); c.fill()
    for wx in (-230, 230):
        c.new_path(); c.arc(wx, -70, 75, 0, 2 * math.pi); fill_out(c, rgb("2a2a3a"), 8)
        c.new_path(); c.arc(wx, -70, 32, 0, 2 * math.pi); c.set_source_rgb(0.78, 0.78, 0.82); c.fill()
    c.restore()


def wreck(c, x, base, s, rot, col, seed=0):
    c.save(); c.translate(x, base); c.rotate(rot); c.scale(s, s)
    c.new_path(); c.move_to(-260, -40); c.line_to(-240, -130); c.line_to(-130, -140); c.line_to(-80, -230); c.line_to(120, -225); c.line_to(170, -140)
    c.line_to(250, -120); c.line_to(265, -40); c.close_path(); fill_out(c, lerp_c(col, rgb("6B5A4A"), 0.35), 8)
    rrect(c, -60, -210, 150, 70, 10); fill_out(c, rgb("3B4050"), 5)
    line(c, [(-40, -200), (30, -150), (70, -205)], 4, WHITE, 0.7)
    r = random.Random(seed)
    for k in range(4):
        c.new_path(); c.arc(r.uniform(-220, 220), r.uniform(-110, -60), r.uniform(12, 24), 0, 2 * math.pi); c.set_source_rgba(*RUST, 0.8); c.fill()
    for wx in (-160, 160):
        c.new_path(); c.arc(wx, -30, 50, 0, 2 * math.pi); fill_out(c, rgb("26262E"), 7)
    c.restore()


def tire_stack(c, x, base, n, s=1.0, tilt=0.0):
    c.save(); c.translate(x, base); c.scale(s, s)
    for k in range(n):
        yy = -40 - k * 62
        c.save(); c.translate(tilt * k * 6, yy)
        c.new_path(); c.save(); c.scale(130, 38); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); fill_out(c, rgb("26262E"), 7)
        c.new_path(); c.save(); c.scale(60, 16); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); c.set_source_rgb(*rgb("101018")); c.fill()
        line(c, [(-110, -10), (-70, -20)], 4, rgb("55556A"))
        c.restore()
    c.restore()


def press(c, x, base, s, t, down=0.0):
    c.save(); c.translate(x, base); c.scale(s, s)
    rrect(c, -260, -260, 520, 260, 16); fill_out(c, STEELG, 8)
    c.rectangle(-220, -250, 440, 60); c.set_source_rgb(*rgb("2A2D3A")); c.fill()
    for k in range(6):
        c.new_path(); c.move_to(-250 + k * 90, -40); c.line_to(-205 + k * 90, -90); c.line_to(-160 + k * 90, -40); c.close_path(); c.set_source_rgb(*YEL); c.fill()
    for sg in (-1, 1):
        rrect(c, sg * 230 - 25, -760, 50, 520, 10); fill_out(c, rgb("7A8090"), 7)
    py = lerp(-740, -330, down)
    rrect(c, -240, py, 480, 110, 14); fill_out(c, rgb("C0392B"), 8)
    text_out(c, "PRESSE", 0, py + 74, 60, WHITE, sw=0)
    rrect(c, -280, -800, 560, 70, 14); fill_out(c, rgb("7A8090"), 7)
    c.restore()


def rust_fence(c, t, x0=-900, x1=2000, base=FLOOR - 20, h=700, warm=1.0):
    r = random.Random(7)
    x = x0; k = 0
    while x < x1:
        w = 170
        col = lerp_c(rgb("8C9099"), rgb("9A6A48"), r.uniform(0.1, 0.6))
        c.rectangle(x, base - h + r.uniform(-20, 20), w, h + 40); fill_out(c, col, 6)
        for j in range(5):
            line(c, [(x + 20 + j * 32, base - h + 20), (x + 20 + j * 32, base)], 5, lerp_c(col, OUT, 0.3))
        for j in range(3):
            c.new_path(); c.save(); c.translate(x + r.uniform(20, 150), base - r.uniform(100, h - 100)); c.scale(r.uniform(18, 40), r.uniform(30, 90))
            c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); c.set_source_rgba(*RUST, 0.7); c.fill()
        x += w; k += 1
    # Schild
    rrect(c, 90, base - h + 90, 380, 120, 12); fill_out(c, WHITE, 7)
    text_out(c, "SCHROTT", 280, base - h + 175, 64, RED, sw=0)


def day_ground(c, col=rgb("7BCB6A"), y=FLOOR - 20):
    c.rectangle(-4000, y, 10000, 4000); c.set_source_rgb(*col); c.fill()
    line(c, [(-4000, y), (6000, y)], 6)


def scrapyard(c, t, off=0.0, warm=0.0):
    sky(c, lerp_c(rgb("8FD3FF"), rgb("FF9F6B"), warm), lerp_c(rgb("E6F6FF"), rgb("FFD6A0"), warm))
    for k in range(4):
        cloud(c, (k * 480 + 120 - off * 0.2) % 2200 - 400, 180 + 80 * (k % 2), 1.1)
    c.save(); c.translate(-off * 0.5, 0)
    for k in range(-2, 8):
        junk_pile(c, k * 520 + 100, FLOOR - 10, 640, 560 + 90 * (k % 3), 11 + (k % 4))
    c.restore()
    c.save(); c.translate(-off, 0)
    c.rectangle(-4000, FLOOR - 20, 12000, 4000); c.set_source_rgb(*rgb("8A7460")); c.fill()
    line(c, [(-4000, FLOOR - 20), (8000, FLOOR - 20)], 6)
    r = random.Random(3)
    for _ in range(50):
        xx = r.uniform(-1000, 4000); yy = r.uniform(FLOOR + 20, FLOOR + 900)
        c.new_path(); c.arc(xx, yy, r.uniform(6, 14), 0, 2 * math.pi); c.set_source_rgba(0, 0, 0, 0.18); c.fill()
    c.restore()


def hill_street(c, t, off=0.0, slope=0.28):
    """schräge Straße bergab (Welt wird gedreht gezeichnet)."""
    sky(c, rgb("7FD0FF"), rgb("E6F6FF"))
    for k in range(4):
        cloud(c, (k * 420 - off * 0.15) % 2000 - 300, 200 + 60 * (k % 2), 1.0)
    c.save(); c.translate(540, FLOOR); c.rotate(slope); c.translate(-540 - off, -FLOOR)
    for k in range(-3, 16):
        hx = k * 360
        cols = [rgb("F7B267"), rgb("8ECAE6"), rgb("F4845F"), rgb("B5E48C"), rgb("CDB4DB")]
        rrect(c, hx, FLOOR - 620, 300, 600, 10); fill_out(c, cols[k % 5], 7)
        c.new_path(); c.move_to(hx - 20, FLOOR - 615); c.line_to(hx + 150, FLOOR - 800); c.line_to(hx + 320, FLOOR - 615); c.close_path(); fill_out(c, rgb("9C4A3C"), 7)
        for wx in (hx + 40, hx + 180):
            rrect(c, wx, FLOOR - 520, 80, 100, 8); fill_out(c, rgb("FFF3B0"), 5)
        rrect(c, hx + 110, FLOOR - 200, 80, 180, 8); fill_out(c, rgb("7A4E2A"), 5)
    c.rectangle(-2000, FLOOR - 20, 9000, 4000); c.set_source_rgb(*rgb("6B6F80")); c.fill()
    line(c, [(-2000, FLOOR - 20), (7000, FLOOR - 20)], 7)
    for k in range(-5, 40):
        rrect(c, k * 240, FLOOR + 120, 130, 22, 8); c.set_source_rgba(1, 1, 1, 0.7); c.fill()
    # Schul-Schild (zeigt nach links)
    sx = 700
    line(c, [(sx, FLOOR - 20), (sx, FLOOR - 470)], 14, WOOD2)
    c.new_path(); c.move_to(sx - 280, FLOOR - 470); c.line_to(sx - 200, FLOOR - 550); c.line_to(sx + 120, FLOOR - 550); c.line_to(sx + 120, FLOOR - 390); c.line_to(sx - 200, FLOOR - 390); c.close_path()
    fill_out(c, rgb("2E86DE"), 7)
    text_out(c, "SCHULE", sx - 50, FLOOR - 448, 60, WHITE, sw=0)
    c.restore()


def awning(c, x, y, w, col, t):
    n = 6
    for k in range(n):
        c.new_path(); c.move_to(x + k * w / n, y); c.line_to(x + (k + 1) * w / n, y)
        c.line_to(x + (k + 1) * w / n, y + 90); c.arc(x + (k + 0.5) * w / n, y + 90, w / n / 2, 0, math.pi); c.close_path()
        fill_out(c, col if k % 2 == 0 else WHITE, 5)


def tomato(c, x, y, s=1.0, rot=0.0, squash=0.0):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s * (1 + squash), s * (1 - 0.5 * squash))
    c.new_path(); c.arc(0, 0, 40, 0, 2 * math.pi); fill_out(c, rgb("F0392B"), 5)
    for k in range(5):
        an = -math.pi / 2 + (k - 2) * 0.55
        line(c, [(0, -36), (math.cos(an) * 26, -36 + math.sin(an) * 14 + 6)], 7, rgb("2E9E4F"))
    c.new_path(); c.arc(-14, -10, 9, 0, 2 * math.pi); c.set_source_rgba(1, 1, 1, 0.5); c.fill()
    c.restore()


def crate(c, x, base, w, fruit, seed=0):
    rrect(c, x - w / 2, base - 120, w, 120, 8); fill_out(c, WOOD, 6)
    line(c, [(x - w / 2, base - 60), (x + w / 2, base - 60)], 5, WOOD2)
    r = random.Random(seed)
    for k in range(int(w / 60)):
        fx = x - w / 2 + 40 + k * 60; fy = base - 130 - r.uniform(0, 20)
        if fruit == "a":
            apple(c, fx, fy, 0.5)
        else:
            tomato(c, fx, fy, 0.65)


def market(c, t, off=0.0):
    sky(c, rgb("7FD0FF"), rgb("E6F6FF"))
    c.save(); c.translate(-off, 0)
    for k in range(-2, 14):
        hx = k * 330
        rrect(c, hx, FLOOR - 900, 290, 900, 10); fill_out(c, [rgb("FFE8A3"), rgb("F7C6C7"), rgb("C8E7F5"), rgb("DDEFC9")][k % 4], 7)
        for j in range(3):
            rrect(c, hx + 40 + j * 80, FLOOR - 820, 56, 90, 6); fill_out(c, rgb("8ECAE6"), 4)
    c.rectangle(-3000, FLOOR - 20, 10000, 4000); c.set_source_rgb(*rgb("C9B79C")); c.fill()
    for i in range(-20, 60):
        for j in range(8):
            rrect(c, i * 90 + (j % 2) * 45, FLOOR + j * 60, 84, 54, 14); c.set_source_rgba(0, 0, 0, 0.08); c.fill()
    line(c, [(-3000, FLOOR - 20), (7000, FLOOR - 20)], 6)
    for k, (sx, col, fr) in enumerate(((-200, RED, "a"), (420, rgb("2E9E4F"), "t"), (1040, BLUE, "a"), (1660, rgb("FF9F43"), "t"), (2280, RED, "a"))):
        for lx in (sx - 250, sx + 250):
            line(c, [(lx, FLOOR - 20), (lx, FLOOR - 620)], 14, WOOD2)
        awning(c, sx - 290, FLOOR - 700, 580, col, t)
        rrect(c, sx - 270, FLOOR - 300, 540, 40, 8); fill_out(c, WOOD, 6)
        c.rectangle(sx - 260, FLOOR - 262, 520, 240); c.set_source_rgb(*rgb("E9D8B8")); c.fill()
        line(c, [(sx - 260, FLOOR - 262), (sx - 260, FLOOR - 20)], 6); line(c, [(sx + 260, FLOOR - 262), (sx + 260, FLOOR - 20)], 6)
        crate(c, sx - 120, FLOOR - 300, 220, fr, k)
        crate(c, sx + 125, FLOOR - 300, 220, "t" if fr == "a" else "a", k + 5)
    c.restore()


def vendor(x, y, s, t, **kw):
    d = dict(x=x, y=y, s=s, t=t, body=VEND, mirror=True, look=(-1, 0)); d.update(kw)
    return bob(**d)


def draw_vendor(c, p, t, broom_up=1.0):
    draw_bob(c, p)
    hx, hy = head_pos(p); s = p["s"]
    # Schürze
    rrect(c, p["x"] - 110 * s, p["y"] - 360 * s, 220 * s, 250 * s, 30 * s); fill_out(c, WHITE, 6 * s / 0.5)
    # Strohhut
    c.new_path(); c.save(); c.translate(hx, hy - 130 * s); c.scale(200 * s, 36 * s); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); fill_out(c, rgb("F2D27A"), 6)
    c.new_path(); c.arc(hx, hy - 135 * s, 105 * s, math.pi, 2 * math.pi); c.close_path(); fill_out(c, rgb("F2D27A"), 6)
    line(c, [(hx - 104 * s, hy - 150 * s), (hx + 104 * s, hy - 150 * s)], 14 * s / 0.5, RED)
    # Schnurrbart
    for sg in (-1, 1):
        c.new_path(); c.save(); c.translate(hx + sg * 40 * s, hy + 60 * s); c.rotate(sg * 0.25); c.scale(48 * s, 18 * s); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); fill_out(c, rgb("4A2C1A"), 3)
    hx2, hy2 = hand(p, 1)
    broom(c, hx2, hy2, -2.4 * broom_up + 0.4 * math.sin(t * 10) * broom_up, 0.45 * s / 0.5)


def lake(c, t, off=0.0, water_y=FLOOR + 60, warm=0.0):
    sky(c, rgb("7FD0FF"), rgb("E6F6FF"))
    for k in range(4):
        cloud(c, (k * 420 - off * 0.1) % 2000 - 300, 200 + 70 * (k % 2), 1.0)
    # ferne Hügel + Bäume
    c.new_path(); c.move_to(-1500, water_y - 200); c.curve_to(0, water_y - 520, 900, water_y - 380, 2600, water_y - 260); c.line_to(2600, water_y); c.line_to(-1500, water_y); c.close_path()
    c.set_source_rgb(*rgb("7BC96F")); c.fill()
    for tx in (-300, 80, 980, 1350):
        c.new_path(); c.arc(tx, water_y - 330, 110, 0, 2 * math.pi); fill_out(c, rgb("3FA35A"), 6)
        rrect(c, tx - 16, water_y - 250, 32, 200, 8); fill_out(c, WOOD2, 5)
    # Wasser
    g = cairo.LinearGradient(0, water_y, 0, water_y + 900); g.add_color_stop_rgb(0, *WATER); g.add_color_stop_rgb(1, *WATER2)
    c.rectangle(-3000, water_y, 9000, 4000); c.set_source(g); c.fill()
    for k in range(-10, 30):
        for j in range(6):
            xx = k * 180 + 60 * math.sin(t * 1.3 + j + k) - off * 0.3 + (j % 2) * 90
            line(c, [(xx, water_y + 50 + j * 110), (xx + 70, water_y + 50 + j * 110)], 5, WHITE, 0.35)
    line(c, [(-3000, water_y), (6000, water_y)], 6)


def pier(c, x0, x1, deck, t):
    for px in range(int(x0) + 40, int(x1), 220):
        rrect(c, px - 18, deck, 36, 360, 6); fill_out(c, WOOD2, 5)
    rrect(c, x0, deck - 40, x1 - x0, 50, 8); fill_out(c, WOOD, 7)
    for k in range(int((x1 - x0) / 90)):
        line(c, [(x0 + k * 90, deck - 40), (x0 + k * 90, deck + 10)], 4, WOOD2)


def reeds(c, x, base, t, n=4):
    for k in range(n):
        line(c, [(x + k * 22, base), (x + k * 22 + 12 * math.sin(t * 2 + k), base - 170 - k * 25)], 8, rgb("2E7D32"))
        rrect(c, x + k * 22 - 10 + 12 * math.sin(t * 2 + k), base - 230 - k * 25, 20, 66, 10); fill_out(c, WOOD, 4)


def angry_duck(c, x, y, s, t, flip=False, k=0, mad=1.0):
    bob_y = y + 8 * math.sin(t * 3 + k)
    duck(c, x, bob_y, s, flip, t, 0.6 + 0.4 * math.sin(t * 14 + k))
    sg = -1 if flip else 1
    hx = x + sg * 45 * s; hy = bob_y - 55 * s
    line(c, [(hx - sg * 10 * s, hy - 26 * s), (hx + sg * 26 * s, hy - 16 * s)], 5)
    if mad > 0.01:
        text_out(c, "!", x + sg * 70 * s, bob_y - 120 * s + 6 * math.sin(t * 10 + k), 70 * s / 0.8 * mad, RED, sw=6)


def bubbles(c, t, x, y, n=6, seed=1, a=1.0):
    r = random.Random(seed)
    for k in range(n):
        q = (t * r.uniform(0.4, 0.8) + r.random()) % 1
        bx = x + r.uniform(-180, 180) + 14 * math.sin(t * 3 + k); by = y - q * 360
        c.new_path(); c.arc(bx, by, r.uniform(10, 24), 0, 2 * math.pi); c.set_source_rgba(1, 1, 1, 0.8 * a * (1 - q)); c.set_line_width(4); c.stroke()


def garage(c, t, warm=1.0):
    c.rectangle(-4000, -4000, 10000, FLOOR + 3980); c.set_source_rgb(*rgb("8C7B9E")); c.fill()
    for j in range(-10, 25):
        for i in range(-10, 20):
            c.rectangle(i * 160 + (j % 2) * 80, j * 80, 152, 72); c.set_source_rgba(0, 0, 0, 0.06); c.fill()
    # Lochwand mit Werkzeug
    c.save(); c.translate(0, 260)
    rrect(c, 60, 520, 600, 380, 10); fill_out(c, rgb("D9B98C"), 7)
    for i in range(14):
        for j in range(8):
            c.new_path(); c.arc(90 + i * 42, 550 + j * 44, 5, 0, 2 * math.pi); c.set_source_rgba(0, 0, 0, 0.3); c.fill()
    line(c, [(150, 580), (150, 800)], 14, rgb("7A8090")); c.new_path(); c.arc(150, 580, 34, 0.3, math.pi * 2 - 0.3); c.set_source_rgb(*OUT); c.set_line_width(12); c.stroke()
    line(c, [(280, 590), (280, 780)], 18, rgb("C0392B")); rrect(c, 240, 560, 80, 50, 8); fill_out(c, rgb("7A8090"), 5)
    c.new_path(); c.arc(430, 680, 70, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.set_line_width(14); c.stroke()
    rrect(c, 540, 590, 90, 200, 10); fill_out(c, rgb("2E86DE"), 5)
    # Fenster mit Abendrot
    rrect(c, 740, 500, 280, 260, 12); fill_out(c, rgb("FF9F6B"), 8)
    c.new_path(); c.arc(880, 740, 80, math.pi, 2 * math.pi); c.set_source_rgb(*rgb("FFD23F")); c.fill()
    line(c, [(880, 500), (880, 760)], 8, WHITE); line(c, [(740, 630), (1020, 630)], 8, WHITE)
    c.restore()
    # Lampe
    line(c, [(540, -400), (540, 260)], 5)
    c.new_path(); c.move_to(460, 320); c.line_to(620, 320); c.line_to(580, 250); c.line_to(500, 250); c.close_path(); fill_out(c, rgb("2E86DE"), 6)
    glow(c, 540, 340, 520, (1, 0.85, 0.5), 0.45 * warm)
    c.new_path(); c.move_to(470, 330); c.line_to(610, 330); c.line_to(1100, FLOOR); c.line_to(-20, FLOOR); c.close_path(); c.set_source_rgba(1, 0.92, 0.6, 0.12 * warm); c.fill()
    # Boden
    c.rectangle(-4000, FLOOR - 20, 10000, 4000); c.set_source_rgb(*rgb("9A9AA8")); c.fill()
    line(c, [(-4000, FLOOR - 20), (6000, FLOOR - 20)], 6)
    c.new_path(); c.save(); c.translate(300, FLOOR + 160); c.scale(160, 30); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); c.set_source_rgba(0, 0, 0, 0.15); c.fill()


def bucket(c, x, base, s=1.0, t=0.0):
    c.save(); c.translate(x, base); c.scale(s, s)
    c.new_path(); c.move_to(-80, -160); c.line_to(80, -160); c.line_to(60, 0); c.line_to(-60, 0); c.close_path(); fill_out(c, rgb("2E86DE"), 6)
    c.new_path(); c.arc(0, -160, 80, math.pi, 2 * math.pi); c.set_source_rgb(*OUT); c.set_line_width(5); c.stroke()
    for k in range(4):
        c.new_path(); c.arc(-50 + k * 33, -170 - 10 * math.sin(t * 3 + k), 22, 0, 2 * math.pi); fill_out(c, WHITE, 3)
    c.restore()


def rays_bg(c, t, c1=rgb("1FC8B8"), c2=rgb("5EE0D2")):
    c.rectangle(-3000, -3000, W + 6000, H + 6000); c.set_source_rgb(*c1); c.fill()
    cx, cy = 540, 1000
    for k in range(18):
        a0 = k * 2 * math.pi / 18 + t * 0.25
        c.new_path(); c.move_to(cx, cy)
        c.line_to(cx + math.cos(a0) * 4000, cy + math.sin(a0) * 4000)
        c.line_to(cx + math.cos(a0 + 0.17) * 4000, cy + math.sin(a0 + 0.17) * 4000); c.close_path()
        c.set_source_rgb(*c2); c.fill()
    glow(c, cx, cy, 700, (1, 0.95, 0.8), 0.35)


def dust_trail(c, t, x, y, a=1.0, dirn=-1):
    for k in range(5):
        q = (t * 2.2 + k / 5) % 1
        c.new_path(); c.arc(x + dirn * q * 260, y - q * 60, 20 + 40 * q, 0, 2 * math.pi); c.set_source_rgba(0.85, 0.8, 0.72, 0.6 * (1 - q) * a); c.fill()


# ------------------------------------------------------------------ Bild-Helfer
CAPTIONS_RAW = [
    "Dein *Fahrrad* fährt, wohin *ES* will?!",
    "*„Guten Morgen, ich bin Flitzer!“*",
    "Statt zur Schule – *BERGAB!*",
    "*Äpfel* kullern, *Tomaten* fliegen!",
    "Scharf abbiegen – auf den *Steg!*",
    "*PLATSCH!* Mitten zwischen den *Enten!*",
    "*„Ich wollte schon immer mal baden!“*",
    "Ein *rostiger Zaun* … Flitzer wird *still.*",
    "Der alte *Schrottplatz* …",
    "*„Meine kleine Schwester Klingel.“*",
    "*Kevin* im *Kran* – mit *Riesenmagnet!*",
    "*„Altmetall bringt Geld!“*",
    "Bob tritt in die *Pedale!*",
    "Über die *Schrottpresse* – *GESCHNAPPT!*",
    "Der Magnet schnappt *Kevins Gürtel!*",
    "Flitzer und Klingel – *frisch geputzt.*",
    "*Papas Auto* will auch mal *selbst bestimmen!*",
    "",
]
CAPTIONS = [(ST[i], ST[i + 1], txt) for i, txt in enumerate(CAPTIONS_RAW) if txt]
IMPACTS = []
LAB = []
SCR = []
POST = []

_MS = cairo.Context(cairo.ImageSurface(cairo.FORMAT_RGB24, 10, 10))


def fit(txt, size, maxw=960):
    _MS.select_font_face(FONT, cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD); _MS.set_font_size(size)
    w = _MS.text_extents(txt).x_advance
    return size if w <= maxw else size * maxw / w


def WT(c, txt, x, y, size, col=WHITE, t=0.0, sw=14):
    if size <= 0.5:
        return
    y = max(y, 700)
    s_ = fit(txt, size, 920)
    _MS.set_font_size(s_)
    w_ = _MS.text_extents(txt).x_advance
    x = clamp(x, w_ / 2 + 70, W - w_ / 2 - 70)
    wobble_text(c, txt, x, y, s_, col, t, sw=sw)


def label(u, t, t_switch, a_txt, b_txt, b_col=YEL, a_size=100, b_size=110):
    a_size = fit(a_txt, a_size); b_size = fit(b_txt, b_size, 900) if b_txt else 0
    if u > t_switch and b_txt:
        LAB.append(lambda c: WT(c, b_txt, 540, 1730, b_size * eback(prog(u, t_switch, t_switch + 0.25)), b_col, t, sw=16))
    elif u <= t_switch and a_txt:
        LAB.append(lambda c: text_out(c, a_txt, 540, 1730, a_size * pop_in(u, 0.0), WHITE, sw=14))


def badge(c, u, t, txt, col=RED, x=850, y=700):
    s = eback(prog(u, 0.05, 0.4))
    if s <= 0.01:
        return
    c.save(); c.translate(x, y); c.rotate(0.12 + 0.04 * math.sin(t * 5)); c.scale(s, s)
    rrect(c, -190, -60, 380, 120, 30); fill_out(c, col, 8)
    text_out(c, txt, 0, 22, fit(txt, 62, 330), WHITE, sw=8)
    c.restore()


def talking(u, a, b, t):
    """Mund auf/zu während eines gesprochenen Zitats."""
    return a < u < b and (t * 7) % 1 < 0.55


# ------------------------------------------------------------------ Szenen
def S0(t, u, d):
    """Hook: Flitzer zwinkert, Bob staunt."""
    w, ui = [], []
    w.append(lambda c: rays_bg(c, t))
    wink = V(0, 3.36)
    spin = t * 2
    bx = 560
    w.append(lambda c: flitzer(c, bx, FLOOR + 160, 0.95, t, spin * 0.2, rot=0.04 * math.sin(t * 3),
                               look=(-0.6, -0.2), mouth="grin" if u > wink else "smile", blink=0.1 if wink < u < wink + 0.35 else 1.0, brow=0.4 * (u > wink)))
    p = bob(x=190, y=FLOOR + 160, s=0.62, t=t, mouth="o" if u > V(0, 1.2) else "smile", es=1.0 + 0.5 * (u > V(0, 1.2)), brow_up=45 * (u > V(0, 1.2)),
            look=(1, -0.2), arm_l=-2.5 if u > V(0, 1.2) else -0.3, arm_r=2.5 if u > V(0, 1.2) else 0.3)
    w.append(D(p))
    if u > V(0, 1.2):
        ui.append(lambda c: text_out(c, "?!", 250, 1020, 160 * pop_in(u, V(0, 1.2), 0.2), YEL, sw=14))
    if u > V(0, 3.92):
        ui.append(lambda c: [text_out(c, "→", 0, 0, 1) if False else None])
        q = pop_in(u, V(0, 3.92), 0.3)
        ui.append(lambda c: say(c, 700, 1020, ["Heute fahre", "ICH!"], q, (-0.3, 1), size=64, col=rgb("DFFFFA")))
    label(u, t, F(0, 0.25), "WAS WÄRE, WENN…", "…DEIN FAHRRAD SELBST ENTSCHEIDET?!", YEL, b_size=74)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.9, 1.02, eio(prog(u, 0, d))), fx=lerp(470, 500, eio(prog(u, 0, d))), fy=lerp(1280, 1300, eio(prog(u, 0, d)))))


def S1(t, u, d):
    """Morgens vor dem Haus: aufsteigen, klingeln, Fahrrad gähnt und spricht."""
    w, ui = [], []
    up = V(1, 6.24); kl = V(1, 7.08); ga = V(1, 8.56); gm = V(1, 9.36); fl = V(1, 10.8); ich = V(1, 12.48)
    w.append(lambda c: town(c, t))
    bx = 560; by = FLOOR - 20
    bs = 0.66
    ya = prog(u, ga, ga + 0.8) * (1 - prog(u, ga + 0.8, gm))
    mouth = "yawn" if ya > 0.05 else ("o" if talking(u, gm, ich + 0.6, t) else "smile")
    w.append(lambda c: flitzer(c, bx, by, bs, t, 0.0, look=(-0.7, -0.3) if u > gm else (0, 0), mouth=mouth, ma=0.4 + ya,
                               blink=0.1 if u < ga else (0.5 if u < gm else 1.0), brow=0.5 * (u > ich)))
    if u < up:
        p = bob(x=lerp(180, bx - 80, eo(prog(u, 0, up))), y=by, s=0.55, t=t, mouth="smile", look=(1, 0))
        walk(p, t, 14, 0.35)
    else:
        sc = eo(prog(u, up, up + 0.4))
        p = rider(bx, by - 20 * (1 - sc), bs, t, 0.0, mouth="grin" if u < ga else ("o" if u < ich + 0.3 else "o"), es=1.0 + 0.5 * (u > ga),
                  brow_up=45 * (u > ga), arm_r=1.35 if not (kl < u < kl + 0.8) else 1.6 + 0.1 * math.sin(t * 40), look=(1, 0.3) if u > ga else (1, 0))
    w.append(D(p))
    if kl < u < kl + 1.2:
        ui.append(lambda c: ring_fx(c, bx + 112 * bs, by - 392 * bs, t, 1 - prog(u, kl + 0.6, kl + 1.2)))
        SCR.append(lambda c: WT(c, "KLING-KLING!", 540, 760, 140 * pop_in(u, kl, 0.12), YEL, t, sw=18))
    if ga < u < gm:
        SCR.append(lambda c: WT(c, "*GÄÄÄHN*", 540, 760, 140 * pop_in(u, ga, 0.15), rgb("9FD7FF"), t, sw=18))
    if u > gm:
        q = pop_in(u, gm, 0.2)
        lines_ = ["Guten Morgen!", "Ich bin Flitzer."] if u < ich - 0.9 else ["Heute fahre", "ICH!"]
        ui.append(lambda c: say(c, bx + 230, by - 470, lines_, q, (-0.3, 1), size=58, col=rgb("DFFFFA")))
    if u > fl:
        IMPACTS.append((VA(1, 10.8), 0.2))
    label(u, t, ga, "BOB KLINGELT…", "DAS FAHRRAD SPRICHT!", TEAL, b_size=100)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.85, 1.0, eio(prog(u, 0, d))), fx=lerp(500, 600, eio(prog(u, 0, d))), fy=lerp(1100, 1060, eio(prog(u, 0, d)))))


def S2(t, u, d):
    """Bergab statt zur Schule."""
    w, ui = [], []
    sch = V(2, 13.76); rast = V(2, 14.08); ab = V(2, 14.88); wm = V(2, 16.16)
    go = eio(prog(u, rast - 0.2, d))
    off = go * 1800
    w.append(lambda c: hill_street(c, t, off, 0.24))
    bs = 0.58
    spin = t * 18 * (u > rast)
    bx, by = 420, FLOOR - 20

    def bike(c):
        c.save(); c.translate(540, FLOOR); c.rotate(0.24); c.translate(-540, -FLOOR)
        flitzer(c, bx, by - 10 * abs(math.sin(t * 20)) * (u > rast), bs, t, spin, look=(1, 0), mouth="grin", brow=-0.3)
        p = rider(bx, by - 10 * abs(math.sin(t * 20)) * (u > rast), bs, t, spin, mouth="o", es=1.5, brow_up=55, arm_l=1.1, arm_r=1.2,
                  look=(-1, -0.2) if sch < u < ab else (1, 0), head_rot=-0.1)
        draw_bob(c, p)
        if u > rast:
            dust_trail(c, t, bx - 180, by - 20, 1.0)
        c.restore()
    w.append(bike)
    if u > rast:
        POST.append(lambda c: speed_lines(c, t, 0.45))
        SCR.append(lambda c: WT(c, "BERGAB!", 540, 760, 160 * pop_in(u, ab, 0.12), RED, t, sw=18) if u > ab else None)
    if sch < u < ab + 0.4:
        SCR.append(lambda c: WT(c, "NEIN! DIE SCHULE!", 540, 1500, 90 * pop_in(u, sch, 0.2), WHITE, t, sw=14))
    if u > wm - 0.3:
        ui.append(lambda c: badge(c, u - (wm - 0.3), t, "WOCHENMARKT!", rgb("2E9E4F"), 760, 1100))
    label(u, t, rast, "STATT ZUR SCHULE…", "RAST FLITZER BERGAB!", RED)
    return dict(world=w, ui=ui, cam=dict(z=0.95, fx=lerp(480, 560, go), fy=lerp(1050, 1130, go), rot=0.006 * math.sin(t * 30) * (u > rast)))


def S3(t, u, d):
    """Mitten durch den Wochenmarkt: Äpfel kullern, Tomaten fliegen, Händler mit Besen."""
    w, ui = [], []
    ap = V(3, 17.16); tom = V(3, 18.04); gh = V(3, 19.44); bs_t = V(3, 21.0)
    off = lerp(-200, 1500, prog(u, 0, d))
    w.append(lambda c: market(c, t, off))
    bs = 0.55
    bx = 540 + off * 0 + 80 * math.sin(u * 1.5)
    wx = bx + off
    spin = t * 16
    # Äpfel rollen über den Boden
    r = random.Random(8)
    apples = [(r.uniform(-200, 700), r.uniform(0.6, 1.4), r.uniform(0.35, 0.5)) for _ in range(9)]

    def ap_fx(c):
        if u < ap:
            return
        for k, (x0, sp, sc) in enumerate(apples):
            q = u - ap - k * 0.08
            if q < 0:
                continue
            ax = 540 + x0 - 300 + q * 380 * sp
            ay = FLOOR + 60 + 40 * (k % 3) - abs(math.sin(q * 6 + k)) * 60 * max(0, 1 - q * 0.4)
            apple(c, ax, ay, sc, 0, q * 8 * sp)
    # Tomaten fliegen
    tom_pts = [(r.uniform(-1, 1), r.uniform(0.8, 1.3)) for _ in range(8)]

    def tom_fx(c):
        if u < tom:
            return
        for k, (vx, vy) in enumerate(tom_pts):
            q = u - tom - k * 0.1
            if q < 0 or q > 2.2:
                continue
            tx = 560 + vx * 520 * q; ty = FLOOR - 300 - 1300 * vy * q + 1200 * q * q
            if ty > FLOOR + 80:
                tomato(c, tx, FLOOR + 80, 0.8, 0, 0.7)
            else:
                tomato(c, tx, ty, 0.8, q * 10)
    ui.append(ap_fx)
    ui.append(tom_fx)
    w.append(lambda c: (c.save(), c.translate(off, 0)))  # Figuren in Kamera-Nähe halten
    w.append(lambda c: c.restore())
    # Fahrrad (Bildschirm-fest im Weltsystem relativ zur Kamera)
    ui.append(lambda c: flitzer(c, 600, FLOOR + 120, bs, t, spin, rot=0.05 * math.sin(t * 9), look=(1, -0.3), mouth="grin", happy=u > tom))
    pr = rider(600, FLOOR + 120, bs, t, spin, mouth="o", es=1.5, brow_up=50, arm_l=1.0, arm_r=2.6 if u > tom else 1.2, look=(-1, 0) if u > gh else (1, 0),
               rot=0.05 * math.sin(t * 9))
    ui.append(D(pr))
    if u > gh - 0.2:
        vx = lerp(-250, 180, eo(prog(u, gh - 0.2, gh + 0.8)))
        vp = vendor(vx, FLOOR + 140, 0.52, t, mirror=False, look=(1, 0), mouth="o", brow=-0.9, es=1.2, arm_r=2.6, arm_l=-0.6)
        walk(vp, t, 18, 0.5)
        vp["arm_r"] = 2.7; vp["mouth"] = "o"
        ui.append(lambda c: draw_vendor(c, vp, t, 1.0 if u > bs_t - 0.4 else 0.6))
        if u > bs_t:
            vhx, vhy = head_pos(vp)
            ui.append(lambda c: say(c, vhx + 120, vhy - 250, ["HALT! MEINE", "TOMATEN!"], pop_in(u, bs_t, 0.2), (-0.3, 1), size=54, col=rgb("FFE8D6")))
    if u > ap:
        SCR.append(lambda c: WT(c, "KULLER!", 540, 760, 130 * pop_in(u, ap, 0.12), RED, t, sw=18) if u < tom else None)
    if u > tom:
        SCR.append(lambda c: WT(c, "FLATSCH!", 540, 760, 140 * pop_in(u, tom + 0.6, 0.12), rgb("F0392B"), t, sw=18) if tom + 0.6 < u < gh + 0.2 else None)
        IMPACTS.append((VA(3, 18.04), 0.35))
    POST.append(lambda c: speed_lines(c, t, 0.2))
    label(u, t, gh, "ÄPFEL, TOMATEN…", "UND DER HÄNDLER MIT DEM BESEN!", rgb("FF9F43"), b_size=86)
    return dict(world=w, ui=ui, cam=dict(z=0.92, fx=560, fy=1200, rot=0.008 * math.sin(t * 25)))


def S4(t, u, d):
    """Scharf abbiegen auf den Steg – und Sprung."""
    w, ui = [], []
    sch = V(4, 23.09); steg = V(4, 24.56); spr = V(4, 25.92)
    deck = FLOOR - 40
    w.append(lambda c: lake(c, t, 0, FLOOR + 60))
    w.append(lambda c: (pier(c, -1200, 900, deck, t), reeds(c, 960, FLOOR + 80, t), reeds(c, -600, FLOOR + 80, t, 3)))
    bs = 0.55
    q = prog(u, 0, spr)
    bx = lerp(-500, 760, ei(q) * 0.6 + q * 0.4)
    by = deck - 30
    rot = 0.0
    if u > spr:
        jq = u - spr
        bx = 760 + 700 * jq
        by = deck - 30 - 1100 * jq + 900 * jq * jq
        rot = -0.35 + 0.25 * jq
    spin = t * 16
    if u < sch:
        rot = 0.0
    tilt = -0.25 * math.sin(math.pi * prog(u, sch, sch + 0.6))
    w.append(lambda c: flitzer(c, bx, by, bs, t, spin, rot=rot + tilt, look=(1, -0.5 if u > spr else 0), mouth="grin" if u < spr else "o", happy=steg < u < spr))
    p = rider(bx, by, bs, t, spin, mouth="o" if u > sch else "line", es=1.0 + 0.6 * (u > sch), brow_up=50 * (u > sch),
              arm_l=1.3 if u < spr else -2.6, arm_r=1.35 if u < spr else 2.6, rot=rot + tilt, look=(1, -0.3))
    if rot or tilt:
        w.append(lambda c: (c.save(), c.translate(bx, by), c.rotate(rot + tilt), c.translate(-bx, -by),
                            draw_bob(c, dict(p, rot=0.0)), c.restore()))
    else:
        w.append(D(p))
    if sch < u < sch + 0.6:
        w.append(lambda c: dust_trail(c, t, bx - 100, by, 1.0))
        SCR.append(lambda c: WT(c, "QUIIIETSCH!", 540, 760, 130 * pop_in(u, sch, 0.12), WHITE, t, sw=18))
    if u > spr:
        SCR.append(lambda c: WT(c, "HUIII!", 540, 760, 160 * pop_in(u, spr, 0.12), YEL, t, sw=18))
        POST.append(lambda c: speed_lines(c, t, 0.35))
    cx = clamp(bx + 150, -400, 1100)
    label(u, t, steg, "SCHARF ABBIEGEN…", "AUF DEN STEG – UND SPRINGT!", rgb("6FB6FF"), b_size=90)
    return dict(world=w, ui=ui, cam=dict(z=0.88 if u < spr else lerp(0.88, 0.95, prog(u, spr, d)), fx=cx, fy=lerp(1200, 1050, prog(u, spr, d))))


def S5(t, u, d):
    """PLATSCH – im Wasser zwischen empörten Enten."""
    w, ui = [], []
    pl = V(5, 27.24); tr = V(5, 29.12); en = V(5, 31.44)
    wy = 1250
    w.append(lambda c: lake(c, t, 0, wy))
    sink = eo(prog(u, pl, pl + 0.6))
    bobk = 18 * math.sin(t * 2.5)
    if u < pl:
        q = prog(u, 0, pl)
        by_ = lerp(700, wy + 60, ei(q))
        w.append(lambda c: flitzer(c, 540, by_, 0.6, t, t * 6, rot=-0.3 + 0.5 * q, look=(0, 1), mouth="o", ma=1.4))
        p = rider(540, by_, 0.6, t, 0.0, mouth="o", es=1.5, brow_up=60, arm_l=-2.6, arm_r=2.6, look=(0, 1))
        w.append(lambda c: (c.save(), c.translate(540, by_), c.rotate(-0.3 + 0.5 * q), c.translate(-540, -by_), draw_bob(c, p), c.restore()))
    else:
        # halb unter Wasser
        def sub(c):
            c.save(); c.rectangle(-3000, -3000, 9000, 3000 + wy + 10 + bobk * 0.3); c.clip()
            flitzer(c, 600, wy + 180 + bobk * 0.5, 0.6, t, 0.0, rot=-0.08, look=(-0.6, -0.3), mouth="grin" if u > tr else "o", happy=u > tr + 0.5, wet=1.0)
            p = bob(x=380, y=wy + 160 + bobk, s=0.52, t=t, mouth="o" if u < en else "grin", es=1.3, brow_up=40, arm_l=-1.8 + 0.4 * math.sin(t * 5), arm_r=1.8 - 0.4 * math.sin(t * 5),
                    look=(1, 0) if u < en else (0.6, -0.3))
            draw_bob(c, p)
            c.restore()
            for k in range(3):
                line(c, [(380 - 160 + k * 160 + 20 * math.sin(t * 2 + k), wy + 20), (380 - 100 + k * 160 + 20 * math.sin(t * 2 + k), wy + 20)], 6, WHITE, 0.8)
        w.append(sub)
        ui.append(lambda c: bubbles(c, t, 540, wy, 6, 2, 0.7))
        ui.append(lambda c: B.dust(c, 0, 0, 0, 0) if False else None)
        from bob60 import splash_fx
        ui.append(lambda c: splash_fx(c, t, ST[5] + pl, 540, wy, 1.6))
        SCR.append(lambda c: WT(c, "PLATSCH!", 540, 760, 190 * pop_in(u, pl, 0.12), rgb("6FB6FF"), t, sw=18) if u < tr else None)
        IMPACTS.append((VA(5, 27.24), 0.8))
        if u > V(5, 30.2):
            for k, (dx, fl) in enumerate(((120, False), (780, True), (950, True), (-10, False))):
                q = eo(prog(u, V(5, 30.2) + k * 0.2, V(5, 30.2) + k * 0.2 + 0.6))
                xx = lerp(-300 if not fl else 1400, dx, q)
                ui.append(lambda c, xx=xx, fl=fl, k=k: angry_duck(c, xx, wy + 30, 0.9, t, fl, k, 1.0 if u > en else 0.0))
            if u > en:
                SCR.append(lambda c: WT(c, "QUAAAK!", 540, 760, 150 * pop_in(u, en, 0.12), rgb("FFD23F"), t, sw=18))
    label(u, t, tr, "PLATSCH!", "MITTEN ZWISCHEN EMPÖRTEN ENTEN!", rgb("6FB6FF"), b_size=82)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[5] + pl, 0.15)],
                cam=dict(z=lerp(0.9, 0.85, prog(u, 0, d)), fx=540, fy=lerp(1000, 1200, eo(prog(u, 0, pl))), rot=0.01 * math.sin(t * 40) * (pl < u < pl + 0.5)))


def S6(t, u, d):
    """Flitzer planscht glücklich: 'Ich wollte schon immer mal baden.'"""
    w, ui = [], []
    q0 = V(6, 32.2); q1 = V(6, 33.92); gl = V(6, 34.0)
    wy = 1250
    w.append(lambda c: lake(c, t, 0, wy))
    bobk = 14 * math.sin(t * 2.5)

    def sub(c):
        c.save(); c.rectangle(-3000, -3000, 9000, 3000 + wy + 10); c.clip()
        flitzer(c, 560, wy + 160 + bobk * 0.5, 0.72, t, 0.0, rot=-0.1 + 0.05 * math.sin(t * 2), look=(0, -0.2), mouth="o" if talking(u, q0, q1, t) else "grin",
                happy=u > gl, wet=1.0)
        p = bob(x=260, y=wy + 150 + bobk, s=0.46, t=t, mouth="grin" if u > gl else "smile", happy=u > gl + 0.4, arm_l=-1.6, arm_r=1.2, look=(1, -0.2))
        draw_bob(c, p)
        c.restore()
    w.append(sub)
    ui.append(lambda c: bubbles(c, t, 600, wy, 8, 5, 1.0))
    for k, (dx, fl) in enumerate(((880, True), (-20, False))):
        ui.append(lambda c, dx=dx, fl=fl, k=k: angry_duck(c, dx, wy + 30, 0.8, t, fl, k, 0.0))
    if u > q0:
        ui.append(lambda c: say(c, 640, wy - 250, ["Ich wollte schon", "immer mal baden!"], pop_in(u, q0, 0.2), (-0.4, 1), size=56, col=rgb("DFFFFA")))
    if u > gl:
        SCR.append(lambda c: WT(c, "*GLUCKS*", 540, 1500, 140 * pop_in(u, gl, 0.12), rgb("9FD7FF"), t, sw=18))
        ui.append(lambda c: [heart(c, 700 + 80 * k, wy - 380 - 30 * math.sin(t * 3 + k), 0.35, PINK, 0.9) for k in range(2)])
    label(u, t, gl, "„ICH WOLLTE SCHON IMMER…", "MAL BADEN!“", rgb("6FB6FF"))
    return dict(world=w, ui=ui, cam=dict(z=lerp(1.0, 1.1, eio(prog(u, 0, d))), fx=520, fy=lerp(1150, 1170, prog(u, 0, d))))


def S7(t, u, d):
    """Nachmittag: rostiger Zaun, Flitzer wird still."""
    w, ui = [], []
    nm = V(7, 35.92); za = V(7, 38.24); st = V(7, 39.6)
    w.append(lambda c: sky(c, rgb("FF9F6B"), rgb("FFE0B0")))
    w.append(lambda c: rust_fence(c, t))
    w.append(lambda c: day_ground(c, rgb("A08A6A")))
    bs = 0.6
    q = eo(prog(u, 0, za))
    bx = lerp(-300, 560, q)
    spin = (1 - q) * t * 14
    sad = prog(u, st - 0.3, st + 0.4)
    w.append(lambda c: flitzer(c, bx, FLOOR - 20, bs, t, spin * 0.0 + (t * 12 if q < 1 else 0), look=(0.4, -0.6) if u < st else (0, 0.6), mouth="frown" if u > za else "smile",
                               blink=1.0 - 0.4 * sad, brow=0.6 * sad))
    p = rider(bx, FLOOR - 20, bs, t, t * 12 if q < 1 else 0, mouth="line" if u < st else "o", look=(1, 0.5) if u > st else (1, 0), brow=0.5 * sad if u > st else None)
    w.append(D(p))
    if u > st:
        ui.append(lambda c: text_out(c, "…", bx + 130, FLOOR - 560, 120 * pop_in(u, st, 0.3), WHITE, sw=10))
    label(u, t, za, "AM NACHMITTAG…", "FLITZER WIRD GANZ STILL.", rgb("FFB38A"), b_size=96)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.2, 0.08, 0.02), 0.35)],
                cam=dict(z=lerp(0.85, 1.05, eio(prog(u, 0, d))), fx=lerp(460, 560, eio(prog(u, 0, d))), fy=lerp(1100, 1130, prog(u, 0, d))))


def S8(t, u, d):
    """Hinter dem Zaun: alter Schrottplatz – und ein verbeultes Dreirad."""
    w, ui = [], []
    sp = V(8, 41.72); dr = V(8, 44.52)
    w.append(lambda c: scrapyard(c, t, 0, 0.8))
    w.append(lambda c: glow(c, 640, FLOOR - 160, 300, (1, 0.9, 0.6), 0.5 * prog(u, dr - 0.6, dr)))
    w.append(lambda c: klingel(c, 640, FLOOR - 10, 0.75, t, 0.0, rot=-0.05, rust=1.0, look=(0, 0.7), mouth="frown", blink=0.6))
    p = bob(x=230, y=FLOOR - 20, s=0.5, t=t, mouth="o" if u > dr else "line", look=(1, 0.3), es=1.0 + 0.3 * (u > dr), arm_l=-0.3, arm_r=0.3)
    w.append(D(p))
    w.append(lambda c: flitzer(c, 80, FLOOR - 20, 0.5, t, 0.0, look=(1, 0.3), mouth="frown", brow=0.6))
    if u > dr:
        ui.append(lambda c: (c.save(), c.new_path(), c.arc(640, FLOOR - 160, 220 * pop_in(u, dr, 0.3), 0, 2 * math.pi), c.set_dash([30, 20]), c.set_source_rgb(*YEL),
                             c.set_line_width(10), c.stroke(), c.set_dash([]), c.restore()))
    z = lerp(0.72, 1.15, eio(prog(u, sp, dr + 0.3)))
    label(u, t, dr, "DER ALTE SCHROTTPLATZ…", "UND EIN VERBEULTES DREIRAD.", rgb("FFB38A"), b_size=90)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.2, 0.08, 0.02), 0.4)],
                cam=dict(z=z, fx=lerp(540, 600, eio(prog(u, sp, dr + 0.3))), fy=lerp(1000, 1260, eio(prog(u, sp, dr + 0.3)))))


def S9(t, u, d):
    """Flitzer flüstert: Das ist meine kleine Schwester Klingel – morgen wird sie verschrottet."""
    w, ui = [], []
    kl = V(9, 46.96); mo = V(9, 48.96); vs = V(9, 49.92)
    w.append(lambda c: scrapyard(c, t, 0, 0.9))
    tear = prog(u, mo, mo + 0.6)
    w.append(lambda c: flitzer(c, 380, FLOOR - 20, 0.62, t, 0.0, look=(1, 0.4), mouth="o" if talking(u, 0.1, vs + 0.6, t) else "frown", ma=0.6, brow=0.7, tear=tear))
    w.append(lambda c: klingel(c, 800, FLOOR - 20, 0.7, t, 0.0, rust=1.0, look=(-1, -0.3), mouth="smile" if u < mo else "frown", blink=1.0 if u > kl else 0.6, tear=prog(u, vs, vs + 0.6)))
    if u > kl - 0.3:
        ui.append(lambda c: heart(c, 590, FLOOR - 560 + 10 * math.sin(t * 3), 0.5, PINK, pop_in(u, kl - 0.3, 0.3)))
        ui.append(lambda c: text_out(c, "KLINGEL", 800, FLOOR - 330, 64 * pop_in(u, kl, 0.2), KPINK, sw=10))
    if u > vs:
        SCR.append(lambda c: badge(c, u - vs, t, "MORGEN: SCHROTT!", RED, 540, 780))
        IMPACTS.append((VA(9, 49.92), 0.25))
    label(u, t, mo, "„MEINE KLEINE SCHWESTER…“", "MORGEN WIRD SIE VERSCHROTTET!", RED, b_size=82)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.12, 0.04, 0.1), 0.45)],
                cam=dict(z=lerp(1.0, 1.12, eio(prog(u, 0, d))), fx=lerp(570, 600, prog(u, 0, d)), fy=lerp(1040, 1060, prog(u, 0, d))))


def S10(t, u, d):
    """Kran dröhnt heran – Kevin im Führerhaus mit Riesenmagnet."""
    w, ui = [], []
    kr = V(10, 51.84); kv = V(10, 54.0); rm = V(10, 54.8)
    w.append(lambda c: scrapyard(c, t, 0, 0.6))
    cs = 0.75
    cx = lerp(1700, 780, eo(prog(u, 0, kv)))
    ang = lerp(0.9, 1.15, prog(u, kv, d))
    cable = 260 + 40 * math.sin(t * 2)
    kp = kevin(x=0, y=0, s=0.5, t=t, mouth="grin", look=(-1, 0), mirror=True, brow=-0.8, arm_l=1.2, arm_r=1.2 + 0.2 * math.sin(t * 8))
    w.append(lambda c: klingel(c, 360, FLOOR - 20, 0.6, t, 0.0, rust=1.0, look=(1, -0.3), mouth="o", es=1.0) if False else
             klingel(c, 360, FLOOR - 20, 0.6, t, 0.0, rust=1.0, look=(1, -0.3), mouth="o"))
    w.append(lambda c: crane(c, cx, FLOOR - 10, cs, t, math.pi - ang, cable, kp, on=1.0 if u > rm else 0.0, rumble=1.0, tread=t * 6 * (u < kv)))
    w.append(lambda c: flitzer(c, 110, FLOOR - 20, 0.52, t, 0.0, look=(1, -0.3), mouth="o", ma=1.2, brow=0.5))
    p = bob(x=200, y=FLOOR + 40, s=0.46, t=t, mouth="o", es=1.4, brow_up=50, look=(1, -0.3), arm_l=-0.3, arm_r=0.3)
    w.append(D(p))
    if u < kv:
        w.append(lambda c: dust_trail(c, t, cx + 300 * cs, FLOOR - 60, 1.0, 1))
    if u > kv:
        SCR.append(lambda c: WT(c, "KEVIN!", 540, 760, 160 * pop_in(u, kv, 0.12), KEV, t, sw=18) if u < rm else None)
        IMPACTS.append((VA(10, 54.0), 0.4))
    if u > rm:
        SCR.append(lambda c: WT(c, "BZZZZT!", 540, 760, 150 * pop_in(u, rm, 0.12), rgb("8FE3FF"), t, sw=18))
    label(u, t, kv, "DA DRÖHNT EIN KRAN HERAN…", "KEVIN MIT RIESENMAGNET!", KEV, b_size=96)
    return dict(world=w, ui=ui, cam=dict(z=0.8, fx=lerp(640, 560, prog(u, 0, d)), fy=lerp(930, 950, prog(u, 0, d)), rot=0.006 * math.sin(t * 35)))


def S11(t, u, d):
    """Altmetall bringt Geld! – Magnet packt Klingel und hebt sie hoch."""
    w, ui = [], []
    al = V(11, 56.08); la = V(11, 57.84); pk = V(11, 59.44)
    w.append(lambda c: scrapyard(c, t, 0, 0.6))
    cs = 0.75
    cx = 780
    ang = math.pi - 1.15
    tx, ty = crane_tip(cx, FLOOR - 10, cs, ang)
    kx_ground = tx
    # Kabel senkt sich zum Dreirad und hebt es hoch
    low = FLOOR - 20 - 260 * 0.6 - 60 - ty - 90 * cs
    cable = lerp(300, low, eio(prog(u, la - 0.8, pk))) if u < pk + 0.2 else lerp(low, 250, eio(prog(u, pk + 0.2, d)))
    kp = kevin(x=0, y=0, s=0.5, t=t, mouth="grin" if not talking(u, al, la, t) else "o", happy=u > la, look=(-1, 0.3), mirror=True, brow=-0.8, arm_l=1.2, arm_r=2.4 if u > la else 1.2)

    def scene(c):
        mx, my = crane(c, cx, FLOOR - 10, cs, t, ang, cable, kp, on=1.0)
        if u > pk:
            kb = my + 50 * cs * 1.1 + 235 * 0.6
            klingel(c, mx - 30, kb, 0.6, t, 0.0, rot=0.15 * math.sin(t * 4), rust=1.0, look=(0, 1), mouth="o", ma=1.3)
    if u < pk:
        w.append(lambda c: klingel(c, kx_ground - 30, FLOOR - 20, 0.6, t, 0.0, rust=1.0, look=(0, -1), mouth="o" if u > la else "frown"))
    w.append(scene)
    w.append(lambda c: flitzer(c, 120, FLOOR - 20, 0.52, t, 0.0, look=(1, -0.5), mouth="o", ma=1.4, brow=0.7, tear=prog(u, pk, pk + 0.5)))
    p = bob(x=230, y=FLOOR + 40, s=0.46, t=t, mouth="o", es=1.4, brow_up=50, look=(1, -0.6), arm_l=-0.3, arm_r=2.4 if u > pk else 0.3)
    w.append(D(p))
    if al < u < pk:
        ui.append(lambda c: say(c, cx - 20, FLOOR - 900, ["Altmetall", "bringt GELD!"], pop_in(u, al, 0.2), (0.3, 1), size=60, col=rgb("E8FFE8")))
    if u > la:
        ui.append(lambda c: [text_out(c, "€", cx - 100 + 260 * math.cos(t * 2 + k * 1.6), FLOOR - 1150 + 90 * math.sin(t * 2 + k * 1.6), 80, GOLD, sw=8) for k in range(4)])
    if u > pk:
        SCR.append(lambda c: WT(c, "KLONK!", 540, 760, 170 * pop_in(u, pk, 0.12), rgb("8FE3FF"), t, sw=18))
        IMPACTS.append((VA(11, 59.44), 0.5))
        SCR.append(lambda c: WT(c, "HILFE!", 540, 1500, 110 * pop_in(u, pk + 0.3, 0.12), KPINK, t, sw=16) if u > pk + 0.3 else None)
    label(u, t, pk, "„ALTMETALL BRINGT GELD!“", "DER MAGNET PACKT KLINGEL!", RED, b_size=96)
    return dict(world=w, ui=ui, cam=dict(z=0.8, fx=560, fy=lerp(950, 920, prog(u, 0, d))))


def S12(t, u, d):
    """Verfolgungsjagd: Reifenberge und Autowracks."""
    w, ui = [], []
    pe = V(12, 61.84); rb = V(12, 64.48); aw = V(12, 65.44)
    off = lerp(0, 2600, prog(u, 0, d))
    w.append(lambda c: scrapyard(c, t, off, 0.5))

    def props(c):
        c.save(); c.translate(-off, 0)
        for k in range(8):
            xx = 700 + k * 520
            if k % 2 == 0:
                tire_stack(c, xx, FLOOR - 10, 2 + k % 3, 0.9)
            else:
                wreck(c, xx, FLOOR - 10, 0.8, 0.08 * (k % 3 - 1), COLS[k % 8], k)
        c.restore()
    w.append(props)
    # Kran fährt oben im Hintergrund mit, Klingel baumelt
    bx = 470
    wx = bx + off
    # Sprünge über Hindernisse (Bildschirm-x von Bob fix)
    ph = ((wx - 700 + 260) % 520) / 520
    hop = math.sin(math.pi * clamp((ph - 0.25) / 0.5)) * 190 if u > pe - 0.2 else 0
    rot = -0.2 * math.cos(math.pi * clamp((ph - 0.25) / 0.5)) * (hop > 1)
    spin = t * 24
    cr_x = 1100 + 30 * math.sin(t)

    def crane_bg(c):
        mx, my = crane(c, cr_x + off, FLOOR - 10, 0.5, t, math.pi - 1.1, 220 + 30 * math.sin(t * 3), kevin(x=0, y=0, s=0.5, t=t, mouth="grin", happy=True, look=(-1, 0), mirror=True, arm_r=2.4),
                       on=1.0, rumble=1.0, tread=t * 8)
        klingel(c, mx - 25, my + 45 + 0.55 * 235, 0.55, t, 0.0, rot=0.25 * math.sin(t * 5), rust=1.0, look=(-1, 0.5), mouth="o")
    # Kran im Weltkoordinatensystem -> vor Props, mit translate(-off)
    w.append(lambda c: (c.save(), c.translate(-off, 0), crane_bg(c), c.restore()))
    by = FLOOR - 20 - hop
    w.append(lambda c: flitzer(c, bx, by, 0.55, t, spin, rot=rot, look=(1, 0), mouth="grin", brow=-0.6))
    p = rider(bx, by, 0.55, t, spin * 1.5, mouth="o", es=1.3, brow=-0.6, arm_l=1.1, arm_r=1.2, rot=rot, look=(1, -0.3))
    w.append(lambda c: (c.save(), c.translate(bx, by), c.rotate(rot), c.translate(-bx, -by), draw_bob(c, dict(p, rot=0.0)), c.restore()))
    w.append(lambda c: dust_trail(c, t, bx - 190, FLOOR - 40, 1.0))
    POST.append(lambda c: speed_lines(c, t, 0.45))
    if u > pe:
        SCR.append(lambda c: WT(c, "VOLLGAS!", 540, 760, 150 * pop_in(u, pe, 0.12), RED, t, sw=18) if u < rb else None)
    if u > rb:
        SCR.append(lambda c: WT(c, "HOPP! HOPP!", 540, 760, 140 * pop_in(u, rb, 0.12), YEL, t, sw=18))
    label(u, t, rb, "BOB TRITT IN DIE PEDALE…", "ÜBER REIFEN UND WRACKS!", YEL, b_size=96)
    return dict(world=w, ui=ui, cam=dict(z=0.88, fx=620, fy=960, rot=0.008 * math.sin(t * 30)))


def S13(t, u, d):
    """Riesensprung über die Schrottpresse – Bob schnappt Klingel in letzter Sekunde."""
    w, ui = [], []
    rs = V(13, 66.8); sp = V(13, 68.48); sn = V(13, 69.84); lz = V(13, 71.6)
    w.append(lambda c: scrapyard(c, t, 0, 0.5))
    px = 760
    down = prog(u, sn - 1.2, sn + 0.2) * (u < sn + 0.2) + (u > sn + 0.2) * (1 - 0.0)
    w.append(lambda c: press(c, px, FLOOR - 10, 0.75, t, down * 0.55 if u < sn else lerp(0.55, 1.0, prog(u, sn, sn + 0.3))))
    # Rampe (Reifen)
    w.append(lambda c: (tire_stack(c, 120, FLOOR - 10, 3, 0.9),))
    # Klingel hängt am Magneten über der Presse, wird abgesenkt
    my = lerp(400, 540, prog(u, rs, sn))
    kl_attached = u < sn

    def mag(c):
        line(c, [(px, -600), (px, my)], 5)
        magnet(c, px, my + 90 * 0.6, 0.66, t, 1.0)
    w.append(mag)
    # Flugbahn
    q = prog(u, rs - 0.3, lz)
    slow = q
    fx_ = lerp(-150, 1250, slow)
    fy_ = FLOOR - 250 - 520 * math.sin(math.pi * clamp(slow)) + (1 - clamp(slow * 3)) * 0
    rot = lerp(-0.35, 0.3, slow)
    if u < rs - 0.3:
        fx_, fy_, rot = -150, FLOOR - 250, -0.35
    spin = t * 20
    top_y = FLOOR - 250 - 900

    def fly(c):
        c.save(); c.translate(fx_, fy_); c.rotate(rot); c.translate(-fx_, -fy_)
        flitzer(c, fx_, fy_, 0.55, t, spin, look=(1, 0.5), mouth="o" if u < sn else "grin", happy=u > sn + 0.3)
        p = rider(fx_, fy_, 0.55, t, 0.0, mouth="o" if u < sn else "grin", es=1.4, brow_up=50, arm_l=1.3, arm_r=0.2 if u > sn - 0.2 else 1.3, look=(0.5, 1))
        draw_bob(c, p)
        if not kl_attached:
            hx, hy = hand(p, 1)
            klingel(c, hx + 40, hy + 150, 0.45, t, 0.0, rot=0.2, rust=1.0, look=(-1, -0.5), mouth="grin", happy=u > sn + 0.5)
        c.restore()
    if kl_attached:
        w.append(lambda c: klingel(c, px - 25, my + 90 * 0.6 + 55 * 0.66 + 235 * 0.5, 0.5, t, 0.0, rot=0.2 * math.sin(t * 6), rust=1.0, look=(-1, 0.3), mouth="o", ma=1.4))
    w.append(fly)
    if u > sp - 0.2:
        SCR.append(lambda c: WT(c, "ZEITLUPE…", 540, 760, 110 * pop_in(u, sp - 0.2, 0.12), WHITE, t, sw=16) if u < sn else None)
    if u > sn:
        SCR.append(lambda c: WT(c, "GESCHNAPPT!", 540, 760, 170 * pop_in(u, sn, 0.12), YEL, t, sw=18))
        IMPACTS.append((VA(13, 69.84), 0.5))
        if u > sn + 0.25:
            SCR.append(lambda c: WT(c, "KRAAACH!", 540, 1480, 140 * pop_in(u, sn + 0.25, 0.12), RED, t, sw=18) if u < lz else None)
            IMPACTS.append((VA(13, 69.84) + 0.25, 0.7))
    POST.append(lambda c: speed_lines(c, t, 0.25 * (sp - 0.2 > u)))
    camx = clamp(fx_ + 80, 380, 800)
    label(u, t, sn, "RIESENSPRUNG…", "IN LETZTER SEKUNDE!", YEL)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[13] + sn, 0.15)],
                cam=dict(z=0.8, fx=camx, fy=lerp(960, 900, math.sin(math.pi * clamp(q)))))


def S14(t, u, d):
    """Magnet schnappt Kevins Gürtelschnalle – Kevin baumelt hilflos."""
    w, ui = [], []
    mg = V(14, 73.16); gs = V(14, 74.83); bm = V(14, 76.32)
    w.append(lambda c: scrapyard(c, t, 0, 0.55))
    cs = 0.75
    cx = 860
    ang = math.pi - 1.15
    tx, ty = crane_tip(cx, FLOOR - 10, cs, ang)
    pull = eo(prog(u, gs - 0.5, gs + 0.2))
    swing = math.sin(t * 3) * 0.25 * prog(u, gs, gs + 1.0)
    cable = 330
    kv_in = u < gs - 0.2

    def scene(c):
        drv = kevin(x=0, y=0, s=0.5, t=t, mouth="o" if u > mg else "grin", look=(0, -1) if u > mg else (-1, 0), mirror=True, es=1.0 + 0.5 * (u > mg),
                    arm_l=1.2, arm_r=1.2) if kv_in else None
        crane(c, cx, FLOOR - 10, cs, t, ang, cable, drv, on=1.0, mag=False)
        # Magnet + Kevin pendeln
        c.save(); c.translate(tx, ty); c.rotate(swing)
        line(c, [(0, 0), (0, cable)], 5)
        magnet(c, 0, cable + 90 * cs, cs * 1.1, t, 1.0)
        if not kv_in:
            kb_y = cable + 90 * cs + 55 * cs * 1.1
            kp = kevin(x=0, y=kb_y + 350 * 0.5, s=0.5, t=t, mouth="o", es=1.4, brow_up=40, look=(0, 1), arm_l=-2.4 + 0.5 * math.sin(t * 9), arm_r=2.4 - 0.5 * math.sin(t * 9),
                       leg_l=0.6 * math.sin(t * 11), leg_r=-0.6 * math.sin(t * 11), lift=False)
            # Kevin hängt: Gürtelschnalle am Magneten (Bauch ~ y-230*s)
            kp["y"] = kb_y + 240 * 0.5
            draw_bob(c, kp)
            rrect(c, -120 * 0.5, kb_y + 0, 240 * 0.5, 34 * 0.5, 6); fill_out(c, rgb("5A3A22"), 4)
            rrect(c, -30, kb_y - 6, 60, 40, 6); fill_out(c, GOLD, 5)
        c.restore()
    w.append(scene)
    if kv_in and u > gs - 0.6:
        # Kevin fliegt aus dem Führerhaus
        pass
    # Bob + Flitzer + Klingel lachen unten
    w.append(lambda c: flitzer(c, 190, FLOOR - 20, 0.5, t, 0.0, look=(1, -0.6), mouth="grin", happy=u > bm))
    w.append(lambda c: klingel(c, 470, FLOOR - 20, 0.5, t, 0.0, rust=1.0, look=(1, -0.8), mouth="grin", happy=u > bm))
    p = bob(x=330, y=FLOOR + 40, s=0.44, t=t, mouth="grin" if u > bm else "o", happy=u > bm, look=(1, -0.7), arm_l=-0.3, arm_r=2.4 if u > bm else 0.3,
            rot=0.05 * math.sin(t * 9) * (u > bm))
    w.append(D(p))
    if u > gs:
        SCR.append(lambda c: WT(c, "ZOING!", 540, 760, 170 * pop_in(u, gs, 0.12), rgb("8FE3FF"), t, sw=18) if u < bm else None)
        IMPACTS.append((VA(14, 74.83), 0.6))
    if u > bm:
        ui.append(lambda c: say(c, tx - 330, ty + 80, ["HOLT MICH", "RUNTER!"], pop_in(u, bm, 0.2), (0.6, 0.6), size=54, col=rgb("E8FFE8")))
        SCR.append(lambda c: WT(c, "HAHAHA!", 540, 1480, 130 * pop_in(u, bm + 0.3, 0.12), YEL, t, sw=16) if u > bm + 0.3 else None)
    label(u, t, gs, "DER MAGNET SCHNAPPT…", "KEVINS GÜRTELSCHNALLE!", GOLD, b_size=96)
    return dict(world=w, ui=ui, cam=dict(z=0.78, fx=620, fy=lerp(930, 910, prog(u, 0, d))))


def S15(t, u, d):
    """Abends in der Garage: Flitzer und Klingel frisch geputzt und glücklich."""
    w, ui = [], []
    ga = V(15, 81.2); gp = V(15, 82.32); gl = V(15, 83.2)
    w.append(lambda c: garage(c, t))
    sh = prog(u, gp - 0.3, gp + 0.5)
    w.append(lambda c: flitzer(c, 390, FLOOR - 20, 0.62, t, 0.0, look=(1, 0), mouth="grin", happy=u > gl, shine=sh))
    w.append(lambda c: klingel(c, 780, FLOOR - 20, 0.62, t, 0.0, rust=1.0 - sh, shine=sh, look=(-1, 0), mouth="grin", happy=u > gl))
    p = bob(x=590, y=FLOOR + 90, s=0.44, t=t, mouth="smile" if u < gl else "grin", happy=u > gl, look=(0, 0), arm_l=-0.3, arm_r=lerp(0.3, 1.6, 0.5 + 0.5 * math.sin(t * 7)) if u < gp else 0.3)
    w.append(D(p))
    w.append(lambda c: bucket(c, 980, FLOOR + 40, 0.6, t))
    if u > gl:
        ui.append(lambda c: hearts_burst(c, u, gl, 590, FLOOR - 450, 8, 4, 320))
    label(u, t, gp, "ABENDS IN DER GARAGE…", "FRISCH GEPUTZT UND GLÜCKLICH!", rgb("FFB3C7"), b_size=86)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.98, 1.08, eio(prog(u, 0, d))), fx=lerp(570, 590, prog(u, 0, d)), fy=lerp(1060, 1080, prog(u, 0, d))))


def S16(t, u, d):
    """TWIST: Papas altes Auto räuspert sich."""
    w, ui = [], []
    ra = V(16, 85.2); au = V(16, 87.04); un = V(16, 87.84); ich = V(16, 89.68)
    w.append(lambda c: garage(c, t))
    pan = eio(prog(u, ra - 0.2, au + 0.2))
    turn = u > ra + 0.3
    w.append(lambda c: old_car(c, 1350, FLOOR - 10, 0.95, t, look=(-1, 0.2), mouth="o" if (ra < u < ra + 0.8 or talking(u, un, ich + 0.9, t)) else "smile",
                               blink=1.0 if u > ra else 0.1, brow=0.6 if u > ich else 0.0, bounce=12 * abs(math.sin(t * 8)) * (ra < u < ra + 0.7)))
    w.append(lambda c: flitzer(c, 390, FLOOR - 20, 0.62, t, 0.0, look=(1, -0.2) if turn else (0, 0), mouth="o" if turn else "grin", ma=1.3, shine=0.6,
                               blink=1.0))
    w.append(lambda c: klingel(c, 760, FLOOR - 20, 0.62, t, 0.0, rust=0.0, shine=0.6, look=(1, -0.2) if turn else (-1, 0), mouth="o" if turn else "grin"))
    p = bob(x=580, y=FLOOR + 90, s=0.44, t=t, mouth="o" if turn else "smile", es=1.0 + 0.5 * turn, brow_up=50 * turn, look=(1, 0) if turn else (0, 0))
    w.append(D(p))
    if ra < u < un:
        SCR.append(lambda c: WT(c, "ÄHEM!", 540, 760, 160 * pop_in(u, ra, 0.12), OLDCAR, t, sw=18))
        IMPACTS.append((VA(16, 85.2), 0.25))
    if u > un:
        ui.append(lambda c: say(c, 1110, FLOOR - 580, ["Und wann fahren wir mal,", "wo ICH hin will?"], pop_in(u, un, 0.2), (0.1, 1), size=60, col=rgb("FFF0D6")))
    if u > ich + 0.5:
        SCR.append(lambda c: WT(c, "OH NEIN!", 540, 1480, 130 * pop_in(u, ich + 0.5, 0.12), RED, t, sw=16))
    label(u, t, au, "DA RÄUSPERT SICH…", "PAPAS ALTES AUTO!", OLDCAR)
    return dict(world=w, ui=ui, cam=dict(z=lerp(1.0, 0.86, pan), fx=lerp(570, 990, pan), fy=lerp(1070, 1010, pan)))


def S17(t, u, d):
    schreib = F(17, 0.55)
    folge = F(17, 0.85)
    w = [lambda c: rays_bg(c, t, rgb("2E86DE"), rgb("4A9BEE"))]
    kq = prog(u, 0, 0.3)

    def endcard(c):
        c.set_source_rgba(0.03, 0.04, 0.15, 0.45 * kq); c.paint()
        s1 = max(0.001, eback(prog(u, 0.05, 0.35)))
        c.save(); c.translate(540, 540); c.scale(s1, s1); c.translate(-540, -540)
        text_out(c, "Wohin würde DEIN", 540, 420, 84, WHITE, sw=14)
        text_out(c, "Fahrrad", 540, 545, 120, YEL, sw=16)
        text_out(c, "fahren?", 540, 665, 96, rgb("5EE0D2"), sw=16)
        c.restore()
        s2 = max(0.001, eback(prog(u, 0.4, 0.7)))
        by = 1340 - abs(math.sin(t * 5)) * 30
        flitzer(c, 480, by, 0.55 * s2, t, t * 6, look=(0, 0), mouth="grin", happy=True)
        draw_bob(c, rider(480, by, 0.55 * s2, t, t * 6, mouth="grin", happy=True, arm_r=2.6, arm_l=1.3))
        klingel(c, 840, 1340 - abs(math.sin(t * 5 + 1)) * 30, 0.5 * s2, t, t * 6, rust=0.0, look=(-0.5, 0), mouth="grin", happy=True)
        text_out(c, "Schreib's in die Kommentare!", 540, 1430, 56 * max(0.001, eback(prog(u, schreib, schreib + 0.3))), YEL)
        s4 = max(0.001, eback(prog(u, folge, folge + 0.3)))
        pul = 1 + 0.06 * math.sin(max(0, u - folge - 0.3) * 8)
        c.save(); c.translate(540, 1570); c.scale(s4 * pul, s4 * pul)
        rrect(c, -330, -75, 660, 150, 75); fill_out(c, RED, 8)
        c.restore()
        text_out(c, "+ Folge Bob", 540, 1595, 72 * s4 * pul, WHITE, sw=10)
    return dict(world=w, ui=[], cam=dict(z=0.7, fx=540, fy=1000), post=[endcard])


FNS = [S0, S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16, S17]
BASE_IMPACTS = []
ZBOOST = {0: (1.0, 0), 17: (1.0, 0), 10: (1.05, 40), 11: (1.05, 40), 12: (1.05, 40), 13: (1.05, 40), 14: (1.05, 40)}


def frame(ctx, t):
    B.CAPTIONS = CAPTIONS
    IMPACTS.clear(); IMPACTS.extend(BASE_IMPACTS)
    LAB.clear(); SCR.clear(); POST.clear()
    i = max(k for k in range(len(FNS)) if ST[k] <= t)
    i = min(i, len(FNS) - 1)
    r = FNS[i](t, t - ST[i], ST[i + 1] - ST[i])
    B.IMPACTS[:] = IMPACTS
    cam = dict(r.get("cam", {}))
    zb = ZBOOST.get(i, (1.15, 60))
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
        os.makedirs("stills66", exist_ok=True)
        for ts in sys.argv[2:]:
            render_png(float(ts), f"stills66/f_{float(ts):05.2f}.png")
    elif sys.argv[1] == "st":
        print(ST, DUR)
    elif sys.argv[1] == "sheet":
        os.makedirs("stills66", exist_ok=True)
        ts = []
        for i in range(len(FNS)):
            for f in (0.3, 0.85):
                ts.append(round(ST[i] + f * (ST[i + 1] - ST[i]), 2))
        for tt in ts:
            render_png(tt, f"stills66/s_{tt:06.2f}.png")
        print(" ".join(f"stills66/s_{tt:06.2f}.png" for tt in ts))
    else:
        render_range(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
