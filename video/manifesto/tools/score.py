"""Original score + sound design + voice mix for the Prospect manifesto (numpy only).
Writes build/music.wav, build/sfx.wav, build/voice.wav and build/mix.wav (44.1 kHz stereo)."""
import os, subprocess, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from timeline import *

SR = 44100
N = int(DURATION * SR)
BUILD = os.path.join(ROOT, 'build'); os.makedirs(BUILD, exist_ok=True)
rng = np.random.default_rng(7)
t_all = np.arange(N) / SR

def hz(note):  # 'D2', 'Bb3', 'F#4'
    names = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
    n = names[note[0]]; rest = note[1:]
    if rest.startswith('b'): n -= 1; rest = rest[1:]
    elif rest.startswith('#'): n += 1; rest = rest[1:]
    return 440.0 * 2 ** ((n + 12 * (int(rest) + 1) - 69) / 12)

def curve(points, t=t_all):
    """piecewise-linear automation from [(time, value), ...]"""
    xs, ys = zip(*points)
    return np.interp(t, xs, ys)

def env_ar(n, a, r):
    e = np.ones(n)
    na, nr = int(a * SR), int(r * SR)
    if na: e[:na] = np.linspace(0, 1, na) ** 1.5
    if nr: e[-nr:] *= np.linspace(1, 0, nr) ** 1.5
    return e

def fft_filter(x, lo=None, hi=None):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    m = np.ones_like(f)
    if lo: m *= 1 / (1 + (lo / np.maximum(f, 1)) ** 4)
    if hi: m *= 1 / (1 + (f / hi) ** 4)
    return np.fft.irfft(X * m, len(x))

def reverb(x, secs=3.2, mix=0.35, seed=1):
    r = np.random.default_rng(seed)
    n = int(secs * SR); tt = np.arange(n) / SR
    out = []
    for ch in range(2):
        ir = r.standard_normal(n) * np.exp(-tt * 6.9 / secs)
        ir = fft_filter(ir, lo=120, hi=6000); ir[:int(0.012 * SR)] *= np.linspace(0, 1, int(0.012 * SR))
        ir /= np.sqrt((ir ** 2).sum())
        L = len(x) + n; nfft = 1 << (L - 1).bit_length()
        wet = np.fft.irfft(np.fft.rfft(x, nfft) * np.fft.rfft(ir, nfft), nfft)[:len(x)]
        out.append(x * (1 - mix) + wet * mix * 2.2)
    return np.stack(out, 1)

# ---------------------------------------------------------------- music
music = np.zeros(N)
bright = curve([(0, 380), (8.9, 700), (12, 900), (17.7, 1200), (21, 2600), (23.2, 1500), (30.4, 1800),
                (33.5, 3600), (35, 900), (36.1, 2400), (41, 1400)])

def pad(notes, t0, t1, amp, attack=1.2, release=1.4, voices=3, detune=0.006):
    i0, i1 = int(t0 * SR), min(N, int((t1 + release) * SR))
    tt = np.arange(i1 - i0) / SR
    e = env_ar(i1 - i0, attack, release) * amp
    cut = bright[i0:i1]
    sig = np.zeros(i1 - i0)
    for note in notes:
        f0 = hz(note)
        for v in range(voices):
            f = f0 * (1 + detune * (v - (voices - 1) / 2))
            ph = rng.uniform(0, 2 * np.pi)
            vib = 1 + 0.0015 * np.sin(2 * np.pi * (4.3 + 0.3 * v) * tt + ph)
            phase = 2 * np.pi * f * np.cumsum(vib) / SR + ph
            for k in range(1, 28):
                if f * k > 9000: break
                a = (1 / k) * np.exp(-(f * k) / cut)
                if a.max() < 1e-3: break
                sig += a * np.sin(k * phase)
    sig /= (len(notes) * voices)
    music[i0:i1] += sig * e

