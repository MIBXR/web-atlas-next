import * as T from 'three';

const vert = `
varying vec3 pos,n,pt;
varying vec2 coord;
uniform float clock,kind;
// 0 鱼身，1 鱼鳍，2 眼睛和花蕊，3 花瓣，4 岸草，5 浮叶。
void main(){
 vec3 p=position;
 if(kind<1.5){
   float flex=clamp((.19-p.x)/1.,0.,1.);
   p.z+=sin(clock*4.+p.x*5.)*flex*flex*.215;
   p.y+=.021*sin(clock*3.1+p.x*3.5)*flex;
   if(kind==1.&&p.x>-.35&&p.y<0.)p.y+=.025*uv.y*sin(clock*4.4);
 }
 if(kind==4.) p.x+=p.y*p.y*.09*sin(clock*1.75+p.z*4.+p.x*5.);
 mat4 transform=modelMatrix;
 #ifdef USE_INSTANCING
 transform=modelMatrix*instanceMatrix;
 #endif
 pos=(transform*vec4(p,1.)).xyz;
 pt=position;
 n=normalize(transpose(inverse(mat3(transform)))*normal);coord=uv;
 gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
}`;
const frag = `
varying vec3 pos,n,pt;
varying vec2 coord;
uniform vec3 lightDir, pigment;
uniform float kind,clock;
void main(){
 vec3 N=normalize(n);
 vec3 C=normalize(cameraPosition-pos);
 if(dot(N,C)<0.)N=-N;
 float rim=dot(N,C);
 float caustic=smoothstep(.69,.94,sin(pos.x*17.+clock+sin(pos.z*24.+clock*.76))*cos(pos.z*9.+clock*.6));
 float l=dot(N,lightDir)*.66+caustic*.28;
 vec3 color=pigment;
 if(kind==0.){
   float region=sin(16.*pt.x+5.*pt.y+2.1*pt.z)+.34*sin(pt.y*38.+pt.x*14.)+.14*sin(pt.x*44.-pt.y*36.);
   float mark=smoothstep(-.35,-.26,region+pt.y*6.);
   color=mix(vec3(1.,.965,.83),vec3(1.,.534,.267),mark);
   color+=vec3(.0,.14,.1)*smoothstep(.15,.44,l);
   color*=mix(vec3(.61,.782,.89),vec3(1.),smoothstep(-.25,-.17,l));
   color+=caustic*.18;
   color=mix(vec3(.36,.641,.748),color,smoothstep(.03,.19,rim));
 }else if(kind==1.){
   color=mix(vec3(.66,.858,.907),color,.38+.3*coord.y+.19*sin(coord.x*36.));
 }else if(kind==3.){
   float r=coord.y;
   color=mix(vec3(1.,.924,.673),pigment,smoothstep(.17,.92,r));
   color+=vec3(.02,.051,.037)*(step(.21,l)+smoothstep(.78,.95,sin(coord.x*15.+r)));
   color=mix(vec3(.77,.28,.53),color,smoothstep(.0,.14,min(coord.x,1.-coord.x)));
 }else if(kind==4.){
   color*=.66+.34*coord.y;
   color+=vec3(.19,.16,.06)*smoothstep(.46,.51,coord.x);
 }else if(kind==5.){
   color=mix(color,vec3(.84,.961,.184),.17+.56*step(.46,l+coord.y*.32));
   color+=.066*pow(max(cos(coord.x*100.),0.),12.);
   color*=1.-.24*smoothstep(.93,1.,coord.y);
 }
 float fog=smoothstep(2.8,9.6,length(pos-cameraPosition));
 gl_FragColor=vec4(mix(color,vec3(.23,.73,.852),.48*fog),.11+.12*fog);
}`;

