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
  const r=Number(rarity);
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
