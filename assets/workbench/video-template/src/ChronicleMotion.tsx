import React,{useMemo} from 'react';
import {AbsoluteFill,useCurrentFrame,useVideoConfig} from 'remotion';
import {type VisualPlan} from '../../visual-director.mjs';
import {type VisualStyle} from '../../visual-style.mjs';
import {STYLE_RECIPES} from '../../style-motion-catalog.mjs';
import {chronicleNumericSeries} from '../../chronicle-motions.mjs';
import {textWidth} from './typography';
const clamp=(x:number)=>Math.max(0,Math.min(1,x));
const ease=(x:number)=>1-Math.pow(1-clamp(x),3);
const rnd=(i:number)=>{const x=Math.sin(i*48.71+3)*81273;return x-Math.floor(x);};
function glyphPoints(word:string){
 if(typeof document==='undefined')return [];
 const canvas=document.createElement('canvas');canvas.width=600;canvas.height=180;const ctx=canvas.getContext('2d')!;
 ctx.font=`${Math.min(130,540/Math.max(1,textWidth(word,1)))}px SimSun,serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(word,300,90);
 const data=ctx.getImageData(0,0,600,180).data,points=[];
 for(let y=8;y<175;y+=7)for(let x=6;x<594;x+=7)if(data[(y*600+x)*4+3]>90)points.push({x:x/600,y:y/180});
 return points.slice(0,700);
}
export const ChronicleMotion:React.FC<{scene:{text:string;duration:number;captions?:unknown[]};visual:VisualPlan;style:VisualStyle;title:string}>=({scene,visual:v,style:s,title})=>{
 const f=useCurrentFrame(),{fps,width,height}=useVideoConfig(),t=f/fps,portrait=height>width,W=portrait?1080:width===height?1080:1920,H=portrait?1920:1080;
 const p=(at=0,len=.75)=>ease((t-at)/len),q=p(.15,Math.max(.7,scene.duration*.7)),fade=clamp((scene.duration-t)/.2);
 const family=STYLE_RECIPES[v.recipe||'']?.family||'mesh',years=[...new Set(scene.text.match(/(?:18|19|20|21)\d{2}(?=年)/g)||[])];
 const marker=years[0]||v.hero,objects=(v.objects?.length?v.objects:[{text:v.hero,at:.1,start:0,end:v.hero.length}]).slice(0,5),n=objects.length;
 const subheading=years.length?scene.text.split(/[，。；]/).map(part=>part.replace(/(?:18|19|20|21)\d{2}年/g,'').trim()).find(part=>part.length>1)||'':v.labels.filter(w=>w!==v.hero).slice(0,3).join(' · ');
 const X=W*.1,Y=H*.32,BW=W*.8,BH=H*.45,CX=W/2,CY=Y+BH/2;
 const points=useMemo(()=>glyphPoints(v.hero),[v.hero]);
 const txt=(value:string,x:number,y:number,w:number,h:number,size=42,color=s.foreground,align:'center'|'left'='center')=>{
  const rows=Math.max(1,Math.ceil(textWidth(value,size)/(w-10))),fit=Math.max(16,Math.min(size,(h-8)/(rows*1.45)));
  return <foreignObject x={x} y={y} width={w} height={h}><div style={{height:'100%',display:'flex',alignItems:'center',justifyContent:align==='left'?'flex-start':'center',fontSize:fit,fontFamily:s.font,fontWeight:400,lineHeight:1.45,color,textAlign:align,overflowWrap:'anywhere',overflow:'hidden'}}>{value}</div></foreignObject>;
 };
 const line=(d:string,progress=q,color=s.secondary,opacity=.5,width=1.7)=><path d={d} fill="none" stroke={color} strokeWidth={width} opacity={opacity} pathLength={1} strokeDasharray={1} strokeDashoffset={1-clamp(progress)} strokeLinecap="round"/>;
 const dot=(x:number,y:number,color=s.accent,r=5,opacity=1)=><g opacity={opacity}><circle cx={x} cy={y} r={r*3.5} fill={color} opacity={.06}/><circle cx={x} cy={y} r={r*1.7} fill={color} opacity={.15}/><circle cx={x} cy={y} r={r} fill={color}/><circle cx={x} cy={y} r={r*.35} fill="#fffdf0"/></g>;
 const card=(value:string,x:number,y:number,w:number,h:number,at=0)=><g opacity={p(at)} transform={`translate(0 ${(1-p(at))*18})`}><rect x={x} y={y} width={w} height={h} rx={8} fill={s.panel} fillOpacity={.75} stroke={s.foreground} strokeOpacity={.14}/>{txt(value,x+20,y+12,w-40,h-24,portrait?38:44)}</g>;
 const ground=<>{Array.from({length:10},(_,i)=>line(`M${CX+(i-4.5)*BW*.018},${Y+BH*.14}L${X+i*BW/9},${Y+BH}`,q,i%3?s.secondary:s.accent,.3))}{Array.from({length:9},(_,i)=>{const a=Math.pow((i+1)/9,1.8);return line(`M${CX-BW*.5*a},${Y+BH*(.14+.86*a)}h${BW*a}`,q,s.accent,.3);})}</>;
 let body:React.ReactNode;
 if(['epoch','dot_title','assembly','coda'].includes(family)){
  if(family==='epoch'){const event=scene.text.replace(/(?:18|19|20|21)\d{2}年[，、：:\s]*/g,'').split(/[。；]/)[0];body=<><g opacity={.24}>{txt(marker,X,Y-BH*.12,BW,BH*.8,portrait?240:330,s.secondary)}</g><g opacity={q}>{txt(event,X,Y+BH*.62,BW,BH*.25,56,s.accent)}</g></>;}
  else if(family==='coda')body=<><g opacity={q}>{txt(v.hero,X,Y+BH*.12,BW,BH*.45,portrait?108:130,s.accent)}{line(`M${CX-W*.16},${Y+BH*.65}h${W*.32}`,q,s.accent,.6)}{txt(v.clauses.slice(-1)[0],X,Y+BH*.75,BW,BH*.2,34)}</g></>;
  else body=<>{points.map((a,i)=>{const k=family==='assembly'?q:p(.08+(i%28)*.015,.8),ex=X+a.x*BW,ey=Y+BH*.17+a.y*BH*.6,sx=rnd(i)*W,sy=H*.18+rnd(i+90)*H*.65;return <circle key={i} cx={family==='assembly'?sx+(ex-sx)*k:ex} cy={family==='assembly'?sy+(ey-sy)*k:ey} r={portrait?2.3:3} fill={i%11?s.accent:s.foreground} opacity={k*(.55+.4*Math.sin(t*2+i)**2)}/>;})}{!points.length&&txt(v.hero,X,Y,BW,BH,110,s.accent)}</>;
 }else if(['input_core','layer_flow','mesh'].includes(family)){
  if(family==='input_core')body=<>{Array.from({length:14},(_,i)=>{const yy=Y+BH*(i+.5)/14,xx=X+BW*.6,life=(t*.3+i/14)%1;return <g key={i}>{line(`M${X},${yy}Q${xx-BW*.3},${yy} ${xx},${CY}`,q,s.secondary,.3)}{dot(X+(xx-X)*life,yy+(CY-yy)*life,s.secondary,3,.6)}</g>;})}{dot(X+BW*.6,CY,'#adf8de',15)}{line(`M${X+BW*.62},${CY}H${X+BW*.83}`,q,s.accent)}{txt(objects[n-1].text,X+BW*.8,CY-80,BW*.2,160,44,s.accent)}</>;
  if(family==='layer_flow'){const cols=portrait?3:4,rows=5;body=<>{Array.from({length:cols*rows},(_,i)=>{const c=i%cols,r=Math.floor(i/cols),xx=X+BW*(c+.5)/cols,yy=Y+BH*(r+.5)/rows;return <g key={i}>{c<cols-1&&Array.from({length:rows},(_,j)=>line(`M${xx},${yy}L${X+BW*(c+1.5)/cols},${Y+BH*(j+.5)/rows}`,p(c*.18),s.secondary,.14))}{dot(xx,yy,(i+Math.floor(t*4))%7?s.secondary:s.accent,4+3*Math.sin(t*2+i)**2,p(c*.18))}</g>;})}</>;}
  if(family==='mesh'){const pos=objects.map((_,i)=>{const angle=-Math.PI/2+i*2*Math.PI/n;return {x:CX+(n===1?0:Math.cos(angle)*BW*.32),y:CY+(n===1?0:Math.sin(angle)*BH*.31)};});body=<>{pos.map((a,i)=><g key={i}>{pos.slice(i+1).map((b,j)=>line(`M${a.x},${a.y}Q${CX},${Y} ${b.x},${b.y}`,p(objects[Math.min(i+j+1,n-1)].at),s.secondary,.3))}{dot(a.x,a.y,i%2?s.secondary:s.accent,7,p(objects[i].at))}{txt(objects[i].text,a.x-BW*.15,a.y+18,BW*.3,90,34)}</g>)}</>;}
 }else if(['truth_grid','split_plane','board'].includes(family)){
  if(family==='truth_grid'){const cols=portrait?2:3,rows=Math.ceil(n/cols);body=<>{objects.map((o,i)=>{const w=BW/cols-20,h=BH/rows-20,xx=X+(i%cols)*BW/cols,yy=Y+Math.floor(i/cols)*BH/rows;return <g key={i}>{card(o.text,xx,yy,w,h,o.at)}{line(`M${xx+15},${yy+h-10}h${w-30}`,p(o.at),s.accent)}</g>;})}</>;}
  if(family==='split_plane')body=<>{objects.map((o,i)=>{const a=i%2,xx=X+a*BW*.52,yy=Y+Math.floor(i/2)*BH*.48;return <g key={i}>{dot(xx+BW*.2,yy+20,a?s.accent:s.secondary,6,p(o.at))}{txt(o.text,xx,yy+40,BW*.47,BH*.34,44)}</g>;})}<g transform={`rotate(${(1-q)*25} ${CX} ${CY})`}>{line(`M${CX},${Y}v${BH}`,q,s.accent,.8,2.5)}</g></>;
  if(family==='board'){const side=Math.min(BW*.75,BH),left=CX-side/2,top=Y;body=<>{Array.from({length:10},(_,i)=><g key={i}>{line(`M${left+i*side/9},${top}v${side}`,q,s.secondary,.32)}{line(`M${left},${top+i*side/9}h${side}`,q,s.secondary,.32)}</g>)}{Array.from({length:21},(_,i)=>{const xx=left+(Math.floor(rnd(i)*9))*side/9,yy=top+Math.floor(rnd(i+42)*9)*side/9;return dot(xx,yy,i%2?s.secondary:s.foreground,side*.021,p(.15+i*.06));})}{txt('落点与布局示意',X,Y+BH+12,BW,50,24,s.muted)}</>;}
 }else if(['perspective','depth_layers'].includes(family)){
  if(family==='perspective')body=<>{ground}{dot(CX,Y+BH*(.15+.8*q),s.accent,7)}{objects.map((o,i)=>txt(o.text,X+BW*(i%2)*.5,Y+BH*(.2+i*.14),BW*.5,90,34))}</>;
  else body=<>{objects.map((o,i)=>{const a=p(o.at),pad=i*BW*.045;return <g key={i} opacity={a} transform={`translate(${(1-a)*BW*.2} 0)`}><path d={`M${X+pad},${Y+BH*.18+i*BH*.12}l${BW*.6},${-BH*.12}l${BW*.2},${BH*.23}l${-BW*.6},${BH*.12}z`} fill={s.panel} fillOpacity={.8} stroke={s.secondary} strokeOpacity={.5}/>{txt(o.text,X+pad+BW*.2,Y+BH*.12+i*BH*.12,BW*.5,BH*.12,32)}</g>;})}</>;
 }else if(['tree','relay'].includes(family)){
  if(family==='tree')body=<>{card(objects[0].text,CX-BW*.25,Y,BW*.5,BH*.25)}{objects.slice(1).map((o,i)=>{const xx=X+BW*(i+.5)/Math.max(1,n-1);return <g key={i}>{line(`M${CX},${Y+BH*.25}Q${CX},${CY} ${xx},${Y+BH*.7}`,p(o.at),s.secondary,.6)}{card(o.text,xx-BW/Math.max(1,n-1)*.43,Y+BH*.7,BW/Math.max(1,n-1)*.86,BH*.27,o.at)}</g>;})}</>;
  else body=<>{objects.map((o,i)=>{const xx=portrait?CX:X+BW*(i+.5)/n,yy=portrait?Y+BH*(i+.5)/n:CY;if(i){const px=portrait?CX:X+BW*(i-.5)/n,py=portrait?Y+BH*(i-.5)/n:CY;return <g key={i}>{line(`M${px},${py}L${xx},${yy}`,p(o.at),s.secondary)}{dot(xx,yy,s.accent,7,p(o.at))}{txt(o.text,portrait?X:xx-BW/n*.45,portrait?yy-70:yy+30,portrait?BW*.42:BW/n*.9,130,34)}</g>;}return <g key={i}>{dot(xx,yy,s.accent,7,p(o.at))}{txt(o.text,portrait?X:xx-BW/n*.45,portrait?yy-70:yy+30,portrait?BW*.42:BW/n*.9,130,34)}</g>;})}</>;
 }else if(['data_tower','twin_bars'].includes(family)){
  const values=chronicleNumericSeries(scene.text).slice(0,family==='twin_bars'?2:5),max=Math.max(1,...values.map(v=>v.value));
  body=values.length?<>{line(`M${X},${Y}v${BH}h${BW}`,1,s.secondary,.5)}{values.map((a,i)=>{const w=BW/values.length*.45,xx=X+BW*(i+.5)/values.length-w/2,h=BH*.8*a.value/max*q;return <g key={i}><rect x={xx} y={Y+BH-h} width={w} height={h} fill={s.secondary} opacity={.5}/>{dot(xx+w/2,Y+BH-h,s.accent,5)}{txt(a.label,xx-w*.5,Y+BH-h-65,w*2,60,38,s.accent)}</g>;})}{txt('按原文数值示意',X,Y+BH+15,BW,50,24,s.muted)}</>:<>{objects.map((o,i)=>card(o.text,X,Y+BH*i/n,BW,BH/n-20,o.at))}</>;
 }else if(['attention','periods'].includes(family)){
  const labels=family==='periods'&&years.length>=2?[...years].sort((a,b)=>Number(a)-Number(b)):v.labels.slice(0,6),count=labels.length||1,base=Y+BH*.78;
  body=<>{line(`M${X},${base}h${BW}`,1,s.secondary,.45)}{labels.map((label,i)=>{const xx=X+BW*(i+.5)/count,yy=portrait?Y+BH*(i+.5)/count:base;return <g key={i}>{dot(xx,yy,i===Math.floor(q*count)%count?s.accent:s.foreground,5,p(i*.15))}{txt(label,xx-BW/count*.47,yy+22,BW/count*.94,90,portrait?32:44)}{i>0&&line(`M${X+BW*(i-.5)/count},${portrait?Y+BH*(i-.5)/count:base}Q${xx-BW/count*.5},${Y-BH*.3/(i+1)} ${xx},${yy}`,p(.2+i*.15),i%2?s.accent:s.secondary,.65)}{family==='periods'&&i>0&&txt((Number(label)-Number(labels[i-1]))+'年',xx-BW/count*.8,Y+BH*.2,BW/count*.65,60,32,s.accent)}</g>;})}</>;
 }else if(['ribbon','acceleration'].includes(family)){
  const points=Array.from({length:181},(_,i)=>{const a=i/180,yy=family==='acceleration'?Y+BH*(.92-.85*(Math.exp(a*3)-1)/(Math.exp(3)-1)):CY-Math.sin(a*Math.PI*6-t)*BH*.24;return {x:X+BW*a,y:yy};}),at=points[Math.floor(q*180)];
  body=<>{line(`M${X},${Y+BH}h${BW}`,1,s.secondary,.3)}{line(points.map((a,i)=>`${i?'L':'M'}${a.x},${a.y}`).join(' '),q,family==='acceleration'?s.accent:s.secondary,.8,2.4)}{dot(at.x,at.y,s.accent,6)}{txt('变化机制示意 · 非实测曲线',X,Y+BH+10,BW,50,24,s.muted)}</>;
 }else if(family==='pixels'){
  const cols=portrait?24:42,rows=18;body=<>{Array.from({length:cols*rows},(_,i)=>{const c=i%cols,r=Math.floor(i/cols),a=.5+.5*Math.sin(c*.23+t+r*.27),hue=210+130*Math.sin(c*.06+r*.1);return <rect key={i} x={X+c*BW/cols} y={Y+r*BH/rows} width={BW/cols-2} height={BH/rows-2} fill={`hsl(${hue} 58% ${26+28*a}%)`} opacity={p(c*.015)}/>;})}{txt('程序化纹理示意',X,Y+BH+10,BW,50,24,s.muted)}</>;
 }else if(['screens','orbit_lights'].includes(family)){
  const count=family==='screens'?(portrait?6:12):Math.max(3,n),cols=portrait?2:4,rows=Math.ceil(count/cols);
  body=<>{Array.from({length:count},(_,i)=>{const xx=X+(i%cols)*BW/cols,yy=Y+Math.floor(i/cols)*BH/rows,w=BW/cols-15,h=BH/rows-15,a=t*(.5+i%3*.13)+i;return <g key={i} opacity={p(i*.07)}>{family==='screens'&&<rect x={xx} y={yy} width={w} height={h} rx={6} fill={s.panel} stroke={s.secondary} strokeOpacity={.3}/>}<ellipse cx={xx+w/2} cy={yy+h/2} rx={w*.32} ry={h*.3} stroke={s.secondary} fill="none" opacity={.2}/>{dot(xx+w/2+Math.cos(a)*w*.28,yy+h/2+Math.sin(a)*h*.25,['#df997e',s.secondary,'#b59ced'][i%3],Math.min(w,h)*.1)}{family==='orbit_lights'&&i<n&&txt(objects[i].text,xx,yy+h*.75,w,h*.3,26)}</g>;})}</>;
 }else if(family==='award')body=<>{[.28,.31].map((a,i)=><circle key={i} cx={CX} cy={CY} r={Math.min(BW,BH)*a} fill="none" stroke={s.accent} strokeWidth={i?1:3} opacity={.65} pathLength={1} strokeDasharray={1} strokeDashoffset={1-q}/>)}{Array.from({length:48},(_,i)=>{const a=i*Math.PI*2/48+t*.15,r=Math.min(BW,BH)*(.34+.03*Math.sin(i));return dot(CX+Math.cos(a)*r,CY+Math.sin(a)*r,s.accent,i%5?1.5:3,q);})}{txt(v.hero,X,CY-70,BW,140,portrait?80:100,s.accent)}</>;
 else if(family==='time_zoom')body=<>{line(`M${X},${CY}h${BW}`,1,s.secondary,.5)}{objects.map((o,i)=>{const pos=(i/Math.max(1,n-1)-q*.15)*.8+.1,xx=X+BW*pos;return <g key={i} opacity={p(o.at)}>{line(`M${xx},${CY-20}v40`,1,s.accent)}{txt(o.text,xx-BW/n*.4,CY+50,BW/n*.8,150,34)}</g>;})}<rect x={CX-BW*.13} y={CY-65} width={BW*.26} height={130} rx={6} fill={s.accent} fillOpacity={.04} stroke={s.accent} strokeOpacity={.5}/></>;
 else if(['glass','scan','equation'].includes(family)){
  const clauses=family==='equation'?v.clauses:objects.map(o=>o.text),count=clauses.length;
  body=<>{family==='glass'&&<rect x={X} y={Y} width={BW} height={BH} rx={12} fill={s.panel} fillOpacity={.7} stroke={s.foreground} strokeOpacity={.15}/>} {clauses.map((clause,i)=><g key={i} opacity={p(objects[Math.min(i,n-1)].at)}>{txt(clause,X+35,Y+i*BH/count,BW-70,BH/count,portrait?40:50,family==='equation'&&/[=＝]/.test(clause)?s.accent:s.foreground,'left')}</g>)}{family!=='glass'&&<>{line(`M${X},${Y+BH*q}h${BW}`,1,s.accent,.5)}{dot(X+BW*q,Y+BH*q,s.accent,5)}</>}</>;
 }else if(['globe','cloud_focus'].includes(family)){
  const count=family==='globe'?120:180,R=Math.min(BW,BH)*.44,phase=t*.22;
  const sphere=Array.from({length:count},(_,i)=>{const zz=1-2*(i+.5)/count,a=i*Math.PI*(3-Math.sqrt(5)),rr=Math.sqrt(1-zz*zz),xx=rr*Math.cos(a),yy=rr*Math.sin(a),rx=xx*Math.cos(phase)+zz*Math.sin(phase),rz=-xx*Math.sin(phase)+zz*Math.cos(phase);return {x:CX+rx*R,y:CY+yy*R,z:rz};});
  body=<>{sphere.map((a,i)=>{const startX=rnd(i)*W,startY=rnd(i+200)*H,k=family==='cloud_focus'?q:1,xx=startX+(a.x-startX)*k,yy=startY+(a.y-startY)*k;return <g key={i}>{i%3===0&&line(`M${xx},${yy}L${sphere[(i+13)%count].x},${sphere[(i+13)%count].y}`,q,s.secondary,.09+.08*(a.z+1))}{dot(xx,yy,i%7?s.secondary:s.accent,(2+a.z)*1.2,.25+(a.z+1)*.25)}</g>;})}{family==='cloud_focus'&&<g opacity={q}>{txt(v.hero,X,CY-60,BW,120,82,s.accent)}</g>}</>;
 }else body=<>{objects.map((o,i)=>card(o.text,X,Y+BH*i/n,BW,BH/n-20,o.at))}</>;
 return <AbsoluteFill style={{overflow:'hidden'}}><svg viewBox={`0 0 ${W} ${H}`} width={width} height={height}>
  {Array.from({length:110},(_,i)=><circle key={i} cx={rnd(i)*W} cy={(rnd(i+100)*H+t*(.6+i%3*.3))%H} r={i%13?1:1.8} fill={i%11?s.foreground:s.accent} opacity={.05+.13*rnd(i+17)}/>)}
  {family!=='epoch'&&family!=='coda'&&<g opacity={.12}>{txt(years[0]||'',X,H*.25,BW,H*.42,portrait?280:390,s.secondary)}</g>}
  <g opacity={fade}>{txt(marker,X,H*.055,W*.5,H*.085,portrait?64:76,s.foreground,'left')}{line(`M${X},${H*.15}h${W*.035}`,p(.1),s.accent,.9,2.5)}{txt(subheading,X+W*.045,H*.13,W*.6,H*.05,25,s.muted,'left')}{txt(title,W*.65,H*.05,W*.25,H*.06,22,s.muted)}{body}</g>
  {!scene.captions?.length&&txt(scene.text,X,H*.875,BW,H*.09,portrait?32:38)}
 </svg></AbsoluteFill>;
};
