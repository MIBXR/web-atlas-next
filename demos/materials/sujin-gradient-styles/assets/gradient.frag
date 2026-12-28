#version 300 es
precision highp float;out vec4 o;uniform vec2 R,off;uniform float unit,time,size,tex;uniform int shape,surf;uniform vec3 K[6];
const float TAU=6.28318;
float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
float soft(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.42;}return s/.84;}
vec3 toLin(vec3 c){return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));}
vec3 toS(vec3 c){c=clamp(c,0.,1.);return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));}
vec3 lab(vec3 c){c=toLin(c);vec3 m=pow(mat3(.4122,.2119,.0883,.5363,.6807,.2817,.0514,.1074,.63)*c,vec3(1./3.));return mat3(.2105,1.978,.0259,.7936,-2.4286,.7828,-.0041,.4506,-.8087)*m;}
vec3 unlab(vec3 l){vec3 m=mat3(1.,1.,1.,.3963,-.1056,-.0895,.2158,-.0639,-1.2915)*l;m=m*m*m;return toS(mat3(4.0767,-1.2684,-.0042,-3.3077,2.6098,-.7034,.231,-.3413,1.7076)*m);}
vec3 ramp(float t){t=clamp(t,0.,4.9999);int i=int(t);float f=fract(t);f=mix(f,f*f*(3.-2.*f),.6);return unlab(mix(lab(K[i]),lab(K[i+1]),f));}
float seg(float s,float a,float b){return clamp((s-a)/(b-a),0.,1.);}
float ph(float n){return TAU*n*time/36.;}
// where a pixel sits in the picture, in picture heights, after the drag and the size
vec2 P(vec2 px){vec2 c=vec2(.5*R.x/R.y,.56);return (px/R.y-off-c)/size+c;}
// the ribbon
float mid(float x){return .575+.135*sin(x*4.6-ph(4.)+.6)+.05*sin(x*8.6-ph(7.)+2.)+.02*sin(x*2.+ph(3.));}
float ribbon(vec2 p){float e=.004,sl=(mid(p.x+e)-mid(p.x-e))/(2.*e),w=.40+.07*sin(p.x*3.+ph(5.));return (p.y-mid(p.x))/w/sqrt(1.+sl*sl*.6);}
// s runs across the shape: under -.42 is the dark above it, over 1.2 the dark below. TS turns it into a place in the color list, IS turns it back.
float TS(float s){return seg(s,-.42,-.2)+seg(s,-.2,0.)+seg(s,0.,.24)+seg(s,.24,.56)+seg(s,.56,1.2);}
float IS(float t){return t<1.?-.42+.22*t:t<2.?-.2+.2*(t-1.):t<3.?.24*(t-2.):t<4.?.24+.32*(t-3.):.56+.64*(t-4.);}
float mesh(vec2 p){float a=R.x/R.y;p.x/=a;p+=.07*vec2(sin(p.y*5.+1.+ph(2.)),sin(p.x*4.6+ph(3.)));
 vec2 c[6]=vec2[6](vec2(.0,.0),vec2(.62,-.02),vec2(1.02,.42),vec2(.44,.52),vec2(.98,1.04),vec2(.04,.98));float k[6]=float[6](1.,0.,2.,2.5,3.2,4.3),s=0.,w=0.;
 for(int i=0;i<6;i++){vec2 d=(p-c[i]-.05*vec2(sin(ph(2.)+float(i)*2.),cos(ph(3.)+float(i)*3.)))*vec2(1.15,1.);float g=pow(1./(dot(d,d)+.02),1.7);s+=g*k[i];w+=g;}return s/w;}
float dist(vec2 p){return length((p-vec2(R.x/R.y*.96+.03*sin(ph(2.)),1.02))*vec2(.92,1.))*(1.+.05*sin(ph(3.)));}
float lin(vec2 p){return p.y+.28*(p.x-.5*R.x/R.y);}
float S(vec2 p){return shape==3?ribbon(p):shape==0?IS(.25+4.1*(lin(p)+.06*sin(ph(2.)))):shape==1?IS(4.3-3.9*dist(p)):IS(mesh(p));}
float T(vec2 px){return TS(S(P(px)));}
// how far along the shape, in picture heights: what the threads and the folds follow
float D(vec2 q,float m){return shape==3?q.y-mid(q.x)*m:shape==0?lin(q):shape==1?dist(q):S(q)*.42;}
// the height of the silk, folds of F to a picture height
float fold(vec2 q,float F){vec2 u=q*F,r=mat2(.8,.6,-.6,.8)*u,w=vec2(vn(r/430.+vec2(6.3,time*.05)),vn(r/380.+vec2(21.4,-time*.04)))-.5;float a=(D(q,1.)*F+u.x*.42)/96.+w.x*5.5;return sin(a)+.5*sin(a*1.7+w.y*6.+1.2)+.16*sin(a*4.1+w.x*8.);}
float bayer(vec2 c){ivec2 p=ivec2(mod(c,8.));int v=0;for(int i=0;i<3;i++){int x=(p.x>>i)&1,y=(p.y>>i)&1;v+=((x^y)*2+y)<<(2*(2-i));}return (float(v)+.5)/64.;}
vec3 halftone(vec2 px){float z=15.*tex,a=.5,aa=.6/(z*unit);mat2 r=mat2(cos(a),-sin(a),sin(a),cos(a));vec2 u=r*px/z,c=floor(u);float v[9],lo=1e9;
 for(int i=0;i<9;i++){v[i]=T(transpose(r)*(c+vec2(i%3-1,i/3-1)+.5)*z);lo=min(lo,floor(v[i]));}
 vec3 res=K[int(clamp(lo,0.,5.))];for(float k=0.;k<3.;k++)for(int i=0;i<9;i++){float p=v[i]-lo-k;if(p<=0.)continue;res=mix(res,K[int(clamp(lo+k+1.,0.,5.))],smoothstep(aa,-aa,length(u-c-vec2(i%3-1,i/3-1)-.5)-sqrt(clamp(p,0.,1.))*.74));}return res;}
