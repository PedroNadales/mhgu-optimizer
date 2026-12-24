"""Reindex FORGE's existing MHGUDB gathering records, preserving each source row."""
from pathlib import Path
import json
from collections import defaultdict
root=Path(__file__).resolve().parents[1]/'public/data'
out=defaultdict(list)
for f in sorted(root.glob('farm-sources-*.json')):
    for item,sources in json.loads(f.read_text()).items():
        for row in sources:
            if row[0]=='g':
                _,location,rank,area,method,qty,chance=row
                area_id=0 if area=='Base Camp' else 99 if area=='Secret' else int(area.split()[-1])
                out[str(location)].append([int(item),['LR','HR','G'].index(rank),area_id,['Gather','Mine','Bug'].index(method),qty,chance])
for records in out.values():
    records.sort(key=lambda r:(r[2],r[1],r[3],r[0],r[4],r[5]))
(root/'maps-gathering.json').write_text(json.dumps(out,ensure_ascii=False,separators=(',',':'))+'\n')
print(f'{len(out)} locations, {sum(map(len,out.values()))} gathering records')
