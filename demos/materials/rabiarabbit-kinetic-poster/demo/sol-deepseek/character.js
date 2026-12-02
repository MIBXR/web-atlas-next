import { loadModel, RigPlayer } from '../../../rig-c-skill/vendor/rig-c-play@1.31.1/index.js';

export function createCharacter(canvas, onLoad) {
  const ctx = canvas.getContext('2d');
  const modelUrl = new URL('./assets/skeleton.model.json', import.meta.url).href;
  const stageX = canvas.offsetLeft;
  const stageY = canvas.offsetTop;
  const scale = 1.264;
  // The padded 768 px painting is registered to the original poster silhouette.
  const artLeft = 7.3;
  const artTop = -28.4;
  let player;
  let viewLeft;
  let viewTop;
  let joints;

  async function load() {
    const response = await fetch(modelUrl);
    const [{ bones }, assets] = await Promise.all([
      response.clone().json(),
      loadModel({ modelUrl, fetch: () => response, regions: 'none', setsUrl: null }),
    ]);
    const parents = new Map(bones.map(({ name, parent }) => [name, parent]));
    joints = bones
      .filter(({ name }) => name !== 'root' && name !== 'head_up' && !name.endsWith('_ctl'))
      .map(({ name, parent }) => {
        while (parent?.endsWith('_ctl')) parent = parents.get(parent);
        return { name, parent };
      });

    // Keep the clean rig frame offscreen so the visible canvas can composite light and debug ink.
    player = new RigPlayer(document.createElement('div'), assets, { mode: 'canvas' });
    viewLeft = assets.stage.x - artLeft / scale;
    viewTop = assets.stage.y + assets.stage.height + artTop / scale;
    const { renderer } = player;
    renderer.pixelRatio = 2;
    const left = Math.floor(viewLeft);
    const bottom = Math.floor(viewTop - canvas.height / scale);
    renderer.viewport = {
      x: left,
      y: bottom,
      width: Math.ceil(viewLeft + canvas.width / scale) - left,
      height: Math.ceil(viewTop) - bottom,
    };
    ctx.imageSmoothingQuality = 'high';
    player.play('idle', { loop: true });
    onLoad();
  }
  load();

  const canvasX = x => (x - viewLeft) * scale;
  const canvasY = y => (viewTop - y) * scale;

  function drawMesh() {
    const { attachments, count, drawOrder, vertices } = player.liveFrame();
    ctx.save();
    ctx.globalCompositeOperation = 'source-atop';
    ctx.strokeStyle = '#57E8FFC2';
    ctx.lineWidth = .95;
    ctx.beginPath();
    for (let i = 0; i < count; i++) {
      const { kind, offset, triangles } = attachments[drawOrder[i]];
      if (kind !== 'mesh') continue;
      for (let j = 0; j < triangles.length; j += 3) {
        const a = offset + 2 * triangles[j];
        const b = offset + 2 * triangles[j + 1];
        const c = offset + 2 * triangles[j + 2];
        ctx.moveTo(canvasX(vertices[a]), canvasY(vertices[a + 1]));
        ctx.lineTo(canvasX(vertices[b]), canvasY(vertices[b + 1]));
        ctx.lineTo(canvasX(vertices[c]), canvasY(vertices[c + 1]));
        ctx.closePath();
      }
    }
    ctx.stroke();
    ctx.restore();

    const points = new Map(joints.map(({ name }) => {
      const { x, y } = player.bone(name);
      return [name, { x: canvasX(x), y: canvasY(y) }];
    }));

    ctx.beginPath();
    for (const { name, parent } of joints) {
      const point = points.get(name);
      const joint = points.get(parent);
      if (!joint) continue;
      ctx.moveTo(joint.x, joint.y);
      ctx.lineTo(point.x, point.y);
    }
    ctx.strokeStyle = '#10284AD9';
    ctx.lineWidth = 3.5;
    ctx.stroke();
    ctx.strokeStyle = '#E1FAFF';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.beginPath();
    for (const { x, y } of points.values()) {
      ctx.moveTo(x + 3, y);
      ctx.arc(x, y, 3, 0, 2 * Math.PI);
    }
    ctx.fillStyle = '#56E6FF';
    ctx.fill();
    ctx.strokeStyle = '#13285C';
    ctx.lineWidth = 1.1;
    ctx.stroke();
  }

  function illuminate({ x, y }, pulse) {
    const reach = 91;
    const glow = ctx.createRadialGradient(x, y, 1, x, y, reach);
    glow.addColorStop(0, '#E0F8FF');
    glow.addColorStop(.25, '#A0DCFFAA');
    glow.addColorStop(.63, '#579CFF54');
    glow.addColorStop(1, '#579CFF00');
    ctx.save();
    ctx.globalCompositeOperation = 'source-atop';
    ctx.globalAlpha = .39 + .24 * pulse;
    ctx.fillStyle = glow;
    ctx.fillRect(x - reach, y - reach, 2 * reach, 2 * reach);
    ctx.restore();
  }

  return {
    pose(seconds, visible, showMesh, pulse) {
      if (!player) return null;
      if (player.time !== seconds) player.seek(seconds);
      const bone = player.bone('palm_l');
      const palm = { x: canvasX(bone.x), y: canvasY(bone.y) };

      if (visible) {
        player.draw();
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const { canvas: frame, viewport } = player.renderer;
        ctx.drawImage(
          frame,
          canvasX(viewport.x),
          canvasY(viewport.y + viewport.height),
          viewport.width * scale,
          viewport.height * scale,
        );
        if (pulse !== null) illuminate(palm, pulse);
        if (showMesh) drawMesh();
      }

      return { x: stageX + palm.x, y: stageY + palm.y };
    },
  };
}
