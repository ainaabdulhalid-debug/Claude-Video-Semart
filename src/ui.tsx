import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, OffthreadVideo, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, SAFE} from './theme';

export const usePop = (delay = 0, damping = 13, stiffness = 190) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig();
  return spring({frame: f - delay, fps, config: {damping, stiffness, mass: 0.7}});
};
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export const Clip: React.FC<{src: string; dur: number; from?: number; to?: number; volume?: number; punch?: boolean}> =
({src, dur, from = 1, to = 1.07, volume = 0, punch = true}) => {
  const f = useCurrentFrame();
  const z = interpolate(f, [0, dur], [from, to], cl);
  const p = punch ? interpolate(f, [0, 7], [0.12, 0], {...cl, easing: Easing.out(Easing.cubic)}) : 0;
  return <AbsoluteFill style={{overflow: 'hidden', background: C.deep}}>
    <OffthreadVideo src={staticFile(`clips/${src}.mp4`)} muted={volume === 0} volume={volume}
      style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${z + p})`, filter: p > 0.01 ? `blur(${p * 60}px)` : undefined}} />
  </AbsoluteFill>;
};

export const Scrim: React.FC<{o?: number}> = ({o = 0.78}) =>
  <AbsoluteFill style={{background: `linear-gradient(180deg, rgba(4,64,62,${o}) 0%, rgba(4,64,62,${o * 0.8}) 26%, rgba(4,64,62,0) 50%)`}} />;

export const Flash: React.FC<{color?: string}> = ({color = '#fff'}) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{background: color, opacity: interpolate(f, [0, 6], [0.75, 0], cl)}} />;
};

/** Slanted plate, echoing the BeSemart poster. */
export const Plate: React.FC<{children: React.ReactNode; bg: string; color: string; size: number; delay?: number; from?: 'l' | 'r'; rot?: number; style?: React.CSSProperties}> =
({children, bg, color, size, delay = 0, from = 'l', rot = -3, style}) => {
  const f = useCurrentFrame() - delay;
  const w = interpolate(f, [0, 9], [0, 1], {...cl, easing: Easing.out(Easing.exp)});
  const t = interpolate(f, [4, 13], [40, 0], {...cl, easing: Easing.out(Easing.back(1.6))});
  return <div style={{position: 'relative', display: 'inline-block', transform: `rotate(${rot}deg)`, padding: `${size * 0.2}px ${size * 0.5}px`, visibility: f < 0 ? 'hidden' : 'visible', ...style}}>
    <div style={{position: 'absolute', inset: 0, background: bg, transform: `skewX(-12deg) scaleX(${w})`, transformOrigin: from === 'l' ? 'left' : 'right', boxShadow: '0 12px 34px rgba(0,0,0,.28)'}} />
    <div style={{position: 'relative', fontFamily: 'Anton', fontSize: size, lineHeight: 1.2, color, whiteSpace: 'nowrap', transform: `translateY(${t}px) skewX(-10deg)`, opacity: interpolate(f, [4, 8], [0, 1], cl)}}>{children}</div>
  </div>;
};

/** Big headline: letters spring in one by one. No overflow masks, so slanted glyphs never crop. */
export const Big: React.FC<{text: string; size: number; delay?: number; color?: string; stagger?: number; rot?: number}> =
({text, size, delay = 0, color = C.white, stagger = 1.2, rot = -3}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig();
  return <div style={{fontFamily: 'Anton', fontSize: size, lineHeight: 1.16, color, whiteSpace: 'pre', transform: `rotate(${rot}deg) skewX(-10deg)`, textShadow: '0 8px 26px rgba(0,0,0,.45)'}}>
    {[...text].map((c, i) => {
      const s = spring({frame: f - delay - i * stagger, fps, config: {damping: 12, stiffness: 200, mass: 0.6}});
      return <span key={i} style={{display: 'inline-block', opacity: Math.min(1, s * 2), transform: `translateY(${(1 - s) * 90}px) scale(${0.5 + s * 0.5})`}}>{c === ' ' ? '\u00a0' : c}</span>;
    })}
  </div>;
};

/** Header watermark: centred on the full 1080px frame, near the top edge (above the strict safe zone, by request). */
export const Watermark = () => <div style={{position: 'absolute', top: 70, left: 0, width: 1080, display: 'flex', justifyContent: 'center', opacity: 0.55}}>
  <Img src={staticFile('brand/semart-logo.svg')} style={{height: 46, transform: 'translateX(2px)', filter: 'brightness(0) invert(1)'}} />
</div>;

export const SafeBox: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) =>
  <div style={{position: 'absolute', top: SAFE.top + 8, height: SAFE.bottom - SAFE.top - 8, left: 140, width: 800, display: 'flex', flexDirection: 'column', alignItems: 'center', ...style}}>{children}</div>;

export const Confetti: React.FC<{delay?: number; n?: number}> = ({delay = 0, n = 70}) => {
  const f = useCurrentFrame() - delay; if (f < 0) return null;
  const r = (i: number, k: number) => {const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x);};
  const cols = [C.teal, C.red, C.white, C.lime, '#FFC933'];
  return <AbsoluteFill>{Array.from({length: n}, (_, i) => {
    const left = i % 2 === 0; const t = f / 30;
    const vx = (left ? 1 : -1) * (250 + r(i, 1) * 850), vy = -(1100 + r(i, 2) * 1100);
    const x = (left ? -20 : 1100) + vx * t * (1 - t * 0.12), y = 1350 + vy * t + 950 * t * t;
    const s = 12 + r(i, 3) * 18;
    return <div key={i} style={{position: 'absolute', left: x, top: y, width: s, height: s * (i % 3 ? 0.55 : 1), borderRadius: i % 5 ? 2 : 50, background: cols[i % 5], transform: `rotate(${f * (6 + r(i, 4) * 14)}deg) scaleY(${Math.cos(f * 0.25 + i)})`}} />;
  })}</AbsoluteFill>;
};

export const Icon: React.FC<{kind: number; size?: number}> = ({kind, size = 84}) => {
  const p = {fill: 'none', stroke: C.white, strokeWidth: 5, strokeLinecap: 'round', strokeLinejoin: 'round'} as const;
  return <svg width={size} height={size} viewBox="0 0 64 64">
    {kind === 0 && <g {...p}><path d="M18 20V6h28v14" /><rect x="14" y="20" width="36" height="38" rx="5" /><path d="M22 30h20v10H22zM24 49h.1M32 49h.1M40 49h.1" /></g>}
    {kind === 1 && <g {...p}><path d="M26 34V12a5 5 0 0 1 10 0v18l12 3c4 1 5 4 4 8l-3 12a7 7 0 0 1-7 5H32c-3 0-5-1-7-4L14 40c-3-5 3-8 6-5z" /></g>}
    {kind === 2 && <g {...p}><rect x="6" y="9" width="52" height="36" rx="4" /><path d="M18 36v-8M28 36V20M38 36v-6M48 36V17M24 56h16" /></g>}
    {kind === 3 && <g {...p}><circle cx="22" cy="20" r="9" /><circle cx="46" cy="25" r="7" /><path d="M6 54c0-12 7-18 16-18s16 6 16 18M42 39c9-1 15 5 15 15" /></g>}
  </svg>;
};

export const SafeGuide = () => <AbsoluteFill style={{pointerEvents: 'none'}}>
  <div style={{position: 'absolute', left: SAFE.left, top: SAFE.top, width: SAFE.right - SAFE.left, height: SAFE.bottom - SAFE.top, border: '4px dashed yellow'}} />
</AbsoluteFill>;
