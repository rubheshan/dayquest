"""Everything around the pictures: skies, hills, suns, buttons, marks, lines.

Colours come in two kinds. Places are drawn in full colour, one per light.
Marks that must follow the text colour are drawn in black and used by the CSS
as a stencil (mask-image).
"""
import math

import numpy as np
from scipy.ndimage import gaussian_filter

from crayon import Crayon, box, mix, oval, smoothstep
from pictures import (BLUE, CORAL, CREAM, CRUST, DEEP, FERN, GREEN, GRAPE, HONEY, INK, LILAC, MINT, ORANGE, PINK, ROSE,
                      RUST, SEA, SHINE, SLATE, STEEL, SUN, TOAST, TOMATO, WHITE, star_points)

BLACK = "#000000"

# far hill, its shadow, near ground, its shadow, edge line
LAND = {
    "dawn": ("#ffc9b3", "#fbab93", "#ffa08c", "#f28672", "#b4574a"),
    "morning": ("#bfead6", "#97d8c0", "#86d3b3", "#62bd9a", "#3f8a70"),
    "noon": ("#cbe89a", "#abd876", "#98d376", "#78bf58", "#4d8c3a"),
    "afternoon": ("#ffdb8c", "#fbc364", "#fbba5e", "#f0a040", "#a8651f"),
    "dusk": ("#d3c3f6", "#bba6ec", "#b8a1ec", "#a088dd", "#6b51ad"),
    "night": ("#5768a8", "#4a5a99", "#3f4d8b", "#354179", "#1f2750"),
}


# Seamless textures ----------------------------------------------------------
def _wrapped_noise(rng, n, size):
    x = gaussian_filter(rng.normal(size=(n, n)), size, mode="wrap")
    return x / x.std()


def _even(x):
    order = np.argsort(np.argsort(x.ravel()))
    return (order / x.size).reshape(x.shape)


def _stencil(alpha):
    a = (np.clip(alpha, 0, 1) * 255 + 0.5).astype(np.uint8)
    return np.dstack([np.zeros_like(a)] * 3 + [a])


def scribble(n=720):
    """Wax strokes that repeat without a seam. Colours in skies and blocks."""
    rng = np.random.default_rng(4)
    tooth = _even(0.7 * _wrapped_noise(rng, n, 0.8) + 0.45 * _wrapped_noise(rng, n, 1.7))
    y, x = np.mgrid[0:n, 0:n]
    slow = _wrapped_noise(rng, n, 46) * 7
    strokes = 60
    k = ((x + 2 * y + slow * 2) % n) / n * strokes
    i, f = np.floor(k).astype(int) % strokes, k % 1 - 0.5
    press = rng.uniform(0.35, 1, strokes)[i]
    wide = rng.uniform(0.34, 0.56, strokes)[i]
    body = 1 - smoothstep(wide * 0.6, wide * 1.2, np.abs(f + rng.uniform(-0.1, 0.1, strokes)[i]))
    pressure = 0.16 + 0.66 * body * press + 0.1 * _wrapped_noise(rng, n, 30) * 0.5
    return _stencil(smoothstep(1 - pressure - 0.16, 1 - pressure + 0.16, tooth))


def grain(n=420):
    """Almost solid, with the small gaps wax leaves. Makes lettering look drawn."""
    rng = np.random.default_rng(9)
    tooth = _even(0.7 * _wrapped_noise(rng, n, 0.75) + 0.5 * _wrapped_noise(rng, n, 1.5))
    pressure = 0.93 + 0.04 * _wrapped_noise(rng, n, 16)
    return _stencil(0.3 + 0.7 * smoothstep(1 - pressure - 0.1, 1 - pressure + 0.1, tooth))


