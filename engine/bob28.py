#!/usr/bin/env python3
"""Was wäre, wenn du alles hörst, was Leute über dich denken? (>60 s)

Neu: Gedanken-Schallwellen um Bobs Ohren, Bäckerei mit Brezeln/Brötchen-Regal + Verkäuferin, Krümel,
Gedanken-Gewitter im Bus, Schwimmbad mit 10-m-Sprungturm + Leiter, Platscher mit Wasserfontäne, Liegestuhl-Kevin,
Riesenrad im Sonnenuntergang, Gondel-Innenraum über der Stadt, Herzklopf-Herz, Stille-Effekt, "Ich mag Lena"-Gedankenflut."""
import sys, os, math, random, subprocess
import cairo
import bob as B
from bob import (W, H, FPS, FLOOR, rgb, clamp, lerp, prog, eo, ei, eio, eback, bob, walk, draw_bob,
                 sparkle, heart, text_out, rrect, fill_out, line, background, head_pos, hearts_burst,
                 star, OUT, WHITE, YEL, GOLD, GREEN, GREY, RED, BLUE, PINK, TEAR, SKIN)
from bob3 import sweat, speed_lines, qmark
from bob4 import clouds
from bob9 import confetti
from bob12 import vignette, kev, lena
from bob13 import flash, mia, tom, ali
from bob14 import say, pop_in, wobble_text
from bob18 import thought, bus_bg, bus_seat, drops
from bob24 import sky, ground
from bob25 import lerp_c

try:
    from vo28_segments import SEGS
except Exception:
    SEGS = [(i * 3.8, i * 3.8 + 3.5) for i in range(18)]

PADS = [0.5] * 17 + [1.8]
PADS[0] = 0.4; PADS[4] = 0.6; PADS[5] = 0.6; PADS[7] = 0.7; PADS[8] = 0.8; PADS[10] = 0.7; PADS[13] = 0.9; PADS[14] = 0.6; PADS[15] = 0.6; PADS[16] = 1.1
VO_DELAY = 0.05
ST = [0.0]
for (a, b), pd in zip(SEGS, PADS):
    ST.append(round(ST[-1] + (b - a) + pd, 2))
DUR = ST[-1]


def F(i, f):
    return VO_DELAY + f * (SEGS[i][1] - SEGS[i][0])


def FA(i, f):
    return ST[i] + F(i, f)


ORANGE = rgb("FF9F1C"); WOOD = rgb("8B5A3C"); WOOD2 = rgb("6B4226")
BREAD = rgb("D99A4E"); BREAD2 = rgb("B87333"); WATER = rgb("3FB6E8"); WATER2 = rgb("2A8FC4"); TILE = rgb("E8F4FA")
NIGHT = rgb("141A3D"); PURPLE = rgb("8E6CFF"); MINT = rgb("7FE3C8")


def X(p):
    return lambda c: draw_bob(c, p)


# ------------------------------------------------------------------ props
def mind_waves(ctx, x, y, t, k=1.0, col=MINT):
    """Gedanken-Schallwellen um den Kopf."""
    if k <= 0.01:
        return
    for j in range(3):
        ph = (t * 1.4 + j / 3) % 1
        r = 170 + 260 * ph
        for sg in (-1, 1):
            ctx.new_path(); ctx.arc(x, y, r, (0 if sg > 0 else math.pi) - 0.55, (0 if sg > 0 else math.pi) + 0.55)
            ctx.set_source_rgba(*col, k * (1 - ph) * 0.9); ctx.set_line_width(14); ctx.stroke()


def pretzel(ctx, x, y, s=1.0, rot=0.0):
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s)
    for w_, col in ((30, OUT), (20, BREAD2)):
        ctx.new_path(); ctx.arc(-28, -6, 30, math.pi * 0.2, math.pi * 1.9); ctx.set_source_rgb(*col); ctx.set_line_width(w_); ctx.stroke()
        ctx.new_path(); ctx.arc(28, -6, 30, math.pi * 1.1, math.pi * 0.8 + 2 * math.pi); ctx.stroke()
        ctx.new_path(); ctx.move_to(-50, 20); ctx.line_to(30, -30); ctx.move_to(50, 20); ctx.line_to(-30, -30); ctx.stroke()
    for (sx, sy) in ((-40, -25), (20, -30), (40, 5), (-15, 10)):
        ctx.new_path(); ctx.arc(sx, sy, 3, 0, 2 * math.pi); ctx.set_source_rgb(1, 1, 1); ctx.fill()
    ctx.restore()


def roll(ctx, x, y, s=1.0):
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s)
    ctx.new_path(); ctx.save(); ctx.scale(55, 36); ctx.arc(0, 0, 1, 0, 2 * math.pi); ctx.restore(); fill_out(ctx, BREAD, 5)
    line(ctx, [(-22, -20), (22, 14)], 4, BREAD2)
    ctx.restore()


def loaf(ctx, x, y, s=1.0):
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s)
    rrect(ctx, -90, -55, 180, 90, 40); fill_out(ctx, BREAD2, 6)
    for k in (-45, 0, 45):
        line(ctx, [(k - 15, -40), (k + 15, -10)], 5, rgb("8A5326"))
    ctx.restore()


def bakery_bg(ctx, t):
    ctx.new_path(); ctx.rectangle(-700, -700, W + 1400, FLOOR + 700); ctx.set_source_rgb(*rgb("F6D9A8")); ctx.fill()
    for k in range(-6, 16):
        ctx.rectangle(k * 140, -700, 70, FLOOR + 700); ctx.set_source_rgba(1, 1, 1, 0.18); ctx.fill()
    # Schild
    rrect(ctx, 260, 470, 560, 120, 24); fill_out(ctx, rgb("8B3A3A"), 8)
    text_out(ctx, "BÄCKEREI", 540, 553, 74, YEL, sw=1)
    # Regale
    for j, y in enumerate((760, 940)):
        rrect(ctx, 60, y, 960, 26, 6); fill_out(ctx, WOOD, 6)
        for k in range(5):
            if (j + k) % 2 == 0:
                loaf(ctx, 160 + k * 190, y - 32, 0.8)
            else:
                pretzel(ctx, 160 + k * 190, y - 50, 0.9)
    ctx.rectangle(-700, FLOOR, W + 1400, H + 700); ctx.set_source_rgb(*rgb("B88A5A")); ctx.fill()
    for k in range(-6, 16):
        line(ctx, [(k * 160, FLOOR), (k * 160 - 120, H + 100)], 4, rgb("A27448"))
    line(ctx, [(-700, FLOOR), (W + 700, FLOOR)], 6)


def counter(ctx, x0=480, x1=1200, top=FLOOR - 330):
    rrect(ctx, x0, top, x1 - x0, FLOOR - top + 10, 10); fill_out(ctx, rgb("FFF4E0"), 8)
    rrect(ctx, x0 - 20, top - 30, x1 - x0 + 40, 40, 10); fill_out(ctx, WOOD, 7)
    # Glasvitrine
    rrect(ctx, x0 + 30, top + 40, x1 - x0 - 60, 170, 12); ctx.set_source_rgba(0.7, 0.9, 1, 0.5); ctx.fill_preserve(); ctx.set_source_rgb(*OUT); ctx.set_line_width(6); ctx.stroke()
    for k in range(4):
        roll(ctx, x0 + 120 + k * 150, top + 150, 0.9)


