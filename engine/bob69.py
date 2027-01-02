#!/usr/bin/env python3
"""Was wäre, wenn jeder Gedanke als Sprechblase über deinem Kopf schwebt – und Kevin sie alle liest? (>60 s)

Neu: Gedanken-Wolke mit Text (`tb`, wackelt + Pünktchen-Spur zum Kopf), Bett mit Bob (`bed69`), Pfannkuchen-Turm
(`pancake_tower`), Bus-Innenraum mit Fahrgästen, Mathe-Arbeit (`test_paper`), dickes Notizbuch + Bleistift
(`notebook`), Fußballplatz (`pitch`) + Tor mit Netz (`goal`) + Torwart-Sprung, Garten mit Baumhaus, Leiter,
Tür + Eimer (`treehouse`), Schlüssel (`key`), Blumentopf hebt sich, Wasser-Schwall (`water_dump`), Tropfen,
Wohnzimmer-Abend mit Hund + Gedanken-Wurst (`sausage`), Papa knallrot.
Twist: Über Bobs Hund erscheint „Ich weiß, wer die Wurst geklaut hat…“ – Papa wird knallrot."""
import sys, os, math, random, subprocess
import cairo
import bob as B
from bob import (W, H, FPS, FLOOR, rgb, clamp, lerp, prog, eo, ei, eio, eback, bob, walk, draw_bob,
                 sparkle, heart, text_out, rrect, fill_out, line, background, head_pos, hearts_burst,
                 star, OUT, WHITE, YEL, GOLD, GREEN, GREY, RED, BLUE, PINK, FONT)
from bob14 import say, pop_in, wobble_text, dog
from bob16 import teacher, glasses
from bob21 import bedroom, bed, blanket
from bob23 import living_room
from bob25 import lerp_c, kid
from bob30 import bus_bg, bus_seat
from bob31 import football
from bob41 import speed_lines, draw_papa, PAPA
from bob44 import glow
from bob52 import pancakes
from bob60 import kevin, lena, mia, tom, ali, hand, KEV, LENA, WOOD, WOOD2, sky, cloud, kitchen, table
from bob62 import confetti
from bob63 import flowerpot, garden_fence
from bob64 import classroom64, school_desk, rays_bg
from bob67 import plate

try:
    from vo69_segments import SEGS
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


GRASS = rgb("6CC25A"); GRASS2 = rgb("5BAF4B")
BARK = rgb("8B5A2B"); LEAF = rgb("3FAE55"); LEAF2 = rgb("2E8F44")
NOTE = rgb("F2E6C9"); NOTEC = rgb("2E4A7A")
WATER = rgb("6FC8FF")
BUCKET = rgb("9AA6B8")
SAUS = rgb("C8553D")
RED2 = rgb("FF3B3B")


# ------------------------------------------------------------------ Gedanken-Wolke
_MS = cairo.Context(cairo.ImageSurface(cairo.FORMAT_RGB24, 10, 10))


def tw(txt, size):
    _MS.select_font_face(FONT, cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD); _MS.set_font_size(size)
    return _MS.text_extents(txt).x_advance


def tb(c, x, y, lines_, k, hx=None, hy=None, size=52, col=WHITE, txtcol=OUT, t=0.0, icon=None, wob=1.0):
    """Gedanken-Wolke mit Text bei (x, y); Pünktchen-Spur zum Kopf (hx, hy). k = Pop-Skalierung."""
    if k <= 0.01:
        return
    if isinstance(lines_, str):
        lines_ = [lines_]
    ws = [tw(l, size) for l in lines_]
    lh = size * 1.2
    w = max(ws + [120]) + 90; h = lh * len(lines_) + 70 + (110 if icon else 0)
    x = clamp(x, w / 2 + 30, W - w / 2 - 30)
    # im Bildschirm halten: nicht unter die Untertitel (oben) und nicht ins Label (unten)
    z = abs(c.get_matrix().xx) or 1.0
    R0 = min(70, h * 0.42)
    _, top = c.user_to_device(x, y - h / 2 - R0)
    _, bot = c.user_to_device(x, y + h / 2 + R0)
    if top < 565:
        y += (565 - top) / z
    elif bot > 1620:
        y -= (bot - 1620) / z
    lx, _ = c.user_to_device(x - w / 2 - R0, y)
    rx, _ = c.user_to_device(x + w / 2 + R0, y)
    if lx < 15:
        x += (15 - lx) / z
    elif rx > W - 15:
        x -= (rx - W + 15) / z
    # Spur
    if hx is not None:
        for j, (q, r) in enumerate(((0.78, 14), (0.55, 22), (0.3, 30))):
            px = lerp(hx, x, q * 0.9); py = lerp(hy - 40, y + h / 2, q)
            kk = clamp(k * 3 - j * 0.4)
            if kk > 0.01:
                c.new_path(); c.arc(px, py, r * kk, 0, 2 * math.pi); fill_out(c, col, 5)
    c.save(); c.translate(x, y + 4 * math.sin(t * 2.5) * wob); c.scale(k, k); c.rotate(0.02 * math.sin(t * 2) * wob)
    # Wolkenrand aus Kreisen
    c.new_path()
    nx = max(3, int(w / 110)); ny = max(2, int(h / 110))
    pts = []
    for i in range(nx + 1):
        pts.append((-w / 2 + i * w / nx, -h / 2)); pts.append((-w / 2 + i * w / nx, h / 2))
    for j in range(1, ny):
        pts.append((-w / 2, -h / 2 + j * h / ny)); pts.append((w / 2, -h / 2 + j * h / ny))
    R = min(70, h * 0.42)
    for px, py in pts:
        c.new_sub_path(); c.arc(px, py, R, 0, 2 * math.pi)
    c.set_source_rgb(*OUT); c.set_line_width(14); c.stroke_preserve(); c.set_source_rgb(*col); c.fill()
    rrect(c, -w / 2, -h / 2, w, h, 30); c.set_source_rgb(*col); c.fill()
    c.select_font_face(FONT, cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD); c.set_font_size(size)
    y0 = -h / 2 + 35 + (110 if icon else 0)
    for i, (l, lw) in enumerate(zip(lines_, ws)):
        c.move_to(-lw / 2, y0 + lh * (i + 0.78)); c.set_source_rgb(*txtcol); c.show_text(l)
    c.new_path()
    if icon:
        icon(c, 0, -h / 2 + 85)
    c.restore()


def TB(ui, u, t0, t1, x, y, lines_, p=None, size=52, col=WHITE, txtcol=OUT, t=0.0, icon=None):
    if t0 < u < t1:
        k = pop_in(u, t0, 0.3) * (1 - prog(u, t1 - 0.2, t1))
        hx, hy = (head_pos(p)[0], head_pos(p)[1] - 150 * p["s"]) if p else (None, None)
        ui.append(lambda c: tb(c, x, y, lines_, k, hx, hy, size, col, txtcol, t, icon))


# ------------------------------------------------------------------ Requisiten
def pancake_tower(c, x, y, s, n, t, syrup=1.0):
    """Stapel Pfannkuchen auf einem Teller, n wächst (float)."""
    plate(c, x, y + 10 * s, 1.3 * s)
    c.save(); c.translate(x, y); c.scale(s, s)
    full = int(n); fr = n - full
    for k in range(full + 1):
        kk = 1.0 if k < full else eback(fr)
        if kk <= 0.01:
            break
        yy = -k * 34 - 20
        wob = 6 * math.sin(t * 3 + k * 0.7) * (k / 12)
        c.save(); c.translate(wob, yy); c.scale(kk, kk)
        c.new_path(); c.save(); c.scale(1.0, 0.32); c.arc(0, 0, 130, 0, 2 * math.pi); c.restore(); fill_out(c, rgb("F2B45A"), 6)
        c.new_path(); c.save(); c.translate(0, -6); c.scale(1.0, 0.24); c.arc(0, 0, 108, 0, 2 * math.pi); c.restore(); c.set_source_rgb(*rgb("F7C978")); c.fill()
        c.restore()
    top = -(full) * 34 - 20
    if syrup > 0.01 and n > 1:
        c.new_path(); c.move_to(-90, top - 4)
        for j in range(6):
            xx = -90 + j * 36
            c.curve_to(xx + 6, top + 40 * syrup * (0.5 + 0.5 * (j % 2)), xx + 30, top + 40 * syrup * (0.5 + 0.5 * (j % 2)), xx + 36, top - 4)
        c.close_path(); c.set_source_rgba(*rgb("B5651D"), 0.9); c.fill()
        rrect(c, -26, top - 40, 52, 30, 6); fill_out(c, rgb("FFE9A0"), 4)
    c.restore()
    return y + top * s


def test_paper(c, x, y, s, rot=0.0, marks=0.0, t=0.0):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    rrect(c, -160, -200, 320, 400, 10); fill_out(c, WHITE, 6)
    text_out(c, "MATHE", 0, -140, 46, RED, sw=0)
    for k, q in enumerate(("12 × 7 =", "81 : 9 =", "√49 =")):
        text_out(c, q, -30, -60 + k * 80, 38, OUT, sw=0)
        if marks > 0.01:
            text_out(c, "?", 110, -60 + k * 80, 50 * marks, RED, sw=0)
    line(c, [(-130, -175), (130, -175)], 3, BLUE, 0.6)
    c.restore()


def notebook(c, x, y, s, rot=0.0, fill=0.0, t=0.0, wet=0.0):
    """Dickes Notizbuch, aufgeschlagen; fill 0..1 = vollgeschriebene Zeilen."""
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    rrect(c, -230, -160, 460, 320, 18); fill_out(c, lerp_c(rgb("3B3F8C"), rgb("2B2F55"), wet), 8)
    for sg in (-1, 1):
        rrect(c, sg * 110 - 105, -145, 210, 290, 10); fill_out(c, lerp_c(NOTE, rgb("D7E6F2"), wet), 5)
    line(c, [(0, -150), (0, 150)], 8, OUT)
    nl = 7 * 2
    done = fill * nl
    for k in range(nl):
        side = -1 if k < 7 else 1
        row = k % 7
        L = clamp(done - k) * 170
        if L > 1:
            yy = -110 + row * 36
            xx0 = side * 110 - 85
            pts = [(xx0 + j * L / 10, yy + 5 * math.sin(j * 1.9 + k)) for j in range(11)]
            line(c, pts, 5, NOTEC, 0.9 * (1 - 0.5 * wet))
    # Gummiband + Titel
    rrect(c, 170, -160, 20, 320, 4); c.set_source_rgb(*RED); c.fill()
    c.restore()


