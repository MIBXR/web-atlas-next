/* ==========================================================================
   THE AUXILIARY POINT — GEMINI DEEP THINK
   Deterministic 6.0s Kinetic Engine:
   - Euclidean Olympiad Auxiliary Point Construction converging at P* ✦
   - Directional Singularity Lighting & Backlit Sculpting
   - 1:1 Pixel-Aligned X-Ray Silverpoint & Inverted Woodcut Engraving Lenses
   - 10M Context NIAH Radial Attention Radar + IMO 35/42 Gold Proof Depth
   ========================================================================== */

(() => {
  'use strict';

  const STAGE_W = 1920;
  const STAGE_H = 1080;
  const CYCLE_SEC = 6.0;
  const TWO_PI = Math.PI * 2;

  // Measured fingertip coordinates on assets/gemini-chan.png (1536 x 1024)
  // Placed at left=328, top=152, scale=0.90 -> 1382.4 x 921.6
  const CHAR_SRC_W = 1536;
  const CHAR_SRC_H = 1024;
  const CHAR_LEFT = 328;
  const CHAR_TOP = 152;
  const CHAR_SCALE = 0.90;

  // Auxiliary Point Singularity P* ✦ kissing Gemini-chan's outstretched index fingertip
  const INDEX_TIP_X = CHAR_LEFT + 199 * CHAR_SCALE - 3.0; // 504.1 px
  const INDEX_TIP_Y = CHAR_TOP + 349 * CHAR_SCALE;        // 466.1 px
  const MID_TIP_X = CHAR_LEFT + 197 * CHAR_SCALE - 1.5;   // 503.8 px
  const MID_TIP_Y = CHAR_TOP + 408 * CHAR_SCALE;          // 519.2 px

  const LIGHT_LOCAL_X = (INDEX_TIP_X - CHAR_LEFT) / CHAR_SCALE; // ~195.7
  const LIGHT_LOCAL_Y = (INDEX_TIP_Y - CHAR_TOP) / CHAR_SCALE;  // ~349.0

  // Exact 1:1 stage pixel coordinates of the two X-Ray engraving viewports (matching CSS)
  const FIG02_WIN = { x: 1137, y: 583, w: 264, h: 196 };
  const XRAY_DARK_WIN = { x: 651, y: 619, w: 194, h: 144 };

  const BREATH_AMP = 3.0;

  const COLOR = {
    cyan: '#58B8FF',
    violet: '#9A6BFF',
    rose: '#F0589E',
    gold: '#F5C754',
    paper: '#F2F3FA',
    ink: '#161B30',
  };

  const params = new URLSearchParams(window.location.search);
  const fixedTimeParam = params.get('t');
  const fixedTime = fixedTimeParam !== null && !Number.isNaN(parseFloat(fixedTimeParam))
    ? parseFloat(fixedTimeParam)
    : null;

  let reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // =========================================================================
  // 1. Proportional Full-Viewport Stage Scaling (Zero Scrollbar, Zero Crop)
  // =========================================================================
  const posterStage = document.getElementById('posterStage');
  function updateStageScale() {
    const scale = Math.min(window.innerWidth / STAGE_W, window.innerHeight / STAGE_H);
    posterStage.style.setProperty('--stage-scale', String(scale));
  }
  updateStageScale();
  window.addEventListener('resize', updateStageScale);

  // =========================================================================
  // 2. Floating Tilted 4-Side Deckle-Edge Dark Matte Slab
  //    Leaves crisp pale blueprint paper margins on top & left so FIG. 01
  //    straddles the torn foil seam with unmistakable floating contrast!
  // =========================================================================
  function buildDeckleSlab() {
    // 4 tilted corners of the handmade cotton dark slab (~ -4.6 deg tilt)
    const TL = [118, 174];
    const TR = [896, 108];
    const BR = [786, 1044];
    const BL = [52, 1020];

    function tearEdge(p0, p1, steps, seed, ampScale) {
      const dx = p1[0] - p0[0];
      const dy = p1[1] - p0[1];
      const len = Math.hypot(dx, dy);
      // Outward normal
      const nx = dy / len;
      const ny = -dx / len;
      const pts = [];
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        // Taper tear amplitude softly at corners so joints stay crisp
        const cornerMask = Math.sin(Math.min(1, u * 9) * Math.PI * 0.5) *
                           Math.sin(Math.min(1, (1 - u) * 9) * Math.PI * 0.5);
        const tear = (
          Math.sin(u * 27.0 + seed) * 4.8 +
          Math.sin(u * 67.0 + seed * 2.3) * 2.5 +
          Math.sin(u * 149.0 + seed * 4.1) * 1.25 +
          Math.cos(u * 293.0 + seed * 1.7) * 0.65
        ) * ampScale * cornerMask;
        pts.push([
          p0[0] + dx * u + nx * tear,
          p0[1] + dy * u + ny * tear,
        ]);
      }
      return pts;
    }

    const topEdge = tearEdge(TL, TR, 90, 0.6, 0.85);
    const rightEdge = tearEdge(TR, BR, 140, 1.9, 1.15);
    const botEdge = tearEdge(BR, BL, 80, 3.1, 0.72);
    const leftEdge = tearEdge(BL, TL, 110, 4.4, 0.88);

    const allPts = [
      ...topEdge,
      ...rightEdge.slice(1),
      ...botEdge.slice(1),
      ...leftEdge.slice(1),
    ];

    const polyD = allPts
      .map(([x, y], idx) => `${idx === 0 ? 'M' : 'L'} ${x.toFixed(2)},${y.toFixed(2)}`)
      .join(' ') + ' Z';

    // Inner foil accent runs along top & right prominent edges
    const innerPts = [...topEdge, ...rightEdge.slice(1)];
    const innerD = innerPts
      .map(([x, y], idx) => `${idx === 0 ? 'M' : 'L'} ${(x - 3.6).toFixed(2)},${(y + 3.2).toFixed(2)}`)
      .join(' ');

    document.getElementById('slabFillPath').setAttribute('d', polyD);
    document.getElementById('slabClipPath').setAttribute('d', polyD);
    document.getElementById('slabFoilOuter').setAttribute('d', polyD);
    document.getElementById('slabFoilInner').setAttribute('d', innerD);
  }
  buildDeckleSlab();

  // =========================================================================
  // 3. Celestial Halo Disk Radial Degree Ticks (72 divisions = 5 deg each)
  // =========================================================================
  const haloTickRing = document.getElementById('haloTickRing');
  function buildHaloTicks() {
    const cx = 1124;
    const cy = 496;
    const NS = 'http://www.w3.org/2000/svg';
    const frag = document.createDocumentFragment();

    for (let i = 0; i < 72; i++) {
      const deg = i * 5;
      const rad = (deg * Math.PI) / 180;
      const isMajor = i % 6 === 0;
      const rInner = isMajor ? 432 : 442;
      const rOuter = 450;

      const line = document.createElementNS(NS, 'line');
      line.setAttribute('x1', (cx + Math.cos(rad) * rInner).toFixed(2));
      line.setAttribute('y1', (cy + Math.sin(rad) * rInner).toFixed(2));
      line.setAttribute('x2', (cx + Math.cos(rad) * rOuter).toFixed(2));
      line.setAttribute('y2', (cy + Math.sin(rad) * rOuter).toFixed(2));
      line.setAttribute('stroke', isMajor ? 'rgba(116, 138, 206, 0.48)' : 'rgba(116, 138, 206, 0.24)');
      line.setAttribute('stroke-width', isMajor ? '1.15' : '0.7');
      frag.appendChild(line);

      if (i % 18 === 0) {
        const dot = document.createElementNS(NS, 'circle');
        dot.setAttribute('cx', (cx + Math.cos(rad) * 424).toFixed(2));
        dot.setAttribute('cy', (cy + Math.sin(rad) * 424).toFixed(2));
        dot.setAttribute('r', '2.1');
        dot.setAttribute('fill', i % 36 === 0 ? COLOR.cyan : COLOR.violet);
        dot.setAttribute('fill-opacity', '0.82');
        frag.appendChild(dot);
      }
    }
    haloTickRing.appendChild(frag);
  }
  buildHaloTicks();

  // =========================================================================
  // 4. DOM & Canvas Context Handles
  // =========================================================================
  const characterCanvas = document.getElementById('characterCanvas');
  const charCtx = characterCanvas.getContext('2d');

  const kineticCanvas = document.getElementById('kineticCanvas');
  const kCtx = kineticCanvas.getContext('2d');

  const fig01Canvas = document.getElementById('fig01Canvas');
  const f1Ctx = fig01Canvas.getContext('2d');

  const fig02Canvas = document.getElementById('fig02Canvas');
  const f2Ctx = fig02Canvas.getContext('2d');

  const xrayDarkCanvas = document.getElementById('xrayDarkCanvas');
  const xdCtx = xrayDarkCanvas.getContext('2d');

  const fig03Canvas = document.getElementById('fig03Canvas');
  const f3Ctx = fig03Canvas.getContext('2d');

  const characterRig = document.getElementById('characterRig');
  const nodeLeaderGroup = document.getElementById('nodeLeaderGroup');
  const nodeTag = document.getElementById('nodeTag');
  const metalSheen = document.getElementById('metalSheen');
  const telemetryPulse = document.getElementById('telemetryPulse');

  let litBaseCanvas = null;
  let rimLightCanvas = null;
  let silverpointCanvas = null;
  let darkWoodcutCanvas = null;

  function clamp01(v) {
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }

  function smoothstep(edge0, edge1, x) {
    const t = clamp01((x - edge0) / (edge1 - edge0));
    return t * t * (3 - 2 * t);
  }

  // =========================================================================
  // 5. Offscreen Precomputation: Directional Singularity Lighting & Engravings
  // =========================================================================
  function buildCharacterArtMaps(img) {
    const W = CHAR_SRC_W;
    const H = CHAR_SRC_H;
    const total = W * H;

    const srcC = document.createElement('canvas');
    srcC.width = W;
    srcC.height = H;
    const sCtx = srcC.getContext('2d', { willReadFrequently: true });
    sCtx.drawImage(img, 0, 0, W, H);
    const srcData = sCtx.getImageData(0, 0, W, H).data;

    const lum = new Float32Array(total);
    const alp = new Float32Array(total);
    for (let i = 0; i < total; i++) {
      const p = i * 4;
      lum[i] = (0.299 * srcData[p] + 0.587 * srcData[p + 1] + 0.114 * srcData[p + 2]) / 255;
      alp[i] = srcData[p + 3] / 255;
    }

    litBaseCanvas = document.createElement('canvas');
    litBaseCanvas.width = W; litBaseCanvas.height = H;
    const litCtx = litBaseCanvas.getContext('2d');
    const litImg = litCtx.createImageData(W, H);
    const litOut = litImg.data;

    rimLightCanvas = document.createElement('canvas');
    rimLightCanvas.width = W; rimLightCanvas.height = H;
    const rimCtx = rimLightCanvas.getContext('2d');
    const rimImg = rimCtx.createImageData(W, H);
    const rimOut = rimImg.data;

    silverpointCanvas = document.createElement('canvas');
    silverpointCanvas.width = W; silverpointCanvas.height = H;
    const spCtx = silverpointCanvas.getContext('2d');
    const spImg = spCtx.createImageData(W, H);
    const spOut = spImg.data;

    darkWoodcutCanvas = document.createElement('canvas');
    darkWoodcutCanvas.width = W; darkWoodcutCanvas.height = H;
    const dwCtx = darkWoodcutCanvas.getContext('2d');
    const dwImg = dwCtx.createImageData(W, H);
    const dwOut = dwImg.data;

    function sampleAlpha(x, y) {
      const ix = x | 0;
      const iy = y | 0;
      if (ix < 0 || ix >= W || iy < 0 || iy >= H) return 0;
      return alp[iy * W + ix];
    }

    // ---- Pass A: Directional Singularity Sculpted Base + Crisp Rim Light Map ----
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const i = y * W + x;
        const p = i * 4;
        const a = alp[i];

        if (a > 0.004) {
          const r0 = srcData[p];
          const g0 = srcData[p + 1];
          const b0 = srcData[p + 2];

          const dx = x - LIGHT_LOCAL_X;
          const dy = y - LIGHT_LOCAL_Y;
          const dist = Math.hypot(dx, dy) + 1e-4;
          const toLx = -dx / dist;
          const toLy = -dy / dist;

          // 1) Opposite-side deep indigo-violet backlit shadow gradient
          const axisPos = (x - 420) * 0.88 + (y - 260) * 0.36;
          let shadowAmt = smoothstep(260, 920, axisPos);

          // Protect face & heterochromia eyes so expression stays radiant
          const faceDist = Math.hypot((x - 765) * 0.92, (y - 285) * 1.15);
          const faceProtect = 1.0 - smoothstep(85, 195, faceDist);
          shadowAmt *= (1.0 - faceProtect * 0.78);

          const farBack = smoothstep(880, 1280, x);
          const totalShade = clamp01(shadowAmt * 0.44 + farBack * 0.20);

          const mulR = 1.0 - totalShade * 0.74;
          const mulG = 1.0 - totalShade * 0.78;
          const mulB = 1.0 - totalShade * 0.46;

          // 2) Subtle near-field key lift (keeps warm skin & crisp palm details natural)
          const nearKey = Math.exp(-dist / 170);
          const midKey = Math.exp(-dist / 520) * smoothstep(900, 460, x);

          // 3) True physical directional rim-light sampling toward P* singularity
          const a2 = sampleAlpha(x + toLx * 2.2, y + toLy * 2.2);
          const a5 = sampleAlpha(x + toLx * 5.2, y + toLy * 5.2);
          const a10 = sampleAlpha(x + toLx * 10.0, y + toLy * 10.0);
          const a16 = sampleAlpha(x + toLx * 16.0, y + toLy * 16.0);

          const sharpEdge = clamp01((a - a2) * 0.85 + (a - a5) * 0.65);
          const wrapEdge = clamp01((a - a10) * 0.36 + (a - a16) * 0.24);

          const rimFalloff = smoothstep(960, 110, dist) * (0.42 + 0.58 * Math.exp(-dist / 500));
          const leftFacingBias = smoothstep(980, 620, x);
          const rimStrength = clamp01((sharpEdge * 1.25 + wrapEdge * 0.36) * rimFalloff * (0.30 + 0.70 * leftFacingBias));

          let innerHighlight = 0;
          if (x > 2 && x < W - 3 && y > 2 && y < H - 3 && dist < 760) {
            const lAhead = lum[((y + Math.round(toLy * 3)) * W) + (x + Math.round(toLx * 3))];
            const lCur = lum[i];
            const slope = clamp01((lCur - lAhead) * 2.4);
            innerHighlight = slope * Math.exp(-dist / 420) * 0.26;
          }

          let r = r0 * mulR + nearKey * 14 + midKey * 6;
          let g = g0 * mulG + nearKey * 22 + midKey * 9;
          let b = b0 * mulB + nearKey * 32 + midKey * 16;

          litOut[p] = Math.min(255, Math.max(0, Math.round(r)));
          litOut[p + 1] = Math.min(255, Math.max(0, Math.round(g)));
          litOut[p + 2] = Math.min(255, Math.max(0, Math.round(b)));
          litOut[p + 3] = srcData[p + 3];

          const fingertipKiss = Math.exp(-dist / 58) * 0.42;
          const glowAmt = clamp01(rimStrength * 0.98 + innerHighlight + fingertipKiss);
          if (glowAmt > 0.008) {
            const whiteHot = clamp01(sharpEdge * (0.45 + nearKey * 0.85));
            const goldHint = clamp01(Math.exp(-Math.hypot(x - 205, y - 410) / 130) * 0.58);
            const rr = (96 * (1 - whiteHot) + 255 * whiteHot + goldHint * 135) * glowAmt;
            const gg = (204 * (1 - whiteHot) + 255 * whiteHot + goldHint * 64) * glowAmt;
            const bb = (255 * (1 - whiteHot * 0.08) - goldHint * 52) * glowAmt;
            rimOut[p] = Math.min(255, Math.max(0, Math.round(rr)));
            rimOut[p + 1] = Math.min(255, Math.max(0, Math.round(gg)));
            rimOut[p + 2] = Math.min(255, Math.max(0, Math.round(bb)));
            rimOut[p + 3] = srcData[p + 3];
          }
        }
      }
    }

    // ---- Pass B: High-Precision Silverpoint Copperplate & Inverted Dark Woodcut Maps ----
    const margin = 36;
    const regions = [
      {
        mode: 'silverpoint',
        x0: Math.max(2, Math.floor((FIG02_WIN.x - CHAR_LEFT) / CHAR_SCALE) - margin),
        y0: Math.max(2, Math.floor((FIG02_WIN.y - CHAR_TOP) / CHAR_SCALE) - margin),
        x1: Math.min(W - 3, Math.ceil((FIG02_WIN.x + FIG02_WIN.w - CHAR_LEFT) / CHAR_SCALE) + margin),
        y1: Math.min(H - 3, Math.ceil((FIG02_WIN.y + FIG02_WIN.h - CHAR_TOP) / CHAR_SCALE) + margin),
      },
      {
        mode: 'darkwoodcut',
        x0: Math.max(2, Math.floor((XRAY_DARK_WIN.x - CHAR_LEFT) / CHAR_SCALE) - margin),
        y0: Math.max(2, Math.floor((XRAY_DARK_WIN.y - CHAR_TOP) / CHAR_SCALE) - margin),
        x1: Math.min(W - 3, Math.ceil((XRAY_DARK_WIN.x + XRAY_DARK_WIN.w - CHAR_LEFT) / CHAR_SCALE) + margin),
        y1: Math.min(H - 3, Math.ceil((XRAY_DARK_WIN.y + XRAY_DARK_WIN.h - CHAR_TOP) / CHAR_SCALE) + margin),
      },
    ];

    for (const reg of regions) {
      const isSilver = reg.mode === 'silverpoint';
      for (let y = reg.y0; y <= reg.y1; y++) {
        for (let x = reg.x0; x <= reg.x1; x++) {
          const i = y * W + x;
          const p = i * 4;
          const a = alp[i];

          if (isSilver) {
            const grain = (Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1;
            const gShift = (grain - 0.5) * 4.5;
            const gridLine = (x % 28 === 0 || y % 28 === 0) ? -4.5 : 0;
            var paperR = 247 + gShift + gridLine;
            var paperG = 246 + gShift + gridLine;
            var paperB = 242 + gShift + gridLine * 0.7;

            if (a <= 0.02) {
              spOut[p] = paperR; spOut[p + 1] = paperG; spOut[p + 2] = paperB; spOut[p + 3] = 255;
              continue;
            }
          } else {
            const gridOn = (x % 24 === 0 || y % 24 === 0) ? 1 : 0;
            var darkR = 8 + gridOn * 10;
            var darkG = 11 + gridOn * 16;
            var darkB = 24 + gridOn * 30;

            if (a <= 0.02) {
              dwOut[p] = darkR; dwOut[p + 1] = darkG; dwOut[p + 2] = darkB; dwOut[p + 3] = 255;
              continue;
            }
          }

          const tl = lum[(y - 1) * W + (x - 1)], tc = lum[(y - 1) * W + x], tr = lum[(y - 1) * W + (x + 1)];
          const ml = lum[y * W + (x - 1)],       mc = lum[i],               mr = lum[y * W + (x + 1)];
          const bl = lum[(y + 1) * W + (x - 1)], bc = lum[(y + 1) * W + x], br = lum[(y + 1) * W + (x + 1)];

          const gx = -tl - 2 * ml - bl + tr + 2 * mr + br;
          const gy = -tl - 2 * tc - tr + bl + 2 * bc + br;
          const lumEdge = Math.hypot(gx, gy);

          const agx = -alp[(y - 1) * W + (x - 1)] - 2 * alp[y * W + (x - 1)] - alp[(y + 1) * W + (x - 1)]
                    + alp[(y - 1) * W + (x + 1)] + 2 * alp[y * W + (x + 1)] + alp[(y + 1) * W + (x + 1)];
          const agy = -alp[(y - 1) * W + (x - 1)] - 2 * alp[(y - 1) * W + x] - alp[(y - 1) * W + (x + 1)]
                    + alp[(y + 1) * W + (x - 1)] + 2 * alp[(y + 1) * W + x] + alp[(y + 1) * W + (x + 1)];
          const silEdge = Math.hypot(agx, agy);

          const localAvg = (tl + tc + tr + ml + mr + bl + bc + br) * 0.125;
          const darkStroke = clamp01((localAvg - mc) * 5.8);
          const lineIntensity = clamp01(lumEdge * 1.65 + silEdge * 0.95 + darkStroke * 1.15);

          const r0 = srcData[p], g0 = srcData[p + 1], b0 = srcData[p + 2];
          const maxC = Math.max(r0, g0, b0);
          const minC = Math.min(r0, g0, b0);
          const sat = maxC > 0 ? (maxC - minC) / maxC : 0;

          const isGoldAccent = (r0 > 180 && g0 > 135 && b0 < 125 && (r0 - b0) > 70 && sat > 0.36);
          const isCyanJewel = (b0 > 185 && g0 > 155 && r0 < 155 && (b0 - r0) > 48);
          const isVioletAccent = (b0 > 190 && r0 > 125 && r0 < 200 && g0 < 135 && (b0 - g0) > 68);

          if (isSilver) {
            const darkness = 1.0 - mc;
            const h1 = 0.5 + 0.5 * Math.sin((x + y) * 1.32);
            const h2 = 0.5 + 0.5 * Math.sin((x - y) * 1.32 + 0.7);
            const h3 = 0.5 + 0.5 * Math.sin(y * 1.62);

            let hatch = 0;
            if (darkness > 0.22) {
              const t1 = smoothstep(0.22, 0.66, darkness);
              hatch += smoothstep(0.72 - t1 * 0.30, 0.88 - t1 * 0.22, h1) * (0.24 + t1 * 0.36);
            }
            if (darkness > 0.48) {
              const t2 = smoothstep(0.48, 0.84, darkness);
              hatch += smoothstep(0.78 - t2 * 0.26, 0.92 - t2 * 0.20, h2) * (0.20 + t2 * 0.30);
            }
            if (darkness > 0.72) {
              const t3 = smoothstep(0.72, 0.96, darkness);
              hatch += smoothstep(0.76, 0.90, h3) * t3 * 0.26;
            }

            const inkAmt = clamp01(Math.max(lineIntensity * 0.92, hatch * 0.68 + darkness * 0.11));
            let er = paperR * (1 - inkAmt) + 31 * inkAmt;
            let eg = paperG * (1 - inkAmt) + 37 * inkAmt;
            let eb = paperB * (1 - inkAmt) + 63 * inkAmt;

            if (isGoldAccent) {
              const tint = 0.58 * (1 - lineIntensity * 0.5);
              er = er * (1 - tint) + 242 * tint;
              eg = eg * (1 - tint) + 194 * tint;
              eb = eb * (1 - tint) + 78 * tint;
            } else if (isCyanJewel) {
              const tint = 0.56 * (1 - lineIntensity * 0.5);
              er = er * (1 - tint) + 88 * tint;
              eg = eg * (1 - tint) + 184 * tint;
              eb = eb * (1 - tint) + 255 * tint;
            } else if (isVioletAccent) {
              const tint = 0.34 * (1 - lineIntensity * 0.55);
              er = er * (1 - tint) + 154 * tint;
              eg = eg * (1 - tint) + 107 * tint;
              eb = eb * (1 - tint) + 255 * tint;
            }

            spOut[p] = Math.round(paperR * (1 - a) + er * a);
            spOut[p + 1] = Math.round(paperG * (1 - a) + eg * a);
            spOut[p + 2] = Math.round(paperB * (1 - a) + eb * a);
            spOut[p + 3] = 255;
          } else {
            const hLight = 0.5 + 0.5 * Math.sin((x - y) * 1.48);
            const brightHatch = mc > 0.45
              ? smoothstep(0.76 - (mc - 0.45) * 0.45, 0.90 - (mc - 0.45) * 0.35, hLight) * 0.46
              : 0;

            const whiteInk = clamp01(lineIntensity * 1.05 + brightHatch);
            let wr = darkR + whiteInk * 188;
            let wg = darkG + whiteInk * 224;
            let wb = darkB + whiteInk * 245;

            if (isGoldAccent) {
              wr = Math.min(255, wr * 0.55 + 245 * 0.58);
              wg = Math.min(255, wg * 0.55 + 199 * 0.55);
              wb = Math.min(255, wb * 0.55 + 84 * 0.45);
            } else if (isVioletAccent && whiteInk > 0.15) {
              wr = Math.min(255, wr * 0.72 + 165 * 0.35);
              wg = Math.min(255, wg * 0.72 + 115 * 0.32);
              wb = Math.min(255, wb * 0.72 + 255 * 0.42);
            }

            dwOut[p] = Math.min(255, Math.round(darkR * (1 - a) + wr * a));
            dwOut[p + 1] = Math.min(255, Math.round(darkG * (1 - a) + wg * a));
            dwOut[p + 2] = Math.min(255, Math.round(darkB * (1 - a) + wb * a));
            dwOut[p + 3] = 255;
          }
        }
      }
    }

    litCtx.putImageData(litImg, 0, 0);
    rimCtx.putImageData(rimImg, 0, 0);
    spCtx.putImageData(spImg, 0, 0);
    dwCtx.putImageData(dwImg, 0, 0);
  }

  // =========================================================================
  // 6. LAYER 4 RENDER: Sculpted Character + Live Breathing Directional Rim Light
  // =========================================================================
  function renderCharacterLayer(phase) {
    const ctx = charCtx;
    const omega = TWO_PI * phase;
    const pulse = 0.5 + 0.5 * Math.sin(omega * 2);

    ctx.clearRect(0, 0, CHAR_SRC_W, CHAR_SRC_H);

    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    if (!layerState.lighting) {
      ctx.drawImage(charImg, 0, 0, CHAR_SRC_W, CHAR_SRC_H);
      return;
    }
    ctx.drawImage(litBaseCanvas, 0, 0);

    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.globalAlpha = 0.76 + pulse * 0.24;
    ctx.drawImage(rimLightCanvas, 0, 0);

    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.16 + pulse * 0.14;
    ctx.drawImage(rimLightCanvas, 0, 0);

    ctx.globalCompositeOperation = 'source-atop';
    const sweepR = 130 + pulse * 35;
    const keyWash = ctx.createRadialGradient(
      LIGHT_LOCAL_X, LIGHT_LOCAL_Y, 4,
      LIGHT_LOCAL_X + 18, LIGHT_LOCAL_Y + 6, sweepR
    );
    keyWash.addColorStop(0, `rgba(210, 244, 255, ${(0.22 + pulse * 0.10).toFixed(3)})`);
    keyWash.addColorStop(0.45, `rgba(88, 184, 255, ${(0.09 + pulse * 0.05).toFixed(3)})`);
    keyWash.addColorStop(1, 'rgba(88, 184, 255, 0)');
    ctx.fillStyle = keyWash;
    ctx.fillRect(0, 0, CHAR_SRC_W, CHAR_SRC_H);
    ctx.restore();
  }

  // =========================================================================
  // 7. 1:1 PIXEL-ALIGNED X-RAY ENGRAVING LENSES (FIG. 02 & Dark Woodcut Cutout)
  // =========================================================================
  function renderEngravingLenses(dy) {
    if (!silverpointCanvas || !darkWoodcutCanvas) return;

    const spSrcX = (FIG02_WIN.x - CHAR_LEFT) / CHAR_SCALE;
    const spSrcY = (FIG02_WIN.y - (CHAR_TOP + dy)) / CHAR_SCALE;
    const spSrcW = FIG02_WIN.w / CHAR_SCALE;
    const spSrcH = FIG02_WIN.h / CHAR_SCALE;

    f2Ctx.clearRect(0, 0, FIG02_WIN.w, FIG02_WIN.h);
    f2Ctx.drawImage(
      silverpointCanvas,
      spSrcX, spSrcY, spSrcW, spSrcH,
      0, 0, FIG02_WIN.w, FIG02_WIN.h
    );

    const dwSrcX = (XRAY_DARK_WIN.x - CHAR_LEFT) / CHAR_SCALE;
    const dwSrcY = (XRAY_DARK_WIN.y - (CHAR_TOP + dy)) / CHAR_SCALE;
    const dwSrcW = XRAY_DARK_WIN.w / CHAR_SCALE;
    const dwSrcH = XRAY_DARK_WIN.h / CHAR_SCALE;

    xdCtx.clearRect(0, 0, XRAY_DARK_WIN.w, XRAY_DARK_WIN.h);
    xdCtx.drawImage(
      darkWoodcutCanvas,
      dwSrcX, dwSrcY, dwSrcW, dwSrcH,
      0, 0, XRAY_DARK_WIN.w, XRAY_DARK_WIN.h
    );
  }

  // Helper: draw crisp 4-point Gemini star ✦
  function drawFourPointStar(ctx, cx, cy, rx, ry, innerRatio, rotRad) {
    ctx.save();
    ctx.translate(cx, cy);
    if (rotRad) ctx.rotate(rotRad);
    ctx.beginPath();
    const riX = rx * innerRatio;
    const riY = ry * innerRatio;
    ctx.moveTo(0, -ry);
    ctx.quadraticCurveTo(riX * 0.45, -riY * 0.45, rx, 0);
    ctx.quadraticCurveTo(riX * 0.45, riY * 0.45, 0, ry);
    ctx.quadraticCurveTo(-riX * 0.45, riY * 0.45, -rx, 0);
    ctx.quadraticCurveTo(-riX * 0.45, -riY * 0.45, 0, -ry);
    ctx.closePath();
    ctx.restore();
  }

  // =========================================================================
  // 8. LAYER 5 RENDER: Euclidean Olympiad Auxiliary Point Construction ⊙(O)
  //    True geometric circumcircle, △ABC, orthocenter H, nine-point circle ⊙(N),
  //    compass sweeps, harmonic pencil & tangent ALL converging at P* ✦!
  // =========================================================================
  function renderKineticLayer(phase, dy) {
    const ctx = kCtx;
    ctx.clearRect(0, 0, STAGE_W, STAGE_H);

    // Auxiliary point P* ✦ locked precisely to Gemini-chan's index fingertip
    const px = INDEX_TIP_X;
    const py = INDEX_TIP_Y + dy;
    const mx = MID_TIP_X;
    const my = MID_TIP_Y + dy;

    const omega = TWO_PI * phase;
    const pulse = 0.5 + 0.5 * Math.sin(omega * 2);

    // Circumcenter O positioned so P* lies MATHEMATICALLY ON ⊙(O): ∀△ABC, ∃✦ ∈ ⊙(O)
    const ox = 338.0;
    const oy = 524.0 + dy * 0.35;
    const R = Math.hypot(px - ox, py - oy); // ~176 px, exact!
    const angP = Math.atan2(py - oy, px - ox); // angle of P* on ⊙(O) (~ -0.34 rad)

    // Three vertices A, B, C gliding smoothly along ⊙(O) in a seamless 6.0s periodic cycle
    const angA = angP - 1.92 + Math.sin(omega) * 0.14;
    const angB = angP + 2.48 + Math.cos(omega) * 0.12;
    const angC = angP + 1.18 + Math.sin(omega + 1.2) * 0.11;

    const A = { x: ox + Math.cos(angA) * R, y: oy + Math.sin(angA) * R };
    const B = { x: ox + Math.cos(angB) * R, y: oy + Math.sin(angB) * R };
    const C = { x: ox + Math.cos(angC) * R, y: oy + Math.sin(angC) * R };

    // Exact Euclidean Orthocenter H = O + (A-O) + (B-O) + (C-O) for circumcircle ⊙(O)!
    const H = {
      x: ox + (A.x - ox) + (B.x - ox) + (C.x - ox),
      y: oy + (A.y - oy) + (B.y - oy) + (C.y - oy),
    };

    // Exact Nine-Point Circle ⊙(N): center N = midpoint(O, H), radius = R / 2
    const N = { x: (ox + H.x) * 0.5, y: (oy + H.y) * 0.5 };
    const R9 = R * 0.5;

    // Exact Triangle Midpoints (lying on Nine-Point Circle!)
    const Mbc = { x: (B.x + C.x) * 0.5, y: (B.y + C.y) * 0.5 };
    const Mca = { x: (C.x + A.x) * 0.5, y: (C.y + A.y) * 0.5 };
    const Mab = { x: (A.x + B.x) * 0.5, y: (A.y + B.y) * 0.5 };

    // 8.1 Atmospheric directional bloom radiating from P* across the dark slab
    ctx.save();
    const ambientLight = ctx.createRadialGradient(px, py, 0, px, py, 330 + pulse * 30);
    ambientLight.addColorStop(0, `rgba(176, 232, 255, ${(0.22 + pulse * 0.08).toFixed(3)})`);
    ambientLight.addColorStop(0.28, `rgba(88, 184, 255, ${(0.11 + pulse * 0.04).toFixed(3)})`);
    ambientLight.addColorStop(0.62, 'rgba(154, 107, 255, 0.035)');
    ambientLight.addColorStop(1, 'rgba(11, 14, 29, 0)');
    ctx.fillStyle = ambientLight;
    ctx.beginPath();
    ctx.arc(px, py, 330 + pulse * 30, 0, TWO_PI);
    ctx.fill();
    ctx.restore();

    // 8.2 Main Circumcircle ⊙(O) + outer calibrated compass ring
    ctx.save();
    ctx.strokeStyle = 'rgba(88, 184, 255, 0.42)';
    ctx.lineWidth = 1.35;
    ctx.shadowColor = COLOR.cyan;
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.arc(ox, oy, R, 0, TWO_PI);
    ctx.stroke();

    // Dynamic glowing compass tracing arc gliding cleanly around ⊙(O) toward P*
    const sweepStart = angP - Math.PI * 1.15 + omega;
    ctx.strokeStyle = COLOR.cyan;
    ctx.lineWidth = 2.2;
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.arc(ox, oy, R, sweepStart, sweepStart + Math.PI * 0.58);
    ctx.stroke();

    // Faint outer concentric construction circle & degree ticks
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(154, 107, 255, 0.16)';
    ctx.lineWidth = 0.75;
    ctx.setLineDash([4, 6]);
    ctx.beginPath();
    ctx.arc(ox, oy, R + 20, 0, TWO_PI);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // 8.3 Exact Nine-Point Circle ⊙(N) & Euler Line O—N—H
    ctx.save();
    ctx.strokeStyle = 'rgba(245, 199, 84, 0.44)';
    ctx.lineWidth = 1.05;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.arc(N.x, N.y, R9, 0, TWO_PI);
    ctx.stroke();
    ctx.setLineDash([]);

    // Euler Line passing through O, N, H (extended subtly)
    const eDx = H.x - ox;
    const eDy = H.y - oy;
    ctx.strokeStyle = 'rgba(245, 199, 84, 0.36)';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(ox - eDx * 0.45, oy - eDy * 0.45);
    ctx.lineTo(H.x + eDx * 0.45, H.y + eDy * 0.45);
    ctx.stroke();
    ctx.restore();

    // 8.4 Dynamic Compass Arcs centered at A and C intersecting EXACTLY at P* ✦!
    const distAP = Math.hypot(px - A.x, py - A.y);
    const distCP = Math.hypot(px - C.x, py - C.y);
    const angAP = Math.atan2(py - A.y, px - A.x);
    const angCP = Math.atan2(py - C.y, px - C.x);
    const arcSpan = 0.42 + 0.14 * Math.sin(omega);

    ctx.save();
    ctx.strokeStyle = 'rgba(154, 107, 255, 0.46)';
    ctx.lineWidth = 1.0;
    ctx.setLineDash([3, 4]);
    ctx.beginPath();
    ctx.arc(A.x, A.y, distAP, angAP - arcSpan, angAP + arcSpan * 0.55);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(240, 88, 158, 0.48)';
    ctx.beginPath();
    ctx.arc(C.x, C.y, distCP, angCP - arcSpan * 0.65, angCP + arcSpan);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // 8.5 Inscribed Olympiad Triangle △ABC + Altitudes to H
    ctx.save();
    // Soft translucent glass fill inside △ABC
    ctx.fillStyle = 'rgba(88, 184, 255, 0.045)';
    ctx.beginPath();
    ctx.moveTo(A.x, A.y);
    ctx.lineTo(B.x, B.y);
    ctx.lineTo(C.x, C.y);
    ctx.closePath();
    ctx.fill();

    // Crisp triangle sides
    ctx.strokeStyle = 'rgba(226, 236, 255, 0.68)';
    ctx.lineWidth = 1.3;
    ctx.stroke();

    // Medial triangle (connecting midpoints on Nine-Point Circle)
    ctx.strokeStyle = 'rgba(245, 199, 84, 0.24)';
    ctx.lineWidth = 0.75;
    ctx.beginPath();
    ctx.moveTo(Mab.x, Mab.y);
    ctx.lineTo(Mbc.x, Mbc.y);
    ctx.lineTo(Mca.x, Mca.y);
    ctx.closePath();
    ctx.stroke();

    // Altitudes from A, B, C meeting at Orthocenter H
    ctx.strokeStyle = 'rgba(154, 107, 255, 0.26)';
    ctx.lineWidth = 0.75;
    ctx.setLineDash([2, 4]);
    for (const V of [A, B, C]) {
      ctx.beginPath();
      ctx.moveTo(V.x, V.y);
      ctx.lineTo(H.x, H.y);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.restore();

    // 8.6 Harmonic Pencil & Concurrent Auxiliary Rays converging directly onto P* ✦!
    const rays = [
      { from: A, color: COLOR.cyan, width: 1.65, glow: 10 },
      { from: B, color: COLOR.violet, width: 1.55, glow: 10 },
      { from: C, color: COLOR.rose, width: 1.35, glow: 8 },
      { from: H, color: COLOR.gold, width: 1.2, glow: 8 },
    ];

    for (let rIdx = 0; rIdx < rays.length; rIdx++) {
      const ray = rays[rIdx];
      ctx.save();
      const grad = ctx.createLinearGradient(ray.from.x, ray.from.y, px, py);
      grad.addColorStop(0, 'rgba(255, 255, 255, 0.14)');
      grad.addColorStop(0.55, ray.color);
      grad.addColorStop(1, '#FFFFFF');
      ctx.strokeStyle = grad;
      ctx.lineWidth = ray.width;
      ctx.shadowColor = ray.color;
      ctx.shadowBlur = ray.glow;
      ctx.beginPath();
      ctx.moveTo(ray.from.x, ray.from.y);
      ctx.lineTo(px, py);
      ctx.stroke();

      // Traveling deduction signal pulse running cleanly along each auxiliary ray into P* (6s seamless)
      const uPulse = (phase * 2 + rIdx * 0.25) % 1;
      const sxp = ray.from.x + (px - ray.from.x) * uPulse;
      const syp = ray.from.y + (py - ray.from.y) * uPulse;
      ctx.fillStyle = '#FFFFFF';
      ctx.shadowColor = ray.color;
      ctx.shadowBlur = 10;
      ctx.globalAlpha = Math.sin(uPulse * Math.PI);
      ctx.beginPath();
      ctx.arc(sxp, syp, 2.5, 0, TWO_PI);
      ctx.fill();
      ctx.restore();
    }

    // 8.7 Exact Tangent Line to Circumcircle ⊙(O) at Auxiliary Point P* ✦
    // Tangent direction is perpendicular to radius OP*
    const radDx = (px - ox) / R;
    const radDy = (py - oy) / R;
    const tanX = -radDy;
    const tanY = radDx;

    ctx.save();
    const tanGrad = ctx.createLinearGradient(
      px - tanX * 150, py - tanY * 150,
      px + tanX * 150, py + tanY * 150
    );
    tanGrad.addColorStop(0, 'rgba(88, 184, 255, 0)');
    tanGrad.addColorStop(0.5, 'rgba(220, 245, 255, 0.85)');
    tanGrad.addColorStop(1, 'rgba(154, 107, 255, 0)');
    ctx.strokeStyle = tanGrad;
    ctx.lineWidth = 1.15;
    ctx.beginPath();
    ctx.moveTo(px - tanX * 150, py - tanY * 150);
    ctx.lineTo(px + tanX * 150, py + tanY * 150);
    ctx.stroke();

    // Right-angle square marker showing OP* ⊥ Tangent at P*
    const sq = 11;
    ctx.strokeStyle = 'rgba(245, 199, 84, 0.65)';
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(px - radDx * sq, py - radDy * sq);
    ctx.lineTo(px - radDx * sq + tanX * sq, py - radDy * sq + tanY * sq);
    ctx.lineTo(px + tanX * sq, py + tanY * sq);
    ctx.stroke();

    // Radius vector O -> P*
    ctx.strokeStyle = 'rgba(245, 199, 84, 0.34)';
    ctx.setLineDash([3, 5]);
    ctx.beginPath();
    ctx.moveTo(ox, oy);
    ctx.lineTo(px, py);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // 8.8 Crisp Vertex Nodes & Pure Mathematical Symbols (A, B, C, O, H)
    const nodes = [
      { pt: A, lbl: 'A', dx: -16, dy: -12, col: COLOR.cyan },
      { pt: B, lbl: 'B', dx: -18, dy: 14, col: COLOR.violet },
      { pt: C, lbl: 'C', dx: 12, dy: 16, col: COLOR.rose },
      { pt: { x: ox, y: oy }, lbl: 'O', dx: -15, dy: -9, col: COLOR.gold },
      { pt: H, lbl: 'H', dx: 10, dy: -10, col: COLOR.gold },
    ];

    ctx.save();
    ctx.font = 'italic 600 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const nd of nodes) {
      ctx.fillStyle = '#090C1C';
      ctx.strokeStyle = nd.col;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(nd.pt.x, nd.pt.y, 4.0, 0, TWO_PI);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = 'rgba(232, 240, 255, 0.88)';
      ctx.fillText(nd.lbl, nd.pt.x + nd.dx, nd.pt.y + nd.dy);
    }
    ctx.restore();

    // 8.9 Horizontal Critical Light Axis & Secondary Middle-Fingertip Resonance
    ctx.save();
    const axisGrad = ctx.createLinearGradient(88, py, px + 360, py);
    axisGrad.addColorStop(0, 'rgba(88, 184, 255, 0.04)');
    axisGrad.addColorStop(0.65, 'rgba(88, 184, 255, 0.45)');
    axisGrad.addColorStop(0.78, 'rgba(255, 255, 255, 0.92)');
    axisGrad.addColorStop(1, 'rgba(154, 107, 255, 0)');
    ctx.strokeStyle = axisGrad;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(88, py);
    ctx.lineTo(px + 360, py);
    ctx.stroke();
    ctx.restore();

    // 8.10 Hero Auxiliary Point Singularity P* ✦ (Primary Light Source at Fingertip)
    ctx.save();
    ctx.translate(px, py);

    // Outer dashed geometric compass lock circle around P*
    ctx.save();
    ctx.rotate(omega);
    ctx.strokeStyle = 'rgba(88, 184, 255, 0.42)';
    ctx.lineWidth = 0.9;
    ctx.setLineDash([4, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, 50 + pulse * 3, 0, TWO_PI);
    ctx.stroke();
    ctx.restore();

    // Twin heterochromia orbital satellites around P*
    const orbits = [
      { rx: 40, ry: 15, tilt: -0.46, color: COLOR.cyan, satColor: COLOR.rose, dir: 1, off: 0 },
      { rx: 33, ry: 13, tilt: 0.62, color: COLOR.violet, satColor: COLOR.gold, dir: -1, off: Math.PI * 0.6 },
    ];
    for (const o of orbits) {
      ctx.save();
      ctx.rotate(o.tilt);
      ctx.strokeStyle = o.color;
      ctx.globalAlpha = 0.52;
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.ellipse(0, 0, o.rx, o.ry, 0, 0, TWO_PI);
      ctx.stroke();

      const ang = omega * 2 * o.dir + o.off;
      const bx = Math.cos(ang) * o.rx;
      const by = Math.sin(ang) * o.ry;

      ctx.globalAlpha = 1;
      ctx.fillStyle = o.satColor;
      ctx.shadowColor = o.satColor;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(bx, by, 2.8, 0, TWO_PI);
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(bx, by, 1.2, 0, TWO_PI);
      ctx.fill();
      ctx.restore();
    }

    // Subtle resonance filament to middle fingertip
    const dxMid = mx - px;
    const dyMid = my - py;
    ctx.save();
    const arcGrad = ctx.createLinearGradient(0, 0, dxMid, dyMid);
    arcGrad.addColorStop(0, 'rgba(88, 184, 255, 0.68)');
    arcGrad.addColorStop(0.55, 'rgba(245, 199, 84, 0.46)');
    arcGrad.addColorStop(1, 'rgba(240, 88, 158, 0.58)');
    ctx.strokeStyle = arcGrad;
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-16 - Math.sin(omega * 2) * 4, dyMid * 0.5, dxMid, dyMid);
    ctx.stroke();

    const midGlow = ctx.createRadialGradient(dxMid, dyMid, 0, dxMid, dyMid, 12);
    midGlow.addColorStop(0, 'rgba(255, 255, 255, 0.90)');
    midGlow.addColorStop(0.4, 'rgba(245, 199, 84, 0.52)');
    midGlow.addColorStop(1, 'rgba(245, 199, 84, 0)');
    ctx.fillStyle = midGlow;
    ctx.beginPath();
    ctx.arc(dxMid, dyMid, 12, 0, TWO_PI);
    ctx.fill();
    ctx.restore();

    // Multi-layered bloom + diffraction needles + razor 4-point Gemini star ✦
    const outerHalo = ctx.createRadialGradient(0, 0, 0, 0, 0, 86 + pulse * 14);
    outerHalo.addColorStop(0, 'rgba(255, 255, 255, 1)');
    outerHalo.addColorStop(0.14, 'rgba(148, 222, 255, 0.78)');
    outerHalo.addColorStop(0.36, 'rgba(154, 107, 255, 0.34)');
    outerHalo.addColorStop(0.68, 'rgba(240, 88, 158, 0.10)');
    outerHalo.addColorStop(1, 'rgba(11, 14, 29, 0)');
    ctx.fillStyle = outerHalo;
    ctx.beginPath();
    ctx.arc(0, 0, 86 + pulse * 14, 0, TWO_PI);
    ctx.fill();

    ctx.save();
    const needleX = 74 + pulse * 14;
    const needleY = 56 + pulse * 10;
    const hg = ctx.createLinearGradient(-needleX, 0, needleX, 0);
    hg.addColorStop(0, 'rgba(88, 184, 255, 0)');
    hg.addColorStop(0.5, 'rgba(255, 255, 255, 0.92)');
    hg.addColorStop(1, 'rgba(154, 107, 255, 0)');
    ctx.strokeStyle = hg;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-needleX, 0);
    ctx.lineTo(needleX, 0);
    ctx.stroke();

    const vg = ctx.createLinearGradient(0, -needleY, 0, needleY);
    vg.addColorStop(0, 'rgba(154, 107, 255, 0)');
    vg.addColorStop(0.5, 'rgba(255, 255, 255, 0.88)');
    vg.addColorStop(1, 'rgba(88, 184, 255, 0)');
    ctx.strokeStyle = vg;
    ctx.beginPath();
    ctx.moveTo(0, -needleY);
    ctx.lineTo(0, needleY);
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = 0.56 + pulse * 0.24;
    drawFourPointStar(ctx, 0, 0, 15 + pulse * 4, 15 + pulse * 4, 0.14, Math.PI / 4);
    ctx.fillStyle = COLOR.gold;
    ctx.shadowColor = COLOR.rose;
    ctx.shadowBlur = 12;
    ctx.fill();
    ctx.restore();

    ctx.save();
    drawFourPointStar(ctx, 0, 0, 48 + pulse * 8, 39 + pulse * 7, 0.068, 0);
    const starGrad = ctx.createLinearGradient(-48, -39, 48, 39);
    starGrad.addColorStop(0, '#E2F5FF');
    starGrad.addColorStop(0.5, '#FFFFFF');
    starGrad.addColorStop(1, '#EADFFF');
    ctx.fillStyle = starGrad;
    ctx.shadowColor = COLOR.cyan;
    ctx.shadowBlur = 18;
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(0, 0, 3.4 + pulse * 0.75, 0, TWO_PI);
    ctx.fill();
    ctx.restore();

    ctx.restore(); // end translate(px, py)
  }

  // =========================================================================
  // 9. FIG. 01 RENDER: 10M Context Needle-in-a-Haystack Attention Radar
  //    Sparse 10M token matrix + rotating cyan attention sweep locking onto
  //    a luminous gold/rose Needle star!
  // =========================================================================
  // Deterministic sparse token hayfield
  const niahCols = 22;
  const niahRows = 12;
  const needleCol = 15;
  const needleRow = 4;

  function renderFig01(phase) {
    const ctx = f1Ctx;
    const W = fig01Canvas.width;
    const H = fig01Canvas.height;
    const cx = W * 0.48;
    const cy = H * 0.52;
    const omega = TWO_PI * phase;

    ctx.clearRect(0, 0, W, H);

    // Coordinates of the hidden Needle in the 10M context matrix
    const padX = 24;
    const padY = 22;
    const cellW = (W - padX * 2) / (niahCols - 1);
    const cellH = (H - padY * 2) / (niahRows - 1);
    const nx = padX + needleCol * cellW;
    const ny = padY + needleRow * cellH;
    const needleAng = Math.atan2(ny - cy, nx - cx);

    // Sweeping radar angle (completes 1 exact rotation per 6.0s -> seamless!)
    const sweepAng = omega - Math.PI * 0.75;

    // Helper: signed angular lag behind sweep front in [0, 2π)
    function angleLag(ang) {
      let d = (sweepAng - ang) % TWO_PI;
      if (d < 0) d += TWO_PI;
      return d;
    }

    // 9.1 Sparse 10M Context Token Matrix Heatmap Dots
    for (let r = 0; r < niahRows; r++) {
      for (let c = 0; c < niahCols; c++) {
        if (r === needleRow && c === needleCol) continue;
        const x = padX + c * cellW;
        const y = padY + r * cellH;
        const ang = Math.atan2(y - cy, x - cx);
        const lag = angleLag(ang);
        const sweepWake = Math.exp(-lag * 2.2);

        // Local attention heat halo around the Needle token
        const dNeedle = Math.hypot(x - nx, y - ny);
        const needleHeat = Math.exp(-dNeedle / 34) * 0.65;

        const hash = Math.abs(Math.sin(c * 17.3 + r * 31.7));
        const baseAlpha = 0.14 + hash * 0.14 + sweepWake * 0.34 + needleHeat * 0.42;

        ctx.fillStyle = needleHeat > 0.18
          ? `rgba(154, 107, 255, ${Math.min(0.9, baseAlpha).toFixed(3)})`
          : `rgba(88, 184, 255, ${Math.min(0.85, baseAlpha).toFixed(3)})`;
        ctx.fillRect(x - 1.3, y - 1.3, 2.6, 2.6);
      }
    }

    // 9.2 Polar Attention Radar Rings & Axes
    ctx.save();
    ctx.strokeStyle = 'rgba(138, 164, 255, 0.16)';
    ctx.lineWidth = 0.8;
    for (const rad of [24, 48, 74, 98]) {
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, TWO_PI);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(cx - 104, cy); ctx.lineTo(cx + 104, cy);
    ctx.moveTo(cx, cy - 86); ctx.lineTo(cx, cy + 86);
    ctx.stroke();
    ctx.restore();

    // 9.3 Rotating Cyan Radial Attention Sweep Fan (conical radar wake)
    ctx.save();
    const fanSteps = 20;
    const fanArc = 0.92;
    for (let i = 0; i < fanSteps; i++) {
      const f0 = i / fanSteps;
      const f1 = (i + 1) / fanSteps;
      const a0 = sweepAng - fanArc * (1 - f0);
      const a1 = sweepAng - fanArc * (1 - f1);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, 98, a0, a1);
      ctx.closePath();
      ctx.fillStyle = `rgba(88, 184, 255, ${(f1 * f1 * 0.24).toFixed(3)})`;
      ctx.fill();
    }

    // Crisp leading sweep beam
    ctx.strokeStyle = 'rgba(140, 220, 255, 0.86)';
    ctx.lineWidth = 1.4;
    ctx.shadowColor = COLOR.cyan;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(sweepAng) * 98, cy + Math.sin(sweepAng) * 98);
    ctx.stroke();
    ctx.restore();

    // 9.4 Locked Needle Signal (Gold/Rose ✦ pulsing fiercely when sweep passes!)
    const nLag = angleLag(needleAng);
    const lockPing = Math.exp(-nLag * 1.65);

    // Expanding retrieval lock ripple ring
    if (nLag < Math.PI * 1.1) {
      const rippleR = 8 + (nLag / (Math.PI * 1.1)) * 34;
      const rippleA = Math.max(0, 1 - nLag / (Math.PI * 1.1)) * 0.78;
      ctx.save();
      ctx.strokeStyle = `rgba(240, 88, 158, ${rippleA.toFixed(3)})`;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.arc(nx, ny, rippleR, 0, TWO_PI);
      ctx.stroke();
      ctx.restore();
    }

    // Attention lock tether line from radar origin to Needle
    ctx.save();
    ctx.strokeStyle = `rgba(245, 199, 84, ${(0.28 + lockPing * 0.56).toFixed(3)})`;
    ctx.lineWidth = 0.9;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(nx, ny);
    ctx.stroke();
    ctx.setLineDash([]);

    // Precision square target bracket around Needle
    const br = 9 + lockPing * 3;
    ctx.strokeStyle = COLOR.gold;
    ctx.lineWidth = 1.1;
    ctx.strokeRect(nx - br, ny - br, br * 2, br * 2);

    // Luminous Gold/Rose Needle Star ✦
    drawFourPointStar(ctx, nx, ny, 8 + lockPing * 4.5, 8 + lockPing * 4.5, 0.18, 0);
    ctx.fillStyle = '#FFFFFF';
    ctx.shadowColor = COLOR.rose;
    ctx.shadowBlur = 12;
    ctx.fill();

    // Origin pulse dot
    ctx.fillStyle = COLOR.cyan;
    ctx.shadowColor = COLOR.cyan;
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.arc(cx, cy, 2.8, 0, TWO_PI);
    ctx.fill();
    ctx.restore();
  }

  // =========================================================================
  // 10. FIG. 03 RENDER: IMO 35/42 Gold Proof Step Curve & Attention Entropy Cascade
  // =========================================================================
  function renderFig03(phase) {
    const ctx = f3Ctx;
    const W = fig03Canvas.width;
    const H = fig03Canvas.height;
    const omega = TWO_PI * phase;

    ctx.clearRect(0, 0, W, H);

    // Millimeter paper grid background (#F8F7FC)
    ctx.fillStyle = '#F8F7FC';
    ctx.fillRect(0, 0, W, H);

    const minor = 8;
    const major = 40;
    ctx.lineWidth = 0.6;
    for (let x = 0; x <= W; x += minor) {
      ctx.strokeStyle = x % major === 0 ? 'rgba(42, 52, 92, 0.14)' : 'rgba(42, 52, 92, 0.055)';
      ctx.beginPath();
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, H);
      ctx.stroke();
    }
    for (let y = 0; y <= H; y += minor) {
      ctx.strokeStyle = y % major === 0 ? 'rgba(42, 52, 92, 0.14)' : 'rgba(42, 52, 92, 0.055)';
      ctx.beginPath();
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(W, y + 0.5);
      ctx.stroke();
    }

    // ---- Upper Chart: Cumulative Olympiad Score Step Curve (0 .. 42, Gold @ 35/42) ----
    const ux0 = 32;
    const ux1 = W - 16;
    const uw = ux1 - ux0;
    const uyTop = 18;
    const uyBot = 152;
    const uh = uyBot - uyTop;

    ctx.strokeStyle = 'rgba(22, 27, 48, 0.56)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ux0, uyTop);
    ctx.lineTo(ux0, uyBot);
    ctx.lineTo(ux1, uyBot);
    ctx.stroke();

    const yScore = (pts) => uyBot - (pts / 42) * uh;

    // Gold medal 35/42 threshold dashed reference line
    const yGold = yScore(35);
    ctx.save();
    ctx.strokeStyle = 'rgba(245, 199, 84, 0.85)';
    ctx.lineWidth = 1.05;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(ux0, yGold);
    ctx.lineTo(ux1, yGold);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Numeric score ticks: 42, 35, 21, 0
    ctx.fillStyle = 'rgba(22, 27, 48, 0.62)';
    ctx.font = '600 8.5px Consolas, monospace';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText('42', ux0 - 5, uyTop + 3);
    ctx.fillStyle = '#B88412';
    ctx.fillText('35', ux0 - 5, yGold);
    ctx.fillStyle = 'rgba(22, 27, 48, 0.56)';
    ctx.fillText('21', ux0 - 5, yScore(21));
    ctx.fillText('0', ux0 - 5, uyBot);

    // Analytic stepped convergence curve: Baseline (plateaus ~23) vs Gemini Deep Think (climbs to 35/42!)
    function geminiScore(u) {
      // Smooth staircase synthesis climb reaching 35/42
      const base = 7 + 28 * (1 - Math.exp(-3.4 * u)) / (1 - Math.exp(-3.4));
      const stepRipple = 1.15 * Math.sin(u * Math.PI * 6) * (1 - u * 0.72);
      const microBreath = 0.55 * Math.sin(u * TWO_PI * 2 - omega) * Math.sin(u * Math.PI);
      return Math.max(4, Math.min(36.2, base + stepRipple + microBreath));
    }
    function baselineScore(u) {
      const base = 5 + 18.5 * (1 - Math.exp(-2.8 * u)) / (1 - Math.exp(-2.8));
      const micro = 0.65 * Math.cos(u * TWO_PI * 2 + omega) * Math.sin(u * Math.PI);
      return Math.max(3, Math.min(25, base + micro));
    }

    // Stepped shaded proof synthesis area under Gemini Deep Think curve
    ctx.save();
    ctx.beginPath();
    const stepBins = 18;
    ctx.moveTo(ux0, uyBot);
    for (let i = 0; i < stepBins; i++) {
      const u0 = i / stepBins;
      const u1 = (i + 1) / stepBins;
      const y = yScore(geminiScore((u0 + u1) * 0.5));
      ctx.lineTo(ux0 + u0 * uw, y);
      ctx.lineTo(ux0 + u1 * uw, y);
    }
    ctx.lineTo(ux1, uyBot);
    ctx.closePath();
    ctx.fillStyle = 'rgba(88, 184, 255, 0.13)';
    ctx.fill();
    ctx.restore();

    // Baseline dashed curve (Violet)
    ctx.save();
    ctx.strokeStyle = COLOR.violet;
    ctx.lineWidth = 1.35;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    for (let i = 0; i <= 90; i++) {
      const u = i / 90;
      const x = ux0 + u * uw;
      const y = yScore(baselineScore(u));
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();

    // Gemini Deep Think solid curve (Cyan)
    ctx.save();
    ctx.strokeStyle = COLOR.cyan;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    for (let i = 0; i <= 90; i++) {
      const u = i / 90;
      const x = ux0 + u * uw;
      const y = yScore(geminiScore(u));
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();

    // Sliding star tracker on Gemini curve + fixed 35/42 Gold peak callout
    const uTrack = phase;
    const tx = ux0 + uTrack * uw;
    const ty = yScore(geminiScore(uTrack));

    ctx.save();
    ctx.strokeStyle = 'rgba(22, 27, 48, 0.25)';
    ctx.lineWidth = 0.75;
    ctx.setLineDash([2, 2]);
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(tx, uyBot);
    ctx.stroke();
    ctx.setLineDash([]);

    drawFourPointStar(ctx, tx, ty, 6.5, 6.5, 0.22, 0);
    ctx.fillStyle = COLOR.gold;
    ctx.shadowColor = COLOR.rose;
    ctx.shadowBlur = 7;
    ctx.fill();
    ctx.strokeStyle = COLOR.ink;
    ctx.lineWidth = 0.7;
    ctx.stroke();
    ctx.restore();

    // Crisp 35/42 Gold callout badge near curve apex
    const gx = ux1 - 4;
    const gy = yGold;
    ctx.save();
    ctx.fillStyle = '#0B0E1D';
    ctx.fillRect(gx - 42, gy - 16, 40, 14);
    ctx.fillStyle = COLOR.gold;
    ctx.font = '700 8.5px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('35/42', gx - 22, gy - 8.5);
    ctx.restore();

    // ---- Divider line ----
    ctx.strokeStyle = 'rgba(22, 27, 48, 0.16)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(14, 169.5);
    ctx.lineTo(W - 14, 169.5);
    ctx.stroke();

    // ---- Lower Chart: Proof Step Attention Entropy & Auxiliary Depth Spectrum Bars ----
    const bx0 = 32;
    const bx1 = W - 16;
    const bw = bx1 - bx0;
    const byTop = 184;
    const byBot = 294;
    const bh = byBot - byTop;

    ctx.strokeStyle = 'rgba(22, 27, 48, 0.56)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(bx0, byTop);
    ctx.lineTo(bx0, byBot);
    ctx.lineTo(bx1, byBot);
    ctx.stroke();

    const barCount = 34;
    const slotW = bw / barCount;
    const barW = Math.max(3.6, slotW * 0.58);
    const palette = [COLOR.cyan, COLOR.violet, COLOR.cyan, COLOR.rose, COLOR.violet, COLOR.gold];

    for (let i = 0; i < barCount; i++) {
      const u = i / (barCount - 1);
      // 3 harmonic proof-depth peaks corresponding to lemma synthesis -> auxiliary point -> Q.E.D.
      const peak1 = Math.exp(-Math.pow((u - 0.24) / 0.14, 2)) * 0.78;
      const peak2 = Math.exp(-Math.pow((u - 0.58) / 0.15, 2)) * 0.96;
      const peak3 = Math.exp(-Math.pow((u - 0.86) / 0.11, 2)) * 0.74;
      const baseH = 0.15 + 0.62 * Math.max(peak1, peak2, peak3);
      const breathe =
        0.12 * Math.sin(omega + i * 0.42) +
        0.06 * Math.cos(omega * 2 - i * 0.68);
      const normH = Math.max(0.09, Math.min(0.95, baseH + breathe));
      const h = normH * bh;
      const x = bx0 + i * slotW + (slotW - barW) * 0.5;
      const y = byBot - h;
      const col = palette[i % palette.length];

      ctx.fillStyle = col;
      ctx.globalAlpha = 0.88;
      ctx.fillRect(x, y, barW, h);

      ctx.globalAlpha = 0.95;
      ctx.fillStyle = COLOR.ink;
      ctx.fillRect(x, y - 3.5, barW, 1.5);
    }
    ctx.globalAlpha = 1;
  }

  // =========================================================================
  // 11. Unified Frame Renderer (6.0s Seamless Loop)
  // =========================================================================
  function renderFrame(phase) {
    const dy = reducedMotion ? 0 : -Math.sin(TWO_PI * phase) * BREATH_AMP;
    if (layerState.character) {
      characterRig.style.transform = reducedMotion ? 'none' : `translate3d(0, ${dy.toFixed(2)}px, 0)`;
      renderCharacterLayer(phase);
    }
    if (layerState.graphics) {
      nodeLeaderGroup.setAttribute('transform', `translate(0 ${dy.toFixed(2)})`);
      nodeTag.style.transform = `translate3d(0, ${dy.toFixed(2)}px, 0)`;
      renderKineticLayer(phase, dy);
    }
    if (layerState.halo) {
      const ringDeg = reducedMotion ? 0 : phase * 5;
      haloTickRing.setAttribute('transform', `rotate(${ringDeg.toFixed(3)} 1124 496)`);
    }
    if (layerState.plates) {
      const sheenX = -20 + phase * 460;
      metalSheen.style.transform = reducedMotion ? 'none' : `translate3d(${sheenX.toFixed(1)}px, 0, 0) skewX(-24deg)`;
      const pulseX = -72 + phase * 400;
      telemetryPulse.style.transform = reducedMotion ? 'none' : `translate3d(${pulseX.toFixed(1)}px, 0, 0)`;
      renderEngravingLenses(dy);
      renderFig01(phase);
      renderFig03(phase);
    }
  }

  const layers = [
    { id: 'typography', title: '08 · 前景三类字体与底栏公式', desc: '镂空大字、衬线主标题、技术行与公式条', tag: 'DOM/SVG', kind: 'code' },
    { id: 'plates', title: '07 · 1:1 透视版画窗与跨界图版', desc: '贴合人物的透视版画窗与 FIG. 01/03 学术图版', tag: '代码', kind: 'code' },
    { id: 'graphics', title: '06 · 指尖核心几何构造与光流', desc: '欧氏外接圆、九点圆汇聚指尖辅助点 P*✦', tag: '代码', kind: 'code' },
    { id: 'lighting', title: '05 · 单侧奇点主光源与背光阴影', desc: '指尖奇点定向受光、边缘光与背光塑形', tag: '代码', kind: 'code' },
    { id: 'character', title: '04 · 透明人物立绘（Gemini 娘）', desc: '单张透明全身人物抠图本体', tag: '位图', kind: 'bitmap' },
    { id: 'halo', title: '03 · 天球大光环与弧排微字', desc: '人物正后方实心星盘底与分度星环刻度', tag: 'SVG', kind: 'code' },
    { id: 'slab', title: '02 · 倾斜撕边暗板与金属箔边', desc: '四面撕边深墨暗板、箔边与数理水印', tag: 'SVG', kind: 'code' },
    { id: 'paper', title: '01 · 美术纸底与工程蓝图网格', desc: '冷调美术纸纹、蓝图细格与半调网点', tag: 'DOM', kind: 'code' },
  ];
  const layerState = Object.fromEntries(layers.map(({ id }) => [id, true]));
  layerState.checker = false;
  const layerNodes = posterStage.querySelectorAll('[data-layer]');
  const tickListeners = new Set();
  const cycleMs = CYCLE_SEC * 1000;
  let currentPhase = fixedTime === null ? 0 : ((fixedTime % CYCLE_SEC + CYCLE_SEC) % CYCLE_SEC) / CYCLE_SEC;
  let playing = fixedTime === null && !reducedMotion;
  let startTime = null;
  let rafId;
  let ready = false;

  function tick(now) {
    if (startTime === null) startTime = now - currentPhase * cycleMs;
    const elapsed = Math.max(0, now - startTime);
    currentPhase = (elapsed % cycleMs) / cycleMs;
    renderFrame(currentPhase);
    rafId = requestAnimationFrame(tick);
    tickListeners.forEach(fn => fn(currentPhase * CYCLE_SEC));
  }

  window.__atlasInspector = {
    duration: CYCLE_SEC,
    aspect: '16 / 9',
    hasMesh: false,
    assetNote: '仅 1 张透明人物立绘，其余单侧受光、透视版画窗、几何构造与图表均由代码绘制。',
    layers,
    setState(patch) {
      Object.assign(layerState, patch);
      layerNodes.forEach(node => node.toggleAttribute('hidden', !layerState[node.dataset.layer]));
      document.documentElement.classList.toggle('paper-off', !layerState.paper);
      posterStage.classList.toggle('checker', !layerState.paper && layerState.checker);
      if (ready) renderFrame(currentPhase);
    },
    getState: () => ({ ...layerState }),
    setPlaying(next) {
      next = Boolean(next);
      if (playing === next) return;
      playing = next;
      if (playing) reducedMotion = false;
      startTime = null;
      cancelAnimationFrame(rafId);
      if (ready && playing) rafId = requestAnimationFrame(tick);
    },
    isPlaying: () => playing,
    setTime(seconds) {
      currentPhase = Math.min(CYCLE_SEC, Math.max(0, seconds)) / CYCLE_SEC;
      reducedMotion = false;
      startTime = null;
      if (ready) renderFrame(currentPhase);
    },
    getTime: () => currentPhase * CYCLE_SEC,
    onTick: fn => tickListeners.add(fn),
  };

  const charImg = new Image();
  charImg.decoding = 'sync';
  charImg.onload = () => {
    buildCharacterArtMaps(charImg);
    ready = true;
    renderFrame(currentPhase);
    window.__POSTER_READY__ = true;
    if (playing) rafId = requestAnimationFrame(tick);
  };
  charImg.src = 'assets/gemini-chan.png';
})();
