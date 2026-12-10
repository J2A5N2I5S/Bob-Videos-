#!/usr/bin/env python3
"""Was wäre, wenn du nur noch rückwärts laufen könntest? (>60 s)

Neu: Rückwärts-Gang (Figur schaut nach vorn, läuft nach hinten, Rückspul-Pfeile ◄◄), Küche mit Kühlschrank, Magneten,
Müslischale + fallender Milchtüte, Fuß-Pfeile, Ententeich mit Schilf, Enten + Platsch-Fontäne, Supermarkt mit Regalen,
Einkaufswagen + einstürzender Dosen-Pyramide, Sportfest-Stadion mit Laufbahn, Tribüne + Hürden, Kevins Rückspiegel-
Brillen-Stand, Haustreppe mit Regenwolke, steile Bergstraße mit führerlosem Bus, Heuhaufen-Crash mit Heu-Regen,
Rückwärts-Parade in der Stadt, Kuss-Abdruck, Rückwärts-Sprechblase (gespiegelter Text)."""
import sys, os, math, random, subprocess
import cairo
import bob as B
from bob import (W, H, FPS, FLOOR, rgb, clamp, lerp, prog, eo, ei, eio, eback, bob, walk, draw_bob,
                 sparkle, heart, text_out, rrect, fill_out, line, background, head_pos, hearts_burst,
                 star, OUT, WHITE, YEL, GOLD, GREEN, GREY, RED, BLUE, PINK, TEAR, SKIN, FONT)
from bob9 import confetti
from bob12 import vignette, LENA, TOM, ALI, KEV
from bob13 import flash, MIA
from bob14 import say, pop_in, wobble_text
from bob24 import sky, ground
from bob25 import lerp_c

try:
    from vo32_segments import SEGS
except Exception:
    SEGS = [(i * 4.2, i * 4.2 + 4.0) for i in range(18)]

PADS = [0.5] * 17 + [1.8]
PADS[0] = 0.3; PADS[1] = 0.6; PADS[3] = 0.6; PADS[4] = 0.7; PADS[5] = 0.6; PADS[7] = 0.8; PADS[8] = 0.4
PADS[9] = 0.3; PADS[10] = 0.3; PADS[11] = 0.6; PADS[12] = 0.7; PADS[13] = 0.5; PADS[14] = 0.6; PADS[15] = 0.5; PADS[16] = 1.2
VO_DELAY = 0.05
ST = [0.0]
for (a, b), pd in zip(SEGS, PADS):
    ST.append(round(ST[-1] + (b - a) + pd, 2))
DUR = ST[-1]


def V(i, vt):
    """Szenen-relative Zeit eines Worts bei VO-Zeit vt."""
    return VO_DELAY + vt - SEGS[i][0]


def VA(i, vt):
    return ST[i] + V(i, vt)


def FA(i, f):
    return ST[i] + VO_DELAY + f * (SEGS[i][1] - SEGS[i][0])


WOOD = rgb("8B5A3C"); WOOD2 = rgb("6B4226"); HAY = rgb("E8C15A"); HAY2 = rgb("C79A2E")
ORANGE = rgb("FF8A1F"); DUCK = rgb("FFD23F"); WATER = rgb("4FB3E8")


def X(p):
    return lambda c: draw_bob(c, p)


def lena(**kw):
    d = dict(body=LENA, bow=True); d.update(kw); return bob(**d)


def mia(**kw):
    d = dict(body=MIA, bow=True); d.update(kw); return bob(**d)


def kev(**kw):
    d = dict(body=KEV, cap=True, euro=True); d.update(kw); return bob(**d)


def back(p, u, speed=12, amp=0.38):
    """Rückwärts-Gang: Beine laufen gegenläufig."""
    return walk(p, -u, speed, amp)


def rewind(c, x, y, s, a=1.0, col=WHITE):
    """◄◄ Rückspul-Symbol."""
    if s <= 0.01 or a <= 0:
        return
    c.save(); c.translate(x, y); c.scale(s, s)
    for dx in (0, 70):
        c.new_path(); c.move_to(dx - 10, 0); c.line_to(dx + 60, -50); c.line_to(dx + 60, 50); c.close_path()
        c.set_source_rgba(*OUT, a); c.set_line_width(14); c.stroke_preserve(); c.set_source_rgba(*col, a); c.fill()
    c.restore()


def arrow(c, x, y, s, ang, col=YEL, a=1.0):
    if s <= 0.01:
        return
    c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s)
    c.new_path(); c.move_to(-60, -18); c.line_to(10, -18); c.line_to(10, -45); c.line_to(65, 0); c.line_to(10, 45); c.line_to(10, 18); c.line_to(-60, 18); c.close_path()
    c.set_source_rgba(*OUT, a); c.set_line_width(10); c.stroke_preserve(); c.set_source_rgba(*col, a); c.fill()
    c.restore()


def speedlines(c, t, x, y, dirx=1, a=1.0, n=7):
    r = random.Random(4)
    for k in range(n):
        yy = y + r.uniform(-260, 120)
        ph = (t * 3 + r.random()) % 1
        L = r.uniform(120, 260)
        x0 = x + dirx * (80 + ph * 300)
        line(c, [(x0, yy), (x0 + dirx * L, yy)], 8, WHITE, a * (1 - ph) * 0.9)


def dizzy(c, x, y, t, r=90, n=4):
    for k in range(n):
        an = t * 5 + k * 2 * math.pi / n
        star(c, x + math.cos(an) * r, y + math.sin(an) * r * 0.35, 22, t * 3, YEL)


# ------------------------------------------------------------------ Küche
def kitchen_bg(c, t, fr_shake=0.0):
    c.new_path(); c.rectangle(-700, -700, W + 1400, H + 1400); c.set_source_rgb(*rgb("FFE9B8")); c.fill()
    for x in range(-700, W + 700, 90):
        for y in range(950, FLOOR, 90):
            c.rectangle(x + 3, y + 3, 84, 84); c.set_source_rgba(1, 1, 1, 0.45); c.fill()
    # Fenster mit Sonne
    rrect(c, 120, 520, 320, 300, 14); fill_out(c, rgb("9FD7FF"), 10)
    c.new_path(); c.arc(330, 610, 50, 0, 2 * math.pi); c.set_source_rgb(*YEL); c.fill()
    line(c, [(280, 520), (280, 820)], 8, WOOD2); line(c, [(120, 670), (440, 670)], 8, WOOD2)
    # Arbeitsplatte
    rrect(c, -200, FLOOR - 360, 640, 360, 8); fill_out(c, rgb("6FA8DC"), 9)
    rrect(c, -220, FLOOR - 380, 680, 40, 8); fill_out(c, WOOD, 8)
    for k in range(3):
        rrect(c, -170 + k * 200, FLOOR - 320, 170, 280, 10); c.set_source_rgba(1, 1, 1, 0.25); c.fill()
    # Müslischale
    c.new_path(); c.move_to(80, FLOOR - 380); c.curve_to(90, FLOOR - 300, 250, FLOOR - 300, 260, FLOOR - 380); c.close_path(); fill_out(c, WHITE, 6)
    for k in range(6):
        c.new_path(); c.arc(105 + k * 26, FLOOR - 390 - 6 * (k % 2), 13, 0, 2 * math.pi); fill_out(c, rgb("E0A33A"), 3)
    ground(c, rgb("C9905F"))


def fridge(c, x, t, shake=0.0, magnets=1.0, mfall=0.0):
    sx = 12 * math.sin(t * 50) * shake
    c.save(); c.translate(x + sx, FLOOR); c.rotate(0.03 * math.sin(t * 40) * shake)
    rrect(c, -170, -900, 340, 900, 30); fill_out(c, rgb("EEF3F7"), 10)
    line(c, [(-170, -560), (170, -560)], 8)
    rrect(c, -140, -820, 22, 180, 10); fill_out(c, GREY, 5)
    rrect(c, -140, -500, 22, 260, 10); fill_out(c, GREY, 5)
    for k, (mx, my, col) in enumerate(((40, -780, RED), (100, -700, GREEN), (20, -640, BLUE), (90, -400, YEL))):
        fy = my + mfall * (1 + 0.3 * k) * 700
        if fy > -20:
            fy = -20
        if magnets > 0:
            c.new_path(); c.arc(mx, fy, 24, 0, 2 * math.pi); fill_out(c, col, 5)
    c.restore()


def milk(c, x, y, rot):
    c.save(); c.translate(x, y); c.rotate(rot)
    rrect(c, -40, -60, 80, 120, 8); fill_out(c, WHITE, 6)
    c.new_path(); c.move_to(-40, -60); c.line_to(0, -100); c.line_to(40, -60); c.close_path(); fill_out(c, BLUE, 6)
    text_out(c, "MILCH", 0, 10, 24, BLUE, sw=1)
    c.restore()


