#!/usr/bin/env python3
"""Was wäre, wenn jedes Mal, wenn Bob niest, ein Gegenstand in der Nähe lebendig wird? (>60 s)

Neu: Nies-Pose + Sprüh-Effekt (`sneeze_kw`, `sneeze_fx`), rote Schnupfennase (`cold_nose`),
Stepptanz-Wecker mit Zylinder + Stock (`live_clock`), Zahnbürste mit Gesicht (`live_brush`) + Schaum (`foam`),
fliegende Pfannkuchen mit Flügeln (`pancake`), Kreide malt einen Drachen an die Tafel (`chalk_dragon`),
Museums-Saal mit Säulen, Bogenfenstern + Lichtstrahlen (`museum67`, `column`), Dino-Skelett
mit Laufbeinen, Hals, Schwanz, Schädel mit Auge (`dino`), Sockel + Schild, Pfefferwolke (`pepper`),
Lasso (`lasso_rope`, `tied_kevin`), Kevins Zimmer mit Regal + laufendem Sparschwein (`run_pig`).
Twist: jetzt niest Kevin – sein Sparschwein haut mit dem ganzen Geld ab."""
import sys, os, math, random, subprocess
import cairo
import bob as B
from bob import (W, H, FPS, FLOOR, rgb, clamp, lerp, prog, eo, ei, eio, eback, bob, walk, draw_bob,
                 sparkle, heart, text_out, rrect, fill_out, line, background, head_pos, hearts_burst,
                 star, coin, OUT, WHITE, YEL, GOLD, GOLD2, GREEN, GREY, RED, BLUE, PINK, FONT, SKIN)
from bob13 import flash
from bob14 import say, pop_in, wobble_text
from bob16 import teacher
from bob25 import lerp_c, kid
from bob35 import puff, room, nightstand, alarm_clock
from bob37 import bathroom
from bob41 import speed_lines
from bob44 import glow
from bob60 import kevin, hand, KEV, WOOD, WOOD2, sky, cloud, town, kitchen
from bob62 import confetti
from bob64 import classroom64, school_desk, rays_bg

try:
    from vo67_segments import SEGS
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
    return VO_DELAY + (v - SEGS[i][0])


def VA(i, v):
    return ST[i] + V(i, v)


def D(p):
    return lambda c: draw_bob(c, p)


BONE = rgb("F3E7C6"); BONE2 = rgb("D8C595")
NOSE = rgb("FF4F5E")
PANC = rgb("F2B45A"); PANC2 = rgb("C9842F")
CHALK = rgb("F4F7F2")
MARBLE = rgb("EFE6D6"); MARBLE2 = rgb("D9CCB4")
PIG = rgb("FF9EC4")
TEACH = rgb("6E7F99")


# ------------------------------------------------------------------ Nies-Helfer
def sneeze_kw(u, ts, dirn=1):
    """Pose vor/während/nach dem Niesen. ts = Zeitpunkt des Niesers (Szenenzeit)."""
    pre = prog(u, ts - 0.7, ts - 0.05)
    post = prog(u, ts - 0.05, ts + 0.12) * (1 - prog(u, ts + 0.5, ts + 1.0))
    if u < ts - 0.05:
        return dict(head_rot=-0.28 * eo(pre), blink=lerp(1.0, 0.12, pre), mouth="o", ma=0.5 + 0.5 * pre,
                    brow=0.5 * pre, arm_l=-0.3 - 0.4 * pre, arm_r=0.3 + 0.4 * pre)
    return dict(head_rot=0.3 * post, blink=0.1 if post > 0.3 else 1.0, mouth="o" if post > 0.2 else "line", ma=1.2,
                arm_l=-0.3 - 0.9 * post, arm_r=0.3 + 0.9 * post, sx=1.0 + 0.06 * post, sy=1.0 - 0.06 * post)


def nose_pos(p, dirn=None):
    hx, hy = head_pos(p)
    s = p["s"] * p.get("sy", 1.0)
    m = -1 if p.get("mirror") else 1
    ox, oy = m * 22 * s, 48 * s
    a = p.get("head_rot", 0.0) * m
    return hx + ox * math.cos(a) - oy * math.sin(a), hy + ox * math.sin(a) + oy * math.cos(a)


def cold_nose(c, p, a=1.0, dirn=1):
    if a <= 0.01:
        return
    x, y = nose_pos(p, dirn)
    r = 30 * p["s"]
    c.new_path(); c.arc(x, y, r, 0, 2 * math.pi); c.set_source_rgba(*NOSE, a); c.fill_preserve()
    c.set_source_rgba(*OUT, a); c.set_line_width(5 * p["s"] + 1); c.stroke()
    c.new_path(); c.arc(x - r * 0.3, y - r * 0.35, r * 0.28, 0, 2 * math.pi); c.set_source_rgba(1, 1, 1, 0.7 * a); c.fill()


def sneeze_fx(c, x, y, dirn, k, s=1.0):
    """Sprühwolke aus der Nase; k = 0..1."""
    if k <= 0 or k >= 1:
        return
    r = random.Random(11)
    for i in range(18):
        an = r.uniform(-0.45, 0.45)
        dist = (60 + r.uniform(250, 520) * eo(k)) * s
        px = x + dirn * math.cos(an) * dist; py = y + math.sin(an) * dist + 80 * k * k * s
        c.new_path(); c.arc(px, py, r.uniform(6, 14) * s * (1 - 0.4 * k), 0, 2 * math.pi)
        c.set_source_rgba(0.75, 0.92, 1.0, 0.9 * (1 - k)); c.fill()
    for i in range(4):
        an = -0.3 + i * 0.2
        d0 = 60 * s + 200 * k * s; d1 = d0 + 160 * s
        line(c, [(x + dirn * math.cos(an) * d0, y + math.sin(an) * d0), (x + dirn * math.cos(an) * d1, y + math.sin(an) * d1)],
             8 * s + 2, WHITE, 0.9 * (1 - k))


def life_sparks(c, x, y, t, k, r=140):
    """Funkeln, wenn ein Ding lebendig wird."""
    if k <= 0 or k >= 1:
        return
    for i in range(8):
        an = i / 8 * 2 * math.pi + k * 2
        rr = r * (0.4 + 0.9 * eo(k))
        sparkle(c, x + math.cos(an) * rr, y + math.sin(an) * rr, 26 * (1 - k) + 6, 1 - k)


