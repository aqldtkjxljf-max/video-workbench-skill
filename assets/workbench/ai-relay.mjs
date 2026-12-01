import {once} from 'node:events';
export function createAiRelay({fetchImpl=globalThis.fetch}={}){
 return async(req,res,pathname,readBody)=>{
  if(!pathname.startsWith('/api/ai/'))return false;
  const json=(code,data)=>{res.writeHead(code,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(data));};
  const fail=(code,message,type='configuration_error')=>json(code,{error:{message,code:type}});
  if(req.headers.origin&&req.headers.origin!==`http://${req.headers.host}`){fail(403,'请从本机工作台调用');return true;}
  const routes={'/api/ai/models':'GET','/api/ai/chat/completions':'POST'};
  if(!routes[pathname]||req.method!==routes[pathname]){fail(404,'AI接口不存在');return true;}
  const base=process.env.VIDEO_AI_BASE_URL?.replace(/\/+$/,''),model=process.env.VIDEO_AI_MODEL;
  if(!base){fail(503,'页面AI尚未配置。请在工作目录.env.local填写自己的接口；也可让Codex直接撰稿后本地渲染。');return true;}
  try{const url=new URL(base);if(!['http:','https:'].includes(url.protocol))throw Error();}catch{fail(503,'VIDEO_AI_BASE_URL无效');return true;}
  if(pathname.endsWith('/models')&&model){json(200,{data:[{id:model,enabled:true}]});return true;}
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),110000);res.on('close',()=>{if(!res.writableFinished)controller.abort();});
  try{
   const headers={Accept:pathname.endsWith('/models')?'application/json':'text/event-stream'};
   if(process.env.VIDEO_AI_API_KEY)headers.Authorization='Bearer '+process.env.VIDEO_AI_API_KEY;
   let body;if(req.method==='POST'){const input=JSON.parse(await readBody(req,512*1024));if(!input.model&&model)input.model=model;body=JSON.stringify(input);headers['Content-Type']='application/json';}
   const response=await fetchImpl(base+(req.method==='GET'?'/models':'/chat/completions'),{method:req.method,headers,body,signal:controller.signal,redirect:'error'});
   res.writeHead(response.status,{'Content-Type':response.headers.get('content-type')||'application/json','Cache-Control':'no-store'});
   if(response.body)for await(const chunk of response.body)if(!res.write(chunk))await once(res,'drain',{signal:controller.signal});res.end();
  }catch(error){if(!res.headersSent)fail(error instanceof SyntaxError?400:503,error instanceof SyntaxError?'AI请求格式无效':'AI接口连接失败，请核对本机配置后重试。','upstream_network_error');else if(!res.destroyed)res.destroy();}
  finally{clearTimeout(timeout);}return true;
 };
}
