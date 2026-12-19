# Neon GI · 2D 霓虹多光源全局光照 WebGL2 着色器（图文拆解）

[结构化条目](../../entries/materials/neon-gi.json) · [打开交互工作台](../../demos/materials/neon-gi/index.html) · [Hankz 原课页 (NO.021)](https://shader01.hkz404.com/lessons/neon-gi/) · [IQ 2D SDF 参考](https://iquilezles.org/articles/distfunctions2d/)

本篇将博主 **Hankz（`@hkz404`）** 在原创教学系列《Shader 案例解析 · NO.021 霓虹全局光照》中的完整视频讲解与零依赖 WebGL2 着色器实现，整理为可独立阅读的图文技术拆解。不用打开视频播放器，顺着矢量原理图、真实 GPU 分屏实拍与核心 GLSL ES 3.00 代码，就能从零搭出一整套「单 Pass、多形状彩灯、物理级彩色软阴影、墙棱倒角泛光」的 2D 全局光照（Global Illumination）管线。

---

## 一、来源溯源与单 Pass 管线总览

与拆解第三方热门作品的 `shader02` 系列不同，`shader01.hkz404.com` 是 Hankz 从零编写的渐进式 Shader 教学系列。第 021 集《霓虹全局光照》紧接前作《手电筒软阴影》，将单光源软影直接升维为**多形状、多色彩的 2D 全局光照**，并把多项经典实时图形学原语融进了一份仅 **157 行** 的零依赖片元着色器中：

| 技术模块 | 经典算法源头 | 在本着色器中的落地方式 |
| --- | --- | --- |
| 2D 几何与球面追踪 | Inigo Quilez（2D SDF 原语）/ John C. Hart（1996 *Sphere Tracing*） | 用 `sdCircle`、`sdRoundedBox`、`sdCapsule` 统一编码 9 处墙柱与 4 盏彩灯，单次步进取安全步长 `min(dw, dl.x)` |
| 交错梯度噪声（IGN） | Jorge Jimenez（Activision，SIGGRAPH 2014 *Call of Duty: Advanced Warfare*） | 3 行无贴图公式 `fract(52.9829189 * fract(dot(fc, vec2(0.06711056, 0.00583715))))`，零开销抹平放射状条纹 |
| 无正弦伪随机哈希 | Dave Hoskins（Shadertoy `4djSRW`，MIT） | `hash21(p)` 驱动工业地砖与墙体微噪点，并在抖动对比实验中作为白噪声对照项 |
| ACES Filmic 色调映射 | Krzysztof Narkowicz（2016 拟合曲线） | 压回霓虹灯管超高亮度并做 `pow(col, 1 / 1.45)` 伽马校正，保住暗部彩影饱和度 |

整套管线**无需离屏 FBO、无需多 Pass、无需外部引擎**——顶点着色器仅凭 `gl_VertexID` 输出一张覆盖全屏的大三角形，全部双 SDF 查询、36 步射线步进、360° 蒙特卡洛采样与霓虹走廊载体合成都在单份 `neon-gi.frag.glsl` 内一气呵成：

![Neon GI 单 Pass 零依赖 WebGL2 2D 全局光照片元管线](neon-gi/pipeline-architecture.svg)

下面按从空白画布到锁定成品的 **4 个核心阶段** 逐层拆解：**双距离场与单射线步进 → 360° 蒙特卡洛采样 → 3 行 IGN 交错梯度抖动 → 墙皮外推与霓虹走廊合成**。

---

## 二、第一步 · 双距离场与单射线步进：把任意彩灯装进同一接口

### 1. 为什么不能继续用「逐盏灯发射阴影射线」的老办法？

只有一盏点光源时，让像素朝光源射出一条射线做遮挡测试很简单。但赛博走廊里同时存在：
- 一颗沿李萨如曲线穿梭的**暖金色光球**（`sdCircle`）；
- 左上与右下两条倾斜的**青色与洋红长条霓虹灯管**（`sdCapsule`）；
- 一颗沿底部巡游的**薄荷绿哨兵光点**（`sdCircle`）；
- 以及 **9 处圆角墙体与立柱**（`sdRoundedBox` + `sdCircle`）。

面对长条面光源与四面八方的多盏彩灯，逐盏拆解积分不仅代码迅速失控，也难以处理灯管被墙角切掉一半时的柔和过渡。解法是把场景拆成两个纯数学距离场：

1. **障碍地图 `mapWalls(p)`**：返回点 `p` 到 9 处墙柱最近表面的有向距离 `float`（墙内为负、墙外为正）；
2. **光源地图 `mapLights(p, t)`**：返回 `vec4(dist, r, g, b)`，其中 `x` 是到最近发光体表面的距离，`yzw` 是这盏灯的 HDR 发光颜色——无论点光、圆球还是长条灯管，外部追踪代码只需读同一个 `vec4` 接口。

### 2. 单射线 `traceNeon`：安全步长 `min(dw, dl.x)` 与逆向找灯

先写好单条射线的 36 步球面追踪函数 `traceNeon(ro, rd, t)`：

```glsl
vec3 traceNeon(vec2 ro, vec2 rd, float t) {
  float dist = 0.0;
  for (int s = 0; s < 36; s++) {
    vec2 pos = ro + rd * dist;
    float dw = mapWalls(pos);
    vec4 dl = mapLights(pos, t);
    if (dl.x < 0.004) {
      float atten = 1.0 / (1.0 + dist * dist * (3.6 / max(u_range * u_range, 0.1)));
      return dl.yzw * atten;
    }
    if (dw < 0.002) return vec3(0.0);
    dist += min(dw, dl.x);
    if (dist > 3.2) break;
  }
  return vec3(0.0);
}
```

这里有三个关键设计：
- **安全步长 `min(dw, dl.x)`**：每次迈步的距离绝不超过离最近墙壁和最近灯管里更小的那个值，保证射线既不会穿墙，也不会一脚跨过细长的霓虹灯管；
- **先判撞灯（`< 0.004`），再判撞墙（`< 0.002`）**：命中灯管后按平方距离衰减 `1 / (1 + dist² × 3.6 / u_range²)` 返回彩色辐射度；命中墙体则立刻返回纯黑 `vec3(0.0)` 截断；超过最大追踪半径 `3.2` 则早停退出；
- **逆向找灯直觉**：调试单射线时让全屏像素朝同一个方向 `rd` 找灯，因为是「像素朝 `rd` 看向灯管」，彩光带会干净地从灯管的反方向（`-rd`）拉出来；一旦接入 `mapWalls`，9 处墙体立刻把彩光带利落斩断。

![从双距离场等值线、单射线无墙追灯到引入 mapWalls 撞墙截断的三步 GPU 实拍](neon-gi/step1-sdf-and-single-ray.jpg)

> **工作台实操验证**：切换到「搭建演进拆解 · 8 步」，依次点击 `1. 双距离场等值线` → `2. 单射线慢转追灯` → `3. 双距离场撞墙截断`，可勾选或取消「慢速自动旋转单射线方向」，亲手拖动 0°–360° 探测角观察 9 处墙柱如何实时切开四道彩光带。

---

## 三、第二步 · 360° 蒙特卡洛采样：彩色半影自然涌现与扇叶条纹

单射线能准确认灯和撞墙之后，核心升维只需要一个外层循环 `sampleGI(p, t)`：让每个像素 `p` 不再关心光源在哪，直接向四周 **360°（`TAU = 2π`）** 均匀发射 `N` 条射线（`u_rays` 限定在 `6–64` 条），撞到青灯记青光、撞到粉灯记粉光、撞墙记 `0`，最后累加求均值并乘上曝光系数 `3.2 / N`。

![360° 蒙特卡洛采样自然涌现彩色半影（左）与 3 行 IGN 破除条纹原理（右）](neon-gi/raymarch-and-ign.svg)

观察左侧图解里像素 `P` 滑过墙角的过程：
- 面向青色灯管的那一侧射线逐渐被斜墙挡住，命中青灯的射线占比从多到少平滑递减；
- 与此同时，面向洋红灯管的另一侧射线畅通无阻；
- 于是**完全不需要写任何经验软阴影公式**，不同颜色的灯光就在墙角自然交织出了物理级的多色半影（Colored Penumbra）。这就是用有限条射线估算全局辐射度积分的蒙特卡洛采样直觉。

但如果把每条射线的角度直接写成固定均分 `ang = TAU * float(i) / float(n)`，在低采样数（如 `N = 12`）下，画面立刻暴露出一个棘手问题——**整片阴影边缘裂成了一道道生硬的放射状扇叶条纹**（下图 ①）。

---

## 四、第三步 · 3 行交错梯度噪声（IGN）：为什么它完胜固定 0° 与白噪声？

为什么 `N = 12` 固定起步角会裂成放射条纹？把画面放大到紧挨着的一排 12 颗地面像素上，真相一目了然（对照上方原理图右栏与下方真实 GPU 三分对比）：

1. **固定 0° 起步（无抖动）**：全屏每个像素都在完全相同的角度（`0°、30°、60°…`）发射射线。相邻的连续几颗像素会一起命中灯管、紧接着连续几颗像素一起漏空，连亮连黑的宏观区块就裂成了刺眼的放射状扇叶条纹；
2. **换成 `hash21` 白噪声随机乱转**：给每个像素加一个 `[0, 1)` 随机起步角偏移，大条纹虽然被打散了，但白噪声在空间上缺乏排斥约束——相邻像素的随机值很容易扎堆偏大或偏小，结果留下一层粗糙结团的「电视雪花噪点」；
3. **交错梯度噪声 `ign(gl_FragCoord.xy)`**：采用 Jorge Jimenez 在 SIGGRAPH 2014 提出的 3 行无贴图屏幕空间抖动公式：

```glsl
float ign(vec2 fc) {
  return fract(52.9829189 * fract(dot(fc, vec2(0.06711056, 0.00583715))));
}

vec3 sampleGI(vec2 p, float t) {
  int n = int(clamp(u_rays, 6.0, 64.0) + 0.5);
  float jitter = ign(gl_FragCoord.xy);
  vec3 sum = vec3(0.0);
  for (int i = 0; i < 64; i++) {
    if (i >= n) break;
    float ang = TAU * (float(i) + jitter) / float(n);
    sum += traceNeon(p, vec2(cos(ang), sin(ang)), t);
  }
  return sum * (3.2 / float(n));
}
```

仅凭 `dot(fc, vec2(0.06711056, 0.00583715))` 与外层 `52.9829189` 两次取小数，IGN 能在任意 `3×3` 像素邻域内把起步角偏移均匀错开，呈现出类似蓝噪声的高频交错分布：同样只有一半射线命中光源，却不再扎堆结块，人眼远看或轻微汇聚时便自然柔化成了细腻的彩色软影。

![同为 12 射线在赛博走廊上的真实 GPU 三分对照：固定 0° 扇叶条纹 vs hash21 结块雪花 vs IGN 细腻软影](neon-gi/step2-jitter-3way-corridor.jpg)

为了把这种「邻域融合差异」彻底看透，Hankz 在课页里还专门构建了单青灯 `3×3` 像素邻域融合实验（本库已完整移植为 `lamp-3x3.frag.glsl`）：将像素格放大至约 `146` 格高度，并在每个宏像素的 `3×3` 邻域内做平均。对比结果一目了然——固定 0° 呈现十二道生硬射线柱，`hash21` 满屏斑驳结块，而 **IGN 仅用 12 条射线就晕开了均匀柔顺的球形光雾**：

![12 射线单青灯 3×3 像素邻域融合实拍：左固定 0° 连亮连黑、中 hash21 扎堆结团、右 IGN 均匀柔化](neon-gi/step3-lamp-3x3-neighborhood.jpg)

> **工作台实操验证**：切换到「抖动策略对照 · IGN」，既可以在「霓虹走廊辐射度」下拖动左右分屏线直接对比 `固定 0° / hash21` 与 `IGN`，也可以一键切至「3×3 像素邻域单灯」复现上图实验；再把 `u_rays` 从 `8` 一路拉升到 `48` 或 `64`，直观感受蒙特卡洛采样的收敛过程与 `u_range` 光照半径的独立调节。

---

## 五、第四步 · 载体合成：避开墙皮自遮挡、点亮墙棱倒角与 ACES 收官

核心 GI 辐射度 `rad` 算出来之后，最后 6 行主函数 `neonScene` 把它落回工业感十足的赛博画廊载体：

```glsl
vec3 neonScene(vec2 p, float t) {
  float dWall = mapWalls(p);
  vec4 lightHit = mapLights(p, t);
  vec2 ro = safeRayOrigin(p, dWall);
  vec3 rad = dWall > -0.02 ? sampleGI(ro, t) : vec3(0.0);
  vec3 col = floorAlbedo(p) * (rad + vec3(0.023, 0.031, 0.047));
  col += rad * 0.18;
  col = compositeNeonChrome(col, p, dWall, lightHit, rad);
  return acesTone(col);
}
```

每一步都有明确的视觉与工程用意：

1. **墙皮避开自遮挡（`safeRayOrigin` + `dWall > -0.02`）**：墙体边缘需要拿真实彩光 `rad` 去染亮倒角，但墙皮内部像素的 `dWall ≤ 0`，如果直接从 `p` 发射线，第 0 步就会触发 `dw < 0.002` 自遮挡归零变黑。`safeRayOrigin` 用中心差分求得墙体法线 `wallNormal(p)`，把落入 `dWall < 0.002` 的起点沿法线向外微推至 `0.004` 处再采样，墙体边沿便稳稳抓住了四周霓虹彩光；
2. **工业地砖与轻体积辉晕（`floorAlbedo` + `rad * 0.18`）**：用 `fract(p * 5.0 + 0.5)` 画出带 `px` 抗锯齿的深灰工业方砖，乘以 `(rad + vec3(0.023, 0.031, 0.047))` 保留暗部冷蓝环境光，再额外叠加 `0.18 × rad` 模拟空气中轻微的霓虹散射辉晕；
3. **墙棱倒角反光与白热灯芯（`compositeNeonChrome`）**：在 `dWall < 2px` 区域叠回暗色噪点墙体，并用 `exp(-max(-dWall, 0.0) * 65.0)` 勾出一圈窄倒角，直接把真实 `rad * 0.55` 染到倒角高光上——哪一侧靠近青灯就泛青、靠近金球就泛金；灯管本体则用 `exp(-max(lightHit.x, 0.0) * 32.0)` 叠出近场光晕，并把灯芯向暖白 `vec3(1.0, 0.99, 0.96)` 混合 `72%` 做出白热发光感；
4. **ACES 色调映射与伽马输出（`acesTone`）**：多盏 HDR 霓虹灯叠加极易超过 `1.0` 导致通道截断发白，经 ACES Filmic 曲线压回并做 `1 / 1.45` 伽马校正后，灯芯保持炽亮而不糊死，走廊暗部彩影饱满通透。

![从 safeRayOrigin 墙皮抓光、工业地砖与体积辉晕到墙棱倒角与 ACES 成品的三步实拍](neon-gi/step4-carrier-and-aces.jpg)

> **工作台实操验证**：在「搭建演进拆解 · 8 步」切至第 `6` 步取消勾选「启用 safeRayOrigin 墙皮外推」，可立刻看到墙缘黑边自遮挡问题；切至第 `8` 步或回到「霓虹走廊 · 主线复刻」，关闭「ACES Filmic 色调映射」可对照高光过曝发白，还可以在画布上**按住拖拽暖金光球**，把它放进斜墙角落或圆柱背后，实时观察四色半影与墙棱倒角联动变化。

---

## 六、工作台三大核心样例与运行指南

| 样例 ID | 名称 | 核心机制 | 交互看点 |
| --- | --- | --- | --- |
| `neon-gallery` | **霓虹走廊 · 主线复刻** | 上游原字节 157 行片元（默认 `u_rays = 24`、`u_range = 1.15`、IGN + ACES，可拉至原课页锁定值 `48` 或 `64`） | 按住拖拽暖金光球深入任意墙角，实时调节射线数、光照范围、画质档位、帧率上限、抖动策略与 ACES 开关 |
| `jitter-compare` | **抖动策略对照 · IGN** | 实时左右分屏对照（走廊辐射度 + 上游单灯 `3×3` 像素邻域实验） | 在 12 条低采样射线下同屏对比 `固定 0°`、`hash21` 白噪声与 3 行 `IGN` 交错梯度噪声 |
| `pipeline-lab` | **搭建演进拆解 · 8 步** | 8 步 GPU 实时里程碑（`scene_sdf` → `trace_light` → `trace_wall` → `gi_loop` → `gi_jitter` → `rim_origin` → `floor_lit` → `finish`） | 脱离视频时间轴，随时停在任意搭建步骤调参、手转单射线探测角或开关 `safeRayOrigin` / `ACES` |

- **入口参数**：支持 `index.html?demo=neon-gallery`、`jitter-compare`、`pipeline-lab`；外围 Arc UI 壳体通过 `embed-theme.js` 同步浅深色主题，画布舞台保持光学暗室，样例菜单支持宿主与页内双向热切。
- **完整源码查阅**：点击工具栏「查看完整 GLSL 源码」可在弹窗中切换阅读全部 4 份 `.glsl` 文件（含 157 行上游原字节 `neon-gi.frag.glsl`），支持单文件或一键复制全部 4 份源码。
- **性能与节能**：单 Pass WebGL2 零外部依赖并采用**按需懒编译**（启动仅编译当前视图的 1 份片元）。因逐像素光线步进对核显负载较重，工作台默认采用核显友好档位（**均衡画质约 23 万像素 + 30 FPS 上限 + 24 射线**）并保留帧间喘息余量，独显或高算力设备可在侧栏随时切至**高清/原生、60 FPS 与 48–64 射线**；画布离屏（`IntersectionObserver`）、页面隐藏（`visibilitychange`）、主动暂停或系统开启 `prefers-reduced-motion` 时自动停止 `requestAnimationFrame`，拖拽光球或调参时即时单帧重绘；WebGL2 不可用时显示静态后备提示。
- **许可与署名边界**：Hankz `shader01.hkz404.com` 教学页未附带独立开源协议文件（且经核查无公开 GitHub 仓库），本条目仅作个人非商业学习与技术参考归档并完整署名，详见 [LICENSES.md](../../demos/materials/neon-gi/LICENSES.md)。
