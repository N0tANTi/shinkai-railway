// scene.js — "Umikaze-ga-oka" (海風ヶ丘): Shinkai Anime Coastal Railway Pop-Up Film (9:16 Vertical Reel)
//
// PAPER SPEC
// BRIEF      Makoto Shinkai anime-inspired Japanese coastal railway town (Kamakura/Enoshima mood) in handcrafted
//            pop-up papercraft, 20-second vertical 9:16 film transitioning from bright summer noon -> golden hour ->
//            Kataware-doki twilight -> luminous blue hour with lights coming on. School-uniform paper doll hero
//            walks down the coastal slope, pauses at the railway crossing for a glowing 2-car Enoden train, then
//            crosses toward the seaside station overlooking the Pacific.
// SUBJECT    Kamakura-style seaside level crossing, retro Enoden 2-car train, unmanned coastal station, glowing
//            vending machine, hillside Japanese homes, vermilion torii, lighthouse, and towering Shinkai cumulus
//            cloud stacks rising from a printed cobalt-ocean paper sheet.
// STOCK      Cool-bright matte cardstock (#f4f7fc) with quiet fibre so Shinkai whites, cerulean sea & twilight
//            lavenders stay luminous instead of yellowing.
// PALETTE    Ground #ccd6d4 / #dad3c4; Pacific sea #48a4c9 -> #2f7db5 -> #225d94 with #f5f8fc foam; lead Enoden
//            pine-teal #3a7a5c & cream #f0e7cf; slate/teal/terracotta kawara roofs #4a5a75/#3d7080/#a95848;
//            hydrangeas #567ec2/#8273ba; sakura #e8a2b2; warm amber glow #ffc864; vending cyan #d8f4ff; ink #282c42.
// LIGHT      4-stage Shinkai progression via H.mixMood: summer noon (crisp sun, cobalt-violet shadow leak #3f6096) ->
//            golden hour (low peach sun, lilac fill) -> Kataware-doki (coral key, amethyst fill/leak) -> blue hour
//            (pale blue moon key, deep sapphire shadows, staggered warm lamps & glowing windows).
// LENS       26 deg vertical FOV (16:9 authored, 9:16 short-side matched via harness), pitch 41-50 deg, sharp band
//            tracked to hero + crossing/station landmark, foreground blurred hydrangeas/pines along bottom edge.
// FORMAT     1080x1920 (9:16 vertical Reel), 30 fps, 20.0 s, hero & crossing/train kept in universal safe box.
// GROUND     Cobalt Pacific Ocean upper half (z < -12.5) with torn foam shore & wave slivers, concrete seawall,
//            curved railway ballast + ties + twin rails, curving Japanese asphalt slope road with white markings &
//            yellow crossing hazard box, hillside yards & stone walks.
// LAYOUT     Coastal road curves down from foreground (+z) through the level crossing (x=-2.5, z=-8.5) to the sea;
//            Enoden track sweeps left-to-right beside the seawall; unmanned station on right (+9.5, -10.4), torii
//            on left bluff (-13, +0.5), vending machine (+2.6, -2.6), lighthouse on far-left headland (-15, -24).
// MOTION     autoOpen: false; sweeping flat-to-3D reveal waves (0.2-2.6 s) + local hero wake-up pops; deterministic
//            hero walk, animated crossing barriers & blinking crimson lamps, 2-car Enoden gliding along track curve,
//            continuous single-take crane/truck/orbit camera checked with checkContinuity().
// LIFE       Drifting summer sakura petals, crossing coastal seagulls (flock), golden/blue-hour sea-breeze light
//            motes & twilight fireflies over the seawall, soft daytime cloud shadows.
// TYPES      boxFold (Japanese houses), prismFold (Enoden cars, vending machine, lighthouse), platform (station),
//            cross/half-cross (pines, sakura, utility poles, stone lantern), stack (Shinkai cloud banks, waves),
//            custom hinged hero doll (~14 cards, zero clipping), custom animated crossing posts.
// SOUND      Original 20s Shinkai felt-piano + harp + twilight bell score (score.js) + warm paper flaps & quiet steps.
// BANNED     No countryside example imports, no glossy sheen, no sky/horizon void, no straight ruler edges, no hero
//            card clipping, no idle static holds > 3s.
// QA         9:16 stills at t = 0.2, 1.8, 4.8, 9.8, 12.6, 16.5, 19.2 s (--safe all + clean), hero close-up, key diag,
//            measure.py check, final 20s 1080x1920 30fps MP4 with --audio & --verify-frames 6.

import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { polarCameraPos, checkContinuity } from 'papercraft/lib/paper-motion.js';
import { renderScoreOffline, FeltPianoPlayer } from 'papercraft/lib/paper-music.js';
import { createHarness } from './harness.js';
import {
  C, buildHeroDoll, buildEnodenTrain, buildCrossingPost, buildStation,
  buildJapaneseHouse, buildVendingMachine, buildUtilityPole, buildToriiGate,
  buildStoneLantern, buildLighthouse, buildCloudBank, makeFloraFactories,
  buildPowerLines, buildSeaShimmer, buildSkyMagic,
} from './pieces.js';
import { SCORE } from './score.js';

const FILM_LEN = 20.0;
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;

// ---- Geometry curves of the coastal railway world ----
// Gently curving railway running left-to-right along the Pacific seawall
const railZ = (x) => -8.6 + Math.sin(x * 0.055 + 0.3) * 1.1 + Math.sin(x * 0.11 - 0.5) * 0.35;
const railAngle = (x) => Math.atan2(railZ(x + 0.5) - railZ(x - 0.5), 1.0);
// Seawall & shoreline just behind the tracks
const shoreZ = (x) => railZ(x) - 4.3 + Math.sin(x * 0.08 + 1.2) * 0.6;
// Curving coastal Japanese slope road coming from foreground (+z) straight through the crossing at x ≈ -2.5
const roadX = (z) => -2.5 + (z + 8.6) * -0.14 + Math.sin(z * 0.14 + 0.6) * 1.35 + Math.sin(z * 0.24 - 0.9) * 0.65;
const CROSS_X = roadX(-8.6);
const CROSS_Z = railZ(CROSS_X);