def crumbs(ctx, t, t0, x, y, n=8):
    if t < t0:
        return
    r = random.Random(7)
    for k in range(n):
        d = (t - t0 + k * 0.13) % 1.0
        ctx.new_path(); ctx.arc(x + r.uniform(-50, 50), y + d * 260, r.uniform(5, 9), 0, 2 * math.pi)
        ctx.set_source_rgba(*BREAD, 1 - d); ctx.fill()


def pool_bg(ctx, t, dusk=0.0):
    sky(ctx, lerp_c(rgb("7EC8F5"), rgb("F7A35C"), dusk), lerp_c(rgb("CDEBFA"), rgb("FFD9A0"), dusk))
    clouds(ctx, t * 25, 0.9, 5, -600)
    # Fliesenwand hinten
    ctx.rectangle(-700, FLOOR - 360, W + 1400, 360); ctx.set_source_rgb(*TILE); ctx.fill()
    for k in range(-8, 20):
        line(ctx, [(k * 90, FLOOR - 360), (k * 90, FLOOR)], 3, rgb("BCD8E6"))
    for j in range(4):
        line(ctx, [(-700, FLOOR - 360 + j * 90), (W + 700, FLOOR - 360 + j * 90)], 3, rgb("BCD8E6"))
    line(ctx, [(-700, FLOOR - 360), (W + 700, FLOOR - 360)], 6)
    # Wasser vorne (x 330..980), Beckenrand links/rechts
    ctx.rectangle(-700, FLOOR, W + 1400, H + 700); ctx.set_source_rgb(*rgb("D7E7EE")); ctx.fill()
    ctx.rectangle(330, FLOOR, 650, H + 700); ctx.set_source_rgb(*WATER); ctx.fill()
    for k in range(9):
        yy = FLOOR + 40 + k * 70
        ctx.new_path(); ctx.move_to(330, yy)
        for xx in range(330, 981, 30):
            ctx.line_to(xx, yy + 8 * math.sin(xx * 0.03 + t * 3 + k))
        ctx.set_source_rgba(1, 1, 1, 0.35); ctx.set_line_width(5); ctx.stroke()
    line(ctx, [(-700, FLOOR), (W + 700, FLOOR)], 6)
    line(ctx, [(330, FLOOR), (330, H + 200)], 6); line(ctx, [(980, FLOOR), (980, H + 200)], 6)


TOWER_X = 200; TOWER_TOP = FLOOR - 1050


def tower(ctx):
    for sx in (TOWER_X - 90, TOWER_X + 90):
        rrect(ctx, sx - 22, TOWER_TOP, 44, FLOOR - TOWER_TOP, 8); fill_out(ctx, rgb("E9E9F2"), 7)
    for k in range(1, 22):
        y = TOWER_TOP + k * 48
        line(ctx, [(TOWER_X - 70, y), (TOWER_X + 70, y)], 9, rgb("9AA0B0"))
    # Brett
    rrect(ctx, TOWER_X - 120, TOWER_TOP - 26, 420, 34, 10); fill_out(ctx, rgb("3B6FB6"), 7)
    text_out(ctx, "10 m", TOWER_X - 40, TOWER_TOP + 70, 56, RED, sw=8)


def lounger(ctx, x, y):
    line(ctx, [(x - 200, y + 60), (x - 170, y)], 10, OUT)
    line(ctx, [(x + 180, y + 60), (x + 150, y)], 10, OUT)
    ctx.new_path(); ctx.move_to(x - 220, y); ctx.line_to(x + 120, y); ctx.line_to(x + 220, y - 140); ctx.line_to(x + 190, y - 160); ctx.line_to(x + 90, y - 20); ctx.line_to(x - 220, y - 20); ctx.close_path()
    fill_out(ctx, rgb("FF8A1F"), 7)
    for k in range(4):
        line(ctx, [(x - 180 + k * 80, y - 20), (x - 180 + k * 80, y)], 4, WHITE)


def wheel(ctx, cx, cy, R, rot, t, hl=-1):
    # Stützen
    for sg in (-1, 1):
        line(ctx, [(cx, cy), (cx + sg * 330, FLOOR)], 26, rgb("D0D4E6"))
        line(ctx, [(cx, cy), (cx + sg * 330, FLOOR)], 12, rgb("9AA0C0"))
    ctx.new_path(); ctx.arc(cx, cy, R, 0, 2 * math.pi); ctx.set_source_rgb(*OUT); ctx.set_line_width(22); ctx.stroke()
    ctx.new_path(); ctx.arc(cx, cy, R, 0, 2 * math.pi); ctx.set_source_rgb(*rgb("FFFFFF")); ctx.set_line_width(10); ctx.stroke()
    n = 10
    for k in range(n):
        an = rot + k * 2 * math.pi / n
        line(ctx, [(cx, cy), (cx + R * math.cos(an), cy + R * math.sin(an))], 6, rgb("C8CCE0"))
    # Lichter
    for k in range(40):
        an = rot + k * 2 * math.pi / 40
        on = 0.5 + 0.5 * math.sin(t * 6 + k)
        ctx.new_path(); ctx.arc(cx + R * math.cos(an), cy + R * math.sin(an), 8, 0, 2 * math.pi); ctx.set_source_rgba(1, 0.9, 0.4, 0.4 + 0.6 * on); ctx.fill()
    ctx.new_path(); ctx.arc(cx, cy, 46, 0, 2 * math.pi); fill_out(ctx, PINK, 8)
    cols = [RED, YEL, BLUE, GREEN, PINK, PURPLE, ORANGE, MINT, RED, BLUE]
    for k in range(n):
        an = rot + k * 2 * math.pi / n
        gx, gy = cx + R * math.cos(an), cy + R * math.sin(an)
        line(ctx, [(gx, gy), (gx, gy + 40)], 6)
        rrect(ctx, gx - 60, gy + 40, 120, 100, 26); fill_out(ctx, cols[k], 7)
        rrect(ctx, gx - 42, gy + 56, 84, 44, 12); ctx.set_source_rgb(*rgb("FFF3C4")); ctx.fill()
        if k == hl:
            # zwei Köpfe: Bob (rot) + Lena (gelb)
            for dx, col in ((-20, SKIN), (20, SKIN)):
                ctx.new_path(); ctx.arc(gx + dx, gy + 90, 16, 0, 2 * math.pi); fill_out(ctx, col, 4)
            heart(ctx, gx, gy + 20, 0.35, PINK)


