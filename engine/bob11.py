#!/usr/bin/env python3
"""Was wäre, wenn dein Schatten kündigt? (>60 s)"""
import sys, os, math, random, subprocess
import cairo
import bob as B
from bob import (W, H, FPS, FLOOR, S, rgb, clamp, lerp, prog, eo, ei, eio, eback, bob, walk, draw_bob,
                 dust, hearts_burst, sparkle, heart, text_out, rrect, fill_out, line, background, head_pos,
                 wobble, star, bubble, OUT, WHITE, YEL, GOLD, GREEN, GREY, RED, BLUE, PINK, SKIN, TEAR)
from bob3 import hand_pos, poof, sweat, faded, note, speed_lines, lamp_post
from bob5 import bed, blanket, zzz
from bob6 import overlay, sign, beams
from bob9 import mirror_frame, confetti
from bob4 import skyline
from bob8 import cloud_rain

LENA = rgb("F5C542"); TOM = rgb("9B6DDB"); ALI = rgb("F28C38"); KEV = rgb("5DBB63")
SH = (0.06, 0.06, 0.13)

# scene starts (s) – tuned to voiceover lengths
ST = [0, 3.4, 10.6, 14.2, 16.8, 20.6, 23.6, 26.4, 30.3, 33.3, 36.5, 39.3, 43.3, 46.9, 49.5, 52.9, 56.3, 61.7]
DUR = ST[-1]


def silhouette(ctx, p, a=0.96, eyes=True):
    ctx.push_group(); draw_bob(ctx, p); pat = ctx.pop_group()
    ctx.set_source_rgba(*SH, a); ctx.mask(pat)
    if eyes and not p.get("center") and abs(p["rot"]) < 0.3:
        hx, hy = head_pos(p)
        s = p["s"]
        for ex in (-50, 50):
            ctx.new_path(); ctx.save(); ctx.translate(hx + ex * s + p["look"][0] * 10, hy - 15 * s); ctx.scale(1, 0.6 if p.get("happy") else 1)
            ctx.arc(0, 0, 18 * s, 0, 2 * math.pi); ctx.restore(); ctx.set_source_rgba(1, 1, 1, 0.9 * a); ctx.fill()


def floor_shadow(ctx, p, a=0.55):
    ctx.save()
    fx = p["x"]
    ctx.transform(cairo.Matrix(1, 0, -0.55, -0.13, 0.55 * FLOOR, 1.13 * FLOOR))
    ctx.push_group(); draw_bob(ctx, p); pat = ctx.pop_group()
    ctx.set_source_rgba(0, 0, 0.05, a); ctx.mask(pat)
    ctx.restore()


def sunny_bg(ctx, sun=True):
    g = cairo.LinearGradient(0, 0, 0, FLOOR)
    g.add_color_stop_rgb(0, 0.33, 0.55, 0.85); g.add_color_stop_rgb(1, 0.65, 0.8, 0.95)
    ctx.rectangle(-600, -600, W + 1200, FLOOR + 600); ctx.set_source(g); ctx.fill()
    if sun:
        ctx.new_path(); ctx.arc(170, 620, 95, 0, 2 * math.pi); fill_out(ctx, YEL, 8)
    ctx.rectangle(-600, FLOOR, W + 1200, H); ctx.set_source_rgb(*rgb("C9C3B6")); ctx.fill()
    line(ctx, [(-600, FLOOR), (W + 600, FLOOR)], 6, rgb("A39D90"))


def paper_note(ctx, x, y, sc, rot, lines_shown):
    if sc <= 0.01:
        return
    ctx.new_path(); ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc)
    rrect(ctx, -330, -260, 660, 520, 14); fill_out(ctx, rgb("FFFDF2"), 8)
    for i in range(7):
        line(ctx, [(-290, -150 + i * 60), (290, -150 + i * 60)], 3, rgb("C9D6EA"))
    ctx.restore()
    texts = [("Ich kündige!", -120, 92, OUT), ("Gezeichnet:", 10, 56, GREY), ("Dein Schatten", 100, 80, OUT)]
    for i, (txt, dy, size, col) in enumerate(texts):
        if lines_shown > i:
            k = clamp(lines_shown - i)
            ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc)
            ctx.select_font_face("Poppins", cairo.FONT_SLANT_ITALIC, cairo.FONT_WEIGHT_BOLD); ctx.set_font_size(size)
            e = ctx.text_extents(txt)
            ctx.rectangle(-e.width / 2 - 10, dy - size, (e.width + 20) * k, size * 1.4); ctx.clip()
            ctx.move_to(-e.width / 2 - e.x_bearing, dy); ctx.set_source_rgb(*col); ctx.show_text(txt); ctx.new_path()
            ctx.restore()