# harmony map (D minor, ends on F major add9 = something starting)
P = [
    (['D2', 'A2'], 0.0, 9.2, 0.55), (['D3', 'A3', 'E4', 'F4'], 0.6, 9.2, 0.30),
    (['Bb1', 'F2'], 8.9, 12.2, 0.6), (['Bb2', 'F3', 'C4', 'D4'], 8.9, 12.2, 0.34),
    (['G1', 'D2'], 12.0, 15.0, 0.55), (['G2', 'D3', 'Bb3', 'A4'], 12.0, 15.0, 0.32),
    (['Bb1', 'F2'], 14.9, 17.8, 0.55), (['Bb2', 'F3', 'D4', 'C5'], 14.9, 17.8, 0.32),
    # build 17.7 -> 23.2
    (['D2', 'A2'], 17.7, 19.2, 0.62), (['D3', 'F3', 'A3', 'E4'], 17.7, 19.2, 0.40),
    (['Bb1', 'F2'], 19.1, 20.6, 0.66), (['Bb2', 'D3', 'F3', 'C4'], 19.1, 20.6, 0.44),
    (['F1', 'C2'], 20.5, 21.95, 0.70), (['F2', 'C3', 'A3', 'G4'], 20.5, 21.95, 0.48),
    (['C2', 'G2'], 21.9, 23.3, 0.75), (['C3', 'G3', 'E4', 'D5'], 21.9, 23.3, 0.52),
    # under block 3
    (['D2', 'A2'], 23.2, 25.0, 0.55), (['D3', 'A3', 'F4', 'E5'], 23.2, 25.0, 0.34),
    (['Bb1', 'F2'], 24.9, 26.8, 0.55), (['Bb2', 'F3', 'D4', 'C5'], 24.9, 26.8, 0.34),
    (['F1', 'C2'], 26.7, 28.6, 0.55), (['F2', 'C3', 'A3', 'G4'], 26.7, 28.6, 0.34),
    (['C2', 'G2'], 28.5, 30.5, 0.58), (['C3', 'G3', 'E4', 'D5'], 28.5, 30.5, 0.36),
    # second peak, colour and blue
    (['Bb1', 'F2'], 30.4, 31.95, 0.68), (['Bb2', 'D3', 'F3', 'C4', 'D5'], 30.4, 31.95, 0.46),
    (['F1', 'C2'], 31.9, 33.5, 0.74), (['F2', 'C3', 'A3', 'G4', 'C5'], 31.9, 33.5, 0.52),
    (['C2', 'G2'], 33.4, 35.0, 0.74), (['C3', 'G3', 'E4', 'D5', 'G5'], 33.4, 35.0, 0.52),
    # the question: everything thins to a held D + low drone (never silent)
    (['D2'], 34.9, 36.2, 0.45), (['A4', 'D5'], 34.9, 36.2, 0.22),
    # answer: F major add9, opens and fades
    (['F1', 'C2'], 36.1, 42.4, 0.70), (['F2', 'C3', 'A3', 'G4', 'C5'], 36.1, 42.4, 0.50),
]
for notes, a, b, amp in P:
    pad(notes, a, b, amp, attack=0.35 if a in (36.1,) else 0.9, release=1.0 if b < 40 else 1.0)

# high shimmer / arpeggio (starts when the story opens up)
arp_tempo = 0.3125  # 96 bpm eighths
arp_chords = [(17.7, ['D5', 'A5', 'E5', 'F5']), (19.1, ['D5', 'F5', 'Bb5', 'C6']), (20.5, ['C5', 'F5', 'A5', 'G5']),
              (21.9, ['E5', 'G5', 'C6', 'D6']), (23.2, ['F5', 'A5', 'E5', 'D5']), (24.9, ['D5', 'F5', 'C6', 'Bb5']),
              (26.7, ['C5', 'F5', 'A5', 'G5']), (28.5, ['E5', 'G5', 'D6', 'C6']), (30.4, ['D5', 'F5', 'Bb5', 'C6']),
              (31.9, ['C5', 'F5', 'A5', 'G5']), (33.4, ['E5', 'G5', 'C6', 'D6']), (35.0, [])]
