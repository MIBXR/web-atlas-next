const createCharacter = (canvas, onLoad) => {
  const ctx = canvas.getContext('2d');
  const image = new Image();
  const stageX = canvas.offsetLeft;
  const stageY = canvas.offsetTop;
  const left = 18;
  const top = 19;
  const width = 952;
  const columns = 17;
  const rows = 16;
  const stride = columns + 1;
  let height = 875;

  image.addEventListener('load', () => {
    height = width * image.naturalHeight / image.naturalWidth;
    onLoad();
  });
  image.src = 'assets/deepseek-float.png';

  function ease(a, b, value) {
    const t = Math.min(1, Math.max(0, (value - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }

  function deform(u, v, phase) {
    const hair = (1 - ease(.22, .46, u)) * ease(.09, .25, v) * (1 - ease(.40, .48, v));
    const tail = ease(.74, .94, u) * ease(.33, .43, v) * (1 - ease(.60, .71, v));
    const legs = ease(.68, .96, v) * (1 - ease(.29, .43, u));
    const skirt = ease(.44, .75, v) * (1 - .75 * legs) * (1 - tail);
    const side = phase - 4.5 * u - 1.8 * v;
    return {
      x: left + u * width + 2.3 * Math.sin(phase)
        + 8 * hair * Math.sin(phase + 2.5 * v)
        + 7 * tail * Math.sin(phase + 1.5)
        + 4.5 * skirt * Math.cos(side)
        + 6 * legs * Math.cos(phase - 2.2 * v),
      y: top + v * height + 5.8 * Math.cos(phase)
        + 8 * hair * Math.cos(phase + 3 * u)
        + 10 * tail * Math.cos(phase + 1.2)
        + 5.5 * skirt * Math.sin(side)
        + 4 * legs * Math.sin(phase - 2.2 * v),
    };
  }

  function triangle(origin, alongX, alongY, sx, sy, dx, dy) {
    const cx = (origin.x + alongX.x + alongY.x) / 3;
    const cy = (origin.y + alongX.y + alongY.y) / 3;
    const overlap = 1.03;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx + (origin.x - cx) * overlap, cy + (origin.y - cy) * overlap);
    ctx.lineTo(cx + (alongX.x - cx) * overlap, cy + (alongX.y - cy) * overlap);
    ctx.lineTo(cx + (alongY.x - cx) * overlap, cy + (alongY.y - cy) * overlap);
    ctx.closePath();
    ctx.clip();
    ctx.setTransform(
      (alongX.x - origin.x) / dx,
      (alongX.y - origin.y) / dx,
      (alongY.x - origin.x) / dy,
      (alongY.y - origin.y) / dy,
      origin.x,
      origin.y,
    );
    ctx.drawImage(image, -sx, -sy, width, height);
    ctx.restore();
  }

  return {
    palm(phase) {
      const palm = deform(.839, .197, phase);
      return { x: stageX + palm.x, y: stageY + palm.y - 17 };
    },

    draw(phase, showMesh) {
      if (!image.naturalWidth) return;

      const dx = width / columns;
      const dy = height / rows;
      const points = [];
      for (let row = 0; row <= rows; row++) {
        for (let col = 0; col <= columns; col++) {
          points.push(deform(col / columns, row / rows, phase));
        }
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < columns; col++) {
          const index = row * stride + col;
          const a = points[index];
          const b = points[index + 1];
          const c = points[index + stride];
          const d = points[index + stride + 1];
          triangle(a, b, c, col * dx, row * dy, dx, dy);
          triangle(d, c, b, (col + 1) * dx, (row + 1) * dy, -dx, -dy);
        }
      }

      if (showMesh) {
        ctx.save();
        ctx.globalCompositeOperation = 'source-atop';
        ctx.strokeStyle = '#52F3FFB8';
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let row = 0; row < rows; row++) {
          for (let col = 0; col < columns; col++) {
            const index = row * stride + col;
            const a = points[index];
            const b = points[index + 1];
            const c = points[index + stride];
            const d = points[index + stride + 1];
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.lineTo(c.x, c.y);
            ctx.lineTo(a.x, a.y);
            if (col === columns - 1) {
              ctx.moveTo(b.x, b.y);
              ctx.lineTo(d.x, d.y);
            }
            if (row === rows - 1) {
              ctx.moveTo(c.x, c.y);
              ctx.lineTo(d.x, d.y);
            }
          }
        }
        ctx.stroke();
        ctx.restore();
      }
    },
  };
};
