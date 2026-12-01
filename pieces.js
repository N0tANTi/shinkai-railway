// pieces.js — Bespoke Shinkai Coastal Railway papercraft pieces & layered prints
// Every silhouette and layered print is designed from scratch for a Kamakura / Enoshima seaside railway world:
// Japanese school-uniform hero doll, 2-car retro Enoden train, articulated level crossing with alternating red lamps,
// unmanned coastal station, Showa hillside houses with kawara tile roofs, glowing vending machine, utility poles,
// coastal torii gate, lighthouse, towering Shinkai cumulonimbus cloud stacks, hydrangeas, black pines & sakura.

import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, layeredCard, fanCard, boxFold, prismFold, platform } from 'papercraft/lib/paperkit-3d.js';

const D = P2.draw2;
const circlePoly = (r, n = 16) => Array.from({ length: n }, (_, i) => {
  const a = (i / n) * Math.PI * 2;
  return [Math.cos(a) * r, Math.sin(a) * r];
});

// ---- Shinkai Coastal Palette (derived from brief: crisp summer sea + warm cedar/plaster + sunset lavender/gold) ----
export const C = {
  stock: '#f4f7fc',       // cool-bright paper stock so Shinkai whites & ocean blues stay clean
  ground: '#ccd6d4',      // muted cool-pale coastal concrete / sand ground (author pale & greyer than cards)
  groundWarm: '#dad3c4',  // warm sandy stone wash
  groundGrass: '#9db48c', // soft coastal hillside turf
  asphalt: '#8c94a0',     // pale weathered Japanese road asphalt
  asphaltEdge: '#d9dfe6', // concrete curb / white road stripe
  ballast: '#b9b4aa',     // railway gravel bed
  sleeper: '#6c5646',     // wooden railway ties
  rail: '#535d6e',        // steel tracks
  seaShallow: '#48a4c9',  // bright Shinkai coastal turquoise-cerulean
  seaMid: '#2f7db5',      // rich cobalt summer sea
  seaDeep: '#225d94',     // deep horizon cobalt
  foam: '#f5f8fc',        // crisp paper sea foam
  ink: '#282c42',         // deep indigo-slate ink (never pure black)
  // Architecture & railway lead family
  wallCream: '#efe8da',
  wallWarm: '#e6d7c0',
  wallMint: '#cfe0d8',
  wallBlue: '#cad8e6',
  woodCedar: '#8a5d42',
  woodDark: '#5b3c2c',
  roofSlate: '#4a5a75',
  roofTeal: '#3d7080',
  roofTerra: '#a95848',
  roofBlue: '#3e6e9c',
  enodenGreen: '#3a7a5c', // classic Enoden pine-emerald
  enodenCream: '#f0e7cf', // classic Enoden cream top
  enodenGold: '#e5b84b',  // Enoden gold accent stripe
  crossingYellow: '#e8b938',
  crossingRed: '#d94545',
  toriiRed: '#c84238',
  vendingBlue: '#4b86b8',
  // Flora & Shinkai clouds
  pineDeep: '#396852',
  pineMid: '#4e8264',
  sakuraPink: '#e8a2b2',
  sakuraLight: '#f6d5de',
  hydrangeaBlue: '#567ec2',
  hydrangeaViolet: '#8273ba',
  hydrangeaPink: '#c97da4',
  cloudLit: '#f7f8fc',
  cloudMid: '#dce6f5',
  cloudShade: '#9fb4d8',
  // Warm glow & accents
  windowWarm: '#ffc864',
  vendingGlow: '#d8f4ff',
  sailWhite: '#f4f0e4',
  sailRed: '#c95042',
};

// ---- Helper: layered paper base & motif painters ----
export const paperFill = (col, { grad = 0.12, felt = 0.55, inner = 0.25 } = {}) => (P) => {
  P.gradient(P2.shade(col, grad), P2.shade(col, -grad), 0.5);
  P.felt(felt);
  if (inner > 0) P.innerShade(P2.shade(col, -0.55), { alpha: inner, blurPx: 8 });
};

function makeWindowWall({ wall, wood = C.woodCedar, trim = C.ink, win = C.windowWarm, windows = 2, door = false, noren = null, ac = false, awning = null }) {
  return (P) => {
    const { box, g } = P;
    P.gradient(P2.shade(wall, 0.08), P2.shade(wall, -0.09), 0.45);
    P.felt(0.55);
    // Horizontal clapboard or plaster panel bands
    P.marks('plank', { color: P2.shade(wall, -0.22), alpha: 0.26, size: 0.11 });
    // Stone/concrete plinth at base
    P.layer((gg) => {
      gg.fillStyle = '#9aa0a8';
      gg.fillRect(box.x0 - 0.1, box.y0 - 0.05, box.w + 0.2, box.h * 0.13);
    }, '#9aa0a8', { lip: 0.7, depth: 0.7 });

    // Wooden vertical timber corner posts
    P.layer((gg) => {
      gg.fillStyle = wood;
      const pw = box.w * 0.06;
      gg.fillRect(box.x0, box.y0, pw, box.h);
      gg.fillRect(box.x1 - pw, box.y0, pw, box.h);
      gg.fillRect(box.x0, box.y0 + box.h * 0.50, box.w, box.h * 0.045);
    }, wood, { lip: 0.6, depth: 0.6 });

    // Upper & lower glowing Japanese sliding windows (shoji/glass)
    const rects = [];
    const wy = door ? box.y0 + box.h * 0.60 : box.y0 + box.h * 0.42;
    const wh = box.h * (door ? 0.26 : 0.34);
    const ww = box.w * (windows === 1 ? 0.40 : 0.26);
    for (let i = 0; i < windows; i++) {
      const fx = windows === 1 ? 0.5 : (i + 0.5) / windows;
      const cx = box.x0 + box.w * fx;
      rects.push([cx - ww / 2, wy, ww, wh]);
    }
    if (door) {
      const dw = box.w * 0.32, dh = box.h * 0.40;
      const dx = box.x0 + box.w * 0.14;
      // Sliding shop / house wooden door with glowing upper glass panes
      P.layer((gg) => {
        gg.fillStyle = wood;
        gg.fillRect(dx, box.y0 + box.h * 0.04, dw, dh);
      }, wood, { lip: 0.7, depth: 0.8 });
      rects.push([dx + dw * 0.12, box.y0 + box.h * 0.18, dw * 0.76, dh * 0.56]);
      // Side shop window if wide enough
      if (windows >= 2) {
        rects.push([box.x0 + box.w * 0.56, box.y0 + box.h * 0.20, box.w * 0.30, box.h * 0.26]);
      }
      // Optional Japanese shop noren curtain or awning
      if (noren) {
        P.layer((gg) => {
          gg.fillStyle = noren;
          const nw = dw * 1.06, nh = box.h * 0.12;
          for (let k = 0; k < 3; k++) {
            gg.fillRect(dx - dw * 0.03 + k * (nw / 3) + nw * 0.02, box.y0 + box.h * 0.34, nw / 3 - nw * 0.04, nh);
          }
        }, noren, { lip: 0.8, depth: 0.9 });
      }
      if (awning) {
        P.layer((gg) => {
          gg.fillStyle = awning;
          gg.fillRect(box.x0 + box.w * 0.08, box.y0 + box.h * 0.45, box.w * 0.84, box.h * 0.10);
          gg.fillStyle = '#f5f2ea';
          for (let s = 0; s < 5; s++) {
            gg.fillRect(box.x0 + box.w * (0.12 + s * 0.16), box.y0 + box.h * 0.45, box.w * 0.07, box.h * 0.10);
          }
        }, awning, { lip: 0.8, depth: 0.85 });
      }
    }

    // Paint window frames + glowing panes
    for (const [rx, ry, rw, rh] of rects) {
      P.layer((gg) => {
        gg.fillStyle = trim;
        gg.fillRect(rx - rw * 0.07, ry - rh * 0.07, rw * 1.14, rh * 1.14);
        gg.fillStyle = win;
        gg.fillRect(rx, ry, rw, rh);
        gg.fillStyle = P2.mix(win, '#fff8e2', 0.45);
        gg.fillRect(rx + rw * 0.12, ry + rh * 0.14, rw * 0.76, rh * 0.72);
        // Shoji / mullion crossbars
        gg.fillStyle = trim;
        gg.fillRect(rx + rw * 0.47, ry, rw * 0.06, rh);
        gg.fillRect(rx, ry + rh * 0.46, rw, rh * 0.06);
      }, trim, { lip: 0.6, depth: 0.65 });
    }
    P.glow((gc) => {
      gc.fillStyle = '#ffffff';
      for (const [rx, ry, rw, rh] of rects) {
        gc.fillRect(rx + rw * 0.05, ry + rh * 0.05, rw * 0.90, rh * 0.90);
      }
    });

    // Optional Japanese AC outdoor unit on lower right
    if (ac) {
      P.layer((gg) => {
        const ax = box.x1 - box.w * 0.28, ay = box.y0 + box.h * 0.08, aw = box.w * 0.20, ah = box.h * 0.15;
        gg.fillStyle = '#dde2e8';
        gg.fillRect(ax, ay, aw, ah);
        gg.fillStyle = '#737d8c';
        gg.beginPath();
        gg.arc(ax + aw * 0.42, ay + ah * 0.5, ah * 0.34, 0, Math.PI * 2);
        gg.fill();
      }, '#dde2e8', { lip: 0.7, depth: 0.8 });
    }
    P.innerShade(P2.shade(wall, -0.45), { alpha: 0.25, blurPx: 8 });
  };
}

function makeKawaraRoof(roofCol) {
  return (P) => {
    const { box } = P;
    P.gradient(P2.shade(roofCol, 0.12), P2.shade(roofCol, -0.16), 0.45);
    P.felt(0.5);
    // Ribbed Japanese kawara tile rows (scalloped tile bands)
    P2.scallopTiles(P, box, { color: roofCol, rows: 5, cols: 7 });
    // Pale ridge cap band along top edge
    P.layer((gg) => {
      gg.fillStyle = P2.shade(roofCol, 0.26);
      gg.fillRect(box.x0 - 0.1, box.y1 - box.h * 0.12, box.w + 0.2, box.h * 0.12);
    }, P2.shade(roofCol, 0.26), { lip: 0.8, depth: 0.7 });
    P.innerShade(P2.shade(roofCol, -0.55), { alpha: 0.32, blurPx: 8 });
  };
}