def eyes(c, x, y, r, t, look=(0, 0), blink=1.0, gap=1.1, happy=False):
    for sg in (-1, 1):
        ex = x + sg * r * gap
        if happy:
            c.new_path(); c.arc(ex, y + r * 0.4, r * 0.8, math.pi * 1.15, math.pi * 1.85)
            c.set_source_rgb(*OUT); c.set_line_width(max(3, r * 0.28)); c.stroke()
            continue
        c.new_path(); c.save(); c.translate(ex, y); c.scale(r, r * max(0.08, blink)); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore()
        fill_out(c, WHITE, max(3, r * 0.22))
        if blink > 0.3:
            c.new_path(); c.arc(ex + look[0] * r * 0.45, y + look[1] * r * 0.45, r * 0.48, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
            c.new_path(); c.arc(ex + look[0] * r * 0.45 + r * 0.16, y + look[1] * r * 0.45 - r * 0.18, r * 0.15, 0, 2 * math.pi); c.set_source_rgb(1, 1, 1); c.fill()


def mouth_arc(c, x, y, w, kind="smile", lw=6, ma=1.0):
    if kind == "smile":
        c.new_path(); c.arc(x, y - w * 0.5, w, 0.2 * math.pi, 0.8 * math.pi); c.set_source_rgb(*OUT); c.set_line_width(lw); c.stroke()
    elif kind == "grin":
        c.new_path(); c.arc(x, y - w * 0.2, w, 0, math.pi); c.close_path(); fill_out(c, rgb("C0392B"), lw * 0.8)
    elif kind == "o":
        c.new_path(); c.save(); c.translate(x, y); c.scale(w * 0.45 * ma, w * 0.6 * ma); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore()
        fill_out(c, rgb("7A1F1F"), lw * 0.7)
    elif kind == "frown":
        c.new_path(); c.arc(x, y + w * 0.7, w * 0.8, 1.2 * math.pi, 1.8 * math.pi); c.set_source_rgb(*OUT); c.set_line_width(lw); c.stroke()


# ------------------------------------------------------------------ Dinge, die lebendig werden
def top_hat(c, x, y, s, rot=0.0):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    rrect(c, -70, -10, 140, 24, 10); fill_out(c, rgb("26263A"), 6)
    rrect(c, -45, -110, 90, 105, 10); fill_out(c, rgb("26263A"), 6)
    c.rectangle(-45, -40, 90, 18); c.set_source_rgb(*RED); c.fill()
    c.restore()


def live_clock(c, x, y, s, t, alive=1.0, dance=0.0, look=(0, 0), hat=0.0, ring=0.0, mouth="grin"):
    """Wecker, y = Boden unter den Füßen. alive: Augen + Beine, dance: Stepptanz."""
    legh = 100 * alive
    bounce = abs(math.sin(t * 9)) * 30 * dance
    cy = y - legh * s - bounce * s
    tilt = 0.12 * math.sin(t * 9) * dance
    if alive > 0.01:
        for sg, ph in ((-1, 0), (1, math.pi)):
            kick = max(0, math.sin(t * 9 + ph)) * dance
            fx = x + sg * 45 * s + sg * kick * 40 * s
            fy = y - kick * 40 * s
            line(c, [(x + sg * 40 * s, cy - 5 * s), (fx, fy - 10 * s)], 14 * s + 2)
            rrect(c, fx - 30 * s + sg * 10 * s, fy - 22 * s, 60 * s, 24 * s, 10 * s); fill_out(c, OUT, 3)
    c.save(); c.translate(x, cy); c.rotate(tilt); c.translate(-x, -cy)
    alarm_clock(c, x, cy, s, t, hour=7.0, ring=ring)
    if alive > 0.01:
        c.save(); c.translate(x, cy - 110 * s); c.scale(s, s)
        c.new_path(); c.arc(0, 0, 88, 0, 2 * math.pi); c.set_source_rgba(1, 0.97, 0.88, alive); c.fill()
        eyes(c, 0, -22, 26, t, look, 1.0)
        mouth_arc(c, 0, 38, 30, mouth, 6)
        c.restore()
        if hat > 0.01:
            top_hat(c, x + 20 * s, cy - 235 * s, s * 0.9 * hat, 0.15)
    c.restore()
    if dance > 0.01:
        # Stock
        hx = x + 135 * s; hy = cy - 120 * s
        line(c, [(x + 100 * s, cy - 110 * s), (hx, hy)], 12 * s + 2, OUT)
        line(c, [(hx, hy - 20 * s), (hx + 25 * math.sin(t * 9) * s, y)], 10 * s + 2, OUT)
        c.new_path(); c.arc(hx + 12 * s, hy - 30 * s, 16 * s, math.pi, 2 * math.pi); c.set_source_rgb(*OUT); c.set_line_width(10 * s + 2); c.stroke()


def live_brush(c, x, y, s, rot, t, alive=1.0, look=(0, 0), mouth="grin"):
    """Große Zahnbürste mit Gesicht; (x, y) = Griffmitte."""
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    rrect(c, -40, -40, 80, 420, 36); fill_out(c, rgb("4CC9F0"), 8)
    rrect(c, -30, -200, 60, 170, 18); fill_out(c, rgb("4CC9F0"), 7)
    rrect(c, -52, -330, 104, 140, 18); fill_out(c, WHITE, 7)
    for k in range(6):
        line(c, [(-40 + k * 16, -330), (-40 + k * 16, -370)], 8, rgb("9FD7FF"))
    c.new_path(); c.arc(0, -370, 56, math.pi, 2 * math.pi); c.set_source_rgba(1, 1, 1, 0.9); c.fill()
    if alive > 0.01:
        eyes(c, 0, 80, 26, t, look, 1.0, 1.15)
        mouth_arc(c, 0, 170, 30, mouth, 7)
    c.restore()


def foam(c, t, blobs, a=1.0):
    for (x, y, r, ph) in blobs:
        rr = r * (1 + 0.06 * math.sin(t * 4 + ph))
        c.new_path(); c.arc(x, y, rr, 0, 2 * math.pi); c.set_source_rgba(1, 1, 1, 0.92 * a); c.fill_preserve()
        c.set_source_rgba(0.6, 0.8, 0.95, 0.8 * a); c.set_line_width(4); c.stroke()
        c.new_path(); c.arc(x - rr * 0.35, y - rr * 0.35, rr * 0.2, 0, 2 * math.pi); c.set_source_rgba(0.7, 0.9, 1, 0.8 * a); c.fill()


def pancake(c, x, y, s, rot, t, wings=0.0, alive=0.0, ph=0.0, happy=False):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    if wings > 0.01:
        flap = math.sin(t * 16 + ph)
        for sg in (-1, 1):
            c.save(); c.translate(sg * 70, -20); c.rotate(sg * (-0.4 - 0.6 * flap)); c.scale(wings, wings)
            c.new_path(); c.move_to(0, 0); c.curve_to(sg * 40, -90, sg * 120, -110, sg * 150, -60)
            c.curve_to(sg * 110, -40, sg * 90, -10, 0, 0); fill_out(c, WHITE, 5)
            c.restore()
    c.new_path(); c.save(); c.scale(1.0, 0.36); c.arc(0, 0, 110, 0, 2 * math.pi); c.restore(); fill_out(c, PANC, 6)
    c.new_path(); c.save(); c.translate(0, -8); c.scale(1.0, 0.28); c.arc(0, 0, 90, 0, 2 * math.pi); c.restore(); c.set_source_rgb(*rgb("F7C978")); c.fill()
    rrect(c, -22, -30, 44, 24, 6); fill_out(c, rgb("FFE9A0"), 4)
    if alive > 0.01:
        eyes(c, 0, 8, 13, t, (1, 0), 1.0, 1.4, happy)
    c.restore()


def plate(c, x, y, s=1.0):
    c.new_path(); c.save(); c.translate(x, y); c.scale(1, 0.25); c.arc(0, 0, 150 * s, 0, 2 * math.pi); c.restore(); fill_out(c, WHITE, 6)
    c.new_path(); c.save(); c.translate(x, y); c.scale(1, 0.25); c.arc(0, 0, 105 * s, 0, 2 * math.pi); c.restore()
    c.set_source_rgb(*rgb("DDE8F0")); c.set_line_width(4); c.stroke()


def chalk(c, x, y, rot=0.0, alive=0.0, t=0.0):
    c.save(); c.translate(x, y); c.rotate(rot)
    rrect(c, -16, -55, 32, 110, 10); fill_out(c, CHALK, 5)
    if alive > 0.01:
        for sg in (-1, 1):
            c.new_path(); c.arc(sg * 7, -25, 6, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
        c.new_path(); c.arc(0, -8, 7, 0.1 * math.pi, 0.9 * math.pi); c.set_source_rgb(*OUT); c.set_line_width(3); c.stroke()
    c.restore()


DRAGON = [
    # Körper
    [(430, 560), (470, 520), (560, 505), (660, 515), (730, 555), (760, 600), (700, 630), (560, 635), (460, 620), (430, 560)],
    # Hals + Kopf
    [(700, 530), (740, 470), (760, 420), (800, 395), (860, 400), (880, 425), (850, 445), (800, 450), (775, 480), (760, 555)],
    # Auge + Hörner
    [(825, 412), (832, 418)], [(800, 395), (790, 360), (815, 390)], [(835, 398), (840, 362), (852, 400)],
    # Flügel
    [(560, 510), (520, 420), (470, 360), (560, 390), (610, 340), (640, 430), (620, 510)],
    # Schwanz
    [(440, 590), (360, 600), (300, 570), (260, 610), (230, 585), (255, 555), (260, 610)],
    # Beine
    [(490, 625), (480, 690)], [(680, 628), (690, 690)],
    # Feuer
    [(885, 425), (930, 400), (915, 430), (960, 430), (925, 450), (950, 480), (900, 455)],
]


def _plen(pts):
    return sum(math.hypot(b[0] - a[0], b[1] - a[1]) for a, b in zip(pts, pts[1:]))


DRAGON_LEN = sum(_plen(s) for s in DRAGON)


def chalk_dragon(c, k, t):
    """Zeichnet den Kreide-Drachen bis zum Anteil k; gibt die Spitze zurück."""
    rem = k * DRAGON_LEN
    tip = DRAGON[0][0]
    c.set_line_cap(cairo.LINE_CAP_ROUND); c.set_line_join(cairo.LINE_JOIN_ROUND)
    for st in DRAGON:
        if rem <= 0:
            break
        pts = [st[0]]
        for a, b in zip(st, st[1:]):
            L = math.hypot(b[0] - a[0], b[1] - a[1])
            if rem >= L:
                pts.append(b); rem -= L
            else:
                f = rem / L
                pts.append((a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f)); rem = 0
                break
        tip = pts[-1]
        c.new_path(); c.move_to(*pts[0])
        for pp in pts[1:]:
            c.line_to(*pp)
        c.set_source_rgba(*CHALK, 0.92); c.set_line_width(11); c.stroke()
    return tip


# ------------------------------------------------------------------ Museum + Dino
def column(c, x, top, base, w=150, front=False):
    rrect(c, x - w / 2 - 20, base - 50, w + 40, 50, 6); fill_out(c, MARBLE2, 6)
    rrect(c, x - w / 2, top + 50, w, base - top - 100, 4); fill_out(c, MARBLE, 7)
    for k in range(1, 4):
        line(c, [(x - w / 2 + k * w / 4, top + 70), (x - w / 2 + k * w / 4, base - 70)], 5, MARBLE2)
    rrect(c, x - w / 2 - 25, top, w + 50, 60, 8); fill_out(c, MARBLE2, 6)
    for sg in (-1, 1):
        c.new_path(); c.arc(x + sg * (w / 2 + 10), top + 30, 22, 0, 2 * math.pi); fill_out(c, MARBLE, 5)


def museum67(c, t, off=0.0, dark=0.0, cols=(-420, 300, 1020, 1740)):
    c.rectangle(-3000, -3000, 8000, FLOOR + 3000); c.set_source_rgb(*lerp_c(rgb("F6D9A8"), rgb("5A4A6A"), dark)); c.fill()
    c.save(); c.translate(-off, 0)
    # Fries
    c.rectangle(-3000, 250, 8000, 60); c.set_source_rgb(*rgb("E3B877")); c.fill()
    for x in range(-3000, 5000, 80):
        rrect(c, x, 262, 50, 36, 6); c.set_source_rgba(1, 1, 1, 0.3); c.fill()
    # Bogenfenster mit Lichtstrahlen
    for wx in (-60, 660, 1380, 2100):
        c.new_path(); c.move_to(wx - 140, 900); c.line_to(wx - 140, 520); c.arc(wx, 520, 140, math.pi, 2 * math.pi); c.line_to(wx + 140, 900); c.close_path()
        fill_out(c, rgb("BDE8FF"), 9)
        line(c, [(wx, 380), (wx, 900)], 8); line(c, [(wx - 140, 640), (wx + 140, 640)], 8)
        c.new_path(); c.move_to(wx - 140, 900); c.line_to(wx + 140, 900); c.line_to(wx + 360, FLOOR); c.line_to(wx + 40, FLOOR); c.close_path()
        c.set_source_rgba(1, 1, 0.85, 0.16 * (1 - dark)); c.fill()
    # Banner
    rrect(c, 180, 330, 340, 90, 12); fill_out(c, rgb("B0213F"), 7)
    text_out(c, "DINO-SAAL", 350, 392, 50, GOLD, sw=0)
    c.restore()
    # Boden (Schachbrett)
    c.rectangle(-3000, FLOOR, 8000, 3000); c.set_source_rgb(*rgb("E8DCC4")); c.fill()
    for i in range(-30, 50):
        for j in range(0, 8):
            if (i + j) % 2 == 0:
                x0 = i * 120 - (off % 240); y0 = FLOOR + j * 90
                c.rectangle(x0, y0, 120, 90); c.set_source_rgb(*rgb("CDBB98")); c.fill()
    line(c, [(-3000, FLOOR), (5000, FLOOR)], 7)
    c.save(); c.translate(-off, 0)
    for x in cols:
        column(c, x, 330, FLOOR)
    c.restore()
    if dark > 0.01:
        c.rectangle(-3000, -3000, 8000, 8000); c.set_source_rgba(0.1, 0.05, 0.2, 0.2 * dark); c.fill()


def pedestal(c, x, base, w=1100, sign=True):
    rrect(c, x - w / 2, base - 90, w, 90, 10); fill_out(c, rgb("8A7A6A"), 7)
    rrect(c, x - w / 2 + 20, base - 110, w - 40, 30, 8); fill_out(c, rgb("A59482"), 6)
    if sign:
        rrect(c, x + w / 2 - 330, base - 80, 300, 70, 8); fill_out(c, GOLD, 5)
        text_out(c, "150 Mio. Jahre", x + w / 2 - 180, base - 32, 34, OUT, sw=0)


def bone(c, pts, w):
    line(c, pts, w + 12, OUT)
    line(c, pts, w, BONE)


def _bez(p0, p1, p2, p3, n):
    out = []
    for i in range(n + 1):
        u = i / n
        a = (1 - u) ** 3; b = 3 * u * (1 - u) ** 2; cc = 3 * u * u * (1 - u); d = u ** 3
        out.append((a * p0[0] + b * p1[0] + cc * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + cc * p2[1] + d * p3[1]))
    return out


def dino(c, x, base, s, t, alive=0.0, ph=0.0, walk_amp=0.0, head=(560, -1000), head_rot=0.0, tail=(-880, -320),
         blink=1.0, look=(1, 0), mouth=0.0, happy=False, tremble=0.0, flip=False, blush=0.0, rider=None):
    """Langhals-Dino-Skelett. (x, base) = Bodenmitte. head/tail in lokalen Koordinaten."""
    c.save()
    c.translate(x + tremble * 8 * math.sin(t * 50), base)
    c.scale(-s if flip else s, s)
    bob_y = -abs(math.sin(ph)) * 18 * walk_amp
    # Beine (hinten = dunkler)
    legs = [(-230, -470, 0.0), (190, -500, math.pi), (-160, -470, math.pi), (250, -500, 0.0)]
    for idx, (jx, jy, off) in enumerate(legs):
        a = 0.35 * math.sin(ph + off) * walk_amp
        lift = max(0.0, math.sin(ph + off)) * 50 * walk_amp
        kx = jx + math.sin(a) * 230 + 20; ky = jy + bob_y + 230
        fx = jx + math.sin(a) * 430; fy = -lift
        col = BONE2 if idx < 2 else BONE
        line(c, [(jx, jy + bob_y), (kx, ky), (fx, fy - 30)], 52, OUT)
        line(c, [(jx, jy + bob_y), (kx, ky), (fx, fy - 30)], 40, col)
        c.new_path(); c.arc(kx, ky, 26, 0, 2 * math.pi); fill_out(c, col, 6)
        rrect(c, fx - 40, fy - 40, 100, 40, 16); fill_out(c, col, 6)
    c.translate(0, bob_y)
    # Schwanz
    tp = _bez((-300, -520), (-520, -520), (tail[0] + 220, tail[1] - 40), tail, 14)
    for i, (px, py) in enumerate(tp):
        r = lerp(30, 8, i / 14)
        c.new_path(); c.arc(px, py, r, 0, 2 * math.pi); fill_out(c, BONE, 6)
    # Wirbelsäule + Rippen
    spine = [(-310, -520), (-220, -548), (-60, -570), (100, -575), (240, -560)]
    for i in range(9):
        rx = -170 + i * 45
        L = 250 - abs(i - 4) ** 2 * 9
        bone(c, [(rx, -560), (rx + 35, -470), (rx + 25, -560 + L), (rx - 5, -560 + L + 25)], 14)
    bone(c, spine, 34)
    for px in range(-280, 240, 44):
        rrect(c, px - 9, -625, 18, 60, 8); fill_out(c, BONE, 5)
    # Becken + Schulterblatt
    c.new_path(); c.save(); c.translate(-220, -500); c.scale(1.0, 0.7); c.arc(0, 0, 80, 0, 2 * math.pi); c.restore(); fill_out(c, BONE, 7)
    c.new_path(); c.save(); c.translate(200, -520); c.rotate(-0.5); c.scale(1.0, 0.5); c.arc(0, 0, 80, 0, 2 * math.pi); c.restore(); fill_out(c, BONE, 7)
    if rider:
        rider(c)
    # Hals
    hx, hy = head
    npts = _bez((240, -560), (430, -640), (hx - 160 * math.cos(head_rot), hy + 200), (hx - 40, hy + 20), 12)
    line(c, npts, 56, OUT); line(c, npts, 42, BONE)
    for i, (px, py) in enumerate(npts[::2]):
        c.new_path(); c.arc(px, py, lerp(34, 22, i / 6), 0, 2 * math.pi); fill_out(c, BONE, 6)
    # Schädel
    c.save(); c.translate(hx, hy); c.rotate(head_rot)
    jaw = 0.35 * mouth
    c.save(); c.translate(-20, 20); c.rotate(jaw)
    rrect(c, -20, -10, 190, 44, 20); fill_out(c, BONE, 7)
    for k in range(5):
        line(c, [(30 + k * 28, -10), (36 + k * 28, -24)], 6, WHITE)
    c.restore()
    c.new_path(); c.move_to(-70, 20); c.curve_to(-80, -70, 40, -95, 110, -60); c.curve_to(190, -40, 200, 10, 170, 25)
    c.line_to(-70, 25); c.close_path(); fill_out(c, BONE, 8)
    for k in range(5):
        line(c, [(40 + k * 26, 24), (46 + k * 26, 38)], 6, WHITE)
    c.new_path(); c.arc(160, -25, 10, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
    # Augenhöhle / Auge
    ex, ey = 20, -35
    if alive < 0.05:
        c.new_path(); c.arc(ex, ey, 32, 0, 2 * math.pi); c.set_source_rgb(*rgb("5A4A3A")); c.fill()
    else:
        if happy:
            c.new_path(); c.arc(ex, ey + 14, 26, math.pi * 1.15, math.pi * 1.85); c.set_source_rgb(*OUT); c.set_line_width(9); c.stroke()
        else:
            c.new_path(); c.save(); c.translate(ex, ey); c.scale(34 * alive, 34 * alive * max(0.08, blink)); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore()
            fill_out(c, WHITE, 7)
            if blink > 0.3:
                c.new_path(); c.arc(ex + look[0] * 12, ey + look[1] * 12, 15 * alive, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
                c.new_path(); c.arc(ex + look[0] * 12 + 5, ey + look[1] * 12 - 6, 5 * alive, 0, 2 * math.pi); c.set_source_rgb(1, 1, 1); c.fill()
        if blush > 0.01:
            c.new_path(); c.save(); c.translate(70, 0); c.scale(1.5, 0.8); c.arc(0, 0, 18, 0, 2 * math.pi); c.restore()
            c.set_source_rgba(*PINK, 0.6 * blush); c.fill()
    c.restore()
    c.restore()


def dino_pt(x, base, s, lx, ly, flip=False):
    return x + (-lx if flip else lx) * s, base + ly * s


def pepper(c, t, x0, y0, x1, y1, k, a=1.0):
    if k <= 0 or a <= 0:
        return
    r = random.Random(5)
    for i in range(70):
        d = r.uniform(0, 1)
        q = clamp(k * 1.4 - d * 0.5)
        if q <= 0:
            continue
        px = lerp(x0, x1, eo(q)) + r.uniform(-60, 60) * q + 10 * math.sin(t * 6 + i)
        py = lerp(y0, y1, eo(q)) + r.uniform(-70, 70) * q
        c.new_path(); c.arc(px, py, r.uniform(3, 7), 0, 2 * math.pi)
        c.set_source_rgba(0.18, 0.16, 0.14, 0.85 * a); c.fill()


def lasso_rope(c, hx, hy, lx, ly, r, k=1.0, spin=0.0):
    """Seil von der Hand (hx, hy) zur Schlinge (lx, ly)."""
    mx = (hx + lx) / 2; my = (hy + ly) / 2 + 80 * (1 - k)
    c.new_path(); c.move_to(hx, hy); c.curve_to(mx, my, mx, my, lx, ly)
    c.set_source_rgb(*rgb("C89B5C")); c.set_line_width(10); c.stroke()
    c.new_path(); c.save(); c.translate(lx, ly); c.rotate(spin); c.scale(1, 0.45); c.arc(0, 0, r, 0, 2 * math.pi); c.restore()
    c.set_source_rgb(*OUT); c.set_line_width(14); c.stroke_preserve(); c.set_source_rgb(*rgb("C89B5C")); c.set_line_width(9); c.stroke()


def tied_kevin(c, p, t, k=1.0):
    draw_bob(c, p)
    if k <= 0:
        return
    s = p["s"]; x = p["x"]; y = p["y"]
    n = int(1 + 4 * k)
    for i in range(n):
        yy = y - (120 + i * 60) * s
        c.new_path(); c.save(); c.translate(x, yy); c.scale(1, 0.3); c.arc(0, 0, 125 * s, 0, 2 * math.pi); c.restore()
        c.set_source_rgb(*OUT); c.set_line_width(14 * s + 4); c.stroke_preserve(); c.set_source_rgb(*rgb("C89B5C")); c.set_line_width(9 * s + 3); c.stroke()


def visitor(x, y, s, t, col, ph=0.0, flip=True, **kw):
    p = bob(x=x, y=y, s=s, t=t, body=col, mouth="o", es=1.4, brow_up=40, mirror=flip, look=(-1, 0) if flip else (1, 0),
            arm_l=-2.6 + 0.3 * math.sin(t * 20 + ph), arm_r=2.6 - 0.3 * math.sin(t * 20 + ph), **kw)
    walk(p, t + ph, 20, 0.55)
    return p


# ------------------------------------------------------------------ Kevins Zimmer
def shelf(c, x, y, w=420):
    rrect(c, x - w / 2, y, w, 30, 6); fill_out(c, WOOD, 6)
    for sg in (-1, 1):
        c.new_path(); c.move_to(x + sg * (w / 2 - 40), y + 30); c.line_to(x + sg * (w / 2 - 40), y + 90); c.line_to(x + sg * (w / 2 - 100), y + 30)
        c.close_path(); fill_out(c, WOOD2, 5)


def run_pig(c, x, y, s, t, alive=0.0, run=0.0, flip=False, look=(1, 0), shake=0.0):
    """Sparschwein, y = Boden unter den Füßen. alive = Augen/Mund, run = Laufbeine."""
    c.save(); c.translate(x + 6 * math.sin(t * 60) * shake, y - abs(math.sin(t * 14)) * 30 * run * s); c.scale(-s if flip else s, s)
    for i, lx in enumerate((-60, -20, 25, 65)):
        a = 0.6 * math.sin(t * 14 + (0 if i % 2 else math.pi)) * run
        c.save(); c.translate(lx, -40); c.rotate(a)
        rrect(c, -14, 0, 28, 50, 8); fill_out(c, PIG, 6)
        c.restore()
    c.new_path(); c.save(); c.translate(0, -110); c.scale(1.35, 1); c.arc(0, 0, 100, 0, 2 * math.pi); c.restore(); fill_out(c, PIG, 8)
    c.new_path(); c.move_to(-60, -195); c.line_to(-30, -250); c.line_to(-10, -200); c.close_path(); fill_out(c, PIG, 6)
    c.new_path(); c.move_to(40, -200); c.line_to(70, -250); c.line_to(85, -195); c.close_path(); fill_out(c, PIG, 6)
    c.new_path(); c.save(); c.translate(125, -110); c.scale(0.7, 1); c.arc(0, 0, 40, 0, 2 * math.pi); c.restore(); fill_out(c, rgb("FF7FAF"), 6)
    for nx in (115, 135):
        c.new_path(); c.arc(nx, -110, 7, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
    rrect(c, -30, -212, 60, 12, 6); c.set_source_rgb(*OUT); c.fill()
    line(c, [(-135, -120), (-165, -140), (-150, -100)], 6)
    if alive > 0.01:
        eyes(c, 60, -150, 24, t, look, 1.0, 1.1)
        mouth_arc(c, 80, -60, 26, "grin", 6)
    else:
        c.new_path(); c.arc(70, -140, 10, 0, 2 * math.pi); c.set_source_rgb(*OUT); c.fill()
    c.restore()


def kevin_room(c, t):
    room(c, t, rgb("2F6B4F"), rgb("7A5A44"), night=0.55, win=(800, 380, 340, 400),
         outside=lambda cc: (cc.rectangle(0, 0, 1080, 2000), cc.set_source_rgb(*rgb("1E2246")), cc.fill(),
                             [(cc.new_path(), cc.arc(120 + k * 190, 480 + (k % 3) * 90, 6, 0, 2 * math.pi), cc.set_source_rgb(1, 1, 0.8), cc.fill()) for k in range(6)],
                             cc.new_path(), cc.arc(820, 560, 80, 0, 2 * math.pi), cc.set_source_rgb(*rgb("FFF3C4")), cc.fill()),
         curtain=rgb("1F7A4A"), dots=GOLD)
    # Tresor-Poster
    rrect(c, 90, 470, 300, 380, 10); fill_out(c, rgb("FFF3C4"), 7)
    text_out(c, "€", 240, 720, 240, GOLD, sw=10)
    text_out(c, "MEINS!", 240, 810, 50, RED, sw=6)


def bob_room(c, t):
    room(c, t, rgb("FFD9A8"), rgb("B98A5E"), night=0.45, win=(780, 380, 360, 420),
         outside=lambda cc: (cc.rectangle(0, 0, 1080, 2000), cc.set_source_rgb(*rgb("FF9E6B")), cc.fill(),
                             cc.new_path(), cc.arc(540, 800, 180, 0, 2 * math.pi), cc.set_source_rgb(*rgb("FFD45E")), cc.fill()),
         curtain=rgb("4A90E2"))


# ------------------------------------------------------------------ Bild-Helfer
CAPTIONS_RAW = [
    "Jeder *Nieser* macht ein *Ding lebendig?!*",
    "*„Hatschi!“* – der *Wecker* tanzt *Stepp!*",
    "Die *Zahnbürste* schrubbt *wild los!*",
    "Die *Pfannkuchen* fliegen *davon!*",
    "Die *Kreide* malt einen *Drachen!*",
    "Der Lehrer *schimpft* … Bob hält die *Nase zu.*",
    "*„Dein Niesen macht mich reich.“*",
    "Kevin pustet *Pfeffer* – im *Museum!*",
    "*„HAAATSCHI!“* – das *Skelett blinzelt!*",
    "Der *Dino stampft los!*",
    "*„Ein lebendiger Dino bringt Millionen!“*",
    "Doch der Dino hat *Angst* …",
    "*„Du warst nur sehr lange allein.“*",
    "*Schnurr!* Kevin im *eigenen Lasso!*",
    "Ein *Dino-Ritt* durch die *Stadt!*",
    "Bob ist *gesund* – doch jetzt niest *Kevin!*",
    "Sein *Sparschwein* haut *ab!*",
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


def talking(u, a, b, t):
    return a < u < b and (t * 7) % 1 < 0.55


def hatschi(u, ts, t, txt="HATSCHI!", col=YEL, size=150, y=780):
    if ts < u < ts + 1.2:
        SCR.append(lambda c: WT(c, txt, 540, y, size * pop_in(u, ts, 0.12) * (1 - 0.3 * prog(u, ts + 0.9, ts + 1.2)), col, t, sw=18))
        IMPACTS.append((t - u + ts, 0.3))


# ------------------------------------------------------------------ Szenen
def S0(t, u, d):
    """Hook: Bob niest – Lampe, Schuh und Tasse bekommen Augen und hüpfen."""
    w, ui = [], []
    w.append(lambda c: rays_bg(c, t, rgb("FF7A59"), rgb("FF9A7A")))
    ts = V(0, 2.2); lb = V(0, 3.8)
    kw = sneeze_kw(u, ts, 1)
    p = bob(x=260, y=FLOOR + 90, s=0.62, t=t, look=(1, 0), **kw)
    w.append(D(p))
    w.append(lambda c: cold_nose(c, p, 1.0))
    nx, ny = nose_pos(p)
    ui.append(lambda c: sneeze_fx(c, nx, ny, 1, prog(u, ts, ts + 0.8), 1.2))
    al = eback(prog(u, ts + 0.15, ts + 0.5))
    objs = [(770, FLOOR - 190, "cup", 0.0), (820, FLOOR + 120, "shoe", 0.5), (540, FLOOR + 130, "book", 1.0)]
    w.append(lambda c: (rrect(c, 660, FLOOR - 200, 220, 30, 8), fill_out(c, WOOD, 6),
                        rrect(c, 680, FLOOR - 170, 24, 230, 6), fill_out(c, WOOD2, 5), rrect(c, 836, FLOOR - 170, 24, 230, 6), fill_out(c, WOOD2, 5)))
    for ox, oy, kind, ph in objs:
        hop = abs(math.sin(t * 7 + ph * 3)) * 70 * (u > ts + 0.3)

        def obj(c, ox=ox, oy=oy, kind=kind, ph=ph, hop=hop):
            c.save(); c.translate(ox, oy - hop)
            if kind == "cup":
                rrect(c, -80, -150, 160, 150, 24); fill_out(c, rgb("4ECDC4"), 7)
                c.new_path(); c.arc(95, -80, 40, -1.3, 1.3); c.set_source_rgb(*OUT); c.set_line_width(22); c.stroke()
                c.new_path(); c.arc(95, -80, 40, -1.3, 1.3); c.set_source_rgb(*rgb("4ECDC4")); c.set_line_width(12); c.stroke()
                ey = -95
            elif kind == "shoe":
                c.new_path(); c.move_to(-120, 0); c.line_to(-120, -110); c.line_to(-30, -110); c.curve_to(0, -40, 90, -60, 130, -30); c.line_to(130, 0); c.close_path()
                fill_out(c, BLUE, 7); line(c, [(-110, -20), (125, -20)], 10, WHITE)
                ey = -70
            else:
                rrect(c, -110, -70, 220, 70, 8); fill_out(c, rgb("9B6DDB"), 7)
                rrect(c, -100, -60, 200, 14, 4); c.set_source_rgb(1, 1, 1); c.fill()
                ey = -30
            if al > 0.01:
                c.save(); c.translate(0, ey); c.scale(al, al)
                eyes(c, 0, 0, 20, t, (-1, -0.3), 1.0, 1.2)
                c.restore()
            c.restore()
        w.append(obj)
        ui.append(lambda c, ox=ox, oy=oy: life_sparks(c, ox, oy - 100, t, prog(u, ts + 0.1, ts + 1.0)))
    # Lampe
    lamp_al = al

    def lamp(c):
        sw = 0.15 * math.sin(t * 6) * (u > ts + 0.3)
        c.save(); c.translate(985, FLOOR + 60); c.rotate(sw)
        line(c, [(0, 0), (0, -380)], 14)
        c.new_path(); c.move_to(-120, -380); c.line_to(120, -380); c.line_to(70, -520); c.line_to(-70, -520); c.close_path(); fill_out(c, YEL, 7)
        if lamp_al > 0.01:
            c.save(); c.translate(0, -440); c.scale(lamp_al, lamp_al); eyes(c, 0, 0, 22, t, (-1, 0.3)); c.restore()
        rrect(c, -80, -20, 160, 30, 10); fill_out(c, OUT, 3)
        c.restore()
    w.insert(1, lamp)
    hatschi(u, ts, t)
    label(u, t, F(0, 0.32), "WAS WÄRE, WENN…", "…JEDER NIESER DINGE WECKT?!", YEL, b_size=80)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.92, 1.0, eio(prog(u, 0, d))), fx=560, fy=lerp(1060, 1040, eio(prog(u, 0, d)))))


def S1(t, u, d):
    """Schlafzimmer: Schnupfen, Hatschi, Wecker springt vom Nachttisch und tanzt Stepp."""
    w, ui = [], []
    ts = V(1, 6.95); wk = V(1, 8.32); sp = V(1, 8.64); tz = V(1, 9.84)
    w.append(lambda c: room(c, t, rgb("BFE3FF"), rgb("C9905F"), win=(300, 380, 360, 420),
                            outside=lambda cc: (sky(cc), cloud(cc, 400 + 40 * math.sin(t * 0.5), 700, 1.2)), curtain=rgb("FFB347")))
    # Bett
    w.append(lambda c: (rrect(c, -300, FLOOR - 230, 560, 200, 30), fill_out(c, WOOD, 8),
                        rrect(c, -320, FLOOR - 420, 60, 420, 20), fill_out(c, WOOD2, 8),
                        rrect(c, -250, FLOOR - 300, 500, 110, 40), fill_out(c, rgb("8FD3E8"), 7)))
    w.append(lambda c: nightstand(c, 780, t))
    kw = sneeze_kw(u, ts, 1)
    kw.setdefault("brow", 0.5)
    p = bob(x=330, y=FLOOR + 10, s=0.58, t=t, look=(1, 0), **kw)
    if u > ts + 1.0:
        p.update(dict(mouth="o", es=1.4, brow_up=40, look=(1, 0), blink=1.0, head_rot=0.0, arm_l=-2.4, arm_r=2.4))
    w.append(D(p))
    w.append(lambda c: cold_nose(c, p, 1.0))
    nx, ny = nose_pos(p)
    ui.append(lambda c: sneeze_fx(c, nx, ny, 1, prog(u, ts, ts + 0.8), 1.0))
    # Wecker: auf dem Nachttisch -> Sprung -> Stepp
    top = FLOOR - 250
    if u < sp:
        cx, cy = 780, top; dance = 0.0
    else:
        q = prog(u, sp, sp + 0.7)
        cx = lerp(780, 650, q); cy = lerp(top, FLOOR + 40, q) - math.sin(q * math.pi) * 260
        dance = prog(u, tz - 0.3, tz)
    al = eback(prog(u, ts + 0.2, wk))
    ring = 1.0 if u < ts - 0.1 else 0.0
    w.append(lambda c: live_clock(c, cx, cy, 0.62, t, alive=al, dance=dance, look=(-1, -0.2), hat=prog(u, tz, tz + 0.3), ring=ring))
    ui.append(lambda c: life_sparks(c, 780, top - 120, t, prog(u, ts + 0.15, ts + 1.0)))
    if u < ts - 0.6:
        SCR.append(lambda c: WT(c, "SCHNIEF…", 540, 780, 110 * pop_in(u, 0.1, 0.2), rgb("9FD7FF"), t, sw=14))
    hatschi(u, ts, t)
    if u > tz:
        SCR.append(lambda c: WT(c, "TAPP-TAPP-TAPP!", 540, 780, 120 * pop_in(u, tz, 0.15), GOLD, t, sw=16))
        ui.append(lambda c: [B.note(c, 560 + 120 * math.sin(t * 2 + k), FLOOR - 450 - ((t * 0.8 + k * 0.33) % 1) * 250, 30) for k in range(3)] if hasattr(B, "note") else None)
    label(u, t, wk, "BOB HAT SCHNUPFEN…", "DER WECKER TANZT STEPP!", GOLD, b_size=96)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.95, 1.02, eio(prog(u, 0, d))), fx=lerp(500, 600, eio(prog(u, sp - 0.3, d))), fy=1030))


