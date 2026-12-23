import React from 'react';
import {translate} from './i18n.js';
const renderChild=x=>typeof x==='string'?translate(x):Array.isArray(x)?x.map(renderChild):x;
// Translate presentation only. Never change ids, keys, values, callbacks or
// solver data. A host element marked translate="no" preserves user text.
export function localizedElement(type,props,...children){
 if(type===React.Fragment)return React.createElement(type,props,...children.map(renderChild));
 if(typeof type==='string'&&props?.translate!=='no'){
  let next=props;
  for(const key of ['title','aria-label','aria-valuetext','placeholder','alt']){
   if(typeof props?.[key]==='string'){next={...next,[key]:translate(props[key])}}
  }
  // An option without a value otherwise takes its value from its displayed text.
  if(type==='option'&&props?.value==null&&children.length===1&&typeof children[0]==='string')next={...next,value:children[0]};
  return React.createElement(type,next,...children.map(renderChild));
 }
 return React.createElement(type,props,...children);
}