// ---- 1. Japanese School-Uniform Paper Doll Hero (zero clipping!) ----
export function buildHeroDoll(H) {
  const g = new H.THREE.Group();
  const body = new H.THREE.Group();
  g.add(body);
  const PROFILE = -Math.PI / 2;
  const T = 0.05, GAP = 0.032, SIDE = 0.004;
  const card = ([pts, paint], seed, { x = 0, y = 0, z = 0, ry = 0, parent = body, back = 'mirror', name = '', cut = null } = {}) => {
    const m = makeCard(pts, {
      paint, paper: H.paper, thickness: T, edgeWidth: 0.036, pxPerUnit: 72, seed, back, folds: [], geomPts: cut,
    });
    m.position.set(x, y, z);
    m.rotation.y = ry;
    m.name = name;
    parent.add(m);
    return m;
  };
  const ext = ([pts]) => pts.reduce(
    (e, [x, y]) => ({ x0: Math.min(e.x0, x), x1: Math.max(e.x1, x), y0: Math.min(e.y0, y), y1: Math.max(e.y1, y) }),
    { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity },
  );
  const behind = (piece, z0) => z0 - T / 2 - GAP - ext(piece).x1;
  const band = (pts, lo, hi, k = 1) => [[lo, 1], [hi, -1]].reduce((poly, [v, s]) => {
    const out = [], ok = (p) => s * (p[k] - v) >= 0;
    poly.forEach((a, i) => {
      const b = poly[(i + 1) % poly.length];
      if (ok(a)) out.push(a);
      if (ok(a) !== ok(b)) {
        const t = (v - a[k]) / (b[k] - a[k]);
        out.push(k ? [a[0] + (b[0] - a[0]) * t, v] : [v, a[1] + (b[1] - a[1]) * t]);
      }
    });
    return out;
  }, pts);
  const plain = (c) => (P) => {
    P.gradient(P2.shade(c, 0.08), P2.shade(c, -0.10), 0.5);
    P.felt(0.45);
    P.innerShade(P2.shade(c, -0.45), { alpha: 0.22, blurPx: 7 });
  };

  // Shinkai summer sailor uniform palette
  const shirt = '#f4f2ec', sailorNavy = '#2b426d', skirt = '#2c416b', ribbon = '#c94648';
  const skin = '#f5dec6', hair = '#2d2d46', hairHi = '#4c527a', sock = '#f0ece4', shoe = '#593728', bagCol = '#7b4e34';
  const Z = { bow: 0.16, face: 0.08, torso: 0.0, legs: -0.17 };

  // Torso: white summer sailor blouse + navy collar + crimson neckerchief + pleated skirt
  const torsoFront = P2.drawnPiece((gg, ink) => {
    // Pleated skirt lower half
    gg.fillStyle = ink(skirt);
    D.poly(gg, [[-0.44, 0], [0.44, 0], [0.34, 0.62], [-0.34, 0.62]]);
    gg.fillStyle = ink('#203154', 'print');
    for (const px of [-0.24, -0.08, 0.08, 0.24]) D.rect(gg, px - 0.02, 0.03, 0.04, 0.55);
    // White sailor blouse upper half
    gg.fillStyle = ink(shirt);
    D.rect(gg, -0.35, 0.58, 0.70, 0.74, 0.14);
    // Navy sailor collar V
    gg.fillStyle = ink(sailorNavy, 'print');
    D.poly(gg, [[-0.33, 1.30], [0.33, 1.30], [0.10, 0.92], [-0.10, 0.92]]);
    // White collar stripe
    gg.fillStyle = ink('#f6f4ee', 'print');
    D.rect(gg, -0.26, 1.21, 0.52, 0.035);
    // Crimson neckerchief ribbon
    gg.fillStyle = ink(ribbon, 'print');
    D.poly(gg, [[-0.08, 1.02], [0.08, 1.02], [0.13, 0.76], [0, 0.82], [-0.13, 0.76]]);
  }, { w: 0.95, h: 1.36, name: 'torso' });

  const torsoBack = (P) => {
    const { box } = P;
    P.gradient(P2.shade(shirt, 0.05), P2.shade(shirt, -0.07), 0.5);
    P.felt(0.45);
    P.layer((ctx) => {
      // Rich pleated navy skirt with vertical pleat shadows
      ctx.fillStyle = skirt;
      ctx.fillRect(box.x0 - 0.05, box.y0, box.w + 0.1, box.h * 0.46);
      ctx.fillStyle = '#1e2e50';
      for (let k = 0; k < 5; k++) {
        ctx.fillRect(box.x0 + box.w * (0.14 + k * 0.17), box.y0 + box.h * 0.02, box.w * 0.035, box.h * 0.42);
      }
      // Iconic square Japanese sailor collar back flap with double white trim!
      ctx.fillStyle = sailorNavy;
      ctx.fillRect(box.x0 + box.w * 0.08, box.y0 + box.h * 0.62, box.w * 0.84, box.h * 0.36);
      ctx.fillStyle = '#f6f4ee';
      ctx.fillRect(box.x0 + box.w * 0.13, box.y0 + box.h * 0.67, box.w * 0.74, box.h * 0.032);
      ctx.fillRect(box.x0 + box.w * 0.13, box.y0 + box.h * 0.73, box.w * 0.74, box.h * 0.022);
    }, sailorNavy, { lip: 0.55, depth: 0.65 });
  };

  const torsoY = 0.78;
  const tx = ext(torsoFront), torsoTop = torsoY + tx.y1;
  card(torsoFront, 401, { y: torsoY, z: Z.torso, back: torsoBack, name: 'torso' });

  const torsoSidePiece = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(skirt);
    D.poly(gg, [[-0.25, 0], [0.25, 0], [0.20, 0.62], [-0.20, 0.62]]);
    gg.fillStyle = ink(P2.shade(shirt, -0.05));
    D.rect(gg, -0.20, 0.58, 0.40, 0.70, 0.12);
    gg.fillStyle = ink(sailorNavy, 'print');
    D.rect(gg, -0.20, 1.05, 0.40, 0.22, 0.04);
  }, { w: 0.56, h: 1.32, name: 'torso side' });
  const TORSO_D = 0.30;
  const torsoSideZ = behind(torsoSidePiece, Z.torso);
  const torsoBackZ = Z.torso - T / 2 - GAP - TORSO_D;
  card(torsoSidePiece, 402, {
    y: 0.79, z: torsoSideZ, ry: PROFILE, name: 'torso side',
    cut: band(torsoSidePiece[0], torsoBackZ - torsoSideZ, 9, 0),
  });

  // Legs: slightly fuller anime proportions — skin knees + crisp white socks + brown loafers
  const legFront = (i) => P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(skin); D.rect(gg, -0.105, 0.44, 0.21, 0.52, 0.05);
    gg.fillStyle = ink(sock); D.rect(gg, -0.11, 0.18, 0.22, 0.30, 0.05);
    gg.fillStyle = ink(shoe); D.rect(gg, -0.12, 0, 0.24, 0.22, 0.07);
  }, { w: 0.34, h: 1.02, name: `leg ${i}` });
  const legSide = (i) => P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(P2.shade(skin, -0.06)); D.rect(gg, -0.10, 0.44, 0.20, 0.52, 0.05);
    gg.fillStyle = ink(P2.shade(sock, -0.05)); D.rect(gg, -0.105, 0.18, 0.21, 0.30, 0.05);
    gg.fillStyle = ink(shoe); D.rect(gg, -0.10, 0, 0.30, 0.22, 0.08);
  }, { w: 0.46, h: 1.02, name: `leg ${i} side` });

  const hipX = ext(legFront(0)).x1 + T / 2 + SIDE;
  const legs = [-hipX, hipX].map((x, i) => {
    const hip = new H.THREE.Group();
    hip.position.set(x, 0.96, Z.legs);
    body.add(hip);
    const side = legSide(i);
    card(legFront(i), 410 + i, { y: -0.96, parent: hip, name: `leg ${i}` });
    card(side, 420 + i, { y: -0.96, z: behind(side, 0), ry: PROFILE, parent: hip, name: `leg ${i} side` });
    return hip;
  });

  // Head: anime face + bangs + side hair locks; back printed with dark hair & crimson ribbon
  const face = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(hair); D.ell(gg, 0, 0.45, 0.44, 0.42);
    gg.fillStyle = ink(skin); D.ell(gg, 0, 0.36, 0.35, 0.34);
    // Hair bangs
    gg.fillStyle = ink(hair, 'print');
    D.poly(gg, [[-0.38, 0.46], [0.38, 0.46], [0.32, 0.72], [-0.32, 0.72]]);
    D.poly(gg, [[-0.22, 0.47], [-0.14, 0.36], [-0.06, 0.47]]);
    D.poly(gg, [[0.06, 0.47], [0.15, 0.37], [0.24, 0.47]]);
    // Subtle anime hair highlight band
    gg.fillStyle = ink(hairHi, 'print');
    D.rect(gg, -0.24, 0.56, 0.48, 0.06, 0.03);
    // Expressive dark eyes & soft cheek blush
    gg.fillStyle = ink('#1e2238', 'print');
    D.ell(gg, -0.13, 0.30, 0.045, 0.058); D.ell(gg, 0.13, 0.30, 0.045, 0.058);
    gg.fillStyle = ink('#ffffff', 'print');
    D.ell(gg, -0.115, 0.325, 0.016, 0.018); D.ell(gg, 0.145, 0.325, 0.016, 0.018);
    gg.fillStyle = ink('#e59898', 'print');
    D.ell(gg, -0.21, 0.22, 0.045, 0.025); D.ell(gg, 0.21, 0.22, 0.045, 0.025);
  }, { w: 0.94, h: 0.90, name: 'face' });
  const headBack = (P) => {
    const { box } = P;
    P.gradient(P2.shade(hair, 0.10), P2.shade(hair, -0.10), 0.45);
    P.felt(0.45);
    // Smooth curved Makoto Shinkai anime hair-sheen crown arc + delicate strand shading!
    P.layer((gg) => {
      gg.strokeStyle = hairHi;
      gg.lineWidth = box.h * 0.085;
      gg.lineCap = 'round';
      gg.beginPath();
      gg.arc(box.x0 + box.w * 0.5, box.y0 + box.h * 0.48, box.w * 0.30, Math.PI * 1.18, Math.PI * 1.82);
      gg.stroke();
      gg.strokeStyle = '#6c76a8';
      gg.lineWidth = box.h * 0.03;
      gg.beginPath();
      gg.arc(box.x0 + box.w * 0.5, box.y0 + box.h * 0.48, box.w * 0.30, Math.PI * 1.28, Math.PI * 1.72);
      gg.stroke();
    }, hairHi, { lip: 0.4, depth: 0.35 });
  };
  const headY = torsoTop - 0.10;
  card(face, 404, { y: headY, z: Z.face, back: headBack, name: 'face' });

  // Head profile card (trimmed above collar AND trimmed cleanly in front of ponytail plane -> guaranteed 0 clips!)
  const headSide = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(hair); D.ell(gg, -0.05, 0.45, 0.36, 0.40);
    gg.fillStyle = ink(skin); D.ell(gg, 0.16, 0.34, 0.18, 0.24);
  }, { w: 0.85, h: 0.90, name: 'head side' });
  const headSideZ = behind(headSide, Z.face);
  const headSideCut = band(band(headSide[0], torsoTop + GAP - headY, 9, 1), -0.18, 9, 0);
  card(headSide, 405, {
    y: headY, z: headSideZ, ry: PROFILE, name: 'head side',
    cut: headSideCut,
  });

  // Flowing anime ponytail with crimson hair tie & twin fluttering ribbon tails behind headSide
  const ponyPiece = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(hair);
    D.poly(gg, [[-0.17, 0.62], [0.17, 0.62], [0.27, 0.18], [0.14, 0], [-0.04, 0.08], [-0.24, 0.16]]);
    gg.fillStyle = ink(hairHi, 'print');
    D.rect(gg, -0.13, 0.38, 0.26, 0.065, 0.03);
    gg.fillStyle = ink(ribbon, 'print');
    D.rect(gg, -0.16, 0.54, 0.32, 0.10, 0.04);
    D.poly(gg, [[-0.08, 0.54], [-0.20, 0.30], [-0.10, 0.28], [-0.02, 0.52]]);
    D.poly(gg, [[0.08, 0.54], [0.20, 0.30], [0.10, 0.28], [0.02, 0.52]]);
  }, { w: 0.64, h: 0.72, name: 'ponytail' });
  const ponyPivot = new H.THREE.Group();
  ponyPivot.position.set(0, headY + 0.49, headSideZ - 0.18 - T - GAP - 0.08);
  body.add(ponyPivot);
  card(ponyPiece, 406, { y: -0.56, parent: ponyPivot, name: 'ponytail' });

  // Arms snugged cleanly beside torso (rounded sailor puff sleeves + warm skin arms)
  const armPiece = (i) => P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(shirt); D.rect(gg, -0.105, 0.44, 0.21, 0.38, 0.09);
    gg.fillStyle = ink(sailorNavy, 'print'); D.rect(gg, -0.105, 0.44, 0.21, 0.06);
    gg.fillStyle = ink(skin); D.rect(gg, -0.085, 0.04, 0.17, 0.42, 0.065);
  }, { w: 0.28, h: 0.86, name: `arm ${i}` });
  const armX = 0.405 + ext(armPiece(0)).x1 + SIDE;
  const arms = [-armX, armX].map((x, i) => {
    const sh = new H.THREE.Group();
    sh.position.set(x, torsoY + 1.14, Z.torso);
    body.add(sh);
    card(armPiece(i), 430 + i, { y: -0.78, parent: sh, name: `arm ${i}` });
    return sh;
  });

  // School bag hanging cleanly outside the right arm
  const bagPiece = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(bagCol); D.rect(gg, -0.24, 0, 0.48, 0.36, 0.06);
    gg.fillStyle = ink('#5c3824', 'print'); D.rect(gg, -0.24, 0.22, 0.48, 0.04);
    gg.fillStyle = ink('#e5c15a', 'print'); D.rect(gg, -0.05, 0.19, 0.10, 0.08, 0.02);
    gg.fillStyle = ink(bagCol); D.rect(gg, -0.14, 0.34, 0.06, 0.20, 0.02); D.rect(gg, 0.08, 0.34, 0.06, 0.20, 0.02);
  }, { w: 0.56, h: 0.58, name: 'school bag' });
  const bagPivot = new H.THREE.Group();
  bagPivot.position.set(ext(armPiece(1)).x1 + T / 2 + SIDE * 2, -0.68, 0);
  arms[1].add(bagPivot);
  card(bagPiece, 435, { y: -0.44, ry: PROFILE, parent: bagPivot, name: 'school bag' });

  // Scale to heroHeight ~3.6 units
  const box = new H.THREE.Box3().setFromObject(body);
  body.scale.setScalar(H.heroHeight / (box.max.y - box.min.y));

  // Stride animation: legs + arms + fluttering ponytail + gentle bob
  const stride = (walked, gait) => {
    const ph = walked * 2.25;
    const sw = Math.sin(ph) * 0.44 * gait;
    legs[0].rotation.x = sw;
    legs[1].rotation.x = -sw;
    arms[0].rotation.x = -sw * 0.72;
    arms[1].rotation.x = sw * 0.42;
    bagPivot.rotation.x = -sw * 0.22;
    ponyPivot.rotation.x = 0.14 + Math.abs(Math.sin(ph)) * 0.20 * gait;
    body.position.y = Math.abs(Math.sin(ph)) * 0.12 * gait;
  };
  return { node: g, stride };
}

