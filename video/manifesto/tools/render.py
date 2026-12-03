"""Renders the Prospect manifesto: python tools/render.py [--preview] [--from T --to T]
Frames are composed with numpy/PIL and piped to ffmpeg; the shot list lives in shots.py."""
import os, re, sys, json, subprocess, argparse, math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from timeline import *
from shots import SHOTS, TEXTS

ap = argparse.ArgumentParser()
ap.add_argument('--preview', action='store_true', help='half resolution')
ap.add_argument('--from', dest='t_from', type=float, default=0)
ap.add_argument('--to', dest='t_to', type=float, default=LOGO_AT)
ap.add_argument('--stills', type=str, default='', help='comma list of times: write PNGs only')
ap.add_argument('--out', default=os.path.join(ROOT, 'build', 'video.mp4'))
args = ap.parse_args()
S = 0.5 if args.preview else 1.0
FW, FH = int(W * S) // 2 * 2, int(H * S) // 2 * 2
ASSETS = os.path.join(ROOT, 'assets')
PROJECT = os.path.dirname(os.path.dirname(ROOT))
FONT_SERIF = os.path.join(PROJECT, 'node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2')
FONT_SANS = os.path.join(PROJECT, 'node_modules/@fontsource-variable/archivo/files/archivo-latin-wght-normal.woff2')
meta = json.load(open(os.path.join(ASSETS, 'meta.json'), encoding='utf-8'))

def ease(x): return x * x * (3 - 2 * x)

# ------------------------------------------------------------------ sources
_img_cache, _vid_cache = {}, {}
def photo(key):
    if key not in _img_cache:
        im = Image.open(os.path.join(ASSETS, meta[key]['file'])); im.load()
        if im.mode not in ('RGB', 'L'): im = im.convert('RGB')
        _img_cache[key] = im.convert('RGB')
    return _img_cache[key]

def source_path(key, vin):
    """full local file if we have one, else the streamed cut (assets/cuts/KEY_START.mp4) that contains vin"""
    f = meta.get(key, {}).get('file')
    if f and os.path.exists(os.path.join(ASSETS, f)): return os.path.join(ASSETS, f), vin
    for ext in ('webm', 'ogv', 'mp4'):
        p = os.path.join(ASSETS, f'{key}.{ext}')
        if os.path.exists(p): return p, vin
    cuts = []
    for fn in os.listdir(os.path.join(ASSETS, 'cuts')):
        m = re.match(re.escape(key) + r'_([\d.]+)\.mp4$', fn)
        if m and float(m.group(1)) <= vin + 1e-6: cuts.append((float(m.group(1)), fn))
    if not cuts: raise FileNotFoundError(f'no cut of {key} covering {vin}')
    start, fn = max(cuts)
    return os.path.join(ASSETS, 'cuts', fn), vin - start

def clip_frames(key, t_in, dur, speed):
    """Frames of a video at 24 fps covering `dur` seconds of output at `speed` (0.5 = slow motion)."""
    ck = (key, t_in, dur, speed)
    if ck not in _vid_cache:
        src_dur = dur * speed + 0.2
        path, t_in = source_path(key, t_in)
        probe = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height',
                                '-of', 'csv=p=0', path], capture_output=True, text=True).stdout.strip().split()[0].split(',')
        w, h = int(probe[0]), int(probe[1])
        scale = min(1.0, 1600 / max(w, h))
        w2, h2 = int(w * scale) // 2 * 2, int(h * scale) // 2 * 2
        vf = f"setpts=PTS/{speed},fps={FPS},scale={w2}:{h2}:flags=bicubic"
        raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{t_in}', '-t', f'{src_dur}', '-i', path, '-vf', vf,
                              '-an', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
        n = len(raw) // (w2 * h2 * 3)
        _vid_cache[ck] = [Image.frombuffer('RGB', (w2, h2), raw[i * w2 * h2 * 3:(i + 1) * w2 * h2 * 3]) for i in range(n)]
    return _vid_cache[ck]

