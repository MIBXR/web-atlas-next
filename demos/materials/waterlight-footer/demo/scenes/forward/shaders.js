export const vertex = `
varying vec3 P,N;
void main(){
 P=(modelMatrix*vec4(position,1.)).xyz;
 N=normalize(transpose(inverse(mat3(modelMatrix)))*normal);
 gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`;
export const quad = `varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`;
export const common = `
uniform float time,look,stepNo,sun,level,wave,angle,strength,ink,brush,pitch,arrangement,showNav;
uniform vec4 view;
vec2 page(vec2 v){return view.xy+vec2(v.x,1.-v.y)*view.zw;}
uniform vec3 lightDir;
#define mist (look>1.5)
#define rays (look<.5)
#define painted (stepNo>2.5)
float sat(float x){return clamp(x,0.,1.);}
float hash(vec2 p){
 vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);
}
float noise(vec2 p){
 vec2 a=floor(p),s=fract(p);s=s*s*(3.-2.*s);
 return mix(mix(hash(a),hash(a+vec2(1,0)),s.x),mix(hash(a+vec2(0,1)),hash(a+1.),s.x),s.y);
}
float swell(vec2 p,float t){
 return .57*noise(p+vec2(.24*t,.42*t))+.27*noise(mat2(1.9,1.1,-1.1,1.9)*p-vec2(.44*t,.21*t))+.16*noise(4.7*p+t*.51);
}
vec3 haze(vec3 c,float d){
 vec3 fog=mist?vec3(.996,.936,.793):rays?vec3(.63,.84,.89):vec3(.49,.827,.906);
 return mix(c,fog,smoothstep(3.,14.,d)*.85);
}
`;
export const stone =
  common +
  `
varying vec3 P,N;
void main(){
 float t=time*(mist?1.53:rays?1.53:2.6);
 vec3 n=normalize(N);
 bool floorBed=P.y<-.987 && n.y>.999;
 vec2 p=P.xz-P.y*lightDir.xz+P.y*vec2(.13,.35);
 float d=length(P-cameraPosition);
 vec2 w=p*3.4;
 w+=vec2(noise(w*.81+t*.4),noise(w*.67-t*.44))*1.65;
 float caustic=abs(swell(w,t)-.5);
 float k=1.-smoothstep(.008,.082,caustic);
 float diffuse=dot(n,lightDir);
 if(!floorBed){
   vec2 facet=vec2(P.x+P.z*.4,P.y-P.z*.71);
   k*=.32+.68*noise(facet*7.-t*.3);
   k+=.68*smoothstep(.54,.65,swell(facet*5.2+w*.23,t));
 }
 float l=.057+.55*diffuse+.24*(noise(P.xy*5.+P.z*2.)-.5)+k*.39;
 l+=.16*noise(p*13.+t*.3)-.11;
 if(mist)l-=.24*smoothstep(-.24,.55,P.y);
 if(rays)l-=.132+.19*smoothstep(0.,1.9,abs(P.x))+.13*smoothstep(-.05,.6,P.y);
 vec3 c=vec3(.23,.2,.24)+vec3(1.,.92,.81)*max(l,0.);
 if(stepNo>1.5){
  vec3 a=vec3(.32,.31,.51),b=vec3(.61,.61,.78),m=vec3(.79,.76,.84),h=vec3(1.,.94,.86);
  if(painted){
   a=mist?vec3(.68,.79,.83):vec3(.053,.579,.758);
   b=mist?vec3(.753,.789,.836):rays?vec3(.285,.677,.828):vec3(.413,.687,.819);
   m=mist?vec3(.823,.827,.84):vec3(.696,.752,.828);
   h=mist?vec3(1.,.915,.764):rays?vec3(1.,.664,.596):vec3(1.,.94,.824);
  }
  c=mix(a,b,smoothstep(-.24,-.18,l));
  c=mix(c,m,smoothstep(.19,.24,l));
  c=mix(c,h,smoothstep(.51,.55,l));
  c=mix(c,mist?vec3(1.,.946,.816):vec3(1.),smoothstep(.614,.69,l));
 }
 if(!floorBed && d>8.8 && P.y<.42)c*=vec3(.76,.87,.92);
 if(floorBed){
  float shade=smoothstep(1.13,2.4,abs(P.x))+.68*(1.-smoothstep(.35,.87,length((P.xz-vec2(.11,-4.35))*vec2(.92,1.7))));
  c=mix(mist?vec3(.76,.81,.85):vec3(.57,.78,.845),vec3(1.,.943,.803),smoothstep(.22,.79,k));
  c=mix(c,mist?vec3(.54,.74,.84):vec3(.015,.538,.71),sat(shade));
 }
 if(!mist&&d>6.)c+=vec3(.15,.11,.058)*smoothstep(.47,.64,l);
 float depth=mix(.08+.22*sat(d/12.),1.,smoothstep(12.,24.,d));
 gl_FragColor=vec4(haze(c,d),depth);
}`;
export const surface =
  common +
  `
varying vec3 P,N;
void main(){
 vec3 r=normalize(P-cameraPosition);
 float t=time*(mist?2.08:rays?4.5:3.29),d=length(P-cameraPosition);
 vec2 local=P.xz*.2735; vec2 p=vec2(local.x*14.,-79.*log(max(.1,1.-local.y)))/(1.+.04*d*.2735);
 p+=vec2(.56*sin(p.y*.42+t*1.05+p.x*.6),.49*sin(p.x*.62-t*1.14+p.y*.22));
 vec2 wind=vec2(swell(p*.58,t),swell(p*.65+17.,-t))-.5;
 p+=wind*1.78*wave;
 vec2 slope=vec2(swell(p,t),swell(p+33.,-t))-.5;
 vec3 normal=normalize(vec3(slope.x*.96*wave,-1.,slope.y*.91*wave));
 vec3 sky=refract(r,normal,.77);
 vec2 light=sky.xz/sky.y;
 float windowLight=dot(sky,normalize(vec3(sun,.71,-.89)));
 float fleck=noise(p*2.-t*.3);
 float s=slope.x+.43*slope.y+.3*wind.x+.064*(fleck-.5);
 float leaf=noise((local+slope*.21)*vec2(7.4,9.7));
 float edge=smoothstep(.12,.73,abs(r.x)+.18*wind.x);
 float bank=smoothstep(.48,.7,noise(light*3.+vec2(1.,7.))+.29*edge);
 float ripple=smoothstep(.06,.102,s);
 vec3 c=mix(vec3(.07,.48,.62),vec3(.68,.875,.85),s+.46);
 c=mix(c,vec3(.53,.72,.38),bank*.67);
 if(painted){
   c=mix(vec3(.015,.516,.698),vec3(.286,.704,.827),smoothstep(-.17,-.12,s));
   c=mix(c,vec3(.535,.815,.833),ripple);
   c=mix(c,vec3(.047,.587,.563),bank*.43);
   vec2 pad=(local+vec2(slope.x*.041,slope.y*.035)+.009*sin(t*.64+local.y))*vec2(7.,6.);
   vec2 cell=floor(pad);
   vec2 coord=fract(pad)-.5;
   float a=hash(cell)*2.-1.;
   coord=mat2(cos(a),sin(a),-sin(a),cos(a))*coord;
   float shape=length(coord*vec2(.86,1.32));
   if(shape<.385&&hash(cell+7.)<.52&&edge>.21){
     c=shape>.323?vec3(.034,.54,.51):mix(vec3(.39,.71,.35),vec3(.86,.96,.6),hash(cell+3.));
   }
   float pink=(1.-smoothstep(.1,.41,length((r.xz-vec2(-.395,-.84))*vec2(1.,3.))))*smoothstep(-.03,.035,s+.09);
   c=mix(c,rays?vec3(.988,.655,.59):vec3(1.,.739,.674),pink);
   c=mix(c,vec3(.433,.708,.285),edge*bank*ripple);
   c=mix(c,vec3(.678,.846,.16),smoothstep(.65,.72,leaf)*smoothstep(-.14,-.09,s)*edge);
   if(mist)c=mix(vec3(.764,.799,.835),vec3(1.,.93,.812),smoothstep(-.07,.03,s));
   if(mist)c=mix(c,vec3(.27,.715,.843),smoothstep(.11,.19,-s)*(.31+.69*smoothstep(4.7,7.,d)));
 }
 c=mix(c,vec3(.017,.47,.696),smoothstep(4.5,11.,d)*(mist?.48:.43));
 float shine=pow(sat(windowLight),180.)*.16;
 c+=vec3(.11,.55,.65)*shine*(.4+fleck)*strength;
 c+=vec3(1.)*smoothstep(.24,.34,s)*(mist?.14:.29+shine);
 float front=dot(-local,vec2(sin(radians(angle)),cos(radians(angle))));
 float lip=front-1.075+wave*((mist?.225:.405)*s+.135*wind.y+.054*sin(P.x*4.+time*1.33));
 float mask=smoothstep(-.019,.015,lip);
 if(mist)mask=mix(mask,smoothstep(-.09,.08,front-1.095),.4);
 c=mix(vec3(1.),c,mask);
 c=mix(c,mist?vec3(.99,.925,.81):vec3(.44,.79,.864),smoothstep(15.,25.,d));
 gl_FragColor=vec4(c,.5+.49*mask);
}`;
export const paint =
  common +
  `
varying vec2 v;
uniform sampler2D base;

void main(){
 vec2 px=1./view.zw;
 vec4 raw=texture2D(base,v);
 if(!painted||brush==0.||page(v).y<(look<0.?300.:285.)){gl_FragColor=raw;return;}
 float best=10.;vec3 color=raw.rgb;
 for(int q=0;q<4;q++){
  vec2 dir=vec2(q%2==0?1.:-1.,q<2?1.:-1.);
  vec3 sum=vec3(0),sq=vec3(0);
  for(int j=0;j<3;j++)for(int i=0;i<3;i++){
   vec3 c=textureLod(base,v+vec2(i,j)*px*dir*brush,0.).rgb;
   sum+=c;sq+=c*c;
  }
  sum/=9.;float variance=dot(abs(sq/9.-sum*sum),vec3(1));
  if(variance<best){best=variance;color=sum;}
 }
 gl_FragColor=vec4(mix(raw.rgb,color,.81),raw.a);
}`;
export const finish =
  common +
  `
varying vec2 v;
uniform sampler2D colored,letters,nav;

float glyph(vec2 p){return texture2D(letters,vec2(p.x/720.,1.-(p.y-290.)/240.)).a;}
vec3 sparkle(vec2 p,float cell,float size,float seed){
 vec2 id=floor(p/cell),loc=fract(p/cell);
 vec2 diff=(loc-.04-.92*vec2(hash(id+seed),hash(id-seed)))*cell;
 float b=hash(id+seed*3.);
 float f=pow(max(0.,sin(b*80.+time*(3.5+5.1*hash(id)))),4.);
 float r=length(diff)/size;
 diff=abs(mat2(.8,.6,-.6,.8)*diff)/size;
 float spark=exp(-min(diff.x,diff.y)*2.3-r*.24)*smoothstep(.46,.97,hash(id+7.));
 return f*vec3(.85,1.,1.)*(exp(-r*r)*1.9+exp(-r*.29)*.67+spark);
}
void main(){
 vec2 px=1./view.zw;
 vec2 p=page(v);
 vec4 cur=texture2D(colored,v);
 vec3 c=cur.rgb;
 if(painted && p.y>402.){
   vec2 o=px*(rays?1.2:1.72);
   vec3 soft=(texture2D(colored,v+o).rgb+texture2D(colored,v-o).rgb+texture2D(colored,v+vec2(o.x,-o.y)).rgb+texture2D(colored,v-vec2(o.x,-o.y)).rgb)*.25;
   c=mix(c,soft,cur.a>.4?.23:rays?.58:.74);
   if(!rays&&!mist)c+=max(soft-.79,vec3(0))*.29;
 }
 float navY=p.y-min(118.,view.y);
 if(showNav>.5 && navY<176. && p.x>0. && p.x<720.){
   vec4 h=texture2D(nav,vec2(p.x/720.,1.-navY/176.));c=mix(c,h.rgb,h.a);
 }
 if(p.y<285.){gl_FragColor=vec4(c,1.);return;}
 if(stepNo>3.5){
   vec4 a=texture2D(colored,v+px*vec2(.82,0))-texture2D(colored,v-px*vec2(.82,0));
   vec4 b=texture2D(colored,v+px*vec2(0,.82))-texture2D(colored,v-px*vec2(0,.82));
   float edge=length(a.rgb)+length(b.rgb);
   float border=abs(a.a)+abs(b.a);
   if(cur.a>.28&&p.y>700.)border*=smoothstep(.17,.41,border);
   float k=smoothstep(.10,.58,edge)*(cur.a>.4?.87:.13)+smoothstep(.018,.105,border)*.58;
   c=mix(c,c*vec3(.12,.59,.73)+vec3(.0,.044,.065),sat(k*ink*(mist?.46:1.)));
 }
 if(p.y<540. && p.x>0. && p.x<720.){
  float wet=smoothstep(387.,487.,p.y-level-pitch*10.);
  vec2 pos=p+wet*wave*vec2((noise(p*vec2(.023,.17)+time*1.44)-.5)*24.,(swell(p*.066,time*1.7)-.5)*12.);
  float mask=glyph(pos);
  vec2 dx=vec2(1.03,0.);
  float rim=max(max(glyph(pos+dx),glyph(pos-dx)),max(glyph(pos+dx.yx),glyph(pos-dx.yx)))-mask;
  vec3 tint=texture2D(colored,vec2(v.x,v.y-(167.+12.*sin(p.x*.038+p.y*.066))*px.y)).rgb;
  tint=mix(tint,vec3(.29,.61,.74),.17);
  if(mist)tint=mix(tint,vec3(1.,.944,.838),.65);
  float amount=1.-wet*.3;
  c=mix(c,mist?vec3(.27,.67,.736):vec3(.018,.473,.616),sat(rim)*amount);
  c=mix(c,tint,mask*amount);
 }
 float bottom=smoothstep(650.,745.,p.y)*(1.-smoothstep(791.,830.,p.y));
 if(bottom>0.&&cur.a>.84){
   float scattering=noise(vec2((p.x-360.)/(p.y-310.)*12.+time*.47,p.y*.007));
   vec3 light=mist?vec3(1.,.944,.825):rays?vec3(.77,.833,.825):vec3(.52,.824,.884);
   c=mix(c,light,.85*bottom);
   c+=vec3(.12,.055,.034)*(scattering-.5)*bottom;
 }
 float mid=exp(-pow(abs((p.x-348.-sun*144.)/152.),2.));
 float top=smoothstep(396.,504.,p.y-level-pitch*10.);
 float band=top*(1.-smoothstep(631.,rays?808.:748.,p.y));
 if(cur.a>.4&&p.y>452.){
   float spec=pow(sat(swell(p*vec2(.047,.116),time*2.8)*1.21),8.);
   c+=vec3(.66,.9,.97)*spec*(.12+.66*mid)*band*strength;
   c+=sparkle(p+time*vec2(4.,1.),12.,.92,7.)*mid*band*strength*.55;
 }
 if(rays && p.y>420. && top>0.){
   vec2 q=vec2((p.x-330.)/(p.y-192.)*32.,p.y*.009);
   float filaments=swell(q+vec2(time*.65,0.),time*3.32);
   float beam=smoothstep(.46,.84,filaments);
   float air=top*smoothstep(481.,619.,p.y)*(1.-smoothstep(701.,834.,p.y));
   c=mix(c,vec3(.018,.49,.664),air*.43);
   c+=air*vec3(.46,.32,.23)*beam*strength;
   vec2 raysUV=vec2(q.x*2.7,p.y*.012);
   float glimmer=smoothstep(.61,.76,swell(raysUV,time*4.25));
   c+=vec3(.235,.255,.295)*glimmer*mid*air*strength;
   vec2 pos=p-vec2(351.+sun*240.,160.);
   float dir=atan(pos.x,pos.y)+.005*sin(time*1.42);
   for(int i=0;i<3;i++){
    float a=dir*(i==0?12.:i==1?26.:41.)+float(i)*17.+.063*sin(time*1.63+float(i));
    float id=floor(a),r=hash(vec2(id,float(i)));
    float dist=abs(fract(a)-.16-.68*r)*length(pos)/(i==0?12.:i==1?26.:41.);
    float weight=(.062+.82*pow(.5+.5*sin(2.25*time*r+75.*r),2.))*smoothstep(.74,.95,hash(vec2(float(i),id+48.)));
    float fade=smoothstep(419.+164.*r,526.+173.*r,p.y)*(1.-smoothstep(648.+93.*r,830.+99.*r,p.y));
    c+=1.06*strength*top*fade*weight*(vec3(.85,.91,.97)*exp(-dist*2.11)+vec3(.115,.139,.152)*exp(-dist*.44)+vec3(.018,.026,.028)*exp(-dist*.061));
   }
 }
 vec2 flicker=p+vec2(6.*sin(time+p.y*.052),time*2.+5.*sin(p.x*.047+time));
 c+=strength*band*(.14+mid)*(sparkle(flicker,18.,1.09,21.)+.92*sparkle(flicker,68.,2.6,56.)+vec3(.0,.056,.064))*(mist?.59:1.);
 if(p.y>470.)c+=strength*(.07+.15*mid)*sparkle(p+vec2(0.,time*6.),47.,1.6,78.);
 gl_FragColor=vec4(c,1.);
}`;
