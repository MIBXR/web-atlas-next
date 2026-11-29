const tau = Math.PI * 2;
const mono = 'Consolas, monospace';
const sans = 'Bahnschrift, "Arial Narrow", Arial, sans-serif';
const palettes = [
  { ink: '#111c33', accent: '#2748db', rule: '#687ea9', bar: '#2a50e7', reverse: '#f2f8ff' },
  { ink: '#becbec', accent: '#6387f3', rule: '#4f6298', bar: '#2140da', reverse: '#0b142c' },
];

function label(c, text, x, baseline, width, size, color, weight = 400, family = mono) {
  c.save();
  c.font = `${weight} ${size}px ${family}`;
  c.fillStyle = color;
  if (size < 13) c.globalAlpha *= .84;
  c.translate(x, baseline);
  c.scale(width / c.measureText(text).width, 1);
  c.fillText(text, 0, 0);
  c.restore();
}

function cross(c, x, y, size, color) {
  c.save();
  c.translate(x, y);
  c.scale(size, size);
  c.fillStyle = color;
  c.fill(new Path2D('M0 -1L.13 -.13 1 0 .13 .13 0 1 -.13 .13 -1 0 -.13 -.13Z'));
  c.restore();
}

const inscription = new Path2D(`
  M599.7 60 610.2 39.8 M620.3 39.8V60 M624.8 39.8V59.6 M625 47.5l20.2 22.4
  M634.1 40h15.6V59.7L660.1 40 M669.8 60v20.1
  M710 39.9v20.2 M734.8 40.2h10.1v10.4 M699.8 80.3h25.1L735 60
  M745 60v20.1h14.5 M800.3 40.1h10.8 M800.3 60.2h10.3L821.4 40
  M825.8 69.6v10.5h10.1 M845.8 50.2v20.4`);
const inscriptionCuts = new Path2D(`
  M615.7 43.1 606.7 64.1 M630.4 48.3v7 M648.6 73.7l-4.7-5 M666.9 43.2l-10.7 21.9
  M674.6 63v21 M715.2 43.3v21 M750.1 44.7V55 M731.4 82.4l7.7-16.7
  M749.7 63.8v12 M826.6 44.1l-10.5 21.8 M850.9 54.9v20.7 M829.7 84.4h10.6`);

const signature = new Path2D(`
  M1053.7 1016.1C1069 1007.1 1082.6 1003 1093.8 1005
  C1102 1006.8 1104.4 1013.7 1100.7 1021.8C1099.2 1025.3 1097.2 1023.1 1097.9 1018.6
  C1099.4 1005.4 1111 984.2 1117.7 975.4
  C1108.5 981 1090.2 1001.8 1073.1 1015.8C1059.7 1026.9 1049.5 1032.2 1040.6 1031.7
  C1033 1031.5 1034.5 1026 1039.7 1021.1C1051.3 1010 1069.7 1006.8 1090.5 1003.4
  C1124.2 997.8 1152.8 992.8 1176.5 991.5
  M1104.2 1018.4Q1112.9 1004.3 1110.7 1011.4L1108.9 1016.1
  C1113.8 1013.2 1116.1 1009.1 1117.2 1009.6C1117.9 1015.3 1117.9 1015.5 1125 1010.5
  M1143.6 986.2C1137.2 990.3 1115.5 1015.9 1120.8 1018.9Q1123.6 1020.4 1133.8 1012
  M1138.4 1009.2Q1128.2 1022.7 1137.2 1016.4L1146.4 1010.3
  M1138.4 1007.5l3.2-2.8
  M1141.8 1018.7Q1155.1 1003.3 1150.7 1012.7L1147.6 1018.4Q1161.6 1003 1157.4 1012.3
  L1155.3 1016.1Q1161.6 1011 1165.4 1010.1C1166.4 1010.4 1161.7 1018.4 1166.4 1017
  Q1170.7 1015.7 1173.6 1011.2C1171.4 1010.3 1165 1019 1169.8 1018.2
  C1173.3 1017.8 1176.5 1012.6 1174.6 1010.4Q1177.5 1013.6 1182.5 1009.9
  M1178.7 1018.8Q1191.6 1003.9 1187.7 1012.4L1184.5 1018
  Q1198.1 1004.2 1194.1 1012.4L1191.5 1017Q1203.7 1006 1201 1012.1
  Q1196.7 1021.8 1212.4 1010.1
  M1214.4 1009.3C1199.3 1026.4 1222.7 1026.9 1243.5 1020.4
  M1214.2 1006l3.6-3.8
  M1071.6 1041.2C1083.9 1030.1 1183.6 1017.7 1234.9 1015.1
  M1228.7 1008.4l-.5 12.5 M1221.9 1015.4l14.3-.6`);

