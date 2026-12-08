#!/usr/bin/env python3
"""Was wäre, wenn das Internet einen Tag lang weg ist? (>60 s)

Neu: Offline-Handy mit durchgestrichenem WLAN, Stadt-Chaos mit hochgehaltenen Handys, Laterne/Dach/Zoo-Giraffe,
Kevins Dosentelefon-Stand, Papierkarte, Nachtwald mit Eulen + raschelndem Busch, Lagerfeuer mit Marshmallows,
Sternschnuppen, Herz-Empfang, Mitternachts-Piepen, Kevins Keller mit der INTERNET-Kiste."""
import sys, os, math, random, subprocess
import cairo
import bob as B
from bob import (W, H, FPS, FLOOR, rgb, clamp, lerp, prog, eo, ei, eio, eback, bob, walk, draw_bob,
                 sparkle, heart, text_out, rrect, fill_out, line, background, head_pos, hearts_burst,
                 star, coin, popup, OUT, WHITE, YEL, GOLD, GREEN, GREY, RED, BLUE, PINK, TEAR)
from bob3 import sweat, speed_lines, note, lamp_post, qmark
from bob4 import clouds
from bob9 import confetti
from bob12 import vignette, kev, lena, street_bg
from bob13 import flash, mia, tom, ali, bedroom_bg
from bob14 import say, pop_in, wobble_text
from bob18 import big_phone, small_phone
from bob21 import bed
from bob24 import sky, ground
from bob25 import lerp_c, thought_cloud

try:
    from vo27_segments import SEGS
except Exception:
    SEGS = [(i * 3.8, i * 3.8 + 3.5) for i in range(18)]

PADS = [0.5] * 17 + [1.8]
PADS[0] = 0.4; PADS[2] = 0.5; PADS[4] = 0.6; PADS[8] = 0.8; PADS[9] = 0.6; PADS[12] = 0.7; PADS[13] = 0.8; PADS[15] = 0.7; PADS[16] = 1.1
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
NIGHT = rgb("0E1330"); FOREST = rgb("1F5E3B"); FOREST_N = rgb("0F2E25")
GIRAFFE = rgb("F6C453"); SPOT = rgb("B5651D")


# ------------------------------------------------------------------ icons / props
def wifi(ctx, x, y, s, col=WHITE, cross=0.0, a=1.0):
    if s <= 0.005:
        return
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s)
    for k, r in enumerate((150, 100, 50)):
        ctx.new_path(); ctx.arc(0, 60, r, math.pi * 1.25, math.pi * 1.75)
        ctx.set_source_rgba(*OUT, a); ctx.set_line_width(40); ctx.stroke()
        ctx.new_path(); ctx.arc(0, 60, r, math.pi * 1.25, math.pi * 1.75)
        ctx.set_source_rgba(*col, a); ctx.set_line_width(24); ctx.stroke()
    ctx.new_path(); ctx.arc(0, 50, 18, 0, 2 * math.pi); fill_out(ctx, col, 7)
    if cross > 0:
        q = eo(cross)
        line(ctx, [(-150, -150), (-150 + 300 * q, -150 + 300 * q)], 36, RED)
        if cross > 0.5:
            q2 = eo(prog(cross, 0.5, 1.0))
            line(ctx, [(150, -150), (150 - 300 * q2, -150 + 300 * q2)], 36, RED)
    ctx.restore()


def bars(ctx, x, y, s, n_on=0, t=0.0, col=GREEN):
    if s <= 0.005:
        return
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s)
    for k in range(4):
        h = 30 + k * 25
        rrect(ctx, -60 + k * 32, -h, 24, h, 5); fill_out(ctx, col if k < n_on else rgb("55557a"), 5)
    ctx.restore()


def big_x(ctx, x, y, s, k, col=RED):
    if k <= 0:
        return
    q1 = eo(clamp(k * 2)); q2 = eo(clamp(k * 2 - 1))
    line(ctx, [(x - s, y - s), (x - s + 2 * s * q1, y - s + 2 * s * q1)], 22, col)
    if q2 > 0:
        line(ctx, [(x + s, y - s), (x + s - 2 * s * q2, y - s + 2 * s * q2)], 22, col)


def play_icon(ctx, x, y, s):
    rrect(ctx, x - 70 * s, y - 50 * s, 140 * s, 100 * s, 24 * s); fill_out(ctx, RED, 7)
    ctx.new_path(); ctx.move_to(x - 18 * s, y - 28 * s); ctx.line_to(x + 30 * s, y); ctx.line_to(x - 18 * s, y + 28 * s); ctx.close_path(); fill_out(ctx, WHITE, 4)


def chat_icon(ctx, x, y, s):
    rrect(ctx, x - 70 * s, y - 50 * s, 140 * s, 90 * s, 30 * s); fill_out(ctx, GREEN, 7)
    ctx.new_path(); ctx.move_to(x - 40 * s, y + 38 * s); ctx.line_to(x - 60 * s, y + 70 * s); ctx.line_to(x - 10 * s, y + 38 * s); ctx.close_path(); fill_out(ctx, GREEN, 6)
    for k in (-1, 0, 1):
        ctx.new_path(); ctx.arc(x + k * 35 * s, y - 5 * s, 10 * s, 0, 2 * math.pi); ctx.set_source_rgb(*WHITE); ctx.fill()


def tin_phone(ctx, x1, y1, x2, y2, t, sag=60):
    for (x, y) in ((x1, y1), (x2, y2)):
        rrect(ctx, x - 40, y - 55, 80, 110, 10); fill_out(ctx, rgb("C9CED8"), 6)
        for k in range(3):
            line(ctx, [(x - 40, y - 30 + k * 30), (x + 40, y - 30 + k * 30)], 4, rgb("9AA0AA"))
    ctx.new_path(); ctx.move_to(x1, y1); ctx.curve_to(lerp(x1, x2, 0.3), max(y1, y2) + sag + 10 * math.sin(t * 3), lerp(x1, x2, 0.7), max(y1, y2) + sag, x2, y2)
    ctx.set_source_rgb(*rgb("D8C08A")); ctx.set_line_width(5); ctx.stroke()


def can(ctx, x, y, s=1.0):
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s)
    rrect(ctx, -40, -110, 80, 110, 10); fill_out(ctx, rgb("C9CED8"), 6)
    for k in range(3):
        line(ctx, [(-40, -85 + k * 30), (40, -85 + k * 30)], 4, rgb("9AA0AA"))
    ctx.restore()


def paper_map(ctx, x, y, s, unfold=1.0, rot=0.0):
    if s <= 0.005:
        return
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * lerp(0.25, 1.0, eback(unfold)), s)
    rrect(ctx, -220, -160, 440, 320, 6); fill_out(ctx, rgb("F3E2B3"), 8)
    for k in (-110, 0, 110):
        line(ctx, [(k, -160), (k, 160)], 3, rgb("C9B07A"))
    ctx.new_path(); ctx.move_to(-190, 100); ctx.curve_to(-80, -40, 40, 120, 180, -90)
    ctx.set_source_rgb(*RED); ctx.set_line_width(7); ctx.set_dash([18, 12]); ctx.stroke(); ctx.set_dash([])
    for (tx, ty) in ((-120, -80), (60, -40), (120, 90), (-40, 60)):
        ctx.new_path(); ctx.move_to(tx, ty - 34); ctx.line_to(tx - 26, ty + 10); ctx.line_to(tx + 26, ty + 10); ctx.close_path(); fill_out(ctx, rgb("4E9A55"), 4)
    text_out(ctx, "X", 180, -70, 50, RED, sw=1)
    ctx.restore()


def tree2(ctx, x, s=1.0, col=FOREST, sway=0.0):
    rrect(ctx, x - 26 * s, FLOOR - 300 * s, 52 * s, 320 * s, 8); fill_out(ctx, WOOD2, 7)
    ctx.save(); ctx.translate(x, FLOOR - 260 * s); ctx.rotate(sway)
    for k, (w_, h_) in enumerate(((260, 260), (210, 240), (160, 220))):
        y0 = -k * 150 * s
        ctx.new_path(); ctx.move_to(-w_ * s, y0); ctx.line_to(0, y0 - h_ * s); ctx.line_to(w_ * s, y0); ctx.close_path(); fill_out(ctx, col, 7)
    ctx.restore()