def S2(t, u, d):
    """Bad: Hatschi – die Zahnbürste schrubbt wild los, Schaum überall."""
    w, ui = [], []
    ts = V(2, 12.9); zb = V(2, 14.08); sc = V(2, 14.72); sh = V(2, 16.28)
    w.append(lambda c: bathroom(c, t))
    kw = sneeze_kw(u, ts, 1)
    p = bob(x=480, y=FLOOR + 20, s=0.58, t=t, look=(1, 0), **kw)
    if u > ts + 0.9:
        sq = 0.5 + 0.5 * math.sin(t * 30)
        p.update(dict(mouth="grin", ma=0.6, es=1.3, brow_up=30, blink=1.0, head_rot=0.0, look=(1, -0.3),
                      arm_l=-2.3, arm_r=2.3, head_dx=6 * math.sin(t * 30)))
    w.append(D(p))
    w.append(lambda c: cold_nose(c, p, 1.0 - prog(u, sh, sh + 0.6)))
    nx, ny = nose_pos(p)
    ui.append(lambda c: sneeze_fx(c, nx, ny, 1, prog(u, ts, ts + 0.8), 1.0))
    hx, hy = head_pos(p)
    # Zahnbürste: erst im Becher, dann lebendig, dann schrubbt vor Bobs Mund
    al = eback(prog(u, ts + 0.2, zb))
    if u < zb:
        bx, by, rot = 1015, FLOOR - 760, 0.2
    else:
        q = eo(prog(u, zb, zb + 0.5))
        tx = hx + 150 + 30 * math.sin(t * 28) * (u > sc); ty = hy + 80 * 0.58 + 160 + 12 * math.sin(t * 40) * (u > sc)
        bx, by = lerp(1015, tx, q), lerp(FLOOR - 760, ty, q)
        rot = lerp(0.2, -1.35, q) + 0.15 * math.sin(t * 28) * (u > sc)
    ui.append(lambda c: live_brush(c, bx, by, 0.42, rot, t, al, (-1, 0), "grin"))
    ui.append(lambda c: life_sparks(c, 1015, FLOOR - 800, t, prog(u, ts + 0.15, ts + 1.0)))
    # Schaum wächst
    fk = prog(u, sc, d)
    r = random.Random(3)
    blobs = []
    for i in range(40):
        bx_ = r.uniform(-100, 1180); by_ = r.uniform(500, FLOOR + 200)
        if r.random() < 0.4:
            bx_ = hx + r.uniform(-150, 150); by_ = hy + r.uniform(0, 160)
        start = r.uniform(0, 0.9)
        k = clamp((fk - start) / 0.2)
        if k > 0:
            blobs.append((bx_, by_ - 40 * k, r.uniform(20, 60) * eback(k), i))
    ui.append(lambda c: foam(c, t, blobs))
    if u > sc:
        SCR.append(lambda c: WT(c, "SCHRUBB-SCHRUBB!", 540, 780, 120 * pop_in(u, sc, 0.15), rgb("4CC9F0"), t, sw=16) if u < sh + 0.5 else None)
    if u > sh + 0.5:
        SCR.append(lambda c: WT(c, "SCHAUM-PARTY!", 540, 780, 120 * pop_in(u, sh + 0.5, 0.15), WHITE, t, sw=16))
    hatschi(u, ts, t)
    label(u, t, zb, "BEIM ZÄHNEPUTZEN…", "DIE ZAHNBÜRSTE LEBT!", rgb("4CC9F0"), b_size=100)
    return dict(world=w, ui=ui, cam=dict(z=lerp(1.0, 1.08, eio(prog(u, 0, d))), fx=lerp(560, 620, eio(prog(u, 0, d))), fy=1010,
                                         rot=0.01 * math.sin(t * 30) * (u > sc)))


