"""Original score + sound design + voice mix. Reads build/times.json (from render.mjs) and build/voice.wav.
Writes build/mix_voz.wav and build/mix_sem_voz.wav."""
import os, json, subprocess, wave
import numpy as np
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); B = os.path.join(R, 'build')
X = json.load(open(os.path.join(B, 'times.json'))); T = X['T']; CUT = X['CUT']; S4 = X['S4']; DUR = X['DURATION']
SR = 44100; N = int(DUR * SR); t = np.arange(N) / SR
rng = np.random.default_rng(5)
RT = lambda f: float(np.interp(f, [n[0] for n in X['NODES']], [n[1] for n in X['NODES']])) if f < 45 else f  # film time -> real time
curve = lambda *p: np.interp(t, [a for a, _ in p], [b for _, b in p])

def hz(n):
    k = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}[n[0]]; r = n[1:]
    if r[0] == 'b': k -= 1; r = r[1:]
    elif r[0] == '#': k += 1; r = r[1:]
    return 440 * 2 ** ((k + 12 * (int(r) + 1) - 69) / 12)

def filt(x, lo=None, hi=None):
    S = np.fft.rfft(x, axis=0); f = np.fft.rfftfreq(len(x), 1 / SR); m = np.ones_like(f)
    if lo: m /= 1 + (lo / np.maximum(f, 1)) ** 4
    if hi: m /= 1 + (f / hi) ** 4
    return np.fft.irfft((S.T * m).T, len(x), axis=0)

def verb(x, secs=2.8, mix=.3, seed=1):
    r = np.random.default_rng(seed); n = int(secs * SR); tt = np.arange(n) / SR; out = []
    for c in range(2):
        ir = filt(r.standard_normal(n) * np.exp(-tt * 6.9 / secs), 160, 5500); ir /= np.sqrt((ir ** 2).sum())
        L = 1 << (len(x) + n).bit_length()
        out.append(x[:, c] * (1 - mix) + np.fft.irfft(np.fft.rfft(x[:, c], L) * np.fft.rfft(ir, L), L)[:len(x)] * mix * 2)
    return np.stack(out, 1)

mus = np.zeros((N, 2)); dry = np.zeros((N, 2)); fx = np.zeros((N, 2))

def put(bus, x, at, gain=1., pan=0.):
    if x.ndim == 1: x = np.stack([x * np.cos((pan + 1) * np.pi / 4) * 1.41, x * np.sin((pan + 1) * np.pi / 4) * 1.41], 1)
    i = int(RT(at) * SR); s = max(0, -i); i = max(0, i); n = min(len(x) - s, N - i)
    if n > 0: bus[i:i + n] += x[s:s + n] * gain

def sample(name, peak=1., rate=1., cut=None, fadeout=.08):
    p = os.path.join(R, 'assets', 'sfx', name + '.mp3')
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-af', f'asetrate={int(SR*rate)},aresample={SR}' if rate != 1 else 'anull', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, 'f4').reshape(-1, 2).astype(float).copy()
    i = np.argmax(np.abs(x).max(1) > .02 * np.abs(x).max()); x = x[max(0, i - 60):]
    if cut: x = x[:int(cut * SR)]
    f = min(len(x), int(fadeout * SR)); x[-f:] *= np.linspace(1, 0, f)[:, None]
    return x / max(1e-6, np.abs(x).max()) * peak

def pad(notes, a, b, amp, att=1.2, rel=1.5, bright=900):
    return  # the music is now the track the client chose
    n = int((b - a + rel) * SR); tt = np.arange(n) / SR; e = np.minimum(1, tt / att) * np.clip((b - a + rel - tt) / rel, 0, 1) ** 1.5
    out = np.zeros((n, 2))
    for k, nm in enumerate(notes):
        f = hz(nm)
        for d, p in ((-.0028, -.6), (.0031, .6), (0, 0)):
            ph = rng.random() * 6.28; w = np.zeros(n)
            for h in range(1, 9): w += np.sin(2 * np.pi * f * (1 + d) * h * tt + ph * h) / h / (1 + (f * h / bright) ** 2)
            out += (w * e)[:, None] * np.array([1 - .5 * p, 1 + .5 * p]) * amp / len(notes)
    put(mus, out, a)

def boom(at, amp=.5, f0=70, f1=36, dec=1.4, bus=None):
    n = int(dec * 2 * SR); tt = np.arange(n) / SR; f = f1 + (f0 - f1) * np.exp(-tt * 14)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 3 / dec) + filt(rng.standard_normal(n), 40, 900) * np.exp(-tt * 30) * .5
    put(dry if bus is None else bus, x, at, amp)