def forest(ctx, t, dark=0.0, glow=0.0):
    top = lerp_c(rgb("7EC8F5"), NIGHT, dark); bot = lerp_c(rgb("FFD9A0"), rgb("2B2350"), dark)
    sky(ctx, top, bot)
    if dark > 0.5:
        r = random.Random(4)
        for k in range(50):
            ctx.new_path(); ctx.arc(r.uniform(-100, 1180), r.uniform(-200, 900), r.uniform(2, 5), 0, 2 * math.pi)
            ctx.set_source_rgba(1, 1, 0.9, (dark - 0.5) * 2 * (0.5 + 0.5 * math.sin(t * 3 + k))); ctx.fill()
        ctx.new_path(); ctx.arc(860, 380, 70, 0, 2 * math.pi); ctx.set_source_rgba(1, 0.97, 0.85, (dark - 0.5) * 2); ctx.fill()
    col = lerp_c(FOREST, FOREST_N, dark)
    for k, x in enumerate((-60, 200, 470, 760, 1040)):
        tree2(ctx, x, 1.4 - 0.15 * (k % 2), lerp_c(col, rgb("163D2C"), 0.4), 0.02 * math.sin(t * 1.3 + k))
    ground(ctx, lerp_c(rgb("4E8A3A"), rgb("17301F"), dark))
    if glow > 0:
        g = cairo.RadialGradient(900, FLOOR - 100, 0, 900, FLOOR - 100, 900)
        g.add_color_stop_rgba(0, 1, 0.7, 0.3, 0.55 * glow); g.add_color_stop_rgba(1, 1, 0.5, 0.2, 0)
        ctx.new_path(); ctx.rectangle(-700, -700, W + 1400, H + 1400); ctx.set_source(g); ctx.fill()


def owl(ctx, x, y, s, t, blink_seed=0, look=0.0):
    if s <= 0.01:
        return
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s)
    ctx.new_path(); ctx.save(); ctx.scale(1, 1.25); ctx.arc(0, 0, 80, 0, 2 * math.pi); ctx.restore(); fill_out(ctx, rgb("7A5A3A"), 7)
    for sg in (-1, 1):
        ctx.new_path(); ctx.move_to(sg * 40, -80); ctx.line_to(sg * 70, -130); ctx.line_to(sg * 75, -60); ctx.close_path(); fill_out(ctx, rgb("7A5A3A"), 6)
    bl = 1.0 if ((t * 0.7 + blink_seed) % 1) > 0.08 else 0.1
    for sg in (-1, 1):
        ctx.new_path(); ctx.arc(sg * 36, -20, 32, 0, 2 * math.pi); fill_out(ctx, YEL, 6)
        ctx.new_path(); ctx.save(); ctx.translate(sg * 36 + look * 10, -20); ctx.scale(1, bl); ctx.arc(0, 0, 14, 0, 2 * math.pi); ctx.restore(); ctx.set_source_rgb(*OUT); ctx.fill()
    ctx.new_path(); ctx.move_to(-12, 15); ctx.line_to(12, 15); ctx.line_to(0, 38); ctx.close_path(); fill_out(ctx, ORANGE, 4)
    ctx.restore()


def bush(ctx, x, y, s, shake=0.0, t=0.0):
    sx = shake * 14 * math.sin(t * 40)
    for (dx, dy, r) in ((-90, 0, 90), (0, -40, 110), (90, 0, 90)):
        ctx.new_path(); ctx.arc(x + dx * s + sx, y + dy * s, r * s, 0, 2 * math.pi); fill_out(ctx, rgb("1F4A30"), 7)


def campfire(ctx, x, y, t, s=1.0):
    if s <= 0.005:
        return
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s)
    g = cairo.RadialGradient(0, -60, 0, 0, -60, 420)
    g.add_color_stop_rgba(0, 1, 0.75, 0.3, 0.5); g.add_color_stop_rgba(1, 1, 0.5, 0.2, 0)
    ctx.new_path(); ctx.arc(0, -60, 420, 0, 2 * math.pi); ctx.set_source(g); ctx.fill()
    for k in range(8):
        an = k * math.pi / 4
        ctx.new_path(); ctx.save(); ctx.translate(math.cos(an) * 120, 10 + math.sin(an) * 30); ctx.scale(34, 22); ctx.arc(0, 0, 1, 0, 2 * math.pi); ctx.restore(); fill_out(ctx, rgb("8C8C99"), 5)
    for sg in (-1, 1):
        ctx.save(); ctx.rotate(sg * 0.35); rrect(ctx, -110, -22, 220, 44, 18); fill_out(ctx, WOOD, 6); ctx.restore()
    for k, (col, hgt, w_) in enumerate(((rgb("FF5A2A"), 230, 90), (ORANGE, 170, 65), (YEL, 110, 40))):
        fl = 1 + 0.12 * math.sin(t * 14 + k * 2)
        ctx.new_path(); ctx.move_to(-w_, -10); ctx.curve_to(-w_, -hgt * 0.5 * fl, -w_ * 0.2, -hgt * 0.7 * fl, 0, -hgt * fl)
        ctx.curve_to(w_ * 0.2, -hgt * 0.7 * fl, w_, -hgt * 0.5 * fl, w_, -10); ctx.close_path()
        ctx.set_source_rgb(*col); ctx.fill_preserve(); ctx.set_source_rgb(*OUT); ctx.set_line_width(5 if k == 0 else 0.1); ctx.stroke()
    r = random.Random(3)
    for k in range(8):
        ph = (t * r.uniform(0.6, 1.2) + k / 8) % 1
        ctx.new_path(); ctx.arc(r.uniform(-60, 60) + 20 * math.sin(t * 3 + k), -150 - ph * 300, 6 * (1 - ph), 0, 2 * math.pi)
        ctx.set_source_rgba(1, 0.8, 0.3, 1 - ph); ctx.fill()
    ctx.restore()


def log_seat(ctx, x, y, w=300):
    rrect(ctx, x - w / 2, y - 60, w, 60, 28); fill_out(ctx, WOOD, 7)
    ctx.new_path(); ctx.save(); ctx.translate(x + w / 2 - 10, y - 30); ctx.scale(22, 28); ctx.arc(0, 0, 1, 0, 2 * math.pi); ctx.restore(); fill_out(ctx, rgb("C89A6A"), 5)


def stick_marsh(ctx, x0, y0, x1, y1, toast=0.0):
    line(ctx, [(x0, y0), (x1, y1)], 8, WOOD2)
    rrect(ctx, x1 - 24, y1 - 18, 48, 36, 12); fill_out(ctx, lerp_c(WHITE, rgb("D9A066"), toast), 5)


def giraffe(ctx, x, s, t):
    ctx.save(); ctx.translate(x, FLOOR); ctx.scale(s, s)
    for lx in (-110, -60, 60, 110):
        rrect(ctx, lx - 16, -380, 32, 380, 12); fill_out(ctx, GIRAFFE, 6)
    ctx.new_path(); ctx.save(); ctx.translate(0, -420); ctx.scale(170, 90); ctx.arc(0, 0, 1, 0, 2 * math.pi); ctx.restore(); fill_out(ctx, GIRAFFE, 7)
    nw = 0.05 * math.sin(t * 1.5)
    ctx.save(); ctx.translate(110, -450); ctx.rotate(0.2 + nw)
    rrect(ctx, -35, -700, 70, 720, 30); fill_out(ctx, GIRAFFE, 7)
    for k in range(5):
        ctx.new_path(); ctx.arc(0, -100 - k * 120, 18, 0, 2 * math.pi); ctx.set_source_rgb(*SPOT); ctx.fill()
    ctx.new_path(); ctx.save(); ctx.translate(40, -720); ctx.scale(95, 55); ctx.arc(0, 0, 1, 0, 2 * math.pi); ctx.restore(); fill_out(ctx, GIRAFFE, 7)
    ctx.new_path(); ctx.arc(55, -735, 10, 0, 2 * math.pi); ctx.set_source_rgb(*OUT); ctx.fill()
    for sg in (-20, 20):
        line(ctx, [(sg, -760), (sg - 5, -810)], 8); ctx.new_path(); ctx.arc(sg - 5, -815, 12, 0, 2 * math.pi); fill_out(ctx, SPOT, 4)
    ctx.restore()
    for (sx, sy) in ((-80, -440), (20, -410), (90, -450), (-20, -460)):
        ctx.new_path(); ctx.arc(sx, sy, 20, 0, 2 * math.pi); ctx.set_source_rgb(*SPOT); ctx.fill()
    ctx.restore()


