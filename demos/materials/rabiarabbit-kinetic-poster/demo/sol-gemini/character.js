import { loadModel, RigPlayer } from '../../../rig-c-skill/vendor/rig-c-play@1.31.1/index.js';

const figure = document.getElementById('character');
const canvas = figure.querySelector('canvas');
const ctx = canvas.getContext('2d');
const scale = 864 / 1024;
const origin = { x: 478 + 512 * scale, y: 122 + 1024 * scale };
const stageX = x => origin.x + x * scale;
const stageY = y => origin.y - y * scale;
let player;
let rigBones;

async function load() {
  const modelUrl = new URL('./assets/skeleton.model.json', import.meta.url).href;
  const response = await fetch(modelUrl);
  const [model, assets] = await Promise.all([
    response.clone().json(),
    loadModel({ modelUrl, fetch: () => response, regions: 'none', setsUrl: null }),
  ]);
  const bones = new Map(model.bones.map(bone => [bone.name, bone]));
  rigBones = [...bones.values()].filter(({ name }) => !name.endsWith('_ctl')).map(bone => ({
    ...bone,
    parent: bone.parent?.endsWith('_ctl') ? bones.get(bone.parent).parent : bone.parent,
  }));

  // Keep the rendered silhouette available for the light and mesh overlays.
  player = new RigPlayer(document.createElement('div'), assets, { mode: 'canvas' });
  const { x, y, width, height } = assets.stage;
  player.renderer.viewport = { x: x - 48, y: y - 64, width: width + 96, height: height + 128 };
  player.renderer.pixelRatio = 2;
  player.play('idle');
  figure.classList.add('is-rigged');
}

function drawMesh() {
  const { attachments, count, drawOrder, vertices } = player.liveFrame();
  ctx.save();
  ctx.globalCompositeOperation = 'source-atop';
  ctx.strokeStyle = '#8ef7ff82';
  ctx.lineWidth = .65;
  ctx.beginPath();
  for (let i = 0; i < count; i += 1) {
    const { kind, offset, triangles } = attachments[drawOrder[i]];
    if (kind !== 'mesh') continue;
    for (let j = 0; j < triangles.length; j += 3) {
      const a = offset + 2 * triangles[j];
      const b = offset + 2 * triangles[j + 1];
      const c = offset + 2 * triangles[j + 2];
      ctx.moveTo(stageX(vertices[a]), stageY(vertices[a + 1]));
      ctx.lineTo(stageX(vertices[b]), stageY(vertices[b + 1]));
      ctx.lineTo(stageX(vertices[c]), stageY(vertices[c + 1]));
      ctx.closePath();
    }
  }
  ctx.stroke();
  ctx.restore();
}

function drawBones() {
  const poses = new Map(rigBones.map(({ name }) => [name, player.bone(name)]));
  ctx.save();
  ctx.beginPath();
  for (const { name, length, parent } of rigBones) {
    if (name === 'root' || name === 'prism_r') continue;
    const { a, c, x, y } = poses.get(name);
    ctx.moveTo(stageX(x), stageY(y));
    if (length) ctx.lineTo(stageX(x + a * length), stageY(y + c * length));
    else if (parent !== 'root') {
      const from = poses.get(parent);
      ctx.lineTo(stageX(from.x), stageY(from.y));
    }
  }
  ctx.lineCap = 'round';
  ctx.lineWidth = 2.8;
  ctx.strokeStyle = '#252241cf';
  ctx.stroke();
  ctx.lineWidth = 1.25;
  ctx.strokeStyle = '#ffe4bc';
  ctx.stroke();
  ctx.beginPath();
  for (const [name, { x, y }] of poses) {
    if (name === 'root' || name === 'prism_r') continue;
    ctx.moveTo(stageX(x) + 2.2, stageY(y));
    ctx.arc(stageX(x), stageY(y), 2.2, 0, Math.PI * 2);
  }
  ctx.fillStyle = '#ffebd0';
  ctx.fill();
  ctx.lineWidth = .8;
  ctx.strokeStyle = '#252241';
  ctx.stroke();
  ctx.restore();
}

function draw(time, showMesh) {
  if (!player) return;
  if (player.time !== time) player.seek(time);
  if (figure.hidden) return;
  player.draw();
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  silhouette(ctx);
  if (showMesh) {
    drawMesh();
    drawBones();
  }
}

function anchor() {
  const { x, y } = player ? player.bone('prism_r') : { x: 307 - 512, y: 1024 - 15 };
  return { x: stageX(x), y: stageY(y) };
}

function silhouette(target) {
  if (!player) return;
  const { canvas: posed, viewport: { x, y, width, height } } = player.renderer;
  target.save();
  target.imageSmoothingQuality = 'high';
  target.drawImage(posed, stageX(x), stageY(y + height), width * scale, height * scale);
  target.restore();
}

export const character = { ready: load(), draw, anchor, silhouette };
