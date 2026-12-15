#!/usr/bin/env python3
"""Was wäre, wenn Bob jeden Tag aufwacht – aber 10 Jahre älter? (>60 s)

Neu: Alterungs-System für Bob (Bart mit 20, Anzug + Krawatte mit 30, Glatze + Brille + Strickjacke mit 50,
weißer Bart + Gehstock + Hörgerät mit 70), magische Standuhr mit Pendel und rückwärts rasenden Zeigern,
Badezimmerspiegel mit Spiegelbild, Mama mit Besen, Chef-Gebrüll, Akten-Türme, Treppe wird zum Berg,
Fußball zu schnell, Herbstlaub-Bank, Dachluke mit Leiter, Opa auf dem Skateboard (Twist)."""
import sys, os, math, random, subprocess
import cairo
import bob as B
from bob import (W, H, FPS, FLOOR, rgb, clamp, lerp, prog, eo, ei, eio, eback, bob, walk, draw_bob,
                 sparkle, heart, text_out, rrect, fill_out, line, background, head_pos, hearts_burst,
                 star, OUT, WHITE, YEL, GOLD, GREEN, GREY, RED, BLUE, PINK, TEAR, SKIN, FONT)
from bob3 import sweat
from bob12 import vignette, street_bg, LENA, TOM, ALI
from bob13 import flash
from bob14 import say, pop_in, wobble_text, park_bg
from bob17 import drops
from bob25 import lerp_c, head_tf, beard
from bob26 import age_badge
from bob31 import football
from bob33 import body_y
from bob34 import attic, bed, blanket, zzz
from bob35 import sky, stars, puff, X, hand_pos, lena, think_cloud, bob_room, alarm_clock, bench, HOUSES, WOOD, WOOD2
from bob36 import house_front
from bob39 import office, big_desk
from bob41 import mama, draw_mama, papa, draw_papa, calendar_page, speed_lines
from bob44 import confetti, glow

try:
    from vo47_segments import SEGS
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


HAIR_BR = rgb("6B3E26"); GREYH = rgb("C9CCD6"); WHITEH = rgb("F4F4F8")
SUIT = rgb("2C3E66"); CARDI = rgb("8D6E63"); OLDC = rgb("A1887F"); TIE = rgb("C0392B")
BEIGE = rgb("E8C9A0"); FOLD = [rgb("F4D03F"), rgb("5DADE2"), rgb("F1948A"), rgb("82E0AA"), rgb("D7BDE2")]
LEAF = [rgb("E67E22"), rgb("D35400"), rgb("F4D03F"), rgb("C0392B")]
BEDX = 300


# ------------------------------------------------------------------ gealterter Bob
def abob(age, **kw):
    d = dict(s=0.5); d.update(kw)
    p = bob(**d)
    p["age"] = age
    if age >= 15:
        p["s"] *= 1.15
    if "body" not in kw:
        p["body"] = RED if age < 25 else SUIT if age < 40 else CARDI if age < 60 else OLDC
    return p


