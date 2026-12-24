import { a as e, d as t, i as n, n as r, o as i, r as a, t as o, u as s } from "./stacking-BZkBz8jt.js";
import { A as c, B as l, D as u, F as d, G as f, H as p, I as m, K as h, L as g, M as _, N as v, O as y, P as b, R as x, S, T as C, X as w, _ as T, a as E, b as D, c as ee, d as O, h as k, i as te, j as A, k as ne, q as j, u as re, x as M, y as N, z as P } from "./range-LRjxe_Xw.js";
import { n as ie, t as ae } from "./detect-JowzcAre.js";
function oe(e) {
	if (!e || e[3] < .45) return null;
	let t = .2126 * e[0] + .7152 * e[1] + .0722 * e[2];
	return t < .52 ? "dark" : t > .78 ? "light" : null;
}
var se = {
	light: [.34, .48],
	dark: [.46, .63]
}, ce = .35, le = .25, F = 1.5, ue = .5, de = .29, fe = .55, pe = .06, me = 1, I = 88;
function he(e) {
	return {
		target: null,
		heard: null,
		shown: null,
		tone: e,
		mix: +(e === "dark"),
		labels: +(e === "dark"),
		pending: null,
		pendingFor: 0
	};
}
function ge(e, t, n) {
	return !n && Math.min(e, t) <= I;
}
function _e(e) {
	return {
		luma: e.luma,
		contrast: e.contrast,
		bright: e.bright,
		detail: e.detail
	};
}
function ve(e, t, n) {
	if (e.tintTone) return e.tintTone;
	if (!t) return e.kind === "clear" ? ye(e.appearance, null) : e.appearance;
	if (e.kind === "clear") return ye(n, t);
	if (!e.flips) return e.appearance;
	let [r, i] = se[e.appearance];
	return t.luma > i ? "light" : t.luma < r ? "dark" : n;
}
function ye(e, t) {
	if (!t) return e;
	let n = t.luma > .7 && t.contrast < .22, r = t.luma < .6 || t.contrast > .32;
	return e === "light" ? r ? "dark" : "light" : n ? "light" : "dark";
}
function be(e, t, n, r) {
	if (!n || ve(e, r, t) !== ve(e, n, t)) return !0;
	if (e.kind === "clear") {
		let e = Ee(n), t = Ee(r);
		return Math.abs(t.dim - e.dim) >= pe || Math.abs(t.frost - e.frost) >= me;
	}
	return Math.abs(r.luma - n.luma) > xe || Math.abs(r.contrast - n.contrast) > xe || Math.abs(r.bright - n.bright) > xe || Math.abs(r.detail - n.detail) > xe;
}
var xe = .03, Se = .45;
function Ce(e, t, n) {
	let r = t.kind === "clear" ? Se : 1;
	if (!e.heard || r >= 1) return {
		...e,
		heard: n
	};
	let i = e.heard;
	return {
		...e,
		heard: {
			luma: i.luma + (n.luma - i.luma) * r,
			contrast: i.contrast + (n.contrast - i.contrast) * r,
			bright: i.bright + (n.bright - i.bright) * r,
			detail: i.detail + (n.detail - i.detail) * r
		}
	};
}
function we(e, t, n) {
	return be(t, e.tone, e.target, n) ? {
		state: {
			...e,
			target: n
		},
		changed: !0
	} : {
		state: e,
		changed: !1
	};
}
var Te = (e) => R(.1, .4, e.detail);
function Ee(e) {
	let t = Te(e);
	return {
		dim: ce * R(.3, .75, Math.max(e.luma, 2 * e.bright)) + le * t * R(.03, .2, e.bright),
		frost: 3 * t
	};
}
function De(e, t, n, r) {
	let i = Math.max(0, Math.min(n, .1)), a = e.target, o = e.shown, s = !1;
	if (a) {
		if (!o || r) o = a;
		else if (o !== a) {
			let e = 1 - Math.exp(-i / (t.kind === "clear" ? fe : de)), n = o.luma + (a.luma - o.luma) * e, r = o.contrast + (a.contrast - o.contrast) * e, c = o.bright + (a.bright - o.bright) * e, l = o.detail + (a.detail - o.detail) * e;
			Math.abs(n - a.luma) > .004 || Math.abs(r - a.contrast) > .004 || Math.abs(c - a.bright) > .004 || Math.abs(l - a.detail) > .004 ? (o = {
				luma: n,
				contrast: r,
				bright: c,
				detail: l
			}, s = !0) : o = a;
		}
	}
	let c = ve(t, a ?? o, e.tone), l = e.tone, u = null, d = 0;
	c !== e.tone && (d = (e.pending === c ? e.pendingFor : 0) + i, !e.shown || t.tintTone || d >= .35 ? (l = c, d = 0) : (u = c, s = !0));
	let f = +((t.kind === "clear" || !t.flips ? t.appearance : l) === "dark"), p = i / w, m = (e, t) => t > e ? Math.min(t, e + p) : Math.max(t, e - p), h = e.mix;
	r || !t.flips || !e.shown ? h = f : h !== f && (h = m(h, f), h !== f && (s = !0));
	let g = +(l === "dark"), _ = e.labels;
	return r || !e.shown ? _ = g : _ !== g && (_ = m(_, g), _ !== g && (s = !0)), o === e.shown && l === e.tone && h === e.mix && _ === e.labels && u === e.pending && d === e.pendingFor ? {
		state: e,
		moving: s
	} : {
		state: {
			...e,
			target: a,
			shown: o,
			tone: l,
			mix: h,
			labels: _,
			pending: u,
			pendingFor: d
		},
		moving: s
	};
}
function Oe(e, t, n) {
	if (n <= 0) return e;
	if (n >= 1) return t;
	let r = n * n * (3 - 2 * n), i = (e, t) => e + (t - e) * r, a = e.shadow && t.shadow ? {
		x: i(e.shadow.x, t.shadow.x),
		y: i(e.shadow.y, t.shadow.y),
		blur: i(e.shadow.blur, t.shadow.blur),
		spread: i(e.shadow.spread, t.shadow.spread),
		color: [
			0,
			0,
			0,
			i(e.shadow.color[3], t.shadow.color[3])
		]
	} : r < .5 ? e.shadow : t.shadow;
	return {
		...r < .5 ? e : t,
		frost: i(e.frost, t.frost),
		bezel: i(e.bezel, t.bezel),
		pull: i(e.pull, t.pull),
		falloff: i(e.falloff, t.falloff),
		sharp: i(e.sharp, t.sharp),
		rimSharp: i(e.rimSharp, t.rimSharp),
		lift: i(e.lift, t.lift),
		gain: i(e.gain, t.gain),
		curve: i(e.curve, t.curve),
		saturation: i(e.saturation, t.saturation),
		shine: i(e.shine, t.shine),
		sheen: i(e.sheen, t.sheen),
		hairline: i(e.hairline, t.hairline),
		hairlineCap: i(e.hairlineCap, t.hairlineCap),
		dim: i(e.dim, t.dim),
		shadow: a
	};
}
function ke(e, t, n, r = +(n === "dark")) {
	if (!t) return e;
	let i = Te(t), a = e.shadow;
	if (e.kind === "clear") {
		let n = Ee(t), i = Math.max(e.frost, Ae(n.frost)), o = r * r * (3 - 2 * r), s = L(n.dim * o), c = a ? {
			...a,
			color: [
				0,
				0,
				0,
				L(a.color[3])
			]
		} : null;
		return {
			...e,
			frost: i,
			dim: s,
			shadow: c
		};
	}
	let o = Math.round(i * 12) / 64, s = L(e.dim), c = null;
	if (a) {
		let e = t.luma * (1 - i) * (1 - R(.1, .4, t.contrast)), n = (1 + F * i) * (1 - ue * R(.6, .95, e));
		c = {
			...a,
			color: [
				0,
				0,
				0,
				L(Math.min(1, a.color[3] * n))
			]
		};
	}
	if (o === 0) return {
		...e,
		dim: s,
		shadow: c
	};
	let l = 1 - o;
	return {
		...e,
		lift: e.lift * l + (1 - r) * o,
		gain: e.gain * l,
		curve: e.curve * l,
		saturation: e.saturation * l,
		dim: s,
		shadow: c
	};
}
function L(e) {
	return Math.round(e * 128) / 128;
}
function Ae(e) {
	return Math.round(e / 1.5) * 1.5;
}
function R(e, t, n) {
	let r = Math.min(1, Math.max(0, (n - e) / (t - e)));
	return r * r * (3 - 2 * r);
}
// ../../../userdata/providers/antigravity/7be9b928ae8cba283f02640839db79b9ad29c4740201527659e873129d9e1991/antigravity-acp/brain/d689f2c5-3795-4f00-992a-fa85a9936196/scratch/unzoid-liquid-glass/packages/liquid-glass/src/core/material.ts
var z = (e) => Math.min(1, Math.max(0, e)), B = (e, t, n) => e + (t - e) * n;
function je(e) {
	return e === "clear" ? 0 : e === "tinted" ? 1 : e === void 0 || e === "default" || !Number.isFinite(e) ? .5 : z(e);
}
function V(e) {
	return z((e - 64) / 96);
}
var Me = {
	light: {
		sharp: 0,
		rimSharp: 0
	},
	dark: {
		sharp: 0,
		rimSharp: 0
	}
}, Ne = {
	light: {
		shine: .165,
		sheen: .099,
		hairline: .34,
		hairlineCap: .3
	},
	dark: {
		shine: .22,
		sheen: .0825,
		hairline: .34,
		hairlineCap: 0
	}
}, Pe = {
	light: {
		frost: 10,
		lift: 128 / 255,
		gain: .55,
		curve: .06,
		saturation: 1.2
	},
	dark: {
		frost: 10,
		lift: 30 / 255,
		gain: .83,
		curve: .405,
		saturation: 1.3
	}
};
function Fe(e) {
	let { kind: t, appearance: n, tint: r } = e, i = n === "dark", a = Math.max(1, Math.min(e.width, e.height)), o = e.floating ? 1 : V(a), s = Ne[n], c = z(e.shadowLift ?? 0), l = e.floating ? G(i) : c > 0 ? Re(Le(o), G(i), c) : Le(o);
	if (t === "clear") return {
		kind: t,
		appearance: n,
		frost: e.floating ? 3 : 0,
		bezel: Math.min(20, a * .36),
		pull: Math.min(1.3, 120 / a),
		falloff: 0,
		dispersion: .22,
		sharp: 0,
		rimSharp: 0,
		lift: 0,
		gain: 1,
		curve: 0,
		saturation: 1,
		shine: s.shine,
		sheen: s.sheen,
		hairline: s.hairline,
		hairlineCap: s.hairlineCap,
		tint: r,
		dim: 0,
		shadow: l
	};
	let u = je(e.tintAmount), d = Pe[n], f = Me[n], p = u - .5, m = 1 - (i ? .3 : .5) * p;
	return {
		kind: t,
		appearance: n,
		frost: d.frost * (1 + .8 * p),
		bezel: Math.min(20, a * .25),
		pull: Math.min(1, 120 / a),
		falloff: 0,
		dispersion: 0,
		sharp: f.sharp,
		rimSharp: f.rimSharp,
		lift: i ? d.lift : z(d.lift * (1 + .5 * p)),
		gain: d.gain * m,
		curve: d.curve * m,
		saturation: d.saturation * (1 - .4 * p),
		shine: i ? .275 : .198,
		sheen: s.sheen,
		hairline: i ? .46 : .38,
		hairlineCap: s.hairlineCap,
		tint: r,
		dim: 0,
		shadow: l
	};
}
var H = {
	x: 0,
	y: 7,
	blur: 4.4,
	spread: 0,
	color: [
		0,
		0,
		0,
		.012
	]
}, U = {
	x: 0,
	y: 8,
	blur: 24,
	spread: 0,
	color: [
		0,
		0,
		0,
		.06
	]
}, Ie = {
	x: 0,
	y: 8,
	blur: 48,
	spread: 0,
	color: [
		0,
		0,
		0,
		.12
	]
}, W = {
	x: 0,
	y: 8,
	blur: 48,
	spread: 0,
	color: [
		0,
		0,
		0,
		.18
	]
};
function Le(e) {
	if (e <= 0) return H;
	if (e >= 1) return U;
	let t = B(2.2, 12, e);
	return {
		x: 0,
		y: B(7, 8, e),
		blur: t * 2,
		spread: 0,
		color: [
			0,
			0,
			0,
			B(.012, .06, e)
		]
	};
}
function Re(e, t, n) {
	return {
		x: B(e.x, t.x, n),
		y: B(e.y, t.y, n),
		blur: B(e.blur, t.blur, n),
		spread: B(e.spread, t.spread, n),
		color: [
			0,
			0,
			0,
			B(e.color[3], t.color[3], n)
		]
	};
}
function G(e) {
	return e ? W : Ie;
}
function ze(e, t = 0) {
	let n = 2, r = e.shadow;
	if (r && r.color[3] > 0) {
		let e = r.blur / 2;
		n = Math.max(n, 2.5 * e + Math.max(Math.abs(r.x), Math.abs(r.y)) + Math.max(0, r.spread));
	}
	if (t > 0) {
		let e = Math.min(1.5, Math.max(.25, t / 2 / 42));
		n = Math.max(n, 22.5 * e + 6 * e);
	}
	return Math.ceil(n);
}
// ../../../userdata/providers/antigravity/7be9b928ae8cba283f02640839db79b9ad29c4740201527659e873129d9e1991/antigravity-acp/brain/d689f2c5-3795-4f00-992a-fa85a9936196/scratch/unzoid-liquid-glass/packages/liquid-glass/src/scene/ios/drag-pad.ts
var K = {
	extent: 4e5,
	period: 120,
	idleMs: 150,
	haltFrames: 1
};
function Be(e, t) {
	let n = e.scrollLeft, r = e.scrollTop;
	e.style.overflow = "hidden", e.scrollLeft = n, e.scrollTop = r;
	let i = (t) => requestAnimationFrame(() => {
		t > 1 ? i(t - 1) : e.style.overflow = "";
	});
	i(t);
}
function Ve(e, t, n) {
	let r = document.createElement("div");
	r.className = A, r.setAttribute("aria-hidden", "true"), r.setAttribute("data-lg-ignore", "");
	let i = document.createElement("div");
	i.className = _, i.dir = "ltr";
	let a = document.createElement("div");
	a.style.width = `${K.extent}px`, a.style.height = `${K.extent}px`, i.append(a), r.append(i), e.append(r);
	let o = K.extent / 2 - K.extent / 2 % K.period, s = new AbortController(), c = {
		passive: !0,
		signal: s.signal
	}, l = 1, u = -1, f = -1, p = -1, m = 0, h = 0, g = null, v = !1, y = 0, b = 0, x = 0, S = 0, C = NaN, w = NaN, T = null, E = !1, D = () => {
		let t = Math.max(1, window.devicePixelRatio || 1), n = e.clientWidth, r = e.clientHeight;
		(n !== u || r !== f || t !== p) && (l = p = t, u = n, f = r, i.style.width = `${n * l}px`, i.style.height = `${r * l}px`, i.style.transform = `scale(${1 / l})`);
	}, ee = (e = !1) => {
		if (!e && (y > 0 || g || v)) return;
		let t = i.scrollLeft, n = i.scrollTop, r = t - o, a = r - r % K.period, s = n - o, c = s - s % K.period;
		if (a === 0 && c === 0) return;
		i.scrollLeft = t - a, i.scrollTop = n - c;
		let l = i.scrollLeft, u = i.scrollTop;
		m += t - l, h += n - u, C = l, w = u;
	}, O = () => {
		window.clearTimeout(b), b = window.setTimeout(() => {
			v && (v = !1, T?.(), T = null, g = null, t.rest?.()), ee();
		}, K.idleMs);
	}, k = () => {
		if (n.telemetry.tick(d.inputSample), !g) return;
		let e = i.scrollLeft + m, r = i.scrollTop + h;
		if (e === x && r === S) return;
		x = e, S = r, n.telemetry.tick(d.inputUnique);
		let a = {
			x: g.x - (e - g.left) / l,
			y: g.y - (r - g.top) / l
		};
		v ? t.coast?.(a) : t.move(a);
	}, te = (e) => {
		window.clearTimeout(b), v = !1, g || ee(!0);
		let t = i.scrollLeft + m, r = i.scrollTop + h;
		g = {
			x: e.x,
			y: e.y,
			left: t,
			top: r
		}, x = t, S = r, T ??= n.addSampler(k), n.wake();
	}, ne = (e) => {
		E && (E = !1, e && k(), t.up(e), e && t.coast ? (v = !0, O()) : (g = null, T?.(), T = null, Be(i, K.haltFrames), O()));
	}, j = (t) => {
		let n = e.getBoundingClientRect(), r = e.offsetWidth / (n.width || 1), i = e.offsetHeight / (n.height || 1);
		return {
			x: (t.clientX - n.left) * r,
			y: (t.clientY - n.top) * i
		};
	};
	i.addEventListener("pointerdown", (e) => {
		if (e.pointerType !== "touch" || E) return;
		let n = j(e);
		t.down(n) && (E = !0, te(n));
	}, c);
	let re = (e) => {
		y = e.targetTouches.length, y === 0 && (ne(e.type === "touchend"), O());
	};
	i.addEventListener("touchstart", (e) => {
		y = e.targetTouches.length, n.wake();
	}, c), i.addEventListener("touchend", re, c), i.addEventListener("touchcancel", re, c), i.addEventListener("scroll", () => {
		!E && !v && y === 0 && i.scrollLeft === C && i.scrollTop === w ? (C = NaN, w = NaN) : (O(), (E || v || y > 0) && n.wake());
	}, c), i.addEventListener("contextmenu", (e) => e.preventDefault(), { signal: s.signal });
	let M = typeof ResizeObserver < "u" ? new ResizeObserver(D) : null;
	M?.observe(e);
	let N = typeof matchMedia == "function" ? matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`) : null, P = () => {
		N?.removeEventListener?.("change", P), N = typeof matchMedia == "function" ? matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`) : null, N?.addEventListener?.("change", P), D();
	};
	return N?.addEventListener?.("change", P), D(), ee(!0), {
		element: r,
		get active() {
			return E;
		},
		destroy() {
			s.abort(), M?.disconnect(), N?.removeEventListener?.("change", P), window.clearTimeout(b), T?.(), r.remove();
		}
	};
}
// ../../../userdata/providers/antigravity/7be9b928ae8cba283f02640839db79b9ad29c4740201527659e873129d9e1991/antigravity-acp/brain/d689f2c5-3795-4f00-992a-fa85a9936196/scratch/unzoid-liquid-glass/packages/liquid-glass/src/scene/ios/rate.ts
function He(e) {
	let t = e.ownerDocument, n = t.createElement("div");
	n.className = v, n.setAttribute("aria-hidden", "true"), n.setAttribute("data-lg-ignore", ""), e.append(n);
	let r = t.createElement("span");
	return r.className = b, {
		hold() {
			r.isConnected || n.append(r);
		},
		release() {
			r.isConnected && r.remove();
		},
		destroy() {
			n.remove();
		}
	};
}
// ../../../userdata/providers/antigravity/7be9b928ae8cba283f02640839db79b9ad29c4740201527659e873129d9e1991/antigravity-acp/brain/d689f2c5-3795-4f00-992a-fa85a9936196/scratch/unzoid-liquid-glass/packages/liquid-glass/src/scene/ios/room.ts
var Ue = {
	restPx: 30,
	lensPx: {
		x: 18,
		y: 12
	},
	worthPx: 16,
	holdMs: 1e3
}, We = {
	x: Ue.restPx,
	y: Ue.restPx
};
function Ge(e) {
	if (e <= 0) return We;
	let t = n({
		role: "lens",
		rect: {
			width: e,
			height: e
		}
	});
	return {
		x: Math.ceil(t) + Ue.lensPx.x,
		y: Math.ceil(t) + Ue.lensPx.y
	};
}
function Ke() {
	let t = null, n = {
		x: 0,
		y: 0
	}, r = -Infinity;
	return {
		get until() {
			return r;
		},
		wants(i, a, o, s, c) {
			return i !== t && (n = e(i, a)), t = i, (n.x + o > s.x || n.y + o > s.y) && (r = c + Ue.holdMs), c < r;
		}
	};
}
// ../../../userdata/providers/antigravity/7be9b928ae8cba283f02640839db79b9ad29c4740201527659e873129d9e1991/antigravity-acp/brain/d689f2c5-3795-4f00-992a-fa85a9936196/scratch/unzoid-liquid-glass/packages/liquid-glass/src/scene/surface.ts
function qe(e, t, n) {
	let r = e.trim();
	if (!r || r === "0px" || r === "0") return 0;
	if (r.indexOf(" ") < 0 && r.indexOf("	") < 0) {
		let e = parseFloat(r);
		return Number.isFinite(e) ? r.endsWith("%") ? e / 100 * Math.min(t, n) : e : 0;
	}
	let i = r.split(/\s+/), a = i[0], o = a ? parseFloat(a) : 0, s = Number.isFinite(o) ? a?.endsWith("%") ? o / 100 * t : o : 0, c = i[1], l = c ? parseFloat(c) : 0, u = Number.isFinite(l) ? c?.endsWith("%") ? l / 100 * n : l : 0;
	return Math.min(s, u);
}
function Je(e, t, n) {
	return l([
		qe(e.borderTopLeftRadius, t, n),
		qe(e.borderTopRightRadius, t, n),
		qe(e.borderBottomRightRadius, t, n),
		qe(e.borderBottomLeftRadius, t, n)
	], {
		width: t,
		height: n
	});
}
function Ye(e, t) {
	return !(t.visibility !== "visible" || t.contentVisibility === "hidden" || typeof e.checkVisibility == "function" && !e.checkVisibility({
		visibilityProperty: !0,
		contentVisibilityAuto: !0
	}));
}
var Xe = /* @__PURE__ */ new WeakMap();
function Ze(e) {
	let t = Xe.get(e);
	return t || (t = getComputedStyle(e), Xe.set(e, t)), t;
}
var Qe = (e) => {
	let t = e.opacity;
	if (t === "1" || t === "") return 1;
	if (t === "0") return 0;
	let n = parseFloat(t);
	return Number.isFinite(n) ? n : 1;
}, $e = [];
function et(e, t, n) {
	let r = t.get(e);
	if (r !== void 0) return r;
	let i = e.parentElement, a = i ? t.get(i) : 1;
	if (a !== void 0) {
		let r = a * Qe(n ?? Ze(e));
		return t.set(e, r), r;
	}
	let o = $e;
	o.length = 0;
	let s = 1;
	for (let n = e; n; n = n.parentElement) {
		let e = t.get(n);
		if (e !== void 0) {
			s = e;
			break;
		}
		o.push(n);
	}
	for (let e = o.length - 1; e >= 0; --e) {
		let r = o[e];
		s *= Qe(e === 0 && n ? n : Ze(r)), t.set(r, s);
	}
	return o.length = 0, s;
}
function tt(e) {
	let t = e.createElement("canvas");
	return t.width = t.height = 1, t.setAttribute("data-lg-canvas", ""), t.setAttribute("aria-hidden", "true"), t.setAttribute("data-lg-ignore", ""), t.tabIndex = -1, t;
}
function nt(e, t, n, r, i, o) {
	let s = (t.width > 0 ? e.width / t.width : 1) || 1, c = (t.height > 0 ? e.height / t.height : 1) || 1, [l, u, d, f] = n, p = -f, m = -l, h = t.width + u, g = t.height + d, _ = i >= .5 ? i + .5 : 0, v = _ > 0 ? 2.5 * _ + Math.max(4, _) + 2 : 0;
	for (let e of r) {
		let t = e.rect, n = a(e) + v;
		p = Math.min(p, t.x - n), m = Math.min(m, t.y - n), h = Math.max(h, t.x + t.width + n), g = Math.max(g, t.y + t.height + n);
	}
	return e.x + p * s - 1 < o.width && e.x + h * s + 1 > 0 && e.y + m * c - 1 < o.height && e.y + g * c + 1 > 0;
}
function rt(e) {
	return e.overflowX !== "visible" || e.overflowY !== "visible";
}
function it(e, t, n) {
	n === "child" ? (e.parentNode !== t || t.firstChild !== e) && t.prepend(e) : e.nextSibling !== t && t.before(e);
}
var at = [
	"position",
	"zIndex",
	"transform",
	"transformOrigin",
	"opacity",
	"visibility"
];
function ot(e) {
	for (let t of at) e.style[t] = "";
}
function st(e, t, n, r) {
	let i = e.width, a = e.height;
	for (let e = t.length - 1; e >= 0; --e) {
		let n = t[e].pixels;
		if (Math.abs(i - n.width) <= 1 && Math.abs(a - n.height) <= 1) return e;
	}
	let { width: o, height: s } = e.style;
	if (Math.abs(i - parseFloat(o) * r) <= 1 && Math.abs(a - parseFloat(s) * r) <= 1) return -1;
	for (let e = t.length - 1; e >= 0; --e) if (t[e].frame <= n) return e;
	return -1;
}
function ct(e, t, n) {
	let r = e.translate, i = e.rotate, a = e.scale, o = e.transform, s = !!(r && r !== "none"), c = !!(i && i !== "none"), l = !!(a && a !== "none"), u;
	if (!s && !c && !l) u = o && o !== "none" ? o : "";
	else {
		let e = [];
		if (s) {
			let [n = "0px", i = "0px", a = "0px"] = r.split(/\s+/), o = n.endsWith("%") ? `${parseFloat(n) / 100 * t.width}px` : n, s = i.endsWith("%") ? `${parseFloat(i) / 100 * t.height}px` : i;
			e.push(`translate3d(${o}, ${s}, ${a})`);
		}
		if (c) {
			let t = i.split(/\s+/), n = t[0];
			t.length === 1 ? e.push(`rotate(${n})`) : n === "x" ? e.push(`rotate3d(1, 0, 0, ${t[1]})`) : n === "y" ? e.push(`rotate3d(0, 1, 0, ${t[1]})`) : n === "z" ? e.push(`rotate3d(0, 0, 1, ${t[1]})`) : e.push(`rotate3d(${t.join(", ")})`);
		}
		if (l) {
			let t = a.split(/\s+/);
			e.push(`scale3d(${t[0] ?? "1"}, ${t[1] ?? "1"}, ${t[2] ?? "1"})`);
		}
		o && o !== "none" && e.push(o), u = e.join(" ");
	}
	let d = e.transformOrigin, f = d.indexOf(" "), p, m, h;
	if (f < 0) p = d || "0px", m = "0px", h = "0px";
	else {
		p = d.slice(0, f);
		let e = d.indexOf(" ", f + 1);
		e < 0 ? (m = d.slice(f + 1) || "0px", h = "0px") : (m = d.slice(f + 1, e) || "0px", h = d.slice(e + 1) || "0px");
	}
	let [g, , , _] = n;
	return {
		position: e.position === "fixed" ? "fixed" : "absolute",
		zIndex: e.zIndex,
		transform: u,
		transformOrigin: `${parseFloat(p) + _}px ${parseFloat(m) + g}px ${h}`,
		opacity: e.opacity,
		visibility: e.visibility
	};
}
// ../../../userdata/providers/antigravity/7be9b928ae8cba283f02640839db79b9ad29c4740201527659e873129d9e1991/antigravity-acp/brain/d689f2c5-3795-4f00-992a-fa85a9936196/scratch/unzoid-liquid-glass/packages/liquid-glass/src/scene/light.ts
var lt = /* @__PURE__ */ new WeakMap();
function ut(e, t) {
	let n = lt.get(e);
	if (!n) {
		let t = {}, r = /* @__PURE__ */ new Set(), i = () => {
			for (let e of r) e();
		}, a = {
			x: 0,
			y: 0
		}, o = {
			x: 0,
			y: 0
		}, s = NaN, c = NaN, l = (e) => {
			if (e.pointerType === "touch" && e.type === "pointermove" && !e.buttons) return;
			let n = e.clientX, r = e.clientY;
			t.pointer && a.x === n && a.y === r || (a.x = n, a.y = r, t.pointer = a, i());
		}, u = () => {
			t.pointer !== void 0 && (t.pointer = void 0, i());
		}, d = (e) => {
			e.pointerType === "touch" && u();
		}, f = (e) => {
			e.relatedTarget || u();
		}, p, m = (e) => {
			if (e.beta === null || e.gamma === null) return;
			p ??= {
				beta: e.beta,
				gamma: e.gamma
			}, p.beta += (e.beta - p.beta) * .02, p.gamma += (e.gamma - p.gamma) * .02;
			let n = e.gamma - p.gamma, r = e.beta - p.beta;
			o.x = n, o.y = r, t.tilt = o, t.pointer || Math.abs(n - s) <= .01 && Math.abs(r - c) <= .01 || (s = n, c = r, i());
		}, h = {
			capture: !0,
			passive: !0
		};
		e.addEventListener("pointermove", l, h), e.addEventListener("pointerdown", l, h), e.addEventListener("pointerup", d, h), e.addEventListener("pointercancel", d, h), e.document.addEventListener("mouseout", f, h), e.addEventListener("blur", u);
		let g = typeof e.DeviceOrientationEvent?.requestPermission != "function" && "DeviceOrientationEvent" in e;
		g && e.addEventListener("deviceorientation", m, { passive: !0 }), n = {
			light: t,
			wakes: r,
			dispose() {
				e.removeEventListener("pointermove", l, h), e.removeEventListener("pointerdown", l, h), e.removeEventListener("pointerup", d, h), e.removeEventListener("pointercancel", d, h), e.document.removeEventListener("mouseout", f, h), e.removeEventListener("blur", u), g && e.removeEventListener("deviceorientation", m);
			}
		}, lt.set(e, n);
	}
	let r = n;
	return r.wakes.add(t), {
		light: r.light,
		release() {
			r.wakes.delete(t), r.wakes.size === 0 && (r.dispose(), lt.delete(e));
		}
	};
}
var dt = -3 * Math.PI / 4;
function ft(e, t, n) {
	if (e.pointer) {
		let r = e.pointer.x - t, i = e.pointer.y - n;
		if (r * r + i * i > 1) return Math.atan2(i, r);
	}
	if (e.tilt) {
		let t = -Math.SQRT1_2 + e.tilt.x / 40, n = -Math.SQRT1_2 + e.tilt.y / 40;
		if (t * t + n * n > .0025) return Math.atan2(n, t);
	}
	return dt;
}
function pt(e, t, n, r = .09) {
	let i = (t - e) % Math.PI;
	return i > Math.PI / 2 && (i -= Math.PI), i < -Math.PI / 2 && (i += Math.PI), Math.abs(i) < .002 ? {
		angle: e + i,
		moving: !1
	} : {
		angle: e + i * (1 - Math.exp(-Math.max(0, n) / r)),
		moving: !0
	};
}
// ../../../userdata/providers/antigravity/7be9b928ae8cba283f02640839db79b9ad29c4740201527659e873129d9e1991/antigravity-acp/brain/d689f2c5-3795-4f00-992a-fa85a9936196/scratch/unzoid-liquid-glass/packages/liquid-glass/src/scene/scene.ts
var mt = (e) => e === void 0 || !Number.isFinite(e) ? 1 : Math.min(1, Math.max(0, e)), ht = (e, t) => e === t || e !== null && t !== null && e[0] === t[0] && e[1] === t[1] && e[2] === t[2] && e[3] === t[3], gt = (e, t) => {
	if (e === t) return !0;
	if (e.kind !== t.kind || e.appearance !== t.appearance || e.frost !== t.frost || e.bezel !== t.bezel || e.pull !== t.pull || e.falloff !== t.falloff || e.dispersion !== t.dispersion || e.sharp !== t.sharp || e.rimSharp !== t.rimSharp || e.lift !== t.lift || e.gain !== t.gain || e.curve !== t.curve || e.saturation !== t.saturation || e.shine !== t.shine || e.sheen !== t.sheen || e.hairline !== t.hairline || e.hairlineCap !== t.hairlineCap || e.dim !== t.dim || e.lightAngle !== t.lightAngle || !ht(e.tint, t.tint)) return !1;
	let n = e.shadow, r = t.shadow;
	return n === r || n !== null && r !== null && n.x === r.x && n.y === r.y && n.blur === r.blur && n.spread === r.spread && n.color[0] === r.color[0] && n.color[1] === r.color[1] && n.color[2] === r.color[2] && n.color[3] === r.color[3];
}, _t = (e, t) => e === t || e !== null && t !== null && e.position === t.position && e.zIndex === t.zIndex && e.transform === t.transform && e.transformOrigin === t.transformOrigin && e.opacity === t.opacity && e.visibility === t.visibility, vt = (e, t, n) => e && {
	...e,
	left: e.left + t,
	top: e.top + n
}, yt = (e, t, n) => ({
	...vt(e, t, n),
	cast: vt(e.cast, t, n)
}), bt = (e, t) => {
	e.style.left = `${t.left}px`, e.style.top = `${t.top}px`, e.style.width = `${t.width}px`, e.style.height = `${t.height}px`;
}, xt = (e, t) => {
	bt(e.canvas, t), e.cast && t.cast && bt(e.cast.canvas, t.cast);
}, St = (e, t) => [
	e[0] + t[0],
	e[1] + t[1],
	e[2] + t[2],
	e[3] + t[3]
], Ct = (e, t, n, r, i) => e !== null && e[0] >= t - 1 && e[1] >= n - 1 && e[2] >= r - 1 && e[3] >= i - 1 ? e : null, wt = (e, t) => {
	e.room = St(e.room ?? e.placedBleed, t);
	let { cast: n } = e;
	n && (n.room = St(n.room ?? n.bleed, t));
}, Tt = (e, t) => {
	let n = t ? "" : "none";
	e.canvas.style.display = n, e.cast && (e.cast.canvas.style.display = n);
}, Et = (e) => {
	e.canvas.remove(), e.cast?.canvas.remove(), e.cast = null;
}, Dt = 16, Ot = {
	x: 0,
	y: 0,
	width: 0,
	height: 0
}, kt = {}, At = 300, jt = 7, Mt = 24, Nt = 120, Pt = [
	0,
	0,
	0,
	1
], Ft = [
	1,
	1,
	1,
	1
], It = {
	luma: 0,
	contrast: 1,
	bright: 0,
	detail: 1
}, Lt = { shadow: null }, Rt = [!0, !1], zt = (e, t) => e === t || Array.isArray(e) && Array.isArray(t) && e[0] === t[0] && e[1] === t[1] && e[2] === t[2] && e[3] === t[3], Bt = (e) => !e || e[3] === 0, Vt = /var\(|currentcolor|light-dark\(|color-mix\(/i, Ht = (e) => e.hasAttribute("data-lg-menu-popup") || e.hasAttribute("data-lg-popover") || e.hasAttribute("data-lg-dialog-popup"), Ut = 3, Wt = (e, t) => t && !Ht(e), Gt = { matches: !1 }, Kt = (e) => typeof matchMedia == "function" ? matchMedia(e) ?? Gt : Gt, qt = (e, n, r) => e ? oe(t(e, n, r ?? void 0)) : null, Jt = null;
function Yt(e, t) {
	Jt = {
		createRenderClient: e,
		createCapture: t
	};
}
function Xt(e = {}) {
	let n = e.root ?? document.body, a = n.ownerDocument;
	ne(a);
	let l = ie(), h = m({ enabled: e.telemetry ?? !1 });
	h.mark("liquid-glass:scene");
	let _ = Kt("(prefers-color-scheme: dark)"), v = Kt("(prefers-reduced-motion: reduce)"), b = Kt("(pointer: coarse)"), x = e.appearance ?? "auto", w = e.material ?? "regular", T = e.tintAmount, E = e.backdrop, D = e.adaptive ?? !0, k = e.specular ?? !1, te = (e) => e.options.specular ?? k, A = () => x === "auto" ? _.matches ? "dark" : "light" : x, j = (e) => e.options.appearance ?? A(), M = (e) => e.options.adaptive ?? D, N = (e) => (e.options.material ?? w) === "regular" && e.options.appearance === null && e.options.tint === null && e.options.body && ge(e.size.width, e.size.height, e.options.floating), P = 0, se = (e) => {
		let n = e.options.tint, r = e.tintCache;
		if (!n) return r.raw !== null && (r.raw = null, r.dynamic = !1, r.rgba = null, r.tone = null), r;
		if (r.raw === n && (!r.dynamic || r.frame === P)) return r;
		let i = Vt.test(n), a = t(n, e.element, e.computedStyle ?? void 0);
		return r.raw = n, r.dynamic = i, r.rgba = a, r.tone = oe(a), r.frame = P, r;
	}, ce = {
		kind: "regular",
		appearance: "light",
		flips: !1,
		tintTone: null
	}, le = (e) => (ce.kind = e.options.material ?? w, ce.appearance = j(e), ce.flips = N(e), ce.tintTone = se(e).tone, ce), F = null, ue = (e = !1) => {
		if (B || z || !Y || !X) return;
		let t = me();
		(F === null || t[0] !== F[0] || t[1] !== F[1] || t[2] !== F[2] || t[3] !== F[3] || e) && (F = t, Y.destroy(), Y = X(n, on, { backdrop: t }));
	}, de = [], fe = null, pe = null, me = () => {
		let e = null;
		if (E && pe?.option === E ? e = pe.color : E && (fe ??= getComputedStyle(n), e = t(E, n, fe), Vt.test(E) || (pe = {
			option: E,
			color: e
		})), e) return e;
		let r = 0;
		for (let e = n; e; e = e.parentElement, r += 1) {
			let t = de[r];
			if (t?.node !== e) {
				de.length = r;
				let i = e === n ? fe ??= getComputedStyle(e) : getComputedStyle(e);
				t = {
					node: e,
					style: i,
					text: "",
					color: null
				}, de.push(t);
			}
			let i = t.style.backgroundColor;
			i !== t.text && (t.text = i, t.color = s(i));
			let a = t.color;
			if (a && !Bt(a)) return a;
		}
		return A() === "dark" ? Pt : Ft;
	}, I = /* @__PURE__ */ new Map(), ve = /* @__PURE__ */ new Map(), ye = [], be = [], xe = (e, t) => e.screen.x - t.screen.x, Se = (e, t) => t.screen.width * t.screen.height - e.screen.width * e.screen.height || e.id - t.id, Te = (e) => {
		let t = ye;
		t.length = 0;
		for (let n of I.values()) {
			let { body: r, floating: i } = n.options;
			n.visible && r && !i && M(n) && !e(n) && (n.screen.width <= 0 || n.screen.height <= 0 || t.push(n));
		}
		if (ve.clear(), t.length < 2) {
			t.length = 0;
			return;
		}
		t.sort(xe);
		let n = ve, r = be;
		for (let e = 0; e < t.length; e += 1) {
			let i = t[e], a = i.screen, o = i.options.material ?? w, s = j(i), c = a.x + a.width, l = a.y + a.height;
			for (let u = e + 1; u < t.length; u += 1) {
				let e = t[u], d = e.screen;
				if (d.x - c > Mt) break;
				if ((e.options.material ?? w) !== o || j(e) !== s || Math.max(a.x - (d.x + d.width), d.x - c) > Mt || Math.max(a.y - (d.y + d.height), d.y - l) > Mt) continue;
				let f = n.get(i), p = n.get(e);
				if (f && p) {
					if (f === p) continue;
					for (let e = 0; e < p.length; e += 1) {
						let t = p[e];
						f.push(t), n.set(t, f);
					}
					p.length = 0;
				} else if (f) f.push(e), n.set(e, f);
				else if (p) p.push(i), n.set(i, p);
				else {
					let t = [i, e];
					r.push(t), n.set(i, t), n.set(e, t);
				}
			}
		}
		for (let e = 0; e < r.length; e += 1) r[e].sort(Se);
		r.length = 0, t.length = 0;
	}, Ee = /* @__PURE__ */ new Map(), L = /* @__PURE__ */ new Set(), Ae = 1, R = 0, z = !1, B = null, je = 0, V = /* @__PURE__ */ new Set(), Me = /* @__PURE__ */ new Set(), Ne = /* @__PURE__ */ new Set(), Pe = {
		draw: !1,
		awake: !1
	}, H = !0, U = !0, Ie = !0, W = !0, Le = !0, Re = "", G = !1, K = !1, Be = !1, We = 0, qe = window.innerWidth, Xe = window.innerHeight, Ze = {
		width: qe,
		height: Xe,
		dpr: window.devicePixelRatio || 1
	}, Qe = !1, $e = -Infinity, at = -Infinity, lt = /* @__PURE__ */ new Float32Array(), vt = !1, St = [], Gt = 0, Xt = 0, en = -Infinity, q = () => {
		Gt = 0, !z && !B && h.mark("liquid-glass:drawn");
		let e = St.splice(0);
		e.length && requestAnimationFrame(() => e.forEach((e) => e()));
	}, J = null, Y = null, X = null, tn = /* @__PURE__ */ new Set(), nn = null, rn = null, an = /* @__PURE__ */ new Map(), on = {
		surfaceOf(e) {
			let t = e instanceof HTMLElement ? I.get(e) : void 0;
			return t ? {
				id: t.id,
				labelsInGlass: t.options.labelsInGlass,
				body: t.options.body,
				rank: t.rank || void 0
			} : null;
		},
		surfaces: () => I.keys(),
		surfaceRect(e) {
			if (!Be) return null;
			let t = e instanceof HTMLElement ? I.get(e) : void 0;
			return t ? t.visible ? t.measured ? t.screen : null : Ot : null;
		},
		scriptedAnimations: () => n.getRootNode() === a ? Z.scriptedAnimations() : null,
		onScrolled() {
			$e = performance.now(), U = !0, $.requestFrame();
		},
		send(e, t) {
			if (J) J.display(e, t);
			else for (let t of e.bitmaps) t.image.close();
		},
		requestFrame() {
			$.requestFrame();
		},
		busy: () => G || K || Z.active,
		telemetry: h
	}, sn = (e, t) => {
		if (!(z || B)) {
			h.mark("liquid-glass:engine"), X = t, J = e({
				pictures: ae(),
				telemetry: h,
				onError: (e) => queueMicrotask(() => sr(e)),
				onLost: () => {
					gn(), Gt = 0, V.clear();
					for (let e of I.values()) e.enterFrom = 0, e.enterPolls = 0, e.labelsFrom = 0, e.labelsShown = !1, e.pendingGeometry = e.turn = null, Tt(e, !1), e.placed = null, e.element.removeAttribute("data-lg-entered"), e.element.removeAttribute("data-lg-labels"), e.element.toggleAttribute("data-lg-fallback", Wt(e.element, e.options.body));
				},
				onReady: () => {
					z || B || (H = !0, mn.drawNow());
				}
			}), nn = J.onPresented(Cn), rn = J.onBackdrop((e) => {
				h.mark("liquid-glass:first-reading"), P += 1;
				let t = !1;
				Me.clear();
				for (let t = 0; t < e.length; t += 1) {
					let n = e[t], r = an.get(n.id);
					r && (r.adapt = Ce(r.adapt, le(r), _e(n)), Me.add(r));
				}
				Ne.clear();
				for (let e of Me) {
					let n = ve.get(e);
					if (!n || n.length <= 1) {
						let n = e.adapt.heard;
						if (!n || Ne.has(e)) continue;
						Ne.add(e);
						let r = we(e.adapt, le(e), n);
						e.adapt = r.state, r.changed && (t = !0);
						continue;
					}
					let r = 0, i = 0, a = 0, o = 0, s = 0;
					for (let e = 0; e < n.length; e += 1) {
						let t = n[e], c = t.adapt.heard;
						if (!c) continue;
						let l = t.screen.width * t.screen.height;
						l > 0 && (r += l, i += c.luma * l, a += c.contrast * l, o += c.bright * l, s += c.detail * l);
					}
					if (r <= 0) continue;
					let c = 1 / r, l = {
						luma: i * c,
						contrast: a * c,
						bright: o * c,
						detail: s * c
					};
					for (let e = 0; e < n.length; e += 1) {
						let r = n[e];
						if (Ne.has(r)) continue;
						Ne.add(r);
						let i = we(r.adapt, le(r), l);
						r.adapt = i.state, i.changed && (t = !0);
					}
				}
				Me.clear(), Ne.clear(), t && $.requestFrame();
			});
			for (let e of I.values()) J.attach(e.id, e.canvas);
			F = me(), Y = X(n, on, { backdrop: F });
			for (let e of tn) e.stop = Y.addSource(e.element);
			H = !0, U = !0, Ie = !0, Le = !0, Re = "", J.inFlight() < 2 && mn.drawNow();
		}
	}, cn = !1, ln = () => {
		cn || z || B || (cn = !0, queueMicrotask(() => {
			cn = !1, !z && !B && H && J && Y && J.inFlight() < 2 && mn.drawNow();
		}));
	}, un = l && a.defaultView ? S(a.defaultView, (e) => {
		z || B || e.closest("[data-lg-ignore]") || (U = !0, $.invalidate(e));
	}) : C, dn = NaN, fn = l ? a.createElement("div") : null;
	fn && (fn.className = y, fn.setAttribute("aria-hidden", "true"), fn.setAttribute("data-lg-ignore", ""), a.body.append(fn));
	let pn = l ? He(a.body) : null, Z = i(a, () => {
		U = !0, $.requestFrame();
	}), mn = u({
		gesture: l,
		telemetry: h,
		sample() {
			for (let e of L) e();
		},
		wants(e) {
			if (B) return Pe.draw = H || G, Pe.awake = Qe, Pe;
			if ((H || G) && (U || K)) return vt = !0, Pe.draw = !0, Pe.awake = !0, Pe;
			let t = Z.peek();
			(H || G || t) && (U || K || t) ? vt = !0 : l || Qe || e - at >= 80 ? (at = e, vt = !1, Y?.scrolledFrom(lt) && (H = !0, U = !0, $e = e)) : vt = !0;
			let n = H || G || t || Z.check(!0);
			return Pe.draw = n, Pe.awake = n || Qe || e - $e < Nt, Pe;
		},
		inFlight: () => J?.inFlight() ?? 0,
		draw(e, t) {
			let n = ar(e, t);
			return n && pn?.hold(), n;
		},
		step(e, t) {
			Zn(e, t), H = !0;
		},
		park() {
			pn?.release(), G = !1, K = !1;
		}
	}), hn = 0, gn = () => {
		hn &&= (cancelAnimationFrame(hn), 0);
	}, _n = (e, t) => {
		let n = e.pendingGeometry;
		if (!n) return !1;
		let { boxes: r } = n, i = n.polls > t ? r.length - 1 : st(e.canvas, r, Xt, window.devicePixelRatio || 1);
		return i >= 0 && (xt(e, r[i].box), r.splice(0, i + 1), n.polls = 0), r.length ? !0 : (e.pendingGeometry = null, !1);
	}, vn = (e) => e.pendingGeometry === null && e.turn === null && e.enterFrom <= 0 && (e.labelsShown === e.options.labelsInGlass || e.labelsFrom === 0), yn = () => {
		if (hn = 0, z || B) return;
		let e = !1, t = b.matches ? 40 : 12;
		for (let n of V) n.enterFrom > 0 && Xt >= n.enterFrom ? (n.enterPolls += 1, !Sn(n) && n.enterPolls < 12 && (e = !0)) : xn(n) && (n.labelsPolls += 1, Sn(n) || (e = !0)), n.pendingGeometry && (n.pendingGeometry.polls += 1), _n(n, t) && (e = !0), vn(n) && V.delete(n);
		e ? hn = requestAnimationFrame(yn) : Gt !== 0 && Xt >= Gt && q();
	}, bn = () => {
		if (!J || !Y || G || Z.active || !Y.settled()) return !1;
		for (let e of I.values()) if (e.pendingGeometry || e.turn || l && re.has(e.element)) return !1;
		for (let e of I.values()) if (e.visible && !e.culled && M(e) && e.adapt.shown === null) return !1;
		return !0;
	}, xn = (e) => e.options.steady && e.options.labelsInGlass && !e.labelsShown && e.labelsFrom > 0 && Xt >= e.labelsFrom && e.labelsPolls < jt && b.matches;
	function Sn(e) {
		if (e.enterFrom > 0 && Xt >= e.enterFrom) {
			if (e.canvas.width === 1 && e.canvas.height === 1) return !1;
			e.enterFrom = -1, e.element.removeAttribute("data-lg-fallback"), e.element.setAttribute("data-lg-entered", ""), e.options.labelsInGlass && Y?.invalidate(e.element);
		}
		return !xn(e) && (e.labelsShown !== e.options.labelsInGlass && e.labelsFrom > 0 && Xt >= e.labelsFrom && (e.labelsShown = e.options.labelsInGlass, e.element.toggleAttribute("data-lg-labels", e.labelsShown), e.element.removeAttribute("data-lg-ink")), !0);
	}
	function Cn(e) {
		if (h.mark("liquid-glass:first-present"), Xt = e, V.size > 0) for (let t of V) l && t.pendingGeometry && _n(t, Infinity), t.turn && e >= t.turn.frame && (Tt(t, t.turn.shown), t.turn = null), !Sn(t) && (t.enterPolls < 12 || xn(t)) && !hn && (hn = requestAnimationFrame(yn)), vn(t) && V.delete(t);
		Gt !== 0 && e >= Gt && !hn && q();
	}
	let wn = (e) => e instanceof Element && (e.hasAttribute("data-lg-canvas") || e.closest("[data-lg-ignore]") !== null), Tn = new MutationObserver((e) => {
		let t = !1, n = !1, i = null, a = !1;
		for (let o = 0; o < e.length; o += 1) {
			let s = e[o], c = s.target, u;
			if (c === i ? u = a : (i = c, u = a = wn(c)), !(u || ee(s))) {
				if (s.attributeName === "data-lg-press" && c instanceof HTMLElement) {
					let e = I.get(c);
					e && (Ie = !0, e.styleDirty = !0, t = !0);
				} else if (!(s.type === "attributes" && (s.attributeName?.startsWith("data-lg-") ?? !1)) && !(l && s.attributeName === "style" && c instanceof HTMLElement && (c.hasAttribute("data-lg-slider-fill") || c.hasAttribute("data-lg-slider-track")) && r(s.oldValue, c.getAttribute("style")))) {
					if (t = !0, s.type === "childList") We += 1, Ie = !0, n = !0;
					else if (c instanceof HTMLElement) {
						if (s.attributeName === "style" && r(s.oldValue, c.getAttribute("style"))) continue;
						We += 1;
						let e = I.get(c);
						e ? (e.cssRadii = null, e.styleDirty = !0) : !n && I.size > 0 && c.childElementCount !== 0 && c.querySelector("[data-lg-surface]") && (Ie = !0, n = !0);
					} else We += 1;
				}
			}
		}
		if (t) {
			if (Z.hint(), n) for (let e of I.values()) e.styleDirty = !0;
			U = !0, $.requestFrame();
		}
	});
	Tn.observe(n, {
		subtree: !0,
		childList: !0,
		attributes: !0,
		attributeOldValue: !0
	});
	let En = [], Dn = typeof ResizeObserver < "u" ? new ResizeObserver((e) => {
		We += 1;
		for (let t = 0; t < e.length; t += 1) {
			let n = e[t], r = n.target instanceof HTMLElement ? I.get(n.target) : void 0;
			r && (r.cssRadii = null, r.styleDirty = !0, Bn(r, (e) => En.push(e)));
		}
		if (En.length > 0) {
			for (let e = 0; e < En.length; e += 1) En[e]();
			En.length = 0;
		}
		U = !0, $.requestFrame();
	}) : null;
	Dn?.observe(n);
	let On = n.getBoundingClientRect().width, kn = new MutationObserver(() => {
		let { width: e } = n.getBoundingClientRect();
		e !== On && Y?.invalidate(), On = e, We += 1, U = !0, $.requestFrame();
	});
	for (let e = n.parentElement; e; e = e.parentElement) kn.observe(e, { attributes: !0 });
	let An = new AbortController(), jn = {
		passive: !0,
		capture: !0,
		signal: An.signal
	}, Mn = typeof ContentVisibilityAutoStateChangeEvent < "u", Nn = (e) => {
		c(e) || (Mn || (We += 1), $e = performance.now(), U = !0, $.requestFrame());
	}, Pn = () => {
		We += 1, $e = performance.now(), U = !0, $.requestFrame();
	};
	window.addEventListener("scroll", Nn, jn);
	let Fn = () => {
		We += 1;
	};
	for (let e of [
		"contentvisibilityautostatechange",
		"change",
		"focusin",
		"focusout",
		"hashchange",
		"toggle",
		"transitionend",
		"transitioncancel",
		"animationend",
		"animationcancel"
	]) window.addEventListener(e, Fn, jn);
	window.addEventListener("resize", Pn, jn), window.visualViewport?.addEventListener("resize", Pn, jn), window.visualViewport?.addEventListener("scroll", Nn, jn), window.addEventListener("touchstart", () => {
		Qe = !0, mn.wake();
	}, jn);
	let In = (e) => {
		e.touches.length > 0 || (Qe = !1, mn.wake());
	};
	window.addEventListener("touchend", In, jn), window.addEventListener("touchcancel", In, jn);
	let Ln = () => {
		if (x === "auto") {
			for (let e of I.values()) e.element.setAttribute("data-lg-appearance", j(e));
			W = !0, $.requestFrame();
		}
	};
	_.addEventListener?.("change", Ln);
	let Rn = (e, t) => {
		let { size: n } = e;
		return e.options.radius === null ? (e.cssRadii ??= Je(t ?? getComputedStyle(e.element), n.width, n.height), e.cssRadii) : f(e.options.radius, n);
	}, zn = (e, t) => {
		let { element: n } = e;
		if (!n.isConnected) {
			e.computedStyle = null, e.visible = !1, e.styleDirty = !0;
			return;
		}
		let r = n.offsetWidth, i = n.offsetHeight;
		if (r <= 0 || i <= 0) {
			e.visible = !1, e.styleDirty = !0;
			return;
		}
		let a = e.computedStyle ??= getComputedStyle(n), o = !e.visible || e.styleDirty || e.visibilityChecked !== We;
		if (o && (e.visibilityChecked = We), !Ye(o ? n : kt, a)) {
			e.visible = !1, e.styleDirty = !0;
			return;
		}
		let s = e.measured;
		e.visible = !0;
		let c = r !== e.size.width || i !== e.size.height;
		c && (e.options.steady && e.placed && wt(e, [
			0,
			e.size.width - r,
			e.size.height - i,
			0
		]), e.size = {
			width: r,
			height: i
		}, e.cssRadii = null, e.styleDirty = !0);
		let u = e.border, d = n.clientLeft, f = n.clientTop;
		(u.left !== d || u.top !== f) && (e.border = {
			left: d,
			top: f
		});
		let m = l ? re.get(n) : void 0, h = e.surfaceParent?.element, g = l && h ? re.get(h) : void 0;
		if (m) e.screen = m;
		else if (g && h) e.screen = O(n.getBoundingClientRect(), h.getBoundingClientRect(), g);
		else {
			let t = n.getBoundingClientRect(), r = e.screen;
			s && t.x === r.x && t.y === r.y && t.width === r.width && t.height === r.height || (e.screen = p(t));
		}
		let _ = b.matches || e.options.steady;
		if ((e.styleDirty || e.host === "sibling") && (e.styleDirty = !1, e.host = rt(a) && a.position !== "sticky" ? "sibling" : "child", e.style = e.host === "sibling" ? a : null, !_)) {
			let t = n.offsetLeft, r = n.offsetTop;
			(t !== e.offset.left || r !== e.offset.top) && (e.offset = {
				left: t,
				top: r
			});
		}
		if (_) {
			let t = n.offsetLeft, r = n.offsetTop;
			c && Bn(e, (e) => Q.push(e), t, r), (t !== e.offset.left || r !== e.offset.top) && (e.offset = {
				left: t,
				top: r
			});
		}
		let v = e.screen, y = At + e.reach, x = At + e.reachY;
		if (e.opacity = v.x + v.width < -y || v.y + v.height < -x || v.x > qe + y || v.y > Xe + x ? NaN : m ? 1 : et(n, t, a), c || !s || e.options.radius === null) {
			let t = Rn(e, a), n = e.radii;
			(c || t[0] !== n[0] || t[1] !== n[1] || t[2] !== n[2] || t[3] !== n[3]) && (e.radii = t, e.shapes = null);
		}
		s || (e.measured = !0, --je);
	}, Bn = (e, t, n, r) => {
		let { canvas: i, cast: a, element: o, offset: s } = e;
		if (!b.matches && !e.options.steady || e.host !== "child" || !e.placed) return;
		let c = n ?? o.offsetLeft, l = r ?? o.offsetTop, u = c - s.left, d = l - s.top;
		(u || d) && (e.offset = {
			left: c,
			top: l
		}, e.options.steady && wt(e, [
			d,
			-u,
			-d,
			u
		]), e.placed = {
			...e.placed,
			box: {
				...e.placed.box,
				left: NaN
			}
		}, t(() => {
			let t = e.pendingGeometry;
			if (t) {
				let e = t.boxes;
				for (let t = 0; t < e.length; t += 1) {
					let n = e[t];
					e[t] = {
						...n,
						box: yt(n.box, -u, -d)
					};
				}
			}
			i.style.left = `${parseFloat(i.style.left) - u}px`, i.style.top = `${parseFloat(i.style.top) - d}px`, a && (a.canvas.style.left = `${parseFloat(a.canvas.style.left) - u}px`, a.canvas.style.top = `${parseFloat(a.canvas.style.top) - d}px`);
		}));
	}, Vn = (e) => {
		let t = e.options.material ?? w, n = j(e), r = Math.round(e.size.width), i = Math.round(e.size.height), a = se(e).rgba, { floating: o, overhang: s, lensHeight: c, shadowLift: l } = e.options, u = o && e.element.hasAttribute("inert") && Ht(e.element), d = M(e), { mix: f, shown: p, tone: m, labels: h } = e.adapt, g = d ? p : null, _ = d && N(e.adaptParent ?? e), v = e.materialInputs, y = v.kind === t && v.tintAmount === T && v.look === n && v.width === r && v.height === i && ht(v.tint, a) && v.floating === o && v.exiting === u && v.flipping === _ && v.mix === f && (v.levels === g || v.levels !== null && g !== null && v.levels.luma === g.luma && v.levels.contrast === g.contrast && v.levels.bright === g.bright && v.levels.detail === g.detail) && v.tone === m && v.adapts === d && v.labels === h && v.shadowLift === l;
		if (e.material && y) return e.material;
		v.kind = t, v.tintAmount = T, v.look = n, v.width = r, v.height = i, v.tint = a, v.floating = o, v.exiting = u, v.flipping = _, v.mix = f, v.levels = g, v.tone = m, v.adapts = d, v.labels = h, v.shadowLift = l;
		let b = g ? `${g.luma.toFixed(3)},${g.contrast.toFixed(3)},${g.bright.toFixed(3)},${g.detail.toFixed(3)}` : "", x = `${t}|${String(T)}|${n}|${r}|${i}|${a?.join(",") ?? ""}|${o}|${u}|${_ ? f.toFixed(3) : ""}|${b}|${m}|${d ? h.toFixed(3) : ""}|${l.toFixed(3)}`;
		if (!e.material || x !== e.materialKey) {
			let p = (e) => Fe({
				kind: t,
				appearance: e,
				width: r,
				height: i,
				tint: a,
				floating: o,
				tintAmount: T,
				shadowLift: l
			}), v = _ ? Oe(p("light"), p("dark"), f) : p(n), y = ke(v, g, m, d ? h : void 0), b = u ? {
				...y,
				shadow: null
			} : y;
			e.material && gt(e.material, b) || (e.material = b), e.materialKey = x, e.options.shadowLift > 0 && (e.lifted = !0);
			let S = Math.ceil(s), C = Math.ceil(e.options.overhangY ?? s), w = ze(Lt, c);
			if (e.glassReach = w + S, e.glassReachY = w + C, e.options.bleed !== null) e.reach = e.options.bleed, e.reachY = e.options.bleed;
			else {
				let o = e.lifted ? Fe({
					kind: t,
					appearance: n,
					width: r,
					height: i,
					tint: a,
					floating: !0,
					tintAmount: T
				}) : v, s = ze(d ? ke(o, It, m) : o, c);
				e.reach = s + S, e.reachY = s + C;
			}
		}
		return e.material;
	}, Hn = (e) => {
		if (e.shapes) return e.shapes;
		let t = e.options.smoothing, n = [], r = !1;
		if (e.layers.size > 0) for (let i of e.layers.values()) for (let e = 0; e < i.length; e += 1) {
			let a = i[e];
			a.role === "body" && (r = !0), n.push(a.smoothing === void 0 ? {
				...a,
				smoothing: t
			} : a);
		}
		return e.options.body && !r && n.unshift({
			role: "body",
			rect: {
				x: 0,
				y: 0,
				width: e.size.width,
				height: e.size.height
			},
			radii: e.radii,
			smoothing: t,
			lift: 0,
			magnify: 1,
			alpha: 1,
			merge: 0,
			tint: null,
			light: 0
		}), e.shapes = n, n;
	}, Q = [], Un = 0, Wn = 0, Gn = null, Kn = !1, qn = 1 / 60, Jn = () => {
		let e = !1;
		for (let t of I.values()) if (te(t)) {
			e = !0;
			break;
		}
		e && !Gn ? Gn = ut(window, () => $.requestFrame()) : !e && Gn && (Gn.release(), Gn = null);
	}, Yn = !1, Xn = !1, Zn = (e, t) => {
		if (Ee.size === 0) return G = !1, K = !1, !1;
		Xn = Z.peek(), Yn = !0;
		let n = !1, r = !1;
		dn = e;
		for (let i = 0; i < Rt.length; i += 1) {
			let a = Rt[i];
			for (let [i, o] of Ee) if (o === a) try {
				i(e, t) && (n = !0, o && (r = !0, K = !0));
			} catch (e) {
				console.error(e);
			}
		}
		return dn = NaN, Yn = !1, G = n, K = r, r;
	}, Qn = (e) => {
		let t = e.surfaceParent;
		return t?.visible && M(t) ? t : null;
	}, $n = /* @__PURE__ */ new Map(), er = /* @__PURE__ */ new Set(), tr = (e, t) => {
		if (er.has(e)) return;
		er.add(e);
		let n = ve.get(e)?.[0];
		e.adaptParent = Qn(e) ?? (n && n !== e ? n : null), e.adaptParent && tr(e.adaptParent, t);
		let r = le(e), i = r.tintTone ?? r.appearance, a = M(e);
		if (!a) (e.adapt.tone !== i || e.adapt.shown) && (e.adapt = {
			...he(r.appearance),
			tone: i,
			labels: +(i === "dark")
		});
		else {
			let n = De(e.adapt, r, t, v.matches), i = e.adaptParent?.adapt, a = n.state;
			e.adapt = i && (a.tone !== i.tone || a.mix !== i.mix || a.labels !== i.labels || a.pending !== i.pending || a.pendingFor !== i.pendingFor) ? {
				...a,
				tone: i.tone,
				mix: i.mix,
				labels: i.labels,
				pending: i.pending,
				pendingFor: i.pendingFor
			} : a, n.moving && (G = !0);
		}
		let o = a ? e.adapt.tone : i, s = a && e.adapt.labels !== +(o === "dark");
		s !== e.fading && (e.fading = s, Q.push(() => {
			s ? e.element.setAttribute("data-lg-fading", "") : (e.element.removeAttribute("data-lg-fading"), Y?.invalidate(e.element));
		})), o !== e.tone && (e.tone = o, Q.push(() => {
			e.element.setAttribute("data-lg-tone", o), Y?.invalidate(e.element);
			for (let t of e.toneListeners) t(o);
		}));
	}, nr = 0, rr = () => {
		nr = 0, $.requestFrame();
	}, ir = [
		0,
		0,
		0,
		0
	], ar = (e, t) => {
		if (qn = t, P += 1, Kn = !1, je > 0) {
			$n.clear();
			for (let e of I.values()) e.measured || zn(e, $n);
			$n.clear();
		}
		let n = K, r = Zn(e, t);
		if (H = !1, B || z || !J || !Y) return !1;
		if (Ie) {
			Ie = !1, W = !0;
			let e = [];
			for (let t of I.keys()) t.isConnected && e.push(t);
			let t = o(e);
			for (let e of I.values()) {
				e.rank = t.get(e.element) ?? 0;
				let n = e.element.parentElement?.closest("[data-lg-surface]");
				e.surfaceParent = (n instanceof HTMLElement ? I.get(n) : void 0) ?? null;
			}
		}
		if (Le) {
			Le = !1;
			let e = Qt(I.values()), t = e.join();
			t !== Re && (Re = t, J.prepare(e));
		}
		let i = Z.peek() || !(U || n || r) && Z.active;
		i && (We += 1);
		let s = U || n || r || i;
		U = !1;
		let c = $n;
		c.clear();
		let u = !1;
		if (s || je > 0) {
			let e = h.enabled ? performance.now() : -1;
			try {
				for (let e of I.values()) (s || !e.measured) && (zn(e, c), u = !0);
			} finally {
				e >= 0 && h.tick(d.measure, performance.now() - e);
			}
		} else h.enabled && h.tick(d.measure, 0);
		(u || W) && (W = !1, Te(Qn));
		let f = er;
		f.clear();
		for (let e of I.values()) e.visible && tr(e, t);
		ue(), Be = !0;
		try {
			Y.flush();
		} catch (e) {
			return Q.length = 0, sr(`Could not capture the glass backdrop: ${e instanceof Error ? e.message : String(e)}`), !1;
		} finally {
			Be = !1;
		}
		h.mark("liquid-glass:first-capture");
		let p = Y.scrollDeltas();
		at = e, vt && !$t(p, lt) && ($e = e, s || (U = !0, $.requestFrame())), vt = !1, lt = p;
		let m = [], g = [], _ = window.innerWidth, v = window.innerHeight, y = window.devicePixelRatio || 1;
		(_ !== Ze.width || v !== Ze.height || y !== Ze.dpr) && (Ze = {
			width: _,
			height: v,
			dpr: y
		});
		let b = Ze;
		if (_ !== qe) for (let e of I.values()) e.room = null, e.cast && (e.cast.room = null);
		qe = _, Xe = v;
		let x = a.documentElement, S = I.size > 0 ? x.clientWidth : 0, C = I.size > 0 ? x.clientHeight : 0, w = I.size > 0 && x.scrollWidth - S <= Un + 1, T = I.size > 0 && x.scrollHeight - C <= Wn + 1, E = 0, D = 0, ee = Infinity;
		for (let t of I.values()) {
			let n = t.element.hasAttribute("data-lg-hidden");
			if (!t.visible || n) {
				(n || t.host === "sibling") && t.canvas.style.display !== "none" && t.turn?.shown !== !1 && (l && n ? (t.turn = {
					shown: !1,
					frame: R + 1
				}, V.add(t)) : Q.push(() => Tt(t, !1)), t.placed = null);
				continue;
			}
			let r = t.surfaceParent, i = l && !!r && r.element.hasAttribute("data-lg-revealing");
			if (i && t.enterFrom === 0) {
				let e = R + 1 - Math.max(en, r.enterFrom);
				if (r.enterFrom === 0 || e < Ut) continue;
				en = R + 1;
			}
			let o = Vn(t);
			if (i && t.placed && !t.pendingGeometry && t.sentShapes === t.shapes && (t.sentMaterial === o || t.specular !== null && t.specular.base === o && t.sentMaterial === t.specular.material) && !t.culled && (t.enterFrom === -1 || t.enterFrom > 0 && t.enterPolls < 2)) {
				let e = t.steadyPlace;
				e && e.screen === t.screen && e.size === t.size || (e = t.steadyPlace = {
					id: t.id,
					screen: t.screen,
					size: t.size
				}), g.push(e);
				continue;
			}
			if (te(t)) {
				let e = t.screen, n = pt(t.lightAngle, ft(Gn?.light ?? {}, e.x + e.width / 2, e.y + e.height / 2), qn);
				t.lightAngle = n.angle, n.moving && (Kn = !0);
				let r = Math.round(n.angle * 1e3) / 1e3, i = t.specular;
				i && i.base === o && i.material.lightAngle === r || (i = t.specular = {
					base: o,
					material: {
						...o,
						lightAngle: r
					}
				}), o = i.material;
			}
			let { reach: s, reachY: u } = t, d = t.size.width > 0 ? t.screen.width / t.size.width : 1, f = t.size.height > 0 ? t.screen.height / t.size.height : 1, p = s, h = u;
			if (t.style?.position !== "fixed") {
				let e = (S - (t.screen.x + t.screen.width)) / (d || 1);
				w && (p = Math.min(s, Math.max(0, Math.floor(e)))), E = Math.max(E, (s - Math.max(0, e)) * d);
				let n = (C - (t.screen.y + t.screen.height)) / (f || 1);
				T && (h = Math.min(u, Math.max(0, Math.floor(n)))), D = Math.max(D, (u - Math.max(0, n)) * f);
			}
			let { host: _, options: v } = t, y = l && _ === "child" && !v.floating && v.bleed === null;
			if (!y && t.cast) {
				let { canvas: e } = t.cast;
				t.cast = null, Q.push(() => e.remove());
			}
			if (y && !t.cast && v.body && s - t.glassReach >= Dt) {
				let e = tt(a);
				e.style.zIndex = "-2", t.cast = {
					canvas: e,
					bleed: [
						u,
						p,
						h,
						s
					],
					room: null
				}, J.attach(t.id, e, !0);
			}
			let { cast: x } = t;
			if (x) {
				let e = Ct(x.room, u, p, h, s);
				if (x.room = e, e) x.bleed = e;
				else {
					let e = x.bleed;
					(e[0] !== u || e[1] !== p || e[2] !== h || e[3] !== s) && (x.bleed = [
						u,
						p,
						h,
						s
					]);
				}
			}
			let O = Hn(t), k = u, A = p, ne = h, j = s;
			x && (k = Math.min(k, t.glassReachY), A = Math.min(A, t.glassReach), ne = Math.min(ne, t.glassReachY), j = Math.min(j, t.glassReach));
			let re = k, M = A, N = ne, P = j, ie = !0;
			if (y) {
				let n = Ge(v.lensHeight), r = Math.min(k, n.y), i = Math.min(A, n.x), a = Math.min(ne, n.y), o = Math.min(j, n.x);
				ie = k - r < Ue.worthPx && A - i < Ue.worthPx && ne - a < Ue.worthPx && j - o < Ue.worthPx || t.watch.wants(O, t.size, x ? 0 : s - t.glassReach, n, e), ie || (re = r, M = i, N = a, P = o);
			}
			let ae = Ct(t.room, re, M, N, P);
			t.room = ae;
			let oe = ae ? ae[0] : re, se = ae ? ae[1] : M, ce = ae ? ae[2] : N, le = ae ? ae[3] : P, F = t.bleed;
			(oe !== F[0] || se !== F[1] || ce !== F[2] || le !== F[3]) && (t.bleed = ae ?? [
				oe,
				se,
				ce,
				le
			]);
			let ue = t.placedBleed, de = x?.bleed ?? ue;
			if (ir[0] = Math.max(oe, ue[0], de[0]), ir[1] = Math.max(se, ue[1], de[1]), ir[2] = Math.max(ce, ue[2], de[2]), ir[3] = Math.max(le, ue[3], de[3]), t.culled = t.pendingGeometry === null && !nt(t.screen, t.size, ir, O, o.frost, b), t.culled) {
				_ === "sibling" && t.canvas.style.display !== "none" && (Q.push(() => Tt(t, !1)), t.placed = null);
				let e = t.steadyPlace;
				e && e.screen === t.screen && e.size === t.size || (e = t.steadyPlace = {
					id: t.id,
					screen: t.screen,
					size: t.size
				}), g.push(e);
				continue;
			}
			t.enterFrom === 0 && (t.enterFrom = R + 1, V.add(t));
			let fe = v.labelsInGlass && (!v.steady || t.labelsFrom > 0 || Y.settled(t.id));
			fe !== t.labelsShown && !t.labelsFrom && (t.labelsFrom = R + 1, t.labelsPolls = 0, V.add(t)), Number.isNaN(t.opacity) && (t.opacity = et(t.element, c)), t.placedBleed = t.bleed, ie && t.watch.until > e && (ee = Math.min(ee, t.watch.until));
			let pe = O !== t.sentShapes, me = o !== t.sentMaterial, I = x ? x.bleed : void 0;
			if (pe || me) {
				let e = {
					id: t.id,
					rank: t.rank,
					screen: t.screen,
					size: t.size,
					opacity: t.opacity,
					bleed: t.bleed,
					...I && { cast: I },
					labelsInGlass: fe
				};
				pe && (e.shapes = t.sentShapes = O), me && (e.material = t.sentMaterial = o), t.steadyUpdate = null, m.push(e);
			} else {
				let e = t.steadyUpdate;
				e && e.rank === t.rank && e.screen === t.screen && e.size === t.size && e.opacity === t.opacity && e.bleed === t.bleed && e.cast === I && e.labelsInGlass === fe || (e = t.steadyUpdate = {
					id: t.id,
					rank: t.rank,
					screen: t.screen,
					size: t.size,
					opacity: t.opacity,
					bleed: t.bleed,
					...I && { cast: I },
					labelsInGlass: fe
				}), m.push(e);
			}
			let { canvas: he, element: ge } = t, _e = _ === "child" ? -t.border.left : t.offset.left, ve = _ === "child" ? -t.border.top : t.offset.top, ye = _e - le, be = ve - oe, xe = t.size.width + le + se, Se = t.size.height + oe + ce, Ce = 0, we = 0, Te = 0, Ee = 0;
			if (x) {
				let e = x.bleed;
				Ce = _e - e[3], we = ve - e[0], Te = t.size.width + e[3] + e[1], Ee = t.size.height + e[0] + e[2];
			}
			let De = t.style ? ct(t.style, t.size, t.bleed) : null, Oe = t.placed, ke = Oe?.box ?? null, L = ke?.cast ?? null, Ae = ke === null || ke.left !== ye || ke.top !== be || ke.width !== xe || ke.height !== Se || x !== null != (L !== null) || x !== null && L !== null && (L.left !== Ce || L.top !== we || L.width !== Te || L.height !== Ee), z = _ === "child" ? he.parentNode !== ge || ge.firstChild !== he : he.nextSibling !== ge, B = x !== null && x.canvas.parentNode !== ge;
			if (Ae || Oe === null || Oe.host !== _ || !_t(Oe.mirrored, De) || z || B) {
				let e = x ? {
					left: Ce,
					top: we,
					width: Te,
					height: Ee
				} : null;
				if (B && e) {
					let n = x.canvas;
					Q.push(() => {
						bt(n, e), t.canvas.after(n);
					});
				}
				if (Ae || Oe === null || Oe.host !== _ || !_t(Oe.mirrored, De) || z) {
					let n = {
						left: ye,
						top: be,
						width: xe,
						height: Se,
						cast: e
					}, r = he.style.display !== "none", i = (Oe !== null || t.turn?.shown === !1) && !z && r, a = l && !r && !z && t.enterFrom === -1;
					a ? t.turn?.shown || (t.turn = {
						shown: !0,
						frame: R + 1
					}, V.add(t)) : t.turn = null, t.placed = {
						host: _,
						box: n,
						mirrored: De
					};
					let o = b.dpr;
					Q.push(() => {
						if (z && (it(he, ge, _), _ === "child" && ot(he)), De && Object.assign(he.style, De), a || Tt(t, !0), (i || a) && Ae) {
							let e = t.pendingGeometry ??= {
								boxes: [],
								polls: 0
							};
							e.boxes.length >= 12 && e.boxes.shift(), e.boxes.push({
								box: n,
								frame: R,
								pixels: {
									width: Math.min(8192, Math.max(1, Math.ceil(n.width * o))),
									height: Math.min(8192, Math.max(1, Math.ceil(n.height * o)))
								}
							}), V.add(t), hn ||= requestAnimationFrame(yn);
						} else t.pendingGeometry = null, xt(t, n);
					});
				}
			}
		}
		if (Un = E, Wn = D, nr &&= (window.clearTimeout(nr), 0), Number.isFinite(ee) && (nr = window.setTimeout(rr, Math.max(1, ee - e + 1))), R += 1, J.frame({
			sequence: R,
			time: e,
			viewport: b,
			scroll: p,
			surfaces: m,
			offscreen: g
		}), Q.length > 0) {
			let e = Q.splice(0);
			for (let t = 0; t < e.length; t += 1) e[t]();
		}
		return c.clear(), f.clear(), Kn && (G = !0), St.length && bn() && (Gt = R), !0;
	}, or = (e) => {
		Et(e), e.element.removeAttribute("data-lg-entered"), e.element.removeAttribute("data-lg-labels"), e.options.body && e.element.setAttribute("data-lg-fallback", "");
	};
	function sr(e) {
		if (!(B || z)) {
			B = e, console.warn(`Liquid Glass is unavailable, surfaces fall back to a translucent background: ${e}`), gn(), Y?.destroy(), Y = null, nn?.(), rn?.(), J?.dispose(), J = null;
			for (let e of I.values()) or(e);
			$.requestFrame(), q();
		}
	}
	let $ = {
		root: n,
		telemetry: h,
		get material() {
			return w;
		},
		get appearance() {
			return A();
		},
		get reducedMotion() {
			return v.matches;
		},
		controllers: l,
		get error() {
			return B;
		},
		addSurface: (e, t = {}) => {
			let n = I.get(e);
			if (n) return n.handle.update(t), n.handle;
			let r = Ae++, i = Zt.has(e.style.position) ? null : getComputedStyle(e), o = i !== null && i.position === "static", s = e.style.isolation, c = tt(a);
			e.prepend(c), o && (e.style.position = "relative"), s || (e.style.isolation = "isolate"), e.setAttribute("data-lg-surface", ""), e.setAttribute("data-lg-appearance", t.appearance ?? A());
			let l = qt(t.tint ?? null, e, i) ?? t.appearance ?? A();
			e.setAttribute("data-lg-tone", l);
			let u = {
				id: r,
				element: e,
				get size() {
					return d.size;
				},
				get radii() {
					return d.radii;
				},
				get smoothing() {
					return d.options.smoothing;
				},
				get tone() {
					return d.tone;
				},
				onTone(e) {
					return d.toneListeners.add(e), () => {
						d.toneListeners.delete(e);
					};
				},
				setShapes(e, t = "") {
					if (e.length === 0) {
						if (!d.layers.delete(t)) return;
					} else {
						if (d.layers.get(t) === e) return;
						d.layers.set(t, e);
					}
					d.shapes = null, $.requestFrame();
				},
				update(t) {
					let n = d.options, r = !1, i = !1, a = !1;
					if ("radius" in t) {
						let e = t.radius ?? null;
						zt(e, n.radius) || (n.radius = e, d.cssRadii = null, d.styleDirty = !0, d.measured && (d.measured = !1, je += 1), a = !0, r = !0);
					}
					if ("smoothing" in t) {
						let e = mt(t.smoothing);
						e !== n.smoothing && (n.smoothing = e, a = !0, r = !0);
					}
					if ("material" in t) {
						let e = t.material ?? null;
						e !== n.material && (n.material = e, i = !0, W = !0, r = !0);
					}
					if ("tint" in t) {
						let e = t.tint ?? null;
						e !== n.tint && (n.tint = e, i = !0, W = !0, r = !0);
					}
					if ("bleed" in t) {
						let e = t.bleed ?? null;
						e !== n.bleed && (n.bleed = e, i = !0, r = !0);
					}
					if ("overhang" in t) {
						let e = t.overhang ?? 0;
						e !== n.overhang && (n.overhang = e, i = !0, r = !0);
					}
					if ("overhangY" in t && t.overhangY !== n.overhangY && (n.overhangY = t.overhangY, i = !0, r = !0), "lensHeight" in t) {
						let e = t.lensHeight ?? 0;
						e !== n.lensHeight && (n.lensHeight = e, Le = !0, i = !0, r = !0);
					}
					if ("floating" in t) {
						let e = t.floating ?? !1;
						e !== n.floating && (n.floating = e, i = !0, W = !0, r = !0);
					}
					if ("appearance" in t) {
						let a = t.appearance ?? null;
						a !== n.appearance && (n.appearance = a, e.setAttribute("data-lg-appearance", j(d)), i = !0, W = !0, r = !0);
					}
					if ("body" in t) {
						let i = t.body ?? !0;
						i !== n.body && (n.body = i, Le = !0, a = !0, W = !0, r = !0, e.toggleAttribute("data-lg-fallback", n.body && (!!B || d.enterFrom !== -1 && Wt(e, !0))), Y?.invalidate(e));
					}
					if ("adaptive" in t) {
						let e = t.adaptive ?? null;
						e !== n.adaptive && (n.adaptive = e, i = !0, W = !0, r = !0);
					}
					if ("shadowLift" in t) {
						let e = t.shadowLift ?? 0;
						e !== n.shadowLift && (n.shadowLift = e, r = !0);
					}
					if ("steady" in t) {
						let e = t.steady ?? !1;
						e !== n.steady && (n.steady = e, r = !0);
					}
					if ("specular" in t) {
						let e = t.specular ?? null;
						e !== n.specular && (n.specular = e, Jn(), r = !0);
					}
					if ("labelsInGlass" in t) {
						let i = t.labelsInGlass ?? !1;
						i !== n.labelsInGlass && (n.labelsInGlass = i, d.labelsFrom = 0, (!n.steady || n.labelsInGlass) && (d.labelsShown = !1, e.removeAttribute("data-lg-labels")), e.toggleAttribute("data-lg-ink", n.labelsInGlass && (b.matches || n.steady)), Y?.invalidate(e), r = !0);
					}
					r && (i && (d.material = null), a && (d.shapes = null), $.requestFrame());
				},
				remove() {
					if (I.has(e)) {
						I.delete(e), d.measured || --je, V.delete(d), Le = !0, Jn(), an.delete(r), d.toneListeners.clear(), d.computedStyle = null, Dn?.unobserve(e), !B && !z && J?.detach(r), Et(d), s || (e.style.isolation = ""), o && (e.style.position = "");
						for (let t of [
							"data-lg-surface",
							"data-lg-labels",
							"data-lg-ink",
							"data-lg-entered",
							"data-lg-fallback",
							"data-lg-appearance",
							"data-lg-tone",
							"data-lg-fading"
						]) e.removeAttribute(t);
						Ie = !0, z || Y?.invalidate(e), $.requestFrame();
					}
				}
			}, d = {
				id: r,
				element: e,
				canvas: c,
				options: {
					radius: t.radius ?? null,
					smoothing: mt(t.smoothing),
					material: t.material ?? null,
					tint: t.tint ?? null,
					labelsInGlass: t.labelsInGlass ?? !1,
					bleed: t.bleed ?? null,
					overhang: t.overhang ?? 0,
					overhangY: t.overhangY,
					lensHeight: t.lensHeight ?? 0,
					floating: t.floating ?? !1,
					appearance: t.appearance ?? null,
					body: t.body ?? !0,
					adaptive: t.adaptive ?? null,
					shadowLift: t.shadowLift ?? 0,
					steady: t.steady ?? !1,
					specular: t.specular ?? null
				},
				lightAngle: dt,
				specular: null,
				sentMaterial: null,
				sentShapes: null,
				steadyUpdate: null,
				steadyPlace: null,
				lifted: t.liftable ?? !1,
				adapt: {
					...he(t.appearance ?? A()),
					tone: l,
					labels: +(l === "dark")
				},
				tone: l,
				adaptParent: null,
				fading: !1,
				toneListeners: /* @__PURE__ */ new Set(),
				layers: /* @__PURE__ */ new Map(),
				shapes: null,
				cssRadii: null,
				styleDirty: !0,
				surfaceParent: null,
				radii: g({
					width: 0,
					height: 0
				}),
				size: {
					width: 0,
					height: 0
				},
				border: {
					left: 0,
					top: 0
				},
				screen: {
					x: 0,
					y: 0,
					width: 0,
					height: 0
				},
				opacity: 1,
				visible: !1,
				culled: !1,
				measured: !1,
				material: null,
				materialKey: "",
				materialInputs: {
					kind: null,
					tintAmount: void 0,
					look: null,
					width: NaN,
					height: NaN,
					tint: null,
					floating: !1,
					exiting: !1,
					flipping: !1,
					mix: NaN,
					levels: null,
					tone: null,
					adapts: !1,
					labels: NaN,
					shadowLift: NaN
				},
				tintCache: {
					raw: null,
					dynamic: !1,
					rgba: null,
					tone: null,
					frame: -1
				},
				reach: 0,
				reachY: 0,
				glassReach: 0,
				glassReachY: 0,
				bleed: [
					0,
					0,
					0,
					0
				],
				placedBleed: [
					0,
					0,
					0,
					0
				],
				room: null,
				cast: null,
				watch: Ke(),
				turn: null,
				host: "child",
				offset: {
					left: 0,
					top: 0
				},
				style: null,
				computedStyle: i,
				visibilityChecked: -1,
				placed: null,
				pendingGeometry: null,
				enterFrom: 0,
				enterPolls: 0,
				labelsShown: !1,
				labelsFrom: 0,
				labelsPolls: 0,
				rank: 0,
				handle: u
			};
			return I.set(e, d), je += 1, Jn(), an.set(r, d), Dn?.observe(e, { box: "border-box" }), Ie = !0, Le = !0, B ? or(d) : (Wt(e, d.options.body) && e.setAttribute("data-lg-fallback", ""), J?.attach(r, c), Y?.invalidate(e)), $.requestFrame(), J && Y && ln(), u;
		},
		surfaceOf(e) {
			return e instanceof HTMLElement ? I.get(e)?.handle ?? null : null;
		},
		animate(e, t) {
			return Ee.set(e, t?.movesLayout ?? !0), $.requestFrame(), () => {
				Ee.delete(e);
			};
		},
		addSource(e) {
			if (Y) return Y.addSource(e);
			if (z || B) return () => {};
			let t = {
				element: e,
				stop: null
			};
			return tn.add(t), () => {
				tn.delete(t), t.stop?.();
			};
		},
		invalidate(e) {
			l && e instanceof HTMLElement && I.has(e) && (U = !0), Y?.invalidate(e), $.requestFrame();
		},
		requestFrame() {
			z || (H = !0, mn.wake());
		},
		get layoutChanged() {
			return U || K || (Yn ? Xn : Z.peek());
		},
		frameOf(e) {
			let t = I.get(e)?.pendingGeometry;
			return {
				next: R + 1,
				shown: t ? -1 : Xt
			};
		},
		glide(e, t, n) {
			v.matches && un !== C ? (un.set(e, null, 0), C.set(e, t, 0)) : un.set(e, t, Number.isNaN(dn) ? performance.now() : dn, n);
		},
		drawn() {
			return z || B ? Promise.resolve() : new Promise((e) => {
				St.push(e), R > 0 && Xt >= R && bn() ? q() : $.requestFrame();
			});
		},
		configure(e) {
			let t = !1, n = !1, r = !1;
			if (e.material !== void 0 && e.material !== w && (w = e.material, t = !0, r = !0), "tintAmount" in e && e.tintAmount !== T && (T = e.tintAmount, t = !0, r = !0), e.appearance !== void 0 && e.appearance !== x && (x = e.appearance, n = !0, t = !0, r = !0), e.telemetry !== void 0 && e.telemetry !== h.enabled && h.setEnabled(e.telemetry), e.adaptive !== void 0 && e.adaptive !== D && (D = e.adaptive, t = !0, r = !0), e.specular !== void 0 && e.specular !== k && (k = e.specular, Jn(), r = !0), t || n) {
				for (let e of I.values()) t && (e.material = null), n && e.element.setAttribute("data-lg-appearance", j(e));
				W = !0;
			}
			"backdrop" in e && e.backdrop !== E && (E = e.backdrop, ue(!0), r = !0), r && $.requestFrame();
		},
		createDragPad(e, t) {
			return l ? Ve(e, t, {
				addSampler(e) {
					return L.add(e), () => L.delete(e);
				},
				wake: () => mn.wake(),
				telemetry: h
			}) : null;
		},
		destroy() {
			if (!z) {
				z = !0, window.clearTimeout(nr), gn(), q();
				for (let e of I.values()) e.handle.remove();
				mn.destroy(), B || Y?.destroy(), nn?.(), rn?.(), J?.dispose(), Tn.disconnect(), kn.disconnect(), Dn?.disconnect(), Z.destroy(), An.abort(), _.removeEventListener?.("change", Ln), fn?.remove(), pn?.destroy(), un.destroy(), Ee.clear(), L.clear(), tn.clear(), de.length = 0, fe = null, ve.clear(), Q.length = 0, En.length = 0, $n.clear(), er.clear(), V.clear(), Me.clear(), Ne.clear(), je = 0, an.clear();
			}
		}
	};
	return mn.wake(), Jt ? sn(Jt.createRenderClient, Jt.createCapture) : Promise.all([import("./client-DCmrzBwE.js"), import("./capture-BCKrLgfr.js")]).then(([e, t]) => {
		Yt(e.createRenderClient, t.createCapture), sn(e.createRenderClient, t.createCapture);
	}, (e) => sr(`The glass engine failed to load: ${e instanceof Error ? e.message : String(e)}`)), $;
}
var Zt = /* @__PURE__ */ new Set([
	"relative",
	"absolute",
	"fixed",
	"sticky"
]);
function Qt(e) {
	let t = !1, n = !1;
	for (let { options: r } of e) r.lensHeight > 0 && (r.body ? n = !0 : t = !0);
	let r = [];
	return t && r.push("thumb"), n && r.push("lens"), r;
}
function $t(e, t) {
	if (e.length !== t.length) return !1;
	for (let n = 0; n < e.length; n += 1) if (e[n] !== t[n]) return !1;
	return !0;
}
// ../../../userdata/providers/antigravity/7be9b928ae8cba283f02640839db79b9ad29c4740201527659e873129d9e1991/antigravity-acp/brain/d689f2c5-3795-4f00-992a-fa85a9936196/scratch/unzoid-liquid-glass/packages/liquid-glass/src/motion/constants.ts
var en = {
	pullLimit: 32,
	actionLimit: 4
}, q = {
	settle: {
		dampingRatio: .85,
		response: .4
	},
	follow: {
		dampingRatio: .85,
		response: .2
	},
	size: {
		dampingRatio: 1,
		response: .25
	},
	releaseDistance: 8
}, J = {
	fade: {
		dampingRatio: 1,
		response: .16
	},
	slide: {
		dampingRatio: .9,
		response: .15
	},
	ink: .48
}, Y = {
	fade: {
		dampingRatio: 1,
		response: .28
	},
	slide: {
		dampingRatio: .9,
		response: .15
	},
	leadSeconds: .012,
	maxLead: .18
}, X = {
	follow: {
		dampingRatio: 1,
		response: .4
	},
	seek: {
		dampingRatio: .8,
		response: .4
	},
	pullLimit: 12,
	trackSqueeze: 4 / 6,
	stretch: .73,
	drift: .77,
	projection: .099,
	minimumProjection: 10
}, tn = {
	travel: {
		dampingRatio: 1,
		response: .3
	},
	wellOn: {
		dampingRatio: 1,
		response: .68
	},
	wellOff: {
		dampingRatio: 1,
		response: .4
	},
	pullLimit: 12,
	tapSlop: 6,
	dragCommit: 25
};
// ../../../userdata/providers/antigravity/7be9b928ae8cba283f02640839db79b9ad29c4740201527659e873129d9e1991/antigravity-acp/brain/d689f2c5-3795-4f00-992a-fa85a9936196/scratch/unzoid-liquid-glass/packages/liquid-glass/src/motion/shape.ts
function nn(e, t, n, r) {
	let i = {
		role: e,
		rect: t,
		radii: n,
		lift: r?.lift ?? 0,
		magnify: r?.magnify ?? 1,
		alpha: r?.alpha ?? 1,
		merge: r?.merge ?? 0,
		tint: r?.tint ?? null,
		light: r?.light ?? 0
	};
	return r && (r.expansion !== void 0 && (i.expansion = r.expansion), r.stretchLabels && (i.stretchLabels = !0), r.selectionColor && (i.selectionColor = r.selectionColor), r.selectionLens && (i.selectionLens = r.selectionLens), r.smoothing !== void 0 && (i.smoothing = r.smoothing)), i;
}
function rn(e, t, n = .001) {
	if (e.length !== t.length) return !1;
	for (let r = 0; r < e.length; r += 1) {
		let i = e[r], a = t[r];
		if (!i || !a || i.role !== a.role || i.tint !== a.tint || i.selectionColor !== a.selectionColor || i.selectionLens !== a.selectionLens || i.stretchLabels !== a.stretchLabels || i.taperMerge !== a.taperMerge || i.smoothing !== a.smoothing || Math.abs(i.rect.x - a.rect.x) > n || Math.abs(i.rect.y - a.rect.y) > n || Math.abs(i.rect.width - a.rect.width) > n || Math.abs(i.rect.height - a.rect.height) > n || Math.abs(i.radii[0] - a.radii[0]) > n || Math.abs(i.radii[1] - a.radii[1]) > n || Math.abs(i.radii[2] - a.radii[2]) > n || Math.abs(i.radii[3] - a.radii[3]) > n || Math.abs(i.lift - a.lift) > n || Math.abs((i.expansion ?? i.lift) - (a.expansion ?? a.lift)) > n || Math.abs(i.magnify - a.magnify) > n || Math.abs(i.alpha - a.alpha) > n || Math.abs(i.merge - a.merge) > n || Math.abs(i.light - a.light) > n) return !1;
	}
	return !0;
}
// ../../../userdata/providers/antigravity/7be9b928ae8cba283f02640839db79b9ad29c4740201527659e873129d9e1991/antigravity-acp/brain/d689f2c5-3795-4f00-992a-fa85a9936196/scratch/unzoid-liquid-glass/packages/liquid-glass/src/motion/press.ts
var an = {
	response: .1,
	dampingRatio: 1
}, on = {
	response: .5,
	dampingRatio: 1
};
function sn(e, t, n, r, i) {
	let a = e - t, o = x(e, 0, n) - x(t, 0, n);
	return Math.sign(a) * Math.min(r / Math.max(1, n), (Math.abs(a) - .75 * Math.abs(o)) / i);
}
function cn(e, t) {
	Math.abs(e.value - e.target) * t < .01 && Math.abs(e.velocity) * t < .2 && N(e, e.target);
}
function ln(e, t) {
	let n = Math.max(e, t), r = n < 120, i = r ? 0 : x((Math.min(e, t) - 44) / 116, 0, 1), a = r ? 0 : x((n - 44) / 116, 0, 1);
	return {
		scale: n > 0 ? 1 + (16 - 12 * i) / n : 1,
		threshold: r ? 2e3 : 6e3 + 18e3 * i,
		tracking: {
			response: .262 + .052 * a,
			dampingRatio: .625
		},
		release: {
			response: .4 - .04 * a,
			dampingRatio: .375 + .225 * a
		}
	};
}
function un(e, t = 0) {
	return ln(e, t).scale;
}
function dn(e, t, n, r) {
	let { scale: i, threshold: a } = ln(e, t), o = (e) => Math.min(en.pullLimit / Math.max(1, e), r / a), s = o(t), c = 1 + 1.25 * (i - 1 + s) + .25 * o(e);
	return (n + 1.25 * s * t) * c;
}
function fn(e = {}) {
	let t = 0, n = 0, r = ln(t, n), i = !1, a = !1, o = 0, s = 0, c = 0, l = k(1), u = k(), d = k(), f = k(), p = k(), m = [
		l,
		u,
		d,
		f,
		p
	], h = e.pullLimit ?? en.pullLimit, g = () => e.reducedMotion?.() ?? !1;
	function _(i, a = o, c = s) {
		let m = i ? r.tracking : r.release, g = sn(a, o, t, h, r.threshold), _ = sn(c, s, n, h, r.threshold);
		D(l, i ? e.scale ?? r.scale : 1, m), D(u, g * t, m), D(d, _ * n, m), D(f, Math.abs(g) - Math.abs(_), m), D(p, Number(i), i ? an : on);
	}
	return {
		get pressed() {
			return i;
		},
		get revision() {
			return c;
		},
		save() {
			let e = T(m), t = a;
			return () => {
				e(), a = t;
			};
		},
		size(e, a) {
			(t !== e || n !== a) && (c += 1, t = e, n = a, r = ln(e, a), i && _(!0));
		},
		press(e) {
			c += 1, o = e ? e.x : t / 2, s = e ? e.y : n / 2, a = !1, i = !0, _(!0);
		},
		move(e) {
			i && !g() && (c += 1, _(!0, e.x, e.y));
		},
		release() {
			i && (c += 1, i = !1, (a || g()) && _(!1));
		},
		advance(e) {
			if (g() ? (N(l, 1), N(u, 0), N(d, 0), N(f, 0), N(p, Number(i))) : (M(l, e), M(u, e), M(d, e), M(f, e), M(p, e), !a && e > 0 && (a = !0, !i && p.target && _(!1))), !i && a) {
				let e = Math.max(t, n);
				cn(u, 1), cn(d, 1), cn(l, e), cn(f, e);
			}
			let r = l.value, o = Math.max(.01, r + f.value), s = Math.max(.01, r - f.value), c = t * o, m = n * s, h = {
				x: t / 2 + u.value * o - c / 2,
				y: n / 2 + d.value * s - m / 2,
				width: c,
				height: m
			}, v = Math.min(t, n);
			return {
				body: h,
				scale: r,
				radiusScale: v > 0 ? Math.min(c, m) / v : 1,
				light: p.value,
				moving: l.active || u.active || d.active || f.active || p.active
			};
		}
	};
}
var pn = (e, t) => [nn("body", e.body, l(h(t, e.radiusScale ?? e.scale), e.body), {
	light: e.light,
	stretchLabels: !0
})];
// ../../../userdata/providers/antigravity/7be9b928ae8cba283f02640839db79b9ad29c4740201527659e873129d9e1991/antigravity-acp/brain/d689f2c5-3795-4f00-992a-fa85a9936196/scratch/unzoid-liquid-glass/packages/liquid-glass/src/motion/deform.ts
function Z(e, t, n) {
	let r = x(e, t, n), i = (n - t) / 3;
	return i > 0 ? r + i * Math.tanh(.55 * (e - r) / i) : r;
}
function mn() {
	let e = k(1), t = k(1), n = k(), r = [
		e,
		t,
		n
	], i = null, a = 0, o = 0, s = !1, c = 0, l = -1, u = {
		response: .444,
		dampingRatio: .56
	};
	function d() {
		i = null, s = !1, a = o = c = 0, N(e, 1), N(t, 1), N(n, 0);
	}
	function f(r, f, p, m) {
		if (p <= 0 || m <= 0) return d();
		c += r;
		let h = f + n.value * e.value;
		if (i === null || c > .05 + 1e-9) s = !1, i = h, a = o = c = 0;
		else if (c >= .4 / 120) {
			let e = i + .3 * (h - i), t = s ? .3 : 1, n = a + t * ((e - i) / c - a), r = (Math.abs(n) - Math.abs(a)) / c;
			o += t * (r - o), a = n, i = e, s = !0, c = 0;
		}
		M(e, r), M(t, r), M(n, r);
		let g = x((Math.min(p, m) - 37) / 33, 0, 1), _ = 10 + 90 * g, v = .9 - .15 * g, y = 1.1 + .05 * g, b = Math.abs(o) < .001 ? 0 : o / (2e3 + 500 * g), S = Math.min(y, 1 + _ / p), C = Math.max(v, 1 - _ / m), w = Z(1 + b * (S - 1), Math.max(v, 1 - _ / p), S), T = Z(1 + b * (C - 1), C, Math.min(y, 1 + _ / m)), E = (1 - w) * p / 2 * (a < -.001 ? -1 : 1);
		g !== l && (l = g, u = {
			response: .444 + .056 * g,
			dampingRatio: .56 + .34 * g
		}), (e.target !== w || e.active) && D(e, w, u), (t.target !== T || t.active) && D(t, T, u), (n.target !== E || n.active) && D(n, E, u);
	}
	return {
		advance: f,
		reset: d,
		save() {
			let e = T(r), t = {
				position: i,
				velocity: a,
				acceleration: o,
				sampled: s,
				elapsed: c
			};
			return () => {
				e(), {position: i, velocity: a, acceleration: o, sampled: s, elapsed: c} = t;
			};
		},
		get sx() {
			return e.value;
		},
		get sy() {
			return t.value;
		},
		get offset() {
			return n.value * e.value;
		},
		get moving() {
			return e.active || t.active || n.active;
		}
	};
}
// ../../../userdata/providers/antigravity/7be9b928ae8cba283f02640839db79b9ad29c4740201527659e873129d9e1991/antigravity-acp/brain/d689f2c5-3795-4f00-992a-fa85a9936196/scratch/unzoid-liquid-glass/packages/liquid-glass/src/motion/lift.ts
var hn = {
	response: .25,
	dampingRatio: 1,
	impulse: 0
}, gn = {
	response: .27,
	dampingRatio: .625,
	impulse: .032
}, _n = {
	response: .5,
	dampingRatio: .7,
	impulse: .016
}, vn = {
	response: .4,
	dampingRatio: 1,
	impulse: 0
};
function yn(e, t, n) {
	let r = (t - e.target) * (2 * Math.PI / n.response) ** 2 * n.impulse;
	D(e, t, n, e.velocity + r);
}
function bn(e) {
	let t = k(), n = k(), r = 0, i = 0, a = null;
	function o(e) {
		let i = Math.max(0, e - r) / 1e3;
		M(t, i), M(n, i), r = Math.max(r, e);
	}
	function s(r) {
		a !== null && r >= a && (o(a), a = null, yn(t, 0, e ? _n : hn), yn(n, 0, vn)), o(r);
	}
	return {
		press(r) {
			s(r), a = null, i = r, t.target !== 1 && (yn(t, 1, e ? gn : hn), yn(n, 1, e ? gn : hn));
		},
		release(e) {
			t.target === 1 && (a = Math.max(e, i + 220)), s(e);
		},
		reset(e) {
			a = null, N(t, Number(e)), N(n, Number(e));
		},
		advance: s,
		save() {
			let e = T([t, n]), o = {
				time: r,
				raisedAt: i,
				lowerAt: a
			};
			return () => {
				e(), {time: r, raisedAt: i, lowerAt: a} = o;
			};
		},
		get raised() {
			return t.target === 1;
		},
		get expansion() {
			return t.value;
		},
		get progress() {
			return x(n.value, 0, 1);
		},
		get moving() {
			return a !== null || t.active || n.active;
		}
	};
}
// ../../../userdata/providers/antigravity/7be9b928ae8cba283f02640839db79b9ad29c4740201527659e873129d9e1991/antigravity-acp/brain/d689f2c5-3795-4f00-992a-fa85a9936196/scratch/unzoid-liquid-glass/packages/liquid-glass/src/motion/lens.ts
function xn(e, t, n = {}) {
	let r = e, i = () => n.reducedMotion?.() ?? !1, a = n.profile === "segmented", o = bn(!1), s = mn(), c = fn(n);
	c.size(r.bar.width, r.bar.height);
	let l = a ? 24 : 16, u = (e) => {
		let t = r.segments[x(e, 0, Math.max(0, r.segments.length - 1))];
		return t ? t.x + t.width / 2 : r.bar.x + r.bar.width / 2;
	}, d = !1, f = 0, p = 0, m = () => {
		let e = r.segments.length;
		d = e > 1 && u(0) > u(e - 1), f = u(d ? e - 1 : 0), p = u(d ? 0 : e - 1);
	};
	m();
	let h = {
		width: 0,
		height: 0,
		y: 0
	}, g = (e) => {
		let t = r.segments, n = t.length;
		if (n === 0) return h.width = r.bar.height, h.height = r.bar.height, h.y = r.bar.y + r.bar.height / 2, h;
		let i = t[d ? n - 1 : 0], a = i.x + i.width / 2, o = i.width, s = i.height, c = i.y + i.height / 2;
		if (e <= a || n === 1) return h.width = o, h.height = s, h.y = c, h;
		for (let r = 1; r < n; r += 1) {
			let i = t[d ? n - 1 - r : r], l = i.x + i.width / 2, u = i.width, f = i.height, p = i.y + i.height / 2;
			if (e <= l) {
				let t = l > a ? (e - a) / (l - a) : 0;
				return h.width = o + (u - o) * t, h.height = s + (f - s) * t, h.y = c + (p - c) * t, h;
			}
			a = l, o = u, s = f, c = p;
		}
		return h.width = o, h.height = s, h.y = c, h;
	}, _ = k(u(t)), v = k(g(_.value).width), y = {
		index: null,
		alpha: k(),
		x: k(_.value)
	}, b = null, S = !1;
	function C(e, t, n, a = !0) {
		let o = r.segments[e]?.width ?? v.value;
		!a || i() ? (N(_, t), N(v, o)) : ((_.target !== t || _.active) && D(_, t, n), v.target !== o && D(v, o, q.size));
	}
	function w(e) {
		if (!a) return te(r.segments, t, e);
		let n = t, i = Infinity, o = r.segments;
		for (let t = 0; t < o.length; t += 1) {
			let r = o[t], a = Math.max(r.x - e, e - r.x - r.width);
			a < i && (n = t, i = a);
		}
		return n;
	}
	let T = () => {
		let e = y.index;
		return !a || e === null || b || o.progress > .001 || e === t || e < 0 || e >= r.segments.length || r.disabled?.[e] ? null : e;
	}, ee = (e) => {
		let { alpha: t, x: n } = y, r = T();
		if (r !== null) {
			let e = u(r);
			i() || t.value <= .001 ? N(n, e) : n.target !== e && D(n, e, J.slide);
		}
		let a = r === null ? 0 : 1;
		i() ? N(t, a) : t.target !== a && D(t, a, J.fade), M(t, e), M(n, e);
	};
	return {
		get selected() {
			return t;
		},
		get touching() {
			return !!b;
		},
		get dragging() {
			return b?.dragged ?? !1;
		},
		layout(e) {
			r = e, m(), c.size(e.bar.width, e.bar.height), t = x(t, 0, Math.max(0, e.segments.length - 1)), b && !e.segments[b.index] && (b = null, c.release(), o.reset(!1), s.reset()), b || C(t, u(t), q.settle, _.active || v.active);
		},
		hover(e) {
			y.index = e;
		},
		press(e, n, s = performance.now()) {
			!r.disabled?.[e] && r.segments[e] && (S = !1, b = {
				index: e,
				origin: n.x,
				highlighted: e,
				dragged: !1
			}, N(y.alpha, 0), !a && !i() && c.press({
				x: n.x - r.bar.x,
				y: n.y - r.bar.y
			}), (!a || t === e || i()) && (C(e, u(e), q.settle), i() || o.press(s)));
		},
		move(e) {
			if (!b) return;
			let { bar: n } = r, o = e.x - b.origin, s = w(e.x);
			if (a && b.index !== t && (e.x < n.x - 70 || e.x >= n.x + n.width + 70 || e.y < n.y - 70 || e.y >= n.y + n.height + 70)) {
				b.highlighted = -1;
				return;
			}
			if (s >= 0 && (b.highlighted = s), a && b.index !== t && !i() || (!a && !i() && c.move({
				x: e.x - n.x,
				y: e.y - n.y
			}), o === 0 && !b.dragged)) return;
			b.dragged = !0;
			let l = u(b.index) + o, d = x(l, f, p), m = v.target / 2, h = a ? d + (f === p || i() ? 0 : E(l - d, 12)) : x(l, n.x + m, Math.max(n.x + m, n.x + n.width - m));
			C(b.highlighted, h, q.follow);
		},
		release(e, n = performance.now()) {
			if (!b) return t;
			let { highlighted: s } = b;
			return b = null, a || c.release(), e && !r.disabled?.[s] && r.segments[s] && (a && t !== s && !o.raised && !i() && o.press(n), t = s), C(t, u(t), q.settle), S = !a && o.raised && Math.abs(_.value - _.target) >= q.releaseDistance, S || o.release(n), t;
		},
		select(e, n = !0) {
			b || (t = e, C(e, u(e), q.settle, n), (!n || i()) && (S = !1, o.reset(!1), s.reset()));
		},
		advance(e, n) {
			i() && (S = !1, o.reset(!1), N(_, _.target), N(v, v.target)), M(_, e), M(v, e), S && Math.abs(_.value - _.target) < q.releaseDistance && (S = !1, o.release(n)), o.advance(n), ee(e);
			let u = r.bar, d = a ? null : c.advance(e), f = d ? {
				...d.body,
				x: u.x + d.body.x,
				y: u.y + d.body.y
			} : u, p = u.width ? f.width / u.width : 1, m = u.height ? f.height / u.height : 1, h = g(_.value), b = h.height, C = h.y, w = +!!o.raised;
			o.raised || o.moving ? s.advance(e, f.x + (_.value - u.x) * p, v.target + l * w, b + 16 * w) : s.reset();
			let T = (v.value + l * o.expansion) * s.sx * p, E = (b + 16 * o.expansion) * s.sy * m, D = {
				x: f.x + (_.value - u.x + s.offset) * p - T / 2,
				y: f.y + (C - u.y) * m - E / 2,
				width: T,
				height: E
			}, O = o.progress, k = x(y.alpha.value, 0, 1), te = null;
			if (k > .001) {
				let e = g(y.x.value);
				te = {
					x: y.x.value - e.width / 2,
					y: e.y - e.height / 2,
					width: e.width,
					height: e.height
				};
			}
			return {
				bar: f,
				barLight: d?.light ?? 0,
				pill: D,
				lens: D,
				pillAlpha: 1 - O < 1 / 512 ? 0 : 1 - O,
				lensAlpha: O < 1 / 512 ? 0 : Math.min(1, 4 * O),
				lift: O,
				expansion: o.expansion,
				magnify: 1 + (a ? .19 : .16) * o.expansion,
				hoverPill: te,
				hoverAlpha: k,
				selected: t,
				moving: !!d?.moving || _.active || v.active || o.moving || s.moving || S || y.alpha.active || y.x.active
			};
		}
	};
}
function Sn(e, t) {
	let n = t.bar === "capsule" ? f("capsule", e.bar) : l(h(f(t.bar, t.restBar), Math.min(e.bar.width, e.bar.height) / Math.max(1, Math.min(t.restBar.width, t.restBar.height))), e.bar), r = [nn("body", e.bar, n, {
		light: t.tabBar ? 0 : e.barLight,
		selectionColor: t.selectionColor
	})];
	return e.hoverPill && e.hoverAlpha > .001 && r.push(nn("pill", e.hoverPill, Cn(e.bar, e.hoverPill, n, t.segment), { alpha: e.hoverAlpha * J.ink })), e.pillAlpha > .001 && r.push(nn("pill", e.pill, Cn(e.bar, e.pill, n, t.segment), { alpha: e.pillAlpha })), e.lensAlpha > .001 && r.push(nn("lens", e.lens, f("capsule", e.lens), {
		alpha: e.lensAlpha,
		lift: e.lift,
		expansion: e.expansion,
		magnify: e.magnify,
		selectionLens: t.tabBar ? "tab" : "segment"
	})), r;
}
function Cn(e, t, n, r) {
	if (r !== null) return f(r, t);
	let i = Math.max(0, Math.min(t.y - e.y, e.y + e.height - t.y - t.height)), a = Math.min(t.width, t.height) / 2;
	return [
		Math.min(a, Math.max(0, n[0] - i)),
		Math.min(a, Math.max(0, n[1] - i)),
		Math.min(a, Math.max(0, n[2] - i)),
		Math.min(a, Math.max(0, n[3] - i))
	];
}
function wn(e, t, n = Infinity) {
	let r = e.bar, i = t === "tabBar", a = r.y + r.height / 2, o = 0, s = 0, c = r.height / 2;
	for (let t = 0; t < e.segments.length; t += 1) {
		let n = e.segments[t];
		n.height > o && (o = n.height), n.width > s && (s = n.width);
		let r = Math.abs(n.y + n.height / 2 - a) + (n.height + 16) * .7;
		r > c && (c = r);
	}
	let l = o + 16;
	i && (c = dn(r.width, r.height, c, n));
	let u = s + (i ? 16 : 24), d = Math.max((l * 1.4 - r.height) / 2, u * .26 + 12);
	return {
		lensHeight: Math.ceil(l),
		overhangY: Math.ceil(c - r.height / 2),
		overhang: Math.ceil(d + (i ? 66 : 12))
	};
}
// ../../../userdata/providers/antigravity/7be9b928ae8cba283f02640839db79b9ad29c4740201527659e873129d9e1991/antigravity-acp/brain/d689f2c5-3795-4f00-992a-fa85a9936196/scratch/unzoid-liquid-glass/packages/liquid-glass/src/motion/highlight.ts
function Tn(e, t) {
	let n = e.target - e.value;
	return e.velocity * n <= 0 ? 0 : Math.sign(n) * Math.min(Math.abs(n), Math.abs(e.velocity) * Y.leadSeconds, t * Y.maxLead);
}
function En(e = {}) {
	let t = k(), n = k(), r = k(), i = k(), a = k(0), o, s = !1, c = (e, a) => {
		a ? (D(t, e.x, Y.slide), D(n, e.y, Y.slide), D(r, e.width, Y.slide), D(i, e.height, Y.slide)) : (N(t, e.x), N(n, e.y), N(r, e.width), N(i, e.height));
	};
	return {
		target(l, u) {
			if (!l) {
				s && D(a, 0, Y.fade), s = !1, o = void 0;
				return;
			}
			let d = e.reducedMotion?.() ?? !1;
			if (a.value < .01 && !s) c(l, !1);
			else if (u !== void 0 && u === o) {
				let e = l.x - t.target, a = l.y - n.target;
				(e !== 0 || a !== 0 || l.width !== r.target || l.height !== i.target) && (t.value += e, n.value += a, t.target = l.x, n.target = l.y, t.active || N(t, l.x), n.active || N(n, l.y), D(r, l.width, Y.slide), D(i, l.height, Y.slide), d && c(l, !1));
			} else c(l, !d);
			o = u, s || D(a, 1, Y.fade), s = !0;
		},
		advance(e) {
			let o = M(t, e);
			o = M(n, e) || o, o = M(r, e) || o, o = M(i, e) || o, o = M(a, e) || o;
			let s = Tn(t, r.value), c = Tn(n, i.value);
			return {
				rect: {
					x: t.value + Math.min(s, 0),
					y: n.value + Math.min(c, 0),
					width: r.value + Math.abs(s),
					height: i.value + Math.abs(c)
				},
				alpha: Math.max(0, Math.min(1, a.value)),
				moving: o
			};
		}
	};
}
var Dn = (e, t, n = null, r = null) => {
	if (e.alpha <= .001) return [];
	let i = f(t, e.rect), a = r ? P(e.rect, r.size, r.radii, i) : i;
	return [nn("pill", e.rect, a, {
		alpha: e.alpha,
		tint: n
	})];
}, On = {
	width: 37,
	height: 24
};
function kn(e = {}) {
	let t = bn(!0), n = mn(), r = !1;
	return {
		get pressed() {
			return r;
		},
		save() {
			let e = [t.save(), n.save()];
			return () => {
				for (let t of e) t();
			};
		},
		press(e) {
			r || (r = !0, t.press(e));
		},
		release(e) {
			r && (r = !1, t.release(e));
		},
		advance(i, a, o, s = On) {
			let c = e.reducedMotion?.() ?? !1;
			if (c ? t.reset(r) : t.advance(a), c || !t.raised && !t.moving) n.reset();
			else {
				let r = e.kind === "slider";
				n.advance(i, o, s.width * (t.raised ? r ? 1.55 : 58 / 37 : 1), s.height * (t.raised ? r ? 1.55 : 115 / 72 : 1));
			}
			let l = {
				progress: t.progress,
				stretch: n.sx - 1,
				moving: t.moving || n.moving
			};
			return t.expansion !== t.progress && (l.expansion = t.expansion), (n.sy !== 1 || n.sx !== 1) && (l.crossScale = n.sy), n.offset !== 0 && (l.lensOffset = n.offset), l;
		}
	};
}
function An(e, t, n = !1, r = "switch") {
	let i = n ? e.height : e.width, a = n ? e.width : e.height, o = t.lensOffset ?? 0, s = t.expansion ?? t.progress, c = (r === "slider" ? .275 : 10.5 / 37) * i * s, l = (r === "slider" ? .275 : 43 / 144) * a * s, u = n ? {
		x: -l,
		y: o - c,
		width: e.width + l * 2,
		height: e.height + c * 2
	} : {
		x: o - c,
		y: -l,
		width: e.width + c * 2,
		height: e.height + l * 2
	}, d = 1 + t.stretch, f = t.crossScale ?? 1 / d;
	return n ? j(u, f, d) : j(u, d, f);
}
function jn(e, t, n = !1, r = "switch") {
	if (t.progress <= .001) return [];
	let i = An(e, t, n, r);
	return [nn(r === "slider" ? "slider" : "thumb", i, f("capsule", i), {
		alpha: Math.min(1, t.progress),
		lift: t.progress,
		expansion: r === "switch" ? t.expansion : void 0
	})];
}
// ../../../userdata/providers/antigravity/7be9b928ae8cba283f02640839db79b9ad29c4740201527659e873129d9e1991/antigravity-acp/brain/d689f2c5-3795-4f00-992a-fa85a9936196/scratch/unzoid-liquid-glass/packages/liquid-glass/src/motion/switch.ts
function Mn(e, t = {}) {
	let n = {
		width: 0,
		travel: 0,
		rtl: !1
	}, r = e, i = k(+!!e), a = kn(t), o = k(Number(e)), s = null, c = () => t.reducedMotion?.() ?? !1, l = 0;
	function u(e) {
		i.target !== e && (l += 1), c() ? N(i, e) : i.target !== e && D(i, e, tn.travel);
	}
	function d(e) {
		o.target !== Number(e) && D(o, Number(e), e ? tn.wellOn : tn.wellOff, 0);
	}
	return {
		get pressed() {
			return a.pressed;
		},
		get revision() {
			return l;
		},
		save() {
			let e = [T([i, o]), a.save()];
			return () => {
				for (let t of e) t();
			};
		},
		layout(e) {
			l += 1, n = e;
		},
		setChecked(e, t = !0) {
			r = e, s || (t ? (u(Number(e)), d(e)) : (l += 1, N(i, Number(e)), N(o, Number(e))));
		},
		press(e, t) {
			s || (l += 1, s = {
				x: e,
				anchor: e,
				start: r,
				moved: !1,
				landing: r
			}, a.press(t));
		},
		drag(e) {
			if (!s || n.travel <= 0) return;
			let t = n.rtl ? -1 : 1, r = (e - s.x) * t;
			s.moved ||= Math.abs(r) > tn.tapSlop, (e - s.anchor) * t * (s.landing ? -1 : 1) > tn.dragCommit && (s.landing = !s.landing, s.anchor = e, d(s.landing));
			let i = Number(s.start) * n.travel + r, a = x(i, 0, n.travel);
			u((a + (c() ? 0 : E(i - a, tn.pullLimit))) / n.travel);
		},
		release(e, t) {
			if (!s) return null;
			let n = e ? s.moved ? s.landing : !r : r;
			return l += 1, s = null, a.release(t), u(Number(n)), d(n), e ? n : null;
		},
		advance(e, t) {
			c() && (N(i, i.target), N(o, o.target)), M(i, e), M(o, e), Math.abs(o.value - o.target) < .001 && Math.abs(o.velocity) < .01 && N(o, o.target);
			let l = i.value * n.travel * (n.rtl ? -1 : 1), u = a.advance(e, t, l, n.thumbSize), d = {
				progress: u.progress,
				stretch: u.stretch,
				position: i.value,
				offset: l,
				well: o.value,
				on: s?.landing ?? r,
				moving: i.active || o.active || u.moving
			};
			return u.expansion !== void 0 && (d.expansion = u.expansion), u.crossScale !== void 0 && (d.crossScale = u.crossScale), u.lensOffset !== void 0 && (d.lensOffset = u.lensOffset), d;
		}
	};
}
// ../../../userdata/providers/antigravity/7be9b928ae8cba283f02640839db79b9ad29c4740201527659e873129d9e1991/antigravity-acp/brain/d689f2c5-3795-4f00-992a-fa85a9936196/scratch/unzoid-liquid-glass/packages/liquid-glass/src/motion/slider.ts
function Nn(e = {}) {
	let t = kn({
		...e,
		kind: "slider"
	}), n = k(), r = 1, i = !1, a = X.follow, o = !1, s = Infinity, c = !1, l = !1, u = null, d = 0;
	return {
		get pressed() {
			return t.pressed;
		},
		get revision() {
			return d;
		},
		save() {
			let e = [T([n]), t.save()], r = {
				initialized: o,
				upperLimit: s,
				returning: c,
				seeking: l,
				seekTarget: u
			};
			return () => {
				for (let t of e) t();
				({initialized: o, upperLimit: s, returning: c, seeking: l, seekTarget: u} = r);
			};
		},
		press(e, n = !1, o = !1, s, f = !1) {
			if (t.pressed) return;
			d += 1;
			let p = s !== void 0 && Number.isFinite(s) ? x(s, 0, 2) : +!o;
			i = p === 0, a = {
				...X.follow,
				response: Math.max(.001, X.follow.response * p)
			}, r = n ? -1 : 1, c = !1, l = f, u = null, t.press(e);
		},
		project(t, a, s) {
			let c = X.projection * t * r;
			return !o || i || e.reducedMotion?.() || a <= 0 || s <= 0 || Math.abs(c) < X.minimumProjection ? null : x(n.value / a + c / s, 0, 1);
		},
		release(e) {
			d += 1, c = !0, t.release(e);
		},
		advance(d, f, p, m = 0, h, g = Infinity) {
			let _ = e.reducedMotion?.() ?? !1, v = !i && Number.isFinite(g) && g > 0 && h ? (g + h.width) / g : 1, y = p + (t.pressed && !_ ? m / v : 0);
			if (l && (u ??= y, y !== u && (l = !1)), !o || _ || i || !t.pressed && !n.active && !c && !l) N(n, y);
			else if (y !== n.target) {
				let e = l ? X.seek : a;
				D(n, y, e);
			}
			o = !0, t.pressed || (c = !1, l = !1), M(n, d), Number.isFinite(g) ? s = g : m > 0 ? s = p : p > s && (s = Infinity);
			let b = x(n.value, 0, s), S = E((n.value - b) * v, X.pullLimit), C = t.advance(d, f, (b + S * (X.drift + X.stretch / 2)) * r, h), w = {
				progress: C.progress,
				stretch: C.stretch,
				position: b,
				pull: S,
				lensOffset: C.lensOffset ?? 0,
				moving: n.active || C.moving
			};
			return C.expansion !== void 0 && (w.expansion = C.expansion), C.crossScale !== void 0 && (w.crossScale = C.crossScale), w;
		}
	};
}
export { X as _, jn as a, Yt as b, xn as c, fn as d, un as f, en as g, nn as h, An as i, wn as l, rn as m, Mn as n, En as o, pn as p, kn as r, Dn as s, Nn as t, Sn as u, tn as v, Je as x, Xt as y };
