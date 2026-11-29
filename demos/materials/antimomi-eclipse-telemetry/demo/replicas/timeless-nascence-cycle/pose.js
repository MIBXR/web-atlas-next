import { bodyMotion, buildBody } from './body.js';
import { buildLegs } from './legs.js';
import { buildCloth } from './cloth.js';
import { buildHair } from './hair.js';

const width = 1568, height = 1080;
let gl, parts, wireframe, posed, lit, rim, washes;
let lastPhase, lastMesh;

export function palmPosition(phase) {
  const [c,s,x,y]=bodyMotion(phase).hand;
  return {x:214*c-800*s+x, y:214*s+800*c+y};
}

const vertex = `#version 300 es
in vec2 position;
in vec2 texcoord;
out vec2 uv;
void main() {
  gl_Position = vec4(2.*position.x/1568.-1.,1.-2.*position.y/1080.,0.,1.);
  uv = texcoord;
}`;
const fragment = `#version 300 es
precision highp float;
uniform sampler2D artwork;
uniform bool wireframe;
in vec2 uv;
out vec4 color;
void main() {
  color = texture(artwork,uv);
  if (wireframe) color = vec4(vec3(.20,.75,.97),1.)*(.70*color.a);
}`;

function shader(type,source) {
  const s=gl.createShader(type);
  gl.shaderSource(s,source);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
  return s;
}

function indices(data) {
  const buf=gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,buf);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,data,gl.STATIC_DRAW);
  return buf;
}

function upload(part,locations,texture) {
  const vao=gl.createVertexArray();
  gl.bindVertexArray(vao);
  const coords=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,coords);
  gl.bufferData(gl.ARRAY_BUFFER,part.rest.byteLength,gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(locations.position);
  gl.vertexAttribPointer(locations.position,2,gl.FLOAT,false,0,0);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,part.uv,gl.STATIC_DRAW);
  gl.enableVertexAttribArray(locations.texcoord);
  gl.vertexAttribPointer(locations.texcoord,2,gl.FLOAT,false,0,0);

  const triangles=indices(part.indices);
  const edges=[], seen=new Set();
  for (let i=0;i<part.indices.length;i+=3) {
    for (let j=0;j<3;j++) {
      const a=part.indices[i+j],b=part.indices[i+(j+1)%3];
      const key=Math.min(a,b)*65536+Math.max(a,b);
      if (seen.has(key)) continue;
      seen.add(key);
      edges.push(a,b);
    }
  }
  const lines=indices(Uint16Array.from(edges));
  return {part,texture,vao,coords,triangles,lines,lineCount:edges.length,out:new Float32Array(part.rest.length)};
}

function canvas2d() {
  return new OffscreenCanvas(width,height).getContext('2d');
}

function wash(night) {
  const ctx=canvas2d();
  ctx.fillStyle=night?'rgba(10,17,62,.145)':'rgba(247,251,255,.018)';
  ctx.fillRect(0,0,width,height);
  for (const [x,y,radius,color] of [
    [214,800,292,night?'rgba(155,187,255,.23)':'rgba(232,240,255,.14)'],
    [460,278,266,night?'rgba(186,207,255,.10)':'rgba(222,237,255,.05)'],
  ]) {
    const g=ctx.createRadialGradient(x,y,0,x,y,radius);
    g.addColorStop(0,color);
    g.addColorStop(1,'rgba(190,213,255,0)');
    ctx.fillStyle=g;
    ctx.fillRect(x-radius,y-radius,radius*2,radius*2);
  }
  return ctx.canvas;
}

export async function preparePose() {
  const [body,legs,cloth,hair]=await Promise.all([buildBody(),buildLegs(),buildCloth(),buildHair()]);
  const pieces=[
    ...cloth.filter(p=>p.plane==='behind'), ...legs, ...hair.filter(p=>p.plane==='behind'),
    body[1], ...cloth.filter(p=>p.plane==='front'), body[0], ...body.slice(2),
    ...hair.filter(p=>p.plane==='front'),
  ];
  gl=new OffscreenCanvas(width,height).getContext('webgl2',{antialias:false,depth:false,stencil:false});
  const program=gl.createProgram();
  gl.attachShader(program,shader(gl.VERTEX_SHADER,vertex));
  gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fragment));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
  wireframe=gl.getUniformLocation(program,'wireframe');
  const locations={position:gl.getAttribLocation(program,'position'),texcoord:gl.getAttribLocation(program,'texcoord')};
  const textures=new Map();
  parts=pieces.map(part=>{
    if (!textures.has(part.image)) {
      const texture=gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D,texture);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,part.image);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      textures.set(part.image,texture);
    }
    return upload(part,locations,textures.get(part.image));
  });
  posed=canvas2d();
  lit=canvas2d();
  rim=canvas2d();
  washes=[wash(false),wash(true)];
}

export function updatePose(phase,mesh) {
  if (phase===lastPhase && mesh===lastMesh) return;
  lastPhase=phase;
  lastMesh=mesh;
  const motion=bodyMotion(phase);
  gl.clear(gl.COLOR_BUFFER_BIT);
  for (const {part,texture,vao,coords,triangles,lines,lineCount,out} of parts) {
    part.deform(phase,motion,out);
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER,coords);
    gl.bufferSubData(gl.ARRAY_BUFFER,0,out);
    gl.bindTexture(gl.TEXTURE_2D,texture);
    gl.uniform1i(wireframe,0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,triangles);
    gl.drawElements(gl.TRIANGLES,part.indices.length,gl.UNSIGNED_SHORT,0);
    if (mesh) {
      gl.uniform1i(wireframe,1);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,lines);
      gl.drawElements(gl.LINES,lineCount,gl.UNSIGNED_SHORT,0);
    }
  }
  posed.globalCompositeOperation='copy';
  posed.drawImage(gl.canvas,0,0);
}

export function drawPose(ctx,night,light) {
  if (!light) {
    ctx.drawImage(posed.canvas,0,0);
    return;
  }
  lit.globalCompositeOperation='copy';
  lit.drawImage(posed.canvas,0,0);
  lit.globalCompositeOperation='source-atop';
  lit.drawImage(washes[Number(night)],0,0);
  if (night) {
    rim.globalCompositeOperation='copy';
    rim.drawImage(posed.canvas,0,0);
    rim.globalCompositeOperation='destination-out';
    rim.drawImage(posed.canvas,4.25,5.5);
    rim.globalCompositeOperation='source-in';
    rim.fillStyle='#9cbfff';
    rim.fillRect(0,0,width,height);
    lit.drawImage(rim.canvas,0,0);
  }
  ctx.drawImage(lit.canvas,0,0);
}
