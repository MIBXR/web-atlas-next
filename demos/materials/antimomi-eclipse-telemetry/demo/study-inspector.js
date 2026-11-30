window.atlasTriangleGridGLSL = `
float atlasTriangleGrid(vec2 cell, vec2 lineWidth) {
  vec2 uv = fract(cell);
  vec2 width = max(lineWidth, vec2(0.00001));
  vec2 sides = min(uv, 1.0 - uv) / width;
  float diagonal = abs(uv.x + uv.y - 1.0) / length(width);
  return 1.0 - smoothstep(0.25, 0.95, min(diagonal, min(sides.x, sides.y)));
}
`;

window.installStudyInspector = function ({ layers, meshLayers = [], assetNote, duration, aspect, state, redraw, setTime, setPlaying, getTime, isPlaying }) {
  const listeners = new Set();
  window.__atlasInspector = {
    layers, meshLayers, hasMesh: meshLayers.length > 0, assetNote, duration, aspect,
    setTime, setPlaying, getTime, isPlaying,
    getState: () => ({ ...state }),
    setState(patch) {
      Object.assign(state, patch);
      document.documentElement.classList.toggle('atlas-checker', Boolean(state.checker));
      redraw();
    },
    onTick(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    }
  };
  window.dispatchEvent(new Event('atlas-inspector-ready'));
  return seconds => {
    for (const listener of listeners) listener(seconds);
  };
};
