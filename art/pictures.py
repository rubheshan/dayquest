"""Every picture in DayQuest. Each function draws one, on a 120 x 120 grid.

House rules, so the set looks like one child drew it:
- Chubby, uneven shapes. Nothing is straight, and nothing is a true circle.
- A cocoa outline, never black.
- Friendly things have a small face, set low and wide. Body parts, food being
  chosen and presents do not, because a face there would confuse the question.
- Things that stand up reach y = 114, so they share a floor.
"""
import math

from crayon import Crayon, box, oval

INK = "#5a3d36"
CORAL, TOMATO = "#ff8674", "#ec5b45"
ORANGE, RUST = "#ffa45c", "#ee7a35"
SUN, HONEY = "#ffd75e", "#ffae35"
GREEN, FERN = "#86cd8b", "#4fa568"
MINT, SEA = "#8fdcc0", "#4fb497"
SKY, BLUE, DEEP = "#a5dcf4", "#7db7f0", "#4d84d6"
LILAC, GRAPE = "#c3adf0", "#9678d6"
PINK, ROSE = "#ffb0c2", "#f5809c"
CREAM, TOAST, CRUST = "#ffecc4", "#e3a462", "#c27c3c"
WHITE, STEEL, SLATE = "#fffdf5", "#c8d6e3", "#94abc0"
SKIN, WARM = "#f7c49a", "#eba977"
HAIR, DARK = "#6b4436", "#43291f"
SHINE = "#fff6e6"

HAND = [(36, 72), (20, 60), (11, 47), (17, 38), (28, 42), (41, 55), (38, 34), (37, 18), (45, 11), (53, 17),
        (55, 41), (57, 12), (65, 5), (73, 12), (72, 41), (78, 20), (86, 14), (93, 21), (88, 47), (96, 36),
        (104, 35), (107, 45), (99, 66), (93, 90), (81, 108), (61, 114), (44, 106)]


def turn(points, degrees, cx=60, cy=60):
    s, c = math.sin(math.radians(degrees)), math.cos(math.radians(degrees))
    return [(cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c) for x, y in points]


# Washing and brushing -------------------------------------------------------
def toothbrush(c):
    bristles = [(24, 12), (24, 12), (38, 8), (54, 12), (54, 12), (55, 28), (53, 46), (53, 46), (38, 48),
                (26, 46), (26, 46), (21, 29)]
    c.fill(bristles, SKY, angle=3)
    for y in (20, 29, 38):
        c.line([(26, y), (38, y + 1.5), (52, y)], "#4aa3d6", 2.2, 0.75)
    c.line(bristles, INK, 2.3, closed=True)
    c.shape([(56, 50), (49, 32), (52, 12), (66, 3), (82, 9), (87, 28), (82, 48), (84, 68), (89, 90), (83, 109),
             (68, 115), (53, 109), (48, 90), (54, 68)], CORAL, TOMATO, toward=(1, 0.3))
    c.face(68.5, 76, 1.0, gap=8)
    c.line([(78, 16), (81, 27), (79, 37)], SHINE, 3, 0.85)


def toothpaste(c):
    c.shape(box(47, 96, 27, 18, 5), CORAL, TOMATO)
    for x in (54, 61, 68):
        c.line([(x, 100), (x, 110)], INK, 1.5, 0.5, passes=1)
    c.shape([(26, 14), (26, 14), (60, 11), (95, 14), (95, 14), (93, 48), (92, 74), (82, 90), (70, 97), (51, 97),
             (39, 90), (29, 74), (28, 48)], WHITE, STEEL)
    c.fill([(27, 24), (44, 32), (62, 24), (80, 31), (95, 23), (94, 44), (78, 51), (60, 44), (43, 51), (27, 43)], MINT)
    c.line([(27, 30), (44, 38), (62, 31), (80, 38), (95, 30)], SEA, 3, 0.8)
    c.line([(26, 14), (28, 48), (29, 74), (39, 90), (51, 97), (70, 97), (82, 90), (92, 74), (93, 48), (95, 14)], INK, 2.4)
    c.shape(box(21, 1, 79, 14, 3), MINT, SEA)
    for x in range(29, 98, 8):
        c.line([(x, 4), (x, 12)], INK, 1.5, 0.55, passes=1)
    c.face(60.5, 68, 1.3)


