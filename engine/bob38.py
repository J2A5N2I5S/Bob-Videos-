#!/usr/bin/env python3
"""Was wäre, wenn jede Schneeflocke einen Wunsch erfüllt – aber nur, bis sie schmilzt? (>60 s)

Neu: Riesen-Wunschflocke mit Fragezeichen, Zunge fängt Flocke, Pizza-Berg mit 10-s-Countdown, Keller mit
Tiefkühltruhe (Frost-Nebel, Deckel klappt auf), Glas voller leuchtender Flocken, Raketenschlitten mit Flammen,
tanzender Schneemann, Mias Haus mit erleuchtetem Fenster + Gedankenwolke mit Schiff auf dem Meer,
Riesenflocke mit „MIA“-Schild, Kevin hinter der Hecke, goldener Thron im Schnee, Heizkörper mit Hitzewellen,
Gold-Pfützen, letzte Flocke tropft, Schneesturm bei Nacht, Rutschpartie den Hügel hinunter, Mias Haustür mit
Kranz, Tropfen auf dem Handschuh, Wunsch-Licht, Schiffshorn-Licht, Mias Papa mit Matrosenmütze,
goldene Flocke am Morgen, Kevin mit Zunge raus."""
import sys, os, math, random, subprocess
import cairo
import bob as B
from bob import (W, H, FPS, FLOOR, rgb, clamp, lerp, prog, eo, ei, eio, eback, bob, walk, draw_bob,
                 sparkle, heart, text_out, rrect, fill_out, line, background, head_pos, hearts_burst,
                 star, coin, coin_burst, OUT, WHITE, YEL, GOLD, GREEN, GREY, RED, BLUE, PINK, TEAR, SKIN, FONT)
from bob12 import vignette, LENA, KEV
from bob13 import flash
from bob14 import say, pop_in, wobble_text
from bob25 import lerp_c
from bob20 import jar
from bob30 import throne
from bob31 import pizza
from bob4 import flame
from bob35 import (town, sky, stars, snowfall, snowflake, snowman, sled, puff, flake_burst, X, hand_pos,
                   think_cloud, beanie, lamp, tree, room, WOOD, WOOD2, SNOW, SNOWS, ICEB, NIGHT, HOUSES)

try:
    from vo38_segments import SEGS
except Exception:
    SEGS = [(i * 4.0, i * 4.0 + 3.8) for i in range(18)]

PADS = [0.5] * 17 + [1.8]
PADS[2] = 0.6; PADS[5] = 0.7; PADS[6] = 0.6; PADS[9] = 0.6; PADS[10] = 0.7; PADS[13] = 0.7; PADS[14] = 0.6; PADS[15] = 0.7; PADS[16] = 1.0
VO_DELAY = 0.05
ST = [0.0]
for (a, b), pd in zip(SEGS, PADS):
    ST.append(round(ST[-1] + (b - a) + pd, 2))
DUR = ST[-1]


def F(i, f):
    return VO_DELAY + f * (SEGS[i][1] - SEGS[i][0])


def FA(i, f):
    return ST[i] + F(i, f)


GOLDT = rgb("FFC93C"); GOLD2 = rgb("E0A020"); FROST = rgb("DDF3FF"); STEEL = rgb("C7CED6")
MIA = BLUE; DAD = rgb("2E5FA8"); MITT = rgb("4CC9F0")


# ------------------------------------------------------------------ Figuren
def mia(**kw):
    d = dict(body=MIA, bow=True); d.update(kw); return bob(**d)


def kev(**kw):
    d = dict(body=KEV, cap=True, euro=True); d.update(kw); return bob(**d)


def dad(**kw):
    d = dict(body=DAD); d.update(kw); return bob(**d)


def sailor_cap(c, p):
    hx, hy = head_pos(p); s = p["s"]
    c.save(); c.translate(hx, hy); c.scale(s, s)
    c.new_path(); c.save(); c.translate(0, -125); c.scale(170, 55); c.arc(0, 0, 1, math.pi, 2 * math.pi); c.restore(); c.close_path(); fill_out(c, WHITE, 8)
    rrect(c, -150, -140, 300, 40, 14); fill_out(c, rgb("1E2A5A"), 7)
    rrect(c, -40, -200, 80, 30, 8); fill_out(c, rgb("FFD54A"), 5)
    c.restore()


def mittens(c, p, sides=(-1, 1), col=MITT):
    for sd in sides:
        x, y = hand_pos(p, sd)
        c.new_path(); c.arc(x, y, 30 * p["s"] / 0.55, 0, 2 * math.pi); fill_out(c, col, 6)


def tongue(c, p, k=1.0):
    if k <= 0.01:
        return
    hx, hy = head_pos(p); s = p["s"]
    c.save(); c.translate(hx, hy + (88 + 40 * k) * s); c.scale(26 * s, 40 * s * k)
    c.new_path(); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); fill_out(c, rgb("FF6F91"), 6)


# ------------------------------------------------------------------ Requisiten
def wish_flake(c, x, y, r, t, glow=1.0, col=WHITE, q=False):
    snowflake(c, x, y, r, t * 0.8, 1.0, glow, col)
    if q:
        text_out(c, "?", x, y + r * 0.25, r * 0.7, YEL, sw=10)


def pizza_mountain(c, x, base, k, t):
    if k <= 0.01:
        return
    rows = [(5, 0), (4, 1), (3, 2), (2, 3), (1, 4)]
    for n, j in rows:
        for i in range(n):
            px = x + (i - (n - 1) / 2) * 170
            py = base - 30 - j * 110
            kk = clamp(k * 1.6 - j * 0.15)
            if kk > 0.01:
                pizza(c, px, py, 0.6 * eback(kk), burnt=0.0, t=t, smoke=0.0)


def countdown(c, x, y, n, k=1.0):
    c.save(); c.translate(x, y); c.scale(k, k)
    c.new_path(); c.arc(0, 0, 80, 0, 2 * math.pi); fill_out(c, WHITE, 8)
    text_out(c, str(n), 0, 32, 90, RED if n <= 3 else OUT, sw=0)
    c.restore()


def cellar(c, t):
    c.rectangle(-900, -900, W + 1800, FLOOR + 900); c.set_source_rgb(*rgb("5A6A82")); c.fill()
    for i in range(-8, 18):
        for j in range(-8, 20):
            off = 70 if j % 2 else 0
            rrect(c, i * 140 + off + 4, j * 70 + 4, 132, 62, 6); c.set_source_rgba(*rgb("6E7F98"), 0.8); c.fill()
    # Glühbirne
    line(c, [(540, -400), (540, 140)], 6)
    g = cairo.RadialGradient(540, 170, 10, 540, 170, 520); g.add_color_stop_rgba(0, 1, 0.95, 0.7, 0.55); g.add_color_stop_rgba(1, 1, 0.9, 0.6, 0)
    c.new_path(); c.arc(540, 170, 520, 0, 2 * math.pi); c.set_source(g); c.fill()
    c.new_path(); c.arc(540, 170 + 6 * math.sin(t * 2), 34, 0, 2 * math.pi); fill_out(c, rgb("FFF3B0"), 5)
    # Regal
    rrect(c, 60, 520, 340, 26, 6); fill_out(c, WOOD, 6)
    for k, col in enumerate((RED, YEL, GREEN, PINK)):
        rrect(c, 90 + k * 75, 420, 55, 100, 12); fill_out(c, col, 5)
    c.rectangle(-900, FLOOR, W + 1800, H + 900); c.set_source_rgb(*rgb("4A4F5C")); c.fill()
    line(c, [(-900, FLOOR), (W + 900, FLOOR)], 6)


