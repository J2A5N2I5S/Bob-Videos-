#!/usr/bin/env python3
"""Was wäre, wenn Bob der einzige Mensch ist, der fliegen kann – und Kevin will das Geheimnis klauen? (>60 s)

Neu: Superhelden-Flug-Hook durch Wolkenmeer, Bob schwebt an die Zimmerdecke (BONK), Flug über Dächer
mit Wolkenfetzen, Gänse-Keilformation mit verdutzten Gesichtern, Schulfassade mit Klassenfenstern,
TV-Kamera + Mikrofone + Blitzlichter + Autogramm-Schlange, Kevin-Close-up mit Fernglas,
Nacht-Garten mit Riesen-Netz, Netz-Falle, Kevin hängt am Netz hoch über der nächtlichen Stadt,
sanfte Landung auf einer Morgenwiese, Twist: Kevin lacht und schwebt selbst."""
import sys, os, math, random, subprocess
import cairo
import bob as B
from bob import (W, H, FPS, FLOOR, rgb, clamp, lerp, prog, eo, ei, eio, eback, bob, walk, draw_bob,
                 sparkle, heart, text_out, rrect, fill_out, line, background, head_pos, hearts_burst,
                 star, OUT, WHITE, YEL, GOLD, GREEN, GREY, RED, BLUE, PINK, TEAR, SKIN, FONT)
from bob4 import clouds
from bob12 import vignette
from bob13 import flash, moon
from bob14 import say, pop_in, wobble_text
from bob21 import bedroom
from bob22 import sky, ground
from bob28 import city_lights
from bob35 import puff
from bob41 import speed_lines
from bob44 import glow
from bob42 import garden, sky_stars
from bob52 import thought

try:
    from vo53_segments import SEGS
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
SKY1 = rgb("5EB8FF"); SKY2 = rgb("D9F0FF"); NIGHT1 = rgb("0B1033"); NIGHT2 = rgb("2B2F6B")
BRICK = rgb("C8553D"); BRICK2 = rgb("A8432F"); GOOSE = rgb("F4F4F0"); BEAK = rgb("FF9F1C")
NETC = rgb("E8E2C8"); POLE = rgb("8B5A3C"); MEADOW = rgb("7CC46B"); DAWN1 = rgb("FF9E7A"); DAWN2 = rgb("FFE3A8")


def kevin(**kw):
    d = dict(body=KEV, cap=True, euro=True); d.update(kw); return bob(**d)


def lena(**kw):
    d = dict(body=LENA, bow=True); d.update(kw); return bob(**d)


def flyer(x, y, s, t, rot=1.35, **kw):
    """Bob im Superhelden-Flug (center=True): Arme nach vorn, Beine gestreckt."""
    d = dict(x=x, y=y, s=s, rot=rot, center=True, arm_l=-2.9, arm_r=2.9, leg_l=-0.12 + 0.08 * math.sin(t * 9),
             leg_r=0.12 - 0.08 * math.sin(t * 9), mouth="grin", happy=False, look=(0, -1), t=t)
    d.update(kw)
    return bob(**d)


# ------------------------------------------------------------------ Requisiten
def cape(c, p, t, col=RED):
    """kleines wehendes Tuch (Schal) hinter Bob im Flug."""
    s = p["s"]
    c.save(); c.translate(p["x"], p["y"]); c.rotate(p["rot"]); c.scale(s, s)
    pts = [(0, 100)]
    for k in range(1, 8):
        pts.append((-30 * math.sin(t * 12 + k) * k / 7, 100 + k * 60))
    line(c, pts, 50); line(c, pts, 36, YEL)
    c.restore()


def wind(c, t, a=1.0, n=14, seed=1, dirn=-1, speed=1600):
    if a <= 0.01:
        return
    r = random.Random(seed)
    for k in range(n):
        y = r.uniform(100, 1800); L = r.uniform(120, 320)
        x = (r.uniform(0, 1600) + dirn * t * speed * r.uniform(0.7, 1.2)) % 1700 - 300
        line(c, [(x, y), (x - dirn * L, y)], 6, WHITE, 0.55 * a)


def cloud(c, x, y, s, a=1.0, col=(1, 1, 1)):
    for dx, dy, rr in ((0, 0, 110), (120, -50, 130), (250, 0, 100), (125, 35, 115), (-90, 25, 80)):
        c.new_path(); c.arc(x + dx * s, y + dy * s, rr * s, 0, 2 * math.pi); c.set_source_rgba(*col, a); c.fill()


def cloud_layer(c, t, off, y0, n=6, s=1.0, seed=3, a=0.95, col=(1, 1, 1)):
    r = random.Random(seed)
    for k in range(n):
        x = (r.uniform(0, 2400) - off * r.uniform(0.8, 1.2)) % 2400 - 600
        cloud(c, x, y0 + r.uniform(-120, 120), s * r.uniform(0.8, 1.3), a, col)


def sky_day(c, t, off=0.0):
    sky(c, SKY1, SKY2, H)
    c.new_path(); c.arc(880, 260, 110, 0, 2 * math.pi); c.set_source_rgba(1, 0.95, 0.6, 1); c.fill()
    glow(c, 880, 260, 300, (1, 0.95, 0.6), 0.6)
    clouds(c, off * 0.3, 2.5, 7, 0)


