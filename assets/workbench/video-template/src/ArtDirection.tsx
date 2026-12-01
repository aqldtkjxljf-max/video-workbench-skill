import React from 'react';
import {AbsoluteFill,useCurrentFrame,useVideoConfig} from 'remotion';
import {extractKeywords} from '../../effect-catalog.mjs';
import {semanticRole,semanticStages,stageStartSeconds} from '../../production-design.mjs';
import {eo,spring,clamp} from '../../production-math.mjs';
import {textWidth} from './typography';
type Scene={text:string;duration:number;captions?:unknown[]};
export const ArtDirection:React.FC<{scene:Scene;title:string;direction:string;index:number;count:number}>=({scene,title,direction,index,count})=>{
 const frame=useCurrentFrame(),{fps,width,height}=useVideoConfig(),t=frame/fps;
 const ink=direction==='ink',paper=direction==='editorial',bg=ink?'#f2e9d5':paper?'#e6e1d8':'#f4ecdb',fg=ink?'#201c18':paper?'#262b30':'#192e47',accent=ink?'#b53b2d':paper?'#bb4f38':'#bc3f34';
 const scale=Math.min(width/1920,height/1080),offsetY=(height-1080*scale)/2;
 const role=semanticRole(scene.text,index,count),clauses=semanticStages(scene),words=extractKeywords(scene.text).slice(0,5);
 const p=(delay=0)=>eo(clamp((t-delay)/.65));
 const text=(value:string,x:number,y:number,w:number,h:number,size=60,color=fg,align:'left'|'center'='left')=>{
  const n=Math.max(1,Math.ceil(textWidth(value,size)/(w-32)));const fontSize=Math.min(size,(h-16)/(n*1.4));
  return <div style={{position:'absolute',left:x,top:y,width:w,height:h,color,fontSize,fontFamily:ink?'SimSun,serif':'"Microsoft YaHei",sans-serif',fontWeight:ink?400:650,lineHeight:1.4,textAlign:align,overflowWrap:'anywhere',overflow:'hidden'}}>{value}</div>;
 };
 const card=(value:string,i:number,x:number,y:number,w:number,h:number)=>{const start=stageStartSeconds(scene,value,i);return <div key={i} style={{position:'absolute',left:x,top:y,width:w,height:h,opacity:p(start),transform:`translateY(${(1-p(start))*36}px) rotate(${paper?(i%2?1.4:-1.2):0}deg)`,background:paper?'#fffdf4':ink?'#faf4e7':'#e0d8bd',border:ink?'1px solid #3b342322':paper?'1px solid #44332233':'2px solid #192e47',boxShadow:paper?'7px 10px 0 #26364322':'none'}}>{text(value,24,24,w-48,h-48,48)}</div>;};
 let diagram:React.ReactNode;
 if(role==='compare')diagram=<>{card(clauses[0],0,180,350,700,360)}{card(clauses.slice(1).join('')||scene.text,1,1040,350,700,360)}<div style={{position:'absolute',left:957,top:320,width:3,height:450*p(.1),background:accent}}/></>;
 else if(role==='process'){
  const items=clauses.length>1?clauses.slice(0,4):words;
  const w=Math.min(480,1500/Math.max(1,items.length)-40);
  diagram=<>{items.map((v,i)=>card(v,i,190+i*(1540/items.length),420,w,230))}<svg viewBox="0 0 1920 1080" style={{position:'absolute',inset:0}}>{items.slice(1).map((_,i)=><path key={i} d={`M${190+i*1540/items.length+w+5},535h${(1540/items.length-w-10)*p(.4+i*.18)}`} stroke={accent} strokeWidth={4}/>)}</svg></>;
 }else if(role==='metric'){
  const nums=scene.text.match(/\d+(?:\.\d+)?(?:%|秒|个|倍|年)?/g)||[];
  diagram=<>{nums.slice(0,3).map((v,i)=><div key={i} style={{position:'absolute',left:220+i*510,top:390,width:470,height:230,color:accent,fontSize:Math.min(132,400/v.length),fontWeight:700,textAlign:'center',opacity:p(i*.2),transform:`scale(${.85+.15*spring(t-i*.2)})`}}>{v}</div>)}{text(clauses.join(''),260,700,1400,120,38,fg,'center')}</>;
 }else diagram=<>{text(words[0]||title,190,300,1550,200,112,fg,'center')}<div style={{position:'absolute',left:680,top:540,width:560*p(.2),height:ink?8:4,background:accent,opacity:.75}}/>{clauses.slice(0,3).map((v,i)=><div key={i} style={{opacity:p(.3+i*.16),transform:`translateY(${(1-p(.3+i*.16))*20}px)`}}>{text(v,290,610+i*70,1340,65,38,fg,'center')}</div>)}</>;
 return <AbsoluteFill style={{background:bg,overflow:'hidden'}}><div style={{position:'absolute',width:1920,height:1080,top:offsetY,transform:`scale(${scale})`,transformOrigin:'0 0'}}>
  {ink?<svg viewBox="0 0 1920 1080" style={{position:'absolute',inset:0,opacity:.16}}><defs><filter id="ink-wash"><feTurbulence baseFrequency=".015" numOctaves={3} seed={42}/><feDisplacementMap in="SourceGraphic" scale={28}/><feGaussianBlur stdDeviation={9}/></filter></defs><ellipse cx={1550} cy={250} rx={260*p()} ry={110*p()} fill="#605f54" filter="url(#ink-wash)"/><path d="M40,830Q400,350 730,850T1800,800" stroke="#1d2328" strokeWidth={45} fill="none" filter="url(#ink-wash)"/></svg>:<><div style={{position:'absolute',left:1530,top:70,width:220,height:220,borderRadius:'50%',background:accent,opacity:.13,transform:`translateY(${Math.sin(t*.5)*12}px)`}}/><div style={{position:'absolute',left:80,top:130,width:15,height:730,background:fg,opacity:.85}}/></>}
  {text(title,155,80,1500,65,28,fg)}{text(String(index+1).padStart(2,'0'),1690,80,100,65,28,accent)}
  <div style={{opacity:p()}}>{diagram}</div>
  {!scene.captions?.length&&text(scene.text,180,935,1560,110,34,fg,'center')}
 </div></AbsoluteFill>;
};
