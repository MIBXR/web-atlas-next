import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../demo/', import.meta.url));
const id = 'birch-and-swinnerton-dyer';
const width = 2816;
const index = (x, y) => (x + width * y) * 3;

function frame(time) {
  return execFileSync(
    'ffmpeg',
    [
      '-loglevel',
      'error',
      '-ss',
      time,
      '-i',
      root + 'media/' + id + '.mp4',
      '-frames:v',
      '1',
      '-pix_fmt',
      'rgb24',
      '-f',
      'rawvideo',
      '-',
    ],
    { maxBuffer: 10_000_000 },
  );
}

const first = frame('0');
const blink = frame('2.02');
function sample(x, y, source = first) {
  const i = index(x, y);
  return [source[i], source[i + 1], source[i + 2]];
}

function extract(name, x0, y0, w, h, pixel) {
  const rgba = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const color = pixel(x + x0, y + y0);
      if (!color) continue;
      const i = (y * w + x) * 4;
      rgba.set(color, i);
      if (color.length === 3) rgba[i + 3] = 255;
    }
  }
  execFileSync(
    'ffmpeg',
    [
      '-y',
      '-loglevel',
      'error',
      '-f',
      'rawvideo',
      '-s',
      w + 'x' + h,
      '-pix_fmt',
      'rgba',
      '-i',
      '-',
      '-frames:v',
      '1',
      '-update',
      '1',
      root + 'replicas/' + id + '/assets/' + name + '.png',
    ],
    { input: rgba },
  );
}

// 图窗只保留排线纹理。彩色构造线、题签和边框由舞台绘制。
extract('silverpoint', 1689, 329, 262, 226, (x, y) => {
  const [r, g, b] = sample(x, y);
  const v = y < 374 || b - r > 42 || g - r > 24 ? 244 : g;
  return [Math.max(0, v - 3), v, Math.min(255, v + 6)];
});
extract('woodcut', 1729, 575, 356, 260, (x, y) => {
  if (x > 1938 && y < 596) y += 114;
  const [r, g, b] = sample(x, y);
  return g - r > 47 ? [r, r + 18, Math.min(b, r + 49)] : [r, g, b];
});

// 在原画坐标内沿轮廓扫描，透明区域包括角内、两臂间、发丝和翼尖的负形。
const outline = [
  [1390, 25],
  [1412, 42],
  [1426, 66],
  [1426, 92],
  [1414, 123],
  [1387, 155],
  [1388, 168],
  [1421, 150],
  [1437, 147],
  [1434, 121],
  [1444, 105],
  [1463, 96],
  [1482, 97],
  [1504, 106],
  [1510, 122],
  [1510, 133],
  [1505, 115],
  [1493, 106],
  [1474, 103],
  [1455, 111],
  [1448, 131],
  [1449, 146],
  [1486, 140],
  [1516, 149],
  [1545, 173],
  [1570, 209],
  [1584, 202],
  [1562, 143],
  [1562, 112],
  [1572, 83],
  [1602, 55],
  [1638, 42],
  [1607, 71],
  [1595, 100],
  [1600, 136],
  [1619, 156],
  [1650, 172],
  [1647, 198],
  [1655, 227],
  [1634, 254],
  [1594, 277],
  [1617, 330],
  [1672, 394],
  [1720, 414],
  [1751, 419],
  [1801, 392],
  [1821, 403],
  [1788, 399],
  [1838, 422],
  [1864, 415],
  [1918, 421],
  [1945, 391],
  [1979, 415],
  [2010, 418],
  [2065, 404],
  [2130, 462],
  [2114, 518],
  [2077, 530],
  [2122, 579],
  [2150, 593],
  [2150, 851],
  [2105, 856],
  [2154, 902],
  [2154, 1024],
  [1274, 1024],
  [1275, 1000],
  [1258, 988],
  [1255, 963],
  [1220, 921],
  [1218, 860],
  [1192, 840],
  [1209, 774],
  [1193, 757],
  [1202, 705],
  [1180, 745],
  [1172, 745],
  [1184, 706],
  [1150, 737],
  [1146, 742],
  [1129, 785],
  [1126, 745],
  [1118, 723],
  [1099, 718],
  [1070, 724],
  [984, 778],
  [908, 865],
  [883, 893],
  [909, 848],
  [969, 770],
  [1047, 684],
  [1047, 660],
  [1076, 653],
  [1103, 623],
  [1147, 576],
  [1191, 547],
  [1178, 506],
  [1176, 561],
  [1162, 561],
  [1173, 501],
  [1163, 501],
  [1150, 469],
  [1138, 465],
  [1110, 436],
  [1091, 440],
  [1061, 456],
  [1054, 453],
  [1078, 428],
  [1100, 421],
  [1080, 416],
  [1044, 421],
  [1037, 415],
  [1077, 405],
  [1107, 411],
  [1092, 397],
  [1060, 390],
  [1054, 381],
  [1061, 379],
  [1100, 386],
  [1127, 402],
  [1151, 427],
  [1186, 449],
  [1204, 493],
  [1223, 525],
  [1251, 495],
  [1284, 486],
  [1250, 536],
  [1274, 526],
  [1317, 419],
  [1285, 416],
  [1308, 399],
  [1319, 365],
  [1286, 345],
  [1308, 319],
  [1313, 276],
  [1334, 231],
  [1322, 213],
  [1321, 183],
  [1333, 144],
  [1367, 131],
  [1393, 111],
  [1406, 75],
  [1401, 48],
];
function intersections(y) {
  const cuts = [];
  let [a, b] = outline.at(-1);
  for (const [x, h] of outline) {
    if (h > y !== b > y) cuts.push(a + ((x - a) * (y - b)) / (h - b));
    a = x;
    b = h;
  }
  return cuts.sort((a, b) => a - b);
}
const rows = Array.from({ length: 1024 }, (_, y) => intersections(y));
const alpha = (v) => Math.max(0, Math.min(255, v));

