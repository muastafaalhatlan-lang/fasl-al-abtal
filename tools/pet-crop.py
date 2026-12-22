#!/usr/bin/env python3
"""Cuts a 2x2 growth sheet (made in Canva) into the 4 stages of «بطلي الصغير».
Sheet layout: top-right = egg (0), top-left = baby (1), bottom-right = young (2), bottom-left = adult (3).
The panels are not always split at exactly 50%: an adult can rise above the middle line. So for each
column it finds the empty row between the two subjects, finds each subject's box, and makes a square
tile around it. Anything from the other subject is painted over with the background.
Usage: python3 tools/pet-crop.py <sheet.png> <animal-id>   ->  img/pets/<animal>-0..3.webp"""
import sys, os
import numpy as np
from PIL import Image, ImageFilter

def bg_rows(col):
    e = max(4, col.shape[1] // 25)
    edge = np.concatenate([col[:, :e], col[:, -e:]], axis=1)
    return np.median(edge, axis=1)                      # (h,3) background colour per row

def fg_mask(col, bg):
    return (np.abs(col.astype(int) - bg[:, None, :].astype(int)).max(axis=2) > 30)

def bbox(m, y0, y1):
    sub = m[y0:y1]; rows = np.where(sub.sum(1) > 3)[0]; cols = np.where(sub.sum(0) > 3)[0]
    if not len(rows): return None
    return cols[0], y0 + rows[0], cols[-1] + 1, y0 + rows[-1] + 1

def tile(col, bg, m, y0, y1, out=480):
    h, w = m.shape; b = bbox(m, y0, y1)
    x0, t0, x1, t1 = b if b else (0, y0, w, y1)
    side = int(max(x1 - x0, t1 - t0) * 1.14)               # may be wider than the column: padded with background
    cx, cy = (x0 + x1) / 2, (t0 + t1) / 2 + side * 0.015
    L = int(round(cx - side / 2)); T = int(round(cy - side / 2))
    if side <= w: L = min(max(L, 0), w - side)
    canvas = np.empty((side, side, 3), np.uint8); plain = np.empty_like(canvas); keep = np.zeros((side, side), np.uint8)
    for r in range(side):
        y = T + r; yy = min(max(y, y0), y1 - 1)
        canvas[r] = plain[r] = bg[yy].astype(np.uint8)    # outside this subject's band or the column: background only
        if y0 <= y < y1:
            a, z = max(L, 0), min(L + side, w)
            canvas[r, a - L:z - L] = col[y, a:z]; keep[r, a - L:z - L] = 255
    # soften the seam between the picture and the padded background
    soft = Image.fromarray(keep).filter(ImageFilter.MinFilter(9)).filter(ImageFilter.GaussianBlur(side / 60))
    img = Image.composite(Image.fromarray(canvas), Image.fromarray(plain), soft)
    return img.resize((out, out), Image.LANCZOS)

src, name = sys.argv[1], sys.argv[2]
im = np.asarray(Image.open(src).convert('RGB')); H, W, _ = im.shape; hw = W // 2
inset = max(2, W // 160)
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'img', 'pets'); os.makedirs(out, exist_ok=True)
for top_st, bot_st, xs in ((1, 3, slice(inset, hw - inset)), (0, 2, slice(hw + inset, W - inset))):
    col = im[inset:H - inset, xs]; bg = bg_rows(col); m = fg_mask(col, bg); h = col.shape[0]
    prof = m.sum(1); a, b = int(h * .30), int(h * .68); band = prof[a:b]
    low = band <= max(3, band.min())                       # the emptiest rows between the two subjects
    runs, i = [], 0
    while i < len(low):
        if low[i]:
            j = i
            while j < len(low) and low[j]: j += 1
            runs.append((j - i, i, j)); i = j
        else: i += 1
    _, i, j = max(runs); split = a + (i + j) // 2           # middle of the longest empty gap
    for st, (y0, y1) in ((top_st, (0, split)), (bot_st, (split, h))):
        p = os.path.join(out, f'{name}-{st}.webp'); tile(col, bg, m, y0, y1).save(p, 'WEBP', quality=82, method=6)
    print(name, 'split', round(split / h, 3))