def dog(ctx, x, y, s, t, bark=0.0):
    ctx.new_path(); ctx.save(); ctx.translate(x, y); ctx.scale(s, s)
    for lx in (-80, -40, 40, 80):
        line(ctx, [(lx, 30), (lx, 110)], 16, rgb("8B5A3C"))
    rrect(ctx, -120, -50, 240, 100, 45); fill_out(ctx, rgb("C68B59"), 7)
    line(ctx, [(-120, -20), (-170, -70 - 20 * math.sin(t * 15))], 12, rgb("8B5A3C"))
    ctx.save(); ctx.translate(140, -70 - 10 * bark)
    ctx.new_path(); ctx.arc(0, 0, 60, 0, 2 * math.pi); fill_out(ctx, rgb("C68B59"), 7)
    rrect(ctx, 20, -10 + 6 * bark, 80, 50, 22); fill_out(ctx, rgb("B07A4A"), 6)
    ctx.new_path(); ctx.arc(92, 5, 10, 0, 2 * math.pi); ctx.set_source_rgb(*OUT); ctx.fill()
    ctx.new_path(); ctx.arc(10, -15, 9, 0, 2 * math.pi); ctx.set_source_rgb(*OUT); ctx.fill()
    ctx.new_path(); ctx.save(); ctx.translate(-35, -30); ctx.rotate(0.4); ctx.scale(0.5, 1.2); ctx.arc(0, 0, 30, 0, 2 * math.pi); ctx.restore()
    fill_out(ctx, rgb("8B5A3C"), 6)
    ctx.restore()
    ctx.restore()


def magnifier(ctx, x, y, rot):
    ctx.new_path(); ctx.save(); ctx.translate(x, y); ctx.rotate(rot)
    line(ctx, [(0, 0), (0, 110)], 20, rgb("8B5A3C"))
    ctx.new_path(); ctx.arc(0, -60, 60, 0, 2 * math.pi); ctx.set_source_rgba(0.8, 0.95, 1, 0.35); ctx.fill_preserve()
    ctx.set_source_rgb(*OUT); ctx.set_line_width(14); ctx.stroke()
    ctx.restore()


def poster(ctx, x, y, sc):
    ctx.new_path(); ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc)
    rrect(ctx, -150, -200, 300, 400, 10); fill_out(ctx, rgb("FFFDF2"), 7)
    ctx.restore()
    text_out(ctx, "VERMISST", x, y - 140 * sc, 52 * sc, RED, sw=6)
    sil = bob(x=x, y=y + 160 * sc, s=0.38 * sc)
    silhouette(ctx, sil, 1.0)
    text_out(ctx, "Schatten", x, y + 190 * sc, 40 * sc, OUT, sw=1)


def stage(ctx, t, open_k=1.0, lights=1.0):
    ctx.new_path(); ctx.rectangle(-600, FLOOR - 120, W + 1200, 130); fill_out(ctx, rgb("5A3A2A"), 8)
    if lights > 0:
        beams(ctx, 540, -100, t, lights)
    for sg in (-1, 1):
        x0 = 540 + sg * (540 * open_k + 10) - (0 if sg > 0 else 0)
        ctx.new_path()
        if sg < 0:
            ctx.rectangle(-600, -600, 600 + 540 - 540 * open_k, FLOOR + 480)
        else:
            ctx.rectangle(540 + 540 * open_k, -600, 1200, FLOOR + 480)
        ctx.set_source_rgb(*rgb("A4161A")); ctx.fill()
        for i in range(8):
            xx = (540 - 540 * open_k - 60 - i * 70) if sg < 0 else (540 + 540 * open_k + 40 + i * 70)
            line(ctx, [(xx, -100), (xx, FLOOR - 120)], 6, rgb("7A0F12"))
    ctx.new_path(); ctx.rectangle(-600, -600, W + 1200, 600 + 180); ctx.set_source_rgb(*rgb("7A0F12")); ctx.fill()


def spot(ctx, x, a):
    if a <= 0:
        return
    g = cairo.LinearGradient(0, 0, 0, FLOOR)
    g.add_color_stop_rgba(0, 1, 0.95, 0.75, 0.05 * a); g.add_color_stop_rgba(1, 1, 0.95, 0.75, 0.35 * a)
    ctx.new_path(); ctx.move_to(x - 60, -200); ctx.line_to(x + 60, -200); ctx.line_to(x + 330, FLOOR); ctx.line_to(x - 330, FLOOR)
    ctx.close_path(); ctx.set_source(g); ctx.fill()
    ctx.new_path(); ctx.save(); ctx.translate(x, FLOOR); ctx.scale(1, 0.18); ctx.arc(0, 0, 330, 0, 2 * math.pi); ctx.restore()
    ctx.set_source_rgba(1, 0.95, 0.75, 0.25 * a); ctx.fill()