def city_lights(ctx, t, y0=1250):
    r = random.Random(12)
    for k in range(14):
        x = -100 + k * 100 + r.uniform(-20, 20); h = r.uniform(120, 420)
        rrect(ctx, x, y0 + 400 - h, 90, h + 400, 4); ctx.set_source_rgb(*rgb("1E2450")); ctx.fill()
        for j in range(int(h / 50)):
            for i in range(2):
                if r.random() < 0.6:
                    ctx.rectangle(x + 15 + i * 40, y0 + 420 - h + j * 50, 20, 24)
                    ctx.set_source_rgba(1, 0.85, 0.4, 0.6 + 0.4 * math.sin(t * 2 + k + j)); ctx.fill()


def gondola_bg(ctx, t, sun=1.0):
    sky(ctx, lerp_c(NIGHT, rgb("6A4C9C"), sun), lerp_c(rgb("3B2F6B"), rgb("FF9E6B"), sun), H)
    r = random.Random(4)
    for k in range(40):
        ctx.new_path(); ctx.arc(r.uniform(-100, 1180), r.uniform(-300, 900), r.uniform(2, 5), 0, 2 * math.pi)
        ctx.set_source_rgba(1, 1, 0.9, (1 - sun) * (0.5 + 0.5 * math.sin(t * 3 + k))); ctx.fill()
    city_lights(ctx, t, 1250)


def gondola_front(ctx, t):
    # Rahmen
    ctx.new_path(); ctx.rectangle(-700, -700, W + 1400, H + 1400)
    rrect(ctx, 40, 470, 1000, 1000, 90); ctx.set_fill_rule(cairo.FILL_RULE_EVEN_ODD)
    ctx.set_source_rgb(*rgb("E9565F")); ctx.fill_preserve(); ctx.set_source_rgb(*OUT); ctx.set_line_width(10); ctx.stroke()
    ctx.set_fill_rule(cairo.FILL_RULE_WINDING)
    line(ctx, [(540, -700), (540, 470)], 22)
    # Bank / Boden
    rrect(ctx, -100, FLOOR - 20, W + 200, 600, 0); fill_out(ctx, rgb("B8434B"), 8)
    rrect(ctx, 100, FLOOR - 120, 880, 110, 30); fill_out(ctx, rgb("FFE1A8"), 7)


def big_heart_beat(ctx, x, y, s, t, speed=8.0):
    k = 1 + 0.18 * max(0, math.sin(t * speed)) ** 6
    heart(ctx, x, y, s * k, RED)


def X_txt(ctx, txt, x, y, size, col, a=1.0):
    text_out(ctx, txt, x, y, size, col, a)


# ------------------------------------------------------------------ captions
CAPTIONS_RAW = [
    "Was wäre, wenn du *alles* hörst, was Leute über dich *denken?*",
    "Bob kauft morgens *Brötchen* – und auf einmal *flüstert* es in seinem Kopf.",
    "Die Verkäuferin *lächelt* – aber denkt: *„Schon* *wieder* *der* *mit* *den* *Krümeln!“*",
    "Im *Bus* wird es *schlimmer:* *Hunderte* Gedanken auf einmal!",
    "*„Komische* *Frisur.“* „Riecht der nach *Zwiebeln?“* „Warum *guckt* der so?“",
    "Bob hält sich die *Ohren* zu – doch es wird nur *lauter!*",
    "Im *Schwimmbad* klettert er auf den *Zehn-Meter-Turm.*",
    "Unten denken alle: *„Der* *traut* *sich* *das* *niemals.“*",
    "Bob holt tief Luft… und *springt!* Der größte *Platscher* des Jahres!",
    "Plötzlich *jubeln* alle Gedanken: *„Wow,* *der* *ist* *mutig!“*",
    "Und *Kevin?* *„Mist.* *Jetzt* *mögen* *ihn* *alle.“*",
    "Am Abend sitzt Bob mit *Lena* im *Riesenrad* – ganz oben.",
    "Sein *Herz* klopft. Was denkt sie *wirklich* über ihn?",
    "Doch bei Lena… hört er *gar* *nichts.* Nur *Stille.*",
    "Bob wird *traurig.* Ist er ihr etwa *egal?*",
    "Da lächelt Lena: *„Ich* *kann* *auch* *Gedanken* *hören,* *Bob.“*",
    "*„Und* *deine* sagen den ganzen Tag: *Ich* *mag* *Lena.“*",
]
CAPTIONS = [(ST[i], ST[i + 1], txt) for i, txt in enumerate(CAPTIONS_RAW)]
IMPACTS = []
LAB = []


# ------------------------------------------------------------------ scenes
def S0(t, u, d):
    """Hook: Gedankenwolken poppen rund um Bob."""
    w, top, ui = [], [], []
    w.append(lambda c: (c.new_path(), c.rectangle(-700, -700, W + 1400, H + 1400), c.set_source_rgb(*rgb("2A1F5C")), c.fill(),
                        [speed_lines(c, 540, 1000, t, 0.5) if True else None]))
    p = bob(x=540, y=FLOOR + 60, s=0.9, look=(math.sin(u * 6), -0.3), mouth="o", ma=1.5, es=1.6, brow=1.0, arm_l=-2.75, arm_r=2.75)
    w.append(X(p))
    hx, hy = head_pos(p)
    ui.append(lambda c: mind_waves(c, hx, hy, t, 1.0))
    txts = [("?!", 230, 700), ("Hihi…", 850, 640), ("Oh nein…", 260, 1180), ("Wer ist DAS?", 830, 1150)]
    for j, (tx, x, y) in enumerate(txts):
        a0 = 0.15 + j * 0.45
        if u > a0:
            ui.append((lambda tx_, x_, y_, a_: (lambda c: thought(c, x_, y_ + 10 * math.sin(t * 3 + a_), tx_, pop_in(u, a_) * 0.85, src=(hx + (x_ - hx) * 0.3, hy - 60), size=54)))(tx, x, y, a0))
    LAB.append(lambda c: wobble_text(c, "GEDANKEN HÖREN?!", 540, 1730, 112 * eback(prog(u, 0.1, 0.35)), MINT, t, sw=18))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, 0.05, 0.2)],
                cam=dict(z=1.2 - 0.2 * eo(prog(u, 0, d)), fx=540, fy=960, rot=0.02 * math.sin(u * 20) * clamp(1 - u)))