def rooftops(c, t, off=0.0, y0=1350):
    """Dächer unten im Bild, scrollen nach links."""
    cols = [rgb("F2C14E"), rgb("9AD1D4"), rgb("F78154"), rgb("B4A0E5"), rgb("8BD17C"), rgb("FFB5C2")]
    for k in range(-2, 9):
        hx = k * 230 - (off % 230)
        idx = (k + int(off // 230)) % 6
        hh = 260 + 90 * ((k + int(off // 230)) * 7 % 3)
        rrect(c, hx - 100, y0 + 400 - hh, 200, hh + 400, 0); fill_out(c, cols[idx], 7)
        c.new_path(); c.move_to(hx - 125, y0 + 400 - hh); c.line_to(hx, y0 + 280 - hh); c.line_to(hx + 125, y0 + 400 - hh); c.close_path(); fill_out(c, rgb("B5655A"), 7)
        rrect(c, hx + 40, y0 + 290 - hh, 36, 70, 4); fill_out(c, rgb("8E4B40"), 5)
        for wy in range(int(y0 + 430 - hh), int(y0 + 700), 110):
            rrect(c, hx - 60, wy, 40, 55, 8); fill_out(c, rgb("FFF6D6"), 4)
            rrect(c, hx + 20, wy, 40, 55, 8); fill_out(c, rgb("FFF6D6"), 4)


def goose(c, x, y, s, t, flap=0.0, shock=0.0, mirror=True, ph=0.0):
    """Gans im Flug, Blick nach links (mirror) bzw. rechts."""
    c.save(); c.translate(x, y); c.scale(-s if mirror else s, s)
    wa = math.sin(t * 9 + ph) * 0.9
    # hinterer Flügel
    c.save(); c.translate(-10, -20); c.rotate(-wa - 0.3)
    c.new_path(); c.move_to(0, 0); c.curve_to(-60, -140, -20, -220, 30, -200); c.curve_to(40, -100, 30, -40, 0, 0); fill_out(c, rgb("D8D8D0"), 6)
    c.restore()
    c.new_path(); c.save(); c.scale(1.6, 0.8); c.arc(0, 0, 70, 0, 2 * math.pi); c.restore(); fill_out(c, GOOSE, 7)
    c.new_path(); c.move_to(-105, -10); c.line_to(-160, -30); c.line_to(-150, 15); c.close_path(); fill_out(c, GOOSE, 6)
    # Hals + Kopf
    line(c, [(90, -10), (140, -40), (185, -50)], 40); line(c, [(90, -10), (140, -40), (185, -50)], 26, rgb("3A3A3A"))
    c.new_path(); c.arc(200, -55, 34, 0, 2 * math.pi); fill_out(c, rgb("3A3A3A"), 6)
    c.new_path(); c.arc(198, -45, 12, 0, 2 * math.pi); c.set_source_rgb(1, 1, 1); c.fill()
    c.new_path(); c.move_to(228, -62); c.line_to(275 + 10 * shock, -55); c.line_to(228, -40 + 14 * shock); c.close_path(); fill_out(c, BEAK, 5)
    er = 12 + 10 * shock
    c.new_path(); c.arc(208, -68, er, 0, 2 * math.pi); fill_out(c, WHITE, 4)
    c.new_path(); c.arc(210 - 4 * shock, -68, er * 0.45, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
    # vorderer Flügel
    c.save(); c.translate(0, -25); c.rotate(wa)
    c.new_path(); c.move_to(-30, 0); c.curve_to(-90, -170, 20, -250, 60, -210); c.curve_to(60, -110, 40, -40, 20, 0); c.close_path(); fill_out(c, GOOSE, 7)
    c.restore()
    for lx in (-80, -60):
        line(c, [(lx, 40), (lx - 50, 60)], 8, BEAK)
    c.restore()


def school_facade(c, t, off=0.0):
    sky(c, SKY1, SKY2)
    clouds(c, t * 30, 2.0, 2, -100)
    c.save(); c.translate(-off, 0)
    rrect(c, -300, 340, 2200, FLOOR - 340, 0); fill_out(c, BRICK, 9)
    for by in range(360, FLOOR, 60):
        for bx in range(-300 + (by // 60 % 2) * 50, 1900, 100):
            rrect(c, bx, by, 92, 52, 4); c.set_source_rgba(0, 0, 0, 0.08); c.fill()
    rrect(c, -320, 300, 2240, 60, 8); fill_out(c, rgb("8E4B40"), 8)
    text_out(c, "SCHULE", 860, 440, 80, WHITE, sw=10)
    c.restore()
    ground(c, rgb("9E9E9E"))


def class_window(c, x, y, w, h, inner=None):
    rrect(c, x - 16, y - 16, w + 32, h + 32, 10); fill_out(c, WHITE, 9)
    c.save(); rrect(c, x, y, w, h, 6); c.clip()
    c.rectangle(x, y, w, h); c.set_source_rgb(*rgb("FFF1C9")); c.fill()
    rrect(c, x + 30, y + 30, w * 0.55, h * 0.35, 6); fill_out(c, rgb("2E5E4E"), 6)
    if inner:
        inner(c)
    c.restore()
    line(c, [(x + w / 2, y), (x + w / 2, y + h)], 10, WHITE)
    rrect(c, x - 30, y + h + 10, w + 60, 30, 8); fill_out(c, rgb("D9D9D9"), 7)


def tv_cam(c, x, y, s, t, rot=0.0):
    c.save(); c.translate(x, y); c.scale(s, s)
    for a in (-0.35, 0, 0.35):
        line(c, [(0, -300), (math.sin(a) * 260, 0)], 14)
    c.rotate(rot)
    rrect(c, -150, -440, 300, 170, 24); fill_out(c, rgb("3A3A44"), 9)
    rrect(c, 150, -420, 110, 130, 14); fill_out(c, rgb("2A2A30"), 8)
    c.new_path(); c.arc(270, -355, 50, 0, 2 * math.pi); fill_out(c, rgb("6FB8FF"), 7)
    rrect(c, -100, -500, 160, 60, 14); fill_out(c, rgb("2A2A30"), 7)
    c.new_path(); c.arc(-110, -420, 16, 0, 2 * math.pi); c.set_source_rgb(*(RED if math.sin(t * 6) > 0 else rgb("5A1010"))); c.fill()
    text_out(c, "TV", -10, -330, 60, WHITE, sw=6)
    c.restore()


def mic(c, x, y, ang, s=1.0, col=RED):
    c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s)
    line(c, [(0, 0), (0, -260)], 22); line(c, [(0, 0), (0, -260)], 12, rgb("333333"))
    c.new_path(); c.arc(0, -290, 42, 0, 2 * math.pi); fill_out(c, rgb("6A6A6A"), 7)
    rrect(c, -36, -250, 72, 50, 10); fill_out(c, col, 6)
    c.restore()


def photo_cam(c, x, y, s, t0, t):
    c.save(); c.translate(x, y); c.scale(s, s)
    rrect(c, -90, -60, 180, 120, 18); fill_out(c, rgb("2A2A30"), 7)
    c.new_path(); c.arc(0, 0, 40, 0, 2 * math.pi); fill_out(c, rgb("6FB8FF"), 6)
    rrect(c, -70, -85, 60, 30, 8); fill_out(c, rgb("3A3A44"), 5)
    d = (t - t0) % 0.9
    if d < 0.12:
        glow(c, -40, -80, 260, (1, 1, 1), 1.0 - d / 0.12)
        star(c, -40, -80, 60, 0.3, WHITE, 1 - d / 0.12)
    c.restore()


def autograph(c, x, y, s, rot=0.0):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    rrect(c, -90, -120, 180, 240, 10); fill_out(c, WHITE, 6)
    line(c, [(-60, 20), (-30, -30), (0, 30), (30, -20), (60, 10)], 8, BLUE)
    star(c, 0, -70, 30, 0.2, YEL)
    c.restore()


def binoculars(c, x, y, s):
    c.save(); c.translate(x, y); c.scale(s, s)
    for sx in (-55, 55):
        rrect(c, sx - 45, -40, 90, 110, 30); fill_out(c, rgb("2A2A30"), 7)
        c.new_path(); c.arc(sx, -40, 34, 0, 2 * math.pi); fill_out(c, rgb("6FB8FF"), 6)
    rrect(c, -20, -20, 40, 40, 8); fill_out(c, rgb("3A3A44"), 5)
    c.restore()


def big_net(c, x, y, s, rot=0.0, t=0.0):
    """Riesiger Kescher, (x,y) = Griffende, Netz oben."""
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    line(c, [(0, 0), (0, -700)], 26); line(c, [(0, 0), (0, -700)], 16, POLE)
    c.save(); c.translate(0, -900)
    c.new_path(); c.save(); c.scale(1, 0.95); c.arc(0, 0, 220, 0, 2 * math.pi); c.restore()
    c.set_source_rgb(*OUT); c.set_line_width(18); c.stroke()
    c.new_path(); c.save(); c.scale(1, 0.95); c.arc(0, 0, 220, 0, 2 * math.pi); c.restore(); c.clip()
    for k in range(-6, 7):
        line(c, [(k * 40 - 260, -260), (k * 40 + 260, 260)], 4, NETC, 0.9)
        line(c, [(k * 40 + 260, -260), (k * 40 - 260, 260)], 4, NETC, 0.9)
    c.restore()
    c.restore()


def net_over(c, cx, cy, r, t, wig=0.0, a=1.0):
    """Netz, das über Bob liegt (Kuppel/Beutel)."""
    c.save()
    c.translate(cx + 10 * wig * math.sin(t * 25), cy)
    c.new_path()
    pts = []
    for k in range(25):
        an = math.pi + k * math.pi / 24
        rr = r * (1 + 0.04 * math.sin(k * 2 + t * 10) * wig)
        pts.append((math.cos(an) * rr, math.sin(an) * rr * 1.1))
    c.move_to(*pts[0])
    for p_ in pts[1:]:
        c.line_to(*p_)
    c.line_to(r * 0.95, r * 0.6); c.curve_to(r * 0.5, r * 1.05, -r * 0.5, r * 1.05, -r * 0.95, r * 0.6); c.close_path()
    c.set_source_rgba(1, 1, 1, 0.08 * a); c.fill_preserve()
    c.save(); c.clip()
    for k in range(-12, 13):
        dx = 8 * wig * math.sin(t * 20 + k)
        line(c, [(k * 50 - r * 1.3 + dx, -r * 1.3), (k * 50 + r * 1.3 + dx, r * 1.3)], 5, NETC, 0.95 * a)
        line(c, [(k * 50 + r * 1.3 - dx, -r * 1.3), (k * 50 - r * 1.3 - dx, r * 1.3)], 5, NETC, 0.95 * a)
    c.restore()
    c.set_source_rgba(*OUT, a); c.set_line_width(8); c.stroke()
    c.restore()


def night_city(c, t, off=0.0):
    sky(c, NIGHT1, NIGHT2, H)
    sky_stars(c, t, 1.0, 70, 7, 1200)
    c.save(); c.translate(820, 300); glow(c, 0, 0, 260, (1, 1, 0.85), 0.5); moon(c, 0, 0, 100); c.restore()
    c.save(); c.translate(-(off % 1400), 0)
    city_lights(c, t, 1250); c.translate(1400, 0); city_lights(c, t, 1250)
    c.restore()


def meadow(c, t, dawn=1.0):
    sky(c, DAWN1, DAWN2)
    c.new_path(); c.arc(300, FLOOR - 120, 150, 0, 2 * math.pi); c.set_source_rgba(1, 0.85, 0.4, 0.95); c.fill()
    glow(c, 300, FLOOR - 120, 520, (1, 0.8, 0.4), 0.7)
    for k, (hx, hr, col) in enumerate(((150, 520, rgb("9CD67E")), (900, 620, rgb("8BCB6C")))):
        c.new_path(); c.arc(hx, FLOOR + hr * 0.75, hr, math.pi, 2 * math.pi); fill_out(c, col, 8)
    ground(c, MEADOW)
    r = random.Random(5)
    for k in range(22):
        fx = r.uniform(-100, 1180); fy = r.uniform(FLOOR + 40, FLOOR + 420)
        line(c, [(fx, fy), (fx, fy - 40)], 5, rgb("3E8E41"))
        for j in range(5):
            an = j * 2 * math.pi / 5 + t
            c.new_path(); c.arc(fx + 12 * math.cos(an), fy - 46 + 12 * math.sin(an), 9, 0, 2 * math.pi)
            c.set_source_rgb(*(rgb("FFFFFF"), rgb("FFD1DC"), YEL)[k % 3]); c.fill()
        c.new_path(); c.arc(fx, fy - 46, 7, 0, 2 * math.pi); c.set_source_rgb(*rgb("FF9F1C")); c.fill()


def warm_heart(c, x, y, k, t):
    if k <= 0.01:
        return
    glow(c, x, y, 380 * k, (1, 0.75, 0.4), k)
    beat = 1 + 0.12 * max(0, math.sin(t * 7)) ** 8
    heart(c, x, y, 0.9 * k * beat, rgb("FF5A7A"), 1.0)


# ------------------------------------------------------------------ captions
CAPTIONS_RAW = [
    "Was wäre, wenn *nur* *du* *fliegen* kannst?",
    "Bob wacht auf – und *schwebt* an der *Decke!*",
    "Aus dem *Fenster,* über die *Dächer,* durch die *Wolken!*",
    "Er überholt *Gänse* – die gucken *ganz* *schön* *verdutzt.*",
    "Die *ganze* *Klasse* sieht ihn *vorbeischweben.*",
    "Bob ist ein *STAR:* *Fernsehen,* *Fotos,* *Autogramme!*",
    "Doch *Kevin* … *„Dieses* *Geheimnis* *gehört* *bald* *mir.“*",
    "Nachts schleicht Kevin mit einem *riesigen* *Netz* in den Garten.",
    "*ZACK!* Bob *zappelt* im *Netz!*",
    "*„Verrat* *mir,* wie du *fliegst!“*",
    "Bob ist *traurig.* Er weiß es *selbst* *nicht.*",
    "Er denkt an *Lena* – sein *Herz* wird *warm* und *leicht.*",
    "Er *hebt* *ab* – *mitsamt* *Netz* und *Kevin!*",
    "*„Lass* *mich* *runter,* *ich* *hab* *Höhenangst!“*",
    "Bob landet *sanft* – Kevin sagt: *„Danke.“*",
    "*Wer* *glücklich* *ist,* *wird* *leicht* … und *Kevin* *schwebt!*",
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
    """Hook: Bob schießt durchs Wolkenmeer auf die Kamera zu, dann Looping."""
    w, ui = [], []
    zoom = F(0, 0.45)
    w.append(lambda c: sky_day(c, t, t * 400))
    w.append(lambda c: cloud_layer(c, t, t * 900, 1500, 6, 1.4, 3, 1.0))
    q = prog(u, 0, zoom)
    if u < zoom:
        s = lerp(0.12, 0.75, ei(q))
        p = flyer(lerp(700, 540, q), lerp(600, 950, q), s, t, rot=lerp(0.4, 0.0, q) + 0.0, arm_l=-2.9, arm_r=2.9, look=(0, 0.3), mouth="grin")
        p.update(rot=0.0, arm_l=-2.8, arm_r=2.8)
    else:
        q2 = prog(u, zoom, d)
        an = q2 * 2 * math.pi
        p = flyer(540 + 330 * math.sin(an), 950 - 330 * (1 - math.cos(an)) * 0.8, 0.6, t, rot=1.35 + an, mouth="grin")
    w.append(lambda c: draw_bob(c, p))
    w.append(lambda c: cloud_layer(c, t, t * 1500, 1750, 4, 1.8, 9, 0.9))
    ui.append(lambda c: wind(c, t, 1.0, 16, 1, -1, 1800))
    if u > zoom:
        SCR.append(lambda c: WT(c, "WUUUSCH!", 540, 700, 150 * pop_in(u, zoom, 0.15), YEL, t, sw=18))
    label(u, t, zoom, "WAS WÄRE, WENN…", "NUR DU KANNST FLIEGEN?!", rgb("6FD3FF"))
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[0] + zoom, 0.15, (1, 1, 1))],
                cam=dict(z=lerp(1.0, 0.9, q), fx=540, fy=960, rot=0.03 * math.sin(t * 3)))


def S1(t, u, d):
    """Kinderzimmer: Bob wacht auf, schwebt hoch, stößt an die Decke (BONK), Decke fällt runter."""
    w, ui = [], []
    wake = F(1, 0.12); up = F(1, 0.4); bonk = F(1, 0.75)
    w.append(lambda c: bedroom(c, t, night=0.0, moon=False))
    # Bett
    w.append(lambda c: (rrect(c, 160, FLOOR - 200, 760, 200, 20), fill_out(c, rgb("8B5A3C"), 9),
                        rrect(c, 140, FLOOR - 330, 60, 330, 14), fill_out(c, rgb("8B5A3C"), 8),
                        rrect(c, 880, FLOOR - 280, 60, 280, 14), fill_out(c, rgb("8B5A3C"), 8)))
    q = eio(prog(u, up, bonk))
    by = lerp(FLOOR - 230, 620, q) + (14 * math.sin(t * 3) if u > bonk + 0.2 else 0)
    if u > bonk:
        by += 40 * math.sin(min(1, (u - bonk) / 0.25) * math.pi)
    p = bob(x=540, y=by, s=0.55, center=True, rot=lerp(1.57, 0.0, eio(prog(u, wake, up + 0.3))), mouth="line" if u < wake else ("o" if u > up else "smile"),
            blink=0.05 if u < wake else 1.0, es=1.0 + 0.4 * (u > up), brow=0.4 if u > up else None, brow_up=25 * (u > up),
            arm_l=-0.3 - 1.8 * (u > up), arm_r=0.3 + 1.8 * (u > up), stars=1.0 * (u > bonk), t=t, leg_l=-0.3 * (u > up), leg_r=0.3 * (u > up))
    w.append(lambda c: draw_bob(c, p))
    bq = prog(u, up, up + 0.8)
    w.append(lambda c: (rrect(c, 220, lerp(FLOOR - 290, FLOOR - 240, bq) - 600 * bq * (1 - bq) * 0, 640, 110, 40), fill_out(c, BLUE, 8)) if u > up else
             (rrect(c, 220, FLOOR - 290, 640, 110, 40), fill_out(c, BLUE, 8)))
    if u < wake:
        SCR.append(lambda c: WT(c, "Zzz…", 760, 1000, 90, BLUE, t, sw=12))
    if u > up:
        ui.append(lambda c: sparkle(c, 540 + 200 * math.sin(t * 3), by + 150, 30, 0.8))
        ui.append(lambda c: sparkle(c, 540 - 200 * math.sin(t * 3 + 1), by + 250, 24, 0.8))
    if u > bonk:
        SCR.append(lambda c: WT(c, "BONK!", 540, 1350, 160 * pop_in(u, bonk, 0.15), YEL, t, sw=20))
        IMPACTS.append((FA(1, 0.75), 0.4))
    label(u, t, up, "BOB WACHT AUF…", "UND SCHWEBT!", rgb("6FD3FF"))
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.85, 0.95, q), fx=540, fy=lerp(1050, 850, q)))


def S2(t, u, d):
    """Flug aus dem Fenster über die Dächer und durch Wolken."""
    w, ui = [], []
    roofs_t = F(2, 0.3); clouds_t = F(2, 0.65)
    off = u * 700
    hq = eio(prog(u, clouds_t - 0.3, clouds_t + 0.4))
    w.append(lambda c: sky_day(c, t, off))
    w.append(lambda c: (c.save(), c.translate(0, 900 * hq), rooftops(c, t, off * 1.3), c.restore()))
    p = flyer(lerp(-150, 520, eo(prog(u, 0, roofs_t))) + 20 * math.sin(t * 2), 900 + 60 * math.sin(t * 2.5) - 120 * hq, 0.55, t, rot=1.35 + 0.1 * math.sin(t * 2),
              mouth="grin", happy=u > roofs_t)
    w.append(lambda c: cape(c, p, t))
    w.append(lambda c: draw_bob(c, p))
    if u > clouds_t - 0.4:
        w.append(lambda c: cloud_layer(c, t, off * 3, 1700 - 300 * hq, 5, 1.6, 13, 0.95 * hq))
    ui.append(lambda c: wind(c, t, 0.8, 12, 4, -1, 1500))
    if u > roofs_t:
        SCR.append(lambda c: WT(c, "JUHUUU!", 540, 1250, 140 * pop_in(u, roofs_t), YEL, t, sw=18))
    label(u, t, clouds_t, "ÜBER DIE DÄCHER…", "DURCH DIE WOLKEN!", WHITE)
    return dict(world=w, ui=ui, cam=dict(z=0.9, fx=540, fy=960, rot=0.02 * math.sin(t * 2)))


def S3(t, u, d):
    """Gänse-Keilformation fliegt, Bob überholt, Gänse gucken verdutzt (große Augen)."""
    w, ui = [], []
    pass_t = F(3, 0.35); look = F(3, 0.6)
    w.append(lambda c: sky_day(c, t, t * 300))
    w.append(lambda c: cloud_layer(c, t, t * 400, 1600, 5, 1.3, 5, 0.9))
    sh = eback(prog(u, look, look + 0.3))
    for k, (gx, gy) in enumerate(((620, 820), (760, 940), (900, 1060), (760, 700), (900, 580))):
        w.append(lambda c, gx=gx, gy=gy, k=k: goose(c, gx + 15 * math.sin(t * 2 + k), gy + 12 * math.sin(t * 3 + k), 0.75, t, shock=sh, mirror=False, ph=k))
    bx = lerp(-200, 1250, ei(prog(u, 0.1, pass_t + 1.2)))
    p = flyer(bx, 820 + 30 * math.sin(t * 3), 0.5, t, rot=1.4, mouth="grin", happy=True)
    w.append(lambda c: cape(c, p, t))
    w.append(lambda c: draw_bob(c, p))
    if u > pass_t:
        SCR.append(lambda c: WT(c, "HUP? HUUUP?!", 540, 1350, 120 * pop_in(u, look), WHITE, t, sw=16))
        if u > look:
            for k in range(3):
                ui.append(lambda c, k=k: text_out(c, "?", 560 + k * 170, 560 + 120 * k, 90 * pop_in(u, look + 0.1 * k), YEL, sw=10))
    ui.append(lambda c: wind(c, t, 0.5, 8, 7, -1, 900))
    label(u, t, look, "BOB ÜBERHOLT GÄNSE…", "SIE SIND VERDUTZT!", WHITE)
    return dict(world=w, ui=ui, cam=dict(z=0.9, fx=600, fy=900))


def S4(t, u, d):
    """Schulfassade: Kinder in den Fenstern, Bob schwebt winkend vorbei, alle pressen die Nasen ans Glas."""
    w, ui = [], []
    by_t = F(4, 0.25); react = F(4, 0.5)
    w.append(lambda c: school_facade(c, t))
    kids = [(LENA, True), (MIA, False), (TOM, False), (ALI, False)]
    wins = [(90, 640), (580, 640), (90, 1060), (580, 1060)]
    sh = u > react
    for k, ((col, bow), (wx, wy)) in enumerate(zip(kids, wins)):
        def inner(c, col=col, bow=bow, wx=wx, wy=wy, k=k):
            kp = bob(x=wx + 205, y=wy + 300 - 30 * (sh and k % 2 == 0) * abs(math.sin(t * 8 + k)), s=0.38, body=col, bow=bow,
                     look=(math.copysign(1, (lerp(-200, 1300, prog(u, by_t, d)) - wx - 205)) if u > by_t else 0, -0.4),
                     mouth="o" if sh else "line", es=1.0 + 0.4 * sh, brow_up=25 * sh, t=t,
                     arm_l=-2.5 if sh else -0.2, arm_r=2.5 if sh else 0.2)
            draw_bob(c, kp)
        w.append(lambda c, wx=wx, wy=wy, inner=inner: class_window(c, wx, wy, 410, 330, inner))
    bx = lerp(-250, 1300, prog(u, by_t, d))
    p = bob(x=bx, y=1020 + 40 * math.sin(t * 2.5), s=0.48, center=True, rot=0.15, mouth="grin", happy=True, arm_l=-0.3, arm_r=2.6 + 0.4 * math.sin(t * 12),
            leg_l=-0.2, leg_r=0.3, t=t)
    w.append(lambda c: draw_bob(c, p))
    if by_t < u < react:
        SCR.append(lambda c: WT(c, "HALLOOO!", lerp(300, 800, prog(u, by_t, d)), 1520, 120 * pop_in(u, by_t), YEL, t, sw=16))
    if u > react:
        SCR.append(lambda c: WT(c, "BOB FLIEGT?!", 540, 1500, 120 * pop_in(u, react), WHITE, t, sw=16))
    label(u, t, react, "IN DER SCHULE…", "ALLE STARREN!", YEL)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.95, 0.88, eio(prog(u, 0, d))), fx=540, fy=980))


