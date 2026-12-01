// A template is a visual grammar, not a cyclic list of premade slides.
import {canDirectVisuals,visualStyleFor} from './visual-style.mjs';
import {chooseStyleMotion} from './style-motion-catalog.mjs';
export {motionRecipesFor,STYLE_RECIPES} from './style-motion-catalog.mjs';
import {generalCandidates,groundedWords,chooseLayout,makeVisualObjects,auditVisuals,applicableHint} from './visual-grammar.mjs';
export {canDirectVisuals,visualStyleFor,auditVisuals};
// Submit source data; the render worker derives fresh geometry and cue timing.
// This also keeps projects portable across servers with older derived-plan schemas.
export function renderSource(content){
 if(!canDirectVisuals(content))return content;
 const {visualDirection,...source}=content;
 return {...source,visualMode:'auto',scenes:content.scenes.map(scene=>{
  if(scene.visual?.manual)return {...scene,visual:{manual:true}};
  const {visual,effect,...raw}=scene;
  return {...raw,...(scene.visualBinding?{}:effect?.binding?{visualBinding:effect.binding}:{})};
 })};
}
export const VISUAL_KINDS={opening:'主题建立',tokenize:'词元拆分',incremental:'整段与逐个生成',buildup:'生成过程展开',context:'上下文逐步追加',candidates:'候选词分支',sampling:'候选采样',corpus:'语料汇集',training:'参数关系网络',paths:'多路径回答',verification:'流畅与事实的分离',evidence:'证据核验',boundary:'计算边界',recap:'全片机制回收',process:'因果流程',compare:'关系对照',constellation:'概念关系',layers:'分层剖析'};
Object.assign(VISUAL_KINDS,{condition:'条件分支',cycle:'循环与反馈',filter:'筛选与保留',search:'查找与抽取',storage:'归档与收拢',transformation:'状态变化',metric:'原文数字聚焦',focus:'语义聚焦',eye:'眼睑动作示意',pose:'姿势动作示意'});
const bad=/^(例如|比如|因此|所以|总之|核心|能力|根据|继续|模型|可能|已有|一部分|同一|机制|今天|之后|之前|大量|最终|通过|仅仅|只是|一张)$/;
const terms=['大语言模型','神经网络','自然语言','词元','候选词','上下文','统计规律','事实核验','完整回答','参数','训练','概率','采样','提示','输入','输出','文本','书籍','文章','网页','流畅','事实准确','核对','书名','数据','计算任务','空气分子','太阳光','光线','水滴','折射','颜色','阅读笔记','分类','位置','地表径流','地下水','江河湖海','水蒸气','液态水','书架','分类标签','主题分区'];
function labels(text,binding){const clean=text.replace(/\s/g,'');const supplied=binding?.source==='ai'&&binding.forText?.replace(/\s/g,'')===clean?[binding.hero,...binding.labels||[]].filter(t=>typeof t==='string'&&!bad.test(t)&&clean.includes(t.replace(/\s/g,''))):[];const hits=[...supplied,...terms.filter(t=>clean.includes(t))];return [...new Set(hits)].filter(t=>!hits.some(other=>other!==t&&other.includes(t))).slice(0,6);}
export function visualCandidates(text,index,count){
 if(index===0)return ['opening'];if(index===count-1)return ['recap'];
 const rules=[[/词元可以|拆成词元|切分|分成.*词/,'tokenize'],[/一次性.*整段/,'incremental'],[/最终.*回答|形成完整/,'buildup'],[/例如.*[“「"].*[”」"]|好.*热/,'candidates'],[/采样|概率最高|候选/,'sampling'],[/书籍|文章|网页|语料/,'corpus'],[/训练.*参数|参数.*训练|内部.*参数/,'training'],[/不同.*回答|同一问题/,'paths'],[/流畅.*事实|事实.*流畅/,'verification'],[/不存在|编出|核对|核验|错误|真假/,'evidence'],[/意识|计算任务|目的|边界/,'boundary'],[/预测|追加|接续|已生成|生成时/,'context'],[/相比|区别|但|而是/,'compare'],[/先.*再|通过|过程|一步步/,'process'],[/包含|组成|分别/,'layers']];
 const candidates=rules.filter(([r])=>r.test(text)).map(([,kind])=>kind);
 return candidates.length?[...new Set(candidates)]:['constellation','layers','process'];
}
export function directVisuals(input){
 if(!input||!Array.isArray(input.scenes)||input.scenes.some(s=>!s||typeof s.text!=='string'))return input;
 if(!canDirectVisuals(input))return input;
 const all=input.scenes.map(s=>s.text.replace(/\s/g,'')).join('');
 const quotation=[...all.matchAll(/[“「"]([^”」"]{1,18})[”」"]/g)].map(m=>m[1]);
 const usage=new Map(),history=[],style=visualStyleFor(input);let previous='';
 const scenes=input.scenes.map((scene,index)=>{
  if(scene.visual?.manual)return scene;
  const text=scene.text.replace(/\s/g,'');
  const binding=scene.visualBinding?.forText===scene.text?scene.visualBinding:scene.effect?.binding?.forText===scene.text?scene.effect.binding:undefined;
  const domain=/词元|LLM|语言模型/.test(all)?'language':'general';
  const options=domain==='general'?generalCandidates(text,index,input.scenes.length):[...new Set(visualCandidates(text,index,input.scenes.length))];
  const hint=binding?.forText===scene.text&&binding.source==='ai'&&applicableHint(binding.visualKind,text)?binding.visualKind:null;
  const allowed=Object.keys(VISUAL_KINDS).filter(k=>!['opening','recap',...(domain==='general'?['tokenize','incremental','buildup','context','candidates','sampling','training']:[])].includes(k));
  if(index>0&&index<input.scenes.length-1&&allowed.includes(hint))options.unshift(hint);
  const specific=options.filter(k=>!['compare','context','process','layers','constellation'].includes(k));
  const pool=domain==='general'?options:specific.length?specific:options;
  const kind=allowed.includes(hint)&&index>0&&index<input.scenes.length-1?hint:pool.map((k,i)=>({k,score:i*3+(usage.get(k)||0)*.4+(k===previous?1:0)})).sort((a,b)=>a.score-b.score)[0].k;
  const occurrence=usage.get(kind)||0;usage.set(kind,occurrence+1);previous=kind;
  const names={opening:'大语言模型',tokenize:/拆成/.test(text)?'把问题拆成词元':'什么是词元',incremental:'不是一次性生成',buildup:'一步步形成回答',context:/已生成|之后/.test(text)?'已生成的内容，成为新的上下文':'预测下一个词元',candidates:'候选词如何出现',sampling:'从候选中采样',corpus:'从语料中学习',training:'参数记录了搭配关系',paths:'同一问题，不同回答',verification:'流畅 ≠ 准确',evidence:/不存在|编出/.test(text)?'书名与数据，需要来源':'组合词元，还不等于核验',boundary:'输入、计算、输出',recap:'预测文本，核验事实'};
  const extracted=labels(text,binding),words=[...new Set([...extracted,...groundedWords(text)])],chosen=(domain==='language'&&extracted.length?extracted:words.filter(w=>!words.some(other=>other!==w&&other.includes(w)))).slice(0,6),hero=(domain==='language'&&names[kind])||chosen[0]||(!bad.test(binding?.hero||'')?binding?.hero:'')||text.split(/[，。！？；：]/).find(v=>v.length>2)?.slice(0,10)||text.slice(0,10);
  const clauses=(text.match(/[^，。！？；：]+[，。！？；：]?/g)||[text]).slice(0,40);
  const visual={version:2,domain,kind,variant:occurrence%4,camera:['push','track','pull'][index%3],hero,labels:chosen.length?chosen:clauses.slice(0,4).map(s=>s.slice(0,16)),clauses,example:quotation.slice(0,3),continuity:index>0?labels(input.scenes[index-1].text)[0]||'':'',forText:scene.text,style:style.id,source:kind===hint?'ai':'rules'};
  visual.objects=makeVisualObjects(scene,visual);visual.layout=chooseLayout(kind,style.id,visual.objects,history);
  if(input.motionPack?.recipes?.length){const recipe=chooseStyleMotion(style.id,visual,scene.text,history.map(v=>v.recipe).filter(Boolean),scene.motionRecipe);if(recipe&&input.motionPack.recipes.includes(recipe.id))visual.recipe=recipe.id;}
  history.push(visual);
  return {...scene,visual};
 });
 const kinds=scenes.map(s=>s.visual?.kind).filter(Boolean);
 const audit=auditVisuals({scenes});
 return {...input,scenes,visualDirection:{version:2,style:style.name,shotCount:scenes.length,uniqueStructures:new Set(kinds).size,uniqueMotions:new Set(scenes.map(s=>s.visual?.recipe).filter(Boolean)).size,structureCounts:Object.fromEntries(usage),...audit,method:'共用内容编排与重复检查；画风负责字体、配色、材质与运动，不决定固定镜头顺序。'}};
}
