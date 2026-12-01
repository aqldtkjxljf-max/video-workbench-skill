import fs from 'node:fs';
import path from 'node:path';
import {randomUUID} from 'node:crypto';
import {narrationPhrases} from './narration-timeline.mjs';

function readWave(file){
 const b=fs.readFileSync(file);let fmt,pcm;
 for(let at=12;at+8<=b.length;){const n=b.readUInt32LE(at+4),key=b.toString('ascii',at,at+4);if(key==='fmt ')fmt=b.subarray(at+8,at+8+n);if(key==='data')pcm=b.subarray(at+8,at+8+n);at+=8+n+(n%2);}
 if(!fmt || !pcm || fmt.readUInt16LE(0)!==1 || fmt.readUInt16LE(14)!==16)throw new Error('配音WAV格式不支持');
 return {fmt:Buffer.from(fmt),pcm,rate:fmt.readUInt32LE(4),block:fmt.readUInt16LE(12)};
}
export async function alignedSpeech(input,rawSynthesize,publicDir){
 const chunks=input.texts.map(narrationPhrases),flat=chunks.flat();
 if(flat.length>500)throw new Error('配音短句过多，请缩短文稿');
 const raw=await rawSynthesize({...input,texts:flat});let cursor=0;const outputs=[];
 try{
  const segments=chunks.map((phrases,index)=>{
   const waves=phrases.map(()=>readWave(path.join(publicDir,raw.segments[cursor++].src)));
   const {fmt,rate,block}=waves[0];
   if(waves.some(w=>!w.fmt.equals(fmt)))throw new Error('配音采样格式不一致');
   let samples=0;const parts=[],captions=[];
   waves.forEach((w,i)=>{
    const start=samples/rate;parts.push(w.pcm);samples+=w.pcm.length/block;
    captions.push({text:phrases[i],start,end:samples/rate});
   });
   const pcm=Buffer.concat(parts),header=Buffer.alloc(44);
   header.write('RIFF');header.writeUInt32LE(pcm.length+36,4);header.write('WAVEfmt ',8);header.writeUInt32LE(16,16);fmt.copy(header,20,0,16);header.write('data',36);header.writeUInt32LE(pcm.length,40);
   const src='assets/'+randomUUID()+'.wav';fs.writeFileSync(path.join(publicDir,src),Buffer.concat([header,pcm]));outputs.push(src);
   return {text:input.texts[index],src,duration:samples/rate,captions};
  });
  return {segments,profile:raw.profile,timing:'natural-speech',stretched:false};
 }catch(error){for(const src of outputs)fs.rmSync(path.join(publicDir,src),{force:true});throw error;}
 finally{for(const segment of raw.segments)fs.rmSync(path.join(publicDir,segment.src),{force:true});}
}
