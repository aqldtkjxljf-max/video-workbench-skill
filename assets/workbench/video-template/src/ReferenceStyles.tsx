import React from 'react';
import {AbsoluteFill,useCurrentFrame,useVideoConfig} from 'remotion';
import {type VisualPlan} from '../../visual-director.mjs';
import {type VisualStyle} from '../../visual-style.mjs';
import {referenceTreatment} from '../../reference-treatments.mjs';
import {DirectedStoryboard} from './DirectedStoryboard';
export const ReferenceStyles:React.FC<{scene:{text:string;duration:number;captions?:unknown[];layers?:{behind?:boolean}[]};visual:VisualPlan;style:VisualStyle;title:string}>=({scene,visual:v,style:s,title})=>{
 const f=useCurrentFrame(),{fps,width,height}=useVideoConfig(),t=f/fps,u=t/scene.duration,portrait=height>width,W=portrait?1080:1920,H=portrait?1920:1080;
 const treatment=referenceTreatment(s.id,scene.text,v.kind),progress=Math.min(1,Math.max(0,(u-.07)/.8)),fade=Math.min(1,t/.45,Math.max(0,(scene.duration-t)/.2)),gold=s.accent;
 const text=(value:string,x:number,y:number,w:number,h:number,size=48,color=s.foreground)=><foreignObject x={x} y={y} width={w} height={h}><div style={{height:'100%',display:'flex',alignItems:'center',justifyContent:'center',textAlign:'center',color,fontFamily:s.font,fontWeight:s.weight,fontSize:Math.min(size,w/Math.max(1,value.length)*1.6),lineHeight:1.5,overflowWrap:'anywhere'}}>{value}</div></foreignObject>;
 const path=(d:string,color=gold,p=progress,opacity=.8)=><path d={d} fill="none" stroke={color} strokeWidth={2.5} opacity={opacity} pathLength={1} strokeDasharray={1} strokeDashoffset={1-p}/>;
 const dots=Array.from({length:s.id==='gilded'?110:40},(_,i)=>{const seed=(Math.sin(i*57+12)*9181)%1;return <circle key={i} cx={Math.abs(seed)*W} cy={(Math.abs(Math.sin(i*89))*H+t*(i%3+1))%H} r={i%7===0?2:1} fill={gold} opacity={.08+(i%5)*.025}/>;});
 const wave=(y:number,amp:number,mix:boolean,start=.18,end=.85)=>Array.from({length:241},(_,i)=>{const x=W*start+i/240*W*(end-start),a=i/240*Math.PI*10-t*1.8,val=Math.sin(a)+(mix?Array.from({length:Math.min(5,Math.max(1,(v.objects?.length||2)-1))},(_,k)=>Math.sin(a*(k+2))*.45/(k+2)).reduce((a,b)=>a+b,0):0);return `${i?'L':'M'}${x},${y-val*amp}`;}).join(' ');
 let body:React.ReactNode;
 if(treatment==='halo-title')body=<>{[.28,.37,.46,.55].map((r,i)=><ellipse key={i} cx={W*.5} cy={H*.5} rx={W*r} ry={H*r*.75} fill="none" stroke={gold} strokeOpacity={.12+i*.025} strokeDasharray={i%2?'2 13':undefined} transform={`rotate(${Math.sin(t*.15)*3} ${W*.5} ${H*.5})`}/>)}{text(v.hero,W*.12,H*.31,W*.76,H*.2,portrait?(v.hero.length>5?120:160):140,gold)}{text(v.labels.filter(w=>w!==v.hero).slice(0,3).join(' · '),W*.12,H*.57,W*.76,H*.18,portrait?44:48)}</>;
 else if(treatment==='growth'||treatment==='threshold'){
  const left=W*.16,right=W*.86,top=H*.35,bottom=H*.72,down=/下降|减少/.test(scene.text),threshold=treatment==='threshold';
  const curve=Array.from({length:161},(_,i)=>{const q=i/160,x=left+(right-left)*q,y=threshold?bottom-(bottom-top)/(1+Math.exp(-(q-.58)*15)):down?top+(bottom-top)*q*.85:bottom-(bottom-top)*(Math.exp(q*2)-1)/(Math.exp(2)-1);return {x,y};});
  const active=curve[Math.floor(progress*160)];body=<>{text(v.hero,W*.12,H*.16,W*.76,H*.1,portrait?100:105,gold)}{[0,1,2,3].map(i=><path key={i} d={`M${left},${top+i*(bottom-top)/3}H${right}`} stroke={s.secondary} opacity={.13}/>)}{path(`M${left},${top}V${bottom}H${right}`,s.secondary,1,.55)}{threshold&&path(`M${left+(right-left)*.58},${top}V${bottom}`,s.secondary,1,.3)}{path(curve.map((p,i)=>`${i?'L':'M'}${p.x},${p.y}`).join(' '))}<circle cx={active.x} cy={active.y} r={6} fill={gold} filter="url(#reference-glow)"/>{text('关系示意 · 非实测曲线',left,bottom+25,right-left,60,25,s.muted)}{v.objects?.slice(0,2).map((o,i)=>text(o.text,W*.12,H*(.78+i*.045),W*.76,H*.05,32))}</>;
 }else if(treatment==='texture'){
  const cols=portrait?20:36,rows=18,cellW=W*.68/cols,cellH=H*.4/rows;
  body=<>{text(v.hero,W*.16,H*.14,W*.68,H*.1,70,gold)}{Array.from({length:cols*rows},(_,i)=>{const x=i%cols,y=Math.floor(i/cols),value=(Math.sin(x*.37+t)*Math.cos(y*.43-t*.6)+1)/2;return <rect key={i} x={W*.16+x*cellW} y={H*.34+y*cellH} width={cellW-2} height={cellH-2} fill={gold} opacity={value*.8*progress}/>;})}{text('结构示意 · 非素材实测',W*.16,H*.77,W*.68,50,26,s.muted)}</>;
 }else if(treatment==='waves'||treatment==='spectrum'){
  body=<>{text(v.hero,W*.2,H*.13,W*.6,H*.1,66,gold)}{path(wave(H*.4,H*.07,true))}{treatment==='waves'?path(wave(H*.66,H*.055,false),s.foreground):Array.from({length:32},(_,i)=>{const a=.1+.7*Math.exp(-i/7)*(1+.25*Math.sin(i+t));return <path key={i} d={`M${W*.2+i*W*.02},${H*.77}v${-H*.2*a*progress}`} stroke={i%5?gold:s.foreground} strokeWidth={4}/>;})}{text('机制示意 · 不代表输入音频的实测结果',W*.18,H*.8,W*.67,45,25,s.muted)}</>;
 }else if(treatment==='epicycle'){
  const cx=W*.38,cy=H*.53,R=W*.13,r=R*.38,a=t*.8,b=-t*2.2,x=cx+Math.cos(a)*R,y=cy+Math.sin(a)*R,ex=x+Math.cos(b)*r,ey=y+Math.sin(b)*r;
  const tail=Array.from({length:220},(_,i)=>{const q=t-i*.025;return `${i?'L':'M'}${cx+Math.cos(q*.8)*R+Math.cos(-q*2.2)*r},${cy+Math.sin(q*.8)*R+Math.sin(-q*2.2)*r}`;}).join(' ');
  body=<>{text(v.hero,W*.2,H*.12,W*.6,120,76,gold)}<circle cx={cx} cy={cy} r={R} stroke={s.secondary} fill="none" opacity={.6}/><circle cx={x} cy={y} r={r} stroke={gold} fill="none"/>{path(`M${cx},${cy}L${x},${y}L${ex},${ey}`,s.foreground,1,.6)}{path(tail,gold,1,.5)}<circle cx={ex} cy={ey} r={6} fill={gold}/>{path(wave(H*.54,H*.06,false,.64,.91),gold,progress,.4)}</>;
 }else if(treatment==='decompose'||treatment==='projection'){
  const items=v.objects?.slice(0,4)||[],n=Math.max(1,items.length);
  body=<>{text(v.hero,W*.12,H*.15,W*.76,130,88,gold)}{items.map((o,i)=>{const x=portrait?W*.15:W*.12+i*W*.76/n,y=portrait?H*.33+i*H*.4/n:H*.43,w=portrait?W*.7:W*.7/n,h=portrait?H*.35/n:H*.23;return <g key={i} opacity={Math.min(1,Math.max(0,(t-o.at)/.5))}><rect x={x} y={y} width={w} height={h} fill="none" stroke={s.secondary} strokeWidth={1}/>{text(o.text,x+15,y+15,w-30,h-30,42)}{i<n-1&&path(portrait?`M${x+w/2},${y+h}v${H*.05/n}`:`M${x+w},${y+h/2}h${W*.06/n}`,gold,progress)}</g>;})}</>;
 }
 return <AbsoluteFill style={{overflow:'hidden'}}>
  <svg viewBox={`0 0 ${W} ${H}`} width={width} height={height} style={{position:'absolute',inset:0}}><defs><radialGradient id="reference-warm"><stop stopColor={s.id==='gilded'?'#241b0f':'#0a0d08'}/><stop offset="1" stopColor={s.background}/></radialGradient><filter id="reference-glow"><feGaussianBlur stdDeviation="5"/></filter></defs><rect width={W} height={H} fill="url(#reference-warm)" opacity={scene.layers?.some(l=>l.behind)?.12:1}/>{dots}{s.id==='harmonic'&&<path d={`M55,75V55h35M${W-90},55h35v20M55,${H-75}v20h35M${W-90},${H-55}h35v-20`} fill="none" stroke={s.secondary} opacity={.6}/>}
   {body&&<g opacity={fade}>{text(title,W*.08,H*.055,W*.84,H*.045,24,s.muted)}{body}{!scene.captions?.length&&text(scene.text,W*.12,H*.89,W*.76,H*.07,32)}</g>}
  </svg>
  {!body&&<DirectedStoryboard scene={scene} visual={v} style={s} title={title}/>}
 </AbsoluteFill>;
};
