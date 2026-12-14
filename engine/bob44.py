#!/usr/bin/env python3
"""Was wäre, wenn jedes Lachen dich ein Stück in die Luft schweben lässt? (>60 s)

Neu: Frühstücksküche mit Zimmerdecke + Lampe, Papa mit Witz-Sprechblase, Bob klebt an der Decke,
Stadtbus mit offener Dachluke, Flug über bunte Dächer mit Wolken, Taubenschwarm (Taube landet auf dem Kopf),
Gedankenwolke mit davonfliegendem Luftballon, Kinderzimmer mit Schild „LACHEN VERBOTEN“,
Stadtfest mit Wimpelketten, Buden und Heißluftballon (Mia im Korb), reißendes Seil, Kirchturm,
Kevins Grimassen, Rettung am Seil, jubelnde Menge – Twist: die ganze Stadt schwebt."""
import sys, os, math, random, subprocess
import cairo
import bob as B
from bob import (W, H, FPS, FLOOR, rgb, clamp, lerp, prog, eo, ei, eio, eback, bob, walk, draw_bob,
                 sparkle, heart, text_out, rrect, fill_out, line, background, head_pos, hearts_burst,
                 star, OUT, WHITE, YEL, GOLD, GREEN, GREY, RED, BLUE, PINK, TEAR, SKIN, FONT)
from bob3 import sweat
from bob4 import clouds
from bob12 import vignette, table
from bob13 import flash
from bob14 import say, pop_in, wobble_text, flying_bird, bird
from bob25 import lerp_c
from bob30 import bus_bg, bus_seat, CROWD
from bob32 import kitchen_bg, milk
from bob35 import sky, puff, X, hand_pos, lena, think_cloud, HOUSES
from bob37 import kevin, mia, clock_tower
from bob38 import dad
from bob41 import speed_lines

try:
    from vo44_segments import SEGS
except Exception:
    SEGS = [(i * 4.0, i * 4.0 + 3.8) for i in range(17)]

NS = len(SEGS)
PADS = [0.6] * (NS - 1) + [1.8]
PADS[2] = 0.7; PADS[4] = 0.7; PADS[10] = 0.7; PADS[12] = 0.8; PADS[15] = 0.9
VO_DELAY = 0.05
ST = [0.0]
for (a, b), pd in zip(SEGS, PADS):
    ST.append(round(ST[-1] + (b - a) + pd, 2))
DUR = ST[-1]


def F(i, f):
    return VO_DELAY + f * (SEGS[i][1] - SEGS[i][0])


def FA(i, f):
    return ST[i] + F(i, f)


SKY1 = rgb("5BB8F5"); SKY2 = rgb("CFEFFF"); PIGEON = rgb("9AA3B5"); PIGEON2 = rgb("6E7891")
CEIL_Y = 430


def glow(c, x, y, r, col=(1, 0.9, 0.5), a=1.0):
    if a <= 0.01 or r <= 1:
        return
    g = cairo.RadialGradient(x, y, 0, x, y, r)
    g.add_color_stop_rgba(0, *col, 0.7 * a); g.add_color_stop_rgba(0.4, *col, 0.25 * a); g.add_color_stop_rgba(1, *col, 0)
    c.new_path(); c.arc(x, y, r, 0, 2 * math.pi); c.set_source(g); c.fill()


# ------------------------------------------------------------------ Requisiten
def haha(c, t, x, y, k=1.0, txt="HA", col=YEL, n=4, size=70, seed=0):
    """aufsteigende HA-HA-Wörter."""
    if k <= 0.01:
        return
    for j in range(n):
        ph = (t * 0.9 + j / n + seed * 0.13) % 1
        xx = x + 120 * math.sin(j * 2.3 + seed) + 30 * math.sin(t * 4 + j)
        yy = y - ph * 420
        text_out(c, txt, xx, yy, size * (0.7 + 0.5 * math.sin(ph * math.pi)), col, k * (1 - ph) * 1.0, sw=10)


def ceiling(c, t, lamp_sw=0.0):
    c.rectangle(-900, -900, W + 1800, CEIL_Y + 900); c.set_source_rgb(*rgb("F7F1E3")); c.fill()
    line(c, [(-900, CEIL_Y), (W + 900, CEIL_Y)], 8)
    rrect(c, -900, CEIL_Y - 10, W + 1800, 24, 6); fill_out(c, rgb("E7D3A8"), 5)
    # Lampe
    a = 0.25 * math.sin(t * 6) * lamp_sw
    c.save(); c.translate(760, CEIL_Y - 110); c.rotate(a)
    line(c, [(0, 110), (0, 160)], 6)
    c.new_path(); c.move_to(-90, 240); c.curve_to(-80, 150, 80, 150, 90, 240); c.close_path(); fill_out(c, rgb("FF9F43"), 7)
    c.new_path(); c.arc(0, 250, 22, 0, 2 * math.pi); c.set_source_rgb(*YEL); c.fill()
    c.restore()


def kitchen(c, t, lamp_sw=0.0):
    kitchen_bg(c, t)
    ceiling(c, t, lamp_sw)
    table(c, 560, 640, FLOOR - 330)
    # Frühstück auf dem Tisch
    for k, col in enumerate((rgb("FFFFFF"), rgb("FFD3E0"))):
        x = 420 + k * 260
        c.new_path(); c.move_to(x - 70, FLOOR - 375); c.curve_to(x - 60, FLOOR - 320, x + 60, FLOOR - 320, x + 70, FLOOR - 375); c.close_path(); fill_out(c, col, 6)
    rrect(c, 560 - 40, FLOOR - 470, 80, 110, 10); fill_out(c, rgb("FFF7E0"), 6)


def town_bg(c, t, off=0.0):
    sky(c, SKY1, SKY2)
    clouds(c, t * 30 + off, 2.0, 4, -200)
    for k in range(-2, 9):
        hx = k * 260 + 60 - (off * 0.5) % 260
        hh = 360 + 110 * ((k * 7) % 3)
        rrect(c, hx - 110, FLOOR - 40 - hh, 220, hh + 40, 0); fill_out(c, HOUSES[k % 6], 7)
        c.new_path(); c.move_to(hx - 135, FLOOR - 40 - hh); c.line_to(hx, FLOOR - 160 - hh); c.line_to(hx + 135, FLOOR - 40 - hh); c.close_path(); fill_out(c, rgb("B5655A"), 7)
        for wy in range(int(FLOOR - hh + 10), int(FLOOR - 140), 120):
            rrect(c, hx - 55, wy, 40, 60, 8); fill_out(c, rgb("FFF6D6"), 4)
            rrect(c, hx + 15, wy, 40, 60, 8); fill_out(c, rgb("FFF6D6"), 4)
    c.rectangle(-900, FLOOR - 40, W + 1800, H + 900); c.set_source_rgb(*rgb("7CC46B")); c.fill()
    line(c, [(-900, FLOOR - 40), (W + 900, FLOOR - 40)], 6)


