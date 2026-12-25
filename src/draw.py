"""Draws original transparent Clawd animations for a Discord card.

48x48 pixel grid, scaled 10x to 480x480. Usage: python3 src/draw.py [scene ...]
"""
import math
import sys
from pathlib import Path

from PIL import Image, ImageDraw

G, SCALE, N, MS = 48, 10, 16, 90
OUT = Path(__file__).resolve().parent.parent / "gifs"

COLORS = {
    "none": (255, 0, 255), "c": (222, 125, 88), "cd": (184, 92, 62), "k": (24, 20, 20),
    "w": (250, 247, 240), "g1": (205, 208, 214), "g2": (142, 148, 160), "g3": (84, 90, 104),
    "g4": (52, 56, 68), "r": (228, 72, 72), "o": (246, 150, 52), "y": (252, 212, 84),
    "gr": (104, 196, 108), "grd": (58, 138, 78), "b": (92, 160, 236), "bd": (52, 98, 184),
    "bl": (168, 216, 250), "p": (164, 116, 228), "pd": (104, 68, 170), "pk": (246, 156, 190),
    "br": (146, 96, 58), "brd": (98, 62, 38), "cr": (244, 224, 178), "t": (84, 206, 200),
}
IDX = {name: i for i, name in enumerate(COLORS)}
PALETTE = [v for rgb in COLORS.values() for v in rgb]


class Canvas:
    def __init__(self):
        self.im = Image.new("P", (G, G), 0)
        self.im.putpalette(PALETTE)
        self.d = ImageDraw.Draw(self.im)

    def r(self, x, y, w, h, c):
        if w > 0 and h > 0:
            x, y = round(x), round(y)
            self.d.rectangle([x, y, x + round(w) - 1, y + round(h) - 1], fill=IDX[c])

    def p(self, x, y, c):
        self.r(x, y, 1, 1, c)

    def line(self, x1, y1, x2, y2, c, w=1):
        steps = int(max(abs(x2 - x1), abs(y2 - y1))) or 1
        for i in range(steps + 1):
            self.r(x1 + (x2 - x1) * i / steps, y1 + (y2 - y1) * i / steps, w, w, c)

    def disc(self, cx, cy, rad, c):
        for y in range(G):
            for x in range(G):
                if (x - cx) ** 2 + (y - cy) ** 2 <= rad * rad:
                    self.p(x, y, c)

    def art(self, x, y, rows, key):
        for j, row in enumerate(rows):
            for i, ch in enumerate(row):
                if ch in key:
                    self.p(x + i, y + j, key[ch])

    def spark(self, x, y, c, big=True):
        self.p(x, y, "w" if big else c)
        if big:
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                self.p(x + dx, y + dy, c)


def wave(t, amp=1.0, cycles=1, phase=0.0):
    return amp * math.sin(2 * math.pi * (t / N * cycles + phase))


def clawd(k, x, y, eyes="open", arm_l=0, arm_r=0, step=None, w=22, h=14, legs=True, look=0):
    """Body top-left at (x, y). arm_* is a vertical offset; negative raises it."""
    x, y = round(x), round(y)
    if legs:
        for i, lx in enumerate((1, 6, w - 9, w - 4)):
            lift = 1 if step is not None and (i + step) % 2 == 0 else 0
            k.r(x + lx, y + h, 3, 5 - lift, "c")
    k.r(x, y, w, h, "c")
    k.r(x, y + h - 1, w, 1, "cd")
    if arm_l is not None:
        k.r(x - 4, y + 6 + arm_l, 4, 4, "c")
        k.r(x - 4, y + 9 + arm_l, 4, 1, "cd")
    if arm_r is not None:
        k.r(x + w, y + 6 + arm_r, 4, 4, "c")
        k.r(x + w, y + 9 + arm_r, 4, 1, "cd")
    for ex in (x + 4 + look, x + w - 6 + look):
        if eyes == "open":
            k.r(ex, y + 4, 2, 4, "k")
        elif eyes == "closed":
            k.r(ex - 1, y + 7, 4, 1, "k")
        elif eyes == "happy":
            k.p(ex - 1, y + 6, "k"), k.r(ex, y + 5, 2, 1, "k"), k.p(ex + 2, y + 6, "k")
        elif eyes == "up":
            k.r(ex, y + 2, 2, 4, "k")
        elif eyes == "down":
            k.r(ex, y + 6, 2, 3, "k")
        elif eyes == "wide":
            k.r(ex - 1, y + 3, 4, 5, "w"), k.r(ex, y + 4, 2, 3, "k")