def S5(t, u, d):
    """Bob als Star: TV-Kamera, Mikrofone, Blitzlicht-Gewitter, Autogramme regnen."""
    w, ui = [], []
    tv_t = F(5, 0.3); foto = F(5, 0.55); auto = F(5, 0.75)
    w.append(lambda c: (sky(c, rgb("2A1E5C"), rgb("6A4C93")), ground(c, rgb("C0392B"))))
    for k in range(7):
        an = -0.6 + k * 0.2 + 0.1 * math.sin(t * 1.5 + k)
        w.append(lambda c, an=an: (c.save(), c.translate(540, -200), c.rotate(an), c.new_path(), c.move_to(-30, 0), c.line_to(30, 0), c.line_to(160, 2000), c.line_to(-160, 2000), c.close_path(),
                                   c.set_source_rgba(1, 0.95, 0.7, 0.08), c.fill(), c.restore()))
    w.append(lambda c: (rrect(c, 240, FLOOR - 80, 600, 80, 10), fill_out(c, GOLD, 8)))
    p = bob(x=540, y=FLOOR - 80 - 60 * abs(math.sin(t * 3)), s=0.62, mouth="grin", happy=True, shades=prog(u, tv_t, tv_t + 0.4), t=t,
            arm_l=-2.6 + 0.2 * math.sin(t * 10), arm_r=2.6 - 0.2 * math.sin(t * 10), blush=0.4)
    w.append(lambda c: draw_bob(c, p))
    if u > tv_t:
        tq = eo(prog(u, tv_t, tv_t + 0.5))
        w.append(lambda c: tv_cam(c, lerp(1300, 900, tq), FLOOR + 200, 0.8, t, -0.1))
        w.append(lambda c: mic(c, lerp(-200, 260, tq), FLOOR + 120, 0.45, 0.9, BLUE))
        w.append(lambda c: mic(c, lerp(-300, 180, tq), FLOOR + 220, 0.65, 0.9, RED))
    if u > foto:
        for k, (fx, fy) in enumerate(((150, 1650), (400, 1750), (700, 1720), (950, 1600))):
            ui.append(lambda c, fx=fx, fy=fy, k=k: photo_cam(c, fx, fy, 0.9, ST[5] + foto + k * 0.23, t))
        SCR.append(lambda c: WT(c, "KLICK! KLICK!", 540, 700, 110 * pop_in(u, foto), WHITE, t, sw=14))
    if u > auto:
        r = random.Random(3)
        for k in range(10):
            ph = ((u - auto) * 0.6 + k / 10) % 1
            ax = r.uniform(80, 1000); rr = r.uniform(-1, 1)
            ui.append(lambda c, ax=ax, ph=ph, rr=rr: autograph(c, ax + 60 * math.sin(ph * 6 + rr), -200 + 1900 * ph, 0.6, rr + ph * 3))
    SCR.append(lambda c: WT(c, "SUPERSTAR!", 540, 700, 140 * pop_in(u, 0.1), YEL, t, sw=18) if u < foto else None)
    label(u, t, tv_t, "BOB IST BERÜHMT!", "FERNSEHEN! FOTOS! AUTOGRAMME!", YEL, b_size=86)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.85, 0.95, eio(prog(u, 0, d))), fx=540, fy=1050))


