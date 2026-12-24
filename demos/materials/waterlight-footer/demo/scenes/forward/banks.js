import * as T from 'three';
import { mergeVertices } from '../../../vendor/three@0.180.0/BufferGeometryUtils.js';

// Distances are in scene units, camera at the origin, looking along -Z.
export function buildBanks(world, material) {
  const group = new T.Group();
  world.add(group);
  const ico = new T.IcosahedronGeometry(1, 18);
  ico.deleteAttribute('uv');
  ico.deleteAttribute('normal');
  const shell = mergeVertices(ico);
  // x, y, distance, half width, height radius, depth radius
  const bed = [
    [0.12, -0.652, 4.56, 0.61, 0.34, 0.46],
    [-1.56, -0.605, 3.73, 0.71, 0.51, 0.69],
    [1.67, -0.418, 3.92, 0.9, 0.54, 0.63],
    [-2.05, -0.3, 4.65, 0.94, 0.63, 0.89],
    [2.21, -0.21, 4.95, 1.08, 0.71, 0.96],
    [-2.39, 0.705, 5.14, 0.98, 0.624, 0.885],
    [2.57, 0.675, 5.46, 1.01, 0.676, 1.05],
    [-1.49, -0.51, 7.17, 0.89, 0.49, 0.68],
    [1.6, -0.4, 7.33, 0.94, 0.57, 0.82],
    [-1.76, 0.09, 8.17, 0.88, 0.38, 0.66],
    [1.85, 0.13, 8.62, 0.97, 0.41, 0.88],
    [-1.63, 0.85, 9.42, 0.86, 0.49, 0.71],
    [1.8, 0.78, 9.76, 0.84, 0.46, 0.77],
    [-0.88, -0.78, 6.81, 0.51, 0.29, 0.52],
    [0.76, -0.81, 7.87, 0.44, 0.25, 0.52],
    [0.29, -0.87, 9.31, 0.31, 0.18, 0.38],
    [-0.39, -0.87, 9.45, 0.34, 0.21, 0.29],
    [-2.4, -0.76, 3.13, 0.72, 0.38, 0.61],
    [2.35, -0.82, 3.2, 0.65, 0.29, 0.68],
  ];
  let seed = 1;
  function random() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  function rock([x, y, d, w, h, l]) {
    const geometry = shell.clone(),
      p = geometry.attributes.position;
    const a = random() * 31,
      bend = random() - 0.5;
    for (let i = 0; i < p.count; i++) {
      const X = p.getX(i),
        Y = p.getY(i),
        Z = p.getZ(i);
      const fac =
        1 +
        0.076 * Math.sin(a + 3 * X - 3 * Z) * Math.cos(4 * Y + a) +
        0.042 * Math.cos(7 * X + 4 * Z + a) * Math.cos(8 * Y - 3 * X) +
        0.018 * Math.sin(15 * X + 12 * Y - a) * Math.cos(16 * Z - 3 * Y);
      const shape = (v) => Math.sign(v) * Math.abs(v) ** 0.81 * fac;
      p.setXYZ(i, shape(X) + 0.09 * Y, shape(Y) + 0.32 * bend * X + 0.05 * Z, shape(Z));
    }
    geometry.computeVertexNormals();
    const mesh = new T.Mesh(geometry, material);
    mesh.position.set(x, y, -d);
    mesh.scale.set(w, h, l);
    mesh.rotation.y = bend * 0.43;
    group.add(mesh);
  }
  return (c) => {
    for (const b of group.children) b.geometry.dispose();
    group.clear();
    seed = c.seed * 173 + 19;
    const valley = c.composition === 'channel',
      flat = c.composition === 'open';
    const plan = bed.slice();
    for (const s of [-1, 1]) {
      for (let j = 0; j < 6; j++) {
        const x = (3.56 + 1.65 * j) * s;
        plan.push(
          [x, 0.11 + random() * 0.22, 5.2 + random(), 1.28, 0.94 + random() * 0.32, 1.23],
          [x * 0.82, -0.65, 3.87 + random(), 1.15, 0.67 + random() * 0.25, 0.92],
        );
      }
      for (let j = 0; j < 11; j++) {
        const r = 0.069 + random() * 0.142;
        plan.push([s * (0.78 + random() * 0.57), -1 + r * 0.68, 4.7 + random() * 5, r * 1.27, r, r]);
      }
    }
    for (const [x, y, z, w, h, l] of plan) {
      const spread = valley ? 0.82 : flat ? 1.46 : 1;
      const lift = valley ? 1.11 : flat ? 0.59 : 1;
      rock([spread * x + (valley ? 0.46 * Math.cos(z) : 0), -c.floor + (y + 1) * lift, z, w, h * lift, l]);
    }
  };
}