// ---- 2. Retro 2-Car Enoden Coastal Train (folded box cars with glowing windows & roof pantograph) ----
export function buildEnodenTrain(H) {
  const train = new H.THREE.Group();
  const base = { paper: H.paper, thickness: 0.075, edgeWidth: 0.055, pxPerUnit: 56, effects: 1 };

  const makeCarSide = (carIdx) => (P) => {
    const { box } = P;
    // Lower half: Enoden pine-emerald green; upper half: warm cream; gold beltline stripe
    P.gradient(P2.shade(C.enodenCream, 0.06), P2.shade(C.enodenCream, -0.06), 0.5);
    P.felt(0.5);
    P.layer((gg) => {
      gg.fillStyle = C.enodenGreen;
      gg.fillRect(box.x0 - 0.1, box.y0, box.w + 0.2, box.h * 0.44);
      gg.fillStyle = C.enodenGold;
      gg.fillRect(box.x0 - 0.1, box.y0 + box.h * 0.41, box.w + 0.2, box.h * 0.065);
      // Dark undercarriage skirt
      gg.fillStyle = '#38404d';
      gg.fillRect(box.x0 - 0.1, box.y0, box.w + 0.2, box.h * 0.11);
    }, C.enodenGreen, { lip: 0.7, depth: 0.7 });

    // 4 passenger windows + 2 sliding doors with glowing panes
    const winRects = [];
    const nWin = 5;
    for (let i = 0; i < nWin; i++) {
      const fx = 0.09 + i * 0.17;
      const isDoor = i === 1 || i === 3;
      const wx = box.x0 + box.w * fx, ww = box.w * 0.13;
      const wy = box.y0 + box.h * (isDoor ? 0.49 : 0.51);
      const wh = box.h * (isDoor ? 0.34 : 0.30);
      if (isDoor) {
        P.layer((gg) => {
          gg.fillStyle = P2.shade(C.enodenGreen, -0.08);
          gg.fillRect(wx - ww * 0.08, box.y0 + box.h * 0.12, ww * 1.16, box.h * 0.75);
        }, C.enodenGreen, { lip: 0.5, depth: 0.5 });
      }
      winRects.push([wx, wy, ww, wh]);
    }
    for (let wi = 0; wi < winRects.length; wi++) {
      const [rx, ry, rw, rh] = winRects[wi];
      P.layer((gg) => {
        gg.fillStyle = C.ink;
        gg.fillRect(rx - rw * 0.06, ry - rh * 0.06, rw * 1.12, rh * 1.12);
        gg.fillStyle = C.windowWarm;
        gg.fillRect(rx, ry, rw, rh);
        gg.fillStyle = '#fff6dc';
        gg.fillRect(rx + rw * 0.10, ry + rh * 0.12, rw * 0.80, rh * 0.74);
        // Subtle anime interior: warm hanging strap bar + occasional passenger head/shoulder silhouette!
        gg.fillStyle = 'rgba(120, 74, 48, 0.24)';
        gg.fillRect(rx, ry + rh * 0.72, rw, rh * 0.05);
        if ((wi + carIdx) % 2 === 0) {
          gg.fillStyle = 'rgba(84, 58, 52, 0.34)';
          gg.beginPath();
          gg.arc(rx + rw * 0.54, ry + rh * 0.42, rh * 0.16, 0, Math.PI * 2);
          gg.fill();
          gg.beginPath();
          gg.ellipse(rx + rw * 0.54, ry + rh * 0.10, rw * 0.26, rh * 0.24, 0, 0, Math.PI * 2);
          gg.fill();
        }
        // Upper transom window divider bar
        gg.fillStyle = P2.rgba(C.ink, 0.6);
        gg.fillRect(rx, ry + rh * 0.68, rw, rh * 0.045);
      }, C.ink, { lip: 0.5, depth: 0.6 });
    }
    P.glow((gc) => {
      gc.fillStyle = '#ffffff';
      for (const [rx, ry, rw, rh] of winRects) {
        gc.fillRect(rx + rw * 0.05, ry + rh * 0.05, rw * 0.90, rh * 0.90);
      }
    });
    // Cream roof cornice stripe along top edge + retro Enoden round emblem
    P.layer((gg) => {
      gg.fillStyle = '#d4c9af';
      gg.fillRect(box.x0 - 0.1, box.y1 - box.h * 0.08, box.w + 0.2, box.h * 0.08);
      gg.fillStyle = '#f5eed8';
      gg.beginPath();
      gg.arc(box.x0 + box.w * 0.5, box.y0 + box.h * 0.27, box.h * 0.095, 0, Math.PI * 2);
      gg.fill();
      gg.fillStyle = C.enodenGreen;
      gg.beginPath();
      gg.arc(box.x0 + box.w * 0.5, box.y0 + box.h * 0.27, box.h * 0.055, 0, Math.PI * 2);
      gg.fill();
    }, '#f5eed8', { lip: 0.6, depth: 0.5 });
    P.innerShade('#1f2c2a', { alpha: 0.25, blurPx: 8 });
  };

  const makeCarEnd = () => (P) => {
    const { box } = P;
    P.gradient(P2.shade(C.enodenCream, 0.06), P2.shade(C.enodenCream, -0.06), 0.5);
    P.felt(0.5);
    P.layer((gg) => {
      gg.fillStyle = C.enodenGreen;
      gg.fillRect(box.x0 - 0.1, box.y0, box.w + 0.2, box.h * 0.44);
      gg.fillStyle = C.enodenGold;
      gg.fillRect(box.x0 - 0.1, box.y0 + box.h * 0.41, box.w + 0.2, box.h * 0.07);
      // Destination rollsign board above windshields (Kamakura / Enoshima)
      gg.fillStyle = '#2b3244';
      gg.fillRect(box.x0 + box.w * 0.24, box.y1 - box.h * 0.14, box.w * 0.52, box.h * 0.10);
      gg.fillStyle = '#f4ebd4';
      gg.fillRect(box.x0 + box.w * 0.30, box.y1 - box.h * 0.115, box.w * 0.40, box.h * 0.05);
    }, C.enodenGreen, { lip: 0.7, depth: 0.7 });
    // Twin cab windshields + central round headlight
    const r1 = [box.x0 + box.w * 0.14, box.y0 + box.h * 0.52, box.w * 0.31, box.h * 0.28];
    const r2 = [box.x0 + box.w * 0.55, box.y0 + box.h * 0.52, box.w * 0.31, box.h * 0.28];
    for (const [rx, ry, rw, rh] of [r1, r2]) {
      P.layer((gg) => {
        gg.fillStyle = C.ink; gg.fillRect(rx - 0.05, ry - 0.05, rw + 0.1, rh + 0.1);
        gg.fillStyle = C.windowWarm; gg.fillRect(rx, ry, rw, rh);
      }, C.ink, { lip: 0.5, depth: 0.5 });
    }
    // Warm vintage headlight on nose
    P.layer((gg) => {
      gg.fillStyle = '#fff5d4';
      gg.beginPath();
      gg.arc(box.x0 + box.w * 0.5, box.y0 + box.h * 0.26, box.w * 0.11, 0, Math.PI * 2);
      gg.fill();
    }, '#fff5d4', { lip: 0.5, depth: 0.5 });
    P.glow((gc) => {
      gc.fillStyle = '#ffffff';
      for (const [rx, ry, rw, rh] of [r1, r2]) gc.fillRect(rx, ry, rw, rh);
      gc.fillRect(box.x0 + box.w * 0.28, box.y1 - box.h * 0.125, box.w * 0.44, box.h * 0.065);
      gc.beginPath();
      gc.arc(box.x0 + box.w * 0.5, box.y0 + box.h * 0.26, box.w * 0.12, 0, Math.PI * 2);
      gc.fill();
    });
  };

  const makeCarRoof = () => (P) => {
    const { box } = P;
    P.gradient('#8c96a4', '#6d7786', 0.5);
    P.felt(0.5);
    // Cream roof border trim + walkway planks + louvered AC units with twin fans
    P.layer((gg) => {
      gg.fillStyle = '#e6dec8';
      gg.fillRect(box.x0, box.y0, box.w, box.h * 0.07);
      gg.fillRect(box.x0, box.y1 - box.h * 0.07, box.w, box.h * 0.07);
      gg.fillStyle = '#606978';
      gg.fillRect(box.x0 + box.w * 0.08, box.y0 + box.h * 0.44, box.w * 0.84, box.h * 0.12);
    }, '#e6dec8', { lip: 0.5, depth: 0.4 });
    // 2 detailed roof AC housings with circular fan grilles
    for (const fx of [0.16, 0.58]) {
      P.layer((gg) => {
        const ax = box.x0 + box.w * fx, ay = box.y0 + box.h * 0.18, aw = box.w * 0.26, ah = box.h * 0.64;
        gg.fillStyle = '#d4dae2';
        gg.fillRect(ax, ay, aw, ah);
        gg.fillStyle = '#5c6574';
        gg.beginPath();
        gg.arc(ax + aw * 0.32, ay + ah * 0.5, ah * 0.24, 0, Math.PI * 2);
        gg.arc(ax + aw * 0.68, ay + ah * 0.5, ah * 0.24, 0, Math.PI * 2);
        gg.fill();
        gg.fillStyle = '#8b94a4';
        gg.beginPath();
        gg.arc(ax + aw * 0.32, ay + ah * 0.5, ah * 0.10, 0, Math.PI * 2);
        gg.arc(ax + aw * 0.68, ay + ah * 0.5, ah * 0.10, 0, Math.PI * 2);
        gg.fill();
      }, '#d4dae2', { lip: 0.75, depth: 0.75 });
    }
  };

  const buildCar = (xOff, seedBase) => {
    const car = new H.THREE.Group();
    car.position.x = xOff;
    const L = 11.4, W = 3.0, Hc = 3.2;
    const fp = [[-L / 2, W / 2], [L / 2, W / 2], [L / 2, -W / 2], [-L / 2, -W / 2]];
    const body = prismFold(fp, {
      ...base, h: Hc, roof: 'flat', seed: seedBase,
      paints: {
        wall: [makeCarSide(0), makeCarEnd(), makeCarSide(1), makeCarEnd()],
        roof: makeCarRoof(),
      },
    });
    body.position.y = 0.42;
    car.add(body);

    // Paper wheels along front & back edges (exact 0.42 radius!)
    const wheelPts = circlePoly(0.42, 16);
    const wheelPaint = (P) => {
      const { box } = P;
      P.fill('#3d4352');
      P.layer((gg) => {
        gg.fillStyle = '#b4bcc8';
        gg.beginPath();
        gg.arc(0, 0, box.w * 0.28, 0, Math.PI * 2);
        gg.fill();
      }, '#b4bcc8', { lip: 0.5, depth: 0.5 });
    };
    const wMat = makeCard(wheelPts, { ...base, seed: seedBase + 8, paint: wheelPaint, folds: [], back: 'mirror' }).material;
    for (const wx of [-L * 0.34, -L * 0.18, L * 0.18, L * 0.34]) {
      for (const wz of [W / 2 + 0.06, -W / 2 - 0.06]) {
        const w = makeCard(wheelPts, { ...base, seed: seedBase + 9, materials: wMat, folds: [] });
        w.position.set(wx, 0.44, wz);
        car.add(w);
      }
    }

    // Diamond pantograph on roof of car 1
    if (xOff > 0) {
      const pantPts = P2.fromDrawing((gg) => {
        D.rect(gg, -1.1, 0, 2.2, 0.22);
        D.poly(gg, [[-0.5, 0.18], [-1.0, 0.65], [-0.45, 1.15], [0.45, 1.15], [1.0, 0.65], [0.5, 0.18]]);
        D.rect(gg, -0.95, 1.12, 1.9, 0.16);
      }, { w: 2.8, h: 1.7, name: 'pantograph' });
      const pant = makeCard(pantPts, { ...base, seed: seedBase + 15, paint: paperFill('#5b6475'), back: 'mirror' });
      pant.position.set(-1.5, Hc + 0.42, 0);
      car.add(pant);
    }
    return car;
  };

  train.add(buildCar(-6.15, 701));
  train.add(buildCar(6.15, 751));

  // Coupler card between the two cars
  const coupler = makeCard(P2.shape.rect(1.1, 1.2), { ...base, seed: 790, paint: paperFill('#454c5c') });
  coupler.position.set(0, 0.75, 0);
  train.add(coupler);

  // Soft translucent golden headlight beam cone sweeping along the rails at dusk/night!
  const beamGeo = new H.THREE.PlaneGeometry(8.5, 3.6);
  const beamCv = document.createElement('canvas');
  beamCv.width = 128; beamCv.height = 64;
  const bg = beamCv.getContext('2d');
  const bgr = bg.createLinearGradient(0, 32, 128, 32);
  bgr.addColorStop(0, 'rgba(255, 224, 150, 0.75)');
  bgr.addColorStop(0.55, 'rgba(255, 204, 120, 0.24)');
  bgr.addColorStop(1, 'rgba(255, 190, 100, 0.0)');
  bg.fillStyle = bgr;
  bg.beginPath(); bg.moveTo(0, 22); bg.lineTo(128, 2); bg.lineTo(128, 62); bg.lineTo(0, 42); bg.closePath(); bg.fill();
  const beamTex = new H.THREE.CanvasTexture(beamCv);
  beamTex.colorSpace = H.THREE.SRGBColorSpace;
  const beamMat = new H.THREE.MeshBasicMaterial({
    map: beamTex, transparent: true, opacity: 0, depthWrite: false, blending: H.THREE.AdditiveBlending, side: H.THREE.DoubleSide,
  });
  const headBeam = new H.THREE.Mesh(beamGeo, beamMat);
  headBeam.rotation.x = -Math.PI / 2;
  headBeam.position.set(16.0, 0.22, 0);
  train.add(headBeam);

  // Train warm glow & headlight lamp
  const headLight = new H.THREE.PointLight('#ffca78', 0, 16, 1.1);
  headLight.position.set(12.8, 2.0, 0);
  train.add(headLight);
  const cabinLight = new H.THREE.PointLight('#ffc46a', 0, 18, 1.0);
  cabinLight.position.set(0, 2.5, 2.4);
  train.add(cabinLight);

  train.userData.setLights = (k) => {
    headLight.intensity = 4.6 * k;
    cabinLight.intensity = 3.8 * k;
    beamMat.opacity = 0.72 * k;
  };
  return train;
}