def cup(c):
    glass = [(22, 26), (22, 26), (60, 23), (98, 26), (98, 26), (93, 70), (86, 110), (86, 110), (60, 114), (34, 110),
             (34, 110), (27, 70)]
    c.fill(glass, "#e2f5fc")
    water = c.fill([(26, 52), (38, 47), (50, 53), (62, 48), (76, 53), (95, 48), (95, 48), (91, 80), (85, 109), (85, 109),
                    (60, 112), (35, 109), (35, 109), (29, 80)], BLUE)
    c.shade(water, DEEP, (1, 0.6), 0.68)
    c.line([(26, 52), (38, 47), (50, 53), (62, 48), (76, 53), (94, 49)], SHINE, 3, 0.85)
    c.line(glass, INK, 2.5, closed=True)
    c.face(60, 78, 1.25)
    c.line([(36, 34), (37, 42)], SHINE, 3.4, 0.9)


def tap(c):
    c.shape(box(43, 18, 14, 24, 4), SLATE)
    c.shape([(20, 40), (20, 40), (50, 36), (80, 39), (99, 56), (101, 82), (101, 82), (75, 83), (75, 83), (73, 70),
             (62, 65), (20, 67), (20, 67)], STEEL, SLATE, toward=(0.2, 1))
    c.shape(box(4, 28, 19, 52, 7), BLUE, DEEP)
    c.shape(box(24, 5, 52, 16, 8), CORAL, TOMATO)
    c.face(50, 49, 0.95)
    c.shape([(88, 90), (88, 90), (97, 104), (96, 114), (88, 118), (79, 114), (78, 104)], BLUE, width=2)
    c.line([(84, 107), (84, 111)], SHINE, 2.2, 0.8)


def soap(c):
    c.shape(box(56, 18, 11, 20, 3), SLATE)
    c.shape([(28, 9), (44, 4), (72, 4), (84, 11), (82, 21), (68, 23), (48, 21), (45, 31), (34, 31), (31, 20)], BLUE, DEEP)
    c.shape(box(48, 34, 27, 15, 4), ORANGE, RUST)
    c.shape([(30, 57), (40, 47), (61, 45), (84, 47), (93, 57), (96, 88), (90, 110), (61, 114), (31, 110), (25, 88)],
            SUN, HONEY)
    c.face(61, 76, 1.4)
    c.line([(35, 62), (33, 76)], SHINE, 3.4, 0.85)
    for x, y, r in ((106, 38, 9.5), (116, 60, 5.5), (13, 48, 6.5)):
        c.fill(oval(x, y, r), "#dff4fb")
        c.line(oval(x, y, r), "#6fb7dc", 2, closed=True)
        c.line([(x - r * 0.4, y - r * 0.3), (x - r * 0.1, y - r * 0.5)], WHITE, 1.8, 0.9)


def towel(c):
    c.rod([(4, 13), (60, 11), (116, 13)], TOAST, 6)
    cloth = [(20, 10), (20, 10), (60, 14), (100, 10), (100, 10), (102, 58), (98, 108), (98, 108), (60, 111), (22, 108),
             (22, 108), (18, 58)]
    c.shape(cloth, PINK, ROSE)
    for y in (80, 93):
        c.line([(22, y), (60, y + 3), (98, y)], WHITE, 5, 0.95)
    c.face(60, 46, 1.35, blush_color="#f2607f")
    for x in range(26, 98, 9):
        c.line([(x, 110), (x - 0.5, 116)], INK, 1.8, 0.8, passes=1)


# Going out ------------------------------------------------------------------
def water_bottle(c):
    c.shape(box(43, 0, 34, 21, 7), CORAL, TOMATO)
    c.shape([(47, 21), (47, 21), (60, 19), (73, 21), (73, 21), (81, 34), (91, 47), (94, 80), (89, 110), (60, 114),
             (31, 110), (26, 80), (29, 47), (39, 34)], SKY, BLUE)
    c.fill([(28, 58), (60, 61), (92, 58), (94, 76), (92, 95), (60, 98), (28, 95), (26, 76)], SUN)
    c.line([(28, 58), (60, 61), (92, 58)], INK, 2)
    c.line([(28, 95), (60, 98), (92, 95)], INK, 2)
    c.face(60, 74, 1.3)
    c.line([(38, 44), (35, 52)], SHINE, 3.4, 0.9)


def pencil_case(c):
    c.shape([(70, 46), (74, 14), (74, 14), (81, 10), (89, 15), (89, 15), (88, 46)], SUN, HONEY)
    c.fill([(74, 19), (74, 10), (82, 5), (90, 11), (89, 20)], PINK)
    c.line([(74, 19), (74, 10), (82, 5), (90, 11), (89, 20)], INK, 2.1, closed=True)
    c.shape([(10, 52), (24, 42), (60, 39), (96, 42), (111, 52), (115, 76), (109, 100), (92, 107), (60, 109),
             (28, 107), (11, 100), (6, 76)], LILAC, GRAPE)
    c.line([(16, 57), (60, 54), (100, 57)], CREAM, 4.5, 0.95)
    for x in range(22, 98, 8):
        c.line([(x, 53.5), (x + 0.4, 58)], INK, 1.5, 0.7, passes=1)
    c.shape(oval(103, 66, 5, 8), SUN, width=1.9)
    c.face(57, 78, 1.5)


