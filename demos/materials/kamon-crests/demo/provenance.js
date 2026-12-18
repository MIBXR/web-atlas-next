import book from '../vendor/@johnmorrisdotca/kamon-crests@1.17.0/docs/coverage/book-1892-states.json' with { type: 'json' };
import { manifest } from '../vendor/@johnmorrisdotca/kamon-crests@1.17.0/dist/manifest.js';

const positions = new Map();
for (const [cell, { crestIds = [] }] of Object.entries(book.cells)) {
  for (const id of crestIds) positions.set(id, cell);
}

export function bookSource(id) {
  // 衍生变体的索引仅指向借用的局部部件，不代表整枚家纹在原书中有独立图版。
  if (manifest(id)?.origin !== 'book') return null;
  const cell = positions.get(id);
  if (!cell) return null;
  const [frame, page, row, column] = cell.split('-');
  return {
    url: `https://dl.ndl.go.jp/pid/780550/1/${frame}`,
    label: `《伊呂波分新撰紋帳》（1892）第 ${frame} 帧 · ${page === 'R' ? '右' : '左'}页第 ${row} 行、右起第 ${column} 格`,
  };
}
