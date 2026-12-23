// Display existing publicly hosted game-derived reference graphics.
// Source credits and upstream modifications: NOTICE.md.
const equipmentBase='https://armoredraven17.github.io/mhgu-equipment-box/assets/icons/';
const equipmentMirror='https://raw.githubusercontent.com/ArmoredRaven17/mhgu-equipment-box/main/docs/assets/icons/';
const officialBase='https://game.capcom.com/manual/MH_Gen/en-UK/game/';
const nintendoBase='https://www.guiasnintendo.com/0a_NINTENDO_3DS/monster_hunter_generations/monster_hunter_generations_sp/imagenes/ilustraciones/estado/';
const genDb='https://raw.githubusercontent.com/gatheringhallstudios/MHGenDatabase/develop/app/src/main/';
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
// These official references describe the stat through its corresponding
// status-change icon, rather than pretending to be the original status menu.
const official={attack:['6103_1.jpg','ataque.gif'],defense:['6104_1.jpg','defensa.gif'],affinity:['6106_1.jpg','afinidad.gif']};
const items={jewel:'jewel',health:'bottle',stamina:'meat',sharpness:'whetstone',skills:'book',slots:'jewel',weapon_unknown:'cutting'};
const elementMirrors={fire:'element_fire',water:'element_water',thunder:'element_thunder',ice:'element_ice',dragon:'element_dragon',poison:'status_poison',paralysis:'status_paralysis',sleep:'status_sleep',blast:'status_blastblight'};
export const isOfficialStatusIcon=name=>Object.hasOwn(official,name);
export function iconSources(name,rarity){
 if(Object.hasOwn(equipment,name)){
  const r=rarity==='X'?11:Number(rarity);
  const suffix=r===11?'_rX':Number.isInteger(r)&&r>=1&&r<=10?'_r'+r:'';
  const file='icon_'+equipment[name]+suffix+'.png';
  return [equipmentBase+file,equipmentMirror+file];
 }
 if(Object.hasOwn(official,name))return [officialBase+official[name][0],nintendoBase+official[name][1]];
 if(Object.hasOwn(items,name)){
  const file='icon_'+items[name]+'.png';
  return [referenceBase+'icons/'+file,genDb+'icon-res/drawable/'+file];
 }
 if(Object.hasOwn(reference,name))return [referenceBase+'icons_monster_info/'+reference[name]+'.png',genDb+'res/drawable/'+elementMirrors[name]+'.png'];
 return [];
}

// CSS clip regions for the two publicly hosted versions of each status icon.
// They only hide the surrounding opaque white canvas; the original artwork
// stays untouched and is still requested directly from its credited source.
const statusClips={
 attack:[
  'polygon(evenodd,16.5% 8%,54.5% 8%,77.5% 28.5%,77.5% 63.5%,83.5% 63.5%,83.5% 80%,66.5% 80%,66% 92%,33.5% 92%,33% 80%,16% 80%,16% 63.5%,22% 63.5%,22% 23.5%,16% 18.5%,16.5% 8%)',
  'polygon(evenodd,17.19% 7.81%,54.69% 7.81%,71.88% 25%,75% 25%,78.12% 28.12%,78.12% 64.06%,84.38% 64.06%,84.38% 79.69%,68.75% 79.69%,67.19% 81.25%,67.19% 92.19%,32.81% 92.19%,32.81% 81.25%,31.25% 79.69%,15.62% 79.69%,15.62% 64.06%,21.88% 64.06%,21.88% 23.44%,15.62% 18.75%,17.19% 7.81%)'
 ],
 affinity:[
  'polygon(evenodd,47% 4%,59.5% 4%,70% 14.5%,70% 32%,36% 32%,36% 14.5%,47% 4%,24.5% 26.5%,30.5% 26.5%,42% 38%,87.5% 38%,87.5% 52%,83% 61%,78% 66%,71.5% 69.5%,63% 71.5%,53% 72%,53% 83.5%,47.5% 83.5%,47.5% 95%,25% 95%,24.5% 83.5%,19% 83.5%,19% 66.5%,24.5% 66.5%,24.5% 26.5%,47% 4%)',
  'polygon(evenodd,45.31% 3.12%,56.25% 3.12%,60.94% 10.94%,65.62% 12.5%,67.19% 28.12%,34.38% 28.12%,34.38% 15.62%,45.31% 3.12%,20.31% 17.19%,40.62% 37.5%,79.69% 37.5%,81.25% 39.06%,81.25% 51.56%,75% 57.81%,73.44% 62.5%,60.94% 65.62%,60.94% 67.19%,42.19% 67.19%,42.19% 68.75%,48.44% 68.75%,48.44% 84.38%,42.19% 84.38%,42.19% 95.31%,21.88% 95.31%,20.31% 84.38%,15.62% 84.38%,15.62% 70.31%,20.31% 68.75%,20.31% 17.19%,45.31% 3.12%)'
 ],
 defense:[
  'polygon(evenodd,13% 6.5%,87% 6.5%,87% 69%,83.5% 72%,65.5% 93.5%,35.5% 93.5%,13% 69%,13% 6.5%)',
  'polygon(evenodd,12.5% 6.25%,87.5% 6.25%,87.5% 70.31%,75% 81.25%,75% 84.38%,65.62% 93.75%,34.38% 93.75%,34.38% 90.62%,12.5% 68.75%,12.5% 6.25%)'
 ]
};
export function officialIconClip(name,sourceIndex=0){
 return Object.hasOwn(statusClips,name)?statusClips[name][sourceIndex]:undefined;
}
