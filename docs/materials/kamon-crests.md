# Kamon Crests · 看懂一枚家纹的画法

[逐步作图](../../demos/materials/kamon-crests/index.html?demo=construction) · [结构对照](../../demos/materials/kamon-crests/index.html?demo=compare) · [家纹目录](../../demos/materials/kamon-crests/index.html?demo=catalogue) · [组合纹样](../../demos/materials/kamon-crests/index.html?demo=compose)

## 从「丸に左三つ巴」的尾尖看起

把作图进度放在第 17 步。沿着第一枚巴纹的圆头往尾尖看，细长的尾部由几段辅助圆弧围成。向前拖到第 20 步，第一枚巴纹已经填实。再前进一步，另外两枚各转过三分之一圈和三分之二圈，三道弯曲的留白把它们分开。

在「结构对照」中把分界线拖过尾尖，先看带圆心的辅助线，再隐藏辅助线，比较描边与填色的边界。换到下方的双巴纹，观察数量变化后尾部还剩多少空间。

## 找到原书中的一格

在「家纹目录」输入 `89` 找到这枚三巴纹。图录编号与书页编号分开使用。打开家纹下方的[原书第 11 帧](https://dl.ndl.go.jp/pid/780550/1/11)，看右页第 2 行、从右数第 2 格，原书题作「丸に三ッともゑ」。

John Morris 的[绘制说明](https://github.com/johnmorrisdotca/kamon-crests/blob/f25a1001513cf359ffc1f6540ce4df77ba4dc595/docs/provenance.md)逐枚记录了取形、测量和对照方法。演示中的步骤来自作者的矢量构造。查阅明治时期的刊本时，以原书图版为准。衍生纹样可能只借用原书中的一片叶子或一层外框，详情只为有独立图版的家纹提供定位。

## 用梅花试排一枚新纹样

在「组合纹样」里保留三朵梅花，切换「正向环列」和「旋转对称」。盯住同一片花瓣，比较每朵花是保持朝向还是跟随圆心转动。再换成无框或细圆框，观察外围的空白。下载 SVG 前，在目标尺寸检查花心和外框之间的缝隙。

组合图是当前参数生成的新设计。引用历史家纹时，从目录打开原条目并保留日文原名与出处。

## 在网页里取用

安装 `@johnmorrisdotca/kamon-crests@1.17.0` 后，按家纹标识加载作图数据。以下代码在 `<button type="button" id="crest" aria-label="查看完整三巴纹"></button>` 中显示底稿，按下按钮后呈现完整家纹。

```js
import { crest, crestSteps } from '@johnmorrisdotca/kamon-crests/load';
import { stepSvg } from '@johnmorrisdotca/kamon-crests/animate';

const id = 'maru-ni-hidari-mitsu-tomoe';
const drawing = await crestSteps(id);
const stage = document.querySelector('#crest');
stage.innerHTML = stepSvg(drawing, 16); // 第 17 步
stage.onclick = async () => {
  stage.innerHTML = await crest(id, { title: '丸に左三つ巴' });
};
```

[原包与许可](../../demos/materials/kamon-crests/LICENSES.md) · [来源与样例入口](../../entries/materials/kamon-crests.json)
