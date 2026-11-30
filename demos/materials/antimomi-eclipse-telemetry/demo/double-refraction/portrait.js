const GeminiPortrait = (() => {
  const width = 1536, height = 1024, tau = Math.PI * 2;
  const nx=54, ny=38;
  const origin = {x:255, y:-9, scale:.91};
  const smooth = (a,b,x) => {const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
  function pose(x,y,phase){
    const a=phase*tau, b=Math.sin(a), c=Math.cos(a);
    const arm=(1-smooth(570,780,x))*(1-smooth(445,850,y));
    const split=smooth(2.54,3.74,phase*10)*(1-smooth(7.05,7.94,phase*10));
    const angle=.018*Math.sin(a-.52)+.005*Math.sin(2*a+.3)+.026*split;
    const handX=-(y-730)*angle*arm, handY=(x-225)*angle*arm;
    const hair=smooth(1010,1460,x)*smooth(150,445,y);
    const fold=(1-smooth(490,760,x))*smooth(650,1024,y);
    return [x+handX+1.6*b+hair*10*Math.sin(a+.7+y*.003)+fold*5*Math.sin(a+.5),
            y+handY+1.1*c+hair*(13*Math.sin(a+.3+x*.003)+3*Math.sin(2*a+y*.002))+fold*3*Math.cos(a)];
  }
  function crystal(phase){
    const p=pose(506,348,phase);
    return {x:origin.x+p[0]*origin.scale,y:origin.y+p[1]*origin.scale};
  }
  const vs = `
    attribute vec2 pos;
    varying vec2 uv;
    uniform float phase;
    void main(){
      uv=pos;
      vec2 p=pos*vec2(1536.,1024.);
      float a=phase*6.283185307;
      float arm=(1.-smoothstep(570.,780.,p.x))*(1.-smoothstep(445.,850.,p.y));
      float split=smoothstep(2.54,3.74,phase*10.)*(1.-smoothstep(7.05,7.94,phase*10.));
      float angle=.018*sin(a-.52)+.005*sin(2.*a+.3)+.026*split;
      float hair=smoothstep(1010.,1460.,p.x)*smoothstep(150.,445.,p.y);
      float fold=(1.-smoothstep(490.,760.,p.x))*smoothstep(650.,1024.,p.y);
      vec2 d=vec2(-(p.y-730.),p.x-225.)*angle*arm + vec2(1.6*sin(a),1.1*cos(a));
      d+=hair*vec2(10.*sin(a+.7+p.y*.003),13.*sin(a+.3+p.x*.003)+3.*sin(2.*a+p.y*.002));
      d+=fold*vec2(5.*sin(a+.5),3.*cos(a));
      vec2 clip=(p+d)/vec2(1536.,1024.)*2.-1.;
      gl_Position=vec4(clip.x,-clip.y,0.,1.);
    }`;
  const fs = `
    precision highp float;
    varying vec2 uv;
    uniform sampler2D image, crystalMask;
    uniform vec2 parts;
    uniform bool showMesh;
    uniform vec2 meshLineWidth;
    uniform float dark,phase,charge;
    ${window.atlasTriangleGridGLSL}
    float alpha(vec2 d){return texture2D(image,uv+d/vec2(1536.,1024.)).a;}
    void main(){
      vec4 raw=texture2D(image,uv);
      float opacity=smoothstep(.018,.982,raw.a);
      vec3 col=raw.rgb;
      float lum=dot(col,vec3(.27,.55,.18));
      float skin=smoothstep(-.025,.068,col.r-col.b)*smoothstep(.28,.66,col.r);
      float pearly=smoothstep(.72,.96,lum)*(1.-skin);
      float hair=smoothstep(.015,.21,col.b-col.r);
      vec3 day=col*vec3(.995,1.00,.987)+vec3(.005,.009,.011)*lum;
      vec3 moon=col*vec3(.70,.72,.86)+vec3(.011,.023,.055)*(.35+lum);
      moon=mix(moon,col*vec3(.88,.86,.915)+vec3(.022,.016,.034),skin*.98);
      moon+=pearly*vec3(.025,.044,.065);
      float edge=max(0.,raw.a-min(alpha(vec2(-2.2,-2.1)),alpha(vec2(2.,-.7))));
      float outside=max(0.,max(alpha(vec2(2.,2.2)),alpha(vec2(-1.2,1.9)))-raw.a);
      float rim=clamp(edge*1.9,0.,1.);
      moon+=rim*vec3(.40,.44,.74)+hair*.043*vec3(.19,.22,1.);
      vec2 p=uv*vec2(1536.,1024.);
      float nearSample=exp(-length((p-vec2(506.,348.))/vec2(147.,118.))*2.);
      moon+=nearSample*(.10+.27*charge)*vec3(.70,.86,1.);
      float pin=exp(-length((p-vec2(1083.,205.))/vec2(55.,53.))*2.3);
      moon+=pin*(.12+.10*sin(phase*6.283))*vec3(.38,.57,1.);
      vec3 result=mix(day,moon,dark);
      float outline=outside*dark*.69;
      float a=opacity+outline*(1.-opacity);
      vec3 rgb=(result*opacity+vec3(.45,.62,1.)*outline*(1.-opacity))/max(.001,a);
      float stone=texture2D(crystalMask,uv).a;
      if(showMesh){
        float grid=atlasTriangleGrid(uv*vec2(${nx}.0,${ny}.0),meshLineWidth);
        rgb=mix(rgb,vec3(.20,.75,.97),.70*grid*opacity*(1.-stone));
      }
      gl_FragColor=vec4(rgb,a*mix(parts.x,parts.y,stone));
    }`;
  async function prepare(){
    async function decode(url){
      const img=new Image();img.crossOrigin='anonymous';img.src=url;await img.decode();return img;
    }
    const path='assets/gemini.webp';
    const img=await (window.AtlasAssets ? AtlasAssets.load(path,decode) : decode(path));
    const mask=document.createElement('canvas');mask.width=width;mask.height=height;
    const m=mask.getContext('2d');
    // The upper and lower edges stop at the fingers touching the crystal.
    m.fill(new Path2D('M440.3 348.3L493.3 291.1Q509.2 295 524.8 288.9L573.7 348.7 515.2 412.2 492.9 402.9Z'));
    const layer=document.createElement('canvas');layer.width=1536;layer.height=1024;
    const gl=layer.getContext('webgl',{alpha:true,premultipliedAlpha:false,antialias:false,preserveDrawingBuffer:true});
    if(!gl){
      function cut(op){
        const part=document.createElement('canvas');part.width=width;part.height=height;
        const c=part.getContext('2d');c.drawImage(img,0,0);c.globalCompositeOperation=op;c.drawImage(mask,0,0);
        return part;
      }
      const figure=cut('destination-out'),stone=cut('destination-in');
      const edges=new Path2D();
      for(let x=0;x<=nx;x++){edges.moveTo(x*width/nx,0);edges.lineTo(x*width/nx,height);}
      for(let y=0;y<=ny;y++){edges.moveTo(0,y*height/ny);edges.lineTo(width,y*height/ny);}
      for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){
        edges.moveTo((x+1)*width/nx,y*height/ny);edges.lineTo(x*width/nx,(y+1)*height/ny);
      }
      const overlay=document.createElement('canvas');overlay.width=width;overlay.height=height;
      const wire=overlay.getContext('2d');
      let lastWidth=0;
      return function(ctx,dark,phase,charge,person,crystal,showMesh,pixel){
        const p=pose(506,348,phase);ctx.save();
        const x=origin.x+(p[0]-506)*.12;
        ctx.filter=dark?'brightness(.78) saturate(1.08)':'none';
        ctx.drawImage(person && crystal ? img : person ? figure : stone,x,origin.y,origin.scale*width,origin.scale*height);
        if(showMesh && person){
          if(lastWidth!==pixel){
            wire.clearRect(0,0,width,height);wire.save();wire.lineWidth=pixel/origin.scale;
            wire.strokeStyle='rgba(51,191,247,.7)';wire.stroke(edges);
            wire.globalCompositeOperation='destination-in';wire.drawImage(figure,0,0);wire.restore();
            lastWidth=pixel;
          }
          ctx.filter='none';ctx.drawImage(overlay,x,origin.y,origin.scale*width,origin.scale*height);
        }
        ctx.restore();
      };
    }
    function shader(type,source){
      const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));
      return s;
    }
    const program=gl.createProgram();
    gl.attachShader(program,shader(gl.VERTEX_SHADER,vs));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fs));
    gl.linkProgram(program);gl.useProgram(program);
    const verts=[],indices=[];
    for(let y=0;y<=ny;y++){for(let x=0;x<=nx;x++)verts.push(x/nx,y/ny)}
    for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){
      const i=y*(nx+1)+x;indices.push(i,i+1,i+nx+1,i+1,i+nx+2,i+nx+1);
    }
    const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(verts),gl.STATIC_DRAW);
    const position=gl.getAttribLocation(program,'pos');gl.enableVertexAttribArray(position);gl.vertexAttribPointer(position,2,gl.FLOAT,false,0,0);
    const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW);
    const texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.uniform1i(gl.getUniformLocation(program,'image'),0);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,mask);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.uniform1i(gl.getUniformLocation(program,'crystalMask'),1);
    const at = Object.fromEntries(['phase','charge','dark','parts','showMesh','meshLineWidth'].map(k=>[k,gl.getUniformLocation(program,k)]));
    return function(ctx,dark,phase,charge,person,crystal,showMesh,pixel){
      gl.viewport(0,0,width,height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(at.phase,phase);gl.uniform1f(at.charge,charge);gl.uniform1f(at.dark,dark?1:0);
      gl.uniform2f(at.parts,Number(person),Number(crystal));
      gl.uniform1i(at.showMesh,Number(showMesh && person));
      if(showMesh && person)gl.uniform2f(at.meshLineWidth,pixel*nx/(origin.scale*width),pixel*ny/(origin.scale*height));
      gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0);
      ctx.drawImage(layer,origin.x,origin.y,width*origin.scale,height*origin.scale);
    };
  }
  return {prepare,crystal};
})();
