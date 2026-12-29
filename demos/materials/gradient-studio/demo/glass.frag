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

float phase;
float scale;

// The color field travels through the pane. Both waves start at the reference composition.
vec2 flow(vec2 p) {
  float a = 4.1*p.x - 1.9*p.y;
  float b = 4.7*p.y + 1.3*p.x;
  vec2 drift = vec2(.113*(sin(b+phase)-sin(b)), .122*(sin(a-2.*phase)-sin(a)));
  drift.x += .060*(cos(2.*a-2.*phase)-cos(2.*a));
  drift.y += .064*(sin(b+phase)-sin(b));
  return p+drift;
}

vec2 plane(vec2 uv) {
  return (uv-.5-off*vec2(R.y/R.x,1.))/size+.5;
}

float shapeAt(vec2 p) {
  if (shape==1) return 1.08-length((p-vec2(.52,.80))*vec2(.78,1.19));
  if (shape==2) {
    return .02+.72*p.y+.32*spot(p,vec2(.82,.61),vec2(.48,.29))
         -.18*spot(p,vec2(.16,.14),vec2(.4,.32))+.34*spot(p,vec2(.26,1.12),vec2(.37,.39));
  }
  if (shape==3) {
    float mid=.54+.15*sin(5.*p.x-phase)+.05*sin(9.*p.x+phase);
    return 1.1-abs(p.y-mid)*2.9;
  }
  return p.y+.12*(p.x-.5);
}

// A cylindrical rib sees a fan of rays from either side of the light.
vec3 reeded(vec2 uv, vec2 px) {
  float pitch = min(R.x,.84*R.y)*tex/24.;
  float f = fract(px.x/pitch);
  float s = f-.5;
  vec2 p = plane(uv);
  float bend = sin(2.92*s);
  float sweep = sin(phase*2.+5.*p.y);
  vec2 ray = vec2(.178*bend+.016*sin(phase*2.+p.y*4.), .037*bend-.057*cos(f*TAU));
  vec2 q = flow(p+strength*ray);
  float x = q.x-.505-.088*sin(phase);
  float y = q.y;
  float t = shapeAt(q);
  if (shape==1) {
    float wing = .036+.294*smoothstep(.13,.383,y-.175*abs(x));
    wing += .456*smoothstep(.561,.872,y);
    float glow = .85*smoothstep(.211,.425,y)+.169*smoothstep(.525,.768,y);
    float radius = .153+.122*smoothstep(.416,.88,y)+.106*strength*cos(TAU*(f-.45));
    float core = smoothstep(-.133,.136,radius-abs(x));
    t = mix(wing,glow,core);
    t -= .09*strength*bell((f-.92)/.13)*smoothstep(.31,.45,y);
  }
  vec3 c = ramp(t);
  float gate = smoothstep(.05,.60,t);
  float peak = bell((f-.22-.052*sweep)/.152);
  float glint = bell((f-.025)/.046);
  c *= 1.+strength*(.059*cos(TAU*(f-.28))-.117*bell((f-.87)/.14));
  c += strength*((.025+.11*gate)*peak*vec3(.46,.75,1.)+glint*vec3(.088,.075,.036));
  return c;
}

vec3 frosted(vec2 uv, vec2 px) {
  vec2 g = random2(floor(px/(.85*tex)))-.5;
  vec2 p = flow(plane(uv)+.021*strength*g);
  float t = shapeAt(p);
  if (shape==2) {
    float sky = smoothstep(.178,.854,p.y+.26*(p.x-.5));
    float haze = spot(p,vec2(.71,.618),vec2(.32,.118));
    float heat = spot(p,vec2(.653,1.003),vec2(.385,.131));
    t = .591*sky+.24*haze+.45*heat;
    t += .075*spot(p,vec2(.36,.69),vec2(.22,.125));
  }
  float light = .063*spot(p,vec2(.86,.54),vec2(.5,.28));
  vec3 c = ramp(t) * (.88+.10*smoothstep(.0,.62,p.x)+light);
  return c + (g.x+g.y)*.066*strength;
}

// The two shortest site distances determine the seam. Their direction gives its normal.
struct Cell { vec2 v; vec2 seed; float edge; vec2 normal; };
Cell findCell(vec2 p, float jitter) {
  vec2 cell=floor(p), f=fract(p);
  vec2 v=vec2(0.), second=v, seed=v;
  float d1=9., d2=9.;
  for (int y=-1;y<=1;y++) for (int x=-1;x<=1;x++) {
    vec2 j=vec2(x,y), r=random2(cell+j+3.8);
    vec2 delta=f-j-.5-(r-.5)*jitter;
    float d=dot(delta,delta);
    if (d<d1) {
      d2=d1; second=v; d1=d; v=delta; seed=r;
    } else if (d<d2) {
      d2=d; second=delta;
    }
  }
  vec2 n=v-second;
  float l=max(.001,length(n));
  return Cell(v,seed,.5*(d2-d1)/l,n/l);
}

