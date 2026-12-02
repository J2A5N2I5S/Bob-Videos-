#!/usr/bin/env python3
"""Was wäre, wenn jeder Sturz dich 1 Jahr jünger macht? (>60 s)

Neu: Bananen-Slapstick im Park, Pfützen-Spiegelung, Skatepark mit Halfpipe, Kevins Eisbahn mit Kassenhäuschen,
Oma/Opa/Bürgermeister auf dem Eis, Baby-Stadt (Schnuller + Windeln), Kevins Geld-Tresor, Riesen-Geldsack,
Dach mit Megafon, Alters-Anzeige."""
import sys, os, math, random, subprocess
import cairo
import bob as B
from bob import (W, H, FPS, FLOOR, rgb, clamp, lerp, prog, eo, ei, eio, eback, bob, walk, draw_bob,
                 dust, hearts_burst, sparkle, heart, text_out, rrect, fill_out, line, background, head_pos,
                 star, coin, bill, banana, popup, OUT, WHITE, YEL, GOLD, GREEN, GREY, RED, BLUE, PINK, TEAR)
from bob3 import sweat, speed_lines, poof
from bob4 import clouds
from bob8 import bulb
from bob9 import confetti
from bob12 import vignette, kev, street_bg
from bob13 import flash, snow
from bob14 import say, pop_in, wobble_text
from bob16 import grow_fx
from bob20 import money_stack
from bob24 import park, puddle, sky, ground
from bob25 import head_tf, draw_acc, prop_cap, beard, kid, oldbob, thought_cloud, flash_sparkles, lerp_c

try:
    from vo26_segments import SEGS
except Exception:
    SEGS = [(i * 3.8, i * 3.8 + 3.5) for i in range(18)]

PADS = [0.5] * 17 + [1.8]
PADS[0] = 0.4; PADS[2] = 0.6; PADS[3] = 0.6; PADS[8] = 0.6; PADS[11] = 0.6; PADS[12] = 0.6; PADS[13] = 0.6; PADS[15] = 0.7; PADS[16] = 1.1
VO_DELAY = 0.05
ST = [0.0]
for (a, b), pd in zip(SEGS, PADS):
    ST.append(round(ST[-1] + (b - a) + pd, 2))
DUR = ST[-1]


def F(i, f):
    return VO_DELAY + f * (SEGS[i][1] - SEGS[i][0])


def FA(i, f):
    return ST[i] + F(i, f)


ICE = rgb("DFF4FF"); ICE2 = rgb("B6E3F7"); BOARD = rgb("2F6FB5")
OMA = rgb("B07CD8"); MAYOR = rgb("34495E"); BABYCOLS = [rgb("FF9FB2"), rgb("8FD3FF"), rgb("FFE07A"), rgb("A6E3A1"), rgb("FFB86B"), rgb("C9A7FF")]
VAULT = rgb("3B2F1E"); VAULT2 = rgb("5A4630")


# ------------------------------------------------------------------ figures
def baby(**kw):
    d = dict(s=0.27, body=BABYCOLS[0], es=1.15); d.update(kw); return bob(**d)


def draw_x(ctx, p, acc=None):
    """Bob/Figur + Zubehör: kid, old, cane, baby, skate, oma, mayor, megaphone."""
    if acc in ("kid", "old", "cane"):
        draw_acc(ctx, p, acc)
        if acc == "kid" and p.get("mega"):
            ctx.save(); head_tf(ctx, p); _mega(ctx, p); ctx.restore()
        return
    draw_bob(ctx, p)
    if acc is None:
        return
    ctx.save(); head_tf(ctx, p)
    if acc == "baby":
        rrect(ctx, -104, 30, 208, 120, 50); fill_out(ctx, WHITE, 8)
        line(ctx, [(-60, 60), (60, 60)], 4, rgb("BBBBBB"))
    if acc == "skate":
        rrect(ctx, -150, 232, 300, 30, 14); fill_out(ctx, rgb("FF6B35"), 7)
        for wx in (-95, 95):
            ctx.new_path(); ctx.arc(wx, 280, 22, 0, 2 * math.pi); fill_out(ctx, YEL, 6)
    ctx.translate(p["head_dx"], -300 + p["head_dy"]); ctx.rotate(p["head_rot"])
    if acc == "baby":
        # Schnuller
        ctx.new_path(); ctx.save(); ctx.translate(0, 95); ctx.scale(1.4, 1); ctx.arc(0, 0, 34, 0, 2 * math.pi); ctx.restore(); fill_out(ctx, rgb("FF7AA8"), 7)
        ctx.new_path(); ctx.arc(0, 125, 22, 0, math.pi); ctx.set_source_rgb(*rgb("FFD93D")); ctx.set_line_width(10); ctx.stroke()
        # Haarlocke
        ctx.new_path(); ctx.move_to(0, -150); ctx.curve_to(30, -210, 70, -170, 40, -150); ctx.set_source_rgb(*OUT); ctx.set_line_width(9); ctx.stroke()
    elif acc == "skate":
        # Rückwärts-Kappe
        ctx.save(); ctx.new_path(); ctx.arc(0, 0, 150, 0, 2 * math.pi); ctx.clip()
        ctx.rectangle(-200, -260, 400, 160); ctx.set_source_rgb(*BLUE); ctx.fill(); ctx.restore()
        ctx.new_path(); ctx.arc(0, 0, 150, math.pi * 1.2, math.pi * 1.8); ctx.set_source_rgb(*OUT); ctx.set_line_width(10); ctx.stroke()
        line(ctx, [(-122, -100), (122, -100)], 10)
        rrect(ctx, -210, -116, 160, 30, 15); fill_out(ctx, rgb("2F6FB5"), 8)
    elif acc == "oma":
        BW = rgb("E8E8F0")
        ctx.new_path(); ctx.arc(0, -165, 70, 0, 2 * math.pi); fill_out(ctx, BW, 8)
        for sg in (-1, 1):
            ctx.new_path(); ctx.arc(sg * 120, -90, 50, 0, 2 * math.pi); fill_out(ctx, BW, 7)
            ctx.new_path(); ctx.arc(sg * 55, -15, 44, 0, 2 * math.pi); ctx.set_source_rgb(*OUT); ctx.set_line_width(7); ctx.stroke()
        line(ctx, [(-11, -18), (11, -18)], 7)
    elif acc == "mayor":
        rrect(ctx, -100, -330, 200, 190, 10); fill_out(ctx, rgb("222233"), 8)
        rrect(ctx, -150, -160, 300, 34, 14); fill_out(ctx, rgb("222233"), 8)
        rrect(ctx, -100, -200, 200, 30, 4); ctx.set_source_rgb(*RED); ctx.fill()
        # Schnurrbart
        for sg in (-1, 1):
            ctx.new_path(); ctx.save(); ctx.translate(sg * 40, 60); ctx.rotate(sg * 0.3); ctx.scale(45, 16); ctx.arc(0, 0, 1, 0, 2 * math.pi); ctx.restore(); fill_out(ctx, rgb("5A3E2B"), 5)
    ctx.restore()
    if acc == "mayor":
        ctx.save(); head_tf(ctx, p)
        ctx.new_path(); ctx.arc(0, -150, 120, 0.25 * math.pi, 0.75 * math.pi); ctx.set_source_rgb(*GOLD); ctx.set_line_width(14); ctx.stroke()
        ctx.new_path(); ctx.arc(0, -35, 26, 0, 2 * math.pi); fill_out(ctx, GOLD, 6)
        ctx.restore()


def _mega(ctx, p):
    a = p["arm_r"]; hx_, hy_ = 122 + math.sin(a) * 172, -92 + math.cos(a) * 172
    ctx.save(); ctx.translate(hx_, hy_); ctx.rotate(-0.35)
    ctx.new_path(); ctx.move_to(-20, -40); ctx.line_to(220, -120); ctx.line_to(220, 120); ctx.line_to(-20, 40); ctx.close_path(); fill_out(ctx, rgb("F2F2F2"), 9)
    rrect(ctx, 200, -130, 40, 260, 14); fill_out(ctx, RED, 8)
    rrect(ctx, -40, 20, 40, 90, 10); fill_out(ctx, rgb("444455"), 6)
    ctx.restore()


def X(p, acc=None):
    return lambda c: draw_x(c, p, acc)


def fallen(u, t0, d=0.35, side=-1, amt=1.45):
    """Rotation beim Hinfallen."""
    return side * amt * eback(prog(u, t0, t0 + d)) if u > t0 else 0.0


def minus1(ctx, t, t0, x, y, txt="-1 JAHR", col=YEL, size=88):
    popup(ctx, t, t0, x, y, txt, col, size, 1.2)


