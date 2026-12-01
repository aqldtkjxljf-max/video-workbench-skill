import fs from 'node:fs';
import path from 'node:path';
import {randomUUID} from 'node:crypto';
export function createProjectStore(directory){
 fs.mkdirSync(directory,{recursive:true});const file=path.join(directory,'current.json');
 return {
  read(){try{return JSON.parse(fs.readFileSync(file,'utf8'));}catch(e){if(e.code==='ENOENT')return null;throw e;}},
  save(draft){
   if(!draft || !Array.isArray(draft.scenes) || !draft.scenes.length || draft.scenes.length>150 || draft.scenes.some(s=>typeof s.text!=='string' || s.text.length>2000) || !Number.isFinite(draft.savedAt))throw new Error('项目草稿无效');
   const previous=this.read();if(previous && previous.savedAt>draft.savedAt)return {savedAt:previous.savedAt,stale:true};
   const temporary=file+'.'+randomUUID()+'.tmp';fs.writeFileSync(temporary,JSON.stringify(draft,null,2));fs.renameSync(temporary,file);
   return {savedAt:draft.savedAt};
  }
 };
}
