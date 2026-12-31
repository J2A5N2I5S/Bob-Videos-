#!/usr/bin/env python3
"""Was wäre, wenn Bob eine Woche lang alles rückwärts sprechen muss – und Kevin versteht ihn als Einziger? (>60 s)

Neu: Buchstaben fliegen rückwärts aus dem Mund (Strahlen-Hintergrund), Frühstücksecke mit Streifentapete,
Sonnenaufgangs-Rundfenster und Wandkalender MONTAG, fallende Kaffeetasse mit Scherben + Kaffee-Platsch,
Arztpraxis (Sehtafel, Liege, Rotkreuz-Schrank, Doktor mit Stirnspiegel + Stethoskop, Lichtkegel in Bobs Hals),
blaues Klassenzimmer mit Rechen-Tafel und lachenden Kindern in Bänken, Sieben-Stockwerke-Torte mit Kerzen,
Parkbank im Abendrot mit Laterne, Kevins Geheimbuch (Rückwärts-Lexikon), Schulhof-Fahrrad-Klau,
Schulradio-Studio (Schaumstoff-Wand, ON-AIR-Lampe, Mischpult, Mikrofon, Kassettenrekorder mit drehenden
Spulen), Schulhof-Lautsprecher mit Schallwellen, Mitternachts-Uhr + Feuerwerk.
Twist: Am nächsten Morgen spricht Kevin rückwärts – und nur Bob versteht ihn."""
import sys, os, math, random, subprocess
import cairo
import bob as B
from bob import (W, H, FPS, FLOOR, rgb, clamp, lerp, prog, eo, ei, eio, eback, bob, walk, draw_bob,
                 sparkle, heart, text_out, rrect, fill_out, line, background, head_pos, hearts_burst,
                 star, OUT, WHITE, YEL, GOLD, GOLD2, GREEN, GREY, RED, BLUE, PINK, TEAR, SKIN, FONT)
from bob12 import vignette
from bob13 import flash
from bob14 import say, pop_in, wobble_text
from bob25 import lerp_c
from bob35 import puff
from bob41 import speed_lines, mama, draw_mama
from bob44 import glow
from bob60 import sky, cloud, town, hand, kevin, lena, mia, tom, ali, night_sky, table, big_clock, KEV, LENA, MIA, TOM, ALI, WOOD, WOOD2
from bob61 import school, silhouette, SH
from bob37 import bicycle
from bob33 import bench3, streetlamp
from bob19 import bakery_bg, bakery_counter
from bob31 import chef
from bob59 import burst, FWC
from bob62 import confetti
from bob63 import mug, plate, park

try:
    from vo64_segments import SEGS
except Exception:
    SEGS = [(i * 4.0, i * 4.0 + 3.8) for i in range(18)]

NS = len(SEGS)
PADS = [0.5] * (NS - 1) + [1.8]
VO_DELAY = 0.05
ST = [0.0]
for (a, b), pd in zip(SEGS, PADS):
    ST.append(round(ST[-1] + (b - a) + pd, 2))
DUR = ST[-1]


def F(i, f):
    return VO_DELAY + f * (SEGS[i][1] - SEGS[i][0])


def FA(i, f):
    return ST[i] + F(i, f)


def V(i, v):
    """lokale Szenenzeit zu einem Zeitstempel v im Voiceover."""
    return VO_DELAY + (v - SEGS[i][0])


def VA(i, v):
    return ST[i] + V(i, v)


def D(p):
    return lambda c: draw_bob(c, p)


COFFEE = rgb("6B3E26"); MINT = rgb("CFEFE6"); NAVY = rgb("23305A"); FOAM = rgb("1A2446")
LETTER_COLS = [YEL, PINK, rgb("4ECDC4"), rgb("FF9F43"), rgb("C7B5FF"), GREEN]


# ------------------------------------------------------------------ Requisiten
def rays_bg(c, t, c1=rgb("6C5CE7"), c2=rgb("8E7CFF")):
    c.rectangle(-3000, -3000, W + 6000, H + 6000); c.set_source_rgb(*c1); c.fill()
    cx, cy = 540, 1000
    for k in range(18):
        a0 = k * 2 * math.pi / 18 + t * 0.25
        c.new_path(); c.move_to(cx, cy)
        c.line_to(cx + math.cos(a0) * 4000, cy + math.sin(a0) * 4000)
        c.line_to(cx + math.cos(a0 + 0.17) * 4000, cy + math.sin(a0 + 0.17) * 4000); c.close_path()
        c.set_source_rgb(*c2); c.fill()
    glow(c, cx, cy, 700, (1, 0.95, 0.8), 0.35)


def flying_letters(c, word, x0, y0, u, t0, t, dirn=-1, s=1.0, spread=1.0, seed=3):
    """Buchstaben fliegen aus dem Mund (x0,y0) in Richtung dirn, drehen sich und schrumpfen nicht."""
    if u < t0:
        return
    r = random.Random(seed)
    for k, ch in enumerate(word):
        tk = t0 + k * 0.09
        if u < tk:
            continue
        q = min(1.0, (u - tk) / 1.2)
        qq = eo(q)
        x = x0 + dirn * (140 + k * 95) * qq * spread
        y = y0 - 260 * qq * spread + 40 * math.sin(k * 1.7 + t * 3) - 80 * math.sin(math.pi * q) * r.uniform(0.5, 1.2)
        c.save(); c.translate(x, y); c.rotate(dirn * (0.4 * math.sin(t * 4 + k) + (1 - qq) * 3))
        sc = max(0.001, s * eback(min(1, (u - tk) / 0.25)))
        c.scale(sc, sc)
        text_out(c, ch, 0, 28, 110, LETTER_COLS[k % len(LETTER_COLS)], sw=12)
        c.restore()


def breakfast_room(c, t):
    c.rectangle(-2000, -2000, W + 4000, FLOOR + 2000); c.set_source_rgb(*rgb("FFE8A3")); c.fill()
    for k in range(-20, 30):
        c.rectangle(k * 120, -2000, 50, FLOOR + 2000); c.set_source_rgba(1, 0.75, 0.4, 0.35); c.fill()
    # Sockelleiste
    c.rectangle(-2000, FLOOR - 260, W + 4000, 260); c.set_source_rgb(*rgb("8FC9A8")); c.fill()
    line(c, [(-2000, FLOOR - 260), (W + 2000, FLOOR - 260)], 6)
    # Rundfenster mit Sonnenaufgang
    c.save(); c.new_path(); c.arc(820, 560, 190, 0, 2 * math.pi); c.clip()
    g = cairo.LinearGradient(0, 370, 0, 750); g.add_color_stop_rgb(0, 1, 0.55, 0.45); g.add_color_stop_rgb(1, 1, 0.88, 0.55)
    c.rectangle(600, 350, 440, 420); c.set_source(g); c.fill()
    c.new_path(); c.arc(820, 700 - 40 * math.sin(min(1, t * 0.1)), 80, 0, 2 * math.pi); c.set_source_rgb(*YEL); c.fill()
    c.rectangle(600, 690, 440, 100); c.set_source_rgb(*rgb("6FB36F")); c.fill()
    c.restore()
    c.new_path(); c.arc(820, 560, 190, 0, 2 * math.pi); c.set_source_rgb(*WOOD2); c.set_line_width(26); c.stroke()
    line(c, [(820, 370), (820, 750)], 10, WOOD2); line(c, [(630, 560), (1010, 560)], 10, WOOD2)
    # Wandkalender
    rrect(c, 140, 420, 230, 280, 14); fill_out(c, WHITE, 7)
    rrect(c, 140, 420, 230, 80, 14); fill_out(c, RED, 7)
    text_out(c, "MONTAG", 255, 478, 44, WHITE, sw=0)
    text_out(c, "1", 255, 650, 130, OUT, sw=0)
    # Hängelampe
    line(c, [(540, -600), (540, 300)], 6)
    c.new_path(); c.move_to(450, 380); c.line_to(630, 380); c.line_to(580, 300); c.line_to(500, 300); c.close_path(); fill_out(c, RED, 6)
    glow(c, 540, 420, 220, (1, 0.9, 0.5), 0.5)
    # Boden
    c.rectangle(-2000, FLOOR, W + 4000, 3000); c.set_source_rgb(*rgb("C98E5A")); c.fill()
    for k in range(-20, 30):
        line(c, [(k * 160, FLOOR), (k * 160 - 300, FLOOR + 900)], 4, rgb("A8734A"))
    line(c, [(-2000, FLOOR), (W + 2000, FLOOR)], 7)


