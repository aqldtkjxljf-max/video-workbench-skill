import fs from 'node:fs';
import path from 'node:path';
import {randomUUID} from 'node:crypto';
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';

export function writeJson(file,value) {
  const temporary=file+'.'+randomUUID()+'.tmp';
  fs.writeFileSync(temporary,JSON.stringify(value,null,2),'utf8');
  fs.renameSync(temporary,file);
}
const alive=pid=>{
  if (!Number.isInteger(pid) || pid<=0) return false;
  try { process.kill(pid,0); return true; } catch { return false; }
};
const worker=fileURLToPath(new URL('./render-worker.mjs',import.meta.url));
const empty={status:'idle',message:'等待渲染',output:null,logs:[]};

export function createRenderJobs(directory,templateDir) {
  fs.mkdirSync(directory,{recursive:true});
  const folder=id=>{
    if (!/^[a-f0-9-]{36}$/.test(id || '')) throw new Error('任务编号无效');
    return path.join(directory,id);
  };
  const read=id=>JSON.parse(fs.readFileSync(path.join(folder(id),'job.json'),'utf8'));
  const save=record=>writeJson(path.join(folder(record.id),'job.json'),record);
  const records=()=>fs.readdirSync(directory).filter(id=>/^[a-f0-9-]{36}$/.test(id)).flatMap(id=>{
    try { return [read(id)]; } catch { return []; }
  }).sort((a,b)=>a.createdAt-b.createdAt);
  const publicRecord=record=>{
    const {pid,renderPid,published,...result}=record;
    return result;
  };
  let ticking=false;
  function tick() {
    if (ticking) return;
    ticking=true;
    try {
      const all=records();
      for (const record of all) {
        if (record.status==='running' && !alive(record.pid) && !alive(record.renderPid)) {
          try {
            const result=JSON.parse(fs.readFileSync(path.join(folder(record.id),'result.json'),'utf8'));
            if (!fs.existsSync(path.join(templateDir,'out',result.file))) throw new Error('missing output');
            Object.assign(record,{status:'done',output:result.file,message:`完成：${result.total.toFixed(1)} 秒 / ${result.scenes} 个画面`,finishedAt:Date.now()});
          } catch {
            Object.assign(record,{status:'interrupted',message:'渲染进程已停止，制作快照已保存，可重新执行',finishedAt:Date.now()});
          }
          save(record);
        }
      }
      // Publish the latest finished artifact; workers never overwrite shared project state.
      const completed=all.filter(record=>record.status==='done').sort((a,b)=>b.finishedAt-a.finishedAt)[0];
      if (completed && !completed.published) {
        const result=JSON.parse(fs.readFileSync(path.join(folder(completed.id),'result.json'),'utf8'));
        const content=JSON.parse(fs.readFileSync(path.join(folder(completed.id),'content.json'),'utf8'));
        if (!content.reference30) {
          writeJson(path.join(templateDir,'content.json'),content);
          writeJson(path.join(templateDir,'out','last-render.json'),result);
        } else {
          const full=(content.reference30.clipStart || 0)===0 && (content.reference30.clipEnd ?? 900)===900;
          writeJson(path.join(templateDir,'out',full ? 'reference30-last-render.json' : 'reference30-fragment-last-render.json'),result);
        }
        completed.published=true;
        save(completed);
      }
      if (all.some(record=>record.status==='running')) return;
      const next=all.find(record=>record.status==='queued');
      if (!next) return;
      Object.assign(next,{status:'running',message:'正在启动渲染引擎',startedAt:Date.now()});
      save(next);
      const child=spawn(process.execPath,[worker,folder(next.id),templateDir],{detached:true,stdio:'ignore',windowsHide:true});
      next.pid=child.pid;
      save(next);
      child.on('error',error=>{
        Object.assign(next,{status:'error',message:'渲染进程启动失败：'+error.message,finishedAt:Date.now()}); save(next);
      });
      child.unref();
    } finally { ticking=false; }
  }
  const timer=setInterval(()=>{ try { tick(); } catch(error) { console.error('任务恢复检查失败：',error.message); } },750);
  timer.unref();
  tick();
  return {
    enqueue(input,parentId=null) {
      if (records().filter(record=>['queued','running'].includes(record.status)).length>=30) throw new Error('等待任务已满，请稍后提交');
      const id=randomUUID(), createdAt=Date.now();
      fs.mkdirSync(folder(id));
      writeJson(path.join(folder(id),'request.json'),input);
      const record={id,parentId,title:input.content?.title || '脚本视频',status:'queued',message:'等待渲染',createdAt,startedAt:0,finishedAt:0,output:null,logs:[]};
      save(record);
      setImmediate(tick);
      return publicRecord(record);
    },
    list() { tick(); return records().reverse().slice(0,100).map(publicRecord); },
    get(id) {
      tick();
      const record=read(id);
      const request=JSON.parse(fs.readFileSync(path.join(folder(id),'request.json'),'utf8'));
      let content=request.content;
      if (!content) {
        try { content=JSON.parse(fs.readFileSync(path.join(folder(id),'content.json'),'utf8')); } catch {}
      }
      return {...publicRecord(record),request:{...request,content}};
    },
    status(id) { tick(); return id ? publicRecord(read(id)) : this.current(); },
    current() {
      const all=records();
      return publicRecord(all.find(record=>record.status==='running') || all.find(record=>record.status==='queued') || all.at(-1) || empty);
    },
    close() { clearInterval(timer); },
  };
}