def S6(t, u, d):
    """Kevin-Close-up hinter einer Mülltonne mit Fernglas, kneift die Augen, flüstert."""
    w, ui = [], []
    sq = F(6, 0.2); wh = F(6, 0.5)
    w.append(lambda c: (sky(c, rgb("3A2F5B"), rgb("7A5C8C")), ground(c, rgb("4A4F5E"))))
    w.append(lambda c: (c.save(), c.translate(0, 0), rooftops(c, t, 0, 1050), c.restore()))
    # Bob winzig in der Ferne am Himmel
    w.append(lambda c: draw_bob(c, flyer(820 + 80 * math.sin(t), 520 + 30 * math.sin(t * 2), 0.14, t, rot=1.4)))
    kp = kevin(x=500, y=FLOOR + 380, s=1.15, look=(0.6, -0.5), mouth="line" if u < wh else "grin", es=1.0 if u < sq else 0.55, brow=-0.7 if u > sq else None,
               t=t, arm_l=-0.3, arm_r=0.3, rage=0.4 * prog(u, sq, wh))
    w.append(lambda c: draw_bob(c, kp))
    if u < sq + 0.4:
        w.append(lambda c: binoculars(c, 500, FLOOR - 560, 1.6))
    w.append(lambda c: (rrect(c, 700, FLOOR - 300, 360, 460, 20), fill_out(c, rgb("6B7A80"), 9), rrect(c, 680, FLOOR - 340, 400, 60, 14), fill_out(c, rgb("57656A"), 8)))
    if u > wh:
        SCR.append(lambda c: say(c, 560, 640, ["Dieses Geheimnis…", "gehört bald MIR!"], pop_in(u, wh), tail=(-0.2, 1), size=60, col=rgb("E8FFE8")))
        IMPACTS.append((FA(6, 0.5), 0.25))
    label(u, t, sq, "DOCH KEVIN…", "HECKT EINEN PLAN AUS!", KEV)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.05, 0.2, 0.05), 0.4 + 0.2 * prog(u, sq, wh))],
                cam=dict(z=lerp(0.9, 1.15, eio(prog(u, 0, d))), fx=lerp(540, 520, eio(prog(u, 0, d))), fy=lerp(960, 900, eio(prog(u, 0, d)))))