def freezer(c, x, t, open_k=0.0, mist=1.0):
    """Tiefkühltruhe, Boden bei FLOOR."""
    if open_k > 0.05 and mist > 0.01:
        for k in range(6):
            ph = (t * 0.5 + k / 6) % 1
            c.new_path(); c.arc(x - 200 + k * 80 + 30 * math.sin(t + k), FLOOR - 470 - ph * 260, 40 + 60 * ph, 0, 2 * math.pi)
            c.set_source_rgba(0.9, 0.97, 1, 0.5 * (1 - ph) * open_k * mist); c.fill()
    rrect(c, x - 300, FLOOR - 460, 600, 460, 30); fill_out(c, WHITE, 9)
    rrect(c, x - 260, FLOOR - 300, 520, 60, 14); fill_out(c, FROST, 5)
    text_out(c, "-20°", x, FLOOR - 120, 70, rgb("3FA9F5"), sw=0)
    for k in range(7):
        c.new_path(); c.move_to(x - 300 + k * 90, FLOOR - 460); c.line_to(x - 280 + k * 90, FLOOR - 420 - 15 * (k % 2)); c.line_to(x - 260 + k * 90, FLOOR - 460)
        fill_out(c, ICEB, 3)
    # Deckel (klappt nach hinten)
    c.save(); c.translate(x + 300, FLOOR - 460); c.rotate(-1.3 * eo(clamp(open_k)))
    rrect(c, -620, -50, 640, 60, 20); fill_out(c, rgb("EAF2F8"), 8)
    rrect(c, -360, -70, 120, 26, 10); fill_out(c, STEEL, 5)
    c.restore()


def glow_jar(c, x, y, s, t, fill=1.0, flakes=7, label=None, glow=1.0, rot=0.0, melt=0.0):
    col = lerp_c(rgb("E8F6FF"), rgb("8ED8FF"), melt)
    jar(c, x, y, s, col=col, fill=max(0.0, fill), t=t, label=None, glow=glow, rot=rot)
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    r = random.Random(5)
    for k in range(flakes):
        fx = r.uniform(-45, 45); fy = -r.uniform(30, 170)
        snowflake(c, fx + 6 * math.sin(t * 2 + k), fy + 6 * math.cos(t * 2 + k), r.uniform(16, 24), t + k, 1.0, 0.4)
    if label:
        rrect(c, -60, -130, 120, 50, 10); fill_out(c, WHITE, 5)
        text_out(c, label, 0, -93, 34, RED, sw=0)
    c.restore()


def rocket_sled(c, x, y, s, t, fire=1.0, rot=0.0):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    flame(c, 0, 0, 0, t)  # noop
    c.save(); c.translate(-250, -70); c.rotate(math.pi / 2)
    flame(c, 0, 0, 260 * fire, t, 3)
    c.restore()
    rrect(c, -300, -120, 120, 90, 40); fill_out(c, rgb("9AA3AE"), 7)
    rrect(c, -330, -110, 40, 70, 10); fill_out(c, RED, 5)
    c.restore()
    sled(c, x, y, s, rot)


def snow_hill(c, t, night=0.0, off=0.0):
    top = lerp_c(rgb("8FD8FF"), NIGHT, night); bot = lerp_c(rgb("EAF6FF"), rgb("2A2F5B"), night)
    sky(c, top, bot)
    stars(c, t, night)
    for k in range(-2, 6):
        tx = k * 330 - off * 0.3 % 330
        c.save(); c.translate(tx, FLOOR - 300)
        c.new_path(); c.move_to(-90, 0); c.line_to(0, -280); c.line_to(90, 0); c.close_path(); fill_out(c, lerp_c(rgb("2F7A4F"), rgb("1F3A2F"), night), 6)
        c.new_path(); c.move_to(-60, -150); c.line_to(0, -280); c.line_to(60, -150); c.close_path(); fill_out(c, SNOW, 5)
        c.restore()
    c.new_path(); c.move_to(-900, FLOOR - 200); c.curve_to(200, FLOOR - 360, 800, FLOOR - 120, 1980, FLOOR - 40)
    c.line_to(1980, H + 900); c.line_to(-900, H + 900); c.close_path(); fill_out(c, lerp_c(SNOW, rgb("8A9AC0"), night * 0.6), 7)


def slope_y(x):
    # Hügel aus snow_hill (Bezier grob angenähert)
    u = clamp((x + 900) / 2880.0)
    a, b, cc, d = FLOOR - 200, FLOOR - 360, FLOOR - 120, FLOOR - 40
    return (1 - u) ** 3 * a + 3 * (1 - u) ** 2 * u * b + 3 * (1 - u) * u * u * cc + u ** 3 * d


