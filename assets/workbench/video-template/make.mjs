import {directVisuals} from '../visual-director.mjs';
import {inspectExport} from '../export-quality.mjs';
// 把 script.txt 里的内容写成 content.json，然后直接渲染成 MP4。
// 用法：npm run make
import fs from 'node:fs';
import {validateContent} from '../video-content.mjs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const dir = path.dirname(fileURLToPath(import.meta.url));
const scriptPath = process.argv[2] ? path.resolve(dir, process.argv[2]) : path.join(dir, 'script.txt');
const jobDir = process.env.RENDER_JOB_DIR;
const contentPath = path.join(jobDir || dir, 'content.json');

const LAYOUT_SIZE = { center: 108, left: 100, kinetic: 110, orbit: 126 };

const structured = process.argv[2] === '--content';
const raw = structured ? [] : fs.readFileSync(scriptPath, 'utf8').split(/\r?\n/);
let title = '黑底字幕模板';
let ratio = '16:9';
let accent = '#d8ff3e';
let textColor = '#f5f3ed';
let background = '#080a09';
let audio;
const scenes = [];

for (const line of raw) {
  const trimmed = line.trim();
  if (!trimmed) continue;

  if (trimmed.startsWith('#')) {
    title = trimmed.replace(/^#\s*/, '');
    continue;
  }

  if (trimmed.startsWith('!')) {
    const [key, ...rest] = trimmed.slice(1).split(/\s+/);
    const value = rest.join(' ');
    if (key === 'ratio' && /^(16:9|9:16|1:1)$/.test(value)) ratio = value;
    if (key === 'accent' && /^#[0-9a-f]{6}$/i.test(value)) accent = value;
    if (key === 'text' && /^#[0-9a-f]{6}$/i.test(value)) textColor = value;
    if (key === 'bg' && /^#[0-9a-f]{6}$/i.test(value)) background = value;
    if (key === 'audio') audio = value;
    continue;
  }

  let body = trimmed;
  if (body.startsWith(';;')) continue;

  let gradient = false;
  if (body.includes('~')) {
    gradient = true;
    body = body.replace(/~/g, ' ');
  }

  let duration = 2.4;
  const durationMatch = body.match(/(?:^|\s)(\d+(?:\.\d+)?)s(?=\s|$)/);
  if (durationMatch) {
    duration = Math.min(8, Math.max(0.6, Number(durationMatch[1])));
    body = body.replace(durationMatch[0], ' ');
  }

  const motionMatch = body.match(/\[motion=(rise|type|zoom|mask|slide|focus|cascade)\]/);
  if (motionMatch) body = body.replace(motionMatch[0], ' ');

  let layout = 'center';
  const layoutMatch = body.match(/\[(center|left|kinetic|orbit)\]/);
  if (layoutMatch) {
    layout = layoutMatch[1];
    body = body.replace(layoutMatch[0], ' ');
  }

  let orbitWords;
  const orbitMatch = body.match(/\{([^}]+)\}/);
  if (orbitMatch) {
    orbitWords = orbitMatch[1].split(/[,，]/).map((word) => word.trim()).filter(Boolean);
    body = body.replace(orbitMatch[0], ' ');
  }

  let sceneAccent;
  const accentMatch = body.match(/@(#[0-9a-f]{6})/i);
  if (accentMatch) {
    sceneAccent = accentMatch[1].toLowerCase();
    body = body.replace(accentMatch[0], ' ');
  }

  const accents = [...body.matchAll(/\*\*(.+?)\*\*/g)].map((match) => match[1]);
  const text = body
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .split('//')
    .map((item) => item.trim())
    .join('\n')
    .trim();
  if (!text) continue;

  const longestLine = Math.max(...text.split('\n').map((item) => Array.from(item).length));
  const baseSize = LAYOUT_SIZE[layout] ?? 108;
  const fontSize = longestLine > 16 ? Math.round(baseSize * 0.84) : baseSize;

  scenes.push({
    text,
    accentText: accents[0] || '',
    duration,
    layout,
    motion: motionMatch ? motionMatch[1] :
      layout === 'orbit'
        ? 'zoom'
        : layout === 'left'
          ? 'mask'
          : layout === 'kinetic'
            ? 'rise'
            : scenes.length === 0
              ? 'zoom'
              : 'rise',
    fontSize,
    ...(gradient ? { gradient: true } : {}),
    ...(sceneAccent ? { accent: sceneAccent } : {}),
    ...(orbitWords ? { orbitWords } : {}),
  });
}

if (!structured && !scenes.length) {
  console.error('script.txt 里没有可用的画面，请每行写一个镜头。');
  process.exit(1);
}

const content = directVisuals(structured ? validateContent(JSON.parse(fs.readFileSync(path.resolve(dir, process.argv[3]), 'utf8'))) : { title, ratio, background, textColor, accent, fps: 30, ...(audio ? { audio } : {}), scenes });
title = content.title;
fs.writeFileSync(contentPath, `${JSON.stringify(content, null, 2)}\n`, 'utf8');
console.log(`已生成 content.json：${content.scenes.length} 个画面，共 ${content.scenes.reduce((sum, scene) => sum + scene.duration, 0).toFixed(1)} 秒`);

const suffix = jobDir ? '-'+process.env.RENDER_JOB_ID : '';
const output = path.join(dir, 'out', `${title.replace(/[\\/:*?"<>|]/g, '').slice(0, 40) || 'video'}${suffix}.mp4`);
fs.mkdirSync(path.join(dir, 'out'), { recursive: true });

if (process.env.DRY) {
  console.log('DRY 模式：只生成 content.json，不渲染。');
  process.exit(0);
}

const chromeCandidates = [
  process.env.VIDEO_BROWSER_EXECUTABLE,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
];
const browser = chromeCandidates.find((candidate) => candidate && fs.existsSync(candidate));

const args = [
  path.join(dir, 'node_modules', '@remotion', 'cli', 'remotion-cli.js'),
  'render',
  'src/index.ts',
  'BlackText',
  output,
  `--props=${contentPath}`,
  '--concurrency=2',
  jobDir ? '--log=info' : '--log=error',
];
if (browser) args.push(`--browser-executable=${browser}`);

console.log('开始渲染…');
const result = spawnSync(process.execPath, args, { cwd: dir, stdio: 'inherit' });
if (result.status !== 0) process.exit(result.status ?? 1);

const quality=inspectExport(output,content,dir);
console.log('导出验收通过：尺寸、帧率、帧数、时长、音轨及完整解码');
const total = content.scenes.reduce((sum, scene) => sum + Math.round(scene.duration*30), 0)/30;
fs.writeFileSync(
  jobDir ? path.join(jobDir,'result.json') : path.join(dir, 'out', 'last-render.json'),
  `${JSON.stringify({ file: path.basename(output), title, total, scenes: content.scenes.length, at: Date.now(),...(content.reference30 ? {clipStart:content.reference30.clipStart || 0} : {}) }, null, 2)}\n`,
  'utf8',
);
console.log(`完成：${output}`);
