#!/usr/bin/env python3
"""Was wäre, wenn Bobs Schatten einen eigenen Weihnachtswunsch hat – und ihn heimlich erfüllt? (>60 s)

Neu: lebendiger Schatten mit Leuchtaugen + Lila-Aura, zweiter Wunschzettel als Kreide-Gekritzel an der Wand,
Schatten schleicht durchs Mondfenster, Bob im gestreiften Schlafanzug, Lichterketten-Klau am Weihnachtsmarkt,
Kevin-Verfolgungsjagd mit Stadtvolk + Mistgabel-Besen, Dächerjagd mit Schornsteinen + Rauch,
kleines dunkles Haus am Stadtrand mit kahlem Baum, Frau Winter (Dutt, Brille, Schal, Ohrensessel),
leere Wand ohne Schatten, Lichterkette am Fenster, Klopfen, warme Tür, Feier mit Baum,
Twist: Kerze bringt Frau Winters Schatten zurück – die zwei Schatten sind beste Freunde."""
import sys, os, math, random, subprocess
import cairo
import bob as B
from bob import (W, H, FPS, FLOOR, rgb, clamp, lerp, prog, eo, ei, eio, eback, bob, walk, draw_bob,
                 sparkle, heart, text_out, rrect, fill_out, line, background, head_pos, hearts_burst,
                 star, OUT, WHITE, YEL, GOLD, GREEN, GREY, RED, BLUE, PINK, TEAR, SKIN, FONT)
from bob3 import sweat
from bob12 import vignette
from bob13 import flash, moon
from bob14 import say, pop_in, wobble_text
from bob25 import lerp_c, head_tf
from bob33 import body_y, magic_candle
from bob34 import bed, blanket, zzz
from bob35 import sky, stars, puff, X, hand_pos, lena, think_cloud, room, snowfall, town, WOOD, WOOD2, SNOW, HOUSES
from bob36 import xmas_tree, stall
from bob37 import kevin
from bob41 import mama, draw_mama, speed_lines
from bob44 import confetti, glow
from bob19 import string_lights
from bob46 import market_scene

try:
    from vo48_segments import SEGS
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


SH = (0.05, 0.04, 0.12)
AURA = rgb("B388FF")
PJ = rgb("6FA8DC"); PJ2 = rgb("D6E8F7")
OMA = rgb("9C7BB5"); SHAWL = rgb("C0392B")
NIGHTSKY = rgb("141A3C"); NIGHT2 = rgb("2C3570")
FOLK = [rgb("E67E22"), rgb("16A085"), rgb("8E44AD"), rgb("2980B9"), rgb("D35400")]


# ------------------------------------------------------------------ Figuren
def shade(c, p, a=1.0, aura=1.0, eyes=True):
    """Lebendiger Schatten: dunkle Bob-Silhouette mit Lila-Aura und Leuchtaugen."""
    if a <= 0.01:
        return
    if aura > 0.01:
        for k, sc in enumerate((1.12, 1.06)):
            q = dict(p); q["s"] = p["s"] * sc
            q["y"] = p["y"] + (sc - 1) * 0
            c.push_group(); draw_bob(c, q); pat = c.pop_group()
            c.set_source_rgba(*AURA, (0.18 + 0.14 * k) * a * aura * (0.8 + 0.2 * math.sin(p.get("t", 0) * 5))); c.mask(pat)
    c.push_group(); draw_bob(c, p); pat = c.pop_group()
    c.set_source_rgba(*SH, 0.97 * a); c.mask(pat)
    if eyes and abs(p["rot"]) < 0.5:
        hx, hy = head_pos(p)
        s = p["s"]; m = -1 if p["mirror"] else 1
        for ex in (-55, 55):
            c.new_path(); c.save(); c.translate(hx + ex * s + p["look"][0] * 12 * s * 2, hy - 15 * s + p["look"][1] * 10 * s)
            c.scale(1, 0.45 if p.get("happy") else max(0.12, p.get("blink", 1.0)))
            c.arc(0, 0, 26 * s, 0, 2 * math.pi); c.restore(); c.set_source_rgba(1, 1, 0.85, a); c.fill()
        if p.get("smile_sh"):
            c.new_path(); c.arc(hx, hy + 40 * s, 50 * s, 0.2 * math.pi, 0.8 * math.pi)
            c.set_source_rgba(1, 1, 0.85, a); c.set_line_width(10 * s); c.stroke()


def SHD(p, a=1.0, aura=1.0):
    return lambda c: shade(c, p, a, aura)


def wall_shadow(c, p, a=0.45, dx=60, dy=-30):
    q = dict(p); q["x"] += dx; q["y"] += dy; q["s"] = p["s"] * 1.15
    c.push_group(); draw_bob(c, q); pat = c.pop_group()
    c.set_source_rgba(0.05, 0.05, 0.15, a); c.mask(pat)


def pyjama(c, p):
    draw_bob(c, p)
    c.save(); head_tf(c, p)
    rrect(c, -95, -130, 190, 260, 52); c.clip()
    for k in range(-3, 4):
        c.rectangle(k * 60 - 12, -140, 24, 280); c.set_source_rgba(*PJ2, 0.85); c.fill()
    c.restore()
    c.save(); head_tf(c, p)
    rrect(c, -95, -130, 190, 260, 52); c.set_source_rgb(*OUT); c.set_line_width(9); c.stroke()
    # Zipfelmütze
    c.translate(p["head_dx"], -300 + p["head_dy"]); c.rotate(p["head_rot"])
    c.new_path(); c.move_to(-140, -60); c.curve_to(-60, -260, 120, -300, 220, -170 + 20 * math.sin(p.get("t", 0) * 8))
    c.line_to(140, -60); c.close_path(); fill_out(c, PJ, 8)
    rrect(c, -150, -85, 300, 50, 25); fill_out(c, WHITE, 7)
    c.new_path(); c.arc(225, -165 + 20 * math.sin(p.get("t", 0) * 8), 30, 0, 2 * math.pi); fill_out(c, WHITE, 6)
    c.restore()


def PJB(p):
    return lambda c: pyjama(c, p)


def pbob(**kw):
    d = dict(body=PJ, s=0.42); d.update(kw); return bob(**d)


def oma(**kw):
    d = dict(body=OMA, s=0.44); d.update(kw); return bob(**d)


