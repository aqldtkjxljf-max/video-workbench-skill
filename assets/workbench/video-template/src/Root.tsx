import React from 'react';
import { Composition } from 'remotion';
import { BlackText, Content } from './BlackText';
import defaultContent from '../content.json';
import motionLibrary from '../motion-library-demo.json';

const SIZES: Record<string, [number, number]> = {
  '16:9': [1920, 1080],
  '9:16': [1080, 1920],
  '1:1': [1080, 1080],
};

export const RemotionRoot: React.FC = () => {
  return (
    <><Composition
      id="BlackText"
      component={BlackText}
      fps={30}
      width={1920}
      height={1080}
      durationInFrames={Math.round(
        defaultContent.scenes.reduce((sum, scene) => sum + Math.round(scene.duration * 30), 0),
      )}
      defaultProps={defaultContent as Content}
      calculateMetadata={({ props }) => {
        const content = props as unknown as Content;
        if (content.reference30) return {fps:30,width:1920,height:1080,durationInFrames:(content.reference30.clipEnd ?? 900)-(content.reference30.clipStart || 0)};
        const fps = Number(content.fps) || 30;
        const [width, height] = SIZES[content.ratio ?? '16:9'] ?? SIZES['16:9'];
        const seconds = (content.scenes ?? []).reduce(
          (sum, scene) => sum + Math.max(1, Math.round((Number(scene.duration) || 0) * fps)),
          0,
        );
        return {
          fps,
          width,
          height,
          durationInFrames: Math.max(1, seconds),
        };
      }}
    /><Composition id="EffectLibrary" component={BlackText} fps={30} width={1920} height={1080}
      durationInFrames={motionLibrary.scenes.reduce((sum,scene)=>sum+Math.round(scene.duration*30),0)}
      defaultProps={motionLibrary as unknown as Content}/></>
  );
};