def coffee_splash(c, x, y, u, t0, t):
    q = prog(u, t0, t0 + 0.5)
    if q <= 0:
        return
    c.new_path(); c.save(); c.translate(x, y); c.scale(150 * eo(q), 36 * eo(q)); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore()
    c.set_source_rgb(*COFFEE); c.fill()
    r = random.Random(7)
    for k in range(10):
        an = -math.pi * r.uniform(0.1, 0.9); v = r.uniform(150, 320)
        qq = prog(u, t0, t0 + 0.7)
        dx = x + math.cos(an) * v * qq; dy = y + math.sin(an) * v * qq + 500 * qq * qq
        if qq < 1:
            c.new_path(); c.arc(dx, dy, 14, 0, 2 * math.pi); c.set_source_rgba(*COFFEE, 1 - qq); c.fill()
    # Scherben
    for k in range(5):
        an = -math.pi * (0.15 + 0.7 * k / 4); v = 260
        qq = eo(prog(u, t0, t0 + 0.6))
        sx = x + math.cos(an) * v * qq; sy = y + math.sin(an) * 120 * math.sin(math.pi * qq)
        c.save(); c.translate(sx, sy); c.rotate(k + qq * 5)
        c.new_path(); c.move_to(-26, 0); c.line_to(10, -30); c.line_to(30, 14); c.close_path(); fill_out(c, RED, 5)
        c.restore()


def doctor_room(c, t):
    c.rectangle(-2000, -2000, W + 4000, FLOOR + 2000); c.set_source_rgb(*MINT); c.fill()
    c.rectangle(-2000, FLOOR - 380, W + 4000, 380); c.set_source_rgb(*rgb("A8DCCB")); c.fill()
    line(c, [(-2000, FLOOR - 380), (W + 2000, FLOOR - 380)], 6)
    # Sehtafel
    rrect(c, 760, 300, 330, 520, 12); fill_out(c, WHITE, 8)
    rows = [("E", 120), ("F P", 84), ("T O Z", 62), ("L P E D", 46), ("B O B !", 34)]
    y = 420
    for txt, sz in rows:
        text_out(c, txt, 925, y, sz, OUT, sw=0); y += sz + 30
    line(c, [(800, 760), (1050, 760)], 4, RED)
    # Rotkreuz-Schrank
    rrect(c, -40, 380, 300, 420, 14); fill_out(c, WHITE, 8)
    line(c, [(110, 380), (110, 800)], 5)
    c.rectangle(60, 500, 100, 34); c.set_source_rgb(*RED); c.fill()
    c.rectangle(93, 467, 34, 100); c.set_source_rgb(*RED); c.fill()
    # Liege
    rrect(c, -260, FLOOR - 330, 520, 90, 30); fill_out(c, rgb("7FB8E8"), 8)
    rrect(c, -260, FLOOR - 400, 140, 90, 30); fill_out(c, WHITE, 7)
    for lx in (-220, 220):
        line(c, [(lx, FLOOR - 240), (lx, FLOOR)], 14, GREY)
    # Boden (Fliesen)
    c.rectangle(-2000, FLOOR, W + 4000, 3000); c.set_source_rgb(*rgb("E3E8EE")); c.fill()
    for k in range(-20, 30):
        line(c, [(k * 140, FLOOR), (k * 140, FLOOR + 1200)], 3, rgb("C3CBD6"))
    for k in range(1, 8):
        line(c, [(-2000, FLOOR + k * 110), (W + 2000, FLOOR + k * 110)], 3, rgb("C3CBD6"))
    line(c, [(-2000, FLOOR), (W + 2000, FLOOR)], 7)


def doctor(c, p):
    draw_bob(c, p)
    hx, hy = head_pos(p); s = p["s"]
    # Stirnspiegel
    line(c, [(hx - 140 * s, hy - 70 * s), (hx + 140 * s, hy - 70 * s)], 10 * s / 0.5, GREY)
    c.new_path(); c.arc(hx + (30 if not p.get("mirror") else -30) * s, hy - 105 * s, 48 * s, 0, 2 * math.pi); fill_out(c, rgb("E8F4FF"), 6 * s / 0.5)
    c.new_path(); c.arc(hx + (30 if not p.get("mirror") else -30) * s, hy - 105 * s, 14 * s, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
    # Stethoskop
    by = hy + 175 * s
    c.new_path(); c.move_to(hx - 70 * s, by - 10 * s); c.curve_to(hx - 80 * s, by + 120 * s, hx + 80 * s, by + 120 * s, hx + 70 * s, by - 10 * s)
    c.set_source_rgb(*OUT); c.set_line_width(10 * s / 0.5); c.stroke()
    c.new_path(); c.arc(hx, by + 105 * s, 22 * s, 0, 2 * math.pi); fill_out(c, GREY, 5 * s / 0.5)


def flashlight(c, x, y, s, rot):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    rrect(c, -20, -18, 110, 36, 10); fill_out(c, rgb("44485A"), 5)
    c.new_path(); c.move_to(90, -26); c.line_to(130, -34); c.line_to(130, 34); c.line_to(90, 26); c.close_path(); fill_out(c, GREY, 5)
    c.restore()


def beam(c, x0, y0, x1, y1, a=1.0):
    ang = math.atan2(y1 - y0, x1 - x0); L = math.hypot(x1 - x0, y1 - y0)
    c.save(); c.translate(x0, y0); c.rotate(ang)
    c.new_path(); c.move_to(0, -10); c.line_to(L, -70); c.line_to(L, 70); c.line_to(0, 10); c.close_path()
    g = cairo.LinearGradient(0, 0, L, 0); g.add_color_stop_rgba(0, 1, 0.95, 0.6, 0.8 * a); g.add_color_stop_rgba(1, 1, 0.95, 0.6, 0.25 * a)
    c.set_source(g); c.fill()
    c.restore()
    glow(c, x1, y1, 120, (1, 0.95, 0.6), 0.6 * a)


def classroom64(c, t):
    c.rectangle(-2000, -2000, W + 4000, FLOOR + 2000); c.set_source_rgb(*rgb("BFE0F5")); c.fill()
    rrect(c, 140, 300, 800, 430, 16); fill_out(c, rgb("2F5D50"), 14)
    rrect(c, 120, 730, 840, 26, 6); fill_out(c, WOOD, 6)
    text_out(c, "7 + 5 = ?", 540, 480, 110, WHITE, sw=0)
    text_out(c, "Hausaufgabe: S. 12", 540, 640, 50, rgb("DDEEDD"), sw=0)
    # Weltkarte
    rrect(c, -380, 340, 420, 300, 10); fill_out(c, rgb("9FD7FF"), 8)
    for (x, y, rx, ry) in ((-290, 440, 70, 50), (-160, 420, 90, 40), (-100, 540, 50, 60), (-260, 560, 40, 30)):
        c.new_path(); c.save(); c.translate(x, y); c.scale(rx, ry); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); fill_out(c, rgb("7CC46A"), 4)
    # Uhr
    c.new_path(); c.arc(1150, 420, 80, 0, 2 * math.pi); fill_out(c, WHITE, 8)
    line(c, [(1150, 420), (1150, 365)], 8); line(c, [(1150, 420), (1190, 440)], 10)
    c.rectangle(-2000, FLOOR, W + 4000, 3000); c.set_source_rgb(*rgb("B98A5E")); c.fill()
    line(c, [(-2000, FLOOR), (W + 2000, FLOOR)], 7)


def school_desk(c, x, y, w=300):
    rrect(c, x - w / 2, y - 20, w, 40, 10); fill_out(c, WOOD, 7)
    rrect(c, x - w / 2 + 20, y + 20, w - 40, 200, 8); fill_out(c, rgb("D9A86C"), 7)


def tower_cake(c, x, base, s, t, build=1.0):
    """Sieben-Stockwerke-Torte: Stockwerke ploppen nacheinander auf (build 0..1)."""
    cols = [rgb("FF8FB8"), rgb("FFF3E0"), rgb("8B5A3C"), rgb("FF8FB8"), rgb("C7B5FF"), rgb("FFF3E0"), rgb("FF8FB8")]
    c.save(); c.translate(x, base); c.scale(s, s)
    y = 0
    for k in range(7):
        w = 520 - k * 60; h = 130
        bk = eback(clamp(build * 7 - k))
        if bk <= 0.01:
            break
        c.save(); c.translate(0, y - h / 2); c.scale(bk, bk)
        rrect(c, -w / 2, -h / 2, w, h, 26); fill_out(c, cols[k], 8)
        # Zuckerguss-Tropfen
        c.new_path(); c.move_to(-w / 2 + 8, -h / 2 + 8)
        for j in range(8):
            xx = -w / 2 + 8 + j * (w - 16) / 8
            c.curve_to(xx + 6, -h / 2 + 50, xx + (w - 16) / 8 - 6, -h / 2 + 50, xx + (w - 16) / 8, -h / 2 + 8)
        c.line_to(w / 2 - 8, -h / 2 + 4); c.line_to(-w / 2 + 8, -h / 2 + 4); c.close_path(); c.set_source_rgb(*WHITE); c.fill()
        for j in range(5):
            c.new_path(); c.arc(-w / 2 + 40 + j * (w - 80) / 4, 20, 11, 0, 2 * math.pi); c.set_source_rgb(*LETTER_COLS[(j + k) % 6]); c.fill()
        c.restore()
        y -= h
    if build >= 0.99:
        for j in range(3):
            cx = -60 + j * 60
            rrect(c, cx - 10, y - 90, 20, 90, 6); fill_out(c, [RED, BLUE, YEL][j], 4)
            fl = 1 + 0.15 * math.sin(t * 18 + j)
            c.new_path(); c.save(); c.translate(cx, y - 108); c.scale(14, 24 * fl); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); c.set_source_rgb(*rgb("FFB020")); c.fill()
            glow(c, cx, y - 110, 50, (1, 0.8, 0.3), 0.7)
    c.restore()