def draw_aged(c, p):
    age = p.get("age", 10); t = p.get("t", 0.0)
    draw_bob(c, p)
    c.save(); head_tf(c, p)
    if 25 <= age < 45:
        for sg in (-1, 1):
            c.new_path(); c.move_to(sg * 24, -128); c.line_to(sg * 88, -126); c.line_to(sg * 30, 30); c.close_path()
            c.set_source_rgba(1, 1, 1, 0.16); c.fill()
        c.new_path(); c.move_to(-26, -128); c.line_to(26, -128); c.line_to(15, -92); c.line_to(-15, -92); c.close_path(); fill_out(c, TIE, 6)
        c.new_path(); c.move_to(-15, -92); c.line_to(15, -92); c.line_to(34, 40); c.line_to(0, 82); c.line_to(-34, 40); c.close_path(); fill_out(c, TIE, 6)
    if age >= 45:
        line(c, [(0, -128), (0, 128)], 6, OUT, 0.5)
        for k in range(3):
            c.new_path(); c.arc(-18, -70 + k * 60, 11, 0, 2 * math.pi); fill_out(c, rgb("F5E6C8"), 4)
    if p.get("cane"):
        a = p["arm_r"]; hx_, hy_ = 122 + math.sin(a) * 172, -92 + math.cos(a) * 172
        line(c, [(hx_, hy_ - 30), (hx_ + 10, 236)], 22, WOOD2)
        c.new_path(); c.arc(hx_ - 22, hy_ - 30, 26, math.pi, 2 * math.pi); c.set_source_rgb(*WOOD2); c.set_line_width(22); c.stroke()
    c.translate(p["head_dx"], -300 + p["head_dy"]); c.rotate(p["head_rot"])
    if 15 <= age < 25:
        c.save(); c.new_path(); c.arc(0, 0, 152, 0, 2 * math.pi); c.clip()
        c.new_path(); c.arc(0, -175, 120, 0, 2 * math.pi); c.set_source_rgb(*HAIR_BR); c.fill(); c.restore()
        for k in range(5):
            x0 = -100 + k * 50
            c.new_path(); c.move_to(x0 - 30, -120 + abs(k - 2) * 12); c.line_to(x0 + 10, -185 + abs(k - 2) * 15); c.line_to(x0 + 30, -118 + abs(k - 2) * 12); c.close_path(); fill_out(c, HAIR_BR, 6)
        c.new_path(); c.arc(0, 0, 154, math.pi * 0.08, math.pi * 0.92); c.arc_negative(0, 38, 104, math.pi * 0.9, math.pi * 0.1); c.close_path()
        fill_out(c, HAIR_BR, 7)
        for sg in (-1, 1):
            c.new_path(); c.save(); c.translate(sg * 38, 52); c.rotate(sg * 0.2); c.scale(40, 14); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); fill_out(c, HAIR_BR, 5)
    elif 25 <= age < 45:
        c.save(); c.new_path(); c.arc(0, 0, 152, 0, 2 * math.pi); c.clip()
        c.new_path(); c.arc(-20, -180, 130, 0, 2 * math.pi); c.set_source_rgb(*HAIR_BR); c.fill(); c.restore()
        c.new_path(); c.arc(0, 0, 152, math.pi * 1.12, math.pi * 1.88); c.set_source_rgb(*OUT); c.set_line_width(9); c.stroke()
        line(c, [(40, -146), (20, -70)], 7, OUT, 0.6)
        for ex in (-62, 62):
            c.new_path(); c.arc(ex, 30, 44, math.pi * 0.2, math.pi * 0.8); c.set_source_rgba(0.45, 0.3, 0.6, 0.7); c.set_line_width(9); c.stroke()
    elif 45 <= age < 65:
        c.new_path(); c.arc(-50, -105, 26, 0, 2 * math.pi); c.set_source_rgba(1, 1, 1, 0.9); c.fill()
        for sg in (-1, 1):
            for k in range(3):
                c.new_path(); c.arc(sg * (138 + k * 4), -40 + k * 32, 28, 0, 2 * math.pi); fill_out(c, GREYH, 5)
            c.new_path(); c.arc(sg * 55, -20, 46, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.set_line_width(8); c.stroke()
        line(c, [(-10, -22), (10, -22)], 8)
        for k in range(2):
            y = -112 - k * 20
            line(c, [(-55, y), (-20, y - 6), (20, y), (55, y - 6)], 5, OUT, 0.5)
    elif age >= 65:
        for k in range(3):
            y = -105 - k * 20
            line(c, [(-60, y), (-20, y - 7), (20, y), (60, y - 7)], 5, OUT, 0.55)
        beard(c, t, p.get("talk", 0.0))
        c.new_path(); c.save(); c.translate(-158, 10); c.scale(0.7, 1); c.arc(0, 0, 26, 0, 2 * math.pi); c.restore(); fill_out(c, BEIGE, 5)
        line(c, [(-160, -16), (-150, -40), (-130, -50)], 5, OUT, 0.8)
    c.restore()


def A(p):
    return lambda c: draw_aged(c, p)


def MA_(p, age=0.0):
    return lambda c: draw_mama(c, p, age)


# ------------------------------------------------------------------ Requisiten
def grand_clock(c, x, base, s, t, hm=0.0, hh=0.0, glow_=0.0, pend=1.0, shake=0.0, dark=0.0):
    c.save(); c.translate(x + shake * 8 * math.sin(t * 50), base); c.scale(s, s)
    if glow_ > 0.01:
        glow(c, 0, -930, 520, (1, 0.85, 0.4), glow_)
        for k in range(12):
            an = k * math.pi / 6 + t * 1.2
            r1, r2 = 170, 240 + 40 * math.sin(t * 7 + k)
            line(c, [(math.cos(an) * r1, -930 + math.sin(an) * r1), (math.cos(an) * r2, -930 + math.sin(an) * r2)], 12, YEL, glow_)
    wood = lerp_c(WOOD, rgb("2A2236"), dark); wood2 = lerp_c(WOOD2, rgb("1E1828"), dark)
    rrect(c, -150, -300, 300, 300, 14); fill_out(c, wood, 8)
    rrect(c, -110, -230, 220, 160, 12); fill_out(c, wood2, 5)
    rrect(c, -115, -780, 230, 490, 14); fill_out(c, wood, 8)
    rrect(c, -72, -740, 144, 410, 44); fill_out(c, rgb("2A1E1A"), 6)
    ang = 0.35 * math.sin(t * 3.2) * pend
    px, py = math.sin(ang) * 300, -740 + math.cos(ang) * 300
    line(c, [(0, -740), (px, py)], 9, GOLD)
    c.new_path(); c.arc(px, py, 40, 0, 2 * math.pi); fill_out(c, GOLD, 6)
    c.new_path(); c.arc(px - 12, py - 12, 10, 0, 2 * math.pi); c.set_source_rgba(1, 1, 1, 0.6); c.fill()
    rrect(c, -175, -1110, 350, 340, 30); fill_out(c, wood, 8)
    c.new_path(); c.arc(0, -1100, 175, math.pi, 2 * math.pi); c.close_path(); fill_out(c, wood2, 8)
    c.new_path(); c.arc(0, -1290, 22, 0, 2 * math.pi); fill_out(c, GOLD, 5)
    c.new_path(); c.arc(0, -940, 140, 0, 2 * math.pi); fill_out(c, GOLD, 8)
    c.new_path(); c.arc(0, -940, 120, 0, 2 * math.pi); fill_out(c, rgb("FFF8E1"), 6)
    for k in range(12):
        an = k * math.pi / 6
        line(c, [(math.sin(an) * 92, -940 - math.cos(an) * 92), (math.sin(an) * 108, -940 - math.cos(an) * 108)], 8 if k % 3 == 0 else 5)
    line(c, [(0, -940), (math.sin(hh) * 62, -940 - math.cos(hh) * 62)], 15)
    line(c, [(0, -940), (math.sin(hm) * 98, -940 - math.cos(hm) * 98)], 9, RED)
    c.new_path(); c.arc(0, -940, 12, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
    c.restore()


def clock_face_pos(x, base, s):
    return x, base - 940 * s


def wall_mirror(c, x, y, w, h, inner=None):
    rrect(c, x - w / 2 - 24, y - 24, w + 48, h + 48, 30); fill_out(c, GOLD, 9)
    rrect(c, x - w / 2, y, w, h, 18); c.set_source_rgb(*rgb("CFEFFF")); c.fill()
    if inner:
        c.save(); rrect(c, x - w / 2, y, w, h, 18); c.clip(); inner(c); c.restore()
    for k in range(2):
        line(c, [(x - w / 2 + 40 + k * 50, y + 60), (x - w / 2 + 120 + k * 50, y + 20)], 10, WHITE, 0.6)


def bathroom(c, t):
    c.rectangle(-900, -900, W + 1800, FLOOR + 900); c.set_source_rgb(*rgb("BEE7E8")); c.fill()
    for i in range(-10, 22):
        line(c, [(i * 110, -900), (i * 110, FLOOR)], 3, WHITE, 0.6)
    for j in range(-8, 18):
        line(c, [(-900, j * 110), (W + 900, j * 110)], 3, WHITE, 0.6)
    c.rectangle(-900, FLOOR, W + 1800, H + 900); c.set_source_rgb(*rgb("7FB3C9")); c.fill()
    line(c, [(-900, FLOOR), (W + 900, FLOOR)], 6)
    # Waschbecken
    rrect(c, 380, FLOOR - 520, 320, 70, 20); fill_out(c, WHITE, 8)
    rrect(c, 500, FLOOR - 450, 80, 450, 14); fill_out(c, WHITE, 8)
    line(c, [(540, FLOOR - 520), (540, FLOOR - 580), (590, FLOOR - 580)], 14, GREY)
    # Zahnputzbecher
    rrect(c, 410, FLOOR - 600, 60, 80, 10); fill_out(c, PINK, 5)
    line(c, [(430, FLOOR - 600), (420, FLOOR - 680)], 8, BLUE); line(c, [(450, FLOOR - 600), (462, FLOOR - 670)], 8, GREEN)


def broom(c, x, y, rot, s=1.0):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    line(c, [(0, -60), (0, 420)], 18, rgb("C98A5A"))
    c.new_path(); c.move_to(-50, 400); c.line_to(50, 400); c.line_to(100, 600); c.line_to(-100, 600); c.close_path(); fill_out(c, rgb("E9C46A"), 7)
    for k in range(7):
        line(c, [(-40 + k * 13, 420), (-90 + k * 30, 595)], 4, rgb("B8902F"))
    rrect(c, -56, 390, 112, 34, 8); fill_out(c, RED, 5)
    c.restore()


def folder(c, x, y, s, rot, col):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    rrect(c, -100, -60, 80, 30, 8); fill_out(c, col, 5)
    rrect(c, -110, -40, 220, 120, 10); fill_out(c, col, 6)
    line(c, [(-80, 0), (60, 0)], 5, OUT, 0.4); line(c, [(-80, 30), (30, 30)], 5, OUT, 0.4)
    c.restore()


def folder_tower(c, x, base, n, t, wob=0.0, seed=1):
    r = random.Random(seed)
    for k in range(n):
        dx = r.uniform(-14, 14) + math.sin(t * 3 + k * 0.4) * wob * k * 1.5
        rrect(c, x - 110 + dx, base - (k + 1) * 34, 220, 34, 6); fill_out(c, FOLD[k % 5], 4)


def stair_mountain(c, t, k=0.0):
    sky(c, rgb("BFD8F2"), rgb("F3F9FF"))
    # Berge im Hintergrund
    for j, (mx, mh, col) in enumerate(((150, 900, rgb("9FB4C7")), (700, 1150, rgb("8AA1B8")), (1150, 850, rgb("A9BDCF")))):
        c.new_path(); c.move_to(mx - 600, FLOOR); c.line_to(mx, FLOOR - mh); c.line_to(mx + 600, FLOOR); c.close_path(); c.set_source_rgb(*col); c.fill()
        c.new_path(); c.move_to(mx - 120, FLOOR - mh + 200); c.line_to(mx, FLOOR - mh); c.line_to(mx + 120, FLOOR - mh + 200)
        c.line_to(mx + 50, FLOOR - mh + 160); c.line_to(mx, FLOOR - mh + 210); c.line_to(mx - 50, FLOOR - mh + 160); c.close_path(); c.set_source_rgb(*WHITE); c.fill()
    # Treppe wächst
    n = int(lerp(8, 22, k))
    for i in range(n):
        sx = -100 + i * 75; sy = FLOOR - i * 70
        rrect(c, sx, sy - 70, 260, 70, 4); fill_out(c, lerp_c(rgb("C9905F"), rgb("A87148"), (i % 2) * 0.5), 5)
    # Geländer
    line(c, [(-100, FLOOR - 200), (-100 + n * 75, FLOOR - 200 - n * 70)], 12, WOOD2)
    # Gipfelfahne
    if k > 0.5:
        fx, fy = -100 + n * 75 + 80, FLOOR - n * 70 - 70
        line(c, [(fx, fy), (fx, fy - 200)], 8)
        c.new_path(); c.move_to(fx, fy - 200); c.line_to(fx + 110, fy - 170 + 10 * math.sin(t * 6)); c.line_to(fx, fy - 140); c.close_path(); fill_out(c, RED, 5)
    c.rectangle(-900, FLOOR, W + 1800, H + 900); c.set_source_rgb(*rgb("C9905F")); c.fill()


def stair_pos(x):
    """Bob steht auf Treppe: Stufen bei x -> y."""
    i = max(0, int((x + 100) / 75))
    return FLOOR - i * 70


def hallway_hatch(c, t, light=1.0):
    c.rectangle(-900, -900, W + 1800, FLOOR + 900); c.set_source_rgb(*rgb("E9DCC0")); c.fill()
    for i in range(-8, 20):
        c.rectangle(i * 120, 0, 50, FLOOR); c.set_source_rgba(1, 1, 1, 0.18); c.fill()
    c.rectangle(-900, -900, W + 1800, 1200); c.set_source_rgb(*rgb("D8C8A8")); c.fill()
    line(c, [(-900, 300), (W + 900, 300)], 8)
    # Luke
    rrect(c, 440, 250, 320, 60, 6); c.set_source_rgb(*rgb("2A1E1A")); c.fill()
    glow(c, 600, 280, 260, (1, 0.85, 0.4), 0.5 * light)
    c.new_path(); c.move_to(440, 250); c.line_to(400, 80); c.line_to(720, 80); c.line_to(760, 250); c.close_path(); c.set_source_rgb(*rgb("FFE0A0")); c.fill()
    # Leiter
    for sx in (500, 700):
        line(c, [(sx, 280), (sx - 60, FLOOR)], 16, WOOD2)
    for k in range(9):
        y = 360 + k * 125
        f = (y - 280) / (FLOOR - 280)
        line(c, [(500 - 60 * f, y), (700 - 60 * f, y)], 12, WOOD)
    c.rectangle(-900, FLOOR, W + 1800, H + 900); c.set_source_rgb(*rgb("A87148")); c.fill()
    line(c, [(-900, FLOOR), (W + 900, FLOOR)], 6)
    # Familienbild
    rrect(c, 60, 700, 220, 170, 10); fill_out(c, GOLD, 7)
    rrect(c, 80, 720, 180, 130, 6); c.set_source_rgb(*rgb("BFE6FF")); c.fill()
    for k, col in enumerate((RED, rgb("F28FB0"), RED)):
        c.new_path(); c.arc(120 + k * 50, 790 - (k == 1) * 10, 18 - (k == 2) * 6, 0, 2 * math.pi); fill_out(c, col, 3)


def leaves(c, t, n=14, seed=3, a=1.0):
    r = random.Random(seed)
    for k in range(n):
        ph = (t * r.uniform(0.08, 0.16) + r.uniform(0, 1)) % 1
        x = r.uniform(-100, 1180) + 80 * math.sin(t * 1.5 + k)
        y = lerp(-200, 2000, ph)
        c.save(); c.translate(x, y); c.rotate(t * 2 + k); c.scale(1, 0.55)
        c.new_path(); c.arc(0, 0, 26, 0, 2 * math.pi); c.restore()
        c.set_source_rgba(*LEAF[k % 4], a); c.fill()


def skateboard(c, x, y, rot=0.0, s=1.0, t=0.0):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    for sg in (-1, 1):
        c.new_path(); c.arc(sg * 110, 30, 26, 0, 2 * math.pi); fill_out(c, YEL, 5)
        line(c, [(sg * 110 + math.cos(t * 30) * 18, 30 + math.sin(t * 30) * 18), (sg * 110, 30)], 4)
    rrect(c, -170, -14, 340, 30, 15); fill_out(c, rgb("8E44AD"), 6)
    c.restore()


def day_chip(c, txt, x=250, y=640, sc=1.0, col=RED):
    if sc <= 0.01:
        return
    c.save(); c.translate(x, y); c.scale(sc, sc)
    rrect(c, -150, -55, 300, 110, 28); fill_out(c, col, 8)
    text_out(c, txt, 0, 22, 62, WHITE, sw=8)
    c.restore()


def swirl(c, x, y, t, k, rev=True):
    if k <= 0.01:
        return
    for j in range(5):
        c.new_path()
        for i in range(60):
            an = i * 0.18 + (-t * 6 if rev else t * 6) + j * 1.25
            r = 40 + i * 6
            (c.move_to if i == 0 else c.line_to)(x + math.cos(an) * r, y + math.sin(an) * r)
        c.set_source_rgba(*lerp_c(rgb("8FE3FF"), YEL, j / 4), 0.6 * k); c.set_line_width(10); c.stroke()


def sound_rings(c, x, y, t, a=1.0, d=1):
    for k in range(3):
        r = 60 + k * 45 + 15 * math.sin(t * 25)
        c.new_path(); c.arc(x, y, r, -0.6 if d > 0 else math.pi - 0.6, 0.6 if d > 0 else math.pi + 0.6)
        c.set_source_rgba(*OUT, 0.8 * a); c.set_line_width(8); c.stroke()


# ------------------------------------------------------------------ captions
CAPTIONS_RAW = [
    "Was wäre, wenn du jeden *Morgen* aufwachst – und *10* *Jahre* *älter* bist?",
    "Bob findet eine *uralte* *Uhr* und *dreht* an den *Zeigern…*",
    "Am nächsten Morgen: ein *Bart!* Bob ist *20!*",
    "Mama hält ihn für einen *Einbrecher!*",
    "*Tag* *2:* Bob ist *30* – Anzug, Krawatte, *Chef* *brüllt!*",
    "*Akten,* *Akten,* *Akten!*",
    "*Tag* *3:* Bob ist *50* – die *Treppe* wird zum *Berg.*",
    "Fußball? Der Ball ist *viel* *zu* *schnell.*",
    "*Tag* *4:* Bob ist *70* – mit *Gehstock* und *Hörgerät.*",
    "Lena erkennt ihn nicht: *„Hallo,* *Opa.“*",
    "Bob *weint.* Er will einfach *wieder* *Kind* *sein.*",
    "Mit *zitternden* *Beinen* zurück zur *alten* *Uhr…*",
    "Er dreht die Zeiger *zurück* – *schneller!*",
    "Ein *Blitz…* und dann *Stille.*",
    "Bob ist *wieder* *10!* Umarmen, *Fußball,* *Glück!*",
    "Doch *Opa* saust auf dem *Skateboard* vorbei – *10* *Jahre* *jünger!*",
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


def badge(u, at, age, x=820, y=640, col=YEL):
    SCR.append(lambda c: age_badge(c, age, max(0.001, eback(prog(u, at, at + 0.3))), x, y, col))


def in_bed_aged(w, t, age, x=BEDX, **kw):
    d = dict(x=x - 60, y=FLOOR - 250, s=0.5, sit=1.0, look=(0.4, 0), arm_l=-0.3, arm_r=0.3, t=t); d.update(kw)
    p = abob(age, **d)
    p["s"] = d["s"]
    w.append(lambda c: bed(c, x))
    w.append(A(p))
    w.append(lambda c: blanket(c, x, breathe=math.sin(t * 2.2)))
    return p


# ------------------------------------------------------------------ scenes
def S0(t, u, d):
    """Hook: Wecker klingelt, Bob setzt sich auf – und altert im Zeitraffer 10→70."""
    w, ui = [], []
    ring = 0.25; up = F(0, 0.3)
    w.append(lambda c: bob_room(c, t, night=0.0))
    age = 10 if u < up else [10, 20, 30, 50, 70][min(4, int((u - up) / 0.55) + 1)]
    sit_up = eo(prog(u, ring, up))
    p = in_bed_aged(w, t, age, look=(1, -0.3), mouth="o" if u > up else "line", ma=1.4, es=1.0 + 0.4 * (u > up),
                    arm_l=-0.3 - 2.2 * (u > up), arm_r=0.3 + 2.2 * (u > up), blink=1.0 if u > ring else 0.1)
    p["y"] -= 40 * sit_up
    w.append(lambda c: alarm_clock(c, 640, FLOOR - 300, 0.7, t, hour=7.0, ring=1.0 if u < up else 0.0))
    if u > up:
        k = int((u - up) / 0.55)
        ui.append(lambda c: puff(c, t, ST[0] + up + k * 0.55, BEDX - 60, FLOOR - 560, 8, WHITE, 0.5, 160))
        badge(u, up, age)
        SCR.append(lambda c: wobble_text(c, "+10 JAHRE!", 540, 1450, 130 * pop_in(u, up), YEL, t, sw=16))
    else:
        SCR.append(lambda c: wobble_text(c, "RIIING!", 700, 820, 120 * pop_in(u, ring), WHITE, t, sw=16))
    label(u, t, up, "WAS WÄRE, WENN…", "JEDEN MORGEN +10 JAHRE?!", YEL, b_size=96)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[0] + up, 0.15)],
                cam=dict(z=lerp(1.25, 1.05, eio(prog(u, 0, d))), fx=380, fy=1120, rot=0.02 * math.sin(t * 40) * (u < up)))


