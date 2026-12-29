import {Config} from '@remotion/cli/config';
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(92);
Config.setColorSpace('bt709');
if (process.env.CHROME_BIN) Config.setBrowserExecutable(process.env.CHROME_BIN);
