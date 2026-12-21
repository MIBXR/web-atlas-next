// Frame at the surface, entry point, descent speed in air, refracted slope,
// speed in water, extinction depth and optional air slope, in a 60 Hz score.
const showers = [
  [-81,234,522,4.8,-.15,4.4,820],
  [-59,506,452,5.4, .22,6.2,817],
  [-40,306,548,5.1,-.07,3.5,762],
  [-22, 96,545,4.7,-.25,3.8,771],
  [  1,427,531,4.8, .04,3.5,775],
  [ 22,176,522,4.9,-.22,3.7,770],
  [ 44,566,428,6.43,.173,6.1,818],
  [ 77,364,541,5.0, .004,4.9,709],
  [ 89,643,534,5.35,.35,3.6,747],
  [112,295,442,5.30,-.01,5.63,815],
  [148,493,528,4.85,.17,4.8,792],
  [161,235,446,5.26,-.158,6.35,823],
  [179,427,452,5.48,.09,5.43,816],
  [197,136,427,4.43,-.27,4.98,762,-.05],
  [230,378,501,5.33,.049,4.86,790],
  [240,636,539,5.32,.31,3.87,763],
  [264,169,429,5.48,-.234,6.13,838],
  [279,559,495,5.31,.26,4.9,790],
  [299,311,452,5.76,0,5.47,811],
  [327,425,543,5.15,.049,3.57,772],
  [343,232,538,5.4,-.107,3.49,770],
  [369,491,426,5.13,.105,6.75,830],
  [382,133,430,4.48,-.25,4.83,763,-.05],
  [413,375,502,5.2, .021,4.65,791],
  [434,574,451,5.38,.27,5.55,820],
  [460,170,540,5.05,-.16,3.64,777],
  [493,448,437,5.06,.039,6.48,808],
  [504,631,530,5.35,.26,3.57,769],
  [531,307,527,5.93,-.06,4.05,781],
  [548,509,502,4.41,.147,4.33,789],
  [571,242,441,5.35,-.16,5.61,821],
  [597,369,428,5.26,.02,6.42,829],
  [618,571,501,5.14,.25,4.27,790],
  [636,133,448,4.52,-.26,5.51,811],
  [665,437,521,5.25,.05,4.03,788],
  [681,181,542,5.13,-.17,3.77,769]
];

function extendShowers(margin) {
  const events = showers.slice();
  for (let i = 0; i * 360 < margin; i++) {
    for (const side of [-1, 1]) {
      const phase = 2.4 * i + 1.9 * side;
      for (let j = -2; j < 12; j++) {
        const a = phase + j * 2.4;
        const at = 65 * j + 22 * side + 12 * Math.sin(a);
        const offset = 360 * i + 196 + 104 * Math.sin(1.46 * a);
        if (offset > margin + 152) continue;
        const x = side < 0 ? -offset : 720 + offset;
        const y = 482 + 53 * Math.cos(2.1 * a);
        const slope = side * (.14 + .12 * Math.sin(a));
        events.push([at, x, y, 5.2 + .6 * Math.cos(a), slope,
          4.9 + Math.sin(a + 1), 793 + 33 * Math.cos(1.2 * a), slope * .29]);
      }
    }
  }
  return events;
}