def S7(t, u, d):
    """Nacht-Garten: Bob döst auf der Gartenbank, Kevin schleicht auf Zehenspitzen mit Riesen-Netz."""
    w, ui = [], []
    w.append(lambda c: garden(c, t))
    pb = bob(x=820, y=FLOOR + 160, s=0.55, sit=1.0, mouth="smile", blink=0.05, happy=False, t=t, look=(0, 0), arm_l=-0.4, arm_r=0.4)
    w.append(lambda c: (rrect(c, 640, FLOOR + 60, 360, 40, 10), fill_out(c, POLE, 7), rrect(c, 660, FLOOR + 100, 30, 120, 6), fill_out(c, POLE, 6),
                        rrect(c, 950, FLOOR + 100, 30, 120, 6), fill_out(c, POLE, 6)))
    w.append(lambda c: draw_bob(c, pb))
    kx = lerp(-150, 430, prog(u, 0, d))
    tip = abs(math.sin(t * 5))
    kp = kevin(x=kx, y=FLOOR + 260 - 20 * tip, s=0.6, look=(1, -0.2), mouth="grin", es=0.6, brow=-0.6, t=t, arm_l=-0.5, arm_r=2.2)
    walk(kp, t, 6, 0.3)
    w.append(lambda c: big_net(c, kx + 120, FLOOR + 30 - 20 * tip, 0.75, 0.35 + 0.05 * math.sin(t * 3), t))
    w.append(lambda c: draw_bob(c, kp))
    SCR.append(lambda c: WT(c, "Zzz…", 860, 1080, 80, rgb("BDE9FF"), t, sw=10))
    if u > F(7, 0.4):
        SCR.append(lambda c: WT(c, "PSSST…", lerp(200, 500, prog(u, 0, d)), 900, 100 * pop_in(u, F(7, 0.4)), KEV, t, sw=14))
    label(u, t, F(7, 0.5), "IN DER NACHT…", "KEVIN MIT EINEM RIESEN-NETZ!", KEV, b_size=90)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0, 0, 0.1), 0.45)], cam=dict(z=0.9, fx=lerp(460, 620, eio(prog(u, 0, d))), fy=1100))


