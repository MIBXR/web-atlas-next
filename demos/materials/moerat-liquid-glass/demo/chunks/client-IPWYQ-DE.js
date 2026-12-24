import{t as e}from"./detect-Bu5EMF3i.js";var t=`(function(){function e(e){let t=e.rect,n=Math.max(e.magnify,.05),r=n<1?(1/n-1)*Math.max(t.width,t.height)*.5:0,i=e.role,a=0;if(i===\`body\`){let e=Math.min(t.width,t.height);a=Math.max(60,.25*e)}else if(i===\`thumb\`){let t=e.expansion??e.lift;a=Math.abs(50-41*t)*e.lift}else if(i===\`lens\`){let n=Math.min(t.width,t.height),r=e.expansion??e.lift;a=e.selectionLens?(9*Math.abs(r)+n/19)*e.lift:.101*n*e.lift}return 4+r+a}function t(e){let t=Math.min(1.5,Math.max(.25,Math.min(e.rect.width,e.rect.height)/84));return(e.role===\`slider\`||e.role===\`thumb\`?46:33)*t}let n=/* @__PURE__ */ new WeakMap;function r(e){let t=n.get(e);return t||(t=new a(e),n.set(e,t)),t}function i(e){n.delete(e)}var a=class{gl;program;draw;read;unit=-1;textures=[];blending;blendSet=!1;clipping;view=[-1,-1,-1,-1];clip=[-1,-1,-1,-1];color=[-1,-1,-1,-1];constructor(e){this.gl=e}values=/* @__PURE__ */ new WeakMap;changed(e,t,n=0,r=0,i=0){if(!e)return!1;let a=this.values.get(e);return a?o(a,t,n,r,i):(this.values.set(e,[t,n,r,i]),!0)}uniform1i(e,t){this.changed(e,t)&&this.gl.uniform1i(e,t)}uniform1f(e,t){this.changed(e,t)&&this.gl.uniform1f(e,t)}uniform2f(e,t,n){this.changed(e,t,n)&&this.gl.uniform2f(e,t,n)}uniform3f(e,t,n,r){this.changed(e,t,n,r)&&this.gl.uniform3f(e,t,n,r)}uniform4f(e,t,n,r,i){this.changed(e,t,n,r,i)&&this.gl.uniform4f(e,t,n,r,i)}use(e){this.program!==e&&(this.gl.useProgram(e),this.program=e)}framebuffer(e){this.draw!==e&&(this.gl.bindFramebuffer(this.gl.FRAMEBUFFER,e),this.draw=this.read=e)}readFrom(e){this.read!==e&&(this.gl.bindFramebuffer(this.gl.READ_FRAMEBUFFER,e),this.read=e)}texture(e,t,n=!1){let r=this.gl,i=this.textures[e]===t;(!i||n)&&(this.unit!==e&&(r.activeTexture(r.TEXTURE0+e),this.unit=e),i||(r.bindTexture(r.TEXTURE_2D,t),this.textures[e]=t))}blend(e){if(this.blending===e)return;let t=this.gl;e?(t.enable(t.BLEND),this.blendSet||t.blendFunc(t.ONE,t.ONE_MINUS_SRC_ALPHA),this.blendSet=!0):t.disable(t.BLEND),this.blending=e}viewport(e,t,n,r){o(this.view,e,t,n,r)&&this.gl.viewport(e,t,n,r)}scissor(e,t,n,r){this.clipping||this.gl.enable(this.gl.SCISSOR_TEST),this.clipping=!0,o(this.clip,e,t,n,r)&&this.gl.scissor(e,t,n,r)}unclip(){this.clipping!==!1&&this.gl.disable(this.gl.SCISSOR_TEST),this.clipping=!1}clear(e,t,n,r){o(this.color,e,t,n,r)&&this.gl.clearColor(e,t,n,r),this.gl.clear(this.gl.COLOR_BUFFER_BIT)}};function o(e,t,n,r,i){return Object.is(e[0],t)&&Object.is(e[1],n)&&Object.is(e[2],r)&&Object.is(e[3],i)?!1:(e[0]=t,e[1]=n,e[2]=r,e[3]=i,!0)}function s(e,t,n,r){let i=e.createProgram(),a=e.createShader(e.VERTEX_SHADER),o=e.createShader(e.FRAGMENT_SHADER);if(!a||!o)throw a&&e.deleteShader(a),o&&e.deleteShader(o),e.deleteProgram(i),Error(\`Could not create the \${t} shader\`);return e.shaderSource(a,n),e.compileShader(a),e.shaderSource(o,r),e.compileShader(o),e.attachShader(i,a),e.attachShader(i,o),e.linkProgram(i),{name:t,program:i,vs:a,fs:o}}function c(e,t){let{name:n,program:r,vs:i,fs:a}=t;if(!e.getProgramParameter(r,e.LINK_STATUS)&&!e.isContextLost()){let t=!e.getShaderParameter(i,e.COMPILE_STATUS),o=!e.getShaderParameter(a,e.COMPILE_STATUS),s=t?e.getShaderInfoLog(i)??\`\`:\`\`,c=o?e.getShaderInfoLog(a)??\`\`:\`\`,l=e.getProgramInfoLog(r)??\`\`;throw e.deleteShader(i),e.deleteShader(a),e.deleteProgram(r),Error(t?\`The \${n} vertex shader did not compile: \${s}\`:o?\`The \${n} fragment shader did not compile: \${c}\`:\`The \${n} shader did not link: \${l}\`)}return e.deleteShader(i),e.deleteShader(a),r}function l(e){let t=e.getExtension(\`KHR_parallel_shader_compile\`);return t?t.COMPLETION_STATUS_KHR??37297:null}function u(e,t,n){return n===null||e.getProgramParameter(t.program,n)!==!1}function d(e,t){t&&(e.deleteShader(t.vs),e.deleteShader(t.fs),e.deleteProgram(t.program))}function f(e,t,n,r){return c(e,s(e,t,n,r))}function p(e,t,n){let r={};for(let i of n)r[i]=e.getUniformLocation(t,i);return r}function m(e,t,n){let i=e.createTexture(),a=r(e);a.texture(0,i,!0),e.texStorage2D(e.TEXTURE_2D,1,e.RGBA8,t,n),y(e,e.LINEAR);let o=e.createFramebuffer();return a.framebuffer(o),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,i,0),a.unclip(),a.clear(0,0,0,0),a.framebuffer(null),{texture:i,framebuffer:o,width:t,height:n}}function h(e,t){t&&(e.deleteTexture(t.texture),e.deleteFramebuffer(t.framebuffer))}let g=/* @__PURE__ */ new WeakMap;function _(e){if(typeof e.invalidateFramebuffer!=\`function\`)return;let t=g.get(e);t||(t=[e.COLOR_ATTACHMENT0],g.set(e,t)),e.invalidateFramebuffer(e.FRAMEBUFFER,t)}let v=/* @__PURE__ */ new WeakSet;function y(e,t){e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,t),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,t),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}var b=class{gl;unit;texture;width;height=0;constructor(e,t,n){this.gl=e,this.unit=n,this.width=t,this.texture=e.createTexture()}upload(e,t){let n=this.gl,i=Math.max(1,Math.ceil(t/this.width));if(r(n).texture(this.unit,this.texture,!0),i>this.height){let e=Math.max(1,this.height);for(;e<i;)e*=2;this.height=e,n.texImage2D(n.TEXTURE_2D,0,n.RGBA32F,this.width,e,0,n.RGBA,n.FLOAT,null),y(n,n.NEAREST)}if(v.has(n)||(n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,!1),v.add(n)),i===1){let r=Math.min(this.width,Math.max(1,t)),i=r*4,a=e.length>=i?e:S(e,i);n.texSubImage2D(n.TEXTURE_2D,0,0,0,r,1,n.RGBA,n.FLOAT,a,0)}else{let t=i*this.width*4,r=e.length>=t?e:S(e,t);n.texSubImage2D(n.TEXTURE_2D,0,0,0,this.width,i,n.RGBA,n.FLOAT,r,0)}}dispose(){this.gl.deleteTexture(this.texture)}};let x=/* @__PURE__ */ new Float32Array;function S(e,t){return x.length<t&&(x=new Float32Array(t)),x.set(e),x.fill(0,e.length,t),x}let C=[1024,2048,4096];var w=class{gl;entries=/* @__PURE__ */ new Map;pages=[];pageSize;maxSize;dead=0;generation=0;dropped=/* @__PURE__ */ new Set;straightSnapshots=null;straightProbe=null;premultiplier=null;constructor(e){this.gl=e,this.maxSize=e.getParameter(e.MAX_TEXTURE_SIZE),this.pageSize=Math.min(4096,this.maxSize),this.startStraightProbe()}get(e){return this.entries.get(e)?.placement??null}texture(e){return this.pages[e]?.texture??null}put(e,t,n=!1){let r=this.entries.get(e);if(r){let i=r.placement;if(r.image!==t&&r.image.close(),r.image=t,r.snapshot=n,i&&i.width===t.width&&i.height===t.height){this.upload(i,t,n);return}i&&this.free(i),r.placement=this.place(e,t,n)}else this.entries.set(e,{image:t,snapshot:n,placement:this.place(e,t,n)})}release(e){let t=this.entries.get(e);t&&(t.image.close(),t.placement&&this.free(t.placement),this.entries.delete(e),this.dropped.delete(e))}compact(){let e=0,t=1/0;for(let n of this.pages)n&&!n.dedicated&&(e+=n.width*n.height,t=Math.min(t,n.width*n.height));return e<=t||this.dead<e/2?!1:(this.repack(),!0)}restore(e){this.straightProbe=null,this.gl=e,this.maxSize=e.getParameter(e.MAX_TEXTURE_SIZE),this.pageSize=Math.min(4096,this.maxSize),this.pages=[],this.premultiplier=null,this.straightSnapshots===null&&this.startStraightProbe(),this.repack()}reset(){for(let e of this.pages)e&&this.gl.deleteTexture(e.texture);this.premultiplier&&(this.premultiplier.attached=null);for(let e of this.entries.values())e.image.close();this.pages=[],this.entries.clear(),this.dropped.clear(),this.dead=0,this.generation+=1}dispose(){this.dropStraightProbe();for(let e of this.pages)e&&this.gl.deleteTexture(e.texture);this.premultiplier&&=(this.gl.deleteProgram(this.premultiplier.program),this.gl.deleteTexture(this.premultiplier.scratch),this.gl.deleteFramebuffer(this.premultiplier.framebuffer),null);for(let e of this.entries.values())e.image.close();this.pages=[],this.entries.clear()}place(e,t,n){let r=t.width,i=t.height;if(r===0||i===0)return null;let a=this.allocate(r,i);return!a&&this.dead>0&&(this.repack(e),a=this.allocate(r,i)),a?(this.upload(a,t,n),this.generation+=1,a):(this.dropped.add(e),null)}allocate(e,t){if(e>this.maxSize||t>this.maxSize)return null;if(e+1>this.pageSize||t+1>this.pageSize)return this.dedicate(e,t);for(let n=0;n<this.pages.length;n+=1){let r=this.pages[n];if(!r||r.dedicated)continue;let i=T(r,e+1,t+1);if(i)return{page:n,x:i[0],y:i[1],width:e,height:t,pageWidth:r.width,pageHeight:r.height}}let n=this.sharedPages();if(n>=6)return null;let r=C[Math.min(n,C.length-1)]??this.pageSize,i=Math.min(r,this.pageSize);for(;i<this.pageSize&&(e+1>i||t+1>i);)i*=2;i=Math.min(i,this.pageSize);let a=this.addPage(i,i,!1),o=this.pages[a],s=o?T(o,e+1,t+1):null;return!o||!s?null:{page:a,x:s[0],y:s[1],width:e,height:t,pageWidth:o.width,pageHeight:o.height}}dedicate(e,t){return{page:this.addPage(e,t,!0),x:0,y:0,width:e,height:t,pageWidth:e,pageHeight:t}}sharedPages(){let e=0;for(let t=0;t<this.pages.length;t+=1){let n=this.pages[t];n&&!n.dedicated&&(e+=1)}return e}addPage(e,t,n){let i=this.gl,a=i.createTexture();r(i).texture(0,a,!0),i.texStorage2D(i.TEXTURE_2D,1,i.RGBA8,e,t),y(i,i.LINEAR);let o={texture:a,width:e,height:t,shelves:[],top:0,dedicated:n},s=this.pages.indexOf(null);return s>=0?(this.pages[s]=o,s):(this.pages.push(o),this.pages.length-1)}free(e){let t=this.pages[e.page];t&&(t.dedicated?(this.premultiplier?.attached===t.texture&&(this.premultiplier.attached=null),this.gl.deleteTexture(t.texture),this.pages[e.page]=null):this.dead+=(e.width+1)*(e.height+1))}repack(e){let t=this.gl;for(let e of this.pages)e&&t.deleteTexture(e.texture);this.premultiplier&&(this.premultiplier.attached=null),this.pages=[],this.dead=0,this.generation+=1;let n=[...this.entries].filter(([t])=>t!==e).sort(([,e],[,t])=>t.image.height-e.image.height);for(let[e,t]of n){t.placement=null;let n=this.allocate(t.image.width,t.image.height);n?(this.dropped.delete(e),t.placement=n,this.upload(n,t.image,t.snapshot)):this.dropped.add(e)}let r=e===void 0?void 0:this.entries.get(e);r&&(r.placement=null)}upload(e,t,n){let i=this.gl,a=this.pages[e.page];a&&(n&&this.straight()?this.premultiplied(a.texture,e,t):(r(i).texture(0,a.texture,!0),i.texSubImage2D(i.TEXTURE_2D,0,e.x,e.y,i.RGBA,i.UNSIGNED_BYTE,t)))}startStraightProbe(){if(this.straightSnapshots!==null||this.straightProbe||typeof OffscreenCanvas>\`u\`)return;let e=this.gl;if(typeof e.getBufferSubData!=\`function\`||typeof e.fenceSync!=\`function\`)return;let t=new OffscreenCanvas(1,1),n=t.getContext(\`2d\`);if(!n)return;n.fillStyle=\`rgba(255, 255, 255, 0.1)\`,n.fillRect(0,0,1,1);let i=t.transferToImageBitmap(),a=e.createTexture(),o=e.createFramebuffer(),s=e.createBuffer();r(e).texture(0,a,!0),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,i),r(e).framebuffer(o),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,a,0),e.bindBuffer(e.PIXEL_PACK_BUFFER,s),e.bufferData(e.PIXEL_PACK_BUFFER,4,e.STREAM_READ),e.readPixels(0,0,1,1,e.RGBA,e.UNSIGNED_BYTE,0),e.bindBuffer(e.PIXEL_PACK_BUFFER,null);let c=e.fenceSync(e.SYNC_GPU_COMMANDS_COMPLETE,0);e.flush(),r(e).framebuffer(null),e.deleteFramebuffer(o),e.deleteTexture(a),i.close(),this.straightProbe={buffer:s,sync:c}}dropStraightProbe(){let e=this.straightProbe;e&&(this.straightProbe=null,e.sync&&this.gl.deleteSync(e.sync),this.gl.deleteBuffer(e.buffer))}straight(){if(this.straightSnapshots!==null)return this.straightSnapshots;let e=this.gl,t=this.straightProbe;if(t){this.straightProbe=null;let n=/* @__PURE__ */ new Uint8Array(4);return e.bindBuffer(e.PIXEL_PACK_BUFFER,t.buffer),e.getBufferSubData(e.PIXEL_PACK_BUFFER,0,n),e.bindBuffer(e.PIXEL_PACK_BUFFER,null),t.sync&&e.deleteSync(t.sync),e.deleteBuffer(t.buffer),this.straightSnapshots=(n[0]??0)>128,this.straightSnapshots}let n=!1;if(typeof OffscreenCanvas<\`u\`){let t=new OffscreenCanvas(1,1),i=t.getContext(\`2d\`);if(i){i.fillStyle=\`rgba(255, 255, 255, 0.1)\`,i.fillRect(0,0,1,1);let a=t.transferToImageBitmap(),o=e.createTexture(),s=e.createFramebuffer();r(e).texture(0,o,!0),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,a),r(e).framebuffer(s),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,o,0);let c=/* @__PURE__ */ new Uint8Array(4);e.readPixels(0,0,1,1,e.RGBA,e.UNSIGNED_BYTE,c),n=(c[0]??0)>128,r(e).framebuffer(null),e.deleteFramebuffer(s),e.deleteTexture(o),a.close()}}return this.straightSnapshots=n,n}premultiplied(e,t,n){let i=this.gl;if(!this.premultiplier){let e=f(i,\`premultiply\`,\`#version 300 es
void main() {
  vec2 corner = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0);
}\`,\`#version 300 es
precision highp float;
uniform sampler2D uImage;
uniform vec2 uOrigin;
out vec4 color;
void main() {
  vec4 c = texelFetch(uImage, ivec2(gl_FragCoord.xy - uOrigin), 0);
  color = vec4(c.rgb * c.a, c.a);
}\`),t=i.createTexture(),n=i.createFramebuffer();if(!t||!n)return;r(i).texture(0,t,!0),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MAG_FILTER,i.NEAREST);let a=i.getUniformLocation(e,\`uImage\`);r(i).use(e),i.uniform1i(a,0),this.premultiplier={program:e,origin:i.getUniformLocation(e,\`uOrigin\`),scratch:t,framebuffer:n,attached:null}}let a=this.premultiplier,{program:o,origin:s,scratch:c,framebuffer:l}=a,u=r(i);u.texture(0,c,!0),i.texImage2D(i.TEXTURE_2D,0,i.RGBA,i.RGBA,i.UNSIGNED_BYTE,n),u.framebuffer(l),a.attached!==e&&(i.framebufferTexture2D(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,e,0),a.attached=e),u.viewport(t.x,t.y,t.width,t.height),u.unclip(),u.blend(!1),u.use(o),i.bindVertexArray(null),i.uniform2f(s,t.x,t.y),i.drawArrays(i.TRIANGLES,0,3),u.framebuffer(null)}};function T(e,t,n){let r=null;for(let i of e.shelves)i.height>=n&&i.height<=n*1.5+4&&i.x+t<=e.width&&(!r||i.height<r.height)&&(r=i);if(r){let e=[r.x,r.y];return r.x+=t,e}if(e.top+n>e.height||t>e.width)return null;let i={y:e.top,height:n,x:t};return e.shelves.push(i),e.top+=n,[0,i.y]}var E=class{gl;frames=[];finishedAt=-1/0;took=0;constructor(e){this.gl=e}add(e){let t=this.gl,n=t.fenceSync(t.SYNC_GPU_COMMANDS_COMPLETE,0);n&&(this.frames.push({sync:n,at:e}),t.flush())}ready(e){let t=this.count(e),n=this.frames[0];return t!==1||!n?t===0:e>=Math.max(n.at,this.finishedAt)+this.took-4}count(e){let t=this.gl,n=this.frames;n.length&&t.isContextLost()&&(n.length=0);for(let r=n[0];r&&!(e-r.at<200&&t.getSyncParameter(r.sync,t.SYNC_STATUS)!==t.SIGNALED);r=n[0])t.deleteSync(r.sync),n.shift(),this.took=e-Math.max(r.at,this.finishedAt),this.finishedAt=e;return n.length}clear(){for(let{sync:e}of this.frames)this.gl.deleteSync(e);this.frames.length=0,this.finishedAt=-1/0,this.took=0}};let D=[0,0,0,0];function O(e){return e[2]<=e[0]||e[3]<=e[1]}function k(e,t){return O(e)?t:O(t)?e:[Math.min(e[0],t[0]),Math.min(e[1],t[1]),Math.max(e[2],t[2]),Math.max(e[3],t[3])]}function A(e,t){let n=[Math.max(e[0],t[0]),Math.max(e[1],t[1]),Math.min(e[2],t[2]),Math.min(e[3],t[3])];return O(n)?D:n}function j(e,t){return!O(e)&&!O(t)&&e[0]<t[2]&&t[0]<e[2]&&e[1]<t[3]&&t[1]<e[3]}function M(e,t){return O(t)?!0:!O(e)&&t[0]>=e[0]&&t[1]>=e[1]&&t[2]<=e[2]&&t[3]<=e[3]}function N(e,t){return O(e)?e:[e[0]-t,e[1]-t,e[2]+t,e[3]+t]}function P(e,t,n,r){return[e,t,e+n,t+r]}function F(e,t,n,r){return O(e)?D:A([Math.floor(e[0]*t),Math.floor(e[1]*t),Math.ceil(e[2]*t),Math.ceil(e[3]*t)],[0,0,n,r])}let I=e=>O(e)?0:(e[2]-e[0])*(e[3]-e[1]);function ee(e,t){if(O(t))return e.slice();let n=t,r=e.slice();for(let e=!0;e;){e=!1;let t=0;for(let i=0;i<r.length;i+=1){let a=r[i],o=k(n,a);I(o)<=1.25*(I(n)+I(a))?(n=o,e=!0):(r[t]=a,t+=1)}r.length=t}return r.push(n),r}function L(e,t){let n=D,r=-1;for(let i of e){if(M(i,t))return i;let e=I(A(i,t));e>r&&(n=i,r=e)}return n}function te(e,t){if(O(t))return!0;for(let n=0;n<e.length;n+=1)if(M(e[n],t))return!0;return!1}function ne(e,t){let n=[];for(let r=0;r<e.length;r+=1){let i=e[r],a=!1;for(let e=0;e<t.length;e+=1)if(M(t[e],i)){a=!0;break}a||n.push(i)}n.length+t.length>32&&(n=[]);for(let e=0;e<t.length;e+=1){let r=t[e];O(r)||(n=R(n,r))}return n}function R(e,t){let n=t,r=e.slice();for(let e=!0;e;){e=!1;let t=0;for(let i=0;i<r.length;i+=1){let a=r[i],o=re(n,a);o?(n=o,e=!0):(r[t]=a,t+=1)}r.length=t}return r.push(n),r}function re(e,t){return e[1]===t[1]&&e[3]===t[3]&&(e[2]===t[0]||t[2]===e[0])?[Math.min(e[0],t[0]),e[1],Math.max(e[2],t[2]),e[3]]:e[0]===t[0]&&e[2]===t[2]&&(e[3]===t[1]||t[3]===e[1])?[e[0],Math.min(e[1],t[1]),e[2],Math.max(e[3],t[3])]:null}var ie=class{items=/* @__PURE__ */ new Map;clips=/* @__PURE__ */ new Map;scrollers=/* @__PURE__ */ new Map;backdrop=[0,0,0,0];clipVersion=0;pageVersion=0;damage=[];damageFloor=0;ownerVersions=/* @__PURE__ */ new Map;anchors=/* @__PURE__ */ new Map;waitingAnchor=/* @__PURE__ */ new Set;spans=null;bitmapOwners=/* @__PURE__ */ new Map;instancesStale=!0;builtGeneration=-1;instanceBacking=/* @__PURE__ */ new Float32Array;instanceData=/* @__PURE__ */ new Float32Array;groups=/* @__PURE__ */ new Map;itemSlots=/* @__PURE__ */ new Map;dirtyStart=1/0;dirtyEnd=0;slots=/* @__PURE__ */ new Map;clipIndex=/* @__PURE__ */ new Map;clipTable=/* @__PURE__ */ new Float32Array;clipsStale=!0;scrollerIndex=/* @__PURE__ */ new Map;scrollerIds=[];scrollerParent=[];scrollerDepth=[];scrollersStale=!0;ownOffsets=/* @__PURE__ */ new Float32Array;resolved=/* @__PURE__ */ new Uint8Array;offsets=/* @__PURE__ */ new Float32Array;baseScroller=/* @__PURE__ */ new Map;innerScrollers=/* @__PURE__ */ new Map;pageGroups=[];pageGroupsAt=-1;movers={scrollers:[],flat:[]};apply(e,t){if(e.reset){for(let e of this.ownerVersions.keys())this.bump(e);for(let e of this.items.values())this.bump(e.owner);this.items.clear(),this.clips.clear(),this.scrollers.clear(),this.anchors.clear(),this.waitingAnchor.clear()}for(let t of e.remove){let e=this.items.get(t);e&&(this.bump(e.owner,e),this.items.delete(t),this.anchors.delete(t),this.waitingAnchor.delete(t))}let n=!this.instancesStale&&!e.reset&&e.remove.length===0&&e.clips.length===0&&e.scrollers.length===0&&e.releaseBitmaps.length===0&&this.builtGeneration===t.generation;for(let t of e.upsert){let e=this.items.get(t.key),r=e?se(e,t):null;if(r)for(let e of r)this.bump(t.owner,t,e);else e&&this.bump(e.owner,e),this.bump(t.owner,t);this.items.set(t.key,t),this.anchors.delete(t.key),t.owner===0?n&&!this.scrollerIndex.has(t.scroller)&&(n=!1):(this.waitingAnchor.add(t.key),n=!1)}if(e.clips.length||e.scrollers.length||e.reset){let t=/* @__PURE__ */ new Set;for(let n of e.clips){let e=this.clips.get(n.id);e&&ge(e,n)||t.add(n.id),this.clips.set(n.id,n)}for(let t of e.scrollers)this.scrollers.set(t.id,t);this.clipsStale=!0,this.scrollersStale=!0,this.clipVersion+=1,e.reset||e.scrollers.length?this.bumpAll():t.size&&this.bumpClipped(t)}let[r,i,a,o]=e.backdrop,[s,c,l,u]=this.backdrop;(r!==s||i!==c||a!==l||o!==u)&&(this.backdrop=e.backdrop,this.bump(0,null));for(let n of e.releaseBitmaps)t.release(n);for(let n of e.bitmaps){t.put(n.id,n.image,n.snapshot);let e=this.bitmapOwners.get(n.id);if(e){for(let t of e)t!==0&&this.bump(t);if(e.has(0))for(let e of this.items.values())e.owner===0&&e.kind===\`bitmap\`&&e.bitmap===n.id&&this.bump(0,e)}}if(n&&e.upsert.length>0&&this.builtGeneration===t.generation){let n=!0;for(let r of e.upsert)if(!this.patchItemInPlace(r,t)){n=!1;break}n||(this.instancesStale=!0,this.scrollersStale=!0)}else(e.upsert.length||e.remove.length||e.reset||e.clips.length||e.scrollers.length)&&(this.instancesStale=!0,(e.upsert.length||e.reset)&&(this.scrollersStale=!0))}reset(){this.items.clear(),this.clips.clear(),this.scrollers.clear(),this.backdrop=[0,0,0,0],this.clipVersion+=1,this.pageVersion=0,this.damage=[],this.damageFloor=0,this.ownerVersions.clear(),this.anchors.clear(),this.waitingAnchor.clear(),this.bitmapOwners=/* @__PURE__ */ new Map,this.instancesStale=!0,this.builtGeneration=-1,this.instanceData=this.instanceBacking.subarray(0,0),this.groups=/* @__PURE__ */ new Map,this.itemSlots=/* @__PURE__ */ new Map,this.dirtyStart=1/0,this.dirtyEnd=0,this.slots=/* @__PURE__ */ new Map,this.clipIndex=/* @__PURE__ */ new Map,this.clipTable=/* @__PURE__ */ new Float32Array,this.clipsStale=!0,this.scrollerIndex=/* @__PURE__ */ new Map,this.scrollerIds=[],this.scrollerParent=[],this.scrollerDepth=[],this.scrollersStale=!0,this.baseScroller=/* @__PURE__ */ new Map,this.innerScrollers=/* @__PURE__ */ new Map,this.pageGroups=[],this.pageGroupsAt=-1}patchItemInPlace(e,t){let n=this.itemSlots.get(e.key);if(!n||n.owner!==e.owner||n.order!==e.order||n.kind!==e.kind)return!1;let r=this.instanceData;if(e.kind===\`bitmap\`){let i=t.get(e.bitmap);if(!i||i.page!==n.page||n.count!==1)return!1;let a=this.bitmapOwners.get(e.bitmap);a||this.bitmapOwners.set(e.bitmap,a=/* @__PURE__ */ new Set),a.add(e.owner),this.writeBitmap(r,n.start,e,i)}else{let t=0;for(let n=e.shadows.length-1;n>=0;--n){let r=e.shadows[n];r&&r.color[3]>0&&(t+=1)}let i=e.border,a=(i[0]>0||i[1]>0||i[2]>0||i[3]>0)&&e.borderColor[3]>0,o=e.fill[3]>0||a;if(o&&(t+=1),t!==n.count)return!1;let s=n.start;for(let t=e.shadows.length-1;t>=0;--t){let n=e.shadows[t];!n||n.color[3]<=0||(this.writeShadow(r,s,e,t),s+=1)}o&&this.writeBox(r,s,e)}return n.start<this.dirtyStart&&(this.dirtyStart=n.start),n.start+n.count>this.dirtyEnd&&(this.dirtyEnd=n.start+n.count),!0}invalidate(){this.instancesStale=!0}ownerVersion(e){return e===0?this.pageVersion:this.ownerVersions.get(e)??0}assignAnchors(e,t){if(!this.waitingAnchor.size)return;let n=/* @__PURE__ */ new Map;for(let t of e)n.set(t.id,t);for(let e of this.waitingAnchor){let r=this.items.get(e);if(!r){this.waitingAnchor.delete(e);continue}let i=n.get(r.owner);if(!i)continue;let a=this.ownerBaseScroller(r.owner),o=t[a*4]??0,s=t[a*4+1]??0;this.anchors.set(e,[i.screen.x-o,i.screen.y-s,...pe(i)]),this.waitingAnchor.delete(e),this.instancesStale=!0,this.bump(r.owner)}}instances(e){if(!this.instancesStale&&this.builtGeneration===e.generation){let e=this.dirtyEnd>this.dirtyStart?this.dirtyStart:0,t=this.dirtyEnd>this.dirtyStart?this.dirtyEnd:0;return this.dirtyStart=1/0,this.dirtyEnd=0,{data:this.instanceData,groups:this.groups,rebuilt:!1,dirtyStart:e,dirtyEnd:t}}return this.ensureTables(),this.build(e),this.instancesStale=!1,this.builtGeneration=e.generation,this.dirtyStart=1/0,this.dirtyEnd=0,{data:this.instanceData,groups:this.groups,rebuilt:!0,dirtyStart:0,dirtyEnd:0}}clipData(){return this.ensureTables(),{data:this.clipTable,count:this.clipIndex.size}}within(e,t,n=-1){this.ensureTables();let r=e.slice(),i=this.scrollerIndex.get(t);if(i===void 0)return r;let a=this.scrollerIndex.get(n)??-1,o=this.scrollerParent.length;for(let e=0;e<o;e+=1)for(let t=e,n=0;t>=0&&n<64&&t!==a;n+=1){if(t===i){r[e*4+2]=1;break}let n=this.scrollerParent[t]??-1;if(n===t)break;t=n}return r}scrollOffsets(e){this.ensureTables();let t=this.scrollerParent.length;this.offsets.length===t*4?(this.ownOffsets.fill(0),this.resolved.fill(0)):(this.ownOffsets=new Float32Array(t*2),this.resolved=new Uint8Array(t),this.offsets=new Float32Array(t*4));let n=this.ownOffsets,r=this.offsets;for(let t=0;t+2<e.length;t+=3){let r=this.scrollerIndex.get(e[t]??-1);r!==void 0&&(n[r*2]=-(e[t+1]??0),n[r*2+1]=-(e[t+2]??0))}for(let e=0;e<t;e+=1)this.resolveScroller(e,0);return r}resolveScroller(e,t){let n=this.resolved;if(n[e])return;let r=this.scrollerParent[e]??-1,i=0,a=0,o=this.offsets;r>=0&&r!==e&&t<64&&(this.resolveScroller(r,t+1),i=o[r*4]??0,a=o[r*4+1]??0);let s=this.ownOffsets;o[e*4]=(s[e*2]??0)+i,o[e*4+1]=(s[e*2+1]??0)+a,n[e]=1}ownerSpan(e){if(this.ownerScrollers(e).length)return null;if(!this.spans){let e=this.spans=/* @__PURE__ */ new Map;for(let t of this.items.values()){if(t.owner===0)continue;let n=e.get(t.owner);if(n===null)continue;let r=this.anchors.get(t.key);if(!r){e.set(t.owner,null);continue}let[i,a,o,s]=r,[c,l,u,d]=oe(t);e.set(t.owner,k(n??D,[(c-i)/o,(l-a)/s,(u-i)/o,(d-a)/s]))}}let t=this.spans.get(e);return t===void 0?D:t}ownerBaseScroller(e){return this.ensureTables(),this.baseScroller.get(e)??0}ownerScrollers(e){return this.ensureTables(),this.innerScrollers.get(e)??z}scrollerId(e){return this.scrollerIds[e]??0}nearBuf=[0,0,0,0];allBuf=[0,0,0,0];compareScroller=(e,t)=>(this.scrollerIds[e]??0)-(this.scrollerIds[t]??0);pageMovers(e,t,n){let{scrollers:r,flat:i}=this.movers;if(r.length=0,i.length=0,O(e))return this.movers;this.ensureTables(),this.pageGroupsAt!==this.pageVersion&&this.buildPageGroups();let a=this.nearBuf;a[0]=e[0]-32,a[1]=e[1]-32,a[2]=e[2]+32,a[3]=e[3]+32;let o=this.allBuf,s=Math.max(e[0]-2,t[0]),c=Math.max(e[1]-2,t[1]),l=Math.min(e[2]+2,t[2]),u=Math.min(e[3]+2,t[3]);l>s&&u>c?(o[0]=s,o[1]=c,o[2]=l,o[3]=u):(o[0]=0,o[1]=0,o[2]=0,o[3]=0);let d=this.pageGroups;for(let e=0;e<d.length;e+=1){let t=d[e];if(!de(t.bounds,n,t.scroller,a))continue;let s=t.clips,c=!0;for(let e=0;e<s.length;e+=1){let t=s[e];if(!de(t.rect,n,t.scroller,a)){c=!1;break}}if(!c)continue;let l=!0;for(let e=0;e<s.length;e+=1){let t=s[e];if(!fe(t.even,n,t.scroller,o)){l=!1;break}}let u=i.length,f=!1,p=t.items;for(let e=0;e<p.length;e+=1){let r=p[e];if(de(r.box,n,t.scroller,a)){if(!l||!fe(r.even,n,t.scroller,o)){f=!0;break}i.push(r.key)}}if(!f)continue;i.length=u;let m=t.scrollers;for(let e=0;e<m.length;e+=1){let t=m[e];r.includes(t)||r.push(t)}}return r.length>1&&r.sort(this.compareScroller),i.length>1&&i.sort(ae),this.movers}ownerSlots(){return this.slots}bump(e,t=null,n=null){if(e!==0){this.spans=null,this.ownerVersions.set(e,(this.ownerVersions.get(e)??0)+1);return}this.pageVersion+=1;let r=t?.scroller??0,i=0,a=0,o=0,s=0;if(t&&([i,a,o,s]=n??oe(t)),this.damage.push({version:this.pageVersion,scroller:r,scrollerIdx:this.scrollerIndex.get(r)??0,global:!t,x0:i,y0:a,x1:o,y1:s}),this.damage.length>256){let e=this.damage.splice(0,128);this.damageFloor=e[e.length-1]?.version??this.damageFloor}}pageStamp(e,t){if(!this.damage.length)return this.damageFloor;let n=!O(e),r=e[0]-32,i=e[1]-32,a=e[2]+32,o=e[3]+32;for(let e=this.damage.length-1;e>=0;--e){let s=this.damage[e];if(!s||s.version<=this.damageFloor)break;if(s.global)return s.version;if(!n)continue;let c=s.scrollerIdx,l=t[c*4]??0,u=t[c*4+1]??0,d=s.x0+l,f=s.y0+u,p=s.x1+l,m=s.y1+u;if(p>d&&m>f&&d<a&&r<p&&f<o&&i<m)return s.version}return this.damageFloor}bumpClipped(e){let t=/* @__PURE__ */ new Map,n=r=>{if(r===0)return!1;let i=t.get(r);if(i!==void 0)return i;t.set(r,!1);let a=this.clips.get(r),o=e.has(r)||a!==void 0&&n(a.parent);return t.set(r,o),o};for(let e of this.items.values())n(e.clip)&&this.bump(e.owner,e)}bumpAll(){this.bump(0,null);for(let e of this.ownerVersions.keys())this.bump(e);for(let e of this.items.values())e.owner!==0&&!this.ownerVersions.has(e.owner)&&this.bump(e.owner)}ensureTables(){this.scrollersStale&&this.buildScrollers(),this.clipsStale&&this.buildClips()}buildScrollers(){this.scrollersStale=!1,this.clipsStale=!0,this.pageGroupsAt=-1;let e=/* @__PURE__ */ new Map([[0,0]]),t=[-1],n=(n,r)=>{e.has(n)||(e.set(n,t.length),t.push(r))};for(let e of this.scrollers.values())e.id!==0&&n(e.id,e.parent);for(let e of this.items.values())n(e.scroller,0);for(let e of this.clips.values())n(e.scroller,0);this.scrollerIndex=e,this.scrollerIds=[...e.keys()];for(let t of this.damage)t.scrollerIdx=e.get(t.scroller)??0;this.scrollerParent=t.map((t,n)=>n===0?-1:e.get(t)??0),this.scrollerDepth=this.scrollerParent.map((e,t)=>{let n=0;for(let e=t;e>0&&n<64;n+=1)e=this.scrollerParent[e]??0;return n});let r=/* @__PURE__ */ new Map;for(let t of this.items.values()){if(t.owner===0)continue;let n=e.get(t.scroller)??0,i=r.get(t.owner);(i===void 0||(this.scrollerDepth[n]??0)<(this.scrollerDepth[i]??0))&&r.set(t.owner,n)}this.baseScroller=r;let i=/* @__PURE__ */ new Map;for(let t of this.items.values()){if(t.owner===0)continue;let n=i.get(t.owner);n||i.set(t.owner,n=/* @__PURE__ */ new Set),n.add(e.get(t.scroller)??0);for(let r of this.clipsAround(t.clip))n.add(e.get(r.scroller)??0)}let a=/* @__PURE__ */ new Map;for(let[e,t]of i)t.delete(r.get(e)??0),t.size&&a.set(e,[...t]);this.innerScrollers=a}clipsAround(e){let t=[];for(let n=e;n!==0&&t.length<64;){let e=this.clips.get(n);if(!e||(t.push(e),e.parent===n))break;n=e.parent}return t}buildPageGroups(){this.pageGroupsAt=this.pageVersion;let e=this.scrollerIndex,t=/* @__PURE__ */ new Map,n=[];for(let r of this.items.values()){if(r.owner!==0)continue;let i=t.get(r.scroller);i||t.set(r.scroller,i=/* @__PURE__ */ new Map);let a=i.get(r.clip),o=oe(r);if(a)a.bounds=k(a.bounds,o);else{let t=e.get(r.scroller)??0,s=this.clipsAround(r.clip).map(({rect:t,radii:n,scroller:r})=>({scroller:e.get(r)??0,rect:P(t.x,t.y,t.width,t.height),even:ue(t,Math.max(...n))}));a={scroller:t,clips:s,scrollers:[.../* @__PURE__ */ new Set([t,...s.map(e=>e.scroller)])],bounds:o,items:[]},i.set(r.clip,a),n.push(a)}a.items.push({key:r.key,box:o,even:le(r)})}this.pageGroups=n}buildClips(){this.clipsStale=!1;let e=/* @__PURE__ */ new Map;for(let t of this.clips.values())t.id!==0&&e.set(t.id,e.size);let t=new Float32Array(Math.max(1,e.size)*12);for(let n of this.clips.values()){let r=e.get(n.id);if(r===void 0)continue;let i=r*12;t[i]=n.rect.x,t[i+1]=n.rect.y,t[i+2]=n.rect.width,t[i+3]=n.rect.height,me(t,i+4,n.radii),t[i+8]=this.scrollerIndex.get(n.scroller)??0,t[i+9]=n.parent===n.id?-1:e.get(n.parent)??-1}this.clipIndex=e,this.clipTable=t}build(e){let t=/* @__PURE__ */ new Map;for(let e of this.items.values()){let n=t.get(e.owner);n||t.set(e.owner,n=[]),n.push(e)}let n=0;for(let e of t.values()){e.sort((e,t)=>e.order-t.order);for(let t of e)n+=t.kind===\`box\`?1+t.shadows.length:1}let r=n*32;this.instanceBacking.length<r&&(this.instanceBacking=new Float32Array(Math.max(r,this.instanceBacking.length*2)));let i=this.instanceBacking;i.fill(0,0,r),this.slots=/* @__PURE__ */ new Map([[0,0]]);for(let e of t.keys())this.slots.has(e)||this.slots.set(e,this.slots.size);let a=/* @__PURE__ */ new Map,o=/* @__PURE__ */ new Map,s=/* @__PURE__ */ new Map,c=0;for(let[n,r]of t){let t=[],l=c,u=-1,d=c;for(let a of r){if(a.kind===\`bitmap\`){let r=o.get(a.bitmap);r||o.set(a.bitmap,r=/* @__PURE__ */ new Set),r.add(n);let d=e.get(a.bitmap);if(!d)continue;let f=d.page-d.page%4;u!==-1&&u!==f&&(t.push({start:l,count:c-l,page:u}),l=c),u=f,s.set(a.key,{start:c,count:1,owner:n,order:a.order,kind:\`bitmap\`,page:d.page}),this.writeBitmap(i,c,a,d),c+=1;continue}let r=c;for(let e=a.shadows.length-1;e>=0;--e){let t=a.shadows[e];!t||t.color[3]<=0||(this.writeShadow(i,c,a,e),c+=1)}let d=a.border,f=(d[0]>0||d[1]>0||d[2]>0||d[3]>0)&&a.borderColor[3]>0;(a.fill[3]>0||f)&&(this.writeBox(i,c,a),c+=1),s.set(a.key,{start:r,count:c-r,owner:n,order:a.order,kind:\`box\`,page:-1})}c>l&&t.push({start:l,count:c-l,page:u}),a.set(n,{owner:n,runs:t,count:c-d})}this.instanceData=i.subarray(0,c*32),this.groups=a,this.bitmapOwners=o,this.itemSlots=s}writeCommon(e,t,n,r){let i=t*32;e[i]=n.rect.x,e[i+1]=n.rect.y,e[i+2]=n.rect.width,e[i+3]=n.rect.height,me(e,i+4,n.radii),e[i+20]=r,e[i+21]=n.clip===0?-1:this.clipIndex.get(n.clip)??-1,e[i+22]=this.scrollerIndex.get(n.scroller)??0,e[i+23]=n.opacity;let a=this.anchors.get(n.key);return n.owner!==0&&a?me(e,i+24,a):(e[i+24]=0,e[i+25]=0,e[i+26]=1,e[i+27]=1),e[i+28]=n.owner!==0&&a?this.slots.get(n.owner)??0:0,i}writeBox(e,t,n){let r=this.writeCommon(e,t,n,0);he(e,r+8,n.fill),me(e,r+12,n.border),he(e,r+16,n.borderColor)}writeShadow(e,t,n,r){let i=n.shadows[r];if(!i)return;let a=this.writeCommon(e,t,n,2);e[a+8]=0,e[a+9]=0,e[a+10]=0,e[a+11]=0,e[a+12]=i.blur/2,e[a+13]=i.spread,e[a+14]=i.x,e[a+15]=i.y,he(e,a+16,i.color)}writeBitmap(e,t,n,{x:r,y:i,pageWidth:a,pageHeight:o,page:s}){let c=this.writeCommon(e,t,n,1),l=n.source;e[c+8]=(r+l.x)/a,e[c+9]=(i+l.y)/o,e[c+10]=(r+l.x+l.width)/a,e[c+11]=(i+l.y+l.height)/o,e[c+12]=1/a,e[c+13]=1/o,e[c+14]=s%4,e[c+15]=0,e[c+16]=0,e[c+17]=0,e[c+18]=0,e[c+19]=0}};let z=[];function ae(e,t){return e-t}function oe(e){let{x:t,y:n,width:r,height:i}=e.rect,a=0;if(e.kind===\`box\`)for(let t of e.shadows)a=Math.max(a,Math.max(Math.abs(t.x),Math.abs(t.y))+t.blur+Math.max(0,t.spread));return[t-a,n-a,t+r+a,n+i+a]}function se(e,t){if(e.kind!==\`box\`||t.kind!==\`box\`||t.owner!==0)return null;let n=e.rect,r=t.rect;if(n.x!==r.x||n.y!==r.y||e.owner!==t.owner||e.order!==t.order||e.scroller!==t.scroller||e.clip!==t.clip||e.opacity!==t.opacity||e.fill.some((e,n)=>e!==t.fill[n])||!ce(e)||!ce(t))return null;let i=Math.max(n.width,r.width),a=Math.max(n.height,r.height),o=[];return n.width!==r.width&&o.push([r.x+Math.min(n.width,r.width),r.y,r.x+i,r.y+a]),n.height!==r.height&&o.push([r.x,r.y+Math.min(n.height,r.height),r.x+i,r.y+a]),o}function ce(e){return e.shadows.length===0&&e.radii.every(e=>e===0)&&e.border.every(e=>e===0)}function le(e){return e.kind===\`box\`?ue(e.rect,Math.max(...e.radii)+Math.max(...e.border)):D}function ue(e,t){return[e.x+t,e.y+t,e.x+e.width-t,e.y+e.height-t]}function de(e,t,n,r){let i=t[n*4]??0,a=t[n*4+1]??0;return e[0]+i<r[2]&&r[0]<e[2]+i&&e[1]+a<r[3]&&r[1]<e[3]+a}function fe(e,t,n,r){let i=t[n*4]??0,a=t[n*4+1]??0;return e[0]+i<=r[0]&&e[1]+a<=r[1]&&e[2]+i>=r[2]&&e[3]+a>=r[3]}function pe(e){let t=e.size.width>0?e.screen.width/e.size.width:1,n=e.size.height>0?e.screen.height/e.size.height:1;return[t||1,n||1]}function me(e,t,n){e[t]=n[0]??0,e[t+1]=n[1]??0,e[t+2]=n[2]??0,e[t+3]=n[3]??0}function he(e,t,n){let r=n[3];e[t]=n[0]*r,e[t+1]=n[1]*r,e[t+2]=n[2]*r,e[t+3]=r}function ge(e,t){return e.parent===t.parent&&e.scroller===t.scroller&&e.rect.x===t.rect.x&&e.rect.y===t.rect.y&&e.rect.width===t.rect.width&&e.rect.height===t.rect.height&&e.radii.every((e,n)=>e===t.radii[n])}var _e=\`#version 300 es\\r
// Frost, steps 2 and 3: one axis of a separable Gaussian over the cells, pairing adjacent taps\\r
// via hardware linear filtering with pre-normalized weights so each fetch evaluates two taps.\\r
precision highp float;\\r
precision highp int;\\r
\\r
uniform sampler2D uSource;\\r
uniform vec2 uInvSize;\\r
uniform vec2 uStep;\\r
uniform float uCenterWeight;\\r
uniform int uPairs;\\r
// (offset in texels, normalized combined weight) for up to 8 tap pairs (16 discrete taps)\\r
uniform vec2 uKernel[8];\\r
\\r
out vec4 outColor;\\r
\\r
void main() {\\r
  vec2 uv = gl_FragCoord.xy * uInvSize;\\r
  vec3 sum = textureLod(uSource, uv, 0.0).rgb * uCenterWeight;\\r
  for (int i = 0; i < 8; i += 1) {\\r
    if (i >= uPairs) break;\\r
    vec2 delta = uStep * uKernel[i].x;\\r
    sum += (textureLod(uSource, uv + delta, 0.0).rgb + textureLod(uSource, uv - delta, 0.0).rgb) * uKernel[i].y;\\r
  }\\r
  outColor = vec4(sum, 1.0);\\r
}\\r
\`,ve=\`#version 300 es\\r
// Frost, step 1: average the backdrop over one cell (a few CSS px) per texel. Colors are\\r
// averaged as color^gamma: above 1 the average leans to the lighter detail (light glass), below\\r
// 1 to the darker (dark glass), which keeps the frost from looking muddy.\\r
precision highp float;\\r
precision highp int;\\r
\\r
uniform sampler2D uSource;\\r
uniform vec2 uSourceSize;\\r
// source texels per cell\\r
uniform float uCell;\\r
// samples per axis\\r
uniform int uTaps;\\r
uniform float uGamma;\\r
\\r
out vec4 outColor;\\r
\\r
vec3 sampleAt(vec2 uv, vec3 gamma) {\\r
  vec3 texel = textureLod(uSource, uv, 0.0).rgb;\\r
  return pow(max(texel, vec3(0.0)), gamma);\\r
}\\r
\\r
void main() {\\r
  vec2 invSource = 1.0 / uSourceSize;\\r
  float fTaps = float(uTaps);\\r
  vec2 stepUv = (uCell / fTaps) * invSource;\\r
  vec2 startUv = (gl_FragCoord.xy - 0.5) * uCell * invSource + 0.5 * stepUv;\\r
  vec3 gamma = vec3(uGamma);\\r
  vec3 sum = vec3(0.0);\\r
  // Static bounds let the compiler unroll the grid without local coordinate arrays.\\r
  // Keep the samples in row-major order and the macro on one line for minification.\\r
#define GRID(N) for (int y = 0; y < N; y += 1) for (int x = 0; x < N; x += 1) sum += sampleAt(startUv + vec2(float(x), float(y)) * stepUv, gamma)\\r
  if (uTaps == 1) { sum = sampleAt(startUv, gamma); }\\r
  else if (uTaps == 2) { GRID(2); }\\r
  else if (uTaps == 3) { GRID(3); }\\r
  else if (uTaps == 4) { GRID(4); }\\r
  else if (uTaps == 5) { GRID(5); }\\r
  else if (uTaps == 6) { GRID(6); }\\r
  else if (uTaps == 7) { GRID(7); }\\r
  else { GRID(8); }\\r
#undef GRID\\r
  // Glass reads only the frost's color, so its alpha stays opaque.\\r
  outColor = vec4(sum * (1.0 / (fTaps * fTaps)), 1.0);\\r
}\\r
\`,ye=\`#version 300 es\\r
// One triangle covering the viewport; passes restrict themselves with the scissor.\\r
void main() {\\r
  vec2 corner = vec2(float((gl_VertexID & 1) * 4 - 1), float((gl_VertexID >> 1) * 4 - 1));\\r
  gl_Position = vec4(corner, 0.0, 1.0);\\r
}\\r
\`;function be(e){let t=Math.min(4,Math.max(1,e/2.5));return Math.max(t,2.5*e/16)}function xe(e){return Math.min(16,Math.ceil(2.5*e/be(e)))}function Se(e){if(e<=0)return 0;let t=be(e);return(xe(e)+2)*t+2}let Ce=[\`uSource\`,\`uSourceSize\`,\`uCell\`,\`uTaps\`,\`uGamma\`],we=[\`uSource\`,\`uInvSize\`,\`uStep\`,\`uCenterWeight\`,\`uPairs\`,\`uKernel\`];var Te=class e{gl;down=null;blur=null;uDown=null;uBlur=null;pending;entries=/* @__PURE__ */ new Map;scratch=/* @__PURE__ */ new Map;frame=0;blurSigma=NaN;blurTaps=-1;static begin(e){return{down:s(e,\`frost downsample\`,ye,ve),blur:s(e,\`frost blur\`,ye,_e)}}constructor(e,t){this.gl=e,this.pending=t??null}ensurePrograms(){if(this.down&&this.blur&&this.uDown&&this.uBlur)return{down:this.down,blur:this.blur,uDown:this.uDown,uBlur:this.uBlur};let t=this.gl,n=this.pending??e.begin(t);this.pending=null;let i=c(t,n.down),a=c(t,n.blur),o=p(t,i,Ce),s=p(t,a,we);return r(t).use(i),t.uniform1i(o.uSource,0),r(t).use(a),t.uniform1i(s.uSource,0),this.down=i,this.blur=a,this.uDown=o,this.uBlur=s,{down:i,blur:a,uDown:o,uBlur:s}}beginFrame(){this.frame+=1}ensure(e,t,n,r,i,a){let o=this.gl,s=be(n),c=Math.max(1,Math.ceil(a.width/s)),l=Math.max(1,Math.ceil(a.height/s)),u=\`\${e}|\${n}|\${r}\`,d=this.entries.get(u);d&&(d.width!==c||d.height!==l)&&(this.free(u,d),d=void 0);let f=d!==void 0&&d.signature!==t.signature;if(!d){let e=m(o,c,l),t=n/s,i=xe(n);d={cell:s,sigma:t,taps:i,linear:De(t,i),gamma:r,width:c,height:l,blurred:e,frost:{texture:e.texture,uvScale:[1/(s*c),1/(s*l)],gamma:r},signature:\`\`,valid:[],usedAt:this.frame},this.entries.set(u,d)}d.usedAt=this.frame,f&&(d.valid=[]),d.signature=t.signature;let p=d.valid.length===0,h=[];for(let e of i){if(O(e))continue;let n=ke(e,s,d);if(O(n))continue;let r=A(N(n,1),[0,0,c,l]);if(!Ae(d.valid,r).length)continue;let i=A(f?r:ke(N(e,64),s,d),Oe(d,t,e,a));if(O(i))continue;let o=Ae(d.valid,i);d.valid.length+o.length>12&&(d.valid=[],p=!0,o=[i]);for(let e of o)h.push(e),d.valid=R(d.valid,e)}return h.length&&this.compute(d,t,h,a,p),d.frost}sweep(){for(let[e,t]of this.entries)this.frame-t.usedAt>120&&this.free(e,t)}reset(){for(let[e,t]of this.entries)this.free(e,t);this.frame=0,this.blurSigma=NaN,this.blurTaps=-1}dispose(){for(let[e,t]of this.entries)this.free(e,t);this.down&&this.gl.deleteProgram(this.down),this.blur&&this.gl.deleteProgram(this.blur),this.pending&&=(d(this.gl,this.pending.down),d(this.gl,this.pending.blur),null),this.down=null,this.blur=null,this.uDown=null,this.uBlur=null}compute(e,t,n,i,a){let o=this.gl,{down:s,blur:c,uDown:l,uBlur:u}=this.ensurePrograms(),d=this.scratchFor(e.width,e.height),f=e.cell,p=[0,0,e.width,e.height],m=Me(n,e.taps,e.taps,p),h=Me(n,0,e.taps,p),g=r(o);g.blend(!1),g.viewport(0,0,e.width,e.height),g.use(s),g.framebuffer(d.down.framebuffer),_(o),g.texture(0,t.target.texture),g.uniform2f(l.uSourceSize,t.target.width,t.target.height);let v=f*t.target.width/i.width;g.uniform1f(l.uCell,v),g.uniform1i(l.uTaps,Math.min(8,Math.max(1,Math.ceil(v/2)))),g.uniform1f(l.uGamma,e.gamma),Ne(o,m);let y=1/e.width,b=1/e.height,{center:x,pairs:S,kernel:C}=e.linear;g.use(c),g.uniform2f(u.uInvSize,y,b),g.uniform1f(u.uCenterWeight,x),g.uniform1i(u.uPairs,S),(this.blurSigma!==e.sigma||this.blurTaps!==e.taps)&&(o.uniform2fv(u.uKernel,C,0,S*2),this.blurSigma=e.sigma,this.blurTaps=e.taps),g.framebuffer(d.across.framebuffer),_(o),g.texture(0,d.down.texture),g.uniform2f(u.uStep,y,0),Ne(o,h),g.framebuffer(e.blurred.framebuffer),a&&_(o),g.texture(0,d.across.texture),g.uniform2f(u.uStep,0,b),Ne(o,n)}scratchFor(e,t){let n=\`\${e}x\${t}\`,r=this.scratch.get(n);return r||(r={down:m(this.gl,e,t),across:m(this.gl,e,t)},this.scratch.set(n,r)),r}free(e,t){h(this.gl,t.blurred),this.entries.delete(e);for(let e of this.entries.values())if(e.width===t.width&&e.height===t.height)return;let n=\`\${t.width}x\${t.height}\`,r=this.scratch.get(n);r&&(h(this.gl,r.down),h(this.gl,r.across),this.scratch.delete(n))}};function Ee(e){let t=/* @__PURE__ */ new Float32Array(16),n=Math.fround(Math.max(e,.01)),r=Math.fround(n*n);for(let e=1;e<=16;e+=1){let n=Math.fround(Math.fround(-.5*e*e)/r);t[e-1]=Math.exp(n)}return t}function De(e,t){let n=Ee(e),r=Math.min(16,Math.max(0,t)),i=1;for(let e=1;e<=r;e+=1)i+=2*(n[e-1]??0);let a=1/i,o=/* @__PURE__ */ new Float32Array(16),s=0;for(let e=1;e<=r;e+=2){let t=(n[e-1]??0)*a;if(e+1<=r){let r=(n[e]??0)*a,i=t+r;o[s*2]=i>0?(e*t+(e+1)*r)/i:e,o[s*2+1]=i}else o[s*2]=e,o[s*2+1]=t;s+=1}return{center:a,pairs:s,kernel:o}}function Oe(e,t,n,r){let i=e.cell,a=e.taps,o=ke(n,i,e),s=A([(o[0]-a)*i,(o[1]-a)*i,(o[2]+a)*i,(o[3]+a)*i],[0,0,r.width,r.height]),c=L(t.valid,s);return O(c)?[0,0,0,0]:[c[0]>0?Math.ceil(c[0]/i)+a:0,c[1]>0?Math.ceil(c[1]/i)+a:0,c[2]<r.width?Math.floor(c[2]/i)-a:e.width,c[3]<r.height?Math.floor(c[3]/i)-a:e.height]}function ke(e,t,n){return A([Math.floor(e[0]/t),Math.floor(e[1]/t),Math.ceil(e[2]/t),Math.ceil(e[3]/t)],[0,0,n.width,n.height])}function Ae(e,t){let n=[t];for(let t of e){if(!n.length)break;let e=[];for(let r of n)je(r,t,e);n=e}return n}function je(e,t,n){if(!j(e,t)){n.push(e);return}let[r,i,a,o]=e,s=Math.max(i,t[1]),c=Math.min(o,t[3]);t[1]>i&&n.push([r,i,a,t[1]]),t[3]<o&&n.push([r,t[3],a,o]),t[0]>r&&n.push([r,s,t[0],c]),t[2]<a&&n.push([t[2],s,a,c])}function Me(e,t,n,r){let i=[];for(let[a,o,s,c]of e){let e=A([a-t,o-n,s+t,c+n],r);if(!i.length||i.length>=12)i.push(e);else for(let t of Ae(i,e))i=R(i,t)}return i}function Ne(e,t){for(let[n,i,a,o]of t)r(e).scissor(n,i,a-n,o-i),e.drawArrays(e.TRIANGLES,0,3)}var Pe=\`// Continuous corners: a squircle at smoothing 0.8125. A corner of radius r keeps a circular arc around its middle\\r
// and eases into each edge over a transition that reaches (1 + s) r from the corner along that\\r
// edge. A side that is too short for its full reach gives up smoothing on that side only, so a\\r
// capsule's ends stay a half circle while its long sides still ease in (its shoulders).\\r
//\\r
// The curve is drawn in polar form around the arc's centre C (r in from both edges): rho = r on\\r
// the arc, and over a transition a cubic Hermite from the arc to the edge's tangent line, plus\\r
// two terms fitted to the Bezier transition (within 0.03% of r for any smoothing up to 0.8125).\\r
const float SQUIRCLE = 0.8125;\\r
const float HALF_PI = 1.5707963;\\r
// The transition's terms below at s = SQUIRCLE, the smoothing of nearly every corner.\\r
const float SQUIRCLE_PA = 0.932660263;\\r
const float SQUIRCLE_INV_SPAN = 0.757316094;\\r
const float SQUIRCLE_ROOT = 1.28847051;\\r
const float SQUIRCLE_M1 = 1.38235843;\\r
const float SQUIRCLE_K1 = -0.0616609565;\\r
const float SQUIRCLE_K2 = 0.5811269;\\r
// Strictly greater than tan(HALF_PI - SQUIRCLE_PA) = 0.74203121: inside this wedge both\\r
// coordinates lie on the circular arc for every smoothing <= SQUIRCLE (psi < pa).\\r
const float SQUIRCLE_ARC_SLOPE = 0.7421;\\r
\\r
// A transition of smoothing s, at polar angle psi from the edge's own axis: rho / r and its\\r
// derivative with psi. psi runs from the arc's end (pi/2 - pi/4 s) to the edge (pi/2 + atan s).\\r
vec2 transition(float s, float psi) {\\r
  bool squircle = abs(s - SQUIRCLE) < 1e-6;\\r
  float pa = squircle ? SQUIRCLE_PA : HALF_PI - 0.7853982 * s;\\r
  vec2 result = vec2(1.0, 0.0);\\r
  if (s >= 1e-3 && psi > pa) {\\r
    float invSpan, root, m1, k1, k2;\\r
    if (squircle) {\\r
      invSpan = SQUIRCLE_INV_SPAN;\\r
      root = SQUIRCLE_ROOT;\\r
      m1 = SQUIRCLE_M1;\\r
      k1 = SQUIRCLE_K1;\\r
      k2 = SQUIRCLE_K2;\\r
    } else {\\r
      float span = HALF_PI + atan(s) - pa;\\r
      invSpan = 1.0 / span;\\r
      root = sqrt(1.0 + s * s);\\r
      m1 = s * root * span;\\r
      float s2 = s * s;\\r
      k1 = s2 * (-0.76417 + s * (0.00658 + s * (1.63745 - 0.77474 * s)));\\r
      k2 = s2 * (0.29963 + s * (-0.15395 + s * (0.60184 + 0.57503 * s)));\\r
    }\\r
    float u = clamp((psi - pa) * invSpan, 0.0, 1.0);\\r
    float u2 = u * u;\\r
    float v = 1.0 - u;\\r
    float rootMinus1 = root - 1.0;\\r
    float hermite = 1.0 + u2 * ((3.0 - 2.0 * u) * rootMinus1 + (u - 1.0) * m1);\\r
    float dHermite = u * (6.0 * v * rootMinus1 + (3.0 * u - 2.0) * m1);\\r
    float bump = u2 * v * v;\\r
    float dBump = 2.0 * u * v * v - 2.0 * u2 * v;\\r
    float value = hermite + k1 * bump + k2 * bump * u;\\r
    float slope = dHermite + k1 * dBump + k2 * (dBump * u + bump);\\r
    result = vec2(value, slope * invSpan);\\r
  }\\r
  return result;\\r
}\\r
\\r
// Where a point lies against a shape: in the frame of the corner that owns it (q: the point\\r
// measured from that corner's arc centre, r in from both edges), with the corner's smoothing\\r
// along each of its edges.\\r
struct Corner {\\r
  vec2 q;\\r
  vec2 side;\\r
  float r;\\r
  float sTop;\\r
  float sSide;\\r
  float edge;\\r
  float span2;\\r
  // Field.r: the radius of the corner on the point's side of the centre\\r
  float quadrant;\\r
};\\r
\\r
Corner cornerOf(vec2 p, vec4 box, vec4 radii, vec4 splits, float smoothing) {\\r
  vec2 rel = p - box.xy;\\r
  vec2 h = box.zw;\\r
  // Each corner owns the part of the shape nearest it. Splits are precomputed per shape on the\\r
  // CPU (0 on all sides for equal nonzero radii, proportional otherwise).\\r
  float splitY = rel.x < 0.0 ? splits.x : splits.y;\\r
  bool top = rel.y < splitY;\\r
  float splitX = top ? splits.z : splits.w;\\r
  bool left = rel.x < splitX;\\r
  float r = left ? (top ? radii.x : radii.w) : (top ? radii.y : radii.z);\\r
  float shareY = top ? splitY + h.y : h.y - splitY;\\r
  float shareX = left ? splitX + h.x : h.x - splitX;\\r
  Corner c;\\r
  c.r = min(r, min(shareX, shareY));\\r
  float qr = rel.x < 0.0 ? (rel.y < 0.0 ? radii.x : radii.w) : (rel.y < 0.0 ? radii.y : radii.z);\\r
  c.quadrant = min(qr, min(h.x, h.y));\\r
  float most = SQUIRCLE * clamp(smoothing, 0.0, 1.0);\\r
  // Smoothing along the horizontal edge (it eases into the top or bottom) and the vertical one.\\r
  float invR = c.r > 1e-3 ? 1.0 / c.r : 0.0;\\r
  c.sTop = invR > 0.0 ? clamp(shareX * invR - 1.0, 0.0, most) : 0.0;\\r
  c.sSide = invR > 0.0 ? clamp(shareY * invR - 1.0, 0.0, most) : 0.0;\\r
  // Measured from the owning corner, not mirrored about the middle: a corner's region can\\r
  // reach past the middle when it is the larger of the two on its side.\\r
  c.side = vec2(left ? -1.0 : 1.0, top ? -1.0 : 1.0);\\r
  c.q = rel * c.side - (h - c.r);\\r
  c.edge = max(c.q.x, c.q.y) - c.r;\\r
  c.span2 = dot(c.q, c.q);\\r
  return c;\\r
}\\r
\\r
// The corner lies between the rays (1, -sSide) and (-sTop, 1).\\r
bool inCurve(Corner c) {\\r
  return c.r > 1e-3 && c.span2 > 1e-8 && c.q.y >= -c.sSide * c.q.x && c.q.x >= -c.sTop * c.q.y;\\r
}\\r
\\r
// Circular on both sides, the curve is the arc itself: rho = r, no slope.\\r
bool circular(Corner c) {\\r
  return c.sTop < 1e-3 && c.sSide < 1e-3;\\r
}\\r
\\r
// Inside the middle wedge of the corner quadrant, every smoothing <= SQUIRCLE stays on its\\r
// circular arc (rho = r, slope = 0), skipping atan() and the Hermite transition.\\r
bool onArc(Corner c) {\\r
  return c.q.x > 0.0 && c.q.y > 0.0 && c.q.x >= c.q.y * SQUIRCLE_ARC_SLOPE && c.q.y >= c.q.x * SQUIRCLE_ARC_SLOPE;\\r
}\\r
\\r
// The curve in polar form around the arc's centre, at the point: rho and its slope relative to rho.\\r
vec2 curveAt(Corner c) {\\r
  float phi = atan(c.q.y, c.q.x);\\r
  // The top's transition is measured from the x axis, the side's (mirrored) from the y axis.\\r
  bool useTop = phi > 0.7853982;\\r
  vec2 shape = transition(useTop ? c.sTop : c.sSide, useTop ? phi : HALF_PI - phi);\\r
  return vec2(c.r * shape.x, (useTop ? shape.y : -shape.y) / shape.x);\\r
}\\r
\\r
// Signed distance and outward normal. Exact along the straight edges; in a corner, the distance to the\\r
// curve along its normal, to first order, and never deeper than the nearest edge's line.\\r
float cornerDistance(Corner c, float bezel, out vec2 normal) {\\r
  normal = vec2(0.0, -1.0);\\r
  float d = c.edge;\\r
  if (inCurve(c)) {\\r
    float invSpan = inversesqrt(c.span2);\\r
    float span = c.span2 * invSpan;\\r
    vec2 u = c.q * invSpan;\\r
    if (circular(c) || onArc(c)) {\\r
      normal = u * c.side;\\r
      d = max(span - c.r, c.edge);\\r
    } else {\\r
      vec2 curve = curveAt(c);\\r
      float invStretch = inversesqrt(1.0 + curve.y * curve.y);\\r
      normal = (u - curve.y * vec2(-u.y, u.x)) * invStretch * c.side;\\r
      d = max((span - curve.x) * invStretch, c.edge);\\r
    }\\r
  } else if (max(c.q.x, c.q.y) > 0.0) {\\r
    // Beside one straight edge.\\r
    normal = (c.q.x > c.q.y ? vec2(1.0, 0.0) : vec2(0.0, 1.0)) * c.side;\\r
  } else {\\r
    // Along the straight edges, lean towards every edge that is nearly as close, so the bend\\r
    // turns smoothly around tight corners instead of folding along the diagonal.\\r
    float diff = abs(c.q.x - c.q.y);\\r
    float scale = max(bezel * 0.35, 1.0);\\r
    if (diff > 18.0 * scale) {\\r
      normal = (c.q.x > c.q.y ? vec2(1.0, 0.0) : vec2(0.0, 1.0)) * c.side;\\r
    } else {\\r
      float e = exp(-diff / scale);\\r
      float invLen = inversesqrt(1.0 + e * e);\\r
      normal = (c.q.x > c.q.y ? vec2(1.0, e) : vec2(e, 1.0)) * (invLen * c.side);\\r
    }\\r
  }\\r
  return d;\\r
}\\r
\\r
// The same distance as cornerDistance, without the normal (single-return for FXC).\\r
float cornerDistanceOnly(Corner c) {\\r
  float d = c.edge;\\r
  if (inCurve(c)) {\\r
    float span = sqrt(c.span2);\\r
    if (circular(c) || onArc(c)) {\\r
      d = max(span - c.r, c.edge);\\r
    } else {\\r
      vec2 curve = curveAt(c);\\r
      d = max((span - curve.x) * inversesqrt(1.0 + curve.y * curve.y), c.edge);\\r
    }\\r
  }\\r
  return d;\\r
}\\r
\\r
float coverage(float d) {\\r
  // A soft pixel footprint in local units, including at fractional display scales.\\r
  return 1.0 - smoothstep(-0.8 * uPixel, 0.8 * uPixel, d);\\r
}\\r
\\r
float coverageFast(float d, float e, float invBand) {\\r
  float t = clamp((d + e) * invBand, 0.0, 1.0);\\r
  return 1.0 - t * t * (3.0 - 2.0 * t);\\r
}\\r
\\r
// Coverage of a thin stroke that fades from the boundary toward positive d. Average\\r
// three nested strokes to approximate a smoothstep falloff across its width. Subtract\\r
// the same silhouette each time so the stroke never overlaps the opposite side.\\r
float rimCoverage(float d, float width) {\\r
  float stroke = 0.0;\\r
  float e = 0.8 * uPixel;\\r
  if (d > -e && d < width + e) {\\r
    float invBand = 0.625 / uPixel;\\r
    float inner = coverageFast(d - width * 0.173, e, invBand);\\r
    float middle = coverageFast(d - width * 0.5, e, invBand);\\r
    float outer = coverageFast(d - width * 0.827, e, invBand);\\r
    stroke = max((7.0 * (inner + outer) + 16.0 * middle) * (1.0 / 30.0) - coverageFast(d, e, invBand), 0.0);\\r
  }\\r
  return stroke;\\r
}\\r
\`,Fe=\`#version 300 es\\r
// The base image of one glass surface. Lifted tabs disperse this image in a second pass.\\r
//\\r
// Coordinates: "local" is the surface's own untransformed CSS px (0, 0 at the border box's top\\r
// left, y down), where shapes live. The backdrop is a viewport-sized texture in screen CSS px;\\r
// local maps to screen by the surface's current transform (a scale and an offset).\\r
//\\r
// Shapes come in three groups, in this order in the arrays:\\r
//   body   [0, uBodyEnd)          glass melted together with smooth-min: bodies and buttons\\r
//   lenses [uBodyEnd, uLensEnd)   glass above the bodies that refracts them (tab lens, thumbs)\\r
//   pills  [uLensEnd, uPillEnd)   flat ink laid on the body under its labels (selection pill)\\r
//\\r
// Variants compiled from this source via #define (selected per surface by shape composition):\\r
//   GLASS_SINGLE   1 body, 0 lenses, 0 pills (surfaces, buttons, dialogs, settled menus/selects)\\r
//   GLASS_PILLS    1 body, 0 lenses, >=1 pills (resting tab bar / segmented)\\r
//   GLASS_SLIDER   0 bodies, 1 slider thumb, 0 pills\\r
//   GLASS_SWITCH   0 bodies, 1 switch toggle thumb, 0 pills\\r
//   GLASS_BAR      1 body, 1 non-thumb lens, >=0 pills (lifted tab bar / segmented)\\r
//   GLASS_MULTI    0 or >1 bodies, 0 lenses, 0 pills (groups, split toolbars, morphing menus)\\r
//   GLASS_EXTENDED general fallback\\r
//   GLASS_SHADOW   exterior of large opaque bodies without lenses\\r
//\\r
// Functions keep a single return and set every out parameter up front. With early returns in\\r
// \\\`cornerDistance\\\`, D3D11's compiler (FXC) emits bytecode its own validator rejects (X8000), and\\r
// ANGLE then compiles the variant up to three times and keeps an unoptimized one. Textures have\\r
// no mips, so textureLod reads what texture would, without gradients inside the branches.\\r
//\\r
// Output is premultiplied. Inside glass it is opaque; outside, shadows and the outline are\\r
// black with the alpha that darkens whatever is behind by the right amount, so the canvas can\\r
// sit over the live page.\\r
precision highp float;\\r
precision highp int;\\r
\\r
#ifdef GLASS_SHADOW\\r
#define GLASS_MULTI\\r
#endif\\r
\\r
#ifdef GLASS_COMPACT_BAR\\r
#define GLASS_PILLS\\r
float lensSelection = 0.0;\\r
vec2 lensLabelAt;\\r
#endif\\r
\\r
out vec4 outColor;\\r
\\r
uniform vec4 uFragToLocal;\\r
// local to the backdrop's uv and to the frost's uv: uv = local * xy + zw\\r
uniform vec4 uLocalToBackdrop;\\r
uniform vec4 uLocalToFrost;\\r
// local CSS px per output pixel, the width of the anti-aliasing ramp\\r
uniform float uPixel;\\r
\\r
uniform sampler2D uBackdrop;\\r
uniform sampler2D uFrost;\\r
uniform int uFrosted;\\r
// 1 / the gamma the frost was averaged in\\r
uniform float uInvFrostGamma;\\r
\\r
uniform sampler2D uLabels;\\r
uniform int uLabeled; // 0 none, 1 native colors, 2 moving selection accent, -1 selection without labels\\r
uniform vec4 uSelectionColor;\\r
uniform vec4 uLabelMap;\\r
\\r
const int MAX_SHAPES = 8;\\r
uniform int uBodyEnd;\\r
#if defined(GLASS_MULTI) || defined(GLASS_EXTENDED)\\r
// Dominant body index and the inset past every merge and corner (GlassPass.setBodyBounds).\\r
uniform vec2 uInterior;\\r
uniform vec4 uBodyBounds;\\r
#endif\\r
uniform int uLensEnd;\\r
uniform int uLensKind; // 0 other lens, 1 slider, 2 switch, 3 tab\\r
uniform float uLensExpansion;\\r
uniform int uPillEnd;\\r
// center, half size\\r
uniform vec4 uBox[MAX_SHAPES];\\r
// clockwise from the top left\\r
uniform vec4 uRadii[MAX_SHAPES];\\r
// precomputed axis split coordinates per shape: (splitLeft, splitRight, splitTop, splitBottom)\\r
uniform vec4 uSplits[MAX_SHAPES];\\r
// lift, magnify, alpha, merge radius with the shapes before it in its group\\r
uniform vec4 uShape[MAX_SHAPES];\\r
// straight RGBA, alpha 0 for none\\r
uniform vec4 uShapeTint[MAX_SHAPES];\\r
uniform float uShapeLight[MAX_SHAPES];\\r
// 0 for circular corners, 1 for continuous ones\\r
uniform float uSmoothing[MAX_SHAPES];\\r
\\r
// 1 for dark glass, then the rim's bend: depth it runs (CSS px), inward pull at the edge as a\\r
// share of the corner radius, and the falloff's power\\r
uniform vec4 uOptics;\\r
// The rim's red/blue split, the dimming layer between the backdrop and the glass (0..1, clear\\r
// glass over bright content), and the shadow's alpha\\r
uniform vec3 uParams;\\r
// The face's tone on luma: lift, gain, curve, saturation\\r
uniform vec4 uFace;\\r
// Lighting: specular rims, sheen, hairline on the flanks, hairline kept at top and bottom\\r
uniform vec4 uLighting;\\r
// Frosted glass's sharp share: in the middle, and added towards the rim\\r
uniform vec2 uSharp;\\r
// The light: its axis on screen (y down) and the strength of specular glass's highlight (0: none)\\r
uniform vec2 uLight;\\r
uniform vec4 uTint;\\r
// x, y, sigma, spread\\r
uniform vec4 uShadow;\\r
// 1: the shadow has a canvas of its own under this one (see \\\`SurfaceFrame.cast\\\`). The glass is drawn\\r
// without it, and the shadow without the glass.\\r
uniform float uCast;\\r
uniform float uOpacity;\\r
\\r
struct Field {\\r
  float d;\\r
  vec2 n;\\r
  vec2 c;\\r
  vec2 h;\\r
  // the corner radius where the point is\\r
  float r;\\r
  float alpha;\\r
  float lift;\\r
  float magnify;\\r
  float light;\\r
  vec4 tint;\\r
};\\r
\\r
#include "corners.glsl"\\r
\\r
Corner shapeCorner(int i, vec2 p) {\\r
  return cornerOf(p, uBox[i], uRadii[i], uSplits[i], uSmoothing[i]);\\r
}\\r
\\r
// The same distance as cornerDistance, without the normal.\\r
float shapeDistanceOnly(int i, vec2 p) {\\r
  return cornerDistanceOnly(shapeCorner(i, p));\\r
}\\r
\\r
Field shapeField(int i, vec2 p) {\\r
  Corner c = shapeCorner(i, p);\\r
  Field f;\\r
  f.d = cornerDistance(c, uOptics.y, f.n);\\r
  f.r = c.quadrant;\\r
  f.c = uBox[i].xy;\\r
  f.h = uBox[i].zw;\\r
  f.lift = uShape[i].x;\\r
  f.magnify = uShape[i].y;\\r
  f.alpha = uShape[i].z;\\r
  f.light = uShapeLight[i];\\r
  f.tint = uShapeTint[i];\\r
  return f;\\r
}\\r
\\r
#if defined(GLASS_MULTI) || defined(GLASS_EXTENDED)\\r
// Polynomial smooth-min. Every attribute blends with the same share, so the refraction of\\r
// the melted shape stays continuous where two shapes meet.\\r
float shareOf(float a, float b, float k) {\\r
  return k > 1e-3 ? clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0) : (a <= b ? 1.0 : 0.0);\\r
}\\r
\\r
// A group is never empty (to > from). Keeping a single shapeField call site avoids duplicating\\r
// the corner SDF twice in HLSL/FXC, which halves shader compile time.\\r
Field groupField(int from, int to, vec2 p) {\\r
  Field a;\\r
  a.d = 1e6;\\r
  a.n = vec2(0.0, -1.0);\\r
  a.c = vec2(0.0);\\r
  a.h = vec2(1.0);\\r
  a.r = 0.0;\\r
  a.alpha = 0.0;\\r
  a.lift = 0.0;\\r
  a.magnify = 1.0;\\r
  a.light = 0.0;\\r
  a.tint = vec4(0.0);\\r
  for (int i = from; i < to; i += 1) {\\r
    Field b = shapeField(i, p);\\r
    if (i == from) {\\r
      a = b;\\r
    } else {\\r
      float k = uShape[i].w;\\r
      float s = shareOf(a.d, b.d, k);\\r
      a.d = mix(b.d, a.d, s) - k * s * (1.0 - s);\\r
      a.n = mix(b.n, a.n, s);\\r
      a.c = mix(b.c, a.c, s);\\r
      a.h = mix(b.h, a.h, s);\\r
      a.r = mix(b.r, a.r, s);\\r
      a.alpha = mix(b.alpha, a.alpha, s);\\r
      a.lift = mix(b.lift, a.lift, s);\\r
      a.magnify = mix(b.magnify, a.magnify, s);\\r
      a.light = mix(b.light, a.light, s);\\r
      a.tint = mix(b.tint, a.tint, s);\\r
    }\\r
  }\\r
  float length2 = dot(a.n, a.n);\\r
  a.n = length2 > 1e-8 ? a.n * inversesqrt(length2) : vec2(0.0, -1.0);\\r
  return a;\\r
}\\r
\\r
float groupDistance(int from, int to, vec2 p) {\\r
  float a = 1e6;\\r
  for (int i = from; i < to; i += 1) {\\r
    float b = shapeDistanceOnly(i, p);\\r
    if (i == from) {\\r
      a = b;\\r
    } else {\\r
      float k = uShape[i].w;\\r
      float s = shareOf(a, b, k);\\r
      a = mix(b, a, s) - k * s * (1.0 - s);\\r
    }\\r
  }\\r
  return a;\\r
}\\r
#endif\\r
\\r
#include "lighting.glsl"\\r
\\r
#if !defined(GLASS_SLIDER) && !defined(GLASS_SWITCH)\\r
// The frost as stored, in its averaging gamma.\\r
vec3 frostAt(vec2 local) {\\r
  return textureLod(uFrost, local * uLocalToFrost.xy + uLocalToFrost.zw, 0.0).rgb;\\r
}\\r
\\r
vec3 behindAt(vec2 local) {\\r
  vec3 seen;\\r
  if (uFrosted == 1) seen = pow(frostAt(local), vec3(uInvFrostGamma));\\r
  else seen = sharpAt(local);\\r
  return seen;\\r
}\\r
\\r
// The face's tone: a milky lift of the darks and a gain on luma, then saturation around the\\r
// toned luma. Clear glass is the identity.\\r
vec3 face(vec3 seen) {\\r
  if (uFace.x == 0.0) return seen; // Clear glass.\\r
  float l = dot(seen, LUMA);\\r
  float tl = uFace.x + l * (uFace.y - uFace.z * l);\\r
  // Recover subtle colors lost to frost, easing off on vivid pixels before channels clip.\\r
  float chroma = max(max(seen.r, seen.g), seen.b) - min(min(seen.r, seen.g), seen.b);\\r
  float saturation = uFace.w * (1.0 - 0.38 * smoothstep(0.12, 0.72, chroma));\\r
  return clamp(vec3(tl) + (seen - vec3(l)) * saturation, 0.0, 1.0);\\r
}\\r
\\r
// Colored glass keeps some of the light and dark of what is behind it.\\r
vec3 tinted(vec3 seen, vec4 tint) {\\r
  float l = dot(seen, LUMA);\\r
  return mix(seen, clamp(tint.rgb * (0.75 + 0.5 * l), 0.0, 1.0), tint.a);\\r
}\\r
#endif\\r
\\r
// Circular cross section shared by the glass material and displacement maps.\\r
float lensProfile(float within, float band) {\\r
  float t = clamp(within / max(band, 1e-4), 0.0, 1.0);\\r
  return 1.0 - sqrt(t * (2.0 - t));\\r
}\\r
\\r
// MaterialView applies the inner refraction to the already warped backdrop.\\r
// A normal displacement advances the depth seen by the next map.\\r
vec2 thumbRefraction(vec2 normal, float within, float size, float lift, bool toggle) {\\r
  float inner = min(60.0, 0.3 * size) * lift * lensProfile(within, min(20.0, 0.18 * size) * lift);\\r
  float below = toggle ? (50.0 - 41.0 * uLensExpansion) * lensProfile(within + inner, 36.0) : 0.0;\\r
  return normal * (below * lift - inner);\\r
}\\r
\\r
// How far the rim pulls a point inward, at \\\`within\\\` px inside an edge of corner radius \\\`radius\\\`.\\r
float rimPull(float within, float radius) {\\r
  float band = clamp(uOptics.y, 1.0, radius);\\r
  float pull = 0.0;\\r
  if (within < band) {\\r
    if (uOptics.w == 0.0) pull = radius * uOptics.z * lensProfile(within, band);\\r
    else pull = radius * uOptics.z * pow(1.0 - within / band, uOptics.w);\\r
  }\\r
  return pull;\\r
}\\r
\\r
#if !defined(GLASS_SLIDER) && !defined(GLASS_SWITCH)\\r
bool selectionBar() {\\r
  return uLabeled == 2 || uLabeled == -1;\\r
}\\r
\\r
// The press lights the whole tab bar, while tabLift follows the lens alone.\\r
// Keep fine strokes visible as they pass from the track into the lens.\\r
float sharpShare(float rim, float light, float tabLift) {\\r
  float detail = 0.08 * tabLift;\\r
  if (selectionBar()) detail = max(detail, light * (0.10 + 0.02 * tabLift));\\r
  return clamp(uSharp.x + uSharp.y * rim, detail, 1.0);\\r
}\\r
\\r
float pressLight(float light, float tabLift) {\\r
  float dark = selectionBar() ? mix(0.14, 0.22, tabLift) : 0.18;\\r
  return light * (uOptics.x > 0.5 ? dark : 0.3);\\r
}\\r
\\r
// Gather incident color along the outward normal, independent of the specular\\r
// light axis. Regular glass already has a low-pass view of the scene. Average\\r
// in its stored gamma and decode once. On clear glass spread the taps across\\r
// a narrow fan so individual strokes have less influence.\\r
vec3 ambientRim(vec3 lit, vec2 p, Field f, float wash) {\\r
  vec3 outLit = lit;\\r
  vec2 edge = p - f.d * f.n;\\r
  vec2 ray = f.n * REFLECTION_REACH;\\r
  vec3 nearby;\\r
  float chroma = 0.0;\\r
  vec2 edgeUV;\\r
  if (uFrosted == 1) {\\r
    edgeUV = edge * uLocalToFrost.xy + uLocalToFrost.zw;\\r
    vec2 rayUV = ray * uLocalToFrost.xy;\\r
    // The far tap counts in full: a glow a finger's width away still lights the rim.\\r
    vec3 far = textureLod(uFrost, edgeUV + rayUV, 0.0).rgb;\\r
    vec3 nearbyG = max(\\r
      0.42 * textureLod(uFrost, edgeUV + rayUV * 0.33, 0.0).rgb\\r
      + 0.34 * textureLod(uFrost, edgeUV + rayUV * 0.66, 0.0).rgb\\r
      + 0.24 * far,\\r
      0.62 * far\\r
    );\\r
    // Monotonic pow() preserves equality, so achromatic frost always has chroma 0.\\r
    if (!(nearbyG.r == nearbyG.g && nearbyG.g == nearbyG.b)) {\\r
      nearby = pow(nearbyG, vec3(uInvFrostGamma));\\r
      chroma = max(nearby.r, max(nearby.g, nearby.b)) - min(nearby.r, min(nearby.g, nearby.b));\\r
    }\\r
  } else {\\r
    edgeUV = edge * uLocalToBackdrop.xy + uLocalToBackdrop.zw;\\r
    vec2 rayUV = ray * uLocalToBackdrop.xy;\\r
    vec2 sideUV = vec2(-ray.y, ray.x) * (0.10 * uLocalToBackdrop.xy);\\r
    nearby = 0.24 * textureLod(uBackdrop, edgeUV + rayUV * 0.24 - sideUV, 0.0).rgb\\r
           + 0.22 * textureLod(uBackdrop, edgeUV + rayUV * 0.40 + sideUV, 0.0).rgb\\r
           + 0.20 * textureLod(uBackdrop, edgeUV + rayUV * 0.57, 0.0).rgb\\r
           + 0.18 * textureLod(uBackdrop, edgeUV + rayUV * 0.76 - sideUV, 0.0).rgb\\r
           + 0.16 * textureLod(uBackdrop, edgeUV + rayUV * 0.98 + sideUV, 0.0).rgb;\\r
    chroma = max(nearby.r, max(nearby.g, nearby.b)) - min(nearby.r, min(nearby.g, nearby.b));\\r
  }\\r
  // Only brighter, chromatic surroundings spill onto the face. Suppress\\r
  // neutral text and stop a uniform wallpaper lighting itself twice.\\r
  if (chroma > 0.008) {\\r
    vec3 local = uFrosted == 1\\r
      ? pow(textureLod(uFrost, edgeUV, 0.0).rgb, vec3(uInvFrostGamma))\\r
      : textureLod(uBackdrop, edgeUV, 0.0).rgb;\\r
    vec3 delta = max(nearby - local, vec3(0.0));\\r
    float peak = max(delta.r, max(delta.g, delta.b));\\r
    if (peak > 0.0) {\\r
      // Lift dim colors without changing their hue. Clear glass has no low-pass\\r
      // texture to smooth small bright details, so keep its response gentler.\\r
      float gain = uFrosted == 1 ? inversesqrt(0.05 + peak) : 0.55;\\r
      vec3 spill = delta * (gain * smoothstep(0.008, 0.075, chroma));\\r
      float weight = 0.30 * wash * wash;\\r
      float rawBevel = rimCoverage(-f.d, BEVEL);\\r
      if (rawBevel > 0.0) {\\r
        float bevel = rawBevel / max(coverage(f.d), 1e-4);\\r
        // Concentrate the brightest part where the edge faces straight out\\r
        // from the centre. The broad wash still follows the whole contour.\\r
        vec2 offset = (edge - f.c) / max(f.h, vec2(1.0));\\r
        float lateral = dot(offset, vec2(-f.n.y, f.n.x));\\r
        float glint = 1.0 - smoothstep(0.0, 0.75, abs(lateral));\\r
        weight += (0.66 + 0.20 * glint) * bevel;\\r
      }\\r
      outLit = lit + (1.0 - lit) * spill * weight;\\r
    }\\r
  }\\r
  return outLit;\\r
}\\r
\\r
vec3 bodyColor(vec2 p, Field f, float tabLift) {\\r
  float within = max(-f.d, 0.0);\\r
  float halfMin = min(f.h.x, f.h.y);\\r
  float radius = max(uOptics.w == 0.0 ? halfMin : min(f.r, halfMin), 1.0);\\r
  float pull = rimPull(within, radius);\\r
  float rim = pull > 0.0 ? pull / max(radius * uOptics.z, 1e-3) : 0.0;\\r
  float spread = uParams.x * rim;\\r
  vec2 shift = -f.n * pull;\\r
  vec2 at = f.magnify == 1.0 ? p : f.c + (p - f.c) / max(f.magnify, 1e-3);\\r
  vec2 green = at + shift;\\r
  vec2 red = green;\\r
  vec2 blue = green;\\r
  vec3 seen;\\r
  if (spread <= 1e-3) {\\r
    seen = behindAt(green);\\r
  } else {\\r
    red = at + shift * (1.0 - spread);\\r
    blue = at + shift * (1.0 + spread);\\r
    if (uFrosted == 1) {\\r
      seen = pow(vec3(frostAt(red).r, frostAt(green).g, frostAt(blue).b), vec3(uInvFrostGamma));\\r
    } else {\\r
      seen = vec3(sharpAt(red).r, sharpAt(green).g, sharpAt(blue).b);\\r
    }\\r
  }\\r
  if (uFrosted == 1) {\\r
    // Part of the sharp backdrop shows through the frost, most at the rim, so the bend reads.\\r
    float share = sharpShare(rim, f.light, tabLift);\\r
    if (share > 1e-3) {\\r
      vec3 sharp = spread > 1e-3\\r
        ? vec3(sharpAt(red).r, sharpAt(green).g, sharpAt(blue).b)\\r
        : sharpAt(green);\\r
      seen = mix(seen, sharp, share);\\r
    }\\r
  }\\r
  seen = face(seen * (1.0 - uParams.y));\\r
  // Regular glass samples both sides of the contour in its outermost point.\\r
  if (uOptics.w == 0.0 && uFace.x > 0.0 && within < 1.0) {\\r
    float outer = max(16.0, halfMin * 0.5) * lensProfile(within, max(16.0, halfMin * 0.4));\\r
    seen = mix(seen, behindAt(at + f.n * outer), 0.6 * (1.0 - within));\\r
  }\\r
  if (uTint.a > 0.0) seen = tinted(seen, uTint);\\r
  if (f.tint.a > 0.0) seen = tinted(seen, f.tint);\\r
  seen += (1.0 - seen) * pressLight(f.light, tabLift);\\r
  vec3 lit = finish(seen, f.n, f.d);\\r
  // Keep the centre clear even on a small button. The deep interior\\r
  // shortcut in groundAt assumes this band stays within SHADE_DEPTH.\\r
  float depth = min(uFrosted == 1 ? 12.0 : 5.0, 0.6 * halfMin);\\r
  if (within < depth) lit = ambientRim(lit, p, f, 1.0 - within / depth);\\r
  // The lens compresses the bar's hairline into a much smaller footprint.\\r
  return mix(lit, seen, 0.22 * tabLift);\\r
}\\r
\\r
#if defined(GLASS_PILLS) || defined(GLASS_BAR) || defined(GLASS_EXTENDED)\\r
vec4 pillsAt(vec2 p, out float selected) {\\r
  selected = 0.0;\\r
  vec4 sum = vec4(0.0);\\r
#if defined(GLASS_PILLS) && !defined(GLASS_COMPACT_BAR)\\r
  const int firstPill = 1;\\r
#else\\r
  int firstPill = uLensEnd;\\r
#endif\\r
  for (int i = firstPill; i < uPillEnd; i += 1) {\\r
    // A pill has no shadow or hairline. Its distance is at least the distance\\r
    // outside its box, so beyond the AA ramp it contributes neither ink nor selection.\\r
    vec2 outside = abs(p - uBox[i].xy) - uBox[i].zw;\\r
    if (max(outside.x, outside.y) > 0.8 * uPixel + 0.0625) continue;\\r
    float mask = coverage(shapeDistanceOnly(i, p));\\r
    float c = mask * uShape[i].z;\\r
    if (c <= 0.0) continue;\\r
    // A hover pill, when present, precedes the selection. Only the selection\\r
    // changes the ink. Its mask remains solid during the glass handoff.\\r
    if (i == uPillEnd - 1) selected = mask;\\r
    vec4 tint = uShapeTint[i].a > 0.0 ? uShapeTint[i] : (uOptics.x > 0.5 ? vec4(1.0, 1.0, 1.0, 0.12) : vec4(0.0, 0.0, 0.0, 0.075));\\r
    // The same ink whether the bar's labels are in the glass or on the page, which can change hands.\\r
    if (selectionBar() && uShapeTint[i].a == 0.0 && uOptics.x > 0.5)\\r
      tint = vec4(0.0, 0.0, 0.0, 0.34);\\r
    // On light glass the pill is a touch lighter at the top, like a lit groove.\\r
    float lift = uOptics.x > 0.5 ? 1.0 : 1.0 + 0.17 * clamp(-(p.y - uBox[i].y) / max(uBox[i].w, 1.0), -1.0, 1.0);\\r
    vec4 ink = vec4(clamp(tint.rgb * lift, 0.0, 1.0) * tint.a, tint.a) * c;\\r
    sum = ink + sum * (1.0 - ink.a);\\r
  }\\r
  return sum;\\r
}\\r
#endif\\r
\\r
vec3 labelOver(vec3 body, vec4 label, float selected) {\\r
  if (uLabeled == 2) {\\r
    vec3 ink = uSelectionColor.rgb;\\r
    if (uOptics.x > 0.5) ink = min(vec3(1.0), ink + 0.62 * max(body - 0.06, vec3(0.0)));\\r
    label.rgb = mix(label.rgb, ink * label.a, selected * uSelectionColor.a);\\r
  }\\r
  return label.rgb + body * (1.0 - label.a);\\r
}\\r
\\r
#if defined(GLASS_BAR) || defined(GLASS_EXTENDED) || defined(GLASS_COMPACT_BAR)\\r
// The glass and the selected content each sample a different pair of\\r
// nested displacement maps. The 36pt backdrop is fixed to the page.\\r
vec2 tabRay(vec2 p, vec2 n, float within, float size, float lift, out float spread) {\\r
  float curve = lensProfile(within, min(0.1 * size, 20.0) * lift);\\r
  float inner = min(60.0, 0.15 * size) * lift * curve;\\r
  float below = 9.0 * uLensExpansion * lensProfile(within + inner, 36.0);\\r
  spread = 0.05 + (0.15 + 0.75 * uPixel) * curve;\\r
  return p + n * (below * lift - inner);\\r
}\\r
\\r
vec2 tabContent(vec2 p, vec2 n, float within, float size, float lift, vec2 center, float magnify) {\\r
  float material = 0.2 * size * lift * lensProfile(within, 0.16 * size);\\r
  float content = 17.5 * lift * lensProfile(within + material, 11.2);\\r
  return center + (p - n * (material + content) - center) / max(magnify, 1e-3);\\r
}\\r
\\r
// Where the lens clears the track, the far edge catches a soft reflection\\r
// opposite the light. Leave the track and the label out of this reflection.\\r
vec3 lensBackdrop(vec2 p, vec2 n, float tabLift) {\\r
  float light = 0.65 * uLighting.y * tabLift * max(-dot(n, uLight), 0.0);\\r
  return mix(sharpAt(p), vec3(1.0), light);\\r
}\\r
#endif\\r
\\r
float shadowAt(vec2 p) {\\r
  vec2 sp = p - uShadow.xy;\\r
  float reach = uShadow.w + (uShadow.z > 0.0 ? 4.5 * uShadow.z : 0.8 * uPixel);\\r
  float shade = 0.0;\\r
#if defined(GLASS_SINGLE) || defined(GLASS_PILLS) || defined(GLASS_BAR)\\r
  vec2 so = abs(sp - uBox[0].xy) - uBox[0].zw;\\r
  if (max(so.x, so.y) <= reach) {\\r
    float castDistance = shapeDistanceOnly(0, sp) - uShadow.w;\\r
    shade = uShadow.z > 0.0 ? 1.0 - gaussianEdge(castDistance / uShadow.z) : coverage(castDistance);\\r
  }\\r
#else\\r
  if (uBodyEnd == 1) {\\r
    vec2 so = abs(sp - uBox[0].xy) - uBox[0].zw;\\r
    if (max(so.x, so.y) <= reach) {\\r
      float castDistance = shapeDistanceOnly(0, sp) - uShadow.w;\\r
      shade = uShadow.z > 0.0 ? 1.0 - gaussianEdge(castDistance / uShadow.z) : coverage(castDistance);\\r
    }\\r
  } else {\\r
    vec2 sgap = max(uBodyBounds.xy - sp, sp - uBodyBounds.zw);\\r
    if (uBodyBounds.x > uBodyBounds.z || max(sgap.x, sgap.y) <= reach) {\\r
      float castDistance = groupDistance(0, uBodyEnd, sp) - uShadow.w;\\r
      shade = uShadow.z > 0.0 ? 1.0 - gaussianEdge(castDistance / uShadow.z) : coverage(castDistance);\\r
    }\\r
  }\\r
#endif\\r
  return shade;\\r
}\\r
\\r
// The alpha of the shadow as it lies under the glass, were it whole.\\r
float castAt(vec2 p) {\\r
  return uParams.z > 0.0 ? uParams.z * shadowAt(p) * uShape[0].z : 0.0;\\r
}\\r
\\r
// Deep, opaque interiors have no pull, lighting, hairline or shadow. Labels\\r
// and pills are still composited by groundAt at the same local sample position.\\r
vec3 interiorAt(int core, vec2 p, float tabLift) {\\r
  vec2 at = uShape[core].y == 1.0 ? p : uBox[core].xy + (p - uBox[core].xy) / max(uShape[core].y, 1e-3);\\r
  vec3 body = behindAt(at);\\r
  if (uFrosted == 1) {\\r
    float share = sharpShare(0.0, uShapeLight[core], tabLift);\\r
    if (share > 1e-3) body = mix(body, sharpAt(at), share);\\r
  }\\r
  body = face(body * (1.0 - uParams.y));\\r
  if (uTint.a > 0.0) body = tinted(body, uTint);\\r
  if (uShapeTint[core].a > 0.0) body = tinted(body, uShapeTint[core]);\\r
  body += (1.0 - body) * pressLight(uShapeLight[core], tabLift);\\r
  return body;\\r
}\\r
\\r
vec4 groundAt(vec2 p, bool includeLabels, float spread, float tabLift) {\\r
#if defined(GLASS_MULTI) || defined(GLASS_EXTENDED)\\r
  if (uBodyEnd <= 0) return vec4(0.0);\\r
#endif\\r
  vec3 body = vec3(0.0);\\r
  float cover = 0.0;\\r
  float dark = 0.0;\\r
  // A lone body's distance is never less than how far the point is outside its box.\\r
  vec2 outBox = abs(p - uBox[0].xy) - uBox[0].zw;\\r
#if defined(GLASS_SINGLE) || defined(GLASS_PILLS) || defined(GLASS_BAR) || defined(GLASS_MULTI) || defined(GLASS_EXTENDED)\\r
  float safeD = max(max(SHADE_DEPTH, uOptics.y), 0.8 * uPixel + spread) + 0.0625;\\r
#if defined(GLASS_MULTI) || defined(GLASS_EXTENDED)\\r
  // Past all corner radii both components of c.q are negative, so d = c.edge.\\r
  // Leave the entire AA footprint clear, including the spread of a refracted ray.\\r
  int core = int(uInterior.x);\\r
  vec2 inBox = uBox[core].zw - abs(p - uBox[core].xy);\\r
  float inset = max(uInterior.y, 0.8 * uPixel + spread) + 0.0625;\\r
  if (uShape[core].z >= 1.0 && min(inBox.x, inBox.y) > max(safeD, inset)) {\\r
    body = interiorAt(core, p, tabLift);\\r
    cover = 1.0;\\r
  }\\r
#else\\r
  vec2 inBox = -outBox;\\r
  if (uShape[0].z >= 1.0 && min(inBox.x, inBox.y) > safeD) {\\r
    float rMax = max(max(uRadii[0].x, uRadii[0].y), max(uRadii[0].z, uRadii[0].w));\\r
    float reach = rMax * (1.0 + SQUIRCLE);\\r
    if ((inBox.x > rMax && inBox.y > rMax) || inBox.x > reach || inBox.y > reach) {\\r
      body = interiorAt(0, p, tabLift);\\r
      cover = 1.0;\\r
    }\\r
  }\\r
#endif\\r
#endif\\r
  if (cover <= 0.0) {\\r
    Field f = Field(1e6, vec2(0.0, -1.0), vec2(0.0), vec2(1.0), 0.0, 0.0, 0.0, 1.0, 0.0, vec4(0.0));\\r
    // Beyond the hairline and the refracted footprint only the shadow remains.\\r
    float reach = HAIRLINE_WIDTH + 2.0 * uPixel + spread + 0.0625;\\r
#if defined(GLASS_SINGLE) || defined(GLASS_PILLS) || defined(GLASS_BAR)\\r
    bool outsideBody = max(outBox.x, outBox.y) > reach;\\r
#else\\r
    vec2 gap = max(uBodyBounds.xy - p, p - uBodyBounds.zw);\\r
    bool outsideBody = uBodyBounds.x <= uBodyBounds.z && max(gap.x, gap.y) > reach;\\r
#endif\\r
    if (outsideBody) {\\r
      f.alpha = uShape[0].z;\\r
    } else {\\r
#if defined(GLASS_SINGLE) || defined(GLASS_PILLS) || defined(GLASS_BAR)\\r
      f = shapeField(0, p);\\r
#else\\r
      f = groupField(0, uBodyEnd, p);\\r
#endif\\r
      // A refracted ray covers a wider footprint on the underlying bar. Fade\\r
      // its silhouette across that footprint to avoid a hard RGB contour.\\r
      float footprint = 0.8 * uPixel + spread;\\r
      cover = (1.0 - smoothstep(-footprint, footprint, f.d)) * f.alpha;\\r
      dark = hairline(p, f.n, f.d) * f.alpha * (uPixel / (uPixel + spread));\\r
      dark *= 1.0 - 0.8 * tabLift;\\r
    }\\r
    if (uParams.z > 0.0 && cover < 1.0) {\\r
      float shade = shadowAt(p);\\r
      // The shadow fills the remaining area outside both the face and the hairline.\\r
      dark += (1.0 - cover - dark) * uParams.z * shade * f.alpha;\\r
    }\\r
    if (cover > 0.0) body = bodyColor(p, f, tabLift);\\r
  }\\r
  if (cover > 0.0) {\\r
    float selected = 0.0;\\r
#if defined(GLASS_PILLS) || defined(GLASS_BAR) || defined(GLASS_EXTENDED)\\r
    vec4 pill = pillsAt(p, selected);\\r
    body = pill.rgb + body * (1.0 - pill.a);\\r
#ifdef GLASS_COMPACT_BAR\\r
    selected = max(selected, lensSelection);\\r
#endif\\r
#endif\\r
    if (includeLabels && uLabeled > 0) {\\r
#ifdef GLASS_COMPACT_BAR\\r
      vec2 labelAt = lensLabelAt;\\r
#else\\r
      vec2 labelAt = p;\\r
#endif\\r
      vec4 label = textureLod(uLabels, labelAt * uLabelMap.xy + uLabelMap.zw, 0.0);\\r
      body = labelOver(body, label, selected);\\r
    }\\r
  }\\r
  return vec4(body * cover, cover + dark);\\r
}\\r
#endif\\r
\\r
#if defined(GLASS_SLIDER) || defined(GLASS_SWITCH)\\r
vec4 composeThumb(vec2 p) {\\r
#ifdef GLASS_SWITCH\\r
  const bool toggle = true;\\r
#else\\r
  const bool toggle = false;\\r
#endif\\r
  Field f;\\r
  f.d = 1e6;\\r
  f.n = vec2(0.0, -1.0);\\r
  f.c = vec2(0.0);\\r
  f.h = vec2(1.0);\\r
  f.r = 0.0;\\r
  f.alpha = 0.0;\\r
  f.lift = 0.0;\\r
  f.magnify = 1.0;\\r
  f.light = 0.0;\\r
  f.tint = vec4(0.0);\\r
  float cover = 0.0;\\r
  float halfMin = 1.0;\\r
\\r
  float lift = 0.0;\\r
  float shade = 0.0;\\r
\\r
  bool skipLoneResting = false;\\r
  if (uShape[0].x <= 0.0) {\\r
    vec2 outLens = abs(p - uBox[0].xy) - uBox[0].zw;\\r
    skipLoneResting = max(outLens.x, outLens.y) > HAIRLINE_WIDTH + 2.0 * uPixel + 0.0625;\\r
  }\\r
  if (!skipLoneResting) {\\r
    f = shapeField(0, p);\\r
    // The hairline sits within the measured diameter.\\r
    f.d += 0.5;\\r
    cover = coverage(f.d) * f.alpha;\\r
    halfMin = max(min(f.h.x, f.h.y), 1.0);\\r
    lift = clamp(f.lift, 0.0, 1.0);\\r
  }\\r
\\r
  if (lift > 0.0 && cover < 1.0) {\\r
    float sigma = mix(1.0, 3.0, lift);\\r
    vec2 sp = p - vec2(0.0, 8.0);\\r
    vec2 so = abs(sp - uBox[0].xy) - uBox[0].zw;\\r
    if (max(so.x, so.y) <= 4.5 * sigma) {\\r
      float invSigma = 1.0 / sigma;\\r
      float drop = shapeDistanceOnly(0, sp);\\r
      float ring = gaussianEdge((drop + 4.0) * invSigma) - gaussianEdge(drop * invSigma);\\r
      float strength = mix(0.15, 0.4, uOptics.x);\\r
      shade = clamp(strength * lift * f.alpha * ring * (1.0 - cover), 0.0, 1.0);\\r
    }\\r
    shade += thumbHairline(p, f.n, f.d) * f.alpha * (1.0 - shade);\\r
  }\\r
\\r
  vec4 result = vec4(0.0, 0.0, 0.0, shade);\\r
  if (cover <= 0.0) return result;\\r
\\r
  float within = max(-f.d, 0.0);\\r
  float size = 2.0 * halfMin;\\r
  vec3 seen = vec3(0.0);\\r
  if (f.tint.a < 1.0) {\\r
    vec2 shift = thumbRefraction(f.n, within, size, lift, toggle);\\r
    vec2 image = f.magnify == 1.0 ? p : f.c + (p - f.c) / max(f.magnify, 1e-3);\\r
    vec2 at = image + shift;\\r
    seen = sharpAt(at);\\r
  }\\r
  // A thumb's tint is its paint (a white knob at rest), so it covers rather than colors.\\r
  if (f.tint.a > 0.0) seen = mix(seen, f.tint.rgb, f.tint.a);\\r
  seen += (1.0 - seen) * f.light * (uOptics.x > 0.5 ? 0.18 : 0.3);\\r
  seen = thumbFace(seen, f.n, within / halfMin, toggle);\\r
  if (toggle && within < 1.2 + uPixel) {\\r
    // Sample the local backdrop separately from the transmitted image. A\\r
    // pixel-integrated bevel keeps the tint stable at fractional positions.\\r
    float rawBevel = rimCoverage(-f.d, 1.2);\\r
    if (rawBevel > 0.0) {\\r
      float bevel = rawBevel / max(coverage(f.d), 1e-4);\\r
      // Interpolate the light caught by the two shoulders along the flatter\\r
      // edge. Follow the local color again as the rim turns around each end.\\r
      float reach = max(0.28 * size * abs(f.n.y), uPixel);\\r
      float x = p.x - f.c.x;\\r
      float y = p.y - f.n.y * (0.135 * size);\\r
      vec3 left = sharpAt(vec2(min(p.x, f.c.x - reach), y));\\r
      vec3 right = sharpAt(vec2(max(p.x, f.c.x + reach), y));\\r
      vec3 reflected = mix(left, right, smoothstep(-reach, reach, x));\\r
      seen = mix(seen, reflected, bevel * abs(f.n.y) * lift);\\r
    }\\r
  }\\r
  seen = finishThumb(seen, f.n, f.d, toggle);\\r
  return vec4(seen * cover, cover) + result * (1.0 - cover);\\r
}\\r
#endif\\r
\\r
#if defined(GLASS_BAR) || defined(GLASS_EXTENDED)\\r
vec3 labelSample(vec3 body, vec4 label, vec3 ink, float selA) {\\r
  if (selA > 0.0) label.rgb = mix(label.rgb, ink * label.a, selA);\\r
  return label.rgb + body * (1.0 - label.a);\\r
}\\r
\\r
// The label sits above the bar. Integrate overlapping wavelength bands along\\r
// the refracted footprint, carrying each sample's coverage with its color.\\r
vec3 lensLabels(vec3 body, vec2 at, vec2 spread) {\\r
  vec2 uv = at * uLabelMap.xy + uLabelMap.zw;\\r
  vec3 ink = uSelectionColor.rgb;\\r
  float selA = 0.0;\\r
  if (uLabeled == 2) {\\r
    if (uOptics.x > 0.5) ink = min(vec3(1.0), ink + 0.62 * max(body - 0.06, vec3(0.0)));\\r
    selA = uSelectionColor.a;\\r
  }\\r
  vec3 center = labelSample(body, textureLod(uLabels, uv, 0.0), ink, selA);\\r
  if (dot(spread, spread) < 0.01 * uPixel * uPixel) return center;\\r
  // Sample a finite aperture across the spectrum. Stagger the pairs so\\r
  // strokes perpendicular to the dispersion soften at the rim too.\\r
  vec2 stepUV = spread * (uLabelMap.xy * (1.0 / 3.0));\\r
  vec2 crossUV = vec2(-spread.y, spread.x) * (uLabelMap.xy * 0.19);\\r
  vec3 lo = labelSample(body, textureLod(uLabels, uv - stepUV - crossUV, 0.0), ink, selA);\\r
  vec3 hi = labelSample(body, textureLod(uLabels, uv + stepUV + crossUV, 0.0), ink, selA);\\r
  vec3 amber = labelSample(body, textureLod(uLabels, uv - 2.0 * stepUV + crossUV, 0.0), ink, selA);\\r
  vec3 cyan = labelSample(body, textureLod(uLabels, uv + 2.0 * stepUV - crossUV, 0.0), ink, selA);\\r
  vec3 red = labelSample(body, textureLod(uLabels, uv - 3.0 * stepUV, 0.0), ink, selA);\\r
  vec3 blue = labelSample(body, textureLod(uLabels, uv + 3.0 * stepUV, 0.0), ink, selA);\\r
  // Average light in approximate linear space. Each channel sums to one.\\r
  vec3 energy = red * red * vec3(0.18, 0.0, 0.0) + amber * amber * vec3(0.36, 0.06, 0.0)\\r
              + lo * lo * vec3(0.32, 0.25, 0.01) + center * center * vec3(0.13, 0.38, 0.09)\\r
              + hi * hi * vec3(0.01, 0.25, 0.27) + cyan * cyan * vec3(0.0, 0.06, 0.39)\\r
              + blue * blue * vec3(0.0, 0.0, 0.24);\\r
  return sqrt(energy);\\r
}\\r
\\r
// Evaluates both the underlying ground and any lens above it using a single groundAt() call site\\r
// so HLSL/FXC compiles one copy of groundAt instead of four, while skipping the unrefracted\\r
// ground evaluation whenever a lens covers the pixel completely and skipping refracted ground\\r
// taps whenever an opaque thumb tint covers them completely.\\r
vec4 composeWithLens(vec2 p) {\\r
#ifdef GLASS_BAR\\r
  const bool hasLens = true;\\r
  const bool thumb = false;\\r
  const bool toggle = false;\\r
#else\\r
  bool hasLens = uLensEnd > uBodyEnd;\\r
  bool thumb = uLensKind == 1 || uLensKind == 2;\\r
  bool toggle = uLensKind == 2;\\r
#endif\\r
  bool tab = uLensKind == 3;\\r
  Field f;\\r
  f.d = 1e6;\\r
  f.n = vec2(0.0, -1.0);\\r
  f.c = vec2(0.0);\\r
  f.h = vec2(1.0);\\r
  f.r = 0.0;\\r
  f.alpha = 0.0;\\r
  f.lift = 0.0;\\r
  f.magnify = 1.0;\\r
  f.light = 0.0;\\r
  f.tint = vec4(0.0);\\r
  float cover = 0.0;\\r
  float halfMin = 1.0;\\r
\\r
  float lift = 0.0;\\r
  float shade = 0.0;\\r
\\r
  if (hasLens) {\\r
    bool skipLoneResting = false;\\r
#ifdef GLASS_BAR\\r
    if (uShape[1].x <= 0.0) {\\r
      vec2 outLens = abs(p - uBox[1].xy) - uBox[1].zw;\\r
      skipLoneResting = max(outLens.x, outLens.y) > HAIRLINE_WIDTH + 2.0 * uPixel + 0.0625;\\r
    }\\r
#else\\r
    if (uLensEnd - uBodyEnd == 1 && uShape[uBodyEnd].x <= 0.0) {\\r
      vec2 outLens = abs(p - uBox[uBodyEnd].xy) - uBox[uBodyEnd].zw;\\r
      skipLoneResting = max(outLens.x, outLens.y) > HAIRLINE_WIDTH + 2.0 * uPixel + 0.0625;\\r
    }\\r
#endif\\r
    if (!skipLoneResting) {\\r
#ifdef GLASS_BAR\\r
      f = shapeField(1, p);\\r
#else\\r
      f = groupField(uBodyEnd, uLensEnd, p);\\r
      // The hairline sits within the measured diameter.\\r
      if (thumb) f.d += 0.5;\\r
#endif\\r
      cover = coverage(f.d) * f.alpha;\\r
      halfMin = max(min(f.h.x, f.h.y), 1.0);\\r
      lift = clamp(f.lift, 0.0, 1.0);\\r
    }\\r
  }\\r
\\r
  // A lifted lens casts a soft ring of shadow just past its edge, and a hairline around it so\\r
  // it floats clear of the bar on light and dark backdrops alike. At rest (no lift) or fully\\r
  // covered, both weigh 0.\\r
  if (hasLens && lift > 0.0 && cover < 1.0) {\\r
    float sigma = mix(1.0, 3.0, lift);\\r
    vec2 shadowPos = p - vec2(0.0, 8.0);\\r
    bool inDrop = true;\\r
#ifdef GLASS_BAR\\r
    vec2 so = abs(shadowPos - uBox[1].xy) - uBox[1].zw;\\r
    inDrop = max(so.x, so.y) <= 4.5 * sigma;\\r
#else\\r
    if (uLensEnd - uBodyEnd == 1) {\\r
      vec2 so = abs(shadowPos - f.c) - f.h;\\r
      inDrop = max(so.x, so.y) <= 4.5 * sigma;\\r
    }\\r
#endif\\r
    if (inDrop) {\\r
      float invSigma = 1.0 / sigma;\\r
#ifdef GLASS_BAR\\r
      float drop = shapeDistanceOnly(1, shadowPos);\\r
#else\\r
      float drop = groupDistance(uBodyEnd, uLensEnd, shadowPos);\\r
#endif\\r
      float ring = gaussianEdge((drop + 4.0) * invSigma) - gaussianEdge(drop * invSigma);\\r
      float strength = thumb ? mix(0.15, 0.4, uOptics.x) : 0.1;\\r
      shade = clamp(strength * lift * f.alpha * ring * (1.0 - cover), 0.0, 1.0);\\r
    }\\r
    // The dispersion pass adds its own outer lip after sampling this hairline.\\r
    float line = thumb ? thumbHairline(p, f.n, f.d)\\r
                       : min((tab ? 0.3 : 1.35) * lift * hairline(p, f.n, f.d), 0.6);\\r
    shade += line * f.alpha * (1.0 - shade);\\r
  }\\r
\\r
  float within = 0.0;\\r
  float size = 2.0 * halfMin;\\r
  vec2 image = p;\\r
  vec2 at = p;\\r
  float split = 0.0;\\r
  float barEdge = 0.0;\\r
  vec2 labelSpread = vec2(0.0);\\r
  vec2 splitAxis = f.n;\\r
  int taps = 0;\\r
  if (cover > 0.0) {\\r
    within = max(-f.d, 0.0);\\r
    if (f.tint.a < 1.0) {\\r
      vec2 lensShift = vec2(0.0);\\r
      float dispersion = 0.0;\\r
      if (!thumb && !tab) {\\r
        // The image rolls over at the curved ends, but the flat top and\\r
        // bottom need a shallower bend to avoid reflecting the text twice.\\r
        float turn = smoothstep(0.0, 0.65, abs(f.n.x));\\r
        float band = mix(0.19, 0.27, turn);\\r
        float shoulder = max(1.0 - within / (size * band), 0.0);\\r
        float roll = shoulder * shoulder;\\r
        // The outermost rays curve back toward the optical centre instead\\r
        // of continuing in a straight line along the capsule normal.\\r
        vec2 radial = (p - f.c) / max(length(p - f.c), 1.0);\\r
        vec2 ray = mix(f.n, radial, 0.54 * roll);\\r
        lensShift = -ray * size * mix(0.061, 0.134, turn) * roll;\\r
        // Fan out along the arc as well as across it. A stroke running\\r
        // straight into the edge still splits as it wraps around the lens.\\r
        vec2 tangent = vec2(f.n.y, -f.n.x);\\r
        vec2 axis = tangent * (1.0 - 2.0 * smoothstep(0.1, 0.68, abs(f.n.y))) + 0.55 * f.n;\\r
        float spread = mix(0.022, 0.044, turn) * shoulder * (0.25 + 0.75 * shoulder);\\r
        labelSpread = axis * (size * spread * lift);\\r
        barEdge = 1.0 - smoothstep(0.0, 0.235 * size, within);\\r
        splitAxis = mix(f.n, tangent + f.n * dot(f.n, uLight), lift);\\r
        dispersion = size * barEdge * (0.004 + mix(0.022, 0.032, uOptics.x) * turn);\\r
      }\\r
      vec2 shift = thumb ? thumbRefraction(f.n, within, size, lift, toggle) : lensShift * lift;\\r
      split = dispersion * lift;\\r
      image = f.magnify == 1.0 ? p : f.c + (p - f.c) / max(f.magnify, 1e-3);\\r
      at = image + shift;\\r
      taps = !tab && !thumb && abs(split) > 0.10 * uPixel ? 3 : 1;\\r
    }\\r
  }\\r
\\r
  // At the shoulder the background passes around the lens while the nearer\\r
  // label curls inward.\\r
  vec2 groundPos = at;\\r
  float groundSpread = 0.0;\\r
  if (tab && taps > 0) {\\r
    at = tabContent(p, f.n, within, size, lift, f.c, f.magnify);\\r
    groundPos = tabRay(p, f.n, within, size, lift, groundSpread);\\r
    groundSpread *= lift;\\r
  } else if (!thumb && taps > 0) {\\r
    float bend = barEdge * (0.055 - 0.061 * barEdge);\\r
    groundPos = mix(at, mix(image, p, barEdge) + f.n * (bend * size), lift);\\r
    groundSpread = barEdge * size * 0.039 * lift;\\r
  }\\r
  vec4 under = vec4(0.0);\\r
  vec3 seen = vec3(0.0);\\r
  int firstStep = cover < 1.0 ? -1 : 0;\\r
  for (int ch = firstStep; ch < taps; ch += 1) {\\r
    float fringe = taps == 3 ? float(ch - 1) * split : 0.0;\\r
    vec2 base = ch < 0 ? p : groundPos + splitAxis * fringe;\\r
    vec4 ground = groundAt(base, ch < 0 || thumb, ch < 0 ? 0.0 : groundSpread, tab && ch >= 0 ? lift : 0.0);\\r
    if (ch < 0) {\\r
      under = ground;\\r
    } else {\\r
      vec3 g = ground.rgb;\\r
      if (ground.a < 1.0) g += lensBackdrop(base, f.n, tab ? lift : 0.0) * (1.0 - ground.a);\\r
      if (taps == 1) seen = g;\\r
      else if (!thumb) {\\r
        // Overlap the three existing rays so a bright detail beyond the\\r
        // bar cannot break up into isolated red, green and blue pixels.\\r
        vec3 weight = ch == 0 ? vec3(0.64, 0.18, 0.04)\\r
                    : ch == 1 ? vec3(0.32, 0.64, 0.32) : vec3(0.04, 0.18, 0.64);\\r
        seen += g * weight;\\r
      } else if (ch == 0) seen.r = g.r;\\r
      else if (ch == 1) seen.g = g.g;\\r
      else seen.b = g.b;\\r
    }\\r
  }\\r
\\r
  vec4 result = vec4(under.rgb * (1.0 - shade), under.a + shade * (1.0 - under.a));\\r
  if (cover <= 0.0) return result;\\r
\\r
  if (!thumb && uLabeled > 0 && taps > 0) seen = lensLabels(seen, at, labelSpread);\\r
\\r
  // A thumb's tint is its paint (a white knob at rest), so it covers rather than colors.\\r
  if (f.tint.a > 0.0) seen = mix(seen, f.tint.rgb, f.tint.a);\\r
  seen += (1.0 - seen) * f.light * (uOptics.x > 0.5 ? 0.18 : 0.3);\\r
#ifndef GLASS_BAR\\r
  if (thumb) seen = thumbFace(seen, f.n, within / halfMin, toggle);\\r
  if (toggle && within < 1.2 + uPixel) {\\r
    // Sample the local backdrop separately from the transmitted image. A\\r
    // pixel-integrated bevel keeps the tint stable at fractional positions.\\r
    float rawBevel = rimCoverage(-f.d, 1.2);\\r
    if (rawBevel > 0.0) {\\r
      float bevel = rawBevel / max(coverage(f.d), 1e-4);\\r
      // Interpolate the light caught by the two shoulders along the flatter\\r
      // edge. Follow the local color again as the rim turns around each end.\\r
      float reach = max(0.28 * size * abs(f.n.y), uPixel);\\r
      float x = p.x - f.c.x;\\r
      float y = p.y - f.n.y * (0.135 * size);\\r
      vec3 left = sharpAt(vec2(min(p.x, f.c.x - reach), y));\\r
      vec3 right = sharpAt(vec2(max(p.x, f.c.x + reach), y));\\r
      vec3 reflected = mix(left, right, smoothstep(-reach, reach, x));\\r
      seen = mix(seen, reflected, bevel * abs(f.n.y) * lift);\\r
    }\\r
  }\\r
#endif\\r
  if (tab) return vec4(seen * cover, cover) + result * (1.0 - cover);\\r
#ifndef GLASS_BAR\\r
  if (thumb) return vec4(finishThumb(seen, f.n, f.d, toggle) * cover, cover) + result * (1.0 - cover);\\r
#endif\\r
  seen = finish(seen, f.n, f.d);\\r
  // Shade the curved shoulder, leaving the flat centre and its labels clear.\\r
  seen *= 1.0 - barEdge * lift * mix(0.05, 0.075, uOptics.x);\\r
  float shown = smoothstep(0.0, 0.35, lift);\\r
  if (shown > 0.0) {\\r
    float rawRim = rimCoverage(-f.d, uPixel * 0.9);\\r
    float rawInner = rimCoverage(-f.d - uPixel, uPixel * 0.9);\\r
    if (rawRim > 0.0 || rawInner > 0.0) {\\r
      float invCover = 1.0 / max(coverage(f.d), 1e-4);\\r
      if (rawRim > 0.0) {\\r
        float catchLight = 0.55 + 0.45 * abs(dot(f.n, uLight.xy));\\r
        float glint = clamp(rawRim * invCover * catchLight * shown, 0.0, 1.0);\\r
        seen += (1.0 - seen) * glint * (uOptics.x > 0.5 ? 0.22 : 0.45);\\r
      }\\r
      if (rawInner > 0.0) {\\r
        seen *= 1.0 - rawInner * invCover * shown * (uOptics.x > 0.5 ? 0.23 : 0.15);\\r
      }\\r
    }\\r
  }\\r
  return vec4(seen * cover, cover) + result * (1.0 - cover);\\r
}\\r
#endif\\r
\\r
void main() {\\r
  vec2 p = gl_FragCoord.xy * uFragToLocal.xy + uFragToLocal.zw;\\r
#if defined(GLASS_SHADOW)\\r
  // The strips are outside every body. Keep the unshifted local position\\r
  // live as in groundAt: folding the shadow offset into uFragToLocal changes\\r
  // rounding on Metal, enough to flip an alpha byte at fractional scales.\\r
  bool outside = any(greaterThan(abs(p - uBox[0].xy), uBox[0].zw));\\r
  float dark = outside && uParams.z > 0.0 ? uParams.z * shadowAt(p) : 0.0;\\r
  if (uCast > 0.5) dark = castAt(p);\\r
  vec4 color = vec4(0.0, 0.0, 0.0, dark);\\r
#elif defined(GLASS_COMPACT_BAR)\\r
  // Keep a single ground evaluation and label read, even at the tab bevel.\\r
  vec2 sampleAt = p;\\r
  lensLabelAt = p;\\r
  float spread = 0.0;\\r
  float tabLift = 0.0;\\r
  float cover = 0.0;\\r
  float shade = 0.0;\\r
  vec2 n = vec2(0.0, -1.0);\\r
  float d = 1e6;\\r
  if (uLensEnd == 2) {\\r
    vec2 h = uBox[1].zw;\\r
    float radius = min(h.x, h.y);\\r
    d = cornerDistance(shapeCorner(1, p), uOptics.y, n);\\r
    cover = coverage(d) * uShape[1].z;\\r
    lensSelection = cover;\\r
    float lift = uShape[1].x;\\r
    float band = max(1.0, uBox[1].w * 0.45);\\r
    float shoulder = 1.0 - smoothstep(0.0, band, -d);\\r
    vec2 center = uBox[1].xy;\\r
    vec2 image = center + (p - center) / max(uShape[1].y, 1e-3);\\r
    sampleAt = mix(p, image - n * (shoulder * lift * band * 0.24), cover);\\r
    lensLabelAt = sampleAt;\\r
    if (uLensKind == 3 && cover > 0.0) {\\r
      float size = max(2.0 * radius, 1.0);\\r
      float within = max(-d, 0.0);\\r
      vec2 ray = tabRay(p, n, within, size, lift, spread);\\r
      lensLabelAt = mix(p, tabContent(p, n, within, size, lift, center, uShape[1].y), cover);\\r
      tabLift = lift * cover;\\r
      sampleAt = mix(p, ray, cover);\\r
      spread *= tabLift;\\r
    }\\r
    shade = (1.0 - cover) * lift * uShape[1].z * 0.14 * (1.0 - smoothstep(0.0, band, d));\\r
  }\\r
  vec4 color = groundAt(sampleAt, true, spread, tabLift);\\r
  color = vec4(color.rgb * (1.0 - shade), color.a + (1.0 - color.a) * shade);\\r
  if (cover > 0.0) {\\r
    vec3 seen = color.rgb;\\r
    if (color.a < 1.0) seen += lensBackdrop(sampleAt, n, tabLift) * (1.0 - color.a);\\r
    if (uLensKind != 3) {\\r
      seen = finish(seen, n, d);\\r
      seen += (1.0 - seen) * rimCoverage(-d, uPixel) * 0.36;\\r
    }\\r
    color = mix(color, vec4(seen, 1.0), cover);\\r
  }\\r
#elif defined(GLASS_SLIDER) || defined(GLASS_SWITCH)\\r
  vec4 color = composeThumb(p);\\r
#elif defined(GLASS_BAR) || defined(GLASS_EXTENDED)\\r
  vec4 color = composeWithLens(p);\\r
#else\\r
  vec4 color = groundAt(p, true, 0.0, 0.0);\\r
#endif\\r
#if !defined(GLASS_SHADOW) && !defined(GLASS_SLIDER) && !defined(GLASS_SWITCH)\\r
  // The shadow only fills what the face and the outline leave open, as if it lay behind them.\\r
  // So it can be taken out of the whole again, also after a lens has refracted it.\\r
  if (uCast > 0.5 && color.a < 1.0)\\r
    color.a = max(0.0, 1.0 - (1.0 - color.a) / max(1.0 - castAt(p), 1e-3));\\r
#endif\\r
  outColor = color * uOpacity;\\r
}\\r
\`,Ie=\`float gaussianEdge(float x) {\\r
  float a = abs(x) * 0.70710678;\\r
  float t = 1.0 + a * (0.278393 + a * (0.230389 + a * (0.000972 + a * 0.078108)));\\r
  float t2 = t * t;\\r
  float e = 1.0 - 1.0 / (t2 * t2);\\r
  return 0.5 * (1.0 + sign(x) * e);\\r
}\\r
\\r
const vec3 LUMA = vec3(0.2126, 0.7152, 0.0722);\\r
\\r
vec3 sharpAt(vec2 local) {\\r
  return textureLod(uBackdrop, local * uLocalToBackdrop.xy + uLocalToBackdrop.zw, 0.0).rgb;\\r
}\\r
\\r
// The light comes from straight above (y is down); specular glass turns the same highlights to\\r
// \\\`uLight\\\`, so they slide around the rim toward the pointer and stay exactly as subtle.\\r
const vec2 LIGHT_AXIS = vec2(0.0, -1.0);\\r
const float BEVEL = 1.2;\\r
const float SHADE_DEPTH = 18.0;\\r
const float SHEEN_DEPTH = 6.0;\\r
const float SHADE = 0.019;\\r
const float HAIRLINE_WIDTH = 0.85;\\r
\\r
// The lighting on the face: a faint shade inside the lit edge and along the flanks, a sheen\\r
// screen-blended just inside the top and bottom, and two thin specular rims on the bevel.\\r
vec3 finish(vec3 seen, vec2 n, float d) {\\r
  if (d > -SHADE_DEPTH) {\\r
    float within = max(-d, 0.0);\\r
    float facing = dot(n, uLight.xy);\\r
    float alignment = abs(facing);\\r
    float flank = 1.0 - alignment;\\r
    float bump = within < 7.0 ? smoothstep(0.0, 7.0, within) : (1.0 - smoothstep(7.0, SHADE_DEPTH, within));\\r
    float flankBand = within < 5.0 ? 1.0 : (within >= 17.0 ? 0.0 : 1.0 - smoothstep(5.0, 17.0, within));\\r
    seen *= 1.0 - (SHADE * max(facing, 0.0) * bump + SHADE * flank * flankBand);\\r
    // The caller multiplies by face coverage. Keep the highlight's weight relative to\\r
    // the covered part of the pixel. 0.85 gives the same area as the old cos^3 bevel.\\r
    float rawBevel = rimCoverage(-d, 0.85 * BEVEL);\\r
    if (within < SHEEN_DEPTH || rawBevel > 0.0) {\\r
      // Only one of the opposing lights contributes at a time.\\r
      float shine = alignment * alignment * alignment;\\r
      if (within < SHEEN_DEPTH) {\\r
        float sheen = uLighting.y * shine * (1.0 - within * (1.0 / SHEEN_DEPTH));\\r
        seen += (1.0 - seen) * sheen;\\r
      }\\r
      if (rawBevel > 0.0) {\\r
        float bevel = rawBevel / max(coverage(d), 1e-4);\\r
        seen = min(seen + uLighting.x * shine * bevel, vec3(1.0));\\r
      }\\r
    }\\r
  }\\r
  return seen;\\r
}\\r
\\r
// Darken only the part of the pixel occupied by the outer hairline. Bound the opacity\\r
// before weighting it, so shades near black cannot turn a sliver into a solid dot.\\r
float hairline(vec2 p, vec2 n, float d) {\\r
  float dark = 0.0;\\r
  if (uLighting.z > 0.0) {\\r
    float band = rimCoverage(d, HAIRLINE_WIDTH);\\r
    if (band > 0.0) {\\r
      float flank = 1.0 - abs(dot(n, LIGHT_AXIS));\\r
      float strength = uLighting.z * mix(uLighting.w, 1.0, flank);\\r
      float luma = dot(sharpAt(p), LUMA);\\r
      dark = band * min(strength / max(luma, 0.35), 0.9);\\r
    }\\r
  }\\r
  return dark;\\r
}\\r
\\r
float thumbHairline(vec2 p, vec2 n, float d) {\\r
  return min((1.45 + 0.6 * abs(n.y)) * hairline(p, n, d), 0.95);\\r
}\\r
\\r
#if defined(GLASS_SLIDER) || defined(GLASS_SWITCH) || defined(GLASS_EXTENDED) || defined(GLASS_TAB_DISPERSION)\\r
// On a thumb the whole face catches light. Keep saturated fills vivid through\\r
// the glass, with a soft band of shade under the lit shoulder and at the ends.\\r
vec3 thumbFace(vec3 seen, vec2 n, float depth, bool toggle) {\\r
  float facing = dot(n, uLight);\\r
  float flank = 1.0 - abs(facing);\\r
  float shoulder = depth < 0.5 ? smoothstep(0.0, 0.5, depth) : (1.0 - smoothstep(0.5, 0.94, depth));\\r
  float shade = max(facing, 0.0) * shoulder;\\r
  float ends = flank * (1.0 - smoothstep(0.16, 0.56, depth));\\r
  vec3 chroma = seen - dot(seen, LUMA);\\r
  seen = mix(seen, vec3(1.0), 0.1) + 0.1 * chroma;\\r
  float shoulderShade = toggle ? 0.16 : 0.05;\\r
  if (toggle) {\\r
    // Let dark backdrops keep their reflected light between the rail and rim.\\r
    shade *= smoothstep(0.08, 0.26, dot(seen, LUMA));\\r
    ends *= 1.35;\\r
  }\\r
  seen = min(seen, vec3(1.0)) * (1.0 - shoulderShade * shade - mix(0.07, 0.145, uOptics.x) * ends);\\r
  return max(seen - 0.032 * shade, vec3(0.0));\\r
}\\r
\\r
vec3 finishThumb(vec3 seen, vec2 n, float d, bool toggle) {\\r
  seen = finish(seen, n, d);\\r
  float rawRim = rimCoverage(-d, uPixel * 0.9);\\r
  if (rawRim > 0.0) {\\r
    float rim = rawRim / max(coverage(d), 1e-4);\\r
    seen *= 1.0 - rim * mix(0.16, (toggle ? 0.4 : 0.07) * (1.0 - abs(n.y)), uOptics.x);\\r
  }\\r
  return seen;\\r
}\\r
\\r
#endif\\r
\`,Le=\`#version 300 es\\r
precision highp float;\\r
\\r
// The input is the premultiplied bar seen through a lifted tab or segment.\\r
// Only the transmitted image disperses. Reflections sit on the glass surface.\\r
uniform sampler2D uBar;\\r
uniform sampler2D uBackdrop;\\r
uniform vec4 uFragToLocal;\\r
uniform vec4 uLocalToBackdrop;\\r
uniform vec2 uOrigin;\\r
uniform vec4 uBox; // centre, half extents in local points\\r
uniform vec4 uRadii;\\r
uniform vec4 uSplits;\\r
uniform float uSmoothing;\\r
uniform vec2 uLight;\\r
uniform vec4 uLighting;\\r
uniform vec4 uOptics;\\r
uniform bool uSegment;\\r
uniform float uLift;\\r
uniform float uOpacity;\\r
uniform float uPixel;\\r
// The shadow the bar casts, and its body, when that has a canvas of its own: alpha (0: it hasn't)\\r
uniform float uCast;\\r
uniform vec4 uShadow;\\r
uniform vec4 uCastBox;\\r
uniform vec4 uCastRadii;\\r
uniform vec4 uCastSplits;\\r
uniform float uCastSmoothing;\\r
out vec4 outColor;\\r
\\r
#include "corners.glsl"\\r
#include "lighting.glsl"\\r
\\r
vec3 readLayer(vec2 uv, vec2 background) {\\r
  vec4 glass = textureLod(uBar, uv, 0.0);\\r
  // A ray leaving the bar lands on the page, including any text outside it.\\r
  if (glass.a < 1.0) glass.rgb += (1.0 - glass.a) * textureLod(uBackdrop, background, 0.0).rgb;\\r
  return glass.rgb;\\r
}\\r
\\r
void main() {\\r
  vec2 texel = gl_FragCoord.xy - uOrigin;\\r
  vec4 base = texelFetch(uBar, ivec2(texel), 0);\\r
  vec2 p = gl_FragCoord.xy * uFragToLocal.xy + uFragToLocal.zw;\\r
  // Follow the same continuous shoulders as the refracted selection, even mid-stretch.\\r
  float radius = min(uBox.z, uBox.w);\\r
  vec2 outLens = abs(p - uBox.xy) - uBox.zw;\\r
  float depth = -max(outLens.x, outLens.y);\\r
  vec2 n = vec2(0.0);\\r
  // Most of the bar is outside the lens even before rounding its corners.\\r
  if (depth > -HAIRLINE_WIDTH - uPixel) {\\r
    Corner lens = cornerOf(p, uBox, uRadii, uSplits, uSmoothing);\\r
    depth = -cornerDistance(lens, 0.0, n);\\r
  }\\r
  const float spectralDepth = 0.4;\\r
  const float band = 14.0;\\r
  if (depth > 0.0 && depth < band) {\\r
    // Rotate the sampling axis 15 degrees before exchanging x and y.\\r
    // Across the top the red image trails to the right, along the left\\r
    // side it trails down. The order reverses at the opposite edge.\\r
    vec2 axis = mat2(-0.258819, 0.965926, 0.965926, 0.258819) * n;\\r
    // At full lift the outer samples reach 1/19 of the lens diameter.\\r
    vec2 stepLocal = axis * (2.0 * radius * uLift * (1.0 / 57.0));\\r
    vec2 invSize = 1.0 / vec2(textureSize(uBar, 0));\\r
    vec2 uv = texel * invSize;\\r
    vec2 stepUV = stepLocal * invSize / uFragToLocal.xy;\\r
    vec2 bg = p * uLocalToBackdrop.xy + uLocalToBackdrop.zw;\\r
    vec2 stepBG = stepLocal * uLocalToBackdrop.xy;\\r
\\r
    // Seven equally spaced images with triangular spectral responses.\\r
    // Reuse the centre read. Both sides contribute to green; the outermost pair has 0 green weight.\\r
    vec3 w1 = readLayer(uv + stepUV, bg + stepBG);\\r
    vec3 c1 = readLayer(uv - stepUV, bg - stepBG);\\r
    vec3 w2 = readLayer(uv + 2.0 * stepUV, bg + 2.0 * stepBG);\\r
    vec3 c2 = readLayer(uv - 2.0 * stepUV, bg - 2.0 * stepBG);\\r
    vec3 w3 = readLayer(uv + 3.0 * stepUV, bg + 3.0 * stepBG);\\r
    vec3 c3 = readLayer(uv - 3.0 * stepUV, bg - 3.0 * stepBG);\\r
    vec3 sum = vec3(\\r
      w1.r + 2.0 * w2.r + 3.0 * w3.r,\\r
      3.0 * base.g + 2.0 * (w1.g + c1.g) + (w2.g + c2.g),\\r
      c1.b + 2.0 * c2.b + 3.0 * c3.b\\r
    );\\r
    // UiUi's control foreground fades across a fixed 14-point edge band.\\r
    float falloff = depth * (1.0 / band);\\r
    float weight = (1.0 - falloff) * smoothstep(0.0, uPixel, depth);\\r
    base.rgb = mix(base.rgb, base.a * sum * vec3(1.0 / 6.0, 1.0 / 9.0, 1.0 / 6.0), weight * uLift);\\r
  }\\r
  // Tabs keep the transmitted colours. Only the segment takes the thumb's face tint.\\r
  vec2 fade = uSegment ? vec2(0.24, 0.65) : vec2(0.16, spectralDepth);\\r
  if (depth > -HAIRLINE_WIDTH - uPixel && depth < radius * fade.y) {\\r
    float face = coverage(-depth);\\r
    float t = max(depth, 0.0) / max(radius, 1.0);\\r
    if (face > 0.0) {\\r
      vec3 seen = base.rgb / max(base.a, 1e-4);\\r
      vec3 lit = uSegment ? thumbFace(seen, n, t, false) : seen;\\r
      lit = finishThumb(lit, n, -depth, false);\\r
      float weight = face * uLift * (1.0 - smoothstep(fade.x, fade.y, t));\\r
      base.rgb = mix(base.rgb, base.a * lit, weight);\\r
    }\\r
    if (face < 1.0) {\\r
      float edge = thumbHairline(p, n, -depth) * (1.0 - face) * uLift;\\r
      base = mix(base, vec4(0.0, 0.0, 0.0, 1.0), edge);\\r
    }\\r
  }\\r
  // As in glass.frag: rays through the lens saw the shadow, but it is drawn on another canvas.\\r
  if (uCast > 0.0 && base.a < 1.0) {\\r
    vec2 sp = p - uShadow.xy;\\r
    float reach = uShadow.w + (uShadow.z > 0.0 ? 4.5 * uShadow.z : 0.8 * uPixel);\\r
    vec2 so = abs(sp - uCastBox.xy) - uCastBox.zw;\\r
    if (max(so.x, so.y) <= reach) {\\r
      Corner body = cornerOf(sp, uCastBox, uCastRadii, uCastSplits, uCastSmoothing);\\r
      float d = cornerDistanceOnly(body) - uShadow.w;\\r
      float shade = uShadow.z > 0.0 ? 1.0 - gaussianEdge(d / uShadow.z) : coverage(d);\\r
      base.a = max(0.0, 1.0 - (1.0 - base.a) / max(1.0 - uCast * shade, 1e-3));\\r
    }\\r
  }\\r
  outColor = base * uOpacity;\\r
}\\r
\`;let Re=/* @__PURE__ */ \`uFragToLocal.uLocalToBackdrop.uLocalToFrost.uPixel.uBackdrop.uFrost.uFrosted.uInvFrostGamma.uLabels.uLabeled.uLabelMap.uSelectionColor.uBodyEnd.uInterior.uBodyBounds.uLensEnd.uLensKind.uLensExpansion.uPillEnd.uBox.uRadii.uSplits.uShape.uShapeTint.uShapeLight.uSmoothing.uOptics.uParams.uFace.uLighting.uSharp.uLight.uTint.uShadow.uCast.uCastBox.uCastRadii.uCastSplits.uCastSmoothing.uOpacity.uBar.uOrigin.uSegment.uLift\`.split(\`.\`),ze=[0];function Be(e){let t=e.shapes.length===1?e.shapes[0]:void 0;if(t&&t.role===\`body\`&&Ve(t))return{shapes:e.shapes,bodyEnd:1,lensEnd:1,merge:ze};let n=[],r=0,i=0;for(let t of e.shapes)t.role===\`body\`&&Ve(t)&&(r+=1,n.length<8&&n.push(t));for(let t of e.shapes)t.role!==\`lens\`&&t.role!==\`thumb\`&&t.role!==\`slider\`||!Ve(t)||(i+=1,n.length<8&&n.push(t));for(let t of e.shapes)t.role===\`pill\`&&Ve(t)&&n.length<8&&n.push(t);let a=Math.min(r,8),o=Math.min(r+i,8);return{shapes:n,bodyEnd:a,lensEnd:o,merge:n.map((e,t)=>{let r=t<a?0:t<o?a:o,i=0;for(let a=r;a<t;a+=1){let t=n[a];t&&(i=Math.max(i,He(t,e)))}return i})}}function Ve(e){return e.alpha>0&&e.rect.width>0&&e.rect.height>0}function He(e,t){let n=Math.min(e.merge,t.merge,96);if(n<=0)return 0;let r=7.33*n/24,i=Math.abs(e.rect.x+e.rect.width/2-(t.rect.x+t.rect.width/2))-(e.rect.width+t.rect.width)/2,a=Math.abs(e.rect.y+e.rect.height/2-(t.rect.y+t.rect.height/2))-(e.rect.height+t.rect.height)/2,o=Math.max(i,a);if(e.taperMerge&&t.taperMerge&&o>0){let e=r*.8;if(o<e)return 2*o+n*(1-o/e)**2;let t=Math.max(0,(r-o)/(r-e));return 2*e*t*t*(3-2*t)}let s=Math.min(1,Math.max(0,(r-o)/r));return n*s*s*(3-2*s)}function Ue(t){let n=D;for(let r of t.shapes){let t=r.rect,i=e(r);n=k(n,P(t.x-i,t.y-i,t.width+2*i,t.height+2*i))}let r=We(t);return r>0?N(n,r):n}function We(e){let t=0;for(let n=1;n<e.bodyEnd;n+=1){let r=e.merge[n]??0;r>t&&(t+=(r-t)**2/(4*r))}return t}function Ge(e){let t=[];for(let n of e)n===\`thumb\`?t.push(3,2):n===\`lens\`&&t.push(4,1,8);return t.push(5,1,6,9),[...new Set(t)]}let Ke=[{name:\`glass single\`,macro:\`GLASS_SINGLE\`},{name:\`glass pills\`,macro:\`GLASS_PILLS\`},{name:\`glass slider\`,macro:\`GLASS_SLIDER\`},{name:\`glass switch\`,macro:\`GLASS_SWITCH\`},{name:\`glass bar\`,macro:\`GLASS_BAR\`},{name:\`glass multi\`,macro:\`GLASS_MULTI\`},{name:\`glass extended\`,macro:\`GLASS_EXTENDED\`},{name:\`glass compact bar\`,macro:\`GLASS_COMPACT_BAR\`},{name:\`tab dispersion\`,macro:\`GLASS_TAB_DISPERSION\`,source:Le},{name:\`glass shadow\`,macro:\`GLASS_SHADOW\`}],qe=Ke.map(({macro:e,source:t=Fe})=>t.replace(/^(#version 300 es\\r?\\n)/,\`$1#define \${e}\\n#define REFLECTION_REACH \${60 .toFixed(1)}\\n\`).replace(\`#include "corners.glsl"\`,Pe).replace(\`#include "lighting.glsl"\`,Ie));function Je(e){let t=e.shapes.length,n=e.bodyEnd,r=e.lensEnd-n,i=t-e.lensEnd;if(r===0&&i===0)return n===1?0:5;if(n===1&&r===0&&i>0)return 1;if(n===0&&r===1&&i===0){let t=e.shapes[0]?.role;if(t===\`slider\`)return 2;if(t===\`thumb\`)return 3}return n===1&&r===1&&e.shapes[1]?.role===\`lens\`?4:6}function Ye(e){return e.appearance===\`dark\`?.8:1.4}let Xe=5e5;function Ze(e){let{set:t}=e,[n,r,i,a]=e.scissor,o=(i-n)*(a-r);if(o<Xe||!t.bodyEnd||t.lensEnd!==t.bodyEnd||!e.surface.material.shadow?.blur||e.cast)return null;let s=D,c=2+2*e.pixel;for(let e=0;e<t.bodyEnd;e+=1){let n=t.shapes[e];if(n.alpha<1)return null;let r=n.rect;s=k(s,P(r.x,r.y,r.width,r.height)),c+=(t.merge[e]??0)/4}let[l,u,d,f]=e.fragToLocal;if(!(l>0)||!u)return null;let[p,m,h,g]=N(s,c),_=Math.max(n,Math.floor((p-d)/l)),v=Math.max(r,Math.floor(((u<0?g:m)-f)/u)),y=Math.min(i,Math.ceil((h-d)/l)),b=Math.min(a,Math.ceil(((u<0?m:g)-f)/u));return _>=y||v>=b||o-(y-_)*(b-v)<Xe?null:[_,v,y,b]}function Qe(){return{box:(/* @__PURE__ */ new Float32Array(32)).fill(NaN),radii:(/* @__PURE__ */ new Float32Array(32)).fill(NaN),splits:(/* @__PURE__ */ new Float32Array(32)).fill(NaN),shape:(/* @__PURE__ */ new Float32Array(32)).fill(NaN),tint:(/* @__PURE__ */ new Float32Array(32)).fill(NaN),light:(/* @__PURE__ */ new Float32Array(8)).fill(NaN),smoothing:(/* @__PURE__ */ new Float32Array(8)).fill(NaN),bodyEnd:NaN}}function B(e,t,n){for(let r=0;r<n;r+=1)if(!Object.is(e[r],t[r])){for(;r<n;r+=1)e[r]=t[r];return!0}return!1}var $e=class{gl;programs=Array.from({length:10},()=>null);pending=Array.from({length:10},()=>null);failed=Array.from({length:10},()=>null);box=/* @__PURE__ */ new Float32Array(32);radii=/* @__PURE__ */ new Float32Array(32);splits=/* @__PURE__ */ new Float32Array(32);shape=/* @__PURE__ */ new Float32Array(32);tint=/* @__PURE__ */ new Float32Array(32);light=/* @__PURE__ */ new Float32Array(8);smoothing=/* @__PURE__ */ new Float32Array(8);tabScissor=[0,0,0,0];tabFragToLocal=[0,0,0,0];empty;bar=null;parallel;completion;static begin(e){return et(e,0)}constructor(e,t){this.gl=e,this.completion=l(e),this.parallel=this.completion!==null,this.programs[0]=this.finish(t??et(e,0)),this.empty=e.createTexture(),r(e).texture(0,this.empty),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,/* @__PURE__ */ new Uint8Array(4))}finish(e){let t=this.gl,n=c(t,e),i=p(t,n,Re);return r(t).use(n),i.uBackdrop&&t.uniform1i(i.uBackdrop,0),i.uFrost&&t.uniform1i(i.uFrost,1),i.uLabels&&t.uniform1i(i.uLabels,2),i.uBar&&t.uniform1i(i.uBar,3),{program:n,u:i,held:Qe()}}prepare(e,t=!1){t&&this.begin(9),this.begin(this.variant(e)),e.shapes[e.bodyEnd]?.selectionLens&&this.begin(8)}warmNext(e){if(this.gl.isContextLost())return!1;for(let t of e){let e=this.resolve(t);if(!(this.programs[e]||this.pending[e]||this.failed[e]))return this.begin(e),this.parallel||this.settle(),!0}return!1}settle(){let e=!1;for(let t=0;t<10;t+=1){let n=this.pending[t];if(n){if(!u(this.gl,n,this.completion))e=!0;else{this.pending[t]=null;try{this.programs[t]=this.finish(n)}catch(e){this.failed[t]=[e]}}}}return e}isLinked(e){return this.programs[this.resolve(e)]!==null}begin(e){!this.programs[e]&&!this.pending[e]&&(this.pending[e]=et(this.gl,e))}resolve(e){return!this.parallel&&(e===1||e===4)?7:e}variant(e){return this.resolve(Je(e))}programFor(e){let t=this.programs[e];if(t)return t;let n=this.failed[e];if(n)throw n[0];let r=this.programs[6],i=this.pending[e];return e!==8&&e!==9&&r&&this.parallel&&(!i||!u(this.gl,i,this.completion))?(this.begin(e),r):(this.pending[e]=null,t=this.finish(i??et(this.gl,e)),this.programs[e]=t,t)}draw(e){let[t,n,r,i]=e.scissor;if(r<=t||i<=n)return;let a=e.set.lensEnd===e.set.bodyEnd+1?e.set.shapes[e.set.bodyEnd]:null;if(a?.selectionLens&&a.lift>0&&a.alpha>0)this.drawTab(e,a);else{let t=this.programs[9],n=t&&Ze(e);t&&n?(this.drawGlass({...e,scissor:n}),this.drawGlass(e,t,n)):this.drawGlass(e)}}drawCast(e){let[t,n,r,i]=e.scissor;r<=t||i<=n||this.drawGlass({...e,cast:!0},this.programFor(9))}drawTab(e,t){let n=this.gl,[i,a,o,s]=e.scissor,[c,l,u,d]=e.fragToLocal,f=t.rect,p=Math.min(t.lift,1),g=f.x+f.width/2,v=f.y+f.height/2,y=(g-u)/c,b=(v-d)/l,x=f.width/(2*Math.abs(c)),S=f.height/(2*Math.abs(l)),C=Math.min(f.width,f.height)*p/19,w=Math.ceil(C/Math.abs(c))+1,T=Math.ceil(C/Math.abs(l))+1;if(y+x+w<=i||y-x-w>=o||b+S+T<=a||b-S-T>=s)return this.drawGlass(e);let E=Math.min(i,Math.max(i-w,Math.floor(y-x)-w)),D=Math.min(a,Math.max(a-T,Math.floor(b-S)-T)),O=Math.max(o,Math.min(o+w,Math.ceil(y+x)+w))-E,k=Math.max(s,Math.min(s+T,Math.ceil(b+S)+T))-D;if(!this.bar||this.bar.width<O||this.bar.height<k){let e=Math.max(this.bar?.width??0,Math.ceil(O/64)*64),t=Math.max(this.bar?.height??0,Math.ceil(k/64)*64);h(n,this.bar),this.bar=m(n,e,t)}let A=this.tabScissor;A[0]=0,A[1]=0,A[2]=O,A[3]=k;let j=this.tabFragToLocal;j[0]=c,j[1]=l,j[2]=u+E*c,j[3]=d+D*l;let M=r(n);M.framebuffer(this.bar.framebuffer),_(n),this.drawGlass({...e,framebuffer:this.bar.framebuffer,targetWidth:this.bar.width,targetHeight:this.bar.height,scissor:A,fragToLocal:j,blend:!1,opacity:1,cast:!1});let N=this.programFor(8);this.bind(e,N),M.texture(3,this.bar.texture),M.uniform2f(N.u.uOrigin,E,D);let P=e.set.bodyEnd;N.u.uBox&&n.uniform4fv(N.u.uBox,this.box,P*4,4),N.u.uRadii&&n.uniform4fv(N.u.uRadii,this.radii,P*4,4),N.u.uSplits&&n.uniform4fv(N.u.uSplits,this.splits,P*4,4),N.u.uSmoothing&&n.uniform1fv(N.u.uSmoothing,this.smoothing,P,1),this.setLighting(N.u,e.surface.material),M.uniform1i(N.u.uSegment,+(t.selectionLens===\`segment\`)),M.uniform1f(N.u.uLift,p);let F=e.cast&&P>0?e.surface.material.shadow:null;M.uniform1f(N.u.uCast,F?F.color[3]*this.shape[2]:0),F&&(this.setShadow(N.u,F),N.u.uCastBox&&n.uniform4fv(N.u.uCastBox,this.box,0,4),N.u.uCastRadii&&n.uniform4fv(N.u.uCastRadii,this.radii,0,4),N.u.uCastSplits&&n.uniform4fv(N.u.uCastSplits,this.splits,0,4),M.uniform1f(N.u.uCastSmoothing,this.smoothing[0])),M.uniform1f(N.u.uOpacity,Math.min(1,Math.max(0,e.opacity))),n.drawArrays(n.TRIANGLES,0,3)}setShadow(e,t){r(this.gl).uniform4f(e.uShadow,t?.x??0,t?.y??0,(t?.blur??0)/2,t?.spread??0)}setLighting(e,t){let n=r(this.gl);n.uniform4f(e.uOptics,+(t.appearance===\`dark\`),Math.max(0,t.bezel),Math.max(0,t.pull),t.falloff===0?0:Math.max(.5,t.falloff));let i=t.lightAngle??null;n.uniform2f(e.uLight,i===null?0:Math.cos(i),i===null?-1:Math.sin(i)),n.uniform4f(e.uLighting,t.shine,t.sheen,t.hairline,t.hairlineCap)}bind(e,t){let{surface:n}=e,{program:i,u:a}=t,[o,s,c,l]=e.scissor,u=r(this.gl);u.framebuffer(e.framebuffer),u.viewport(0,0,e.targetWidth,e.targetHeight),(e.cast||t!==this.programs[9])&&u.scissor(o,s,c-o,l-s),u.blend(e.blend),u.use(i);let d=(n.size.width>0?n.screen.width/n.size.width:1)||1,f=(n.size.height>0?n.screen.height/n.size.height:1)||1,p=n.screen.x,m=n.screen.y;u.uniform4f(a.uFragToLocal,e.fragToLocal[0],e.fragToLocal[1],e.fragToLocal[2],e.fragToLocal[3]);let h=e.viewport.width,g=e.viewport.height;if(a.uLocalToBackdrop&&u.uniform4f(a.uLocalToBackdrop,d/h,f/g,p/h,m/g),e.frost&&a.uLocalToFrost){let[t,n]=e.frost.uvScale;u.uniform4f(a.uLocalToFrost,d*t,f*n,p*t,m*n)}u.uniform1f(a.uPixel,e.pixel),u.texture(0,e.backdrop)}setBodyBounds(e,t){let n=1/0,r=1/0,i=-1/0,a=-1/0,o=0,s=!0,c=0,l=0,u=0,d=0;for(let e=0;e<t;e+=1){let t=4*e,f=Math.min(this.box[t+2]+Math.max(Math.abs(this.splits[t+2]),Math.abs(this.splits[t+3])),this.box[t+3]+Math.max(Math.abs(this.splits[t]),Math.abs(this.splits[t+1]))),p=this.shape[t+3];n=Math.min(n,this.box[t]-this.box[t+2]),r=Math.min(r,this.box[t+1]-this.box[t+3]),i=Math.max(i,this.box[t]+this.box[t+2]),a=Math.max(a,this.box[t+1]+this.box[t+3]),s&&=this.shape[t+2]===1,o+=p/4,f>l?(c=e,l=f,d=u+p):d=Math.max(d,f+p),u=Math.max(u,f)+p/4}let f=c*4,p=Math.max(this.radii[f],this.radii[f+1],this.radii[f+2],this.radii[f+3]);e.uInterior&&this.gl.uniform2f(e.uInterior,c,Math.max(d,p)),e.uBodyBounds&&(s?this.gl.uniform4f(e.uBodyBounds,n-o,r-o,i+o,a+o):this.gl.uniform4f(e.uBodyBounds,0,0,-1,-1))}drawGlass(e,t=this.programFor(this.variant(e.set)),n){let i=this.gl,{surface:a,set:o}=e,s=a.material;this.bind(e,t);let{u:c,held:l}=t,u=r(i);c.uFrost&&u.texture(1,e.frost?.texture??this.empty),u.uniform1i(c.uFrosted,+!!e.frost),e.frost&&u.uniform1f(c.uInvFrostGamma,1/e.frost.gamma),c.uLabels&&u.texture(2,e.labels?.texture??this.empty);let d=o.shapes[0],f=e.labels&&d?.selectionColor,p=f?2:e.labels?1:d?.selectionColor?-1:0;f&&u.uniform4f(c.uSelectionColor,f[0],f[1],f[2],f[3]),u.uniform1i(c.uLabeled,p);let m=e.labels?.map,h=(f||d?.stretchLabels)&&d?.rect,g=m?m[0]*(h?a.size.width/h.width:1):0,_=m?m[1]*(h?a.size.height/h.height:1):0,v=m?m[2]-(h?h.x*g:0):0,y=m?m[3]-(h?h.y*_:0):0;u.uniform4f(c.uLabelMap,g,_,v,y);let b=o.shapes.length,x=this.box,S=this.radii,C=this.splits,w=this.shape,T=this.tint,E=n?0:b;for(let e=0;e<E;e+=1){let t=o.shapes[e],n=t.rect,r=e*4,i=n.width/2,a=n.height/2;x[r]=n.x+i,x[r+1]=n.y+a,x[r+2]=i,x[r+3]=a;let s=t.radii,c=s[0],l=s[1],u=s[2],d=s[3];S[r]=c,S[r+1]=l,S[r+2]=u,S[r+3]=d;let f=c>=.001&&c===l&&c===u&&c===d;C[r]=f?0:a*(2*c/Math.max(c+d,.001)-1),C[r+1]=f?0:a*(2*l/Math.max(l+u,.001)-1),C[r+2]=f?0:i*(2*c/Math.max(c+l,.001)-1),C[r+3]=f?0:i*(2*d/Math.max(d+u,.001)-1),w[r]=Math.min(1,Math.max(0,t.lift)),w[r+1]=t.magnify>0?t.magnify:1,w[r+2]=Math.min(1,t.alpha),w[r+3]=o.merge[e]??0;let p=t.tint;T[r]=p?p[0]:0,T[r+1]=p?p[1]:0,T[r+2]=p?p[2]:0,T[r+3]=p?p[3]:0,this.light[e]=Math.min(1,Math.max(0,t.light)),this.smoothing[e]=Math.min(1,Math.max(0,t.smoothing??1))}let D=l.bodyEnd!==o.bodyEnd;if(D&&(u.uniform1i(c.uBodyEnd,o.bodyEnd),l.bodyEnd=o.bodyEnd),u.uniform1i(c.uLensEnd,o.lensEnd),o.lensEnd>o.bodyEnd){let e=o.lensEnd===o.bodyEnd+1?o.shapes[o.bodyEnd]:null,t=e?.role===\`slider\`?1:e?.role===\`thumb\`?2:e?.selectionLens?3:0;(t===2||t===3)&&u.uniform1f(c.uLensExpansion,e?.expansion??e?.lift??0),u.uniform1i(c.uLensKind,t)}if(u.uniform1i(c.uPillEnd,b),b>0){let e=B(l.box,x,b*4),n=B(l.radii,S,b*4),r=B(l.splits,C,b*4),a=B(l.shape,w,b*4);e&&c.uBox&&i.uniform4fv(c.uBox,x,0,b*4),n&&c.uRadii&&i.uniform4fv(c.uRadii,S,0,b*4),r&&c.uSplits&&i.uniform4fv(c.uSplits,C,0,b*4),a&&c.uShape&&i.uniform4fv(c.uShape,w,0,b*4),(c.uInterior||c.uBodyBounds)&&(o.bodyEnd>1||o.bodyEnd===1&&t===this.programs[6])&&(D||e||n||r||a)&&this.setBodyBounds(c,o.bodyEnd),B(l.tint,T,b*4)&&c.uShapeTint&&i.uniform4fv(c.uShapeTint,T,0,b*4),B(l.light,this.light,b)&&c.uShapeLight&&i.uniform1fv(c.uShapeLight,this.light,0,b),B(l.smoothing,this.smoothing,b)&&c.uSmoothing&&i.uniform1fv(c.uSmoothing,this.smoothing,0,b)}let O=Math.min(1,Math.max(0,e.opacity));u.uniform1f(c.uOpacity,O),this.setLighting(c,s);let k=s.shadow;u.uniform3f(c.uParams,Math.min(1,Math.max(0,s.dispersion)),Math.min(1,Math.max(0,s.dim)),k?k.color[3]:0),u.uniform2f(c.uSharp,s.sharp,s.rimSharp),u.uniform4f(c.uFace,s.lift,s.gain,s.curve,s.saturation);let A=s.tint;if(A?u.uniform4f(c.uTint,A[0],A[1],A[2],A[3]):u.uniform4f(c.uTint,0,0,0,0),this.setShadow(c,k),u.uniform1f(c.uCast,+!!e.cast),n){let[t,r,i,a]=e.scissor,[o,s,c,l]=n;this.strip(t,r,i,s),this.strip(t,l,i,a),this.strip(t,s,o,l),this.strip(c,s,i,l)}else i.drawArrays(i.TRIANGLES,0,3)}strip(e,t,n,i){if(e>=n||t>=i)return;let a=this.gl;r(a).scissor(e,t,n-e,i-t),a.drawArrays(a.TRIANGLES,0,3)}dispose(){for(let e=0;e<10;e+=1){let t=this.programs[e];t&&(this.gl.deleteProgram(t.program),this.programs[e]=null);let n=this.pending[e];n&&(d(this.gl,n),this.pending[e]=null)}h(this.gl,this.bar),this.gl.deleteTexture(this.empty)}};function et(e,t){let n=Ke[t];return s(e,n.name,ye,qe[t])}var tt=\`#version 300 es\\r
// What is behind one glass surface, in one texel: the mean luma of its backdrop, how much the\\r
// luma varies (contrast), the share that is bright, and how much fine detail there is (luma\\r
// steps between points 1.5 px apart: high over text, low over photos and flat color). The body\\r
// box is sampled on a 16 x 16 grid, jittered per cell, which is plenty for statistics. One draw\\r
// measures every surface over the same backdrop: texel x reads box x - uOffset.\\r
precision highp float;\\r
precision highp int;\\r
\\r
uniform sampler2D uBackdrop;\\r
uniform vec2 uViewport;\\r
// each body's box in screen CSS px: left, top, right, bottom\\r
uniform vec4 uBoxes[64];\\r
// the texel of uBoxes[0]\\r
uniform int uOffset;\\r
\\r
out vec4 outColor;\\r
\\r
const vec3 LUMA = vec3(0.2126, 0.7152, 0.0722);\\r
const int GRID = 16;\\r
\\r
void main() {\\r
  vec4 box = uBoxes[int(gl_FragCoord.x) - uOffset];\\r
  vec2 size = box.zw - box.xy;\\r
  float sum = 0.0;\\r
  float squares = 0.0;\\r
  float bright = 0.0;\\r
  float detail = 0.0;\\r
  vec2 invViewport = 1.0 / uViewport;\\r
  vec2 offset = 1.5 * invViewport;\\r
  vec2 baseUv = box.xy * invViewport;\\r
  vec2 stepUv = size / float(GRID) * invViewport;\\r
  for (int y = 0; y < GRID; y += 1) {\\r
    for (int x = 0; x < GRID; x += 1) {\\r
      // A fixed jitter per cell (a cheap hash) keeps a regular grid from locking onto text lines.\\r
      vec2 cell = vec2(float(x), float(y));\\r
      vec2 jitter = fract(sin(vec2(dot(cell, vec2(12.9898, 78.233)), dot(cell, vec2(39.3468, 11.135)))) * 43758.5453);\\r
      vec2 uv = baseUv + (cell + jitter) * stepUv;\\r
      float l = dot(textureLod(uBackdrop, uv, 0.0).rgb, LUMA);\\r
      float across = dot(textureLod(uBackdrop, uv + vec2(offset.x, 0.0), 0.0).rgb, LUMA);\\r
      float down = dot(textureLod(uBackdrop, uv + vec2(0.0, offset.y), 0.0).rgb, LUMA);\\r
      detail += abs(across - l) + abs(down - l);\\r
      sum += l;\\r
      squares += l * l;\\r
      bright += step(0.6, l);\\r
    }\\r
  }\\r
  float n = float(GRID * GRID);\\r
  float mean = sum / n;\\r
  float deviation = sqrt(max(squares / n - mean * mean, 0.0));\\r
  outColor = vec4(mean, min(deviation * 2.0, 1.0), bright / n, min(detail / n * 2.0, 1.0));\\r
}\\r
\`;let nt=[\`uBackdrop\`,\`uViewport\`,\`uBoxes\`,\`uOffset\`];var rt=class e{gl;program=null;u=null;linking;completion;linkPolledAt=-1/0;target;idle=[];pending=[];ids=[];queued=[];boxes=/* @__PURE__ */ new Float32Array(256);bytes=/* @__PURE__ */ new Uint8Array(256);waiting=/* @__PURE__ */ new Map;gathering=!1;readAt=-1/0;static begin(e){return s(e,\`measure\`,ye,tt)}constructor(t,n){this.gl=t,this.completion=l(t),this.linking=n===void 0?this.completion===null?null:e.begin(t):n,this.target=m(t,64,1);for(let e=0;e<3;e+=1){let e=t.createBuffer();this.idle.push({buffer:e,sync:null,ids:[]})}}linked(){if(this.program)return!0;let t=this.linking;if(!t){if(this.completion!==null||this.gl.isContextLost())return!1;t=e.begin(this.gl)}if(this.completion!==null){let e=performance.now();if(e-this.linkPolledAt<4||(this.linkPolledAt=e,!u(this.gl,t,this.completion)))return!1}this.linking=null;let n=this.gl,i=c(n,t);return this.program=i,this.u=p(n,i,nt),r(n).use(i),n.uniform1i(this.u.uBackdrop,0),!0}get busy(){return this.pending.length>0||this.waiting.size>0}nextPollMs(e){if(this.pending.length>0||this.waiting.size>0&&!this.program)return e;if(this.waiting.size>0&&this.idle.length>0){let t=120-(performance.now()-this.readAt);return Math.max(e,Math.ceil(t))}return-1}measure(e,t,n,r){this.measureDims(e,t,n,r.width,r.height)}measureDims(e,t,n,r,i){if(!(n[2]-n[0]<1||n[3]-n[1]<1)){if(!this.gathering){if(performance.now()-this.readAt<120||this.idle.length===0||!this.linked()){this.waiting.set(e,{backdrop:t,box:n,width:r,height:i});return}this.gathering=!0}this.ids.length>=64?this.waiting.set(e,{backdrop:t,box:n,width:r,height:i}):(this.waiting.delete(e),this.ids.push(e),this.queued.push({backdrop:t,box:n,width:r,height:i}))}}awaits(e){return this.waiting.has(e)}forget(){let e=[...this.waiting.keys()];return this.waiting.clear(),this.queued.length=0,this.ids=[],this.gathering=!1,e}flush(){if(this.gathering=!1,!this.ids.length)return;this.readAt=performance.now();let e=this.idle.pop();if(!e){this.ids=[],this.queued.length=0;return}let t=this.gl;this.draw(),r(t).readFrom(this.target.framebuffer),t.bindBuffer(t.PIXEL_PACK_BUFFER,e.buffer),t.bufferData(t.PIXEL_PACK_BUFFER,256,t.STREAM_READ),t.readPixels(0,0,64,1,t.RGBA,t.UNSIGNED_BYTE,0),t.bindBuffer(t.PIXEL_PACK_BUFFER,null),e.sync=t.fenceSync(t.SYNC_GPU_COMMANDS_COMPLETE,0);let n=e.ids;n.length=0,e.ids=this.ids,this.ids=n,this.pending.push(e),t.flush()}draw(){let e=this.gl,t=this.queued,n=this.program,i=this.u;if(!n||!i){t.length=0;return}let a=r(e);a.framebuffer(this.target.framebuffer),_(e),a.viewport(0,0,64,1),a.blend(!1),a.use(n);for(let n=0;n<t.length;){let r=t[n],o=n+1;for(;o<t.length;){let e=t[o];if(e.backdrop!==r.backdrop||e.width!==r.width||e.height!==r.height)break;o+=1}let s=o-n;for(let e=0;e<s;e+=1){let r=t[n+e].box,i=e*4;this.boxes[i]=r[0],this.boxes[i+1]=r[1],this.boxes[i+2]=r[2],this.boxes[i+3]=r[3]}a.scissor(n,0,s,1),a.texture(0,r.backdrop),a.uniform2f(i.uViewport,r.width,r.height),a.uniform1i(i.uOffset,n),e.uniform4fv(i.uBoxes,this.boxes,0,s*4),e.drawArrays(e.TRIANGLES,0,3),n=o}t.length=0}collect(){let e=this.gl;if(e.isContextLost())return[];if(this.waiting.size>0&&this.idle.length>0&&performance.now()-this.readAt>=120){let e=[...this.waiting];this.waiting.clear();for(let[t,{backdrop:n,box:r,width:i,height:a}]of e)this.measureDims(t,n,r,i,a);this.flush()}let t=[],n=this.bytes;for(;this.pending.length&&!e.isContextLost();){let r=this.pending[0],i=r.sync;if(i&&e.getSyncParameter(i,e.SYNC_STATUS)!==e.SIGNALED)break;this.pending.shift(),i&&e.deleteSync(i),r.sync=null,e.bindBuffer(e.PIXEL_PACK_BUFFER,r.buffer),e.getBufferSubData(e.PIXEL_PACK_BUFFER,0,n),e.bindBuffer(e.PIXEL_PACK_BUFFER,null);let a=r.ids;for(let e=0;e<a.length;e+=1){let r=e*4;t.push({id:a[e],luma:(n[r]??0)/255,contrast:(n[r+1]??0)/255,bright:(n[r+2]??0)/255,detail:(n[r+3]??0)/255})}a.length=0,this.idle.push(r)}return t}reset(){let e=this.gl;this.forget(),this.readAt=-1/0;for(let t of this.pending)t.sync&&e.deleteSync(t.sync),t.sync=null,t.ids=[],this.idle.push(t);this.pending.length=0}dispose(){let e=this.gl;for(let t of[...this.idle,...this.pending])t.sync&&e.deleteSync(t.sync),e.deleteBuffer(t.buffer);this.idle.length=0,this.pending.length=0,h(e,this.target),this.program&&e.deleteProgram(this.program),d(e,this.linking),this.program=null,this.linking=null}},it=\`#version 300 es\\r
// Paints one display list item: a rounded, bordered box, its outer box-shadows, or a bitmap,\\r
// clipped by its chain of (rounded) clips. Output is premultiplied, blended ONE, 1 - SRC_ALPHA.\\r
precision highp float;\\r
precision highp int;\\r
\\r
in vec4 vPos;\\r
in vec2 vUv;\\r
flat in vec4 vGeom;\\r
flat in vec4 vRadii;\\r
flat in vec4 vPaint;\\r
flat in vec4 vExtra;\\r
flat in vec4 vSubRadii;\\r
flat in vec4 vInk;\\r
flat in vec4 vClipBox;\\r
flat in vec4 vClipRadii;\\r
flat in vec3 vBaseSigma;\\r
flat in ivec4 vMeta;\\r
\\r
uniform highp sampler2D uScroll;\\r
uniform highp sampler2D uClips;\\r
uniform sampler2D uPage[4];\\r
\\r
out vec4 outColor;\\r
\\r
// Signed distance to a rounded box centred at the origin, radii clockwise from the top left\\r
// (y grows downwards).\\r
float roundedBox(vec2 p, vec2 halfSize, vec4 radii) {\\r
  float radius = p.x < 0.0 ? (p.y < 0.0 ? radii.x : radii.w) : (p.y < 0.0 ? radii.y : radii.z);\\r
  radius = min(radius, min(halfSize.x, halfSize.y));\\r
  vec2 q = abs(p) - halfSize + radius;\\r
  return (q.x > 0.0 && q.y > 0.0 ? length(q) : max(q.x, q.y)) - radius;\\r
}\\r
\\r
float cover(float d) {\\r
  return clamp(0.5 - d * vGeom.w, 0.0, 1.0);\\r
}\\r
\\r
// Abramowitz-Stegun erf: the share of a Gaussian blob past a straight edge.\\r
float gaussianEdge(float x) {\\r
  float a = abs(x) * 0.70710678;\\r
  float t = 1.0 + a * (0.278393 + a * (0.230389 + a * (0.000972 + a * 0.078108)));\\r
  float t2 = t * t;\\r
  float e = 1.0 - 1.0 / (t2 * t2);\\r
  return 0.5 * (1.0 + sign(x) * e);\\r
}\\r
\\r
vec2 scrollOffset(int index) {\\r
  return texelFetch(uScroll, ivec2(index & 1023, index >> 10), 0).xy;\\r
}\\r
\\r
float clipCoverage(vec2 p) {\\r
  float amount = cover(roundedBox(p - vClipBox.xy, vClipBox.zw, vClipRadii));\\r
  if (amount <= 0.0) return 0.0;\\r
  int index = vMeta.z;\\r
  for (int depth = 1; depth < 8; depth += 1) {\\r
    if (index < 0) break;\\r
    ivec2 at = ivec2((index & 255) * 3, index >> 8);\\r
    vec4 rect = texelFetch(uClips, at, 0);\\r
    vec4 radii = texelFetch(uClips, at + ivec2(1, 0), 0);\\r
    vec4 link = texelFetch(uClips, at + ivec2(2, 0), 0);\\r
    vec2 shift = scrollOffset(int(link.x + 0.5)) - vBaseSigma.xy;\\r
    vec2 halfC = rect.zw * 0.5;\\r
    amount *= cover(roundedBox(p - rect.xy - shift - halfC, halfC, radii));\\r
    if (amount <= 0.0) return 0.0;\\r
    index = int(link.y + (link.y < 0.0 ? -0.5 : 0.5));\\r
  }\\r
  return amount;\\r
}\\r
\\r
void main() {\\r
  vec2 halfSize = vGeom.xy;\\r
  vec2 p = vPos.zw;\\r
  int kind = vMeta.x;\\r
  int flags = vMeta.w;\\r
  vec4 color;\\r
  if (kind == 1) {\\r
    vec2 uv = clamp(vUv, vPaint.xy, vPaint.zw);\\r
    // Sampler arrays require constant indices in GLSL ES 3.00. The choice is flat\\r
    // over each quad, and every atlas page has only level zero and linear filtering.\\r
    int page = (flags >> 2) & 3;\\r
    if (page == 0) color = textureLod(uPage[0], uv, 0.0);\\r
    else if (page == 1) color = textureLod(uPage[1], uv, 0.0);\\r
    else if (page == 2) color = textureLod(uPage[2], uv, 0.0);\\r
    else color = textureLod(uPage[3], uv, 0.0);\\r
    if (!any(notEqual(color, vec4(0.0)))) discard;\\r
    // Most bitmaps (text runs) are square: no rounded box to cover.\\r
    if ((flags & 1) != 0) color *= cover(roundedBox(p, halfSize, vRadii));\\r
  } else if (kind == 2) {\\r
    float outer = cover(roundedBox(p, halfSize, vRadii));\\r
    // An outer shadow only shows outside the border box it belongs to.\\r
    if (outer >= 1.0) discard;\\r
    float d = roundedBox(p - vExtra.xy, vExtra.zw, vSubRadii);\\r
    float shade = (flags & 2) != 0 ? 1.0 - gaussianEdge(d * vBaseSigma.z) : cover(d);\\r
    color = vInk * (shade * (1.0 - outer));\\r
  } else {\\r
    float outer = cover(roundedBox(p, halfSize, vRadii));\\r
    if (outer <= 0.0) discard;\\r
    vec4 fill = vPaint * outer;\\r
    if ((flags & 2) != 0) {\\r
      float inner = vExtra.z > 0.0 && vExtra.w > 0.0\\r
        ? cover(roundedBox(p - vExtra.xy, vExtra.zw, vSubRadii))\\r
        : 0.0;\\r
      vec4 ring = vInk * max(outer - inner, 0.0);\\r
      color = ring + fill * (1.0 - ring.a);\\r
    } else {\\r
      color = fill;\\r
    }\\r
  }\\r
  // Empty bitmap texels and the masked centre of an outer shadow stay zero\\r
  // under every clip. Avoid the chain of dependent texture reads there.\\r
  float clipped = 1.0;\\r
  if (vMeta.y != 0 && any(notEqual(color, vec4(0.0)))) clipped = clipCoverage(vPos.xy);\\r
  outColor = color * (vGeom.z * clipped);\\r
}\\r
\`,at=\`#version 300 es\\r
// Display list items as instanced quads (four vertices from gl_VertexID, no vertex buffer).\\r
// Items are captured in viewport CSS px. Each frame they shift by how far their scroller has\\r
// moved, and items owned by a glass surface also follow that surface (anchor -> now).\\r
precision highp float;\\r
precision highp int;\\r
\\r
layout(location = 0) in vec4 aRect;\\r
layout(location = 1) in vec4 aRadii;\\r
// box: fill; bitmap: uv rect in its atlas page (all colors premultiplied)\\r
layout(location = 2) in vec4 aPaint;\\r
// box: border widths (top, right, bottom, left); shadow: sigma, spread, x, y; bitmap: 1 / page size, sampler index\\r
layout(location = 3) in vec4 aExtra;\\r
// box: border color; shadow: color\\r
layout(location = 4) in vec4 aInk;\\r
// kind, clip index (-1 none), scroller index, opacity\\r
layout(location = 5) in vec4 aMeta;\\r
// the owner's screen origin and scale when the item was captured\\r
layout(location = 6) in vec4 aAnchor;\\r
// owner slot (0: the page)\\r
layout(location = 7) in vec4 aOwner;\\r
\\r
uniform highp sampler2D uScroll;\\r
uniform highp sampler2D uOwners;\\r
uniform highp sampler2D uClips;\\r
// 0: the target is the viewport; 1: the target is one surface's own canvas space (labels)\\r
uniform int uSpace;\\r
// label space: where local (0, 0) of the surface lands, in CSS px (the bleed)\\r
uniform vec2 uLocalOrigin;\\r
// target device px per CSS px\\r
uniform float uScale;\\r
// target size in device px\\r
uniform vec2 uTarget;\\r
// target region in device px [x0, y0, x1, y1]; quads wholly outside are culled\\r
uniform vec4 uCull;\\r
// 1: draw only the page's items in the scrollers the scroll table marks (its third number)\\r
uniform int uOnly;\\r
\\r
out vec4 vPos;\\r
out vec2 vUv;\\r
flat out vec4 vGeom;\\r
flat out vec4 vRadii;\\r
flat out vec4 vPaint;\\r
flat out vec4 vExtra;\\r
flat out vec4 vSubRadii;\\r
flat out vec4 vInk;\\r
flat out vec4 vClipBox;\\r
flat out vec4 vClipRadii;\\r
flat out vec3 vBaseSigma;\\r
flat out ivec4 vMeta;\\r
\\r
// xy: how far the scroller has moved; z: 1 when it is marked (see uOnly).\\r
vec3 scrollerAt(int index) {\\r
  return texelFetch(uScroll, ivec2(index & 1023, index >> 10), 0).xyz;\\r
}\\r
\\r
// The item's clip chain against its whole quad [low, high] (item space), walked as\\r
// items.frag's clipCoverage walks it: at most 8 clips. Returns -2 when one clip leaves every\\r
// fragment of the quad uncovered, else the chain to apply per fragment, with the clips at its\\r
// head that cover every fragment fully peeled off (-1 when they all do). Outputs the first\\r
// active clip's resolved box, radii and next index so single-clip items do zero texelFetches\\r
// in the fragment shader. \\\`margin\\\` keeps both tests at least two output pixels clear of AA.\\r
int clipChain(\\r
  int first,\\r
  vec2 base,\\r
  vec2 low,\\r
  vec2 high,\\r
  float margin,\\r
  out vec4 firstBox,\\r
  out vec4 firstRadii,\\r
  out int firstNext\\r
) {\\r
  firstBox = vec4(0.0);\\r
  firstRadii = vec4(0.0);\\r
  firstNext = -1;\\r
  vec4 origBox = vec4(0.0);\\r
  vec4 origRadii = vec4(0.0);\\r
  int origNext = -1;\\r
  int index = first;\\r
  int start = first;\\r
  bool peeling = true;\\r
  for (int depth = 0; depth < 8; depth += 1) {\\r
    if (index < 0) return start;\\r
    ivec2 at = ivec2((index & 255) * 3, index >> 8);\\r
    vec4 rect = texelFetch(uClips, at, 0);\\r
    vec4 radii = texelFetch(uClips, at + ivec2(1, 0), 0);\\r
    vec4 link = texelFetch(uClips, at + ivec2(2, 0), 0);\\r
    vec2 cMin = rect.xy + scrollerAt(int(link.x + 0.5)).xy - base;\\r
    vec2 cMax = cMin + rect.zw;\\r
    // Wholly outside: the rounded box distance is at least the margin, so cover() is 0.\\r
    if (high.x <= cMin.x - margin || high.y <= cMin.y - margin || low.x >= cMax.x + margin || low.y >= cMax.y + margin) return -2;\\r
    int next = int(link.y + (link.y < 0.0 ? -0.5 : 0.5));\\r
    vec2 cHalf = rect.zw * 0.5;\\r
    vec4 cBox = vec4(cMin + cHalf, cHalf);\\r
    if (depth == 0) {\\r
      origBox = cBox;\\r
      origRadii = radii;\\r
      origNext = next;\\r
    }\\r
    // Wholly inside: inside the rect shrunk by the margin and clear of every corner's square\\r
    // (radius plus margin) the distance is at most -margin, so cover() is exactly 1.\\r
    vec2 inLow = cMin + margin;\\r
    vec2 inHigh = cMax - margin;\\r
    bool inside = low.x >= inLow.x && low.y >= inLow.y && high.x <= inHigh.x && high.y <= inHigh.y\\r
      && !(low.x < inLow.x + radii.x && low.y < inLow.y + radii.x)\\r
      && !(high.x > inHigh.x - radii.y && low.y < inLow.y + radii.y)\\r
      && !(high.x > inHigh.x - radii.z && high.y > inHigh.y - radii.z)\\r
      && !(low.x < inLow.x + radii.w && high.y > inHigh.y - radii.w);\\r
    if (peeling && inside) {\\r
      start = next;\\r
    } else {\\r
      if (peeling) {\\r
        firstBox = cBox;\\r
        firstRadii = radii;\\r
        firstNext = next;\\r
      }\\r
      peeling = false;\\r
    }\\r
    index = next;\\r
  }\\r
  // A chain longer than 8 keeps its start, so the fragment walks the same 8 clips.\\r
  if (index >= 0) {\\r
    firstBox = origBox;\\r
    firstRadii = origRadii;\\r
    firstNext = origNext;\\r
    return first;\\r
  }\\r
  return start;\\r
}\\r
\\r
void main() {\\r
  int kind = int(aMeta.x + 0.5);\\r
  int slot = int(aOwner.x + 0.5);\\r
  vec4 now = slot > 0 ? texelFetch(uOwners, ivec2(0, slot), 0) : vec4(0.0, 0.0, 1.0, 1.0);\\r
  vec2 base = slot > 0 ? texelFetch(uOwners, ivec2(1, slot), 0).xy : vec2(0.0);\\r
  // Item space: capture coordinates plus scrolling. An owned item moves with its surface, so\\r
  // the scrolling the surface itself already shows (its base scroller) is taken out.\\r
  vec3 scroller = scrollerAt(int(aMeta.z + 0.5));\\r
  vec2 shift = scroller.xy - base;\\r
  vec4 rect = vec4(aRect.xy + shift, aRect.zw);\\r
\\r
  // Item space -> target CSS px is a scale and an offset.\\r
  vec2 scale = vec2(1.0);\\r
  vec2 offset = vec2(0.0);\\r
  if (slot > 0) {\\r
    vec2 anchorScale = max(aAnchor.zw, vec2(1e-4));\\r
    if (uSpace == 1) {\\r
      scale = 1.0 / anchorScale;\\r
      offset = uLocalOrigin - aAnchor.xy * scale;\\r
    } else {\\r
      scale = now.zw / anchorScale;\\r
      offset = now.xy - aAnchor.xy * scale;\\r
    }\\r
  } else if (uSpace == 1) {\\r
    offset = uLocalOrigin;\\r
  }\\r
  float invPixel = uScale * min(scale.x, scale.y);\\r
  float pixel = 1.0 / invPixel;\\r
\\r
  float grow = 0.0;\\r
  if (kind == 0) grow = pixel;\\r
  if (kind == 2) grow = aExtra.y + 3.0 * aExtra.x + max(abs(aExtra.z), abs(aExtra.w)) + pixel;\\r
  vec2 corner = vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1));\\r
  vec2 origin = rect.xy - grow;\\r
  vec2 span = rect.zw + 2.0 * grow;\\r
  vec2 point = origin + corner * span;\\r
\\r
  vec2 low = (origin * scale + offset) * uScale;\\r
  vec2 high = ((origin + span) * scale + offset) * uScale;\\r
  bool outside = high.x <= uCull.x || high.y <= uCull.y || low.x >= uCull.z || low.y >= uCull.w || aMeta.w <= 0.0;\\r
  if (uOnly == 1 && (slot > 0 || scroller.z < 0.5)) outside = true;\\r
  int clip = int(aMeta.y + (aMeta.y < 0.0 ? -0.5 : 0.5));\\r
  vec4 firstBox = vec4(0.0);\\r
  vec4 firstRadii = vec4(0.0);\\r
  int firstNext = -1;\\r
  if (!outside && clip >= 0) {\\r
    // The fragment's point never leaves the quad by more than a pixel (multisampling); a whole\\r
    // pixel past that, plus a float margin, both clip tests stay exact.\\r
    clip = clipChain(clip, base, origin, origin + span, 2.0 * pixel + 0.0625, firstBox, firstRadii, firstNext);\\r
    if (clip == -2) outside = true;\\r
  }\\r
  vec2 target = (point * scale + offset) * uScale;\\r
  // Targets are stored top row first, so CSS y grows with clip-space y.\\r
  gl_Position = outside ? vec4(2.0, 2.0, 2.0, 1.0) : vec4(target / uTarget * 2.0 - 1.0, 0.0, 1.0);\\r
\\r
  vec2 halfSize = rect.zw * 0.5;\\r
  vPos = vec4(point, point - rect.xy - halfSize);\\r
  vUv = kind == 1 ? mix(aPaint.xy, aPaint.zw, corner) : vec2(0.0);\\r
  vGeom = vec4(halfSize, aMeta.w, invPixel);\\r
  vRadii = aRadii;\\r
  vInk = aInk;\\r
  vClipBox = firstBox;\\r
  vClipRadii = firstRadii;\\r
  int flags = max(max(aRadii.x, aRadii.y), max(aRadii.z, aRadii.w)) > 0.0 ? 1 : 0;\\r
  float invSigma = 0.0;\\r
  if (kind == 1) {\\r
    // Stay half a texel inside the source rect so filtering never reads a neighbour.\\r
    vPaint = vec4(\\r
      min(aPaint.xy, aPaint.zw) + aExtra.xy * 0.5,\\r
      max(aPaint.xy, aPaint.zw) - aExtra.xy * 0.5\\r
    );\\r
    flags |= (int(aExtra.z + 0.5) & 3) << 2;\\r
    vExtra = vec4(0.0);\\r
    vSubRadii = vec4(0.0);\\r
  } else if (kind == 2) {\\r
    float spread = aExtra.y;\\r
    vPaint = vec4(0.0);\\r
    vExtra = vec4(aExtra.zw, max(halfSize + spread, vec2(0.0)));\\r
    vSubRadii = vec4(\\r
      aRadii.x > 0.0 ? max(aRadii.x + spread, 0.0) : 0.0,\\r
      aRadii.y > 0.0 ? max(aRadii.y + spread, 0.0) : 0.0,\\r
      aRadii.z > 0.0 ? max(aRadii.z + spread, 0.0) : 0.0,\\r
      aRadii.w > 0.0 ? max(aRadii.w + spread, 0.0) : 0.0\\r
    );\\r
    if (aExtra.x > 0.0) {\\r
      invSigma = 1.0 / aExtra.x;\\r
      flags |= 2;\\r
    }\\r
  } else {\\r
    vPaint = aPaint;\\r
    if (max(max(aExtra.x, aExtra.y), max(aExtra.z, aExtra.w)) > 0.0) {\\r
      flags |= 2;\\r
      vec2 innerLow = vec2(aExtra.w, aExtra.x);\\r
      vec2 innerHalf = max(rect.zw - vec2(aExtra.y + aExtra.w, aExtra.x + aExtra.z), vec2(0.0)) * 0.5;\\r
      vExtra = vec4(innerLow + innerHalf - halfSize, innerHalf);\\r
      vSubRadii = max(\\r
        aRadii - vec4(max(aExtra.w, aExtra.x), max(aExtra.x, aExtra.y), max(aExtra.y, aExtra.z), max(aExtra.z, aExtra.w)),\\r
        vec4(0.0)\\r
      );\\r
    } else {\\r
      vExtra = vec4(0.0);\\r
      vSubRadii = vec4(0.0);\\r
    }\\r
  }\\r
  vBaseSigma = vec3(base, invSigma);\\r
  vMeta = ivec4(kind, clip >= 0 ? 1 : 0, firstNext, flags);\\r
}\\r
\`;let ot=[\`uScroll\`,\`uOwners\`,\`uClips\`,\`uPage\`,\`uSpace\`,\`uLocalOrigin\`,\`uScale\`,\`uTarget\`,\`uCull\`,\`uOnly\`],st=/* @__PURE__ */ new Float32Array(32);function ct(e,t,n,r,i,a){let o=(i[0]-1)/r,s=(i[1]-1)/r,c=(i[2]+1)/r,l=(i[3]+1)/r,u=[],d=-1,f=-1,p=-1;for(let i of e)for(let e=i.start;e<i.start+i.count;e+=1){let m=e*32;if(!(t[m+23]>0))continue;let h=t[m+22]*4;if(a&&!(n[h+2]>=.5))continue;let g=t[m+20],_=0;g===0?_=1/r:g===2&&(_=t[m+13]+3*t[m+12]+Math.max(Math.abs(t[m+14]),Math.abs(t[m+15]))+1/r);let v=t[m]+(n[h]??0)-_,y=t[m+1]+(n[h+1]??0)-_;if(v>=c||y>=l||v+t[m+2]+2*_<=o||y+t[m+3]+2*_<=s)continue;let b=g===1?i.page:-1;d>=0&&b>=0&&p>=0&&b!==p&&(u.push({start:d,count:f-d,page:p}),d=-1,p=-1),d<0&&(d=e),b>=0&&(p=b),f=e+1}return d>=0&&u.push({start:d,count:f-d,page:p}),u}var lt=class e{gl;program;u;vaos=/* @__PURE__ */ new Map;buffer;scroll;scrollOnly;owners;clips;empty;groups=/* @__PURE__ */ new Map;data=/* @__PURE__ */ new Float32Array;clipVersion=-1;frameScroll=/* @__PURE__ */ new Float32Array(4);frameScrollVersion=NaN;uploadedScrollVersion=NaN;frameOwners=null;ownersStale=!1;static begin(e){return s(e,\`item\`,at,it)}constructor(t,n){this.gl=t,this.program=c(t,n??e.begin(t)),this.u=p(t,this.program,ot),this.buffer=t.createBuffer(),this.scroll=new b(t,1024,4),this.scrollOnly=new b(t,1024,4),this.owners=new b(t,2,5),this.clips=new b(t,768,6),this.empty=t.createTexture(),r(t).texture(0,this.empty),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,1,1,0,t.RGBA,t.UNSIGNED_BYTE,/* @__PURE__ */ new Uint8Array(4)),r(t).use(this.program),t.uniform1i(this.u.uScroll,4),t.uniform1i(this.u.uOwners,5),t.uniform1i(this.u.uClips,6),t.uniform1iv(this.u.uPage,Int32Array.from({length:4},(e,t)=>7+t)),this.scroll.upload(/* @__PURE__ */ new Float32Array(4),1),this.scrollOnly.upload(/* @__PURE__ */ new Float32Array(4),1),this.owners.upload(/* @__PURE__ */ new Float32Array(8),2),this.clips.upload(/* @__PURE__ */ new Float32Array(12),3)}clearVaos(){let e=this.gl;for(let t of this.vaos.values())e.deleteVertexArray(t);this.vaos.clear()}vaoFor(e){let t=this.vaos.get(e);if(t)return t;this.vaos.size>=1024&&this.clearVaos();let n=this.gl,r=n.createVertexArray();n.bindVertexArray(r),n.bindBuffer(n.ARRAY_BUFFER,this.buffer);for(let t=0;t<8;t+=1)n.enableVertexAttribArray(t),n.vertexAttribDivisor(t,1),n.vertexAttribPointer(t,4,n.FLOAT,!1,128,e*128+t*16);return this.vaos.set(e,r),r}sync(e,t,n){let r=this.gl,{data:i,groups:a,rebuilt:o,dirtyStart:s,dirtyEnd:c}=e.instances(t);if(this.data=i,o?(r.bindBuffer(r.ARRAY_BUFFER,this.buffer),r.bufferData(r.ARRAY_BUFFER,i.byteLength?i:st,r.DYNAMIC_DRAW),this.groups=a):c>s&&(r.bindBuffer(r.ARRAY_BUFFER,this.buffer),r.bufferSubData(r.ARRAY_BUFFER,s*32*4,i.subarray(s*32,c*32))),n!==this.clipVersion){let t=e.clipData();this.clips.upload(t.data,Math.max(1,t.count)*3),this.clipVersion=n}}setFrame(e,t,n){this.frameScroll=e,this.frameScrollVersion=t,this.frameOwners=n,this.ownersStale=!0}hasItems(e){return(this.groups.get(e)?.count??0)>0}paint(e,t,n,r){let i=this.groups.get(e);if(!i||i.count===0)return;let a=e===0&&n.space===0?ct(i.runs,this.data,n.only??this.frameScroll,n.scale,n.region,n.only!==void 0):i.runs;if(!a.length||!this.beginPaint(e!==0,t,n))return;let o=this.gl;for(let e of a)this.drawRun(e,r);o.bindVertexArray(null)}paintMany(e,t,n,r){if(!e.length||!this.beginPaint(!0,t,n))return;let i=this.gl;for(let t=0;t<e.length;t+=1){let n=this.groups.get(e[t]);if(n&&n.count!==0)for(let e of n.runs)this.drawRun(e,r)}i.bindVertexArray(null)}drawRun(e,t){let n=this.gl,i=r(n),a=Math.max(0,e.page);for(let e=0;e<4;e+=1)i.texture(7+e,t.texture(a+e)??this.empty);n.bindVertexArray(this.vaoFor(e.start)),n.drawArraysInstanced(n.TRIANGLE_STRIP,0,4,e.count)}reset(){this.clearVaos(),this.groups=/* @__PURE__ */ new Map,this.clipVersion=-1,this.frameScrollVersion=NaN,this.uploadedScrollVersion=NaN,this.frameOwners=null,this.ownersStale=!1}dispose(){let e=this.gl;this.clearVaos(),e.deleteBuffer(this.buffer),e.deleteTexture(this.empty),this.scroll.dispose(),this.scrollOnly.dispose(),this.owners.dispose(),this.clips.dispose(),e.deleteProgram(this.program)}beginPaint(e,t,n){let i=this.gl,[a,o,s,c]=n.region;if(s<=a||c<=o)return!1;if(!n.only&&this.uploadedScrollVersion!==this.frameScrollVersion){let e=this.frameScroll;this.scroll.upload(e,Math.max(1,e.length/4)),this.uploadedScrollVersion=this.frameScrollVersion}if(e&&this.ownersStale&&this.frameOwners){let e=this.frameOwners();this.owners.upload(e,Math.max(2,e.length/4)),this.ownersStale=!1}let l=r(i);l.framebuffer(t.framebuffer),l.viewport(0,0,t.width,t.height),l.scissor(a,o,s-a,c-o),l.blend(!0),l.use(this.program);let u=this.u;return l.uniform1i(u.uSpace,n.space),l.uniform2f(u.uLocalOrigin,n.localOrigin[0],n.localOrigin[1]),l.uniform1f(u.uScale,n.scale),l.uniform2f(u.uTarget,t.width,t.height),l.uniform4f(u.uCull,a,o,s,c),l.uniform1i(u.uOnly,+!!n.only),n.only?(this.scrollOnly.upload(n.only,Math.max(1,n.only.length/4)),l.texture(4,this.scrollOnly.texture)):l.texture(4,this.scroll.texture),l.texture(5,this.owners.texture),l.texture(6,this.clips.texture),!0}},ut=class{canvas;gl;onPage;list=new ie;atlas;gpu=null;starting=null;slots=/* @__PURE__ */ new Map;kept=/* @__PURE__ */ new Map;facts=/* @__PURE__ */ new Map;page={target:null,signature:\`\`,valid:[],usedAt:0,paintedAt:-1/0};layers=[];sceneWidth=0;sceneHeight=0;scrollVersion=0;lastOffsets=/* @__PURE__ */ new Float32Array;frameIndex=0;compactedAt=-1/0;recentWidths=/* @__PURE__ */ new Float64Array(60);recentHeights=/* @__PURE__ */ new Float64Array(60);recentCount=0;recentNext=0;maxTexture;maxCanvas;planned=/* @__PURE__ */ new Set;regions=/* @__PURE__ */ new Map;active=/* @__PURE__ */ new Set;spots=/* @__PURE__ */ new Map;frostNeed=/* @__PURE__ */ new Map;frosts=/* @__PURE__ */ new Map;drawn=[];jobs=[];sortedJobs=[];textureOrder=/* @__PURE__ */ new Map;ownerById=/* @__PURE__ */ new Map;ownerBuf=/* @__PURE__ */ new Float32Array;viewBuf=[0,0,0,0];viewportBuf={width:0,height:0};plansBuf=[];waitingBuf=[];dirtyBuf=[];drawnBuf=[];unmeasuredBuf=[];castsBuf=[];placeItems=[];packPrimary=new Qt(0,0);packDry=new Qt(0,0);packOverflow=new Qt(0,0);layerOwners=[];constructor(e,t,n){this.canvas=e,this.gl=t,this.onPage=n,this.atlas=new w(t),this.maxTexture=t.getParameter(t.MAX_TEXTURE_SIZE);let r=t.getParameter(t.MAX_VIEWPORT_DIMS);this.maxCanvas=Math.min(this.maxTexture,r[0]??4096,r[1]??4096,8192);let i=l(t)!==null;this.starting=dt(t,i),i||this.start()}start(){if(this.gpu)return!0;let e=this.starting;if(!e||this.gl.isContextLost())return!1;let t=l(this.gl);return!u(this.gl,e.item,t)||!u(this.gl,e.glass,t)?!1:(this.starting=null,this.gpu=ft(this.gl,e),!0)}warm(e){let t=this.gpu?.glass;return!t||this.gl.isContextLost()?!1:t.settle()?!0:!!t.warmNext(Ge(e))}get startPending(){return this.starting!==null&&!this.gl.isContextLost()}get linksInBackground(){return this.gpu?.glass.parallel??!1}attach(e,t,n=!1){let r=St(e,t,n);if(n){let t=this.slots.get(e);t&&(t.cast={...r,lo:NaN,hi:NaN})}else this.detach(e),this.slots.set(e,{...r,cast:null,signatureLo:NaN,signatureHi:NaN,stillLo:NaN,stillHi:NaN,drawnAt:-1/0,seenFrame:NaN,seenAt:-1/0,under:/* @__PURE__ */ new Map,labels:null,labelSigLo:NaN,labelSigHi:NaN,shown:null})}detach(e){this.kept.delete(e),this.facts.delete(e);let t=this.slots.get(e);t&&(h(this.gl,t.labels),this.slots.delete(e))}complete(e){let t=e.surfaces,n=0;for(let e of t){let t=this.kept.get(e.id),r=e.material??t?.material,i=e.shapes??t?.shapes;!r||!i?n+=1:(t?(t.material=r,t.shapes=i):this.kept.set(e.id,{material:r,shapes:i}),e.material=r,e.shapes=i)}let r=n?e.surfaces.filter(e=>e.material&&e.shapes):e.surfaces;return{...e,surfaces:r}}display(e){this.list.apply(e,this.atlas);let t=performance.now();t-this.compactedAt>1e3&&this.atlas.compact()&&(this.compactedAt=t);for(let e of this.atlas.dropped)console.warn(\`liquid-glass: bitmap \${e} does not fit the texture atlas and is not drawn\`);this.atlas.dropped.clear()}lose(){this.starting=null,this.gpu=null}restore(e){i(e),this.gl=e,this.atlas.restore(e),this.list.invalidate(),this.page={target:null,signature:\`\`,valid:[],usedAt:0,paintedAt:-1/0},this.layers=[],this.sceneWidth=0,this.sceneHeight=0;for(let e of this.slots.values())wt(e),e.labels=null,e.labelSigLo=NaN,e.labelSigHi=NaN;this.starting=dt(e,!1);let t=this.starting;this.starting=null,this.gpu=ft(e,t)}get measuring(){return this.gpu?.meter.busy??!1}nextReadingPollMs(e){return this.gpu?.meter.nextPollMs(e)??-1}readings(){let e=this.gpu;return!e||this.gl.isContextLost()?[]:e.meter.collect()}get ready(){return this.gpu?.backlog.ready(performance.now())??!0}get lost(){return this.gpu===null||this.gl.isContextLost()}render(e,t=!0){let n=this.draw(e,t);return this.onPage||(n.copy+=this.present(t)),n}present(e){if(!this.drawn.length)return 0;let t=e?performance.now():0;for(let{bitmap:e,copies:t}of this.drawn){for(let n of t)this.copy(e,n);e.close()}return this.drawn.length=0,e?performance.now()-t:0}takePictures(){return this.drawn.splice(0).map(({bitmap:e,copies:t})=>({bitmap:e,parts:t.map(({slot:e,...t})=>({...t,surface:e.surface,cast:e.shadow}))}))}discard(){for(let{bitmap:e}of this.drawn)e.close();this.drawn.length=0}draw(e,t){this.discard();let n={underlay:0,frost:0,glass:0,copy:0,surfaces:0,partial:0,pixels:0,held:0},i=this.gpu;if(!i||this.gl.isContextLost())return n;let a=this.gl;this.frameIndex+=1,i.frost.beginFrame();let{width:o,height:s,dpr:c}=e.viewport;if(o<=0||s<=0)return n;let l=Math.min(c,this.maxTexture/o,this.maxTexture/s),u=Math.max(1,Math.round(o*l)),d=Math.max(1,Math.round(s*l));(u!==this.sceneWidth||d!==this.sceneHeight)&&this.resizeScene(u,d);let f=this.viewBuf;f[0]=0,f[1]=0,f[2]=o,f[3]=s;let p=performance.now(),m=p,h=this.viewportBuf;h.width=o,h.height=s;let g=this.list.scrollOffsets(e.scroll);Xt(g,this.lastOffsets)||(this.scrollVersion+=1,this.lastOffsets.length!==g.length&&(this.lastOffsets=new Float32Array(g.length)),this.lastOffsets.set(g));let _=this.lastOffsets;this.list.assignAnchors(e.surfaces,_),this.list.assignAnchors(e.offscreen,_);let v=this.plansBuf;v.length=0;let y=this.planned;y.clear();let b=null,x=1/0;for(let t of e.surfaces){let n=this.slots.get(t.id);if(!n)continue;let r=pt(t,this.factsFor(t),this.list.ownerSpan(t.id),f,c);if(!(O(r.shows)&&O(r.paint))){if(y.add(t.id),V(r)&&!Number.isNaN(n.signatureLo)){if(n.seenFrame===e.sequence)continue;b&&b.slot.seenAt<=n.seenAt?x=Math.min(x,n.seenAt):(b&&(x=Math.min(x,b.slot.seenAt)),b={plan:r,slot:n})}else n.seenFrame=e.sequence,n.seenAt=p,v.push(r)}}b&&(b.slot.seenAt+400<=p?(b.slot.seenFrame=e.sequence,b.slot.seenAt=p,v.push(b.plan)):x=b.slot.seenAt);let S=x===1/0?0:Math.max(50,x+400-p);for(let[e,t]of this.slots)y.has(e)||wt(t);v.sort(At);for(let e=0;e<v.length;e+=1){let t=v[e],{material:n,shapes:r}=t.facts;H.begin(),Vt(H,t.surface,r.lo,r.hi,n.lo,n.hi),H.exact(this.list.ownerVersion(t.surface.id)),this.hashOwnerScroll(t.surface.id),H.finish(),t.selfLo=H.lo,t.selfHi=H.hi}let C=[];for(let e=0;e<v.length;e+=1){let t=v[e],n=0,r=t.surface.rank;for(let i=0;i<e;i+=1){let e=v[i];if(e.surface.rank>=r)break;V(e)||e.level<n||(j(e.ink,t.paint)||j(t.ink,e.paint))&&(n=e.level+1)}t.level=n;let i=C[n];i||(i=[],C[n]=i),i.push(t)}let w=C.map(()=>[]);for(let e=C.length-1;e>=0;--e){let t=w[e+1]??[];for(let n of C[e]??[])t=ee(t,A(n.paint,f));w[e]=t}let T=[];for(let e=0;e<C.length;e+=1){let t=T[e-1];if(!t){H.begin(),H.exact(this.list.pageVersion),H.exact(this.scrollVersion),H.exact(u),H.exact(d),H.finish(),T.push({key:\`page\`,signature:\`\${this.list.pageVersion}:\${this.scrollVersion}:\${u}x\${d}\`,lo:H.lo,hi:H.hi,layer:this.page});continue}let n=(C[e-1]??[]).filter(e=>!V(e)),r=w[e]??[];if(!n.some(e=>r.some(t=>j(e.ink,t)))){T.push(t);continue}let i=this.layers[e]??={target:null,signature:\`\`,valid:[],usedAt:0,paintedAt:-1/0};H.begin(),H.pair(t.lo,t.hi);for(let e of n)Pt(e.ink,i.valid,r)&&H.pair(e.selfLo,e.selfHi);H.finish(),T.push({key:\`layer\${e}\`,signature:\`\${H.lo}:\${H.hi}\`,lo:H.lo,hi:H.hi,layer:i})}for(let e of v){let t=e.surface.screen;H.begin(),H.exact(this.list.pageStamp(e.paint,_));let n=this.list.pageMovers(e.paint,f,_);H.exact(n.flat.length);for(let e of n.flat)H.exact(e);for(let e of n.scrollers)H.exact(this.list.scrollerId(e)),H.exact(W(((_[e*4]??0)-t.x)*l)),H.exact(W(((_[e*4+1]??0)-t.y)*l));H.exact(W(t.x*l)&Jt-1),H.exact(W(t.y*l)&Jt-1);let{reach:r}=e;H.exact(r[0]<0?W(-t.x*l):NaN),H.exact(r[1]<0?W(-t.y*l):NaN),H.exact(r[2]>o?W((o-t.x)*l):NaN),H.exact(r[3]>s?W((s-t.y)*l):NaN),H.exact(u/o),H.exact(d/s),H.exact(t.width),H.exact(t.height),H.finish();let i=H.lo,a=H.hi;this.onPage&&e.sigma>0&&(H.begin(),H.pair(i,a),this.hashOwn(e),H.finish(),e.stillLo=H.lo,e.stillHi=H.hi),H.begin(),H.pair(i,a);let c=e.surface.rank;for(let n=0;n<v.length;n+=1){let r=v[n];if(r===e||r.surface.rank>=c)break;mt(r,e)&&(H.pair(r.lo,r.hi),H.exact(W((r.surface.screen.x-t.x)*l)),H.exact(W((r.surface.screen.y-t.y)*l)))}H.finish(),e.backdropLo=H.lo,e.backdropHi=H.hi,H.begin(),H.pair(e.backdropLo,e.backdropHi),this.hashOwn(e),H.finish(),e.lo=H.lo,e.hi=H.hi}let E=this.waitingBuf;E.length=0;let D=this.dirtyBuf;D.length=0;for(let e=0;e<v.length;e+=1){let t=v[e],n=this.slots.get(t.surface.id);n&&(O(t.footprint)?wt(n):(n.signatureLo!==t.lo||n.signatureHi!==t.hi)&&(!this.onPage||V(t)||t.sigma<=0||n.stillLo!==t.stillLo||n.stillHi!==t.stillHi||_t(t,v,n.under)>.5?D.push(t):E.push({plan:t,slot:n})))}if(E.length){E.sort(jt);let e=e=>e.drawnAt+400-p;e(E[0].slot)<=0&&D.push(E.shift().plan),E[0]&&(n.held=Math.max(1,e(E[0].slot))),E.length=0}S&&(n.held=n.held?Math.min(n.held,S):S);let k=this.regions;k.clear();let M=this.drawnBuf;M.length=0;for(let e=0;e<D.length;e+=1){let t=D[e],n=this.slots.get(t.surface.id);if(!n)continue;let r=this.changedRegion(t,n);O(r)?(n.signatureLo=t.lo,n.signatureHi=t.hi):(M.push(t),k.set(t,r))}D.length=0;let N=this.castsDue(v);if(n.surfaces=M.length,e.trace&&(n.redrawn=M.map(e=>e.surface.id)),!M.length&&!N.length)return v.length=0,this.sweep(i),n;let P=this.unmeasuredBuf;P.length=0;for(let e=0;e<v.length;e+=1){let t=v[e];!k.has(t)&&i.meter.awaits(t.surface.id)&&P.push(t)}let F=C.map(()=>[]),I=this.frostNeed;I.clear();let L=this.active;L.clear();for(let e of M)L.add(e);for(let e of P)L.add(e);for(let e=C.length-1;e>=0;--e){let t=F[e+1]??[],n=t;for(let r of C[e]??[]){if((V(r)||!Pt(r.ink,[],t))&&!L.has(r))continue;n=ee(n,r.paint);let i=T[e];if(!i||r.sigma<=0)continue;let a=qt(i,r.sigma,r.gamma),o=I.get(a);o?o.push(r.read):I.set(a,[r.read])}F[e]=n}for(let e of M)e.set.shapes.length&&i.glass.prepare(e.set);i.painter.sync(this.list,this.atlas,this.list.clipVersion),i.painter.setFrame(_,this.scrollVersion,()=>this.ownerTable(e.surfaces,_));let te=this.place(M,k,N),ne=this.packOverflow;ne.reset(this.canvas.width,this.canvas.height);let R=this.frosts;R.clear();let re=(e,r)=>{if(e.sigma<=0)return null;let a=qt(r,e.sigma,e.gamma),o=R.get(a);if(!o){let s=t?performance.now():0,c=r.layer.target;if(!c)return null;o=i.frost.ensure(r.key,{target:c,signature:r.signature,valid:r.layer.valid},e.sigma,e.gamma,I.get(a)??[e.read],h),R.set(a,o),t&&(n.frost+=performance.now()-s)}return o},ie=[],z=this.jobs;z.length=0,this.textureOrder.clear();for(let e of N){let{cast:t,width:n,height:r}=e;if(e.spot=te.get(e)??ne.place(n,r),!e.spot)continue;let[i,a]=e.spot;ie.push({slot:t,x:i,y:a,width:n,height:r,dx:0,dy:0,canvasWidth:n,canvasHeight:r})}let ae=-1;for(let e of L)ae=Math.max(ae,e.level);for(let e=0;e<=ae;e+=1){let r=T[e],a=C[e];if(r&&a){t&&(m=performance.now()),e===0?this.ensurePage(i,r,F[0]??[],l,f):r.key!==T[e-1]?.key&&this.ensureLayer(i,r,T[e-1],C[e-1]??[],F[e]??[],l,f,h,re),r.layer.usedAt=this.frameIndex,t&&(n.underlay+=performance.now()-m);for(let e of a){let a=k.get(e),o=this.slots.get(e.surface.id);if(!a||!o)continue;let s=r.layer.target;if(!s)continue;let c=a[2]-a[0],u=a[3]-a[1];(c!==e.width||u!==e.height)&&(n.partial+=1),n.pixels+=c*u;let d=re(e,r);t&&(m=performance.now());let f=te.get(e)??ne.place(c,u);if(f||=(this.drawJobs(i,z,N.splice(0),h),z.length=0,n.copy+=this.take(ie,t),ie=[],ne.reset(),ne.place(c,u)),!f)continue;let g=this.labelsFor(i,e,o,l),_={plan:e,x:f[0]-a[0],y:f[1]-a[1],region:a,backdrop:s,frost:d,labels:g,backdropKey:this.textureKey(s.texture),frostKey:d?this.textureKey(d.texture):-1};if(o.signatureLo=e.lo,o.signatureHi=e.hi,o.stillLo=e.stillLo,o.stillHi=e.stillHi,o.drawnAt=p,this.onPage&&e.sigma>0){o.under.clear();let t=e.surface.rank;for(let n=0;n<v.length;n+=1){let r=v[n];if(r.surface.rank>=t)break;mt(r,e)&&o.under.set(r.surface.id,gt(e,r))}}z.push(_),ie.push({slot:o,x:f[0],y:f[1],width:c,height:u,dx:a[0],dy:a[1],canvasWidth:e.width,canvasHeight:e.height}),t&&(n.glass+=performance.now()-m)}}}this.drawJobs(i,z,N,h),z.length=0;for(let e of P){let t=T[e.level]?.layer.target;t&&this.measure(i,e,t,h)}return L.clear(),k.clear(),te.clear(),R.clear(),I.clear(),v.length=0,M.length=0,P.length=0,N.length=0,r(a).unclip(),n.copy+=this.take(ie,t),i.meter.flush(),r(a).unclip(),i.backlog.add(t?performance.now():p),this.sweep(i),n}reset(){let e=this.gl;this.discard();for(let t of this.slots.values())h(e,t.labels);this.slots.clear(),this.kept.clear(),this.facts.clear(),h(e,this.page.target);for(let t of this.layers)h(e,t?.target);this.page={target:null,signature:\`\`,valid:[],usedAt:0,paintedAt:-1/0},this.layers=[],this.sceneWidth=0,this.sceneHeight=0,this.scrollVersion=0,this.lastOffsets=/* @__PURE__ */ new Float32Array,this.frameIndex=0,this.compactedAt=-1/0,this.recentCount=0,this.recentNext=0,this.list.reset(),this.atlas.reset(),i(e),this.gpu&&(this.gpu.painter.reset(),this.gpu.frost.reset(),this.gpu.meter.reset(),this.gpu.backlog.clear())}dispose(){let e=this.gl;if(this.discard(),this.gpu&&(this.gpu.painter.dispose(),this.gpu.frost.dispose(),this.gpu.glass.dispose(),this.gpu.meter.dispose(),this.gpu.backlog.clear()),this.starting){let{item:t,frost:n,glass:r,measure:i}=this.starting;d(e,t),n&&(d(e,n.down),d(e,n.blur)),d(e,r),i&&d(e,i),this.starting=null}h(e,this.page.target);for(let t of this.layers)h(e,t?.target);for(let t of this.slots.values())h(e,t.labels);this.atlas.dispose(),this.slots.clear(),e.getExtension(\`WEBGL_lose_context\`)?.loseContext()}resizeScene(e,t){this.forgetMeasurements(this.gpu),h(this.gl,this.page.target);for(let e of this.layers)h(this.gl,e?.target);this.page={target:null,signature:\`\`,valid:[],usedAt:0,paintedAt:-1/0},this.layers=[],this.sceneWidth=e,this.sceneHeight=t}factsFor(e){let t=this.facts.get(e.id);if(t&&t.material.material===e.material&&t.shapes.shapes===e.shapes)return t;let n=t&&t.material.material===e.material?t.material:yt(e.material),r=t&&t.shapes.shapes===e.shapes?t.shapes:xt(e),i=t!==void 0&&t.shapes===r&&t.material.shadowReach===n.shadowReach,a={material:n,shapes:r,draw:i?t.draw:Dt(r.set,n.shadowReach),boxes:i?t.boxes:Et(r.set,n.shadowReach)};return this.facts.set(e.id,a),a}textureKey(e){let t=this.textureOrder.get(e);return t===void 0&&(t=this.textureOrder.size,this.textureOrder.set(e,t)),t}ownerTable(e,t){let n=this.list.ownerSlots(),r=Math.max(1,n.size)*8;this.ownerBuf.length===r?this.ownerBuf.fill(0):this.ownerBuf=new Float32Array(r);let i=this.ownerBuf,a=this.ownerById;a.clear();for(let t of e)a.set(t.id,t);for(let[e,r]of n){if(e===0)continue;let n=a.get(e),o=this.list.ownerBaseScroller(e),s=r*8;if(n){let[e,t]=pe(n);i[s]=n.screen.x,i[s+1]=n.screen.y,i[s+2]=e,i[s+3]=t}else i[s+2]=1,i[s+3]=1;i[s+4]=t[o*4]??0,i[s+5]=t[o*4+1]??0}return a.clear(),i}changedRegion(e,t){let n=e.surface,r=e.set,{material:i,boxes:a}=e.facts,o=e.facts.shapes.hashes,s=[0,0,e.width,e.height],c=r.shapes.length;H.begin(),H.exact(e.width),H.exact(e.height),H.exact(e.dpr),H.exact(n.bleed.length);for(let e of n.bleed)H.exact(e);H.exact(n.size.width),H.exact(n.size.height),n.cast&&r.lensEnd===r.bodyEnd?(H.text(e.surface.material.kind),H.text(e.surface.material.appearance)):H.pair(i.wholeLo,i.wholeHi),H.flag(n.cast!==void 0),H.flag(n.labelsInGlass),n.labelsInGlass&&(H.exact(this.list.ownerVersion(n.id)),this.hashOwnerScroll(n.id)),H.exact(r.bodyEnd),H.exact(r.lensEnd),H.exact(c),H.finish();let l=H.lo,u=H.hi;H.begin(),H.pair(e.backdropLo,e.backdropHi),H.pair(i.lo,i.hi),H.finish();let d=H.lo,f=H.hi,p=t.shown;if(t.shown={wholeLo:l,wholeHi:u,insideLo:d,insideHi:f,shapes:o,boxes:a},!p||p.wholeLo!==l||p.wholeHi!==u)return s;let m=p.insideLo!==d||p.insideHi!==f?e.facts.shapes.inside:D;if(p.shapes!==o||p.boxes!==a)for(let e=0;e<c;e+=1)(o[e*2]!==p.shapes[e*2]||o[e*2+1]!==p.shapes[e*2+1])&&(m=k(m,k(a[e]??D,p.boxes[e]??D)));if(O(m))return D;for(let e=!0;e;){e=!1;for(let t=r.bodyEnd;t<r.lensEnd;t+=1){let n=a[t];n&&!M(m,n)&&j(m,n)&&(m=k(m,n),e=!0)}}let[h,,,g]=n.bleed,_=F(N([m[0]+g,m[1]+h,m[2]+g,m[3]+h],1/e.dpr),e.dpr,e.width,e.height);return kt(_)>.7*kt(s)?s:_}marginFor(e,t){if(t)return 64;let n=this.frameIndex-e.paintedAt<=2;return e.paintedAt=this.frameIndex,n?0:64}ensurePage(e,t,n,i,a){let o=t.layer,s=o.signature===t.signature&&o.target!==null,c=s?n.filter(e=>!te(o.valid,e)):n;if(!c.length)return;let l=this.marginFor(o,s),u=this.gl;o.target??=m(u,this.sceneWidth,this.sceneHeight);let d=r(u);s||(d.framebuffer(o.target.framebuffer),_(u));let f=[],[p,h,g,v]=this.list.backdrop;for(let t of c){let n=F(A(N(t,l),a),i,this.sceneWidth,this.sceneHeight);O(n)||(d.framebuffer(o.target.framebuffer),d.viewport(0,0,this.sceneWidth,this.sceneHeight),d.scissor(n[0],n[1],n[2]-n[0],n[3]-n[1]),d.clear(p*v,h*v,g*v,v),e.painter.paint(0,o.target,{space:0,localOrigin:[0,0],scale:i,region:n},this.atlas),f.push(Yt(n,i)))}o.valid=ne(s?o.valid:[],f),o.signature=t.signature}ensureLayer(e,t,n,i,a,o,s,c,l){let u=t.layer,d=n?.layer.target;if(!n||!d)return;let f=u.signature===t.signature&&u.target!==null,p=f?a.filter(e=>!te(u.valid,e)):a;if(!p.length)return;let h=this.marginFor(u,f),g=this.gl,v=u.target??=m(g,this.sceneWidth,this.sceneHeight),y=[],b=[];for(let e of p){let t=A(A(N(e,h),L(n.layer.valid,e)),s),r=F(t,o,this.sceneWidth,this.sceneHeight);O(r)||b.push({region:t,pixels:r})}let x=[];for(let t of i){if(V(t))continue;let r=!1;for(let e=0;e<b.length;e+=1)if(j(t.ink,b[e].region)){r=!0;break}if(!r)continue;let i=this.slots.get(t.surface.id);x.push({plan:t,labels:i?this.labelsFor(e,t,i,o):null,frost:l(t,n)})}let S=r(g);!f&&b.length>0&&(S.framebuffer(v.framebuffer),_(g));let C=this.layerOwners;for(let{region:t,pixels:n}of b){S.unclip(),S.framebuffer(v.framebuffer),S.readFrom(d.framebuffer),g.blitFramebuffer(n[0],n[1],n[2],n[3],n[0],n[1],n[2],n[3],g.COLOR_BUFFER_BIT,g.NEAREST);let r=!0;for(let e=0;e<x.length&&r;e+=1){let n=x[e].plan.ink;if(j(n,t))for(let i=e+1;i<x.length;i+=1){let e=x[i].plan.ink;if(j(e,t)&&j(n,e)){r=!1;break}}}if(r){C.length=0;for(let{plan:n,labels:r,frost:i}of x){if(!j(n.ink,t))continue;let a=n.surface,[s,l]=n.scale;e.glass.draw({surface:a,set:n.set,framebuffer:v.framebuffer,targetWidth:this.sceneWidth,targetHeight:this.sceneHeight,scissor:F(A(n.ink,t),o,this.sceneWidth,this.sceneHeight),fragToLocal:[1/(o*s),1/(o*l),-a.screen.x/s,-a.screen.y/l],pixel:1/(o*Math.min(s,l)),backdrop:d.texture,viewport:c,frost:i,labels:r,blend:!0,opacity:a.opacity}),!(a.labelsInGlass&&r)&&e.painter.hasItems(a.id)&&C.push(a.id)}C.length&&=(e.painter.paintMany(C,v,{space:0,localOrigin:[0,0],scale:o,region:n},this.atlas),0)}else for(let{plan:r,labels:i,frost:a}of x){if(!j(r.ink,t))continue;let s=r.surface,[l,u]=r.scale;e.glass.draw({surface:s,set:r.set,framebuffer:v.framebuffer,targetWidth:this.sceneWidth,targetHeight:this.sceneHeight,scissor:F(A(r.ink,t),o,this.sceneWidth,this.sceneHeight),fragToLocal:[1/(o*l),1/(o*u),-s.screen.x/l,-s.screen.y/u],pixel:1/(o*Math.min(l,u)),backdrop:d.texture,viewport:c,frost:a,labels:i,blend:!0,opacity:s.opacity}),!(s.labelsInGlass&&i)&&e.painter.hasItems(s.id)&&e.painter.paint(s.id,v,{space:0,localOrigin:[0,0],scale:o,region:n},this.atlas)}y.push(Yt(n,o))}u.valid=ne(f?u.valid:[],y),u.signature=t.signature}labelsFor(e,t,n,i){let a=t.surface;if(!a.labelsInGlass||!e.painter.hasItems(a.id))return null;let o=this.gl,s=t.set.shapes[0]?.selectionColor&&t.dpr<2&&Math.max(t.width,t.height)*2<=this.maxTexture,c=t.dpr*(s?2:1),l=s?1:a.bleed[0],u=s?1:a.bleed[3],d=s?Math.ceil((a.size.width+2)*c):t.width,f=s?Math.ceil((a.size.height+2)*c):t.height;if(n.labels&&n.labels.width===d&&n.labels.height===f||(h(o,n.labels),n.labels=m(o,d,f),n.labelSigLo=NaN,n.labelSigHi=NaN),H.begin(),H.exact(this.list.ownerVersion(a.id)),this.hashOwnerScroll(a.id),H.numbers(a.bleed),H.exact(c),H.exact(i),H.finish(),n.labelSigLo!==H.lo||n.labelSigHi!==H.hi){let t=r(o);t.framebuffer(n.labels.framebuffer),t.unclip(),t.clear(0,0,0,0),e.painter.paint(a.id,n.labels,{space:1,localOrigin:[u,l],scale:c,region:[0,0,d,f]},this.atlas),n.labelSigLo=H.lo,n.labelSigHi=H.hi}return{texture:n.labels.texture,map:[c/d,c/f,u*c/d,l*c/f]}}drawJobs(e,t,n,i){if(!t.length&&!n.length)return;let a=this.gl,o=r(a);o.framebuffer(null),o.viewport(0,0,this.canvas.width,this.canvas.height),o.unclip(),o.clear(0,0,0,0);let s=this.sortedJobs;s.length=0;for(let e of t)s.push(e);s.sort(Nt);for(let t of s)this.drawPlaceholder(e,t,i);s.length=0;for(let t of n)this.drawCast(e,t,i);for(let{plan:n,backdrop:r}of t)this.measure(e,n,r,i)}measure(e,t,n,r){let i=Ot(t);O(i)||e.meter.measure(t.surface.id,n.texture,i,r)}forgetMeasurements(e){if(e)for(let t of e.meter.forget()){let e=this.slots.get(t);e&&wt(e)}}hashOwn({surface:e,facts:t,dpr:n}){let{material:r,shapes:i}=t;Ht(H,e,i.lo,i.hi,r.lo,r.hi),H.exact(this.list.ownerVersion(e.id)),this.hashOwnerScroll(e.id),H.exact(n)}hashOwnerScroll(e){let t=this.list.ownerScrollers(e);if(!t.length)return;let n=this.lastOffsets,r=this.list.ownerBaseScroller(e);for(let e of t)H.exact(this.list.scrollerId(e)),H.exact(Math.fround((n[e*4]??0)-(n[r*4]??0))),H.exact(Math.fround((n[e*4+1]??0)-(n[r*4+1]??0)))}drawPlaceholder(e,{plan:t,x:n,y:r,region:i,backdrop:a,frost:o,labels:s},c){let l=t.surface,{width:u,height:d,dpr:f}=t,[p,m,h,g]=l.bleed,_=this.canvas.height;if(t.set.shapes.length===0)return;let v=A(t.facts.draw,[-g,-p,l.size.width+m,l.size.height+h]),y=A(F([v[0]+g,v[1]+p,v[2]+g,v[3]+p],f,u,d),i);O(y)||e.glass.draw({surface:l,set:t.set,framebuffer:null,targetWidth:this.canvas.width,targetHeight:_,scissor:[n+y[0],_-r-y[3],n+y[2],_-r-y[1]],fragToLocal:[1/f,-1/f,-n/f-g,(_-r)/f-p],pixel:1/f,backdrop:a.texture,viewport:c,frost:o,labels:s,blend:!1,opacity:1,cast:l.cast!==void 0})}castsDue(e){let t=this.castsBuf;t.length=0;for(let n of e){let{cast:e,size:r,material:i}=n.surface,a=this.slots.get(n.surface.id)?.cast;if(!a||!e)continue;let{shadow:o}=i,{bodyEnd:s}=n.set;H.begin(),H.numbers(e),H.exact(r.width),H.exact(r.height),H.exact(n.dpr),H.exact(s);for(let e=0;e<s*2;e+=1)H.exact(n.facts.shapes.hashes[e]);if(H.flag(o!==null),o&&(H.exact(o.x),H.exact(o.y),H.exact(o.blur),H.exact(o.spread),H.exact(o.color[3])),H.finish(),a.lo===H.lo&&a.hi===H.hi)continue;a.lo=H.lo,a.hi=H.hi;let c=Math.max(1/n.dpr,(o?.blur??0)/2/4),[l,u,d,f]=e,p=Math.max(1,Math.ceil((r.width+f+u)/c)),m=Math.max(1,Math.ceil((r.height+l+d)/c));t.push({cast:a,plan:n,width:p,height:m,spot:null})}return t}drawCast(e,{plan:t,width:n,height:r,spot:i},a){let{surface:o,set:s}=t;if(!i||!o.cast||!o.material.shadow||!s.bodyEnd)return;let[c,l]=i,[u,d,f,p]=o.cast,m=(o.size.width+p+d)/n,h=(o.size.height+u+f)/r,g=this.canvas.height-l;e.glass.drawCast({surface:o,set:{...s,shapes:s.shapes.slice(0,s.bodyEnd),lensEnd:s.bodyEnd},framebuffer:null,targetWidth:this.canvas.width,targetHeight:this.canvas.height,scissor:[c,g-r,c+n,g],fragToLocal:[m,-h,-c*m-p,g*h-u],pixel:Math.max(m,h),backdrop:e.glass.empty,viewport:a,frost:null,labels:null,blend:!1,opacity:1})}take(e,t){if(!e.length)return 0;let n=t?performance.now():0;return this.drawn.push({bitmap:this.canvas.transferToImageBitmap(),copies:e}),t?performance.now()-n:0}copy(e,t){let{slot:n,x:r,y:i,width:a,height:o,dx:s,dy:c,canvasWidth:l,canvasHeight:u}=t,{canvas:d,context:f}=n;d&&f&&((d.width!==l||d.height!==u)&&(d.width=l,d.height=u,n.compositeOp=\`source-over\`),a===l&&o===u?n.compositeOp!==\`copy\`&&(f.globalCompositeOperation=\`copy\`,n.compositeOp=\`copy\`):(n.compositeOp!==\`source-over\`&&(f.globalCompositeOperation=\`source-over\`,n.compositeOp=\`source-over\`),f.clearRect(s,c,a,o)),f.drawImage(e,r,i,a,o,s,c,a,o))}place(e,t,n){let r=this.spots;r.clear();let i=this.placeItems;i.length=0;let a=0,o=0;for(let n=0;n<e.length;n+=1){let r=e[n],s=t.get(r),c=s?s[2]-s[0]:r.width,l=s?s[3]-s[1]:r.height;i.push({what:r,w:c,h:l}),a+=c*l,c>o&&(o=c)}for(let e=0;e<n.length;e+=1){let t=n[e];i.push({what:t,w:t.width,h:t.height}),a+=t.width*t.height,t.width>o&&(o=t.width)}i.sort(Mt);let s=this.packPrimary,c=(e,t)=>{r.clear(),s.reset(e,t);for(let e=0;e<i.length;e+=1){let t=i[e],n=s.place(t.w,t.h);if(!n)return!1;r.set(t.what,n)}return!0},l=Math.min(this.maxCanvas,Zt(Math.max(o,Math.sqrt(a)*1.25,128),128)),u=this.packDry;u.reset(l,this.maxCanvas);for(let e=0;e<i.length;e+=1){let t=i[e];u.place(t.w,t.h)}let d=Math.min(this.maxCanvas,Zt(Math.max(u.used,128),128));this.recentWidths[this.recentNext]=l,this.recentHeights[this.recentNext]=d,this.recentNext=(this.recentNext+1)%60,this.recentCount=Math.min(this.recentCount+1,60);let f=0,p=0,m=this.canvas.width*this.canvas.height,h=!1;for(let e=1;e<=this.recentCount;e+=1){let t=(this.recentNext+60-e)%60;if(f=Math.max(f,this.recentWidths[t]??0),p=Math.max(p,this.recentHeights[t]??0),this.onPage&&e===12&&m>2*f*p){this.recentCount=e,h=!0;break}}return h||=this.recentCount>=60&&m>2*f*p,!h&&c(this.canvas.width,this.canvas.height)?(i.length=0,r):(this.canvas.width=Math.max(l,f),this.canvas.height=Math.max(d,p),c(this.canvas.width,this.canvas.height)||r.clear(),i.length=0,r)}sweep(e){e.frost.sweep();for(let t=0;t<this.layers.length;t+=1){let n=this.layers[t];n?.target&&this.frameIndex-n.usedAt>120&&(this.forgetMeasurements(e),h(this.gl,n.target),n.target=null,n.signature=\`\`,n.valid=[])}}};function dt(e,t){return t?{item:lt.begin(e),frost:Te.begin(e),glass:$e.begin(e),measure:rt.begin(e)}:{item:lt.begin(e),glass:$e.begin(e)}}function ft(e,t){let{item:n,frost:r,glass:i,measure:a}=t,o=null,s=null,c=null;try{o=new lt(e,n),s=new Te(e,r),c=new $e(e,i);let t=new rt(e,a);return{painter:o,frost:s,glass:c,meter:t,backlog:new E(e)}}catch(t){throw o?o.dispose():d(e,n),s?s.dispose():r&&(d(e,r.down),d(e,r.blur)),c?c.dispose():d(e,i),a&&d(e,a),t}}function pt(e,t,n,r,i){let a=pe(e),o=vt(e,a,t.shapes.read),s=A(o,r),{sigma:c,gamma:l,frostReach:u}=t.material,d=c>0?A(N(s,u),r):s,f=c>0?N(o,u):o,[p,m,h,g]=e.bleed,_=([t,n,i,o])=>A(vt(e,a,[-o,-t,e.size.width+n,e.size.height+i]),r),v=_(e.bleed),y=e.cast?k(v,_(e.cast)):v;return{ink:n?A(vt(e,a,k(t.draw,n)),y):y,shows:y,surface:e,facts:t,set:t.shapes.set,scale:a,read:s,paint:d,reach:f,footprint:v,sigma:c,gamma:l,width:Ct(e.size.width+g+m,i),height:Ct(e.size.height+p+h,i),dpr:i,level:0,selfLo:0,selfHi:0,lo:0,hi:0,backdropLo:0,backdropHi:0,stillLo:0,stillHi:0}}let V=e=>e.surface.opacity<=0,mt=(e,t)=>!V(e)&&e.surface.rank<t.surface.rank&&j(e.ink,t.paint),ht=({surface:e,scale:t,facts:n})=>vt(e,t,n.shapes.inside),gt=({surface:e},t)=>{let{x:n,y:r}=e.screen,[i,a,o,s]=ht(t);return[i-n,a-r,o-n,s-r]};function _t(e,t,n){let r=ht(e),i=0,a=0;for(let o of t){if(!mt(o,e))continue;a+=1;let s=n.get(o.surface.id);if(!s)return 1/0;let c=gt(e,o),l=e.sigma;for(let n of t)n.sigma>l&&mt(o,n)&&mt(n,e)&&M(ht(n),r)&&(l=n.sigma);for(let e=0;e<4;e+=1)i=Math.max(i,Math.abs(c[e]-s[e])/l)}return a===n.size?i:1/0}function vt(e,t,n){return O(n)?D:[e.screen.x+n[0]*t[0],e.screen.y+n[1]*t[1],e.screen.x+n[2]*t[0],e.screen.y+n[3]*t[1]]}function yt(e){U.begin(),Gt(U,e),U.finish();let t=U.lo,n=U.hi;U.begin(),U.text(e.kind),U.text(e.appearance),Kt(U,e.shadow),U.finish();let r=e.frost>=.5?Math.round(e.frost*2)/2:0,i=e.shadow;return{material:e,lo:t,hi:n,wholeLo:U.lo,wholeHi:U.hi,sigma:r,gamma:Ye(e),frostReach:Se(r),shadowReach:i&&i.color[3]>0?bt(i)+Math.max(Math.abs(i.x),Math.abs(i.y))+Math.max(0,i.spread):0}}function bt(e){let t=e.blur/2,n=e=>{let t=e*Math.SQRT1_2,n=1+t*(.278393+t*(.230389+t*(972e-6+t*.078108)));return .5/(n*n*n*n)},r=0;for(;r<3&&e.color[3]*n(r)>.000980392156862745;)r+=.125;return r*t}function xt(e){let t=Be(e),n=t.merge.reduce((e,t)=>Math.max(e,t),0),r=D,i=D,a=[];return t.shapes.forEach((e,o)=>{let s=Tt(e.rect);o<t.bodyEnd&&(r=k(r,s)),i=k(i,N(s,n+3)),U.begin(),Wt(U,e),U.exact(t.merge[o]??NaN),U.finish(),a.push(U.lo,U.hi)}),U.begin(),Ut(U,e.shapes),U.finish(),{shapes:e.shapes,set:t,variant:Je(t),read:Ue(t),body:r,inside:i,lo:U.lo,hi:U.hi,hashes:a}}let St=(e,t,n)=>{let r=t?.getContext(\`2d\`,{alpha:!0})??null;if(t&&!r)throw Error(\`Cannot present glass without a worker 2D canvas\`);return{surface:e,shadow:n,canvas:t,context:r,compositeOp:\`source-over\`}},Ct=(e,t)=>Math.min(8192,Math.max(1,Math.ceil(e*t)));function wt(e){e.signatureLo=NaN,e.signatureHi=NaN,e.stillLo=NaN,e.stillHi=NaN,e.shown=null,e.cast&&(e.cast.lo=e.cast.hi=NaN)}function Tt(e){return P(e.x,e.y,e.width,e.height)}function Et(e,n){let r=e.merge.reduce((e,t)=>Math.max(e,t),0);return e.shapes.map((i,a)=>{let o=a<e.bodyEnd?n+3:a<e.lensEnd?t(i)+3:3;return N(Tt(i.rect),o+r)})}function Dt(e,n){let r=Math.max(3,n)+We(e),i=D;return e.shapes.forEach((n,a)=>{let o=r;a>=e.bodyEnd&&a<e.lensEnd&&(o=Math.max(o,t(n))),i=k(i,N(P(n.rect.x,n.rect.y,n.rect.width,n.rect.height),o))}),i}function Ot(e){let t=e.facts.shapes.body;if(O(t))return D;let{screen:n}=e.surface,[r,i]=e.scale;return A(e.read,[n.x+t[0]*r,n.y+t[1]*i,n.x+t[2]*r,n.y+t[3]*i])}function kt(e){return(e[2]-e[0])*(e[3]-e[1])}function At(e,t){return e.surface.rank-t.surface.rank||e.surface.id-t.surface.id}function jt(e,t){return e.slot.drawnAt-t.slot.drawnAt}function Mt(e,t){return t.h-e.h||t.w-e.w}function Nt(e,t){let n=e.plan.facts.material,r=t.plan.facts.material;return e.plan.facts.shapes.variant-t.plan.facts.shapes.variant||e.backdropKey-t.backdropKey||e.frostKey-t.frostKey||n.lo-r.lo||n.hi-r.hi}function Pt(e,t,n){if(O(e))return!1;for(let n of t)if(j(e,n))return!0;for(let t of n)if(!O(t)&&e[0]<t[2]+64&&t[0]-64<e[2]&&e[1]<t[3]+64&&t[1]-64<e[3])return!0;return!1}let Ft=/* @__PURE__ */ new Float64Array(1),It=new Uint32Array(Ft.buffer),Lt=2146435073,Rt=2146435074;var zt=class{lo=0;hi=0;begin(){this.lo=625341585,this.hi=2654435769}finish(){this.lo=Bt(this.lo),this.hi=Bt(this.hi^1540483477)}json(e){Number.isFinite(e)?this.number(e):this.token(Lt)}exact(e){e===e?this.number(e):this.token(2146435078)}optional(e){e===void 0?this.token(Rt):e===null?this.token(Lt):this.json(e)}flag(e){this.token(e===void 0?Rt:e?2146435075:2146435076)}text(e){this.exact(e.length);for(let t=0;t<e.length;t+=1)this.word(e.charCodeAt(t))}numbers(e){if(e===void 0)return this.token(Rt);if(e===null)return this.token(Lt);this.exact(e.length);for(let t of e)typeof t==\`number\`?this.json(t):this.token(Lt)}pair(e,t){this.word(e),this.word(t)}present(){this.token(2146435077)}number(e){Ft[0]=e+0,this.word(It[0]??0),this.word(It[1]??0)}token(e){this.word(e),this.word(e)}word(e){let t=Math.imul(e,3432918353);t=t<<15|t>>>17;let n=this.lo^Math.imul(t,461845907);n=n<<13|n>>>19,this.lo=Math.imul(n,5)+3864292196|0;let r=this.hi^Math.imul(e^e>>>15,2246822507);r=Math.imul(r^r>>>13,3266489909),this.hi=r^r>>>16}};function Bt(e){let t=e^e>>>16;return t=Math.imul(t,2246822507),t^=t>>>13,t=Math.imul(t,3266489909),(t^t>>>16)>>>0}let H=new zt,U=new zt;function Vt(e,t,n,r,i,a){e.json(t.screen.x),e.json(t.screen.y),Ht(e,t,n,r,i,a)}function Ht(e,t,n,r,i,a){e.json(t.id),e.json(t.rank),e.json(t.screen.width),e.json(t.screen.height),e.json(t.size.width),e.json(t.size.height),e.pair(n,r),e.pair(i,a),e.json(t.opacity),e.numbers(t.bleed),e.flag(t.cast!==void 0),t.cast&&e.numbers(t.cast),e.flag(t.labelsInGlass)}function Ut(e,t){e.exact(t.length);for(let n of t)Wt(e,n)}function Wt(e,t){e.text(t.role),e.json(t.rect.x),e.json(t.rect.y),e.json(t.rect.width),e.json(t.rect.height),e.numbers(t.radii),e.optional(t.smoothing),e.json(t.lift),e.optional(t.expansion),e.json(t.magnify),e.json(t.alpha),e.json(t.merge),e.flag(!!t.taperMerge),e.numbers(t.tint),t.selectionColor&&e.numbers(t.selectionColor),e.text(t.selectionLens??\`\`),e.flag(!!t.stretchLabels),e.json(t.light)}function Gt(e,t){e.text(t.kind),e.text(t.appearance),e.json(t.frost),e.json(t.bezel),e.json(t.pull),e.json(t.falloff),e.json(t.dispersion),e.json(t.sharp),e.json(t.rimSharp),e.json(t.lift),e.json(t.gain),e.json(t.curve),e.json(t.saturation),e.json(t.shine),e.json(t.sheen),e.json(t.hairline),e.json(t.hairlineCap),e.numbers(t.tint),e.json(t.dim),Kt(e,t.shadow),e.optional(t.lightAngle)}function Kt(e,t){if(t===void 0)return e.optional(void 0);if(t===null)return e.optional(null);e.present(),e.json(t.x),e.json(t.y),e.json(t.blur),e.json(t.spread),e.numbers(t.color)}function qt(e,t,n){return\`\${e.key}|\${t}|\${n}\`}let Jt=64;function W(e){return Math.round(e*64)}function Yt(e,t){return[e[0]/t,e[1]/t,e[2]/t,e[3]/t]}function Xt(e,t){if(e.length!==t.length)return!1;for(let n=0;n<e.length;n+=1)if(e[n]!==t[n])return!1;return!0}function Zt(e,t){return Math.ceil(e/t)*t}var Qt=class{width;height;x=0;y=0;row=0;used=0;constructor(e,t){this.width=e,this.height=t}place(e,t){if(e>this.width||t>this.height||(this.x+e>this.width&&(this.y+=this.row,this.x=0,this.row=0),this.y+t>this.height))return null;let n=[this.x,this.y];return this.x+=e,this.row=Math.max(this.row,t),this.used=Math.max(this.used,this.y+this.row),n}reset(e,t){e!==void 0&&(this.width=e),t!==void 0&&(this.height=t),this.x=0,this.y=0,this.row=0,this.used=0}};let $t=globalThis,en={antialias:!1,alpha:!0,premultipliedAlpha:!0,preserveDrawingBuffer:!1,powerPreference:\`high-performance\`,depth:!1,stencil:!1},G=null,K=null,tn=!1,nn=!1,rn=null,q=0,J=null,Y,an,on=-1/0,sn,X,cn=!1,ln=[],un=null;function dn(){un||(un=new MessageChannel,un.port1.onmessage=e=>{nn&&$(\`worker.commit\`,performance.now()-e.data)}),un.port2.postMessage(performance.now())}let fn=/* @__PURE__ */ new Set,pn=/* @__PURE__ */ new Map,mn,hn=.02,Z,gn=/* @__PURE__ */ new Map;function _n(){if(Z!==void 0||!G||G.lost)return;let e=G.nextReadingPollMs(4);e>=0&&(Z=setTimeout(vn,e))}function vn(){if(Z=void 0,!G||G.lost)return;let e;try{e=G.readings()}catch(e){Q(Nn(e));return}let t=[];for(let n of e){let e=gn.get(n.id);e&&Math.abs(e.luma-n.luma)<hn&&Math.abs(e.contrast-n.contrast)<hn&&Math.abs(e.bright-n.bright)<hn&&Math.abs(e.detail-n.detail)<hn||(gn.set(n.id,n),t.push(n))}t.length&&yn({type:\`backdrop\`,readings:t,epoch:q}),_n()}function yn(e){$t.postMessage(e)}function Q(e){fn.has(e)||(fn.add(e),yn({type:\`error\`,message:e,epoch:q}))}function bn(e){if(tn=e.pictures,nn=e.telemetry,q=e.epoch??0,typeof OffscreenCanvas>\`u\`){Q(\`OffscreenCanvas is not available in workers here, so glass cannot be drawn\`);return}if(tn&&!rn)try{rn=/* @__PURE__ */ new ArrayBuffer(268435456)}catch{}K=new OffscreenCanvas(256,256);let t=K.getContext(\`webgl2\`,{...en,desynchronized:tn});if(!t)Q(\`WebGL2 is not available in workers here, so glass cannot be drawn\`);else{K.addEventListener(\`webglcontextlost\`,e=>{e.preventDefault(),G?.lose(),cn=!1,X&&clearTimeout(X),X=void 0,yn({type:\`lost\`,epoch:q})}),K.addEventListener(\`webglcontextrestored\`,()=>{let e=K?.getContext(\`webgl2\`,{...en,desynchronized:tn})??null;if(G&&e){try{G.restore(e)}catch(e){Q(Nn(e));return}yn({type:\`ready\`,epoch:q})}});try{G=new ut(K,t,tn)}catch(e){Q(Nn(e));return}xn()}}function xn(){sn=void 0;let e=G;if(!e)return;let t;try{t=e.start()}catch(t){G=null,e.dispose(),Q(Nn(t));return}t?yn({type:\`ready\`,epoch:q}):e.startPending&&(sn=setTimeout(xn,2))}function Sn(e){X===void 0&&cn&&G&&!G.lost&&(X=setTimeout(Cn,e))}function Cn(){if(X=void 0,!G||G.lost)return;if(!G.linksInBackground){let e=performance.now()-on;if(J||Y!==void 0||e<300){Sn(Math.max(16,300-e));return}}let e;try{e=G.warm(ln)}catch(e){Q(Nn(e));return}e&&Sn(G.linksInBackground?16:300)}function wn(e){q=e,Y&&clearTimeout(Y),Y=void 0,clearTimeout(an),Z&&clearTimeout(Z),Z=void 0,J=null,on=-1/0,X&&clearTimeout(X),X=void 0,cn=!1,ln=[],gn.clear(),fn.clear(),jn(!1),G?.reset()}let Tn=[],En={type:\`presented\`,sequence:0,at:0,epoch:0};function Dn(){Y=void 0,kn()}function On(){if(Y)return;let e=on+6.25-performance.now();e<=0?kn():Y=setTimeout(Dn,e)}function kn(){if(!J)return;if(G&&!G.lost&&!G.ready){Y=setTimeout(Dn,1);return}let e=J;J=null,clearTimeout(an);let t=performance.now();on=t;let n=null;if(G&&!G.lost)try{n=G.render(e,nn)}catch(e){Q(Nn(e))}if(_n(),!n||G?.lost)return;n.held&&(an=setTimeout(()=>{J??=e,On()},n.held));let r=G?.takePictures()??[],i=performance.timeOrigin+performance.now();if(!n.redrawn&&!r.length)En.sequence=e.sequence,En.at=i,En.epoch=q,$t.postMessage(En,Tn);else{let t={type:\`presented\`,sequence:e.sequence,at:i,...n.redrawn&&{redrawn:n.redrawn},...r.length&&{pictures:r},epoch:q},a=r.length?r.map(({bitmap:e})=>e):Tn;$t.postMessage(t,a)}cn||(cn=!0,Sn(32)),nn&&(dn(),$(\`worker.present\`,performance.now()-t),$(\`worker.underlay\`,n.underlay),$(\`worker.frost\`,n.frost),$(\`worker.glass\`,n.glass,n.surfaces),$(\`worker.copy\`,n.copy,n.surfaces),n.partial&&$(\`worker.partial\`,0,n.partial),$(\`worker.kpx\`,0,Math.round(n.pixels/1e3)),mn||=setTimeout(An,250))}function $(e,t,n=1){let r=pn.get(e);r?(r.count+=n,r.ms+=t):pn.set(e,{count:n,ms:t})}function An(){if(mn=void 0,!pn.size)return;let e={};for(let[t,n]of pn)e[t]={count:n.count,ms:n.ms};pn.clear(),yn({type:\`telemetry\`,counters:e,epoch:q})}function jn(e){e!==nn&&(nn=e,e||(pn.clear(),mn&&clearTimeout(mn),mn=void 0))}function Mn(){Y&&clearTimeout(Y),clearTimeout(an),sn&&clearTimeout(sn),X&&clearTimeout(X),mn&&clearTimeout(mn),Z&&clearTimeout(Z),G?.dispose(),G=null,K=null,rn=null,$t.close()}function Nn(e){return e instanceof Error?e.message:String(e)}function Pn(e){switch(e.type){case\`start\`:bn(e);return;case\`attach\`:G?.attach(e.surface,e.canvas,e.cast);return;case\`detach\`:G?.detach(e.surface),gn.delete(e.surface);return;case\`display\`:if(G)G.display(e.patch);else for(let t of e.patch.bitmaps)t.image.close();return;case\`frame\`:if(!G)return;J=G.complete(e),On();return;case\`telemetry\`:jn(e.enabled);return;case\`prepare\`:ln=e.motion,Sn(16);return;case\`reset\`:wn(e.epoch);return;case\`dispose\`:Mn();return}}$t.addEventListener(\`message\`,e=>{try{Pn(e.data)}catch(e){Q(Nn(e))}})})();`,n=typeof self<`u`&&self.Blob&&new Blob([`(self.URL || self.webkitURL).revokeObjectURL(self.location.href);`,t],{type:`text/javascript;charset=utf-8`});function r(e){let r;try{if(r=n&&(self.URL||self.webkitURL).createObjectURL(n),!r)throw``;let t=new Worker(r,{name:e?.name});return t.addEventListener(`error`,()=>{(self.URL||self.webkitURL).revokeObjectURL(r)}),t}catch{return new Worker(`data:text/javascript;charset=utf-8,`+encodeURIComponent(t),{name:e?.name})}}var i=()=>typeof Worker<`u`&&typeof OffscreenCanvas<`u`&&typeof HTMLCanvasElement<`u`&&`transferControlToOffscreen`in HTMLCanvasElement.prototype,a=null,o=15e3,s=15e3,c=1,l=!1;function u(){if(!a)return;let e=a;a=null,e.idleTimer!==void 0&&clearTimeout(e.idleTimer),e.detach(),e.worker.postMessage({type:`dispose`},[])}function d(){l||typeof window>`u`||(l=!0,window.addEventListener(`pagehide`,u,{passive:!0}))}var f=!1,p=()=>{f||(f=!0,typeof performance<`u`&&typeof performance.mark==`function`&&performance.mark(`liquid-glass:worker`))};function m(){if(a||!i())return;let t=e();try{let e=new r({name:`liquid-glass`}),n=e=>{e.data.type===`error`&&(s.failure=e.data.message),e.data.type===`lost`&&(s.ready=!1),e.data.type===`ready`&&(s.ready=!0,p())},i=e=>{e.preventDefault(),s.failure=e.message||`The glass worker failed to start`},o=c++,s={worker:e,pictures:t,ready:!1,epoch:o,failure:null,detach:()=>{e.removeEventListener(`message`,n),e.removeEventListener(`error`,i)}};e.addEventListener(`message`,n),e.addEventListener(`error`,i);let l={type:`start`,pictures:t,telemetry:!1,epoch:o};e.postMessage(l,[]),a=s,d()}catch{}}function h(e){if(e.type===`presented`)for(let{bitmap:t}of e.pictures??[])t.close()}function g(e,t){for(let{bitmap:n,parts:r}of e){for(let e of r){let r=t.get(e.surface)?.[e.cast?`cast`:`glass`];if(!r)continue;let{canvas:i}=r,{width:a,height:o,canvasWidth:s,canvasHeight:c,dx:l,dy:u}=e;(i.width!==s||i.height!==c)&&(i.width!==s&&(i.width=s),i.height!==c&&(i.height=c),r.compositeOp=null);let d=r.context??=i.getContext(`2d`);if(!d)continue;let f=a===s&&o===c,p=f?`copy`:`source-over`;r.compositeOp!==p&&(d.globalCompositeOperation=p,r.compositeOp=p),f||d.clearRect(l,u,a,o),d.drawImage(n,e.x,e.y,a,o,l,u,a,o)}n.close()}}function _(e){let t=new Set,n=new Set,l=[],f=null,m=!1,_=!1,v=0,y=null,b=null,x,S=0,C=new Map,w=()=>{x!==void 0&&(clearTimeout(x),x=void 0)},T=t=>{m||(m=!0,w(),l.length=0,b?.(),b=null,f?.terminate(),f=null,e.onError(t))},E=()=>{if(x=void 0,m||_&&!l.length)return;let e=S+s-performance.now();e<=0?T(`The glass worker stopped responding`):x=setTimeout(E,e)},D=()=>{S=performance.now(),x===void 0&&(x=setTimeout(E,s))},O=(e,t=[])=>{if(!f||m)return!1;try{return f.postMessage(e,t),!0}catch(e){return T(e instanceof Error?e.message:String(e)),!1}};if(!i())queueMicrotask(()=>T(`This browser cannot hand canvases to a worker (OffscreenCanvas), so glass cannot be drawn`));else try{let i=null;if(a){let t=a;a=null,t.idleTimer!==void 0&&clearTimeout(t.idleTimer),t.detach(),t.pictures===e.pictures?i=t:t.worker.terminate()}let o=i?.worker??new r({name:`liquid-glass`});f=o,_=i?.ready??!1,_||D(),v=i?i.epoch:c++,i?.failure&&queueMicrotask(()=>T(i.failure??``));let s=r=>{let i=r.data;if(i.epoch!==void 0&&i.epoch!==v)return h(i);switch(i.type){case`presented`:{for(i.pictures&&g(i.pictures,C);l.length&&(l[0]??1/0)<=i.sequence;)l.shift();l.length?D():w();let n=i.at-performance.timeOrigin;for(let e of t)e(i.sequence,n);i.redrawn&&e.telemetry.frame(n,i.redrawn);return}case`backdrop`:for(let e of n)e(i.readings);return;case`telemetry`:e.telemetry.merge(i.counters);return;case`error`:T(i.message);return;case`lost`:_=!1,l.length=0,D(),e.onLost();return;case`ready`:w(),_=!0,p(),e.onReady();return}},u=e=>{e.preventDefault(),T(e.message||`The glass worker failed to start`)};o.addEventListener(`message`,s),o.addEventListener(`error`,u),b=()=>{o.removeEventListener(`message`,s),o.removeEventListener(`error`,u)};let d=e.telemetry;O(i?{type:`telemetry`,enabled:d.workerWanted}:{type:`start`,pictures:e.pictures,telemetry:d.workerWanted,epoch:v}),y=d.watchWorkerWanted(e=>O({type:`telemetry`,enabled:e}))}catch(e){queueMicrotask(()=>T(e instanceof Error?e.message:String(e)))}let k=e=>({canvas:e,context:null,compositeOp:null});return{attach(t,n,r=!1){if(!f||m)return;if(e.pictures){let e=C.get(t);r?C.set(t,{glass:e?.glass??null,cast:k(n)}):C.set(t,{glass:k(n),cast:null}),O({type:`attach`,surface:t,canvas:null,cast:r});return}let i;try{i=n.transferControlToOffscreen()}catch(e){T(e instanceof Error?e.message:String(e));return}O({type:`attach`,surface:t,canvas:i,cast:r},[i])},detach(e){C.delete(e),O({type:`detach`,surface:e})},display(e,t){if(!O({type:`display`,patch:e},t))for(let t of e.bitmaps)t.image.close()},frame(t){let n={type:`frame`,...t};O(e.telemetry.tracing?{...n,trace:!0}:n)&&(l.length||D(),l.push(t.sequence))},prepare(e){O({type:`prepare`,motion:e})},inFlight(){return _&&!m?l.length:1/0},onPresented(e){return t.add(e),()=>t.delete(e)},onBackdrop(e){return n.add(e),()=>n.delete(e)},dispose(){w();let r=f,i=r!==null&&!m&&_&&a===null;if(b?.(),b=null,y?.(),y=null,f=null,m=!0,l.length=0,t.clear(),n.clear(),C.clear(),i){let t=c++,n=e=>{if(e.data.epoch!==void 0&&e.data.epoch!==t)return h(e.data);e.data.type===`error`&&(s.failure=e.data.message),e.data.type===`lost`&&(s.ready=!1),e.data.type===`ready`&&(s.ready=!0)},i=e=>{e.preventDefault(),s.failure=e.message||`The glass worker failed`},s={worker:r,pictures:e.pictures,ready:!0,epoch:t,failure:null,detach:()=>{r.removeEventListener(`message`,n),r.removeEventListener(`error`,i)},idleTimer:setTimeout(()=>{a===s&&u()},o)};r.addEventListener(`message`,n),r.addEventListener(`error`,i);let l={type:`reset`,epoch:t};r.postMessage(l,[]),a=s,d()}else r&&(r.postMessage({type:`dispose`},[]),_||setTimeout(()=>r.terminate(),2e3))}}}export{_ as createRenderClient,m as warmRenderWorker};