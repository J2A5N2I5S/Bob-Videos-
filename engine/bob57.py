#!/usr/bin/env python3
"""Was wäre, wenn Bob in einem Videospiel aufwacht – und nur noch 3 Leben hat? (>60 s)

Neu: Pixel-Welt, die sich Kachel für Kachel aufbaut, Herz-Anzeige (HUD) mit zerplatzenden Pixel-Herzen, Münzzähler,
Fragezeichen-Block mit Münzregen, Stachelfass rollt den Stufen-Hügel herunter, Level 2: Lava-See mit Trittsteinen,
bröckelnder Stein + Respawn-Blinken, Pixel-Frosch „Quaxel“ mit Sprechblase, geheimes grünes Rohr + Rutsch-Tunnel,
Burg-Thronsaal mit Fackeln, Kevin als Endgegner mit goldenem Controller, Feuerbälle, PAUSE-Bildschirm mit eingefrorenem
Kevin, Speicher-Menü mit Ladebalken + Fanfare, Weißblende ins Kinderzimmer (Konsole auf dem Nachttisch),
Twist: drei Pixel-Herzen schweben über Bobs Kopf – „LEVEL 2“."""
import sys, os, math, random, subprocess
import cairo
import bob as B
from bob import (W, H, FPS, FLOOR, rgb, clamp, lerp, prog, eo, ei, eio, eback, bob, walk, draw_bob,
                 sparkle, heart, text_out, rrect, fill_out, line, background, head_pos, hearts_burst,
                 star, coin, OUT, WHITE, YEL, GOLD, GOLD2, GREEN, GREY, RED, BLUE, PINK, TEAR, SKIN, FONT)
from bob12 import vignette
from bob13 import flash
from bob14 import say, pop_in, wobble_text
from bob25 import lerp_c
from bob35 import puff, room, WOOD, WOOD2
from bob35 import sky as sky35
from bob41 import speed_lines
from bob44 import glow
from bob21 import bed, blanket
from bob30 import throne

try:
    from vo57_segments import SEGS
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


KEV = rgb("5DBB63")
GY = 1700          # Boden der Pixel-Level (Welt)
PX = 90            # Blockgröße
GRASS = rgb("4CD964"); DIRT = rgb("B8733A"); DIRT2 = rgb("8F5427")
QY = rgb("FFC93C"); QY2 = rgb("D99A1E"); USED = rgb("9C6B3E")
LAVA = rgb("FF5A1F"); LAVA2 = rgb("FFB21F"); ROCK = rgb("8C8CA6"); ROCK2 = rgb("5E5E78")
PIPE = rgb("2FBF4F"); PIPE2 = rgb("1F8A36")
FROG = rgb("7ED957"); FROG2 = rgb("4FA83A")
CAST = rgb("3B3358"); CAST2 = rgb("2B2544"); CARPET = rgb("B0213F")
FIRE = rgb("FF7A1A"); FIRE2 = rgb("FFE14D")
PIXC = [rgb("FF5E7E"), rgb("5CC8FF"), rgb("FFE14D"), rgb("7ED957"), rgb("B07CFF")]

CAM = dict(z=0.8, fx=540, fy=1150)


def kevin(**kw):
    d = dict(body=KEV, cap=True, euro=True); d.update(kw); return bob(**d)


# ------------------------------------------------------------------ Requisiten
def pix_sky(c, t, top=rgb("5CC8FF"), bot=rgb("C9F0FF"), off=0.0, hills=True, hill_col=rgb("3FB86B")):
    g = cairo.LinearGradient(0, -200, 0, GY)
    g.add_color_stop_rgb(0, *top); g.add_color_stop_rgb(1, *bot)
    c.rectangle(-900, -900, W + 1800, GY + 900); c.set_source(g); c.fill()
    for k in range(6):
        cx = (k * 420 - off * 0.2 + t * 18) % 2400 - 700; cy = 120 + (k % 3) * 170
        for dx, dy, w_, h_ in ((0, 0, 240, 60), (50, -50, 130, 50), (-40, 40, 320, 50)):
            c.rectangle(cx + dx, cy + dy, w_, h_); c.set_source_rgb(1, 1, 1); c.fill()
    if hills:
        for k in range(-3, 8):
            hx = k * 420 - (off * 0.5) % 420
            for j in range(4):
                c.rectangle(hx + j * 45, GY - (j + 1) * 70, 340 - j * 90, (j + 1) * 70)
                c.set_source_rgb(*lerp_c(hill_col, rgb("2E8B57"), j * 0.12)); c.fill()


def ground(c, off=0.0, gy=GY, x0=-900, x1=W + 900, top=GRASS, dirt=DIRT, rows=9):
    c.rectangle(x0, gy, x1 - x0, rows * PX); c.set_source_rgb(*dirt); c.fill()
    x = math.floor((x0 + off) / PX) * PX - off
    c.set_source_rgb(*DIRT2); c.set_line_width(4)
    while x < x1:
        for j in range(rows):
            c.rectangle(x, gy + j * PX, PX, PX)
        x += PX
    c.stroke()
    if top:
        c.rectangle(x0, gy, x1 - x0, 32); c.set_source_rgb(*top); c.fill()
        line(c, [(x0, gy + 32), (x1, gy + 32)], 4, rgb("2E8B57"))
    line(c, [(x0, gy), (x1, gy)], 6)