def age_badge(ctx, n, sc=1.0, x=850, y=640, col=YEL):
    if sc <= 0.01:
        return
    ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc)
    rrect(ctx, -190, -62, 380, 124, 30); fill_out(ctx, rgb("1E1E3A"), 9)
    text_out(ctx, "ALTER", -95, 18, 40, WHITE, sw=1)
    text_out(ctx, str(int(round(n))), 80, 28, 88, col, sw=10)
    ctx.restore()


# ------------------------------------------------------------------ backgrounds / props
def park2(ctx, t):
    park(ctx, t)
    # Weg + Laterne
    ctx.new_path(); ctx.rectangle(-700, FLOOR, W + 1400, 90); ctx.set_source_rgb(*rgb("D9C7A3")); ctx.fill()
    line(ctx, [(-700, FLOOR), (W + 700, FLOOR)], 6); line(ctx, [(-700, FLOOR + 90), (W + 700, FLOOR + 90)], 5, rgb("A8946E"))
    line(ctx, [(980, FLOOR), (980, 640)], 16, rgb("4A4E5C"))
    ctx.new_path(); ctx.arc(980, 620, 44, 0, 2 * math.pi); fill_out(ctx, YEL, 7)


def bench2(ctx, x, y=FLOOR):
    rrect(ctx, x - 200, y - 190, 400, 34, 10); fill_out(ctx, rgb("8B5A3C"), 7)
    rrect(ctx, x - 200, y - 330, 400, 34, 10); fill_out(ctx, rgb("8B5A3C"), 7)
    for lx in (x - 160, x + 160):
        line(ctx, [(lx, y - 160), (lx, y)], 16, rgb("4A4E5C"))


def stone(ctx, x, y=FLOOR, s=1.0):
    ctx.new_path(); ctx.save(); ctx.translate(x, y - 30 * s); ctx.scale(70 * s, 40 * s); ctx.arc(0, 0, 1, math.pi, 2 * math.pi); ctx.restore(); ctx.close_path()
    fill_out(ctx, rgb("9A9AA8"), 7)


def skatepark(ctx, t):
    sky(ctx, rgb("FF9A5A"), rgb("FFE29A"))
    ctx.new_path(); ctx.arc(820, 700, 120, 0, 2 * math.pi); ctx.set_source_rgb(*rgb("FFF1A8")); ctx.fill()
    clouds(ctx, t * 30, 0.6, 3, -200)
    # Graffiti-Wand
    rrect(ctx, -100, 900, 1280, 420, 10); fill_out(ctx, rgb("8C93A3"), 8)
    for k, (x, col, txt) in enumerate(((180, PINK, "WOW"), (560, TEAL_, "SK8"), (900, YEL, "BOB"))):
        text_out(ctx, txt, x, 1150 + 20 * math.sin(k), 150, col, sw=14)
    ground(ctx, rgb("B9BCC6"))
    # Halfpipe
    ctx.new_path(); ctx.move_to(-200, 1020); ctx.curve_to(80, 1020, 100, FLOOR, 400, FLOOR); ctx.line_to(680, FLOOR)
    ctx.curve_to(980, FLOOR, 1000, 1020, 1280, 1020); ctx.line_to(1280, FLOOR + 200); ctx.line_to(-200, FLOOR + 200); ctx.close_path()
    fill_out(ctx, rgb("D9A066"), 9)
    for x in (-200, 1280):
        line(ctx, [(x - 60, 1020), (x + 60, 1020)], 16, rgb("777788"))


TEAL_ = rgb("2EC4B6")


def ramp_y(x):
    if x < 400:
        q = clamp((400 - x) / 600)
        return FLOOR - (FLOOR - 1020) * q ** 1.6
    if x > 680:
        q = clamp((x - 680) / 600)
        return FLOOR - (FLOOR - 1020) * q ** 1.6
    return FLOOR


def ice_rink(ctx, t, booth=0.0, sign=0.0):
    g = cairo.LinearGradient(0, -400, 0, FLOOR)
    g.add_color_stop_rgb(0, *rgb("1B2A5C")); g.add_color_stop_rgb(1, *rgb("3F6FB0"))
    ctx.new_path(); ctx.rectangle(-700, -700, W + 1400, FLOOR + 700); ctx.set_source(g); ctx.fill()
    # Lichterketten
    for k in range(-6, 18):
        x = k * 90; y = 560 + 40 * math.sin(k * 0.8)
        ctx.new_path(); ctx.arc(x, y, 14, 0, 2 * math.pi)
        ctx.set_source_rgba(*(YEL, PINK, rgb("7FE3FF"))[k % 3], 0.6 + 0.4 * math.sin(t * 5 + k)); ctx.fill()
    ctx.new_path()
    for k in range(-6, 18):
        x = k * 90; y = 560 + 40 * math.sin(k * 0.8)
        (ctx.move_to if k == -6 else ctx.line_to)(x, y)
    ctx.set_source_rgba(0, 0, 0, 0.5); ctx.set_line_width(3); ctx.stroke()
    # Tannen
    for x in (-40, 160, 960, 1140):
        ctx.new_path(); ctx.move_to(x, 820); ctx.line_to(x - 110, 1180); ctx.line_to(x + 110, 1180); ctx.close_path(); fill_out(ctx, rgb("1F7A4D"), 7)
        rrect(ctx, x - 20, 1180, 40, 50, 6); fill_out(ctx, rgb("6B4226"), 5)
    # Bande
    rrect(ctx, -700, 1230, W + 1400, 90, 0); fill_out(ctx, BOARD, 8)
    for k in range(-6, 16):
        rrect(ctx, k * 160 + 20, 1252, 100, 44, 8); fill_out(ctx, WHITE, 4)
    # Eis
    ctx.new_path(); ctx.rectangle(-700, 1320, W + 1400, H + 700); ctx.set_source_rgb(*ICE); ctx.fill()
    for k in range(6):
        y = 1380 + k * 90
        line(ctx, [(-700, y), (W + 700, y + 30)], 6, ICE2)
    ctx.new_path(); ctx.save(); ctx.translate(540, 1620); ctx.scale(380, 60); ctx.arc(0, 0, 1, 0, 2 * math.pi); ctx.restore()
    ctx.set_source_rgba(1, 1, 1, 0.5); ctx.fill()
    line(ctx, [(-700, 1320), (W + 700, 1320)], 6)
    if booth > 0:
        ctx.save(); ctx.translate(lerp(1300, 0, eo(booth)), 0)
        rrect(ctx, 660, 820, 400, 500, 14); fill_out(ctx, rgb("C0392B"), 9)
        rrect(ctx, 700, 920, 320, 200, 10); fill_out(ctx, rgb("2A2033"), 7)
        ctx.new_path(); ctx.move_to(640, 830); ctx.line_to(860, 700); ctx.line_to(1080, 830); ctx.close_path(); fill_out(ctx, WHITE, 8)
        for k in range(5):
            rrect(ctx, 650 + k * 84, 812, 84, 30, 0); ctx.set_source_rgb(*(RED if k % 2 else WHITE)); ctx.fill()
        rrect(ctx, 680, 1120, 360, 40, 8); fill_out(ctx, WOOD_, 6)
        ctx.restore()
    if sign > 0:
        ctx.save(); ctx.translate(380, 900); ctx.rotate(-0.08 + 0.04 * math.sin(t * 3)); ctx.scale(sign, sign)
        line(ctx, [(0, 120), (0, 420)], 16, WOOD_)
        rrect(ctx, -280, -110, 560, 240, 20); fill_out(ctx, YEL, 10)
        text_out(ctx, "HINFALLEN!", 0, -20, 76, RED, sw=8)
        text_out(ctx, "NUR 100 €", 0, 80, 70, OUT, sw=1)
        ctx.restore()


WOOD_ = rgb("8B5A3C")


def city2(ctx, t, dusk=0.0):
    street_bg(ctx, 0)
    if dusk > 0:
        ctx.set_source_rgba(0.9, 0.45, 0.25, 0.25 * dusk); ctx.paint()
    # Ampel
    line(ctx, [(120, FLOOR - 40), (120, 760)], 16, rgb("4A4E5C"))
    rrect(ctx, 70, 600, 100, 230, 18); fill_out(ctx, rgb("2A2A35"), 7)
    for k, col in enumerate((RED, YEL, GREEN)):
        on = (int(t * 1.2) % 3) == k
        ctx.new_path(); ctx.arc(120, 645 + k * 70, 26, 0, 2 * math.pi); ctx.set_source_rgb(*(col if on else rgb("444455"))); ctx.fill()
    # Bushaltestelle mit Schild
    line(ctx, [(930, FLOOR - 40), (930, 820)], 12, rgb("4A4E5C"))
    ctx.new_path(); ctx.arc(930, 790, 54, 0, 2 * math.pi); fill_out(ctx, YEL, 7)
    text_out(ctx, "H", 930, 812, 60, GREEN, sw=1)


