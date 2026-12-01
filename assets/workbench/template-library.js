// Versioned reference recipes, adapted to the existing browser analysis workflow.
let loadedTemplate = null;
let templateLoadRun = 0;
const templatePicker = $('#template-library');
const templateVersion = $('#template-version');
const templateMessage = $('#template-status');
let templateHierarchy = null;
const TEMPLATE_SELECTION_KEY='video-workbench-template-selection';
function savedTemplateSelection(){try{return JSON.parse(localStorage.getItem(TEMPLATE_SELECTION_KEY)) || {};}catch{return {};}}
function rememberTemplateSelection(){localStorage.setItem(TEMPLATE_SELECTION_KEY,JSON.stringify({id:templatePicker.value,version:templateVersion.value}));}
function resetTemplateSelection(){
  templatePicker.value='';templateVersion.replaceChildren(new Option('最新版本',''));
  window.templatePreviewUI?.select('');
  $('#template-breakdown').hidden=true;$('#template-breakdown').open=false;
  rememberTemplateSelection();
}
templateVersion.addEventListener('change',()=>{rememberTemplateSelection();templateMessage.textContent='下次生成将使用所选模板的'+(templateVersion.value?' v'+templateVersion.value:'最新版本')+'；加载示例可查看模板分镜。';});

async function templateRequest(url, options) {
  const response = await fetch(url,options);
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || '模板操作失败');
  return result;
}
async function refreshTemplates(selectedId = templatePicker.value || savedTemplateSelection().id) {
  const {templates} = await templateRequest('/api/templates');
  const {buildTemplateHierarchy} = await import('./template-groups.mjs');
  templateHierarchy=buildTemplateHierarchy(templates);
  templatePicker.replaceChildren(new Option('选择主模板',''));
  templateHierarchy.mains.forEach(t=>templatePicker.append(new Option(t.displayName,t.id)));
  const resolved=templateHierarchy.resolve(selectedId);
  templatePicker.value=resolved || '';
  window.templatePreviewUI?.sync(templateHierarchy.mains,templatePicker.value);
  if(resolved!==selectedId){
    // A child version belongs to a different record; use the parent's latest version.
    templateVersion.value='';
    rememberTemplateSelection();
  }
}
function syncTemplateSave() {
  $('#template-save').disabled=!selectedRecipe();
}
$('#ref-file').addEventListener('change',()=>{
  loadedTemplate=null;
  state.templateSnapshot=null;
  resetTemplateSelection();
  templateLoadRun++;
  $('#template-name').value='';
  $('#template-save').textContent='保存参考模板';
  templateMessage.textContent='';
});
new MutationObserver(syncTemplateSave).observe($('#ref-result'),{attributes:true,attributeFilter:['hidden']});
refFrames.addEventListener('change',syncTemplateSave);