def qblock(c, x, y, s=1.0, used=False, t=0.0):
    c.save(); c.translate(x, y); c.scale(s, s)
    rrect(c, -60, -60, 120, 120, 10); fill_out(c, USED if used else QY, 7)
    for dx, dy in ((-44, -44), (44, -44), (-44, 44), (44, 44)):
        c.new_path(); c.arc(dx, dy, 6, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
    if not used:
        text_out(c, "?", 0, 30 + 3 * math.sin(t * 6), 90, WHITE, sw=10)
    c.restore()


def brick_row(c, x, y, n, used=None):
    for k in range(n):
        rrect(c, x + k * 120 - 60, y - 60, 120, 120, 4); fill_out(c, rgb("C8553D"), 6)
        line(c, [(x + k * 120 - 60, y), (x + k * 120 + 60, y)], 4)
        line(c, [(x + k * 120, y - 60), (x + k * 120, y)], 4)


def pixel_heart(c, x, y, size, col=RED, a=1.0, brk=0.0, empty=False):
    grid = (".XX.XX.", "XXXXXXX", "XXXXXXX", ".XXXXX.", "..XXX..", "...X...")
    cs = size / 7.0
    r = random.Random(int(x * 7 + y))
    for j, row in enumerate(grid):
        for i, ch in enumerate(row):
            if ch != "X":
                continue
            px = x + (i - 3.5) * cs; py = y + (j - 3) * cs
            aa = a
            if brk > 0:
                vx = r.uniform(-1, 1) * 260; vy = r.uniform(-1.2, 0.3) * 260
                px += vx * brk; py += vy * brk + 500 * brk * brk; aa = a * (1 - brk)
            if aa <= 0.01:
                continue
            c.rectangle(px, py, cs + 0.5, cs + 0.5)
            if empty:
                c.set_source_rgba(*rgb("3A3A55"), aa * 0.8)
            else:
                cc = col if not (i == 1 and j == 1) else WHITE
                c.set_source_rgba(*cc, aa)
            c.fill()
    # Rahmen
    if brk < 0.05 and not empty:
        pass


def lives_at(t):
    if t < FA(4, 0.55):
        return 3
    if t < FA(6, 0.62):
        return 2
    return 1


COIN_T0 = None


def coins_at(t):
    hit = FA(3, 0.32)
    if t < hit:
        return 0
    return min(12, int((t - hit) / 0.18) + 1)


def hud(c, t, appear=1.0, blink=False, coins=True):
    """Bildschirm-Anzeige oben: Herzen links, Münzen rechts."""
    n = lives_at(t)
    for k in range(3):
        a_ = clamp(appear * 3 - k)
        if a_ <= 0.01:
            continue
        s_ = eback(a_)
        x = 110 + k * 120; y = 195
        if k < n:
            al = 1.0
            if blink and n == 1:
                al = 0.45 + 0.55 * (0.5 + 0.5 * math.sin(t * 10))
            pixel_heart(c, x, y, 100 * s_, RED, al)
        else:
            pixel_heart(c, x, y, 100, empty=True)
            # Zerplatzen
            for bt, idx in ((FA(4, 0.55), 2), (FA(6, 0.62), 1)):
                if idx == k and 0 <= t - bt < 0.9:
                    pixel_heart(c, x, y, 100, RED, 1.0, brk=prog(t, bt, bt + 0.9))
    if coins and t > FA(3, 0.2):
        n_c = coins_at(t)
        coin(c, 830, 195, 40, t * 3)
        text_out(c, f"x {n_c}", 940, 223, 64, YEL, sw=10)


def spike_barrel(c, x, y, r, ang):
    c.save(); c.translate(x, y); c.rotate(ang)
    for k in range(12):
        a = k / 12 * 2 * math.pi
        c.new_path()
        c.move_to(math.cos(a - 0.18) * r * 0.95, math.sin(a - 0.18) * r * 0.95)
        c.line_to(math.cos(a) * r * 1.35, math.sin(a) * r * 1.35)
        c.line_to(math.cos(a + 0.18) * r * 0.95, math.sin(a + 0.18) * r * 0.95)
        c.close_path(); fill_out(c, rgb("C9CCD9"), 5)
    c.new_path(); c.arc(0, 0, r, 0, 2 * math.pi); fill_out(c, rgb("8B5A3C"), 8)
    for k in (-0.5, 0.5):
        line(c, [(-r * 0.9, k * r * 0.9), (r * 0.9, k * r * 0.9)], 10, rgb("5A3A22"))
    c.new_path(); c.arc(0, 0, r * 0.25, 0, 2 * math.pi); fill_out(c, GREY, 5)
    c.restore()


def stair_hill(c, x, base, steps=5, sw=130, sh=90):
    """Stufen-Hügel nach links abfallend, höchste Stufe rechts."""
    for j in range(steps):
        xx = x + j * sw
        hh = (j + 1) * sh
        c.rectangle(xx, base - hh, sw + (steps - j) * 0 + 1200 * (j == steps - 1), hh); c.set_source_rgb(*DIRT); c.fill()
        c.rectangle(xx, base - hh, sw if j < steps - 1 else 1400, 26); c.set_source_rgb(*GRASS); c.fill()
        line(c, [(xx, base - hh), (xx + (sw if j < steps - 1 else 1400), base - hh)], 6)
        line(c, [(xx, base - hh), (xx, base - j * sh)], 6)


def hill_y(x, x0=520, base=GY, steps=5, sw=130, sh=90):
    j = int((x - x0) // sw)
    if j < 0:
        return base
    j = min(j, steps - 1)
    return base - (j + 1) * sh


def lava(c, t, y, x0=-900, x1=W + 900):
    g = cairo.LinearGradient(0, y, 0, y + 900)
    g.add_color_stop_rgb(0, *LAVA2); g.add_color_stop_rgb(0.25, *LAVA); g.add_color_stop_rgb(1, *rgb("A8200A"))
    c.new_path(); c.move_to(x0, y + 900)
    for k in range(0, int(x1 - x0) + 40, 40):
        c.line_to(x0 + k, y + 10 * math.sin(t * 3 + k * 0.02))
    c.line_to(x1, y + 900); c.close_path(); c.set_source(g); c.fill()
    r = random.Random(4)
    for k in range(14):
        bx = r.uniform(-100, 1200); ph = (t * 0.6 + r.random()) % 1
        rr = 14 + 22 * ph
        c.new_path(); c.arc(bx, y + 40 - 10 * ph, rr, math.pi, 2 * math.pi)
        c.set_source_rgba(*LAVA2, 1 - ph); c.fill()


def stone(c, x, y, w=200, crack=0.0, t=0.0):
    sh = 6 * math.sin(t * 50) * (0 < crack < 1)
    rrect(c, x - w / 2 + sh, y, w, 80, 12); fill_out(c, ROCK, 7)
    line(c, [(x - w / 2 + 20 + sh, y + 20), (x + w / 2 - 20 + sh, y + 20)], 4, ROCK2)
    if crack > 0:
        line(c, [(x + sh, y), (x - 20 + sh, y + 30), (x + 15 + sh, y + 50), (x - 10 + sh, y + 80)], 6)


def broken_stone(c, x, y, k, w=200):
    for sg in (-1, 1):
        c.save(); c.translate(x + sg * (w / 4 + 80 * k), y + 900 * k * k); c.rotate(sg * k * 2)
        rrect(c, -w / 4, 0, w / 2, 80, 10); fill_out(c, ROCK, 7)
        c.restore()


def pipe(c, x, y, h=500, w=230):
    rrect(c, x - w / 2 + 20, y + 70, w - 40, h, 6); fill_out(c, PIPE, 8)
    line(c, [(x - w / 2 + 55, y + 90), (x - w / 2 + 55, y + h)], 16, rgb("8FF0A4"), 0.8)
    rrect(c, x - w / 2, y, w, 90, 10); fill_out(c, PIPE, 8)
    line(c, [(x - w / 2 + 30, y + 18), (x - w / 2 + 30, y + 72)], 14, rgb("8FF0A4"), 0.8)
    c.new_path(); c.save(); c.translate(x, y + 8); c.scale(w / 2 - 22, 12); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore()
    c.set_source_rgb(*rgb("0E3B18")); c.fill()


def frog(c, x, y, s, t, look=(0, 0), mouth="smile", blink=1.0, hop=0.0, mirror=False, talk=0.0):
    """Pixel-Frosch Quaxel; (x, y) = Fußpunkt."""
    c.save(); c.translate(x, y); c.scale(s * (-1 if mirror else 1), s * (1 + 0.12 * hop))
    for sg in (-1, 1):
        rrect(c, sg * 90 - 45, -40, 90, 40, 18); fill_out(c, FROG2, 6)
    rrect(c, -120, -190, 240, 160, 50); fill_out(c, FROG, 7)
    rrect(c, -70, -120, 140, 80, 30); c.set_source_rgb(*rgb("C9F59E")); c.fill()
    for sg in (-1, 1):
        c.new_path(); c.arc(sg * 62, -200, 46, 0, 2 * math.pi); fill_out(c, FROG, 7)
        c.new_path(); c.arc(sg * 62, -200, 30, 0, 2 * math.pi); fill_out(c, WHITE, 4)
        if blink > 0.3:
            c.rectangle(sg * 62 - 9 + look[0] * 10, -212 + look[1] * 8, 18, 22 * blink); c.set_source_rgb(*OUT); c.fill()
        else:
            line(c, [(sg * 62 - 20, -200), (sg * 62 + 20, -200)], 6)
    if mouth == "o" or talk > 0:
        op = 18 if mouth == "o" else 10 + 10 * abs(math.sin(t * 16)) * talk
        rrect(c, -30, -150, 60, op, 8); fill_out(c, rgb("8A1F2E"), 5)
    else:
        c.new_path(); c.arc(0, -165, 50, 0.3, math.pi - 0.3); c.set_source_rgb(*OUT); c.set_line_width(7); c.stroke()
    for sg in (-1, 1):
        c.new_path(); c.arc(sg * 80, -135, 14, 0, 2 * math.pi); c.set_source_rgba(*PINK, 0.6); c.fill()
    c.restore()


def controller(c, x, y, s, rot=0.0, col=GOLD, glow_a=0.0, press=None, t=0.0):
    if glow_a > 0:
        glow(c, x, y, 260 * s, (1, 0.85, 0.3), glow_a)
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    for sg in (-1, 1):
        c.new_path(); c.arc(sg * 110, 40, 75, 0, 2 * math.pi); fill_out(c, col, 8)
    rrect(c, -170, -80, 340, 160, 70); fill_out(c, col, 8)
    for sg in (-1, 1):
        c.new_path(); c.arc(sg * 110, 40, 67, 0, 2 * math.pi); c.set_source_rgb(*col); c.fill()
    rrect(c, -150, -18, 80, 30, 6); c.set_source_rgb(*OUT); c.fill()
    rrect(c, -125, -43, 30, 80, 6); c.set_source_rgb(*OUT); c.fill()
    for (bx, by, bc, nm) in ((95, -30, RED, "A"), (140, 5, BLUE, "B")):
        pr = 1.0 - 0.25 * (press == nm)
        c.new_path(); c.arc(bx, by, 24 * pr, 0, 2 * math.pi); fill_out(c, bc, 5)
    for k, nm in ((-1, "SEL"), (1, "START")):
        pr = 1.0 - 0.3 * (press == nm)
        rrect(c, k * 30 - 18, -48, 36 * pr, 16, 8); c.set_source_rgb(*OUT); c.fill()
    c.restore()


def fireball(c, x, y, r, t, dirx=-1):
    for k in range(5):
        tx = x - dirx * (k + 1) * r * 0.55; ty = y + 8 * math.sin(t * 20 + k)
        c.new_path(); c.arc(tx, ty, r * (0.8 - k * 0.14), 0, 2 * math.pi); c.set_source_rgba(*FIRE, 0.75 - k * 0.13); c.fill()
    c.new_path(); c.arc(x, y, r, 0, 2 * math.pi); fill_out(c, FIRE, 6)
    c.new_path(); c.arc(x + dirx * r * 0.15, y - r * 0.1, r * 0.55, 0, 2 * math.pi); c.set_source_rgb(*FIRE2); c.fill()


def torch(c, x, y, t, k=0):
    rrect(c, x - 14, y, 28, 110, 6); fill_out(c, WOOD2, 5)
    fl = 1 + 0.15 * math.sin(t * 17 + k)
    glow(c, x, y - 20, 220, (1, 0.6, 0.2), 0.35)
    c.new_path(); c.move_to(x - 30 * fl, y); c.curve_to(x - 34, y - 60 * fl, x, y - 90 * fl, x + 4 * math.sin(t * 9 + k), y - 110 * fl)
    c.curve_to(x + 10, y - 80 * fl, x + 34, y - 50, x + 30 * fl, y); c.close_path(); fill_out(c, FIRE, 5)
    c.new_path(); c.arc(x, y - 30, 16 * fl, 0, 2 * math.pi); c.set_source_rgb(*FIRE2); c.fill()


def castle_room(c, t, dim=0.0):
    c.rectangle(-900, -900, W + 1800, GY + 900); c.set_source_rgb(*lerp_c(CAST, rgb("15152a"), dim)); c.fill()
    c.set_source_rgb(*CAST2); c.set_line_width(5)
    for j in range(-8, 22):
        yy = j * 100
        c.move_to(-900, yy); c.line_to(W + 900, yy)
        for k in range(-10, 22):
            xx = k * 180 + (90 if j % 2 else 0)
            c.move_to(xx, yy); c.line_to(xx, yy + 100)
    c.stroke()
    for bx in (170, 910):
        c.new_path(); c.move_to(bx - 90, 200); c.line_to(bx + 90, 200); c.line_to(bx + 90, 700); c.line_to(bx, 640); c.line_to(bx - 90, 700); c.close_path()
        fill_out(c, rgb("6A1B9A"), 7)
        star(c, bx, 380, 50, 0, GOLD)
    for k, tx in enumerate((330, 750)):
        torch(c, tx, 820, t, k)
    c.rectangle(-900, GY, W + 1800, 1200); c.set_source_rgb(*rgb("2A2238")); c.fill()
    line(c, [(-900, GY), (W + 900, GY)], 6)
    c.new_path(); c.move_to(400, GY); c.line_to(680, GY); c.line_to(820, GY + 900); c.line_to(260, GY + 900); c.close_path()
    c.set_source_rgb(*CARPET); c.fill()


def glitch(c, t, a=1.0):
    if a <= 0.01:
        return
    r = random.Random(int(t * 24))
    for k in range(9):
        y = r.uniform(0, H); h = r.uniform(8, 60)
        c.rectangle(0, y, W, h); c.set_source_rgba(*r.choice(PIXC), 0.35 * a); c.fill()
    c.rectangle(r.uniform(-40, 40), r.uniform(0, H), W, 6); c.set_source_rgba(1, 1, 1, 0.6 * a); c.fill()


def pixel_mask(c, k, seed=5, col=(0.06, 0.06, 0.14)):
    """deckt das Bild mit Kacheln ab; k=0 alles verdeckt, k=1 frei."""
    if k >= 1:
        return
    r = random.Random(seed)
    cs = 120
    for j in range(H // cs + 1):
        for i in range(W // cs + 1):
            if r.random() > k:
                c.rectangle(i * cs, j * cs, cs + 1, cs + 1); c.set_source_rgb(*col); c.fill()


def pixel_burst(c, t, t0, x, y, n=16, seed=3, dur=1.0, spread=320):
    d = t - t0
    if d < 0 or d > dur:
        return
    r = random.Random(seed); q = d / dur
    for k in range(n):
        a = r.uniform(0, 2 * math.pi); v = r.uniform(0.4, 1) * spread
        px = x + math.cos(a) * v * eo(q); py = y + math.sin(a) * v * eo(q) + 200 * q * q
        sz = r.uniform(14, 30) * (1 - q * 0.5)
        c.rectangle(px - sz / 2, py - sz / 2, sz, sz); c.set_source_rgba(*PIXC[k % 5], 1 - q); c.fill()


def banner(c, txt, y, k, col=YEL, size=140, sub=None):
    if k <= 0.01:
        return
    x = lerp(-700, 540, eback(k)) if k < 1 else 540
    rrect(c, x - 430, y - 120, 860, 200 + (70 if sub else 0), 30); fill_out(c, rgb("1B1B3A"), 10)
    text_out(c, txt, x, y + 30, size, col, sw=14)
    if sub:
        text_out(c, sub, x, y + 120, 70, WHITE, sw=10)


# ------------------------------------------------------------------ Bild-Helfer
CAPTIONS_RAW = [
    "Was wäre, wenn du im *Videospiel* aufwachst – mit nur *3* *Leben?*",
    "Alles um Bob herum ist aus *bunten* *Pixeln!*",
    "*Drei* *Herzen* – Level 1 – *Start!*",
    "*Fragezeichen-Block* – und es regnet *Münzen!*",
    "*Stachelfass!* *AUTSCH* – nur noch *2* *Herzen!*",
    "*Level* *2:* über den *Lava-See* hüpfen!",
    "Der Stein *bröckelt* – *Herz* *Nr.* *2* ist weg!",
    "Nur noch *ein* *einziges* *Leben* …",
    "Ein *Pixel-Frosch* kennt eine *Abkürzung!*",
    "Durchs *geheime* *Rohr* – direkt zur *Burg!*",
    "Endgegner *KEVIN* – mit *goldenem* *Controller!*",
    "Kevin drückt Knöpfe – *Feuerbälle!*",
    "Bob schnappt den Controller: *PAUSE!*",
    "*Speichern* … *Fanfare* … alles wird *weiß!*",
    "Bob wacht auf: *alles* *nur* *ein* *Traum?*",
    "Doch über ihm schweben *drei* *Herzen!*",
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


def level1(c, t, off=0.0, blocks=True, used=False, bump=0.0):
    pix_sky(c, t, off=off)
    ground(c, off)
    if blocks:
        brick_row(c, 300 - off, GY - 560, 2)
        qblock(c, 540 - off, GY - 560 - 40 * bump, 1.0, used, t)
        brick_row(c, 660 - off, GY - 560, 2)


# ------------------------------------------------------------------ Szenen
def S0(t, u, d):
    """Hook: Glitch, Pixel-Welt, Bob erschrickt, drei Herzen ploppen in die Anzeige."""
    w, ui = [], []
    sc_t = F(0, 0.45); h_t = F(0, 0.62)
    w.append(lambda c: level1(c, t))
    sc = u > sc_t
    p = bob(x=540, y=GY, s=0.55, mouth="o" if sc else "smile", es=1.5 if sc else 1.0, brow_up=35 * sc, t=t,
            look=(-0.7, -0.8) if u > h_t else (0, 0), arm_l=-2.5 if sc else -0.2, arm_r=2.5 if sc else 0.2)
    p["y"] -= 90 * eback(prog(u, sc_t, sc_t + 0.2)) * (1 - prog(u, sc_t + 0.2, sc_t + 0.5))
    w.append(lambda c: draw_bob(c, p))
    if u > h_t:
        for k in range(3):
            POST.append(lambda c, k=k: pixel_burst(c, t, ST[0] + h_t + k * 0.2, 110 + k * 120, 195, 10, k, 0.6, 160))
        SCR.append(lambda c: WT(c, "3 LEBEN?!", 540, 760, 150 * pop_in(u, h_t, 0.15), RED, t, sw=18))
        IMPACTS.append((FA(0, 0.62), 0.5))
    else:
        SCR.append(lambda c: WT(c, "WO BIN ICH?!", 540, 760, 120 * pop_in(u, 0.1, 0.15), WHITE, t, sw=16))
    POST.append(lambda c: hud(c, t, prog(u, h_t, h_t + 0.6)))
    POST.append(lambda c: glitch(c, t, 1 - prog(u, 0, 0.5)))
    label(u, t, sc_t, "WAS WÄRE, WENN…", "DU IM VIDEOSPIEL AUFWACHST?!", rgb("5CC8FF"), b_size=90)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.74, 0.86, eio(prog(u, 0, d))), fx=540, fy=lerp(1150, 1250, eio(prog(u, 0, d))),
                                       rot=0.02 * math.sin(t * 30) * (sc_t < u < sc_t + 0.5)))


def S1(t, u, d):
    """Bob liegt, Welt baut sich aus Pixel-Kacheln auf, er öffnet die Augen und springt auf."""
    w, ui = [], []
    eye_t = F(1, 0.15); up_t = F(1, 0.62)
    w.append(lambda c: level1(c, t, off=200, blocks=False))
    if u < up_t:
        p = bob(x=540, y=GY - 95, s=0.5, rot=-math.pi / 2, center=True, mouth="line" if u < eye_t else "o",
                blink=0.1 if u < eye_t else 1.0, es=1.0 + 0.4 * (u > eye_t + 0.6), t=t, look=(0, -0.6), arm_l=-0.3, arm_r=0.3)
    else:
        p = bob(x=540, y=GY, s=0.5, mouth="o", es=1.4, brow_up=30, t=t, look=(lerp(-1, 1, 0.5 + 0.5 * math.sin(t * 3)), -0.3),
                arm_l=-2.4, arm_r=2.4)
        p["y"] -= 160 * math.sin(math.pi * clamp(prog(u, up_t, up_t + 0.5)))
        ui.append(lambda c: puff(c, t, ST[1] + up_t, 540, GY, 6, WHITE, 0.5, 120))
    w.append(lambda c: draw_bob(c, p))
    if u < eye_t:
        SCR.append(lambda c: WT(c, "Z z z …", 540, 1150, 80 * pop_in(u, 0.05), WHITE, t, sw=12))
    if u > up_t:
        SCR.append(lambda c: WT(c, "PIXEL?!", 540, 760, 160 * pop_in(u, up_t, 0.15), rgb("5CC8FF"), t, sw=18))
        for k in range(4):
            ui.append(lambda c, k=k: pixel_burst(c, t, ST[1] + up_t + k * 0.25, 540 + (k - 1.5) * 200, 1100, 12, k + 3, 0.9))
    POST.append(lambda c: pixel_mask(c, eio(prog(u, 0.0, up_t + 0.2)), 7))
    POST.append(lambda c: hud(c, t))
    label(u, t, up_t, "BOB WACHT AUF…", "ALLES AUS PIXELN!", rgb("5CC8FF"))
    return dict(world=w, ui=ui, cam=dict(z=lerp(1.0, 0.85, eio(prog(u, 0, up_t + 0.4))), fx=540, fy=lerp(1500, 1250, eio(prog(u, 0, up_t + 0.4)))))


def S2(t, u, d):
    """Drei Herzen leuchten über Bobs Kopf, Banner LEVEL 1 – START!"""
    w, ui = [], []
    h_t = F(2, 0.1); go_t = F(2, 0.62)
    w.append(lambda c: level1(c, t, off=200 + 120 * prog(u, go_t, d), blocks=False))
    hap = u > go_t
    p = bob(x=540, y=GY, s=0.5, mouth="grin" if hap else "o", happy=hap, es=1.2, t=t, look=(0, -1) if not hap else (0, 0),
            arm_l=-2.6 if hap else -0.3, arm_r=2.6 if hap else 0.3)
    if hap:
        p["y"] -= 110 * abs(math.sin((u - go_t) * 6))
    w.append(lambda c: draw_bob(c, p))
    hx, hy = head_pos(p)
    for k in range(3):
        kq = pop_in(u, h_t + k * 0.35, 0.25)
        if kq > 0.01:
            ui.append(lambda c, k=k, kq=kq: (glow(c, hx + (k - 1) * 130, hy - 250, 120, (1, 0.3, 0.4), 0.5 * kq),
                                              pixel_heart(c, hx + (k - 1) * 130, hy - 250 + 10 * math.sin(t * 4 + k), 110 * kq, RED)))
    if hap:
        POST.append(lambda c: banner(c, "LEVEL 1", 860, prog(u, go_t, go_t + 0.4), YEL, 150, "– START! –"))
        for k in range(3):
            ui.append(lambda c, k=k: pixel_burst(c, t, ST[2] + go_t + k * 0.3, 540 + (k - 1) * 300, 900, 14, k + 9, 1.0, 400))
        IMPACTS.append((FA(2, 0.62), 0.4))
    POST.append(lambda c: hud(c, t))
    label(u, t, go_t, "DREI HERZEN…", "LOS GEHT'S!", YEL)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[2] + go_t, 0.15, (1, 1, 0.8))],
                cam=dict(z=0.82, fx=540, fy=1250))


