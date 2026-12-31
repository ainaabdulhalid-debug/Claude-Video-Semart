import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, interpolate, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {C} from './theme';
import {Big, Clip, Confetti, Flash, Plate, SafeBox, SafeGuide, Scrim, usePop, Watermark} from './ui';

export const RECAP_TOTAL = 1350; // 45s @30fps. 120 BPM = 15 frames per beat; every cut sits on a beat.
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

type Shot = {src: string; at: number; dur: number; photo?: boolean; w?: number; h?: number; rot?: number};
type Chapter = {at: number; dur: number; month: string; l1: string; l2: string; shots: Shot[]};
const P = (src: string, at: number, dur: number, rot = -2, w = 940, h = 842): Shot => ({src, at, dur, photo: true, rot, w, h});
const V = (src: string, at: number, dur: number): Shot => ({src, at, dur});

const CH: Chapter[] = [
  {at: 150, dur: 120, month: 'FEB', l1: 'SESI ONBOARDING', l2: 'COHORT 1', shots: [P('feb1', 0, 30), P('feb2', 30, 45, 2), P('feb3', 75, 45, -2, 980, 549)]},
  {at: 270, dur: 135, month: 'APR', l1: 'KELAS BISNES', l2: 'MENGURUS\nDUNIA BISNES', shots: [V('r_apr1', 0, 75), P('apr', 75, 30, 2), V('r_apr2', 105, 30)]},
  {at: 405, dur: 75, month: 'MEI', l1: 'KELAS TIKTOK', l2: 'VIDEO CONTENT\nCREATION', shots: [V('r_mei1', 0, 30), V('r_mei2', 30, 45)]},
  {at: 480, dur: 120, month: 'MEI', l1: 'KE PENTAS DUNIA', l2: 'WORLD SUMMIT\nAWARDS 2025', shots: [V('r_wsa', 0, 120)]},
  {at: 600, dur: 105, month: 'SEP', l1: 'KELAS DIGITAL', l2: 'AI & IKLAN ONLINE', shots: [V('r_sep', 0, 45), P('sep1', 45, 30), P('sep2', 75, 30, 2)]},
  {at: 705, dur: 120, month: 'OKT', l1: 'TURUN PADANG', l2: 'JUMPA USAHAWAN', shots: [P('okt1', 0, 45), P('okt2', 45, 45, 2), P('okt3', 90, 30)]},
  {at: 825, dur: 45, month: 'NOV', l1: 'SHAPING IMPACT', l2: 'BERSAMA SEEDLAB', shots: [V('r_seed', 0, 45)]},
  {at: 870, dur: 135, month: 'NOV', l1: 'SESI ONBOARDING', l2: 'COHORT 2', shots: [P('c2a', 0, 45), P('c2b', 45, 30, 2), V('s3a', 75, 30), P('c2c', 105, 30)]},
];
const T = {title: 75, montage: 1005, count: 1080, cheer: 1155, end: 1215};