vec3 hammered(vec2 uv, vec2 px) {
  vec2 p = px/(scale/9.3);
  p += .52*(vec2(noise(p*.8),noise(p*.76+12.1))-.5);
  p += .13*(vec2(noise(p*2.+3.),noise(p*1.9))-.5);
  Cell h=findCell(p,.81);
  vec2 v=h.v;
  vec2 n = normalize(vec3(v+h.normal*.04*bell(h.edge/.11),.55)).xy;
  vec2 q = flow(plane(uv)+strength*(.064*n+.046*(h.seed-.5)));
  float t=shapeAt(q);
  if (shape==2) {
    float day = smoothstep(.067,.652,q.y);
    float pool = spot(q,vec2(.32,.925),vec2(.324,.176));
    t = .018+.582*day+.102*spot(q,vec2(.28,.39),vec2(.36,.15))
      -.095*spot(q,vec2(.77,.38),vec2(.3,.16))+.438*pool+.335*smoothstep(.779,1.025,q.y);
    t += .13*spot(q,vec2(.65,.59),vec2(.24,.143))+.060*(h.seed.y-.5);
  }
  vec3 c = ramp(t);
  vec2 key = vec2(-.16+.10*sin(phase*2.+q.y*5.),-.18+.073*sin(phase+q.x*3.));
  float spec=spot(v,key,vec2(.123,.112));
  float rim=bell(h.edge/.050);
  float gloss=.10*max(0.,-dot(n,vec2(.64,.76)));
  c *= 1.+strength*(gloss-.065*rim-.142*dot(n,vec2(.65,.75)));
  return c+strength*(.159*spec+.033*rim*max(-h.normal.y,0.));
}

vec3 blocks(vec2 uv, vec2 px) {
  float pitch = scale*.5;
  vec2 p = (px-vec2(R.x*.5,0.))/pitch;
  vec2 v = fract(p)-.5;
  vec2 d = abs(v)-.42;
  float edge = .073-length(max(d,0.))-min(max(d.x,d.y),0.);
  vec2 side = sign(v)*smoothstep(.256,.51,abs(v));
  vec2 pane = random2(floor(p)+3.1);
  vec2 swirl = vec2(noise(p*1.72+vec2(phase*.6,0.)),noise(p*1.44+vec2(0.,phase*.6)))-.5;
  vec2 lens = vec2(-.23*v.x-.085*v.y,-.245*v.y-.141*v.x);
  float inner = bell((max(abs(v.x),abs(v.y))-.33)/.074);
  float focus = noise(3.*p + 2.*swirl + sin(phase))-.5;
  lens += inner*vec2(-.15*v.x,-.173*v.y) + .098*vec2(focus,-focus);
  lens += .085*(pane-.5) + .18*swirl - side*vec2(.085,.126);
  vec2 q = flow(plane(uv)+strength*lens);
  float t = shapeAt(q);
  if (shape==0) {
    float warm = smoothstep(.19,.85,q.y+.12*(q.x-.5));
    float pool = spot(q,vec2(.77,.391),vec2(.24,.20));
    t = .012+.979*warm+.49*pool+.059*spot(q,vec2(.8,.179),vec2(.3,.06));
    t -= .098*spot(q,vec2(.20,.466),vec2(.26,.156));
    float edgeHeat = spot(v,vec2(-.34,-.34),vec2(.258,.264))+.52*bell((v.y+.402)/.132);
    t += (.32*(noise(p*2.3+phase)-.5)+.238*edgeHeat*bell((q.y-.42)/.19))*strength;
    t -= .22*spot(q,vec2(.86,.168),vec2(.32,.099))+.194*spot(q,vec2(.716,.49),vec2(.164,.122));
    t += .089*spot(q,vec2(.189,.43),vec2(.223,.188));
    t += strength*(.095*focus+.117*inner*(.5+cos(phase+2.*p.x-3.*p.y)));
    t -= .127*spot(q,vec2(.36,.726),vec2(.214,.085));
    t -= .142*spot(q,vec2(.81,.24),vec2(.176,.10));
  }
  vec3 c = ramp(t);
  float glint = bell((edge-.023)/.015);
  float seam = 1.-smoothstep(-.01,.011,edge);
  float light = clamp(.54-.52*(v.x+v.y),0.,1.);
  float ridge = max(abs(v.x),abs(v.y));
  float shine = bell((ridge-.319)/.029)*smoothstep(.0,.3,abs(v.x+v.y));
  float bounce = .5+.5*sin(phase*2.+p.x*3.5+p.y*2.);
  vec3 reflected = mix(vec3(.40,.83,1.),vec3(1.,.78,.36),light);
  reflected *= .94+.13*sign(abs(v.x)-abs(v.y));
  c *= 1.-strength*(.285*seam+.115*smoothstep(.405,.495,ridge)*(1.-light));
  c += strength*reflected*(.105*glint+.116*shine*bounce+.10*length(side)*bounce);
  return c;
}