def draw_oma(c, p, glasses=True):
    draw_mama(c, p, 1.0)
    c.save(); head_tf(c, p)
    # Schal
    c.new_path(); c.move_to(-110, -135); c.curve_to(-40, -95, 40, -95, 110, -135); c.line_to(100, -100); c.curve_to(40, -60, -40, -60, -100, -100); c.close_path()
    fill_out(c, SHAWL, 6)
    rrect(c, 40, -110, 40, 120, 14); fill_out(c, SHAWL, 6)
    if glasses:
        c.translate(p["head_dx"], -300 + p["head_dy"]); c.rotate(p["head_rot"])
        sc = -1 if p["mirror"] else 1
        for ex in (-62, 62):
            c.new_path(); c.arc(ex, -15, 58, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.set_line_width(9); c.stroke()
        line(c, [(-6, -20), (6, -20)], 9)
    c.restore()


def OM(p):
    return lambda c: draw_oma(c, p)


# ------------------------------------------------------------------ Requisiten / Orte
def night_room(c, t, lamp=1.0, moon_=True, open_win=0.0):
    def out(cc):
        sky(cc, NIGHTSKY, NIGHT2); stars(cc, t, 1.0)
        moon(cc, 780, 620, 110)
        snowfall(cc, t, 1.0, 30, big=2.0)
    room(c, t, rgb("BFD8F2"), rgb("C9905F"), night=1.0 - 0.45 * lamp, win=(810, 360, 360, 440), outside=out, curtain=rgb("4A90E2"))
    if open_win > 0.01:
        c.save(); c.translate(810 - 180, 360)
        c.new_path(); c.move_to(0, 0); c.line_to(-140 * open_win, 40); c.line_to(-140 * open_win, 400); c.line_to(0, 440); c.close_path()
        c.set_source_rgba(0.8, 0.9, 1, 0.5); c.fill_preserve(); c.set_source_rgb(*OUT); c.set_line_width(7); c.stroke()
        c.restore()


def desk(c, x, y):
    rrect(c, x - 260, y - 40, 520, 40, 8); fill_out(c, WOOD, 7)
    for sx in (-220, 220):
        rrect(c, x + sx - 20, y, 40, FLOOR - y, 6); fill_out(c, WOOD2, 6)
    # Lampe
    line(c, [(x + 190, y - 40), (x + 170, y - 220), (x + 110, y - 260)], 12)
    c.new_path(); c.move_to(x + 60, y - 230); c.line_to(x + 160, y - 300); c.line_to(x + 140, y - 200); c.close_path(); fill_out(c, YEL, 6)


def wish_paper(c, x, y, s, rot, k=1.0, title="WUNSCHZETTEL", items=("Fahrrad", "Videospiel", "Schnee!")):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    rrect(c, -170, -220, 340, 440, 12); fill_out(c, rgb("FFF8E1"), 6)
    text_out(c, title, 0, -160, 38, RED, sw=0)
    for j, it in enumerate(items):
        q = clamp(k * len(items) - j)
        if q > 0:
            c.save(); c.rectangle(-150, -120 + j * 90, 300 * q, 90); c.clip()
            text_out(c, "• " + it, 0, -60 + j * 90, 44, OUT, sw=0)
            c.restore()
    c.restore()


def chalk_list(c, x, y, k, t, a=1.0):
    """Leuchtendes Gekritzel des Schattens an der Wand."""
    c.save(); c.translate(x, y); c.rotate(-0.06)
    glow(c, 0, 100, 300, (0.7, 0.55, 1.0), 0.5 * k * a)
    lines_ = ["MEIN WUNSCH:"]
    text_out(c, lines_[0], 0, 0, 56 * clamp(k * 2), rgb("E1D4FF"), a, sw=8)
    if k > 0.5:
        q = clamp(k * 2 - 1)
        heart(c, -110, 90, max(0.001, 0.9 * eback(q)), rgb("FFB3D9"), a)
        text_out(c, "? ? ?", 60, 120, 90 * eback(q), rgb("FFB3D9"), a, sw=10)
    c.restore()


def chimney(c, x, y, t, smoke=True):
    rrect(c, x - 50, y - 160, 100, 160, 4); fill_out(c, rgb("A0402F"), 7)
    for j in range(3):
        line(c, [(x - 50, y - 120 + j * 40), (x + 50, y - 120 + j * 40)], 4, OUT, 0.4)
    rrect(c, x - 64, y - 180, 128, 30, 6); fill_out(c, SNOW, 6)
    if smoke:
        for k in range(4):
            ph = (t * 0.5 + k / 4) % 1
            c.new_path(); c.arc(x + 40 * math.sin(ph * 6 + k) + ph * 80, y - 200 - ph * 300, 24 + 30 * ph, 0, 2 * math.pi)
            c.set_source_rgba(0.85, 0.85, 0.95, 0.5 * (1 - ph)); c.fill()


ROOFY = 1260


def roofs(c, t, off=0.0):
    sky(c, NIGHTSKY, NIGHT2); stars(c, t, 1.0, seed=11)
    moon(c, 860 - off * 0.05, 300, 120)
    # ferne Stadt
    for k in range(-2, 12):
        x0 = k * 160 - (off * 0.3) % 160
        hh = 300 + 120 * ((k * 37) % 5)
        c.rectangle(x0, ROOFY + 100 - hh, 140, hh + 900); c.set_source_rgb(*rgb("1E2550")); c.fill()
        for wy in range(int(ROOFY + 140 - hh), ROOFY + 60, 70):
            if (k * 7 + wy) % 3 == 0:
                c.rectangle(x0 + 30, wy, 30, 36); c.set_source_rgba(1, 0.9, 0.5, 0.7); c.fill()
    k0 = int(math.floor(off / 420)) - 2
    for k in range(k0, k0 + 7):
        x0 = k * 420 - off
        col = lerp_c(HOUSES[k % 6], NIGHTSKY, 0.45)
        c.new_path(); c.move_to(x0 - 10, ROOFY + 120); c.line_to(x0 + 190, ROOFY - 60); c.line_to(x0 + 390, ROOFY + 120); c.close_path()
        fill_out(c, rgb("7A3B33"), 7)
        c.new_path(); c.move_to(x0 + 40, ROOFY + 80); c.line_to(x0 + 190, ROOFY - 50); c.line_to(x0 + 340, ROOFY + 80); c.line_to(x0 + 300, ROOFY + 60); c.line_to(x0 + 190, ROOFY - 20); c.line_to(x0 + 80, ROOFY + 60); c.close_path()
        c.set_source_rgb(*SNOW); c.fill()
        rrect(c, x0 + 10, ROOFY + 120, 370, 900, 0); fill_out(c, col, 7)
        for wx in (70, 250):
            rrect(c, x0 + wx, ROOFY + 200, 70, 90, 12); fill_out(c, rgb("FFE9A6"), 5)
        chimney(c, x0 + 290, ROOFY + 20, t)


def chim_top(k, off):
    return k * 420 - off + 290, ROOFY + 20 - 180


def edge_house(c, t, lit=0.0, door=0.0, lights_k=0.0, snow_a=1.0):
    sky(c, NIGHTSKY, NIGHT2); stars(c, t, 1.0, seed=4)
    moon(c, 200, 260, 90)
    # Feld
    c.rectangle(-900, FLOOR - 40, W + 1800, H + 900); c.set_source_rgb(*SNOW); c.fill()
    line(c, [(-900, FLOOR - 40), (W + 900, FLOOR - 40)], 6)
    # kahler Baum
    line(c, [(150, FLOOR - 40), (170, FLOOR - 560)], 30, rgb("4E342E"))
    for (x1, y1, x2, y2) in ((165, FLOOR - 400, 60, FLOOR - 560), (168, FLOOR - 480, 280, FLOOR - 640), (170, FLOOR - 560, 120, FLOOR - 720), (90, FLOOR - 500, 40, FLOOR - 600)):
        line(c, [(x1, y1), (x2, y2)], 14, rgb("4E342E"))
    hx = 640; base = FLOOR - 40
    rrect(c, hx - 260, base - 500, 520, 500, 0); fill_out(c, lerp_c(rgb("8D6E63"), rgb("FFCC80"), lit * 0.5), 8)
    c.new_path(); c.move_to(hx - 310, base - 500); c.line_to(hx, base - 760); c.line_to(hx + 310, base - 500); c.close_path(); fill_out(c, rgb("5D4037"), 8)
    c.new_path(); c.move_to(hx - 320, base - 496); c.line_to(hx, base - 770); c.line_to(hx + 320, base - 496); c.line_to(hx + 270, base - 476); c.line_to(hx, base - 720); c.line_to(hx - 270, base - 476); c.close_path(); fill_out(c, SNOW, 5)
    chimney(c, hx + 160, base - 600, t, smoke=lit > 0.5)
    # Fenster
    wc = lerp_c(rgb("2A2D4A"), rgb("FFD54F"), lit)
    rrect(c, hx - 210, base - 400, 170, 170, 10); fill_out(c, wc, 7)
    line(c, [(hx - 125, base - 400), (hx - 125, base - 230)], 6); line(c, [(hx - 210, base - 315), (hx - 40, base - 315)], 6)
    if lit > 0.05:
        glow(c, hx - 125, base - 315, 220, (1, 0.85, 0.45), lit * 0.8)
    # Tür
    rrect(c, hx + 40, base - 330, 160, 330, 14); fill_out(c, rgb("4E342E"), 8)
    if door > 0.01:
        rrect(c, hx + 40, base - 330, 160, 330, 14); c.set_source_rgb(*rgb("FFE082")); c.fill()
        glow(c, hx + 120, base - 160, 360, (1, 0.85, 0.45), door)
        c.new_path(); c.move_to(hx + 200, base - 330); c.line_to(hx + 200 + 90 * door, base - 310); c.line_to(hx + 200 + 90 * door, base - 20); c.line_to(hx + 200, base); c.close_path(); fill_out(c, rgb("4E342E"), 6)
    else:
        c.new_path(); c.arc(hx + 170, base - 160, 12, 0, 2 * math.pi); fill_out(c, GOLD, 4)
    if lights_k > 0.01:
        pts = [(hx - 240, base - 420), (hx - 125, base - 440), (hx - 10, base - 420)]
        n = max(2, int(10 * lights_k))
        string_lights(c, t, [pts[0], (lerp(pts[0][0], pts[2][0], lights_k), pts[0][1])], sag=40, n=n, a=1.0, seed=2)
    snowfall(c, t, 0.7 * snow_a, 35, big=1.6)


def cozy_room(c, t, tree=False, dark=0.0, lamp=1.0):
    room(c, t, rgb("E8D5B7"), rgb("8D6E63"), night=dark, win=(820, 360, 300, 360),
         outside=lambda cc: (sky(cc, NIGHTSKY, NIGHT2), stars(cc, t, 1.0), snowfall(cc, t, 1.0, 30, big=2.0)), curtain=rgb("7B1FA2"), dots=rgb("A1887F"))
    # Ohrensessel
    rrect(c, 120, FLOOR - 520, 300, 520, 60); fill_out(c, rgb("6A1B9A"), 8)
    rrect(c, 90, FLOOR - 300, 360, 160, 40); fill_out(c, rgb("8E24AA"), 8)
    if tree:
        xmas_tree(c, 830, FLOOR - 10, 0.75, t, lights=1.0)


def armchair_front(c):
    rrect(c, 60, FLOOR - 330, 90, 260, 30); fill_out(c, rgb("8E24AA"), 7)
    rrect(c, 390, FLOOR - 330, 90, 260, 30); fill_out(c, rgb("8E24AA"), 7)


def broom_fork(c, x, y, rot):
    c.save(); c.translate(x, y); c.rotate(rot)
    line(c, [(0, -60), (0, 300)], 14, rgb("C98A5A"))
    for k in range(3):
        line(c, [(-30 + k * 30, -60), (-30 + k * 30, -150)], 8, GREY)
    line(c, [(-34, -60), (34, -60)], 8, GREY)
    c.restore()


def knock_fx(c, x, y, t, t0, n=3, gap=0.35):
    for k in range(n):
        d = t - (t0 + k * gap)
        if 0 < d < 0.5:
            q = d / 0.5
            for j in range(3):
                an = -0.6 + j * 0.6
                line(c, [(x + math.cos(an + math.pi) * (40 + 60 * q), y + math.sin(an) * (40 + 60 * q)),
                         (x + math.cos(an + math.pi) * (80 + 60 * q), y + math.sin(an) * (80 + 60 * q))], 8, YEL, 1 - q)


# ------------------------------------------------------------------ captions
CAPTIONS_RAW = [
    "Was wäre, wenn dein *Schatten* einen eigenen *Weihnachtswunsch* hätte?",
    "Bob schreibt seinen *Wunschzettel* – der *Schatten* kritzelt einen *zweiten!*",
    "Mitten in der *Nacht* *schleicht* der Schatten aus dem *Fenster.*",
    "Bob rennt im *Schlafanzug* hinterher – über den *Weihnachtsmarkt!*",
    "Der Schatten *schnappt* sich eine *Lichterkette* – Kevin denkt, *Bob* war's!",
    "*„Dieb!* *Dieb!“* – die *halbe* *Stadt* jagt Bob!",
    "Über die *Dächer* – von *Schornstein* zu *Schornstein!*",
    "Am Ende: ein *kleines,* *dunkles* *Haus* am Stadtrand.",
    "Dort wohnt *Frau* *Winter* – *ganz* *allein.*",
    "Ihr *eigener* *Schatten* ist vor Jahren *verschwunden.*",
    "Der Schatten hängt die *Lichterkette* auf – und *klopft* *dreimal.*",
    "Frau Winter *lächelt* – zum *ersten* *Mal* seit Jahren.",
    "Der Wunsch: *Niemand* soll Weihnachten *allein* sein.",
    "Mama, Lena, sogar *Kevin* – *alle* feiern *zusammen!*",
    "Doch die *Kerze* wirft plötzlich *wieder* einen *Schatten…*",
    "…und der fällt Bobs Schatten um den Hals – *beste* *Freunde!*",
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


# ------------------------------------------------------------------ scenes
def S0(t, u, d):
    """Hook: Bobs Wandschatten löst sich, winkt und grinst mit Leuchtaugen."""
    w, ui = [], []
    alive = F(0, 0.35); peel = F(0, 0.6)
    w.append(lambda c: night_room(c, t, lamp=1.0))
    w.append(lambda c: string_lights(c, t, [(-100, 120), (400, 150), (1180, 110)], sag=60, n=12))
    pb = bob(x=360, y=FLOOR + 40, s=0.46, look=(1, -0.2) if u > alive else (-1, 0), mouth="o" if u > alive else "smile", ma=1.4 if u > alive else 1.0,
             es=1.0 + 0.4 * (u > alive), brow_up=30 * (u > alive), arm_l=-0.3 - 2.0 * (u > alive), arm_r=0.3 + 2.0 * (u > alive), t=t)
    k = eo(prog(u, peel, peel + 0.8))
    ps = bob(x=lerp(460, 720, k), y=lerp(FLOOR - 40, FLOOR + 40, k), s=lerp(0.53, 0.46, k), look=(-1, 0), mirror=True, t=t,
             arm_l=-0.3, arm_r=0.3 + (2.5 + 0.4 * math.sin(t * 12)) * (u > alive), smile_sh=u > alive)
    if u < alive:
        w.append(lambda c: wall_shadow(c, pb, 0.5, 100, -80))
    else:
        w.append(SHD(ps, 1.0, prog(u, alive, alive + 0.5)))
    w.append(A_(pb))
    if u > alive:
        SCR.append(lambda c: WT(c, "HÄ?!", 330, 820, 150 * pop_in(u, alive), YEL, t, sw=18))
        SCR.append(lambda c: say(c, 760, 760, ["Hi, Bob!"], pop_in(u, peel + 0.3), tail=(-0.2, 1), size=66, col=rgb("E1D4FF")))
    label(u, t, alive, "WAS WÄRE, WENN…", "DEIN SCHATTEN WIRD LEBENDIG?!", AURA, b_size=88)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[0] + alive, 0.12)],
                cam=dict(z=lerp(1.2, 1.0, eio(prog(u, 0, d))), fx=lerp(420, 540, eio(prog(u, 0, d))), fy=1080, rot=0.02 * math.sin(t * 40) * (alive < u < alive + 0.4)))


