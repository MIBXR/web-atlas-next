const createFigures = async (canvas) => {
  const fromDisk = location.protocol === 'file:';
  const loadImage = src => new Promise((resolve, reject) => {
    const image = new Image();
    if (!fromDisk) image.crossOrigin = 'anonymous';
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });
  const sources = document.getElementById('print-plates').content.querySelectorAll('img');
  const images = await Promise.all(Array.from(sources, image => {
    const url = image.getAttribute('src');
    return window.AtlasAssets ? AtlasAssets.load(url, loadImage) : loadImage(url);
  }));
  const gl = !fromDisk && canvas.getContext('webgl', {alpha:true, premultipliedAlpha:true, antialias:true});
  if (!gl) {
    const ctx = canvas.getContext('2d');
    const draw = (state, layers) => {
      ctx.setTransform(canvas.width / 1440, 0, 0, canvas.height / 1000, 0, 0);
      ctx.clearRect(0, 0, 1440, 1000);
      if (layers.whale) {
        ctx.globalAlpha = state.whale;
        ctx.drawImage(images[1], 53 + state.swim * 31, 477 + 85*(1-state.whale), 612, 408);
      }
      ctx.globalAlpha = 1;
      if (layers.engineer) ctx.drawImage(images[0], 565 + state.handX, 63 + state.handY*.25, 832, 832);
    };
    return {draw, hasMesh:false};
  }
  const vertex = `
    attribute vec2 uv;
    varying vec2 tex;
    varying vec2 paper;
    uniform float kind, phase, song, swim, handX, handY;
    void main(){
      tex=uv;
      if(kind<0.5){
        vec2 p=vec2(565.,63.)+uv*832.;
        float hand=pow(1.-smoothstep(.13,.59,uv.x),1.3)*smoothstep(.63,.91,uv.y);
        p+=vec2(handX,handY)*hand;
        p.y+=20.*(1.-smoothstep(.04,.47,uv.y))+8.*smoothstep(.84,1.,uv.y)*(1.-hand);
        p.x+=29.*smoothstep(.69,1.,uv.x);
        float crown=(1.-smoothstep(.27,.84,uv.y))*smoothstep(.18,.40,uv.x);
        p+=crown*vec2(-4.0*song+1.8*sin(phase),3.8*song+2.1*cos(phase));
        float tress=smoothstep(.57,.98,uv.x)*(1.-smoothstep(.78,1.,uv.y));
        p+=tress*vec2(4.*sin(phase*2.-uv.y*5.),(7.+5.*song)*sin(phase*2.+uv.x*5.+uv.y*4.));
        float curl=(1.-smoothstep(.04,.19,uv.y))*(1.-smoothstep(.38,.60,uv.x));
        p.y+=curl*4.6*sin(phase*2.2+uv.x*4.)*sin(phase*.5);
        paper=p;
      }else{
        vec2 p=vec2(52.+32.*swim,488.-20.*swim+76.*(1.-song))+uv*vec2(612.,408.);
        float tail=pow(1.-uv.x,2.);
        p.y+=tail*21.*sin(phase*2.+uv.x*3.)+4.*sin(phase);
        p.x+=tail*8.*cos(phase*2.+uv.y*2.);
        float fin=smoothstep(.55,.94,uv.y);
        p.x+=fin*12.*sin(phase*2.-.6);
        p.y+=fin*7.*cos(phase*2.-.6);
        paper=p;
      }
      gl_Position=vec4(paper.x/720.-1.,1.-paper.y/500.,0.,1.);
    }`;
  const fragment = `
    precision highp float;
    uniform sampler2D ink;
    uniform float kind, song, appear, inkStart, inkEnd;
    uniform bool wireframe;
    varying vec2 tex;
    varying vec2 paper;
    void main(){
      vec4 color=texture2D(ink,tex);
      float opacity=1.;
      if(kind>0.5){
        float tooth=.036*sin(paper.y*1.65)+.018*cos(paper.y*.8);
        float threshold=(1.-tex.x)*.83+tex.y*.12+tooth;
        opacity=smoothstep(threshold,threshold+.075,appear*1.14-.04);
      }else{
        vec2 delta=paper-vec2(254.,864.);
        float a=mod(-.02-0.29*exp(-length(delta)/650.)-atan(delta.y,delta.x),6.2831853)/6.2831853;
        float print=step(inkStart,a)*step(a,inkEnd)*step(.0001,inkEnd-inkStart);
        vec3 warmer=color.rgb*vec3(1.03,.93,.85)+vec3(.028,.003,.005);
        color.rgb=mix(color.rgb,warmer,print);
      }
      gl_FragColor=vec4(color.rgb*color.a*opacity,color.a*opacity);
      if(wireframe) gl_FragColor=vec4(.20,.75,.97,1.)*(.70*color.a*opacity);
    }`;
  function shader(type, source){
    const shader=gl.createShader(type);
    gl.shaderSource(shader,source);
    gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
    return shader;
  }
  const program=gl.createProgram();
  gl.attachShader(program,shader(gl.VERTEX_SHADER,vertex));
  gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fragment));
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const cols=52, rows=44, points=[], edges=[];
  for(let y=0;y<rows;y++) for(let x=0;x<cols;x++){
    const l=x/cols, r=(x+1)/cols, t=y/rows, b=(y+1)/rows;
    const first=points.length/2;
    points.push(l,t,r,t,l,b, l,b,r,t,r,b);
    // Each cell contributes its top, left and diagonal edges; include the outer rim once.
    edges.push(first,first+1, first,first+2, first+1,first+2);
    if(x===cols-1) edges.push(first+4,first+5);
    if(y===rows-1) edges.push(first+3,first+5);
  }
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(points),gl.STATIC_DRAW);
  const uv=gl.getAttribLocation(program,'uv');
  gl.enableVertexAttribArray(uv);
  gl.vertexAttribPointer(uv,2,gl.FLOAT,false,0,0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(edges),gl.STATIC_DRAW);
  const wireframe=gl.getUniformLocation(program,'wireframe');
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  const textures=images.map(image=>{
    const texture=gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D,texture);
    for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
    for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
    return texture;
  });
  const uniforms=Object.fromEntries(['kind','phase','song','appear','swim','handX','handY','inkStart','inkEnd']
    .map(name=>[name,gl.getUniformLocation(program,name)]));
  const set=(name,value)=>gl.uniform1f(uniforms[name],value);
  const drawFigures=(state,layers)=>{
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT);
    for(const name of ['phase','song','swim','handX','handY','inkStart','inkEnd']) set(name,state[name]);
    set('appear',state.whale);
    const draw=(index)=>{
      set('kind',index); gl.bindTexture(gl.TEXTURE_2D,textures[index]);
      gl.uniform1i(wireframe,0);
      gl.drawArrays(gl.TRIANGLES,0,points.length/2);
      if(layers.showMesh){
        gl.uniform1i(wireframe,1);
        gl.drawElements(gl.LINES,edges.length,gl.UNSIGNED_SHORT,0);
      }
    };
    if(layers.whale && state.whale>0) draw(1);
    if(layers.engineer) draw(0);
  };
  return {draw:drawFigures, hasMesh:true};
};
