export function clamp01(value:number):number;
export function phase(progress:number,start:number,end:number):number;
export function quadraticPoint(start:number[],control:number[],end:number[],t:number):{x:number;y:number};
export function wavePoint(t:number,layer:number,time:number,strength?:number):{x:number;y:number};
export function particlePoint(seed:number,progress:number):{x:number;y:number;opacity:number};