def S1(t, u, d):
    """Bäckerei: Bob kauft Brötchen, Flüstern beginnt."""
    w, top, ui = [], [], []
    wh = F(1, 0.62)
    w.append(lambda c: bakery_bg(c, t))
    bx = lerp(-150, 300, eo(prog(u, 0, 1.2)))
    p = bob(x=bx, s=0.72, look=(1, 0) if u < wh else (math.sin(u * 7), -0.4), mouth="smile" if u < wh else "o", ma=0.9 if u < wh else 1.3,
            es=1.0 if u < wh else 1.5, brow=1.0 if u > wh else None, arm_l=-0.2, arm_r=0.3)
    if u < 1.2:
        walk(p, u, 13, 0.35)
    vk = mia(x=820, y=FLOOR - 120, s=0.6, look=(-1, 0), mouth="smile", ma=1.0, happy=True, arm_l=-0.5, arm_r=0.5)
    w.append(X(vk))
    w.append(lambda c: counter(c))
    w.append(X(p))
    hx, hy = head_pos(p)
    if u > wh:
        ui.append(lambda c: mind_waves(c, hx, hy, t, eo(prog(u, wh, wh + 0.4))))
        ui.append(lambda c: [text_out(c, "psst…", hx + 260 * math.cos(t * 1.5 + j * 2.1), hy - 230 + 50 * math.sin(t * 2 + j), 48, MINT, a=0.8, sw=6) for j in range(3)])
    else:
        ui.append(lambda c: say(c, bx + 160, hy - 260, "2 Brötchen, bitte!", pop_in(u, 0.6) * 0.8, tail=(-0.6, 1), size=50) if u > 0.6 else None)
    LAB.append(lambda c: text_out(c, "MORGENS…", 540, 1730, 110 * pop_in(u, 0.05), YEL, sw=14) if u < wh else
               wobble_text(c, "WER FLÜSTERT DA?", 540, 1730, 112 * eback(prog(u, wh, wh + 0.25)), MINT, t, sw=16))
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.0 + 0.12 * eio(prog(u, wh, d)), fx=lerp(540, 420, eio(prog(u, wh, d))), fy=1080))


def S2(t, u, d):
    """Verkäuferin lächelt, denkt an Krümel."""
    w, top, ui = [], [], []
    th = F(2, 0.6)
    w.append(lambda c: bakery_bg(c, t))
    vk = mia(x=800, y=FLOOR - 120, s=0.65, look=(-1, 0.2), mouth="grin", ma=1.0, happy=True, arm_l=-1.4, arm_r=0.5)
    w.append(X(vk))
    w.append(lambda c: counter(c))
    p = bob(x=290, s=0.75, look=(1, -0.2), mouth="grin" if u < th else "o", ma=1.0 if u < th else 1.4, es=1.0 if u < th else 1.6, happy=u < th,
            brow=1.0 if u > th else None, arm_l=-0.2, arm_r=1.4, blush=clamp((u - th - 0.5) * 2) * 0.8)
    w.append(X(p))
    hx, hy = head_pos(p)
    vx, vy = head_pos(vk)
    ui.append(lambda c: roll(c, hx + 210, hy + 270, 1.0))
    ui.append(lambda c: crumbs(c, t, 0.0, hx + 20, hy + 120, 10))
    ui.append(lambda c: mind_waves(c, hx, hy, t, 0.6))
    if u > th:
        ui.append(lambda c: thought(c, 650, 900, ["Schon wieder", "der mit den", "Krümeln!"], pop_in(u, th) * 0.95, src=(vx, vy - 80), size=56))
        ui.append(lambda c: [text_out(c, "!", hx - 30 + 40 * j, hy - 230, 80 * pop_in(u, th + 0.2), RED, sw=8) for j in range(2)])
    LAB.append(lambda c: text_out(c, "*LÄCHEL*", 540, 1730, 110 * pop_in(u, 0.05), PINK, sw=14) if u < th else
               wobble_text(c, "KRÜMEL?!", 540, 1730, 150 * eback(prog(u, th, th + 0.25)), BREAD, t, sw=18))
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.05, fx=lerp(520, 580, prog(u, 0, d)), fy=1050))


BUS_TH = ["?", "Hmm", "Gähn", "!!", "Pizza…", "Langweilig", "Huch", "???", "Zu laut", "Hihi", "Montag…", "Uff"]


def bus_people(u, t, look_bob=0.0, n_bob_x=540):
    figs = []
    cols = [rgb("8E8E9A"), PINK, rgb("5DBB63"), rgb("B05CFF"), rgb("FF8A1F")]
    xs = [120, 330, 760, 960]
    mk = [tom, ali, lena, mia]
    for j, x in enumerate(xs):
        p = mk[j](x=x, y=FLOOR - 60, s=0.48, sit=1.0, look=(1 if x < n_bob_x else -1, 0) if look_bob else (0, 0.2), mouth="line", ma=1.0,
                  head_rot=0.06 * math.sin(t * 2 + j), arm_l=-0.4, arm_r=0.4)
        figs.append(p)
    return figs


def S3(t, u, d):
    """Bus: Hunderte Gedanken prasseln."""
    w, top, ui = [], [], []
    hit = F(3, 0.38)
    w.append(lambda c: bus_bg(c, t, t * 200))
    w.append(lambda c: [bus_seat(c, x) for x in (120, 330, 760, 960)])
    figs = bus_people(u, t)
    for p in figs:
        w.append(X(p))
    p = bob(x=545, s=0.62, look=(math.sin(u * 9) * (u > hit), -0.3), mouth="o" if u > hit else "smile", ma=1.4 if u > hit else 0.8, es=1.6 if u > hit else 1.0,
            brow=1.0 if u > hit else None, arm_l=-0.4, arm_r=2.9)
    w.append(X(p))
    hx, hy = head_pos(p)
    ui.append(lambda c: mind_waves(c, hx, hy, t, 1.0))
    n = int(clamp(prog(u, hit - 0.6, d)) * 18)
    r = random.Random(9)
    pts = [(r.uniform(140, 940), r.uniform(560, 1350), r.uniform(0.45, 0.75)) for _ in range(18)]
    for k in range(n):
        x, y, s = pts[k]
        a0 = hit - 0.6 + k * (d - hit + 0.6) / 18
        src = head_pos(figs[k % 4])
        ui.append((lambda x_, y_, s_, a_, k_, src_: (lambda c: thought(c, x_ + 8 * math.sin(t * 5 + k_), y_, BUS_TH[k_ % len(BUS_TH)], pop_in(u, a_, 0.2) * s_, src=(src_[0], src_[1] - 60), size=52)))(x, y, s, a0, k, src))
    LAB.append(lambda c: text_out(c, "IM BUS…", 540, 1730, 110 * pop_in(u, 0.05), WHITE, sw=14) if u < hit else
               wobble_text(c, "HUNDERTE!!", 540, 1730, 160 * eback(prog(u, hit, hit + 0.25)), RED, t, sw=18))
    return dict(world=w, top=top, ui=ui, post=[lambda c: vignette(c, (0.3, 0, 0), 0.3 * prog(u, hit, d))],
                cam=dict(z=1.0 + 0.1 * eio(prog(u, hit, d)), fx=540, fy=1050, rot=0.012 * math.sin(u * 14) * (u > hit)))