def vault(ctx, t):
    ctx.new_path(); ctx.rectangle(-700, -700, W + 1400, FLOOR + 700); ctx.set_source_rgb(*VAULT); ctx.fill()
    for k in range(-6, 16):
        for j in range(12):
            rrect(ctx, k * 120 + (j % 2) * 60, 300 + j * 100, 112, 92, 6); ctx.set_source_rgba(1, 0.85, 0.4, 0.06); ctx.fill()
    # Tresortür hinten
    ctx.new_path(); ctx.arc(540, 820, 260, 0, 2 * math.pi); fill_out(ctx, rgb("8C93A3"), 12)
    ctx.new_path(); ctx.arc(540, 820, 200, 0, 2 * math.pi); fill_out(ctx, rgb("A9B0BE"), 8)
    for k in range(6):
        an = k * math.pi / 3 + t * 0.3
        line(ctx, [(540, 820), (540 + math.cos(an) * 120, 820 + math.sin(an) * 120)], 16, rgb("5E6575"))
    ctx.new_path(); ctx.arc(540, 820, 40, 0, 2 * math.pi); fill_out(ctx, GOLD, 7)
    ctx.new_path(); ctx.rectangle(-700, FLOOR, W + 1400, H + 700); ctx.set_source_rgb(*VAULT2); ctx.fill()
    line(ctx, [(-700, FLOOR), (W + 700, FLOOR)], 6)
    # Geldberge
    for (x, s, n) in ((90, 1.0, 9), (250, 0.8, 6), (850, 1.0, 10), (1010, 0.8, 7)):
        money_stack(ctx, x, FLOOR, s, n)
    r = random.Random(2)
    for k in range(14):
        coin(ctx, r.uniform(-50, 1130), FLOOR + r.uniform(40, 380), 30, k + t * 2)


def money_sack(ctx, x, y, s=1.0, wob=0.0):
    ctx.save(); ctx.translate(x, y); ctx.rotate(wob); ctx.scale(s, s)
    ctx.new_path(); ctx.move_to(-80, -260); ctx.curve_to(-300, -200, -320, 0, -200, 0); ctx.line_to(200, 0)
    ctx.curve_to(320, 0, 300, -200, 80, -260); ctx.close_path(); fill_out(ctx, rgb("C8A165"), 10)
    rrect(ctx, -90, -290, 180, 50, 20); fill_out(ctx, rgb("8B5A3C"), 8)
    ctx.new_path(); ctx.move_to(-60, -290); ctx.curve_to(-120, -380, -20, -400, 0, -300); ctx.curve_to(20, -400, 120, -380, 60, -290)
    fill_out(ctx, rgb("C8A165"), 8)
    text_out(ctx, "€", 0, -60, 220, rgb("1E9E4A"), sw=12)
    ctx.restore()


def rooftop(ctx, t):
    sky(ctx, rgb("4A6FD8"), rgb("FFC9A0"))
    clouds(ctx, t * 40, 0.7, 9, -300)
    # Skyline unten
    r = random.Random(6)
    for k in range(-3, 14):
        x = k * 110; h = r.uniform(300, 650)
        rrect(ctx, x, FLOOR + 140 - h, 100, h + 400, 6); fill_out(ctx, lerp_c(rgb("6C7AA8"), rgb("8C93C0"), r.random()), 6)
        for j in range(int(h / 80)):
            rrect(ctx, x + 22, FLOOR + 180 - h + j * 80, 22, 34, 3); ctx.set_source_rgba(1, 0.92, 0.5, 0.7); ctx.fill()
            rrect(ctx, x + 58, FLOOR + 180 - h + j * 80, 22, 34, 3); ctx.set_source_rgba(1, 0.92, 0.5, 0.7); ctx.fill()
    # Dach
    ctx.new_path(); ctx.rectangle(-700, FLOOR, W + 1400, H + 700); ctx.set_source_rgb(*rgb("8A4B3C")); ctx.fill()
    for k in range(-6, 16):
        line(ctx, [(k * 90, FLOOR), (k * 90 - 40, H + 300)], 5, rgb("6E3A2E"))
    line(ctx, [(-700, FLOOR), (W + 700, FLOOR)], 8)
    # Schornstein + Antenne
    rrect(ctx, 860, FLOOR - 260, 120, 260, 6); fill_out(ctx, rgb("B5523B"), 8)
    line(ctx, [(160, FLOOR), (160, FLOOR - 420)], 8); line(ctx, [(90, FLOOR - 380), (230, FLOOR - 380)], 8); line(ctx, [(110, FLOOR - 320), (210, FLOOR - 320)], 8)


def sound_waves(ctx, x, y, t, a=1.0, n=4, ang=-0.35):
    for k in range(n):
        r = 60 + k * 70 + 70 * ((t * 3) % 1)
        ctx.new_path(); ctx.arc(x, y, r, ang - 0.55, ang + 0.55)
        ctx.set_source_rgba(*YEL, a * (1 - k / n)); ctx.set_line_width(14); ctx.stroke()


def arrow(ctx, x, y, up=True, s=1.0, col=RED):
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s if up else -s)
    ctx.new_path(); ctx.move_to(-40, 60); ctx.line_to(-40, -10); ctx.line_to(-80, -10); ctx.line_to(0, -90); ctx.line_to(80, -10); ctx.line_to(40, -10); ctx.line_to(40, 60); ctx.close_path()
    fill_out(ctx, col, 7)
    ctx.restore()


# ------------------------------------------------------------------ captions
CAPTIONS_RAW = [
    "Was wäre, wenn jeder *Sturz* dich *1* *Jahr* *jünger* macht?",
    "Bob rutscht auf einer *Bananenschale* aus – und plötzlich tut *nichts* *mehr* *weh!*",
    "In der *Pfütze* sieht er es: Er ist ein Jahr *jünger!*",
    "Also stolpert Bob *absichtlich* – über *Steine,* *Bänke* und seine eigenen *Füße!*",
    "Bald ist er wieder *zwanzig* und fliegt auf dem *Skateboard!*",
    "Doch *Kevin* beobachtet alles – und wittert ein *Geschäft.*",
    "Er baut eine *Eisbahn:* *„Hinfallen!* Nur *100* *Euro!“*",
    "Die ganze Stadt fällt – *Omas,* *Opas,* sogar der *Bürgermeister!*",
    "Aber *keiner* hört auf! Erwachsene werden *Kinder,* Kinder werden *Babys!*",
    "Bald krabbeln nur noch *Babys* mit *Schnullern* durch die Straßen!",
    "Kevin zählt sein Geld – und rutscht auf einer *Münze* aus. *Immer* *wieder!*",
    "Bis er nur noch ein *Baby* mit einem *riesigen* *Geldsack* ist!",
    "Und Bob? Der ist inzwischen selbst erst *fünf.*",
    "Wenn *Fallen* jünger macht… dann macht *Aufstehen* *älter!*",
    "Bob ruft durchs *Megafon:* *„Alle* *Mann* – *AUFSTEHEN!“*",
    "Die ganze Stadt *steht* *auf* – und *wächst* wieder zurück!",
    "Doch Bob steht so oft auf, dass er *80* ist… und vor ihm liegt – eine *Bananenschale.*",
]
CAPTIONS = [(ST[i], ST[i + 1], txt) for i, txt in enumerate(CAPTIONS_RAW)]
IMPACTS = []
LAB = []


# ------------------------------------------------------------------ scenes
def S0(t, u, d):
    """Hook: Bob rennt, rutscht auf Banane, Salto, -1 JAHR."""
    w, top, ui = [], [], []
    w.append(lambda c: park2(c, t))
    sl = 0.55
    x = lerp(-60, 600, prog(u, 0, sl)) + 260 * eo(prog(u, sl, sl + 0.9))
    if u < sl:
        p = bob(x=x, s=0.7, look=(1, 0.3), mouth="grin", ma=1.0, happy=False)
        walk(p, u, 22, 0.6)
    else:
        q = prog(u, sl, sl + 0.9)
        flip = -2 * math.pi * eo(q) * 0.85 - 0.15 * (1 - q)
        hop = 520 * math.sin(math.pi * q)
        p = bob(x=x, y=FLOOR - hop, s=0.7, rot=max(flip, -1.5) if q >= 0.99 else flip, center=False, look=(-0.5, -1), mouth="o", ma=1.6, es=1.9, brow=1.0,
                arm_l=-2.6, arm_r=2.6, leg_l=-0.5, leg_r=0.5)
        if q >= 0.99:
            p.update(rot=-1.45, y=FLOOR, mouth="grin", ma=1.0, stars=1.0, t=t, es=1.0)
    w.append(lambda c: banana(c, 640 + (300 * eo(prog(u, sl, sl + 0.6)) if u > sl else 0), FLOOR + 20, 6 * prog(u, sl, sl + 0.6)))
    w.append(X(p))
    ui.append(lambda c: minus1(c, t, ST[0] + sl + 0.95, 860, 1050, "-1 JAHR!", YEL, 120))
    if u < sl:
        ui.append(lambda c: speed_lines(c, x - 200, FLOOR - 250, -1, 1.0, 3, t))
    LAB.append(lambda c: wobble_text(c, "RUTSCH!", 540, 1730, 160 * eback(prog(u, sl, sl + 0.25)), YEL, t, sw=18) if u > sl else None)
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[0] + sl + 0.95, 0.2)],
                cam=dict(z=1.15 - 0.1 * eo(prog(u, 0, d)), fx=lerp(400, 760, eio(prog(u, 0, d))), fy=1100, rot=0.03 * math.sin(u * 20) * clamp(1 - abs(u - sl - 0.95) * 3)))


