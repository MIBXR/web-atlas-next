(globalThis as unknown as { __paperAsset: (p: string) => string }).__paperAsset = (assetPath: string): string => {
  if (/^(?:https?:|data:|blob:)/i.test(assetPath)) return assetPath;
  const clean = assetPath.replace(/^\/+/, '');
  return new URL(`assets/${clean}`, document.baseURI).href;
};