def S1(t, u, d):
    """Dachboden: Bob entdeckt die Standuhr und dreht an den Zeigern – die Uhr glüht."""
    w, ui = [], []
    turn = F(1, 0.6)
    w.append(lambda c: attic(c, t, night=0.35, lamp=1.0))
    spin = prog(u, turn, d)
    hm = spin * 14 + 0.3; hh = spin * 3 + 2.0
    w.append(lambda c: grand_clock(c, 700, FLOOR, 0.9, t, hm, hh, glow_=0.8 * spin))
    fx, fy = clock_face_pos(700, FLOOR, 0.9)
    q = eio(prog(u, 0, turn - 0.3))
    pb = abob(10, x=lerp(150, 420, q), y=FLOOR, s=0.48, look=(1, -0.6), mouth="o" if u > turn else "smile", ma=1.2, es=1.2,
              arm_l=-0.3, arm_r=0.3 + 2.4 * (u > turn - 0.3) + 0.2 * math.sin(t * 12) * (u > turn), t=t)
    if u < turn - 0.3:
        walk(pb, t, 12, 0.4)
    w.append(A(pb))
    if u < turn:
        ui.append(lambda c: [sparkle(c, fx + 120 * math.cos(t * 2 + k * 2), fy + 120 * math.sin(t * 2 + k * 2), 26, 0.8) for k in range(3)])
        SCR.append(lambda c: wobble_text(c, "OOOH…", 540, 820, 110 * pop_in(u, 0.4), YEL, t, sw=14))
    else:
        SCR.append(lambda c: wobble_text(c, "TICK-TACK!", 540, 820, 120 * pop_in(u, turn), rgb("FFB36B"), t, sw=16))
    label(u, t, turn, "EINE URALTE UHR…", "BOB DREHT AN DEN ZEIGERN!", rgb("FFB36B"), b_size=88)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.78, 0.95, eio(prog(u, 0, d))), fx=lerp(520, 620, eio(prog(u, 0, d))), fy=lerp(1050, 760, eio(prog(u, turn - 0.5, d)))))