def S8(t, u, d):
    """ZACK: Netz saust herab, Bob zappelt, Kevin lacht."""
    w, ui = [], []
    zack = F(8, 0.08); laugh = F(8, 0.6)
    w.append(lambda c: garden(c, t))
    nq = eback(prog(u, 0, zack + 0.15))
    wig = 1.0 if u > zack else 0.0
    pb = bob(x=700 + 20 * math.sin(t * 22) * wig, y=FLOOR + 220, s=0.6, mouth="o", es=1.4, brow=0.6, brow_up=30, t=t,
             arm_l=-2.4 + 0.6 * math.sin(t * 18), arm_r=2.4 - 0.6 * math.sin(t * 18 + 1), leg_l=-0.4 * math.sin(t * 20), leg_r=0.4 * math.sin(t * 20))
    w.append(lambda c: draw_bob(c, pb))
    if u > zack:
        w.append(lambda c: net_over(c, 700, FLOOR - 120, 330, t, wig))
    kp = kevin(x=260, y=FLOOR + 260, s=0.6, look=(1, 0), mouth="grin", happy=u > laugh, es=0.8, t=t, arm_l=-0.4, arm_r=1.6,
               rot=0.08 * math.sin(t * 14) * (u > laugh))
    w.append(lambda c: line(c, [(380, FLOOR - 20), (lerp(380, 560, nq), lerp(FLOOR - 700, FLOOR - 300, nq))], 26))
    w.append(lambda c: line(c, [(380, FLOOR - 20), (lerp(380, 560, nq), lerp(FLOOR - 700, FLOOR - 300, nq))], 16, POLE))
    w.append(lambda c: draw_bob(c, kp))
    if u > zack:
        SCR.append(lambda c: WT(c, "ZACK!!", 540, 620, 180 * pop_in(u, zack, 0.15), YEL, t, sw=22))
        ui.append(lambda c: puff(c, t, ST[8] + zack, 700, FLOOR + 200, 10, rgb("BDE9FF"), 0.8, 260))
    if u > laugh:
        SCR.append(lambda c: WT(c, "HAHAHA!", 300, 860, 120 * pop_in(u, laugh), KEV, t, sw=16))
    label(u, t, zack, "UND DANN…", "BOB ZAPPELT IM NETZ!", YEL)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[8] + zack, 0.15), lambda c: vignette(c, (0, 0, 0.1), 0.4)],
                cam=dict(z=lerp(1.05, 0.9, eio(prog(u, zack, zack + 0.5))), fx=560, fy=1080, rot=0.03 * math.sin(t * 40) * (zack < u < zack + 0.5)))


def S9(t, u, d):
    """Kevin baut sich auf und droht, Bob im Netz zittert."""
    w, ui = [], []
    th = F(9, 0.05)
    w.append(lambda c: garden(c, t))
    pb = bob(x=760, y=FLOOR + 220, s=0.55, sit=1.0, mouth="frown", es=1.2, brow=0.7, t=t, arm_l=-0.5, arm_r=0.5, sx=1 + 0.02 * math.sin(t * 40))
    w.append(lambda c: draw_bob(c, pb))
    w.append(lambda c: net_over(c, 760, FLOOR + 10, 250, t, 0.3))
    kp = kevin(x=330, y=FLOOR + 300, s=0.78, look=(1, -0.1), mouth="grin", es=0.7, brow=-0.8, rage=0.5, t=t, arm_l=-0.3, arm_r=1.8 + 0.3 * math.sin(t * 8))
    w.append(lambda c: draw_bob(c, kp))
    SCR.append(lambda c: say(c, 520, 560, ["Verrat mir, wie du fliegst…", "sonst kommst du nie raus!"], pop_in(u, th), tail=(-0.3, 1), size=52, col=rgb("E8FFE8")))
    label(u, t, F(9, 0.5), "KEVIN DROHT…", "VERRAT ES MIR!", KEV)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.1, 0, 0), 0.4)],
                cam=dict(z=lerp(0.9, 1.05, eio(prog(u, 0, d))), fx=lerp(540, 480, eio(prog(u, 0, d))), fy=1050))


def S10(t, u, d):
    """Traurig: Bob im Netz, Tränen, Fragezeichen."""
    w, ui = [], []
    q_t = F(10, 0.45)
    w.append(lambda c: garden(c, t))
    pb = bob(x=540, y=FLOOR + 220, s=0.68, sit=1.0, mouth="frown", tears=prog(u, 0.3, 2.0), tt=t, brow=0.8, look=(0, 0.4), t=t, arm_l=-0.5, arm_r=0.5)
    w.append(lambda c: draw_bob(c, pb))
    w.append(lambda c: net_over(c, 540, FLOOR - 10, 300, t, 0.0))
    if u > q_t:
        for k in range(3):
            ui.append(lambda c, k=k: text_out(c, "?", 300 + k * 240, 760 - 40 * (k % 2) + 15 * math.sin(t * 3 + k), 110 * pop_in(u, q_t + 0.15 * k), rgb("BDE9FF"), sw=10))
        SCR.append(lambda c: WT(c, "ICH WEISS ES NICHT…", 540, 820, 90 * pop_in(u, q_t), TEAR, t, sw=14))
    label(u, t, q_t, "BOB IST TRAURIG…", "", TEAR)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.02, 0.05, 0.25), 0.55)],
                cam=dict(z=lerp(0.9, 1.1, eio(prog(u, 0, d))), fx=540, fy=lerp(1050, 1000, eio(prog(u, 0, d)))))


