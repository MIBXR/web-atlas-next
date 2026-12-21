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
 vec3 tone=mix(c,blur,.62);
 float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))-.5;
 frag=vec4(tone+grain*.015*smoothstep(.0,.18,1.-tone.r),1);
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
const cfg={word:"Daylight",nav:true,line:.45,waves:1,light:1,ink:1,quality:"high",pointer:[0,0]};
const waterView=locations(water,"view"), waterTime=locations(water,"t"), waterMargin=locations(water,"margin"),
  waterCtrl=locations(water,"ctrl"), waterExtra=locations(water,"extra");
function render(t){
  gl.bindFramebuffer(gl.FRAMEBUFFER,target);
  gl.useProgram(water);
  gl.uniform4fv(waterView,view);
  gl.uniform1f(waterMargin,margin);
  gl.uniform1f(waterTime,t);
  gl.uniform4f(waterCtrl,(cfg.line-.45)*420,cfg.waves,cfg.light,cfg.ink);
  gl.uniform3f(waterExtra,cfg.nav?1:0,cfg.pointer[0],cfg.pointer[1]);
  gl.drawArrays(gl.TRIANGLES,0,3);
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
  const radius=Math.min(1.4,scale*.61);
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