def roofs_below(c, t, h, off=0.0):
    """Blick von oben: Dächer weit unten, h = Höhe (0..1)."""
    top = lerp_c(SKY1, rgb("2F6FD0"), h * 0.6)
    c.rectangle(-900, -900, W + 1800, H + 1800); c.set_source_rgb(*SKY2); c.fill()
    sky(c, top, SKY2)
    sc = lerp(1.0, 0.35, h)
    base = lerp(FLOOR + 300, FLOOR + 700, h)
    c.save(); c.translate(540, base); c.scale(sc, sc)
    for row in range(2):
        for k in range(-6, 8):
            hx = k * 300 + row * 150 - (off * 0.4) % 300
            hy = -row * 220
            hh = 300 + 80 * ((k * 5 + row) % 3)
            rrect(c, hx - 120, hy - hh, 240, hh + 400, 0); fill_out(c, HOUSES[(k + row * 3) % 6], 8)
            c.new_path(); c.move_to(hx - 150, hy - hh); c.line_to(hx, hy - hh - 140); c.line_to(hx + 150, hy - hh); c.close_path(); fill_out(c, rgb("B5655A"), 8)
            rrect(c, hx + 50, hy - hh - 120, 46, 80, 4); fill_out(c, rgb("8E4B40"), 5)
            rrect(c, hx - 60, hy - hh + 80, 50, 70, 10); fill_out(c, rgb("FFF6D6"), 5)
    c.restore()
    # Wolken ziehen nach unten
    r = random.Random(4)
    for k in range(6):
        cx = r.uniform(-100, 1180); cy = (r.uniform(0, 2400) + t * 260) % 2600 - 400
        for dx, dy, rr in ((0, 0, 90), (90, -40, 110), (190, 0, 85), (95, 25, 90)):
            c.new_path(); c.arc(cx + dx, cy + dy, rr, 0, 2 * math.pi); c.set_source_rgba(1, 1, 1, 0.75); c.fill()


def bunting(c, t, y=260, x0=-300, x1=1400, sag=120, seed=0):
    pts = [(lerp(x0, x1, q), y + sag * math.sin(q * math.pi) + 6 * math.sin(t * 2 + q * 6)) for q in [k / 30 for k in range(31)]]
    line(c, pts, 5)
    cols = [RED, YEL, BLUE, GREEN, PINK, rgb("FF9F43")]
    for k in range(1, 30, 2):
        (x, yy) = pts[k]
        c.new_path(); c.move_to(x - 28, yy); c.line_to(x + 28, yy); c.line_to(x, yy + 60 + 6 * math.sin(t * 5 + k)); c.close_path()
        fill_out(c, cols[(k + seed) % 6], 4)


def stall(c, x, col, txt):
    rrect(c, x - 170, FLOOR - 420, 340, 380, 6); fill_out(c, rgb("FFF3DA"), 7)
    c.new_path(); c.move_to(x - 200, FLOOR - 420)
    for k in range(6):
        xx = x - 200 + k * 80
        c.curve_to(xx + 10, FLOOR - 360, xx + 70, FLOOR - 360, xx + 80, FLOOR - 420)
    c.line_to(x + 200, FLOOR - 500); c.line_to(x - 200, FLOOR - 500); c.close_path(); fill_out(c, col, 7)
    for k in range(3):
        c.rectangle(x - 200 + k * 160, FLOOR - 500, 80, 80); c.set_source_rgba(1, 1, 1, 0.45); c.fill()
    text_out(c, txt, x, FLOOR - 250, 48, OUT, sw=1)
    rrect(c, x - 190, FLOOR - 200, 380, 40, 6); fill_out(c, rgb("B07A4A"), 6)


def fair_bg(c, t, tower=True, tower_x=930, people=True, ground_only=False):
    sky(c, SKY1, SKY2)
    clouds(c, t * 25, 2.0, 7, -150)
    if tower:
        clock_tower(c, tower_x, t, hour=3.0)
    for k in range(-1, 7):
        hx = k * 230 - 80
        if tower and abs(hx - tower_x) < 260:
            continue
        hh = 300 + 90 * ((k * 5) % 3)
        rrect(c, hx - 100, FLOOR - 40 - hh, 200, hh, 0); fill_out(c, lerp_c(HOUSES[k % 6], WHITE, 0.25), 6)
        c.new_path(); c.move_to(hx - 120, FLOOR - 40 - hh); c.line_to(hx, FLOOR - 140 - hh); c.line_to(hx + 120, FLOOR - 40 - hh); c.close_path(); fill_out(c, rgb("C77B6E"), 6)
    c.rectangle(-900, FLOOR - 40, W + 1800, H + 900); c.set_source_rgb(*rgb("8BD17C")); c.fill()
    line(c, [(-900, FLOOR - 40), (W + 900, FLOOR - 40)], 6)
    if not ground_only:
        stall(c, 160, RED, "ZUCKERWATTE")
        bunting(c, t, 420, -300, 1400, 140)


def hot_air_balloon(c, x, y, s, t, inner=None, burner=0.0):
    """Heißluftballon. Ursprung = Korbboden-Mitte."""
    if s <= 0.01:
        return
    c.save(); c.translate(x, y); c.rotate(0.04 * math.sin(t * 1.3)); c.scale(s, s)
    # Hülle
    cols = [RED, YEL, BLUE, rgb("FF9F43"), GREEN, PINK]
    ey = -720
    c.save(); c.new_path(); c.move_to(-150, -330); c.curve_to(-420, -560, -380, -1060, 0, -1060)
    c.curve_to(380, -1060, 420, -560, 150, -330); c.close_path(); c.clip_preserve()
    c.set_source_rgb(*cols[0]); c.fill()
    for k in range(-3, 4):
        c.new_path(); c.move_to(k * 60, -330); c.curve_to(k * 150, -500, k * 170, -900, 0, -1060)
        c.curve_to(k * 170 + 60, -900, k * 150 + 60, -500, k * 60 + 30, -330); c.close_path()
        c.set_source_rgb(*cols[(k + 3) % 6]); c.fill()
    c.restore()
    c.new_path(); c.move_to(-150, -330); c.curve_to(-420, -560, -380, -1060, 0, -1060)
    c.curve_to(380, -1060, 420, -560, 150, -330); c.close_path(); c.set_source_rgb(*OUT); c.set_line_width(10); c.stroke()
    c.new_path(); c.arc(-130, -820, 60, 0, 2 * math.pi); c.set_source_rgba(1, 1, 1, 0.3); c.fill()
    rrect(c, -150, -345, 300, 40, 12); fill_out(c, rgb("8B5A3C"), 6)
    # Brenner
    if burner > 0.01:
        fl = 1 + 0.2 * math.sin(t * 40)
        c.new_path(); c.move_to(-30, -290); c.curve_to(-40, -380 * fl, 0, -420 * fl, 0, -460 * fl); c.curve_to(10, -400, 40, -380, 30, -290); c.close_path()
        c.set_source_rgba(1, 0.6, 0.1, 0.9 * burner); c.fill()
    # Seile
    for sx in (-140, -50, 50, 140):
        line(c, [(sx, -320), (sx * 0.8, -170)], 5)
    if inner:
        inner(c)
    # Korb
    rrect(c, -130, -180, 260, 180, 14); fill_out(c, rgb("C8955A"), 8)
    for k in range(1, 5):
        line(c, [(-130 + k * 52, -175), (-130 + k * 52, -5)], 4, rgb("8B5A3C"), 0.8)
    line(c, [(-128, -95), (128, -95)], 4, rgb("8B5A3C"), 0.8)
    rrect(c, -140, -195, 280, 30, 12); fill_out(c, rgb("8B5A3C"), 6)
    c.restore()