def giraffe_head(x, s):
    """approx world pos of giraffe head top (unrotated wobble)."""
    a = 0.2
    hx = x + (110 + math.cos(a) * 40 + math.sin(a) * 720) * s
    hy = FLOOR + (-450 - math.cos(a) * 720 - 60) * s
    return hx, hy


def house_roof(ctx, x, w, h, col):
    rrect(ctx, x - w / 2, FLOOR - h, w, h + 20, 6); fill_out(ctx, col, 8)
    ctx.new_path(); ctx.move_to(x - w / 2 - 30, FLOOR - h); ctx.line_to(x, FLOOR - h - 180); ctx.line_to(x + w / 2 + 30, FLOOR - h); ctx.close_path(); fill_out(ctx, rgb("B5523B"), 8)
    for j in range(2):
        rrect(ctx, x - w / 2 + 40 + j * (w - 160), FLOOR - h + 60, 80, 90, 6); fill_out(ctx, rgb("FFE9A0"), 5)


def cellar(ctx, t):
    ctx.new_path(); ctx.rectangle(-700, -700, W + 1400, FLOOR + 700); ctx.set_source_rgb(*rgb("2A2533")); ctx.fill()
    for k in range(-6, 16):
        for j in range(14):
            rrect(ctx, k * 130 + (j % 2) * 65, 200 + j * 90, 122, 82, 6); ctx.set_source_rgba(0.6, 0.5, 0.7, 0.08); ctx.fill()
    line(ctx, [(540, -300), (540, 520)], 4)
    ctx.new_path(); ctx.arc(540, 540, 26, 0, 2 * math.pi); ctx.set_source_rgba(1, 0.95, 0.6, 0.8 + 0.2 * math.sin(t * 9)); ctx.fill()
    ctx.new_path(); ctx.rectangle(-700, FLOOR, W + 1400, H + 700); ctx.set_source_rgb(*rgb("1C1824")); ctx.fill()
    line(ctx, [(-700, FLOOR), (W + 700, FLOOR)], 6)


def internet_box(ctx, x, y, t, s=1.0):
    if s <= 0.005:
        return
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s)
    g = cairo.RadialGradient(0, -200, 0, 0, -200, 600)
    g.add_color_stop_rgba(0, 0.4, 0.8, 1, 0.45); g.add_color_stop_rgba(1, 0.4, 0.8, 1, 0)
    ctx.new_path(); ctx.arc(0, -200, 600, 0, 2 * math.pi); ctx.set_source(g); ctx.fill()
    rrect(ctx, -260, -360, 520, 360, 20); fill_out(ctx, rgb("3B3F5C"), 9)
    for k in range(6):
        on = (int(t * 6) + k) % 3 != 0
        ctx.new_path(); ctx.arc(-190 + k * 76, -60, 16, 0, 2 * math.pi); ctx.set_source_rgb(*(GREEN if on else rgb("335533"))); ctx.fill()
    text_out(ctx, "INTERNET", 0, -170, 80, rgb("7FE3FF"), sw=8)
    for sg in (-1, 1):
        line(ctx, [(sg * 180, -360), (sg * 220, -560)], 14, rgb("2A2A35"))
        ctx.new_path(); ctx.arc(sg * 220, -570, 18, 0, 2 * math.pi); ctx.set_source_rgba(1, 0.3, 0.3, 0.6 + 0.4 * math.sin(t * 8)); ctx.fill()
    # Kabel
    for k in range(4):
        ctx.new_path(); ctx.move_to(260, -100 + k * 25); ctx.curve_to(400, -100 + k * 25, 380, 200, 700, 120 + k * 30)
        ctx.set_source_rgb(*(RED, BLUE, YEL, GREEN)[k]); ctx.set_line_width(10); ctx.stroke()
    ctx.restore()


def shooting_star(ctx, t, t0, x0, y0, dx=600, dy=260, dur=0.8):
    q = (t - t0) / dur
    if q < 0 or q > 1:
        return
    x = x0 + dx * q; y = y0 + dy * q
    line(ctx, [(x, y), (x - dx * 0.25, y - dy * 0.25)], 8, YEL, 1 - q)
    star(ctx, x, y, 26, t * 6, YEL, 1 - q * 0.5)


def phone_glow(ctx, x, y, s, lit, t, rot=0.0):
    if lit > 0:
        g = cairo.RadialGradient(x, y, 0, x, y, 160 * s)
        g.add_color_stop_rgba(0, 0.6, 0.85, 1, 0.5 * lit); g.add_color_stop_rgba(1, 0.6, 0.85, 1, 0)
        ctx.new_path(); ctx.arc(x, y, 160 * s, 0, 2 * math.pi); ctx.set_source(g); ctx.fill()
    small_phone(ctx, x, y, s, rot, lit)


def screen_offline(c, t, k=1.0):
    wifi(c, 0, -70, 0.7, WHITE, k)
    text_out(c, "KEINE", 0, 140, 54, WHITE, sw=6)
    text_out(c, "VERBINDUNG", 0, 200, 46, WHITE, sw=6)


def X(p):
    return lambda c: draw_bob(c, p)


# ------------------------------------------------------------------ captions
CAPTIONS_RAW = [
    "Was wäre, wenn das *Internet* einen ganzen Tag lang *weg* ist?",
    "Bob greift zum Handy – und da steht nur: *Keine* *Verbindung.*",
    "Kein *Video,* kein *Chat,* kein einziges *Like!*",
    "Die ganze Stadt rennt raus und hält die *Handys* in die *Luft!*",
    "Sie klettern auf *Laternen,* *Dächer* – sogar auf die *Giraffe* im Zoo!",
    "Und *Kevin?* Verkauft *Blechdosen* als Notfall-Handy – für *50* *Euro!*",
    "Bob ist *verzweifelt.* Wie findet er ohne *Navi* zu *Lena?*",
    "Er holt eine alte *Papierkarte* raus – und *verläuft* sich im *Wald.*",
    "Es wird *dunkel.* *Eulen* rufen. Irgendwas *raschelt…*",
    "Doch dann sieht er ein Licht: ein *Lagerfeuer!*",
    "Dort sitzen *Lena,* *Mia* und *Tom* – und rösten *Marshmallows!*",
    "Bob setzt sich dazu. Sie *lachen* und zählen *Sternschnuppen.*",
    "Zum ersten Mal merkt Bob: Er braucht *gar* *kein* *WLAN.*",
    "Das hier ist *echter* *Empfang* – direkt im *Herzen.*",
    "Um *Mitternacht* piept es. Das Internet ist *zurück!*",
    "Alle Handys *leuchten* auf… aber *keiner* schaut hin.",
    "Nur *Kevin* grinst – er hatte das Internet die ganze Zeit im *Keller* *versteckt!*",
]
CAPTIONS = [(ST[i], ST[i + 1], txt) for i, txt in enumerate(CAPTIONS_RAW)]
IMPACTS = []
LAB = []


