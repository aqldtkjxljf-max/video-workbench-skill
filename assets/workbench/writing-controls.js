function writingFromControls(){return {style:$('#writing-style').value,seconds:Number($('#writing-duration').value)};}
let writingPaintRun=0;
async function paintWritingControls(){
 const run=++writingPaintRun;
 const {normalizeWriting,writingProfile}=await import('./writing-profiles.mjs');
 if(run!==writingPaintRun)return;
 const settings=normalizeWriting(state.writing),profile=writingProfile(settings);
 $('#writing-style').value=settings.style;$('#writing-duration').value=String(settings.seconds);
 $('#writing-hint').textContent=(settings.style==='reflective'?'具体处境 → 观点与反对意见 → 回到生活':'核心回答 → 原因与过程 → 例子')+' · 约'+profile.min+'—'+profile.max+'字';
}
for(const selector of ['#writing-style','#writing-duration'])$(selector).addEventListener('change',()=>{
 state.writing=writingFromControls();paintWritingControls();saveDraft();
});
function renderWritingBasis(review){
 const panel=$('#writing-basis'),body=$('#writing-basis-body');
 body.replaceChildren();panel.hidden=!review?.writing;
 if(!review?.writing)return;
 const paragraph=(parent,value)=>{const p=document.createElement('p');p.textContent=value;parent.append(p);};
 paragraph(body,review.timingNote || '目标时长为估计，最终以配音实际时长为准。');
 if(review.outline){
  const labels={question:'核心问题',thesis:'主要主张',assumption:'隐含前提',example:'具体例子',objection:'反对意见',boundary:'成立边界',returnToLife:'回到生活'};
  for(const [key,label] of Object.entries(labels))paragraph(body,label+'：'+(review.outline[key] || ''));
 }
 if(review.writing.style==='reflective')paragraph(body,review.references?.length?'以下依据区分原文、转述与创作延伸。':'本稿未采用古籍引文；以主题本身组织论证，不强行引用。');
 for(const card of review.cards || []){
  const item=document.createElement('details'),summary=document.createElement('summary');
  summary.textContent='《'+card.title+'》 · '+card.chapter;item.append(summary);
  paragraph(item,'版本：'+card.edition+' · 提交 '+card.commit.slice(0,12));
  paragraph(item,'原文：'+card.original);paragraph(item,'卡片解释：'+card.interpretation);paragraph(item,'适用边界：'+card.limits);
  for(const ref of (review.references || []).filter(r=>r.cardId===card.id))paragraph(item,({quote:'直接引用',paraphrase:'观点转述',extension:'创作延伸'}[ref.kind] || '关联')+'：'+ref.claim);
  const link=document.createElement('a');link.textContent='查看已下载版本的来源';
  if(/^https:\/\/github\.com\//.test(card.repository))link.href=card.repository+'/tree/'+encodeURIComponent(card.commit);
  link.target='_blank';link.rel='noopener noreferrer';item.append(link);body.append(item);
 }
 const thought=(review.history || []).filter(item=>item.thoughtFeedback).length;
 if(thought)paragraph(body,'已完成'+thought+'轮思想审校；文献相关性与解释仍可在上方原文中复核。');
}
paintWritingControls();
renderWritingBasis(state.review);
