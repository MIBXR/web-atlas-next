export const vertex = `
layout(location=0) in vec2 st;
uniform vec2 uViewport, uCursor, uClothGrid;
uniform vec4 uRect;
uniform float uCanvasH, uOverscan, uTime, uStretch, uActivity, uFlowPhase;
uniform float effects, amount, clothOn, rolling;
uniform vec3 uRipple;
uniform sampler2D lattice;
uniform vec4 wall, travel, view, corners;
uniform vec3 fold;
out vec2 uv;
out float zone, screenX, lighting, facing;
const float pi=3.14159265359;

vec3 displacement(vec2 q) {
  return texture(lattice,(q*(uClothGrid-1.)+.5)/uClothGrid).xyz;
}

vec2 ripple(vec2 pos,float height,float center) {
  if(uRipple.y<=0.) return pos;
  float delta=(1.-st.y-uRipple.x)/uRipple.z;
  float wave=uRipple.y*exp(-delta*delta);
  lighting+=delta*wave*3.;
  return pos+wave*vec2(pos.x-center,-.35*height);
}

vec2 bend(vec2 pixel) {
  vec2 mid=uRect.xy+.5*uRect.zw;
  vec3 d=displacement(st)*amount;
  vec2 p=mid+(pixel-mid+d.xy*vec2(1.,-1.)*uRect.w)*(1.+.8*d.z);
  vec2 h=1./(uClothGrid-1.);
  float dx=displacement(st+vec2(h.x,0.)).z-displacement(st-vec2(h.x,0.)).z;
  float dy=displacement(st+vec2(0.,h.y)).z-displacement(st-vec2(0.,h.y)).z;
  vec3 n=normalize(vec3(-vec2(dx*uRect.w/uRect.z,dy)/(2.*h),1.));
  vec3 l=normalize(vec3((uCursor-p)*vec2(1.,-1.),uRect.w*.6));
  lighting=(dot(n,l)-l.z)*amount;
  return p;
}

// 弧长描述从远墙落地、越过地面、沿近墙向上翻的剖面，zw 是截面切线。
vec4 profile(float s) {
  float r=wall.z, arc=r*.5*pi;
  float y=wall.x+wall.y;
  float floorLength=wall.w;
  s-=wall.y;
  if(s<0.) return vec4(y+s,0.,1.,0.);
  if(s<arc) {
    vec2 v=vec2(sin(s/r),cos(s/r));
    return vec4(y+r*v.x,r*(1.-v.y),v.y,v.x);
  }
  s-=arc;
  if(s<floorLength) return vec4(y+r,r+s,0.,1.);
  s-=floorLength;
  if(s<arc){
    vec2 v=vec2(cos(s/r),sin(s/r));
    return vec4(y+r*v.x,r+floorLength+r*v.y,-v.y,v.x);
  }
  return vec4(y-(s-arc),floorLength+2.*r,-1.,0.);
}

vec2 turn(float down) {
  vec4 section=profile(travel.x-st.y*travel.y);
  vec2 normal=vec2(-section.w,section.z);
  float amplitude=fold.x*(.65+.35*sin(pi*st.x))*sin(2.*pi*down+fold.y);
  vec3 point=vec3(travel.z+(st.x-.5)*travel.w,section.xy+normal*amplitude);
  vec2 look=view.yz-point.yz;
  facing=mix(dot(normal,look)/max(1.,length(look)),-1.,max(view.w,fold.z));
  lighting=0.;
  point.xy=ripple(point.xy,travel.y,travel.z);
  vec2 projected=view.xy+(point.xy-view.xy)*(view.z/max(200.,view.z-point.z));
  return mix(projected,mix(corners.xy,corners.zw,st),view.w);
}

void main(){
  uv=st;
  float down=1.-st.y;
  vec2 p=uRect.xy+vec2(st.x,down)*uRect.zw;
  lighting=0.;
  facing=1.;
  if(clothOn>.5) p=bend(p);
  p=ripple(p,uRect.w,uRect.x+.5*uRect.z);
  float trail=uStretch<0. ? st.y : down;
  float bendY=uStretch*effects*trail*uRect.w;
  p.y+=bendY*(1.+.45*sin(st.x*pi));
  p.x+=(.5-st.x)*uRect.z*.16*abs(uStretch)*effects*trail*trail;
  float height=p.y/uViewport.y;
  float band=pow(smoothstep(.55,1.,height),3.);
  float phase=down*3.55*6.2831+uFlowPhase;
  float energy=band*uActivity*effects;
  float flow=.035*energy*uRect.w;
  if(band>.001){
    p.y+=flow*sin(phase);
    p.x+=.35*flow*sin(.7*phase+st.x*pi+.3*uFlowPhase);
  }
  float flare=(1.+.25*sin(height*6.-.8*uTime+(st.x-.5)*2.2))*mix(.35,3.1,uActivity);
  p.x+=(st.x-.5)*uRect.z*.2*band*flare*effects;
  if(rolling>.5) p=turn(down);
  lighting=lighting*2.2+.22*energy*cos(phase);
  zone=band*effects;
  screenX=p.x/uViewport.x;
  gl_Position=vec4(2.*screenX-1.,1.-2.*(p.y+uOverscan)/(uCanvasH+2.*uOverscan),0.,1.);
}`

