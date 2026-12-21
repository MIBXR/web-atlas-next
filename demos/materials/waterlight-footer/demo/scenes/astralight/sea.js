const noiseSource = `
void main() {
  uvec2 cell = uvec2(gl_FragCoord.xy);
  uvec4 bits = cell.x + cell.y * 512u + uvec4(1, 2, 3, 4) * 262144u;
  bits ^= bits >> 16;
  bits *= 0x7feb352du;
  bits ^= bits >> 15;
  bits *= 0x846ca68bu;
  bits ^= bits >> 16;
  frag = vec4(bits) / 4294967295.;
}
`;

const seaSource = `
uniform sampler2D letters, grain;
uniform float time;
uniform float pixel, margin;
uniform vec4 ctrl;
uniform vec2 ptr;
const vec3 white = vec3(1.);
const vec3 ink = vec3(.027,.23,.37);

float sat(float x) { return clamp(x,0.,1.); }
float sq(float x) { return x*x; }
float bell(float x) { return exp(-x*x); }
float spot(vec2 p, vec2 radii) {
  vec2 d = p / radii;
  return exp(-dot(d,d));
}
vec2 turn(vec2 p, float a) {
  float c=cos(a), s=sin(a);
  return mat2(c,s,-s,c)*p;
}
vec4 noise4(vec2 p) {
  vec2 u = fract(p);
  vec2 uv = floor(p)+u*u*(3.-2.*u);
  return textureLod(grain,(uv+.5)/512.,0.)*2.-1.;
}
vec2 current(vec2 p, float t) {
  vec4 v = noise4(p);
  return v.xy*cos(t) + v.zw*sin(t);
}
float contour(float f) {
  return 1.-smoothstep(.1,1.29,abs(f)/max(.0001,length(vec2(dFdx(f), dFdy(f))/pixel)));
}

vec3 nacre(vec2 p, float t) {
  vec2 q = vec2(p.x*.012, p.y*.017-.0025*p.x) + vec2(.48,-1.08)*t;
  q += .28*current(q*1.35,t*.74) + .06*current(q*5.3,t*1.1);
  vec2 v = current(q,t*.53) + .13*current(3.7*q,t);
  float a = v.x + .096*noise4(p*.35).y + .19*current(q*vec2(1.4,5.2),.6*t).x;
  a += .12*bell((p.x-385.)/110.)-.13*bell((p.x-86.)/72.);
  a += .24*sin(.029*p.x+.042*p.y+1.53*t);
  vec2 streak = current(p*vec2(.038,.112)+vec2(.2,-1.62)*t,.41*t);
  a += .16*streak.x + .035;
  a += .095*sin(.12*p.y+.044*p.x+v.y*2.3-2.3*t);
  vec3 c = mix(vec3(.24,.62,.86), vec3(.61,.63,.91),smoothstep(-.82,-.21,a));
  c = mix(c, vec3(.70,.96,.96),smoothstep(-.33,.14,a));
  c = mix(c, vec3(.92,.96,1.),smoothstep(.15,.42,a));
  c = mix(c, vec3(1.,.97,.78),smoothstep(.54,.97,a));
  c = mix(c, vec3(1.,.64,.76),smoothstep(.476,.57,v.y+.18*streak.y)*smoothstep(-.68,-.25,a));
  c = mix(c, vec3(.24,.68,.89),smoothstep(.63,.87,v.y)*.86);
  c = mix(c,vec3(.66,.95,.98),smoothstep(.53,.62,streak.x)*.29);
  c += .12*bell((abs(v.x+.43)-.15)*22.);
  c += .19*smoothstep(.78,.92,noise4(p*.64).y);
  return c;
}

vec2 typeMask(vec2 p) {
  if (p.x < 0. || p.x > 720. || p.y < 280. || p.y > 460.) return vec2(0.);
  return textureLod(letters,vec2(p.x/720.,(p.y-280.)/180.),max(0.,log2(2.38*pixel))).rg;
}
vec3 lettering(vec3 bg, vec2 p, float depth, float t) {
  if (p.x < -4. || p.x > 724.) return bg;
  float wet = .5*smoothstep(368.+ctrl.x,377.+ctrl.x,p.y+.42*sin(p.x))+.5*smoothstep(366.+ctrl.x,422.+ctrl.x,p.y);
  vec2 r = current(p*vec2(.052,.24)+t*vec2(.41,.76),t*1.27);
  vec2 uv = p+wet*(.52+1.67*smoothstep(-4.,18.,depth))*r*ctrl.y;
  vec2 mask = typeMask(uv);
  vec3 paint = nacre(p,t);
  float wash = sat(wet*.70 + .13*smoothstep(-2.,3.,depth) + .12*r.y*wet);
  vec3 blue = mix(vec3(.08,.39,.67),vec3(.11,.62,.84),.5+.4*r.x);
  paint = mix(paint,mix(blue,bg,.19*sat(depth*.16)),wash);
  float glint = bell((p.y-374.-ctrl.x-r.y)*.33) + .44*bell((p.y-398.-ctrl.x+r.y)*.85);
  paint += .09*vec3(.45,.89,1.)*glint*ctrl.z;
  vec3 edge = mix(vec3(.36,.53,.65),vec3(.018,.22,.34),wet);
  edge += .077*r.y;
  paint += .021*noise4(p*.42).rgb;
  paint *= vec3(.965,1.,1.);
  paint += vec3(.012,.052,.045)*wet;
  vec3 letter = paint*mask.x + mix(paint,edge,clamp(ctrl.w,0.,1.6))*mask.y;
  float cover = .43*smoothstep(1.,15.,depth)*wet;
  return mix(bg*(1.-mask.x-mask.y) + letter,bg,cover*(mask.x+mask.y));
}

float shoreline(vec2 p, float t) {
  t *= 1.63;
  vec2 z = p*vec2(.009,.029);
  float swell = 14.5*sin(p.x*.023 - 1.26*t) + 6.*sin(p.x*.048 + .84*t+2.);
  swell += 17.*current(z+vec2(.2*t,0.),t).x;
  vec2 curl = current(p*vec2(.036,.063)+vec2(.3,-.26)*t,1.46*t);
  vec2 lacy = current(p*vec2(.11,.19)+.48*curl+vec2(.4,.32)*t,t*1.9);
  float choppy = 14.*curl.y+9.6*lacy.y+4.3*current(.36*p+lacy,1.7*t).x;
  return p.y-407.5-ctrl.x+(1.08*swell+choppy)*ctrl.y;
}

vec3 water(vec2 p, float depth, float t) {
  float x=p.x, y=p.y;
  t *= 1.88;
  float flowX = x+22.*t;
  vec2 u = vec2(flowX, y + 2.7*t - 23.*cos(.0066*(x-300.)+.15*sin(.72*t)));
  u.y += 2.1*sin(.034*flowX+.55*t)+1.85*cos(.054*flowX-.76*t);
  vec2 eddy = current(u*vec2(.012,.03),.62*t);
  float distance = smoothstep(430.,563.,y);
  u.x += 7.*sin(.06*y+.4*t);
  u.y += 4.3*sin(.024*flowX-.25*t);
  vec2 q = u*vec2(.024,.072)+.58*eddy;
  q.y += distance*(y-441.)*.021;
  vec2 swirl = current(q*.94+vec2(12.2,4.7),.63*t);
  vec2 small = current(q*2.1+.37*swirl,.9*t);
  vec2 fine = current(q*vec2(6.3,4.1)+small*.4,1.43*t);
  vec2 lace = current(q*vec2(11.,6.8)+.41*fine,1.88*t);
  vec2 b = q + .455*swirl + .209*small + .082*fine + .026*lace;
  vec2 v = current(b,t*.64) + .22*current(b*1.87,t*.52) + .065*fine + .024*lace;
  float mirror = v.x + .15*eddy.y + .17*small.y;
  float center = bell((x-373.-ptr.x*28.+24.*eddy.x)/144.);
  float west = bell((x-100.-20.*sin(1.1*t)+28.*swirl.y)/105.)*(.76+.24*cos(t*1.55));
  float east = smoothstep(405.,654.,x+75.*eddy.x);
  float wing = smoothstep(0.,155.,abs(x-360.)-360.);
  if (wing > 0.) {
    float u = x + 34.*eddy.x + 15.*swirl.y - 18.*t;
    float coral = .5+.5*sin(.014*u+.74*cos(.023*y+.33*t));
    center = mix(center,.2+.62*sq(cos(.008*u+.54*eddy.y)),wing);
    west = mix(west,.88*coral*coral,wing);
    east = mix(east,.43+.36*cos(.012*u+1.4),wing);
  }
  vec3 cobalt = mix(vec3(.09,.48,.74),vec3(.21,.65,.88),.5+.48*eddy.y);
  vec3 ice = mix(vec3(.34,.75,.92),vec3(.46,.88,.98),center);
  vec3 jade = mix(vec3(.43,.65,.85),vec3(.57,.79,.84),.5+.45*v.y);
  vec3 rose = mix(vec3(.71,.57,.82),vec3(.98,.61,.72),west);
  vec3 foil = mix(vec3(.56,.56,.82),vec3(.91,.82,.62),smoothstep(.07,.79,v.y));
  vec3 base = mix(cobalt,ice,.55*center+.15);
  vec3 mid = mix(ice,jade,east+.36*west);
  mid = mix(mid,rose,.61*west*(1.-smoothstep(-.39,-.21,v.y)));
  vec3 sky = mix(mix(vec3(.63,.78,.94),vec3(.70,.95,1.),center), foil,east);
  sky = mix(sky,rose,sat(west*1.75));
  base = mix(base,mid,smoothstep(-.32,-.28,mirror));
  base = mix(base,sky,smoothstep(.26,.31,mirror));
  base = mix(base,mix(white,ice,.32),smoothstep(.84,.87,mirror)*(.46+.54*center));
  base = mix(base,mix(cobalt,vec3(.43,.45,.78),east),1.-smoothstep(-.83,-.78,mirror));
  float rim = max(contour(mirror-.285),contour(mirror+.30));
  rim = max(rim,max(contour(mirror-.855),contour(mirror+.805)));
  float film = smoothstep(-.5,.8,v.y)*.22;
  base += vec3(.055,.064,.075)*(v.y+small.x*.48) + film*center*.27;
  base = mix(base,ink,sat((.63-.16*distance)*rim*ctrl.w));
  base += .023*noise4(p*.36).xyz;
  base += vec3(.1,.19,.28)*(.2+.7*center)*contour(mirror-.39)*.75*ctrl.z;
  base += vec3(.053,.138,.21)*center*(.13+.31*bell((y-475.)/46.))*ctrl.z;
  float below = y-414.-ctrl.x;
  vec2 ghost = vec2(x+(11.*swirl.x+7.*small.x+4.*fine.x)*ctrl.y,414.+ctrl.x-below*1.83+18.*v.y*ctrl.y);
  vec2 ref = typeMask(ghost);
  base = mix(base,ink,(ref.x*.36+ref.y*.55)*smoothstep(-3.,8.,below)*(1.-smoothstep(8.,75.,below)));
  base = mix(base,mix(cobalt,ice,.34*center),.5*(1.-smoothstep(0.,13.,depth)));
  base = mix(base,ink, sat(.79*contour(depth)*ctrl.w));
  base -= vec3(.09,.075,.021)*bell((y-413.-ctrl.x)/12.);
  base += vec3(.031,.024,.033)*bell((y-434.-ctrl.x)/33.) + vec3(.005,.020,.015) + vec3(.013,.046,.075)*center*bell((y-467.-ctrl.x)/45.)*ctrl.z;
  float glint = smoothstep(.68,.98,v.x)*max(0.,v.y);
  base += vec3(.24,.25,.26)*glint*ctrl.z;
  base += vec3(.024,.003,.014)*bell((y-487.)/48.);
  base += vec3(.12,.10,.055)*west*smoothstep(.53,.65,fine.x)*rim;
  return mix(white,base,smoothstep(-1.15,.19,depth));
}

vec3 galaxy(vec2 p, float t) {
  vec2 uv = p-vec2(9.3*t,-1.45*t);
  float deep = smoothstep(599.,739.,p.y);
  uv += vec2(4.4*sin(.021*p.y+1.16*t),3.9*cos(.016*p.x-.98*t))*deep;
  vec2 stream = current(uv/vec2(152.,108.),.39*t);
  vec2 drift = current(uv/vec2(61.,53.)+stream*.44,.54*t);
  vec2 twist = current(uv/vec2(23.,16.)+drift*.42,.72*t);
  vec2 fleck = current(uv/vec2(8.,6.)+twist*.41,.64*t);
  vec2 ripple = current(uv/vec2(3.,2.)+fleck*.45,.54*t);
  vec2 veins = current(uv/vec2(68.,21.)+drift*.47, .47*t);
  vec2 warp = stream*17. + drift*12. + twist*5.4 + fleck*1.62 + ripple*.50;
  vec2 z = uv + warp + 5.1*veins;
  z.x += 9.*sin(.044*z.y + .43*t + .57*drift.x);
  z.y += 4.*sin(.030*z.x - .63*t + .47*twist.y);
  float x=z.x, y=z.y;
  float mist = .32*stream.x+.24*drift.y+.14*twist.x+.065*fleck.x+.04*ripple.y;
  float grainLight = .046*twist.y+.022*fleck.y+.014*ripple.y;
  vec3 c = mix(vec3(.081,.116,.273),vec3(.086,.286,.46),sat(.53+mist+.41*sin(.035*y+.009*x)));
  c += vec3(.02,.033,.052)*drift.x + vec3(.35,.63,.9)*grainLight;

  // Interleaved violet and blue folds recede behind the lit arc.
  vec2 sky = vec2(x+11.*sin(t*.36+.012*y), y+9.*sin(.013*x+t*.43));
  float cloudY = sky.y - 549. - .00056*sq(sky.x-226.);
  float veil = bell((cloudY+20.*sin(sky.x*.015+.58*t))/106.);
  float violet = bell((cloudY-32.)/41.) + .55*bell((cloudY+48.)/25.);
  c = mix(c,vec3(.51,.50,.76)+mist*.2, sat(.78*veil+.29*violet));
  c = mix(c,vec3(.21,.67,.83),sat(.61*bell((cloudY+33.)/22.)*(.65-drift.x)));
  float rose = spot(turn(sky-vec2(52.,644.),.64),vec2(91.,69.));
  float s = x-336.;
  float crest = 582. + .34*s + 18.*sin(.025*s+.32*t);
  float plume = bell((y-crest)/35.)*bell(s/165.);
  float orchid = rose*(1.09+mist*.4)+plume*.56+.18*violet;
  c = mix(c,vec3(.91,.69,.85),sat(orchid*.81));
  c += vec3(.095,.096,.12)*orchid*orchid;
  c += vec3(.17,.21,.29)*spot(sky-vec2(365.,528.),vec2(122.,81.));

  // The left bank curls inward around a pocket of indigo.
  vec2 bank = z-vec2(36.,758.);
  bank.x -= 29.*sin(.022*bank.y+.48*t);
  float foam = spot(bank,vec2(104.,128.))*(1.+.33*mist);
  float shadow = spot(turn(z-vec2(163.,807.),-.73),vec2(65.,135.));
  c = mix(c,vec3(.23,.61,.80),sat(foam*1.1));
  c += vec3(.41,.16,.30)*bell((bank.x-65.)/40.)*bell(bank.y/107.);
  c += vec3(.17,.11,.11)*foam*foam;
  c = mix(c,vec3(.146,.142,.34),shadow*.65);

  vec2 arc = z-vec2(353.+5.*sin(.67*t),720.5+6.*cos(.78*t));
  float h = arc.y+31.*sin(arc.x*.014+.035*t) - .00187*arc.x*arc.x;
  h -= 8.*veins.y+5.*twist.y;
  float a = arc.x;
  float light = bell(h/43.)*bell(a/132.);
  float streamlet = bell((h-23.)/13.)*bell((a+64.)/106.);
  float blue = bell(h/57.)*bell((a-32.)/192.)+.55*streamlet;
  c = mix(c,vec3(.14,.63,.83)+mist*.15,sat(.85*blue));
  c += vec3(.45,.25,.15)*light*light + vec3(.21,.16,.18)*streamlet;
  c += vec3(.16,.15,.14)*spot(vec2(a+19.,h),vec2(56.,14.));
  c = mix(c,vec3(.095,.12,.29),bell((h-56.)/22.)*bell((a+29.)/162.)*.85);

  float lower = arc.y-134.5-.0031*sq(a+10.)-9.*sin(.027*a-.87*t);
  float tide = bell(lower/44.)*bell((a+9.)/157.);
  c += vec3(.19,.32,.39)*tide*(.9+mist);
  c += vec3(.22,.065,.12)*bell((lower+2.)/18.)*bell((a-15.)/80.);
  float east = spot(turn(z-vec2(690.,822.),-.63),vec2(145.,71.));
  c = mix(c,vec3(.22,.64,.86),sat(east*.95));
  c += vec3(.48,.38,.26)*spot(z-vec2(603.,852.),vec2(34.,42.));
  float floorGlow = smoothstep(810.,959.,y);
  float trench = bell((x-144.-.25*(y-838.))/103.)*bell((y-857.)/132.);
  c = mix(c,vec3(.133,.089,.286),.59*trench);
  c += vec3(.16,.27,.39)*spot(vec2(x+32.,y-911.),vec2(91.,54.));
  c += vec3(.031,.027,.033)*bell((y-802.)/95.);
  c += vec3(.045,.03,.06)*bell((y-627.)/82.)*bell((x-710.)/181.);
  c += vec3(.127,.17,.21)*floorGlow*(.92+.52*stream.y);
  c += vec3(.057,.074,.098)*(mist+drift.x*.57);
  c += vec3(-.01,.04,.08)*bell((cloudY+57.)/49.)*smoothstep(400.,620.,p.x);
  c += vec3(.04,.04,.055)*bell((p.y-547.)/55.)*bell((p.x-640.)/140.);
  // Cross currents tint the upper layers independently of the pale arc.
  vec2 tideUV = turn(z-vec2(349.,618.),-.32);
  vec2 eddies = current(tideUV/vec2(87.,29.)+twist*.19, .31*t);
  float high = bell((p.y-612.)/97.);
  float bend = eddies.x+.71*stream.y+.53*veins.y +.22*twist.x+.17*fleck.y;
  float fold = sin(tideUV.y*.083+1.96*bend) + .69*bend;
  vec3 lapis = mix(vec3(.10,.33,.53),vec3(.46,.41,.71),.53+.43*eddies.y);
  c = mix(c,lapis,.41*high*(.64-.31*fold));
  c += (vec3(.068,.032,.041)*fold - vec3(.007,.012,.019))*high;
  c += vec3(.076,.074,.058)*bend*(.33+.46*high);
  c += vec3(.094,.009,.018)*smoothstep(.87,1.15,fold)*high;
  c += vec3(.017,.023,.049)*veins.y;
  float marbling = max(contour(fold-.91),contour(fold+.92))*.27;
  c = mix(c,vec3(.18,.27,.44),marbling*high);
  float flash = spot(sky-vec2(50.+12.*sin(.91*t),646.),vec2(74.,53.));
  float dawn = spot(vec2(x-94.,y-634.),vec2(121.,76.));
  c = mix(c,vec3(.93,.69,.84),sat(.27*dawn+.28*flash));
  c += vec3(.135,.108,.13)*flash + vec3(.045,.037,.059)*rose;
  c += vec3(.116,.099,.103)*spot(bank-vec2(7.,-22.),vec2(61.,96.));
  c += vec3(.015,.14,.17)*bell((h-27.)/16.)*bell((a+111.)/134.);
  c += vec3(.019,.061,.06)*bell((p.y-689.)/76.)*bell((x-287.)/210.);
  c += vec3(.035,.04,.049)*spot(vec2(p.x-357.,p.y-539.),vec2(181.,74.));
  float shade = bell((p.y-598.)/108.);
  c -= vec3(.081,.071,.064)*shade;
  c = mix(c,vec3(.50,.41,.73),.22*shade*smoothstep(420.,690.,p.x));
  c += vec3(.025,-.018,.02)*spot(vec2(a-168.,h-21.),vec2(101.,58.));
  c += vec3(.09,.014,.09)*spot(vec2(a+105.,h+5.),vec2(91.,33.));
  c += vec3(.055,.105,.138)*spot(z-vec2(32.,894.),vec2(82.,59.));
  c -= vec3(.027,.014,.024)*bell((p.y-839.)/53.);
  c += vec3(.038,.033,.021)*bell((p.y-562.)/44.) - vec3(.004,.01,0.)*bell((p.y-528.)/17.);
  c -= vec3(.041,.035,.04)*bell((p.y-683.)/46.) + vec3(.016,.011,.013)*bell((p.y-590.)/39.);
  c += vec3(.006,.016,.013)*bell((p.y-891.)/26.);
  c += vec3(.016,.032,.041)*bell((p.y-733.)/24.)*bell(a/158.);
  float core = spot(vec2(a+10.,h+1.),vec2(31.,11.));
  float oil = light+.22*streamlet+1.04*tide+.79*foam+.73*east+.18*orchid+.23*mist;
  oil += .093*veins.y+.044*twist.y+.018*fleck.x;
  c += vec3(.084,.034,.068)*smoothstep(.72,.83,oil)*tide;
  c -= vec3(.05,.022,.027)*tide;
  float wing = smoothstep(4.,143.,abs(p.x-360.)-360.);
  if (wing > 0.) {
    float ribbon = y-651.-75.*sin(.009*x+.23*t)-27.*cos(.017*x-.32*t);
    ribbon += 10.*veins.x+6.*twist.y;
    float pool = .5+.5*cos(.016*x+.77*sin(.024*y)+.19*t);
    float silk = bell((ribbon+44.*stream.y)/93.);
    float seam = bell((ribbon+11.*veins.y)/32.)*(.37+.66*pool);
    float wake = y-816.+49.*sin(.012*x+1.6)-21.*cos(.021*x+.51*t);
    float shoal = bell(wake/54.)*(.54+.47*sin(.018*x-.23*t));
    vec3 haze = mix(vec3(.48,.41,.75),vec3(.24,.68,.85),pool);
    c = mix(c,haze+.21*mist,wing*silk*.74);
    c += wing*(vec3(.28,.16,.19)*seam+vec3(.10,.30,.36)*shoal);
    c += wing*vec3(.36,.23,.22)*bell((ribbon-9.)/16.)*pow(pool,5.);
    c += wing*vec3(.23,.07,.14)*bell((wake+18.)/23.)*shoal;
    oil += wing*(.92*seam+.83*shoal+.17*silk);
  }
  float tracing = max(contour(oil-.66),max(contour(oil-.925),contour(oil-1.11)));
  c = mix(c,vec3(.94,.94,.87),smoothstep(.42,.56,core)*.82);
  c += vec3(.22,.018,.056)*(smoothstep(.74,.78,oil)-smoothstep(.89,.95,oil))*(.45+.5*drift.x);
  c += vec3(.034,.043,.066)*sin(oil*17.)*smoothstep(.58,.69,oil);
  c = mix(c,vec3(.14,.24,.38),sat(max(tracing*.56,contour(core-.5)*.57)*ctrl.w));
  c += vec3(.008,.016,.012)+.024*noise4(p*.46).xyz;
  return c;
}

void main() {
  vec2 p = gl_FragCoord.xy*pixel;
  p.x -= margin;
  p.y = 900.-p.y;
  float t=time;
  vec3 c = white;
  if (p.y>353.+min(0.,ctrl.x)) {
    float depth=shoreline(p,t);
    float alpha = smoothstep(473.+ctrl.x*.45,578.+ctrl.x*.45,p.y+8.*sin(.024*p.x)+5.*sin(.015*p.x+t));
    if (p.y<600.+max(0.,ctrl.x)) c=water(p,depth,t);
    if (p.y>455.+min(0.,ctrl.x*.45)) {
      vec2 sky = p + vec2(-4.+ptr.x*10.,2.+ptr.y*6.)*bell((p.y-724.)/50.);
      c=mix(c,galaxy(sky,t),alpha);
    }
    if (p.y<455.+max(0.,ctrl.x)) c=lettering(c,p,depth,t);
  } else if (p.y>282.) {
    c=lettering(c,p,-60.,t);
  }
  frag=vec4(c,1.);
}
`;