def crowd_heads(ctx, t, n=9, y=FLOOR + 230, cheer=1.0):
    rnd = random.Random(4)
    cols = [LENA, TOM, ALI, BLUE, KEV, PINK, RED]
    for i in range(n):
        x = 60 + i * (960 / (n - 1)); bounce = abs(math.sin(t * 7 + i)) * 25 * cheer
        f = bob(x=x, y=y - bounce, s=0.45, body=cols[i % 7], mouth="grin", ma=0.8, happy=cheer > 0.5,
                arm_l=-2.6 * cheer + 0.3 * math.sin(t * 9 + i), arm_r=2.6 * cheer - 0.3 * math.sin(t * 9 + i))
        draw_bob(ctx, f)


def contract(ctx, x, y, sc, rot=0.0):
    if sc <= 0.01:
        return
    ctx.new_path(); ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc)
    rrect(ctx, -110, -140, 220, 280, 10); fill_out(ctx, rgb("FFFDF2"), 6)
    for i in range(5):
        line(ctx, [(-80, -60 + i * 35), (80, -60 + i * 35)], 4, GREY)
    ctx.restore()
    text_out(ctx, "VERTRAG", x, y - 95 * sc, 34 * sc, OUT, sw=1)
    text_out(ctx, "50% Licht", x, y + 125 * sc, 30 * sc, RED, sw=1)


CAPTIONS = [
    (0.0, 3.4, "Was wäre, wenn dein *Schatten* plötzlich *kündigt?*"),
    (3.4, 10.6, "Eines Morgens lag ein *Zettel* auf Bobs Bett…"),
    (10.6, 14.2, "Bob lachte… bis er in die *Sonne* trat."),
    (14.2, 16.8, "*Kein* *Schatten.* Nirgendwo."),
    (16.8, 20.6, "Erst war es *cool!* Bob konnte sich überall vorbeischleichen."),
    (20.6, 23.6, "Er gewann *jedes* *Versteckspiel.*"),
    (23.6, 26.4, "Doch dann… *starrten* ihn alle an."),
    (26.4, 30.3, "Die Leute *flüsterten.* Hunde *bellten.* Kinder *rannten* *weg.*"),
    (30.3, 33.3, "Ohne Schatten war Bob… *unheimlich.*"),
    (33.3, 36.5, "Also suchte er ihn. In der *ganzen* *Stadt.*"),
    (36.5, 39.3, "Bis er ihn fand… auf einer *Bühne!*"),
    (39.3, 43.3, "Sein Schatten war jetzt *Tänzer.* Und das Publikum *liebte* ihn!"),
    (43.3, 46.9, "Bob verstand. Sein Schatten wollte auch mal *im* *Licht* stehen."),
    (46.9, 49.5, "Also machte Bob ihm ein *Angebot…*"),
    (49.5, 52.9, "Ab jetzt tanzen sie *zusammen.* Jeden Abend."),
    (52.9, 56.3, "Moment… Bobs *Spiegelbild* hat auch *gekündigt?!*"),
]
IMPACTS = [(1.3, 0.4), (14.5, 0.6), (24.6, 0.5), (27.4, 0.3), (36.9, 0.3), (53.6, 0.5), (54.1, 0.7)]


def S0(t, u, d):
    world, ui = [], []
    world.append(lambda c: sunny_bg(c))
    Td = 1.2
    if t < Td:
        p = bob(x=lerp(-100, 380, u / Td), mouth="smile", ma=0.7, look=(0.7, 0)); walk(p, u, 12, 0.35)
        world.append(lambda c: floor_shadow(c, p))
        world.append(lambda c: draw_bob(c, p))
    else:
        k = u - Td
        p = bob(x=380, mouth="smile", ma=0.7, look=(0.7, 0))
        if k > 0.5:
            kk = eback(prog(k, 0.5, 0.7))
            p.update(es=lerp(1, 1.45, kk), mouth="o", ma=1.3, brow=0.5, look=(0.9, 0.2), arm_l=-2.2, arm_r=lerp(0.12, 2.0, kk))
        rise = eio(prog(k, 0, 0.5))
        sx = lerp(380, 680, rise) + (lerp(0, 600, ei(prog(k, 1.3, 2.2))))
        sh = bob(x=sx, mouth="smile", look=(-0.8, 0), arm_r=2.7 + 0.35 * math.sin(t * 14) if 0.5 < k < 1.3 else 0.12,
                 sy=max(0.05, rise), mirror=k > 1.3)
        if k > 1.3:
            walk(sh, k, 12, 0.35)
        if rise < 1:
            world.append(lambda c: floor_shadow(c, bob(x=380), 0.55 * (1 - rise)))
        world.append(lambda c: silhouette(c, sh, 0.96 * max(rise, 0.2)))
        world.append(lambda c: draw_bob(c, p))
        if 0.5 < k < 1.3:
            ui.append(lambda c: bubble(c, sx + 40, FLOOR - 1000, "Tschüss!", eback(prog(k, 0.55, 0.7)) * 0.85))
    return world, ui, dict(z=1.0 + 0.04 * u / d)


