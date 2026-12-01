import fs from 'node:fs';
import path from 'node:path';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {randomUUID} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {alignedSpeech} from './speech-alignment.mjs';
import {createKokoroService} from './kokoro-service.mjs';
const execute=promisify(execFile);
const helper=fileURLToPath(new URL('./speech-helper.ps1',import.meta.url));

export function createSpeechService(templateDir, taskDir) {
  fs.mkdirSync(taskDir,{recursive:true});
  let busy=false;
  const kokoro=createKokoroService(templateDir);
  async function call(request) {
    const requestPath=path.join(taskDir,randomUUID()+'.json');
    fs.writeFileSync(requestPath,JSON.stringify(request),'utf8');
    try {
      const {stdout}=await execute('powershell.exe',['-NoProfile','-File',helper,'-RequestPath',requestPath],
        {windowsHide:true,timeout:180000,maxBuffer:1024*1024});
      return JSON.parse(stdout.trim().replace(/^\uFEFF/,''));
    } finally { fs.unlinkSync(requestPath); }
  }
  const service={
    async voices() { let native=[];try{native=await call({action:'voices'});}catch{}return [...kokoro.voices(),...native.map(v=>({...v,engine:'Windows 本地',label:v.name}))]; },
    async synthesize(input) {
      if(input?.voice?.startsWith('kokoro:'))return kokoro.synthesize(input);
      if (busy) throw new Error('已有配音任务正在处理');
      if (!Array.isArray(input.texts) || !input.texts.length || input.texts.length>500 ||
          input.texts.some(text=>typeof text!=='string' || !text.trim()) ||
          input.texts.join('').length>12000) throw new Error('配音需要1至80段文字，总长最多12000字');
      if (typeof input.voice!=='string' || !Number.isInteger(input.rate) || input.rate < -5 || input.rate>5) throw new Error('音色或语速无效');
      busy=true;
      const outputs=input.texts.map(text=>({text,src:'assets/'+randomUUID()+'.wav'}));
      const publicDir=path.join(templateDir,'public');
      fs.mkdirSync(path.join(publicDir,'assets'),{recursive:true});
      try {
        await call({action:'synthesize',voice:input.voice,rate:input.rate,
          segments:outputs.map(segment=>({text:segment.text,output:path.join(publicDir,segment.src)}))});
        const probe=path.join(templateDir,'node_modules','@remotion','compositor-win32-x64-msvc','ffprobe.exe');
        const segments=[];
        for (const segment of outputs) {
          const {stdout}=await execute(probe,['-v','error','-show_entries','format=duration','-of','default=noprint_wrappers=1:nokey=1',path.join(publicDir,segment.src)],{windowsHide:true,timeout:10000});
          const duration=Number(stdout.trim());
          if (!Number.isFinite(duration) || duration<=0 || duration>59) throw new Error('单屏配音超过支持时长，请拆分长句');
          segments.push({src:segment.src,duration,text:segment.text});
        }
        return {segments,profile:{voice:input.voice,rate:input.rate}};
      } catch(error) {
        for (const segment of outputs) {
          const file=path.join(publicDir,segment.src);
          if (fs.existsSync(file)) fs.unlinkSync(file);
        }
        throw new Error('配音未完成：'+(error.stderr?.trim() || error.message).slice(0,300));
      } finally { busy=false; }
    },
  };
  return {...service,synthesize:input=>input.alignCaptions
    ? alignedSpeech(input,service.synthesize,path.join(templateDir,'public')) : service.synthesize(input)};
}