# ------------------------------------------------------------------ Ententeich
def pond_bg(c, t):
    sky(c, rgb("74C0FC"), rgb("D6F0FF"))
    for k in range(3):
        cx = (k * 430 + t * 20) % 1500 - 200
        for dx, r in ((0, 55), (55, 70), (120, 50)):
            c.new_path(); c.arc(cx + dx, 300 + k * 70, r, 0, 2 * math.pi); c.set_source_rgba(1, 1, 1, 0.85); c.fill()
    # Hügel + Bäume
    c.new_path(); c.move_to(-700, FLOOR - 250); c.curve_to(0, FLOOR - 520, 600, FLOOR - 380, W + 700, FLOOR - 300); c.line_to(W + 700, FLOOR); c.line_to(-700, FLOOR); c.close_path()
    c.set_source_rgb(*rgb("7BC96F")); c.fill()
    for tx, ts in ((120, 1.0), (960, 0.9)):
        rrect(c, tx - 22 * ts, FLOOR - 420 * ts, 44 * ts, 420 * ts, 10); fill_out(c, WOOD, 7)
        for dx, dy, rr in ((0, -520, 150), (-100, -440, 110), (100, -440, 110)):
            c.new_path(); c.arc(tx + dx * ts, FLOOR + dy * ts, rr * ts, 0, 2 * math.pi); fill_out(c, rgb("3FA35A"), 7)
    # Schild "SCHULE ->"
    line(c, [(260, FLOOR), (260, FLOOR - 330)], 12, WOOD2)
    rrect(c, 160, FLOOR - 420, 260, 90, 12); fill_out(c, WHITE, 7)
    text_out(c, "SCHULE", 290, FLOOR - 360, 46, OUT, sw=1)
    ground(c, rgb("5DBB63"))
    # Teich
    c.new_path(); c.save(); c.translate(720, FLOOR + 170); c.scale(420, 130); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore()
    fill_out(c, WATER, 9)
    for k in range(3):
        ph = (t * 0.5 + k / 3) % 1
        c.new_path(); c.save(); c.translate(720, FLOOR + 170); c.scale(120 + 250 * ph, 30 + 70 * ph); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore()
        c.set_source_rgba(1, 1, 1, 0.35 * (1 - ph)); c.set_line_width(4); c.stroke()
    for rx in (330, 1100, 1160):
        for k in range(3):
            line(c, [(rx + k * 18, FLOOR + 120), (rx + k * 18 + 10 * math.sin(t * 2 + k), FLOOR - 40 - k * 25)], 8, rgb("2E7D32"))
            rrect(c, rx + k * 18 - 9 + 10 * math.sin(t * 2 + k), FLOOR - 90 - k * 25, 18, 60, 9); fill_out(c, WOOD, 4)


