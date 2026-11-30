# 鲸声唱片 · Whale on Wax

DeepSeek 娘替一家虚构的海洋唱片厂牌 Pelagic Records 试听母带。她听的是座头鲸，唱片是故事里为这段实地录音压制的单曲。整幅海报按 45 转单声道唱片封套排版。

## 一次试听

0 至 1.8 秒，乳白色封套上只有转动的唱片。她扶住耳机，左下方的手指悬着提杆。1.8 秒开始落针。3.20 秒，针尖碰到沟槽，朱红色从盘面顺旋转方向套上封面。座头鲸先露出口鼻，弯着长胸鳍从唱片上游起。9.35 秒，她抬起唱针，声纹渐息，鲸影和红墨退去。唱臂回到起点时，唱盘恰好完成九圈。

画幅为 36∶25，循环长 12 秒。1.0 秒是候针态，4.0 秒可见鲸从沟槽里显形，6.6 秒可见完整鲸身。独立页面无声播放，画幅外提供暂停控制；入口附加 `?t=6.6` 即可停在该帧。嵌入素材舞台时，使用舞台进度条定位并逐层查看。

站内的 WebGL 播放器为监听员和座头鲸各使用 52 列、44 行的三角网格。开启网格后，青蓝色细线随各自版画的变形顶点移动，并按透明轮廓裁切；鲸身边缘还随落针显影和抬针隐去。仅人物预设显示监听员。直接双击本机文件或浏览器使用 Canvas 2D 回退时，播放器使用刚性移动，网格控件仅在 WebGL 模式下提供。

## 七层

| 层 | 在画面中的作用 |
| --- | --- |
| 1 · 封套纸 | 留出上下两条纸边，本白色内页承接初始状态。满版细颗粒和短纸纤维把大块印色、人物和外框接在同一张纸上。 |
| 2 · 铅字和厂牌 | 左上大字用紧排的黑体与斜体拼出 *WHALE on WAX*。物种学名、单声道记号、虚构厂牌标记和唱片编号按封套阅读顺序排列。播放时主标题换用纸白反印。 |
| 3 · 唱盘和沟槽 | 带中心贴标的唱片从左下进入画面。沟槽保持同心，贴标和细碎反光以每分钟 45 圈旋转。唱片的大弧把视线从标题引向针尖。 |
| 4 · 唱臂和针尖 | 前景提杆贴合指尖。落针时唱头下降 31 个画布单位，播放中随沟槽略向内移，抬针后回位。针尖附近的细椭圆标出接触处，强弱由鲸歌曲线的短时能量控制。 |
| 5 · 监听员 | 人物左手落针，另一只手托住监听耳机。透明版画通过网格分别控制指尖、手臂、头部、发梢和头顶卷发。播放时她低头贴近耳机，皮肤和围裙随红墨经过而变暖。 |
| 6 · 座头鲸 | 鲸头先从唱片上显出，横向的断墨边依次显出肩、鳍和尾。腹褶呼应唱片沟槽，尾部和胸鳍各有滞后的摆动。抬针时鲸身沿原来的刻线隐去。 |
| 7 · 套印和回放读数 | 以盘心为轴的弯曲扇形为朱红版和纸白版作遮罩；第一圈套印由落针触发，第二圈由抬针触发。底边印着实录的短时均方根振幅包络，读针在播放段匀速走过它。 |

## 观察与取材

