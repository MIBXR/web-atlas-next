window.installStudyInspector = function ({ layers, assetNote, duration, aspect, state, redraw, setTime, setPlaying, getTime, isPlaying }) {
  const listeners = new Set();
  window.__atlasInspector = {
    layers, assetNote, duration, aspect, setTime, setPlaying, getTime, isPlaying,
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
