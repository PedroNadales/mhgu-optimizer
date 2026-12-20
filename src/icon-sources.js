// Display existing publicly hosted game-derived reference graphics.
// Source credits and upstream modifications: NOTICE.md.
const equipmentBase='https://armoredraven17.github.io/mhgu-equipment-box/assets/icons/';
const equipmentMirror='https://raw.githubusercontent.com/ArmoredRaven17/mhgu-equipment-box/main/docs/assets/icons/';
const referenceBase='https://raw.githubusercontent.com/JoeLago/MHGUDB-iOS/master/MHGUDB/Assets/';
const equipment={
 head:'armor_head',chest:'armor_body',arms:'armor_arms',waist:'armor_waist',legs:'armor_legs',
 great_sword:'great_sword',long_sword:'long_sword',sword_and_shield:'sword_and_shield',dual_blades:'dual_blades',
 hammer:'hammer',hunting_horn:'hunting_horn',lance:'lance',gunlance:'gunlance',
 switch_axe:'switch_axe',charge_blade:'charge_blade',insect_glaive:'insect_glaive',
 bow:'bow',light_bowgun:'light_bowgun',heavy_bowgun:'heavy_bowgun',charm:'talisman'
};
const reference={
 fire:'Fire',water:'Water',thunder:'Thunder',ice:'Ice',dragon:'Dragon',
 poison:'Poison',paralysis:'Paralysis',sleep:'Sleep',blast:'Blastblight'
};
export function iconSources(name,rarity){
 if(Object.hasOwn(equipment,name)){
  const r=Number(rarity);
  const suffix=r===11?'_rX':Number.isInteger(r)&&r>=1&&r<=10?'_r'+r:'';
  const file='icon_'+equipment[name]+suffix+'.png';
  return [equipmentBase+file,equipmentMirror+file];
 }
 if(name==='jewel')return [referenceBase+'icons/icon_jewel.png'];
 if(Object.hasOwn(reference,name))return [referenceBase+'icons_monster_info/'+reference[name]+'.png'];
 return [];
}
