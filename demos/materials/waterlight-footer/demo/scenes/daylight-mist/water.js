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
float spot(vec2 p,vec2 center,vec2 radius){
 vec2 d=(p-center)/radius;return exp(-dot(d,d));
}
const vec3 ink=vec3(.19,.574,.681);
const vec3 ivory=vec3(1.,.939,.83);
const vec3 blue=vec3(.274,.683,.819);
const vec3 mist=vec3(.753,.796,.836);
vec3 sky(vec2 p){
 vec2 q=p/vec2(48.,10.)+vec2(.89,-1.31)*t;
 q+=warp(q*.63+.84*t)*.5;
 float a=n(q)+.39*n(q*2.5)+.22*n(q*5.);
 float fill=.64*ramp(325.,459.,p.y)+.49*lens((p.x-355.)/139.);
 vec3 c=mix(ivory,mist,ramp(.72,.91,a+fill*.36));
 c=mix(c,ink,.65*line(a-.64,.085)*fill);
 c=mix(c,blue,ramp(.93,1.15,a+.58*fill)*fill);
 return c;
}
float bend(float x,float k,float limit){
 float v=x*x*k/limit;
 float edge=max(0.,v-.68);
 return limit*(min(v,.68)+.32*edge*inversesqrt(.1024+edge*edge));
}
vec3 surface(vec2 p){
 float x=p.x-360.;
 float z=p.y+bend(x,.000085,48.);
 float r=(z-463.)/260.;
 float near=1.-ramp(480.,654.,z);
 float center=lens(x/165.);
 float s=t*.91;
 // Keep the lateral flow shallow beyond the central perspective.
 float wing=max(0.,abs(x)-359.);
 float perspective=sign(x)*(min(abs(x),359.)+wing*inversesqrt(1.+wing*wing/49000.));
 vec2 q=vec2(x*.019+.022*perspective*r,10.6*(exp(1.61*r)-1.));
 q.x+=.37*sin(q.y*.43+s*1.95)+s*.27;
 q.y+=.41*sin(q.x*.85+s*2.1)+.27*sin(s*2.25-.51*q.x);
 q+=(.036+.101*center+.074*(1.-near))*warp(q*2.3+vec2(1.83,-2.04)*t);
 vec2 swell=warp(q*.46+vec2(-s*.44,s*.56))*ctrl.y;
 vec2 flow=q+vec2(.56,.48)*swell+vec2(s*.58,-s*.71);
 vec2 eddy=warp(flow*1.14+vec2(s*.23,s*.86))*ctrl.y;
 vec2 uv=flow+.28*eddy+.053*warp(flow*2.7-vec2(.81,1.55)*s);
 float h=n(uv)+.216*n(2.05*uv+s*.32)+.061*n(3.9*uv);
 // Keep a fine ink edge as the ripples recede.
 float w=clamp(.54*fwidth(h),.052,.245);
 float band=z+16.*sin(p.x*.017+s)+25.*swell.y+11.*eddy.x;
 float cool=ramp(538.,665.,band+.091*x*inversesqrt(1.+x*x/305000.)+center*10.);
 float yellow=ramp(60.,148.,p.x+34.*swell.x)*(1.-ramp(548.,727.,p.x+34.*eddy.x));
 float wash=ramp(.18,.27,h+.37*swell.x+.19*eddy.y)*yellow*(1.-.67*cool);
 vec3 c=mix(mist,blue,sat(cool*(.79-.51*h)+.092*center-.15*swell.y));
 c=mix(c,ivory,wash);
 float bank=n(p/vec2(88.,53.)+vec2(-.27,.46)*t)+swell.x*.21;
 float rim=(1.-center)*near;
 c=mix(c,mist,rim*ramp(.19,.59,bank));
 c=mix(c,ivory,.85*rim*ramp(.12,.52,-bank)*yellow);
 float shore=1.-ramp(453.,542.,p.y+17.*swell.x);
 c=mix(c,ivory,shore*yellow*ramp(-.32,.22,bank+.49*eddy.y)*.65);
 float contour=max(line(h-.22-.37*swell.x-.19*eddy.y,w),.89*line(h+.36,w));
 float paper=ramp(-.76,.58,swell.x+.39*eddy.x+.46*center);
 c=mix(c,ink,sat(contour*paper*(.69+.31*near)*ctrl.w));
 float lace=line(h-.13,w)*ramp(-.17,.68,eddy.x+.3*swell.y);
 c=mix(c,ink,sat(.64*lace*ctrl.w));
 c+=.015*eddy.y;
 float current=line(p.y-656.+.263*x*inversesqrt(1.+x*x/274000.)+8.*swell.x+3.*eddy.x,24.)*ramp(93.,251.,x);
 c=mix(c,blue,.67*current);
 c=mix(c,mist,ramp(104.,311.,abs(x))*near*.27);
 float shiver=n(uv*2.71+.35*s)+.42*n(uv*5.8);
 float sun=lens((x+24.-extra.y*28.)/137.)*ctrl.z;
 c=mix(c,ivory,sat(sun*ramp(.57,.84,shiver)*(.54+.29*cool)));
 c+=vec3(.018,.13,.13)*sun*(.39+.51*eddy.x+.28*shiver);
 float distanceWash=ramp(545.,646.,p.y)*(1.-ramp(653.,712.,p.y));
 float ripple=n(uv*1.8+vec2(-1.24,1.61)*t);
 c=mix(c,ivory,.47*distanceWash*ramp(.44,.74,ripple+.28*eddy.x));
 vec2 padXY=p+vec2(10.,6.)*swell+vec2(5.,2.6)*eddy+vec2(12.*sin(s+p.y*.032),5.*cos(s+p.x*.03));
 vec4 leaf=texture(pads,(padXY-vec2(-720,420))/vec2(2160,360));
 c=mix(c,mix(mist,ivory,leaf.r),leaf.a*(1.-ramp(940.,1040.,abs(x)))*.52);
 return c;
}
// The horizontal scale opens toward the foreground.
vec3 sand(vec2 p){
 float d=max(0.,p.y-850.);
 vec2 u=vec2((p.x-356.)/(13.+d*.245),log(1.+d*.013)*58.);
 u.y-=1.28*u.x;
 vec2 field=warp(.56*u+vec2(1.29,-1.47)*t);
 vec2 uv=u+field*.38+vec2(1.45,3.41)*t;
 uv.y+=2.18*sin(u.x*1.39+.57*field.x+t*1.34);
 float h=n(uv)+.25*n(uv*2.1-1.25*t);
 float stripe=ramp(.33,.49,h+.13*field.x);
 return mix(rgb(185.,202.,213.),ivory,stripe);
}
vec2 brokenEdge(vec2 p){
 return warp(p/13.)*2.26+warp(p/4.3)*.86+warp(p/1.9)*.41;
}
vec3 coast(vec3 color,vec2 p,float side){
 if(side<20.)return color;
 float depth=ramp(620.,1018.,p.y);
 float slope=n(p/vec2(143.,82.))+.37*n(p/vec2(39.,33.));
 vec3 shore=mix(mist,mix(blue,mist,.49), ramp(.15,.8,depth+.34*slope));
 if(side>428.){
  float ledge=p.y+64.*n(vec2(p.x/173.,9.))+19.*n(p/49.)+4.*n(p/8.);
  float rim=p.y+41.*n(vec2(p.x/97.,18.))+14.*n(p/32.);
  shore=mix(shore,ivory,.51*ramp(687.,695.,ledge));
  shore=mix(shore,blue,.53*ramp(714.,721.,ledge+slope*16.));
  shore=mix(shore,ivory,.58*ramp(816.,825.,rim));
  shore=mix(shore,blue,.71*ramp(849.,854.,rim+18.*slope));
  shore+=.043*n(p/vec2(23.,14.))+.019*n(p/6.);
 }
 return mix(color,shore,.16*ramp(20.,510.,side)+.84*ramp(465.,710.,side));
}
vec3 pool(vec2 p){
 float x=p.x-360.;
 vec2 off=brokenEdge(p);
 vec2 field=warp(p/vec2(31.,22.)+vec2(.92,-1.2)*t);
 vec2 w=p/vec2(24.,16.)+.38*field;
 float sun=n(w+vec2(-1.25,1.07)*t)+.36*n(w*2.5+.87*t);
 float glow=1.-ramp(82.,116.,abs(x)+14.*sun+13.*field.y+22.*sin(1.4*t));
 vec3 c=mix(mist,rgb(250.,241.,212.),glow);
 c=mix(c,blue,.41*(1.-glow)*(1.-ramp(689.,805.,p.y)));
 c=mix(c,sand(p),ramp(837.,871.,p.y));
 float side=max(0.,abs(x)-360.);
 vec2 uv=(p+off-vec2(-720,600))/vec2(2160,418);
 vec4 rock=texture(rocks,uv);
 vec3 dye=rock.rgb+vec3(.004,.015,.005);
 float flicker=n(w*.71+vec2(-.64,1.43)*t)+.29*n(w*1.96-t*.7);
 float mask=texture(light,uv+(field*15.+off*.54+vec2(7.,4.)*sin(t*1.7+p.yx*.052))/vec2(2160,418)).a;
 float caustic=ramp(.32,.48,mask+.6*sun+.28*flicker-.15*(1.-mask));
 caustic*=.13+.87*ramp(.01,.25,mask+.17*ramp(748.,816.,p.y));
 float edge=1.-ramp(.31,.67,dye.r);
 float fade=ramp(841.,955.,p.y+14.*sun);
 dye=mix(dye,mist,fade*edge);
 float ledge=ramp(729.,777.,p.y)*(1.-ramp(808.,844.,p.y));
 float center=glow*(1.-ramp(844.,875.,p.y))*(1.-.8*ledge);
 dye=mix(dye,blue,.17*ledge);
 float azure=ramp(947.,1017.,p.y+36.*sun+6.*field.x)*ramp(154.,328.,abs(x)+sun*39.);
 dye=mix(dye,blue,azure*.91);
 float stain=ramp(.53,.88,flicker)*ramp(821.,975.,p.y)*ramp(133.,268.,abs(x));
 stain+=.17*ramp(.61,.99,sun)*ramp(170.,311.,abs(x));
 dye=mix(dye,blue,stain*.66);
 // Light pools on the upper facets and breaks up along the shaded rim.
 float bounce=spot(p,vec2(73.,840.),vec2(88.,48.))+spot(p,vec2(623.,847.),vec2(115.,47.));
 caustic=max(caustic,ramp(.22,.54,bounce+.48*flicker-.42)*.89);
 dye=mix(dye,ivory,max(caustic,center)*(1.-edge));
 dye+=.014*sun+.009*n(p/9.)+.005*n(p/2.7);
 vec3 face=mix(mix(ink,mist,fade),dye,ramp(.14,.94,rock.a));
 c=mix(c,face,rock.a*(1.-.16*ramp(944.,1013.,p.y+12.*sun)));
 return coast(c,p,side);
}
vec3 lettering(vec2 p,vec3 c){
 float sub=ramp(385.+ctrl.x,506.+ctrl.x,p.y);
 vec2 q=p/vec2(54.,11.)+vec2(.86,-1.31)*t;
 vec2 shift=warp(q)*9.+warp(q*3.)*3.2+warp(q*5.+t)*1.4;
 vec2 uv=(p-vec2(0,290)+sub*sub*ctrl.y*shift+.36*warp(q*1.2+t)*ramp(299.,458.,p.y))/vec2(720,240);
 vec2 e=vec2(.85/720.,.85/240.);
 float a=texture(type,uv).a;
 float stroke=max(max(texture(type,uv+e.xy).a,texture(type,uv-e.xy).a),
   max(texture(type,uv+vec2(e.x,-e.y)).a,texture(type,uv+vec2(-e.x,e.y)).a));
 float amt=1.-sub*(.18+.31*n(q*2.35+t*1.1));
 c=mix(c,ink,sat(stroke*amt*.91*ctrl.w));
 return mix(c,sky(p),a*amt);
}
vec3 reflections(vec2 p,vec3 c){
 vec2 q=p/vec2(15.,9.)+vec2(1.18,-1.46)*t;
 vec2 eddy=warp(q*.66+.81*t);
 float h=n(q+.51*eddy)+.46*n(q*2.41-1.51*t)+.16*n(q*5.7+t);
 float focus=spot(p,vec2(327.+29.*sin(t*1.24)+extra.y*28.,500.),vec2(112.,151.))*ctrl.z;
 focus*=ramp(308.,425.,p.y)*(1.-ramp(683.,749.,p.y));
 float fog=focus*ramp(.18,.86,h+.23*eddy.y);
 c+=vec3(.055,.42,.41)*fog;
 c=mix(c,vec3(1.),sat(focus*ramp(.66,.97,h+.39*n(q*5.1))*.95));
 vec2 uv=p/vec2(7.,3.7)+vec2(-1.98,2.57)*t;
 float fine=n(uv+eddy*.83)+.51*n(uv*2.4-t);
 float light=spot(p,vec2(369.+extra.y*22.,568.),vec2(136.,142.))*ctrl.z;
 light*=ramp(427.,475.,p.y)*(1.-ramp(687.,748.,p.y));
 c=mix(c,vec3(.27,.78,.89),sat(light*ramp(.15,.82,fine)*.95));
 c+=light*ramp(.63,1.01,-fine)*vec3(.39,.26,.2);
 float shimmer=spot(p,vec2(375.+extra.y*22.,538.),vec2(114.,129.))*ramp(425.,480.,p.y)*(1.-ramp(701.,750.,p.y))*ctrl.z;
 vec2 v=p/vec2(34.,25.)+vec2(.52,.64)*t;
 float wave=n(v+warp(v*.57-.59*t)*.65)+.27*n(v*3.2-t);
 c+=shimmer*vec3(.085,.23,.22)*ramp(.28,.96,wave);
 // Trace narrow loops of reflected sky through the central eddies.
 float loops=line(h+.37*wave,.135)*ramp(-.1,.52,eddy.y);
 c=mix(c,ink,sat(loops*shimmer*.69*ctrl.w));
 return c;
}
vec3 flecks(vec2 p,vec3 c){
 vec2 q=p/vec2(31.,26.);
 vec2 cell=floor(q);
 vec4 seed=noise4(cell+.003);
 vec2 center=.5+.31*seed.xy+.09*sin(vec2(.81,.46)*t+seed.zw*4.);
 vec2 d=(fract(q)-center)*vec2(31.,26.);
 float r=.52+pow(abs(seed.w),9.)*1.68;
 float a=1.-ramp(.25*r,1.36*r,length(d));
 float dust=spot(p,vec2(350.,660.),vec2(154.,104.));
 c=mix(c,ivory,a*(.11+.75*dust)*(.7+.3*seed.z));
 vec2 drop=p-vec2(682.+5.*sin(t*.57),592.-18.*sin(t*.34));
 c=mix(c,ivory,1.-ramp(.81,1.16,length(vec2(drop.x,drop.y-.34*drop.x)/vec2(7.6,6.))));
 return c;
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
 vec3 c=vec3(1);
 if(p.y>=732.) c=pool(p);
 else if(p.y>312.){
  vec2 q=p/vec2(57.,17.)+vec2(.48,-.53)*t;
  vec2 chop=warp(q*1.53-.91*t);
  q+=.37*chop+.13*warp(q*3.4+t*1.26);
  float curl=n(q)+.39*n(2.15*q+t*.25)+.24*n(q*4.3-t*.85)+.11*n(q*8.6+t*.97);
  float level=p.y-472.-ctrl.x+bend(x,.00026,30.)+(24.*curl+8.*sin(x*.018-t*.81)+6.*cos(x*.009+t*.37))*ctrl.y;
  vec3 sea=surface(p);
  sea=mix(sea,ink,sat(.73*line(level-3.,max(1.15,fwidth(level)))*ramp(.13,.62,chop.y+.46)*ctrl.w));
  c=mix(c,sea,ramp(-5.,5.,level));
  c=mix(c,vec3(1),line(level-6.+9.*chop.y,3.)*.71);
  if(p.y>600.){
   vec3 under=pool(p);
   float horizon=ramp(663.,739.,p.y+bend(x,.00048,43.)+10.*n(p/27.));
   vec2 offset=brokenEdge(p);
   float rock=texture(rocks,(p-vec2(-720,600)+offset)/vec2(2160,418)).a;
   c=mix(c,under,max(horizon,rock*(1.-ramp(910.,1060.,abs(x)))));
  }
 }
 if(p.y<523.) c=lettering(p,c);
 if(p.y>297.&&p.y<755.) c=reflections(p,c);
 if(p.y>470.) c=flecks(p,c);
 frag=vec4(c,1);
}`;
