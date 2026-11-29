"""Background replacement for photos taken on a plain white background.

MangoDHDS (fruit disease) shows every fruit close-up on white. A model trained on that alone
rarely recognised a healthy mango photographed at home (see README). During training, part of
the images are cut out of their white background and pasted onto procedurally generated
surfaces (wood, cloth, tiles, plates, crates, concrete, greenery), so the model has to judge the
fruit rather than the background. Everything here is generated, so no extra images or licenses
are needed.
"""
from __future__ import annotations

import random

import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage
from scipy.spatial import ConvexHull

# ---------------------------------------------------------------- cut-out
def fruit_mask(img: Image.Image) -> Image.Image | None:
    """Soft mask of the fruit (white = fruit), or None if the background is not clearly white."""
    a = np.asarray(img.convert("RGB"), dtype=np.int16)
    lo, hi = a.min(axis=2), a.max(axis=2)
    whiteish = (lo > 140) & (hi - lo < 38)  # white or grey-shadowed backdrop; pale fruit is more saturated
    labels, _ = ndimage.label(whiteish)
    border = np.unique(np.concatenate([labels[0], labels[-1], labels[:, 0], labels[:, -1]]))
    bg = np.isin(labels, border[border > 0])
    fruit = ndimage.binary_fill_holes(~bg)
    fruit = ndimage.binary_opening(fruit, iterations=2)
    share = fruit.mean()
    if share < 0.25 or share > 0.97:  # little or no white border: leave the photo as it is
        return None
    # Pale fruit can be eaten into by the white test. A mango outline is one solid, nearly convex
    # shape; anything ragged is rejected so ragged cut-outs never become a cue for one class.
    labels, n = ndimage.label(fruit)
    if n > 1:
        sizes = ndimage.sum(fruit, labels, range(1, n + 1))
        if sizes.max() < 0.97 * sizes.sum():
            return None
    ys, xs = np.nonzero(fruit[::2, ::2])
    hull = ConvexHull(np.column_stack([xs, ys]))
    if fruit[::2, ::2].sum() / hull.volume < 0.95:
        return None
    m = Image.fromarray((fruit * 255).astype(np.uint8))
    return m.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.2))


