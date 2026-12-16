import {Composition} from 'remotion';
import {AlurVideo} from './Composition';
import {FPS, TOTAL_FRAMES} from './theme';

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="AlurVideo"
      component={AlurVideo}
      durationInFrames={TOTAL_FRAMES}
      fps={FPS}
      width={3840}
      height={2160}
    />
  );
};
