"""Archive video by streaming (no full downloads).
  python tools/vid.py meta                 -> add license metadata for every v_* in sources.json
  python tools/vid.py sheet KEY N [A B]    -> contact sheet of N frames between A and B seconds (360p stream)
  python tools/vid.py cut KEY START DUR    -> save assets/cuts/KEY_START.mp4 from the best <=1080p stream"""
import json, os, re, sys, subprocess, urllib.request, urllib.parse, time
sys.stdout.reconfigure(encoding='utf-8')
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
UA = 'ArchiveMontageScript/1.0 (documentary research)'
src = json.load(open(os.path.join(ROOT, 'sources.json'), encoding='utf-8'))
meta_path = os.path.join(ROOT, 'assets', 'meta.json'); meta = json.load(open(meta_path, encoding='utf-8'))
strip = lambda s: re.sub('<[^>]+>', '', s or '').strip()

def info(title):
    p = dict(action='query', format='json', titles=title, prop='imageinfo|videoinfo', viprop='derivatives|size',
             iiprop='url|size|mime|extmetadata', iiextmetadatafilter='LicenseShortName|LicenseUrl|Artist|DateTimeOriginal|ImageDescription|Credit')
    r = json.load(urllib.request.urlopen(urllib.request.Request('https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(p), headers={'User-Agent': UA})))
    return next(iter(r['query']['pages'].values()))

NASA = 'https://images-assets.nasa.gov/video/'
def nasa_files(nid):
    q = urllib.parse.quote(nid)
    files = json.load(urllib.request.urlopen(NASA + q + '/collection.json'))
    return {re.search(r'~(\w+)\.(?:mp4|mov)$', f).group(1): f.replace('http://', 'https://').replace(' ', '%20') for f in files if f.endswith(('.mp4', '.mov')) and '~' in f}

def streams(key):
    if src[key].startswith('nasa:'):
        f = nasa_files(src[key][5:])
        return f.get('small') or f.get('mobile'), f.get('large') or f.get('orig') or f.get('medium'), None, None
    pg = info(src[key]); vi = pg['videoinfo'][0]; ii = pg['imageinfo'][0]
    ders = {d.get('height'): d['src'] for d in vi['derivatives'] if d['type'].startswith('video/') and d.get('height')}
    low = next((d['src'] for d in vi['derivatives'] if d['type'].startswith('video/quicktime')), ii['url'])
    best = ii['url'] if ii['height'] <= 1080 else ders.get(1080) or ders.get(720) or ii['url']
    return low, best, vi.get('duration'), pg

cmd = sys.argv[1]
if cmd == 'meta':
    for key, title in src.items():
        if not key.startswith('v_') or key in meta: continue
        if title.startswith('nasa:'):
            nid = title[5:]; md = json.load(urllib.request.urlopen(NASA + urllib.parse.quote(nid) + '/metadata.json'))
            g = lambda *ks: next((str(md[k]) for k in ks if md.get(k)), '')
            meta[key] = dict(file=None, title=g('AVAIL:Title', 'XMP:Title'), nasa_id=nid, page='https://images.nasa.gov/details/' + urllib.parse.quote(nid),
                             license='Public domain (NASA media, not copyrighted; NASA usage guidelines)', artist=g('AVAIL:Center', 'XMP:Credit'),
                             date=g('AVAIL:DateCreated', 'XMP:DateCreated'), description=g('AVAIL:Description', 'XMP:Description')[:400])
            print('meta', key, meta[key]['title']); continue
        pg = info(title); ii = pg['imageinfo'][0]; m = ii.get('extmetadata', {}); g = lambda k: strip(m.get(k, {}).get('value', ''))
        meta[key] = dict(file=None, title=title, page=ii['descriptionurl'], download='streamed segments (see cuts/)', mime=ii['mime'],
                         orig_size=f"{ii['width']}x{ii['height']}", license=g('LicenseShortName'), license_url=g('LicenseUrl'),
                         artist=g('Artist'), credit=g('Credit'), date=g('DateTimeOriginal'), description=g('ImageDescription')[:400],
                         duration=pg['videoinfo'][0].get('duration'))
        print('meta', key, meta[key]['license']); time.sleep(1)
    json.dump(meta, open(meta_path, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
elif cmd == 'sheet':
    key, n = sys.argv[2], int(sys.argv[3])
    low, best, dur, _ = streams(key)
    if dur is None: dur = float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',low],capture_output=True,text=True).stdout)
    a = float(sys.argv[4]) if len(sys.argv) > 4 else 0; b = float(sys.argv[5]) if len(sys.argv) > 5 else dur - 1
    os.makedirs(os.path.join(ROOT, 'build', 'sheets'), exist_ok=True)
    tiles = []
    for i in range(n):
        t = a + (b - a) * i / max(1, n - 1)
        out = os.path.join(ROOT, 'build', 'sheets', f'_{i:02d}.png')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-user_agent', UA, '-ss', f'{t:.2f}', '-i', low, '-frames:v', '1',
                        '-vf', f"scale=320:-2,drawtext=text='{t:.1f}':x=6:y=6:fontsize=22:fontcolor=yellow:box=1:boxcolor=black", out])
        tiles.append(out); time.sleep(2)
    cols = 4
    lst = ''.join(f"-i {t} " for t in tiles)
    subprocess.run(f'ffmpeg -v error -y {lst} -filter_complex "' + ''.join(f'[{i}:v]' for i in range(len(tiles))) +
                   f'xstack=inputs={len(tiles)}:layout=' + '|'.join(f'{(i%cols)}_{(i//cols)}'.replace(f'{i%cols}_', ('0' if i%cols==0 else '+'.join(['w0']*(i%cols)))+'_').replace(f'_{i//cols}', '_'+('0' if i//cols==0 else '+'.join(['h0']*(i//cols)))) for i in range(len(tiles))) +
                   f'" {os.path.join(ROOT, "build", "sheets", key + ".png")}', shell=True)
    print('sheet', key, 'duration', dur)
elif cmd == 'cut':
    key, start, dur = sys.argv[2], float(sys.argv[3]), float(sys.argv[4])
    low, best, _, _ = streams(key)
    os.makedirs(os.path.join(ROOT, 'assets', 'cuts'), exist_ok=True)
    out = os.path.join(ROOT, 'assets', 'cuts', f'{key}_{start:g}.mp4')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-user_agent', UA, '-ss', f'{start}', '-i', best, '-t', f'{dur}', '-an',
                    '-c:v', 'libx264', '-crf', '12', '-preset', 'medium', '-pix_fmt', 'yuv420p', out], check=True)
    print('cut', out, os.path.getsize(out) // 1000, 'kB')