def S4(t, u, d):
    """Drei fiese Gedanken nacheinander."""
    w, top, ui = [], [], []
    ks = [F(4, 0.02), F(4, 0.37), F(4, 0.74)]
    w.append(lambda c: bus_bg(c, t, t * 200))
    w.append(lambda c: [bus_seat(c, x) for x in (120, 330, 760, 960)])
    figs = bus_people(u, t, look_bob=1.0)
    for p in figs:
        w.append(X(p))
    n = sum(1 for k in ks if u > k)
    p = bob(x=545, s=0.62, look=[(0, -0.5), (-1, -0.3), (1, -0.3), (0, 0.4)][n], mouth=["o", "wavy", "frown", "cry"][n], ma=1.3, es=1.5, brow=1.0,
            arm_l=-0.4 if n < 1 else -2.6, arm_r=2.9 if n < 2 else 2.6, blush=0.9 if n >= 2 else 0.0, tears=clamp(u - ks[2]) * (n == 3), tt=t)
    w.append(X(p))
    hx, hy = head_pos(p)
    msgs = [(["Komische", "Frisur."], 290, 860, figs[1]), (["Riecht der nach", "Zwiebeln?"], 740, 1010, figs[2]), (["Warum guckt", "der so?"], 330, 1200, figs[0])]
    for j, (txt, x, y, src) in enumerate(msgs):
        if u > ks[j]:
            sx, sy = head_pos(src)
            ui.append((lambda txt_, x_, y_, j_, s_: (lambda c: thought(c, x_, y_, txt_, pop_in(u, ks[j_]) * 0.9, src=(s_[0], s_[1] - 60), size=56)))(txt, x, y, j, (sx, sy)))
    if n >= 2:
        ui.append(lambda c: [text_out(c, "~", hx - 40 + 40 * j, hy - 200 - 20 * math.sin(t * 6 + j), 70, rgb("9BD34C"), sw=6) for j in range(3)])
    labs = ["FRISUR?!", "ZWIEBELN?!", "AUTSCH!"]
    LAB.append(lambda c: wobble_text(c, labs[n - 1], 540, 1730, 150 * eback(prog(u, ks[n - 1], ks[n - 1] + 0.25)), [YEL, rgb("9BD34C"), RED][n - 1], t, sw=18) if n else None)
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.05 + 0.05 * n, fx=540, fy=1000))


def S5(t, u, d):
    """Ohren zu – Gedanken werden lauter."""
    w, top, ui = [], [], []
    ld = F(5, 0.5)
    w.append(lambda c: (c.new_path(), c.rectangle(-700, -700, W + 1400, H + 1400), c.set_source_rgb(*lerp_c(rgb("3A2A6A"), rgb("6A1F3A"), prog(u, ld, d))), c.fill()))
    shake = 6 * math.sin(t * 50) * (u > ld)
    p = bob(x=540 + shake, y=FLOOR + 40, s=0.85, look=(0, 0), mouth="wavy", ma=1.3, es=0.3 if u < ld else 1.7, brow=1.0, arm_l=-2.75, arm_r=2.75, sy=0.95)
    w.append(X(p))
    hx, hy = head_pos(p)
    big = 1.0 + 0.7 * eo(prog(u, ld, d))
    ui.append(lambda c: mind_waves(c, hx, hy, t * (1 + big), 1.0, RED if u > ld else MINT))
    words = ["BLA", "Hihi", "WAS?", "Igitt", "Zwiebel!", "BLA BLA", "Frisur!", "LOL"]
    for j, wd in enumerate(words):
        an = j / len(words) * 2 * math.pi + t * 0.6
        rr = 340 + 60 * math.sin(t * 2 + j)
        sz = 52 * big * pop_in(u, j * 0.12, 0.2)
        ui.append((lambda wd_, an_, rr_, sz_: (lambda c: text_out(c, wd_, hx + rr_ * math.cos(an_), hy + 150 + rr_ * 0.85 * math.sin(an_), sz_, WHITE, sw=10)))(wd, an, rr, sz))
    LAB.append(lambda c: wobble_text(c, "OHREN ZU!", 540, 1730, 140 * eback(prog(u, 0.05, 0.3)), YEL, t, sw=18) if u < ld else
               wobble_text(c, "ZU LAUT!!!", 540, 1730, 170 * eback(prog(u, ld, ld + 0.25)), RED, t, sw=18))
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.0 + 0.15 * eio(prog(u, 0, d)), fx=540, fy=1000, rot=0.025 * math.sin(u * 30) * (u > ld)))


def S6(t, u, d):
    """Schwimmbad, Bob klettert auf den Turm."""
    w, top, ui = [], [], []
    cl = F(6, 0.52)
    w.append(lambda c: pool_bg(c, t))
    w.append(lambda c: tower(c))
    # Badegäste am rechten Rand
    for j, (mk, x) in enumerate(((tom, 1030), (ali, 1150))):
        q = mk(x=x, s=0.42, look=(-1, -0.6), mouth="smile", ma=0.9, arm_l=-0.3, arm_r=0.3)
        w.append(X(q))
    if u < cl:
        x = lerp(560, TOWER_X, eio(prog(u, 0.2, cl)))
        p = bob(x=x, s=0.5, look=(-1, -0.7), mouth="smile", ma=0.9, mirror=True)
        walk(p, u, 12, 0.35)
        cam = dict(z=1.0, fx=560, fy=1150)
    else:
        q = eio(prog(u, cl, d - 0.2))
        y = lerp(FLOOR, TOWER_TOP, q)
        clim = math.sin(u * 10)
        p = bob(x=TOWER_X, y=y, s=0.5, look=(0, -1), mouth="wavy", ma=1.0, es=1.3, arm_l=-2.8 + 0.3 * clim, arm_r=2.8 - 0.3 * clim, leg_l=0.4 * clim, leg_r=-0.4 * clim)
        cam = dict(z=0.95, fx=lerp(560, 420, q), fy=lerp(1150, TOWER_TOP + 250, q))
    w.append(X(p))
    LAB.append(lambda c: wobble_text(c, "SCHWIMMBAD!", 540, 1730, 140 * eback(prog(u, 0.05, 0.3)), WATER, t, sw=18) if u < cl else
               wobble_text(c, "10 METER!", 540, 1730, 160 * eback(prog(u, cl, cl + 0.25)), RED, t, sw=18))
    return dict(world=w, top=top, ui=ui, cam=cam)


def S7(t, u, d):
    """Oben: alle denken 'traut sich nie'."""
    w, top, ui = [], [], []
    th = F(7, 0.5)
    w.append(lambda c: pool_bg(c, t))
    w.append(lambda c: tower(c))
    crowd = []
    for j, (mk, x) in enumerate(((tom, 1020), (ali, 1130), (mia, 1240), (lena, -90), (kev, -200))):
        q = mk(x=x, s=0.42, look=(-1 if x > 500 else 1, -1), mouth="grin" if j == 4 else "smile", ma=0.9, arm_l=-0.3, arm_r=0.3, brow=-0.8 if j == 4 else None)
        crowd.append(q); w.append(X(q))
    shiver = 4 * math.sin(t * 45)
    p = bob(x=TOWER_X + 200 + shiver, y=TOWER_TOP - 26, s=0.45, look=(0.3, 1), mouth="wavy", ma=1.1, es=1.6, brow=1.0, arm_l=-0.9, arm_r=0.9, sy=0.96)
    w.append(X(p))
    hx, hy = head_pos(p)
    ui.append(lambda c: sweat(c, hx + 110, hy - 30, t))
    if u > th:
        for j, q in enumerate(crowd[:3]):
            sx, sy = head_pos(q)
            ui.append((lambda sx_, sy_, j_: (lambda c: thought(c, 820 - j_ * 40, 1080 - j_ * 150, "Traut sich nie.", pop_in(u, th + j_ * 0.25) * 0.7, src=(sx_, sy_ - 50), size=52, a=0.92)))(sx, sy, j))
    LAB.append(lambda c: text_out(c, "GANZ OBEN…", 540, 1730, 110 * pop_in(u, 0.05), WHITE, sw=14) if u < th else
               text_out(c, "*FLÜSTER*", 540, 1730, 120 * pop_in(u, th), MINT, sw=14))
    zq = eio(prog(u, 0, d))
    return dict(world=w, top=top, ui=ui, cam=dict(z=lerp(1.35, 0.75, zq), fx=lerp(TOWER_X + 200, 560, zq), fy=lerp(TOWER_TOP + 50, 640, zq)))


