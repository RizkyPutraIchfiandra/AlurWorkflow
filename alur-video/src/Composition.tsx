import {Fragment} from 'react';
import {loadFont} from '@remotion/fonts';
import {Audio} from '@remotion/media';
import {linearTiming, TransitionSeries} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {AbsoluteFill, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {C, FPS, TOTAL_FRAMES} from './theme';
import {SceneApprove, SceneDesign, SceneFinance, SceneForm, SceneIntro, SceneOutro, SceneProblem, SceneReport, SceneRevision, SceneRule} from './scenes';

await Promise.all([
  loadFont({
    family: 'Inter',
    url: staticFile('fonts/inter-latin-wght-normal.woff2'),
    weight: '100 900',
  }),
]);

const DURATIONS = [936, 1296, 1536, 1944, 2448, 1536, 1500, 1536, 816, 1068];
const TRANSITION = 24;
const STARTS = DURATIONS.reduce<number[]>((acc, d, i) => {
  acc.push(i === 0 ? 0 : acc[i - 1] + DURATIONS[i - 1] - TRANSITION);
  return acc;
}, []);
const VOICEOVERS = [
  '01-intro',
  '02-problem',
  '03-form',
  '04-rule',
  '05-approve',
  '06-revision',
  '07-finance',
  '08-design',
  '09-report',
  '10-outro',
];
const SCENES = [
  SceneIntro,
  SceneProblem,
  SceneForm,
  SceneRule,
  SceneApprove,
  SceneRevision,
  SceneFinance,
  SceneDesign,
  SceneReport,
  SceneOutro,
];

const SFX: {src: string; frame: number; volume: number}[] = [
  ...STARTS.map((s) => ({src: 'audio/whoosh.mp3', frame: s, volume: 0.28})),
  {src: 'audio/switch.mp3', frame: STARTS[2] + 6.3 * FPS, volume: 0.24},
  {src: 'audio/mouse-click.mp3', frame: STARTS[2] + 10.55 * FPS, volume: 0.34},
  {src: 'audio/switch.mp3', frame: STARTS[3] + 6.0 * FPS, volume: 0.28},
  {src: 'audio/ding.mp3', frame: STARTS[3] + 7.0 * FPS, volume: 0.3},
  {src: 'audio/ding.mp3', frame: STARTS[4] + 3.2 * FPS, volume: 0.42},
  {src: 'audio/ding.mp3', frame: STARTS[4] + 9.2 * FPS, volume: 0.42},
  {src: 'audio/ding.mp3', frame: STARTS[4] + 15.0 * FPS, volume: 0.46},
  {src: 'audio/mouse-click.mp3', frame: STARTS[5] + 3.0 * FPS, volume: 0.38},
  {src: 'audio/whoosh.mp3', frame: STARTS[5] + 3.1 * FPS, volume: 0.2},
  {src: 'audio/page-turn.mp3', frame: STARTS[5] + 7.7 * FPS, volume: 0.32},
  {src: 'audio/ding.mp3', frame: STARTS[6] + 1.05 * FPS, volume: 0.36},
  {src: 'audio/switch.mp3', frame: STARTS[6] + 8.8 * FPS, volume: 0.28},
  {src: 'audio/switch.mp3', frame: STARTS[7] + 3.8 * FPS, volume: 0.26},
  {src: 'audio/mouse-click.mp3', frame: STARTS[7] + 10.35 * FPS, volume: 0.4},
  {src: 'audio/ding.mp3', frame: STARTS[7] + 10.9 * FPS, volume: 0.4},
  {src: 'audio/mouse-click.mp3', frame: STARTS[8] + 4.35 * FPS, volume: 0.38},
  {src: 'audio/mouse-click.mp3', frame: STARTS[8] + 4.95 * FPS, volume: 0.38},
  {src: 'audio/ding.mp3', frame: STARTS[9] + 4.0 * FPS, volume: 0.36},
];

export const AlurVideo = () => {
  const frame = useCurrentFrame();
  const musicVolume = interpolate(
    frame,
    [0, FPS * 1.3, TOTAL_FRAMES - FPS * 2.6, TOTAL_FRAMES],
    [0, 0.17, 0.17, 0],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
  );
  return (
    <AbsoluteFill style={{background: C.base}}>
      <TransitionSeries>
        {SCENES.map((Scene, i) => (
          <Fragment key={i}>
            {i > 0 && (
              <TransitionSeries.Transition
                presentation={fade()}
                timing={linearTiming({durationInFrames: TRANSITION})}
              />
            )}
            <TransitionSeries.Sequence
              name={`${i + 1}. ${VOICEOVERS[i]}`}
              durationInFrames={DURATIONS[i]}
            >
              <Scene />
            </TransitionSeries.Sequence>
          </Fragment>
        ))}
      </TransitionSeries>

      <Audio src={staticFile('audio/background.mp3')} volume={musicVolume} />
      {VOICEOVERS.map((name, i) => (
        <Audio
          key={name}
          src={staticFile(`voiceover/${name}.mp3`)}
          from={STARTS[i] + 30}
          volume={1}
        />
      ))}
      {SFX.map((sfx, i) => (
        <Audio
          key={`sfx-${i}`}
          src={staticFile(sfx.src)}
          from={sfx.frame}
          volume={sfx.volume}
        />
      ))}
    </AbsoluteFill>
  );
};