def duck(c, x, y, s, flip=False, t=0.0, quack=0.0):
    c.save(); c.translate(x, y); c.scale(-s if flip else s, s)
    c.new_path(); c.save(); c.scale(1.4, 0.8); c.arc(0, 0, 50, 0, 2 * math.pi); c.restore(); fill_out(c, DUCK, 6)
    c.new_path(); c.move_to(-60, -10); c.line_to(-95, -35); c.line_to(-75, 5); c.close_path(); fill_out(c, DUCK, 5)
    c.new_path(); c.arc(45, -55, 32, 0, 2 * math.pi); fill_out(c, DUCK, 6)
    op = 0.25 * quack
    c.new_path(); c.move_to(72, -60 - 10 * op); c.line_to(110, -55); c.line_to(72, -48 + 10 * op); c.close_path(); fill_out(c, ORANGE, 4)
    c.new_path(); c.arc(52, -62, 6, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
    c.restore()


def splash(c, t, t0, x, y, n=16, power=1.0):
    d = t - t0
    if d < 0 or d > 1.6:
        return
    r = random.Random(21)
    for k in range(n):
        vx = r.uniform(-450, 450) * power; vy = r.uniform(-1300, -500) * power
        px = x + vx * d; py = y + vy * d + 1700 * d * d
        if py > y + 40:
            continue
        c.new_path(); c.arc(px, py, r.uniform(12, 26), 0, 2 * math.pi)
        c.set_source_rgba(0.6, 0.85, 1, 0.9); c.fill_preserve(); c.set_source_rgba(*OUT, 0.5); c.set_line_width(3); c.stroke()


# ------------------------------------------------------------------ Supermarkt
PROD = [rgb("E9565F"), rgb("4A90E2"), rgb("3DDC84"), rgb("FFC93C"), rgb("B05CFF"), rgb("FF8A1F")]


def market_bg(c, t):
    c.new_path(); c.rectangle(-700, -700, W + 1400, H + 1400); c.set_source_rgb(*rgb("EAF4F4")); c.fill()
    # Deckenlampen
    for x in range(-200, W + 200, 300):
        rrect(c, x, 380, 200, 26, 10); fill_out(c, WHITE, 5)
    # Regale
    for k, sx in enumerate((-260, 330, 920)):
        rrect(c, sx, 560, 470, FLOOR - 560, 6); fill_out(c, rgb("B0BEC5"), 8)
        for j in range(4):
            sy = 700 + j * 190
            line(c, [(sx, sy), (sx + 470, sy)], 10, rgb("78909C"))
            r = random.Random(k * 10 + j)
            px = sx + 20
            while px < sx + 430:
                w = r.choice((40, 55, 70)); h = r.choice((80, 100, 120))
                rrect(c, px, sy - h, w, h, 6); fill_out(c, r.choice(PROD), 4)
                px += w + 10
    # Angebotsschild
    line(c, [(560, 400), (560, 470)], 6)
    rrect(c, 420, 460, 280, 100, 16); fill_out(c, YEL, 8)
    text_out(c, "ANGEBOT!", 560, 528, 52, RED, sw=1)
    ground(c, rgb("D7DEE2"))
    for x in range(-700, W + 700, 120):
        for y in range(FLOOR, H + 200, 120):
            if ((x // 120) + (y // 120)) % 2 == 0:
                c.rectangle(x, y, 120, 120); c.set_source_rgba(0, 0, 0, 0.07); c.fill()


def cart(c, x, y, s=1.0, rot=0.0):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    c.new_path(); c.move_to(-170, -330); c.line_to(170, -330); c.line_to(130, -110); c.line_to(-130, -110); c.close_path()
    c.set_source_rgba(0.85, 0.9, 0.95, 0.6); c.fill_preserve(); c.set_source_rgb(*OUT); c.set_line_width(8); c.stroke()
    for k in range(1, 6):
        xx = -170 + k * 57
        line(c, [(xx, -330), (xx * 0.8, -110)], 4, GREY)
    line(c, [(-150, -220), (150, -220)], 4, GREY)
    line(c, [(170, -330), (230, -390), (260, -390)], 10, OUT)
    line(c, [(-130, -110), (-130, -40), (130, -40), (130, -110)], 8, OUT)
    for wx in (-110, 110):
        c.new_path(); c.arc(wx, -20, 22, 0, 2 * math.pi); fill_out(c, rgb("444455"), 5)
    c.restore()


def can(c, x, y, r, rot, col):
    c.save(); c.translate(x, y); c.rotate(rot)
    rrect(c, -r, -r * 1.25, 2 * r, 2.5 * r, 8); fill_out(c, rgb("D0D6DC"), 5)
    c.rectangle(-r + 4, -r * 0.6, 2 * r - 8, r * 1.2); c.set_source_rgb(*col); c.fill()
    c.restore()


CANS = []
for _row in range(5):
    for _k in range(5 - _row):
        CANS.append((_row, _k))


def can_pyramid(c, x, t, t0, r=34):
    rnd = random.Random(5)
    for idx, (row, k) in enumerate(CANS):
        cx = x + (k - (4 - row) / 2) * (2 * r + 6); cy = FLOOR - r * 1.25 - row * (2.5 * r + 4)
        vx = rnd.uniform(-600, 700); vy = rnd.uniform(-900, -300); sp = rnd.uniform(-10, 10)
        col = PROD[idx % len(PROD)]
        d = (t - t0) if t0 is not None else -1
        if d > 0:
            px = cx + vx * d * 0.8; py = cy + vy * d + 1900 * d * d
            if py > FLOOR - r:
                py = FLOOR - r; px = cx + vx * 0.8 * min(d, 0.8)
            can(c, px, py, r, sp * min(d, 1.0), col)
        else:
            can(c, cx, cy, r, 0, col)


# ------------------------------------------------------------------ Sportfest
def stadium_bg(c, t):
    sky(c, rgb("5AB0F0"), rgb("CFEAFF"))
    # Tribüne
    for j in range(5):
        rrect(c, -300, 520 + j * 90, W + 600, 90, 0); c.set_source_rgb(*lerp_c(rgb("7D8AA0"), rgb("A9B4C6"), j / 4)); c.fill()
        r = random.Random(j)
        for k in range(26):
            px = -260 + k * 64 + r.uniform(-10, 10)
            jy = -abs(math.sin(t * 6 + k + j)) * 10
            c.new_path(); c.arc(px, 560 + j * 90 + jy, 22, 0, 2 * math.pi); c.set_source_rgb(*r.choice(PROD)); c.fill()
    # Banner
    rrect(c, 230, 380, 620, 110, 18); fill_out(c, WHITE, 8)
    text_out(c, "SPORTFEST", 540, 460, 70, RED, sw=1)
    rrect(c, -300, 970, W + 600, FLOOR - 970, 0); c.set_source_rgb(*rgb("4CAF50")); c.fill()
    ground(c, rgb("D9534F"))
    for k in range(4):
        line(c, [(-700, FLOOR + 90 + k * 120), (W + 700, FLOOR + 90 + k * 120)], 6, WHITE, 0.85)


def hurdle(c, x, s=1.0, tilt=0.0, y=FLOOR + 60):
    c.save(); c.translate(x, y); c.rotate(tilt); c.scale(s, s)
    for sg in (-1, 1):
        line(c, [(sg * 110, 0), (sg * 110, -260)], 12, rgb("555566"))
        line(c, [(sg * 110, 0), (sg * 110 + 60, 0)], 12, rgb("555566"))
    rrect(c, -130, -300, 260, 50, 8); fill_out(c, WHITE, 7)
    for k in range(3):
        c.rectangle(-110 + k * 85, -296, 40, 42); c.set_source_rgb(*RED); c.fill()
    c.restore()


# ------------------------------------------------------------------ Kevins Rückspiegel-Stand
def mirror_specs(c, p, a=1.0):
    """Brille mit zwei seitlichen Rückspiegeln."""
    if a <= 0.01:
        return
    hx, hy = head_pos(p); s = p["s"]
    ey = hy - 10 * s
    for sg in (-1, 1):
        c.new_path(); c.arc(hx + sg * 55 * s, ey, 48 * s, 0, 2 * math.pi); c.set_source_rgba(0.75, 0.9, 1, 0.35 * a); c.fill_preserve()
        c.set_source_rgba(*OUT, a); c.set_line_width(9 * s); c.stroke()
        line(c, [(hx + sg * 103 * s, ey), (hx + sg * 175 * s, ey - 70 * s)], 9 * s, OUT, a)
        c.new_path(); c.save(); c.translate(hx + sg * 190 * s, ey - 95 * s); c.scale(1, 0.75); c.arc(0, 0, 42 * s, 0, 2 * math.pi); c.restore()
        c.set_source_rgba(*rgb("BFE8FF"), a); c.fill_preserve(); c.set_source_rgba(*OUT, a); c.set_line_width(8 * s); c.stroke()
        line(c, [(hx + sg * 175 * s, ey - 110 * s), (hx + sg * 200 * s, ey - 85 * s)], 5 * s, WHITE, 0.8 * a)
    line(c, [(hx - 7 * s, ey), (hx + 7 * s, ey)], 9 * s, OUT, a)


def stand(c, x, t):
    rrect(c, x - 300, FLOOR - 430, 600, 430, 10); fill_out(c, WOOD, 9)
    rrect(c, x - 320, FLOOR - 470, 640, 50, 8); fill_out(c, WOOD2, 8)
    for k in range(8):
        c.new_path(); c.move_to(x - 340 + k * 85, FLOOR - 1000); c.line_to(x - 255 + k * 85, FLOOR - 1000)
        c.line_to(x - 255 + k * 85, FLOOR - 900); c.arc(x - 297 + k * 85, FLOOR - 900, 42, 0, math.pi); c.close_path()
        fill_out(c, GREEN if k % 2 == 0 else WHITE, 6)
    for sg in (-1, 1):
        rrect(c, x + sg * 300 - 14, FLOOR - 920, 28, 460, 6); fill_out(c, WOOD2, 6)
    rrect(c, x - 270, FLOOR - 340, 540, 170, 14); fill_out(c, rgb("FFF3B0"), 8)
    text_out(c, "RÜCKSPIEGEL-", x, FLOOR - 285, 50, OUT, sw=1)
    text_out(c, "BRILLEN nur 5 €!", x, FLOOR - 215, 50, RED, sw=1)


# ------------------------------------------------------------------ Treppe / Haus
def stoop_bg(c, t, gloom=1.0):
    sky(c, lerp_c(rgb("8EC5FC"), rgb("6B7A90"), gloom), lerp_c(rgb("E0F0FF"), rgb("A8B3C2"), gloom))
    rrect(c, 80, 380, 920, FLOOR - 380, 6); fill_out(c, lerp_c(rgb("F2CC8F"), rgb("B8A07A"), gloom * 0.6), 9)
    for wx in (160, 760):
        rrect(c, wx, 520, 170, 200, 8); fill_out(c, rgb("BFE3FF"), 7)
        line(c, [(wx + 85, 520), (wx + 85, 720)], 6); line(c, [(wx, 620), (wx + 170, 620)], 6)
    rrect(c, 430, 560, 220, 420, 12); fill_out(c, rgb("7A3B2E"), 8)
    c.new_path(); c.arc(610, 780, 14, 0, 2 * math.pi); fill_out(c, GOLD, 4)
    for k in range(4):
        rrect(c, 360 - k * 50, 980 + k * 125, 360 + k * 100, 125, 4); fill_out(c, rgb("B0B0BA"), 7)
    ground(c, rgb("8A8F99"))


def rain_cloud(c, x, y, t, a=1.0):
    if a <= 0.01:
        return
    for k in range(10):
        ph = (t * 1.6 + k / 10) % 1
        line(c, [(x - 140 + k * 30, y + 40 + ph * 380), (x - 150 + k * 30, y + 80 + ph * 380)], 6, TEAR, a * (1 - ph))
    for dx, dy, r in ((-90, 0, 70), (0, -40, 95), (95, 0, 70), (0, 20, 80)):
        c.new_path(); c.arc(x + dx, y + dy, r, 0, 2 * math.pi); c.set_source_rgba(*rgb("6E7787"), a); c.fill()


# ------------------------------------------------------------------ Bergstraße + Bus
SLOPE = 0.34  # Straße fällt von links oben nach rechts unten


def road_y(x):
    return FLOOR - 120 + (x - 540) * SLOPE


def hill_bg(c, t):
    sky(c, rgb("FFB86B"), rgb("FFE2B8"))
    c.new_path(); c.arc(860, 360, 90, 0, 2 * math.pi); c.set_source_rgba(1, 0.95, 0.7, 0.9); c.fill()
    # Häuser am Hang
    for k, (hx, col) in enumerate(((-120, rgb("C0504D")), (170, rgb("4A6FA5")), (460, rgb("6D597A")), (760, rgb("3E7C59")), (1060, rgb("B5651D")))):
        base = road_y(hx) - 40
        hh = 380 + 60 * (k % 2)
        rrect(c, hx - 120, base - hh, 240, hh + 200, 4); fill_out(c, col, 7)
        c.new_path(); c.move_to(hx - 140, base - hh + 10); c.line_to(hx, base - hh - 110); c.line_to(hx + 140, base - hh + 10); c.close_path(); fill_out(c, rgb("5A3A2A"), 7)
        for wy in (base - hh + 60, base - hh + 200):
            for wx in (-75, 25):
                rrect(c, hx + wx, wy, 50, 70, 6); fill_out(c, rgb("FFE9A8"), 5)
    # Straße
    c.new_path(); c.move_to(-700, road_y(-700) - 30); c.line_to(W + 700, road_y(W + 700) - 30); c.line_to(W + 700, H + 900); c.line_to(-700, H + 900); c.close_path()
    fill_out(c, rgb("555A66"), 8)
    for k in range(-6, 12):
        x0 = k * 200 + (0 if True else 0)
        line(c, [(x0, road_y(x0) + 110), (x0 + 110, road_y(x0 + 110) + 110)], 12, WHITE, 0.9)
    c.new_path(); c.move_to(-700, road_y(-700) + 330); c.line_to(W + 700, road_y(W + 700) + 330); c.line_to(W + 700, H + 900); c.line_to(-700, H + 900); c.close_path()
    fill_out(c, rgb("BFB8A8"), 7)
    # Warnschild
    sx = 160; sy = road_y(sx) - 30
    line(c, [(sx, sy), (sx, sy - 300)], 10, GREY)
    c.new_path(); c.move_to(sx, sy - 470); c.line_to(sx + 100, sy - 300); c.line_to(sx - 100, sy - 300); c.close_path(); fill_out(c, WHITE, 8)
    c.new_path(); c.move_to(sx, sy - 445); c.line_to(sx + 78, sy - 312); c.line_to(sx - 78, sy - 312); c.close_path(); c.set_source_rgb(*RED); c.set_line_width(10); c.stroke()
    text_out(c, "!", sx, sy - 330, 80, OUT, sw=1)


def bus(c, x, y, s=1.0, rot=0.0, t=0.0, wheel=0.0, empty=True, crushed=0.0):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s * (1 - 0.15 * crushed), s)
    rrect(c, -330, -330, 660, 300, 40); fill_out(c, rgb("FFB300"), 10)
    rrect(c, -330, -110, 660, 40, 0); c.set_source_rgb(*rgb("E07B00")); c.fill()
    for k in range(4):
        rrect(c, -290 + k * 135, -290, 110, 110, 14); fill_out(c, rgb("BFE8FF"), 6)
    rrect(c, 250, -290, 70, 150, 14); fill_out(c, rgb("BFE8FF"), 6)   # Frontscheibe – leer!
    if empty:
        text_out(c, "?", 285, -195, 60, RED, sw=6)
    c.new_path(); c.arc(318, -70, 16, 0, 2 * math.pi); fill_out(c, YEL, 4)
    rrect(c, -330, -330, 660, 300, 40); c.set_source_rgb(*OUT); c.set_line_width(10); c.stroke()
    for wx in (-200, 200):
        c.save(); c.translate(wx, -30); c.rotate(wheel)
        c.new_path(); c.arc(0, 0, 62, 0, 2 * math.pi); fill_out(c, rgb("2A2A33"), 7)
        c.new_path(); c.arc(0, 0, 26, 0, 2 * math.pi); fill_out(c, GREY, 5)
        line(c, [(-24, 0), (24, 0)], 6, OUT)
        c.restore()
    c.restore()


def haystack(c, x, s=1.0, burst=0.0):
    c.save(); c.translate(x, FLOOR); c.scale(s * (1 + 0.3 * burst), s * (1 - 0.35 * burst))
    c.new_path(); c.move_to(-280, 0); c.curve_to(-300, -260, -120, -440, 0, -440); c.curve_to(120, -440, 300, -260, 280, 0); c.close_path()
    fill_out(c, HAY, 9)
    r = random.Random(3)
    for k in range(40):
        hx = r.uniform(-230, 230); hy = r.uniform(-380, -20)
        if abs(hx) < 260 * (1 - (abs(hy) / 440) ** 2) ** 0.5:
            an = r.uniform(-0.8, 0.8)
            line(c, [(hx, hy), (hx + 40 * math.cos(an), hy + 40 * math.sin(an))], 4, HAY2)
    c.restore()


def hay_burst(c, t, t0, x, y, n=40):
    d = t - t0
    if d < 0 or d > 2.5:
        return
    r = random.Random(17)
    for k in range(n):
        vx = r.uniform(-700, 700); vy = r.uniform(-1300, -300)
        px = x + vx * d; py = y + vy * d + 900 * d * d
        an = r.uniform(0, 6) + d * r.uniform(-6, 6)
        a = clamp(1 - d / 2.5)
        line(c, [(px, py), (px + 44 * math.cos(an), py + 44 * math.sin(an))], 6, HAY2 if k % 2 else HAY, a)


# ------------------------------------------------------------------ Stadt / Parade
def town_bg(c, t):
    sky(c, rgb("74C0FC"), rgb("E3F4FF"))
    for k, (hx, hh, col) in enumerate(((-150, 520, rgb("FF5A5F")), (150, 640, rgb("FFC93C")), (420, 470, rgb("3DDC84")),
                                        (690, 600, rgb("4A90E2")), (960, 500, rgb("FF8A1F")), (1220, 580, rgb("B05CFF")))):
        rrect(c, hx - 135, FLOOR - hh, 270, hh, 4); fill_out(c, col, 8)
        for wy in range(FLOOR - hh + 50, FLOOR - 140, 130):
            for wx in (-80, 25):
                rrect(c, hx + wx, wy, 55, 70, 6); fill_out(c, rgb("FFF6D6"), 5)
    # Wimpelkette
    for k in range(14):
        x0 = -100 + k * 95
        yy = 470 + 40 * math.sin(k * 0.45)
        c.new_path(); c.move_to(x0, yy); c.line_to(x0 + 80, yy + 5); c.line_to(x0 + 40, yy + 80); c.close_path(); fill_out(c, PROD[k % 6], 4)
    ground(c, rgb("B8B8C4"))


# ------------------------------------------------------------------ captions
CAPTIONS_RAW = [
    "Was wäre, wenn du nur noch *rückwärts* *laufen* könntest?",
    "Bob will frühstücken – und *knallt* gegen den *Kühlschrank!*",
    "Seine *Füße* gehen nur noch *nach* *hinten!*",
    "Rückwärts in den *Ententeich* – *PLATSCH!*",
    "*Supermarkt:* Einkaufswagen gegen *Dosen-Pyramide!*",
    "Beim *Sportfest* *lachen* alle über ihn.",
    "Kevin verkauft *Rückspiegel-Brillen!*",
    "Bob will *nie* *wieder* einen Schritt machen…",
    "Ein *Bus* ohne Fahrer rollt auf *Lena* zu!",
    "*Alle* rennen weg. Nur *Bob* nicht.",
    "Er rennt *rückwärts* – *schneller* als je zuvor!",
    "Er *sieht* den Bus – und *springt* zur Seite!",
    "*KRACH!* Der Bus landet im *Heuhaufen.*",
    "Alle laufen *rückwärts* – der *neue* *Trend!*",
    "Lena gibt Bob einen *Kuss!*",
    "Bobs Füße laufen wieder *vorwärts!*",
    "Aber jetzt spricht er *rückwärts:* *„Anel,* *ollah!“*",
]
CAPTIONS = [(ST[i], ST[i + 1], txt) for i, txt in enumerate(CAPTIONS_RAW)]
IMPACTS = []
LAB = []


# ------------------------------------------------------------------ scenes
def S0(t, u, d):
    """Hook: Bob läuft rückwärts durchs Bild, Rückspul-Pfeile."""
    w, ui = [], []
    rw = V(0, 2.24)
    w.append(lambda c: town_bg(c, t))
    bx = lerp(1000, 330, prog(u, 0, d))
    p = bob(x=bx, s=0.75, look=(1, 0), mouth="o" if u > rw else "smile", ma=1.3, es=1.0 + 0.5 * (u > rw), brow=0.8 if u > rw else None, sweat=1 if u > rw else 0)
    back(p, u, 13, 0.42)
    w.append(X(p))
    ui.append(lambda c: speedlines(c, t, bx, FLOOR - 380, 1, 0.8))
    ui.append(lambda c: rewind(c, 120, 300, 1.0 * pop_in(u, 0.05), 0.9 + 0.1 * math.sin(t * 8)))
    if u > rw:
        ui.append(lambda c: arrow(c, bx + 230, FLOOR - 650, 1.6 * pop_in(u, rw), math.pi, YEL))
    LAB.append(lambda c: wobble_text(c, "RÜCKWÄRTS?!", 540, 1730, 140 * eback(prog(u, rw, rw + 0.3)), YEL, t, sw=16) if u > rw else
               text_out(c, "WAS WÄRE, WENN…", 540, 1730, 100 * pop_in(u, 0.0), WHITE, sw=14))
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[0] + rw, 0.18)],
                cam=dict(z=lerp(1.25, 1.05, eo(prog(u, 0, d))), fx=lerp(800, 480, prog(u, 0, d)), fy=1080))