def S2(t, u, d):
    """Badezimmer: Spiegelbild hat einen Bart – Bob ist 20."""
    w, ui = [], []
    see = F(2, 0.35); twenty = F(2, 0.6)
    w.append(lambda c: bathroom(c, t))
    age = 20
    jump = abs(math.sin(t * 10)) * 25 * (u > see) * (1 - prog(u, see, see + 1.2))
    pb = abob(age, x=300, y=FLOOR + 60 - jump, s=0.5, look=(1, -0.2), mouth="o" if u > see else "line", ma=1.4, es=1.0 + 0.4 * (u > see),
              brow_up=30 * (u > see), arm_l=-0.3 - 2.0 * (u > see), arm_r=0.3 + 2.0 * (u > see), t=t, blink=1.0 if u > 0.3 else 0.3)

    def refl(c):
        c.rectangle(0, 0, W, H); c.set_source_rgb(*rgb("CFEFFF")); c.fill()
        r = dict(pb); r["x"] = 760; r["y"] = 1160 - jump; r["mirror"] = True; r["s"] = pb["s"] * 0.95
        draw_aged(c, r)
        c.rectangle(0, 0, W, H); c.set_source_rgba(0.7, 0.9, 1, 0.18); c.fill()
    w.append(lambda c: wall_mirror(c, 760, 420, 420, 560, refl))
    w.append(A(pb))
    if u > see:
        SCR.append(lambda c: wobble_text(c, "EIN BART?!", 540, 1450, 140 * pop_in(u, see), rgb("D9A066"), t, sw=18))
    if u > twenty:
        badge(u, twenty, 20)
    day_chip_t = 0.2
    SCR.append(lambda c: day_chip(c, "TAG 1", 250, 640, max(0.001, eback(prog(u, day_chip_t, day_chip_t + 0.3)))))
    label(u, t, twenty, "AM NÄCHSTEN MORGEN…", "BOB IST PLÖTZLICH 20!", rgb("D9A066"))
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[2] + see, 0.12)],
                cam=dict(z=lerp(0.95, 1.1, eio(prog(u, 0, d))), fx=560, fy=1050, rot=0.02 * math.sin(t * 35) * (see < u < see + 0.5)))


