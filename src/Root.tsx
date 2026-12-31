import {Composition} from 'remotion';
import {Recap, RECAP_TOTAL} from './Recap';
import {Reel, TOTAL} from './Reel';
const props = {width: 1080, height: 1920, fps: 30, defaultProps: {music: true, showSafeZone: false}};
export const Root = () => <>
  <Composition id="Reel" component={Reel} durationInFrames={TOTAL} {...props} />
  <Composition id="Recap2026" component={Recap} durationInFrames={RECAP_TOTAL} {...props} />
</>;
