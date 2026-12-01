import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

// Normalized scene geometry and independently timed layers follow the supplied
// Yingke SceneLayer design. Media slots and this renderer use our Content format.
export type Layer = {
  id?: string; kind:'text'|'rect'|'ellipse'|'image'|'video';
  x:number; y:number; w:number; h:number; text?:string; bind?:'title'|'custom';
  src?:string; muted?:boolean; volume?:number; color?:string; behind?:boolean; outline?:boolean;
  opacity?:number; fontSize?:number; radius?:number; fit?:'cover'|'contain';
  enter?:'none'|'fade'|'slide-up'|'slide-left'|'zoom'|'blur'|'spring';
  delay?:number; enterDuration?:number;
};

const LayerView: React.FC<{layer:Layer; text:string; muteMedia?:boolean}> = ({layer,text,muteMedia})=>{
  const frame=useCurrentFrame();
  const {fps,width,height}=useVideoConfig();
  const unit=Math.min(width,height)/720;
  const progress=interpolate(frame,[0,Math.max(1,(layer.enterDuration ?? .5)*fps)],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
  const bounce=spring({frame,fps,config:{damping:14,stiffness:160}});
  const enter=layer.enter || 'none';
  const scale=enter==='spring' ? .75+.25*bounce : enter==='zoom' ? .7+.3*progress : 1;
  const moveX=enter==='slide-left' ? (1-progress)*80*unit : 0;
  const moveY=enter==='slide-up' ? (1-progress)*60*unit : 0;
  const longest=Math.max(1,...text.split('\n').map(line=>Array.from(line).length));
  const fontSize=Math.min((layer.fontSize ?? 64)*unit,layer.w*width/longest,layer.h*height/(text.split('\n').length*1.2));
  const style:React.CSSProperties={
    position:'absolute',left:layer.x*width,top:layer.y*height,width:layer.w*width,height:layer.h*height,
    transform:`translate(${moveX}px,${moveY}px) scale(${scale})`,
    opacity:(layer.opacity ?? 1)*(enter==='none' ? 1 : progress),
    filter:enter==='blur' ? `blur(${(1-progress)*16*unit}px)` : undefined,
    borderRadius:layer.kind==='ellipse' ? '50%' : (layer.radius ?? 16)*unit,
    overflow:'hidden',boxSizing:'border-box',
  };
  if(layer.kind==='image' && layer.src) return <Img src={staticFile(layer.src)} style={{...style,objectFit:layer.fit || 'cover'}}/>;
  if(layer.kind==='video' && layer.src) return <div style={style}><OffthreadVideo src={staticFile(layer.src)} muted={muteMedia || layer.muted !== false} volume={layer.volume ?? 1} style={{width:'100%',height:'100%',objectFit:layer.fit || 'cover'}}/></div>;
  if(layer.kind==='text') return <div style={{...style,color:layer.color || '#ffffff',fontSize,fontWeight:800,
    fontFamily:'"Microsoft YaHei",sans-serif',whiteSpace:'pre-wrap',overflowWrap:'anywhere',
    display:'flex',alignItems:'center',justifyContent:'center',textAlign:'center',lineHeight:1.2}}>{text}</div>;
  return <div style={{...style,background:layer.outline ? 'transparent' : layer.color || '#d8ff3e',
    border:layer.outline ? `3px solid ${layer.color || '#d8ff3e'}` : undefined}}/>;
};

export const SceneLayers:React.FC<{layers:Layer[]; text:string; duration:number; behind:boolean; muteMedia?:boolean}> = ({layers,text,duration,behind,muteMedia})=>{
  const {fps}=useVideoConfig();
  return <AbsoluteFill>{layers.filter(layer=>Boolean(layer.behind)===behind).map((layer,index)=>{
    const from=Math.round((layer.delay || 0)*fps);
    return <Sequence key={layer.id || index} from={from} durationInFrames={Math.max(1,Math.round(duration*fps)-from)} layout="none">
      <LayerView layer={layer} muteMedia={muteMedia} text={layer.bind==='title' ? text : layer.text || ''}/>
    </Sequence>;
  })}</AbsoluteFill>;
};

export const TransitionPaper:React.FC<{progress:number}> = ({progress})=>{
  const {width}=useVideoConfig();
  return <AbsoluteFill style={{pointerEvents:'none',left:progress*width-width*.12,width:width*.18,
    background:'#f3e7c7',boxShadow:'-12px 0 20px #0004',opacity:Math.sin(progress*Math.PI),
    clipPath:'polygon(8% 0,100% 0,95% 12%,100% 27%,96% 43%,100% 66%,95% 81%,100% 100%,0 100%,5% 78%,0 52%,6% 25%)'}}/>;
};

