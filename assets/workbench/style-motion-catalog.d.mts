export type StyleRecipe={id:string;style:string;family:string;name:string;kinds:string[];match:string;description:string;sample:string;sequence:string;variation:string};
export const STYLE_MOTION_PACKS:Record<string,StyleRecipe[]>;
export const STYLE_RECIPES:Record<string,StyleRecipe>;
export function motionRecipesFor(style:string):StyleRecipe[];
export function chooseStyleMotion(style:string,visual:{kind:string},text:string,history?:string[],explicit?:string):StyleRecipe|null;
