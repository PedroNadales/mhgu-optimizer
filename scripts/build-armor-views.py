"""Generate link-only armor reference index from TheLeggestOne/monster-hunter-leggest-compendium.
Usage: python scripts/build-armor-views.py /path/to/compendium
Exact English name matching only; ambiguous render sets are not guessed.
"""
import json,re,sys,unicodedata
from pathlib import Path
from collections import defaultdict
root=Path(__file__).resolve().parents[1]/'public/data'
src=Path(sys.argv[1])/'data'
def load(p): return json.loads(p.read_text())
def norm(s):return unicodedata.normalize('NFKC',s).replace('’',"'").replace('‘',"'").strip().lower()
ids=defaultdict(set)
for e in load(src/'raw/mhgu/armors/_index.json')['entries']:ids[norm(e['name'])].add(e['id'])
for skill in load(src/'normalized/mhgu/skill-to-sources.json').values():
    for a in skill.get('armorPieces',[]):ids[norm(a['pieceName'])].add(a['armorId'])
models=defaultdict(dict)
for a in load(src/'normalized/mhgu/kiranico-assets.json')['assets']:
    if a['kind']!='armor-render':continue
    match=re.search(r'/([mf])_armor(\d+)_rotate\.png$',a['sourceUrl'])
    if match:models[a['entityRef']['id']][match[1]]=match[2]
lookup={}
for name,keys in ids.items():
    choices=sorted(i for i in keys if i in models)
    if choices and len({(models[i].get('m',''),models[i].get('f','')) for i in choices})==1:
        lookup[name]=choices[0]
out={'sets':{},'parts':defaultdict(dict)}
for f in sorted(root.glob('armor-*-*.json')):
    part=f.stem.split('-')[1]
    for a in load(f):
        i=lookup.get(norm(a[2]))
        if i:
            out['sets'][i]=[models[i].get('m',''),models[i].get('f','')]
            out['parts'][part][str(a[0])]=i
(root/'armor-views.json').write_text(json.dumps(out,ensure_ascii=False,separators=(',',':'))+'\n')
print(sum(map(len,out['parts'].values())), 'pieces linked')
