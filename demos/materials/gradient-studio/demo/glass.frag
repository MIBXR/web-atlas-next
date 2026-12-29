#version 300 es
precision highp float;
uniform vec2 R, off;
uniform float unit, time, size, tex, strength;
uniform int shape, surf;
uniform vec3 K[6];
out vec4 outColor;

const float TAU = 6.2831853;

vec2 random2(vec2 v) {
  vec3 p = fract(v.xyx * vec3(.1031,.1030,.0973));
  p += dot(p,p.yzx+33.33);
  return fract((p.xx+p.yz)*p.zy);
}

float noise(vec2 v) {
  vec2 i = floor(v), t = fract(v);
  t *= t*(3.-2.*t);
  return mix(mix(random2(i).x, random2(i+vec2(1,0)).x, t.x),
             mix(random2(i+vec2(0,1)).x, random2(i+1.).x, t.x), t.y);
}

float bell(float x) { return exp(-x*x); }
float spot(vec2 p, vec2 center, vec2 radius) {
  vec2 q = (p-center)/radius;
  return exp(-dot(q,q));
}

vec3 lab(vec3 c) {
  c = mix(c/12.92, pow((c+.055)/1.055,vec3(2.4)), step(.04045,c));
  vec3 lms = mat3(.41222,.21190,.08830, .53633,.68070,.28172, .05145,.10740,.62998)*c;
  return mat3(.21045,1.977998,.02590, .79362,-2.42859,.78277, -.00407,.45059,-.80867)*pow(lms,vec3(1./3.));
}

vec3 rgb(vec3 c) {
  vec3 m = mat3(1.,1.,1., .39634,-.10556,-.08948, .2158,-.06385,-1.29149)*c;
  c = mat3(4.07674,-1.26844,-.00420, -3.30771,2.60976,-.70342, .23097,-.34132,1.70762)*(m*m*m);
  c = max(c,vec3(0.));
  return mix(12.92*c,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));
}

vec3 ramp(float t) {
  float u = clamp(t*4., 0., 3.99999);
  int i = int(u);
  return rgb(mix(lab(K[i]), lab(K[i+1]), mix(fract(u), smoothstep(0.,1.,fract(u)),.43)));
}

float field(vec2 uv) {
  vec2 p = (uv-.5-off*vec2(R.y/R.x,1.))/size+.5;
  float t = time*.40;
  p += vec2(.034*sin(t*.8), .042*sin(t+p.x*2.8));
  if (shape == 1) {
    vec2 center = vec2(.5+.08*sin(t), .84);
    return 1.05-length((p-center)*vec2(.62,1.30));
  }
  if (shape == 2) {
    float a = .5+.13*sin(1.3*t);
    return .02+.72*p.y+.32*spot(p,vec2(.82,a+.11),vec2(.48,.29))
         -.18*spot(p,vec2(.16,.14),vec2(.4,.32))+.34*spot(p,vec2(.26,1.12),vec2(.37,.39));
  }
  if (shape == 3) {
    float y = p.y-.54-.18*sin(5.*p.x-t)-.06*sin(9.*p.x+t*1.4);
    return 1.10-abs(y)*2.65;
  }
  return p.y+.055*sin(4.*p.x+t*.77)-.04*cos(t+p.y*4.5);
}

// The same color field passes through different cross-sections of glass.
vec3 flutes(vec2 uv, vec2 px, float pitch, bool wavy) {
  float wave = sin(15.4*uv.y+.4)+.18*sin(27.*uv.y-1.4);
  float u = px.x/pitch + (wavy ? 1.65*wave : .04);
  float x = fract(u);
  float slope = sin((x-.5)*2.78);
  vec2 ray = vec2(.035*slope, (wavy ? .039 : .069)*slope);
  vec2 q = uv + strength*ray;
  float t = field(q);
  if (!wavy) {
    t += .19*spot(q,vec2(.5,.46),vec2(.36,.21))+.06*q.y;
    t -= .14*bell((q.y-.135)/.16);
  } else {
    t += .152*spot(q,vec2(.58,.62),vec2(.4,.22))-.095;
  }
  vec3 c = ramp(t);
  float glint = bell((x-.16)/.104);
  float edge = bell((x-.94)/.15);
  float light = .12 + .88*smoothstep(.01,.48,t);
  c *= 1.+strength*(.18*cos(TAU*(x-.26))-.33*edge);
  c += strength*light*(vec3(.26,.24,.20)*glint+.048*bell((x-.48)/.37));
  return c;
}

