window.fragmentSource = `precision highp float;
varying vec2 point;
uniform float time;
uniform vec2 pixel;
uniform bool visible[7];
uniform bool showMesh;
uniform sampler2D surface;
uniform sampler2D artist;
uniform sampler2D fern;
uniform sampler2D dayInk;
uniform sampler2D nightInk;

${window.atlasTriangleGridGLSL}

const vec2 page = vec2(1500.,1000.);
const vec2 plateStart = vec2(38.,92.);
const vec2 plateEnd = vec2(1462.,871.);
const vec2 artistStart = vec2(461.,101.);
const vec2 artistSize = vec2(1100.,825.);
const vec2 landing = vec2(545.,840.);
const float tau = 6.2831853;

float hash(vec2 p) {
    return fract(sin(dot(mod(p, 381.),vec2(127.1,311.7))) * 43758.5453);
}
float noise(vec2 p) {
    vec2 i=floor(p), f=fract(p);
    f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),
               mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
}
float inside(vec2 v) {
    return step(0.,v.x)*step(0.,v.y)*step(v.x,1.)*step(v.y,1.);
}
vec4 lay(vec4 below, vec3 color, float alpha) {
    return vec4(mix(below.rgb,color,alpha), mix(below.a,1.,alpha));
}
mat2 rotate(float a) {
    return mat2(cos(a),sin(a),-sin(a),cos(a));
}
float bend() {
    return smoothstep(.9,3.42,time)*(1.-smoothstep(4.0,6.45,time))
         - .62*smoothstep(8.1,10.55,time)*(1.-smoothstep(11.95,13.82,time));
}
vec2 armMotion() {
    return vec2(-6.7,24.)*bend()+vec2(1.3,2.1)*sin(time*tau/14.);
}
vec2 pipetteTip() {
    return artistStart + vec2(.08155,.7906)*artistSize + armMotion();
}
float blueAmount(vec2 p, out float rim, out float paperEdge) {
    vec2 v=p-landing;
    v=vec2(v.x+.16*v.y,v.y)*vec2(.91,1.12);
    float dist=length(v);
    vec2 twist=vec2(noise(p*.008),noise(p*.009+vec2(3.,7.)))*22.;
    float fiber=noise((p+twist)*vec2(.044,.087))-.5;
    float bristle=fiber*16.+(noise((p+twist)*.017)-.5)*53.+(noise(p*.0044)-.5)*125.;
    float bloom=clamp((time-4.02)/3.28,0.,1.);
    float travel=mix(-13.,1535.,pow(bloom,1.25));
    float delta=travel-dist+bristle*smoothstep(0.,85.,dist);
    float wash=smoothstep(-5.,10.,delta)*step(4.02,time);
    rim=exp(-abs(delta-6.)/12.)*step(4.02,time)*(1.-smoothstep(7.1,7.3,time));
    float feed=smoothstep(10.72,13.42,time);
    float lip=mix(1095.,-155.,feed)+.115*(p.x-750.)+11.*sin(p.x*.007+feed*4.)+1.3*noise(p*.083);
    paperEdge=p.y-lip;
    return wash*(1.-smoothstep(-.8,1.3,paperEdge));
}
vec4 specimen(vec2 p,float blue) {
    vec2 q = rotate(.5)*(p-vec2(76.,503.))/vec2(464.,624.);
    float lift=(1.-blue)*(.65+.35*sin(time*tau/14.));
    vec2 tip=q;
    tip.x-=.008*lift*pow(clamp(1.-q.y,0.,1.),1.7)*sin(4.1*q.y+time*tau/14.);
    tip.y-=.007*lift*(1.-smoothstep(.1,.95,q.y));
    vec4 leaf=texture2D(fern,clamp(tip,0.,1.));
    float l=dot(leaf.rgb,vec3(.26,.6,.14));
    vec3 green=mix(vec3(.115,.155,.102),vec3(.63,.65,.32),pow(l,1.05));
    vec3 ghost=mix(vec3(.55,.74,.85),vec3(.992,.959,.81),smoothstep(.05,.7,l));
    leaf.rgb=mix(mix(green,leaf.rgb,.34),ghost,blue);
    leaf.a*=inside(tip);
    return leaf;
}
vec4 printmaker(vec2 p,float blue) {
    vec2 q=(p-artistStart)/artistSize;
    float phase=time*tau/14.;
    float arm=(1.-smoothstep(.19,.51,q.x))*smoothstep(.26,.43,q.y);
    q-=arm*armMotion()/artistSize;
    float hair=smoothstep(.55,.95,q.x)*(1.-smoothstep(.42,.67,q.y));
    q.y-=hair*(.020*sin(phase*2.+q.x*5.2)+.0085*sin(phase*3.-q.x*7.));
    q.x-=hair*.012*sin(phase+q.y*4.);
    float face=smoothstep(.28,.41,q.x)*(1.-smoothstep(.56,.71,q.x))*(1.-smoothstep(.31,.5,q.y));
    q.y-=.0038*face*(sin(phase)+2.1*bend());
    q.x+=.0031*face*bend();
    float apron=smoothstep(.61,.98,q.y)*smoothstep(.29,.55,q.x);
    q.x-=apron*.0048*sin(phase+q.y*3.);
    q.y-=.0018*sin(phase*2.)*smoothstep(.19,.41,q.x);
    vec4 pigment=texture2D(artist,clamp(q,0.,1.));
    pigment.a*=inside(q);
    float tone=dot(pigment.rgb,vec3(.27,.56,.17));
    vec3 shadow=vec3(.035,.090,.233);
    vec3 middle=vec3(.29,.52,.685);
    vec3 pale=vec3(.94,.949,.865);
    vec3 negative=mix(shadow,middle,smoothstep(.035,.52,tone));
    negative=mix(negative,pale,smoothstep(.35,.89,tone));
    negative=mix(negative,pigment.rgb,.10);
    float gold=smoothstep(.1,.33,pigment.r-pigment.b)*smoothstep(.2,.49,pigment.g)*.28;
    negative=mix(negative,vec3(.94,.74,.44),gold);
    pigment.rgb=mix(pigment.rgb,negative,blue*.91);
    if(showMesh){
        vec2 cells=vec2(24.,18.);
        float line=atlasTriangleGrid(q*cells,pixel*page*cells/artistSize);
        float lightness=dot(pigment.rgb,vec3(.27,.56,.17));
        vec3 thread=mix(vec3(.25,.94,1.),vec3(.01,.41,.63),smoothstep(.32,.72,lightness));
        pigment.rgb=mix(pigment.rgb,thread,line*.91);
    }
    return pigment;
}
vec4 water(vec4 background,vec2 p) {
    vec2 tube=pipetteTip();
    float growth=smoothstep(2.4,3.46,time);
    float fall=clamp((time-3.5)/.52,0.,1.);
    float live=growth*(1.-step(4.02,time));
    vec2 center=mix(tube+vec2(0.,1.+7.*growth),landing,fall*fall);
    vec2 d=p-center;
    float r=8.*max(.01,growth);
    float width=r*(.76+.12*smoothstep(-r,r,d.y));
    float egg=length(vec2(d.x/width,(d.y-r*.20)/(r*1.15)));
    float fillet=length(vec2((p.x-tube.x)/max(1.,r*.26),(p.y-(tube.y+r*.48))/max(1.,r*.7)));
    float shape=min(egg,mix(fillet,3.,smoothstep(0.,.24,fall)));
    float mask=(1.-smoothstep(.89,1.06,shape))*live;
    vec3 waterColor=mix(vec3(.93,.97,.87),vec3(.10,.28,.43),smoothstep(.50,.97,shape)*.93);
    waterColor=mix(waterColor,vec3(.27,.53,.62),smoothstep(0.,1.,d.y/max(r,1.))*.7);
    float glint=1.-smoothstep(.9,2.3,length(d-vec2(-r*.27,-r*.22)));
    waterColor=mix(waterColor,vec3(1.,1.,.94),glint);
    background=lay(background,waterColor,mask*.91);
    float elapsed=time-4.02;
    vec2 v=(p-landing)*vec2(1.,2.8);
    float spread=length(v);
    float ripple=0.;
    for(int i=0;i<3;i++){
        float age=elapsed-float(i)*.155;
        float circle=6.+max(0.,age)*152.;
        ripple+=exp(-abs(spread-circle)/2.)*step(0.,age)*(1.-smoothstep(.16,1.15,age));
    }
    return lay(background,vec3(.87,.98,1.),clamp(ripple*.84,0.,1.));
}
void main() {
    vec2 uv=vec2(point.x,1.-point.y);
    vec2 p=uv*page;
    vec2 field=(p-plateStart)/(plateEnd-plateStart);
    vec3 scan=texture2D(surface,clamp(field,0.,1.)).rgb;
    float grain=texture2D(surface,fract(uv*2.82+vec2(.13,.24))).g-.27;
    vec3 stock=vec3(.951,.929,.866)+grain*.072;
    float rim=0., paperEdge=0., blue=0.;
    if(visible[5]) blue=blueAmount(p,rim,paperEdge);
    vec4 color=visible[0]?vec4(stock,1.):vec4(0.);
    if(inside(field)>.5){
        float density=dot(scan,vec3(.2,.57,.23))-.21;
        float sun=clamp(.43+.24*field.x+.16*field.y+2.2*density,0.,1.);
        vec3 dry=mix(vec3(.969,.925,.779),vec3(.832,.733,.483),sun*.77);
        float tide=sin(time*tau/14.);
        float oblique=p.x+.52*p.y-24.*tide;
        float blind=smoothstep(985.,1023.,oblique)*(1.-smoothstep(1096.,1125.,oblique))
                  +smoothstep(1324.,1340.,oblique)*(1.-smoothstep(1400.,1435.,oblique));
        float edge=min(min(p.x-plateStart.x,plateEnd.x-p.x),min(p.y-plateStart.y,plateEnd.y-p.y));
        if(visible[0]) color=vec4(dry,1.);
        if(visible[1]) color=lay(color,vec3(0.),blind*.052);
        if(visible[0]) color=lay(color,stock,smoothstep(.29,.72,scan.g)*.82*(1.-smoothstep(0.,28.,edge)));
        if(visible[5]){
            vec3 wet=scan*vec3(1.18,1.32,1.36)+vec3(.025,.023,.065);
            wet+=vec3(.018,.039,.044)*smoothstep(0.,1.,1.-length((field-vec2(.36,.6))*1.1));
            color=lay(color,wet,blue);
            color=lay(color,mix(vec3(.28,.51,.53),vec3(.035,.17,.32),blue),rim*.64);
        }
        if(visible[1]){
            float glassPos=p.y+.29*p.x+(7.*tide);
            float bevel=(1.-smoothstep(.4,2.8,abs(glassPos-850.)))*.27
                       +(1.-smoothstep(1.0,23.,abs(glassPos-863.)))*.08;
            color=lay(color,mix(vec3(.98,.97,.84),vec3(.58,.81,.91),blue),bevel);
        }
        if(visible[5]){
            float lipBand=exp(-abs(paperEdge)/15.)*step(10.72,time)*(1.-step(13.42,time));
            color=lay(color,vec3(0.),lipBand*.36*step(paperEdge,0.));
            color=lay(color,vec3(.995,.977,.853),lipBand*.91*smoothstep(-.6,1.4,paperEdge));
        }
        if(visible[2]){
            vec4 shadow=specimen(p-vec2(6.,11.)*(1.-blue),0.);
            color=lay(color,vec3(0.),shadow.a*(1.-blue)*.18);
            vec4 leaf=specimen(p,blue);
            color=lay(color,leaf.rgb,leaf.a);
        }
        if(visible[3]){
            vec4 figure=printmaker(p,blue);
            color=lay(color,figure.rgb,figure.a);
        }
        if(visible[4]) color=water(color,p);
    }
    if(visible[6]){
        float clockState=visible[5]?smoothstep(4.65,5.04,time)*(1.-smoothstep(11.43,11.8,time)):0.;
        float alternate=inside(field)>.5?blue:clockState;
        vec4 letters=vec4(0.);
        for(int i=0;i<4;i++){
            vec2 offset=vec2(mod(float(i),2.)-.5,floor(float(i)*.5)-.5)*pixel*.82;
            vec4 sampleInk=mix(texture2D(dayInk,uv+offset),texture2D(nightInk,uv+offset),alternate);
            letters+=vec4(sampleInk.rgb*sampleInk.a,sampleInk.a)*.25;
        }
        letters.rgb/=max(.0001,letters.a);
        letters.rgb+=grain*letters.a*.112;
        color=lay(color,letters.rgb,letters.a);
    }
    gl_FragColor=clamp(color,0.,1.);
}`;