def S1(t, u, d):
    world, ui = [], []
    if u < 2.3:
        p = bob(x=400, y=FLOOR - 255, s=0.85, rot=-math.pi / 2, lift=False, blink=0.1 if u < 0.6 else 1, mouth="smile", ma=0.5,
                look=(0.6, -0.6), es=1.0 + 0.2 * eback(prog(u, 1.2, 1.4)))
        world += [lambda c: bed(c, 500), lambda c: draw_bob(c, p), lambda c: blanket(c, 500)]
        world.append(lambda c: paper_note(c, 760, FLOOR - 400, 0.22, 0.2, 0))
        if u < 0.6:
            ui.append(lambda c: zzz(c, 300, 1050, t))
        else:
            ui.append(lambda c: text_out(c, "?", 520, 760, 110 * eback(prog(u, 1.2, 1.4)), WHITE))
    else:
        k = u - 2.3
        sc = lerp(0.3, 1.1, eback(prog(k, 0, 0.4)))
        shown = 0
        for i, tt in enumerate((6.06, 7.04, 7.92)):
            shown = max(shown, i + clamp((t - tt) / 0.5))
        world.append(lambda c: paper_note(c, 560, 1000, sc, -0.05 + 0.02 * math.sin(t * 2), shown))
        p = bob(x=960, y=FLOOR + 160, s=0.65, mouth="o" if shown < 3 else "grin", ma=0.8, es=1.2, look=(-0.8, -0.3),
                brow=0.4 if shown < 3 else -0.3)
        world.append(lambda c: draw_bob(c, p))
    return world, ui, dict(z=1.0)


def S2(t, u, d):
    world, ui = [], []
    Tsun = 12.75
    light = eo(prog(t, Tsun - 0.3, Tsun + 0.3))
    if t < Tsun:
        p = bob(x=380, y=FLOOR - abs(math.sin(u * 14)) * 30, mouth="grin", ma=1.0, happy=True, arm_l=0.7, arm_r=-0.7,
                head_rot=0.15 * math.sin(u * 14), sx=1 + 0.04 * math.sin(u * 28))
        world.append(lambda c: draw_bob(c, p))
        ui.append(lambda c: text_out(c, "HAHA!", 760, 820, 90 * (1 + 0.1 * math.sin(t * 20)), YEL))
    else:
        k = t - Tsun
        world.append(lambda c: faded(c, sunny_bg, light))
        p = bob(x=lerp(380, 600, eo(prog(k, 0, 0.6))), mouth="smile", ma=0.7, look=(0.7, 0))
        walk(p, k, 12, 0.35 * (1 - prog(k, 0.4, 0.6)))
        world.append(lambda c: draw_bob(c, p))
    return world, ui, dict(z=1.0)


def S3(t, u, d):
    world, ui = [], []
    world.append(lambda c: sunny_bg(c))
    p = bob(x=600, mouth="smile", ma=0.6, look=(0, 0.9))
    if u > 0.3:
        kk = eback(prog(u, 0.3, 0.5))
        p.update(es=lerp(1, 1.5, kk), mouth="o", ma=1.4, brow=0.7, look=(0.8 * math.sin(u * 6), 0.95), arm_l=-0.9, arm_r=0.9)
    world.append(lambda c: draw_bob(c, p))
    world.append(lambda c: (c.new_path(), c.save(), c.translate(860, FLOOR + 60), c.scale(1, 0.25), c.arc(0, 0, 200, 0, 2 * math.pi), c.restore(),
                            c.set_source_rgba(0.9, 0.1, 0.1, 0.0), c.fill()))
    ui.append(lambda c: line(c, [(780, FLOOR + 30), (940, FLOOR + 110)], 18, RED, eo(prog(u, 0.7, 0.9))))
    ui.append(lambda c: line(c, [(940, FLOOR + 30), (780, FLOOR + 110)], 18, RED, eo(prog(u, 0.7, 0.9))))
    f = eio(prog(u, 0.2, 0.7))
    hx, hy = head_pos(p)
    return world, ui, dict(z=1 + 0.25 * f, fx=lerp(540, 680, f), fy=lerp(960, 1100, f), ax=540, ay=960)