def pluck(at, note, amp=.2, dec=.5, pan=0.):
    return
    n = int(dec * 3 * SR); tt = np.arange(n) / SR; f = hz(note)
    x = (np.sin(2 * np.pi * f * tt) + .45 * np.sin(2 * np.pi * f * 3.93 * tt) * np.exp(-tt * 18) + .15 * np.sin(2 * np.pi * f * 2 * tt)) * np.exp(-tt * 4 / dec)
    x[:60] *= np.linspace(0, 1, 60); put(mus, x, at, amp, pan)

_q = np.arange(int(.6 * SR)) / SR; boom_s = np.sin(2 * np.pi * np.cumsum(50 + 40 * np.exp(-_q * 30)) / SR) * np.exp(-_q * 12)
# ---- 1. tension: pedal, beating high cluster that climbs, accelerating heart; gated dead on the cut
c1 = CUT[1]; n = int(c1 * SR); tt = t[:n]; grow = (tt / c1) ** 1.6
x = .30 * np.sin(2 * np.pi * 36.7 * tt) + .22 * np.sin(2 * np.pi * 73.4 * tt + .6 * np.sin(2 * np.pi * .4 * tt)) + .08 * np.sin(2 * np.pi * 77.8 * tt) * grow
glide = 1 + .5 * grow
hi = sum(np.sin(2 * np.pi * np.cumsum(f * glide) / SR) for f in (622, 628.5, 659, 932)) * .018 * (.15 + grow * 1.6)
air = filt(rng.standard_normal(n), 900, 5000) * .05 * grow
s1 = np.stack([x + hi + air, x + hi * .8 + air[::-1] * grow], 1) * np.minimum(1, tt / .25)[:, None] * (.55 + .45 * grow)[:, None]
s1[-40:] *= np.linspace(1, 0, 40)[:, None]; # the first take is silent by request; s1 only returns in scene 5b
hb = sample('heartbeat-single', 1, .8)

# ---- 2. black
w = X['words2']
for k, a in enumerate(w[:2]): boom(a, .26, 60, 44, .5); put(fx, sample('typewriter-hit-soft', 1), a, .3)
put(fx, sample('pencil-write-short', 1, .85), w[2], .34); boom(w[2], .2, 60, 40, .5)
put(fx, sample('lock-quick', 1, .9), w[3], .3); boom(w[3], .42, 66, 36, 1.1)
pad(['D2', 'A2'], 6.2, 10, .16, 2.2, .6, 400)

# ---- 3. squares: each one is a note; the last one leaves the scale open until the piece fits
NOTES = ['D4', 'F4', 'A4', 'C5', 'D4', 'G4', 'A4', 'E5', 'F4', 'A4', 'C5', 'F5', 'G4', 'C5', 'E5', 'G5']
for k, a in enumerate(X['squares']): pluck(a, NOTES[k % 16], .12, .45, (k % 5 - 2) * .35); put(fx, sample('ui-select-click', 1, .6, .08, .04), a + .08, .05)
put(fx, sample('lock-quick', 1, 1.3), w[3] + .12, .12)
put(fx, sample('swoosh-slow', 1, .8), 9.3, .28); boom(10.0, .6, 85, 36, 1.2)
for k in range(9): put(fx, sample('paper-move-quick', 1, .9 + .05 * k, .3), X['flip'] + k * .045, .14)
put(fx, sample('swoosh-slow', 1, 1.2), X['flip'] + .25, .22)
pad(['D3', 'A3', 'E4'], 10, 15.2, .16, 1.5, 1, 700)
a0 = T['falta'] - .2
put(fx, sample('paper-slide', 1, .9), a0, .22)
for k, a in enumerate(X['bumps']): put(fx, sample('hit-weak', 1, 1.15), a, .34); pluck(a, ['Eb4', 'Ab4'][k], .15, .35)
put(fx, sample('swoosh-slow', 1, .9, 1.2), T['snap'] - .55, .13)
for k in range(8): pluck(T['snap'] - 1.0 + k * .12, 'E5', .03 + k * .009, .12)
put(fx, sample('lock-quick', 1), T['snap'], .5); boom(T['snap'], .5, 80, 37, 1.3)
for k, nm in enumerate(['D4', 'F4', 'A4', 'D5', 'A5']): pluck(T['snap'] + k * .07, nm, .16, 1.1, (k - 2) * .3)
pad(['D2', 'A2', 'D3', 'F3', 'A3', 'C4'], T['snap'], 18.7, .26, .25, .5, 1100)