def roll(c, x, y, s=1.0):
    c.new_path(); c.save(); c.translate(x, y); c.scale(1.25 * s, 0.9 * s); c.arc(0, 0, 38, 0, 2 * math.pi); c.restore(); fill_out(c, rgb("E8A85C"), 5)
    line(c, [(x - 20 * s, y - 6 * s), (x + 20 * s, y - 6 * s)], 5, rgb("B8782E"))


def dusk(c, a=1.0):
    c.rectangle(-4000, -4000, 10000, 10000); c.set_source_rgba(0.55, 0.2, 0.45, 0.35 * a); c.fill()


def secret_book(c, x, y, s, t, open_k=1.0):
    c.save(); c.translate(x, y); c.scale(s, s)
    if open_k < 0.5:
        rrect(c, -150, -200, 300, 400, 20); fill_out(c, rgb("6B3E26"), 9)
        text_out(c, "GEHEIM", 0, -40, 60, GOLD, sw=6)
        rrect(c, 120, -30, 60, 60, 10); fill_out(c, GOLD, 6)
    else:
        for sg in (-1, 1):
            c.new_path(); c.move_to(0, -190); c.curve_to(sg * 120, -220, sg * 260, -200, sg * 300, -180)
            c.line_to(sg * 300, 200); c.curve_to(sg * 260, 180, sg * 120, 170, 0, 200); c.close_path(); fill_out(c, rgb("FFF7E0"), 8)
        line(c, [(0, -190), (0, 200)], 6)
        text_out(c, "RÜCKWÄRTS-", -150, -120, 36, RED, sw=0)
        text_out(c, "LEXIKON", -150, -75, 36, RED, sw=0)
        for k, (a_, b_) in enumerate((("OLLAH", "HALLO"), ("EKNAD", "DANKE"), ("DNUERF", "FREUND"))):
            text_out(c, a_, -150, 0 + k * 65, 38, OUT, sw=0)
            text_out(c, b_, 150, -100 + k * 90 + 60, 40, rgb("2E86DE"), sw=0)
        text_out(c, "= ?", 150, -110, 40, GREY, sw=0)
    c.restore()


def radio_studio(c, t, onair=1.0):
    c.rectangle(-2000, -2000, W + 4000, FLOOR + 2000); c.set_source_rgb(*NAVY); c.fill()
    # Schaumstoff-Wand
    for i in range(-14, 22):
        for j in range(-6, 16):
            x = i * 90; y = j * 90
            c.new_path(); c.move_to(x, y); c.line_to(x + 90, y); c.line_to(x + 45, y + 70 if (i + j) % 2 else y + 30); c.close_path()
            c.set_source_rgb(*FOAM); c.fill()
    # ON AIR
    rrect(c, 120, 560, 420, 140, 30); fill_out(c, lerp_c(rgb("5A2030"), RED, onair), 9)
    text_out(c, "ON AIR", 330, 660, 90, lerp_c(rgb("C08080"), WHITE, onair), sw=0)
    if onair > 0.1:
        glow(c, 330, 630, 380, (1, 0.25, 0.3), 0.6 * onair * (0.8 + 0.2 * math.sin(t * 6)))
    # Plakat "SCHULRADIO"
    rrect(c, 760, 560, 300, 200, 14); fill_out(c, YEL, 7)
    text_out(c, "SCHUL-", 910, 640, 54, OUT, sw=0); text_out(c, "RADIO", 910, 705, 54, OUT, sw=0)
    c.rectangle(-2000, FLOOR - 350, W + 4000, 3000); c.set_source_rgb(*rgb("2A2D3A")); c.fill()


def studio_desk(c, t):
    rrect(c, -600, FLOOR - 420, W + 1200, 70, 12); fill_out(c, WOOD, 8)
    c.rectangle(-2000, FLOOR - 350, W + 4000, 3000); c.set_source_rgb(*rgb("3A3F55")); c.fill()
    line(c, [(-2000, FLOOR - 350), (W + 2000, FLOOR - 350)], 7)
    # Mischpult
    rrect(c, -340, FLOOR - 520, 460, 110, 16); fill_out(c, rgb("44485A"), 7)
    for k in range(7):
        x = -300 + k * 60
        line(c, [(x, FLOOR - 500), (x, FLOOR - 430)], 6, rgb("1E1E2A"))
        yy = FLOOR - 470 + 25 * math.sin(t * 2 + k)
        rrect(c, x - 14, yy - 10, 28, 20, 5); fill_out(c, LETTER_COLS[k % 6], 3)


def microphone(c, x, base, s, t, h=260):
    c.save(); c.translate(x, base - h); c.scale(s, s)
    line(c, [(0, 0), (0, h / s)], 14, rgb("44485A"))
    rrect(c, -90, h / s - 30, 180, 30, 10); fill_out(c, rgb("44485A"), 6)
    rrect(c, -55, -170, 110, 190, 55); fill_out(c, GREY, 8)
    for k in range(5):
        line(c, [(-45, -140 + k * 30), (45, -140 + k * 30)], 4, rgb("6A6A88"))
    c.restore()


