export function referenceTreatment(style,text,kind){
 if(style==='gilded'){
  if(['opening','recap'].includes(kind))return 'halo-title';
  if(/阈值|突破|临界|突然|转折/.test(text))return 'threshold';
  if(/增长|积累|提升|增大|逐渐|下降|减少/.test(text))return 'growth';
  return 'semantic';
 }
 if(style==='harmonic'){
  if(/纹理|二维|像素|矩阵|时频|热图/.test(text))return 'texture';
  if(/频谱|频率|成分|谐波/.test(text)&&/声音|信号|波|振动/.test(text))return 'spectrum';
  if(/声音|波形|振动|声波|正弦/.test(text))return 'waves';
  if(/旋转|绕圈|周期|圆周/.test(text))return 'epicycle';
  if(/映射|投影|转换|对应/.test(text))return 'projection';
  if(/分解|拆分|拆开|叠加|合成/.test(text))return 'decompose';
 }
 return 'semantic';
}