function headings(c, p) {
  label(c, 'OBSERVATION LOG · NO.05', 40, 54.1, 276, 23.2, p.ink, 500, sans);
  label(c, "RA 05h07m11s   DEC +07°05'   DIST ∞", 40, 75.7, 246.8, 12.3, p.ink);
  c.fillStyle = p.rule;
  c.fillRect(40, 91.8, 290.4, .8);
  c.fillRect(600, 102.1, 250.5, .8);
  c.fillStyle = p.accent;
  c.fillRect(40, 98.1, 70.5, 4);
  label(c, 'TIMELESS NASCENCE', 40, 124, 152.5, 15.3, p.accent, 600);
  c.strokeStyle = p.ink;
  c.lineWidth = 2;
  c.stroke(new Path2D('M114.6 145.3l5.4 4.3 5.6-4.3 M120 149.6v9.6'));
  c.save();
  c.lineWidth = 5.7;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.stroke(inscription);
  c.strokeStyle = p.rule;
  c.globalAlpha = .55;
  c.lineWidth = .6;
  c.stroke(inscriptionCuts);
  c.restore();
  label(c, 'TIMELESS NASCENCE ∞ SUBJECT UNDER OBSERVATION', 600, 120.2, 330, 12.5, p.ink);
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.lineWidth = 1.36;
  c.stroke(signature);
  label(c, '05 / 07', 1275.4, 1055.2, 50.3, 12.1, p.ink);
}

function moon(c, index, p) {
  const x = 1813.3, y = 140.1 + index * 31.04, r = 9.7;
  c.save();
  c.translate(x, y);
  if (index > 4) c.scale(-1, 1);
  c.beginPath();
  c.arc(0, 0, r, 0, tau);
  c.strokeStyle = p.ink;
  c.lineWidth = 1.35;
  c.stroke();
  const step = Math.min(index, 8 - index);
  if (step > 0) {
    c.beginPath();
    c.arc(0, 0, r, Math.PI / 2, Math.PI * 1.5);
    const terminator = [-1, -.89, 0, .71, 1][step];
    c.bezierCurveTo(1.333 * terminator * r, -r, 1.333 * terminator * r, r, 0, r);
    c.fillStyle = p.ink;
    c.fill();
  }
  c.restore();
}

function telemetryPlate(night) {
  const plate = document.createElement('canvas');
  plate.width = 1920;
  plate.height = 1080;
  const c = plate.getContext('2d');
  const p = palettes[Number(night)];
  headings(c, p);
  const edge = c.createLinearGradient(0, 0, 0, 1080);
  edge.addColorStop(0, p.rule);
  edge.addColorStop(.3, p.accent);
  edge.addColorStop(.8, p.ink);
  c.strokeStyle = edge;
  c.lineWidth = .55;
  c.beginPath();
  c.moveTo(1735.5, 0);
  c.lineTo(1735.5, 1080);
  for (let y = 0; y < 1080; y += 24) {
    c.moveTo(1735.5, y + .4);
    c.lineTo(1731.2, y + .4);
  }
  c.stroke();
  label(c, 'N°', 1747, 36.2, 16.3, 13.5, p.ink, 500, sans);
  label(c, '05', 1769.4, 60, 62.3, 58.8, p.ink, 700, sans);
  cross(c, 1890, 36.1, 10.9, p.accent);
  label(c, 'SUBJECT · NASCENCE', 1747.1, 94.9, 107.2, 10, p.ink);
  [108.4, 424.4, 612.4, 860.3, 1000.4].forEach((y, i) => {
    c.fillStyle = p.rule;
    c.fillRect(1747, y - .4, 151.2, .8);
    for (let j = 0; j < 6; j++) c.fillRect(1747 + j * 10.1, y, .85, j === 0 ? 6 : 3.1);
    c.fillStyle = p.accent;
    c.fillRect(1879.7, y - 2.4, 18.6, 4.1);
    if (i < 4) label(c, ['SEC.01','SEC.02','SEC.03','SEC.04'][i], 1862.1, y + 13.5, 36.2, 10.1, p.ink);
  });
  c.fillStyle = p.bar;
  c.fillRect(1747.1, 128, 30.3, 272.5);
  c.save();
  c.translate(1754.8, 140.8);
  c.rotate(Math.PI / 2);
  label(c, 'TIMELESS NASCENCE', 0, 0, 194.8, 19.9, p.reverse, 600, sans);
  c.restore();
  cross(c, 1762.3, 382.5, 9.7, p.reverse);
  for (let j = 0; j < 9; j++) moon(c, j, p);
  c.fillStyle = p.accent;
  c.fillRect(1829.1, 263.5, 14.7, 1.3);
  label(c, '∞', 1846.9, 267.8, 8.1, 10.3, p.accent);
  label(c, 'CYCLE 09/09', 1831.7, 415.5, 66.3, 10.6, p.ink);

  c.strokeStyle = p.ink;
  c.lineWidth = 1.35;
  c.beginPath();
  c.arc(1822.6, 520.1, 53.5, 0, tau);
  c.stroke();
  c.lineWidth = .75;
  c.beginPath();
  for (let i = 0; i < 40; i++) {
    const a = tau * i / 40, r = i % 10 === 0 ? 45.3 : i % 5 === 0 ? 48 : 50.2;
    c.moveTo(1822.6 + r * Math.cos(a), 520.1 + r * Math.sin(a));
    c.lineTo(1822.6 + 53 * Math.cos(a), 520.1 + 53 * Math.sin(a));
  }
  c.stroke();
  c.strokeStyle = p.rule;
  c.lineWidth = .65;
  c.beginPath();
  c.arc(1822.6, 520.1, 45.1, 0, tau);
  c.stroke();
  label(c, 'Δt = ∞', 1794.4, 596.8, 56.6, 12.5, p.ink);
  label(c, 'PULSE', 1857.7, 645.7, 40.5, 14.8, p.ink, 600);
  label(c, '07.05Hz', 1855.6, 663, 42.6, 10.1, p.ink);
  c.fillStyle = p.accent;
  c.beginPath();
  c.arc(1846.3, 818.4, 6.4, 0, tau);
  c.fill();
  label(c, 'ALIVE', 1862.9, 819.8, 35.2, 14, p.accent, 600);
  label(c, 'GROWTH', 1846, 893.7, 52, 14.8, p.ink, 600);
  label(c, '07 / 12', 1855.6, 911.9, 42.6, 10.5, p.ink);
  for (let i = 0; i < 12; i++) {
    const y = 880.2 + i * 9.0, width = [18, 26.4, 34][i % 3];
    if (i >= 7 || night) {
      c.fillStyle = p.ink;
      c.fillRect(1747, y, width, 5.2);
    } else {
      c.strokeStyle = p.accent;
      c.lineWidth = .65;
      c.strokeRect(1747.3, y + .3, width, 4.9);
    }
  }
  cross(c, 1888.4, 966.1, 12.9, p.accent);
  label(c, 'RA 05h07m', 1747.1, 1019.8, 60.6, 10.5, p.ink);
  label(c, "DEC +07°05'", 1747.1, 1035.8, 65.3, 10.5, p.ink);
  c.fillStyle = p.ink;
  for (const [x, w] of [[1750.6,1.3],[1754.9,1],[1762.3,2],[1770.7,1],[1774.9,1.6],[1782.9,1.35],[1790.5,1.45],[1794.1,2.2],[1802.5,1.3],[1810,2.1],[1814.4,1.35],[1822.7,1.25],[1830.7,1.35],[1834.7,1.6],[1842.2,2.15]]) {
    c.fillRect(x, 1045.8, w, 17);
  }
  return plate;
}