def S3(t, u, d):
    """Mama hält ihn für einen Einbrecher und jagt ihn mit dem Besen aus dem Haus."""
    w, ui = [], []
    scream = F(3, 0.25); chase = F(3, 0.55)
    w.append(lambda c: house_front(c, 540, t, night=0.0))
    q = prog(u, chase, d)
    bx = lerp(560, 1300, eio(q)) if u > chase else 560
    mx = lerp(560, 1000, eio(q)) if u > chase else 420
    pm = mama(x=mx, y=FLOOR - 40, s=0.5, look=(1, 0), mouth="o", ma=1.6, brow=0.9, rage=0.6 * (u > scream), arm_l=-0.4, arm_r=2.4 + 0.6 * math.sin(t * 14))
    if u > chase:
        walk(pm, t, 18, 0.5); pm["arm_r"] = 2.4 + 0.8 * math.sin(t * 14)
    pb = abob(20, x=bx, y=FLOOR - 40, s=0.45, look=(-1, -0.2), mouth="o", ma=1.5, es=1.4, brow_up=30, arm_l=-2.6, arm_r=2.6, t=t,
              mirror=False)
    if u > chase:
        walk(pb, t, 20, 0.6); pb["arm_l"] = -2.6; pb["arm_r"] = 2.6
    w.append(A(pb))
    w.append(MA_(pm, 0.0))
    hx, hy = hand_pos(pm, 1)
    w.append(lambda c: broom(c, hx, hy, -2.2 + 0.9 * math.sin(t * 14), 0.6))
    if scream < u < chase + 0.8:
        SCR.append(lambda c: say(c, 330, 760, ["EINBRECHER!"], pop_in(u, scream), tail=(0.3, 1), size=74, col=rgb("FFF3B0"), txtcol=RED))
    if u > chase:
        ui.append(lambda c: speed_lines(c, t, 0.35, cx=bx, cy=FLOOR - 300))
        SCR.append(lambda c: wobble_text(c, "ICH BIN'S, BOB!", 640, 820, 100 * pop_in(u, chase + 0.3), WHITE, t, sw=14))
    label(u, t, chase, "MAMA ERKENNT IHN NICHT…", "RAUS MIT DEM BESEN!", RED, a_size=88)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.85, 0.8, eio(prog(u, 0, d))), fx=lerp(520, 760, eio(q)), fy=1150))


def S4(t, u, d):
    """Tag 2: Bob 30 im Anzug, Chef brüllt ihn an."""
    w, ui = [], []
    thirty = F(4, 0.3); yell = F(4, 0.7)
    w.append(lambda c: office(c, t, dark=0.0))
    w.append(lambda c: big_desk(c, 540, FLOOR))
    w.append(lambda c: folder_tower(c, 300, FLOOR - 380, 6, t, 0.0, 3))
    boss = papa(x=820, y=FLOOR - 120, s=0.56, look=(-1, 0), mouth="o" if u > yell else "frown", ma=1.8, brow=1.0, rage=1.0 * (u > yell), mirror=True,
                arm_l=-0.4, arm_r=0.4 + 2.0 * (u > yell) + 0.3 * math.sin(t * 16) * (u > yell))
    boss["body"] = rgb("4A4E5C")
    pb = abob(30, x=330, y=FLOOR + 80, s=0.5, look=(1, -0.3), mouth="wavy" if u > yell else "line", es=1.0, brow=0.6, sy=1.0 - 0.08 * (u > yell),
              arm_l=-0.3, arm_r=0.3, t=t)
    w.append(lambda c: draw_papa(c, boss, 0.4, 1.0))
    w.append(A(pb))
    if u > yell:
        ui.append(lambda c: sound_rings(c, 680, 720, t, 1.0, -1))
        hx, hy = head_pos(pb)
        ui.append(lambda c: sweat(c, hx + 70, hy - 40, t) if callable(sweat) else None)
        SCR.append(lambda c: say(c, 700, 760, ["MEHR ARBEIT!!!"], pop_in(u, yell), tail=(0.5, 1), size=72, col=rgb("FFE0E0"), txtcol=RED))
    SCR.append(lambda c: day_chip(c, "TAG 2", 250, 640, max(0.001, eback(prog(u, 0.1, 0.4)))))
    badge(u, thirty, 30)
    label(u, t, yell, "ANZUG + KRAWATTE…", "DER CHEF BRÜLLT!", RED)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.85, 0.95, eio(prog(u, 0, d))), fx=560, fy=1100, rot=0.025 * math.sin(t * 40) * (yell < u < yell + 0.6)))


def S5(t, u, d):
    """Akten, Akten, Akten! Ordner fliegen, Türme wachsen."""
    w, ui = [], []
    w.append(lambda c: office(c, t, dark=0.25))
    n = int(lerp(4, 22, prog(u, 0, d)))
    w.append(lambda c: folder_tower(c, 200, FLOOR, n, t, 0.5, 4))
    w.append(lambda c: folder_tower(c, 880, FLOOR, n - 2, t, 0.5, 5))
    pb = abob(30, x=540, y=FLOOR + 60, s=0.5, look=(0.6 * math.sin(t * 5), -0.6), mouth="wavy", ma=1.2, es=1.2, brow=0.8,
              arm_l=-2.5 + 0.3 * math.sin(t * 9), arm_r=2.5 - 0.3 * math.sin(t * 9), t=t)
    w.append(A(pb))
    r0 = random.Random(9)
    for j in range(9):
        ph = (t * 0.9 + j / 9) % 1
        x0 = r0.uniform(-100, 1180)
        ui.append(lambda c, ph=ph, x0=x0, j=j: folder(c, x0 + 120 * math.sin(ph * 5 + j), lerp(-100, 1500, ph), 0.7, ph * 7 + j, FOLD[j % 5]))
    for k, (f, x) in enumerate(((0.25, 300), (0.5, 760), (0.75, 540))):
        if u > F(5, f):
            SCR.append(lambda c, f=f, x=x, k=k: wobble_text(c, "AKTEN!", x, (700, 900, 1100)[k], 120 * pop_in(u, F(5, f)), FOLD[k], t, sw=16))
    label(u, t, F(5, 0.5), "STATT PAUSE…", "NUR AKTEN!", rgb("F4D03F"))
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.85, 0.95, eio(prog(u, 0, d))), fx=540, fy=1120, rot=0.015 * math.sin(t * 9)))


def S6(t, u, d):
    """Tag 3: Bob 50, Glatze, Rücken – die Treppe wird zum Berg."""
    w, ui = [], []
    fifty = F(6, 0.2); back = F(6, 0.45); grow = F(6, 0.7)
    k = eio(prog(u, grow - 0.3, grow + 0.8))
    w.append(lambda c: stair_mountain(c, t, k))
    bx = lerp(80, 250, prog(u, 0, d))
    pb = abob(50, x=bx, y=stair_pos(bx) - 4, s=0.5, look=(1, -0.5), mouth="frown" if u < grow else "o", ma=1.2, brow=0.7, rot=0.25 * (u > back),
              arm_l=-0.3, arm_r=-1.2 if u > back else 0.4, t=t, sx=1.08)
    pb["y"] -= abs(math.sin(t * 4)) * 8
    w.append(A(pb))
    if back < u < grow:
        hx, hy = head_pos(pb)
        ui.append(lambda c: [star(c, bx - 60 + 40 * math.cos(t * 6 + j * 2), body_y(pb, 0.6) + 20 * math.sin(t * 6 + j * 2), 18, t, YEL, 0.9) for j in range(3)])
        SCR.append(lambda c: wobble_text(c, "AUA, MEIN RÜCKEN!", 540, 820, 100 * pop_in(u, back), WHITE, t, sw=14))
    if u > grow:
        SCR.append(lambda c: wobble_text(c, "EIN BERG?!", 540, 1450, 120 * pop_in(u, grow), rgb("8FE3FF"), t, sw=16))
    SCR.append(lambda c: day_chip(c, "TAG 3", 250, 640, max(0.001, eback(prog(u, 0.1, 0.4)))))
    badge(u, fifty, 50)
    label(u, t, grow, "GLATZE + RÜCKENSCHMERZEN…", "DIE TREPPE WIRD ZUM BERG!", rgb("8FE3FF"), a_size=84, b_size=88)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.95, 0.62, k), fx=lerp(320, 560, k), fy=lerp(1150, 900, k)))