void main(){vec2 px=vec2(gl_FragCoord.x,R.y*unit-gl_FragCoord.y)/unit;vec3 c;
 if(surf==9)c=ramp(T(px));
 else if(surf==7){vec2 g=floor(px/(1.5*tex));float n=h1(g)+h1(g+91.7)-1.;c=ramp(TS(S(P(px))+n*.27))+(h1(g+17.)-.5)*.1;}
 else if(surf==4){float z=4.5*tex;vec2 g=floor(px/z);c=K[int(min(floor(T((g+.5)*z)+bayer(g)),5.))];}
 else if(surf==5){float z=min(R.x,R.y)/16.*tex;c=ramp(T((floor(px/z)+.5)*z));}
 else if(surf==3)c=halftone(px);
 else if(surf==0){float z=60.*tex,u=fract(px.x/z),v=u-.5;vec2 q=px+vec2(v*z*2.6,-v*1.75*z);c=toLin(ramp(T(q)));c*=1.-.5*pow(smoothstep(.5,1.,u),2.);c+=smoothstep(.09,.0,u)*.2*(.12+c);c=toS(c);}
 else if(surf==6){vec2 q=P(px);float n=R.y*size/(10.9*tex),d=D(q,.92);
  float l=d*n+(soft(q*3.2+vec2(0.,time*.12))-.5)*9.+2.*sin(q.x*7.+time*.9),t=T(px),w=length(vec2(dFdx(l),dFdy(l))),e=smoothstep(.02,.9,min(t,5.-t)),th=mix(.06,.36,e);
  c=mix(K[0],ramp(t),smoothstep(w,-w,abs(fract(l)-.5)-th));}
 else if(surf==8){vec2 q=P(px);float F=1150./tex,e=2./F,f=fold(q,F);vec2 g=vec2(fold(q+vec2(e,0),F)-fold(q-vec2(e,0),F),fold(q+vec2(0,e),F)-fold(q-vec2(0,e),F))*15.5;
  vec3 n=normalize(vec3(-g,1.)),l=normalize(vec3(-.3,-.8,.75));float df=max(dot(n,l),0.),sp=pow(max(dot(n,normalize(l+vec3(0,0,1))),0.),26.),t=TS(S(q)*.8+f*.07-.02),end=smoothstep(4.3,3.5,t),warm=smoothstep(1.3,1.9,t)*end;
  t+=(1.-df)*.9*smoothstep(1.2,2.8,t)*end;df=mix(df,max(df,.72),warm);c=toLin(ramp(t));float a=(px.y*.8+px.x*.6+f*24.)*1.6,weave=.07*smoothstep(2.2,1.2,length(vec2(dFdx(a),dFdy(a))))*sin(a);
  c=toS((c*(.34+.86*df)+sp*(c*.45+(.02+toLin(K[0])*3.5)*(1.-smoothstep(0.,.25,max(c.r,max(c.g,c.b))))))*(.985+weave*.5));}
 else if(surf==1){vec2 p=px/R.y/tex,u=p*2.5+vec2(0.,time*.16),w=vec2(soft(u+3.1),soft(u+vec2(8.3,2.8)))-.5;u=u*1.3+w*.5;float n=soft(u),n2=soft(u+vec2(-.03,.13)),m=soft(p*8.+vec2(0.,time*.42)+w*1.4);
  float q=S(P(px)+vec2(0.,(n-.5)*.42+(m-.5)*.12)),b=smoothstep(-.6,-.12,q)*smoothstep(1.7,.5,q),lit=clamp(.62+(n-n2)*3.8+(m-.5)*.9,0.,1.),t=TS(q);
  t+=(1.-lit)*.95*smoothstep(1.9,3.1,t)*smoothstep(4.4,3.4,t);float warm=smoothstep(1.1,1.9,t)*smoothstep(4.3,3.6,t),dd=b*mix(mix(.38,.8,warm),1.,lit);
  c=toS(toLin(ramp(clamp(t,.95,4.2)))*pow(dd,1.7)+toLin(K[0])*(1.-min(dd,1.)));}
 else{vec2 p=px/R.y*2.5/tex;vec2 w=vec2(vn(p*1.1+vec2(2.,time*.22)),vn(p*1.1+vec2(11.,-time*.18)))-.5,w2=vec2(vn(p*1.7+w*2.6+vec2(5.,time*.2)),vn(p*1.7+w*2.6+31.))-.5;float q=S(P(px)+w2*vec2(.09,.17));
  float r=fract((q*3.1+w2.x*3.6+w.y*2.2)*.62);float pp=r<.16?r/.16:r<.27?1.+(r-.16)/.11:r<.36?2.+(r-.27)/.09:r<.5?3.+(r-.36)/.14:4.+min(1.,(r-.5)/.22);
  float m=smoothstep(-.75,-.1,q)*smoothstep(1.7,.65,q);vec3 f=ramp(pp)+pow(.5+.5*cos((r-.27)*TAU),7.)*.12;c=unlab(mix(lab(K[0]),lab(clamp(f,0.,1.)),m*.98));}
 if(surf<3||surf>5)c+=(h1(gl_FragCoord.xy)+h1(gl_FragCoord.xy+5.)-1.)/170.;o=vec4(clamp(c,0.,1.),1);}