def A_(p):
    return lambda c: draw_bob(c, p)


def S1(t, u, d):
    """Wunschzettel am Schreibtisch; an der Wand malt der Schatten einen zweiten."""
    w, ui = [], []
    scr = F(1, 0.5)
    w.append(lambda c: night_room(c, t, lamp=1.0))
    w.append(lambda c: desk(c, 400, FLOOR - 380))
    w.append(lambda c: chalk_list(c, 700, 640, prog(u, scr, scr + 1.4), t))
    sx_ = 760 + 40 * math.sin(t * 9) * (u > scr)
    ps = bob(x=sx_, y=FLOOR - 120, s=0.45, look=(0.6, -0.8), mirror=False, t=t, arm_l=-0.3, arm_r=2.6 + 0.3 * math.sin(t * 14) * (u > scr))
    w.append(SHD(ps, 1.0, 1.0))
    pb = bob(x=360, y=FLOOR + 30, s=0.44, sit=0.0, look=(0.3, 0.6) if u < scr else (1, -0.4), mouth="smile" if u < scr else "o", ma=1.3,
             es=1.0 + 0.4 * (u > scr + 0.3), arm_l=-0.3, arm_r=1.4 + 0.15 * math.sin(t * 18) * (u < scr), t=t)
    w.append(A_(pb))
    w.append(lambda c: wish_paper(c, 380, FLOOR - 470, 0.38, -0.1, prog(u, 0.2, scr)))
    if u > scr + 0.3:
        SCR.append(lambda c: WT(c, "ZWEI WUNSCHZETTEL?!", 540, 1450, 100 * pop_in(u, scr + 0.3), AURA, t, sw=14))
    else:
        SCR.append(lambda c: WT(c, "KRITZEL…", 540, 1450, 100 * pop_in(u, 0.3), WHITE, t, sw=14))
    label(u, t, scr, "BOBS WUNSCHZETTEL…", "DER SCHATTEN SCHREIBT AUCH!", AURA, b_size=88)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.9, 1.05, eio(prog(u, 0, d))), fx=lerp(480, 620, eio(prog(u, scr - 0.5, scr + 0.5))), fy=lerp(1080, 900, eio(prog(u, scr - 0.5, scr + 0.5)))))