// ---- 3. Iconic Kamakura Railway Crossing (踏切) with animated barriers + alternating blinking red lamps ----
export function buildCrossingPost(H, { seed = 801, armDir = 1 } = {}) {
  const g = new H.THREE.Group();
  const base = { paper: H.paper, thickness: 0.075, edgeWidth: 0.055, pxPerUnit: 64, effects: 1 };

  // Main black-and-yellow striped post + X crossbuck + warning box
  const postPts = P2.fromDrawing((gg) => {
    D.rect(gg, -0.42, 0, 0.84, 0.9, 0.08);       // base pedestal
    D.rect(gg, -0.22, 0.8, 0.44, 4.4, 0.06);     // main pole
    D.rect(gg, -0.82, 3.0, 1.64, 0.65, 0.10);    // twin lamp housing
    // Chunky X crossbuck
    D.poly(gg, [[-1.15, 3.85], [-0.85, 3.65], [1.15, 4.75], [0.85, 4.95]]);
    D.poly(gg, [[1.15, 3.85], [0.85, 3.65], [-1.15, 4.75], [-0.85, 4.95]]);
    D.ell(gg, 0, 5.2, 0.36, 0.24);               // top bell dome
  }, { w: 2.5, h: 5.6, name: 'crossing-post' });

  const postPaint = (P) => {
    const { box } = P;
    P.fill(C.crossingYellow);
    P.felt(0.5);
    // Diagonal black hazard stripes on pole & crossbuck
    P.layer((gg) => {
      gg.fillStyle = '#262938';
      for (let i = 0; i < 12; i++) {
        gg.fillRect(box.x0 - 0.2, box.y0 + box.h * (i * 0.085), box.w + 0.4, box.h * 0.042);
      }
    }, '#262938', { lip: 0.4, depth: 0.5 });
    // Lamp dark visor box
    P.layer((gg) => {
      gg.fillStyle = '#2d3242';
      gg.fillRect(box.x0 + box.w * 0.16, box.y0 + box.h * 0.54, box.w * 0.68, box.h * 0.12);
    }, '#2d3242', { lip: 0.6, depth: 0.6 });
    // Yellow-black X crossbuck highlight
    P.layer((gg) => {
      gg.fillStyle = C.crossingYellow;
      gg.fillRect(box.x0 + box.w * 0.08, box.y0 + box.h * 0.68, box.w * 0.84, box.h * 0.18);
      gg.fillStyle = '#262938';
      for (let k = 0; k < 4; k++) {
        gg.fillRect(box.x0 + box.w * (0.14 + k * 0.20), box.y0 + box.h * 0.68, box.w * 0.08, box.h * 0.18);
      }
    }, C.crossingYellow, { lip: 0.5, depth: 0.5 });
  };

  const post = makeCard(postPts, { ...base, seed, paint: postPaint, back: 'mirror' });
  g.add(post);

  // Two separate red warning lamp discs (exact 0.26 radius inside the twin lamp visor box!)
  const lampPts = circlePoly(0.26, 14);
  const makeRedLamp = (lx, sOff) => {
    const paint = (P) => {
      P.fill('#6e1e22');
      P.layer((gg) => {
        gg.fillStyle = '#ff5258';
        gg.beginPath(); gg.arc(0, 0, 0.19, 0, Math.PI * 2); gg.fill();
      }, '#ff5258', { lip: 0.4, depth: 0.4 });
      P.glow((gc) => {
        gc.fillStyle = '#ffffff';
        gc.beginPath(); gc.arc(0, 0, 0.21, 0, Math.PI * 2); gc.fill();
      });
    };
    const m = makeCard(lampPts, { ...base, seed: seed + sOff, paint, glowColor: '#ff3b42', glow: 0.2, folds: [], back: 'mirror' });
    m.position.set(lx, 3.32, 0.10);
    g.add(m);
    return m;
  };
  const lampL = makeRedLamp(-0.42, 12);
  const lampR = makeRedLamp(0.42, 13);

  // Articulated yellow-black crossing barrier arm (hinged at y = 1.45)
  const armPivot = new H.THREE.Group();
  armPivot.position.set(0.18 * armDir, 1.45, 0.14);
  g.add(armPivot);

  const armLen = 5.4;
  const armPts = armDir > 0
    ? [[-0.55, -0.18], [armLen, -0.12], [armLen, 0.12], [-0.55, 0.18]]
    : [[-armLen, -0.12], [0.55, -0.18], [0.55, 0.18], [-armLen, 0.12]];
  const armPaint = (P) => {
    const { box } = P;
    P.fill(C.crossingYellow);
    P.felt(0.45);
    P.layer((gg) => {
      gg.fillStyle = '#252936';
      for (let i = 0; i < 9; i++) {
        gg.fillRect(box.x0 + i * (box.w / 9), box.y0 - 0.1, box.w / 18, box.h + 0.2);
      }
      // Red counterweight tip
      gg.fillStyle = C.crossingRed;
      const tipX = armDir > 0 ? box.x0 : box.x1 - box.w * 0.12;
      gg.fillRect(tipX, box.y0 - 0.1, box.w * 0.12, box.h + 0.2);
    }, '#252936', { lip: 0.4, depth: 0.4 });
  };
  const arm = makeCard(armPts, { ...base, seed: seed + 20, paint: armPaint, folds: [], back: 'mirror' });
  armPivot.add(arm);

  // Red point light for dusk/night crossing reflection on road
  const redPool = new H.THREE.PointLight('#ff4048', 0, 9, 1.2);
  redPool.position.set(0, 3.3, 0.9);
  g.add(redPool);

  // gateDown: 0 = raised (~78 deg up), 1 = lowered horizontally (0 deg)
  g.userData.setGate = (down) => {
    const ang = (1 - down) * 1.32; // radians up
    armPivot.rotation.z = armDir > 0 ? ang : -ang;
  };
  g.userData.setBlink = (active, time) => {
    if (!active) {
      lampL.userData.setGlow?.(0.15);
      lampR.userData.setGlow?.(0.15);
      redPool.intensity = 0;
      return;
    }
    const phase = Math.sin(time * Math.PI * 3.0) > 0;
    lampL.userData.setGlow?.(phase ? 2.6 : 0.15);
    lampR.userData.setGlow?.(phase ? 0.15 : 2.6);
    redPool.intensity = 2.6;
  };
  g.userData.setGate(0);
  g.userData.setBlink(false, 0);
  return g;
}

