/* ==========================================================================
   THE AHA MOMENT — DeepSeek-R1 6.0s Seamless Loop Engine
   Features:
     - Double-deckle slanted dark slab (cross-bleeding margins for FIG. 01 & FIG. 03)
     - RL Reasoning & Backtracking Convergence converging into fingertip AHA_01 singularity
     - Directional singularity key light, rim light & cool backlight shadow depth
     - 1:1 pixel-aligned X-Ray copperplate & inverted blueprint engraving lenses
     - FIG. 01: MLA Low-Rank KV Projection manifold (-93.3% KV compression)
     - FIG. 03: R1-Zero RL Length vs AIME dual curve + 256-expert balanced MoE spectrum
   ========================================================================== */
(() => {
  "use strict";

  const STAGE_W = 1920;
  const STAGE_H = 1080;
  const LOOP_DURATION = 6.0;
  const TAU = Math.PI * 2;

  // Exact hero placement & measured fingertip normalized coordinates
  // Source: assets/hero-metrics.json (1398 x 953, fingertip x=24, y=345)
  const HERO = {
    left: 530,
    top: 200,
    width: 1291,
    height: 880,
    tipNx: 0.017167,
    tipNy: 0.362015,
    breathAmp: 2.8
  };

  const BASE_TIP_X = HERO.left + HERO.width * HERO.tipNx; // 552.1626
  const BASE_TIP_Y = HERO.top + HERO.height * HERO.tipNy; // 518.5732

  // Exact stage coordinates of the 1:1 X-Ray engraving lens canvas interiors
  const LENS_COPPER = {
    x: 1267,
    y: 557,
    w: 292,
    h: 247
  };

  const LENS_DARK = {
    x: 823,
    y: 541,
    w: 174,
    h: 152
  };

  const HALO = {
    cx: 1148,
    cy: 492,
    r: 466
  };

  const stageEl = document.getElementById("poster-stage");
  const layers = [
    { id: 'typography', title: '08 · 前景三类字体与底栏公式', desc: '镂空大字、衬线主标题、技术行与 GRPO 公式', tag: 'DOM/SVG', kind: 'code' },
    { id: 'plates', title: '07 · 1:1 透视版画窗与跨界图版', desc: '双透视版画窗、跨界 MLA 投影与 R1 曲线', tag: '代码', kind: 'code' },
    { id: 'graphics', title: '06 · 指尖纯 RL 思考与回溯流', desc: '动态思考轨迹与回溯环路收敛指尖 AHA_01', tag: '代码', kind: 'code' },
    { id: 'lighting', title: '05 · 单侧奇点主光源与背光阴影', desc: '指尖海青奇点定向受光与暗侧阴影塑形', tag: '代码', kind: 'code' },
    { id: 'character', title: '04 · 透明人物立绘（DeepSeek 娘）', desc: '单张透明鲸鱼女仆抠图本体', tag: '位图', kind: 'bitmap' },
    { id: 'halo', title: '03 · 天球大光环与弧排微字', desc: '人物后方星盘大环与 GRPO 弧排微字', tag: 'SVG', kind: 'code' },
    { id: 'slab', title: '02 · 倾斜撕边暗板与金箔边', desc: '深墨撕边暗板、金箔毛边与数理水印', tag: 'SVG', kind: 'code' },
    { id: 'paper', title: '01 · 海盐美术纸底与蓝图网格', desc: '冷调海盐纸纹、蓝图细格与边角网点', tag: 'DOM/SVG', kind: 'code' }
  ];
  const state = Object.fromEntries(layers.map(({ id }) => [id, true]));
  state.checker = false;
  const elements = stageEl.querySelectorAll("[data-layer]");

  const canvasBack = document.getElementById("canvas-back");
  const canvasHero = document.getElementById("canvas-hero");
  const canvasFront = document.getElementById("canvas-front");
  const canvasFig01 = document.getElementById("canvas-fig01");
  const canvasFig03 = document.getElementById("canvas-fig03");
  const canvasLensCopper = document.getElementById("canvas-lens-copper");
  const canvasLensDark = document.getElementById("canvas-lens-dark");

  const ctxBack = canvasBack.getContext("2d");
  const ctxHero = canvasHero.getContext("2d");
  const ctxFront = canvasFront.getContext("2d");
  const ctxFig01 = canvasFig01.getContext("2d");
  const ctxFig03 = canvasFig03.getContext("2d");
  const ctxLensCopper = canvasLensCopper.getContext("2d");
  const ctxLensDark = canvasLensDark.getContext("2d");

  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  let heroImg;
  let heroReady = false;
  let rimLightCanvas = null;
  let copperplateCanvas = null;
  let blueprintCanvas = null;
  let heroLitBuffer = null;
  let heroLitCtx = null;
  let lightMaskBuffer = null;
  let lightMaskCtx = null;

  // --------------------------------------------------------------------------
  // Viewport proportional fit (zero clipping, zero scrollbars)
  // --------------------------------------------------------------------------
  function updateStageScale() {
    const scale = Math.min(window.innerWidth / STAGE_W, window.innerHeight / STAGE_H);
    stageEl.style.setProperty("--stage-scale", String(scale));
  }

  function setupHiDpiCanvas(canvas, ctx, logicalW, logicalH) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(logicalW * dpr);
    canvas.height = Math.round(logicalH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function initCanvases() {
    setupHiDpiCanvas(canvasBack, ctxBack, STAGE_W, STAGE_H);
    setupHiDpiCanvas(canvasHero, ctxHero, STAGE_W, STAGE_H);
    setupHiDpiCanvas(canvasFront, ctxFront, STAGE_W, STAGE_H);
    setupHiDpiCanvas(canvasFig01, ctxFig01, 366, 267);
    setupHiDpiCanvas(canvasFig03, ctxFig03, 406, 179);
    setupHiDpiCanvas(canvasLensCopper, ctxLensCopper, LENS_COPPER.w, LENS_COPPER.h);
    setupHiDpiCanvas(canvasLensDark, ctxLensDark, LENS_DARK.w, LENS_DARK.h);
  }

  // --------------------------------------------------------------------------
  // Procedural deterministic double-deckle slanted dark slab
  // Leaves crisp light paper frame along left margin so FIG. 01 & FIG. 03 cross-bleed
  // --------------------------------------------------------------------------
  function buildDeckleEdgeSlab() {
    const rightTopX = 950;
    const rightBottomX = 850;
    const leftTopX = 188;
    const leftBottomX = 88;
    const steps = 180;

    const rMain = [];
    const rFoil = [];
    const rFiber = [];
    const rInnerGold = [];

    const lMain = [];
    const lFoil = [];
    const lFiber = [];
    const lInnerGold = [];

    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      const y = -10 + s * (STAGE_H + 20);

      // Right deckle edge (bold gold foil reveal facing character & celestial halo)
      const rBase = rightTopX + (rightBottomX - rightTopX) * s;
      const rTear =
        Math.sin(s * 17.0 + 0.5) * 6.4 +
        Math.sin(s * 43.0 + 1.9) * 3.4 +
        Math.cos(s * 97.0 + 0.7) * 1.9 +
        Math.sin(s * 199.0 + 2.3) * 1.1;
      const rFoilLip =
        4.6 +
        Math.max(0, Math.sin(s * 29.0 + 1.1)) * 5.2 +
        Math.abs(Math.cos(s * 79.0 + 0.2)) * 2.6;
      const rFiberLip = 1.6 + Math.max(0, Math.sin(s * 53.0 + 2.6)) * 2.8;

      const rx = rBase + rTear;
      rMain.push([rx, y]);
      rFoil.push([rx + rFoilLip, y]);
      rFiber.push([rx + rFiberLip, y]);
      rInnerGold.push([rx - 11, y]);

      // Left deckle edge (creates crisp paper reveal so FIG. 01 protrudes onto light sea-salt paper)
      const lBase = leftTopX + (leftBottomX - leftTopX) * s;
      const lTear =
        Math.sin(s * 19.0 + 2.1) * 5.2 +
        Math.cos(s * 47.0 + 0.8) * 2.8 +
        Math.sin(s * 101.0 + 1.5) * 1.6;
      const lFoilLip =
        3.6 +
        Math.max(0, Math.cos(s * 31.0 + 0.4)) * 3.8 +
        Math.abs(Math.sin(s * 73.0 + 1.2)) * 1.8;
      const lFiberLip = 1.4 + Math.max(0, Math.cos(s * 57.0 + 1.4)) * 2.2;

      const lx = lBase + lTear;
      lMain.push([lx, y]);
      lFoil.push([lx - lFoilLip, y]);
      lFiber.push([lx - lFiberLip, y]);
      lInnerGold.push([lx + 10, y]);
    }

    const toClosedSlab = (leftPts, rightPts) => {
      let d = `M ${leftPts[0][0].toFixed(2)} ${leftPts[0][1].toFixed(2)}`;
      d += ` L ${rightPts[0][0].toFixed(2)} ${rightPts[0][1].toFixed(2)}`;
      for (let i = 1; i < rightPts.length; i++) {
        d += ` L ${rightPts[i][0].toFixed(2)} ${rightPts[i][1].toFixed(2)}`;
      }
      for (let i = leftPts.length - 1; i >= 0; i--) {
        d += ` L ${leftPts[i][0].toFixed(2)} ${leftPts[i][1].toFixed(2)}`;
      }
      return d + " Z";
    };

    const toLinePath = (pts) => {
      let d = `M ${pts[0][0].toFixed(2)} ${pts[0][1].toFixed(2)}`;
      for (let i = 1; i < pts.length; i++) {
        d += ` L ${pts[i][0].toFixed(2)} ${pts[i][1].toFixed(2)}`;
      }
      return d;
    };

    const mainD = toClosedSlab(lMain, rMain);
    const foilD = toClosedSlab(lFoil, rFoil);
    const fiberD = toClosedSlab(lFiber, rFiber);

    document.getElementById("slab-clip-path").setAttribute("d", mainD);
    document.getElementById("slab-main-path").setAttribute("d", mainD);
    document.getElementById("slab-shadow-path").setAttribute("d", foilD);
    document.getElementById("slab-foil-path").setAttribute("d", foilD);
    document.getElementById("slab-fiber-path").setAttribute("d", fiberD);
    document.getElementById("slab-inner-gold-line").setAttribute("d", toLinePath(rInnerGold));
    document.getElementById("slab-left-gold-line").setAttribute("d", toLinePath(lInnerGold));
  }

  function buildHaloTicks() {
    const group = document.getElementById("halo-ticks");
    const ns = "http://www.w3.org/2000/svg";
    const frag = document.createDocumentFragment();

    for (let deg = 0; deg < 360; deg += 2) {
      const rad = (deg * Math.PI) / 180;
      const isMajor = deg % 30 === 0;
      const isMed = deg % 10 === 0;
      const rOut = HALO.r;
      const rIn = isMajor ? HALO.r - 16 : isMed ? HALO.r - 10 : HALO.r - 5;

      const line = document.createElementNS(ns, "line");
      line.setAttribute("x1", (HALO.cx + Math.cos(rad) * rIn).toFixed(2));
      line.setAttribute("y1", (HALO.cy + Math.sin(rad) * rIn).toFixed(2));
      line.setAttribute("x2", (HALO.cx + Math.cos(rad) * rOut).toFixed(2));
      line.setAttribute("y2", (HALO.cy + Math.sin(rad) * rOut).toFixed(2));
      if (isMajor) {
        line.setAttribute("stroke", "rgba(70, 126, 200, 0.56)");
        line.setAttribute("stroke-width", "1.2");
      } else if (isMed) {
        line.setAttribute("stroke", "rgba(70, 126, 200, 0.38)");
      } else {
        line.setAttribute("stroke", "rgba(70, 126, 200, 0.22)");
      }
      frag.appendChild(line);
    }
    group.appendChild(frag);
  }

  // --------------------------------------------------------------------------
  // Pre-compute Directional Rim Light Map + Copperplate & Inverted Blueprint Maps
  // --------------------------------------------------------------------------
  function buildHeroDerivedMaps() {
    const w = HERO.width;
    const h = HERO.height;

    heroLitBuffer = document.createElement("canvas");
    heroLitBuffer.width = w;
    heroLitBuffer.height = h;
    heroLitCtx = heroLitBuffer.getContext("2d");

    lightMaskBuffer = document.createElement("canvas");
    lightMaskBuffer.width = w;
    lightMaskBuffer.height = h;
    lightMaskCtx = lightMaskBuffer.getContext("2d");

    const srcCanvas = document.createElement("canvas");
    srcCanvas.width = w;
    srcCanvas.height = h;
    const srcCtx = srcCanvas.getContext("2d", { willReadFrequently: true });
    srcCtx.drawImage(heroImg, 0, 0, w, h);

    rimLightCanvas = document.createElement("canvas");
    rimLightCanvas.width = w;
    rimLightCanvas.height = h;
    const rimCtx = rimLightCanvas.getContext("2d");

    copperplateCanvas = document.createElement("canvas");
    copperplateCanvas.width = w;
    copperplateCanvas.height = h;
    const copCtx = copperplateCanvas.getContext("2d");

    blueprintCanvas = document.createElement("canvas");
    blueprintCanvas.width = w;
    blueprintCanvas.height = h;
    const bpCtx = blueprintCanvas.getContext("2d");

    try {
      const srcData = srcCtx.getImageData(0, 0, w, h);
      const data = srcData.data;

      const lum = new Float32Array(w * h);
      const alpha = new Uint8Array(w * h);
      for (let i = 0, p = 0; i < w * h; i++, p += 4) {
        alpha[i] = data[p + 3];
        lum[i] = (0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2]) / 255;
      }

      const rimOut = rimCtx.createImageData(w, h);
      const rimD = rimOut.data;

      const copOut = copCtx.createImageData(w, h);
      const copD = copOut.data;

      const bpOut = bpCtx.createImageData(w, h);
      const bpD = bpOut.data;

      const lx = HERO.width * HERO.tipNx;
      const ly = HERO.height * HERO.tipNy;

      for (let y = 1; y < h - 1; y++) {
        const row = y * w;
        for (let x = 1; x < w - 1; x++) {
          const idx = row + x;
          const a = alpha[idx];
          if (a < 10) continue;

          const p = idx * 4;
          const r = data[p];
          const g = data[p + 1];
          const b = data[p + 2];
          const L = lum[idx];

          const tl = lum[idx - w - 1], tc = lum[idx - w], tr = lum[idx - w + 1];
          const ml = lum[idx - 1],                        mr = lum[idx + 1];
          const bl = lum[idx + w - 1], bc = lum[idx + w], br = lum[idx + w + 1];

          const gx = -tl - 2 * ml - bl + tr + 2 * mr + br;
          const gy = -tl - 2 * tc - tr + bl + 2 * bc + br;
          const edgeL = Math.min(1, Math.hypot(gx, gy) * 1.52);

          const atl = alpha[idx - w - 1], atc = alpha[idx - w], atr = alpha[idx - w + 1];
          const aml = alpha[idx - 1],                           amr = alpha[idx + 1];
          const abl = alpha[idx + w - 1], abc = alpha[idx + w], abr = alpha[idx + w + 1];
          const agx = (-atl - 2 * aml - abl + atr + 2 * amr + abr) / 255;
          const agy = (-atl - 2 * atc - atr + abl + 2 * abc + abr) / 255;
          const edgeA = Math.min(1, Math.hypot(agx, agy) * 0.72);

          const edge = Math.min(1, Math.max(edgeL, edgeA));

          // 1. Directional Rim Light Map
          const dx = lx - x;
          const dy = ly - y;
          const dist = Math.hypot(dx, dy) + 1e-4;
          const dirX = dx / dist;
          const dirY = dy / dist;

          const s1x = Math.max(0, Math.min(w - 1, Math.round(x + dirX * 3)));
          const s1y = Math.max(0, Math.min(h - 1, Math.round(y + dirY * 3)));
          const s2x = Math.max(0, Math.min(w - 1, Math.round(x + dirX * 9)));
          const s2y = Math.max(0, Math.min(h - 1, Math.round(y + dirY * 9)));
          const s3x = Math.max(0, Math.min(w - 1, Math.round(x + dirX * 18)));
          const s3y = Math.max(0, Math.min(h - 1, Math.round(y + dirY * 18)));

          const rimNear = Math.max(0, (a - alpha[s1y * w + s1x]) / 255);
          const rimMid = Math.max(0, (a - alpha[s2y * w + s2x]) / 255);
          const rimWide = Math.max(0, (a - alpha[s3y * w + s3x]) / 255);

          const normalFacing = Math.max(0, -(gx * dirX + gy * dirY));
          const internalRim = Math.min(1, normalFacing * 1.18);

          const falloff = Math.exp(-dist / 580);
          const rimStrength = Math.min(
            1,
            (rimNear * 1.35 + rimMid * 0.92 + rimWide * 0.45 + internalRim * 0.65) * (0.34 + 1.25 * falloff)
          );

          if (rimStrength > 0.02) {
            const nearCore = Math.exp(-dist / 260);
            rimD[p] = Math.min(255, Math.round(90 + 165 * nearCore + 58 * rimNear));
            rimD[p + 1] = Math.min(255, Math.round(224 + 31 * nearCore));
            rimD[p + 2] = 255;
            rimD[p + 3] = Math.min(255, Math.round(rimStrength * 250 * (a / 255)));
          }

          // 2. Copperplate / Silverpoint Engraving Texture (1:1 aligned)
          const paperNoise = ((Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1) * 0.028;
          const d1 = (x + y) * 0.7071;
          const d2 = (x - y * 0.72) * 0.81;
          const wave1 = Math.sin(d1 * 1.44 + Math.sin(y * 0.035) * 1.5);
          const wave2 = Math.sin(d2 * 1.58 + Math.cos(x * 0.03) * 1.2);
          const wave3 = Math.sin(y * 1.82);

          let hatchInk = 0;
          if (L < 0.79) {
            const t1 = Math.min(1, (0.79 - L) / 0.42);
            if (wave1 > 0.75 - t1 * 0.60) hatchInk = Math.max(hatchInk, 0.22 + t1 * 0.38);
          }
          if (L < 0.50) {
            const t2 = Math.min(1, (0.50 - L) / 0.34);
            if (wave2 > 0.78 - t2 * 0.56) hatchInk = Math.max(hatchInk, 0.32 + t2 * 0.42);
          }
          if (L < 0.26) {
            const t3 = Math.min(1, (0.26 - L) / 0.22);
            if (wave3 > 0.56 - t3 * 0.44) hatchInk = Math.max(hatchInk, 0.50 + t3 * 0.36);
          }

          const lineInk = Math.pow(edge, 0.80) * 0.96;
          const ink = Math.min(1, Math.max(lineInk, hatchInk * 0.84) + paperNoise);

          const isBlueAccent = b > r + 48 && b > 148 && L > 0.44;
          const isGoldAccent = r > 155 && g > 120 && b < 115 && (r - b) > 55;

          let cr = 245 * (1 - ink) + 20 * ink;
          let cg = 246 * (1 - ink) + 32 * ink;
          let cb = 249 * (1 - ink) + 52 * ink;

          if (isGoldAccent) {
            cr = cr * 0.60 + 220 * 0.40;
            cg = cg * 0.60 + 178 * 0.40;
            cb = cb * 0.60 + 96 * 0.40;
          } else if (isBlueAccent) {
            cr = cr * 0.84 + 54 * 0.16;
            cg = cg * 0.84 + 176 * 0.16;
            cb = cb * 0.84 + 240 * 0.16;
          }

          copD[p] = Math.max(0, Math.min(255, Math.round(cr)));
          copD[p + 1] = Math.max(0, Math.min(255, Math.round(cg)));
          copD[p + 2] = Math.max(0, Math.min(255, Math.round(cb)));
          copD[p + 3] = a;

          // 3. Dark-Side Inverted Blueprint Wireframe Linework (1:1 aligned)
          const bpEdge = Math.pow(edge, 0.72);
          const bpHatch = (L < 0.42 && wave1 > 0.82) ? 0.26 : 0;
          const bpIntensity = Math.min(1, Math.max(bpEdge * 1.15, bpHatch));

          if (bpIntensity > 0.06) {
            const strongLine = bpEdge > 0.34 ? 1 : 0;
            bpD[p] = strongLine ? 238 : 70;
            bpD[p + 1] = strongLine ? 246 : 214;
            bpD[p + 2] = 255;
            bpD[p + 3] = Math.min(255, Math.round(bpIntensity * 245 * (a / 255)));
          }
        }
      }

      rimCtx.putImageData(rimOut, 0, 0);
      copCtx.putImageData(copOut, 0, 0);
      bpCtx.putImageData(bpOut, 0, 0);
    } catch (_err) {
      copCtx.save();
      copCtx.filter = "grayscale(1) contrast(1.45) brightness(1.18)";
      copCtx.drawImage(heroImg, 0, 0, w, h);
      copCtx.restore();

      bpCtx.save();
      bpCtx.filter = "grayscale(1) invert(1) contrast(1.8)";
      bpCtx.drawImage(heroImg, 0, 0, w, h);
      bpCtx.restore();
    }
  }

  const PARTICLES = Array.from({ length: 24 }, (_, i) => {
    const seed = (i + 1) * 1.6180339;
    const frac = (n) => n - Math.floor(n);
    return {
      x: 110 + frac(Math.sin(seed * 13.7) * 43758.5453) * 1400,
      y: 90 + frac(Math.sin(seed * 29.3) * 24634.6345) * 890,
      rx: 5 + frac(Math.sin(seed * 7.1) * 9182.3) * 14,
      ry: 4 + frac(Math.sin(seed * 11.9) * 5182.7) * 11,
      kx: (i % 2) + 1,
      ky: ((i + 1) % 2) + 1,
      phase: frac(seed * 3.7) * TAU,
      size: 1.0 + frac(seed * 5.3) * 1.7,
      gold: i % 5 === 0
    };
  });

  // --------------------------------------------------------------------------
  // LAYER 5A: BACK KINETIC GRAPHICS
  // --------------------------------------------------------------------------
  function renderBackCanvas(u, tipX, tipY) {
    const ctx = ctxBack;
    ctx.clearRect(0, 0, STAGE_W, STAGE_H);

    if (state.halo) {
      // 1. Vernier marker gliding smoothly on celestial halo rim
      const vernierAngle = -0.78 + Math.sin(TAU * u) * 0.16;
      const vx = HALO.cx + Math.cos(vernierAngle) * HALO.r;
      const vy = HALO.cy + Math.sin(vernierAngle) * HALO.r;

      ctx.save();
      ctx.beginPath();
      ctx.arc(HALO.cx, HALO.cy, HALO.r, vernierAngle - 0.18, vernierAngle + 0.18);
      ctx.strokeStyle = "rgba(56, 214, 255, 0.58)";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(vx, vy, 3.6, 0, TAU);
      ctx.fillStyle = "#38D6FF";
      ctx.shadowColor = "rgba(56, 214, 255, 0.85)";
      ctx.shadowBlur = 10;
      ctx.fill();
      ctx.restore();
    }

    if (state.lighting) {
      // 2. Directional ambient light spill cast from left singularity across background
      const pulse = 0.5 + 0.5 * Math.sin(TAU * 2 * u);
      ctx.save();
      const backLight = ctx.createRadialGradient(tipX, tipY, 12, tipX + 240, tipY - 25, 820);
      backLight.addColorStop(0, `rgba(56, 214, 255, ${0.30 + pulse * 0.10})`);
      backLight.addColorStop(0.32, `rgba(43, 127, 255, ${0.14 + pulse * 0.05})`);
      backLight.addColorStop(1, "rgba(43, 127, 255, 0)");
      ctx.fillStyle = backLight;
      ctx.fillRect(0, 0, STAGE_W, STAGE_H);
      ctx.restore();
    }

    if (!state.graphics) return;

    // 3. Reasoning latent streamlines threading behind character toward fingertip AHA_01
    const streamDefs = [
      { sy: 255, cy1: 210, cy2: 390, amp: 14, k: 1, color: "rgba(43, 127, 255, 0.28)", w: 1.15 },
      { sy: 345, cy1: 300, cy2: 430, amp: 11, k: 2, color: "rgba(56, 214, 255, 0.34)", w: 1.25 },
      { sy: 430, cy1: 396, cy2: 472, amp: 9,  k: 1, color: "rgba(226, 188, 107, 0.38)", w: 1.1 },
      { sy: 540, cy1: 548, cy2: 528, amp: 10, k: 2, color: "rgba(56, 214, 255, 0.30)", w: 1.2 },
      { sy: 648, cy1: 660, cy2: 575, amp: 13, k: 1, color: "rgba(43, 127, 255, 0.26)", w: 1.15 },
      { sy: 760, cy1: 790, cy2: 635, amp: 16, k: 2, color: "rgba(43, 127, 255, 0.18)", w: 1.0 }
    ];

    const startX = 1690;
    streamDefs.forEach((st, idx) => {
      const waveShift = Math.sin(TAU * (st.k * u) + idx * 1.1) * st.amp;
      const cp1x = 1360;
      const cp1y = st.cy1 + waveShift;
      const cp2x = 910;
      const cp2y = st.cy2 - waveShift * 0.65;

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(startX, st.sy);
      ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, tipX, tipY);
      ctx.strokeStyle = st.color;
      ctx.lineWidth = st.w;
      ctx.stroke();

      const pT = (u + idx * 0.17) % 1;
      const inv = 1 - pT;
      const px =
        inv * inv * inv * startX +
        3 * inv * inv * pT * cp1x +
        3 * inv * pT * pT * cp2x +
        pT * pT * pT * tipX;
      const py =
        inv * inv * inv * st.sy +
        3 * inv * inv * pT * cp1y +
        3 * inv * pT * pT * cp2y +
        pT * pT * pT * tipY;

      const alpha = Math.sin(pT * Math.PI);
      ctx.beginPath();
      ctx.arc(px, py, 2.3, 0, TAU);
      ctx.fillStyle = idx === 2 ? `rgba(226, 188, 107, ${0.75 * alpha})` : `rgba(56, 214, 255, ${0.85 * alpha})`;
      ctx.shadowColor = idx === 2 ? "rgba(226, 188, 107, 0.7)" : "rgba(56, 214, 255, 0.8)";
      ctx.shadowBlur = 8;
      ctx.fill();
      ctx.restore();
    });

    // 4. Restrained bioluminescent deep-sea particles
    PARTICLES.forEach((p) => {
      const px = p.x + Math.cos(TAU * p.kx * u + p.phase) * p.rx;
      const py = p.y + Math.sin(TAU * p.ky * u + p.phase) * p.ry;
      const twinkle = 0.24 + 0.36 * (0.5 + 0.5 * Math.sin(TAU * 2 * u + p.phase));
      ctx.beginPath();
      ctx.arc(px, py, p.size, 0, TAU);
      ctx.fillStyle = p.gold
        ? `rgba(226, 188, 107, ${twinkle * 0.72})`
        : `rgba(56, 214, 255, ${twinkle * 0.78})`;
      ctx.fill();
    });
  }

  // --------------------------------------------------------------------------
  // LAYER 4: HERO CHARACTER WITH DIRECTIONAL SINGULARITY LIGHTING
  // --------------------------------------------------------------------------
  function renderHeroWithLighting(u, breathY) {
    const ctx = ctxHero;
    ctx.clearRect(0, 0, STAGE_W, STAGE_H);
    if (!heroReady || !state.character) return;
    if (!state.lighting) {
      ctx.drawImage(heroImg, HERO.left, HERO.top + breathY, HERO.width, HERO.height);
      return;
    }

    const pulse = 0.5 + 0.5 * Math.sin(TAU * 2 * u);
    const w = HERO.width;
    const h = HERO.height;
    const lx = w * HERO.tipNx;
    const ly = h * HERO.tipNy;

    const bctx = heroLitCtx;
    bctx.globalCompositeOperation = "source-over";
    bctx.globalAlpha = 1;
    bctx.clearRect(0, 0, w, h);

    bctx.drawImage(heroImg, 0, 0, w, h);

    // 1. Directional backlight cool deep-sea shadow on far side
    const mctx = lightMaskCtx;
    mctx.globalCompositeOperation = "source-over";
    mctx.clearRect(0, 0, w, h);
    mctx.drawImage(heroImg, 0, 0, w, h);
    mctx.globalCompositeOperation = "source-in";

    const shadowGrad = mctx.createLinearGradient(lx + 180, ly - 100, w * 0.99, ly + 240);
    shadowGrad.addColorStop(0.0, "rgba(255, 255, 255, 1)");
    shadowGrad.addColorStop(0.32, "rgba(250, 253, 255, 1)");
    shadowGrad.addColorStop(0.56, "rgba(196, 214, 240, 1)");
    shadowGrad.addColorStop(0.78, "rgba(128, 152, 198, 1)");
    shadowGrad.addColorStop(1.0, "rgba(82, 106, 158, 1)");
    mctx.fillStyle = shadowGrad;
    mctx.fillRect(0, 0, w, h);

    const farCornerShadow = mctx.createRadialGradient(w * 0.92, h * 0.82, 40, w * 0.85, h * 0.78, 540);
    farCornerShadow.addColorStop(0, "rgba(12, 24, 56, 0.34)");
    farCornerShadow.addColorStop(0.65, "rgba(18, 36, 76, 0.14)");
    farCornerShadow.addColorStop(1, "rgba(18, 36, 76, 0)");
    mctx.globalCompositeOperation = "source-atop";
    mctx.fillStyle = farCornerShadow;
    mctx.fillRect(0, 0, w, h);

    bctx.save();
    bctx.globalCompositeOperation = "multiply";
    bctx.globalAlpha = 0.88 - pulse * 0.05;
    bctx.drawImage(lightMaskBuffer, 0, 0);
    bctx.restore();

    // 2. Strong directional singularity key-light radiance (screen blend inside alpha)
    mctx.globalCompositeOperation = "source-over";
    mctx.clearRect(0, 0, w, h);
    mctx.drawImage(heroImg, 0, 0, w, h);
    mctx.globalCompositeOperation = "source-in";

    const keyRadius = 720 + pulse * 75;
    const keyGrad = mctx.createRadialGradient(lx, ly, 4, lx + 70, ly - 15, keyRadius);
    keyGrad.addColorStop(0.0, "rgba(255, 255, 255, 0.95)");
    keyGrad.addColorStop(0.11, `rgba(128, 236, 255, ${0.72 + pulse * 0.14})`);
    keyGrad.addColorStop(0.30, `rgba(48, 178, 255, ${0.36 + pulse * 0.10})`);
    keyGrad.addColorStop(0.56, `rgba(43, 127, 255, ${0.12 + pulse * 0.04})`);
    keyGrad.addColorStop(1.0, "rgba(43, 127, 255, 0)");
    mctx.fillStyle = keyGrad;
    mctx.fillRect(0, 0, w, h);

    const goldCaustic = mctx.createRadialGradient(lx + 16, ly + 2, 2, lx + 80, ly - 18, 360 + pulse * 40);
    goldCaustic.addColorStop(0.0, `rgba(255, 248, 224, ${0.46 + pulse * 0.14})`);
    goldCaustic.addColorStop(0.35, `rgba(226, 188, 107, ${0.16 + pulse * 0.06})`);
    goldCaustic.addColorStop(1.0, "rgba(226, 188, 107, 0)");
    mctx.globalCompositeOperation = "source-atop";
    mctx.fillStyle = goldCaustic;
    mctx.fillRect(0, 0, w, h);

    bctx.save();
    bctx.globalCompositeOperation = "screen";
    bctx.drawImage(lightMaskBuffer, 0, 0);
    bctx.restore();

    // 3. Pixel-accurate directional Rim Light
    if (rimLightCanvas) {
      bctx.save();
      bctx.globalCompositeOperation = "screen";
      bctx.globalAlpha = 0.85 + pulse * 0.15;
      bctx.drawImage(rimLightCanvas, 0, 0);
      bctx.globalCompositeOperation = "lighter";
      bctx.globalAlpha = 0.24 + pulse * 0.12;
      bctx.drawImage(rimLightCanvas, 0, 0);
      bctx.restore();
    }

    ctx.save();
    ctx.shadowColor = "rgba(5, 13, 34, 0.34)";
    ctx.shadowBlur = 28;
    ctx.shadowOffsetX = 18;
    ctx.shadowOffsetY = 12;
    ctx.drawImage(heroLitBuffer, HERO.left, HERO.top + breathY, HERO.width, HERO.height);
    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // LAYER 4B: 1:1 X-RAY ALIGNED ENGRAVING LENS WINDOWS
  // --------------------------------------------------------------------------
  function renderEngravingLenses(u, breathY) {
    if (!heroReady) return;

    const pulse = 0.5 + 0.5 * Math.sin(TAU * 2 * u);

    if (copperplateCanvas) {
      const ctx = ctxLensCopper;
      ctx.clearRect(0, 0, LENS_COPPER.w, LENS_COPPER.h);

      ctx.fillStyle = "#F5F7FB";
      ctx.fillRect(0, 0, LENS_COPPER.w, LENS_COPPER.h);

      ctx.save();
      ctx.strokeStyle = "rgba(24, 48, 86, 0.068)";
      ctx.lineWidth = 1;
      for (let gx = 16; gx < LENS_COPPER.w; gx += 32) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, LENS_COPPER.h);
        ctx.stroke();
      }
      for (let gy = 16; gy < LENS_COPPER.h; gy += 32) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(LENS_COPPER.w, gy);
        ctx.stroke();
      }
      ctx.restore();

      ctx.drawImage(
        copperplateCanvas,
        HERO.left - LENS_COPPER.x,
        HERO.top + breathY - LENS_COPPER.y,
        HERO.width,
        HERO.height
      );

      const vig = ctx.createRadialGradient(
        LENS_COPPER.w * 0.5,
        LENS_COPPER.h * 0.5,
        LENS_COPPER.w * 0.34,
        LENS_COPPER.w * 0.5,
        LENS_COPPER.h * 0.5,
        LENS_COPPER.w * 0.68
      );
      vig.addColorStop(0, "rgba(24, 48, 86, 0)");
      vig.addColorStop(1, "rgba(24, 48, 86, 0.07)");
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, LENS_COPPER.w, LENS_COPPER.h);
    }

    if (blueprintCanvas) {
      const ctx = ctxLensDark;
      ctx.clearRect(0, 0, LENS_DARK.w, LENS_DARK.h);

      const scanGlow = ctx.createLinearGradient(0, 0, LENS_DARK.w, 0);
      scanGlow.addColorStop(0, `rgba(56, 214, 255, ${0.22 + pulse * 0.08})`);
      scanGlow.addColorStop(0.55, "rgba(43, 127, 255, 0.06)");
      scanGlow.addColorStop(1, "rgba(6, 14, 31, 0)");
      ctx.fillStyle = scanGlow;
      ctx.fillRect(0, 0, LENS_DARK.w, LENS_DARK.h);

      ctx.save();
      ctx.shadowColor = "rgba(56, 214, 255, 0.48)";
      ctx.shadowBlur = 3;
      ctx.drawImage(
        blueprintCanvas,
        HERO.left - LENS_DARK.x,
        HERO.top + breathY - LENS_DARK.y,
        HERO.width,
        HERO.height
      );
      ctx.restore();

      const scanX = ((u * 2) % 1) * (LENS_DARK.w + 40) - 20;
      const scanGrad = ctx.createLinearGradient(scanX - 18, 0, scanX + 4, 0);
      scanGrad.addColorStop(0, "rgba(56, 214, 255, 0)");
      scanGrad.addColorStop(0.85, "rgba(56, 214, 255, 0.16)");
      scanGrad.addColorStop(1, "rgba(238, 245, 255, 0.42)");
      ctx.fillStyle = scanGrad;
      ctx.fillRect(scanX - 18, 0, 22, LENS_DARK.h);
    }
  }

  // --------------------------------------------------------------------------
  // LAYER 5B: FRONT KINETIC GRAPHICS
  // RL Reasoning & Backtracking Convergence + Fingertip AHA_01 Singularity
  // --------------------------------------------------------------------------
  function renderFrontCanvas(u, tipX, tipY) {
    const ctx = ctxFront;
    ctx.clearRect(0, 0, STAGE_W, STAGE_H);

    const pulse = 0.5 + 0.5 * Math.sin(TAU * 2 * u);

    if (state.lighting) {
      // 1. Directional volumetric light rays fanning from AHA_01 fingertip across arm & cheek
      ctx.save();
      ctx.translate(tipX, tipY);
      const fanAngles = [-0.44, -0.22, -0.05, 0.15, 0.34];
      fanAngles.forEach((ang, idx) => {
        ctx.save();
        ctx.rotate(ang + Math.sin(TAU * u + idx) * 0.014);
        const len = 380 + (idx % 2) * 160 + pulse * 60;
        const rayGrad = ctx.createLinearGradient(0, 0, len, 0);
        rayGrad.addColorStop(0, `rgba(220, 250, 255, ${0.20 + pulse * 0.08})`);
        rayGrad.addColorStop(0.32, `rgba(56, 214, 255, ${0.085 + pulse * 0.04})`);
        rayGrad.addColorStop(1, "rgba(56, 214, 255, 0)");
        ctx.fillStyle = rayGrad;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(len, -28 - idx * 4);
        ctx.lineTo(len, 28 + idx * 4);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      });
      ctx.restore();
    }

    if (!state.graphics) return;

    // 2. Hairline full-width critical reasoning axis passing through exact fingertip
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(24, tipY);
    ctx.lineTo(tipX, tipY);
    ctx.strokeStyle = "rgba(56, 214, 255, 0.46)";
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(tipX + 26, tipY);
    ctx.lineTo(1896, tipY);
    ctx.strokeStyle = "rgba(24, 52, 98, 0.14)";
    ctx.setLineDash([4, 6]);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(tipX, 24);
    ctx.lineTo(tipX, 1056);
    ctx.strokeStyle = "rgba(56, 214, 255, 0.16)";
    ctx.setLineDash([3, 7]);
    ctx.stroke();
    ctx.restore();

    // Precision reasoning step ruler ticks along left axis
    ctx.save();
    ctx.strokeStyle = "rgba(238, 245, 255, 0.24)";
    ctx.lineWidth = 0.85;
    for (let x = 148; x < tipX - 22; x += 12) {
      const idx = Math.round((x - 148) / 12);
      const h = idx % 5 === 0 ? 7 : 3.2;
      ctx.beginPath();
      ctx.moveTo(x, tipY - h);
      ctx.lineTo(x, tipY + h);
      ctx.stroke();
    }
    ctx.restore();

    // 3. RL REASONING TRAJECTORIES & SELF-REFLECTION BACKTRACKING CONVERGENCE
    const waveStartX = 48;
    const waveSpan = tipX - waveStartX;
    const samples = 220;

    // Upper & lower RL rollout trajectories (cobalt & cyan) converging to fingertip
    const evalRolloutA = (s) => {
      const pinch = Math.pow(Math.sin(s * Math.PI), 0.82) * (0.40 + 0.60 * s);
      return 52 * pinch * (Math.sin(s * 14.0 - TAU * 2 * u) * 0.65 + Math.sin(s * 27.0 - TAU * 3 * u + 0.8) * 0.35);
    };

    const evalRolloutB = (s) => {
      const pinch = Math.pow(Math.sin(s * Math.PI), 0.88) * (0.35 + 0.65 * s);
      return 34 * pinch * (Math.sin(s * 22.0 - TAU * 4 * u + 1.4) * 0.68 + Math.cos(s * 38.0 - TAU * 2 * u) * 0.32);
    };

    const evalGoldenChain = (s) => {
      const pinch = Math.sin(s * Math.PI) * (0.35 + 0.65 * s);
      return 24 * pinch * Math.sin(s * 10.0 - TAU * 1 * u + 0.5);
    };

    // Translucent reasoning probability envelope
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i <= samples; i++) {
      const s = i / samples;
      const x = waveStartX + s * waveSpan;
      const y = tipY + evalRolloutA(s);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    for (let i = samples; i >= 0; i--) {
      const s = i / samples;
      const x = waveStartX + s * waveSpan;
      const y = tipY - evalRolloutA(s) * 0.72;
      ctx.lineTo(x, y);
    }
    ctx.closePath();
    const fillGrad = ctx.createLinearGradient(waveStartX, tipY, tipX, tipY);
    fillGrad.addColorStop(0, "rgba(43, 127, 255, 0.02)");
    fillGrad.addColorStop(0.62, "rgba(43, 127, 255, 0.16)");
    fillGrad.addColorStop(1, "rgba(56, 214, 255, 0.38)");
    ctx.fillStyle = fillGrad;
    ctx.fill();

    // Primary Cobalt RL rollout trajectory
    ctx.beginPath();
    for (let i = 0; i <= samples; i++) {
      const s = i / samples;
      const x = waveStartX + s * waveSpan;
      const y = tipY + evalRolloutA(s);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = "#2B7FFF";
    ctx.lineWidth = 2.0;
    ctx.shadowColor = "rgba(43, 127, 255, 0.85)";
    ctx.shadowBlur = 12;
    ctx.stroke();

    // Mirror subtle trajectory
    ctx.beginPath();
    for (let i = 0; i <= samples; i++) {
      const s = i / samples;
      const x = waveStartX + s * waveSpan;
      const y = tipY - evalRolloutA(s) * 0.72;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = "rgba(43, 127, 255, 0.56)";
    ctx.lineWidth = 1.2;
    ctx.shadowBlur = 6;
    ctx.stroke();

    // Bioluminescent Cyan active reasoning chain
    ctx.beginPath();
    for (let i = 0; i <= samples; i++) {
      const s = i / samples;
      const x = waveStartX + s * waveSpan;
      const y = tipY + evalRolloutB(s);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = "#38D6FF";
    ctx.lineWidth = 1.85;
    ctx.shadowColor = "rgba(56, 214, 255, 0.95)";
    ctx.shadowBlur = 14;
    ctx.stroke();

    // Antique Gold golden self-verification chain
    ctx.beginPath();
    for (let i = 0; i <= samples; i++) {
      const s = i / samples;
      const x = waveStartX + s * waveSpan;
      const y = tipY + evalGoldenChain(s);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = "rgba(226, 188, 107, 0.92)";
    ctx.lineWidth = 1.25;
    ctx.shadowColor = "rgba(226, 188, 107, 0.75)";
    ctx.shadowBlur = 8;
    ctx.stroke();

    // SELF-REFLECTION BACKTRACKING LOOPS ("Wait, rethink..." arcs folding back to re-verify)
    const loops = [
      { cx: 256, cy: tipY - 22, rx: 32, ry: 20, dir: -1, color: "#E2BC6B", phaseShift: 0.0 },
      { cx: 392, cy: tipY + 18, rx: 38, ry: 22, dir: 1,  color: "#38D6FF", phaseShift: 0.45 }
    ];

    loops.forEach((lp, idx) => {
      // Dashed backtrack loop ellipse folding backward against time axis
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(lp.cx, lp.cy, lp.rx, lp.ry, idx === 0 ? -0.22 : 0.18, 0, TAU);
      ctx.strokeStyle = idx === 0 ? "rgba(226, 188, 107, 0.62)" : "rgba(56, 214, 255, 0.58)";
      ctx.lineWidth = 1.15;
      ctx.setLineDash([4, 3]);
      ctx.shadowBlur = 8;
      ctx.shadowColor = lp.color;
      ctx.stroke();
      ctx.setLineDash([]);

      // Checkpoint decision node on axis
      const nodeX = lp.cx + lp.rx * 0.65;
      ctx.beginPath();
      ctx.arc(nodeX, tipY, 3.2, 0, TAU);
      ctx.fillStyle = lp.color;
      ctx.fill();

      // Orbiting self-reflection verification pulse traveling backwards along the loop
      const theta = -TAU * 2 * (u + lp.phaseShift) * lp.dir;
      const tilt = idx === 0 ? -0.22 : 0.18;
      const ex = Math.cos(theta) * lp.rx;
      const ey = Math.sin(theta) * lp.ry;
      const px = lp.cx + ex * Math.cos(tilt) - ey * Math.sin(tilt);
      const py = lp.cy + ex * Math.sin(tilt) + ey * Math.cos(tilt);

      ctx.beginPath();
      ctx.arc(px, py, 3.0, 0, TAU);
      ctx.fillStyle = "#FFFFFF";
      ctx.shadowColor = lp.color;
      ctx.shadowBlur = 12;
      ctx.fill();
      ctx.restore();
    });

    // Traveling reasoning token pulses rushing forward along golden & cyan chains into AHA_01
    [0, 0.33, 0.66].forEach((offset, idx) => {
      const s = (u * 2 + offset) % 1;
      const x = waveStartX + s * waveSpan;
      const y = tipY + (idx === 1 ? evalGoldenChain(s) : evalRolloutB(s));
      const a = Math.sin(s * Math.PI);
      ctx.beginPath();
      ctx.arc(x, y, 2.8, 0, TAU);
      ctx.fillStyle = idx === 1 ? `rgba(246, 224, 160, ${0.95 * a})` : `rgba(200, 248, 255, ${0.95 * a})`;
      ctx.shadowColor = idx === 1 ? "#E2BC6B" : "#38D6FF";
      ctx.shadowBlur = 10;
      ctx.fill();
    });
    ctx.restore();

    // 4. Leader line connecting fingertip singularity to AHA_01 [WAIT, RETHINK] callout
    const calloutAnchorX = 434;
    const calloutAnchorY = 430;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(tipX, tipY);
    ctx.lineTo(tipX - 58, calloutAnchorY);
    ctx.lineTo(calloutAnchorX, calloutAnchorY);
    ctx.strokeStyle = "rgba(56, 214, 255, 0.65)";
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();

    // 5. FINGERTIP AHA_01 SINGULARITY (Primary Light Source of the Poster)
    const rot = TAU * u;

    ctx.save();
    ctx.translate(tipX, tipY);

    for (let rIdx = 0; rIdx < 3; rIdx++) {
      const p = (u + rIdx / 3) % 1;
      const radius = 10 + p * 96;
      const alpha = Math.pow(1 - p, 1.55) * 0.80;
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, TAU);
      ctx.strokeStyle = rIdx === 1 ? `rgba(226, 188, 107, ${alpha * 0.84})` : `rgba(56, 214, 255, ${alpha})`;
      ctx.lineWidth = rIdx === 1 ? 1.05 : 1.4;
      ctx.stroke();
    }

    ctx.save();
    ctx.rotate(rot);
    ctx.strokeStyle = "rgba(226, 188, 107, 0.80)";
    ctx.lineWidth = 1.15;
    for (let seg = 0; seg < 4; seg++) {
      const a0 = seg * (Math.PI / 2) + 0.24;
      const a1 = a0 + 0.62;
      ctx.beginPath();
      ctx.arc(0, 0, 32, a0, a1);
      ctx.stroke();
    }
    ctx.restore();

    ctx.save();
    ctx.rotate(-rot * 2);
    ctx.strokeStyle = "rgba(56, 214, 255, 0.62)";
    ctx.lineWidth = 0.9;
    ctx.setLineDash([2, 5]);
    ctx.beginPath();
    ctx.arc(0, 0, 46, 0, TAU);
    ctx.stroke();
    ctx.restore();

    const wideHalo = ctx.createRadialGradient(0, 0, 0, 0, 0, 210 + pulse * 36);
    wideHalo.addColorStop(0.0, `rgba(255, 255, 255, ${0.48 + pulse * 0.14})`);
    wideHalo.addColorStop(0.20, `rgba(56, 214, 255, ${0.38 + pulse * 0.10})`);
    wideHalo.addColorStop(0.52, `rgba(43, 127, 255, ${0.15 + pulse * 0.05})`);
    wideHalo.addColorStop(1.0, "rgba(43, 127, 255, 0)");
    ctx.fillStyle = wideHalo;
    ctx.beginPath();
    ctx.arc(0, 0, 250, 0, TAU);
    ctx.fill();

    const outerGlow = ctx.createRadialGradient(0, 0, 0, 0, 0, 78 + pulse * 18);
    outerGlow.addColorStop(0, "rgba(255, 255, 255, 1)");
    outerGlow.addColorStop(0.16, "rgba(182, 248, 255, 0.96)");
    outerGlow.addColorStop(0.42, "rgba(56, 214, 255, 0.48)");
    outerGlow.addColorStop(1, "rgba(43, 127, 255, 0)");
    ctx.fillStyle = outerGlow;
    ctx.beginPath();
    ctx.arc(0, 0, 98, 0, TAU);
    ctx.fill();

    const drawSpike = (angle, len, width, color) => {
      ctx.save();
      ctx.rotate(angle);
      const grad = ctx.createLinearGradient(-len, 0, len, 0);
      grad.addColorStop(0, "rgba(56, 214, 255, 0)");
      grad.addColorStop(0.30, color);
      grad.addColorStop(0.5, "#FFFFFF");
      grad.addColorStop(0.70, color);
      grad.addColorStop(1, "rgba(56, 214, 255, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(-len, 0);
      ctx.quadraticCurveTo(0, -width, len, 0);
      ctx.quadraticCurveTo(0, width, -len, 0);
      ctx.fill();
      ctx.restore();
    };

    const hLen = 114 + pulse * 28;
    const vLen = 74 + pulse * 20;
    const dLen = 42 + pulse * 14;

    drawSpike(0, hLen, 2.8, "rgba(56, 214, 255, 0.96)");
    drawSpike(Math.PI / 2, vLen, 2.3, "rgba(56, 214, 255, 0.90)");
    drawSpike(Math.PI / 4, dLen, 1.55, "rgba(226, 188, 107, 0.95)");
    drawSpike(-Math.PI / 4, dLen, 1.55, "rgba(226, 188, 107, 0.95)");

    ctx.beginPath();
    ctx.arc(0, 0, 5.4 + pulse * 1.4, 0, TAU);
    ctx.fillStyle = "#FFFFFF";
    ctx.shadowColor = "#38D6FF";
    ctx.shadowBlur = 20;
    ctx.fill();

    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // FIG. 01: MLA LOW-RANK KV PROJECTION MANIFOLD (-93.3% KV Compression)
  // High-dimensional outer KV orbits collapsing via rotating projection rays
  // into a dense glowing low-rank latent core
  // --------------------------------------------------------------------------
  function renderFig01(u) {
    const ctx = ctxFig01;
    const W = 366;
    const H = 267;
    const cx = W * 0.5;
    const cy = H * 0.5;
    const outerR = 104;
    const midR = 68;
    const coreR = 26;

    ctx.clearRect(0, 0, W, H);

    const rot = TAU * u;
    const pulse = 0.5 + 0.5 * Math.sin(TAU * 2 * u);

    ctx.save();
    ctx.translate(cx, cy);

    // 1. Polar coordinate grid & high-dimensional outer KV ring (64 attention-head ticks)
    ctx.strokeStyle = "rgba(130, 196, 255, 0.14)";
    ctx.lineWidth = 0.85;
    [coreR, midR, outerR].forEach((r, idx) => {
      ctx.beginPath();
      if (idx === 1) ctx.setLineDash([3, 4]);
      else ctx.setLineDash([]);
      ctx.arc(0, 0, r, 0, TAU);
      ctx.stroke();
    });
    ctx.setLineDash([]);

    // 64 high-dim KV head tick marks along outer rim
    for (let i = 0; i < 64; i++) {
      const a = (i / 64) * TAU;
      const major = i % 8 === 0;
      const r0 = major ? outerR - 8 : outerR - 4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
      ctx.lineTo(Math.cos(a) * outerR, Math.sin(a) * outerR);
      ctx.strokeStyle = major ? "rgba(56, 214, 255, 0.42)" : "rgba(130, 196, 255, 0.16)";
      ctx.lineWidth = major ? 1.1 : 0.7;
      ctx.stroke();
    }

    // 2. Outer high-dimensional KV projection bundles collapsing inward to low-rank core
    const headCount = 16;
    for (let i = 0; i < headCount; i++) {
      const baseAng = (i / headCount) * TAU + rot * 0.5 * 2; // integer frequency 1*TAU*u
      const isGold = i % 4 === 0;
      const ox = Math.cos(baseAng) * outerR;
      const oy = Math.sin(baseAng) * outerR;

      // Curved projection vector collapsing into compact low-rank manifold
      const targetAng = baseAng + 0.65;
      const tx = Math.cos(targetAng) * coreR;
      const ty = Math.sin(targetAng) * coreR;

      const ctrlAng = baseAng + 0.38;
      const ctrlR = midR * (0.94 + 0.08 * Math.sin(rot * 2 + i));
      const cpx = Math.cos(ctrlAng) * ctrlR;
      const cpy = Math.sin(ctrlAng) * ctrlR;

      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.quadraticCurveTo(cpx, cpy, tx, ty);
      ctx.strokeStyle = isGold
        ? "rgba(226, 188, 107, 0.56)"
        : (i % 2 === 0 ? "rgba(56, 214, 255, 0.48)" : "rgba(43, 127, 255, 0.42)");
      ctx.lineWidth = isGold ? 1.25 : 0.95;
      ctx.stroke();

      // Outer high-dim head node
      ctx.beginPath();
      ctx.arc(ox, oy, isGold ? 2.8 : 2.1, 0, TAU);
      ctx.fillStyle = isGold ? "#E2BC6B" : "#38D6FF";
      ctx.fill();

      // Animated compression pulse collapsing from outer KV ring into low-rank core (6.0s exact)
      const p = (u * 2 + i / headCount) % 1;
      const inv = 1 - p;
      const px = inv * inv * ox + 2 * inv * p * cpx + p * p * tx;
      const py = inv * inv * oy + 2 * inv * p * cpy + p * p * ty;
      const pAlpha = Math.sin(p * Math.PI);

      ctx.beginPath();
      ctx.arc(px, py, isGold ? 2.4 : 2.0, 0, TAU);
      ctx.fillStyle = isGold
        ? `rgba(248, 224, 152, ${0.95 * pAlpha})`
        : `rgba(180, 246, 255, ${0.95 * pAlpha})`;
      ctx.shadowColor = isGold ? "#E2BC6B" : "#38D6FF";
      ctx.shadowBlur = 8;
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    // 3. Rotating tilted projection ellipses representing joint low-rank latent subspace
    [0, 1, 2].forEach((eIdx) => {
      ctx.save();
      ctx.rotate(rot * (eIdx === 1 ? -1 : 1) + (eIdx * Math.PI) / 3);
      ctx.beginPath();
      ctx.ellipse(0, 0, coreR + 12, coreR * 0.46, 0, 0, TAU);
      ctx.strokeStyle = eIdx === 2
        ? "rgba(226, 188, 107, 0.78)"
        : "rgba(56, 214, 255, 0.72)";
      ctx.lineWidth = eIdx === 2 ? 1.2 : 1.35;
      ctx.shadowColor = eIdx === 2 ? "rgba(226, 188, 107, 0.7)" : "rgba(56, 214, 255, 0.8)";
      ctx.shadowBlur = 8;
      ctx.stroke();
      ctx.restore();
    });

    // 4. Compact glowing Low-Rank Compressed Core (-93.3% KV cache)
    const coreGlow = ctx.createRadialGradient(0, 0, 0, 0, 0, coreR + 10 + pulse * 5);
    coreGlow.addColorStop(0.0, "#FFFFFF");
    coreGlow.addColorStop(0.28, "rgba(120, 236, 255, 0.92)");
    coreGlow.addColorStop(0.62, "rgba(43, 127, 255, 0.44)");
    coreGlow.addColorStop(1.0, "rgba(43, 127, 255, 0)");
    ctx.fillStyle = coreGlow;
    ctx.beginPath();
    ctx.arc(0, 0, coreR + 16, 0, TAU);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(0, 0, coreR, 0, TAU);
    ctx.strokeStyle = "rgba(238, 245, 255, 0.85)";
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // FIG. 03: R1-ZERO RL · LENGTH vs AIME + 256-EXPERT LOAD BALANCING
  // Upper: Thinking Length (solid cobalt) + AIME Accuracy (dashed cyan) climbing
  //        together through the AHA inflection point
  // Lower: Aux-Loss-Free 256-expert balanced MoE spectrum bars (37B / 671B ACTIVE)
  // --------------------------------------------------------------------------
  function renderFig03(u) {
    const ctx = ctxFig03;
    const W = 406;
    const H = 179;
    const padL = 16;
    const padR = 16;
    const plotW = W - padL - padR;

    const upperTop = 14;
    const upperBottom = 97;
    const lowerTop = 111;
    const lowerBottom = 168;

    ctx.clearRect(0, 0, W, H);

    ctx.save();
    // Divider line
    ctx.beginPath();
    ctx.moveTo(padL, 104);
    ctx.lineTo(W - padR, 104);
    ctx.strokeStyle = "rgba(20, 44, 86, 0.22)";
    ctx.lineWidth = 1;
    ctx.stroke();

    // Upper plot: DeepSeek-R1-Zero RL training emergence curves
    // Thinking Length (solid cobalt): modest rise, sharp AHA surge around s=0.46, climbs high
    const evalLength = (s) => {
      const surge = 1 / (1 + Math.exp(-10.5 * (s - 0.46)));
      const gentle = 0.14 + 0.18 * s + 0.62 * surge;
      const micro = 0.018 * Math.sin(s * 18.0 - TAU * u);
      const v = Math.min(0.96, Math.max(0.08, gentle + micro));
      return upperBottom - v * (upperBottom - upperTop);
    };

    // AIME Accuracy (dashed cyan): steady climb accelerating at AHA inflection toward ~0.86
    const evalAime = (s) => {
      const climb = 0.16 + 0.74 * (1 - Math.exp(-2.8 * Math.pow(s, 0.92)));
      const ahaBoost = 0.06 / (1 + Math.exp(-9.0 * (s - 0.46)));
      const v = Math.min(0.92, Math.max(0.10, climb + ahaBoost));
      return upperBottom - v * (upperBottom - upperTop);
    };

    // AHA inflection marker vertical antique-gold guide at s = 0.46
    const ahaS = 0.46;
    const ahaX = padL + ahaS * plotW;
    const ahaY = evalLength(ahaS);

    ctx.strokeStyle = "rgba(216, 179, 106, 0.85)";
    ctx.lineWidth = 1.1;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(ahaX, upperTop);
    ctx.lineTo(ahaX, upperBottom);
    ctx.stroke();
    ctx.setLineDash([]);

    // AHA inflection pill badge (strictly locked "AHA" label)
    ctx.fillStyle = "rgba(8, 17, 36, 0.88)";
    ctx.fillRect(ahaX - 18, upperTop - 2, 36, 14);
    ctx.strokeStyle = "rgba(226, 188, 107, 0.85)";
    ctx.lineWidth = 0.8;
    ctx.strokeRect(ahaX - 18, upperTop - 2, 36, 14);
    ctx.fillStyle = "#E2BC6B";
    ctx.font = '700 8.5px "Cascadia Mono", Consolas, monospace';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("AHA", ahaX, upperTop + 5.5);

    // Translucent area under Thinking Length curve
    ctx.beginPath();
    ctx.moveTo(padL, upperBottom);
    for (let i = 0; i <= 100; i++) {
      const s = i / 100;
      ctx.lineTo(padL + s * plotW, evalLength(s));
    }
    ctx.lineTo(padL + plotW, upperBottom);
    ctx.closePath();
    const areaGrad = ctx.createLinearGradient(0, upperTop, 0, upperBottom);
    areaGrad.addColorStop(0, "rgba(43, 127, 255, 0.24)");
    areaGrad.addColorStop(1, "rgba(56, 214, 255, 0.03)");
    ctx.fillStyle = areaGrad;
    ctx.fill();

    // Dashed Cyan AIME accuracy curve
    ctx.beginPath();
    for (let i = 0; i <= 100; i++) {
      const s = i / 100;
      const x = padL + s * plotW;
      const y = evalAime(s);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = "#129CE0";
    ctx.lineWidth = 1.6;
    ctx.setLineDash([5, 3]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Solid Cobalt Thinking Length curve
    ctx.beginPath();
    for (let i = 0; i <= 100; i++) {
      const s = i / 100;
      const x = padL + s * plotW;
      const y = evalLength(s);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = "#1D63D8";
    ctx.lineWidth = 2.0;
    ctx.stroke();

    // Gold inflection point ring on length curve
    ctx.beginPath();
    ctx.arc(ahaX, ahaY, 4.2, 0, TAU);
    ctx.fillStyle = "#E2BC6B";
    ctx.strokeStyle = "#081124";
    ctx.lineWidth = 1.1;
    ctx.fill();
    ctx.stroke();

    // Looping glowing tracer gliding smoothly across RL training steps
    const traceS = 0.05 + 0.90 * (0.5 - 0.5 * Math.cos(TAU * u));
    const tx = padL + traceS * plotW;
    const tyLen = evalLength(traceS);
    const tyAime = evalAime(traceS);

    ctx.strokeStyle = "rgba(43, 127, 255, 0.38)";
    ctx.lineWidth = 0.85;
    ctx.setLineDash([2, 2]);
    ctx.beginPath();
    ctx.moveTo(tx, upperTop);
    ctx.lineTo(tx, upperBottom);
    ctx.stroke();
    ctx.setLineDash([]);

    // Tracer dot on AIME curve
    ctx.beginPath();
    ctx.arc(tx, tyAime, 3.0, 0, TAU);
    ctx.fillStyle = "#38D6FF";
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 1.1;
    ctx.fill();
    ctx.stroke();

    // Glowing tracer dot on Thinking Length curve
    ctx.beginPath();
    ctx.arc(tx, tyLen, 6.8, 0, TAU);
    ctx.fillStyle = "rgba(56, 214, 255, 0.30)";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(tx, tyLen, 3.3, 0, TAU);
    ctx.fillStyle = "#2B7FFF";
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 1.2;
    ctx.fill();
    ctx.stroke();

    // Lower plot: Auxiliary-loss-free 256-expert balanced MoE routing load spectrum
    const barCount = 36;
    const barGap = 3.2;
    const barW = (plotW - barGap * (barCount - 1)) / barCount;
    const maxBarH = lowerBottom - lowerTop;

    // Target equilibrium load reference line (balanced auxiliary-loss-free routing)
    const eqY = lowerBottom - maxBarH * 0.68;
    ctx.beginPath();
    ctx.moveTo(padL, eqY);
    ctx.lineTo(W - padR, eqY);
    ctx.strokeStyle = "rgba(216, 179, 106, 0.65)";
    ctx.setLineDash([3, 3]);
    ctx.lineWidth = 0.9;
    ctx.stroke();
    ctx.setLineDash([]);

    for (let i = 0; i < barCount; i++) {
      const norm = i / (barCount - 1);
      // Remarkably uniform balanced expert load around 0.66 with gentle periodic breathing
      const balancedBase = 0.64 + 0.06 * Math.sin(norm * 9.0 + 0.4);
      const breath =
        0.10 * Math.sin(TAU * u - norm * 6.0) +
        0.06 * Math.cos(TAU * 2 * u + norm * 10.0);
      const h = Math.max(10, Math.min(maxBarH - 2, (balancedBase + breath) * maxBarH));
      const bx = padL + i * (barW + barGap);
      const by = lowerBottom - h;

      if (i % 7 === 3) {
        ctx.fillStyle = "#D8B36A";
      } else if (i % 3 === 0) {
        ctx.fillStyle = "#38D6FF";
      } else {
        ctx.fillStyle = "#2B7FFF";
      }
      ctx.fillRect(bx, by, barW, h);

      ctx.fillStyle = "rgba(8, 17, 36, 0.34)";
      ctx.fillRect(bx, by, barW, 1.5);
    }

    ctx.beginPath();
    ctx.moveTo(padL, lowerBottom + 0.5);
    ctx.lineTo(W - padR, lowerBottom + 0.5);
    ctx.strokeStyle = "rgba(16, 32, 62, 0.35)";
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // Master frame render (exact phase t in seconds; 6.0s seamless periodic)
  // --------------------------------------------------------------------------
  const initialSeconds = new URLSearchParams(location.search).get("t");
  let fixedTime = initialSeconds !== null;
  let playing = !fixedTime && !reducedMotionQuery.matches;
  let currentPhase = fixedTime ? loopPhase(parseFloat(initialSeconds) || 0) : 0;
  let startTime = null;
  let frame;
  const listeners = new Set();

  function loopPhase(seconds) {
    return ((seconds % LOOP_DURATION) + LOOP_DURATION) % LOOP_DURATION / LOOP_DURATION;
  }

  function render() {
    const breathY = -HERO.breathAmp * Math.sin(TAU * currentPhase);
    const tipY = BASE_TIP_Y + breathY;

    renderBackCanvas(currentPhase, BASE_TIP_X, tipY);
    renderHeroWithLighting(currentPhase, breathY);
    renderFrontCanvas(currentPhase, BASE_TIP_X, tipY);
    if (state.plates) {
      renderEngravingLenses(currentPhase, breathY);
      renderFig01(currentPhase);
      renderFig03(currentPhase);
    }
  }

  function tick(now) {
    if (startTime === null) startTime = now - currentPhase * LOOP_DURATION * 1000;
    currentPhase = loopPhase(Math.max(0, now - startTime) / 1000);
    render();
    frame = requestAnimationFrame(tick);
    for (const listener of listeners) listener(currentPhase * LOOP_DURATION);
  }

  function setPlaying(next) {
    if (playing === next) return;
    playing = next;
    startTime = null;
    if (playing && heroReady) frame = requestAnimationFrame(tick);
    else cancelAnimationFrame(frame);
  }

  window.__atlasInspector = {
    duration: LOOP_DURATION,
    aspect: '16 / 9',
    hasMesh: false,
    assetNote: '仅 1 张透明人物立绘，其余单侧受光、透视版画窗、RL 回溯流与图表均由代码绘制。',
    layers,
    setState(patch) {
      Object.assign(state, patch);
      for (const element of elements) {
        element.style.visibility = state[element.dataset.layer] ? '' : 'hidden';
      }
      document.documentElement.classList.toggle('paper-off', !state.paper);
      stageEl.classList.toggle('checker', state.checker && !state.paper);
      render();
    },
    getState() { return { ...state }; },
    setPlaying,
    isPlaying() { return playing; },
    setTime(seconds) {
      currentPhase = Math.min(LOOP_DURATION, Math.max(0, seconds)) / LOOP_DURATION;
      startTime = null;
      render();
    },
    getTime() { return currentPhase * LOOP_DURATION; },
    onTick(fn) { listeners.add(fn); }
  };

  window.__setPosterTime = (seconds) => {
    fixedTime = true;
    setPlaying(false);
    const t = Number(seconds) || 0;
    currentPhase = loopPhase(t);
    render();
    return {
      t,
      heroReady,
      tipX: BASE_TIP_X,
      tipY: BASE_TIP_Y - HERO.breathAmp * Math.sin(TAU * currentPhase)
    };
  };

  window.addEventListener("resize", updateStageScale);
  reducedMotionQuery.addEventListener("change", () => {
    if (!fixedTime) setPlaying(!reducedMotionQuery.matches);
  });

  updateStageScale();
  buildDeckleEdgeSlab();
  buildHaloTicks();
  initCanvases();

  AtlasMaterialLoading.run(AtlasMaterialLoading.image('./assets/deepseek-hero.png'), image => {
    heroImg = image;
    buildHeroDerivedMaps();
    heroReady = true;
    render();
    if (playing) frame = requestAnimationFrame(tick);
  });
  render();
})();
