let productionCatalog=null;
import('./production-design.mjs').then(module=>{productionCatalog=module;renderScenes();});
function productionMiniHTML(scene,index){
 if(!productionCatalog)return '';
 if(typeof visualCatalog!=='undefined'&&visualCatalog?.canDirectVisuals(directedStateConfig()))return '';
 const direction=productionCatalog.productionSettings(state.production).artDirection;if(direction==='follow')return '';
 const bg=direction==='ink'?'#f2e9d5':direction==='editorial'?'#e6e1d8':'#f4ecdb';
 const role=productionCatalog.semanticRole(scene.text,index,state.scenes.length),names={compare:'双栏对照',process:'步骤连接',metric:'数字聚焦',opening:'主题进入',conclusion:'回扣主题',example:'具体例子',explain:'分步解释'};
 return `<div class="mini" style="background:${bg};--r:${RATIOS[state.ratio]};color:#262b30"><span class="scene-idx">${String(index+1).padStart(2,'0')}</span><div style="position:absolute;inset:28% 8%;text-align:center;font-size:12px;line-height:1.5">${esc(scene.text.slice(0,35))}</div></div><div class="mini-cap"><span>第 ${index+1} 屏 · ${Number(scene.duration).toFixed(1)}s</span><span>${productionCatalog.ART_DIRECTIONS[direction]} · ${names[role]}</span></div>`;
}
function productionFromControls(){return {artDirection:$('#art-direction').value,soundEffects:$('#production-sfx').value,duckMusic:$('#music-duck').checked};}
async function paintProductionControls(){
 const {productionSettings}=await import('./production-design.mjs');
 const p=productionSettings(state.production);
 $('#art-direction').value=p.artDirection;$('#production-sfx').value=p.soundEffects;$('#music-duck').checked=p.duckMusic;
}
for(const selector of ['#art-direction','#production-sfx','#music-duck'])$(selector).addEventListener('change',()=>{
 state.production=productionFromControls();renderScenes();saveDraft();
 toast('制作设置已保存，更新成片后生效');
});
paintProductionControls();
