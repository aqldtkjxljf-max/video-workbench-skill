export function selectPhilosophyCards(topic,cards,limit=3){
 const normalized=String(topic).toLowerCase();
 return cards.map(card=>({card,score:card.tags.reduce((sum,tag)=>sum+(normalized.includes(tag.toLowerCase())?tag.length:0),0)}))
  .filter(item=>item.score>0).sort((a,b)=>b.score-a.score).slice(0,limit).map(item=>item.card);
}
export async function loadPhilosophyCards(){
 const response=await fetch('data/philosophy/cards.json',{cache:'no-store'});
 if(!response.ok)throw new Error('精选文献卡片读取失败，请确认本机服务已启动');
 const result=await response.json();
 if(!Array.isArray(result.cards))throw new Error('精选文献卡片格式无效');
 return result.cards;
}
export function validateReferences(references=[],cards,script){
 if(!Array.isArray(references)||references.length>4)throw new Error('文献依据最多4条');
 const compact=s=>String(s).replace(/\s/g,'');
 const authors=new Set(references.map(ref=>cards.find(c=>c.id===ref.cardId)?.author).filter(Boolean));
 if(authors.size>1)throw new Error('一条短稿只保留一位思想家的主要视角，其余内容用具体论证展开');
 return references.map(ref=>{
  const card=cards.find(c=>c.id===ref.cardId);
  if(!card || !['paraphrase','extension','quote'].includes(ref.kind) || typeof ref.claim!=='string' || !ref.claim || !compact(script).includes(compact(ref.claim)))throw new Error('文献依据必须指向已提供卡片及当前正文中的具体语句');
  if(ref.kind==='quote' && (typeof ref.quote!=='string'||!ref.quote.trim()||!compact(card.original).includes(compact(ref.quote))||!compact(ref.claim).includes(compact(ref.quote))))throw new Error('直接引文必须与所提供原文逐字对应；译述请标记paraphrase');
  return {cardId:card.id,claim:ref.claim,kind:ref.kind,...(ref.kind==='quote'?{quote:ref.quote}:{})};
 });
}
