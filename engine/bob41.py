#!/usr/bin/env python3
"""Was wäre, wenn du eine Fernbedienung für deine ganze Familie findest? (>60 s)

Neu: Familien-Fernbedienung (roter Riesenknopf, Pause/Stumm/Zurück/Vorspulen-Tasten, Batterie-Anzeige),
TV-Bildschirm-Einblendungen (II, STUMM, <<, >>), Papa (blau, Schnurrbart) erstarrt beim Niesen mit
eingefrorenen Niestropfen, Mama (rosa, Dutt) stumm geschaltet, kleine Schwester mit Trommel spult zurück
in den Kinderwagen, Bob als König mit Pizza + Mitternachtsuhr, Katze als Stolperfalle, Zeitraffer-Altern
(graue Haare, Falten, Kalenderblätter, rasende Uhr, Tag/Nacht-Fenster), Schwester mit Koffer winkt an der Tür,
leere Batterie, Sturm-Sprint zum Kiosk im Zeitraffer, alter Papa im Sessel am Fenster, Batterien einlegen,
Rückspul-Tunnel, Abendessen-Umarmung, Papas zweite (goldene) Fernbedienung, Wochenende rast vorbei."""
import sys, os, math, random, subprocess
import cairo
import bob as B
from bob import (W, H, FPS, FLOOR, rgb, clamp, lerp, prog, eo, ei, eio, eback, bob, walk, draw_bob,
                 sparkle, heart, text_out, rrect, fill_out, line, background, head_pos, hearts_burst,
                 star, OUT, WHITE, YEL, GOLD, GREEN, GREY, RED, BLUE, PINK, TEAR, SKIN, FONT)
import bob14
from bob9 import confetti
from bob10 import crown
from bob12 import vignette
from bob13 import flash
from bob14 import say, pop_in, wobble_text, cat
from bob25 import lerp_c
from bob31 import pizza
from bob34 import attic, wall_clock
from bob35 import town, sky, puff, X, hand_pos, lamp, room, bob_room, WOOD, WOOD2, NIGHT
from bob23 import living_room, sofa
from bob30 import dining_bg
from bob40 import rainfall, wind_lines, bolt, puddle

try:
    from vo41_segments import SEGS
except Exception:
    SEGS = [(i * 4.0, i * 4.0 + 3.8) for i in range(18)]

PADS = [0.5] * 17 + [1.8]
PADS[1] = 0.6; PADS[2] = 0.7; PADS[3] = 0.7; PADS[4] = 0.6; PADS[6] = 0.7; PADS[8] = 0.7; PADS[9] = 0.7
PADS[11] = 0.9; PADS[12] = 0.6; PADS[13] = 0.6; PADS[14] = 0.9; PADS[15] = 0.7; PADS[16] = 0.9
VO_DELAY = 0.05
ST = [0.0]
for (a, b), pd in zip(SEGS, PADS):
    ST.append(round(ST[-1] + (b - a) + pd, 2))
DUR = ST[-1]


def F(i, f):
    return VO_DELAY + f * (SEGS[i][1] - SEGS[i][0])


def FA(i, f):
    return ST[i] + F(i, f)


PAPA = rgb("3D7DD8"); MAMA = rgb("FF8FB1"); SIS = rgb("B07CFF"); HAIR = rgb("7A4A2A"); GREYH = rgb("D8D8DE")
REM = rgb("2B2D38"); REM2 = rgb("454857"); GOLDR = rgb("F2B632"); NAVYN = rgb("141833")


# ------------------------------------------------------------------ Figuren
def papa(**kw):
    d = dict(body=PAPA, s=0.5); d.update(kw); return bob(**d)


def mama(**kw):
    d = dict(body=MAMA, s=0.48); d.update(kw); return bob(**d)


def sis(**kw):
    d = dict(body=SIS, bow=True, s=0.32); d.update(kw); return bob(**d)


def wrinkles(c, hx, hy, s, age):
    if age <= 0.05:
        return
    for k in range(3):
        y = hy - 95 * s - k * 22 * s
        line(c, [(hx - 60 * s, y), (hx - 20 * s, y - 8 * s), (hx + 20 * s, y), (hx + 60 * s, y - 8 * s)], 6 * s / 0.5, OUT, 0.55 * age)
    for sg in (-1, 1):
        for k in range(2):
            line(c, [(hx + sg * 118 * s, hy - 25 * s + k * 18 * s), (hx + sg * 140 * s, hy - 32 * s + k * 22 * s)], 5 * s / 0.5, OUT, 0.6 * age)


def draw_papa(c, p, age=0.0, glasses=0.0):
    draw_bob(c, p)
    hx, hy = head_pos(p); s = p["s"]
    hc = lerp_c(HAIR, GREYH, clamp(age))
    # Haarkranz oben
    c.save(); c.new_path(); c.arc(hx, hy, 152 * s, 0, 2 * math.pi); c.clip()
    c.new_path(); c.arc(hx, hy - 175 * s, 120 * s, 0, 2 * math.pi); c.set_source_rgb(*hc); c.fill()
    c.restore()
    for k in range(3):
        c.new_path(); c.arc(hx - 50 * s + k * 50 * s, hy - 150 * s, 34 * s, math.pi, 2 * math.pi); c.close_path(); fill_out(c, hc, 5 * s / 0.5)
    # Schnurrbart
    for sg in (-1, 1):
        c.new_path(); c.save(); c.translate(hx + sg * 40 * s, hy + 50 * s); c.rotate(sg * 0.22); c.scale(48 * s, 19 * s); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore()
        fill_out(c, hc, 5 * s / 0.5)
    wrinkles(c, hx, hy, s, age)
    if glasses > 0.01:
        for sg in (-1, 1):
            c.new_path(); c.arc(hx + sg * 62 * s, hy - 15 * s, 58 * s, 0, 2 * math.pi); c.set_source_rgba(*OUT, glasses); c.set_line_width(9 * s / 0.5); c.stroke()
        line(c, [(hx - 8 * s, hy - 18 * s), (hx + 8 * s, hy - 18 * s)], 8 * s / 0.5, OUT, glasses)


def draw_mama(c, p, age=0.0):
    hx, hy = head_pos(p); s = p["s"]
    hc = lerp_c(HAIR, GREYH, clamp(age))
    c.new_path(); c.arc(hx + 10 * s, hy - 165 * s, 62 * s, 0, 2 * math.pi); fill_out(c, hc, 7 * s / 0.5)
    draw_bob(c, p)
    c.save(); c.new_path(); c.arc(hx, hy, 150 * s, 0, 2 * math.pi); c.clip()
    c.new_path(); c.arc(hx, hy - 150 * s, 150 * s, 0, math.pi * 2); c.set_source_rgb(*hc); c.fill()
    c.restore()
    wrinkles(c, hx, hy + 40 * s, s, age)


def PA(p, age=0.0, glasses=0.0):
    return lambda c: draw_papa(c, p, age, glasses)


def MA(p, age=0.0):
    return lambda c: draw_mama(c, p, age)


# ------------------------------------------------------------------ Requisiten
BTN = ["pause", "mute", "rew", "ffw"]


def icon(c, kind, x, y, r, col=WHITE, a=1.0):
    c.save(); c.translate(x, y)
    c.set_source_rgba(*col, a)
    if kind == "pause":
        for sg in (-1, 1):
            rrect(c, sg * r * 0.35 - r * 0.18, -r * 0.6, r * 0.36, r * 1.2, r * 0.08); c.set_source_rgba(*col, a); c.fill()
    elif kind in ("ffw", "rew", "play"):
        sg = -1 if kind == "rew" else 1
        offs = (0,) if kind == "play" else (-0.45, 0.45)
        for o in offs:
            c.new_path(); c.move_to((o - 0.45) * r * sg, -r * 0.6); c.line_to((o + 0.55) * r * sg, 0); c.line_to((o - 0.45) * r * sg, r * 0.6); c.close_path()
            c.set_source_rgba(*col, a); c.fill()
    elif kind == "mute":
        c.new_path(); c.move_to(-r * 0.75, -r * 0.25); c.line_to(-r * 0.4, -r * 0.25); c.line_to(0, -r * 0.6); c.line_to(0, r * 0.6)
        c.line_to(-r * 0.4, r * 0.25); c.line_to(-r * 0.75, r * 0.25); c.close_path(); c.set_source_rgba(*col, a); c.fill()
        line(c, [(r * 0.2, -r * 0.3), (r * 0.75, r * 0.3)], r * 0.16, col, a)
        line(c, [(r * 0.2, r * 0.3), (r * 0.75, -r * 0.3)], r * 0.16, col, a)
    elif kind == "stop":
        rrect(c, -r * 0.55, -r * 0.55, r * 1.1, r * 1.1, r * 0.1); c.set_source_rgba(*col, a); c.fill()
    c.restore()


