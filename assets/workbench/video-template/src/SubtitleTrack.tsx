import React from 'react';
import {useCurrentFrame,useVideoConfig} from 'remotion';
import {textWidth} from './typography';
import {type VisualStyle} from '../../visual-style.mjs';
export type CaptionCue={text:string;start:number;end:number};

export const SubtitleTrack:React.FC<{cues:CaptionCue[];editorial?:boolean;theme?:VisualStyle}>=({cues,editorial=false,theme})=>{
 const frame=useCurrentFrame(),{fps,width,height}=useVideoConfig();
 const cue=cues.find(c=>frame>=Math.round(c.start*fps) && frame<Math.round(c.end*fps));
 if(!cue)return null;
 const size=(theme?1:editorial?.7:1)*Math.min(theme?Math.min(width,height)*.038:width*.025,height*.05,width*.84/Math.max(1,textWidth(cue.text,1)*1.12));
 return <div style={{position:'absolute',left:'6%',width:'88%',bottom:height*.055,display:'flex',justifyContent:'center',pointerEvents:'none'}}>
  <div style={{maxWidth:'100%',padding:`${size*.23}px ${size*.55}px`,fontFamily:theme?.font||(editorial?'SimSun, serif':'"Microsoft YaHei", "Noto Sans SC", sans-serif'),fontSize:size,lineHeight:1.4,fontWeight:theme?.weight||(editorial?400:650),whiteSpace:'pre',color:theme?.foreground||(editorial?'#e7e6df':'#211c17'),background:theme?'transparent':editorial?'transparent':'#f4eee5',borderRadius:8,boxShadow:theme||editorial?'none':'0 5px 22px #0004'}}>{cue.text}</div>
 </div>;
};