def cassette_deck(c, x, y, s, t, spin=0.0, rev=False, btn=0):
    """Kassettenrekorder: (x, y) = Mitte. spin = Drehwinkel der Spulen."""
    c.save(); c.translate(x, y); c.scale(s, s)
    rrect(c, -280, -170, 560, 340, 30); fill_out(c, rgb("D7DEE8"), 9)
    rrect(c, -230, -120, 460, 170, 18); fill_out(c, rgb("2A2D3A"), 7)
    # Kassette im Fenster
    rrect(c, -200, -100, 400, 130, 12); fill_out(c, rgb("F2B632"), 5)
    rrect(c, -110, -70, 220, 60, 10); fill_out(c, rgb("6B3E26"), 4)
    for sx in (-120, 120):
        c.save(); c.translate(sx, -40)
        c.new_path(); c.arc(0, 0, 44, 0, 2 * math.pi); fill_out(c, WHITE, 5)
        c.rotate(spin)
        for k in range(6):
            a0 = k * math.pi / 3
            line(c, [(math.cos(a0) * 12, math.sin(a0) * 12), (math.cos(a0) * 36, math.sin(a0) * 36)], 6)
        c.new_path(); c.arc(0, 0, 10, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
        c.restore()
    # Tasten: Aufnahme (rot), Play, Rückwärts
    for k in range(3):
        bx = -150 + k * 150
        down = 8 if btn == k + 1 else 0
        rrect(c, bx - 55, 80 + down, 110, 60, 12); fill_out(c, [RED, rgb("7CC46A"), rgb("4A90E2")][k], 6)
        c.new_path()
        if k == 0:
            c.arc(bx, 110 + down, 16, 0, 2 * math.pi)
        elif k == 1:
            c.move_to(bx - 14, 92 + down); c.line_to(bx + 18, 110 + down); c.line_to(bx - 14, 128 + down); c.close_path()
        else:
            c.move_to(bx + 22, 92 + down); c.line_to(bx - 4, 110 + down); c.line_to(bx + 22, 128 + down); c.close_path()
            c.move_to(bx + 2, 92 + down); c.line_to(bx - 24, 110 + down); c.line_to(bx + 2, 128 + down); c.close_path()
        c.set_source_rgb(*WHITE); c.fill()
    c.restore()


def loudspeaker(c, x, base, s, t, blast=0.0, h=900):
    top = base - h * s
    rrect(c, x - 14 * s, top, 28 * s, h * s, 10 * s); fill_out(c, rgb("8A8FA8"), 6)
    sh = 6 * math.sin(t * 60) * blast
    for k, dy in enumerate((-60, 90)):
        c.save(); c.translate(x + sh, top + dy * s); c.scale(s, s)
        c.new_path(); c.move_to(0, -30); c.line_to(-170, -100); c.line_to(-170, 100); c.line_to(0, 30); c.close_path(); fill_out(c, rgb("C9D2E0"), 7)
        c.new_path(); c.save(); c.scale(0.3, 1); c.arc(-566, 0, 100, 0, 2 * math.pi); c.restore(); fill_out(c, rgb("44485A"), 6)
        c.restore()
        if blast > 0.01:
            for j in range(4):
                q = (t * 2.5 + j / 4) % 1
                r = (60 + q * 380) * s
                c.new_path(); c.arc(x - 190 * s, top + dy * s, r, math.pi - 0.6, math.pi + 0.6)
                c.set_source_rgba(1, 1, 1, 0.8 * (1 - q) * blast); c.set_line_width(10 * s); c.stroke()


def midnight_town(c, t):
    town(c, t, night=1.0)
    r = random.Random(9)
    for k in range(40):
        sparkle(c, r.uniform(-500, 1600), r.uniform(-400, 700), 10 + 5 * math.sin(t * 3 + k), 0.7)


# ------------------------------------------------------------------ Bild-Helfer
CAPTIONS_RAW = [
    "Jedes Wort kommt *rückwärts* raus?!",
    "*Guten Morgen* … *NEGROM NETUG!*",
    "Mama lässt die *Tasse* fallen – *KLIRR!*",
    "Der Doktor: *„Eine Woche.“*",
    "Die *ganze Klasse* lacht ihn aus!",
    "*Brötchen?* Nein – *Torte* mit *7 Stockwerken!*",
    "*Ganz allein.* Keiner versteht ihn.",
    "*„Ollah, Bob.“*",
    "*KEVIN* versteht *jedes Wort!*",
    "Rückwärts ist Kevins *Geheimsprache!*",
    "*Danke* wird zu: *„Bob schenkt mir sein Fahrrad!“*",
    "Ab ins *Schulradio!*",
    "Band *rückwärts* abspielen: *„KEVIN LÜGT!“*",
    "*„Ich wollte nur, dass mich jemand braucht.“*",
    "*„Dnuerf“* heißt *FREUND.*",
    "*Mitternacht* – Bob spricht wieder *normal!*",
    "Jetzt spricht *KEVIN* rückwärts!",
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
    y = max(y, 700)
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


def day_badge(c, u, t, txt, col=RED):
    s = eback(prog(u, 0.05, 0.4))
    if s <= 0.01:
        return
    c.save(); c.translate(850, 640); c.rotate(0.12 + 0.04 * math.sin(t * 5)); c.scale(s, s)
    rrect(c, -170, -60, 340, 120, 30); fill_out(c, col, 8)
    text_out(c, txt, 0, 22, fit(txt, 62, 300), WHITE, sw=8)
    c.restore()


# ------------------------------------------------------------------ Szenen
def S0(t, u, d):
    """Hook: Bob groß, Buchstaben fliegen rückwärts aus dem Mund."""
    w, ui = [], []
    w.append(lambda c: rays_bg(c, t))
    talk = u > 0.15
    p = bob(x=540, y=FLOOR + 80, s=0.75, t=t, mouth="o" if (talk and (u * 6) % 1 < 0.55) else "grin", es=1.0 + 0.4 * (u > V(0, 2.88)),
            brow_up=40 * (u > V(0, 2.88)), look=(-0.6, 0), arm_l=-0.3, arm_r=2.3 if u > V(0, 2.88) else 0.3)
    w.append(D(p))
    hx, hy = head_pos(p)
    ui.append(lambda c: flying_letters(c, "OLLAH", hx - 40, hy + 60, u, 0.25, t, -1, 1.0, seed=1))
    ui.append(lambda c: flying_letters(c, "SÄWKCÜR", hx + 40, hy + 60, u, V(0, 2.88), t, 1, 0.7, 0.62, seed=2))
    if u > V(0, 4.68):
        SCR.append(lambda c: day_badge(c, u - V(0, 4.68), t, "7 TAGE!", RED))
    label(u, t, F(0, 0.3), "WAS WÄRE, WENN…", "…DU NUR NOCH RÜCKWÄRTS SPRICHST?!", YEL, b_size=78)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.75, 0.9, eio(prog(u, 0, d))), fx=540, fy=lerp(1000, 950, eio(prog(u, 0, d)))))


def S1(t, u, d):
    """Frühstück: Bob will Guten Morgen sagen – NEGROM NETUG!"""
    w, ui = [], []
    gm = V(1, 9.04); lg = V(1, 11.36); neg = V(1, 12.08)
    w.append(lambda c: breakfast_room(c, t))
    p = bob(x=200, y=FLOOR + 40, s=0.55, t=t, mouth="o" if u > neg else ("smile" if u < gm else "line"), es=1.0 + 0.5 * (u > neg),
            brow_up=40 * (u > neg), look=(1, 0), arm_l=-0.3, arm_r=2.2 if gm < u < neg else 0.3)
    w.append(D(p))
    w.append(lambda c: table(c, 600, FLOOR - 220, 520))
    w.append(lambda c: plate(c, 520, FLOOR - 235, 0.55, 0))
    w.append(lambda c: mug(c, 720, FLOOR - 228, 0.5, rgb("4ECDC4")))
    mp = mama(x=960, y=FLOOR + 40, t=t, look=(-1, 0), mirror=True, mouth="smile" if u < neg else "o", es=1.0 + 0.4 * (u > neg), arm_l=-0.3, arm_r=1.6)
    w.append(lambda c: draw_mama(c, mp))
    mhx, mhy = hand(mp, 1)
    w.append(lambda c: mug(c, mhx - 10, mhy + 50, 0.5, RED))
    hx, hy = head_pos(p)
    if gm < u < neg:
        ui.append(lambda c: say(c, hx + 170, hy - 260, ["Guten", "Morgen!"], pop_in(u, gm, 0.2), (-0.4, 1), size=62))
    if u > neg:
        ui.append(lambda c: say(c, hx + 210, hy - 270, ["NEGROM", "NETUG!"], pop_in(u, neg, 0.2), (-0.5, 1), size=80, col=YEL))
        ui.append(lambda c: flying_letters(c, "GUTEN", hx, hy + 50, u, neg + 0.2, t, -1, 0.6, 0.6, seed=4))
        IMPACTS.append((VA(1, 12.08), 0.4))
    SCR.append(lambda c: day_badge(c, u, t, "MONTAG", rgb("2E86DE")))
    label(u, t, neg, "MONTAGMORGEN…", "NEGROM NETUG?!", YEL)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.88, 0.98, eio(prog(u, 0, d))), fx=lerp(600, 560, eio(prog(u, 0, d))), fy=lerp(1200, 1220, eio(prog(u, 0, d)))))


def S2(t, u, d):
    """Mama lässt die Tasse fallen – KLIRR."""
    w, ui = [], []
    drop = V(2, 14.72); klirr = V(2, 16.0)
    w.append(lambda c: breakfast_room(c, t))
    mp = mama(x=620, y=FLOOR + 40, t=t, look=(-1, 0.2), mirror=True, mouth="o", es=1.5, brow_up=50, arm_l=-2.2 if u > drop else -0.3,
              arm_r=lerp(1.6, 2.4, prog(u, drop, drop + 0.3)), s=0.6)
    w.append(lambda c: draw_mama(c, mp))
    mhx, mhy = hand(mp, 1)
    q = prog(u, drop, klirr)
    if u < klirr:
        mx = lerp(mhx - 10, mhx - 120, q); my = lerp(mhy + 50, FLOOR + 40, ei(q))
        w.append(lambda c: mug(c, mx, my, 0.6, RED) if q <= 0 else (c.save(), c.translate(mx, my - 50), c.rotate(q * 7), c.translate(0, 50), mug(c, 0, 0, 0.6, RED), c.restore()))
        if q > 0:
            ui.append(lambda c: [c.new_path() or c.arc(mx + 20 * k, my - 120 - 60 * k * q, 12, 0, 2 * math.pi) or (c.set_source_rgba(*COFFEE, 0.9), c.fill()) for k in range(3)])
    else:
        ui.append(lambda c: coffee_splash(c, mhx - 120, FLOOR + 40, u, klirr, t))
        SCR.append(lambda c: WT(c, "KLIRR!", 540, 780, 170 * pop_in(u, klirr, 0.12), RED, t, sw=18))
        IMPACTS.append((VA(2, 16.0), 0.7))
    p = bob(x=180, y=FLOOR + 40, s=0.5, t=t, mouth="frown", es=1.1, look=(1, 0.3), arm_l=-0.3, arm_r=0.3, rot=-0.05)
    w.append(D(p))
    label(u, t, klirr - 0.3, "MAMA ERSCHRICKT…", "KLIRR!", RED)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[2] + klirr, 0.15)],
                cam=dict(z=lerp(0.95, 1.05, eio(prog(u, 0, d))), fx=lerp(480, 470, prog(u, 0, d)), fy=lerp(1200, 1260, eio(prog(u, 0, d)))))