def pencil2(c, x, y, s, rot):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    rrect(c, -14, -170, 28, 150, 4); fill_out(c, YEL, 5)
    c.new_path(); c.move_to(-14, -20); c.line_to(14, -20); c.line_to(0, 20); c.close_path(); fill_out(c, rgb("F2D0A0"), 4)
    c.new_path(); c.move_to(-5, 6); c.line_to(5, 6); c.line_to(0, 20); c.close_path(); c.set_source_rgb(*OUT); c.fill()
    rrect(c, -14, -196, 28, 30, 6); fill_out(c, PINK, 4)
    c.restore()


def pitch(c, t, off=0.0, crowd=1.0, cheer=0.0):
    sky(c, rgb("74C7FF"), rgb("E9F8FF"))
    cloud(c, 200 - off * 0.1 + t * 10, 250, 1.0); cloud(c, 900 - off * 0.1 + t * 6, 170, 0.8)
    # Bäume + Zuschauer-Bank hinten
    for k in range(-3, 9):
        x = k * 230 - off * 0.3
        c.new_path(); c.arc(x, FLOOR - 470, 120, 0, 2 * math.pi); fill_out(c, LEAF2 if k % 2 else LEAF, 6)
    rrect(c, -1400, FLOOR - 420, W + 2800, 140, 0); fill_out(c, rgb("D9E3EE"), 6)
    if crowd > 0.01:
        r = random.Random(3)
        for k in range(-14, 32):
            x = k * 72 - (off * 0.5) % 72 + r.uniform(-8, 8)
            jy = abs(math.sin(t * 8 + k)) * (10 + 30 * cheer)
            col = [RED, YEL, rgb("4ECDC4"), rgb("9B59B6"), PINK, rgb("FF9F43")][k % 6]
            c.new_path(); c.arc(x, FLOOR - 420 - jy, 30, 0, 2 * math.pi); fill_out(c, col, 4)
            if cheer > 0.3 and k % 3 == 0:
                line(c, [(x - 20, FLOOR - 430 - jy), (x - 40, FLOOR - 500 - jy)], 9, OUT)
    # Rasen mit Streifen
    c.rectangle(-3000, FLOOR - 280, W + 6000, 4000); c.set_source_rgb(*GRASS); c.fill()
    for k in range(-12, 20):
        x0 = k * 200 - off
        c.new_path(); c.move_to(x0, FLOOR - 280); c.line_to(x0 + 100, FLOOR - 280); c.line_to(x0 + 100 + 300, H + 800); c.line_to(x0 + 300, H + 800)
        c.close_path(); c.set_source_rgb(*GRASS2); c.fill()
    line(c, [(-3000, FLOOR - 280), (W + 3000, FLOOR - 280)], 6)
    line(c, [(-3000, FLOOR + 160), (W + 3000, FLOOR + 160)], 8, WHITE, 0.9)


def goal(c, x, base, s=1.0, shake=0.0, t=0.0):
    c.save(); c.translate(x, base); c.scale(s, s)
    # Netz
    c.save(); c.translate(shake * 10 * math.sin(t * 40), 0)
    for k in range(13):
        xx = -400 + k * 66.7
        line(c, [(xx, -560), (xx + (xx * 0.08), -20)], 3, WHITE, 0.8)
    for k in range(9):
        yy = -560 + k * 66
        line(c, [(-400, yy), (400, yy)], 3, WHITE, 0.8)
    c.restore()
    for pts in ([(-420, 0), (-420, -580), (420, -580), (420, 0)],):
        line(c, pts, 34, OUT); line(c, pts, 22, WHITE)
    c.restore()


def ball_arrow(c, x, y, s, ang):
    c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s)
    line(c, [(-40, 0), (40, 0)], 14, RED)
    c.new_path(); c.move_to(60, 0); c.line_to(25, -28); c.line_to(25, 28); c.close_path(); c.set_source_rgb(*RED); c.fill()
    c.restore()


def garden(c, t, dusk=0.0):
    sky(c, lerp_c(rgb("7FD0FF"), rgb("FF9E6B"), dusk), lerp_c(rgb("E9F8FF"), rgb("FFE3A8"), dusk))
    c.new_path(); c.arc(900, 260, 80, 0, 2 * math.pi); c.set_source_rgb(*lerp_c(YEL, rgb("FF7B4A"), dusk)); c.fill()
    cloud(c, 150 + t * 12, 220, 0.9); cloud(c, 700 + t * 8, 330, 0.7)
    # Häuser hinten
    for k, col in enumerate((rgb("FFB38A"), rgb("9BD4C4"), rgb("F7B2C8"), rgb("FFD27F"))):
        hx = -200 + k * 480
        rrect(c, hx - 150, FLOOR - 700, 300, 400, 0); fill_out(c, col, 6)
        c.new_path(); c.move_to(hx - 180, FLOOR - 700); c.line_to(hx, FLOOR - 860); c.line_to(hx + 180, FLOOR - 700); c.close_path(); fill_out(c, rgb("B5655A"), 6)
        rrect(c, hx - 50, FLOOR - 620, 100, 90, 6); fill_out(c, rgb("FFF3C4"), 5)
    c.rectangle(-3000, FLOOR - 300, W + 6000, 4000); c.set_source_rgb(*GRASS); c.fill()
    line(c, [(-3000, FLOOR - 300), (W + 3000, FLOOR - 300)], 6)
    garden_fence(c, -600, 1700, FLOOR - 200, rgb("FFF6E6"))
    r = random.Random(5)
    for k in range(40):
        gx = r.uniform(-300, 1400); gy = r.uniform(FLOOR - 150, FLOOR + 500)
        line(c, [(gx, gy), (gx - 8, gy - 26)], 5, GRASS2); line(c, [(gx, gy), (gx + 8, gy - 24)], 5, GRASS2)
    if dusk > 0.01:
        c.rectangle(-3000, -3000, W + 6000, H + 6000); c.set_source_rgba(0.3, 0.1, 0.3, 0.15 * dusk); c.fill()


TH_X = 700            # Baumhaus-Stamm
TH_FLOOR = FLOOR - 820  # Plattform (Oberkante)


def treehouse(c, t, door=0.0, tip=0.0, bucket_on=True, crown_front=False):
    """Baum mit Baumhaus; door 0..1 öffnet, tip 0..1 kippt den Eimer über der Tür."""
    x = TH_X
    if not crown_front:
        # Stamm
        c.new_path(); c.move_to(x - 90, FLOOR + 20); c.curve_to(x - 60, FLOOR - 400, x - 80, FLOOR - 700, x - 60, TH_FLOOR - 300)
        c.line_to(x + 60, TH_FLOOR - 300); c.curve_to(x + 80, FLOOR - 700, x + 60, FLOOR - 400, x + 100, FLOOR + 20); c.close_path()
        fill_out(c, BARK, 8)
        for k in range(5):
            line(c, [(x - 30 + k * 14, FLOOR - 100 - k * 120), (x - 20 + k * 14, FLOOR - 180 - k * 120)], 5, OUT, 0.5)
        # Kronen-Rückseite
        for (dx, dy, r) in ((-260, -620, 200), (240, -640, 210), (0, -760, 240), (-380, -420, 150), (380, -430, 160)):
            c.new_path(); c.arc(x + dx, TH_FLOOR + dy + 300, r, 0, 2 * math.pi); fill_out(c, LEAF2, 7)
        # Plattform
        rrect(c, x - 330, TH_FLOOR, 660, 50, 10); fill_out(c, WOOD, 7)
        for sg in (-1, 1):
            line(c, [(x + sg * 300, TH_FLOOR + 50), (x + sg * 80, TH_FLOOR + 260)], 18, WOOD2)
        # Hütte
        rrect(c, x - 250, TH_FLOOR - 380, 500, 380, 8); fill_out(c, rgb("E3A857"), 8)
        for k in range(1, 6):
            line(c, [(x - 250, TH_FLOOR - 380 + k * 63), (x + 250, TH_FLOOR - 380 + k * 63)], 4, rgb("B47B34"))
        c.new_path(); c.move_to(x - 300, TH_FLOOR - 370); c.line_to(x, TH_FLOOR - 560); c.line_to(x + 300, TH_FLOOR - 370); c.close_path(); fill_out(c, RED, 8)
        # Fenster
        rrect(c, x + 100, TH_FLOOR - 300, 100, 100, 10); fill_out(c, rgb("FFF3C4"), 6)
        line(c, [(x + 150, TH_FLOOR - 300), (x + 150, TH_FLOOR - 200)], 5); line(c, [(x + 100, TH_FLOOR - 250), (x + 200, TH_FLOOR - 250)], 5)
        # Tür
        dx0 = x - 170
        rrect(c, dx0, TH_FLOOR - 280, 170, 280, 10); c.set_source_rgb(*rgb("3A2A20")); c.fill()
        dw = 170 * (1 - 0.85 * door)
        rrect(c, dx0, TH_FLOOR - 280, dw, 280, 10); fill_out(c, WOOD2, 6)
        if door < 0.5:
            c.new_path(); c.arc(dx0 + dw - 30, TH_FLOOR - 140, 12, 0, 2 * math.pi); fill_out(c, GOLD, 4)
        # Schild
        rrect(c, x - 200, TH_FLOOR - 350, 240, 56, 8); fill_out(c, rgb("FFF6E6"), 5)
        text_out(c, "BOBS BUDE", x - 80, TH_FLOOR - 310, 34, RED, sw=0)
    if bucket_on and not crown_front:
        # Eimer über der Tür auf einem Brett
        bx, by = x - 85, TH_FLOOR - 300
        rrect(c, bx - 80, by, 160, 16, 4); fill_out(c, WOOD, 4)
        c.save(); c.translate(bx + 60, by); c.rotate(-2.2 * eo(tip))
        c.new_path(); c.move_to(-110, 0); c.line_to(-10, 0); c.line_to(-20, -110); c.line_to(-100, -110); c.close_path()
        fill_out(c, BUCKET, 6)
        c.new_path(); c.save(); c.translate(-60, -110); c.scale(40, 10); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); c.set_source_rgb(*WATER); c.fill()
        c.restore()
    if crown_front:
        for (dx, dy, r) in ((-420, -560, 150), (430, -580, 150)):
            c.new_path(); c.arc(x + dx, TH_FLOOR + dy + 300, r, 0, 2 * math.pi); fill_out(c, LEAF, 7)