const starVertex = `
uniform float time;
out vec2 uv;
flat out vec3 star;

float random(inout uint s) {
  s = 1664525u*s + 1013904223u;
  uint x = (s ^ (s >> 16u)) * 2246822519u;
  return float(x ^ (x >> 13u)) / 4294967296.;
}

void main() {
  uint seed = uint(gl_InstanceID)*5753u + 7531u;
#ifdef WINGS
  seed += 9680u*5753u;
#endif
  float a = random(seed), b = random(seed), d = random(seed);
  float phase = 6.283*a + time*(.68+1.93*d);
  float pulse = .5+.5*sin(phase);
  float x = 904.*random(seed)-112.;
  float y = 516.+400.*random(seed);
#ifdef WINGS
  // Each strip continues a quarter of the 904-unit field before advection.
  int strip = gl_InstanceID / 2420;
  int slot = (gl_InstanceID % 2420)*4;
  float offset = 226.*(float(strip/2)+random(seed));
  float inset = slot < 24 ? 0. : (strip%2 == 0 ? 112. : 72.);
  x = strip%2 == 0 ? -offset-inset : 720.+offset+inset;
#else
  int slot = gl_InstanceID;
#endif
  float density = exp(-pow(abs((x-329.)/237.),2.));
  float theta = 0.;
  bool flare = slot < 66;
  bool mote = slot >= 680;
  float radius = .45+.72*d;
  float energy = (.11+1.22*pulse*pulse)*(.27+.79*b);
  if (mote) {
    y += 18.*sin(x*.024);
    float filaments = sin(x*.041 + y*.058 + sin(.029*y+time*.6)) + cos(y*.077-x*.017+time*.18);
    energy *= .76+.66*density;
    energy *= .65+1.15*smoothstep(.06,1.64,filaments);
    radius *= .86+.23*random(seed);
  } else if (flare) {
    if (slot < 24) {
      y = 418.+random(seed)*140.;
#ifndef WINGS
      x = 130.+random(seed)*440.;
#endif
    }
    radius = 8.+12.*b;
    energy = pow(pulse,3.)*.84+.015;
  } else {
    radius = 1.05+random(seed)*2.3;
    energy *= .95;
  }
  if (mote) {
    float flow = time*(7.+17.*b);
    float bend = .014*(x-145.)+.0016*y+1.28*d;
    float drift = .014*flow;
    y += 31.*(sin(bend+drift)-sin(bend)) + 6.*sin(phase*.81);
    x += flow + 3.*cos(phase*.92);
    theta = .51*cos(bend+drift)+.27*sin(phase)+.33*sin(.027*y+.011*x);
    float arc = y-742.+41.*sin(.014*(x-301.))-.0014*(x-401.)*(x-401.);
    float band = (y-670.)/70.;
    energy *= .83+.54*exp(-arc*arc/4020.)+.18*smoothstep(831.,896.,y)+.17*exp(-band*band);
    energy *= smoothstep(482.,552.,y);
  } else {
    x += time*(3.+11.*b)+1.8*sin(phase);
  }
  y += 1.9*cos(phase*.77)-time*(1.85*d);
#ifdef WINGS
  energy *= smoothstep(radius+4.,radius+24.,abs(x-360.)-360.);
#endif
  vec2 q = corner();
  uv = q;
  vec2 size = vec2(radius);
  if (mote) size *= vec2(1.04+2.10*b, 1.03);
  float co = cos(theta), si = sin(theta);
  vec2 delta = q*size;
  if (mote) delta = mat2(co,si,-si,co)*delta;
  star = vec3(energy, d, float(flare));
  gl_Position = project(vec2(x,y)+delta);
}
`;

const starSource = `
in vec2 uv;
flat in vec3 star;
uniform float lightScale;
void main() {
  float r = length(uv);
  float e = exp(-3.4*r*r);
  if(star.z>.5) {
    vec2 a=abs(uv);
    float crossLight = exp(-34.*min(a.x,a.y))*exp(-3.1*r);
    e = .4*exp(-4.1*r*r)+.91*exp(-10.*r)+1.89*crossLight;
    e += .47*exp(-6.*(sqrt(a.x)+sqrt(a.y)));
  }
  vec3 tint = mix(vec3(.58,.91,1.),vec3(.96,.76,1.),star.y);
  frag = vec4(tint*star.x*e*lightScale,0.);
}
`;

const meteorVertex = `
uniform vec2 head;
uniform float slope, tail;
out vec2 point;
void main() {
  vec2 q = .5+.5*corner();
  vec2 start = vec2(head.x-slope*tail,head.y-tail);
  vec2 lo = min(head,start)-vec2(40.);
  vec2 hi = max(head,start)+vec2(40.);
  point = mix(lo,hi,q);
  gl_Position = project(point);
}
`;

