import React from 'react';
import {useCurrentFrame,useVideoConfig,interpolate} from 'remotion';
export function mechanismFor(text:string):'tokens'|'prediction'|'append'|'stop'|'decode'|null{
 const clean=text.replace(/\s/g,'');
 if(/结束标记/.test(clean))return 'stop';
 if(/词元序列.*自然文本/.test(clean))return 'decode';
 if(/词元就是|字、词|字、常用词|词的一部分/.test(clean))return 'tokens';
 if(/词元.*接在|下一轮预测|一轮.*接下去|追加到.*序列/.test(clean))return 'append';
 if(/预测下一个词元|候选词元.*概率|概率.*候选词元|可能词元.*概率|概率分布.*抽样/.test(clean))return 'prediction';
 return null;
}
export const MechanismDiagram:React.FC<{text:string;color:string;ink:string}>=({text,color,ink})=>{
 const frame=useCurrentFrame(),{fps}=useVideoConfig(),kind=mechanismFor(text);
 const reveal=(i:number)=>interpolate(frame/fps,[.2+i*.25,.65+i*.25],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
 const labels=kind==='tokens'?['字','词','词的一部分']:kind==='append'?['选出词元','接到句尾','下一轮预测']:kind==='stop'?['继续生成','结束标记','停止输出']:kind==='decode'?['词元序列','还原文本','完整回答']:['已有文字','候选词元','选出下一个'];
 return <div style={{position:'absolute',left:220,top:390,width:1480,height:340,fontFamily:'"Microsoft YaHei",sans-serif'}}>
  <div style={{color:ink,fontSize:24,marginBottom:28}}>生成过程示意 · 不表示实际模型的概率数值</div>
  <div style={{display:'flex',alignItems:'center',gap:28}}>{labels.map((label,i)=><React.Fragment key={label}>
   {i>0&&<div style={{color:ink,fontSize:58,opacity:reveal(i)}}>{kind==='tokens'?'+':'→'}</div>}
   <div style={{position:'relative',width:380,height:170,border:`3px solid ${ink}`,borderRadius:14,display:'flex',alignItems:'center',justifyContent:'center',fontSize:48,color,background:ink+'10',opacity:reveal(i),transform:`translateY(${(1-reveal(i))*20}px)`}}>
    {label}{kind==='prediction'&&i===1&&<div style={{position:'absolute',bottom:12,left:35,right:35,height:5,background:ink,transform:`scaleX(${.25+.5*(.5+.5*Math.sin(frame*.06))})`,transformOrigin:'left'}}/>}
   </div>
  </React.Fragment>)}</div>
  {kind==='append'&&<svg viewBox="0 0 1480 80" style={{width:1480,height:80}}><path d="M1300 0V55H180V0" stroke={ink} strokeWidth="3" strokeDasharray="10 8" fill="none" style={{strokeDashoffset:-frame}}/></svg>}
 </div>;
};