def mia_in_basket(t, scared=0.0, wave=0.0):
    def f(c):
        p = mia(x=0, y=-60, s=0.34, look=(0.2, 0.4 * scared), mouth="o" if scared > 0.3 else "grin", ma=1.2 + 0.6 * scared,
                es=1.0 + 0.5 * scared, happy=scared < 0.3 and wave < 0.5, arm_l=-2.5 * max(scared, wave), arm_r=2.5 * scared + (0.4 + 0.5 * math.sin(t * 9)) * wave,
                brow_up=35 * scared)
        draw_bob(c, p)
    return f


def rope(c, pts, w=8):
    line(c, pts, w, rgb("C8A165"))


def sign_room(c, t):
    c.rectangle(-900, -900, W + 1800, FLOOR + 900); c.set_source_rgb(*rgb("DDEBFF")); c.fill()
    for i in range(-8, 18):
        c.rectangle(i * 120, -900, 60, FLOOR + 900); c.set_source_rgba(1, 1, 1, 0.25); c.fill()
    # Fenster
    rrect(c, 90, 520, 300, 320, 14); fill_out(c, rgb("9FD7FF"), 10)
    line(c, [(240, 520), (240, 840)], 8, rgb("8B5A3C")); line(c, [(90, 680), (390, 680)], 8, rgb("8B5A3C"))
    # Schild
    c.save(); c.translate(760, 880); c.rotate(-0.04 + 0.01 * math.sin(t * 2))
    rrect(c, -240, -190, 480, 380, 18); fill_out(c, WHITE, 9)
    c.new_path(); c.arc(0, -40, 95, 0, 2 * math.pi); fill_out(c, YEL, 7)
    c.new_path(); c.arc(-32, -70, 12, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
    c.new_path(); c.arc(32, -70, 12, 0, 2 * math.pi); c.fill()
    c.new_path(); c.arc(0, -40, 55, 0.3, math.pi - 0.3); c.set_line_width(9); c.stroke()
    c.new_path(); c.arc(0, -40, 115, 0, 2 * math.pi); c.set_source_rgb(*RED); c.set_line_width(22); c.stroke()
    line(c, [(-80, 40), (80, -120)], 22, RED)
    text_out(c, "LACHEN", 0, 125, 64, RED, sw=1)
    text_out(c, "VERBOTEN!", 0, 175, 44, OUT, sw=1)
    c.restore()
    # Bett
    rrect(c, -100, FLOOR - 260, 520, 260, 20); fill_out(c, rgb("6C8EF5"), 8)
    rrect(c, -80, FLOOR - 320, 180, 90, 30); fill_out(c, WHITE, 7)
    c.rectangle(-900, FLOOR, W + 1800, H + 900); c.set_source_rgb(*rgb("C99A6E")); c.fill()
    line(c, [(-900, FLOOR), (W + 900, FLOOR)], 6)


def confetti(c, t, t0, n=40, seed=5):
    d = t - t0
    if d < 0:
        return
    r = random.Random(seed)
    cols = [RED, YEL, BLUE, GREEN, PINK, rgb("FF9F43")]
    for k in range(n):
        x = r.uniform(-50, 1130) + 40 * math.sin(t * 3 + k)
        y = -100 + (r.uniform(0, 600) + d * r.uniform(300, 600)) % 2300
        c.save(); c.translate(x, y); c.rotate(t * 4 + k)
        c.rectangle(-14, -8, 28, 16); c.set_source_rgb(*cols[k % 6]); c.fill()
        c.restore()


# ------------------------------------------------------------------ captions
CAPTIONS_RAW = [
    "Was wäre, wenn du bei jedem *Lachen* *schwebst?*",
    "Papa erzählt einen *Witz…* Bob *kichert!*",
    "Seine Füße *heben* *ab* – an die *Decke!*",
    "Nur wenn er *traurig* ist, *sinkt* er…",
    "Lena *kitzelt* ihn – durch die *Dachluke!*",
    "Über die *Dächer* – *höher* und *höher!*",
    "*Tauben* *überall* – eine landet auf dem *Kopf!*",
    "Sein *verlorener* *Luftballon…* er *sinkt.*",
    "*Nie* *wieder* *lachen.* *Nie* *wieder.*",
    "Ein *Heißluftballon* – *Mia* ganz *allein!*",
    "Das *Seil* *reißt!* Direkt zum *Kirchturm!*",
    "Bob braucht den *lustigsten* *Witz* der *Welt!*",
    "*Kevins* *Grimassen* – Bob *lacht* *laut!*",
    "Hoch – *Seil* *packen* – *zurückziehen!*",
    "Alle *jubeln* und *lachen* *mit!*",
    "Lachen ist *ansteckend…* die *ganze* *Stadt* *schwebt!*",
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


def laughing(p, t, k=1.0):
    p.update(mouth="grin", ma=1.5, happy=True, arm_l=-0.5 - 0.5 * k * abs(math.sin(t * 12)), arm_r=0.5 + 0.5 * k * abs(math.sin(t * 12)))
    p["rot"] = p.get("rot", 0.0) + 0.08 * k * math.sin(t * 14)
    return p


# ------------------------------------------------------------------ scenes
def S0(t, u, d):
    """Hook: Bob lacht und steigt in die Luft über der Stadt."""
    w, ui = [], []
    up = F(0, 0.3)
    w.append(lambda c: town_bg(c, t))
    rise = eio(prog(u, up, d + 0.4))
    by = FLOOR + 300 - 900 * rise + 20 * math.sin(t * 3)
    pb = laughing(bob(x=540, y=by, s=0.5, look=(0, -0.3), leg_l=0.4 * rise * math.sin(t * 5), leg_r=-0.4 * rise * math.sin(t * 5)), t)
    w.append(X(pb))
    if u > up:
        ui.append(lambda c: puff(c, t, ST[0] + up, 540, FLOOR + 300, 10, WHITE, 0.7, 220))
    ui.append(lambda c: haha(c, t, 540, by - 400, 1.0, "HA", YEL, 5, 80))
    post = [lambda c: flash(c, t, ST[0] + up, 0.2)]
    if u > up:
        SCR.append(lambda c: wobble_text(c, "HAHAHA!", 540, 800, 140 * pop_in(u, up), YEL, t, sw=16))
    label(u, t, up, "WAS WÄRE, WENN…", "LACHEN DICH SCHWEBEN LÄSST!", rgb("8FE3FF"), b_size=82)
    return dict(world=w, ui=ui, post=post, cam=dict(z=lerp(0.95, 0.85, eio(prog(u, 0, d))), fx=540, fy=lerp(1200, by - 100 + 400 * (1 - rise), 0.5)))


def S1(t, u, d):
    """Frühstück: Papa erzählt den Witz, Bob kichert."""
    w, ui = [], []
    joke = F(1, 0.08); gig = F(1, 0.6)
    w.append(lambda c: kitchen(c, t))
    pdad = dad(x=860, y=FLOOR + 40, s=0.62, look=(-1, 0), mouth="grin" if u > joke else "smile", ma=1.3, arm_l=-0.4, arm_r=0.3 + 1.6 * (joke < u < gig) * (0.7 + 0.3 * math.sin(t * 8)),
               mirror=True)
    w.append(X(pdad))
    pb = bob(x=270, y=FLOOR + 40, s=0.5, look=(1, -0.2), mouth="smile", ma=1.0)
    if u > gig:
        laughing(pb, t)
        pb["y"] -= abs(math.sin(t * 14)) * 18
    w.append(X(pb))
    if joke < u:
        SCR.append(lambda c: say(c, 620, 800, ["Was ist grün und klopft?", "Ein KLOPF-SALAT!"], pop_in(u, joke), tail=(0.4, 1), size=54, col=rgb("DDEBFF")))
    if u > gig:
        ui.append(lambda c: haha(c, t, 270, FLOOR - 400, 1.0, "HIHI", rgb("FFB3D1"), 3, 60))
    label(u, t, gig, "BEIM FRÜHSTÜCK…", "BOB KICHERT!", rgb("FFB3D1"))
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.92, 1.0, eio(prog(u, 0, d))), fx=540, fy=1150))


