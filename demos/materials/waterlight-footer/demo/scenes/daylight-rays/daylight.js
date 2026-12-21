const params=new URLSearchParams(location.search);
const canvas=document.querySelector("canvas");
const gl=canvas.getContext("webgl2",{alpha:false,antialias:false,depth:false,powerPreference:"high-performance"});
function program(vs,fs){
  const prog=gl.createProgram();
  for(const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
    const shader=gl.createShader(type); gl.shaderSource(shader,src);gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(prog,shader);
  }
  gl.linkProgram(prog);
  if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
  return prog;
}
const water=program(planeVS,waterFS);
const shafts=program(`#version 300 es
layout(location=0) in vec4 pos;
layout(location=1) in vec4 shape;
uniform vec4 view;
out vec2 coord;
flat out vec4 size;
void main(){
 vec2 corner=vec2(gl_VertexID%2,gl_VertexID/2)*2.-1.;
 coord=corner;
 vec2 p=pos.xy+corner*pos.zw;
 p.x+=corner.y*pos.w*shape.x;
 p-=vec2(360.-view.x/(2.*view.z),view.w);
 gl_Position=vec4(p*view.z/view.xy*vec2(2,-2)+vec2(-1,1),0,1);
 size=shape;
}`,`#version 300 es
precision highp float;
in vec2 coord;
uniform float t;
uniform sampler2D randoms;
flat in vec4 size;
out vec4 frag;
void main(){
 float alpha=size.y;
 vec3 white=vec3(1,.956,.832);
 float r=length(coord);
 vec3 col;
 if(size.z<.5){
   float y=.5+.5*coord.y;
   vec2 ripple=texture(randoms,gl_FragCoord.xy/vec2(2200.,657.)+vec2(.008,-.013)*t).rg-.5;
   float x=abs(coord.x+.026*ripple.x);
   float a=(1.-smoothstep(.29,1.,y))*smoothstep(0.,.032,y);
   float width=size.w*(.87+y*.24+ripple.y*.16);
   float core=(1.-smoothstep(max(.0,width-.61*fwidth(coord.x)),width+.73*fwidth(coord.x),x))*a;
   float glow=exp(-x*x*8.)*a*(.32+.87*y);
   col=white*core*(.84+.09*ripple.y)+vec3(1.,.85,.62)*glow*.305;
   alpha*=max(core*.91,glow*.13);
 }else if(size.z<1.5){
   float d=min(abs(coord.x-coord.y),abs(coord.x+coord.y));
   float cross=exp(-d*31.)*exp(-r*5.4)*1.39;
   float glow=exp(-r*r*5.)*.53+exp(-r*r*62.)*.85;
   col=vec3(.06,.95,.95)*glow+vec3(.95,1.,1.)*(cross+1.8*exp(-r*r*180.));
   alpha*=min(1.,glow*.3+cross*.5);
 }else{
   float disc=1.-smoothstep(.52,.92,r);
   col=mix(white,vec3(1),size.w)*disc;
   alpha*=disc;
 }
 frag=vec4(col*size.y,alpha);
}`);
const rand=randomSource(42278);
const locations=(p,n)=>gl.getUniformLocation(p,n);
const noise=new Uint8Array(256*256*4);
for(let i=0;i<noise.length;i++)noise[i]=rand()*256;
const linkMap=gl.createTexture(), typeMap=gl.createTexture();
gl.useProgram(water);
for(const [i,[name,map]] of Object.entries({randoms:noise,type:lettering(),rocks:reef(),light:sunPatch(),pads:pads(),links:null}).entries()){
  gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,i===1?typeMap:map?gl.createTexture():linkMap);
  const wrap=i?gl.CLAMP_TO_EDGE:gl.REPEAT;
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,wrap);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,wrap);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  if(i&&map)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,map);
  else if(!i)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,256,256,0,gl.RGBA,gl.UNSIGNED_BYTE,map);
  gl.uniform1i(locations(water,name),i);
}
const data=new Float32Array(8*2048);
const vao=gl.createVertexArray();
gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
gl.bufferData(gl.ARRAY_BUFFER,data.byteLength,gl.DYNAMIC_DRAW);
for(let i=0;i<2;i++){
  gl.enableVertexAttribArray(i);
  gl.vertexAttribPointer(i,4,gl.FLOAT,false,32,16*i);
  gl.vertexAttribDivisor(i,1);
}
const beams=[[82,594,2.3],[119,578,1.2],[213,594,1.8],[253,534,1.2],[388,565,2.5],[419,562,1.6],[486,576,2.6],[553,617,1],[633,457,5.3],[669,466,2],[335,665,1.2],[369,678,1.1],[441,648,2.1],[451,633,1.2],[477,675,1.3],[264,674,1.1]];
for(let i=0;i<118;i++){
  let far=i<86,y=far?618+rand()*114:449+rand()*194;
  let x=360+(rand()-.5)*(far?311:696);
  beams.push([x,y,(far?.56:.9)+rand()**2*(far?1.2:3.65)*(1.35-(y-420)/300)]);
}
const dust=[[329,551,11],[687,605,10],[93,700,7],[535,812,7],[299,699,5],[625,971,3],[194,683,5],[14,656,4]];
for(let i=0;i<243;i++)dust.push([rand()*720,502+rand()*345,.78+rand()**3*2.6]);
const stars=[[308,496,54],[325,522,46],[364,511,37],[248,608,43],[332,607,38],[416,650,32],[387,728,26]];
for(let i=0;i<65;i++)stars.push([365+(rand()+rand()-1)*228,479+rand()*243,17+rand()*27]);
const sparks=Array.from({length:421},()=>[360+(rand()+rand()-1)*347,460+rand()*275,rand()*4+1]);
for(const sign of [-1,1]){
  const bank=()=>360+sign*(350+rand()*689);
  for(let i=0;i<138;i++)dust.push([bank(),481+rand()*345,.76+rand()**4*3.1]);
  for(let i=0;i<76;i++)sparks.push([bank(),463+rand()*227,rand()*3.3+1]);
  for(let i=0;i<18;i++)stars.push([bank(),491+rand()*152,13+rand()*21]);
  for(let i=0;i<23;i++)beams.push([bank(),485+rand()*145,.9+rand()**2*2.3]);
}
let index;
function quad(x,y,w,h,slant,a,style,k){
  if(Math.abs(x-360)>canvas.width/(2*view[2])+w+Math.abs(h*slant))return;
  a*=1-.46*Math.min(1,Math.max(0,(Math.abs(x-360)-360)/370));
  data[index++]=x;data[index++]=y;data[index++]=w;data[index++]=h;
  data[index++]=slant;data[index++]=a;data[index++]=style;data[index++]=k;
}
const cfg={word:"Daylight",nav:true,line:.45,waves:1,light:1,ink:1,quality:"high",pointer:[0,0]};
const {sin,cos,max}=Math;
function rays(t){
  index=0;
  const lightGain=cfg.light, originX=355+cfg.pointer[0]*28;
  beams.forEach(([x,y,w],i)=>{
    const phase=i<16?0:i*8.63;
    const energy=max(0,cos(t*(8.6+3.4*sin(i*2.74))+phase+.67*sin(t*4.8+i)))**2.9*lightGain;
    if(energy<.02)return;
    x+=8*(sin(t*3.6+i)-sin(i));y+=8*sin(2.8*t+i);
    const len=(817-y)*(1.06+.15*sin(i*41.35+t*2.3));
    const slope=(x-originX)/(y-220)*.97/Math.max(1,Math.abs(x-originX)/365);
    const span=13+w*5;
    quad(x+len*slope*.5,y+len*.5,span,len*.5,slope,energy*(i>=134?.41:i>=16?.83:1),0,w/span);
    if(i%4===1)quad(x,y,31,37,0,energy*(i>=134?.32:.69),1,0);
  });
  dust.forEach(([x,y,w],i)=>{
    const s=t*(.45+.3*cos(i*1.53));
    quad(x+9*(cos(i+s)-cos(i)),y-38*(sin(i+s*.44)-sin(i)),w,w*.93,0,(.88+.1*sin(i*17+t))*Math.min(1.5,lightGain),2,.15);
  });
  sparks.forEach(([x,y,w],i)=>{
    const a=max(0,cos(t*(7+3*sin(i))+i*6.87))*lightGain;
    if(a<.1)return;
    const s=w*(1.25-(y-458)/300);
    quad(x+13*sin(i*4+2.3*t),y+6*sin(i+2.26*t),s*1.37,s*.83,0,a,2,.77);
  });
  stars.forEach(([x,y,w],i)=>{
    const phase=i<7?0:i*3.39;
    const a=max(0,cos(t*(7.2+3.4*cos(i))+phase))**4*lightGain;
    if(a<.01)return;
    let s=w*(1.18-(y-460)/510)*(.66+.47*Math.min(1.4,a));
    quad(x+8*sin(2*t+i),y+4*sin(t*2.2+i*1.5),s,s*.91,0,a*.84,1,0);
  });
  gl.bindVertexArray(vao);gl.bufferSubData(gl.ARRAY_BUFFER,0,data,0,index);
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,index/8);
  gl.disable(gl.BLEND);gl.bindVertexArray(null);
}
let view,margin;
const diffusion=program(planeVS,`#version 300 es
precision highp float;
uniform sampler2D scene;
uniform vec2 radius;
out vec4 frag;
void main(){
 vec2 p=gl_FragCoord.xy/vec2(textureSize(scene,0));
 vec2 v=radius*mix(1.,.54,smoothstep(.58,.76,p.y));
 vec3 c=texture(scene,p).rgb;
 if(p.y>.81){frag=vec4(c,1);return;}
 vec3 blur=(texture(scene,p+v).rgb+texture(scene,p-v).rgb
     +texture(scene,p+vec2(-v.x,v.y)).rgb+texture(scene,p+vec2(v.x,-v.y)).rgb)*.25;
 vec3 tone=mix(c,blur,.54);
 float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))-.5;
 frag=vec4(tone+grain*.033*(1.-tone.r),1);
}`);
gl.activeTexture(gl.TEXTURE6);
const scene=gl.createTexture(),target=gl.createFramebuffer();
gl.bindTexture(gl.TEXTURE_2D,scene);
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
gl.bindFramebuffer(gl.FRAMEBUFFER,target);
gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,scene,0);
gl.useProgram(diffusion);
gl.uniform1i(locations(diffusion,"scene"),6);
const waterView=locations(water,"view"), waterTime=locations(water,"t"), waterMargin=locations(water,"margin"),
  waterCtrl=locations(water,"ctrl"), waterExtra=locations(water,"extra");