def battery(c, x, y, s, level=1.0, t=0.0, blink=False, a=1.0):
    c.save(); c.translate(x, y); c.scale(s, s)
    rrect(c, -80, -40, 150, 80, 12); c.set_source_rgba(*WHITE, a); c.fill_preserve(); c.set_source_rgba(*OUT, a); c.set_line_width(8); c.stroke()
    rrect(c, 70, -18, 20, 36, 6); c.set_source_rgba(*OUT, a); c.fill()
    col = GREEN if level > 0.4 else (YEL if level > 0.15 else RED)
    if level > 0.02 and not (blink and math.sin(t * 14) < 0):
        rrect(c, -70, -30, 130 * level, 60, 6); c.set_source_rgba(*col, a); c.fill()
    if level <= 0.02 and (not blink or math.sin(t * 14) > 0):
        rrect(c, -70, -30, 14, 60, 4); c.set_source_rgba(*RED, a); c.fill()
    c.restore()


def remote(c, x, y, s, rot=0.0, t=0.0, glow=0.0, press=None, bat=1.0, gold=False, dust=0.0, bigred=0.0):
    """Fernbedienung, (x,y) = Mitte. press = gedrückte Taste."""
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    if glow > 0.01:
        g = cairo.RadialGradient(0, 0, 40, 0, 0, 420)
        col = (1, 0.85, 0.3) if gold else (1, 0.3, 0.3)
        g.add_color_stop_rgba(0, *col, 0.6 * glow); g.add_color_stop_rgba(1, *col, 0)
        c.new_path(); c.arc(0, 0, 420, 0, 2 * math.pi); c.set_source(g); c.fill()
    rrect(c, -105, -230, 210, 460, 60); fill_out(c, GOLDR if gold else REM, 9)
    rrect(c, -85, -210, 170, 420, 48); c.set_source_rgba(1, 1, 1, 0.08); c.fill()
    # großer roter Knopf
    bs = 1.0 + 0.12 * bigred * math.sin(t * 10)
    c.new_path(); c.arc(0, -135, 58 * bs, 0, 2 * math.pi); fill_out(c, RED, 7)
    c.new_path(); c.arc(-18, -152, 16, 0, 2 * math.pi); c.set_source_rgba(1, 1, 1, 0.6); c.fill()
    # 4 Tasten
    pos = [(-48, -20), (48, -20), (-48, 80), (48, 80)]
    for kind, (bx, by) in zip(BTN, pos):
        on = press == kind
        c.new_path(); c.arc(bx, by + (5 if on else 0), 38, 0, 2 * math.pi)
        fill_out(c, YEL if on else (rgb("C99A28") if gold else REM2), 6)
        icon(c, kind, bx, by + (5 if on else 0), 26, OUT if on else WHITE)
    # Batterie-Anzeige
    battery(c, 0, 175, 0.42, bat, t, blink=bat < 0.1)
    if dust > 0.01:
        rrect(c, -105, -230, 210, 460, 60); c.set_source_rgba(0.55, 0.5, 0.45, 0.75 * dust); c.fill()
        r = random.Random(3)
        for k in range(14):
            c.new_path(); c.arc(r.uniform(-90, 90), r.uniform(-210, 210), r.uniform(6, 14), 0, 2 * math.pi); c.set_source_rgba(0.7, 0.66, 0.6, dust); c.fill()
    c.restore()


def osd(c, kind, k, t, label_=None, col=WHITE, x=540, y=900):
    """TV-Einblendung im Bildschirm-Raum."""
    if k <= 0.01:
        return
    a = clamp(k)
    c.save(); c.translate(x, y); sc = eback(clamp(k * 1.3)); c.scale(sc, sc)
    rrect(c, -170, -150, 340, 300, 50); c.set_source_rgba(0, 0, 0, 0.45 * a); c.fill()
    icon(c, kind, 0, -10, 105, col, 0.9 * a)
    c.restore()
    if label_:
        text_out(c, label_, x, y + 210, 70 * sc, col, a, sw=12)


def tv_frame(c, t, a=1.0, rec=False):
    """leichte Bildschirm-Kanten + REC-Punkt oben links (Screen-Raum)."""
    if a <= 0.01:
        return
    c.set_source_rgba(1, 1, 1, 0.35 * a); c.set_line_width(8)
    for (x0, y0, dx, dy) in ((60, 220, 1, 1), (1020, 220, -1, 1), (60, 1860, 1, -1), (1020, 1860, -1, -1)):
        c.new_path(); c.move_to(x0, y0 + dy * 80); c.line_to(x0, y0); c.line_to(x0 + dx * 80, y0); c.stroke()


def scanlines(c, a=0.15):
    for y in range(0, H, 8):
        c.rectangle(0, y, W, 3)
    c.set_source_rgba(0, 0, 0, a); c.fill()


def box(c, x, y, s, lid=0.0):
    c.save(); c.translate(x, y); c.scale(s, s)
    rrect(c, -220, -200, 440, 200, 10); fill_out(c, rgb("C69C6D"), 8)
    line(c, [(-220, -120), (220, -120)], 5, OUT, 0.5)
    c.save(); c.translate(-220, -200); c.rotate(-1.2 * lid)
    rrect(c, 0, -40, 460, 46, 8); fill_out(c, rgb("B08655"), 8)
    c.restore()
    c.restore()


def cobweb(c, x, y, s):
    c.save(); c.translate(x, y); c.scale(s, s)
    for k in range(6):
        an = k / 5 * math.pi / 2
        line(c, [(0, 0), (math.cos(an) * 220, math.sin(an) * 220)], 3, WHITE, 0.6)
    for r in (60, 120, 180):
        pts = [(math.cos(k / 10 * math.pi / 2) * r, math.sin(k / 10 * math.pi / 2) * r) for k in range(11)]
        line(c, pts, 3, WHITE, 0.6)
    c.restore()


def drum(c, x, y, s, t, hit=0.0):
    c.save(); c.translate(x, y); c.scale(s, s)
    rrect(c, -110, -60, 220, 120, 20); fill_out(c, RED, 7)
    for k in range(5):
        line(c, [(-100 + k * 50, -55), (-75 + k * 50, 55)], 5, YEL)
    c.new_path(); c.save(); c.translate(0, -60); c.scale(110, 26); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); fill_out(c, rgb("FFF3E0"), 6)
    c.restore()


def stroller(c, x, y, s, t, baby=True, rock=0.0):
    c.save(); c.translate(x, y); c.rotate(0.05 * math.sin(t * 3) * rock); c.scale(s, s)
    for wx in (-120, 120):
        c.new_path(); c.arc(wx, -50, 50, 0, 2 * math.pi); fill_out(c, rgb("444A5A"), 7)
        c.new_path(); c.arc(wx, -50, 14, 0, 2 * math.pi); c.set_source_rgb(*WHITE); c.fill()
    c.new_path(); c.move_to(-200, -260); c.curve_to(-200, -90, 200, -90, 200, -260); c.close_path(); fill_out(c, SIS, 8)
    line(c, [(200, -250), (300, -400)], 12, OUT)
    line(c, [(280, -400), (330, -400)], 18, OUT)
    if baby:
        c.new_path(); c.arc(-60, -270, 70, 0, 2 * math.pi); fill_out(c, SKIN, 7)
        for ex in (-85, -35):
            c.new_path(); c.arc(ex, -275, 14, 0.2, math.pi - 0.2); c.set_source_rgb(*OUT); c.set_line_width(6); c.stroke()
        c.new_path(); c.arc(-60, -235, 14, 0, 2 * math.pi); fill_out(c, rgb("FFB3C7"), 4)
        c.save(); c.translate(-25, -335); c.rotate(0.5)
        for sg in (-1, 1):
            c.new_path(); c.move_to(0, 0); c.line_to(sg * 26, -16); c.line_to(sg * 26, 16); c.close_path(); fill_out(c, PINK, 4)
        c.restore()
    # Verdeck
    c.new_path(); c.move_to(-200, -260); c.curve_to(-210, -420, 30, -440, 60, -260); c.close_path(); fill_out(c, lerp_c(SIS, OUT, 0.25), 8)
    c.restore()


def suitcase(c, x, y, s, rot=0.0):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    rrect(c, -130, -200, 260, 200, 22); fill_out(c, rgb("2EC4B6"), 8)
    rrect(c, -45, -240, 90, 50, 16); c.set_source_rgb(*OUT); c.set_line_width(10); c.stroke()
    for k in (-1, 1):
        line(c, [(k * 70, -200), (k * 70, 0)], 6, OUT, 0.5)
    star(c, 0, -100, 30, 0.3, YEL)
    c.restore()