def S3(t, u, d):
    """Sprung gegen den Fragezeichen-Block, Münzregen, Bob lacht."""
    w, ui = [], []
    j0 = F(3, 0.12); hit = F(3, 0.32)
    jq = prog(u, j0, j0 + 0.8)
    bump = math.sin(math.pi * clamp(prog(u, hit, hit + 0.25)))
    w.append(lambda c: level1(c, t, blocks=True, used=u > hit, bump=bump))
    lau = u > hit + 0.3
    p = bob(x=540, y=GY, s=0.5, mouth="grin" if u > hit else "smile", happy=lau, t=t, look=(0, -0.8) if u < hit else (0, 0),
            arm_l=-0.3 if u < j0 else -2.8, arm_r=0.3 if u < j0 else 2.2 if u < hit + 0.5 else 2.8,
            sy=1 + 0.04 * math.sin(t * 30) * lau)
    p["y"] -= 190 * math.sin(math.pi * jq)
    w.append(lambda c: draw_bob(c, p))
    if u > hit:
        r = random.Random(12)
        for k in range(12):
            st_ = hit + k * 0.18
            q = u - st_
            if q < 0:
                continue
            vx = r.uniform(-260, 260); x = 540 + vx * q
            y = GY - 640 - 600 * q + 900 * q * q
            if y > GY - 60:
                continue
            ui.append(lambda c, x=x, y=y, k=k: coin(c, x, y, 38, t * 8 + k))
        for k in range(3):
            tk = hit + k * 0.6
            if u > tk:
                SCR.append(lambda c, k=k, tk=tk: WT(c, "PLING!", [760, 300, 780][k], [720, 820, 900][k], 90 * pop_in(u, tk, 0.12), GOLD, t + k, sw=14))
        ui.append(lambda c: sparkle(c, 540, GY - 640, 40 * eback(prog(u, hit, hit + 0.3)), 1 - prog(u, hit + 0.3, hit + 0.8)))
    if lau:
        SCR.append(lambda c: WT(c, "HAHA!", 850, 1150, 100 * pop_in(u, hit + 0.3), WHITE, t, sw=14))
    POST.append(lambda c: hud(c, t))
    label(u, t, hit, "BOB SPRINGT…", "MÜNZREGEN!", GOLD)
    return dict(world=w, ui=ui, cam=dict(z=0.82, fx=540, fy=1180))


