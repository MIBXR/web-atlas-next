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
 float time=t*.76;
 float d=(p.y-302.)*.014;
 vec2 q=p/vec2(41.,12.)+vec2(time*.97,-time*1.29);
 q+=warp(q*.54+vec2(.5*time,.7*time))*.53;
 float h=n(q)+.5*n(q*2.75-time*.4)+.21*n(q*6.);
 vec3 c=mix(rgb(73.,158.,131.),rgb(142.,197.,226.),ramp(-.36,.31,h+.39*sin(p.x*.04)));
 c=mix(c,rgb(5.,150.,196.),line(h-.19,.11)*.63);
 c=mix(c,rgb(212.,208.,209.),line(h+.1,.085)*.84);
 float sun=.65*n(p/vec2(77.,92.)+vec2(.19*time,.08*time)+.29*warp(q*.8))+.81*cos((p.x-366.)*.042+time*2.24)*lens((p.x-360.)/122.);
 c=mix(c,ivory,ramp(.26,.34,sun+.11*sin(time*2.25+.5)-d*.092));
 c=mix(c,rgb(115.,186.,106.),ramp(.25,.4,h-.31*sin(p.y*.05))*ramp(225.,290.,abs(p.x-341.)));
 return mix(c,ink,.49*line(h,.067))+.049*noise4(q*8.).x;
}
float bend(float x,float k,float limit){
 float v=x*x*k/limit;
 float edge=max(0.,v-.68);
 return limit*(min(v,.68)+.32*edge*inversesqrt(.1024+edge*edge));
}
vec3 surface(vec2 p){
 float time=t*1.19;
 // Perspective increases the ripple frequency towards the vanishing point.
 float x=p.x-360.;
 float uTime=time*1.29+.17*sin(2.1*time+p.y*.022);
 float z=p.y+bend(x,.00015,23.);
 float far=ramp(529.,802.,z);
 float r=(z-463.)/260.;
 float k=exp(1.47*r);
 float center=lens((x+66.)/154.);
 // Keep the lateral flow shallow beyond the central perspective.
 float wing=max(0.,abs(x)-359.);
 float perspective=sign(x)*(min(abs(x),359.)+wing*inversesqrt(1.+wing*wing/49000.));
 vec2 q=vec2(x*.017+.016*perspective*r,12.5*(k-1.));
 q+=center*.21*warp(q*1.72+vec2(2.51,-3.17)*time);
 q.x+=.48*sin(q.y*.43+time*1.95)+time*.27;
 q.y+=.47*sin(q.x*.85+time*2.1)+.32*sin(time*2.25-.51*q.x);
 float near=1.-ramp(480.,654.,z);
 q+=(.066+.029*near)*warp(q*2.25+vec2(time*2.65,-time*3.25));
 q+=near*.086*warp(q*1.35+vec2(time*4.5,time*3.7));
 vec2 swell=warp(q*.43+vec2(-uTime*.46,uTime*.66))*ctrl.y;
 vec2 flow=q+vec2(.75,.72)*swell+vec2(uTime*.48,-uTime*.6);
 vec2 eddy=warp(flow*1.18+vec2(uTime*.23,uTime*.86))*ctrl.y;
 vec2 uv=flow+.31*eddy+.077*warp(flow*2.7-vec2(.81*time,time*1.55));
 float h=n(uv)+.24*n(2.05*uv+time*.32)+.045*n(3.9*uv);
 float w=clamp(.98*fwidth(h),.032,.34);
 vec3 blue=rgb(13.,154.,193.);
 vec3 c=mix(blue,rgb(103.,191.,224.),ramp(-.46,-.32,h));
 c=mix(c,rgb(169.,198.,218.),ramp(-.01,.08,h));
 c=mix(c,rgb(57.,174.,214.),ramp(.22,.31,h));
 c=mix(c,rgb(9.,146.,183.),ramp(.54,.61,h));
 float border=max(line(h+.38,w),max(line(h-.05,w*.82),line(h-.55,w)));
 float warm=length((p-vec2(63.,547.))/vec2(143.,92.));
 c=mix(c,rgb(250.,178.,163.),ramp(.01,.13,1.03-warm+.23*h+.19*swell.x+.16*eddy.x+.085*sin(time*2.41))*ramp(-.8,-.71,h));
 float tint=n(p/vec2(92.,46.)+vec2(.42,-.53)*time+.41*swell);
 float foliage=ramp(.24,.61,tint+.34*eddy.y+.21*h);
 c=mix(c,rgb(73.,151.,105.),foliage*.57*ramp(74.,191.,p.x));
 c=mix(c,ink,sat(border*mix(.53,.91,ramp(64.,162.,p.x))*ctrl.w));
 float pearl=ramp(510.,680.,p.x)*(1.-ramp(472.,630.,p.y));
 c=mix(c,rgb(180.,209.,214.),.42*pearl);
 c+=.038*eddy.y;
 vec2 padXY=p+vec2(10.,6.)*swell+vec2(5.,2.6)*eddy+vec2(14.*sin(time*2.22+p.y*.032),6.*cos(time*2.27+p.x*.03));
 vec4 leaf=texture(pads,(padXY-vec2(-720,420))/vec2(2160,360));
 vec3 padColor=mix(leaf.rgb,vec3(.61,.78,.15),ramp(.51,.79,eddy.x+sin(p.x*.08-time*2.3)*.38)*.55);
 c=mix(c,padColor,leaf.a*(1.-ramp(940.,1040.,abs(x)))*.82);
 c+=vec3(.006,.01,-.007)*(1.-far);
 c=mix(c,rgb(1.,154.,195.),far*.43);
 float glitter=line(h-.285,w*.88)*ramp(.63,.94,eddy.x+.22*swell.y);
 c=mix(c,vec3(1),sat(glitter*ctrl.z));
 float gleam=lens((p.x-258.-extra.y*20.)/43.)*lens((p.y-643.)/94.);
 c=mix(c,rgb(248.,203.,153.),sat(gleam*ramp(.29,.54,swell.x+.66*eddy.x+.82*h)*.93*ctrl.z));
 float sparkle=ramp(.52,.77,eddy.y+.5*swell.x)*line(h-.18,w*.95);
 c=mix(c,vec3(.96,1.,1.),sat(sparkle*center*ctrl.z));
 float caustic=lens((p.x-338.-extra.y*28.)/119.)*lens((p.y-586.)/175.);
 float sun=caustic*(.49+.21*eddy.x+.24*swell.y+.16*noise4(q*1.8-time).x)*ctrl.z;
 c+=vec3(.028,.141,.166)*max(sun,0.);
 c=mix(c,vec3(.9,1.,1.),sat(caustic*ramp(.54,.91,eddy.y+.21*swell.x)*line(h-.12,w*1.3)*ctrl.z));
 float lily=lens((abs(x)-173.)/66.)*ramp(493.,625.,p.y);
 c=mix(c,rgb(154.,189.,74.),lily*ramp(.39,.61,eddy.x+.48*h)*.56);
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
 vec2 bed=p/vec2(18.,23.);
 vec2 swell=warp(.62*bed+vec2(cos(t*1.52),sin(t*1.74)));
 vec2 drift=bed+.62*swell+.49*vec2(sin(2.14*t),cos(2.51*t));
 float veil=n(drift)+.29*n(bed*2.8-swell+vec2(cos(3.1*t),sin(2.8*t)));
 float f=lens(a.x/160.)*lens(a.y/143.);
 vec3 c=mix(rgb(61.,175.,199.),rgb(188.,206.,215.),sat(f*1.04+.28*veil-.26*ramp(.09,.35,veil)));
 c=mix(c,rgb(30.,164.,198.),.7*lens((a.x-12.+12.*veil)/21.)*lens(a.y/78.));
 // Sunlit sand
 if(p.y>851.){
  float time=t*1.87;
  float d=max(0.,p.y-866.);
  vec2 u=vec2((p.x-356.)/(12.+d*.205),log(1.+d*.014)*49.);
  vec2 waves=warp(u*.59+vec2(1.15,-2.38)*time);
  vec2 uv=u+waves*.52+vec2(time*1.27,time*3.31);
  uv.y+=1.92*sin(u.x*1.37+.61*waves.x+time*1.51)+.24*u.x;
  uv.x+=.49*waves.y+.24*n(u*2.4+time*3.5);
  float l=n(uv)+.41*n(uv*2.1-time*1.8);
  float stripe=ramp(.24,.52,l+.09*waves.x);
  vec3 sand=mix(rgb(100.,182.,204.),rgb(198.,206.,211.),ramp(-.68,.18,l+.68*cos(u.x*1.2+waves.y)));
  sand=mix(sand,ivory,stripe);
  sand=mix(sand,rgb(31.,167.,183.),.65*ramp(239.,353.,abs(a.x)));
  c=mix(c,sand,ramp(856.,877.,p.y));
 }
 // Mineral wash, broken edges and reflected light
 vec2 off=warp(p/13.)*2.12+warp(p/4.3)*1.05+warp(p/1.9)*.42;
 float side=max(0.,abs(p.x-360.)-360.);
 vec2 uv=(p+off-vec2(-720,600))/vec2(2160,418);
 vec4 rock=texture(rocks,uv);
 float stone=texture(rocks,(p-vec2(-720,600)+off*.34)/vec2(2160,418)).a;
 float shadow=texture(rocks,(p-vec2(-716,605)+off)/vec2(2160,418)).a;
 c=mix(c,rgb(26.,154.,188.),.48*shadow);
 vec3 dye=rock.rgb;
 float rim=max(0.,rock.a-texture(rocks,uv+vec2(.000267,.002)).a);
 float flake=n(p/13.)+.47*n(p/5.)+.22*n(p/2.8);
 dye+=.022*ramp(.6,.77,flake)-.034*ramp(.61,.77,-flake);
 vec2 w=p/vec2(21.,17.);
 vec2 field=warp(w*.67+vec2(1.83,-1.98)*t);
 vec2 ripple=w+.71*field+vec2(-2.34,1.91)*t;
 float sun=n(ripple)+.43*n(w*2.25+field+vec2(1.64,-1.95)*t);
 float mask=texture(light,uv+(field*8.+off*.19)/vec2(2160,418)).a;
 float face=ramp(.21,.69,dye.r);
 float bounce=ramp(.34,.89,sun+.31*mask);
 float strength=mask+.91*sun+.08*face;
 float direct=ramp(.77,1.16,strength);
 float glow=ramp(.13,1.08,mask+.54*sun);
 float back=1.-ramp(722.,796.,p.y);
 dye=mix(dye,rgb(146.,190.,218.),.13+.39*back);
 dye+=vec3(.055,.026,.01)*sun;
 dye=mix(dye,rgb(250.,193.,157.),bounce*(.09+.17*face));
 dye=mix(dye,rgb(113.,185.,218.),ramp(.31,.66,-sun)*.41);
 dye=mix(dye,rgb(253.,188.,165.),.48*glow);
 dye=mix(dye,vec3(1.,.94,.811),direct*ramp(.01,.55,mask+.15*face));
 dye+=vec3(.074,.067,.091)*glow;
 float fleck=n(w*3.2+field*1.3+vec2(2.1,-2.53)*t);
 dye+=vec3(.24,.24,.23)*mask*ramp(.45,.79,fleck+.4*sun);
 dye=mix(dye,ink,.81*rim);
 vec3 rockFace=mix(ink,dye,ramp(.32,1.,rock.a));
 rockFace=mix(rockFace,c,.23*lens(a.x/174.)*lens((a.y+90.)/97.));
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
  vec2 chop=warp(q*1.64+vec2(4.12,-2.56)*t);
  q+=.33*chop+.17*warp(q*3.4-t*3.83);
  q.y+=.59*sin(t*1.69+x*.023)+1.05*sin(t*.93+x*.007)+.27*sin(x*.083+t*2.7);
  q+=.69*warp(q*.69+vec2(.76,1.49)*t);
  float curl=n(q+vec2(-t*1.05,t*.57))+.43*n(2.15*q+t*.79)+.21*n(q*4.3-t*.7)+.07*n(q*8.);
  float level=p.y-464.-ctrl.x+(24.*curl+8.*sin(x*.018-t*1.86)+8.*cos(x*.009+t*.57))*ctrl.y;
  float shore=n(q*.32+vec2(t*.31,t*.14))+.33*curl;
  vec3 trees=mix(rgb(60.,156.,132.),rgb(0.,152.,192.),ramp(-.22,.18,shore+.32*curl));
  trees=mix(trees,rgb(118.,174.,133.),.67*ramp(.46,.58,curl));
  float bank=sin(p.x*.018-1.1*t-.84)+.37*cos(t*.63+p.x*.033);
  trees=mix(trees,rgb(55.,148.,112.),ramp(-.32,.6,bank+shore)*.87);
  float splinter=n(q*2.36+vec2(t*3.1,-t*3.16))+.56*n(q*5.2-t*2.);
  float lip=level+10.+11.*shore+14.*splinter+8.*bank;
  c=mix(c,trees,ramp(-1.8,1.8,lip));
  c=mix(c,ink,sat(.76*line(lip,3.2)*ctrl.w));
  c=mix(c,vec3(1),ramp(.32,.63,splinter+chop.y*.45));
  vec3 sea=surface(p);
  sea=mix(sea,trees,.58*(1.-ramp(3.,35.,level+15.*curl-16.*shore)));
  sea=mix(sea,ink,sat(.76*line(level-4.,max(1.2,fwidth(level)))*ctrl.w));
  c=mix(c,sea,ramp(1.,5.,level));
  c=mix(c,vec3(1),(1.-ramp(.12,.24,abs(curl+.4*shore+.27*n(q*3.1))))*(1.-ramp(3.,18.,level)));
  if(p.y>610.){
   vec3 under=pool(p);
   float horizon=1.-ramp(688.,782.,z+bend(x,.00034,31.)+11.*n(p/27.));
   c=mix(under,c,horizon);
   if(p.y<750.){
    vec4 rock=texture(rocks,(p-vec2(-720,600)+warp(p/6.)*.84)/vec2(2160,418));
    c=mix(c,under,(1.-ramp(910.,1060.,abs(x)))*rock.a*(1.-.055*ramp(113.,187.,abs(x))*(1.-ramp(636.,697.,p.y))));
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
  float amt=1.-sub*(.41+.31*n(q*2.35+t*.88));
  c=mix(c,ink,sat(stroke*amt*.97*ctrl.w));
  c=mix(c,sky(p),a*amt);
  c=mix(c,ink,sat(.32*sub*line(n(q*1.6),.125)*a*ctrl.w));
 }
 frag=vec4(c,1);
}`;