def calendar_page(c, x, y, s, rot, txt, a=1.0):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    rrect(c, -90, -110, 180, 220, 12); c.set_source_rgba(1, 1, 1, a); c.fill_preserve(); c.set_source_rgba(*OUT, a); c.set_line_width(6); c.stroke()
    rrect(c, -90, -110, 180, 60, 12); c.set_source_rgba(*RED, a); c.fill()
    text_out(c, txt, 0, 45, 80, OUT, a, sw=0)
    c.restore()


def flying_pages(c, t, a=1.0, n=12, seed=5, rev=False, speed=1.0):
    r = random.Random(seed)
    for k in range(n):
        ph = (t * 0.55 * speed + r.uniform(0, 1)) % 1
        if rev:
            ph = 1 - ph
        x = lerp(r.uniform(100, 980), r.uniform(-200, 1280), ph)
        y = lerp(r.uniform(300, 900), r.uniform(-300, 1800), ph)
        calendar_page(c, x, y, lerp(0.3, 0.9, ph), r.uniform(-1, 1) + ph * 4 * (1 if not rev else -1), str(r.randint(1, 31)), a * math.sin(ph * math.pi))


def armchair(c, x, s=1.0):
    c.save(); c.translate(x, FLOOR); c.scale(s, s)
    rrect(c, -230, -520, 460, 380, 70); fill_out(c, rgb("8B3A52"), 8)
    rrect(c, -250, -260, 500, 200, 40); fill_out(c, rgb("A8465F"), 8)
    for sx in (-260, 260):
        rrect(c, sx - 55, -340, 110, 300, 45); fill_out(c, rgb("8B3A52"), 8)
    for lx in (-180, 180):
        rrect(c, lx - 15, -60, 30, 60, 6); fill_out(c, WOOD2, 5)
    c.restore()


def tv(c, x, y, s, t, on=1.0, kind=0):
    c.save(); c.translate(x, y); c.scale(s, s)
    rrect(c, -230, -150, 460, 300, 20); fill_out(c, REM, 9)
    c.rectangle(-200, -125, 400, 250)
    if on > 0.01:
        c.set_source_rgb(*lerp_c(rgb("20243A"), rgb("6FD3FF"), on * (0.8 + 0.2 * math.sin(t * 9)))); c.fill()
        if kind == 0:
            for k in range(3):
                star(c, -100 + k * 100, -20 + 30 * math.sin(t * 4 + k), 30, t * 3 + k, [YEL, PINK, GREEN][k])
    else:
        c.set_source_rgb(*rgb("20243A")); c.fill()
    line(c, [(-80, 150), (-120, 230)], 10); line(c, [(80, 150), (120, 230)], 10)
    c.restore()


def sneeze_drops(c, x, y, k, frozen=True, t=0.0):
    r = random.Random(17)
    for j in range(16):
        an = r.uniform(-0.6, 0.6); d = r.uniform(60, 320) * k
        px = x + math.cos(an) * d; py = y + math.sin(an) * d + (0 if frozen else 0)
        c.new_path(); c.arc(px, py, r.uniform(6, 14), 0, 2 * math.pi); c.set_source_rgba(0.7, 0.88, 1.0, 0.9); c.fill_preserve()
        c.set_source_rgba(*OUT, 0.6); c.set_line_width(3); c.stroke()


def speed_lines(c, t, a=1.0, cx=540, cy=960, seed=2):
    if a <= 0.01:
        return
    r = random.Random(seed)
    for k in range(26):
        an = r.uniform(0, 2 * math.pi); ph = (t * 2.2 + r.uniform(0, 1)) % 1
        r0 = 300 + ph * 900
        line(c, [(cx + math.cos(an) * r0, cy + math.sin(an) * r0), (cx + math.cos(an) * (r0 + 220), cy + math.sin(an) * (r0 + 220))], 8, WHITE, 0.55 * a * (1 - ph))


def tunnel(c, t, rev=True, a=1.0):
    c.rectangle(-900, -900, W + 1800, H + 1800); c.set_source_rgb(*rgb("1B1240")); c.fill()
    for k in range(12):
        ph = ((t * 0.9) * (-1 if rev else 1) + k / 12) % 1
        r = 80 + ph * ph * 1500
        c.new_path(); c.arc(540, 900, r, 0, 2 * math.pi)
        c.set_source_rgba(*[rgb("6FD3FF"), rgb("B07CFF"), rgb("FF8FB1")][k % 3], 0.55 * a * (1 - ph * 0.6)); c.set_line_width(14 + 30 * ph); c.stroke()


def kiosk(c, x, t, glow=1.0):
    c.save(); c.translate(x, FLOOR - 40)
    rrect(c, -260, -620, 520, 620, 10); fill_out(c, rgb("F4E1C1"), 8)
    c.new_path(); c.move_to(-300, -620)
    for k in range(6):
        c.line_to(-300 + k * 120 + 60, -540); c.line_to(-300 + (k + 1) * 120, -620)
    c.line_to(300, -680); c.line_to(-300, -680); c.close_path(); fill_out(c, RED, 7)
    for k in range(6):
        c.new_path(); c.move_to(-300 + k * 120 + 20, -620); c.line_to(-300 + k * 120 + 60, -560); c.line_to(-300 + k * 120 + 100, -620); c.close_path(); c.set_source_rgb(*WHITE); c.fill()
    rrect(c, -220, -800, 440, 110, 20); fill_out(c, YEL, 7)
    text_out(c, "KIOSK", 0, -722, 76, RED, sw=8)
    rrect(c, -200, -480, 400, 280, 12); fill_out(c, rgb("FFF4B0") if glow > 0.5 else rgb("BFD7FF"), 7)
    for k in range(4):
        rrect(c, -170 + k * 90, -420, 60, 120, 10); fill_out(c, [GREEN, YEL, BLUE, RED][k], 5)
        rrect(c, -150 + k * 90, -440, 20, 24, 4); fill_out(c, GREY, 3)
    c.restore()