// ---- 4-Stage Shinkai Lighting Moods ----
const SHINKAI_MOODS = {
  // Stage 1: Crisp Summer Noon (the base 'day' light set in createHarness below)
  golden: {
    key: '#ffae6c', ki: 3.35, dir: [-0.90, 0.36, 0.42],
    fill: '#9aa8dc', fi: 0.95,
    sky: '#ffd7b8', skyG: '#6e6a8a', si: 0.52,
    leak: '#6c497c', wrap: 0.34, glow: 0.68, lamp: 1.4,
    post: {
      exposure: 0.88, tint: [1.04, 0.98, 0.99], saturation: 1.04, greenDesat: 0.22,
      haze: '#eba692', hazeStart: 30, hazeEnd: 92, hazeAmount: 0.34,
      vignette: 0.06, vignetteColor: '#2a1d3e', shadowTint: '#2b2450',
    },
  },
  kataware: {
    // Signature Makoto Shinkai "Kataware-doki" (逢魔时刻): coral-peach sun + rich violet-amethyst shadows
    key: '#ff8e7a', ki: 2.75, dir: [-0.92, 0.26, 0.34],
    fill: '#7e66bc', fi: 1.25,
    sky: '#b58cd2', skyG: '#4d3e72', si: 0.82,
    leak: '#4b3b82', wrap: 0.38, glow: 1.32, lamp: 5.0,
    post: {
      exposure: 0.94, tint: [1.03, 0.95, 1.03], saturation: 1.06, greenDesat: 0.20,
      haze: '#c480a2', hazeStart: 24, hazeEnd: 82, hazeAmount: 0.44,
      vignette: 0.11, vignetteColor: '#1d1438', shadowTint: '#24205c',
    },
  },
  night: {
    // Luminous Shinkai Blue Hour & Lights Coming On (华灯初上)
    key: '#a4c8ff', ki: 1.75, dir: [-0.72, 0.58, 0.48],
    fill: '#607ed4', fi: 0.92,
    sky: '#3658ba', skyG: '#1e284c', si: 0.92,
    leak: '#1e3482', wrap: 0.42, glow: 1.95, lamp: 7.8,
    post: {
      exposure: 0.99, tint: [0.97, 0.98, 1.05], saturation: 1.14, greenDesat: 0.16,
      haze: '#182c66', hazeStart: 22, hazeEnd: 78, hazeAmount: 0.52,
      vignette: 0.11, vignetteColor: '#0c1434', shadowTint: '#142258', shadowLift: 0.04,
    },
  },
};

// ---- Create 3D Papercraft Harness ----
const H = createHarness({
  ground: C.ground,
  stock: C.stock,
  aspect: '9:16',
  autoOpen: false,
  roam: true,
  crossTurn: 34,
  play: false,
  bounds: { x0: -62, x1: 62, z0: -68, z1: 48 },
  view: { pitch: 46, dist: 52, target: [-1.5, 1.5, -5.5], fov: 26, closer: 1.32 },
  subject: [CROSS_X, CROSS_Z + 2],
  light: {
    // Shinkai Summer Noon: bright warm sunlit key + cool sky fill + clear cobalt-indigo shadows
    key: '#fff0d4', keyIntensity: 3.1, keyDir: [-0.75, 0.92, 0.56],
    fill: '#b4d0f2', fillIntensity: 0.92,
    sky: '#dceeff', ground: '#8c9eb4', skyIntensity: 0.55,
    leak: '#3f6298', softness: 0.26, maxPenumbra: 1.35, shadowExtent: 52,
  },
  lens: {
    haze: '#b8d6f0', hazeStart: 38, hazeEnd: 105, hazeAmount: 0.28,
    focusBand: 0.34, ramp: 0.32, maxBlur: 15,
    tint: [1.0, 1.0, 1.01], saturation: 1.02, greenDesat: 0.24, exposure: 0.85, contrast: 1.15, vignette: 0.03,
  },
  moods: SHINKAI_MOODS,
});

