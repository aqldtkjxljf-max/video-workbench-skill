import fs from 'node:fs';
import path from 'node:path';
import {spawn} from 'node:child_process';
import {createInterface} from 'node:readline';
import {randomUUID} from 'node:crypto';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('.',import.meta.url));
const catalog=JSON.parse(fs.readFileSync(path.join(root,'kokoro-voices.json'),'utf8'));
export function createKokoroService(templateDir){
 const python=process.env.VIDEO_KOKORO_PYTHON || path.join(root,'.workbuddy/tools/voice-python/Scripts/python.exe');
 const model=process.env.VIDEO_KOKORO_MODEL_DIR || path.join(root,'.workbuddy/models/kokoro-int8-multi-lang-v1_1');
 fs.mkdirSync(path.join(root,'.workbuddy/logs'),{recursive:true});
 const ready=()=>fs.existsSync(python)&&fs.existsSync(path.join(model,'model.int8.onnx'));
 let worker=null,busy=false,idle=null;const pending=new Map();
 function stop(){if(worker){worker.kill();worker=null;}for(const p of pending.values()){clearTimeout(p.timer);p.reject(new Error('本地音色引擎已停止，请重试'));}pending.clear();}
 function call(input){
  clearTimeout(idle);
  if(!worker){
   worker=spawn(python,['-u',path.join(root,'kokoro-worker.py')],{cwd:model,windowsHide:true,stdio:['pipe','pipe','pipe']});
   const child=worker;
   createInterface({input:worker.stdout}).on('line',line=>{try{const result=JSON.parse(line),p=pending.get(result.id);if(!p)return;pending.delete(result.id);clearTimeout(p.timer);result.error?p.reject(new Error(result.error)):p.resolve(result);}catch{}});
   worker.stderr.on('data',chunk=>{fs.appendFileSync(path.join(root,'.workbuddy/logs/kokoro.log'),chunk);});
   worker.on('exit',()=>{if(worker!==child)return;worker=null;for(const p of pending.values()){clearTimeout(p.timer);p.reject(new Error('本地开源音色引擎退出，请检查模型'));}pending.clear();});
   worker.on('error',()=>{if(worker===child)stop();});
  }
  return new Promise((resolve,reject)=>{const id=randomUUID(),timer=setTimeout(stop,600000);pending.set(id,{resolve,reject,timer});worker.stdin.write(JSON.stringify({...input,id})+'\n');}).finally(()=>{idle=setTimeout(stop,300000);idle.unref();});
 }
 return {
  voices(){return ready()?catalog:[];},
  async synthesize(input){
   if(!ready())throw new Error('本地Kokoro模型尚未安装');
   if(busy)throw new Error('开源音色正在合成，请稍候');
   const voice=catalog.find(v=>v.name===input.voice);
   if(!voice || !Number.isInteger(input.rate) || input.rate < -5 || input.rate>5 || !Array.isArray(input.texts) || !input.texts.length || input.texts.length>500 || input.texts.some(t=>typeof t!=='string'||!t.trim()) || input.texts.join('').length>12000)throw new Error('音色或配音文本无效');
   busy=true;const outputs=input.texts.map(text=>({text,src:'assets/'+randomUUID()+'.wav'}));
   try{
    const result=await call({sid:voice.sid,speed:Math.pow(1.12,input.rate),segments:outputs.map(s=>({text:s.text,output:path.join(templateDir,'public',s.src)}))});
    return {profile:{voice:input.voice,rate:input.rate},segments:outputs.map((s,i)=>({...s,duration:result.segments[i].duration}))};
   }catch(error){for(const s of outputs)fs.rmSync(path.join(templateDir,'public',s.src),{force:true});throw error;}
   finally{busy=false;}
  },close:stop
 };
}
