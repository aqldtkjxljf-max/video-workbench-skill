export const VISUAL_KINDS:Record<string,string>;
export {canDirectVisuals,visualStyleFor} from './visual-style.mjs';
export {auditVisuals} from './visual-grammar.mjs';
export {motionRecipesFor,STYLE_RECIPES} from './style-motion-catalog.mjs';
export type VisualPlan={version:number;domain:string;kind:string;variant:number;camera:string;hero:string;labels:string[];clauses:string[];example:string[];continuity:string;forText:string;manual?:boolean;style?:string;layout?:string;source?:string;recipe?:string;objects?:import('./visual-grammar.mjs').VisualObject[]};
export function visualCandidates(text:string,index:number,count:number):string[];
export function directVisuals<T>(input:T):T;
export function renderSource<T>(input:T):T;