const plates = [];
export function drawTelemetry(ctx, night, phase) {
  const index = Number(night), p = palettes[index];
  plates[index] ??= telemetryPlate(night);
  ctx.drawImage(plates[index], 0, 0, 934, 163, 0, 0, 934, 163);
  ctx.drawImage(plates[index], 1030, 972, 301, 90, 1030, 972, 301, 90);
  ctx.drawImage(plates[index], 1729, 0, 191, 1080, 1729, 0, 191, 1080);
  const heading = tau * phase - Math.PI / 2;
  ctx.save();
  ctx.strokeStyle = p.accent;
  for (let i = 0; i < 9; i++) {
    const distance = Math.abs(((phase * 9 - i + 13.5) % 9) - 4.5);
    if (distance >= 1) continue;
    ctx.globalAlpha = .6 * (1 - distance);
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(1813.3, 140.1 + 31.04 * i, 14.3, 0, tau);
    ctx.stroke();
  }
  ctx.globalAlpha = Math.min(1, (1 - phase) * 55);
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.arc(1822.6, 520.1, 44.1, -Math.PI / 2, heading);
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = p.ink;
  ctx.lineWidth = 1.35;
  ctx.beginPath();
  ctx.moveTo(1822.6, 520.1);
  ctx.lineTo(1822.6 + 41.5 * Math.cos(heading), 520.1 + 41.5 * Math.sin(heading));
  ctx.stroke();
  ctx.fillStyle = p.accent;
  ctx.beginPath();
  ctx.arc(1822.6, 520.1, 3.3, 0, tau);
  ctx.fill();

  ctx.beginPath();
  ctx.rect(1760, 631.8, 50, 209);
  ctx.clip();
  ctx.lineJoin = 'round';
  ctx.strokeStyle = p.accent;
  ctx.lineWidth = 1;
  const offset = (phase * 208 + 12.8) % 52;
  ctx.beginPath();
  ctx.moveTo(1781.3, 576);
  for (let y = 579.8 + offset; y < 892; y += 52) {
    ctx.lineTo(1781.3, y);
    ctx.lineTo(1807.5, y + 2);
    ctx.lineTo(1807.5, y + 4);
    ctx.lineTo(1762.9, y + 5.1);
    ctx.lineTo(1762.9, y + 7.4);
    ctx.lineTo(1788.7, y + 9.1);
    ctx.lineTo(1781.3, y + 11);
  }
  ctx.stroke();
  ctx.restore();
}