def notebook(c):
    c.shape(box(30, 12, 74, 101, 6), WHITE, STEEL)
    c.shape(box(20, 7, 77, 104, 8), BLUE, DEEP)
    c.fill(box(47, 21, 40, 26, 4), WHITE)
    c.line(box(47, 21, 40, 26, 4), INK, 2, closed=True)
    c.line([(54, 31), (66, 30), (79, 31)], SLATE, 2, 0.7)
    c.line([(54, 39), (70, 39)], SLATE, 2, 0.7)
    c.line([(35, 9), (34, 60), (35, 110)], DEEP, 3, 0.8)
    for y in (22, 40, 58, 76, 94):
        c.line([(13, y), (20, y - 4), (28, y), (24, y + 4)], INK, 2.4)
    c.face(66, 72, 1.4)


def bag(c):
    c.rod([(44, 24), (45, 6), (60, -2), (75, 6), (76, 24)], FERN, 6)
    for x in (15, 105):
        c.shape(oval(x, 86, 12, 22), GREEN, FERN)
    c.shape([(21, 62), (25, 34), (41, 18), (60, 14), (79, 18), (95, 34), (99, 62), (102, 96), (94, 111), (60, 114),
             (26, 111), (18, 96)], GREEN, FERN)
    c.face(60, 45, 1.45)
    c.shape([(33, 72), (60, 68), (87, 72), (90, 94), (82, 105), (60, 107), (38, 105), (30, 94)], SUN, HONEY)
    c.line([(32, 81), (60, 85), (88, 81)], INK, 2.1)
    c.dot(60, 90, 3.6, TOMATO)


def shirt(c):
    m = c.fill([(40, 11), (48, 20), (60, 23), (72, 20), (80, 11), (80, 11), (98, 21), (115, 42), (115, 42), (105, 55),
                (94, 61), (94, 61), (90, 53), (92, 80), (93, 110), (93, 110), (60, 114), (27, 110), (27, 110),
                (28, 80), (30, 53), (26, 61), (26, 61), (15, 55), (5, 42), (5, 42), (22, 21)], BLUE)
    c.shade(m, DEEP, (1, 0.4), 0.66)
    for y in (82, 97):
        c.line([(30, y), (60, y + 2.5), (90, y)], SUN, 6.5, 0.98)
    c.line([(40, 11), (48, 20), (60, 23), (72, 20), (80, 11), (80, 11), (98, 21), (115, 42), (115, 42), (105, 55),
            (94, 61), (94, 61), (90, 53), (92, 80), (93, 110), (93, 110), (60, 114), (27, 110), (27, 110), (28, 80),
            (30, 53), (26, 61), (26, 61), (15, 55), (5, 42), (5, 42), (22, 21)], INK, 2.5, closed=True)
    c.line([(40, 13), (48, 23), (60, 27), (72, 23), (80, 13)], WHITE, 4.6, 0.98)
    c.line([(38, 16), (48, 27), (60, 31), (72, 27), (82, 16)], INK, 2)
    c.face(60, 51, 1.4)


def shoe(c):
    c.shape([(9, 50), (20, 43), (36, 46), (49, 36), (49, 36), (62, 50), (80, 60), (100, 67), (113, 80), (113, 98),
             (113, 98), (60, 100), (7, 98), (7, 98), (5, 70)], CORAL, TOMATO)
    c.fill([(92, 64), (105, 69), (114, 81), (113, 98), (91, 98), (86, 80)], CREAM)
    c.line([(92, 64), (86, 80), (91, 98)], INK, 2.1)
    c.line([(92, 64), (105, 69), (114, 81), (113, 98)], INK, 2.3)
    c.shape([(3, 95), (30, 92), (60, 94), (90, 92), (117, 95), (118, 104), (110, 113), (60, 114), (11, 113), (2, 104)],
            WHITE, STEEL)
    c.line([(12, 104), (60, 105), (108, 104)], BLUE, 3, 0.8)
    for x, y in ((53, 53), (63, 60), (74, 66)):
        c.line([(x, y), (x + 11, y - 10)], INK, 6, 0.9, passes=1)
        c.line([(x, y), (x + 11, y - 10)], WHITE, 3.6, 1.0, passes=1)
    c.face(32, 70, 1.15)