def S1(t, u, d):
    w, top, ui = [], [], []
    sl, up = F(1, 0.38), F(1, 0.62)
    w.append(lambda c: park2(c, t))
    w.append(lambda c: bench2(c, 900))
    if u < sl:
        x = lerp(80, 470, prog(u, 0, sl))
        p = bob(x=x, s=0.7, look=(1, 0.5), mouth="frown", ma=0.8, brow=-0.6, sy=0.9, rot=0.18, lift=False, arm_l=0.9, arm_r=0.5, head_dy=18)
        walk(p, u, 7, 0.2); p["arm_l"] = 1.0
        hx, hy = head_pos(p)
        ui.append(lambda c: sweat(c, hx + 120, hy - 40, t))
        ui.append(lambda c: text_out(c, "AUA, MEIN RÜCKEN…", 540, hy - 240, 64 * pop_in(u, 0.2), WHITE, sw=8))
        LAB.append(lambda c: text_out(c, "BOB, 35", 540, 1730, 110 * pop_in(u, 0.05), WHITE, sw=14))
        cam = dict(z=1.05, fx=lerp(400, 520, prog(u, 0, sl)), fy=1080)
    elif u < up:
        q = prog(u, sl, sl + 0.5)
        p = bob(x=500, y=FLOOR - 300 * math.sin(math.pi * clamp(q * 1.2)), s=0.7, rot=-1.45 * eback(q), look=(0, -1), mouth="o", ma=1.6, es=1.8, brow=1.0, arm_l=-2.5, arm_r=2.5, leg_l=-0.6, leg_r=0.8)
        if q >= 0.83:
            p["y"] = FLOOR
        LAB.append(lambda c: wobble_text(c, "BANANE!", 540, 1730, 160 * eback(prog(u, sl, sl + 0.25)), YEL, t, sw=18))
        cam = dict(z=1.2, fx=520, fy=1150, rot=0.03 * math.sin(u * 30) * clamp(1 - (u - sl) * 2))
    else:
        uu = u - up
        jump = abs(math.sin(uu * 6)) * (uu > 0.4)
        p = bob(x=500, y=FLOOR - 120 * jump, s=0.7, look=(0.5, -0.4), mouth="grin", ma=1.3, happy=True, arm_l=-2.6, arm_r=2.6, sy=1.0,
                rot=-1.45 * (1 - eo(prog(uu, 0, 0.35))))
        hx, hy = head_pos(p)
        ui.append(lambda c: [sparkle(c, hx + 220 * math.cos(t * 4 + j * 2.1), hy + 60 * math.sin(t * 4 + j * 2.1), 30) for j in range(3)] if uu > 0.3 else None)
        LAB.append(lambda c: wobble_text(c, "KEIN AUA MEHR!", 540, 1730, 120 * eback(prog(uu, 0.2, 0.45)), GREEN, t, sw=16) if uu > 0.2 else None)
        cam = dict(z=1.1, fx=520, fy=1060)
    w.append(lambda c: banana(c, 470 + (240 * eo(prog(u, sl, sl + 0.6)) if u > sl else 0), FLOOR + 20, 5 * prog(u, sl, sl + 0.6)))
    w.append(X(p))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[1] + sl + 0.4, 0.15)], cam=cam)


def S2(t, u, d):
    w, top, ui = [], [], []
    rv = F(2, 0.5)
    w.append(lambda c: park2(c, t))
    px, py = 560, FLOOR + 170
    p = bob(x=380, s=0.72, look=(0.8, 1), mouth="o" if u > rv else "line", ma=1.4, es=1.8 if u > rv else 1.0, brow=1.0 if u > rv else 0.0,
            rot=0.35, lift=False, arm_l=-0.4, arm_r=1.0 if u < rv else 2.6, head_dy=10)
    w.append(lambda c: puddle(c, px, py, 330, rgb("7FB7E6")))
    young = bob(x=0, y=0, s=0.75, look=(-0.4, -1), mouth="grin", ma=1.2, happy=u > rv + 0.6, arm_l=-2.4 * pop_in(u, rv), arm_r=0.3)

    def refl(c):
        c.save()
        c.new_path(); c.save(); c.translate(px, py); c.scale(1, 0.35); c.arc(0, 0, 320, 0, 2 * math.pi); c.restore(); c.clip()
        c.translate(px, py - 100); c.scale(0.6, -0.42)
        draw_bob(c, young)
        c.set_source_rgba(0.5, 0.75, 1, 0.25); c.paint()
        c.restore()
        for k in range(3):
            rr = 80 + ((t * 120 + k * 90) % 270)
            c.new_path(); c.save(); c.translate(px, py); c.scale(1, 0.35); c.arc(0, 0, rr, 0, 2 * math.pi); c.restore()
            c.set_source_rgba(1, 1, 1, 0.5 * (1 - rr / 350)); c.set_line_width(5); c.stroke()
    w.append(refl)
    w.append(X(p))
    if u > rv:
        LAB.append(lambda c: (c.save(), c.translate(800, 700), c.scale(pop_in(u, rv), pop_in(u, rv)), rrect(c, -190, -70, 380, 140, 30), fill_out(c, RED, 9), text_out(c, "-1 JAHR", 0, 25, 80, WHITE, sw=8), c.restore()) if pop_in(u, rv) > 0.01 else None)
        ui.append(lambda c: [sparkle(c, px + 260 * math.cos(t * 3 + j * 2), py + 40 * math.sin(t * 3 + j * 2), 26) for j in range(3)])
        LAB.append(lambda c: wobble_text(c, "JÜNGER?!", 540, 1730, 160 * eback(prog(u, rv, rv + 0.25)), YEL, t, sw=18))
    else:
        LAB.append(lambda c: text_out(c, "DIE PFÜTZE…", 540, 1730, 110 * pop_in(u, 0.05), rgb("BFE6FF"), sw=14))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[2] + rv, 0.15)],
                cam=dict(z=1.15 + 0.2 * eio(prog(u, 0, rv)), fx=lerp(480, 560, eio(prog(u, 0, rv))), fy=lerp(1150, 1300, eio(prog(u, 0, rv)))))


def S3(t, u, d):
    """Stolper-Montage: Stein, Bank, eigene Füße."""
    w, top, ui = [], [], []
    a1, a2, a3 = F(3, 0.42), F(3, 0.58), F(3, 0.8)
    w.append(lambda c: park2(c, t))
    segs = [(0.0, a2 - 0.3, a1, "STEIN!"), (a2 - 0.3, a3 - 0.3, a2, "BANK!"), (a3 - 0.3, d, a3, "FÜSSE!")]
    for k, (s0, s1, hit, lab) in enumerate(segs):
        if s0 <= u < s1:
            break
    if k == 0:
        w.append(lambda c: stone(c, 600, FLOOR, 1.3))
    elif k == 1:
        w.append(lambda c: bench2(c, 640))
    x0 = 200
    if u < hit - 0.05 and k == 0:
        x = lerp(150, 500, prog(u, s0, hit))
    else:
        x = 500 if k == 0 else (lerp(160, 420, prog(u, s0, hit)) if k == 1 else lerp(200, 520, prog(u, s0, hit)))
    rotk = fallen(u, hit, 0.35, 1, 1.45)
    hop = 260 * math.sin(math.pi * prog(u, hit, hit + 0.45)) if u > hit else 0
    p = bob(x=x, y=FLOOR - hop, s=0.68, rot=rotk, look=(1, 0.3) if u < hit else (0, -1), mouth="grin" if u < hit else "o", ma=1.2, happy=u < hit,
            arm_l=-0.4, arm_r=0.4, brow=0.6 if u > hit else None)
    if u < hit:
        walk(p, u, 16 if k < 2 else 30, 0.5 if k < 2 else 0.8)
    else:
        p.update(arm_l=-2.5, arm_r=2.5, leg_l=-0.5, leg_r=0.5)
    w.append(X(p))
    # Alter
    ages = [34, 33, 32, 31]
    nage = 34 - sum(1 for (_, _, h, _) in segs if u > h + 0.3)
    ui.append(lambda c: [minus1(c, t, ST[3] + h + 0.3, 760, 1180) for (_, _, h, _) in segs])
    LAB.append(lambda c: age_badge(c, nage, 1.0 + 0.15 * max([0.0] + [1 - prog(u, h + 0.3, h + 0.6) for (_, _, h, _) in segs if u > h + 0.3])))
    if u < F(3, 0.2):
        LAB.append(lambda c: wobble_text(c, "HAHAHA!", 540, 1730, 150 * eback(prog(u, 0.05, 0.3)), YEL, t, sw=16))
    else:
        LAB.append(lambda c: wobble_text(c, lab, 540, 1730, 150 * eback(prog(u, hit, hit + 0.25)), YEL, t, sw=16) if u > hit else
                   text_out(c, "ABSICHTLICH!", 540, 1730, 110, WHITE, sw=14))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[3] + hit + 0.3, 0.1)],
                cam=dict(z=1.1, fx=lerp(400, 560, prog(u, s0, s1)), fy=1120, rot=0.02 * math.sin(u * 25) * clamp(1 - abs(u - hit - 0.3) * 4)))


