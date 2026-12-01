/// <reference lib="es2022.intl" />
export const textWidth = (text:string,size:number) => Array.from(text).reduce((sum,char)=>
  sum+size*(/[\u4e00-\u9fff]/.test(char) ? 1 : char===' ' ? .3 : /[A-Z]/.test(char) ? .72 : .62),0);

export const fitText = (text:string,size:number,width:number) =>
  Math.min(size,width/Math.max(1,textWidth(text,1)*1.12));

const key=(value:string)=>value.normalize('NFKC').toLocaleLowerCase().replace(/[\s\p{P}\p{S}]/gu,'');
export function supportingWords(text:string,words:string[] = []) {
  const central=key(text), seen=new Set<string>();
  return words.filter(word=>{
    const normalized=key(word);
    if (!normalized || central.includes(normalized) || seen.has(normalized)) return false;
    seen.add(normalized);
    return true;
  }).slice(0,8);
}

export function emphasisKeyword(text:string,keyword='') {
  const total=Array.from(text.replace(/[\s\p{P}\p{S}]/gu,'')).length;
  const selected=Array.from(keyword.replace(/[\s\p{P}\p{S}]/gu,'')).length;
  // A highlight supports a statement; it never paints the whole statement.
  return selected>0 && selected<=total*.45 && text.includes(keyword) ? keyword : '';
}

export function referenceMotion(layout:string,index:number):'focus'|'slide'|'type'|'mask'|'cascade'|'rise' {
  if (layout==='kinetic') return 'cascade';
  if (layout==='orbit') return 'focus';
  if (layout==='left') return 'slide';
  return (['focus','slide','type','mask','cascade','rise'] as const)[index%6];
}

export function wordGroups(text:string) {
  const groups:number[]=[];
  const segmenter=new Intl.Segmenter('zh-CN',{granularity:'word'});
  let group=0;
  for (const part of segmenter.segment(text)) {
    for (const char of Array.from(part.segment)) groups.push(group);
    if (part.isWordLike) group++;
  }
  return groups;
}
