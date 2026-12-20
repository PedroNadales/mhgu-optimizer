"""Generate factual crafting / reward / hitzone tables from MHGUDB-iOS.
Usage: python scripts/build-tools-data.py /path/to/mhgu.db
Source: https://github.com/JoeLago/MHGUDB-iOS (see NOTICE.md).
"""
import sqlite3,sys,json,collections,pathlib,re,unicodedata
root=pathlib.Path(__file__).resolve().parents[1]/'public/data'
db=sqlite3.connect(sys.argv[1])
def read(f):return json.loads((root/(f+'.json')).read_text())
def write(f,obj):(root/(f+'.json')).write_text(json.dumps(obj,ensure_ascii=False,separators=(',',':')),encoding='utf8')
def norm(s):return unicodedata.normalize('NFKC',s or '').casefold().replace('’',"'").strip()
manifest=read('manifest')
items={i:[es or en,en,t,sub] for i,en,es,t,sub in db.execute('select _id,name,name_es,type,sub_type from items')}
recipes=collections.defaultdict(lambda:collections.defaultdict(list))
for i,m,n,t in db.execute('select created_item_id,component_item_id,quantity,type from components order by _id'):
 if m in items and n>0:recipes[i][t].append([m,n])
needed=set()
def node(i,parent=0):
 r={k:[(m,n) for m,n in v if items[m][2]!='Weapon'] for k,v in recipes[i].items()};needed.update(m for a in r.values() for m,n in a)
 return [items[i][0],parent,r]
for p,n in manifest['armor'].items():
 rows=[x for k in range(n) for x in read(f'armor-{p}-{k}')]
 candidates=collections.defaultdict(list)
 for i,slot,df,sl in db.execute('select _id,slot,defense,num_slots from armor'):
  if slot==('Body' if p=='chest' else p.title()):candidates[norm(items[i][1])].append((i,df,sl))
 out={}
 for a in rows:
  matches=candidates[norm(a[2])]
  exact=[i for i,d,s in matches if d==a[3][0] and s==a[5]]
  if len(exact)==1 or len(matches)==1:
   i=exact[0] if len(exact)==1 else matches[0][0]
   out[str(a[0])]=node(i)
 write('farm-armor-'+p,out)
 print(p,len(out),len(rows))
dec={}
for a in read('decorations'):
 i=a[0]
 if i in items and norm(a[2])==norm(items[i][1]):dec[str(i)]=node(i)
write('farm-jewels',dec);print('jewels',len(dec))
parent={}; index=collections.defaultdict(list)
for i,p,w,atk in db.execute('select _id,parent_id,wtype,attack from weapons'):
 parent[i]=p or 0
 index[(norm(w),norm(items[i][1]),atk)].append(i)
for c in manifest['classes']:
 k=c['key']; typ=c['label'].replace('&','and')
 if k=='hunting_horn':typ='Hunting Horn'
 out={}; nodes={}
 rows=[w for j in range(c['chunks']) for w in read(f'weapon-{k}-{j}')]
 for w in rows:
  match=index[(norm(typ),norm(w[3]+' '+str(w[1])),w[4])]
  if len(match)!=1:continue
  i=match[0];out[f'{w[0]}:{w[1]}']=i
  while i and i not in nodes and i in parent:
   nodes[i]=node(i,parent[i]);i=parent[i]
 write('farm-weapon-'+k,{'map':out,'nodes':nodes});print(k,len(out),len(rows))
# Only materials referenced by equipment recipes; source records use numeric FK IDs.
write('farm-materials',{i:items[i][:2] for i in sorted(needed)})
monsters={i:[es or en,en] for i,en,es in db.execute('select _id,name,name_es from monsters')}
locations={i:es or en for i,en,es in db.execute('select _id,name,name_es from locations')}
quests={i:[es or en,en,h,r,s,locations.get(loc,'')] for i,en,es,h,r,s,loc in db.execute('select _id,name,name_es,hub,rank,stars,location_id from quests')}
monsterQuests=collections.defaultdict(list)
for m,q in db.execute('select monster_id,quest_id from monster_to_quest order by quest_id'):monsterQuests[m].append(q)
write('farm-reference',{'monsters':monsters,'locations':locations,'quests':quests,'monsterQuests':monsterQuests})
sources=collections.defaultdict(list)
for i,m,r,c,n,p in db.execute('select item_id,monster_id,rank,condition,stack_size,percentage from hunting_rewards'):
 if i in needed:sources[i].append(['h',m,r,c,n,p])
for i,q,slot,n,p in db.execute('select item_id,quest_id,reward_slot,stack_size,percentage from quest_rewards'):
 if i in needed:sources[i].append(['q',q,slot,n,p])
for i,l,r,a,s,n,p in db.execute('select item_id,location_id,rank,area,site,quantity,percentage from gathering'):
 if i in needed and n and p:sources[i].append(['g',l,r,a,s,n,p])
# Keep all listed sources, lazily load each shard.
buckets=[{} for _ in range(32)]
for i in needed:buckets[i%32][str(i)]=sources[i]
for i,b in enumerate(buckets):write('farm-sources-'+str(i),b)
zones=collections.defaultdict(list)
for m,b,*v in db.execute('select monster_id,body_part,cut,impact,shot,fire,water,thunder,ice,dragon from monster_damage order by _id'):
 if any(x is not None and x>=0 for x in v):zones[m].append([b,*v])
write('damage-monsters',[[i,*monsters[i],zones[i]] for i in sorted(zones) if i in monsters])
print('materials',len(needed),'monsters',len(zones),'sources',sum(map(len,sources.values())))