// ---- 4. Unmanned Coastal Station ("海風ヶ丘 / Umikaze-ga-oka") ----
export function buildStation(H, x, z, opts = {}) {
  const deckPaint = (P) => {
    const { box } = P;
    P.gradient('#c4cbd0', '#aeb6be', 0.5);
    P.felt(0.55);
    P.marks('brick', { color: '#7e8692', alpha: 0.3, size: 0.12 });
    // Iconic Japanese yellow tactile safety strip along trackside edge!
    P.layer((gg) => {
      gg.fillStyle = '#e5be48';
      gg.fillRect(box.x0, box.y0 + box.h * 0.08, box.w, box.h * 0.13);
      gg.fillStyle = '#f2ede0';
      gg.fillRect(box.x0, box.y0 + box.h * 0.02, box.w, box.h * 0.045);
    }, '#e5be48', { lip: 0.7, depth: 0.7 });
  };
  const facePaint = (P) => {
    P.gradient('#9ea6ae', '#848c96', 0.5);
    P.felt(0.55);
    P.marks('brick', { color: '#58606c', alpha: 0.45, size: 0.15 });
  };

  const plat = platform({
    w: 13.5, d: 3.6, h: 1.15, paper: H.paper, seed: 511,
    paints: { face: facePaint, deck: deckPaint, support: facePaint },
    print: H.cardOpts(x, z),
  });
  const platH = H.popup(null, null, { node: plat, x, z, height: 1.4, level: true, ...opts });
  H.walk.add(plat);

  const deck = plat.userData.deck;
  const subHandles = [platH];

  // Station waiting shelter (open timber posts + azure-teal sloped canopy roof + warm pendant lamp)
  const shelterPts = P2.fromDrawing((gg) => {
    // Left & right chunky cedar posts + upper beam + back windscreen with window
    D.rect(gg, -4.4, 0, 0.55, 3.9);
    D.rect(gg, 3.85, 0, 0.55, 3.9);
    D.rect(gg, -0.25, 0, 0.50, 3.9);
    D.rect(gg, -4.6, 3.45, 9.2, 0.55, 0.08);
    // Low wooden back paneling
    D.rect(gg, -4.2, 0, 8.4, 1.35);
    // Sloped coastal blue canopy roof
    D.poly(gg, [[-5.1, 3.75], [5.1, 3.75], [4.6, 4.75], [-4.6, 4.75]]);
  }, { w: 10.4, h: 4.9, name: 'station-shelter' });

  const shelterPaint = (P) => {
    const { box } = P;
    P.gradient(C.wallCream, P2.shade(C.wallCream, -0.07), 0.5);
    P.felt(0.5);
    // Timber wainscoting + coastal ceramic blue tile dado band + timber posts
    P.layer((gg) => {
      gg.fillStyle = C.woodCedar;
      gg.fillRect(box.x0, box.y0, box.w, box.h * 0.25);
      // Blue mosaic coastal tile stripe above wood wainscot
      gg.fillStyle = '#5c8fb8';
      gg.fillRect(box.x0 + box.w * 0.06, box.y0 + box.h * 0.24, box.w * 0.88, box.h * 0.075);
      gg.fillStyle = '#c8dff0';
      for (let t = 0; t < 18; t++) {
        gg.fillRect(box.x0 + box.w * (0.08 + t * 0.048), box.y0 + box.h * 0.255, box.w * 0.025, box.h * 0.042);
      }
      // Vertical cedar posts
      gg.fillStyle = C.woodCedar;
      gg.fillRect(box.x0 + box.w * 0.06, box.y0, box.w * 0.055, box.h * 0.78);
      gg.fillRect(box.x0 + box.w * 0.475, box.y0, box.w * 0.05, box.h * 0.78);
      gg.fillRect(box.x1 - box.w * 0.115, box.y0, box.w * 0.055, box.h * 0.78);
    }, C.woodCedar, { lip: 0.6, depth: 0.6 });

    // Framed coastal route map (left bay) & backlit train timetable board (right bay)!
    const ttLeft = [box.x0 + box.w * 0.16, box.y0 + box.h * 0.38, box.w * 0.24, box.h * 0.22];
    const ttRight = [box.x0 + box.w * 0.59, box.y0 + box.h * 0.38, box.w * 0.24, box.h * 0.22];
    P.layer((gg) => {
      // Left framed route map (Kamakura <-> Enoshima blue line with station dots)
      const [lx, ly, lw, lh] = ttLeft;
      gg.fillStyle = C.woodDark; gg.fillRect(lx - 0.08, ly - 0.08, lw + 0.16, lh + 0.16);
      gg.fillStyle = '#f5f2ea'; gg.fillRect(lx, ly, lw, lh);
      gg.fillStyle = C.enodenGreen; gg.fillRect(lx + lw * 0.10, ly + lh * 0.46, lw * 0.80, lh * 0.10);
      for (let s = 0; s < 5; s++) {
        gg.fillStyle = s === 2 ? '#d44842' : '#f5f2ea';
        gg.beginPath(); gg.arc(lx + lw * (0.16 + s * 0.17), ly + lh * 0.51, lh * 0.10, 0, Math.PI * 2); gg.fill();
      }
      // Right backlit timetable board
      const [rx, ry, rw, rh] = ttRight;
      gg.fillStyle = '#36465c'; gg.fillRect(rx - 0.08, ry - 0.08, rw + 0.16, rh + 0.16);
      gg.fillStyle = '#fff5dc'; gg.fillRect(rx, ry, rw, rh);
      gg.fillStyle = '#3d6ea4'; gg.fillRect(rx, ry + rh * 0.74, rw, rh * 0.26);
      gg.fillStyle = '#747a88';
      for (let r = 0; r < 4; r++) {
        gg.fillRect(rx + rw * 0.08, ry + rh * (0.12 + r * 0.15), rw * 0.84, rh * 0.055);
      }
    }, '#36465c', { lip: 0.55, depth: 0.6 });

    // Coastal Shinkai blue canopy roof with ribs & eave rafters
    P.layer((gg) => {
      gg.fillStyle = C.roofBlue;
      gg.fillRect(box.x0 - 0.1, box.y0 + box.h * 0.75, box.w + 0.2, box.h * 0.26);
      gg.fillStyle = '#689ac8';
      for (let i = 0; i < 12; i++) {
        gg.fillRect(box.x0 + box.w * (0.04 + i * 0.08), box.y0 + box.h * 0.76, box.w * 0.032, box.h * 0.22);
      }
      gg.fillStyle = '#edf3f8';
      gg.fillRect(box.x0 - 0.1, box.y0 + box.h * 0.74, box.w + 0.2, box.h * 0.032);
    }, C.roofBlue, { lip: 0.8, depth: 0.8 });

    // Glowing station sign & 3 warm hanging paper globe lanterns under eaves
    P.layer((gg) => {
      gg.fillStyle = '#fff6dc';
      gg.fillRect(box.x0 + box.w * 0.34, box.y0 + box.h * 0.63, box.w * 0.32, box.h * 0.11);
      gg.fillStyle = '#33689c';
      gg.fillRect(box.x0 + box.w * 0.36, box.y0 + box.h * 0.64, box.w * 0.28, box.h * 0.025);
      gg.fillStyle = C.windowWarm;
      for (const lx of [0.22, 0.50, 0.78]) {
        gg.beginPath(); gg.arc(box.x0 + box.w * lx, box.y0 + box.h * 0.66, box.h * 0.048, 0, Math.PI * 2); gg.fill();
      }
    }, '#fff6dc', { lip: 0.5, depth: 0.5 });
    P.glow((gc) => {
      gc.fillStyle = '#ffffff';
      gc.fillRect(box.x0 + box.w * 0.35, box.y0 + box.h * 0.64, box.w * 0.30, box.h * 0.09);
      gc.fillRect(ttRight[0] + 0.04, ttRight[1] + 0.04, ttRight[2] - 0.08, ttRight[3] - 0.08);
      for (const lx of [0.22, 0.50, 0.78]) {
        gc.beginPath(); gc.arc(box.x0 + box.w * lx, box.y0 + box.h * 0.66, box.h * 0.056, 0, Math.PI * 2); gc.fill();
      }
    });
  };
  const shH = H.popup(shelterPts, shelterPaint, { parent: deck, x: -0.6, z: -2.4, yaw: 0, order: platH.order + 0.4 });
  H.glowing(shH.group);
  subHandles.push(shH);

  // Iconic Japanese Unmanned-Station IC Card Reader Post (Suica/PASMO tap pillar at platform left entrance!)
  const icPts = P2.fromDrawing((gg) => {
    D.rect(gg, -0.34, 0, 0.68, 1.55, 0.08);
    D.poly(gg, [[-0.36, 1.48], [0.36, 1.48], [0.28, 1.88], [-0.28, 1.88]]);
  }, { w: 1.1, h: 2.2, name: 'ic-gate' });
  const icPaint = (P) => {
    const { box } = P;
    P.gradient('#d8dfe8', '#b4beca', 0.5);
    P.felt(0.45);
    P.layer((gg) => {
      gg.fillStyle = '#2d6ea8';
      gg.fillRect(box.x0 + box.w * 0.16, box.y0 + box.h * 0.66, box.w * 0.68, box.h * 0.24);
      gg.fillStyle = '#8ef0ff';
      gg.fillRect(box.x0 + box.w * 0.26, box.y0 + box.h * 0.72, box.w * 0.48, box.h * 0.12);
    }, '#2d6ea8', { lip: 0.5, depth: 0.5 });
    P.glow((gc) => {
      gc.fillStyle = '#ffffff';
      gc.fillRect(box.x0 + box.w * 0.24, box.y0 + box.h * 0.70, box.w * 0.52, box.h * 0.15);
    });
  };
  const icH = H.popup(icPts, icPaint, { parent: deck, x: -5.6, z: -1.4, yaw: 0.15, order: platH.order + 0.55 });
  icH.group.traverse((o) => {
    if (o.isMesh && Array.isArray(o.material) && o.material[0]?.emissiveMap) o.material[0].emissive.set('#96ecff');
  });
  H.glowing(icH.group);
  subHandles.push(icH);

  // Wooden platform bench
  const benchPts = P2.fromDrawing((gg) => {
    D.rect(gg, -1.6, 0.55, 3.2, 0.35, 0.06);
    D.rect(gg, -1.5, 1.0, 3.0, 0.42, 0.06);
    D.rect(gg, -1.25, 0, 0.32, 1.1);
    D.rect(gg, 0.93, 0, 0.32, 1.1);
  }, { w: 3.4, h: 1.5, name: 'station-bench' });
  subHandles.push(H.popup(benchPts, paperFill(C.woodCedar), { parent: deck, x: -0.6, z: -1.5, yaw: 0, order: platH.order + 0.6 }));

  // Classic Japanese blue-bar station nameboard sign on the right end of platform
  const signPts = P2.fromDrawing((gg) => {
    D.rect(gg, -1.1, 0, 0.26, 2.3);
    D.rect(gg, 0.84, 0, 0.26, 2.3);
    D.rect(gg, -1.35, 1.45, 2.7, 1.25, 0.10);
  }, { w: 2.9, h: 2.8, name: 'station-sign' });
  const signPaint = (P) => {
    const { box } = P;
    P.fill('#f2efe6');
    P.felt(0.45);
    P.layer((gg) => {
      gg.fillStyle = '#3b6ea5';
      gg.fillRect(box.x0 + box.w * 0.08, box.y0 + box.h * 0.64, box.w * 0.84, box.h * 0.08);
      gg.fillStyle = C.enodenGreen;
      gg.fillRect(box.x0 + box.w * 0.08, box.y0 + box.h * 0.56, box.w * 0.84, box.h * 0.05);
      // Stylised kanji blocks for "海風"
      gg.fillStyle = C.ink;
      gg.fillRect(box.x0 + box.w * 0.24, box.y0 + box.h * 0.77, box.w * 0.20, box.h * 0.12);
      gg.fillRect(box.x0 + box.w * 0.54, box.y0 + box.h * 0.77, box.w * 0.20, box.h * 0.12);
    }, '#3b6ea5', { lip: 0.5, depth: 0.5 });
    P.glow((gc) => {
      gc.fillStyle = '#ffffff';
      gc.fillRect(box.x0 + box.w * 0.08, box.y0 + box.h * 0.56, box.w * 0.84, box.h * 0.36);
    });
  };
  const signH = H.popup(signPts, signPaint, { parent: deck, x: 4.5, z: -1.8, yaw: -0.12, order: platH.order + 0.7 });
  H.glowing(signH.group);
  subHandles.push(signH);

  return subHandles;
}

// ---- 5. Japanese Hillside Houses & Coastal Shops (4 variants) ----
export function buildJapaneseHouse(H, x, z, { variant = 0, yaw = 0, scale = 1, order = null } = {}) {
  const specs = [
    { w: 5.6, d: 4.2, wallH: 3.8, roofH: 1.8, wall: C.wallCream, roof: C.roofSlate, door: true, noren: '#3c5e8a', ac: true },
    { w: 4.8, d: 3.8, wallH: 4.4, roofH: 1.6, wall: C.wallWarm, roof: C.roofTerra, door: true, awning: '#447ba8', ac: true },
    { w: 5.2, d: 4.0, wallH: 3.5, roofH: 1.7, wall: C.wallMint, roof: C.roofTeal, door: false, windows: 2, ac: true },
    { w: 4.6, d: 3.6, wallH: 4.8, roofH: 1.5, wall: C.wallBlue, roof: C.roofSlate, door: true, noren: '#b85042', ac: false },
  ];
  const sp = specs[variant % specs.length];
  const house = boxFold({
    w: sp.w, d: sp.d, wallH: sp.wallH, roofH: sp.roofH, overhang: 0.38,
    paper: H.paper, seed: 600 + variant * 31 + Math.round(Math.abs(x * 7 + z * 13)),
    print: H.cardOpts(x, z, scale),
    paints: {
      front: makeWindowWall({ wall: sp.wall, windows: sp.windows ?? 2, door: sp.door, noren: sp.noren, awning: sp.awning, ac: sp.ac }),
      gable: makeWindowWall({ wall: P2.shade(sp.wall, -0.05), windows: 1, door: false }),
      roof: makeKawaraRoof(sp.roof),
    },
  });
  const h = H.popup(null, null, { node: house, x, z, yaw, scale, height: (sp.wallH + sp.roofH) * scale, solid: sp.w * 0.45, order });
  H.glowing(h.group);
  return h;
}

// ---- 6. Iconic Glowing Japanese Roadside Vending Machine (自販機) ----
export function buildVendingMachine(H, x, z, { yaw = 0, order = null } = {}) {
  const frontPaint = (P) => {
    const { box } = P;
    P.gradient('#edf3f8', '#d2dce6', 0.5);
    P.felt(0.45);
    // Top blue accent header
    P.layer((gg) => {
      gg.fillStyle = C.vendingBlue;
      gg.fillRect(box.x0, box.y1 - box.h * 0.14, box.w, box.h * 0.14);
      // Display showcase recess
      gg.fillStyle = '#e8f6ff';
      gg.fillRect(box.x0 + box.w * 0.10, box.y0 + box.h * 0.42, box.w * 0.80, box.h * 0.40);
      // Tiny colourful drink bottle/can rows!
      const cans = ['#e0584e', '#4c96cc', '#5aa66c', '#e6b848', '#f2e8d4'];
      for (let row = 0; row < 3; row++) {
        const ry = box.y0 + box.h * (0.46 + row * 0.12);
        for (let col = 0; col < 5; col++) {
          gg.fillStyle = cans[(row * 2 + col) % cans.length];
          gg.fillRect(box.x0 + box.w * (0.14 + col * 0.145), ry, box.w * 0.10, box.h * 0.08);
        }
      }
      // Dispense slot at bottom
      gg.fillStyle = '#364054';
      gg.fillRect(box.x0 + box.w * 0.14, box.y0 + box.h * 0.10, box.w * 0.72, box.h * 0.18);
    }, C.vendingBlue, { lip: 0.6, depth: 0.6 });
    P.glow((gc) => {
      gc.fillStyle = '#ffffff';
      gc.fillRect(box.x0 + box.w * 0.10, box.y0 + box.h * 0.42, box.w * 0.80, box.h * 0.40);
    });
  };
  const sidePaint = paperFill('#d8e2ec');
  const vm = prismFold([[-1.1, 0.7], [1.1, 0.7], [1.1, -0.7], [-1.1, -0.7]], {
    h: 3.1, roof: 'flat', paper: H.paper, seed: 840, print: H.cardOpts(x, z),
    paints: { wall: [frontPaint, sidePaint, sidePaint, sidePaint], roof: paperFill('#b8c4d2') },
  });
  // Tint vending machine glow to crisp cool-warm Shinkai cyan-white!
  vm.traverse((o) => {
    if (o.isMesh && Array.isArray(o.material) && o.material[0]?.emissiveMap) {
      o.material[0].emissive.set(C.vendingGlow);
    }
  });
  const h = H.popup(null, null, { node: vm, x, z, yaw, height: 3.1, solid: 1.1, order });
  H.glowing(h.group);
  return h;
}

// ---- 7. Japanese Utility Pole + Streetlamp + Optional Orange Convex Road Mirror ----
export function buildUtilityPole(H, x, z, { yaw = 0, mirror = false, order = null, seed = 860 } = {}) {
  const pts = P2.fromDrawing((gg) => {
    D.rect(gg, -0.20, 0, 0.40, 7.6, 0.06);           // pole shaft
    D.rect(gg, -1.45, 6.5, 2.9, 0.28, 0.06);         // upper cross-arm
    D.rect(gg, -1.1, 5.7, 2.2, 0.24, 0.06);          // lower cross-arm
    D.rect(gg, 0.18, 4.7, 1.35, 0.22, 0.06);         // streetlamp arm
    D.ell(gg, 1.48, 4.62, 0.36, 0.22);               // lamp shade & bulb
    if (mirror) {
      D.rect(gg, -1.05, 3.25, 0.9, 0.18);            // convex mirror bracket
      D.ell(gg, -1.15, 3.35, 0.56, 0.56);            // Japanese orange roadside convex mirror!
    }
  }, { w: 4.2, h: 8.4, name: 'utility-pole' });

  const paint = (P) => {
    const { box } = P;
    P.gradient('#8a8c92', '#6d7078', 0.5);
    P.felt(0.5);
    P.layer((gg) => {
      // Dark transformer / warning band
      gg.fillStyle = '#4c5260';
      gg.fillRect(box.x0 + box.w * 0.36, box.y0 + box.h * 0.70, box.w * 0.28, box.h * 0.14);
      // Yellow-black pole wrap
      gg.fillStyle = C.crossingYellow;
      gg.fillRect(box.x0 + box.w * 0.42, box.y0 + box.h * 0.16, box.w * 0.16, box.h * 0.12);
      // Warm streetlamp bulb
      gg.fillStyle = C.windowWarm;
      gg.beginPath();
      gg.arc(box.x0 + box.w * 0.88, box.y0 + box.h * 0.58, box.w * 0.08, 0, Math.PI * 2);
      gg.fill();
      if (mirror) {
        gg.fillStyle = '#df6a32';
        gg.beginPath();
        gg.arc(box.x0 + box.w * 0.16, box.y0 + box.h * 0.42, box.w * 0.15, 0, Math.PI * 2);
        gg.fill();
        gg.fillStyle = '#c8dff2';
        gg.beginPath();
        gg.arc(box.x0 + box.w * 0.16, box.y0 + box.h * 0.42, box.w * 0.10, 0, Math.PI * 2);
        gg.fill();
      }
    }, '#4c5260', { lip: 0.5, depth: 0.6 });
    P.glow((gc) => {
      gc.fillStyle = '#ffffff';
      gc.beginPath();
      gc.arc(box.x0 + box.w * 0.88, box.y0 + box.h * 0.58, box.w * 0.10, 0, Math.PI * 2);
      gc.fill();
    });
  };
  const h = H.popup(pts, paint, { x, z, yaw, cross: 'half-front', second: { pts: [[-0.9, 0], [0.9, 0], [0.22, 2.2], [-0.22, 2.2]], ymax: 2.2 }, solid: 0.5, order });
  H.glowing(h.group);
  return h;
}

