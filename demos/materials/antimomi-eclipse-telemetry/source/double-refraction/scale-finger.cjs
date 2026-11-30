const {execFileSync} = require('node:child_process');
const path = require('node:path');

const textureWidth = 1536, textureHeight = 1024;
const size = 580, left = 90, top = 120;
const pivotX = 73, pivotY = 324, scale = 1.20;
const clamp = value => Math.max(0, Math.min(1, value));

function decode(name, format) {
  return execFileSync('magick', [path.join(__dirname,name), '-depth','8',format+':-'], {
    maxBuffer: textureWidth * textureHeight * 6, windowsHide: true
  });
}

const texture = decode('gemini-hand.webp','rgba');
const finger = decode('little-finger.png','gray');
const shadow = decode('contact-shadow.png','gray');
const ring = decode('ring-finger.png','gray');
const crop = Buffer.alloc(size * size * 4);
for (let y=0; y<size; y++) {
  const start = ((top+y)*textureWidth + left)*4;
  texture.copy(crop, y*size*4, start, start+size*4);
}

// The cast shadow extends below the digit. Its upper edge follows the ink outline.
for (let x=0; x<size; x++) {
  let bottom = -1;
  for (let y=274; y<=427; y++) if (finger[y*size+x]>127) bottom=y;
  for (let y=0; y<size; y++) {
    if (bottom<0 || y<bottom-1) shadow[y*size+x]=finger[y*size+x];
  }
}

// Continue the surrounding palm colour into the narrow strip uncovered by the scale.
const restored = new Float32Array(size*size*3);
const hole = new Uint8Array(size*size), interior = [];
for (let i=0; i<hole.length; i++) {
  const alpha = Math.max(finger[i],shadow[i])*(1-ring[i]/255)/255;
  if (alpha>.012) { hole[i]=1; interior.push(i); }
  for (let c=0; c<3; c++) restored[3*i+c]=hole[i] ? [218,171,184][c] : crop[4*i+c];
}
for (let pass=0; pass<850; pass++) {
  const reverse=pass%2;
  for (let k=0; k<interior.length; k++) {
    const i=interior[reverse ? interior.length-1-k : k];
    for (let c=0; c<3; c++) {
      const j=3*i+c;
      restored[j]=.25*(restored[j-3]+restored[j+3]+restored[j-size*3]+restored[j+size*3]);
    }
  }
}

function palmCoverage(x,y) {
  if (x<=147 || y<=390) return 1;
  let skin=1;
  for (let dy=0; dy<=4; dy++) for (let dx=-2; dx<=2; dx++) {
    const j=((y+dy)*size+x+dx)*4;
    skin=Math.min(skin,crop[j+3]/255,clamp((crop[j]-crop[j+2]-2)/9));
  }
  return skin;
}

const output=Buffer.from(texture);
for (let y=275; y<440; y++) for (let x=28; x<251; x++) {
  const i=y*size+x, src=i*4, dst=((y+top)*textureWidth+x+left)*4;
  const blend=clamp((x-54)/23);
  const root=blend*blend*(3-2*blend);
  if (!root) continue;

  // Inverse similarity transform, easing into the unbroken skin at the finger root.
  const sx=x+(pivotX+(x-pivotX)/scale-x)*root;
  const sy=y+(pivotY+(y-pivotY)/scale-y)*root;
  const ix=Math.floor(sx), iy=Math.floor(sy), dx=sx-ix, dy=sy-iy;
  const neighbours=[iy*size+ix,iy*size+ix+1,(iy+1)*size+ix,(iy+1)*size+ix+1];
  const weights=[(1-dx)*(1-dy),dx*(1-dy),(1-dx)*dy,dx*dy];
  const color=[0,0,0];
  let fingerMask=0, shadowMask=0, sampleAlpha=0;
  for (let k=0; k<4; k++) {
    const q=neighbours[k], w=weights[k];
    fingerMask+=finger[q]*w/255;
    shadowMask+=shadow[q]*w/255;
    sampleAlpha+=crop[q*4+3]*w/255;
    for (let c=0; c<3; c++) color[c]+=crop[q*4+c]*w;
  }
  shadowMask=Math.max(fingerMask,shadowMask*palmCoverage(x,y));
  const protect=ring[i]/255;
  const oldMask=Math.max(finger[i],shadow[i])/255*(1-protect)*root;
  if (!oldMask && !shadowMask) continue;

  const alpha=crop[src+3]/255, coverage=Math.max(alpha,fingerMask*sampleAlpha);
  const paint=coverage ? Math.min(1,fingerMask*sampleAlpha/coverage) : 0;
  for (let c=0; c<3; c++) {
    let base=crop[src+c];
    if (hole[i]) base+=(restored[3*i+c]-base)*oldMask;
    base+=(color[c]-base)*Math.max(0,shadowMask-fingerMask);
    const value=base+(color[c]-base)*paint;
    output[dst+c]=Math.max(0,Math.min(255,Math.round(value+(crop[src+c]-value)*protect)));
  }
  output[dst+3]=Math.round(255*(coverage+(alpha-coverage)*protect));
}

execFileSync('magick', [
  '-size',textureWidth+'x'+textureHeight,'-depth','8','rgba:-',
  '-define','webp:lossless=true','-define','webp:exact=true',
  path.join(__dirname,'../../demo/double-refraction/assets/gemini.webp')
], {input:output, windowsHide:true});