def S2(t, u, d):
    """Füße heben ab – BONK an die Küchendecke."""
    w, ui = [], []
    lift = F(2, 0.08); bonk = F(2, 0.55)
    q = ei(prog(u, lift, bonk))
    y_top = CEIL_Y + 330
    by = lerp(FLOOR + 40, y_top, q)
    if u > bonk:
        by = y_top + 6 * math.sin(t * 30) * max(0, 1 - (u - bonk) * 3)
    w.append(lambda c: kitchen(c, t, lamp_sw=1.0 if u > bonk else 0.0))
    pdad = dad(x=860, y=FLOOR + 40, s=0.62, look=(-0.8, -1), mouth="o" if u > lift else "grin", ma=1.0 + 0.6 * (u > lift), es=1.0 + 0.6 * (u > lift), brow_up=40 * (u > lift),
               arm_l=-0.4 - 2.0 * (u > lift), arm_r=0.3 + 2.2 * (u > lift), mirror=True)
    w.append(X(pdad))
    pb = laughing(bob(x=lerp(270, 400, q), y=by, s=0.5, look=(0, -1) if u < bonk else (0.5, 0.5), leg_l=0.5 * math.sin(t * 9), leg_r=-0.5 * math.sin(t * 9),
                      sy=0.86 if u > bonk else 1.0, sx=1.1 if u > bonk else 1.0), t, 0.6)
    if u > bonk:
        pb.update(mouth="o", stars=1.0, t=t, happy=False, es=1.2)
    w.append(X(pb))
    if u > lift:
        ui.append(lambda c: puff(c, t, ST[2] + lift, 270, FLOOR + 40, 8, WHITE, 0.6, 160))
    if u > bonk:
        ui.append(lambda c: [star(c, 400 + 160 * math.cos(t * 5 + k * 2.1), CEIL_Y + 60 + 30 * math.sin(t * 5 + k), 26, t, YEL) for k in range(3)])
        SCR.append(lambda c: wobble_text(c, "BONK!", 540, 760, 160 * pop_in(u, bonk), RED, t, sw=18))
    label(u, t, bonk * 0.7, "PLÖTZLICH…", "AN DER KÜCHENDECKE!", YEL)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[2] + bonk, 0.15)],
                cam=dict(z=lerp(0.92, 0.82, eio(prog(u, lift, bonk))), fx=540, fy=lerp(1150, 900, eio(prog(u, lift, bonk))),
                         rot=0.02 * math.sin(t * 40) * (bonk < u < bonk + 0.4)))


def S3(t, u, d):
    """Traurig sinkt er langsam runter."""
    w, ui = [], []
    q = eio(prog(u, 0.2, d))
    by = lerp(CEIL_Y + 330, FLOOR + 40, q)
    w.append(lambda c: kitchen(c, t))
    pdad = dad(x=860, y=FLOOR + 40, s=0.62, look=(-0.8, -1 + q), mouth="o", ma=1.0, mirror=True, arm_l=-0.3, arm_r=0.6)
    w.append(X(pdad))
    pb = bob(x=lerp(400, 300, q), y=by + 12 * math.sin(t * 2), s=0.5, look=(0, 0.6), mouth="sad", ma=1.0, es=1.0, tears=0.8, tt=t, brow=0.7,
             arm_l=-0.2, arm_r=0.2)
    w.append(X(pb))
    ui.append(lambda c: [line(c, [(300 + k * 60 - 60, by - 420 - ((t * 200 + k * 70) % 200)), (300 + k * 60 - 60, by - 380 - ((t * 200 + k * 70) % 200))], 6, rgb("7FB2FF"), 0.6) for k in range(3)])
    label(u, t, F(3, 0.45), "NUR WENN ER TRAURIG IST…", "SINKT ER RUNTER!", rgb("9CC3FF"), a_size=86)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.05, 0.1, 0.35), 0.45)],
                cam=dict(z=0.9, fx=500, fy=lerp(900, 1150, q)))