# ------------------------------------------------------------------ scenes
def S0(t, u, d):
    """Hook: Riesen-Handy, WLAN wird durchgestrichen."""
    w, top, ui = [], [], []
    w.append(lambda c: bedroom_bg(c, t))
    cr = prog(u, 0.25, 0.9)
    p = bob(x=540, y=FLOOR + 80, s=0.95, look=(0, -0.8), mouth="o" if u > 0.9 else "line", ma=1.6, es=1.0 + 0.9 * eo(prog(u, 0.9, 1.2)), brow=1.0 if u > 0.9 else 0.0,
            arm_l=-2.6, arm_r=2.6)
    w.append(X(p))
    ui.append(lambda c: big_phone(c, 540, 960, 1.05 + 0.05 * math.sin(u * 3), 0.05 * math.sin(u * 2), screen=lambda cc: screen_offline(cc, t, cr), buzz=1.0 if 0.9 < u < 1.4 else 0.0, t=t))
    LAB.append(lambda c: wobble_text(c, "OFFLINE?!", 540, 1730, 170 * eback(prog(u, 0.9, 1.15)), RED, t, sw=18) if u > 0.9 else None)
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[0] + 0.9, 0.2)],
                cam=dict(z=1.25 - 0.2 * eo(prog(u, 0, d)), fx=540, fy=1000, rot=0.03 * math.sin(u * 30) * clamp(1 - abs(u - 0.95) * 3)))


def S1(t, u, d):
    """Schlafzimmer: Bob wacht auf, greift zum Handy."""
    w, top, ui = [], [], []
    grab, msg = F(1, 0.43), F(1, 0.72)
    w.append(lambda c: bedroom_bg(c, t))
    w.append(lambda c: bed(c, 420, 640, True))
    # Nachttisch
    w.append(lambda c: (rrect(c, 830, FLOOR - 260, 200, 260, 10), fill_out(c, WOOD, 7)))
    sit = eo(prog(u, 0.2, grab))
    p = bob(x=380, y=FLOOR - 190, s=0.62, sit=1.0, rot=lerp(-1.4, 0.0, sit), look=(1, 0.3) if u < msg else (0.6, 0.8), mouth="smile" if u < msg else "o",
            ma=0.8 if u < msg else 1.5, es=0.25 + 0.75 * sit if u < msg else 1.7, brow=1.0 if u > msg else None, arm_l=-0.3, arm_r=lerp(0.3, 2.0, eo(prog(u, grab - 0.4, grab))))
    w.append(X(p))
    if u < grab:
        ui.append(lambda c: small_phone(c, 930, FLOOR - 330, 0.9, 0.0, 0.6 + 0.4 * abs(math.sin(t * 4))))
        LAB.append(lambda c: text_out(c, "GUTEN MORGEN…", 540, 1730, 110 * pop_in(u, 0.05), YEL, sw=14))
    else:
        hx, hy = head_pos(p)
        ui.append(lambda c: small_phone(c, hx + 230, hy + 80, 1.3, -0.2, 0.3))
        if u > msg:
            ui.append(lambda c: big_phone(c, 760, 900, max(0.01, 0.75 * eback(prog(u, msg, msg + 0.3))), 0.1, screen=lambda cc: screen_offline(cc, t, 1.0), t=t))
            LAB.append(lambda c: wobble_text(c, "KEIN NETZ!", 540, 1730, 160 * eback(prog(u, msg, msg + 0.25)), RED, t, sw=18))
        else:
            LAB.append(lambda c: text_out(c, "*GÄHN*", 540, 1730, 110, WHITE, sw=14))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[1] + msg, 0.12)],
                cam=dict(z=1.05 + 0.15 * eio(prog(u, grab, d)), fx=lerp(520, 620, eio(prog(u, grab, d))), fy=lerp(1150, 1050, eio(prog(u, grab, d)))))


def S2(t, u, d):
    """Kein Video, kein Chat, kein Like."""
    w, top, ui = [], [], []
    ks = [F(2, 0.05), F(2, 0.33), F(2, 0.62)]
    w.append(lambda c: bedroom_bg(c, t))
    p = bob(x=540, y=FLOOR + 140, s=1.0, look=(0, -0.6), mouth="cry" if u > ks[2] + 0.4 else "o", ma=1.3, es=1.6, brow=1.0, arm_l=-2.5, arm_r=2.5,
            tears=clamp((u - ks[2] - 0.4) / 0.6), tt=t)
    w.append(X(p))

    def scr(c):
        play_icon(c, 0, -170, 1.0); big_x(c, 0, -170, 85, prog(u, ks[0], ks[0] + 0.4))
        chat_icon(c, 0, 10, 1.0); big_x(c, 0, 10, 85, prog(u, ks[1], ks[1] + 0.4))
        heart(c, 0, 190, 1.3, PINK); big_x(c, 0, 190, 85, prog(u, ks[2], ks[2] + 0.4))
    ui.append(lambda c: big_phone(c, 540, 900, 1.0, 0.0, screen=scr, t=t, buzz=0.4 if u > ks[2] else 0.0))
    labs = ["KEIN VIDEO!", "KEIN CHAT!", "KEIN LIKE!!"]
    n = sum(1 for k in ks if u > k)
    LAB.append(lambda c: wobble_text(c, labs[n - 1], 540, 1730, 150 * eback(prog(u, ks[n - 1], ks[n - 1] + 0.25)), RED if n == 3 else YEL, t, sw=18) if n else None)
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.0 + 0.1 * n, fx=540, fy=980, rot=0.02 * math.sin(u * 30) * (n == 3)))


def S3(t, u, d):
    """Die ganze Stadt rennt raus, Handys in die Luft."""
    w, top, ui = [], [], []
    w.append(lambda c: street_bg(c, u * 120))
    figs = [(bob, RED), (lena, None), (mia, None), (tom, None), (ali, None), (bob, rgb("8E8E9A")), (bob, PINK)]
    r = random.Random(5)
    for j, (mk, col) in enumerate(figs):
        dirn = 1 if j % 2 == 0 else -1
        sp = r.uniform(250, 420)
        x = (r.uniform(0, 1300) + dirn * sp * u) % 1500 - 200
        y = FLOOR + r.uniform(-20, 200)
        kw = dict(x=x, y=y, s=r.uniform(0.42, 0.55), look=(dirn, -1), mouth="o", ma=1.4, es=1.6, brow=1.0, mirror=dirn < 0)
        if col is not None:
            kw["body"] = col
        p = mk(**kw)
        walk(p, u + j, 20, 0.6)
        p.update(arm_r=2.4, arm_l=-0.5)
        w.append(X(p))
        hx, hy = head_pos(p)
        ph_x = x + (1 if dirn > 0 else -1) * 0 + 0
        hxp = x + 245 * p["s"] * (1 if dirn > 0 else -1)
        hyp = p["y"] - 480 * p["s"]
        ui.append((lambda xx, yy: (lambda c: small_phone(c, xx, yy, 0.75, 0.0, 0.25)))(hxp, hyp))
    LAB.append(lambda c: wobble_text(c, "PANIK!!", 540, 1730, 170 * eback(prog(u, 0.05, 0.3)), RED, t, sw=18))
    return dict(world=w, top=top, ui=ui, post=[lambda c: vignette(c, (0.3, 0, 0), 0.25)],
                cam=dict(z=1.0, fx=540 + 30 * math.sin(u * 2), fy=1150, rot=0.015 * math.sin(u * 7)))


