// On-demand previews never replace the user's scenes or narration.
(()=>{
 const el=id=>document.getElementById(id),panel=el('template-preview-panel'),dialog=el('template-preview-dialog'),player=el('template-style-video');
 let records=[],current='',manifestPromise;
 function manifest(){
  if(!manifestPromise)manifestPromise=fetch('video-template/public/template-previews/manifest.json',{cache:'no-store',signal:AbortSignal.timeout(8000)}).then(r=>{if(!r.ok)throw Error('风格预览暂未准备好');return r.json();}).then(m=>m.templates).catch(()=>[]);
  return manifestPromise;
 }
 function pauseAll(except){for(const area of [panel,dialog])area.querySelectorAll('video').forEach(v=>{if(v!==except)v.pause();});}
 function paint(){
  const row=records.find(r=>r.id===current);panel.hidden=false;el('template-preview-media').hidden=!row;
  el('template-style-title').textContent=row?row.name:'先看效果，再选模板';
  el('template-style-description').textContent=row?row.description:'查看各套模板的10秒样片，选择喜欢的画面风格。';
  el('template-preview-browse').textContent='浏览全部风格（'+records.length+'）';
  if(row&&player.dataset.templateId!==row.id){player.pause();player.dataset.templateId=row.id;player.src=row.video;player.poster=row.poster;player.load();}
  if(!row){player.pause();player.removeAttribute('src');player.load();delete player.dataset.templateId;}
 }
 async function sync(mains,id){current=id||'';const all=await manifest();records=all.filter(r=>mains.some(m=>m.id===r.id));if(records.length)paint();}
 function select(id){current=id||'';if(records.length)paint();}
 function open(){
  const cards=records.map(row=>{
   const card=document.createElement('article'),video=document.createElement('video'),name=document.createElement('h3'),desc=document.createElement('p'),button=document.createElement('button');
   card.className='template-style-card';video.controls=true;video.muted=true;video.loop=true;video.playsInline=true;video.preload='metadata';video.src=row.video;video.poster=row.poster;video.setAttribute('aria-label',row.name+'，10秒风格预览');video.addEventListener('play',()=>pauseAll(video));
   name.textContent=row.name;desc.textContent=row.description;button.type='button';button.className='chip-btn';button.textContent='选择此模板';button.addEventListener('click',()=>{const picker=el('template-library');picker.value=row.id;picker.dispatchEvent(new Event('change',{bubbles:true}));dialog.close();});
   card.append(video,name,desc,button);return card;
  });el('template-preview-cards').replaceChildren(...cards);pauseAll();dialog.showModal();
 }
 el('template-preview-browse').addEventListener('click',open);el('template-preview-close').addEventListener('click',()=>dialog.close());
 dialog.addEventListener('close',()=>pauseAll());dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});player.addEventListener('play',()=>pauseAll(player));
 player.addEventListener('error',()=>{el('template-style-description').textContent='当前预览未能加载，可以切换模板或稍后刷新。';});
 window.templatePreviewUI={sync,select};
})();