function field(cols, rows, fn) {
  const xyz = [],
    uv = [],
    ix = [];
  for (let i = 0; i <= rows; i++)
    for (let j = 0; j <= cols; j++) {
      const u = j / cols,
        v = i / rows;
      xyz.push(...fn(u, v));
      uv.push(u, v);
      if (i < rows && j < cols) {
        const a = i * (cols + 1) + j,
          b = a + cols + 1;
        ix.push(a, b, a + 1, a + 1, b, b + 1);
      }
    }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(xyz, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(ix);
  g.computeVertexNormals();
  return g;
}
const pi = Math.PI;
export function life(world, uniforms) {
  const swimmers = [],
    flowers = [],
    leaves = [],
    rushes = new T.Group();
  world.add(rushes);
  const clock = { value: 0 };
  const materials = new Map();
  let seed = 431;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const group = (parent = world) => {
    const g = new T.Group();
    parent.add(g);
    return g;
  };
  function mesh(parent, geometry, kind, color) {
    const key = [kind, ...color].join();
    if (!materials.has(key))
      materials.set(
        key,
        new T.ShaderMaterial({
          side: T.DoubleSide,
          vertexShader: vert,
          fragmentShader: frag,
          uniforms: {
            kind: { value: kind },
            clock,
            lightDir: uniforms.lightDir,
            pigment: { value: new T.Vector3(...color) },
          },
        }),
      );
    const m = new T.Mesh(geometry, materials.get(key));
    parent.add(m);
    return m;
  }
  function spot(parent, x, y, z, r, color, sy = 1) {
    const m = mesh(parent, new T.SphereGeometry(r, 14, 9), 2, color);
    m.position.set(x, y, z);
    m.scale.y = sy;
    return m;
  }
  function koi() {
    const fish = group();
    const width = (u) => Math.pow(Math.sin(pi * (0.07 + 0.93 * u)), 0.52) * (0.28 + 0.85 * Math.pow(u, 0.78));
    mesh(
      fish,
      field(44, 42, (u, v) => {
        const t = u * 2 * pi,
          r = width(v);
        return [-0.475 + v * 0.99, 0.193 * Math.cos(t) * r + 0.012 * Math.sin(5 * v), 0.15 * Math.sin(t) * r];
      }),
      0,
      [1, 0.9, 0.7],
    );
    mesh(
      fish,
      field(22, 16, (u, v) => {
        const k = 2 * u - 1;
        return [
          -0.424 - v * (0.265 + 0.165 * Math.abs(k) ** 1.8),
          0.012 + k * (0.034 + 0.145 * v) + v * v * 0.052,
          0.051 * v * Math.cos(k * 2.4),
        ];
      }),
      1,
      [1, 0.92, 0.76],
    );
    mesh(
      fish,
      field(18, 6, (u, v) => [
        0.26 - u * 0.51 - v * 0.129,
        0.119 + 0.078 * Math.sin(pi * u) + v * (0.023 + 0.055 * Math.sin(pi * u)),
        0,
      ]),
      1,
      [1, 0.82, 0.52],
    );
    for (const dir of [-1, 1]) {
      mesh(
        fish,
        field(14, 12, (u, v) => [
          0.207 - 0.125 * u - 0.14 * v - 0.052 * Math.sin(pi * u) * v,
          -0.052 - 0.1 * v - 0.058 * v * Math.sin(pi * u),
          dir * (0.083 + 0.12 * v + 0.069 * v * Math.sin(pi * u)),
        ]),
        1,
        [1, 0.964, 0.76],
      );
      mesh(
        fish,
        field(12, 7, (u, v) => [
          -0.184 - 0.097 * u - 0.1 * v,
          -0.087 - 0.068 * v * Math.sin(pi * u),
          dir * (0.052 + 0.105 * v),
        ]),
        1,
        [1, 0.859, 0.5],
      );
      spot(fish, 0.398, 0.018, 0.094 * dir, 0.04, [1, 0.845, 0.48]);
      spot(fish, 0.399, 0.018, 0.109 * dir, 0.032, [0.04, 0.137, 0.222]);
      spot(fish, 0.402, 0.031, 0.134 * dir, 0.0105, [1, 1, 1]);
    }
    spot(fish, 0.512, -0.032, 0, 0.019, [0.704, 0.38, 0.266], 0.47);
    return fish;
  }
  for (let i = 0; i < 3; i++) swimmers.push(koi());
  const blade = field(4, 10, (u, v) => [
    (u - 0.5) * 0.125 * Math.pow(1 - v, 0.65) + 0.175 * v * v,
    v,
    0.07 * Math.sin(v * 3),
  ]);
  const leaf = field(46, 8, (u, v) => {
    const a = 0.14 + u * (2 * pi - 0.28),
      r = v * (1 + 0.036 * Math.sin(8 * a));
    return [r * Math.cos(a), 0.093 * v * v + 0.026 * v * Math.cos(a * 4), r * Math.sin(a) * 0.86];
  });
  for (let i = 0; i < 48; i++) {
    const m = mesh(world, leaf, 5, random() < 0.57 ? [0.41, 0.784, 0.125] : [0.178, 0.596, 0.292]);
    const sign = i % 2 ? 1 : -1;
    const dist = 2.63 + random() ** 1.33 * 5.63;
    m.position.set(sign * (0.105 + random() * 0.59) * dist, 0, -dist);
    m.scale.setScalar(0.053 + random() * 0.127);
    m.rotation.y = 6 * random();
    leaves.push(m);
  }
  for (let side of [-1, 1])
    for (let i = 0; i < 140; i++) {
      const m = mesh(rushes, blade, 4, random() < 0.48 ? [0.112, 0.566, 0.305] : [0.48, 0.784, 0.166]);
      const d = 4.6 + random() * 4.4;
      m.position.set(side * (2.12 + random() * 1.89), 0.48 + random() * 0.35, -d);
      m.scale.set(0.3 + random() * 0.52, 0.43 + random() * 0.66, 1);
      m.rotation.y = random() * pi * 2;
      m.rotation.z = side * (random() * 0.74 - 0.28);
    }
  // 两种叶色分别实例化，风向和弯曲在叶片局部坐标中计算。
  const blades = [...rushes.children];
  rushes.clear();
  for (const material of new Set(blades.map((m) => m.material))) {
    const batch = blades.filter((m) => m.material === material);
    const instances = new T.InstancedMesh(blade, material, batch.length);
    batch.forEach((m, i) => {
      m.updateMatrix();
      instances.setMatrixAt(i, m.matrix);
    });
    rushes.add(instances);
  }
  for (const [x, z, r] of [
    [1.08, -3.43, 1.04],
    [-1.34, -4.62, 0.69],
  ]) {
    const bloom = group();
    bloom.position.set(x, 0, z);
    bloom.scale.setScalar(r);
    const head = group(bloom);
    head.rotation.x = 1.21;
    for (let ring = 0; ring < 3; ring++) {
      const count = 10 - ring * 2;
      for (let i = 0; i < count; i++) {
        const len = (0.324 - 0.069 * ring) * (0.95 + 0.11 * random());
        const p = mesh(
          head,
          field(10, 14, (u, v) => {
            const w = Math.sin(pi * v) ** 0.77 * (0.171 - 0.023 * ring);
            return [
              (u - 0.5) * w,
              0.013 +
                (0.139 + 0.083 * ring) * v +
                0.018 * Math.sin(pi * v) +
                0.044 * (2 * u - 1) ** 2 * Math.sin(pi * v),
              0.018 + len * v,
            ];
          }),
          3,
          [
            [1, 0.451, 0.612],
            [1, 0.588, 0.687],
            [1, 0.726, 0.758],
          ][ring],
        );
        p.rotation.y = (i * 2 * pi) / count + ring * 0.42;
      }
    }
    for (let i = 0; i < 25; i++) {
      let a = i * 2.4,
        r = 0.012 * Math.sqrt(i);
      spot(
        head,
        Math.cos(a) * r,
        0.169 + random() * 0.037,
        Math.sin(a) * r,
        0.012,
        [1, 0.633 + 0.29 * random(), 0.151],
        2.3,
      );
    }
    flowers.push(bloom);
  }
  return (time, c, waterY) => {
    clock.value = time * c.swim;
    rushes.visible = c.grass > 0;
    rushes.scale.y = c.grass;
    rushes.scale.x = c.composition === 'open' ? 1.37 : c.composition === 'channel' ? 0.89 : 1;
    rushes.position.y = c.composition === 'open' ? -0.57 : 0;
    leaves.forEach((m, i) => {
      m.visible = i < Math.floor(c.pads * 35);
      m.position.y = waterY - 0.045 + 0.011 * Math.sin(time * c.edgeSpeed * 1.59 + i * 2);
      m.rotation.x = 0.07 * Math.sin(time + i);
      m.rotation.z = 0.05 * Math.cos(time * 1.4 + i);
    });
    flowers.forEach((m, i) => {
      m.visible = i < c.bloomCount;
      m.position.y = waterY - 0.199 + 0.013 * Math.sin(time * 1.67 + i * 2);
      m.rotation.z = 0.083 * Math.sin(time * 0.87 + i);
    });
    swimmers.forEach((m, i) => {
      m.visible = i < c.fish;
      const t = clock.value;
      const path = [
        [-0.39, 1.09, 2.82, 0.592, 0.92],
        [0.294, 1.31, 5.44, 0.58, -0.91],
        [-0.251, 2.1, 6.2, 0.46, 0.89],
      ][i];
      const [speed, shift, distance, size, span] = path;
      const a = speed * t + shift;
      const height =
        i === 0 ? -0.276 + 0.189 * (1 - Math.cos(a)) + 0.083 * Math.sin(a) ** 2 : i === 1 ? 0.386 : -0.075;
      m.position.set(
        Math.sin(a) * span + (i === 0 ? 0.055 : i === 1 ? 0.22 : -0.31),
        height + 0.029 * Math.sin(2 * a),
        -distance - 0.49 * (1 - Math.cos(a)),
      );
      m.scale.setScalar(size);
      m.rotation.order = 'YXZ';
      m.rotation.y = Math.atan2(0.49 * Math.sin(a) * speed, Math.cos(a) * span * speed);
      m.rotation.z = 0.073 * Math.sin(t * 1.83 + i);
      m.rotation.x = 0.1 * Math.sin(t * 1.7 + i);
    });
  };
}