def S4(t, u, d):
    """Stachelfass rollt die Stufen herunter, trifft Bob – AUTSCH, Herz zerplatzt."""
    w, ui = [], []
    see_t = F(4, 0.15); hit = F(4, 0.55)
    w.append(lambda c: (pix_sky(c, t, off=400), ground(c, 400), stair_hill(c, 620, GY)))
    # Fass: von rechts oben (x=1300) die Stufen hinab bis Bob (x=330)
    bq = prog(u, 0.0, hit)
    bx = lerp(1350, 380, bq)
    by = hill_y(bx, 620) - 95 - 40 * abs(math.sin(bx / 130 * math.pi))
    if u > hit:
        q = u - hit
        bx = 380 - 700 * q; by = GY - 95 - 200 * math.sin(min(1, q * 2) * math.pi)
    w.append(lambda c: spike_barrel(c, bx, by, 85, -bx / 85))
    shocked = u > see_t
    if u < hit:
        p = bob(x=300, y=GY, s=0.5, mouth="o" if shocked else "smile", es=1.0 + 0.5 * shocked, brow_up=30 * shocked, t=t,
                look=(1, -0.3), arm_l=-2.4 if shocked else -0.3, arm_r=2.4 if shocked else 0.3)
        if shocked:
            p["sx"] = 1 + 0.04 * math.sin(t * 40)
    else:
        fq = eo(prog(u, hit, hit + 0.5))
        p = bob(x=lerp(300, 150, fq), y=GY - 60 * math.sin(math.pi * fq), s=0.5, mouth="o", es=0.7, stars=1.0 * (u > hit + 0.5), t=t,
                rot=lerp(0, -0.5, fq) * (1 - prog(u, hit + 0.8, hit + 1.2)), arm_l=-2.0, arm_r=2.0, brow=0.6)
    w.append(lambda c: draw_bob(c, p))
    if u > hit:
        SCR.append(lambda c: WT(c, "AUTSCH!", 540, 760, 180 * pop_in(u, hit, 0.12), RED, t, sw=20))
        IMPACTS.append((FA(4, 0.55), 0.9))
        ui.append(lambda c: (star(c, 330, GY - 260, 70 * (1 - prog(u, hit, hit + 0.5)), t, YEL)))
        if u > hit + 0.9:
            SCR.append(lambda c: WT(c, "NUR NOCH 2!", 540, 1080, 110 * pop_in(u, hit + 0.9, 0.15), WHITE, t, sw=16))
    elif shocked:
        SCR.append(lambda c: WT(c, "OH NEIN!", 540, 760, 120 * pop_in(u, see_t, 0.15), WHITE, t, sw=16))
    POST.append(lambda c: hud(c, t))
    label(u, t, hit, "DOCH DANN…", "EIN HERZ IST WEG!", RED)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[4] + hit, 0.18, (1, 0.3, 0.3))],
                cam=dict(z=0.8, fx=lerp(700, 520, prog(u, 0, hit)), fy=1150))


