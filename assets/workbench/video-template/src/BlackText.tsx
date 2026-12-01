import {directVisuals,type VisualPlan} from '../../visual-director.mjs';
import {DirectedInformation} from './DirectedInformation';
import {DirectedStoryboard} from './DirectedStoryboard';
import {ReferenceStyles} from './ReferenceStyles';
import {StyleMotion} from './StyleMotion';
import {ChronicleMotion} from './ChronicleMotion';
import {canDirectVisuals,visualStyleFor} from '../../visual-style.mjs';
import {ArtDirection} from './ArtDirection';
import {productionSettings,buildSoundEvents,narrationWindows,musicGainAtFrame,type ProductionSettings} from '../../production-design.mjs';
import React from 'react';
import {ReferenceReplica,type ReferenceTimeline} from './ReferenceReplica';
import {AdaptiveEffects} from './AdaptiveEffects';
import {SubtitleTrack,type CaptionCue} from './SubtitleTrack';
import {type AdaptiveEffect} from '../../effect-catalog.mjs';
import {textWidth,fitText,supportingWords,emphasisKeyword,referenceMotion,wordGroups} from './typography';
import {SceneLayers, TransitionPaper, type Layer} from './SceneLayers';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Sequence,
  Freeze,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

export type SceneLayout = 'center' | 'left' | 'kinetic' | 'orbit';
export type Motion = 'rise' | 'type' | 'zoom' | 'mask' | 'slide' | 'focus' | 'cascade';

export type Scene = {
  motionRecipe?:string;
  visual?:VisualPlan;
  captions?:CaptionCue[];
  effect?:AdaptiveEffect;
  text: string;
  layers?: Layer[];
  voice?: {src:string;duration:number;text:string};
  hideText?: boolean;
  background?: string;
  transition?: 'cut'|'fade'|'paper-wipe'|'push';
  emphasis?: 'none'|'underline'|'frame';
  transitionDuration?: number;
  accentText?: string;
  duration: number;
  layout?: SceneLayout;
  motion?: Motion;
  fontSize?: number;
  accent?: string;
  gradient?: boolean;
  orbitWords?: string[];
};

export type Content = {
  visualMode?:'auto'|'manual';
  motionPack?:{group:string;autoSelect?:boolean;kinds:string[]};
  production?:ProductionSettings;
  reference30?:ReferenceTimeline;
  title?: string;
  ratio?: '16:9' | '9:16' | '1:1';
  background?: string;
  textColor?: string;
  accent?: string;
  fps?: number;
  texture?: boolean;
  audio?: string;
  audioVolume?: number;
  voiceProfile?: {voice:string;rate:number};
  scenes: Scene[];
};

const FONT = '"Microsoft YaHei", "PingFang SC", "Noto Sans SC", Arial, sans-serif';

/* ---------------- background ---------------- */

const Background: React.FC<{ texture: boolean; width: number; height: number }> = ({
  texture,
  width,
  height,
}) => {
  const grid = Math.max(44, Math.round(width / 25));
  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{
          opacity: texture ? 1 : 0,
          backgroundImage: `linear-gradient(rgba(230,240,235,0.065) 1px, transparent 1px), linear-gradient(90deg, rgba(230,240,235,0.065) 1px, transparent 1px), linear-gradient(rgba(230,240,235,0.032) 1px, transparent 1px), linear-gradient(90deg, rgba(230,240,235,0.032) 1px, transparent 1px)`,
          backgroundSize: `${grid}px ${grid}px, ${grid}px ${grid}px, ${grid * 2}px ${grid * 2}px, ${grid * 2}px ${grid * 2}px`,
          backgroundPosition: `0 0, 0 0, ${grid / 2}px ${grid / 2}px, ${grid / 2}px ${grid / 2}px`,
        }}
      />
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(0,0,0,0) 12%, rgba(0,0,0,0.46) 78%)',
        }}
      />
      <AbsoluteFill
        style={{
          opacity: texture ? 0.5 : 0,
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)' opacity='0.055'/%3E%3C/svg%3E\")",
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: `${Math.round(width * 0.018)}px`,
          border: `${Math.max(1.5, width * 0.0011)}px solid rgba(235,239,234,0.24)`,
          borderRadius: width * 0.009,
        }}
      />
    </AbsoluteFill>
  );
};

