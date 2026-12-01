import React from 'react';
export const SemanticMotif:React.FC<{kind?:string;x:number;y:number;size:number;color:string;secondary:string;time:number}>=({kind,x,y,size,color,secondary,time:t})=>{
 let drawing:React.ReactNode;
 if(kind==='book')drawing=<><path d="M8,16Q25,10 50,20Q75,10 92,16V85Q70,78 50,88Q30,78 8,85Z" fill="none" stroke={color} strokeWidth={3}/><path d="M50,20V88M18,32l23,4M18,46l23,4M60,35l20,-3M60,49l20,-3" stroke={secondary} strokeWidth={2}/></>;
 else if(kind==='document')drawing=<><path d="M20,8h45l18,18v66H20Z" fill="none" stroke={color} strokeWidth={3}/><path d="M65,8v18h18M30,40h40M30,53h40M30,66h30" fill="none" stroke={secondary} strokeWidth={2}/></>;
 else if(kind==='tag')drawing=<><path d="M8,40l36,-30h42v42L50,88Z" fill="none" stroke={color} strokeWidth={3}/><circle cx={70} cy={27} r={6} fill="none" stroke={secondary} strokeWidth={3}/><path d="M30,47l23,22M40,37l23,22" stroke={secondary} strokeWidth={2}/></>;
 else if(kind==='folder')drawing=<><path d="M8,28V16h34l12,12h38V88H8Z" fill="none" stroke={color} strokeWidth={3}/><path d="M8,42h84l-9,46H8Z" fill="none" stroke={secondary} strokeWidth={3}/></>;
 else if(kind==='drop')drawing=<path d={`M50,${12+Math.sin(t*2)*3}C40,36 19,49 23,67C28,95 72,95 77,67C81,49 60,36 50,${12+Math.sin(t*2)*3}Z`} fill={color} fillOpacity={.13} stroke={color} strokeWidth={3}/>;
 else if(kind==='vapor')drawing=<>{[24,50,76].map((a,i)=><path key={i} d={`M${a},90Q${a-15},65 ${a},50Q${a+15},30 ${a+Math.sin(t+i)*5},10`} stroke={color} strokeWidth={3} fill="none" strokeDasharray="20 10" strokeDashoffset={-t*10}/>)}</>;
 else if(kind==='water')drawing=<>{[35,55,75].map((a,i)=><path key={i} d={`M3,${a}Q25,${a+Math.sin(t+i)*12} 50,${a}T97,${a}`} stroke={i?secondary:color} strokeWidth={3} fill="none"/>)}</>;
 else if(kind==='cloud')drawing=<path d="M25,75C0,78 0,40 25,42C20,12 65,8 70,38C95,25 108,65 84,75Z" fill={color} fillOpacity={.1} stroke={color} strokeWidth={3}/>;
 else if(kind==='sun')drawing=<><circle cx={50} cy={50} r={22} fill={color} fillOpacity={.14} stroke={color} strokeWidth={3}/><g transform={`rotate(${t*5} 50 50)`}>{Array.from({length:8},(_,i)=><path key={i} d="M50,5V17" stroke={secondary} strokeWidth={3} transform={`rotate(${i*45} 50 50)`}/>)}</g></>;
 return <g transform={`translate(${x} ${y}) scale(${size/100})`}>{drawing}</g>;
};
