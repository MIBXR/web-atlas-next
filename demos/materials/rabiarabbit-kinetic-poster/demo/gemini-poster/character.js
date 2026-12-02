import { loadRig, skeleton, wireframe } from './character/rig.js';

const left = 124, top = 184, size = 804;

export async function initCharacter(canvas) {
  const { player, stage, segments } = await loadRig();
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  const art = player.renderer.canvas;
  const scale = size / stage.height;
  const originX = left - stage.x * scale, originY = top + (stage.y + stage.height) * scale;

  // Express the crystal's clearance above the open hand in palm-local coordinates.
  const rest = player.bone('palm_r');
  const dx = -8 / scale, dy = 49 / scale, det = rest.a * rest.d - rest.b * rest.c;
  const localX = (rest.d * dx - rest.b * dy) / det, localY = (rest.a * dy - rest.c * dx) / det;
  player.play('idle');

  return function renderCharacter(time, { layers: { character, handStar }, showMesh }) {
    player.seek(time);
    const palm = player.bone('palm_r');
    const x = originX + scale * (palm.x + palm.a * localX + palm.b * localY);
    const y = originY - scale * (palm.y + palm.c * localX + palm.d * localY);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (!character && !showMesh) return { x, y };
    player.draw();
    if (character) ctx.drawImage(art, left, top, size, size);
    if (character && handStar) {
      ctx.save();
      // The difference of two silhouettes isolates the lip facing the light.
      ctx.globalCompositeOperation = 'destination-out';
      ctx.drawImage(art, left + 2.1, top + 3.6, size, size);
      const rim = ctx.createRadialGradient(x, y, 14, x, y, 365);
      rim.addColorStop(0, '#f2f8ff');
      rim.addColorStop(.54, '#a3cfffdf');
      rim.addColorStop(.84, '#b9a1fc88');
      rim.addColorStop(1, '#a4bbff00');
      ctx.globalCompositeOperation = 'source-in';
      ctx.fillStyle = rim;
      ctx.fillRect(left, top, size, size);
      ctx.globalCompositeOperation = 'destination-over';
      ctx.drawImage(art, left, top, size, size);
      const spill = ctx.createRadialGradient(x, y, 12, x, y, 330);
      spill.addColorStop(0, '#e8f2ff9f');
      spill.addColorStop(.30, '#b0d3ff59');
      spill.addColorStop(.70, '#aea6fb25');
      spill.addColorStop(1, '#adabfa00');
      ctx.globalCompositeOperation = 'source-atop';
      ctx.fillStyle = spill;
      ctx.fillRect(left, top, size, size);
      ctx.restore();
    }
    if (showMesh) {
      ctx.save();
      ctx.setTransform(scale, 0, 0, -scale, originX, originY);
      if (character) ctx.globalCompositeOperation = 'source-atop';
      wireframe(ctx, player.liveFrame());
      ctx.restore();
      if (!character) {
        ctx.save();
        ctx.globalCompositeOperation = 'destination-in';
        ctx.drawImage(art, left, top, size, size);
        ctx.restore();
      }
      ctx.save();
      ctx.setTransform(scale, 0, 0, -scale, originX, originY);
      skeleton(ctx, player, segments);
      ctx.restore();
    }
    return { x, y };
  };
}
