import { createSandGlintRenderer } from "../../demos/materials/sand-glint/demo/engine.js";
import vertSrc from "../../demos/materials/sand-glint/demo/shaders/fullscreen.vert.glsl?raw";
import sceneFragSrc from "../../demos/materials/sand-glint/demo/shaders/sand-scene.frag.glsl?raw";
import bokehFragSrc from "../../demos/materials/sand-glint/demo/shaders/bokeh-dof.frag.glsl?raw";
import refineFragSrc from "../../demos/materials/sand-glint/demo/shaders/bokeh-refine.frag.glsl?raw";
import compositeFragSrc from "../../demos/materials/sand-glint/demo/shaders/composite.frag.glsl?raw";

export function landscape(canvas: HTMLCanvasElement) {
  canvas.width = 320;
  canvas.height = 173;
  const renderer = createSandGlintRenderer(canvas, { vertSrc, sceneFragSrc, bokehFragSrc, refineFragSrc, compositeFragSrc });
  const state = {
    preset: 2, camYaw: .02, camPitch: -.04, sunElev: .21, sunAzimuth: .06,
    sparkle: .76, glintIntensity: 2.1, focusDist: 5.7, aperture: .24, bloomStrength: .4,
    bloomThreshold: 1.25, chromaticAberration: .34, exposure: .94,
    maxBokehRadius: .024, time: 1.8,
  };
  return {
    dispose: renderer.dispose,
    rotate(dx: number, dy: number) {
      state.camYaw += dx * .004;
      state.camPitch = Math.max(-.35, Math.min(.35, state.camPitch - dy * .003));
    },
    draw(time: number) {
      state.time = 1.8 + time;
      renderer.render(state);
    },
  };
}
