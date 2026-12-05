import { canvasRenderer } from "../dot-matrix/dot-matrix-canvas";
import type { DotMatrixRenderer } from "../dot-matrix/dot-matrix-renderer";
import { mountView } from "../dot-matrix/dot-matrix-view";
import { drawWebgl, hasWebgl2, releaseWebgl } from "./dot-matrix-gl";

export const webglRenderer: DotMatrixRenderer = {
  name: "webgl",
  mount: (layer, scene) => {
    if (!hasWebgl2(layer.ownerDocument)) {
      return canvasRenderer.mount(layer, scene);
    }
    return mountView(layer, scene, { draw: drawWebgl, release: releaseWebgl });
  },
};
