import "./range-LRjxe_Xw.js";
// ../../../userdata/providers/antigravity/7be9b928ae8cba283f02640839db79b9ad29c4740201527659e873129d9e1991/antigravity-acp/brain/d689f2c5-3795-4f00-992a-fa85a9936196/scratch/unzoid-liquid-glass/packages/liquid-glass/src/core/color.ts
var e = [
	0,
	0,
	0,
	0
], t = /* @__PURE__ */ new Map(), n = 4096, r = /^rgba?\(\s*([-+\d.e]+%?)[\s,]+([-+\d.e]+%?)[\s,]+([-+\d.e]+%?)(?:\s*[,/]\s*([-+\d.e]+%?))?\s*\)$/i, i = /^#([\da-f]{3,8})$/i, a = /^color\(srgb\s+([-+\d.e]+%?)\s+([-+\d.e]+%?)\s+([-+\d.e]+%?)(?:\s*\/\s*([-+\d.e]+%?))?\s*\)$/i, o = /^hsla?\(\s*([-+\d.e]+(?:deg|rad|grad|turn)?)[\s,]+([-+\d.e]+%?)[\s,]+([-+\d.e]+%?)(?:\s*[,/]\s*([-+\d.e]+%?))?\s*\)$/i, s = /^oklab\(\s*([-+\d.e]+%?)\s+([-+\d.e]+%?)\s+([-+\d.e]+%?)(?:\s*\/\s*([-+\d.e]+%?))?\s*\)$/i, c = /^oklch\(\s*([-+\d.e]+%?)\s+([-+\d.e]+%?)\s+([-+\d.e]+(?:deg|rad|grad|turn)?)(?:\s*\/\s*([-+\d.e]+%?))?\s*\)$/i, l = /^(.*\S)\s+([-+\d.e]+)%$/, u = /^([-+\d.e]+)%\s+(\S.*)$/, d = /* @__PURE__ */ new Map([
	["transparent", e],
	["black", [
		0,
		0,
		0,
		1
	]],
	["white", [
		1,
		1,
		1,
		1
	]],
	["red", [
		1,
		0,
		0,
		1
	]],
	["green", [
		0,
		128 / 255,
		0,
		1
	]],
	["blue", [
		0,
		0,
		1,
		1
	]],
	["gray", [
		128 / 255,
		128 / 255,
		128 / 255,
		1
	]],
	["grey", [
		128 / 255,
		128 / 255,
		128 / 255,
		1
	]],
	["silver", [
		192 / 255,
		192 / 255,
		192 / 255,
		1
	]],
	["navy", [
		0,
		0,
		128 / 255,
		1
	]],
	["maroon", [
		128 / 255,
		0,
		0,
		1
	]],
	["purple", [
		128 / 255,
		0,
		128 / 255,
		1
	]],
	["fuchsia", [
		1,
		0,
		1,
		1
	]],
	["magenta", [
		1,
		0,
		1,
		1
	]],
	["lime", [
		0,
		1,
		0,
		1
	]],
	["olive", [
		128 / 255,
		128 / 255,
		0,
		1
	]],
	["yellow", [
		1,
		1,
		0,
		1
	]],
	["teal", [
		0,
		128 / 255,
		128 / 255,
		1
	]],
	["aqua", [
		0,
		1,
		1,
		1
	]],
	["cyan", [
		0,
		1,
		1,
		1
	]],
	["orange", [
		1,
		165 / 255,
		0,
		1
	]],
	["rebeccapurple", [
		102 / 255,
		51 / 255,
		153 / 255,
		1
	]]
]), f = (e) => e <= 0 ? 0 : e >= 1 ? 1 : e, p = (e) => e <= .04045 ? e / 12.92 : ((e + .055) / 1.055) ** 2.4, m = (e) => e <= .0031308 ? e * 12.92 : 1.055 * Math.max(0, e) ** (1 / 2.4) - .055;
function h(e) {
	let t = e.toLowerCase(), n = Number.parseFloat(t);
	return t.endsWith("turn") ? n * 360 : t.endsWith("grad") ? n * .9 : t.endsWith("rad") ? n * 180 / Math.PI : n;
}
function g(e, t, n, r) {
	if (!Number.isFinite(e) || !Number.isFinite(t) || !Number.isFinite(n) || !Number.isFinite(r)) return;
	let i = f(e), a = i + .3963377774 * t + .2158037573 * n, o = i - .1055613458 * t - .0638541728 * n, s = i - .0894841775 * t - 1.291485548 * n, c = a * a * a, l = o * o * o, u = s * s * s, d = 4.0767416621 * c - 3.3077115913 * l + .2309699292 * u, p = -1.2684380046 * c + 2.6097574011 * l - .3413193965 * u, h = -.0041960863 * c - .7034186147 * l + 1.707614701 * u;
	if (!(d < -1e-5 || d > 1 + 1e-5 || p < -1e-5 || p > 1 + 1e-5 || h < -1e-5 || h > 1 + 1e-5)) return [
		f(m(d)),
		f(m(p)),
		f(m(h)),
		f(r)
	];
}
function _(e) {
	let t = p(e[0]), n = p(e[1]), r = p(e[2]), i = Math.cbrt(.4122214708 * t + .5363325363 * n + .0514459929 * r), a = Math.cbrt(.2119034982 * t + .6806995451 * n + .1073969566 * r), o = Math.cbrt(.0883024619 * t + .2817188376 * n + .6299787005 * r);
	return [
		.2104542553 * i + .793617785 * a - .0040720468 * o,
		1.9779984951 * i - 2.428592205 * a + .4505937099 * o,
		.0259040371 * i + .7827717662 * a - .808675766 * o
	];
}
function v(t) {
	if (!t.endsWith(")")) return;
	let n = t.indexOf("(");
	if (n < 0) return;
	let r = t.slice(n + 1, -1), i = 0, a = -1, o = -1;
	for (let e = 0; e < r.length; e += 1) {
		let t = r.charCodeAt(e);
		if (t === 40) i += 1;
		else if (t === 41) --i;
		else if (t === 44 && i === 0) {
			if (a < 0) a = e;
			else if (o < 0) o = e;
			else return;
		}
	}
	if (a < 0 || o < 0) return;
	let s = r.slice(0, a).trim().toLowerCase().replace(/\s+/g, " ");
	if (s !== "in srgb" && s !== "in oklab") return;
	let c = (e) => {
		let t = e.trim(), n = l.exec(t);
		if (n) {
			let e = w(n[1].trim()), t = Number.parseFloat(n[2]) / 100;
			return !e || !Number.isFinite(t) || t < 0 || t > 1 ? void 0 : {
				color: e,
				pct: t
			};
		}
		let r = u.exec(t);
		if (r) {
			let e = Number.parseFloat(r[1]) / 100, t = w(r[2].trim());
			return !t || !Number.isFinite(e) || e < 0 || e > 1 ? void 0 : {
				color: t,
				pct: e
			};
		}
		let i = w(t);
		return i ? {
			color: i,
			pct: null
		} : void 0;
	}, d = c(r.slice(a + 1, o)), p = c(r.slice(o + 1));
	if (!d || !p) return;
	let m = d.pct, h = p.pct;
	m === null && h === null ? (m = .5, h = .5) : m === null ? m = 1 - h : h === null && (h = 1 - m);
	let v = m + h;
	if (v <= 0) return;
	let y = v < 1 ? v : 1, b = m / v, x = h / v, S = d.color, C = p.color, T = S[3], E = C[3], D = T * b + E * x;
	if (D <= 0) return e;
	let O = f(D * y);
	if (s === "in srgb") return [
		f((S[0] * T * b + C[0] * E * x) / D),
		f((S[1] * T * b + C[1] * E * x) / D),
		f((S[2] * T * b + C[2] * E * x) / D),
		O
	];
	let k = _(S), A = _(C);
	return g((k[0] * T * b + A[0] * E * x) / D, (k[1] * T * b + A[1] * E * x) / D, (k[2] * T * b + A[2] * E * x) / D, O);
}
var y = (e) => e.endsWith("%") ? Number.parseFloat(e) / 100 : Number.parseFloat(e) / 255, b = (e) => e === void 0 ? 1 : e.endsWith("%") ? Number.parseFloat(e) / 100 : Number.parseFloat(e);
function x(e) {
	return e >= 48 && e <= 57 ? e - 48 : e >= 65 && e <= 70 ? e - 55 : e - 87;
}
function S(e) {
	let t = e.length;
	if (t === 3 || t === 4) {
		let n = x(e.charCodeAt(0)), r = x(e.charCodeAt(1)), i = x(e.charCodeAt(2)), a = t === 4 ? x(e.charCodeAt(3)) * 17 / 255 : 1;
		return [
			n * 17 / 255,
			r * 17 / 255,
			i * 17 / 255,
			a
		];
	}
	if (t === 6 || t === 8) {
		let n = x(e.charCodeAt(0)) << 4 | x(e.charCodeAt(1)), r = x(e.charCodeAt(2)) << 4 | x(e.charCodeAt(3)), i = x(e.charCodeAt(4)) << 4 | x(e.charCodeAt(5)), a = t === 8 ? (x(e.charCodeAt(6)) << 4 | x(e.charCodeAt(7))) / 255 : 1;
		return [
			n / 255,
			r / 255,
			i / 255,
			a
		];
	}
	return null;
}
function C(e, t, n, r) {
	return Number.isFinite(e) && Number.isFinite(t) && Number.isFinite(n) && Number.isFinite(r) ? [
		f(e),
		f(t),
		f(n),
		f(r)
	] : null;
}
function w(t) {
	if (t === "transparent" || t === "rgba(0, 0, 0, 0)") return e;
	let n = t.charCodeAt(0);
	if (n === 35) {
		let e = i.exec(t);
		return e ? S(e[1] ?? "") : void 0;
	}
	let l = t.indexOf("(");
	if (l < 0) return d.get(t.toLowerCase());
	let u = r.exec(t);
	if (u) return C(y(u[1] ?? ""), y(u[2] ?? ""), y(u[3] ?? ""), b(u[4]));
	let p = a.exec(t);
	if (p) return C(b(p[1]), b(p[2]), b(p[3]), b(p[4]));
	if (n === 104 || n === 72) {
		let e = o.exec(t);
		if (e) {
			let t = h(e[1] ?? ""), n = Number.parseFloat(e[2] ?? "") / 100, r = Number.parseFloat(e[3] ?? "") / 100, i = b(e[4]);
			if (!Number.isFinite(t) || !Number.isFinite(n) || !Number.isFinite(r) || !Number.isFinite(i)) return null;
			let a = f(n), o = f(r), s = (t % 360 + 360) % 360, c = (1 - Math.abs(2 * o - 1)) * a, l = s / 60, u = c * (1 - Math.abs(l % 2 - 1)), d = o - c / 2, p = 0, m = 0, g = 0;
			return l < 1 ? (p = c, m = u) : l < 2 ? (p = u, m = c) : l < 3 ? (m = c, g = u) : l < 4 ? (m = u, g = c) : l < 5 ? (p = u, g = c) : (p = c, g = u), [
				f(p + d),
				f(m + d),
				f(g + d),
				f(i)
			];
		}
	} else if (n === 111 || n === 79) {
		let e = s.exec(t);
		if (e) {
			let t = b(e[1]), n = e[2] ?? "", r = e[3] ?? "";
			return g(t, n.endsWith("%") ? Number.parseFloat(n) / 100 * .4 : Number.parseFloat(n), r.endsWith("%") ? Number.parseFloat(r) / 100 * .4 : Number.parseFloat(r), b(e[4]));
		}
		let n = c.exec(t);
		if (n) {
			let e = b(n[1]), t = n[2] ?? "", r = Math.max(0, t.endsWith("%") ? Number.parseFloat(t) / 100 * .4 : Number.parseFloat(t)), i = h(n[3] ?? "") * Math.PI / 180;
			return g(e, r * Math.cos(i), r * Math.sin(i), b(n[4]));
		}
	} else if ((n === 99 || n === 67) && t.slice(0, l).toLowerCase() === "color-mix") return v(t);
}
var T;
function E() {
	if (T !== void 0) return T;
	if (typeof OffscreenCanvas < "u") T = new OffscreenCanvas(1, 1).getContext("2d", { willReadFrequently: !0 });
	else if (typeof document < "u") {
		let e = document.createElement("canvas");
		e.width = 1, e.height = 1, T = e.getContext("2d", { willReadFrequently: !0 });
	} else T = null;
	return T;
}
function D(t) {
	let n = E();
	if (!n) return null;
	n.fillStyle = "#000", n.fillStyle = t;
	let r = n.fillStyle;
	if (n.fillStyle = "#fff", n.fillStyle = t, n.fillStyle !== r) return null;
	let i = typeof r == "string" ? w(r) : void 0;
	if (i !== void 0) return i;
	n.clearRect(0, 0, 1, 1), n.fillRect(0, 0, 1, 1);
	let [a = 0, o = 0, s = 0, c = 0] = n.getImageData(0, 0, 1, 1).data;
	return c === 0 ? e : [
		a / 255,
		o / 255,
		s / 255,
		c / 255
	];
}
function O(e) {
	let r = e.trim(), i = t.get(r);
	if (i !== void 0) return i;
	let a = w(r), o = a === void 0 ? D(r) : a;
	return t.size >= n && t.clear(), t.set(r, o), o;
}
function k(e) {
	let t = (e) => Math.round(f(e) * 255);
	return `rgba(${t(e[0])}, ${t(e[1])}, ${t(e[2])}, ${f(e[3])})`;
}
function A(e, t, n) {
	if (!e.includes("var(")) return e;
	let r = n ?? getComputedStyle(t), i = "", a = 0;
	for (; a < e.length;) {
		let n = e.indexOf("var(", a);
		if (n < 0) {
			i += e.slice(a);
			break;
		}
		i += e.slice(a, n);
		let o = 0, s = n + 3;
		for (; s < e.length; s += 1) if (e[s] === "(") o += 1;
		else if (e[s] === ")" && --o === 0) break;
		let c = e.slice(n + 4, s), l = c.indexOf(","), u = (l < 0 ? c : c.slice(0, l)).trim(), d = r.getPropertyValue(u).trim();
		i += d || (l < 0 ? "" : A(c.slice(l + 1).trim(), t, r)), a = s + 1;
	}
	return i;
}
function j(e, t, n) {
	return O(A(e, t, n));
}
var M = (e) => !("animationName" in e || "transitionProperty" in e) && e.id !== "lg-glide" && e.id !== "lg-panel";
function N(e, t) {
	let n = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Map(), i = [], a = /* @__PURE__ */ new WeakMap(), o = new AbortController(), s = {
		capture: !0,
		passive: !0,
		signal: o.signal
	}, c = -Infinity, l = -Infinity, u = !1, d = 0, f = (e) => !e.closest("[data-lg-ignore]") && (e.hasAttribute("data-lg-surface") || e.childElementCount !== 0 && e.querySelector("[data-lg-surface]") !== null), p = (e, r, i) => {
		if (!(e instanceof Element) || !f(e)) return;
		let a = n.get(e);
		a || (a = /* @__PURE__ */ new Set(), n.set(e, a)), a.add(r + i), t();
	}, m = (e, r, i) => {
		if (n.size === 0 || !(e instanceof Element)) return;
		let a = n.get(e);
		a && (a.delete(r + i), a.size === 0 && n.delete(e), t());
	}, h = (e) => {
		r.delete(e) && t();
	}, g = () => {
		if (n.size > 0) for (let e of n.keys()) e.isConnected || n.delete(e);
		if (r.size > 0) for (let [e, t] of r) t.isConnected && e.playState === "running" || r.delete(e);
		return n.size > 0 || r.size > 0;
	}, _ = (t = !0) => {
		if (c = performance.now(), u = !1, i = [], typeof e.getAnimations != "function") return r.clear(), !1;
		let n = !1;
		for (let t of e.getAnimations()) {
			if (t.playState !== "running" || t.id === "lg-panel" || (M(t) && i.push(t), r.has(t))) continue;
			let e = typeof KeyframeEffect < "u" && t.effect instanceof KeyframeEffect ? t.effect.target : null, s = a.get(t);
			if (s === void 0 && (s = e !== null && f(e), a.set(t, s), s)) {
				let e = () => h(t);
				t.addEventListener("finish", e, { signal: o.signal }), t.addEventListener("cancel", e, { signal: o.signal }), t.addEventListener("remove", e, { signal: o.signal });
			}
			s && e && (r.set(t, e), n = !0);
		}
		if (t && r.size > 0) for (let [e, t] of r) t.isConnected && e.playState === "running" || r.delete(e);
		return n;
	}, v = (e) => {
		let t = e && !u ? 250 : 16;
		return (u || performance.now() - c >= t) && _(!1), g();
	};
	e.addEventListener("transitionrun", (e) => p(e.target, "t:", e.propertyName), s), e.addEventListener("transitionend", (e) => m(e.target, "t:", e.propertyName), s), e.addEventListener("transitioncancel", (e) => m(e.target, "t:", e.propertyName), s), e.addEventListener("animationstart", (e) => p(e.target, "a:", e.animationName), s), e.addEventListener("animationend", (e) => m(e.target, "a:", e.animationName), s), e.addEventListener("animationcancel", (e) => m(e.target, "a:", e.animationName), s);
	let y = () => {
		u = !0, l = performance.now(), d ||= requestAnimationFrame(() => {
			d = 0, (u || c <= l) && _() && t();
		});
	};
	for (let t of [
		"pointerdown",
		"pointerup",
		"click",
		"keydown"
	]) e.addEventListener(t, y, s);
	return {
		get active() {
			return v(!1);
		},
		peek() {
			return g();
		},
		check: v,
		hint() {
			u = !0;
		},
		scriptedAnimations() {
			if (u || performance.now() - c >= 16) _();
			else if (i.length > 0) {
				let e = 0;
				for (let t = 0; t < i.length; t += 1) {
					let n = i[t];
					n.playState === "running" && (e !== t && (i[e] = n), e += 1);
				}
				i.length = e;
			}
			return i;
		},
		destroy() {
			o.abort(), cancelAnimationFrame(d), d = 0, n.clear(), r.clear(), i = [];
		}
	};
}
function P(e) {
	let t = e.rect, n = Math.max(e.magnify, .05), r = n < 1 ? (1 / n - 1) * Math.max(t.width, t.height) * .5 : 0, i = e.role, a = 0;
	if (i === "body") {
		let e = Math.min(t.width, t.height);
		a = Math.max(60, .25 * e);
	} else if (i === "thumb") {
		let t = e.expansion ?? e.lift;
		a = Math.abs(50 - 41 * t) * e.lift;
	} else if (i === "lens") {
		let n = Math.min(t.width, t.height), r = e.expansion ?? e.lift;
		a = e.selectionLens ? (9 * Math.abs(r) + n / 19) * e.lift : .101 * n * e.lift;
	}
	return 4 + r + a;
}
function F(e) {
	let t = Math.min(1.5, Math.max(.25, Math.min(e.rect.width, e.rect.height) / 84));
	return (e.role === "slider" || e.role === "thumb" ? 46 : 33) * t;
}
function I(e, t) {
	let n = 0, r = 0, i = t.width, a = t.height;
	for (let t = 0; t < e.length; t += 1) {
		let o = e[t], s = o.role;
		if (s === "pill") continue;
		let c = o.rect, l = 3 + (s !== "body" && o.lift > 0 ? F(o) : 0);
		n = Math.max(n, l - c.x, c.x + c.width + l - i), r = Math.max(r, l - c.y, c.y + c.height + l - a);
	}
	return {
		x: n,
		y: r
	};
}
// ../../../userdata/providers/antigravity/7be9b928ae8cba283f02640839db79b9ad29c4740201527659e873129d9e1991/antigravity-acp/brain/d689f2c5-3795-4f00-992a-fa85a9936196/scratch/unzoid-liquid-glass/packages/liquid-glass/src/scene/stacking.ts
var L = (e, t) => {
	if (e.position !== "static") return !0;
	if (t === null) return !1;
	let n = t.display;
	return n === "flex" || n === "inline-flex" || n === "grid" || n === "inline-grid";
};
function R(e, t, n) {
	return !!(e === e.ownerDocument.documentElement || t.position === "fixed" || t.position === "sticky" || t.zIndex !== "auto" && L(t, n) || t.opacity !== "1" && parseFloat(t.opacity) < 1 || t.transform !== "none" || t.translate !== "none" || t.rotate !== "none" || t.scale !== "none" || t.filter !== "none" || (t.backdropFilter ?? "none") !== "none" || t.clipPath !== "none" || (t.maskImage ?? "none") !== "none" || t.mixBlendMode !== "normal" || t.isolation === "isolate" || t.willChange !== "auto" && /\b(transform|opacity|filter|translate|rotate|scale)\b/.test(t.willChange) || t.contain !== "none" && /\b(layout|paint|strict|content)\b/.test(t.contain) || t.containerType === "size" || t.containerType === "inline-size");
}
function z(e) {
	if (e.length === 0) return /* @__PURE__ */ new Map();
	if (e.length === 1) return /* @__PURE__ */ new Map([[e[0], 1]]);
	let t = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map(), r = (e) => {
		let t = n.get(e);
		return t || (t = getComputedStyle(e), n.set(e, t)), t;
	}, i = (e) => {
		let n = t.get(e);
		if (!n) {
			let i = r(e), a = e.parentElement ? r(e.parentElement) : null, o = i.zIndex !== "auto" && L(i, a) && parseInt(i.zIndex, 10) || 0;
			n = {
				context: R(e, i, a),
				z: o
			}, t.set(e, n);
		}
		return n;
	}, a = /* @__PURE__ */ new Map();
	for (let t of e) {
		let e = [t];
		for (let n = t.parentElement; n; n = n.parentElement) i(n).context && e.push(n);
		a.set(t, e);
	}
	let o = (e, t) => {
		if (e === t) return 0;
		if (e.contains(t)) return -1;
		if (t.contains(e)) return 1;
		let n = a.get(e) ?? [e], r = a.get(t) ?? [t], o = n.length - 1, s = r.length - 1;
		for (; o > 0 && s > 0 && n[o] === r[s];) --o, --s;
		let c = n[o] ?? e, l = r[s] ?? t, u = i(c).z, d = i(l).z;
		return u === d ? c.compareDocumentPosition(l) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1 : u - d;
	}, s = [...e].sort(o);
	return new Map(s.map((e, t) => [e, t + 1]));
}
var B = [
	"transform",
	"translate",
	"rotate",
	"scale"
], V = (e) => B.includes(e);
function H(e, t) {
	let n = 0, r = 0;
	for (let i = t; i < e.length; i += 1) {
		let t = e.charCodeAt(i);
		if (t === 92) i += 1;
		else if (r) t === r && (r = 0);
		else if (t === 34 || t === 39) r = t;
		else if (t === 40) n += 1;
		else if (t === 41) n = Math.max(0, n - 1);
		else if (t === 59 && n === 0) return i;
	}
	return e.length;
}
function U(e) {
	let t = {
		rest: [],
		transforms: {}
	};
	for (let n = 0;;) {
		let r = H(e, n), i = e.slice(n, r), a = i.indexOf(":"), o = (a < 0 ? "" : i.slice(0, a)).trim().toLowerCase();
		if (V(o) ? t.transforms[o] = i.slice(a + 1).trim() : i.trim() && t.rest.push(i.trim()), r >= e.length) return t;
		n = r + 1;
	}
}
var W = (e) => e >= 9 && e <= 13 || e === 32 || e === 160 || e === 5760 || e >= 8192 && e <= 8202 || e === 8232 || e === 8233 || e === 8239 || e === 8287 || e === 12288 || e === 65279;
function G(e, t, n, r) {
	if (n - t !== r.length) return !1;
	for (let n = 0; n < r.length; n += 1) {
		let i = e.charCodeAt(t + n);
		if ((i >= 65 && i <= 90 ? i + 32 : i) !== r.charCodeAt(n)) return !1;
	}
	return !0;
}
function K(e, t, n) {
	let r = e.indexOf("/*", t);
	if (r >= 0 && r + 2 <= n) return !0;
	for (let r = e.indexOf("(", t + 3); r >= 0 && r < n;) {
		if (G(e, r - 3, r, "var")) return !0;
		r = e.indexOf("(", r + 1);
	}
	return !1;
}
var q = [
	"none",
	"initial",
	"inherit",
	"unset",
	"revert",
	"revert-layer"
];
function J(e, t, n) {
	for (; t < n && W(e.charCodeAt(t));) t += 1;
	for (; n > t && W(e.charCodeAt(n - 1));) --n;
	if (n - t >= 9 && G(e, n - 9, n, "important")) {
		let r = n - 9;
		for (; r > t && W(e.charCodeAt(r - 1));) --r;
		if (r > t && e.charCodeAt(r - 1) === 33) for (n = r - 1; n > t && W(e.charCodeAt(n - 1));) --n;
	}
	if (t === n) return !1;
	for (let r of q) if (G(e, t, n, r)) return !1;
	return !K(e, t, n);
}
function Y(e, t, n) {
	let r = e.indexOf(":", t);
	if (r < 0 || r >= n) return -1;
	for (; t < r && W(e.charCodeAt(t));) t += 1;
	for (; r > t && W(e.charCodeAt(r - 1));) --r;
	for (let n = 0; n < B.length; n += 1) if (G(e, t, r, B[n])) return n;
	return -1;
}
function X(e, t, n, r, i, a) {
	for (; t < n && W(e.charCodeAt(t));) t += 1;
	for (; n > t && W(e.charCodeAt(n - 1));) --n;
	for (; i < a && W(r.charCodeAt(i));) i += 1;
	for (; a > i && W(r.charCodeAt(a - 1));) --a;
	if (n - t !== a - i) return !1;
	for (let a = 0; t + a < n; a += 1) if (e.charCodeAt(t + a) !== r.charCodeAt(i + a)) return !1;
	return !0;
}
function Z(e, t) {
	let n = Math.min(e.length, t.length), r = 0;
	for (; r < n && e.charCodeAt(r) === t.charCodeAt(r);) r += 1;
	let i = 0;
	for (; i < n - r && e.charCodeAt(e.length - 1 - i) === t.charCodeAt(t.length - 1 - i);) i += 1;
	let a = -1, o = -1, s = 0, c = 0, l = -1;
	for (let t = 0;;) {
		let n = H(e, t), i = Y(e, t, n);
		if (i >= 0 && (s & 1 << i && (c |= 1 << i), s |= 1 << i), a < 0 && n >= r && (a = t, o = n, l = i), n >= e.length) break;
		t = n + 1;
	}
	let u = e.length - i;
	if (o < u) return;
	let d = H(t, a);
	if (d - (t.length - i) !== o - u) return;
	let f = Y(t, a, d);
	if (l < 0 && f < 0) return X(e, a, o, t, a, d);
	if (l !== f || c & 1 << l) return;
	let p = e.indexOf(":", a) + 1, m = t.indexOf(":", a) + 1;
	return X(e, p, o, t, m, d) || J(e, p, o) && J(t, m, d);
}
function Q(e, t) {
	if (e === t) return !0;
	if (e !== null && t !== null) {
		let n = Z(e, t);
		if (n !== void 0) return n;
	}
	let n = U(e ?? ""), r = U(t ?? "");
	if (n.rest.length !== r.rest.length) return !1;
	for (let e = 0; e < n.rest.length; e += 1) if (n.rest[e] !== r.rest[e]) return !1;
	for (let e of B) {
		let t = n.transforms[e], i = r.transforms[e];
		if (t !== i && !(t !== void 0 && i !== void 0 && J(t, 0, t.length) && J(i, 0, i.length))) return !1;
	}
	return !0;
}
export { I as a, e as c, j as d, F as i, k as l, Q as n, N as o, P as r, M as s, z as t, O as u };