def paper(n=420):
    """The page itself: warm, with a faint tooth."""
    rng = np.random.default_rng(2)
    t = 0.6 * _wrapped_noise(rng, n, 0.9) + 0.5 * _wrapped_noise(rng, n, 2.4) + 0.5 * _wrapped_noise(rng, n, 18)
    v = np.clip(t, -2.5, 2.5)[..., None] * np.array([1.3, 1.5, 2.0])
    return np.clip(np.array([255, 250, 239]) - 2 + v, 0, 255).astype(np.uint8)


# Small things that live on the hills -----------------------------------------
def at(c, x, y, size):
    """Draw the next thing with its foot at (x, y)."""
    c.view = (size, x, y)


def tree(c, x, y, size, leaf=GREEN, shade=FERN):
    at(c, x, y, size)
    c.shape([(-3, 2), (-3, 2), (-2, -12), (3, -12), (4, 2), (4, 2)], TOAST, width=2)
    c.shape([(-14, -16), (-16, -27), (-9, -38), (1, -42), (11, -38), (17, -27), (14, -15), (0, -11)], leaf, shade)


def pine(c, x, y, size, leaf=SEA, shade="#3b8f78"):
    at(c, x, y, size)
    c.shape([(-3, 2), (-3, 2), (-2, -10), (3, -10), (3, 2), (3, 2)], TOAST, width=2)
    c.shape([(0, -46), (0, -46), (9, -28), (15, -11), (15, -11), (0, -8), (-14, -11), (-14, -11), (-8, -28)], leaf, shade)


def house(c, x, y, size, wall=CREAM, roof=CORAL, shade=TOMATO, glass="#a5dcf4", smoke=False):
    at(c, x, y, size)
    if smoke:
        for dx, dy, r in ((11, -47, 3), (15, -55, 4.2), (12, -65, 5.4)):
            c.fill(oval(dx, dy, r), WHITE, press=0.3)
    c.shape(box(8, -42, 7, 14, 1), CRUST, width=2)
    c.shape([(-17, 2), (-17, 2), (-16, -22), (-16, -22), (16, -22), (16, -22), (17, 2), (17, 2)], wall)
    c.shape([(-23, -20), (-23, -20), (-10, -32), (0, -42), (0, -42), (11, -32), (23, -20), (23, -20), (0, -18)], roof, shade)
    c.shape([(-4, 2), (-4, 2), (-4, -9), (0, -13), (5, -9), (5, 2), (5, 2)], TOAST, width=1.8)
    for wx in (-13, 8):
        c.shape(box(wx, -15, 7, 7, 1), glass, width=1.7)


def flower(c, x, y, size, petal=WHITE, middle=SUN):
    at(c, x, y, size)
    c.line([(0, 0), (0.6, -7), (0, -12)], FERN, 2, 0.95)
    c.line([(0, -3), (4, -6)], FERN, 2, 0.9)
    for k in range(5):
        t = k / 5 * math.tau - 1.57
        c.dot(4.1 * math.cos(t), -16 + 4.1 * math.sin(t), 3, petal)
    c.dot(0, -16, 2.5, middle)


def tulip(c, x, y, size, color=ROSE):
    at(c, x, y, size)
    c.line([(0, 0), (0.5, -7), (0, -12)], FERN, 2, 0.95)
    c.line([(0, -1), (-4, -8)], FERN, 2.4, 0.9)
    c.fill([(-5, -13), (-6, -22), (-6, -22), (-2, -18), (0, -23), (0, -23), (2, -18), (6, -22), (6, -22), (5, -13), (0, -10)], color)


def grass(c, x, y, size, color):
    at(c, x, y, size)
    for dx, lean, tall in ((-4, -3, 7), (0, 0.5, 10), (4, 3, 7)):
        c.line([(dx * 0.5, 0), (dx * 0.8, -tall * 0.6), (dx * 0.5 + lean, -tall)], color, 2.2, 0.9, passes=1)


def mushroom(c, x, y, size):
    at(c, x, y, size)
    c.shape(box(-4, -9, 8, 11, 3), WHITE, width=1.9)
    c.shape([(-12, -8), (-9, -17), (0, -21), (9, -17), (12, -8), (0, -6)], CORAL, TOMATO, width=2)
    for dx, dy in ((-5, -13), (3, -16), (6, -10)):
        c.dot(dx, dy, 1.6, WHITE)


