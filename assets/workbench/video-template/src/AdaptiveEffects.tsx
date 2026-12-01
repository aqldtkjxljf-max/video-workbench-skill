import {InformationEffects} from './InformationEffects';
import React from 'react';
import {AbsoluteFill,Easing,interpolate,spring,useCurrentFrame,useVideoConfig} from 'remotion';
import {resolveEffect,type AdaptiveEffect} from '../../effect-catalog.mjs';
import {fitText,textWidth} from './typography';
import {ExtendedEffects} from './ExtendedEffects';
import {EXTRA_EFFECTS} from '../../effect-catalog.mjs';

const FONT='"Microsoft YaHei", "Noto Sans SC", Arial, sans-serif';
function wrap(text:string,width:number,size:number,maxLines=3):{lines:string[];size:number}{
  const lines:string[]=[];let line='';
  for(const char of Array.from(text.replace(/\n/g,''))){
    if(line && textWidth(line+char,size)>width){lines.push(line);line=char;}else line+=char;
  }if(line)lines.push(line);
  return lines.length>maxLines ? wrap(text,width,size*.88,maxLines) : {lines,size};
}
const smooth=(frame:number,start:number,length=14)=>interpolate(frame,[start,start+Math.max(1,length)],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp',easing:Easing.out(Easing.cubic)});
const boxText=(text:string,w:number,h:number,size:number,color:string,extra:React.CSSProperties={})=>{
  const content=wrap(text,w-24,size,Math.max(1,Math.floor(h/(size*1.25))));
  return <div style={{width:w,height:h,fontFamily:FONT,fontWeight:800,fontSize:content.size,lineHeight:1.25,display:'flex',alignItems:'center',justifyContent:'center',textAlign:'center',color,...extra}}><span>{content.lines.map((line,i)=><React.Fragment key={i}>{i>0&&<br/>}{line}</React.Fragment>)}</span></div>;
};
const positioned=(x:number,y:number,w:number,h:number,children:React.ReactNode,extra:React.CSSProperties={})=><div style={{position:'absolute',left:x,top:y,width:w,height:h,...extra}}>{children}</div>;

const Star:React.FC<{x:number;y:number;scale:number;rotate:number;opacity:number}> = ({x,y,scale,rotate,opacity})=><g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`} opacity={opacity}>
  <path d="M0 -30L10 -11L31 -9L17 7L19 30L0 20L-19 30L-17 7L-31 -9L-10 -11Z" fill="#f3cd27" stroke="#b68c12" strokeWidth={3}/>
  <path d="M0 -23L8 -9L23 -7L0 4L-13 20L-12 4L-22 -7L-7 -9Z" fill="#ffe674" opacity={.85}/>
</g>;

export const AdaptiveEffects:React.FC<{scene:{text:string;duration:number;effect:AdaptiveEffect};title?:string;accent:string;textColor:string}> = ({scene,title,accent,textColor})=>{
  const frame=useCurrentFrame(),{fps,width,height}=useVideoConfig();
  const resolved=resolveEffect(scene,title)!;
  if(resolved.kind.startsWith('info_'))return <InformationEffects scene={scene} effect={resolved as Parameters<typeof InformationEffects>[0]['effect']}/>;
  if(EXTRA_EFFECTS[resolved.kind])return <ExtendedEffects scene={scene} effect={resolved as Parameters<typeof ExtendedEffects>[0]['effect']} accent={accent} textColor={textColor}/>;
  const {kind,binding}=resolved;
  const pace=resolved.pace ?? 1, strength=resolved.intensity ?? 1;
  const entry=Math.min(1.5,scene.duration*.38)/pace;
  const virtualFrame=frame*1.5/Math.max(.3,entry);
  const stage=smooth(virtualFrame,0,18);
  const fadeOut=smooth(frame,Math.max(0,scene.duration*fps-8),7);
  const labels=binding.labels.slice(0,6),hero=binding.hero;
  const center={x:960,y:495};
  const heroW=Math.min(850,Math.max(430,textWidth(hero,128)+80));
  const heroSize=fitText(hero,150,heroW-24);
  const caption=wrap(scene.text,1660,35,3);
  const header=positioned(220,72,1480,75,boxText(binding.title,1480,75,34,'#9da6a9'),{opacity:stage*.9});
  const central=(extra:React.CSSProperties={})=>positioned(center.x-heroW/2,center.y-110,heroW,220,boxText(hero,heroW,220,heroSize,textColor),extra);
  const labelBoxes=labels.map((label,index)=>{
    const positions=[[265,270],[1345,270],[265,645],[1345,645],[670,190],[1130,760]];
    const [cx,cy]=positions[index];
    const p=smooth(virtualFrame,5+index*7,15);
    const bounce=spring({frame:Math.max(0,virtualFrame-5-index*7),fps,config:{damping:14,stiffness:135}});
    const active=kind==='focus' && frame>scene.duration*fps*.5 && index===Math.floor((frame-scene.duration*fps*.5)/(fps*.65))%Math.max(1,labels.length);
    return positioned(cx-210,cy-45,420,90,boxText(label,420,90,48,active?accent:textColor),{
      opacity:p*(kind==='glow'?.78:1),transform:`translateY(${(1-p)*35}px) scale(${.75+.25*bounce})`,zIndex:3,
    });
  });
  const ringStart=Math.min(fps*.6,scene.duration*fps*.2);
  const ring=smooth(frame,ringStart,14)*strength;
  const starAngle=(frame-ringStart)*.045*pace;
  const ringRX=Math.min(480,heroW*.55),ringRY=135;
  const stars=[0,1,2].map(index=>{const angle=starAngle+index*Math.PI*2/3;return {index,x:center.x+Math.cos(angle)*ringRX,y:center.y-45+Math.sin(angle)*ringRY,depth:Math.sin(angle),rotate:angle*180/Math.PI};});
  let main:React.ReactNode;
  if(kind==='carousel'){
    const cards=[hero,...labels,...binding.notes].filter((text,index,all)=>all.indexOf(text)===index).slice(0,6);
    const list=cards.length>1 ? cards : [hero];
    main=<>{positioned(250,190,1420,140,boxText(hero,1420,140,100,textColor),{clipPath:`inset(0 ${(1-stage)*100}% 0 0)`})}
      {[0,1,2,3,4,5,6,7].map(index=>{
        const item=list[index%list.length],period=8*440,x=((index*440-frame*3*pace)%period+period)%period-440;
        const depth=index%2===0?1:.82,y=index%2===0?380:465;
        return positioned(x,y,390,260,<>{positioned(28,24,334,44,boxText(item,334,44,31,textColor))}<svg viewBox="0 0 390 260" style={{position:'absolute',inset:0}}>
          <path d="M54 180L135 118L219 167L328 100" fill="none" stroke={accent} strokeWidth={3} opacity={.65}/>
          {[54,135,219,328].map((cx,i)=><circle key={cx} cx={cx} cy={[180,118,167,100][i]} r={7} fill={i===2?accent:'#dce6e2'}/>)}
        </svg>{positioned(24,208,342,36,boxText(binding.title,342,36,18,'#8d9b9b'))}</>,{
          opacity:stage,background:'#111716',border:'1px solid #50605a',borderRadius:14,boxShadow:'0 15px 34px #0009',transform:`scale(${depth}) rotate(${index%2===0?-3:3}deg)`,overflow:'hidden'});
      })}</>;
  }else if(kind==='headline'){
    const rows=wrap(scene.text,1340,92,3);
    main=<>{positioned(290,290,1340,420,<div style={{fontSize:rows.size,fontFamily:FONT,fontWeight:900,lineHeight:1.4,textAlign:'center'}}>{rows.lines.map((line,index)=>{
      const p=smooth(virtualFrame,index*10,17);
      const start=line.indexOf(hero);
      return <div key={index} style={{clipPath:`inset(0 ${(1-p)*100}% 0 0)`,transform:`translateX(${(1-p)*-45}px)`,color:textColor}}>
        {start>=0?<>{line.slice(0,start)}<span style={{color:accent}}>{hero}</span>{line.slice(start+hero.length)}</>:line}</div>;
    })}</div>)}</>;
  }else if(kind==='metric'){
    const number=scene.text.replace(/\n/g,'').match(/\d+(?:\.\d+)?\s*(?:%|％|秒|分钟|小时|天|年|倍|度|米|千米|公里|克|千克|个)?/)?.[0];
    const value=number || hero;
    main=<>{number && number!==hero && positioned(260,220,1400,80,boxText(hero,1400,80,48,textColor))}
      {positioned(260,350,1400,260,<div style={{width:'100%',height:'100%',display:'flex',alignItems:'center',justifyContent:'center',perspective:1000,fontFamily:FONT,fontWeight:900}}>{Array.from(value).map((char,index)=>{
        const p=smooth(virtualFrame,index*4,18);return <span key={index} style={{display:'inline-block',fontSize:fitText(value,205,1280),color:accent,opacity:p,transform:`rotateX(${(1-p)*90}deg) translateY(${(1-p)*40}px)`,transformOrigin:'center center'}}>{char}</span>;
      })}</div>)}
      {positioned(350,655,1220,100,boxText(labels.filter(v=>v!==value).slice(0,3).join(' · ') || binding.notes[0] || '',1220,100,44,textColor),{opacity:smooth(virtualFrame,22,16)})}</>;
  }else if(kind==='callouts'){
    const notes=binding.notes.length?binding.notes:labels;
    const positions=[[430,300,-17],[1460,330,7],[1040,705,0]];
    main=<>{central({opacity:stage})}{notes.slice(0,3).map((note,index)=>{
      const [cx,cy,angle]=positions[index],p=smooth(virtualFrame,index*14+6,18);
      return positioned(cx-340,cy-70,680,140,boxText(note,680,140,47,'#f4cc39',{fontFamily:'KaiTi,SimKai,serif',fontWeight:700}),{
        opacity:p,transform:`rotate(${angle}deg) translateY(${(1-p)*30}px)`,clipPath:`inset(0 ${(1-p)*100}% 0 0)`,filter:`drop-shadow(0 0 ${7*strength}px #af3a16)`});
    })}</>;
  }else{
    const glow=kind==='glow'?smooth(frame,Math.min(18,scene.duration*fps*.2),22)*strength:0;
    main=<>
      {kind==='orbit' && <svg viewBox="0 0 1920 1080" style={{position:'absolute',inset:0,opacity:ring}}>
        <ellipse cx={center.x} cy={center.y-45} rx={ringRX} ry={ringRY} fill="none" stroke="#89928f" strokeWidth={2}/>
        {stars.filter(s=>s.depth<0).map(star=><Star key={star.index} {...star} scale={.75+star.depth*.15} opacity={.7}/>)}</svg>}
      {central({opacity:stage,transform:`scale(${(kind==='focus'?1+.025*Math.min(1,frame/(scene.duration*fps)):1)})`,filter:glow?`drop-shadow(0 0 ${28*glow}px #a7dfff) drop-shadow(0 0 ${10*glow}px #c4eaff)`:undefined})}
      {labelBoxes.map((item,index)=><React.Fragment key={index}>{item}</React.Fragment>)}
      {kind==='orbit' && <svg viewBox="0 0 1920 1080" style={{position:'absolute',inset:0,opacity:ring,zIndex:4}}>{stars.filter(s=>s.depth>=0).map(star=><Star key={star.index} {...star} scale={.9+star.depth*.25} opacity={1}/>)}</svg>}
    </>;
  }
  return <AbsoluteFill style={{opacity:1-fadeOut,transform:`scale(${Math.min(width/1920,height/1080)})`,transformOrigin:'top left',width:1920,height:1080}}>
    {header}{main}
    {kind!=='headline' && positioned(120,920,1680,150,<div style={{fontFamily:FONT,fontSize:caption.size,fontWeight:600,lineHeight:1.4,color:textColor,textAlign:'center'}}>{caption.lines.map((line,index)=><React.Fragment key={index}>{index>0&&<br/>}{line}</React.Fragment>)}</div>,{zIndex:6,opacity:smooth(frame,6,10)})}
  </AbsoluteFill>;
};
