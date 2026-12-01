// Keep the existing WorkBuddy SDK/authentication; only route its LLM traffic locally.
export function createLocalAiFetch(endpoint, fetchImpl=globalThis.fetch.bind(globalThis)) {
  const upstream=new URL(endpoint).origin;
  return (input,options)=>{
    const url=new URL(typeof input==='string' || input instanceof URL ? input : input.url);
    const routes={'/.cloud/llm/models':'/api/ai/models','/.cloud/llm/chat/completions':'/api/ai/chat/completions'};
    const target=url.origin===upstream && routes[url.pathname];
    return fetchImpl(target || input,options);
  };
}

export function isTransientAiError(error) {
  if(error?.name==='AbortError' || error?.name==='TimeoutError')return false;
  return ['gateway_network_error','gateway_stream_interrupted','upstream_network_error'].includes(error?.code) ||
    [429,502,503,504].includes(error?.status || error?.statusCode) ||
    /failed to fetch|network error|fetch failed|流式响应中断/i.test(error?.message || '');
}
export async function retryAiOperation(operation,{onRetry=()=>{},attempts=3,sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms))}={}) {
  for(let attempt=0;attempt<attempts;attempt++){
    try{return await operation();}
    catch(error){
      if(attempt===attempts-1 || !isTransientAiError(error))throw error;
      onRetry(`AI连接暂时中断，正在重试（${attempt+1}/${attempts-1}）…`);
      await sleep(700*(attempt+1));
    }
  }
}
export function describeAiError(error,stage='生成') {
  if(error?.name==='AbortError' || error?.name==='TimeoutError')return stage+'请求超时，请稍后重试；当前文稿和模板已保留。';
  if(isTransientAiError(error))return stage+'时无法连接AI服务，自动重试后仍未成功。请稍后重试；当前文稿和模板已保留。';
  if([401,403].includes(error?.status || error?.statusCode))return 'AI服务未授权或当前账号无权限，请检查工作目录中的AI接口配置。';
  return stage+'失败：'+(error?.message || '未知错误');
}