def S1(t, u, d):
    """Küche: rückwärts gegen den Kühlschrank."""
    w, ui = [], []
    fr = V(1, 5.36); kn = V(1, 6.4); hit = V(1, 7.0)
    shake = clamp(1 - (u - hit) * 1.5) if u > hit else 0.0
    mf = eo(prog(u, hit, hit + 0.8))
    w.append(lambda c: kitchen_bg(c, t))
    w.append(lambda c: fridge(c, 930, t, shake, 1.0, mf))
    bx = lerp(420, 700, eo(prog(u, kn, hit))) if u < hit else 700 - 40 * eback(prog(u, hit, hit + 0.4))
    p = bob(x=bx, s=0.62, look=(-1, 0) if u < fr else (-1, -0.1), mouth="smile" if u < hit else "o", ma=1.0 if u < hit else 1.4,
            es=1.0 if u < hit else 1.6, arm_l=-0.4 if u < hit else -2.3, arm_r=0.4 if u < hit else 2.3, mirror=False, brow=0.8 if u > hit else None)
    if kn < u < hit:
        back(p, u, 14, 0.4)
    w.append(X(p))
    if u > fr and u < hit:
        ui.append(lambda c: say(c, 300, 820, ["Mmh,", "Frühstück!"], pop_in(u, fr) * 1.0, tail=(0.1, 1), size=56))
    if u > hit:
        hx, hy = head_pos(p)
        ui.append(lambda c: dizzy(c, hx, hy - 170, t))
        ui.append(lambda c: wobble_text(c, "BONK!", 820, 820, 130 * pop_in(u, hit), YEL, t, sw=14))
        q = prog(u, hit, hit + 0.7)
        ui.append(lambda c: milk(c, lerp(880, 760, q), lerp(560, FLOOR - 60, eo(q) if q < 1 else 1), q * 3.5))
    LAB.append(lambda c: wobble_text(c, "KÜHLSCHRANK!", 540, 1730, 130 * eback(prog(u, hit, hit + 0.25)), WHITE, t, sw=16) if u > hit else
               text_out(c, "07:00 UHR", 540, 1730, 100 * pop_in(u, 0.05), WHITE, sw=14))
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[1] + hit, 0.15)],
                cam=dict(z=1.0 + 0.15 * eio(prog(u, hit - 0.2, hit + 0.3)), fx=lerp(540, 760, eio(prog(u, hit - 0.2, hit + 0.3))), fy=1050,
                         rot=0.03 * math.sin(u * 40) * (hit < u < hit + 0.4)))