def S3(t, u, d):
    """Küche: Pfannkuchen bekommen Flügel und flattern aus dem Fenster."""
    w, ui = [], []
    ts = V(3, 18.3); fl = V(3, 18.8); fe = V(3, 21.2)
    w.append(lambda c: kitchen(c, t, win_open=eo(prog(u, ts, ts + 0.5))))
    # Tisch
    w.append(lambda c: (rrect(c, 60, FLOOR - 330, 560, 40, 10), fill_out(c, WOOD, 7),
                        rrect(c, 100, FLOOR - 290, 30, 290, 8), fill_out(c, WOOD2, 6),
                        rrect(c, 550, FLOOR - 290, 30, 290, 8), fill_out(c, WOOD2, 6)))
    kw = sneeze_kw(u, ts, 1)
    p = bob(x=190, y=FLOOR + 40, s=0.55, t=t, look=(1, -0.3), **kw)
    if u > ts + 0.8:
        p.update(dict(mouth="o", es=1.5, brow_up=50, blink=1.0, head_rot=0.0, look=(1, -1), arm_l=-0.5, arm_r=2.6))
    w.append(D(p))
    w.append(lambda c: cold_nose(c, p, 1.0))
    nx, ny = nose_pos(p)
    ui.append(lambda c: sneeze_fx(c, nx, ny, 1, prog(u, ts, ts + 0.8), 0.9))
    w.append(lambda c: plate(c, 420, FLOOR - 340, 0.9))
    # Pfannkuchen-Stapel -> Vogelschwarm zum Fenster (790, 500)
    n = 6
    for k in range(n):
        st = fl + k * 0.28
        q = prog(u, st, st + 1.9)
        sx_, sy_ = 420, FLOOR - 360 - k * 30
        tx_, ty_ = 800 + k * 25, 470 + (k % 3) * 40
        if q <= 0:
            px, py, rot, wg = sx_, sy_, 0.0, 0.0
        else:
            ph_ = eio(q)
            px = lerp(sx_, tx_, ph_) + math.sin(q * 6 + k) * 60
            py = lerp(sy_, ty_, ph_) - math.sin(q * math.pi) * 220 + 20 * math.sin(t * 16 + k)
            rot = 0.2 * math.sin(t * 8 + k); wg = eback(prog(u, st - 0.1, st + 0.2))
        al = eback(prog(u, ts + 0.2, fl + 0.2))
        sc_ = 0.55 * (1 - 0.7 * prog(q, 0.75, 1.0))
        if q < 1:
            w.append(lambda c, px=px, py=py, rot=rot, wg=wg, al=al, k=k, sc_=sc_: pancake(c, px, py, sc_, rot, t, wg, al, k, happy=wg > 0.5))
    ui.append(lambda c: life_sparks(c, 420, FLOOR - 450, t, prog(u, ts + 0.1, ts + 0.9)))
    if u > ts + 1.2:
        SCR.append(lambda c: WT(c, "FLATTER-FLATTER!", 540, 780, 110 * pop_in(u, fl + 0.2, 0.15), PANC, t, sw=16) if u < fe else None)
    if u > fe:
        SCR.append(lambda c: WT(c, "TSCHÜSS, FRÜHSTÜCK!", 540, 780, 110 * pop_in(u, fe, 0.15), WHITE, t, sw=16))
    hatschi(u, ts, t, size=130)
    label(u, t, fl, "BEIM FRÜHSTÜCK…", "DIE PFANNKUCHEN FLIEGEN!", PANC, b_size=96)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.95, 0.9, eio(prog(u, 0, d))), fx=lerp(520, 640, eio(prog(u, fl, d))), fy=lerp(1020, 960, eio(prog(u, fl, d)))))