vec3 prism(vec2 uv, vec2 px) {
  vec2 grid = px/vec2(scale/3., scale*.504);
  vec2 q = fract(grid)-.5;
  if (abs(q.x)+abs(q.y)>.5) q = fract(grid+.5)-.5;
  float dist = 2.*(abs(q.x)+abs(q.y));
  float aa = max(.002, .48*fwidth(dist));
  float bevel = smoothstep(.40-aa,.40+aa,dist);
  vec2 facet = sign(q);
  float slope = (dist-.4)/.6;
  vec2 ray = vec2(-facet.x*(.115+.15*slope),-facet.y*(.093+.059*slope));
  vec2 p = plane(uv);
  vec2 samplePos = flow(p+strength*bevel*ray);
  float t = shapeAt(samplePos);
  if (shape==0) {
    float y = samplePos.y;
    float glow = spot(samplePos,vec2(.46,.53),vec2(.50,.23));
    t = .018+.737*smoothstep(.143,.49,y)+.112*glow-.12*smoothstep(.60,.97,y);
    t += .068*samplePos.x*bell((y-.71)/.127)-.023;
    t += .044*sin(samplePos.x*7.+y*8.);
  }
  float shine = .5+.5*sin(phase*2.+p.x*5.2+p.y*9.);
  float tilt = dot(facet,vec2(cos(phase),sin(phase)))*.025;
  t += strength*bevel*(tilt+.18*(slope-.5)+.069*facet.x*facet.y);
  vec3 c=ramp(t);
  float line=1.-smoothstep(.0,aa*2.,min(abs(dist-.40),1.-dist));
  float ridge=bevel*bell(min(abs(q.x),abs(q.y))/(aa*.51));
  float facetLight = .051*(1.-slope)+.058*shine-.066-.045*facet.x;
  c *= 1.+strength*bevel*facetLight;
  c += strength*vec3(.014,.032,.011)*bevel;
  return c+strength*(.062*line+.063*ridge+.047*bevel*shine*bell((slope-.3)/.42))*vec3(1.,.88,.48);
}

vec3 scales(vec2 uv, vec2 px) {
  float pitch = scale/6.;
  vec2 p=px/pitch;
  float row=floor((p.y-.51)/.371)+1.;
  vec2 v;
  for (int i=0;i<3;i++) {
    v=vec2(fract(p.x+row*.5)-.5,p.y-row*.371);
    if (dot(v,v)<.51*.51) break;
    row++;
  }
  float d = length(v);
  float seed = random2(vec2(floor(p.x+row*.5),row)).x;
  float angle = phase*2.+uv.x*3.+uv.y*4.;
  vec2 normal = v/max(d,.001);
  vec2 bend = v*.089+normal*smoothstep(.29,.51,d)*.029;
  vec2 q = flow(plane(uv)+strength*(bend+.084*(seed-.5)));
  float t = shapeAt(q);
  if (shape==0) {
    t = .013+.628*smoothstep(.253,.473,q.y)+.372*smoothstep(.55,.80,q.y);
    t -= .152*spot(q,vec2(.279,.598),vec2(.215,.147))+.10*spot(q,vec2(.78,.365),vec2(.35,.13));
    t += .087*spot(q,vec2(.73,.513),vec2(.22,.15));
  }
  float slant = dot(v,vec2(.91,.38));
  t += strength*(.1*slant+.083*(seed-.5));
  vec3 c=ramp(t);
  float rim = bell((d-.487)/.023);
  float lip = bell((d-.448)/.018);
  float left = bell((uv.x-.02)/.161), right=bell((uv.x-1.)/.133);
  vec3 glint=mix(vec3(.41,.96,1.),vec3(1.,.61,.22),smoothstep(.13,.8,uv.x));
  float sheen = bell((slant-.25*sin(angle))/.19);
  c *= 1.+strength*(.27*slant-.056*rim+.055*(seed-.5));
  c += strength*(glint*(.06*sheen+.131*lip+.051*rim)-.06*bell((d-.504)/.008));
  float sideLight = (right*1.15+left)*smoothstep(-.18,.4,v.x*sign(uv.x-.5));
  c+=strength*vec3(.146,.081,0.)*left*bell((q.y-.56)/.29);
  c = mix(c,mix(vec3(1.,.71,.32),vec3(.76,.64,.54),seed),.69*sideLight*strength);
  return c;
}