/* ---------------- animated line ---------------- */

type LineProps = {
  text: string;
  size: number;
  weight: number;
  color: string;
  accent: string;
  accentText?: string;
  motion: Motion;
  align: 'center' | 'left';
  delayFrames: number;
  gradient?: boolean;
  emphasis?: Scene['emphasis'];
  maxWidth: number;
};

const DEFAULT_LINE_HEIGHT = 1.16;

const AnimatedLine: React.FC<LineProps> = ({
  text,
  size,
  weight,
  color,
  accent,
  accentText,
  motion,
  align,
  delayFrames,
  gradient,
  emphasis='none',
  maxWidth,
}) => {
  const frame = useCurrentFrame();
  const { fps,durationInFrames } = useVideoConfig();
  size=fitText(text,size,maxWidth);
  const chars = Array.from(text);
  const accentAt = accentText ? text.indexOf(accentText) : -1;
  const accentStart = accentAt>=0 ? Array.from(text.slice(0,accentAt)).length : -1;
  const accentEnd = accentStart >= 0 ? accentStart + Array.from(accentText!).length : -1;
  const groups=wordGroups(text);
  const perChar = motion === 'type' ? 0.055 : 0.023;
  const durationFrames = motion === 'type' ? 2.2 : 16;
  const schedule=(index:number)=>motion==='cascade' ? groups[index]*.12*fps : ['slide','focus'].includes(motion) ? 0 : index*perChar*fps;
  const scheduleBudget=Math.max(0,Math.min(durationInFrames*.5,fps*1.5)-durationFrames-delayFrames);
  const scheduleScale=Math.min(1,scheduleBudget/Math.max(1,schedule(Math.max(0,chars.length-1))));
  const startFor=(index:number)=>delayFrames+schedule(index)*scheduleScale;
  const runs = accentStart<0 ? [{start:0,end:chars.length,accent:false}] : [
    {start:0,end:accentStart,accent:false},{start:accentStart,end:accentEnd,accent:true},{start:accentEnd,end:chars.length,accent:false},
  ].filter(run=>run.end>run.start);

  return (
    <div
      style={{
        position: 'relative',
        display: 'flex',
        justifyContent: align === 'center' ? 'center' : 'flex-start',
        width: '100%',
        maxWidth,
        margin: align === 'center' ? '0 auto' : '0',
        fontFamily: FONT,
        fontWeight: weight,
        fontSize: size,
        lineHeight: DEFAULT_LINE_HEIGHT,
        letterSpacing: 0,
        whiteSpace: 'pre',
      }}
    >
      {runs.map(run=><span key={run.start} style={{position:'relative',display:'inline-flex'}}>
      {chars.slice(run.start,run.end).map((char, offset) => {
        const index=run.start+offset;
        const globalIndex = index;
        const start = startFor(index);
        const raw = interpolate(frame, [start, start + durationFrames], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.out(Easing.cubic),
        });
        const zoomed = spring({
          frame: frame - start,
          fps,
          config: { damping: 11, mass: 0.5, stiffness: 150 },
          durationInFrames: 22,
        });
        const progress = ['zoom','cascade'].includes(motion) ? Math.max(0, Math.min(1.1, zoomed)) : raw;
        const isAccent =
          accentStart >= 0 && globalIndex >= accentStart && globalIndex < accentEnd;
        const style: React.CSSProperties = {
          display: 'inline-block',
          flexShrink: 0,
          whiteSpace: 'pre',
          opacity: motion === 'type' ? (raw > 0 ? 1 : 0) : Math.min(1, raw * 1.6),
          transform:
            motion === 'rise' || motion==='cascade'
              ? `translateY(${(1 - progress) * size * 0.6}px)`
              : motion === 'zoom'
                ? `scale(${0.55 + progress * 0.45})`
                : motion==='slide'
                  ? `translateX(${(1-raw)*-size*.7}px)`
                  : motion==='focus'
                    ? `scale(${1+(1-raw)*.15})`
                : undefined,
          clipPath:
            motion === 'mask'
              ? `inset(-20% ${Math.max(0, 100 - raw * 130)}% -20% 0)`
              : undefined,
          color: gradient && isAccent ? 'transparent' : isAccent ? accent : color,
          backgroundImage: gradient && isAccent
            ? `linear-gradient(100deg, ${accent} 0%, #ffdf72 55%, #ff7048 100%)`
            : undefined,
          WebkitBackgroundClip: gradient && isAccent ? 'text' : undefined,
          backgroundClip: gradient && isAccent ? 'text' : undefined,
          textShadow: isAccent ? `0 0 ${size * 0.055 * Math.min(1, raw)}px ${accent}88` : undefined,
          filter: motion==='focus' ? `blur(${(1-raw)*size*.065}px)` : undefined,
        };
        return (
          <span key={index} style={style}>
            {char}
          </span>
        );
      })}
      {run.accent && emphasis!=='none' && (()=>{
        const reveal=interpolate(frame,[startFor(run.start)+12,startFor(Math.max(run.start,run.end-1))+24],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
        return emphasis==='underline'
          ? <svg viewBox="0 0 100 16" preserveAspectRatio="none" style={{position:'absolute',left:0,bottom:-size*.1,width:'100%',height:size*.18,overflow:'visible',opacity:reveal}}>
            <path d="M 1 10 Q 45 2 99 7" fill="none" stroke={accent} strokeWidth={2.5} pathLength={1} strokeDasharray={1} strokeDashoffset={1-reveal}/>
          </svg>
          : <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{position:'absolute',left:-size*.08,top:-size*.04,width:`calc(100% + ${size*.16}px)`,height:size*1.08,overflow:'visible',opacity:reveal}}>
            <rect x={1} y={3} width={98} height={94} rx={5} fill="none" stroke={accent} strokeWidth={1.5} pathLength={1} strokeDasharray={1} strokeDashoffset={1-reveal}/>
          </svg>;
      })()}
      </span>)}
      {motion === 'type' && frame < delayFrames + chars.length * perChar * fps + 8 ? (
        <span
          style={{
            display: 'inline-block',
            width: size * 0.045,
            height: size * 0.82,
            background: accent,
            marginLeft: size * 0.06,
            opacity: 0.8,
            verticalAlign: 'middle',
          }}
        />
      ) : null}
    </div>
  );
};

