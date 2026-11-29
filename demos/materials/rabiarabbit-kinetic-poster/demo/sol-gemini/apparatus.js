(() => {
  const blue = '#58B8FF';
  const violet = '#8C6BFF';
  const lavender = '#B8A4FF';
  const silver = '#E6EEFF';
  const midnight = '#070A16';
  const indigo = '#0C1124';
  const champagne = '#F5EBD9';
  const sector = Math.PI / 3;
  const centerX = 1464;
  const centerY = 345;
  const railCenter = 1838;

  function tint(color, alpha) {
    return color + Math.round(alpha * 255).toString(16).padStart(2, '0');
  }

  function trace(ctx, points) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (let index = 1; index < points.length; index += 1) {
      ctx.lineTo(...points[index]);
    }
  }

  function line(ctx, points, stroke, width = 1) {
    trace(ctx, points);
    ctx.lineWidth = width;
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }

  function polygon(ctx, points, fill, stroke) {
    trace(ctx, points);
    ctx.closePath();
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.lineWidth = 1;
      ctx.strokeStyle = stroke;
      ctx.stroke();
    }
  }

  function hexagon(radius, rotation, x = centerX, y = centerY) {
    return Array.from({ length: 6 }, (_, index) => {
      const angle = index * sector + rotation;
      return [x + radius * Math.cos(angle), y + radius * Math.sin(angle)];
    });
  }

  function label(ctx, value, x, y, color, size, align = 'left', width) {
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.font = `500 ${size}px Consolas, 'Courier New', monospace`;
    if (width) ctx.fillText(value, x, y, width);
    else ctx.fillText(value, x, y);
  }

  function drawChamberPlate(ctx) {
    const outline = [[1251, 166], [1688, 166], [1711, 189], [1711, 528], [1688, 551], [1251, 551], [1228, 528], [1228, 189]];
    const glow = ctx.createRadialGradient(centerX, centerY, 2, centerX, centerY, 232);
    glow.addColorStop(0, tint(blue, 0.14));
    glow.addColorStop(0.57, tint(violet, 0.07));
    glow.addColorStop(1, tint(indigo, 0));
    polygon(ctx, outline, tint(midnight, 0.46), tint(silver, 0.17));
    polygon(ctx, outline, glow);

    for (const [x, y, dx, dy] of [[1244, 182, 1, 1], [1695, 182, -1, 1], [1244, 535, 1, -1], [1695, 535, -1, -1]]) {
      line(ctx, [[x, y + 20 * dy], [x, y], [x + 24 * dx, y]], tint(silver, 0.7), 1.25);
      ctx.fillStyle = tint(lavender, 0.55);
      ctx.fillRect(x + 5 * dx - 1, y + 5 * dy - 1, 2, 2);
    }

    line(ctx, [[1264, centerY], [1680, centerY]], tint(silver, 0.11));
    line(ctx, [[centerX, 189], [centerX, 493]], tint(silver, 0.13));
    for (let offset = -180; offset <= 180; offset += 12) {
      const height = offset % 36 === 0 ? 8 : 4;
      line(ctx, [[centerX + offset, centerY - height / 2], [centerX + offset, centerY + height / 2]], tint(blue, 0.22));
    }

    line(ctx, [[1264, 510], [1663, 510], [1680, 493]], tint(lavender, 0.33));
    line(ctx, [[1264, 539], [1663, 539], [1680, 522]], tint(lavender, 0.19));
    label(ctx, 'CHAMBER_04 // 10M PRISM MATRIX', 1275, 525, tint(silver, 0.88), 15);
    for (let index = 0; index < 10; index += 1) {
      const x = 1614 + index * 5;
      line(ctx, [[x, 521], [x - 4, 529]], tint(blue, 0.2 + (index % 3) * 0.12));
    }
  }

  function drawCollar(ctx, radius, rotation, color) {
    const vertices = hexagon(radius, rotation);
    polygon(ctx, vertices, null, tint(color, 0.4));

    for (let index = 0; index < vertices.length; index += 1) {
      const [x, y] = vertices[index];
      const [nextX, nextY] = vertices[(index + 1) % vertices.length];
      const [prevX, prevY] = vertices[(index + 5) % vertices.length];
      const shoulder = [[x + (prevX - x) * 0.14, y + (prevY - y) * 0.14], [x, y], [x + (nextX - x) * 0.14, y + (nextY - y) * 0.14]];
      line(ctx, shoulder, tint(color, 0.66), 1.5);

      const middleX = (x + nextX) / 2;
      const middleY = (y + nextY) / 2;
      line(ctx, [[middleX, middleY], [middleX + (middleX - centerX) * 0.035, middleY + (middleY - centerY) * 0.035]], tint(color, 0.64));
    }
  }

  function drawCore(ctx, phase) {
    const ring = Array.from({ length: 6 }, (_, index) => {
      const angle = index * sector + phase / 2;
      const depth = Math.sin(angle);
      return [centerX + Math.cos(angle) * 51, centerY + depth * 18, depth];
    });
    const tilt = 11 * Math.sin(phase);
    const tips = [[centerX - 10 + tilt, centerY - 79, 0], [centerX + 10 - tilt, centerY + 79, 0]];
    const faceColors = [[blue, violet], [lavender, blue], [silver, lavender]];
    const faces = [];

    for (let index = 0; index < ring.length; index += 1) {
      const first = ring[index];
      const next = ring[(index + 1) % ring.length];
      tips.forEach((tip, side) => {
        faces.push({
          points: [tip.slice(0, 2), first.slice(0, 2), next.slice(0, 2)],
          depth: first[2] + next[2],
          color: faceColors[index % 3][side]
        });
      });
    }

    faces.sort((first, second) => first.depth - second.depth);
    for (const { points, depth, color } of faces) {
      const facet = ctx.createLinearGradient(...points[0], centerX, centerY);
      const visibility = 0.5 + 0.5 * Math.tanh(depth * 1.6);
      facet.addColorStop(0, tint(color, 0.12 + visibility * 0.39));
      facet.addColorStop(1, tint(color, 0.05 + visibility * 0.11));
      polygon(ctx, points, facet, tint(color, 0.28 + visibility * 0.51));
    }

    line(ctx, [[centerX - 14, centerY], [centerX + 14, centerY]], tint(silver, 0.55));
    line(ctx, [[centerX, centerY - 9], [centerX, centerY + 9]], tint(silver, 0.55));
  }

  function drawLock(ctx, phase) {
    const x = 1542;
    const y = 273;
    const pulse = 0.7 + 0.3 * Math.cos(phase * 3);
    const glow = ctx.createRadialGradient(x, y, 1, x, y, 23);
    glow.addColorStop(0, tint(champagne, 0.34 * pulse));
    glow.addColorStop(0.25, tint(blue, 0.22 * pulse));
    glow.addColorStop(1, tint(blue, 0));
    ctx.fillStyle = glow;
    ctx.fillRect(x - 23, y - 23, 46, 46);

    line(ctx, [[x + 8, y - 8], [1595, 219], [1679, 219]], tint(silver, 0.53));
    polygon(ctx, [[x, y - 9], [x + 9, y], [x, y + 9], [x - 9, y]], tint(indigo, 0.3), tint(blue, 0.67));
    polygon(ctx, [[x, y - 2.5], [x + 2.5, y], [x, y + 2.5], [x - 2.5, y]], tint(champagne, pulse));
    label(ctx, 'NEEDLE LOCKED @ 9.84M', 1679, 206, tint(silver, 0.9), 13, 'right');
  }

  function drawRailWindow(ctx) {
    const edges = [[1796, 143], [1880, 143], [1895, 164], [1895, 303], [1838, 357], [1781, 303], [1781, 164]];
    const surface = ctx.createLinearGradient(1790, 148, 1889, 331);
    surface.addColorStop(0, indigo);
    surface.addColorStop(1, midnight);
    polygon(ctx, edges, surface, tint(lavender, 0.29));
    polygon(ctx, [[1796, 143], [1880, 143], [1863, 169], [1813, 169]], tint(lavender, 0.05), tint(silver, 0.08));
    polygon(ctx, [[1813, 169], [1838, 151], [1863, 169], [1875, 282], [1838, 332], [1801, 282]], tint(blue, 0.035), tint(blue, 0.16));
    polygon(ctx, [[1813, 169], [1790, 182], [1781, 303], [1801, 282]], tint(violet, 0.08), tint(lavender, 0.08));
    polygon(ctx, [[1863, 169], [1886, 182], [1895, 303], [1875, 282]], tint(lavender, 0.065), tint(lavender, 0.1));

    polygon(ctx, [[1838, 179], [1861, 241], [1838, 304], [1815, 241]], tint(midnight, 0.78), tint(lavender, 0.18));
    line(ctx, [[1838, 179], [1838, 304]], tint(lavender, 0.14));
    line(ctx, [[1815, 241], [1861, 241]], tint(lavender, 0.18));
    for (let index = 0; index < 4; index += 1) {
      const y = 209 + index * 16;
      line(ctx, [[1790, y], [1795, y]], tint(silver, 0.18));
      line(ctx, [[1881, y], [1886, y]], tint(silver, 0.18));
    }
  }

  function drawRailBadge(ctx) {
    const center = [railCenter, 418];
    const top = [railCenter, 384];
    const right = [railCenter + 24, 418];
    const bottom = [railCenter, 452];
    const left = [railCenter - 24, 418];
    const shoulders = [[railCenter + 7, 411], [railCenter + 7, 425], [railCenter - 7, 425], [railCenter - 7, 411]];
    polygon(ctx, [[railCenter, 376], [railCenter + 31, 418], [railCenter, 460], [railCenter - 31, 418]], null, tint(lavender, 0.35));
    polygon(ctx, [top, shoulders[0], right, shoulders[1], bottom, shoulders[2], left, shoulders[3]], tint(violet, 0.38), tint(silver, 0.68));
    polygon(ctx, [top, shoulders[0], right, center], tint(silver, 0.57));
    polygon(ctx, [right, shoulders[1], bottom, center], tint(blue, 0.39));
    polygon(ctx, [bottom, shoulders[2], left, center], tint(violet, 0.52));
    polygon(ctx, [left, shoulders[3], top, center], tint(lavender, 0.52));

    ctx.fillStyle = tint(lavender, 0.13);
    ctx.fillRect(1777, 471, 122, 22);
    line(ctx, [[1777, 471], [1899, 471]], tint(silver, 0.3));
    line(ctx, [[1777, 493], [1899, 493]], tint(silver, 0.19));
    label(ctx, 'MULTIMODAL PRISM // 04', railCenter, 482, tint(silver, 0.92), 12, 'center', 113);
  }

  function drawSpectrum(ctx, phase) {
    const modes = [['Text', blue], ['Vision', violet], ['Audio', lavender], ['Code', silver]];
    line(ctx, [[1781, 536], [1895, 536]], tint(lavender, 0.29));
    modes.forEach(([name, color], index) => {
      const y = 552 + index * 20;
      label(ctx, name, 1782, y, tint(silver, 0.76), 12);
      line(ctx, [[1833, y + 4], [1894, y + 4]], tint(color, 0.22));
      for (let bar = 0; bar < 18; bar += 1) {
        const envelope = Math.sin(Math.PI * (bar + 1) / 19);
        const amplitude = 2 + envelope * (3 + 2.1 * Math.sin(phase + bar * 0.65 - index * 1.9));
        ctx.fillStyle = tint(color, 0.25 + envelope * 0.45);
        ctx.fillRect(1833 + bar * 3.4, y + 3.5 - amplitude, 1.6, amplitude);
      }
    });
    line(ctx, [[1781, 630], [1895, 630]], tint(lavender, 0.22));
  }

  function drawRail(ctx, phase) {
    ctx.fillStyle = tint(midnight, 0.78);
    ctx.fillRect(1768, 126, 140, 828);
    ctx.lineWidth = 1;
    ctx.strokeStyle = tint(silver, 0.25);
    ctx.strokeRect(1768.5, 126.5, 139, 827);
    drawRailWindow(ctx);
    ctx.save();
    ctx.translate(0, 1080);
    ctx.scale(1, -1);
    drawRailWindow(ctx);
    ctx.restore();
    drawRailBadge(ctx);
    drawSpectrum(ctx, phase);

    label(ctx, '99.7% RECALL', railCenter, 662, tint(silver, 0.86), 13, 'center');
    line(ctx, [[1783, 684], [1893, 684]], tint(blue, 0.56));
    for (let index = 0; index <= 22; index += 1) {
      const x = 1783 + index * 5;
      const height = index % 5 === 0 || index === 22 ? 7 : 3;
      line(ctx, [[x, 684], [x, 684 + height]], tint(silver, index === 22 ? 0.75 : 0.32));
    }
    polygon(ctx, [[1893, 681], [1890, 676], [1896, 676]], tint(lavender, 0.7));
  }

  window.prismApparatus = (ctx, phase) => {
    drawChamberPlate(ctx);
    polygon(ctx, hexagon(171, 0), tint(indigo, 0.26), tint(silver, 0.16));
    polygon(ctx, hexagon(107, Math.PI / 6), tint(blue, 0.028), tint(lavender, 0.25));
    drawCollar(ctx, 157, phase / 6 + 0.06, lavender);
    drawCollar(ctx, 130, -phase / 6 + 0.25, blue);
    drawCollar(ctx, 94, phase / 6 + 0.38, silver);
    drawCore(ctx, phase);
    drawLock(ctx, phase);
    drawRail(ctx, phase);
  };
})();