def S2(t, u, d):
    """Nacht: Schatten löst sich von Bobs Füßen und schleicht durchs Fenster."""
    w, ui = [], []
    lift = F(2, 0.3); go = F(2, 0.6)
    ow = eo(prog(u, go, go + 0.5))
    w.append(lambda c: night_room(c, t, lamp=0.0, open_win=ow))
    w.append(lambda c: bed(c, 300))
    pb = bob(x=240, y=FLOOR - 250, s=0.5, sit=1.0, look=(0, 0), blink=0.08, mouth="smile", ma=0.5, arm_l=-0.3, arm_r=0.3, t=t)
    w.append(A_(pb))
    w.append(lambda c: blanket(c, 300, breathe=math.sin(t * 2.2)))
    w.append(lambda c: zzz(c, 300, FLOOR - 640, t))
    q = prog(u, lift, d - 0.3)
    if u < lift:
        x, y = 480, FLOOR + 10
    else:
        x = lerp(500, 820, eio(q)); y = lerp(FLOOR + 10, 820, eio(prog(u, go, d - 0.2)))
    ps = bob(x=x, y=y, s=0.4 * (1 - 0.6 * prog(u, d - 0.8, d)), look=(1, -0.4), t=t, sy=lerp(0.3, 1.0, eo(prog(u, lift - 0.3, lift + 0.4))),
             arm_l=-1.2, arm_r=1.4, leg_l=0.4 * math.sin(t * 8), leg_r=-0.4 * math.sin(t * 8))
    w.append(SHD(ps, 1.0, prog(u, lift, lift + 0.5)))
    if u > lift:
        SCR.append(lambda c: WT(c, "SCHLEICH… SCHLEICH…", 540, 1450, 90 * pop_in(u, lift), rgb("E1D4FF"), t, sw=14))
    label(u, t, go, "MITTEN IN DER NACHT…", "DER SCHATTEN HAUT AB!", AURA)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.02, 0.02, 0.12), 0.4)],
                cam=dict(z=lerp(0.92, 1.05, eio(prog(u, 0, d))), fx=lerp(420, 700, eio(q)), fy=lerp(1100, 900, eio(q))))


def S3(t, u, d):
    """Weihnachtsmarkt: Bob im Schlafanzug rennt dem Schatten hinterher."""
    w, ui = [], []
    off = u * 700
    w.append(lambda c: market_scene(c, t, off=off, dusk=1.0))
    ps = bob(x=860 + 30 * math.sin(t * 3), y=FLOOR - 30, s=0.36, look=(1, 0), t=t)
    walk(ps, t, 20, 0.6)
    w.append(SHD(ps, 1.0, 1.0))
    pb = pbob(x=330, y=FLOOR + 40, look=(1, -0.2), mouth="o", ma=1.4, es=1.2, brow_up=20, t=t)
    walk(pb, t, 20, 0.6)
    pb["arm_l"] = -2.0; pb["arm_r"] = 1.8 + 0.4 * math.sin(t * 20)
    w.append(PJB(pb))
    ui.append(lambda c: speed_lines(c, t, 0.4, cx=540, cy=FLOOR - 300))
    if u > F(3, 0.3):
        SCR.append(lambda c: say(c, 330, 760, ["WARTE!!"], pop_in(u, F(3, 0.3)), tail=(0, 1), size=78, col=WHITE))
    label(u, t, F(3, 0.5), "IM SCHLAFANZUG…", "QUER ÜBER DEN WEIHNACHTSMARKT!", RED, b_size=84)
    return dict(world=w, ui=ui, cam=dict(z=0.88, fx=560, fy=1100 + 10 * math.sin(t * 20)))