def S11(t, u, d):
    """Gedankenblase Lena, Herz glüht warm, goldenes Licht um Bob."""
    w, ui = [], []
    th = F(11, 0.1); warm = F(11, 0.45)
    wk = eio(prog(u, warm, d))
    w.append(lambda c: garden(c, t))
    w.append(lambda c: (c.set_source_rgba(1, 0.75, 0.4, 0.25 * wk), c.rectangle(-900, -900, W + 1800, H + 1800), c.fill()))
    w.append(lambda c: glow(c, 540, 1300, 700 * wk + 1, (1, 0.8, 0.45), wk))
    pb = bob(x=540, y=FLOOR + 220, s=0.68, sit=1.0, mouth="smile" if u > warm else "line", happy=u > warm + 0.5, blush=0.6 * wk, brow=0.3, look=(0.3, -0.6), t=t,
             arm_l=-0.5, arm_r=0.5)
    w.append(lambda c: draw_bob(c, pb))
    w.append(lambda c: net_over(c, 540, FLOOR - 10, 300, t, 0.0))
    ui.append(lambda c: thought(c, 760, 640 + 10 * math.sin(t * 2), 170, pop_in(u, th, 0.35), "lena", t))
    for k, (x, y) in enumerate(((610, 900), (660, 810))):
        if u > th:
            ui.append(lambda c, x=x, y=y: (c.new_path(), c.arc(x, y, 18 + 8 * (y < 850), 0, 2 * math.pi), c.set_source_rgb(1, 1, 1), c.fill()))
    ui.append(lambda c: warm_heart(c, 540, 1240, wk, t))
    if u > warm + 0.4:
        for k in range(5):
            ph = ((u - warm) * 0.8 + k / 5) % 1
            ui.append(lambda c, k=k, ph=ph: sparkle(c, 380 + k * 80, 1400 - 500 * ph, 26, 1 - ph))
        SCR.append(lambda c: WT(c, "WARM… UND LEICHT…", 540, 1520, 90 * pop_in(u, warm + 0.4), rgb("FFD08A"), t, sw=14))
    label(u, t, warm, "ER DENKT AN LENA…", "SEIN HERZ WIRD WARM!", PINK)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.9, 1.0, eio(prog(u, 0, d))), fx=560, fy=1000))


def S12(t, u, d):
    """Abheben mit Netz, Kevin hängt am Stiel – Garten bleibt unten."""
    w, ui = [], []
    lift = F(12, 0.08); kev_t = F(12, 0.55)
    lq = ei(prog(u, lift, d + 0.4))
    w.append(lambda c: (c.save(), c.translate(0, 1300 * lq), garden(c, t), c.restore()))
    w.append(lambda c: glow(c, 540, 900 - 200 * lq, 500, (1, 0.8, 0.45), 0.6))
    by = 1150 - 500 * lq
    pb = bob(x=540 + 15 * math.sin(t * 3), y=by, s=0.6, center=True, mouth="grin", happy=True, arm_l=-2.6, arm_r=2.6, t=t, leg_l=-0.2, leg_r=0.2)
    w.append(lambda c: draw_bob(c, pb))
    w.append(lambda c: net_over(c, 540 + 15 * math.sin(t * 3), by + 30, 250, t, 0.2))
    sw = 0.25 * math.sin(t * 4)
    ky = by + 260 + 200 * (1 - prog(u, lift, kev_t))
    def kev_hang(c):
        line(c, [(540, by + 270), (540 + math.sin(sw) * 380, ky + 380)], 22); line(c, [(540, by + 270), (540 + math.sin(sw) * 380, ky + 380)], 13, POLE)
        kp = kevin(x=540 + math.sin(sw) * 420, y=ky + 820, s=0.5, mouth="o", es=1.5, brow=0.7, brow_up=30, t=t, arm_l=-2.9, arm_r=2.9,
                   leg_l=-0.6 * math.sin(t * 16), leg_r=0.6 * math.sin(t * 16), rot=sw * 0.5)
        draw_bob(c, kp)
    if u > lift:
        w.append(kev_hang)
        ui.append(lambda c: puff(c, t, ST[12] + lift, 540, 1400 + 1300 * lq, 12, rgb("BDE9FF"), 0.8, 260))
        SCR.append(lambda c: WT(c, "WUUUSCH!", 540, 680, 140 * pop_in(u, lift, 0.15), YEL, t, sw=18))
    if u > kev_t:
        SCR.append(lambda c: WT(c, "UND KEVIN?!", 780, 1250, 110 * pop_in(u, kev_t), KEV, t, sw=16))
    label(u, t, lift, "BOB HEBT AB…", "MIT NETZ UND KEVIN!", YEL)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[12] + lift, 0.2, (1, 0.9, 0.7))],
                cam=dict(z=0.85, fx=540, fy=lerp(1050, 1150, lq)))


def S13(t, u, d):
    """Hoch über der nächtlichen Stadt: Kevin klammert sich an den Stiel und schreit."""
    w, ui = [], []
    scream = F(13, 0.35)
    w.append(lambda c: night_city(c, t, u * 200))
    sw = 0.3 * math.sin(t * 3)
    bx = 540 + 60 * math.sin(t * 1.2); by = 600 + 30 * math.sin(t * 2)
    pb = bob(x=bx, y=by, s=0.5, center=True, mouth="smile", arm_l=-2.6, arm_r=2.6, t=t, look=(0, 1))
    w.append(lambda c: draw_bob(c, pb))
    w.append(lambda c: net_over(c, bx, by + 30, 210, t, 0.1))
    ex, ey = bx + math.sin(sw) * 380, by + 230 + math.cos(sw) * 380
    w.append(lambda c: (line(c, [(bx, by + 230), (ex, ey)], 22), line(c, [(bx, by + 230), (ex, ey)], 13, POLE)))
    kp = kevin(x=ex, y=ey + 470, s=0.6, mouth="o", es=1.6, brow=0.8, brow_up=35, tears=0.6 * (u > scream), tt=t, t=t, arm_l=-2.95, arm_r=2.95,
               leg_l=-0.7 * math.sin(t * 18), leg_r=0.7 * math.sin(t * 18), rot=sw * 0.6, sx=1 + 0.03 * math.sin(t * 50))
    w.append(lambda c: draw_bob(c, kp))
    ui.append(lambda c: wind(c, t, 0.5, 10, 3, 1, 700))
    if u > scream:
        SCR.append(lambda c: say(c, 540, 1500, ["Lass mich runter!", "Ich hab HÖHENANGST!"], pop_in(u, scream), tail=(0.2, -1), size=58, col=rgb("E8FFE8")))
        IMPACTS.append((FA(13, 0.35), 0.25))
    SCR.append(lambda c: WT(c, "AAAAAH!", 760, 1100, 120 * pop_in(u, 0.15), KEV, t, sw=16))
    label(u, t, scream, "KEVIN KLAMMERT SICH FEST…", "", KEV)
    return dict(world=w, ui=ui, cam=dict(z=0.88, fx=540, fy=lerp(900, 1050, eio(prog(u, 0, d))), rot=0.02 * math.sin(t * 2)))