def S4(t, u, d):
    """Skatepark: Bob mit 20 fliegt durch die Luft."""
    w, top, ui = [], [], []
    w.append(lambda c: skatepark(c, t))
    per = 2.2
    ph = (u / per) % 1
    lap = int(u / per)
    dirn = 1 if lap % 2 == 0 else -1
    x = lerp(60, 1020, eio(ph)) if dirn > 0 else lerp(1020, 60, eio(ph))
    y = ramp_y(x)
    air = max(0.0, math.sin(math.pi * clamp((ph - 0.8) / 0.2))) if ph > 0.8 else 0.0
    yy = y - 30 - 380 * air
    slope = 0.0
    if x < 400:
        slope = -0.9 * clamp((400 - x) / 600)
    elif x > 680:
        slope = 0.9 * clamp((x - 680) / 600)
    spin = 2 * math.pi * clamp((ph - 0.8) / 0.2) * dirn if ph > 0.8 else 0.0
    p = bob(x=x, y=yy, s=0.5, rot=slope + spin, lift=False, look=(dirn, 0), mouth="grin", ma=1.3, happy=True, arm_l=-2.0, arm_r=2.0, mirror=dirn < 0)
    w.append(X(p, "skate"))
    ui.append(lambda c: speed_lines(c, x - dirn * 220, yy - 200, -dirn, 1.0, 3, t))
    LAB.append(lambda c: age_badge(c, 20, eback(prog(u, 0.1, 0.4)), col=GREEN))
    LAB.append(lambda c: wobble_text(c, "WIEDER 20!", 540, 1730, 150 * eback(prog(u, 0.05, 0.3)), YEL, t, sw=16) if u < 1.6 else
               wobble_text(c, "YEEHAA!", 540, 1730, 150, YEL, t, sw=16))
    return dict(world=w, top=top, ui=ui, cam=dict(z=0.95, fx=lerp(480, 600, eio(ph)) if dirn > 0 else lerp(600, 480, eio(ph)), fy=1150))


def S5(t, u, d):
    """Kevin im Busch mit Fernglas."""
    w, top, ui = [], [], []
    gr = F(5, 0.5)
    w.append(lambda c: park2(c, t))
    # Bob in der Ferne springt
    bp = bob(x=900, y=FLOOR - 40 - 120 * abs(math.sin(u * 5)), s=0.3, rot=-1.0 * abs(math.sin(u * 5)), look=(1, 0), mouth="grin", happy=True, arm_l=-2.4, arm_r=2.4)
    w.append(X(bp))
    kp = kev(x=360, y=FLOOR + 60, s=0.85, look=(1, 0) if u < gr else (0.3, 0.3), mouth="line" if u < gr else "grin", ma=1.0 + 0.3 * (u > gr), brow=-0.9,
             arm_l=-2.3, arm_r=2.3 if u < gr else 1.2 + 0.3 * math.sin(u * 14), head_dy=0)
    w.append(lambda c: draw_bob(c, kp))
    hx, hy = head_pos(kp)
    if u < gr:
        def binoc(c):
            for sg in (-1, 1):
                rrect(c, hx + sg * 62 - 45, hy - 60, 90, 120, 20); fill_out(c, rgb("2A2A35"), 7)
                c.new_path(); c.arc(hx + sg * 62, hy - 60, 40, 0, 2 * math.pi); c.set_source_rgba(0.6, 0.85, 1, 0.8 + 0.2 * math.sin(t * 5)); c.fill()
        ui.append(binoc)
    else:
        ui.append(lambda c: [coin(c, hx + math.cos(t * 4 + j * 2.1) * 230, hy - 120 + math.sin(t * 4 + j * 2.1) * 60, 40, t * 6 + j) for j in range(3)])
    # Busch vorne
    ui.append(lambda c: [(c.new_path(), c.arc(x, FLOOR + 40 + 10 * math.sin(t * 3 + x), r, 0, 2 * math.pi), fill_out(c, rgb("2FA84F"), 8))
                         for (x, r) in ((120, 170), (300, 200), (500, 180), (650, 140))])
    LAB.append(lambda c: wobble_text(c, "KEVIN…", 540, 1730, 150 * eback(prog(u, 0.05, 0.3)), rgb("5DBB63"), t, sw=16) if u < gr else
               wobble_text(c, "€ € €", 540, 1730, 160 * eback(prog(u, gr, gr + 0.25)), GOLD, t, sw=16))
    return dict(world=w, top=top, ui=ui, post=[lambda c: vignette(c, (0.05, 0.15, 0.05), 0.4)],
                cam=dict(z=1.2 - 0.1 * eo(prog(u, 0, d)), fx=lerp(380, 430, prog(u, 0, d)), fy=1150))


def S6(t, u, d):
    """Kevins Eisbahn."""
    w, top, ui = [], [], []
    sg = F(6, 0.4)
    bk = eo(prog(u, 0.0, 0.6))
    w.append(lambda c: ice_rink(c, t, bk, eback(prog(u, sg, sg + 0.35))))
    kp = kev(x=lerp(1400, 860, bk), y=1120, s=0.55, look=(-1, 0.2), mouth="grin", ma=1.2, brow=-0.9, arm_l=-2.4 if u > sg else -0.3,
             arm_r=0.3 + 2.2 * (u > sg) * abs(math.sin(u * 6)))
    w.append(lambda c: draw_bob(c, kp))
    ui.append(lambda c: snow(c, t, 0.8, 40))
    if u > sg:
        hx, hy = head_pos(kp)
        ui.append(lambda c: [bill(c, hx - 300 + 80 * j + 30 * math.sin(t * 3 + j), (hy - 300 + ((u * 200 + j * 120) % 500)), 0.3 * j + t, 0.7) for j in range(5)])
    LAB.append(lambda c: wobble_text(c, "EISBAHN!", 540, 1730, 150 * eback(prog(u, 0.2, 0.45)), rgb("7FE3FF"), t, sw=16) if u < sg + 0.3 else
               wobble_text(c, "100 € PRO STURZ!", 540, 1730, 110 * eback(prog(u, sg + 0.3, sg + 0.55)), YEL, t, sw=16))
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.0 + 0.1 * eio(prog(u, sg, d)), fx=lerp(540, 520, eio(prog(u, sg, d))), fy=lerp(1100, 1000, eio(prog(u, sg, d)))))


