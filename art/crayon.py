"""A crayon. Draws wax on rough paper, one stroke at a time.

Wax only sticks to the high points of the paper, so light pressure leaves
speckles and firm pressure fills them in. Everything else here (scribble
direction, wobbling hands, colours going outside the lines) sits on top of that.

Pictures are drawn on a 120 x 120 grid with 10 spare units on every side.
"""
import math
import zlib

import cv2
import numpy as np
from scipy.ndimage import gaussian_filter, map_coordinates

PAPER = "#fffaf0"


def rgb(color):
    return np.array([int(color[i:i + 2], 16) for i in (1, 3, 5)], np.float32) / 255


def mix(a, b, amount):
    """Hex colour between a and b."""
    c = rgb(a) * (1 - amount) + rgb(b) * amount
    return "#" + "".join(f"{int(round(v * 255)):02x}" for v in c)


def smoothstep(low, high, x):
    t = np.clip((x - low) / (high - low), 0, 1)
    return t * t * (3 - 2 * t)


def curve(points, closed=True, detail=14):
    """A soft line through the points. Repeat a point to make a corner."""
    p = np.array(points, np.float32)
    n = len(p)
    out = []
    for i in range(n if closed else n - 1):
        get = (lambda k: p[k % n]) if closed else (lambda k: p[min(max(k, 0), n - 1)])
        a, b, c, d = get(i - 1), get(i), get(i + 1), get(i + 2)
        if np.allclose(b, c):
            continue
        if np.allclose(a, b):
            a = b
        if np.allclose(c, d):
            d = c
        for t in np.linspace(0, 1, detail, endpoint=False):
            out.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t
                              + (3 * b - a - 3 * c + d) * t ** 3))
    if not closed:
        out.append(p[-1])
    return np.array(out, np.float32)


def oval(cx, cy, rx, ry=None, turn=0, bumps=0.035, seed=1):
    """A circle the way a child draws one: nearly round."""
    ry = ry or rx
    rng = np.random.default_rng(abs(seed + int(cx * 7 + cy * 13)))
    pts = []
    for k in range(12):
        t = k / 12 * math.tau
        r = 1 + rng.uniform(-bumps, bumps)
        x, y = rx * r * math.cos(t), ry * r * math.sin(t)
        s, c = math.sin(math.radians(turn)), math.cos(math.radians(turn))
        pts.append((cx + x * c - y * s, cy + x * s + y * c))
    return pts


def box(x, y, w, h, r=6):
    """A soft box with round corners and slightly bulging sides."""
    b = min(w, h) * 0.025
    return [(x + r, y), (x + w / 2, y - b), (x + w - r, y), (x + w, y + r),
            (x + w + b, y + h / 2), (x + w, y + h - r), (x + w - r, y + h),
            (x + w / 2, y + h + b), (x + r, y + h), (x, y + h - r),
            (x - b, y + h / 2), (x, y + r)]