// 两块被遮住的发丝与衣料用同位置的版画明度估色。
function underGlass(x, y) {
  const silver = y < 559;
  const x0 = silver ? 1686 : 1726,
    x1 = silver ? 1958 : 2087,
    y0 = silver ? 388 : 572,
    y1 = silver ? 558 : 837;
  const u = Math.min(x - x0, x1 - x),
    v = Math.min(y - y0, y1 - y);
  const edge = Math.min(u, v);
  const sx = Math.max(x0 + 6, Math.min(x1 - 6, x)),
    sy = Math.max(y0 + 6, Math.min(y1 - 6, y));
  const [r, g, b] = sample(sx, !silver && sy < 599 && sx >= 1936 ? sy + 32 : sy);
  const level = silver && (b - r > 38 || g - r > 26) ? 0.94 : g / 255;
  const strand = y - 0.24 * (x - x0) - 18 * Math.sin((x - x0) / 70);
  const texture = 6 * Math.sin(strand * 0.2) + 3 * Math.sin(strand * 0.8);
  const shade = silver ? (1 - level) * 70 + Math.max(0, y - 474) * 0.57 : 71 - level * 52 + Math.sin(strand * 0.062) * 13;
  const fill = [211, 192, 205].map((channel, i) => channel + texture - shade * (i === 2 ? 0.74 : 1));
  if (edge > 44) return fill;
  const bx = u < v ? (x - x0 < x1 - x ? x0 - 4 : x1 + 4) : x;
  const by = u < v ? y : y - y0 < y1 - y ? y0 - 4 : y1 + 4;
  const border = sample(bx, by);
  if (border[1] < 60 || border[1] > 219) return fill;
  const weight = (1 - edge / 44) ** 3;
  return fill.map((channel, i) => channel * (1 - weight) + border[i] * weight);
}
extract('character', 864, 0, 1296, 1024, (x, y) => {
  // 左上空白处存闭眼时的眼睑局部。
  if (x < 1056 && y < 80) return sample(1334 + x - 864, 292 + y, blink);
  if (rows[y].filter((cut) => cut <= x).length % 2 === 0) return;
  if ((x >= 1686 && x <= 1958 && y >= 388 && y <= 558) || (x >= 1726 && x <= 2087 && y >= 572 && y <= 837))
    return underGlass(x, y);
  if (x >= 1510 && x < 1551 && y > 853 && x < 1530 + (y - 853) * 0.16 && x > 1510 + (y - 853) * 0.06) return;
  if (y >= 924 && y <= 970 && x <= 1808) {
    const k = (y - 923) / 48;
    const offset = Math.round(9 * Math.sin(k * Math.PI) * Math.sin(x * 0.08));
    return sample(x + offset, 923).map((v, i) => v * (1 - k) + k * first[index(x + offset, 971) + i]);
  }
  if (x < 990 && y >= 760) {
    const k = (y - 760) / 133;
    const edge = 974 - k * 113 + 22 * k * k;
    const u = (x - edge) / (29 * (1 - k) + 2);
    if (u < 0 || u > 1) return;
    const v = 133 - 36 * k - 23 * u + 22 * Math.sin(7 * u);
    return [v, v - 2, v + 19];
  }
  if (x < 1190 && y > 577 && y < 744) {
    const [r, g, b] = sample(x, y);
    if ((g > 171 && r <= g + 10) || g < 104 || b - r > 31 || (g > 130 && g - r > 3)) {
      if (
        (Math.abs(672 - (x - 1110) * 0.12 - y) < 6 && x > 1109) ||
        (Math.abs(718 - (x - 1125) * 0.65 - y) < 5 && x > 1123) ||
        (Math.abs(731 - (x - 1150) * 1.1 - y) < 5 && x > 1148)
      )
        return [219, 177, 174];
      const v = 145 + 9 * Math.sin(0.082 * (x + y)) + 4 * Math.cos(0.42 * (x + y));
      return [v, v - 2, v + 20];
    }
  }
  if (y === 545 || y === 546) y -= 2;
  if (x >= 1534 && x < 1641 && Math.abs(y - (440 - (x - 1534) * 0.155)) < 3) y += 5;
  const [r, g, b] = sample(x, y);
  let a = 255;
  if (x > 1954 || (x < 1150 && y > 705)) a = alpha((g - 51) * 6);
  if (x > 1954 && y < 620 && (Math.abs(y - 545) < 3 || Math.abs(x - 2081) < 2 || Math.abs(x - 2061) < 2)) {
    if (sample(x + 3, y + 3)[1] < 80) return;
    return sample(x + 3, y + 3);
  }
  if (x > 2122) a *= Math.min(1, (2154 - x) / 28);
  if ((y < 342 || (x < 1345 && y < 547)) && x < 1686) {
    if (
      (x > 1350 && x < 1532 && y > 180) ||
      (x > 1532 && x < 1580 && y > 234 && y < 312) ||
      (x > 1574 && x < 1630 && y > 187 && y < 242)
    )
      return [r, g, b];
    if (r > g + 3 && y < 342) return [r, g, b];
    a = alpha((224 - g) * 16);
    if (r > 203 && b - r > 14 && g > r) a = alpha((221 - g) * 18);
    if (x < 1120 && y < 458 && (g > 209 || g < 86 || b - r > 22)) return [221, 181, 181, 245];
  }
  return [r, g, b, a];
});