// ---- 1. Printed Ground Sheet: Pacific Ocean + Seawall + Coastal Railway + Curving Hillside Road ----
H.printGround(({ g, ppu, X, Z, rnd, washes, torn, band, ribbon, bandOf, line, drifts }) => {
  // Subtle watercolour coastal land base washes (south of shore)
  washes([C.groundWarm, C.ground, '#c4d0c8', '#d5d8d2']);

  // Hillside coastal grass terraces flanking the slope road
  const leftHill = [[-62, -6], [roadX(-6) - 4.2, -6], [roadX(14) - 4.2, 14], [roadX(44) - 5, 44], [-62, 44]];
  const rightHill = [[roadX(-6) + 4.2, -6], [62, -6], [62, 44], [roadX(44) + 5, 44], [roadX(14) + 4.2, 14]];
  torn(leftHill, P2.rgba(C.groundGrass, 0.55), 'rgba(244,247,252,0.55)');
  torn(rightHill, P2.rgba('#a9bc98', 0.50), 'rgba(244,247,252,0.55)');

  // --- THE PACIFIC OCEAN (Shinkai cobalt-cerulean sea, upper half of 9:16 frame) ---
  const seaPoly = (zOff) => {
    const pts = [];
    for (let x = -64; x <= 64; x += 2.5) pts.push([x, shoreZ(x) + zOff]);
    pts.push([64, -70], [-64, -70]);
    return pts;
  };
  // Sandy/concrete coastal edge & torn cream sea-foam shore
  torn(seaPoly(1.1), '#e7e2d4', 'rgba(255,252,244,0.75)');
  torn(seaPoly(0.0), C.seaShallow, 'rgba(245,250,255,0.85)');
  torn(seaPoly(-4.6), C.seaMid, 'rgba(220,242,255,0.40)');
  torn(seaPoly(-14.0), C.seaDeep, 'rgba(180,218,250,0.22)');

  // Shimmering white anime wave slivers & sparkling sea highlights
  g.lineCap = 'round';
  for (let k = 0; k < 560; k++) {
    const x = -58 + rnd() * 116;
    const zShore = shoreZ(x);
    const depth = rnd();
    const z = zShore - 0.9 - depth * 48;
    const len = (0.7 + rnd() * 1.9 + depth * 0.9) * ppu;
    const isFoam = depth < 0.14 || k % 4 === 0;
    g.strokeStyle = isFoam ? P2.rgba(C.foam, 0.85) : P2.rgba('#8fd2ec', 0.52);
    g.lineWidth = (isFoam ? 0.13 : 0.09) * ppu;
    g.beginPath();
    g.moveTo(X(x) - len / 2, Z(z));
    g.quadraticCurveTo(X(x), Z(z) - 0.12 * ppu, X(x) + len / 2, Z(z));
    g.stroke();
  }
  // Broken white surf line right along the coastal seawall
  g.strokeStyle = P2.rgba(C.foam, 0.88);
  g.lineWidth = 0.22 * ppu;
  g.setLineDash([1.6 * ppu, 0.9 * ppu]);
  g.beginPath();
  for (let x = -62; x <= 62; x += 1.5) {
    const fn = x === -62 ? 'moveTo' : 'lineTo';
    g[fn](X(x), Z(shoreZ(x) - 0.65));
  }
  g.stroke();
  g.setLineDash([]);

  // --- JAPANESE COASTAL SLOPE ROAD (drawn under crossing rails for authentic level-crossing join!) ---
  const roadPts = [];
  for (let z = -11.6; z <= 46; z += 1.2) roadPts.push([roadX(z), z]);
  torn(bandOf(roadPts, 3.0), C.asphaltEdge, 'rgba(248,250,252,0.75)');
  torn(bandOf(roadPts, 2.55), C.asphalt, 'rgba(235,240,246,0.35)');
  // White side edge lines along road (south of crossing)
  const southRoad = roadPts.filter(([, z]) => z > -6.4);
  for (const sd of [-2.18, 2.18]) {
    line(southRoad.map(([x, z]) => [x + sd, z]), 0.14, 'rgba(246,248,252,0.82)');
  }
  // White dashed center lane markings (south of crosswalk)
  g.strokeStyle = 'rgba(246,248,252,0.85)';
  g.lineWidth = 0.16 * ppu;
  g.setLineDash([1.4 * ppu, 1.4 * ppu]);
  g.beginPath();
  roadPts.filter(([, z]) => z > -2.5).forEach(([x, z], i) => (i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z))));
  g.stroke();
  g.setLineDash([]);

  // Iconic Japanese white diamond "crosswalk ahead" road stencils (◇) & concrete curb drainage grates!
  for (const dz of [1.6, 6.2]) {
    const cx = roadX(dz) - 1.05;
    g.save();
    g.translate(X(cx), Z(dz));
    g.strokeStyle = 'rgba(246,248,252,0.84)';
    g.lineWidth = 0.14 * ppu;
    g.beginPath();
    g.moveTo(0, -1.05 * ppu); g.lineTo(0.46 * ppu, 0); g.lineTo(0, 1.05 * ppu); g.lineTo(-0.46 * ppu, 0);
    g.closePath();
    g.stroke();
    g.restore();
  }
  for (let gz = -1.5; gz <= 18; gz += 4.5) {
    for (const side of [-2.42, 2.42]) {
      const gx = roadX(gz) + side;
      g.fillStyle = 'rgba(72, 78, 92, 0.55)';
      g.fillRect(X(gx) - 0.16 * ppu, Z(gz) - 0.36 * ppu, 0.32 * ppu, 0.72 * ppu);
    }
  }

  // Concrete seawall & seaside pedestrian promenade right behind the tracks
  const promPts = [];
  for (let x = -62; x <= 62; x += 2.0) promPts.push([x, railZ(x) - 2.9]);
  torn(bandOf(promPts, 1.55), '#d8dce0', 'rgba(248,250,252,0.65)');
  // Seawall coping stones
  line(promPts.map(([x, z]) => [x, z - 1.4]), 0.42, '#a8b0ba');

  // --- CURVED COASTAL RAILWAY TRACK (Ballast + Sleepers + Crossing Planks + Twin Steel Rails) ---
  const trackPts = [];
  for (let x = -62; x <= 62; x += 1.5) trackPts.push([x, railZ(x)]);
  torn(bandOf(trackPts, 1.95), C.ballast, 'rgba(244,242,236,0.55)');
  // Gravel speckles in ballast
  for (let k = 0; k < 420; k++) {
    const x = -56 + rnd() * 112, z = railZ(x) + (rnd() - 0.5) * 3.1;
    g.fillStyle = rnd() < 0.5 ? P2.rgba('#7f7b72', 0.45) : P2.rgba('#edeae2', 0.55);
    g.beginPath(); g.arc(X(x), Z(z), (0.06 + rnd() * 0.06) * ppu, 0, 7); g.fill();
  }
  // Wooden sleepers perpendicular to track curve
  g.strokeStyle = C.sleeper;
  g.lineWidth = 0.28 * ppu;
  g.lineCap = 'butt';
  for (let x = -60; x <= 60; x += 0.95) {
    if (Math.abs(x - CROSS_X) < 2.6) continue; // timber crossing deck sits here!
    const z = railZ(x), a = railAngle(x), nx = -Math.sin(a), nz = Math.cos(a);
    g.beginPath();
    g.moveTo(X(x - nx * 1.15), Z(z - nz * 1.15));
    g.lineTo(X(x + nx * 1.15), Z(z + nz * 1.15));
    g.stroke();
  }

  // Japanese Level Crossing (踏切) timber deck, yellow hazard border & white stop line + zebra crosswalk!
  g.save();
  g.translate(X(CROSS_X), Z(CROSS_Z));
  g.fillStyle = '#9e978e';
  g.fillRect(-2.7 * ppu, -1.7 * ppu, 5.4 * ppu, 3.4 * ppu);
  g.strokeStyle = '#e5be48';
  g.lineWidth = 0.20 * ppu;
  g.strokeRect(-2.65 * ppu, -1.65 * ppu, 5.3 * ppu, 3.3 * ppu);
  // Crisp white "STOP" bar & zebra pedestrian crossing right where hero waits
  g.fillStyle = 'rgba(248,250,254,0.92)';
  g.fillRect(-2.3 * ppu, 3.5 * ppu, 4.6 * ppu, 0.34 * ppu);
  for (let k = -2; k <= 2; k++) {
    g.fillRect((k * 0.9 - 0.24) * ppu, 4.3 * ppu, 0.48 * ppu, 1.45 * ppu);
  }
  g.restore();

  // Twin steel rails continuous right through the crossing deck!
  for (const off of [-0.68, 0.68]) {
    const rPts = trackPts.map(([x, z]) => {
      const a = railAngle(x);
      return [x - Math.sin(a) * off, z + Math.cos(a) * off];
    });
    line(rPts, 0.16, C.rail);
    line(rPts, 0.06, '#d0dae8'); // crisp metallic highlight
  }

  // Coastal footpath leading from crossing right to the unmanned station platform
  const walkToStation = [[CROSS_X + 1.5, CROSS_Z - 2.6], [2.5, railZ(2.5) - 2.8], [9.5, railZ(9.5) - 2.8]];
  torn(bandOf(walkToStation, 1.15), '#e4ded0', 'rgba(248,246,240,0.65)');

  // Gentle grass ticks & scattered fallen sakura petals on hillside yards
  drifts((px, py) => {
    const wz = H.bounds.z0 + py / ppu;
    if (wz < -7.5) return; // keep off the sea & tracks
    if (rnd() < 0.72) {
      g.strokeStyle = P2.rgba(rnd() < 0.5 ? '#6d8a68' : '#85a278', 0.65);
      g.lineWidth = 1.4;
      g.beginPath(); g.moveTo(px, py); g.lineTo(px + (rnd() - 0.5) * 3, py - 4 - rnd() * 4); g.stroke();
    } else {
      // Tiny fallen sakura petals & hydrangea dots
      g.fillStyle = rnd() < 0.55 ? 'rgba(242,188,202,0.8)' : 'rgba(130,164,224,0.75)';
      g.beginPath(); g.ellipse(px, py, 2.2, 1.4, rnd() * 3, 0, 7); g.fill();
    }
  }, { n: 6500 });
});