def S4(t, u, d):
    """Laterne, Dach, Giraffe – Kamera schwenkt."""
    w, top, ui = [], [], []
    a1, a2, a3, a4 = F(4, 0.15), F(4, 0.32), F(4, 0.52), F(4, 0.8)
    w.append(lambda c: (c.rectangle(-2000, -2500, 7000, 2500 + FLOOR), c.set_source_rgb(*rgb("8FCBF5")), c.fill(), clouds(c, t * 30, 0.8, 7, -300), clouds(c, t * 20 + 900, 0.8, 3, -1200), ground(c, rgb("C9C3B6"))))
    # Laterne bei x=300, Haus bei 1300, Giraffe bei 2300 (Welt-Koordinaten)
    w.append(lambda c: lamp_post(c, 300, 0.03 * math.sin(t * 4)))
    w.append(lambda c: (house_roof(c, 1350, 520, 760, rgb("FFC93C")), house_roof(c, 1950, 400, 560, rgb("4A90E2"))))
    w.append(lambda c: (rrect(c, 2500, FLOOR - 200, 900, 30, 6), fill_out(c, WOOD, 6), text_out(c, "ZOO", 2950, FLOOR - 230, 90, WOOD2, sw=1)))
    w.append(lambda c: giraffe(c, 2700, 1.0, t))
    # Tom auf Laterne
    tp = tom(x=240, y=FLOOR - 1150 + 20, s=0.5, look=(0, -1), mouth="o", ma=1.2, arm_l=-0.6, arm_r=2.9 + 0.1 * math.sin(t * 9), leg_l=-0.5, leg_r=0.5)
    w.append(X(tp))
    ui.append(lambda c: small_phone(c, 240 + 75, FLOOR - 1130 - 260, 0.8, 0.0, 0.25))
    # Mia auf Dach
    mp = mia(x=1350, y=FLOOR - 760 - 160, s=0.5, look=(0, -1), mouth="o", ma=1.2, arm_l=-0.5, arm_r=2.9, rot=0.05 * math.sin(t * 3))
    w.append(X(mp))
    ui.append(lambda c: small_phone(c, 1350 + 75, FLOOR - 920 - 260, 0.8, 0.0, 0.25))
    # Ali auf Giraffenkopf
    gx, gy = giraffe_head(2700, 1.0)
    ap = ali(x=gx - 20, y=gy, s=0.4, look=(0, -1), mouth="grin" if u > a4 else "o", ma=1.2, happy=u > a4, arm_l=-0.5, arm_r=2.9)
    ui.append(X(ap))
    ui.append(lambda c: (small_phone(c, gx + 55, gy - 300, 0.7, 0.0, 0.25 + 0.75 * (u > a4)), bars(c, gx + 230, gy - 330, 0.9, 1 if u > a4 else 0, t)))
    # Kamerafahrt
    fx = 300 if u < a2 else (1350 if u < a3 else 2700)
    fx_prev = 300 if u < a2 else (300 if u < a3 else 1350)
    t0 = 0 if u < a2 else (a2 if u < a3 else a3)
    q = eio(prog(u, t0, t0 + 0.5)) if u >= a2 else 1.0
    cx = lerp(fx_prev, fx, q)
    tgt = {300: 230, 1350: 450, 2700: gy + 60}
    cy = lerp(tgt[fx_prev], tgt[fx], q)
    labs = ["LATERNE!", "DACH!", "GIRAFFE!", "1 BALKEN!!"]
    idx = 0 if u < a2 else (1 if u < a3 else (2 if u < a4 else 3))
    LAB.append(lambda c: wobble_text(c, labs[idx], 540, 1730, 150 * eback(prog(u, [a1, a2, a3, a4][idx], [a1, a2, a3, a4][idx] + 0.25)), YEL if idx < 3 else GREEN, t, sw=18))
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.05, fx=cx + 60, fy=cy))


def S5(t, u, d):
    """Kevins Dosentelefon-Stand."""
    w, top, ui = [], [], []
    k1, k2 = F(5, 0.13), F(5, 0.72)
    w.append(lambda c: street_bg(c, 0))
    w.append(lambda c: (rrect(c, 300, 1100, 560, 300, 10), fill_out(c, rgb("C0392B"), 8),
                        rrect(c, 280, 1080, 600, 40, 10), fill_out(c, WOOD, 6)))
    kp = kev(x=580, y=1110, s=0.6, look=(1, 0.3) if u < k2 else (0.3, 0.2), mouth="grin", ma=1.2, brow=-0.9,
             arm_l=-2.4 if u > k1 else -0.4, arm_r=0.6 + 0.4 * math.sin(u * 8))
    w.append(lambda c: draw_bob(c, kp))
    w.append(lambda c: [can(c, 360 + j * 90, 1080, 0.8) for j in range(3)] + [can(c, 700 + j * 90, 1080, 0.8) for j in range(2)])
    # Schild
    sg = eback(prog(u, 0.1, 0.5))
    ui.append(lambda c: (c.save(), c.translate(580, 760), c.scale(sg, sg), c.rotate(0.05 * math.sin(t * 3)), rrect(c, -300, -100, 600, 200, 20), fill_out(c, YEL, 9),
                         text_out(c, "NOTFALL-HANDY", 0, -15, 64, RED, sw=6), text_out(c, "nur 50 €!", 0, 70, 60, OUT, sw=1), c.restore()) if sg > 0.01 else None)
    # Kunde Tom kauft
    tp = tom(x=950, s=0.55, look=(-1, 0), mouth="o", ma=1.0, es=1.3, arm_l=-1.5 if u > k2 else -0.3, arm_r=0.3)
    w.append(X(tp))
    if u > k2:
        ui.append(lambda c: tin_phone(c, 500, 1000, 880, 1180, t, 80))
        ui.append(lambda c: [coin(c, 760 - 200 * prog(u, k2 + j * 0.15, k2 + j * 0.15 + 0.5), 1150 - 200 * math.sin(math.pi * prog(u, k2 + j * 0.15, k2 + j * 0.15 + 0.5)), 34, t * 8 + j)
                             for j in range(3) if u > k2 + j * 0.15])
    LAB.append(lambda c: wobble_text(c, "KEVIN!", 540, 1730, 150 * eback(prog(u, 0.05, 0.3)), rgb("5DBB63"), t, sw=18) if u < k2 else
               wobble_text(c, "50 € ?!", 540, 1730, 170 * eback(prog(u, k2, k2 + 0.25)), GOLD, t, sw=18))
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.1 - 0.1 * eo(prog(u, 0, d)), fx=lerp(560, 640, prog(u, 0, d)), fy=1000))


def S6(t, u, d):
    """Bob verzweifelt: kein Navi zu Lena."""
    w, top, ui = [], [], []
    q = F(6, 0.43)
    w.append(lambda c: street_bg(c, 0))
    p = bob(x=380, s=0.8, look=(0.6, -0.4), mouth="frown", ma=1.0, brow=-0.6, arm_l=-2.6 + 0.3 * math.sin(u * 6), arm_r=2.6 - 0.3 * math.sin(u * 6),
            tears=clamp(u / 1.0) * 0.8, tt=t, head_rot=0.15 * math.sin(u * 3))
    w.append(X(p))
    hx, hy = head_pos(p)

    def nav(cc):
        cc.set_source_rgb(0.85, 0.88, 0.92); cc.paint()
        for k in range(-3, 4):
            line(cc, [(-150, k * 90), (150, k * 90 + 40)], 14, WHITE)
        cc.save(); cc.translate(0, -40); cc.rotate(t * 6)
        cc.new_path(); cc.arc(0, 0, 50, 0, 1.5 * math.pi); cc.set_source_rgb(*BLUE); cc.set_line_width(14); cc.stroke(); cc.restore()
        text_out(cc, "NAVI?", 0, 120, 60, RED, sw=6)
    if u > q:
        def inner(c):
            lp = lena(x=0, y=110, s=0.32, look=(0, 0), mouth="smile", ma=0.9, happy=True, arm_l=-2.2, arm_r=0.3)
            draw_bob(c, lp); heart(c, 120, -60, 0.8, PINK)
        ui.append(lambda c: thought_cloud(c, 760, 700, 380, 300, pop_in(u, q, 0.35), hx + 120, hy - 120, inner=inner))
        ui.append(lambda c: big_phone(c, 800, 1180, 0.5, 0.15, screen=nav, t=t))
    else:
        ui.append(lambda c: big_phone(c, 760, 1000, max(0.01, 0.75 * eback(prog(u, 0.05, 0.35))), 0.1, screen=nav, t=t))
    LAB.append(lambda c: wobble_text(c, "VERZWEIFELT!", 540, 1730, 130 * eback(prog(u, 0.05, 0.3)), TEAR, t, sw=16) if u < q else
               wobble_text(c, "WO IST LENA?", 540, 1730, 130 * eback(prog(u, q, q + 0.25)), YEL, t, sw=16))
    return dict(world=w, top=top, ui=ui, post=[lambda c: vignette(c, (0.05, 0.05, 0.2), 0.4)],
                cam=dict(z=1.1, fx=lerp(520, 600, prog(u, 0, d)), fy=1050))