def bush(c, x, y, size, leaf, shade):
    at(c, x, y, size)
    c.shape([(-17, 2), (-20, -6), (-13, -13), (-6, -12), (1, -18), (9, -12), (16, -12), (20, -4), (17, 2), (0, 3)], leaf, shade)


def butterfly(c, x, y, size, color=PINK):
    at(c, x, y, size)
    for s in (-1, 1):
        c.shape([(0, 0), (6 * s, -9), (13 * s, -8), (11 * s, 0), (0, 0)], color, width=1.7)
        c.shape([(0, 0), (8 * s, 2), (9 * s, 8), (3 * s, 8)], ORANGE, width=1.7)
    c.line([(0, -5), (0, 6)], INK, 2.6, 0.95)


def fence(c, x, y, size, posts=5):
    at(c, x, y, size)
    for dy in (-6, -12):
        c.line([(-3, dy), (posts * 4.5, dy + 0.6), (posts * 9, dy)], WHITE, 3, 0.95)
    for k in range(posts + 1):
        c.shape([(k * 9 - 2, 1), (k * 9 - 2, 1), (k * 9 - 2, -14), (k * 9, -18), (k * 9 + 2, -14), (k * 9 + 2, 1), (k * 9 + 2, 1)],
                WHITE, width=1.6)


def lamp(c, x, y, size):
    at(c, x, y, size)
    c.line([(0, 1), (0, -16), (0, -30)], INK, 3.4, 0.95)
    c.fill(oval(0, -35, 11), "#ffe9a0", press=0.15, under=0.35)
    c.shape(oval(0, -35, 5.5, 6), SUN, width=1.9)


def kite(c, x, y, size):
    at(c, x, y, size)
    c.line([(0, 14), (-6, 24), (3, 32), (-4, 42)], INK, 1.7, 0.7)
    c.shape([(0, -17), (0, -17), (12, -2), (12, -2), (0, 15), (0, 15), (-12, -2), (-12, -2)], BLUE, DEEP)
    c.line([(0, -16), (0, 14)], CREAM, 2.2, 0.9)
    c.line([(-11, -2), (11, -2)], CREAM, 2.2, 0.9)
    for dx, dy in ((-6, 24), (3, 32)):
        c.dot(dx, dy, 2.6, CORAL)


# Places ----------------------------------------------------------------------
FAR = [(-20, 40), (0, 38), (70, 31), (150, 27), (230, 26), (310, 30), (380, 19), (450, 9), (470, 8)]
NEAR = [(-20, 58), (0, 55), (70, 46), (150, 51), (230, 54), (310, 41), (380, 33), (450, 37), (470, 39)]


def height(line, x):
    xs, ys = zip(*line)
    return float(np.interp(x, xs, ys))


def foot(x):
    """Where something standing on the far hill touches it."""
    return height(FAR, x) + 2


def town(light):
    """Who lives on the far hill. A separate drawing, so it can be left out
    where the activity needs the room. Same coordinates as land()."""
    c = Crayon(f"town-{light}", 100, 74, 4, (200, -32))
    f = foot
    if light == "dawn":
        house(c, 236, f(236), 0.79, smoke=True)
        bush(c, 260, f(260) + 1, 0.70, GREEN, FERN)
        tree(c, 213, f(213), 0.64)
    elif light == "morning":
        for x, s in ((216, 0.64), (230, 0.8), (274, 0.64)):
            pine(c, x, f(x), s)
        house(c, 250, f(250), 0.72, WHITE, BLUE, DEEP)
    elif light == "noon":
        tree(c, 240, f(240), 0.87)
        fence(c, 252, f(258), 0.64, 5)
    elif light == "afternoon":
        kite(c, 216, 2, 0.8)
        tree(c, 240, f(240), 0.79, ORANGE, RUST)
        bush(c, 264, f(264) + 1, 0.77, SUN, HONEY)
    elif light == "dusk":
        house(c, 234, f(234), 0.77, CREAM, GRAPE, "#7c5fbf", SUN)
        lamp(c, 258, f(258), 0.70)
        pine(c, 214, f(214), 0.64, "#8f7cd6", GRAPE)
    else:
        house(c, 228, f(228), 0.72, "#cfd6f0", "#8a78c9", "#6b5aad", SUN)
        house(c, 258, f(258), 0.64, "#cfd6f0", "#d9788a", "#b9596d", SUN)
        pine(c, 210, f(210), 0.64, "#3f6f86", "#2f5a72")
    return c.image()