// ---- 8. Vermilion Shinto Torii Gate + Stone Lantern ----
export function buildToriiGate(H, x, z, { yaw = 0, scale = 1, order = null } = {}) {
  const pts = P2.fromDrawing((gg) => {
    D.rect(gg, -1.9, 0, 0.58, 4.5, 0.06);
    D.rect(gg, 1.32, 0, 0.58, 4.5, 0.06);
    D.rect(gg, -2.55, 3.45, 5.1, 0.44, 0.08);
    D.poly(gg, [[-3.15, 4.45], [-2.5, 4.10], [2.5, 4.10], [3.15, 4.45], [2.85, 4.92], [0, 4.68], [-2.85, 4.92]]);
    D.rect(gg, -0.32, 3.65, 0.64, 0.68, 0.04); // center plaque
  }, { w: 6.5, h: 5.1, name: 'torii' });
  const paint = (P) => {
    const { box } = P;
    P.gradient(P2.shade(C.toriiRed, 0.10), P2.shade(C.toriiRed, -0.14), 0.45);
    P.felt(0.5);
    P.layer((gg) => {
      // Dark stone base shoes & black top kasagi cap
      gg.fillStyle = '#323544';
      gg.fillRect(box.x0, box.y0, box.w, box.h * 0.11);
      gg.fillRect(box.x0, box.y1 - box.h * 0.11, box.w, box.h * 0.11);
      // Gold plaque trim
      gg.fillStyle = '#e5be58';
      gg.fillRect(box.x0 + box.w * 0.45, box.y0 + box.h * 0.72, box.w * 0.10, box.h * 0.12);
    }, '#323544', { lip: 0.6, depth: 0.6 });
    P.innerShade('#5e1814', { alpha: 0.3, blurPx: 7 });
  };
  return H.popup(pts, paint, { x, z, yaw, scale, order });
}

export function buildStoneLantern(H, x, z, { yaw = 0, order = null } = {}) {
  const pts = P2.fromDrawing((gg) => {
    D.rect(gg, -0.58, 0, 1.16, 0.42, 0.08);
    D.rect(gg, -0.26, 0.38, 0.52, 1.05, 0.05);
    D.rect(gg, -0.55, 1.38, 1.10, 0.78, 0.08);
    D.poly(gg, [[-0.90, 2.08], [0, 2.75], [0.90, 2.08]]);
  }, { w: 2.0, h: 2.85, name: 'stone-lantern' });
  const paint = (P) => {
    const { box } = P;
    P.gradient('#bab8b0', '#96948c', 0.5);
    P.felt(0.55);
    P.marks('dot', { color: '#6b6c66', alpha: 0.35, size: 0.05 });
    P.layer((gg) => {
      gg.fillStyle = C.windowWarm;
      gg.fillRect(box.x0 + box.w * 0.32, box.y0 + box.h * 0.52, box.w * 0.36, box.h * 0.18);
    }, C.windowWarm, { lip: 0.5, depth: 0.5 });
    P.glow((gc) => {
      gc.fillStyle = '#ffffff';
      gc.fillRect(box.x0 + box.w * 0.32, box.y0 + box.h * 0.52, box.w * 0.36, box.h * 0.18);
    });
  };
  const h = H.popup(pts, paint, { x, z, yaw, cross: 'half', order });
  H.glowing(h.group);
  return h;
}

// ---- 9. Coastal Headland Lighthouse (octagonal prism + glowing lantern room) ----
export function buildLighthouse(H, x, z, { order = null } = {}) {
  const ngon = (n, r) => Array.from({ length: n }, (_, k) => [r * Math.cos(2 * Math.PI * k / n), r * Math.sin(2 * Math.PI * k / n)]);
  const wallPaint = (P) => {
    const { box } = P;
    P.fill('#f2eee6');
    P.felt(0.5);
    P.layer((gg) => {
      gg.fillStyle = C.toriiRed;
      gg.fillRect(box.x0 - 0.1, box.y0 + box.h * 0.18, box.w + 0.2, box.h * 0.18);
      gg.fillRect(box.x0 - 0.1, box.y0 + box.h * 0.54, box.w + 0.2, box.h * 0.18);
      // Glowing lantern gallery at top
      gg.fillStyle = C.windowWarm;
      gg.fillRect(box.x0 + box.w * 0.16, box.y0 + box.h * 0.80, box.w * 0.68, box.h * 0.15);
    }, C.toriiRed, { lip: 0.5, depth: 0.5 });
    P.glow((gc) => {
      gc.fillStyle = '#ffffff';
      gc.fillRect(box.x0 + box.w * 0.16, box.y0 + box.h * 0.80, box.w * 0.68, box.h * 0.15);
    });
  };
  const tower = prismFold(ngon(8, 1.55), {
    h: 6.4, roof: 'pyramid', roofH: 1.5, paper: H.paper, seed: 910, print: H.cardOpts(x, z),
    paints: { wall: wallPaint, roof: paperFill(C.toriiRed) },
  });
  const h = H.popup(null, null, { node: tower, x, z, height: 7.9, order });
  H.glowing(h.group);
  return h;
}

// ---- 10. Signature Shinkai Towering Cumulonimbus Cloud Banks & Distant Island Headland ----
export function buildCloudBank(H, x, z, { w = 16, h = 9, layers = 3, yaw = 0, order = null, seed = 950 } = {}) {
  const rnd = P2.rng(seed);
  const stackLayers = [];
  for (let i = 0; i < layers; i++) {
    const frac = i / Math.max(1, layers - 1);
    const lw = w * (1 - frac * 0.22);
    const lh = h * (1 - frac * 0.28);
    const pts = P2.roughen(P2.shape.mound(rnd, { w: lw, h: lh, lobes: 6 + (i % 2), depth: 0.22 }), rnd);
    const colTop = i === 0 ? C.cloudLit : P2.mix(C.cloudLit, C.cloudMid, frac * 0.45);
    const colBot = P2.mix(C.cloudMid, C.cloudShade, 0.35 + frac * 0.35);
    const paint = (P) => {
      const { box } = P;
      P.gradient(colTop, colBot, 0.35);
      P.felt(0.35);
      // Iconic Shinkai anime cumulus billowing inner shadow puff layers
      P.layer((gg) => {
        gg.fillStyle = P2.mix(colBot, '#7f98c8', 0.35);
        for (let k = 0; k < 4; k++) {
          gg.beginPath();
          gg.arc(box.x0 + box.w * (0.2 + k * 0.2), box.y0 + box.h * (0.24 + (k % 2) * 0.10), box.h * 0.26, 0, Math.PI * 2);
          gg.fill();
        }
      }, colBot, { lip: 0.85, depth: 0.55 });
      // Crisp sunlit white rim puffs along top
      P.layer((gg) => {
        gg.fillStyle = '#fbfcff';
        for (let k = 0; k < 3; k++) {
          gg.beginPath();
          gg.arc(box.x0 + box.w * (0.26 + k * 0.24), box.y0 + box.h * (0.64 + (k === 1 ? 0.12 : 0)), box.h * 0.22, 0, Math.PI * 2);
          gg.fill();
        }
      }, '#fbfcff', { lip: 0.7, depth: 0.4 });
    };
    stackLayers.push({ pts, paint, d: i * 1.1, dx: (i - 1) * 1.2 });
  }
  return H.stack(x, z, stackLayers, { yaw, order, sway: 0.08 });
}