def S7(t, u, d):
    """Papierkarte, verläuft sich im Wald."""
    w, top, ui = [], [], []
    lost = F(7, 0.54)
    w.append(lambda c: forest(c, t, 0.25 * prog(u, lost, d)))
    if u < lost:
        p = bob(x=420, s=0.72, look=(0.8, 0.5), mouth="smile", ma=0.8, arm_l=-1.4, arm_r=1.4)
        w.append(X(p))
        hx, hy = head_pos(p)
        ui.append(lambda c: paper_map(c, 640, hy + 170, 0.9, prog(u, 0.1, 0.6), 0.1 * math.sin(u * 2)))
        LAB.append(lambda c: wobble_text(c, "PAPIERKARTE!", 540, 1730, 130 * eback(prog(u, 0.1, 0.35)), rgb("F3E2B3"), t, sw=16))
        cam = dict(z=1.1, fx=540, fy=1050)
    else:
        uu = u - lost
        x = 200 + 120 * math.sin(uu * 2.2) + 90 * uu
        spin = 0.6 * math.sin(uu * 4)
        p = bob(x=x, s=0.62, look=(math.sin(uu * 5), -0.3), mouth="o", ma=1.2, es=1.5, brow=1.0, arm_l=-1.6, arm_r=1.6, mirror=math.sin(uu * 2.2) < 0)
        walk(p, uu, 12, 0.4); p.update(arm_l=-1.6, arm_r=1.6)
        w.append(X(p))
        hx, hy = head_pos(p)
        ui.append(lambda c: paper_map(c, hx + 200, hy + 160, 0.7, 1.0, math.pi * eo(prog(uu, 0.2, 0.8)) + spin * 0.2))
        ui.append(lambda c: [qmark(c, hx + 160 * math.cos(t * 2 + j * 2.1), hy - 220 + 30 * math.sin(t * 3 + j), t, j) for j in range(3)])
        LAB.append(lambda c: wobble_text(c, "VERLAUFEN!", 540, 1730, 150 * eback(prog(uu, 0, 0.25)), ORANGE, t, sw=18))
        cam = dict(z=1.0, fx=540, fy=1080, rot=0.02 * math.sin(uu * 3))
    return dict(world=w, top=top, ui=ui, cam=cam)


def S8(t, u, d):
    """Nacht: Eulen, Rascheln."""
    w, top, ui = [], [], []
    o1, rs = F(8, 0.3), F(8, 0.6)
    w.append(lambda c: forest(c, t, eo(prog(u, 0, 0.8)) * 0.5 + 0.5))
    shiver = 4 * math.sin(t * 40)
    p = bob(x=480 + shiver, s=0.66, look=(math.sin(u * 3), 0) if u < rs else (1, 0.2), mouth="wavy", ma=1.0, es=1.6, brow=1.0, arm_l=-1.0, arm_r=1.0,
            sy=0.95)
    w.append(X(p))
    hx, hy = head_pos(p)
    ui.append(lambda c: sweat(c, hx + 140, hy - 40, t))
    if u > o1:
        ui.append(lambda c: (owl(c, 150, 760, 0.6 * eback(prog(u, o1, o1 + 0.3)), t, 0.1, 0.5), owl(c, 960, 640, 0.5 * eback(prog(u, o1 + 0.3, o1 + 0.6)), t, 0.5, -0.5)))
        ui.append(lambda c: text_out(c, "HUUU-HUUU!", 300, 560, 60 * pop_in(u, o1), WHITE, sw=8))
    ui.append(lambda c: bush(c, 870, FLOOR - 30, 1.0, 1.0 if u > rs else 0.0, t))
    if u > rs:
        ui.append(lambda c: [text_out(c, "!", 870 + 60 * j - 60, FLOOR - 280 - 20 * abs(math.sin(t * 9 + j)), 90, YEL, sw=10) for j in range(3)])
    LAB.append(lambda c: wobble_text(c, "DUNKEL…", 540, 1730, 130 * eback(prog(u, 0.05, 0.3)), rgb("9AA6FF"), t, sw=16) if u < rs else
               wobble_text(c, "RASCHEL!", 540, 1730, 160 * eback(prog(u, rs, rs + 0.25)), YEL, t, sw=18))
    return dict(world=w, top=top, ui=ui, post=[lambda c: vignette(c, (0.0, 0.0, 0.05), 0.65)],
                cam=dict(z=1.0 + 0.2 * eio(prog(u, rs, d)), fx=lerp(540, 700, eio(prog(u, rs, d))), fy=1100, rot=0.02 * math.sin(u * 25) * (u > rs)))


def S9(t, u, d):
    """Ein Licht: Lagerfeuer."""
    w, top, ui = [], [], []
    lf = F(9, 0.63)
    gl = eo(prog(u, 0.1, lf))
    w.append(lambda c: forest(c, t, 1.0, gl))
    p = bob(x=380, s=0.7, look=(1, 0), mouth="o" if u < lf else "grin", ma=1.2, es=1.3, happy=u > lf + 0.4, arm_l=-0.3, arm_r=0.3 if u < lf else 2.6)
    w.append(X(p))
    if u > lf:
        ui.append(lambda c: campfire(c, 940, FLOOR, t, 0.8 * eback(prog(u, lf, lf + 0.4))))
    LAB.append(lambda c: wobble_text(c, "EIN LICHT?", 540, 1730, 130 * eback(prog(u, 0.05, 0.3)), YEL, t, sw=16) if u < lf else
               wobble_text(c, "LAGERFEUER!", 540, 1730, 150 * eback(prog(u, lf, lf + 0.25)), ORANGE, t, sw=18))
    return dict(world=w, top=top, ui=ui, post=[lambda c: vignette(c, (0.0, 0.0, 0.05), 0.5 * (1 - gl))],
                cam=dict(z=1.1, fx=lerp(480, 700, eio(prog(u, 0, d))), fy=1100))


def camp_scene(c, t):
    forest(c, t, 1.0, 1.0)
    log_seat(c, 230, FLOOR + 160, 300); log_seat(c, 850, FLOOR + 160, 300)


def S10(t, u, d):
    """Lena, Mia, Tom singen + Marshmallows."""
    w, top, ui = [], [], []
    sg_ = F(10, 0.48)
    w.append(lambda c: camp_scene(c, t))
    w.append(lambda c: campfire(c, 540, FLOOR + 140, t, 0.9))
    sing = u > sg_
    figs = [(lena(x=180, y=FLOOR + 110, s=0.5, sit=1.0, look=(1, 0), mouth="o" if sing else "smile", ma=1.0 + 0.4 * abs(math.sin(u * 10)) if sing else 0.8, happy=sing, arm_l=-0.4, arm_r=1.9, head_rot=0.15 * math.sin(u * 4)), 1),
            (mia(x=880, y=FLOOR + 110, s=0.5, sit=1.0, look=(-1, 0), mouth="o" if sing else "smile", ma=1.0 + 0.4 * abs(math.sin(u * 10 + 1)) if sing else 0.8, happy=sing, arm_l=-1.9, arm_r=0.4, head_rot=-0.15 * math.sin(u * 4)), -1),
            (tom(x=1060, y=FLOOR + 110, s=0.5, sit=1.0, look=(-1, 0), mouth="o" if sing else "grin", ma=1.0 + 0.4 * abs(math.sin(u * 10 + 2)) if sing else 0.8, happy=sing, arm_l=-0.4 - 2.0 * sing, arm_r=0.4), -1)]
    for p, dirn in figs:
        w.append(X(p))
    ui.append(lambda c: stick_marsh(c, 260, FLOOR - 40, 450, FLOOR - 100, prog(u, 0, d)))
    ui.append(lambda c: stick_marsh(c, 800, FLOOR - 40, 620, FLOOR - 110, prog(u, 0, d) * 0.6))
    if sing:
        ui.append(lambda c: [note(c, 540 + 300 * math.cos(t * 1.5 + j * 2), 800 - ((u * 120 + j * 80) % 300), 1.0, 1 - ((u * 0.4 + j * 0.3) % 1)) for j in range(4)])
    LAB.append(lambda c: wobble_text(c, "FREUNDE!", 540, 1730, 150 * eback(prog(u, 0.05, 0.3)), YEL, t, sw=18) if not sing else
               wobble_text(c, "LA LA LAAA!", 540, 1730, 140 * eback(prog(u, sg_, sg_ + 0.25)), PINK, t, sw=18))
    return dict(world=w, top=top, ui=ui, cam=dict(z=0.95 + 0.1 * eio(prog(u, 0, d)), fx=600, fy=lerp(1150, 1200, prog(u, 0, d))))


