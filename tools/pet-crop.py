#!/usr/bin/env python3
"""Cuts a 2x2 growth sheet (made in Canva) into the 4 stages of «بطلي الصغير».
Sheet layout: top-right = egg (0), top-left = baby (1), bottom-right = young (2), bottom-left = adult (3).
Usage: python3 tools/pet-crop.py <sheet.png> <animal-id>   ->  img/pets/<animal>-0..3.webp"""
import sys, os
from PIL import Image
src, name = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('RGB'); w, h = im.size; hw, hh = w // 2, h // 2
inset = round(w * 0.006)  # trims the thin seam between panels
boxes = {0: (hw, 0, w, hh), 1: (0, 0, hw, hh), 2: (hw, hh, w, h), 3: (0, hh, hw, h)}
out = os.path.join(os.path.dirname(__file__), '..', 'img', 'pets')
os.makedirs(out, exist_ok=True)
for st, (l, t, r, b) in boxes.items():
    q = im.crop((l + inset, t + inset, r - inset, b - inset)).resize((480, 480), Image.LANCZOS)
    p = os.path.join(out, f'{name}-{st}.webp'); q.save(p, 'WEBP', quality=82, method=6)
    print(p, os.path.getsize(p))
