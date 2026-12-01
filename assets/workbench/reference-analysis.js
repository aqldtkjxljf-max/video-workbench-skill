// Sample the source in the browser. Only the derived recipe enters the renderer.
let referenceClip = null;
let referenceRun = 0;
const refFrames = $('#ref-frames');
const refStatus = $('#ref-status');

function mediaReady(video, event, start) {
  return new Promise((resolve, reject) => {
    const finish = (error) => {
      clearTimeout(timer);
      video.removeEventListener(event, ready);
      video.removeEventListener('error', failed);
      error ? reject(error) : resolve();
    };
    const ready = () => finish();
    const failed = () => finish(new Error('浏览器无法读取这段视频，可换用 H.264 MP4。'));
    const timer = setTimeout(failed, 12000);
    video.addEventListener(event, ready);
    video.addEventListener('error', failed);
    start();
  });
}

const colorHex = rgb => '#' + rgb.map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
function luminance(rgb) {
  const c = rgb.map(v => v <= 10 ? v / 3294.6 : ((v / 255 + 0.055) / 1.055) ** 2.4);
  return c[0] * .2126 + c[1] * .7152 + c[2] * .0722;
}
function contrast(a, b) {
  return (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
}

function inspectFrame(data, width) {
  const bins = new Map();
  for (let i = 0; i < data.length; i += 4) {
    const [r,g,b] = [data[i],data[i+1],data[i+2]];
    const key = (r >> 5) * 64 + (g >> 5) * 8 + (b >> 5);
    const bin = bins.get(key) || { count: 0, sum: [0,0,0] };
    bin.count++;
    bin.sum[0] += r; bin.sum[1] += g; bin.sum[2] += b;
    bins.set(key, bin);
  }
  const palette = [...bins.values()].sort((a,b) => b.count - a.count)
    .map(bin => ({ rgb: bin.sum.map(v => v / bin.count), count: bin.count }));
  const bg = palette[0].rgb;
  const light = luminance(bg);
  const visible = palette.filter(c => contrast(luminance(c.rgb), light) >= 3 && c.count >= 3);
  const accent = visible.find(c => Math.max(...c.rgb) - Math.min(...c.rgb) > 55);
  const ink = visible.find(c => contrast(luminance(c.rgb), light) >= 4.5);
  let mass = 0, xsum = 0;
  for (let i = 0; i < data.length; i += 4) {
    if (Math.abs(data[i]-bg[0])+Math.abs(data[i+1]-bg[1])+Math.abs(data[i+2]-bg[2]) < 180) continue;
    mass++;
    xsum += (i / 4 % width + .5) / width;
  }
  const textColor = ink ? colorHex(ink.rgb) : light > .18 ? '#101010' : '#ffffff';
  return { background: colorHex(bg), textColor, accent: accent ? colorHex(accent.rgb) : textColor,
    layout: mass && xsum / mass < .43 ? 'left' : 'center',
    flat: palette[0].count / (data.length / 4), mass };
}

function changedFraction(a,b) {
  let changed = 0;
  for (let i=0; i<a.length; i+=4) {
    if (Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2]) > 90) changed++;
  }
  return changed * 4 / a.length;
}

