import {PARTS} from './data.js';
import {armorAllowed,buildManualSet,draftFromResult} from './set-model.js';
const to64=s=>btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/g,'');
const from64=s=>atob(s.replace(/-/g,'+').replace(/_/g,'/'));
export function encodeSet(r){
 if(!r?.weapon||!r.items)throw Error('Selecciona un set con arma.');
 const d=draftFromResult(r);
 // Public equipment IDs only. Never include a save filename, user name, charm ID or inventory.
 return to64(JSON.stringify([1,d.weaponClass,d.weapon[0],d.weapon[1],d.gender,d.armor.map(a=>a?.[0]??null),[d.charm.slots,d.charm.skills],d.jewels.map(js=>js.map(j=>j[0]))]));
}
export async function decodeSet(token,data,load){
 if(!token||token.length>3000||!/^[a-zA-Z0-9_-]+$/.test(token))throw Error('Enlace de set no válido.');
 const payload=JSON.parse(from64(token));
 if(!Array.isArray(payload)||payload.length!==8||payload[0]!==1)throw Error('Formato de set no compatible.');
 const [_,kind,weaponId,level,gender,ids,c,js]=payload,cl=data.manifest.classes.find(x=>x.key===kind);
 if(!cl||!Number.isInteger(weaponId)||!Number.isInteger(level)||![0,1].includes(gender)||!Array.isArray(ids)||ids.length!==5||!Array.isArray(c)||c.length!==2||!Number.isInteger(c[0])||c[0]<0||c[0]>3||!Array.isArray(c[1])||c[1].length>2||!Array.isArray(js)||js.length!==7)throw Error('Datos del set incorrectos.');
 const weapon=(await load(cl)).find(w=>w[0]===weaponId&&w[1]===level);
 if(!weapon)throw Error('Arma no disponible.');
 const armor=ids.map((id,i)=>{if(id===null)return null;const a=data.armors[PARTS[i]].find(a=>a[0]===id);if(!armorAllowed(a,PARTS[i],kind,gender))throw Error('Armadura no compatible.');return a});
 const used=new Set();for(const pair of c[1]){if(!Array.isArray(pair)||pair.length!==2||!Number.isInteger(pair[0])||!data.skills[pair[0]]||pair[0]>=203||!Number.isInteger(pair[1])||Math.abs(pair[1])>20||used.has(pair[0]))throw Error('Talismán no válido.');used.add(pair[0]);}
 const jewels=js.map(a=>{if(!Array.isArray(a)||a.length>3)throw Error('Joyas no válidas.');return a.map(id=>{const j=data.decorations.find(j=>j[0]===id);if(!j)throw Error('Joya no disponible.');return j})});
 const draft={weaponClass:kind,weapon,gender,armor,charm:{id:c[0]||c[1].length?'custom':'none',slots:c[0],skills:c[1]},jewels};
 const result=buildManualSet(draft,data);
 if(result.items.some((it,i)=>it.jewels.length!==jewels[i].length))throw Error('Las joyas exceden las ranuras.');
 return result;
}