def S4(t, u, d):
    """Schatten schnappt die Lichterkette, Kevin zeigt auf Bob."""
    w, ui = [], []
    grab = F(4, 0.25); kev_t = F(4, 0.62)
    w.append(lambda c: market_scene(c, t, off=400, dusk=1.0))
    gk = eo(prog(u, grab, grab + 0.6))
    # Lichterkette: an der Bude, dann vom Schatten weggezogen
    sx_ = lerp(640, 1150, eio(prog(u, grab + 0.4, d)))
    ps = bob(x=sx_, y=FLOOR - 30, s=0.36, look=(1, -0.3), t=t, arm_l=-0.3, arm_r=2.6, smile_sh=True)
    if u > grab + 0.4:
        walk(ps, t, 18, 0.5); ps["arm_r"] = 2.6
    hx, hy = hand_pos(ps, 1)
    w.append(lambda c: string_lights(c, t, [(80, 760), (lerp(560, hx, gk), lerp(760, hy, gk))], sag=lerp(60, 160, gk), n=10, seed=1))
    w.append(SHD(ps, 1.0, 1.0))
    pb = pbob(x=230, y=FLOOR + 40, look=(1, -0.2), mouth="o", ma=1.2, es=1.2, t=t, arm_l=-0.3, arm_r=0.3)
    pk = kevin(x=560, y=FLOOR + 60, s=0.42, look=(-1, 0) if u > kev_t else (1, -0.3), mirror=u > kev_t, mouth="o" if u > kev_t else "grin", ma=1.4,
               brow=0.8 * (u > kev_t), rage=0.4 * (u > kev_t), arm_l=-0.3, arm_r=0.3 + 1.6 * (u > kev_t), t=t)
    w.append(PJB(pb)); w.append(A_(pk))
    if u > grab:
        SCR.append(lambda c: WT(c, "SCHNAPP!", 860, 820, 120 * pop_in(u, grab), YEL, t, sw=16))
    if u > kev_t:
        SCR.append(lambda c: say(c, 540, 1080, ["BOB WAR'S!"], pop_in(u, kev_t), tail=(0.1, 1), size=74, col=rgb("E0FFE0"), txtcol=rgb("1E7F3A")))
    label(u, t, kev_t, "DER SCHATTEN KLAUT LICHTER…", "KEVIN DENKT, BOB WAR'S!", GREEN, a_size=88)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[4] + grab, 0.1)],
                cam=dict(z=lerp(0.85, 0.95, eio(prog(u, 0, d))), fx=lerp(640, 420, eio(prog(u, kev_t - 0.3, kev_t + 0.4))), fy=1080))


def S5(t, u, d):
    """Verfolgungsjagd: Kevin + Stadtvolk jagen Bob durch die verschneite Straße."""
    w, ui = [], []
    off = u * 900
    w.append(lambda c: (town(c, t, snow=1.0, night=1.0, off=off), snowfall(c, t, 1.0, 40, big=1.5)))
    pb = pbob(x=820, y=FLOOR + 40, look=(-1, -0.2), mouth="o", ma=1.5, es=1.4, brow_up=30, t=t)
    walk(pb, t, 22, 0.65); pb["arm_l"] = -2.6; pb["arm_r"] = 2.6
    hunters = []
    for j in range(4):
        p = bob(x=-40 + j * 150 + 20 * math.sin(t * 3 + j), y=FLOOR + 50 + (j % 2) * 30, s=0.34, body=FOLK[j], look=(1, 0), mouth="o", ma=1.4, brow=0.9, rage=0.5, t=t, cap=j == 2)
        walk(p, t + j * 0.3, 20, 0.6)
        hunters.append(p)
    pk = kevin(x=430 + 15 * math.sin(t * 4), y=FLOOR + 60, s=0.4, look=(1, 0), mouth="o", ma=1.6, brow=1.0, rage=0.8, t=t)
    walk(pk, t, 22, 0.6); pk["arm_r"] = 2.8
    for p in hunters:
        w.append(A_(p))
        hx, hy = hand_pos(p, 1)
        w.append(lambda c, hx=hx, hy=hy, p=p: broom_fork(c, hx, hy, 0.4 + 0.2 * math.sin(t * 10)))
    w.append(A_(pk)); w.append(PJB(pb))
    ui.append(lambda c: speed_lines(c, t, 0.35, cx=540, cy=FLOOR - 300))
    for k, f in enumerate((0.1, 0.32)):
        if u > F(5, f):
            SCR.append(lambda c, f=f, k=k: WT(c, "DIEB!", 300 + k * 260, 760 + k * 140, 140 * pop_in(u, F(5, f)), RED, t, sw=18))
    if u > F(5, 0.6):
        SCR.append(lambda c: WT(c, "HILFEEE!", 800, 1100, 110 * pop_in(u, F(5, 0.6)), YEL, t, sw=16))
    label(u, t, F(5, 0.5), "„DIEB! DIEB!“", "DIE HALBE STADT JAGT BOB!", RED)
    return dict(world=w, ui=ui, cam=dict(z=0.82, fx=560, fy=1120, rot=0.015 * math.sin(t * 12)))


def S6(t, u, d):
    """Dächerjagd: Schatten springt von Schornstein zu Schornstein, Bob balanciert hinterher."""
    w, ui = [], []
    off = u * 380
    w.append(lambda c: roofs(c, t, off))
    # Schatten springt zwischen Schornsteinen
    hop = 0.9
    j = int(u / hop); ph = (u % hop) / hop
    k0 = int(math.floor((off + 420) / 420))
    x0, y0 = chim_top(k0 + j % 2, off)
    x1, y1 = chim_top(k0 + j % 2 + 1, off)
    sx_ = lerp(x0, x1, ph); sy_ = lerp(y0, y1, ph) - 260 * math.sin(ph * math.pi)
    sx_ = clamp(sx_, 100, 1000)
    ps = bob(x=sx_, y=sy_, s=0.38, look=(1, -0.3), t=t, arm_l=-2.4, arm_r=2.4, leg_l=0.6, leg_r=-0.6, smile_sh=True)
    w.append(SHD(ps, 1.0, 1.0))
    bx = 260
    pb = pbob(x=bx, y=ROOFY + 40 + 20 * math.sin(t * 7), s=0.36, look=(1, -0.5), mouth="wavy", ma=1.2, es=1.3, brow=0.8,
              rot=0.12 * math.sin(t * 5), arm_l=-1.6 + 0.4 * math.sin(t * 9), arm_r=1.6 - 0.4 * math.sin(t * 9), t=t)
    walk(pb, t, 14, 0.4); pb["arm_l"] = -1.6 + 0.4 * math.sin(t * 9); pb["arm_r"] = 1.6 - 0.4 * math.sin(t * 9)
    w.append(PJB(pb))
    ui.append(lambda c: snowfall(c, t, 0.8, 30, big=1.5))
    if u > F(6, 0.35):
        SCR.append(lambda c: WT(c, "HOPP! HOPP!", 540, 820, 120 * pop_in(u, F(6, 0.35)), AURA, t, sw=16))
    if u > F(6, 0.7):
        SCR.append(lambda c: WT(c, "WACKEL…", 300, 1450, 100 * pop_in(u, F(6, 0.7)), WHITE, t, sw=14))
    label(u, t, F(6, 0.35), "ÜBER DIE DÄCHER…", "VON SCHORNSTEIN ZU SCHORNSTEIN!", AURA, b_size=84)
    return dict(world=w, ui=ui, cam=dict(z=0.85, fx=560, fy=1100, rot=0.01 * math.sin(t * 3)))


def S7(t, u, d):
    """Stadtrand: Schatten bleibt vor kleinem dunklem Haus stehen."""
    w, ui = [], []
    stop = F(7, 0.4)
    w.append(lambda c: edge_house(c, t, lit=0.0))
    q = eo(prog(u, 0, stop))
    ps = bob(x=lerp(-100, 400, q), y=FLOOR - 40, s=0.36, look=(1, -0.4), t=t)
    if u < stop:
        walk(ps, t, 16, 0.5)
    else:
        ps["arm_r"] = 2.2 + 0.2 * math.sin(t * 6)
    w.append(SHD(ps, 1.0, 1.0))
    pb = pbob(x=lerp(-400, 180, eo(prog(u, 0.3, stop + 0.8))), y=FLOOR + 30, look=(1, -0.3), mouth="o" if u > stop else "line", ma=1.0, es=1.1, t=t,
              arm_l=-0.3, arm_r=0.3, sy=1.0 - 0.06 * math.sin(t * 4))
    if u < stop + 0.8:
        walk(pb, t, 16, 0.5)
    else:
        pb["arm_l"] = -0.6; pb["arm_r"] = 0.6
    w.append(PJB(pb))
    if u > stop:
        SCR.append(lambda c: WT(c, "HIER?", 640, 820, 140 * pop_in(u, stop), WHITE, t, sw=18))
    label(u, t, stop, "AM STADTRAND…", "EIN KLEINES, DUNKLES HAUS.", rgb("C9D6FF"))
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.02, 0.02, 0.12), 0.35)],
                cam=dict(z=lerp(0.72, 0.9, eio(prog(u, 0, d))), fx=lerp(520, 560, eio(prog(u, 0, d))), fy=lerp(1050, 1000, eio(prog(u, 0, d)))))