const rayView=locations(shafts,"view"), rayTime=locations(shafts,"t");
function render(t){
  gl.bindFramebuffer(gl.FRAMEBUFFER,target);
  gl.useProgram(water);
  gl.uniform4fv(waterView,view);
  gl.uniform1f(waterMargin,margin);
  gl.uniform1f(waterTime,t);
  gl.uniform4f(waterCtrl,(cfg.line-.45)*420,cfg.waves,cfg.light,cfg.ink);
  gl.uniform3f(waterExtra,cfg.nav?1:0,cfg.pointer[0],cfg.pointer[1]);
  gl.drawArrays(gl.TRIANGLES,0,3);
  gl.useProgram(shafts);
  gl.uniform1f(rayTime,t);
  gl.uniform4f(rayView,canvas.width,canvas.height,view[2],view[3]);
  rays(t);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  gl.useProgram(diffusion);
  gl.drawArrays(gl.TRIANGLES,0,3);
}
let seconds=Number(params.get("t"))||0, playing=false, start,handle;
function resize(){
  const ratio=cfg.quality==="standard"?1:Math.min(devicePixelRatio,2);
  const w=canvas.width=Math.round(innerWidth*ratio),h=canvas.height=Math.round(innerHeight*ratio);
  const cover=params.get("fit")==="cover";
  const scale=cover?Math.max(w/720,h/1018):Math.min(w/720,h/880);
  const top=cover?(1018-h/scale)/2:1018-h/scale;
  view=[360-w/(2*scale),h,scale,top];
  margin=cover?-top:Math.min(0,118-top);
  gl.activeTexture(gl.TEXTURE5);
  gl.bindTexture(gl.TEXTURE_2D,linkMap);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,footer(scale));
  gl.activeTexture(gl.TEXTURE6);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  gl.useProgram(diffusion);
  const radius=Math.min(1.4,scale*.68);
  gl.uniform2f(locations(diffusion,"radius"),radius/w,radius/h);
  gl.viewport(0,0,w,h);render(seconds);
}
function setConfig(patch){
  const prevWord=cfg.word, prevQual=cfg.quality;
  Object.assign(cfg,patch);
  if(cfg.word!==prevWord){
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D,typeMap);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,lettering(cfg.word));
  }
  if(cfg.quality!==prevQual) resize();
  else if(!playing) render(seconds);
}
function frame(now){
  seconds=(now-start)/1000; render(seconds);
  handle=requestAnimationFrame(frame);
}
function setTime(t){seconds=t;start=performance.now()-t*1000;render(t)}
function setPlaying(on){
  if(playing===on)return;
  playing=on;
  if(on){start=performance.now()-1000*seconds;handle=requestAnimationFrame(frame)}
  else cancelAnimationFrame(handle);
}
window.__remake={setTime,setPlaying,setConfig};
window.addEventListener("resize",resize);
resize();setPlaying(params.get("paused")!=="1");
