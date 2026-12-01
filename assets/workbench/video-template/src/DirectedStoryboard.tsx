import React from 'react';
import {AbsoluteFill,useCurrentFrame,useVideoConfig} from 'remotion';
import {type VisualPlan} from '../../visual-director.mjs';
import {type VisualStyle} from '../../visual-style.mjs';
import {textWidth} from './typography';
import {SemanticMotif} from './SemanticMotif';
type Point={x:number;y:number};
type Shot={text:string;duration:number;captions?:unknown[]};
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
const ease=(v:number)=>1-Math.pow(1-clamp(v),3);
const random=(i:number)=>{const n=Math.sin(i*59.31+23)*49731;return n-Math.floor(n);};
export const DirectedStoryboard:React.FC<{scene:Shot;visual:VisualPlan;style:VisualStyle;title:string}>=({scene,visual:v,style:s,title})=>{
 const frame=useCurrentFrame(),{fps,width,height}=useVideoConfig(),t=frame/fps,portrait=height>width,W=portrait?1080:width===height?1080:1920,H=portrait?1920:1080,scale=width/W;
 const mx=W*.085,bodyTop=H*.34,bodyBottom=H*.79,bw=W-2*mx,bh=bodyBottom-bodyTop;
 const objects=v.objects?.length?v.objects:[{text:v.hero,start:0,end:v.hero.length,at:.1}],n=objects.length;
 const p=(start=0,length=.6)=>ease((t-start)/length),out=1-ease((t-(scene.duration-.18))/.18),paper=['paper','collage'].includes(s.material),ink=s.material==='ink',type=s.material==='type';
 const active=Math.max(0,objects.reduce((index,obj,i)=>t>=obj.at?i:index,0));
 const stroke=ink?3:s.material==='stars'?1.6:3;
 const label=(value:string,x:number,y:number,w:number,h:number,max=48,color=s.foreground,align:'left'|'center'='center',opacity=1)=>{
  let size=Math.min(max,w/Math.max(1,textWidth(value,1)));
  if(size<max*.65){const lines=Math.max(1,Math.ceil(textWidth(value,max)/(w-16)));size=Math.min(max,h/(lines*1.42));}
  size=Math.max(22,Math.min(max,size));
  return <foreignObject x={x} y={y} width={w} height={h} opacity={opacity}><div style={{height:'100%',display:'flex',alignItems:'center',justifyContent:align==='left'?'flex-start':'center',fontFamily:s.font,fontWeight:s.weight,fontSize:size,lineHeight:1.42,color,textAlign:align,overflowWrap:'anywhere',overflow:'hidden'}}>{value}</div></foreignObject>;
 };
 const line=(a:Point,b:Point,progress=1,color=s.secondary,curved=false,key?:string)=>{
  const d=curved?`M${a.x},${a.y} Q${(a.x+b.x)/2},${Math.min(a.y,b.y)-bh*.2} ${b.x},${b.y}`:`M${a.x},${a.y} L${b.x},${b.y}`;
  const q=clamp(progress),x=a.x+(b.x-a.x)*q,y=curved?(1-q)*(1-q)*a.y+2*(1-q)*q*(Math.min(a.y,b.y)-bh*.2)+q*q*b.y:a.y+(b.y-a.y)*q;
  return <g key={key}><path d={d} fill="none" stroke={color} strokeWidth={stroke} strokeOpacity={.6} pathLength={1} strokeDasharray={1} strokeDashoffset={1-q}/>{q>0&&q<1&&<circle cx={x} cy={y} r={5} fill={s.accent}/>}</g>;
 };
 const node=(i:number,center:Point,w:number,h:number,shape:'card'|'circle'|'word'|'diamond'='card')=>{
  const obj=objects[i],q=p(obj.at),x=center.x-w/2,y=center.y-h/2,turn=paper?(i%2?1.1:-1.2)*(1-q*.5):0,dy=(1-q)*(paper?55:28),isActive=i===active;
  return <g key={'node-'+i} opacity={q} transform={`translate(0 ${dy}) rotate(${turn} ${center.x} ${center.y})`}>
   {shape==='circle'?<ellipse cx={center.x} cy={center.y} rx={w/2} ry={h/2} fill={s.panel} stroke={isActive?s.accent:s.secondary} strokeWidth={stroke}/>:shape==='diamond'?<path d={`M${center.x},${y} L${x+w},${center.y} L${center.x},${y+h} L${x},${center.y} Z`} fill={s.panel} stroke={s.secondary} strokeWidth={stroke}/>:shape==='word'||type?<path d={`M${x},${y+h}h${w*q}`} stroke={isActive?s.accent:s.secondary} strokeWidth={isActive?4:1.5}/>:<>
    {paper&&<rect x={x+9} y={y+12} width={w} height={h} fill={s.foreground} opacity={.1}/>}
    <rect x={x} y={y} width={w} height={h} rx={paper?2:ink?0:9} fill={s.panel} stroke={s.secondary} strokeOpacity={.4} strokeWidth={stroke}/>
    {paper&&<path d={`M${x+22},${y+13}l${w*.25},-7v22l${-w*.25},7z`} fill={s.secondary} opacity={.12}/>}
   </>}
   {obj.motif&&obj.motif!=='none'&&shape!=='word'&&<SemanticMotif kind={obj.motif} x={x+w-45} y={y+5} size={34} color={s.accent} secondary={s.secondary} time={t}/>}
   {label(obj.text,x+18,y+18,w-36,h-36,shape==='word'?66:48)}
   {isActive&&shape!=='word'&&<path d={`M${x+20},${y+h-8}h${(w-40)*(.25+.75*p(obj.at+.15))}`} stroke={s.accent} strokeWidth={3}/>}
  </g>;
 };
 const flowPoints=()=>{
  if(portrait||v.layout==='vertical')return objects.map((_,i)=>({x:W*.5,y:bodyTop+bh*(i+.5)/n}));
  const cols=n>4?3:n,rows=Math.ceil(n/cols);return objects.map((_,i)=>({x:mx+bw*(i%cols+.5)/cols,y:bodyTop+bh*(Math.floor(i/cols)+.5)/rows+(v.layout==='steps'?(i%2?1:-1)*bh*.17:0)}));
 };
 let diagram:React.ReactNode;
 if(v.kind==='opening'){
  const keywords=v.labels.filter(word=>word!==v.hero).slice(0,3);
  diagram=v.layout==='title-split'&&!portrait?<>{label(v.hero,mx,H*.27,bw*.39,H*.38,125)}<path d={`M${W*.48},${H*.26}v${H*.48*p(.15)}`} stroke={s.accent} strokeWidth={3}/>{label(scene.text,W*.54,H*.28,W*.37,H*.37,60,s.foreground,'left',p(.2))}</>:<>{label(v.hero,mx,H*.22,bw,H*.23,portrait?110:140)}{label(scene.text,mx,H*.48,bw,H*.18,portrait?48:58,s.foreground,'center',p(.2))}<path d={`M${W*.3},${H*.72}h${W*.4*p(.3)}`} stroke={s.accent} strokeWidth={type?8:3}/>{keywords.map((word,i)=>label(word,mx+bw*i/Math.max(1,keywords.length),H*.78,bw/Math.max(1,keywords.length),H*.06,32,s.muted,'center',p(.3+i*.16)))}</>;
 }else if(v.kind==='transformation'&&/水蒸气|液态水|凝结/.test(scene.text)){
  const up=/变成水蒸气|蒸发|汽化/.test(scene.text),progress=p(.25,Math.max(.8,scene.duration*.65)),base=bodyTop+bh*.82;
  diagram=<>{[0,1,2].map(i=><path key={i} d={`M${mx},${base+i*19}Q${W*.3},${base+i*19+Math.sin(t+i)*18} ${W*.5},${base+i*19}T${W-mx},${base+i*19}`} fill="none" stroke={i?s.secondary:s.accent} strokeWidth={stroke} opacity={.65}/>)}{Array.from({length:25},(_,i)=>{const life=(t*.13+random(i))%1,travel=(up?life:1-life)*progress,x=mx+bw*(.15+random(i+50)*.7)+Math.sin(t+i)*10,y=base-bh*.68*travel;return <g key={i} opacity={(1-life)*.65*progress}><circle cx={x} cy={y} r={3+random(i+30)*4} fill={up?s.secondary:s.accent}/>{up&&<path d={`M${x},${y+15}q-12,-12 0,-25`} fill="none" stroke={s.secondary} strokeWidth={1.5}/>}</g>;})}<SemanticMotif kind={up?'sun':'cloud'} x={mx+25} y={bodyTop+10} size={portrait?140:160} color={s.accent} secondary={s.secondary} time={t}/><SemanticMotif kind={up?'vapor':'drop'} x={W*.7} y={bodyTop+bh*.22} size={portrait?180:220} color={s.accent} secondary={s.secondary} time={t}/>{objects.map((o,i)=>label(o.text,mx+(portrait?0:bw*i/n),bodyBottom+(portrait?i*58:20),portrait?bw:bw/n,portrait?58:80,portrait?34:40,s.foreground,'center',p(o.at)))}</>;
 }else if(v.layout==='morph'){
  const index=Math.min(n-1,Math.floor(clamp(t/Math.max(1,scene.duration-.5))*n)),next=Math.min(n-1,index+1),q=clamp(t/Math.max(1,scene.duration-.5)*n-index);
  diagram=<><rect x={mx+bw*.1*q} y={bodyTop+bh*.15*q} width={bw*(1-.2*q)} height={bh*(1-.3*q)} rx={100*q} fill={s.panel} stroke={s.secondary} strokeWidth={stroke}/>{label(objects[index].text,mx+45,bodyTop+35,bw-90,bh-70,72,s.foreground,'center',1-q*.5)}{next!==index&&label(objects[next].text,mx+45,bodyBottom-85,bw-90,85,36,s.accent,'center',q)}</>;
 }else if(v.layout==='split'||v.layout==='balance'||v.layout==='before-after'){
  const points=objects.map((_,i)=>portrait?{x:W/2,y:bodyTop+bh*(i+.5)/n}:{x:mx+bw*(i+.5)/n,y:bodyTop+bh*.5+(v.layout==='balance'?(i%2?1:-1)*bh*.15:0)});
  diagram=<>{!portrait&&<path d={`M${W*.5},${bodyTop-20}v${bh+40}`} stroke={s.secondary} strokeOpacity={.3} strokeWidth={2}/>} {points.map((a,i)=>node(i,a,portrait?bw*.88:Math.min(bw/n-35,680),portrait?Math.min(bh/n-20,240):bh*.72))}{v.kind==='transformation'&&points.length>1&&line(points[0],points[points.length-1],p(objects[objects.length-1].at),s.accent,true)}</>;
 }else if(['flow','vertical','steps','type-reveal'].includes(v.layout||'')){
  const points=flowPoints(),cols=portrait||v.layout==='vertical'?1:n>4?3:n,w=portrait?bw*.85:Math.min(520,bw/cols-35),h=portrait?Math.min(190,bh/n-22):n>4?150:220;
  diagram=<>{points.slice(1).map((b,i)=>line(points[i],b,p(objects[i+1].at+.05),s.secondary,false,'flow-'+i))}{points.map((a,i)=>v.layout==='type-reveal'?<g key={i} style={{clipPath:`inset(0 ${(1-p(objects[i].at,.9))*100}% 0 0)`}}>{node(i,a,w,h,'word')}</g>:node(i,a,w,h))}</>;
 }else if(['cycle','return-loop'].includes(v.layout||'')){
  const points=objects.map((_,i)=>{const a=-Math.PI/2+i*2*Math.PI/n;return {x:W/2+Math.cos(a)*bw*.33,y:bodyTop+bh*.5+Math.sin(a)*bh*.34};});
  diagram=<><ellipse cx={W/2} cy={bodyTop+bh*.5} rx={bw*.33} ry={bh*.34} fill="none" stroke={s.secondary} strokeOpacity={.3} strokeWidth={stroke} pathLength={1} strokeDasharray={1} strokeDashoffset={1-p(.25,Math.max(.6,scene.duration*.6))}/>{points.map((a,i)=>node(i,a,Math.min(portrait?330:380,bw*.32),portrait?145:130))}<circle cx={W/2+Math.cos(t)*bw*.33} cy={bodyTop+bh*.5+Math.sin(t)*bh*.34} r={7} fill={s.accent}/></>;
 }else if(['branch','decision'].includes(v.layout||'')){
  const first=portrait?{x:W/2,y:bodyTop+bh*.13}:{x:mx+bw*.16,y:bodyTop+bh*.5};
  const points=objects.map((_,i)=>i===0?first:portrait?{x:mx+bw*(i-.5)/Math.max(1,n-1),y:bodyTop+bh*.72}:{x:mx+bw*.77,y:bodyTop+bh*(i-.5)/Math.max(1,n-1)});
  diagram=<>{points.slice(1).map((b,i)=>line(first,b,p(objects[i+1].at),i===active-1?s.accent:s.secondary,true,'branch-'+i))}{points.map((a,i)=>node(i,a,portrait?Math.min(380,bw/Math.max(1,n-1)-20):i?bw*.4:bw*.31,portrait?180:Math.min(180,bh/Math.max(1,n-1)-15),!i&&v.layout==='decision'?'diamond':'card'))}</>;
 }else if(['radial','network'].includes(v.layout||'')){
  const points=objects.map((_,i)=>{const a=(i-1)*Math.PI*2/Math.max(1,n-1)-Math.PI/2;return v.layout==='network'?{x:mx+bw*(i%3+.5)/3,y:bodyTop+bh*(Math.floor(i/3)+.5)/Math.ceil(n/3)}:i===0?{x:W/2,y:bodyTop+bh*.5}:{x:W/2+Math.cos(a)*bw*.34,y:bodyTop+bh*.5+Math.sin(a)*bh*.39};});
  diagram=<>{points.slice(1).map((a,i)=>line(points[v.layout==='network'?i:0],a,p(objects[i+1].at),s.secondary,false,'radial-'+i))}{points.map((a,i)=>node(i,a,portrait?260:320,portrait?140:125,i===0?'circle':'word'))}</>;
 }else if(v.layout==='sieve'){
  const q=p(.35,Math.max(.6,scene.duration*.65));
  diagram=<><path d={`M${mx},${bodyTop+bh*.5}h${bw}`} stroke={s.secondary} strokeWidth={12} strokeDasharray="8 35"/>{objects.map((o,i)=>label(o.text,mx+bw*i/n,bodyTop+bh*(o.role==='exclude'?.1:.65*q),bw/n,120,36,i===active?s.accent:s.foreground,'center',p(o.at)))}</>;
 }else if(v.layout==='funnel'){
  const q=p(.5,Math.max(.6,scene.duration*.6));
  diagram=<><path d={`M${W*.34},${bodyTop}h${W*.32}l${-W*.11},${bh*.55}v${bh*.18}h${-W*.1}v${-bh*.18}z`} fill={s.panel} stroke={s.secondary} strokeWidth={stroke}/>{objects.map((o,i)=>{const exclude=o.role==='exclude',startX=mx+bw*(i+.5)/n,enter=Math.min(1,q*2),exit=Math.max(0,(q-.5)*2),x=startX+(W*.5-startX)*enter+(exclude?-bw*.35:0)*exit,y=bodyTop+bh*.14+bh*.3*enter+bh*(exclude?0:.43)*exit,w=portrait?bw*.44:430,labelX=portrait?mx+bw*(i%2)*.53:exclude?mx:W*.64,labelY=bodyTop+bh*(exclude?.4:.79);return <g key={i} opacity={p(o.at)}><SemanticMotif kind={o.motif==='none'?'document':o.motif} x={x-28} y={y-55} size={56} color={exclude?s.secondary:s.accent} secondary={s.secondary} time={t}/>{label(o.text,labelX,labelY,w,110,34,s.foreground)}</g>;})}</>;
 }else if(['scan','pullout'].includes(v.layout||'')){
  const pageX=mx,pageY=bodyTop,pageW=bw*(portrait?.92:.62),pageH=bh;
  diagram=<><rect x={pageX} y={pageY} width={pageW} height={pageH} fill={s.panel} stroke={s.secondary} strokeOpacity={.35}/>{objects.map((o,i)=>label(o.text,pageX+35,pageY+pageH*i/n+12,pageW-70,pageH/n-20,38,s.foreground,'left',p(o.at)))}<rect x={pageX+15} y={pageY+12+(pageH-90)*p(.25,Math.max(.6,scene.duration*.72))} width={pageW-30} height={70} fill={s.accent} fillOpacity={.1} stroke={s.accent} strokeWidth={2}/>{v.layout==='pullout'?<g transform={`translate(${(portrait?0:W*.24)*p(.4)} ${portrait?bh*.32*p(.4):0})`}>{node(active,{x:W*.59,y:bodyTop+bh*.52},portrait?bw*.8:bw*.38,180)}</g>:!portrait&&<g transform={`translate(${W*.78} ${bodyTop+bh*.5+Math.sin(t)*25})`}><circle r={75} fill="none" stroke={s.accent} strokeWidth={4}/><path d="M53,53l75,75" stroke={s.accent} strokeWidth={8}/></g>}</>;
 }else if(['stack','archive','gather'].includes(v.layout||'')){
  const q=p(.4,Math.max(.7,scene.duration*.65));
  if(v.layout==='stack')diagram=<>{objects.map((_,i)=>node(i,{x:W/2+(i-(n-1)/2)*W*.04,y:bodyTop+bh*(i+.5)/n},bw*.72,Math.min(200,bh/n-12)))}</>;
  else
  diagram=<>{objects.map((_,i)=>{const x=mx+bw*(i+.5)/n,y=bodyTop+bh*(i%2?.65:.3),endX=W/2+(i-(n-1)/2)*30,endY=bodyTop+bh*.53+i*18;return node(i,{x:x+(endX-x)*q*.65,y:y+(endY-y)*q*.65},portrait?360:Math.min(520,bw/n+120),portrait?200:210);})}{v.layout==='archive'&&<path d={`M${W*.25},${bodyBottom-30}v-110h${W*.2}l35,-25h${W*.3}v135z`} fill={s.panel} stroke={s.accent} strokeWidth={stroke} opacity={p(.6)}/>}</>;
 }else if(['boundary','nested'].includes(v.layout||'')){
  diagram=<><rect x={mx} y={bodyTop} width={bw} height={bh} rx={ink?0:30} fill={s.panel} stroke={s.secondary} strokeWidth={stroke} strokeDasharray="10 12"/>{v.layout==='nested'&&<rect x={mx+bw*.1} y={bodyTop+bh*.1} width={bw*.8*p(.2)} height={bh*.8} fill="none" stroke={s.accent} strokeOpacity={.3}/>} {objects.map((_,i)=>node(i,{x:W/2,y:bodyTop+bh*(i+.5)/n},bw*.72,Math.min(150,bh/n-10),'word'))}</>;
 }else if(['number','number-strip'].includes(v.layout||''))diagram=<>{objects.map((o,i)=>label(o.text,mx+bw*i/n,bodyTop,bw/n,bh,portrait?100:150,i===active?s.accent:s.foreground,'center',p(o.at)))}{label(scene.text,mx,bodyBottom+25,bw,H*.08,32,s.muted)}</>;
 else if(v.kind==='eye'){
  const q=p(.25,Math.max(.6,scene.duration*.65)),close=/闭眼|闭合|闭上|合上/.test(scene.text),reopen=close&&/再.*睁|随后.*睁/.test(scene.text),opensAt=objects.find(o=>/再.*睁|随后.*睁/.test(o.text))?.at||scene.duration*.5,gap=reopen?clamp(1-p(objects[0].at,Math.max(.35,opensAt-objects[0].at))+p(opensAt,Math.max(.5,scene.duration-opensAt-.3))):close?1-q:q;
  diagram=<><path d={`M${W*.18},${H*.53}Q${W*.5},${H*(.53-.16*gap)} ${W*.82},${H*.53}Q${W*.5},${H*(.53+.16*gap)} ${W*.18},${H*.53}`} fill={s.panel} stroke={s.secondary} strokeWidth={5}/><ellipse cx={W*.5} cy={H*.53} rx={W*.07} ry={H*.095*gap} fill={s.accent} opacity={.7}/>{label('动作示意',mx,bodyBottom,bw,60,30,s.muted)}</>;
 }else if(v.kind==='pose'){
  const q=p(.2,Math.max(.7,scene.duration*.68)),cx=W*.48,cy=H*.54;
  diagram=<g transform={`translate(${cx} ${cy}) rotate(${-q*22})`}><circle cx={-W*.22} cy={0} r={W*.035} fill="none" stroke={s.foreground} strokeWidth={6}/><path d={`M${-W*.17},0H${W*.02}L${W*.16},${H*.13*q}L${W*.28},${H*.02}M${-W*.11},0L${W*.02},${H*.12}`} fill="none" stroke={s.foreground} strokeWidth={10} strokeLinecap="round"/><circle cx={W*.16} cy={H*.13*q} r={11} fill={s.accent}/></g>;
 }else{
  // Layered explanations retain whole source clauses; individual rows enter at their spoken cue.
  diagram=<>{objects.map((_,i)=>{const x=W/2+(v.layout==='cascade'?(i-(n-1)/2)*W*.018:0),y=bodyTop+bh*(i+.5)/n;return node(i,{x,y},bw*(v.layout==='spotlight'?.82:.9),Math.min(210,bh/n-14),v.layout==='spotlight'?'word':'card');})}</>;
 }
 const camera=v.camera==='push'?1+clamp(t/scene.duration)*.018:v.camera==='pull'?1.018-clamp(t/scene.duration)*.018:1;
 return <AbsoluteFill style={{overflow:'hidden'}}><svg viewBox={`0 0 ${W} ${H}`} width={width} height={height} style={{fontFamily:s.font}}>
  {s.material==='stars'?Array.from({length:80},(_,i)=><circle key={i} cx={random(i)*W} cy={(random(i+80)*H+t*3)%H} r={.6+random(i+100)} fill={s.secondary} opacity={.16}/>):paper||ink?<g opacity={.08}>{Array.from({length:34},(_,i)=><path key={i} d={`M0,${i*H/34}h${W}`} stroke={s.secondary} strokeWidth={.7}/>)}</g>:s.material==='grid'?<g opacity={.07}>{Array.from({length:14},(_,i)=><path key={i} d={`M${i*W/14},0V${H}`} stroke={s.secondary}/>)}</g>:null}
  {ink?<path d={`M${W*.82},${H*.13}q${-W*.25},${H*.04} ${-W*.12},${H*.2}`} stroke={s.secondary} strokeWidth={80} opacity={.05} fill="none"/>:s.material==='geometry'?<><circle cx={W*.87} cy={H*.14} r={W*.055} fill={s.accent} opacity={.12}/><rect x={mx*.5} y={H*.14} width={8} height={H*.65} fill={s.secondary} opacity={.3}/></>:null}
  {label(title,mx,H*.055,bw,H*.045,26,s.muted,'left')}
  <g opacity={out} transform={`translate(${W/2} ${H/2}) scale(${camera}) translate(${-W/2} ${-H/2})`}>
   {v.kind!=='opening'&&label(v.hero,mx,H*.14,bw,H*.14,portrait?86:96,s.foreground)}{diagram}
  </g>
  {!scene.captions?.length&&label(scene.text,mx,H*.88,bw,H*.09,32,s.foreground)}
 </svg></AbsoluteFill>;
};