// ---- 2. World Landmarks & Grouped Coastal Dressing ----
const rnd = P2.rng(307);
const F = makeFloraFactories(rnd);

// Collect pop-up handles by reveal wave so the film choreographs clean flat -> 3D waves!
const WAVES = { slope: [], mid: [], sea: [], wake: [] };
const reg = (wave, h) => { if (Array.isArray(h)) WAVES[wave].push(...h); else WAVES[wave].push(h); return h; };

// --- Hero Schoolgirl Doll (starts on coastal slope, wakes up at 1.45 s) ---
const HERO_START = [roadX(10.8) + 0.3, 10.8];
const heroObj = buildHeroDoll(H);
const heroH = H.popup(null, null, {
  node: heroObj.node, x: HERO_START[0], z: HERO_START[1], yaw: Math.PI, height: H.heroHeight, level: true,
});
H.setHero(heroH, { stride: heroObj.stride, surface: () => 'path', steps: false }); // we record footsteps deterministically in our film stepper!

// --- Iconic Level Crossing (踏切) flanking the road at the tracks ---
const crossL = buildCrossingPost(H, { seed: 801, armDir: 1 });
const crossR = buildCrossingPost(H, { seed: 821, armDir: -1 });
const crossLH = reg('mid', H.popup(null, null, { node: crossL, x: CROSS_X - 3.3, z: CROSS_Z + 2.4, yaw: 0.08, height: 5.5 }));
const crossRH = reg('mid', H.popup(null, null, { node: crossR, x: CROSS_X + 3.3, z: CROSS_Z - 2.3, yaw: -0.06, height: 5.5 }));

// --- Retro 2-Car Enoden Coastal Train (always assembled, glides smoothly along railZ(x)!) ---
const enoden = buildEnodenTrain(H);
enoden.position.set(-55, 0.06, railZ(-55));
H.scene.add(enoden);
H.glowing(enoden);

// --- Unmanned Coastal Station ("海風ヶ丘") framed cleanly on the right-mid seaside ---
const stationX = 9.4, stationZ = railZ(stationX) - 2.3;
reg('sea', buildStation(H, stationX, stationZ, { yaw: -railAngle(stationX) }));
H.lamp(stationX - 1.6, 4.2, stationZ - 1.0, 1.25, 14);
H.lamp(stationX + 2.6, 4.2, stationZ - 1.0, 1.05, 13);

// --- Iconic Glowing Japanese Vending Machine right by the slope corner ---
const vmX = roadX(-1.6) + 4.1, vmZ = -1.6;
reg('mid', buildVendingMachine(H, vmX, vmZ, { yaw: -0.35 }));
H.lamp(vmX - 0.6, 2.2, vmZ + 1.4, 0.9, 10);

// --- Japanese Hillside Houses flanking the slope (left & right clusters, angled 18-32 deg so two faces show!) ---
const housePlacements = [
  // Left hillside cluster
  { x: roadX(2.5) - 7.8, z: 2.5, v: 0, yaw: 0.42, wave: 'mid' },
  { x: roadX(10.5) - 8.4, z: 10.5, v: 1, yaw: 0.34, wave: 'slope' },
  { x: roadX(17.5) - 8.8, z: 17.5, v: 2, yaw: 0.28, wave: 'slope' },
  { x: roadX(-2.8) - 13.5, z: -2.8, v: 3, yaw: 0.48, wave: 'mid' },
  // Right hillside cluster (cafe, coastal shops & traditional homes)
  { x: roadX(3.8) + 8.2, z: 3.8, v: 1, yaw: -0.38, wave: 'mid' },
  { x: roadX(11.8) + 8.6, z: 11.8, v: 0, yaw: -0.32, wave: 'slope' },
  { x: roadX(19.2) + 8.2, z: 19.2, v: 3, yaw: -0.25, wave: 'slope' },
  { x: 18.8, z: -2.5, v: 2, yaw: -0.45, wave: 'mid' },
];
for (const hp of housePlacements) {
  reg(hp.wave, buildJapaneseHouse(H, hp.x, hp.z, { variant: hp.v, yaw: hp.yaw }));
  H.lamp(hp.x + (hp.yaw > 0 ? 1.5 : -1.5), 2.8, hp.z + 2.6, 0.72, 11);
}

// --- Vermilion Shinto Torii Gate & Stone Lantern on the left coastal bluff ---
const toriiX = roadX(-2.5) - 8.2, toriiZ = -3.4;
reg('mid', buildToriiGate(H, toriiX, toriiZ, { yaw: 0.25, scale: 0.92 }));
reg('wake', buildStoneLantern(H, toriiX + 2.6, toriiZ + 1.8, { yaw: 0.15 }));
H.lamp(toriiX + 2.6, 2.2, toriiZ + 2.2, 0.75, 9);

// --- Japanese Utility Poles with Streetlamps & Orange Convex Mirror ---
const poleSpots = [
  { x: roadX(8.0) - 3.6, z: 8.0, yaw: 0.18, mirror: false, wave: 'slope' },
  { x: roadX(1.2) + 3.8, z: 1.2, yaw: -0.22, mirror: true, wave: 'mid' },
  { x: roadX(-4.6) - 4.0, z: -4.6, yaw: 0.25, mirror: false, wave: 'mid' },
  { x: 1.5, z: railZ(1.5) - 3.8, yaw: -0.15, mirror: false, wave: 'sea' },
  { x: -12.5, z: railZ(-12.5) - 3.4, yaw: 0.20, mirror: false, wave: 'sea' },
];
for (let i = 0; i < poleSpots.length; i++) {
  const ps = poleSpots[i];
  reg(ps.wave, buildUtilityPole(H, ps.x, ps.z, { yaw: ps.yaw, mirror: ps.mirror, seed: 860 + i * 17 }));
  H.lamp(ps.x + 1.1, 4.6, ps.z + 0.6, 0.95, 13);
}