def socks(c):
    def sock(x, y, color, shade, cuff, face):
        at = lambda pts: [(x + a, y + b) for a, b in pts]
        c.shape(at([(0, 0), (0, 0), (17, -2), (33, 0), (33, 0), (34, 30), (35, 54), (27, 74), (9, 90), (-11, 98),
                    (-27, 92), (-29, 76), (-16, 63), (-2, 50), (1, 30)]), color, shade)
        c.fill(at([(-3, -4), (16, -7), (36, -4), (36, 13), (17, 15), (-3, 13)]), cuff)
        c.line(at([(-3, -4), (16, -7), (36, -4), (36, 13), (17, 15), (-3, 13)]), INK, 2.2, closed=True)
        for d in (6, 14, 22, 29):
            c.line(at([(d, -1), (d, 10)]), INK, 1.4, 0.55, passes=1)
        if face:
            c.line(at([(-15, 66), (-8, 76), (-8, 92)]), INK, 1.8, 0.7)
            c.face(x + 17, y + 36, 1.0, gap=8)
    sock(76, 12, ORANGE, RUST, CREAM, False)
    sock(38, 15, GREEN, FERN, SUN, True)


def foot(c):
    c.shape([(34, 8), (34, 8), (54, 6), (72, 8), (72, 8), (72, 38), (76, 60), (90, 74), (105, 80), (113, 88), (115, 100),
             (107, 111), (80, 114), (50, 114), (34, 109), (29, 90), (35, 60)], SKIN, WARM)
    for x in (86, 95, 104):
        c.line([(x, 100), (x - 2, 111)], INK, 1.9, 0.8)
    c.line([(107, 90), (112, 92)], WHITE, 3, 0.8)
    c.shape([(30, -2), (52, -5), (76, -2), (77, 17), (53, 20), (29, 17)], BLUE, DEEP)
    c.line([(40, 88), (38, 98)], WARM, 2.6, 0.7)


def hand(c):
    c.shape(HAND, SKIN, WARM)
    c.line([(52, 92), (60, 80), (76, 76)], WARM, 2.8, 0.85)
    c.line([(60, 100), (74, 92)], WARM, 2.6, 0.7)


def gloves(c):
    c.shape(HAND, CORAL, TOMATO)
    c.shape(box(36, 97, 58, 19, 7), CREAM, HONEY)
    for x in (46, 55, 65, 75, 84):
        c.line([(x, 101), (x, 112)], INK, 1.5, 0.55, passes=1)
    c.face(68, 70, 1.15)


def umbrella(c):
    c.rod([(60, 20), (60, 60), (60, 96), (64, 109), (74, 109), (77, 99)], TOAST, 5)
    c.rod([(60, 2), (60, 10)], TOAST, 3)
    c.shape([(3, 64), (3, 64), (11, 36), (33, 14), (60, 6), (87, 14), (109, 36), (117, 64), (117, 64), (104, 56),
             (91, 57), (80, 66), (80, 66), (70, 57), (50, 57), (40, 66), (40, 66), (29, 57), (16, 56)], CORAL, TOMATO)
    c.fill([(60, 7), (48, 26), (40, 65), (40, 65), (50, 57), (70, 57), (80, 65), (80, 65), (72, 26)], SUN)
    c.line([(60, 7), (48, 26), (40, 65)], INK, 2.1)
    c.line([(60, 7), (72, 26), (80, 65)], INK, 2.1)
    c.face(60, 40, 1.05, gap=8)


# Eating -------------------------------------------------------------------
def spoon(c):
    c.rod([(57, 56), (48, 80), (37, 108)], STEEL, 9)
    c.shape(oval(69, 31, 24, 30, 20), STEEL, SLATE)
    c.fill(oval(69, 30, 16, 21, 20), "#edf3f8")
    c.face(69, 29, 0.95, gap=7.5)


def plate(c):
    c.shape(oval(60, 61, 56, 53), BLUE, DEEP)
    for k in range(16):
        t = k / 16 * math.tau
        c.dot(60 + 49 * math.cos(t), 61 + 46.5 * math.sin(t), 2.2, SHINE)
    c.fill(oval(60, 61, 41, 39), WHITE)
    c.line(oval(60, 61, 41, 39), INK, 2.1, closed=True)
    c.line(oval(60, 61, 33, 31), STEEL, 2.4, 0.65, closed=True)
    c.face(60, 57, 1.6)


