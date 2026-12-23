import {localizedElement} from './localized-element.jsx';
import React,{useState} from 'react';
import {iconSources,isOfficialStatusIcon,officialIconClip} from './icon-sources.js';
function FallbackIcon({name,size,color,className,title}){
 if(name==='forge'){
  const url=`url("${import.meta.env.BASE_URL}icons/forge.png")`;
  return <span aria-hidden="true" title={title} className={'game-icon '+className} style={{width:size,height:size,backgroundColor:color||'currentColor',maskImage:url,WebkitMaskImage:url}}/>;
 }
 return <span aria-hidden="true" title={title||'Icono no disponible'} className={'game-icon game-icon-unavailable '+className} style={{width:size,height:size}}>·</span>;
}
function HostedIcon({sources,...props}){
 const [attempt,setAttempt]=useState(0);
 const {name,size=24,className='',title}=props;
 if(attempt>=sources.length)return <FallbackIcon {...props}/>;
 return <span aria-hidden="true" title={title} className={'game-icon game-icon-hosted '+(isOfficialStatusIcon(name)?'game-icon-official ':'')+className} style={{width:size,height:size}}><img key={sources[attempt]} src={sources[attempt]} alt="" width={size} height={size} decoding="async" draggable={false} referrerPolicy="no-referrer" style={isOfficialStatusIcon(name)?{clipPath:officialIconClip(name,attempt)}:undefined} onError={()=>setAttempt(a=>a+1)}/></span>;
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
export function rarityColor(r){return RARITY[Math.max(0,Math.min(RARITY.length-1,r==='X'?11:Number(r)||0))]}
