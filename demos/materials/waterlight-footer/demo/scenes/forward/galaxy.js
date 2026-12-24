import { common } from './shaders.js';

const sky =
  common +
  `
varying vec2 v;
float bell(float x){return exp(-x*x);}
float surfaceY(vec2 p){
 float ripple=swell(p*vec2(.011,.065),time*2.15)-.5;
 return 407.+level+pitch*6.+wave*(ripple*52.+13.*sin(.008*p.x-1.2*time)+7.*sin(.017*p.x+time));
}
// 相机围绕中层旋转，近处水面与远处星云存在视差。
vec2 planeAt(vec2 p,float depth){
 vec2 lens=(p-vec2(360,490))/635.;
 float a=radians(angle);
 vec3 eye=vec3(4.*sin(a),0.,4.*(1.-cos(a)));
 vec3 ray=vec3(lens.x*cos(a)-sin(a),lens.y-sin(radians(pitch)),cos(a)+lens.x*sin(a));
 return (eye+ray*(depth-eye.z)/max(ray.z,.25)).xy*635./depth+vec2(360,490);
}
`;

export const cosmos =
  sky +
  `
float cloud(vec2 q){
 float density=0., amplitude=.53;
 for(int i=0;i<6;i++){
  density+=amplitude*noise(q);
  q=mat2(1.66,1.22,-1.22,1.66)*q+vec2(7.91,2.64);
  amplitude*=.5;
 }
 return density;
}
vec3 nebula(vec2 p){
 vec2 point=planeAt(p,9.);
 vec2 q=(point-vec2(360,720))/vec2(162,126);
 if(arrangement==1.)q=mat2(.79,.61,-.61,.79)*q+vec2(.7,.1);
 if(arrangement==2.)q=q*.68-vec2(.83,-.14);
 vec2 drift=vec2(swell(q*1.25,time*cloudSpeed*1.18),swell(q+43.,-time*cloudSpeed*1.09))-.5;
 q+=.395*drift+.038*vec2(sin(time*.91+q.y),cos(time*.74+q.x));
 float n=cloud(q*1.5+drift*.38);
 float offset=.7*(n-.48);
 float arc=q.y-.67*q.x*q.x+.09+.88*offset;
 float band=bell(arc/.36)+.64*bell((arc-1.26)/.45);
 float rose=bell((q.y+1.05+.28*cos(q.x*2.4)+offset)/.52)*(.57+.43*smoothstep(-.4,1.75,-q.x));
 float rim=bell((q.x+1.97+.19*q.y+offset)/.5);
 float plume=bell((q.x-.03)/.53)*bell((arc-.06)/.26);
 float dust=cloud(q*vec2(5.5,9.)+2.8*n+time*vec2(.17,.34));
 float light=sat(.24+.78*(n-.4)+.32*band+.24*rim+.25*rose+.23*plume);
 if(stepNo<1.5)return vec3(.045,.091,.19)+light*vec3(.36,.61,.79);
 vec3 c=mix(vec3(.067,.089,.226),vec3(.11,.273,.47),smoothstep(.14,.35,light));
 c=mix(c,vec3(.22,.54,.701),smoothstep(.32,.67,light));
 c+=vec3(.11,.16,.24)*(dust-.42)*2.04;
 c=mix(c,vec3(.64,.47,.764),sat(rose*(.52+n*.46)+.25*rim));
 c+=vec3(.27,.19,.135)*rose*smoothstep(.33,.74,n);
 c+=vec3(.31,.26,.21)*rim*bell((q.y+.8)/.63);
 c+=vec3(.51,.39,.24)*plume;
 float contour=light+.36*(dust-.5);
 c=mix(c,vec3(.82,.895,.987),smoothstep(.91,.98,contour)*.74);
 if(painted) {
   float pool=smoothstep(.69,.714,contour)*bell(q.x/1.1);
   c=mix(c,vec3(.49,.79,.964),pool*.81);
   c+=vec3(.08,.143,.19)*smoothstep(.87,.9,contour);
   c+=vec3(.12,.053,.087)*band*bell((arc-1.26)/.3);
 }
 return c;
}
void main(){
 vec2 p=page(v);
 float depth=p.y-surfaceY(p);
 if(depth< -42.){gl_FragColor=vec4(1.);return;}
 vec2 ray=planeAt(p,3.);
 float t=time*waterSpeed*2.28;
 vec2 uv=vec2(ray.x*.013,ray.y*.069);
 uv.x+=.8*sin(ray.y*.023+time*.49);
 uv.y+=.71*sin(ray.x*.014+time*.7)+.4*cos(ray.x*.031-time);
 vec2 tilt=vec2(swell(uv,t),swell(uv*1.2+12.,-t))-.5;
 uv+=tilt*2.7*wave;
 float s=swell(uv,t)+.36*tilt.y;
 float edge=depth+(s-.5)*wave*56.;
 float wet=smoothstep(-1.6,1.6,edge);
 float center=bell((p.x-355.-sun*196.)/176.);
 float shine=smoothstep(.44,.66,s)*(.28+center);
 vec3 water=mix(vec3(.078,.29,.50),vec3(.314,.759,.886),s);
 if(stepNo>1.5){
  water=mix(vec3(.125,.334,.543),vec3(.305,.674,.819),smoothstep(.34,.38,s));
  water=mix(water,vec3(.557,.842,.914),smoothstep(.55,.58,s));
  float pearl=smoothstep(.60,.62,s);
  water=mix(water,mix(vec3(.965,.616,.755),vec3(.99,.944,.754),noise(uv*.27)),pearl*.88);
 }
 water+=strength*vec3(.016,.076,.117)*shine;
 float fade=smoothstep(62.,147.,depth+tilt.y*47.);
 vec3 c=water;
 if(fade>0.)c=mix(water,nebula(p+tilt*wave*vec2(42,21)*(1.-fade)),fade);
 c+=vec3(.018,.05,.074)*center*bell((depth-54.)/69.)*strength;
 gl_FragColor=vec4(mix(vec3(1),c,wet),1.);
}`;