def S8(t, u, d):
    """Sprung + Platscher."""
    w, top, ui = [], [], []
    jp, sp = F(8, 0.36), F(8, 0.55)
    w.append(lambda c: pool_bg(c, t))
    w.append(lambda c: tower(c))
    x0, y0 = TOWER_X + 200, TOWER_TOP - 26
    x1, y1 = 650, FLOOR + 120
    if u < jp:
        p = bob(x=x0, y=y0 - 20 * eo(prog(u, jp - 0.3, jp)), s=0.45, look=(0.3, 0.5), mouth="line", ma=1.0, es=1.0, brow=-0.5, arm_l=-0.4, arm_r=0.4, sy=1 - 0.08 * prog(u, jp - 0.4, jp))
        w.append(X(p))
        cam = dict(z=1.2, fx=x0, fy=y0 - 50)
    elif u < sp:
        q = prog(u, jp, sp)
        x = lerp(x0, x1, q); y = lerp(y0, y1, q * q) - 250 * math.sin(math.pi * q) * (1 - q)
        p = bob(x=x, y=y, s=0.45, center=True, rot=q * 2 * math.pi * 1.5, look=(0, 0), mouth="o", ma=1.6, es=1.6, arm_l=-2.4, arm_r=2.4, leg_l=-1.0, leg_r=1.0)
        w.append(X(p))
        ui.append(lambda c: speed_lines(c, x, y, t, 0.7))
        cam = dict(z=lerp(1.1, 0.85, q), fx=lerp(x0, x1, q), fy=lerp(y0, y1 - 200, q))
    else:
        cam = dict(z=0.85, fx=x1, fy=y1 - 300)
        k = eo(prog(u, sp, sp + 0.6))
        fall = prog(u, sp + 0.6, sp + 1.6)
        hgt = 900 * k * (1 - ei(fall))

        def fountain(c):
            if hgt > 5:
                c.new_path(); c.move_to(x1 - 120, FLOOR + 40); c.curve_to(x1 - 60, FLOOR - hgt * 0.6, x1 - 30, FLOOR - hgt, x1, FLOOR - hgt)
                c.curve_to(x1 + 30, FLOOR - hgt, x1 + 60, FLOOR - hgt * 0.6, x1 + 120, FLOOR + 40); c.close_path()
                c.set_source_rgba(*WATER, 0.9); c.fill_preserve(); c.set_source_rgb(*OUT); c.set_line_width(6); c.stroke()
        ui.append(fountain)
        ui.append(lambda c: drops(c, t, ST[8] + sp, x1, FLOOR, 36, 1.6, 5))
        ui.append(lambda c: [c.new_path() or c.arc(x1, FLOOR + 60, 60 + 300 * prog(u, sp + j * 0.25, sp + j * 0.25 + 1.2), 0, 2 * math.pi) or c.set_source_rgba(1, 1, 1, 0.7 * (1 - prog(u, sp + j * 0.25, sp + j * 0.25 + 1.2))) or c.set_line_width(8) or c.stroke() for j in range(3) if u > sp + j * 0.25])
    LAB.append(lambda c: wobble_text(c, "TIEF LUFT…", 540, 1730, 130 * eback(prog(u, 0.05, 0.3)), WHITE, t, sw=16) if u < jp else
               (wobble_text(c, "SPRUNG!", 540, 1730, 170 * eback(prog(u, jp, jp + 0.2)), YEL, t, sw=18) if u < sp else
                wobble_text(c, "PLATSCH!!!", 540, 1730, 180 * eback(prog(u, sp, sp + 0.25)), WATER, t, sw=20)))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[8] + sp, 0.15, (0.8, 0.95, 1))], cam=cam)


def S9(t, u, d):
    """Alle jubeln in Gedanken."""
    w, top, ui = [], [], []
    jb = F(9, 0.5)
    w.append(lambda c: pool_bg(c, t))
    crowd = []
    for j, (mk, x) in enumerate(((tom, 80), (ali, 230), (mia, 1010), (lena, 860))):
        jump_ = abs(math.sin(t * 8 + j)) * 40 * (u > jb)
        q = mk(x=x, y=FLOOR - jump_, s=0.45, look=(1 if x < 500 else -1, -0.2), mouth="grin" if u > jb else "o", ma=1.2, happy=u > jb, arm_l=-2.5 if u > jb else -0.3, arm_r=2.5 if u > jb else 0.3)
        crowd.append(q); w.append(X(q))
    # Bob taucht auf
    em = eback(prog(u, 0.0, 0.6))
    p = bob(x=640, y=FLOOR + 380 - 140 * em, s=0.6, look=(0, -0.3), mouth="grin", ma=1.2, happy=u > jb, arm_l=-2.6, arm_r=2.6, blush=0.4)
    w.append(X(p))
    w.append(lambda c: (c.rectangle(330, FLOOR + 160, 650, 800), c.set_source_rgba(*WATER, 0.85), c.fill()))
    hx, hy = head_pos(p)
    if u > jb:
        ui.append(lambda c: confetti(c, t, ST[9] + jb) if True else None)
        for j, q in enumerate(crowd):
            sx, sy = head_pos(q)
            ui.append((lambda sx_, sy_, j_: (lambda c: thought(c, [270, 400, 820, 690][j_], [760, 1060, 800, 1080][j_], ["WOW!", "Mutig!", "Krass!", "Held!"][j_], pop_in(u, jb + j_ * 0.15) * 0.8, src=(sx_, sy_ - 50), size=58)))(sx, sy, j))
        ui.append(lambda c: hearts_burst(c, t, ST[9] + jb, hx, hy - 100, 10))
    LAB.append(lambda c: text_out(c, "…UND?", 540, 1730, 120 * pop_in(u, 0.05), WHITE, sw=14) if u < jb else
               wobble_text(c, "MUTIG!!", 540, 1730, 170 * eback(prog(u, jb, jb + 0.25)), GREEN, t, sw=18))
    return dict(world=w, top=top, ui=ui, cam=dict(z=0.95, fx=560, fy=lerp(1150, 1080, prog(u, 0, d))))


