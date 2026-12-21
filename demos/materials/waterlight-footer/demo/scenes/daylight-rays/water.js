const planeVS=`#version 300 es
void main(){
 vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);
 gl_Position=vec4(p,0.,1.);
}`;
const waterFS=`#version 300 es
precision highp float;
uniform vec4 view,ctrl;
uniform vec3 extra;
uniform float t,margin;
uniform sampler2D randoms,type,rocks,light,pads,links;
out vec4 frag;
#define ramp(a,b,x) smoothstep(a,b,x)
float sat(float x){return clamp(x,0.,1.);}
vec3 rgb(float r,float g,float b){return vec3(r,g,b)/255.;}
vec4 noise4(vec2 p){
 vec2 f=fract(p);
 return texture(randoms,(floor(p)+f*f*(3.-2.*f)+.5)/256.)*2.-1.;
}
float n(vec2 p){return noise4(p).x;}
vec2 warp(vec2 p){return noise4(p).yz;}

float line(float a,float w){return 1.-ramp(.12*w,1.22*w,abs(a));}
float lens(float x){return exp(-x*x);}
const vec3 ink=vec3(.018,.482,.64);
const vec3 ivory=vec3(1.,.949,.824);
vec3 sky(vec2 p){
 float d=(p.y-302.)*.014;
 vec2 q=p/vec2(41.,12.)+vec2(t*.97,-t*1.29);
 q+=warp(q*.54+vec2(.5*t,.7*t))*.53;
 float h=n(q)+.5*n(q*2.75-t*.4)+.21*n(q*6.);
 vec3 c=mix(rgb(73.,158.,131.),rgb(142.,197.,226.),ramp(-.36,.31,h+.39*sin(p.x*.04)));
 c=mix(c,rgb(5.,150.,196.),line(h-.19,.11)*.63);
 c=mix(c,rgb(212.,208.,209.),line(h+.1,.085)*.84);
 float sun=.65*n(p/vec2(77.,92.)+vec2(.19*t,.08*t)+.29*warp(q*.8))+.81*cos((p.x-366.)*.042+t*2.24)*lens((p.x-360.)/122.);
 c=mix(c,ivory,ramp(.26,.34,sun+.18*sin(t*2.25+.5)-d*.092));
 c=mix(c,rgb(142.,197.,10.),ramp(.25,.4,h-.31*sin(p.y*.05))*ramp(225.,290.,abs(p.x-341.)));
 return mix(c,ink,.49*line(h,.067))+.049*noise4(q*8.).x;
}
float bend(float x,float k,float limit){
 float v=x*x*k/limit;
 float edge=max(0.,v-.68);
 return limit*(min(v,.68)+.32*edge*inversesqrt(.1024+edge*edge));
}
vec3 surface(vec2 p){
 // Perspective increases the ripple frequency towards the vanishing point.
 float x=p.x-360.;
 float uTime=t*1.29+.17*sin(2.1*t+p.y*.022);
 float z=p.y+bend(x,.00032,48.);
 float far=ramp(529.,802.,z);
 float r=(z-463.)/260.;
 float k=exp(1.47*r);
 // Keep the lateral flow shallow beyond the central perspective.
 float wing=max(0.,abs(x)-359.);
 float perspective=sign(x)*(min(abs(x),359.)+wing*inversesqrt(1.+wing*wing/49000.));
 vec2 q=vec2(x*.018+.019*perspective*r,10.8*(k-1.));
 q.x+=.48*sin(q.y*.43+t*1.95)+t*.27;
 q.y+=.47*sin(q.x*.85+t*2.1)+.32*sin(t*2.25-.51*q.x);
 float near=1.-ramp(480.,654.,z);
 q+=(.066+.029*near)*warp(q*2.25+vec2(t*2.65,-t*3.25));
 q+=near*.11*warp(q*1.35+vec2(t*4.5,t*3.7));
 vec2 swell=warp(q*.43+vec2(-uTime*.46,uTime*.66))*ctrl.y;
 vec2 flow=q+vec2(.75,.72)*swell+vec2(uTime*.48,-uTime*.6);
 vec2 eddy=warp(flow*1.18+vec2(uTime*.23,uTime*.86))*ctrl.y;
 vec2 uv=flow+.31*eddy+.077*warp(flow*2.7-vec2(.81*t,t*1.55));
 float h=n(uv)+.24*n(2.05*uv+t*.32)+.045*n(3.9*uv);
 float w=clamp(.98*fwidth(h),.032,.34);
 vec3 blue=rgb(19.,159.,199.);
 vec3 c=mix(blue,rgb(103.,191.,224.),ramp(-.46,-.32,h));
 c=mix(c,rgb(148.,193.,221.),ramp(-.01,.08,h));
 c=mix(c,rgb(57.,174.,214.),ramp(.22,.31,h));
 c=mix(c,rgb(9.,146.,183.),ramp(.54,.61,h));
 float border=max(line(h+.38,w),max(line(h-.05,w*.82),line(h-.55,w)));
 float warm=length((p-vec2(72.,552.))/vec2(127.,54.));
 c=mix(c,rgb(250.,178.,163.),ramp(.01,.13,.78-warm+.42*h+.32*swell.x+.25*eddy.x+.085*sin(t*2.41))*ramp(-.44,-.34,h));
 c=mix(c,ink,sat(border*.87*ctrl.w));
 c+=.038*eddy.y;
 vec2 padXY=p+vec2(10.,6.)*swell+vec2(5.,2.6)*eddy+vec2(14.*sin(t*2.22+p.y*.032),6.*cos(t*2.27+p.x*.03));
 vec4 leaf=texture(pads,(padXY-vec2(-720,420))/vec2(2160,360));
 vec3 padColor=mix(leaf.rgb,vec3(.65,.8,.07),ramp(.51,.79,eddy.x+sin(p.x*.08-t*2.3)*.38)*.55);
 c=mix(c,padColor,leaf.a*(1.-ramp(940.,1040.,abs(x)))*.9);
 c+=vec3(.006,.01,-.007)*(1.-far);
 c=mix(c,rgb(1.,154.,195.),far*.43);
 float glitter=line(h-.285,w*.88)*ramp(.63,.94,eddy.x+.22*swell.y);
 c=mix(c,vec3(1),sat(glitter*ctrl.z));
 float caustic=lens((p.x-338.-extra.y*28.)/119.)*lens((p.y-586.)/175.);
 float sun=caustic*(.49+.21*eddy.x+.24*swell.y+.16*noise4(q*1.8-t).x)*ctrl.z;
 c+=vec3(.016,.175,.174)*max(sun,0.);
 c=mix(c,vec3(.9,1.,1.),sat(caustic*ramp(.54,.91,eddy.y+.21*swell.x)*line(h-.12,w*1.3)*ctrl.z));
 return c;
}
vec3 coast(vec3 color,vec2 p,float side){
 if(side<20.)return color;
 float depth=ramp(620.,1018.,p.y);
 float slope=n(p/vec2(143.,82.))+.37*n(p/vec2(39.,33.));
 vec3 shore=mix(rgb(25.,162.,195.),rgb(1.,125.,165.), ramp(.15,.8,depth+.34*slope));
 if(side>428.){
  float ledge=p.y+64.*n(vec2(p.x/173.,9.))+19.*n(p/49.)+4.*n(p/8.);
  float rim=p.y+41.*n(vec2(p.x/97.,18.))+14.*n(p/32.);
  shore=mix(shore,rgb(129.,195.,224.),.51*ramp(687.,695.,ledge));
  shore=mix(shore,rgb(3.,123.,167.),.53*ramp(714.,721.,ledge+slope*16.));
  shore=mix(shore,rgb(129.,195.,224.),.58*ramp(816.,825.,rim));
  shore=mix(shore,rgb(3.,123.,167.),.71*ramp(849.,854.,rim+18.*slope));
  shore+=.043*n(p/vec2(23.,14.))+.019*n(p/6.);
 }
 return mix(color,shore,.16*ramp(20.,510.,side)+.84*ramp(465.,710.,side));
}
vec3 pool(vec2 p){
 vec2 a=p-vec2(360,866);
 vec2 shaftUV=p/vec2(30.,66.)+vec2(.46,-.73)*t;
 float veil=n(shaftUV+warp(shaftUV)*.29)+.31*n(shaftUV*3.);
 float f=lens(a.x/145.)*lens(a.y/152.);
 vec3 c=mix(rgb(8.,169.,202.),rgb(188.,206.,215.),sat(f*1.3+.16*veil-.26*ramp(.16,.23,veil)));
 // Sunlit sand
 if(p.y>851.){
  float d=max(0.,p.y-866.);
  vec2 u=vec2((p.x-356.)/(12.+d*.25),log(1.+d*.014)*62.);
  vec2 waves=warp(u*.59+vec2(1.15,-2.38)*t);
  vec2 uv=u+waves*.52+vec2(t*1.27,t*3.31);
  uv.y+=2.9*sin(u.x*1.37+.61*waves.x+t*1.51)+.39*u.x;
  uv.x+=.49*waves.y+.24*n(u*2.4+t*3.5);
  float l=n(uv)+.41*n(uv*2.1-t*1.8);
  float stripe=ramp(.41,.62,l+.09*waves.x);
  vec3 sand=mix(rgb(122.,197.,219.),rgb(192.,204.,211.),ramp(-.68,.18,l+.68*cos(u.x*1.2+waves.y)));
  sand=mix(sand,ivory,stripe);
  sand=mix(sand,rgb(32.,175.,205.),.71*ramp(225.,322.,abs(a.x)));
  c=mix(c,sand,ramp(856.,877.,p.y));
 }
 // Mineral wash, broken edges and reflected light
 vec2 off=warp(p/13.)*2.45+warp(p/4.3)*1.05+warp(p/1.9)*.42;
 float side=max(0.,abs(p.x-360.)-360.);
 vec2 uv=(p+off-vec2(-720,600))/vec2(2160,418);
 vec4 rock=texture(rocks,uv);
 float stone=texture(rocks,(p-vec2(-720,600)+off*.34)/vec2(2160,418)).a;
 float shadow=texture(rocks,(p-vec2(-714,607)+off)/vec2(2160,418)).a;
 c=mix(c,rgb(47.,172.,206.),.56*shadow);
 vec3 dye=rock.rgb;
 float flake=n(p/13.)+.47*n(p/5.)+.22*n(p/2.8);
 dye+=.022*ramp(.6,.77,flake)-.034*ramp(.61,.77,-flake);
 vec2 flow=vec2(2.22,-2.57)*t;
 vec2 w=p/vec2(25.,16.);
 vec2 field=warp(w*.73+flow);
 float sun=n(w+.46*field+vec2(-2.23,1.54)*t)+.37*n(w*2.6+flow);
 float mask=texture(light,uv+(field*6.1+off*.19)/vec2(2160,418)).a;
 float caustic=ramp(.34,.53,mask+.98*sun-.34);
 float reflection=texture(light,uv+(field*13.+vec2(-8.,6.))/vec2(2160,418)).a;
 float lightSide=ramp(.33,.74,dye.r);
 float dapples=ramp(.41,.66,sun+.44*reflection)*lightSide;
 dye=mix(dye,mix(rgb(130.,193.,218.),rgb(253.,171.,159.),ramp(.79,.95,dye.r)),.58*dapples);
 dye=mix(dye,ivory,sat(caustic*sat(mask*1.32)+.7*ramp(.72,.89,sun+.42*reflection)*reflection*lightSide));
 dye+=vec3(1.,.66,.31)*(.038*mask);
 float litBand=ramp(.48,.68,n(p/vec2(19.,11.)+field*.49+flow*.67)+.23*sun);
 dye=mix(dye,dye+vec3(.142,.043,.012),litBand*lightSide);
 vec3 rockFace=mix(ink,dye,ramp(.16,.99,rock.a));
 rockFace=mix(rockFace,c,.37*lens(a.x/174.)*lens((a.y+90.)/97.));
 return coast(mix(c,rockFace,max(rock.a,stone)),p,side);
}
void main(){
 vec2 p=vec2(gl_FragCoord.x,view.y-gl_FragCoord.y)/view.z;
 p.x+=view.x;p.y+=view.w;
 if(p.y<290.){
  if(extra.x<.5){frag=vec4(1);return;}
  vec2 origin=round(vec2(-view.x,margin)*view.z);
  vec2 pixel=vec2(gl_FragCoord.x,view.y-gl_FragCoord.y)-origin;
  frag=texture(links,pixel/vec2(textureSize(links,0)));
  frag=vec4(mix(vec3(1),frag.rgb,frag.a),1);
  return;
 }
 float x=p.x-360.;
 float z=p.y+bend(x,.00044,51.);
 vec3 c=vec3(1);
 if(p.y>=778.) c=pool(p);
 else if(p.y>312.){
  vec2 q=p/vec2(36.,11.);
  vec2 chop=warp(q*1.64+vec2(3.7,-2.14)*t);
  q+=.33*chop+.17*warp(q*3.4-t*3.37);
  q.y+=.59*sin(t*1.69+x*.023)+1.05*sin(t*.93+x*.007)+.27*sin(x*.083+t*2.7);
  q+=.69*warp(q*.69+vec2(.76,1.49)*t);
  float curl=n(q+vec2(-t*1.05,t*.57))+.43*n(2.15*q+t*.79)+.21*n(q*4.3-t*.7)+.07*n(q*8.);
  float level=p.y-461.-ctrl.x+(24.*curl+8.*sin(x*.018-t*1.86)+8.*cos(x*.009+t*.57))*ctrl.y;
  float shore=n(q*.32+vec2(t*.31,t*.14))+.33*curl;
  vec3 trees=mix(rgb(60.,156.,132.),rgb(0.,152.,192.),ramp(-.22,.18,shore+.32*curl));
  trees=mix(trees,rgb(118.,174.,133.),.67*ramp(.46,.58,curl));
  float bank=sin(p.x*.018-1.1*t-.84)+.37*cos(t*.63+p.x*.033);
  trees=mix(trees,rgb(55.,148.,112.),ramp(-.32,.6,bank+shore)*.87);
  float splinter=n(q*2.36+vec2(t*3.1,-t*3.16))+.56*n(q*5.2-t*2.);
  float lip=level+9.+13.*shore+15.*splinter+8.*bank;
  c=mix(c,trees,ramp(-1.8,1.8,lip));
  c=mix(c,ink,sat(.76*line(lip,3.2)*ctrl.w));
  c=mix(c,vec3(1),ramp(.32,.63,splinter+chop.y*.45));
  vec3 sea=surface(p);
  sea=mix(sea,ink,sat(.76*line(level-4.,max(1.2,fwidth(level)))*ctrl.w));
  c=mix(c,sea,ramp(1.,5.,level));
  c=mix(c,vec3(1),(1.-ramp(.12,.24,abs(curl+.4*shore+.27*n(q*3.1))))*(1.-ramp(3.,25.,level)));
  if(p.y>610.){
   vec3 under=pool(p);
   float horizon=1.-ramp(697.,778.,z+bend(x,.00034,31.)+11.*n(p/27.));
   c=mix(under,c,horizon);
   if(p.y<750.){
    vec4 rock=texture(rocks,(p-vec2(-720,600)+warp(p/6.)*.84)/vec2(2160,418));
    c=mix(c,under,(1.-ramp(910.,1060.,abs(x)))*rock.a*(1.-.42*ramp(113.,187.,abs(x))*(1.-ramp(636.,697.,p.y))));
   }
  }
 }
 if(p.y<523.){
  float sub=ramp(418.+ctrl.x,481.+ctrl.x,p.y);
  vec2 q=p/vec2(54.,11.)+vec2(.64,-.7)*t;
  vec2 uv=(p-vec2(0,290)+sub*sub*ctrl.y*(warp(q)*10.+warp(q*3.)*3.5))/vec2(720,240);
  vec2 e=vec2(.78/720.,.78/240.);
  float a=texture(type,uv).a;
  float stroke=max(max(texture(type,uv+e.xy).a,texture(type,uv-e.xy).a),
    max(texture(type,uv+vec2(e.x,-e.y)).a,texture(type,uv+vec2(-e.x,e.y)).a));
  float amt=1.-sub*(.5+.36*n(q*2.35+t*.88));
  c=mix(c,ink,sat(stroke*amt*.86*ctrl.w));
  c=mix(c,sky(p),a*amt);
  c=mix(c,ink,sat(.32*sub*line(n(q*1.6),.125)*a*ctrl.w));
 }
 frag=vec4(c,1);
}`;
