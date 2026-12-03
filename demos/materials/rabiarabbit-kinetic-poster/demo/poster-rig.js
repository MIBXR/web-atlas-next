import { loadModel } from '../../rig-c-skill/vendor/rig-c-play@1.31.1/index.js';

export function loadPosterRig(modelUrl) {
  const model = AtlasMaterialLoading.track(fetch(modelUrl).then(response => {
    if (!response.ok) throw new Error('骨骼模型未能载入');
    return response.text();
  }));
  const sprite = new URL('skeleton.png', modelUrl).href;
  const assets = model.then(text => {
    const load = url => loadModel({
      modelUrl,
      fetch: async () => new Response(text),
      resolvePage: () => url,
      crossOrigin: new URL(url).origin === location.origin ? undefined : 'anonymous',
      regions: 'none',
      setsUrl: null,
    });
    return window.AtlasAssets ? AtlasAssets.load(sprite, load) : load(sprite);
  });
  return AtlasMaterialLoading.track(assets);
}