def rice(c):
    c.shape([(15, 62), (20, 42), (36, 26), (60, 19), (84, 26), (100, 42), (105, 62)], WHITE, STEEL, toward=(0.6, 1))
    for x, y in ((38, 40), (52, 30), (66, 38), (80, 34), (30, 52), (48, 49), (90, 50), (74, 50)):
        c.line([(x, y), (x + 4, y - 2)], SLATE, 2, 0.7, passes=1)
    c.shape(box(42, 102, 37, 12, 4), TOMATO)
    c.shape([(6, 59), (6, 59), (60, 64), (114, 59), (114, 59), (108, 84), (90, 102), (60, 107), (30, 102), (12, 84)],
            CORAL, TOMATO)
    c.line([(9, 66), (60, 71), (111, 66)], CREAM, 3.4, 0.9)
    c.face(60, 84, 1.35)


def bread(c):
    c.shape([(21, 54), (8, 38), (19, 19), (42, 12), (60, 10), (78, 12), (101, 19), (112, 38), (99, 54), (102, 84),
             (97, 110), (60, 114), (23, 110), (18, 84)], TOAST, CRUST)
    c.fill([(32, 51), (21, 38), (31, 27), (60, 21), (89, 27), (99, 38), (88, 51), (91, 80), (86, 101), (60, 104),
            (34, 101), (29, 80)], CREAM)
    c.face(60, 62, 1.5)
    for x, y in ((44, 36), (76, 40), (48, 90), (78, 88)):
        c.dot(x, y, 1.3, TOAST)


def water(c):
    c.shape([(60, 2), (60, 2), (77, 28), (96, 58), (99, 84), (83, 106), (60, 113), (37, 106), (21, 84), (24, 58),
             (43, 28)], SKY, BLUE)
    c.face(60, 74, 1.6)
    c.line([(38, 58), (33, 72), (34, 82)], SHINE, 4.2, 0.92)


# Playing and learning --------------------------------------------------------
def ball(c):
    c.fill(oval(60, 60, 53), WHITE)
    left = c.fill([(60, 8), (30, 20), (12, 44), (12, 76), (30, 100), (60, 113), (44, 88), (38, 60), (44, 32)], CORAL)
    c.shade(left, TOMATO, (-0.3, 1), 0.7)
    right = c.fill([(60, 8), (90, 20), (108, 44), (108, 76), (90, 100), (60, 113), (76, 88), (82, 60), (76, 32)], BLUE)
    c.shade(right, DEEP, (0.5, 1), 0.66)
    c.fill([(60, 9), (76, 32), (82, 60), (76, 88), (60, 112), (44, 88), (38, 60), (44, 32)], SUN)
    c.line([(60, 9), (44, 32), (38, 60), (44, 88), (60, 112)], INK, 2.1)
    c.line([(60, 9), (76, 32), (82, 60), (76, 88), (60, 112)], INK, 2.1)
    c.line(oval(60, 60, 53), INK, 2.5, closed=True)
    c.face(60, 58, 1.2, gap=9)


def bed(c):
    c.shape(box(12, 82, 96, 18, 5), TOAST, CRUST)
    c.shape(box(13, 66, 96, 21, 7), WHITE, STEEL)
    c.shape(box(3, 24, 16, 90, 7), TOAST, CRUST)
    c.shape(box(103, 52, 14, 62, 6), TOAST, CRUST)
    c.shape([(20, 62), (22, 50), (36, 46), (50, 50), (52, 62), (38, 68), (24, 68)], WHITE, STEEL)
    c.shape([(44, 66), (52, 52), (72, 48), (94, 50), (106, 58), (108, 88), (76, 92), (43, 88)], LILAC, GRAPE)
    c.line([(45, 64), (74, 60), (106, 64)], CREAM, 5, 0.95)
    c.face(76, 73, 1.2, mood="sleep")


def rain(c):
    for x, y in ((27, 84), (50, 94), (73, 84), (96, 94)):
        c.shape([(x, y - 6), (x, y - 6), (x + 6.5, y + 5), (x + 5, y + 13), (x, y + 15), (x - 6, y + 13), (x - 6.5, y + 5)],
                BLUE, width=2)
    c.shape([(19, 71), (5, 56), (14, 38), (32, 36), (41, 16), (62, 8), (82, 16), (89, 32), (107, 36), (116, 55),
             (102, 71), (60, 74)], "#dbe8f3", "#a9c0d8", toward=(0.4, 1))
    c.face(60, 46, 1.5)


