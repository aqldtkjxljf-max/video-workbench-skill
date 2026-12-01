import {phase,quadraticPoint,wavePoint,particlePoint,clamp01} from '../../information-motion.mjs';
import React from 'react';
import {AbsoluteFill,Easing,interpolate,useCurrentFrame,useVideoConfig} from 'remotion';
import {type AdaptiveEffect} from '../../effect-catalog.mjs';
import {textWidth} from './typography';

const FONT='"SimSun", "Songti SC", "Noto Serif SC", serif';
const GOLD='#d5b67a',CYAN='#7ac5d7',RED='#c54665',WHITE='#e7e6df';
const random=(n:number)=>{const value=Math.sin(n*127.1+311.7)*43758.5453;return value-Math.floor(value);};
type Resolved=AdaptiveEffect&{binding:{hero:string;title:string;labels:string[];notes:string[]};options:Record<string,number>};
export const InformationEffects:React.FC<{scene:{text:string;duration:number;captions?:unknown[]};effect:Resolved}>=({scene,effect})=>{
 const frame=useCurrentFrame(),{fps,width,height}=useVideoConfig();
 const {kind,binding:b,options:o}=effect,seconds=frame/fps,pace=effect.pace ?? 1,strength=effect.intensity ?? 1;
 const p=(delay=0)=>interpolate(seconds,[delay/pace,(delay+o.enter+.3)/pace],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp',easing:Easing.out(Easing.cubic)});
 const u=clamp01(seconds/Math.max(.6,scene.duration)*pace);
 const beat=(a:number,z:number)=>phase(u,a,z);
 const gap=Math.min(o.stagger,scene.duration*.08);
 const exit=interpolate(seconds,[Math.max(0,scene.duration-o.exit),scene.duration],[1,0],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
 const words=[b.hero,...b.labels].filter((v,i,a)=>a.indexOf(v)===i).slice(0,5);
 const clauses=(b.notes.length?b.notes:scene.text.split(/[，。！？；]/).filter(Boolean)).slice(0,4);
 const text=(value:string,x:number,y:number,w:number,size=52,color=WHITE,align:'left'|'center'='center',opacity=1)=><div style={{position:'absolute',left:x,top:y,width:w,color,fontFamily:FONT,fontSize:Math.min(size*o.fontScale,(w-Array.from(value).length*2)/Math.max(1,textWidth(value,1)*1.05)),fontWeight:400,lineHeight:1.65,letterSpacing:2,textAlign:align,opacity,whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{value}</div>;
 const dot=(x:number,y:number,color=GOLD,r=5,key?:number,opacity=1)=><g key={key} opacity={opacity}><circle cx={x} cy={y} r={r*10} fill={color} opacity={.18} filter="url(#info-soft)"/><circle cx={x} cy={y} r={r*3.5} fill={color} opacity={.65} filter="url(#info-glow)"/><circle cx={x} cy={y} r={r} fill={color}/><circle cx={x} cy={y} r={r*.5} fill="#fff9df"/></g>;
 const path=(d:string,color=CYAN,opacity=.5,progress=1,key?:number)=><path key={key} d={d} pathLength={1} stroke={color} strokeWidth={Math.min(3,o.lineWidth*.75)} opacity={opacity} fill="none" strokeDasharray={1} strokeDashoffset={1-progress}/>;
 const trail=(sample:(t:number)=>{x:number;y:number},t:number,color=GOLD,key=0)=><g key={key}>{Array.from({length:14},(_,j)=>{const q=sample(clamp01(t-j*.009));return <circle key={j} cx={q.x} cy={q.y} r={Math.max(.5,3-j*.18)} fill={color} opacity={(1-j/14)*.65}/>;})}{dot(sample(t).x,sample(t).y,color,10)}</g>;
 const beam=(y:number,t:number,color=CYAN)=><g>{path(`M0,${y} L1920,${y}`,color,.3,1)}{[0,1,2].map(i=>trail(v=>({x:-180+i*640+v*1920,y}),t,WHITE,i))}<rect x={0} y={y-1} width={1920} height={2} fill="url(#info-beam)" opacity={.6}/></g>;
 const waves=()=> <>{Array.from({length:6},(_,j)=>{
   const points=Array.from({length:121},(_,i)=>wavePoint(i/120,j,seconds,strength));
   return <g key={j}>{path(points.map((q,i)=>`${i?'L':'M'}${q.x},${q.y}`).join(''),CYAN,.17+j*.055,beat(.03,.3))}{Array.from({length:36},(_,i)=>{const q=wavePoint(i/35,j,seconds,strength);return <circle key={i} cx={q.x} cy={q.y} r={.9} fill={CYAN} opacity={.5}/>;})}</g>;
 })}{trail(t=>wavePoint(t,2,seconds,strength),beat(.18,.82),GOLD)}{path('M140,830 L1780,830',CYAN,.25,beat(.1,.35))}{Array.from({length:42},(_,i)=><rect key={i} x={140+i*39} y={826} width={22} height={3} fill={CYAN} opacity={beat(i/60,i/60+.05)*.45}/>)}{trail(t=>({x:140+t*1640,y:830}),beat(.18,.82),GOLD)}</>;
 const svg=(child:React.ReactNode)=><svg viewBox="0 0 1920 1080" style={{position:'absolute',inset:0,overflow:'visible'}}>{child}</svg>;
 const sparks=(count=240)=>Array.from({length:count},(_,i)=>{const q=particlePoint(i,u);return <circle key={i} cx={q.x} cy={q.y} r={.7+random(i+20)*1.5} opacity={q.opacity} fill={i%13===0?GOLD:WHITE}/>;});
 const bits=Array.from(new TextEncoder().encode(scene.text)).map(n=>n.toString(2).padStart(8,'0')).join('');
 const binary=()=>Array.from({length:45},(_,i)=>{const x=80+i*40;return <text key={i} x={x} y={620} fontFamily={FONT} fontSize={19} fill={i%5===0?GOLD:CYAN} opacity={beat(i*.004,.25+i*.004)}>{bits[(i+Math.floor(u*12))%bits.length]}</text>;});
 let main:React.ReactNode;
 if(kind==='info_title')main=<>{svg(<>{beam(565,beat(.02,.82))}{sparks(180)}{dot(960,565,GOLD,7,undefined,Math.sin(Math.PI*beat(.22,.65)))}</>)}{text(b.hero,260,325,1400,128,WHITE,'center',beat(.1,.28))}{text(clauses[0],400,625,1120,30,GOLD,'center',beat(.28,.48))}</>;
 else if(kind==='info_reveal'){
   const chars=Array.from(scene.text.replace(/\n/g,'')),visible=Math.min(chars.length,Math.floor(chars.length*beat(.04,.65))),focus=words[Math.floor(beat(.08,.72)*Math.max(0,words.length-1))];
   main=<>{text(chars.slice(0,visible).join('')+(Math.floor(frame/15)%2?'│':''),210,350,1370,64,WHITE,'center',p())}
    <div style={{position:'absolute',left:1580,top:240,height:370,width:160,overflow:'hidden',maskImage:'linear-gradient(transparent,#000 30%,#000 70%,transparent)'}}>{Array.from({length:9},(_,i)=>{const y=(i*72-seconds*65)%648;return <div key={i} style={{position:'absolute',top:y-120,width:160,fontFamily:FONT,fontSize:49,color:i===4?GOLD:WHITE,opacity:i===4?.85:.15,textAlign:'center',textShadow:i===4?'0 0 24px #d5b67a':'none'}}>{words[i%words.length]}</div>;})}</div>
    {svg(<>{path('M1000,650 L1540,650',GOLD,.9,beat(.2,.5))}{trail(t=>({x:1000+540*t,y:650}),beat(.22,.65))}</>)}{text(focus,1020,590,500,25,CYAN,'center',beat(.1,.3))}</>;
 }else if(kind==='info_axis'){
   const nums=[...new Set(scene.text.match(/\d+(?:\.\d+)?(?:%|％|秒|分钟|倍|个|次|年)?/g)||[])].slice(0,6),split=beat(.18,.48),focus=beat(.5,.8);
   main=<>{text(b.hero,300,220,1320,94,WHITE,'center',p())}{svg(<>
    <rect x={200} y={498} width={760*split*(1-focus)} height={80} fill={RED} opacity={.55} filter="url(#info-glow)"/>
    <rect x={200} y={510} width={760*split*(1-focus)} height={58} fill={RED} opacity={.35}/>
    {path('M200,540 L1720,540',GOLD,.9,beat(.02,.2))}{path('M960,480 L960,620',GOLD,.8,split)}
    {Array.from({length:25},(_,i)=><path key={i} d={`M${200+i*63.33},540v${i%4===0?26:12}`} stroke={WHITE} opacity={.5}/>) }
    {nums.map((n,i)=>{const x=nums.length===1?960:230+i*1460/(nums.length-1);return <text key={n} x={x} y={610} textAnchor="middle" fill={WHITE} fontFamily={FONT} fontSize={32} opacity={p(.3+i*.1)}>{n}</text>;})}
    {[0,1,2].map(i=><circle key={i} cx={960} cy={540} r={50+focus*(230+i*70)} stroke={GOLD} fill="none" opacity={(1-focus)*focus*.8}/>)}
    {trail(t=>({x:200+1520*t,y:540}),beat(.03,.84),GOLD)}{dot(960,540,GOLD,7,undefined,focus)}
   </>)}{text(clauses[0],280,730,1360,34,WHITE,'center',beat(.4,.62))}</>;
 }else if(kind==='info_signal')main=<>{svg(waves())}{text(b.hero,300,200,1320,62,WHITE,'center',p())}{words.slice(1,4).map((word,i)=>text(word,350+i*480,720+Math.sin(i)*35,390,28,GOLD,'center',beat(.2+i*.06,.4+i*.06)))}</>;
 else if(kind==='info_noise'){
   const damage=beat(.14,.35)*(1-beat(.52,.79)),repair=beat(.43,.83),chars=Array.from(scene.text).slice(0,48);
   main=<>{svg(<><rect x={240} y={315} width={1440} height={180} fill="#152f48" opacity={.55}/>
    <path d={Array.from({length:260},(_,i)=>`${i?'L':'M'}${240+i*5.55},${635+Math.sin(i*.16)*18+Math.sin(i*2.6+frame*.4)*damage*80}`).join('')} fill="none" stroke={damage>.15?RED:CYAN} strokeWidth={2.2}/>
    <ellipse cx={960} cy={405} rx={790*repair} ry={150*repair} fill="none" stroke={CYAN} strokeWidth={2} opacity={repair*.7}/>
    {Array.from({length:160},(_,i)=><circle key={i} cx={190+random(i)*1540} cy={200+random(i+30)*580} r={1.1} fill={RED} opacity={damage*random(i+5)}/>)}
    {beam(770,repair)}
   </>)}<div style={{position:'absolute',left:280,top:365,width:1360,display:'flex',justifyContent:'center',flexWrap:'wrap',fontFamily:FONT,fontSize:Math.min(49,1300/chars.length),letterSpacing:1,color:WHITE}}>{chars.map((c,i)=><span key={i} style={{background:i%4===1?`rgba(197,70,101,${damage*.85})`:'transparent',color:i%4===1&&damage>.5?'transparent':WHITE,textShadow:i%4===1&&damage>.5?'0 0 12px #c54665':'none',padding:'0 1px'}}>{c}</span>)}</div>{text(repair>.6?b.hero:words[words.length-1],350,835,1220,28,GOLD,'center',p())}</>;
 }else if(kind==='info_network'||kind==='info_lens'){
   const points=kind==='info_lens'?[[260,540],[960,540],[1640,540]]:[[300,700],[960,290],[1620,700],[650,800],[1390,430]];
   const count=kind==='info_lens'?3:Math.min(5,words.length);
   main=<>{svg(<>{kind==='info_network'?waves():null}{Array.from({length:count-1},(_,i)=>{
    const start=points[0],end=points[i+1],control=[(start[0]+end[0])/2,kind==='info_lens'?540:120+i*70];
    const t=beat(.12+i*.09,.65+i*.06);return <g key={i}>{path(`M${start[0]},${start[1]}Q${control[0]},${control[1]} ${end[0]},${end[1]}`,CYAN,.75,t)}{trail(v=>quadraticPoint(start,control,end,v),t,GOLD,i)}{dot(end[0],end[1],GOLD,8,undefined,beat(.55+i*.05,.75+i*.05))}</g>;
   })}{kind==='info_lens'?<g opacity={beat(.15,.35)}><path d="M970,370 Q1080,540 970,710 Q990,540 970,370 M970,370V810" stroke={CYAN} fill="#7ac5d711" strokeWidth={2}/>{path('M1040,540L1450,420M1040,540L1450,660',CYAN,.5,beat(.35,.55))}</g>:null}</>)}{Array.from({length:count},(_,i)=>text(words[i%words.length],points[i][0]-230,points[i][1]+45,460,39,WHITE,'center',beat(.04+i*.08,.25+i*.08)))}</>;
 }else if(kind==='info_particles'||kind==='info_histogram')main=<>{svg(<>{kind==='info_histogram'&&Array.from({length:28},(_,i)=><rect key={i} x={150+i*59} y={820-random(i+80)*220*beat(.08,.38)} width={35} height={random(i+80)*220*beat(.08,.38)} fill="#16313f" opacity={.5}/>)}{sparks(420)}{dot(960,485,GOLD,10,undefined,1-beat(.25,.7))}</>)}{text(b.hero,300,290,1320,88,WHITE,'center',beat(.1,.32))}{text(clauses[0],320,730,1280,36,WHITE,'center',beat(.45,.66))}</>;
 else if(kind==='info_formula')main=<>{svg(<>{sparks(200)}{path('M500,640L1420,640',GOLD,.6,beat(.2,.6))}{trail(t=>({x:500+920*t,y:640}),beat(.2,.78),GOLD)}</>)}<div style={{position:'absolute',left:300,top:300,width:1320,height:270,clipPath:`inset(0 ${(1-beat(.06,.5))*100}% 0 0)`}}>{text(scene.text,0,0,1320,68,WHITE)}</div>{text(b.hero,500,720,920,32,GOLD,'center',beat(.5,.7))}</>;
 else if(kind==='info_binary')main=<>{svg(<>{binary()}{beam(660,beat(.02,.9))}{sparks(180)}</>)}{text(b.hero,300,320,1320,94,WHITE,'center',p())}{text(clauses[0],320,760,1280,34,GOLD,'center',beat(.3,.6))}</>;
 else if(kind==='info_field'){
   const morph=beat(.32,.74);
   main=<>{svg(<><rect width={1920} height={1080} fill={WHITE} filter="url(#info-static)" opacity={(1-morph)*.6}/><ellipse cx={960} cy={520} rx={650*morph} ry={300*morph} fill={CYAN} filter="url(#info-map)" opacity={morph*.85}/>{Array.from({length:1100},(_,i)=>{const x=random(i)*1920,y=random(i+300)*1080,angle=random(i+600)*Math.PI*2,r=Math.sqrt(random(i+900));return <circle key={i} cx={x*(1-morph)+(960+Math.cos(angle)*650*r)*morph} cy={y*(1-morph)+(520+Math.sin(angle)*300*r)*morph} r={.8+random(i+2)*2*morph} fill={morph>.4?(i%3===0?GOLD:CYAN):WHITE} opacity={.08+random(i+99)*.6}/>;})}</>)}{text(b.hero,330,140,1260,56,WHITE,'center',p())}{text(clauses[0],330,840,1260,30,GOLD,'center',beat(.55,.8))}</>;
 }else if(kind==='info_compare')main=<>{svg(<>{path('M960,290 L960,770',CYAN,.25,p(.1))}{path('M250,360 L810,360',GOLD,.6,p(.15))}{path('M1110,360 L1670,360',CYAN,.6,p(.35))}{[0,1].map(j=>Array.from({length:4},(_,i)=><g key={`${j}-${i}`} opacity={p(.1+i*.12)}>{Array.from({length:20},(_,k)=><circle key={k} cx={280+j*860+k*26} cy={280+i*13} r={1} fill={j?CYAN:GOLD}/>)}</g>))}</>)}{text(clauses[0]||b.hero,230,440,600,56,WHITE,'center',p(.2))}{text(clauses.slice(1).join('，')||words[1]||b.hero,1090,440,600,56,WHITE,'center',p(.45))}{text(b.hero,450,200,1020,30,GOLD,'center',p())}</>;
 else if(kind==='info_cards')main=<>{text(b.hero,170,210,620,78,WHITE,'left',p())}{clauses.map((clause,i)=><React.Fragment key={i}><div style={{position:'absolute',left:910,top:235+i*128,width:730,height:105,borderBottom:'1px solid #7ac5d755',borderLeft:`2px solid ${GOLD}`,background:'linear-gradient(90deg,#d5b67a1c,transparent)',borderRadius:o.radius,opacity:p(i*gap),transform:`translateY(${(1-p(i*gap))*38}px)`}}/>{text(clause,1020,252+i*128,580,36,WHITE,'left',p(i*gap))}<div style={{position:'absolute',left:930,top:255+i*128,width:56,height:56,background:i%2?CYAN:GOLD,opacity:p(i*gap)*.55,boxShadow:`0 0 30px ${GOLD}55`}}/></React.Fragment>)}{svg(<><path d="M1730,235V750" stroke={CYAN} opacity={.3}/><rect x={1726} y={235} width={8} height={515*beat(.1,.85)} fill={GOLD} style={{filter:'drop-shadow(0 0 9px #d5b67a)'}}/></>)}</>;
 else main=<>{text(clauses.join('，')||b.hero,360,345,1200,62,WHITE,'center',p())}{svg(<>{path('M720,640 L1200,640',GOLD,.7,p(.4))}{dot(720+480*beat(.3,.7),640,GOLD,4)}</>)}{text(b.hero,580,690,760,28,GOLD,'center',p(.6))}</>;
 return <AbsoluteFill style={{background:'#04070c',overflow:'hidden'}}><div style={{position:'absolute',width:1920,height:1080,transform:`scale(${width/1920},${height/1080})`,transformOrigin:'0 0',opacity:exit}}>
  <div style={{position:'absolute',inset:0,background:'radial-gradient(ellipse at 50% 45%,#0b162455,transparent 67%)'}}/>
  <svg viewBox="0 0 1920 1080" style={{position:'absolute',inset:0}}><defs><filter id="info-static"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves={1} seed={Math.floor(frame/3)}/><feColorMatrix type="saturate" values="0"/><feComposite in2="SourceGraphic" operator="in"/></filter><filter id="info-map"><feTurbulence type="fractalNoise" baseFrequency=".025" numOctaves={3} seed={17}/><feComponentTransfer><feFuncR type="table" tableValues=".03 .1 .95"/><feFuncG type="table" tableValues=".1 .5 .65"/><feFuncB type="table" tableValues=".7 .9 .15"/></feComponentTransfer><feComposite in2="SourceGraphic" operator="in"/></filter><filter id="info-glow" x="-300%" y="-300%" width="700%" height="700%"><feGaussianBlur stdDeviation="4"/></filter><filter id="info-soft" x="-300%" y="-300%" width="700%" height="700%"><feGaussianBlur stdDeviation="18"/></filter><linearGradient id="info-beam"><stop stopColor="#7ac5d7" stopOpacity="0"/><stop offset=".5" stopColor="#e1f7ff" stopOpacity=".8"/><stop offset="1" stopColor="#7ac5d7" stopOpacity="0"/></linearGradient></defs>{Array.from({length:130},(_,i)=><circle key={i} cx={random(i+200)*1920} cy={(random(i+400)*1080+seconds*(2+random(i)*3))%1080} r={.4+random(i+600)} fill={i%17===0?GOLD:'#c7dbe6'} opacity={(.08+random(i+900)*.25)*p()}/>)}</svg>
  {text(b.title,130,90,1500,19,'#81949e','left',p())}
  <div style={{position:'absolute',left:130,top:133,width:170*p(),height:1,background:'#d5b67a44'}}/>
  <div style={{position:'absolute',inset:0,transform:`scale(${o.spread})`,transformOrigin:'50% 50%'}}>{main}</div>
  {!scene.captions?.length&&text(scene.text,240,935,1440,31,WHITE,'center',p(.3))}
 </div></AbsoluteFill>;
};