def S4(t, u, d):
    """Im Bus: Lena kitzelt – Bob schießt durch die Dachluke."""
    w, ui = [], []
    tick = F(4, 0.1); lol = F(4, 0.45); shoot = F(4, 0.62)
    off = t * 300

    def bg(c):
        bus_bg(c, t, off)
        # Dachluke
        c.rectangle(-900, -900, W + 1800, 330 + 900); c.set_source_rgb(*rgb("C9D3E0")); c.fill()
        line(c, [(-900, 330), (W + 900, 330)], 14, YEL)
        rrect(c, 380, 80, 320, 170, 10); fill_out(c, SKY1, 9)
        c.new_path(); c.move_to(380, 80); c.line_to(700, 80); c.line_to(700 - 30, 20); c.line_to(380 + 30, 20); c.close_path(); fill_out(c, rgb("9AA8BC"), 6)
        text_out(c, "NOTAUSSTIEG", 540, 300, 30, RED, sw=1)
    w.append(bg)
    w.append(lambda c: bus_seat(c, 300)); w.append(lambda c: bus_seat(c, 640))
    pl = lena(x=700, y=FLOOR - 40, s=0.48, sit=1.0, look=(-1, 0), mouth="grin", ma=1.2, happy=u > lol, mirror=True,
              arm_l=-0.3, arm_r=lerp(0.3, 1.6, eo(prog(u, tick - 0.3, tick))) + 0.3 * math.sin(t * 25) * (tick < u < shoot))
    w.append(X(pl))
    q = ei(prog(u, shoot, d))
    by = lerp(FLOOR - 40, -500, q)
    pb = bob(x=lerp(420, 540, q), y=by, s=0.48, sit=1.0 * (1 - q), look=(0.6, 0) if u < shoot else (0, -1), mouth="smile", ma=1.0)
    if u > lol:
        laughing(pb, t)
        pb["y"] -= abs(math.sin(t * 16)) * 16 * (u < shoot)
    w.append(X(pb))
    if tick < u < shoot:
        ui.append(lambda c: wobble_text(c, "KILLE KILLE!", 760, 760, 70 * pop_in(u, tick), rgb("FFE45C"), t, sw=10))
    if u > lol:
        ui.append(lambda c: haha(c, t, 420, by - 400, 1.0, "HAHA", YEL, 4, 70, 2))
    if u > shoot:
        SCR.append(lambda c: wobble_text(c, "WUUUSCH!", 540, 1250, 150 * pop_in(u, shoot), WHITE, t, sw=18))
        ui.append(lambda c: speed_lines(c, t, 0.7, cx=540, cy=300))
    label(u, t, shoot, "LENA KITZELT IHN…", "DURCH DIE DACHLUKE!", rgb("8FE3FF"))
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[4] + shoot, 0.2)],
                cam=dict(z=lerp(0.95, 0.85, eio(prog(u, shoot, d))), fx=540, fy=lerp(1150, 560, eio(prog(u, shoot - 0.4, d))),
                         rot=0.01 * math.sin(t * 9)))


def S5(t, u, d):
    """Über den Dächern – höher und höher."""
    w, ui = [], []
    h = eio(prog(u, 0, d))
    w.append(lambda c: roofs_below(c, t, h, off=t * 60))
    pb = bob(x=540 + 60 * math.sin(t * 1.7), y=1120 + 30 * math.sin(t * 2.3), s=0.5, look=(0.3 * math.sin(t * 3), 1), mouth="wavy", ma=1.3, es=1.4,
             arm_l=-1.8 + 0.4 * math.sin(t * 6), arm_r=1.8 - 0.4 * math.sin(t * 6), leg_l=0.4 * math.sin(t * 4), leg_r=-0.4 * math.sin(t * 4), brow_up=30)
    w.append(X(pb))
    ui.append(lambda c: sweat(c, *head_pos(pb), t, 0.5))
    if u > F(5, 0.5):
        SCR.append(lambda c: wobble_text(c, "ZU HOCH!", 540, 760, 130 * pop_in(u, F(5, 0.5)), RED, t, sw=16))
    label(u, t, F(5, 0.5), "ÜBER DIE DÄCHER…", "HÖHER UND HÖHER!", rgb("8FE3FF"))
    return dict(world=w, ui=ui, cam=dict(z=lerp(1.05, 0.9, h), fx=540, fy=1000))


def S6(t, u, d):
    """Taubenschwarm umkreist Bob, eine landet auf dem Kopf."""
    w, ui = [], []
    land = F(6, 0.62)
    w.append(lambda c: roofs_below(c, t, 1.0, off=t * 60))
    pb = bob(x=540, y=1150 + 20 * math.sin(t * 2), s=0.52, look=(math.sin(t * 4), math.cos(t * 3) * 0.5), mouth="o", ma=1.4, es=1.4,
             arm_l=-2.3 + 0.5 * math.sin(t * 9), arm_r=2.3 - 0.5 * math.sin(t * 9), brow_up=30)
    hx, hy = head_pos(pb)
    n = 7
    for k in range(n):
        if k == 0 and u > land:
            continue
        an = t * 2.2 + k * 2 * math.pi / n
        px = 540 + math.cos(an) * 400; py = 900 + math.sin(an) * 330
        w.append(lambda c, px=px, py=py, an=an: flying_bird(c, px, py, 0.55, t, PIGEON, PIGEON2, mirror=math.sin(an) > 0))
    w.append(X(pb))
    if u > land:
        q = eo(prog(u, land - 0.5, land))
        an = t * 2.2
        sx = lerp(540 + math.cos(an) * 400, hx + 20, q); sy = lerp(900 + math.sin(an) * 330, hy - 150, q)
        ui.append(lambda c: bird(c, sx, sy, 0.6, t, PIGEON, PIGEON2, tk=abs(math.sin(t * 8)), look=(-0.5, 0.3), happy=True))
        SCR.append(lambda c: wobble_text(c, "GURRR!", 540, 760, 130 * pop_in(u, land), GREY, t, sw=16))
    else:
        ui.append(lambda c: [text_out(c, "GURR", 540 + 300 * math.cos(t * 3 + k * 2), 700 + 200 * math.sin(t * 2 + k), 46, WHITE, 0.8, sw=8) for k in range(3)])
    label(u, t, land, "EIN TAUBENSCHWARM!", "LANDUNG AUF DEM KOPF!", GREY)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.85, 1.0, eio(prog(u, 0, d))), fx=540, fy=lerp(1000, 1050, eio(prog(u, 0, d))), rot=0.01 * math.sin(t * 5)))


