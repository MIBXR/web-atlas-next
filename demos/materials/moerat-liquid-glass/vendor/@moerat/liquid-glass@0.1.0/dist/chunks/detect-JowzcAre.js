// ../../../userdata/providers/antigravity/7be9b928ae8cba283f02640839db79b9ad29c4740201527659e873129d9e1991/antigravity-acp/brain/d689f2c5-3795-4f00-992a-fa85a9936196/scratch/unzoid-liquid-glass/packages/liquid-glass/src/scene/ios/detect.ts
var e = () => typeof window < "u" && "GestureEvent" in window && t();
function t() {
	return typeof navigator > "u" ? !1 : /\b(iPhone|iPad|iPod)\b/.test(navigator.userAgent) ? !0 : navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
}
export { e as n, t };