def S8(t, u, d):
    """Frau Winter sitzt allein im dunklen Zimmer, kein Baum, kein Licht."""
    w, ui = [], []
    alone = F(8, 0.5)
    w.append(lambda c: cozy_room(c, t, tree=False, dark=0.65))
    po = oma(x=270, y=FLOOR - 150, sit=1.0, look=(0.5, 0.4), mouth="frown", ma=0.6, brow=-0.4, arm_l=-0.5, arm_r=0.5, t=t, blink=0.7 + 0.3 * (math.sin(t * 2) > -0.9))
    w.append(OM(po)); w.append(lambda c: armchair_front(c))
    # leere Ecke, wo der Baum stehen könnte
    ui.append(lambda c: (line(c, [(700, FLOOR - 20), (960, FLOOR - 20)], 6, WHITE, 0.25)))
    # Teetasse dampft
    w.append(lambda c: (rrect(c, 520, FLOOR - 200, 120, 200, 12), fill_out(c, WOOD, 6), rrect(c, 545, FLOOR - 270, 70, 70, 14), fill_out(c, WHITE, 5)))
    if u > alone:
        SCR.append(lambda c: WT(c, "GANZ ALLEIN…", 540, 820, 110 * pop_in(u, alone), rgb("C9D6FF"), t, sw=14))
    else:
        SCR.append(lambda c: text_out(c, "FRAU WINTER", 540, 820, 100 * pop_in(u, 0.3), rgb("D1C4E9"), sw=14))
    label(u, t, alone, "DORT WOHNT FRAU WINTER…", "OHNE BAUM, OHNE LICHT.", rgb("C9D6FF"))
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.02, 0.02, 0.15), 0.45)],
                cam=dict(z=lerp(0.85, 1.05, eio(prog(u, 0, d))), fx=lerp(540, 380, eio(prog(u, 0, d))), fy=1100))


def S9(t, u, d):
    """Frau Winter steht im Lampenlicht – an der Wand: kein Schatten. Rückblende mit ihrem alten Schatten."""
    w, ui = [], []
    gone = F(9, 0.5)
    w.append(lambda c: cozy_room(c, t, tree=False, dark=0.45))
    w.append(lambda c: (line(c, [(160, FLOOR), (160, FLOOR - 520)], 10), c.new_path(), c.move_to(90, FLOOR - 520), c.line_to(230, FLOOR - 520), c.line_to(200, FLOOR - 640), c.line_to(120, FLOOR - 640), c.close_path(), fill_out(c, YEL, 6),
                        glow(c, 160, FLOOR - 560, 420, (1, 0.85, 0.4), 0.7)))
    po = oma(x=420, y=FLOOR + 20, look=(1, -0.3), mouth="frown", ma=0.8, brow=-0.6, tears=0.7 * prog(u, gone, gone + 0.6), tt=t, arm_l=-0.3, arm_r=0.3, t=t)
    # Rückblende: ihr Schatten verblasst an der Wand
    fade_ = 1.0 - prog(u, 0.3, gone)
    q = dict(po); q["x"] = 640; q["y"] = FLOOR - 60; q["s"] = 0.52; q["mirror"] = True
    w.append(lambda c: shade(c, q, 0.9 * fade_, 0.6 * fade_))
    if u > gone:
        w.append(lambda c: (c.save(), c.set_dash([24, 18]), rrect(c, 640 - 120, FLOOR - 520, 240, 460, 90), c.set_source_rgba(1, 1, 1, 0.35 * prog(u, gone, gone + 0.5)), c.set_line_width(6), c.stroke(), c.restore()))
    w.append(OM(po))
    if u > gone:
        SCR.append(lambda c: WT(c, "VERSCHWUNDEN…", 640, 820, 110 * pop_in(u, gone), rgb("8FE3FF"), t, sw=14))
        ui.append(lambda c: text_out(c, "?", 640, FLOOR - 260, 160 * pop_in(u, gone + 0.3), WHITE, 0.6, sw=10))
    label(u, t, gone, "IHR EIGENER SCHATTEN…", "IST SEIT JAHREN WEG!", rgb("8FE3FF"))
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.02, 0.02, 0.15), 0.4 + 0.2 * prog(u, gone, d))],
                cam=dict(z=lerp(0.9, 1.05, eio(prog(u, 0, d))), fx=540, fy=1080))


def S10(t, u, d):
    """Schatten hängt Lichterkette ans Fenster und klopft dreimal."""
    w, ui = [], []
    hang0 = 0.2; hang1 = F(10, 0.55); knock = F(10, 0.65)
    lk = prog(u, hang0, hang1)
    w.append(lambda c: edge_house(c, t, lit=0.0, lights_k=lk))
    if u < hang1:
        ps = bob(x=lerp(400, 630, lk), y=FLOOR - 120 - 60 * abs(math.sin(t * 6)), s=0.34, look=(0, -0.8), t=t, arm_l=-2.6, arm_r=2.6)
    else:
        ps = bob(x=lerp(630, 780, eo(prog(u, hang1, knock))), y=FLOOR - 40, s=0.34, look=(1, -0.2), t=t, arm_l=-0.3,
                 arm_r=1.6 + 0.5 * math.sin(max(0, u - knock) * 18) * (u > knock), smile_sh=True)
    w.append(SHD(ps, 1.0, 1.0))
    pb = pbob(x=200, y=FLOOR + 30, look=(1, -0.3), mouth="smile", ma=1.0, es=1.1, t=t, arm_l=-0.3, arm_r=0.3)
    w.append(PJB(pb))
    ui.append(lambda c: knock_fx(c, 850, FLOOR - 220, u, knock))
    if u > knock:
        for k in range(3):
            if u > knock + k * 0.35:
                SCR.append(lambda c, k=k: WT(c, "KLOPF!", 400 + k * 200, 780 + k * 110, 110 * pop_in(u, knock + k * 0.35), YEL, t, sw=16))
    label(u, t, knock, "DIE LICHTERKETTE ANS FENSTER…", "UND DREIMAL KLOPFEN!", YEL, a_size=84)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.85, 1.0, eio(prog(u, 0, d))), fx=lerp(480, 680, eio(prog(u, hang1, d))), fy=lerp(980, 1060, eio(prog(u, hang1, d)))))