- Antimomi 的原片《TIMELESS ∞ NASCENCE · 昼 ⇄ 夜》以底场、日蚀、前后星轨、悬浮人物、掌心、右侧构筑、遥测与波前七组组织画面。原片和本地复刻显示暗波从脑后发出，亮波从掌心发出，人物及字面随波前局部换光。本作取其「画内动作触发换态」的组织方法。唱片、厂牌、人物版画、鲸版画和转场均为本作制作。[原作](https://x.com/Antimomi642/status/2126632207024316540) · [本地原片与复刻](../../index.html)
- 用户提供的社区 DeepSeek 娘人设参考图 提供角色的深蓝长发、鳍耳、蓝白围裙和鲸形纹样等外貌线索。两块版画均由文字提示生成。
- 唱针沿沟槽读出声音的机械关系参考美国国会图书馆的留声机史料；唱片的介质、沟槽和唱针术语参照伊利诺伊大学的保存指南。[美国国会图书馆](https://www.loc.gov/collections/emile-berliner/articles-and-essays/gramophone/) · [伊利诺伊大学](https://psap.library.illinois.edu/collection-id-guide/phonodisc)
- 声波图的数据来自 NOAA–Navy SanctSound 与 Hawaiian Islands Humpback Whale National Marine Sanctuary 团队在夏威夷毛伊岛 Olowalu 附近采集的第一段鲸歌，录音文件标记时刻为 2019-02-16 04:58:23 UTC。声波图使用原文件 5.40 至 11.55 秒的短时均方根振幅，由唱片读针在画面第 3.20 至 9.35 秒扫过。NOAA 国家海洋保护区办公室允许复制或分发其网站的公共信息。[录音介绍](https://sanctuaries.noaa.gov/news/feb21/eavesdropping-on-whales.html) · [原始 WAV](https://sanctuaries.noaa.gov/media/audio/20210218-hihwnms-sanctsound-hi01-01-hwsong-20190216T045823Z.wav) · [使用说明](https://sanctuaries.noaa.gov/disclaimer.html)
- 英文标题使用 Omnibus-Type 的 Archivo Black，按 SIL Open Font License 1.1 随页提供。斜体及等宽小字使用设备字体。[Archivo Black](https://github.com/google/fonts/tree/main/ofl/archivoblack)
- 厂牌标记、唱臂、唱片、印刷边框和字面由 SVG 绘制，纸粒在制作时程序生成。透明监听员版画保存为 [listening-engineer.webp](media/listening-engineer.webp)，座头鲸版画保存为 [humpback-whale.webp](media/humpback-whale.webp)。[纸纹](media/ink-grain.png)覆盖画面，[鲸歌振幅包络](media/waveform.js)驱动读针与接触纹。

## 实际生图提示词

两次调用均使用内置 imagegen，透明背景参数均为 `true`。

### 监听员

```text
Use case: illustration-story. An original character plate, isolated waist-up artwork on genuine transparent background for a limited-edition vintage Japanese jazz record sleeve, square canvas. A young adult woman anthropomorphic blue whale maid curator, three-quarter profile facing LEFT, viewed slightly from below, graceful determined thoughtful expression, large clear sky-blue eyes looking down to the left. Long dark cobalt hair with cyan slivers swept vigorously to the RIGHT over and past her shoulder, one pronounced curled single ahoge, small pointed fish-fin ears with creamy ribbed underside, white gathered maid headpiece with navy bows. She wears a long-sleeve deep ink-blue dress with ivory ruffle bib, a fitted white apron with a small discrete embroidered whale-tail motif, thin coral accents. Her right hand on viewer's RIGHT presses a big round 1970s ivory-and-navy mono monitoring headphone to her ear, her opposite forearm reaches DOWN AND LEFT with her thumb and forefinger very gently pinched for lowering a record needle, fingertips visible and fully inside frame. Hands anatomically elegant. The earcup has a few concentric rings, small bound cable drapes down. Half-length, asymmetrical strong profile portrait with both forearms included. Hair tips and head have breathing room; bottom cropped at hips. Superlative hand-inked mid-century screen printed graphic novel portrait, bold and readable silhouettes, sensuous varying carved contours, deliberate large black masses, intense flat analog cobalt, pale duck-egg line highlights, warm ivory face, occasional burnt vermilion as accent, visibly hand-registered colored shadows and woodcut strokes. Beautiful finely wrought eyes, hands and hair. Designed for 1960s jazz LP sleeve, art-directed and painterly but crisp, swathes of shadow balance delicate engraving. Transparent outside the silhouette including between hair tips. No vinyl, no record player, no scenery or ground, no rectangular backing, no halo, no text, no letters, no watermark. No item in her outstretched hand. Entire artwork has visible clean space along left, top and right.
```

### 座头鲸

```text
Use case: illustration-story. One single humpback whale for a vintage jazz album cover, isolated on genuine transparent background. Landscape 3:2 or wider, full body all fins and tail tips in frame with generous negative space around the silhouette. A dynamic, elegant humpback climbs diagonally from lower left to upper right, nose turned RIGHT and slightly upward, flukes curled at far left, its very long pectoral fin sweeps downward and back. Belly mostly toward viewer, expressive anatomical ventral pleats that run in long curved parallel tracks like music grooves. Correct identifiable humpback anatomy, throat grooves and tubercled snout. Beautiful hand-cut Japanese wood engraving and 1960s scientific illustration, strikingly economical bold two or three-color print. Warm ivory body and long cream throat pleats, deep dark navy hand carved contour and hatch strokes, restrained muted cyan blue on dorsal ridge, a tiny vermilion glint at eye. Dense fine engraving where planes curve, big ivory masses for legibility on dark navy ground. Handprinted dry ink marks INSIDE shape. Strong flowing silhouette, not cute, not cartoon smiling. All background actually transparent. Do not draw any water, spray, rays, chart lines, text, letters, border, shadow, or extra creature.
```