vec3 frost(vec2 uv, vec2 px) {
  vec2 g = random2(floor(px/(.85*tex)))-.5;
  vec2 q = uv+.036*strength*g;
  float t = field(q);
  if (shape == 2) t = t*.72+.10*q.y+.11*spot(q,vec2(.56,1.),vec2(.5,.14));
  return ramp(t) + (g.x+g.y)*.081*strength;
}

// Distances to the two nearest sites locate each facet and its rim.
vec3 cells(vec2 uv, vec2 px, float pitch, bool cut) {
  vec2 p = px/pitch;
  vec2 bend = vec2(noise(p*.49),noise(p*.64+12.1))-.5;
  p += bend*(cut ? .34 : .69);
  vec2 cell = floor(p), f = fract(p), v = vec2(0.);
  float d1=9., d2=9., seed=0.;
  for (int y=-1;y<=1;y++) for (int x=-1;x<=1;x++) {
    vec2 j = vec2(x,y), r = random2(cell+j+3.8);
    vec2 delta = f-j-.5-(r-.5)*(cut ? .99 : .80);
    float d = dot(delta,delta);
    if (d<d1) {
      d2 = d1; d1 = d; v = delta; seed = r.x+.37*r.y;
    } else d2 = min(d2,d);
  }
  float edge = sqrt(d2)-sqrt(d1);
  float rim = 1.-smoothstep(.006,.021+1.4/(unit*pitch),edge);
  vec2 q = uv+strength*(vec2(seed-.65,.5-seed)*.17+(cut ? .035 : .10)*v);
  float t = field(q);
  if (shape==2 && cut) {
    t = .83*t+.42*spot(q, vec2(.19,.58), vec2(.68,.17))-.42*smoothstep(.57,1.,q.y)-.045;
  }
  if (shape==2 && !cut) t = .87*t+.24*spot(q,vec2(.28,.73),vec2(.43,.25));
  t += strength*(cut ? .47 : .12)*(seed-.64);
  vec3 c = ramp(t);
  if (cut) {
    c *= 1.+strength*(.16*(v.x-v.y)-.12*rim);
    c += strength*rim*.12*(.45+.55*seed);
  } else {
    float spec = spot(v,vec2(-.19,-.21),vec2(.145,.105));
    float curvature = smoothstep(0.,.36,edge);
    c *= 1.+strength*(.065*curvature-.095*(1.-curvature)-.12*(v.x+v.y));
    c += strength*(.15*spec+.045*rim+.063*bell((edge-.14)/.11)*max(0.,-v.y));
  }
  return c;
}

vec3 blockGlass(vec2 uv, vec2 px, float pitch) {
  vec2 p = px/pitch;
  vec2 u = fract(p)-.5;
  vec2 d = abs(u)-.40;
  float sd = length(max(d,0.))+min(max(d.x,d.y),0.)-.088;
  vec2 face = smoothstep(.19,.5,abs(u))*sign(u);
  float s = random2(floor(p)).x;
  vec2 q = uv+strength*(face*.049+vec2(.06,.10)*(s-.5));
  float t = field(q);
  if (shape==0) {
    t = 1.26*t + .37*spot(q,vec2(.79,.40),vec2(.24,.22))-.09;
    t -= .18*spot(q,vec2(.27,.34),vec2(.27,.16));
  }
  float pool = noise(p*2.+uv*2.);
  t += strength*(.26*(pool-.5)-.09*(face.x+face.y));
  vec3 c = ramp(t);
  float bevel = bell((sd+.041)/.037);
  float glint = bell((sd+.018)/.013);
  float light = clamp(.58-.4*(u.x+u.y),0.,1.);
  c *= 1.-strength*(.29*smoothstep(-.016,.01,sd)+.13*bevel*(1.-light));
  c += strength*(.34*bevel*light+.13*glint+.14*pool*length(face))*(.5+.5*t);
  return c;
}