# ---- 4. pulse, feed, stop, shutters
pad(['D3', 'F3', 'C4'], 19, S4['t1'] - .4, .17, .4, .4, 800)
put(fx, sample('swoosh-slow', 1), 19.05, .2)
for k in range(14): put(fx, sample('typewriter-hit-soft', 1, 1.5 + .4 * rng.random(), .07, .03), 19.22 + k * .048, .10)
put(fx, sample('whoosh-fast', 1, .9), 18.97, .2)
for a in X['flicks']: put(fx, sample('swoosh-quick', 1, 1.15), a - .02, .2)
for d in (.3, .42): put(fx, sample('ui-select-click', 1, .9, .08, .03), X['stop'] + d, .22)
put(fx, sample('camera-autofocus', 1), T['halt'] + .02, .3); boom(T['halt'] + .05, .5, 85, 38, .9)
put(fx, sample('air-woosh-deep', 1), T['outras'] - .3, .24)
for k, a in enumerate(X['quick']): put(fx, sample('camera-shutter-hard', 1, 1 + .03 * k, .2), a, .3 + .02 * k); boom(a, .16 + .02 * k, 90, 55, .18)
boom(S4['t1'], .6, 80, 34, 1.4); put(fx, sample('typewriter-hit-soft', 1), S4['t1'] + .16, .25)
boom(S4['t2'], .34, 70, 40, .8); put(fx, sample('swoosh-slow', 1, 1.1), S4['t2'] + .05, .22); put(fx, sample('sparkle-touch', 1, .8), S4['t2'] + .5, .1)
pad(['Bb1', 'F2', 'D3', 'A3'], S4['t2'], 27.1, .24, .5, .2, 700)

# ---- 5a. noise of ads, sucked into a point, then nothing
v = T['vista']
for k, a in enumerate(X['ads']):
    m = ['typewriter-hit-soft', 'paper-slice-quick', 'ui-popup-dry', 'paper-move-quick'][k % 4]
    put(fx, sample(m, 1, .85 + .4 * rng.random(), .35), a, .24 if k else .4); put(dry, boom_s[: int(.3 * SR)], a, .10)
n = int((RT(v + .36) - RT(27.2)) * SR); e = np.linspace(0, 1, n) ** 1.7
put(dry, filt(rng.standard_normal(n), 300, 3500) * e * .13 + np.sign(np.sin(2 * np.pi * np.cumsum(np.linspace(55, 110, n)) / SR)) * e * .05, 27.2)
suck = sample('air-woosh-deep', 1, 1.3)[::-1]; put(fx, suck, v + .38 - len(suck) / SR, .34); put(dry, np.sin(2 * np.pi * np.cumsum(np.geomspace(90, 1400, int(.36 * SR))) / SR) * np.linspace(0, 1, int(.36 * SR)) ** 2 * .12, v)
# ---- 5b. the clip returns: the same tension, cut again before contact
p0 = T['back']; c2 = T['cut2']; n2 = min(len(s1), int((RT(c2) - RT(p0)) * SR)); seg = s1[-n2:].copy(); seg[: int(.5 * SR)] *= np.linspace(0, 1, int(.5 * SR))[:, None]; put(dry, seg, p0, .85)
for k in range(5):
    a = p0 + .25 + (c2 - p0 - .4) * (k / 4) ** .8; put(dry, hb[: int((RT(c2) - RT(a)) * SR)], a, .34 + .06 * k)
q = T['t5']
boom(q, .45, 70, 40, .8); put(fx, sample('typewriter-hit-soft', 1), q + .42, .22)
boom(T['tx'], .4, 75, 38, .9); boom(T['tq'], .72, 90, 32, 2.2); put(fx, sample('swoosh-slow', 1, 1.1), T['tx'] - .15, .16)
pad(['D2', 'A2', 'D3', 'F#3', 'A3', 'E4'], T['tx'], 36.3, .36, .2, .8, 1400)
for k, nm in enumerate(['D4', 'F#4', 'A4', 'E5']): pluck(T['tq'] + .1 + k * .09, nm, .09, 1.2, (k - 1.5) * .4)
put(fx, sample('swoosh-slow', 1, .85), 36.1, .24)

# ---- 6. signature: blocks scatter, tremble, try once, fail, and close into the star
sp = T['spark']; bk = X['blocks']; st6 = T['seat']
boom(sp, .4, 80, 38, .9); put(fx, sample('gravel-fall-hit', 1, 1.2), sp, .16)
for k in range(16): put(fx, sample('lock-quick', 1, 1.2 + rng.random(), .1, .05), sp + .05 + rng.random() * .6, .07, 0)
n = int((RT(st6) - RT(sp + .7)) * SR); tt = np.arange(n) / SR; env6 = np.interp(tt, [0, .6, .9, 1.6, n / SR - .15, n / SR], [0, .5, .3, .7, 1, 0])
put(dry, filt(rng.standard_normal(n), 60, 420) * env6 * .42 * (.55 + .45 * np.sign(np.sin(2 * np.pi * 23 * tt))), sp + .7)
put(fx, sample('swoosh-slow', 1, 1.3), bk['t1'], .22); boom(bk['t2'], .35, 90, 50, .4); put(fx, sample('hit-weak', 1), bk['t2'], .3)
put(fx, sample('swoosh-quick', 1, .8), bk['t2'] + .03, .16); put(fx, sample('air-woosh-deep', 1, 1.2)[::-1], st6 - .55, .2)
put(fx, sample('lock-quick', 1, .9), st6, .5); boom(st6, .9, 85, 32, 2.4)
put(fx, sample('swoosh-slow', 1, 1.15), T['marca'] + .15, .13)