def pencil(c):
    spin = lambda pts: turn(pts, 38)
    c.shape(spin([(45, 24), (45, 24), (60, 26), (75, 24), (75, 24), (76, 56), (75, 88), (75, 88), (60, 91), (45, 88),
                  (45, 88), (44, 56)]), SUN, HONEY, angle=-52)
    c.fill(spin([(45, 88), (45, 88), (52, 85), (60, 90), (68, 85), (75, 88), (75, 88), (60, 118), (60, 118)]), CREAM)
    c.fill(spin([(54, 106), (66, 106), (60, 118), (60, 118)]), INK)
    c.line(spin([(45, 88), (45, 88), (52, 85), (60, 90), (68, 85), (75, 88), (75, 88), (60, 118), (60, 118)]), INK, 2.3,
           closed=True)
    c.shape(spin(box(44, 12, 32, 14, 3)), STEEL, SLATE)
    c.shape(spin([(45, 12), (45, 1), (60, -5), (75, 1), (75, 12)]), PINK, ROSE)
    c.face(62, 56, 1.05, gap=7)


def books(c):
    def book(x, y, w, h, color, shade):
        c.shape(box(x, y, w, h, 6), color, shade)
        c.fill([(x + 26, y + 6), (x + w - 2, y + 6), (x + w - 5, y + h / 2), (x + w - 2, y + h - 6), (x + 26, y + h - 6),
                (x + 22, y + h / 2)], WHITE)
        for k in (0.36, 0.52, 0.68):
            c.line([(x + 30, y + h * k), (x + w - 8, y + h * k)], STEEL, 1.6, 0.8, passes=1)
        c.line(box(x, y, w, h, 6), INK, 2.4, closed=True)
    book(8, 83, 102, 31, CORAL, TOMATO)
    book(17, 53, 97, 30, BLUE, DEEP)
    c.shape(box(10, 22, 88, 31, 6), SUN, HONEY)
    c.face(54, 34, 1.15)


def key(c):
    c.shape([(52, 50), (52, 50), (69, 50), (69, 50), (69, 76), (69, 76), (84, 76), (84, 76), (84, 88), (84, 88), (69, 88),
             (69, 88), (69, 98), (69, 98), (81, 98), (81, 98), (81, 109), (81, 109), (67, 111), (54, 109), (54, 109),
             (53, 80)], SUN, HONEY)
    c.shape(oval(60, 30, 29, 28), SUN, HONEY)
    c.fill(oval(60, 29, 11.5), WHITE)
    c.line(oval(60, 29, 11.5), INK, 2.2, closed=True)
    c.line([(40, 24), (45, 15)], SHINE, 3.4, 0.9)


def present(c):
    c.shape(box(15, 48, 90, 66, 6), PINK, ROSE)
    for x, y in ((29, 66), (38, 86), (27, 101), (84, 66), (93, 84), (82, 101)):
        c.dot(x, y, 3, WHITE)
    c.fill(box(50, 48, 20, 65, 2), SUN)
    c.line([(50, 54), (50, 112)], INK, 2)
    c.line([(70, 54), (70, 112)], INK, 2)
    c.shape(box(7, 33, 106, 21, 6), ROSE, "#de5f80")
    c.shape(box(48, 32, 24, 22, 3), SUN, HONEY)
    c.shape([(57, 32), (42, 34), (24, 25), (25, 8), (40, 3), (54, 16)], SUN, HONEY)
    c.shape([(63, 32), (78, 34), (96, 25), (95, 8), (80, 3), (66, 16)], SUN, HONEY)
    c.shape(oval(60, 27, 8.5, 8), ORANGE, width=2.1)


def star_points(cx, cy, r, inner=0.56):
    pts = []
    for k in range(10):
        t = -math.pi / 2 + k * math.pi / 5
        d = r if k % 2 == 0 else r * inner
        pts.append((cx + d * math.cos(t), cy + d * math.sin(t)))
    return pts


def star(c):
    c.shape(star_points(60, 63, 58), SUN, HONEY)
    c.face(60, 60, 1.5)
    c.line([(52, 24), (47, 34)], SHINE, 3.4, 0.9)


# People. One child, so only the feeling changes. ---------------------------
def head(c, tuft=True):
    for x in (12, 90):
        c.shape(oval(x, 57, 8.5), WARM, width=2.1)
    c.shape([(13, 52), (20, 28), (51, 13), (82, 28), (90, 52), (84, 77), (51, 88), (18, 77)], SKIN, WARM,
            toward=(1, 1), start=0.76)
    c.shape([(11, 55), (8, 30), (27, 7), (54, 2), (81, 9), (95, 32), (92, 55), (83, 40), (70, 31), (60, 38), (48, 30),
             (36, 40), (23, 38)], HAIR, DARK, ink="#38211a", angle=-70, toward=(1, -0.3), start=0.58)
    if tuft:
        c.line([(52, 4), (55, -4), (62, -4)], DARK, 2.8)


