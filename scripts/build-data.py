"""Generate compact factual equipment tables; source input is described in NOTICE.md."""
import pathlib,json,csv,collections
ROOT=pathlib.Path(__file__).resolve().parents[2]
src=ROOT/'reference/data'; ath=ROOT/'reference/athena/Run/Data'; dest=ROOT/'mhgu-optimizer/public/data'
dest.mkdir(exist_ok=True,parents=True)
def load(k): return json.loads((src/(k+'.js')).read_text().split(' = ',1)[1].rstrip(';\n'))
def lines(p):return p.read_text(encoding='utf-8-sig').splitlines()
def localized(k):
 a=lines(ath/'Languages/English'/(k+'.txt'));b=lines(ath/'Languages/Español'/(k+'.txt'))
 assert len(a)==len(b),(k,len(a),len(b))
 return dict(zip(a,b))
def write(name,obj):
 (dest/name).write_text(json.dumps(obj,ensure_ascii=False,separators=(',',':')),encoding='utf-8')
def norm(s):return s.casefold().replace('’',"'").strip()
def rows(p):
 return [r for r in csv.reader(lines(p)) if r and r[0] and not r[0].startswith('#')]
s=load('skills'); names=localized('skills'); en=lines(ath/'Languages/English/skills.txt'); # first block is skill trees, followed by activation names
act=en[en.index('')+1:]; descriptions=lines(ath/'Languages/Español/skill_descriptions.txt')
# Description block starts with Torso Up, then the activation entries in same order.
desc={k:v.strip() for k,v in zip(act,descriptions[1:])}
# descriptions are authored by upstream MIT Athena project; confirm alignment.
print('description check',desc.get('Weakness Exploit'),desc.get('Artillery Novice'))
skills={k:{'n':names.get(v,v),'en':v,'active':[[p,names.get(a,a),desc.get(a) or d] for p,a,d in s['active'].get(k,[])]} for k,v in s['trees'].items()}
write('skills.json',{'skills':skills,'souls':load('souls')})
# Japanese ability to actual game skill ID by the ordered first block in Athena's skills table.
jp=[]
for r in rows(ath/'skills.txt'):
 if r[1] not in jp:jp.append(r[1])
# English tree block starts ordered by matching IDs with exceptions at end; match by order and name.
tree_en=en[:en.index('')]
print('tree count',len(jp),len(tree_en),jp[:4],tree_en[:4])
# JP first-seen order typically follows the English skill tree list; map using language order of skill entries.
rawskills=rows(ath/'skills.txt')
jp_map={}
for r,e in zip(rawskills,act):
 # compare English activation-name corresponding ID via database; match even with minor language spelling differences using tree index fallback.
 matches=[int(k) for k,v in s['active'].items() if any(a==e and p==int(r[2]) for p,a,_ in v)]
 if len(matches)==1:jp_map[r[1]]=matches[0]
# Known order from Athena translation files
for j,e in zip(jp,tree_en):
 k=next((int(k) for k,v in s['trees'].items() if v==e),None)
 if k is not None and j not in jp_map:jp_map[j]=k
print('mapped',len(jp_map))
armor=load('armor')
for pos,data in armor.items():
 namefile='body' if pos=='chest' else pos; es=localized(namefile)
 out=[]
 for id,a in data.items():
  # save equipment id is source key; no cosmetic assets or flavor text.
  out.append([int(id),es.get(a['n'],a['n']),a['n'],a['def'],a['res'],a['slots'],a['sk'],a['rar'],a['cls'],a['gender'],a.get('hub',99),a.get('vil',99),int(a.get('andF',False))])
 # chunk by ~150 pieces, separate pages to keep remote blobs manageable
 for i in range(0,len(out),150):write(f'armor-{pos}-{i//150}.json',out[i:i+150])
# Decoration availability, names and crafting ingredients from Athena as factual tables.
decos=load('decos'); es=localized('decorations'); en_dec=lines(ath/'Languages/English/decorations.txt'); decr=rows(ath/'decorations.txt')
avail={n:r for n,r in zip(en_dec,decr)}
dec=[]
for k,v in decos.items():
 r=avail.get(v['n']); dec.append([int(k),es.get(v['n'],v['n']),v['n'],v['slots'],v['sk'],v['rar'],int(r[3]) if r else 99,int(r[4]) if r else 99,int(r[5]) if r else 0])
write('decorations.json',dec)
# Charm generation tables: preserve ordering and numeric ranges.
charm={}
for t in ['mystery','shining','ancient','enduring']:
 obj={}
 for key in ['skill1','skill2','slots']:
  p=ath/'Charm Generation'/f'{t}_{key}.csv'
  if not p.exists(): obj[key]=[];continue
  rr=rows(p)
  if key=='slots':obj[key]=[[int(v) for v in x] for x in rr if x[0].isdigit()]
  else:
   obj[key]=[[jp_map[x[0]],int(x[1]),int(x[2])] for x in rr if x[0] in jp_map and x[1].lstrip('-').isdigit()]
   print(t,key,len(obj[key]),'vs',sum(1 for x in rr if len(x)>1 and x[1].lstrip('-').isdigit()))
 charm[t]=obj
write('charms.json',charm)
weap=load('weapons')
translations={'Cera Cediment':'Sedimento cerámico','Cera Strongarm':'Arma cerámica','Diablos Strongarm':'Arma del diablo','Rathflame Ubernova':'Supernova ígnea','Hellsire Blade':'Filo del padre ígneo','Hellspawn Blade':'Filo de hijo ígneo','Adoration Unwound':'Adoración disipada','Fugitive Hours':'Tiempo fugaz','Red-Clad Rebellion':'Rebelión escarlata','Vankrom Voltblade':'Hacha voltio Vankrom','Lagia Storm':'Tormenta de Lagia','Vankrom Blade':'Filo de Vankrom',"Daora's Worldbearer":'Portamundo de Daora',"Daora's Casca":'Casca de Daora',"Daora's Thwartoise":'Tortuga de Daora','Sealed Dragonveil':'Velo dragón sellado','Vermilion Veil':'Velo bermejo','Draconic Veil':'Velo dragónico'}
for w in weap['classes']:
 k=w['key']; ww=json.loads((src/'weapons'/f'{k}.json').read_text())
 flattened=[]
 extra={}
 for id,levels in ww['byId'].items():
  for a in levels:
   if a.get('x') and set(a['x'])!={'phial'}:extra[f'{id}:{a["lv"]}']=a['x']
   flattened.append([int(id),a['lv'],translations.get(a['n'],a['n']),a['n'],a.get('raw',0),a.get('aff',0),a.get('slots',0),a.get('def',0),a.get('ele',[]),a.get('sh',[]),a.get('x',{}).get('phial',''),a.get('rar',0)])
 if extra:write(f'extra-{k}.json',extra)
 for i in range(0,len(flattened),200):write(f'weapon-{k}-{i//200}.json',flattened[i:i+200])
write('manifest.json',{'armor':{p: (len(x)+149)//150 for p,x in armor.items()},'classes':[{**w,'chunks':len(list(dest.glob(f"weapon-{w['key']}-*.json")))} for w in weap['classes']]})
print('armor',sum(len(a) for a in armor.values()),'decorations',len(dec),'skills',len(skills),'files',len(list(dest.glob('*.json'))))