def S7(t, u, d):
    """Park: Freunde spielen Fußball – der Ball ist zu schnell, Bob dreht sich schwindelig."""
    w, ui = [], []
    whoosh_t = F(7, 0.55)
    w.append(lambda c: park_bg(c, t))
    kids = [(lena, LENA, 180, True), (lambda **k: bob(**k), TOM, 860, False), (lambda **k: bob(**k), ALI, 1000, False)]
    for j, (fn, col, x, bow) in enumerate(kids):
        p = bob(x=x + 30 * math.sin(t * 3 + j), y=FLOOR + 40, s=0.32, body=col, bow=bow, look=(1 if x < 540 else -1, 0), mouth="grin", happy=True,
                mirror=x > 540)
        walk(p, t + j, 16, 0.5)
        w.append(X(p))
    ph = (t * 1.6) % 1
    bxp = lerp(200, 980, (math.sin(t * 4) + 1) / 2)
    byp = FLOOR - 80 - 220 * abs(math.sin(t * 8))
    w.append(lambda c: football(c, bxp, byp, 34, t * 20))
    ui.append(lambda c: speed_lines(c, t, 0.3, cx=bxp, cy=byp))
    spinr = prog(u, whoosh_t, whoosh_t + 1.0)
    pb = abob(50, x=540, y=FLOOR + 140, s=0.5, look=(math.sin(t * 8), 0.2), mouth="wavy" if u > whoosh_t else "o", ma=1.2, brow=0.6, stars=1.0 * (u > whoosh_t), t=t,
              rot=0.15 * math.sin(t * 9) * (u > whoosh_t), arm_l=-1.3, arm_r=1.3, mirror=math.sin(t * 9) > 0 if u > whoosh_t else False, sx=1.08)
    w.append(A(pb))
    if u > whoosh_t:
        SCR.append(lambda c: wobble_text(c, "ZU SCHNELL!", 540, 820, 130 * pop_in(u, whoosh_t), YEL, t, sw=16))
    else:
        SCR.append(lambda c: wobble_text(c, "ZUM MIR!", 540, 820, 110 * pop_in(u, 0.4), WHITE, t, sw=14))
    label(u, t, whoosh_t, "FUSSBALL IM PARK…", "DER BALL IST VIEL ZU SCHNELL!", YEL, b_size=84)
    return dict(world=w, ui=ui, cam=dict(z=0.88, fx=560, fy=1120))


def S8(t, u, d):
    """Tag 4: Bob 70 steht auf – Gehstock, Hörgerät, weißer Bart."""
    w, ui = [], []
    seventy = F(8, 0.3); ear = F(8, 0.75)
    w.append(lambda c: bob_room(c, t, night=0.0))
    w.append(lambda c: bed(c, BEDX))
    w.append(lambda c: blanket(c, BEDX))
    q = eo(prog(u, 0.0, seventy))
    pb = abob(70, x=lerp(300, 640, q), y=FLOOR + 60, s=0.5, look=(-0.4, 0), mouth="frown", ma=0.8, brow=0.4, rot=0.12, cane=True,
              arm_l=-0.3, arm_r=0.5, t=t)
    pb["x"] += 4 * math.sin(t * 30)
    w.append(A(pb))
    if u > ear:
        hx, hy = head_pos(pb)
        SCR.append(lambda c: say(c, 330, 780, ["WIE BITTE?!"], pop_in(u, ear), tail=(0.8, 1), size=70, col=rgb("FFF3DA")))
    SCR.append(lambda c: day_chip(c, "TAG 4", 250, 640, max(0.001, eback(prog(u, 0.1, 0.4)))))
    badge(u, seventy, 70, col=rgb("FF8A80"))
    label(u, t, ear, "BOB IST JETZT 70…", "GEHSTOCK + HÖRGERÄT!", rgb("FF8A80"))
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[8] + seventy, 0.1)],
                cam=dict(z=lerp(0.85, 1.0, eio(prog(u, 0, d))), fx=lerp(420, 620, eio(prog(u, 0, d))), fy=1080))


def S9(t, u, d):
    """Lena kommt vorbei: „Hallo, Opa.“ – Bobs Herz bricht."""
    w, ui = [], []
    hi = F(9, 0.7)
    w.append(lambda c: street_bg(c, 0.0))
    w.append(lambda c: leaves(c, t, 10, 7))
    q = eo(prog(u, 0, hi - 0.2))
    pl = lena(x=lerp(1200, 760, q), y=FLOOR + 20, s=0.38, look=(-1, -0.3), mouth="smile", ma=1.0, mirror=True,
              arm_l=-0.3, arm_r=0.3 + 2.4 * (u > hi) + 0.4 * math.sin(t * 10) * (u > hi))
    if u < hi - 0.2:
        walk(pl, t, 14, 0.4)
    pb = abob(70, x=330, y=FLOOR + 60, s=0.5, look=(1, -0.1), mouth="smile" if u < hi else "frown", ma=1.0, brow=0.3 if u < hi else -0.6,
              tears=0.8 * prog(u, hi + 0.3, hi + 0.8), tt=t, cane=True, rot=0.1, arm_l=-0.3 + 1.6 * (u < hi) * (u > 0.4), arm_r=0.5, t=t)
    w.append(A(pb))
    w.append(X(pl))
    if u > hi:
        SCR.append(lambda c: say(c, 700, 760, ["Hallo, Opa."], pop_in(u, hi), tail=(0.3, 1), size=74, col=WHITE))
        hy_ = body_y(pb, -0.6)
        ui.append(lambda c: heart(c, pb["x"], hy_, max(0.001, 1.4 * pop_in(u, hi + 0.4)), rgb("B03A48")))
        ui.append(lambda c: line(c, [(pb["x"] - 6, hy_ - 40), (pb["x"] + 12, hy_ - 10), (pb["x"] - 10, hy_ + 10), (pb["x"] + 6, hy_ + 40)], 7, OUT, prog(u, hi + 0.5, hi + 0.7)))
    else:
        SCR.append(lambda c: wobble_text(c, "LENA!", 330, 820, 110 * pop_in(u, 0.4), LENA, t, sw=14))
    label(u, t, hi, "LENA ERKENNT IHN NICHT…", "„HALLO, OPA.“", rgb("FFB3D9"))
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.05, 0.05, 0.2), 0.3 * prog(u, hi, hi + 0.8))],
                cam=dict(z=lerp(0.9, 1.1, eio(prog(u, hi - 0.5, d))), fx=lerp(560, 420, eio(prog(u, hi, d))), fy=1080))


def S10(t, u, d):
    """Bob weint auf der Parkbank, Laub fällt, Gedankenwolke: Kind-Bob spielt."""
    w, ui = [], []
    wish = F(10, 0.6)
    w.append(lambda c: park_bg(c, t, dark=0.3))
    w.append(lambda c: bench(c, 540, FLOOR + 40))
    pb = abob(70, x=540, y=FLOOR - 30, s=0.5, sit=1.0, look=(0, 0.4), mouth="cry", ma=1.0, brow=-0.7, tears=1.0, tt=t, arm_l=-0.4, arm_r=0.4, t=t)
    pb["y"] += 6 * math.sin(t * 9)
    w.append(A(pb))
    ui.append(lambda c: leaves(c, t, 18, 11))
    if u > wish:
        hx, hy = head_pos(pb)

        def inner(cc):
            k = abob(10, x=-60, y=140, s=0.26, happy=True, mouth="grin", arm_l=-2.4, arm_r=2.4, t=t)
            k["y"] -= abs(math.sin(t * 6)) * 30
            draw_aged(cc, k)
            football(cc, 90, 110 - abs(math.sin(t * 6)) * 60, 26, t * 8)
        ui.append(lambda c: think_cloud(c, 760, 640, 230, 180, prog(u, wish, wish + 0.6), hx + 80, hy - 120, inner))
        SCR.append(lambda c: wobble_text(c, "WIEDER KIND SEIN…", 540, 940, 90 * pop_in(u, wish + 0.4), rgb("FFB3D9"), t, sw=14))
    else:
        SCR.append(lambda c: wobble_text(c, "SCHLUCHZ…", 540, 820, 110 * pop_in(u, 0.3), rgb("8FE3FF"), t, sw=14))
    label(u, t, wish, "BOB WEINT…", "ER WILL WIEDER KIND SEIN!", rgb("FFB3D9"))
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.05, 0.05, 0.25), 0.35)],
                cam=dict(z=lerp(0.9, 1.05, eio(prog(u, 0, d))), fx=600, fy=1050))