def ladder(c, x, top, base, w=130):
    for sg in (-1, 1):
        line(c, [(x + sg * w / 2, top), (x + sg * w / 2 - sg * 10, base)], 20, OUT); line(c, [(x + sg * w / 2, top), (x + sg * w / 2 - sg * 10, base)], 10, WOOD)
    yy = top + 40
    while yy < base:
        line(c, [(x - w / 2 + 6, yy), (x + w / 2 - 6, yy)], 12, WOOD2); yy += 110


def water_dump(c, x, y, k, t):
    """Wasser-Schwall von oben auf (x, y). k = 0..1."""
    if k <= 0.01 or k >= 1:
        return
    L = 380 * eo(clamp(k * 2)); wdt = 140 + 60 * k
    a = 1 - prog(k, 0.7, 1.0)
    c.new_path(); c.move_to(x - 60, y - 380); c.curve_to(x - 80, y - 380 + L * 0.5, x - wdt, y - 380 + L, x - wdt * 0.8, y - 380 + L)
    c.line_to(x + wdt * 0.8, y - 380 + L); c.curve_to(x + wdt, y - 380 + L, x + 80, y - 380 + L * 0.5, x + 60, y - 380); c.close_path()
    c.set_source_rgba(*WATER, 0.85 * a); c.fill_preserve(); c.set_source_rgba(*OUT, 0.6 * a); c.set_line_width(5); c.stroke()
    r = random.Random(9)
    for j in range(18):
        an = r.uniform(-2.8, -0.3); sp = r.uniform(200, 520)
        q = clamp(k * 1.6 - 0.4)
        px = x + math.cos(an) * sp * q; py = y + math.sin(an) * sp * q + 600 * q * q
        c.new_path(); c.arc(px, py, r.uniform(10, 22) * (1 - q * 0.5), 0, 2 * math.pi); c.set_source_rgba(*WATER, 0.9 * a); c.fill()


def drips(c, p, t, a=1.0):
    hx, hy = head_pos(p); s = p["s"]
    for k in range(6):
        q = (t * 1.3 + k / 6) % 1
        dx = (-130 + k * 52) * s
        yy = hy + (60 + q * 360) * s
        c.new_path(); c.move_to(hx + dx, yy - 18 * s); c.curve_to(hx + dx + 12 * s, yy, hx + dx + 10 * s, yy + 12 * s, hx + dx, yy + 12 * s)
        c.curve_to(hx + dx - 10 * s, yy + 12 * s, hx + dx - 12 * s, yy, hx + dx, yy - 18 * s)
        c.set_source_rgba(*WATER, a * (1 - q)); c.fill()
    # Pfütze
    c.new_path(); c.save(); c.translate(p["x"], p["y"] + 10); c.scale(1, 0.18); c.arc(0, 0, 220 * s / 0.58, 0, 2 * math.pi); c.restore()
    c.set_source_rgba(*WATER, 0.55 * a); c.fill()


def key(c, x, y, s, rot=0.0, shine=0.0, t=0.0):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    if shine > 0.01:
        glow(c, 0, 0, 120, (1, 0.9, 0.4), 0.8 * shine)
    c.new_path(); c.arc(-50, 0, 34, 0, 2 * math.pi); c.new_sub_path(); c.arc(-50, 0, 14, 0, 2 * math.pi)
    c.set_fill_rule(cairo.FILL_RULE_EVEN_ODD); fill_out(c, GOLD, 6); c.set_fill_rule(cairo.FILL_RULE_WINDING)
    rrect(c, -20, -10, 110, 20, 6); fill_out(c, GOLD, 5)
    rrect(c, 60, 8, 14, 26, 3); fill_out(c, GOLD, 4); rrect(c, 80, 8, 14, 20, 3); fill_out(c, GOLD, 4)
    c.restore()
    if shine > 0.3:
        sparkle(c, x + 60 * s, y - 40 * s, 30 * shine, 1.0)


def sausage(c, x, y, s, rot=0.0):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    rrect(c, -110, -34, 220, 68, 34); fill_out(c, SAUS, 7)
    for k in (-1, 1):
        line(c, [(k * 110, 0), (k * 135, k * 8)], 8, OUT)
    for k in range(3):
        line(c, [(-50 + k * 45, -20), (-35 + k * 45, 18)], 4, lerp_c(SAUS, WHITE, 0.4))
    c.restore()


def papa(**kw):
    d = dict(body=PAPA, s=0.6); d.update(kw); return bob(**d)


def laugh_fx(c, x, y, t, a=1.0, txt="HIHI"):
    for k in range(3):
        q = (t * 0.9 + k / 3) % 1
        text_out(c, txt, x + 80 * math.sin(k * 2.1 + t) , y - q * 160, 44 * (0.6 + 0.6 * q), YEL, a * (1 - q), sw=8)


def blush_face(c, p, k):
    """Knallrotes Gesicht: rote Fläche über den Kopf."""
    if k <= 0.01:
        return
    hx, hy = head_pos(p); s = p["s"]
    c.new_path(); c.arc(hx, hy, 150 * s, 0, 2 * math.pi); c.set_source_rgba(*RED2, 0.45 * k); c.fill()
    for sg in (-1, 1):
        c.new_path(); c.save(); c.translate(hx + sg * 80 * s, hy + 30 * s); c.scale(40 * s, 22 * s); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore()
        c.set_source_rgba(*RED2, 0.8 * k); c.fill()
    if k > 0.6:
        for sg in (-1, 1):
            q = (p["t"] * 1.5 + (sg + 1) * 0.25) % 1
            c.new_path(); c.arc(hx + sg * 130 * s, hy - 160 * s - q * 120 * s, (18 + 20 * q) * s, 0, 2 * math.pi); c.set_source_rgba(1, 1, 1, 0.7 * (1 - q)); c.fill()


def magnifier(c, x, y, s, rot=0.0):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    line(c, [(50, 50), (150, 150)], 30, OUT); line(c, [(50, 50), (150, 150)], 18, WOOD2)
    c.new_path(); c.arc(0, 0, 80, 0, 2 * math.pi); c.set_source_rgba(0.8, 0.95, 1, 0.45); c.fill_preserve(); c.set_source_rgb(*OUT); c.set_line_width(18); c.stroke()
    c.new_path(); c.arc(-20, -25, 30, 3.4, 4.4); c.set_source_rgba(1, 1, 1, 0.8); c.set_line_width(8); c.stroke()
    c.restore()


def trophy(c, x, y, s, t):
    c.save(); c.translate(x, y); c.scale(s, s)
    glow(c, 0, -160, 220, (1, 0.9, 0.4), 0.6)
    rrect(c, -90, -40, 180, 40, 6); fill_out(c, WOOD2, 6)
    rrect(c, -30, -110, 60, 70, 6); fill_out(c, GOLD, 6)
    c.new_path(); c.move_to(-110, -300); c.line_to(110, -300); c.curve_to(110, -160, 40, -110, 0, -110); c.curve_to(-40, -110, -110, -160, -110, -300); c.close_path()
    fill_out(c, GOLD, 7)
    for sg in (-1, 1):
        c.new_path(); c.arc(sg * 120, -240, 40, -1.6 if sg > 0 else 1.6, 1.6 if sg > 0 else 4.7); c.set_source_rgb(*OUT); c.set_line_width(14); c.stroke()
    star(c, 0, -220, 36, t, WHITE)
    c.restore()


# ------------------------------------------------------------------ Bild-Helfer
CAPTIONS_RAW = [
    "Jeder *Gedanke* schwebt über deinem *Kopf?!*",
    "*PLOPP!* Hunger auf *Pfannkuchen!*",
    "Papa *liest* mit – ein *Riesen-Stapel!*",
    "Im *Bus* sieht *jeder* seine Gedanken …",
    "Lena wird *knallrot!*",
    "Mathearbeit: *„Keine Ahnung!“*",
    "Kevin schreibt *alles* mit!",
    "*„Ich kenne alle deine Geheimnisse.“*",
    "Kevin *hält jeden Ball!*",
    "*„Der Schlüssel liegt unterm Blumentopf.“*",
    "Kevin *schnappt* sich den *Schlüssel!*",
    "*Absicht!* Ein *Eimer Wasser* – *PLATSCH!*",
    "*„Ich will doch nur dazugehören.“*",
    "*„Dann spiel doch mit uns.“*",
    "Ein *Team* – ganz *ohne Worte!*",
    "Der *Hund* weiß, wer die *Wurst* geklaut hat!",
    "",
]
CAPTIONS = [(ST[i], ST[i + 1], txt) for i, txt in enumerate(CAPTIONS_RAW) if txt]
IMPACTS = []
LAB = []
SCR = []
POST = []


def fit(txt, size, maxw=960):
    w = tw(txt, size)
    return size if w <= maxw else size * maxw / w


def WT(c, txt, x, y, size, col=WHITE, t=0.0, sw=14):
    if size <= 0.5:
        return
    y = max(y, 700)
    s_ = fit(txt, size, 920)
    w_ = tw(txt, s_)
    x = clamp(x, w_ / 2 + 70, W - w_ / 2 - 70)
    wobble_text(c, txt, x, y, s_, col, t, sw=sw)