/* ---------------- orbit decoration ---------------- */

const OrbitDecoration: React.FC<{
  mainText: string;
  size: number;
  accent: string;
  frame: number;
  width: number;
  height: number;
}> = ({ mainText, size, accent, frame, width, height }) => {
  const progress = interpolate(frame, [24, 52], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  if (progress <= 0) return null;
  const radiusX = Math.min(width*.42,textWidth(mainText, size) * 0.62 + size * 0.16);
  const radiusY = Math.min(height*.16,size * 1.25);
  const boxWidth = radiusX * 2 + 80;
  const boxHeight = radiusY * 2 + 80;
  return (
    <svg
      width={boxWidth}
      height={boxHeight}
      viewBox={`${-boxWidth / 2} ${-boxHeight / 2} ${boxWidth} ${boxHeight}`}
      style={{
        position: 'absolute',
        left: width / 2 - boxWidth / 2,
        top: height / 2 - boxHeight / 2 + size * 0.04,
        overflow: 'visible',
        opacity: 0.42 * progress,
        zIndex:0,
      }}
    >
      <ellipse
        cx={0}
        cy={0}
        rx={radiusX}
        ry={radiusY}
        fill="none"
        stroke={accent}
        strokeWidth={Math.max(2, width * 0.0016)}
        strokeLinecap="round"
        strokeDasharray={`${Math.PI * (radiusX + radiusY)}`}
        strokeDashoffset={`${Math.PI * (radiusX + radiusY) * (1 - progress)}`}
        transform="rotate(-4)"
      />
      {[0,1,2].map(index=>{
        const angle=frame*.022+index*Math.PI*2/3;
        return <g key={index} transform={`translate(${Math.cos(angle)*radiusX} ${Math.sin(angle)*radiusY}) rotate(${frame*.9+index*40})`} opacity={progress}>
        <path
          d={`M 0 ${-size * 0.14} Q ${size * 0.016} ${-size * 0.016} ${size * 0.14} 0 Q ${size * 0.016} ${size * 0.016} 0 ${size * 0.14} Q ${-size * 0.016} ${size * 0.016} ${-size * 0.14} 0 Q ${-size * 0.016} ${-size * 0.016} 0 ${-size * 0.14} Z`}
          fill={accent}
        />
      </g>;
      })}
    </svg>
  );
};

/* ---------------- scene ---------------- */

const OrbitWords: React.FC<{
  words: string[];
  size: number;
  color: string;
  accent: string;
  frame: number;
  fps: number;
  width: number;
  height: number;
  portrait: boolean;
}> = ({ words, size, color, accent, frame, fps, width, height, portrait }) => {
  // Keep a clear middle band for the complete central statement.
  const positions = portrait
    ? [[.27,.20],[.73,.20],[.27,.80],[.73,.80],[.27,.29],[.73,.29],[.27,.71],[.73,.71]]
    : [[.22,.24],[.78,.24],[.22,.76],[.78,.76],[.40,.17],[.60,.17],[.40,.83],[.60,.83]];
  return (
    <>
      {words.map((word, index) => {
        const [px, py] = positions[index % positions.length];
        const labelSize=fitText(word,Math.min(size*.34,height*.045),width*(portrait ? .34 : .17));
        const delay = 0.35 + index * 0.15;
        const start = delay * fps;
        const p = interpolate(frame, [start, start + 18], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.out(Easing.cubic),
        });
        return (
          <div
            key={word + index}
            style={{
              position: 'absolute',
              left: width * px,
              top: height * py,
              transform: `translate(-50%, -50%) translateY(${(1 - p) * labelSize * 0.5+Math.sin(frame*.035+index*1.4)*height*.003*p}px) scale(${0.9 + p * 0.1})`,
              zIndex:1,
              opacity: p,
              fontFamily: FONT,
              fontWeight: 700,
              fontSize: labelSize,
              color: index % 3 === 0 ? accent : color,
              whiteSpace: 'nowrap',
            }}
          >
            {word}
          </div>
        );
      })}
    </>
  );
};