def S14(t, u, d):
    """Sanfte Landung auf einer Morgenwiese, Kevin sagt kleinlaut Danke."""
    w, ui = [], []
    land = F(14, 0.3); thanks = F(14, 0.7)
    w.append(lambda c: meadow(c, t))
    lq = eo(prog(u, 0, land))
    pb = bob(x=700, y=lerp(500, FLOOR + 150, lq), s=0.6, mouth="smile", happy=u > land, t=t, arm_l=-2.0 * (1 - lq) - 0.3, arm_r=2.0 * (1 - lq) + 0.3,
             look=(-0.8, 0))
    w.append(lambda c: draw_bob(c, pb))
    kq = eo(prog(u, 0, land + 0.2))
    kp = kevin(x=330, y=lerp(800, FLOOR + 170, kq), s=0.6, mouth="o" if u < thanks else "smile", es=0.9 if u < thanks else 1.0, blush=0.7 * (u > thanks), look=(0.8, 0.3),
               t=t, arm_l=-0.3, arm_r=0.6, rot=0.05 * math.sin(t * 3) * (u < land), head_rot=0.12 * (u > thanks))
    w.append(lambda c: draw_bob(c, kp))
    if u > land:
        w.append(lambda c: (c.save(), c.translate(520, FLOOR + 210), c.scale(1, 0.4), c.new_path(), c.arc(0, 0, 260, 0, 2 * math.pi), c.restore(),
                            c.set_source_rgba(*NETC, 0.0), c.fill()))
        ui.append(lambda c: puff(c, t, ST[14] + land, 520, FLOOR + 170, 8, rgb("FFFFFF"), 0.8, 200))
        SCR.append(lambda c: WT(c, "PUFF…", 540, 1150, 110 * pop_in(u, land), WHITE, t, sw=14))
    if u > thanks:
        SCR.append(lambda c: say(c, 360, 900, ["…Danke."], pop_in(u, thanks), tail=(0, 1), size=66, col=rgb("E8FFE8")))
        ui.append(lambda c: hearts_burst(c, t, ST[14] + thanks, 520, 1100, 8))
    label(u, t, land, "BOB LANDET SANFT…", "KEVIN SAGT: DANKE!", PINK)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.85, 1.0, eio(prog(u, land, d))), fx=520, fy=lerp(1000, 1100, eio(prog(u, land, d)))))


def S15(t, u, d):
    """TWIST: Bob erklärt das Geheimnis, Kevin lacht – und schwebt plötzlich hoch."""
    w, ui = [], []
    secret = F(15, 0.05); laugh = F(15, 0.55); flt = F(15, 0.65)
    w.append(lambda c: meadow(c, t))
    pb = bob(x=720, y=FLOOR + 150 - (40 * math.sin(t * 2) + 60 if u > flt else 0), s=0.6, mouth="grin", happy=True, t=t, look=(-0.8, -0.3 if u > flt else 0),
             arm_l=-1.5 if u < laugh else -2.6, arm_r=0.3 if u < laugh else 2.6, es=1.0 + 0.3 * (u > flt))
    w.append(lambda c: draw_bob(c, pb))
    fq = ei(prog(u, flt, d + 0.5))
    kp = kevin(x=330, y=FLOOR + 170 - 700 * fq, s=0.6, mouth="grin" if u < flt + 0.5 else "o", happy=laugh < u < flt + 0.5, es=1.0 + 0.5 * (u > flt + 0.5),
               brow_up=30 * (u > flt + 0.5), t=t, arm_l=-0.3 - 2.3 * (u > flt + 0.5), arm_r=0.3 + 2.3 * (u > flt + 0.5),
               rot=0.08 * math.sin(t * 14) * (laugh < u < flt + 0.5), leg_l=-0.3 * fq, leg_r=0.3 * fq)
    w.append(lambda c: draw_bob(c, kp))
    if u > flt:
        ui.append(lambda c: glow(c, 330, FLOOR - 100 - 700 * fq, 400, (0.6, 1, 0.6), 0.6))
        for k in range(4):
            ph = ((u - flt) + k / 4) % 1
            ui.append(lambda c, k=k, ph=ph: sparkle(c, 250 + k * 50, FLOOR - 700 * fq + 200 * ph, 24, 1 - ph))
    if secret < u < laugh:
        SCR.append(lambda c: say(c, 600, 640, ["Wer glücklich ist,", "wird leicht!"], pop_in(u, secret), tail=(0.3, 1), size=60))
    if u > laugh:
        SCR.append(lambda c: WT(c, "HAHAHA!", 330, 620, 110 * pop_in(u, laugh), KEV, t, sw=16) if u < flt + 0.5 else None)
    if u > flt + 0.5:
        SCR.append(lambda c: WT(c, "KEVIN SCHWEBT?!", 540, 1450, 130 * pop_in(u, flt + 0.5), YEL, t, sw=18))
        IMPACTS.append((FA(15, 0.65) + 0.5, 0.5))
    label(u, t, laugh, "DAS GEHEIMNIS?", "KEVIN LACHT… UND SCHWEBT!", KEV, b_size=90)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[15] + flt + 0.5, 0.12)],
                cam=dict(z=lerp(0.9, 0.8, fq), fx=lerp(520, 480, fq), fy=lerp(1050, 850, fq)))


def S16(t, u, d):
    schreib = F(16, 0.5)
    folge = F(16, 0.8)
    w = [lambda c: sky_day(c, t, t * 200), lambda c: cloud_layer(c, t, t * 300, 1600, 6, 1.4, 3, 1.0)]
    kq = prog(u, 0, 0.3)

    def endcard(c):
        c.set_source_rgba(0.02, 0.05, 0.2, 0.55 * kq); c.paint()
        s1 = max(0.001, eback(prog(u, 0.05, 0.35)))
        text_out(c, "Was würdest DU tun,", 540, 430, 84 * s1, WHITE, sw=14)
        text_out(c, "wenn du FLIEGEN", 540, 550, 104 * s1, rgb("6FD3FF"), sw=14)
        text_out(c, "könntest?", 540, 670, 96 * s1, YEL, sw=14)
        s2 = max(0.001, eback(prog(u, 0.4, 0.7)))
        draw_bob(c, flyer(330, 1050 + 30 * math.sin(t * 2), 0.42 * s2, t, rot=1.35))
        draw_bob(c, kevin(x=770, y=1050 + 30 * math.sin(t * 2 + 1), s=0.42 * s2, center=True, mouth="grin", happy=True, arm_l=-2.6, arm_r=2.6, rot=0.2 * math.sin(t * 2), t=t))
        text_out(c, "Schreib's in die Kommentare!", 540, 1390, 56 * max(0.001, eback(prog(u, schreib, schreib + 0.3))), YEL)
        s4 = max(0.001, eback(prog(u, folge, folge + 0.3)))
        pul = 1 + 0.06 * math.sin(max(0, u - folge - 0.3) * 8)
        c.save(); c.translate(540, 1530); c.scale(s4 * pul, s4 * pul)
        rrect(c, -330, -75, 660, 150, 75); fill_out(c, RED, 8)
        c.restore()
        text_out(c, "+ Folge Bob", 540, 1555, 72 * s4 * pul, WHITE, sw=10)
    return dict(world=w, ui=[], cam=dict(z=0.9, fx=540, fy=960), post=[endcard])


FNS = [S0, S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16]
BASE_IMPACTS = [(FA(0, 0.45), 0.3), (FA(8, 0.08), 1.0), (FA(12, 0.08), 0.5), (FA(14, 0.3), 0.2)]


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
        os.makedirs("stills53", exist_ok=True)
        for ts in sys.argv[2:]:
            render_png(float(ts), f"stills53/f_{float(ts):05.2f}.png")
    elif sys.argv[1] == "st":
        print(ST, DUR)
    elif sys.argv[1] == "sheet":
        os.makedirs("stills53", exist_ok=True)
        ts = []
        for i in range(len(FNS)):
            for f in (0.3, 0.85):
                ts.append(round(ST[i] + f * (ST[i + 1] - ST[i]), 2))
        for tt in ts:
            render_png(tt, f"stills53/s_{tt:06.2f}.png")
        print(" ".join(f"stills53/s_{tt:06.2f}.png" for tt in ts))
    else:
        render_range(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