def label(u, t, t_switch, a_txt, b_txt, b_col=YEL, a_size=100, b_size=110):
    a_size = fit(a_txt, a_size); b_size = fit(b_txt, b_size, 900) if b_txt else 0
    if u > t_switch and b_txt:
        LAB.append(lambda c: WT(c, b_txt, 540, 1730, b_size * eback(prog(u, t_switch, t_switch + 0.25)), b_col, t, sw=16))
    elif u <= t_switch and a_txt:
        LAB.append(lambda c: text_out(c, a_txt, 540, 1730, a_size * pop_in(u, 0.0), WHITE, sw=14))


def fx_text(u, t0, t, txt, col=YEL, size=130, y=780, dur=1.4, x=540):
    if t0 < u < t0 + dur:
        SCR.append(lambda c: WT(c, txt, x, y, size * pop_in(u, t0, 0.15) * (1 - 0.3 * prog(u, t0 + dur - 0.3, t0 + dur)), col, t, sw=16))


def talking(u, a, b, t):
    return a < u < b and (t * 7) % 1 < 0.55


def bubble(ui, u, t0, t1, x, y, lines_, tail=(0, 1), size=54):
    if t0 < u < t1:
        ui.append(lambda c: say(c, x, y, lines_, pop_in(u, t0, 0.2) * (1 - prog(u, t1 - 0.2, t1)), tail=tail, size=size))


def pizza_icon(c, x, y):
    c.new_path(); c.move_to(x - 50, y - 40); c.line_to(x + 50, y - 40); c.line_to(x, y + 45); c.close_path(); fill_out(c, rgb("F6C14B"), 5)
    for dx, dy in ((-18, -20), (14, -22), (0, 8)):
        c.new_path(); c.arc(x + dx, y + dy, 9, 0, 2 * math.pi); c.set_source_rgb(*RED); c.fill()


def heart_icon(c, x, y):
    heart(c, x, y, 1.4, PINK)


def ball_icon(c, x, y):
    football(c, x, y, 45, 0.3)


# ------------------------------------------------------------------ Szenen
def S0(t, u, d):
    """Hook: Gedanken ploppen über Bob, Kevin späht mit Lupe herein."""
    w, ui = [], []
    w.append(lambda c: rays_bg(c, t, rgb("7C5CFF"), rgb("9C84FF")))
    kv = V(0, 4.8)
    p = bob(x=430, y=FLOOR + 80, s=0.62, t=t, look=(0.3, -0.8), mouth="o" if u < kv else "frown", es=1.3, brow_up=20,
            arm_l=-0.5 + 0.2 * math.sin(t * 4), arm_r=0.5, head_rot=0.05 * math.sin(t * 3))
    w.append(D(p))
    hx, hy = head_pos(p)
    th = [(V(0, 1.6), 250, 800, "Pizza?", pizza_icon), (V(0, 2.5), 760, 690, "Lena", heart_icon), (V(0, 3.4), 560, 980, "Keine Ahnung!", None)]
    for t0, x, y, txt, ic in th:
        k = pop_in(u, t0, 0.3)
        if k > 0.01:
            ui.append(lambda c, x=x, y=y, txt=txt, k=k, ic=ic: tb(c, x, y, [txt], k, hx, hy - 90, 54, WHITE, OUT, t, ic))
    kin = eo(prog(u, kv - 0.3, kv + 0.4))
    kp = kevin(x=lerp(1300, 880, kin), y=FLOOR + 80, s=0.62, t=t, mirror=True, look=(-0.6, -0.9), mouth="grin", brow=-0.8,
               arm_r=2.3, arm_l=-0.3)
    w.append(D(kp))
    w.append(lambda c: magnifier(c, hand(kp, 1)[0] - 30, hand(kp, 1)[1] - 60, 0.9 * kin + 0.001, -0.6))
    fx_text(u, kv, t, "ICH LESE MIT!", rgb("7CF29A"), 110, 1560, 1.8)
    label(u, t, F(0, 0.35), "WAS WÄRE, WENN…", "…KEVIN DEINE GEDANKEN LIEST?!", YEL, b_size=76)
    return dict(world=w, ui=ui, cam=dict(z=1.0, fx=540, fy=1000))


def S1(t, u, d):
    """Bett: Bob wacht auf, reckt sich – PLOPP: Hunger auf Pfannkuchen!"""
    w, ui = [], []
    wa = V(1, 6.88); re = V(1, 7.88); pl = V(1, 9.04); hu = V(1, 11.28)
    w.append(lambda c: bedroom(c, t, night=0.0, sunrise=0.0))
    stretch = prog(u, re, re + 0.5) * (1 - prog(u, pl + 0.2, pl + 0.8))
    awake = u > wa
    p = bob(x=340, y=FLOOR - 240, s=0.6, t=t, sit=1.0, look=(0.4, -0.8) if u > pl else (0, 0), mouth="o" if stretch > 0.3 else ("grin" if u > hu else "line"),
            ma=1.0 + 0.8 * stretch, blink=1.0 if awake else 0.1, arm_l=lerp(-0.5, -2.8, stretch), arm_r=lerp(0.5, 2.8, stretch),
            sy=1 + 0.06 * stretch, es=1.0 + 0.3 * (u > pl))
    w.append(lambda c: bed(c, 360))
    w.append(D(p))
    w.append(lambda c: blanket(c, 360))
    if u < wa:
        ui.append(lambda c: [text_out(c, "z", 520 + k * 40, 980 - k * 60 - ((t * 0.8) % 1) * 30, 50 + k * 10, WHITE, 0.8, sw=6) for k in range(3)])
    icon = lambda c, x, y: pancakes(c, x, y + 40, 0.35, 4, t, 0.0) if True else None
    TB(ui, u, pl, d, 640, 820, ["Hunger auf", "Pfannkuchen!"] if u > hu else ["…"], p, 60, t=t, icon=icon if u > hu else None)
    fx_text(u, pl, t, "PLOPP!", YEL, 160, 1540, 1.2)
    label(u, t, pl - 0.1, "GUTEN MORGEN…", "EIN GEDANKE ERSCHEINT!", YEL, b_size=110)
    return dict(world=w, ui=ui, cam=dict(z=lerp(1.0, 0.95, prog(u, pl, pl + 0.6)), fx=lerp(440, 520, prog(u, pl, pl + 0.6)), fy=1040))


def S2(t, u, d):
    """Küche: Papa liest die Blase und stellt einen Riesen-Stapel hin."""
    w, ui = [], []
    li = V(2, 14.12); st_ = V(2, 15.84); ri = V(2, 17.2)
    w.append(lambda c: kitchen(c, t))
    pp = papa(x=800, y=FLOOR + 40, t=t, mirror=True, look=(-0.6, -0.9) if u < st_ else (-1, 0.2), mouth="grin", ma=1.2,
              arm_l=-0.4, arm_r=lerp(0.3, 1.5, prog(u, st_ - 0.3, st_)))
    w.append(lambda c: draw_papa(c, pp))
    p = bob(x=330, y=FLOOR + 40, s=0.58, t=t, look=(1, -0.3) if u < ri else (0.4, -1), mouth="grin" if u < ri else "o",
            ma=1.0 + 0.8 * (u > ri), es=1.0 + 0.6 * prog(u, ri, ri + 0.4), brow_up=40 * prog(u, ri, ri + 0.4), arm_l=-0.6, arm_r=0.9)
    w.append(D(p))
    w.append(lambda c: table(c, 560, FLOOR - 250, 760))
    n = 1 + 11 * eio(prog(u, st_, d - 0.3))
    w.append(lambda c: pancake_tower(c, 560, FLOOR - 262, 0.9, n, t))
    TB(ui, u, -1, d, 330, 770, ["Hunger auf", "Pfannkuchen!"], p, 52, t=t)
    if u > li:
        ui.append(lambda c: text_out(c, "?!", 900, 980 - 20 * math.sin(t * 5), 60, YEL, sw=8) if u < st_ else None)
    fx_text(u, ri, t, "RIESIG!", rgb("FFB38A"), 160, 1540, 1.6)
    label(u, t, st_ - 0.2, "PAPA LIEST MIT…", "EIN RIESEN-STAPEL!", rgb("FFB38A"), b_size=110)
    return dict(world=w, ui=ui, cam=dict(z=0.95, fx=560, fy=1020))


def bus_kids(u, t, point=0.0, laugh=0.0):
    ks = []
    for k, (x, col) in enumerate(((150, rgb("FF9F43")), (930, rgb("9B59B6")), (1120, rgb("4ECDC4")), (-60, PINK))):
        ks.append(bob(x=x, y=FLOOR - 60, s=0.5, t=t, body=col, sit=1.0, mirror=x > 540, look=((1 if x < 540 else -1) * 0.6, -0.6),
                      mouth="grin" if laugh > 0.3 else "o", ma=1.0 + 0.5 * laugh * abs(math.sin(t * 9 + k)), happy=laugh > 0.3 and (t * 3 + k) % 2 < 1,
                      arm_r=lerp(0.4, 2.0, point) if (k % 2 == 0) else 0.4, arm_l=-0.4 - 0.6 * laugh * abs(math.sin(t * 8 + k)),
                      head_dy=-10 * laugh * abs(math.sin(t * 9 + k))))
    return ks


