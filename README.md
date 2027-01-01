# BeSemart Kelantan – reel onboarding Cohort 2

Reel 30s, 1080×1920, 30fps, dibina dengan Remotion.

```
npm install
bash scripts/cut_clips.sh <folder IMG_*.MOV>   # potong klip dari rakaman 4K
npm run sfx                                    # jana muzik + SFX (asal, tiada sampel luar)
npm run render                                 # out/*.mp4 (dengan muzik & tanpa muzik)
npm run studio                                 # sunting; hidupkan showSafeZone untuk lihat garisan
```

## Recap semart 2026 (45s)

```
bash scripts/cut_clips.sh <folder IMG_*.MOV Cohort 2>
bash scripts/cut_recap.sh <folder klip & foto recap 2026>
bash scripts/render.sh Recap2026 semart-recap-2026
```

- Jalan cerita: sambungan poster tahun baru (resit 2027) → imbas kembali 2026 → "resit kenangan". Mesin 3D: `public/brand/pos-*.webp`, dari `poster/scene.py`.
- Teks & masa: `src/Recap.tsx`. Muzik asal: `scripts/make_recap_music.py` (prop `track`: `pop` atau `afro`).
- Hanya media yang dirakam pada 2026 digunakan; logo penaja dikeluarkan melalui crop.

## Nota

- Teks & masa reel onboarding: `src/Reel.tsx`. Warna & safe zone: `src/theme.ts`.
- Safe zone (gabungan TikTok + IG Reels): x 65–940, y 270–1248.
- Transkrip: `transcript.md`. Rakaman asal tidak disimpan dalam repo.
