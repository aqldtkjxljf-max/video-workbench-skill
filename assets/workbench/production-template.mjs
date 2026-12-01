import {chooseInformationMotion,INFORMATION_GROUP} from './information-style.mjs';
import {resolveEffect,chooseMotion,EXTRA_EFFECTS} from './effect-catalog.mjs';
import {directVisuals} from './visual-director.mjs';

export async function applyProductionTemplate(plan, productionTemplate,{mode='exact'}={}) {
  if (!productionTemplate?.scenes?.length) return;
  if (productionTemplate.ratio!==plan.ratio&&!productionTemplate.referenceDesign&&!productionTemplate.motionPack?.recipes?.length) throw new Error('请选择制作模板对应的画幅，再生成新文稿');
  if(productionTemplate.referenceDesign)plan.referenceDesign=structuredClone(productionTemplate.referenceDesign);else delete plan.referenceDesign;
  plan.motionPack=productionTemplate.motionPack ? structuredClone(productionTemplate.motionPack) : undefined;
  plan.visualMode=productionTemplate.visualMode==='manual'||productionTemplate.motionPack?.autoSelect===false?'manual':productionTemplate.motionPack?.autoSelect||productionTemplate.scenes.length>1||mode==='sequence'?'auto':productionTemplate.visualMode;
  const information=productionTemplate.motionPack?.group===INFORMATION_GROUP;
  const paper=productionTemplate.motionPack?.group==='人生教程·纸感';
  const rgb=/^#[0-9a-f]{6}$/i.test(productionTemplate.background||'')?parseInt(productionTemplate.background.slice(1),16):null;
  const legacyDark=rgb!==null&&(rgb>>16)<90&&((rgb>>8)&255)<90&&(rgb&255)<90;
  if(mode==='sequence' && paper)plan.motionPack={...plan.motionPack,autoSelect:true,kinds:['paper_hook','paper_lines','paper_note','paper_stamp','paper_wipe','paper_end','eye_close','pose_shift']};
  if(mode==='sequence' && productionTemplate.motionPack?.group==='阿川·30秒后')plan.motionPack={...plan.motionPack,autoSelect:true,kinds:[...new Set([...(plan.motionPack.kinds||[]),...Object.keys(EXTRA_EFFECTS).filter(k=>EXTRA_EFFECTS[k].video==='ai')])]};
  if(mode==='sequence' && !plan.motionPack && legacyDark && productionTemplate.scenes.some(s=>s.effect && ['headline','carousel','metric','stagger','orbit','glow','callouts','focus'].includes(s.effect.kind)))plan.motionPack={group:'原片·前30秒',autoSelect:true,kinds:['headline','carousel','metric','stagger','orbit','glow','callouts','focus']};
  if(!plan.motionPack&&plan.visualMode==='auto'&&productionTemplate.scenes.some(s=>s.effect)){
    const kinds=[...new Set(productionTemplate.scenes.map(s=>s.effect?.kind).filter(Boolean))];
    plan.motionPack={group:legacyDark&&kinds.every(k=>['headline','carousel','metric','stagger','orbit','glow','callouts','focus'].includes(k))?'原片·前30秒':'自定义主模板',autoSelect:true,kinds};
  }
  if(!plan.motionPack&&plan.visualMode==='auto')plan.motionPack={group:legacyDark?'原片·黑底关键词':'自定义主模板',autoSelect:true,kinds:['headline','focus']};
  if(productionTemplate.visualMode!=='manual'&&plan.motionPack?.autoSelect)plan.visualMode='auto';
  Object.assign(plan,{background:productionTemplate.background,textColor:productionTemplate.textColor,
    accent:productionTemplate.accent,audio:productionTemplate.audio,audioVolume:productionTemplate.audioVolume,voiceProfile:productionTemplate.voiceProfile});
  plan.scenes.forEach((scene,index)=>{
    delete scene.visual;
    delete scene.visualBinding;
    delete scene.motionRecipe;
    const source=productionTemplate.scenes[Math.floor(index*productionTemplate.scenes.length/plan.scenes.length)];
    Object.assign(scene,{layers:structuredClone(source.layers || []),hideText:source.hideText,
      transition:source.transition,transitionDuration:source.transitionDuration,background:source.background,
      motion:source.motion,emphasis:source.emphasis,gradient:source.gradient});
    if(source.effect) scene.effect={kind:source.effect.kind,pace:source.effect.pace ?? 1,intensity:source.effect.intensity ?? 1,options:structuredClone(source.effect.options || {})};
    else delete scene.effect;
    // Keep copied entry and transition timing within the newly generated scene.
    const lastEntrance=Math.max(0,...scene.layers.map(layer=>(layer.delay || 0)+(layer.enterDuration || .5)));
    scene.duration=Math.max(scene.duration,lastEntrance+.2);
  });
  if(plan.scenes.some(scene=>scene.effect)) {
    // Legacy recipe metadata remains editable; automatic rendering uses scene.visual.
    plan.scenes.forEach((scene,index)=>{if(scene.effect){
      if(plan.motionPack?.autoSelect)scene.effect.kind=information ? chooseInformationMotion(scene.text,index,plan.scenes.length,plan.motionPack.kinds,plan.scenes[index-1]?.effect?.kind) : chooseMotion(scene.text,index,plan.scenes.length,plan.motionPack.kinds);
      if(information){scene.background='#04070c';scene.gradient=false;scene.transition='fade';scene.transitionDuration=.25;}
      if(paper && plan.motionPack?.autoSelect){scene.background=['paper_hook','paper_end'].includes(scene.effect.kind)?'#17120e':'#f3ede4';scene.transition='fade';scene.transitionDuration=.18;}
      scene.effect=resolveEffect(scene,plan.title);
    }});
  }
  Object.assign(plan,directVisuals(plan));
}