STONES = [(130, GY + 10), (390, GY + 10), (650, GY + 10), (910, GY + 10)]


def lava_level(c, t, dark=0.0):
    pix_sky(c, t, top=lerp_c(rgb("5A1A3A"), rgb("1A0A1A"), dark), bot=lerp_c(rgb("FF8A4A"), rgb("5A2A2A"), dark), hills=True,
            hill_col=rgb("4A2A3A"))
    c.rectangle(-900, GY + 10, 1030 - 100, 900); c.set_source_rgb(*ROCK2); c.fill()


def S5(t, u, d):
    """Level 2: Lava-See, Bob hüpft von Stein zu Stein."""
    w, ui = [], []
    w.append(lambda c: lava_level(c, t))
    w.append(lambda c: lava(c, t, GY + 60))
    for k, (sx, sy) in enumerate(STONES):
        w.append(lambda c, sx=sx, sy=sy: stone(c, sx, sy, 200, t=t))
    seg = clamp(prog(u, 0.6, d - 0.3)) * 2.0
    i0 = min(1, int(seg)); q = seg - i0
    if seg >= 2:
        i0, q = 1, 1.0
    x0 = STONES[i0][0]; x1 = STONES[i0 + 1][0]
    bx = lerp(x0, x1, eio(q)); by = GY + 10 - 230 * math.sin(math.pi * q)
    p = bob(x=bx, y=by, s=0.45, mouth="frown" if q < 0.1 else "o", es=1.1, brow=-0.3, t=t, look=(1, 0.5),
            arm_l=-2.2 * math.sin(math.pi * q), arm_r=2.2 * math.sin(math.pi * q), leg_l=0.5 * math.sin(math.pi * q), leg_r=-0.5 * math.sin(math.pi * q))
    w.append(lambda c: draw_bob(c, p))
    POST.append(lambda c: banner(c, "LEVEL 2", 860, prog(u, 0.0, 0.4) * (1 - prog(u, 1.6, 1.9)), rgb("FF8A4A"), 150))
    if u > 2.0:
        for k in range(2):
            tk = 2.0 + k * 1.1
            if u > tk:
                SCR.append(lambda c, k=k, tk=tk: WT(c, "HOPP!", [380, 720][k], [760, 860][k], 110 * pop_in(u, tk, 0.12), YEL, t + k, sw=14))
    ui.append(lambda c: glow(c, 540, GY + 100, 700, (1, 0.5, 0.2), 0.3))
    POST.append(lambda c: hud(c, t))
    label(u, t, 1.6, "LEVEL 2…", "ÜBER DEN LAVA-SEE!", rgb("FF8A4A"))
    return dict(world=w, ui=ui, cam=dict(z=0.82, fx=lerp(400, 640, prog(u, 0, d)), fy=1200))


def S6(t, u, d):
    """Der dritte Stein bröckelt, Bob rutscht ab, zweites Herz zerplatzt, Respawn-Blinken."""
    w, ui = [], []
    crack_t = F(6, 0.12); break_t = F(6, 0.42); lost = F(6, 0.62)
    w.append(lambda c: lava_level(c, t, 0.2))
    for k, (sx, sy) in enumerate(STONES):
        if k == 2:
            if u < break_t:
                w.append(lambda c, sx=sx, sy=sy: stone(c, sx, sy, 200, crack=prog(u, crack_t, break_t) if u > crack_t else 0.0, t=t))
            else:
                w.append(lambda c, sx=sx, sy=sy: broken_stone(c, sx, sy, prog(u, break_t, break_t + 0.8)))
        else:
            w.append(lambda c, sx=sx, sy=sy: stone(c, sx, sy, 200, t=t))
    if u < break_t:
        wob = u > crack_t
        p = bob(x=650, y=GY + 10, s=0.45, mouth="o" if wob else "smile", es=1.0 + 0.5 * wob, brow_up=30 * wob, t=t, look=(0, 0.8) if wob else (1, 0),
                arm_l=-1.6 + 0.9 * math.sin(t * 14) * wob, arm_r=1.6 - 0.9 * math.sin(t * 14) * wob, rot=0.12 * math.sin(t * 9) * wob)
        w.append(lambda c: draw_bob(c, p))
        if wob:
            SCR.append(lambda c: WT(c, "KNIRSCH …", 540, 760, 110 * pop_in(u, crack_t, 0.15), ROCK, t, sw=16))
    elif u < lost:
        fq = prog(u, break_t, lost)
        p = bob(x=650 + 40 * fq, y=GY + 10 + 420 * fq * fq, s=0.45, mouth="o", es=1.5, brow_up=40, t=t, arm_l=-2.8, arm_r=2.8, rot=fq * 0.8)
        w.append(lambda c: draw_bob(c, p))
        SCR.append(lambda c: WT(c, "NEEEIN!", 540, 760, 150 * pop_in(u, break_t, 0.12), RED, t, sw=18))
    else:
        # Respawn auf dem ersten Stein, blinkend
        bl = 0.25 + 0.75 * (int(u * 10) % 2)
        p = bob(x=130, y=GY + 10, s=0.45, mouth="frown", es=1.1, brow=0.8, t=t, look=(1, 0.2), arm_l=-0.3, arm_r=0.3)
        def ghost(c):
            c.push_group(); draw_bob(c, p); c.pop_group_to_source(); c.paint_with_alpha(bl)
        w.append(ghost)
        ui.append(lambda c: puff(c, t, ST[6] + lost, 720, GY + 80, 8, rgb("FFB21F"), 0.7, 160))
        SCR.append(lambda c: WT(c, "HERZ WEG!", 540, 760, 150 * pop_in(u, lost, 0.12), RED, t, sw=18))
        IMPACTS.append((FA(6, 0.62), 0.8))
    w.append(lambda c: lava(c, t, GY + 60))
    ui.append(lambda c: glow(c, 540, GY + 100, 700, (1, 0.5, 0.2), 0.3))
    POST.append(lambda c: hud(c, t))
    label(u, t, lost, "EIN STEIN BRÖCKELT…", "NUR NOCH 1 HERZ!", RED)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[6] + lost, 0.2, (1, 0.3, 0.3))],
                cam=dict(z=lerp(0.85, 0.95, eio(prog(u, 0, break_t))), fx=lerp(640, 520, prog(u, lost, lost + 0.6)), fy=1250))


def S7(t, u, d):
    """Traurig: Bob sitzt allein, ein Herz blinkt, Träne tropft auf den Pixelboden."""
    w, ui = [], []
    drop_t = F(7, 0.72)
    w.append(lambda c: (pix_sky(c, t, top=rgb("2A2A4A"), bot=rgb("5A5A7A"), hills=True, hill_col=rgb("3A3A55")),
                        ground(c, 0, top=rgb("5A7A6A"), dirt=rgb("6A5A50"))))
    p = bob(x=540, y=GY, s=0.55, sit=1.0, mouth="frown", tears=1.0 * (u > 0.8), tt=t, es=1.2, brow=0.9, t=t, look=(0, 0.5),
            arm_l=0.6, arm_r=-0.6, sx=1 + 0.02 * math.sin(t * 25))
    w.append(lambda c: draw_bob(c, p))
    hx, hy = head_pos(p)
    w.append(lambda c: (glow(c, hx, hy - 260, 160, (1, 0.3, 0.4), 0.4 + 0.2 * math.sin(t * 6)),
                        pixel_heart(c, hx, hy - 260, 120, RED, 0.5 + 0.5 * (0.5 + 0.5 * math.sin(t * 6)))))
    # Träne fällt
    if u > drop_t - 0.6:
        q = prog(u, drop_t - 0.6, drop_t)
        ty = lerp(hy + 60, GY - 10, q * q)
        if q < 1:
            ui.append(lambda c: (c.new_path(), c.arc(hx + 70, ty, 16, 0, 2 * math.pi), c.set_source_rgb(*TEAR), c.fill()))
        else:
            ui.append(lambda c: pixel_burst(c, t, ST[7] + drop_t, hx + 70, GY - 10, 10, 5, 0.8, 120))
            SCR.append(lambda c: WT(c, "*TROPF*", 540, 1050, 100 * pop_in(u, drop_t, 0.15), TEAR, t, sw=14))
    SCR.append(lambda c: WT(c, "1 LEBEN …", 540, 760, 130 * pop_in(u, 0.2, 0.2), RED, t, sw=16))
    POST.append(lambda c: hud(c, t, blink=True))
    label(u, t, 99, "GANZ ALLEIN…", "", TEAR)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.05, 0.05, 0.2), 0.5)],
                cam=dict(z=lerp(0.85, 1.0, eio(prog(u, 0, d))), fx=540, fy=lerp(1250, 1300, prog(u, 0, d))))