def S4(t, u, d):
    world, ui = [], []
    world.append(lambda c: sunny_bg(c))
    for col, x, mir in ((LENA, 760, True), (TOM, 960, True)):
        f = bob(x=x, s=0.95, body=col, mirror=mir, mouth="grin" if int(t * 3) % 2 else "smile", ma=0.7, look=(-0.6, 0))
        world.append(lambda c, f=f: floor_shadow(c, f))
        world.append(lambda c, f=f: draw_bob(c, f))
    for i, (txt, x) in enumerate((("blabla", 740), ("haha", 960))):
        ui.append(lambda c, txt=txt, x=x, i=i: bubble(c, x, FLOOR - 840 - i * 40, txt, (0.75 + 0.05 * math.sin(t * 4 + i))))
    x = lerp(-150, 1250, u / d)
    tip = abs(math.sin(u * 7))
    p = bob(x=x, y=FLOOR - 30 * tip, mouth="grin", ma=0.6, look=(0.7, -0.3), es=1.15, arm_l=-1.8 + 0.3 * tip, arm_r=1.4,
            leg_l=-0.4 * math.sin(u * 7), leg_r=0.4 * math.sin(u * 7), rot=0.1, sy=0.92)
    world.append(lambda c: draw_bob(c, p))
    ui.append(lambda c: text_out(c, "psst…", x + 40, FLOOR - 1020, 60, WHITE, 0.9))
    return world, ui, dict(z=1.0)


def S5(t, u, d):
    world, ui = [], []
    world.append(lambda c: sunny_bg(c, False))
    world.append(lambda c: lamp_post(c, 460))
    kid = bob(x=lerp(950, 650, eo(prog(u, 0.8, 1.8))), s=0.7, body=ALI, mouth="o", ma=0.8, look=(-0.8, 0), mirror=True,
              arm_l=-2.9 if u < 0.8 else -0.2, arm_r=2.9 if u < 0.8 else 0.2)
    if u < 0.8:
        kid.update(blink=0.1, mouth="line")
    else:
        walk(kid, u, 10, 0.3)
    p = bob(x=470, mouth="grin", ma=0.8, look=(0.8, 0), es=1.1, sx=1.0)
    if u > 1.9:
        k = eback(prog(u, 1.9, 2.1))
        p.update(happy=True, arm_l=-2.6, arm_r=2.6, y=FLOOR - 70 * abs(math.sin((u - 1.9) * 7)))
        kid.update(mouth="frown", brow=0.6, look=(0.8, 0), mirror=False)
    world += [lambda c: draw_bob(c, kid), lambda c: draw_bob(c, p), lambda c: lamp_post(c, 460)]
    if u < 0.8:
        ui.append(lambda c: bubble(c, 900, FLOOR - 800, "…8, 9, 10!", 0.8))
    if u > 1.9:
        ui.append(lambda c: text_out(c, "GEWONNEN!", 540, 760, 100 * eback(prog(u, 1.9, 2.1)), YEL))
    return world, ui, dict(z=1.0)


def S6(t, u, d):
    world, ui = [], []
    world.append(lambda c: sunny_bg(c, False))
    turn = 24.6
    figs = [(LENA, 140, 0.8), (TOM, 340, 0.75), (ALI, 800, 0.8), (KEV, 990, 0.75)]
    for i, (col, x, s) in enumerate(figs):
        k = eio(prog(t, turn + i * 0.12, turn + 0.3 + i * 0.12))
        f = bob(x=x, s=s, y=FLOOR - 30, body=col, cap=(col == KEV), mouth="line" if k > 0.5 else "smile", ma=0.6,
                look=(lerp(0.8 if x < 540 else -0.8, 0.9 if x < 540 else -0.9, k), 0), es=1 + 0.35 * k, brow=0.4 * k)
        world.append(lambda c, f=f: draw_bob(c, f))
    p = bob(x=560, mouth="smile", ma=0.6, look=(0, 0))
    if t > turn + 0.3:
        p.update(mouth="wavy", es=1.2, brow=0.7, look=(math.sin(u * 5) * 0.8, 0), arm_l=-0.3, arm_r=0.3)
    world.append(lambda c: draw_bob(c, p))
    hx, hy = head_pos(p)
    if t > turn + 0.3:
        world.append(lambda c: sweat(c, hx, hy, u, S))
    f = eio(prog(t, turn, turn + 0.5))
    post = [lambda c: overlay(c, (0.02, 0.02, 0.1), 0.25 * f)]
    return world, ui, dict(z=1 + 0.2 * f, fx=560, fy=lerp(960, 820, f), ax=540, ay=960), post