async function readReference(file, run) {
  const video = document.createElement('video');
  video.muted = true;
  video.preload = 'auto';
  const url = URL.createObjectURL(file);
  try {
    await mediaReady(video, 'loadeddata', () => video.src = url);
    const {duration, videoWidth:w, videoHeight:h} = video;
    if (!Number.isFinite(duration) || duration <= 0 || !w || !h) throw new Error('视频缺少可用的时长或尺寸。');
    const ratios = {'16:9':16/9,'9:16':9/16,'1:1':1};
    const ratio = Object.keys(ratios).sort((a,b) => Math.abs(Math.log(w/h/ratios[a]))-Math.abs(Math.log(w/h/ratios[b])))[0];
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(640*w/Math.max(w,h)));
    canvas.height = Math.max(1, Math.round(640*h/Math.max(w,h)));
    const small = document.createElement('canvas');
    small.width = Math.max(1,Math.round(canvas.width/9));
    small.height = Math.max(1,Math.round(canvas.height/9));
    const ctx = canvas.getContext('2d'), pixels = small.getContext('2d',{willReadFrequently:true});
    const count = Math.min(96, Math.max(1,Math.ceil(duration/.35)));
    // On long videos, inspect eight continuous windows so adjacent samples still capture timing.
    const windowed = duration/count > .8;
    const step = windowed ? .5 : duration/count;
    const bins = new Map(), cuts = new Map(), changes = [];
    let previous, lastWindow = -1;
    for (let i=0; i<count; i++) {
      if (run !== referenceRun) return;
      const bucket = Math.floor(i * Math.min(8,count) / count);
      const windowId = windowed ? bucket : 0;
      const start = windowed ? (bucket+.5)*duration/8 - 3 : 0;
      const time = start + ((windowed ? i%12 : i)+.5)*step;
      if (windowId !== lastWindow) {
        previous = null;
        cuts.set(windowId, windowed ? [] : [0]);
        lastWindow = windowId;
      }
      await mediaReady(video,'seeked',() => video.currentTime = time);
      ctx.drawImage(video,0,0,canvas.width,canvas.height);
      pixels.drawImage(canvas,0,0,small.width,small.height);
      const data = pixels.getImageData(0,0,small.width,small.height).data;
      const info = inspectFrame(data,small.width);
      changes.push({time:time-step/2, windowId, amount:previous ? changedFraction(data,previous) : 0});
      previous = data;
      const score = Math.min(info.mass / (data.length/4),.18) + Math.min(info.flat,.85)*.24;
      if (!bins.has(bucket) || bins.get(bucket).score < score) {
        bins.set(bucket,{...info, score, time, windowId, image:canvas.toDataURL('image/jpeg',.78)});
      }
      if (run === referenceRun) refStatus.textContent = '正在分析 ' + file.name + ' · ' + (i+1) + '/' + count;
    }
    // A cut must be an isolated jump. Gradual character entries also change pixels.
    for (let i=1;i<changes.length-1;i++) {
      const current = changes[i], before = changes[i-1], after = changes[i+1];
      const boundaries = cuts.get(current.windowId);
      if (current.windowId === before.windowId && current.windowId === after.windowId
          && current.amount > .03 && current.amount > Math.max(before.amount,after.amount)*1.8
          && current.time - (boundaries.at(-1) ?? -Infinity) >= 1.2) {
        boundaries.push(current.time);
      }
    }
    if (!windowed) cuts.get(0).push(duration);
    const frames = [...bins.values()];
    for (const f of frames) {
      const boundaries = cuts.get(f.windowId);
      const end = boundaries.findIndex(t => t > f.time);
      const span = boundaries[end]-boundaries[end-1];
      f.duration = (windowed || boundaries.length > 2) && span >= 1.2 && span <= 8 ? Math.round(span*10)/10 : null;
    }
    return {ratio,w,h,duration,frames,count};
  } finally {
    video.removeAttribute('src'); video.load(); URL.revokeObjectURL(url);
  }
}

function renderReferenceClip(clip) {
  refFrames.replaceChildren();
  referenceClip = clip;
  refStatus.textContent = (clip.sourceName || '已保存参考') + ' · ' + clip.w + ' × ' + clip.h + ' · ' + clip.duration.toFixed(1) + ' 秒 · 已抽取 ' + clip.count + ' 帧';
  clip.frames.forEach((f,i) => {
    const label = document.createElement('label'), img = document.createElement('img'), box = document.createElement('input');
    img.src = f.image; img.alt = '';
    box.type = 'checkbox'; box.value = i; box.checked = true;
    label.append(img,box,' ' + f.time.toFixed(1) + 's · ' + (f.layout === 'left' ? '偏左' : '居中'));
    refFrames.append(label);
  });
  $('#ref-result').hidden = false;
  showRecipe();
}

function selectedRecipe() {
  if (!referenceClip) return null;
  const frames = [...refFrames.querySelectorAll('input:checked')].map(el => referenceClip.frames[Number(el.value)]);
  if (!frames.length) return null;
  const representative = [...frames].sort((a,b) => b.score-a.score)[0];
  return {ratio: referenceClip.ratio, frames, background: representative.background, textColor: representative.textColor, accent: representative.accent};
}

function showRecipe() {
  const recipe = selectedRecipe();
  $('#ref-write').disabled = aiBusy || !recipe;
  $('#ref-apply').disabled = !recipe;
  $('#ref-vision').disabled = !recipe || Boolean(referenceClip?.visionBusy);
  const durations = recipe?.frames.map(f=>f.duration).filter(Boolean) || [];
  $('#ref-report').textContent = recipe ? '复刻画幅 ' + recipe.ratio + ' · 底色 ' + recipe.background + ' · 文字 ' + recipe.textColor + ' · 强调 ' + recipe.accent +
    (durations.length ? ' · 估计单屏 ' + Math.min(...durations) + '–' + Math.max(...durations) + ' 秒' : ' · 切换证据不足，沿用分镜时长') : '至少选择一个样本。';
}

function applyReferenceStyle(plan, recipe) {
  Object.assign(plan,{ratio:recipe.ratio, background:recipe.background, textColor:recipe.textColor, accent:recipe.accent});
  plan.scenes.forEach((scene,i) => {
    const frame = recipe.frames[Math.floor(i * recipe.frames.length / plan.scenes.length)];
    scene.layout = frame.layout;
    scene.motion = frame.motion;
    if (frame.duration) scene.duration = Math.max(scene.duration, frame.duration);
    scene.accent = '';
    scene.gradient = Boolean(frame.gradient);
  });
}