def house_front(c, t, night=0.0, win_light=1.0, inner=None, door=False, wreath=True, door_light=0.0):
    town(c, t, snow=1.0, night=night)
    base = FLOOR - 40
    c.save()
    rrect(c, 80, base - 980, 920, 1020, 0); fill_out(c, lerp_c(rgb("FFD180"), rgb("5A4A6A"), night * 0.6), 9)
    c.new_path(); c.move_to(20, base - 980); c.line_to(540, base - 1320); c.line_to(1060, base - 980); c.close_path(); fill_out(c, lerp_c(rgb("B5655A"), rgb("3A2440"), night * 0.6), 9)
    c.new_path(); c.move_to(10, base - 975); c.line_to(540, base - 1335); c.line_to(1070, base - 975)
    for j in range(8):
        xx = 1070 - j * 132.5
        c.curve_to(xx - 20, base - 940, xx - 110, base - 940, xx - 132.5, base - 975)
    c.close_path(); fill_out(c, SNOW, 6)
    # Fenster (Mia)
    wx, wy, ww, wh = 300, base - 860, 360, 400
    if win_light > 0.01:
        g = cairo.RadialGradient(wx, wy + wh / 2, 20, wx, wy + wh / 2, 420); g.add_color_stop_rgba(0, 1, 0.85, 0.4, 0.5 * win_light * night); g.add_color_stop_rgba(1, 1, 0.85, 0.4, 0)
        c.new_path(); c.arc(wx, wy + wh / 2, 420, 0, 2 * math.pi); c.set_source(g); c.fill()
    rrect(c, wx - ww / 2 - 20, wy - 20, ww + 40, wh + 40, 14); fill_out(c, WOOD2, 8)
    c.rectangle(wx - ww / 2, wy, ww, wh); c.set_source_rgb(*lerp_c(rgb("FFE9A8"), rgb("FFD866"), night)); c.fill()
    if inner:
        c.save(); c.rectangle(wx - ww / 2, wy, ww, wh); c.clip(); inner(c); c.restore()
    line(c, [(wx, wy), (wx, wy + wh)], 10, WOOD2, 0.6)
    rrect(c, wx - ww / 2 - 40, wy + wh + 10, ww + 80, 30, 8); fill_out(c, SNOW, 5)
    # Tür
    dx = 790
    if door_light > 0.01:
        g = cairo.RadialGradient(dx, base - 250, 20, dx, base - 250, 520); g.add_color_stop_rgba(0, 1, 0.9, 0.5, 0.7 * door_light); g.add_color_stop_rgba(1, 1, 0.9, 0.5, 0)
        c.new_path(); c.arc(dx, base - 250, 520, 0, 2 * math.pi); c.set_source(g); c.fill()
    rrect(c, dx - 130, base - 520, 260, 560, 30); fill_out(c, rgb("7A3B2E"), 8)
    c.new_path(); c.arc(dx + 80, base - 250, 14, 0, 2 * math.pi); fill_out(c, GOLDT, 4)
    if wreath:
        c.new_path(); c.arc(dx, base - 400, 70, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.set_line_width(44); c.stroke()
        c.new_path(); c.arc(dx, base - 400, 70, 0, 2 * math.pi); c.set_source_rgb(*rgb("2F8A4F")); c.set_line_width(32); c.stroke()
        for k in range(6):
            an = k * math.pi / 3
            c.new_path(); c.arc(dx + math.cos(an) * 70, base - 400 + math.sin(an) * 70, 10, 0, 2 * math.pi); fill_out(c, RED, 3)
    c.restore()


def ship_scene(c, t):
    """Kleines Bild: Schiff auf dem Meer (für Gedankenwolke, um (0,0) zentriert)."""
    c.rectangle(-300, -200, 600, 400); c.set_source_rgb(*rgb("9FD8FF")); c.fill()
    c.rectangle(-300, 40, 600, 200); c.set_source_rgb(*rgb("2E6FB0")); c.fill()
    for k in range(-3, 4):
        c.new_path(); c.arc(k * 90 + 30 * math.sin(t * 2), 40, 45, math.pi, 2 * math.pi); c.set_source_rgb(*rgb("2E6FB0")); c.fill()
    c.save(); c.translate(0, 30 + 8 * math.sin(t * 2)); c.rotate(0.05 * math.sin(t * 1.5))
    c.new_path(); c.move_to(-170, -40); c.line_to(170, -40); c.line_to(120, 30); c.line_to(-120, 30); c.close_path(); fill_out(c, RED, 6)
    rrect(c, -90, -110, 150, 70, 8); fill_out(c, WHITE, 6)
    rrect(c, 70, -150, 40, 110, 6); fill_out(c, rgb("1E2A5A"), 5)
    c.restore()


def hedge(c, x, w, t):
    for k in range(int(w / 110) + 1):
        c.new_path(); c.arc(x - w / 2 + k * 110, FLOOR - 230 + 6 * math.sin(t * 2 + k), 90, 0, 2 * math.pi); fill_out(c, rgb("2F7A4F"), 7)
    rrect(c, x - w / 2 - 60, FLOOR - 240, w + 120, 230, 20); fill_out(c, rgb("2F7A4F"), 7)
    for k in range(int(w / 110) + 1):
        c.new_path(); c.save(); c.translate(x - w / 2 + k * 110, FLOOR - 300); c.scale(70, 22); c.arc(0, 0, 1, math.pi, 2 * math.pi); c.restore(); c.set_source_rgb(*SNOW); c.fill()


def radiator(c, x, y, s, t, heat=1.0):
    c.save(); c.translate(x, y); c.scale(s, s)
    if heat > 0.01:
        for k in range(4):
            ph = (t * 0.8 + k / 4) % 1
            pts = [(-120 + k * 80 + 14 * math.sin(j * 1.3 + t * 6), -380 - ph * 380 - j * 30) for j in range(6)]
            line(c, pts, 10, rgb("FF7A1A"), heat * (1 - ph) * 0.8)
        g = cairo.RadialGradient(0, -200, 20, 0, -200, 420); g.add_color_stop_rgba(0, 1, 0.5, 0.1, 0.35 * heat); g.add_color_stop_rgba(1, 1, 0.5, 0.1, 0)
        c.new_path(); c.arc(0, -200, 420, 0, 2 * math.pi); c.set_source(g); c.fill()
    for k in range(6):
        rrect(c, -170 + k * 58, -360, 50, 330, 20); fill_out(c, lerp_c(rgb("E8E8EE"), rgb("FF8A5A"), heat * 0.6), 6)
    rrect(c, -180, -60, 360, 30, 10); fill_out(c, STEEL, 5)
    for lx in (-140, 140):
        line(c, [(lx, -30), (lx, 0)], 14)
    c.new_path(); c.arc(190, -300, 22, 0, 2 * math.pi); fill_out(c, RED, 5)
    c.restore()


def puddle(c, x, y, w, col, a=1.0):
    if w <= 1 or a <= 0.01:
        return
    c.new_path(); c.save(); c.translate(x, y); c.scale(w, w * 0.18); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore()
    c.set_source_rgba(*col, a); c.fill_preserve(); c.set_source_rgba(*OUT, a); c.set_line_width(6); c.stroke()
    c.new_path(); c.save(); c.translate(x - w * 0.3, y - w * 0.04); c.scale(w * 0.2, w * 0.04); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore()
    c.set_source_rgba(1, 1, 1, 0.5 * a); c.fill()


def drop(c, x, y, r, a=1.0, glow=0.0):
    if glow > 0.01:
        g = cairo.RadialGradient(x, y, 2, x, y, r * 5); g.add_color_stop_rgba(0, 0.8, 0.95, 1, 0.8 * glow); g.add_color_stop_rgba(1, 0.8, 0.95, 1, 0)
        c.new_path(); c.arc(x, y, r * 5, 0, 2 * math.pi); c.set_source(g); c.fill()
    c.new_path(); c.move_to(x, y - r * 1.8); c.curve_to(x + r * 0.4, y - r, x + r, y - r * 0.4, x + r, y)
    c.arc(x, y, r, 0, math.pi); c.curve_to(x - r, y - r * 0.4, x - r * 0.4, y - r, x, y - r * 1.8); c.close_path()
    c.set_source_rgba(*ICEB, a); c.fill_preserve(); c.set_source_rgba(*OUT, a); c.set_line_width(max(2, r * 0.18)); c.stroke()


def blizzard(c, t, a=1.0, n=70, seed=12):
    r = random.Random(seed)
    for i in range(n):
        sp = r.uniform(700, 1300)
        x = (r.uniform(0, 2400) - t * sp) % 2400 - 600
        y = (r.uniform(0, 2400) + t * sp * 0.35) % 2400 - 300
        ln = r.uniform(30, 80)
        line(c, [(x, y), (x + ln, y - ln * 0.35)], r.uniform(4, 9), WHITE, a * 0.8)


# ------------------------------------------------------------------ captions
CAPTIONS_RAW = [
    "Was wäre, wenn jede *Schneeflocke* einen *Wunsch* erfüllt?",
    "Bob fängt die erste Flocke – *Pizza-Berg!*",
    "*Plopp!* Riesenpizza… nach *10 Sekunden:* weg!",
    "Die Idee: Flocken im Glas in der *Tiefkühltruhe!*",
    "*Raketenschlitten!* Ein *tanzender* *Schneemann!*",
    "Mia ist *allein.* Ihr Papa kommt *nicht* *nach* *Hause.*",
    "Die *größte* Flocke gehört *Mia.*",
    "Aber *Kevin* *klaut* das *Glas!*",
    "Ein *Thron* aus *Gold…* und eine *Heizung!*",
    "Alle Flocken *schmelzen!* Das Gold *zerläuft!*",
    "Nur *eine* Flocke ist übrig – sie *schmilzt* schon!",
    "Bob *rennt* durch den *Schneesturm!*",
    "Er pustet, *stolpert* – und *rutscht* hinunter!",
    "Vor Mias Tür: nur noch ein *Tropfen…*",
    "„Ich wünsche mir, dass Mias *Papa* *nach* *Hause* kommt.“",
    "Ein *Schiffshorn!* Mias *Papa* ist *da!*",
    "Am Morgen: eine *goldene* Flocke… und *Kevin* wartet!",
]
CAPTIONS = [(ST[i], ST[i + 1], txt) for i, txt in enumerate(CAPTIONS_RAW)]
IMPACTS = []
LAB = []
SCR = []


def label(u, t, t_switch, a_txt, b_txt, b_col=YEL, a_size=100, b_size=110):
    if u > t_switch:
        LAB.append(lambda c: wobble_text(c, b_txt, 540, 1730, b_size * eback(prog(u, t_switch, t_switch + 0.25)), b_col, t, sw=16))
    else:
        LAB.append(lambda c: text_out(c, a_txt, 540, 1730, a_size * pop_in(u, 0.0), WHITE, sw=14))


# ------------------------------------------------------------------ scenes
def S0(t, u, d):
    """Hook: riesige Wunschflocke schwebt auf Bob zu."""
    w, ui = [], []
    big = F(0, 0.5)
    w.append(lambda c: town(c, t, snow=1.0))
    w.append(lambda c: snowfall(c, t, 0.9, 50))
    fy = lerp(-200, FLOOR - 720, eo(prog(u, 0, big)))
    fr = lerp(60, 190, eo(prog(u, 0, big)))
    p = bob(x=540, y=FLOOR + 60, s=0.55, look=(0, -1), mouth="o" if u > big else "smile", ma=1.3, es=1.0 + 0.5 * (u > big),
            arm_l=-0.4 if u < big else -2.4, arm_r=0.4 if u < big else 2.4, brow_up=20 * (u > big))
    w.append(X(p))
    w.append(lambda c: beanie(c, p, RED, 1.0))
    w.append(lambda c: mittens(c, p))
    ui.append(lambda c: wish_flake(c, 540 + 40 * math.sin(t * 1.5), fy, fr, t, glow=1.0, q=u > big))
    if u > big:
        ui.append(lambda c: [sparkle(c, 540 + 300 * math.cos(t * 3 + k), FLOOR - 720 + 260 * math.sin(t * 3 + k), 30, 1.0) for k in range(6)])
    label(u, t, big, "WAS WÄRE, WENN…", "WUNSCH-FLOCKEN!", rgb("9FE6FF"), b_size=96)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[0] + big, 0.25, (0.85, 0.95, 1))],
                cam=dict(z=lerp(1.3, 0.95, eio(prog(u, 0, big))), fx=540, fy=lerp(900, 1000, eio(prog(u, 0, d)))))