# ------------------------------------------------------------------ captions
CAPTIONS_RAW = [
    "Was wäre, wenn du eine *Fernbedienung* für deine *Familie* findest?",
    "Auf dem *Dachboden* – mit einem *riesigen* *roten* *Knopf!*",
    "*PAUSE!* Papa *erstarrt* mitten im *Niesen!*",
    "Mama *meckert?* Zack – *STUMM!*",
    "Schwester *nervt?* *Zurückspulen* – ins *Baby-Alter!*",
    "Bob ist *König:* *Pizza* + *Fernsehen* bis *Mitternacht!*",
    "Er *stolpert* über die *Katze…* *VORSPULEN!*",
    "Papa wird *grau,* Mama bekommt *Falten!*",
    "Die Schwester *wächst* – und *zieht* *aus!*",
    "*STOPP!* Aber die *Batterien* sind *LEER!*",
    "Bob *rennt* durch den *Sturm* – im *Zeitraffer!*",
    "*„Wo* *warst* du all die *Jahre?“*",
    "*Neue* *Batterien* – *ZURÜCK!*",
    "Alles *rückwärts* – bis zum *Abendessen* von *heute!*",
    "Mama *meckert* – und Bob *umarmt* sie *ganz* *fest.*",
    "Papa zieht eine *ZWEITE* *Fernbedienung* raus…",
    "Darum sind *Wochenenden* *so* *schnell* *vorbei?!*",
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


def holdR(p):
    """Fernbedienung in Bobs rechter Hand."""
    return hand_pos(p, 1)


# ------------------------------------------------------------------ scenes
def S0(t, u, d):
    """Hook: Bob streckt die Fernbedienung in die Kamera, Familie auf dem Sofa erstarrt."""
    w, ui = [], []
    hit = F(0, 0.5)
    w.append(lambda c: living_room(c, t, sofa_x=540))
    frz = u > hit
    pp = papa(x=330, y=FLOOR - 170, s=0.42, sit=1.0, look=(0.3, 0), mouth="grin" if not frz else "o", ma=1.0, arm_l=-0.4, arm_r=0.4 + (0 if frz else 0.3 * math.sin(t * 6)))
    pm = mama(x=560, y=FLOOR - 170, s=0.42, sit=1.0, look=(-0.3, 0), mouth="smile" if not frz else "o", ma=0.8, arm_l=-0.4, arm_r=0.4)
    ps = sis(x=760, y=FLOOR - 160 - (0 if frz else abs(math.sin(t * 8)) * 60), s=0.3, look=(-0.5, 0), mouth="grin", ma=1.2, arm_l=-2.4, arm_r=2.4)
    w += [PA(pp), MA(pm), X(ps)]
    pb = bob(x=540, y=FLOOR + 420, s=0.62, look=(0, -0.2), mouth="grin", ma=1.3, es=1.1, arm_l=-0.3, arm_r=2.6, brow=0.4)
    w.append(X(pb))
    rx, ry = holdR(pb)
    zk = eo(prog(u, 0, hit))
    ui.append(lambda c: remote(c, lerp(rx, 700, zk), lerp(ry - 60, 1050, zk), lerp(0.45, 1.05, zk), lerp(-0.4, -0.15, zk), t, glow=0.6 + 0.4 * math.sin(t * 6), press="pause" if frz else None, bigred=1.0))
    post = [lambda c: flash(c, t, ST[0] + hit, 0.2), lambda c: tv_frame(c, t, 1.0)]
    if frz:
        post.append(lambda c: osd(c, "pause", prog(u, hit, hit + 0.3), t, None, WHITE, 300, 760))
        SCR.append(lambda c: wobble_text(c, "KLICK!", 320, 1000, 110 * pop_in(u, hit), YEL, t, sw=14))
    label(u, t, hit, "WAS WÄRE, WENN…", "FAMILIEN-FERNBEDIENUNG!", RED, b_size=82)
    return dict(world=w, ui=ui, post=post, cam=dict(z=lerp(0.78, 0.9, eio(prog(u, 0, d))), fx=540, fy=lerp(1150, 1100, eio(prog(u, 0, d)))))


def S1(t, u, d):
    """Dachboden: Bob hebt staubige Kiste, Fernbedienung leuchtet."""
    w, ui = [], []
    lid = F(1, 0.35); reveal = F(1, 0.72)
    w.append(lambda c: attic(c, t, night=0.55, lamp=1.0))
    w.append(lambda c: cobweb(c, -40, 120, 1.2))
    w.append(lambda c: box(c, 680, FLOOR + 200, 0.9, eo(prog(u, lid, lid + 0.5))))
    pb = bob(x=330, y=FLOOR + 240, s=0.55, look=(1, 0.4) if u < reveal else (1, -0.3), mouth="o" if u > reveal else "line", ma=1.0 + 0.5 * (u > reveal),
             es=1.0 + 0.5 * (u > reveal), arm_l=-0.3, arm_r=lerp(0.4, 1.6, eo(prog(u, lid - 0.3, lid))), brow_up=20 * (u > reveal))
    if u < lid - 0.3:
        walk(pb, t, 9, 0.25); pb["x"] = lerp(100, 330, eo(prog(u, 0, lid - 0.3)))
    w.append(X(pb))
    ui.append(lambda c: puff(c, t, ST[1] + lid, 680, FLOOR + 40, 14, (0.85, 0.8, 0.72), 1.2, 260))
    if u > lid:
        q = eo(prog(u, lid + 0.2, reveal))
        ui.append(lambda c: remote(c, 680, lerp(FLOOR + 60, FLOOR - 300, q), lerp(0.4, 0.75, q), 0.1 * math.sin(t * 2), t,
                                   glow=prog(u, reveal - 0.3, reveal + 0.3), dust=1 - prog(u, reveal - 0.4, reveal + 0.2), bigred=prog(u, reveal, reveal + 0.3)))
        if u > reveal:
            ui.append(lambda c: [sparkle(c, 680 + 260 * math.cos(t * 3 + k * 2.1), FLOOR - 300 + 260 * math.sin(t * 3 + k * 2.1), 30, 1.0) for k in range(3)])
            SCR.append(lambda c: wobble_text(c, "WOOOW!", 300, 760, 110 * pop_in(u, reveal), YEL, t, sw=14))
    label(u, t, reveal, "AUF DEM DACHBODEN…", "DER ROTE KNOPF!", RED)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.85, 1.0, eio(prog(u, 0, d))), fx=lerp(480, 620, eio(prog(u, 0, d))), fy=lerp(1150, 1200, eio(prog(u, 0, d)))))


def S2(t, u, d):
    """PAUSE: Papa erstarrt mitten im Niesen."""
    w, ui = [], []
    pz = F(2, 0.3); poke = F(2, 0.75)
    w.append(lambda c: living_room(c, t, sofa_x=None))
    w.append(lambda c: tv(c, 880, FLOOR - 200, 0.6, t, 1.0))
    frz = u > pz
    tilt = 0.0 if frz else -0.12 * eo(prog(u, 0, pz))
    pp = papa(x=470, y=FLOOR + 260, s=0.6, look=(0, -0.6), mouth="o", ma=1.4 if u > pz - 0.2 else 0.9, es=0.4 if u > pz - 0.25 else 1.0,
              head_rot=-0.15 if u > pz - 0.25 else tilt, arm_l=-0.8, arm_r=0.8, brow=0.0)
    if not frz:
        pp["blink"] = 0.3
    w.append(PA(pp))
    hx, hy = head_pos(pp)
    if u > pz - 0.25:
        ui.append(lambda c: sneeze_drops(c, hx + 80, hy + 60, 1.0))
    pb = bob(x=900, y=FLOOR + 300, s=0.45, mirror=True, look=(-1, 0), mouth="grin", ma=1.4, happy=u > pz + 0.3, arm_l=-0.3,
             arm_r=2.0 if u < poke else 1.3 + 0.2 * math.sin(t * 20), rot=0.05 * math.sin(t * 18) * (u > pz + 0.3))
    w.append(X(pb))
    rx, ry = holdR(pb)
    if u < poke:
        w.append(lambda c: remote(c, rx, ry - 50, 0.28, 0.3, t, press="pause" if frz else None))
    post = [lambda c: tv_frame(c, t, 1.0)]
    if frz:
        post.append(lambda c: osd(c, "pause", prog(u, pz, pz + 0.25), t, "PAUSE", WHITE, 300, 680))
        post.append(lambda c: scanlines(c, 0.08))
        SCR.append(lambda c: wobble_text(c, "HAAA…", 330, 1100, 100 * pop_in(u, pz - 0.2), WHITE, t, sw=12))
    if u > pz + 0.3:
        SCR.append(lambda c: wobble_text(c, "HAHAHA!", 820, 1180, 90 * pop_in(u, pz + 0.3), YEL, t, sw=12))
    if u > poke:
        SCR.append(lambda c: wobble_text(c, "STUPS!", 790, 880, 90 * pop_in(u, poke), PINK, t, sw=12))
    label(u, t, pz, "BOB DRÜCKT…", "PAUSE!", WHITE, b_size=130)
    return dict(world=w, ui=ui, post=post, cam=dict(z=lerp(0.85, 0.95, eio(prog(u, 0, d))), fx=620, fy=lerp(1150, 1120, eio(prog(u, 0, d)))))


