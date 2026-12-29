# BeSemart Kelantan – reel onboarding Cohort 2

Reel 30s, 1080×1920, 30fps, dibina dengan Remotion.

```
npm install
bash scripts/cut_clips.sh <folder IMG_*.MOV>   # potong klip dari rakaman 4K
npm run sfx                                    # jana muzik + SFX (asal, tiada sampel luar)
npm run render                                 # out/*.mp4 (dengan muzik & tanpa muzik)
npm run studio                                 # sunting; hidupkan showSafeZone untuk lihat garisan
```

- Teks & masa: `src/Reel.tsx`. Warna & safe zone: `src/theme.ts`.
- Safe zone (gabungan TikTok + IG Reels): x 65–940, y 270–1248.
- Transkrip: `transcript.md`. Rakaman asal tidak disimpan dalam repo.