def S7(t, u, d):
    """Oma, Opa, Bürgermeister fallen."""
    w, top, ui = [], [], []
    hits = [F(7, 0.47), F(7, 0.62), F(7, 0.86)]
    w.append(lambda c: ice_rink(c, t, 0.0, 0.0))
    figs = [(lambda **kw: bob(body=OMA, **kw), "oma", 0.5, 280), (lambda **kw: oldbob(**kw), "cane_less", 0.52, 540), (lambda **kw: bob(body=MAYOR, **kw), "mayor", 0.55, 800)]
    for k, (mk, acc, s, x0) in enumerate(figs):
        h = hits[k]
        x = x0 + 60 * math.sin(u * 2 + k) - 80 * (1 - prog(u, 0, h))
        wob = 0.25 * math.sin(u * 9 + k * 2) * (u < h)
        rot = fallen(u, h, 0.35, -1 if k % 2 == 0 else 1, 1.45) + wob
        p = mk(x=x, y=1540, s=s, rot=rot, look=(0, 0.3) if u < h else (0, -1), mouth="o", ma=1.0 if u < h else 1.6, es=1.0 if u < h else 1.7,
               brow=0.6, arm_l=-1.6 + 0.6 * math.sin(u * 8 + k), arm_r=1.6 - 0.6 * math.sin(u * 8 + k), leg_l=0.3 * math.sin(u * 6 + k), leg_r=-0.3 * math.sin(u * 6 + k), t=t)
        if u > h:
            p.update(arm_l=-2.5, arm_r=2.5, leg_l=-0.5, leg_r=0.5)
        w.append((lambda pp, aa: (lambda c: draw_acc(c, pp, "old") if aa == "cane_less" else draw_x(c, pp, aa)))(p, acc))
        ui.append((lambda hh, xx: (lambda c: minus1(c, t, ST[7] + hh + 0.2, xx, 1150)))(h, x0))
    ui.append(lambda c: snow(c, t, 0.8, 40))
    labs = ["OMA!", "OPA!", "BÜRGERMEISTER!"]
    n = sum(1 for h in hits if u > h)
    LAB.append(lambda c: wobble_text(c, labs[n - 1], 540, 1730, (150 if n < 3 else 104) * eback(prog(u, hits[n - 1], hits[n - 1] + 0.25)), YEL, t, sw=16) if n > 0 else
               text_out(c, "ALLE AUFS EIS!", 540, 1730, 110 * pop_in(u, 0.05), WHITE, sw=14))
    return dict(world=w, top=top, ui=ui, post=[lambda c: [flash(c, t, ST[7] + h + 0.2, 0.08) for h in hits]],
                cam=dict(z=1.05, fx=lerp(420, 660, eio(prog(u, 0, d))), fy=1250, rot=0.02 * sum(math.sin(u * 30) * clamp(1 - abs(u - h - 0.2) * 4) for h in hits)))


def S8(t, u, d):
    """Keiner hört auf: Erwachsene -> Kinder -> Babys."""
    w, top, ui = [], [], []
    k1, k2 = F(8, 0.42), F(8, 0.76)
    w.append(lambda c: ice_rink(c, t, 0.0, 0.0))
    st1 = eback(prog(u, k1, k1 + 0.4)); st2 = eback(prog(u, k2, k2 + 0.4))
    cols = [OMA, rgb("C0392B"), MAYOR, rgb("FF9F1C"), rgb("4A90E2")]
    for j in range(5):
        x = 140 + j * 200
        s = lerp(lerp(0.5, 0.36, st1), 0.26, st2)
        bounce = abs(math.sin(u * 5 + j * 1.3))
        rot = -1.2 * bounce * (1 if j % 2 else -1)
        p = bob(x=x, y=1560, s=s, rot=rot, body=cols[j] if st2 < 0.5 else BABYCOLS[j], look=(0, -1), mouth="o", ma=1.4, es=1.6, brow=0.8,
                arm_l=-2.3, arm_r=2.3, t=t)
        acc = "baby" if st2 > 0.5 else ("kid" if st1 > 0.5 else None)
        if acc == "kid":
            p["spin"] = 2.0
        w.append(X(p, acc))
        if j == 2:
            ui.append(lambda c: (grow_fx(c, t, ST[8] + k1, 540, 1300, 1.0, "-10 JAHRE!", 1150), grow_fx(c, t, ST[8] + k2, 540, 1350, 1.0, "BABYS!", 1150)))
    ui.append(lambda c: snow(c, t, 0.6, 30))
    LAB.append(lambda c: wobble_text(c, "STOPP!!", 540, 1730, 160 * eback(prog(u, 0.05, 0.3)), RED, t, sw=18) if u < k1 else
               (wobble_text(c, "KINDER!", 540, 1730, 160 * eback(prog(u, k1, k1 + 0.25)), YEL, t, sw=18) if u < k2 else
                wobble_text(c, "BABYS!!", 540, 1730, 170 * eback(prog(u, k2, k2 + 0.25)), PINK, t, sw=18)))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[8] + k1, 0.15), lambda c: flash(c, t, ST[8] + k2, 0.15)],
                cam=dict(z=1.05 + 0.15 * eio(prog(u, 0, d)), fx=540, fy=lerp(1250, 1350, prog(u, 0, d)), rot=0.015 * math.sin(u * 8)))


def S9(t, u, d):
    """Baby-Stadt."""
    w, top, ui = [], [], []
    w.append(lambda c: city2(c, t))
    r = random.Random(12)
    for j in range(7):
        sp = r.uniform(80, 170) * (1 if j % 2 == 0 else -1)
        x = (r.uniform(0, 1300) + sp * u) % 1400 - 160
        y = FLOOR + r.uniform(0, 260)
        crawl = j % 3 != 2
        ph = u * 9 + j
        p = baby(x=x, y=y, s=r.uniform(0.24, 0.3), body=BABYCOLS[j % 6], rot=(1.1 if sp > 0 else -1.1) if crawl else 0.0, lift=False,
                 look=(1 if sp > 0 else -1, 0.3 if crawl else -0.3), mouth="line", happy=not crawl,
                 arm_l=-0.4 + 0.6 * math.sin(ph) if crawl else -2.3, arm_r=0.4 - 0.6 * math.sin(ph) if crawl else 2.3,
                 leg_l=0.4 * math.sin(ph), leg_r=-0.4 * math.sin(ph), head_rot=-1.1 * (1 if sp > 0 else -1) if crawl else 0.0)
        if not crawl:
            p["y"] = y - 80 * abs(math.sin(u * 6 + j))
        w.append(X(p, "baby"))
    # Baby fährt Bobbycar
    bx = lerp(-200, 1300, prog(u, 0.3, d))
    bp_ = baby(x=bx, y=FLOOR + 120, s=0.3, body=BABYCOLS[5], look=(1, 0), mouth="line", happy=True, arm_l=1.6, arm_r=1.6)

    def bobbycar(c):
        rrect(c, bx - 120, FLOOR + 50, 240, 70, 30); fill_out(c, RED, 7)
        for wx in (-80, 80):
            c.new_path(); c.arc(bx + wx, FLOOR + 125, 30, 0, 2 * math.pi); fill_out(c, rgb("2A2A35"), 6)
        draw_x(c, bp_, "baby")
        line(c, [(bx + 100, FLOOR + 60), (bx + 130, FLOOR - 10)], 10)
    ui.append(bobbycar)
    LAB.append(lambda c: wobble_text(c, "BABY-STADT!", 540, 1730, 150 * eback(prog(u, 0.1, 0.35)), PINK, t, sw=16))
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.0 + 0.1 * eio(prog(u, 0, d)), fx=lerp(500, 580, prog(u, 0, d)), fy=lerp(1150, 1250, prog(u, 0, d))))


def S10(t, u, d):
    """Kevin zählt Geld, rutscht auf Münze, immer wieder."""
    w, top, ui = [], [], []
    sl, again = F(10, 0.72), F(10, 0.86)
    w.append(lambda c: vault(c, t))
    falls = [sl] + [again + 0.45 * k for k in range(1, 6) if again + 0.45 * k < d - 0.2]
    nf = sum(1 for f in falls if u > f + 0.25)
    s = 0.72 * (0.9 ** nf)
    last = max([f for f in falls if u > f] + [-10])
    cyc = u - last
    if u < sl:
        cnt = abs(math.sin(u * 10))
        kp = kev(x=520, s=s, look=(0.6, 0.8), mouth="grin", ma=1.0 + 0.3 * cnt, brow=-0.9, arm_l=-1.2 - 0.4 * cnt, arm_r=1.3)
        hx, hy = head_pos(kp)
        ui.append(lambda c: [bill(c, hx - 200 + 140 * ((u * 1.5 + j * 0.33) % 1), hy + 120 - 200 * math.sin(math.pi * ((u * 1.5 + j * 0.33) % 1)), u * 4 + j, 0.7) for j in range(3)])
        ui.append(lambda c: text_out(c, f"{1000 * int(1 + u * 4)} €", hx, hy - 240, 70, GOLD, sw=8))
        ui.append(lambda c: coin(c, 640, FLOOR - 20, 34, t * 6))
    else:
        rot = -1.45 * eback(prog(cyc, 0, 0.3)) * (1 - eo(prog(cyc, 0.3, 0.45))) if cyc < 0.45 else 0.0
        if u > falls[-1] + 0.3:
            rot = -1.45
        kp = kev(x=560, y=FLOOR - 160 * math.sin(math.pi * clamp(cyc / 0.3)) * (cyc < 0.3), s=s, rot=rot, look=(0, -1), mouth="o", ma=1.6, es=1.8, brow=1.0,
                 arm_l=-2.5, arm_r=2.5, leg_l=-0.5, leg_r=0.6, stars=1.0 if u > falls[-1] + 0.3 else 0.0, t=t)
        ui.append(lambda c: [minus1(c, t, ST[10] + f + 0.25, 760, 1000 - 30 * i, "-1", YEL, 100) for i, f in enumerate(falls)])
        ui.append(lambda c: coin(c, 640 + 400 * eo(prog(u, sl, sl + 0.5)), FLOOR - 20 - 200 * math.sin(math.pi * prog(u, sl, sl + 0.5)), 34, t * 10))
    ui.append(lambda c: draw_bob(c, kp))
    LAB.append(lambda c: wobble_text(c, "ZÄHL… ZÄHL…", 540, 1730, 120 * eback(prog(u, 0.05, 0.3)), GOLD, t, sw=16) if u < sl else
               (wobble_text(c, "AUSGERUTSCHT!", 540, 1730, 120 * eback(prog(u, sl, sl + 0.25)), YEL, t, sw=16) if u < again else
                wobble_text(c, "IMMER WIEDER!", 540, 1730, 130 * eback(prog(u, again, again + 0.25)), RED, t, sw=16)))
    return dict(world=w, top=top, ui=ui, post=[lambda c: vignette(c, (0.1, 0.05, 0), 0.4)],
                cam=dict(z=1.05 + 0.15 * eio(prog(u, sl, d)), fx=lerp(520, 580, eio(prog(u, sl, d))), fy=lerp(1100, 1220, eio(prog(u, sl, d))),
                         rot=0.02 * sum(math.sin(u * 30) * clamp(1 - abs(u - f - 0.25) * 5) for f in falls)))


