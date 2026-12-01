// Exported-file inspection follows knowledge-explainer's measured timeline and
// quality-gate approach (MIT); implemented for this workbench's FFmpeg pipeline.
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {semanticCaptionWarnings} from './production-design.mjs';
import {auditVisuals} from './visual-grammar.mjs';
export function inspectExport(file,content,templateDir,{scale=1,decode=true}={}){
 const bin=path.join(templateDir,'node_modules/@remotion/compositor-win32-x64-msvc');
 const run=(program,args)=>{const r=spawnSync(path.join(bin,program),args,{windowsHide:true,encoding:'utf8',timeout:180000,maxBuffer:4*1024*1024});if(r.error||r.status!==0)throw new Error('导出验收失败：'+(r.error?.message||r.stderr).slice(-600));return r.stdout;};
 const probe=JSON.parse(run('ffprobe.exe',['-v','error','-count_frames','-show_streams','-show_format','-of','json',file]));
 const video=probe.streams.find(s=>s.codec_type==='video'),audio=probe.streams.find(s=>s.codec_type==='audio');
 if(!video)throw new Error('导出验收失败：没有视频轨道');
 const sizes={'16:9':[1920,1080],'9:16':[1080,1920],'1:1':[1080,1080]},size=sizes[content.ratio||'16:9'];
 const frames=content.reference30?(content.reference30.clipEnd??900)-(content.reference30.clipStart||0):content.scenes.reduce((sum,s)=>sum+Math.round(s.duration*30),0);
 const [a,b]=video.avg_frame_rate.split('/').map(Number),fps=a/b,actualFrames=Number(video.nb_read_frames||video.nb_frames),duration=Number(video.duration||probe.format.duration);
 const expectedAudio=Boolean(content.reference30?.audio||content.audio||content.scenes.some(s=>s.voice||(s.layers||[]).some(l=>l.kind==='video'&&l.muted===false))||content.production?.soundEffects&&content.production.soundEffects!=='off');
 const checks={dimensions:video.width===Math.round(size[0]*scale)&&video.height===Math.round(size[1]*scale),fps:Math.abs(fps-30)<.01,frames:actualFrames===frames,duration:Math.abs(duration-frames/30)<.1,audio:!expectedAudio||Boolean(audio)};
 if(Object.values(checks).some(value=>!value))throw new Error('导出验收失败：'+Object.entries(checks).filter(([,ok])=>!ok).map(([name])=>name).join('、'));
 if(decode)run('ffmpeg.exe',['-v','error','-xerror','-err_detect','explode','-i',file,'-map','0:v:0','-map','0:a?','-c:v','rawvideo','-c:a','pcm_s16le','-f','null','-']);
 const visuals=auditVisuals(content),report={passed:true,checks,decoded:decode,warnings:[...semanticCaptionWarnings(content.scenes),...visuals.warnings],visuals,width:video.width,height:video.height,fps,frames:actualFrames,duration,audio:Boolean(audio),file:path.basename(file)};
 fs.writeFileSync(file.replace(/\.mp4$/i,'.quality.json'),JSON.stringify(report,null,2));return report;
}