def land(light):
    """Two hills. The left stays clear for Start."""
    c = Crayon(f"land-{light}", 450, 138, 4, (0, -30))  # Headroom for trees and kites.
    far, far_shade, near, near_shade, edge = LAND[light]
    f = foot
    n = lambda x: height(NEAR, x)
    hill = lambda line: line[:1] + line + [(470, 130), (470, 130), (-20, 130), (-20, 130)]

    m = c.fill(hill(FAR), far, angle=-14, gap=4.4)
    c.shade(m, far_shade, (0.15, 1), 0.36, 0.45, angle=-22)
    c.line(FAR, edge, 2, 0.6)
    tall = {"dawn": (tree, GREEN, FERN), "morning": (pine, SEA, "#3b8f78"), "noon": (tree, GREEN, FERN), "afternoon": (tree, ORANGE, RUST),
            "dusk": (pine, "#8f7cd6", GRAPE), "night": (pine, "#3f6f86", "#2f5a72")}[light]
    tall[0](c, 440, f(440), 0.8, *tall[1:])
    c.view = (1, 0, 0)

    m = c.fill(hill(NEAR), near, angle=-16, gap=4.4)
    c.shade(m, near_shade, (0.1, 1), 0.5, 0.4, angle=-26)
    c.line(NEAR, edge, 2.2, 0.72)
    blades = mix(edge, near, 0.25)
    for x in (22, 118, 164, 196, 247, 286, 333, 398, 441):
        grass(c, x, n(x) + 2, 0.62, blades)
    for x, y in ((232, 78), (300, 88), (366, 74), (418, 90), (206, 92)):
        grass(c, x, y, 0.62, blades)
    if light == "dawn":
        for x, y, color in ((178, 60, ROSE), (236, 70, WHITE), (252, 64, ROSE), (438, 58, ROSE), (424, 66, WHITE)):
            tulip(c, x, y, 0.62, color)
    elif light == "morning":
        for x, y, color in ((182, 62, WHITE), (240, 72, PINK), (256, 64, WHITE), (436, 58, PINK)):
            flower(c, x, y, 0.62, color)
    elif light == "noon":
        for x, y, color in ((176, 61, WHITE), (228, 70, WHITE), (248, 63, PINK), (268, 76, WHITE), (436, 56, WHITE), (420, 68, PINK)):
            flower(c, x, y, 0.66, color)
        butterfly(c, 262, 40, 0.5)
    elif light == "afternoon":
        for x, y in ((180, 62), (248, 68), (434, 60)):
            flower(c, x, y, 0.72, SUN, CRUST)
        mushroom(c, 230, 74, 0.6)
    elif light == "dusk":
        for x, y, color in ((178, 61, CREAM), (236, 72, PINK), (254, 65, CREAM), (436, 58, PINK)):
            tulip(c, x, y, 0.62, color)
        mushroom(c, 246, 82, 0.55)
    else:
        for x, y in ((182, 62), (244, 70), (436, 58)):
            flower(c, x, y, 0.6, "#dfe5ff", SUN)
        mushroom(c, 228, 78, 0.6)
    c.view = (1, 0, 0)
    return c.image()