# ------------------------------------------------------------------ looks
def grade(a, look, t):
    """a: float32 HxWx3 in 0..1"""
    y = a[..., 0] * 0.299 + a[..., 1] * 0.587 + a[..., 2] * 0.114
    if look == 'bw':
        y = np.clip((y - 0.035) / 0.93, 0, 1)
        y = y + 0.22 * y * (1 - y) * (2 * y - 1) * -1  # gentle S
        y = np.clip(0.5 + (y - 0.5) * 1.16, 0, 1) ** 1.06
        return np.stack([y * 0.985, y * 0.99, y * 1.0], -1)
    if look == 'warm':  # colour archive: faded, warm, low saturation
        a = y[..., None] + (a - y[..., None]) * 0.72
        a = a * np.array([1.07, 1.0, 0.84], np.float32) + np.array([0.03, 0.02, 0.0], np.float32)
        return np.clip(0.5 + (a - 0.5) * 1.06, 0, 1)
    if look == 'mute':
        a = y[..., None] + (a - y[..., None]) * 0.45
        return np.clip(a * np.array([1.04, 1.0, 0.92], np.float32) + 0.015, 0, 1)
    if look == 'blue':
        a = y[..., None] + (a - y[..., None]) * 1.25
        shadow = (1 - y[..., None]) ** 2
        a = a * np.array([0.86, 0.98, 1.16], np.float32) + shadow * np.array([-0.01, 0.015, 0.06], np.float32)
        return np.clip(0.5 + (a - 0.5) * 1.1, 0, 1)
    if look == 'bluebw':  # monochrome with a cold blue cast
        y = np.clip(0.5 + (y - 0.5) * 1.15, 0, 1)
        return np.stack([y * 0.78, y * 0.9, np.clip(y * 1.08 + 0.02, 0, 1)], -1)
    return a