class Crayon:
    def __init__(self, name, width=140, height=140, scale=5, origin=(-10, -10)):
        self.rng = np.random.default_rng(zlib.crc32(name.encode()))
        self.scale = scale
        self.origin = np.array(origin, np.float32)
        self.w, self.h = int(width * scale), int(height * scale)
        self.color = np.zeros((self.h, self.w, 3), np.float32)
        self.alpha = np.zeros((self.h, self.w), np.float32)
        self.yy, self.xx = np.mgrid[0:self.h, 0:self.w].astype(np.float32)
        self.tooth = self._tooth()
        self.view = (1.0, 0.0, 0.0)  # Zoom and shift for everything drawn next.
        self.waver = self.noise(16)  # Slow hand wobble, shared by nearby strokes.

    # Paper and hand ------------------------------------------------------
    def noise(self, size):
        """Smooth noise from -1 to 1. Size is in drawing units."""
        s = max(size * self.scale, 0.6)
        step = max(int(s / 3), 1)
        small = self.rng.normal(size=(self.h // step + 8, self.w // step + 8)).astype(np.float32)
        small = gaussian_filter(small, s / step)
        small /= small.std() + 1e-6
        big = cv2.resize(small, (self.w, self.h), interpolation=cv2.INTER_CUBIC)
        return np.clip(big / 2, -1, 1)

    def _tooth(self):
        """Height of the paper at every pixel, spread evenly from 0 to 1."""
        n = 0.7 * self.noise(0.24) + 0.42 * self.noise(0.5) + 0.2 * self.noise(1.4)
        order = np.argsort(np.argsort(n.ravel()[::7]))
        ranks = np.interp(n.ravel(), np.sort(n.ravel()[::7]), np.linspace(0, 1, len(order)))
        return ranks.reshape(n.shape).astype(np.float32)

    def _px(self, points):
        zoom, right, down = self.view
        return (np.asarray(points, np.float32) * zoom + (right, down) - self.origin) * self.scale

    def _wobble(self, pts, amount):
        n = len(pts)
        t = np.arange(n)
        out = pts.copy()
        for axis in (0, 1):
            for waves in (2, 5, 9):
                out[:, axis] += (amount / waves ** 0.55) * math.sin(self.rng.uniform(0, 6.28)) * np.sin(
                    t / n * math.tau * waves + self.rng.uniform(0, 6.28))
        return out

    # Wax -----------------------------------------------------------------
    def wax(self, pressure, color, soft=0.13):
        """Press wax onto the paper."""
        a = smoothstep(1 - pressure - soft, 1 - pressure + soft, self.tooth) * np.clip(pressure * 1.7, 0, 1)
        self._lay(a, color)

    def _lay(self, a, color):
        c = rgb(color) if isinstance(color, str) else color
        a3 = a[..., None]
        self.color = c * a3 + self.color * (1 - a3)  # Premultiplied.
        self.alpha = a + self.alpha * (1 - a)

    def mask(self, points, rough=0.5, closed_curve=True):
        pts = curve(points) if closed_curve else np.asarray(points, np.float32)
        pts = self._wobble(pts, 0.55)
        m = np.zeros((self.h, self.w), np.uint8)
        cv2.fillPoly(m, [np.round(self._px(pts) * 16).astype(np.int32)], 255, cv2.LINE_AA, 4)
        m = m.astype(np.float32) / 255
        dx = self.noise(0.7) * rough * self.scale
        dy = self.noise(0.7) * rough * self.scale
        return map_coordinates(m, [self.yy + dy, self.xx + dx], order=1, mode="nearest"), pts

    def hatch(self, angle, gap, width=0.92, waver=2.2):
        """Side-by-side scribble strokes. Returns pressure and a per-stroke tone."""
        t = math.radians(angle)
        v = (-self.xx * math.sin(t) + self.yy * math.cos(t)) / self.scale + self.waver * waver
        u = (self.xx * math.cos(t) + self.yy * math.sin(t)) / self.scale
        k = v / gap
        i = np.floor(k).astype(np.int32)
        f = k - i - 0.5
        table = self.rng.uniform(0, 1, (4, 997))
        pick = lambda row: table[row][i % 997].astype(np.float32)
        f = f + (pick(0) - 0.5) * 0.35
        body = 1 - smoothstep(width * 0.30, width * 0.62, np.abs(f))
        along = 0.82 + 0.18 * np.sin(u / (7 + 9 * pick(1)) + pick(2) * 6.28)
        return body * along * (0.62 + 0.38 * pick(3)), pick(1) - 0.5

    # Things to draw --------------------------------------------------------
    def fill(self, points, color, angle=None, gap=3.4, under=0.95, press=0.5, tone=0.1, rough=0.55):
        """Colour in a shape: a pale rub first, then firm scribbles over it."""
        angle = self.rng.uniform(-62, -38) if angle is None else angle
        m, pts = self.mask(points, rough)
        inner = np.clip(gaussian_filter(m, 0.35 * self.scale) * 1.5 - 0.35, 0, 1) * m
        light = float(rgb(color) @ np.array([0.3, 0.59, 0.11], np.float32))
        self._lay(inner * under, mix(color, PAPER, 0.12 + 0.3 * smoothstep(0.3, 0.75, light)))
        self.wax(m * (0.3 + 0.1 * self.noise(9)), color)
        body, shift = self.hatch(angle, gap)
        c = np.clip(rgb(color) + (shift * tone)[..., None], 0, 1)
        self.wax(m * body * (press + 0.46), c, 0.2)
        cross, _ = self.hatch(angle + self.rng.uniform(16, 32), gap * 1.7)
        self.wax(m * cross * press * 0.85, mix(color, "#5a2d1f", 0.09))
        return m

    def shade(self, mask, color, toward=(1, 1), start=0.5, press=0.62, angle=-30, gap=2.7):
        """A second colour scribbled on one side, to make a shape feel round."""
        ys, xs = np.nonzero(mask > 0.5)
        if len(xs) == 0:
            return
        px = (self.xx - xs.min()) / (np.ptp(xs) + 1)
        py = (self.yy - ys.min()) / (np.ptp(ys) + 1)
        d = np.array(toward, np.float32)
        d = d / (np.abs(d).sum() + 1e-6)
        side = px * d[0] + py * d[1] + (0 if d[0] >= 0 else -d[0]) + (0 if d[1] >= 0 else -d[1])
        side = smoothstep(start - 0.16, start + 0.3, side + self.noise(6) * 0.07)
        body, _ = self.hatch(angle, gap)
        self.wax(mask * side * body * press * 1.25, color)
        self.wax(mask * side * press * 0.42, color)

    def line(self, points, color, width=2.6, press=0.86, closed=False, passes=2, straight=False, wobble=0.45):
        """A line drawn by hand, gone over twice and never quite the same."""
        width *= self.view[0] ** 0.7
        base = np.asarray(points, np.float32) if straight else curve(points, closed)
        if closed:
            base = np.vstack([base, base[:3]])
        for k in range(passes):
            pts = self._wobble(base, wobble * (1 + 0.5 * k))
            if k:
                pts = pts + self.rng.uniform(-0.45, 0.45, 2)
            m = np.full((self.h, self.w), 255, np.uint8)
            cv2.polylines(m, [np.round(self._px(pts) * 16).astype(np.int32)], False, 0, 1, cv2.LINE_8, 4)
            d = cv2.distanceTransform(m, cv2.DIST_L2, 5) / self.scale
            d = d + self.noise(0.8) * 0.28 + self.noise(5) * 0.16 * width
            r = width / 2 * (1 if k == 0 else 0.78)
            p = 1 - smoothstep(r * 0.62, r * 1.12, d)
            self.wax(p * (press - 0.12 * k + 0.12 * self.noise(7)), color, 0.16)

    def dot(self, x, y, r, color, ry=None, turn=0):
        m, _ = self.mask(oval(x, y, r, ry, turn), 0.22)
        self._lay(m * 0.9, color)
        self.wax(m * 0.95, color)

    def blush(self, x, y, r=5, color="#ff8f8f"):
        """A little scribbled spiral."""
        t = np.linspace(0, 1, 40)
        pts = [(x + r * s * math.cos(s * 15), y + r * 0.72 * s * math.sin(s * 15)) for s in t]
        self.line(pts, color, 2.1, 0.6, passes=1, straight=True, wobble=0.2)

    def face(self, x, y, size=1.0, ink="#4a3330", mood="smile", blush=True, gap=9.5, blush_color="#ff8f8f"):
        """Small, low and wide apart: the proportions that make a face look dear."""
        g = gap * size
        if mood == "sleep":
            for side in (-1, 1):
                self.line([(x + side * g - 3 * size, y), (x + side * g, y + 2 * size), (x + side * g + 3 * size, y)],
                          ink, 1.8 * size ** 0.6, 0.95)
        else:
            for side in (-1, 1):
                self.dot(x + side * g, y, 2.0 * size, ink, 2.5 * size)
        self.line([(x - 3.6 * size, y + 4 * size), (x, y + 6.8 * size), (x + 3.6 * size, y + 4 * size)],
                  ink, 1.9 * size ** 0.6, 0.95)
        if blush:
            for side in (-1, 1):
                self.blush(x + side * (g + 5.6 * size), y + 5 * size, 3.8 * size, blush_color)

    def shape(self, points, color, shade=None, ink="#5a3d36", width=2.4, toward=(1, 0.5), start=0.62, **how):
        """Colour in, add a shadow, then draw round the edge."""
        m = self.fill(points, color, **how)
        if shade:
            self.shade(m, shade, toward, start)
        if ink:
            self.line(points, ink, width, closed=True)
        return m

    def rod(self, points, color, width, ink="#5a3d36"):
        """A thick line with an outline: handles, poles and straps."""
        self.line(points, ink, width + 4.4, 0.95, passes=1, wobble=0.25)
        self.line(points, mix(color, PAPER, 0.25), width, 1.1, passes=1, wobble=0.25)
        self.line(points, color, width * 0.96, 0.62, passes=2, wobble=0.25)

    def image(self):
        a = np.clip(self.alpha, 0, 1)
        c = self.color / np.maximum(a, 1e-4)[..., None]
        return (np.dstack([np.clip(c, 0, 1), a]) * 255 + 0.5).astype(np.uint8)
