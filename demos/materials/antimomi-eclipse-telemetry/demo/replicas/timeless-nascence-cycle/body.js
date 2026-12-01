const tau = 2*Math.PI;
const radians = Math.PI/180;

function rotation(x, y, degrees, dx = 0, dy = 0) {
  const a = degrees*radians, c = Math.cos(a), s = Math.sin(a);
  return [c,s,x+dx-c*x+s*y,y+dy-s*x-c*y];
}

function child(parent, x, y, degrees) {
  const [a,b,tx,ty] = parent, [c,s,u,v] = rotation(x,y,degrees);
  return [a*c-b*s,b*c+a*s,a*u-b*v+tx,b*u+a*v+ty];
}

export function bodyMotion(phase) {
  const a = 2*tau*phase, c = Math.cos(a), s = Math.sin(a), cc = Math.cos(2*a), ss = Math.sin(2*a);
  const body = rotation(757,660,.34-.3*c+.07*s,.7*s,13.2-13*c+.56*s);
  const head = rotation(481,447,.14-.52*c+.67*s+.17*cc,1.8-2.34*c+2.98*s+.26*cc-.56*ss,
    12.94-11.64*c-1.17*s-.24*cc);
  const hand = rotation(214,800,.86-1.88*c+1.17*s+.82*cc-.39*ss,-.62+2.01*c-.97*s-.86*cc+.43*ss,
    10.46-6.61*c-3.93*s-3.07*cc+1.39*ss);
  const shoulder = [568,649], wrist = [329,793];
  const dx = hand[0]*wrist[0]-hand[1]*wrist[1]+hand[2]-(body[0]*shoulder[0]-body[1]*shoulder[1]+body[2]);
  const dy = hand[1]*wrist[0]+hand[0]*wrist[1]+hand[3]-(body[1]*shoulder[0]+body[0]*shoulder[1]+body[3]);
  const forearmTurn = (Math.atan2(dy,dx)-Math.atan2(wrist[1]-shoulder[1],wrist[0]-shoulder[0])
    -Math.atan2(body[1],body[0]))/radians;
  const forearm = child(body,...shoulder,forearmTurn);
  const sleeve = child(forearm,370,771,4.3-5.4*Math.cos(2*a-.57));
  const sleeveEnd = child(sleeve,430,902,8.4-11.7*Math.cos(2*a-.94));
  const skirt = child(body,824,641,1.05-1.25*Math.cos(2*a-.16));
  const skirtEdge = child(skirt,991,662,1.9-2.45*Math.cos(2*a-.49));
  const bow = child(body,681,536,1.7-2.2*cc+1.55*ss);
  const bowTip = child(bow,760,520,2.4-2.9*Math.cos(2*a-.32)+2.8*Math.sin(2*a-.32));
  return {body,head,hand, bones:[body,head,hand,forearm,sleeve,sleeveEnd,skirt,skirtEdge,bow,bowTip]};
}

function smooth(lo,hi,x) {
  const u = Math.min(1,Math.max(0,(x-lo)/(hi-lo)));
  return u*u*(3-2*u);
}

// These outlines identify material on the coat plate at bind time.
// The face and the raised hand in front of it travel together.
const face = [[210,98],[693,95],[719,283],[705,327],[726,358],[729,397],[710,414],
  [699,465],[632,477],[589,512],[574,532],[503,555],[468,571],[386,574],[298,548],[216,508]];
const sleeve = [[255,689],[365,664],[476,626],[556,630],[629,678],[676,751],[692,813],
  [638,887],[605,993],[548,1086],[256,1086],[238,960]];

function signedDistance(x,y,polygon) {
  let inside = false, dist = Infinity;
  for (let i=0,j=polygon.length-1; i<polygon.length; j=i++) {
    const [ax,ay]=polygon[j], [bx,by]=polygon[i];
    if ((ay>y)!==(by>y) && x<(bx-ax)*(y-ay)/(by-ay)+ax) inside=!inside;
    const dx=bx-ax, dy=by-ay;
    const t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy)));
    dist=Math.min(dist,Math.hypot(x-ax-t*dx,y-ay-t*dy));
  }
  return inside ? dist : -dist;
}