def S11(t, u, d):
    """Bob setzt sich dazu, Witze, Sternschnuppen."""
    w, top, ui = [], [], []
    jk, ss = F(11, 0.32), F(11, 0.7)
    w.append(lambda c: camp_scene(c, t))
    w.append(lambda c: campfire(c, 540, FLOOR + 140, t, 0.9))
    lg = abs(math.sin(u * 9)) * (u > jk)
    bx = lerp(-100, 330, eo(prog(u, 0, jk)))
    p = bob(x=bx, y=FLOOR + 110 if u > jk - 0.2 else FLOOR, s=0.55, sit=1.0 if u > jk - 0.2 else 0.0, look=(1, -0.3 if u < ss else -1), mouth="grin", ma=1.0 + 0.5 * lg, happy=u > jk,
            arm_l=-0.4 - 1.8 * (u > ss), arm_r=0.4)
    if u < jk - 0.2:
        walk(p, u, 12, 0.4)
    others = [lena(x=150, y=FLOOR + 110, s=0.5, sit=1.0, look=(1, -1 if u > ss else 0), mouth="grin", ma=1.0 + 0.5 * lg, happy=u > jk, arm_l=-0.4, arm_r=0.4),
              mia(x=850, y=FLOOR + 110, s=0.5, sit=1.0, look=(-1, -1 if u > ss else 0), mouth="grin", ma=1.0 + 0.5 * lg, happy=u > jk, arm_l=-0.4, arm_r=0.4 + 2.0 * (u > ss)),
              tom(x=1040, y=FLOOR + 110, s=0.5, sit=1.0, look=(-1, -1 if u > ss else 0), mouth="grin", ma=1.0 + 0.5 * lg, happy=u > jk, arm_l=-0.4, arm_r=0.4)]
    for o in others:
        w.append(X(o))
    w.append(X(p))
    if u > jk:
        ui.append(lambda c: [text_out(c, "HAHA", 200 + 330 * j, 1060 - 40 * abs(math.sin(t * 8 + j)), 56, YEL, sw=8) for j in range(3)] if u < ss else None)
    if u > ss - 0.3:
        stars_ = [(ss - 0.2, 100, 300), (ss + 0.35, 350, 180), (ss + 0.9, 50, 420)]
        ui.append(lambda c: [shooting_star(c, u, s0, x0, y0) for (s0, x0, y0) in stars_])
        n = sum(1 for (s0, _, _) in stars_ if u > s0 + 0.4)
        if n:
            ui.append(lambda c: text_out(c, str(n), 880, 520, 140 * eback(prog(u, stars_[n - 1][0] + 0.4, stars_[n - 1][0] + 0.6)), YEL, sw=14))
    LAB.append(lambda c: wobble_text(c, "HAHAHA!", 540, 1730, 150 * eback(prog(u, jk, jk + 0.25)), YEL, t, sw=18) if jk < u < ss else
               (wobble_text(c, "WÜNSCH DIR WAS!", 540, 1730, 100 * eback(prog(u, ss, ss + 0.25)), rgb("BFE6FF"), t, sw=16) if u > ss else None))
    return dict(world=w, top=top, ui=ui, cam=dict(z=0.95 - 0.1 * eio(prog(u, ss - 0.5, ss)), fx=560, fy=lerp(1200, 1000, eio(prog(u, ss - 0.5, ss + 0.5)))))


def S12(t, u, d):
    """Er braucht kein WLAN."""
    w, top, ui = [], [], []
    k = F(12, 0.63)
    w.append(lambda c: camp_scene(c, t))
    w.append(lambda c: campfire(c, 820, FLOOR + 140, t, 0.9))
    p = bob(x=430, y=FLOOR + 40, s=0.85, sit=1.0, look=(0.4, 0.6) if u < k else (0.3, -0.2), mouth="smile", ma=1.0 if u < k else 1.3, happy=u > k, arm_l=-0.4,
            arm_r=1.2 if u < k else 0.4)
    w.append(X(p))
    hx, hy = head_pos(p)
    ui.append(lambda c: small_phone(c, hx + 200, hy + 330 + 300 * eo(prog(u, k, k + 0.6)), 1.4, 0.3 + 1.2 * eo(prog(u, k, k + 0.6)), 0.0))
    ui.append(lambda c: wifi(c, 760, 700, 0.6 * eback(prog(u, k, k + 0.3)), rgb("BFE6FF"), prog(u, k + 0.2, k + 0.7)) if u > k else None)
    LAB.append(lambda c: text_out(c, "ZUM ERSTEN MAL…", 540, 1730, 110 * pop_in(u, 0.05), WHITE, sw=14) if u < k else
               wobble_text(c, "KEIN WLAN NÖTIG!", 540, 1730, 104 * eback(prog(u, k, k + 0.25)), GREEN, t, sw=16))
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.2 + 0.1 * eio(prog(u, 0, d)), fx=lerp(520, 560, prog(u, 0, d)), fy=lerp(1080, 1000, prog(u, 0, d))))


def S13(t, u, d):
    """Echter Empfang – im Herzen."""
    w, top, ui = [], [], []
    hk = F(13, 0.53)
    w.append(lambda c: camp_scene(c, t))
    w.append(lambda c: campfire(c, 540, FLOOR + 140, t, 0.9))
    hug = eo(prog(u, 0.2, 1.2))
    figs = [lena(x=lerp(150, 300, hug), y=FLOOR + 110, s=0.5, sit=1.0, look=(1, -0.3), mouth="smile", happy=True, arm_l=-0.4, arm_r=lerp(0.4, 1.6, hug)),
            bob(x=lerp(330, 420, hug), y=FLOOR + 110, s=0.55, sit=1.0, look=(0, -0.3), mouth="smile", happy=True, arm_l=lerp(-0.4, -1.6, hug), arm_r=lerp(0.4, 1.6, hug)),
            mia(x=lerp(850, 660, hug), y=FLOOR + 110, s=0.5, sit=1.0, look=(-1, -0.3), mouth="smile", happy=True, arm_l=lerp(-0.4, -1.6, hug), arm_r=lerp(0.4, 1.6, hug)),
            tom(x=lerp(1040, 800, hug), y=FLOOR + 110, s=0.5, sit=1.0, look=(-1, -0.3), mouth="smile", happy=True, arm_l=lerp(-0.4, -1.6, hug), arm_r=0.4)]
    for p in figs:
        w.append(X(p))
    if u > hk:
        sc = eback(prog(u, hk, hk + 0.35)) * (1 + 0.06 * math.sin(t * 8))
        ui.append(lambda c: (heart(c, 540, 780, max(0.01, 2.6 * sc), PINK), bars(c, 540 + 40, 800, 1.3 * sc, 4, t, WHITE)) if sc > 0.01 else None)
        ui.append(lambda c: hearts_burst(c, t, ST[13] + hk, 540, 900, 10))
    LAB.append(lambda c: wobble_text(c, "ECHTER EMPFANG", 540, 1730, 120 * eback(prog(u, 0.05, 0.3)), YEL, t, sw=16) if u < hk else
               wobble_text(c, "IM HERZEN!", 540, 1730, 150 * eback(prog(u, hk, hk + 0.25)), PINK, t, sw=18))
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.0, fx=560, fy=lerp(1150, 1080, prog(u, 0, d))))