def eyes(c, y=57):
    c.dot(35, y, 2.9, INK, 3.7)
    c.dot(68, y, 2.9, INK, 3.7)
    c.dot(36, y - 1.3, 0.9, WHITE)
    c.dot(69, y - 1.3, 0.9, WHITE)


def cheeks(c, r=6):
    c.blush(24, 68, r)
    c.blush(79, 68, r)


def laugh(c, x=51.5, y=66):
    mouth = [(x - 10, y), (x - 10, y), (x, y + 2), (x + 10, y), (x + 10, y), (x + 6, y + 10), (x, y + 13.5), (x - 6, y + 10)]
    c.fill(mouth, "#d9534a")
    c.fill(oval(x, y + 10, 4, 2.6), ROSE)
    c.line(mouth, INK, 2, closed=True)


def brows(c, inner, outer):
    c.line([(28, outer), (41, inner)], HAIR, 3)
    c.line([(62, inner), (75, outer)], HAIR, 3)


FACE_VIEW = (1.12, 2.5, 10)


def happy(c):
    c.view = FACE_VIEW
    head(c)
    eyes(c)
    cheeks(c, 7)
    laugh(c)


def sad(c):
    c.view = FACE_VIEW
    head(c)
    eyes(c, 59)
    brows(c, 46, 50)
    c.line([(43, 76), (51.5, 71), (60, 76)], INK, 2.6)
    c.shape([(77, 63), (77, 63), (83, 73), (81, 80), (77, 82), (72, 80), (71, 73)], SKY, ink="#4aa3d6", width=1.9)


def shout(c):
    c.view = (0.98, 10, 15)
    head(c)
    eyes(c, 58)
    brows(c, 51, 45)
    c.blush(24, 68, 7, "#ff6a5a")
    c.blush(79, 68, 7, "#ff6a5a")
    mouth = oval(51.5, 74, 10, 8)
    c.fill(mouth, "#c5423b")
    c.line(mouth, INK, 2.2, closed=True)
    c.fill([(44, 69), (51, 70.5), (59, 69), (57, 72.5), (46, 72.5)], WHITE)
    for line in ([(-3, 26), (-9, 21)], [(-6, 40), (-13, 39)], [(105, 26), (111, 21)], [(108, 40), (115, 39)]):
        c.line(line, TOMATO, 4, 0.9)


def sleep(c):
    c.view = FACE_VIEW
    head(c, tuft=False)
    for x in (35, 68):
        c.line([(x - 6, 57), (x, 61), (x + 6, 57)], INK, 2.7)
    cheeks(c, 7)
    c.shape(oval(51.5, 72, 3.6, 3), "#d9534a", width=1.7)
    c.view = (1, 0, 0)
    c.line([(98, 14), (98, 14), (112, 12), (112, 12), (100, 27), (100, 27), (115, 25)], DEEP, 3.8, 0.92)
    c.line([(114, -3), (114, -3), (123, -4), (123, -4), (116, 6), (116, 6), (125, 5)], DEEP, 3, 0.85)


def hurt(c):
    c.view = FACE_VIEW
    head(c)
    eyes(c, 59)
    brows(c, 46, 50)
    c.line([(42, 76), (47, 72), (52, 76), (57, 72), (61, 75)], INK, 2.5)
    c.shape(turn(box(66, 62, 27, 12, 5), -28, 79, 68), CREAM, width=2)
    c.fill(turn(box(74, 62.5, 10, 11, 2), -28, 79, 68), ORANGE)
    c.shape([(27, 64), (27, 64), (32, 72), (30, 78), (26, 79), (22, 77), (22, 72)], SKY, ink="#4aa3d6", width=1.8)


def smile(c):
    """Brushing teeth."""
    c.view = FACE_VIEW
    head(c)
    eyes(c, 54)
    c.blush(23, 64, 6)
    c.blush(81, 64, 6)
    mouth = [(35, 65), (35, 65), (51, 68), (68, 65), (68, 65), (63, 77), (51, 81), (40, 77)]
    c.fill(mouth, "#d9534a")
    c.fill([(36, 65.5), (51, 68.5), (67, 65.5), (64, 73), (51, 75.5), (39, 73)], WHITE)
    c.line(mouth, INK, 2.1, closed=True)
    c.rod([(56, 71), (78, 76), (99, 82)], BLUE, 6)
    c.fill([(46, 66), (57, 68), (56, 75), (45, 73)], SKY)
    c.line([(46, 66), (57, 68), (56, 75), (45, 73)], INK, 1.7, closed=True)
    for x, y, r in ((38, 79, 5.5), (47, 84, 6.5), (57, 82, 5), (31, 74, 3.5)):
        c.fill(oval(x, y, r), WHITE)
        c.line(oval(x, y, r), "#8cc6e2", 1.7, closed=True)