def S1(t, u, d):
    """Flocke auf der Zunge -> Wunsch Pizza."""
    w, ui = [], []
    catch = F(1, 0.45); wish = F(1, 0.72)
    w.append(lambda c: town(c, t, snow=1.0))
    w.append(lambda c: snowfall(c, t, 0.6, 30))
    p = bob(x=540, y=FLOOR + 60, s=0.7, look=(0, -1) if u < catch else (0.3, -0.3), mouth="o", ma=1.0 if u < wish else 1.5,
            es=1.0 + 0.4 * (u > catch), arm_l=-0.3 if u < wish else -2.5, arm_r=0.3 if u < wish else 2.5, head_rot=-0.15 * (u < catch))
    w.append(X(p))
    w.append(lambda c: beanie(c, p, RED, 1.0))
    w.append(lambda c: mittens(c, p))
    tk = 1.0 if u < catch + 0.3 else clamp(1 - (u - catch - 0.3) * 4)
    w.append(lambda c: tongue(c, p, tk))
    hx, hy = head_pos(p)
    if u < catch:
        q = eio(prog(u, 0, catch))
        ui.append(lambda c: wish_flake(c, lerp(760, hx, q), lerp(200, hy + 140 * 0.7, q), lerp(50, 22, q), t, glow=0.8))
    else:
        ui.append(lambda c: flake_burst(c, t, ST[1] + catch, hx, hy + 120, n=10, dur=1.0, power=0.5))
        SCR.append(lambda c: wobble_text(c, "MMH!", 800, 760, 110 * pop_in(u, catch), rgb("9FE6FF"), t, sw=12))
    if u > wish:
        SCR.append(lambda c: say(c, 540, 600, ["Ein Berg", "aus Pizza!"], pop_in(u, wish), tail=(0, 1), size=62, col=rgb("FFF3B0")))
    label(u, t, wish, "AUF DER ZUNGE…", "WUNSCH: PIZZA!", rgb("FF8A5A"))
    return dict(world=w, ui=ui, cam=dict(z=lerp(1.1, 1.35, eio(prog(u, 0, catch))), fx=540, fy=lerp(950, 900, eio(prog(u, 0, d)))))


def S2(t, u, d):
    """Pizza-Berg poppt auf, Countdown, verschwindet."""
    w, ui = [], []
    plopp = F(2, 0.1); gone = F(2, 0.9)
    k = 0.0 if u < plopp else (1.0 if u < gone else 0.0)
    w.append(lambda c: town(c, t, snow=1.0))
    w.append(lambda c: pizza_mountain(c, 540, FLOOR + 20, prog(u, plopp, plopp + 0.6) if u < gone else 0.0, t))
    on_top = plopp + 0.8 < u < gone
    if u < plopp + 0.8:
        p = bob(x=200, y=FLOOR + 60, s=0.5, look=(1, -0.5), mouth="grin", ma=1.3, es=1.3, happy=u > plopp + 0.3, arm_l=-2.3, arm_r=2.3)
    elif on_top:
        p = bob(x=540, y=FLOOR - 470 - abs(math.sin(t * 6)) * 40, s=0.5, mouth="grin", ma=1.3, happy=True, arm_l=-2.6, arm_r=2.6)
    else:
        q = prog(u, gone, gone + 0.35)
        p = bob(x=540, y=lerp(FLOOR - 470, FLOOR + 60, ei(q)), s=0.5, mouth="o", ma=1.5, es=1.5, arm_l=-2.8, arm_r=2.8)
    w.append(X(p))
    w.append(lambda c: beanie(c, p, RED, 1.0))
    w.append(lambda c: mittens(c, p))
    if u > plopp:
        ui.append(lambda c: puff(c, t, ST[2] + plopp, 540, FLOOR - 200, 14, WHITE, 0.8, 380))
        SCR.append(lambda c: wobble_text(c, "PLOPP!", 540, 620, 130 * pop_in(u, plopp), rgb("FF8A5A"), t, sw=14) if u < plopp + 1.2 else None)
    if plopp + 0.6 < u < gone:
        n = max(0, 10 - int((u - plopp - 0.6) / max(0.1, (gone - plopp - 0.6)) * 10))
        SCR.append(lambda c: countdown(c, 870, 640, n, pop_in(u, plopp + 0.6)))
    if u > gone:
        ui.append(lambda c: puff(c, t, ST[2] + gone, 540, FLOOR - 200, 16, WHITE, 0.9, 420))
        SCR.append(lambda c: wobble_text(c, "WEG!", 540, 620, 140 * pop_in(u, gone), WHITE, t, sw=14))
    label(u, t, gone, "PIZZA-BERG!", "…WEG!", GREY)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[2] + plopp, 0.2)],
                cam=dict(z=lerp(0.85, 0.95, eio(prog(u, 0, d))), fx=540, fy=lerp(1050, 1100, eio(prog(u, 0, d)))))


def S3(t, u, d):
    """Keller: Glas voller Flocken in die Tiefkühltruhe."""
    w, ui = [], []
    idea = F(3, 0.12); opn = F(3, 0.55); put = F(3, 0.8)
    w.append(lambda c: cellar(c, t))
    w.append(lambda c: freezer(c, 700, t, prog(u, opn - 0.3, opn + 0.2)))
    bx = lerp(-150, 330, eo(prog(u, 0, idea + 0.4)))
    p = bob(x=bx, s=0.55, look=(1, -0.2), mouth="grin", ma=1.2, es=1.2, happy=u > put, arm_r=2.0 if u > opn - 0.4 else 0.3, arm_l=-0.3)
    if u < idea + 0.4:
        walk(p, t, 14, 0.4)
        p["arm_r"] = 2.0
    w.append(X(p))
    w.append(lambda c: beanie(c, p, RED, 1.0))
    jx, jy = hand_pos(p, 1)
    jq = eio(prog(u, put - 0.3, put + 0.2))
    w.append(lambda c: glow_jar(c, lerp(jx + 40, 700, jq), lerp(jy + 70, FLOOR - 460, jq), 0.8, t, fill=0.2, flakes=7))
    w.append(lambda c: mittens(c, p))
    if u > idea:
        SCR.append(lambda c: (c.save(), c.translate(330, 620), c.scale(pop_in(u, idea), pop_in(u, idea)),
                              c.new_path(), c.arc(0, 0, 80, 0, 2 * math.pi), fill_out(c, rgb("FFF3B0"), 8),
                              rrect(c, -34, 70, 68, 50, 10), fill_out(c, GREY, 6), c.restore()) if u < opn else None)
    if u > put:
        ui.append(lambda c: [sparkle(c, 700 + 260 * math.cos(t * 4 + k), FLOOR - 600 + 120 * math.sin(t * 4 + k), 30, 1.0) for k in range(5)])
        SCR.append(lambda c: wobble_text(c, "-20°!", 720, 700, 120 * pop_in(u, put), rgb("3FA9F5"), t, sw=12))
    label(u, t, opn, "DIE IDEE!", "TIEFKÜHLTRUHE!", rgb("9FE6FF"), b_size=100)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.85, 1.0, eio(prog(u, 0, d))), fx=lerp(480, 600, eio(prog(u, 0, d))), fy=lerp(1100, 1150, eio(prog(u, 0, d)))))


