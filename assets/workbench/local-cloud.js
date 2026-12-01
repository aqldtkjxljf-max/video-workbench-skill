// Local compatibility facade. API credentials are held only by the server.
(()=>{
 async function request(url,options={}){
  const response=await fetch(url,options);
  if(!response.ok){let data;try{data=await response.json();}catch{}const error=new Error(data?.error?.message||'AI服务请求失败');error.status=response.status;error.code=data?.error?.code;throw error;}
  return response;
 }
 function createClient(){return {llm:{models:{async list(signal){const r=await request('/api/ai/models',{signal}),data=await r.json();return Array.isArray(data)?data:data.data||[];}},chat:{completions:{async *create(input){
  const response=await request('/api/ai/chat/completions',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(input)});
  if(!response.headers.get('content-type')?.includes('text/event-stream')){yield await response.json();return;}
  const reader=response.body.getReader(),decoder=new TextDecoder();let buffer='';
  try{while(true){const {done,value}=await reader.read();buffer+=decoder.decode(value||new Uint8Array(),{stream:!done});let end;
   while((end=buffer.indexOf('\n'))>=0){const line=buffer.slice(0,end).replace(/\r$/,'');buffer=buffer.slice(end+1);if(!line.startsWith('data:'))continue;const body=line.slice(5).trim();if(body==='[DONE]')return;if(body)yield JSON.parse(body);}
   if(done){const rest=buffer.trim();if(rest.startsWith('data:')&&rest.slice(5).trim()!=='[DONE]')yield JSON.parse(rest.slice(5));break;}
  }}finally{await reader.cancel().catch(()=>{});reader.releaseLock();}
 }}}}};}
 window.WorkBuddyCloud={createWorkBuddyCloud:createClient};window.cloud=createClient();
})();