def S10(t, u, d):
    """Kevin auf dem Liegestuhl, grummelt."""
    w, top, ui = [], [], []
    th = F(10, 0.5)
    w.append(lambda c: pool_bg(c, t))
    w.append(lambda c: lounger(c, 500, FLOOR - 10))
    sit_up = eo(prog(u, th - 0.3, th + 0.2))
    kp = kev(x=520, y=FLOOR - 70, s=0.62, sit=1.0, rot=lerp(-0.9, -0.15, sit_up), look=(0.6, -0.2), mouth="frown" if u > th else "grin", ma=1.1,
             brow=-1.0, shades=1.0 - prog(u, th, th + 0.3), arm_l=-1.0 if u > th else -2.6, arm_r=1.0 if u > th else 2.6)
    w.append(lambda c: draw_bob(c, kp))
    hx, hy = 520 + 80, FLOOR - 470
    if u > th:
        ui.append(lambda c: thought(c, 560, 840, ["Mist. Jetzt", "mögen ihn alle."], pop_in(u, th) * 0.95, src=(hx, hy), size=58, col=rgb("D6F5D0")))
        ui.append(lambda c: [text_out(c, "#", 300 + 520 * (j % 2), hy + 80 - 60 * j - 15 * abs(math.sin(t * 9 + j)), 80, RED, sw=8) for j in range(3)])
    LAB.append(lambda c: wobble_text(c, "UND KEVIN?", 540, 1730, 140 * eback(prog(u, 0.05, 0.3)), rgb("5DBB63"), t, sw=18) if u < th else
               wobble_text(c, "GRRR!", 540, 1730, 170 * eback(prog(u, th, th + 0.25)), RED, t, sw=18))
    return dict(world=w, top=top, ui=ui, post=[lambda c: vignette(c, (0.05, 0.2, 0.05), 0.35 * prog(u, th, d))],
                cam=dict(z=1.15 + 0.1 * eio(prog(u, th, d)), fx=560, fy=lerp(1150, 1080, prog(u, 0, d))))


def S11(t, u, d):
    """Riesenrad im Sonnenuntergang."""
    w, top, ui = [], [], []
    cx, cy, R = 540, 950, 480
    w.append(lambda c: (sky(c, rgb("6A4C9C"), rgb("FF9E6B")), c.new_path(), c.arc(880, 1250, 150, 0, 2 * math.pi), c.set_source_rgba(1, 0.85, 0.4, 0.9), c.fill(),
                        city_lights(c, t, 1180), ground(c, rgb("2B2350"))))
    arrive = 0.8 * d
    rot = -math.pi / 2 - 2 * math.pi / 10 * 1.5 * (1 - eo(prog(u, 0, arrive)))
    w.append(lambda c: wheel(c, cx, cy, R, rot, t, hl=0))
    zq = eio(prog(u, arrive - 1.0, d))
    LAB.append(lambda c: wobble_text(c, "RIESENRAD!", 540, 1730, 140 * eback(prog(u, 0.05, 0.3)), PINK, t, sw=18) if u < arrive else
               wobble_text(c, "GANZ OBEN!", 540, 1730, 140 * eback(prog(u, arrive, arrive + 0.25)), YEL, t, sw=18))
    return dict(world=w, top=top, ui=ui, cam=dict(z=lerp(0.85, 2.4, zq), fx=lerp(540, cx, zq), fy=lerp(1000, cy - R + 90, zq)))


def gondola_people(u, t, bob_kw=None, lena_kw=None):
    bk = dict(x=380, y=FLOOR - 70, s=0.62, sit=1.0, look=(1, 0), mouth="smile", ma=1.0, arm_l=-0.4, arm_r=0.4)
    lk = dict(x=720, y=FLOOR - 70, s=0.6, sit=1.0, look=(-1, 0), mouth="smile", ma=1.0, arm_l=-0.4, arm_r=0.4)
    bk.update(bob_kw or {}); lk.update(lena_kw or {})
    return bob(**bk), lena(**lk)


def S12(t, u, d):
    """Herzklopfen: Was denkt sie?"""
    w, top, ui = [], [], []
    q = F(12, 0.5)
    w.append(lambda c: gondola_bg(c, t, 0.8))
    p, lp = gondola_people(u, t, dict(look=(1, -0.1), mouth="wavy", ma=1.0, es=1.3, blush=0.7, brow=1.0 if u > q else None),
                           dict(look=(0, -0.6), mouth="smile", happy=True))
    w.append(X(p)); w.append(X(lp))
    w.append(lambda c: gondola_front(c, t))
    hx, hy = head_pos(p)
    ui.append(lambda c: big_heart_beat(c, hx - 10, hy + 230, 0.9, t, 9.0))
    if u > q:
        ui.append(lambda c: thought(c, 400, 780, "Was denkt sie?", pop_in(u, q) * 0.85, src=(hx, hy - 120), size=58, col=rgb("FFE6F0")))
    LAB.append(lambda c: wobble_text(c, "BADUMM BADUMM", 540, 1730, 112 * eback(prog(u, 0.05, 0.3)), RED, t, sw=16))
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.0 + 0.1 * eio(prog(u, 0, d)), fx=lerp(540, 500, prog(u, 0, d)), fy=1050, rot=0.015 * math.sin(t * 1.3)))


def S13(t, u, d):
    """Bei Lena: Stille."""
    w, top, ui = [], [], []
    sl = F(13, 0.45)
    w.append(lambda c: gondola_bg(c, t, 0.6 - 0.4 * prog(u, 0, d)))
    p, lp = gondola_people(u, t, dict(look=(1, -0.1), mouth="o", ma=1.1, es=1.4, brow=1.0), dict(look=(0, -0.6), mouth="smile", happy=True))
    w.append(X(p)); w.append(X(lp))
    w.append(lambda c: gondola_front(c, t))
    hx, hy = head_pos(p)
    lx, ly = head_pos(lp)
    ui.append(lambda c: mind_waves(c, hx, hy, t, 1.0 - prog(u, sl, sl + 0.8)))
    ui.append(lambda c: thought(c, 760, 800, "…", pop_in(u, 0.3) * 0.8, src=(lx, ly - 100), size=90, a=0.9))
    LAB.append(lambda c: text_out(c, "LENA…?", 540, 1730, 120 * pop_in(u, 0.05), YEL, sw=14) if u < sl else
               text_out(c, "STILLE.", 540, 1730, 150 * pop_in(u, sl), GREY, sw=16))
    return dict(world=w, top=top, ui=ui, post=[lambda c: vignette(c, (0.0, 0.0, 0.05), 0.55 * prog(u, sl, d))],
                cam=dict(z=1.05 + 0.25 * eio(prog(u, 0, d)), fx=lerp(540, 620, eio(prog(u, 0, d))), fy=lerp(1050, 1000, prog(u, 0, d))))


