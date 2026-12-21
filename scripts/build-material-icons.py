"""Generate factual material -> icon name/color mappings, not image assets.

Usage: python scripts/build-material-icons.py mhgu.db mhgudb-ios-tree.json mhgen-android-tree.json
The repository trees verify the actual publicly hosted PNG paths.
"""
import json, pathlib, sqlite3, sys
root = pathlib.Path(__file__).resolve().parents[1]
def paths(file):
    return {entry['path'] for entry in json.loads(pathlib.Path(file).read_text())['tree']}
ios, android = paths(sys.argv[2]), paths(sys.argv[3])
ids = {int(i) for filename in ['farm-materials','bestiary-items']
       for i in json.loads((root/'public/data'/f'{filename}.json').read_text())}
db = sqlite3.connect(sys.argv[1])
# The database's "question_mark" spelling differs from the actual shared
# filename in both upstream repositories. This is the question-mark asset,
# not a guessed substitute based on the material's text.
aliases = {'icon_question_mark':'icon_quest_mark'}
names = {}
items = {}
for i, icon, color in db.execute('select _id, icon_name, icon_color from items order by _id'):
    if i not in ids:
        continue
    icon = aliases.get(icon, icon)
    if not icon or not isinstance(color,int) or not 0 <= color <= 16:
        continue
    main = f'MHGUDB/Assets/icons/{icon}.png' in ios
    mirror = f'app/src/main/icon-res/drawable/{icon}.png' in android
    if not (main or mirror):
        continue
    if icon not in names:
        names[icon] = len(names)
    items[str(i)] = [names[icon], color]
types = []
for icon in names:
    types.append([icon, int(f'MHGUDB/Assets/icons/{icon}.png' in ios), int(f'app/src/main/icon-res/drawable/{icon}.png' in android)])
out = {'types':types, 'items':items}
(root/'src/material-icon-index.json').write_text(json.dumps(out,separators=(',',':'))+'\n')
print(f'{len(items)}/{len(ids)} mapped, {len(types)} icon types; {sum(t[1] and t[2] for t in types)} have both sources.')
missing=ids-set(map(int,items))
if missing:
    print('Missing IDs:', sorted(missing))