def S4(t, u, d):
    """Raketenschlitten + tanzender Schneemann."""
    w, ui = [], []
    sm = F(4, 0.62)
    w.append(lambda c: snow_hill(c, t))
    w.append(lambda c: snowman(c, 820, slope_y(820) + 40, 0.75, t, wave=1.0, look=(-1, 0),
                               mouth="smile", glow=0.5 * prog(u, sm - 0.2, sm + 0.2)) if u < sm - 0.2 else None)
    if u > sm - 0.2:
        def dancer(c):
            c.save(); c.translate(820, slope_y(820) + 40); c.rotate(0.25 * math.sin(t * 8)); c.translate(-820, -(slope_y(820) + 40))
            snowman(c, 820, slope_y(820) + 40 - abs(math.sin(t * 8)) * 50, 0.75, t, wave=1.0, look=(-1, 0), mouth="o", glow=0.6)
            c.restore()
        w.append(dancer)
    q = prog(u, 0.0, sm + 0.2)
    sx = lerp(-400, 1500, q)
    sy = slope_y(sx) + 10
    rot = math.atan2(slope_y(sx + 20) - slope_y(sx - 20), 40)
    p = bob(x=sx + 10, y=sy - 70, s=0.42, sit=1.0, rot=rot, look=(1, 0), mouth="grin", ma=1.4, es=1.3, arm_l=-2.6, arm_r=-2.4, happy=True)
    w.append(lambda c: rocket_sled(c, sx, sy, 0.7, t, 1.0, rot))
    w.append(X(p))
    w.append(lambda c: beanie(c, p, RED, 1.0))
    ui.append(lambda c: [puff(c, t, ST[4] + k * 0.15, lerp(-400, 1500, prog(k * 0.15, 0, sm + 0.2)) - 200, slope_y(lerp(-400, 1500, prog(k * 0.15, 0, sm + 0.2))), 6, WHITE, 0.6, 90) for k in range(int(u / 0.15) + 1) if u - k * 0.15 < 0.6])
    if u < sm:
        SCR.append(lambda c: wobble_text(c, "WUSCH!", 540, 620, 120 * pop_in(u, 0.3), rgb("FF8A5A"), t, sw=12))
    else:
        SCR.append(lambda c: say(c, 700, 640, "Cha-cha-cha!", pop_in(u, sm), tail=(0.3, 1), size=56, col=rgb("DFF6FF")))
    label(u, t, sm, "RAKETEN-SCHLITTEN!", "SCHNEEMANN TANZT!", rgb("9FE6FF"), a_size=84, b_size=90)
    return dict(world=w, ui=ui, cam=dict(z=0.85, fx=lerp(400, 700, eio(prog(u, 0, d))), fy=1150))


def S5(t, u, d):
    """Mia allein am Fenster, Gedanke: Papa auf dem Schiff."""
    w, ui = [], []
    sad_ = F(5, 0.3); ship = F(5, 0.5)

    def inner(c):
        c.rectangle(0, 0, W, H); c.set_source_rgb(*rgb("FFE3B0")); c.fill()
        pm = mia(x=300, y=1060, s=0.42, look=(0.3, 0.3), mouth="frown", ma=0.9, tears=prog(u, sad_, sad_ + 0.6), tt=t,
                 arm_l=0.5, arm_r=-0.5)
        draw_bob(c, pm)
    w.append(lambda c: house_front(c, t, night=0.75, inner=inner))
    w.append(lambda c: snowfall(c, t, 0.7, 40))
    p = bob(x=900, y=FLOOR + 120, s=0.5, look=(-1, -0.5), mouth="frown" if u > sad_ else "line", ma=0.8, arm_l=-0.2, arm_r=0.2)
    w.append(X(p))
    w.append(lambda c: beanie(c, p, RED, 1.0))
    w.append(lambda c: mittens(c, p))
    if u > ship:
        SCR.append(lambda c: think_cloud(c, 660, 680, 250, 170, pop_in(u, ship, 0.5), 380, 900,
                                         lambda cc: (cc.save(), cc.scale(0.8, 0.8), ship_scene(cc, t), cc.restore())))
    label(u, t, sad_, "DOCH DANN…", "MIA IST ALLEIN.", TEAR, b_size=100)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.03, 0.03, 0.12), 0.6)],
                cam=dict(z=lerp(0.85, 1.0, eio(prog(u, 0, d))), fx=lerp(540, 520, eio(prog(u, 0, d))), fy=lerp(1050, 1000, eio(prog(u, 0, d)))))


def S6(t, u, d):
    """Bob hält die größte Flocke im Glas – für Mia."""
    w, ui = [], []
    big = F(6, 0.55)
    w.append(lambda c: cellar(c, t))
    w.append(lambda c: freezer(c, 820, t, 1.0, 0.5))
    p = bob(x=430, s=0.65, look=(0.3, -0.4), mouth="smile", ma=1.0, es=1.1, arm_l=-1.6, arm_r=1.6, blush=0.4 * (u > big))
    w.append(X(p))
    w.append(lambda c: beanie(c, p, RED, 1.0))
    hx, hy = hand_pos(p, 1)
    w.append(lambda c: glow_jar(c, 430, hy + 90, 1.25, t, fill=0.15, flakes=3, label="MIA" if u > big else None, glow=1.0))
    w.append(lambda c: mittens(c, p))
    ui.append(lambda c: snowflake(c, 430, hy - 40, 70 * (1 + 0.1 * math.sin(t * 4)), t * 0.6, 1.0, 1.0 + 0.5 * (u > big)))
    if u > big:
        ui.append(lambda c: hearts_burst(c, t, ST[6] + big, 430, hy - 200, 8, seed=4))
    label(u, t, big, "DIE GRÖSSTE…", "FÜR MIA!", BLUE)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[6] + big, 0.25, (0.85, 0.95, 1))],
                cam=dict(z=lerp(1.0, 1.35, eio(prog(u, 0, d))), fx=440, fy=lerp(1000, 920, eio(prog(u, 0, d)))))


def S7(t, u, d):
    """Kevin hinter der Hecke, schnappt das Glas, rennt weg."""
    w, ui = [], []
    peek = F(7, 0.15); grab = F(7, 0.6)
    w.append(lambda c: town(c, t, snow=1.0, night=0.2))
    pb = bob(x=320, s=0.5, look=(1, 0) if u > grab else (-0.3, 0), mouth="o" if u > grab else "smile", ma=1.4, es=1.0 + 0.5 * (u > grab),
             arm_l=-0.3, arm_r=1.5 if u < grab else 2.4, brow=0.5 if u > grab + 0.3 else None)
    w.append(X(pb))
    w.append(lambda c: beanie(c, pb, RED, 1.0))
    w.append(lambda c: mittens(c, pb))
    jx, jy = hand_pos(pb, 1)
    ky = lerp(FLOOR + 300, FLOOR, eo(prog(u, peek, peek + 0.4)))
    if u < grab:
        pk = kev(x=780, y=ky, s=0.5, look=(-1, 0), mouth="grin", ma=1.0, brow=0.6, arm_l=-0.3, arm_r=0.3, mirror=True)
        kx = 780
    else:
        kx = lerp(560, 1500, ei(prog(u, grab + 0.2, d)))
        pk = kev(x=kx, s=0.5, look=(1, 0), mouth="grin", ma=1.3, arm_l=-2.2, arm_r=0.3)
        walk(pk, t, 18, 0.5); pk["arm_l"] = -2.2
    w.append(X(pk))
    if u < grab:
        w.append(lambda c: glow_jar(c, jx + 40, jy + 70, 0.8, t, fill=0.2, flakes=7))
    else:
        kh = hand_pos(pk, -1)
        w.append(lambda c: glow_jar(c, kh[0], kh[1] + 70, 0.8, t, fill=0.2, flakes=7))
    w.append(lambda c: hedge(c, 820, 380, t))
    if u > peek + 0.3 and u < grab:
        SCR.append(lambda c: wobble_text(c, "€ €", 780, 700, 100 * pop_in(u, peek + 0.3), GOLDT, t, sw=12))
    if u > grab:
        SCR.append(lambda c: say(c, 320, 700, "HEY!", pop_in(u, grab), tail=(0.2, 1), size=80, col=rgb("FFD0D0")))
        ui.append(lambda c: puff(c, t, ST[7] + grab, 600, FLOOR - 200, 10, WHITE, 0.6, 180))
    label(u, t, grab, "ABER KEVIN…", "GEKLAUT!", GREEN)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[7] + grab, 0.15)],
                cam=dict(z=lerp(0.85, 0.95, eio(prog(u, 0, d))), fx=lerp(540, 640, eio(prog(u, grab, d))), fy=1150))


