import fs from 'node:fs';
const all=process.argv.slice(2),command=all[0],args={};for(let i=1;i<all.length;i++)if(all[i].startsWith('--')){args[all[i].slice(2)]=all[i+1]?.startsWith('--')||!all[i+1]?true:all[++i];}
const base=String(args.url||'http://127.0.0.1:4321').replace(/\/$/,'');if(!['127.0.0.1','localhost','[::1]'].includes(new URL(base).hostname))throw Error('此脚本只操作本机工作台');
async function request(route,body){const r=await fetch(base+route,{method:body?'POST':'GET',headers:body?{'Content-Type':'application/json'}:undefined,body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(20000)}),data=await r.json();if(!r.ok)throw Error(typeof data.error==='string'?data.error:data.error?.message||'请求失败');return data;}
if(command==='templates'){console.log(JSON.stringify(await request('/api/templates'),null,2));}
else if(command==='status'){console.log(JSON.stringify(await request(args.id?'/api/jobs/'+args.id:'/api/ping'),null,2));}
else if(command==='render'){
 if(!args.content)throw Error('需要 --content <项目JSON>');const content=JSON.parse(fs.readFileSync(String(args.content),'utf8').replace(/^\uFEFF/,''));
 const {job}=await request('/api/render',{content});console.log(JSON.stringify({submitted:job.id}));
 if(args.wait){let previous='';while(true){const r=await request('/api/jobs/'+job.id),message=r.status+': '+r.message;if(message!==previous){console.log(message);previous=message;}
  if(r.status==='done'){console.log(JSON.stringify({id:r.id,file:r.output,url:base+'/video-template/out/'+encodeURIComponent(r.output)},null,2));break;}
  if(['error','interrupted','failed','cancelled'].includes(r.status))throw Error(r.message||r.status);
  await new Promise(resolve=>setTimeout(resolve,2500));
 }}
}else throw Error('命令：templates | status [--id ID] | render --content FILE [--wait]');
