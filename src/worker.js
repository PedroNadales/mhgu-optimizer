import GLPK from 'glpk.js';
import {solveSet} from './solver.js';
import {suggestAdditionalSkills} from './assist.js';
self.onmessage=async e=>{try{const g=await GLPK();for(const mode of e.data.modes){self.postMessage({type:'progress',mode});const result=await solveSet(g,e.data.data,e.data.config,mode,30);if(result.items)result.suggestions=suggestAdditionalSkills(result,e.data.data,e.data.config);self.postMessage({type:'result',mode,result});}self.postMessage({type:'done'});}catch(e){self.postMessage({type:'error',message:e.message});}};
