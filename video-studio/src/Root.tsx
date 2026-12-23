import React from 'react';
import { Composition } from 'remotion';
import { VeloceCute3DVideo } from './VeloceCute3DVideo';
import { DEFAULT_EPISODE_PROPS } from './types';

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="VeloceCute3D"
      component={VeloceCute3DVideo}
      durationInFrames={540}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={DEFAULT_EPISODE_PROPS}
    />
  );
};
