import fs from 'node:fs';
import path from 'node:path';
import {spawn} from 'node:child_process';
import {writeJson} from './render-jobs.mjs';
import {exportProjectArtifacts} from './project-exports.mjs';

const [directory,templateDir]=process.argv.slice(2);
const jobFile=path.join(directory,'job.json');
const record=JSON.parse(fs.readFileSync(jobFile,'utf8'));
const request=JSON.parse(fs.readFileSync(path.join(directory,'request.json'),'utf8'));
record.pid=process.pid;
record.status='running';
const persist=()=>{ record.heartbeatAt=Date.now(); writeJson(jobFile,record); };
const heartbeat=setInterval(persist,1000);
const finish=(status,message,output=null)=>{
  clearInterval(heartbeat);
  Object.assign(record,{status,message,output,finishedAt:Date.now()});
  persist();
};
try {
  const input=path.join(directory,request.content ? 'input.json' : 'input.txt');
  fs.writeFileSync(input,request.content ? JSON.stringify(request.content) : request.script,'utf8');
  const child=spawn(process.execPath,['make.mjs',...(request.content ? ['--content',input] : [input])],{
    cwd:templateDir,windowsHide:true,env:{...process.env,RENDER_JOB_DIR:directory,RENDER_JOB_ID:record.id},
  });
  record.renderPid=child.pid;
  record.message='正在启动渲染引擎';
  persist();
  const collect=chunk=>{
    const text=chunk.toString('utf8');
    record.logs.push(text.slice(-6000));
    record.logs=record.logs.slice(-30);
    const frames=[...text.matchAll(/Rendered\s+(\d+)\/(\d+)/g)].at(-1);
    if (frames) {
      record.progress=Math.min(99,Math.floor(Number(frames[1])/Number(frames[2])*100));
      record.message=`正在渲染画面 ${frames[1]}/${frames[2]}`;
    } else if (/Rendering|Encoded/.test(text)) record.message='正在编码成片';
  };
  child.stdout.on('data',collect);
  child.stderr.on('data',collect);
  child.on('error',error=>finish('error','渲染进程启动失败：'+error.message));
  child.on('close',code=>{
    if (code!==0) {
      const details=record.logs.join('').split(/\r?\n/).filter(line=>line.trim()).slice(-5).join(' / ');
      finish('error',details || '渲染失败，请检查制作内容和素材');
      return;
    }
    try {
      const result=JSON.parse(fs.readFileSync(path.join(directory,'result.json'),'utf8'));
      if (!fs.existsSync(path.join(templateDir,'out',result.file))) throw new Error('输出文件缺失');
      const content=JSON.parse(fs.readFileSync(path.join(directory,'content.json'),'utf8'));
      if(!content.reference30){result.artifacts=exportProjectArtifacts(content,result.file,templateDir);writeJson(path.join(directory,'result.json'),result);}
      record.progress=100;
      finish('done',`完成：${result.total.toFixed(1)} 秒 / ${result.scenes} 个画面 · 导出验收通过`,result.file);
    } catch(error) { finish('error','渲染结果读取失败：'+error.message); }
  });
} catch(error) { finish('error',error.message); }