async function showSelectedTemplate(version='') {
  const run=++templateLoadRun;
  window.templatePreviewUI?.select(templatePicker.value);
  $('#template-breakdown').hidden=true;
  $('#template-breakdown').open=false;
  templateVersion.replaceChildren(new Option('最新版本',''));
  rememberTemplateSelection();
  loadedTemplate=null;
  if (!templatePicker.value) {state.templateSnapshot=null;$('#template-breakdown').hidden=true;templateMessage.textContent='下次生成使用默认样式。';saveDraft();return;}
  templateMessage.textContent='正在读取模板；下次生成将自动使用当前选择，无需先加载示例。';
  try {
    const record=await templateRequest('/api/templates/'+encodeURIComponent(templatePicker.value)+(version?'?version='+encodeURIComponent(version):''));
    if (run!==templateLoadRun) return;
    for(let i=record.latestVersion;i>=1;i--) templateVersion.add(new Option('v'+i,String(i)));
    templateVersion.value=version;
    rememberTemplateSelection();
    templateMessage.textContent='已选「'+record.name+'」 · v'+record.version;
    await renderTemplateBreakdown(record.content,run);
  } catch(error) { templateMessage.textContent=error.message; }
}
templatePicker.addEventListener('change',()=>showSelectedTemplate());
async function renderTemplateBreakdown(content,run){
 const panel=$('#template-breakdown'),body=$('#template-breakdown-body');
 const {EFFECTS,MOTION_CONTROLS}=await import('./effect-catalog.mjs');
 if(run!==templateLoadRun)return;
 if(content?.motionPack?.recipes?.length){
  const {STYLE_RECIPES}=await import('./style-motion-catalog.mjs');if(run!==templateLoadRun)return;
  const recipes=content.motionPack.recipes.map(id=>STYLE_RECIPES[id]).filter(Boolean);
  panel.hidden=false;panel.querySelector('summary').textContent='查看风格与内含动效（'+recipes.length+'）';
  body.innerHTML='<p>根据文稿语义选择动效，同类镜头会轮换构图。分镜设置中也可单独指定；横竖屏跟随工作台设置。</p>'+recipes.map(r=>`<details class="motion-breakdown"><summary>${esc(r.name)}</summary><p>${esc(r.description)}</p><p>展开顺序：${esc(r.sequence)}</p><p>灵活变化：${esc(r.variation)}</p></details>`).join('')+'<p><a href="' +(content.motionPack.group==='星河纪事'?'chronicle-style.html':'motion-library.html')+'" target="_blank" rel="noopener">查看30个动效与风格预览</a></p>';
  return;
 }
 if(content?.referenceDesign){
  const design=content.referenceDesign;panel.hidden=false;panel.querySelector('summary').textContent='查看风格与内含动效（'+design.effects.length+'）';
  body.innerHTML=`<p>${esc(design.description)}</p>`+design.effects.map(item=>`<details class="motion-breakdown"><summary>${esc(item.name)}</summary><p>参考观察窗口：${esc(item.window)}</p><p>${esc(item.sequence)}</p><p>灵活变化：${esc(item.variation)}</p></details>`).join('')+'<p>按当前文稿选择和组合，不循环套用固定镜头；图示不冒充实测数据。</p><a href="new-reference-templates.html" target="_blank" rel="noopener">查看新主题样片</a>';
  return;
 }
 const kinds=[...new Set([...(content?.motionPack?.kinds || []),...(content?.scenes || []).map(scene=>scene.effect?.kind)].filter(kind=>EFFECTS[kind]))];
 const children=templateHierarchy?.mains.find(t=>t.id===templatePicker.value)?.children || [];
 const count=content?.reference30 ? children.length : kinds.length;
 panel.hidden=!count;
 panel.querySelector('summary').textContent='查看内含动效（'+count+'）';
 const clock=value=>`${Math.floor(value/60).toString().padStart(2,'0')}:${(value%60).toFixed(2).padStart(5,'0')}`;
 if(content?.reference30){
   body.innerHTML=children.map(t=>`<details class="motion-breakdown"><summary>${esc(t.name.replace(/^动效·|^示例·/,''))}</summary><p><a href="reference-lab.html?template=${encodeURIComponent(t.id)}" target="_blank" rel="noopener">查看逐层复刻与动效参数</a></p></details>`).join('');
   return;
 }
 const fullDetails=kind=>{const item=EFFECTS[kind];return `<p><b>可调参数：</b>${Object.values(MOTION_CONTROLS).map(spec=>`${esc(spec.label)} ${spec.min}–${spec.max}（默认${spec.default}）`).join('；')}；另可调整分镜时长、速度、强度、强调色和素材槽。</p><p>${esc(item.exclusions)}</p>`;};
 body.innerHTML=kinds.map(kind=>{const item=EFFECTS[kind],ref=item.refs?.[0];
 if(!ref)return `<details class="motion-breakdown"><summary>${esc(item.name)}</summary><p>${esc(item.description)}</p><p>原片时点：${esc(item.source)}</p>${fullDetails(kind)}</details>`;
 return `<details class="motion-breakdown"><summary>${esc(item.name)} · ${ref.video==='ai'?'阿川原片':ref.video==='info'?'电子智人':'人生教程'} ${clock(ref.start)}–${clock(ref.end)}</summary>
 <p>${esc(item.description)} · <a target="_blank" rel="noopener" href="${ref.video==='info'?'information-style.html#'+kind:'reference-review.html?kind='+kind}">原片 / 模板 / 成片对照</a></p>
 <p>保留动效结构说明，不随技能携带原片截图。这是可换题的结构模板，模板默认时间轴会随分镜时长调整。</p>
 <p><b>图层顺序：</b>${item.layers.map(layer=>esc(layer.name)).join(' → ')}</p>
 <p><b>模板默认布局：</b>1920×1080；主要锚点（x/y/宽/高）${item.geometry.anchors.map(bounds=>bounds.join('/')).join('；')}。${esc(item.geometry.note)}</p>
 <p><b>分步时序：</b>入场时长由“入场秒数÷速度”控制；辅助节点按“分步间隔”依次显示；最后“退场秒数”淡出。</p>
 <p><b>内容绑定：</b>${Object.values(item.bindings).map(esc).join('；')}</p>
 <p><b>默认时间轴：</b>${item.timeline.map(phase=>`${Math.round(phase.at*100)}–${Math.round(phase.end*100)}% ${esc(phase.action)}`).join('；')}</p>
 ${fullDetails(kind)}</details>`;}).join('')+`<p>生成时会根据文稿自动编排这些动效。需要微调时，在下方分镜展开「分镜设置」。</p>`;
}
$('#template-load').addEventListener('click',async()=>{
  if (!templatePicker.value) { templateMessage.textContent='请先选择模板'; return; }
  const run=++templateLoadRun;
  try {
    const version=templateVersion.value;
    const record=await templateRequest('/api/templates/'+encodeURIComponent(templatePicker.value)+(version?'?version='+version:''));
    if (run!==templateLoadRun) return;
    referenceRun++; // An older in-flight source analysis cannot replace this saved snapshot.
    if (record.content) {
      if (record.content.reference30) { location.href='reference-lab.html?template='+encodeURIComponent(record.id); return; }
      referenceClip=null;
      $('#ref-result').hidden=true;
      fromContent(record.content);
      state.templateSnapshot=structuredClone(record.content);
      paintGlobal();
      renderScenes();
      saveDraft();
    } else {
      state.templateSnapshot=null;
      renderReferenceClip(record.clip);
    }
    $('#ref-detail').textContent='';
    $('#template-name').value=record.name;
    loadedTemplate={id:record.id,latestVersion:record.latestVersion,kind:record.kind};
    $('#template-save').textContent='保存为新版本';
    templateMessage.textContent='已加载 v'+record.version+'，最新版本为 v'+record.latestVersion+'。'+(record.content?.scenes.some(scene=>scene.effect)?'在上方输入新话题，AI会重新提取标题、关键词与批注，自动套用动效。':'可套用或生成新主题分镜。');
    await renderTemplateBreakdown(record.content,run);
    syncTemplateSave();
  } catch(error) { templateMessage.textContent=error.message; }
});
$('#template-new').addEventListener('click',()=>{
  templateLoadRun++;
  loadedTemplate=null;
  state.templateSnapshot=null;
  resetTemplateSelection();
  $('#template-save').textContent='保存参考模板';
  templateMessage.textContent='已切换为新模板，填写名称后保存。';
  $('#template-name').focus();
});

