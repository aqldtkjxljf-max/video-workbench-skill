const hex=value=>typeof value==='string'&&/^#[0-9a-f]{6}$/i.test(value);
const light=hexColor=>{const n=parseInt(hexColor.slice(1),16);return ((n>>16)*.2126+((n>>8)&255)*.7152+(n&255)*.0722)>145;};
export function canDirectVisuals(input){
 if(!input||input.reference30||input.visualMode==='manual')return false;
 if(input.visualMode==='auto')return true;
 if(input.production?.artDirection&&input.production.artDirection!=='follow')return true;
 return input.motionPack?.autoSelect===true;
}
export function visualStyleFor(input={},scene){
 const direction=input.production?.artDirection||'follow',group=input.motionPack?.group||'';
 const id=direction!=='follow'?direction:group==='星河纪事'?'chronicle':group==='鎏光生长'?'gilded':group==='弦外之理'?'harmonic':group==='电子智人·星尘信息可视化'?'stardust':group==='人生教程·纸感'?'paper':group==='阿川·30秒后'?'achuan':group==='原片·前30秒'?'achuan-intro':group==='原片·黑底关键词'?'keyword':'custom';
 const profiles={
  chronicle:{name:'星河纪事',background:'#050817',foreground:'#eeeef4',accent:'#e9cc86',secondary:'#789de8',muted:'#9299b1',panel:'#10162c',font:'SimSun,"Noto Serif SC",serif',weight:400,material:'chronicle'},
  gilded:{name:'鎏光生长',background:'#0d0a06',foreground:'#eee4cd',accent:'#e8c57e',secondary:'#9e8556',muted:'#9b8b70',panel:'#19130d',font:'SimSun,"Noto Serif SC",serif',weight:600,material:'gilded'},
  harmonic:{name:'弦外之理',background:'#070907',foreground:'#eee9db',accent:'#dfb975',secondary:'#7d8578',muted:'#929185',panel:'#101410',font:'SimSun,"Noto Serif SC",serif',weight:400,material:'harmonic'},
  stardust:{name:'星尘万象',background:'#04070c',foreground:'#e8e7df',accent:'#d8b875',secondary:'#79cada',muted:'#8b9ca8',panel:'#0c1723',font:'SimSun,"Noto Serif SC",serif',weight:400,material:'stars'},
  paper:{name:'纸上知行',background:'#f3ede4',foreground:'#30271f',accent:'#a84f49',secondary:'#866b4c',muted:'#776b60',panel:'#fffdf8',font:'"Microsoft YaHei",sans-serif',weight:650,material:'paper'},
  achuan:{name:'知微见著',background:'#080a0e',foreground:'#f1f2ef',accent:'#86b7ff',secondary:'#d2bd7b',muted:'#9fa9b6',panel:'#121b29',font:'"Microsoft YaHei",sans-serif',weight:800,material:'grid'},
  'achuan-intro':{name:'阿川关键词开场',background:'#080a09',foreground:'#f5f3ed',accent:'#d8ff3e',secondary:'#85b6ff',muted:'#99a6a2',panel:'#151b1a',font:'"Microsoft YaHei",sans-serif',weight:850,material:'grid'},
  keyword:{name:'字有锋芒',background:'#080a09',foreground:'#f5f3ed',accent:'#d8ff3e',secondary:'#7ebdc9',muted:'#95a29e',panel:'#131b18',font:'"Microsoft YaHei",sans-serif',weight:850,material:'type'},
  geometry:{name:'理性几何',background:'#f4ecdb',foreground:'#192e47',accent:'#bc3f34',secondary:'#375c89',muted:'#6f7781',panel:'#e7dfca',font:'"Microsoft YaHei",sans-serif',weight:700,material:'geometry'},
  ink:{name:'水墨留白',background:'#f2e9d5',foreground:'#201c18',accent:'#b53b2d',secondary:'#62675e',muted:'#7c7669',panel:'#faf4e7',font:'SimSun,serif',weight:400,material:'ink'},
  editorial:{name:'纸张拼贴',background:'#e6e1d8',foreground:'#262b30',accent:'#bb4f38',secondary:'#476375',muted:'#767873',panel:'#fffdf4',font:'"Microsoft YaHei",sans-serif',weight:650,material:'collage'},
 };
 const palette={id,...profiles[id]||profiles.keyword};
 if(id==='custom'){
  palette.name='自定义画风';palette.background=hex(input.background)?input.background:'#080a09';
  palette.foreground=hex(input.textColor)&&light(input.textColor)!==light(palette.background)?input.textColor:light(palette.background)?'#282722':'#f5f3ed';
  palette.accent=hex(input.accent)?input.accent:'#d8ff3e';palette.panel=light(palette.background)?'#fffdf6':'#151c20';
 }
 if(['achuan-intro','keyword'].includes(id)&&hex(input.accent))palette.accent=input.accent;
 if(id==='paper'&&['opening','recap'].includes(scene?.visual?.kind))Object.assign(palette,{background:'#211b17',foreground:'#f5eee3',accent:'#d0a37d',secondary:'#b7a084',muted:'#ab9c8c',panel:'#30261f'});
 return palette;
}