def S3(t, u, d):
    """Arztpraxis: Doktor leuchtet in Bobs Hals – 'Eine Woche'."""
    w, ui = [], []
    lt = V(3, 17.44); wk = V(3, 19.76)
    w.append(lambda c: doctor_room(c, t))
    p = bob(x=380, y=FLOOR + 40, s=0.55, t=t, mouth="o" if u < wk + 0.3 else "frown", es=1.0, look=(1, -0.2), arm_l=-0.3, arm_r=0.3,
            head_rot=-0.15 if u < wk else 0.0, ma=1.3)
    w.append(D(p))
    dp = bob(x=780, y=FLOOR + 40, s=0.55, t=t, body=rgb("5DADE2"), look=(-1, 0), mirror=True, mouth="line" if u < wk else "smile",
             arm_l=-0.3, arm_r=1.4 if u < wk + 0.2 else 2.4, brow=0.3)
    w.append(lambda c: doctor(c, dp))
    dhx, dhy = hand(dp, 1)
    bhx, bhy = head_pos(p)
    if lt < u < wk + 0.2:
        w.append(lambda c: beam(c, dhx - 60, dhy - 10, bhx + 30, bhy + 70, prog(u, lt, lt + 0.3)))
        w.append(lambda c: flashlight(c, dhx, dhy, 0.7, math.atan2(bhy + 70 - dhy, bhx + 30 - dhx)))
        ui.append(lambda c: text_out(c, "AAAH…", bhx - 60, bhy - 200, 80 * pop_in(u, lt, 0.15), WHITE, sw=10))
    if u > wk:
        dhx2, dhy2 = head_pos(dp)
        ui.append(lambda c: say(c, dhx2 - 60, dhy2 - 280, ["Eine Woche!"], pop_in(u, wk, 0.2), (0.3, 1), size=66))
        SCR.append(lambda c: day_badge(c, u - wk, t, "7 TAGE", RED))
    label(u, t, wk, "BEIM ARZT…", "EINE WOCHE LANG!", YEL)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.9, 1.0, eio(prog(u, 0, d))), fx=lerp(580, 590, eio(prog(u, 0, d))), fy=lerp(1180, 1170, eio(prog(u, 0, d)))))


def S4(t, u, d):
    """Klassenzimmer: Bob meldet sich, sagt 'FLÖWZ!' – alle lachen."""
    w, ui = [], []
    hand_up = V(4, 22.92); ans = V(4, 24.32); laugh = V(4, 26.24)
    w.append(lambda c: classroom64(c, t))
    p = bob(x=900, y=FLOOR + 40, s=0.5, t=t, mouth="grin" if u < ans else ("o" if u < laugh else "frown"), es=1.0, look=(-1, 0),
            mirror=True, arm_l=-0.3, arm_r=2.9 if hand_up < u < laugh else 0.3, blush=0.8 * (u > laugh), brow=0.6 if u > laugh else None)
    w.append(D(p))
    if u > ans:
        bhx, bhy = head_pos(p)
        ui.append(lambda c: say(c, bhx - 120, bhy - 250, ["!FLÖWZ"], pop_in(u, ans, 0.2), (0.3, 1), size=84, col=YEL))
    kids = [(lena, 60), (tom, 340), (mia, 620)]
    for k, (fn, x) in enumerate(kids):
        lgh = u > laugh + k * 0.1
        q = fn(x=x, y=FLOOR + 80 - (abs(math.sin(t * 12 + k)) * 25 if lgh else 0), s=0.42, t=t, mouth="grin" if lgh else "smile",
               happy=lgh, look=(1, 0), arm_l=-2.2 if lgh else -0.3, arm_r=0.3, rot=0.08 * math.sin(t * 14 + k) * lgh, sit=1.0)
        w.append(D(q))
        w.append(lambda c, x=x: school_desk(c, x, FLOOR + 60, 280))
        if lgh:
            ui.append(lambda c, x=x, k=k: text_out(c, "HAHA!", x + 40 * math.sin(t * 5 + k), FLOOR - 230 - 40 * k, 70, YEL, sw=10))
    if u > laugh:
        IMPACTS.append((VA(4, 26.24), 0.3))
    label(u, t, laugh, "IN DER SCHULE…", "ALLE LACHEN!", YEL)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.8, 0.86, eio(prog(u, 0, d))), fx=lerp(520, 480, eio(prog(u, 0, d))), fy=lerp(1100, 1150, prog(u, 0, d))))


def S5(t, u, d):
    """Bäcker: Brötchen bestellt – Torte mit sieben Stockwerken."""
    w, ui = [], []
    br = V(5, 28.16); tor = V(5, 29.68); sv = V(5, 30.88)
    w.append(lambda c: bakery_bg(c, t))
    w.append(lambda c: chef(c, 880, t, mood="grin" if u > tor else "smile", s=0.55, mirror=True, look=(-1, 0), arm=1.4 if u > tor else 0.0))
    w.append(lambda c: bakery_counter(c, t))
    build = prog(u, tor - 0.2, sv + 0.6)
    w.append(lambda c: tower_cake(c, 540, FLOOR - 330, 0.62, t, build))
    p = bob(x=200, y=FLOOR + 160, s=0.5, t=t, mouth="o" if u > tor else "smile", es=1.0 + 0.6 * (u > tor), brow_up=50 * (u > tor),
            look=(1, -0.8 if u > tor else 0), arm_l=-0.3 if u < tor else -2.4, arm_r=0.3 if u < tor else 2.4)
    w.append(D(p))
    if br < u < tor:
        bhx, bhy = head_pos(p)
        ui.append(lambda c: say(c, bhx + 180, bhy - 250, ["!NEHCTÖRB"], pop_in(u, br, 0.2), (-0.4, 1), size=66, col=YEL))
    if u > tor:
        SCR.append(lambda c: WT(c, "7 STOCKWERKE!", 540, 760, 130 * pop_in(u, sv, 0.15), PINK, t, sw=16)) if u > sv else None
        for k in range(7):
            if abs(u - (tor - 0.2 + (k + 0.5) * (sv + 0.8 - tor) / 7)) < 0.05:
                IMPACTS.append((ST[5] + u, 0.15))
    label(u, t, tor, "BEIM BÄCKER…", "EIN BRÖTCHEN, BITTE?", PINK, b_size=96)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.8, 0.66, eio(prog(u, tor - 0.5, d))), fx=lerp(460, 540, eio(prog(u, tor - 0.5, d))), fy=lerp(1250, 1000, eio(prog(u, tor - 0.5, d)))))


def S6(t, u, d):
    """Abendrot: Bob allein auf der Parkbank."""
    w, ui = [], []
    nobody = V(6, 35.52)
    w.append(lambda c: (park(c, t), dusk(c, 1.0)))
    w.append(lambda c: streetlamp(c, 900, t, 0.8))
    w.append(lambda c: bench3(c, 540, FLOOR + 40))
    p = bob(x=480, y=FLOOR - 40, s=0.45, t=t, sit=1.0, mouth="frown", es=0.9, look=(0, 0.7), arm_l=-0.4, arm_r=0.4, brow=0.8,
            tears=prog(u, nobody, nobody + 0.8), tt=t)
    w.append(D(p))
    if u > nobody:
        SCR.append(lambda c: [text_out(c, txt, x, y, 70, WHITE, 0.7 * pop_in(u, nobody + k * 0.3, 0.2), sw=8)
                              for k, (txt, x, y) in enumerate((("???", 230, 1050), ("Häh?", 860, 1000), ("Was?", 300, 1250)))])
    ui.append(lambda c: [B.sparkle(c, 200 + k * 230, 600 + 50 * math.sin(k * 2), 12, 0.5) for k in range(4)])
    label(u, t, nobody, "AM ABEND…", "KEINER VERSTEHT IHN.", rgb("FFB3C7"))
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.15, 0.02, 0.15), 0.4)],
                cam=dict(z=lerp(0.75, 0.95, eio(prog(u, 0, d))), fx=lerp(560, 500, eio(prog(u, 0, d))), fy=lerp(1150, 1250, eio(prog(u, 0, d)))))