def S7(t, u, d):
    world, ui = [], []
    world.append(lambda c: sunny_bg(c, False))
    p = bob(x=540, mouth="wavy", brow=0.8, es=1.25, look=(0.8 * math.sin(u * 3), 0))
    if u < 1.2:
        a = bob(x=170, s=0.85, body=LENA, mouth="o", ma=0.6, look=(0.8, 0), head_rot=0.2)
        b = bob(x=330, s=0.85, body=TOM, mouth="o", ma=0.6, look=(-0.8, 0), head_rot=-0.2, mirror=True)
        world += [lambda c: draw_bob(c, a), lambda c: draw_bob(c, b)]
        ui.append(lambda c: bubble(c, 250, FLOOR - 860, "Kein Schatten…?!", eback(prog(u, 0.1, 0.3)) * 0.8))
    elif u < 2.0:
        bark = abs(math.sin(u * 18))
        world.append(lambda c: dog(c, 860, FLOOR - 120, 1.0, t, bark))
        ui.append(lambda c: text_out(c, "WAU! WAU!", 720, FLOOR - 400, 90 * (1 + 0.1 * bark), WHITE))
        p.update(es=1.4, mouth="o", ma=1.1, look=(0.9, 0.3))
    else:
        k = u - 2.0
        kid = bob(x=lerp(800, 1300, ei(prog(k, 0.2, 1.4))), s=0.65, body=ALI, mirror=False, mouth="cry", ma=1.2, tears=1, tt=u,
                  es=1.3, brow=1.0, look=(0.9, 0), arm_l=-2.6, arm_r=2.6)
        walk(kid, k, 24, 0.6); kid.update(arm_l=-2.6, arm_r=2.6)
        world.append(lambda c: draw_bob(c, kid))
        world.append(lambda c: speed_lines(c, kid["x"], FLOOR - 200, 1, 1, 4, k))
        ui.append(lambda c: text_out(c, "MAMAAA!", 820, 900, 80 * eback(prog(k, 0.1, 0.3)), WHITE))
        p.update(mouth="frown", ma=0.8, brow=1.0, es=1.1, look=(0.9, 0), arm_r=1.6)
    world.append(lambda c: draw_bob(c, p))
    return world, ui, dict(z=1.0)


def S8(t, u, d):
    world, ui = [], []
    world.append(lambda c: spot(c, 540, 1.0))
    p = bob(x=540, sit=eio(prog(u, 0.6, 1.2)), mouth="frown", ma=1.0, brow=1.0, head_dy=15, look=(0, 0.7),
            tears=prog(u, 0.8, 1.3), tt=u, arm_l=-0.35, arm_r=0.35)
    world.append(lambda c: draw_bob(c, p))
    world.append(lambda c: cloud_rain(c, 540, 560, t, eo(prog(u, 0.3, 0.8))))
    post = [lambda c: overlay(c, (0.02, 0.02, 0.1), 0.45)]
    return world, ui, dict(z=1.0 + 0.1 * eio(u / d), fx=540, fy=1000, ax=540, ay=1000), post


def S9(t, u, d):
    world, ui = [], []
    off = u * 700
    world.append(lambda c: skyline(c, off, a=0.9))
    world.append(lambda c: poster(c, 860 - off * 0.6 + 200, 900, 0.9))
    p = bob(x=430, mouth="frown", ma=0.6, brow=-0.6, es=1.1, look=(0.8, 0.3), arm_r=1.4)
    walk(p, u, 22, 0.55); p["arm_r"] = 1.4
    hx, hy = hand_pos(p)
    world.append(lambda c: draw_bob(c, p))
    world.append(lambda c: magnifier(c, hx + 40, hy - 40, 0.4))
    world.append(lambda c: speed_lines(c, 430, FLOOR - 300, 1, 1, 6, u))
    return world, ui, dict(z=1.0)


def S10(t, u, d):
    world, ui = [], []
    open_k = eio(prog(u, 0.4, 1.4))
    world.append(lambda c: stage(c, t, open_k, 0.0))
    world.append(lambda c: spot(c, 540, open_k))
    sil = bob(x=540, y=FLOOR - 120, mouth="smile", arm_l=-2.4, arm_r=2.4 if u > 1.6 else 0.12)
    world.append(lambda c: silhouette(c, sil, 0.96 * open_k))
    p = bob(x=880, y=FLOOR + 260, s=0.9, mouth="o", ma=1.2, es=1.4 if u > 1.2 else 1.0, brow=0.5, look=(-0.8, -0.6))
    world.append(lambda c: draw_bob(c, p))
    return world, ui, dict(z=1.0)


