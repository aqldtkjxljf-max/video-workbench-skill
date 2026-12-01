// Adapted from Lemo-Opuscar core/lib.js, MIT, pinned 439b98af08b04400f8fd8a8dd19cd773c0c96532.
// Copyright (c) 2026 SecondFirst Pty Ltd, trading as LemoLab. License in third-party/lemo-opuscar/LICENSES/MIT.txt.
export const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export const eo=t=>1-Math.pow(1-clamp(t),3);
export const eio=t=>{t=clamp(t);return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;};
export const spring=(t,k=7,z=.35)=>{t=Math.max(0,t);return 1-Math.exp(-z*k*t)*Math.cos(k*Math.sqrt(1-z*z)*t);};