def S11(t, u, d):
    """Mit zitternden Beinen die Leiter hoch zur Dachluke."""
    w, ui = [], []
    w.append(lambda c: hallway_hatch(c, t, 0.6 + 0.4 * math.sin(t * 3)))
    q = eio(prog(u, 0.3, d - 0.2))
    y = lerp(FLOOR, 760, q)
    f = (y - 280) / (FLOOR - 280)
    pb = abob(70, x=600 - 60 * f, y=y, s=0.45, look=(0, -1), mouth="wavy", ma=1.0, brow=0.7, t=t,
              arm_l=-2.6 + 0.2 * math.sin(t * 6), arm_r=2.6 - 0.2 * math.sin(t * 6), leg_l=0.3 * math.sin(t * 6), leg_r=-0.3 * math.sin(t * 6))
    pb["x"] += 6 * math.sin(t * 45)
    w.append(A(pb))
    ui.append(lambda c: [line(c, [(pb["x"] - 120 - 20 * j, pb["y"] - 80 + 30 * j), (pb["x"] - 150 - 20 * j, pb["y"] - 70 + 30 * j)], 6, OUT, 0.7) for j in range(3)])
    SCR.append(lambda c: wobble_text(c, "ZITTER… ZITTER…", 540, 1450, 100 * pop_in(u, 0.3), WHITE, t, sw=14))
    if u > F(11, 0.75):
        SCR.append(lambda c: wobble_text(c, "ZUR UHR!", 540, 960, 120 * pop_in(u, F(11, 0.75)), YEL, t, sw=16))
    label(u, t, F(11, 0.6), "MIT ZITTERNDEN BEINEN…", "ZURÜCK ZUR ALTEN UHR!", YEL)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.8, 0.9, q), fx=560, fy=lerp(1100, 800, q)))


def S12(t, u, d):
    """Zeiger zurückdrehen – schneller, immer schneller! Alter zählt runter."""
    w, ui = [], []
    fast = F(12, 0.55)
    w.append(lambda c: attic(c, t, night=0.6, lamp=1.0))
    sp = prog(u, 0.2, d)
    ang = -(sp ** 2) * 60
    w.append(lambda c: grand_clock(c, 700, FLOOR, 0.9, t, ang, ang / 12 + 2.0, glow_=0.4 + 0.6 * sp, shake=sp))
    fx, fy = clock_face_pos(700, FLOOR, 0.9)
    ui.append(lambda c: swirl(c, fx, fy, t * (1 + 3 * sp), sp))
    pb = abob(70, x=410, y=FLOOR, s=0.48, look=(1, -0.6), mouth="grin" if u > fast else "line", ma=1.0, brow=0.9, t=t, rot=0.1,
              arm_l=-0.3, arm_r=2.3 + 0.25 * math.sin(t * (10 + 30 * sp)))
    pb["x"] += 5 * math.sin(t * 50) * sp
    w.append(A(pb))
    age = int(round(lerp(70, 10, prog(u, 0.3, d))))
    SCR.append(lambda c: age_badge(c, age, 1.0 + 0.1 * math.sin(t * 20) * sp, 820, 640, lerp_c(rgb("FF8A80"), GREEN, prog(u, 0.3, d))))
    if u > fast:
        SCR.append(lambda c: wobble_text(c, "SCHNELLER!", 540, 820, 140 * pop_in(u, fast), YEL, t, sw=18))
        ui.append(lambda c: speed_lines(c, t, 0.5 * sp, cx=fx, cy=fy))
    label(u, t, fast, "MIT LETZTER KRAFT…", "ZEIGER ZURÜCK!", YEL)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.8, 1.15, eio(sp)), fx=lerp(560, 640, sp), fy=lerp(1050, 820, sp), rot=0.02 * math.sin(t * 40) * sp))


def S13(t, u, d):
    """Blitz… dann Stille: dunkler Dachboden, Uhr steht still."""
    w, ui = [], []
    still = F(13, 0.45)
    w.append(lambda c: attic(c, t, night=1.0, lamp=0.0))
    w.append(lambda c: grand_clock(c, 540, FLOOR, 0.9, t, 0.0, 0.0, glow_=0.0, pend=0.0, dark=0.6))
    ui.append(lambda c: [star(c, 540 + 300 * math.cos(k * 2.1 + t * 0.3), 700 + 200 * math.sin(k * 1.7 + t * 0.4), 12, t, WHITE, 0.6) for k in range(5)])
    if u > still:
        SCR.append(lambda c: text_out(c, "…STILLE…", 540, 840, 90 * pop_in(u, still), rgb("C9D6FF"), sw=12))
    else:
        SCR.append(lambda c: wobble_text(c, "BLITZ!", 540, 840, 160 * pop_in(u, 0.0), WHITE, t, sw=18))
    label(u, t, still, "EIN BLITZ…", "UND DANN STILLE.", rgb("C9D6FF"))
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[13] + 0.05, 0.6), lambda c: vignette(c, (0, 0, 0.1), 0.6)],
                cam=dict(z=lerp(0.85, 0.95, eio(prog(u, 0, d))), fx=540, fy=1000))


def S14(t, u, d):
    """Bob wacht auf: wieder 10! Mama-Umarmung, dann Fußball mit Lena im Sonnenuntergang."""
    w, ui = [], []
    wake = F(14, 0.08); hug = F(14, 0.38); ball = F(14, 0.62)
    if u < hug:
        w.append(lambda c: bob_room(c, t, night=0.0))
        jump = abs(math.sin(t * 9)) * 120 * (u > wake + 0.6)
        p = in_bed_aged(w, t, 10, look=(0, -0.3), mouth="grin", ma=1.3, happy=u > wake + 0.4, arm_l=-2.5, arm_r=2.5)
        p["y"] -= jump + 40
        badge(u, wake, 10, col=GREEN)
        SCR.append(lambda c: wobble_text(c, "WIEDER 10!", 540, 1450, 140 * pop_in(u, wake + 0.3), GREEN, t, sw=18))
        cam = dict(z=1.05, fx=420, fy=1100)
    elif u < ball:
        w.append(lambda c: bob_room(c, t, night=0.0))
        k = eo(prog(u, hug, hug + 0.4))
        pm = mama(x=640, y=FLOOR + 40, s=0.5, look=(-1, 0.3), mouth="smile", happy=True, arm_l=-0.4, arm_r=0.3 + 1.7 * k, mirror=True, blush=1.0)
        pb = abob(10, x=lerp(260, 470, k), y=FLOOR + 40, s=0.42, look=(1, -0.3), mouth="grin", happy=True, arm_l=-0.3, arm_r=0.3 + 1.8 * k, t=t)
        w.append(A(pb)); w.append(MA_(pm, 0.0))
        ui.append(lambda c: hearts_burst(c, t, ST[14] + hug + 0.3, 560, 900, 9))
        SCR.append(lambda c: wobble_text(c, "MAMA!", 540, 820, 140 * pop_in(u, hug + 0.2), PINK, t, sw=18))
        cam = dict(z=1.0, fx=520, fy=1100)
    else:
        def bg(c):
            park_bg(c, t)
            c.rectangle(-900, -900, W + 1800, H + 1800); c.set_source_rgba(1, 0.55, 0.2, 0.28); c.fill()
        w.append(bg)
        bxp = lerp(320, 760, (math.sin(t * 3) + 1) / 2); byp = FLOOR - 40 - 200 * abs(math.sin(t * 6))
        pb = abob(10, x=280, y=FLOOR + 40, s=0.42, look=(1, -0.3), mouth="grin", happy=True, arm_l=-2.0, arm_r=2.0, t=t)
        walk(pb, t, 14, 0.5)
        pl = lena(x=820, y=FLOOR + 40, s=0.4, look=(-1, -0.3), mouth="grin", happy=True, mirror=True)
        walk(pl, t + 0.5, 14, 0.5)
        w.append(A(pb)); w.append(X(pl))
        w.append(lambda c: football(c, bxp, byp, 36, t * 15))
        ui.append(lambda c: confetti(c, t, ST[14] + ball + 0.3))
        SCR.append(lambda c: wobble_text(c, "TOR!", 540, 820, 150 * pop_in(u, ball + 0.3), YEL, t, sw=18))
        cam = dict(z=0.9, fx=540, fy=1120)
    label(u, t, wake, "BOB WACHT AUF…", "ER IST WIEDER 10!", GREEN)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[14] + hug, 0.1), lambda c: flash(c, t, ST[14] + ball, 0.1)], cam=cam)