// Iconic Makoto Shinkai aerial utility power lines & coastal railway overhead catenary wires!
const powerLines = buildPowerLines(H, [
  { from: [poleSpots[0].x, 6.45, poleSpots[0].z], to: [poleSpots[2].x, 6.45, poleSpots[2].z], sag: 0.95, count: 2, spread: 0.55 },
  { from: [poleSpots[1].x, 6.45, poleSpots[1].z], to: [poleSpots[3].x, 6.45, poleSpots[3].z], sag: 0.85, count: 2, spread: 0.50 },
  { from: [poleSpots[2].x, 6.45, poleSpots[2].z], to: [poleSpots[4].x, 6.45, poleSpots[4].z], sag: 0.75, count: 2, spread: 0.50 },
  // Overhead coastal railway catenary span right across the level crossing!
  { from: [poleSpots[4].x, 5.55, railZ(poleSpots[4].x)], to: [poleSpots[3].x, 5.55, railZ(poleSpots[3].x)], sag: 0.55, count: 1 },
  { from: [poleSpots[3].x, 5.55, railZ(poleSpots[3].x)], to: [19.0, 5.55, railZ(19.0)], sag: 0.55, count: 1 },
]);

// Shinkai Pacific Ocean Sunset Gold Reflection Path & Blue-Hour Twinkling Stars / Comet!
const seaShimmer = buildSeaShimmer(H, shoreZ);
const skyMagic = buildSkyMagic(H);

// --- Coastal Headland, Lighthouse, Sailboats, Sea Waves & Towering Shinkai Cumulus Clouds ---
const headPts = F.headland(15, 5.2);
reg('sea', H.popup(headPts[0], headPts[1], { x: -15.5, z: -26.5, yaw: 0.14 }));
reg('sea', buildLighthouse(H, -13.2, -25.2));
H.lamp(-13.2, 6.2, -24.0, 1.35, 16);

// Second smaller rocky headland on far right
const headR = F.headland(13, 4.4);
reg('sea', H.popup(headR[0], headR[1], { x: 19.5, z: -29.5, yaw: -0.18 }));

// Signature Shinkai Towering Cumulonimbus Cloud Banks along far sea edge!
reg('sea', buildCloudBank(H, -4.5, -39.5, { w: 22, h: 12.5, layers: 3, yaw: 0.04, seed: 951 }));
reg('sea', buildCloudBank(H, 16.5, -43.0, { w: 20, h: 11.0, layers: 3, yaw: -0.08, seed: 963 }));
reg('sea', buildCloudBank(H, -23.0, -42.0, { w: 18, h: 10.2, layers: 2, yaw: 0.10, seed: 977 }));

// Floating Paper Sailboats & Layered Sea Wave Crests on the Cobalt Pacific
const boatSpecs = [
  { x: 4.2, z: -19.5, col: C.sailRed, s: 1.05 },
  { x: -6.8, z: -23.5, col: '#3b74a8', s: 0.92 },
  { x: 14.5, z: -22.0, col: '#e0a63b', s: 0.88 },
  { x: -19.5, z: -18.5, col: C.sailRed, s: 0.95 },
];
const boats = boatSpecs.map((b, i) => {
  const [pts, paint] = F.sailboat(b.col);
  const h = reg('sea', H.popup(pts, paint, { x: b.x, z: b.z, scale: b.s, sway: 0.45 }));
  return { h, x0: b.x, z0: b.z, ph: i * 1.7 };
});

// Layered paper wave crests across the sea
for (let i = 0; i < 14; i++) {
  const wx = -26 + (i % 7) * 8.6 + (rnd() - 0.5) * 3.0;
  const wz = -15.2 - Math.floor(i / 7) * 6.8 + (rnd() - 0.5) * 2.2;
  const [pts, paint] = F.seaWave(4.6 + rnd() * 2.2, 0.95 + rnd() * 0.4);
  reg('sea', H.popup(pts, paint, { x: wx, z: wz, sway: 0.35 }));
}

// Coastal Seawall Guardrails, Tetrapod Rocks, Bus Stop, Bicycle & Perched Cat
for (const gx of [-15.5, -9.8, 2.2, 19.2]) {
  const [pts, paint] = F.guardrail(4.5);
  reg('mid', H.popup(pts, paint, { x: gx, z: shoreZ(gx) + 0.9, yaw: -railAngle(gx) }));
}
for (const [rx, rz] of [[-12.2, -13.5], [-7.5, -14.0], [5.8, -14.2], [15.5, -13.8], [-17.5, -14.6]]) {
  const [pts, paint] = F.seaRock();
  reg('sea', H.popup(pts, paint, { x: rx, z: rz, cross: 'half' }));
}

// Street details that "wake up" ahead of the hero!
const [busPts, busPaint] = F.busStop();
reg('wake', H.popup(busPts, busPaint, { x: roadX(5.8) - 3.3, z: 5.8, yaw: 0.22 }));
const [bikePts, bikePaint] = F.bicycle();
reg('wake', H.popup(bikePts, bikePaint, { x: vmX - 1.8, z: vmZ + 1.5, yaw: -0.35 }));
const [bike2Pts, bike2Paint] = F.bicycle();
reg('wake', H.popup(bike2Pts, bike2Paint, { x: roadX(9.2) + 3.4, z: 9.2, yaw: 0.35 }));
const [postPts, postPaint] = F.postbox();
reg('wake', H.popup(postPts, postPaint, { x: roadX(2.0) - 3.5, z: 2.0, yaw: 0.18 }));
const [catPts, catPaint] = F.coastalCat();
reg('wake', H.popup(catPts, catPaint, { x: CROSS_X + 3.6, z: CROSS_Z - 3.5, yaw: -0.15 }));

// Japanese stone/timber garden walls lining the hillside yards
for (const [fx, fz, fyaw] of [
  [roadX(7.0) - 5.2, 7.0, 0.25],
  [roadX(7.5) + 5.2, 7.5, -0.22],
  [roadX(14.0) - 5.4, 14.0, 0.20],
  [roadX(14.5) + 5.4, 14.5, -0.20],
]) {
  const [gPts, gPaint] = F.gardenFence(3.8);
  reg('slope', H.popup(gPts, gPaint, { x: fx, z: fz, yaw: fyaw }));
}
// Extra glowing stone lantern near the coastal station steps
reg('sea', buildStoneLantern(H, stationX - 7.5, stationZ + 1.5, { yaw: -0.1 }));
H.lamp(stationX - 7.5, 2.2, stationZ + 1.8, 0.85, 10);

