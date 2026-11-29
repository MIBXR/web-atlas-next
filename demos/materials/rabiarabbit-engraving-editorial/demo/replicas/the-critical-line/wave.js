const waveOrigin = { x: 773.87, y: 368.85 };
const waveStart = 140.5;
const waveScale = (waveOrigin.x - waveStart) / (56.446248 - 9);
const waveZeros = [14.134725, 21.02204, 25.01086, 30.424876, 32.935062, 37.586178,
    40.918719, 43.327073, 48.005151, 49.773832, 52.970321, 56.446248];

// Hardy Z(t) on the critical line, with the Euler–Maclaurin tail of ζ(½ + it).
function hardyZ(t) {
    const n = 48;
    const theta = t / 2 * (Math.log(t / (2 * Math.PI)) - 1) - Math.PI / 8
        + 1 / (48 * t) + 7 / (5760 * t ** 3);
    const angle = theta - t * Math.log(n);
    const denominator = t * t + .25;
    const real = .5 - n / (2 * denominator) + 1 / (24 * n);
    const imaginary = t / (12 * n) - n * t / denominator;
    let value = (real * Math.cos(angle) - imaginary * Math.sin(angle)) / Math.sqrt(n);
    for (let k = 1; k < n; k++) value += Math.cos(theta - t * Math.log(k)) / Math.sqrt(k);
    return value;
}

const waveSamples = Array.from({ length: 635 }, (_, index) => {
    const t = 9 + index / 634 * (56.446248 - 9);
    return { x: waveStart + (t - 9) * waveScale, height: -42.53 * hardyZ(t), t };
});

const waveDust = Array.from({ length: 820 }, (_, i) => {
    const noise = Math.sin(i * 351.13 + 81.41) * 9513.247;
    const grain = noise - Math.floor(noise);
    const angle = i * 2.399963;
    const distance = 17 + 121 * grain ** .8;
    return {
        dx: Math.cos(angle) * distance, dy: Math.sin(angle) * distance * 1.07 + 9,
        size: .46 + (i % 17) / 20, opacity: (.12 + .22 * (1 - grain)) * (1.13 - grain)
    };
});

function waveLine(ctx, x1, y1, x2, y2) {
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
}

