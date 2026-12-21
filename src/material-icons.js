import index from './material-icon-index.json' with {type:'json'};

// Numeric color values are recorded per item by MHGUDB. The palette is the
// upstream iOS database viewer's display palette, not the equipment rarity palette.
const colors=['#ffffff','#f85858','#70c888','#90b0f8','#f8d058','#b890c0','#98d8f0','#f89858','#e890a0','#c6f29f','#a0a0a0','#e2a626','#5cccff','#639929','#aa3c3c','#4066bb','#803a8e'];
const ios='https://raw.githubusercontent.com/JoeLago/MHGUDB-iOS/master/MHGUDB/Assets/icons/';
const android='https://raw.githubusercontent.com/gatheringhallstudios/MHGenDatabase/develop/app/src/main/icon-res/drawable/';
export function materialIconData(id){
 const entry=index.items[String(id)];if(!entry)return null;
 const [type,colorId]=entry,[name,primary,mirror]=index.types[type]||[];
 if(!name||!colors[colorId])return null;
 const sources=[...(primary?[ios+name+'.png']:[]),...(mirror?[android+name+'.png']:[])];
 return sources.length?{name,colorId,color:colors[colorId],sources}:null;
}