def S3(t, u, d):
    """Bus: jeder sieht Bobs Gedanken – auch den über Lena."""
    w, ui = [], []
    je = V(3, 19.76); le = V(3, 21.96); si = V(3, 22.8)
    w.append(lambda c: bus_bg(c, t, off=u * 400))
    for x in (160, 540, 930):
        w.append(lambda c, x=x: bus_seat(c, x, FLOOR))
    lp = lena(x=740, y=FLOOR - 60, s=0.55, t=t, sit=1.0, mirror=True, look=(-0.6, 0), mouth="smile", arm_l=-0.4, arm_r=0.4)
    p = bob(x=400, y=FLOOR - 60, s=0.58, t=t, sit=1.0, look=(0.8, -0.2) if u > le else (0.2, -0.8), mouth="smile" if u > si else "o",
            es=1.0 + 0.4 * (u < le), happy=u > si + 0.5, arm_l=-0.4, arm_r=0.5)
    kids = bus_kids(u, t, 0.0, 0.0)
    for kp in kids:
        kp["look"] = ((0.6 if kp["x"] < 400 else -0.8), -0.9 if u > je else 0)
        w.append(D(kp))
    w.append(D(lp)); w.append(D(p))
    TB(ui, u, 0.3, le, 420, 850, ["Bus stinkt", "nach Käse…"], p, 50, t=t)
    TB(ui, u, si - 0.3, d, 470, 820, ["Sie hat so ein", "schönes Lachen."], p, 52, t=t, icon=heart_icon)
    if u > si:
        ui.append(lambda c: hearts_burst(c, u, si, 420, 1000, 6, 2, 220))
    label(u, t, le - 0.1, "IM SCHULBUS…", "…JEDER LIEST MIT!", rgb("FF9BD2"), b_size=120)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.9, 1.05, eio(prog(u, le - 0.5, si))), fx=lerp(540, 520, u / d), fy=lerp(1040, 1080, u / d)))


def S4(t, u, d):
    """Lena knallrot, der ganze Bus kichert und zeigt auf Bob."""
    w, ui = [], []
    kn = V(4, 25.52); ki = V(4, 27.44); ze = V(4, 28.16)
    w.append(lambda c: bus_bg(c, t, off=(ST[4] - ST[3]) * 400 + u * 400))
    for x in (160, 540, 930):
        w.append(lambda c, x=x: bus_seat(c, x, FLOOR))
    red = prog(u, kn - 0.3, kn + 0.5)
    lp = lena(x=740, y=FLOOR - 60, s=0.55, t=t, sit=1.0, mirror=True, look=(-0.3, 0.5), mouth="o", ma=0.6, blush=1.0,
              arm_l=-2.3 * red, arm_r=2.3 * red, head_rot=0.1 * red)
    lau = prog(u, ki - 0.3, ki + 0.2)
    p = bob(x=400, y=FLOOR - 60, s=0.58, t=t, sit=1.0, look=(0.3, 0.6), mouth="frown", brow=0.6, blush=0.7 * lau, es=0.9,
            arm_l=-0.4, arm_r=0.5, sx=1 - 0.05 * lau, sy=1 - 0.06 * lau)
    kids = bus_kids(u, t, prog(u, ze - 0.3, ze + 0.1), lau)
    for kp in kids:
        w.append(D(kp))
    w.append(lambda c: (draw_bob(c, lp), blush_face(c, lp, red)))
    w.append(D(p))
    TB(ui, u, -1, kn + 1.2, 470, 820, ["Sie hat so ein", "schönes Lachen."], p, 52, t=t, icon=heart_icon)
    TB(ui, u, ki, d, 440, 860, ["Bitte Boden,", "verschluck mich!"], p, 50, t=t)
    if u > ki:
        ui.append(lambda c: (laugh_fx(c, 150, 1050, t), laugh_fx(c, 960, 1020, t + 0.4)))
    fx_text(u, kn, t, "KNALLROT!", RED2, 150, 1560, 1.4)
    label(u, t, ki - 0.2, "LENA WIRD ROT…", "ALLE KICHERN!", YEL, b_size=130)
    return dict(world=w, ui=ui, cam=dict(z=lerp(1.0, 0.9, eio(prog(u, ki - 0.5, ki + 0.3))), fx=560, fy=1060))


def S5(t, u, d):
    """Mathearbeit: über Bob schwebt nur „Keine Ahnung!“ – die Lehrerin seufzt."""
    w, ui = [], []
    ma = V(5, 30.08); ke = V(5, 32.08); le = V(5, 33.84); se = V(5, 34.4)
    w.append(lambda c: classroom64(c, t))
    w.append(lambda c: (rrect(c, 160, 320, 760, 390, 10), c.set_source_rgb(*rgb("2F5D50")), c.fill(),
                        [line(c, [(260 + k * 170, 640), (380 + k * 170, 630)], 6, rgb("DDEEDD"), 0.6) for k in range(4)]))
    tp = teacher(x=860, y=FLOOR + 20, s=0.66, t=t, mirror=True, look=(-0.8, -0.6) if u > ke else (-0.8, 0.2),
                 mouth="o" if u > se else "line", ma=0.8, brow=0.7 if u > se else 0.2, arm_l=-0.3, arm_r=lerp(0.3, 2.5, prog(u, se, se + 0.3)),
                 head_rot=0.12 * prog(u, se, se + 0.4), blink=0.5 if u > se else 1.0)
    w.append(lambda c: (draw_bob(c, tp), glasses(c, tp)))
    p = bob(x=380, y=FLOOR + 70, s=0.58, t=t, look=(0.1, 0.9) if u < ke else (0.3, -0.9), mouth="frown", brow=0.7, es=1.0 + 0.3 * (u > ke),
            arm_l=-0.7, arm_r=0.7 + 0.2 * math.sin(t * 6), tears=prog(u, se, se + 1.0), tt=u)
    w.append(D(p))
    w.append(lambda c: school_desk(c, 380, FLOOR + 60, 380))
    w.append(lambda c: test_paper(c, 380, FLOOR + 10, 0.42, -0.1, prog(u, ma, ma + 1.0), t))
    w.append(lambda c: line(c, [(hand(p, 1)[0], hand(p, 1)[1]), (hand(p, 1)[0] + 20, hand(p, 1)[1] - 70)], 12, YEL))
    TB(ui, u, ke - 0.3, d, 420, 860, ["Keine", "Ahnung!"], p, 66, t=t)
    if u > se:
        hx, hy = head_pos(tp)
        ui.append(lambda c: [c.new_path() or c.arc(hx - 150 - q * 140, hy + 40 - q * 40, 30 + 30 * q, 0, 2 * math.pi) or c.set_source_rgba(1, 1, 1, 0.8 * (1 - q)) or c.fill()
                             for q in [prog(u, se + k * 0.15, se + 1.0 + k * 0.15) for k in range(3)] if q > 0])
    fx_text(u, se, t, "SEUFZ…", rgb("CFE8FF"), 140, 1560, 1.4)
    label(u, t, ke - 0.2, "DIE MATHEARBEIT…", "KEINE AHNUNG!", rgb("FF8A8A"), b_size=130)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.9, 1.05, u / d), fx=lerp(560, 520, u / d), fy=1060))


def hallway(c, t, dark=0.0):
    wall = lerp_c(rgb("F2E3C4"), rgb("2B2F55"), dark)
    c.rectangle(-3000, -3000, W + 6000, FLOOR + 3000); c.set_source_rgb(*wall); c.fill()
    # Spinde
    for k in range(-4, 10):
        x = k * 170
        rrect(c, x, FLOOR - 820, 160, 820, 6); fill_out(c, lerp_c([rgb("4A90E2"), rgb("E25B4A"), rgb("F5C542")][k % 3], rgb("2B2F55"), dark * 0.6), 6)
        for j in range(3):
            line(c, [(x + 40, FLOOR - 760 + j * 22), (x + 120, FLOOR - 760 + j * 22)], 6, OUT, 0.6)
        c.new_path(); c.arc(x + 130, FLOOR - 450, 10, 0, 2 * math.pi); fill_out(c, GREY, 3)
    c.rectangle(-3000, FLOOR, W + 6000, 3000); c.set_source_rgb(*lerp_c(rgb("C9D2DE"), rgb("2A2D45"), dark)); c.fill()
    for k in range(-10, 20):
        line(c, [(k * 160, FLOOR), (k * 160 - 200, FLOOR + 800)], 4, lerp_c(rgb("A8B4C4"), rgb("1E2138"), dark))
    line(c, [(-3000, FLOOR), (W + 3000, FLOOR)], 6)


def S6(t, u, d):
    """Flur: Kevin taucht mit dickem Notizbuch auf und schreibt jeden Gedanken mit."""
    w, ui = [], []
    ke = V(6, 36.08); no = V(6, 37.12); sc = V(6, 38.12)
    w.append(lambda c: hallway(c, t))
    p = bob(x=330, y=FLOOR + 60, s=0.58, t=t, look=(1, -0.2), mouth="line", arm_l=-0.4, arm_r=0.4)
    walk(p, t, 10, 0.2) if u < ke else None
    w.append(D(p))
    kin = eo(prog(u, ke - 0.6, ke + 0.2))
    writing = u > sc
    kp = kevin(x=lerp(1300, 780, kin), y=FLOOR + 60, s=0.58, t=t, mirror=True, look=(-0.8, -0.8) if (t * 1.5) % 2 < 1 else (0.3, 0.6),
               mouth="grin", ma=1.2, brow=-0.8, arm_l=-1.0, arm_r=1.2 + 0.15 * math.sin(t * 20) * writing)
    if u < ke + 0.2:
        walk(kp, t, 14, 0.35)
    w.append(D(kp))
    nb = pop_in(u, no - 0.3, 0.3)
    hl = hand(kp, -1)
    w.append(lambda c: notebook(c, hl[0] - 10, hl[1] - 40, 0.5 * nb + 0.001, 0.15, prog(u, sc, d), t))
    hr = hand(kp, 1)
    if writing:
        w.append(lambda c: pencil2(c, hr[0] + 20 * math.sin(t * 18), hr[1] - 10, 0.6, 0.5))
    # Gedanken über Bob wechseln
    thoughts = [["Hab Hunger."], ["Ist das Kevin?"], ["Lena ist nett."], ["Mein Baumhaus!"]]
    idx = int(clamp((u - 0.3) / (d / 4.0), 0, 3.99))
    TB(ui, u, 0.3, d, 330, 870, thoughts[idx], p, 52, t=t)
    if writing:
        ui.append(lambda c: [text_out(c, "✎", 900 + 40 * math.sin(t * 3 + k), 980 - ((t + k * 0.33) % 1) * 140, 46, WHITE, 1 - ((t + k * 0.33) % 1), sw=6) for k in range(3)])
    fx_text(u, sc, t, "KRITZEL-KRITZEL!", rgb("7CF29A"), 110, 1560, 1.8)
    label(u, t, ke - 0.1, "PLÖTZLICH…", "KEVIN SCHREIBT MIT!", rgb("7CF29A"), b_size=120)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.9, 1.0, u / d), fx=lerp(600, 560, u / d), fy=1080))