def hill(light):
    """The same hills, small, for one stop on the strip. Both ends are level."""
    c = Crayon(f"hill-{light}", 110, 66, 4, (0, -6))
    far, far_shade, near, near_shade, edge = LAND[light]
    ground = lambda line: line[:1] + line + [(120, 80), (120, 80), (-10, 80), (-10, 80)]
    a = [(-10, 12), (0, 11), (30, 4), (72, 14), (110, 11), (120, 10)]
    b = [(-10, 27), (0, 26), (34, 21), (74, 27), (110, 26), (120, 26)]
    m = c.fill(ground(a), far, angle=-18)
    c.line(a, edge, 1.8, 0.55)
    m = c.fill(ground(b), near, angle=-20)
    c.shade(m, near_shade, (0.1, 1), 0.6, 0.35)
    c.line(b, edge, 2, 0.7)
    for x in (10, 98):
        grass(c, x, height(b, x) + 2, 0.62, mix(edge, near, 0.25))
    c.view = (1, 0, 0)
    return c.image()


SUNS = {
    "dawn": ("#ffd9a0", "#ffb27a", "#ffad7a", "smile"),
    "morning": ("#ffe07a", "#ffc24a", "#ffc14f", "smile"),
    "noon": ("#ffd84f", "#ffb636", "#ffb63c", "smile"),
    "afternoon": ("#fff3b8", "#ffd45e", "#ffc244", "smile"),
    "dusk": ("#ffb27a", "#ff935f", "#ff9f6e", "sleep"),
}


def sun(light):
    c = Crayon(f"sun-{light}", 190, 190, 4, (-35, -35))
    if light == "night":
        m = c.fill(oval(60, 60, 60), "#fff0b8", angle=-50)
        c.shade(m, "#f4d98a", (1, 0.7), 0.6)
        for x, y, r in ((92, 30, 8), (26, 88, 6), (84, 98, 9), (22, 40, 5)):
            c.fill(oval(x, y, r), "#f1d27c", press=0.3)
        c.line(oval(60, 60, 60), "#d9ae52", 2.8, closed=True)
        c.face(60, 56, 1.9, mood="sleep")
        return c.image()
    color, shade, ray, mood = SUNS[light]
    for k in range(14):
        t = k / 14 * math.tau + 0.1
        far = 85 if k % 2 else 78
        p = lambda r: (60 + r * math.cos(t), 60 + r * math.sin(t))
        c.line([p(68), p(74), p(far)], ray, 7.5, 0.9)
    m = c.fill(oval(60, 60, 58), color, angle=-48)
    c.shade(m, shade, (1, 0.8), 0.58)
    c.line(oval(60, 60, 58), mix(shade, "#d9731a", 0.45), 2.8, closed=True)
    c.face(60, 56, 1.9, mood=mood)
    return c.image()


def cloud(which):
    c = Crayon(f"cloud-{which}", 130, 70, 4, (-5, -5))
    pts = ([(14, 54), (4, 42), (12, 28), (27, 26), (36, 10), (55, 3), (73, 11), (80, 25), (98, 24), (112, 38), (104, 53), (60, 57)]
           if which == "a" else
           [(16, 48), (6, 38), (16, 27), (32, 28), (44, 15), (62, 14), (74, 26), (92, 25), (106, 36), (98, 48), (58, 51)])
    m = c.fill(pts, WHITE, press=0.42, under=0.9, gap=3.8)
    c.shade(m, "#dfeaf4", (0.3, 1), 0.66, 0.5)
    c.line(pts, "#b9c9da", 2, 0.6, closed=True)
    if which == "a":
        c.face(58, 32, 1.05)
    return c.image()