def S8(t, u, d):
    """Pixel-Frosch Quaxel hüpft herbei und flüstert."""
    w, ui = [], []
    land = F(8, 0.3); talk1 = F(8, 0.35); talk2 = F(8, 0.68)
    w.append(lambda c: (pix_sky(c, t, top=lerp_c(rgb("2A2A4A"), rgb("5CC8FF"), prog(u, talk2, d)),
                                 bot=lerp_c(rgb("5A5A7A"), rgb("C9F0FF"), prog(u, talk2, d))),
                        ground(c, 0)))
    p = bob(x=380, y=GY, s=0.55, sit=1.0, mouth="smile" if u > talk2 + 0.3 else ("o" if u > land else "frown"), es=1.1,
            brow=0.6 if u < land else None, t=t, look=(1, 0.2), arm_l=0.6, arm_r=-0.6 if u < talk2 + 0.3 else 2.0,
            tears=0.6 * (u < land), tt=t)
    w.append(lambda c: draw_bob(c, p))
    # drei Hüpfer von rechts
    hq = prog(u, 0.0, land)
    seg = hq * 3; i0 = min(2, int(seg)); q = seg - i0 if hq < 1 else 1.0
    xs = [1250, 1000, 820, 700]
    fx_ = lerp(xs[i0], xs[i0 + 1], q) if hq < 1 else 700
    fy_ = GY - 220 * math.sin(math.pi * q) if hq < 1 else GY
    w.append(lambda c: frog(c, fx_, fy_, 0.65, t, look=(-1, 0), mouth="smile", hop=math.sin(math.pi * q) if hq < 1 else 0,
                            talk=1.0 if talk1 < u < d - 0.3 else 0.0, blink=0.1 if int(t * 3) % 7 == 0 else 1.0))
    if u > talk1:
        SCR.append(lambda c: say(c, 620, 1060, ["Gib nicht auf!"], pop_in(u, talk1), tail=(0.3, 1), size=62, col=rgb("E8FFD8")))
    if u > talk2:
        SCR.append(lambda c: say(c, 540, 1240, ["Ich kenne eine", "ABKÜRZUNG!"], pop_in(u, talk2), tail=(0.4, 1), size=62, col=rgb("E8FFD8")))
    POST.append(lambda c: hud(c, t, blink=True))
    label(u, t, land, "DA HÜPFT…", "EIN PIXEL-FROSCH!", FROG)
    return dict(world=w, ui=ui, cam=dict(z=0.85, fx=540, fy=1250))


def S9(t, u, d):
    """Sprung ins geheime Rohr, Rutsch-Tunnel, Burg taucht auf."""
    w, ui = [], []
    in_t = F(9, 0.25); tun = F(9, 0.42); cast_t = F(9, 0.82)
    if u < tun:
        w.append(lambda c: (pix_sky(c, t, off=600), ground(c, 600)))
        w.append(lambda c: pipe(c, 760, GY - 480, 480))
        jq = prog(u, 0.05, in_t)
        bx = lerp(300, 760, jq); by = GY - 560 * math.sin(math.pi * min(jq, 0.5) * 1.0) - (0 if jq < 0.5 else -lerp(0, 330, (jq - 0.5) * 2))
        by = GY - 560 * math.sin(math.pi * jq * 0.5) if jq < 1 else GY - 560 + 600 * prog(u, in_t, tun)
        fxq = prog(u, 0.25, in_t + 0.1)
        ffx = lerp(480, 760, fxq); ffy = GY - 520 * math.sin(math.pi * fxq * 0.5) if fxq < 1 else GY - 520 + 600 * prog(u, in_t + 0.1, tun)
        p = bob(x=bx, y=by, s=0.42, mouth="grin", t=t, arm_l=-2.8, arm_r=2.8, look=(1, 0.5))
        def scene(c):
            draw_bob(c, p)
            frog(c, ffx, ffy, 0.5, t, look=(1, 0.5), mouth="o")
            pipe(c, 760, GY - 480, 480)   # Rand vorne drüber
        w.append(scene)
        SCR.append(lambda c: WT(c, "REIN DA!", 540, 760, 130 * pop_in(u, 0.2, 0.15), PIPE, t, sw=16))
    else:
        def tunnel(c):
            c.rectangle(-900, -900, W + 1800, 4000); c.set_source_rgb(*rgb("0E3B18")); c.fill()
            for k in range(10):
                yy = ((k * 260 - (u - tun) * 2600) % 2600) - 300
                c.rectangle(-900, yy, W + 1800, 60); c.set_source_rgb(*PIPE2); c.fill()
            for sg in (-1, 1):
                c.rectangle(540 + sg * 520 - (60 if sg > 0 else 0), -900, 60, 4000); c.set_source_rgb(*PIPE); c.fill()
        w.append(tunnel)
        tq = u - tun
        p = bob(x=500 + 30 * math.sin(t * 5), y=1350, s=0.5, mouth="grin", happy=True, t=t, arm_l=-2.9, arm_r=2.9, rot=0.3 * math.sin(t * 4))
        w.append(lambda c: draw_bob(c, p))
        w.append(lambda c: frog(c, 720 + 30 * math.sin(t * 5 + 1), 1200, 0.5, t, look=(-0.5, 1), mouth="o"))
        ui.append(lambda c: speed_lines(c, t, 0.8, 540, 1150))
        SCR.append(lambda c: WT(c, "WIIIIIH!", 540, 760, 150 * pop_in(u, tun, 0.15), rgb("8FF0A4"), t, sw=18))
        if u > cast_t:
            kq = prog(u, cast_t, d)
            def cast(c):
                c.set_source_rgba(0.1, 0.05, 0.2, 0.85 * kq); c.paint()
                cs = lerp(0.3, 1.0, eo(kq))
                c.save(); c.translate(540, 1150); c.scale(cs, cs)
                for k, (xx, ww, hh) in enumerate(((-300, 160, 520), (300, 160, 520), (0, 300, 700))):
                    c.rectangle(xx - ww / 2, -hh, ww, hh + 300); fill_out(c, CAST, 8)
                    for m in range(3):
                        c.rectangle(xx - ww / 2 + m * ww / 3 + 6, -hh - 50, ww / 3 - 12, 50); fill_out(c, CAST, 6)
                rrect(c, -70, 80, 140, 220, 70); fill_out(c, rgb("15152a"), 6)
                for xx in (-300, 0, 300):
                    rrect(c, xx - 25, -400 + (100 if xx else 0), 50, 80, 25); c.set_source_rgb(*FIRE2); c.fill()
                c.restore()
            POST.append(cast)
            SCR.append(lambda c: WT(c, "DIE BURG!", 540, 1700, 130 * pop_in(u, cast_t + 0.2, 0.15), rgb("B07CFF"), t, sw=16))
    POST.append(lambda c: hud(c, t, blink=True))
    label(u, t, tun, "DURCHS GEHEIME ROHR…", "", PIPE)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[9] + tun, 0.15, (0.6, 1, 0.6))],
                cam=dict(z=0.82, fx=540, fy=1180) if u < tun else dict(z=0.9, fx=540, fy=1150, rot=0.02 * math.sin(t * 7)))


def throne_scene(c, t, kev_t, k_mouth="grin", k_arms=(-0.5, 0.5), glow_a=0.6, press=None, freeze=False, ctrl=True, dim=0.0):
    castle_room(c, t, dim)
    throne(c, 760, GY, 0.9)
    kp = kevin(x=760, y=GY - 140, s=0.48, sit=1.0, mouth=k_mouth, es=0.75, brow=-0.7, t=kev_t, look=(-1, 0.1),
               arm_l=k_arms[0], arm_r=k_arms[1])
    draw_bob(c, kp)
    if ctrl:
        hx, hy = head_pos(kp)
        controller(c, 760, hy + 230, 0.55, 0.05 * math.sin(kev_t * 3), GOLD, glow_a, press=press, t=kev_t)
    return kp


def S10(t, u, d):
    """Thronsaal: Kevin auf dem Thron mit goldenem Controller."""
    w, ui = [], []
    rev = F(10, 0.42)
    w.append(lambda c: throne_scene(c, t, t, k_mouth="grin" if u > rev else "line", glow_a=0.4 + 0.3 * math.sin(t * 5)))
    sc = u > rev
    p = bob(x=240, y=GY, s=0.45, mouth="o" if sc else "line", es=1.0 + 0.6 * sc, brow_up=35 * sc, t=t, look=(1, -0.2),
            arm_l=-2.5 if sc else -0.3, arm_r=2.5 if sc else 0.3)
    w.append(lambda c: draw_bob(c, p))
    w.append(lambda c: frog(c, 90, GY, 0.4, t, look=(1, 0), mouth="o" if sc else "smile"))
    if sc:
        SCR.append(lambda c: WT(c, "KEVIN?!", 540, 760, 180 * pop_in(u, rev, 0.12), KEV, t, sw=20))
        IMPACTS.append((FA(10, 0.42), 0.6))
        ui.append(lambda c: (star(c, 760 + math.cos(t * 3) * 200, 1050 + math.sin(t * 3) * 50, 26, t, GOLD),
                             star(c, 760 - math.cos(t * 3) * 200, 1050 - math.sin(t * 3) * 50, 26, t, GOLD)))
    POST.append(lambda c: hud(c, t, blink=True))
    label(u, t, rev, "AUF DEM THRON…", "DER ENDGEGNER: KEVIN!", KEV, b_size=96)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[10] + rev, 0.12, (0.6, 1, 0.6))],
                cam=dict(z=lerp(1.0, 0.82, eio(prog(u, 0, rev))), fx=lerp(760, 540, eio(prog(u, 0, rev))), fy=lerp(1150, 1200, eio(prog(u, 0, rev)))))