def S2(t, u, d):
    """Füße gehen nur nach hinten."""
    w, ui = [], []
    vs = V(2, 9.64); fu = V(2, 10.64); hi = V(2, 11.88)
    w.append(lambda c: kitchen_bg(c, t))
    w.append(lambda c: fridge(c, 1050, t, 0.0, 0.0))
    strain = math.sin(t * 9)
    bx = 560 - 120 * prog(u, 0, d)
    p = bob(x=bx, s=0.66, look=(1, 0), mouth="frown" if u < hi else "o", ma=1.2, es=1.3, brow=-0.7 if u < hi else 0.9,
            arm_l=-0.9 + 0.4 * strain, arm_r=1.8 + 0.3 * strain, rot=0.12, sweat=1)
    back(p, u, 16, 0.45)
    w.append(X(p))
    ui.append(lambda c: arrow(c, bx + 250, 960, 1.0 * pop_in(u, 0.1), 0.0, GREEN, 0.9))
    ui.append(lambda c: text_out(c, "VORWÄRTS!", bx + 250, 880, 56 * pop_in(u, 0.1), GREEN, sw=10))
    if u > fu:
        ui.append(lambda c: [arrow(c, bx - 120 - 40 * ((t * 2 + k * 0.5) % 1) * 3, FLOOR - 40 - k * 80, 0.8 * pop_in(u, fu + k * 0.15), math.pi, RED) for k in range(2)])
        ui.append(lambda c: say(c, bx - 160, FLOOR - 330, "NÖ!", pop_in(u, fu + 0.2) * 0.9, tail=(0.3, 1), size=56, col=rgb("FFD1D1")))
    if u > vs:
        ui.append(lambda c: wobble_text(c, "HNNNG!", 830, 1080, 80 * pop_in(u, vs), WHITE, t, sw=10))
    LAB.append(lambda c: wobble_text(c, "NUR NACH HINTEN!", 540, 1730, 92 * eback(prog(u, hi, hi + 0.25)), RED, t, sw=16) if u > hi else
               wobble_text(c, "EGAL WAS…", 540, 1730, 110 * eback(prog(u, 0.05, 0.3)), WHITE, t, sw=14))
    return dict(world=w, ui=ui, cam=dict(z=lerp(1.05, 1.15, eio(prog(u, 0, d))), fx=lerp(560, 460, prog(u, 0, d)), fy=1080))


def S3(t, u, d):
    """Ententeich – Platsch!"""
    w, ui = [], []
    sw = V(3, 13.04); st_ = V(3, 13.56); fall = V(3, 15.5); pl = V(3, 15.84)
    w.append(lambda c: pond_bg(c, t))
    q = prog(u, 0, fall)
    if u < fall:
        bx = lerp(150, 560, q); by = FLOOR + 30
        p = bob(x=bx, y=by, s=0.55, look=(-1, 0), mirror=False, mouth="smile" if u < st_ else "o", ma=1.0, es=1.0 if u < st_ else 1.4,
                rot=0.0 if u < st_ + 0.6 else -0.2 * prog(u, st_ + 0.6, fall))
        p["x"] = lerp(-50, 520, q)  # läuft rückwärts nach rechts, Blick nach links
        back(p, u, 13, 0.4)
        w.append(X(p))
    else:
        r_ = clamp((u - fall) / 0.35)
        by = lerp(FLOOR + 30, FLOOR + 200, eo(r_))
        p = bob(x=600, y=by, s=0.55, look=(0, -0.3), mouth="o", ma=1.5, es=1.6, brow=0.9, arm_l=-2.5, arm_r=2.5, rot=-0.4 * (1 - r_))
        w.append(lambda c: (c.save(), c.rectangle(-700, -700, W + 1400, FLOOR + 170 + 700), c.clip(), draw_bob(c, p), c.restore()))
        if u > pl:
            hx, hy = head_pos(p)
            ui.append(lambda c: duck(c, hx, hy - 150, 0.7, False, t, 1.0))
    for k, (dx, fl) in enumerate(((820, True), (980, True))):
        dy = FLOOR + 150 + 6 * math.sin(t * 3 + k)
        flee = eo(prog(u, fall, fall + 0.6)) * (300 + k * 100)
        ui.append((lambda dx_, fl_, dy_, flee_: (lambda c: duck(c, dx_ + flee_, dy_ - flee_ * 0.6, 0.55, fl_, t, 1.0 if u > fall else 0.0)))(dx, fl, dy, flee))
    ui.append(lambda c: splash(c, t, ST[3] + fall, 600, FLOOR + 150, 22, 1.0))
    if u > pl:
        ui.append(lambda c: wobble_text(c, "QUAK!", 900, 1000, 90 * pop_in(u, pl + 0.3), YEL, t, sw=12))
    LAB.append(lambda c: wobble_text(c, "PLATSCH!", 540, 1730, 160 * eback(prog(u, fall, fall + 0.25)), WATER, t, sw=18) if u > fall else
               text_out(c, "SCHULWEG", 540, 1730, 100 * pop_in(u, sw - 0.3), WHITE, sw=14))
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[3] + fall, 0.15, (0.8, 0.95, 1))],
                cam=dict(z=lerp(1.0, 1.2, eio(prog(u, fall - 0.4, fall + 0.3))), fx=lerp(480, 620, eio(prog(u, 0, fall))), fy=lerp(1080, 1160, eio(prog(u, fall - 0.4, fall + 0.3))),
                         rot=0.02 * math.sin(u * 30) * (fall < u < fall + 0.4)))


def S4(t, u, d):
    """Supermarkt: Wagen rammt Dosen-Pyramide."""
    w, ui = [], []
    sm = V(4, 16.8); ra = V(4, 17.44); hit = V(4, 19.9)
    w.append(lambda c: market_bg(c, t))
    q = prog(u, ra - 0.4, hit)
    bx = lerp(-120, 520, ei(q)) if u < hit else 520 - 30 * eback(prog(u, hit, hit + 0.3))
    p = bob(x=bx, s=0.55, look=(-1, 0), mouth="o" if u > ra else "smile", ma=1.2, es=1.5 if u > ra else 1.0, brow=0.8 if u > ra else None,
            arm_r=1.0, arm_l=0.6, sweat=1 if u > ra else 0)
    if ra - 0.4 < u < hit:
        back(p, u, 15, 0.42)
    w.append(X(p))
    ui.append(lambda c: cart(c, bx + 290, FLOOR + 20, 0.85, 0.06 * math.sin(t * 20) * (u < hit)))
    ui.append(lambda c: can_pyramid(c, 860, t, ST[4] + hit if u > hit else None))
    if u > hit:
        ui.append(lambda c: wobble_text(c, "SCHEPPER!", 800, 900, 110 * pop_in(u, hit), YEL, t, sw=14))
        hx, hy = head_pos(p)
        ui.append(lambda c: dizzy(c, hx, hy - 160, t, 80))
    if u > ra and u < hit:
        ui.append(lambda c: speedlines(c, t, bx, FLOOR - 300, -1, 0.8))
    LAB.append(lambda c: wobble_text(c, "DOSEN-CRASH!", 540, 1730, 130 * eback(prog(u, hit, hit + 0.25)), RED, t, sw=16) if u > hit else
               text_out(c, "SUPERMARKT", 540, 1730, 100 * pop_in(u, sm - 0.2), WHITE, sw=14))
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[4] + hit, 0.15)],
                cam=dict(z=lerp(1.0, 1.15, eio(prog(u, hit - 0.5, hit + 0.2))), fx=lerp(420, 720, eio(prog(u, ra, hit))), fy=1080,
                         rot=0.025 * math.sin(u * 35) * (hit < u < hit + 0.5)))


def S5(t, u, d):
    """Sportfest: rückwärts über die Hürden – alle lachen."""
    w, ui = [], []
    la = V(5, 22.16); hu = V(5, 24.1); fl = V(5, 24.44)
    w.append(lambda c: stadium_bg(c, t))
    q = prog(u, 0.2, hu)
    bx = lerp(150, 640, q)
    # Hürden
    for k, hx_ in enumerate((420, 720)):
        tilt = -1.3 * eo(prog(u, hu + k * 0.15, hu + k * 0.15 + 0.3)) if (k == 1 and u > hu) else 0.0
        w.append((lambda hx__, tl: (lambda c: hurdle(c, hx__, 0.85, tl)))(hx_, tilt))
    if u < hu:
        p = bob(x=bx, y=FLOOR + 60 - abs(math.sin(u * 5)) * 150 * (abs(bx - 420) < 120), s=0.5, look=(-1, 0), mouth="o", ma=1.0, es=1.2, sweat=1)
        back(p, u, 14, 0.42)
    else:
        r_ = prog(u, hu, hu + 0.6)
        p = bob(x=lerp(640, 900, eo(r_)), y=FLOOR + 60 - math.sin(r_ * math.pi) * 260, s=0.5, look=(0, 0.3), mouth="o", ma=1.5, es=1.6, brow=0.9,
                rot=lerp(0, 2.6, eo(r_)), arm_l=-2.4, arm_r=2.4)
    w.append(X(p))
    for k, (x, col, mir) in enumerate(((80, ALI, False), (240, TOM, False), (1000, MIA, True))):
        jy = -abs(math.sin(t * 10 + k)) * 30 * (u > la)
        pp = bob(x=x, y=FLOOR + 220 + jy, s=0.42, body=col, mirror=mir, look=(-1 if mir else 1, 0), mouth="grin", ma=1.2, happy=u > la,
                 arm_l=-2.2, arm_r=0.4, bow=col == MIA)
        ui.append(X(pp))
    if u > la:
        ui.append(lambda c: [wobble_text(c, "HAHA!", 180 + k * 700, 1050 + 40 * k, 70 * pop_in(u, la + k * 0.15), YEL, t + k, sw=10) for k in range(2)])
    if u > fl:
        ui.append(lambda c: wobble_text(c, "AUTSCH!", 860, 950, 100 * pop_in(u, fl), WHITE, t, sw=12))
    LAB.append(lambda c: wobble_text(c, "AUSGELACHT…", 540, 1730, 120 * eback(prog(u, fl, fl + 0.25)), TEAR, t, sw=16) if u > fl else
               text_out(c, "SPORTFEST", 540, 1730, 100 * pop_in(u, 0.05), YEL, sw=14))
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0, 0, 0.1), 0.35 * prog(u, fl, d))],
                cam=dict(z=1.05 + 0.1 * eio(prog(u, hu - 0.3, hu + 0.4)), fx=lerp(400, 680, eio(prog(u, 0, hu + 0.4))), fy=1120))