const Card: React.FC<{src: string; w: number; h: number; rot: number; dur: number; top?: number; dir?: number; enter?: number}> = ({src, w, h, rot, dur, top = 650, dir = 1, enter = 11}) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [0, enter], [0, 1], {...cl, easing: Easing.out(Easing.back(1.2))});
  const z = interpolate(f, [0, dur], [1.02, 1.1], cl);
  return <div style={{position: 'absolute', left: (1080 - w) / 2, top, width: w, height: h, boxSizing: 'border-box', border: `14px solid ${C.white}`, borderRadius: 14, overflow: 'hidden', background: C.deep, boxShadow: '0 26px 70px rgba(0,0,0,.5)', transform: `translateX(${(1 - p) * 900 * dir}px) rotate(${rot + (1 - p) * 10 * dir}deg)`}}>
    <Img src={staticFile(`clips/p_${src}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${z})`}} />
  </div>;
};
const Blur: React.FC<{src: string}> = ({src}) => <AbsoluteFill style={{overflow: 'hidden', background: C.deep}}>
  <Img src={staticFile(`clips/p_${src}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: 'scale(1.2)', filter: 'blur(38px) brightness(.6)'}} />
  <AbsoluteFill style={{background: `${C.teal}55`}} />
</AbsoluteFill>;


const ShotView: React.FC<{s: Shot; i: number}> = ({s, i}) => s.photo
  ? <><Blur src={s.src} /><Card src={s.src} w={s.w!} h={s.h!} rot={s.rot!} dur={s.dur} top={s.h! < 700 ? 760 : 650} dir={i % 2 ? -1 : 1} /></>
  : <><Clip src={s.src} dur={s.dur} /><Scrim o={0.85} />{s.src === 'r_wsa' && <AbsoluteFill style={{background: `linear-gradient(180deg, transparent 74%, ${C.deep} 87%)`}} />}</>;

const Chapter: React.FC<{c: Chapter; i: number}> = ({c, i}) => {
  const f = useCurrentFrame();
  const flip = interpolate(f, [2, 13], [-90, 0], {...cl, easing: Easing.out(Easing.back(1.7))});
  const prog = interpolate(f, [4, 20], [Math.max(0, i - 1), i], {...cl, easing: Easing.inOut(Easing.cubic)}) / (CH.length - 1);
  const size = c.l2.includes('\n') ? 54 : c.l2.length > 13 ? 62 : 96;
  return <AbsoluteFill>
    {c.shots.map((s, k) => <Sequence key={k} from={s.at} durationInFrames={s.dur}><ShotView s={s} i={k} /></Sequence>)}
    <Flash color={i % 2 ? C.white : C.teal} />
    <SafeBox>
      <div style={{width: 800, display: 'flex', alignItems: 'center', gap: 26, height: 224}}>
        <div style={{width: 196, height: 212, flexShrink: 0, borderRadius: 22, overflow: 'hidden', background: C.white, boxShadow: '0 16px 44px rgba(0,0,0,.4)', transform: `perspective(700px) rotateX(${flip}deg) rotate(-4deg)`, transformOrigin: 'top', textAlign: 'center', fontFamily: 'Anton'}}>
          <div style={{background: C.red, color: C.white, fontSize: 36, lineHeight: '62px', letterSpacing: 2}}>2026</div>
          <div style={{color: C.deep, fontSize: 98, lineHeight: '146px'}}>{c.month}</div>
        </div>
        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'flex-start'}}>
          <Plate bg={C.white} color={C.red} size={42} delay={5} rot={-2}>{c.l1}</Plate>
          <Plate bg={C.teal} color={C.white} size={size} delay={9} rot={-2} style={{marginTop: 8, marginLeft: -4}}><span style={{whiteSpace: 'pre'}}>{c.l2}</span></Plate>
        </div>
      </div>
      <div style={{position: 'relative', width: 760, height: 34, marginTop: 34}}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 13, height: 8, borderRadius: 4, background: 'rgba(255,255,255,.4)'}} />
        <div style={{position: 'absolute', left: 0, top: 13, height: 8, borderRadius: 4, background: C.lime, width: `${prog * 100}%`}} />
        {CH.map((_, k) => {
          const on = k / (CH.length - 1) <= prog + 0.001; const cur = k === i && f > 16; const d = cur ? 34 : 20;
          return <div key={k} style={{position: 'absolute', left: `calc(${(k / (CH.length - 1)) * 100}% - ${d / 2}px)`, top: 17 - d / 2, width: d, height: d, borderRadius: d, boxSizing: 'border-box', background: on ? C.lime : C.white, border: cur ? `6px solid ${C.white}` : undefined}} />;
        })}
      </div>
    </SafeBox>
  </AbsoluteFill>;
};

/** Word-by-word caption. Times come from the transcript (see transcript.md), in ms from the start of the source clip. */
const QUOTE = [
  {text: 'Kalau', startMs: 0}, {text: 'tak', startMs: 140}, {text: 'kenal,', startMs: 360},
  {text: 'maka', startMs: 720}, {text: 'tak', startMs: 1000}, {text: 'cinta,', startMs: 1100},
  {text: 'betul', startMs: 1460}, {text: 'tak?', startMs: 1660},
];
const Quote = () => {
  const f = useCurrentFrame(); const ms = (f / 30) * 1000;
  return <div style={{position: 'absolute', left: 90, width: 850, top: 1190, textAlign: 'center', fontFamily: 'OpenSans', fontWeight: 800, fontSize: 58, lineHeight: 1.3}}>
    <span style={{background: 'rgba(4,64,62,.88)', padding: '8px 22px', borderRadius: 18, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone'}}>
      {QUOTE.map((w, i) => {
        const on = ms >= w.startMs; const cur = on && (i === QUOTE.length - 1 || ms < QUOTE[i + 1].startMs);
        return <span key={i} style={{color: cur ? C.lime : C.white, opacity: on ? 1 : 0.35}}>{w.text}{i < QUOTE.length - 1 ? ' ' : ''}</span>;
      })}
    </span>
  </div>;
};

const Winner = () => {
  const s = usePop(0, 10, 200);
  return <><Confetti n={80} /><Flash color={C.lime} />
    <div style={{position: 'absolute', left: 140, width: 800, top: 1085, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 22}}>
        <svg width={120} height={120} viewBox="0 0 64 64" style={{transform: `scale(${s}) rotate(${(1 - s) * -60}deg)`, filter: 'drop-shadow(0 8px 16px rgba(0,0,0,.45))'}}>
          <path d="M18 8h28v14c0 10-6 16-14 16s-14-6-14-16z" fill="#FFC933" /><path d="M18 12H8c0 10 4 15 12 16M46 12h10c0 10-4 15-12 16" fill="none" stroke="#FFC933" strokeWidth="4" /><path d="M29 37h6v9h-6zM20 46h24v9H20z" fill="#FFC933" /><path d="M32 13l2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z" fill={C.red} />
        </svg>
        <Big text="PEMENANG" size={150} delay={2} />
      </div>
      <Plate bg={C.red} color={C.white} size={56} delay={10} style={{marginTop: -6}}>BUSINESS &amp; COMMERCE</Plate>
    </div></>;
};

const PILE: [string, number][] = [['feb2', -4], ['okt1', 5], ['sep1', -3], ['c2c', 4], ['m5', -2]];
const Hook = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{background: `linear-gradient(180deg, ${C.teal}, ${C.deep})`}}>
    {PILE.map(([s, r], i) => <Sequence key={s} from={i * 15 - (i === 0 ? 20 : 0)}><Card src={s} w={940} h={842} rot={r} dur={90} dir={i % 2 ? -1 : 1} enter={8} /></Sequence>)}
    <SafeBox>
      <Plate bg={C.white} color={C.red} size={62} delay={-30}>IMBAS KEMBALI</Plate>
      <div style={{marginTop: -4, transform: `scale(${1 + 0.05 * Math.max(0, 1 - (f % 15) / 6)})`}}><Big text="SEMART 2026" size={150} delay={-30} /></div>
    </SafeBox>
  </AbsoluteFill>;
};

const Title = () => <AbsoluteFill>
  <Clip src="s2b" dur={75} /><Scrim o={1} /><AbsoluteFill style={{background: `${C.deep}66`}} /><Confetti n={60} /><Flash />
  <SafeBox style={{justifyContent: 'center', paddingBottom: 120}}>
    <Plate bg={C.red} color={C.white} size={64} delay={1}>SETAHUN BERSAMA</Plate>
    <Big text="USAHAWAN" size={168} delay={4} stagger={0.8} />
    <div style={{marginTop: -24}}><Big text="KITA!" size={168} delay={10} stagger={0.8} /></div>
  </SafeBox>
</AbsoluteFill>;

const M: [string, string][] = [['m1', 'BELAJAR'], ['m2', 'BERTANYA'], ['m3', 'MENCUBA'], ['m4', 'KETAWA'], ['m5', 'SAMA-SAMA!']];
const Montage = () => <AbsoluteFill>{M.map(([s, w], i) => <Sequence key={s} from={i * 15} durationInFrames={15}>
  <Blur src={s} /><Card src={s} w={940} h={842} rot={i % 2 ? 2 : -2} dur={15} dir={i % 2 ? -1 : 1} enter={5} />
  <SafeBox style={{paddingTop: 70}}><Plate bg={i % 2 ? C.teal : C.white} color={i % 2 ? C.white : C.red} size={i === 4 ? 128 : 140} delay={-4} rot={i % 2 ? 3 : -3}>{w}</Plate></SafeBox>
</Sequence>)}</AbsoluteFill>;

const Num: React.FC<{n: string; w: string}> = ({n, w}) => {
  const s = usePop(0, 9, 230);
  return <SafeBox style={{paddingTop: 60}}>
    <div style={{fontFamily: 'Anton', fontSize: 320, lineHeight: 1.12, color: C.white, transform: `scale(${2 - s}) rotate(-4deg) skewX(-10deg)`, opacity: Math.min(1, s * 2), textShadow: '0 12px 40px rgba(0,0,0,.45)'}}>{n}</div>
    <Plate bg={C.red} color={C.white} size={62} delay={2} style={{marginTop: -20}}>{w}</Plate>
  </SafeBox>;
};
const Countdown = () => <AbsoluteFill>
  <Clip src="hook" dur={75} to={1.12} /><Scrim o={0.7} />
  <Sequence from={10} durationInFrames={24}><Num n="1" w="SATU…" /></Sequence>
  <Sequence from={34} durationInFrames={20}><Num n="2" w="DUA…" /></Sequence>
  <Sequence from={54} durationInFrames={21}><Num n="3" w="TIGA!" /></Sequence>
</AbsoluteFill>;
const Cheer = () => <AbsoluteFill>
  <Clip src="cheer" dur={60} from={1.02} to={1.1} /><Scrim o={0.85} /><Confetti n={90} /><Flash />
  <SafeBox style={{paddingTop: 10}}><Big text="TERIMA KASIH" size={136} delay={2} stagger={0.8} /><Plate bg={C.white} color={C.red} size={76} delay={9}>SEMUA USAHAWAN!</Plate></SafeBox>
</AbsoluteFill>;

const End = () => {
  const f = useCurrentFrame(); const a = usePop(24, 14, 150);
  const wipe = interpolate(f, [0, 12], [-30, 130], {...cl, easing: Easing.out(Easing.cubic)});
  return <AbsoluteFill>
    <Clip src="cheer" dur={135} from={1.1} to={1.1} punch={false} />
    <AbsoluteFill style={{background: `linear-gradient(180deg, ${C.teal}, ${C.deep})`, clipPath: `polygon(0 0, ${wipe + 20}% 0, ${wipe - 10}% 100%, 0 100%)`}} />
    <Confetti delay={2} n={60} />
    <Sequence from={6}><Card src="group" w={860} h={505} rot={-2} dur={129} top={590} /></Sequence>
    <SafeBox>
      <Big text="SELAMAT" size={150} delay={4} /><Plate bg={C.white} color={C.red} size={80} delay={13} style={{marginTop: -8}}>TAHUN BARU 2027!</Plate>
    </SafeBox>
    <div style={{position: 'absolute', left: 0, width: 1080, top: 1142, display: 'flex', justifyContent: 'center', opacity: a, transform: `translateY(${(1 - a) * 50}px)`}}>
      <Img src={staticFile('brand/semart-logo.svg')} style={{height: 90, filter: 'brightness(0) invert(1)'}} /></div>
  </AbsoluteFill>;
};

const SFX: [string, number, number][] = [
  ...[0, 15, 30, 45, 60].map((t): [string, number, number] => ['click', t, .5]), ['riser', 40, .25],
  ['impact', 75, .6], ['pop', 79, .35], ['pop', 85, .35],
  ...CH.flatMap((c, i): [string, number, number][] => [['whoosh', c.at - (i === 1 ? 14 : 6), .45], ...(i === 1 ? [] : [['pop', c.at + 9, .4] as [string, number, number]]), ...(i > 1 ? [['tick', c.at + 18, .3] as [string, number, number]] : []), ...c.shots.slice(1).map((s): [string, number, number] => ['click', c.at + s.at, .45])]),
  ['impact', 510, .5], ['ding', 520, .45], ['printer', 752, .4], ['kaching', 772, .25],
  ...M.map((_, i): [string, number, number] => ['whoosh', T.montage + i * 15 - 6, .35]),
  ['pop', T.count + 10, .55], ['pop', T.count + 34, .6], ['pop', T.count + 54, .7], ['riser', T.count + 39, .3],
  ['impact', T.cheer, .7], ['whoosh', T.end - 6, .5], ['impact', T.end, .3], ['pop', T.end + 13, .4], ['kaching', T.end + 26, .22],
];

export const Recap: React.FC<{music: boolean; showSafeZone: boolean; track?: 'pop' | 'afro'}> = ({music, showSafeZone, track = 'pop'}) => <AbsoluteFill style={{background: C.deep}}>
  <Sequence durationInFrames={75}><Hook /></Sequence>
  <Sequence from={T.title} durationInFrames={75}><Title /></Sequence>
  {CH.map((c, i) => <Sequence key={i} from={c.at} durationInFrames={c.dur}><Chapter c={c} i={i} /></Sequence>)}
  <Sequence from={270} durationInFrames={75}><Quote /></Sequence>
  <Sequence from={510} durationInFrames={90}><Winner /></Sequence>
  <Sequence from={T.montage} durationInFrames={75}><Montage /></Sequence>
  <Sequence from={T.count} durationInFrames={75}><Countdown /></Sequence>
  <Sequence from={T.cheer} durationInFrames={60}><Cheer /></Sequence>
  <Sequence from={T.end} durationInFrames={135}><End /></Sequence>
  <Sequence durationInFrames={T.end}><Watermark /></Sequence>

  {/* Real room audio: the April quote, the May applause, then the countdown and cheer. */}
  <Sequence from={270} durationInFrames={75}><Audio src={staticFile('clips/r_apr1.mp4')} volume={(f) => interpolate(f, [0, 1, 58, 72], [0, 1.5, 1.5, 0], cl)} /></Sequence>
  <Sequence from={435} durationInFrames={45}><Audio src={staticFile('clips/r_mei2.mp4')} volume={(f) => interpolate(f, [0, 5, 35, 45], [0, .5, .5, 0], cl)} /></Sequence>
  <Sequence from={T.count} durationInFrames={165}><Audio src={staticFile('clips/hook.mp4')} volume={(f) => interpolate(f, [0, 4, 75, 80, 140, 165], [0, 1.6, 1.6, 1, .8, 0], cl)} /></Sequence>
  {music && <Audio src={staticFile(`sfx/music-recap-${track}.wav`)} volume={(f) => interpolate(f, [0, 74, 76, 256, 268, 328, 345, 1079, 1081, 1154, 1156], [.4, .4, .55, .55, .07, .07, .55, .55, .4, .4, .6], cl)} />}
  {SFX.map(([n, at, v], i) => <Sequence key={i} from={at} durationInFrames={60}><Audio src={staticFile(`sfx/${n}.wav`)} volume={v} /></Sequence>)}
  {showSafeZone && <SafeGuide />}
</AbsoluteFill>;