arp_amp = curve([(15.5, 0), (17.7, 0.05), (20, 0.10), (23, 0.13), (23.3, 0.06), (30.3, 0.07), (33, 0.14), (34.9, 0.1), (35.0, 0)])
arp = np.zeros(N)
tpos, k = 15.6, 0
while tpos < 35.0:
    notes = ['A4', 'D5', 'E5', 'A5']
    for c0, ch in arp_chords:
        if tpos >= c0 and ch: notes = ch
    f = hz(notes[k % 4]); i0 = int(tpos * SR); n = int(0.9 * SR); n = min(n, N - i0)
    tt = np.arange(n) / SR
    s = sum(np.sin(2 * np.pi * f * m * tt) / m ** 2 * (-1) ** ((m - 1) // 2) for m in (1, 3, 5))
    arp[i0:i0 + n] += s * np.exp(-tt * 7.5) * arp_amp[i0]
    tpos += arp_tempo; k += 1
# ping-pong-ish echoes
d = int(arp_tempo * 1.5 * SR)
arp_l = arp.copy(); arp_r = arp.copy()
arp_r[d:] += arp[:-d] * 0.45; arp_l[2 * d:] += arp[:-2 * d] * 0.3; arp_r[3 * d:] += arp[:-3 * d] * 0.18

# heartbeat pulse (low, felt more than heard)
pulse = np.zeros(N)
pulse_amp = curve([(11.9, 0), (12.0, 0.25), (17.6, 0.32), (19, 0.55), (23.1, 0.8), (23.25, 0.32), (30.3, 0.35), (32, 0.7),
                   (34.9, 0.75), (35.0, 0.0), (36.1, 0.0), (36.15, 0.6), (38.2, 0.3), (38.4, 0)])
beat = arp_tempo * 2
tpos = 12.0
while tpos < 38.4:
    i0 = int(tpos * SR); n = min(int(0.45 * SR), N - i0); tt = np.arange(n) / SR
    f = 46 + 40 * np.exp(-tt * 30)
    pulse[i0:i0 + n] += np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 9) * pulse_amp[i0]
    # double beat (heart) in the build
    tpos += beat if not (17.7 < tpos < 23.2 or 31.9 < tpos < 35) else beat / 2

music = music * curve([(0, 0.0), (1.6, 0.55), (8.9, 0.75), (17.7, 0.85), (21, 1.15), (23.0, 1.3), (23.3, 0.9),
                       (30.4, 1.0), (33.5, 1.3), (35.0, 0.9), (36.1, 1.15), (37.9, 0.85), (40.0, 0.75), (42.0, 0.5), (43.0, 0.0)])
stereo = reverb(music, 3.4, 0.42, seed=3)
stereo[:, 0] += arp_l * 0.9; stereo[:, 1] += arp_r * 0.9
stereo += reverb(arp, 2.6, 1.0, seed=5) * 0.35
stereo += pulse[:, None] * 0.8

# upbeat groove for the motivation montage (19.3-23.25 s): 120 bpm, 16th grid, kick / snare / hats
drums = np.zeros((N, 2))
def hit(sig, at, gain, pan=0.0):
    i0 = int(at * SR); n = min(len(sig), N - i0)
    if n <= 0: return
    drums[i0:i0 + n, 0] += sig[:n] * gain * (1 - max(pan, 0))
    drums[i0:i0 + n, 1] += sig[:n] * gain * (1 + min(pan, 0))
tk = np.arange(int(0.40 * SR)) / SR
kick = np.sin(2 * np.pi * np.cumsum(48 + 110 * np.exp(-tk * 38)) / SR) * np.exp(-tk * 8)
ts = np.arange(int(0.22 * SR)) / SR
snare = fft_filter(rng.standard_normal(len(ts)), lo=200, hi=7500) * np.exp(-ts * 24) + 0.4 * np.sin(2 * np.pi * 185 * ts) * np.exp(-ts * 30)
th = np.arange(int(0.05 * SR)) / SR
hat = fft_filter(rng.standard_normal(len(th)), lo=6500) * np.exp(-th * 110)
step = 0.125  # 16th notes at 120 bpm
k = 0
while True:
    t = 19.30 + k * step
    if t >= 23.25: break
    m = k % 16
    if m in (0, 6, 8): hit(kick, t, 0.42)
    if m in (4, 12): hit(snare, t, 0.20, pan=-0.12)
    if k % 2 == 0: hit(hat, t, 0.07 if m % 4 else 0.10, pan=0.3)
    k += 1
stereo += drums

# ---------------------------------------------------------------- sound design
sfx = np.zeros((N, 2))
def place(sig, at, gain=1.0, pan=0.0):
    i0 = int(at * SR); n = min(len(sig), N - i0)
    if sig.ndim == 1: sig = np.stack([sig * (1 - max(pan, 0)), sig * (1 + min(pan, 0))], 1)
    sfx[i0:i0 + n] += sig[:n] * gain

# projector / film texture under the black-and-white archive
proj = fft_filter(rng.standard_normal(N), lo=1500, hi=7000) * 0.02
clicks = np.zeros(N)
for tt in np.arange(0, DURATION, 1 / 18):
    i = int((tt + rng.uniform(0, 0.01)) * SR)
    if i < N - 200: clicks[i:i + 120] += rng.uniform(0.2, 1) * np.exp(-np.arange(120) / 18) * rng.choice([-1, 1])
clicks = fft_filter(clicks, lo=900, hi=5000) * 0.12
film = (proj + clicks) * curve([(0, 0), (2.3, 0.0), (2.6, 1.0), (8.9, 1.0), (9.2, 0.35), (12.0, 0.8), (17.7, 0.6),
                                (23.2, 0.9), (30.3, 0.8), (30.6, 0.0), (33.7, 0.0), (33.8, 0.9), (35.0, 0.0)])
sfx += np.stack([film, np.roll(film, 37)], 1) * 0.9

# space air: under the Earth shots
air = fft_filter(rng.standard_normal(N), lo=60, hi=700)
air /= np.abs(air).max()
air *= curve([(0, 0), (1.2, 0.10), (2.3, 0.05), (2.5, 0), (17.6, 0), (17.8, 0.06), (19.3, 0.0), (36.5, 0.0), (36.7, 0.09),
              (37.9, 0.04), (38.2, 0)])
sfx += np.stack([air, np.roll(air, 2000)], 1)

# rockets: Apollo 11 (8.9-12.0) and Artemis I (32.4-33.7)
brown = np.cumsum(rng.standard_normal(N)); brown -= np.convolve(brown, np.ones(4001) / 4001, 'same')
rumble = fft_filter(brown, lo=25, hi=220); rumble /= np.abs(rumble).max()
crackle = fft_filter(rng.standard_normal(N) * (rng.random(N) < 0.02), lo=300, hi=3000); crackle /= np.abs(crackle).max()
rk = curve([(8.85, 0), (9.0, 0.30), (10.5, 0.42), (11.8, 0.30), (12.05, 0.0), (32.35, 0), (32.45, 0.36), (33.6, 0.30), (33.75, 0)])
sfx += np.stack([rumble * rk + crackle * rk * 0.25, np.roll(rumble, 300) * rk + np.roll(crackle, 900) * rk * 0.25], 1)

# whooshes on the cut bursts
for b in BURSTS:
    n = int(0.75 * SR); w = rng.standard_normal(n)
    tt = np.arange(n) / SR
    lo_band = fft_filter(w, lo=200, hi=1200); hi_band = fft_filter(w, lo=1500, hi=7000)
    x = np.clip(tt / 0.55, 0, 1)
    s = (lo_band * (1 - x) + hi_band * x) * np.sin(np.pi * np.clip(tt / 0.62, 0, 1)) ** 2
    s /= np.abs(s).max()
    place(np.stack([s, np.roll(s, 400)], 1), b - 0.32, 0.07)

# sub impacts (+ a short reverse swell into each)
for at in IMPACTS:
    n = int(1.8 * SR); tt = np.arange(n) / SR
    f = 38 + 55 * np.exp(-tt * 18)
    boom = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 2.6)
    boom += fft_filter(rng.standard_normal(n), hi=900) * np.exp(-tt * 40) * 0.25
    place(boom, at, 0.12 if at != LOGO_AT else 0.10)
    m = int(0.9 * SR); sw = fft_filter(rng.standard_normal(m), lo=400, hi=5000) * (np.linspace(0, 1, m) ** 3)
    place(np.stack([sw, sw[::-1][::-1]], 1), at - 0.9, 0.035)