def S6(t, u, d):
    """Kevins Rückspiegel-Brillen."""
    w, ui = [], []
    ke = V(6, 25.44); br = V(6, 26.36); da = V(6, 27.49)
    w.append(lambda c: town_bg(c, t))
    w.append(lambda c: stand(c, 640, t))
    pk = kev(x=640, y=FLOOR - 330, s=0.5, look=(-0.6, 0), mouth="grin", ma=1.0, arm_l=-2.4 + 0.5 * math.sin(t * 8), arm_r=0.6)
    w.append(lambda c: (c.save(), c.rectangle(-700, -700, W + 1400, FLOOR - 330 + 700), c.clip(), draw_bob(c, pk), mirror_specs(c, pk, pop_in(u, ke)), c.restore()))
    for k, (x, col) in enumerate(((990, TOM), (150, ALI))):
        sh = eo(prog(u, br + 0.3 + k * 0.5, br + 0.8 + k * 0.5))
        pp = bob(x=x, s=0.46, body=col, mirror=x > 540, look=(-1 if x > 540 else 1, 0), mouth="grin", ma=1.0, happy=sh > 0.5)
        w.append((lambda pp_, sh_: (lambda c: (draw_bob(c, pp_), mirror_specs(c, pp_, sh_))))(pp, sh))
    p = bob(x=340, s=0.56, look=(1, 0), mouth="frown", ma=1.0, brow=-0.6, es=1.1)
    w.append(X(p))
    if u > da:
        ui.append(lambda c: say(c, 700, 760, ["Damit Bob sieht,", "wohin er läuft!"], pop_in(u, da) * 1.0, tail=(0, 1), size=54))
        ui.append(lambda c: [B.coin(c, 640 + 230 * math.cos(t * 3 + k * 2.1), 1080 + 80 * math.sin(t * 3 + k * 2.1), 30, t * 5 + k) for k in range(3)])
    LAB.append(lambda c: wobble_text(c, "KA-CHING!", 540, 1730, 140 * eback(prog(u, da, da + 0.25)), GREEN, t, sw=16) if u > da else
               wobble_text(c, "KEVIN…", 540, 1730, 120 * eback(prog(u, ke, ke + 0.25)), KEV, t, sw=16) if u > ke else None)
    return dict(world=w, ui=ui, cam=dict(z=lerp(1.0, 1.08, prog(u, 0, d)), fx=580, fy=1060))


def S7(t, u, d):
    """Bob allein auf der Treppe."""
    w, ui = [], []
    tr = V(7, 31.2); nw = V(7, 32.36)
    w.append(lambda c: stoop_bg(c, t))
    sob = 1 + 0.04 * math.sin(t * 14) * (u > nw)
    p = bob(x=540, y=1105, s=0.5, look=(0, 0.5), mouth="frown", ma=1.0, es=1.0, brow=-0.8, tears=clamp(prog(u, nw, nw + 0.4)), tt=t, sy=sob, sit=1.0,
            arm_l=-0.1, arm_r=0.1)
    w.append(X(p))
    hx, hy = head_pos(p)
    ui.append(lambda c: rain_cloud(c, hx, hy - 230, t, pop_in(u, tr)))
    if u > nw:
        ui.append(lambda c: say(c, 780, 760, ["Nie wieder", "ein Schritt…"], pop_in(u, nw) * 0.95, tail=(-0.4, 1), size=52, col=rgb("D6E4F0")))
    LAB.append(lambda c: wobble_text(c, "GANZ ALLEIN…", 540, 1730, 120 * eback(prog(u, 0.05, 0.3)), TEAR, t, sw=16))
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0, 0, 0.15), 0.6)],
                cam=dict(z=lerp(1.0, 1.25, eio(prog(u, 0, d))), fx=540, fy=lerp(1080, 960, eio(prog(u, 0, d)))))


def S8(t, u, d):
    """Bus ohne Fahrer rollt auf Lena zu."""
    w, ui = [], []
    bu = V(8, 36.24); ro = V(8, 37.28); di = V(8, 38.77); le = V(8, 39.36)
    w.append(lambda c: hill_bg(c, t))
    q = prog(u, bu - 0.3, d + 1.5)
    bxx = lerp(-60, 520, ei(q) if u > ro else 0.08 * prog(u, bu - 0.3, ro))
    ang = math.atan(SLOPE)
    w.append(lambda c: bus(c, bxx, road_y(bxx) + 80, 0.75, ang, t, -bxx / 45))
    lx = 900
    pl = lena(x=lx, y=road_y(lx) + 80, s=0.48, mirror=True, look=(-1, -0.2), mouth="smile" if u < di else "o", ma=1.0 if u < di else 1.4,
              es=1.0 if u < di else 1.6, brow=0.9 if u > di else None, arm_l=-0.4 if u < di else -2.4, arm_r=0.4 if u < di else 2.4)
    w.append(X(pl))
    if u > bu:
        ui.append(lambda c: text_out(c, "KEIN FAHRER!", max(260, bxx + 120), road_y(bxx) - 260, 50 * pop_in(u, bu), RED, sw=8))
    if u > ro:
        ui.append(lambda c: speedlines(c, t, bxx - 120, road_y(bxx) - 80, -1, 0.7))
    if u > le:
        ui.append(lambda c: say(c, 860, 820, "HILFE!", pop_in(u, le) * 1.1, tail=(0.1, 1), size=70, col=rgb("FFF3B0")))
    LAB.append(lambda c: wobble_text(c, "LENA!!!", 540, 1730, 150 * eback(prog(u, le, le + 0.25)), LENA, t, sw=18) if u > le else
               wobble_text(c, "DOCH DANN…", 540, 1730, 110 * eback(prog(u, 0.05, 0.3)), WHITE, t, sw=14))
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.2, 0, 0), 0.5 * prog(u, di, d))],
                cam=dict(z=lerp(1.0, 1.15, eio(prog(u, di - 0.3, d))), fx=lerp(400, 760, eio(prog(u, ro, d))), fy=lerp(1000, 1180, eio(prog(u, ro, d))),
                         rot=0.01 * math.sin(t * 30) * (u > ro)))


def S9(t, u, d):
    """Alle rennen weg – nur Bob nicht."""
    w, ui = [], []
    nb = V(9, 41.48)
    w.append(lambda c: hill_bg(c, t))
    for k, (x0, col, dirx) in enumerate(((420, TOM, -1), (560, ALI, 1), (680, MIA, 1), (300, KEV, -1))):
        x = x0 + dirx * 900 * ei(prog(u, 0.0 + k * 0.08, 1.4))
        pp = bob(x=x, y=road_y(x) + 300, s=0.4, body=col, mirror=dirx < 0, look=(dirx, 0), mouth="o", ma=1.4, es=1.5, brow=0.9,
                 arm_l=-2.5, arm_r=2.5, bow=col == MIA, cap=col == KEV, euro=col == KEV, sweat=1)
        walk(pp, u + k, 22, 0.55)
        w.append(X(pp))
    p = bob(x=540, y=road_y(540) + 300, s=0.55, look=(-1, -0.2), mouth="line", ma=1.0, es=1.0, brow=-0.6 if u > nb else None, arm_l=-0.3, arm_r=0.3)
    w.append(X(p))
    if u > nb:
        ui.append(lambda c: wobble_text(c, "!", 540, road_y(540) - 140, 160 * pop_in(u, nb), YEL, t, sw=16))
    ui.append(lambda c: wobble_text(c, "AAAH!", 200, 900, 80 * pop_in(u, 0.1) * (u < nb + 0.3), WHITE, t, sw=10))
    LAB.append(lambda c: wobble_text(c, "NUR BOB NICHT!", 540, 1730, 120 * eback(prog(u, nb, nb + 0.25)), RED, t, sw=16) if u > nb else
               wobble_text(c, "ALLE WEG!", 540, 1730, 120 * eback(prog(u, 0.05, 0.3)), WHITE, t, sw=16))
    return dict(world=w, ui=ui, cam=dict(z=lerp(1.0, 1.35, eio(prog(u, nb - 0.3, d))), fx=540, fy=lerp(1100, road_y(540) + 60, eio(prog(u, nb - 0.3, d)))))


