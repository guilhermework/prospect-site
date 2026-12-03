"""Download Commons files listed in sources.json into assets/, saving license metadata.
Images: the standard 1920px rendition. Videos: the best transcode <=1080p (or the original if small)."""
import json, sys, time, re, os, urllib.request, urllib.parse
sys.stdout.reconfigure(encoding='utf-8')
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
UA = {'User-Agent': 'ArchiveMontageScript/1.0 (documentary research)'}
def get(url):
    for k in range(4):
        try: return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=300).read()
        except urllib.error.HTTPError as e:
            if e.code != 429: raise
            time.sleep(45 + 30 * k)
def api(**p):
    p.update(action='query', format='json')
    return json.loads(get('https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(p)))
strip = lambda s: re.sub('<[^>]+>', '', s or '').strip()
src = json.load(open(os.path.join(ROOT, 'sources.json'), encoding='utf-8'))
meta_path = os.path.join(ROOT, 'assets', 'meta.json')
meta = json.load(open(meta_path, encoding='utf-8')) if os.path.exists(meta_path) else {}
for key, title in src.items():
    if key in meta and meta[key].get('file') and os.path.exists(os.path.join(ROOT, 'assets', meta[key]['file'])): continue
    if key in meta and not key.startswith(('v_', 'nasa')) and meta[key].get('file') is None and os.path.exists(os.path.join(ROOT, 'assets', key + '.jpg')): continue
    r = api(titles=title, prop='imageinfo|videoinfo', iiprop='url|size|mime|extmetadata', iiurlwidth=1920,
            viprop='derivatives', iiextmetadatafilter='LicenseShortName|LicenseUrl|Artist|DateTimeOriginal|ImageDescription|Credit')
    pg = next(iter(r['query']['pages'].values()))
    if 'imageinfo' not in pg: print('MISSING', key, title); continue
    ii = pg['imageinfo'][0]; m = ii.get('extmetadata', {}); g = lambda k: strip(m.get(k, {}).get('value', ''))
    if ii['mime'].startswith('image'):
        url = ii.get('thumburl') or ii['url']; ext = '.jpg' if ii['mime'] in ('image/jpeg', 'image/tiff') or 'thumburl' in ii else os.path.splitext(url)[1]
        ext = os.path.splitext(urllib.parse.urlparse(url).path)[1].lower() or ext
    else:
        ders = (pg.get('videoinfo') or [{}])[0].get('derivatives', [])
        cands = [d for d in ders if d.get('height', 0) and d['height'] <= 1080 and 'webm' in d.get('type', '')]
        cands.sort(key=lambda d: d['height'], reverse=True)
        url = cands[0]['src'] if cands and ii['height'] > 1080 else ii['url']
        ext = os.path.splitext(urllib.parse.urlparse(url).path)[1]
    fn = key + ext
    data = get(url)
    if data is None and url != ii['url']:
        url = ii['url']; ext = os.path.splitext(urllib.parse.urlparse(url).path)[1].lower(); fn = key + ext; data = get(url)
    if data is None: print('RATE-LIMITED', key); continue
    open(os.path.join(ROOT, 'assets', fn), 'wb').write(data)
    meta[key] = dict(file=fn, title=title, page=ii['descriptionurl'], download=url, mime=ii['mime'],
                     orig_size=f"{ii['width']}x{ii['height']}", license=g('LicenseShortName'), license_url=g('LicenseUrl'),
                     artist=g('Artist'), credit=g('Credit'), date=g('DateTimeOriginal'), description=g('ImageDescription')[:400])
    print(f"ok {key:14s} {len(data)/1e6:6.1f} MB  {meta[key]['license']}  {title}")
    json.dump(meta, open(meta_path, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    time.sleep(15)