def S4(t, u, d):
    """Schule: Bob niest an die Tafel – die Kreide malt einen riesigen Drachen."""
    w, ui = [], []
    ts = V(4, 23.2); tf = V(4, 24.0); kr = V(4, 24.96); ma = V(4, 25.44); dr = V(4, 27.36)
    w.append(lambda c: classroom64(c, t))
    # Tafel neu (Rechnung weg, wenn der Drache kommt)
    k = prog(u, ma, dr + 0.3)

    def board(c):
        rrect(c, 150, 310, 780, 410, 12); c.set_source_rgb(*rgb("2F5D50")); c.fill()
        if k < 0.05:
            text_out(c, "7 + 5 = ?", 540, 480, 110, WHITE, sw=0)
        tip = chalk_dragon(c, k, t)
        al = eback(prog(u, ts + 0.2, kr))
        if u < kr:
            cx, cy, rot = 300, 700, 1.4
        elif k < 1:
            cx, cy, rot = tip[0] + 10, tip[1] - 30, -0.5 + 0.2 * math.sin(t * 20)
        else:
            cx, cy, rot = 900 + 10 * math.sin(t * 5), 600, 0.3
        chalk(c, cx, cy, rot, al, t)
        if k >= 1:
            sparkle(c, 820, 390, 30, 0.5 + 0.5 * math.sin(t * 8))
    w.append(board)
    # Kinder hinter den Bänken
    cheer = prog(u, dr - 0.4, dr)
    cols = [rgb("F5C542"), BLUE, rgb("9B6DDB"), rgb("F28C38")]
    for i, xk in enumerate((140, 390, 690, 940)):
        kp = kid(x=xk, y=FLOOR + 130 - abs(math.sin(t * 8 + i)) * 30 * cheer, t=t, s=0.42, body=cols[i],
                 mouth="grin" if cheer > 0.5 else "o", es=1.3, look=(0, -1),
                 arm_l=-2.5 * cheer, arm_r=2.5 * cheer, bow=(i == 1))
        w.append(D(kp))
        w.append(lambda c, xk=xk: school_desk(c, xk, FLOOR + 110, 230))
    kw = sneeze_kw(u, ts, 1)
    p = bob(x=250, y=FLOOR - 40, s=0.5, t=t, look=(1, -0.5), **kw)
    if u > ts + 0.8:
        p.update(dict(mouth="o", es=1.5, brow_up=50, blink=1.0, head_rot=0.0, look=(1, -1), arm_l=-0.5, arm_r=-2.5))
    w.append(D(p))
    w.append(lambda c: cold_nose(c, p, 1.0))
    nx, ny = nose_pos(p)
    ui.append(lambda c: sneeze_fx(c, nx, ny, 1, prog(u, ts, ts + 0.8), 0.9))
    ui.append(lambda c: life_sparks(c, 300, 700, t, prog(u, ts + 0.1, ts + 0.9)))
    hatschi(u, ts, t, size=130)
    if u > dr:
        SCR.append(lambda c: WT(c, "WOOOW!", 540, 1500, 120 * pop_in(u, dr, 0.15), GOLD, t, sw=16))
    label(u, t, kr, "IN DER SCHULE…", "DIE KREIDE MALT EINEN DRACHEN!", CHALK, b_size=86)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.9, 0.95, eio(prog(u, 0, d))), fx=540, fy=lerp(980, 960, eio(prog(u, 0, d)))))


