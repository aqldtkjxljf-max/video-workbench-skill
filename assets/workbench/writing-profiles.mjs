export const WRITING_STYLES={clear:'清晰科普',reflective:'哲思叙事'};
export function normalizeWriting(input={}){
 return {style:Object.hasOwn(WRITING_STYLES,input?.style)?input.style:'clear',seconds:[60,120,180].includes(Number(input?.seconds))?Number(input.seconds):60};
}
export function writingProfile(input={}){
 const settings=normalizeWriting(input),reflective=settings.style==='reflective',units=settings.seconds/60;
 const min=Math.round((reflective?190:220)*units),max=Math.round((reflective?250:290)*units);
 return {...settings,label:WRITING_STYLES[settings.style],min,max,hardMin:Math.floor(min*.9),hardMax:max,maxSentences:Math.ceil(max/10),cps:reflective?4:4.8};
}
export function writingInstructions(profile){
 const structure=profile.style==='reflective'
 ? '哲思叙事：从一个具体体验或冲突进入，识别评价尺度或隐含前提，提出一个有根据的主张，用具体例子推进，认真回应一个反对意见，交代成立边界，最后回到开头的生活处境。可以保留疑问与张力，禁止用宇宙、命运、时代等空泛大词强行拔高。哲学是理解视角，不能冒充科学证明。不必引用哲学家；引用时最多一个主要视角。积极和消极的判断都需接受事实检验，不能把消极等同清醒。'
 : '清晰科普：围绕一个核心机制，先明确对象和核心回答，再解释原因与过程，给必要例子，最后回扣问题。不要强加哲学引用或人生感悟。';
 return `本次写稿风格：${profile.label}。目标时长约${profile.seconds}秒，正文目标${profile.min}至${profile.max}字（含标点）；必须在${profile.hardMin}至${profile.hardMax}字之间。信息不足时明确范围，不重复凑字。每句通常12至40字，最多80字，全文4至${profile.maxSentences}句。配音实际时长会随音色、语速与停顿变化，不能声称精确到秒。\n${structure}`;
}
export function estimateReadingSeconds(text,settings){return Math.round(Array.from(String(text).replace(/\s/g,'')).length/writingProfile(settings).cps);}