def S3(t, u, d):
    """Mama meckert im Chaos-Zimmer – STUMM."""
    w, ui = [], []
    mute = F(3, 0.62)
    w.append(lambda c: bob_room(c, t))
    r = random.Random(4)
    mess = [(r.uniform(80, 1000), r.uniform(FLOOR + 80, FLOOR + 380), r.uniform(-1, 1), k) for k in range(9)]

    def draw_mess(c):
        for mx, my, rot, k in mess:
            c.save(); c.translate(mx, my); c.rotate(rot)
            if k % 3 == 0:
                rrect(c, -60, -40, 120, 80, 14); fill_out(c, [BLUE, GREEN, YEL][k % 3 + (k // 3) % 2], 6)
            elif k % 3 == 1:
                c.new_path(); c.arc(0, 0, 34, 0, 2 * math.pi); fill_out(c, RED, 6)
            else:
                rrect(c, -70, -20, 140, 40, 10); fill_out(c, rgb("FFF3E0"), 5)
            c.restore()
    w.append(draw_mess)
    talk = u < mute
    pm = mama(x=330, y=FLOOR + 260, s=0.58, look=(1, 0), mouth="o" if math.sin(t * 16) > 0 else "frown", ma=1.2, brow=-0.7,
              arm_l=-0.3, arm_r=1.6 + 0.4 * math.sin(t * 10) if talk else 1.6, rage=0.6)
    w.append(MA(pm))
    pb = bob(x=860, y=FLOOR + 300, s=0.45, mirror=True, look=(-1, 0), mouth="frown" if talk else "grin", ma=1.2, arm_l=-0.3,
             arm_r=1.9, happy=u > mute + 0.4)
    w.append(X(pb))
    rx, ry = holdR(pb)
    w.append(lambda c: remote(c, rx, ry - 50, 0.26, 0.3, t, press="mute" if not talk else None))
    hx, hy = head_pos(pm)
    if talk:
        SCR.append(lambda c: say(c, 470, 760, ["Dein ZIMMER!!", "@#%&!!"], pop_in(u, 0.15), tail=(-0.4, 1), size=60, col=rgb("FFD6D6")))
    else:
        q = prog(u, mute, mute + 0.3)
        SCR.append(lambda c: say(c, 470, 760, ["  …  "], 1.0, tail=(-0.4, 1), size=60, col=rgb("E8E8E8"), a=1 - 0.4 * q))
        SCR.append(lambda c: osd(c, "mute", q, t, "STUMM", WHITE, 540, 1030))
        SCR.append(lambda c: wobble_text(c, "ZACK!", 830, 900, 110 * pop_in(u, mute), YEL, t, sw=14))
    label(u, t, mute, "MAMA MECKERT?", "STUMM!", WHITE, b_size=130)
    return dict(world=w, ui=ui, post=[lambda c: tv_frame(c, t, 1.0)],
                cam=dict(z=lerp(0.85, 0.92, eio(prog(u, 0, d))), fx=600, fy=1150, rot=0.015 * math.sin(t * 30) * (u < mute)))


def S4(t, u, d):
    """Schwester trommelt -> zurückspulen in den Kinderwagen."""
    w, ui = [], []
    rew = F(4, 0.32); baby = F(4, 0.75)
    w.append(lambda c: living_room(c, t, sofa_x=None))
    if u < rew:
        hop = abs(math.sin(t * 8)) * 80
        ps = sis(x=420, y=FLOOR + 260 - hop, s=0.42, look=(1, 0), mouth="grin", ma=1.4, arm_l=-1.6 + 0.6 * math.sin(t * 16), arm_r=1.6 - 0.6 * math.sin(t * 16))
        w.append(X(ps))
        w.append(lambda c: drum(c, 420, FLOOR + 140 - hop, 0.55, t))
        SCR.append(lambda c: wobble_text(c, "BUMM! BUMM!", 400, 860, 90 * pop_in(u, 0.1), RED, t, sw=12))
    elif u < baby:
        q = prog(u, rew, baby)
        sc = lerp(0.42, 0.12, ei(q))
        ps = sis(x=420, y=FLOOR + 260, s=sc, look=(1, 0), mouth="o", ma=1.0, rot=-q * 12, center=True)
        ps["y"] = FLOOR + 100
        w.append(X(ps))
        ui.append(lambda c: [icon(c, "rew", 420 + 200 * math.cos(-t * 6 + k * 2.1), FLOOR + 100 + 200 * math.sin(-t * 6 + k * 2.1), 40, WHITE, 0.8) for k in range(3)])
    else:
        w.append(lambda c: stroller(c, 420, FLOOR + 330, 0.8, t, True, 1.0))
        ui.append(lambda c: [text_out(c, "z", 420 + 80 + k * 50, FLOOR - 60 - ((t * 0.8 + k / 3) % 1) * 200, 50 + k * 14, WHITE, 1 - ((t * 0.8 + k / 3) % 1), sw=8) for k in range(3)])
        ui.append(lambda c: puff(c, t, ST[4] + baby, 420, FLOOR + 100, 12, WHITE, 0.8, 220))
    pb = bob(x=880, y=FLOOR + 300, s=0.45, mirror=True, look=(-1, 0), mouth="grin" if u > baby else "frown", ma=1.2, arm_l=-0.3, arm_r=1.9, happy=u > baby + 0.3)
    w.append(X(pb))
    rx, ry = holdR(pb)
    w.append(lambda c: remote(c, rx, ry - 50, 0.26, 0.3, t, press="rew" if rew < u < baby else None))
    post = [lambda c: tv_frame(c, t, 1.0)]
    if rew < u < baby + 0.4:
        post.append(lambda c: osd(c, "rew", 1.0 - prog(u, baby, baby + 0.4), t, "<< ZURÜCK", WHITE, 540, 760))
        post.append(lambda c: scanlines(c, 0.1))
    label(u, t, baby, "SCHWESTER NERVT?", "ZZZ… BABY!", rgb("D9C2FF"))
    return dict(world=w, ui=ui, post=post, cam=dict(z=0.88, fx=620, fy=1150))


def S5(t, u, d):
    """König Bob: Krone, Pizza, Fernsehen bis Mitternacht."""
    w, ui = [], []
    piz = F(5, 0.38); mid = F(5, 0.72)
    nt = prog(u, mid - 0.4, mid + 0.4)
    w.append(lambda c: living_room(c, t, night=nt, sofa_x=480))
    w.append(lambda c: tv(c, 900, FLOOR - 120, 0.55, t, 1.0))
    w.append(lambda c: wall_clock(c, 200, 520, t, hour=lerp(8.0, 11.99, eo(prog(u, piz, mid))), swing=0.6, s=0.55))
    pb = bob(x=480, y=FLOOR - 150, s=0.5, sit=1.0, look=(1, 0), mouth="grin", ma=1.4, happy=True, arm_l=-2.2 if u < piz else 0.6, arm_r=1.4)
    pb["y"] -= abs(math.sin(t * 6)) * 20
    w.append(X(pb))
    hx, hy = head_pos(pb)
    w.append(lambda c: crown(c, hx, hy - 150 * 0.5 - 10, 1.1))
    if u > piz:
        q = eback(prog(u, piz, piz + 0.4))
        ui.append(lambda c: pizza(c, 470, FLOOR - 70, 0.9 * q, 0.0, t, 0.0))
        SCR.append(lambda c: wobble_text(c, "PIZZA!", 300, 1180, 100 * pop_in(u, piz), rgb("FF9F1C"), t, sw=12))
    ui.append(lambda c: confetti(c, t, ST[5] + 0.2, 40))
    if u > mid:
        SCR.append(lambda c: wobble_text(c, "00:00", 780, 760, 110 * pop_in(u, mid), YEL, t, sw=14))
    label(u, t, mid, "KÖNIG BOB!", "KEINE REGELN!", GOLD)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.8, 0.9, eio(prog(u, 0, d))), fx=560, fy=1050))


def S6(t, u, d):
    """Stolpert über die Katze, Fernbedienung fliegt, landet auf VORSPULEN."""
    w, ui = [], []
    trip = F(6, 0.3); land = F(6, 0.78)
    off = u * 200
    w.append(lambda c: living_room(c, t, sofa_x=None))
    w.append(lambda c: cat(c, 560, FLOOR + 330, 0.55, t, look=(-1, 0) if u < trip else (0, -1), happy=False))
    if u < trip:
        pb = bob(x=lerp(150, 430, prog(u, 0, trip)), y=FLOOR + 300, s=0.48, look=(1, 0), mouth="grin", ma=1.0, arm_l=-0.3, arm_r=1.2)
        walk(pb, t, 12, 0.35)
    else:
        q = eo(prog(u, trip, trip + 0.5))
        pb = bob(x=lerp(430, 700, q), y=FLOOR + 300 + 40 * q, s=0.48, look=(0, 1), mouth="o", ma=1.4, es=1.5, arm_l=-2.5, arm_r=2.5,
                 rot=lerp(0, 1.35, q), brow_up=20)
    w.append(X(pb))
    if u < trip:
        rx, ry = holdR(pb)
        w.append(lambda c: remote(c, rx, ry - 40, 0.25, 0.3, t))
    else:
        q = prog(u, trip, land)
        rx = lerp(560, 760, q); ry = lerp(FLOOR - 100, FLOOR + 330, q) - math.sin(q * math.pi) * 600
        ui.append(lambda c: remote(c, rx, ry, 0.38, q * 8 if u < land else 1.57, t, press="ffw" if u > land else None, glow=0.8 * (u > land)))
        SCR.append(lambda c: wobble_text(c, "MIAU!!", 420, 900, 110 * pop_in(u, trip), rgb("FF9F1C"), t, sw=14))
    post = []
    if u > land:
        SCR.append(lambda c: wobble_text(c, "KLICK!", 800, 1080, 100 * pop_in(u, land), YEL, t, sw=12))
        post.append(lambda c: osd(c, "ffw", prog(u, land, land + 0.25), t, "VORSPULEN", YEL, 540, 760))
    label(u, t, land, "DOCH DANN…", "VORSPULEN!", YEL)
    return dict(world=w, ui=ui, post=post + [lambda c: flash(c, t, ST[6] + land, 0.2)],
                cam=dict(z=lerp(0.85, 0.95, eio(prog(u, 0, d))), fx=lerp(480, 620, eio(prog(u, 0, d))), fy=1150))


