import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from scipy import ndimage as ndi

SRC = sys.argv[1]
REPO = sys.argv[2]
OUT = sys.argv[3]
F = '/tmp/claude-0/s/768182742860/scratchpad/fonts/'

CREAM = (0xF4, 0xEF, 0xE4)
CHAR = (0x3A, 0x3A, 0x3A)
RED = (0xB8, 0x2F, 0x32)
OFF = (0xFA, 0xF9, 0xF6)
INK = (0x14, 0x12, 0x11)
W, H = 1080, 1350

src = Image.open(SRC).convert('RGB')
a = np.asarray(src).astype(np.float32)
L = np.asarray(src.convert('L')).astype(np.float32)

# ---------- 1. Background removal (shirt pixels untouched) ----------
core = L < 150
core[:, :300] = False; core[:, 1700:] = False; core[:200] = False; core[830:] = False
core = ndi.binary_fill_holes(core)            # keeps white prints, label, QR inside
core = ndi.binary_opening(core, iterations=1)
lab, n = ndi.label(core)
sizes = ndi.sum(core, lab, range(1, n + 1))
core = np.isin(lab, [i + 1 for i, s in enumerate(sizes) if s > 5000])
near = ndi.binary_dilation(core, iterations=2)
band = near & ~ndi.binary_erosion(core, iterations=1)
shirt_l = 70.0
alpha = np.where(core, 1.0, 0.0)
edge_a = np.clip((255.0 - L) / (255.0 - shirt_l), 0, 1)
alpha = np.where(band, edge_a, alpha)
alpha[~near] = 0
# decontaminate only the anti-aliased rim: un-premultiply against white
rgb = a.copy()
rim = band & (alpha > 0.02) & (alpha < 0.98)
for c in range(3):
    ch = rgb[..., c]
    ch[rim] = np.clip((ch[rim] - 255.0 * (1 - alpha[rim])) / alpha[rim], 0, 255)
rgba = np.dstack([rgb, alpha * 255]).astype(np.uint8)
ys, xs = np.where(alpha > 0)
box = (xs.min() - 2, ys.min() - 2, xs.max() + 3, ys.max() + 3)
pair = Image.fromarray(rgba, 'RGBA').crop(box)
print('pair', pair.size, box)

# ---------- 2. Toneeto's signature lockup, keyed from the original print ----------
lx0, ly0, lx1, ly1 = 664, 392, 800, 462
crop = L[ly0:ly1, lx0:lx1]
fab = np.median(crop[crop < 110])
la = np.clip((crop - fab - 18) / (235 - fab - 18), 0, 1)
la[la < 0.06] = 0
logo = np.zeros(crop.shape + (4,), np.uint8)
logo[..., 0], logo[..., 1], logo[..., 2] = CHAR
logo[..., 3] = (la * 255).astype(np.uint8)
logo = Image.fromarray(logo, 'RGBA')
bb = logo.getbbox(); logo = logo.crop(bb)

# ---------- 3. Canvas + paper texture ----------
rng = np.random.default_rng(7)
noise = rng.normal(0, 1, (H, W)).astype(np.float32)
fib = ndi.gaussian_filter(rng.normal(0, 1, (H, W)).astype(np.float32), (0.6, 6)) * 6
tex = noise * 1.6 + fib * 0.9
base = np.zeros((H, W, 3), np.float32) + np.array(CREAM, np.float32)
base += tex[..., None]
canvas = Image.fromarray(np.clip(base, 0, 255).astype(np.uint8), 'RGB').convert('RGBA')
d = ImageDraw.Draw(canvas)

def font(name, size, wght=None):
    f = ImageFont.truetype(F + name, size)
    if wght:
        try: f.set_variation_by_axes([wght])
        except Exception: pass
    return f

anton = lambda s: font('Anton-Regular.ttf', s)
serif = lambda s, w=400: font('PlayfairDisplay[wght].ttf', s, w)
serif_i = lambda s, w=400: font('PlayfairDisplay-Italic[wght].ttf', s, w)
script = lambda s: font('PinyonScript-Regular.ttf', s)
oswald = lambda s, w=500: font('Oswald[wght].ttf', s, w)

def tracked(draw, xy, text, f, fill, track=0, anchor='l'):
    widths = [draw.textlength(ch, font=f) for ch in text]
    total = sum(widths) + track * (len(text) - 1)
    x, y = xy
    if anchor == 'r': x -= total
    if anchor == 'm': x -= total / 2
    for ch, w in zip(text, widths):
        draw.text((x, y), ch, font=f, fill=fill)
        x += w + track
    return total

M = 30          # border inset
IN = 62         # content margin
# border
d.rectangle([M, M, W - M - 1, H - M - 1], outline=INK, width=2)