def S11(t, u, d):
    """Baby-Kevin mit Riesen-Geldsack."""
    w, top, ui = [], [], []
    w.append(lambda c: vault(c, t))
    pull = math.sin(u * 7)
    kp = kev(x=330, s=0.3, look=(1, -0.5), mouth="line", ma=1.2, brow=1.0, arm_l=1.4 + 0.2 * pull, arm_r=1.4 + 0.2 * pull, rot=0.25 + 0.08 * pull, lift=False)
    cry = u > F(11, 0.55)
    if cry:
        kp.update(mouth="cry", ma=1.0, tears=1.0, tt=t, rot=-0.05, arm_l=-2.4, arm_r=2.4, brow=-0.5)
    w.append(lambda c: money_sack(c, 660, FLOOR + 10, 1.25, 0.03 * pull))
    w.append(X(kp, "baby"))
    hx, hy = head_pos(kp)
    ui.append(lambda c: sweat(c, hx + 60, hy - 30, t) if not cry else None)
    if cry:
        ui.append(lambda c: say(c, hx + 120, hy - 260, ["WÄÄÄH!"], pop_in(u, F(11, 0.55)), (-0.5, 1), size=64))
    LAB.append(lambda c: wobble_text(c, "BABY-KEVIN!", 540, 1730, 150 * eback(prog(u, 0.05, 0.3)), rgb("5DBB63"), t, sw=16))
    return dict(world=w, top=top, ui=ui, post=[lambda c: vignette(c, (0.1, 0.05, 0), 0.35)],
                cam=dict(z=1.3 - 0.15 * eo(prog(u, 0, d)), fx=lerp(400, 520, eo(prog(u, 0, d))), fy=1200))


def S12(t, u, d):
    """Und Bob? Erst fünf."""
    w, top, ui = [], [], []
    q = F(12, 0.24)
    w.append(lambda c: city2(c, t, 0.7))
    w.append(lambda c: (rrect(c, -100, FLOOR - 40, 1300, 60, 0), fill_out(c, rgb("A8A296"), 6)))
    for j in range(3):
        bp_ = baby(x=(200 + j * 330 + 60 * u * (1 if j % 2 else -1)), y=FLOOR + 220, s=0.25, body=BABYCOLS[j + 1], rot=1.1 if j % 2 else -1.1, lift=False,
                   look=(1 if j % 2 else -1, 0.3), head_rot=-1.1 if j % 2 else 1.1, arm_l=0.5 * math.sin(u * 9 + j), arm_r=-0.5 * math.sin(u * 9 + j))
        w.append(X(bp_, "baby"))
    k = kid(x=540, y=FLOOR - 30, s=0.46, sit=1.0, look=(0, 0.6) if u > q else (0, -0.2), mouth="frown" if u > q else "o", ma=0.9, brow=-0.6 if u > q else 0.8,
            arm_l=-0.3, arm_r=0.3, head_dy=12 * eo(prog(u, q, q + 0.5)), t=t, spin=0.2, tears=clamp((u - q - 0.6) / 0.8) * 0.6, tt=t)
    w.append(X(k, "kid"))
    LAB.append(lambda c: wobble_text(c, "UND BOB?", 540, 1730, 150 * eback(prog(u, 0.05, 0.3)), WHITE, t, sw=16) if u < q else None)
    LAB.append(lambda c: age_badge(c, 5, eback(prog(u, q, q + 0.3)), 540, 1720, RED) if u > q else None)
    return dict(world=w, top=top, ui=ui, post=[lambda c: vignette(c, (0.15, 0.05, 0.15), 0.5)],
                cam=dict(z=1.5 - 0.35 * eio(prog(u, 0, q + 0.6)), fx=540, fy=lerp(1250, 1150, eio(prog(u, 0, q + 0.6)))))


def S13(t, u, d):
    """Fallen = jünger, Aufstehen = älter."""
    w, top, ui = [], [], []
    a, b = F(13, 0.2), F(13, 0.64)
    w.append(lambda c: city2(c, t, 0.7))
    k = kid(x=300, s=0.5, look=(1, -0.8), mouth="line" if u < b else "grin", ma=1.2, brow=-0.6 if u < b else 0.6, es=1.0 if u < b else 1.5,
            arm_l=-0.3, arm_r=2.6 if u < b else 2.9, head_rot=0.1 * math.sin(u * 2), t=t)
    w.append(X(k, "kid"))
    hx, hy = head_pos(k)

    def inner(c):
        if u < b:
            arrow(c, -165, 20, False, 0.9, RED)
            text_out(c, "FALLEN", 70, -20, 58, OUT, sw=1)
            text_out(c, "= JÜNGER", 70, 50, 58, RED, sw=1)
        else:
            arrow(c, -165, 0, True, 0.9 + 0.1 * math.sin(t * 8), GREEN)
            text_out(c, "AUFSTEHEN", 70, -20, 46, OUT, sw=1)
            text_out(c, "= ÄLTER!", 70, 50, 54, rgb("1E9E4A"), sw=1)
    ui.append(lambda c: thought_cloud(c, 700, 820, 520, 330, pop_in(u, a, 0.35), hx + 120, hy - 120, inner=inner))
    if u > b:
        ui.append(lambda c: bulb(c, hx, hy - 260, 0.7 * eback(prog(u, b, b + 0.3)), 0.8 + 0.2 * math.sin(t * 10)))
        LAB.append(lambda c: wobble_text(c, "DIE IDEE!", 540, 1730, 160 * eback(prog(u, b, b + 0.25)), YEL, t, sw=18))
    else:
        LAB.append(lambda c: text_out(c, "HMMM…", 540, 1730, 130 * pop_in(u, 0.05), WHITE, sw=14))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[13] + b, 0.15, (1, 1, 0.7))],
                cam=dict(z=1.0 + 0.1 * eio(prog(u, 0, d)), fx=lerp(520, 560, prog(u, 0, d)), fy=lerp(1050, 1000, prog(u, 0, d))))


def S14(t, u, d):
    """Megafon auf dem Dach."""
    w, top, ui = [], [], []
    m1, m2 = F(14, 0.48), F(14, 0.74)
    w.append(lambda c: rooftop(c, t))
    k = kid(x=480, s=0.55, look=(1, -0.2), mouth="grin" if u < m1 else "o", ma=1.0 if u < m1 else (1.5 if u < m2 else 2.0), es=1.0 if u < m2 else 1.4, brow=-0.6,
            arm_l=-0.4, arm_r=1.9, t=t, mega=True, spin=1.0 if u < m2 else 3.0, sy=1.0 + 0.06 * (u > m2) * math.sin(u * 30))
    if u < 0.6:
        k["y"] = FLOOR + 300 * (1 - eback(prog(u, 0, 0.6)))
    w.append(X(k, "kid"))
    hx, hy = head_pos(k)
    if u > m1:
        ui.append(lambda c: sound_waves(c, hx + 330, hy + 10, t, 1.0, 4 if u < m2 else 6))
    if u > m2:
        LAB.append(lambda c: wobble_text(c, "AUFSTEHEN!!", 540, 720, 130 * eback(prog(u, m2, m2 + 0.2)), RED, t * 2, sw=18))
    elif u > m1:
        LAB.append(lambda c: wobble_text(c, "ALLE MANN…", 540, 720, 110 * eback(prog(u, m1, m1 + 0.2)), WHITE, t, sw=14))
    LAB.append(lambda c: wobble_text(c, "MEGAFON!", 540, 1730, 150 * eback(prog(u, 0.1, 0.35)), YEL, t, sw=16))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[14] + m2, 0.12)],
                cam=dict(z=1.0 + 0.2 * eio(prog(u, m2, d)), fx=lerp(540, 620, eio(prog(u, m1, d))), fy=lerp(1100, 1000, eio(prog(u, m1, d))),
                         rot=0.025 * math.sin(u * 40) * (u > m2)))