def S7(t, u, d):
    """Jemand setzt sich daneben (im Schatten) – 'Ollah, Bob.'"""
    w, ui = [], []
    sit_t = V(7, 37.2); ol = V(7, 39.76)
    w.append(lambda c: (park(c, t), dusk(c, 1.2)))
    w.append(lambda c: streetlamp(c, 900, t, 0.8))
    w.append(lambda c: bench3(c, 540, FLOOR + 40))
    p = bob(x=430, y=FLOOR - 40, s=0.45, t=t, sit=1.0, mouth="frown" if u < ol else "o", es=0.9 + 0.5 * (u > ol), look=(1, 0.2) if u > ol else (0, 0.7),
            arm_l=-0.4, arm_r=0.4, brow=0.8 if u < ol else None, brow_up=40 * (u > ol))
    w.append(D(p))
    q = eo(prog(u, sit_t - 0.6, sit_t + 0.4))
    kx = lerp(1300, 680, q)
    kp = kevin(x=kx, y=FLOOR - 40 if q >= 1 else FLOOR + 40, s=0.45, t=t, sit=1.0 if q >= 1 else 0.0, look=(-1, 0), mirror=True,
               mouth="smile", arm_l=-0.3, arm_r=0.3)
    if q < 1:
        walk(kp, t, 10, 0.3)

    def dark_kev(c):
        silhouette(c, kp, SH, 1.0)
        hx, hy = head_pos(kp)
        for ex in (-45, 45):
            c.new_path(); c.arc(hx + ex * kp["s"] / 0.45 - 20, hy - 10, 13, 0, 2 * math.pi); c.set_source_rgb(*WHITE); c.fill()
    w.append(dark_kev)
    if u > ol:
        khx, khy = head_pos(kp)
        ui.append(lambda c: say(c, khx + 20, khy - 240, ["Ollah, Bob."], pop_in(u, ol, 0.2), (-0.2, 1), size=64, col=rgb("E6E6F0")))
    label(u, t, ol, "DA SETZT SICH JEMAND…", "„OLLAH, BOB.“", rgb("C7B5FF"))
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.1, 0.02, 0.15), 0.5)],
                cam=dict(z=lerp(0.9, 1.05, eio(prog(u, 0, d))), fx=560, fy=lerp(1220, 1230, prog(u, 0, d))))


def S8(t, u, d):
    """Licht an: es ist KEVIN – und er versteht jedes Wort."""
    w, ui = [], []
    kv = V(8, 41.52); vs = V(8, 42.56)
    w.append(lambda c: (park(c, t), dusk(c, 1.2)))
    w.append(lambda c: streetlamp(c, 900, t, 1.0))
    w.append(lambda c: bench3(c, 540, FLOOR + 40))
    p = bob(x=430, y=FLOOR - 40, s=0.45, t=t, sit=1.0, mouth="o", es=1.5, brow_up=55, look=(1, 0), arm_l=-2.4 if u > kv else -0.3, arm_r=0.4,
            rot=-0.12 * eo(prog(u, kv, kv + 0.3)))
    w.append(D(p))
    kp = kevin(x=680, y=FLOOR - 40, s=0.45, t=t, sit=1.0, look=(-1, 0), mirror=True, mouth="grin", arm_l=-0.3, arm_r=0.3 if u < vs else 2.6)
    w.append(D(kp))
    if u > kv:
        SCR.append(lambda c: WT(c, "KEVIN?!", 540, 760, 170 * pop_in(u, kv, 0.12), KEV, t, sw=18))
        IMPACTS.append((VA(8, 41.52), 0.6))
    if u > vs:
        khx, khy = head_pos(kp)
        ui.append(lambda c: say(c, khx + 40, khy - 250, ["Ich versteh", "dich!"], pop_in(u, vs, 0.2), (-0.2, 1), size=60, col=rgb("E8FFE8")))
    label(u, t, kv, "ES IST…", "KEVIN VERSTEHT IHN!", KEV)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[8] + kv, 0.2)],
                cam=dict(z=lerp(1.1, 0.95, eio(prog(u, kv, kv + 0.4))), fx=560, fy=1220))


def S9(t, u, d):
    """Kevin zeigt sein Geheimbuch: Rückwärts-Lexikon."""
    w, ui = [], []
    gh = V(9, 46.36); ue = V(9, 48.28)
    w.append(lambda c: (park(c, t), dusk(c, 1.0)))
    w.append(lambda c: streetlamp(c, 900, t, 1.0))
    w.append(lambda c: bench3(c, 540, FLOOR + 40))
    p = bob(x=430, y=FLOOR - 40, s=0.45, t=t, sit=1.0, mouth="o" if u < ue else "smile", es=1.2, look=(1, -0.2), arm_l=-0.4, arm_r=0.4)
    w.append(D(p))
    kp = kevin(x=680, y=FLOOR - 40, s=0.45, t=t, sit=1.0, look=(-1, 0), mirror=True, mouth="grin", brow=-0.6, arm_l=-1.6, arm_r=1.6)
    w.append(D(kp))
    ok = prog(u, gh - 0.4, gh)
    ui.append(lambda c: secret_book(c, 560, 830, max(0.001, 0.95 * eback(prog(u, 0.1, 0.5))), t, ok))
    if u > ue:
        khx, khy = head_pos(kp)
        ui.append(lambda c: say(c, khx + 120, khy - 150, ["Ich übersetze!"], pop_in(u, ue, 0.2), (-0.4, 1), size=54, col=rgb("E8FFE8")))
    label(u, t, gh, "KEVINS GEHEIMSPRACHE…", "ICH ÜBERSETZE FÜR DICH!", KEV, b_size=90)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.86, 0.92, eio(prog(u, 0, d))), fx=560, fy=lerp(1100, 1090, prog(u, 0, d))))


def S10(t, u, d):
    """Schulhof: Bob sagt 'EKNAD' – Kevin übersetzt falsch und fährt mit Bobs Fahrrad davon."""
    w, ui = [], []
    dk = V(10, 52.16); lie = V(10, 53.28)
    w.append(lambda c: school(c, t))
    p = bob(x=230, y=FLOOR + 120, s=0.45, t=t, mouth="smile" if u < lie + 0.5 else "o", es=1.0 + 0.5 * (u > lie + 0.5), look=(1, 0),
            arm_l=-0.3, arm_r=0.3 if u < lie + 0.5 else 2.4)
    w.append(D(p))
    lp = lena(x=540, y=FLOOR + 160, s=0.42, t=t, mouth="smile", look=(-1, 0), mirror=True, arm_l=-0.3, arm_r=0.3)
    w.append(D(lp))
    ride = prog(u, lie + 0.9, d)
    if ride <= 0:
        w.append(lambda c: bicycle(c, 900, FLOOR + 160, 0.45, t, 0.0, tag=0.0))
        kp = kevin(x=760, y=FLOOR + 160, s=0.45, t=t, look=(-1, 0), mirror=True, mouth="grin", brow=-0.8, arm_l=-0.3, arm_r=1.8 if u > lie else 0.3)
        w.append(D(kp))
    else:
        bx = 900 + ei(ride) * 900
        w.append(lambda c: bicycle(c, bx, FLOOR + 160, 0.45, t, t * 10, tag=0.0))
        kp = kevin(x=bx - 10, y=FLOOR + 40, s=0.4, t=t, look=(1, 0), mouth="grin", brow=-0.8, sit=1.0, arm_l=1.2, arm_r=1.2)
        w.append(D(kp))
        POST.append(lambda c: speed_lines(c, t, 0.15))
    bhx, bhy = head_pos(p)
    if dk < u < lie:
        ui.append(lambda c: say(c, bhx + 120, bhy - 250, ["EKNAD!"], pop_in(u, dk, 0.2), (-0.3, 1), size=76, col=YEL))
    if lie < u < lie + 1.0:
        ui.append(lambda c: say(c, 640, bhy - 270, ["„Bob schenkt mir", "sein Fahrrad!“"], pop_in(u, lie, 0.2), (0.3, 1), size=56, col=rgb("E8FFE8")))
        IMPACTS.append((VA(10, 53.28), 0.3))
    if u > lie + 0.9:
        SCR.append(lambda c: WT(c, "HEY! MEIN FAHRRAD!", 540, 780, 120 * pop_in(u, lie + 0.9, 0.12), RED, t, sw=16))
    label(u, t, lie, "„DANKE“ WIRD ZU…", "KEVIN KLAUT DAS FAHRRAD!", RED, b_size=90)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.88, 0.8, eio(prog(u, 0, d))), fx=lerp(520, 680, eio(prog(u, 0, d))), fy=1300))