def S7(t, u, d):
    """Flüstern im dunklen Flur: Ich kenne jetzt alle deine Geheimnisse, Bob. Alle."""
    w, ui = [], []
    ge = V(7, 42.08); al = V(7, 43.44)
    w.append(lambda c: hallway(c, t, 0.75))
    w.append(lambda c: glow(c, 700, 1050, 520, (0.5, 1.0, 0.5), 0.25))
    p = bob(x=300, y=FLOOR + 60, s=0.62, t=t, look=(1, 0), mouth="o", ma=0.8, es=1.0 + 0.4 * prog(u, al, al + 0.2), brow=0.8,
            arm_l=-0.6, arm_r=0.9, sx=1 - 0.04 * prog(u, al, al + 0.2), rot=-0.05 * prog(u, al, al + 0.3))
    w.append(D(p))
    lean = eio(prog(u, 0.2, 1.2))
    kp = kevin(x=lerp(820, 640, lean), y=FLOOR + 60, s=0.62, t=t, mirror=True, look=(-1, 0), mouth="grin" if not talking(u, 0.2, d - 0.5, t) else "o",
               brow=-1.0, arm_l=-0.4, arm_r=1.4, head_rot=0.2 * lean, head_dx=-30 * lean)
    w.append(D(kp))
    hr = hand(kp, 1)
    w.append(lambda c: notebook(c, hr[0] + 10, hr[1] - 30, 0.42, -0.2, 1.0, t))
    hx, hy = head_pos(kp)
    bubble(ui, u, 0.2, al - 0.1, hx - 60, hy - 260, ["Ich kenne ALLE deine", "Geheimnisse, Bob…"], tail=(-0.3, 1), size=50)
    bubble(ui, u, al - 0.1, d, hx - 20, hy - 260, ["ALLE."], tail=(-0.3, 1), size=80)
    TB(ui, u, al + 0.3, d, 300, 880, ["Oh nein…"], p, 54, t=t, col=rgb("CFE8FF"))
    fx_text(u, 0.2, t, "PSSST…", rgb("CFE8FF"), 120, 1560, 1.5)
    label(u, t, al - 0.1, "KEVIN FLÜSTERT…", "ALLE GEHEIMNISSE!", rgb("7CF29A"), b_size=120)
    return dict(world=w, ui=ui, cam=dict(z=lerp(1.05, 1.25, eio(u / d)), fx=lerp(500, 470, u / d), fy=1060))


def keeper_kw(u, dive_t, side):
    q = prog(u, dive_t - 0.25, dive_t + 0.15) * (1 - prog(u, dive_t + 0.7, dive_t + 1.1))
    return q, dict(rot=-side * 1.1 * q, arm_l=-2.6 * q - 0.4 * (1 - q), arm_r=2.6 * q + 0.4 * (1 - q))


def S8(t, u, d):
    """Fußball: Kevin liest jede Idee, bevor Bob schießt – und hält jeden Ball."""
    w, ui = [], []
    li = V(8, 44.88); sc = V(8, 46.88); ha = V(8, 47.68); ba = V(8, 48.88)
    shots = [(sc, -1, ["Links oben!"]), (ba - 0.2, 1, ["Dann eben", "rechts!"])]
    w.append(lambda c: pitch(c, t))
    GX, GB = 540, FLOOR - 160
    w.append(lambda c: goal(c, GX, GB, 0.85))
    # Kevin im Tor
    kx = GX; ky = GB + 10; kkw = dict(rot=0.0, arm_l=-0.5, arm_r=0.5)
    for (ts, side, _) in shots:
        q, kw = keeper_kw(u, ts + 0.15, side)
        if q > 0.01:
            kx = GX + side * 260 * q; ky = GB + 10 - 120 * math.sin(q * math.pi / 2)
            kkw = kw
    kp = kevin(x=kx, y=ky, s=0.5, t=t, look=(0, 0.6) if u > li else (0, 0), mouth="grin", brow=-0.7, **kkw)
    w.append(D(kp))
    # Bob vorne, Rücken zur Kamera gross
    p = bob(x=330, y=FLOOR + 330, s=0.72, t=t, look=(0.3, -0.5), mouth="frown" if u > ha else "grin", brow=0.5 if u > ha else -0.2,
            arm_l=-0.5, arm_r=0.5, leg_r=0.0)
    for (ts, side, _) in shots:
        kk = prog(u, ts - 0.25, ts) * (1 - prog(u, ts, ts + 0.4))
        if kk > 0.01:
            p["leg_r"] = -1.2 * kk + 0.6 * (1 - kk) * (u > ts)
    w.append(D(p))
    # Ball
    bx, by = 470, FLOOR + 330
    for (ts, side, _) in shots:
        if ts < u:
            q = prog(u, ts, ts + 0.35)
            tx, ty = GX + side * 260, GB - 280
            bx = lerp(470, tx, eo(q)); by = lerp(FLOOR + 330, ty, eo(q)) - 120 * math.sin(q * math.pi)
            if q >= 1 and u < ts + 0.9:
                bx, by = hand(kp, side)[0], hand(kp, side)[1]
            elif u >= ts + 0.9:
                bx, by = 470, FLOOR + 330
    w.append(lambda c: football(c, bx, by, 46 if by < FLOOR else 56, t * 8 if u > sc else 0))
    # Gedanken über Bob (Kevin liest sie)
    for (ts, side, txt) in shots:
        TB(ui, u, ts - 1.3, ts + 0.5, 250, 1020, txt, p, 56, t=t, icon=lambda c, x, y, side=side: ball_arrow(c, x, y, 1.0, -2.6 if side < 0 else -0.5))
    for (ts, side, _) in shots:
        fx_text(u, ts + 0.35, t, "GEHALTEN!", rgb("7CF29A"), 140, 1560, 0.9)
    label(u, t, sc, "BEIM FUSSBALL…", "KEVIN HÄLT ALLES!", rgb("7CF29A"), b_size=120)
    return dict(world=w, ui=ui, cam=dict(z=0.95, fx=540, fy=1080))


def S9(t, u, d):
    """Garten: über Bob erscheint das Schlüssel-Versteck – Kevin lauscht am Zaun."""
    w, ui = [], []
    er = V(9, 49.76); sc = V(9, 51.12); bl = V(9, 52.88)
    w.append(lambda c: garden(c, t))
    w.append(lambda c: treehouse(c, t, 0.0, 0.0))
    w.append(lambda c: ladder(c, TH_X - 380, TH_FLOOR + 30, FLOOR + 20))
    w.append(lambda c: flowerpot(c, 250, FLOOR + 80, 0.9, 1.0, PINK, t))
    w.append(lambda c: treehouse(c, t, crown_front=True))
    p = bob(x=430, y=FLOOR + 100, s=0.58, t=t, look=(-0.6, 0.5), mouth="smile", arm_l=-0.4, arm_r=0.4,
            happy=u > bl + 0.3, brow=-0.3 if u > bl else None)
    w.append(D(p))
    # Kevin lugt hinter dem Zaun hervor
    pk = eo(prog(u, er - 0.2, er + 0.5))
    kp = kevin(x=1000, y=FLOOR + 80 + 200 * (1 - pk), s=0.55, t=t, mirror=True, look=(-0.6, -0.9), mouth="grin", brow=-0.8,
               arm_l=-0.3, arm_r=0.3)
    w.append(D(kp))
    w.append(lambda c: garden_fence(c, 830, 1300, FLOOR - 40 + 240, rgb("FFF6E6")))
    icon = lambda c, x, y: key(c, x, y, 0.9, 0.2, 0.8, t)
    TB(ui, u, sc - 0.4, d, 480, 820, ["Schlüssel: unter", "dem Blumentopf!"], p, 52, t=t, icon=icon)
    if u > bl:
        # Bobs heimliches Zwinkern
        hx, hy = head_pos(p)
        ui.append(lambda c: sparkle(c, hx - 60, hy - 40, 30 * pop_in(u, bl, 0.2), 1.0))
    fx_text(u, bl + 0.1, t, "AHA!", rgb("7CF29A"), 150, 1560, 1.0, x=800)
    label(u, t, sc - 0.2, "IM GARTEN…", "DAS GEHEIME VERSTECK!", GOLD, b_size=110)
    return dict(world=w, ui=ui, cam=dict(z=0.92, fx=560, fy=lerp(1000, 1040, u / d)))


