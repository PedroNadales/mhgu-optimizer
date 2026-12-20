import React,{useState} from 'react';
import {iconSources} from './icon-sources.js';
const available=new Set('head chest arms waist legs great_sword long_sword sword_and_shield dual_blades hammer hunting_horn lance gunlance switch_axe charge_blade insect_glaive bow light_bowgun charm fire water thunder ice dragon attack affinity defense health stamina forge'.split(' '));
function FallbackIcon({name,size,color,className,title}){
 const substitute={heavy_bowgun:'light_bowgun',jewel:'charm',poison:'dragon',blast:'fire',paralysis:'thunder',sleep:'water'};
 const key=available.has(name)?name:substitute[name]||'attack';
 const url=`url("${import.meta.env.BASE_URL}icons/${key}.png")`;
 return <span aria-hidden="true" title={title} className={'game-icon '+className} style={{width:size,height:size,backgroundColor:color||'currentColor',maskImage:url,WebkitMaskImage:url}}/>;
}
function HostedIcon({sources,...props}){
 const [attempt,setAttempt]=useState(0);
 const {size=24,className='',title}=props;
 if(attempt>=sources.length)return <FallbackIcon {...props}/>;
 return <span aria-hidden="true" title={title} className={'game-icon game-icon-hosted '+className} style={{width:size,height:size}}><img key={sources[attempt]} src={sources[attempt]} alt="" width={size} height={size} decoding="async" referrerPolicy="no-referrer" onError={()=>setAttempt(a=>a+1)}/></span>;
}
export function GameIcon({name,size=24,color,className='',title,rarity}){
 const props={name,size,color,className,title};
 const sources=iconSources(name,rarity);
 return sources.length?<HostedIcon key={sources[0]} sources={sources} {...props}/>:<FallbackIcon {...props}/>;
}
export const ELEMENT_COLORS={Fire:'#ed9864',Water:'#63b3df',Thunder:'#ead168',Ice:'#a8ddea',Dragon:'#d7a1dd',Poison:'#bd88da',Paralysis:'#e6cb57',Sleep:'#75c7cf',Blast:'#ec9a52'};
export const ELEMENT_NAMES={Fire:'Fuego',Water:'Agua',Thunder:'Rayo',Ice:'Hielo',Dragon:'Dragón',Poison:'Veneno',Blast:'Nitro',Paralysis:'Parálisis',Sleep:'Sueño',Exhaust:'Fatiga'};
export const elementIcon=e=>({Fire:'fire',Water:'water',Thunder:'thunder',Ice:'ice',Dragon:'dragon',Poison:'poison',Blast:'blast',Paralysis:'paralysis',Sleep:'sleep'})[e]||'attack';
const RARITY=['#9caaa8','#b9bab6','#83bc77','#7ac3d8','#9ea6eb','#d2a4e2','#e1b076','#e17d72','#c4d6c9','#a8e1de','#e0c88e','#e3b954'];
export function rarityColor(r){return RARITY[Math.max(0,Math.min(RARITY.length-1,Number(r)||0))]}