// --- Lush Coastal Flora: Black Pines, Sakura Trees & Kamakura Hydrangeas ---
const treeSpots = [
  // Mid & hillside sakura & coastal black pines
  { x: roadX(6.5) - 6.0, z: 6.5, kind: 'sakura', wave: 'slope' },
  { x: roadX(-1.5) - 6.8, z: -1.5, kind: 'pine', wave: 'mid' },
  { x: roadX(7.5) + 6.4, z: 7.5, kind: 'sakura', wave: 'slope' },
  { x: roadX(0.5) + 7.2, z: 0.5, kind: 'pine', wave: 'mid' },
  { x: -16.5, z: 4.5, kind: 'pine', wave: 'mid' },
  { x: -14.0, z: -7.5, kind: 'pine', wave: 'sea' },
  { x: 16.5, z: 4.8, kind: 'sakura', wave: 'mid' },
  { x: 18.2, z: -8.5, kind: 'pine', wave: 'sea' },
  { x: -11.5, z: 14.5, kind: 'sakura', wave: 'slope' },
  { x: 9.5, z: 15.8, kind: 'pine', wave: 'slope' },
  { x: -19.0, z: -1.0, kind: 'sakura', wave: 'mid' },
  { x: 22.5, z: 1.5, kind: 'pine', wave: 'mid' },
];
for (const ts of treeSpots) {
  const [pts, paint] = ts.kind === 'sakura' ? F.sakuraTree() : F.coastalPine();
  reg(ts.wave, H.popup(pts, paint, { x: ts.x, z: ts.z, cross: true, sway: 0.45 }));
}

// Kamakura Blue/Violet/Rose Hydrangea Bushes lining the coastal slope & tracks
const hydSpots = [
  [roadX(11.5) - 3.9, 11.5, 0, 'slope'],
  [roadX(12.8) + 3.8, 12.8, 1, 'slope'],
  [roadX(8.4) + 3.7, 8.4, 2, 'wake'],
  [roadX(4.2) - 3.8, 4.2, 0, 'wake'],
  [roadX(2.8) + 3.9, 2.8, 1, 'wake'],
  [roadX(-0.6) - 4.0, -0.6, 2, 'wake'],
  [vmX + 2.3, vmZ - 0.5, 0, 'mid'],
  [toriiX - 2.6, toriiZ + 1.4, 1, 'mid'],
  [stationX - 6.8, stationZ + 1.2, 0, 'sea'],
  [stationX + 7.2, stationZ + 0.8, 2, 'sea'],
  [-11.8, 0.6, 0, 'mid'],
  [12.5, 0.2, 1, 'mid'],
  [roadX(15.2) - 4.4, 15.2, 2, 'slope'],
  [roadX(15.8) + 4.4, 15.8, 0, 'slope'],
];
for (const [hx, hz, hi, wave] of hydSpots) {
  const [pts, paint] = F.hydrangea(hi);
  reg(wave, H.popup(pts, paint, { x: hx, z: hz, sway: 0.55 }));
}

// Foreground Macro Tilt-Shift Blur Pieces (framing bottom edge of 9:16 viewport for miniature scale!)
const fgPieces = [
  { x: -8.5, z: 23.5, kind: 'hyd', hi: 0, s: 1.55 },
  { x: 5.5, z: 24.0, kind: 'hyd', hi: 1, s: 1.55 },
  { x: -13.5, z: 21.0, kind: 'sakura', s: 1.15 },
  { x: 11.5, z: 21.5, kind: 'pine', s: 1.15 },
  { x: -3.2, z: 26.5, kind: 'hyd', hi: 2, s: 1.65 },
];
for (const fg of fgPieces) {
  const [pts, paint] = fg.kind === 'hyd' ? F.hydrangea(fg.hi) : fg.kind === 'sakura' ? F.sakuraTree() : F.coastalPine();
  reg('slope', H.popup(pts, paint, { x: fg.x, z: fg.z, cross: fg.kind !== 'hyd', scale: fg.s, sway: 0.5 }));
}

// ---- 3. Living World (Sakura Petals, Coastal Seagulls, Twilight Fireflies & Sea-Breeze Motes) ----
const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: H.heroHeight, seed: 29, wind: [0.88, 0.28] });
// Drifting summer sakura petals (soft blush paper flakes)
life.fallers({ count: 95, cut: 'petal', colors: ['#fbdce6', '#f2b8cb', '#fff6f8'], size: [0.13, 0.20], fall: [0.45, 0.85], sway: 0.65, land: 3.5, day: 1, night: 0.4 });
// Crossing coastal seagulls above the tracks & sea
life.flock({ height: 3.3, colors: ['#f7f9fc', '#e6edf6'], day: 1, night: 0.25 });
// Shimmering summer air motes catching the golden sunlight
life.motes({ count: 48, colors: ['#fff7de', '#ffdca8'], size: [0.05, 0.08], day: 1, night: 0.35 });
// Delicate luminous twilight fireflies / coastal light motes over the seawall & hydrangeas at dusk/night!
life.flyers({
  count: 26, glow: true, colors: ['#ffe798', '#bfe6ff', '#ffc892'], size: 0.048,
  anchors: [[CROSS_X, CROSS_Z - 3.2], [vmX, vmZ - 0.5], [stationX - 2, stationZ - 1.0], [toriiX, toriiZ]],
  day: 0, night: 1,
});
// Soft drifting cumulus cloud shadows across the coastal town by day
life.cloudShadows({ count: 4, day: 1, night: 0 });

// ---- 4. Film Choreography: Pop-Up Waves, Hero Walk, Train Crossing, Staggered Lights & Camera ----

// Choreographed pop-up cues (flat printed coastal map -> sweeping 3D pop-up waves)
H.cue(0.25, () => WAVES.slope.forEach((h, i) => H.fold(h, true, i * 0.05)));
H.cue(0.95, () => WAVES.mid.forEach((h, i) => H.fold(h, true, i * 0.05)));
H.cue(1.45, () => H.fold(heroH, true, 0));
H.cue(1.75, () => WAVES.sea.forEach((h, i) => H.fold(h, true, i * 0.042)));