function waveSpot(ctx, x, y, radius, stops) {
    const glow = ctx.createRadialGradient(x, y, 0, x, y, radius);
    for (const [position, color] of stops) glow.addColorStop(position, color);
    ctx.fillStyle = glow;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

function drawWave(ctx, phase) {
    ctx.save();
    const { x: tip, y: axis } = waveOrigin;
    const turn = 2 * Math.PI;
    const breath = .5 + .5 * Math.sin(phase);
    waveSpot(ctx, tip, axis, 165, [[0, '#f7956670'], [.22, '#e971492e'],
        [.59, '#d8603610'], [1, '#c85b3700']]);

    ctx.beginPath();
    waveLine(ctx, tip, axis, 2724, 48);
    waveLine(ctx, tip, axis, 2394, 810);
    ctx.lineWidth = .7;
    ctx.strokeStyle = '#c5a86966';
    ctx.stroke();

    const spine = ctx.createLinearGradient(0, 197, 0, 778);
    for (const [y, color] of [[0, '#bf584600'], [.14, '#ce754ea6'], [.25, '#ffe2a8'],
        [.3, '#fff9e7'], [.58, '#ddbd8d'], [1, '#b89b69a6']]) spine.addColorStop(y, color);
    ctx.fillStyle = spine;
    ctx.fillRect(tip - .85, 197, 1.7, 581);

    const labelIndices = [1, 3, 5, 7, 9];
    const zeroLabels = ['21.02', '30.42', '37.59', '43.33', '49.77'];
    ctx.textAlign = 'center';
    ctx.font = 'bold 7.6px "Courier New", monospace';
    ctx.fillStyle = '#ded0c6cf';
    ctx.beginPath();
    for (const [index, zero] of labelIndices.entries()) {
        const x = waveStart + (waveZeros[zero] - 9) * waveScale;
        waveLine(ctx, x, axis + 7, x, 500);
        ctx.fillText(zeroLabels[index], x, 509);
    }
    ctx.strokeStyle = '#e3c5a538';
    ctx.lineWidth = .65;
    ctx.setLineDash([1, 3]);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.save();
    ctx.beginPath();
    ctx.rect(waveStart - 8, 0, tip - waveStart + 16, 561);
    ctx.clip();
    const outline = new Path2D();
    const echo = new Path2D();
    const hatching = new Path2D();
    for (const [index, point] of waveSamples.entries()) {
        const { x, t, height } = point;
        const primary = phase - .17004 * t;
        const y = axis + height * (1 + .24 * Math.cos(primary + 1.881)
            + .08 * Math.cos(2 * phase + .09045 * t - 1.699));
        const inner = axis + height * .55 * (1 + .22 * Math.cos(primary + 3.09));
        if (index === 0) {
            outline.moveTo(x, y);
            echo.moveTo(x, inner);
        } else {
            outline.lineTo(x, y);
            echo.lineTo(x, inner);
        }
        if (index % 8 === 4) {
            hatching.moveTo(x, axis);
            hatching.lineTo(x, y);
        }
    }
    const wash = new Path2D(outline);
    wash.lineTo(tip, axis);
    wash.lineTo(waveStart, axis);
    wash.closePath();
    ctx.fillStyle = '#f4b67413';
    ctx.fill(wash);
    ctx.lineWidth = .78;
    ctx.strokeStyle = '#c6a67788';
    ctx.stroke(hatching);
    ctx.lineWidth = 1;
    ctx.strokeStyle = '#d4836680';
    ctx.stroke(echo);

    const ink = ctx.createLinearGradient(waveStart, 0, tip, 0);
    for (const [x, color] of [[0, '#fff8e9'], [.055, '#ffe3a8'], [.18, '#f0c784'],
        [.30, '#f9d7a2'], [.39, '#fff6d4'], [.61, '#fff7dd'], [.7, '#fff8f5'], [1, '#fffdfa']]) {
        ink.addColorStop(x, color);
    }
    ctx.strokeStyle = ink;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const [width, alpha] of [[11, .035], [7.4, .1], [5, .24], [3.8, 1]]) {
        ctx.globalAlpha = alpha;
        ctx.lineWidth = width;
        ctx.stroke(outline);
    }
    ctx.restore();

    for (const [index, zero] of waveZeros.slice(0, -1).entries()) {
        const x = waveStart + (zero - 9) * waveScale;
        const pulse = .5 + .5 * Math.cos(phase - index * 1.17);
        waveSpot(ctx, x, axis, 10, [[0, '#fffeec'], [.24, '#fff7d4'],
            [.49, '#ffe3a999'], [1, '#e3a44700']]);
        ctx.fillStyle = '#fff9dd';
        ctx.beginPath();
        ctx.moveTo(x, axis - 4.8 - pulse * 3);
        ctx.lineTo(x + 3.8 + pulse, axis);
        ctx.lineTo(x, axis + 4.8 + pulse * 3);
        ctx.lineTo(x - 3.8 - pulse, axis);
        ctx.fill();
    }

    ctx.beginPath();
    ctx.arc(tip, axis, 89, Math.PI * .55, Math.PI * 1.48);
    ctx.strokeStyle = '#e9d4c58c';
    ctx.lineWidth = .9;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(tip, axis, 51, 0, turn);
    ctx.setLineDash([6.5, 6.5]);
    ctx.lineDashOffset = -phase / turn * 13;
    ctx.strokeStyle = '#d87d5db0';
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.arc(tip, axis, 25.4, 0, turn);
    ctx.strokeStyle = '#fff2d6';
    ctx.stroke();

    ctx.fillStyle = '#ffddb8';
    for (const [i, mote] of waveDust.entries()) {
        const drift = Math.sin(phase + i);
        ctx.globalAlpha = mote.opacity * (.83 + .17 * drift);
        ctx.fillRect(tip + mote.dx + drift * .7, axis + mote.dy, mote.size, mote.size);
    }
    ctx.globalAlpha = 1;
    waveSpot(ctx, tip, axis, 22 + 2 * breath, [[0, '#fffdeb'], [.28, '#fffcecf3'],
        [.58, '#ffddab68'], [1, '#f8a86e00']]);
    ctx.fillStyle = '#fffbee';
    for (const [angle, radius] of [[-.46, 40], [.57, 37], [.96, 27], [1.57, 47], [2.18, 26], [2.39, 24]]) {
        const dx = Math.cos(angle), dy = Math.sin(angle), length = radius * (.93 + .09 * breath);
        ctx.beginPath();
        ctx.moveTo(tip + dx * length, axis + dy * length);
        ctx.lineTo(tip - dy * 2, axis + dx * 2);
        ctx.lineTo(tip - dx * length, axis - dy * length);
        ctx.lineTo(tip + dy * 2, axis - dx * 2);
        ctx.fill();
    }

    ctx.beginPath();
    ctx.moveTo(tip, axis);
    ctx.lineTo(845.5, 265.2);
    ctx.lineTo(995.2, 265.2);
    ctx.lineWidth = .65;
    ctx.strokeStyle = '#dac8a9bb';
    ctx.stroke();
    ctx.fillStyle = '#f5e4c2';
    ctx.beginPath();
    ctx.arc(845.5, 265.2, 1.8, 0, turn);
    ctx.fill();
    ctx.font = 'bold 8.7px "Courier New", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('s = ½ + i·56.4462', 853, 258.7);

    const travel = (phase / turn + .488) % 1;
    ctx.globalAlpha = Math.min(1, 9 * travel, 9 * (1 - travel));
    waveSpot(ctx, tip, 252 + travel * 515, 6, [[0, '#fffefa'], [.23, '#ffefd8'],
        [.48, '#fadba287'], [1, '#ffd68c00']]);
    ctx.restore();
}