def S11(t, u, d):
    """Tür geht auf, warmes Licht, Frau Winter lächelt – Freudentränen."""
    w, ui = [], []
    op = F(11, 0.15); sm = F(11, 0.5)
    dk = eo(prog(u, op, op + 0.6))
    w.append(lambda c: edge_house(c, t, lit=0.3 + 0.7 * dk, door=dk, lights_k=1.0))
    po = oma(x=760, y=FLOOR - 40, s=0.4, look=(-0.6, 0) if u < sm else (-0.4, -0.2), mirror=True, mouth="o" if u < sm else "smile", ma=1.3,
             happy=u > sm + 0.4, tears=0.6 * (u > sm), tt=t, blush=prog(u, sm, sm + 0.5), arm_l=-0.3, arm_r=0.3 + 1.6 * prog(u, sm, sm + 0.5))
    if u > op:
        w.append(OM(po))
    ps = bob(x=560, y=FLOOR - 40, s=0.34, look=(1, -0.2), t=t, arm_l=-0.3, arm_r=0.3, smile_sh=True, happy=u > sm)
    w.append(SHD(ps, 1.0, 1.0))
    if u > sm:
        ui.append(lambda c: hearts_burst(c, t, ST[11] + sm + 0.2, 760, FLOOR - 400, 8))
        SCR.append(lambda c: WT(c, "SIE LÄCHELT!", 540, 820, 130 * pop_in(u, sm), rgb("FFB3D9"), t, sw=16))
    label(u, t, sm, "FRAU WINTER ÖFFNET…", "ZUM ERSTEN MAL SEIT JAHREN!", rgb("FFB3D9"), b_size=90)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.95, 1.25, eio(prog(u, op, d))), fx=lerp(600, 740, eio(prog(u, op, d))), fy=lerp(1050, 1000, eio(prog(u, op, d)))))


def S12(t, u, d):
    """Bob versteht: Hand in Hand mit seinem Schatten unter dem Sternenhimmel, Gedankenwolke mit Herz-Haus."""
    w, ui = [], []
    aha = F(12, 0.45)
    w.append(lambda c: (sky(c, NIGHTSKY, NIGHT2), stars(c, t, 1.0, seed=9, n=50), moon(c, 840, 300, 90),
                        c.rectangle(-900, FLOOR - 40, W + 1800, H + 900), c.set_source_rgb(*SNOW), c.fill()))
    pb = pbob(x=380, y=FLOOR + 30, s=0.46, look=(0.6, -0.3), mouth="smile" if u < aha else "grin", ma=1.0, happy=u > aha, blush=0.6, t=t, arm_l=-0.3, arm_r=1.0)
    ps = bob(x=700, y=FLOOR + 30, s=0.46, look=(-0.6, -0.3), mirror=True, t=t, arm_l=-0.3, arm_r=1.0, smile_sh=True, happy=u > aha)
    w.append(SHD(ps, 1.0, 1.0)); w.append(PJB(pb))
    if u > aha:
        hx, hy = head_pos(pb)

        def inner(cc):
            cc.save(); cc.scale(0.35, 0.35)
            for k in range(5):
                p = bob(x=-480 + k * 240, y=420, s=0.55, body=[RED, rgb("FF8FB1"), rgb("F5C542"), rgb("5DBB63"), OMA][k], happy=True, mouth="grin", arm_l=-2.3, arm_r=2.3)
                draw_bob(cc, p)
            cc.restore()
            heart(cc, 0, -60, 1.0 + 0.1 * math.sin(t * 6), PINK)
        ui.append(lambda c: think_cloud(c, 540, 840, 280, 190, prog(u, aha, aha + 0.6), hx + 60, hy - 140, inner))
        ui.append(lambda c: [sparkle(c, 540 + 260 * math.cos(t * 1.5 + k * 1.3), 1050 + 120 * math.sin(t * 2 + k), 22, 0.8) for k in range(5)])
        SCR.append(lambda c: WT(c, "NIEMAND ALLEIN!", 540, 1450, 120 * pop_in(u, aha + 0.4), rgb("FFB3D9"), t, sw=16))
    else:
        SCR.append(lambda c: WT(c, "AH…", 540, 1450, 120 * pop_in(u, 0.4), WHITE, t, sw=14))
    label(u, t, aha, "DA VERSTEHT BOB…", "DAS WAR DER WUNSCH!", rgb("FFB3D9"))
    return dict(world=w, ui=ui, cam=dict(z=lerp(1.0, 0.92, eio(prog(u, 0, d))), fx=540, fy=lerp(1100, 1000, eio(prog(u, aha, d)))))


def S13(t, u, d):
    """Feier bei Frau Winter: Baum, Mama, Lena, verlegener Kevin, Konfetti."""
    w, ui = [], []
    party = F(13, 0.55)
    w.append(lambda c: cozy_room(c, t, tree=True, dark=0.1))
    w.append(lambda c: string_lights(c, t, [(-100, 140), (540, 170), (1180, 140)], sag=60, n=14, seed=3))
    hop = lambda k: abs(math.sin(t * 7 + k)) * 30 * (u > party)
    po = oma(x=250, y=FLOOR + 20 - hop(0), happy=True, mouth="grin", blush=0.8, arm_l=-2.2 * (u > party) - 0.3, arm_r=2.2 * (u > party) + 0.3, t=t)
    pm = mama(x=430, y=FLOOR + 40 - hop(1), s=0.42, happy=True, mouth="grin", arm_l=-2.3, arm_r=2.3, t=t)
    pl = lena(x=600, y=FLOOR + 50 - hop(2), s=0.34, happy=True, mouth="grin", arm_l=-2.3, arm_r=2.3, t=t)
    pk = kevin(x=1000, y=FLOOR + 50, s=0.36, look=(-0.6, 0.5), mirror=True, mouth="wavy", blush=1.0, brow=-0.3, t=t,
               arm_l=-0.3 - 2.0 * (u > party + 0.5), arm_r=0.3 + 2.0 * (u > party + 0.5))
    pb = pbob(x=780, y=FLOOR + 50 - hop(3), s=0.38, happy=True, mouth="grin", arm_l=-2.4, arm_r=2.4, t=t)
    w.append(OM(po)); w.append(lambda c: draw_mama(c, pm, 0.0)); w.append(A_(pl)); w.append(PJB(pb)); w.append(A_(pk))
    if u > 0.5:
        SCR.append(lambda c: say(c, 860, 900, ["Sorry, Bob…"], pop_in(u, 0.6), tail=(0.4, 1), size=56, col=rgb("E0FFE0"), txtcol=rgb("1E7F3A")))
    if u > party:
        ui.append(lambda c: confetti(c, t, ST[13] + party))
        SCR.append(lambda c: WT(c, "FROHE WEIHNACHTEN!", 540, 1450, 100 * pop_in(u, party), YEL, t, sw=16))
    label(u, t, party, "MAMA, LENA, SOGAR KEVIN…", "ALLE FEIERN ZUSAMMEN!", YEL)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[13] + party, 0.1)],
                cam=dict(z=lerp(0.8, 0.88, eio(prog(u, 0, d))), fx=560, fy=1080))