export const fragment = `
in vec2 uv;
in float zone, screenX, lighting, facing;
out vec4 result;
uniform sampler2D image, poster, label;
uniform vec2 crop, frame, spot;
uniform vec3 bars, ring, panel;
uniform vec4 disc, pull, pill, box, letters;
uniform float rotation, alpha, uTime, oil, posterMix, rolling, glassAlpha;

vec2 gradX, gradY, sampleUV;
vec3 photo(vec2 st) {
  vec3 live=textureGrad(image,st,gradX,gradY).rgb;
  if(posterMix>.001) live=mix(live,textureGrad(poster,st,gradX,gradY).rgb,posterMix);
  return live;
}
vec3 frosted(float hot) {
  vec3 sum=vec3(0.);
  for(int i=0;i<16;i++) {
    float a=float(i)*2.3999632;
    vec2 p=vec2(cos(a),sin(a))*sqrt((float(i)+.5)/16.)*8.;
    sum+=photo(sampleUV+p*crop/frame);
  }
  return mix(sum/16.,vec3((28.+20.*hot)/255.),glassAlpha);
}
vec3 iridescent(vec3 rgb) {
  float x=screenX*1.6+.7;
  float time=uTime*1.3;
  float wave=.55*sin(4.2*x+1.3*time)+.3*sin(9.7*x-2.*time)+.15*sin(17.*x+.7*time);
  float stripe=1.4*zone+.35*wave+.08*uTime;
  float energy=zone*oil, angle=.7*energy*sin(2.*stripe);
  vec3 axis=vec3(.57735);
  vec3 turned=cos(angle)*rgb+sin(angle)*cross(axis,rgb)+(1.-cos(angle))*axis*dot(axis,rgb);
  vec3 film=.5+.5*cos(6.2831*(stripe+vec3(0.,.33,.67)));
  return mix(turned,turned*(.7+.6*film)+.03*film,energy);
}
float paintBar(vec2 p,float scale,float aa) {
  if(scale<.002) return 0.;
  float halfHeight=6.*scale;
  vec2 q=abs(p-vec2(0.,(2.*bars.z-1.)*(6.-halfHeight)))-vec2(1.,halfHeight);
  float d=length(max(q,0.))+min(0.,max(q.x,q.y));
  return 1.-smoothstep(-aa,aa,d);
}
float edge(vec2 p) {
  vec2 dx=fwidth(p);
  return .75*max(dx.x,dx.y)+.0001;
}
vec3 play(vec3 rgb) {
  vec2 p=(uv*frame-ring.xy-pull.xy)/disc.y;
  float r=length(p), aa=edge(p);
  float covered=disc.x*(1.-smoothstep(ring.z-aa,ring.z+aa,r));
  if(covered>.001) rgb=mix(rgb,frosted(0.),covered);
  float turn=fract(atan(p.x,p.y)/6.2831853+1.);
  float progress=1.-smoothstep(disc.z-aa/(ring.z*6.2831853),disc.z,turn);
  float mask=(1.-smoothstep(.75-aa,.75+aa,abs(r-ring.z)))*mix(.14,1.,progress);
  vec2 icon=p-pull.zw/disc.y;
  mask=max(mask,paintBar(icon+vec2(3.,0.),bars.x,aa));
  mask=max(mask,paintBar(icon-vec2(3.,0.),bars.y,aa));
  if(disc.w>.002) {
    vec2 d=(icon-vec2(1.,0.))/(.6+.4*disc.w);
    float sd=max(-5.5-d.x,dot(vec2(d.x+5.5,abs(d.y)-6.5),normalize(vec2(6.5,11.))));
    mask=max(mask,disc.w*(1.-smoothstep(-aa,aa,sd)));
  }
  return mix(rgb,vec3(1.),mask*disc.x);
}
vec3 action(vec3 rgb){
  float c=cos(rotation), s=sin(rotation);
  vec2 pixel=box.xy+mat2(c,-s,s,c)*(uv*frame-box.xy);
  float aa=edge(pixel);
  vec2 d=abs((pixel-box.xy)/pill.w)-vec2(box.z-box.w,0.);
  float distanceToEdge=(length(max(d,0.))+min(0.,max(d.x,d.y))-box.w)*pill.w;
  float coverage=1.-smoothstep(-aa,aa,distanceToEdge);
  if(coverage>.001) {
    float outline=coverage-1.+smoothstep(-aa,aa,distanceToEdge+1.);
    rgb=mix(rgb,frosted(pill.y),coverage*pill.x);
    rgb=mix(rgb,vec3(1.),outline*mix(.14,.22,pill.y)*pill.x);
    float highlight=max(0.,1.-distance(pixel,spot)/90.);
    rgb=mix(rgb,vec3(1.),.08*pill.z*coverage*pill.x*highlight);
  }
  vec2 textUV=(pixel-letters.xy)/letters.zw;
  if(all(lessThanEqual(abs(textUV-.5),vec2(.5)))) rgb=mix(rgb,vec3(1.),textureLod(label,textUV,0.).a*pill.x);
  return rgb;
}
void main(){
  sampleUV=(uv-.5)*crop+.5;
  gradX=dFdx(sampleUV);
  gradY=dFdy(sampleUV);
  vec3 color=photo(sampleUV);
  if(zone>.001 && oil>0.) color=iridescent(color);
  color*=clamp(1.+lighting,.55,1.45);
  if(disc.x>.002) color=play(color);
  if(pill.x>.002) color=action(color);
  float a=alpha;
  if(rolling>.5) {
    if(facing<0.) color=vec3(10./255.)*(1.+lighting*.6/2.2);
    vec2 q=abs((uv-.5)*panel.xy)-.5*panel.xy+panel.z;
    float d=length(q)-panel.z;
    float aa=max(.0001,fwidth(d));
    if(panel.z>0. && min(q.x,q.y)>0.) a*=1.-smoothstep(-aa,aa,d);
  }
  result=vec4(color*a,a);
}`

export const sheen = `
uniform float height, inset, tension, clock;
in vec2 uv;
out vec4 color;
void main(){
  float above=gl_FragCoord.y-inset;
  if(above<0.) discard;
  float v=above/(height*.28*(.25+.75*tension));
  float wave=.6*sin(7.*uv.x+.9*clock)+.3*sin(19.*uv.x-1.3*clock+3.*v);
  float drop=1.-smoothstep(0.,1.,v+.06*wave);
  float phase=v*(1.8-.8*tension)+.12*wave+.07*clock;
  vec3 rgb=.5+.5*cos(6.2831*(phase+vec3(0.,.33,.67)));
  vec3 bands=mix(vec3(dot(rgb,vec3(.333))),rgb,.55)*drop*drop*.26;
  vec3 lit=tension*(bands+.3*exp(-above/(2.+6.*tension)));
  color=vec4(lit,max(max(lit.r,lit.g),lit.b));
}`