// The sloped face and the sharp step of each ring catch light at different angles.
vec3 lens(vec2 uv, vec2 px) {
  vec2 p = px-vec2(.5,.52)*R;
  float pitch = scale/16.;
  float radius = length(p)/pitch;
  vec2 n = p/max(length(p),.001);
  float f=fract(radius);
  vec2 key = vec2(cos(phase-.6),sin(phase-.6));
  float alignment=dot(n,key);
  vec2 q=flow(plane(uv)+strength*n*(.058-.104*f));
  float t=shapeAt(q);
  if (shape==0) {
    float y=q.y+.11*(.5-q.x);
    t=.012+.445*smoothstep(.206,.47,y)+.475*smoothstep(.751,1.078,y);
    t+=.154*spot(q,vec2(.022,.94),vec2(.21,.155));
    t-=.331*spot(q,vec2(.788,.403),vec2(.277,.18))+.215*spot(q,vec2(.522,.731),vec2(.3,.225));
  }
  float peak = smoothstep(.1,.95,f);
  float valley = bell((f-.12)/.27);
  float outer = smoothstep(.152,.495,abs(uv.x-.5))*clamp(.43+.51*uv.y+.31*uv.x,0.,1.);
  vec3 c=ramp(t+.102*strength*(f-.5)*alignment);
  float glow=.5+.5*sin(phase*2.-radius*.36+.5);
  c = mix(c,vec3(.07,.054,.17),clamp(outer*strength*valley*(.52+.108*alignment),0.,.9));
  c *= 1.+strength*(.062*(peak-.68)-.058*valley);
  c += strength*vec3(1.,.78,.44)*(.161*bell((f-.886)/.151)*(.84+.36*alignment)+.095*glow*peak);
  if (radius<1.) {
    vec2 u=p/pitch;
    c=ramp(t+.11*strength*dot(u,key));
    c+=strength*(.31*spot(u,vec2(-.32,-.37)+.16*key,vec2(.23))+.098*bell((radius-.9)/.15));
  }
  return c;
}

vec3 wave(vec2 uv, vec2 px) {
  float y=uv.y;
  float t=phase*2.;
  float bend=sin(y*14.1-2.96-.54*sin(phase)) + .267*sin(y*24.8+.92-.48*sin(t));
  float x=fract((px.x-R.x*.5)/(min(R.x,.84*R.y)*tex/18.)-2.05*bend+.5);
  float slope = cos(3.14*x);
  vec2 ray = vec2(.149*slope, .067*slope+.027*cos(TAU*x));
  vec2 q = flow(plane(uv)+strength*ray);
  float color=shapeAt(q);
  if (shape==0) {
    color=.00+.518*smoothstep(.18,.525,q.y)+.37*smoothstep(.575,.942,q.y);
    color-=.172*spot(q,vec2(.185,.33),vec2(.203,.186))+.168*spot(q,vec2(.76,.72),vec2(.229,.155));
    color+=.208*spot(q,vec2(.461,.814),vec2(.298,.107))+.097*spot(q,vec2(.40,.452),vec2(.26,.099));
    color-=.179*spot(q,vec2(.915,.346),vec2(.267,.172));
  }
  vec3 c = ramp(color);
  float edge = bell((x-.06)/.191);
  float spec = bell((x-.48)/.29);
  float highlight = .5+.5*cos(phase*2.-uv.x*6.+uv.y*6.);
  c *= 1.+strength*(.084*spec-.233*edge+.042*slope);
  c += strength*(.26*bell((q.y-.54)/.198)*bell((x-.82)/.134)*vec3(1.,.73,.23)
    +.221*spot(q,vec2(.964,.66),vec2(.165,.214))*vec3(.13,.49,1.)
    +(.34+.18*highlight)*bell((uv.x-.03)/.158)*bell((x-.66)/.32)*vec3(.77,.83,.67));
  return c;
}