def S10(t, u, d):
    """Kevin rennt los, hebt den Blumentopf, schnappt den Schlüssel und klettert die Leiter hoch."""
    w, ui = [], []
    re = V(10, 54.24); sn = V(10, 55.6); kl = V(10, 56.16); ho = V(10, 57.64)
    w.append(lambda c: garden(c, t))
    w.append(lambda c: treehouse(c, t, 0.0, 0.0))
    LX = TH_X - 380
    w.append(lambda c: ladder(c, LX, TH_FLOOR + 30, FLOOR + 20))
    lift = prog(u, sn - 0.4, sn) * (1 - prog(u, sn + 0.4, sn + 0.8))
    w.append(lambda c: flowerpot(c, 250, FLOOR + 80 - 160 * lift, 0.9, 1.0, PINK, t))
    # Kevin-Pfad: rennt von rechts zum Topf, dann zur Leiter, dann hoch
    if u < sn:
        q = eio(prog(u, re - 0.4, sn - 0.3))
        kx = lerp(1250, 330, q); ky = FLOOR + 100
        kp = kevin(x=kx, y=ky, s=0.55, t=t, mirror=True, look=(-1, 0.5), mouth="grin", ma=1.2, brow=-0.8)
        if q < 1:
            walk(kp, t, 18, 0.5)
        else:
            kp.update(arm_l=-0.6 - 1.2 * lift, arm_r=0.6 + 1.2 * lift)
    elif u < kl:
        q = eio(prog(u, sn, kl))
        kp = kevin(x=lerp(330, LX, q), y=FLOOR + 100, s=0.55, t=t, look=(1, -0.5), mouth="grin", ma=1.3, brow=-0.8, arm_r=2.5)
        walk(kp, t, 18, 0.4)
    else:
        q = eio(prog(u, kl, ho + 0.2))
        kp = kevin(x=LX, y=lerp(FLOOR + 60, TH_FLOOR + 20, q), s=0.55, t=t, look=(0, -1), mouth="grin", brow=-0.8,
                   arm_l=-2.6 + 0.3 * math.sin(t * 16), arm_r=2.6 - 0.3 * math.sin(t * 16), leg_l=0.4 * math.sin(t * 16), leg_r=-0.4 * math.sin(t * 16))
    w.append(D(kp))
    if u > sn - 0.1:
        side = 1 if u < kl else -1
        w.append(lambda c: key(c, hand(kp, side)[0], hand(kp, side)[1] - 20, 0.7, 0.3 * math.sin(t * 4), 0.6 if u < kl + 0.5 else 0.0, t))
    w.append(lambda c: treehouse(c, t, crown_front=True))
    p = bob(x=150, y=FLOOR + 140, s=0.5, t=t, look=(1, -0.4 if u > kl else 0), mouth="smile", happy=(t * 2) % 3 < 1, arm_l=-0.4, arm_r=0.4)
    w.append(D(p))
    fx_text(u, sn, t, "SCHNAPP!", GOLD, 150, 780, 1.0)
    fx_text(u, kl + 0.4, t, "BLITZSCHNELL!", rgb("7CF29A"), 110, 780, 1.4)
    label(u, t, sn - 0.2, "KEVIN RENNT LOS…", "…UND KLETTERT HOCH!", rgb("7CF29A"), b_size=110)
    fy = lerp(980, 820, eio(prog(u, kl, d)))
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.8, 0.85, u / d), fx=lerp(600, 520, prog(u, sn, d)), fy=fy))


def S11(t, u, d):
    """Absicht! Kevin öffnet die Baumhaus-Tür – der Eimer kippt – PLATSCH!"""
    w, ui = [], []
    ab = V(11, 59.52); ge = V(11, 60.4); ei_ = V(11, 62.24); pl = V(11, 63.28)
    dr = pl - 0.55
    w.append(lambda c: garden(c, t))
    door = eo(prog(u, dr - 0.3, dr + 0.2))
    tip = prog(u, dr, pl)
    w.append(lambda c: treehouse(c, t, door, tip))
    w.append(lambda c: ladder(c, TH_X - 380, TH_FLOOR + 30, FLOOR + 20))
    wet = u > pl
    kx = lerp(TH_X - 340, TH_X - 180, eo(prog(u, 0.2, dr - 0.2)))
    kp = kevin(x=kx, y=TH_FLOOR + 10, s=0.5, t=t, look=(0.6, -0.3) if not wet else (0, 0), mouth="grin" if not wet else "o", ma=1.0 + 0.8 * wet,
               es=1.0 + 0.6 * wet, brow=-0.8 if not wet else 0.9, arm_r=lerp(0.4, 1.6, prog(u, dr - 0.4, dr)), arm_l=-0.4 - 2.0 * wet,
               body=lerp_c(KEV, rgb("3FA0A8"), 0.5 * wet), euro=not wet)
    if u < dr - 0.2:
        walk(kp, t, 14, 0.3)
    w.append(D(kp))
    if wet:
        w.append(lambda c: drips(c, kp, t, 1.0))
    w.append(lambda c: water_dump(c, kx, TH_FLOOR - 160, prog(u, pl - 0.25, pl + 1.2), t))
    w.append(lambda c: treehouse(c, t, crown_front=True))
    # Bob unten lacht
    p = bob(x=230, y=FLOOR + 120, s=0.55, t=t, look=(0.6, -1), mouth="grin", ma=1.3 + 0.3 * abs(math.sin(t * 9)) * (u > pl),
            happy=u > pl, arm_l=-0.5 - 2.0 * (u > pl), arm_r=0.5 + 2.0 * (u > pl), head_dy=-8 * abs(math.sin(t * 9)) * (u > pl))
    w.append(D(p))
    TB(ui, u, ab - 0.2, pl - 0.6, 300, 1000, ["Hehe…", "Absicht!"], p, 52, t=t, col=rgb("FFF3C4"))
    if u > pl:
        ui.append(lambda c: laugh_fx(c, 240, 1150, t, 1.0, "HAHA"))
    fx_text(u, pl, t, "PLATSCH!", rgb("7FE0FF"), 180, 800, 1.8)
    label(u, t, ab, "DOCH BOB…", "…HAT ES MIT ABSICHT GEDACHT!", YEL, b_size=90)
    zq = eio(prog(u, 0.0, 1.2))
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.8, 1.0, zq), fx=lerp(520, 560, zq), fy=lerp(900, 680, zq) if u < pl + 0.8 else lerp(680, 800, prog(u, pl + 0.8, d))))


def S12(t, u, d):
    """Kevin sitzt tropfnass unter dem Baum – über SEINEM Kopf: Ich will doch nur dazugehören."""
    w, ui = [], []
    si = V(12, 64.48); se = V(12, 66.48); bl = V(12, 67.76); ic = V(12, 68.64)
    w.append(lambda c: garden(c, t, 0.35))
    w.append(lambda c: treehouse(c, t, 1.0, 1.0, bucket_on=False))
    w.append(lambda c: ladder(c, TH_X - 380, TH_FLOOR + 30, FLOOR + 20))
    kp = kevin(x=620, y=FLOOR + 110, s=0.6, t=t, sit=1.0, look=(0, 0.6), mouth="frown", brow=0.9, euro=False,
               arm_l=-0.9, arm_r=0.9, body=lerp_c(KEV, rgb("3FA0A8"), 0.4), tears=prog(u, ic, ic + 0.8), tt=u, head_dy=10)
    w.append(D(kp))
    w.append(lambda c: drips(c, kp, t, 1.0 - 0.5 * prog(u, 0, d)))
    w.append(lambda c: notebook(c, 840, FLOOR + 130, 0.4, 0.3, 1.0, t, wet=1.0))
    w.append(lambda c: treehouse(c, t, crown_front=True))
    TB(ui, u, bl - 0.2, d, 560, 800, ["Ich will doch nur", "dazugehören."], kp, 54, t=t, col=rgb("D7E6FF"))
    fx_text(u, si, t, "TROPF… TROPF…", rgb("7FE0FF"), 110, 1560, 1.8)
    if u > bl:
        fx_text(u, bl, t, "SEINE GEDANKEN!", WHITE, 100, 1560, 1.6)
    label(u, t, bl - 0.2, "TROPFNASS…", "…UND GANZ ALLEIN.", rgb("CFE8FF"), b_size=120)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.95, 1.12, eio(u / d)), fx=600, fy=lerp(1060, 1090, u / d)))


def S13(t, u, d):
    """Bob setzt sich daneben und denkt laut: Dann spiel doch mit uns."""
    w, ui = [], []
    se = V(13, 70.96); de = V(13, 72.2); da = V(13, 73.36)
    w.append(lambda c: garden(c, t, 0.45))
    w.append(lambda c: treehouse(c, t, 1.0, 1.0, bucket_on=False))
    w.append(lambda c: treehouse(c, t, crown_front=True))
    look_up = prog(u, da + 0.3, da + 0.8)
    kp = kevin(x=660, y=FLOOR + 110, s=0.6, t=t, sit=1.0, mirror=True, look=(-0.2 - 0.8 * look_up, 0.6 - 0.9 * look_up), mouth="smile" if u > da + 0.8 else "frown",
               brow=0.9 - 0.9 * look_up, euro=False, arm_l=-0.9, arm_r=0.9, body=lerp_c(KEV, rgb("3FA0A8"), 0.3), blush=0.6 * look_up)
    w.append(D(kp))
    q = eio(prog(u, 0.0, se + 0.3))
    if q < 1:
        p = bob(x=lerp(150, 390, q), y=FLOOR + 110, s=0.58, t=t, look=(1, 0.2), mouth="smile")
        walk(p, t, 10, 0.3)
    else:
        p = bob(x=390, y=FLOOR + 110, s=0.58, t=t, sit=1.0, look=(1, 0), mouth="smile", happy=u > da + 0.6,
                arm_l=-0.6, arm_r=lerp(0.6, 1.3, prog(u, de, de + 0.5)))
    w.append(D(p))
    TB(ui, u, da - 0.2, d, 400, 820, ["Dann spiel doch", "mit uns."], p, 56, t=t, icon=ball_icon)
    if u > da + 0.8:
        w.append(lambda c: hearts_burst(c, u, da + 0.8, 530, 1320, 6, 4, 160))
    label(u, t, da - 0.2, "BOB SETZT SICH DAZU…", "„SPIEL DOCH MIT UNS!“", PINK, b_size=110)
    return dict(world=w, ui=ui, cam=dict(z=lerp(1.0, 1.15, eio(u / d)), fx=530, fy=1090))