def S11(t, u, d):
    """Kevin hämmert auf die Knöpfe, Feuerbälle fliegen, Bob weicht aus."""
    w, ui = [], []
    f0 = F(11, 0.35)
    press = "A" if int(t * 12) % 2 == 0 else "B"
    w.append(lambda c: throne_scene(c, t, t, k_mouth="grin", k_arms=(-0.5 + 0.3 * math.sin(t * 30), 0.5 - 0.3 * math.sin(t * 30)),
                                    glow_a=0.5, press=press))
    # Feuerbälle
    jumps = []
    for k in range(4):
        st_ = f0 + k * 0.7
        q = u - st_
        if 0 <= q < 1.0:
            fy = [GY - 160, GY - 80, GY - 160, GY - 80][k]
            fx = lerp(640, -200, q)
            ui.append(lambda c, fx=fx, fy=fy: fireball(c, fx, fy, 50, t, -1))
        jumps.append(st_ + 0.45)
    jy = 0.0
    duck = False
    for k, jt in enumerate(jumps):
        if k % 2 == 0:
            jy = max(jy, math.sin(math.pi * clamp(prog(u, jt - 0.25, jt + 0.25))))
        else:
            duck = duck or (jt - 0.2 < u < jt + 0.2)
    p = bob(x=260, y=GY - 300 * jy, s=0.45, mouth="o", es=1.3, brow_up=25, t=t, look=(1, 0),
            arm_l=-2.6 if jy > 0.1 else -0.5, arm_r=2.6 if jy > 0.1 else 0.5, sy=0.65 if duck else 1.0, sx=1.2 if duck else 1.0)
    w.append(lambda c: draw_bob(c, p))
    w.append(lambda c: frog(c, 90, GY, 0.4, t, look=(1, 0), mouth="o", hop=0.5 * abs(math.sin(t * 8))))
    if u > f0:
        for k in range(3):
            tk = f0 + 0.2 + k * 0.7
            if u > tk:
                SCR.append(lambda c, k=k, tk=tk: WT(c, "WUSCH!", [700, 380, 760][k], [760, 860, 960][k], 100 * pop_in(u, tk, 0.12), FIRE, t + k, sw=14))
    POST.append(lambda c: hud(c, t, blink=True))
    label(u, t, f0, "KEVIN DRÜCKT KNÖPFE…", "FEUERBÄLLE!", FIRE)
    return dict(world=w, ui=ui, cam=dict(z=0.8, fx=520, fy=1200, rot=0.01 * math.sin(t * 20)))


def S12(t, u, d):
    """Bob springt, schnappt den Controller, PAUSE – Kevin friert ein."""
    w, ui = [], []
    j0 = F(12, 0.05); grab = F(12, 0.3); land = F(12, 0.42); pause = F(12, 0.5)
    frz = min(u, pause)
    kev_t = ST[12] + frz
    w.append(lambda c: throne_scene(c, t, kev_t, k_mouth="grin", k_arms=(-2.6, 2.6) if u > grab else (-0.5, 0.5), glow_a=0.3,
                                    ctrl=u < grab))
    if u < pause:
        ui.append(lambda c: fireball(c, lerp(560, 380, prog(u, 0, pause)), GY - 120, 45, t, -1))
    else:
        ui.append(lambda c: fireball(c, 380, GY - 120, 45, kev_t, -1))
    jq = prog(u, j0, land)
    bx = lerp(260, 600, eio(jq)); by = GY - 520 * math.sin(math.pi * jq)
    p = bob(x=bx, y=by, s=0.45, mouth="grin", es=1.0, brow=-0.5 if u < grab else None, t=t if u < pause else kev_t, look=(1, -0.2),
            arm_l=-2.6, arm_r=2.4 if u < grab else 1.4)
    w.append(lambda c: draw_bob(c, p))
    if u > grab:
        hx, hy = head_pos(p)
        w.append(lambda c: controller(c, hx + 60, hy + 300, 0.5, -0.1, GOLD, 0.5, press="START" if u > pause else None, t=t))
    w.append(lambda c: frog(c, 90, GY, 0.4, t if u < pause else kev_t, look=(1, 0), mouth="o"))
    if u > grab and u < pause:
        SCR.append(lambda c: WT(c, "SCHNAPP!", 540, 760, 150 * pop_in(u, grab, 0.12), GOLD, t, sw=18))
    if u > pause:
        def pz(c):
            c.set_source_rgba(0.1, 0.1, 0.2, 0.45); c.paint()
            s_ = eback(prog(u, pause, pause + 0.25))
            c.save(); c.translate(540, 820); c.scale(s_, s_)
            rrect(c, -360, -130, 720, 260, 40); fill_out(c, rgb("1B1B3A"), 10)
            for xx in (-250, -190):
                rrect(c, xx, -70, 40, 140, 8); c.set_source_rgb(*WHITE); c.fill()
            text_out(c, "PAUSE", 70, 45, 140, YEL, sw=12)
            c.restore()
        POST.append(pz)
        IMPACTS.append((FA(12, 0.5), 0.5))
        if u > pause + 0.6:
            SCR.append(lambda c: WT(c, "EINGEFROREN!", 760, 1080, 90 * pop_in(u, pause + 0.6, 0.15), rgb("7FE3FF"), t, sw=14))
    POST.append(lambda c: hud(c, t, blink=u < pause))
    label(u, t, pause, "BOB SPRINGT…", "PAUSE!", YEL)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[12] + pause, 0.15, (1, 1, 1))],
                cam=dict(z=0.85, fx=540, fy=1180))


def S13(t, u, d):
    """Pause-Menü: SPEICHERN, Ladebalken, Fanfare, alles wird weiß."""
    w, ui = [], []
    sel = F(13, 0.12); press = F(13, 0.25); done = F(13, 0.55); white = F(13, 0.72)
    kev_t = ST[12] + F(12, 0.5)
    w.append(lambda c: throne_scene(c, t, kev_t, k_mouth="grin", k_arms=(-2.6, 2.6), glow_a=0.0, ctrl=False))
    p = bob(x=600, y=GY, s=0.45, mouth="grin", happy=u > done, t=t, look=(0, -0.5), arm_l=-0.4, arm_r=1.3)
    w.append(lambda c: draw_bob(c, p))
    def menu(c):
        c.set_source_rgba(0.1, 0.1, 0.2, 0.5); c.paint()
        rrect(c, 160, 600, 760, 640, 40); fill_out(c, rgb("1B1B3A"), 10)
        text_out(c, "PAUSE", 540, 720, 90, YEL, sw=10)
        cur = 1 if u > sel else 0
        for k, nm in enumerate(("WEITER", "SPEICHERN")):
            yy = 850 + k * 140
            pr = 0.92 if (k == 1 and press < u < press + 0.15) else 1.0
            rrect(c, 260, yy - 60, 560 * pr, 110, 30); fill_out(c, rgb("FF5E7E") if k == cur else rgb("3A3A6A"), 7)
            text_out(c, nm, 540, yy + 22, 66, WHITE, sw=8)
        if cur == 1:
            c.new_path(); c.move_to(210, 990 - 30); c.line_to(250, 990); c.line_to(210, 990 + 30); c.close_path(); fill_out(c, YEL, 5)
        if u > press:
            bq = prog(u, press, done)
            rrect(c, 260, 1110, 560, 60, 30); fill_out(c, rgb("2A2A4A"), 6)
            if bq > 0.02:
                rrect(c, 266, 1116, 548 * bq, 48, 24); c.set_source_rgb(*GREEN); c.fill()
            if u > done:
                text_out(c, "GESPEICHERT!", 540, 1158, 54 * pop_in(u, done, 0.15), WHITE, sw=8)
    POST.append(menu)
    if u > done:
        for k in range(6):
            an = t * 2 + k * math.pi / 3
            POST.append(lambda c, an=an: star(c, 540 + math.cos(an) * 420, 920 + math.sin(an) * 420, 40, an, GOLD))
        SCR.append(lambda c: WT(c, "TA-TA-TAAA!", 540, 1450, 120 * pop_in(u, done, 0.15), GOLD, t, sw=16))
    POST.append(lambda c: hud(c, t))
    wq = prog(u, white, d)
    LAB.append(lambda c: (c.set_source_rgba(1, 1, 1, eio(wq)), c.paint()) if wq > 0 else None)
    return dict(world=w, ui=ui, cam=dict(z=0.85, fx=540, fy=1180))