def S7(t, u, d):
    """Gedanke an den verlorenen Luftballon – Bob sinkt zurück."""
    w, ui = [], []
    th = F(7, 0.05); sink = F(7, 0.55)
    q = ei(prog(u, sink, d + 0.3))
    w.append(lambda c: roofs_below(c, t, lerp(1.0, 0.0, q), off=t * 60))
    pb = bob(x=420, y=1250 + 700 * q, s=0.5, look=(0.7, -0.8), mouth="sad", ma=1.0, tears=0.9 * (u > F(7, 0.3)), tt=t, brow=0.7, arm_l=-0.2, arm_r=0.3)
    w.append(X(pb))
    k = prog(u, th, th + 0.8) * (1 - prog(u, d - 0.4, d))
    hx, hy = head_pos(pb)

    def inner(c):
        c.set_source_rgb(*rgb("CFEFFF")); c.paint()
        c.rectangle(-400, 120, 800, 300); c.set_source_rgb(*rgb("8BD17C")); c.fill()
        bl = bob(x=-110, y=170, s=0.22, look=(0.6, -1), mouth="sad", ma=1.0, tears=1.0, tt=t, arm_l=-0.2, arm_r=2.4)
        draw_bob(c, bl)
        from bob24 import balloon
        bq = (t * 0.25) % 1
        balloon(c, 60 + 80 * bq, -60 - 220 * bq, 0.9, RED, t)
    ui.append(lambda c: think_cloud(c, 760, 560, 270, 220, k, hx + 120, hy - 100, inner))
    label(u, t, sink, "SEIN VERLORENER LUFTBALLON…", "ER SINKT ZURÜCK!", rgb("9CC3FF"), a_size=80)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.05, 0.1, 0.35), 0.4)], cam=dict(z=0.95, fx=540, fy=lerp(1050, 1500, q)))


def S8(t, u, d):
    """Kinderzimmer: Schild LACHEN VERBOTEN, Bob hält sich den Mund zu."""
    w, ui = [], []
    nie = F(8, 0.68)
    w.append(lambda c: sign_room(c, t))
    pb = bob(x=lerp(560, 360, eo(prog(u, 0, 0.6))), y=FLOOR + 40, s=0.55, look=(0, 0.2), mouth="line", ma=1.0, brow=0.8, es=1.0,
             arm_l=-1.8 if u > 0.6 else -0.3, arm_r=1.8 if u > 0.6 else 0.3)
    if u < 0.6:
        walk(pb, t, 10, 0.3)
    w.append(X(pb))
    if u > 0.6:
        hx, hy = head_pos(pb)
        ui.append(lambda c: (rrect(c, hx - 60, hy + 40, 120, 50, 12), fill_out(c, SKIN, 6)))
    if u > nie:
        SCR.append(lambda c: wobble_text(c, "NIE WIEDER.", 540, 1100, 120 * pop_in(u, nie), RED, t, sw=16))
    label(u, t, nie, "AB JETZT…", "NIE WIEDER LACHEN!", RED)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.1, 0.1, 0.2), 0.35)],
                cam=dict(z=lerp(0.92, 1.05, eio(prog(u, 0, d))), fx=lerp(540, 520, eio(prog(u, 0, d))), fy=1100))


def S9(t, u, d):
    """Stadtfest: Heißluftballon steigt – Mia allein im Korb."""
    w, ui = [], []
    rise = F(9, 0.2); mia_t = F(9, 0.6)
    q = eio(prog(u, rise, d + 0.6))
    bx = 640; by = FLOOR + 120 - 650 * q
    w.append(lambda c: fair_bg(c, t, tower=True))
    # Seil zum Boden-Pflock
    w.append(lambda c: (rope(c, [(bx, by), (bx - 40 + 20 * math.sin(t * 2), (by + FLOOR + 150) / 2), (bx - 60, FLOOR + 150)]),
                        rrect(c, bx - 90, FLOOR + 130, 60, 40, 8), fill_out(c, rgb("8B5A3C"), 5)))
    w.append(lambda c: hot_air_balloon(c, bx, by, 0.6, t, mia_in_basket(t, wave=1.0 if u > mia_t else 0.0), burner=1.0))
    w.append(lambda c: [draw_bob(c, bob(x=-40 + k * 230, y=FLOOR + 380, s=0.42, body=CROWD[k % len(CROWD)], look=(0.3, -1), mouth="o", ma=1.0,
                                         arm_l=-0.3, arm_r=0.3 + 2.0 * (k % 2) * (u > rise))) for k in range(6) if k != 2])
    pb = bob(x=420, y=FLOOR + 400, s=0.48, look=(0.5, -1), mouth="o" if u > mia_t else "line", ma=1.3, es=1.0 + 0.4 * (u > mia_t), brow_up=30 * (u > mia_t))
    w.append(X(pb))
    if u > mia_t:
        SCR.append(lambda c: wobble_text(c, "MIA?!", 380, 800, 140 * pop_in(u, mia_t), BLUE, t, sw=16))
    label(u, t, mia_t, "BEIM STADTFEST…", "MIA GANZ ALLEIN IM KORB!", BLUE, b_size=90)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.85, 0.78, q), fx=560, fy=lerp(1150, 1000, q)))


def S10(t, u, d):
    """Das Seil reißt – der Ballon treibt auf den Kirchturm zu."""
    w, ui = [], []
    snap = F(10, 0.12)
    q = eio(prog(u, snap, d + 0.8))
    bx = lerp(560, 760, q); by = lerp(700, 480, q)
    w.append(lambda c: fair_bg(c, t, tower=True, tower_x=1000))
    if u < snap:
        w.append(lambda c: rope(c, [(bx, by), (bx - 30, (by + FLOOR + 150) / 2), (bx - 60, FLOOR + 150)]))
    else:
        dd = u - snap
        w.append(lambda c: rope(c, [(bx, by), (bx - 30 + 40 * math.sin(t * 6), by + 280 + 10 * dd), (bx - 70 + 60 * math.sin(t * 5), by + 520)]))
        w.append(lambda c: rope(c, [(bx - 60, FLOOR + 150), (bx - 120, FLOOR + 40 - 100 * max(0, 1 - dd * 3)), (bx - 200, FLOOR + 100)]))
    w.append(lambda c: hot_air_balloon(c, bx, by, 0.55, t, mia_in_basket(t, scared=1.0 if u > snap else 0.0)))
    pb = bob(x=300, y=FLOOR + 420, s=0.5, look=(0.6, -1), mouth="o", ma=1.6, es=1.5, arm_l=-2.5, arm_r=2.5, brow_up=40)
    pb["y"] -= abs(math.sin(t * 12)) * 20 * (u > snap)
    w.append(X(pb))
    if u > snap:
        SCR.append(lambda c: wobble_text(c, "RATSCH!", 380, 1000, 140 * pop_in(u, snap), RED, t, sw=16))
        ui.append(lambda c: say(c, bx + 260, by - 200, ["HILFE!"], pop_in(u, snap + 0.6), tail=(-0.2, 1), size=56, col=rgb("DDEBFF")))
    label(u, t, snap, "DAS SEIL REISST!", "DIREKT ZUM KIRCHTURM!", RED)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[10] + snap, 0.15)],
                cam=dict(z=0.78, fx=lerp(600, 680, q), fy=1000, rot=0.015 * math.sin(t * 30) * (snap < u < snap + 0.5)))