def S14(t, u, d):
    """Nächster Tag: beide im selben Team – Pass per Gedanken, TOR!"""
    w, ui = [], []
    te = V(14, 77.04); ge = V(14, 77.76); wo = V(14, 79.04)
    cheer = prog(u, ge, ge + 0.4)
    off = lerp(0, 300, eio(prog(u, 0, ge)))
    w.append(lambda c: pitch(c, t, off, 1.0, cheer))
    GX, GB = 900 - off + 300, FLOOR - 160
    w.append(lambda c: goal(c, GX, GB, 0.7, shake=prog(u, ge, ge + 0.2) * (1 - prog(u, ge + 0.6, ge + 0.9)), t=t))
    # Torwart (Tom) vergebens
    tp = tom(x=GX - 150, y=GB + 10, s=0.45, t=t, look=(-0.6, 0), mouth="o", rot=0.9 * prog(u, ge - 0.3, ge), arm_l=-2.4, arm_r=2.4)
    w.append(D(tp))
    # Bob + Kevin mit gleichem Stirnband
    bx = 250; kx = 560
    p = bob(x=bx, y=FLOOR + 250, s=0.58, t=t, look=(1, -0.2), mouth="grin", happy=u > ge, arm_l=-0.5 - 2.0 * cheer, arm_r=0.5 + 2.0 * cheer,
            leg_r=-1.0 * prog(u, 0.6, 0.9) * (1 - prog(u, 0.9, 1.3)))
    kp = kevin(x=kx, y=FLOOR + 200, s=0.56, t=t, look=(1, -0.3), mouth="grin", euro=False, happy=u > ge, arm_l=-0.5 - 2.0 * cheer, arm_r=0.5 + 2.0 * cheer,
               leg_r=-1.2 * prog(u, ge - 0.4, ge - 0.15) * (1 - prog(u, ge - 0.15, ge + 0.2)))
    if u > ge:
        p["y"] -= abs(math.sin(t * 8)) * 60; kp["y"] -= abs(math.sin(t * 8 + 1)) * 60
    w.append(D(kp)); w.append(D(p))
    for pp in (p, kp):
        w.append(lambda c, pp=pp: (lambda hx, hy: rrect(c, hx - 150 * pp["s"], hy - 110 * pp["s"], 300 * pp["s"], 46 * pp["s"], 20 * pp["s"]) or fill_out(c, rgb("2E86DE"), 5))(*head_pos(pp)))
    # Ball: Pass Bob -> Kevin -> Tor
    if u < 0.9:
        bl = (bx + 90, FLOOR + 250)
    elif u < ge - 0.15:
        q = prog(u, 0.9, 1.6); bl = (lerp(bx + 90, kx + 80, eo(q)), FLOOR + 200 - 80 * math.sin(q * math.pi))
    else:
        q = prog(u, ge - 0.15, ge + 0.1); bl = (lerp(kx + 80, GX + 100, eo(q)), lerp(FLOOR + 200, GB - 300, eo(q)))
    w.append(lambda c: football(c, bl[0], bl[1], 48, t * 10))
    # Gedanken-Pass: Ball-Bildchen in beiden Köpfen
    for pp, t0 in ((p, 0.2), (kp, 0.9)):
        if t0 < u < ge:
            k = pop_in(u, t0, 0.25)
            hx, hy = head_pos(pp)
            ui.append(lambda c, hx=hx, hy=hy, k=k: tb(c, hx + 60, hy - 330, ["Pass!"], k, hx, hy - 90, 48, WHITE, OUT, t, ball_icon))
    if u > ge:
        ui.append(lambda c: confetti(c, t, ST[14] + ge))
        ui.append(lambda c: trophy(c, 540 + 40 * math.sin(t * 2), 1150 - 30 * pop_in(u, wo - 0.4, 0.3), 0.9 * pop_in(u, wo - 0.4, 0.4) + 0.001, t))
    fx_text(u, ge, t, "TOOOR!", YEL, 190, 800, 2.0)
    label(u, t, te - 0.2, "AM NÄCHSTEN TAG…", "EIN TEAM – OHNE WORTE!", rgb("7FE0FF"), b_size=110)
    return dict(world=w, ui=ui, cam=dict(z=0.9, fx=560, fy=1060))


def S15(t, u, d):
    """Abend, Wohnzimmer: über dem Hund „Ich weiß, wer die Wurst geklaut hat…“ – Papa wird knallrot."""
    w, ui = [], []
    hu = V(15, 83.0); ic = V(15, 83.64); pa = V(15, 86.24); kn = V(15, 86.88)
    w.append(lambda c: living_room(c, t, night=0.7, sofa_x=600))
    red = prog(u, kn - 0.4, kn + 0.4)
    pp = papa(x=700, y=FLOOR - 90, t=t, sit=1.0, mirror=True, look=(-0.8, 0.2) if u < pa else (-0.3, 0.6), mouth="smile" if u < ic + 0.4 else ("o" if u < kn else "frown"),
              ma=0.8, es=1.0 + 0.5 * prog(u, ic, ic + 0.5), brow_up=30 * prog(u, ic, ic + 0.5), arm_l=-0.5, arm_r=lerp(2.5, 2.7, red),
              body=lerp_c(PAPA, RED2, 0.6 * red))
    # Wurst hinter Papas Rücken, lugt hervor
    hr = hand(pp, 1)
    w.append(lambda c: sausage(c, hr[0] + 40, hr[1] + 20, 0.55, 1.2))
    w.append(lambda c: (draw_papa(c, pp), blush_face(c, pp, red)))
    p = bob(x=260, y=FLOOR + 60, s=0.55, t=t, look=(0.9, -0.4) if u > ic else (-0.3, 0.3), mouth="o" if u < kn else "grin", ma=1.2, happy=u > kn + 0.3,
            arm_l=-0.5, arm_r=0.5 + 1.8 * (u > kn))
    w.append(D(p))
    dx = 430
    w.append(lambda c: dog(c, dx, FLOOR + 110, 0.5, t, look=(1, -0.2) if u > pa else (0, 0), happy=False, smirk=1.0 if u > ic else 0.0, wag=1.5,
                           brow=-0.5 if u > ic else None))
    icon = lambda c, x, y: sausage(c, x, y + 10, 0.6, 0.1 * math.sin(t * 3))
    def dogb(c):
        k = pop_in(u, hu - 0.3, 0.3)
        hy = FLOOR + 110 - 330 * 0.5 - 60
        k *= 1 - prog(u, pa - 0.1, pa + 0.2)
        tb(c, 320, 840, ["Ich weiß, wer die", "Wurst geklaut hat…"], k, dx, hy, 50, WHITE, OUT, t, icon)
    if hu - 0.3 < u < pa + 0.2:
        ui.append(dogb)
    if u > kn:
        w.append(lambda c: laugh_fx(c, 160, 1250, t, 1.0, "HAHA"))
    fx_text(u, kn, t, "KNALLROT!", RED2, 160, 1560, 1.6)
    label(u, t, ic - 0.2, "AM ABEND…", "DER HUND WEISS ES!", rgb("FFB38A"), b_size=120)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.9, 1.0, eio(prog(u, 0, d))), fx=lerp(520, 580, prog(u, pa - 0.5, kn)), fy=1060))


def S16(t, u, d):
    schreib = V(16, 90.04)
    folge = V(16, 91.52)
    w = [lambda c: rays_bg(c, t, rgb("7C5CFF"), rgb("9C84FF"))]
    kq = prog(u, 0, 0.3)

    def endcard(c):
        c.set_source_rgba(0.03, 0.04, 0.15, 0.35 * kq); c.paint()
        s1 = max(0.001, eback(prog(u, 0.05, 0.35)))
        c.save(); c.translate(540, 540); c.scale(s1, s1); c.translate(-540, -540)
        text_out(c, "Was würde über", 540, 420, 84, WHITE, sw=14)
        text_out(c, "DEINEM Kopf", 540, 545, 120, YEL, sw=16)
        text_out(c, "stehen?", 540, 665, 100, rgb("7FE0FF"), sw=16)
        c.restore()
        s2 = max(0.001, eback(prog(u, 0.4, 0.7)))
        p = bob(x=400, y=1380, s=0.5 * s2, t=t, look=(0.4, -0.8), mouth="grin", ma=1.2, arm_l=-0.5, arm_r=2.4)
        draw_bob(c, p)
        hx, hy = head_pos(p)
        tb(c, 700, 930, ["???"], s2, hx, hy - 80, 80, WHITE, OUT, t)
        kp = kevin(x=800, y=1380, s=0.42 * s2, t=t, mirror=True, look=(-0.6, -0.8), mouth="grin", euro=False, arm_r=2.0)
        draw_bob(c, kp)
        magnifier(c, hand(kp, 1)[0] - 20, hand(kp, 1)[1] - 50, 0.6 * s2, -0.6)
        text_out(c, "Schreib's in die Kommentare!", 540, 1450, 56 * max(0.001, eback(prog(u, schreib, schreib + 0.3))), YEL)
        s4 = max(0.001, eback(prog(u, folge, folge + 0.3)))
        pul = 1 + 0.06 * math.sin(max(0, u - folge - 0.3) * 8)
        c.save(); c.translate(540, 1590); c.scale(s4 * pul, s4 * pul)
        rrect(c, -330, -75, 660, 150, 75); fill_out(c, RED, 8)
        c.restore()
        text_out(c, "+ Folge Bob", 540, 1615, 72 * s4 * pul, WHITE, sw=10)
    return dict(world=w, ui=[], cam=dict(z=0.7, fx=540, fy=1000), post=[endcard])


FNS = [S0, S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16]
BASE_IMPACTS = []
ZBOOST = {0: (1.0, 0), 16: (1.0, 0), 9: (1.0, 0), 10: (1.0, 0), 11: (1.0, 0), 8: (1.05, 30), 14: (1.05, 30)}


def frame(ctx, t):
    B.CAPTIONS = CAPTIONS
    IMPACTS.clear(); IMPACTS.extend(BASE_IMPACTS)
    LAB.clear(); SCR.clear(); POST.clear()
    i = max(k for k in range(len(FNS)) if ST[k] <= t)
    i = min(i, len(FNS) - 1)
    r = FNS[i](t, t - ST[i], ST[i + 1] - ST[i])
    B.IMPACTS[:] = IMPACTS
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
        os.makedirs("stills69", exist_ok=True)
        for ts in sys.argv[2:]:
            render_png(float(ts), f"stills69/f_{float(ts):05.2f}.png")
    elif sys.argv[1] == "st":
        print(ST, DUR)
    elif sys.argv[1] == "sheet":
        os.makedirs("stills69", exist_ok=True)
        ts = []
        for i in range(len(FNS)):
            for f in (0.3, 0.85):
                ts.append(round(ST[i] + f * (ST[i + 1] - ST[i]), 2))
        for tt in ts:
            render_png(tt, f"stills69/s_{tt:06.2f}.png")
        print(" ".join(f"stills69/s_{tt:06.2f}.png" for tt in ts))
    else:
        render_range(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
