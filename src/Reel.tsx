import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, interpolate, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {C} from './theme';
import {Big, Clip, Confetti, Flash, Icon, Plate, SafeBox, SafeGuide, Scrim, usePop, Watermark} from './ui';

export const TOTAL = 900; // 30s @30fps. 120 BPM = 15 frames per beat; every cut sits on a beat.
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const T = {hook: 0, cheer: 75, title: 150, steps: 210, montage: 570, done: 690, end: 795};

const Count: React.FC<{n: string; word: string}> = ({n, word}) => {
  const s = usePop(0, 9, 230);
  return <SafeBox style={{justifyContent: 'flex-start', paddingTop: 100}}>
    <div style={{fontFamily: 'Anton', fontSize: 320, lineHeight: 1.12, color: C.white, transform: `scale(${2 - s}) rotate(-4deg) skewX(-10deg)`, opacity: Math.min(1, s * 2), textShadow: '0 12px 40px rgba(0,0,0,.45)'}}>{n}</div>
    <Plate bg={C.red} color={C.white} size={62} delay={2} style={{marginTop: -20}}>{word}</Plate>
  </SafeBox>;
};

const Hook = () => <AbsoluteFill>
  <Clip src="hook" dur={75} to={1.12} punch={false} />
  <Scrim o={0.62} />
  <SafeBox style={{paddingTop: 10}}><Plate bg={C.teal} color={C.white} size={46} delay={-30} rot={0}>BESEMART KELANTAN · COHORT 2</Plate></SafeBox>
  <Sequence from={10} durationInFrames={24}><Count n="1" word="SATU…" /></Sequence>
  <Sequence from={34} durationInFrames={20}><Count n="2" word="DUA…" /></Sequence>
  <Sequence from={54} durationInFrames={21}><Count n="3" word="TIGA!" /></Sequence>
</AbsoluteFill>;

const Cheer = () => <AbsoluteFill>
  <Clip src="cheer" dur={75} from={1.02} to={1.1} />
  <Scrim /><Confetti /><Flash />
  <SafeBox style={{paddingTop: 20}}>
    <Plate bg={C.white} color={C.red} size={72} delay={2}>COHORT 2</Plate>
    <Big text="SELESAI" size={190} delay={5} />
    <div style={{marginTop: -30}}><Big text="ONBOARDING!" size={142} delay={12} stagger={0.8} /></div>
  </SafeBox>
</AbsoluteFill>;

const Title = () => <AbsoluteFill>
  <Clip src="title" dur={60} />
  <Scrim /><Flash color={C.teal} />
  <SafeBox style={{paddingTop: 0}}>
    <Big text="PROGRAM" size={100} delay={1} stagger={0.6} />
    <div style={{marginTop: -14}}><Big text="BESEMART 2.0" size={146} delay={4} stagger={0.6} /></div>
    <Plate bg={C.red} color={C.white} size={66} delay={8} style={{marginTop: 12}}>SESI ONBOARDING COHORT 2</Plate>
    <Plate bg={C.teal} color={C.white} size={46} delay={13} from="r" style={{marginTop: 6}}>KELANTAN · NOV 2026</Plate>
  </SafeBox>
</AbsoluteFill>;