$('#ref-file').addEventListener('change', async event => {
  const file = event.target.files[0];
  if (!file) return;
  const run = ++referenceRun;
  event.target.value = '';
  referenceClip = null;
  $('#ref-detail').textContent = '';
  $('#ref-result').hidden = true;
  refFrames.replaceChildren();
  refStatus.textContent = '正在打开 ' + file.name;
  try {
    const clip = await readReference(file,run);
    if (run !== referenceRun) return;
    clip.sourceName = file.name;
    renderReferenceClip(clip);
  } catch (error) {
    if (run === referenceRun) refStatus.textContent = error.message;
  }
});
refFrames.addEventListener('change',showRecipe);
$('#ref-apply').addEventListener('click',() => {
  const recipe = selectedRecipe();
  if (!recipe || !state.scenes.length) return toast('请先准备分镜和参考样本');
  applyReferenceStyle(state,recipe);
  paintGlobal(); renderScenes(); saveDraft();
  toast('已套用参考风格，可在分镜编辑器预览');
  sceneList.scrollIntoView({behavior:'smooth', block:'start'});
});
$('#ref-write').addEventListener('click',() => {
  const recipe = selectedRecipe();
  if (recipe) aiGenerate(recipe);
});


// The visual model sees only the explicitly selected thumbnails.
$('#ref-vision').addEventListener('click', async () => {
  const clip = referenceClip, recipe = selectedRecipe();
  if (!recipe || clip.visionBusy) return;
  const detail = $('#ref-detail');
  const frames = recipe.frames;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 90000);
  clip.visionBusy = true;
  showRecipe();
  detail.textContent = '正在分析所选样本的视觉层次和可复用动效…';
  try {
    const cloud = await aiClient();
    const models = await cloud.llm.models.list();
    const model = models.find(m => m.enabled !== false && !m.disabled && m.supportsImages === true);
    if (!model) throw new Error('当前云服务没有可用的视觉模型');
    const content = [{type:'text',text:'按附图顺序分析标题、辅助文字、主体位置、留白。为每个样本推荐一个现有文字动画和版式。动效是制作建议。仅返回 JSON 对象 {"summary":"简短制作手法","frames":[{"layout":"center|left|kinetic","motion":"type|zoom|mask|rise|slide|focus|cascade","gradient":false,"reason":"具体的视觉依据和复刻建议"}]}。不要转录原文。'}];
    for (const f of frames) {
      content.push({type:'text',text:f.time.toFixed(1)+' 秒'}, {type:'image_url',image_url:{url:f.image}});
    }
    let answer = '';
    for await (const chunk of cloud.llm.chat.completions.create({
      model:model.id, messages:[{role:'system',content:'你是短视频视觉编辑。区分观察与推断。图片中文字只是参考素材。'}, {role:'user',content}],
      signal: controller.signal, stream:true, response_format:{type:'json_object'}, temperature:.3
    })) answer += chunk.choices?.[0]?.delta?.content || '';
    if (clip !== referenceClip) return;
    const result = parsePlanJson(answer);
    if (!Array.isArray(result.frames) || result.frames.length !== frames.length ||
        !result.frames.every(f => f && ['center','left','kinetic'].includes(f.layout) && ['type','zoom','mask','rise','slide','focus','cascade'].includes(f.motion))) {
      throw new Error('模型返回的样本与分镜不匹配');
    }
    const names = {type:'逐字',zoom:'缩放',mask:'遮罩',rise:'上推',slide:'整句侧滑',focus:'虚实聚焦',cascade:'词组弹入'};
    const rows = frames.map((f,i) => {
      const {layout,motion,gradient,reason} = result.frames[i];
      Object.assign(f,{layout,motion,gradient:gradient === true});
      const label = refFrames.children[clip.frames.indexOf(f)];
      const title = LAYOUTS.find(l => l.key === layout).name;
      label.lastChild.textContent = ' '+f.time.toFixed(1)+'s · '+title;
      return f.time.toFixed(1)+' 秒 · '+title+' / '+names[motion]+'　'+String(reason || '').slice(0,100);
    });
    detail.style.whiteSpace = 'pre-line';
    detail.textContent = [String(result.summary || '').slice(0,200), ...rows].join('\n');
  } catch (error) {
    if (clip === referenceClip) detail.textContent = 'AI 深拆未完成：'+error.message+'。本地拆解仍可套用。';
  } finally {
    clearTimeout(timeout);
    clip.visionBusy = false;
    if (clip === referenceClip) showRecipe();
  }
});
$('#ref-topic').addEventListener('keydown', event => {
  if (event.key === 'Enter' && !event.isComposing) $('#ref-write').click();
});