function boneWeights(name,x,y) {
  if (name === 'hand') return [[2,1]];
  if (name === 'skirt') {
    const root=smooth(28,187,Math.hypot(x-824,y-641));
    const edge=smooth(148,320,Math.hypot(x-824,y-641));
    return [[0,1-root],[6,root*(1-edge)],[7,root*edge]];
  }
  if (name === 'bow') {
    const along = Math.hypot(x-681,y-536);
    const root=smooth(7,54,along), tip=smooth(65,174,along);
    return [[0,1-root],[8,root*(1-tip)],[9,root*tip]];
  }
  const skull=smooth(-15,15,signedDistance(x,y,face));
  if (skull>0) return [[0,1-skull],[1,skull]];
  const arm=smooth(-18,18,signedDistance(x,y,sleeve))*smooth(0,202,(568-x)*.73+(y-649)*.68);
  const drop=(x-370)*.27+(y-771)*.96;
  const fold=smooth(-7,135,drop), end=smooth(105,269,drop);
  return [[0,1-arm],[3,arm*(1-fold)],[4,arm*fold*(1-end)],[5,arm*fold*end]];
}

const plates = [
  ['coat',196,90,1020,998,0,0,26],
  ['skirt',763,384,481,524,1028,0,26],
  ['bow',675,397,217,219,1028,530,20],
  ['hand',10,668,417,396,0,1006,29],
];

function bodyPlate(image,pixels,plate) {
  const [name,left,top,width,height,ax,ay,step]=plate;
  const cols=Math.ceil(width/step), rows=Math.ceil(height/step);
  const rest=[], uv=[], indices=[], skins=[], ids=new Map();
  function vertex(col,row) {
    const key=row*(cols+1)+col;
    if (ids.has(key)) return ids.get(key);
    const sx=Math.min(width,col*step), sy=Math.min(height,row*step);
    const x=left+sx, y=top+sy, id=rest.length/2;
    ids.set(key,id);
    rest.push(x,y);
    uv.push((ax+sx)/image.width,(ay+sy)/image.height);
    skins.push(boneWeights(name,x,y).filter(([,weight])=>weight>0));
    return id;
  }
  for (let row=0; row<rows; row++) {
    for (let col=0; col<cols; col++) {
      let covered=false;
      const x0=ax+col*step, y0=ay+row*step;
      const x1=Math.min(ax+width,x0+step), y1=Math.min(ay+height,y0+step);
      for (let y=y0; y<y1 && !covered; y++) {
        for (let x=x0; x<x1; x++) {
          if (pixels[4*(y*image.width+x)+3]) { covered=true; break; }
        }
      }
      if (!covered) continue;
      const a=vertex(col,row), b=vertex(col+1,row), c=vertex(col+1,row+1), d=vertex(col,row+1);
      indices.push(a,b,d,b,c,d);
    }
  }
  const xy=Float32Array.from(rest);
  return {name,image,rest:xy,uv:Float32Array.from(uv),indices:Uint16Array.from(indices),
    deform(phase,motion,out) {
      for (let i=0;i<skins.length;i++) {
        const x=xy[2*i], y=xy[2*i+1];
        let dx=0,dy=0;
        for (const [bone,w] of skins[i]) {
          const [c,s,tx,ty]=motion.bones[bone];
          dx+=w*(c*x-s*y+tx);
          dy+=w*(s*x+c*y+ty);
        }
        out[2*i]=dx; out[2*i+1]=dy;
      }
    }
  };
}

export async function buildBody() {
  const image = new Image();
  image.src = new URL('./assets/character.png',import.meta.url).href;
  await image.decode();
  const ctx=new OffscreenCanvas(image.width,image.height).getContext('2d');
  ctx.drawImage(image,0,0);
  const pixels=ctx.getImageData(0,0,image.width,image.height).data;
  return plates.map(plate=>bodyPlate(image,pixels,plate));
}
