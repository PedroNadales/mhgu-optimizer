"""Generate compact numeric comparison data from the local source snapshot.
Source: ArmoredRaven17/mhgu-set-builder, already documented in NOTICE.md.
This is a regression reference, not an independent verification against the game.
Usage: python scripts/build-audit-reference.py [path-to-reference/data]
"""
import json,pathlib,sys
root=pathlib.Path(__file__).resolve().parents[1]
src=pathlib.Path(sys.argv[1]) if len(sys.argv)>1 else root.parent/'reference/data'
manifest=json.loads((root/'public/data/manifest.json').read_text())
out={}
for c in manifest['classes']:
 k=c['key']; data=json.loads((src/'weapons'/f'{k}.json').read_text())['byId']
 out[k]={}
 for id,levels in data.items():
  values={}
  for a in levels:
   raw,aff,slots,df=(a.get('raw',0),a.get('aff',0),a.get('slots',0),a.get('def',0))
   # All four integers preserved, not hash based, and each level explicitly keyed.
   assert 0<=raw<10000 and -100<=aff<=100 and 0<=slots<=3 and 0<=df<100
   values[str(a['lv'])]=raw*1000000+(aff+100)*1000+slots*100+df
  out[k][id]=values
(root/'public/data/audit-weapon-reference.json').write_text(json.dumps(out,separators=(',',':'))+'\n')
