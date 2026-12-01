// Editor and miniature for the shared normalized layer model.
const layerKinds={text:'文字',rect:'矩形',ellipse:'圆形',image:'图片',video:'视频'};
const layerEntrances={none:'直接出现',fade:'淡入','slide-up':'上推','slide-left':'左移',zoom:'缩放',blur:'模糊入场',spring:'弹性入场'};
let adaptiveCatalog=null;
let visualCatalog=null;
let directedPlanCache=null;
import('./visual-director.mjs').then(module=>{visualCatalog=module;renderScenes();}).catch(()=>{});
import('./effect-catalog.mjs').then(module=>{adaptiveCatalog=module;renderScenes();}).catch(()=>{});
function directedSceneVisual(scene,index){
  return directedPlanCache?.scenes[index]?.visual?.kind?directedPlanCache.scenes[index].visual:null;
}
function directedStateConfig(){return {production:state.production,motionPack:state.templateSnapshot?.motionPack,visualMode:currentVisualMode(),background:state.background,textColor:state.textColor,accent:state.accent,scenes:state.scenes};}
function refreshDirectedPlan(){
  if(!visualCatalog)return;
  const config=directedStateConfig();directedPlanCache=visualCatalog.canDirectVisuals(config)?visualCatalog.directVisuals(config):null;
  let audit=document.querySelector('#visual-audit');
  if(!audit){audit=document.createElement('details');audit.id='visual-audit';audit.className='sub-disclosure';sceneList.before(audit);}
  audit.hidden=!directedPlanCache;if(!directedPlanCache)return;
  const wasOpen=audit.open,report=directedPlanCache.visualDirection,summary=document.createElement('summary');summary.textContent='查看镜头编排检查';
  const info=document.createElement('p');info.className='setting-note';info.textContent=`${report.autoShots}个自动镜头 · ${report.uniqueStructures}种内容结构 · ${report.uniqueCompositions}种画面构成${report.uniqueMotions?' · '+report.uniqueMotions+'种风格动效':''}。`;
  const messages=report.warnings.length?report.warnings:['未发现连续三镜使用同一结构。'];
  const rows=messages.map(text=>{const p=document.createElement('p');p.className='setting-note';p.textContent=text;return p;});
  const link=document.createElement('a');link.href='shared-director-review.html';link.textContent='查看跨模板样片';link.target='_blank';link.rel='noopener';
  audit.replaceChildren(summary,info,...rows,link);audit.open=wasOpen;
}
function adaptiveMini(scene,index){
  if(!adaptiveCatalog)return '';
  const visual=directedSceneVisual(scene,index);
  if(visual){const palette=visualCatalog.visualStyleFor(directedStateConfig(),{...scene,visual});return `<div class="mini" style="background:${palette.background};--r:${RATIOS[state.ratio]};color:${palette.foreground}"><span class="scene-idx">${String(index+1).padStart(2,'0')}</span><div style="position:absolute;inset:22% 8%;text-align:center"><b style="font-size:16px">${esc(visual.hero)}</b><div style="height:1px;background:${palette.secondary};opacity:.5;margin:14px 5%"></div><span style="font-size:9px;color:${palette.accent}">${esc(visualCatalog.VISUAL_KINDS[visual.kind])}</span></div></div><div class="mini-cap"><span>第 ${index+1} 屏 · ${Number(scene.duration).toFixed(1)}s</span><span>${esc(visualCatalog.VISUAL_KINDS[visual.kind])} · ${esc(palette.name)}</span></div>`;}
  if(!scene.effect)return '';
  const effect=adaptiveCatalog.resolveEffect(scene,state.title),binding=effect.binding;
  return `<div class="mini" style="background:${state.background || '#080a09'};--r:${RATIOS[state.ratio]};--ac:${state.accent};color:${state.textColor || '#f5f3ed'}">
    <span class="scene-idx">${String(index+1).padStart(2,'0')}</span>
    <div style="position:absolute;inset:20% 8%;display:flex;align-items:center;justify-content:center;flex-direction:column;text-align:center;gap:6px"><b style="font-size:22px;color:var(--ac)">${esc(binding.hero)}</b><span style="font-size:9px">${binding.labels.slice(0,4).map(esc).join(' · ')}</span></div></div>
    <div class="mini-cap"><span>第 ${index+1} 屏 · ${Number(scene.duration).toFixed(1)}s</span><span>${esc(adaptiveCatalog.EFFECTS[effect.kind].name)}</span></div>`;
}
function layerOptions(values,current) {
  return Object.entries(values).map(([value,label])=>`<option value="${value}" ${value===current?'selected':''}>${label}</option>`).join('');
}
function selectSceneMotion(scene,value){
  delete scene.motionRecipe;
  if(value==='__auto__')delete scene.visual;
  else if(value.startsWith('__recipe__:')){delete scene.visual;scene.motionRecipe=value.slice(11);}
  else{scene.visual={manual:true};if(value)scene.effect={kind:value,pace:1,intensity:1};else delete scene.effect;}
}
function layerEditorHTML(scene) {
  const layers=scene.layers || [];
  const autoEnabled=visualCatalog?.canDirectVisuals(directedStateConfig());
  const visual=autoEnabled?directedSceneVisual(scene,state.scenes.indexOf(scene)):null;
  const recipes=autoEnabled&&state.templateSnapshot?.motionPack?.recipes?.length?visualCatalog?.motionRecipesFor(visualCatalog.visualStyleFor(directedStateConfig()).id)||[]:[];
  return `<details class="layer-editor"><summary>图层与转场 · ${layers.length} 层</summary>
    ${visual?`<p class="lbl">当前编排：${esc(visualCatalog.VISUAL_KINDS[visual.kind])}${visual.recipe?' · '+esc(visualCatalog.STYLE_RECIPES[visual.recipe]?.name):''}。可跟随文稿，也可单独选择本风格的动效。</p>`:''}
    <div class="scene-row">
      <label>话题动效 <select data-scene-field="adaptiveKind">${layerOptions({...autoEnabled?{'__auto__':'自动编排（跟随文稿）'}:{},...Object.fromEntries(recipes.map(r=>['__recipe__:'+r.id,r.name])),'':'普通文字',...Object.fromEntries(Object.entries(adaptiveCatalog?.EFFECTS || {}).map(([key,item])=>[key,item.name]))},scene.motionRecipe?'__recipe__:'+scene.motionRecipe:autoEnabled&&!scene.visual?.manual?'__auto__':scene.effect?.kind || '')}</select></label>
      ${scene.effect&&!visual ? `<label>节奏 <input data-scene-field="effectPace" type="number" min=".5" max="2" step=".1" value="${scene.effect.pace ?? 1}"></label><label>强度 <input data-scene-field="effectIntensity" type="number" min="0" max="1.5" step=".1" value="${scene.effect.intensity ?? 1}"></label><span class="lbl">关键词随当前文字更新</span>`:''}
      <label>入场转场 <select data-scene-field="transition">${layerOptions({cut:'硬切',fade:'淡入淡出','paper-wipe':'纸张擦除',push:'推镜切换'},scene.transition || 'cut')}</select></label>
      <label>转场秒数 <input data-scene-field="transitionDuration" type="number" value="${scene.transitionDuration ?? .5}" min=".05" max="2" step=".1"></label>
      <label><input data-scene-field="hideText" type="checkbox" ${scene.hideText?'checked':''}>隐藏原文字层</label>
    </div>
    ${scene.effect && !visual && (adaptiveCatalog?.EXTRA_EFFECTS[scene.effect.kind] || scene.effect.kind.startsWith('info_')) ? `<div class="scene-row">${Object.entries(adaptiveCatalog?.MOTION_CONTROLS || {}).filter(([key])=>!scene.effect.kind.startsWith('info_') || key!=='radius' || scene.effect.kind==='info_cards').map(([key,spec])=>`<label>${esc(spec.label)} <input data-motion-option="${key}" type="number" min="${spec.min}" max="${spec.max}" step="${spec.step}" value="${scene.effect.options?.[key] ?? spec.default}"></label>`).join('')}</div>
    `:''}
    ${scene.effect && !visual && adaptiveCatalog?.EXTRA_EFFECTS[scene.effect.kind] ? `<div class="scene-row"><label class="layer-upload-label chip-btn">替换动效图片/视频<input type="file" class="effect-media-upload" multiple accept="image/png,image/jpeg,image/webp,video/mp4,video/webm"></label><span class="effect-media-status">${scene.effect.media || scene.effect.mediaSlots?.length?'已选素材；换话题时会清空旧素材':'截图、设备、多卡、证据和纸卡模板支持素材槽；其他模板使用语义图形。'}</span><button class="chip-btn" data-clear-effect-media>清空动效素材</button></div>`:''}
    <div class="scene-row">${Object.entries(layerKinds).map(([kind,label])=>`<button class="chip-btn" data-add-layer="${kind}">＋${label}</button>`).join('')}
      <button class="chip-btn" data-layer-preset="focus">强调框</button><button class="chip-btn" data-layer-preset="callout">提示卡</button>
    </div>
    ${layers.map(layer=>`<div class="layer-item" data-layer-id="${esc(layer.id)}">
      <div class="scene-row"><b>${layerKinds[layer.kind]}</b><button class="chip-btn" data-layer-up>上移一层</button><button class="chip-btn" data-remove-layer>移除图层</button>
      <label><input type="checkbox" data-layer-field="behind" ${layer.behind?'checked':''}>置于原文字后</label></div>
      ${layer.kind==='text' ? `<label>文字来源 <select data-layer-field="bind">${layerOptions({custom:'独立文字',title:'跟随本屏文稿'},layer.bind || 'custom')}</select></label>
        <input class="input" data-layer-field="text" value="${esc(layer.text || '')}" aria-label="图层文字" placeholder="独立文字">
        <label>字号 <input type="number" data-layer-field="fontSize" value="${layer.fontSize ?? 64}" min="12" max="240"></label>` : ''}
      ${['image','video'].includes(layer.kind) ? `<label class="layer-upload-label chip-btn">选择${layerKinds[layer.kind]}<input type="file" class="layer-upload" accept="${layer.kind==='image'?'image/png,image/jpeg,image/webp':'video/mp4,video/webm'}"></label>
        <span class="layer-file">${layer.src?'已上传素材':'待选择素材'}</span>
        ${layer.kind==="video"?`<label><input type="checkbox" data-layer-field="soundEnabled" ${layer.muted===false?"checked":""}>保留视频原声</label><label>原声音量 <input data-layer-field="volume" type="number" min="0" max="1" step=".1" value="${layer.volume ?? 1}"></label>`:""}
        <label>填充 <select data-layer-field="fit">${layerOptions({cover:'填满',contain:'完整显示'},layer.fit || 'cover')}</select></label>` : ''}
      <div class="scene-row">
        ${[['x','横坐标'],['y','纵坐标'],['w','宽度'],['h','高度']].map(([key,label])=>`<label>${label} % <input data-layer-field="${key}" type="number" value="${Math.round(layer[key]*100)}" min="0" max="100"></label>`).join('')}
        <label>颜色 <input data-layer-field="color" type="color" value="${layer.color || '#d8ff3e'}"></label>
        <label>不透明度 <input data-layer-field="opacity" type="number" min="0" max="1" step=".1" value="${layer.opacity ?? 1}"></label>
        ${['rect','ellipse'].includes(layer.kind)?`<label><input data-layer-field="outline" type="checkbox" ${layer.outline?'checked':''}>仅边框</label>`:''}
      </div>
      <div class="scene-row"><label>入场 <select data-layer-field="enter">${layerOptions(layerEntrances,layer.enter || 'none')}</select></label>
        <label>延迟秒数 <input data-layer-field="delay" type="number" min="0" max="${scene.duration}" step=".1" value="${layer.delay || 0}"></label>
        <label>入场秒数 <input data-layer-field="enterDuration" type="number" min=".05" max="5" step=".1" value="${layer.enterDuration ?? .5}"></label></div>
    </div>`).join('')}</details>`;
}
function miniLayers(scene,behind) {
  return (scene.layers || []).filter(l=>Boolean(l.behind)===behind).map(layer=>{
    const style=`position:absolute;left:${Number(layer.x)*100}%;top:${Number(layer.y)*100}%;width:${Number(layer.w)*100}%;height:${Number(layer.h)*100}%;opacity:${Number(layer.opacity ?? 1)};z-index:${behind?0:2};border-radius:${layer.kind==='ellipse'?'50%':'4px'};overflow:hidden;`;
    const src=typeof layer.src==='string' && /^assets\/[a-f0-9-]+\.(png|jpg|jpeg|webp|mp4|webm)$/i.test(layer.src) ? 'video-template/public/'+layer.src : '';
    if (layer.kind==='image' && src) return `<img alt="" src="${src}" style="${style}object-fit:${layer.fit || 'cover'}">`;
    if (layer.kind==='video') return `<div style="${style}background:#33404c;display:grid;place-items:center;font-size:9px;color:white">视频</div>`;
    if (layer.kind==='text') return `<div style="${style}color:${esc(layer.color || '#fff')};display:grid;place-items:center;font-size:8px;font-weight:700">${esc(layer.bind==='title'?scene.text:layer.text || '')}</div>`;
    return `<div style="${style}background:${layer.outline?'transparent':esc(layer.color || '#d8ff3e')};${layer.outline?'border:1px solid '+esc(layer.color || '#d8ff3e')+';':''}"></div>`;
  }).join('');
}
function newLayer(kind) {
  return {id:uid(),kind,x:.1,y:.1,w:.4,h:.3,text:kind==='text'?'新的重点':'',bind:'custom',
    color:'#d8ff3e',enter:'fade',delay:0,enterDuration:.5,opacity:1,behind:kind==='rect'||kind==='ellipse',fontSize:64,fit:'cover'};
}
sceneList.addEventListener('click',event=>{
  const card=event.target.closest('.scene');
  if (!card) return;
  const scene=state.scenes[indexOfCard(card)];
  if (!scene) return;
  if(event.target.closest('[data-clear-effect-media]')){if(scene.effect){delete scene.effect.media;delete scene.effect.mediaSlots;}renderScenes();saveDraft();return;}
  const add=event.target.closest('[data-add-layer]');
  const preset=event.target.closest('[data-layer-preset]');
  const item=event.target.closest('[data-layer-id]');
  if (!add && !preset && !event.target.closest('[data-remove-layer],[data-layer-up]')) return;
  scene.layers ||= [];
  if ((add || preset) && scene.layers.length>=24) return toast('每屏最多24个图层');
  if (add) scene.layers.push(newLayer(add.dataset.addLayer));
  if (preset) {
    const focus=preset.dataset.layerPreset==='focus';
    scene.layers.push({...newLayer('rect'),x:.08,y:focus ? .26 : .68,w:.84,h:focus ? .48 : .2,
      outline:focus,opacity:focus?1:.25,enter:focus?'spring':'slide-up'});
  }
  const index=item ? scene.layers.findIndex(l=>l.id===item.dataset.layerId) : -1;
  if (index>=0 && event.target.closest('[data-remove-layer]')) scene.layers.splice(index,1);
  if (index>0 && event.target.closest('[data-layer-up]')) [scene.layers[index-1],scene.layers[index]]=[scene.layers[index],scene.layers[index-1]];
  const position=window.scrollY;
  renderScenes();
  const next=sceneList.querySelector(`[data-id="${scene.id}"] .layer-editor`);
  if (next) next.open=true;
  window.scrollTo(0,position);
  saveDraft();
});
sceneList.addEventListener('input',event=>{
  if(event.target.dataset.motionOption){
    const scene=state.scenes[indexOfCard(event.target.closest('.scene'))];
    if(scene?.effect){scene.effect.options ||= {};scene.effect.options[event.target.dataset.motionOption]=Number(event.target.value);saveDraft();}
    return;
  }
  const field=event.target.dataset.layerField, sceneField=event.target.dataset.sceneField;
  if (!field && !sceneField) return;
  const card=event.target.closest('.scene'), scene=state.scenes[indexOfCard(card)];
  if (!scene) return;
  if (sceneField) {
    if(sceneField==='adaptiveKind') {
      selectSceneMotion(scene,event.target.value);
    } else if(sceneField==='effectPace' || sceneField==='effectIntensity') {
      if(scene.effect) scene.effect[sceneField==='effectPace'?'pace':'intensity']=Number(event.target.value);
    } else scene[sceneField]=event.target.type==='checkbox' ? event.target.checked : sceneField==='transitionDuration' ? Number(event.target.value) : event.target.value;
  } else {
    const item=event.target.closest('[data-layer-id]'), layer=scene.layers.find(l=>l.id===item.dataset.layerId);
    if (!layer) return;
    let value=event.target.type==='checkbox' ? event.target.checked : event.target.type==='number' ? Number(event.target.value) : event.target.value;
    if (['x','y','w','h'].includes(field)) value/=100;
    if (field==='soundEnabled') layer.muted=!value;
    else layer[field]=value;
  }
  paintMini(card,scene,indexOfCard(card));
  updateScriptView();
  saveDraft();
});
sceneList.addEventListener('change',async event=>{
  if(event.target.matches('.effect-media-upload')){
    const files=Array.from(event.target.files || []),file=files[0],scene=state.scenes[indexOfCard(event.target.closest('.scene'))];
    if(!file || !scene?.effect)return;
    const status=event.target.closest('.scene-row').querySelector('.effect-media-status');status.textContent='正在上传素材…';
    try{if(files.length>4)throw new Error('每屏最多4个动效素材');const slots=[];for(const item of files){const response=await fetch('/api/assets?name='+encodeURIComponent(item.name),{method:'POST',body:item}),result=await response.json();if(!response.ok)throw new Error(result.error);slots.push({kind:item.type.startsWith('video/')?'video':'image',src:result.src,fit:'contain'});}delete scene.effect.media;scene.effect.mediaSlots=slots;status.textContent='已选择 '+slots.length+' 个素材，按顺序进入素材槽';saveDraft();}catch(error){status.textContent=error.message;}
    return;
  }
  if(event.target.dataset.sceneField==='adaptiveKind'){
    const card=event.target.closest('.scene'),scene=state.scenes[indexOfCard(card)],position=window.scrollY;
    selectSceneMotion(scene,event.target.value);
    renderScenes();const details=sceneList.querySelector(`[data-id="${scene.id}"] .layer-editor`);if(details)details.open=true;
    window.scrollTo(0,position);saveDraft();return;
  }
  if (!event.target.matches('.layer-upload')) return;
  const file=event.target.files[0];
  if (!file) return;
  const scene=state.scenes[indexOfCard(event.target.closest('.scene'))];
  const layer=scene.layers.find(l=>l.id===event.target.closest('[data-layer-id]').dataset.layerId);
  const label=event.target.closest('.layer-item').querySelector('.layer-file');
  label.textContent='正在上传…';
  try {
    const response=await fetch('/api/assets?name='+encodeURIComponent(file.name),{method:'POST',body:file});
    const data=await response.json();
    if (!response.ok) throw new Error(data.error);
    layer.src=data.src;
    label.textContent=file.name;
    const card=sceneList.querySelector(`[data-id="${scene.id}"]`);
    if (card) paintMini(card,scene,state.scenes.indexOf(scene));
    saveDraft();
  } catch(error) { label.textContent=error.message; }
});
renderScenes();


$('#soundtrack-upload').addEventListener('change',async event=>{
  const file=event.target.files[0];
  if (!file) return;
  const status=$('#soundtrack-status');
  status.textContent='正在上传音轨…';
  try {
    const response=await fetch('/api/assets?name='+encodeURIComponent(file.name),{method:'POST',body:file});
    const result=await response.json();
    if (!response.ok) throw new Error(result.error);
    state.audio=result.src;
    status.textContent='已选择 '+file.name;
    saveDraft();
  } catch(error) { status.textContent=error.message; }
});
$('#soundtrack-clear').addEventListener('click',()=>{
  state.audio='';
  $('#soundtrack-status').textContent='已移除音轨';
  saveDraft();
});

$('#soundtrack-volume').addEventListener('input',event=>{
  state.audioVolume=Number(event.target.value)/100;
  saveDraft();
});
$('#sound-toggle').addEventListener('click',()=>{
  player.muted=!player.muted;
  $('#sound-toggle').textContent=player.muted ? '开启声音' : '关闭声音';
});