function drawCriticalAxis(ctx, phase) {
    ctx.save();
    const y = waveOrigin.y;
    ctx.beginPath();
    ctx.rect(0, y - 9, 1678, 18);
    ctx.rect(1885, y - 9, 931, 18);
    ctx.clip();
    const gold = ctx.createLinearGradient(0, 0, 2816, 0);
    for (const [at, color] of [[0, '#d4a28c99'], [.06, '#e5bc9fa3'], [.16, '#e9be96d9'],
        [.26, '#fff1cf'], [.31, '#fffaf6'], [.59, '#fff6df'], [.68, '#ffead4'],
        [.8, '#d7c190'], [1, '#d9b870a8']]) gold.addColorStop(at, color);
    ctx.fillStyle = gold;
    ctx.globalAlpha = .23;
    ctx.fillRect(0, y - 3.5, 774, 7);
    ctx.globalAlpha = 1;
    ctx.fillRect(0, y - .67, 2816, 1.34);
    ctx.strokeStyle = '#f1e3d2bf';
    ctx.lineWidth = .8;
    ctx.beginPath();
    for (let i = 0; i < 73; i++) {
        const x = waveOrigin.x + (i + 1) * 26.7;
        const h = i % 4 === 2 ? 5.2 : 2.5;
        waveLine(ctx, x, y - h, x, y + h);
    }
    ctx.stroke();
    const run = phase / (2 * Math.PI) * 792;
    for (let i = -1; i < 4; i++) {
        const x = 112 + run + i * 792;
        const light = ctx.createLinearGradient(x - 53, 0, x + 53, 0);
        light.addColorStop(0, '#ffdfaa00');
        light.addColorStop(.09, '#fff7dd');
        light.addColorStop(.9, '#fffcec');
        light.addColorStop(1, '#fff2d900');
        ctx.fillStyle = light;
        ctx.globalAlpha = .29;
        ctx.fillRect(x - 53, y - 2.9, 106, 5.8);
        ctx.globalAlpha = 1;
        ctx.fillRect(x - 53, y - 1.18, 106, 2.36);
    }
    ctx.restore();
}
