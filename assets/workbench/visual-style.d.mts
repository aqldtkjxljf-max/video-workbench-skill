export type VisualStyle={id:string;name:string;background:string;foreground:string;accent:string;secondary:string;muted:string;panel:string;font:string;weight:number;material:string};
export function canDirectVisuals(input:any):boolean;
export function visualStyleFor(input?:any,scene?:any):VisualStyle;
