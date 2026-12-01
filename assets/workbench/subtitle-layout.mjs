const segmenter=new Intl.Segmenter('zh-CN',{granularity:'word'});
const protectedTerms=/聊天语言模型|语言模型|候选词元|下一个词元|一轮一轮|[A-Za-z][A-Za-z0-9.+#-]*|\d+(?:\.\d+)?%?/g;

// Keep words/names together; punctuation stays with the preceding phrase.
export function subtitleWords(text) {
  const tokens=[];let cursor=0;
  for(const match of text.matchAll(protectedTerms)){
    tokens.push(...Array.from(segmenter.segment(text.slice(cursor,match.index)),p=>p.segment),match[0]);
    cursor=match.index+match[0].length;
  }
  tokens.push(...Array.from(segmenter.segment(text.slice(cursor)),p=>p.segment));
  return tokens.filter(Boolean);
}
export function readableChunks(text,max=22) {
  const clean=String(text).replace(/\s+/g,'');
  const clauses=clean.match(/[^，。！？；：]+[，。！？；：]?/g) || [clean];
  const chunks=[];
  for(const clause of clauses){
    let row='';
    for(const word of subtitleWords(clause)){
      const punctuation=/^[，。！？；：、）】”’]+$/.test(word);
      if(row && Array.from(row+word).length>max && !punctuation && !/[的地得和与或在从把被是为对将]$/.test(row)){
        chunks.push(row);row=word;
      }else row+=word;
    }
    if(row)chunks.push(row);
  }
  // A tiny lead-in is easier to read with the phrase that follows it.
  for(let i=0;i<chunks.length-1;i++)if(chunks[i].length<5 && chunks[i].length+chunks[i+1].length<=max){chunks.splice(i,2,chunks[i]+chunks[i+1]);i--;}
  return chunks.filter(Boolean);
}
export function createSubtitleCues(text,duration,fps=30) {
  const chunks=readableChunks(text);
  const frames=Math.max(1,Math.round(duration*fps));
  // Do not flash a short clause for a fraction of a second: merge adjacent phrases.
  while(chunks.length>1 && frames/chunks.length<fps*1.2){
    let index=0;for(let i=1;i<chunks.length-1;i++)if(chunks[i].length+chunks[i+1].length<chunks[index].length+chunks[index+1].length)index=i;
    chunks.splice(index,2,chunks[index]+chunks[index+1]);
  }
  const weights=chunks.map(t=>Math.max(6,t.replace(/[，。！？；：、]/g,'').length));
  const total=weights.reduce((a,b)=>a+b,0);let cursor=0,weight=0;
  return chunks.map((text,i)=>{weight+=weights[i];const end=i===chunks.length-1?frames:Math.round(frames*weight/total);const cue={text,start:cursor/fps,end:end/fps};cursor=end;return cue;});
}
export function captionsToSrt(scenes,fps=30) {
  const time=s=>{const ms=Math.round(s*1000);return `${String(Math.floor(ms/3600000)).padStart(2,'0')}:${String(Math.floor(ms/60000)%60).padStart(2,'0')}:${String(Math.floor(ms/1000)%60).padStart(2,'0')},${String(ms%1000).padStart(3,'0')}`;};
  let offset=0,index=0;const blocks=[];
  for(const scene of scenes){for(const cue of scene.captions || [])blocks.push(`${++index}\n${time(offset+cue.start)} --> ${time(offset+cue.end)}\n${cue.text}`);offset+=Math.round(scene.duration*fps)/fps;}
  return blocks.join('\n\n')+'\n';
}
