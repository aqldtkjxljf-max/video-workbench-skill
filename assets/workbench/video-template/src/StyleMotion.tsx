import React from 'react';
import {AbsoluteFill,useCurrentFrame,useVideoConfig} from 'remotion';
import {type VisualPlan} from '../../visual-director.mjs';
import {type VisualStyle} from '../../visual-style.mjs';
import {STYLE_RECIPES} from '../../style-motion-catalog.mjs';
import {textWidth} from './typography';

const clamp=(v:number)=>Math.max(0,Math.min(1,v));
const ease=(v:number)=>1-Math.pow(1-clamp(v),3);
const rnd=(i:number)=>{const n=Math.sin(i*53.21+17)*43112;return n-Math.floor(n);};
type Shot={text:string;duration:number;captions?:unknown[]};
// Shared geometry, distinct materials and motion cadence. All visible content comes from the script.
export const StyleMotion:React.FC<{scene:Shot;visual:VisualPlan;style:VisualStyle;title:string}>=({scene,visual:v,style:s,title})=>{
 const frame=useCurrentFrame(),{fps,width,height}=useVideoConfig(),t=frame/fps;
 const portrait=height>width,W=portrait?1080:width===height?1080:1920,H=portrait?1920:1080;
 const paper=s.id==='paper',keyword=s.id==='keyword',stars=s.id==='stardust',gold=s.id==='gilded';
 const recipe=STYLE_RECIPES[v.recipe||''],family=recipe?.family||'quote';
 const cadence=paper?.72:keyword?.38:gold?.9:.65;
 const p=(at=0,len=cadence)=>ease((t-at)/len),q=p(.15,Math.max(.8,scene.duration*.72)),out=clamp((scene.duration-t)/.2);
 const x=W*.1,y=H*.34,bw=W*.8,bh=H*.43,cx=W/2,cy=y+bh/2;
 const objects=(v.objects?.length?v.objects:[{text:v.hero,at:0,start:0,end:v.hero.length}]).slice(0,4),n=objects.length;
 const sw=keyword?5:paper?2.6:1.8;
 const txt=(value:string,xx:number,yy:number,w:number,h:number,size=44,color=s.foreground,align:'center'|'left'='center')=>{
  const rows=Math.max(1,Math.ceil(textWidth(value,size)/(w-12))),fit=Math.max(16,Math.min(size,(h-8)/(rows*1.42)));
  return <foreignObject x={xx} y={yy} width={w} height={h}><div style={{height:'100%',display:'flex',alignItems:'center',justifyContent:align==='left'?'flex-start':'center',textAlign:align,fontFamily:s.font,fontWeight:s.weight,fontSize:fit,lineHeight:1.42,color,overflowWrap:'anywhere',overflow:'hidden'}}>{value}</div></foreignObject>;
 };
 const line=(d:string,progress=q,color=s.secondary,opacity=.75)=> <path d={d} fill="none" stroke={color} strokeWidth={sw} opacity={opacity} pathLength={1} strokeDasharray={1} strokeDashoffset={1-clamp(progress)} strokeLinecap="round"/>;
 const card=(i:number,xx:number,yy:number,w:number,h:number,opts:{scale?:number;angle?:number;opacity?:number;word?:boolean}={})=>{
  const o=objects[i],enter=p(o.at),dy=(1-enter)*(paper?48:keyword?24:16),angle=opts.angle??(paper?(i%2?1.2:-1.2):0);
  return <g key={'card'+i} opacity={enter*(opts.opacity??1)} transform={`translate(${xx+w/2} ${yy+h/2+dy}) rotate(${angle}) scale(${opts.scale??1}) translate(${-w/2} ${-h/2})`}>
   {paper&&<rect x={8} y={10} width={w} height={h} fill={s.foreground} opacity={.1}/>}
   {!keyword&&!opts.word&&<rect width={w} height={h} rx={paper?1:gold?0:8} fill={s.panel} stroke={s.secondary} strokeWidth={sw} strokeOpacity={.55}/>}
   {paper&&<path d={`M${w*.28},-5h${w*.28}v20h${-w*.28}z`} fill={s.secondary} opacity={.15}/>}
   {txt(o.text,20,12,w-40,h-24,portrait?38:44)}
   {line(`M20,${h-6}H${20+(w-40)*enter}`,1,i===Math.floor(q*n)%n?s.accent:s.secondary,keyword?.9:.4)}
  </g>;
 };
 const items=(vertical=false)=>objects.map((_,i)=>({xx:vertical?x:x+bw*(i+.5)/n-(bw/n-24)/2,yy:vertical?y+bh*(i+.5)/n-(bh/n-20)/2:cy-bh*.3,w:vertical?bw:bw/n-24,h:vertical?Math.min(180,bh/n-20):bh*.6}));
 const titleText=(opacity=1)=><g opacity={opacity}>{txt(v.hero,x,H*.12,bw,H*.16,portrait?100:110)}{line(`M${cx-W*.13},${H*.29}h${W*.26}`,p(.15),s.accent)}</g>;
 const wave=(base:number,amp:number,phase=0,mix=false,start=x,end=x+bw)=>Array.from({length:161},(_,i)=>{const a=i/160*Math.PI*8-t*1.5+phase,value=Math.sin(a)+(mix?Math.sin(a*2)*.27+Math.sin(a*3)*.13:0);return `${i?'L':'M'}${start+i/160*(end-start)},${base-value*amp}`;}).join(' ');
 let body:React.ReactNode;let customTitle=false;
 if(['curtain','iris','letters','halo','page','fold','stamp'].includes(family)){
  customTitle=true;const k=p(.1,1),words=v.labels.filter(w=>w!==v.hero).slice(0,3);
  const core=<>{txt(v.hero,x,H*.28,bw,H*.26,portrait?140:155)}{words.map((w,i)=><g key={w} opacity={p(.6+i*.18)}>{txt(w,x+bw*i/Math.max(1,words.length),H*.65,bw/Math.max(1,words.length),H*.08,portrait?36:40,s.muted)}</g>)}</>;
  if(family==='curtain')body=<>{core}<rect x={x-bw*k/2} y={H*.27} width={bw*(1-k)/2} height={H*.3} fill={s.background}/><rect x={cx+bw*k/2} y={H*.27} width={bw*(1-k)/2} height={H*.3} fill={s.background}/>{line(`M${x},${H*.59}h${bw}`,k,s.accent)}</>;
  if(family==='iris')body=<><defs><clipPath id="style-iris"><circle cx={cx} cy={H*.43} r={W*.65*k}/></clipPath></defs><g clipPath="url(#style-iris)">{core}</g><circle cx={cx} cy={H*.43} r={W*.4*k} fill="none" stroke={s.accent} opacity={1-k*.8}/></>;
  if(family==='letters')body=<>{Array.from(v.hero).map((c,i)=>{const a=p(.12+i*.1,.6),cell=Math.min(portrait?130:150,bw/Math.max(1,v.hero.length));return <g key={i} opacity={a} transform={`translate(${cx+(i-(v.hero.length-1)/2)*cell} ${H*.44+(1-a)*70}) scale(${keyword?1+(1-a)*.28:1})`}>{txt(c,-cell/2,-100,cell,200,cell*.92,i===v.hero.length-1?s.accent:s.foreground)}</g>;})}{line(`M${x+bw*.2},${H*.61}h${bw*.6}`,p(.5),s.accent)}</>;
  if(family==='halo')body=<>{[.24,.33,.42].map((r,i)=><ellipse key={i} cx={cx} cy={H*.43} rx={W*r*k} ry={H*r*.63*k} stroke={s.accent} strokeWidth={sw} strokeOpacity={.22-i*.05} fill="none" transform={`rotate(${Math.sin(t*.4+i)*6} ${cx} ${H*.43})`}/>)}{core}</>;
  if(family==='page')body=<><g transform={`translate(${(1-k)*bw} 0) rotate(${(1-k)*12} ${cx} ${cy})`}><rect x={x} y={H*.25} width={bw} height={H*.48} fill={s.panel} stroke={s.secondary}/><path d={`M${x+bw-75},${H*.25}v75h75z`} fill={s.background}/>{core}</g></>;
  if(family==='fold')body=<><defs><clipPath id="style-fold"><path d={`M${x},${H*.22}h${bw}v${H*.55*k}L${x},${H*.22+H*.55*k}Z`}/></clipPath></defs><g clipPath="url(#style-fold)">{core}</g><path d={`M${x},${H*.22+H*.55*k}l${bw},-45v45z`} fill={s.secondary} opacity={.2}/></>;
  if(family==='stamp'){const a=p(.1,.7);body=<g opacity={a} transform={`translate(${cx} ${H*.45}) rotate(${-8+8*a}) scale(${1.3-.3*a}) translate(${-cx} ${-H*.45})`}><circle cx={cx} cy={H*.45} r={W*.3} stroke={s.accent} strokeWidth={5} fill="none"/><circle cx={cx} cy={H*.45} r={W*.28} stroke={s.accent} strokeWidth={1} strokeDasharray="3 7" fill="none"/>{txt(v.hero,x,H*.34,bw,H*.22,portrait?115:130)}</g>;}
 }else if(family==='spotlight'){
  const a=x+bw*.85*q;body=<><rect x={x} y={y} width={bw} height={bh} fill={s.panel}/>{objects.map((o,i)=><g key={i} opacity={.25+.75*p(o.at)}>{txt(o.text,x+30,y+i*bh/n,bw-60,bh/n,48)}</g>)}<rect x={a} y={y} width={bw*.15} height={bh} fill={s.accent} opacity={.09}/>{line(`M${a},${y}v${bh}`,1,s.accent)}</>;
 }else if(family==='underline')body=<>{objects.map((o,i)=>{const a=p(o.at),yy=y+i*bh/n;return <g key={i} opacity={a}>{txt(o.text,x,yy,bw,bh/n-12,portrait?48:62)}{line(`M${x+bw*.1},${yy+bh/n-12}h${bw*.8}`,a,i===n-1?s.accent:s.secondary)}</g>;})}</>;
 else if(family==='relay')body=<>{objects.map((o,i)=>{const a=p(o.at),yy=y+bh*(i+.5)/n;return <g key={i} opacity={a} transform={`translate(${(1-a)*(i%2?-60:60)} 0)`}>{txt(o.text,x,yy-65,bw,130,48)}<circle cx={x-20} cy={yy} r={6} fill={s.accent}/>{i<n-1&&line(`M${x-20},${yy+15}v${bh/n-30}`,p(objects[i+1].at))}</g>;})}</>;
 else if(family==='bracket')body=<>{objects.map((o,i)=>txt(o.text,x+40,y+bh*i/n,bw-80,bh/n,48))}{[0,1,2,3].map(i=>{const a=p(.1+i*.12),xx=i%2?x+bw:x,yy=i>1?y+bh:y,dir=i%2?-1:1,up=i>1?-1:1;return <g key={i} transform={`translate(${dir*(1-a)*-80} ${up*(1-a)*-40})`}>{line(`M${xx+dir*70},${yy}H${xx}v${up*70}`,a,s.accent)}</g>;})}</>;
 else if(family==='quote'){const clauses=v.clauses.slice(0,4);body=<>{line(`M${x},${y}v${bh}`,p(.1),s.accent)}{clauses.map((clause,i)=>{const at=objects[Math.min(i,n-1)].at;return <g key={i} opacity={p(at)} transform={`translate(${(1-p(at))*25} 0)`}>{txt(clause,x+55,y+bh*i/clauses.length,bw-90,bh/clauses.length,portrait?44:58,s.foreground,'left')}</g>;})}</>;}
 else if(['steps','timeline','conveyor'].includes(family)){
  const vertical=portrait,points=objects.map((_,i)=>({xx:vertical?cx:x+bw*(i+.5)/n,yy:vertical?y+bh*(i+.5)/n:family==='steps'?y+bh*(.8-.6*i/Math.max(1,n-1)):cy}));
  body=<>{family==='conveyor'&&<>{line(vertical?`M${cx},${y}v${bh}`:`M${x},${cy+bh*.34}h${bw}`,1,s.secondary,.35)}{Array.from({length:12},(_,i)=><circle key={i} cx={vertical?cx:x+((i/12+q*.3)%1)*bw} cy={vertical?y+((i/12+q*.3)%1)*bh:cy+bh*.34} r={3} fill={s.accent}/>)}</>}{points.slice(1).map((b,i)=>line(`M${points[i].xx},${points[i].yy}L${b.xx},${b.yy}`,p(objects[i+1].at)))}{points.map((a,i)=>family==='timeline'?<g key={i} opacity={p(objects[i].at)}><circle cx={a.xx} cy={a.yy} r={9} fill={s.accent}/>{txt(objects[i].text,vertical?x+30:a.xx-bw/n*.45,vertical?a.yy-60:a.yy-150,vertical?bw/2:bw/n*.9,120,36)}</g>:card(i,a.xx-(vertical?bw*.8:bw/n*.85)/2,a.yy-(vertical?bh/n*.7:bh*.45)/2,vertical?bw*.8:bw/n*.85,vertical?bh/n*.7:bh*.45))}</>;
 }else if(['stack','fan','peel','flip'].includes(family)){
  if(family==='stack')body=<>{objects.map((_,i)=>card(i,x+bw*.08+i*16,y+bh*(i+.5)/n-55,bw*.8,Math.min(170,bh/n-10)))}</>;
  if(family==='fan')body=<>{objects.map((_,i)=>{const a=(i-(n-1)/2)*7*q,w=bw/n*.83,xx=x+bw*(i+.5)/n;return <g key={i} transform={`rotate(${a} ${xx} ${y+bh})`}>{card(i,xx-w/2,y+bh*.12,w,bh*.72,{angle:0})}</g>;})}</>;
  if(family==='peel')body=<>{card(n-1,x,y,bw,bh)}{objects.slice(0,-1).map((_,i)=>{const a=p(objects[Math.min(i+1,n-1)].at,1);return <g key={i} transform={`translate(${-bw*a} ${-30*a}) rotate(${-12*a} ${x} ${y})`}>{card(i,x,y,bw,bh,{angle:0,opacity:1-a})}</g>;})}</>;
  if(family==='flip')body=<>{objects.map((_,i)=>{const a=p(objects[i].at,.9),leave=i<n-1?p(objects[i+1].at,.9):0;return <g key={i} transform={`translate(${cx} ${cy}) scale(${Math.max(.01,(a-leave))} 1) translate(${-cx} ${-cy})`}>{card(i,x,y,bw,bh,{angle:0,opacity:1-leave})}</g>;})}</>;
 }else if(family==='split')body=<>{line(portrait?`M${x},${cy}h${bw}`:`M${cx},${y}v${bh}`,p(.1),s.accent)}{objects.map((_,i)=>{const cols=portrait?1:2,rows=Math.ceil(n/cols),w=bw/cols-30,h=bh/rows-30;return card(i,x+(i%cols)*bw/cols,y+Math.floor(i/cols)*bh/rows,w,h);})}</>;
 else if(family==='balance'){
  const angle=Math.sin((1-q)*Math.PI)*9;body=<g transform={`rotate(${angle} ${cx} ${cy})`}>{line(`M${cx},${y}v${bh}M${x+bw*.08},${cy}h${bw*.84}`,1,s.accent)}{objects.map((_,i)=>{const side=i%2,w=bw*.4,xx=x+bw*(side?.57:.03),yy=cy+(Math.floor(i/2)?bh*.25:-bh*.3);return <g key={i}>{line(`M${xx+w/2},${cy}V${yy}`,p(objects[i].at))}{card(i,xx,yy,w,bh*.24)}</g>;})}</g>;
 }else if(['radial','network','orbit'].includes(family)){
  const points=objects.map((_,i)=>{const a=-Math.PI/2+(family==='orbit'?t*.2:0)+i*Math.PI*2/n;return family==='network'?{xx:x+bw*(i%2+.5)/2,yy:y+bh*(Math.floor(i/2)+.5)/Math.ceil(n/2)}:{xx:cx+Math.cos(a)*bw*.32,yy:cy+Math.sin(a)*bh*.34};});
  body=<>{family==='orbit'&&<ellipse cx={cx} cy={cy} rx={bw*.32} ry={bh*.34} fill="none" stroke={s.secondary} strokeWidth={sw}/>} {family==='radial'&&<circle cx={cx} cy={cy} r={14} fill={s.accent}/>} {points.map((a,i)=><g key={i}>{family!=='orbit'&&line(`M${family==='radial'?cx:points[(i+n-1)%n].xx},${family==='radial'?cy:points[(i+n-1)%n].yy}L${a.xx},${a.yy}`,p(objects[i].at))}{card(i,a.xx-bw*.19,a.yy-65,bw*.38,130,{word:!paper})}</g>)}</>;
 }else if(['sieve','funnel'].includes(family)){
  body=<>{family==='sieve'?<path d={`M${x},${cy}h${bw}`} stroke={s.secondary} strokeWidth={10} strokeDasharray="9 30"/>:<path d={`M${x+bw*.1},${y}h${bw*.8}l${-bw*.32},${bh*.55}v${bh*.2}h${-bw*.16}v${-bh*.2}z`} fill={s.panel} stroke={s.secondary} strokeWidth={sw}/>} {objects.map((o,i)=>{const a=p(o.at,Math.max(.8,scene.duration*.5)),excluded=o.role==='exclude',xx=x+bw*(i+.5)/n,yy=y+bh*.12+(excluded?bh*.23:bh*.72)*a;return <g key={i} opacity={p(o.at)}><circle cx={xx} cy={yy} r={12} fill={excluded?s.secondary:s.accent}/>{txt(o.text,x+bw*i/n,excluded?y:cy+bh*.28,bw/n,150,34)}</g>;})}</>;
 }else if(['scanner','lens'].includes(family)){
  body=<><rect x={x} y={y} width={bw} height={bh} fill={s.panel} stroke={s.secondary} strokeOpacity={.4}/>{objects.map((o,i)=>txt(o.text,x+40,y+i*bh/n,bw-80,bh/n,44,s.foreground,'left'))}{family==='scanner'?<rect x={x+15} y={y+(bh-bh/n)*q} width={bw-30} height={bh/n} fill={s.accent} fillOpacity={.07} stroke={s.accent} strokeWidth={sw}/>:<g transform={`translate(${x+bw*(.18+.64*q)} ${cy})`}><circle r={Math.min(bw*.19,bh*.42)} fill={s.panel} fillOpacity={.85} stroke={s.accent} strokeWidth={sw}/>{txt(objects[Math.min(n-1,Math.floor(q*n))].text,-bw*.16,-bh*.25,bw*.32,bh*.5,48)}<path d={`M${bw*.12},${bh*.27}l${bw*.12},${bh*.2}`} stroke={s.accent} strokeWidth={8}/></g>}</>;
 }else if(family==='gather')body=<>{objects.map((_,i)=>{const a=p(objects[i].at,Math.max(1,scene.duration*.55)),startX=x+bw*(i%2?.3:-.1),endX=x+bw*.1,yy=y+bh*(i+.5)/n-bh/n*.38;return card(i,startX+(endX-startX)*a,yy,bw*.8,bh/n*.76,{angle:(paper?i%2?2:-2:0)*(1-a)});})}</>;
 else if(family==='drawer')body=<>{objects.map((_,i)=>{const a=p(objects[i].at,1.2);return card(i,x+bw*.1+(i*12),y+bh*.3*a,bw*.8,bh*.4,{opacity:1-a*.7});})}<path d={`M${x},${y+bh*.55}h${bw*.35}l30,-25h${bw*.65-30}v${bh*.45}H${x}z`} fill={s.panel} stroke={s.accent} strokeWidth={sw}/>{line(`M${x+bw*.4},${y+bh*.75}h${bw*.2}`,q,s.secondary)}</>;
 else if(family==='nested')body=<>{objects.map((o,i)=>{const pad=i*Math.min(bw,bh)*.09;return <rect key={i} x={x+pad} y={y+pad} width={bw-pad*2} height={bh-pad*2} fill={s.panel} stroke={i===n-1?s.accent:s.secondary} strokeWidth={sw} strokeDasharray={i%2?'7 9':undefined} opacity={p(o.at)}/>;})}{objects.map((o,i)=>{const pad=i*Math.min(bw,bh)*.09;return <g key={i} opacity={p(o.at)}>{txt(o.text,x+pad+15,y+pad+3,bw-pad*2-30,Math.min(75,Math.min(bw,bh)*.085),32)}</g>;})}</>;
 else if(family==='gate'){
  body=<>{card(0,x+bw*.2,y,bw*.6,bh*.28)}{objects.slice(1).map((_,j)=>{const i=j+1,xx=x+bw*(j+.5)/Math.max(1,n-1);return <g key={i}>{line(`M${cx},${y+bh*.28}V${cy}H${xx}V${y+bh*.68}`,p(objects[i].at))}{card(i,xx-bw/Math.max(1,n-1)*.43,y+bh*.68,bw/Math.max(1,n-1)*.86,bh*.3)}</g>;})}</>;
 }else if(family==='return')body=<>{objects.map((o,i)=>{const a=p(o.at,1.2),angle=i*Math.PI*2/n,xx=cx+Math.cos(angle)*bw*.3,yy=cy+Math.sin(angle)*bh*.4;return <g key={i} opacity={1-clamp((q-.45)/.4)}>{line(`M${xx},${yy}L${cx},${cy}`,a,s.accent)}{txt(o.text,xx-bw*.2,yy-55,bw*.4,110,34)}</g>;})}<g opacity={clamp((q-.5)/.4)}>{txt(v.hero,x,cy-100,bw,200,portrait?100:120)}</g></>;
 else if(['growth','threshold'].includes(family)){
  const down=/下降|减少/.test(scene.text),points=Array.from({length:161},(_,i)=>{const a=i/160,z=family==='threshold'?1/(1+Math.exp(-(a-.57)*14)):(Math.exp(a*2)-1)/(Math.exp(2)-1);return {xx:x+bw*a,yy:y+bh*(down?.1+.8*z:.9-.8*z)};}),at=points[Math.floor(q*160)];
  body=<>{line(`M${x},${y}v${bh}h${bw}`,1,s.secondary,.4)}{family==='threshold'&&line(`M${x+bw*.57},${y}v${bh}`,1,s.secondary,.25)}{line(points.map((a,i)=>`${i?'L':'M'}${a.xx},${a.yy}`).join(' '),q,s.accent)}<circle cx={at.xx} cy={at.yy} r={6} fill={s.accent}/>{txt('关系示意 · 非实测曲线',x,y+bh+10,bw,50,24,s.muted)}</>;
 }else if(['waves','spectrum','phase'].includes(family))body=<>{line(wave(y+bh*.3,bh*.18,0,true),q,s.accent)}{family==='spectrum'?Array.from({length:24},(_,i)=><path key={i} d={`M${x+bw*(i+.5)/24},${y+bh*.95}v${-bh*.35*(.12+.8*Math.exp(-i/5))*q}`} stroke={i%4?s.secondary:s.accent} strokeWidth={5}/>):line(wave(y+bh*.75,bh*.15,family==='phase'?q*Math.PI:0),q,s.secondary)}{txt('机制示意 · 非输入音频实测',x,y+bh+10,bw,50,24,s.muted)}</>;
 else if(['epicycle','projection'].includes(family)){
  const r=Math.min(bw,bh)*.31,a=t*.9,xx=x+bw*.32,yy=cy,ex=xx+Math.cos(a)*r,ey=yy+Math.sin(a)*r;
  body=<><circle cx={xx} cy={yy} r={r} stroke={s.secondary} fill="none" strokeWidth={sw}/>{line(`M${xx},${yy}L${ex},${ey}`,1,s.accent)}<circle cx={ex} cy={ey} r={6} fill={s.accent}/>{family==='projection'?<>{line(`M${ex},${ey}H${x+bw*.85}`,1,s.secondary,.5)}{line(`M${x+bw*.85},${y}v${bh}`,1,s.secondary)}<circle cx={x+bw*.85} cy={ey} r={7} fill={s.accent}/></>:<><circle cx={ex} cy={ey} r={r*.35} stroke={s.accent} fill="none"/>{line(Array.from({length:160},(_,i)=>{const tt=t-i*.025;return `${i?'L':'M'}${xx+Math.cos(tt*.9)*r+Math.cos(tt*2.1)*r*.35},${yy+Math.sin(tt*.9)*r+Math.sin(tt*2.1)*r*.35}`;}).join(' '),1,s.accent)}</>}</>;
 }else if(family==='texture')body=<>{Array.from({length:portrait?320:576},(_,i)=>{const cols=portrait?20:36,rows=16,xx=i%cols,yy=Math.floor(i/cols),value=(Math.sin(xx*.4+t)*Math.cos(yy*.5-t*.6)+1)/2;return <rect key={i} x={x+xx*bw/cols} y={y+yy*bh/rows} width={bw/cols-2} height={bh/rows-2} fill={s.accent} opacity={value*.75*q}/>;})}{txt('结构示意 · 非素材实测',x,y+bh+10,bw,50,24,s.muted)}</>;
 else if(family==='decompose')body=<>{line(`M${cx},${y}V${cy}`,p(.1),s.accent)}{txt(v.hero,x+bw*.3,y-50,bw*.4,100,58)}{objects.map((_,i)=>{const xx=x+bw*(i+.5)/n,w=bw/n*.9;return <g key={i}>{line(`M${cx},${cy}H${xx}V${y+bh*.65}`,p(objects[i].at))}{card(i,xx-w/2,y+bh*.65,w,bh*.3)}</g>;})}</>;
 else if(family==='binary'){
  const bits=Array.from(scene.text).slice(0,18).map(c=>c.codePointAt(0)!.toString(2).padStart(16,'0')).join('');
  body=<>{Array.from({length:6},(_,i)=><g key={i} opacity={p(.1+i*.15)}>{txt(bits.slice(i*32,i*32+32),x,y+i*bh/6,bw,bh/6,portrait?24:36,s.secondary)}</g>)}{line(`M${x},${y+bh*q}h${bw}`,1,s.accent)}{txt('原文字符编码示意',x,y+bh+10,bw,50,24,s.muted)}</>;
 }else if(family==='beam'){
  const d=`M${x},${cy}Q${cx},${y-bh*.4} ${x+bw},${cy}`,bx=x+bw*q,by=(1-q)*(1-q)*cy+2*(1-q)*q*(y-bh*.4)+q*q*cy;
  body=<>{line(d,1,s.secondary,.15)}{line(d,q,s.accent)}{Array.from({length:9},(_,i)=><circle key={i} cx={bx-i*8} cy={by+i*2} r={Math.max(1,7-i*.6)} fill={s.accent} opacity={.8-i*.08}/>)}{objects.map((o,i)=>txt(o.text,x+bw*i/n,cy+bh*.15,bw/n,bh*.5,40))}</>;
 }else if(['field','noise'].includes(family))body=<>{objects.map((o,i)=><g key={i} opacity={family==='noise'?q:p(o.at)}>{txt(o.text,x,y+i*bh/n,bw,bh/n,48)}</g>)}{Array.from({length:96},(_,i)=>{const xx=x+rnd(i)*bw,yy=y+rnd(i+100)*bh,a=i*Math.PI*.618;return <circle key={i} cx={family==='field'?xx+(cx+Math.cos(a)*bw*.25-xx)*q:xx} cy={family==='field'?yy+(cy+Math.sin(a)*bh*.4-yy)*q:yy} r={family==='noise'?10+18*rnd(i+4):1+3*rnd(i+4)} fill={family==='noise'?s.panel:s.accent} opacity={family==='noise'?.95*(1-q):.3}/>;})}</>;
 else body=<>{objects.map((o,i)=>txt(o.text,x,y+i*bh/n,bw,bh/n,46))}</>;
 return <AbsoluteFill style={{overflow:'hidden'}}><svg viewBox={`0 0 ${W} ${H}`} width={width} height={height}>
  <defs><radialGradient id="style-glow"><stop stopColor={gold?'#241b0f':s.panel}/><stop offset="1" stopColor={s.background}/></radialGradient></defs>
  {(gold||stars)&&<rect width={W} height={H} fill="url(#style-glow)" opacity={.6}/>}
  {(gold||stars)&&Array.from({length:stars?64:42},(_,i)=><circle key={i} cx={rnd(i)*W} cy={(rnd(i+70)*H+t*(gold?1:3))%H} r={i%7===0?1.8:1} fill={s.secondary} opacity={.15+Math.sin(t+i)*.04}/>)}
  {paper&&<g opacity={.08}>{Array.from({length:28},(_,i)=><path key={i} d={`M0,${i*H/28}h${W}`} stroke={s.secondary}/>)}</g>}
  {s.id==='harmonic'&&<path d={`M50,80V50h30M${W-80},50h30v30M50,${H-80}v30h30M${W-80},${H-50}h30v-30`} fill="none" stroke={s.secondary} opacity={.5}/>}
  {txt(title,x,H*.045,bw,H*.05,24,s.muted,'left')}
  <g opacity={out}>{!customTitle&&titleText()}{body}</g>
  {!scene.captions?.length&&txt(scene.text,x,H*.88,bw,H*.085,portrait?32:36)}
 </svg></AbsoluteFill>;
};
