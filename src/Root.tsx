import {Composition} from 'remotion';
import {Reel, TOTAL} from './Reel';
export const Root = () => (
  <Composition id="Reel" component={Reel} width={1080} height={1920} fps={30} durationInFrames={TOTAL}
    defaultProps={{music: true, showSafeZone: false}} />
);