def S11(t, u, d):
    """Idee! Bob rennt ins Schulradio und spricht in den Kassettenrekorder."""
    w, ui = [], []
    idea = V(11, 56.16); run = V(11, 56.88); rec = V(11, 58.16)
    if u < rec - 0.3:
        w.append(lambda c: school(c, t))
        p = bob(x=lerp(300, 1300, ei(prog(u, run, rec - 0.3))), y=FLOOR + 120, s=0.45, t=t, mouth="grin", brow=-0.5, look=(1, 0),
                arm_l=-0.3, arm_r=2.6 if u < run else 0.3)
        if u > run:
            walk(p, t, 22, 0.6); POST.append(lambda c: speed_lines(c, t, 0.25))
        w.append(D(p))
        if u > idea:
            hx, hy = head_pos(p)
            ui.append(lambda c: (glow(c, hx, hy - 180, 140, (1, 0.95, 0.5), 0.8 * pop_in(u, idea, 0.2)),
                                 text_out(c, "!", hx, hy - 130, 160 * pop_in(u, idea, 0.2), YEL, sw=12)))
        cam = dict(z=0.85, fx=lerp(400, 800, prog(u, 0, rec)), fy=1300)
        label(u, t, idea, "", "BOB HAT EINE IDEE!", YEL)
    else:
        w.append(lambda c: radio_studio(c, t, 1.0))
        spin = -(u - rec) * 6
        p = bob(x=760, y=FLOOR - 330, s=0.45, t=t, mouth="o" if (u * 5) % 1 < 0.5 else "grin", look=(-1, 0), mirror=True, arm_l=-0.3, arm_r=0.3)
        w.append(D(p))
        w.append(lambda c: studio_desk(c, t))
        w.append(lambda c: microphone(c, 600, FLOOR - 420, 0.55, t, 90))
        w.append(lambda c: cassette_deck(c, 300, FLOOR - 573, 0.9, t, spin, btn=1))
        hx, hy = head_pos(p)
        ui.append(lambda c: flying_letters(c, "TGÜL NIVEK", hx - 60, hy + 40, u, rec + 0.2, t, -1, 0.5, 0.55, seed=6))
        ui.append(lambda c: (c.new_path(), c.arc(260, FLOOR - 640, 14, 0, 2 * math.pi), c.set_source_rgba(1, 0.1, 0.1, 0.5 + 0.5 * math.sin(t * 10)), c.fill()))
        SCR.append(lambda c: WT(c, "AUFNAHME!", 540, 760, 130 * pop_in(u, rec - 0.3, 0.12), RED, t, sw=16))
        cam = dict(z=lerp(0.95, 1.05, eio(prog(u, rec, d))), fx=lerp(540, 560, prog(u, rec, d)), fy=lerp(940, 920, prog(u, rec, d)))
        label(u, t, rec - 0.3, "", "ABER INS SCHULRADIO!", YEL)
    return dict(world=w, ui=ui, cam=cam)


def S12(t, u, d):
    """Band rückwärts – Lautsprecher auf dem Schulhof: KEVIN LÜGT!"""
    w, ui = [], []
    rv = V(12, 61.4); yard = V(12, 62.4); lie = V(12, 65.44)
    if u < yard:
        w.append(lambda c: radio_studio(c, t, 1.0))
        spin = (u - rv) * 12 if u > rv else 0.0
        p = bob(x=200, y=FLOOR - 330, s=0.45, t=t, mouth="grin", look=(1, 0), arm_l=-0.3, arm_r=1.7)
        w.append(D(p))
        w.append(lambda c: studio_desk(c, t))
        w.append(lambda c: cassette_deck(c, 560, FLOOR - 573, 0.9, t, spin, btn=3 if u > rv else 0))
        if u > rv:
            SCR.append(lambda c: WT(c, "RÜCKWÄRTS!", 540, 760, 130 * pop_in(u, rv, 0.12), rgb("4ECDC4"), t, sw=16))
            ui.append(lambda c: flying_letters(c, "TGÜL NIVEK", 420, FLOOR - 760, u, rv + 0.1, t, 1, 0.5, 0.45, seed=8))
        cam = dict(z=lerp(0.95, 1.1, eio(prog(u, 0, yard))), fx=500, fy=930)
    else:
        w.append(lambda c: school(c, t))
        bl = prog(u, lie - 0.2, lie)
        w.append(lambda c: loudspeaker(c, 980, FLOOR + 40, 1.0, t, 0.5 + 0.5 * bl, 800))
        kids = [(lena, 120), (tom, 330), (mia, 540)]
        for k, (fn, x) in enumerate(kids):
            q = fn(x=x, y=FLOOR + 200, s=0.38, t=t, mouth="o", es=1.0 + 0.5 * (u > lie), look=(1, -0.5) if u < lie else (1, 0), arm_l=-0.3, arm_r=0.3)
            w.append(D(q))
        kp = kevin(x=780, y=FLOOR + 220, s=0.42, t=t, mouth="o" if u > lie else "grin", es=1.0 + 0.6 * (u > lie), brow_up=50 * (u > lie),
                   look=(1, -0.6), arm_l=-0.3, arm_r=0.3)
        w.append(D(kp))
        w.append(lambda c: bicycle(c, 820, FLOOR + 260, 0.4, t, 0.0, tag=0.0))
        if u > lie:
            SCR.append(lambda c: WT(c, "KEVIN LÜGT!", 540, 780, 180 * pop_in(u, lie, 0.12), RED, t, sw=20))
            IMPACTS.append((VA(12, 65.44), 0.8))
        cam = dict(z=lerp(0.84, 0.9, eio(prog(u, yard, d))), fx=lerp(600, 560, prog(u, yard, d)), fy=lerp(1330, 1380, prog(u, yard, d)),
                   rot=0.008 * math.sin(t * 40) * (u > lie))
    label(u, t, lie, "BAND RÜCKWÄRTS…", "KEVIN LÜGT!", RED)
    return dict(world=w, ui=ui, post=[lambda c: flash(c, t, ST[12] + lie, 0.2, (1, 0.6, 0.6))], cam=cam)


def S13(t, u, d):
    """Kevin wird knallrot, gibt das Fahrrad zurück: 'Ich wollte nur, dass mich jemand braucht.'"""
    w, ui = [], []
    red_t = V(13, 67.6); wl = V(13, 69.28)
    w.append(lambda c: school(c, t))
    rd = prog(u, red_t - 0.2, red_t + 0.6)
    kp = kevin(x=640, y=FLOOR + 140, s=0.55, t=t, mouth="frown", brow=0.8, es=0.9, look=(-0.6, 0.5), mirror=True, arm_l=-0.3, arm_r=0.3,
               rage=0.9 * rd, blush=1.0 * rd, tears=prog(u, wl, wl + 0.6), tt=t)
    w.append(lambda c: bicycle(c, 400, FLOOR + 160, 0.45, t, 0.0, tag=0.0))
    w.append(D(kp))
    p = bob(x=160, y=FLOOR + 140, s=0.5, t=t, mouth="line" if u < wl else "frown", look=(1, 0), arm_l=-0.3, arm_r=0.3, brow=0.4 if u > wl else None)
    w.append(D(p))
    hx, hy = head_pos(kp)
    if u > red_t:
        ui.append(lambda c: [puff(c, t, ST[13] + red_t + k * 0.8 + ((t - ST[13] - red_t) // 2.4) * 2.4, hx + (k - 1) * 120, hy - 160, 6, WHITE, 0.8, 100) for k in range(3)])
        SCR.append(lambda c: WT(c, "KNALLROT!", 540, 760, 130 * pop_in(u, red_t, 0.12), RED, t, sw=16)) if u < wl else None
    if u > wl:
        ui.append(lambda c: say(c, hx - 60, hy - 300, ["Ich wollte nur, dass", "mich jemand braucht."], pop_in(u, wl, 0.2), (0.2, 1), size=52, col=rgb("E8FFE8")))
    label(u, t, wl, "KEVIN FLÜSTERT…", "„ICH WOLLTE NUR GEBRAUCHT WERDEN.“", rgb("9FC6E8"), b_size=74)
    return dict(world=w, ui=ui, post=[lambda c: vignette(c, (0.05, 0.08, 0.2), 0.4 * prog(u, wl, d))],
                cam=dict(z=lerp(0.85, 1.0, eio(prog(u, 0, d))), fx=lerp(460, 520, eio(prog(u, 0, d))), fy=lerp(1300, 1280, prog(u, 0, d))))


def S14(t, u, d):
    """Bob sagt 'Dnuerf' – Buchstaben drehen sich zu FREUND, Kevin lächelt."""
    w, ui = [], []
    dn = V(14, 74.96); fr = V(14, 77.44)
    w.append(lambda c: (school(c, t), c.rectangle(-4000, -4000, 10000, 10000), c.set_source_rgba(1, 0.6, 0.3, 0.12), c.fill()))
    p = bob(x=380, y=FLOOR + 140, s=0.55, t=t, mouth="smile", blush=0.4, look=(1, -0.1), arm_l=-0.3, arm_r=0.3 if u < dn else 1.3)
    w.append(D(p))
    kp = kevin(x=740, y=FLOOR + 140, s=0.55, t=t, mouth="grin" if u > fr else "frown", happy=u > fr + 0.3, look=(-1, -0.1), mirror=True,
               arm_l=-0.3, arm_r=0.3, blush=0.5, tears=0.6 * (1 - prog(u, fr, fr + 1.0)), tt=t)
    w.append(D(kp))
    word = "DNUERF" if u < fr else "FREUND"
    if u > dn:
        flip = abs(math.cos(math.pi * prog(u, fr - 0.3, fr + 0.3))) if fr - 0.3 < u < fr + 0.3 else 1.0

        def wordart(c):
            sc = max(0.001, pop_in(u, dn, 0.25))
            c.save(); c.translate(560, 1020); c.scale(sc * max(0.05, flip), sc)
            text_out(c, word, 0, 50, 150, YEL if u < fr else PINK, sw=16)
            c.restore()
        ui.append(wordart)
    if u > fr:
        ui.append(lambda c: hearts_burst(c, u, fr, 560, FLOOR - 520, 10, 6, 320))
        IMPACTS.append((VA(14, 77.44), 0.3))
    label(u, t, fr, "EIN EINZIGES WORT…", "FREUND.", PINK)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.85, 0.98, eio(prog(u, 0, d))), fx=560, fy=lerp(1300, 1280, prog(u, 0, d))))


def S15(t, u, d):
    """Sonntag Mitternacht: Uhr 12, Feuerwerk, Bob ruft HALLO WELT! – alle jubeln."""
    w, ui = [], []
    mn = V(15, 79.08); nm = V(15, 81.08); jb = V(15, 82.48)
    w.append(lambda c: midnight_town(c, t))
    mm = lerp(55, 60, prog(u, 0, mn + 0.2))
    w.append(lambda c: big_clock(c, 540, 330, 190, 11 + mm / 60, mm, 1.0, 0.6 * (u > mn)))
    spots = [(150, 300), (900, 250), (400, 150), (1000, 520), (100, 560)]
    if u > mn:
        for k, (bx, by) in enumerate(spots):
            for rep in range(3):
                t0 = ST[15] + mn + k * 0.35 + rep * 1.7
                w.append(lambda c, bx=bx, by=by, k=k, t0=t0, rep=rep: burst(c, t, t0, bx, by, FWC[(k + rep) % len(FWC)], 260, 24, 1.6, k * 3 + rep))
    p = bob(x=540, y=FLOOR + 140 - abs(math.sin(t * 7)) * 60 * (u > jb), s=0.5, t=t, mouth="grin" if u > nm else "o", happy=u > jb, look=(0, -0.3),
            arm_l=-2.6 if u > nm else -0.3, arm_r=2.6 if u > nm else 0.3)
    w.append(D(p))
    for k, (fn, x) in enumerate(((lena, 200), (tom, 860), (mia, 60), (ali, 1010))):
        jy = abs(math.sin(t * 7 + k)) * 60 * (u > jb)
        q = fn(x=x, y=FLOOR + 220 - jy, s=0.38, t=t, mouth="grin" if u > jb else "smile", happy=u > jb, look=(0, 0), arm_l=-2.5 if u > jb else -0.3, arm_r=2.5 if u > jb else 0.3)
        w.append(D(q))
    if u > nm:
        ui.append(lambda c: say(c, 540, 830, ["HALLO WELT!"], pop_in(u, nm, 0.2), (0, 1), size=78, col=YEL))
        IMPACTS.append((VA(15, 81.08), 0.4))
    if u > jb:
        POST.append(lambda c: confetti(c, t, ST[15] + jb))
    if u > mn and u < nm:
        SCR.append(lambda c: WT(c, "BONG!", 540, 760, 160 * pop_in(u, mn, 0.12), GOLD, t, sw=18))
    label(u, t, nm, "SONNTAG, MITTERNACHT…", "WIEDER NORMAL!", YEL)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.55, 0.6, eio(prog(u, 0, d))), fx=540, fy=lerp(850, 1000, eio(prog(u, 0, d)))))