def S8(t, u, d):
    """Kevin wünscht sich Gold-Thron + Heizung."""
    w, ui = [], []
    thr = F(8, 0.15); heat = F(8, 0.62)
    w.append(lambda c: snow_hill(c, t, night=0.15))
    w.append(lambda c: snowfall(c, t, 0.6, 30))
    ts = eback(prog(u, thr, thr + 0.4))
    w.append(lambda c: throne(c, 520, FLOOR + 40, 0.9 * ts) if ts > 0.01 else None)
    rs = eback(prog(u, heat, heat + 0.4))
    w.append(lambda c: radiator(c, 900, FLOOR + 40, 0.8 * rs, t, heat=prog(u, heat + 0.2, heat + 0.8)) if rs > 0.01 else None)
    if u < thr + 0.2:
        pk = kev(x=300, s=0.5, look=(1, -0.5), mouth="grin", ma=1.2, arm_l=-2.4, arm_r=0.3)
        kh = hand_pos(pk, -1)
    else:
        pk = kev(x=520, y=FLOOR + 40 - 100 * 0.9, s=0.5, sit=1.0, look=(1, 0) if u > heat else (0, 0), mouth="grin", ma=1.3, es=1.2,
                 arm_l=-1.0, arm_r=-2.4 if u > heat - 0.3 else 0.5, happy=u > heat + 0.5)
        kh = hand_pos(pk, -1)
    w.append(X(pk))
    w.append(lambda c: glow_jar(c, kh[0], kh[1] + 70, 0.7, t, fill=0.2, flakes=6))
    if u > thr:
        ui.append(lambda c: coin_burst(c, t, ST[8] + thr, 520, FLOOR - 400, n=14, seed=3, power=0.9))
        ui.append(lambda c: [sparkle(c, 520 + 230 * math.cos(t * 3 + k), FLOOR - 420 + 200 * math.sin(t * 3 + k), 30, 0.8) for k in range(5)])
    if u > heat:
        SCR.append(lambda c: say(c, 340, 620, ["Mir ist", "so kalt!"], pop_in(u, heat - 0.2), tail=(0.5, 1), size=56, col=rgb("D8FFD8")))
    label(u, t, heat, "GOLD-THRON!", "UND… HEIZUNG?!", rgb("FF8A5A"))
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.85, 0.95, eio(prog(u, 0, d))), fx=lerp(520, 620, eio(prog(u, heat - 0.3, heat + 0.3))), fy=1150))


def S9(t, u, d):
    """Alles schmilzt: Flocken + Gold zu Pfützen, Kevin plumpst."""
    w, ui = [], []
    melt = F(9, 0.2); gold = F(9, 0.55); fall = F(9, 0.75)
    m = prog(u, melt, gold + 0.6)
    w.append(lambda c: snow_hill(c, t, night=0.15))
    w.append(lambda c: puddle(c, 520, FLOOR + 50, 340 * prog(u, gold, fall), GOLDT))
    gm = prog(u, gold, fall)
    if gm < 0.98:
        def melting(c):
            c.save(); c.translate(520, FLOOR + 40); c.scale(1 + 0.4 * gm, 1 - 0.95 * gm); c.translate(-520, -(FLOOR + 40))
            throne(c, 520, FLOOR + 40, 0.9); c.restore()
        w.append(melting)
    w.append(lambda c: radiator(c, 900, FLOOR + 40, 0.8, t, heat=1.0))
    if u < fall:
        pk = kev(x=520, y=lerp(FLOOR + 40 - 90, FLOOR + 40 - 90 + 500 * gm * 0.4, gm), s=0.5, sit=1.0, look=(-1, 0.6), mouth="o", ma=1.4, es=1.0 + 0.6 * (u > melt),
                 arm_l=-1.8, arm_r=-2.6 if u > gold else -1.0, brow_up=20)
    else:
        pk = kev(x=520, y=FLOOR + 60, s=0.5, sit=1.0, look=(0, 0), mouth="frown", ma=1.2, es=1.0, arm_l=-2.6, arm_r=2.6, rot=0.0)
        pk["y"] -= abs(math.sin((u - fall) * 10)) * 40 * math.exp(-(u - fall) * 2)
    w.append(X(pk))
    kh = hand_pos(pk, -1)
    w.append(lambda c: glow_jar(c, kh[0], kh[1] + 70, 0.7, t, fill=lerp(0.2, 0.9, m), flakes=int(6 * (1 - m)), melt=m))
    if u > melt:
        ui.append(lambda c: [drop(c, kh[0] - 40 + k * 40, kh[1] + 120 + ((t * 300 + k * 80) % 260), 12, 0.8) for k in range(3)])
        SCR.append(lambda c: wobble_text(c, "NEIN!", 300, 640, 120 * pop_in(u, melt), TEAR, t, sw=12) if u < fall else None)
    if u > fall:
        ui.append(lambda c: puff(c, t, ST[9] + fall, 520, FLOOR + 40, 12, GOLDT, 0.8, 260))
        SCR.append(lambda c: wobble_text(c, "PLATSCH!", 540, 660, 140 * pop_in(u, fall), GOLDT, t, sw=14))
    label(u, t, melt, "DIE HEIZUNG!", "ALLES SCHMILZT!", rgb("FF8A5A"), b_size=100)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.3, 0.1, 0.0), 0.3 * m)],
                cam=dict(z=lerp(0.95, 1.1, eio(prog(u, 0, d))), fx=lerp(620, 520, eio(prog(u, 0, d))), fy=1150))


def S10(t, u, d):
    """Großaufnahme: letzte Flocke in der Pfütze, schwitzt."""
    w, ui = [], []
    last = F(10, 0.2); sch = F(10, 0.65)
    w.append(lambda c: snow_hill(c, t, night=0.3))
    w.append(lambda c: puddle(c, 540, FLOOR + 80, 420, ICEB))
    p = bob(x=540, y=FLOOR + 40, s=0.6, sit=0.0, look=(0, 1), mouth="o", ma=1.0, es=1.2, arm_l=-1.6, arm_r=1.6)
    p["x"] = lerp(-200, 330, eo(prog(u, 0, last + 0.4)))
    if u < last + 0.4:
        walk(p, t, 16, 0.45)
    w.append(X(p))
    w.append(lambda c: beanie(c, p, RED, 1.0))
    w.append(lambda c: mittens(c, p))
    fr = lerp(60, 40, prog(u, sch, d))
    ui.append(lambda c: snowflake(c, 540, FLOOR - 40 + 6 * math.sin(t * 3), fr, t * 0.5, 1.0, 0.8 + 0.3 * math.sin(t * 6)))
    if u > sch:
        ui.append(lambda c: [drop(c, 540 + sg * fr * 0.9, FLOOR - 40 + ((t * 120 + sg * 30) % 70), 9, 0.9) for sg in (-1, 1)])
        SCR.append(lambda c: wobble_text(c, "TROPF…", 780, 760, 100 * pop_in(u, sch), TEAR, t, sw=12))
    label(u, t, last, "NUR NOCH…", "EINE FLOCKE!", rgb("9FE6FF"))
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.02, 0.05, 0.15), 0.5)],
                cam=dict(z=lerp(1.0, 1.8, eio(prog(u, last, d))), fx=540, fy=lerp(1100, 1250, eio(prog(u, last, d)))))