vec3 prism(vec2 uv, vec2 px, float pitch) {
  vec2 p = px/vec2(pitch, pitch*1.51);
  // Staggered diamonds meet at their four tips.
  vec2 q = fract(p)-.5;
  if (abs(q.x)+abs(q.y)>.5) q = fract(p+.5)-.5;
  vec2 facet = vec2(sign(q.x),sign(q.y));
  float d = abs(q.x)+abs(q.y);
  vec2 ray = vec2(q.x,-q.y)*.21;
  float t = field(uv+strength*ray);
  if (shape==0) t = -.076+1.04*bell((t-.64)/.38)+.39*smoothstep(.74,1.,t);
  t += strength*(.18*(d-.24)+.050*facet.y+.04*facet.x);
  vec3 c = ramp(t);
  float light = (q.x>0. ? 1. : -1.)*(.48-abs(q.y));
  c *= 1.+strength*(.35*light-.12*facet.y+.13*q.y);
  c += strength*(.13*max(0.,1.-2.*d)+.05*bell(q.x/.028))*vec3(1.,.88,.6);
  return c;
}

vec3 scales(vec2 uv, vec2 px, float pitch) {
  vec2 p = px/pitch;
  float row = floor((p.y-.53)/.385)+1.;
  vec2 v;
  for (int i=0;i<3;i++) {
    v = vec2(fract(p.x+row*.5)-.5,p.y-row*.385);
    if (dot(v,v)<.53*.53) break;
    row++;
  }
  float d = length(v);
  float seed = random2(vec2(floor(p.x+row*.5),row)).x;
  vec2 q = uv+strength*(.13*v+.078*(seed-.5));
  float t = field(q);
  if (shape==0) t += .11*sin(3.5*uv.x+2.2*uv.y)-.06+.16*uv.y;
  vec3 c = ramp(t);
  float arc = bell((d-.499)/.024);
  float shade = smoothstep(.475,.53,d);
  float light = (.55-v.x)*smoothstep(.0,.29,v.y);
  c *= 1.+strength*(.29*v.x-.19*shade+.09*(seed-.5));
  c += strength*(.20*arc*light+.125*light+.09*bell((v.x-.38)/.15))*
    mix(vec3(1.,.82,.33),vec3(.3,.94,1.),seed);
  return c;
}

vec3 lens(vec2 uv, vec2 px, float pitch) {
  vec2 p = px-(vec2(.50,.522)*R+off*R.y);
  float r = length(p);
  vec2 n = p/max(r,.001);
  float x = fract(r/pitch);
  float slope = sin(TAU*(x-.15));
  float light = dot(n,vec2(-.68,-.73));
  vec2 ray = n*slope*.031*strength;
  float t = field(uv+ray);
  if (shape==0) t += .12*spot(uv,vec2(.49,.48),vec2(.38,.18))-.14+.13*uv.y;
  vec3 c = ramp(t);
  float shine = max(0.,light*slope+.12);
  c *= 1.+strength*(.12*light*slope-.18*bell((x-.90)/.21));
  c += strength*vec3(1.,.91,.72)*(.32*shine*shine+.095*bell((x-.24)/.115));
  return c;
}

vec3 rain(vec2 uv, vec2 px, float pitch) {
  vec2 q = px/vec2(pitch,pitch*8.);
  q.y -= .16*time;
  q.x += .24*noise(q*.66);
  float d = noise(q);
  float ripples = .69*(d-.5)+.39*(noise(q*2.78)-.5)+.24*(noise(q*5.8)-.5);
  float streak = smoothstep(.42,.76,d);
  vec2 ray = vec2(.065*ripples,.37*ripples-.07*streak)*strength;
  float t = field(uv+ray);
  if (shape==0) t = 1.35*t-.38+.15*sin(uv.x*3.3+uv.y*4.2);
  vec3 c = ramp(t);
  c += strength*(.095*streak*streak+.12*ripples)*vec3(.76,.86,1.);
  return c;
}

void main() {
  vec2 px = vec2(gl_FragCoord.x,R.y*unit-gl_FragCoord.y)/unit;
  vec2 uv = px/R;
  float side = min(R.x,R.y)*tex;
  vec3 c;
  if (surf==0) c = flutes(uv,px,side/24.,false);
  else if (surf==1) c = frost(uv,px);
  else if (surf==2) c = cells(uv,px,side/9.,false);
  else if (surf==3) c = blockGlass(uv,px,side/2.);
  else if (surf==4) c = prism(uv,px,side/3.);
  else if (surf==5) c = scales(uv,px,side/6.);
  else if (surf==6) c = lens(uv,px,side/16.);
  else if (surf==7) c = flutes(uv,px,side/20.,true);
  else if (surf==8) c = rain(uv,px,side/31.);
  else c = cells(uv,px,side/6.,true);
  vec2 grain = random2(floor(gl_FragCoord.xy));
  outColor = vec4(clamp(c+.033*(grain.x+grain.y-1.),0.,1.),1.);
}