def S11(t, u, d):
    world, ui = [], []
    world.append(lambda c: stage(c, t, 1.0, 1.0))
    world.append(lambda c: spot(c, 540, 1.0))
    bt = u * 6
    spin = (u % 1.6) / 1.6
    sil = bob(x=540 + 140 * math.sin(u * 2), y=FLOOR - 120 - abs(math.sin(bt)) * 60, mouth="grin", happy=True,
              arm_l=-2.6 + 0.6 * math.sin(bt), arm_r=2.6 - 0.6 * math.sin(bt + 1), leg_l=0.4 * math.sin(bt), leg_r=-0.4 * math.sin(bt),
              head_rot=0.2 * math.sin(bt), sx=math.cos(spin * 2 * math.pi) if u > 2.0 else 1.0)
    world.append(lambda c: silhouette(c, sil, 0.96))
    world.append(lambda c: crowd_heads(c, t))
    ui.append(lambda c: hearts_burst(c, t, 40.0, 540, FLOOR - 700, 12, 3, 400))
    ui.append(lambda c: hearts_burst(c, t, 41.6, 540, FLOOR - 700, 12, 5, 400))
    p = bob(x=930, y=FLOOR + 300, s=0.75, mouth="o", ma=1.2, es=1.45, look=(-0.8, -0.6))
    world.append(lambda c: draw_bob(c, p))
    return world, ui, dict(z=1.0)


def S12(t, u, d):
    world, ui = [], []
    world.append(lambda c: spot(c, 540, 0.6))
    sil = bob(x=720, s=1.15, mirror=True, mouth="frown", look=(-0.5, 0.6), head_dy=12)
    if u > 1.6:
        sil.update(look=(-0.8, 0), head_dy=0)
    p = bob(x=330, mouth="frown", ma=0.6, brow=0.8, look=(0.8, 0))
    if u > 1.0:
        p.update(mouth="smile", ma=0.6, brow=0.6, look=(0.8, 0), tears=0.3, tt=u)
    world += [lambda c: silhouette(c, sil, 0.96), lambda c: draw_bob(c, p)]
    post = [lambda c: overlay(c, (0.02, 0.02, 0.1), 0.4)]
    return world, ui, dict(z=1.0 + 0.08 * eio(u / d), fx=540, fy=950, ax=540, ay=960), post


def S13(t, u, d):
    world, ui = [], []
    world.append(lambda c: spot(c, 540, 0.8))
    k = eo(prog(u, 0.2, 0.7))
    p = bob(x=340, mouth="smile", ma=0.8, look=(0.8, 0), arm_r=lerp(0.12, 1.5, k))
    sil = bob(x=740, s=1.15, mirror=True, mouth="smile", look=(-0.8, 0), arm_r=lerp(0.12, 1.4, eo(prog(u, 1.2, 1.6))))
    hx, hy = hand_pos(p)
    world += [lambda c: silhouette(c, sil, 0.96), lambda c: draw_bob(c, p)]
    world.append(lambda c: contract(c, hx + 60, hy - 80, eback(prog(u, 0.4, 0.7)), 0.1))
    if u > 1.6:
        for i in range(5):
            an = i * 2 * math.pi / 5 + t
            ui.append(lambda c, an=an: sparkle(c, 540 + math.cos(an) * 200, 900 + math.sin(an) * 150, 32))
    post = [lambda c: overlay(c, (0.02, 0.02, 0.1), 0.3)]
    return world, ui, dict(z=1.0), post


def S14(t, u, d):
    world, ui = [], []
    world.append(lambda c: stage(c, t, 1.0, 1.0))
    world.append(lambda c: spot(c, 540, 1.0))
    bt = u * 7
    for x, is_sil in ((360, False), (720, True)):
        f = bob(x=x, y=FLOOR - 120 - abs(math.sin(bt)) * 55, mouth="grin", ma=0.9, happy=True, mirror=is_sil,
                arm_l=-2.6 + 0.5 * math.sin(bt), arm_r=2.6 - 0.5 * math.sin(bt + 1), leg_l=0.35 * math.sin(bt), leg_r=-0.35 * math.sin(bt),
                head_rot=0.15 * math.sin(bt), blush=0.5)
        if is_sil:
            world.append(lambda c, f=f: silhouette(c, f, 0.96))
        else:
            world.append(lambda c, f=f: draw_bob(c, f))
    world.append(lambda c: crowd_heads(c, t))
    world.append(lambda c: confetti(c, t, ST[14]))
    return world, ui, dict(z=1.0)


