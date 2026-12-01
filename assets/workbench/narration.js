let availableVoiceCatalog=[];
let previewVoiceRun=0;
function currentVoiceProfile() {
  const voice=$('#narration-voice').value;
  if (!voice) throw new Error('本地音色尚未就绪');
  return {voice,rate:Number($('#narration-rate').value) || 0};
}
function paintNarration() {
  if (!$('#narration-auto')) return;
  $('#narration-auto').checked=Boolean(state.autoNarration);
  if (state.voiceProfile) {
    if([...$('#narration-voice').options].some(o=>o.value===state.voiceProfile.voice))$('#narration-voice').value=state.voiceProfile.voice;
    $('#narration-rate').value=state.voiceProfile.rate;
  }
}
async function synthesizeNarration(content,profile) {
  if(state.voicePreviewBusy)throw new Error('正在合成试听，请完成后再替换配音');
  if (state.narrationBusy) throw new Error('已有配音任务正在处理');
  if (!content.scenes?.length) throw new Error('请先生成或填写分镜');
  state.narrationBusy=true;
  try {
    const response=await fetch('/api/narration',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({texts:content.scenes.map(scene=>scene.text),...profile,alignCaptions:true})});
    const result=await response.json();
    if (!response.ok) throw new Error(result.error || '配音失败');
    if (result.segments?.length!==content.scenes.length) throw new Error('配音段落数量不匹配');
    const {applyNarrationResult}=await import('./narration-timeline.mjs');
    applyNarrationResult(content,result,{captions:$('#captions-enabled').checked});
    return content;
  } finally { state.narrationBusy=false; }
}
$('#narration-auto').addEventListener('change',event=>{
  state.autoNarration=event.target.checked;
  if (state.autoNarration) {
    try { state.voiceProfile=currentVoiceProfile(); } catch(error) { $('#narration-status').textContent=error.message; }
  }
  saveDraft();
});
for (const selector of ['#narration-voice','#narration-rate']) {
  $(selector).addEventListener('change',()=>{
    try { state.voiceProfile=currentVoiceProfile(); saveDraft();previewVoiceRun++;$('#voice-preview-player').pause();$('#voice-preview-player').hidden=true;$('#narration-status').textContent='已选择新音色；现有配音未改变，点击替换全部配音后生效。'; }
    catch(error) { $('#narration-status').textContent=error.message; }
  });
}
$('#narration-generate').addEventListener('click',async()=>{
  if (aiBusy || state.narrationBusy) return toast('正在生成内容，请等待当前任务完成');
  const button=$('#narration-generate'), status=$('#narration-status');
  button.disabled=true;
  status.textContent='正在生成本地配音…';
  const content=contentFromState(), signature=JSON.stringify(content);
  try {
    await synthesizeNarration(content,currentVoiceProfile());
    if (JSON.stringify(contentFromState())!==signature) throw new Error('制作内容已修改，请对当前内容重新生成配音');
    state.autoNarration=true;
    applyPlan(content);
    status.textContent='已替换全部配音，字幕按新音色实际时长对齐；渲染后更新成片。';
  } catch(error) { status.textContent=error.message; }
  finally { button.disabled=false; }
});
(async()=>{
  try {
    const response=await fetch('/api/voices');
    const result=await response.json();
    if (!response.ok || !result.voices?.length) throw new Error(result.error || '没有可用本地音色');
    const picker=$('#narration-voice');
    availableVoiceCatalog=result.voices;
    $('#voice-preview-btn').disabled=false;
    populateVoicePicker(state.voiceProfile?.voice || result.voices.find(v=>v.culture==='zh-CN')?.name);
    paintNarration();
    $('#narration-status').textContent='可用音色 '+result.voices.length+' 个；先试听，再替换配音。';
  } catch(error) {
    $('#narration-generate').disabled=true;
    $('#narration-status').textContent='本地配音暂不可用';
  }
})();


function populateVoicePicker(selected=$('#narration-voice').value){
  const picker=$('#narration-voice'),query=$('#voice-search').value.trim().toLowerCase();
  const groups=new Map();picker.replaceChildren();
  for(const voice of availableVoiceCatalog){
    const gender=voice.gender==='Male'?'男声':'女声';
    if(query && !(voice.name+' '+voice.label+' '+voice.culture+' '+gender).toLowerCase().includes(query) && voice.name!==selected)continue;
    const key=(voice.engine || 'Windows 本地')+' · '+(voice.culture==='zh-CN'?'中文':'英文')+' · '+gender;
    if(!groups.has(key)){const group=document.createElement('optgroup');group.label=key;picker.append(group);groups.set(key,group);}
    groups.get(key).append(new Option(voice.label || voice.name,voice.name));
  }
  if([...picker.options].some(o=>o.value===selected))picker.value=selected;
}
$('#voice-search').addEventListener('input',()=>populateVoicePicker());
$('#voice-preview-btn').addEventListener('click',async()=>{
  if(state.narrationBusy || aiBusy)return toast('正在生成内容，请稍候试听');
  const button=$('#voice-preview-btn'),status=$('#narration-status'),player=$('#voice-preview-player');
  const profile=currentVoiceProfile(),text=$('#voice-preview-text').value.trim();
  if(!text)return toast('先填写试听文案');
  const run=++previewVoiceRun;state.voicePreviewBusy=true;button.disabled=true;$('#narration-generate').disabled=true;status.textContent='正在合成试听；首次加载开源模型需要稍候…';
  try{
    const response=await fetch('/api/narration',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({texts:[text],...profile})});
    const result=await response.json();if(!response.ok)throw new Error(result.error || '试听失败');
    if(run!==previewVoiceRun)return;
    player.src='video-template/public/'+result.segments[0].src;player.hidden=false;await player.play().catch(()=>{});
    const voice=availableVoiceCatalog.find(v=>v.name===profile.voice);status.textContent='正在试听：'+(voice?.label || profile.voice)+'；未修改当前视频配音。';
  }catch(error){if(run===previewVoiceRun)status.textContent='试听失败：'+error.message;}
  finally{state.voicePreviewBusy=false;button.disabled=false;$('#narration-generate').disabled=false;}
});
