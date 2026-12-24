import fs from 'node:fs';
import {auditTables} from '../src/audit.js';
const get=f=>JSON.parse(fs.readFileSync(new URL('../public/data/'+f+'.json',import.meta.url)));
const manifest=get('manifest'),data={manifest,...get('skills'),decorations:get('decorations'),armors:Object.fromEntries(Object.entries(manifest.armor).map(([p,n])=>[p,Array.from({length:n},(_,i)=>get('armor-'+p+'-'+i)).flat()]))};
const weapons=Object.fromEntries(manifest.classes.map(c=>[c.key,Array.from({length:c.chunks},(_,i)=>get('weapon-'+c.key+'-'+i)).flat()]));
const trees=Object.fromEntries(manifest.classes.map(c=>[c.key,get('farm-weapon-'+c.key)]));
const report=auditTables({data,weapons,trees,reference:get('audit-weapon-reference'),monsters:get('bestiary-index'),materials:{...get('farm-materials'),...get('bestiary-items')},locations:get('farm-reference').locations,armorViews:get('armor-views'),mapReferences:get('maps-reference')});
if(process.argv.includes('--json'))console.log(JSON.stringify({summary:report.summary,issues:report.issues},null,2));
else{
 console.table(report.summary);
 console.table(Object.fromEntries(['error','warning','info'].map(k=>[k,report.issues.filter(i=>i.kind===k).length])));
 for(const i of report.issues.filter(i=>i.kind==='error').slice(0,30))console.log(i.scope,i.id,i.name,i.detail);
}
process.exitCode=report.issues.some(i=>i.kind==='error')?1:0;
