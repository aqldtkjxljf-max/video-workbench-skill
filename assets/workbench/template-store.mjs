// Adapted from the versioned record/snapshot design in the supplied Yingke workbench.
import fs from 'node:fs';
import {validateContent} from './video-content.mjs';
import path from 'node:path';
import {randomUUID} from 'node:crypto';

export class TemplateError extends Error {
  constructor(message, status = 400) { super(message); this.status = status; }
}

export function createTemplateStore(directory) {
  fs.mkdirSync(directory,{recursive:true});
  const idPattern = /^[a-f0-9-]{36}$/;
  const fileFor = id => {
    if (!idPattern.test(id || '')) throw new TemplateError('模板编号无效');
    return path.join(directory,id+'.json');
  };
  const read = id => {
    const file = fileFor(id);
    if (!fs.existsSync(file)) throw new TemplateError('模板不存在',404);
    return JSON.parse(fs.readFileSync(file,'utf8'));
  };
  function validateClip(input) {
    if (!input || !['16:9','9:16','1:1'].includes(input.ratio) ||
        !Number.isInteger(input.w) || input.w < 1 || input.w > 32768 ||
        !Number.isInteger(input.h) || input.h < 1 || input.h > 32768 ||
        !Number.isFinite(input.duration) || input.duration <= 0 || input.duration > 86400 ||
        !Number.isInteger(input.count) || input.count < 1 || input.count > 96 ||
        !Array.isArray(input.frames) || !input.frames.length || input.frames.length > 8) {
      throw new TemplateError('模板需要画幅和1至8个参考样本');
    }
    const color = value => /^#[0-9a-f]{6}$/i.test(value || '');
    for (const frame of input.frames) {
      if (!frame || !['center','left','kinetic','orbit'].includes(frame.layout) ||
          !color(frame.background) || !color(frame.textColor) || !color(frame.accent) ||
          (frame.motion && !['type','zoom','mask','rise','slide','focus','cascade'].includes(frame.motion)) ||
          (frame.duration != null && (!Number.isFinite(frame.duration) || frame.duration < .6 || frame.duration > 8)) ||
          !Number.isFinite(frame.time) || frame.time < 0 ||
          typeof frame.image !== 'string' || frame.image.length > 600000 ||
          !/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(frame.image)) {
        throw new TemplateError('参考样本的版式、配色、时长或图片无效');
      }
    }
    return structuredClone(input);
  }
  const summarize = record => ({
    id:record.id,name:record.name,version:record.versions.length,updatedAt:record.updatedAt,
    sourceName:record.versions.at(-1).content?.reference30 ? '前30秒动效模板' : record.versions.at(-1).clip?.sourceName || '制作模板',
    kind:record.versions.at(-1).content ? 'production' : 'reference',
    adaptive:Boolean(record.versions.at(-1).content?.scenes?.some(scene=>scene.effect)),
    group:record.versions.at(-1).content?.motionPack?.group || '原有模板',
    ratio:record.versions.at(-1).clip?.ratio || record.versions.at(-1).content.ratio,
  });
  return {
    list() {
      return fs.readdirSync(directory).filter(f=>idPattern.test(f.slice(0,-5)) && f.endsWith('.json'))
        .map(f=>summarize(read(f.slice(0,-5)))).sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt));
    },
    get(id, version) {
      const record=read(id);
      const index=version == null ? record.versions.length : Number(version);
      if (!Number.isInteger(index) || index < 1 || index > record.versions.length) throw new TemplateError('模板版本不存在',404);
      const selected=record.versions[index-1];
      return {...summarize(record),version:index,latestVersion:record.versions.length,...selected,
        kind:selected.content ? 'production' : 'reference',
        ratio:selected.content?.ratio || selected.clip?.ratio,
        sourceName:selected.clip?.sourceName || '制作模板'};
    },
    save(input) {
      const name=String(input.name || '').trim();
      if (!name || name.length > 60) throw new TemplateError('模板名称需为1至60字');
      const content=input.content ? validateContent(input.content) : undefined;
      const clip=content ? undefined : validateClip(input.clip);
      const id=input.id || randomUUID();
      const record=input.id ? read(id) : {id,versions:[]};
      if (input.id && input.expectedVersion !== record.versions.length) {
        throw new TemplateError('模板已有新版本，请先加载最新版本后保存',409);
      }
      const createdAt=new Date().toISOString();
      record.name=name;
      record.updatedAt=createdAt;
      record.versions.push({name,createdAt,...(content ? {content} : {clip})});
      const target=fileFor(id),temporary=target+'.'+randomUUID()+'.tmp';
      try {
        fs.writeFileSync(temporary,JSON.stringify(record,null,2),'utf8');
        fs.renameSync(temporary,target);
      } finally {
        if (fs.existsSync(temporary)) fs.unlinkSync(temporary);
      }
      return {...summarize(record),latestVersion:record.versions.length};
    },
  };
}