def wave(c):
    arm = [(78, 93), (86, 75), (91, 57), (101, 50), (111, 56), (108, 71), (99, 91), (91, 106)]
    c.shape(arm, ORANGE, RUST)
    c.shape([(92, 49), (86, 39), (90, 33), (96, 39), (96, 27), (102, 25), (105, 36), (109, 28), (115, 31), (112, 42),
             (118, 42), (118, 49), (110, 57), (99, 58)], SKIN, width=2.2)
    c.shape([(10, 128), (15, 102), (29, 87), (52, 83), (75, 88), (90, 102), (96, 128)], ORANGE, RUST)
    for y in (100, 113):
        c.line([(20, y + 2), (52, y - 2), (87, y + 2)], CREAM, 4.2, 0.95)
    head(c)
    eyes(c)
    cheeks(c)
    laugh(c)


def walk(c):
    c.line([(52, 84), (43, 98), (38, 108)], INK, 15, 1.0, passes=1)
    c.line([(52, 84), (43, 98), (38, 108)], DEEP, 11, 1.0, passes=2)
    c.line([(64, 84), (73, 97), (80, 106)], INK, 15, 1.0, passes=1)
    c.line([(64, 84), (73, 97), (80, 106)], DEEP, 11, 1.0, passes=2)
    c.shape(oval(41, 111, 11, 5.5, -6), CORAL, width=2.1)
    c.shape(oval(86, 109, 11, 5.5, -10), CORAL, width=2.1)
    c.shape([(20, 64), (24, 54), (40, 52), (44, 66), (44, 84), (28, 87), (18, 80)], GREEN, FERN)
    c.shape([(40, 60), (48, 54), (62, 54), (73, 62), (76, 80), (72, 90), (56, 92), (42, 89), (38, 76)], SUN, HONEY)
    c.line([(47, 56), (45, 70), (47, 84)], FERN, 4, 0.9)
    c.rod([(66, 66), (78, 74), (90, 70)], SUN, 7)
    c.shape(oval(93, 69, 5), SKIN, width=1.9)
    c.view = (0.62, 28, -2)
    head(c)
    eyes(c)
    cheeks(c)
    c.line([(43, 70), (51.5, 76), (60, 70)], INK, 3)


def medal(c, color, shade):
    c.shape([(38, 74), (38, 74), (28, 116), (28, 116), (43, 108), (52, 117), (52, 117), (60, 80)], shade, width=2.3)
    c.shape([(82, 74), (82, 74), (92, 116), (92, 116), (77, 108), (68, 117), (68, 117), (60, 80)], shade, width=2.3)
    ring = []
    for k in range(28):
        t = k / 28 * math.tau
        r = 49 if k % 2 else 43.5
        ring.append((60 + r * math.cos(t), 46 + r * math.sin(t)))
    c.shape(ring, color, shade)
    c.fill(oval(60, 46, 33), CREAM)
    c.line(oval(60, 46, 33), INK, 2.1, closed=True)
    c.shape(star_points(60, 48, 27), SUN, HONEY, width=2.2)
    c.face(60, 47, 0.8, gap=7.5)


MEDALS = {
    "dawn": (CORAL, TOMATO), "morning": (MINT, SEA), "noon": (GREEN, FERN),
    "afternoon": (ORANGE, RUST), "dusk": (LILAC, GRAPE), "night": (BLUE, DEEP),
}

PICTURES = {
    "toothbrush": toothbrush, "toothpaste": toothpaste, "cup": cup, "tap": tap, "soap": soap, "towel": towel,
    "water-bottle": water_bottle, "pencil-case": pencil_case, "notebook": notebook, "bag": bag, "shirt": shirt,
    "shoe": shoe, "socks": socks, "foot": foot, "hand": hand, "gloves": gloves, "umbrella": umbrella,
    "spoon": spoon, "plate": plate, "rice": rice, "bread": bread, "water": water, "ball": ball, "bed": bed,
    "rain": rain, "pencil": pencil, "books": books, "key": key, "present": present, "star": star, "happy": happy,
    "sad": sad, "shout": shout, "sleep": sleep, "hurt": hurt, "smile": smile, "wave": wave, "walk": walk,
}
for light, colors in MEDALS.items():
    PICTURES[f"medal-{light}"] = lambda c, colors=colors: medal(c, *colors)


def draw(name):
    crayon = Crayon(name)
    PICTURES[name](crayon)
    return crayon.image()