def S11(t, u, d):
    """Panik: der lustigste Witz der Welt – sofort!"""
    w, ui = [], []
    now = F(11, 0.75)
    w.append(lambda c: fair_bg(c, t, tower=False))
    pl = lena(x=840, y=FLOOR + 440, s=0.5, look=(-1, 0), mouth="o", ma=1.0, mirror=True, arm_l=-0.3, arm_r=1.2 + 0.4 * math.sin(t * 7))
    w.append(X(pl))
    pb = bob(x=420 + 6 * math.sin(t * 40), y=FLOOR + 520, s=0.62, look=(0.4 * math.sin(t * 5), -0.3), mouth="wavy", ma=1.4, es=1.5, arm_l=-2.4, arm_r=2.4, brow_up=40)
    w.append(X(pb))
    ui.append(lambda c: sweat(c, *head_pos(pb), t, 0.62))
    if u < now:
        ui.append(lambda c: say(c, 800, 1060, ["Erzähl doch", "einen Witz!"], pop_in(u, 0.2), tail=(0.1, 1), size=50, col=rgb("FFF3B0")))
    if u < now:
        ui.append(lambda c: [text_out(c, "?", 260 + 120 * k, 960 - 30 * math.sin(t * 6 + k), 110, YEL, sw=12) for k in range(3)])
    hb = 1 + 0.1 * abs(math.sin(t * 8))
    if u > now:
        SCR.append(lambda c: wobble_text(c, "SOFORT!", 540, 760, 150 * pop_in(u, now) * hb, RED, t, sw=18))
    label(u, t, F(11, 0.35), "BOB BRAUCHT…", "DEN LUSTIGSTEN WITZ!", YEL)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.5, 0, 0), 0.3 + 0.2 * abs(math.sin(t * 8)))],
                cam=dict(z=lerp(1.0, 1.15, eio(prog(u, 0, d))), fx=540, fy=1300))


def S12(t, u, d):
    """Kevin schneidet Grimassen – Bob lacht so laut er kann."""
    w, ui = [], []
    face = F(12, 0.08); lol = F(12, 0.6)
    w.append(lambda c: fair_bg(c, t, tower=False))
    g = int(u * 2.5) % 3
    pk = kevin(x=780, y=FLOOR + 420, s=0.55, look=[(-1, -1), (1, 1), (-1, 1)][g] if u > face else (-1, 0), mouth=["o", "grin", "wavy"][g] if u > face else "smile",
               ma=1.9, es=1.6 if g != 1 else 0.7, mirror=True, arm_l=-2.6 + 0.6 * math.sin(t * 10), arm_r=2.6 - 0.6 * math.sin(t * 10),
               head_rot=0.25 * math.sin(t * 9), rot=0.08 * math.sin(t * 7))
    pk["y"] -= abs(math.sin(t * 9)) * 30 * (u > face)
    w.append(X(pk))
    if u > face:
        hx, hy = head_pos(pk)
        ui.append(lambda c: (c.new_path(), c.save(), c.translate(hx - 10, hy + 110), c.scale(40, 55), c.arc(0, 0.3, 1, 0, math.pi), c.restore(), fill_out(c, rgb("FF6B8B"), 5)))
    lift = prog(u, lol + 0.5, d)
    pb = bob(x=320, y=FLOOR + 430 - 250 * ei(lift), s=0.52, look=(1, 0), mouth="line", ma=1.0, brow=0.8)
    if u > lol:
        laughing(pb, t)
        pb["rot"] -= 0.15
    w.append(X(pb))
    if u > lol:
        ui.append(lambda c: haha(c, t, 320, pb["y"] - 380, 1.0, "HAHA", YEL, 6, 90, 3))
        SCR.append(lambda c: wobble_text(c, "HAHAHAHA!", 540, 780, 150 * pop_in(u, lol), YEL, t, sw=18))
    else:
        SCR.append(lambda c: wobble_text(c, "BLÄÄÄH!", 780, 780, 110 * pop_in(u, face), rgb("7BE495"), t, sw=14))
    label(u, t, lol, "AUSGERECHNET KEVIN…", "BOB LACHT LAUT!", YEL)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[12] + lol, 0.15, (1, 0.95, 0.6))],
                cam=dict(z=lerp(1.0, 0.92, eio(prog(u, 0, d))), fx=560, fy=1250, rot=0.02 * math.sin(t * 20) * (u > lol)))


def S13(t, u, d):
    """Bob schießt hoch, packt das Seil, zieht den Ballon vom Turm weg."""
    w, ui = [], []
    grab = F(13, 0.35); pull = F(13, 0.55)
    w.append(lambda c: fair_bg(c, t, tower=True, tower_x=1000))
    pq = eio(prog(u, pull, d + 0.4))
    bx = lerp(780, 480, pq); by = lerp(660, 760, pq)
    rope_end = (bx - 30, by + 300)
    q = eo(prog(u, 0, grab))
    pbx = lerp(320, rope_end[0], q); pby = lerp(FLOOR + 300, rope_end[1] + 300, q)
    if u > grab:
        pbx, pby = rope_end[0] - 40, rope_end[1] + 300
    w.append(lambda c: rope(c, [(bx, by), (bx - 20 + 15 * math.sin(t * 4), by + 150), rope_end]))
    w.append(lambda c: hot_air_balloon(c, bx, by, 0.45, t, mia_in_basket(t, scared=1.0 - prog(u, pull, d), wave=prog(u, pull + 0.6, d))))
    pb = bob(x=pbx, y=pby, s=0.46, look=(0.3, -1), mouth="grin", ma=1.5, happy=u < grab, arm_l=-2.8, arm_r=2.9 if u > grab else 2.4, leg_l=0.5 * math.sin(t * 8), leg_r=-0.5 * math.sin(t * 8))
    w.append(X(pb))
    if u < grab:
        ui.append(lambda c: speed_lines(c, t, 0.7, cx=pbx, cy=pby - 200))
    if u > grab:
        SCR.append(lambda c: wobble_text(c, "GEPACKT!", 540, 1450, 130 * pop_in(u, grab), WHITE, t, sw=16))
    if u > pull + 0.4:
        ui.append(lambda c: [sparkle(c, bx + 200 * math.cos(t * 3 + k), by - 300 + 200 * math.sin(t * 3 + k), 26, 1.0) for k in range(5)])
    label(u, t, pull, "HOCH ZUM SEIL…", "UND SICHER ZURÜCK!", rgb("7BE495"))
    return dict(world=w, ui=ui, cam=dict(z=0.74, fx=lerp(640, 560, pq), fy=lerp(980, 940, pq)))