export const starlight =
  sky +
  `
uniform sampler2D colored,letters;
vec3 stars(vec2 p,float cell,float seed,float radius){
 vec2 id=floor(p/cell), uv=fract(p/cell);
 float rnd=hash(id+seed);
 vec2 offset=(uv-.09-.82*vec2(hash(id-seed),hash(id+seed*2.)))*cell;
 float d=length(offset)/radius;
 float flicker=.14+.86*pow(.5+.5*sin(rnd*60.+time*(4.+hash(id+15.)*6.)),2.);
 float crossLight=smoothstep(1.,2.,radius)*exp(-min(abs(offset.x),abs(offset.y))*2.1-.23*d);
 return vec3(.72,.9,1.)*flicker*(exp(-d*d)*1.36+exp(-d*.52)*.38+.59*crossLight)*smoothstep(.49,.76,rnd);
}
vec3 meteors(vec2 p,vec3 c,float depth){
 // 不同纵深的坠星沿同一投影线穿过留白、字标和水面。
 for(int i=0;i<32;i++){
  float seed=float(i);
  float rnd=hash(vec2(seed,3.12));
  float progress=fract(time*.1*(rnd<.4?2.:3.)+hash(vec2(seed,9.)));
  float y=progress*1610.-290.;
  float tail=y-p.y;
  if(tail< -26.||tail>238.)continue;
  float x=(hash(vec2(seed,71.))-.5)*1270.;
  float slope=x*.00049+.05*sun;
  vec2 q=planeAt(p,3.+rnd*4.);
  float side=q.x-360.-x-slope*(p.y-411.);
  if(abs(side)>22.)continue;
  float width=.51+rnd*.65;
  float line=bell(side/width)*smoothstep(-1.,2.,tail)*(1.-smoothstep(5.,112.+rnd*120.,tail));
  float flash=bell(side/5.)*bell(tail/8.)+bell(side/1.3)*bell(tail/14.);
  float diamond=pow(abs(side/7.),.55)+pow(abs(tail/11.),.55);
  float hollow=bell((diamond-1.)/.14);
  float alpha=smoothstep(-65.,42.,depth);
  c=mix(c,vec3(.14,.54,.68),(.16*line+.33*hollow)*(1.-alpha)*strength);
  c+=vec3(.68,.96,1.)*(line*.94+flash*.82+bell(side/3.4)*line*.18)*strength*alpha;
 }
 return c;
}
void main(){
 vec2 p=page(v), px=1./view.zw;
 float depth=p.y-surfaceY(p);
 vec3 c=texture2D(colored,v).rgb;
 if(stepNo>3.5 && depth> -53.){
  vec3 dx=texture2D(colored,v+vec2(px.x,0)).rgb-texture2D(colored,v-vec2(px.x,0)).rgb;
  vec3 dy=texture2D(colored,v+vec2(0,px.y)).rgb-texture2D(colored,v-vec2(0,px.y)).rgb;
  float edge=smoothstep(.10,.54,length(dx)+length(dy));
  c=mix(c,vec3(.075,.255,.488),sat(ink*edge*.71));
 }
 if(showType>.5&&p.y>175.&&p.y<600.&&abs(p.x-360.-offset)<360.*wordScale){
  vec2 warp=(p-vec2(360.+offset,413.+baseline))/wordScale+vec2(360.,413.)+bend*wave*smoothstep(-34.,31.,depth)*(vec2(swell(p*vec2(.02,.146),time*2.8),noise(p*.086+time))-.5)*vec2(48.,12.);
  vec2 mask=texture2D(letters,vec2(warp.x/720.,1.-(warp.y-280.)/180.)).rg;
  float pigment=swell(p*.058,time*2.8)+.13*sin(p.y*.1+p.x*.016);
  vec3 fill=mix(vec3(.457,.788,.946),vec3(.808,.653,.909),smoothstep(.47,.68,pigment));
  fill=mix(fill,vec3(1.,.959,.707),smoothstep(.69,.82,pigment));
  fill=mix(fill,vec3(.06,.42,.635),smoothstep(342.,423.,p.y)*.83);
  fill+=vec3(.07,.086,.089)*noise(p*.52);
  c=mix(c,fill,mask.r*(1.-outline)*(1.-smoothstep(-8.,52.,depth)*.87));
  c=mix(c,vec3(.113,.388,.568),mask.g*sat(ink)*.94);
 }
 if(stepNo>3.5){
  float wet=smoothstep(-12.,83.,depth);
  if(wet>0.){
   vec2 dust=planeAt(p,7.);
   dust+=vec2(1.92*sin(p.y*.026+time*1.4),1.41*cos(p.x*.024-time*1.25));
   dust+=vec2(2.7*sin(dust.y*.14),3.9*sin(dust.x*.18));
   float flecks=pow(hash(floor(planeAt(p,7.)*vec2(.84,1.24))),14.)*(.66+.34*sin(8.*time+dust.x*.6));
   float arc=bell((dust.y-724.-.0035*(dust.x-381.)*(dust.x-381.))/56.);
   vec2 flow=vec2(dust.x*.041,dust.y*.032);
   vec2 curl=vec2(swell(flow,time*1.21),swell(flow+12.,-time*1.24))-.5;
   vec2 sparks=planeAt(p,5.)+curl*15.;
   c+=wet*strength*stars(sparks,8.,63.,.85)*(.58+.57*arc);
   c+=vec3(.59,.73,.85)*flecks*starsGain*strength*wet*(.14+.28*arc);
   vec3 field=stars(dust,11.,12.,.89)*.98+stars(dust,6.,31.,.57)*.51+stars(planeAt(p,4.5),73.,19.,2.25);
   c+=field*strength*starsGain*wet;
   vec2 flare=p+5.*vec2(sin(p.y*.06+time),sin(p.x*.07+time*.72));
   c+=strength*stars(flare,49.,48.,3.4)*bell((depth-44.)/65.);
   float focus=bell((p.x-354.-sun*174.)/128.)*bell((p.y-461.-level)/61.);
   c+=strength*focus*vec3(.092,.291,.315)*(.58+swell(p*.035,time*1.72));
  }
  c=mix(c,meteors(p,c,depth),meteorsGain);
 }
 gl_FragColor=vec4(c*exposure,1.);
}`;
