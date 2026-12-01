import React from 'react';
import {AbsoluteFill,Audio,Img,OffthreadVideo,interpolate,staticFile,useCurrentFrame} from 'remotion';

export type MeasuredLayer={id:string;text:string;sprite:string;x:number;y:number;w:number;h:number;start:number;end:number;fontSize:number;track:number[][];color?:string;replacement?:string;glyphFrames?:{frame:number;src:string}[]};
export type ReferenceTimeline={name:string;width:number;height:number;fps:number;durationInFrames:number;background:string;audio:string;layers:MeasuredLayer[];
  cards:{id:string;src:string;x:number;y:number;w:number;h:number;track:number[][];replacementSrc?:string}[];
  subtitles:{start:number;end:number;text:string;sprite?:string;originalText?:string}[];
  effects:{orbit:{start:number;end:number;cx:number;cy:number;rx:number;ry:number;speed:number;sprites?:{frame:number;stars:{src:string;x:number;y:number;w:number;h:number}[]}[]};glow:{start:number;color:string;radius:number}};
  clipStart?:number;clipEnd?:number;useAudio?:boolean;useSubtitles?:boolean;useOriginalGlyphs?:boolean};

function sample(track:number[][],frame:number,fallback:number[]) {
  if (!track.length) return fallback;
  const upper=track.findIndex(point=>point[0]>=frame);
  if (upper<0) return track[track.length-1];
  if (upper===0) return track[0];
  const a=track[upper-1], b=track[upper], p=(frame-a[0])/Math.max(1,b[0]-a[0]);
  return a.map((value,index)=>index===0 ? frame : value+(b[index]-value)*p);
}
const ease=(frame:number,start:number,length=10)=>interpolate(frame,[start,start+length],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});

export const ReferenceReplica:React.FC<{timeline:ReferenceTimeline}> = ({timeline:t})=>{
  const local=useCurrentFrame(), frame=local+(t.clipStart || 0);
  const orbit=t.effects.orbit, glow=t.effects.glow;
  const opening=frame<96;
  const caption=t.subtitles.find(c=>frame>=c.start && frame<c.end && c.text);
  return <AbsoluteFill style={{background:'#101010',overflow:'hidden'}}>
    <Img src={staticFile(t.background)} style={{position:'absolute',inset:0,width:1920,height:1080}}/>
    {opening && t.cards.map(card=>{
      const point=sample(card.track,frame,[frame,card.x,1]);
      const position=((point[1]%1080)+1080)%1080;
      const src=card.replacementSrc || card.src;
      return [-1,0,1].map(repeat=>{
        const style:React.CSSProperties={position:'absolute',left:position+repeat*1080,top:card.y,width:card.w,height:card.h};
        return /\.mp4$/i.test(src) ? <div key={card.id+repeat} style={{...style,overflow:'hidden'}}><OffthreadVideo src={staticFile(src)} muted startFrom={t.clipStart || 0} style={{width:'100%',height:'100%',objectFit:'cover'}}/></div> : <Img key={card.id+repeat} src={staticFile(src)} style={style}/>;
      });
    })}
    {t.layers.map(layer=>{
      const sampledGlyph=layer.glyphFrames?.find(glyph=>glyph.frame===frame);
      if ((frame<layer.start && !sampledGlyph) || frame>=layer.end) return null;
      const tracked=layer.track.length>0;
      const point=sample(layer.track,frame,[frame,layer.x,layer.y,ease(frame,layer.start),1]);
      const text=layer.replacement ?? layer.text;
      const original=t.useOriginalGlyphs!==false && text===layer.text;
      if (original && sampledGlyph) return <Img key={layer.id} src={staticFile(sampledGlyph.src)} style={{position:'absolute',left:layer.x,top:layer.y,width:layer.w,height:layer.h}}/>;
      const opacity=point[3];
      if (opacity<.01) return null;
      const scale=point[4];
      const glowAmount=layer.id==='LLM' ? ease(frame,glow.start,12) : 0;
      const style:React.CSSProperties={position:'absolute',left:tracked?point[1]:layer.x,top:tracked?point[2]:layer.y,width:layer.w,height:layer.h,
        transformOrigin:'top left',transform:`scale(${scale})`,opacity,
        filter:glowAmount>0 ? `drop-shadow(0 0 ${glow.radius*glowAmount}px ${glow.color}) drop-shadow(0 0 ${glow.radius*.4*glowAmount}px ${glow.color})` : undefined};
      return original ? <Img key={layer.id} src={staticFile(layer.sprite)} style={style}/> :
        <div key={layer.id} style={{...style,color:layer.color || '#f8f6ef',display:'flex',alignItems:'center',justifyContent:'center',whiteSpace:'nowrap',
          fontFamily:layer.color?'KaiTi,SimKai,serif':'Arial,"Microsoft YaHei",sans-serif',fontSize:Math.min(layer.fontSize,layer.w/Math.max(1,Array.from(text).length)*1.5),fontWeight:900,
          rotate:layer.id==='question'?'-30deg':layer.id==='problem'?'6deg':undefined}}>{text}</div>;
    })}
    {frame>=orbit.start && frame<orbit.end && <svg viewBox="0 0 1920 1080" style={{position:'absolute',inset:0}}>
      <ellipse cx={orbit.cx} cy={orbit.cy} rx={orbit.rx} ry={orbit.ry} fill="none" stroke="#b6ada0" strokeWidth={2.5} opacity={.6}/>
      {!orbit.sprites && [0,1,2].map(index=>{
        const angle=(frame-orbit.start)*orbit.speed+index*Math.PI*2/3;
        const x=orbit.cx+Math.cos(angle)*orbit.rx,y=orbit.cy+Math.sin(angle)*orbit.ry;
        return <g key={index} transform={`translate(${x} ${y}) rotate(${angle*180/Math.PI})`}>
          <path d="M 0 -31 L 9 -11 L 31 -9 L 17 6 L 19 29 L 0 19 L -19 29 L -17 6 L -31 -9 L -9 -11 Z" fill="#f1ca1e" stroke="#c29711" strokeWidth={4}/>
        </g>;
      })}
    </svg>}
    {frame>=orbit.start && frame<orbit.end && orbit.sprites && (orbit.sprites[Math.min(orbit.sprites.length-1,Math.floor(Math.abs((frame-orbit.start)*orbit.speed/.13)))]?.stars || []).map((star,index)=><Img key={index} src={staticFile(star.src)} style={{position:'absolute',left:star.x+(orbit.cx-1080),top:star.y+(orbit.cy-363),width:star.w,height:star.h}}/>)}
    {t.useSubtitles!==false && caption && (caption.sprite && caption.text===caption.originalText ? <Img src={staticFile(caption.sprite)} style={{position:'absolute',left:250,top:998,width:1420,height:72}}/> : <div style={{position:'absolute',left:120,right:120,top:998,height:70,textAlign:'center',fontFamily:'"Microsoft YaHei",sans-serif',fontSize:52,color:'#fff',fontWeight:400,lineHeight:'70px',textShadow:'0 2px 3px #000'}}>{caption.text}</div>)}
    {t.useAudio!==false && <Audio src={staticFile(t.audio)} startFrom={t.clipStart || 0}/>}
  </AbsoluteFill>;
};