def S14(t, u, d):
    """Alle jubeln und lachen mit."""
    w, ui = [], []
    w.append(lambda c: fair_bg(c, t, tower=True, tower_x=1000))
    w.append(lambda c: hot_air_balloon(c, 820, FLOOR + 60, 0.45, t))
    pm = mia(x=640, y=FLOOR + 400, s=0.46, look=(-1, -0.2), mouth="grin", ma=1.4, happy=True, mirror=True, arm_l=-0.3, arm_r=1.6)
    pb = bob(x=440, y=FLOOR + 400, s=0.48, look=(1, -0.2), mouth="grin", ma=1.4, happy=True, arm_l=-2.5, arm_r=1.6)
    pb["y"] -= abs(math.sin(t * 6)) * 20
    w.append(X(pm)); w.append(X(pb))
    w.append(lambda c: [draw_bob(c, laughing(bob(x=-20 + k * 220, y=FLOOR + 720 - abs(math.sin(t * 10 + k)) * 40, s=0.42, body=CROWD[k % len(CROWD)], look=(0, -0.4),
                                                    cap=k == 3), t, 1.0)) for k in range(6)])
    ui.append(lambda c: confetti(c, t, ST[14], 50))
    ui.append(lambda c: hearts_burst(c, t, ST[14] + 0.4, 540, 900, 10))
    ui.append(lambda c: haha(c, t, 540, 1350, 1.0, "HAHA", YEL, 6, 70, 5))
    SCR.append(lambda c: wobble_text(c, "HURRA!", 540, 780, 150 * pop_in(u, 0.15), YEL, t, sw=16))
    label(u, t, F(14, 0.4), "ALLE JUBELN…", "UND LACHEN MIT!", YEL)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.9, 0.82, eio(prog(u, 0, d))), fx=540, fy=1250))


def S15(t, u, d):
    """TWIST: Lachen ist ansteckend – die ganze Stadt schwebt."""
    w, ui = [], []
    real = F(15, 0.38); fly = F(15, 0.5)
    q = ei(prog(u, fly, d))
    w.append(lambda c: fair_bg(c, t, tower=True, tower_x=1000))
    people = []
    for k in range(7):
        kind = [None, "dad", "kev", None, "mia", "lena", None][k]
        x = -20 + k * 185
        rise = q * (750 + 160 * ((k * 3) % 4)) + 20 * math.sin(t * 2 + k) * (q > 0)
        kw = dict(x=x, y=FLOOR + 560 - rise, s=0.42, look=(0, -0.4), cap=k == 6)
        if kind == "dad":
            p = dad(**kw)
        elif kind == "kev":
            p = kevin(**kw)
        elif kind == "mia":
            p = mia(**kw)
        elif kind == "lena":
            p = lena(**kw)
        else:
            p = bob(body=CROWD[k % len(CROWD)], **kw)
        laughing(p, t, 1.0)
        people.append(p)
    w.append(lambda c: [draw_bob(c, p) for p in people])
    # Hund schwebt auch
    pb = bob(x=540, y=FLOOR + 300 - 650 * q, s=0.5, look=(0.8 * math.sin(t * 2), -0.5), mouth="o" if u < real else ("o" if u < fly else "grin"), ma=1.3,
             es=1.0 + 0.5 * (u > real), happy=u > fly + 1.0, brow_up=30 * (real < u < fly + 1.0), arm_l=-0.3 - 2.2 * (u > fly), arm_r=0.3 + 2.2 * (u > fly))
    w.append(X(pb))
    if u < real:
        ui.append(lambda c: think_cloud(c, 800, 960, 200, 150, prog(u, 0.1, 0.6), 620, 1080,
                                         lambda c: text_out(c, "HA… HA?", 0, 20, 70, OUT, sw=1)))
    if u > fly:
        ui.append(lambda c: haha(c, t, 540, 900, 1.0, "HAHA", YEL, 8, 70, 7))
        SCR.append(lambda c: wobble_text(c, "DIE GANZE STADT!", 540, 800, 100 * pop_in(u, fly), rgb("8FE3FF"), t, sw=16))
    label(u, t, fly, "LACHEN IST ANSTECKEND…", "DIE GANZE STADT SCHWEBT!", rgb("8FE3FF"), a_size=86, b_size=86)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[15] + fly, 0.25, (1, 1, 0.8))],
                cam=dict(z=lerp(0.85, 0.68, eio(prog(u, fly, d))), fx=540, fy=lerp(1250, 1050, eio(prog(u, fly, d)))))


def S16(t, u, d):
    w, ui = [], []
    schreib = F(16, 0.5)
    folge = F(16, 0.8)
    w.append(lambda c: town_bg(c, t))
    kq = prog(u, 0, 0.3)

    def endcard(c):
        c.set_source_rgba(0.04, 0.08, 0.15, 0.72 * kq); c.paint()
        s1 = max(0.001, eback(prog(u, 0.05, 0.35)))
        if s1 > 0.01:
            text_out(c, "Worüber würdest DU", 540, 420, 76, WHITE)
        text_out(c, "so lachen, dass", 540, 540, 86 * s1, rgb("8FE3FF"), sw=14)
        text_out(c, "du abhebst?", 540, 660, 92 * s1, YEL, sw=16)
        s2 = max(0.001, eback(prog(u, 0.4, 0.7)))
        hot_air_balloon(c, 820, 1150, 0.3 * s2, t)
        pb = laughing(bob(x=400, y=1230 - 40 * math.sin(t * 2), s=0.32 * s2, look=(0, -0.3)), t)
        draw_bob(c, pb)
        haha(c, t, 400, 900, s2, "HA", YEL, 3, 50)
        text_out(c, "Schreib's in die Kommentare!", 540, 1340, 56 * max(0.001, eback(prog(u, schreib, schreib + 0.3))), YEL)
        s4 = max(0.001, eback(prog(u, folge, folge + 0.3)))
        pul = 1 + 0.06 * math.sin(max(0, u - folge - 0.3) * 8)
        c.save(); c.translate(540, 1480); c.scale(s4 * pul, s4 * pul)
        rrect(c, -330, -75, 660, 150, 75); fill_out(c, RED, 8)
        c.restore()
        text_out(c, "+ Folge Bob", 540, 1505, 72 * s4 * pul, WHITE, sw=10)
    return dict(world=w, ui=ui, cam=dict(z=0.85, fx=540, fy=1000), post=[endcard])


FNS = [S0, S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16]
IMPACTS += [(FA(2, 0.55), 0.6), (FA(4, 0.62), 0.5), (FA(10, 0.12), 0.6), (FA(12, 0.6), 0.4), (FA(15, 0.5), 0.5)]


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
        os.makedirs("stills44", exist_ok=True)
        for ts in sys.argv[2:]:
            render_png(float(ts), f"stills44/f_{float(ts):05.2f}.png")
    elif sys.argv[1] == "st":
        print(ST, DUR)
    else:
        render_range(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
