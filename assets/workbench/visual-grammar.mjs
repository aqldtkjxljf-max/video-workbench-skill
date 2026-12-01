export const LAYOUTS={opening:['title-map','title-split'],recap:['return-loop','summary-stack'],process:['flow','vertical','steps'],compare:['split','balance'],condition:['branch','decision'],cycle:['cycle','return-loop'],filter:['funnel','sieve'],search:['scan','pullout'],storage:['stack','archive'],transformation:['morph','before-after'],metric:['number','number-strip'],boundary:['boundary','nested'],constellation:['radial','network'],layers:['layers','cascade'],corpus:['gather','stack'],paths:['branch','split'],verification:['split','balance'],evidence:['scan','pullout'],focus:['spotlight','type-reveal'],eye:['gesture'],pose:['gesture'],tokenize:['cascade','layers'],incremental:['type-reveal','steps'],buildup:['gather','flow'],context:['return-loop','flow','vertical','cycle'],candidates:['branch','radial'],sampling:['cycle','branch'],training:['network','layers']};
export const ALL_LAYOUTS=[...new Set(Object.values(LAYOUTS).flat())];
const noise=/^(例如|比如|因此|所以|总之|核心|能力|根据|继续|模型|可能|已有|同一|机制|今天|之后|之前|大量|最终|通过|只是|这个|这些|一个|一种|可以|我们|它们|进行|这样|时候|其中|以及|然后|首先|通常|需要|不会|能够|看到|出现|每个|中的|怎样|如何|为什么|起来|变得|得到|清楚|逐渐|相比|对比|随手|一部|并不|一次|相连|连接|关联|互相|相互|汇入|流入|一项|一段|先把|遇到|回到|具体|复杂|逐项|未必|每次)$/;
export const MOTIFS=['none','water','vapor','drop','cloud','sun','book','tag','document','folder'];
export function inferMotif(text){const rules=[[/水蒸气|蒸汽|蒸发/,'vapor'],[/水滴|雨|露珠/,'drop'],[/云/,'cloud'],[/太阳|阳光/,'sun'],[/归档|存储|文件夹/,'folder'],[/书名|书籍|书架|一本书|目录/,'book'],[/标签/,'tag'],[/资料|文献|文章|网页/,'document'],[/水面|海洋|河流|液态水|水/,'water']];return rules.find(([re])=>re.test(text))?.[1]||'none';}
const segmenter=new Intl.Segmenter('zh-CN',{granularity:'word'});
export function groundedWords(text){return [...new Set([...segmenter.segment(text)].filter(s=>s.isWordLike&&s.segment.length>=2&&!noise.test(s.segment)).map(s=>s.segment))].slice(0,8);}
export function generalCandidates(text,index,count){
 if(index===0)return ['opening'];if(index===count-1)return ['recap'];
 const rules=[[/眼睑.*(?:闭|张)|眼皮.*(?:闭|张)|闭(?:上|合)?(?:双)?眼|睁(?:开)?(?:双)?眼/,'eye'],[/侧卧|屈膝|仰卧|躺下/,'pose'],[/如果|否则|满足.*条件|不满足/,'condition'],[/循环|反复|重试|每一轮|再回到/,'cycle'],[/筛选|过滤|漏斗|保留.*去掉|剔除/,'filter'],[/检索|查找|资料库|搜索/,'search'],[/存储|存入|归档|收进|保存到/,'storage'],[/变成|转化|蒸发|凝结|从.+变为/,'transformation'],[/上限|超过|边界|范围|容纳/,'boundary'],[/相比|对比|前者|后者|区别|而是/,'compare'],[/核验|核对|来源|证据|不存在|编出/,'evidence'],[/先.+再|首先|接着|随后|然后|步骤|流程|传递/,'process'],[/相连|连接|关联|互相|相互/,'constellation'],[/包含|组成|分别|一方面|一部分.*另一部分|分成/,'layers'],[/\d+(?:\.\d+)?\s*(?:%|％|秒|分钟|小时|倍|层|组|个|本|年)/,'metric']];
 const found=rules.map(([p,k],i)=>({kind:k,at:text.search(p),order:i})).filter(r=>r.at>=0).sort((a,b)=>a.at-b.at||a.order-b.order).map(r=>r.kind);
 if(found.length){const gesture=found.find(k=>k==='eye'||k==='pose'),returning=found.includes('cycle')&&/回到.+(?:起点|开始|原点)|循环继续|循环往复|每一轮/.test(text);if(returning)return ['cycle',...found.filter(k=>k!=='cycle')];return gesture&&!(found.includes('condition')&&text.startsWith('如果'))?[gesture,...found.filter(k=>k!==gesture)]:found;}
 const clauses=text.split(/[，。！？；：]/).filter(Boolean);
 return clauses.length>1?['layers','focus']:['focus'];
}
export function applicableHint(kind,text){
 const required={condition:/如果|否则|条件|满足/,cycle:/循环|反复|重试|每一轮|回到/,filter:/筛选|过滤|剔除|保留|漏斗/,eye:/眼睑.*(?:闭|张)|眼皮.*(?:闭|张)|闭(?:上|合)?(?:双)?眼|睁(?:开)?(?:双)?眼/,pose:/侧卧|屈膝|仰卧|躺下/,metric:/\d/,verification:/流畅.*事实|事实.*流畅/};
 return !required[kind]||required[kind].test(text);
}
export function chooseLayout(kind,style,objects,history){
 const choices=LAYOUTS[kind]||LAYOUTS.layers;
 const counts=history.reduce((m,s)=>(m[s.layout]=(m[s.layout]||0)+1,m),{}),last=history[history.length-1];
 return choices.map((layout,i)=>({layout,score:(counts[layout]||0)*2+(last?.layout===layout?6:0)+(history.slice(-3).some(s=>s.layout===layout)?1:0)+i*.1+(style==='keyword'&&layout==='type-reveal'?-.2:0)})).sort((a,b)=>a.score-b.score)[0].layout;
}
function revealTime(scene,start,index,count){
 if(scene.captionTiming==='voice'&&scene.captions?.length){let offset=0;for(const cue of scene.captions){offset+=cue.text.replace(/\s/g,'').length;if(start<offset)return Math.min(cue.start,scene.duration-.2);}}
 return Math.min(scene.duration*.68,.15+index*(scene.duration*.6/Math.max(1,count-1)));
}
export function makeVisualObjects(scene,visual){
 const text=scene.text.replace(/\s/g,''),clauses=visual.clauses.map(s=>s.replace(/[，。！？；：]+$/g,''));
 let items=['focus','constellation','training','tokenize'].includes(visual.kind)?visual.labels:clauses;
 if(visual.kind==='condition'&&clauses[0]?.startsWith('如果')){
  const condition=clauses[0],rest=text.slice(condition.length).replace(/^[，；：]+/,'').replace(/[。；]+$/,''),split=rest.indexOf('否则');
  items=[condition,...(split<0?[rest]:[rest.slice(0,split).replace(/[，；]+$/,''),rest.slice(split)])].filter(Boolean);
 }
 if(visual.kind==='metric')items=text.match(/\d+(?:\.\d+)?\s*(?:%|％|秒|分钟|小时|倍|层|组|个|本|年)/g)||items;
 if(items.length<2&&visual.labels.length>1&&!['focus','metric'].includes(visual.kind))items=visual.labels;
 return [...new Set(items)].slice(0,6).map((value,index)=>{
  const label=value.length>96?(groundedWords(value).slice(0,3).join('、')||value.slice(0,96)):value;
  // Discontiguous excerpts are separate nodes, never invented composite facts.
  const content=text.includes(label)?label:value.slice(0,96),start=Math.max(0,text.indexOf(content));
  const role=visual.kind==='filter'?/保留|留下|通过/.test(content)?'keep':/重复|剔除|去掉|筛掉|过滤掉/.test(content)?'exclude':'neutral':visual.kind==='condition'?index?'action':'condition':'neutral';
  return {text:content,start,end:start+content.length,at:revealTime(scene,start,index,items.length),role,motif:inferMotif(content)};
 });
}
export function auditVisuals(input){
 const scenes=(input.scenes||[]).filter(s=>s.visual?.kind),counts={},warnings=[];let run=1;
 for(let i=0;i<scenes.length;i++){
  const v=scenes[i].visual,key=v.kind+'/'+(v.layout||v.variant);counts[key]=(counts[key]||0)+1;
  if(i&&key===scenes[i-1].visual.kind+'/'+(scenes[i-1].visual.layout||scenes[i-1].visual.variant))run++;else run=1;
  if(run===3)warnings.push(`第${i-1}至${i+1}个自动镜头连续使用相同结构，建议调整文稿或镜头设计`);
 }
 const body=scenes.filter(s=>!['opening','recap'].includes(s.visual.kind)),bodyKeys=body.map(s=>s.visual.kind+'/'+(s.visual.layout||s.visual.variant));
 if(body.length>=6&&new Set(bodyKeys).size<Math.min(4,Math.ceil(body.length/3)))warnings.push('中段镜头变化较少，当前文稿可能需要更明确的过程、关系或例子');
 return {autoShots:scenes.length,uniqueStructures:new Set(scenes.map(s=>s.visual.kind)).size,uniqueCompositions:Object.keys(counts).length,compositionCounts:counts,warnings};
}