// Wake-up pops right ahead of the hero as she walks down the slope! (triggers EVERY piece in WAVES.wake)
H.cue(2.6, () => WAVES.wake.slice(0, 3).forEach((h, i) => H.fold(h, true, i * 0.12)));
H.cue(4.0, () => WAVES.wake.slice(3, 6).forEach((h, i) => H.fold(h, true, i * 0.12)));
H.cue(5.4, () => WAVES.wake.slice(6).forEach((h, i) => H.fold(h, true, i * 0.10)));

// Hero deterministic walk waypoints & timing:
//   0.0 - 2.3 s : pop-up & brief beat standing on slope
//   2.3 - 7.3 s : walks down coastal slope to the crossing stop line (z: 10.8 -> -3.4)
//   7.3 - 13.5 s: pauses attentively at crossing while gate lowers & Enoden passes!
//  13.5 - 17.8 s: crosses tracks & walks onto coastal promenade toward station overlook!
//  17.8 - 20.0 s: pauses gazing out at the glowing blue-hour Pacific Ocean
function evalHero(t) {
  let x, z, heading, gait;
  if (t < 2.3) {
    z = 10.8; x = roadX(z) + 0.3;
    heading = Math.PI - 0.15; gait = 0;
  } else if (t < 7.3) {
    const u = smooth(2.3, 7.3, t);
    z = lerp(10.8, -3.6, u);
    x = roadX(z) + lerp(0.3, -0.35, u);
    const dz = -0.3, dx = roadX(z + dz) - roadX(z);
    heading = Math.atan2(dx, dz);
    gait = smooth(2.3, 2.75, t) * (1 - smooth(6.9, 7.3, t));
  } else if (t < 13.5) {
    z = -3.6; x = roadX(z) - 0.35;
    // Gently turns head/body slightly to follow the passing Enoden train left -> right!
    const watch = smooth(8.2, 12.2, t);
    heading = Math.PI + lerp(-0.32, 0.36, watch);
    gait = 0;
  } else if (t < 17.8) {
    const u = smooth(13.5, 17.8, t);
    // Curve cleanly across the crossing onto the seaside promenade beside the ginger cat & station!
    const p0 = [roadX(-3.6) - 0.35, -3.6];
    const p1 = [CROSS_X + 0.1, CROSS_Z - 1.4];
    const p2 = [1.4, railZ(1.4) - 2.4];
    const mu = 1 - u;
    x = mu * mu * p0[0] + 2 * mu * u * p1[0] + u * u * p2[0];
    z = mu * mu * p0[1] + 2 * mu * u * p1[1] + u * u * p2[1];
    const tx = 2 * mu * (p1[0] - p0[0]) + 2 * u * (p2[0] - p1[0]);
    const tz = 2 * mu * (p1[1] - p0[1]) + 2 * u * (p2[1] - p1[1]);
    heading = Math.atan2(tx, tz);
    gait = smooth(13.5, 13.9, t) * (1 - smooth(17.4, 17.8, t));
  } else {
    x = 1.4; z = railZ(1.4) - 2.4;
    // Gazes peacefully at the glowing Pacific Ocean, then gently turns 3/4 toward the station & camera for a heartwarming finale!
    const lookSea = lerp(Math.PI * 0.45, Math.PI, smooth(17.8, 18.45, t));
    heading = lerp(lookSea, Math.PI * 0.24, smooth(18.55, 19.6, t));
    gait = 0;
  }
  return { x, z, heading, gait };
}

let heroWalked = 0, lastHeroPos = null, lastFootStep = 0;
H.onRestart(() => {
  heroWalked = 0;
  lastHeroPos = null;
  lastFootStep = 0;
  life.reset(H.target);
  crossL.userData.setGate(0); crossL.userData.setBlink(false, 0);
  crossR.userData.setGate(0); crossR.userData.setBlink(false, 0);
  enoden.position.set(-55, 0.06, railZ(-55));
  enoden.userData.setLights(0);
});

// ---- Cinematic 9:16 Single-Take Camera Choreography ----
// Continuous crane-in -> truck down slope -> golden-hour crossing orbit -> blue-hour coastal crane-out!
function evalCam(t) {
  const s1 = smooth(0.0, 3.6, t);    // Act 1 opening crane-down
  const s2 = smooth(3.2, 8.2, t);    // Slope follow down toward crossing
  const s3 = smooth(7.8, 13.6, t);   // Crossing golden-hour -> kataware-doki arc
  const s4 = smooth(13.4, 20.0, t);  // Blue-hour grand crane-out over station & sea

  // Lift target slightly further north (-z) so the hero & crossing sit squarely inside 9:16 safe area (y 288..1248)!
  let tx = lerp(-2.2, -2.4, s1);
  let tz = lerp(4.0, -3.5, s1);
  tx = lerp(tx, CROSS_X + 0.4, s2);
  tz = lerp(tz, CROSS_Z + 1.2, s2);
  tx = lerp(tx, CROSS_X + 1.2, s3);
  tz = lerp(tz, CROSS_Z - 0.8, s3);
  tx = lerp(tx, 3.2, s4);
  tz = lerp(tz, -10.8, s4);

  let dist = lerp(56, 44, s1);
  dist = lerp(dist, 38, s2);
  dist = lerp(dist, 36, s3);
  dist = lerp(dist, 54, s4);

  let pitch = lerp(49.5, 45.0, s1);
  pitch = lerp(pitch, 42.5, s2);
  pitch = lerp(pitch, 41.2, s3);
  pitch = lerp(pitch, 45.5, s4);

  let azim = lerp(-0.20, -0.06, s1);
  azim = lerp(azim, 0.16, s2);
  azim = lerp(azim, -0.14, s3);
  azim = lerp(azim, 0.10, s4);

  const tgt = [tx, 1.8, tz];
  const pos = polarCameraPos({ target: tgt, azim, pitchDeg: pitch, dist, time: t, drift: 0.25 });
  return { tgt, pos, yaw: azim, dist, pitchDeg: pitch };
}

const camCheck = checkContinuity(evalCam, { duration: FILM_LEN, fps: 30 });
if (!camCheck.ok) console.warn('shinkai-railway camera jump:', camCheck.issues);

