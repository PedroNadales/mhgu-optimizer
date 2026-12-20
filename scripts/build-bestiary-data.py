"""Generate monster catalogue and recipe constraints from MHGUDB-iOS.
Usage: python scripts/build-bestiary-data.py mhgu.db github-tree.json
The second argument is the public recursive repository tree, used solely to
verify external icon paths. No image assets or narrative text are copied.
"""
import sqlite3,sys,json,collections,pathlib
root=pathlib.Path(__file__).resolve().parents[1]/'public/data'
db=sqlite3.connect(sys.argv[1])
tree=json.load(open(sys.argv[2]))
paths={x['path'] for x in tree['tree']}
def write(name,obj):(root/(name+'.json')).write_text(json.dumps(obj,ensure_ascii=False,separators=(',',':')),encoding='utf8')
def read(name):return json.loads((root/(name+'.json')).read_text())
ref=read('farm-reference')
damage={x[0]:x[3] for x in read('damage-monsters')}
index=[]; details={}; hunting=collections.defaultdict(set)
for mid,en,es,typ,icon,hp in db.execute('select _id,name,name_es,class,icon_name,base_hp from monsters'):
 path='MHGUDB/Assets/icons/'+(icon or '')+'.png'
 ids=[list(r) for r in db.execute('select item_id,rank,condition,stack_size,percentage from hunting_rewards where monster_id=? order by rank, condition, percentage desc',(mid,))]
 for item,rank,condition,qty,prob in ids:hunting[item].add(mid)
 habitats=[list(r) for r in db.execute('select location_id,start_area,move_area,rest_area from monster_habitat where monster_id=?',(mid,))]
 statuses=[list(r) for r in db.execute('select status,initial,increase,max,duration,damage from monster_status where monster_id=?',(mid,))]
 quests=[list(r) for r in db.execute('select quest_id,hyper,unstable from monster_to_quest where monster_id=? order by quest_id',(mid,)) if str(r[0]) in ref['quests']]
 ranks=sorted(set(r[1] for r in ids)|{ref['quests'][str(r[0])][3] for r in quests})
 zones=damage.get(mid,[])
 # Maximum elemental HZ in listed zones; not a whole-body average or weakness star rating.
 peak=[max([z[i] for z in zones if z[i] is not None and z[i]>=0],default=None) for i in [4,5,7,6,8]]
 index.append([mid,es or en,en,int(typ),path if path in paths else None,ranks,peak,bool(zones)])
 details[mid]={'drops':ids,'habitats':habitats,'statuses':statuses,'quests':quests}
# Preserve all direct hunting materials, not just equipment components.
items={i:[es or en,en] for i,en,es in db.execute('select _id,name,name_es from items') if i in hunting}
write('bestiary-index',index)
write('bestiary-items',items)
for b in range(8):write('bestiary-detail-'+str(b),{i:x for i,x in details.items() if i%8==b})
# Exclude an equipment recipe when every alternative has at least one forbidden
# monster-specific material. "Specific" means exactly one direct hunting source
# and no gathering source. Unknown recipes are never silently rejected.
gathered={i for i, in db.execute('select distinct item_id from gathering')}
exclusive={i:next(iter(ms)) for i,ms in hunting.items() if len(ms)==1 and i not in gathered}
def recipe_monsters(node):
 return [sorted({exclusive[m] for m,n in recipe if m in exclusive}) for k,recipe in node[2].items() if k.startswith('Create') and recipe]
def mapping(table):
 return {i:rs for i,node in table.items() if (rs:=recipe_monsters(node)) and any(rs)}
write('assist-monster-recipes',{'armor':{p:mapping(read('farm-armor-'+p)) for p in ['head','chest','arms','waist','legs']},'jewels':mapping(read('farm-jewels'))})
print('Monsters',len(index),'with zones',sum(x[-1] for x in index),'drops',sum(len(x['drops']) for x in details.values()),'icons verified',sum(bool(x[4]) for x in index))