def S5(t, u, d):
    """Der Lehrer schimpft – Bob hält sich ängstlich die Nase zu."""
    w, ui = [], []
    le = V(5, 28.48); sc = V(5, 28.8); na = V(5, 31.0)
    w.append(lambda c: classroom64(c, t))
    w.append(lambda c: (rrect(c, 150, 310, 780, 410, 12), c.set_source_rgb(*rgb("2F5D50")), c.fill(), chalk_dragon(c, 1.0, t)))
    ang = u > sc
    tp = teacher(x=800, y=FLOOR + 40, s=0.72, t=t, mirror=True, look=(-1, 0), mouth="o" if talking(u, sc, na - 0.3, t) else "frown",
                 brow=-0.9 if ang else 0.2, arm_r=lerp(0.2, 2.2, prog(u, sc, sc + 0.3)) + 0.2 * math.sin(t * 14) * ang, arm_l=-0.3)
    w.append(D(tp))
    hold = prog(u, na - 0.4, na)
    p = bob(x=340, y=FLOOR + 40, s=0.5, t=t, look=(1, -0.3), mouth="frown", brow=0.8, tears=prog(u, na, na + 0.6), tt=t,
            arm_l=lerp(-0.3, -2.9, hold), arm_r=lerp(0.3, 2.85, hold), sy=1.0 - 0.05 * hold, es=1.0)
    w.append(D(p))
    w.append(lambda c: cold_nose(c, p, 1.0))
    if ang:
        thx, thy = head_pos(tp)
        ui.append(lambda c: say(c, thx - 160, thy - 230, ["Hier wird", "NICHT geniest!"], pop_in(u, sc, 0.2), (0.3, 1), size=52, col=rgb("E8EEF8")))
    label(u, t, na - 0.4, "DER LEHRER SCHIMPFT…", "BOB HÄLT DIE NASE ZU.", rgb("9FD7FF"), b_size=100)
    return dict(world=w, ui=ui, cam=dict(z=lerp(1.0, 1.1, eio(prog(u, 0, d))), fx=lerp(560, 430, eio(prog(u, na - 1.0, d))), fy=1040))


def S6(t, u, d):
    """Kevin flüstert hinter Bob: Dein Niesen macht mich reich."""
    w, ui = [], []
    fl = V(6, 32.88); ke = V(6, 33.36); de = V(6, 34.48); re = V(6, 35.76)
    w.append(lambda c: classroom64(c, t))
    w.append(lambda c: (c.rectangle(-3000, -3000, 8000, 8000), c.set_source_rgba(0.08, 0.05, 0.2, 0.45), c.fill()))
    p = bob(x=430, y=FLOOR + 40, s=0.55, t=t, look=(1, 0) if u < ke + 0.2 else (-1, -0.2), mouth="frown", brow=0.8,
            arm_l=-2.9, arm_r=2.85, es=1.0 + 0.4 * (u > ke))
    w.append(D(p))
    w.append(lambda c: cold_nose(c, p, 1.0))
    kx = lerp(-200, 170, eo(prog(u, fl - 0.3, ke + 0.3)))
    kp = kevin(x=kx, y=FLOOR + 40, s=0.58, t=t, look=(1, 0), mouth="grin" if u > re else ("o" if talking(u, de, re + 0.5, t) else "smile"),
               brow=-0.7, arm_l=-0.4, arm_r=lerp(0.3, 2.5, prog(u, de - 0.3, de)), head_dx=30)
    w.append(D(kp))
    w.append(lambda c: glow(c, kx + 40, FLOOR - 340, 320, (0.4, 1.0, 0.5), 0.25))
    if u > de:
        khx, khy = head_pos(kp)
        ui.append(lambda c: say(c, khx + 220, khy - 260, ["Dein Niesen", "macht mich REICH."], pop_in(u, de, 0.2), (-0.4, 1), size=52, col=rgb("DFFFE6")))
    if u > re:
        ui.append(lambda c: [coin(c, 200 + k * 150, 900 - ((t * 0.9 + k * 0.2) % 1) * 200, 30, t * 5 + k) for k in range(5)])
    label(u, t, ke, "DA FLÜSTERT…", "KEVIN!", KEV, b_size=130)
    return dict(world=w, ui=ui, cam=dict(z=lerp(1.05, 1.18, eio(prog(u, 0, d))), fx=lerp(380, 330, eio(prog(u, 0, d))), fy=1040))


DX, DS = 560, 0.62   # Dino-Position im Museum


def S7(t, u, d):
    """Museum: Kevin pustet Bob eine Handvoll Pfeffer ins Gesicht."""
    w, ui = [], []
    pu = V(7, 37.64); mu = V(7, 38.88); pf = V(7, 40.08); ge = V(7, 40.8)
    w.append(lambda c: museum67(c, t))
    w.append(lambda c: pedestal(c, DX, FLOOR - 40, 1000))
    w.append(lambda c: dino(c, DX, FLOOR - 150, DS, t, alive=0.0))
    # Bob rechts, Kevin links
    tick = prog(u, pf - 0.2, ge + 0.4)
    p = bob(x=700, y=FLOOR + 170, s=0.58, t=t, mirror=True, look=(-1, 0), mouth="o" if u > pf else "smile",
            blink=lerp(1.0, 0.15, prog(u, ge, ge + 0.3)), brow=0.5 * (u > pf), head_rot=-0.12 * tick, es=1.0 + 0.3 * (pf < u < ge))
    w.append(D(p))
    w.append(lambda c: cold_nose(c, p, 0.6 + 0.4 * tick, dirn=-1))
    kx = lerp(-150, 330, eo(prog(u, 0, pu)))
    kp = kevin(x=kx, y=FLOOR + 170, s=0.58, t=t, look=(1, 0), mouth="grin" if u < pf else "o", ma=1.2, brow=-0.7,
               arm_r=lerp(0.3, 1.7, prog(u, pu, pf)), arm_l=-0.3)
    if u < pu:
        walk(kp, t, 14, 0.35)
    w.append(D(kp))
    hxk, hyk = hand(kp, 1)
    if pu - 0.2 < u < pf:
        w.append(lambda c: [c.new_path(), c.arc(hxk, hyk - 10, 28, 0, 2 * math.pi), c.set_source_rgb(*rgb("2D2A26")), c.fill()])
    nx, ny = nose_pos(p, -1)
    ui.append(lambda c: pepper(c, t, hxk, hyk, nx, ny, prog(u, pf, ge + 0.2), 1 - prog(u, ge + 0.6, d)))
    if u > pf:
        SCR.append(lambda c: WT(c, "PFFFFFT!", 540, 780, 130 * pop_in(u, pf, 0.15), rgb("C9B79C"), t, sw=16))
    if u > ge:
        SCR.append(lambda c: WT(c, "HA… HAA…", 540, 1520, 110 * pop_in(u, ge, 0.15), WHITE, t, sw=14))
    label(u, t, mu - 0.2, "AM NACHMITTAG…", "PFEFFER IM MUSEUM!", rgb("C9B79C"), b_size=110)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.66, 1.0, eio(prog(u, 0, pu + 0.8))), fx=lerp(560, 520, eio(prog(u, 0, pu + 0.8))), fy=lerp(940, 1220, eio(prog(u, 0, pu + 0.8)))))


def S8(t, u, d):
    """HAAATSCHI! – und das Dino-Skelett blinzelt."""
    w, ui = [], []
    ts = V(8, 41.9); sk = V(8, 43.56); bl = V(8, 44.72)
    w.append(lambda c: museum67(c, t))
    w.append(lambda c: pedestal(c, DX, FLOOR - 40, 1000))
    blink = 0.1 if bl < u < bl + 0.25 or bl + 0.45 < u < bl + 0.6 else 1.0
    al = eback(prog(u, ts + 0.3, sk))
    w.append(lambda c: dino(c, DX, FLOOR - 150, DS, t, alive=al, blink=blink, look=(0.6, 0.4), tremble=0.3 * (ts < u < ts + 0.6)))
    kw = sneeze_kw(u, ts, 1)
    p = bob(x=700, y=FLOOR + 170, s=0.58, t=t, mirror=True, look=(-1, 0), **kw)
    if u > ts + 0.9:
        p.update(dict(mouth="o", es=1.5, brow_up=50, blink=1.0, head_rot=0.0, look=(-0.5, -1), arm_l=-2.5, arm_r=2.5))
    w.append(D(p))
    w.append(lambda c: cold_nose(c, p, 1.0, dirn=-1))
    nx, ny = nose_pos(p, -1)
    ui.append(lambda c: sneeze_fx(c, nx, ny, -1, prog(u, ts, ts + 0.9), 1.4))
    kp = kevin(x=330, y=FLOOR + 170, s=0.58, t=t, look=(1, -1), mouth="grin" if u > sk else "o", brow=-0.7 if u > sk else 0.5,
               rot=-0.25 * eback(prog(u, ts, ts + 0.3)) * (1 - prog(u, ts + 0.8, ts + 1.4)), arm_l=-2.0, arm_r=2.0)
    w.append(D(kp))
    hdx, hdy = dino_pt(DX, FLOOR - 150, DS, 560, -1000)
    ui.append(lambda c: life_sparks(c, hdx, hdy, t, prog(u, ts + 0.2, ts + 1.2), 220))
    hatschi(u, ts, t, "HAAATSCHI!", YEL, 170)
    if u > bl:
        SCR.append(lambda c: WT(c, "*BLINZEL*", 540, 1500, 120 * pop_in(u, bl, 0.15), WHITE, t, sw=14))
    zoom = eio(prog(u, sk - 0.4, sk + 0.6))
    label(u, t, sk, "HAAATSCHI!", "DAS DINO-SKELETT BLINZELT!", BONE, b_size=92)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.95, 1.7, zoom), fx=lerp(520, hdx - 20, zoom), fy=lerp(1180, hdy + 40, zoom)))


def S9(t, u, d):
    """Knochen klappern, der Dino stampft los, alle Besucher rennen schreiend davon."""
    w, ui = [], []
    kn = V(9, 45.6); st = V(9, 47.12); be = V(9, 48.32)
    go = prog(u, st, d)
    off = go * 900
    w.append(lambda c: museum67(c, t, off * 0.0))
    rattle = prog(u, kn, kn + 0.3) * (1 - prog(u, st, st + 0.3))
    ph = t * 5 * (u > st)
    dxw = DX - 150 + off * 0.0 + go * 200
    if u < st:
        w.append(lambda c: pedestal(c, DX, FLOOR - 40, 1000))
    base = FLOOR - 150 if u < st else lerp(FLOOR - 150, FLOOR + 80, eo(prog(u, st, st + 0.6)))
    w.append(lambda c: dino(c, dxw if u > st else DX, base, DS, t, alive=1.0, ph=ph, walk_amp=1.0 * (u > st), tremble=rattle,
                            head=(560, -1000 + 40 * math.sin(ph)), mouth=0.6 * (u > st), look=(1, 0.3), flip=False))
    if u < st:
        SCR.append(lambda c: WT(c, "KLAPPER-KLAPPER!", 540, 780, 120 * pop_in(u, kn, 0.15), BONE, t, sw=16))
    else:
        SCR.append(lambda c: WT(c, "STAMPF! STAMPF!", 540, 780, 130 * pop_in(u, st, 0.15), rgb("FF9F43"), t, sw=16))
        tk = u - st
        for k in range(8):
            if abs(tk - k * 0.63) < 0.05:
                IMPACTS.append((t, 0.25))
    # Besucher rennen nach links aus dem Bild
    cols = [rgb("F5C542"), BLUE, rgb("9B6DDB"), rgb("F28C38"), PINK, rgb("4ECDC4")]
    for k in range(6):
        sx = 700 + k * 120
        q = prog(u, be - 0.6 + k * 0.08, d)
        vx = sx - q * 1500
        vp = visitor(vx, FLOOR + 150 + (k % 2) * 40, 0.42 + 0.04 * (k % 3), t, cols[k], ph=k * 0.7, flip=True)
        if q > 0:
            ui.append(D(vp))
    if u > be:
        SCR.append(lambda c: WT(c, "AAAAAH!", 540, 1500, 130 * pop_in(u, be, 0.15), RED, t, sw=16))
    label(u, t, st, "KNOCHEN KLAPPERN…", "DER DINO STAMPFT LOS!", rgb("FF9F43"), b_size=100)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.78, 0.82, go), fx=lerp(560, 640, go), fy=lerp(880, 950, go), rot=0.006 * math.sin(t * 25) * (u > st)))


