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
const glints=program(`#version 300 es
layout(location=0) in vec4 pos;
layout(location=1) in vec3 shape;
uniform vec4 view;
out vec2 coord;
flat out vec3 size;
void main(){
 vec2 corner=vec2(gl_VertexID%2,gl_VertexID/2)*2.-1.;
 coord=corner;
 vec2 p=pos.xy+corner*pos.zw;
 p-=vec2(360.-view.x/(2.*view.z),view.w);
 gl_Position=vec4(p*view.z/view.xy*vec2(2,-2)+vec2(-1,1),0,1);
 size=shape;
}`,`#version 300 es
precision highp float;
in vec2 coord;
flat in vec3 size;
out vec4 frag;
void main(){
 float r=length(coord);
 float core=1.-smoothstep(.52,.96,r);
 vec3 col;
 float alpha;
 if(size.y<1.5){
   float d=min(abs(coord.x-coord.y),abs(coord.x+coord.y));
   float cross=exp(-d*24.-r*5.8);
   float glow=exp(-r*r*5.)*.47+exp(-r*r*46.)*.7;
   col=vec3(.12,.87,1.)*glow+vec3(.91,1.,1.)*(cross+1.8*exp(-r*r*165.));
   alpha=min(1.,glow*.29+cross*.5);
 }else{
   col=mix(vec3(1,.95,.83),vec3(1),size.z)*core;
   alpha=core;
 }
 frag=vec4(col,alpha)*size.x;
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
const data=new Float32Array(7*2048);
const vao=gl.createVertexArray();
gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
gl.bufferData(gl.ARRAY_BUFFER,data.byteLength,gl.DYNAMIC_DRAW);
for(let i=0;i<2;i++){
  gl.enableVertexAttribArray(i);
  gl.vertexAttribPointer(i,4-i,gl.FLOAT,false,28,16*i);
  gl.vertexAttribDivisor(i,1);
}
const dust=[[329,551,11],[687,605,10],[93,700,7],[535,812,7],[299,699,5],[625,971,3],[194,683,5],[14,656,4]];
for(let i=0;i<227;i++)dust.push([rand()*720,472+rand()*317,.78+rand()**3*2.6]);
const stars=[[308,496,54],[325,522,46],[364,511,37],[248,608,43],[332,607,38],[416,650,32],[387,728,26]];
for(let i=0;i<79;i++)stars.push([365+(rand()+rand()-1)*228,479+rand()*243,12+rand()*25]);
const sparks=Array.from({length:320},()=>[346+(rand()+rand()-1)*302,469+rand()*279,rand()*3.8+1]);
for(const sign of [-1,1]){
  const bank=()=>360+sign*(350+rand()*689);
  for(let i=0;i<138;i++)dust.push([bank(),481+rand()*345,.76+rand()**4*3.1]);
  for(let i=0;i<76;i++)sparks.push([bank(),463+rand()*227,rand()*3.3+1]);
  for(let i=0;i<18;i++)stars.push([bank(),491+rand()*152,13+rand()*21]);
}
let index;
function quad(x,y,w,h,a,style,k){
  if(Math.abs(x-360)>canvas.width/(2*view[2])+w)return;
  a*=1-.46*Math.min(1,Math.max(0,(Math.abs(x-360)-360)/370));
  data[index++]=x;data[index++]=y;data[index++]=w;data[index++]=h;
  data[index++]=a;data[index++]=style;data[index++]=k;
}
const cfg={word:"Daylight",nav:true,line:.45,waves:1,light:1,ink:1,quality:"high",pointer:[0,0]};
const {sin,cos,max}=Math;
function sparkle(t){
  index=0;
  const lightGain=cfg.light, dx=cfg.pointer[0]*18;
  dust.forEach(([x,y,w],i)=>{
    const s=t*(.25+.13*cos(i*1.53));
    quad(x+dx*.3+6*(cos(i+s)-cos(i)),y-(i<5?26:4)*(sin(t*.26+i*.28)-sin(i*.28)),w,w*.93,(.86+.24*sin(i*17+t*2.5))*Math.min(1.5,lightGain),2,.76);
  });
  sparks.forEach(([x,y,w],i)=>{
    const a=max(0,cos(t*(7+3*sin(i))+i*6.87))*lightGain;
    if(a<.1)return;
    const s=w*(1.25-(y-458)/300);
    quad(x+dx+13*sin(i*4+2.3*t),y+6*sin(i+2.26*t),s*1.37,s*.83,a,2,.77);
  });
  stars.forEach(([x,y,w],i)=>{
    const phase=i<7?0:i*3.39;
    const a=max(0,cos(t*(5.2+2.5*cos(i))+phase))**4*lightGain;
    if(a<.01)return;
    let s=w*(1.18-(y-460)/510)*(.66+.47*Math.min(1.4,a));
    quad(x+dx+8*sin(2*t+i),y+4*sin(t*2.2+i*1.5),s,s*.91,a*.52,1,0);
  });
  gl.bindVertexArray(vao);gl.bufferSubData(gl.ARRAY_BUFFER,0,data,0,index);
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,index/7);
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
 float waterline=smoothstep(.36,.56,p.y);
 vec3 tone=mix(c,blur,mix(.61,.43,waterline));
 vec3 haze=textureLod(scene,p,3.5).rgb;
 vec3 halo=max(haze-vec3(.61,.71,.76),vec3(0));
 tone+=halo*vec3(.33,.31,.34)*(1.-tone)*2.;
 tone=mix(tone,haze,mix(.095,.031,waterline));
 float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))-.5;
 frag=vec4(tone+grain*.033*(1.-tone.r),1);
}`);
gl.activeTexture(gl.TEXTURE6);
const scene=gl.createTexture(),target=gl.createFramebuffer();
gl.bindTexture(gl.TEXTURE_2D,scene);
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
gl.bindFramebuffer(gl.FRAMEBUFFER,target);
gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,scene,0);
gl.useProgram(diffusion);
gl.uniform1i(locations(diffusion,"scene"),6);
const waterView=locations(water,"view"), waterTime=locations(water,"t"), waterMargin=locations(water,"margin"),
  waterCtrl=locations(water,"ctrl"), waterExtra=locations(water,"extra");
const glintView=locations(glints,"view");
function render(t){
  gl.bindFramebuffer(gl.FRAMEBUFFER,target);
  gl.useProgram(water);
  gl.uniform4fv(waterView,view);
  gl.uniform1f(waterMargin,margin);
  gl.uniform1f(waterTime,t);
  gl.uniform4f(waterCtrl,(cfg.line-.45)*420,cfg.waves,cfg.light,cfg.ink);
  gl.uniform3f(waterExtra,cfg.nav?1:0,cfg.pointer[0],cfg.pointer[1]);
  gl.drawArrays(gl.TRIANGLES,0,3);
  gl.useProgram(glints);
  gl.uniform4f(glintView,canvas.width,canvas.height,view[2],view[3]);
  sparkle(t);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  gl.generateMipmap(gl.TEXTURE_2D);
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
  const radius=Math.min(1.4,scale*.84);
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