// ---- 11. Coastal Flora, Props & Paper Watercraft ----
export function makeFloraFactories(rnd) {
  const between = (a, b) => a + rnd() * (b - a);

  // Japanese Coastal Black Pine (slotted cross, tiered chunky needle pads)
  const coastalPine = () => {
    const h = between(6.8, 8.8), w = h * between(0.72, 0.86);
    const pts = P2.roughen(P2.fromDrawing((gg) => {
      D.rect(gg, -w * 0.10, 0, w * 0.20, h * 0.55, 0.12);
      D.ell(gg, -w * 0.18, h * 0.48, w * 0.30, h * 0.16);
      D.ell(gg, w * 0.20, h * 0.58, w * 0.28, h * 0.16);
      D.ell(gg, -w * 0.12, h * 0.74, w * 0.30, h * 0.16);
      D.ell(gg, w * 0.04, h * 0.88, w * 0.24, h * 0.14);
    }, { w: w * 1.15, h: h * 1.12, name: 'coastal-pine' }), rnd);
    const paint = (P) => {
      const { box } = P;
      P.gradient(C.pineMid, C.pineDeep, 0.5);
      P.felt(0.55);
      // Fat gnarled cedar trunk
      P.layer((gg) => {
        gg.fillStyle = C.woodDark;
        P2.fillLimb(gg, 0, box.y0, -box.w * 0.04, box.y0 + box.h * 0.35, box.w * 0.03, box.y0 + box.h * 0.65, box.w * 0.16, box.w * 0.07);
      }, C.woodDark, { lip: 0.5, depth: 0.6 });
      // Layered scalloped pine needle clouds in 2 contrasting tones
      const pads = [
        [-0.20, 0.48, 0.28], [0.20, 0.58, 0.26], [-0.10, 0.74, 0.27], [0.05, 0.88, 0.22],
      ];
      for (const [px, py, pr] of pads) {
        P.layer((gg) => {
          gg.fillStyle = C.pineMid;
          gg.beginPath();
          gg.ellipse(box.x0 + box.w * (0.5 + px), box.y0 + box.h * py, box.w * pr, box.h * 0.11, 0, 0, Math.PI * 2);
          gg.fill();
          gg.fillStyle = '#79a882';
          gg.beginPath();
          gg.ellipse(box.x0 + box.w * (0.48 + px), box.y0 + box.h * (py + 0.03), box.w * pr * 0.62, box.h * 0.055, 0, 0, Math.PI * 2);
          gg.fill();
        }, C.pineMid, { lip: 0.75, depth: 0.7 });
      }
    };
    return [pts, paint];
  };

  // Coastal Sakura Tree (slotted cross, layered blush petals & warm cherry blossoms)
  const sakuraTree = () => {
    const h = between(6.6, 8.4), w = h * between(0.82, 0.94);
    const pts = P2.roughen(P2.fromDrawing((gg) => {
      D.rect(gg, -w * 0.11, 0, w * 0.22, h * 0.42, 0.1);
      D.ell(gg, 0, h * 0.68, w * 0.48, h * 0.34);
      D.ell(gg, -w * 0.26, h * 0.58, w * 0.24, h * 0.20);
      D.ell(gg, w * 0.26, h * 0.60, w * 0.24, h * 0.20);
    }, { w: w * 1.15, h: h * 1.12, name: 'sakura-tree' }), rnd);
    const paint = (P) => {
      const { box } = P;
      P.gradient(C.sakuraLight, C.sakuraPink, 0.45);
      P.felt(0.5);
      P.layer((gg) => {
        gg.fillStyle = C.woodDark;
        P2.fillLimb(gg, 0, box.y0, 0, box.y0 + box.h * 0.28, -box.w * 0.14, box.y0 + box.h * 0.54, box.w * 0.16, box.w * 0.05);
        P2.fillLimb(gg, 0, box.y0 + box.h * 0.22, box.w * 0.06, box.y0 + box.h * 0.38, box.w * 0.18, box.y0 + box.h * 0.56, box.w * 0.11, box.w * 0.04);
      }, C.woodDark, { lip: 0.5, depth: 0.6 });
      // Bold countable blossom clusters in 3 tones (cream-pink, sakura, deep rose)
      const cols = ['#fdf0f3', '#f2b8c8', '#d67892'];
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2 + (i % 3) * 0.2;
        const rad = 0.14 + (i % 4) * 0.075;
        const cx = box.x0 + box.w * (0.5 + Math.cos(a) * rad * 1.15);
        const cy = box.y0 + box.h * (0.67 + Math.sin(a) * rad * 0.72);
        const col = cols[i % cols.length];
        P.layer((gg) => {
          gg.fillStyle = col;
          for (let p = 0; p < 5; p++) {
            const pa = (p / 5) * Math.PI * 2;
            gg.beginPath();
            gg.arc(cx + Math.cos(pa) * box.w * 0.04, cy + Math.sin(pa) * box.w * 0.04, box.w * 0.048, 0, Math.PI * 2);
            gg.fill();
          }
          gg.fillStyle = '#f2c868';
          gg.beginPath(); gg.arc(cx, cy, box.w * 0.022, 0, Math.PI * 2); gg.fill();
        }, col, { lip: 0.6, depth: 0.5 });
      }
    };
    return [pts, paint];
  };

  // Kamakura Coastal Hydrangea Bush (紫阳花 — layered cobalt/periwinkle/lavender flower pom-poms!)
  const hydrangea = (hueIdx = 0) => {
    const w = between(3.6, 4.8), h = w * 0.58;
    const pts = P2.roughen(P2.shape.mound(rnd, { w, h, lobes: 7, depth: 0.16 }), rnd);
    const blooms = [C.hydrangeaBlue, C.hydrangeaViolet, C.hydrangeaPink];
    const main = blooms[hueIdx % blooms.length];
    const alt = blooms[(hueIdx + 1) % blooms.length];
    const paint = (P) => {
      const { box } = P;
      P.gradient('#5b8460', '#3d6148', 0.5);
      P.felt(0.5);
      // Broad coastal leaves
      P.layer((gg) => {
        gg.fillStyle = '#477052';
        for (let i = 0; i < 6; i++) {
          P2.fillLeaf(gg, box.x0 + box.w * (0.14 + i * 0.14), box.y0 + box.h * 0.28, box.w * 0.22, -0.5 + (i % 2) * 1.0, 0.42);
        }
      }, '#477052', { lip: 0.6, depth: 0.6 });
      // Round hydrangea pom-pom flower clusters
      const spots = [[0.24, 0.55, main], [0.50, 0.70, alt], [0.74, 0.52, main], [0.38, 0.36, P2.mix(main, '#eef4ff', 0.35)], [0.62, 0.36, P2.mix(alt, '#eef4ff', 0.35)]];
      for (const [fx, fy, col] of spots) {
        const cx = box.x0 + box.w * fx, cy = box.y0 + box.h * fy;
        P.layer((gg) => {
          gg.fillStyle = col;
          for (let k = 0; k < 6; k++) {
            const a = (k / 6) * Math.PI * 2;
            gg.beginPath();
            gg.arc(cx + Math.cos(a) * box.w * 0.05, cy + Math.sin(a) * box.w * 0.05, box.w * 0.055, 0, Math.PI * 2);
            gg.fill();
          }
          gg.fillStyle = '#f5f2e6';
          gg.beginPath(); gg.arc(cx, cy, box.w * 0.025, 0, Math.PI * 2); gg.fill();
        }, col, { lip: 0.7, depth: 0.6 });
      }
    };
    return [pts, paint];
  };

  // Parked Japanese Bicycle (妈妈车 / Mamachari with front basket, fully connected silhouette!)
  const bicycle = () => {
    const pts = P2.fromDrawing((gg) => {
      D.ell(gg, -0.72, 0.48, 0.48, 0.48);
      D.ell(gg, 0.72, 0.48, 0.48, 0.48);
      D.rect(gg, -0.82, 0.40, 1.64, 0.22); // chainstay connecting both wheels
      D.poly(gg, [[-0.72, 0.48], [-0.15, 0.48], [0.48, 1.05], [-0.42, 1.05]]);
      D.rect(gg, -0.48, 0.55, 0.20, 0.65); // seat post connecting saddle!
      D.rect(gg, -0.62, 1.12, 0.42, 0.18, 0.06); // saddle
      D.rect(gg, 0.36, 0.48, 0.20, 0.92); // fork + stem
      D.rect(gg, 0.26, 1.26, 0.44, 0.16, 0.05); // handlebars
      D.rect(gg, 0.52, 0.95, 0.48, 0.38, 0.06); // front basket
    }, { w: 3.0, h: 1.9, name: 'bicycle' });
    const paint = (P) => {
      const { box } = P;
      P.fill('#4d85a6');
      P.felt(0.45);
      P.layer((gg) => {
        gg.fillStyle = '#323846';
        gg.beginPath(); gg.arc(box.x0 + box.w * 0.24, box.y0 + box.h * 0.32, box.h * 0.27, 0, Math.PI * 2); gg.fill();
        gg.beginPath(); gg.arc(box.x0 + box.w * 0.76, box.y0 + box.h * 0.32, box.h * 0.27, 0, Math.PI * 2); gg.fill();
        gg.fillStyle = '#ede8dc';
        gg.beginPath(); gg.arc(box.x0 + box.w * 0.24, box.y0 + box.h * 0.32, box.h * 0.15, 0, Math.PI * 2); gg.fill();
        gg.beginPath(); gg.arc(box.x0 + box.w * 0.76, box.y0 + box.h * 0.32, box.h * 0.15, 0, Math.PI * 2); gg.fill();
        gg.fillStyle = '#c89b62';
        gg.fillRect(box.x0 + box.w * 0.70, box.y0 + box.h * 0.64, box.w * 0.22, box.h * 0.24);
      }, '#323846', { lip: 0.5, depth: 0.5 });
    };
    return [pts, paint];
  };

  // Classic Red Japanese Postbox (郵便ポスト)
  const postbox = () => {
    const pts = P2.fromDrawing((gg) => {
      D.rect(gg, -0.34, 0, 0.68, 0.32, 0.06);
      D.rect(gg, -0.18, 0.28, 0.36, 0.78);
      D.rect(gg, -0.46, 1.0, 0.92, 1.15, 0.12);
      D.rect(gg, -0.52, 2.02, 1.04, 0.22, 0.08);
    }, { w: 1.5, h: 2.6, name: 'postbox' });
    const paint = (P) => {
      const { box } = P;
      P.gradient('#d4443c', '#ae302c', 0.45);
      P.felt(0.45);
      P.layer((gg) => {
        gg.fillStyle = '#323644';
        gg.fillRect(box.x0 + box.w * 0.22, box.y0 + box.h * 0.74, box.w * 0.56, box.h * 0.07);
        gg.fillStyle = '#f4f0e4';
        gg.fillRect(box.x0 + box.w * 0.32, box.y0 + box.h * 0.56, box.w * 0.36, box.h * 0.05);
        gg.fillRect(box.x0 + box.w * 0.45, box.y0 + box.h * 0.46, box.w * 0.10, box.h * 0.15);
      }, '#323644', { lip: 0.5, depth: 0.5 });
    };
    return [pts, paint];
  };

  // Low Japanese Coastal Stone/Timber Garden Wall
  const gardenFence = (len = 4.2) => {
    const pts = P2.fromDrawing((gg) => {
      D.rect(gg, -len / 2, 0, len, 1.15, 0.08);
      D.rect(gg, -len / 2 - 0.12, 1.06, len + 0.24, 0.22, 0.06);
    }, { w: len + 0.8, h: 1.7, name: 'garden-fence' });
    const paint = (P) => {
      const { box } = P;
      P.gradient('#c4bfb6', '#a39e95', 0.5);
      P.felt(0.55);
      P.marks('brick', { color: '#6b6762', alpha: 0.4, size: 0.14 });
      P.layer((gg) => {
        gg.fillStyle = C.roofSlate;
        gg.fillRect(box.x0, box.y1 - box.h * 0.18, box.w, box.h * 0.18);
      }, C.roofSlate, { lip: 0.7, depth: 0.6 });
    };
    return [pts, paint];
  };

  // White Japanese Coastal Guardrail (海边护栏)
  const guardrail = (len = 4.6) => {
    const pts = P2.fromDrawing((gg) => {
      D.rect(gg, -len / 2, 0.62, len, 0.38, 0.08);
      for (const px of [-len * 0.42, 0, len * 0.42]) D.rect(gg, px - 0.16, 0, 0.32, 0.85);
    }, { w: len + 0.2, h: 1.1, name: 'guardrail' });
    const paint = (P) => {
      const { box } = P;
      P.gradient('#f2f4f8', '#d4dce6', 0.5);
      P.felt(0.45);
      P.layer((gg) => {
        gg.fillStyle = '#9aa8bc';
        gg.fillRect(box.x0, box.y0 + box.h * 0.74, box.w, box.h * 0.08);
        gg.fillStyle = '#e59a3a'; // tiny reflector dot
        gg.fillRect(box.x0 + box.w * 0.46, box.y0 + box.h * 0.66, box.w * 0.08, box.h * 0.14);
      }, '#9aa8bc', { lip: 0.6, depth: 0.5 });
    };
    return [pts, paint];
  };

  // Japanese Coastal Bus Stop Sign
  const busStop = () => {
    const pts = P2.fromDrawing((gg) => {
      D.rect(gg, -0.45, 0, 0.90, 0.40, 0.08);
      D.rect(gg, -0.14, 0.35, 0.28, 2.35);
      D.ell(gg, 0, 2.85, 0.58, 0.58);
      D.rect(gg, -0.35, 1.35, 0.70, 0.78, 0.06);
    }, { w: 1.4, h: 3.55, name: 'bus-stop' });
    const paint = (P) => {
      const { box } = P;
      P.fill('#edeae0');
      P.felt(0.45);
      P.layer((gg) => {
        gg.fillStyle = '#366da6';
        gg.beginPath(); gg.arc(box.x0 + box.w * 0.5, box.y0 + box.h * 0.80, box.w * 0.38, 0, Math.PI * 2); gg.fill();
        gg.fillStyle = '#f5f2ea';
        gg.fillRect(box.x0 + box.w * 0.16, box.y0 + box.h * 0.76, box.w * 0.68, box.h * 0.07);
        gg.fillStyle = '#c84840';
        gg.fillRect(box.x0 + box.w * 0.28, box.y0 + box.h * 0.42, box.w * 0.44, box.h * 0.16);
      }, '#366da6', { lip: 0.5, depth: 0.5 });
    };
    return [pts, paint];
  };

  // Paper Sailboat on the Shinkai Sea
  const sailboat = (accent = C.sailRed) => {
    const pts = P2.fromDrawing((gg) => {
      D.poly(gg, [[-1.35, 0.46], [1.35, 0.46], [0.92, 0], [-0.92, 0]]);
      D.rect(gg, -0.09, 0.42, 0.18, 2.15);
      D.poly(gg, [[0.04, 0.56], [0.04, 2.50], [1.18, 0.62]]);
      D.poly(gg, [[-0.06, 0.62], [-0.06, 2.15], [-0.88, 0.66]]);
    }, { w: 2.8, h: 2.6, name: 'sailboat' });
    const paint = (P) => {
      const { box } = P;
      P.gradient(C.sailWhite, '#dfd8c8', 0.5);
      P.felt(0.45);
      P.layer((gg) => {
        gg.fillStyle = accent;
        gg.fillRect(box.x0 - 0.1, box.y0, box.w + 0.2, box.h * 0.18);
        gg.fillRect(box.x0 + box.w * 0.48, box.y0 + box.h * 0.42, box.w * 0.38, box.h * 0.07);
      }, accent, { lip: 0.6, depth: 0.5 });
    };
    return [pts, paint];
  };

  // Layered Paper Sea Wave Crest (for coastal ocean depth)
  const seaWave = (w = 5.4, h = 1.15) => {
    const pts = P2.shape.waves(rnd, { w, h, n: 4, amp: 0.28 });
    const paint = (P) => {
      const { box } = P;
      P.gradient(C.seaShallow, C.seaDeep, 0.45);
      P.felt(0.4);
      P.layer((gg) => {
        gg.fillStyle = C.foam;
        gg.fillRect(box.x0, box.y1 - box.h * 0.28, box.w, box.h * 0.28);
      }, C.foam, { lip: 0.8, depth: 0.5 });
    };
    return [pts, paint];
  };

  // Coastal Ginger Cat perched by the seawall
  const coastalCat = () => {
    const pts = P2.fromDrawing((gg) => {
      D.ell(gg, 0, 0.55, 0.45, 0.55);
      D.ell(gg, 0.08, 1.18, 0.34, 0.30);
      D.poly(gg, [[-0.20, 1.38], [-0.06, 1.62], [0.06, 1.40]]);
      D.poly(gg, [[0.08, 1.40], [0.22, 1.62], [0.34, 1.38]]);
      D.poly(gg, [[-0.36, 0.25], [-0.68, 0.65], [-0.52, 0.82], [-0.26, 0.44]]);
    }, { w: 1.4, h: 1.7, name: 'coastal-cat' });
    const paint = (P) => {
      const { box } = P;
      P.gradient('#e69c52', '#c87834', 0.5);
      P.felt(0.5);
      P.layer((gg) => {
        gg.fillStyle = '#f8f0e0';
        gg.beginPath(); gg.ellipse(box.x0 + box.w * 0.58, box.y0 + box.h * 0.32, box.w * 0.18, box.h * 0.22, 0, 0, Math.PI * 2); gg.fill();
        gg.fillStyle = C.ink;
        gg.beginPath(); gg.arc(box.x0 + box.w * 0.50, box.y0 + box.h * 0.72, box.w * 0.035, 0, Math.PI * 2); gg.fill();
        gg.beginPath(); gg.arc(box.x0 + box.w * 0.66, box.y0 + box.h * 0.72, box.w * 0.035, 0, Math.PI * 2); gg.fill();
      }, '#f8f0e0', { lip: 0.4, depth: 0.4 });
    };
    return [pts, paint];
  };

  // Coastal Stone Rock / Tetrapod cluster along breakwater
  const seaRock = () => {
    const w = between(3.0, 4.4), h = w * 0.52;
    const pts = P2.roughen(P2.shape.mound(rnd, { w, h, lobes: 4, depth: 0.14 }), rnd);
    const paint = (P) => {
      P.gradient('#a4aab2', '#7e8692', 0.45);
      P.felt(0.55);
      P.marks('brick', { color: '#565e6a', alpha: 0.32, size: 0.14 });
      P.innerShade('#454c58', { alpha: 0.3, blurPx: 7 });
    };
    return [pts, paint];
  };

  // Distant Enoshima-style Green Island Silhouette (for top-left of 9:16 sea)
  const headland = (w = 13, h = 4.6) => {
    const pts = P2.roughen(P2.shape.hill(rnd, { w, h, bumps: 3 }), rnd);
    const paint = (P) => {
      const { box } = P;
      P.gradient('#5b847a', '#3d6368', 0.45);
      P.felt(0.5);
      P.layer((gg) => {
        gg.fillStyle = '#7ea48d';
        gg.fillRect(box.x0, box.y0 + box.h * 0.52, box.w, box.h * 0.48);
      }, '#7ea48d', { lip: 0.7, depth: 0.5 });
    };
    return [pts, paint];
  };

  return { coastalPine, sakuraTree, hydrangea, bicycle, postbox, gardenFence, guardrail, busStop, sailboat, seaWave, coastalCat, seaRock, headland };
}