def S10(t, u, d):
    """Kevin grinst: Ein lebendiger Dino bringt Millionen! – und wirft ein Lasso."""
    w, ui = [], []
    gr = V(10, 50.72); ei_ = V(10, 51.36); mi = V(10, 52.96); wi = V(10, 54.16); la = V(10, 54.72)
    w.append(lambda c: museum67(c, t, 0, 0.1))
    dxb = 700; base = FLOOR + 80
    w.append(lambda c: dino(c, dxb, base, 0.55, t, alive=1.0, ph=t * 2, walk_amp=0.3, head=(520, -960), look=(-1, 0.3) if u > wi else (1, 0),
                            flip=True, mouth=0.4 * (u > la)))
    kp = kevin(x=180, y=FLOOR + 200, s=0.55, t=t, look=(1, -0.6), mouth="grin" if not talking(u, ei_, mi + 0.6, t) else "o", ma=1.1, brow=-0.8,
               arm_l=-0.4, arm_r=(2.6 + 0.5 * math.sin(t * 14)) if u < wi else lerp(2.6, 1.6, prog(u, wi, wi + 0.3)))
    w.append(D(kp))
    hx, hy = hand(kp, 1)
    hdx, hdy = dino_pt(dxb, base, 0.55, 520, -960, True)
    neck = dino_pt(dxb, base, 0.55, 420, -860, True)
    if u < wi:
        sp = t * 10
        ui.append(lambda c: lasso_rope(c, hx, hy, hx + 60 * math.cos(sp), hy - 160, 90, 1.0, sp * 0.2))
    else:
        q = eo(prog(u, wi, la + 0.2))
        lx = lerp(hx + 60, neck[0], q); ly = lerp(hy - 160, neck[1], q) - math.sin(q * math.pi) * 200
        ui.append(lambda c: lasso_rope(c, hx, hy, lx, ly, lerp(90, 110, q), q, t * 3 * (1 - q)))
    if u > gr:
        khx, khy = head_pos(kp)
        lines_ = ["Ein lebendiger Dino", "bringt MILLIONEN!"]
        ui.append(lambda c: say(c, khx + 230, khy - 280, lines_, pop_in(u, ei_, 0.2), (-0.4, 1), size=50, col=rgb("DFFFE6")))
    if u > mi:
        ui.append(lambda c: [coin(c, 120 + k * 130, 800 - ((t + k * 0.3) % 1) * 160, 28, t * 6 + k) for k in range(4)])
    if u > la:
        SCR.append(lambda c: WT(c, "ZACK!", 540, 1500, 140 * pop_in(u, la, 0.12), rgb("C89B5C"), t, sw=16))
    label(u, t, wi, "KEVIN GRINST…", "UND WIRFT EIN LASSO!", KEV, b_size=110)
    return dict(world=w, ui=ui, cam=dict(z=lerp(1.0, 0.86, eio(prog(u, wi - 0.5, d))), fx=lerp(420, 540, eio(prog(u, wi - 0.5, d))), fy=lerp(1130, 1010, eio(prog(u, wi - 0.5, d)))))


def S11(t, u, d):
    """Der Dino zittert vor Angst und versteckt seinen Kopf hinter einer Säule."""
    w, ui = [], []
    zi = V(11, 56.16); ve = V(11, 57.44); sa = V(11, 58.88)
    w.append(lambda c: museum67(c, t, 0, 0.35, cols=()))
    dxb = 560; base = FLOOR + 80
    q = eio(prog(u, ve - 0.2, sa))
    head = (lerp(520, 760, q), lerp(-960, -780, q))
    w.append(lambda c: dino(c, dxb, base, 0.55, t, alive=1.0, head=head, head_rot=0.2 * q, look=(-1, 0.2), blink=1.0,
                            tremble=prog(u, zi - 0.3, zi + 0.2), mouth=0.0))
    # Säule davor
    colx = dino_pt(dxb, base, 0.55, 760, 0)[0] + 20
    w.append(lambda c: column(c, colx, 250, FLOOR, 190))
    # Tränen-Tropfen an der Säule
    if u > sa:
        ui.append(lambda c: [(c.new_path(), c.arc(colx - 90, 900 + ((t * 0.8 + k * 0.5) % 1) * 300, 12, 0, 2 * math.pi),
                               c.set_source_rgba(0.43, 0.78, 1.0, 0.9), c.fill()) for k in range(2)])
    # zitternde Knie-Linien
    if u > zi:
        SCR.append(lambda c: WT(c, "*ZITTER*", 540, 780, 120 * pop_in(u, zi, 0.15), rgb("9FD7FF"), t, sw=14))
        ui.append(lambda c: [line(c, [(dxb - 250 + k * 170, FLOOR - 160), (dxb - 230 + k * 170, FLOOR - 120)], 6, WHITE, 0.7) for k in range(4)])
    label(u, t, ve, "DOCH DER DINO HAT ANGST…", "ER VERSTECKT SICH!", rgb("9FD7FF"), b_size=110)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.84, 0.95, eio(prog(u, 0, d))), fx=lerp(560, 660, eio(prog(u, 0, d))), fy=lerp(990, 1040, eio(prog(u, 0, d)))))


def S12(t, u, d):
    """Bob streichelt dem Dino über die Nase."""
    w, ui = [], []
    stl = V(12, 59.92); ke = V(12, 61.52); al = V(12, 63.68)
    w.append(lambda c: museum67(c, t, 0, 0.2, cols=(-420, 1500)))
    dxb = 380; base = FLOOR + 80; s = 0.55
    q = eio(prog(u, 0, stl + 0.6))
    head = (lerp(700, 560, q), lerp(-800, -330, q))
    w.append(lambda c: dino(c, dxb, base, s, t, alive=1.0, head=head, head_rot=0.35 * q, look=(1, 0.3), blink=lerp(1.0, 0.5, prog(u, al, al + 0.5)),
                            happy=u > al + 0.5, blush=prog(u, ke, al), tremble=0.5 * (1 - prog(u, 0.0, stl + 0.4))))
    hx, hy = dino_pt(dxb, base, s, head[0], head[1])
    pet = prog(u, stl, stl + 0.4)
    p = bob(x=hx + 260, y=FLOOR + 140, s=0.52, t=t, mirror=True, look=(-1, 0.2), mouth="smile", brow=0.4 * (u < al),
            arm_r=lerp(0.3, 1.9 + 0.35 * math.sin(t * 5), pet), arm_l=-0.3, happy=u > al + 0.5)
    w.append(D(p))
    w.append(lambda c: cold_nose(c, p, 0.7, dirn=-1))
    if u > ke:
        bhx, bhy = head_pos(p)
        ui.append(lambda c: say(c, bhx - 40, bhy - 280, ["Keine Angst." if u < al - 1.2 else "Du warst nur", "" if u < al - 1.2 else "sehr lange allein."],
                                pop_in(u, ke, 0.2), (0.2, 1), size=50, col=rgb("FFF0D6")) if u < al - 1.2 else
                  say(c, bhx - 40, bhy - 280, ["Du warst nur", "sehr lange allein."], 1.0, (0.2, 1), size=50, col=rgb("FFF0D6")))
    if u > al + 0.4:
        ui.append(lambda c: hearts_burst(c, u, al + 0.4, hx, hy - 60, 7, 5, 260))
    label(u, t, ke, "BOB STREICHELT IHN…", "„KEINE ANGST.“", rgb("FFB3C7"), b_size=110)
    return dict(world=w, ui=ui, cam=dict(z=lerp(0.95, 1.22, eio(prog(u, 0, d))), fx=lerp(560, hx + 120, eio(prog(u, 0, d))), fy=lerp(1080, 1230, eio(prog(u, 0, d)))))


def S13(t, u, d):
    """Der Dino schnurrt – und wickelt Kevin vorsichtig in sein eigenes Lasso."""
    w, ui = [], []
    sn = V(13, 65.04); wi = V(13, 66.64); la = V(13, 68.88)
    w.append(lambda c: museum67(c, t, 0, 0.0, cols=(-420, 1500)))
    dxb = 420; base = FLOOR + 80; s = 0.55
    wrap = prog(u, wi, la)
    # Schwanz zielt auf Kevin (links)
    kx = 70
    tail = (lerp(-880, -650, wrap), lerp(-320, -120, wrap))
    purr = 0.5 + 0.5 * math.sin(t * 30)
    w.append(lambda c: dino(c, dxb, base, s, t, alive=1.0, head=(560, -420 + 10 * purr * (u > sn)), head_rot=0.3, happy=True,
                            blush=1.0, tail=tail, look=(-1, 0)))
    hx, hy = dino_pt(dxb, base, s, 560, -420)
    p = bob(x=hx + 190, y=FLOOR + 140, s=0.52, t=t, mirror=True, look=(-1, 0), mouth="grin", happy=True, arm_r=1.8, arm_l=-0.3)
    w.append(D(p))
    kp = kevin(x=kx, y=FLOOR + 160, s=0.5, t=t, look=(1, -0.4), mouth="o", es=1.4, brow=0.6, arm_l=-0.2, arm_r=0.2,
               rot=0.05 * math.sin(t * 20) * (u > la))
    w.append(lambda c: tied_kevin(c, kp, t, wrap))
    if u > sn:
        SCR.append(lambda c: WT(c, "SCHNURRRR…", 540, 780, 120 * pop_in(u, sn, 0.15), rgb("FFB3C7"), t, sw=16) if u < wi + 0.4 else None)
        ui.append(lambda c: [(c.save(), c.translate(hx + 100, hy - 180 - k * 60), text_out(c, "♥" if False else "~", 0, 0, 60, PINK, sw=6), c.restore())
                             for k in range(0)])
        ui.append(lambda c: hearts_burst(c, u, sn, hx + 40, hy - 80, 6, 8, 220))
    if u > la:
        SCR.append(lambda c: WT(c, "VERSCHNÜRT!", 540, 1500, 130 * pop_in(u, la, 0.15), rgb("C89B5C"), t, sw=16))
    label(u, t, wi, "DER DINO SCHNURRT…", "KEVIN IM EIGENEN LASSO!", rgb("C89B5C"), b_size=96)
    return dict(world=w, ui=ui, cam=dict(z=0.98, fx=lerp(600, 470, eio(prog(u, wi - 0.5, la))), fy=lerp(1200, 1230, eio(prog(u, 0, d)))))