def S15(t, u, d):
    """Alle stehen auf und wachsen zurück."""
    w, top, ui = [], [], []
    w.append(lambda c: city2(c, t))
    steps = [0.3 + 0.55 * k for k in range(5)]
    nst = sum(1 for s_ in steps if u > s_)
    gk = clamp(sum(eback(prog(u, s_, s_ + 0.3)) for s_ in steps) / 5)
    cols = [OMA, rgb("FF9F1C"), MAYOR, rgb("4A90E2"), rgb("3DDC84")]
    for j in range(5):
        if j == 2:
            continue
        x = 120 + j * 210
        s = lerp(0.24, 0.6, gk)
        bob_up = abs(math.sin(u * 6 + j)) * (1 - gk) * 0.6
        p = bob(x=x, y=FLOOR + 60, s=s, rot=-1.2 * bob_up, body=BABYCOLS[j] if gk < 0.35 else cols[j], look=(0, -0.5), mouth="grin", ma=1.2, happy=gk > 0.8,
                arm_l=-2.4, arm_r=2.4, t=t)
        acc = "baby" if gk < 0.35 else ("oma" if j == 0 and gk > 0.85 else None)
        w.append(X(p, acc))
    kb = bob(x=540, y=FLOOR + 80, s=lerp(0.45, 0.72, gk), look=(0, -0.5), mouth="grin", ma=1.3, happy=True, arm_l=-2.5, arm_r=2.5, t=t, spin=2.0)
    ui.append(X(kb, "kid" if gk < 0.6 else None))
    ui.append(lambda c: [grow_fx(c, t, ST[15] + s_, 540, 1200, 1.2, "WACHS!", 1000) for s_ in steps])
    ui.append(lambda c: confetti(c, t, ST[15] + steps[-1]))
    LAB.append(lambda c: age_badge(c, lerp(5, 30, gk), 1.0, 540, 1720, GREEN))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[15] + s_, 0.06) for s_ in steps[:1]],
                cam=dict(z=1.15 - 0.15 * eo(prog(u, 0, d)), fx=540, fy=lerp(1250, 1100, eo(prog(u, 0, d)))))


def S16(t, u, d):
    """Twist: Bob steht zu oft auf -> 80 -> Bananenschale."""
    w, top, ui = [], [], []
    old, look_, ban = F(16, 0.5), F(16, 0.6), F(16, 0.8)
    w.append(lambda c: park2(c, t))
    ag = lerp(30, 80, eio(prog(u, 0.2, old)))
    if u < old:
        sq = abs(math.sin(u * 5))
        p = bob(x=460, s=0.7, sy=1 - 0.25 * sq, look=(0.4, -0.2), mouth="grin", ma=1.0, happy=sq > 0.6, arm_l=-1.8 * (1 - sq) - 0.3, arm_r=1.8 * (1 - sq) + 0.3,
                body=lerp_c(rgb("E9565F"), rgb("C0392B"), prog(u, 0.2, old)))
        w.append(X(p))
        hx, hy = head_pos(p)
        ui.append(lambda c: text_out(c, "HOCH! RUNTER! HOCH!", 540, hy - 300, 56 * pop_in(u, 0.1), WHITE, sw=8))
    else:
        ob = oldbob(x=460, s=0.7, look=(0.2, 0.3) if u < look_ else (0.6, 1), mouth="smile" if u < look_ else "o", ma=1.0 if u < look_ else 1.4,
                    es=1.0 if u < ban else 1.8, brow=None if u < ban else 1.0, arm_l=-0.4, arm_r=0.5, t=t, talk=0.0,
                    sx=lerp(1.3, 1.0, eback(prog(u, old, old + 0.3))))
        w.append(lambda c: draw_acc(c, ob, "cane"))
        if u > ban:
            hx, hy = head_pos(ob)
            ui.append(lambda c: sweat(c, hx + 150, hy - 30, t))
        ui.append(lambda c: poof(c, t, ST[16] + old, 460, 1200, 1.2))
    w.append(lambda c: (c.save(), c.translate(720, FLOOR + 30), c.scale(1.7, 1.7), banana(c, 0, 0, 0.2), c.restore()))
    if u > ban:
        ui.append(lambda c: [sparkle(c, 720 + 110 * math.cos(t * 5 + j * 2.1), FLOOR - 10 + 50 * math.sin(t * 5 + j * 2.1), 22) for j in range(3)])
    LAB.append(lambda c: age_badge(c, ag, 1.0 + 0.2 * (1 - prog(u, old, old + 0.4)) * (u > old), 540, 1720, RED if u > old else YEL))
    zoom = eio(prog(u, ban - 0.2, ban + 0.5))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[16] + old, 0.2), lambda c: vignette(c, (0.05, 0.02, 0.1), 0.6 * zoom)],
                cam=dict(z=1.05 + 0.55 * zoom, fx=lerp(500, 660, zoom), fy=lerp(1080, 1350, zoom), rot=0.02 * math.sin(u * 30) * clamp(1 - abs(u - old) * 3)))


def S17(t, u, d):
    w, top, ui = [], [], []
    schreib = F(17, 0.52)
    folge = F(17, 0.84)
    w.append(lambda c: park2(c, t))
    kq = prog(u, 0, 0.3)

    def endcard(c):
        c.set_source_rgba(0.04, 0.04, 0.12, 0.72 * kq); c.paint()
        s1 = max(0.001, eback(prog(u, 0.05, 0.35)))
        text_out(c, "Würdest du hinfallen,", 540, 450, 70 * s1, WHITE)
        text_out(c, "um JÜNGER", 540, 570, 96 * s1, YEL, sw=20)
        text_out(c, "zu werden?", 540, 680, 80 * s1, WHITE)
        s2 = max(0.001, eback(prog(u, 0.4, 0.7)))
        bb = baby(x=300, y=1150, s=0.3 * s2, look=(1, -0.3), mouth="line", happy=True, arm_l=-2.4, arm_r=2.4 - 0.4 * math.sin(u * 8), body=BABYCOLS[1])
        ob = oldbob(x=790, y=1150, s=0.5 * s2, look=(-1, -0.2), mouth="smile", ma=1.0, arm_l=-2.2 - 0.3 * math.sin(u * 6), arm_r=0.5, t=t)
        p = bob(x=545, y=1150, s=0.55 * s2, look=(0, -0.2), mouth="grin", ma=1.2, happy=True, arm_l=-2.0, arm_r=2.0)
        draw_x(c, bb, "baby"); draw_acc(c, ob, "cane"); draw_bob(c, p)
        banana(c, 545, 1185, 0.3 * math.sin(u * 3))
        s3 = max(0.001, eback(prog(u, schreib, schreib + 0.3)))
        text_out(c, "Schreib's in die Kommentare!", 540, 1290, 56 * s3, YEL)
        s4 = max(0.001, eback(prog(u, folge, folge + 0.3)))
        pul = 1 + 0.06 * math.sin(max(0, u - folge - 0.3) * 8)
        c.save(); c.translate(540, 1440); c.scale(s4 * pul, s4 * pul)
        rrect(c, -330, -75, 660, 150, 75); fill_out(c, RED, 8)
        c.restore()
        text_out(c, "+ Folge Bob", 540, 1465, 72 * s4 * pul, WHITE, sw=10)
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.0), post=[endcard])


FNS = [S0, S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16, S17]
IMPACTS += [(0.55 + 0.95, 0.5), (FA(1, 0.38) + 0.4, 0.5), (FA(2, 0.5), 0.3), (FA(3, 0.42) + 0.3, 0.4), (FA(3, 0.58) + 0.3, 0.4), (FA(3, 0.8) + 0.3, 0.4),
            (FA(6, 0.4), 0.3), (FA(7, 0.47) + 0.2, 0.3), (FA(7, 0.62) + 0.2, 0.3), (FA(7, 0.86) + 0.2, 0.4), (FA(8, 0.42), 0.4), (FA(8, 0.76), 0.4),
            (FA(10, 0.72) + 0.25, 0.5), (FA(13, 0.64), 0.3), (FA(14, 0.74), 0.7), (FA(16, 0.5), 0.5), (FA(16, 0.8), 0.4)]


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
    for f in r.get("top", []):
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
        os.makedirs("stills26", exist_ok=True)
        for ts in sys.argv[2:]:
            render_png(float(ts), f"stills26/f_{float(ts):05.2f}.png")
    elif sys.argv[1] == "st":
        print(ST, DUR)
    else:
        render_range(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