def S7(t, u, d):
    """Zeitraffer: Papa grau, Mama Falten, Uhr rast, Fenster Tag/Nacht."""
    w, ui = [], []
    age = eio(prog(u, 0.3, d - 0.2))
    nt = 0.5 + 0.5 * math.sin(t * 9)
    w.append(lambda c: living_room(c, t, night=nt, sofa_x=540))
    w.append(lambda c: wall_clock(c, 200, 520, t * 30, hour=(t * 7) % 12, swing=3.0, s=0.55))
    pp = papa(x=360, y=FLOOR - 170, s=0.48, sit=1.0, look=(0.3, -0.2), mouth="o", ma=1.0, es=1.3, arm_l=-0.4 + 0.3 * math.sin(t * 25), arm_r=0.4)
    pm = mama(x=700, y=FLOOR - 170, s=0.46, sit=1.0, look=(-0.3, -0.2), mouth="o", ma=1.0, es=1.3, arm_l=-0.4, arm_r=0.4 + 0.3 * math.sin(t * 23))
    w += [PA(pp, age, glasses=prog(u, d * 0.6, d * 0.75)), MA(pm, age)]
    ui.append(lambda c: flying_pages(c, t, 1.0, 12))
    ui.append(lambda c: speed_lines(c, t, 0.7))
    SCR.append(lambda c: osd(c, "ffw", 1.0, t, ">> x1000", YEL, 880, 620))
    if age > 0.3:
        SCR.append(lambda c: wobble_text(c, "GRAU!", 300, 1200, 100 * pop_in(u, 0.3 + (d - 0.5) * 0.35), GREYH, t, sw=12))
    if age > 0.6:
        SCR.append(lambda c: wobble_text(c, "FALTEN!", 760, 1260, 100 * pop_in(u, 0.3 + (d - 0.5) * 0.65), PINK, t, sw=12))
    label(u, t, d * 0.3, "ALLES RAST!", "JAHRE IN SEKUNDEN!", YEL, b_size=96)
    return dict(world=w, ui=ui, post=[lambda c: scanlines(c, 0.08)],
                cam=dict(z=0.88 + 0.02 * math.sin(t * 30), fx=540, fy=1080, rot=0.01 * math.sin(t * 40)))


def S8(t, u, d):
    """Schwester wächst, packt Koffer, winkt an der Tür."""
    w, ui = [], []
    grow = F(8, 0.3); bye = F(8, 0.7)
    w.append(lambda c: bob_room(c, t, night=0.5 + 0.5 * math.sin(t * 9)))
    # Tür rechts
    def door(c):
        rrect(c, 760, FLOOR - 640, 300, 640, 14); fill_out(c, rgb("FFF4D6"), 8)
        op = eo(prog(u, bye - 0.6, bye))
        c.save(); c.translate(760, FLOOR - 640); c.scale(1 - 0.75 * op, 1)
        rrect(c, 0, 0, 300, 640, 14); fill_out(c, WOOD, 8)
        c.new_path(); c.arc(250, 330, 16, 0, 2 * math.pi); fill_out(c, GOLD, 4)
        c.restore()
    w.append(door)
    sc = lerp(0.18, 0.5, eio(prog(u, 0, grow + 0.6)))
    walking = u > bye - 0.6
    sx = lerp(520, 880, eo(prog(u, bye - 0.6, bye))) if walking else 520
    ps = sis(x=sx, y=FLOOR + 150, s=sc, look=(-1, 0) if u > bye else (0, 0), mouth="smile", ma=1.0, arm_l=-0.3, arm_r=2.6 + 0.3 * math.sin(t * 10) if u > bye else 0.6)
    if walking and u < bye:
        walk(ps, t, 10, 0.3)
    w.append(X(ps))
    if u > grow:
        hx_, hy_ = hand_pos(ps, -1)
        w.append(lambda c: suitcase(c, hx_ - 30, hy_ + 130, 0.55 * eback(prog(u, grow, grow + 0.3))))
    pb = bob(x=230, y=FLOOR + 320, s=0.44, look=(1, 0), mouth="o" if u < bye else "cry", ma=1.2, es=1.3, arm_l=-0.3, arm_r=2.0, tears=prog(u, bye, bye + 0.4), tt=t)
    w.append(X(pb))
    rx, ry = holdR(pb)
    w.append(lambda c: remote(c, rx, ry - 50, 0.26, -0.3, t, press="ffw"))
    ui.append(lambda c: flying_pages(c, t, 0.8, 8, seed=9))
    if u > grow:
        SCR.append(lambda c: wobble_text(c, "WÄCHST!", 500, 760, 100 * pop_in(u, grow), rgb("D9C2FF"), t, sw=12) if u < bye else None)
    if u > bye:
        SCR.append(lambda c: say(c, 700, 780, ["Tschüss,", "Bob!"], pop_in(u, bye), tail=(0.3, 1), size=62, col=rgb("EBDDFF")))
    label(u, t, bye, "DIE SCHWESTER WÄCHST…", "UND ZIEHT AUS!", rgb("D9C2FF"), a_size=82)
    return dict(world=w, ui=ui, post=[lambda c: osd(c, "ffw", 1.0, t, None, YEL, 920, 600), lambda c: vignette(c, (0.05, 0.0, 0.15), 0.3 * prog(u, bye, d))],
                cam=dict(z=lerp(0.85, 0.92, eio(prog(u, 0, d))), fx=540, fy=1120))


def S9(t, u, d):
    """Bob hämmert auf STOPP – Batterie leer."""
    w, ui = [], []
    empty = F(9, 0.55)
    w.append(lambda c: (c.rectangle(-900, -900, W + 1800, H + 1800), c.set_source_rgb(*lerp_c(rgb("3B2A5A"), rgb("5A1E2E"), prog(u, empty, empty + 0.4))), c.fill()))
    ui.append(lambda c: speed_lines(c, t, 0.5))
    hit = (math.sin(t * 22) > 0) and u < empty + 0.6
    ui.append(lambda c: remote(c, 660, 1000 + (20 if hit else 0), 1.2, 0.0, t, press="pause" if hit else None, bat=0.0 if u > empty else 0.25, glow=0.0))
    pb = bob(x=230, y=FLOOR + 330, s=0.5, look=(1, -0.6), mouth="o" if u < empty else "cry", ma=1.3, es=1.3, brow=0.8 if u < empty else -0.6,
             arm_l=-2.2 + (0.5 if hit else 0), arm_r=2.2 - (0.5 if hit else 0), tears=prog(u, empty, empty + 0.4), tt=t)
    ui.append(X(pb))
    if hit:
        SCR.append(lambda c: wobble_text(c, "STOPP!", 280 + 520 * (int(t * 11) % 2), 700, 100, WHITE, t, sw=14))
    if u > empty:
        SCR.append(lambda c: battery(c, 760, 1480, 1.2, 0.0, t, blink=True))
        SCR.append(lambda c: wobble_text(c, "LEER!", 780, 1350, 130 * pop_in(u, empty), RED, t, sw=16))
    label(u, t, empty, "STOPP! STOPP!", "BATTERIEN LEER!", RED)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.2, 0, 0), 0.5 * prog(u, empty, empty + 0.5))],
                cam=dict(z=0.9, fx=540, fy=1000, rot=0.02 * math.sin(t * 40) * hit))


def S10(t, u, d):
    """Sturm-Sprint zum Kiosk im Zeitraffer."""
    w, ui = [], []
    arr = F(10, 0.62)
    off = u * 1400
    nt = 0.5 + 0.5 * math.sin(t * 5)
    w.append(lambda c: town(c, t, night=nt, off=off))
    w.append(lambda c: (c.rectangle(-900, -900, W + 1800, H + 1800), c.set_source_rgba(0.1, 0.12, 0.25, 0.4), c.fill()))
    # Sonne/Mond rasen über den Himmel
    ph = (t * 1.2) % 1
    w.append(lambda c: (c.new_path(), c.arc(lerp(-100, 1180, ph), 300 - math.sin(ph * math.pi) * 200, 60, 0, 2 * math.pi), c.set_source_rgb(*(YEL if int(t * 1.2) % 2 else rgb("FFF4C2"))), c.fill()))
    w.append(lambda c: bolt(c, 700, -50, 1.0, 1.0 if math.sin(t * 7) > 0.85 else 0.0))
    w.append(lambda c: bolt(c, 200, -100, 0.8, 1.0 if math.sin(t * 5 + 2) > 0.9 else 0.0))
    if u > arr - 0.6:
        w.append(lambda c: kiosk(c, lerp(1500, 760, eo(prog(u, arr - 0.6, arr))), t))
    run = u < arr
    pb = bob(x=360 if run else lerp(360, 520, prog(u, arr, arr + 0.4)), y=FLOOR + 260, s=0.5, look=(1, 0), mouth="o" if run else "grin", ma=1.3,
             rot=0.15 if run else 0.0, brow=0.6)
    if run:
        walk(pb, t, 22, 0.6)
    w.append(X(pb))
    ui.append(lambda c: rainfall(c, t, 1.0, n=150, speed=1.6))
    ui.append(lambda c: wind_lines(c, t, 1.0))
    if u > arr:
        SCR.append(lambda c: wobble_text(c, "BATTERIEN!", 540, 760, 110 * pop_in(u, arr), GREEN, t, sw=14))
        ui.append(lambda c: [battery(c, 560 + k * 60, FLOOR - 250 - 120 * eback(prog(u, arr + 0.2 + k * 0.1, arr + 0.5 + k * 0.1)), 0.5, 1.0, t) for k in range(2)])
    label(u, t, arr, "DURCH DEN STURM!", "ZUM KIOSK!", rgb("8FD6FF"))
    return dict(world=w, ui=ui, post=[lambda c: osd(c, "ffw", 0.8, t, None, YEL, 920, 600) if run else None],
                cam=dict(z=0.9, fx=540, fy=1100, rot=0.02 * math.sin(t * 9)))