def S14(t, u, d):
    """Dino-Ritt durch die Stadt, alle Kinder jubeln."""
    w, ui = [], []
    tr = V(14, 69.76); sd = V(14, 71.28); ju = V(14, 72.72)
    off = u * 420
    w.append(lambda c: town(c, t, off=off))
    dxb = 560; base = FLOOR + 80; s = 0.55
    ph = t * 5

    def ride(c):
        bp = bob(x=-10, y=-560, s=0.9, t=t, sit=1.0, mouth="grin", happy=u > ju, look=(1, 0), arm_l=-2.6 + 0.2 * math.sin(t * 9), arm_r=2.6 - 0.2 * math.sin(t * 9))
        draw_bob(c, bp)
    w.append(lambda c: dino(c, dxb, base, s, t, alive=1.0, ph=ph, walk_amp=1.0, head=(560, -1000 + 30 * math.sin(ph)), happy=True, blush=0.8, rider=ride))
    cheer = prog(u, ju - 0.5, ju)
    cols = [rgb("F5C542"), BLUE, rgb("9B6DDB"), rgb("F28C38"), PINK, rgb("4ECDC4"), RED]
    for k in range(7):
        kx = ((k * 220 - off * 0.6) % 1700) - 300
        kp = kid(x=kx, y=FLOOR + 200 - abs(math.sin(t * 8 + k)) * 40 * (0.3 + cheer), t=t, s=0.42, body=cols[k], mouth="grin", happy=cheer > 0.5,
                 arm_l=-2.6, arm_r=2.6, look=(0, -1), bow=(k % 3 == 1))
        ui.append(D(kp))
    if u > ju:
        POST.append(lambda c: confetti(c, t, ST[14] + ju, 1.0, 70))
        SCR.append(lambda c: WT(c, "HURRAAA!", 540, 780, 140 * pop_in(u, ju, 0.15), GOLD, t, sw=16))
    label(u, t, sd, "EIN DINO-RITT…", "DURCH DIE GANZE STADT!", GOLD, b_size=100)
    return dict(world=w, ui=ui, cam=dict(z=0.8, fx=600, fy=lerp(990, 970, prog(u, 0, d))))


def S15(t, u, d):
    """Abends: Bob gesund – doch jetzt niest Kevin."""
    w, ui = [], []
    we = V(15, 75.76); do = V(15, 76.3); ts = V(15, 77.95)
    kev = u > do
    if not kev:
        w.append(lambda c: bob_room(c, t))
        p = bob(x=430, y=FLOOR + 40, s=0.6, t=t, mouth="grin", happy=u > we, look=(0, 0), arm_l=-2.5, arm_r=2.5 if u > we else 0.3)
        w.append(D(p))
        w.append(lambda c: cold_nose(c, p, 1.0 - prog(u, we - 0.3, we + 0.2)))
        if u > we:
            ui.append(lambda c: life_sparks(c, 430, FLOOR - 340, t, prog(u, we, we + 0.8), 180))
            SCR.append(lambda c: WT(c, "GESUND!", 540, 780, 140 * pop_in(u, we, 0.15), GREEN, t, sw=16))
        cam = dict(z=1.02, fx=520, fy=1030)
    else:
        w.append(lambda c: kevin_room(c, t))
        w.append(lambda c: shelf(c, 800, FLOOR - 430, 440))
        w.append(lambda c: run_pig(c, 800, FLOOR - 430, 0.55, t, alive=0.0, shake=0.3 * (u > ts)))
        kw = sneeze_kw(u, ts, 1)
        kp = kevin(x=330, y=FLOOR + 40, s=0.58, t=t, look=(1, 0), **kw)
        if u > ts + 0.9:
            kp.update(dict(mouth="o", es=1.4, brow_up=40, blink=1.0, head_rot=0.0, look=(1, -0.5)))
        w.append(D(kp))
        w.append(lambda c: cold_nose(c, kp, 1.0))
        nx, ny = nose_pos(kp)
        ui.append(lambda c: sneeze_fx(c, nx, ny, 1, prog(u, ts, ts + 0.8), 1.1))
        hatschi(u, ts, t, "HATSCHI!", KEV, 160)
        if u < ts - 0.4:
            SCR.append(lambda c: WT(c, "DOCH JETZT…", 540, 780, 120 * pop_in(u, do, 0.15), WHITE, t, sw=14))
        cam = dict(z=1.0, fx=lerp(520, 600, prog(u, ts, d)), fy=1020)
    label(u, t, do, "AM ABEND…", "KEVIN NIEST!", KEV, b_size=120)
    return dict(world=w, ui=ui, cam=cam)


def S16(t, u, d):
    """TWIST: Das Sparschwein springt vom Regal und rennt mit dem Geld davon."""
    w, ui = [], []
    sp = V(16, 79.2); sj = V(16, 79.84); re = V(16, 80.96); ge = V(16, 82.08)
    w.append(lambda c: kevin_room(c, t))
    w.append(lambda c: shelf(c, 800, FLOOR - 430, 440))
    al = eback(prog(u, 0.05, sp))
    if u < sj:
        px, py, run = 800, FLOOR - 430, 0.0
    else:
        q = prog(u, sj, sj + 0.7)
        px = lerp(800, 700, q); py = lerp(FLOOR - 430, FLOOR + 60, q) - math.sin(q * math.pi) * 250
        run = prog(u, re - 0.4, re)
        if u > re:
            px = 700 + (u - re) * 330
    w.append(lambda c: run_pig(c, px, py, 0.55, t, alive=al, run=run, flip=False, look=(1, 0) if u > re - 0.2 else (-1, 0.2)))
    ui.append(lambda c: life_sparks(c, 800, FLOOR - 550, t, prog(u, 0.0, 0.9), 160))
    # Münzen kullern hinterher
    if u > re:
        def coins_fx(c):
            for k in range(14):
                q = (u - re) - k * 0.12
                if q < 0:
                    continue
                cx = px - 170 - k * 40 + q * 60
                cy = py - 120 + q * 300 - (q * 700 - q * q * 900) * (q < 0.8)
                cy = min(cy, FLOOR + 50 + (k % 3) * 20)
                coin(c, cx, cy, 24, t * 8 + k)
        ui.append(coins_fx)
    kp = kevin(x=320 if u < re else 320 + (u - re) * 250, y=FLOOR + 40, s=0.58, t=t, look=(1, -0.5) if u < re else (1, 0),
               mouth="o", ma=1.3, es=1.5, brow=0.7, tears=prog(u, ge, ge + 0.4), tt=t,
               arm_l=-2.6 if u < re else -1.5, arm_r=2.6 if u < re else 2.8)
    if u > re:
        walk(kp, t, 18, 0.5)
    w.append(D(kp))
    w.append(lambda c: cold_nose(c, kp, 1.0))
    if u > sj:
        SCR.append(lambda c: WT(c, "HOPP!", 540, 780, 130 * pop_in(u, sj, 0.12), PIG, t, sw=16) if u < re else None)
    if u > re:
        SCR.append(lambda c: WT(c, "MEIN GELD!!!", 540, 780, 140 * pop_in(u, re + 0.2, 0.15), RED, t, sw=16))
        kx, ky = head_pos(kp)
    label(u, t, sj, "SEIN SPARSCHWEIN…", "HAUT MIT DEM GELD AB!", PIG, b_size=100)
    return dict(world=w, ui=ui, cam=dict(z=lerp(1.15, 0.92, eio(prog(u, sj, re + 0.5))), fx=lerp(700, 860, eio(prog(u, sj, d))), fy=lerp(960, 1030, eio(prog(u, sj, re + 0.5)))))


def S17(t, u, d):
    schreib = V(17, 85.64)
    folge = V(17, 87.28)
    w = [lambda c: rays_bg(c, t, rgb("FF7A59"), rgb("FF9A7A"))]
    kq = prog(u, 0, 0.3)

    def endcard(c):
        c.set_source_rgba(0.03, 0.04, 0.15, 0.4 * kq); c.paint()
        s1 = max(0.001, eback(prog(u, 0.05, 0.35)))
        c.save(); c.translate(540, 540); c.scale(s1, s1); c.translate(-540, -540)
        text_out(c, "Was würde bei DIR", 540, 420, 84, WHITE, sw=14)
        text_out(c, "lebendig,", 540, 545, 120, YEL, sw=16)
        text_out(c, "wenn du niest?", 540, 665, 90, rgb("FFB3C7"), sw=16)
        c.restore()
        s2 = max(0.001, eback(prog(u, 0.4, 0.7)))
        c.save(); c.translate(0, 0)
        dino(c, 330, 1370, 0.36 * s2, t, alive=1.0, ph=t * 4, walk_amp=0.4, head=(560, -1000 + 30 * math.sin(t * 4)), happy=True, blush=1.0)
        c.restore()
        p = bob(x=820, y=1370 - abs(math.sin(t * 5)) * 30, s=0.5 * s2, t=t, mouth="grin", happy=True, arm_l=-2.5, arm_r=2.5, mirror=True)
        draw_bob(c, p)
        live_clock(c, 620, 1370, 0.35 * s2, t, alive=1.0, dance=1.0, hat=1.0)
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
ZBOOST = {0: (1.0, 0), 17: (1.0, 0), 7: (1.05, 40), 8: (1.05, 40), 9: (1.05, 40), 10: (1.05, 40), 11: (1.05, 40),
          12: (1.05, 40), 13: (1.05, 40), 14: (1.05, 40)}


def frame(ctx, t):
    B.CAPTIONS = CAPTIONS
    IMPACTS.clear(); IMPACTS.extend(BASE_IMPACTS)
    LAB.clear(); SCR.clear(); POST.clear()
    i = max(k for k in range(len(FNS)) if ST[k] <= t)
    i = min(i, len(FNS) - 1)
    r = FNS[i](t, t - ST[i], ST[i + 1] - ST[i])
    B.IMPACTS[:] = IMPACTS
    cam = dict(r.get("cam", {}))
    zb = ZBOOST.get(i, (1.15, 60))
    cam["z"] = cam.get("z", 1.0) * zb[0]; cam["fy"] = cam.get("fy", 960) + zb[1]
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
        os.makedirs("stills67", exist_ok=True)
        for ts in sys.argv[2:]:
            render_png(float(ts), f"stills67/f_{float(ts):05.2f}.png")
    elif sys.argv[1] == "st":
        print(ST, DUR)
    elif sys.argv[1] == "sheet":
        os.makedirs("stills67", exist_ok=True)
        ts = []
        for i in range(len(FNS)):
            for f in (0.3, 0.85):
                ts.append(round(ST[i] + f * (ST[i + 1] - ST[i]), 2))
        for tt in ts:
            render_png(tt, f"stills67/s_{tt:06.2f}.png")
        print(" ".join(f"stills67/s_{tt:06.2f}.png" for tt in ts))
    else:
        render_range(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
