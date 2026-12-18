import book from '../vendor/@johnmorrisdotca/kamon-crests@1.17.0/docs/coverage/book-1892-states.json' with { type: 'json' };
import { manifest } from '../vendor/@johnmorrisdotca/kamon-crests@1.17.0/dist/manifest.js';

const positions = new Map();
for (const [cell, { crestIds = [] }] of Object.entries(book.cells)) {
  for (const id of crestIds) positions.set(id, cell);
}

export function bookSource(id) {
  // 衍生纹样的索引指向所借用的部件，不能作为整枚家纹的出处。
  if (manifest(id)?.origin !== 'book') return null;
  const [frame, page, row, column] = positions.get(id).split('-');
  return {
    url: `https://dl.ndl.go.jp/pid/780550/1/${frame}`,
    label: `《伊呂波分新撰紋帳》第 ${frame} 帧 · ${page === 'R' ? '右' : '左'}页第 ${row} 行，右起第 ${column} 列`,
  };
}