def S10(t, u, d):
    """Rückwärts-Sprint, schneller als je zuvor."""
    w, ui = [], []
    re = V(10, 42.8); sc = V(10, 44.13)
    sp = 1 + 2 * prog(u, sc - 0.3, sc + 0.3)
    off = (u * 260 * sp) % 400
    def bg(c):
        town_bg(c, t)
        for k in range(-2, 6):
            x0 = k * 400 - off
            line(c, [(x0, FLOOR + 150), (x0 + 200, FLOOR + 150)], 14, WHITE, 0.8)
    w.append(bg)
    p = bob(x=560, s=0.62, look=(-1, 0) if u < re else (-1, -0.1), mouth="grin" if u > re else "line", ma=1.2, es=1.2, brow=-0.6, rot=-0.15 * (u > re), arm_l=-1.6, arm_r=1.6)
    if u > re:
        back(p, u, 14 + 10 * sp, 0.6)
    w.append(X(p))
    if u > re:
        ui.append(lambda c: speedlines(c, t, 560, FLOOR - 400, -1, 1.0, 10))
        ui.append(lambda c: rewind(c, 880, 700, 1.2 * pop_in(u, re), 1.0, YEL))
    if u > sc:
        ui.append(lambda c: wobble_text(c, "TURBO!", 300, 760, 110 * pop_in(u, sc), YEL, t, sw=14))
    LAB.append(lambda c: wobble_text(c, "RÜCKWÄRTS-TURBO!", 540, 1730, 85 * eback(prog(u, sc, sc + 0.25)), YEL, t, sw=16) if u > sc else
               wobble_text(c, "LOS!", 540, 1730, 150 * eback(prog(u, re, re + 0.25)), GREEN, t, sw=16) if u > re else None)
    return dict(world=w, ui=ui, cam=dict(z=1.1 + 0.08 * math.sin(t * 2), fx=560, fy=1060, rot=0.015 * math.sin(t * 20) * (u > sc)))


def S11(t, u, d):
    """Bob sieht den Bus und springt mit Lena zur Seite."""
    w, ui = [], []
    si = V(11, 47.08); sp_ = V(11, 49.04); se = V(11, 50.96)
    w.append(lambda c: hill_bg(c, t))
    jump = prog(u, sp_, sp_ + 0.7)
    ang = math.atan(SLOPE)
    bq = prog(u, 0, se + 0.6)
    bxx = lerp(-400, 1500, ei(bq))
    # Lena + Bob
    lx = 820; bx = lerp(980, 860, eo(prog(u, 0, 1.0)))
    yoff = -math.sin(jump * math.pi) * 260 + jump * 250
    pl = lena(x=lx - 60 * jump, y=road_y(lx) + 80 + yoff, s=0.46, mirror=True, look=(-1, 0), mouth="o", ma=1.3, es=1.5, arm_l=-2.2, arm_r=2.2,
              rot=0.6 * math.sin(jump * math.pi))
    p = bob(x=bx - 30 * jump, y=road_y(bx) + 80 + yoff, s=0.5, look=(-1, 0), mirror=False, mouth="o" if u < sp_ else "grin", ma=1.2, es=1.4,
            brow=-0.5, arm_l=-2.0, arm_r=-1.0, rot=0.5 * math.sin(jump * math.pi))
    if u < 1.0:
        back(p, u, 20, 0.5)
    w.append(lambda c: bus(c, bxx, road_y(bxx) + 80, 0.75, ang, t, -bxx / 45))
    w.append(X(pl)); w.append(X(p))
    if si < u < sp_:
        hx, hy = head_pos(p)
        ui.append(lambda c: [line(c, [(hx - 40, hy - 10), (bxx + 300, road_y(bxx) - 80)], 6, YEL, 0.7 * (0.6 + 0.4 * math.sin(t * 12)))])
        ui.append(lambda c: text_out(c, "IM BLICK!", hx, hy - 220, 56 * pop_in(u, si), YEL, sw=8))
    if u > sp_:
        ui.append(lambda c: wobble_text(c, "HOPP!", 700, 1060, 120 * pop_in(u, sp_), WHITE, t, sw=14))
    if u > se:
        ui.append(lambda c: wobble_text(c, "WUUSCH!", 380, 1300, 110 * pop_in(u, se - 0.2), YEL, t, sw=14))
    LAB.append(lambda c: wobble_text(c, "IM LETZTEN MOMENT!", 540, 1730, 95 * eback(prog(u, sp_, sp_ + 0.25)), GREEN, t, sw=16) if u > sp_ else
               wobble_text(c, "ER SIEHT ALLES!", 540, 1730, 110 * eback(prog(u, si, si + 0.25)), YEL, t, sw=16) if u > si else None)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[11] + sp_, 0.15)],
                cam=dict(z=lerp(1.1, 1.0, eio(prog(u, sp_ - 0.2, sp_ + 0.5))), fx=lerp(820, 700, eio(prog(u, sp_ - 0.2, se))), fy=lerp(1100, 1250, eio(prog(u, sp_, se))),
                         rot=0.02 * math.sin(u * 30) * (sp_ < u < sp_ + 0.4)))


def S12(t, u, d):
    """Heuhaufen-Crash, Lena gerettet."""
    w, ui = [], []
    kr = V(12, 52.16); ge = V(12, 54.48)
    w.append(lambda c: town_bg(c, t))
    hit = kr + 0.1
    burst = eback(prog(u, hit, hit + 0.4)) if u > hit else 0
    w.append(lambda c: haystack(c, 860, 1.0, 0.5 * burst * (1 - prog(u, hit + 0.4, hit + 1.2))))
    if u < hit:
        bxx = lerp(-400, 640, ei(prog(u, 0, hit)))
        w.append(lambda c: bus(c, bxx, FLOOR, 0.75, 0.0, t, -bxx / 45))
    else:
        w.append(lambda c: bus(c, 640, FLOOR, 0.75, -0.08 * eback(prog(u, hit, hit + 0.4)), t, 0, crushed=0.4))
        w.append(lambda c: haystack(c, 860, 0.9, 0.2))
    ui.append(lambda c: hay_burst(c, t, ST[12] + hit, 800, FLOOR - 300))
    pl = lena(x=200, s=0.46, look=(1, 0), mouth="o" if u < ge else "grin", ma=1.2, happy=u > ge, arm_l=-2.2 if u > ge else -0.6, arm_r=2.2 if u > ge else 0.6)
    p = bob(x=360, s=0.5, look=(1, 0), mouth="grin" if u > ge else "o", ma=1.2, happy=u > ge, arm_l=-2.4 if u > ge else -0.4, arm_r=2.4 if u > ge else 0.4,
            y=FLOOR - abs(math.sin(t * 8)) * 50 * (u > ge))
    w.append(X(pl)); w.append(X(p))
    if u > hit:
        ui.append(lambda c: wobble_text(c, "KRAWUMM!", 760, 860, 130 * pop_in(u, hit), YEL, t, sw=14))
    if u > ge:
        ui.append(lambda c: hearts_burst(c, t, ST[12] + ge, 280, 1000, 8))
    LAB.append(lambda c: wobble_text(c, "GERETTET!", 540, 1730, 150 * eback(prog(u, ge, ge + 0.25)), GREEN, t, sw=18) if u > ge else
               wobble_text(c, "HEUHAUFEN!", 540, 1730, 130 * eback(prog(u, hit, hit + 0.25)), HAY, t, sw=16) if u > hit else None)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[12] + hit, 0.2)],
                cam=dict(z=1.0 + 0.1 * eio(prog(u, hit - 0.2, hit + 0.3)), fx=lerp(540, 680, eio(prog(u, 0, hit))), fy=1080,
                         rot=0.03 * math.sin(u * 40) * (hit < u < hit + 0.5)))


def S13(t, u, d):
    """Stadt jubelt – alle laufen rückwärts."""
    w, ui = [], []
    ju = V(13, 56.16); pz = V(13, 56.88); tr = V(13, 59.28)
    w.append(lambda c: town_bg(c, t))
    parade = prog(u, pz, d + 2)
    cols = [ALI, TOM, MIA, rgb("43AA8B"), KEV, LENA]
    for k, col in enumerate(cols):
        x0 = 1250 - k * 230
        x = x0 - 600 * parade if u > pz else x0 - 120
        pp = bob(x=x, y=FLOOR + 180 + (k % 2) * 40, s=0.4, body=col, look=(1, -0.2), mouth="grin", ma=1.2, happy=True,
                 bow=col in (MIA, LENA), cap=col == KEV, euro=col == KEV)
        if u > pz:
            back(pp, u + k * 0.3, 12, 0.4)
        else:
            pp["arm_l"] = -2.5; pp["arm_r"] = 2.5; pp["y"] -= abs(math.sin(t * 9 + k)) * 50 * (u > ju)
        w.append(X(pp))
    p = bob(x=540, y=FLOOR - 60 - abs(math.sin(t * 8)) * 60 * (u > ju), s=0.58, look=(0, -0.3), mouth="grin", ma=1.3, happy=True, arm_l=-2.6, arm_r=2.6, blush=0.4)
    w.append(X(p))
    ui.append(lambda c: confetti(c, t, ST[13] + ju))
    if u > pz:
        ui.append(lambda c: rewind(c, 130, 700, 0.9 * pop_in(u, pz), 1.0, YEL))
    if u > tr:
        ui.append(lambda c: (c.save(), c.translate(760, 760), c.rotate(-0.08), rrect(c, -260, -70, 520, 140, 30), fill_out(c, PINK, 8), c.restore()) if pop_in(u, tr) > 0.01 else None)
        ui.append(lambda c: text_out(c, "#RÜCKWÄRTS", 760, 780, 62 * pop_in(u, tr), WHITE, sw=8))
    LAB.append(lambda c: wobble_text(c, "NEUER TREND!", 540, 1730, 130 * eback(prog(u, tr, tr + 0.25)), PINK, t, sw=16) if u > tr else
               wobble_text(c, "HURRA!", 540, 1730, 150 * eback(prog(u, ju, ju + 0.25)), YEL, t, sw=18) if u > ju else None)
    return dict(world=w, ui=ui, cam=dict(z=lerp(1.0, 0.95, prog(u, 0, d)), fx=540, fy=1080))