def S14(t, u, d):
    """Bob traurig: egal?"""
    w, top, ui = [], [], []
    eg = F(14, 0.55)
    w.append(lambda c: gondola_bg(c, t, 0.15))
    p, lp = gondola_people(u, t, dict(look=(0, 0.6), mouth="cry" if u > eg else "frown", ma=1.0, es=1.0, brow=-0.5 if u < eg else 1.0, tears=clamp(u / 1.2), tt=t,
                                      head_rot=-0.1, arm_l=-0.3, arm_r=0.3), dict(look=(-1, 0), mouth="smile", happy=False))
    w.append(X(p)); w.append(X(lp))
    w.append(lambda c: gondola_front(c, t))
    hx, hy = head_pos(p)

    def broken(c):
        k = eo(prog(u, eg, eg + 0.6))
        for sg in (-1, 1):
            c.save(); c.translate(hx + 110 + sg * 40 * k, hy - 250 + 30 * k); c.rotate(sg * 0.3 * k)
            c.rectangle(-200 if sg < 0 else 0, -200, 200, 400); c.clip()
            heart(c, 0, 0, 1.2, RED); c.restore()
    if u > eg:
        ui.append(broken)
    LAB.append(lambda c: text_out(c, "TRAURIG…", 540, 1730, 120 * pop_in(u, 0.05), TEAR, sw=14) if u < eg else
               wobble_text(c, "EGAL?!", 540, 1730, 160 * eback(prog(u, eg, eg + 0.25)), TEAR, t, sw=18))
    return dict(world=w, top=top, ui=ui, post=[lambda c: vignette(c, (0.0, 0.0, 0.1), 0.6)],
                cam=dict(z=1.35, fx=440, fy=1050, rot=0.01 * math.sin(t * 1.3)))


def S15(t, u, d):
    """Lena: Ich kann auch Gedanken hören."""
    w, top, ui = [], [], []
    sp = F(15, 0.52)
    w.append(lambda c: gondola_bg(c, t, 0.1))
    p, lp = gondola_people(u, t, dict(look=(1, 0), mouth="o", ma=1.4, es=1.0 + 0.6 * eo(prog(u, sp + 0.6, sp + 1.0)), brow=1.0, tears=0.4 * (1 - prog(u, 0, sp)), tt=t),
                           dict(look=(-1, 0.1), mouth="smile", ma=1.1, happy=True, arm_l=-1.3, arm_r=0.4, blush=0.5))
    w.append(X(p)); w.append(X(lp))
    w.append(lambda c: gondola_front(c, t))
    lx, ly = head_pos(lp)
    hx, hy = head_pos(p)
    if u > sp:
        ui.append(lambda c: say(c, 640, 800, ["Ich kann auch", "Gedanken hören,", "Bob."], pop_in(u, sp) * 0.9, tail=(0.4, 1), size=58, col=rgb("FFF6C4")))
        ui.append(lambda c: (mind_waves(c, lx, ly, t, eo(prog(u, sp + 0.4, sp + 1.0)), YEL), mind_waves(c, hx, hy, t, eo(prog(u, sp + 0.4, sp + 1.0)))))
    LAB.append(lambda c: wobble_text(c, "WAS?!", 540, 1730, 170 * eback(prog(u, sp + 0.6, sp + 0.85)), YEL, t, sw=18) if u > sp + 0.6 else None)
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[15] + sp + 0.6, 0.12, (1, 1, 0.8))],
                cam=dict(z=1.15, fx=lerp(600, 560, prog(u, 0, d)), fy=1030))


def S16(t, u, d):
    """Twist: Bobs Gedanken sagen 'Ich mag Lena'."""
    w, top, ui = [], [], []
    mg = F(16, 0.68)
    w.append(lambda c: gondola_bg(c, t, 0.0))
    bl = clamp(prog(u, mg, mg + 0.5))
    p, lp = gondola_people(u, t, dict(look=(1, -0.2), mouth="o" if u < mg else "grin", ma=1.3, es=1.5 if u < mg else 1.0, happy=u > mg + 0.6, blush=bl),
                           dict(x=lerp(720, 650, eo(prog(u, mg, mg + 1.0))), look=(-1, -0.1), mouth="grin", ma=1.1, happy=True, arm_l=-1.4, arm_r=0.4, blush=0.6))
    w.append(X(p)); w.append(X(lp))
    w.append(lambda c: gondola_front(c, t))
    hx, hy = head_pos(p)
    pos = [(330, 700), (780, 760), (260, 1000), (820, 1060), (540, 860)]
    for j, (x, y) in enumerate(pos):
        a0 = 0.15 + j * 0.3
        if u > a0:
            ui.append((lambda x_, y_, a_: (lambda c: thought(c, x_ + 8 * math.sin(t * 3 + a_ * 5), y_, "Ich mag Lena", pop_in(u, a_, 0.2) * 0.62, src=(hx, hy - 120), size=56, col=rgb("FFE0EE"))))(x, y, a0))
    if u > mg:
        ui.append(lambda c: hearts_burst(c, t, ST[16] + mg, 540, 900, 14, spread=500))
        ui.append(lambda c: heart(c, 540, 1180 - 40 * math.sin(t * 4), 1.6 * eback(prog(u, mg, mg + 0.4)) + 0.01, PINK))
    LAB.append(lambda c: wobble_text(c, "ERWISCHT!", 540, 1730, 150 * eback(prog(u, mg, mg + 0.25)), PINK, t, sw=18) if u > mg else
               text_out(c, "PSST…", 540, 1730, 120 * pop_in(u, 0.05), PINK, sw=14))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[16] + mg, 0.15, (1, 0.8, 0.9))],
                cam=dict(z=1.05 - 0.05 * eo(prog(u, 0, d)), fx=540, fy=lerp(1050, 1000, prog(u, 0, d))))


def S17(t, u, d):
    w, top, ui = [], [], []
    schreib = F(17, 0.55)
    folge = F(17, 0.85)
    w.append(lambda c: gondola_bg(c, t, 0.0))
    kq = prog(u, 0, 0.3)

    def endcard(c):
        c.set_source_rgba(0.04, 0.04, 0.12, 0.75 * kq); c.paint()
        s1 = max(0.001, eback(prog(u, 0.05, 0.35)))
        text_out(c, "Würdest du hören wollen,", 540, 470, 62 * s1, WHITE)
        text_out(c, "was andere über dich", 540, 560, 62 * s1, WHITE)
        text_out(c, "DENKEN?", 540, 690, 120 * s1, MINT, sw=20)
        s2 = max(0.001, eback(prog(u, 0.4, 0.7)))
        p = bob(x=545, y=1150, s=0.55 * s2, look=(0, -0.2), mouth="grin", ma=1.2, happy=True, arm_l=-2.0, arm_r=2.0, blush=0.4)
        draw_bob(c, p)
        thought(c, 280, 900, "?!", 0.6 * s2, size=60)
        heart(c, 820, 950, 1.3 * s2, PINK)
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
IMPACTS += [(0.05, 0.5), (FA(2, 0.6), 0.3), (FA(3, 0.38), 0.4), (FA(4, 0.74), 0.3), (FA(5, 0.5), 0.5), (FA(8, 0.55), 0.7),
            (FA(9, 0.5), 0.3), (FA(14, 0.55), 0.3), (FA(15, 0.52) + 0.6, 0.4), (FA(16, 0.68), 0.4)]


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
        os.makedirs("stills28", exist_ok=True)
        for ts in sys.argv[2:]:
            render_png(float(ts), f"stills28/f_{float(ts):05.2f}.png")
    elif sys.argv[1] == "st":
        print(ST, DUR)
    else:
        render_range(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
