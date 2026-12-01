import {INFORMATION_EFFECTS} from './information-style.mjs';
import {VISUAL_KINDS} from './visual-director.mjs';
import {canDirectVisuals} from './visual-style.mjs';
// Reusable motion recipes inferred from the supplied reference's first 30 seconds.
// This module carries no source-video text, raster glyphs, sound, or private assets.
import {EXTRA_EFFECTS,motionOptions} from './motion-recipes.mjs';
export {EXTRA_EFFECTS,MOTION_CONTROLS,chooseMotion} from './motion-recipes.mjs';
export const EFFECTS={
  headline:{name:'标题遮罩入场',source:'0–3.2秒：开场标题',description:'标题由遮罩展开，正文保持白色，关键词延后强调'},
  carousel:{name:'多层卡片横向轮播',source:'0–3.2秒：开场素材卡片',description:'按新主题生成信息卡片，分层横向滚动'},
  metric:{name:'数字翻转与重点弹出',source:'1–3.2秒：数字与关键词强调',description:'只使用文稿已有数字；无数字时改为关键词翻转，不生成虚构数据'},
  stagger:{name:'关键词依次弹入',source:'3.2–11.5秒：术语分步出现',description:'按文稿提取关键词，依次缩放淡入并保留完整正文'},
  orbit:{name:'绕圈星星',source:'约12–13秒：星星轨道',description:'围绕新关键词生成椭圆轨道与有前后遮挡的星星'},
  glow:{name:'主关键词聚焦发光',source:'约17.5–30秒：主词蓝色辉光',description:'主词渐亮，辅助词保持白色并降低装饰强度'},
  callouts:{name:'斜向批注分步出现',source:'约21.6–30秒：三组批注',description:'批注从新文稿中提取，逐条揭示，斜向摆放'},
  focus:{name:'镜头推进与重点接力',source:'原片中主词聚焦与场景层次',description:'轻微推进后将强调从主词交给辅助关键词'},
  ...EXTRA_EFFECTS,
  ...INFORMATION_EFFECTS,
};
export const flat=value=>String(value || '').replace(/\s+/g,'');
const meaningful=value=>String(value).replace(/[\s\p{P}\p{S}]/gu,'');
const stop=new Set(['这个','这些','一个','一种','我们','它们','因为','所以','但是','通过','就是','可以','发生','进行','这样','时候','其中','以及','然后','之后','之前','最后','首先','通常','需要','不会','能够','不同','形成','看到','出现']);
for(const word of ['一轮','生成','进入','选出','的是','部分','基本','动作','前面','后面','接下去','回答','这里','你问的','这种'])stop.add(word);
for(const word of ['常用','最终','同样','得到','还原成','而是','直到','所有','每个','最高','那个','永远'])stop.add(word);
for(const word of ['或者','可以是','一种','过程','逐步'])stop.add(word);
for(const word of ['随着','于是','比如','整个','只是','好的','同时','逐渐','一开始','开始','原来','真的','不断','越来越','还会','并且','立刻','一点','左右','就像','走了','一条','依次','看起来','实际上','包含','还有','看见','它的','各种','稍有','便会','这就','变成','起来','每个','里面'])stop.add(word);
for(const word of ['一份','一本','先把','放在','放到','输入','确定','放进','再把','暂时','不用','相近','重新','共同','方便','用于','这一','这一组','对应','所谓','各项','当前','这次','这里','都可以','所有'])stop.add(word);
for(const word of ['如果','否则','虽然','尽管','为了','学的'])stop.add(word);
export function extractKeywords(text){
  const clean=String(text || '').replace(/\n/g,'');
  const words=Array.from(new Intl.Segmenter('zh-CN',{granularity:'word'}).segment(clean)).filter(p=>p.isWordLike).map(p=>p.segment);
  const metric=clean.match(/\d+(?:\.\d+)?\s*(?:%|％|秒|分钟|小时|天|年|倍|度|米|千米|公里|克|千克|个)?/g) || [];
  const terms=['聊天语言模型','候选词元','概率分布','结束标记','自然文本','词元序列','下一个词元','空气分子','太阳光','分类标签','阅读笔记'].filter(w=>clean.includes(w));
  return [...new Set([...terms,...metric,...words].filter(w=>Array.from(meaningful(w)).length>=2 && !stop.has(w) && Array.from(w).length<=18))].slice(0,12);
}
function validLabel(value,text,max=20){return typeof value==='string' && value.trim() && Array.from(value).length<=max && flat(text).includes(flat(value));}
export function makeBinding(text,title='',candidate){
  const keys=extractKeywords(text);
  const supplied=typeof candidate?.forText==='string' && flat(candidate.forText)===flat(text) ? candidate : null;
  const firstClause=String(text).replace(/\n/g,'').split(/[，。！？；：、]/).find(clause=>clause.trim()) || ' ';
  const hero=supplied && validLabel(supplied.hero,text,18) && !stop.has(supplied.hero) ? supplied.hero : keys[0] || Array.from(firstClause).slice(0,6).join(''); 
  const chosen=Array.isArray(supplied?.labels)?supplied.labels.filter(label=>validLabel(label,text,18) && !stop.has(label)):[];
  const labels=chosen.length?chosen:keys;
  const chosenNotes=Array.isArray(supplied?.notes)?supplied.notes.filter(label=>validLabel(label,text,28)):[];
  const notes=chosenNotes.length?chosenNotes:String(text).replace(/\n/g,'').split(/[，。！？；：]/).filter(Boolean).filter(clause=>Array.from(clause).length<=28);
  return {forText:text,title:String(title).slice(0,60),hero,source:supplied?.source==='ai' && hero===supplied.hero?'ai':'text',...(supplied?.source==='ai'&&Object.hasOwn(VISUAL_KINDS,supplied.visualKind)?{visualKind:supplied.visualKind}:{}),labels:[...new Set(labels)].filter(label=>!flat(hero).includes(flat(label))).slice(0,6),notes:[...new Set(notes)].slice(0,3)};
}
export function resolveEffect(scene,title=''){
  if(!scene.effect)return null;
  const effect=scene.effect;
  if(!Object.hasOwn(EFFECTS,effect.kind))throw new Error('动效模板类型无效');
  const pace=effect.pace ?? 1,intensity=effect.intensity ?? 1;
  if(!Number.isFinite(pace) || pace<.5 || pace>2 || !Number.isFinite(intensity) || intensity<0 || intensity>1.5)throw new Error('动效节奏或强度超出范围');
  const options=motionOptions(effect.options);
  const cleanMedia=m=>{
    if(!['image','video'].includes(m.kind) || typeof m.src!=='string' || !/^assets\/[a-f0-9-]{36}\.(png|jpg|jpeg|webp|mp4|webm)$/i.test(m.src) || (m.kind==='image'?!/\.(png|jpg|jpeg|webp)$/i.test(m.src):!/\.(mp4|webm)$/i.test(m.src)))throw new Error('请使用已上传的动效素材');
    return {kind:m.kind,src:m.src,fit:m.fit==='cover'?'cover':'contain'};
  };
  const media=effect.media?cleanMedia(effect.media):undefined;
  if(effect.mediaSlots && (!Array.isArray(effect.mediaSlots) || effect.mediaSlots.length>4))throw new Error('动效素材最多4个');
  const mediaSlots=effect.mediaSlots?.map(cleanMedia);
  return {version:1,kind:effect.kind,pace,intensity,options,...(media?{media}:{}),...(mediaSlots?.length?{mediaSlots}:{}),binding:makeBinding(scene.text,title,effect.binding)};
}
export function adaptEffectScene(scene,recipe,title){
  const result={...scene,effect:{kind:recipe.kind,pace:recipe.pace ?? 1,intensity:recipe.intensity ?? 1,options:recipe.options}};
  result.effect=resolveEffect(result,title);
  return result;
}
export async function enrichEffectBindings(plan,{cloud,model,parseJson,onProgress=()=>{}}){
  const directed=canDirectVisuals(plan),indices=plan.scenes.map((scene,index)=>directed||scene.effect?index:-1).filter(index=>index>=0);
  if(!indices.length)return plan;
  onProgress('正在按新主题提取动效关键词与批注，保留完整文稿…');
  const request=indices.map(index=>({index,text:plan.scenes[index].text}));
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),60000);
  try{
    let answer='';
    const visualInstruction=directed?'另为每屏返回visualKind，从以下语义结构里选择：'+JSON.stringify(VISUAL_KINDS)+'。必须先理解这句话解释什么，再选择能演示其过程、关系或变化的结构。按整篇设计，避免连续采用相同结构，不要机械轮播。模板只限定画风，不限定镜头顺序。流程和因果必须有原文依据；无法确认关系时选layers或focus。词元/采样/参数结构仅限确实讨论语言模型的片段，眼睑和姿势结构仅限对应明确动作；其他话题按当前内容选择结构。第一屏opening，末屏recap。':'';
    for await(const chunk of cloud.llm.chat.completions.create({model,stream:true,response_format:{type:'json_object'},temperature:.1,signal:controller.signal,
      messages:[{role:'system',content:'你是视频动效排版编辑。仅从已审校文稿中提取适合展示的重点，不改写正文，不增加事实或数字。每个hero、labels、notes必须逐字摘自对应text（可忽略换行），不能借用其他分镜。hero为2至8个汉字或短英文词，labels最多6个短词组，每个2至12字；notes最多3个完整短分句，每个最多24字。避免虚词和重复。没有合适内容时返回空数组。返回JSON {"scenes":[{"index":0,"hero":"原文关键词","labels":["原文词组"],"notes":["原文短分句"]}]}。'},
        {role:'user',content:visualInstruction+'\n'+JSON.stringify({topic:plan.title,scenes:request})}]}))answer+=chunk.choices?.[0]?.delta?.content || '';
    const result=parseJson(answer);
    if(!Array.isArray(result.scenes))throw new Error('动效内容段落不完整');
    const seen=new Set(), accepted=[];
    for(const row of result.scenes){
      if(!indices.includes(row.index) || seen.has(row.index) || !Array.isArray(row.labels) || !Array.isArray(row.notes) || row.labels.length>6 || row.notes.length>3)continue;
      const scene=plan.scenes[row.index];
      if(!validLabel(row.hero,scene.text,18) || stop.has(row.hero))continue;
      seen.add(row.index);
      accepted.push(row);
    }
    for(const row of accepted){const scene=plan.scenes[row.index],binding=makeBinding(scene.text,plan.title,{...row,source:'ai',forText:scene.text});if(directed)scene.visualBinding=binding;if(scene.effect)scene.effect.binding=binding;}
    onProgress(`动效内容已匹配：${accepted.length}屏由AI提取，${indices.length-accepted.length}屏从原文提取；标题、重点和批注均来自当前话题。`);
  }catch(error){onProgress('动效内容改为从当前文稿直接提取，继续使用完整文稿。');
  }finally{clearTimeout(timer);}
  return plan;
}
