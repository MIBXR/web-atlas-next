# Sujin K · 十种渐变表面质感与 WebGL 实时试验台 · 复用 Prompt

[结构化条目](../../entries/materials/sujin-gradient-styles.json)

Gradient cheat sheet

Build me a gradient using this sheet. I may not know these terms, so don't ask me to choose from them. Ask me only where it's going (a website, an app screen, a post) and whether I have brand colors. Then show me 4 very different ones side by side, each with its name, and I'll pick one. Build that one in full.

Every gradient is three choices: color, shape and surface.

COLOR
- Monochromatic: one color, from dark to light. #050817, #0B1F86, #1F4BFF, #8DB0FF, #EDF2FF, #050817
- Analogous: neighbors on the color wheel. #22050A, #8A1220, #E8382C, #FF8F2B, #FFDDB0, #22050A
- Complementary: opposite colors, with a pale one between them so they don't turn grey where they meet. #07080F, #1F4BFF, #FFF0DC, #FF8F2B, #E8382C, #07080F
- Accent: one bright color on near black. #07080F, #1B0809, #8E1C18, #FF4A30, #5A1211, #07080F
If I give you my own colors, build a list like these from them. Keep the order, and blend in OKLab, not RGB, so the middle stays bright.

SHAPE
- Linear: a straight fade from one side to the other.
- Radial: spreads out from one point. Put that point near a corner or off the edge, not in the middle.
- Mesh: 4 to 6 soft points, each holding a place in the color list, blended by distance. Keep dark and bright points apart so it doesn't wash out. No visible circles.
- Ribbon: one wide band that curves across the screen on a near-black background, about 40% of the screen height. Make the curve from one big wave and one smaller, faster wave. The color list runs across the band, from its top edge to its bottom edge, and both edges fade into the background.

SURFACE
- Clean: no texture. Add noise too faint to see, so there are no stripes in the dark parts.
- Grain: fine noise, 1 to 2px, shifts which color each pixel picks, so the colors scatter into each other. Never a grey noise layer on top.
- Dither: small square cells, 4 to 5px. Each cell is one solid color from the list, chosen with an 8x8 Bayer pattern.
- Pixel: bigger squares, about 16 across the shorter side of the screen. Each one is a single flat color.
- Halftone: a grid of round dots, about 15px apart and tilted about 30 degrees. Dots of the next color grow until they cover the one before.
- Ribbed glass: vertical ribs about 45px wide, so 8 or 9 on a phone. Each rib squeezes a wider slice of the gradient into itself and slants it, so the picture breaks at every rib. Thin light on the left edge of each rib, soft shadow on the right.
- Thread: thin lines about 10px apart that follow the curve of the shape. Each line takes the gradient's color at that spot, thicker in the middle and thinner toward the dark edges.
- Smoke: one soft cloud, not separate puffs. Use smooth noise in 4 layers, each less than half as strong as the one before, with the biggest lumps about a third of the screen height. Use it to push the shape up and down by up to a fifth of the screen height, plus a little finer noise so the edges look wispy. Light it from above, so it gets darker under each lump. Fade it slowly into near black. No round balls, no thin lines.
- Liquid metal: the color list repeats about 4 times across the shape, like folded chrome. Use smooth noise to bend a second smooth noise, both with lumps about a third of the screen height. Let that noise shift the repeats by a full repeat or more, so they close into loops and pools instead of running side by side like stripes. In each repeat, near black takes about a third, the strong colors are wide, and the palest one is a thin bright line. Cover an area a little bigger than the shape, then fade softly into the dark, with no cut edge.
- Silk: soft folds, like satin lying loose. Use smooth noise to bend a few wide waves that follow the shape, and treat the result as height. Light it from above: a soft bright line along the top of each fold, darker on the side facing away. Let the height shift the place in the color list a little, so the colors bend with the folds. The dark parts get a faint grey shine too, so the folds carry on into the black. No hard edges, no even stripes.

HOW TO BUILD IT
1. Use one WebGL fragment shader on a canvas. For a clean linear or radial, plain CSS is enough.
2. Work out the shape first, as one number per pixel: its place in the color list. Let the surface change that number. Turn it into color last. This way any surface works on any shape.
3. Move the shape slowly, about 10 to 20 seconds for one wave to pass, and keep the texture still. Grain, dither cells and pixels should never flicker.
4. Keep it sharp on phone screens, resize it with the window, pause it when it's off screen, and show a still frame if reduced motion is on.
5. Put the dark part behind any text.
6. Look at a screenshot before you show me. Fix muddy greys, stripes, repeating patterns, or anything that looks like plain noise.

## 制作约束

- 实时渲染依赖浏览器 WebGL2 支持，上下文不可用时仍可浏览原图并复制提示词使用
- 通用提示词中竖棱宽度写作约 45px，而作者原站脚本与片元着色器在 texture 为 1 时采用 60px，按 Copy style 约定以当前具体数值为准
- 截至 2026-12-29（UTC+8），原帖、作者可见回复与原站页面均未见开放许可声明，实际使用范围需另行核对
