import {Composition, type CalculateMetadataFunction} from 'remotion';
import type {ComponentProps} from 'react';
import {LineDifferential87LDemo} from './compositions/LineDifferential87LDemo';
import {AutonomousExplainer} from './compositions/AutonomousExplainer';
import {HighVoltageLife} from './HighVoltageLife';
import currentVideo from './generated/current-video.json';
import {NaturalBirdDemo} from './compositions/NaturalBirdDemo';
import {PowerJourney} from './compositions/PowerJourney';
import {SF6BreakerScene} from './examples/sf6-v2/SF6BreakerScene';
import {SF6Principle15} from './compositions/SF6Principle15';
import {CoronaRain} from './compositions/CoronaRain';
import coronaRain from './generated/corona-rain.json';
import {WindPowerPreview} from './compositions/WindPowerPreview';
import {Wind100} from './compositions/Wind100';

const explainerMetadata: CalculateMetadataFunction<ComponentProps<typeof AutonomousExplainer>> = ({props}) => {
  const {durationInFrames, fps, width, height} = props.project ?? currentVideo;
  return {durationInFrames, fps, width, height};
};

export const RemotionRoot = () => {
  return (
    <>
      <Composition id="HVL-WIND-100" component={Wind100} defaultProps={{}} durationInFrames={3000} fps={30} width={1080} height={1920}/>
      <Composition id="HVL-WIND-POWER-PREVIEW" component={WindPowerPreview} durationInFrames={540} fps={30} width={1080} height={1920}/>
      <Composition id="HVL-CORONA-RAIN" component={CoronaRain} durationInFrames={coronaRain.durationInFrames} fps={30} width={1080} height={1920}/>
      <Composition id="HVL-SF6-PRINCIPLE-15S" component={SF6Principle15} durationInFrames={450} fps={30} width={1080} height={1920}/>
      <Composition id="HVL-SF6-V2-REFERENCE" component={SF6BreakerScene} durationInFrames={540} fps={30} width={1080} height={1920}/>
      <Composition id="HVL-POWER-JOURNEY-15S" component={PowerJourney} durationInFrames={450} fps={30} width={1080} height={1920}/>
      <Composition id="HVL-NATURAL-BIRD-15S" component={NaturalBirdDemo} durationInFrames={450} fps={30} width={1080} height={1920}/>
      <Composition id="HVL-MOTION-PREVIEW" component={AutonomousExplainer} defaultProps={{motionPreview: true}} durationInFrames={520} fps={30} width={1080} height={1920} />
      <Composition
        id="HIGH-VOLTAGE-LIFE"
        component={HighVoltageLife}
        durationInFrames={150}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="HV-LIFE-87L-DEMO"
        component={LineDifferential87LDemo}
        durationInFrames={450}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="HVL-AUTONOMOUS-EXPLAINER"
        component={AutonomousExplainer}
        calculateMetadata={explainerMetadata}
        durationInFrames={currentVideo.durationInFrames}
        fps={currentVideo.fps}
        width={currentVideo.width}
        height={currentVideo.height}
      />
    </>
  );
};