const SceneView: React.FC<{ scene: Scene; config: Content }> = ({ scene, config }) => {
  const frame = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();
  const size = scene.fontSize ?? 100;
  const accent = scene.accent || config.accent || '#d8ff3e';
  const color = config.textColor || '#f5f3ed';
  const weight = 800;
  const motion = scene.motion ?? 'rise';
  const layout = scene.layout ?? 'center';
  const lines = String(scene.text).split('\n');
  const keyword=emphasisKeyword(scene.text,scene.accentText);
  const camera=1+.014*Math.min(1,frame/Math.max(1,scene.duration*fps));
  const exit = interpolate(frame, [Math.max(0, durationInFrames - 7), durationInFrames - 1], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  if (layout === 'orbit') {
    const mainSize = fitText(lines[0] || '',Math.min(size*1.25,height*.13),width*.72);
    return (
      <AbsoluteFill style={{ opacity: exit, justifyContent: 'center', alignItems: 'center',transform:`scale(${camera})` }}>
        <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center',gap:height*.025,zIndex:1 }}>
          <AnimatedLine
            text={lines[0] ?? '关键词'}
            size={mainSize}
            weight={weight}
            color={color}
            accent={accent}
            accentText={keyword}
            emphasis={scene.emphasis}
            motion={motion}
            align="center"
            delayFrames={0}
            gradient={Boolean(scene.gradient)}
            maxWidth={width * 0.72}
          />
          {lines.slice(1).map((line,index)=><AnimatedLine key={index} text={line}
            size={Math.min(size*.68,height*.065)} weight={700} color={color} accent={accent}
            accentText={keyword} emphasis={scene.emphasis} motion={motion} align="center" delayFrames={6+index*6}
            maxWidth={width*.72}/>)}
        </AbsoluteFill>
        <OrbitDecoration
          mainText={lines[0] ?? '关键词'}
          size={mainSize}
          accent={accent}
          frame={frame}
          width={width}
          height={height}
        />
        <OrbitWords
          words={supportingWords(scene.text,scene.orbitWords)}
          size={size}
          color={color}
          accent={accent}
          frame={frame}
          fps={fps}
          width={width}
          height={height}
          portrait={height > width}
        />
      </AbsoluteFill>
    );
  }

  const lineHeight = layout === 'kinetic' ? size * 1.14 : size * 1.24;
  const offsets = [-0.07, 0.055, -0.025, 0.08];
  const scales = [0.7, 1.16, 0.82, 0.68];

  return (
    <AbsoluteFill
      style={{
        opacity: exit,
        justifyContent: 'center',
        alignItems: layout === 'left' ? 'flex-start' : 'center',
        paddingLeft: layout === 'left' ? width * 0.14 : 0,
        transform:`scale(${camera})`,
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
        {lines.map((line, index) => {
          const kinetic = layout === 'kinetic';
          const lineSize = kinetic
            ? size * scales[index % 4]
            : layout === 'left'
              ? size * (index === 0 ? 1.05 : 0.86)
              : size * (index === 0 ? 1 : 0.82);
          const lineOffset = kinetic ? width * offsets[index % 4] : 0;
          return (
            <div
              key={index}
              style={{
                height: kinetic ? lineHeight : lineHeight,
                display: 'flex',
                alignItems: 'center',
                justifyContent: layout === 'left' ? 'flex-start' : 'center',
                transform: `translateX(${lineOffset}px)`,
              }}
            >
              <AnimatedLine
                text={line}
                size={lineSize}
                weight={weight}
                color={color}
                accent={accent}
                accentText={keyword}
                emphasis={scene.emphasis}
                motion={motion}
                align={layout === 'left' ? 'left' : 'center'}
                delayFrames={index * 6}
                gradient={Boolean(scene.gradient)}
                maxWidth={width * 0.86}
              />
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- root component ---------------- */

const Composite:React.FC<{scene:Scene; config:Content; index:number; muteMedia?:boolean}> = ({scene,config,index,muteMedia})=>{
  const {width,height}=useVideoConfig();
  const direction=productionSettings(config.production).artDirection;
  if(canDirectVisuals(config)&&scene.visual?.kind&&scene.visual.forText===scene.text){
    const style=visualStyleFor(config,scene),specialized=style.id==='stardust'&&scene.visual.domain==='language'&&width>height&&['opening','tokenize','incremental','buildup','context','candidates','sampling','corpus','training','paths','verification','evidence','boundary','recap','process','compare','constellation','layers'].includes(scene.visual.kind);
    return <AbsoluteFill style={{background:style.background}}><SceneLayers layers={scene.layers || []} text={scene.text} duration={scene.duration} muteMedia={muteMedia} behind/>{!scene.hideText&&(scene.visual.recipe&&style.id==='chronicle'?<ChronicleMotion scene={scene} visual={scene.visual} style={style} title={config.title || ''}/>:scene.visual.recipe?<StyleMotion scene={scene} visual={scene.visual} style={style} title={config.title || ''}/>:['gilded','harmonic'].includes(style.id)?<ReferenceStyles scene={scene} visual={scene.visual} style={style} title={config.title || ''}/>:specialized?<DirectedInformation scene={scene} visual={scene.visual} title={config.title || ''}/>:<DirectedStoryboard scene={scene} visual={scene.visual} style={style} title={config.title || ''}/>)}<SceneLayers layers={scene.layers || []} text={scene.text} duration={scene.duration} muteMedia={muteMedia} behind={false}/></AbsoluteFill>;
  }
  if(direction!=='follow')return <AbsoluteFill>{!scene.hideText&&<ArtDirection scene={scene} title={config.title || ''} direction={direction} index={index} count={config.scenes.length}/>}<SceneLayers layers={scene.layers || []} text={scene.text} duration={scene.duration} muteMedia={muteMedia} behind/><SceneLayers layers={scene.layers || []} text={scene.text} duration={scene.duration} muteMedia={muteMedia} behind={false}/></AbsoluteFill>;
  return <AbsoluteFill style={{backgroundColor:scene.background || config.background || '#080a09'}}>
    <Background texture={config.texture !== false} width={width} height={height}/>
    <SceneLayers layers={scene.layers || []} text={scene.text} duration={scene.duration} muteMedia={muteMedia} behind/>
    {!scene.hideText && (scene.effect ? <AdaptiveEffects scene={{...scene,effect:scene.effect}} title={config.title} accent={scene.accent || config.accent || '#d8ff3e'} textColor={config.textColor || '#f5f3ed'}/> : <SceneView scene={scene} config={config}/>)}
    <SceneLayers layers={scene.layers || []} text={scene.text} duration={scene.duration} muteMedia={muteMedia} behind={false}/>
  </AbsoluteFill>;
};
const SceneTransition:React.FC<{scene:Scene; previous?:Scene; config:Content; index:number}> = ({scene,previous,config,index})=>{
  const frame=useCurrentFrame();
  const {fps,width}=useVideoConfig();
  const length=Math.max(1,Math.round(Math.min(scene.transitionDuration ?? .5,scene.duration)*fps));
  const transitioning=previous && scene.transition && scene.transition !== 'cut' && frame<length;
  const progress=interpolate(frame,[0,length],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp',easing:Easing.out(Easing.cubic)});
  return <AbsoluteFill>
    {transitioning && <AbsoluteFill style={{transform:scene.transition==='push' ? `translateX(${-progress*width*.2}px)` : undefined,opacity:scene.transition==='push' ? 1-progress : 1}}>
      <Freeze frame={Math.max(0,Math.round(previous.duration*fps)-9)}><Composite scene={previous} config={config} index={index-1} muteMedia/></Freeze>
    </AbsoluteFill>}
    <AbsoluteFill style={{opacity:transitioning && ['fade','push'].includes(scene.transition || '') ? progress : 1,
      transform:transitioning && scene.transition==='push' ? `translateX(${(1-progress)*width*.16}px)` : undefined,
      clipPath:transitioning && scene.transition==='paper-wipe' ? `inset(0 ${(1-progress)*100}% 0 0)` : undefined}}>
      <Composite scene={scene} config={config} index={index}/>
    </AbsoluteFill>
    {transitioning && scene.transition==='paper-wipe' && <TransitionPaper progress={progress}/>}
  </AbsoluteFill>;
};

export const BlackText: React.FC<Content> = (props) => {
  const { fps } = useVideoConfig();
  props=React.useMemo(()=>directVisuals(props),[props]);
  if (props.reference30) return <ReferenceReplica timeline={props.reference30}/>;
  const scenes = props.scenes ?? [];
  const production=productionSettings(props.production),soundEvents=buildSoundEvents(props,fps),windows=narrationWindows(props,fps);
  let cursor = 0;
  return (
    <AbsoluteFill style={{ backgroundColor: props.background ?? '#080a09' }}>
      {props.audio ? <Audio src={staticFile(props.audio)} volume={production.duckMusic?(f=>musicGainAtFrame(f,windows,props.audioVolume ?? 1)):(props.audioVolume ?? 1)} /> : null}
      {soundEvents.map((event,index)=><Sequence key={'sfx-'+index} from={event.frame} durationInFrames={Math.max(1,Math.min(Math.ceil(.8*fps),scenes.reduce((sum,s)=>sum+Math.round(s.duration*fps),0)-event.frame))} layout="none"><Audio src={staticFile('production-sounds/'+event.kind+'.wav')} volume={event.gain}/></Sequence>)}
      {scenes.map((scene, index) => {
        const animate=(value:Scene,number:number):Scene=>({...value,motion:value.motion || referenceMotion(value.layout || 'center',number),
          emphasis:value.emphasis || (number%4===0 ? 'frame' : number%3===0 ? 'underline' : 'none')});
        const durationInFrames = Math.max(1, Math.round(Number(scene.duration) * fps));
        const from = cursor;
        cursor += durationInFrames;
        return (
          <Sequence key={index} from={from} durationInFrames={durationInFrames} layout="none" name={`场景 ${index + 1}`}>
            <SceneTransition index={index} scene={animate(scene,index)} previous={index>0 ? animate(scenes[index-1],index-1) : undefined} config={props}/>
            {scene.captions?.length ? <SubtitleTrack cues={scene.captions} editorial={scene.effect?.kind.startsWith('info_')} theme={canDirectVisuals(props)&&scene.visual?.kind?visualStyleFor(props,scene):undefined}/> : null}
            {scene.voice && <Audio src={staticFile(scene.voice.src)}/>}
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