// ---- 12. Japanese Utility Pole Catenary Power Lines (signature Makoto Shinkai aerial lines!) ----
export function buildPowerLines(H, spans) {
  const g = new H.THREE.Group();
  const mat = new H.THREE.MeshBasicMaterial({ color: '#30364a', side: H.THREE.DoubleSide, transparent: true, opacity: 0 });
  const wires = [];

  for (const { from, to, sag = 0.85, count = 2, spread = 0.45 } of spans) {
    for (let k = 0; k < count; k++) {
      const off = count === 1 ? 0 : (k - (count - 1) / 2) * spread;
      const dx = to[0] - from[0], dz = to[2] - from[2];
      const len = Math.hypot(dx, dz) || 1;
      const nx = -dz / len, nz = dx / len;
      const p0 = new H.THREE.Vector3(from[0] + nx * off, from[1], from[2] + nz * off);
      const p2 = new H.THREE.Vector3(to[0] + nx * off, to[1], to[2] + nz * off);
      const p1 = p0.clone().lerp(p2, 0.5);
      p1.y -= sag;
      const curve = new H.THREE.QuadraticBezierCurve3(p0, p1, p2);
      const pts = curve.getPoints(18);
      // Build a thin flat paper ribbon strip (width 0.045) facing up-forward so it stays matte and crisp
      const pos = [], idx = [];
      const hw = 0.032;
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        pos.push(p.x, p.y - hw, p.z, p.x, p.y + hw, p.z);
        if (i < pts.length - 1) {
          const a = i * 2;
          idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
        }
      }
      const geo = new H.THREE.BufferGeometry();
      geo.setAttribute('position', new H.THREE.Float32BufferAttribute(pos, 3));
      geo.setIndex(idx);
      const mesh = new H.THREE.Mesh(geo, mat);
      g.add(mesh);
      wires.push(mesh);
    }
  }
  H.scene.add(g);
  return {
    group: g,
    setReveal(k, nightK = 0) {
      mat.opacity = 0.78 * k;
      // Slightly cooler dark silhouette at blue hour so wires slice cleanly across twilight!
      mat.color.set(nightK > 0.5 ? '#1c2440' : '#32384c');
    },
  };
}

// ---- 13. Shinkai Pacific Ocean Sunset Gold Reflection Path & Blue-Hour Shimmer ----
export function buildSeaShimmer(H, shoreZFn) {
  const g = new H.THREE.Group();
  const rnd = P2.rng(1123);

  // Create a soft crisp paper-stroke ripple texture for sea reflection slivers
  const cv = document.createElement('canvas');
  cv.width = 128; cv.height = 32;
  const ctx = cv.getContext('2d');
  const gr = ctx.createLinearGradient(0, 16, 128, 16);
  gr.addColorStop(0, 'rgba(255,255,255,0)');
  gr.addColorStop(0.2, 'rgba(255,255,255,0.92)');
  gr.addColorStop(0.5, 'rgba(255,255,255,1.0)');
  gr.addColorStop(0.8, 'rgba(255,255,255,0.92)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gr;
  ctx.beginPath();
  ctx.roundRect(4, 7, 120, 18, 9);
  ctx.fill();
  const tex = new H.THREE.CanvasTexture(cv);
  tex.colorSpace = H.THREE.SRGBColorSpace;

  const sunMat = new H.THREE.MeshBasicMaterial({
    map: tex, color: '#fff8ea', transparent: true, opacity: 0.25, depthWrite: false,
  });
  const warmNearMat = new H.THREE.MeshBasicMaterial({
    map: tex, color: '#ffc870', transparent: true, opacity: 0.0, depthWrite: false,
  });

  // Main diagonal Shinkai sun-path corridor across the Pacific Ocean (upper-left sun -> crossing shore!)
  const glints = [];
  for (let i = 0; i < 64; i++) {
    const depth = i / 64; // 0 = near shore, 1 = far sea
    const z = -14.2 - depth * 28.0 + (rnd() - 0.5) * 1.4;
    const pathCenterX = -3.5 - depth * 9.0; // angles gently toward low sunset key on upper left!
    const spread = 5.5 + depth * 11.5;
    const x = pathCenterX + (rnd() - 0.5) * spread * 2;
    if (z > shoreZFn(x) - 0.8) continue;
    const w = 1.6 + rnd() * 2.8 + depth * 1.8;
    const h = 0.22 + rnd() * 0.18;
    const mesh = new H.THREE.Mesh(new H.THREE.PlaneGeometry(w, h), sunMat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, 0.045, z);
    g.add(mesh);
    glints.push({ mesh, x0: x, ph: rnd() * Math.PI * 2, spd: 0.9 + rnd() * 1.4, w0: w });
  }

  // Warm coastal reflections right beneath the lighthouse, crossing & station at Blue Hour!
  const coastalReflections = [];
  for (const [cx, cz, span] of [[-13.0, -23.0, 2.8], [8.5, -14.5, 4.5], [1.5, -14.8, 3.0]]) {
    for (let k = 0; k < 7; k++) {
      const rx = cx + (rnd() - 0.5) * span;
      const rz = cz - 0.6 - k * 0.95;
      const w = 1.2 + rnd() * 1.5;
      const mesh = new H.THREE.Mesh(new H.THREE.PlaneGeometry(w, 0.20), warmNearMat);
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.set(rx, 0.05, rz);
      g.add(mesh);
      coastalReflections.push({ mesh, x0: rx, ph: rnd() * 6.28 });
    }
  }

  H.scene.add(g);
  const colDay = new H.THREE.Color('#e8f6ff');
  const colGold = new H.THREE.Color('#ffbe6b');
  const colRose = new H.THREE.Color('#ff9488');
  const colMoon = new H.THREE.Color('#a4d0ff');
  const tmpCol = new H.THREE.Color();

  return {
    update(t, { goldenK, kataK, nightK }) {
      // Smoothly morph sea shimmer palette: white noon -> molten Shinkai gold -> rose kataware -> silver-blue moon
      tmpCol.copy(colDay);
      if (goldenK > 0) tmpCol.lerp(colGold, goldenK);
      if (kataK > 0) tmpCol.lerp(colRose, kataK * 0.72);
      if (nightK > 0) tmpCol.lerp(colMoon, nightK);
      sunMat.color.copy(tmpCol);
      // Brightest during Golden Hour & Kataware-doki sunset!
      const sunsetBoost = Math.max(goldenK * (1 - nightK * 0.75), kataK * (1 - nightK * 0.5));
      sunMat.opacity = 0.24 + 0.62 * sunsetBoost + 0.14 * nightK;
      warmNearMat.opacity = 0.62 * nightK;

      for (const gl of glints) {
        const s = 0.75 + 0.35 * Math.sin(t * gl.spd + gl.ph);
        gl.mesh.scale.x = s;
        gl.mesh.position.x = gl.x0 + Math.sin(t * 0.45 + gl.ph) * 0.35;
      }
      for (const cr of coastalReflections) {
        cr.mesh.scale.x = 0.72 + 0.38 * Math.sin(t * 1.8 + cr.ph);
      }
    },
  };
}

// ---- 14. Blue-Hour Twinkling Paper Stars & Poetic Makoto Shinkai Comet Streak ----
export function buildSkyMagic(H) {
  const g = new H.THREE.Group();
  const rnd = P2.rng(2026);

  // Delicate 4-point star sparkle texture
  const scv = document.createElement('canvas');
  scv.width = 64; scv.height = 64;
  const sg = scv.getContext('2d');
  sg.fillStyle = '#ffffff';
  sg.beginPath();
  sg.moveTo(32, 4); sg.quadraticCurveTo(34, 30, 60, 32);
  sg.quadraticCurveTo(34, 34, 32, 60); sg.quadraticCurveTo(30, 34, 4, 32);
  sg.quadraticCurveTo(30, 30, 32, 4); sg.fill();
  const starTex = new H.THREE.CanvasTexture(scv);
  starTex.colorSpace = H.THREE.SRGBColorSpace;

  const stars = [];
  for (let i = 0; i < 22; i++) {
    const mat = new H.THREE.MeshBasicMaterial({
      map: starTex, color: i % 3 === 0 ? '#ffe8b8' : '#d8ecff', transparent: true, opacity: 0, depthWrite: false,
    });
    const sz = 0.55 + rnd() * 0.55;
    const m = new H.THREE.Mesh(new H.THREE.PlaneGeometry(sz, sz), mat);
    // Placed right in the upper 25% of the 9:16 blue-hour sea/cloud zone (visible in camera frustum!)
    m.position.set(-12 + rnd() * 30, 1.8 + rnd() * 3.2, -25 - rnd() * 11);
    m.rotation.x = -0.78;
    g.add(m);
    stars.push({ m, mat, ph: rnd() * Math.PI * 2, spd: 2.0 + rnd() * 2.2 });
  }

  // Iconic Makoto Shinkai shooting star / comet tail (crisp cyan-white head + rose-blue fading tail!)
  const ccv = document.createElement('canvas');
  ccv.width = 256; ccv.height = 48;
  const cg = ccv.getContext('2d');
  const cgr = cg.createLinearGradient(0, 24, 256, 24);
  cgr.addColorStop(0, 'rgba(160, 200, 255, 0)');
  cgr.addColorStop(0.5, 'rgba(235, 195, 255, 0.55)');
  cgr.addColorStop(0.88, 'rgba(230, 248, 255, 0.96)');
  cgr.addColorStop(1, 'rgba(255, 255, 255, 1)');
  cg.fillStyle = cgr;
  cg.beginPath(); cg.moveTo(0, 24); cg.lineTo(244, 15); cg.arc(244, 24, 9, -Math.PI / 2, Math.PI / 2); cg.lineTo(0, 24); cg.fill();
  // Bright 4-point star flare at comet head
  cg.fillStyle = '#ffffff';
  cg.beginPath();
  cg.moveTo(244, 4); cg.quadraticCurveTo(246, 22, 256, 24);
  cg.quadraticCurveTo(246, 26, 244, 44); cg.quadraticCurveTo(242, 26, 232, 24);
  cg.quadraticCurveTo(242, 22, 244, 4); cg.fill();
  const cometTex = new H.THREE.CanvasTexture(ccv);
  cometTex.colorSpace = H.THREE.SRGBColorSpace;
  const cometMat = new H.THREE.MeshBasicMaterial({
    map: cometTex, transparent: true, opacity: 0, depthWrite: false, blending: H.THREE.AdditiveBlending, side: H.THREE.DoubleSide,
  });
  const comet = new H.THREE.Mesh(new H.THREE.PlaneGeometry(10.5, 1.35), cometMat);
  comet.position.set(-8, 3.2, -31);
  comet.rotation.set(-0.78, 0, -0.22);
  g.add(comet);

  H.scene.add(g);
  return {
    update(t, nightK) {
      for (const s of stars) {
        const tw = 0.45 + 0.55 * Math.sin(t * s.spd + s.ph);
        s.mat.opacity = nightK * 0.90 * tw;
      }
      // Poetic comet arcs gently across the upper blue-hour frame from t = 15.8 to 19.3 s!
      if (t >= 15.8 && t <= 19.3) {
        const u = (t - 15.8) / 3.5;
        const fade = Math.sin(u * Math.PI);
        cometMat.opacity = Math.min(1, fade * 1.45) * nightK;
        comet.position.set(-9 + u * 24, 3.8 - u * 1.4, -33.5 + u * 5.0);
      } else {
        cometMat.opacity = 0;
      }
    },
  };
}