rng = np.random.default_rng(3)
GRAIN = [rng.standard_normal((FH // 2, FW // 2)).astype(np.float32) for _ in range(16)]
def grain(fi, amount):
    g = GRAIN[(fi * 7) % 16]
    g = np.repeat(np.repeat(g, 2, 0), 2, 1)[:FH, :FW]
    return g * amount

yy, xx = np.mgrid[0:FH, 0:FW].astype(np.float32)
VIGNETTE = 1 - 0.55 * np.clip(((xx - FW / 2) / (FW * 0.62)) ** 2 + ((yy - FH / 2) / (FH * 0.62)) ** 2, 0, 1) ** 1.3

_win_cache = {}
def window_masks(tw, th):
    key = (tw, th)
    if key not in _win_cache:
        y, x = np.mgrid[0:th, 0:tw].astype(np.float32)
        inner = 1 - 0.42 * np.clip(((x - tw / 2) / (tw * 0.6)) ** 2 + ((y - th / 2) / (th * 0.6)) ** 2, 0, 1) ** 1.6
        pad = int(160 * S)
        m = Image.new('L', (tw + 2 * pad, th + 2 * pad), 0)
        ImageDraw.Draw(m).rectangle([pad, pad, pad + tw, pad + th], fill=255)
        glow = np.asarray(m.filter(ImageFilter.GaussianBlur(46 * S)), np.float32) / 255
        _win_cache[key] = (inner[..., None], glow, pad)
    return _win_cache[key]

def cover_box(sw, sh, tw, th, z, cx, cy):
    ar = tw / th
    if sw / sh > ar: bh = sh; bw = sh * ar
    else: bw = sw; bh = sw / ar
    bw /= z; bh /= z
    x0 = min(max(cx * sw - bw / 2, 0), sw - bw); y0 = min(max(cy * sh - bh / 2, 0), sh - bh)
    return (x0, y0, x0 + bw, y0 + bh)

def shot_image(sh, t):
    """returns the shot's picture (PIL RGB) sized for its frame at time t"""
    p = min(max((t - sh['t0']) / (sh['t1'] - sh['t0']), 0), 1)
    mv = sh.get('move', (1, 1, .5, .5, .5, .5))
    e = ease(p) if sh.get('ease', True) else p
    z = mv[0] + (mv[1] - mv[0]) * e
    cx = mv[2] + (mv[4] - mv[2]) * e; cy = mv[3] + (mv[5] - mv[3]) * e
    if sh['frame'] == 'full': tw, th = FW, FH
    else: tw, th = int(sh['win'][0] * S) // 2 * 2, int(sh['win'][1] * S) // 2 * 2
    if sh['src'].startswith('v_'):
        frames = clip_frames(sh['src'], sh['vin'], sh['t1'] - sh['t0'], sh.get('speed', 1.0))
        src = frames[min(int((t - sh['t0']) * FPS), len(frames) - 1)]
    else:
        src = photo(sh['src'])
    box = cover_box(src.width, src.height, tw, th, z, cx, cy)
    if sh.get('flip'): src = src.transpose(Image.FLIP_LEFT_RIGHT)
    return src.transform((tw, th), Image.EXTENT, box, Image.BICUBIC), tw, th

def compose(sh, t, fi):
    img, tw, th = shot_image(sh, t)
    a = np.asarray(img, np.float32) / 255
    look = sh.get('look', 'bw')
    a = grade(a, look, t)
    bw = look in ('bw', 'bluebw')
    flick = 1 + (0.03 if bw else 0.012) * math.sin(fi * 2.3) * math.sin(fi * 0.71 + 1)
    a = a * flick * sh.get('gain', 1.0)
    canvas = np.zeros((FH, FW, 3), np.float32)
    if sh['frame'] == 'full':
        canvas = a * VIGNETTE[..., None]
    else:
        inner, glow, pad = window_masks(tw, th)
        a = a * inner
        cx = FW // 2 + int(sh.get('dx', 0) * S); cy = int(sh.get('cy', H // 2) * S)
        if bw:  # gate weave
            cx += int(round(math.sin(fi * 1.7) * 1.2 * S)); cy += int(round(math.cos(fi * 1.3) * 1.2 * S))
        x0, y0 = cx - tw // 2, cy - th // 2
        # halo: the picture's own light, blurred, around the window + a soft grey rim
        small = Image.fromarray((a * 255).astype(np.uint8)).resize((max(8, tw // 10), max(8, th // 10)), Image.BILINEAR)
        small = small.filter(ImageFilter.GaussianBlur(3))
        hal = np.asarray(small.resize((tw + 2 * pad, th + 2 * pad), Image.BILINEAR), np.float32) / 255
        halo = hal * glow[..., None] * 0.55 + glow[..., None] * 0.07
        gx0, gy0 = x0 - pad, y0 - pad
        sx0, sy0 = max(0, -gx0), max(0, -gy0)
        ex, ey = min(FW, gx0 + halo.shape[1]), min(FH, gy0 + halo.shape[0])
        canvas[max(gy0, 0):ey, max(gx0, 0):ex] += halo[sy0:sy0 + ey - max(gy0, 0), sx0:sx0 + ex - max(gx0, 0)]
        canvas[y0:y0 + th, x0:x0 + tw] = a
        canvas *= VIGNETTE[..., None] * 0.35 + 0.65
    amt = sh.get('grain', 0.05 if bw else 0.032)
    canvas += grain(fi, amt)[..., None] * (0.35 + 0.65 * np.clip(canvas, 0, 1))
    # fades
    fin, fout = sh.get('fade_in', 0), sh.get('fade_out', 0)
    k = 1.0
    if fin: k *= min(1, (t - sh['t0']) / fin)
    if fout: k *= min(1, (sh['t1'] - t) / fout)
    if sh.get('flash'): canvas = canvas * 0.4 + 0.75
    return np.clip(canvas * k, 0, 1), (x0, y0, tw, th) if sh['frame'] != 'full' else (0, 0, FW, FH)

# ------------------------------------------------------------------ text
_font_cache = {}
def font(kind, size):
    k = (kind, size)
    if k not in _font_cache:
        if kind == 'serif': f = ImageFont.truetype(FONT_SERIF, size)
        else:
            f = ImageFont.truetype(FONT_SANS, size); f.set_variation_by_axes([900])
        _font_cache[k] = f
    return _font_cache[k]

def draw_text(frame, tx, t, rect):
    p0, p1 = tx['t0'], tx['t1']
    if not (p0 <= t < p1): return frame
    fade = 4 / FPS
    alpha = min(1, (t - p0) / fade, (p1 - t) / fade) if tx.get('fade', True) else 1
    kind = tx['style']
    size = int(tx.get('size', 78 if kind == 'serif' else 140) * S)
    f = font(kind, size)
    text = tx['text'] if kind == 'serif' else tx['text'].upper()
    lay = Image.new('L', (FW, FH), 0); d = ImageDraw.Draw(lay)
    track = tx.get('track', -0.01) * size if kind == 'sans' else 0
    widths = [f.getlength(ch) + track for ch in text]
    tw = sum(widths) - track
    cx = (tx['x'] * S) if 'x' in tx else FW / 2 + tx.get('dx', 0) * S
    cy = (tx['y'] * S) if 'y' in tx else rect[1] + rect[3] * 0.80
    drift = (1 - min(1, (t - p0) / 0.5)) * 8 * S
    x = cx - tw / 2; y = cy - size * 0.62 + drift
    for ch, w in zip(text, widths):
        d.text((x, y), ch, font=f, fill=255); x += w
    m = np.asarray(lay, np.float32)[..., None] / 255
    sh = np.asarray(lay.filter(ImageFilter.GaussianBlur(10 * S)), np.float32)[..., None] / 255
    frame = frame * (1 - sh * 0.55 * alpha)
    col = np.array(tx.get('color', (1, 1, 1)), np.float32)
    return frame * (1 - m * alpha) + col * m * alpha

# ------------------------------------------------------------------ ending: typing an idea on the Prospect site
# The background is a real 2x capture of the site hero. Its two buttons are replaced by an idea field in the
# site's own style (Archivo, near-black field, orange #ff5a1f button); the camera eases in while someone types.
ORANGE = (255, 90, 31)
_site = {}
def site_base():
    if not _site:
        im = Image.open(SITE_IMAGE).convert('RGB')                       # 3840x2160
        im.paste(im.crop((1440, 1790, 2400, 1930)), (1440, 1590))        # clear the buttons (background patch from below)
        for x0, x1 in ((60, 640), (3140, 3800)):                         # clear the footer hints in the corners
            im.paste(im.crop((x0, 1900, x1, 1990)), (x0, 2040))
        _site['im'] = im
        f = ImageFont.truetype(FONT_SANS, 46); f.set_variation_by_axes([420]); _site['type'] = f
        g = ImageFont.truetype(FONT_SANS, 30); g.set_variation_by_axes([650]); _site['btn'] = g
    return _site

FIELD = (1180, 1592, 2250, 1724)   # x0, y0, x1, y1 in 2x site pixels
BUTTON = (2250, 1592, 2660, 1724)
CURSOR = [(0, 0), (0, 52), (13, 40), (23, 62), (32, 58), (22, 37), (40, 37)]

def site_ui(u):
    b = site_base(); im = b['im'].copy(); d = ImageDraw.Draw(im)
    # field
    d.rectangle(FIELD, fill=(13, 13, 13), outline=(70, 70, 70), width=2)
    times = typing_times(); n = sum(1 for x in times if x <= u)
    tx, ty = FIELD[0] + 44, (FIELD[1] + FIELD[3]) // 2
    if n == 0:
        d.text((tx, ty), 'Qual é a sua ideia?', font=b['type'], fill=(110, 110, 110), anchor='lm')
        cx = tx
    else:
        txt = IDEA[:n]
        d.text((tx, ty), txt, font=b['type'], fill=(245, 245, 245), anchor='lm')
        cx = tx + b['type'].getlength(txt) + 4
    typing = times[0] - 0.05 <= u <= times[-1] + 0.15
    if u > 0.4 and (typing or (u * 1.9) % 1 < 0.55) and u < CLICK_AT + 0.1:
        d.rectangle((cx, ty - 28, cx + 3, ty + 28), fill=(255, 255, 255))
    # button (pressed just after the click)
    pressed = CLICK_AT <= u < CLICK_AT + 0.14
    hover = CLICK_AT - 0.25 <= u < CLICK_AT + 0.6
    col = (214, 70, 20) if pressed else ((255, 112, 60) if hover else ORANGE)
    inset = 6 if pressed else 0
    d.rectangle((BUTTON[0] + inset, BUTTON[1] + inset, BUTTON[2] - inset, BUTTON[3] - inset), fill=col)
    d.text(((BUTTON[0] + BUTTON[2]) / 2 - 18, (BUTTON[1] + BUTTON[3]) / 2), 'COMEÇAR', font=b['btn'], fill=(14, 14, 14), anchor='mm')
    ax = (BUTTON[0] + BUTTON[2]) / 2 + 92; ay = (BUTTON[1] + BUTTON[3]) / 2
    d.line((ax - 16, ay, ax + 14, ay), fill=(14, 14, 14), width=4)
    d.line((ax + 2, ay - 12, ax + 15, ay), fill=(14, 14, 14), width=4); d.line((ax + 2, ay + 12, ax + 15, ay), fill=(14, 14, 14), width=4)
    # ripple after the click
    if CLICK_AT <= u < CLICK_AT + 0.45:
        r = 20 + (u - CLICK_AT) / 0.45 * 170; a = int(150 * (1 - (u - CLICK_AT) / 0.45))
        ring = Image.new('L', im.size, 0); ImageDraw.Draw(ring).ellipse((2575 - r, 1662 - r, 2575 + r, 1662 + r), outline=a, width=5)
        im.paste((255, 255, 255), (0, 0), ring)
    # mouse pointer gliding to the button
    if u >= 2.95:
        p = ease(min(1, (u - 2.95) / 0.5))
        px, py = 3200 + (2575 - 3200) * p, 2000 + (1662 - 2000) * p
        pts = [(px + x * 1.0, py + y * 1.0) for x, y in CURSOR]
        d.polygon(pts, fill=(255, 255, 255), outline=(0, 0, 0), width=3)
    return im

def site_frame(t, fi):
    u = t - SITE_AT
    z = 1.0 + 0.30 * ease(min(1, max(0, (u - 0.15) / 1.6))) + 0.06 * max(0, u - 1.75) / 2.5
    cy = 1080 + (1300 - 1080) * ease(min(1, max(0, (u - 0.15) / 1.6)))
    w, h = 3840 / z, 2160 / z
    x0 = 1920 - w / 2; y0 = min(max(cy - h / 2, 0), 2160 - h)
    im = site_ui(u).transform((FW, FH), Image.EXTENT, (x0, y0, x0 + w, y0 + h), Image.BICUBIC)
    a = np.asarray(im, np.float32) / 255
    a = a * (VIGNETTE[..., None] * 0.25 + 0.75) + grain(fi, 0.012)[..., None] * 0.6
    k = min(1, u / 0.35) * min(1, max(0, (SITE_LEN - u) / 0.4))
    return np.clip(a * k, 0, 1)

# ------------------------------------------------------------------ main loop
def frame_at(t, fi):
    if t >= LOGO_AT: return np.zeros((FH, FW, 3), np.float32)   # the logo clip is joined by tools/finish.sh
    if t >= SITE_AT: return site_frame(t, fi)
    act = [s for s in SHOTS if s['t0'] <= t < s['t1']]
    if not act: return np.zeros((FH, FW, 3), np.float32)
    sh = act[-1]
    f, rect = compose(sh, t, fi)
    for tx in TEXTS:
        if tx.get('only_without_sentence1') and os.path.exists(SENTENCE1_FILE): continue
        f = draw_text(f, tx, t, rect)
    return f

if args.stills:
    os.makedirs(os.path.join(ROOT, 'build', 'stills'), exist_ok=True)
    for ts in args.stills.split(','):
        t = float(ts); fi = int(t * FPS)
        Image.fromarray((frame_at(t, fi) * 255).astype(np.uint8)).save(os.path.join(ROOT, 'build', 'stills', f'{t:05.2f}.png'))
    sys.exit()

n0, n1 = int(args.t_from * FPS), int(args.t_to * FPS)
os.makedirs(os.path.dirname(args.out), exist_ok=True)
enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{FW}x{FH}', '-r', str(FPS),
                        '-i', '-', '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-pix_fmt', 'yuv420p', '-movflags', '+faststart',
                        args.out], stdin=subprocess.PIPE)
for fi in range(n0, n1):
    t = fi / FPS
    enc.stdin.write((frame_at(t, fi) * 255 + 0.5).astype(np.uint8).tobytes())
    if fi % 48 == 0: print(f'{t:5.1f}s', flush=True)
enc.stdin.close(); enc.wait()
print('video written', args.out)
