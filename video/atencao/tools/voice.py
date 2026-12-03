"""Narration. voice/completa.mp3 is one take with every line. Splits it into the lines of narration.json, trims long
pauses, speeds it up slightly, places the lines on the real timeline and writes build/voice.wav + build/cues.json."""
import json, os, re, subprocess, sys, unicodedata, wave
import numpy as np
sys.stdout.reconfigure(encoding='utf8')
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); B = os.path.join(R, 'build'); SR = 44100
TEMPO, GAP, BEAT, B0 = 1.08, .34, 60 / 79, 5.3
plain = lambda s: re.sub(r'[^a-z]', '', unicodedata.normalize('NFD', s.lower()).encode('ascii', 'ignore').decode())
def wav(src, af, dst):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-af', af, '-ar', str(SR), '-ac', '1', dst], check=True)
    w = wave.open(dst); return np.frombuffer(w.readframes(w.getnframes()), '<i2') / 32768
src = os.path.join(R, 'voice', 'completa.mp3'); a = wav(src, 'loudnorm=I=-18:TP=-2', os.path.join(B, 'full.wav'))
from faster_whisper import WhisperModel
segs, _ = WhisperModel('small', device='cpu', compute_type='int8', cpu_threads=4).transcribe(src, language='pt', word_timestamps=True)
W = [(w.word.strip().lower().strip('.,:?!…'), float(w.start), float(w.end)) for s in segs for w in s.words]
marks = ['porquevoce', 'sabepor', 'eeisso', 'aparecerqualquer', 'percebeuvoce', 'visibilidade', 'naprospect']; scenes = [2, 3, 4, 5, 7, 8, 6]
idx = []; p = 0
for m in marks:
    p = next(i for i in range(p, len(W)) if plain(''.join(x[0] for x in W[i:i + 3])).startswith(m)); idx.append(p)
idx.append(len(W))
lines = []
for k, sc in enumerate(scenes):
    ws = W[idx[k]:idx[k + 1]]; pieces, t = [], 0.; out = []
    cur = max(0, ws[0][1] - .05); cs = cur
    for i, (w, s, e) in enumerate(ws):
        out.append([w, t + s - cs, t + e - cs])
        if i + 1 < len(ws) and ws[i + 1][1] - e > GAP:  # cut the middle of the pause
            end, nxt = e + GAP * .55, ws[i + 1][1] - GAP * .45
            if nxt > end: pieces.append((cs, end)); t += end - cs; cs = nxt
    pieces.append((cs, min(len(a) / SR, ws[-1][2] + .22)))
    au = np.zeros(0)
    for s, e in pieces:
        q = a[int(s * SR):int(e * SR)].copy(); f = int(.02 * SR); q[:f] *= np.linspace(0, 1, f); q[-f:] *= np.linspace(1, 0, f); au = np.concatenate([au, q])
    raw = os.path.join(B, 'l.wav'); o = wave.open(raw, 'wb'); o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes((np.clip(au, -1, 1) * 32767).astype('<i2').tobytes()); o.close()
    au = wav(raw, f'atempo={TEMPO}', os.path.join(B, f'line{k+1}.wav'))
    lines.append((sc, au, [[w, s / TEMPO, e / TEMPO] for w, s, e in out]))
end = 0; place = []
bt = lambda n: B0 + n * BEAT
cut3 = cut4 = cut5 = None; out = np.zeros(SR * 70); cues = []
for sc, au, ws in lines:
    up = lambda x: B0 + np.ceil((x - B0) / BEAT) * BEAT
    if sc == 2: st = B0 + .5
    elif sc == 3: st = up(end + .9) + .3          # scene cuts land on beats of the track
    elif sc == 4: st = bt(20) + .25; assert st > end + 1.2, (st, end)  # the drop (beat 20) opens scene 4
    elif sc == 5: st = up(end + .9) + .25
    elif sc == 7: st = end + .85
    elif sc == 8: st = end + .3
    else: st = end + 1.5
    out[int(st * SR):int(st * SR) + len(au)] += au; end = st + len(au) / SR
    cues.append(dict(line=sc, start=round(st, 3), end=round(end, 3), words=[[w, round(st + s, 3), round(st + e, 3)] for w, s, e in ws]))
    print(sc, round(st, 2), round(end, 2), ' '.join(f'{w}@{st+s:.2f}' for w, s, e in ws))
out = out[:int((end + 6) * SR)]
w = wave.open(os.path.join(B, 'voice.wav'), 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(out, -1, 1) * 32767).astype('<i2').tobytes()); w.close()
json.dump(cues, open(os.path.join(B, 'cues.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
