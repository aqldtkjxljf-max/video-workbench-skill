// Semantic caption/visual separation and measured-timeline principles adapted from
// JeasonKim/knowledge-explainer (MIT). Art palettes/geometry adapted from
// huashu-art-motion references 12_bauhaus / 17_ink (MIT); see third-party notices.
export const ART_DIRECTIONS={follow:'跟随主模板',geometry:'理性几何',ink:'水墨留白',editorial:'纸张拼贴'};
export function productionSettings(value={}){
 return {artDirection:Object.hasOwn(ART_DIRECTIONS,value?.artDirection)?value.artDirection:'follow',soundEffects:['off','subtle','cinematic'].includes(value?.soundEffects)?value.soundEffects:'off',duckMusic:value?.duckMusic===true};
}
export function semanticRole(text,index,count){
 if(/相比|对比|前者|后者|区别|但是|但|而是|另一/.test(text))return 'compare';
 if(/先.+再|首先|接着|步骤|流程|传递|连接/.test(text))return 'process';
 if(/因此|所以|总之|意味着|结论/.test(text))return 'conclusion';
 if(index===0)return 'opening';
 if(index===count-1)return 'conclusion';
 if(/\d+(?:\.\d+)?/.test(text))return 'metric';
 if(/例如|比如|假设/.test(text))return 'example';
 return 'explain';
}
export function semanticStages(scene){
 const text=scene.text.replace(/\s/g,'');
 return text.match(/[^，。！？；：]+[，。！？；：]?/g)||[text];
}
export function stageStartSeconds(scene,stage,index=0){
 const compact=s=>String(s).replace(/\s/g,'');
 const start=compact(scene.text).indexOf(compact(stage));
 if(start>=0&&scene.captionTiming==='voice'&&scene.captions?.length){
  let cursor=0;
  for(const cue of scene.captions){const end=cursor+compact(cue.text).length;if(start<end)return cue.start;cursor=end;}
 }
 return .15+index*.18;
}
export function semanticCaptionWarnings(scenes){
 // Adapted from knowledge-explainer caption-segmentation.ts (MIT).
 const captions=scenes.flatMap(s=>s.captions||[]);if(captions.length<12)return [];
 const sizes=new Map();let natural=0;
 for(const cue of captions){const n=Array.from(cue.text.replace(/[\p{P}\s]/gu,'')).length;sizes.set(n,(sizes.get(n)||0)+1);if(/[，。！？；：]$/.test(cue.text))natural++;}
 return Math.max(...sizes.values())/captions.length>=.45&&natural/captions.length<.5?['字幕有机械定长切分倾向，建议检查语义断句']:[];
}
export function buildSoundEvents(content,fps=30){
 const settings=productionSettings(content.production);if(settings.soundEffects==='off'||content.reference30)return [];
 const events=[];let cursor=0,last=-Infinity;
 content.scenes.forEach((scene,index)=>{
  const duration=Math.round(scene.duration*fps),role=semanticRole(scene.text,index,content.scenes.length);
  const eligible=index===0||role==='conclusion'||role==='process'||settings.soundEffects==='cinematic'&&index%3===0;
  if(eligible&&cursor-last>=fps*(settings.soundEffects==='subtle'?6:3.5)){
   const entrance=Math.min(duration-1,Math.round((scene.effect?.options?.enter || .4)*fps));
   const kind=role==='process'?'swish':role==='conclusion'?'chime':'tap';
   events.push({frame:cursor+entrance,kind,gain:settings.soundEffects==='subtle'?.09:.15});last=cursor;
  }
  cursor+=duration;
 });
 return events;
}
export function narrationWindows(content,fps=30){let cursor=0;return content.scenes.flatMap(scene=>{const start=cursor;cursor+=Math.round(scene.duration*fps);return scene.voice?[{start,end:start+Math.ceil(scene.voice.duration*fps)}]:[];});}
export function musicGainAtFrame(frame,windows,base=1){
 let factor=1;for(const window of windows){const attack=6,release=12;const a=Math.max(0,Math.min(1,(frame-(window.start-attack))/attack));const r=Math.max(0,Math.min(1,(window.end+release-frame)/release));factor=Math.min(factor,1-.76*Math.min(a,r));}
 return base*factor;
}
