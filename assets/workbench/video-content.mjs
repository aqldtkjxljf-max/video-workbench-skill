import {productionSettings} from './production-design.mjs';
// Structured scene/layer format for the local workbench. Adapted from the supplied
// Yingke workbench's normalized geometry and bounded, data-only scene descriptions.
import {validateReference30} from './reference30-model.mjs';
import {resolveEffect,EFFECTS,makeBinding} from './effect-catalog.mjs';
import {VISUAL_KINDS} from './visual-director.mjs';
import {ALL_LAYOUTS,MOTIFS} from './visual-grammar.mjs';
import {canDirectVisuals} from './visual-style.mjs';
import {STYLE_RECIPES} from './style-motion-catalog.mjs';
const hex = /^#[0-9a-f]{6}$/i;
const kinds = ['text','rect','ellipse','image','video'];
const entrances = ['none','fade','slide-up','slide-left','zoom','blur','spring'];
export function assetPath(value) {
  return typeof value === 'string' && /^assets\/[a-f0-9-]{36}\.(png|jpg|jpeg|webp|mp4|webm|mp3|wav|m4a)$/i.test(value);
}
function number(value, fallback, min, max, label) {
  const result = value === undefined ? fallback : value;
  if (!Number.isFinite(result) || result < min || result > max) throw new Error(label+'超出范围');
  return result;
}
export function validateContent(raw) {
  if (raw?.reference30) raw={...raw,reference30:validateReference30(raw.reference30)};
  if (!raw || !Array.isArray(raw.scenes) || raw.scenes.length < 1 || raw.scenes.length > 150) throw new Error('需要1至150个分镜');
  if(raw.visualMode!==undefined&&!['auto','manual'].includes(raw.visualMode))throw new Error('镜头编排模式无效');
  if (raw.ratio && !['16:9','9:16','1:1'].includes(raw.ratio)) throw new Error('画幅无效');
  if(raw.motionPack && (!Array.isArray(raw.motionPack.kinds) || !raw.motionPack.kinds.length || raw.motionPack.kinds.length>80 || raw.motionPack.kinds.some(kind=>!Object.hasOwn(EFFECTS,kind)) || typeof raw.motionPack.group!=='string' || raw.motionPack.group.length>60))throw new Error('组合动效范围无效');
  if(raw.motionPack?.recipes!==undefined&&(!Array.isArray(raw.motionPack.recipes)||raw.motionPack.recipes.length>60||raw.motionPack.recipes.some(id=>!STYLE_RECIPES[id])))throw new Error('风格动效目录无效');
  for (const key of ['background','textColor','accent']) if (raw[key] && !hex.test(raw[key])) throw new Error('全局配色无效');
  if (raw.audio && !assetPath(raw.audio) && !/^[^/\\:\u0000]+\.(mp3|wav|m4a)$/i.test(raw.audio)) throw new Error('请选择已上传的音频');
  if (raw.voiceProfile && (typeof raw.voiceProfile.voice !== 'string' || raw.voiceProfile.voice.length>120 ||
      !Number.isInteger(raw.voiceProfile.rate) || raw.voiceProfile.rate < -5 || raw.voiceProfile.rate > 5)) throw new Error('配音音色设置无效');
  const scenes = raw.scenes.map((scene,index)=>{
    if (!scene || typeof scene.text !== 'string' || scene.text.length > 2000) throw new Error('分镜文字无效');
    const duration = number(scene.duration,2.4,.6,60,'分镜时长');
    if(scene.motionRecipe!==undefined&&(!STYLE_RECIPES[scene.motionRecipe]||!raw.motionPack?.recipes?.includes(scene.motionRecipe)))throw new Error('所选动效不属于当前模板');
    let visual=scene.visual;
    if(visual!==undefined){
      if(!visual||typeof visual!=='object'||Array.isArray(visual))throw new Error('镜头设计无效');
      if(visual.manual===true)visual={manual:true};
      else{
        if(![1,2].includes(visual.version)||!Object.hasOwn(VISUAL_KINDS,visual.kind)||!['language','general'].includes(visual.domain)||!['push','track','pull'].includes(visual.camera)||!Number.isInteger(visual.variant)||visual.variant<0||visual.variant>3)throw new Error('镜头结构或运镜无效');
        for(const key of ['hero','continuity','forText'])if(typeof visual[key]!=='string'||visual[key].length>(key==='forText'?2000:120))throw new Error('镜头文本无效');
        for(const key of ['labels','clauses','example'])if(!Array.isArray(visual[key])||visual[key].length>(key==='clauses'?40:8)||visual[key].some(s=>typeof s!=='string'||s.length>(key==='clauses'?2000:120)))throw new Error('镜头对象无效');
        if(visual.version===2&&visual.forText===scene.text){
          if(visual.recipe!==undefined&&(!STYLE_RECIPES[visual.recipe]||STYLE_RECIPES[visual.recipe].style!==visual.style||!raw.motionPack?.recipes?.includes(visual.recipe)))throw new Error('镜头动效与画风不一致');
          if(!ALL_LAYOUTS.includes(visual.layout)||!['chronicle','gilded','harmonic','stardust','paper','achuan','achuan-intro','keyword','custom','geometry','ink','editorial'].includes(visual.style)||!['ai','rules'].includes(visual.source))throw new Error('镜头版式或画风无效');
          const text=scene.text.replace(/\s/g,'');
          if(!Array.isArray(visual.objects)||visual.objects.length>6||visual.objects.some(o=>typeof o?.text!=='string'||!o.text||o.text.length>96||!Number.isInteger(o.start)||!Number.isInteger(o.end)||text.slice(o.start,o.end)!==o.text||!Number.isFinite(o.at)||o.at<0||o.at>duration||o.motif!==undefined&&!MOTIFS.includes(o.motif)||o.role!==undefined&&!['neutral','condition','action','keep','exclude'].includes(o.role)))throw new Error('镜头对象必须对应原文与有效时间点');
        }
        if(visual.forText!==scene.text)visual=undefined;
      }
    }
    if(scene.captions!==undefined){
      if(!Array.isArray(scene.captions) || scene.captions.length>60)throw new Error('每屏最多60条字幕');
      let end=0;
      for(const cue of scene.captions){
        if(typeof cue?.text!=='string' || !cue.text.trim() || cue.text.length>120 || !Number.isFinite(cue.start) || !Number.isFinite(cue.end) || cue.start<end-.001 || cue.end<=cue.start || cue.end>Math.round(duration*30)/30+.001)throw new Error('字幕文本或时间范围无效');
        end=cue.end;
      }
      if(scene.captions.length && scene.captions.map(c=>c.text).join('').replace(/\s/g,'')!==scene.text.replace(/\s/g,''))throw new Error('字幕与当前文稿不一致，请重新生成字幕');
    }
    if(scene.effect && !canDirectVisuals(raw) && productionSettings(raw.production).artDirection==='follow' && (raw.ratio || '16:9')!=='16:9') throw new Error('原片动效模板当前为16:9，请选择横屏后渲染');
    const effect=scene.effect ? resolveEffect(scene,raw.title || '') : undefined;
    if (scene.background && !hex.test(scene.background)) throw new Error('分镜底色无效');
    if (scene.accent && !hex.test(scene.accent)) throw new Error('分镜强调色无效');
    if (scene.layout && !['center','left','kinetic','orbit'].includes(scene.layout)) throw new Error('分镜版式无效');
    if (scene.motion && !['rise','type','zoom','mask','slide','focus','cascade'].includes(scene.motion)) throw new Error('文字动效无效');
    if (scene.emphasis && !['none','underline','frame'].includes(scene.emphasis)) throw new Error('关键词强调方式无效');
    if (scene.transition && !['cut','fade','paper-wipe','push'].includes(scene.transition)) throw new Error('转场无效');
    if (!Array.isArray(scene.layers ?? []) || (scene.layers ?? []).length > 24) throw new Error('每屏最多24个图层');
    if (scene.voice) {
      if (!assetPath(scene.voice.src) || !/\.(wav|mp3|m4a)$/i.test(scene.voice.src)) throw new Error('分镜配音素材无效');
      if (scene.voice.text !== scene.text) throw new Error('分镜文字已改动，请重新生成配音');
      number(scene.voice.duration,0,.01,duration,'配音时长，分镜需要覆盖完整配音');
    }
    const layers = (scene.layers || []).map(layer=>{
      if (!layer || !kinds.includes(layer.kind)) throw new Error('图层类型无效');
      const x=number(layer.x,.1,0,1,'横坐标'), y=number(layer.y,.1,0,1,'纵坐标');
      const w=number(layer.w,.4,.01,1,'图层宽度'), h=number(layer.h,.3,.01,1,'图层高度');
      if (x+w>1.001 || y+h>1.001) throw new Error('图层超出画布');
      if (layer.color && !hex.test(layer.color)) throw new Error('图层配色无效');
      if (!entrances.includes(layer.enter || 'none')) throw new Error('图层入场无效');
      if (['image','video'].includes(layer.kind) && !assetPath(layer.src)) throw new Error('请先为图片或视频图层上传素材');
      if (layer.kind === 'image' && !/\.(png|jpg|jpeg|webp)$/i.test(layer.src)) throw new Error('图片图层需要图片素材');
      if (layer.kind === 'video' && !/\.(mp4|webm)$/i.test(layer.src)) throw new Error('视频图层需要视频素材');
      const delay=number(layer.delay,0,0,duration,'图层入场时间');
      if (delay>=duration) throw new Error('图层入场须早于分镜结束');
      return {
        id:String(layer.id || '').slice(0,80), kind:layer.kind, x,y,w,h,
        text:String(layer.text || '').slice(0,1000), bind:layer.bind === 'title' ? 'title' : 'custom',
        src:layer.src, muted:layer.muted !== false, volume:number(layer.volume,1,0,1,'视频原声音量'), color:layer.color || '#d8ff3e', behind:Boolean(layer.behind),
        outline:Boolean(layer.outline), opacity:number(layer.opacity,1,0,1,'图层透明度'), fontSize:number(layer.fontSize,64,12,240,'图层字号'),
        radius:number(layer.radius,16,0,200,'图层圆角'),
        enter:layer.enter || 'none', delay,
        enterDuration:number(layer.enterDuration,.5,.05,Math.min(5,duration),'图层入场时长'),
        fit:layer.fit === 'contain' ? 'contain' : 'cover',
      };
    });
    return {...scene,...(effect?{effect}:{}),...(scene.visualBinding?{visualBinding:makeBinding(scene.text,raw.title,scene.visualBinding)}:{}),visual,duration,layers,transition:scene.transition || 'cut',
      transitionDuration:number(scene.transitionDuration,.5,.05,Math.min(2,duration),'转场时长')};
  });
  return {...raw,production:productionSettings(raw.production),audioVolume:number(raw.audioVolume,1,0,1,'音轨音量'),title:String(raw.title || '未命名视频').replace(/[\r\n]/g,' ').slice(0,80),fps:30,scenes};
}