def blink(t, base="open"):
    return "closed" if t == 11 else base


def cooking(k, t):
    b = 1 if t % 8 in (0, 1) else 0
    clawd(k, 5, 23 + b, "up" if 3 < t < 12 else "open", arm_r=-1 - b)
    k.r(8, 14 + b, 16, 6, "w"), k.r(10, 12 + b, 5, 3, "w"), k.r(16, 11 + b, 6, 4, "w")
    k.r(9, 20 + b, 14, 3, "g1")
    k.r(30, 26 + b, 4, 2, "brd"), k.r(33, 26 + b, 13, 3, "g4"), k.r(34, 29 + b, 11, 1, "g3")
    q = t / N
    fy = 23 - 17 * math.sin(math.pi * q) + b
    if t % 4 in (1, 2) and 1 < t < 15:
        k.r(38, fy - 2, 3, 7, "y"), k.r(39, fy - 2, 1, 7, "o")
    else:
        k.r(35, fy, 9, 2, "y"), k.r(35, fy + 2, 9, 1, "o")
    for i, fx in enumerate((34, 37, 40, 43)):
        f = 3 + (t + i * 3) % 4
        k.r(fx, 41 - f, 2, f, "o"), k.r(fx, 41 - f // 2, 2, f // 2, "y")
    k.r(32, 41, 15, 2, "g3")


def forging(k, t):
    p = t % 8
    up = p < 4
    clawd(k, 3, 24 + (0 if up else 1), "open" if up else "closed", arm_r=-8 if up else 0)
    k.r(2, 21 + (0 if up else 1), 24, 3, "r")
    k.r(29, 33, 17, 4, "g3"), k.r(29, 33, 17, 1, "g2"), k.r(34, 37, 7, 3, "g4"), k.r(31, 40, 13, 3, "g3")
    k.r(33, 31, 11, 2, "o"), k.r(35, 31, 7, 1, "y")
    if up:
        k.line(27, 21, 34, 9, "br", 2), k.r(31, 4, 9, 6, "g2"), k.r(31, 4, 9, 1, "g1")
    else:
        k.line(28, 30, 34, 27, "br", 2), k.r(34, 24, 7, 7, "g2"), k.r(34, 24, 7, 1, "g1")
        for i in range(7):
            a = math.pi * (0.1 + i * 0.13)
            dist = 3 + (p - 4) * 4
            k.r(38 + math.cos(a) * dist, 29 - math.sin(a) * dist, 2 if p < 6 else 1, 1, "y" if i % 2 else "o")


def crafting(k, t):
    clawd(k, 13, 17, "down" if t != 11 else "closed", arm_l=None, arm_r=None)
    k.r(9, 26, 30, 14, "g3"), k.r(10, 27, 28, 12, "g4")
    k.r(22, 31, 4, 4, "c"), k.r(6, 40, 36, 3, "g2"), k.r(6, 40, 36, 1, "g1")
    k.r(8 + (t % 2), 35 - (t % 2) * 2, 4, 5, "c"), k.r(36, 35 - ((t + 1) % 2) * 2, 4, 5, "c")
    glyphs = [(["..x", ".x.", "x..", ".x.", "..x"], "t"), (["x..", ".x.", "..x", ".x.", "x.."], "t"),
              ([".xx", ".x.", "x..", ".x.", ".xx"], "p"), (["xx.", ".x.", "..x", ".x.", "xx."], "y")]
    for i, (g, c) in enumerate(glyphs):
        q = (t + i * 4) % N
        if q < 13:
            k.art((4, 38, 10, 32)[i] + round(wave(q, 1)), 15 - q, g, {"x": c})


def brewing(k, t):
    s = round(wave(t, 3, 2))
    clawd(k, 13, 14, blink(t, "down"), arm_l=2, arm_r=None, legs=False)
    k.r(9, 12, 30, 2, "pd"), k.r(15, 8, 18, 4, "p"), k.r(18, 4, 11, 4, "p"), k.r(22, 1, 6, 3, "p")
    k.r(15, 10, 18, 2, "y")
    k.line(35, 16, 26 + s, 29, "br", 2), k.r(34, 20, 4, 4, "c")
    k.r(8, 28, 32, 3, "g3"), k.r(10, 31, 28, 8, "g4"), k.r(13, 39, 22, 2, "g4")
    k.r(11, 28, 26, 2, "gr")
    for i in range(6):
        q = (t + i * 5) % N
        bx = 12 + i * 4 + round(wave(q, 1))
        if q < 9:
            z = 3 if i % 2 else 2
            k.r(bx, 28 - q, z, z, "gr"), k.p(bx, 28 - q, "w")
    for i in range(5):
        f = 2 + (t + i * 3) % 3
        k.r(14 + i * 4, 44 - f, 3, f, "o"), k.p(15 + i * 4, 43, "y")


def spelunking(k, t):
    for x, h in ((2, 9), (9, 5), (17, 7), (30, 6), (39, 11)):
        k.r(x, 0, 6, h // 2, "g3"), k.r(x + 1, h // 2, 4, h // 3 + 1, "g3"), k.r(x + 2, h // 2 + h // 3, 2, 3, "g2")
    a = wave(t, 5)
    for i in range(22):
        half = 1 + i * 0.32
        cy = 21 + a * i / 22
        for y in range(int(cy - half), int(cy + half) + 1):
            if (i + y) % 2 == 0:
                k.p(25 + i, y, "y")
    b = (t // 4) % 2
    clawd(k, 3, 25 - b, "open", arm_r=-2, step=t // 2, look=1)
    k.r(4, 20 - b, 20, 5, "o"), k.r(2, 24 - b, 25, 2, "o"), k.r(21, 19 - b, 5, 5, "w"), k.r(22, 20 - b, 3, 3, "y")
    for x, y, c in ((33, 37, "t"), (39, 33, "p"), (43, 38, "pk")):
        k.r(x, y, 3, 44 - y, c), k.p(x + 1, y - 1, c), k.r(x, y, 1, 44 - y, "w")
    k.r(0, 43, 48, 3, "g3"), k.r(0, 43, 48, 1, "g2")
    if t % 8 < 4:
        k.spark(40, 30, "p"), k.spark(35, 34, "t", False)


def perusing(k, t):
    look = -2 if t < 8 else 2
    clawd(k, 13, 12, "down", arm_l=None, arm_r=None, look=look)
    for ex in (14, 26):
        ex += look
        k.r(ex + 1, 15, 6, 1, "k"), k.r(ex + 1, 22, 6, 1, "k"), k.r(ex, 16, 1, 6, "k"), k.r(ex + 7, 16, 1, 6, "k")
    k.r(22 + look, 18, 4, 1, "k")
    k.r(5, 28, 38, 14, "bd"), k.r(7, 27, 16, 13, "w"), k.r(25, 27, 16, 13, "w"), k.r(23, 28, 2, 13, "g1")
    for j in range(4):
        k.r(9, 30 + j * 2 + j // 3, 12 - (j % 2) * 4, 1, "g2"), k.r(27, 30 + j * 2 + j // 3, 12 - ((j + 1) % 2) * 3, 1, "g2")
    if 11 <= t <= 14:
        q = t - 11
        x = (33, 25, 17, 10)[q]
        k.r(min(x, 24), (25, 22, 22, 25)[q], abs(24 - x) + 1, 14, "cr")
    k.r(3, 33, 4, 5, "c"), k.r(41, 33, 4, 5, "c")


def deciphering(k, t):
    mx = 28 + round(wave(t, 7))
    clawd(k, 13, 8, "down", arm_l=2, arm_r=None, look=round(wave(t, 2)))
    k.r(5, 28, 38, 15, "cr"), k.r(5, 28, 38, 1, "br"), k.r(5, 42, 38, 1, "br"), k.r(3, 27, 3, 17, "br"), k.r(42, 27, 3, 17, "br")
    runes = [["x.x", "xxx", "x.x"], ["xxx", ".x.", "xxx"], [".x.", "x.x", ".x."], ["xx.", ".xx", "xx."], ["x..", "xxx", "..x"], ["x.x", ".x.", "x.x"]]
    for i in range(12):
        x, y = 8 + (i % 6) * 6, 31 + (i // 6) * 6
        near = abs(x + 1 - mx) < 6
        k.art(x, y, runes[(i * 5) % 6], {"x": "p" if near else "brd"})
    for a in range(0, 360, 6):
        k.r(mx + math.cos(math.radians(a)) * 7, 34 + math.sin(math.radians(a)) * 7, 2, 2, "g3")
    k.r(mx - 3, 29, 3, 1, "w"), k.p(mx - 4, 30, "w")
    k.line(mx + 5, 28, mx + 9, 21, "br", 2), k.r(min(mx + 7, 40), 18, 5, 4, "c")


def gear(k, cx, cy, rad, ang, c, hole="none"):
    k.disc(cx, cy, rad, c)
    for i in range(8):
        a = ang + i * math.pi / 4
        k.r(cx + math.cos(a) * (rad + 1) - 1, cy + math.sin(a) * (rad + 1) - 1, 3, 3, c)
    k.disc(cx, cy, rad * 0.35, hole)


def tinkering(k, t):
    a = t / N * math.pi / 2
    gear(k, 36, 15, 7, a, "g2"), gear(k, 40, 33, 5, -a * 1.5 + 0.3, "o"), gear(k, 28, 5, 2, -a * 2, "t")
    w = t % 8 < 4
    clawd(k, 5, 24, blink(t), arm_r=-7 if w else -4, look=1)
    y = 14 if w else 18
    k.line(29, y + 3, 33, y - 2, "g1", 2), k.r(31, y - 5, 2, 4, "g1"), k.r(35, y - 5, 2, 4, "g1"), k.r(31, y - 2, 6, 2, "g1")
    k.r(5, 22, 22, 2, "bd"), k.r(7, 18, 18, 4, "b")
    if t % 8 in (4, 5):
        k.spark(30, 10, "y"), k.spark(26, 14, "y", False)


def conjuring(k, t):
    clawd(k, 6, 25, "happy" if t > 9 else "open", arm_r=-6 + round(wave(t, 2, 2)))
    k.r(3, 23, 28, 2, "bd"), k.r(8, 18, 18, 5, "b"), k.r(11, 13, 12, 5, "b"), k.r(14, 8, 7, 5, "b"), k.r(18, 4, 4, 4, "b")
    for x, y in ((11, 20), (19, 16), (16, 10), (22, 20)):
        k.p(x, y, "y")
    wy = 21 + round(wave(t, 2, 2))
    k.line(31, wy + 3, 36, wy - 4, "brd", 2), k.r(36, wy - 6, 2, 2, "w")
    for i in range(12):
        q = ((t + i * 2) % N) / N
        a = q * 2 * math.pi * 1.2 + i * 2.1
        d = 2 + q * 13
        x, y = 36 + math.cos(a) * d * 0.75, wy - 6 + math.sin(a) * d * 0.8
        k.spark(x, y, ("y", "p", "t", "pk")[i % 4], i % 3 == 0 and q < 0.8)


def percolating(k, t):
    clawd(k, 3, 24, blink(t), arm_r=-1, look=1)
    k.r(4, 27, 20, 6, "g3"), k.r(6, 28, 7, 4, "bl"), k.r(16, 28, 7, 4, "bl"), k.r(8, 29, 2, 3, "k"), k.r(18, 29, 2, 3, "k")
    k.r(35, 14, 6, 11, "bl"), k.r(33, 12, 10, 2, "g1")
    for j in range(14):
        half = 3 + j * 0.5
        k.r(38 - half, 25 + j, half * 2, 1, "bl")
        if j > 3:
            k.r(39 - half, 25 + j, half * 2 - 2, 1, "gr" if t > 9 else "p")
    k.r(27, 39, 21, 2, "g3")
    for i in range(6):
        q = (t + i * 3) % N
        z = 2 if i % 2 else 1
        if q < 11:
            k.r(37 + round(wave(q, 2, 2, i / 6)), 36 - q * 2.6, z + 1, z + 1, "gr" if t > 9 else "pk")
    if t > 9:
        k.art(8, 9, ["........xx", ".......xxx", "......xxx.", "xx...xxx..", "xxx.xxx...", ".xxxxx....", "..xxx.....", "...x......"], {"x": "gr"})


def surfing(k, t):
    b = round(wave(t, 2))
    clawd(k, 11, 12 + b, "open", arm_l=-3 - b, arm_r=1 + b, legs=True)
    k.r(13, 16 + b, 8, 4, "k"), k.r(23, 16 + b, 8, 4, "k"), k.r(13, 16 + b, 19, 1, "k"), k.r(14, 17 + b, 2, 1, "bl"), k.r(24, 17 + b, 2, 1, "bl")
    k.r(5, 31 + b, 33, 3, "y"), k.r(8, 34 + b, 26, 1, "o"), k.r(3, 30 + b, 4, 2, "y"), k.r(14, 31 + b, 4, 3, "r")
    for x in range(48):
        h = 35 + b * 0.5 + 1.6 * math.sin((x + t * 3) * 2 * math.pi / 24)
        k.r(x, h, 1, 46 - h, "b"), k.r(x, h, 1, 2, "w" if (x + t * 3) % 24 < 11 else "bl")
        if (x + t * 3) % 12 < 5:
            k.p(x, h + 5, "bl")
    for i in range(4):
        q = (t + i * 4) % N
        if q < 8:
            k.r(3 + i * 2 - q * 0.3, 31 - q + (q * q) * 0.12, 2, 2, "bl")


def orbiting(k, t):
    a = t / N * 2 * math.pi
    for i, (x, y) in enumerate(((3, 8), (43, 6), (6, 38), (42, 41), (23, 2), (2, 24))):
        k.spark(x, y, "y", (t + i * 3) % 8 < 3)
    sx, sy = 23.5 + math.cos(a) * 21, 26 + math.sin(a) * 8

    def sat():
        k.r(sx - 5, sy - 1, 3, 4, "b"), k.r(sx - 1, sy - 1, 3, 4, "g1"), k.r(sx + 3, sy - 1, 3, 4, "b"), k.p(sx, sy - 3, "r")
    if math.sin(a) < 0:
        sat()
    y = 18 + round(wave(t, 1))
    k.disc(23.5, y + 7, 16, "g1"), k.disc(23.5, y + 7, 14, "g4")
    clawd(k, 14, y + 2, blink(t), w=20, h=12, arm_l=None, arm_r=None, legs=False)
    k.r(14, y - 3, 6, 1, "w"), k.r(12, y - 1, 3, 1, "w")
    k.r(12, y + 20, 24, 5, "w"), k.r(20, y + 21, 8, 3, "g2"), k.p(21, y + 22, "r"), k.p(24, y + 22, "gr")
    if math.sin(a) >= 0:
        sat()


def herding(k, t):
    clawd(k, 5, 14, blink(t, "happy"), arm_r=-3, step=t // 4)
    k.r(1, 12, 30, 2, "br"), k.r(8, 7, 16, 5, "br"), k.r(8, 10, 16, 2, "brd")
    k.r(33, 8, 2, 28, "brd"), k.r(35, 6, 4, 2, "brd"), k.r(39, 8, 2, 4, "brd")
    for i in range(4):
        x = (i * 14 + t * 14 / N) % 56 - 9
        hop = abs(wave(t, 3, 2, i * 0.25))
        y = 36 - hop
        k.r(x, y, 9, 6, "c"), k.r(x, y + 5, 9, 1, "cd"), k.r(x - 1, y + 2, 1, 2, "c"), k.r(x + 9, y + 2, 1, 2, "c")
        k.r(x + 2, y + 1, 1, 2, "k"), k.r(x + 6, y + 1, 1, 2, "k")
        k.r(x + 1, y + 6, 2, 2, "c"), k.r(x + 6, y + 6, 2, 2, "c")
    k.r(0, 44, 48, 2, "grd")
    for i in range(9):
        k.r(i * 6 - 1 + i % 2, 42, 1, 2, "gr")


def noodling(k, t):
    s = t % 8
    clawd(k, 13, 10, "happy" if s > 3 else "down", arm_l=3, arm_r=None)
    for i in range(3):
        top = 19 + (3 - s // 2 if s < 6 else 0)
        for y in range(top, 31):
            k.p(21 + i * 3 + round(math.sin(y * 0.9 + s + i)), y, "y")
    k.line(39, 13, 25, 24 - s // 3, "br"), k.line(41, 15, 26, 26 - s // 3, "br"), k.r(37, 12, 5, 5, "c")
    k.r(6, 30, 36, 3, "w"), k.r(8, 30, 32, 1, "o"), k.r(8, 33, 32, 5, "r"), k.r(11, 38, 26, 3, "r"), k.r(16, 41, 16, 2, "w")
    for i in range(5):
        k.r(11 + i * 6, 34, 3, 2, "w")
    k.r(10, 28, 6, 2, "y"), k.r(32, 28, 5, 2, "w"), k.r(33, 28, 3, 1, "o"), k.r(17, 29, 13, 1, "y")
    for i in range(2):
        q = (t + i * 8) % N
        k.r((7, 42)[i] + round(wave(q, 1, 2)), 26 - q, 1, 3, "g1")


def moonwalking(k, t):
    for i in range(7):
        x = (i * 9 + 4 + t * 9 / N) % 63 - 4
        k.spark(x, (4, 11, 2, 15, 7, 20, 9)[i], "y", i % 2 == 0)
    x = 13 + round(wave(t, 3))
    lean = 1 if t % 8 < 4 else 0
    clawd(k, x, 19, "closed", arm_l=1, arm_r=-10 if lean else -9, step=t // 4)
    k.r(x - 1, 17, 24, 2, "k"), k.r(x + 3, 12, 16, 5, "k"), k.r(x + 3, 15, 16, 2, "w")
    k.r(x + 1, 36, 3, 2, "w"), k.r(x + 13, 36, 3, 2, "w")
    for i in range(48):
        h = 38 + ((i - 24) / 24) ** 2 * 4
        k.r(i, h, 1, 47 - h, "g1"), k.r(i, h, 1, 1, "w")
    for i in range(5):
        cx = (i * 13 + t * 13 / N) % 65 - 8
        k.r(cx, 42 + i % 2 * 2, 5, 2, "g2")


def juggling(k, t):
    d = t % 8 < 4
    clawd(k, 13, 26, "up", arm_l=-2 if d else 0, arm_r=0 if d else -2, look=round(wave(t, 1)))
    for i, c in enumerate(("r", "b", "y", "gr")):
        q = ((t / N) + i / 4) % 1
        if q < 0.7:
            u = q / 0.7
            x, y = 10 + u * 27, 28 - 24 * 4 * u * (1 - u)
        else:
            u = (q - 0.7) / 0.3
            x, y = 37 - u * 27, 28 + 0 * u - 6 * 4 * u * (1 - u)
        k.disc(x + 0.5, y, 2.6, c), k.p(x - 1, y - 1, "w")


def pondering(k, t):
    clawd(k, 3, 25, "up", arm_r=-2 if t % 8 < 4 else -1, look=1)
    k.r(21, 34, 5, 3, "c")
    k.r(26, 22, 2, 2, "w"), k.r(29, 18, 3, 3, "w")
    k.r(22, 3, 23, 12, "w"), k.r(24, 1, 19, 16, "w")
    if t < 10:
        for i in range(3):
            up = 1 if (t // 2) % 3 == i else 0
            k.r(27 + i * 5, 8 - up, 3, 3, "g3" if up else "g2")
    else:
        k.disc(33.5, 7, 4.2, "y"), k.r(32, 11, 4, 2, "o"), k.r(32, 13, 4, 2, "g2"), k.r(32, 5, 1, 2, "w")
        if t % 2:
            for x, y in ((27, 7), (40, 7), (28, 3), (39, 3)):
                k.p(x, y, "o")


def galaxy(k, t):
    a0 = t / N * 2 * math.pi / 2
    k.disc(23.5, 14, 13, "pd")
    for arm in range(2):
        for i in range(34):
            q = i / 34
            a = -a0 + arm * math.pi + q * 4.6
            r = 1 + q * 12
            k.r(23.5 + math.cos(a) * r, 14 + math.sin(a) * r * 0.85, 2, 2, ("w", "pk", "p", "b")[min(3, int(q * 4))])
    k.disc(23.5, 14, 2.4, "y")
    for i, (x, y) in enumerate(((5, 6), (42, 9), (8, 21), (41, 22), (33, 1), (14, 2))):
        k.spark(x, y, ("t", "y", "pk")[i % 3], (t + i * 5) % 8 < 3)
    clawd(k, 13, 24, "wide", arm_l=-1 + round(wave(t, 1)), arm_r=-1 - round(wave(t, 1)))
    k.r(13, 23, 22, 1, "w")


def puzzling(k, t):
    clawd(k, 3, 24, "happy" if t > 11 else "open", arm_r=-3, look=1)
    k.r(27, 24, 20, 18, "b"), k.r(27, 24, 20, 1, "bl"), k.r(37, 24, 1, 18, "bd"), k.r(27, 33, 20, 1, "bd")
    k.r(37, 24, 10, 9, "none"), k.r(35, 27, 3, 3, "none")
    y = min(24, 1 + t * 2.1)
    k.r(37, y, 10, 9, "o"), k.r(35, y + 3, 2, 3, "o"), k.r(37, y, 10, 1, "y")
    if t > 11:
        for x, yy in ((34, 19), (42, 18), (30, 21), (46, 21)):
            k.spark(x, yy, "y", t % 2 == 0)
    elif t % 8 < 5:
        k.art(11, 10, [".xxx.", "x...x", "...x.", "..x..", "....."[:5], "..x.."], {"x": "w"})


def whirring(k, t):
    y = 18 + round(wave(t, 2))
    clawd(k, 13, y, blink(t, "happy"), arm_l=-2, arm_r=-2)
    for i in range(6):
        k.r(15 + i * 3, y - 4, 3, 4, ("r", "y", "b")[i % 3])
    k.r(18, y - 6, 12, 2, "r"), k.r(23, y - 9, 2, 3, "g2")
    w = (17, 11, 4, 11)[t % 4]
    k.r(24 - w, y - 11, w * 2, 2, "t"), k.r(24 - w, y - 11, 3, 2, "w"), k.r(22, y - 12, 4, 3, "o")
    for i in range(4):
        q = (t * 2 + i * 4) % N
        k.r((5, 12, 33, 40)[i], 39 + q // 3, 3, 1, "g1")
    k.r(15, 44, 18, 1, "g3")


def compacting(k, t):
    q = (0, 1, 2, 4, 6, 7, 7, 7, 6, 4, 2, 1, 0, 0, 0, 0)[t]
    h = 14 - q
    top = 38 - h
    clawd(k, 13 - q // 2, top, "closed" if q > 3 else "up", w=22 + (q // 2) * 2, h=h if h > 9 else 9, legs=False,
          arm_l=None if q > 3 else 1, arm_r=None if q > 3 else 1)
    k.r(21, 0, 6, top - 5, "g2"), k.r(21, 0, 2, top - 5, "g1")
    k.r(7, top - 5, 34, 5, "g3"), k.r(7, top - 5, 34, 1, "g1")
    for i in range(8):
        k.r(8 + i * 4, top - 2, 2, 2, "y" if i % 2 else "k")
    k.r(4, 39, 40, 5, "g3"), k.r(4, 39, 40, 1, "g1")
    if q > 5:
        for x, y in ((4, 32), (42, 32), (2, 28), (44, 28)):
            k.r(x, y, 2, 2, "w")


def waiting(k, t):
    b = 1 if t % 8 < 4 else 0
    clawd(k, 8, 23 - b, blink(t), arm_l=0, arm_r=-9 if t % 4 < 2 else -6)
    j = 0 if t % 8 < 5 else -1
    k.r(3, 2 + j, 14, 14, "y"), k.r(5, 1 + j, 10, 16, "y"), k.r(9, 17 + j, 3, 2, "y")
    k.r(9, 4 + j, 3, 7, "k"), k.r(9, 13 + j, 3, 2, "k")
    if t % 4 < 2:
        k.line(38, 11, 41, 8, "w"), k.line(39, 16, 43, 15, "w")


def shipping(k, t):
    s = (t % 2)
    y = 5 + round(wave(t, 1))
    for i in range(8):
        x, yy = (2, 7, 41, 45, 4, 43, 9, 38)[i], (i * 11 + t * 48 / N) % 52 - 4
        k.r(x, yy, 1, 4 + i % 2 * 2, "bl" if i % 2 else "w")
    k.r(21 + s, y - 5, 5, 3, "r"), k.r(18 + s, y - 2, 11, 3, "r"), k.r(15 + s, y + 1, 17, 27, "w"), k.r(29 + s, y + 1, 3, 27, "g1")
    k.r(10 + s, y + 18, 5, 11, "r"), k.r(32 + s, y + 18, 5, 11, "r"), k.r(15 + s, y + 25, 17, 3, "r")
    k.r(16 + s, y + 5, 15, 13, "g3"), k.r(17 + s, y + 6, 13, 11, "bl")
    k.r(18 + s, y + 9, 11, 8, "c"), k.r(20 + s, y + 11, 2, 3, "k"), k.r(25 + s, y + 11, 2, 3, "k")
    for i in range(5):
        f = 5 + (t * 3 + i * 5) % 7
        k.r(16 + s + i * 3, y + 28, 3, f, "o"), k.r(16 + s + i * 3, y + 28, 2, f // 2, "y")


def sleeping(k, t):
    b = 1 if t < 8 else 0
    clawd(k, 11, 26 + b, "closed", h=13 - b, legs=False, arm_l=2, arm_r=2)
    k.r(10, 24 + b, 24, 3, "w"), k.r(12, 20 + b, 18, 4, "b"), k.r(20, 17 + b, 13, 4, "b"), k.r(31, 19 + b, 5, 5, "b"), k.r(35, 23 + b, 4, 4, "w")
    k.r(3, 38, 42, 5, "p"), k.r(3, 38, 42, 1, "pk"), k.r(5, 43, 38, 1, "pd")
    z = [["xxxx", "..x.", ".x..", "xxxx"], ["xxx", ".x.", "xxx"]]
    for i in range(3):
        q = (t + i * 5) % N
        if q < 14:
            k.art(35 + q // 3 + round(wave(q, 1, 1)), 17 - q, z[0 if q > 5 else 1], {"x": "bl"})


SCENES = {
    "cooking": cooking, "forging": forging, "crafting": crafting, "brewing": brewing, "spelunking": spelunking,
    "perusing": perusing, "deciphering": deciphering, "tinkering": tinkering, "conjuring": conjuring,
    "percolating": percolating, "surfing": surfing, "orbiting": orbiting, "herding": herding, "noodling": noodling,
    "moonwalking": moonwalking, "juggling": juggling, "pondering": pondering, "galaxy-braining": galaxy,
    "puzzling": puzzling, "whirring": whirring, "compacting": compacting, "waiting": waiting, "shipping": shipping,
    "sleeping": sleeping,
}


def render(name):
    frames = []
    for t in range(N):
        k = Canvas()
        SCENES[name](k, t)
        frames.append(k.im.resize((G * SCALE, G * SCALE), Image.NEAREST))
    path = OUT / f"{name}.gif"
    frames[0].save(path, save_all=True, append_images=frames[1:], duration=MS, loop=0, transparency=0,
                   disposal=2, optimize=False)
    return path


def sheet(names, path, cols=6, frame=6, cell=240):
    rows = math.ceil(len(names) / cols)
    im = Image.new("RGB", (cols * cell, rows * cell), (43, 45, 49))
    for i, n in enumerate(names):
        g = Image.open(OUT / f"{n}.gif")
        g.seek(min(frame, g.n_frames - 1))
        f = g.convert("RGBA").resize((cell - 20, cell - 20), Image.NEAREST)
        im.paste(f, ((i % cols) * cell + 10, (i // cols) * cell + 10), f)
    im.save(path)


if __name__ == "__main__":
    OUT.mkdir(exist_ok=True)
    names = sys.argv[1:] or list(SCENES)
    for n in names:
        p = render(n)
        g = Image.open(p)
        alpha = g.convert("RGBA").getchannel("A").getextrema()[0]
        print(f"{n:16} {g.n_frames} frames {p.stat().st_size // 1024} KB transparent={alpha == 0}")