def S11(t, u, d):
    """Alter Papa allein am Fenster: Wo warst du all die Jahre?"""
    w, ui = [], []
    turn = F(11, 0.45); ask = F(11, 0.72)
    w.append(lambda c: room(c, t, rgb("B9B2C9"), rgb("8C7A6A"), night=0.6, win=(560, 360, 420, 480),
                            outside=lambda cc: (sky(cc, rgb("2A3060"), rgb("4A5080")), rainfall(cc, t, 1.0, n=60))))
    w.append(lambda c: armchair(c, 560, 0.9))
    pp = papa(x=560, y=FLOOR - 140, s=0.5, sit=1.0, look=(0, -0.3) if u < turn else (1, 0.2), mouth="frown", ma=0.6, arm_l=-0.2, arm_r=0.2, brow=-0.4,
              head_rot=0.0, tears=prog(u, ask, ask + 0.5) * 0.7, tt=t)
    w.append(PA(pp, 1.0, 1.0))
    w.append(lambda c: line(c, [(720, FLOOR - 20), (740, FLOOR - 330)], 14, WOOD2))
    pb = bob(x=lerp(1250, 930, eo(prog(u, 0, turn))), y=FLOOR + 300, s=0.48, mirror=True, look=(-1, -0.3), mouth="cry", ma=1.0, tears=1.0, tt=t,
             arm_l=-0.3, arm_r=0.6)
    w.append(X(pb))
    rx, ry = hand_pos(pb, -1)
    w.append(lambda c: (battery(c, rx, ry + 10, 0.3, 1.0, t), battery(c, rx + 25, ry + 40, 0.3, 1.0, t)))
    if u > ask:
        SCR.append(lambda c: say(c, 480, 800, ["Wo warst du", "all die Jahre?"], pop_in(u, ask), tail=(0.1, 1), size=58, col=rgb("E3E6F5")))
    label(u, t, ask, "PAPA… ALT UND ALLEIN.", "WO WARST DU?", rgb("BFD7FF"), a_size=82)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.0, 0.0, 0.15), 0.6)],
                cam=dict(z=lerp(0.85, 1.05, eio(prog(u, 0, d))), fx=lerp(640, 600, eio(prog(u, 0, d))), fy=lerp(1100, 1050, eio(prog(u, 0, d)))))


def S12(t, u, d):
    """Batterien einlegen (zitternd), ZURÜCK drücken."""
    w, ui = [], []
    ins = F(12, 0.45); press = F(12, 0.85)
    w.append(lambda c: (c.rectangle(-900, -900, W + 1800, H + 1800), c.set_source_rgb(*rgb("2A2550")), c.fill()))
    shake = 8 * math.sin(t * 40) * (u < press)
    for k in range(2):
        q = eo(prog(u, 0.2 + k * 0.4, ins + k * 0.3))
        ui.append(lambda c, k=k, q=q: battery(c, lerp(200 + k * 680, 500 + k * 80, q) + shake, lerp(600, 1150 + k * 40, q), 0.9, 1.0, t) if q < 0.98 else None)
    bat = clamp(prog(u, ins + 0.2, press - 0.2))
    ui.append(lambda c: remote(c, 540 + shake, 1150, 1.1, 0.0, t, press="rew" if u > press else None, bat=bat, glow=prog(u, press, press + 0.3)))
    if u > ins + 0.3:
        SCR.append(lambda c: wobble_text(c, "VOLL!", 540, 1480, 100 * pop_in(u, ins + 0.3), GREEN, t, sw=12) if u < press else None)
    post = [lambda c: flash(c, t, ST[12] + press, 0.3, (0.8, 0.9, 1.0))]
    if u > press:
        post.append(lambda c: osd(c, "rew", prog(u, press, press + 0.2), t, "ZURÜCK!", rgb("8FD6FF"), 540, 600))
    label(u, t, press, "MIT ZITTERNDEN HÄNDEN…", "ZURÜCK!", rgb("8FD6FF"), a_size=82, b_size=130)
    return dict(world=w, ui=ui, post=post, cam=dict(z=0.95, fx=540, fy=1000))


def S13(t, u, d):
    """Rückspul-Tunnel bis zum Abendessen von heute."""
    w, ui = [], []
    arrive = F(13, 0.72)
    if u < arrive:
        w.append(lambda c: tunnel(c, t, True))
        ui.append(lambda c: flying_pages(c, t, 1.0, 14, seed=13, rev=True, speed=1.5))
        ui.append(lambda c: wall_clock(c, 820, 600, -t * 30, hour=(-t * 7) % 12, swing=0.0, s=0.5))
        pb = bob(x=540, y=1250 + 30 * math.sin(t * 3), s=0.5, rot=-t * 3, center=True, look=(0, 0), mouth="o", ma=1.2, es=1.3, arm_l=-2.0, arm_r=2.0)
        ui.append(X(pb))
        ui.append(lambda c: [icon(c, "rew", 540 + 380 * math.cos(-t * 4 + k * 1.57), 1100 + 380 * math.sin(-t * 4 + k * 1.57), 45, WHITE, 0.7) for k in range(4)])
    else:
        w.append(lambda c: dining_bg(c, t))
        pb = bob(x=540, y=FLOOR + 160, s=0.5, look=(0, 0), mouth="o", ma=1.0, es=1.3, arm_l=-0.4, arm_r=0.4)
        w.append(X(pb))
        w.append(lambda c: (rrect(c, 40, FLOOR + 60, 1000, 400, 16), fill_out(c, WOOD, 8)))
        for k, x in enumerate((220, 540, 860)):
            ui.append(lambda c, x=x: (c.new_path(), c.save(), c.translate(x, FLOOR + 50), c.scale(110, 26), c.arc(0, 0, 1, 0, 2 * math.pi), c.restore(), fill_out(c, WHITE, 6)))
        ui.append(lambda c: puff(c, t, ST[13] + arrive, 540, 1100, 14, (0.8, 0.9, 1.0), 0.9, 320))
        SCR.append(lambda c: (rrect(c, 300, 600, 480, 130, 30), fill_out(c, RED, 8), text_out(c, "HEUTE 18:30", 540, 690, 72, WHITE, sw=0)) if True else None)
    post = [lambda c: flash(c, t, ST[13] + arrive, 0.3)]
    label(u, t, arrive, "RÜCKWÄRTS…", "WIEDER HEUTE!", rgb("8FD6FF"))
    return dict(world=w, ui=ui, post=post, cam=dict(z=0.9, fx=540, fy=1050, rot=0.03 * math.sin(t * 5) * (u < arrive)))


def S14(t, u, d):
    """Abendessen: Mama meckert, Bob umarmt sie."""
    w, ui = [], []
    run = F(14, 0.4); hug = F(14, 0.62)
    w.append(lambda c: dining_bg(c, t))
    hugging = u > hug
    pm = mama(x=640, y=FLOOR + 260, s=0.55, mirror=True, look=(-1, 0) if not hugging else (0, 0.5), mouth="o" if not hugging else "smile",
              ma=1.0 if not hugging else 1.2, brow=-0.6 if u < hug + 0.6 else None, happy=u > hug + 0.6, arm_l=-0.3, arm_r=1.4 if not hugging else 1.9,
              blush=prog(u, hug + 0.4, hug + 1.0))
    if hugging:
        pm["arm_l"] = 1.9
    w.append(MA(pm))
    if u < run:
        pb = bob(x=250, y=FLOOR + 300, s=0.45, look=(1, 0), mouth="frown", ma=0.6, arm_l=-0.3, arm_r=0.3, tears=0.5, tt=t)
    else:
        q = eo(prog(u, run, hug))
        pb = bob(x=lerp(250, 520, q), y=FLOOR + 300, s=0.45, look=(1, 0), mouth="smile" if hugging else "o", ma=1.0, happy=hugging,
                 arm_l=-0.3 if not hugging else 1.7, arm_r=0.3 if not hugging else -1.7, tears=0.4 * (1 - q), tt=t)
        if not hugging:
            walk(pb, t, 14, 0.4)
    w.append(X(pb))
    if u < hug:
        SCR.append(lambda c: say(c, 720, 760, ["Und dein", "Zimmer?!"], pop_in(u, 0.15), tail=(-0.1, 1), size=60, col=rgb("FFD6D6")))
    else:
        ui.append(lambda c: hearts_burst(c, t, ST[14] + hug + 0.2, 580, 1050, n=12))
        ui.append(lambda c: [heart(c, 580 + 260 * math.cos(t * 2 + k * 2.1), 1000 + 120 * math.sin(t * 2 + k * 2.1), 0.5, PINK) for k in range(3)])
        SCR.append(lambda c: wobble_text(c, "DRÜCK!", 540, 760, 120 * pop_in(u, hug), PINK, t, sw=14))
    label(u, t, hug, "MAMA MECKERT WIEDER…", "GANZ FEST!", PINK, a_size=84)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.85, 1.05, eio(prog(u, run, d))), fx=lerp(480, 580, eio(prog(u, run, hug))), fy=1150))