const meteorSource = `
in vec2 point;
uniform vec2 head, entry;
uniform float slope, tail, age, life, air, approach, lightScale;
float sq(float x) { return x*x; }
float glow(float x) { return exp(-sq(x)); }

float star(vec2 p) {
  p = abs(p);
  return exp(-1.26*min(p.x,p.y)-.24*length(p));
}
void main() {
  vec2 q = point-head;
  float h = -q.y;
  float d = abs(q.x+h*slope);
  float trail = smoothstep(-1.,.4,h)*(1.-smoothstep(0.,tail,h));
  if(air>0.) {
    float strength = clamp((head.y+4.)/105.,.48,1.)*(.73+.16*sin(head.x*.12));
    vec2 uv = abs(q)/vec2(7.05,9.4);
    float sd = pow(uv.x,.58)+pow(uv.y,.58)-1.;
    float df = abs(sd)/max(.001,fwidth(sd)/fwidth(point.y));
    float hairline = (1.-smoothstep(.0,1.29,d))*trail*smoothstep(6.,12.,h);
    float edge = (1.-smoothstep(.08,1.12,df))*(.35+.65*strength);
    float core = 1.-smoothstep(-.21,.18,sd);
    float aura = glow(length(q)/10.);
    vec3 c = mix(vec3(.34,.58,.6),vec3(.23,.62,.68),edge);
    c = mix(c,vec3(.97,1.,1.),max(core,.35*aura));
    float opacity = .56*hairline+.95*edge+.98*core+.08*aura;
    frag = vec4(c,min(1.,opacity*lightScale)*strength);
  } else {
    float depth = point.y-entry.y;
    float done = smoothstep(life-7.,life+4.,age);
    float value = 1.-smoothstep(life+4.,life+34.,age);
    float beam = smoothstep(-1.,.7,h)*smoothstep(-1.,.6,depth);
    beam *= .24+.76*(1.-smoothstep(0.,tail,h));
    beam *= 1.-smoothstep(.79*tail,tail,h);
    float width = 1.21+.56*exp(-h*.005);
    float body = (1.-smoothstep(width-.62,width+.54,d))*beam;
    float edge = glow((d-width-.3)/.79)*beam;
    float haze = glow(d/5.)*beam;
    float r = length(q);
    vec2 drop = point-entry;
    float impact = smoothstep(0.,3.65,age)*exp(-max(age-4.,0.)*.076);
    float flicker = .74+.24*sin(age*.54);
    float bloom = .33*glow(r/14.)+.42*glow(r/6.);
    float sparkle = (star(q)*1.06+glow(r/2.)+.1*glow(r/19.))*flicker;
    float splash = .86*glow(length(drop)/15.)+star(drop)*1.28;
    vec3 ice = vec3(.42,.82,1.);
    vec3 light = mix(ice,vec3(.91,.99,1.),done);
    vec3 line = mix(vec3(1.,1.,.95),vec3(.91,1.,.65),max(done,.71*smoothstep(53.,128.,h)));
    float row = point.y*.069+entry.x;
    float lightBand = smoothstep(.76,1.,sin(row))*smoothstep(.3,1.,cos(row*.73));
    float reflection = glow(d/12.)*pow(.5+.5*sin(point.y*.93+entry.x),10.)*lightBand;
    float shaft = glow((drop.x-approach*depth)/.85)*smoothstep(-80.,-2.,depth);
    shaft *= (1.-smoothstep(-2.,.1,depth))*(1.-smoothstep(0.,10.,age));
    float caustic = glow(drop.x/22.)*glow((drop.y-.7*age)/8.);
    caustic *= pow(.5+.5*cos(drop.y*1.7+sin(drop.x*.4)-age*.65),6.);
    vec3 color = line*body + ice*.123*haze + vec3(.68,.78,1.)*reflection*beam;
    color += ice*(.48*shaft+.49*impact*caustic);
    color += (light*bloom+sparkle)*(1.-done)*smoothstep(0.,4.,age) + ice*splash*impact;
    color += vec3(1.,.94,.69)*star(q)*1.24*(1.-smoothstep(0.,5.,age));
    float alpha = clamp((.91*body+edge*.74+.05*haze)*lightScale,0.,1.);
    frag = vec4((color+vec3(.04,.25,.46)*edge)*value*lightScale,alpha*value);
  }
}
`;
