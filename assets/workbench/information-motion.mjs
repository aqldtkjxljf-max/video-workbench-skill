export const clamp01=value=>Math.max(0,Math.min(1,value));
export function phase(progress,start,end){const t=clamp01((progress-start)/Math.max(.001,end-start));return t*t*(3-2*t);}
export function quadraticPoint(start,control,end,t){const u=clamp01(t),v=1-u;return {x:v*v*start[0]+2*v*u*control[0]+u*u*end[0],y:v*v*start[1]+2*v*u*control[1]+u*u*end[1]};}
export function wavePoint(t,layer,time,strength=1){return {x:140+t*1640,y:390+layer*66+Math.sin(t*10+layer*.65+time*.45)*(30+layer*11)*strength+Math.sin(t*24+layer)*12};}
export function particlePoint(seed,progress){
 const rnd=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x);};
 const angle=rnd(seed)*Math.PI*2,speed=60+rnd(seed+10)*670,burst=phase(progress,.14,.57),drift=phase(progress,.57,.93);
 return {x:960+Math.cos(angle)*speed*burst+Math.sin(seed)*drift*40,y:485+Math.sin(angle)*speed*.52*burst+drift*55,opacity:phase(progress,.05,.18)*(1-phase(progress,.78,1))*(.3+rnd(seed+30)*.7)};
}
