const [preparePose, drawPose] = (() => {
  // Shoe centre, shoe rotation and knee displacement at the nine reference poses.
  const rearLeg = [
    [0,0,0,0,0], [-4,-2,2,-3,0], [-16,12,-2,-5,9],
    [-34,52,-14,-9,20], [-42,102,-28,-10,24], [-36,136,-40,-2,22],
    [-34,108,-32,5,19], [-24,60,-20,7,11], [-10,16,-6,5,4]
  ];
  const frontLeg = [
    [0,0,0,0,0], [14,27,-8,-5,1], [26,44,-16,-8,4],
    [6,12,-4,-3,2], [-28,-60,18,7,-5], [-34,-120,32,7,-6],
    [-34,-105,30,8,-4], [-28,-66,18,5,-4], [-12,-21,8,2,-1]
  ];
  // Cuff, lower hand, eyes and thumb displacement, followed by the raised palm angle.
  const upperBody = [
    [0,0,0,0,0,0,0,0,0], [0,-6,12,1,-1,-3,0,-2,-2],
    [2,-16,30,2,0,-6,5,-15,-1], [10,-24,47,4,1,-8,13,-38,5],
    [16,-26,56,5,3,-6,23,-54,15], [16,-20,55,10,5,0,28,-55,22],
    [15,-12,40,11,6,3,24,-47,22], [8,-8,18,6,6,3,14,-30,13],
    [1,-2,4,1,2,1,5,-17,3]
  ];
  const left = 140, top = 190, width = 884, height = 720;
  let character, composite, layers;

  function interpolate(samples, phase) {
    const n = samples.length, f = phase*n, k = Math.floor(f), t = f-k;
    const at = i => samples[((i % n) + n) % n];
    const a = at(k - 1), b = at(k), c = at(k + 1), d = at(k + 2);
    return b.map((v,i) => v + .5*t*(c[i]-a[i] + t*(2*a[i]-5*v+4*c[i]-d[i]
      + t*(3*v-3*c[i]+d[i]-a[i]))));
  }

  function smooth(lo, hi, v) {
    const u = Math.max(0, Math.min(1, (v-lo)/(hi-lo)));
    return u*u*(3-2*u);
  }

  function canvas(w,h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c.getContext('2d');
  }

  function createLayer(rear, path) {
    const texture = canvas(width,height);
    texture.translate(-left,-top);
    texture.drawImage(character,left,top);
    texture.globalCompositeOperation = rear ? 'destination-in' : 'destination-out';
    texture.fill(path);
    const vertices = [], triangles = [], cache = new Map();
    function vertex(x,y) {
      const key = x+y*2048;
      if (!cache.has(key)) {
        cache.set(key,vertices.length);
        vertices.push([x,y]);
      }
      return cache.get(key);
    }
    const rows = rear ? [
      [240,245,324], [293,245,347], [342,245,434], [388,272,504],
      [434,377,562], [482,447,562], [542,504,562]
    ] : [
      [190,722,1024], [221,420,1024], [275,420,1024], [327,466,1024],
      [381,466,1024], [433,350,1024], [487,250,994], [541,140,994],
      [595,140,994], [649,140,994], [683,483,970], [737,483,970],
      [791,511,970], [845,633,970], [910,633,970]
    ];
    for (let row=0; row<rows.length-1; row++) {
      const [y,lo,hi] = rows[row], [bottom,nextLo,nextHi] = rows[row+1];
      const start = Math.floor((Math.min(lo,nextLo)-left)/36)*36+left;
      const end = Math.max(hi,nextHi);
      for (let x=start; x<end; x+=36) {
        const right = x+36;
        const a=vertex(x,y), b=vertex(right,y), c=vertex(right,bottom), d=vertex(x,bottom);
        triangles.push([a,b,d],[c,d,b]);
      }
    }
    return {rear,texture:texture.canvas,vertices,triangles};
  }

  function prepare(image) {
    character = image;
    const cut = new Path2D('M221 183H353L401 330L467 345L495 393L548 439L556 465Q535 486 523 535Q481 482 440 462Q428 451 397 455L349 470L221 484Z');
    layers = [createLayer(true,cut),createLayer(false,cut)];
    composite = canvas(950,792);
  }

  function legPosition(x,y,rear,pose) {
    const [dx,dy,degrees,kdx,kdy] = pose;
    const shoeX=rear?282:234, shoeY=rear?316:621;
    const kneeX=rear?411:401, kneeY=rear?414:510;
    const ankleX=rear?298:265, ankleY=rear?348:607;
    const angle=degrees*Math.PI/180, cs=Math.cos(angle), sn=Math.sin(angle);
    const footX=shoeX+dx+cs*(x-shoeX)-sn*(y-shoeY);
    const footY=shoeY+dy+sn*(x-shoeX)+cs*(y-shoeY);
    const ax=ankleX-kneeX, ay=ankleY-kneeY;
    const bx=shoeX+dx+cs*(ankleX-shoeX)-sn*(ankleY-shoeY)-kneeX-kdx;
    const by=shoeY+dy+sn*(ankleX-shoeX)+cs*(ankleY-shoeY)-kneeY-kdy;
    const dot=(bx*ax+by*ay)/(ax*ax+ay*ay), cross=(by*ax-bx*ay)/(ax*ax+ay*ay);
    const calfX=kneeX+kdx+dot*(x-kneeX)-cross*(y-kneeY);
    const calfY=kneeY+kdy+cross*(x-kneeX)+dot*(y-kneeY);
    const shin=smooth(ankleX-4,ankleX+42,x);
    const thigh=smooth(kneeX-15,kneeX+40,x);
    const root=1-smooth(kneeX,548,x);
    const wx=footX+(calfX-footX)*shin, wy=footY+(calfY-footY)*shin;
    return [wx+(x+kdx*root-wx)*thigh, wy+(y+kdy*root-wy)*thigh];
  }

  function bodyPosition(x,y,pose) {
    const [cx,cy,hx,hy,ex,ey,tx,ty,degrees]=pose;
    const arm=(1-smooth(650,785,x))*(1-smooth(400,471,y));
    const angle=-cy/169, c=Math.cos(angle), s=Math.sin(angle);
    const px=x-748, py=y-420;
    const neck=smooth(697,800,x)*(1-smooth(422,590,y));
    const sleeve=smooth(570,808,y)*smooth(655,757,x)*(1-.79*smooth(866,947,x));
    const dx=arm*(px*(c-1)-py*s+cx+160*(c-1)-140*s)+ex*neck+hx*sleeve;
    const dy=arm*(px*s+py*(c-1))+ey*neck+hy*sleeve;
    const palm=(1-smooth(501,579,x))*(1-smooth(341,410,y));
    const angleHand=degrees*Math.PI/180;
    const handX=tx+(x-439)*(Math.cos(angleHand)-1)-(y-311)*Math.sin(angleHand);
    const handY=ty+(x-439)*Math.sin(angleHand)+(y-311)*(Math.cos(angleHand)-1);
    return [x+dx+palm*(handX-dx),y+dy+palm*(handY-dy)];
  }

  function triangle(ctx,layer,points,indices) {
    const [i,j,k]=indices, [a,b,c]=[points[i],points[j],points[k]];
    const [x,y]=layer.vertices[i], w=layer.vertices[j][0]-x, h=layer.vertices[k][1]-y;
    const xx=(b[0]-a[0])/w, yx=(b[1]-a[1])/w;
    const xy=(c[0]-a[0])/h, yy=(c[1]-a[1])/h;
    const mx=(a[0]+b[0]+c[0])/3, my=(a[1]+b[1]+c[1])/3;
    ctx.save();
    ctx.beginPath();
    for (const [index,p] of [a,b,c].entries()) {
      const scale = 1 + 1.35/Math.hypot(p[0]-mx,p[1]-my);
      const vx=mx+(p[0]-mx)*scale, vy=my+(p[1]-my)*scale;
      if (index===0) ctx.moveTo(vx,vy);
      else ctx.lineTo(vx,vy);
    }
    ctx.closePath();
    ctx.clip();
    ctx.transform(xx,yx,xy,yy,a[0]-xx*x-xy*y,a[1]-yx*x-yy*y);
    const sx=Math.min(x,x+w)-2, sy=Math.min(y,y+h)-2;
    ctx.drawImage(layer.texture,sx-left,sy-top,Math.abs(w)+4,Math.abs(h)+4,
      sx,sy,Math.abs(w)+4,Math.abs(h)+4);
    ctx.restore();
  }

  function draw(ctx, phase, showMesh = false) {
    ctx.save();
    ctx.shadowColor='rgba(55,66,95,.21)';
    ctx.shadowBlur=11;
    ctx.shadowOffsetX=4;
    ctx.shadowOffsetY=8;
    const meshPoints = [];
    if (phase===0 && !showMesh) {
      ctx.drawImage(character,left,top);
    } else {
      const back=interpolate(rearLeg,phase), front=interpolate(frontLeg,phase);
      const upper=interpolate(upperBody,phase);
      composite.setTransform(1,0,0,1,-96,-140);
      composite.clearRect(96,140,950,792);
      for (const layer of layers) {
        const points=layer.vertices.map(([x,y]) => {
          if (layer.rear) return legPosition(x,y,true,back);
          if (x<550 && y>=433) return legPosition(x,y,false,front);
          return bodyPosition(x,y,upper);
        });
        for (const tri of layer.triangles) triangle(composite,layer,points,tri);
        if (showMesh) meshPoints.push({ rear: layer.rear, triangles: layer.triangles, points });
      }
      ctx.drawImage(composite.canvas,96,140);
    }
    ctx.restore();
    if (showMesh) {
      ctx.save();
      ctx.lineWidth = 0.9;
      for (const item of meshPoints) {
        ctx.strokeStyle = item.rear ? 'rgba(236, 72, 153, 0.72)' : 'rgba(14, 165, 233, 0.72)';
        ctx.beginPath();
        for (const [i, j, k] of item.triangles) {
          const a = item.points[i], b = item.points[j], c = item.points[k];
          ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.closePath();
        }
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  return [prepare,draw];
})();
