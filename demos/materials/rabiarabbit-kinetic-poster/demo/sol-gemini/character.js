(() => {
  const image = document.querySelector('#character img');
  const ready = image.decode();

  const size = 1280;
  const scale = 0.675;
  const origin = { x: 478, y: 122 };
  const columns = [0, 72, 150, 235, 315, 393, 478, 555, 625, 695, 765, 840, 920, 1000, 1080, 1152, 1200];
  const rows = [0, 90, 176, 255, 333, 410, 485, 566, 643, 720, 802, 890, 980, 1068, 1156, size];
  const occupied = [
    [280, 868], [280, 880], [280, 885], [275, 1110], [240, 1178],
    [238, 1192], [243, 1188], [0, 1132], [142, 1120], [116, 1120],
    [90, 1072], [90, 1125], [155, 1144], [130, 792], [128, 584],
  ];

  function smooth(start, end, value) {
    const position = Math.max(0, Math.min(1, (value - start) / (end - start)));
    return position * position * (3 - 2 * position);
  }

  const movements = [
    { x: 14, y: 10, phase: 0.4, weight: (x, y) => (1 - smooth(355, 555, x)) * smooth(314, 475, y) * (1 - smooth(574, 660, y)) },
    { x: 19, y: 13, phase: 1.6, weight: (x, y) => smooth(786, 1080, x) * smooth(250, 355, y) * (1 - smooth(502, 590, y)) },
    { x: 8, y: 11, phase: 2.3, weight: (x, y) => smooth(494, 652, y) * (1 - smooth(710, 790, y)) * smooth(240, 440, x) * (1 - smooth(750, 876, x)) },
    { x: 23, y: 12, phase: 3.6, weight: (x, y) => smooth(700, 982, y) * smooth(530, 670, x) * (1 - smooth(810, 900, x)) },
    { x: 13, y: 12, phase: 0.8, weight: (x, y) => smooth(682, 1138, y) * (1 - smooth(320, 440, x)) },
    { x: 11, y: 8, phase: 4.9, weight: (x, y) => smooth(720, 1000, y) * smooth(340, 407, x) * (1 - smooth(500, 557, x)) },
    { x: 13, y: 15, phase: 2.9, weight: (x, y) => smooth(585, 819, y) * (1 - smooth(200, 346, x)) * (1 - smooth(870, 948, y)) },
    { x: 16, y: 15, phase: 4.1, weight: (x, y) => smooth(700, 904, y) * smooth(758, 1025, x) },
  ];

  const grid = rows.map(y => columns.map(x => ({
    x, y, weights: movements.map(movement => movement.weight(x, y)),
  })));
  const triangles = [];

  for (let row = 0; row < rows.length - 1; row += 1) {
    const [left, right] = occupied[row];

    for (let column = 0; column < columns.length - 1; column += 1) {
      const topLeft = grid[row][column];
      const topRight = grid[row][column + 1];
      const bottomLeft = grid[row + 1][column];
      const bottomRight = grid[row + 1][column + 1];

      if (topRight.x < left || topLeft.x > right) continue;

      const x = Math.max(0, topLeft.x - 5);
      const y = Math.max(0, topLeft.y - 5);
      const bounds = { x, y, width: bottomRight.x + 5 - x, height: bottomRight.y + 5 - y };

      if ((row + column) % 2 === 0) {
        triangles.push({ vertices: [topRight, topLeft, bottomRight], bounds });
        triangles.push({ vertices: [bottomLeft, bottomRight, topLeft], bounds });
      } else {
        triangles.push({ vertices: [topLeft, topRight, bottomLeft], bounds });
        triangles.push({ vertices: [bottomRight, bottomLeft, topRight], bounds });
      }
    }
  }

  function hover(phase) {
    return { x: 2.6 * Math.sin(phase * 2), y: 7.4 * Math.sin(phase) };
  }

  function anchor(phase) {
    const offset = hover(phase);
    return { x: origin.x + 390 * scale + offset.x, y: origin.y + 10 * scale + offset.y };
  }

  function updateMesh(phase) {
    const offset = hover(phase);
    const displacement = movements.map(movement => ({
      x: movement.x * Math.sin(phase + movement.phase),
      y: movement.y * Math.cos(phase + movement.phase),
    }));

    for (const row of grid) {
      for (const vertex of row) {
        let x = vertex.x;
        let y = vertex.y;

        for (let index = 0; index < displacement.length; index += 1) {
          x += vertex.weights[index] * displacement[index].x;
          y += vertex.weights[index] * displacement[index].y;
        }

        vertex.screenX = origin.x + x * scale + offset.x;
        vertex.screenY = origin.y + y * scale + offset.y;
      }
    }
  }

  function drawTriangle(ctx, { vertices, bounds }, sourceX, sourceY) {
    const [corner, across, down] = vertices;
    const a = (across.screenX - corner.screenX) / (across.x - corner.x);
    const b = (across.screenY - corner.screenY) / (across.x - corner.x);
    const c = (down.screenX - corner.screenX) / (down.y - corner.y);
    const d = (down.screenY - corner.screenY) / (down.y - corner.y);
    const centerX = (corner.screenX + across.screenX + down.screenX) / 3;
    const centerY = (corner.screenY + across.screenY + down.screenY) / 3;

    ctx.save();
    ctx.beginPath();

    // A small overlap closes the antialiased edges between adjacent triangles.
    for (let index = 0; index < vertices.length; index += 1) {
      const vertex = vertices[index];
      const x = centerX + (vertex.screenX - centerX) * 1.09;
      const y = centerY + (vertex.screenY - centerY) * 1.09;
      if (index === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }

    ctx.closePath();
    ctx.clip();
    ctx.setTransform(a, b, c, d,
      corner.screenX - a * corner.x - c * corner.y,
      corner.screenY - b * corner.x - d * corner.y);
    ctx.drawImage(image,
      bounds.x * sourceX, bounds.y * sourceY, bounds.width * sourceX, bounds.height * sourceY,
      bounds.x, bounds.y, bounds.width, bounds.height);
    ctx.restore();
  }

  function draw(ctx, phase, showMesh) {
    updateMesh(phase);
    const sourceX = image.naturalWidth / size;
    const sourceY = image.naturalHeight / size;

    for (const triangle of triangles) drawTriangle(ctx, triangle, sourceX, sourceY);

    if (showMesh) {
      ctx.save();
      ctx.globalCompositeOperation = 'source-atop';
      ctx.strokeStyle = 'rgba(109, 252, 255, .82)';
      ctx.lineWidth = 0.9;
      ctx.beginPath();

      for (const { vertices: [first, second, third] } of triangles) {
        ctx.moveTo(first.screenX, first.screenY);
        ctx.lineTo(second.screenX, second.screenY);
        ctx.lineTo(third.screenX, third.screenY);
        ctx.closePath();
      }

      ctx.stroke();
      ctx.restore();
    }
  }

  window.prismFigure = { ready, draw, anchor };
})();
