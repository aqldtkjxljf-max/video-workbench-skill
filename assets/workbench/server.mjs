// 本地预览服务：静态页面 + 一键渲染（调用 video-template 里的 Remotion 模板）
// 用法：node server.mjs  或  npm run preview
import http from 'node:http';
import {createProjectStore} from './project-store.mjs';
import {createAiRelay} from './ai-relay.mjs';
import {createSpeechService} from './speech-service.mjs';
import {validateContent} from './video-content.mjs';
import {directVisuals} from './visual-director.mjs';
import {randomUUID} from 'node:crypto';
import {createTemplateStore, TemplateError} from './template-store.mjs';
import fs from 'node:fs';
import path from 'node:path';
import {createRenderJobs} from './render-jobs.mjs';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));

const configuration=path.join(root,'.env.local');
if(fs.existsSync(configuration))for(const line of fs.readFileSync(configuration,'utf8').split(/\r?\n/)){
 const m=line.match(/^(VIDEO_AI_BASE_URL|VIDEO_AI_MODEL|VIDEO_AI_API_KEY|VIDEO_BROWSER_EXECUTABLE|VIDEO_KOKORO_PYTHON|VIDEO_KOKORO_MODEL_DIR)=(.*)$/);
 if(m&&!process.env[m[1]])process.env[m[1]]=m[2].trim().replace(/^['"]|['"]$/g,'');
}

const templateDir = process.env.VIDEO_TEMPLATE_DIR || path.join(root, 'video-template');
const PORT = Number(process.env.PORT) || 4321;
const projects=createProjectStore(path.join(root,'data','projects'));
const aiRelay=createAiRelay({});
const speechService = createSpeechService(templateDir,process.env.SPEECH_TASK_DIR || path.join(root,'data','speech-jobs'));
const templateStore = createTemplateStore(process.env.TEMPLATE_STORE_DIR || path.join(root, 'data', 'templates'));

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.mp4': 'video/mp4',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.webm': 'video/webm',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.m4a': 'audio/mp4',
  '.webp': 'image/webp',
};

const renderJobs=createRenderJobs(process.env.RENDER_TASK_DIR || path.join(root,'data','render-jobs'),templateDir);

function sendJson(res, code, data) {
  const body = JSON.stringify(data);
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(body);
}

function readBody(req, limit = 200 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > limit) {
        reject(new Error('脚本太长'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function renderInput(body) {
  const content=body.content ? validateContent(directVisuals(body.content)) : null;
  if (!content && (!body.script || typeof body.script!=='string')) throw new Error('缺少分镜内容');
  if (content) {
    const assets=[content.audio,...content.scenes.map(scene=>scene.voice?.src),...content.scenes.map(scene=>scene.effect?.media?.src),...content.scenes.flatMap(scene=>(scene.effect?.mediaSlots || []).map(media=>media.src)),...content.scenes.flatMap(scene=>scene.layers.map(layer=>layer.src))].filter(Boolean);
    if (content.reference30) {
      const t=content.reference30;
      assets.push(t.background,t.audio,...t.layers.flatMap(l=>[l.sprite,...(l.glyphFrames || []).map(g=>g.src)]),
        ...t.cards.flatMap(c=>[c.src,c.replacementSrc]).filter(Boolean),...t.subtitles.map(c=>c.sprite).filter(Boolean),
        ...(t.effects.orbit.sprites || []).flatMap(p=>p.stars.map(s=>s.src)));
    }
    if (assets.some(src=>!fs.existsSync(path.join(templateDir,'public',src)))) throw new Error('素材文件缺失，请重新上传');
  }
  return {content,script:typeof body.script==='string' ? body.script : ''};
}

function serveStatic(req, res, pathname, download=false) {
  const decoded=decodeURIComponent(pathname);
  if(/(?:^|\/)(?:\.|node_modules(?:\/|$))/.test(decoded)||/^\/data\/(projects|render-jobs|speech-jobs)(?:\/|$)/.test(decoded)){res.writeHead(403).end('forbidden');return;}

  let relative = decodeURIComponent(pathname);
  if (relative === '/') relative = '/viewer.html';
  const base = relative.startsWith('/video-template/') ? templateDir : root;
  const filePath = relative.startsWith('/video-template/') ? path.join(base, relative.slice('/video-template/'.length)) : path.join(base, relative);
  const within = path.relative(base, filePath);
  if (within.startsWith('..') || path.isAbsolute(within)) {
    res.writeHead(403).end('forbidden');
    return;
  }
  fs.stat(filePath, (error, stat) => {
    if (error || !stat.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('not found');
      return;
    }
    const type = MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream';
    if (download && type==='video/mp4') res.setHeader('Content-Disposition',"attachment; filename*=UTF-8''"+encodeURIComponent(path.basename(filePath)));
    const range = req.headers.range;
    if (range && type === 'video/mp4') {
      const match = /bytes=(\d*)-(\d*)/.exec(range);
      const start = match && match[1] ? Number(match[1]) : 0;
      const end = match && match[2] ? Number(match[2]) : stat.size - 1;
      res.writeHead(206, {
        'Content-Type': type,
        'Content-Range': `bytes ${start}-${end}/${stat.size}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': end - start + 1,
      });
      fs.createReadStream(filePath, { start, end }).pipe(res);
      return;
    }
    res.writeHead(200, {
      'Content-Type': type,
      'Content-Length': stat.size,
      'Accept-Ranges': 'bytes',
      'Cache-Control': 'no-store',
    });
    fs.createReadStream(filePath).pipe(res);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || '127.0.0.1'}`);
  const pathname = url.pathname;
  if(pathname==='/api/project'){
    try{
      if(req.method==='GET')return sendJson(res,200,{draft:projects.read()});
      if(req.method==='PUT')return sendJson(res,200,projects.save(JSON.parse(await readBody(req,4*1024*1024))));
      return sendJson(res,405,{error:'请求方式无效'});
    }catch(error){return sendJson(res,400,{error:error.message});}
  }
  if(await aiRelay(req,res,pathname,readBody))return;
  if (pathname==='/api/reference30' && req.method==='GET') {
    try {
      const timeline=JSON.parse(fs.readFileSync(path.join(templateDir,'reference30.json'),'utf8'));
      let latest=null;
      try { latest=JSON.parse(fs.readFileSync(path.join(templateDir,'out','reference30-last-render.json'),'utf8')); } catch {}
      return sendJson(res,200,{timeline,latest});
    } catch(error) { return sendJson(res,404,{error:'前30秒参考图层尚未生成'}); }
  }

  if (pathname === '/api/voices' && req.method === 'GET') {
    try { return sendJson(res,200,{voices:await speechService.voices()}); }
    catch(error) { return sendJson(res,503,{error:'本地语音服务不可用：'+error.message}); }
  }
  if (pathname === '/api/narration' && req.method === 'POST') {
    try { return sendJson(res,200,await speechService.synthesize(JSON.parse(await readBody(req)))); }
    catch(error) { return sendJson(res,400,{error:error.message}); }
  }

  if (pathname === '/api/assets' && req.method === 'POST') {
    const extension = path.extname(url.searchParams.get('name') || '').toLowerCase();
    if (!['.png','.jpg','.jpeg','.webp','.mp4','.webm','.mp3','.wav','.m4a'].includes(extension)) return sendJson(res,400,{error:'支持PNG/JPEG/WebP图片、MP4/WebM视频和MP3/WAV/M4A音频'});
    const relative = 'assets/' + randomUUID() + extension;
    const target = path.join(templateDir,'public',relative), temporary = target+'.tmp';
    fs.mkdirSync(path.dirname(target),{recursive:true});
    let descriptor, bytes=0;
    try {
      descriptor=fs.openSync(temporary,'wx');
      for await (const chunk of req) {
        bytes+=chunk.length;
        if (bytes>150*1024*1024) throw new Error('素材不能超过150MB');
        fs.writeSync(descriptor,chunk);
      }
      fs.closeSync(descriptor);
      descriptor=undefined;
      if (!bytes) throw new Error('素材文件为空');
      fs.renameSync(temporary,target);
      return sendJson(res,201,{src:relative,name:url.searchParams.get('name'),bytes});
    } catch(error) {
      return sendJson(res,400,{error:error.message});
    } finally {
      if (descriptor !== undefined) fs.closeSync(descriptor);
      if (fs.existsSync(temporary)) fs.unlinkSync(temporary);
    }
  }

  if (pathname === '/api/templates' || pathname.startsWith('/api/templates/')) {
    try {
      if (pathname === '/api/templates' && req.method === 'GET') return sendJson(res,200,{templates:templateStore.list()});
      if (pathname === '/api/templates' && req.method === 'POST') {
        const input=JSON.parse(await readBody(req, 6 * 1024 * 1024));
        return sendJson(res,201,templateStore.save(input));
      }
      if (req.method === 'GET') return sendJson(res,200,templateStore.get(pathname.slice('/api/templates/'.length),url.searchParams.get('version')));
      return sendJson(res,405,{error:'不支持此操作'});
    } catch (error) {
      return sendJson(res,error instanceof TemplateError ? error.status : error instanceof SyntaxError ? 400 : 500,{error:error instanceof TemplateError ? error.message : error instanceof SyntaxError ? '模板数据格式无效' : '模板读取或保存失败'});
    }
  }

  if(pathname==='/api/workbench-info')return sendJson(res,200,{name:'video-workbench-skill',version:'1.0.0',root});
  if (pathname === '/api/ping') return sendJson(res, 200, { ok: true, job:renderJobs.current() });
  if (pathname === '/api/status') {
    try { return sendJson(res,200,renderJobs.status(url.searchParams.get('id'))); }
    catch(error) { return sendJson(res,404,{error:'任务不存在'}); }
  }
  if (pathname === '/api/script') {
    try {
      const text = fs.readFileSync(path.join(templateDir, 'script.txt'), 'utf8');
      const content = JSON.parse(fs.readFileSync(path.join(templateDir, 'content.json'), 'utf8'));
      let latest = null;
      try {
        latest = JSON.parse(fs.readFileSync(path.join(templateDir, 'out', 'last-render.json'), 'utf8'));
        if (!fs.existsSync(path.join(templateDir, 'out', latest.file))) latest = null;
      } catch (error) {
        latest = null;
      }
      return sendJson(res, 200, { script: text, content, latest,outputDirectory:path.join(templateDir,'out') });
    } catch (error) {
      return sendJson(res, 200, { script: '', content: null, latest: null });
    }
  }
  if (pathname==='/api/jobs' || pathname.startsWith('/api/jobs/')) {
    try {
      if (pathname==='/api/jobs' && req.method==='GET') return sendJson(res,200,{jobs:renderJobs.list()});
      const match=/^\/api\/jobs\/([a-f0-9-]{36})(\/retry)?$/.exec(pathname);
      if (!match) return sendJson(res,404,{error:'任务不存在'});
      const record=renderJobs.get(match[1]);
      if (match[2] && req.method==='POST') {
        return sendJson(res,202,{job:renderJobs.enqueue(renderInput(record.request),record.id)});
      }
      if (!match[2] && req.method==='GET') return sendJson(res,200,record);
      return sendJson(res,405,{error:'不支持此操作'});
    } catch(error) { return sendJson(res,400,{error:error.code==='ENOENT' ? '任务不存在' : error.message}); }
  }
  if (pathname === '/api/render' && req.method === 'POST') {
    try {
      const input=renderInput(JSON.parse(await readBody(req,4*1024*1024)));
      return sendJson(res,202,{ok:true,job:renderJobs.enqueue(input)});
    } catch(error) { return sendJson(res,400,{error:error.message}); }
  }

  serveStatic(req, res, pathname,url.searchParams.get('download')==='1');
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`预览地址 http://127.0.0.1:${PORT}`);
});