# typing on the site: a soft key per character, then the mouse click and a short whoosh into the logo
for i, u in enumerate(typing_times()):
    n = int(0.03 * SR); tt = np.arange(n) / SR
    key = fft_filter(rng.standard_normal(n), lo=1800, hi=9000) * np.exp(-tt * 260)
    key += np.sin(2 * np.pi * (180 + rng.uniform(-20, 20)) * tt) * np.exp(-tt * 120) * 0.6
    key /= np.abs(key).max()
    place(key, SITE_AT + u, rng.uniform(0.035, 0.05) * (0.7 if IDEA[i] == ' ' else 1.0), pan=rng.uniform(-0.15, 0.15))
for dt, g in ((0.0, 0.06), (0.085, 0.04)):
    n = int(0.02 * SR); tt = np.arange(n) / SR
    clk = fft_filter(rng.standard_normal(n), lo=2500, hi=10000) * np.exp(-tt * 400)
    place(clk / np.abs(clk).max(), SITE_AT + CLICK_AT + dt, g)
n = int(0.6 * SR); tt = np.arange(n) / SR
wh = fft_filter(rng.standard_normal(n), lo=500, hi=6000) * np.sin(np.pi * tt / 0.6) ** 2
place(np.stack([wh, np.roll(wh, 300)], 1) / np.abs(wh).max(), LOGO_AT - 0.45, 0.06)

