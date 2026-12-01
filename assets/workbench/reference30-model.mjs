const validAsset=value=>typeof value==='string' && (/^reference30\/[a-zA-Z0-9_-]+\.(png|wav|mp4)$/.test(value) || /^assets\/[a-f0-9-]{36}\.(png|jpg|jpeg|webp|wav|mp3|m4a)$/.test(value));
export function validateReference30(raw) {
  const t=structuredClone(raw);
  if (!t || t.width!==1920 || t.height!==1080 || t.fps!==30 || t.durationInFrames!==900) throw new Error('复刻模板限定1920×1080、30fps、30秒源时间轴');
  if (!validAsset(t.background) || !validAsset(t.audio)) throw new Error('复刻模板素材无效');
  if (!Array.isArray(t.layers) || t.layers.length>40 || !Array.isArray(t.cards) || t.cards.length>10 || !Array.isArray(t.subtitles) || t.subtitles.length>200) throw new Error('复刻模板图层或字幕无效');
  const num=(v,min,max)=>Number.isFinite(v) && v>=min && v<=max;
  for (const layer of t.layers) {
    if (layer.glyphFrames && (!Array.isArray(layer.glyphFrames) || layer.glyphFrames.length>150 || layer.glyphFrames.some(g=>!num(g.frame,0,899) || !validAsset(g.src)))) throw new Error('字形形变数据无效');
    if (typeof layer.id!=='string' || typeof layer.text!=='string' || (layer.replacement!=null && (typeof layer.replacement!=='string' || layer.replacement.length>100)) || !validAsset(layer.sprite) ||
        !num(layer.x,-1920,3840) || !num(layer.y,-1080,2160) || !num(layer.w,1,1920) || !num(layer.h,1,1080) || !num(layer.fontSize,1,400) || !num(layer.start,0,899) || !num(layer.end,1,900) || layer.end<=layer.start ||
        !Array.isArray(layer.track) || layer.track.length>900 || layer.track.some(p=>!Array.isArray(p) || p.length!==5 || p.some(v=>!Number.isFinite(v)) || !num(p[0],0,899) || !num(p[3],0,1) || !num(p[4],0,3))) throw new Error('复刻文字图层参数无效');
  }
  for (const card of t.cards) if (!validAsset(card.src) || (card.replacementSrc && !validAsset(card.replacementSrc)) || !num(card.x,-1920,3840) || !num(card.y,0,1080) || !num(card.w,1,1920) || !num(card.h,1,1080) || !Array.isArray(card.track) || card.track.length>100 || card.track.some(p=>p.length!==3 || p.some(v=>!Number.isFinite(v)))) throw new Error('轮播卡片参数无效');
  for (const cue of t.subtitles) if (!num(cue.start,0,899) || !num(cue.end,1,900) || typeof cue.text!=='string' || cue.text.length>100 || (cue.sprite && !validAsset(cue.sprite))) throw new Error('复刻字幕无效');
  const o=t.effects?.orbit,g=t.effects?.glow;
  if (o?.sprites && (!Array.isArray(o.sprites) || o.sprites.length>100 || o.sprites.some(point=>!num(point.frame,0,899) || !Array.isArray(point.stars) || point.stars.length>6 || point.stars.some(s=>!validAsset(s.src) || !num(s.x,0,1920) || !num(s.y,0,1080) || !num(s.w,1,300) || !num(s.h,1,300))))) throw new Error('星星形变素材无效');
  if (!o || !g || !num(o.start,0,899) || !num(o.end,1,900) || !num(o.cx,0,1920) || !num(o.cy,0,1080) || !num(o.rx,1,960) || !num(o.ry,1,540) || !num(o.speed,-1,1) || !num(g.start,0,899) || !num(g.radius,0,80) || !/^#[0-9a-f]{6}$/i.test(g.color)) throw new Error('装饰动效参数无效');
  t.clipStart=t.clipStart ?? 0;t.clipEnd=t.clipEnd ?? 900;
  if (!Number.isInteger(t.clipStart) || !Number.isInteger(t.clipEnd) || t.clipStart<0 || t.clipEnd>900 || t.clipEnd<=t.clipStart) throw new Error('模板片段时间范围无效');
  return t;
}