def S11(t, u, d):
    """Bob rennt durch den Schneesturm."""
    w, ui = [], []
    off = u * 700
    w.append(lambda c: town(c, t, snow=1.0, night=0.9, off=off))
    p = bob(x=480, s=0.55, look=(1, -0.2), mouth="o", ma=1.1, es=1.1, brow=0.5)
    walk(p, t, 18, 0.55)
    p["arm_l"] = 1.0; p["arm_r"] = 1.0
    p["rot"] = 0.12
    w.append(X(p))
    w.append(lambda c: beanie(c, p, RED, 1.0))
    hx, hy = hand_pos(p, 1)
    w.append(lambda c: snowflake(c, hx + 10, hy - 10, 26, t, 1.0, 0.9))
    w.append(lambda c: mittens(c, p))
    ui.append(lambda c: blizzard(c, t, 1.0, 80))
    ui.append(lambda c: snowfall(c, t * 2, 0.8, 50, seed=3))
    SCR.append(lambda c: wobble_text(c, "HUUUI!", 760, 700, 100 * pop_in(u, 0.4), WHITE, t, sw=12))
    label(u, t, F(11, 0.4), "SCHNELL!", "SCHNEESTURM!", WHITE)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.02, 0.02, 0.1), 0.55)],
                cam=dict(z=lerp(1.0, 1.1, eio(prog(u, 0, d))), fx=500, fy=1080, rot=0.03 * math.sin(t * 3)))


def S12(t, u, d):
    """Pusten, stolpern, Hügel hinunterrutschen."""
    w, ui = [], []
    blow = F(12, 0.1); trip = F(12, 0.45); slide = F(12, 0.6)
    w.append(lambda c: snow_hill(c, t, night=0.85))
    w.append(lambda c: snowfall(c, t, 0.8, 40))
    if u < trip:
        x = lerp(-100, 200, prog(u, 0, trip))
        p = bob(x=x, y=slope_y(x) + 30, s=0.5, look=(-0.2, 0.6), mouth="o", ma=0.7, arm_l=1.2, arm_r=1.2)
        if u > blow + 0.5:
            walk(p, t, 16, 0.45); p["arm_l"] = 1.2; p["arm_r"] = 1.2
    elif u < slide:
        q = prog(u, trip, slide)
        x = lerp(200, 300, q)
        p = bob(x=x, y=slope_y(x) + 30, s=0.5, rot=1.2 * eo(q), look=(1, 1), mouth="o", ma=1.5, es=1.5, arm_l=-2.6, arm_r=-2.0)
    else:
        q = prog(u, slide, d)
        x = lerp(300, 1150, ei(q) * 0.6 + q * 0.4)
        p = bob(x=x, y=slope_y(x) - 10, s=0.5, rot=1.45 + 0.1 * math.sin(t * 10), look=(1, 0), mouth="o", ma=1.6, es=1.4, arm_l=0.2, arm_r=0.2, lift=False)
    w.append(X(p))
    w.append(lambda c: beanie(c, p, RED, 1.0) if u < trip else None)
    hx, hy = hand_pos(p, 1) if u < trip else (p["x"], p["y"] - 60)
    w.append(lambda c: snowflake(c, hx, hy - 20, 22, t, 1.0, 0.9))
    if u < trip:
        w.append(lambda c: mittens(c, p))
    if blow < u < trip:
        hpx, hpy = head_pos(p)
        ui.append(lambda c: [puff(c, t, ST[12] + blow + k * 0.3, hpx + 20, hpy + 100, 6, rgb("DDF3FF"), 0.6, 70) for k in range(4)])
        SCR.append(lambda c: wobble_text(c, "PFFF!", 300, 700, 100 * pop_in(u, blow), rgb("9FE6FF"), t, sw=12))
    if u > trip:
        SCR.append(lambda c: wobble_text(c, "UAAAH!", 600, 680, 130 * pop_in(u, trip), WHITE, t, sw=14))
        if u > slide:
            ui.append(lambda c: [puff(c, t, ST[12] + slide + k * 0.12, lerp(300, 1150, prog(slide + k * 0.12, slide, d)) - 80, slope_y(lerp(300, 1150, prog(slide + k * 0.12, slide, d))), 6, WHITE, 0.5, 90)
                                 for k in range(int((u - slide) / 0.12) + 1) if u - slide - k * 0.12 < 0.5])
    label(u, t, trip, "PUSTEN!", "RUTSCHPARTIE!", rgb("9FE6FF"))
    return dict(world=w, ui=ui, cam=dict(z=0.85, fx=lerp(300, 800, eio(prog(u, 0, d))), fy=1100))


def S13(t, u, d):
    """Vor Mias Tür: nur noch ein Tropfen."""
    w, ui = [], []
    look_ = F(13, 0.5)
    w.append(lambda c: house_front(c, t, night=0.9, win_light=1.0))
    w.append(lambda c: snowfall(c, t, 0.5, 30))
    p = bob(x=lerp(-150, 560, eo(prog(u, 0, 1.2))), y=FLOOR + 60, s=0.55, look=(0.3, 0.8), mouth="frown" if u > look_ else "o", ma=1.0,
            arm_r=1.5, arm_l=-0.2, tears=prog(u, look_, look_ + 0.6), tt=t)
    if u < 1.2:
        walk(p, t, 14, 0.4); p["arm_r"] = 1.5
    w.append(X(p))
    w.append(lambda c: beanie(c, p, RED, 1.0))
    w.append(lambda c: mittens(c, p))
    hx, hy = hand_pos(p, 1)
    fr = lerp(20, 0, prog(u, 0.3, look_))
    w.append(lambda c: snowflake(c, hx, hy - 30, fr, t, 1.0, 0.6) if fr > 1 else None)
    w.append(lambda c: drop(c, hx, hy - 34, 16 * prog(u, 0.3, look_), 1.0, 0.6))
    label(u, t, look_, "MIAS TÜR…", "NUR EIN TROPFEN…", TEAR, b_size=96)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.02, 0.02, 0.12), 0.6)],
                cam=dict(z=lerp(0.9, 1.6, eio(prog(u, 0.8, d))), fx=lerp(600, 600, 1), fy=lerp(1050, 1150, eio(prog(u, 0.8, d)))))


def S14(t, u, d):
    """Bob flüstert den Wunsch, der Tropfen leuchtet auf und steigt."""
    w, ui = [], []
    wish = F(14, 0.15); rise = F(14, 0.85)
    w.append(lambda c: house_front(c, t, night=0.9, win_light=1.0))
    p = bob(x=560, y=FLOOR + 60, s=0.65, look=(0.3, 0.6) if u < rise else (0.1, -1), mouth="line" if u < rise else "o", ma=0.6, es=1.0,
            arm_r=1.6, arm_l=-1.4, blink=0.15 if wish < u < rise else 1.0, tears=0.4, tt=t)
    w.append(X(p))
    w.append(lambda c: beanie(c, p, RED, 1.0))
    w.append(lambda c: mittens(c, p))
    hx, hy = hand_pos(p, 1)
    dy = -900 * ei(prog(u, rise, d + 0.5))
    gl = prog(u, wish, rise)
    ui.append(lambda c: drop(c, hx, hy - 34 + dy, 16, 1.0, gl * (1 + 0.3 * math.sin(t * 8))))
    if u > wish:
        SCR.append(lambda c: say(c, 540, 600, ["Mias Papa…", "nach Hause."], pop_in(u, wish), tail=(0.1, 1), size=50, col=rgb("DFF6FF")))
    if u > rise:
        ui.append(lambda c: [sparkle(c, hx + 80 * math.cos(t * 6 + k), hy - 30 + dy + 80 * math.sin(t * 6 + k), 26, 1.0) for k in range(5)])
    label(u, t, wish, "EIN FLÜSTERN…", "DER WUNSCH!", rgb("9FE6FF"))
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.02, 0.02, 0.12), 0.6)],
                cam=dict(z=lerp(1.5, 1.25, eio(prog(u, 0, d))), fx=600, fy=lerp(1100, 1000, eio(prog(u, rise - 0.3, d)))))