// ---- Master Per-Step Animation: Lighting Progression, Hero, Crossing, Train, Lamps & Life ----
H.onStep((t, dt) => {
  // 1. 4-Stage Shinkai Lighting Progression (Summer Noon -> Golden Hour -> Kataware-doki -> Blue Hour)
  if (t < 5.8) {
    H.mixMood('day', 'golden', smooth(4.5, 5.8, t) * 0.12);
  } else if (t < 10.2) {
    H.mixMood('day', 'golden', 0.12 + 0.88 * smooth(5.8, 10.2, t));
  } else if (t < 14.0) {
    H.mixMood('golden', 'kataware', smooth(10.2, 14.0, t));
  } else {
    H.mixMood('kataware', 'night', smooth(14.0, 17.6, t));
  }

  // 2. Staggered "Lights Catching On" springy bloom for practical streetlamps & house pools (12.4 - 16.4 s)
  const lights = H.lampLights;
  if (lights && lights.length) {
    for (let i = 0; i < lights.length; i++) {
      const L = lights[i];
      const baseInt = L.intensity;
      const startAt = 12.2 + (i / lights.length) * 3.4;
      const elapsed = t - startAt;
      let catchK = 0;
      if (elapsed > 0) {
        const u = Math.min(1, elapsed / 0.65);
        catchK = u < 1
          ? u * u * (3 - 2 * u) + 0.28 * Math.sin(Math.PI * u) * u
          : 1 + 0.12 * Math.exp(-3.5 * (elapsed - 0.65)) * Math.sin(24 * (elapsed - 0.65));
      }
      // Subtle early golden warmup blended with crisp staggered catch-on
      const warmPre = smooth(9.5, 12.5, t) * 0.18;
      L.intensity = baseInt * Math.max(warmPre, Math.min(1.25, catchK));
    }
  }

  // 3. Deterministic Hero Walk, Stride & Footsteps
  const hs = evalHero(t);
  heroH.group.position.set(hs.x, 0.02, hs.z);
  heroH.group.rotation.y = hs.heading;
  if (lastHeroPos) {
    const stepDist = Math.hypot(hs.x - lastHeroPos[0], hs.z - lastHeroPos[1]);
    heroWalked += stepDist;
    const stepCount = Math.floor(heroWalked / 1.35);
    if (stepCount > lastFootStep && hs.gait > 0.2) {
      lastFootStep = stepCount;
      H.recordStep({ surface: 'path', foot: stepCount & 1, pan: 0 });
    }
  }
  lastHeroPos = [hs.x, hs.z];
  heroObj.stride(heroWalked, hs.gait);

  // 4. Railway Crossing Barriers & Alternating Blinking Red Lights
  const gateDown = smooth(6.8, 7.7, t) * (1 - smooth(12.9, 13.8, t));
  const blinkOn = t >= 6.6 && t <= 13.3;
  crossL.userData.setGate(gateDown);
  crossR.userData.setGate(gateDown);
  crossL.userData.setBlink(blinkOn, t);
  crossR.userData.setBlink(blinkOn, t);

  // 5. Retro 2-Car Enoden Train Gliding Along Curved Coastal Railway
  // Train 1 (main hero moment): enters from left at t = 7.4, glides right across crossing (9.6-11.2), exits right at t = 14.5
  // Train 2 (blue-hour magical encore): glides softly right-to-left along the glowing coastal tracks at t = 15.8-20.0!
  let trainX = -60, trainDir = 1;
  if (t >= 7.2 && t <= 14.8) {
    const u = smooth(7.2, 14.8, t);
    trainX = lerp(-44, 48, u);
    trainDir = 1;
  } else if (t > 15.4) {
    const u = smooth(15.4, 20.5, t);
    trainX = lerp(42, -32, u);
    trainDir = -1;
  }
  const tz = railZ(trainX);
  const ta = railAngle(trainX);
  enoden.position.set(trainX, 0.06, tz);
  enoden.rotation.y = -ta + (trainDir < 0 ? Math.PI : 0);
  enoden.userData.setLights(smooth(7.8, 13.0, t));

  // 6. Gently bobbing sailboats on the Pacific
  for (const b of boats) {
    b.h.group.position.x = b.x0 + Math.sin(t * 0.28 + b.ph) * 0.65;
    b.h.group.position.z = b.z0 + Math.cos(t * 0.22 + b.ph) * 0.35;
  }

  // 7. Update Living World, Power Lines, Shinkai Ocean Sunset Shimmer & Blue-Hour Stars/Comet!
  const goldenK = smooth(5.8, 10.2, t);
  const kataK = smooth(10.2, 14.0, t);
  const nightK = smooth(14.0, 17.6, t);
  powerLines.setReveal(smooth(2.0, 2.9, t), nightK);
  seaShimmer.update(t, { goldenK, kataK, nightK });
  skyMagic.update(t, nightK);
  life.setNight(smooth(11.5, 16.5, t));
  life.update(dt, H.target);
});

// ---- Camera Controller ----
H.setCameraController((t, dt, ctx) => {
  const c = evalCam(t);
  ctx.target.set(...c.tgt);
  ctx.camera.position.set(...c.pos);
  ctx.camera.lookAt(ctx.target);

  // Keep hero + crossing/station sharp in the macro tilt-shift focus band
  const hs = evalHero(t);
  const focusMix = smooth(14.0, 18.0, t);
  ctx.setFocus(
    lerp(hs.x * 0.65 + c.tgt[0] * 0.35, c.tgt[0], focusMix),
    1.8,
    lerp(hs.z * 0.65 + c.tgt[2] * 0.35, c.tgt[2], focusMix),
  );
  // Wide enough sharp band during crossing so hero + Enoden train + sea shimmer stay crisp together
  ctx.post.o.focusBand = lerp(0.36, 0.42, smooth(7.5, 13.0, t) * (1 - smooth(15.5, 19.0, t)));
  ctx.post.o.maxBlur = lerp(14, 16, smooth(13.5, 18.0, t));
  ctx.fitShadow(ctx.lights, ctx.target);
});

// ---- Audio: Offline Music Score + Live Interactive Fallback ----
H.setMusicRenderer((seconds, sampleRate, from) => renderScoreOffline(SCORE, seconds, { sampleRate, from }));

// Optional live piano player when viewed interactively in browser
if (!new URLSearchParams(location.search).has('capture')) {
  const liveMusic = new FeltPianoPlayer(SCORE);
  const unlock = () => { liveMusic.unlock(); liveMusic.start(); };
  addEventListener('pointerdown', unlock, { once: true });
  addEventListener('keydown', unlock, { once: true });
}

// Named spots for close-up inspection
H.spots.crossing = [CROSS_X, CROSS_Z];
H.spots.station = [stationX, stationZ];
H.spots.vending = [vmX, vmZ];
H.spots.hero = HERO_START;

H.start();
