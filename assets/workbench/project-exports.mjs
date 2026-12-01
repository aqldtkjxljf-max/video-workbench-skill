import fs from 'node:fs';
import path from 'node:path';
import {captionsToSrt} from './subtitle-layout.mjs';
function wave(file){
 const b=fs.readFileSync(file);let fmt,pcm;
 for(let i=12;i+8<=b.length;){const n=b.readUInt32LE(i+4),k=b.toString('ascii',i,i+4);if(k==='fmt ')fmt=b.subarray(i+8,i+8+n);if(k==='data')pcm=b.subarray(i+8,i+8+n);i+=8+n+n%2;}
 if(!fmt || !pcm || fmt.readUInt16LE(0)!==1)throw new Error('音频导出仅支持PCM配音');return {fmt,pcm};
}
export function exportProjectArtifacts(content,videoFile,templateDir){
 const base=path.join(templateDir,'out',path.basename(videoFile,'.mp4')),artifacts={};
 fs.writeFileSync(base+'.project.json',JSON.stringify(content,null,2));artifacts.project=path.basename(base+'.project.json');
 if(content.scenes.some(s=>s.captions?.length)){fs.writeFileSync(base+'.srt',captionsToSrt(content.scenes));artifacts.subtitles=path.basename(base+'.srt');}
 if(content.scenes.every(s=>s.voice)){
  const waves=content.scenes.map(s=>wave(path.join(templateDir,'public',s.voice.src))),fmt=waves[0].fmt,rate=fmt.readUInt32LE(4),block=fmt.readUInt16LE(12);
  if(waves.some(w=>!w.fmt.equals(fmt)))return artifacts;
  const parts=waves.map((w,i)=>{const length=Math.round(Math.round(content.scenes[i].duration*30)/30*rate)*block;if(w.pcm.length>length)throw new Error('配音长度超出画面');return Buffer.concat([w.pcm,Buffer.alloc(length-w.pcm.length)]);});
  const pcm=Buffer.concat(parts),head=Buffer.alloc(44);head.write('RIFF');head.writeUInt32LE(36+pcm.length,4);head.write('WAVEfmt ',8);head.writeUInt32LE(16,16);fmt.copy(head,20,0,16);head.write('data',36);head.writeUInt32LE(pcm.length,40);
  fs.writeFileSync(base+'.wav',Buffer.concat([head,pcm]));artifacts.narration=path.basename(base+'.wav');
 }
 return artifacts;
}
