import {loadFont} from '@remotion/fonts';
import {staticFile} from 'remotion';
loadFont({family: 'Anton', url: staticFile('fonts/Anton.ttf')});
loadFont({family: 'OpenSans', url: staticFile('fonts/OpenSans-Bold.ttf'), weight: '700'});
loadFont({family: 'OpenSans', url: staticFile('fonts/OpenSans-ExtraBold.ttf'), weight: '800'});
export const C = {teal: '#00A19C', deep: '#04403E', red: '#E3211C', white: '#FFFFFF', lime: '#B6F03C'};
// Intersection of TikTok (right rail, caption) and IG Reels (14% top, 35% bottom, 6% side) safe areas on 1080x1920.
export const SAFE = {top: 270, bottom: 1248, left: 65, right: 940};