# ---- gates so the black moments are really silent
def gate(bus, a, b, f=.012):
    g = np.ones(N); g[(t >= RT(a)) & (t < RT(b))] = 0; k = int(f * SR); g = np.convolve(g, np.ones(k) / k, 'same'); bus *= g[:, None]
mus = verb(mus, 3, .34, 2); fx = verb(fx, 1.6, .16, 4)
for b in (mus, dry, fx): gate(b, 0, w[0] - .04)
for b in (mus, dry, fx): gate(b, v + .4, p0)
for b in (mus, dry, fx): gate(b, c2, q - .02)
# ---- music: the TikTok track. Starts after its spoken intro, on the question; its drop (18.99 s) opens scene 4
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(R, 'assets', 'music', 'tiktok.wav'), '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
trk = np.frombuffer(raw, 'f4').reshape(-1, 2).astype(float); BEAT = 60 / 79
def track(m0, a, b, fin, fout, gain):
    q = trk[int(m0 * SR): int((m0 + b - a) * SR)].copy(); k = max(1, int(fin * SR)); q[:k] *= np.linspace(0, 1, k)[:, None]; k = max(1, int(fout * SR)); q[-k:] *= np.linspace(1, 0, k)[:, None]
    i = int(a * SR); n = min(len(q), N - i); music[i:i + n] += q[:n] * gain
music = np.zeros((N, 2)); drop = RT(18.95); SOFT, LOUD = .42, .20
track(10 * BEAT, drop - 15 * BEAT, drop, .05, .01, SOFT)
track(25 * BEAT, drop, RT(v) + .05, .005, .04, LOUD)                 # hard stop when the ads vanish
x0 = RT(T['tq']); m0 = np.ceil((25 * BEAT + RT(v) - drop) / BEAT) * BEAT   # picks up where it stopped: the track never repeats
track(m0, x0, min(DUR, x0 + len(trk) / SR - m0), .005, 1.3, LOUD)
music *= curve((0, 1), (DUR - 1.5, 1), (DUR, 0))[:, None]
fx_bed = (dry + fx) * curve((0, 1), (DUR - 1.2, 1), (DUR, 0))[:, None]
bed = dry + fx
bed *= curve((0, 1), (DUR - 1.6, 1), (DUR, 0))[:, None]

wv = wave.open(os.path.join(B, 'voice.wav')); vo = np.frombuffer(wv.readframes(wv.getnframes()), '<i2') / 32768; vo = np.resize(np.pad(vo, (0, max(0, N - len(vo)))), N)
env = np.sqrt(np.convolve(vo ** 2, np.ones(int(.12 * SR)) / int(.12 * SR), 'same')); duck = np.clip(env / .05, 0, 1)
k = int(.2 * SR); duck = np.convolve(duck, np.ones(k) / k, 'same')
vv = filt(vo, 85); vst = verb(np.stack([vv, vv], 1), 1.1, .05, 9)

def save(x, name):
    x = np.tanh(x * 1.1) / np.tanh(1.1) if np.abs(x).max() > .9 else x
    raw = os.path.join(B, name + '_raw.wav'); o = wave.open(raw, 'wb'); o.setnchannels(2); o.setsampwidth(2); o.setframerate(SR)
    o.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes()); o.close()
    m = subprocess.run(['ffmpeg', '-hide_banner', '-i', raw, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=14:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
    j = json.loads(m[m.rindex('{'):m.rindex('}') + 1])
    gain = min(-14 - float(j['input_i']), 12)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', raw, '-af', f'volume={gain}dB,alimiter=limit=0.84:level=false:attack=3:release=60', '-ar', '48000', os.path.join(B, name + '.wav')], check=True)
    print(name, 'in', j['input_i'], 'gain', round(gain, 1))
print('music', [round(float(20 * np.log10(np.sqrt((music[int(a * SR):int(b * SR)] ** 2).mean()) + 1e-9)), 1) for a, b in ((11, 18), (22, 28), (44, 48))], 'voice', round(float(20 * np.log10(np.sqrt((vst[np.abs(vst).max(1) > .02] ** 2).mean()))), 1))
full = fx_bed * (1 - .35 * duck)[:, None] * .34 + music * (1 - .45 * duck)[:, None] * .85
save((full + vst * 1.15) * .72, 'mix_final')
save((fx_bed * (1 - .35 * duck)[:, None] * .34 + vst * 1.15) * .72, 'mix_sem_musica')
