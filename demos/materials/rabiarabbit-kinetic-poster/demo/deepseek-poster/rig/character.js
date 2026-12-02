import {loadModel, RigPlayer} from '../../../../rig-c-skill/vendor/rig-c-play@1.31.1/index.js';

// The 768px rig covers the 1376px source padded by 56px at the top.
// The original poster cropped 32px on either axis before placing it at (220,159).
const scale = 1376 / 768 * .63;
const left = 220 - 32 * .63;
const top = 159 - (56 + 32) * .63;

export async function createFigure(canvas) {
  const assets = await loadModel({
    modelUrl: new URL('../assets/skeleton.model.json', import.meta.url).href,
    setsUrl: null,
    regions: 'none'
  });
  const player = new RigPlayer(document.createElement('div'), assets, {mode: 'canvas', seekStep: 6});
  const stage = assets.stage;
  const width = stage.width * scale, height = stage.height * scale;
  const originX = left - stage.x * scale, originY = top + (stage.y + stage.height) * scale;
  const ctx = canvas.getContext('2d');
  const hierarchy = new Map(assets.document.doc.bones.map(b => [b.name, b]));
  const bones = [...hierarchy.values()].filter(b => b.name !== 'root' && !b.name.endsWith('_ctl'));
  const palmLength = bones.find(b => b.name === 'palm_l').length;
  player.renderer.viewport = stage;
  player.renderer.pixelRatio = 2;
  player.play('idle');

  function drawMesh() {
    const frame = player.liveFrame();
    ctx.save();
    ctx.setTransform(scale, 0, 0, -scale, originX, originY);
    ctx.globalCompositeOperation = 'source-atop';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(78,229,255,.72)';
    ctx.lineWidth = .82;
    ctx.beginPath();
    for (let i = 0; i < frame.count; i++) {
      const slot = frame.attachments[frame.drawOrder[i]];
      if (slot.kind !== 'mesh') continue;
      const {triangles, offset} = slot;
      const v = frame.vertices;
      for (let t = 0; t < triangles.length; t += 3) {
        const a = offset + 2 * triangles[t], b = offset + 2 * triangles[t + 1], c = offset + 2 * triangles[t + 2];
        ctx.moveTo(v[a], v[a + 1]);
        ctx.lineTo(v[b], v[b + 1]);
        ctx.lineTo(v[c], v[c + 1]);
        ctx.closePath();
      }
    }
    ctx.stroke();

    const links = new Path2D(), joints = new Path2D();
    for (const {name, length, parent} of bones) {
      const b = player.bone(name);
      links.moveTo(b.x, b.y);
      if (length) {
        links.lineTo(b.x + length * b.a, b.y + length * b.c);
      } else if (parent !== 'root' && !name.startsWith('foot_')) {
        const parentName = parent.endsWith('_ctl') ? hierarchy.get(parent).parent : parent;
        if (parentName !== 'root') {
          const p = player.bone(parentName);
          links.lineTo(p.x, p.y);
        }
      }
      joints.moveTo(b.x + 2.5, b.y);
      joints.arc(b.x, b.y, 2.5, 0, 2 * Math.PI);
    }
    ctx.globalCompositeOperation = 'source-over';
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#122741';
    ctx.lineWidth = 3.5;
    ctx.stroke(links);
    ctx.strokeStyle = '#ffce77';
    ctx.lineWidth = 1.65;
    ctx.stroke(links);
    ctx.fillStyle = '#fff6db';
    ctx.fill(joints);
    ctx.strokeStyle = '#142c50';
    ctx.lineWidth = 1;
    ctx.stroke(joints);
    ctx.restore();
  }

  addEventListener('pagehide', event => {
    if (!event.persisted) {
      player.dispose();
      assets.dispose();
    }
  });

  return (seconds, showMesh, visible) => {
    player.seek(seconds % 6);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (visible) {
      player.draw();
      ctx.drawImage(player.renderer.canvas, left, top, width, height);
      if (showMesh) drawMesh();
    }
    const p = player.bone('palm_l');
    return {
      x: originX + (p.x + palmLength * p.a) * scale,
      y: originY - (p.y + palmLength * p.c) * scale,
      art: player.renderer.canvas, left, top, width, height
    };
  };
}
