// ../../../userdata/providers/antigravity/7be9b928ae8cba283f02640839db79b9ad29c4740201527659e873129d9e1991/antigravity-acp/brain/d689f2c5-3795-4f00-992a-fa85a9936196/scratch/unzoid-liquid-glass/packages/liquid-glass/src/core/tone.ts
var e = .5, t = (e, t, n) => Math.min(n, Math.max(t, e)), n = (e, t, n) => e + (t - e) * n, r = (e) => ({
	x: e.x + e.width / 2,
	y: e.y + e.height / 2,
	width: e.width,
	height: e.height
}), i = (e) => ({
	x: e.x - e.width / 2,
	y: e.y - e.height / 2,
	width: e.width,
	height: e.height
}), a = (e, t, n = t) => ({
	x: e.x - t,
	y: e.y - n,
	width: Math.max(0, e.width + t * 2),
	height: Math.max(0, e.height + n * 2)
});
function o(e, t, n = t, r = {
	x: e.x + e.width / 2,
	y: e.y + e.height / 2
}) {
	return {
		x: r.x + (e.x - r.x) * t,
		y: r.y + (e.y - r.y) * n,
		width: e.width * t,
		height: e.height * n
	};
}
var s = (e, t, r) => ({
	x: n(e.x, t.x, r),
	y: n(e.y, t.y, r),
	width: n(e.width, t.width, r),
	height: n(e.height, t.height, r)
}), c = (e) => ({
	x: e.x,
	y: e.y,
	width: e.width,
	height: e.height
}), l = (e) => [
	e,
	e,
	e,
	e
], u = (e) => l(Math.max(0, Math.min(e.width, e.height) / 2));
function d(e, t) {
	let n = Math.max(0, e[0]), r = Math.max(0, e[1]), i = Math.max(0, e[2]), a = Math.max(0, e[3]), o = t.width, s = t.height, c = 1, l = n + r;
	l > o && (c = Math.min(c, l > 0 ? o / l : 0));
	let u = r + i;
	u > s && (c = Math.min(c, u > 0 ? s / u : 0));
	let d = i + a;
	d > o && (c = Math.min(c, d > 0 ? o / d : 0));
	let f = a + n;
	return f > s && (c = Math.min(c, f > 0 ? s / f : 0)), c < 1 ? [
		n * c,
		r * c,
		i * c,
		a * c
	] : [
		n,
		r,
		i,
		a
	];
}
var f = (e, t) => [
	e[0] * t,
	e[1] * t,
	e[2] * t,
	e[3] * t
];
function p(e, t) {
	if (e === "capsule") return u(t);
	if (typeof e == "number") {
		let n = Math.max(0, e), r = n + n, i = 1;
		r > t.width && (i = Math.min(i, r > 0 ? t.width / r : 0)), r > t.height && (i = Math.min(i, r > 0 ? t.height / r : 0));
		let a = i < 1 ? n * i : n;
		return [
			a,
			a,
			a,
			a
		];
	}
	return d(e, t);
}
function m(e, t, n, r) {
	let i = e.x, a = e.y, o = t.width - e.x - e.width, s = t.height - e.y - e.height, c = Math.max(0, n[0] - Math.max(a, i, 0)), l = Math.max(0, n[1] - Math.max(a, o, 0)), u = Math.max(0, n[2] - Math.max(s, o, 0)), d = Math.max(0, n[3] - Math.max(s, i, 0)), f = r[0], p = r[1], m = r[2], h = r[3], g = Math.max(c, f), _ = Math.max(l, p), v = Math.max(u, m), y = Math.max(d, h), b = e.width, x = e.height;
	if (g + y > x) {
		let e = c >= g && g > f, t = d >= y && y > h;
		if (e && !t) y = Math.max(0, x - Math.min(g, x));
		else if (t && !e) g = Math.max(0, x - Math.min(y, x));
		else {
			let e = x / (g + y);
			g *= e, y *= e;
		}
		g = Math.min(g, x), y = Math.min(y, x);
	}
	if (_ + v > x) {
		let e = l >= _ && _ > p, t = u >= v && v > m;
		if (e && !t) v = Math.max(0, x - Math.min(_, x));
		else if (t && !e) _ = Math.max(0, x - Math.min(v, x));
		else {
			let e = x / (_ + v);
			_ *= e, v *= e;
		}
		_ = Math.min(_, x), v = Math.min(v, x);
	}
	if (g + _ > b) {
		let e = c >= g && g > f, t = l >= _ && _ > p;
		if (e && !t) _ = Math.max(0, b - Math.min(g, b));
		else if (t && !e) g = Math.max(0, b - Math.min(_, b));
		else {
			let e = b / (g + _);
			g *= e, _ *= e;
		}
		g = Math.min(g, b), _ = Math.min(_, b);
	}
	if (y + v > b) {
		let e = d >= y && y > h, t = u >= v && v > m;
		if (e && !t) v = Math.max(0, b - Math.min(y, b));
		else if (t && !e) y = Math.max(0, b - Math.min(v, b));
		else {
			let e = b / (y + v);
			y *= e, v *= e;
		}
		y = Math.min(y, b), v = Math.min(v, b);
	}
	return [
		g,
		_,
		v,
		y
	];
}
// ../../../userdata/providers/antigravity/7be9b928ae8cba283f02640839db79b9ad29c4740201527659e873129d9e1991/antigravity-acp/brain/d689f2c5-3795-4f00-992a-fa85a9936196/scratch/unzoid-liquid-glass/packages/liquid-glass/src/scene/telemetry.ts
var h = {
	frame: "page.frame",
	measure: "page.measure",
	capture: "page.capture",
	captureItems: "page.capture.items",
	gap: "page.gap",
	inFlight: "page.inflight",
	inputSample: "input.sample",
	inputUnique: "input.unique",
	workerPresent: "worker.present",
	workerUnderlay: "worker.underlay",
	workerFrost: "worker.frost",
	workerGlass: "worker.glass",
	workerCopy: "worker.copy"
}, g = "liquid-glass", _ = "worker.", v = /* @__PURE__ */ new Set();
function y(e) {
	let t = e.reportEveryMs ?? 1e3, n = /* @__PURE__ */ new Set(), r = /* @__PURE__ */ new Set(), i = /* @__PURE__ */ new Set(), a = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Map(), s = e.enabled, c, l = 0, u = () => s || i.size > 0, d = (e) => {
		let t = u();
		e();
		let n = u();
		if (n !== t) for (let e of a) e(n);
	}, f = (e, t, n) => {
		let r = o.get(e);
		r ? (r.count += t, r.ms += n) : o.set(e, {
			count: t,
			ms: n
		});
	}, p = () => {
		let e = performance.now(), t = {};
		for (let [e, n] of o) t[e] = n;
		o = /* @__PURE__ */ new Map();
		let r = {
			at: e,
			intervalMs: e - l,
			counters: t
		};
		l = e;
		for (let e of n) e(r);
	}, m = () => {
		let e = s && n.size > 0;
		e && c === void 0 ? (o = /* @__PURE__ */ new Map(), l = performance.now(), c = setInterval(p, t)) : !e && c !== void 0 && (clearInterval(c), c = void 0);
	};
	return {
		get enabled() {
			return s;
		},
		tick(e, t = 0) {
			s && f(e, 1, t);
		},
		time(e, t) {
			if (!s) return t();
			let n = performance.now();
			try {
				return t();
			} finally {
				f(e, 1, performance.now() - n);
			}
		},
		mark(e) {
			if (!v.has(e)) {
				v.add(e);
				try {
					performance.mark(e, { detail: { source: g } });
				} catch {
					performance.mark(e);
				}
			}
		},
		merge(e) {
			for (let t of i) t(e);
			if (s) for (let t in e) {
				let n = e[t];
				n && f(t.startsWith(_) ? t : _ + t, n.count, n.ms);
			}
		},
		subscribeWorker(e) {
			return d(() => i.add(e)), () => d(() => i.delete(e));
		},
		get workerWanted() {
			return u();
		},
		watchWorkerWanted(e) {
			return a.add(e), () => a.delete(e);
		},
		subscribeFrames(e) {
			return r.add(e), () => {
				r.delete(e);
			};
		},
		get tracing() {
			return r.size > 0;
		},
		frame(e, t) {
			for (let n of r) n(e, t);
		},
		subscribe(e) {
			return n.add(e), m(), () => {
				n.delete(e), m();
			};
		},
		setEnabled(e) {
			e !== s && (d(() => s = e), o = /* @__PURE__ */ new Map(), m());
		}
	};
}
// ../../../userdata/providers/antigravity/7be9b928ae8cba283f02640839db79b9ad29c4740201527659e873129d9e1991/antigravity-acp/brain/d689f2c5-3795-4f00-992a-fa85a9936196/scratch/unzoid-liquid-glass/packages/liquid-glass/src/scene/styles.ts
var b = "lg-rate", x = "lg-rate-mark", S = "lg-pad", C = "lg-pad-scroller";
function ee(e) {
	let t = e.target;
	return t instanceof Element && t.classList.contains("lg-pad-scroller");
}
var w = "lg-tripwire", T = "lg-fresh", E = `
[data-lg-canvas]{position:absolute;display:block;z-index:-1;pointer-events:none;margin:0;padding:0;border:0;max-width:none;max-height:none;background:none}
@supports (-webkit-touch-callout:none){[data-lg-canvas]{will-change:transform}}
[data-lg-surface]{isolation:isolate}
.${b}{position:fixed;top:0;left:0;width:1px;height:1px;pointer-events:none}
.${x}{position:absolute;top:0;left:0;width:1px;height:1px;pointer-events:none;background:color-mix(in srgb,currentColor 1%,transparent);animation:lg-rate 1s linear infinite}
@keyframes lg-rate{to{transform:translateX(1px)}}
.${T}{position:fixed;top:0;left:0;width:1px;height:1px;pointer-events:none;animation:lg-scroll-fresh linear both;animation-timeline:scroll(root)}
@keyframes lg-scroll-fresh{from,to{outline-color:transparent}}
.${w}{position:absolute;left:0;width:1px;pointer-events:none;opacity:0;contain:strict}
.${S}{position:absolute;inset:0;z-index:1;overflow:hidden;-webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
.${C}{position:absolute;top:0;left:0;transform-origin:0 0;overflow:scroll;overscroll-behavior:contain;touch-action:pan-x pan-y;-webkit-overflow-scrolling:touch;scrollbar-width:none}
.${C}::-webkit-scrollbar{display:none}
.${C}>*{visibility:hidden}
@layer liquid-glass{
[data-lg-labels],[data-lg-labels] *{color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important;text-decoration-color:transparent!important}
[data-lg-labels] svg,[data-lg-labels] svg *{fill:transparent!important;stroke:transparent!important}
[data-lg-labels] :is(img,picture,video){opacity:0!important}
:where([data-lg-button]){position:relative;-webkit-appearance:none;appearance:none;display:inline-flex;align-items:center;justify-content:center;gap:var(--lg-button-gap,4px);box-sizing:border-box;min-height:var(--lg-button-height,28px);padding:0 var(--lg-button-padding,10px);margin:0;border:0;border-radius:var(--lg-button-radius,999px);background:none;color:inherit;font:inherit;line-height:1.2;white-space:nowrap;cursor:pointer;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
:where([data-lg-button-face]){display:inline-flex;align-items:inherit;justify-content:inherit;gap:inherit;min-width:0}
/* Keep the DOM thumb visible while there is no lens to replace it. */
:where(:not([data-lg-entered],[data-lg-thumb-stage][data-lg-entered]+*)>[data-lg-thumb-face]){opacity:1!important}
:where([data-lg-button]):disabled{cursor:default;opacity:var(--lg-disabled-opacity,.45)}
@keyframes lg-enter{from{opacity:0;transform:translateY(-12px) scale(.93)}}
@media (prefers-reduced-motion:no-preference){
 :where([data-lg-scene] [data-lg-enter]:not([data-lg-entered],[data-lg-fallback])){opacity:.001}
 :where([data-lg-enter]:is([data-lg-entered],[data-lg-fallback])){animation:lg-enter 360ms cubic-bezier(.2,.8,.2,1)}
}
:where([data-lg-field],[data-lg-notice]){display:flex;align-items:center;gap:8px;box-sizing:border-box;min-width:0;min-height:46px;padding:5px 6px 5px 16px;border-radius:999px}
:where([data-lg-field]>svg){opacity:.7;flex:none}
:where([data-lg-expand]){padding-left:5px}
:where([data-lg-expand=false]){pointer-events:none}
:where([data-lg-expand=false])>button{pointer-events:auto}
:where([data-lg-expand=false])>input{opacity:0}
:where([data-lg-expand=false][data-lg-fallback]){clip-path:circle(23px at 23px 50%)}
:where([data-lg-field=search]){position:relative}
:where([data-lg-search-ring]){
  position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none;
  stroke:#007aff;opacity:0
}
:where([data-lg-search-ring])>path:first-child{filter:blur(1.25px)}
:where([data-lg-search-ring])>path:nth-child(2){filter:blur(.65px)}
:where([data-lg-field]:has(>input:focus-visible))>[data-lg-search-ring]{opacity:1}
/* Without the renderer the field is a circular CSS capsule. */
:where([data-lg-fallback])>[data-lg-search-ring]{
  border-radius:inherit;outline:2px solid #007aff;box-shadow:0 0 3px 3px rgb(0 122 255 / .4)
}
:where([data-lg-fallback])>[data-lg-search-ring]>path{display:none}
/* Keep native outlines for custom focus styles and high contrast. */
:where([data-lg-field]:has(>[data-lg-search-ring]):has(>input:focus-visible)){outline:var(--lg-focus-ring,none)}
@container style(--lg-focus-ring){
  :where([data-lg-search-ring]){display:none}
}
@media (forced-colors:active){
  :where([data-lg-search-ring]){display:none}
  :where([data-lg-field=search]:has(>input:focus-visible)){outline:2px solid Highlight}
}
@media (prefers-reduced-motion:no-preference){
 :where([data-lg-expand=true])>input{transition:opacity 140ms ease-out 90ms}
 :where([data-lg-search-ring]){transition:opacity 140ms ease-out}
 :where([data-lg-search-ring])>path:first-child{opacity:0;transition:opacity 140ms ease-out}
 :where([data-lg-field]:has(>input:focus-visible))>[data-lg-search-ring]{transition:opacity 180ms ease-out}
 :where([data-lg-field]:has(>input:focus-visible))>[data-lg-search-ring]>path:first-child{opacity:.32;transition:opacity 200ms ease-out 40ms}
}
:where([data-lg-field]>input){appearance:none;min-width:0;flex:1;background:transparent;border:0;padding:0;outline:none;color:inherit;font:inherit;font-size:16px;line-height:1.4}
:where([data-lg-field]>input)::placeholder{color:currentColor;opacity:.65}
:where([data-lg-field]>input)::-webkit-search-cancel-button{appearance:none}
:where([data-lg-field=composer]:has(input:focus-visible),[data-lg-field]>button:focus-visible,[data-lg-notice]>button:focus-visible){outline:var(--lg-focus-ring,2px solid Highlight);outline-offset:2px}
:where([data-lg-field],[data-lg-notice])>button{display:inline-flex;align-items:center;justify-content:center;flex:none;min-width:36px;min-height:36px;border:none;border-radius:999px;padding:0 6px;color:inherit;font:inherit;font-weight:600;background:none;cursor:pointer;touch-action:manipulation}
:where([data-lg-field])>button[data-lg-send]{background:var(--lg-send,#007aff);color:white}
:where([data-lg-field],[data-lg-notice])>button:disabled{opacity:.45;cursor:default}
:where([data-lg-field],[data-lg-notice])>button:active:not(:disabled){opacity:.7}
:where([data-lg-notice]){border-radius:22px;font-size:14px}
:where([data-lg-notice])>output{flex:1;overflow-wrap:anywhere}
:where([data-lg-button-ring]){position:absolute;inset:0;border-radius:inherit;pointer-events:none}
:where([data-lg-button]):focus-visible{outline:none}
:where([data-lg-button]):focus-visible>[data-lg-button-ring]{outline:var(--lg-focus-ring,2px solid Highlight);outline-offset:2px}
:where([data-lg-segmented]){--_lg-selection:var(--lg-segment-selected-color,#0091ff);display:inline-flex;align-items:stretch;box-sizing:border-box;padding:var(--lg-segmented-padding,2px);border-radius:var(--lg-segmented-radius,999px);-webkit-tap-highlight-color:transparent;touch-action:pan-y}
:where([data-lg-segment]){display:inline-flex;align-items:center;justify-content:center;gap:var(--lg-segment-gap,6px);flex:1 1 0;min-width:0;min-height:var(--lg-segment-height,28px);box-sizing:border-box;padding:0 var(--lg-segment-padding,9px);margin:0;border:0;border-radius:999px;background:none;color:inherit;font:inherit;cursor:pointer;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;outline-offset:-3px}
:where([data-lg-segment]):disabled{cursor:default;opacity:var(--lg-disabled-opacity,.45)}
:where([data-lg-segmented]):active [data-lg-segment]:focus,[data-lg-segment]:focus:not(:focus-visible){outline:none}
@media(hover:hover) and (pointer:fine){
  :where([data-lg-fallback] [data-lg-segment]){transition:background-color 160ms ease-out}
  :where([data-lg-fallback] [data-lg-segment]:hover:not(:disabled,[data-selected])){background-color:rgb(0 0 0 / .05)}
  :where([data-lg-fallback][data-lg-appearance=dark] [data-lg-segment]:hover:not(:disabled,[data-selected])){background-color:rgb(255 255 255 / .08)}
}
:where([data-lg-switch]){
  appearance:none;position:relative;display:inline-block;flex:none;box-sizing:border-box;
  width:var(--lg-switch-width,63px);height:var(--lg-switch-height,28px);padding:0;margin:0;border:0;border-radius:999px;
  background:none;cursor:pointer;vertical-align:middle;
  -webkit-tap-highlight-color:transparent
}
/* Over a page's own rule for every button: without it the browser takes a sideways drag. */
[data-lg-switch]{touch-action:pan-y!important}
:where([data-lg-switch]:has(>[data-lg-appearance=dark])){color-scheme:dark}
:where([data-lg-switch]:has(>[data-lg-appearance=light])){color-scheme:light}
:where([data-lg-switch-track]){
  position:absolute;inset:0;border-radius:inherit;pointer-events:none;
  background:var(--lg-switch-off,light-dark(#e9e9ea,#59595e));
  --_lg-r:min(31.25%,calc(var(--lg-switch-height,28px) / 2))
}
:where([data-lg-switch-track=on]){background:var(--lg-switch-on,light-dark(#34c759,#30d158))}
:where([data-lg-switch]:not([data-lg-on])>[data-lg-switch-track=on]){opacity:0}
:where([data-lg-switch]):disabled{opacity:var(--lg-disabled-opacity,.5);cursor:default}
:where([data-lg-switch]):focus-visible{outline:var(--lg-focus-ring,2px solid Highlight);outline-offset:2px}
/* The iOS canvas stays put. The accessible knob moves independently above it. */
:where([data-lg-thumb-stage]){position:absolute;inset:0;pointer-events:none}
:where([data-lg-switch]>[data-lg-thumb-stage]){inset:var(--lg-switch-inset,2px)}
:where([data-lg-switch-thumb]){
  position:absolute;top:50%;transform:translateY(-50%);inset-inline-start:var(--lg-switch-inset,2px);
  width:var(--lg-switch-thumb-width,37px);height:calc(100% - 2 * var(--lg-switch-inset,2px));
  border-radius:999px;pointer-events:none
}
:where([data-lg-thumb-face]){position:absolute;inset:0;border-radius:inherit;background:#fff;box-shadow:var(--lg-thumb-shadow,0 1px 2px rgb(0 0 0 / .1),0 3px 12px rgb(0 0 0 / .1));pointer-events:none}
:where([data-lg-thumb-stage]+[data-lg-switch-thumb]){top:var(--lg-switch-inset,2px);transform:none}
:where([data-lg-switch-thumb]>[data-lg-thumb-face]){background:none;box-shadow:var(--lg-thumb-shadow,0 1px 4px rgb(0 0 0 / .1))}
:where([data-lg-switch-thumb]>[data-lg-thumb-face])::before{
  content:"";position:absolute;inset:0;border-radius:inherit;background:var(--lg-switch-thumb,#fff);
  --_lg-r:31.25%
}
@supports (clip-path:shape(from 0 0,hline to 100%,vline to 100%,close)){
  :where([data-lg-switch-thumb]>[data-lg-thumb-face])::before{border-radius:0}
}
/* A circular end eases into a longer, continuous shoulder over 1.6 radii.
   Clip the paint only, leaving the raised lens, shadow and hit area intact. */
:where([data-lg-switch-track]),:where([data-lg-switch-thumb]>[data-lg-thumb-face])::before{
  --_lg-a:calc(.105 * var(--_lg-r));--_lg-b:calc(.293 * var(--_lg-r));
  --_lg-c:calc(.544 * var(--_lg-r));--_lg-d:calc(.75 * var(--_lg-r));--_lg-e:calc(1.6 * var(--_lg-r));
  clip-path:shape(from 0 50%,
    curve to var(--_lg-b) 14.65% with 0 36.74% / var(--_lg-a) 24%,
    curve to var(--_lg-e) 0 with var(--_lg-c) 2.1% / var(--_lg-d) 0,
    hline to calc(100% - var(--_lg-e)),
    curve to calc(100% - var(--_lg-b)) 14.65% with calc(100% - var(--_lg-d)) 0 / calc(100% - var(--_lg-c)) 2.1%,
    curve to 100% 50% with calc(100% - var(--_lg-a)) 24% / 100% 36.74%,
    curve to calc(100% - var(--_lg-b)) 85.35% with 100% 63.26% / calc(100% - var(--_lg-a)) 76%,
    curve to calc(100% - var(--_lg-e)) 100% with calc(100% - var(--_lg-c)) 97.9% / calc(100% - var(--_lg-d)) 100%,
    hline to var(--_lg-e),
    curve to var(--_lg-b) 85.35% with var(--_lg-d) 100% / var(--_lg-c) 97.9%,
    curve to 0 50% with var(--_lg-a) 76% / 0 63.26%, close)
}
:where([data-lg-slider]){
  --_lg-half:calc(var(--lg-slider-thumb-width,37px) / 2);
  --_lg-progress:var(--_lg-position,var(--lg-slider-fraction));
  --_lg-pull:0px;
  position:relative;display:block;box-sizing:border-box;min-width:80px;height:var(--lg-slider-height,44px);
  -webkit-tap-highlight-color:transparent;touch-action:pan-y;-webkit-user-select:none;user-select:none
}
:where([data-lg-slider]:has([data-lg-slider-rail]>[data-lg-appearance=dark])){color-scheme:dark}
:where([data-lg-slider]:has([data-lg-slider-rail]>[data-lg-appearance=light])){color-scheme:light}
:where([data-lg-slider][data-disabled]){opacity:var(--lg-disabled-opacity,.5)}
:where([data-lg-slider-track]){
  position:absolute;inset-inline:calc(.77 * var(--_lg-pull) - .365 * max(var(--_lg-pull),-1 * var(--_lg-pull))) calc(-.77 * var(--_lg-pull) - .365 * max(var(--_lg-pull),-1 * var(--_lg-pull)));top:0;bottom:0;
  height:calc(var(--lg-slider-track-height,6px) * var(--_lg-thickness,1));margin-block:auto;border-radius:999px;
  background:var(--lg-slider-track,light-dark(#00000019,#ffffff19));overflow:hidden;pointer-events:none
}
:where([data-lg-slider-fill]){
  /* Follow the centre of the thumb, easing into a completely empty or full track at the ends. */
  --_lg-end:calc(var(--_lg-half) * min(1,var(--_lg-progress) * 50,(1 - var(--_lg-progress)) * 50));
  width:calc(var(--_lg-end) + (100% - 2 * var(--_lg-end)) * var(--_lg-progress));
  height:100%;background:var(--lg-slider-fill,light-dark(#0088ff,#0091ff));border-radius:inherit
}
:where([data-lg-slider-rail]){position:absolute;top:0;bottom:0;inset-inline:var(--_lg-half);pointer-events:none}
:where([data-lg-slider-thumb]){
  position:absolute;top:0;bottom:0;inset-inline-start:calc(100% * var(--_lg-progress) + 1.135 * var(--_lg-pull));
  width:var(--lg-slider-thumb-width,37px);height:var(--lg-slider-thumb-height,24px);margin-block:auto;
  margin-inline-start:calc(-1 * var(--_lg-half));border-radius:999px;pointer-events:auto
}
:where([data-lg-slider-rail]>[data-lg-thumb-stage]){inset-inline:calc(-1 * var(--_lg-half));height:var(--lg-slider-thumb-height,24px);margin-block:auto}
:where([data-lg-thumb-stage]+[data-lg-slider-thumb]){inset-inline-start:0}
:where([data-lg-slider]:has([data-lg-thumb-stage]) [data-lg-slider-fill]){width:100%;transform-origin:left}
:where([data-lg-slider-fill]:dir(rtl)){transform-origin:right}
:where([data-lg-slider-thumb]>[data-lg-thumb-face]){
  background:var(--lg-slider-thumb,#fff);
  box-shadow:var(--lg-thumb-shadow,0 1px 10px rgb(0 0 0 / .15))
}
:where([data-lg-slider-ticks]){position:absolute;inset-inline:calc(var(--_lg-half) - 1px);top:calc(50% + 7px);display:flex;justify-content:space-between;pointer-events:none}
:where([data-lg-slider-ticks]>span){width:2px;height:2px;border-radius:50%;background:currentColor;opacity:.5}
:where([data-lg-slider-thumb]):focus-visible{outline:var(--lg-focus-ring,2px solid Highlight);outline-offset:2px}
:where([data-lg-toolbar]){display:inline-flex;align-items:center;gap:var(--lg-toolbar-gap,4px);box-sizing:border-box;padding:var(--lg-toolbar-padding,3px);border-radius:999px;--icon-size:14px}
:where([data-lg-toolbar][data-orientation=vertical]){flex-direction:column}
:where([data-lg-toolbar-item]){-webkit-appearance:none;appearance:none;display:inline-flex;align-items:center;justify-content:center;gap:6px;box-sizing:border-box;min-width:var(--lg-toolbar-item-size,22px);height:var(--lg-toolbar-item-size,22px);padding:0 var(--lg-toolbar-item-padding,0px);margin:0;border:0;border-radius:999px;background:none;color:inherit;font:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent;outline-offset:-2px}
:where([data-lg-toolbar-item][aria-pressed=true]){background:color-mix(in srgb,currentColor 12%,transparent)}
:where([data-lg-toolbar-item]>svg){width:14px;height:14px}
[data-lg-absorbed]{opacity:0!important}
:where([data-lg-toolbar-item]):disabled{cursor:default;opacity:var(--lg-disabled-opacity,.45)}
:where([data-lg-toolbar-spacer]){flex:1 0 var(--lg-toolbar-space,8px);align-self:stretch;pointer-events:none}
:where([data-lg-toolbar-spacer][data-sizing=fixed]){flex-grow:0}
:where([data-lg-toolbar-separator]){flex:none;align-self:stretch;width:1px;margin:5px 2px;background:currentColor;opacity:.14}
:where([data-lg-morph]){position:relative;display:inline-flex;align-items:center;justify-content:center;isolation:isolate}
:where([data-lg-piece]){display:flex;flex:none;position:relative}
:where([data-lg-piece]:first-of-type){z-index:1}
:where([data-lg-button][data-lg-press],[data-lg-piece]:has([data-lg-press])){z-index:2}
:where([data-lg-button][data-lg-press=held],[data-lg-piece]:has([data-lg-press=held])){z-index:3}
:where([data-lg-pages]){display:inline-flex;align-items:center;justify-content:center;min-height:36px;padding:8px 14px;box-sizing:border-box;border-radius:999px;cursor:pointer;touch-action:pan-y;user-select:none;-webkit-tap-highlight-color:transparent}
:where([data-lg-pages][aria-disabled=true]){opacity:var(--lg-disabled-opacity,.45);cursor:default}
:where([data-lg-pages]:focus-visible){outline:var(--lg-focus-ring,2px solid Highlight);outline-offset:3px}
:where([data-lg-dots]){display:flex;align-items:center;pointer-events:none}
:where([data-lg-dot]){display:grid;place-items:center;width:var(--lg-page-pitch,15.5px);height:16px}
:where([data-lg-dot])::after{content:"";width:7.5px;height:7.5px;background:currentColor;border-radius:50%;opacity:.32}
:where([data-lg-dot][data-edge])::after{transform:scale(.62)}
:where([data-lg-dot][data-selected])::after{opacity:1;transform:scale(1.12);background:var(--lg-page-active,currentColor)}
@media(prefers-reduced-motion:no-preference){
 :where([data-lg-dot])::after{transition:transform 180ms ease-out,opacity 150ms ease-out}
 :where([data-lg-dot][data-selected])::after{transition-duration:150ms,15.625ms}
 :where([data-lg-pages][data-lg-scrubbing] [data-lg-dots]){transform:scale(1.05)}
 :where([data-lg-dots]){transition:transform 250ms linear(0,0.0401,0.1313,0.2431,0.3577,0.4656,0.562,0.6452,0.7154,0.7736,0.821,0.8594,0.89,0.9144,0.9336,0.9487,0.9605,0.9696,0.9767,0.9822,1)}
 /* Only the CSS fallback resizes during motion. The renderer folds the glass and icons together. */
 :where([data-lg-tabbar][data-lg-fallback][data-minimizable]){transition:width 320ms cubic-bezier(.2,.82,.22,1)}
 @keyframes lg-tab-reveal{0%,10%{opacity:0;transform:scale(.55)}to{opacity:1;transform:scale(1)}}
 :where([data-lg-tabbar][data-expanding] :is([data-lg-tab-label],[data-lg-tab]:not([data-selected])>[data-lg-tab-icon])){animation:lg-tab-reveal 160ms ease-out}
 :where([data-lg-tabbar][data-lg-fallback][data-minimizable] [data-selected]>[data-lg-tab-icon]){transition:transform 180ms cubic-bezier(.2,.82,.22,1)}
 :where([data-lg-tabbar][data-lg-fallback][data-minimized] [data-lg-tab-label]){transition:opacity 90ms ease-out}
}
:where([data-lg-tabbar][data-minimized] [data-lg-tab-label]){opacity:0}
:where([data-lg-tabbar][data-minimized] [data-lg-tab-icon]){transform:translateY(calc((12px + var(--lg-tab-gap,1px))/2))}
:where([data-lg-tabbar][data-lg-ink] [data-lg-tab-icon]){transform:translateX(var(--_lg-tab-start,0px));will-change:transform}
:where([data-lg-tabbar]){--_lg-selection:var(--lg-tab-selected-color,#0091ff);--lg-segmented-padding:4px;padding-inline:8px;--lg-segment-height:54px;--lg-segment-padding:2px;--lg-segment-gap:0px;width:calc(var(--lg-tab-count,5) * var(--lg-tab-width,86px) + 16px);max-width:100%;font-size:10px;font-weight:600;letter-spacing:.01em}
:where([data-lg-tab]){flex:1 1 0;min-width:0;flex-direction:column;gap:var(--lg-tab-gap,1px);padding-top:1px}
[data-lg-segmented]:is([data-lg-native-labels],[data-lg-fallback],[data-lg-ink]) [data-lg-segment][data-selected]{color:var(--_lg-selection)!important}
:where([data-lg-segmented][data-lg-fallback] [data-lg-segment][data-selected]){background:rgb(0 0 0 / .075)}
:where([data-lg-segmented][data-lg-fallback][data-lg-appearance=dark] [data-lg-segment][data-selected]){background:rgb(0 0 0 / .34)}
:where([data-lg-tab-icon]){display:inline-flex;align-items:center;justify-content:center;flex:none;width:var(--lg-tab-icon-size,28px);height:var(--lg-tab-icon-size,28px);--icon-size:var(--lg-tab-icon-size,28px)}
[data-lg-tab-icon]>:is(svg,img){width:100%!important;height:100%!important;max-width:none!important}
:where([data-lg-tab-icon]>img){border-radius:50%;object-fit:cover}
:where([data-lg-tab-label]){max-width:100%;overflow:hidden;text-overflow:ellipsis;line-height:12px;white-space:nowrap}
/* Reserve the compact icon's column as the other tabs grow out beside it. */
:where([data-lg-tabbar][data-expanding] [data-lg-tab]){padding-inline:0}
:where([data-lg-tabbar][data-expanding] [data-lg-tab][data-selected]){min-width:min(40px,100%)}
:where([data-lg-tabbar][data-expanding] [data-lg-tab-label]){transform-origin:center top;max-width:max(100%,40px);text-overflow:clip}
:where([data-lg-tabbar][data-expanding] [data-lg-tab-icon]){transform-origin:center bottom}
:where([data-lg-menu-popup]){
  display:flex;flex-direction:column;box-sizing:border-box;width:var(--lg-menu-width,256px);max-width:calc(100vw - 16px);
  outline:none;font:var(--lg-menu-font,400 17px/22px -apple-system,BlinkMacSystemFont,"Inter Variable",system-ui,sans-serif);
  letter-spacing:-.025em;-webkit-font-smoothing:antialiased;transform-origin:top center;
  -webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none
}
:where([data-lg-menu-clip]){position:relative;z-index:1;display:flex;flex-direction:column;min-height:0;border-radius:inherit;opacity:var(--lg-menu-content,1)}
/* Keep the drop visible even if the worker is still producing its first frame. */
:where([data-lg-menu-popup]:not([data-lg-entered],[data-lg-fallback])>[data-lg-menu-clip]){
  background:light-dark(rgb(250 250 252 / .9),rgb(43 43 45 / .9))
}
:where([data-lg-menu-content]){
  position:relative;box-sizing:border-box;min-height:0;overflow:auto;overscroll-behavior:contain;scrollbar-width:none;
  padding:var(--lg-menu-padding,6px);border-radius:inherit;
  /* Rows at the panel's top and bottom edge round concentric with it: its radius less its inset. */
  --_lg-edge:max(var(--lg-menu-row-radius,13px),calc(var(--lg-menu-radius,32px) - var(--lg-menu-padding,6px)))
}
:where([data-lg-menu-content])::-webkit-scrollbar{display:none}
:where([data-lg-menu-content]:has(>[data-lg-menu-heading]:first-child)){padding-block-start:14px}
:where([data-lg-menu-active]){background:var(--lg-row-tint,color-mix(in srgb,currentColor 8%,transparent))}
:where([data-lg-menu-item][data-lg-menu-current]){background:color-mix(in srgb,currentColor 8%,transparent)}
:where([data-lg-menu-popup][data-lg-menu-covered]){scale:.96875}
:where([data-lg-menu-covered]>[data-lg-menu-clip]){opacity:.5}
:where([data-lg-stack-source]){opacity:0}
:where([data-lg-menu-face]){display:inline-flex;align-items:center;justify-content:center;gap:inherit;opacity:var(--lg-menu-icon,1);transform:var(--lg-menu-icon-transform,none)}
:where([data-lg-button][data-lg-hidden][data-lg-face-proxied]){opacity:0}
:where([data-lg-face-proxied]>[data-lg-button-face]){visibility:hidden}
:where([data-lg-menu-face-proxy]){position:absolute;z-index:0;box-sizing:border-box;display:inline-flex;align-items:center;white-space:nowrap;pointer-events:none;transform-origin:center}
:where([data-lg-menu-face-proxy]>[data-lg-menu-face]){opacity:1;transform:none}
:where([data-lg-menu-item]){
  display:flex;position:relative;align-items:center;gap:14px;min-height:var(--lg-menu-row,44px);
  box-sizing:border-box;padding:5px 16px;padding-inline-start:38px;border-radius:var(--lg-menu-row-radius,13px);
  color:inherit;text-decoration:none;cursor:default;outline:none;touch-action:manipulation
}
:where([data-lg-menu-content]>[data-lg-menu-item]:first-child,[data-lg-menu-content]>[data-lg-menu-submenu]:first-child>[data-lg-menu-item]){border-start-start-radius:var(--_lg-edge);border-start-end-radius:var(--_lg-edge)}
:where([data-lg-menu-content]>[data-lg-menu-item]:last-child,[data-lg-menu-content]>[data-lg-menu-submenu]:last-child>[data-lg-menu-item]){border-end-start-radius:var(--_lg-edge);border-end-end-radius:var(--_lg-edge)}
:where([data-lg-menu-content]>[data-lg-menu-actions]:first-child>[data-lg-menu-item]:first-child){border-start-start-radius:var(--_lg-edge)}
:where([data-lg-menu-content]>[data-lg-menu-actions]:first-child>[data-lg-menu-item]:last-child){border-start-end-radius:var(--_lg-edge)}
:where([data-lg-menu-content]>[data-lg-menu-actions]:last-child>[data-lg-menu-item]:first-child){border-end-start-radius:var(--_lg-edge)}
:where([data-lg-menu-content]>[data-lg-menu-actions]:last-child>[data-lg-menu-item]:last-child){border-end-end-radius:var(--_lg-edge)}
:where([data-lg-menu-content]>[data-lg-select-group]:first-child>[data-lg-menu-item]:first-child){border-start-start-radius:var(--_lg-edge);border-start-end-radius:var(--_lg-edge)}
:where([data-lg-menu-content]>[data-lg-select-group]:last-child>[data-lg-menu-item]:last-child){border-end-start-radius:var(--_lg-edge);border-end-end-radius:var(--_lg-edge)}
:where([data-lg-menu-item][aria-disabled=true]){opacity:var(--lg-disabled-opacity,.32)}
:where([data-lg-menu-popup]:not([data-lg-pointer])>[data-lg-menu-clip]>[data-lg-menu-content] [data-lg-menu-item]:focus-visible){outline:var(--lg-focus-ring,2px solid Highlight);outline-offset:-3px}
:where([data-lg-menu-popup][data-lg-pointer] [data-lg-menu-item]:focus){outline:none}
:where([data-lg-menu-item]:active:not([aria-disabled=true])){background:color-mix(in srgb,currentColor 10%,transparent)}
:where([data-lg-menu-destructive]){color:var(--lg-menu-destructive,light-dark(#bd1525,#ff9098))}
:where([data-lg-menu-icon]){display:inline-flex;width:22px;height:22px;align-items:center;justify-content:center;flex:none}
:where([data-lg-menu-icon]>svg){width:100%;height:100%}
:where([data-lg-menu-label]){flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
:where([data-lg-menu-subtitle]){display:block;overflow:hidden;text-overflow:ellipsis;font-size:13px;line-height:18px;opacity:.76}
:where([data-lg-menu-item]:has([data-lg-menu-subtitle])){min-height:61px}
:where([data-lg-menu-detail]){flex:none;text-align:end;font-size:14px;opacity:.72}
:where([data-lg-menu-check],[data-lg-menu-chevron]){flex:none;width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}
:where([data-lg-menu-check]){position:absolute;inset-inline-start:12px}
:where([data-lg-menu-chevron]){width:16px;height:16px}
:where([data-lg-menu-subtrigger]:dir(rtl) [data-lg-menu-chevron]){transform:scaleX(-1)}
:where([data-lg-menu-heading]){padding:9px 38px 11px;font-size:13px;line-height:18px;font-weight:500;opacity:.73}
:where([data-lg-menu-separator]){height:1px;margin:10px 18px;background:currentColor;opacity:.12;transform:scaleY(.75)}
:where([data-lg-menu-actions]){display:flex;align-items:stretch}
:where([data-lg-menu-actions]>[data-lg-menu-item]){flex:1;min-width:0;flex-direction:column;justify-content:center;gap:5px;min-height:58px;padding:4px 1px;font-size:12px;font-weight:550;line-height:16px}
/* A choice in the strip is marked by the tile it sits on: there is no room beside it for a check. */
:where([data-lg-menu-actions]>[data-lg-menu-item][aria-checked=true]){background:color-mix(in srgb,currentColor 7%,transparent)}
:where([data-lg-menu-actions] [data-lg-menu-check]){display:none}
:where([data-lg-menu-actions] [data-lg-menu-label]){flex:none;max-width:100%}
:where([data-lg-menu-actions] [data-lg-menu-icon]){width:24px;height:24px}
:where([data-lg-menu-back]){padding-inline-start:24px;font-weight:550;min-height:50px}
:where([data-lg-menu-stacked] [data-lg-menu-chevron]){animation:lg-turn .28s cubic-bezier(.2,.8,.2,1)}
@keyframes lg-turn{from{transform:rotate(-90deg)}}
@media (prefers-reduced-motion:no-preference){
  :where([data-lg-menu-item]){transition:background-color .1s ease-out}
  :where([data-lg-menu-active]){transition-duration:45ms}
}
@media (prefers-reduced-motion:reduce){:where([data-lg-menu-stacked] [data-lg-menu-chevron]){animation:none}}
:where([data-lg-select-trigger]){justify-content:flex-start;min-width:var(--lg-select-width,180px);min-height:var(--lg-select-height,36px);padding-inline:14px 10px;text-align:start}
:where([data-lg-select-trigger]:not([data-lg-menu-face-proxy])){position:relative}
:where([data-lg-select-ring]){transition:box-shadow 140ms ease}
:where([data-lg-select-trigger][data-size=sm]){min-height:var(--lg-select-height-sm,30px);padding-inline:11px 8px;font-size:13px}
:where([data-lg-select-trigger][data-invalid]>[data-lg-select-ring],[data-lg-menu-face-proxy][data-lg-select-trigger][data-invalid]){box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--lg-invalid,light-dark(#ff3b30,#ff453a)) calc(var(--_lg-ring,1)*100%),transparent),0 0 0 3px color-mix(in srgb,var(--lg-invalid,light-dark(#ff3b30,#ff453a)) calc(var(--_lg-ring,1)*18%),transparent)}
:where([data-lg-select-trigger][data-invalid]):focus-visible>[data-lg-button-ring]{outline-color:var(--lg-invalid,light-dark(#ff3b30,#ff453a))}
:where([data-lg-select-trigger][data-invalid] [data-lg-select-chevron]){color:var(--lg-invalid,light-dark(#ff3b30,#ff453a));opacity:.92}
:where([data-lg-select-trigger]>[data-lg-button-face]){flex:1}
:where([data-lg-select-trigger] [data-lg-menu-face]){flex:1;min-width:0;justify-content:space-between;gap:10px}
:where([data-lg-select-value]){display:inline-flex;align-items:center;gap:8px;min-width:0;flex:1}
:where([data-lg-select-text]){min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
:where([data-lg-select-icon]){display:inline-flex;align-items:center;justify-content:center;flex:none;width:16px;height:16px;opacity:.88}
:where([data-lg-select-trigger][data-size=sm] [data-lg-select-icon]){width:14px;height:14px}
:where([data-lg-select-icon]>svg,[data-lg-select-value]>svg){width:100%;height:100%;flex:none}
:where([data-lg-select-value]>svg){width:16px;height:16px}
:where([data-lg-select-trigger][data-placeholder] [data-lg-select-value]){opacity:var(--lg-select-placeholder-opacity,.62)}
:where([data-lg-select-chevron],[data-lg-select-check]){flex:none;fill:none;stroke:currentColor;stroke-linecap:round;stroke-linejoin:round}
:where([data-lg-select-chevron]){width:14px;height:14px;stroke-width:2.4;opacity:.72}
:where([data-lg-select-trigger][data-size=sm] [data-lg-select-chevron]){width:13px;height:13px}
:where([data-lg-select-popup]){width:max-content;min-width:var(--lg-anchor-width,0px);font-size:15px;line-height:20px}
:where([data-lg-select-popup] [data-lg-menu-content]:has(>[data-lg-select-group]:first-child>[data-lg-select-label]:first-child)){padding-block-start:8px}
:where([data-lg-select-label]){padding:6px 14px 4px;font-size:12px;line-height:16px}
:where([data-lg-select-option]){gap:10px;min-height:var(--lg-select-row,36px);padding-block:4px;padding-inline:14px 12px}
:where([data-lg-select-option]>[data-lg-menu-icon]){width:16px;height:16px;opacity:.88}
:where([data-lg-select-option]>[data-lg-menu-label]){display:flex;flex-direction:column;gap:1px}
:where([data-lg-select-option-title]){display:inline-flex;align-items:center;gap:8px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
:where([data-lg-select-option-title]>svg){width:16px;height:16px;flex:none}
:where([data-lg-select-option]:has([data-lg-menu-subtitle])){min-height:54px;padding-block:7px}
:where([data-lg-select-check]){width:16px;height:16px;stroke-width:2.4}
:where([data-lg-select-popup] [data-lg-menu-separator]){margin:6px 14px}
:where([data-lg-menu-content][data-scroll-top]:not([data-scroll-bottom])){mask-image:linear-gradient(to bottom,transparent,black 24px);-webkit-mask-image:linear-gradient(to bottom,transparent,black 24px)}
:where([data-lg-menu-content][data-scroll-bottom]:not([data-scroll-top])){mask-image:linear-gradient(to top,transparent,black 24px);-webkit-mask-image:linear-gradient(to top,transparent,black 24px)}
:where([data-lg-menu-content][data-scroll-top][data-scroll-bottom]){mask-image:linear-gradient(to bottom,transparent,black 24px,black calc(100% - 24px),transparent);-webkit-mask-image:linear-gradient(to bottom,transparent,black 24px,black calc(100% - 24px),transparent)}
:where([data-lg-scroll-cue]){position:absolute;inset-inline:0;z-index:2;height:20px;display:flex;align-items:center;justify-content:center;cursor:pointer;opacity:.62;transition:opacity 120ms ease}
:where([data-lg-scroll-cue=up]){top:2px}
:where([data-lg-scroll-cue=down]){bottom:2px}
:where([data-lg-scroll-cue]:hover){opacity:1}
:where([data-lg-scroll-cue]>svg){width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
:where([data-lg-dialog-overlay]){position:fixed;inset:0;z-index:45;display:grid;place-items:center;padding:16px;box-sizing:border-box}
:where([data-lg-popover]){max-width:calc(100vw - 16px);outline:none;box-sizing:border-box;font:var(--lg-popover-font,400 16px/1.35 -apple-system,BlinkMacSystemFont,"Inter Variable",system-ui,sans-serif)}
:where([data-lg-popover-clip]){border-radius:inherit}
:where([data-lg-popover-scroll]){overflow:auto;overscroll-behavior:contain;border-radius:inherit}
:where([data-lg-popover-content]){overflow:clip;padding:var(--lg-popover-padding,18px);display:flex;flex-direction:column;gap:12px}
:where([data-lg-popover]:not([data-lg-entered],[data-lg-fallback])>[data-lg-popover-clip]){background:light-dark(rgb(250 250 252 / .9),rgb(36 36 40 / .9))}
:where([data-lg-popover-source]){pointer-events:none;opacity:var(--_lg-source-opacity,0)}
:where([data-lg-popover]){--_lg-dialog-sec:rgb(128 128 128 / .18);--_lg-dialog-sec-hover:rgb(128 128 128 / .25);--_lg-dialog-sec-active:rgb(128 128 128 / .32)}
:where([data-lg-dialog-overlay][data-placement=bottom]){align-items:end;grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr);padding-bottom:max(16px,env(safe-area-inset-bottom));overflow:hidden}
:where([data-lg-dialog-overlay][data-contained]){position:absolute}
:where([data-lg-dialog-backdrop]){position:absolute;inset:0;z-index:0}
:where([data-lg-dialog-backdrop][data-dim]){background:var(--lg-dialog-backdrop,light-dark(rgb(0 0 0 / .2),rgb(0 0 0 / .48)))}
:where([data-lg-dialog-popup]){
  position:relative;z-index:1;box-sizing:border-box;
  width:min(var(--lg-dialog-width,300px),calc(100% - 8px));max-width:100%;
  outline:none;text-align:start;
  font:var(--lg-dialog-font,400 14.5px/20px -apple-system,BlinkMacSystemFont,"SF Pro Text","Inter Variable",system-ui,sans-serif);
  letter-spacing:-.014em;-webkit-font-smoothing:antialiased;
  --_lg-dialog-sec:rgb(0 0 0 / .09);--_lg-dialog-sec-hover:rgb(0 0 0 / .135);--_lg-dialog-sec-active:rgb(0 0 0 / .17)
}
:where([data-lg-dialog-popup]:is([data-lg-tone=dark],[data-lg-appearance=dark]:not([data-lg-tone]))){
  --_lg-dialog-sec:rgb(255 255 255 / .14);--_lg-dialog-sec-hover:rgb(255 255 255 / .2);--_lg-dialog-sec-active:rgb(255 255 255 / .24)
}
:where([data-lg-dialog-content]){
  position:relative;z-index:1;box-sizing:border-box;display:flex;flex-direction:column;
  padding:var(--lg-dialog-padding,20px 14px 14px);border-radius:inherit
}
:where([data-lg-dialog-popup]:not([data-lg-entered],[data-lg-fallback])>[data-lg-dialog-content]){
  background:light-dark(rgb(250 250 252 / .9),rgb(36 36 40 / .9))
}
:where([data-lg-dialog-title]){
  margin:0;padding-inline:8px;font-size:17px;line-height:22px;font-weight:680;letter-spacing:-.022em;text-wrap:balance
}
:where([data-lg-dialog-description]){
  margin:8px 0 0;padding-inline:8px;font-size:14.5px;line-height:20px;font-weight:400;opacity:.84;text-wrap:pretty
}
:where([data-lg-dialog-actions]){
  display:flex;align-items:stretch;gap:10px;margin-top:20px
}
:where([data-lg-dialog-actions][data-direction=vertical]){flex-direction:column;gap:8px}
:where([data-lg-dialog-action]){
  -webkit-appearance:none;appearance:none;flex:1 1 0;min-width:0;min-height:var(--lg-dialog-action-height,42px);
  padding:0 16px;margin:0;border:0;border-radius:999px;
  display:inline-flex;align-items:center;justify-content:center;gap:6px;
  font-family:inherit;font-size:16px;line-height:20px;font-weight:550;letter-spacing:-.018em;white-space:nowrap;cursor:pointer;
  -webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;touch-action:manipulation;
  background:var(--lg-dialog-action-bg,var(--_lg-dialog-sec));color:inherit;
  transition:background-color 140ms ease,filter 140ms ease
}
:where([data-lg-dialog-action=primary]){
  background:var(--lg-dialog-action-bg,var(--lg-dialog-primary,#0088ff));color:#fff;font-weight:580
}
:where([data-lg-dialog-action=destructive]){
  background:var(--lg-dialog-action-bg,var(--lg-dialog-destructive,light-dark(#ff3b30,#ff453a)));color:#fff;font-weight:580
}
:where([data-lg-action-sheet]){max-height:100%;display:flex;flex-direction:column;--lg-dialog-padding:10px;--lg-dialog-action-height:48px}
:where([data-lg-action-sheet]>[data-lg-dialog-content]){overflow:auto;overscroll-behavior:contain;gap:7px;text-align:center}
:where([data-lg-action-sheet] [data-lg-dialog-title]){margin:8px 0 4px;font-size:15px}
:where([data-lg-action-sheet] [data-lg-dialog-description]){margin:0 0 8px}
:where([data-lg-sheet-action]){flex:none;white-space:normal;padding-block:10px}
:where([data-lg-sheet-action=destructive]){color:var(--lg-dialog-destructive,light-dark(#d82321,#ff6961));background:var(--lg-dialog-action-bg,var(--_lg-dialog-sec))}
:where([data-lg-sheet-action=cancel]){margin-top:7px;font-weight:680}
@media (hover:hover) and (pointer:fine){
  :where([data-lg-dialog-action=secondary]:hover:not(:disabled)){background:var(--_lg-dialog-sec-hover)}
  :where([data-lg-dialog-action=primary]:hover:not(:disabled),[data-lg-dialog-action=destructive]:hover:not(:disabled)){filter:brightness(1.06)}
}
:where([data-lg-flex],[data-lg-menu-item],[data-lg-dialog-action],[data-lg-toolbar-item],[data-lg-field]>button,[data-lg-notice]>button){--_lg-action-transform:none;transform:var(--_lg-action-transform,none)}
:where([data-lg-dialog-action]:active:not(:disabled)){transition-duration:80ms}
:where([data-lg-dialog-action=secondary]:active:not(:disabled)){background:var(--_lg-dialog-sec-active)}
:where([data-lg-dialog-action]:disabled){cursor:default;opacity:var(--lg-disabled-opacity,.45)}
:where([data-lg-dialog-action]:focus-visible){outline:var(--lg-focus-ring,2px solid Highlight);outline-offset:2px}
@media (prefers-reduced-motion:reduce){:where([data-lg-dialog-action]){transition:none}}
@media (prefers-contrast:more),(prefers-reduced-transparency:reduce){
  [data-lg-menu-clip],[data-lg-dialog-content]{background:light-dark(white,#171719);color:light-dark(black,white)}
  [data-lg-menu-heading],[data-lg-menu-subtitle],[data-lg-menu-detail],[data-lg-select-value],[data-lg-select-chevron],[data-lg-dialog-description]{opacity:1}
  [data-lg-menu-active]{outline:2px solid currentColor;outline-offset:-2px}
}
@media (forced-colors:active){
  :is([data-lg-menu-popup],[data-lg-button],[data-lg-dialog-popup])>[data-lg-canvas]{visibility:hidden}
  [data-lg-menu-popup],[data-lg-button],[data-lg-dialog-popup],[data-lg-dialog-action]{background:Canvas;color:CanvasText;border:1px solid CanvasText}
  [data-lg-dialog-action=primary]{background:Highlight;color:HighlightText}
  [data-lg-button][data-lg-hidden]{opacity:0}
  [data-lg-menu-item]:focus{forced-color-adjust:none;background:Highlight;color:HighlightText;outline:none}
  [data-lg-menu-item][aria-disabled=true]{color:GrayText;opacity:1}
  [data-lg-select-value],[data-lg-select-chevron]{opacity:1}
}
:where([data-lg-color-picker]){position:relative;display:inline-block;width:var(--lg-color-wheel-size,240px);height:var(--lg-color-wheel-size,240px);-webkit-tap-highlight-color:transparent}
:where([data-lg-color-picker][data-disabled]){opacity:var(--lg-disabled-opacity,.45);pointer-events:none}
:where([data-lg-color-wheel-colors],[data-lg-color-wheel]){position:absolute;inset:0;border-radius:50%}
:where([data-lg-color-wheel-colors]){background:radial-gradient(closest-side,#fff,rgb(255 255 255 / 0)),conic-gradient(from 90deg,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00);box-shadow:0 10px 34px rgb(0 0 0 / .1)}
:where([data-lg-color-wheel]){cursor:crosshair;touch-action:none;-webkit-user-select:none;user-select:none;outline:none}
:where([data-lg-color-wheel]):focus-visible{outline:var(--lg-focus-ring,2px solid Highlight);outline-offset:4px}
:where([data-lg-color-knob],[data-lg-color-point]){position:absolute;translate:-50% -50%;border-radius:50%;pointer-events:none}
:where([data-lg-color-knob]){width:14px;height:14px;background:var(--lg-color);box-shadow:0 0 0 2px #fff,0 1px 4px rgb(0 0 0 / .3)}
:where([data-lg-color-point]){width:6px;height:6px;background:var(--lg-color);box-shadow:0 0 0 1.5px rgb(255 255 255 / .95),0 0 0 2.5px rgb(0 0 0 / .16)}
/* After control resets so background:none on buttons cannot erase the fallback. */
:where([data-lg-fallback],[data-lg-group]:not([data-lg-entered]) [data-lg-button]){
  background-color:var(--lg-fallback-light,rgb(250 250 252 / .82));
  box-shadow:inset 0 0 0 1px rgb(255 255 255 / .4),0 1px 5px rgb(0 0 0 / .14);
  -webkit-backdrop-filter:blur(8px) saturate(1.3);backdrop-filter:blur(8px) saturate(1.3)
}
:where([data-lg-fallback][inert]:is([data-lg-menu-popup],[data-lg-popover],[data-lg-dialog-popup])){
  box-shadow:inset 0 0 0 1px rgb(255 255 255 / .4)
}
:where([data-lg-fallback]:is([data-lg-tone=dark],[data-lg-appearance=dark]:not([data-lg-tone])),[data-lg-group][data-lg-appearance=dark]:not([data-lg-entered]) [data-lg-button]){
  background-color:var(--lg-fallback-dark,rgb(44 44 46 / .82))
}
[data-lg-surface][data-lg-appearance=dark][data-lg-tone=light]:not([data-lg-labels]){color:var(--lg-label-light,#000)!important}
[data-lg-surface][data-lg-appearance=light][data-lg-tone=dark]:not([data-lg-labels]){color:var(--lg-label-dark,#fff)!important}
[data-lg-surface][data-lg-fading]:not([data-lg-labels],[data-lg-lifted]){transition:color ${e}s cubic-bezier(.45,0,.55,1)!important}
}
`, D = /* @__PURE__ */ new WeakSet();
function te(e = typeof document > "u" ? void 0 : document) {
	if (!e || D.has(e)) return;
	let t = e.head ?? e.documentElement;
	if (!t) return;
	D.add(e);
	let n = e.createElement("style");
	n.setAttribute("data-lg-styles", ""), n.textContent = E, O(e, "liquid-glass") ? t.append(n) : t.prepend(n);
}
function O(e, t) {
	let n = typeof CSSLayerStatementRule < "u", r = typeof CSSLayerBlockRule < "u";
	if (!n && !r) return !1;
	let i = (e) => {
		for (let i of e) if (n && i instanceof CSSLayerStatementRule && i.nameList.includes(t) || r && i instanceof CSSLayerBlockRule && i.name === t) return !0;
		return !1;
	};
	for (let t of e.styleSheets) try {
		if (i(t.cssRules)) return !0;
	} catch {}
	return !1;
}
// ../../../userdata/providers/antigravity/7be9b928ae8cba283f02640839db79b9ad29c4740201527659e873129d9e1991/antigravity-acp/brain/d689f2c5-3795-4f00-992a-fa85a9936196/scratch/unzoid-liquid-glass/packages/liquid-glass/src/scene/tripwire.ts
var ne = 4, k = [.05, .95];
function re(e) {
	if (typeof IntersectionObserver > "u" || document.scrollingElement !== document.documentElement) return null;
	let t = document.createElement("div");
	t.className = w, t.setAttribute("aria-hidden", "true"), t.setAttribute("data-lg-ignore", ""), document.body.append(t);
	let n = !1, r = 0, i = -1, a = new IntersectionObserver((t) => {
		if (n) for (let r = 0; r < t.length; r += 1) {
			let i = t[r].intersectionRatio;
			if (i <= (k[0] ?? 0) || i >= (k[1] ?? 1)) {
				n = !1, e();
				return;
			}
		}
	}, { threshold: k });
	return a.observe(t), {
		arm() {
			let e = ne / (window.devicePixelRatio || 1), a = t.getBoundingClientRect().top, o = r - a - e, s = e * 2;
			o !== r && (r = o, t.style.top = `${o}px`), s !== i && (i = s, t.style.height = `${s}px`), n = !0;
		},
		destroy() {
			a.disconnect(), t.remove();
		}
	};
}
// ../../../userdata/providers/antigravity/7be9b928ae8cba283f02640839db79b9ad29c4740201527659e873129d9e1991/antigravity-acp/brain/d689f2c5-3795-4f00-992a-fa85a9936196/scratch/unzoid-liquid-glass/packages/liquid-glass/src/scene/pacer.ts
var A = {
	maxHz: 120,
	iosHz: 60,
	parkAfterMs: 400,
	framesInFlight: 2,
	stepCapMs: 100
}, ie = 1e3 / A.maxHz * .75, j = 1e3 / A.iosHz;
function ae(e) {
	let { gesture: t, telemetry: n } = e, r = 0, i = () => t ? j * .75 - r : ie, a = !1, o = !1, s = 0, c = 0, l = -Infinity, u = performance.now(), d = -Infinity, f = !1, p = !1, m = () => {
		s && cancelAnimationFrame(s), s = 0, o = !1, e.park(), v?.arm();
	}, g = (t, g = !1) => {
		if (s = 0, a || !o) return;
		let v = t ?? performance.now();
		if (e.sample(v), !g) {
			let e = i();
			if (f && v - l < e && v - u < e) {
				_();
				return;
			}
			if (!f && !p && v - d < e && v - c <= A.parkAfterMs) {
				u = Math.max(u, v), _();
				return;
			}
		}
		p = !1, d = v;
		let { draw: y, awake: b } = e.wants(v), x = Math.min(Math.max(0, v - u), A.stepCapMs) / 1e3;
		if (y && (g || v - l >= i()) && e.inFlight() < A.framesInFlight) {
			u = Math.max(u, v);
			let t = l;
			l = v;
			let i = v - t - j + r;
			r = i > j ? 0 : Math.min(Math.max(i, 0), j / 2), e.draw(v, x) && (n.tick(h.frame), f && v - t >= 20 && Number.isFinite(t) && n.tick(h.gap, v - t)), c = v;
		} else y && v - u >= i() ? (u = v, e.step(v, x), c = v) : !y && !b && (u = Math.max(u, v));
		f = y, !y && !b && v - c > A.parkAfterMs ? m() : _();
	}, _ = () => {
		a || (s = requestAnimationFrame(g));
	}, v = re(() => b.wake()), y = () => {
		document.visibilityState === "visible" ? b.wake() : o && (s && cancelAnimationFrame(s), s = 0, o = !1, e.park());
	};
	document.addEventListener("visibilitychange", y);
	let b = {
		get running() {
			return o;
		},
		drawNow() {
			a || document.visibilityState === "hidden" || (s && cancelAnimationFrame(s), s = 0, c = performance.now(), p = !0, o = !0, g(void 0, !0));
		},
		wake() {
			a || document.visibilityState === "hidden" || (c = performance.now(), p = !0, o || (u = performance.now(), f = !1, o = !0, _()));
		},
		destroy() {
			a = !0, o = !1, s && cancelAnimationFrame(s), s = 0, v?.destroy(), document.removeEventListener("visibilitychange", y);
		}
	};
	return b;
}
// ../../../userdata/providers/antigravity/7be9b928ae8cba283f02640839db79b9ad29c4740201527659e873129d9e1991/antigravity-acp/brain/d689f2c5-3795-4f00-992a-fa85a9936196/scratch/unzoid-liquid-glass/packages/liquid-glass/src/scene/ios/glide.ts
var M = {
	latencyMs: 32 + 1e3 / A.iosHz,
	restMs: 1500 / A.iosHz,
	tickMs: 1e3 / 120,
	fastFrameMs: 11
}, N = "lg-glide", P = [
	"transform",
	"opacity",
	"translate",
	"scale"
], F = (e, t) => {
	let n = e.style;
	t.transform !== void 0 && n.transform !== t.transform && (n.transform = t.transform), t.opacity !== void 0 && n.opacity !== t.opacity && (n.opacity = t.opacity), t.translate !== void 0 && n.translate !== t.translate && (n.translate = t.translate), t.scale !== void 0 && n.scale !== t.scale && (n.scale = t.scale);
}, I = {
	set(e, t) {
		t && F(e, t);
	},
	destroy() {}
}, oe = 5, se = (e) => [...e].sort((e, t) => e - t)[e.length >> 1] ?? Infinity, L = {
	px: .04,
	number: 3e-4
}, R = /(-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?)([a-z%]*)/gi;
function z(e, t) {
	let n = [], r = [], i = "";
	for (let a = 0; a < t.length; a += 1) {
		let o = V(e, t[a]);
		R.lastIndex = 0;
		let s = 0, c = R.exec(o);
		for (; c !== null;) i += `${o.slice(s, c.index)}#`, n.push(Number(c[1])), r.push(c[2] === "px" ? L.px : L.number), s = R.lastIndex, c = R.exec(o);
		i += `${o.slice(s)};`;
	}
	return {
		values: n,
		slacks: r,
		shape: i
	};
}
function B(e, t) {
	let n = e.length, r = [];
	for (let i = 0; i < n; i += 1) r.push(z(e[i].style, t));
	let i = [e[0]];
	for (let t = 0; t < n - 1;) {
		let a = r[t], o = e[t].at, s = a.values, c = a.slacks, l = s.length, u = t + 1;
		for (; u + 1 < n;) {
			let n = u + 1, i = r[n];
			if (i.shape !== a.shape || r[u].shape !== a.shape) break;
			let d = e[n].at - o, f = i.values, p = !0;
			for (let i = t + 1; i < n; i += 1) {
				let t = r[i].values, n = (e[i].at - o) / d;
				for (let e = 0; e < l; e += 1) {
					let r = s[e] + (f[e] - s[e]) * n;
					if (Math.abs(t[e] - r) > c[e]) {
						p = !1;
						break;
					}
				}
				if (!p) break;
			}
			if (!p) break;
			u = n;
		}
		i.push(e[u]), t = u;
	}
	return i;
}
var V = (e, t) => e[t] || (t === "opacity" ? "1" : "none");
function H(e) {
	let t = e.length;
	if (t < 2) return null;
	let n = e[0], r = e[t - 1];
	if (!(r.at > n.at)) return null;
	let i = [];
	for (let r = 0; r < P.length; r += 1) {
		let a = P[r];
		if (n.style[a] === void 0) continue;
		let o = V(n.style, a);
		for (let n = 1; n < t; n += 1) if (V(e[n].style, a) !== o) {
			i.push(a);
			break;
		}
	}
	if (!i.length) return null;
	let a = r.at - n.at, o = B(e, i), s = [];
	for (let e = 0; e < o.length; e += 1) {
		let t = o[e], r = { offset: (t.at - n.at) / a };
		for (let e = 0; e < i.length; e += 1) {
			let n = i[e];
			r[n] = V(t.style, n);
		}
		s.push(r);
	}
	return s;
}
function U(e, t) {
	let n = e.document;
	if (typeof e.requestAnimationFrame != "function" || !n.timeline) return I;
	let r = /* @__PURE__ */ new Map(), i = 0, a = !1, o = !1, s = -Infinity, c = [], l = 0, u = (e, t) => {
		t.animation?.cancel(), r.delete(e);
	}, d = (e, t) => {
		t.stale = !1;
		let n = [...t.past], { at: r, style: i } = n.at(-1);
		for (let e of t.plan.frames()) r += M.tickMs, i = {
			...i,
			...e
		}, n.push({
			at: r,
			style: i
		});
		t.until = r, t.course = n;
		let a = H(n);
		if (!a || typeof e.animate != "function") {
			u(e, t);
			return;
		}
		let o = n[0], s = r - o.at;
		try {
			let { animation: n } = t, r = n?.effect;
			n && r ? (r.setKeyframes(a), r.updateTiming({ duration: s })) : t.animation = e.animate(a, {
				duration: s,
				fill: "backwards",
				id: N
			}), t.animation.startTime = o.at + M.latencyMs;
		} catch {
			u(e, t);
		}
	}, f = () => {
		!i && !a && (i = e.requestAnimationFrame(p));
	}, p = (e) => {
		i = 0;
		let a = e - s;
		if (s = e, a > 0 && a < 50 && (c.push(a), c.length > oe && c.shift(), c.length >= 3 && (o = se(c) < M.fastFrameMs)), ++l < 4 && f(), o) {
			for (let [e, t] of r) u(e, t);
			return;
		}
		let p = n.timeline.currentTime, m = (typeof p == "number" ? p : e) - M.latencyMs;
		for (let [e, n] of r) if (!e.isConnected) u(e, n);
		else if (n.stale) d(e, n);
		else if (m >= n.until) {
			let r = n.animation !== null;
			u(e, n), r && t?.(e);
		}
		r.size > 0 && f();
	};
	return f(), {
		set(e, t, n, i) {
			let s = r.get(e);
			if (t === null) {
				s && u(e, s);
				return;
			}
			let c = null;
			if (!s && !a && !o && i) {
				c = { ...t };
				let n = e.style;
				c.transform !== void 0 && (c.transform = n.transform), c.opacity !== void 0 && (c.opacity = n.opacity), c.translate !== void 0 && (c.translate = n.translate), c.scale !== void 0 && (c.scale = n.scale);
			}
			if (F(e, t), a || (f(), o)) return;
			if (!i) {
				s && n < s.until - M.latencyMs && u(e, s);
				return;
			}
			if (!s) {
				let a = c ? [{
					at: n - 1e3 / A.iosHz,
					style: c
				}] : [];
				s = {
					past: a,
					plan: i,
					animation: null,
					course: [],
					until: -Infinity,
					stale: !0
				}, r.set(e, s), a.push({
					at: n,
					style: {
						...c,
						...t
					}
				}), d(e, s);
				return;
			}
			let { past: l } = s, p = l.at(-1), m = p ? {
				...p.style,
				...t
			} : { ...t };
			if (p && n <= p.at) p.style = m, s.stale = !0;
			else {
				if (p && n - p.at > M.restMs) {
					let e = l.length;
					for (let e of s.course) e.at > p.at && e.at < n && l.push(e);
					l.length === e && l.push({
						...p,
						at: n - M.tickMs
					});
				}
				l.push({
					at: n,
					style: m
				});
			}
			for (; l.length > 2 && l[1].at < n - M.latencyMs - M.tickMs;) l.shift();
			(s.plan.key !== i.key || n > s.until) && (s.stale = !0), s.plan = i;
		},
		destroy() {
			a = !0, i && e.cancelAnimationFrame(i), i = 0;
			for (let [e, t] of r) u(e, t);
		}
	};
}
// ../../../userdata/providers/antigravity/7be9b928ae8cba283f02640839db79b9ad29c4740201527659e873129d9e1991/antigravity-acp/brain/d689f2c5-3795-4f00-992a-fa85a9936196/scratch/unzoid-liquid-glass/packages/liquid-glass/src/core/spring.ts
var W = {
	displacement: 1e-4,
	speed: .001
}, G = (e = 0) => ({
	value: e,
	velocity: 0,
	target: e,
	params: null,
	active: !1
}), ce = (e) => ({
	...e,
	clamp: !0
});
function K(e, t, n, r) {
	e.target = t, e.params = n, e.active = !0, r !== void 0 && (e.velocity = r);
}
function le(e, t) {
	e.value = t, e.target = t, e.velocity = 0, e.active = !1;
}
function ue(e) {
	let t = e.length, n = [], r = [], i = [], a = [], o = [];
	for (let s = 0; s < t; s += 1) {
		let t = e[s];
		n.push(t.value), r.push(t.velocity), i.push(t.target), a.push(t.params), o.push(t.active);
	}
	return () => {
		for (let s = 0; s < t; s += 1) {
			let t = e[s];
			t.value = n[s], t.velocity = r[s], t.target = i[s], t.params = a[s], t.active = o[s];
		}
	};
}
function de(e, t, n, r) {
	let i = 2 * Math.PI / e.response, a = e.dampingRatio;
	if (a < 1) {
		let e = a * i, o = i * Math.sqrt(1 - a * a), s = Math.exp(-e * r), c = (n + e * t) / o, l = Math.cos(o * r), u = Math.sin(o * r);
		return {
			offset: s * (t * l + c * u),
			velocity: s * ((c * o - e * t) * l - (t * o + e * c) * u)
		};
	}
	if (a === 1) {
		let e = n + i * t, a = Math.exp(-i * r), o = t + e * r;
		return {
			offset: o * a,
			velocity: (e - i * o) * a
		};
	}
	let o = a * i, s = i * Math.sqrt(a * a - 1), c = -o + s, l = -o - s, u = (n - c * t) / (l - c), d = t - u, f = Math.exp(c * r), p = Math.exp(l * r);
	return {
		offset: d * f + u * p,
		velocity: d * c * f + u * l * p
	};
}
function q(e, t) {
	let n = e.params;
	if (!e.active || !n || !(t > 0)) return e.active;
	let r = e.value - e.target, i = e.velocity, a = 2 * Math.PI / n.response, o = n.dampingRatio, s, c;
	if (o < 1) {
		let e = o * a, n = a * Math.sqrt(1 - o * o), l = Math.exp(-e * t), u = (i + e * r) / n, d = Math.cos(n * t), f = Math.sin(n * t);
		s = l * (r * d + u * f), c = l * ((u * n - e * r) * d - (r * n + e * u) * f);
	} else if (o === 1) {
		let e = i + a * r, n = Math.exp(-a * t), o = r + e * t;
		s = o * n, c = (e - a * o) * n;
	} else {
		let e = o * a, n = a * Math.sqrt(o * o - 1), l = -e + n, u = -e - n, d = (i - l * r) / (u - l), f = r - d, p = Math.exp(l * t), m = Math.exp(u * t);
		s = f * p + d * m, c = f * l * p + d * u * m;
	}
	let l = n.clamp === !0 && (s === 0 || r !== 0 && Math.sign(s) !== Math.sign(r)), u = Math.abs(s) < W.displacement && Math.abs(c) < W.speed;
	return l || u ? (e.value = e.target, e.velocity = 0, e.active = !1) : (e.value = e.target + s, e.velocity = c), e.active;
}
function fe([e, t, n, r], i, a = 24) {
	if (i <= 0) return 0;
	if (i >= 1) return 1;
	let o = 0, s = 1, c = i;
	for (let t = 0; t < a; t += 1) {
		c = (o + s) / 2;
		let t = 1 - c;
		3 * t * t * c * e + 3 * t * c * c * n + c * c * c < i ? o = c : s = c;
	}
	let l = 1 - c;
	return 3 * l * l * c * t + 3 * l * c * c * r + c * c * c;
}
// ../../../userdata/providers/antigravity/7be9b928ae8cba283f02640839db79b9ad29c4740201527659e873129d9e1991/antigravity-acp/brain/d689f2c5-3795-4f00-992a-fa85a9936196/scratch/unzoid-liquid-glass/packages/liquid-glass/src/scene/ios/panel.ts
var J = "lg-panel", Y = /* @__PURE__ */ new WeakMap();
function pe({ attributeName: e, target: t }) {
	return e === "style" && t instanceof HTMLElement && (t.hasAttribute("data-lg-receding") || (t.hasAttribute("data-lg-popover-clip") || t.hasAttribute("data-lg-dialog-content")) && t.parentElement?.hasAttribute("data-lg-revealing") === !0);
}
var X = (e) => Math.round(e * 64) / 64;
function me(e, t, n) {
	if (!t.width || !t.height) return c(e);
	let r = n.width / t.width, i = n.height / t.height;
	return {
		x: X(n.x + (e.left - t.left) * r),
		y: X(n.y + (e.top - t.top) * i),
		width: X(e.width * r),
		height: X(e.height * i)
	};
}
function he(e) {
	let t = { ...e }, n = [t.value];
	for (let e = 0; e < 60 && (q(t, 1 / 60), n.push(t.value), !(Math.abs(t.target - t.value) < .001 && Math.abs(t.velocity) < .04)); e++);
	return n[n.length - 1] = e.target, n;
}
function ge(e, t, n, { releaseOnFinish: r, interrupt: i, done: a } = {}) {
	if (!t.length || t.some(({ element: e }) => typeof e.animate != "function")) return null;
	let o = [], s = t.filter(({ element: e }) => e.hasAttribute("data-lg-dialog-popup")).map(({ element: e }) => ({
		element: e,
		box: { ...Y.get(e) ?? c(e.getBoundingClientRect()) }
	})), l = () => {
		for (let e of o) e.onfinish = null, e.cancel();
		for (let { element: t, box: n } of s) Y.get(t) === n && (Y.delete(t), e.invalidate(t));
	};
	for (let { element: e, box: t } of s) Y.set(e, t);
	try {
		for (let { element: e, frame: r } of t) o.push(e.animate(n.map(r), {
			id: J,
			duration: (n.length - 1) * 1e3 / 60,
			fill: "both"
		}));
	} catch {
		return l(), null;
	}
	let u = o[0], d = !1;
	return u.onfinish = () => {
		d = !0, r && l(), a?.();
	}, e.requestFrame(), {
		stop() {
			d && r || (d || i?.(Number(u.currentTime) / 1e3), l());
		},
		startAt(e) {
			for (let t of o) t.startTime = e;
		}
	};
}
// ../../../userdata/providers/antigravity/7be9b928ae8cba283f02640839db79b9ad29c4740201527659e873129d9e1991/antigravity-acp/brain/d689f2c5-3795-4f00-992a-fa85a9936196/scratch/unzoid-liquid-glass/packages/liquid-glass/src/core/rubber-band.ts
function Z(e, t, n = .55) {
	return !(t > 0) || e === 0 ? 0 : Math.sign(e) * (1 - 1 / (Math.abs(e) * n / t + 1)) * t;
}
function _e(e, t, n = .55) {
	if (!(t > 0) || e === 0) return 0;
	let r = Math.abs(e);
	return r >= t ? Math.sign(e) * Infinity : Math.sign(e) * r / (n * (1 - r / t));
}
function ve(e, t, n, r, i = n) {
	let a = e.x < t.x ? e.x - t.x : e.x > t.x + t.width ? e.x - t.x - t.width : 0, o = e.y < t.y ? e.y - t.y : e.y > t.y + t.height ? e.y - t.y - t.height : 0;
	return {
		x: Z(a, n, r),
		y: Z(o, i, r)
	};
}
// ../../../userdata/providers/antigravity/7be9b928ae8cba283f02640839db79b9ad29c4740201527659e873129d9e1991/antigravity-acp/brain/d689f2c5-3795-4f00-992a-fa85a9936196/scratch/unzoid-liquid-glass/packages/liquid-glass/src/motion/selection.ts
function ye(e, t, n) {
	let r = e[t];
	if (r && n >= r.x && n < r.x + r.width) return t;
	for (let t = 0; t < e.length; t += 1) {
		let r = e[t];
		if (n >= r.x && n < r.x + r.width) return t;
	}
	return -1;
}
// ../../../userdata/providers/antigravity/7be9b928ae8cba283f02640839db79b9ad29c4740201527659e873129d9e1991/antigravity-acp/brain/d689f2c5-3795-4f00-992a-fa85a9936196/scratch/unzoid-liquid-glass/packages/liquid-glass/src/motion/range.ts
var Q = (e, t, n) => Math.min(Math.max(e, t), n);
function $(e, { min: t, max: n, step: r }) {
	if (!(n > t)) return t;
	let i = Q(e, t, n);
	if (r > 0) {
		if (i = t + Math.round((i - t) / r) * r, Number.isInteger(r) && Number.isInteger(t)) return Q(i, t, n);
		let e = String(r), a = e.indexOf("."), o = a < 0 ? 0 : e.length - a - 1;
		i = Q(Number(i.toFixed(o)), t, n);
	}
	return i;
}
var be = (e, { min: t, max: n }) => n > t ? Q((e - t) / (n - t), 0, 1) : 0, xe = (e, t, n) => $(n.min + (t > 0 ? Q(e / t, 0, 1) : 0) * (n.max - n.min), n);
export { ee as A, d as B, M as C, ae as D, F as E, h as F, p as G, c as H, y as I, r as J, f as K, u as L, C as M, b as N, T as O, x as P, t as R, U as S, I as T, s as U, i as V, a as W, e as X, l as Y, ue as _, Z as a, K as b, pe as c, me as d, ge as f, fe as g, G as h, ye as i, S as j, te as k, J as l, ce as m, xe as n, _e as o, he as p, o as q, be as r, ve as s, $ as t, Y as u, de as v, N as w, q as x, le as y, m as z };