# ---------------------------------------------------------------- voice
def load(path, start=None, end=None):
    cmd = ['ffmpeg', '-v', 'error']
    if start is not None: cmd += ['-ss', f'{start}', '-to', f'{end}']
    cmd += ['-i', path, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-']
    return np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, np.float32).astype(float)

voice = np.zeros(N)
def put_voice(x, at):
    x = x.copy(); f = int(0.02 * SR); x[:f] *= np.linspace(0, 1, f); x[-int(0.06 * SR):] *= np.linspace(1, 0, int(0.06 * SR))
    i0 = int(at * SR); voice[i0:i0 + len(x)] += x[:N - i0]
for v in VOICE:
    put_voice(load(NARRATION_MP3, *v['src']), v['at'])
if os.path.exists(SENTENCE1_FILE):
    s1 = load(SENTENCE1_FILE)
    nz = np.nonzero(np.abs(s1) > 0.01)[0]; s1 = s1[max(0, nz[0] - 800): nz[-1] + 2000]
    put_voice(s1, SENTENCE1_AT)
    print(f'sentence 1 placed: {len(s1)/SR:.2f}s')
voice *= 0.9 / np.abs(voice).max()
v_st = reverb(voice, 1.1, 0.07, seed=9)

# archive quotes: band-limited like old broadcast audio, levelled a little under the narrator
loud_rms = lambda x: np.sqrt((x[np.abs(x) > 0.1 * np.abs(x).max()] ** 2).mean())
quotes = np.zeros(N)
for q in QUOTES:
    parts = []
    for i, (a_, b_) in enumerate(q['segs']):
        x = load(os.path.join(QUOTE_DIR, q['id'] + '.ogg'), a_, b_)
        f = int(0.03 * SR); x[:f] *= np.linspace(0, 1, f); x[-int(0.08 * SR):] *= np.linspace(1, 0, int(0.08 * SR))
        parts.append(x)
        if i < len(q['segs']) - 1: parts.append(np.zeros(int(q.get('gap', 0.3) * SR)))
    x = fft_filter(np.concatenate(parts), lo=140, hi=6500)
    x *= loud_rms(voice) / loud_rms(x) * 0.85
    x = np.tanh(x * 1.6) / 1.6
    i0 = int(q['at'] * SR); quotes[i0:i0 + len(x)] += x[:N - i0]
q_st = reverb(quotes, 1.4, 0.12, seed=13)

# duck music under the voice (about -6 dB)
env = np.convolve(np.abs(voice) + np.abs(quotes), np.ones(int(0.25 * SR)) / int(0.25 * SR), 'same')
env = np.clip(env / (env.max() * 0.25), 0, 1)
env = np.convolve(env, np.ones(int(0.18 * SR)) / int(0.18 * SR), 'same')
duck = 1 - 0.5 * env

music_st = stereo * duck[:, None]
music_st *= 0.42 / np.abs(music_st).max()
sfx *= 1.0
mix = music_st + sfx + v_st * 0.95 + q_st * 0.95
# the brand's own logo animation sound, matched to the loudest music passage of the film (30.4-35 s)
raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{LOGO_IN}', '-t', f'{LOGO_LEN}', '-i', LOGO_CLIP, '-ac', '2', '-ar', str(SR),
                      '-f', 'f32le', '-'], capture_output=True, check=True).stdout
logo_a = np.frombuffer(raw, np.float32).reshape(-1, 2).astype(float)
rms = lambda x: np.sqrt((x ** 2).mean() + 1e-12)
ref = rms(mix[int(30.4 * SR):int(35 * SR)])
loud = np.sort([rms(logo_a[i:i + SR // 2]) for i in range(0, len(logo_a) - SR // 2, SR // 4)])[-4:].mean()
i0 = int(LOGO_AT * SR); n = min(len(logo_a), N - i0)
mix[i0:i0 + n] += logo_a[:n] * (ref / loud) * 1.1
mix *= 0.89 / np.abs(mix).max()

def wav(name, x):
    x = np.clip(x, -1, 1).astype(np.float32)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-',
                    '-c:a', 'pcm_s16le', os.path.join(BUILD, name)], input=x.tobytes(), check=True)
wav('music.wav', music_st); wav('sfx.wav', sfx); wav('voice.wav', v_st); wav('mix.wav', mix)
print('audio written')
