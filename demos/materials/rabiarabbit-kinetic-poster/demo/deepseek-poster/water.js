function createCurrentWater({start,end,count,steps,project}) {
  const tau=2*Math.PI;
  const bounds={x:12,y:286,width:1576,height:698};
  const canvas=document.createElement('canvas');
  canvas.width=bounds.width; canvas.height=bounds.height;
  const columns=12;
  function skin(section,v,phase) {
    const a=tau*section.u;
    const swell=(1-v*v)*(.83+.12*Math.sin(7*a-phase+3*v));
    return project(section,v,swell);
  }
  function createOptics(gl) {
    const vertex=`#version 300 es
      in vec2 xy, flow;
      in vec4 surface;
      uniform vec4 area;
      out vec2 pos, uv;
      out vec4 section;
      void main() {
        pos=(xy-area.xy)/area.zw; uv=flow; section=surface;
        gl_Position=vec4(2.*pos.x-1.,1.-2.*pos.y,0.,1.);
      }`;
    const fragment=`#version 300 es
      precision highp float;
      uniform vec4 area;
      uniform float time;
      uniform sampler2D background;
      in vec2 pos, uv;
      in vec4 section;
      out vec4 waterColor;
      float bell(float x) {return exp(-x*x);}
      void main() {
        float wet=section.z;
        if(wet<.002) discard;
        float a=6.2831853*uv.x, v=uv.y, p=time;
        float crest=sin(5.*a-p+1.8*v), cross=sin(11.*a-2.*p-3.*v);
        float f=v+.136*crest+.058*cross+.020*sin(23.*a+6.*v-3.*p);
        float meander=.52+.48*sin(4.*a+3.*v-p);
        float fold=f-.21*sin(3.*a-p+v);
        float caustic=fold-(.33+.115*sin(6.*a-p));
        float spread=.026+.103*meander*meander;
        float sheet=bell(caustic/spread);
        float pencil=bell((caustic+spread+.023)/(.012+.012*meander));
        float keel=fold+.64+.045*cos(13.*a-2.*p);
        float lip=bell(keel/.062), lipFlash=bell((keel-.062)/.020);
        float fiber=3.3*f+.12*sin(8.*a+9.*v-2.*p)+.18*cos(6.*a-2.*p);
        float fine=fract(fiber+.5)-.5;
        float threads=bell(fine/.052)*(.20+.47*meander);
        float shear=f+.12*sin(9.*a-2.*p+6.*v)+.063*cos(16.*a-3.*p-3.*v);
        float stream=3.7*shear+.23*sin(8.*a-p+3.*v);
        float hair=fract(stream+.5)-.5;
        float split=.05+.10*meander;
        float striation=bell((hair+split)/(.032+.025*meander));
        float trough=bell(hair/(.052+.075*meander));
        float wake=smoothstep(.04,.79,.44+.38*cos(5.*a-p+7.*v)+.22*sin(13.*a-2.*p));
        float basin=.5+.5*sin(8.*fold+1.5*crest);
        vec2 n=normalize(section.xy), t=vec2(n.y,-n.x);
        vec2 slope=n*(1.05*v+.80*cos(7.5*fold+crest)+.24*cross+.24*trough)
                   +t*(.39*crest+.13*sin(13.*a-2.*p+5.*v));
        vec3 normal=normalize(vec3(slope,1.));
        vec3 ray=refract(vec3(0.,0.,-1.),normal,1./1.333);
        float thickness=(25.+31.*(1.-v*v)+11.*basin)*wet;
        vec2 offset=ray.xy/(-ray.z)*thickness;
        vec4 bg=texture(background,pos+offset/area.zw);
        float rim=(1.-abs(v))*section.w;
        float fresnel=.020+.98*pow(1.-normal.z,5.);
        float edge=exp(-rim/(3.5+2.4*meander));
        float white=bell((rim-1.4)/.93), wall=bell((rim-4.1)/1.8);
        float depth=.08+.10*basin+.41*lip+.39*wall+.21*trough*wake;
        vec3 absorb=mix(vec3(1.),vec3(.135,.415,.76),depth);
        vec3 dye=vec3(.32,.68,.94);
        float scatter=.065+.08*basin+.07*lip;
        float reflectance=clamp(fresnel+white*.92+.17*edge+.46*sheet+.78*pencil+
                                .72*lipFlash+threads*.55+.60*striation*wake,0.,.97);
        vec3 light=mix(vec3(.94,.978,1.),vec3(1.),white);
        vec3 color=mix(bg.rgb*absorb,dye,scatter);
        color=mix(color,light,reflectance);
        float opacity=1.-(1.-bg.a)*(1.-scatter)*(1.-reflectance);
        float coverage=wet*smoothstep(0.,1.,rim);
        waterColor=vec4(color,opacity)*coverage;
      }`;
    const program=gl.createProgram();
    for(const [type,code] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
      const shader=gl.createShader(type);
      gl.shaderSource(shader,code);gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program,shader);
    }
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    gl.uniform4f(gl.getUniformLocation(program,'area'),bounds.x,bounds.y,bounds.width,bounds.height);
    const clock=gl.getUniformLocation(program,'time');
    const rows=end-start+1, stride=8, row=columns+1;
    const vertices=new Float32Array(rows*row*stride);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,vertices.byteLength,gl.DYNAMIC_DRAW);
    for(const [name,size,offset] of [['xy',2,0],['flow',2,2],['surface',4,4]]) {
      const loc=gl.getAttribLocation(program,name);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc,size,gl.FLOAT,false,stride*4,offset*4);
    }
    const triangles=[];
    for(let i=0;i<rows-1;i++) for(let j=0;j<columns;j++) {
      const k=i*row+j;
      triangles.push(k,k+row,k+1,k+1,k+row,k+row+1);
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(triangles),gl.STATIC_DRAW);
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,bounds.width,bounds.height,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    return (ctx,at,phase,source)=>{
      for(let i=start,k=0;i<=end;i++) {
        const s=at(i), a=project(s,-1,0), b=project(s,1,0);
        const width=.5*Math.abs((b[0]-a[0])*s.normalX+(b[1]-a[1])*s.normalY);
        for(let j=0;j<row;j++) {
          const v=j*2/columns-1, q=skin(s,v,phase);
          vertices[k++]=q[0];vertices[k++]=q[1];
          vertices[k++]=s.u+Math.floor(i/count);vertices[k++]=v;
          vertices[k++]=s.normalX;vertices[k++]=s.normalY;
          vertices[k++]=s.wet;vertices[k++]=width;
        }
      }
      gl.bufferSubData(gl.ARRAY_BUFFER,0,vertices);
      gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,source);
      gl.uniform1f(clock,phase);gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawElements(gl.TRIANGLES,triangles.length,gl.UNSIGNED_SHORT,0);
      ctx.drawImage(canvas,bounds.x,bounds.y);
    };
  }

  function createCanvasOptics() {
    const surface=document.createElement('canvas');
    const {width,height}=bounds;
    surface.width=width;surface.height=height;
    const painter=surface.getContext('2d'), image=painter.createImageData(width,height);
    const output=image.data, across=36;
    const bell=x=>Math.exp(-x*x);
    return (ctx,at,phase,source)=>{
      const bg=source.getContext('2d').getImageData(0,0,width,height).data;
      output.fill(0);
      function triangle(a,b,c) {
        const bx=b.x-a.x, by=b.y-a.y, cx=c.x-a.x, cy=c.y-a.y;
        const area=bx*cy-by*cx;
        if(Math.abs(area)<.0001) return;
        const left=Math.max(0,Math.ceil(Math.min(a.x,b.x,c.x)-.5));
        const right=Math.min(width-1,Math.floor(Math.max(a.x,b.x,c.x)-.5));
        const top=Math.max(0,Math.ceil(Math.min(a.y,b.y,c.y)-.5));
        const bottom=Math.min(height-1,Math.floor(Math.max(a.y,b.y,c.y)-.5));
        for(let y=top;y<=bottom;y++) {
          for(let x=left;x<=right;x++) {
            const px=x+.5-a.x, py=y+.5-a.y;
            const u=(px*cy-py*cx)/area, v=(bx*py-by*px)/area, w=1-u-v;
            if(u<0||v<0||w<0) continue;
            const sx=x+a.dx*w+b.dx*u+c.dx*v, sy=y+a.dy*w+b.dy*u+c.dy*v;
            const ix=Math.floor(sx), iy=Math.floor(sy);
            if(ix<0||iy<0||ix+1>=width||iy+1>=height) continue;
            const k=4*(iy*width+ix), fx=sx-ix, fy=sy-iy;
            const p0=(1-fx)*(1-fy)*bg[k+3]/255, p1=fx*(1-fy)*bg[k+7]/255;
            const p2=(1-fx)*fy*bg[k+4*width+3]/255, p3=fx*fy*bg[k+4*width+7]/255;
            const light=a.light*w+b.light*u+c.light*v, depth=a.depth*w+b.depth*u+c.depth*v;
            const alpha=(p0+p1+p2+p3)*(1-light)+light;
            const dst=4*(y*width+x);
            for(let ch=0;ch<3;ch++) {
              const src=bg[k+ch]*p0+bg[k+4+ch]*p1+bg[k+4*width+ch]*p2+bg[k+4*width+4+ch]*p3;
              const dye=1-depth*(.84-.28*ch);
              output[dst+ch]=(src*dye*(1-light)+(228+13*ch)*light)/alpha;
            }
            output[dst+3]=255*alpha*(a.cover*w+b.cover*u+c.cover*v);
          }
        }
      }
      let previous;
      for(let i=start;i<=end;i++) {
        const s=at(i), a=s.u*tau, row=[];
        const l=project(s,-1,0), r=project(s,1,0);
        const beam=.5*Math.abs((r[0]-l[0])*s.normalX+(r[1]-l[1])*s.normalY);
        for(let j=0;j<=across;j++) {
          const v=-Math.cos(Math.PI*j/across), q=skin(s,v,phase);
          const crest=Math.sin(5*a-phase+1.8*v), cross=Math.sin(11*a-2*phase-3*v);
          const fold=v+.136*crest+.058*cross-.21*Math.sin(3*a-phase+v);
          const ray=1.05*v+.8*Math.cos(7.5*fold+crest)+.24*cross;
          const bend=-ray*(17-8*v*v)*s.wet, slide=-5*Math.sin(5*a-phase+v)*s.wet;
          const rim=(1-Math.abs(v))*beam;
          const lip=fold+.64+.045*Math.cos(13*a-2*phase);
          const hair=Math.sin(10.4*fold+.62*cross+.42*crest);
          row.push({x:q[0]-bounds.x,y:q[1]-bounds.y,dx:s.normalX*bend+s.normalY*slide,
            dy:s.normalY*bend-s.normalX*slide,cover:s.wet*Math.min(1,rim),
            depth:.105+.31*bell(lip/.084)+.24*bell((rim-4.1)/2)+.12*bell(hair/.18),
            light:Math.min(.97,.07+.75*bell((rim-1.4)/1.1)+.53*bell((lip-.07)/.032)+
              .36*bell((fold-.33-.09*Math.sin(6*a-phase))/.077)+.30*bell((hair-.25)/.17))});
        }
        if(previous && s.wet+at(i-1).wet>.002) for(let j=0;j<across;j++) {
          triangle(previous[j],row[j],previous[j+1]);triangle(previous[j+1],row[j],row[j+1]);
        }
        previous=row;
      }
      painter.putImageData(image,0,0);ctx.drawImage(surface,bounds.x,bounds.y);
    };
  }

  const gl=canvas.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,stencil:false});
  const optics=gl&&createOptics(gl);
  let canvasOptics;
  function shearLayers(ctx,at,phase) {
    for(const side of [-1,1]) {
      const near=[], far=[], glint=new Path2D();
      for(let i=start;i<=end;i++) {
        const s=at(i), a=tau*(s.u+Math.floor(i/count));
        const sweep=Math.sin(4*a-phase+side*.92);
        const v=side*(.83+.26*sweep+.075*Math.cos(11*a-2*phase+side))*s.wet+side*(1-s.wet);
        const spread=s.wet**2*(.006+.037*(.5+.5*sweep)**2);
        const depth=.33+.82*Math.cos(5*a-phase+side);
        near.push(project(s,v-spread,depth));
        far.push(project(s,v+spread,depth));
        if(s.wet>.015) {
          const q=project(s,v-spread*.44,depth);
          if(i===start || at(i-1).wet<=.015) glint.moveTo(...q); else glint.lineTo(...q);
        }
      }
      ctx.beginPath();ctx.moveTo(...near[0]);
      for(const q of near) ctx.lineTo(...q);
      for(let i=far.length-1;i>=0;i--) ctx.lineTo(...far[i]);
      ctx.closePath();ctx.fillStyle='rgba(85,141,193,.37)';ctx.fill();
      ctx.lineWidth=.98;ctx.strokeStyle='rgba(248,253,255,.83)';ctx.stroke(glint);
    }
  }
  // Gas pockets travel with the current, then peel off the upper surface.
  function bubbles(ctx,at,phase) {
    ctx.save();
    for(const [origin,population] of [[1.3,7],[2.9,11],[4.1,6],[6.65,9],[9.05,6]]) {
      for(let j=0;j<population;j++) {
        const seed=origin*11+j*2.39996, age=(phase/tau+j*.618034+origin*.19)%1;
        const station=(origin+(age-.5)*1.53+.24*Math.sin(seed))*steps;
        const i=Math.floor(station), f=station-i, s=at(i), next=at(i+1);
        const side=.78*Math.sin(seed*2.1)+.12*Math.sin(phase+seed);
        const a=skin(s,side,phase), b=skin(next,side,phase);
        const rises=j%3===0;
        const x=a[0]+(b[0]-a[0])*f+2*Math.sin(seed+phase);
        const y=a[1]+(b[1]-a[1])*f-(rises ? 28+42*age : 4*age);
        const r=(j%5===0 ? 3.8 : 1+.9*(j%3))*(.76+.34*age);
        ctx.globalAlpha=.85*s.wet*Math.sin(Math.PI*age);
        ctx.beginPath();ctx.arc(x,y,r,0,tau);
        ctx.fillStyle='rgba(187,225,247,.38)';ctx.fill();
        ctx.strokeStyle='#5684ae';ctx.lineWidth=.72;ctx.stroke();
        ctx.beginPath();ctx.arc(x-r*.32,y-r*.38,Math.max(.52,r*.31),0,tau);
        ctx.fillStyle='#fff';ctx.fill();
      }
    }
    ctx.restore();
  }
  return {bounds,draw(ctx,at,phase,source) {
    const render=optics&&!gl.isContextLost()?optics:(canvasOptics??=createCanvasOptics());
    render(ctx,at,phase,source);
    shearLayers(ctx,at,phase);
    bubbles(ctx,at,phase);
  }};
}