def stars():
    c = Crayon("stars", 300, 110, 4, (0, 0))
    for x, y, r in ((18, 22, 7), (62, 60, 4.5), (104, 16, 5.5), (150, 44, 7.5), (196, 12, 5), (232, 58, 6), (276, 24, 7.5),
                    (40, 92, 5), (124, 84, 4.5), (268, 92, 5)):
        c.shape(star_points(x, y, r), SUN, ink="#d9a63c", width=1.6)
    for x, y in ((40, 40), (84, 34), (130, 60), (176, 74), (214, 34), (250, 40), (90, 96), (196, 96), (290, 66), (10, 66)):
        c.dot(x, y, 1.5, "#ffeeb5")
    return c.image()


def confetti():
    """Small doodles for finishing. They stay still."""
    c = Crayon("confetti", 300, 160, 4, (0, 0))
    rng = np.random.default_rng(12)
    colors = [CORAL, SUN, GREEN, BLUE, LILAC, PINK, ORANGE]
    spots = [(14, 20), (46, 58), (80, 16), (112, 70), (150, 22), (186, 60), (220, 18), (254, 54), (286, 24), (24, 104), (66, 118),
             (108, 128), (232, 112), (272, 96), (160, 104), (196, 132), (290, 140), (16, 146)]
    for k, (x, y) in enumerate(spots):
        color, kind = colors[k % 7], k % 4
        if kind == 0:
            c.shape(star_points(x, y, 7.5), color, width=1.7)
        elif kind == 1:
            c.shape([(x, y + 7), (x, y + 7), (x - 8, y - 1), (x - 6, y - 7), (x, y - 4), (x, y - 4), (x + 6, y - 7), (x + 8, y - 1)], color,
                    width=1.7)
        elif kind == 2:
            t = rng.uniform(0, 3.1)
            c.line([(x - 7 * math.cos(t), y - 7 * math.sin(t)), (x + 1, y + 1), (x + 7 * math.cos(t), y + 7 * math.sin(t))], color, 4, 0.92)
        else:
            c.shape(oval(x, y, 4), color, width=1.6)
    return c.image()


def rays():
    """Broad wax beams, as a stencil."""
    c = Crayon("rays", 300, 300, 3, (0, 0))
    for k in range(16):
        t = k / 16 * math.tau + 0.09
        a = 0.085
        p = lambda r, w: (150 + r * math.cos(t + w), 150 + r * math.sin(t + w))
        c.fill([p(60, -a), p(60, -a), p(145, -a * 1.1), p(145, a * 1.1), p(60, a), p(60, a)], BLACK, angle=math.degrees(t), under=0.35,
               press=0.42, gap=5)
    return _stencil(c.image()[..., 3] / 255)


# Interface ---------------------------------------------------------------------
def button(color, shade, ink=INK):
    """A coloured-in block. The CSS stretches the middle and keeps the corners."""
    c = Crayon(f"button-{color}", 150, 60, 4, (-3, -3))
    c.shape(box(3, 3, 138, 48, 9), color, shade, ink=ink, width=2.6, toward=(0.15, 1), start=0.68, angle=-32)
    c.line([(12, 11), (15, 8), (26, 7.5)], SHINE, 2.8, 0.85)
    return c.image()


def frame(ink, width=2.4, fill=None, dashed=False):
    c = Crayon(f"frame-{ink}-{width}", 110, 110, 4, (-3, -3))
    edge = box(4, 4, 96, 96, 9)
    if fill:
        c.fill(edge, fill, press=0.3, gap=4)
    if dashed:
        for k in range(9):
            a, b = 10 + k * 10, 15.5 + k * 10
            for p in ([(a, 4), (b, 4.3)], [(a, 100), (b, 99.7)], [(4, a), (4.3, b)], [(100, a), (99.7, b)]):
                c.line(p, ink, width, 0.92)
    else:
        c.line(edge, ink, width, 0.95, closed=True)
    return c.image()


def spot(color, shade, ink=INK):
    c = Crayon(f"spot-{color}", 60, 60, 5, (0, 0))
    c.shape(oval(30, 30, 25), color, shade, ink=ink, width=2.6)
    return c.image()