def bedroom(c, t, night=0.0):
    room(c, t, rgb("BFD7FF"), rgb("A97A55"), night=night, win=(720, 380, 300, 340),
         outside=lambda c: sky35(c, lerp_c(rgb("FFB37A"), rgb("2A2F5B"), night), lerp_c(rgb("FFE8C2"), rgb("4A3F7B"), night)))
    # Nachttisch mit Konsole
    rrect(c, 720, FLOOR - 230, 280, 320, 14); fill_out(c, WOOD2, 8)
    rrect(c, 760, FLOOR - 330, 200, 100, 16); fill_out(c, rgb("3A3A55"), 7)
    c.new_path(); c.arc(800, FLOOR - 280, 12, 0, 2 * math.pi); c.set_source_rgb(*rgb("7CFF8A")); c.fill()
    controller(c, 860, FLOOR - 260, 0.3, 0.1, rgb("6B6B8A"))


def S14(t, u, d):
    """Kinderzimmer: Bob schreckt im Bett hoch – PUH, nur ein Traum."""
    w, ui = [], []
    up_t = F(14, 0.1); puh = F(14, 0.42)
    w.append(lambda c: bedroom(c, t))
    w.append(lambda c: bed(c, 320, 560))
    w.append(lambda c: blanket(c, 320, 560))
    sq = eo(prog(u, up_t, up_t + 0.5))
    p = bob(x=lerp(150, 230, sq), y=FLOOR - 300, s=0.42, sit=1.0, rot=lerp(-1.3, 0, sq), lift=False,
            mouth="o" if u < puh else "smile", ma=0.8, es=1.0 + 0.3 * (u < puh), blink=0.1 if u < up_t else 1.0, t=t,
            happy=u > puh + 0.6, arm_l=-0.3, arm_r=2.8 if puh < u < puh + 1.2 else 0.3, head_rot=0.1 * (u > puh))
    w.append(lambda c: draw_bob(c, p))
    if u > puh:
        SCR.append(lambda c: WT(c, "PUH!", 540, 760, 180 * pop_in(u, puh, 0.15), WHITE, t, sw=18))
        hx, hy = head_pos(p)
        ui.append(lambda c: sparkle(c, hx + 120, hy - 60, 30, 0.8))
    wq = 1 - prog(u, 0, 0.6)
    POST.append(lambda c: (c.set_source_rgba(1, 1, 1, wq), c.paint()) if wq > 0 else None)
    label(u, t, puh, "BOB WACHT AUF…", "NUR EIN TRAUM!", YEL)
    return dict(world=w, ui=ui, cam=dict(z=lerp(1.0, 0.92, eio(prog(u, 0, d))), fx=480, fy=1150))


def S15(t, u, d):
    """TWIST: drei Pixel-Herzen schweben über Bobs Kopf – LEVEL 2."""
    w, ui = [], []
    h_t = F(15, 0.3); lv = F(15, 0.78)
    w.append(lambda c: bedroom(c, t, night=0.35 * prog(u, 0, h_t)))
    w.append(lambda c: bed(c, 320, 560))
    w.append(lambda c: blanket(c, 320, 560))
    sc = u > h_t + 0.9
    p = bob(x=230, y=FLOOR - 300, s=0.42, sit=1.0, mouth="o" if sc else "smile", es=1.0 + 0.7 * sc, brow_up=40 * sc, t=t,
            look=(0, -1) if sc else (1, 0), arm_l=-0.3 if not sc else -2.4, arm_r=0.3 if not sc else 2.4,
            sx=1 + 0.03 * math.sin(t * 40) * sc)
    w.append(lambda c: draw_bob(c, p))
    hx, hy = head_pos(p)
    for k in range(3):
        kq = pop_in(u, h_t + k * 0.35, 0.25)
        if kq > 0.01:
            ui.append(lambda c, k=k, kq=kq: (glow(c, hx + (k - 1) * 120, hy - 240, 110, (1, 0.3, 0.4), 0.6 * kq),
                                              pixel_heart(c, hx + (k - 1) * 120, hy - 240 + 12 * math.sin(t * 3 + k), 100 * kq, RED)))
            ui.append(lambda c, k=k: pixel_burst(c, t, ST[15] + h_t + k * 0.35, hx + (k - 1) * 120, hy - 240, 8, k + 20, 0.6, 140))
    if sc:
        SCR.append(lambda c: WT(c, "?!", 900, 1050, 200 * pop_in(u, h_t + 0.9, 0.15), RED, t, sw=20))
    if u > lv:
        POST.append(lambda c: banner(c, "LEVEL 2", 1440, prog(u, lv, lv + 0.35), rgb("B07CFF"), 150, "START?"))
        POST.append(lambda c: glitch(c, t, 0.7 * (1 - prog(u, lv + 0.3, lv + 1.2))))
        IMPACTS.append((FA(15, 0.78), 0.7))
    label(u, t, h_t, "DOCH DANN…", "DIE HERZEN SIND NOCH DA!", RED, b_size=90)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[15] + lv, 0.15, (0.8, 0.6, 1))],
                cam=dict(z=lerp(0.92, 1.1, eio(prog(u, 0, lv))), fx=lerp(480, 300, eio(prog(u, 0, lv))), fy=lerp(1150, 920, eio(prog(u, 0, lv))),
                         rot=0.015 * math.sin(t * 30) * (lv < u < lv + 0.5)))


def S16(t, u, d):
    schreib = F(16, 0.5)
    folge = F(16, 0.8)
    w = [lambda c: (pix_sky(c, t, top=rgb("2A2F5B"), bot=rgb("5A4A8A"), hill_col=rgb("3A3A6A")), ground(c, t * 60))]
    kq = prog(u, 0, 0.3)

    def endcard(c):
        c.set_source_rgba(0.03, 0.08, 0.2, 0.55 * kq); c.paint()
        s1 = max(0.001, eback(prog(u, 0.05, 0.35)))
        text_out(c, "Welches", 540, 420, 80 * s1, WHITE, sw=14)
        text_out(c, "VIDEOSPIEL", 540, 550, 130 * s1, rgb("5CC8FF"), sw=14)
        text_out(c, "würdest DU betreten?", 540, 670, 74 * s1, YEL, sw=14)
        s2 = max(0.001, eback(prog(u, 0.4, 0.7)))
        controller(c, 760, 1050, 0.9 * s2, 0.1 * math.sin(t * 2), GOLD, 0.4)
        for k in range(3):
            pixel_heart(c, 640 + k * 120, 860, 90 * s2, RED)
        pb = bob(x=290, y=1300, s=0.42 * s2, mouth="grin", happy=True, arm_l=-2.6, arm_r=2.6, t=t)
        draw_bob(c, pb)
        text_out(c, "Schreib's in die Kommentare!", 540, 1430, 56 * max(0.001, eback(prog(u, schreib, schreib + 0.3))), YEL)
        s4 = max(0.001, eback(prog(u, folge, folge + 0.3)))
        pul = 1 + 0.06 * math.sin(max(0, u - folge - 0.3) * 8)
        c.save(); c.translate(540, 1570); c.scale(s4 * pul, s4 * pul)
        rrect(c, -330, -75, 660, 150, 75); fill_out(c, RED, 8)
        c.restore()
        text_out(c, "+ Folge Bob", 540, 1595, 72 * s4 * pul, WHITE, sw=10)
    return dict(world=w, ui=[], cam=dict(z=0.8, fx=540, fy=1150), post=[endcard])


FNS = [S0, S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16]
BASE_IMPACTS = []


def frame(ctx, t):
    B.CAPTIONS = CAPTIONS
    IMPACTS.clear(); IMPACTS.extend(BASE_IMPACTS)
    LAB.clear(); SCR.clear(); POST.clear()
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
        os.makedirs("stills57", exist_ok=True)
        for ts in sys.argv[2:]:
            render_png(float(ts), f"stills57/f_{float(ts):05.2f}.png")
    elif sys.argv[1] == "st":
        print(ST, DUR)
    elif sys.argv[1] == "sheet":
        os.makedirs("stills57", exist_ok=True)
        ts = []
        for i in range(len(FNS)):
            for f in (0.3, 0.85):
                ts.append(round(ST[i] + f * (ST[i + 1] - ST[i]), 2))
        for tt in ts:
            render_png(tt, f"stills57/s_{tt:06.2f}.png")
        print(" ".join(f"stills57/s_{tt:06.2f}.png" for tt in ts))
    else:
        render_range(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