$('#template-save').addEventListener('click',async()=>{
  const recipe=selectedRecipe(), clip=referenceClip;
  if (!recipe) return;
  const name=$('#template-name').value.trim();
  if (!name) { templateMessage.textContent='请填写模板名称'; $('#template-name').focus(); return; }
  const save=$('#template-save');
  save.disabled=true;
  const context=loadedTemplate;
  const run=templateLoadRun;
  try {
    const payload={name,clip:{...clip,frames:recipe.frames}};
    delete payload.clip.visionBusy;
    if (context && context.kind!=='production') Object.assign(payload,{id:context.id,expectedVersion:context.latestVersion});
    const saved=await templateRequest('/api/templates',{
      method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),
    });
    if (clip!==referenceClip || run!==templateLoadRun) return;
    loadedTemplate={id:saved.id,latestVersion:saved.latestVersion,kind:saved.kind};
    save.textContent='保存为新版本';
    templateMessage.textContent='已保存 '+name+' · v'+saved.version+'，历史版本可在模板库加载。';
    await refreshTemplates(saved.id);
    templateVersion.replaceChildren(new Option('最新版本',''));
    for(let i=saved.version;i>=1;i--) templateVersion.add(new Option('v'+i,String(i)));
  } catch(error) {
    templateMessage.textContent=error.message;
  } finally {
    syncTemplateSave();
  }
});
refreshTemplates().then(()=>{const saved=savedTemplateSelection();if(templatePicker.value)return showSelectedTemplate(saved.version || '');}).catch(()=>{templateMessage.textContent='模板库连接失败，请确认本地服务已更新启动';});


$('#template-save-project').addEventListener('click',async()=>{
  const name=$('#template-name').value.trim() || state.title;
  const context=loadedTemplate;
  const run=templateLoadRun;
  const button=$('#template-save-project');
  button.disabled=true;
  try {
    const {renderSource}=await import('./visual-director.mjs');
    const payload={name,content:renderSource(contentFromState())};
    if (context?.kind==='production') Object.assign(payload,{id:context.id,expectedVersion:context.latestVersion});
    const saved=await templateRequest('/api/templates',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
    if (run!==templateLoadRun) return;
    loadedTemplate={id:saved.id,latestVersion:saved.latestVersion,kind:'production'};
    state.templateSnapshot=structuredClone(payload.content);
    saveDraft();
    $('#template-name').value=name;
    templateMessage.textContent='已保存制作模板 v'+saved.version+'，包含图层、转场和素材槽。';
    await refreshTemplates(saved.id);
    templateVersion.replaceChildren(new Option('最新版本',''));
    for(let i=saved.version;i>=1;i--) templateVersion.add(new Option('v'+i,String(i)));
  } catch(error) { templateMessage.textContent=error.message; }
  finally { button.disabled=false; }
});
// Resolve the visible selection at generation start, without replacing the current draft.
async function selectedGenerationTemplate() {
  const id=templatePicker.value, version=templateVersion.value;
  if (!id) return state.templateSnapshot ? {content:structuredClone(state.templateSnapshot),name:'当前制作模板'} : null;
  const record=await templateRequest('/api/templates/'+encodeURIComponent(id)+(version?'?version='+encodeURIComponent(version):''));
  if(record.content?.reference30) throw new Error('该模板使用专用复刻工作台，请点击「加载模板」进入后生成');
  if(!record.content && !record.clip?.frames?.length) throw new Error('所选模板缺少可用内容，请重新选择模板');
  return record;
}
async function applyProductionTemplate(plan, productionTemplate=state.templateSnapshot) {
  const {applyProductionTemplate:apply}=await import('./production-template.mjs');
  await apply(plan,productionTemplate,{mode:$('#template-scope')?.value || 'exact'});
  state.templateSnapshot=productionTemplate ? {...structuredClone(productionTemplate),motionPack:plan.motionPack,visualMode:plan.visualMode} : null;
}
