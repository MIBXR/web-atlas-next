import { loadModel, RigPlayer } from '../../../../rig-c-skill/vendor/rig-c-play@1.31.1/index.js';

export function wireframe(ctx, frame) {
  ctx.beginPath();
  for (let i = 0; i < frame.count; i++) {
    const part = frame.attachments[frame.drawOrder[i]];
    if (part.kind !== 'mesh') continue;
    const { triangles, offset } = part;
    const vertices = frame.vertices;
    for (let t = 0; t < triangles.length; t += 3) {
      const a = offset + triangles[t] * 2;
      const b = offset + triangles[t + 1] * 2;
      const c = offset + triangles[t + 2] * 2;
      ctx.moveTo(vertices[a], vertices[a + 1]);
      ctx.lineTo(vertices[b], vertices[b + 1]);
      ctx.lineTo(vertices[c], vertices[c + 1]);
      ctx.closePath();
    }
  }
  ctx.strokeStyle = 'rgba(76, 227, 252, .72)';
  ctx.lineWidth = 1;
  ctx.stroke();
}

export function skeleton(ctx, player, bones) {
  const joints = new Path2D(), lines = new Path2D();
  for (const { name, parent, length } of bones) {
    const bone = player.bone(name);
    const end = length ? { x: bone.x + length * bone.a, y: bone.y + length * bone.c }
      : player.bone(parent);
    lines.moveTo(bone.x, bone.y);
    lines.lineTo(end.x, end.y);
    joints.moveTo(bone.x + 2.9, bone.y);
    joints.arc(bone.x, bone.y, 2.9, 0, Math.PI * 2);
  }
  ctx.lineWidth = 4.5;
  ctx.strokeStyle = '#182344dc';
  ctx.stroke(lines);
  ctx.lineWidth = 1.8;
  ctx.strokeStyle = '#ffe398';
  ctx.stroke(lines);
  ctx.fillStyle = '#fff2ba';
  ctx.fill(joints);
  ctx.strokeStyle = '#453d55';
  ctx.lineWidth = 1;
  ctx.stroke(joints);
}

export async function loadRig() {
  const assets = await loadModel({
    modelUrl: new URL('../assets/skeleton.model.json', import.meta.url).href,
    regions: 'none', setsUrl: null,
  });
  const player = new RigPlayer(document.createElement('div'), assets, { mode: 'canvas' });
  const stage = assets.stage;
  const renderer = player.renderer;
  renderer.viewport = stage;
  renderer.pixelRatio = 2;
  const bones = assets.document.doc.bones;
  const segments = bones.filter(b => !b.name.endsWith('_ctl') && !['root', 'hip', 'head_up'].includes(b.name))
    .map(b => ({ ...b, parent: b.parent.endsWith('_ctl') ? bones.find(p => p.name === b.parent).parent : b.parent }));

  return { player, stage, segments };
}