# ---------------------------------------------------------------- surfaces
def _noise(rng: np.random.Generator, size: int, scale: int) -> np.ndarray:
    small = rng.random((max(2, size // scale), max(2, size // scale)))
    return np.asarray(Image.fromarray((small * 255).astype(np.uint8)).resize((size, size), Image.Resampling.BICUBIC), dtype=np.float32) / 255


def _tint(gray: np.ndarray, c0, c1) -> Image.Image:
    c0, c1 = np.array(c0, np.float32), np.array(c1, np.float32)
    rgb = c0 + (c1 - c0) * gray[..., None]
    return Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8))


def _wood(rng, s):
    y = np.linspace(0, 1, s)[:, None]
    grain = np.sin((y * rng.uniform(20, 60) + _noise(rng, s, 24) * rng.uniform(2, 6)) * np.pi) * .5 + .5
    base = rng.choice([(92, 58, 32), (140, 96, 58), (170, 128, 84), (110, 74, 44)])
    img = _tint(grain * .5 + _noise(rng, s, 4) * .2, np.array(base) * .7, np.array(base) * 1.15)
    return img.rotate(rng.choice([0, 90]))


def _cloth(rng, s):
    c1 = tuple(int(v) for v in rng.integers(40, 230, 3))
    c2 = tuple(int(v) for v in rng.integers(40, 230, 3))
    img = Image.new("RGB", (s, s), c1)
    d = ImageDraw.Draw(img)
    step = int(rng.integers(12, 48))
    for i in range(0, s, step):
        d.rectangle([i, 0, i + step // 2, s], fill=c2)
        if rng.random() < .6:
            d.rectangle([0, i, s, i + step // 2], fill=c2)
    return img.filter(ImageFilter.GaussianBlur(.6))


def _tiles(rng, s):
    base = tuple(int(v) for v in rng.integers(150, 245, 3))
    img = Image.new("RGB", (s, s), base)
    d = ImageDraw.Draw(img)
    step = int(rng.integers(40, 110))
    grout = tuple(max(0, v - 60) for v in base)
    for i in range(0, s, step):
        d.line([i, 0, i, s], fill=grout, width=3)
        d.line([0, i, s, i], fill=grout, width=3)
    return img


def _concrete(rng, s):
    g = _noise(rng, s, 3) * .5 + _noise(rng, s, 20) * .5
    base = rng.integers(90, 200)
    return _tint(g, (base - 50,) * 3, (base + 40,) * 3)


def _plate(rng, s):
    img = _wood(rng, s) if rng.random() < .5 else _cloth(rng, s)
    d = ImageDraw.Draw(img)
    r = s * rng.uniform(.42, .6)
    c = s / 2 + rng.uniform(-.1, .1) * s
    d.ellipse([c - r, c - r, c + r, c + r], fill=(int(rng.integers(200, 230)),) * 3)
    d.ellipse([c - r * .82, c - r * .82, c + r * .82, c + r * .82], fill=(int(rng.integers(232, 252)),) * 3)
    return img.filter(ImageFilter.GaussianBlur(.8))


def _crate(rng, s):
    col = rng.choice([(40, 110, 60), (30, 70, 160), (200, 60, 40), (220, 180, 40), (60, 60, 60)])
    img = Image.new("RGB", (s, s), tuple(int(v) for v in col))
    d = ImageDraw.Draw(img)
    step = int(rng.integers(24, 60))
    for x in range(step // 3, s, step):
        for y in range(step // 3, s, step):
            d.rectangle([x, y, x + step // 2, y + step // 3], fill=(20, 20, 20))
    return img


def _greenery(rng, s):
    g = _noise(rng, s, 6) * .6 + _noise(rng, s, 30) * .4
    return _tint(g, (10, 40, 10), (110, 170, 70)).filter(ImageFilter.GaussianBlur(2))


def _gradient(rng, s):
    c0 = rng.integers(20, 235, 3)
    c1 = rng.integers(20, 235, 3)
    return _tint(np.tile(np.linspace(0, 1, s)[:, None], (1, s)), c0, c1)


SURFACES = [_wood, _cloth, _tiles, _concrete, _plate, _crate, _greenery, _gradient]


def random_background(rng: np.random.Generator, size: int) -> Image.Image:
    img = SURFACES[int(rng.integers(len(SURFACES)))](rng, size)
    if rng.random() < .4:
        img = img.filter(ImageFilter.GaussianBlur(rng.uniform(.5, 3)))
    return img


# ---------------------------------------------------------------- composite
def composite(img: Image.Image, mask: Image.Image, rng: np.random.Generator) -> Image.Image:
    """The fruit from `img` on a random surface, smaller or shifted, with a soft shadow."""
    w, h = img.size
    s = max(w, h)
    bg = random_background(rng, s).resize((w, h))
    scale = rng.uniform(.6, 1.0)
    fw, fh = max(1, int(w * scale)), max(1, int(h * scale))
    fruit, m = img.resize((fw, fh), Image.Resampling.BILINEAR), mask.resize((fw, fh), Image.Resampling.BILINEAR)
    x, y = int(rng.integers(0, w - fw + 1)), int(rng.integers(0, h - fh + 1))
    shadow = Image.new("L", (w, h), 0)
    shadow.paste(m, (x + int(fw * .04), y + int(fh * .05)))
    shadow = shadow.filter(ImageFilter.GaussianBlur(max(2, fw // 25))).point(lambda v: int(v * .45))
    bg = Image.composite(Image.new("RGB", (w, h), (0, 0, 0)), bg, shadow)
    bg.paste(fruit, (x, y), m)
    return bg


def seeded_rng(seed: int) -> np.random.Generator:
    return np.random.default_rng(random.Random(seed).getrandbits(32))
