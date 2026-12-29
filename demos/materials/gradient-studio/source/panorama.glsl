// X is measured in card widths. The centerline is fitted to the ten original panels.
float pathY(float x) {
  float a = x - (time - START_TIME) * TAU / 12.;
  return .560 + .140*cos(a) - .134*sin(a)
       + .046*cos(2.*a) + .037*sin(2.*a)
       - .006*cos(3.*a) - .008*sin(3.*a);
}

float stripMid(float x) {
  return pathY(x * R.y / R.x);
}

float stripRibbon(vec2 p) {
  float x = p.x * R.y / R.x;
  float slope = (pathY(x+.005)-pathY(x-.005)) * R.y / (.01*R.x);
  float width = .322 + .014*cos(1.65*x+(time-START_TIME)*TAU/6.) + .035*cos(.84*x-.25-(time-START_TIME)*TAU/12.);
  return (p.y - pathY(x)) / (width * sqrt(1.+.47*slope*slope));
}

#define mid stripMid
#define ribbon stripRibbon
#define main shadePanel

#include "surface-pass"

#undef main

void main() {
  shadePanel();
  // Keep the ribbon visible at the edges of strongly refracting surfaces.
  vec2 px = vec2(gl_FragCoord.x,R.y*unit-gl_FragCoord.y)/unit;
  float u = px.x/R.x;
  float margin = min(u,1.-u);
  float fade = surf==2 ? .122 : surf==1 ? .063 : surf==8 ? .062 : surf==0 ? .031 : .0;
  if (fade>0.) o.rgb = mix(ramp(T(px)),o.rgb,smoothstep(.0,fade,margin));
}