def S16(t, u, d):
    """TWIST: Montagmorgen am Schultor – Kevin sagt NEGROM NETUG, Lena + Tom verwirrt, nur Bob versteht."""
    w, ui = [], []
    neg = V(16, 85.76); only = V(16, 87.44)
    w.append(lambda c: school(c, t))
    kx = lerp(1300, 700, eo(prog(u, 0, neg - 0.3)))
    kp = kevin(x=kx, y=FLOOR + 140, s=0.5, t=t, look=(-1, 0), mirror=True, mouth="o" if u > neg else "smile", es=1.0 + 0.3 * (u > neg),
               arm_l=-0.3, arm_r=2.4 if u > neg else 0.3)
    if u < neg - 0.3:
        walk(kp, t, 10, 0.3)
    w.append(D(kp))
    for k, (fn, x) in enumerate(((lena, 120), (tom, 330))):
        q = fn(x=x, y=FLOOR + 200, s=0.4, t=t, mouth="wavy" if u > neg else "smile", look=(1, 0), arm_l=-0.3, arm_r=0.3, rot=-0.1 * (u > neg))
        w.append(D(q))
        if u > neg + 0.4:
            hx, hy = head_pos(q)
            ui.append(lambda c, hx=hx, hy=hy, k=k: text_out(c, "???", hx, hy - 170, 70 * pop_in(u, neg + 0.4 + k * 0.15, 0.2), WHITE, sw=8))
    bx = lerp(-300, 500, eo(prog(u, only - 0.6, only + 0.2)))
    p = bob(x=bx, y=FLOOR + 160, s=0.48, t=t, mouth="grin", happy=u > only + 0.4, look=(1, 0), arm_l=-0.3, arm_r=0.3 if u < only else 2.2)
    if u < only + 0.2 and u > only - 0.6:
        walk(p, t, 14, 0.4)
    w.append(D(p))
    if u > neg:
        khx, khy = head_pos(kp)
        ui.append(lambda c: say(c, khx + 80, khy - 300, ["NEGROM", "NETUG!"], pop_in(u, neg, 0.2), (0.1, 1), size=76, col=rgb("E8FFE8")))
        IMPACTS.append((VA(16, 85.76), 0.3))
    if u > only + 0.3:
        bhx, bhy = head_pos(p)
        ui.append(lambda c: say(c, bhx - 170, bhy - 200, ["Negrom", "netug, Kevin!"], pop_in(u, only + 0.3, 0.2), (0.3, 1), size=54, col=YEL))
    label(u, t, neg, "AM NÄCHSTEN MORGEN…", "JETZT SPRICHT KEVIN RÜCKWÄRTS!", KEV, b_size=82)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.78, 0.86, eio(prog(u, 0, d))), fx=lerp(620, 560, eio(prog(u, 0, d))), fy=lerp(1250, 1300, eio(prog(u, 0, d)))))


def S17(t, u, d):
    schreib = F(17, 0.5)
    folge = F(17, 0.8)
    w = [lambda c: rays_bg(c, t, rgb("2E86DE"), rgb("4A9BEE"))]
    kq = prog(u, 0, 0.3)

    def endcard(c):
        c.set_source_rgba(0.03, 0.04, 0.15, 0.45 * kq); c.paint()
        s1 = max(0.001, eback(prog(u, 0.05, 0.35)))
        c.save(); c.translate(540, 540); c.scale(s1, s1); c.translate(-540, -540)
        text_out(c, "Welches Wort würdest", 540, 420, 80, WHITE, sw=14)
        text_out(c, "DU rückwärts", 540, 545, 110, YEL, sw=16)
        text_out(c, "sagen?", 540, 665, 96, rgb("FF9F43"), sw=16)
        c.restore()
        s2 = max(0.001, eback(prog(u, 0.4, 0.7)))
        pb = bob(x=360, y=1320, s=0.42 * s2, mouth="grin", happy=True, arm_l=-2.6, arm_r=2.6, t=t)
        kb = kevin(x=720, y=1320 - abs(math.sin(t * 5)) * 30, s=0.42 * s2, mouth="grin", arm_l=-2.6, arm_r=2.6 + 0.3 * math.sin(t * 8), t=t, mirror=True)
        draw_bob(c, pb); draw_bob(c, kb)
        text_out(c, "Schreib's in die Kommentare!", 540, 1430, 56 * max(0.001, eback(prog(u, schreib, schreib + 0.3))), YEL)
        s4 = max(0.001, eback(prog(u, folge, folge + 0.3)))
        pul = 1 + 0.06 * math.sin(max(0, u - folge - 0.3) * 8)
        c.save(); c.translate(540, 1570); c.scale(s4 * pul, s4 * pul)
        rrect(c, -330, -75, 660, 150, 75); fill_out(c, RED, 8)
        c.restore()
        text_out(c, "+ Folge Bob", 540, 1595, 72 * s4 * pul, WHITE, sw=10)
    return dict(world=w, ui=[], cam=dict(z=0.7, fx=540, fy=1000), post=[endcard])


FNS = [S0, S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16, S17]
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
        os.makedirs("stills64", exist_ok=True)
        for ts in sys.argv[2:]:
            render_png(float(ts), f"stills64/f_{float(ts):05.2f}.png")
    elif sys.argv[1] == "st":
        print(ST, DUR)
    elif sys.argv[1] == "sheet":
        os.makedirs("stills64", exist_ok=True)
        ts = []
        for i in range(len(FNS)):
            for f in (0.3, 0.85):
                ts.append(round(ST[i] + f * (ST[i + 1] - ST[i]), 2))
        for tt in ts:
            render_png(tt, f"stills64/s_{tt:06.2f}.png")
        print(" ".join(f"stills64/s_{tt:06.2f}.png" for tt in ts))
    else:
        render_range(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
