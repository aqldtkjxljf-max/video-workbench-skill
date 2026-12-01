import {readableChunks,createSubtitleCues} from './subtitle-layout.mjs';
export function narrationPhrases(text){return readableChunks(text,22);}
export function applyNarrationResult(content,result,{captions=true}={}){
 if(result.segments?.length!==content.scenes.length)throw new Error('配音段落数量不匹配');
 const scenes=content.scenes.map((scene,index)=>{
  const segment=result.segments[index];
  if(segment.text!==scene.text || !segment.src || !Number.isFinite(segment.duration) || segment.duration<=0)throw new Error('配音与当前文稿不一致');
  const entrance=Math.max(0,...(scene.layers || []).map(l=>(l.delay || 0)+(l.enterDuration || .5)));
  const duration=Math.ceil(Math.max(segment.duration+.12,entrance+.2,.6)*30)/30;
  return {...scene,duration,voice:{src:segment.src,duration:segment.duration,text:scene.text,profile:result.profile},
   captions:captions?(segment.captions || createSubtitleCues(scene.text,duration)):undefined,
   captionTiming:captions?'voice':undefined};
 });
 content.scenes=scenes;content.voiceProfile=result.profile;content.autoNarration=true;return content;
}
export function refreshSceneCaptions(scene){
 if(!scene.captions?.length)return;
 if(scene.captionTiming==='voice' && scene.voice?.text===scene.text && scene.captions.map(c=>c.text).join('').replace(/\s/g,'')===scene.text.replace(/\s/g,''))return;
 scene.captions=createSubtitleCues(scene.text,scene.duration);scene.captionTiming='reading';
}