const STEPS = [
  {cut: 30, a: 's1a', b: 's1b', l1: 'TERIMA', l2: 'PERANTI POS'},
  {cut: 45, a: 's2a', b: 's2b', l1: 'KENAL FUNGSI', l2: '& BUTANG'},
  {cut: 45, a: 's3a', b: 's3b', l1: 'BELAJAR GUNA', l2: 'DASHBOARD'},
  {cut: 45, a: 's4b', b: 's4a', l1: 'BIMBINGAN TERUS DARI', l2: 'TEAM SEMART'},
];
const Step: React.FC<{i: number}> = ({i}) => {
  const s = STEPS[i]; const f = useCurrentFrame(); const pop = usePop(3, 11, 210);
  const x = interpolate(f, [0, 10], [i % 2 ? 260 : -260, 0], {...cl, easing: Easing.out(Easing.back(1.3))});
  const o = interpolate(f, [0, 5], [0, 1], cl);
  return <AbsoluteFill>
    <Sequence durationInFrames={s.cut}><Clip src={s.a} dur={s.cut} /></Sequence>
    <Sequence from={s.cut} durationInFrames={90 - s.cut}><Clip src={s.b} dur={90 - s.cut} /></Sequence>
    <Scrim o={0.7} />
    <SafeBox>
      <Plate bg={C.white} color={C.red} size={40} delay={i === 0 ? 0 : -30} rot={0} style={{marginBottom: 14}}>SESI ONBOARDING COHORT 2</Plate>
      <div style={{display: 'flex', gap: 16, marginBottom: 18}}>
        {STEPS.map((_, k) => <div key={k} style={{width: 120, height: 14, borderRadius: 7, background: 'rgba(255,255,255,.35)', overflow: 'hidden'}}>
          <div style={{height: '100%', borderRadius: 7, background: C.white, width: `${k < i ? 100 : k > i ? 0 : interpolate(f, [0, 88], [0, 100], cl)}%`}} /></div>)}
      </div>
      <div style={{width: 740, boxSizing: 'border-box', background: C.teal, border: `5px solid ${C.white}`, borderRadius: 30, padding: '22px 36px', display: 'flex', alignItems: 'center', gap: 34, transform: `translateX(${x}px)`, opacity: o, boxShadow: '0 18px 50px rgba(0,0,0,.35)'}}>
        <div style={{position: 'relative', width: 150, height: 150, flexShrink: 0, borderRadius: 75, background: C.red, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop}) rotate(${(1 - pop) * -90}deg)`}}>
          <Icon kind={i} />
          <div style={{position: 'absolute', right: -14, top: -14, width: 62, height: 62, borderRadius: 31, background: C.white, color: C.red, fontFamily: 'Anton', fontSize: 40, lineHeight: '62px', textAlign: 'center'}}>{i + 1}</div>
        </div>
        <div style={{color: C.white, whiteSpace: 'nowrap'}}>
          <div style={{fontFamily: 'OpenSans', fontWeight: 800, fontSize: s.l1.length > 14 ? 34 : 40, lineHeight: 1.3}}>{s.l1}</div>
          <div style={{fontFamily: 'Anton', fontSize: 76, lineHeight: 1.25}}>{s.l2}</div>
        </div>
      </div>
    </SafeBox>
  </AbsoluteFill>;
};

const WORDS = ['SEMUA FOKUS', 'SEMUA TANYA', 'SEMUA CUBA', 'SEMUA SEMANGAT!'];
const MCLIPS = ['m4', 'm2', 'm3', 'm1'];
const Montage = () => <AbsoluteFill>
  {MCLIPS.map((c, i) => <Sequence key={c} from={i * 30} durationInFrames={30}>
    <Clip src={c} dur={30} /><Scrim />
    <SafeBox style={{paddingTop: 90}}><Plate bg={i % 2 ? C.teal : C.white} color={i % 2 ? C.white : C.red} size={i === 3 ? 92 : 104} from={i % 2 ? 'r' : 'l'} rot={i % 2 ? 3 : -3}>{WORDS[i]}</Plate></SafeBox>
  </Sequence>)}
</AbsoluteFill>;

const Done = () => {
  const f = useCurrentFrame();
  const p = interpolate(f, [4, 38], [0, 100], {...cl, easing: Easing.inOut(Easing.cubic)});
  const chk = usePop(39, 9, 220); const R = 130, L = 2 * Math.PI * R;
  return <AbsoluteFill>
    <Clip src="done" dur={105} from={1} to={1.08} /><Scrim o={0.85} />
    {f >= 39 && <Confetti delay={39} n={60} />}
    <SafeBox>
      <div style={{position: 'relative', width: 300, height: 300, margin: '-18px 0 -26px', transform: `scale(${0.84 + Math.sin(Math.min(1, chk) * Math.PI) * 0.12})`}}>
        <svg width={300} height={300} style={{position: 'absolute', transform: 'rotate(-90deg)'}}>
          <circle cx={150} cy={150} r={R} fill="rgba(4,64,62,.75)" stroke="rgba(255,255,255,.3)" strokeWidth={24} />
          <circle cx={150} cy={150} r={R} fill="none" stroke={p >= 100 ? C.lime : C.white} strokeWidth={24} strokeLinecap="round" strokeDasharray={L} strokeDashoffset={L * (1 - p / 100)} />
        </svg>
        <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Anton', fontSize: 88, color: C.white}}>
          {f < 39 ? `${Math.round(p)}%` : <svg width={150} height={150} viewBox="0 0 64 64" style={{transform: `scale(${chk})`}}><path d="M12 34l14 14 27-31" fill="none" stroke={C.lime} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" /></svg>}
        </div>
      </div>
      <div style={{marginTop: 16}}><Big text="SEMUA PESERTA" size={118} delay={10} stagger={0.8} /></div>
      <Plate bg={C.red} color={C.white} size={62} delay={40} style={{marginTop: 4}}>COHORT 2 SELESAI ONBOARDING</Plate>
    </SafeBox>
  </AbsoluteFill>;
};

const End = () => {
  const f = useCurrentFrame(); const a = usePop(26, 14, 150);
  const wipe = interpolate(f, [0, 12], [-30, 130], {...cl, easing: Easing.out(Easing.cubic)});
  return <AbsoluteFill>
    <Clip src="end" dur={105} punch={false} />
    <AbsoluteFill style={{background: `linear-gradient(180deg, ${C.teal}F2, ${C.deep}F2)`, clipPath: `polygon(0 0, ${wipe + 20}% 0, ${wipe - 10}% 100%, 0 100%)`}} />
    <Confetti delay={2} n={60} />
    <SafeBox style={{justifyContent: 'center', gap: 10}}>
      <Big text="TAHNIAH" size={210} delay={5} />
      <Plate bg={C.white} color={C.red} size={92} delay={14}>COHORT 2!</Plate>
      <div style={{marginTop: 44, fontFamily: 'OpenSans', fontWeight: 700, fontSize: 44, lineHeight: 1.4, color: C.white, textAlign: 'center', opacity: interpolate(f, [20, 28], [0, 1], cl)}}>Selamat maju jaya,<br />usahawan Kelantan</div>
      <div style={{marginTop: 60, display: 'flex', alignItems: 'center', gap: 50, transform: `translateY(${(1 - a) * 60}px)`, opacity: a}}>
        <Img src={staticFile('brand/semart-logo.svg')} style={{height: 100, filter: 'brightness(0) invert(1)'}} />
      </div>
    </SafeBox>
  </AbsoluteFill>;
};

const SFX: [string, number, number][] = [
  ['pop', 10, .55], ['pop', 34, .6], ['pop', 54, .7], ['riser', 40, .3],
  ['impact', 75, .75], ['whoosh', 144, .4], ['pop', 160, .35], ['pop', 164, .35],
  ...[0, 1, 2, 3].flatMap((i): [string, number, number][] => [['whoosh', 204 + i * 90, .45], ['pop', 214 + i * 90, .4], ['click', 210 + STEPS[i].cut + i * 90, .4]]),
  ['printer', 222, .28], ['click', 312, .4], ['click', 319, .4], ['kaching', 405, .22],
  ...[0, 1, 2, 3].map((i): [string, number, number] => ['whoosh', 564 + i * 30, .4]),
  ['riser', 693, .28], ...Array.from({length: 11}, (_, i): [string, number, number] => ['tick', 696 + i * 3, .2]),
  ['ding', 729, .5], ['whoosh', 789, .5], ['impact', 795, .3], ['pop', 809, .4], ['kaching', 822, .22],
];

export const Reel: React.FC<{music: boolean; showSafeZone: boolean}> = ({music, showSafeZone}) => <AbsoluteFill style={{background: C.deep}}>
  <Sequence from={T.hook} durationInFrames={75}><Hook /></Sequence>
  <Sequence from={T.cheer} durationInFrames={75}><Cheer /></Sequence>
  <Sequence from={T.title} durationInFrames={60}><Title /></Sequence>
  {STEPS.map((_, i) => <Sequence key={i} from={T.steps + i * 90} durationInFrames={90}><Step i={i} /></Sequence>)}
  <Sequence from={T.montage} durationInFrames={120}><Montage /></Sequence>
  <Sequence from={T.done} durationInFrames={105}><Done /></Sequence>
  <Sequence from={T.end} durationInFrames={105}><End /></Sequence>

  {/* Watermark until the end card, which carries the full logo. */}
  <Sequence durationInFrames={T.end}><Watermark /></Sequence>

  {/* Real room audio: the count and the cheer run continuously under the picture cut. */}
  <Sequence durationInFrames={165}><Audio src={staticFile('clips/hook.mp4')} volume={(f) => interpolate(f, [0, 4, 75, 80, 140, 165], [0, 1.6, 1.6, 1, .8, 0], cl)} /></Sequence>
  <Sequence from={T.done} durationInFrames={105}><Audio src={staticFile('clips/done.mp4')} volume={(f) => interpolate(f, [0, 8, 90, 105], [0, .7, .7, 0], cl)} /></Sequence>
  {music && <Audio src={staticFile('sfx/music.wav')} volume={(f) => interpolate(f, [0, 74, 76, 690, 700, 780, 795], [.35, .35, .5, .5, .4, .4, .55], cl)} />}
  {SFX.map(([n, at, v], i) => <Sequence key={i} from={at} durationInFrames={60}><Audio src={staticFile(`sfx/${n}.wav`)} volume={v} /></Sequence>)}
  {showSafeZone && <SafeGuide />}
</AbsoluteFill>;
