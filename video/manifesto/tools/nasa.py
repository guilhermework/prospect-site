"""NASA Image and Video Library search: python tools/nasa.py "query" [video|image] [n]"""
import json, sys, urllib.request, urllib.parse
sys.stdout.reconfigure(encoding='utf-8')
q = sys.argv[1]; mt = sys.argv[2] if len(sys.argv) > 2 else 'video'; n = int(sys.argv[3]) if len(sys.argv) > 3 else 8
r = json.load(urllib.request.urlopen('https://images-api.nasa.gov/search?' + urllib.parse.urlencode(dict(q=q, media_type=mt))))
for it in r['collection']['items'][:n]:
    d = it['data'][0]
    print(f"{d['nasa_id']} | {d.get('date_created','')[:10]} | {d.get('center','')} | {d['title'][:70]} | {d.get('description','')[:120].replace(chr(10),' ')}")