def S15(t, u, d):
    """TWIST: Opa saust auf dem Skateboard vorbei – zehn Jahre jünger, zwinkert."""
    w, ui = [], []
    zoom = F(15, 0.3); younger = F(15, 0.7)
    w.append(lambda c: street_bg(c, t * 40))
    q = prog(u, zoom, zoom + 1.6)
    ox = lerp(-300, 1500, q) if u < younger else lerp(1300, 560, eo(prog(u, younger, younger + 0.6)))
    po = papa(x=ox, y=FLOOR - 40, s=0.46, look=(1 if u < younger else -0.5, -0.2), mouth="grin", happy=False, ma=1.2,
              arm_l=-2.2, arm_r=2.2 + 0.3 * math.sin(t * 10), rot=0.08 * math.sin(t * 6), mirror=u > younger)
    po["body"] = rgb("5D6D7E")
    wink_on = u > younger + 0.8 and math.sin(t * 4) > 0.2
    if wink_on:
        po["blink"] = 0.12
    w.append(lambda c: skateboard(c, ox, FLOOR - 20, 0.08 * math.sin(t * 6), 0.9, t))
    w.append(lambda c: draw_papa(c, po, 0.7, 1.0))
    hx, hy = head_pos(po)
    w.append(lambda c: (c.save(), c.translate(hx, hy - 120 * po["s"]), c.rotate(math.pi * (u > younger)), rrect(c, -110 * po["s"] * 1.6, -40 * po["s"] * 1.6, 220 * po["s"] * 1.6, 70 * po["s"] * 1.6, 20), fill_out(c, BLUE, 6),
                        rrect(c, 60 * po["s"] * 1.6, 0, 130 * po["s"] * 1.6, 24 * po["s"] * 1.6, 10), fill_out(c, BLUE, 5), c.restore()))
    pb = abob(10, x=330, y=FLOOR + 100, s=0.42, look=(1 if ox > 330 else -1, -0.2), mouth="o", ma=1.6, es=1.4, brow_up=40,
              arm_l=-0.3 - 2.2 * (u > zoom + 0.5), arm_r=0.3 + 2.2 * (u > zoom + 0.5), t=t)
    w.append(A(pb))
    if zoom < u < younger:
        ui.append(lambda c: speed_lines(c, t, 0.5, cx=ox, cy=FLOOR - 300))
        SCR.append(lambda c: wobble_text(c, "JUHUUU!", 540, 820, 140 * pop_in(u, zoom), YEL, t, sw=18))
    if u > younger:
        SCR.append(lambda c: wobble_text(c, "OPA?!", 330, 820, 150 * pop_in(u, younger), RED, t, sw=18))
        SCR.append(lambda c: say(c, 720, 1000, ["Danke, Bob!", "*zwinker*"], pop_in(u, younger + 0.8), tail=(-0.1, 1), size=60, col=rgb("FFF3B0")))
        cnt = int(round(lerp(80, 70, prog(u, younger, younger + 0.8))))
        SCR.append(lambda c: age_badge(c, cnt, max(0.001, eback(prog(u, younger, younger + 0.3))), 820, 640, GREEN))
    label(u, t, younger, "DOCH AM NÄCHSTEN MORGEN…", "OPA IST 10 JAHRE JÜNGER!", RED, a_size=84, b_size=88)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[15] + younger, 0.12)],
                cam=dict(z=lerp(0.85, 1.0, eio(prog(u, younger, d))), fx=lerp(540, 520, eio(prog(u, younger, d))), fy=1100,
                         rot=0.02 * math.sin(t * 30) * (younger < u < younger + 0.5)))


def S16(t, u, d):
    schreib = F(16, 0.55)
    folge = F(16, 0.82)
    w = [lambda c: (attic(c, t, night=0.5, lamp=1.0), grand_clock(c, 860, FLOOR, 0.8, t, t * 2, t * 0.2, glow_=0.5))]
    kq = prog(u, 0, 0.3)

    def endcard(c):
        c.set_source_rgba(0.04, 0.08, 0.15, 0.72 * kq); c.paint()
        s1 = max(0.001, eback(prog(u, 0.05, 0.35)))
        text_out(c, "Was würdest DU", 540, 430, 86 * s1, WHITE, sw=14)
        text_out(c, "mit 10 Jahren mehr", 540, 550, 80 * s1, rgb("FFB36B"), sw=14)
        text_out(c, "machen?", 540, 680, 112 * s1, YEL, sw=16)
        s2 = max(0.001, eback(prog(u, 0.4, 0.7)))
        pk = abob(10, x=330, y=1260, s=0.3 * s2, look=(0.5, -0.2), mouth="grin", ma=1.3, happy=True, arm_l=-0.3, arm_r=2.3, t=t)
        draw_aged(c, pk)
        po = abob(70, x=750, y=1260, s=0.3 * s2 / 1.15, look=(-0.5, -0.2), mouth="smile", arm_l=-0.3, arm_r=0.5, cane=True, t=t)
        draw_aged(c, po)
        text_out(c, "Schreib's in die Kommentare!", 540, 1360, 56 * max(0.001, eback(prog(u, schreib, schreib + 0.3))), YEL)
        s4 = max(0.001, eback(prog(u, folge, folge + 0.3)))
        pul = 1 + 0.06 * math.sin(max(0, u - folge - 0.3) * 8)
        c.save(); c.translate(540, 1500); c.scale(s4 * pul, s4 * pul)
        rrect(c, -330, -75, 660, 150, 75); fill_out(c, RED, 8)
        c.restore()
        text_out(c, "+ Folge Bob", 540, 1525, 72 * s4 * pul, WHITE, sw=10)
    return dict(world=w, ui=[], cam=dict(z=0.85, fx=540, fy=1100), post=[endcard])


FNS = [S0, S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16]
IMPACTS += [(FA(0, 0.3), 0.4), (FA(2, 0.35), 0.3), (FA(3, 0.55), 0.3), (FA(4, 0.7), 0.5), (FA(6, 0.7), 0.3),
            (FA(8, 0.3), 0.3), (FA(12, 0.55), 0.4), (FA(13, 0.0), 0.6), (FA(15, 0.7), 0.5)]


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
        os.makedirs("stills47", exist_ok=True)
        for ts in sys.argv[2:]:
            render_png(float(ts), f"stills47/f_{float(ts):05.2f}.png")
    elif sys.argv[1] == "st":
        print(ST, DUR)
    else:
        render_range(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