def icon(name):
    c = Crayon(f"icon-{name}", 32, 32, 8, (0, 0))
    lines = {
        "arrow": [[(5, 16), (15, 15.5), (26, 16)], [(17, 7), (22, 11), (27, 16), (22, 21), (17, 25)]],
        "back": [[(27, 16), (17, 15.5), (6, 16)], [(15, 7), (10, 11), (5, 16), (10, 21), (15, 25)]],
        "check": [[(6, 17), (13, 25), (13, 25), (18, 15), (27, 6)]],
        "speaker": [[(20, 11), (22, 16), (20, 21)], [(24.5, 7), (28, 16), (24.5, 25)]],
    }[name]
    if name == "speaker":
        c.fill([(4, 12), (4, 12), (9, 12), (16, 5), (16, 5), (17, 16), (16, 27), (16, 27), (9, 20), (4, 20), (4, 20)], BLACK, under=1, press=0.9)
    for line in lines:
        c.line(line, BLACK, 4.2 if name != "speaker" else 3, 1.0, wobble=0.2)
    return _stencil(c.image()[..., 3] / 255 * 1.1)


def stroke():
    """One long line: underlines and rules."""
    c = Crayon("stroke", 300, 8, 4, (0, 0))
    c.line([(3, 4), (60, 3.4), (130, 4.5), (210, 3.5), (297, 4.2)], BLACK, 3.8, 0.95, wobble=0.35)
    return _stencil(c.image()[..., 3] / 255 * 1.1)


def panel():
    """A coloured-in rectangle with uneven edges, as a stencil."""
    c = Crayon("panel", 104, 124, 4, (-2, -2))
    c.fill(box(1.5, 1.5, 97, 117, 7), BLACK, under=1.1, press=1.0, rough=0.9)
    a = c.image()[..., 3] / 255
    return _stencil(smoothstep(0.25, 0.7, a))


def logo():
    c = Crayon("logo", 72, 66, 6, (0, 0))
    for k in range(7):
        t = math.pi + (k + 0.5) / 7 * math.pi
        c.line([(36 + 25 * math.cos(t), 40 + 25 * math.sin(t)), (36 + 32.5 * math.cos(t), 40 + 32.5 * math.sin(t))], HONEY, 4.6, 0.95)
    c.shape(oval(36, 40, 20), SUN, HONEY, width=2.5)
    c.face(36, 35, 0.95, gap=7)
    c.shape([(3, 51), (20, 46), (36, 50), (52, 45), (69, 50), (68, 61), (36, 64), (4, 61)], GREEN, FERN, width=2.5)
    return c.image()


WORLD = {
    "scribble": scribble, "grain": grain, "paper": paper, "stars": stars, "confetti": confetti, "rays": rays, "stroke": stroke, "logo": logo, "panel": panel,
    "cloud-a": lambda: cloud("a"), "cloud-b": lambda: cloud("b"),
    "button-sun": lambda: button(SUN, HONEY), "button-paper": lambda: button("#fffdf6", "#efe4d2"), "button-coral": lambda: button(CORAL, TOMATO),
    "frame-ink": lambda: frame(INK), "frame-paper": lambda: frame(INK, 2.4, "#fffefa"), "frame-sun": lambda: frame(HONEY, 5.5),
    "frame-dash": lambda: frame(INK, 2.8, None, True),
    "spot-sun": lambda: spot(SUN, HONEY), "spot-paper": lambda: spot("#fffdf6", "#efe4d2"), "spot-green": lambda: spot(GREEN, FERN),
    "spot-blue": lambda: spot(BLUE, DEEP),
}
for _name in ("arrow", "back", "check", "speaker"):
    WORLD[f"icon-{_name}"] = lambda n=_name: icon(n)
for _light in LAND:
    WORLD[f"land-{_light}"] = lambda n=_light: land(n)
    WORLD[f"town-{_light}"] = lambda n=_light: town(n)
    WORLD[f"hill-{_light}"] = lambda n=_light: hill(n)
    WORLD[f"sun-{_light}"] = lambda n=_light: sun(n)