def S15(t, u, d):
    """Papa zieht grinsend eine zweite (goldene) Fernbedienung raus."""
    w, ui = [], []
    pull = F(15, 0.45)
    w.append(lambda c: dining_bg(c, t, cold=0.0))
    w.append(lambda c: (c.rectangle(-900, -900, W + 1800, H + 1800), c.set_source_rgba(0.05, 0.03, 0.15, 0.45 * prog(u, pull - 0.3, pull + 0.3)), c.fill()))
    pp = papa(x=640, y=FLOOR + 260, s=0.58, mirror=True, look=(-1, 0), mouth="grin", ma=1.0, brow=0.6, arm_l=-0.3,
              arm_r=lerp(0.2, 2.2, eo(prog(u, pull - 0.4, pull))))
    if u > pull:
        pp["blink"] = 1.0 if math.sin(t * 3) > -0.8 else 0.1
    w.append(PA(pp))
    hx, hy = hand_pos(pp, 1)
    if u > pull - 0.4:
        q = eback(prog(u, pull - 0.4, pull + 0.1))
        ui.append(lambda c: remote(c, hx, hy - 60, 0.4 * q, -0.2, t, gold=True, glow=prog(u, pull, pull + 0.4)))
        ui.append(lambda c: [sparkle(c, hx + 180 * math.cos(t * 3 + k * 2.1), hy - 60 + 180 * math.sin(t * 3 + k * 2.1), 26, 1.0) for k in range(3)] if u > pull else None)
    pb = bob(x=230, y=FLOOR + 300, s=0.45, look=(1, -0.2), mouth="o" if u > pull else "smile", ma=1.3, es=1.0 + 0.6 * (u > pull), brow_up=30 * (u > pull), arm_l=-0.3, arm_r=0.3)
    w.append(X(pb))
    if u > pull:
        SCR.append(lambda c: wobble_text(c, "?!", 230, 900, 160 * pop_in(u, pull), YEL, t, sw=16))
    label(u, t, pull, "DA GRINST PAPA…", "EINE ZWEITE?!", GOLDR)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.05, 0, 0.1), 0.5 * prog(u, pull, d))],
                cam=dict(z=lerp(0.9, 1.1, eio(prog(u, 0, d))), fx=lerp(480, 560, eio(prog(u, 0, d))), fy=lerp(1150, 1050, eio(prog(u, 0, d)))))


def S16(t, u, d):
    """Twist: Papa spult Bobs Wochenende vor – SAMSTAG, SONNTAG, MONTAG!"""
    w, ui = [], []
    zip_ = F(16, 0.25); mon = F(16, 0.8)
    w.append(lambda c: bob_room(c, t, night=0.5 + 0.5 * math.sin(t * 8) if zip_ < u < mon else 0.0))
    days = ["SAMSTAG", "SONNTAG", "MONTAG"]
    di = 0 if u < zip_ else (2 if u > mon else (1 if (u - zip_) < (mon - zip_) * 0.5 else 0 if int(t * 10) % 2 else 1))
    if u > mon:
        di = 2
    pb = bob(x=360, y=FLOOR + 280, s=0.5, look=(1, 0) if u < mon else (0, 0), mouth="grin" if u < mon else "o", ma=1.4, es=1.0 + 0.6 * (u > mon),
             happy=u < zip_, arm_l=-2.0 + 0.8 * math.sin(t * 20) * (zip_ < u < mon), arm_r=2.0 - 0.8 * math.sin(t * 20) * (zip_ < u < mon), brow_up=30 * (u > mon))
    w.append(X(pb))
    w.append(lambda c: (rrect(c, 620, 820, 320, 330, 20), fill_out(c, WHITE, 8), rrect(c, 620, 820, 320, 90, 20), fill_out(c, RED, 8),
                        text_out(c, days[di], 780, 1035, 48, OUT, sw=0)))
    if u > mon:
        w.append(lambda c: wall_clock(c, 200, 500, t * 6, hour=7.0, swing=2.0, s=0.45))
        SCR.append(lambda c: wobble_text(c, "MONTAG?!", 540, 1180, 120 * pop_in(u, mon), RED, t, sw=16))
    else:
        ui.append(lambda c: speed_lines(c, t, 0.8 * (u > zip_)))
    # Papa in der Tür mit goldener Fernbedienung
    pp = papa(x=930, y=FLOOR + 330, s=0.42, mirror=True, look=(-1, 0), mouth="grin", ma=1.1, arm_l=-0.3, arm_r=2.0, brow=0.6)
    pp["blink"] = 0.15 if (mon - 0.4 < u < mon) else 1.0
    w.append(PA(pp))
    rx, ry = hand_pos(pp, 1)
    w.append(lambda c: remote(c, rx, ry - 40, 0.24, -0.3, t, gold=True, press="ffw" if zip_ < u < mon else None, glow=0.5))
    post = []
    if zip_ < u < mon:
        post.append(lambda c: osd(c, "ffw", 1.0, t, ">> WOCHENENDE", YEL, 270, 720))
    label(u, t, mon, "PSSST…", "DARUM!", GOLDR, b_size=130)
    return dict(world=w, ui=ui, post=post, cam=dict(z=lerp(0.85, 0.92, eio(prog(u, 0, d))), fx=560, fy=1120))


def S17(t, u, d):
    w, ui = [], []
    schreib = F(17, 0.6)
    folge = F(17, 0.85)
    w.append(lambda c: living_room(c, t, night=0.4, sofa_x=540))
    kq = prog(u, 0, 0.3)

    def endcard(c):
        c.set_source_rgba(0.04, 0.04, 0.12, 0.72 * kq); c.paint()
        s1 = max(0.001, eback(prog(u, 0.05, 0.35)))
        text_out(c, "Was würdest DU mit der", 540, 420, 74 * s1, WHITE)
        text_out(c, "Familien-", 540, 540, 92 * s1, RED, sw=14)
        text_out(c, "Fernbedienung tun?", 540, 660, 88 * s1, YEL, sw=16)
        s2 = max(0.001, eback(prog(u, 0.4, 0.7)))
        remote(c, 380, 1000, 0.55 * s2, -0.25, t, glow=0.6, bigred=1.0)
        remote(c, 700, 1000, 0.55 * s2, 0.25, t, glow=0.6, gold=True)
        pb = bob(x=540, y=1270, s=0.3 * s2, look=(0, -0.3), mouth="grin", ma=1.2, happy=True, arm_l=-2.2, arm_r=2.2)
        pb["y"] -= abs(math.sin(t * 6)) * 20
        draw_bob(c, pb)
        text_out(c, "Schreib's in die Kommentare!", 540, 1340, 56 * max(0.001, eback(prog(u, schreib, schreib + 0.3))), YEL)
        s4 = max(0.001, eback(prog(u, folge, folge + 0.3)))
        pul = 1 + 0.06 * math.sin(max(0, u - folge - 0.3) * 8)
        c.save(); c.translate(540, 1480); c.scale(s4 * pul, s4 * pul)
        rrect(c, -330, -75, 660, 150, 75); fill_out(c, RED, 8)
        c.restore()
        text_out(c, "+ Folge Bob", 540, 1505, 72 * s4 * pul, WHITE, sw=10)
    return dict(world=w, ui=ui, cam=dict(z=0.85, fx=540, fy=1000), post=[endcard])


FNS = [S0, S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16, S17]
IMPACTS += [(FA(0, 0.5), 0.4), (FA(2, 0.3), 0.4), (FA(3, 0.62), 0.4), (FA(6, 0.3), 0.6), (FA(6, 0.78), 0.5),
            (FA(9, 0.55), 0.7), (FA(12, 0.85), 0.6), (FA(13, 0.72), 0.5), (FA(16, 0.8), 0.5)]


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
        os.makedirs("stills41", exist_ok=True)
        for ts in sys.argv[2:]:
            render_png(float(ts), f"stills41/f_{float(ts):05.2f}.png")
    elif sys.argv[1] == "st":
        print(ST, DUR)
    else:
        render_range(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