def S15(t, u, d):
    world, ui = [], []
    p = bob(x=280, s=1.1, mouth="smile", ma=0.7, look=(0.8, 0))
    if u > 0.7:
        kk = eback(prog(u, 0.7, 0.9))
        p.update(es=lerp(1, 1.45, kk), mouth="o", ma=1.3, brow=0.5, brow_up=10, arm_l=-2.3, arm_r=2.3)

    def empty_mirror(cc):
        rrect(cc, 630, FLOOR - 820, 330, 260, 8); fill_out(cc, rgb("FFFDF2"), 6)
        text_out(cc, "Ich kündige", 795, FLOOR - 730, 44, OUT, sw=1)
        text_out(cc, "auch!", 795, FLOOR - 670, 44, RED, sw=1)
        text_out(cc, "– Dein Spiegelbild", 795, FLOOR - 610, 28, GREY, sw=1)
    world.append(lambda c: mirror_frame(c, empty_mirror))
    world.append(lambda c: draw_bob(c, p))
    zs = [(53.6, 1.3), (54.1, 1.6)]
    z = 1.0
    for ti, zz in zs:
        if t >= ti:
            z = lerp(z, zz, eo(prog(t, ti, ti + 0.12)))
    f = prog(z, 1.0, 1.3)
    hx, hy = head_pos(p)
    return world, ui, dict(z=z, fx=lerp(540, (hx + 780) / 2, f), fy=lerp(960, hy + 40, f), ax=540, ay=lerp(960, 1000, f))


SCHREIB = 58.6


def S16(t, u, d):
    world, ui = [], []
    world.append(lambda c: sunny_bg(c))
    p = bob(x=420, mouth="grin", ma=0.8, arm_r=2.7 + 0.35 * math.sin(u * 12))
    sil = bob(x=700, mirror=True, mouth="grin", happy=True, arm_r=2.7 + 0.35 * math.sin(u * 12 + 1))
    world += [lambda c: silhouette(c, sil, 0.96), lambda c: draw_bob(c, p)]
    kq = prog(u, 0, 0.3)

    def endcard(c):
        c.set_source_rgba(0.04, 0.04, 0.12, 0.72 * kq); c.paint()
        s1 = max(0.001, eback(prog(u, 0.05, 0.35)))
        text_out(c, "Was würde", 540, 600, 84 * s1, WHITE)
        text_out(c, "DEIN Schatten", 540, 720, 104 * s1, YEL, sw=22)
        text_out(c, "machen?", 540, 830, 84 * s1, WHITE)
        s3 = max(0.001, eback(prog(t, SCHREIB, SCHREIB + 0.3)))
        text_out(c, "Schreib's in die Kommentare!", 540, 990, 56 * s3, YEL)
        s4 = max(0.001, eback(prog(t, SCHREIB + 1.2, SCHREIB + 1.5)))
        pul = 1 + 0.06 * math.sin(max(0, t - SCHREIB - 1.5) * 8)
        c.save(); c.translate(540, 1170); c.scale(s4 * pul, s4 * pul)
        rrect(c, -330, -75, 660, 150, 75); fill_out(c, RED, 8)
        c.restore()
        text_out(c, "+ Folge Bob", 540, 1195, 72 * s4 * pul, WHITE, sw=10)
    return world, ui, dict(z=1.0), [endcard]


FNS = [S0, S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16]


def frame(ctx, t):
    B.CAPTIONS = CAPTIONS; B.IMPACTS[:] = IMPACTS
    i = max(k for k in range(len(FNS)) if ST[k] <= t)
    res = FNS[i](t, t - ST[i], ST[i + 1] - ST[i])
    world, ui, cam = res[0], res[1], res[2]
    post = res[3] if len(res) > 3 else []
    sx, sy, zp = B.shake_offset(t)
    z = cam.get("z", 1.0) + zp
    fx, fy = cam.get("fx", 540), cam.get("fy", 960)
    ax, ay = cam.get("ax", 540), cam.get("ay", 960)
    ctx.save()
    ctx.translate(ax + sx, ay + sy); ctx.scale(z, z); ctx.translate(-fx, -fy)
    background(ctx)
    for f in world:
        f(ctx)
    for f in ui:
        f(ctx)
    ctx.restore()
    for f in post:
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
        os.makedirs("stills11", exist_ok=True)
        for ts in sys.argv[2:]:
            render_png(float(ts), f"stills11/f_{float(ts):05.2f}.png")
    else:
        render_range(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
