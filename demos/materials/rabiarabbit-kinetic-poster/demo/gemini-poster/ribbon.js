window.drawRibbon = (() => {
  const turn = Math.PI * 2;
  const steps = 24;
  const silver = '#E6EEFF';
  const beams = [
    {
      label: 'TEXT', color: '#58B8FF', radius: 61,
      path: [[-90,335],[110,128],[260,293],[375,379],[609,551],[750,537],[852,524],[945,511],[1000,512],[1098,534]]
    },
    {
      label: 'VISION', color: '#668DFF', radius: 56,
      path: [[-120,897],[143,879],[134,514],[368,482],[500,464],[685,623],[843,618],[918,616],[1028,581],[1078,570]]
    },
    {
      label: 'AUDIO', color: '#8C6BFF', radius: 45, split: 2 * steps,
      path: [[-98,585],[89,610],[201,305],[376,340],[477,359],[565,284],[700,356],[833,426],[876,582],[1057,610]]
    },
    {
      label: 'CODE', color: '#B8A4FF', radius: 46, split: steps,
      path: [[-125,499],[88,494],[84,736],[273,740],[439,745],[594,668],[732,642],[848,620],[928,607],[1038,646]]
    }
  ];

  function pointOnCurve(path, i) {
    const segment = Math.min(2, Math.floor(i / steps));
    const [a, b, c, d] = path.slice(segment * 3, segment * 3 + 4);
    const t = i / steps - segment, s = 1 - t;
    const value = k => s**3*a[k] + 3*s*s*t*b[k] + 3*s*t*t*c[k] + t**3*d[k];
    const slope = k => s*s*(b[k]-a[k]) + 2*s*t*(c[k]-b[k]) + t*t*(d[k]-c[k]);
    const dx = slope(0), dy = slope(1), length = Math.hypot(dx, dy);
    return { x: value(0), y: value(1), nx: -dy/length, ny: dx/length };
  }
  for (const beam of beams) {
    beam.curve = Array.from({ length: 3 * steps + 1 }, (_, i) => pointOnCurve(beam.path, i));
  }

  function glassMaterial(ctx, beam) {
    const wash = ctx.createLinearGradient(-80, 0, 1110, 100);
    wash.addColorStop(0, beam.color+'55');
    wash.addColorStop(.14, beam.color);
    wash.addColorStop(.39, beam.color+'55');
    wash.addColorStop(.68, beam.color);
    wash.addColorStop(.90, beam.color);
    wash.addColorStop(1, beam.color);
    const glint = ctx.createLinearGradient(-80, 0, 1090, 0);
    glint.addColorStop(0, beam.color);
    glint.addColorStop(.19, silver);
    glint.addColorStop(.42, beam.color+'bf');
    glint.addColorStop(.75, silver);
    glint.addColorStop(.94, beam.color);
    glint.addColorStop(1, silver);
    return { wash, glint };
  }

  // Each cross-section rolls about the local tangent. The incidence points stay on the glass face.
  function section(beam, channel, phase) {
    return beam.curve.map(({ x, y, nx, ny }, i, curve) => {
      const t = i / (curve.length - 1);
      const lag = 7.1*t + channel*1.38;
      const drift = (1 - t) * (11*Math.sin(phase-lag) + 3*Math.sin(2*phase+lag));
      const roll = .72 + .94*Math.sin(lag) + .20*Math.sin(phase+lag);
      const radius = 10 + beam.radius * (1 - t)**.58;
      const breadth = radius * Math.cos(roll), depth = radius * Math.sin(roll);
      return {
        x: x + nx*drift, y: y + ny*drift,
        ax: nx*breadth + ny*depth*.48, ay: ny*breadth - nx*depth*.48,
        bx: nx*depth*.36, by: ny*depth*.36
      };
    });
  }

  function vertex(ctx, p, f, first) {
    const arch = 1 - f*f;
    const x = p.x + f*p.ax + arch*p.bx, y = p.y + f*p.ay + arch*p.by;
    if (first) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }

  function strip(ctx, frames, start, end, low, high, fill, opacity) {
    ctx.beginPath();
    for (let i = start; i <= end; i++) vertex(ctx, frames[i], low, i === start);
    for (let i = end; i >= start; i--) vertex(ctx, frames[i], high, false);
    ctx.closePath();
    ctx.globalAlpha = opacity;
    ctx.fillStyle = fill;
    ctx.fill();
  }

  function sheet(ctx, frames, start, end, beam, material, phase) {
    strip(ctx, frames, start, end, -1, 1, material.wash, .34);
    strip(ctx, frames, start, end, -.97, -.79, material.glint, .28);
    strip(ctx, frames, start, end, -.56, -.19, beam.color+'55', .26);
    strip(ctx, frames, start, end, -.10, .55, material.wash, .30);
    const crest = .64 + .10*Math.sin(phase);
    strip(ctx, frames, start, end, crest-.07, crest+.12, material.glint, .40);
    strip(ctx, frames, start, end, crest+.01, crest+.045, silver, .65);
    strip(ctx, frames, start, end, .90, 1, material.glint, .46);
    // Longitudinal optical striae follow the curvature through both depth passes.
    for (let j = 0; j <= 18; j++) {
      const f = -1 + 2*j/18;
      ctx.beginPath();
      for (let i = start; i <= end; i++) vertex(ctx, frames[i], f, i === start);
      const edge = j === 0 || j === 18;
      ctx.lineWidth = edge ? 1.55 : .7;
      ctx.globalAlpha = edge ? .77 : .12 + .10*Math.cos(j*1.8)**2;
      ctx.strokeStyle = material.glint;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  function polygon(ctx, points, fill, stroke, width = 1) {
    ctx.beginPath();
    points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.closePath();
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width;
      ctx.stroke();
    }
  }

  function line(ctx, a, b, color, width = 1) {
    ctx.beginPath();
    ctx.moveTo(...a);
    ctx.lineTo(...b);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }

  const stations = [[1160,618,36,54],[1238,660,46,79],[1341,688,50,90],
    [1451,708,55,72],[1571,673,63,82],[1691,623,47,59]];
  const inlets = [0, 1, 3, 2].map(i => beams[i]);
  const outer = [inlets.map(beam => beam.path.at(-1)), ...stations.map(([x,y,w,h]) =>
    [[x+13,y-h],[x+w,y-.23*h],[x-12,y+h],[x-w,y+.05*h]])];
  const inner = outer.map(ring => {
    const x = ring.reduce((sum, p) => sum + p[0], 0) / 4;
    const y = ring.reduce((sum, p) => sum + p[1], 0) / 4;
    return ring.map(([u,v]) => [x + (u-x)*.53, y + (v-y)*.53]);
  });

  function pulse(ctx, sections, lane, phase) {
    const beam = inlets[lane];
    const t = (phase/turn*3 + .23*lane) % 1;
    const count = sections.length-1, head = t*count;
    const at = u => {
      const index = Math.min(count-1, Math.floor(u)), f = u-index;
      const a = sections[index][lane], b = sections[index+1][lane];
      return [a[0]+(b[0]-a[0])*f, a[1]+(b[1]-a[1])*f];
    };
    ctx.globalAlpha = Math.min(1, t*22, (1-t)*22);
    const tail = Math.max(0, head-.36), p = at(head);
    const path = new Path2D();
    path.moveTo(...at(tail));
    for (let k = Math.floor(tail)+1; k <= head; k++) path.lineTo(...sections[k][lane]);
    path.lineTo(...p);
    ctx.strokeStyle = beam.color + '40';
    ctx.lineWidth = 7;
    ctx.stroke(path);
    ctx.strokeStyle = silver;
    ctx.lineWidth = 2;
    ctx.stroke(path);
    ctx.fillStyle = silver;
    ctx.fillRect(p[0]-2, p[1]-2, 4, 4);
    ctx.globalAlpha = 1;
  }

  function truss(ctx, phase) {
    for (const [layer, rings] of [inner, outer].entries()) {
      for (let i = 1; i < rings.length; i++) {
        const near = rings[i-1], far = rings[i];
        for (let j = 0; j < 4; j++) {
          const next = (j+1)%4, beam = inlets[j];
          const alpha = layer ? '8a' : '4b';
          polygon(ctx, [near[j], far[j], far[next]], layer && (j+i)%3 === 0 ? beam.color+'12' : null);
          line(ctx, near[j], far[j], beam.color+alpha, layer ? 1.55 : .8);
          line(ctx, near[j], far[next], beam.color+(layer ? '60' : '24'), .8);
        }
        polygon(ctx, far, null, layer ? silver+'80' : '#B8A4FF40', layer ? 1.15 : .8);
      }
      for (let j = 0; j < 4; j++) pulse(ctx, rings, j, phase + (layer ? 0 : turn*.12));
    }
    for (const ring of outer.slice(1)) {
      for (const [j, [x, y]] of ring.entries()) {
        ctx.fillStyle = inlets[j].color;
        ctx.fillRect(x-1.2,y-1.2,2.4,2.4);
      }
    }
  }

  function crystalFace(ctx, phase) {
    const a = [1138,414], b = [1188,500], c = [1008,778], d = [945,686];
    const coating = ctx.createLinearGradient(991,530,1130,615);
    coating.addColorStop(0,'#58B8FF0d');
    coating.addColorStop(.36,'#E6EEFF29');
    coating.addColorStop(.44,'#8C6BFF33');
    coating.addColorStop(.82,'#668DFF16');
    coating.addColorStop(1,'#B8A4FF2c');
    polygon(ctx,[a,b,c,d],coating,'#E6EEFFa4',1.25);
    polygon(ctx,[a,[1147,421],[1196,506],b],'#B8A4FF2e','#E6EEFFbf');
    polygon(ctx,[b,[1196,506],[1016,785],c],'#668DFF1d','#E6EEFF80');
    line(ctx,d,a,'#E6EEFFbe',1.85);
    line(ctx,[948,685],[1141,414],'#668DFF8c',1.3);
    line(ctx,d,b,'#58B8FF4c');
    line(ctx,a,c,'#E6EEFF30');
    for (const beam of beams) {
      const [x,y] = beam.path.at(-1);
      const glow = ctx.createRadialGradient(x,y,0,x,y,30);
      glow.addColorStop(0,silver+'bf');
      glow.addColorStop(.16,beam.color+'55');
      glow.addColorStop(1,beam.color+'00');
      ctx.fillStyle = glow;
      ctx.fillRect(x-30,y-30,60,60);
      const reach = 7+2*Math.cos(phase+y);
      line(ctx,[x-reach,y+reach*1.4],[x+reach,y-reach*1.4],silver,1.7);
    }
  }

  function shard(ctx, x, y, size, angle, beam) {
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(angle);
    const a=[0,-size], b=[size*.28,-size*.13], c=[0,size], d=[-size*.28,size*.13];
    polygon(ctx,[a,b,c,d],beam.color+'24',silver+'ba');
    polygon(ctx,[a,b,c,[size*.07,0]],silver+'50');
    line(ctx,a,[size*.07,0],silver+'a0');
    ctx.restore();
  }

  const materials = new WeakMap();
  let lastPhase, frames;
  return function drawRibbon(ctx, phase, front) {
    if (phase !== lastPhase) {
      frames = beams.map((beam,i) => section(beam,i,phase));
      lastPhase = phase;
    }
    if (!materials.has(ctx)) materials.set(ctx, beams.map(beam => glassMaterial(ctx, beam)));
    const inks = materials.get(ctx);
    ctx.save();
    ctx.lineJoin = 'round';
    for (const [i, beam] of beams.entries()) {
      if (front && !beam.split) continue;
      const span = frames[i], start = front ? beam.split : 0;
      const end = (front ? undefined : beam.split) ?? span.length-1;
      sheet(ctx,span,start,end,beam,inks[i],phase);
      if (!front) {
        const anchor = span[9];
        const x = anchor.x, y = anchor.y - Math.abs(anchor.ay) - 13;
        line(ctx,[x-15,y+3],[x-6,y+3],beam.color);
        ctx.fillStyle = silver;
        ctx.font = 'bold 12px Consolas, monospace';
        ctx.fillText(beam.label,x,y+7);
      }
    }
    if (front) {
      for (const [i, index, offset, size] of [
        [3,33,3,31],[3,39,-37,6],[2,57,-5,37],[2,61,31,8],
        [2,55,-42,5],[3,43,43,8],[2,66,-24,7],[3,29,32,5]
      ]) {
        const p = frames[i][index], drift = Math.sin(phase+index);
        shard(ctx,p.x+drift*5,p.y+offset+5*Math.cos(phase+index),size,.56+drift*.17,beams[i]);
      }
    } else {
      truss(ctx, phase);
      crystalFace(ctx, phase);
    }
    ctx.restore();
  };
})();