def S14(t, u, d):
    """Kerze wird angezündet – an der Wand wächst plötzlich wieder ein Schatten."""
    w, ui = [], []
    lit = F(14, 0.3); rise = F(14, 0.6)
    w.append(lambda c: cozy_room(c, t, tree=True, dark=0.35))
    w.append(lambda c: (rrect(c, 430, FLOOR - 260, 220, 260, 12), fill_out(c, WOOD, 6)))
    w.append(lambda c: magic_candle(c, 540, FLOOR - 260, 0.45, t, flare=prog(u, lit, lit + 0.5), face=False, a=1.0))
    po = oma(x=300, y=FLOOR + 30, look=(1, -0.2) if u < rise else (1, -0.7), mouth="smile" if u < rise else "o", ma=1.4, es=1.0 + 0.3 * (u > rise),
             arm_l=-0.3, arm_r=1.4 * (u < rise + 0.3) + 0.3, t=t, brow_up=30 * (u > rise))
    k = eo(prog(u, rise, rise + 1.0))
    q = dict(po); q["x"] = 720; q["y"] = FLOOR - 40; q["s"] = 0.44 + 0.12 * k; q["sy"] = max(0.05, k); q["mirror"] = True; q["look"] = (-1, 0)
    q["mouth"] = "smile"
    if u > rise:
        w.append(lambda c: shade(c, q, 1.0, 1.0))
    w.append(OM(po))
    if u > rise:
        SCR.append(lambda c: WT(c, "EIN SCHATTEN?!", 540, 820, 130 * pop_in(u, rise), AURA, t, sw=16))
    elif u > lit:
        SCR.append(lambda c: WT(c, "PFFT!", 540, 820, 110 * pop_in(u, lit), rgb("FFB36B"), t, sw=14))
    label(u, t, rise, "DIE KERZE BRENNT…", "PLÖTZLICH: WIEDER EIN SCHATTEN!", AURA, b_size=84)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[14] + rise, 0.15), lambda c: vignette(c, (0.05, 0.02, 0.15), 0.3)],
                cam=dict(z=lerp(0.9, 1.05, eio(prog(u, rise - 0.5, d))), fx=lerp(480, 620, eio(prog(u, rise - 0.5, d))), fy=1060,
                         rot=0.02 * math.sin(t * 35) * (rise < u < rise + 0.5)))


def S15(t, u, d):
    """TWIST: Die zwei Schatten fallen sich um den Hals, tanzen – beste Freunde."""
    w, ui = [], []
    hug = F(15, 0.25); best = F(15, 0.6)
    w.append(lambda c: cozy_room(c, t, tree=True, dark=0.25))
    k = eo(prog(u, 0.1, hug))
    spin = (u > best) * (t * 3)
    cx = 600
    r = lerp(240, 90, k)
    x1 = cx - r * math.cos(spin); x2 = cx + r * math.cos(spin)
    ps = bob(x=x1, y=FLOOR - 20 - abs(math.sin(t * 7)) * 40 * (u > best), s=0.42, look=(1, 0), t=t, arm_l=-0.3, arm_r=0.3 + 1.9 * k, happy=u > hug, smile_sh=True)
    po_sh = oma(x=x2, y=FLOOR - 20 - abs(math.sin(t * 7 + 1)) * 40 * (u > best), s=0.42, look=(-1, 0), mirror=True, t=t, arm_l=-0.3, arm_r=0.3 + 1.9 * k, happy=u > hug)
    po_sh["smile_sh"] = True
    w.append(SHD(ps, 1.0, 1.0)); w.append(SHD(po_sh, 1.0, 1.0))
    pb = pbob(x=200, y=FLOOR + 60, s=0.36, look=(1, -0.2), mouth="o" if u < best else "grin", ma=1.4, es=1.2, happy=u > best + 0.4, arm_l=-0.3 - 2.0 * (u > best), arm_r=0.3 + 2.0 * (u > best), t=t)
    po = oma(x=960, y=FLOOR + 60, s=0.38, mirror=True, look=(-1, -0.2), mouth="grin", happy=u > best, tears=0.6, tt=t, arm_l=-0.3, arm_r=0.3 + 1.5 * (u > best), t=t)
    w.append(PJB(pb)); w.append(OM(po))
    if u > hug:
        ui.append(lambda c: hearts_burst(c, t, ST[15] + hug, cx, FLOOR - 460, 10))
        SCR.append(lambda c: WT(c, "KNUDDEL!", 540, 820, 130 * pop_in(u, hug), PINK, t, sw=16))
    if u > best:
        ui.append(lambda c: [heart(c, cx + 300 * math.cos(t * 2 + j * 1.25), FLOOR - 500 + 160 * math.sin(t * 2 + j * 1.25), 0.5, PINK, 0.8) for j in range(5)])
        SCR.append(lambda c: WT(c, "BESTE FREUNDE!", 540, 1450, 130 * pop_in(u, best), YEL, t, sw=18))
    label(u, t, best, "IHR SCHATTEN IST ZURÜCK…", "UND KENNT BOBS SCHATTEN!", YEL)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[15] + best, 0.1)],
                cam=dict(z=lerp(0.95, 0.85, eio(prog(u, best, d))), fx=560, fy=lerp(1000, 1080, eio(prog(u, best, d)))))


def S16(t, u, d):
    schreib = F(16, 0.55)
    folge = F(16, 0.82)
    w = [lambda c: (cozy_room(c, t, tree=True, dark=0.3), string_lights(c, t, [(-100, 140), (540, 170), (1180, 140)], sag=60, n=14, seed=3))]
    kq = prog(u, 0, 0.3)

    def endcard(c):
        c.set_source_rgba(0.04, 0.05, 0.15, 0.72 * kq); c.paint()
        s1 = max(0.001, eback(prog(u, 0.05, 0.35)))
        text_out(c, "Was würde DEIN", 540, 430, 92 * s1, WHITE, sw=14)
        text_out(c, "Schatten sich", 540, 550, 92 * s1, AURA, sw=14)
        text_out(c, "wünschen?", 540, 680, 112 * s1, YEL, sw=16)
        s2 = max(0.001, eback(prog(u, 0.4, 0.7)))
        pk = pbob(x=380, y=1260, s=0.3 * s2, look=(0.5, -0.2), mouth="grin", ma=1.3, happy=True, arm_l=-0.3, arm_r=2.3, t=t)
        pyjama(c, pk)
        ps = bob(x=700, y=1260, s=0.3 * s2, look=(-0.5, -0.2), mirror=True, arm_l=-0.3, arm_r=2.3 + 0.3 * math.sin(t * 10), t=t, smile_sh=True)
        shade(c, ps, 1.0, 1.0)
        text_out(c, "Schreib's in die Kommentare!", 540, 1360, 56 * max(0.001, eback(prog(u, schreib, schreib + 0.3))), YEL)
        s4 = max(0.001, eback(prog(u, folge, folge + 0.3)))
        pul = 1 + 0.06 * math.sin(max(0, u - folge - 0.3) * 8)
        c.save(); c.translate(540, 1500); c.scale(s4 * pul, s4 * pul)
        rrect(c, -330, -75, 660, 150, 75); fill_out(c, RED, 8)
        c.restore()
        text_out(c, "+ Folge Bob", 540, 1525, 72 * s4 * pul, WHITE, sw=10)
    return dict(world=w, ui=[], cam=dict(z=0.85, fx=540, fy=1100), post=[endcard])


FNS = [S0, S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16]
IMPACTS += [(FA(0, 0.35), 0.4), (FA(1, 0.5), 0.2), (FA(4, 0.25), 0.4), (FA(4, 0.62), 0.3), (FA(5, 0.1), 0.4), (FA(5, 0.32), 0.3),
            (FA(10, 0.65), 0.2), (FA(13, 0.55), 0.3), (FA(14, 0.6), 0.5), (FA(15, 0.6), 0.4)]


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
        os.makedirs("stills48", exist_ok=True)
        for ts in sys.argv[2:]:
            render_png(float(ts), f"stills48/f_{float(ts):05.2f}.png")
    elif sys.argv[1] == "st":
        print(ST, DUR)
    else:
        render_range(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