def S14(t, u, d):
    """Lena küsst Bob auf die Wange."""
    w, ui = [], []
    ku = V(14, 61.04)
    w.append(lambda c: town_bg(c, t))
    lean = eo(prog(u, ku - 0.4, ku)) * (1 - eo(prog(u, ku + 0.5, ku + 0.9)))
    pl = lena(x=lerp(720, 640, lean), s=0.6, mirror=True, look=(-1, 0), mouth="smile", ma=0.9, blush=0.7, rot=-0.18 * lean, arm_l=-0.6, arm_r=0.6,
              happy=lean > 0.5)
    p = bob(x=380, s=0.6, look=(1, 0) if u < ku else (0, -0.2), mouth="smile" if u < ku else "grin", ma=1.1, blush=0.3 + 0.9 * prog(u, ku, ku + 0.4),
            es=1.0 if u < ku else 1.4, happy=u > ku + 0.6)
    w.append(X(p)); w.append(X(pl))
    if u > ku:
        hx, hy = head_pos(p)
        ui.append(lambda c: heart(c, hx + 90, hy + 40, 0.5 * pop_in(u, ku), RED))
        ui.append(lambda c: hearts_burst(c, t, ST[14] + ku, hx, hy, 10))
        ui.append(lambda c: wobble_text(c, "SCHMATZ!", 690, 760, 90 * pop_in(u, ku), PINK, t, sw=12))
    LAB.append(lambda c: wobble_text(c, "KUSS!", 540, 1730, 160 * eback(prog(u, ku, ku + 0.25)), PINK, t, sw=18) if u > ku else None)
    return dict(world=w, ui=ui, cam=dict(z=lerp(1.05, 1.3, eio(prog(u, 0, ku + 0.3))), fx=lerp(540, 470, eio(prog(u, 0, ku))), fy=lerp(1050, 900, eio(prog(u, 0, ku)))))


def S15(t, u, d):
    """Füße laufen wieder vorwärts."""
    w, ui = [], []
    pa = V(15, 62.68); fu = V(15, 63.76); vo = V(15, 64.8)
    w.append(lambda c: town_bg(c, t))
    fwd = u > vo - 0.2
    bx = 420 + (380 * prog(u, vo - 0.2, d + 0.3) if fwd else 0)
    p = bob(x=bx, s=0.6, look=(1, 0) if fwd else (0, 0.6), mouth="o" if u < vo else "grin", ma=1.3, es=1.5 if pa < u < vo else 1.1, happy=u > vo + 0.4,
            brow=0.8 if pa < u < vo else None)
    if fwd:
        walk(p, u, 13, 0.42)
    w.append(X(p))
    if u > fu:
        ui.append(lambda c: [sparkle(c, bx - 60 + 120 * k + 20 * math.sin(t * 9 + k), FLOOR - 40 - 30 * abs(math.sin(t * 7 + k)), 30) for k in range(2)])
    if u > vo - 0.2:
        ui.append(lambda c: arrow(c, bx + 250, 900, 1.4 * pop_in(u, vo - 0.2), 0.0, GREEN))
    if pa < u < vo:
        ui.append(lambda c: text_out(c, "?", bx + 140, 860, 120 * pop_in(u, pa), YEL, sw=12))
    LAB.append(lambda c: wobble_text(c, "VORWÄRTS!", 540, 1730, 150 * eback(prog(u, vo, vo + 0.25)), GREEN, t, sw=18) if u > vo else
               text_out(c, "UND DA…", 540, 1730, 100 * pop_in(u, pa), WHITE, sw=14) if u > pa else None)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[15] + vo, 0.15, (0.8, 1, 0.8))],
                cam=dict(z=lerp(1.2, 1.0, eio(prog(u, fu - 0.3, vo))), fx=lerp(420, 560, eio(prog(u, vo, d))), fy=lerp(1250, 1060, eio(prog(u, fu - 0.3, vo)))))


def mirrored_say(c, x, y, txt, sc, size=64):
    """Sprechblase mit gespiegeltem Text (rückwärts gesprochen)."""
    if sc <= 0.01:
        return
    say(c, x, y, txt, sc, tail=(-0.3, 1), size=size, col=rgb("FFF3B0"), txtcol=rgb("FFF3B0"))
    c.save(); c.translate(x, y + size * 0.3 * sc); c.scale(-sc, sc)
    text_out(c, txt, 0, 0, size, OUT, sw=1)
    c.restore()


def S16(t, u, d):
    """Twist: Bob spricht rückwärts."""
    w, ui = [], []
    aj = V(16, 65.75); sp = V(16, 66.76); an = V(16, 68.4); ol = V(16, 69.2)
    w.append(lambda c: town_bg(c, t))
    pl = lena(x=760, s=0.6, mirror=True, look=(-1, 0), mouth="smile" if u < an else "o", ma=1.0 if u < an else 1.3, es=1.0 if u < an else 1.5,
              blush=0.5, brow=0.8 if u > ol else None)
    p = bob(x=360, s=0.6, look=(1, 0), mouth="grin" if u < an else "o", ma=1.4 if u > an else 1.0, es=1.0 if u < ol + 0.3 else 1.6, blush=0.6,
            arm_r=1.6 if u > an else 0.3, brow=0.9 if u > ol + 0.3 else None)
    w.append(X(p)); w.append(X(pl))
    if u > an:
        ui.append(lambda c: mirrored_say(c, 420, 800, "Hallo, Lena!", pop_in(u, an) * 1.0, 64))
        ui.append(lambda c: rewind(c, 160, 560, 0.8 * pop_in(u, an), 1.0, YEL))
    if u > ol + 0.2:
        ui.append(lambda c: wobble_text(c, "?!", 820, 900, 130 * pop_in(u, ol + 0.2), WHITE, t, sw=14))
    LAB.append(lambda c: wobble_text(c, "ANEL, OLLAH!", 540, 1730, 130 * eback(prog(u, an, an + 0.25)), YEL, t, sw=16) if u > an else
               text_out(c, "ABER JETZT…", 540, 1730, 100 * pop_in(u, aj), WHITE, sw=14))
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[16] + an, 0.2, (1, 1, 0.7))],
                cam=dict(z=lerp(1.0, 1.25, eio(prog(u, sp, an))) - 0.15 * eio(prog(u, ol, ol + 0.5)), fx=lerp(540, 450, eio(prog(u, sp, an))), fy=lerp(1080, 950, eio(prog(u, sp, an)))))


def S17(t, u, d):
    w, ui = [], []
    schreib = V(17, 73.32)
    folge = V(17, 75.12)
    w.append(lambda c: town_bg(c, t))
    kq = prog(u, 0, 0.3)

    def endcard(c):
        c.set_source_rgba(0.04, 0.04, 0.12, 0.75 * kq); c.paint()
        s1 = max(0.001, eback(prog(u, 0.05, 0.35)))
        text_out(c, "Was wäre, wenn du nur noch", 540, 470, 60 * s1, WHITE)
        text_out(c, "RÜCKWÄRTS", 540, 600, 120 * s1, YEL, sw=18)
        text_out(c, "laufen könntest?", 540, 710, 66 * s1, WHITE)
        s2 = max(0.001, eback(prog(u, 0.4, 0.7)))
        p = bob(x=400, y=1170, s=0.5 * s2, look=(1, -0.2), mouth="grin", ma=1.2, happy=True, arm_l=-2.0, arm_r=2.0, blush=0.4)
        back(p, u, 10, 0.35); p["arm_l"] = -2.0; p["arm_r"] = 2.0
        draw_bob(c, p)
        pl = lena(x=700, y=1170, s=0.5 * s2, mirror=True, look=(-1, -0.2), mouth="grin", ma=1.0, happy=True, arm_l=-2.0, arm_r=2.0, blush=0.7)
        draw_bob(c, pl)
        rewind(c, 470, 880, 0.8 * s2, 1.0, YEL)
        s3 = max(0.001, eback(prog(u, schreib, schreib + 0.3)))
        text_out(c, "Schreib's in die Kommentare!", 540, 1290, 56 * s3, YEL)
        s4 = max(0.001, eback(prog(u, folge, folge + 0.3)))
        pul = 1 + 0.06 * math.sin(max(0, u - folge - 0.3) * 8)
        c.save(); c.translate(540, 1440); c.scale(s4 * pul, s4 * pul)
        rrect(c, -330, -75, 660, 150, 75); fill_out(c, RED, 8)
        c.restore()
        text_out(c, "+ Folge Bob", 540, 1465, 72 * s4 * pul, WHITE, sw=10)
    return dict(world=w, ui=ui, cam=dict(z=1.0), post=[endcard])


FNS = [S0, S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16, S17]
IMPACTS += [(VA(0, 2.24), 0.3), (VA(1, 7.0), 0.6), (VA(3, 15.5), 0.5), (VA(4, 19.9), 0.6), (VA(5, 24.1), 0.4),
            (VA(9, 41.48), 0.3), (VA(11, 49.04), 0.4), (VA(12, 52.26), 0.7), (VA(13, 56.16), 0.3), (VA(15, 64.8), 0.3), (VA(16, 68.4), 0.4)]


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
        os.makedirs("stills32", exist_ok=True)
        for ts in sys.argv[2:]:
            render_png(float(ts), f"stills32/f_{float(ts):05.2f}.png")
    elif sys.argv[1] == "st":
        print(ST, DUR)
    else:
        render_range(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
