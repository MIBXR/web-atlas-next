import * as T from 'three';
import { mergeVertices } from '../../../vendor/three@0.180.0/BufferGeometryUtils.js';

export function buildBanks(world, rock) {
  const stones = [];
  const base = new T.IcosahedronGeometry(1, 18);
  base.deleteAttribute('uv');
  base.deleteAttribute('normal');
  const shapeMesh = mergeVertices(base);
  let seed = 433;
  function rand() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  function boulder(x, y, rx, ry, d, rz) {
    const geometry = shapeMesh.clone(),
      p = geometry.attributes.position;
    const a = rand() * 15;
    for (let i = 0; i < p.count; i++) {
      let X = p.getX(i),
        Y = p.getY(i),
        Z = p.getZ(i);
      const e =
        1 +
        0.05 * Math.sin(4 * X + 5 * Y + a) * Math.sin(5 * Z - a) +
        0.033 * Math.cos(9 * Z - 6 * X + a) * Math.sin(7 * Y + 3 * X) +
        0.017 * Math.sin(18 * X - 11 * Y + 9 * Z);
      const shape = (v) => Math.sign(v) * Math.pow(Math.abs(v), 0.78) * e;
      p.setXYZ(i, shape(X) + 0.09 * Y, shape(Y) + 0.1 * X * Math.cos(a), shape(Z));
    }
    geometry.computeVertexNormals();
    const mesh = new T.Mesh(geometry, rock);
    // 由正面构图和镜头深度反投影得到世界坐标。
    const f = d / 615,
      b = (509 - y) * f;
    mesh.position.set((x - 360) * f, 0.4384 * d + 0.8988 * b, -0.8988 * d + 0.4384 * b);
    mesh.scale.set(rx * f, ry * f, rz * f);
    mesh.rotation.y = (rand() - 0.5) * 0.46;
    stones.push({ mesh, position: mesh.position.clone(), scale: mesh.scale.clone() });
    world.add(mesh);
  }
  for (const args of [
    [42, 710, 145, 86, 4.7, 80],
    [54, 826, 145, 90, 4.15, 77],
    [33, 938, 132, 119, 2.82, 89],
    [677, 715, 133, 84, 4.9, 96],
    [660, 814, 126, 60, 4.3, 78],
    [636, 893, 158, 99, 3.45, 78],
    [377, 937, 103, 55, 3.61, 52],
    [258, 845, 62, 37, 8, 38],
    [465, 839, 65, 44, 8, 42],
    [496, 857, 46, 26, 7, 32],
    [255, 751, 57, 33, 10, 30],
    [466, 755, 53, 31, 10, 30],
    [282, 893, 58, 24, 6.3, 28],
    [430, 885, 44, 20, 6.8, 29],
    [383, 865, 22, 13, 10.5, 14],
    [330, 866, 24, 11, 10, 13],
    [228, 798, 73, 37, 10.4, 40],
    [226, 820, 79, 38, 9.8, 41],
    [491, 797, 72, 36, 10.6, 43],
    [510, 822, 79, 41, 9.7, 44],
    [209, 887, 22, 17, 7, 17],
    [396, 876, 22, 13, 8.4, 15],
    [338, 884, 37, 17, 7.9, 19],
  ])
    boulder(...args);

  for (const side of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const x = 360 + side * (540 + 247 * i);
      boulder(x, 732 + rand() * 58, 152 + rand() * 55, 112 + rand() * 52, 5 + rand(), 94);
      boulder(x + 36, 924 + rand() * 42, 155 + rand() * 42, 108 + rand() * 49, 3 + rand(), 92);
    }
  }
  return (composition) => {
    for (const { mesh, position, scale } of stones) {
      mesh.position.copy(position);
      mesh.scale.copy(scale);
      if (composition === 'channel') {
        mesh.position.x *= 0.84;
        mesh.position.x += 0.34 * Math.sin(position.z * 1.5);
        mesh.scale.y *= 1.24;
      } else if (composition === 'open') {
        mesh.position.x *= 1.32;
        mesh.position.y = -0.99 + (position.y + 0.99) * 0.69;
        mesh.scale.y *= 0.69;
      }
    }
  };
}