def S14(t, u, d):
    """Mitternacht: piep, Internet zurück."""
    w, top, ui = [], [], []
    bk = F(14, 0.56)
    w.append(lambda c: camp_scene(c, t))
    w.append(lambda c: campfire(c, 540, FLOOR + 140, t, 0.7))
    # Uhr am Himmel / Taschenlampe: große Uhr
    ui.append(lambda c: (c.new_path(), c.arc(540, 820, 120, 0, 2 * math.pi), fill_out(c, WHITE, 10),
                         line(c, [(540, 820), (540, 735)], 14), line(c, [(540, 820), (540 + 95 * math.sin(math.pi * 2 * (1 - 0.04 * (1 - prog(u, 0, bk)))), 820 - 95 * math.cos(math.pi * 2 * (1 - 0.04 * (1 - prog(u, 0, bk)))))], 8, RED),
                         text_out(c, "12", 540, 760, 36, OUT, sw=1)))
    ph = [(200, FLOOR + 200), (420, FLOOR + 260), (700, FLOOR + 250), (900, FLOOR + 200)]
    for j, (x, y) in enumerate(ph):
        lit = 1.0 if u > F(14, 0.15) + j * 0.12 else 0.0
        ui.append((lambda xx, yy, ll, jj: (lambda c: phone_glow(c, xx, yy, 1.1, ll, t, 0.3 * math.sin(jj))))(x, y, lit, j))
        if lit:
            ui.append((lambda xx, yy: (lambda c: text_out(c, "PIEP!", xx, yy - 150 - 20 * abs(math.sin(t * 10)), 50, YEL, sw=6)))(x, y))
    if u > bk:
        ui.append(lambda c: wifi(c, 820, 1000, 0.7 * eback(prog(u, bk, bk + 0.3)), GREEN))
    LAB.append(lambda c: wobble_text(c, "MITTERNACHT!", 540, 1730, 130 * eback(prog(u, 0.05, 0.3)), WHITE, t, sw=16) if u < bk else
               wobble_text(c, "INTERNET ZURÜCK!", 540, 1730, 98 * eback(prog(u, bk, bk + 0.25)), GREEN, t, sw=16))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[14] + bk, 0.15, (0.7, 1, 0.8))], cam=dict(z=1.0, fx=540, fy=1050))


def S15(t, u, d):
    """Handys leuchten, keiner schaut hin."""
    w, top, ui = [], [], []
    k = F(15, 0.58)
    w.append(lambda c: camp_scene(c, t))
    w.append(lambda c: campfire(c, 540, FLOOR + 140, t, 0.9))
    lg = abs(math.sin(u * 8))
    figs = [lena(x=150, y=FLOOR + 110, s=0.5, sit=1.0, look=(1, -0.3), mouth="grin", ma=1.0 + 0.4 * lg, happy=True, arm_l=-0.4, arm_r=0.4),
            bob(x=330, y=FLOOR + 110, s=0.55, sit=1.0, look=(1, -0.3), mouth="grin", ma=1.0 + 0.4 * lg, happy=True, arm_l=-0.4, arm_r=2.2 + 0.3 * math.sin(u * 6)),
            mia(x=850, y=FLOOR + 110, s=0.5, sit=1.0, look=(-1, -0.3), mouth="grin", ma=1.0 + 0.4 * lg, happy=True, arm_l=-2.2, arm_r=0.4),
            tom(x=1040, y=FLOOR + 110, s=0.5, sit=1.0, look=(-1, -0.3), mouth="grin", ma=1.0 + 0.4 * lg, happy=True, arm_l=-0.4, arm_r=0.4)]
    for p in figs:
        w.append(X(p))
    for j, (x, y) in enumerate(((120, FLOOR + 330), (420, FLOOR + 360), (720, FLOOR + 350), (980, FLOOR + 320))):
        ui.append((lambda xx, yy, jj: (lambda c: phone_glow(c, xx, yy, 1.0, 0.7 + 0.3 * math.sin(t * 6 + jj), t, 1.4)))(x, y, j))
    if u > k:
        ui.append(lambda c: [text_out(c, "HAHA", 200 + 300 * j, 1050 - 30 * abs(math.sin(t * 8 + j)), 56, YEL, sw=8) for j in range(3)])
    LAB.append(lambda c: wobble_text(c, "BLINK BLINK", 540, 1730, 120 * eback(prog(u, 0.05, 0.3)), rgb("7FE3FF"), t, sw=16) if u < k else
               wobble_text(c, "EGAL!", 540, 1730, 170 * eback(prog(u, k, k + 0.25)), YEL, t, sw=18))
    return dict(world=w, top=top, ui=ui, cam=dict(z=1.0 - 0.05 * eo(prog(u, 0, d)), fx=560, fy=lerp(1250, 1150, prog(u, 0, d))))


def S16(t, u, d):
    """Twist: Kevin im Keller mit der INTERNET-Kiste."""
    w, top, ui = [], [], []
    rev = F(16, 0.29)
    w.append(lambda c: cellar(c, t))
    w.append(lambda c: internet_box(c, 640, FLOOR, t, 1.0 * eback(prog(u, rev, rev + 0.4)) if u > rev else 0.001))
    laugh = abs(math.sin(u * 10)) * (u > rev + 0.5)
    kp = kev(x=230, s=0.72, look=(0.3, 0.3), mouth="grin", ma=1.0 + 0.5 * laugh, brow=-1.0, arm_l=-0.5 - 0.4 * math.sin(u * 6), arm_r=0.5 + 0.4 * math.sin(u * 6 + 1),
             head_dy=-6 * laugh)
    w.append(lambda c: draw_bob(c, kp))
    hx, hy = head_pos(kp)
    if u > rev:
        ui.append(lambda c: (c.new_path(), c.arc(hx, hy, 260, 0, 2 * math.pi), c.set_source_rgba(0.2, 1, 0.4, 0.08 * (1 + math.sin(t * 6))), c.fill()))
        ui.append(lambda c: [coin(c, 640 + 330 * math.cos(t * 2 + j * 2.1), 1050 + 70 * math.sin(t * 2 + j * 2.1), 36, t * 6 + j) for j in range(3)])
    LAB.append(lambda c: text_out(c, "PSST…", 540, 1730, 120 * pop_in(u, 0.05), rgb("5DBB63"), sw=14) if u < rev else
               wobble_text(c, "KEVIN WAR'S!", 540, 1730, 140 * eback(prog(u, rev, rev + 0.25)), rgb("5DBB63"), t, sw=18))
    zk = eio(prog(u, rev + 1.0, d))
    return dict(world=w, top=top, ui=ui, post=[lambda c: flash(c, t, ST[16] + rev, 0.2, (0.6, 0.9, 1)), lambda c: vignette(c, (0.05, 0.0, 0.08), 0.6)],
                cam=dict(z=1.05 + 0.35 * zk, fx=lerp(540, 300, zk), fy=lerp(1100, 1000, zk)))


def S17(t, u, d):
    w, top, ui = [], [], []
    schreib = F(17, 0.56)
    folge = F(17, 0.84)
    w.append(lambda c: camp_scene(c, t))
    w.append(lambda c: campfire(c, 540, FLOOR + 140, t, 0.9))
    kq = prog(u, 0, 0.3)

    def endcard(c):
        c.set_source_rgba(0.04, 0.04, 0.12, 0.72 * kq); c.paint()
        s1 = max(0.001, eback(prog(u, 0.05, 0.35)))
        text_out(c, "Würdest du einen Tag", 540, 450, 70 * s1, WHITE)
        text_out(c, "OHNE INTERNET", 540, 570, 96 * s1, YEL, sw=20)
        text_out(c, "schaffen?", 540, 680, 80 * s1, WHITE)
        s2 = max(0.001, eback(prog(u, 0.4, 0.7)))
        wifi(c, 300, 1080, 0.5 * s2, WHITE, 1.0)
        p = bob(x=545, y=1150, s=0.55 * s2, look=(0, -0.2), mouth="grin", ma=1.2, happy=True, arm_l=-2.0, arm_r=2.0)
        draw_bob(c, p)
        heart(c, 800, 1010, 1.3 * s2, PINK)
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
IMPACTS += [(0.9, 0.5), (FA(1, 0.72), 0.3), (FA(2, 0.62), 0.4), (ST[3] + 0.1, 0.3), (FA(5, 0.72), 0.3), (FA(8, 0.6), 0.4),
            (FA(9, 0.63), 0.3), (FA(14, 0.56), 0.4), (FA(16, 0.29), 0.5)]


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
        os.makedirs("stills27", exist_ok=True)
        for ts in sys.argv[2:]:
            render_png(float(ts), f"stills27/f_{float(ts):05.2f}.png")
    elif sys.argv[1] == "st":
        print(ST, DUR)
    else:
        render_range(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