vec3 rain(vec2 uv, vec2 px) {
  float pitch=scale/42.;
  vec2 p = px/vec2(pitch, pitch*11.);
  p.x += .164*noise(p*.593);
  vec2 v = p-vec2(.12*sin(phase),time*.86);
  float bead=noise(v);
  float trail=noise(v*vec2(2.15,1.74)+vec2(3.,time*.62));
  float ripple=noise(v*vec2(4.5,2.3));
  float curvature = (bead-.5)*.51+(trail-.5)*.30+(ripple-.5)*.14;
  float flash = bell((bead-.64)/.057)*smoothstep(.23,.76,trail);
  vec2 q = flow(plane(uv)+strength*vec2(.073*curvature,.375*curvature));
  float t = shapeAt(q);
  if (shape==0) {
    float horizon=q.y+.164*(q.x-.5);
    t=.012+.375*smoothstep(.25,.502,horizon)+.275*smoothstep(.48,.794,q.y);
    t+=.432*smoothstep(.84,.978,horizon)+.125*spot(q,vec2(.866,.696),vec2(.126,.162));
    t+=.226*spot(q,vec2(-.04,.598),vec2(.346,.151))-.104*spot(q,vec2(.46,.646),vec2(.214,.261));
  }
  vec3 c=ramp(t);
  float streak=pow(bead,5.)*trail;
  float line = pow(abs(2.*trail-1.),4.)*smoothstep(.16,.65,bead);
  c = mix(c,ramp(t+.31*sign(curvature)),.72*strength*line);
  c += .15*strength*line*vec3(.98,.92,.82);
  c+=strength*(.043*flash+.183*streak+.066*curvature)*vec3(.82,.81,1.);
  return c;
}

vec3 crackle(vec2 uv, vec2 px) {
  float pitch=scale/6.65;
  vec2 p=px/pitch;
  p+=.44*(vec2(noise(p*.85),noise(p*.82+5.))-.5);
  p+=.175*(vec2(noise(p*2.4),noise(p*2.8+14.))-.5);
  Cell h=findCell(p,.985);
  vec2 ray = (h.seed-.5)*vec2(.24,.171)+.012*h.v;
  vec2 q=flow(plane(uv-strength*h.v*pitch/R)+strength*ray);
  float t=shapeAt(q);
  if (shape==2) {
    float front=q.y+.023*sin(7.*q.x+phase);
    t=.497*smoothstep(.211,.425,front)-.154*spot(q,vec2(.4,.347),vec2(.23,.081));
    t+=.125*spot(q,vec2(.255,.51),vec2(.44,.115));
    t+=.374*spot(q,vec2(.681,.637),vec2(.35,.084));
    t+=.188*spot(q,vec2(.061,.696),vec2(.104,.12));
    t+=.118*spot(q,vec2(.052,.96),vec2(.097,.087));
    t-=.35*spot(q,vec2(.295,.806),vec2(.24,.082));
  }
  float contrast=smoothstep(.018,.33,t);
  t+=strength*(.332*(h.seed.x-.5)*contrast+.062*dot(h.v,h.seed));
  if (shape==2) {
    float reflection=spot(flow(plane(uv)),vec2(.635,.64),vec2(.354,.076));
    t=mix(t,.95+.16*(h.seed.y-.5),reflection*.78);
    t-=.034*smoothstep(.72,.9,q.y);
  }
  float rim=1.-smoothstep(0.,.005+.76/(pitch*unit),h.edge);
  vec3 c=ramp(t);
  float shine=dot(h.normal,vec2(cos(phase), sin(phase)));
  c *= 1.+strength*(.16*dot(h.v,vec2(.86,-.93))-.094*rim);
  c += strength*rim*max(.0,.11+.095*shine);
  return c;
}

void main() {
  vec2 px=vec2(gl_FragCoord.x,R.y*unit-gl_FragCoord.y)/unit;
  vec2 uv=px/R;
  phase = TAU*time/12.;
  scale = min(R.x,.54*R.y)*tex;
  vec3 c;
  if (surf==0) c = reeded(uv,px);
  else if (surf==1) c = frosted(uv,px);
  else if (surf==2) c = hammered(uv,px);
  else if (surf==3) c = blocks(uv,px);
  else if (surf==4) c = prism(uv,px);
  else if (surf==5) c = scales(uv,px);
  else if (surf==6) c = lens(uv,px);
  else if (surf==7) c = wave(uv,px);
  else if (surf==8) c = rain(uv,px);
  else c = crackle(uv,px);
  vec2 grain = random2(floor(px*min(unit,2.)));
  outColor=vec4(clamp(c+.047*(grain.x+grain.y-1.),0.,1.),1.);
}