def S15(t, u, d):
    """Licht, Schiffshorn, Papa kommt, Umarmung."""
    w, ui = [], []
    licht = F(15, 0.05); horn = F(15, 0.25); papa = F(15, 0.5); hug = F(15, 0.85)
    w.append(lambda c: house_front(c, t, night=0.85, win_light=1.0, door_light=prog(u, licht, licht + 0.5)))
    w.append(lambda c: snowfall(c, t, 0.6, 30))
    px_ = lerp(1400, 700, eo(prog(u, papa - 0.4, papa + 0.4)))
    pd = dad(x=px_, y=FLOOR + 80, s=0.68, look=(-1, 0), mouth="grin", ma=1.2, happy=u > hug, arm_l=-2.3 if u < hug else 1.2, arm_r=2.3 if u < hug else -1.2, mirror=True)
    if u < papa + 0.4:
        walk(pd, t, 12, 0.4); pd["arm_l"] = -2.3; pd["arm_r"] = 2.3
    mx = lerp(250, 520, eo(prog(u, hug - 0.5, hug)))
    pm = mia(x=mx, y=FLOOR + 80, s=0.48, look=(1, 0), mouth="grin", ma=1.3, happy=True, arm_l=-2.4, arm_r=2.4)
    if u > hug - 0.5 and u < hug:
        walk(pm, t, 16, 0.45); pm["arm_l"] = -2.4; pm["arm_r"] = 2.4
    pb = bob(x=170, y=FLOOR + 100, s=0.45, look=(1, -0.2), mouth="grin" if u > hug else "o", ma=1.2, happy=u > hug, tears=0.5 * (u > hug), tt=t,
             arm_l=-2.2 * (u > hug), arm_r=2.2 * (u > hug))
    pb["y"] -= abs(math.sin(t * 8)) * 30 * (u > hug)
    if u > papa - 0.4:
        w.append(X(pd)); w.append(lambda c: sailor_cap(c, pd))
    if u > hug - 0.6:
        w.append(X(pm))
    w.append(X(pb)); w.append(lambda c: beanie(c, pb, RED, 1.0))
    if u > licht:
        ui.append(lambda c: [line(c, [(1300, 200), (lerp(400, 1000, k / 4), FLOOR)], 60, rgb("FFF3B0"), 0.12 * prog(u, licht, licht + 0.4)) for k in range(5)])
    if u > horn:
        SCR.append(lambda c: wobble_text(c, "TUUUT!", 760, 800, 120 * pop_in(u, horn), YEL, t, sw=12) if u < papa + 0.6 else None)
    if u > papa:
        SCR.append(lambda c: say(c, 760, 640, "Mia!", pop_in(u, papa), tail=(-0.2, 1), size=72, col=rgb("DFF6FF")))
    if u > hug:
        ui.append(lambda c: hearts_burst(c, t, ST[15] + hug, 620, FLOOR - 500, 14, seed=7, spread=380))
        SCR.append(lambda c: wobble_text(c, "PAPA!", 380, 820, 130 * pop_in(u, hug), PINK, t, sw=14))
    label(u, t, papa, "EIN LICHT!", "PAPA IST DA!", PINK)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[15] + licht, 0.4, (1, 0.95, 0.75))],
                cam=dict(z=lerp(0.85, 0.95, eio(prog(u, 0, d))), fx=lerp(600, 520, eio(prog(u, 0, d))), fy=1150))


def S16(t, u, d):
    """Twist: goldene Flocke fällt, Kevin streckt die Zunge raus."""
    w, ui = [], []
    gf = F(16, 0.15); kv = F(16, 0.72)
    w.append(lambda c: town(c, t, snow=1.0))
    fy = lerp(500, FLOOR - 720, eo(prog(u, 0, kv)))
    fx = 540 + 80 * math.sin(t * 1.2)
    if u > kv - 0.3:
        pk = kev(x=560, y=FLOOR + 80, s=0.7, look=(0, -1), mouth="o", ma=1.2, es=1.2, arm_l=-0.5, arm_r=-2.3, head_rot=-0.1)
        pk["x"] = lerp(1300, 560, eo(prog(u, kv - 0.3, kv + 0.1)))
        w.append(X(pk))
        w.append(lambda c: tongue(c, pk, 1.0))
    ui.append(lambda c: wish_flake(c, fx, fy, 80, t, glow=1.2, col=GOLDT))
    ui.append(lambda c: [sparkle(c, fx + 90 * math.cos(t * 4 + k * 2), fy + 90 * math.sin(t * 4 + k * 2), 20, 1.0) for k in range(3)])
    if u > kv:
        SCR.append(lambda c: wobble_text(c, "HEHE…", 760, 700, 120 * pop_in(u, kv + 0.2), GREEN, t, sw=12))
    label(u, t, kv, "AM NÄCHSTEN MORGEN…", "KEVIN WARTET!", GREEN, a_size=80)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.95, 1.25, eio(prog(u, kv - 0.4, d))), fx=lerp(540, 560, 1), fy=lerp(900, 1050, eio(prog(u, kv - 0.4, d)))))


def S17(t, u, d):
    w, ui = [], []
    schreib = F(17, 0.5)
    folge = F(17, 0.8)
    w.append(lambda c: town(c, t, snow=1.0, night=0.6))
    w.append(lambda c: snowfall(c, t, 0.8, 40))
    kq = prog(u, 0, 0.3)

    def endcard(c):
        c.set_source_rgba(0.04, 0.04, 0.12, 0.72 * kq); c.paint()
        s1 = max(0.001, eback(prog(u, 0.05, 0.35)))
        text_out(c, "Was würdest DU dir", 540, 420, 76 * s1, WHITE)
        text_out(c, "mit einer Schneeflocke", 540, 540, 74 * s1, rgb("9FE6FF"), sw=14)
        text_out(c, "wünschen?", 540, 660, 96 * s1, YEL, sw=16)
        s2 = max(0.001, eback(prog(u, 0.4, 0.7)))
        snowflake(c, 540, 900, 110 * s2, t * 0.8, 1.0, 1.0)
        pb = bob(x=300, y=1180, s=0.36 * s2, look=(1, -0.5), mouth="grin", ma=1.2, happy=True, arm_l=-2.2, arm_r=2.2)
        pb["y"] -= abs(math.sin(t * 6)) * 30
        pm = mia(x=780, y=1180, s=0.36 * s2, look=(-1, -0.5), mouth="grin", ma=1.2, arm_l=-2.2, arm_r=2.2, happy=True)
        pm["y"] -= abs(math.sin(t * 6 + 1.5)) * 30
        draw_bob(c, pb); draw_bob(c, pm)
        s3 = max(0.001, eback(prog(u, schreib, schreib + 0.3)))
        text_out(c, "Schreib's in die Kommentare!", 540, 1300, 56 * s3, YEL)
        s4 = max(0.001, eback(prog(u, folge, folge + 0.3)))
        pul = 1 + 0.06 * math.sin(max(0, u - folge - 0.3) * 8)
        c.save(); c.translate(540, 1440); c.scale(s4 * pul, s4 * pul)
        rrect(c, -330, -75, 660, 150, 75); fill_out(c, RED, 8)
        c.restore()
        text_out(c, "+ Folge Bob", 540, 1465, 72 * s4 * pul, WHITE, sw=10)
    return dict(world=w, ui=ui, cam=dict(z=1.0), post=[endcard])


FNS = [S0, S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16, S17]
IMPACTS += [(FA(0, 0.5), 0.4), (FA(2, 0.1), 0.6), (FA(7, 0.6), 0.4), (FA(8, 0.15), 0.3), (FA(9, 0.75), 0.8),
            (FA(12, 0.45), 0.6), (FA(15, 0.25), 0.5), (FA(15, 0.85), 0.3)]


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
        os.makedirs("stills38", exist_ok=True)
        for ts in sys.argv[2:]:
            render_png(float(ts), f"stills38/f_{float(ts):05.2f}.png")
    elif sys.argv[1] == "st":
        print(ST, DUR)
    else:
        render_range(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
