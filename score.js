// score.js — Original 20-second Shinkai-inspired felt-piano, harp & twilight bell score
// Key: D major / B minor (nostalgic coastal anime palette), 96 BPM (1 bar = 2.5 s, 8 bars = 20.0 s).
// Follows papercraft/references/sound.md section 8: warm felt piano leading, gentle register,
// harp flourishes at the train crossing & twilight turn, soft resonant arrival bells as lights come on.

// D major / B minor nostalgic progression (8 bars = 20.0 s at 96 BPM):
// Bar 1 (0.0-2.5s):  Dmaj7   — Awakening, sunlight on flat map -> pop-up wave
// Bar 2 (2.5-5.0s):  A/C#    — Hero steps onto the coastal slope
// Bar 3 (5.0-7.5s):  Bm7     — Approaching the crossing, sunlight warms
// Bar 4 (7.5-10.0s): Gmaj7   — Golden hour, crossing gates lower, Enoden arrives
// Bar 5 (10.0-12.5s): D/F#   — Kataware-doki, train glides past the hero
// Bar 6 (12.5-15.0s): Em7    — Gates rise, twilight deepens into violet-blue
// Bar 7 (15.0-17.5s): Gmaj7->A7sus4 — Streetlamps & vending machine catch warm light
// Bar 8 (17.5-20.0s): Dmaj9  — Blue hour coastal crane-out, serene resolution

const BAR = 2.5; // seconds per 4-beat bar at 96 BPM

export const SCORE = {
  bpm: 96,
  gain: 0.62,
  dry: 0.84,
  wet: 0.38,
  reverbDuration: 2.8,
  seed: 42,
  startOffset: 0.15,
  fadeIn: 0.35,
  fadeOut: 1.4,
  bars: [
    // Bar 1: Dmaj7 — airy open voicings
    {
      beats: 4,
      chord: [50, 57, 61, 66],
      bass: [[0, 38, 0.28], [2, 45, 0.18]],
      melody: [[0.5, 66, 0.22], [1.5, 69, 0.24], [3.0, 66, 0.20]],
    },
    // Bar 2: A/C# — bright downward bass motion
    {
      beats: 4,
      chord: [49, 57, 61, 64],
      bass: [[0, 37, 0.28], [2, 45, 0.18]],
      melody: [[0, 64, 0.24], [1.5, 66, 0.22], [2.5, 69, 0.25], [3.5, 64, 0.19]],
    },
    // Bar 3: Bm7 — tender longing as hero nears crossing
    {
      beats: 4,
      chord: [47, 54, 57, 62],
      bass: [[0, 35, 0.29], [2, 42, 0.19]],
      melody: [[0, 66, 0.25], [1.5, 62, 0.22], [2.5, 64, 0.23], [3.5, 66, 0.24]],
    },
    // Bar 4: Gmaj7 — golden hour swell as train enters
    {
      beats: 4,
      chord: [43, 50, 54, 59],
      bass: [[0, 31, 0.30], [2, 43, 0.20]],
      melody: [[0, 71, 0.27], [1.0, 69, 0.24], [2.0, 66, 0.25], [3.0, 64, 0.22]],
    },
    // Bar 5: D/F# — Kataware-doki glow, train passing
    {
      beats: 4,
      chord: [42, 50, 57, 62],
      bass: [[0, 30, 0.29], [2, 42, 0.19]],
      melody: [[0, 66, 0.26], [1.5, 69, 0.27], [2.5, 73, 0.26], [3.5, 71, 0.22]],
    },
    // Bar 6: Em7 — gates rise, violet twilight
    {
      beats: 4,
      chord: [40, 47, 55, 59],
      bass: [[0, 28, 0.28], [2, 40, 0.18]],
      melody: [[0, 69, 0.24], [1.5, 67, 0.23], [2.5, 66, 0.22], [3.5, 64, 0.21]],
    },
    // Bar 7: Gmaj7 -> A7sus4 — lamps catching on
    {
      beats: 4,
      chord: [43, 50, 57, 62],
      bass: [[0, 31, 0.27], [2, 33, 0.28]],
      melody: [[0, 62, 0.23], [1.0, 64, 0.24], [2.0, 66, 0.26], [3.0, 69, 0.25]],
    },
    // Bar 8: Dmaj9 — blue hour resolution
    {
      beats: 4,
      chord: [50, 57, 61, 64],
      bass: [[0, 38, 0.28], [2, 45, 0.16]],
      melody: [[0, 66, 0.24], [2.0, 62, 0.20]],
    },
  ],
  // Sparkling harp arpeggios at signature moments (pop-up bloom, train crossing, twilight reveal)
  flourishes: [
    { t: 1.35, notes: [62, 66, 69, 74], step: 0.085, vel: 0.13, pan: -0.25 },
    { t: 7.75, notes: [59, 62, 66, 69, 71], step: 0.08, vel: 0.15, pan: 0.2 },
    { t: 13.85, notes: [62, 64, 66, 69, 74], step: 0.095, vel: 0.14, pan: -0.15 },
  ],
  // Subtle warm twilight bells when streetlights, vending machine & lighthouse illuminate
  bells: [
    { t: 14.3, midi: 74, vel: 0.11, pan: 0.3, dur: 3.4 },
    { t: 15.6, midi: 78, vel: 0.10, pan: -0.25, dur: 3.6 },
    { t: 17.6, midi: 81, vel: 0.12, pan: 0.05, dur: 4.0 },
  ],
  // Extra expressive high piano echoes (gentle, warm, sparse)
  notes: [
    { t: BAR * 3 + 0.2, midi: 74, vel: 0.14, pan: -0.2, kind: 'piano' },
    { t: BAR * 4 + 1.8, midi: 76, vel: 0.15, pan: 0.25, kind: 'piano' },
    { t: BAR * 7 + 1.1, midi: 74, vel: 0.13, pan: 0.0, kind: 'piano' },
  ],
};