# ---------- 4. Masthead ----------
lg = logo.resize((int(logo.width * 1.18), int(logo.height * 1.18)), Image.LANCZOS)
canvas.alpha_composite(lg, (IN - 4, 56))
wl = Image.open(REPO + 'assets/lockup-cream.png').convert('RGBA')
wa = np.asarray(wl).copy(); wa[..., :3] = CHAR
wl = Image.fromarray(wa, 'RGBA')
wl = wl.resize((132, int(132 * wl.height / wl.width)), Image.LANCZOS)
canvas.alpha_composite(wl, (W - IN - wl.width, 66))
d.line([IN, 150, W - IN, 150], fill=INK, width=1)
f_lab = oswald(15, 500)
tracked(d, (IN, 160), 'CUSTOM APPAREL — 001', f_lab, INK, track=3.2)

# ---------- 5. Headline ----------
f_h = anton(208)
txt = 'GOOD TASTE.'
tw = d.textlength(txt, font=f_h)
# fit to content width
f_h = anton(int(208 * (W - 2 * IN) / tw))
bbx = d.textbbox((0, 0), txt, font=f_h)
hy = 196 - bbx[1]
d.text((IN - bbx[0], hy), txt, font=f_h, fill=CHAR)
head_bottom = 196 + (bbx[3] - bbx[1])
print('headline bottom', head_bottom, f_h.size)

# ---------- 6. Panels ----------
pt = head_bottom + 66
pb = 1040
mid = W // 2
d.rectangle([IN, pt, mid, pb], fill=OFF)
d.rectangle([mid, pt, W - IN, pb], fill=RED)
d.rectangle([IN, pt, W - IN, pb], outline=INK, width=1)
f_tiny = oswald(12, 500)

# "Better worn." script, red, sits across headline/panel seam on the cream side
f_s = script(112)
sw = d.textlength('Better worn.', font=f_s)
sx, sy = W - IN - sw - 4, head_bottom - 34
d.text((sx, sy), 'Better worn.', font=f_s, fill=RED)

# ---------- 7. Shirts (locked asset, scaled uniformly) ----------
target_w = W - 2 * M + 40       # garments break the frame slightly
s = target_w / pair.width
pw, ph = round(pair.width * s), round(pair.height * s)
shirts = pair.resize((pw, ph), Image.LANCZOS)
px = (W - pw) // 2
py = pt + (pb - pt - ph) // 2 + 26
# contact shadow (soft, under garments)
sa = np.asarray(shirts)[..., 3].astype(np.float32) / 255
sh = Image.fromarray((sa * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(14))
shadow = Image.new('RGBA', (pw, ph), (20, 16, 14, 0)); shadow.putalpha(sh.point(lambda v: int(v * 0.34)))
canvas.alpha_composite(shadow, (px + 10, py + 16))
sh2 = Image.fromarray((sa * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(4))
shadow2 = Image.new('RGBA', (pw, ph), (20, 16, 14, 0)); shadow2.putalpha(sh2.point(lambda v: int(v * 0.22)))
canvas.alpha_composite(shadow2, (px + 3, py + 5))
canvas.alpha_composite(shirts, (px, py))
print('shirts', pw, ph, px, py, 'scale', round(s, 3))

# ---------- 8. Menu-style spec section ----------
d = ImageDraw.Draw(canvas)
top = pb + 34
specs = [('Warna', 'Charcoal Grey'), ('Bahan', 'Cotton Combed 20s'),
         ('Cutting', 'Oversized Boxy'), ('Sablon', 'Plastisol')]
f_k = serif_i(21, 500); f_v = serif(21, 500)
colR = 528
y = top + 30
for k, v in specs:
    d.text((IN, y), k, font=f_k, fill=INK)
    kw = d.textlength(k, font=f_k); vw = d.textlength(v, font=f_v)
    d.text((colR - vw, y), v, font=f_v, fill=INK)
    x = IN + kw + 12
    while x < colR - vw - 12:
        d.ellipse([x, y + 17, x + 2, y + 19], fill=(120, 112, 104)); x += 8
    y += 38
d.line([colR + 44, top + 4, colR + 44, y - 8], fill=INK, width=1)

# Right column: bottom editorial text
f_m = script(66)
mt = 'Made with Love.'
mw = d.textlength(mt, font=f_m)
d.text((colR + 44 + (W - IN - colR - 44 - mw) / 2, top + 34), mt, font=f_m, fill=RED)
f_sub = serif_i(17, 400)
sub = 'for Toneeto’s Kitchen & Coffee'

# footer
fy = H - M - 40
d.line([IN, fy - 12, W - IN, fy - 12], fill=INK, width=1)
tracked(d, (IN, fy), 'KEDIRI, INDONESIA', oswald(13, 500), INK, track=3.6)

canvas.convert('RGB').save(OUT, quality=96, subsampling=0)
canvas.convert('RGB').save(OUT.replace('.jpg', '.png'))
logo.save(OUT.replace('.jpg', '-toneetos-key.png'))
print('ok')
