#version 300 es
precision highp float;
uniform vec3 palette[50];
uniform vec2 pixels;
uniform float t;
uniform bool glass;
out vec4 color;

const float tau = 6.283185307;
vec2 seed(vec2 p) {
  vec3 a = fract(p.xyx * vec3(.1031,.1030,.0973));
  a += dot(a,a.yzx+33.33);
  return fract((a.xx+a.yz)*a.zy);
}

float noise(vec2 p) {
  vec2 f = fract(p), a = floor(p);
  f = f*f*(3.-2.*f);
  return mix(mix(seed(a).x,seed(a+vec2(1,0)).x,f.x),
             mix(seed(a+vec2(0,1)).x,seed(a+1.).x,f.x),f.y);
}

float bayer(vec2 p) {
  ivec2 q = ivec2(mod(p,8.));
  int n = 0;
  for (int i=0; i<3; i++) {
    int x=(q.x>>i)&1, y=(q.y>>i)&1;
    n += ((x^y)*2+y) << (2*(2-i));
  }
  return (float(n)+.5)/64.;
}

float light(float x) { return exp(-x*x); }

// The four boundaries run in one coordinate system across all ten swatches.
float field(vec2 p) {
  float k = round(p.y);
  return p.y+.083*sin(1.83*p.x+1.6*k-t)+.055*sin(3.62*p.x-.74*k+2.*t);
}

vec3 bands(int col, float f, float blur) {
  float edge = clamp(round(f),1.,4.);
  int n = 5*col+int(edge);
  return mix(palette[n-1],palette[n],smoothstep(edge-blur,edge+blur,f));
}

vec3 textures(int i, vec2 p, vec2 px) {
  float f=field(p);
  if (i==0) return bands(i,f,.27);
  if (i==1) {
    float n=seed(px).x+seed(px+3.75).y-1.;
    return bands(i,f+.42*n,.08)+.062*n;
  }
  if (i==2) {
    vec2 cell=floor(px/3.);
    float shade=field((cell+.5)*3./pixels);
    return bands(i,shade+.39*(bayer(cell)-.5),.002);
  }
  if (i==3) {
    mat2 turn=mat2(.866,-.5,.5,.866);
    vec2 q=turn*px/7.45;
    float k=clamp(round(f),1.,4.);
    float ink=smoothstep(-.34,.34,f-k);
    float dotRadius=.73*sqrt(ink);
    float mask=1.-smoothstep(dotRadius-.055,dotRadius+.055,length(fract(q)-.5));
    int n=5*i+int(k);
    return mix(palette[n-1],palette[n],mask);
  }
  if (i==4) {
    vec2 q=vec2(p.x*4.8,p.y*1.15)+vec2(cos(t),sin(t));
    q+=.6*vec2(noise(q+2.),noise(q+5.));
    float plume=noise(q)+.45*noise(q*2.5)+.18*noise(q*6.2)+.09*noise(q*12.)-.86;
    return bands(i,f+.61*plume,.097);
  }
  if (i==5) {
    float u=fract(p.x*9.);
    return bands(i,f-(u-.5)*.54,.10)*(1.-.13*u*u)+.09*light((u-.05)/.067);
  }
  if (i==6) {
    float h=sin(6.2*p.x+4.4*p.y+1.6*sin(8.*p.x-2.*t)+t);
    return bands(i,f+.126*h,.25)*(.965+.076*h)+.094*pow(max(h,0.),5.);
  }
  if (i==7) {
    vec2 q=floor(px/7.)+.5;
    return bands(i,field(q*7./pixels)+.24*(seed(q).x-.5),.002);
  }
  if (i==8) {
    float peak=sin(9.*p.x+sin(3.4*p.y-t)+t);
    return bands(i,f+.195*peak,.243)+.072*pow(max(peak,0.),6.);
  }
  float line=fract(px.y/4.1+.43*sin(3.*p.x+t));
  return bands(i,f,.17)*(.64+.36*smoothstep(.02,.36,line));
}

