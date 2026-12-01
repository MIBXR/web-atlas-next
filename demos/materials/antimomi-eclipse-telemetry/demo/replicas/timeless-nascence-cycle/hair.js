// Dimensions and pivots use the 1920 × 1080 bind pose; UVs address one transparent strand atlas.
const locks = [
  { tile:[370,120,172,106,0], root:[404,218], axis:[102,-72], length:144,
    shoulder:58, arc:.70, up:.82, down:2.31, delay:.13, dwell:1.22, plane:'behind' },
  { tile:[463,190,204,91,110], root:[473,201], axis:[170,51], length:180,
    shoulder:74, arc:.50, up:.64, down:1.91, delay:.14, dwell:1.14,
    tip:[2,-3,-8,-11,-15,-18,-18,-25,-31,-17], plane:'behind' },
  { tile:[503,231,209,116,205], root:[523,249], axis:[170,64], length:195,
    shoulder:81, arc:.42, up:.69, down:2.02, delay:.12, dwell:2.2,
    tip:[0,-1,-11,-21,-25,-27,-12,-3,4,8], plane:'front' },
];

// Distal tangents are measured against the head at quarter-second intervals.
function endTangent(seconds, values) {
  const point = 4*seconds, base = Math.floor(point), t = point-base;
  const at = j => values[(base+j+values.length)%values.length];
  const a = at(-1), b = at(0), c = at(1), d = at(2);
  return (b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*b-3*c+d-a))))*Math.PI/180;
}

function lift(seconds, lock) {
  const period = 2.5;
  const t = ((seconds - lock.up) % period + period) % period;
  const falling = lock.down - lock.up;
  const angle = t < falling ? Math.PI*t/falling : Math.PI*(1+(t-falling)/(period-falling));
  return ((1+Math.cos(angle))*.5)**lock.dwell;
}

function strand(image, lock) {
  const [x0,y0,w,h,atlasY] = lock.tile;
  const [rootX,rootY] = lock.root;
  const axisLength = Math.hypot(...lock.axis);
  const tx = lock.axis[0]/axisLength, ty = lock.axis[1]/axisLength;
  const cols = Math.ceil(w/9)+1, rows = Math.ceil(h/9)+1;
  const rest = new Float32Array(cols*rows*2), uv = new Float32Array(rest.length);
  const binding = new Float32Array(rest.length);
  const indices = [];
  for (let row=0; row<rows; row++) {
    for (let col=0; col<cols; col++) {
      const i = row*cols+col, u = w*col/(cols-1), v = h*row/(rows-1);
      const x = x0+u, y = y0+v;
      rest.set([x,y],2*i);
      uv.set([u/image.width,(atlasY+v)/image.height],2*i);
      binding.set([(x-rootX)*tx+(y-rootY)*ty, (y-rootY)*tx-(x-rootX)*ty],2*i);
      if (col+1<cols && row+1<rows) indices.push(i,i+cols,i+1, i+1,i+cols,i+cols+1);
    }
  }

  const segments = 32, step = lock.length/segments;
  const spineX = new Float64Array(segments+1), spineY = new Float64Array(segments+1);
  const tangentX = new Float64Array(segments+1), tangentY = new Float64Array(segments+1);
  const flexibility = new Float64Array(segments+1), lag = new Float64Array(segments+1);
  const neutral = new Float64Array(segments+1);
  const distal = new Float64Array(segments+1);
  for (let i=0;i<=segments;i++) {
    const s = Math.min(1,i*step/lock.shoulder);
    flexibility[i] = lock.arc*s*s*(3-2*s);
    lag[i] = lock.delay*i/segments;
    neutral[i] = lift(.1-lag[i],lock);
    const u = Math.min(1,Math.max(0,(i/segments-.59)/.36));
    distal[i] = lock.tip ? u*u*(3-2*u) : 0;
  }

  function deform(phase,motion,out) {
    const [c,s,dx,dy] = motion.head;
    const tip = lock.tip ? endTangent(phase*10,lock.tip)-endTangent(.1,lock.tip) : 0;
    spineX[0] = rootX;
    spineY[0] = rootY;
    for (let i=0;i<=segments;i++) {
      const shaft = flexibility[i]*(neutral[i]-lift(phase*10-lag[i],lock));
      const turn = shaft+(tip-shaft)*distal[i];
      const co = Math.cos(turn), si = Math.sin(turn);
      tangentX[i] = co*tx-si*ty;
      tangentY[i] = si*tx+co*ty;
      if (i === 0) continue;
      const mx = tangentX[i-1]+tangentX[i], my = tangentY[i-1]+tangentY[i];
      const distance = step/Math.hypot(mx,my);
      spineX[i] = spineX[i-1]+mx*distance;
      spineY[i] = spineY[i-1]+my*distance;
    }

    for (let j=0;j<rest.length;j+=2) {
      const along = binding[j], across = binding[j+1];
      const station = Math.max(0,Math.min(segments,along/step));
      const i = Math.min(segments-1,Math.floor(station)), f = station-i;
      const ax = tangentX[i]+f*(tangentX[i+1]-tangentX[i]);
      const ay = tangentY[i]+f*(tangentY[i+1]-tangentY[i]);
      const hyp = Math.hypot(ax,ay);
      const extra = along-station*step;
      const x = spineX[i]+f*(spineX[i+1]-spineX[i])+(extra*ax-across*ay)/hyp;
      const y = spineY[i]+f*(spineY[i+1]-spineY[i])+(extra*ay+across*ax)/hyp;
      out[j] = c*x-s*y+dx;
      out[j+1] = s*x+c*y+dy;
    }
  }
  return {image,rest,uv,indices:new Uint16Array(indices),deform,plane:lock.plane};
}

export async function buildHair() {
  const image = new Image();
  image.src = new URL('./assets/hair-strands.png',import.meta.url).href;
  await image.decode();
  return locks.map(lock => strand(image,lock));
}