vec3 facets(vec2 p) {
  vec2 a=floor(p), v=vec2(0.);
  float first=9.,second=9.;
  for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){
    vec2 j=vec2(x,y), q=fract(p)-j-.5-(seed(a+j+3.8)-.5)*.88;
    float d=dot(q,q);
    if (d<first) { second=first; first=d; v=q; }
    else second=min(second,d);
  }
  return vec3(v,sqrt(second)-sqrt(first));
}

vec3 panes(int i, vec2 p, vec2 px) {
  float f=field(p), blur=.07, gain=1., shine=0.;
  vec2 pos=vec2(fract(p.x), (px.y+646.)/pixels.x);
  if (i==0 || i==7) {
    float bend=i==0 ? 0. : 1.65*sin(pos.y*3.55-.56*sin(t));
    float u=fract(pos.x*(i==0 ? 24. : 18.)-bend);
    f-=.28*(u-.5);
    gain+=.084*cos(tau*(u-.29))-.135*light((u-.92)/.105);
    shine=.105*light((u-.165)/.103);
  } else if (i==1) {
    f+=.081*(seed(px).x-.5);
    shine=.055*(seed(px+2.).x-.5);
    blur=.31;
  } else if (i==2 || i==9) {
    vec2 q=pos*(i==2 ? 9.3 : 6.65);
    q+=.5*(vec2(noise(q*.8),noise(q*.8+12.))-.5);
    vec3 cell=facets(q);
    f-=cell.y*(i==2 ? .29 : .48);
    gain+=.109*(cell.x-cell.y)-.095*light(cell.z/.065);
    shine=.118*light(length(cell.xy+.16)/.13);
    blur=i==2 ? .045 : .018;
  } else if (i==3) {
    vec2 u=fract(pos*2.)-.5;
    float d=.49-length(max(abs(u)-.42,vec2(0.)))-min(max(abs(u.x),abs(u.y)),.42);
    gain-=.22*(1.-smoothstep(.0,.018,d));
    shine=.147*light((d-.031)/.034);
    blur=.055;
  } else if (i==4) {
    vec2 u=fract(pos/vec2(1./3.,.504))-.5;
    if (abs(u.x)+abs(u.y)>.5) u=fract(u+1.)-.5;
    float bevel=smoothstep(.18,.22,abs(u.x)+abs(u.y));
    f-=.23*sign(u.y)*bevel;
    gain+=.13*sign(u.x)*bevel;
    shine=.1*light(u.x/.06);
  } else if (i==5) {
    vec2 q=pos*6.;
    float row=floor((q.y-.51)/.371)+1.;
    vec2 v;
    for (int n=0;n<3;n++) {
      v=vec2(fract(q.x+row*.5)-.5,q.y-row*.371);
      if(length(v)<.51)break;
      row++;
    }
    f-=.285*v.y;
    gain+=.2*v.x-.11*light((length(v)-.50)/.018);
    shine=.088*light((length(v)-.45)/.023);
  } else if (i==6) {
    float ring=fract(length(pos-vec2(.5,2.10))*16.);
    f+=.118*(.5-ring);
    gain-=.15*light((ring-.06)/.21);
    shine=.136*light((ring-.84)/.15);
  } else {
    vec2 u=vec2(pos.x*42.,pos.y*3.8-t*1.9);
    f+=.42*(noise(u)+.51*noise(u*2.72)-.75);
    shine=.09*pow(noise(u),4.);
    blur=.112;
  }
  return bands(i,f,blur)*gain+shine;
}

void main() {
  vec2 px=vec2(gl_FragCoord.x, pixels.y*5.-gl_FragCoord.y);
  vec2 p=px/pixels;
  int i=int(p.x);
  vec3 c=glass ? panes(i,p,px) : textures(i,p,px);
  float edge=min(fract(p.x),1.-fract(p.x));
  color=vec4(mix(bands(i,field(p),.19),c,smoothstep(.007,.081,edge)),1.);
}
