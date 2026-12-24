import { A as e, C as t, E as n, _ as r, a as i, b as a, f as o, g as s, h as c, i as l, k as u, n as d, p as f, r as p, t as m, x as h, y as g } from "./chunks/range-LRjxe_Xw.js";
import { Children as _, cloneElement as v, createContext as y, createElement as b, isValidElement as x, memo as S, useCallback as C, useContext as w, useEffect as T, useId as E, useInsertionEffect as D, useLayoutEffect as O, useMemo as k, useRef as A, useState as j } from "react";
import { Fragment as M, jsx as N, jsxs as P } from "react/jsx-runtime";
import { createPortal as F } from "react-dom";
// ../../../userdata/providers/antigravity/7be9b928ae8cba283f02640839db79b9ad29c4740201527659e873129d9e1991/antigravity-acp/brain/d689f2c5-3795-4f00-992a-fa85a9936196/scratch/unzoid-liquid-glass/packages/liquid-glass/src/react/hooks.ts
var I = y(null), L = y(null), R = y(null), z = y(null), ee = /* @__PURE__ */ new WeakMap(), B = /* @__PURE__ */ new WeakMap(), V = typeof window < "u" ? O : T;
function te(e, t) {
	try {
		e.setPointerCapture?.(t);
	} catch {}
}
var H = 500;
function U() {
	let e = A(-Infinity);
	return k(() => ({
		mark() {
			e.current = performance.now();
		},
		consume() {
			let t = performance.now() - e.current < H;
			return e.current = -Infinity, t;
		}
	}), []);
}
var ne, re = () => typeof matchMedia == "function" && (ne === void 0 && (ne = matchMedia("(prefers-reduced-motion: reduce)") ?? null), ne?.matches ?? !1), W = () => w(I) !== null, ie = () => w(I)?.scene ?? null, ae = () => w(I)?.engine ?? null, G = () => w(R);
function K() {
	let e = ie(), [t, n] = j(null);
	return T(() => e?.telemetry.subscribe(n), [e]), t;
}
function oe(e) {
	let t = w(I), n = t?.scene ?? null, r = t?.fallback ?? null, i = w(z), [a, o] = j(null), [s, c] = j(null), l = A(e);
	V(() => {
		l.current = e;
	});
	let u = A(null);
	V(() => {
		if (!a || !i && !n) return;
		let e = i ? i.join(a, l.current) : n.addSurface(a, l.current);
		return u.current = i ? null : {
			handle: e,
			options: l.current
		}, c(e), () => {
			e.remove(), c(null);
		};
	}, [
		n,
		a,
		i
	]);
	let { radius: d, smoothing: f, material: p, tint: m, labelsInGlass: h, bleed: g, body: _, overhang: v, overhangY: y, lensHeight: b, floating: x, shadowLift: S, appearance: T, adaptive: E, specular: D, steady: O } = e;
	return V(() => {
		if (r && a && _ !== !1) return a.setAttribute("data-lg-fallback", ""), a.setAttribute("data-lg-appearance", T ?? r), () => {
			a.removeAttribute("data-lg-fallback"), a.removeAttribute("data-lg-appearance");
		};
	}, [
		r,
		a,
		T,
		_
	]), V(() => {
		if (!s) return;
		let e = u.current;
		u.current = null, e?.handle === s && ce(e.options, l.current) || s.update(l.current);
	}, [
		s,
		q(d),
		f,
		p,
		m,
		h,
		g,
		_,
		v,
		y,
		b,
		x,
		S,
		T,
		E,
		D,
		O
	]), {
		ref: C((e) => o(e), []),
		element: a,
		surface: s
	};
}
var q = (e) => Array.isArray(e) ? e.join(",") : e, se = [
	"smoothing",
	"material",
	"tint",
	"labelsInGlass",
	"bleed",
	"body",
	"overhang",
	"overhangY",
	"lensHeight",
	"floating",
	"shadowLift",
	"appearance",
	"adaptive",
	"specular",
	"steady"
];
function ce(e, t) {
	if (q(e.radius) !== q(t.radius)) return !1;
	for (let n of se) if (!Object.is(e[n], t[n])) return !1;
	return !0;
}
function J(e) {
	let t = w(R), n = e === void 0 ? t : e, [r, i] = j(n?.tone ?? null);
	return T(() => (i(n?.tone ?? null), n?.onTone(i)), [n]), r;
}
function Y(e, t) {
	if (typeof e == "function") {
		let n = e(t);
		return typeof n == "function" ? n : () => e(null);
	}
	return e.current = t, () => {
		e.current = null;
	};
}
function X(...e) {
	let t = A(e), n = A(null);
	return V(() => {
		let t = n.current;
		if (t === null) {
			t = {
				node: null,
				pending: e,
				attached: /* @__PURE__ */ new Map()
			}, n.current = t;
			return;
		}
		t.pending = e;
		let r = t.node;
		if (r === null) return;
		let i = 0, a = !0;
		for (let n = 0; n < e.length; n += 1) {
			let r = e[n];
			r && (t.attached.has(r) ? i += 1 : a = !1);
		}
		if (!(a && i === t.attached.size)) {
			for (let [n, r] of t.attached) e.includes(n) || (t.attached.delete(n), r());
			for (let n = 0; n < e.length; n += 1) {
				let i = e[n];
				i && !t.attached.has(i) && t.attached.set(i, Y(i, r));
			}
		}
	}), C((e) => {
		let r = n.current;
		if (r === null && (r = {
			node: null,
			pending: t.current,
			attached: /* @__PURE__ */ new Map()
		}, n.current = r), e === null) {
			r.node = null;
			for (let e of r.attached.values()) e();
			r.attached.clear();
			return;
		}
		if (r.node !== null && r.node !== e) {
			for (let e of r.attached.values()) e();
			r.attached.clear();
		}
		r.node = e;
		let i = r.pending;
		for (let t = 0; t < i.length; t += 1) {
			let n = i[t];
			n && !r.attached.has(n) && r.attached.set(n, Y(n, e));
		}
		return () => {
			r.node = null;
			for (let e of r.attached.values()) e();
			r.attached.clear();
		};
	}, []);
}
function le(e, t, n) {
	let [r, i] = j(t), a = e !== void 0, o = a ? e : r, s = A(o), c = A(n);
	return V(() => {
		s.current = o, c.current = n;
	}), [o, C((e) => {
		Object.is(e, s.current) || (s.current = e, a || i(e), c.current?.(e));
	}, [a])];
}
function ue(e, t, n, r, i) {
	let a = [], o = !1, s = null, c = null, l = null;
	return {
		frame(u, d) {
			let f = n();
			if (o) {
				if (f === s && e.size === c && e.radii === l && !i?.(u)) return !1;
				o = !1;
			}
			let p = f(u, d, e);
			return r(p.shapes, a) || (a = p.shapes, e.setShapes(p.shapes, t)), i && !p.moving && (o = !0, s = f, c = e.size, l = e.radii), p.moving;
		},
		wake() {
			o = !1;
		}
	};
}
function de(e, t, n, r, i) {
	let a = w(I), o = a?.scene ?? null, s = a?.engine ?? null, c = i?.movesLayout ?? !1, l = i?.anchor, u = i?.trackLayout, d = i?.wakeIf, f = A(n), p = A(u), m = A(d);
	V(() => {
		f.current = n, p.current = u, m.current = d;
	});
	let h = A(null);
	return V(() => {
		if (!o || !s || !e) return;
		let n = e.element.ownerDocument, i, a = r === "layout" ? (e) => {
			if (p.current && !p.current()) return !1;
			let t = l ? ee.get(l) : void 0, r = i !== t;
			return i = t, r || o.layoutChanged || ge(e, n);
		} : r === "still" ? () => m.current?.() ?? !1 : null, u = ue(e, t, () => f.current, s.sameShapes, a);
		h.current = u;
		let d = o.animate(u.frame, { movesLayout: c });
		return () => {
			d(), h.current = null, e.setShapes([], t);
		};
	}, [
		o,
		s,
		e,
		t,
		r,
		c,
		l
	]), C(() => {
		h.current?.wake(), o?.requestFrame();
	}, [o]);
}
var fe = null, pe = NaN, me = !1, he = (e) => e.playState === "running" && e.id !== "lg-panel";
function ge(e, t) {
	return (e !== pe || t !== fe) && (pe = e, fe = t, me = typeof t.getAnimations == "function" && t.getAnimations().some(he)), me;
}
var Z = /* @__PURE__ */ new Map(), _e = () => {
	for (let [e, t] of Z) e.style.inset !== t && (e.style.inset = t);
	Z.clear();
};
function ve(e, t, n) {
	if (!e) return;
	let r = n[0]?.rect, i = r ? `${r.y}px ${t.width - r.x - r.width}px ${t.height - r.y - r.height}px ${r.x}px` : "0px";
	Z.size === 0 && queueMicrotask(_e), Z.set(e, i);
}
function ye(e) {
	let t = e.getBoundingClientRect();
	return {
		left: t.left,
		top: t.top,
		sx: e.offsetWidth / (t.width || 1),
		sy: e.offsetHeight / (t.height || 1)
	};
}
function be(e, t) {
	let n = e.getBoundingClientRect();
	return {
		x: (n.left - t.left) * t.sx,
		y: (n.top - t.top) * t.sy,
		width: n.width * t.sx,
		height: n.height * t.sy
	};
}
function xe(e, t) {
	return {
		x: (e.clientX - t.left) * t.sx,
		y: (e.clientY - t.top) * t.sy
	};
}
function Se(e, t) {
	return be(e, ye(t));
}
function Ce(e, t) {
	return xe(e, ye(t));
}
function Q(e, t) {
	return t ? (n) => {
		t(n), e(n);
	} : e;
}
function we(e, t, n, r = !0) {
	let i = A(n);
	V(() => {
		i.current = n;
	});
	let [a, o] = j(!1);
	return V(() => {
		if (!e || !t || !r) return;
		let n = e.createDragPad(t, {
			down: (e) => i.current.down(e),
			move: (e) => i.current.move(e),
			up: (e) => i.current.up(e)
		});
		if (n) return t.setAttribute("data-lg-padded", ""), o(!0), () => {
			n.destroy(), t.removeAttribute("data-lg-padded"), o(!1);
		};
	}, [
		e,
		t,
		r
	]), a;
}
function $(e, t, r, i) {
	e ? e.glide(t, r, i) : r && n(t, r);
}
function Te(e, t, n = !1) {
	if (e && !e.error) {
		let r = !1, i = e.animate((e) => {
			if (r) return !1;
			let n = t(e);
			return n || (r = !0, i()), n;
		}, { movesLayout: n });
		return () => {
			r = !0, i();
		};
	}
	let r = !1, i = requestAnimationFrame(a);
	function a(e) {
		r || t(e) && !r && (i = requestAnimationFrame(a));
	}
	return () => {
		r = !0, cancelAnimationFrame(i);
	};
}
// ../../../userdata/providers/antigravity/7be9b928ae8cba283f02640839db79b9ad29c4740201527659e873129d9e1991/antigravity-acp/brain/d689f2c5-3795-4f00-992a-fa85a9936196/scratch/unzoid-liquid-glass/packages/liquid-glass/src/react/scene.tsx
var Ee = null, De = null, Oe = () => Ee ??= Promise.all([
	import("./chunks/engine-DPVj9XMf.js"),
	import("./chunks/client-DCmrzBwE.js").then((e) => (e.warmRenderWorker(), e)),
	import("./chunks/capture-BCKrLgfr.js")
]).then(([e, t, n]) => (e.primeEngineModules(t.createRenderClient, n.createCapture), De = e), (e) => {
	throw Ee = null, e;
}), ke = () => {
	typeof window < "u" && (De ? import("./chunks/client-DCmrzBwE.js").then((e) => e.warmRenderWorker()) : Oe()).catch(() => {});
};
function Ae(e, t) {
	return Object.is(e.material, t.material) && Object.is(e.appearance, t.appearance) && Object.is(e.tintAmount, t.tintAmount) && Object.is(e.backdrop, t.backdrop) && Object.is(e.telemetry, t.telemetry) && Object.is(e.adaptive, t.adaptive) && Object.is(e.specular, t.specular);
}
function je({ captureRoot: e, captureClosest: t, material: n = "regular", appearance: r = "auto", tintAmount: i = "default", backdrop: a, telemetry: o = !1, adaptive: s = !0, specular: c = !1, children: l, ref: d, ...f }) {
	let [p, m] = j(null), [h, g] = j(null), _ = X(m, d), v = {
		material: n,
		appearance: r,
		tintAmount: i,
		backdrop: a,
		telemetry: o,
		adaptive: s,
		specular: c
	}, y = A(v);
	V(() => {
		y.current = v;
	});
	let b = A(null);
	D(() => u(), []), V(() => {
		if (!p) return;
		let n = null, r = !0, i = (r) => {
			let i = t ? p.closest(t) : null, a = y.current;
			n = r.createGlassScene({
				root: e ?? i ?? p,
				...a
			}), b.current = {
				scene: n,
				options: a
			}, g({
				scene: n,
				engine: r
			});
		};
		return De ? i(De) : Oe().then((e) => {
			r && i(e);
		}, (e) => {
			r && console.error("liquid-glass: the engine failed to load", e);
		}), () => {
			r = !1, n?.destroy(), g(null);
		};
	}, [
		p,
		e,
		t
	]);
	let x = h?.scene ?? null;
	V(() => {
		if (!x) return;
		let e = b.current;
		b.current = null;
		let t = {
			material: n,
			appearance: r,
			tintAmount: i,
			backdrop: a,
			telemetry: o,
			adaptive: s,
			specular: c
		};
		e?.scene === x && Ae(e.options, t) || x.configure(t);
	}, [
		x,
		n,
		r,
		i,
		a,
		o,
		s,
		c
	]);
	let S = x ? null : r === "auto" ? typeof matchMedia == "function" && matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light" : r, C = k(() => ({
		scene: x,
		engine: h?.engine ?? null,
		fallback: S,
		root: p
	}), [
		x,
		h,
		S,
		p
	]);
	return /* @__PURE__ */ N("div", {
		...f,
		ref: _,
		"data-lg-scene": "",
		children: /* @__PURE__ */ N(I, {
			value: C,
			children: l
		})
	});
}
// ../../../userdata/providers/antigravity/7be9b928ae8cba283f02640839db79b9ad29c4740201527659e873129d9e1991/antigravity-acp/brain/d689f2c5-3795-4f00-992a-fa85a9936196/scratch/unzoid-liquid-glass/packages/liquid-glass/src/scene/ios/forecast.ts
var Me = 1.2, Ne = t.tickMs / 1e3;
function Pe(e, t) {
	let n = e.save(), r = [];
	try {
		for (let e = 1; e * Ne <= Me; e += 1) {
			let n = t(Ne, e * Ne);
			if (r.push(n), !n.moving) break;
		}
	} finally {
		n();
	}
	return r;
}
var Fe = (e, t) => Pe({ save: () => r(e) }, (n) => {
	let r = !1;
	for (let t of e) r = h(t, n) || r;
	return {
		value: t(),
		moving: r
	};
});
function Ie(e, t) {
	let n = null, r = () => n ??= t();
	return {
		key: e,
		frames: r,
		plan: (t) => ({
			key: e,
			frames: () => r().map(t)
		})
	};
}
// ../../../userdata/providers/antigravity/7be9b928ae8cba283f02640839db79b9ad29c4740201527659e873129d9e1991/antigravity-acp/brain/d689f2c5-3795-4f00-992a-fa85a9936196/scratch/unzoid-liquid-glass/packages/liquid-glass/src/react/button.tsx
function Le(e, t, n) {
	if (!t || !n) return "";
	let r = e.x + (e.width - t) / 2, i = e.y + (e.height - n) / 2;
	return !r && !i && t === e.width && n === e.height ? "" : `translate3d(${r}px,${i}px,0) scale(${e.width / t},${e.height / n})`;
}
function Re({ width: e, height: t }, n) {
	if (e <= 0 || t <= 0) return "";
	let r = (e) => n.map((t) => `${t / e * 100}%`).join(" ");
	return `${r(e)} / ${r(t)}`;
}
function ze({ specular: e, material: t, tint: n, radius: r, labelsInGlass: i, bleed: a, appearance: o, adaptive: s, pressScale: c, ref: l, type: u = "button", children: d, onPointerDown: f, onPointerMove: p, onPointerUp: m, onPointerCancel: h, onLostPointerCapture: g, onKeyDown: _, onKeyUp: v, onBlur: y, ...b }) {
	let x = ae(), S = ie(), T = w(z), { ref: E, surface: D, element: O } = oe({
		specular: e,
		radius: r,
		material: t,
		tint: n,
		labelsInGlass: i,
		bleed: a,
		appearance: o,
		adaptive: s,
		overhang: x ? 11 + x.press.pullLimit * 1.8 : void 0,
		body: !0,
		floating: void 0,
		lensHeight: void 0
	}), j = X(E, l), M = k(() => x?.createPressMachine({
		scale: c,
		reducedMotion: re
	}), [x, c]), F = A(null), I = A(null), L = A({
		faceTransform: "",
		ringRadius: "",
		ringTransform: "",
		pressAttr: !1
	}), H = A(null), U = A(null), ne = "data-lg-select-trigger" in b, W = de(D, "press", C((e, t, n) => {
		if (!M || !x) return {
			shapes: [],
			moving: !1
		};
		M.size(n.size.width, n.size.height);
		let r = M.advance(t), a = !r.moving && !M.pressed && r.light === 0 && r.scale === 1, o = a ? [] : x.pressShapes(r, n.radii), { width: s, height: c } = n.size, l = Le(r.body, s, c), u = S?.controllers && r.moving ? Ie(M.revision, () => Pe(M, (e) => M.advance(e))) : void 0;
		l ? ee.set(n.element, r.body) : ee.delete(n.element), u ? B.set(n.element, u) : B.delete(n.element);
		let d = u?.plan((e) => ({ transform: Le(e.body, s, c) })), f = i && !T, p = f ? "" : l, m = f ? void 0 : d;
		if (H.current && (m || p !== L.current.faceTransform) && (L.current.faceTransform = p, $(S, H.current, { transform: p }, m)), U.current && (ne || L.current.ringRadius || L.current.ringTransform || U.current.style.borderRadius || U.current.style.transform || n.element === n.element.ownerDocument.activeElement)) {
			let e = l && o[0] ? Re(r.body, o[0].radii) : "";
			e !== L.current.ringRadius && (L.current.ringRadius = e, U.current.style.borderRadius !== e && (U.current.style.borderRadius = e)), (d || l !== L.current.ringTransform) && (L.current.ringTransform = l, $(S, U.current, { transform: l }, d));
		}
		return a && L.current.pressAttr && (L.current.pressAttr = !1, n.element.removeAttribute("data-lg-press")), {
			shapes: o,
			moving: r.moving
		};
	}, [
		M,
		x,
		S,
		i,
		T,
		ne
	]), "still");
	V(() => () => {
		F.current = null, I.current = null, L.current.pressAttr = !1, O?.removeAttribute("data-lg-press"), O && (ee.delete(O), B.delete(O));
	}, [O, M]);
	let G = (e) => {
		!b.disabled && M && (L.current.pressAttr = !0, O?.setAttribute("data-lg-press", "held"), M.press(e), W());
	}, K = C(() => {
		F.current = null, I.current = null, M?.pressed && (L.current.pressAttr = !0, O?.setAttribute("data-lg-press", "return"), M.release(), W());
	}, [
		O,
		M,
		W
	]);
	return V(() => {
		b.disabled && K();
	}, [b.disabled, K]), V(() => {
		if (!S?.controllers || !O || !M) return;
		let e = (e) => {
			let t = e.targetTouches[0];
			if (!t || e.targetTouches.length !== 1 || F.current === null) return;
			let n = I.current;
			M.move(n ? xe(t, n) : Ce(t, O)), W();
		};
		return O.addEventListener("touchmove", e, { passive: !0 }), () => O.removeEventListener("touchmove", e);
	}, [
		S,
		O,
		M,
		W
	]), /* @__PURE__ */ N("button", {
		...b,
		type: u,
		ref: j,
		"data-lg-button": "",
		onPointerDown: Q((e) => {
			if (e.defaultPrevented || e.button !== 0 || F.current !== null) return;
			F.current = e.pointerId, te(e.currentTarget, e.pointerId);
			let t = ye(e.currentTarget);
			I.current = t, G(xe(e, t));
		}, f),
		onPointerMove: Q((e) => {
			if (e.pointerId !== F.current || !O || !M) return;
			let t = I.current;
			M.move(t ? xe(e, t) : Ce(e, O)), W();
		}, p),
		onPointerUp: Q((e) => {
			e.pointerId === F.current && K();
		}, m),
		onPointerCancel: Q((e) => {
			e.pointerId === F.current && K();
		}, h),
		onLostPointerCapture: Q((e) => {
			e.pointerId === F.current && K();
		}, g),
		onKeyDown: Q((e) => {
			e.repeat || e.key !== " " && e.key !== "Enter" || G();
		}, _),
		onKeyUp: Q((e) => {
			(e.key === " " || e.key === "Enter") && K();
		}, v),
		onBlur: Q(() => {
			M?.pressed && K();
		}, y),
		children: /* @__PURE__ */ P(R, {
			value: D,
			children: [/* @__PURE__ */ N("span", {
				ref: H,
				"data-lg-button-face": "",
				children: d
			}), /* @__PURE__ */ N("span", {
				ref: U,
				"data-lg-button-ring": "",
				"data-lg-select-ring": ne ? "" : void 0,
				"data-lg-ignore": "",
				"aria-hidden": "true"
			})]
		})
	});
}
function Be({ onPointerDown: e, disabled: t, ...n }) {
	let r = He(t);
	return /* @__PURE__ */ N("button", {
		...n,
		disabled: t,
		onPointerDown: (t) => {
			e?.(t), r(t);
		}
	});
}
var Ve = () => {};
function He(e = !1, t = "action") {
	let n = ie(), r = ae(), i = A(null), a = A(null), o = A(null);
	return V(() => () => {
		o.current?.(), a.current?.(), i.current = null;
	}, [
		n,
		r,
		t
	]), V(() => {
		e && o.current?.();
	}, [e]), e || !n || !r ? Ve : (e) => {
		if (e.defaultPrevented || e.button !== 0 || o.current || re()) return;
		let { currentTarget: s, pointerId: c } = e;
		if (s.matches(":disabled,[aria-disabled=true]")) return;
		if (t === "surface" && e.target instanceof Element) {
			let t = e.target.closest("button,a,input,select,textarea,[role=button],[data-lg-segmented],[data-lg-slider]");
			if (t && t !== s && s.contains(t)) return;
		}
		let l = i.current ??= r.createPressMachine({
			scale: t === "surface" ? void 0 : t === "row" ? .98 : .945,
			pullLimit: t === "surface" ? r.press.pullLimit : r.press.actionLimit,
			reducedMotion: re
		}), u = s.ownerDocument.defaultView;
		if (!u) return;
		a.current?.();
		let d = s.getBoundingClientRect(), f = s.offsetWidth, p = s.offsetHeight;
		if (!d.width || !d.height) return;
		let m = (e) => {
			l.move({
				x: (e.clientX - d.left) * f / d.width,
				y: (e.clientY - d.top) * p / d.height
			}), n.requestFrame();
		}, h = (e) => {
			e.pointerId === c && m(e);
		}, g = (e) => {
			e.targetTouches.length === 1 && e.targetTouches[0] && m(e.targetTouches[0]);
		}, _ = (e) => {
			e.pointerId === c && v();
		}, v = () => {
			u.removeEventListener("pointermove", h, !0), s.removeEventListener("touchmove", g), u.removeEventListener("pointerup", _, !0), u.removeEventListener("pointercancel", _, !0), u.removeEventListener("blur", v), o.current = null, l.release(), n.requestFrame();
		};
		o.current = v, u.addEventListener("pointermove", h, {
			capture: !0,
			passive: !0
		}), n.controllers && e.pointerType === "touch" && s.addEventListener("touchmove", g, { passive: !0 }), u.addEventListener("pointerup", _, {
			capture: !0,
			passive: !0
		}), u.addEventListener("pointercancel", _, {
			capture: !0,
			passive: !0
		}), u.addEventListener("blur", v, { passive: !0 }), l.size(f, p), l.press({
			x: (e.clientX - d.left) * f / d.width,
			y: (e.clientY - d.top) * p / d.height
		});
		let y = n.controllers && !s.style.transform && !s.closest("[data-lg-menu-submenu],[data-lg-menu-subpanel]"), b = "", x = n.animate((e, t) => {
			let r = l.advance(t), i = Le(r.body, f, p);
			return y ? (r.moving || i !== b) && (b = i, n.glide(s, { transform: i }, r.moving ? Ie(l.revision, () => Pe(l, (e) => l.advance(e))).plan((e) => ({ transform: Le(e.body, f, p) })) : void 0)) : i !== b && (b = i, i ? s.style.setProperty("--_lg-action-transform", i) : s.style.removeProperty("--_lg-action-transform")), !l.pressed && !r.moving && a.current?.(), r.moving;
		}, { movesLayout: t === "surface" || s.hasAttribute("data-lg-toolbar-item") });
		a.current = () => {
			x(), y && (n.glide(s, null), s.style.transform = ""), s.style.removeProperty("--_lg-action-transform"), a.current = null;
		};
	};
}
// ../../../userdata/providers/antigravity/7be9b928ae8cba283f02640839db79b9ad29c4740201527659e873129d9e1991/antigravity-acp/brain/d689f2c5-3795-4f00-992a-fa85a9936196/scratch/unzoid-liquid-glass/packages/liquid-glass/src/react/surface.tsx
function Ue(e) {
	if (e.length <= 2 || e.charCodeAt(0) !== 111 || e.charCodeAt(1) !== 110) return !1;
	let t = e.charCodeAt(2);
	return t >= 65 && t <= 90;
}
function We(e, t) {
	let n = { ...e };
	for (let r of Object.keys(t)) {
		let i = e[r], a = t[r];
		a !== void 0 && (n[r] = a, r === "className" && typeof i == "string" && typeof a == "string" ? n[r] = `${i} ${a}` : r === "style" && i && a ? n[r] = {
			...i,
			...a
		} : Ue(r) && typeof i == "function" && typeof a == "function" && (n[r] = (...e) => {
			Reflect.apply(i, void 0, e), Reflect.apply(a, void 0, e);
		}));
	}
	return n;
}
function Ge(e) {
	let t = w(z), { enter: n, material: r, tint: i, radius: a, smoothing: o, labelsInGlass: s, bleed: c, floating: l, appearance: u, adaptive: d, specular: f, render: p, as: m, children: h, ref: g, ..._ } = e, { ref: y, surface: S } = oe({
		radius: a,
		smoothing: o,
		material: r,
		tint: i,
		labelsInGlass: s,
		bleed: c,
		floating: l,
		appearance: u,
		adaptive: d,
		specular: f,
		body: !0,
		overhang: void 0,
		overhangY: void 0,
		lensHeight: void 0
	}), C = p && x(p) ? p : null, T = C?.type ?? m, E = T === "button" || T === "a" || _.role === "button" || C?.props.role === "button" || !!_.onClick || !!C?.props.onClick, D = He(!E || !!C?.props.disabled || !!_.disabled, "surface");
	if (E) {
		let e = _.onPointerDown;
		_.onPointerDown = (t) => {
			e?.(t), D(t);
		}, _["data-lg-flex"] = "";
	}
	n && !t && (_["data-lg-enter"] = "");
	let O = X(y, g, C?.props.ref), k = /* @__PURE__ */ N(R, {
		value: S,
		children: h
	});
	return C ? v(C, {
		...We(C.props, _),
		ref: O
	}, k) : b(m ?? "div", {
		..._,
		ref: O
	}, k);
}
// ../../../userdata/providers/antigravity/7be9b928ae8cba283f02640839db79b9ad29c4740201527659e873129d9e1991/antigravity-acp/brain/d689f2c5-3795-4f00-992a-fa85a9936196/scratch/unzoid-liquid-glass/packages/liquid-glass/src/react/group.tsx
var Ke = 24 / 7.33, qe = /* @__PURE__ */ new WeakMap(), Je = /* @__PURE__ */ new WeakMap();
function Ye(e, t, n) {
	let r = e.closest("[data-lg-piece]"), i = r && Je.get(r);
	if (!r || !i || r.parentElement !== t) return n ? be(e, n) : Se(e, t);
	let { x: a, y: o, scale: s } = i, c = e.offsetParent === r ? {
		x: e.offsetLeft,
		y: e.offsetTop,
		width: e.offsetWidth,
		height: e.offsetHeight
	} : Se(e, r);
	return {
		x: r.offsetLeft + a + r.offsetWidth * (1 - s) / 2 + c.x * s,
		y: r.offsetTop + o + r.offsetHeight * (1 - s) / 2 + c.y * s,
		width: c.width * s,
		height: c.height * s
	};
}
function Xe(e) {
	let t = e.element.offsetWidth, n = e.element.offsetHeight;
	return (t !== e.size.width || n !== e.size.height) && (e.size = {
		width: t,
		height: n
	}, e.radii = null), e.size;
}
var Ze = 0;
function Qe({ material: e, tint: t, appearance: n, floating: r, spacing: i = 7.33, labelsInGlass: a = !1, liftable: o, adaptive: s, ref: c, children: l, ...u }) {
	let d = w(I)?.engine ?? null, f = A(/* @__PURE__ */ new Map()), p = A({
		surface: null,
		element: null
	}), m = A(0), h = () => {
		let e = 0, t = 0, n = 0;
		for (let r of f.current.values()) e = Math.max(e, r.options.overhang ?? 0), t = Math.max(t, r.options.overhangY ?? r.options.overhang ?? 0), n = Math.max(n, r.options.lensHeight ?? 0);
		return {
			overhang: Math.max(e + 2, m.current),
			overhangY: Math.max(t + 2, m.current),
			lensHeight: n
		};
	}, g = () => {
		let r = (e) => {
			for (let t of f.current.values()) if (t.options[e] !== void 0 && t.options[e] !== null) return t.options[e];
		};
		return {
			material: e ?? r("material"),
			tint: t ?? r("tint") ?? null,
			appearance: n ?? r("appearance"),
			specular: r("specular")
		};
	}, { ref: _, surface: v, element: y } = oe({
		body: !1,
		...g(),
		floating: r,
		liftable: o,
		adaptive: s,
		labelsInGlass: a,
		...h(),
		radius: void 0,
		smoothing: void 0,
		bleed: void 0
	});
	p.current = {
		surface: v,
		element: y
	};
	let b = X(_, c), x = C((e) => {
		let t = Xe(e);
		if (!d) return [
			0,
			0,
			0,
			0
		];
		if (e.options.radius !== void 0 && e.options.radius !== null) return e.radii ??= d.resolveRadii(e.options.radius, t), e.radii;
		let n = e.style ??= getComputedStyle(e.element), r = `${n.borderTopLeftRadius}|${n.borderTopRightRadius}|${n.borderBottomRightRadius}|${n.borderBottomLeftRadius}`;
		return e.radii && e.radiiKey === r || (e.radiiKey = r, e.radii = d.computedRadii(n, t.width, t.height)), e.radii;
	}, [d]), S = C(() => {
		let e = p.current.element;
		if (!e) return [];
		let t = Math.max(0, i) * Ke * (qe.get(e) ?? 1), n = [], r = e.hasAttribute("data-lg-morph"), a = e.getBoundingClientRect(), o = e.offsetWidth, s = e.offsetHeight, c = {
			left: a.left,
			top: a.top,
			sx: o / (a.width || 1),
			sy: s / (a.height || 1)
		}, l = 0;
		for (let i of f.current.values()) {
			let a = i.element.hasAttribute("data-lg-group-shaped"), u = !i.element.isConnected || i.element.hasAttribute("data-lg-hidden");
			if (u && !a) continue;
			let d = r ? Ye(i.element, e, c) : be(i.element, c);
			if (a) {
				let e = Math.max(d.width, d.height) / 3;
				l = Math.max(l, -d.x + e, -d.y + e, d.x + d.width - o + e, d.y + d.height - s + e);
			}
			if (u) continue;
			let f = r ? d.width / (i.element.offsetWidth || 1) : 1;
			if (f <= .001) continue;
			let p = !a, m = !1;
			for (let e of i.layers.values()) {
				for (let t = 0; t < e.length; t += 1) if (e[t].role === "body") {
					m = !0;
					break;
				}
				if (m) break;
			}
			if ((i.options.body ?? !0) && p && !m) {
				let e = x(i);
				n.push({
					role: "body",
					stretchLabels: !1,
					taperMerge: r,
					rect: {
						x: d.x,
						y: d.y,
						width: d.width,
						height: d.height
					},
					radii: f === 1 ? e : [
						e[0] * f,
						e[1] * f,
						e[2] * f,
						e[3] * f
					],
					lift: 0,
					magnify: 1,
					alpha: 1,
					merge: t,
					tint: null,
					light: 0
				});
			}
			for (let e of i.layers.values()) for (let i = 0; i < e.length; i += 1) {
				let a = e[i];
				n.push({
					...a,
					stretchLabels: !1,
					taperMerge: r && p && a.role === "body",
					rect: {
						x: a.rect.x * f + d.x,
						y: a.rect.y * f + d.y,
						width: a.rect.width * f,
						height: a.rect.height * f
					},
					radii: f === 1 ? a.radii : [
						a.radii[0] * f,
						a.radii[1] * f,
						a.radii[2] * f,
						a.radii[3] * f
					],
					merge: a.role === "body" && p ? t : a.merge
				});
			}
		}
		for (let e = 0; e < n.length; e += 1) {
			let t = n[e];
			l = Math.max(l, -t.rect.x, -t.rect.y, t.rect.x + t.rect.width - o, t.rect.y + t.rect.height - s);
		}
		let u = Math.ceil((l + 4) / 32) * 32;
		return u > m.current && (m.current = u, p.current.surface?.update(h())), n;
	}, [x, i]), T = de(v, "members", C(() => ({
		shapes: S(),
		moving: !1
	}), [S]), "layout"), E = C(() => {
		p.current.surface?.setShapes(S(), "members"), T();
	}, [S, T]), D = k(() => ({ join(e, t) {
		let n = {
			id: Ze += 1,
			element: e,
			options: t,
			layers: /* @__PURE__ */ new Map(),
			size: {
				width: 0,
				height: 0
			},
			style: null,
			radiiKey: "",
			radii: null
		};
		return f.current.set(n.id, n), {
			id: -n.id,
			element: e,
			get size() {
				return Xe(n);
			},
			get radii() {
				return x(n);
			},
			get smoothing() {
				return p.current.surface?.smoothing ?? 1;
			},
			get tone() {
				return p.current.surface?.tone ?? t.appearance ?? "light";
			},
			onTone(e) {
				return p.current.surface?.onTone(e) ?? (() => {});
			},
			setShapes(e, t = "default") {
				n.layers.set(t, e), E();
			},
			update(e) {
				n.options = {
					...n.options,
					...e
				}, n.radii = null, p.current.surface?.update({
					...h(),
					...g()
				}), E();
			},
			remove() {
				f.current.delete(n.id), E();
			}
		};
	} }), [E, x]);
	return /* @__PURE__ */ N("div", {
		"data-lg-group": "",
		...u,
		ref: b,
		children: /* @__PURE__ */ N(R, {
			value: v,
			children: /* @__PURE__ */ N(z, {
				value: D,
				children: l
			})
		})
	});
}
// ../../../userdata/providers/antigravity/7be9b928ae8cba283f02640839db79b9ad29c4740201527659e873129d9e1991/antigravity-acp/brain/d689f2c5-3795-4f00-992a-fa85a9936196/scratch/unzoid-liquid-glass/packages/liquid-glass/src/react/transition.ts
function $e(e, t, n, { enabled: r = !0, onRest: i, openResponse: o = .38, openDamping: s = .82, closeResponse: l = .28, movesLayout: u = !0 } = {}) {
	let d = ie(), f = A(c(Number(t))), p = A(n), m = A(i);
	return V(() => {
		p.current = n, m.current = i;
	}), V(() => {
		let t = f.current, n = Number(e);
		if (!r) {
			g(t, n);
			return;
		}
		if (re() || !t.active && t.value === n) {
			g(t, n), p.current(n), m.current?.();
			return;
		}
		a(t, n, {
			dampingRatio: e ? s : .94,
			response: e ? o : l
		});
		let i = performance.now(), c = i, _ = () => d?.controllers ? Ie(i, () => Fe([t], () => t.value).map((e) => e.value)) : void 0;
		return p.current(t.value, _()), Te(d, (e) => {
			let n = h(t, Math.max(0, e - c) / 1e3);
			return c = Math.max(c, e), p.current(t.value, n ? _() : void 0), n || m.current?.(), n;
		}, u);
	}, [
		r,
		e,
		d,
		o,
		s,
		l,
		u
	]), f;
}
// ../../../userdata/providers/antigravity/7be9b928ae8cba283f02640839db79b9ad29c4740201527659e873129d9e1991/antigravity-acp/brain/d689f2c5-3795-4f00-992a-fa85a9936196/scratch/unzoid-liquid-glass/packages/liquid-glass/src/react/morph.tsx
function et(e) {
	let t = 1 - Math.min(1, Math.max(0, e));
	return 1 - t * t;
}
function tt({ expanded: e, gap: t = 16, orientation: n = "horizontal", spacing: r = 12, style: i, children: a, ref: o, ...s }) {
	let c = A(null), l = X(c, o), u = ie(), d = A([]), f = (e, t) => {
		let n = c.current;
		if (!n) return;
		let r = et(e), i = 1 - e, a = Math.max(0, Math.min(1, (e - .25) * 2)), o = String(a * a * (3 - 2 * a)), s = !!u?.controllers;
		qe.set(n, r);
		let l = d.current;
		for (let e = 0; e < l.length; e += 1) {
			let { piece: n, x: a, y: c } = l[e], d = a * i, f = c * i, p = e === 0 ? 1 : r;
			s ? Je.set(n, {
				x: d,
				y: f,
				scale: p
			}) : Je.has(n) && Je.delete(n);
			let m = t ? t.plan((t) => {
				let n = Math.max(0, Math.min(1, (t - .25) * 2));
				return {
					transform: `translate(${a * (1 - t)}px,${c * (1 - t)}px) scale(${e === 0 ? 1 : et(t)})`,
					opacity: e === 0 ? "1" : String(n * n * (3 - 2 * n))
				};
			}) : void 0;
			$(u, n, {
				transform: `translate(${d}px,${f}px) scale(${p})`,
				opacity: e === 0 ? "1" : o
			}, m);
		}
	}, p = $e(e, e, f, {
		openResponse: .46,
		openDamping: .91,
		closeResponse: .42
	}), m = A(f);
	V(() => {
		m.current = f;
	});
	let h = A(null), g = A([]), v = A({
		gap: t,
		orientation: n,
		scene: u
	});
	return V(() => {
		let e = c.current;
		if (!e) return;
		let r = Array.from(e.querySelectorAll(":scope > [data-lg-piece]")), i = g.current, a = i.length === r.length && r.every((e, t) => i[t] === e), o = v.current.gap === t && v.current.orientation === n && v.current.scene === u, s = () => {
			let t = e.clientWidth / 2, n = e.clientHeight / 2;
			d.current = g.current.map((e) => ({
				piece: e,
				x: t - e.offsetLeft - e.offsetWidth / 2,
				y: n - e.offsetTop - e.offsetHeight / 2
			})), m.current(p.current.value), v.current.scene?.requestFrame();
		};
		if ((!a || !o || !h.current) && (g.current = r, v.current = {
			gap: t,
			orientation: n,
			scene: u
		}, s(), typeof ResizeObserver < "u" && (h.current || (h.current = new ResizeObserver(s), h.current.observe(e)), !a))) {
			h.current.disconnect(), h.current.observe(e);
			for (let e = 0; e < r.length; e += 1) h.current.observe(r[e]);
		}
	}, [
		a,
		t,
		n,
		u,
		p
	]), V(() => () => {
		h.current?.disconnect(), h.current = null, g.current = [];
	}, []), /* @__PURE__ */ N(Qe, {
		...s,
		ref: l,
		spacing: r,
		"data-lg-morph": "",
		"data-expanded": e,
		style: {
			gap: t,
			flexDirection: n === "horizontal" ? "row" : "column",
			...i
		},
		children: _.toArray(a).map((t, n) => /* @__PURE__ */ N("div", {
			"data-lg-piece": "",
			inert: !e && n > 0,
			children: t
		}, typeof t == "object" && "key" in t ? t.key : n))
	});
}
// ../../../userdata/providers/antigravity/7be9b928ae8cba283f02640839db79b9ad29c4740201527659e873129d9e1991/antigravity-acp/brain/d689f2c5-3795-4f00-992a-fa85a9936196/scratch/unzoid-liquid-glass/packages/liquid-glass/src/react/page-control.tsx
var nt = (e) => Number.isFinite(e) ? Math.trunc(e) : 0;
function rt({ count: e, value: t, defaultValue: n = 0, onValueChange: r, maxVisible: i = 10, hidesForSinglePage: a = !1, disabled: o = !1, onPointerDown: s, onPointerMove: c, onPointerUp: l, onPointerCancel: u, onLostPointerCapture: d, onKeyDown: f, ref: p, ...m }) {
	let [h, g] = le(t, n, r), _ = ie(), [v, y] = j(null), b = X(p, y), x = A(null), S = A(null), C = Math.max(0, nt(e)), w = Math.min(C, Math.max(3, nt(i))), T = (e) => Math.max(0, Math.min(C - 1, nt(e))), E = T(h), D = Math.min(C - w, Math.max(0, E - Math.floor(w / 2))), O = (e, t, n = !1) => {
		let r = S.current;
		if (!r || o || t !== r.id) return;
		if (r.touch) {
			if (!r.active) return;
			let t = performance.now();
			for (r.samples.push({
				x: e,
				time: t
			}); r.samples.length > 20 || t - r.samples[0].time > 120;) r.samples.shift();
			if (!r.moved && Math.abs(e - r.origin) <= 16) return;
			r.moved = !0;
		}
		let i = (e - (r.touch ? r.origin : r.start)) * (r.rtl ? -1 : 1), a = Math.round(i / r.pitch), s = n ? Math.min(w - 1, Math.max(0, a)) : a;
		g(T(r.first + s));
	}, k = (e, t, n = !1) => {
		let r = v?.querySelector("[data-lg-dots]");
		if (!v || !r || o || S.current || !w) return !1;
		let i = t === null ? Se(r, v) : r.getBoundingClientRect(), a = getComputedStyle(v).direction === "rtl", s = i.width / w || 15.5, c = i.x + (a ? i.width - s / 2 : s / 2);
		return S.current = {
			id: t,
			touch: n,
			origin: e,
			page: E,
			active: !n,
			moved: !1,
			samples: [],
			start: n ? c + (a ? -1 : 1) * (E - D) * s : c,
			first: n ? E : D,
			pitch: s,
			rtl: a,
			timer: n ? window.setTimeout(() => {
				let n = S.current;
				n && n.id === t && (n.active = !0, x.current = null, n.samples.push({
					x: e,
					time: performance.now()
				}), v.setAttribute("data-lg-scrubbing", ""));
			}, 150) : null
		}, n || O(e, t, !0), !0;
	}, M = (e) => {
		let t = S.current;
		if (!t || (t.timer !== null && window.clearTimeout(t.timer), v?.removeAttribute("data-lg-scrubbing"), S.current = null, !e || !t.touch || o)) return;
		let n = t.rtl ? -1 : 1, r = performance.now();
		if (t.active) {
			let e = t.samples[0], i = t.samples.at(-1);
			if (e && i && i.time > e.time && r - i.time < 120) {
				let t = n * (i.x - e.x) * 1e3 / (i.time - e.time);
				Math.abs(t) > 800 && g(t > 0 ? C - 1 : 0);
			}
			return;
		}
		if (C === 2) {
			g(1 - t.page);
			return;
		}
		let i = x.current, a = i && r - i.time < 750 && Math.abs(t.origin - i.x) <= 8 ? i.direction : Math.abs(t.origin - t.start) <= 3.75 ? 0 : Math.sign(t.origin - t.start) * n;
		x.current = {
			x: t.origin,
			time: r,
			direction: a
		}, a && g(T(t.page + a));
	}, P = we(_, v, {
		down: ({ x: e }) => k(e, null, !0),
		move: ({ x: e }) => O(e, null),
		up: M
	}, !o);
	if (V(() => () => {
		let e = S.current;
		e?.timer != null && window.clearTimeout(e.timer), v?.removeAttribute("data-lg-scrubbing"), S.current = null;
	}, [v, o]), !C || C === 1 && a) return null;
	let F = (e, t = !1) => {
		S.current?.id === e.pointerId && M(t);
	};
	return /* @__PURE__ */ N(Ge, {
		...m,
		ref: b,
		radius: "capsule",
		floating: !0,
		role: "slider",
		"aria-label": m["aria-label"] ?? "Page",
		"aria-valuemin": 1,
		"aria-valuemax": C,
		"aria-valuenow": E + 1,
		"aria-valuetext": m["aria-valuetext"] ?? `${E + 1} of ${C}`,
		"aria-disabled": o || void 0,
		tabIndex: o ? -1 : m.tabIndex ?? 0,
		"data-lg-pages": "",
		onPointerDown: (e) => {
			s?.(e), o || e.defaultPrevented || e.button !== 0 || S.current || P && e.pointerType === "touch" || k(e.clientX, e.pointerId, e.pointerType === "touch") && te(e.currentTarget, e.pointerId);
		},
		onPointerMove: (e) => {
			c?.(e), e.defaultPrevented || O(e.clientX, e.pointerId);
		},
		onPointerUp: (e) => {
			l?.(e), F(e, !0);
		},
		onPointerCancel: (e) => {
			u?.(e), F(e);
		},
		onLostPointerCapture: (e) => {
			d?.(e), F(e);
		},
		onKeyDown: Q((e) => {
			if (o || e.defaultPrevented) return;
			let t;
			switch (e.key) {
				case "ArrowLeft":
					t = E - (getComputedStyle(e.currentTarget).direction === "rtl" ? -1 : 1);
					break;
				case "ArrowRight":
					t = E + (getComputedStyle(e.currentTarget).direction === "rtl" ? -1 : 1);
					break;
				case "ArrowUp":
					t = E + 1;
					break;
				case "ArrowDown":
					t = E - 1;
					break;
				case "Home":
					t = 0;
					break;
				case "End":
					t = C - 1;
					break;
				case "PageUp":
					t = E + w;
					break;
				case "PageDown":
					t = E - w;
					break;
				default: return;
			}
			e.preventDefault(), g(T(t));
		}, f),
		children: /* @__PURE__ */ N("span", {
			"data-lg-dots": "",
			"aria-hidden": "true",
			children: Array.from({ length: w }, (e, t) => {
				let n = D + t, r = t === 0 && D > 0 || t === w - 1 && D + w < C;
				return /* @__PURE__ */ N("span", {
					"data-lg-dot": "",
					"data-edge": r || void 0,
					"data-selected": E === n || void 0
				}, n);
			})
		})
	});
}
// ../../../userdata/providers/antigravity/7be9b928ae8cba283f02640839db79b9ad29c4740201527659e873129d9e1991/antigravity-acp/brain/d689f2c5-3795-4f00-992a-fa85a9936196/scratch/unzoid-liquid-glass/packages/liquid-glass/src/motion/menu.ts
var it = {
	dampingRatio: .75,
	response: .35
}, at = {
	dampingRatio: .8,
	response: .49
}, ot = {
	dampingRatio: 1,
	response: .14
}, st = {
	dampingRatio: 1,
	response: .21
}, ct = {
	dampingRatio: .8,
	response: .315
}, lt = {
	dampingRatio: 1,
	response: .17
}, ut = {
	dampingRatio: 1,
	response: .07
}, dt = {
	dampingRatio: 1,
	response: .42
}, ft = {
	dampingRatio: 1,
	response: .114
};
function pt(e, t, n, r, i, o, s) {
	return t < i && n >= i ? (h(e, i - t), a(e, o, s), h(e, n - i)) : h(e, r);
}
function mt() {
	return {
		open: c(),
		kick: c(),
		groupKick: c(),
		scale: c(1),
		round: c(1),
		label: c(),
		trigger: c(1),
		union: c(),
		veil: c(),
		elapsed: 0
	};
}
function ht(e, t, n) {
	e.elapsed = 0;
	let r = Number(t), i = t ? it : at;
	a(e.open, r, i), a(e.trigger, 1 - r, i), a(e.veil, r, lt), a(e.kick, +!n, ot), a(e.groupKick, n || t ? 0 : 1, at), a(e.round, t && n ? 0 : 1, i), a(e.scale, n ? 1 : 2, st), a(e.union, n ? 0 : 20, ut), a(e.label, r, t ? st : ft), n && (g(e.open, e.open.target), g(e.trigger, e.trigger.target), g(e.veil, e.veil.target), g(e.kick, e.kick.target), g(e.groupKick, e.groupKick.target), g(e.round, e.round.target), g(e.scale, e.scale.target), g(e.union, e.union.target), g(e.label, e.label.target));
}
var gt = (e) => [
	e.open,
	e.kick,
	e.groupKick,
	e.scale,
	e.round,
	e.label,
	e.trigger,
	e.union,
	e.veil
];
function _t(e) {
	let t = r(gt(e)), { elapsed: n } = e;
	return () => {
		t(), e.elapsed = n;
	};
}
function vt(e, t) {
	let n = e.open.target === 1, r = n ? it : at, i = e.elapsed, a = e.elapsed = i + t, o = h(e.open, t);
	return o = h(e.label, t) || o, o = h(e.trigger, t) || o, o = h(e.veil, t) || o, o = pt(e.kick, i, a, t, .07, 0, r) || o, o = pt(e.groupKick, i, a, t, .105, 0, at) || o, o = pt(e.scale, i, a, t, n ? .084 : .07, 1, ct) || o, o = pt(e.union, i, a, t, n ? .21 : .07, 0, dt) || o, o = pt(e.round, i, a, t, .07, +!n, r) || o, o;
}
var yt = (e, t, n) => e + (t - e) * n, bt = (e) => Math.min(1, Math.max(0, e)), xt = (e) => {
	let t = bt(e);
	return t * t * (3 - 2 * t);
};
function St(e, t) {
	let { panel: n, button: r, seedless: i } = t, a = t.popover, o = t.side === "top" || t.side === "bottom", s = r.x + r.width / 2, c = r.y + r.height / 2, l = t.drop ?? {
		x: s,
		y: c
	}, u = n.x + n.width / 2 - l.x, d = n.y + n.height / 2 - l.y, f = Math.max(0, e.open.value), p = i ? 0 : r.height * .5 / Math.max(1, n.width, n.height), m = yt(p, 1, f), h = n.width * m, g = t.popover ? yt(n.width * p, n.height, f) : yt(n.width, n.height, f) * m, _ = i ? 0 : .25 * f, v = t.side === "top" ? 1 : t.side === "bottom" ? 0 : .5, y = i && !t.kicked || !o || t.popover ? 0 : (1 - 2 * v) * Math.max(.5, bt((n.height - 60) / 140)), b = l.x + u * f - h / 2, x = l.y + d * f + 80 * y * e.kick.value * m - g / 2, S = t.pressed, C = i ? 1 : t.drop ? xt(f / .06) : xt((f - .06) / .2), w = t.drop ? 1 - bt(f / .53) ** 3 : 1, T = yt(1, Math.max(0, e.trigger.value), C) * w, E = T * (S && r.width ? S.width / r.width : 1), D = T * (S && r.height ? S.height / r.height : 1), O = r.width * E, k = r.height * D, A = Math.max(0, Math.min(h, g) / 2), j = (S ? S.x + (S.width - r.width) / 2 : 0) * T, M = (S ? S.y + (S.height - r.height) / 2 : 0) * T, N = u * _ + j, P = d * _ - 40 * y * e.groupKick.value * D + M;
	if (!i && !t.drop && E > 0) {
		let t = b + h / 2, n = x + A + (g - 2 * A) * v, r = t - s - N, i = n - c - P, a = bt(1 - .86 * (A + Math.min(O, k) / 2) / Math.max(1, Math.hypot(r, i))) * bt(Math.abs(e.open.velocity) / 3);
		N += r * a, P += i * a;
	}
	t.drop && (N = j), N = yt(j, N, C), P = yt(M, P, C);
	let F = +!a, I = bt(f) ** 1.2;
	return {
		panel: {
			x: b,
			y: x,
			width: h,
			height: g
		},
		corner: Math.min(A, yt(t.radius, n.width, bt(e.round.value)) * m),
		button: {
			x: s + N - O / 2,
			y: c + P - k / 2,
			width: O,
			height: k
		},
		buttonScale: E,
		buttonScaleY: D,
		tx: N,
		ty: P,
		merge: i ? 0 : Math.max(0, e.union.value) * C,
		grown: f,
		alpha: i ? I * bt(e.veil.value) : 1,
		iconAlpha: i ? 1 - bt(f) : bt(T),
		contentAlpha: bt(e.label.value) * (a ? xt((f - .5) / .45) : I),
		contentScale: 1 + .3 * (e.scale.value - 1) * F,
		blur: a ? 0 : 2.5 * bt(e.scale.value - 1),
		shift: {
			x: (b + h / 2 - n.x - n.width / 2) * F,
			y: (x + g / 2 - n.y - n.height / 2) * F
		}
	};
}
function Ct(e, t) {
	if (t < .01) return "";
	let n = Math.round(e);
	return n > 0 ? `blur(${n}px)` : "";
}
function wt(e, t) {
	e.style.filter !== t && (e.style.filter = t);
}
// ../../../userdata/providers/antigravity/7be9b928ae8cba283f02640839db79b9ad29c4740201527659e873129d9e1991/antigravity-acp/brain/d689f2c5-3795-4f00-992a-fa85a9936196/scratch/unzoid-liquid-glass/packages/liquid-glass/src/react/tool-run.ts
var Tt = /* @__PURE__ */ new WeakMap(), Et = (e) => {
	let t = e?.closest("[data-lg-toolbar]");
	return e && t && Tt.get(t)?.(e) || null;
};
function Dt(e, t) {
	let n = t.getBoundingClientRect(), r = n.width / (t.offsetWidth || 1), i = n.height / (t.offsetHeight || 1);
	return {
		x: n.left + e.x * r,
		y: n.top + e.y * i,
		width: e.width * r,
		height: e.height * i
	};
}
var Ot = [
	"width",
	"height",
	"color",
	"fill",
	"stroke",
	"strokeWidth",
	"font",
	"letterSpacing",
	"opacity",
	"display",
	"alignItems",
	"justifyContent",
	"gap",
	"padding",
	"borderRadius",
	"background",
	"boxSizing"
];
function kt(e, t) {
	let n = e.style;
	if (!n) return;
	let r = getComputedStyle(t);
	for (let e of Ot) r[e] && (n[e] = r[e]);
	e.removeAttribute("id");
}
function At(e, t) {
	e.replaceChildren(...t.tools.map((n, r) => {
		let i = e.ownerDocument.createElement("span");
		kt(i, n);
		for (let e of n.childNodes) {
			let t = e.cloneNode(!0);
			if (i.append(t), !(t instanceof Element) || !(e instanceof Element)) continue;
			kt(t, e);
			let n = e.querySelectorAll("*");
			t.querySelectorAll("*").forEach((e, t) => {
				n[t] && !n[t].closest("svg") && kt(e, n[t]), e.removeAttribute("id");
			});
		}
		let { style: a } = i;
		return a.position = "absolute", a.flex = "none", a.margin = "0", a.opacity = "1", a.left = `${t.places[r].x}px`, a.top = `${t.places[r].y}px`, i;
	}));
}
// ../../../userdata/providers/antigravity/7be9b928ae8cba283f02640839db79b9ad29c4740201527659e873129d9e1991/antigravity-acp/brain/d689f2c5-3795-4f00-992a-fa85a9936196/scratch/unzoid-liquid-glass/packages/liquid-glass/src/react/panel-morph.ts
var jt = [
	1,
	59 / 255,
	48 / 255,
	.1
];
function Mt(e, t, n, r = 1, i = null) {
	let a = Math.min(t, e.width / 2, e.height / 2);
	return {
		role: "body",
		rect: e,
		radii: [
			a,
			a,
			a,
			a
		],
		lift: 0,
		magnify: 1,
		alpha: r,
		merge: n,
		tint: i,
		light: 0
	};
}
var Nt = /* @__PURE__ */ new WeakMap();
function Pt(e) {
	Nt.get(e)?.give(!1), Nt.delete(e), e.removeAttribute("data-lg-hidden"), e.style.removeProperty("--lg-menu-icon"), e.style.removeProperty("--lg-menu-icon-transform");
}
var Ft = 100;
function It(e, t, n) {
	if (!e) return;
	let r = getComputedStyle(n);
	e.style.left = `${t.x}px`, e.style.top = `${t.y}px`, e.style.minWidth = e.style.minHeight = "0", e.style.width = `${t.width}px`, e.style.height = `${t.height}px`, e.style.padding = r.padding, e.style.borderRadius = r.borderRadius, e.style.color = r.color, e.style.font = r.font, e.style.letterSpacing = r.letterSpacing, e.style.justifyContent = r.justifyContent, e.style.gap = r.gap, e.style.textAlign = r.textAlign;
	for (let t of [
		"data-lg-select-trigger",
		"data-placeholder",
		"data-invalid"
	]) n.hasAttribute(t) ? e.setAttribute(t, "") : e.removeAttribute(t);
	let i = n.getAttribute("data-size");
	i === null ? e.removeAttribute("data-size") : e.setAttribute("data-size", i);
}
var Lt = (e) => Math.abs(e.open.value - 1) < 15e-5 && Math.abs(e.open.velocity) < .004 && Math.abs(e.scale.value - 1) < 5e-4 && Math.abs(e.scale.velocity) < .01 && Math.abs(e.kick.value) < 3e-4 && Math.abs(e.round.value) < .001, Rt = (e) => e.veil.value < .004 && e.label.value < .004, zt = (e) => Math.abs(e.contentScale - 1) < 5e-4 && Math.abs(e.shift.x) < .05 && Math.abs(e.shift.y) < .05, Bt = (e) => `translate3d(${e.tx}px,${e.ty}px,0) scale(${Math.max(.01, e.buttonScale)},${Math.max(.01, e.buttonScaleY)})`;
function Vt() {
	let e = [], t = !1;
	return {
		get visible() {
			return t;
		},
		push(n, r, i) {
			let { next: a, shown: o } = n.frameOf(r.element);
			e.at(-1)?.frame === a && e.pop(), e.push({
				frame: a,
				value: i
			});
			let s;
			for (; e[0] && e[0].frame <= o;) s = e.shift().value;
			return t ||= s !== void 0, s;
		}
	};
}
var Ht = /* @__PURE__ */ new WeakMap();
function Ut(e, t) {
	if (!e?.controllers) return () => {};
	Ht.set(t, (Ht.get(t) ?? 0) + 1), t.setAttribute("data-lg-revealing", "");
	let n = !0;
	return () => {
		if (!n) return;
		n = !1;
		let r = Ht.get(t) - 1;
		Ht.set(t, r), r || (t.removeAttribute("data-lg-revealing"), e.invalidate(t));
	};
}
var Wt = /* @__PURE__ */ new WeakMap();
function Gt({ state: e, opening: t, geometry: n, trigger: r, mask: i, inner: a, proxy: o, scene: s, surface: c, radius: l, replace: u, run: d = null, kicked: f = !1, popupTint: p, immediate: m = !1, onClosed: h }) {
	if (t && s?.controllers && !s.error && !c) return;
	let g = m || re() || !!s?.error;
	ht(e, t, g);
	let _ = u && (!!d || r.hasAttribute("data-lg-button")), v = () => _ ? d ? d.body() : ee.get(r) : void 0, y = () => _ ? d ? d.ahead() : B.get(r) : void 0, b = n.current;
	if (!b) return;
	if (c && _) {
		let e = b.button, n = b.panel, i = v(), a = i ? Math.max(-i.x, -i.y, i.x + i.width - e.width, i.y + i.height - e.height) : 0, s = Math.ceil(Math.max(0, -e.x, -e.y, e.x + e.width - n.width, e.y + e.height - n.height) + 20 + Math.max(8, a));
		(t || s > (Wt.get(c) ?? 0)) && (Wt.set(c, s), c.update({ overhang: s })), d ? (o.current && At(o.current, d), Nt.get(r)?.bar !== d.bar && Nt.get(r)?.give(!1), Nt.set(r, d), d.give(!0)) : r.setAttribute("data-lg-hidden", "");
	}
	_ && It(o.current, b.button, r);
	let x = s?.controllers, S = i.hasAttribute("data-lg-popover-clip"), C = S && c && !g ? Ut(s, c.element) : () => {}, w = !1, T = null, E = null, D = null, O = null, k = 0, A = 0, j = performance.now(), M = S, N = Vt(), P = !1, F = (t, n) => St(e, {
		...t,
		pressed: n,
		seedless: !_,
		kicked: f,
		popover: S,
		radius: l
	}), I = (e) => {
		let t = e.contentAlpha >= .999 ? "" : String(e.contentAlpha);
		return M ? { opacity: t } : {
			transform: zt(e) ? "" : `translate3d(${e.shift.x}px,${e.shift.y}px,0) scale(${e.contentScale})`,
			opacity: t
		};
	}, L = (e) => e.buttonScale > .01 ? {
		opacity: e.iconAlpha < .01 ? "0" : String(e.iconAlpha),
		transform: e.buttonScale === 1 && e.buttonScaleY === 1 && !e.tx && !e.ty ? "" : Bt(e)
	} : {
		opacity: "0",
		transform: Bt(e)
	}, R = (n) => {
		let r = y(), { panel: i, button: a } = n, o = [
			i.width,
			i.height,
			a.x,
			a.y,
			a.width,
			a.height
		].join();
		return Ie(`${j}:${o}:${r?.key}`, () => {
			let i = r?.frames(), a = v(), o = 0;
			return Pe({ save: () => _t(e) }, (r) => ({
				moving: vt(e, r) && !(t && Lt(e)),
				view: F(n, i ? (i[o++] ?? i.at(-1))?.body : a)
			})).map((e) => e.view);
		});
	}, z = (l = !1) => {
		let f = n.current;
		if (!f) return;
		let m = F(f, v()), h = !p?.current && r.hasAttribute("data-invalid") ? jt : null, y = [Mt(m.panel, m.corner, m.merge, m.alpha)];
		_ && m.buttonScale > .01 && y.push(Mt(m.button, Infinity, m.merge, 1, h)), c?.setShapes(y, "morph");
		let b = x && s && c && !g && !l, C = m;
		if (b) {
			if (t) C = N.push(s, c, m);
			else if (!P) return;
			if (t && !N.visible) {
				if (e.open.value !== 0) return;
				C = m;
			}
		}
		let k = b && !S && (!t || N.visible) ? R(f) : void 0;
		if (C) {
			let e = C.panel, { width: n, height: r } = f.panel, a = C.grown >= .998 && t ? "" : `inset(${e.y}px ${n - e.x - e.width}px ${r - e.y - e.height}px ${e.x}px round ${C.corner}px)`;
			a !== T && (T = a, i.style.clipPath = a);
		}
		if (M) C && $(s, S ? i : a, I(C));
		else {
			let e = C ?? null;
			e && wt(a, Ct(e.blur, e.contentAlpha)), $(s, a, I(m), k?.plan(I));
		}
		if (!u) return;
		let A = _ && m.buttonScale > .01 ? Bt(m) : "", j = m.iconAlpha < .01 ? "0" : String(m.iconAlpha), z = o.current;
		if (z && _) {
			if (x && w && m.buttonScale <= .01 && r.hasAttribute("data-lg-face-proxied")) return;
			if (w = m.buttonScale <= .01, $(s, z, L(m), k?.plan(L)), z.hasAttribute("data-invalid")) {
				let e = Math.max(0, Math.min(1, 1 - m.grown / .14)), t = e < .01 ? "0" : String(e);
				t !== E && (E = t, z.style.setProperty("--_lg-ring", t));
			}
			if (r.hasAttribute("data-lg-face-proxied")) return;
		}
		d || (A && A !== D && (D = A, r.style.setProperty("--lg-menu-icon-transform", A)), j !== O && (O = j, r.style.setProperty("--lg-menu-icon", j)));
	}, V = () => {
		C(), t ? c?.setShapes([], "morph") : (Pt(r), h());
	}, te = (e) => !_ || !x || !s || !c || s.error ? (V(), !1) : (C(), Pt(r), c.element.setAttribute("data-lg-hidden", ""), k = s.frameOf(d?.bar ?? r).next, A = e, !0);
	if (z(), g) {
		V();
		return;
	}
	let H = performance.now(), U = Te(s, (n) => {
		if (k) return s && s.frameOf(d?.bar ?? r).shown < k && n - A < Ft ? !0 : (h(), !1);
		let i = Math.max(0, (n - H) / 1e3);
		H = Math.max(n, H), P = !0;
		let a = vt(e, i), o = x && t && Lt(e);
		return o && ht(e, !0, !0), z(!a || !!o), !a || o || !t && (_ ? e.open.value <= .006 && Math.abs(1 - e.trigger.value) < .012 : Rt(e)) ? t ? (V(), !1) : te(n) : !0;
	}, !S && !i.hasAttribute("data-lg-ignore"));
	return () => {
		U(), C(), k && c?.element.removeAttribute("data-lg-hidden");
	};
}
// ../../../userdata/providers/antigravity/7be9b928ae8cba283f02640839db79b9ad29c4740201527659e873129d9e1991/antigravity-acp/brain/d689f2c5-3795-4f00-992a-fa85a9936196/scratch/unzoid-liquid-glass/packages/liquid-glass/src/react/callout.tsx
var Kt = 10, qt = [
	5,
	5,
	5,
	5
];
function Jt(e, t, n) {
	let r = n.x + n.width / 2, i = n.y + n.height / 2, a = -i, o = r - e.width, s = i - e.height, c = -r, l = a, u = 0;
	if (o > l && (l = o, u = 1), s > l && (l = s, u = 2), c > l && (l = c, u = 3), l <= 0) return null;
	let d = u % 2 == 0 ? e.width : e.height, f = Math.min(Math.max(u % 2 == 0 ? r : i, t), d - t) - Kt / 2;
	return u === 0 ? {
		x: f,
		y: -11,
		width: Kt,
		height: 12
	} : u === 2 ? {
		x: f,
		y: e.height - 1,
		width: Kt,
		height: 12
	} : u === 1 ? {
		x: e.width - 1,
		y: f,
		width: 12,
		height: Kt
	} : {
		x: -11,
		y: f,
		width: 12,
		height: Kt
	};
}
function Yt(e, t, n) {
	let r = {
		role: "body",
		rect: {
			x: 0,
			y: 0,
			width: e.width,
			height: e.height
		},
		radii: t,
		lift: 0,
		magnify: 1,
		alpha: 1,
		merge: 18,
		tint: null,
		light: 0
	};
	return n ? [r, {
		...r,
		rect: n,
		radii: qt
	}] : [r];
}
function Xt({ pointAt: e, radius: t = 22, material: n, tint: r, appearance: i, adaptive: a, ref: o, children: s, ...c }) {
	let { merged: l, surface: u } = Zt({
		pointAt: e,
		radius: t,
		material: n,
		tint: r,
		appearance: i,
		adaptive: a,
		ref: o
	});
	return /* @__PURE__ */ N("div", {
		...c,
		ref: l,
		children: /* @__PURE__ */ N(R, {
			value: u,
			children: s
		})
	});
}
function Zt({ pointAt: e, radius: t = 22, material: n, tint: r, appearance: i, adaptive: a, ref: o, held: s }) {
	let { ref: c, element: l, surface: u } = oe({
		radius: t,
		floating: !0,
		appearance: i,
		material: n,
		tint: r,
		adaptive: a,
		overhang: 14
	}), d = X(c, o), f = ie();
	return V(() => f?.requestFrame(), [f, e]), de(e ? u : null, "callout", (n, r, i) => {
		if (s?.current) return {
			shapes: s.current,
			moving: !0
		};
		if (!e?.isConnected || !l) return {
			shapes: Yt(i.size, i.radii, null),
			moving: !1
		};
		let a = Se(e, l), o = ee.get(e), c = Jt(i.size, t, o ? {
			...o,
			x: a.x + o.x,
			y: a.y + o.y
		} : a);
		return {
			shapes: Yt(i.size, i.radii, c),
			moving: !1
		};
	}, "layout", { anchor: e }), {
		merged: d,
		surface: u
	};
}
// ../../../userdata/providers/antigravity/7be9b928ae8cba283f02640839db79b9ad29c4740201527659e873129d9e1991/antigravity-acp/brain/d689f2c5-3795-4f00-992a-fa85a9936196/scratch/unzoid-liquid-glass/packages/liquid-glass/src/react/dialog.tsx
var Qt = .404, $t = {
	dampingRatio: 1,
	response: 2 * Math.PI * Qt / 9.233413476
}, en = {
	dampingRatio: .82,
	response: .32
}, tn = {
	dampingRatio: .96,
	response: .19
}, nn = {
	dampingRatio: 1,
	response: .16
}, rn = {
	dampingRatio: 1,
	response: .135
}, an = {
	dampingRatio: 1,
	response: .22
}, on = {
	dampingRatio: 1,
	response: .15
};
function sn(e = 0) {
	return {
		scale: c(e ? 1 : 1.2),
		shift: c(e),
		alpha: c(0),
		scrim: c(0)
	};
}
function cn(e, t, n, r = 0) {
	let i = r !== 0;
	a(e.scale, 1, $t), a(e.shift, t ? 0 : r, t ? en : tn), a(e.alpha, Number(t), i ? t ? nn : rn : $t), a(e.scrim, Number(t), i ? t ? an : on : $t), n && (g(e.scale, e.scale.target), g(e.shift, e.shift.target), g(e.alpha, e.alpha.target), g(e.scrim, e.scrim.target));
}
function ln(e, t) {
	let n = h(e.scale, t);
	return n = h(e.shift, t) || n, n = h(e.alpha, t) || n, n = h(e.scrim, t) || n, n;
}
function un(e, t) {
	let n = {
		scale: { ...e.scale },
		shift: { ...e.shift },
		alpha: { ...e.alpha },
		scrim: { ...e.scrim }
	}, r = () => ({
		transform: `translate3d(0,${n.shift.value}px,0)`,
		opacity: dn(n.alpha.value),
		backdrop: dn(n.scrim.value)
	}), i = [r()];
	for (let e = 0; e < 60; e++) {
		if (ln(n, 1 / 60), (t ? Math.abs(n.shift.value) < .05 && Math.abs(n.shift.velocity) < 1 && n.scrim.value >= .998 && n.alpha.value >= .998 : n.alpha.value <= .008 && n.scrim.value <= .008) || e === 59) {
			for (let e of Object.values(n)) g(e, e.target);
			i.push(r());
			break;
		}
		i.push(r());
	}
	return i;
}
var dn = (e) => Math.min(1, Math.max(0, e));
function fn(e, t, n) {
	let r = Math.min(t, e.width / 2, e.height / 2);
	return {
		role: "body",
		rect: e,
		radii: [
			r,
			r,
			r,
			r
		],
		lift: 0,
		magnify: 1,
		alpha: n,
		merge: 0,
		tint: null,
		light: 0
	};
}
var pn = "button:not(:disabled),[href],input:not(:disabled),select:not(:disabled),textarea:not(:disabled),[tabindex]:not([tabindex=\"-1\"])";
function mn(e) {
	return [...e.querySelectorAll(pn)].filter((e) => !e.hasAttribute("inert") && e.getAttribute("aria-hidden") !== "true");
}
var hn = (e) => e.props, gn = (e) => e && x(e) ? hn(e).ref : void 0, _n = (e) => e, vn = y(null), yn = y(null), bn = (e) => {
	let t = w(vn);
	if (!t) throw Error(`${e} must be inside a GlassDialog.`);
	return t;
};
function xn({ open: e, defaultOpen: t = !1, onOpenChange: n, role: r = "dialog", dismissible: i = !0, children: a }) {
	let [o, s] = le(e, t, n), c = E(), l = A(null), [u, d] = j(null), [f, p] = j(0), [m, h] = j(0), g = C(() => (p((e) => e + 1), () => p((e) => Math.max(0, e - 1))), []), _ = C(() => (h((e) => e + 1), () => h((e) => Math.max(0, e - 1))), []), v = k(() => ({
		open: o,
		setOpen: s,
		role: r,
		dismissible: i,
		popupId: `${c}-dialog`,
		titleId: `${c}-title`,
		descriptionId: `${c}-desc`,
		hasTitle: f > 0,
		hasDescription: m > 0,
		registerTitle: g,
		registerDescription: _,
		trigger: l,
		setFaceHost: d
	}), [
		o,
		s,
		r,
		i,
		c,
		f,
		m,
		g,
		_
	]);
	return /* @__PURE__ */ N(vn, {
		value: v,
		children: /* @__PURE__ */ N(yn, {
			value: u,
			children: a
		})
	});
}
function Sn({ render: e, ref: t, onClick: n, ...r }) {
	let i = bn("GlassDialogTrigger"), a = w(yn), o = X(i.trigger, t, gn(e)), s = {
		"aria-haspopup": "dialog",
		"aria-expanded": i.open,
		"aria-controls": i.open ? i.popupId : void 0,
		onClick: Q((e) => {
			e.defaultPrevented || i.setOpen(!i.open);
		}, n)
	};
	if (e && x(e)) {
		let { children: t, ...n } = r;
		return v(_n(e), {
			...We(hn(e), {
				...n,
				...s
			}),
			ref: o
		}, t ?? hn(e).children);
	}
	return /* @__PURE__ */ P(ze, {
		...r,
		...s,
		ref: o,
		specular: !1,
		"data-lg-face-proxied": a ? "" : void 0,
		children: [r.children, a && F(r.children, a)]
	});
}
function Cn({ container: e, ...t }) {
	let n = bn("GlassDialogPopup"), r = w(I), [i, a] = j(n.open);
	n.open && !i && a(!0);
	let o = C(() => a(!1), []);
	if (!i) return null;
	let s = e ?? r?.root ?? (typeof document > "u" ? null : document.body);
	return s ? F(/* @__PURE__ */ N(z, {
		value: null,
		children: /* @__PURE__ */ N(wn, {
			...t,
			onExited: o
		})
	}), s) : null;
}
function wn({ material: e, tint: t, appearance: n, adaptive: r, radius: i = 34, placement: a = "center", width: s, backdrop: c = !0, contained: l = !1, autoFocus: u = !0, onExited: d, style: f, children: p, onKeyDown: m, ref: h, ..._ }) {
	let v = bn("GlassDialogPopup"), y = ie(), b = A(null), x = A(null), S = A(null), w = A(null), E = A(null), D = A(!1), O = C(() => {
		if (!D.current) return;
		D.current = !1;
		let e = b.current, t = document.activeElement, n = !e || t instanceof Node && e.contains(t), r = t === document.body || t === null;
		(n || r) && ((v.trigger.current?.isConnected ? v.trigger.current : null) ?? (E.current?.isConnected ? E.current : null))?.focus({ preventScroll: !0 }), E.current = null;
	}, [v.trigger]), { ref: k, surface: j } = oe({
		body: !0,
		floating: !0,
		shadowLift: 1,
		specular: !1,
		material: e,
		tint: t,
		appearance: n,
		adaptive: r,
		radius: i,
		overhang: 28,
		labelsInGlass: !1
	}), M = X(b, k, h);
	V(() => {
		let e = b.current, t = x.current;
		if (!e || !t) return;
		let n = v.open;
		if (n && y?.controllers && !y.error && !j) return;
		let r = a === "bottom", s = r ? e.offsetHeight + 40 : void 0, c = w.current ??= sn(s), l = re(), u = !!(j && y && !y.error);
		cn(c, n, l, s);
		let f = u && !r && !l && !!y?.controllers, p = f ? Ut(y, e) : () => {}, m = null, h = null, _ = null, C = null, T = null, E = !1, D = !1, k = () => {
			let a = r ? 1 : Math.max(.01, c.scale.value), o = c.shift.value, s = dn(c.alpha.value), l = dn(c.scrim.value), d = r && n ? 3.2 * (1 - s) : 0;
			if (S.current) {
				let e = String(l);
				e !== m && (m = e, $(y, S.current, { opacity: e }));
			}
			let p = n && Math.abs(a - 1) < 5e-4 && Math.abs(o) < .05 && s >= .998, g = p ? "" : `translate3d(0,${o.toFixed(2)}px,0) scale(${a.toFixed(4)})`, v = s >= .998 ? "" : String(s);
			if (u && !r) {
				if (p) j?.setShapes([], "dialog");
				else {
					let t = j?.size.width || e.offsetWidth, n = j?.size.height || e.offsetHeight, r = t * a, c = n * a, l = (t - r) / 2, u = (n - c) / 2 + o;
					j?.setShapes([fn({
						x: l,
						y: u,
						width: r,
						height: c
					}, i * a, s)], "dialog");
				}
				E || (E = !0, $(y, e, null)), e.style.transform && (e.style.transform = ""), e.style.opacity && (e.style.opacity = "");
				let n = f ? "" : g;
				(n !== h || v !== _) && (h = n, _ = v, $(y, t, {
					transform: n,
					opacity: v
				})), wt(t, Ct(d, s));
			} else (g !== C || v !== T) && (C = g, T = v, $(y, e, {
				transform: g,
				opacity: v
			})), D || (D = !0, $(y, t, null)), t.style.transform && (t.style.transform = ""), t.style.opacity && (t.style.opacity = ""), wt(t, Ct(d, s));
		}, A = () => {
			p(), n ? (u && j?.setShapes([], "dialog"), $(y, e, null), S.current && $(y, S.current, null), e.style.transform && (e.style.transform = ""), e.style.opacity && (e.style.opacity = ""), $(y, t, null), t.style.transform && (t.style.transform = ""), t.style.opacity && (t.style.opacity = ""), t.style.filter && (t.style.filter = ""), S.current && (S.current.style.opacity = "1")) : (w.current = null, O(), d());
		};
		if (r && !l && y?.controllers && !y.error && S.current) {
			let t = un(c, n), r = o(y, [{
				element: e,
				frame: ({ transform: e, opacity: t }) => ({
					transform: e,
					opacity: t
				})
			}, {
				element: S.current,
				frame: (e) => ({ opacity: e.backdrop })
			}], t, {
				releaseOnFinish: n,
				interrupt: (e) => ln(c, e),
				done: () => {
					for (let e of Object.values(c)) g(e, e.target);
					A();
				}
			});
			if (r) return r.stop;
		}
		if (k(), l) {
			A();
			return;
		}
		let M = performance.now(), N = M, P = Te(y, (e) => {
			let t = Math.max(0, (e - N) / 1e3);
			N = Math.max(e, N);
			let i = ln(c, t);
			if (!r && (e - M) / 1e3 >= Qt) {
				for (let e of Object.values(c)) g(e, e.target);
				return k(), A(), !1;
			}
			return k(), !i || r && !n && c.alpha.value <= .008 && c.scrim.value <= .008 ? (A(), !1) : !0;
		}, r);
		return () => {
			P(), p();
		};
	}, [
		v.open,
		y,
		j,
		i,
		a,
		O,
		d
	]), T(() => {
		if (v.open && !D.current) {
			D.current = !0;
			let e = document.activeElement;
			if (E.current = e instanceof HTMLElement ? e : null, u && b.current) {
				let e = b.current;
				(e.querySelector("[autofocus]") ?? mn(e)[0] ?? e).focus({ preventScroll: !0 });
			}
		} else !v.open && D.current && O();
	}, [
		v.open,
		u,
		O
	]), T(() => {
		if (!v.open || !v.dismissible) return;
		let e = (e) => {
			e.defaultPrevented || e.key !== "Escape" || (e.preventDefault(), v.setOpen(!1));
		};
		return document.addEventListener("keydown", e), () => document.removeEventListener("keydown", e);
	}, [v]);
	let F = (e) => {
		let t = b.current;
		if (!e.defaultPrevented && t && e.key === "Tab") {
			let n = mn(t);
			if (n.length === 0) {
				e.preventDefault(), t.focus({ preventScroll: !0 });
				return;
			}
			let r = n[0], i = n[n.length - 1];
			e.shiftKey ? document.activeElement !== r && t.contains(document.activeElement) || (e.preventDefault(), i.focus({ preventScroll: !0 })) : document.activeElement !== i && t.contains(document.activeElement) || (e.preventDefault(), r.focus({ preventScroll: !0 }));
		}
	};
	return /* @__PURE__ */ P("div", {
		"data-lg-dialog-overlay": "",
		"data-placement": a,
		"data-contained": l ? "" : void 0,
		style: { pointerEvents: v.open ? void 0 : "none" },
		children: [/* @__PURE__ */ N("div", {
			ref: S,
			"data-lg-dialog-backdrop": "",
			"data-dim": c ? "" : void 0,
			"data-lg-ignore": "",
			"aria-hidden": "true",
			onClick: (e) => {
				v.open && v.dismissible && e.target === e.currentTarget && v.setOpen(!1);
			}
		}), /* @__PURE__ */ N("div", {
			..._,
			ref: M,
			id: v.popupId,
			role: v.role,
			"aria-modal": "true",
			"aria-labelledby": _["aria-label"] ? void 0 : _["aria-labelledby"] ?? (v.hasTitle ? v.titleId : void 0),
			"aria-describedby": _["aria-describedby"] ?? (v.hasDescription ? v.descriptionId : void 0),
			inert: !v.open,
			tabIndex: -1,
			"data-lg-dialog-popup": "",
			style: {
				width: s,
				borderRadius: i,
				"--lg-dialog-radius": `${i}px`,
				...f
			},
			onKeyDown: Q(F, m),
			children: /* @__PURE__ */ N(R, {
				value: j,
				children: /* @__PURE__ */ N("div", {
					ref: x,
					"data-lg-dialog-content": "",
					"data-lg-ignore": "",
					children: p
				})
			})
		})]
	});
}
function Tn({ id: e, children: t, ...n }) {
	let r = bn("GlassDialogTitle"), i = r.registerTitle;
	return V(() => i(), [i]), /* @__PURE__ */ N("h2", {
		...n,
		id: e ?? r.titleId,
		"data-lg-dialog-title": "",
		children: t
	});
}
function En({ id: e, ...t }) {
	let n = bn("GlassDialogDescription"), r = n.registerDescription;
	return V(() => r(), [r]), /* @__PURE__ */ N("p", {
		...t,
		id: e ?? n.descriptionId,
		"data-lg-dialog-description": ""
	});
}
function Dn({ direction: e = "horizontal", ...t }) {
	return /* @__PURE__ */ N("div", {
		...t,
		"data-lg-dialog-actions": "",
		"data-direction": e
	});
}
function On({ variant: e = "secondary", closeOnClick: t = !0, tint: n, type: r = "button", onClick: i, style: a, ...o }) {
	let s = bn("GlassDialogAction");
	return /* @__PURE__ */ N(Be, {
		...o,
		type: r,
		"data-lg-dialog-action": e,
		style: n ? {
			"--lg-dialog-action-bg": n,
			...a
		} : a,
		onClick: (e) => {
			i?.(e), t && !e.defaultPrevented && s.setOpen(!1);
		}
	});
}
function kn({ variant: e = "secondary", closeOnClick: t = !0, ...n }) {
	return /* @__PURE__ */ N(On, {
		...n,
		variant: e,
		closeOnClick: t
	});
}
// ../../../userdata/providers/antigravity/7be9b928ae8cba283f02640839db79b9ad29c4740201527659e873129d9e1991/antigravity-acp/brain/d689f2c5-3795-4f00-992a-fa85a9936196/scratch/unzoid-liquid-glass/packages/liquid-glass/src/react/fixed-frame.ts
var An = (e) => !!e && e !== "none", jn = /transform|translate|rotate|scale|perspective|filter/, Mn = /paint|layout|strict|content/;
function Nn(e) {
	if (An(e.transform) || An(e.translate) || An(e.rotate) || An(e.scale) || An(e.perspective) || An(e.filter) || An(e.getPropertyValue("backdrop-filter"))) return !0;
	let t = e.willChange;
	if (t && t !== "auto" && jn.test(t)) return !0;
	let n = e.contain;
	return !!n && n !== "none" && Mn.test(n);
}
function Pn(e) {
	for (let t = e.parentElement; t && t !== document.documentElement; t = t.parentElement) if (Nn(getComputedStyle(t))) return t;
	return null;
}
function Fn(e) {
	if (!e) {
		let { clientWidth: e, clientHeight: t } = document.documentElement;
		return {
			x: 0,
			y: 0,
			scale: 1,
			width: e || window.innerWidth,
			height: t || window.innerHeight
		};
	}
	let t = e.getBoundingClientRect(), n = t.width / (e.offsetWidth || 1) || 1;
	return {
		x: t.left + e.clientLeft * n,
		y: t.top + e.clientTop * n,
		scale: n,
		width: e.clientWidth,
		height: e.clientHeight
	};
}
function In(e, t) {
	return {
		x: (t.left - e.x) / e.scale,
		y: (t.top - e.y) / e.scale,
		width: t.width / e.scale,
		height: t.height / e.scale
	};
}
// ../../../userdata/providers/antigravity/7be9b928ae8cba283f02640839db79b9ad29c4740201527659e873129d9e1991/antigravity-acp/brain/d689f2c5-3795-4f00-992a-fa85a9936196/scratch/unzoid-liquid-glass/packages/liquid-glass/src/react/submenu-motion.ts
var Ln = .4, Rn = .03125, zn = [
	.22,
	.62,
	.34,
	1
], Bn = (e) => Math.min(1, Math.max(0, e)), Vn = (e) => {
	let t = Bn(e);
	return t * t * (3 - 2 * t);
};
function Hn(e, { panel: t, side: n }, r, i) {
	let { width: a, height: o } = t;
	if (r) {
		let t = Math.min(64, o), n = (1 - e) * 6;
		return {
			box: {
				x: n,
				y: 0,
				width: a - 2 * n,
				height: t + (o - t) * e
			},
			corner: i,
			alpha: Bn(e * 2.5),
			rows: Bn(e * 4)
		};
	}
	let s = Ln + .6 * e, c = {
		y: 0,
		width: a * s,
		height: o * s
	};
	return {
		box: {
			x: n === "left" ? a - c.width : 0,
			...c
		},
		corner: i * s,
		alpha: Bn(e * 2.2),
		rows: Vn((e - .55) / .4)
	};
}
function Un(e, t, n) {
	e && (e.style.scale = String(1 - Rn * n)), t && (t.style.opacity = String(1 - .5 * n));
}
function Wn({ state: e, opening: t, dismissing: n, stacked: r, geometry: i, scene: a, surface: o, mask: c, parent: l, labels: u, row: d, radius: f, onClosed: p }) {
	l?.setAttribute("data-lg-receding", "");
	let m = d?.style.opacity ?? "", _ = !1, v = () => {
		_ || (_ = !0, u && (u.style.opacity = ""), d && (d.style.opacity = m), l && (l.style.scale = "", l.removeAttribute("data-lg-receding"), a.invalidate(l)));
	}, y = Vt(), b = null, x = null, S = null, C = (e) => {
		let n = i.current;
		if (!n) return;
		o.setShapes([Mt(e.box, e.corner, 0, e.alpha)], "stack");
		let r = e;
		if (t && (r = y.push(a, o, e), y.visible || (r = e)), !r) return;
		let { x: s, y: l, width: u, height: f } = r.box, { panel: p } = n, m = String(r.rows);
		if (m !== b && (b = m, c.style.opacity = m), d) {
			let e = String(Bn(1 - 2 * r.rows));
			e !== x && (x = e, d.style.opacity = e);
		}
		let h = `inset(${l}px ${p.width - s - u}px ${p.height - l - f}px ${s}px round ${r.corner}px)`;
		h !== S && (S = h, c.style.clipPath = h);
	}, w = (e) => i.current && Hn(e, i.current, r, f), T = () => {
		v(), t ? (o.setShapes([], "stack"), c.style.clipPath = c.style.opacity = "") : p();
	}, E = performance.now(), D;
	if (n) {
		let t = E, n = Bn(e.value), r = w(n);
		D = (a) => {
			let o = Bn((a - t) / 84), c = s(zn, o), d = 1 - .16 * c;
			if (r && i.current) {
				let { width: e, height: t } = i.current.panel, { box: n } = r;
				C({
					box: {
						x: e * .5 + (n.x - e * .5) * d,
						y: t * .3 + (n.y - t * .3) * d - 10 * c,
						width: n.width * d,
						height: n.height * d
					},
					corner: r.corner * d,
					alpha: r.alpha * (1 - c),
					rows: r.rows * (1 - c)
				});
			}
			return l && (l.style.scale = String(1 - n * Rn * (1 - o))), u && (u.style.opacity = String((1 - n * .5) * (1 - o))), o < 1 || (g(e, 0), T(), !1);
		}, D(t);
	} else {
		let t = () => {
			Un(l, u, e.value);
			let t = w(e.value);
			t && C(t);
		};
		D = (n) => {
			let r = h(e, Math.max(0, (n - E) / 1e3));
			return E = Math.max(E, n), t(), r || T(), r;
		}, t();
	}
	let O = Te(a, D);
	return () => {
		O(), v();
	};
}
// ../../../userdata/providers/antigravity/7be9b928ae8cba283f02640839db79b9ad29c4740201527659e873129d9e1991/antigravity-acp/brain/d689f2c5-3795-4f00-992a-fa85a9936196/scratch/unzoid-liquid-glass/packages/liquid-glass/src/react/menu.tsx
var Gn = {
	dampingRatio: .75,
	response: .35
}, Kn = {
	dampingRatio: .8,
	response: .49
}, qn = y(null), Jn = y(null), Yn = () => {
	let e = () => {
		document.removeEventListener("click", t, !0), document.removeEventListener("pointercancel", e, !0), document.removeEventListener("pointerup", n, !0);
	}, t = (t) => {
		t.preventDefault(), t.stopPropagation(), e();
	}, n = () => setTimeout(e, 400);
	document.addEventListener("click", t, !0), document.addEventListener("pointercancel", e, !0), document.addEventListener("pointerup", n, !0);
}, Xn = () => w(Jn), Zn = y(null), Qn = (e) => {
	let t = w(qn);
	if (!t) throw Error(`${e} must be inside a GlassMenu or a GlassContextMenu.`);
	return t;
};
function $n({ open: e, defaultOpen: t = !1, onOpenChange: n, children: r }) {
	let [i, a] = le(e, t, n), o = A(null), [s, c] = j(null), [l, u] = j(null), d = A(null), f = E(), p = C((e, t, n) => {
		e ? (d.current = t === "trigger" ? null : t ?? "panel", c(n ? {
			x: n.x,
			y: n.y
		} : null)) : t === "trigger" && o.current?.focus({ preventScroll: !0 }), a(e);
	}, [a]), m = k(() => ({
		open: i,
		setOpen: p,
		closeAll: () => p(!1, "trigger"),
		sub: !1,
		rootId: f,
		instant: !1,
		triggerId: `${f}-trigger`,
		popupId: `${f}-popup`,
		trigger: o,
		point: s,
		focusOnOpen: d,
		setFaceHost: u
	}), [
		i,
		p,
		f,
		s
	]);
	return /* @__PURE__ */ N(qn, {
		value: m,
		children: /* @__PURE__ */ N(Jn, {
			value: l,
			children: r
		})
	});
}
var er = $n;
function tr({ ref: e, onClick: t, onKeyDown: n, render: r, ...i }) {
	let a = Qn("GlassMenuTrigger"), o = Xn(), s = X(a.trigger, e, sr(r)), c = {
		id: a.triggerId,
		"aria-haspopup": "menu",
		"aria-expanded": a.open,
		"aria-controls": a.open ? a.popupId : void 0,
		"data-lg-menu-open": a.open ? "" : void 0,
		onClick: Q((e) => {
			e.defaultPrevented || a.setOpen(!a.open, e.detail === 0 ? "first" : "panel");
		}, t),
		onKeyDown: Q((e) => {
			(e.key === "ArrowDown" || e.key === "ArrowUp") && (e.preventDefault(), a.setOpen(!0, e.key === "ArrowDown" ? "first" : "last"));
		}, n)
	};
	if (r && x(r)) {
		let { children: e, ...t } = i;
		return v(cr(r), {
			...We(or(r), {
				...t,
				...c
			}),
			ref: s
		}, e ?? or(r).children);
	}
	let l = /* @__PURE__ */ N("span", {
		"data-lg-menu-face": "",
		children: i.children
	});
	return /* @__PURE__ */ P(ze, {
		...i,
		...c,
		ref: s,
		specular: !1,
		"data-lg-face-proxied": o ? "" : void 0,
		children: [l, o && F(l, o)]
	});
}
var nr = 725, rr = 400, ir = 150;
function ar({ render: e, disabled: t = !1, ignore: n, ref: r, children: i, onContextMenu: a, onKeyDown: o, onPointerDown: s, onPointerMove: c, onPointerUp: l, onPointerCancel: u, ...d }) {
	let f = Qn("GlassContextMenuTrigger"), p = X(f.trigger, r, sr(e)), m = A(null), h = () => {
		m.current && window.clearTimeout(m.current.timer), m.current = null;
	};
	T(() => () => {
		m.current && window.clearTimeout(m.current.timer);
	}, []);
	let g = (e, t, n) => f.setOpen(!0, n, {
		x: e,
		y: t
	}), _ = (e) => {
		let r = e.target instanceof Element ? e.target : null;
		return !t && !e.defaultPrevented && !!r && e.currentTarget.contains(r) && !(n && r.closest(n)?.closest("[data-lg-context-trigger]") === e.currentTarget);
	}, y = {
		id: f.triggerId,
		tabIndex: d.tabIndex ?? (t ? void 0 : 0),
		"aria-haspopup": t ? void 0 : "menu",
		"aria-controls": f.open ? f.popupId : void 0,
		"data-lg-context-trigger": "",
		"data-lg-menu-open": f.open ? "" : void 0,
		onContextMenu: Q((e) => {
			_(e) && (e.preventDefault(), h(), g(e.clientX, e.clientY, "panel"));
		}, a),
		onKeyDown: Q((e) => {
			if (!t && (e.key === "ContextMenu" || e.key === "F10" && e.shiftKey)) {
				e.preventDefault();
				let t = e.target.getBoundingClientRect();
				g(t.left + Math.min(16, t.width / 2), t.top + Math.min(16, t.height / 2), "first");
			}
		}, o),
		onPointerDown: Q((e) => {
			if (e.pointerType !== "touch" || !_(e)) return;
			h();
			let { clientX: t, clientY: n } = e;
			m.current = {
				x: t,
				y: n,
				id: e.pointerId,
				start: performance.now(),
				timer: window.setTimeout(() => {
					m.current = null, g(t, n, "panel");
				}, nr)
			};
		}, s),
		onPointerMove: Q((e) => {
			let t = m.current;
			if (!t || e.pointerId !== t.id) return;
			let n = performance.now() - t.start >= ir ? 20 : 10;
			Math.max(Math.abs(e.clientX - t.x), Math.abs(e.clientY - t.y)) > n && h();
		}, c),
		onPointerUp: Q((e) => {
			let t = m.current;
			t && t.id === e.pointerId && (h(), performance.now() - t.start >= rr && g(t.x, t.y, "panel"));
		}, l),
		onPointerCancel: Q(h, u)
	};
	return e && x(e) ? v(cr(e), {
		...We(or(e), {
			...d,
			...y
		}),
		ref: p
	}, i ?? or(e).children) : /* @__PURE__ */ N("div", {
		...d,
		...y,
		ref: p,
		children: i
	});
}
var or = (e) => e.props, sr = (e) => e && x(e) ? or(e).ref : void 0, cr = (e) => e, lr = "[data-lg-menu-item]:not([aria-disabled=true])", ur = 150, dr = 600, fr = 8;
function pr(e, t, n) {
	let r = n.left >= e.x - 4 ? n.left : n.right <= e.x + 4 ? n.right : null;
	if (r === null || (r > e.x ? t.x - e.x : e.x - t.x) <= 0) return !1;
	let i = {
		x: r,
		y: n.top - 8
	}, a = {
		x: r,
		y: n.bottom + 8
	}, o = (e, t, n) => (t.x - e.x) * (n.y - e.y) - (t.y - e.y) * (n.x - e.x), s = o(e, i, t), c = o(i, a, t), l = o(a, e, t);
	return !((s < 0 || c < 0 || l < 0) && (s > 0 || c > 0 || l > 0));
}
function mr(e, t) {
	let n = 0, r = e;
	for (; r instanceof HTMLElement && r !== t;) n += r.offsetTop, r = r.offsetParent, r instanceof HTMLElement && (n += r.clientTop);
	if (r !== t) return null;
	for (let r = e.parentElement; r && r !== t; r = r.parentElement) n -= r.scrollTop;
	return n;
}
var hr = ({ x: e, y: t, width: n, height: r }) => ({
	left: e,
	top: t,
	width: n,
	height: r
}), gr = 6;
function _r(e, t, n, r, i, a, o, s = Fn(null)) {
	let { width: c, height: l } = s, u = fr, d = n === "top" || n === "bottom", f = d ? e.y : e.x, p = d ? e.height : e.width, m = d ? l : c, h = d ? t.height : t.width, g = o === "over" ? f + i : f + p + i, _ = o === "over" ? f + p - i : f - i, v = m - u - g, y = _ - u, b = n === "bottom" || n === "right", x = b;
	b && h > v && y > v && (x = !1), !b && h > y && v > y && (x = !0);
	let S = Math.max(0, Math.min(h, m - 16)), C = x ? g : _ - S;
	C = Math.min(Math.max(C, u), m - u - S);
	let w = d ? e.x : e.y, T = d ? e.width : e.height, E = d ? c : l, D = d ? t.width : Math.min(t.height, E - 16), O = r === "start" ? w + a : r === "end" ? w + T - D - a : w + (T - D) / 2;
	O = Math.min(Math.max(O, u), E - u - D);
	let k = d ? x ? "bottom" : "top" : x ? "right" : "left";
	return d ? {
		left: O,
		top: C,
		side: k,
		maxHeight: S
	} : {
		left: C,
		top: O,
		side: k,
		maxHeight: D
	};
}
function vr(e) {
	return /* @__PURE__ */ N(br, { ...e });
}
var yr = y(null);
function br(e) {
	let t = Qn("GlassMenuPopup"), n = w(I), r = w(yr), [i, a] = j(t.open);
	t.open && !i && a(!0);
	let o = C(() => a(!1), []), { container: s, ...c } = e;
	if (!i) return null;
	let l = s ?? (t.sub ? r : null) ?? n?.root ?? (typeof document > "u" ? null : document.body);
	return l ? F(/* @__PURE__ */ N(z, {
		value: null,
		children: /* @__PURE__ */ N(yr, {
			value: l,
			children: /* @__PURE__ */ N(xr, {
				...c,
				onExited: o
			})
		})
	}), l) : null;
}
function xr({ side: t = "bottom", align: n = "start", offset: r = 0, alignOffset: i = 0, material: o, tint: l, appearance: u, radius: d = 32, maxHeight: f = 532, width: p, style: m, children: _, onKeyDown: v, onPointerMove: y, onPointerLeave: b, ref: x, role: S = "menu", alignItem: E = !1, keepTrigger: D = !1, onExited: O, ...F }) {
	let I = Qn("GlassMenuPopup"), z = ie(), ee = t === "auto", B = t === "auto" ? "bottom" : t, te = A(null), [H, U] = j(null), ne = A(I.open);
	V(() => {
		ne.current = I.open;
	}, [I.open]);
	let W = A(null), ae = A(null), G = A(void 0), K = A({
		text: "",
		at: 0
	});
	T(() => () => clearTimeout(G.current), []);
	let [q, se] = j({
		open: null,
		swapped: !1,
		stacked: !1
	}), ce = q.open, J = C((e, t = !1) => se((n) => n.open === e ? n : {
		open: e,
		swapped: n.open !== null && e !== null,
		stacked: t
	}), []), Y = k(() => ({
		openSub: I.open ? ce : null,
		swapped: q.swapped,
		closing: !I.open,
		setOpenSub: J
	}), [
		ce,
		q.swapped,
		J,
		I.open
	]), le = (e) => [...e.querySelectorAll(lr)].filter((t) => t.closest("[data-lg-menu-popup]") === e), ue = A(c()), de = A(null), fe = A(null), pe = A(null), [me, he] = j({
		up: !1,
		down: !1
	}), ge = C(() => {
		let e = de.current;
		if (!e) return;
		let t = e.scrollTop > 2, n = e.scrollTop + e.clientHeight < e.scrollHeight - 2;
		he((e) => e.up === t && e.down === n ? e : {
			up: t,
			down: n
		});
	}, []), Z = I.setFaceHost, _e = C((e) => {
		pe.current = e, Z(e);
	}, [Z]), ve = A(null), ye = A(null), be = A(null), xe = A(!1), { ref: Se, surface: Ce } = oe({
		body: !0,
		floating: !0,
		liftable: !I.sub,
		shadowLift: 1,
		material: o,
		tint: l,
		appearance: u,
		specular: !1,
		radius: d,
		smoothing: void 0,
		labelsInGlass: !1,
		bleed: void 0,
		overhang: void 0,
		overhangY: void 0,
		lensHeight: void 0
	}), we = X(te, Se, x), $ = A(void 0), Ee = C(() => {
		let e = te.current, t = de.current;
		if (!e || !t) return;
		let a = I.trigger.current, o = I.sub ? null : I.point;
		$.current === void 0 && ($.current = Pn(e));
		let s = Fn($.current), c = null;
		if (o ? c = In(s, {
			left: o.x,
			top: o.y,
			width: 0,
			height: 0
		}) : a && (c = In(s, a.getBoundingClientRect())), !c) return;
		let l = a && !o && !I.sub && !D && !z?.error ? Et(a) : null, u = l && In(s, hr(Dt(l.rect, l.bar))), d = u && {
			x: c.x + c.width / 2,
			y: c.y + c.height / 2
		};
		if (l && u) {
			let e = (e) => !!e?.contains(a), t = B === "top" || B === "bottom", n = e(l.tools[0]), r = e(l.tools.at(-1)) && t ? u.x + u.width : c.x + c.width, i = n && t ? u.x : c.x;
			c = t ? {
				x: i,
				width: r - i,
				y: u.y,
				height: u.height
			} : {
				...c,
				x: u.x,
				width: u.width
			};
		}
		let p = I.stacked ? a?.closest("[data-lg-menu-popup]") : null;
		if (p && a) {
			let t = a.closest("[data-lg-menu-content]"), n = t && a.offsetParent === t ? p.offsetTop + a.offsetTop - t.scrollTop : c.y;
			c = {
				...c,
				x: p.offsetLeft,
				width: p.offsetWidth,
				y: n - 10
			}, e.style.width = `${c.width}px`;
		} else if (I.sub && a) {
			let e = a.closest("[data-lg-menu-popup]");
			if (e) {
				let t = In(s, e.getBoundingClientRect()), n = mr(a, e);
				c = {
					x: t.x,
					width: t.width,
					y: n === null ? c.y : t.y + n,
					height: a.offsetHeight
				};
			}
		}
		let m = `${c.width}px`;
		e.style.getPropertyValue("--lg-anchor-width") !== m && e.style.setProperty("--lg-anchor-width", m);
		let h = {
			width: e.offsetWidth,
			height: Math.min(f, t.scrollHeight)
		}, g = getComputedStyle(e).direction === "rtl" && (B === "bottom" || B === "top") && n !== "center" ? n === "start" ? "end" : "start" : n, _ = ee && c.y + c.height > s.height - c.y, v = _r(c, h, p ? "bottom" : _ ? "top" : B, o || p ? "start" : g, o || p ? 0 : r, p ? 0 : I.sub ? i - gr : i, I.sub && !p || D ? "beside" : "over", s);
		I.sub && (e.style.transformOrigin = p ? "50% 0%" : v.side === "left" ? "100% 0%" : "0% 0%");
		let y = Math.round(v.left), b = v.top;
		if (p) b = Math.min(Math.max(fr, c.y), s.height - fr - v.maxHeight);
		else if (E && !I.sub && !o && !D) {
			let e = t.querySelector("[role=\"option\"][aria-selected=\"true\"]") ?? t.querySelector("[role=\"option\"]:not([aria-disabled=\"true\"])");
			if (e) {
				!xe.current && t.scrollHeight > v.maxHeight && (xe.current = !0, t.scrollTop = Math.max(0, Math.min(t.scrollHeight - v.maxHeight, e.offsetTop + e.offsetHeight / 2 - v.maxHeight / 2)));
				let n = e.offsetTop + e.offsetHeight / 2 - t.scrollTop, r = c.y + c.height / 2 - n;
				b = Math.min(Math.max(fr, r), s.height - fr - v.maxHeight);
			}
		}
		let x = Math.round(b), S = `${y}px`, C = `${x}px`, w = `${Math.floor(v.maxHeight)}px`;
		e.style.left !== S && (e.style.left = S), e.style.top !== C && (e.style.top = C), e.style.maxHeight !== w && (e.style.maxHeight = w), e.dataset.side !== v.side && (e.dataset.side = v.side);
		let T = {
			x: 0,
			y: 0,
			width: h.width,
			height: Math.floor(v.maxHeight)
		}, O = u ?? c, k = {
			...O,
			x: O.x - y,
			y: O.y - x
		};
		if (D) {
			let e = Math.min(T.width, Math.max(0, k.x + k.width / 2)), t = Math.min(T.height, Math.max(0, k.y + k.height / 2));
			k = v.side === "bottom" ? {
				x: e,
				y: 0,
				width: 0,
				height: 0
			} : v.side === "top" ? {
				x: e,
				y: T.height,
				width: 0,
				height: 0
			} : v.side === "right" ? {
				x: 0,
				y: t,
				width: 0,
				height: 0
			} : {
				x: T.width,
				y: t,
				width: 0,
				height: 0
			};
		}
		ve.current = {
			panel: T,
			button: k,
			side: v.side,
			drop: d ? {
				x: d.x - y,
				y: d.y - x
			} : void 0
		}, !I.sub && !o && !D && a && It(pe.current, ve.current.button, a), ge();
	}, [
		I.sub,
		I.stacked,
		I.trigger,
		I.point,
		B,
		n,
		r,
		i,
		f,
		E,
		D,
		ee,
		z,
		ge
	]), De = w(L);
	V(() => {
		let e = te.current;
		if (De && e && !I.point) return De.add(e), () => {
			De.delete(e);
		};
	}, [De, I.point]), V(() => {
		$.current = void 0, Ee();
		let t = 0, n = (n) => {
			t || n?.target === de.current || n && e(n) || (t = requestAnimationFrame(() => {
				t = 0, Ee();
			}));
		};
		window.addEventListener("resize", n, { passive: !0 }), window.addEventListener("scroll", n, {
			capture: !0,
			passive: !0
		});
		let r = typeof ResizeObserver < "u" ? new ResizeObserver(() => n()) : null;
		return r && (de.current && r.observe(de.current), I.trigger.current && r.observe(I.trigger.current)), () => {
			cancelAnimationFrame(t), window.removeEventListener("resize", n), window.removeEventListener("scroll", n, { capture: !0 }), r?.disconnect();
		};
	}, [Ee, I.trigger]);
	let Oe = A(l);
	V(() => {
		Oe.current = l;
	}, [l]), V(() => {
		if (I.sub) return;
		let e = te.current, t = fe.current, n = de.current, r = I.trigger.current;
		if (!e || !r || !t || !n) return;
		let i = I.open, a = I.point;
		return i && a !== be.current && (ye.current = null, U(null), J(null)), be.current = a, Gt({
			state: ye.current ??= mt(),
			opening: i,
			geometry: ve,
			trigger: r,
			mask: t,
			inner: n,
			proxy: pe,
			scene: z,
			surface: Ce,
			radius: d,
			replace: !a && !D,
			run: a || D || z?.error ? null : Et(r),
			kicked: !a && !D,
			popupTint: Oe,
			onClosed() {
				ye.current = null, O();
			}
		});
	}, [
		I.open,
		I.sub,
		I.trigger,
		I.point,
		z,
		d,
		Ce,
		Ee,
		S,
		J,
		D,
		O
	]), V(() => {
		if (I.sub) return;
		let e = I.trigger.current;
		return () => {
			e && Pt(e);
		};
	}, [I.sub, I.trigger]), V(() => {
		let e = I.trigger.current;
		if (I.stacked && e && z?.controllers) return e.setAttribute("data-lg-stack-source", ""), () => e.removeAttribute("data-lg-stack-source");
	}, [
		I.stacked,
		I.trigger,
		z
	]), V(() => {
		if (!I.sub || I.open && z?.controllers && !z.error && !Ce) return;
		let e = te.current;
		if (!e) return;
		let t = +!!I.open, n = I.stacked ? {
			dampingRatio: .86,
			response: I.open ? .4 : .25
		} : I.open ? Gn : Kn, r = ue.current, i = I.stacked && I.trigger.current?.closest("[data-lg-menu-popup]") || null, o = i?.querySelector(":scope > [data-lg-menu-clip]") ?? null, c = () => {
			i && (i.style.scale = ""), o && (o.style.opacity = "");
		};
		if (z?.controllers && !z.error && Ce && fe.current) {
			let e = !!I.dismissing && !I.open;
			if (!re() && (e || !I.instant)) return e || a(r, t, n), Wn({
				state: r,
				opening: I.open,
				dismissing: e,
				stacked: !!I.stacked,
				geometry: ve,
				scene: z,
				surface: Ce,
				mask: fe.current,
				parent: i,
				labels: o,
				row: I.stacked ? I.trigger.current : null,
				radius: d,
				onClosed: O
			});
		}
		let l = performance.now();
		if (I.dismissing && i && o && !re() && !z?.error) {
			let t = l, n = Math.max(0, Math.min(1, r.value)), a = e.style.transformOrigin;
			e.style.transformOrigin = "50% 30%";
			let u = (t) => {
				let r = s([
					.22,
					.62,
					.34,
					1
				], t);
				e.style.opacity = String(Math.min(1, n * 4) * (1 - r)), e.style.transform = `translateY(${-10 * r}px) scale(${1 - .16 * r})`, o.style.opacity = String((1 - n * .5) * (1 - t)), i.style.scale = String(1 - n * .03125 * (1 - t));
			};
			u(0);
			let d = Te(z, (e) => {
				let n = Math.max(0, Math.min(1, (e - t) / 84));
				return u(n), n < 1 || (g(r, 0), O(), !1);
			});
			return () => {
				d(), e.style.transform = "", e.style.transformOrigin = a, c();
			};
		}
		let u = () => {
			let t = r.value, n = ve.current;
			if (I.stacked && n && fe.current) {
				Un(i, o, t);
				let { box: r, alpha: a } = Hn(t, n, !0, d);
				Ce?.setShapes([Mt(r, d, 0, a)], "stack"), fe.current.style.clipPath = t >= 1 ? "" : `inset(0 ${r.x}px ${n.panel.height - r.height}px round ${d}px)`, e.style.opacity = String(Math.min(1, Math.max(0, t * 4)));
				return;
			}
			let a = Ln + (1 - Ln) * t;
			e.style.scale = Math.abs(a - 1) < .001 ? "" : String(a), e.style.opacity = t >= 1 ? "" : String(Math.max(0, Math.min(1, t * 2.2))), fe.current && (fe.current.style.opacity = String(Math.min(1, Math.max(0, (t - .45) / .45))));
		};
		if (re() || I.instant || z?.error) {
			g(r, t), u(), c(), I.open && (Ce?.setShapes([], "stack"), fe.current && (fe.current.style.clipPath = "")), I.open || O();
			return;
		}
		a(r, t, n);
		let f = (e) => {
			let t = h(r, Math.max(0, (e - l) / 1e3));
			return l = Math.max(l, e), u(), t ? !0 : (c(), I.open && I.stacked && Ce?.setShapes([], "stack"), I.open || O(), !1);
		};
		u();
		let p = Te(z, f, !0);
		return () => {
			p(), c();
		};
	}, [
		I.open,
		I.instant,
		I.dismissing,
		I.sub,
		I.stacked,
		I.trigger,
		z,
		Ce,
		d,
		O
	]);
	let ke = I.open && q.stacked, Ae = C((e) => {
		if (!e) return;
		te.current?.removeAttribute("data-lg-pointer"), e.focus({ preventScroll: !0 });
		let t = de.current;
		if (t) {
			let n = e.offsetTop - gr, r = e.offsetTop + e.offsetHeight + gr;
			n < t.scrollTop ? t.scrollTop = n : r > t.scrollTop + t.clientHeight && (t.scrollTop = r - t.clientHeight);
		}
		U(e);
	}, []);
	T(() => {
		if (!I.open) return;
		let e = te.current;
		if (!e) return;
		let t = () => le(e), n = I.focusOnOpen.current;
		if (I.focusOnOpen.current = null, n === "first" || n === "last" || n === "selected") {
			let r = t().filter((e) => !e.hasAttribute("data-lg-menu-back")), i = n === "selected" && r.find((e) => e.getAttribute("aria-selected") === "true") || r.at(n === "last" ? -1 : 0);
			i ? Ae(i) : e.focus({ preventScroll: !0 });
		} else n !== "none" && e.focus({ preventScroll: !0 });
	}, [
		I.open,
		I.focusOnOpen,
		Ae
	]), T(() => {
		if (!I.open || I.sub && !I.stacked) return;
		let e = te.current;
		if (!e) return;
		let t = (t) => {
			let n = t.target;
			if (!(n instanceof Element) || e.contains(n)) return;
			let r = n.closest("[data-lg-menu-popup]");
			r?.dataset.lgMenuTree === I.rootId ? I.stacked && r.contains(I.trigger.current) && I.setOpen(!1, "trigger") : I.sub || I.point === null && I.trigger.current?.contains(n) || (t.pointerType === "touch" && Yn(), I.setOpen(!1));
		}, n = () => {
			!I.sub && !document.hasFocus() && I.setOpen(!1);
		};
		return document.addEventListener("pointerdown", t, {
			capture: !0,
			passive: !0
		}), window.addEventListener("blur", n, { passive: !0 }), () => {
			document.removeEventListener("pointerdown", t, !0), window.removeEventListener("blur", n);
		};
	}, [I]), T(() => {
		I.open || (xe.current = !1, clearTimeout(G.current), G.current = void 0, W.current = null, ae.current = null, K.current = {
			text: "",
			at: 0
		}, U(null), J(null));
	}, [I.open, J]);
	let je = (e) => {
		let t = te.current;
		if (e.defaultPrevented || !t || e.target.closest?.("[data-lg-menu-popup]") !== t) return;
		let n = le(t), r = n.findIndex((e) => e === document.activeElement), i = null, a = getComputedStyle(t).direction === "rtl", o = n[r]?.closest("[data-lg-menu-actions]");
		if (o && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
			e.preventDefault();
			let t = n.filter((e) => o.contains(e)), i = e.key === "ArrowRight" === a ? -1 : 1;
			Ae(t[(t.indexOf(n[r]) + i + t.length) % t.length]);
		} else {
			switch (e.key) {
				case "ArrowDown":
					i = r < 0 ? 0 : r + 1;
					break;
				case "ArrowUp":
					i = r < 0 ? n.length - 1 : r - 1;
					break;
				case "Home":
					i = 0;
					break;
				case "End":
					i = n.length - 1;
					break;
				case "Escape":
					e.preventDefault(), e.stopPropagation(), I.setOpen(!1, "trigger");
					return;
				case "ArrowLeft":
				case "ArrowRight":
					if (!I.sub || e.key === "ArrowRight" !== a) return;
					e.preventDefault(), I.setOpen(!1, "trigger");
					return;
				case "Tab":
					I.closeAll();
					return;
				default: {
					if (e.key.length !== 1 || e.metaKey || e.ctrlKey || e.altKey) return;
					let t = performance.now(), i = K.current, a = e.key.toLocaleLowerCase();
					if (i.text = t - i.at > dr || i.text === a ? a : i.text + a, i.at = t, i.text === " ") return;
					let o = (e) => (e.dataset.lgLabel ?? e.textContent ?? "").trim().toLowerCase(), s = r, c = [...n.slice(s + +(i.text.length === 1)), ...n].find((e) => o(e).startsWith(i.text));
					c && (e.preventDefault(), Ae(c));
					return;
				}
			}
			e.preventDefault(), Ae(n[(i + n.length) % n.length]);
		}
	};
	return /* @__PURE__ */ N("div", {
		...F,
		ref: we,
		id: I.popupId,
		role: S,
		"aria-labelledby": F["aria-label"] ? void 0 : F["aria-labelledby"] ?? I.triggerId,
		inert: !I.open,
		"data-lg-menu-tree": I.rootId,
		"data-lg-menu-subpanel": I.sub ? "" : void 0,
		"data-lg-menu-covered": ke ? "" : void 0,
		"data-lg-menu-stacked": I.stacked ? "" : void 0,
		tabIndex: -1,
		"data-lg-menu-popup": "",
		"data-side": B,
		style: {
			position: "fixed",
			left: 0,
			top: 0,
			zIndex: 50,
			pointerEvents: I.open ? void 0 : "none",
			transformOrigin: I.sub ? void 0 : n === "end" ? "100% 0%" : n === "center" ? "50% 0%" : "0% 0%",
			width: p,
			borderRadius: d,
			"--lg-menu-radius": `${d}px`,
			...m
		},
		onKeyDown: Q(je, v),
		onPointerMove: Q((e) => {
			if (!I.open || ke || e.pointerType === "touch") return;
			let t = {
				x: e.clientX,
				y: e.clientY
			}, n = ae.current;
			ae.current = t;
			let r = e.target instanceof Element ? e.target : null;
			if (r && r.closest("[data-lg-menu-popup]") !== te.current) {
				clearTimeout(G.current), G.current = void 0, W.current = null;
				return;
			}
			let i = r?.closest(lr) ?? null;
			if (!i && !ce && U(null), !i || i === H) {
				i === H && (clearTimeout(G.current), G.current = void 0, W.current = null);
				return;
			}
			if (W.current === i) return;
			let a = () => {
				if (G.current = void 0, W.current = null, !ne.current) return;
				te.current?.setAttribute("data-lg-pointer", ""), U(i), i.focus({ preventScroll: !0 });
				let e = i.hasAttribute("data-lg-menu-stack") ? null : i.dataset.lgSubmenu ?? null;
				e !== ce && J(e);
			};
			clearTimeout(G.current), G.current = void 0, W.current = null;
			let o = te.current?.getRootNode(), s = ce !== null && i.dataset.lgSubmenu !== ce && (o instanceof Document || o instanceof ShadowRoot) ? o.getElementById(`${ce}-popup`) : null;
			s && n && pr(n, t, s.getBoundingClientRect()) ? (W.current = i, G.current = window.setTimeout(a, ur)) : a();
		}, y),
		onPointerLeave: Q(() => {
			clearTimeout(G.current), G.current = void 0, W.current = null, ce === null && I.open && te.current?.matches(":focus-within") !== !1 && (U(null), te.current?.focus({ preventScroll: !0 }));
		}, b),
		children: /* @__PURE__ */ N(R, {
			value: Ce,
			children: /* @__PURE__ */ P(Zn, {
				value: Y,
				children: [!I.sub && !I.point && !D && !(!z || z.error) && /* @__PURE__ */ N("div", {
					ref: _e,
					"data-lg-menu-face-proxy": "",
					"data-lg-ignore": "",
					"aria-hidden": "true"
				}), /* @__PURE__ */ P("div", {
					ref: fe,
					inert: ke,
					"data-lg-menu-clip": "",
					"data-lg-ignore": "",
					children: [
						me.up && /* @__PURE__ */ N("div", {
							"data-lg-scroll-cue": "up",
							"aria-hidden": "true",
							onClick: () => de.current?.scrollBy({
								top: -140,
								behavior: "smooth"
							}),
							children: /* @__PURE__ */ N("svg", {
								viewBox: "0 0 16 16",
								children: /* @__PURE__ */ N("path", { d: "M4.5 9.75 8 6.25l3.5 3.5" })
							})
						}),
						/* @__PURE__ */ P("div", {
							ref: de,
							"data-lg-menu-content": "",
							"data-scroll-top": me.up ? "" : void 0,
							"data-scroll-bottom": me.down ? "" : void 0,
							onScroll: ge,
							children: [
								/* @__PURE__ */ N(Sr, { target: ke || !I.open ? null : H }),
								I.stacked && /* @__PURE__ */ P(M, { children: [/* @__PURE__ */ P("div", {
									"data-lg-menu-back": "",
									"data-lg-menu-item": "",
									role: "menuitem",
									tabIndex: -1,
									onClick: () => I.setOpen(!1, "trigger"),
									onKeyDown: (e) => {
										(e.key === "Enter" || e.key === " ") && (e.preventDefault(), I.setOpen(!1, "trigger"));
									},
									children: [I.back, /* @__PURE__ */ N("svg", {
										"data-lg-menu-chevron": "",
										viewBox: "0 0 24 24",
										"aria-hidden": "true",
										children: /* @__PURE__ */ N("path", { d: "M5 9L12 16L19 9" })
									})]
								}), /* @__PURE__ */ N(Er, {})] }),
								_
							]
						}),
						me.down && /* @__PURE__ */ N("div", {
							"data-lg-scroll-cue": "down",
							"aria-hidden": "true",
							onClick: () => de.current?.scrollBy({
								top: 140,
								behavior: "smooth"
							}),
							children: /* @__PURE__ */ N("svg", {
								viewBox: "0 0 16 16",
								children: /* @__PURE__ */ N("path", { d: "M4.5 6.25 8 9.75l3.5-3.5" })
							})
						})
					]
				})]
			})
		})
	});
}
function Sr({ target: e }) {
	return V(() => {
		if (e) return e.setAttribute("data-lg-menu-active", ""), e.dataset.lgTint && e.style.setProperty("--lg-row-tint", e.dataset.lgTint), () => {
			e.removeAttribute("data-lg-menu-active"), e.style.removeProperty("--lg-row-tint");
		};
	}, [e]), null;
}
function Cr({ onSelect: e, closeOnSelect: t = !0, disabled: n = !1, icon: r, subtitle: i, destructive: a, detail: o, role: s = "menuitem", checked: c, current: l, tint: u, label: d, render: f, children: p, onClick: m, onKeyDown: h, ref: g, ..._ }) {
	let y = Qn("GlassMenuItem"), b = He(n, "row"), S = A(null), C = X(S, g, sr(f)), w = () => {
		if (n) return;
		let r = new Event("select", { cancelable: !0 });
		e?.(r), t && !r.defaultPrevented && y.closeAll();
	}, T = {
		role: s,
		tabIndex: -1,
		"aria-checked": s === "menuitem" ? void 0 : c ?? !1,
		"aria-disabled": n || void 0,
		"aria-current": l ? "page" : void 0,
		"data-lg-menu-item": "",
		onPointerDown: (e) => {
			_.onPointerDown?.(e), b(e);
		},
		"data-lg-menu-destructive": a ? "" : void 0,
		"data-lg-menu-current": l ? "" : void 0,
		"data-lg-tint": u ?? void 0,
		"data-lg-label": d ?? (typeof p == "string" ? p : void 0),
		onClick: Q((e) => {
			n ? e.preventDefault() : e.defaultPrevented || w();
		}, n ? void 0 : m),
		onKeyDown: Q((e) => {
			e.defaultPrevented || e.key !== "Enter" && e.key !== " " || (e.preventDefault(), S.current?.click());
		}, n ? void 0 : h)
	}, E = /* @__PURE__ */ P(M, { children: [
		r !== void 0 && /* @__PURE__ */ N("span", {
			"data-lg-menu-icon": "",
			"aria-hidden": "true",
			children: r
		}),
		/* @__PURE__ */ P("span", {
			"data-lg-menu-label": "",
			children: [p, i != null && /* @__PURE__ */ N("span", {
				"data-lg-menu-subtitle": "",
				children: i
			})]
		}),
		o !== void 0 && /* @__PURE__ */ N("span", {
			"data-lg-menu-detail": "",
			children: o
		}),
		s !== "menuitem" && /* @__PURE__ */ N("svg", {
			"data-lg-menu-check": "",
			viewBox: "0 0 24 24",
			"aria-hidden": "true",
			children: c && /* @__PURE__ */ N("path", { d: "M5 14L8.5 17.5L19 6.5" })
		})
	] });
	if (f && x(f)) {
		let e = We(or(f), {
			..._,
			...T
		});
		return n && (e.onClick = T.onClick, e.onKeyDown = T.onKeyDown), v(cr(f), {
			...e,
			ref: C
		}, E);
	}
	return /* @__PURE__ */ N("div", {
		..._,
		...T,
		ref: C,
		children: E
	});
}
function wr(e) {
	return /* @__PURE__ */ N("div", {
		role: "group",
		"data-lg-menu-actions": "",
		...e
	});
}
function Tr(e) {
	return /* @__PURE__ */ N("div", {
		role: "presentation",
		"data-lg-menu-heading": "",
		...e
	});
}
function Er(e) {
	return /* @__PURE__ */ N("div", {
		role: "separator",
		"data-lg-menu-separator": "",
		...e
	});
}
function Dr({ onOpenChange: e, presentation: t = "stack", children: n, ...r }) {
	let i = Qn("GlassMenuSubmenu"), a = w(Zn), o = E(), s = A(e);
	V(() => {
		s.current = e;
	}, [e]);
	let c = A(null), l = A(null), u = a?.openSub === o, d = t === "stack", f = _.toArray(n).find((e) => x(e) && e.type === Or)?.props, p = A(!1);
	V(() => {
		!u && p.current && (p.current = !1, c.current?.focus({ preventScroll: !0 }));
	}, [u]);
	let m = A(u);
	T(() => {
		m.current !== u && (m.current = u, s.current?.(u));
	}, [u]);
	let h = C((e, t) => {
		e && (l.current = t === "trigger" ? null : t ?? "none"), p.current = !e && t === "trigger", a?.setOpenSub(e ? o : null, e && d);
	}, [
		a,
		o,
		d
	]), g = k(() => ({
		open: u,
		setOpen: h,
		closeAll: i.closeAll,
		sub: !0,
		rootId: i.rootId,
		stacked: d,
		dismissing: a?.closing,
		back: /* @__PURE__ */ P(M, { children: [f?.icon && /* @__PURE__ */ N("span", {
			"data-lg-menu-icon": "",
			"aria-hidden": "true",
			children: f.icon
		}), /* @__PURE__ */ N("span", {
			"data-lg-menu-label": "",
			children: f?.children ?? "Back"
		})] }),
		instant: (a?.swapped ?? !1) || (a?.closing ?? !1),
		triggerId: `${o}-trigger`,
		popupId: `${o}-popup`,
		trigger: c,
		point: null,
		focusOnOpen: l,
		setFaceHost: () => {}
	}), [
		u,
		h,
		i.rootId,
		i.closeAll,
		a?.swapped,
		a?.closing,
		o,
		f,
		d
	]);
	return /* @__PURE__ */ N("div", {
		"data-lg-menu-submenu": "",
		...r,
		children: /* @__PURE__ */ N(qn, {
			value: g,
			children: /* @__PURE__ */ N(Jn, {
				value: null,
				children: n
			})
		})
	});
}
function Or({ icon: e, subtitle: t, destructive: n, detail: r, disabled: i = !1, tint: a, label: o, current: s, children: c, ref: l, onClick: u, onKeyDown: d, ...f }) {
	let p = Qn("GlassMenuSubmenuTrigger"), m = He(i, "row"), h = X(p.trigger, l), g = p.popupId.slice(0, -6);
	return /* @__PURE__ */ P("div", {
		role: "menuitem",
		tabIndex: -1,
		"aria-haspopup": "menu",
		"aria-expanded": p.open,
		"aria-controls": p.open ? p.popupId : void 0,
		"aria-disabled": i || void 0,
		id: p.triggerId,
		"data-lg-menu-item": "",
		"data-lg-menu-subtrigger": "",
		"data-lg-menu-destructive": n ? "" : void 0,
		"data-lg-menu-stack": p.stacked ? "" : void 0,
		"data-lg-submenu": g,
		"data-lg-menu-open": p.open ? "" : void 0,
		"data-lg-menu-current": s ? "" : void 0,
		"data-lg-tint": a ?? void 0,
		"data-lg-label": o,
		...f,
		ref: h,
		onPointerDown: (e) => {
			f.onPointerDown?.(e), m(e);
		},
		onClick: Q((e) => {
			!i && !e.defaultPrevented && p.setOpen(!p.open, p.stacked ? "panel" : "none");
		}, i ? void 0 : u),
		onKeyDown: Q((e) => {
			if (i || e.defaultPrevented) return;
			let t = getComputedStyle(e.currentTarget).direction === "rtl" ? "ArrowLeft" : "ArrowRight";
			(e.key === t || e.key === "Enter" || e.key === " ") && (e.preventDefault(), p.setOpen(!0, "first"));
		}, i ? void 0 : d),
		children: [
			e !== void 0 && /* @__PURE__ */ N("span", {
				"data-lg-menu-icon": "",
				"aria-hidden": "true",
				children: e
			}),
			/* @__PURE__ */ P("span", {
				"data-lg-menu-label": "",
				children: [c, t != null && /* @__PURE__ */ N("span", {
					"data-lg-menu-subtitle": "",
					children: t
				})]
			}),
			r !== void 0 && /* @__PURE__ */ N("span", {
				"data-lg-menu-detail": "",
				children: r
			}),
			/* @__PURE__ */ N("svg", {
				"data-lg-menu-chevron": "",
				viewBox: "0 0 24 24",
				"aria-hidden": "true",
				children: /* @__PURE__ */ N("path", { d: "M9 6L15 12L9 18" })
			})
		]
	});
}
function kr({ side: e = "right", offset: t = -8, ...n }) {
	return /* @__PURE__ */ N(vr, {
		side: e,
		align: "start",
		offset: t,
		...n
	});
}
// ../../../userdata/providers/antigravity/7be9b928ae8cba283f02640839db79b9ad29c4740201527659e873129d9e1991/antigravity-acp/brain/d689f2c5-3795-4f00-992a-fa85a9936196/scratch/unzoid-liquid-glass/packages/liquid-glass/src/react/panel-transition.ts
var Ar = .16, jr = (e) => Math.min(1, Math.max(0, e)), Mr = (e, t) => Math.max(.01, t + (1 - t) * e), Nr = (e, t, n) => ({
	x: t.x + (e.x - t.x) * n,
	y: t.y + (e.y - t.y) * n,
	width: e.width * n,
	height: e.height * n
});
function Pr(e, { panel: t, button: n }, r, i) {
	let a = Mr(e, Ar), o = {
		x: n.x + n.width / 2,
		y: n.y + n.height / 2
	}, s = Math.min(r, t.width / 2, t.height / 2), c = i ? Jt(t, r, n) : null, l = jr(e * 2), u = Yt(t, [
		s,
		s,
		s,
		s
	], c), d = [];
	for (let e = 0; e < u.length; e += 1) {
		let t = u[e], n = t.radii;
		d.push({
			...t,
			rect: Nr(t.rect, o, a),
			radii: [
				n[0] * a,
				n[1] * a,
				n[2] * a,
				n[3] * a
			],
			merge: t.merge * a,
			alpha: l
		});
	}
	return d;
}
var Fr = (e) => {
	let t = jr((e - .55) / .4);
	return t * t * (3 - 2 * t);
};
function Ir({ enabled: e, open: t, panel: n, mask: r, inner: i, trigger: a, geometry: o, surface: s, held: c, radius: l, arrow: u, replace: d, onClosed: f }) {
	let p = ie(), m = e && !d && !!p?.controllers && !p.error, h = A(null), g = A(null), _ = A({
		clipOpacity: null,
		clipPath: null,
		innerOpacity: null,
		nodeTransform: null,
		nodeOpacity: null
	});
	V(() => {
		_.current.clipOpacity = null, _.current.clipPath = null, _.current.innerOpacity = null, _.current.nodeTransform = null, _.current.nodeOpacity = null;
	}, [
		e,
		t,
		d,
		m
	]), V(() => {
		let t = a.current;
		if (t && e && d) return t.setAttribute("data-lg-popover-source", ""), () => {
			t.removeAttribute("data-lg-hidden"), t.removeAttribute("data-lg-popover-source"), t.style.removeProperty("--_lg-source-opacity"), p?.requestFrame();
		};
	}, [
		e,
		d,
		a,
		p
	]);
	let v = C(() => {
		g.current = null;
		let e = o.current, t = c.current;
		c.current = null, t && s?.element.isConnected && s.setShapes(e && u ? Pr(1, e, l, !0) : [], "callout"), h.current?.(), h.current = null, r.current && (r.current.style.clipPath = r.current.style.opacity = "");
	}, [
		s,
		o,
		c,
		r,
		l,
		u
	]), y = A(v);
	V(() => {
		y.current = v;
	}), V(() => {
		if (m) return () => y.current();
	}, [m]);
	let b = (e) => {
		let n = o.current, i = r.current;
		if (!n || !i) return;
		if (t && e === 1) {
			v();
			return;
		}
		let a = e;
		if (p && s) {
			if (h.current ??= Ut(p, s.element), c.current = Pr(e, n, l, u), s.setShapes(c.current, "callout"), t) {
				let t = g.current ??= Vt();
				a = t.push(p, s, e), t.visible || (a = e);
			} else g.current = null;
		}
		if (a === void 0) return;
		let d = Mr(a, Ar), f = n.button.x + n.button.width / 2, m = n.button.y + n.button.height / 2, y = f + (n.panel.x - f) * d, b = m + (n.panel.y - m) * d, x = n.panel.width * d, S = n.panel.height * d, { width: C, height: w } = n.panel, T = String(Fr(a)), E = t && a >= .998 ? "" : `inset(${b}px ${C - y - x}px ${w - b - S}px ${y}px round ${l * d}px)`;
		T !== _.current.clipOpacity && (_.current.clipOpacity = T, i.style.opacity = T), E !== _.current.clipPath && (_.current.clipPath = E, i.style.clipPath = E);
	};
	$e(t, !1, (e) => {
		let t = n.current;
		if (!t) return;
		if (m) {
			b(e);
			return;
		}
		let r = o.current, s = `scale(${Mr(e, Ar)})`;
		if (d && r) {
			let { button: t, panel: n } = r, i = Mr(e, t.width / (n.width || 1)), a = Mr(e, t.height / (n.height || 1));
			s = `translate(${t.x * (1 - e)}px,${t.y * (1 - e)}px) scale(${i},${a})`;
		}
		let c = jr(e * (d ? 5 : 2));
		if (i.current) {
			let t = String(jr((e - .3) * 2));
			t !== _.current.innerOpacity && (_.current.innerOpacity = t, $(p, i.current, { opacity: t }));
		}
		let l = e === 1 ? "" : s, u = String(c);
		(l !== _.current.nodeTransform || u !== _.current.nodeOpacity) && (_.current.nodeTransform = l, _.current.nodeOpacity = u, $(p, t, {
			transform: l,
			opacity: u
		}));
		let f = a.current;
		if (d && f) {
			let e = c === 1;
			f.hasAttribute("data-lg-hidden") !== e && f.toggleAttribute("data-lg-hidden", e);
			let t = String(1 - c);
			f.style.getPropertyValue("--_lg-source-opacity") !== t && f.style.setProperty("--_lg-source-opacity", t);
		}
	}, {
		enabled: e,
		movesLayout: !m,
		openResponse: d ? .36 : .38,
		openDamping: d ? .74 : .82,
		onRest: () => {
			t || f();
		}
	});
}
// ../../../userdata/providers/antigravity/7be9b928ae8cba283f02640839db79b9ad29c4740201527659e873129d9e1991/antigravity-acp/brain/d689f2c5-3795-4f00-992a-fa85a9936196/scratch/unzoid-liquid-glass/packages/liquid-glass/src/react/popover.tsx
var Lr = xn, Rr = Sn, zr = kn, Br = Tn;
function Vr({ container: e, ...t }) {
	let n = bn("GlassPopoverPopup"), r = w(I), [i, a] = j(n.open);
	n.open && !i && a(!0);
	let o = C(() => a(!1), []);
	if (!i) return null;
	let s = e ?? r?.root ?? (typeof document > "u" ? null : document.body);
	return s ? F(/* @__PURE__ */ N(z, {
		value: null,
		children: /* @__PURE__ */ N(Hr, {
			...t,
			onExited: o
		})
	}), s) : null;
}
function Hr({ side: t = "auto", align: n = "center", offset: r, arrow: i = !0, replaceTrigger: o = !1, radius: s = 24, material: l, tint: u, appearance: d, adaptive: f, width: p = 300, maxHeight: m = Infinity, autoFocus: _ = !0, onExited: v, ref: y, style: b, children: x, onPointerDownCapture: S, onFocusCapture: C, onKeyDown: E, ...D }) {
	let O = bn("GlassPopoverPopup"), k = w(I)?.scene ?? null, { open: M, trigger: F, dismissible: z, setOpen: ee } = O, [B, te] = j(null), H = A(null), U = A(null), ne = A(null), W = o && !!k && !k.error, ie = A(null), ae = A(null), G = A(null), K = A(null), oe = X(K, O.setFaceHost), { merged: q, surface: se } = Zt({
		pointAt: i && !o ? B : null,
		radius: s,
		material: l,
		tint: u,
		appearance: d,
		adaptive: f,
		ref: X(H, y),
		held: G
	}), [ce] = j(() => /* @__PURE__ */ new Set()), [J] = j(() => ({
		x: c(),
		y: c()
	})), Y = A(/* @__PURE__ */ new WeakSet()), le = A(!1);
	return V(() => {
		let s = F.current, c = H.current, l = ne.current, u = l?.firstElementChild;
		if (!s || !c || !l || !(u instanceof HTMLElement)) return;
		te(s), W && (s.setAttribute("data-lg-hidden", ""), s.setAttribute("data-lg-popover-source", ""));
		let { x: d, y: f } = J, p = d.value, _ = f.value, v = /* @__PURE__ */ new Map(), y = (e, t) => e || t ? `${e}px ${t}px` : "", b = (e, t, n, r, i) => {
			let a = t - r, o = n - i;
			e.style.left !== a + "px" && (e.style.left = a + "px"), e.style.top !== o + "px" && (e.style.top = o + "px"), k?.controllers && (r || i || v.has(e)) && (k.glide(e, { translate: y(r, i) }, r || i ? Ie(`${d.target}:${f.target}`, () => Fe([d, f], () => [d.value - d.target, f.value - f.target])).plan(({ value: e }) => ({ translate: y(...e) })) : void 0), r || i ? v.set(e, {
				x: r,
				y: i
			}) : v.delete(e));
		}, x = () => {
			let e = d.value - p, t = f.value - _, n = k?.controllers && d.active ? d.value - d.target : 0, r = k?.controllers && f.active ? f.value - f.target : 0;
			if (e || t || c.style.left === "" || v.has(c)) {
				p = d.value, _ = f.value, b(c, d.value, f.value, n, r);
				for (let i of ce) {
					let a = v.get(i);
					b(i, parseFloat(i.style.left) + (a?.x ?? 0) + e, parseFloat(i.style.top) + (a?.y ?? 0) + t, n, r);
				}
			}
		}, S = Pn(c), C = !0, w, T = (e = !1) => {
			let p = s.getBoundingClientRect();
			if (e && w && p.left === w.left && p.top === w.top && p.width === w.width && p.height === w.height) return;
			if (w = p, p.bottom < 0 || p.right < 0 || p.top > window.innerHeight || p.left > window.innerWidth) {
				c.style.visibility !== "hidden" && (c.style.visibility = "hidden");
				return;
			}
			let h = Fn(S), _ = In(h, p), v = h.height - _.y - _.height, y = t === "auto" ? _.y > v ? "top" : "bottom" : t, b = getComputedStyle(c).direction === "rtl" && (y === "top" || y === "bottom") && n !== "center" ? n === "start" ? "end" : "start" : n, T = r ?? (o ? 0 : i ? 12 : 6), E = Math.min(m, u.offsetHeight), D = {
				width: c.offsetWidth,
				height: E
			};
			c.style.visibility && (c.style.visibility = "");
			let O = o ? "over" : "beside", k = _r(_, D, y, b, T, 0, O, h);
			if (!o && (k.side === "left" || k.side === "right") && (k.side === "left" ? _.x : h.width - _.x - _.width) - T - 8 < D.width && (k = _r(_, D, "bottom", b, T, 0, O, h)), !o && (k.side === "top" || k.side === "bottom")) {
				let e = (k.side === "top" ? _.y : v) - T - 8;
				e < E && (k = _r(_, {
					...D,
					height: Math.max(0, e)
				}, k.side, b, T, 0, O, h));
			}
			let A = Math.round(k.left), j = Math.round(k.top), M = _.x + _.width / 2 - A, N = _.y + _.height / 2 - j;
			ie.current = {
				panel: {
					x: 0,
					y: 0,
					width: D.width,
					height: k.maxHeight
				},
				button: {
					x: _.x - A,
					y: _.y - j,
					width: _.width,
					height: _.height
				},
				side: k.side
			};
			let P = o && !W ? "0px 0px" : `${M}px ${N}px`;
			c.style.transformOrigin !== P && (c.style.transformOrigin = P);
			let F = C && c.style.left !== "" && !re();
			for (let [e, t] of [[d, A], [f, j]]) F ? e.target !== t && a(e, t, {
				dampingRatio: .9,
				response: .34
			}) : !C && e.active ? (e.value += t - e.target, e.target = t) : g(e, t);
			C = !1, x(), c.dataset.side !== k.side && (c.dataset.side = k.side);
			let I = k.maxHeight + "px";
			l.style.maxHeight !== I && (l.style.maxHeight = I);
		};
		T();
		let E = performance.now(), D = d.active || f.active ? Ut(k, c) : void 0, O = d.active || f.active ? Te(k, (e) => {
			let t = Math.max(0, e - E) / 1e3;
			return E = Math.max(E, e), h(d, t), h(f, t), x(), d.active || f.active ? !0 : (D?.(), !1);
		}, !0) : void 0, A = k?.animate(() => (k.layoutChanged && T(!0), !1), { movesLayout: !1 }), j = () => T(), M = typeof ResizeObserver > "u" ? null : new ResizeObserver(j);
		M?.observe(s), M?.observe(c), M?.observe(u);
		let N = (t) => {
			e(t) || t.target instanceof Node && c.contains(t.target) || T();
		};
		return window.addEventListener("scroll", N, {
			capture: !0,
			passive: !0
		}), window.addEventListener("resize", j, { passive: !0 }), () => {
			O?.(), D?.(), A?.();
			for (let [e, t] of v) e.style.left = parseFloat(e.style.left) + t.x + "px", e.style.top = parseFloat(e.style.top) + t.y + "px", k?.glide(e, { translate: "" });
			M?.disconnect(), window.removeEventListener("scroll", N, !0), window.removeEventListener("resize", j), W && (Pt(s), s.removeAttribute("data-lg-popover-source"), s.style.removeProperty("--_lg-source-opacity"));
		};
	}, [
		k,
		F,
		n,
		t,
		r,
		i,
		o,
		W,
		m,
		p,
		J,
		ce
	]), V(() => {
		let e = H.current, t = U.current, n = ne.current, r = F.current;
		if (!e || !t || !n || !r) return;
		if (!W) {
			ae.current && (se?.setShapes([], "morph"), ae.current = null, $(k, t, null), $(k, n, null), t.style.clipPath = "", t.style.opacity = "", n.style.transform = "", n.style.transformOrigin = "", n.style.filter = "");
			return;
		}
		let i = M && le.current && !ae.current;
		return $(k, e, null), $(k, n, null), n.style.opacity = "", e.style.transform = "", e.style.opacity = "", Gt({
			state: ae.current ??= mt(),
			opening: M,
			geometry: ie,
			trigger: r,
			mask: t,
			inner: n,
			proxy: K,
			scene: k,
			surface: se,
			radius: s,
			replace: !0,
			immediate: i,
			onClosed() {
				ae.current = null, v();
			}
		});
	}, [
		M,
		F,
		W,
		k,
		se,
		s,
		v
	]), Ir({
		enabled: !W,
		open: M,
		panel: H,
		mask: U,
		inner: ne,
		trigger: F,
		geometry: ie,
		surface: se,
		held: G,
		radius: s,
		arrow: i,
		replace: o,
		onClosed: v
	}), V(() => {
		let e = H.current;
		M && !le.current && _ && e && (mn(e)[0] ?? e).focus({ preventScroll: !0 }), !M && le.current && (e?.contains(document.activeElement) || document.activeElement === document.body) && F.current?.focus({ preventScroll: !0 }), le.current = M;
	}, [
		M,
		_,
		F
	]), T(() => {
		if (!M || !z) return;
		let e = (e) => {
			!(e.target instanceof Node) || Y.current.has(e) || F.current?.contains(e.target) || H.current?.contains(e.target) || ee(!1);
		}, t = (e) => {
			e.key !== "Escape" || e.defaultPrevented || (e.preventDefault(), ee(!1));
		};
		return document.addEventListener("pointerdown", e, { passive: !0 }), document.addEventListener("focusin", e, { passive: !0 }), document.addEventListener("keydown", t), () => {
			document.removeEventListener("pointerdown", e), document.removeEventListener("focusin", e), document.removeEventListener("keydown", t);
		};
	}, [
		M,
		z,
		ee,
		F
	]), /* @__PURE__ */ N("div", {
		...D,
		ref: q,
		role: O.role,
		id: O.popupId,
		"aria-labelledby": D["aria-labelledby"] ?? (!D["aria-label"] && O.hasTitle ? O.titleId : void 0),
		tabIndex: -1,
		inert: !M,
		"data-lg-popover": "",
		style: {
			position: "fixed",
			zIndex: 46,
			width: p,
			borderRadius: s,
			...b
		},
		onKeyDown: (e) => {
			E?.(e), M && z && e.key === "Escape" && !e.defaultPrevented && (e.preventDefault(), e.stopPropagation(), ee(!1));
		},
		onPointerDownCapture: (e) => {
			Y.current.add(e.nativeEvent), S?.(e);
		},
		onFocusCapture: (e) => {
			Y.current.add(e.nativeEvent), C?.(e);
		},
		children: /* @__PURE__ */ P(R, {
			value: se,
			children: [W && /* @__PURE__ */ N("div", {
				ref: oe,
				"data-lg-menu-face-proxy": "",
				"data-lg-ignore": "",
				"aria-hidden": "true"
			}), /* @__PURE__ */ N(L, {
				value: ce,
				children: /* @__PURE__ */ N("div", {
					"data-lg-popover-clip": "",
					ref: U,
					children: /* @__PURE__ */ N("div", {
						"data-lg-popover-scroll": "",
						ref: ne,
						children: /* @__PURE__ */ N("div", {
							"data-lg-popover-content": "",
							children: x
						})
					})
				})
			})]
		})
	});
}
// ../../../userdata/providers/antigravity/7be9b928ae8cba283f02640839db79b9ad29c4740201527659e873129d9e1991/antigravity-acp/brain/d689f2c5-3795-4f00-992a-fa85a9936196/scratch/unzoid-liquid-glass/packages/liquid-glass/src/react/action-sheet.tsx
var Ur = xn, Wr = Sn, Gr = Tn, Kr = En;
function qr({ radius: e = 30, width: t = 380, ...n }) {
	return /* @__PURE__ */ N(Cn, {
		...n,
		"data-lg-action-sheet": "",
		placement: "bottom",
		radius: e,
		width: t
	});
}
function Jr({ variant: e = "secondary", ...t }) {
	return /* @__PURE__ */ N(On, {
		...t,
		"data-lg-sheet-action": e,
		variant: e === "cancel" ? "secondary" : e
	});
}
// ../../../userdata/providers/antigravity/7be9b928ae8cba283f02640839db79b9ad29c4740201527659e873129d9e1991/antigravity-acp/brain/d689f2c5-3795-4f00-992a-fa85a9936196/scratch/unzoid-liquid-glass/packages/liquid-glass/src/react/search-ring.ts
function Yr(e, t) {
	let n = Math.min(e, t) / 2;
	if (n <= 0) return "";
	let r = Math.min(.8125, e / (2 * n) - 1), i = r * Math.PI / 4, a = n * (1 + r), o = n * (1 - Math.sin(i)), s = n * (1 - Math.cos(i)), c = n * (1 - Math.tan(i / 2)), l = (a + 2 * c) / 3, u = `A${n} ${n} 0 0 1`;
	return [
		`M${a} 0 H${e - a}`,
		`C${e - l} 0 ${e - c} 0 ${e - o} ${s}`,
		`${u} ${e} ${n} V${t - n} ${u} ${e - o} ${t - s}`,
		`C${e - c} ${t} ${e - l} ${t} ${e - a} ${t}`,
		`H${a} C${l} ${t} ${c} ${t} ${o} ${t - s}`,
		`${u} 0 ${t - n} V${n} ${u} ${o} ${s}`,
		`C${c} 0 ${l} 0 ${a} 0 Z`
	].join(" ");
}
var Xr = /* @__PURE__ */ new WeakMap();
function Zr(e, t, n) {
	let r = Xr.get(e);
	if (r && r.width === t && r.height === n && e.style.clipPath) return;
	Xr.set(e, {
		width: t,
		height: n
	});
	let i = Yr(t, n);
	if (!(e.firstElementChild?.getAttribute("d") === i && e.style.clipPath)) {
		e.style.clipPath = `path(evenodd, "M-12 -12 H${t + 12} V${n + 12} H-12 Z ${i}")`;
		for (let t of e.children) t.setAttribute("d", i);
	}
}
// ../../../userdata/providers/antigravity/7be9b928ae8cba283f02640839db79b9ad29c4740201527659e873129d9e1991/antigravity-acp/brain/d689f2c5-3795-4f00-992a-fa85a9936196/scratch/unzoid-liquid-glass/packages/liquid-glass/src/react/fields.tsx
function Qr({ path: e }) {
	return /* @__PURE__ */ N("svg", {
		width: "20",
		height: "20",
		viewBox: "0 0 24 24",
		fill: "none",
		stroke: "currentColor",
		strokeWidth: "2",
		strokeLinecap: "round",
		strokeLinejoin: "round",
		"aria-hidden": "true",
		children: /* @__PURE__ */ N("path", { d: e })
	});
}
var $r = "M6 6l12 12M6 18 18 6", ei = {
	dampingRatio: .82,
	response: .32
}, ti = /* @__PURE__ */ N(Qr, { path: "M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM15 15l6 6" }), ni = /* @__PURE__ */ N(Qr, { path: "M12 20V4m-7 7 7-7 7 7" }), ri = /* @__PURE__ */ N(Qr, { path: $r }), ii = S(function({ open: e, ring: t }) {
	let n = ie(), r = G(), i = A(null), o = A(c(Number(e))), s = de(r, "search", (t, r, s) => {
		let c = Number(e), l = o.current;
		n?.reducedMotion ? g(l, c) : l.target !== c && a(l, c, ei);
		let u = h(l, r), d = s.size.width || s.element.offsetWidth, f = s.size.height || s.element.offsetHeight;
		if (!f || !d) return {
			shapes: [],
			moving: !1
		};
		let p = f / 2, m = f + (d - f) * Math.max(0, l.value);
		return i.current && Zr(i.current, m, f), e && !u ? {
			shapes: [],
			moving: !1
		} : {
			moving: u,
			shapes: [{
				role: "body",
				rect: {
					x: 0,
					y: 0,
					width: m,
					height: f
				},
				radii: [
					p,
					p,
					p,
					p
				],
				lift: 0,
				magnify: 1,
				alpha: 1,
				merge: 0,
				tint: null,
				light: 0
			}]
		};
	}, "still");
	return V(() => {
		(o.current.target !== Number(e) || t && !i.current?.style.clipPath) && s();
	}, [
		s,
		e,
		t
	]), t ? /* @__PURE__ */ P("svg", {
		ref: i,
		"data-lg-search-ring": "",
		"aria-hidden": "true",
		width: "0",
		height: "0",
		fill: "none",
		children: [
			/* @__PURE__ */ N("path", {
				strokeWidth: "8",
				opacity: ".32"
			}),
			/* @__PURE__ */ N("path", { strokeWidth: "4.4" }),
			/* @__PURE__ */ N("path", { strokeWidth: "3" })
		]
	}) : null;
});
function ai({ label: e, placeholder: t, value: n, defaultValue: r = "", onValueChange: i, disabled: a, ref: o, onSend: s, sendLabel: c = "Send", expandable: l = !1, focusRing: u = !1, ...d }) {
	let [f, p] = le(n, r, i), m = A(null), h = X(m, o), g = A(null), [_, v] = j(!1), y = !l || _ || !!f, b = () => {
		p(""), v(!1), g.current?.focus();
	}, x = () => {
		p(""), m.current?.focus();
	}, S = () => {
		!a && s && f.trim() && (s(f.trim()), x());
	};
	return /* @__PURE__ */ P(Ge, {
		...d,
		radius: "capsule",
		"data-lg-expand": l ? String(y) : void 0,
		"data-lg-field": s ? "composer" : "search",
		children: [
			!s && (l || u) && /* @__PURE__ */ N(ii, {
				open: y,
				ring: u
			}),
			l ? /* @__PURE__ */ N(Be, {
				type: "button",
				ref: g,
				disabled: a,
				"aria-label": y ? "Close search" : e,
				"aria-expanded": y,
				onClick: () => {
					y ? b() : (v(!0), m.current?.focus());
				},
				children: ti
			}) : !s && ti,
			/* @__PURE__ */ N("input", {
				tabIndex: y ? void 0 : -1,
				"aria-hidden": !y || void 0,
				ref: h,
				type: s ? "text" : "search",
				enterKeyHint: s ? "send" : "search",
				"aria-label": e,
				placeholder: t ?? e,
				disabled: a,
				value: f,
				onChange: (e) => p(e.currentTarget.value),
				onKeyDown: (e) => {
					e.nativeEvent.isComposing || (s && e.key === "Enter" && (e.preventDefault(), S()), !s && (f || l) && e.key === "Escape" && (e.preventDefault(), f ? x() : b()));
				}
			}),
			s ? /* @__PURE__ */ N(Be, {
				type: "button",
				"data-lg-send": "",
				"aria-label": c,
				disabled: a || !f.trim(),
				onClick: S,
				children: ni
			}) : f && /* @__PURE__ */ N(Be, {
				type: "button",
				"aria-label": "Clear search",
				disabled: a,
				onClick: x,
				children: ri
			})
		]
	});
}
function oi(e) {
	return /* @__PURE__ */ N(ai, {
		label: "Search",
		...e
	});
}
function si(e) {
	return /* @__PURE__ */ N(ai, {
		label: "Message",
		...e
	});
}
function ci({ children: e, action: t, onDismiss: n, ...r }) {
	return /* @__PURE__ */ P(Ge, {
		...r,
		"data-lg-notice": "",
		radius: 22,
		children: [
			/* @__PURE__ */ N("output", { children: e }),
			t && /* @__PURE__ */ N(Be, {
				type: "button",
				onClick: t.onClick,
				children: t.label
			}),
			n && /* @__PURE__ */ N(Be, {
				type: "button",
				"aria-label": "Dismiss",
				onClick: n,
				children: ri
			})
		]
	});
}
// ../../../userdata/providers/antigravity/7be9b928ae8cba283f02640839db79b9ad29c4740201527659e873129d9e1991/antigravity-acp/brain/d689f2c5-3795-4f00-992a-fa85a9936196/scratch/unzoid-liquid-glass/packages/liquid-glass/src/react/highlight.tsx
function li({ target: e, radius: t, concentric: n = !0, tint: r = null }) {
	let i = ae(), a = G(), [o, s] = j(e !== null);
	e !== null && !o && s(!0);
	let c = A(e);
	V(() => {
		c.current = e;
	}, [e]);
	let l = k(() => o ? i?.createHighlightMachine({ reducedMotion: re }) : void 0, [i, o]), u = k(() => o && r && i && a ? i.resolveColor(r, a.element) : null, [
		o,
		r,
		i,
		a
	]), d = Array.isArray(t) ? t.join(",") : t, f = k(() => {
		if (t !== void 0) return t;
		if (!e || !i) return "capsule";
		let n = i.computedRadii(getComputedStyle(e), e.offsetWidth, e.offsetHeight);
		return n.some((e) => e > 0) ? n : "capsule";
	}, [
		d,
		e,
		i
	]), p = `highlight${E()}`, m = de(o ? a : null, p, (t, r, a) => {
		if (!l || !i) return {
			shapes: [],
			moving: !1
		};
		l.target(e && e.isConnected ? Se(e, a.element) : null, e);
		let o = l.advance(r);
		return {
			shapes: i.highlightShapes(o, f, u, n ? a : null),
			moving: o.moving
		};
	}, "layout", { trackLayout: () => c.current !== null });
	return T(() => {
		o && m();
	}, [
		o,
		m,
		e,
		f,
		n,
		u
	]), null;
}
// ../../../userdata/providers/antigravity/7be9b928ae8cba283f02640839db79b9ad29c4740201527659e873129d9e1991/antigravity-acp/brain/d689f2c5-3795-4f00-992a-fa85a9936196/scratch/unzoid-liquid-glass/packages/liquid-glass/src/react/segmented.tsx
var ui = y(null), di = "[data-lg-segment]";
function fi(e) {
	return e instanceof HTMLElement && (e.tagName === "CANVAS" || e.hasAttribute("data-lg-ignore") || e.hasAttribute("data-lg-canvas"));
}
function pi(e) {
	for (let t = 0; t < e.length; t += 1) {
		let n = e[t];
		if (n.type === "attributes") return !0;
		for (let e = 0; e < n.addedNodes.length; e += 1) if (!fi(n.addedNodes[e])) return !0;
		for (let e = 0; e < n.removedNodes.length; e += 1) if (!fi(n.removedNodes[e])) return !0;
	}
	return !1;
}
function mi({ value: e, defaultValue: t = null, onValueChange: n, kind: r = "tabs", disabled: i = !1, specular: a, material: o, tint: s, radius: c = "capsule", segmentRadius: u, labelsInGlass: d = !0, bleed: f, floating: p = !1, appearance: m, name: h, ref: g, children: _, onPointerDown: v, onPointerMove: y, onPointerLeave: b, onPointerUp: x, onPointerCancel: S, onLostPointerCapture: w, onKeyDown: T, fold: E, ...D }) {
	let O = ie(), F = "data-lg-tabbar" in D, I = ae(), [L, z] = le(e, t, (e) => {
		e !== null && n?.(e);
	}), [ee, B] = j(0), [H, ne] = j(0), [W, G] = j(0), [K, q] = j(!1), se = p && (o ?? O?.material) === "regular", { ref: ce, surface: J, element: Y } = oe({
		specular: a,
		radius: c,
		material: o,
		tint: s,
		labelsInGlass: d,
		bleed: f,
		lensHeight: ee,
		overhang: H,
		overhangY: K ? void 0 : W,
		body: !0,
		floating: p && !se,
		shadowLift: +!!se,
		appearance: m,
		steady: !!E
	}), ue = X(ce, g), fe = A(void 0), pe = A(p), me = A(null), he = A(null), ge = A([]), Z = A(null), _e = A(null), ve = A(null), Se = U(), $ = A(L);
	V(() => {
		$.current = L;
	}, [L]);
	let Te = Array.isArray(c) ? c.join(",") : c, Ee = Array.isArray(u) ? u.join(",") : u, De = A({
		radius: c,
		segmentRadius: u
	});
	V(() => {
		De.current = {
			radius: c,
			segmentRadius: u
		};
	});
	let Oe = de(J, "lens", C((e, t, n) => {
		let r = me.current, i = he.current?.layout;
		if (!r || !i || !I) return {
			shapes: [],
			moving: !1
		};
		let a = r.advance(t, e);
		if (!K && W > 0 && W < H) {
			let e = i.bar.height + W, t = a.bar, r = a.lens;
			(t.y < -W || t.y + t.height > e || r.y < -W || r.y + r.height > e) && (n.update({ overhangY: void 0 }), q(!0));
		}
		let o = I.lensShapes(a, {
			bar: De.current.radius,
			segment: De.current.segmentRadius ?? null,
			restBar: i.bar,
			tabBar: F,
			selectionColor: fe.current
		}), s = E?.current?.(o, i.bar, ge.current, e, t);
		return s ? {
			shapes: s.shapes,
			moving: s.moving || a.moving
		} : {
			shapes: o,
			moving: a.moving
		};
	}, [
		I,
		K,
		W,
		H,
		Te,
		Ee,
		F,
		E
	]), "still", { wakeIf: () => !!E?.current }), ke = C(() => {
		if (!Y) return null;
		let e = [...Y.querySelectorAll(di)].filter((e) => e.closest("[data-lg-segmented]") === Y), t = Y.getBoundingClientRect(), n = Y.offsetWidth, r = Y.offsetHeight, i = {
			left: t.left,
			top: t.top,
			sx: n / (t.width || 1),
			sy: r / (t.height || 1)
		}, a = {
			layout: {
				bar: {
					x: 0,
					y: 0,
					width: n,
					height: r
				},
				segments: e.map((e) => be(e, i)),
				disabled: e.map((e) => e.disabled),
				dpr: window.devicePixelRatio || 1
			},
			values: e.map((e) => e.dataset.value ?? "")
		};
		return he.current = a, a;
	}, [Y]), Ae = C(() => {
		let e = ke();
		if (!e || !I || !Y) return null;
		let t = Math.max(0, e.values.indexOf($.current ?? ""));
		fe.current = I.resolveColor("var(--_lg-selection, #0091ff)", Y) ?? void 0;
		let n = F ? {
			...e.layout,
			segments: e.layout.segments.map((e) => ({
				...e,
				x: e.x - 4,
				width: e.width + 8
			}))
		} : e.layout, r = F && ge.current.length === 1 != (n.segments.length === 1);
		ge.current = n.segments, !me.current || pe.current !== p ? (pe.current = p, me.current = I.createLensMachine(n, t, {
			reducedMotion: re,
			profile: p ? "tabBar" : "segmented"
		})) : (me.current.layout(n), r ? me.current.select(t, !1) : $.current !== null && t !== me.current.selected && me.current.select(t, !E?.current));
		let i = Infinity;
		if (p && window.matchMedia?.("(pointer: coarse)").matches && !window.matchMedia("(any-pointer: fine)").matches) {
			let e = Y.getBoundingClientRect();
			i = Math.max(Math.max(window.screen.width, window.innerWidth) * n.bar.width / e.width, Math.max(window.screen.height, window.innerHeight) * n.bar.height / e.height) || Infinity;
		}
		let a = I.lensRoom(n, p ? "tabBar" : "segmented", i);
		return B(a.lensHeight), ne(a.overhang), G((e) => e && E && Y.hasAttribute("data-minimized") ? e : Math.min(a.overhang, a.overhangY)), Oe(), me.current;
	}, [
		Y,
		ke,
		Oe,
		I,
		p,
		E,
		F
	]);
	V(() => {
		if (!Y) return;
		Ae();
		let e = typeof ResizeObserver < "u" ? new ResizeObserver(() => Ae()) : null, t = () => {
			if (e) {
				e.disconnect(), e.observe(Y);
				for (let t of Y.querySelectorAll(di)) e.observe(t);
			}
		};
		t();
		let n = new MutationObserver((e) => {
			pi(e) && (t(), Ae());
		});
		n.observe(Y, {
			childList: !0,
			subtree: !0,
			attributes: !0,
			attributeFilter: ["disabled", "data-value"]
		});
		let r = new MutationObserver(() => {
			I && (fe.current = I.resolveColor("var(--_lg-selection, #0091ff)", Y) ?? void 0, Oe());
		});
		return r.observe(Y, {
			attributes: !0,
			attributeFilter: [
				"style",
				"class",
				"data-lg-tone"
			]
		}), () => {
			r.disconnect(), e?.disconnect(), n.disconnect();
		};
	}, [
		Y,
		Ae,
		I,
		Oe
	]), V(() => {
		let e = me.current, t = he.current?.values;
		if (!e || !t) return;
		let n = t.indexOf(L ?? "");
		n >= 0 && n !== e.selected && (e.select(n), Oe());
	}, [L, Oe]);
	let je = (e) => {
		let t = he.current?.values[e];
		t !== void 0 && z(t);
	}, Me = (e) => {
		let t = he.current?.layout;
		if (!t || e.y < 0 || e.y >= t.bar.height) return -1;
		let n = t.segments;
		for (let t = 0; t < n.length; t += 1) {
			let r = n[t];
			if (e.x >= r.x && e.x < r.x + r.width) return t;
		}
		return -1;
	}, Ne = (e) => {
		let t = he.current?.layout;
		if (!t || t.segments.length === 0) return null;
		let n = Me(e);
		if (n < 0) {
			let r = Infinity;
			t.segments.forEach((t, i) => {
				let a = Math.abs(t.x + t.width / 2 - e.x);
				a < r && (r = a, n = i);
			});
		}
		return t.disabled?.[n] ? null : n;
	}, Pe = (e) => {
		if (i) return !1;
		let t = Ae();
		if (!t) return !1;
		let n = F ? l(ge.current, t.selected, e.x) : Ne(e);
		return n === null || n < 0 || he.current?.layout.disabled?.[n] ? !1 : (t.press(n, e), Oe(), !0);
	}, Fe = (e) => {
		ve.current !== e && (ve.current = e, me.current?.hover(e), Oe());
	}, Ie = (e) => {
		me.current?.move(e), Oe();
	}, Le = (e) => {
		let t = me.current;
		if (!t) return;
		let n = t.release(e);
		e && (je(n), Se.mark()), Oe();
	};
	V(() => {
		let e = me.current;
		i && e?.touching && (Z.current = null, _e.current = null, e.release(!1), Oe());
	}, [i, Oe]);
	let Re = we(O, Y, {
		down: Pe,
		move: Ie,
		up: Le
	}, !i), ze = C((e) => z(e), [z]), Be = k(() => ({
		value: L,
		kind: r,
		disabled: i,
		select: ze,
		consumeClick: Se.consume
	}), [
		L,
		r,
		i,
		ze,
		Se
	]);
	V(() => {
		if (!Y) return;
		let e = Y.querySelectorAll(di), t = null;
		for (let n = 0; n < e.length; n += 1) {
			let r = e[n];
			if (r.tabIndex === 0) return;
			!t && !r.disabled && (t = r);
		}
		t && (t.tabIndex = 0);
	}, [
		Y,
		L,
		i,
		_
	]);
	let Ve = (e) => {
		if (e.defaultPrevented || !Y) return;
		let t = [...Y.querySelectorAll(di)].filter((e) => !e.disabled && e.closest("[data-lg-segmented]") === Y), n = t.findIndex((e) => e === document.activeElement);
		if (n < 0) return;
		let r = getComputedStyle(Y).direction === "rtl", i;
		switch (e.key) {
			case "ArrowRight":
				i = n + (r ? -1 : 1);
				break;
			case "ArrowLeft":
				i = n + (r ? 1 : -1);
				break;
			case "ArrowDown":
				i = n + 1;
				break;
			case "ArrowUp":
				i = n - 1;
				break;
			case "Home":
				i = 0;
				break;
			case "End":
				i = t.length - 1;
				break;
			default: return;
		}
		e.preventDefault();
		let a = t[(i + t.length) % t.length];
		if (!a) return;
		a.focus();
		let o = a.dataset.value;
		o !== void 0 && z(o);
	};
	return /* @__PURE__ */ P(M, { children: [/* @__PURE__ */ N("div", {
		...D,
		ref: ue,
		role: r === "radio" ? "radiogroup" : "tablist",
		"aria-orientation": "horizontal",
		"aria-disabled": i || void 0,
		"data-lg-segmented": "",
		"data-lg-native-labels": !d || void 0,
		onKeyDown: Q(Ve, T),
		onPointerDown: Q((e) => {
			if (e.defaultPrevented || e.button !== 0 || Z.current !== null || !Y || Re && e.pointerType === "touch") return;
			Fe(null);
			let t = ye(Y);
			Pe(xe(e, t)) && (Z.current = e.pointerId, _e.current = t, te(Y, e.pointerId));
		}, v),
		onPointerMove: Q((e) => {
			if (Y) {
				if (e.pointerId === Z.current) {
					let t = _e.current;
					Ie(t ? xe(e, t) : Ce(e, Y));
				} else if (!p && e.pointerType === "mouse" && Z.current === null && !i) {
					let t = Me(Ce(e, Y));
					Fe(t < 0 ? null : t);
				}
			}
		}, y),
		onPointerLeave: Q(() => Fe(null), b),
		onPointerUp: Q((e) => {
			e.pointerId === Z.current && (Z.current = null, _e.current = null, Le(!0));
		}, x),
		onPointerCancel: Q((e) => {
			e.pointerId === Z.current && (Z.current = null, _e.current = null, Le(!1));
		}, S),
		onLostPointerCapture: Q((e) => {
			e.pointerId === Z.current && (Z.current = null, _e.current = null, Le(!1));
		}, w),
		children: /* @__PURE__ */ N(R, {
			value: J,
			children: /* @__PURE__ */ N(ui, {
				value: Be,
				children: _
			})
		})
	}), r === "radio" && h !== void 0 && /* @__PURE__ */ N("input", {
		type: "hidden",
		name: h,
		value: L ?? ""
	})] });
}
function hi({ value: e, disabled: t, onClick: n, children: r, ...i }) {
	let a = w(ui);
	if (!a) throw Error("GlassSegmentedItem must be inside a GlassSegmented.");
	let o = a.value === e, s = t || a.disabled;
	return /* @__PURE__ */ N("button", {
		...i,
		type: "button",
		role: a.kind === "radio" ? "radio" : "tab",
		"aria-selected": a.kind === "tabs" ? o : void 0,
		"aria-checked": a.kind === "radio" ? o : void 0,
		tabIndex: o ? 0 : -1,
		disabled: s,
		"data-lg-segment": "",
		"data-value": e,
		"data-selected": o || void 0,
		onClick: Q((t) => {
			a.consumeClick() || t.defaultPrevented || a.select(e);
		}, n),
		children: r
	});
}
// ../../../userdata/providers/antigravity/7be9b928ae8cba283f02640839db79b9ad29c4740201527659e873129d9e1991/antigravity-acp/brain/d689f2c5-3795-4f00-992a-fa85a9936196/scratch/unzoid-liquid-glass/packages/liquid-glass/src/react/thumb-stage.ts
function gi(e, t) {
	let n = Math.ceil(e.width * .62 + t);
	return {
		overhang: n,
		overhangY: Math.min(n, Math.ceil(e.height))
	};
}
function _i(e, t) {
	let n = !!e?.controllers, [r, i] = j(null), [a, o] = j(t);
	return V(() => {
		if (!n || !r) return;
		let e = () => {
			let e = r.offsetWidth, t = r.offsetHeight;
			e && t && o((n) => n.width === e && n.height === t ? n : {
				width: e,
				height: t
			});
		};
		if (e(), typeof ResizeObserver > "u") return;
		let t = new ResizeObserver(e);
		return t.observe(r), () => t.disconnect();
	}, [n, r]), {
		fixed: n,
		knob: r,
		setKnob: i,
		size: a,
		setSize: o
	};
}
function vi(e, t, n) {
	let r = t[0]?.rect, i = r ? r.x + (r.width - e.width) / 2 : 0, a = r ? r.y + (r.height - e.height) / 2 : 0, o = r ? ` scale(${r.width / e.width},${r.height / e.height})` : "";
	return `translate3d(${n + i}px,${a}px,0)${o}`;
}
var yi = /* @__PURE__ */ new WeakMap(), bi = [];
function xi(e, t, n, r, i, a, o) {
	let s = vi(n, r, a), c = yi.get(t);
	if ((o || !c || c.scene !== e || c.transform !== s) && (yi.set(t, {
		scene: e,
		transform: s
	}), e.glide(t, { transform: s }, o)), r.length === 0) return bi;
	let l = i + a, u = [];
	for (let e = 0; e < r.length; e += 1) {
		let t = r[e];
		u.push({
			...t,
			rect: {
				x: t.rect.x + l,
				y: t.rect.y,
				width: t.rect.width,
				height: t.rect.height
			}
		});
	}
	return u;
}
function Si(e, t, n) {
	let r = t * Math.min(1, n / .02, (1 - n) / .02);
	return r + n * (e + 2 * (t - r));
}
// ../../../userdata/providers/antigravity/7be9b928ae8cba283f02640839db79b9ad29c4740201527659e873129d9e1991/antigravity-acp/brain/d689f2c5-3795-4f00-992a-fa85a9936196/scratch/unzoid-liquid-glass/packages/liquid-glass/src/react/switch.tsx
function Ci({ checked: e, defaultChecked: t = !1, onCheckedChange: n, material: r = "clear", tint: i, appearance: a, specular: o, name: s, value: c = "on", disabled: l, ref: u, onClick: d, onPointerDown: f, onPointerMove: p, onPointerUp: m, onPointerCancel: h, onLostPointerCapture: g, onKeyDown: _, onKeyUp: v, onBlur: y, ...b }) {
	let x = ie(), S = ae(), [w, T] = le(e, t, n), [E, D] = j(null), O = X(D, u), { fixed: F, knob: I, setKnob: L, size: R, setSize: z } = _i(x, {
		width: 37,
		height: 24
	}), ee = A(!1), { ref: B, surface: H, element: ne } = oe({
		radius: "capsule",
		material: r,
		tint: null,
		appearance: a,
		specular: o,
		body: !1,
		lensHeight: Math.ceil(R.height * 1.7),
		...gi(R, F ? 12 : 0),
		labelsInGlass: void 0,
		bleed: void 0,
		floating: void 0
	}), W = F ? I : ne, G = A(null), K = A(null), q = k(() => S?.createSwitchMachine(w, { reducedMotion: re }) ?? null, [S]), se = A(null), ce = A(null), J = U(), Y = A({
		offset: NaN,
		face: NaN,
		on: w,
		well: NaN
	}), ue = de(H, "thumb", C((e, t, n) => {
		if (!q || !S || F && !W) return {
			shapes: [],
			moving: !1
		};
		let r = q.advance(t, e);
		!F && W && r.offset !== Y.current.offset && (Y.current.offset = r.offset, W.style.translate = `${r.offset}px 0`), G.current && Y.current.well !== r.well && (Y.current.well = r.well, G.current.style.opacity = String(r.well));
		let i = 1 - r.progress, a = F && r.moving ? Ie(q.revision, () => Pe(q, (t, n) => q.advance(t, e + n * 1e3))) : void 0;
		if (K.current && (a || i !== Y.current.face) && (Y.current.face = i, x ? x.glide(K.current, { opacity: String(i) }, a?.plan((e) => ({ opacity: String(1 - e.progress) }))) : K.current.style.opacity = String(i)), E && r.on !== Y.current.on && (Y.current.on = r.on, E.toggleAttribute("data-lg-on", r.on)), F && x && W) {
			let e = ee.current ? n.size.width - R.width : 0, t = S.thumbShapes(R, r);
			return {
				shapes: xi(x, W, R, t, e, r.offset, a?.plan((e) => ({ transform: vi(R, S.thumbShapes(R, e), e.offset) }))),
				moving: r.moving
			};
		}
		(n.size.width !== R.width || n.size.height !== R.height) && z(n.size);
		let o = S.thumbShapes(n.size, r);
		return (i > 0 || !n.element.hasAttribute("data-lg-entered")) && ve(K.current, n.size, o), {
			shapes: o,
			moving: r.moving
		};
	}, [
		q,
		S,
		F,
		W,
		x,
		E,
		R,
		z
	]), "still", { movesLayout: !F }), fe = () => {
		if (!E || !W) return null;
		let e = getComputedStyle(E), t = getComputedStyle(W), n = Number.parseFloat(e.width) || E.clientWidth, r = Number.parseFloat(t.insetInlineStart) || 0, i = Number.parseFloat(t.width) || W.offsetWidth;
		return {
			width: n,
			thumbSize: {
				width: i,
				height: Number.parseFloat(t.height) || W.offsetHeight || 24
			},
			travel: Math.max(0, n - i - r * 2),
			rtl: e.direction === "rtl"
		};
	}, pe = () => {
		let e = fe();
		e && W && (ee.current = e.rtl, q?.layout(e), F && e.thumbSize.width > 0 && z((t) => t.width === e.thumbSize.width && t.height === e.thumbSize.height ? t : e.thumbSize));
	};
	V(() => {
		if (!E || !W || (pe(), typeof ResizeObserver > "u")) return;
		let e = new ResizeObserver(() => {
			pe(), ue();
		});
		return e.observe(E), e.observe(W), () => e.disconnect();
	}, [
		E,
		W,
		ue,
		q
	]), V(() => {
		if (!W) return;
		if (q) {
			F && (W.style.translate = "");
			return;
		}
		let e = fe(), t = w && e ? e.travel * (e.rtl ? -1 : 1) : 0;
		W.style.translate = t ? `${t}px 0` : "";
	}, [
		q,
		W,
		E,
		w,
		F
	]), V(() => {
		q && (q.setChecked(w), ue());
	}, [
		w,
		q,
		ue
	]);
	let me = (e) => l || !q || q.pressed ? !1 : (pe(), q.press(e, performance.now()), ue(), !0), he = (e) => {
		q?.drag(e), ue();
	}, ge = (t) => {
		if (!q?.pressed) return;
		let n = q.release(t, performance.now());
		n !== null && (J.mark(), T(n), e !== void 0 && q.setChecked(e)), ue();
	};
	V(() => {
		l && q?.pressed && (se.current = null, ce.current = null, q.release(!1, performance.now()), ue());
	}, [
		l,
		q,
		ue
	]);
	let Z = we(x, E, {
		down: (e) => me(e.x),
		move: (e) => he(e.x),
		up: ge
	}, !l);
	return /* @__PURE__ */ P(M, { children: [/* @__PURE__ */ P("button", {
		...b,
		ref: O,
		type: "button",
		role: "switch",
		"aria-checked": w,
		disabled: l,
		style: i ? {
			...b.style,
			"--lg-switch-on": i
		} : b.style,
		"data-lg-switch": "",
		"data-lg-on": w || void 0,
		onClick: Q((e) => {
			J.consume() || e.defaultPrevented || T(!w);
		}, d),
		onPointerDown: Q((e) => {
			if (e.defaultPrevented || e.button !== 0 || se.current !== null || !E || Z && e.pointerType === "touch") return;
			let t = ye(E);
			me(xe(e, t).x) && (se.current = e.pointerId, ce.current = t, te(E, e.pointerId));
		}, f),
		onPointerMove: Q((e) => {
			if (e.pointerId === se.current && E) {
				let t = ce.current;
				he(t ? xe(e, t).x : Ce(e, E).x);
			}
		}, p),
		onPointerUp: Q((e) => {
			e.pointerId === se.current && (se.current = null, ce.current = null, ge(!0));
		}, m),
		onPointerCancel: Q((e) => {
			e.pointerId === se.current && (se.current = null, ce.current = null, ge(!1));
		}, h),
		onLostPointerCapture: Q((e) => {
			e.pointerId === se.current && (se.current = null, ce.current = null, ge(!1));
		}, g),
		onKeyDown: Q((e) => {
			e.repeat || e.key !== " " && e.key !== "Enter" || l || !q || (pe(), q.press(0, performance.now()), ue());
		}, _),
		onKeyUp: Q((e) => {
			(e.key === " " || e.key === "Enter") && q?.pressed && se.current === null && (q.release(!1, performance.now()), ue());
		}, v),
		onBlur: Q(() => {
			q?.pressed && se.current === null && (q.release(!1, performance.now()), ue());
		}, y),
		children: [
			/* @__PURE__ */ N("span", {
				"data-lg-switch-track": "off",
				"aria-hidden": "true"
			}),
			/* @__PURE__ */ N("span", {
				ref: G,
				"data-lg-switch-track": "on",
				"aria-hidden": "true"
			}),
			F && /* @__PURE__ */ N("span", {
				ref: B,
				"data-lg-thumb-stage": "",
				"aria-hidden": "true"
			}),
			/* @__PURE__ */ N("span", {
				ref: F ? L : B,
				"data-lg-switch-thumb": "",
				"data-lg-ignore": F ? "" : void 0,
				children: /* @__PURE__ */ N("span", {
					ref: K,
					"data-lg-thumb-face": "",
					"data-lg-ignore": ""
				})
			})
		]
	}), s !== void 0 && w && /* @__PURE__ */ N("input", {
		type: "hidden",
		name: s,
		value: c,
		disabled: l
	})] });
}
// ../../../userdata/providers/antigravity/7be9b928ae8cba283f02640839db79b9ad29c4740201527659e873129d9e1991/antigravity-acp/brain/d689f2c5-3795-4f00-992a-fa85a9936196/scratch/unzoid-liquid-glass/packages/liquid-glass/src/react/slider.tsx
function wi({ value: e, defaultValue: t, onValueChange: n, onValueCommit: r, min: i = 0, max: a = 100, step: o = 1, weight: s, ticks: c = !1, disabled: l = !1, name: u, getValueText: f, material: h = "clear", tint: g, appearance: _, specular: v, ref: y, style: b, "aria-label": x, "aria-labelledby": S, "aria-describedby": w, onPointerDown: T, onPointerMove: E, onPointerUp: D, onPointerCancel: O, onLostPointerCapture: M, ...F }) {
	let I = ie(), L = ae(), R = k(() => ({
		min: i,
		max: a,
		step: o
	}), [
		i,
		a,
		o
	]), [z, ee] = le(e, m(t ?? i, R), n), B = m(z, R), H = p(B, R), [U, ne] = j(null), W = X(ne, y), G = A(null), K = A(null), { fixed: q, knob: se, setKnob: ce, size: J, setSize: Y } = _i(I, {
		width: 37,
		height: 24
	}), ue = A(1), fe = A(null), pe = A(null), { ref: me, surface: he, element: ge } = oe({
		radius: "capsule",
		material: h,
		tint: null,
		appearance: _,
		specular: v,
		body: !1,
		lensHeight: Math.ceil(J.height * 1.7),
		...gi(J, q ? 14 : 0),
		labelsInGlass: void 0,
		bleed: void 0,
		floating: void 0
	}), Z = q ? se : ge, _e = k(() => L?.createSliderMachine({ reducedMotion: re }), [L]), Se = A(null), Q = A(null), $ = A(null), Te = A(0), Ee = A(B);
	V(() => {
		Ee.current = B;
	}, [Ee, B]);
	let De = A({
		face: NaN,
		position: null,
		pull: 0,
		fill: ""
	}), Oe = A(0), ke = de(he, "thumb", C((e, t, n) => {
		if (!_e || !L || q && !Z) return {
			shapes: [],
			moving: !1
		};
		let r = Oe.current || (q ? Math.max(0, n.size.width - J.width) : 0), i = p(Ee.current, R), a = i * r, o = _e.advance(t, e, a, Te.current, J, r), s = r > 0 && (_e.pressed || o.moving) ? Math.max(0, Math.min(1, o.position / r)) : null;
		if (q && I && Z) {
			let t = s ?? i, n = ue.current, c = J.width / 2, l = r + J.width, u = Math.abs(o.pull) * L.slider.stretch, d = (e) => {
				let t = Math.abs(e), r = 1 - t / L.slider.pullLimit * L.slider.trackSqueeze;
				return e ? `translate3d(${n * e * L.slider.drift}px,0,0) scale(${1 + t * L.slider.stretch / l},${r})` : "";
			}, f = (e, t) => n * (e * r + t * (L.slider.drift + L.slider.stretch / 2)), p = o.moving && !_e.pressed && r > 0 ? Ie(`${_e.revision}:${a}:${Te.current}:${r}`, () => Pe(_e, (t, n) => _e.advance(t, e + n * 1e3, a, Te.current, J, r))) : void 0;
			fe.current && (p || o.pull !== De.current.pull) && I.glide(fe.current, { transform: d(o.pull) }, p?.plan((e) => ({ transform: d(e.pull) })));
			let m = De.current.fill;
			pe.current && (m = `scaleX(${Si(r + u, c, t) / (l + u)})`, m !== De.current.fill && (pe.current.style.transform = m));
			let h = 1 - o.progress;
			K.current && (p || h !== De.current.face) && I.glide(K.current, { opacity: String(h) }, p?.plan((e) => ({ opacity: String(1 - e.progress) }))), De.current.position = s, De.current.face = h, De.current.pull = o.pull, De.current.fill = m;
			let g = n === 1 ? 0 : r, _ = f(t, o.pull), v = L.thumbShapes(J, o, !1, "slider");
			return {
				shapes: xi(I, Z, J, v, g, _, p?.plan((e) => ({ transform: vi(J, L.thumbShapes(J, e, !1, "slider"), f(Math.max(0, Math.min(1, e.position / r)), e.pull)) }))),
				moving: o.moving
			};
		}
		if (De.current.position !== s) {
			if (De.current.position = s, s === null) pe.current?.style.removeProperty("--_lg-position"), Z?.style.removeProperty("--_lg-position");
			else {
				let e = String(s);
				pe.current?.style.setProperty("--_lg-position", e), Z?.style.setProperty("--_lg-position", e);
			}
		}
		if (De.current.pull !== o.pull) {
			De.current.pull = o.pull;
			let e = `${o.pull}px`;
			fe.current?.style.setProperty("--_lg-pull", e), Z?.style.setProperty("--_lg-pull", e);
			let t = Math.abs(o.pull) / L.slider.pullLimit;
			fe.current?.style.setProperty("--_lg-thickness", String(1 - t * L.slider.trackSqueeze));
		}
		let c = 1 - o.progress;
		K.current && c !== De.current.face && (De.current.face = c, K.current.style.opacity = String(c)), (n.size.height !== J.height || n.size.width !== J.width) && Y(n.size);
		let l = L.thumbShapes(n.size, o, !1, "slider");
		return (c > 0 || !n.element.hasAttribute("data-lg-entered")) && ve(K.current, n.size, l), {
			shapes: l,
			moving: o.moving
		};
	}, [
		_e,
		L,
		q,
		Z,
		J,
		R,
		I,
		Y
	]), "still", { movesLayout: !q });
	V(() => {
		ke();
	}, [B, ke]), V(() => {
		let e = G.current;
		if (!e || (q && (ue.current = getComputedStyle(e).direction === "rtl" ? -1 : 1), Oe.current = e.offsetWidth, typeof ResizeObserver > "u")) return;
		let t = new ResizeObserver(() => {
			e.offsetWidth !== Oe.current && (Oe.current = e.offsetWidth, ke());
		});
		return t.observe(e), () => t.disconnect();
	}, [
		ke,
		q,
		F.dir
	]);
	let Ae = (e) => {
		Ee.current = e, ee(e);
	}, je = (e, t) => {
		if (l || !U || !G.current || !Z || $.current) return !1;
		let n = t ?? ye(U), r = be(G.current, n);
		if (r.width <= 0) return !1;
		let i = getComputedStyle(U).direction === "rtl";
		ue.current = i ? -1 : 1;
		let a = be(K.current ?? Z, n), o = Math.abs(e - a.x - a.width / 2) <= Math.max(24, a.width / 2), c = i ? r.x + r.width - e : e - r.x, u = r.width + J.width, f = Math.min(1, Math.max(0, (c + J.width / 2) / u)), p = o ? De.current.position ?? H : f, m = s !== void 0 && Number.isFinite(s) && s <= 0 ? r.width : u;
		return $.current = {
			x: e,
			fraction: p,
			width: i ? -m : m,
			time: performance.now(),
			lastX: e,
			speed: null,
			velocity: 0
		}, Z.focus({
			preventScroll: !0,
			focusVisible: !1
		}), _e?.press(performance.now(), i, !1, s, !o), o || Ae(d(f, 1, R)), ke(), !0;
	}, Me = (e) => {
		let t = $.current;
		if (!t || l) return;
		let n = performance.now(), r = n - t.time;
		if (r > 0) {
			let i = r < 1 ? 0 : (e - t.lastX) * 1e3 / r;
			t.velocity = t.speed === null ? i : .2 * i + .8 * t.speed, t.speed = i, t.time = n, t.lastX = e;
		}
		let i = t.fraction + (e - t.x) / t.width;
		Te.current = (i - Math.max(0, Math.min(1, i))) * Math.abs(t.width), Ae(d(i, 1, R)), ke();
	}, Ne = (e) => {
		if (!$.current) return;
		let t = $.current, n = performance.now();
		if (e && _e && t.speed !== null && n - t.time < 50) {
			let e = _e.project(t.velocity, Oe.current, Math.abs(t.width));
			e !== null && Ae(d(e, 1, R));
		}
		Se.current = null, Q.current = null, $.current = null, Te.current = 0, _e?.release(n), e && r?.(Ee.current), ke();
	};
	V(() => {
		l && Ne(!1);
	}, [l]);
	let Fe = we(I, U, {
		down: (e) => je(e.x),
		move: (e) => Me(e.x),
		up: Ne
	}, !l), Le = (e) => {
		if (l || e.defaultPrevented) return;
		let t = U ? getComputedStyle(U).direction === "rtl" : !1, n = o > 0 ? o : (a - i) / 100, s = Math.max(n, (a - i) / 10), c;
		switch (e.key) {
			case "ArrowRight":
				c = B + (t ? -n : n);
				break;
			case "ArrowLeft":
				c = B + (t ? n : -n);
				break;
			case "ArrowUp":
				c = B + n;
				break;
			case "ArrowDown":
				c = B - n;
				break;
			case "PageUp":
				c = B + s;
				break;
			case "PageDown":
				c = B - s;
				break;
			case "Home":
				c = i;
				break;
			case "End":
				c = a;
				break;
			default: return;
		}
		e.preventDefault();
		let u = m(c, R);
		Ae(u), r?.(u);
	}, Re = q ? void 0 : {
		"--_lg-progress": "var(--_lg-position,var(--lg-slider-fraction))",
		"--lg-slider-fraction": H
	}, ze = g ? {
		...b,
		"--lg-slider-fill": g
	} : b;
	return /* @__PURE__ */ P("div", {
		...F,
		ref: W,
		style: ze,
		"data-lg-slider": "",
		"data-disabled": l || void 0,
		onPointerDown: (e) => {
			if (T?.(e), e.defaultPrevented || e.button !== 0 || Se.current !== null || !U || Fe && e.pointerType === "touch") return;
			let t = ye(U);
			je(xe(e, t).x, t) && (Se.current = e.pointerId, Q.current = t, te(U, e.pointerId), e.preventDefault());
		},
		onPointerMove: (e) => {
			if (E?.(e), e.pointerId === Se.current && U) {
				let t = Q.current;
				Me(t ? xe(e, t).x : Ce(e, U).x);
			}
		},
		onPointerUp: (e) => {
			D?.(e), e.pointerId === Se.current && Ne(!0);
		},
		onPointerCancel: (e) => {
			O?.(e), e.pointerId === Se.current && Ne(!1);
		},
		onLostPointerCapture: (e) => {
			M?.(e), e.pointerId === Se.current && Ne(!1);
		},
		children: [
			/* @__PURE__ */ N("div", {
				ref: fe,
				"data-lg-slider-track": "",
				children: /* @__PURE__ */ N("div", {
					ref: pe,
					"data-lg-slider-fill": "",
					style: Re
				})
			}),
			c && o > 0 && (a - i) / o <= 40 && /* @__PURE__ */ N("div", {
				"data-lg-slider-ticks": "",
				"aria-hidden": "true",
				children: Array.from({ length: Math.round((a - i) / o) + 1 }, (e, t) => /* @__PURE__ */ N("span", {}, t))
			}),
			/* @__PURE__ */ P("div", {
				ref: G,
				"data-lg-slider-rail": "",
				children: [q && /* @__PURE__ */ N("div", {
					ref: me,
					"data-lg-thumb-stage": "",
					"aria-hidden": "true"
				}), /* @__PURE__ */ N("div", {
					ref: q ? ce : me,
					style: Re,
					"data-lg-ignore": q ? "" : void 0,
					role: "slider",
					tabIndex: l ? -1 : 0,
					"aria-valuemin": i,
					"aria-valuemax": a,
					"aria-valuenow": B,
					"aria-valuetext": f?.(B),
					"aria-orientation": "horizontal",
					"aria-disabled": l || void 0,
					"aria-label": x,
					"aria-labelledby": S,
					"aria-describedby": w,
					"data-lg-slider-thumb": "",
					onKeyDown: Le,
					children: /* @__PURE__ */ N("span", {
						ref: K,
						"data-lg-thumb-face": "",
						"data-lg-ignore": ""
					})
				})]
			}),
			u !== void 0 && /* @__PURE__ */ N("input", {
				type: "hidden",
				name: u,
				value: B,
				disabled: l
			})
		]
	});
}
// ../../../userdata/providers/antigravity/7be9b928ae8cba283f02640839db79b9ad29c4740201527659e873129d9e1991/antigravity-acp/brain/d689f2c5-3795-4f00-992a-fa85a9936196/scratch/unzoid-liquid-glass/packages/liquid-glass/src/react/toolbar.tsx
var Ti = "[data-lg-toolbar-item]", Ei = {
	shapes: [],
	moving: !1
}, Di = "[data-lg-toolbar-item],[data-lg-toolbar-separator],[data-lg-toolbar-spacer]";
function Oi(e) {
	return [...e.querySelectorAll(Di)].filter((t) => t.closest("[data-lg-toolbar]") === e && !t.closest("[data-lg-menu-popup]"));
}
var ki = 12, Ai = y(!1);
function ji(e, t, n) {
	let r = e.getBoundingClientRect(), i = e.offsetWidth, a = e.offsetHeight, o = {
		left: r.left,
		top: r.top,
		sx: i / (r.width || 1),
		sy: a / (r.height || 1)
	}, s = (e, t, n) => ({
		tools: e,
		rect: n,
		places: t.map((e) => ({
			...e,
			x: e.x - n.x,
			y: e.y - n.y
		}))
	});
	if (!t) {
		let t = [], n = [];
		for (let r = 0; r < e.children.length; r += 1) {
			let i = e.children[r];
			i instanceof HTMLElement && !i.matches("[data-lg-canvas],[data-lg-ignore]") && (t.push(i), n.push(be(i, o)));
		}
		return [s(t, n, {
			x: 0,
			y: 0,
			width: i,
			height: a
		})];
	}
	let c = getComputedStyle(e), l = Number.parseFloat(n ? c.paddingTop : c.paddingLeft) || 0, u = Number.parseFloat(n ? c.paddingBottom : c.paddingRight) || 0, d = [], f = [], p = [], m = Infinity, h = -Infinity, g = () => {
		if (p.length === 0) return;
		let e = m - l, t = h + u;
		d.push(s(f, p, n ? {
			x: 0,
			y: e,
			width: i,
			height: t - e
		} : {
			x: e,
			y: 0,
			width: t - e,
			height: a
		})), f = [], p = [], m = Infinity, h = -Infinity;
	};
	for (let e = 0; e < t.length; e += 1) {
		let r = t[e];
		if (r.hasAttribute("data-lg-toolbar-spacer")) g();
		else {
			let e = be(r, o);
			f.push(r), p.push(e);
			let t = n ? e.y : e.x, i = n ? e.y + e.height : e.x + e.width;
			t < m && (m = t), i > h && (h = i);
		}
	}
	return g(), d;
}
function Mi(e, t, n) {
	let r = e.width / (t.width || 1), i = e.height / (t.height || 1);
	return Le({
		x: e.x + n.x * r - n.x,
		y: e.y + n.y * i - n.y,
		width: n.width * r,
		height: n.height * i
	}, n.width, n.height);
}
function Ni(e, t) {
	let n = Math.min(t.width, t.height) / 2;
	if (e === "capsule") return [
		n,
		n,
		n,
		n
	];
	if (typeof e == "number") {
		let t = Math.min(e, n);
		return [
			t,
			t,
			t,
			t
		];
	}
	return [
		Math.min(e[0], n),
		Math.min(e[1], n),
		Math.min(e[2], n),
		Math.min(e[3], n)
	];
}
function Pi({ specular: e, material: t, tint: n, radius: r = "capsule", floating: i, appearance: a, orientation: o = "horizontal", ref: s, children: c, onKeyDown: l, onPointerDown: u, onPointerOver: d, onPointerLeave: f, onFocus: p, onBlur: m, ...h }) {
	let g = ie(), _ = ae(), { ref: v, surface: y, element: b } = oe({
		specular: e,
		radius: r,
		material: t,
		tint: n,
		floating: i,
		appearance: a,
		body: !0,
		labelsInGlass: void 0,
		bleed: void 0,
		overhang: _ ? 32.6 : void 0,
		overhangY: void 0,
		lensHeight: void 0
	}), x = X(v, s), S = o === "vertical", w = A(null), T = k(() => _?.createPressMachine({
		pullLimit: ki,
		reducedMotion: re
	}), [_]), E = A(null), D = A(/* @__PURE__ */ new Set()), O = Array.isArray(r) ? r.join(",") : r, M = A(r);
	V(() => {
		M.current = r;
	});
	let F = de(y, "clusters", C((e, t, n) => {
		let r = E.current, i = w.current, a = D.current;
		if (!i && !r) return Ei;
		let o = r?.pieces ?? ji(n.element, i, S), s = r && T ? T.advance(t) : null, c = !s || !T || !s.moving && !T.pressed && s.light === 0 && s.scale === 1;
		if (r && s && T) {
			let { rect: e, tools: t, places: n } = r.piece;
			r.body = c ? void 0 : s.body, r.ahead = g?.controllers && s.moving ? Ie(T.revision, () => Pe(T, (e) => T.advance(e))) : void 0, t.forEach((t, i) => {
				if (!r.moved[i]) return;
				let a = n[i];
				$(g, t, { transform: c ? "" : Mi(s.body, e, a) }, r.ahead?.plan((t) => ({ transform: Mi(t.body, e, a) })));
			}), c && (E.current = null);
		}
		if (c && !i) return Ei;
		let l = M.current, u = [];
		for (let e = 0; e < o.length; e += 1) {
			let t = o[e], n = !1;
			for (let e = 0; e < t.tools.length; e += 1) if (a.has(t.tools[e])) {
				n = !0;
				break;
			}
			if (n) continue;
			let { rect: i } = t, d = Ni(l, i);
			if (!c && _ && t === r?.piece) {
				let e = _.pressShapes(s, d);
				for (let t = 0; t < e.length; t += 1) {
					let n = e[t];
					u.push({
						...n,
						rect: {
							x: n.rect.x + i.x,
							y: n.rect.y + i.y,
							width: n.rect.width,
							height: n.rect.height
						}
					});
				}
			} else u.push({
				role: "body",
				rect: i,
				radii: d,
				lift: 0,
				magnify: 1,
				alpha: 1,
				merge: 0,
				tint: null,
				light: 0
			});
		}
		return {
			shapes: u,
			moving: s?.moving ?? !1
		};
	}, [
		S,
		T,
		g,
		_,
		O
	]), "layout", { trackLayout: () => w.current !== null || E.current !== null }), I = A(null), L = (e) => {
		let t = ne(e.target), n = b?.ownerDocument.defaultView;
		if (e.defaultPrevented || e.button !== 0 || !t || !b || !T || !n || t.matches("[aria-disabled=true]") || I.current) return;
		let r = E.current?.pieces.some((e) => e.tools.some((e) => e.contains(t))) && E.current ? E.current.pieces : ji(b, w.current, S), i = r.find(({ tools: e }) => e.some((e) => e.contains(t)));
		if (!i) return;
		let a = E.current;
		a && a.piece !== i && a.piece.tools.forEach((e, t) => {
			a.moved[t] && $(g, e, { transform: "" });
		}), E.current = {
			pieces: r,
			piece: i,
			moved: a?.piece === i ? a.moved : i.tools.map((e) => !e.style.transform),
			body: void 0,
			ahead: void 0
		};
		let o = Dt(i.rect, b), s = (e) => ({
			x: (e.clientX - o.x) * i.rect.width / (o.width || 1),
			y: (e.clientY - o.y) * i.rect.height / (o.height || 1)
		}), { pointerId: c } = e, l = (e) => {
			e.pointerId === c && (T.move(s(e)), F());
		}, u = (e) => {
			e.pointerId === c && I.current?.();
		};
		I.current = () => {
			n.removeEventListener("pointermove", l, !0), n.removeEventListener("pointerup", u, !0), n.removeEventListener("pointercancel", u, !0), n.removeEventListener("blur", d), I.current = null, T.release(), F();
		};
		let d = () => I.current?.();
		n.addEventListener("pointermove", l, {
			capture: !0,
			passive: !0
		}), n.addEventListener("pointerup", u, {
			capture: !0,
			passive: !0
		}), n.addEventListener("pointercancel", u, {
			capture: !0,
			passive: !0
		}), n.addEventListener("blur", d, { passive: !0 }), T.size(i.rect.width, i.rect.height), T.press(s(e)), F();
	};
	V(() => () => {
		I.current?.();
		let e = E.current;
		e?.piece.tools.forEach((t, n) => {
			e.moved[n] && $(g, t, { transform: "" });
		}), E.current = null;
	}, [T, g]);
	let z = C((e) => {
		if (!b) return null;
		let t = E.current, n = (t) => t.tools.some((t) => t.contains(e)), r = t?.pieces ?? ji(b, w.current, S), i = r.find(n);
		if (!i) return null;
		let a = () => E.current && n(E.current.piece) ? E.current : null;
		return {
			...i,
			bar: b,
			body: () => a()?.body,
			ahead: () => a()?.ahead,
			give(e) {
				for (let t of i.tools) t.toggleAttribute("data-lg-absorbed", e), e ? D.current.add(t) : D.current.delete(t);
				b.toggleAttribute("data-lg-hidden", r.every(({ tools: e }) => e.some((e) => D.current.has(e)))), F();
			}
		};
	}, [
		b,
		S,
		F
	]);
	V(() => {
		if (b && y) return Tt.set(b, z), () => {
			Tt.delete(b);
		};
	}, [
		b,
		y,
		z
	]);
	let ee = A(null);
	V(() => {
		if (!b) return;
		let e = typeof ResizeObserver < "u" ? new ResizeObserver(() => F()) : null, t = () => {
			let t = Oi(b);
			if (w.current = t.some((e) => e.hasAttribute("data-lg-toolbar-spacer")) ? t : null, e) {
				e.disconnect();
				for (let t of w.current ?? []) e.observe(t);
			}
		};
		ee.current = t, t();
		let n = new MutationObserver(() => {
			t(), w.current && F();
		});
		return n.observe(b, {
			childList: !0,
			subtree: !0,
			attributes: !0,
			attributeFilter: [
				"data-lg-toolbar",
				"data-lg-toolbar-item",
				"data-lg-toolbar-separator",
				"data-lg-toolbar-spacer",
				"data-lg-menu-popup"
			]
		}), w.current && F(), () => {
			n.disconnect(), e?.disconnect(), ee.current = null, w.current = null;
		};
	}, [b, F]), V(() => {
		ee.current?.(), w.current && F();
	}, [c, F]);
	let [B, te] = j(null), [H, U] = j(null), ne = (e) => {
		if (!(e instanceof Element) || !b) return null;
		let t = e.closest(Ti);
		return t && b.contains(t) && !t.matches(":disabled") ? t : null;
	}, W = (e) => {
		if (e.defaultPrevented || !b) return;
		let t = [...b.querySelectorAll(Ti)].filter((e) => !e.matches(":disabled")), n = t.findIndex((e) => e === document.activeElement);
		if (n < 0) return;
		let r = o === "horizontal" ? "ArrowRight" : "ArrowDown", i = o === "horizontal" ? "ArrowLeft" : "ArrowUp", a = o === "horizontal" && getComputedStyle(b).direction === "rtl", s;
		if (e.key === r) s = n + (a ? -1 : 1);
		else if (e.key === i) s = n + (a ? 1 : -1);
		else if (e.key === "Home") s = 0;
		else if (e.key === "End") s = t.length - 1;
		else return;
		e.preventDefault(), t[(s + t.length) % t.length]?.focus();
	};
	return /* @__PURE__ */ N("div", {
		role: "toolbar",
		"aria-orientation": o,
		"data-lg-toolbar": "",
		"data-orientation": o,
		...h,
		ref: x,
		onKeyDown: Q(W, l),
		onPointerDown: Q(L, u),
		onPointerOver: Q((e) => {
			(e.pointerType === "mouse" || e.pointerType === "pen") && te(ne(e.target));
		}, d),
		onPointerLeave: Q(() => te(null), f),
		onFocus: Q((e) => {
			let t = ne(e.target);
			U(t && t.matches(":focus-visible") ? t : null);
		}, p),
		onBlur: Q(() => U(null), m),
		children: /* @__PURE__ */ P(R, {
			value: y,
			children: [/* @__PURE__ */ N(li, { target: B ?? H }), /* @__PURE__ */ N(Ai, {
				value: !0,
				children: c
			})]
		})
	});
}
function Fi({ type: e = "button", ...t }) {
	let n = w(Ai) ? "button" : Be;
	return /* @__PURE__ */ N(n, {
		type: e,
		"data-lg-toolbar-item": "",
		...t
	});
}
function Ii(e) {
	return /* @__PURE__ */ N("span", {
		role: "separator",
		"data-lg-toolbar-separator": "",
		...e
	});
}
function Li({ sizing: e = "flexible", ...t }) {
	return /* @__PURE__ */ N("span", {
		"aria-hidden": "true",
		"data-lg-toolbar-spacer": "",
		"data-sizing": e,
		...t
	});
}
// ../../../userdata/providers/antigravity/7be9b928ae8cba283f02640839db79b9ad29c4740201527659e873129d9e1991/antigravity-acp/brain/d689f2c5-3795-4f00-992a-fa85a9936196/scratch/unzoid-liquid-glass/packages/liquid-glass/src/react/tabbar-fold.ts
var Ri = {
	progress: .002,
	speed: .03
}, zi = 250, Bi = 2, Vi = 1e3 / 60, Hi = (e, t, n) => e + (t - e) * n;
function Ui(e, t, n, r, i, a) {
	let o = n[r];
	if (!o || a === 0) return [...e];
	let s = Infinity;
	for (let e = 0; e < n.length; e += 1) {
		let t = n[e].x;
		t < s && (s = t);
	}
	let c = Hi(0, i.x, a), l = Hi(0, t.width - i.width, a), u = i.x + i.width / 2, d = Hi(1, (i.width - 2 * s) / o.width, a);
	return e.map((e) => {
		let t = e.role === "body" ? {
			...e.rect,
			x: c + e.rect.x,
			width: e.rect.width - l
		} : {
			...e.rect,
			x: Hi(e.rect.x + e.rect.width / 2, u, a) - e.rect.width * d / 2,
			width: e.rect.width * d
		}, n = Math.min(t.width, t.height) / 2, [r, i, o, s] = e.radii, f = [
			Math.min(r, n),
			Math.min(i, n),
			Math.min(o, n),
			Math.min(s, n)
		];
		return {
			...e,
			rect: t,
			radii: f
		};
	});
}
function Wi(e, t, n) {
	let r = e.getBoundingClientRect(), i = e.offsetWidth, a = e.offsetHeight, o = r.width / (i || 1) || 1, s = {
		left: r.left,
		top: r.top,
		sx: i / (r.width || 1),
		sy: a / (r.height || 1)
	}, c = e.querySelector("[data-lg-canvas]"), l = n ? void 0 : c?.getBoundingClientRect(), u = e.style.width;
	e.style.width = t;
	let d = e.getBoundingClientRect(), f = l ?? c?.getBoundingClientRect();
	return e.style.width = u, {
		compact: {
			x: (d.left - r.left) / o,
			width: d.width / o
		},
		left: r.left / o,
		scale: o,
		basis: s,
		canvas: {
			x: (f?.left ?? r.left) / o,
			width: (f?.width ?? 0) / o,
			pixels: c?.width ?? 0
		}
	};
}
function Gi(e, t, n, r, i) {
	let a = r * i, o = (e) => Math.round(Math.fround(e * a)) / a, s = o(e), c = o(n.x), l = o(n.x + n.width) - c, u = n.pixels && Math.abs(l * i - n.pixels) < 1.5 ? l * i / n.pixels : 1;
	return {
		start: c + (e - n.x) * u - s,
		travel: o(t) - s
	};
}
function Ki(e) {
	let t = [], n = (e) => String(Math.min(1, Math.max(0, 1 - 2 * e)));
	for (let { icon: r, label: i, start: a, travel: o, drop: s, active: c } of e) {
		let e = (e) => Hi(a, o, e);
		r && t.push({
			element: r,
			frame: (t) => {
				let r = Math.max(0, t);
				return c ? { transform: `translate(${e(t)}px,${s * r}px)` } : {
					transform: `translate(${e(t)}px,0px) scale(${1 - .3 * r})`,
					opacity: n(t)
				};
			}
		}), i && t.push({
			element: i,
			frame: (t) => ({
				transform: `translate(${e(t)}px,0px)`,
				opacity: n(t)
			})
		});
	}
	return t;
}
function qi(e, t) {
	for (let { icon: n, label: r } of t) for (let t of [n, r]) t && (e?.glide(t, null), t.style.transform = t.style.opacity = t.style.willChange = "");
}
function Ji(e, t) {
	let n = e.findIndex((e) => e.at > t);
	if (n < 0) return e.at(-1).progress;
	let r = e[n], i = e[n - 1];
	return i ? Hi(i.progress, r.progress, (t - i.at) / (r.at - i.at)) : r.progress;
}
var Yi = (e) => !!e && !e.error && !re();
function Xi(e, n, r, i) {
	let s = ie(), l = ae(), [u, d] = j(n), p = A(null), m = A(c(Number(n))), _ = A([]), v = A([]), y = u !== n && !!l && Yi(s);
	return V(() => {
		let c = e.current, l = m.current, b = Number(n);
		if (!y || !c || !s) {
			p.current = null, v.current = [], qi(s, _.current), _.current = [], g(l, b), d(n);
			return;
		}
		d(null);
		let { compact: x, left: S, scale: C, basis: w, canvas: T } = Wi(c, i, u === !0), E = window.devicePixelRatio || 1, D = [...c.querySelectorAll("[data-lg-tab]")], O = Math.max(0, D.findIndex((e) => e.dataset.value === r)), k = _.current = D.map((e, t) => {
			let n = be(e, w), r = e.querySelector("[data-lg-tab-icon]"), i = S - (r?.offsetWidth ?? 0) / 2, { start: a, travel: o } = Gi(i + n.x + n.width / 2, i + x.x + x.width / 2, T, C, E);
			return {
				icon: r,
				label: e.querySelector("[data-lg-tab-label]"),
				start: a,
				travel: o,
				drop: (12 + (parseFloat(getComputedStyle(e).rowGap) || 0)) / 2,
				active: t === O
			};
		});
		for (let { icon: e, label: t, start: n } of k) {
			e?.style.setProperty("--_lg-tab-start", `${n}px`);
			for (let n of [e, t]) n && (n.style.willChange = "transform,opacity");
		}
		let A = v.current;
		A.length || A.push({
			frame: 0,
			at: 0,
			progress: l.value
		});
		let j = Ki(k), M = (e) => {
			for (let { element: t, frame: n } of j) s.glide(t, n(e));
		};
		a(l, b, n ? {
			dampingRatio: .9,
			response: .38,
			clamp: !0
		} : {
			dampingRatio: .8,
			response: .42
		});
		let N = A.at(-1), P = Array.from({ length: Bi }, (e, t) => Ji(A, N.at - (Bi - t) * Vi)), F = s.controllers ? o(s, j, [...P, ...f(l)]) : null;
		F || M(A[0].progress);
		let I = !1, L = !1;
		if (p.current = (e, r, i, a, o) => {
			if (F && !I) {
				I = !0;
				let e = a - o * 1e3;
				N.frame === 0 && (N.at = e), F.startAt(e - Bi * Vi + t.latencyMs);
			}
			if (h(l, o), Math.abs(l.value - b) < Ri.progress && Math.abs(l.velocity) < Ri.speed && g(l, b), (F || A.at(-1).progress !== l.value) && A.push({
				frame: s.frameOf(c).next,
				at: a,
				progress: l.value
			}), F) for (; A[1] && a - A[1].at > Bi * Vi;) A.shift();
			let u = l.active || !F && A.length > 1;
			return !u && !L && (L = !0, d(n)), {
				shapes: Ui(e, r, i, O, x, l.value),
				moving: u
			};
		}, s.requestFrame(), F) return F.stop;
		let R = requestAnimationFrame(function e(t) {
			let { shown: n } = s.frameOf(c), r = !1;
			for (; A[1] && (A[1].frame <= n || t - A[1].at > zi);) A.shift(), r = !0;
			r && M(A[0].progress), R = L && A.length <= 1 ? 0 : requestAnimationFrame(e);
		});
		return () => cancelAnimationFrame(R);
	}, [
		y,
		n,
		s,
		e,
		i
	]), {
		folding: y,
		fold: p
	};
}
// ../../../userdata/providers/antigravity/7be9b928ae8cba283f02640839db79b9ad29c4740201527659e873129d9e1991/antigravity-acp/brain/d689f2c5-3795-4f00-992a-fa85a9936196/scratch/unzoid-liquid-glass/packages/liquid-glass/src/react/tabbar.tsx
var Zi = "calc(var(--lg-segment-height,54px) + 2 * var(--lg-segmented-padding,4px))";
function Qi({ material: e = "regular", minimized: t, defaultMinimized: n = !1, onMinimizedChange: r, minimizeOnScroll: i = !1, scrollTarget: a, value: o, defaultValue: s = null, onValueChange: c, children: l, onClick: u, ...d }) {
	let f = A(null), p = X(f, d.ref), [m, h] = le(o, s, (e) => {
		e !== null && c?.(e);
	}), [g, v] = le(t, n, r);
	T(() => {
		if (!i) return;
		let e = a ?? window, t = () => Math.max(0, a?.scrollTop ?? window.scrollY), n = t(), r = () => {
			let e = t();
			e > 0 && Math.abs(e - n) < 12 || (v(e > n && e > 12), n = e);
		};
		return e.addEventListener("scroll", r, { passive: !0 }), () => e.removeEventListener("scroll", r);
	}, [
		i,
		a,
		v
	]);
	let y = _.toArray(l), b, S;
	for (let e = 0; e < y.length; e += 1) {
		let t = y[e];
		if (x(t) && !t.props.disabled && (S ??= t, t.props.value === m)) {
			b = t;
			break;
		}
	}
	let C = b ?? S, w = g && !!C, { folding: E, fold: D } = Xi(f, w, C?.props.value, Zi), O = w && !E, [k, M] = j(w);
	return V(() => {
		if (w) {
			M(!0);
			return;
		}
		if (!k) return;
		let e = f.current?.getAnimations?.().find((e) => "transitionProperty" in e && e.transitionProperty === "width");
		if (!e) {
			M(w);
			return;
		}
		let t = !0, n = () => {
			t && M(w);
		};
		return e.finished.then(n, n), () => {
			t = !1;
		};
	}, [w, k]), /* @__PURE__ */ N(mi, {
		...d,
		ref: p,
		material: e,
		value: w ? C.props.value : m,
		onValueChange: w ? void 0 : h,
		"data-minimizable": i || t !== void 0 || n || void 0,
		"data-minimized": O || void 0,
		"data-expanding": !w && k && !E || void 0,
		onClick: (e) => {
			u?.(e), w && !d.disabled && !e.defaultPrevented && v(!1);
		},
		labelsInGlass: !w && !E && !k && (d.labelsInGlass ?? !0),
		style: {
			"--lg-tab-count": y.length,
			...d.style,
			...O ? { width: Zi } : {}
		},
		fold: D,
		kind: "tabs",
		floating: !0,
		"data-lg-tabbar": "",
		children: O ? [C] : y
	});
}
function $i({ icon: e, label: t, ...n }) {
	return /* @__PURE__ */ P(hi, {
		...n,
		"data-lg-tab": "",
		children: [/* @__PURE__ */ N("span", {
			"data-lg-tab-icon": "",
			"aria-hidden": "true",
			children: e
		}), /* @__PURE__ */ N("span", {
			"data-lg-tab-label": "",
			children: t
		})]
	});
}
// ../../../userdata/providers/antigravity/7be9b928ae8cba283f02640839db79b9ad29c4740201527659e873129d9e1991/antigravity-acp/brain/d689f2c5-3795-4f00-992a-fa85a9936196/scratch/unzoid-liquid-glass/packages/liquid-glass/src/react/select.tsx
var ea = y(null), ta = (e) => {
	let t = w(ea);
	if (!t) throw Error(`${e} must be inside a GlassSelect.`);
	return t;
};
function na({ value: e, defaultValue: t = null, onValueChange: n, open: r, defaultOpen: i, onOpenChange: a, placeholder: o, disabled: s = !1, invalid: c = !1, required: l = !1, name: u, autoComplete: d, form: f, children: p }) {
	let [m, h] = le(e, t, (e) => {
		e !== null && n?.(e);
	}), g = k(() => m === null ? null : ra(p, m) ?? { label: m }, [p, m]), _ = k(() => ({
		value: m,
		choose: h,
		placeholder: o,
		disabled: s,
		invalid: c,
		required: l,
		selected: g
	}), [
		m,
		h,
		o,
		s,
		c,
		l,
		g
	]);
	return /* @__PURE__ */ N($n, {
		open: s && r === void 0 ? !1 : r,
		defaultOpen: !s && i,
		onOpenChange: (e) => {
			s && e || a?.(e);
		},
		children: /* @__PURE__ */ P(ea, {
			value: _,
			children: [p, u !== void 0 && /* @__PURE__ */ N("input", {
				type: "hidden",
				name: u,
				value: m ?? "",
				disabled: s || void 0,
				required: l || void 0,
				autoComplete: d,
				form: f
			})]
		})
	});
}
function ra(e, t) {
	if (e == null || typeof e == "boolean" || typeof e == "string" || typeof e == "number") return;
	if (Array.isArray(e)) {
		for (let n = 0; n < e.length; n += 1) {
			let r = ra(e[n], t);
			if (r !== void 0) return r;
		}
		return;
	}
	if (!x(e)) {
		let n;
		return _.forEach(e, (e) => {
			n === void 0 && (n = ra(e, t));
		}), n;
	}
	if (e.type === ia || e.type === la || e.type === ua) return;
	let n = e.props;
	return e.type === oa && n.value === t ? {
		label: n.children ?? n.textValue ?? t,
		icon: n.icon
	} : ra(n.children, t);
}
function ia({ placeholder: e, size: t = "default", invalid: n, icon: r, tint: i, ref: a, onClick: o, onKeyDown: s, disabled: c, children: l, ...u }) {
	let d = Qn("GlassSelectTrigger"), f = Xn(), p = ta("GlassSelectTrigger"), m = X(d.trigger, a), h = p.value === null, g = c ?? p.disabled, _ = u["aria-invalid"], v = _ !== void 0 && _ !== !1 && _ !== "false", y = n ?? (p.invalid || v), b = h ? r : p.selected?.icon ?? r, x = h ? e ?? p.placeholder : p.selected?.label, S = /* @__PURE__ */ P("span", {
		"data-lg-menu-face": "",
		children: [/* @__PURE__ */ N("span", {
			"data-lg-select-value": "",
			children: l ?? /* @__PURE__ */ P(M, { children: [b !== void 0 && /* @__PURE__ */ N("span", {
				"data-lg-select-icon": "",
				"aria-hidden": "true",
				children: b
			}), /* @__PURE__ */ N("span", {
				"data-lg-select-text": "",
				children: x
			})] })
		}), /* @__PURE__ */ N("svg", {
			"data-lg-select-chevron": "",
			viewBox: "0 0 24 24",
			"aria-hidden": "true",
			children: /* @__PURE__ */ N("path", { d: "M7.5 9.5L12 5L16.5 9.5M7.5 14.5L12 19L16.5 14.5" })
		})]
	});
	return /* @__PURE__ */ P(ze, {
		...u,
		ref: m,
		specular: !1,
		tint: i ?? (y ? "rgb(255 59 48 / 0.1)" : void 0),
		id: d.triggerId,
		role: "combobox",
		"aria-haspopup": "listbox",
		"aria-expanded": d.open,
		"aria-controls": d.open ? d.popupId : void 0,
		"aria-invalid": y || void 0,
		"aria-required": u["aria-required"] ?? (p.required || void 0),
		disabled: g,
		"data-lg-select-trigger": "",
		"data-size": t,
		"data-invalid": y ? "" : void 0,
		"data-disabled": g ? "" : void 0,
		"data-lg-menu-open": d.open ? "" : void 0,
		"data-lg-face-proxied": f ? "" : void 0,
		"data-placeholder": h ? "" : void 0,
		onClick: Q((e) => {
			g || e.defaultPrevented || d.setOpen(!d.open, "selected");
		}, o),
		onKeyDown: Q((e) => {
			g || e.defaultPrevented || d.open || (e.key === "ArrowDown" || e.key === "ArrowUp") && (e.preventDefault(), d.setOpen(!0, "selected"));
		}, s),
		children: [S, f && F(S, f)]
	});
}
function aa({ radius: e = 28, alignItemWithTrigger: t = !0, offset: n, ...r }) {
	return /* @__PURE__ */ N(br, {
		"data-lg-select-popup": "",
		"data-align-trigger": t ? "true" : "false",
		...r,
		offset: n ?? (t ? 0 : 6),
		radius: e,
		role: "listbox",
		alignItem: t,
		keepTrigger: !t
	});
}
function oa({ value: e, disabled: t = !1, textValue: n, icon: r, description: i, children: a, onClick: o, onKeyDown: s, ref: c, ...l }) {
	let u = Qn("GlassSelectOption"), d = He(t, "row"), f = ta("GlassSelectOption"), p = f.value === e;
	return /* @__PURE__ */ P("div", {
		...l,
		ref: c,
		role: "option",
		tabIndex: -1,
		"aria-selected": p,
		"aria-disabled": t || void 0,
		"data-lg-menu-item": "",
		"data-lg-select-option": "",
		onPointerDown: (e) => {
			l.onPointerDown?.(e), d(e);
		},
		"data-lg-label": n ?? (typeof a == "string" ? a : void 0),
		onClick: Q((n) => {
			t || n.defaultPrevented || (f.choose(e), u.closeAll());
		}, t ? void 0 : o),
		onKeyDown: Q((e) => {
			e.defaultPrevented || e.key !== "Enter" && e.key !== " " || (e.preventDefault(), e.currentTarget.click());
		}, t ? void 0 : s),
		children: [
			r !== void 0 && /* @__PURE__ */ N("span", {
				"data-lg-menu-icon": "",
				"aria-hidden": "true",
				children: r
			}),
			/* @__PURE__ */ P("span", {
				"data-lg-menu-label": "",
				children: [/* @__PURE__ */ N("span", {
					"data-lg-select-option-title": "",
					children: a
				}), i != null && /* @__PURE__ */ N("span", {
					"data-lg-menu-subtitle": "",
					children: i
				})]
			}),
			/* @__PURE__ */ N("svg", {
				"data-lg-select-check": "",
				viewBox: "0 0 24 24",
				"aria-hidden": "true",
				children: p && /* @__PURE__ */ N("path", { d: "M5 13L9.5 17.5L19 7" })
			})
		]
	});
}
var sa = y(void 0);
function ca(e) {
	let t = E();
	return /* @__PURE__ */ N(sa, {
		value: t,
		children: /* @__PURE__ */ N("div", {
			role: "group",
			"aria-labelledby": t,
			"data-lg-select-group": "",
			...e
		})
	});
}
function la(e) {
	let t = w(sa);
	return /* @__PURE__ */ N("div", {
		id: t,
		role: "presentation",
		"data-lg-menu-heading": "",
		"data-lg-select-label": "",
		...e
	});
}
var ua = Er, da = (e) => e * e * (3 - 2 * e), fa = (e) => .5 - Math.sin(Math.asin(1 - 2 * e) / 3), pa = (e) => Math.max(0, Math.min(1, e)), ma = (e) => (e % 360 + 360) % 360;
function ha(e, t, n) {
	let r = (r) => {
		let i = (r + e / 60) % 6;
		return n - n * t * da(Math.max(0, Math.min(i, 4 - i, 1)));
	};
	return [
		r(5),
		r(3),
		r(1)
	];
}
var ga = /^#?([\da-f]{6})$/i;
function _a(e) {
	let t = ga.exec(e);
	if (!t?.[1]) return;
	let n = Number.parseInt(t[1], 16), r = (n >> 16 & 255) / 255, i = (n >> 8 & 255) / 255, a = (n & 255) / 255, o = Math.max(r, i, a), s = o - Math.min(r, i, a), c = 0;
	s && (c = o === r ? ((i - a) / s + 6) % 6 : o === i ? (a - r) / s + 2 : (r - i) / s + 4);
	let l = Math.floor(c);
	return {
		h: (l + fa(c - l)) * 60,
		s: o ? s / o : 0,
		v: o
	};
}
function va({ h: e, s: t, v: n }) {
	return `#${ha(e, t, n).map((e) => Math.round(e * 255).toString(16).padStart(2, "0")).join("")}`;
}
var ya = 16, ba = /* @__PURE__ */ new Map();
function xa(e) {
	let t = ba.get(e);
	if (t) return t;
	if (ba.size >= ya) {
		let e = ba.entries().next().value;
		e && (ba.delete(e[0]), e[1].then((e) => URL.revokeObjectURL(e), () => void 0));
	}
	return t = new Promise((t, n) => {
		let r = document.createElement("canvas");
		r.width = r.height = e;
		let i = r.getContext("2d");
		if (!i) return n(/* @__PURE__ */ Error("Canvas 2D is unavailable."));
		let a = i.createImageData(e, e), o = e / 2, s = 1, c = a.data, l = 180 / Math.PI;
		for (let t = 0; t < e; t += 1) {
			let n = t + .5 - o, r = t * e;
			for (let t = 0; t < e; t += 1) {
				let e = t + .5 - o, i = Math.hypot(e, n), a = pa(o - i + .5);
				if (!a) continue;
				let u = ma(Math.atan2(n, e) * l) / 60, d = i < o ? i / o : 1, f = (5 + u) % 6, p = (3 + u) % 6, m = (1 + u) % 6, h = 1 - d * da(Math.max(0, Math.min(f, 4 - f, 1))), g = 1 - d * da(Math.max(0, Math.min(p, 4 - p, 1))), _ = 1 - d * da(Math.max(0, Math.min(m, 4 - m, 1))), v = (r + t) * 4;
				s = s * 16807 % 2147483647, c[v] = h * 255 + (s / 2147483647 - .5), s = s * 16807 % 2147483647, c[v + 1] = g * 255 + (s / 2147483647 - .5), s = s * 16807 % 2147483647, c[v + 2] = _ * 255 + (s / 2147483647 - .5), c[v + 3] = a * 255;
			}
		}
		i.putImageData(a, 0, 0), r.toBlob((e) => e ? t(URL.createObjectURL(e)) : n(/* @__PURE__ */ Error("Wheel encoding failed.")));
	}), t.catch(() => ba.delete(e)), ba.set(e, t), t;
}
var Sa = 14, Ca = 60, wa = 12, Ta = 1.1, Ea = {
	dampingRatio: .62,
	response: .3
}, Da = {
	dampingRatio: 1,
	response: .22
};
function Oa({ value: e, defaultValue: t = "#007aff", onValueChange: n, onValueCommit: r, size: o = 240, name: s, disabled: l = !1, appearance: u, specular: d, "aria-label": f = "Color", style: p, ref: m, ..._ }) {
	let v = ae(), y = ie(), [b, x] = j(() => _a(e ?? t) ?? {
		h: 211,
		s: 1,
		v: 1
	}), S = va(b), [C, w] = j(e);
	if (e !== C) {
		w(e);
		let t = e === void 0 ? void 0 : _a(e);
		t && va(t) !== S && x({
			h: t.s && t.v ? t.h : b.h,
			s: t.v ? t.s : b.s,
			v: t.v
		});
	}
	let E = A(b);
	V(() => {
		E.current = b;
	}, [b]);
	let [D, O] = j(null), [M, F] = j(), { ref: I, surface: L, element: R } = oe({
		body: !1,
		material: "clear",
		appearance: u,
		specular: d,
		lensHeight: Ca * Ta,
		overhang: 49,
		radius: void 0,
		smoothing: void 0,
		tint: void 0,
		labelsInGlass: void 0,
		bleed: void 0,
		floating: void 0
	});
	T(() => {
		let e = !0, t = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
		return xa(Math.round(o * t)).then((t) => e && F(t), () => void 0), () => {
			e = !1;
		};
	}, [o]);
	let z = A(c()), ee = A(c()), B = A(null), H = A(null), U = A({
		transform: void 0,
		knobOpacity: "",
		pointOpacity: ""
	}), ne = D === null ? 0 : D === "touch" ? Ta : 1, W = A(null), G = A(null), K = de(L, "lens", (e, t) => {
		let n = z.current, r = ee.current;
		re() ? (g(n, ne), g(r, 0)) : (n.target !== ne && a(n, ne, ne ? Ea : Da), !ne && r.target !== 0 && a(r, 0, Ea));
		let i = h(n, t), s = h(r, t) || i, c = Math.max(0, n.value), l = Math.min(1, c), u = E.current.h * Math.PI / 180, d = o / 2 + Math.cos(u) * E.current.s * (o / 2), f = o / 2 + Math.sin(u) * E.current.s * (o / 2), p = y?.controllers ? `translate3d(${d}px,${f}px,0)` : void 0, m = y?.controllers && i ? Ie(`${ne}:${p}`, () => Fe([n], () => Math.min(1, Math.max(0, n.value)))) : void 0, _ = String(1 - Math.min(1, l * 3)), b = String(Math.min(1, Math.max(0, l * 2 - 1)));
		if (W.current && (m || p !== U.current.transform || _ !== U.current.knobOpacity) && (U.current.knobOpacity = _, $(y, W.current, {
			transform: p,
			opacity: _
		}, m?.plan((e) => ({
			transform: p,
			opacity: String(1 - Math.min(1, e.value * 3))
		})))), G.current && (m || p !== U.current.transform || b !== U.current.pointOpacity) && (U.current.pointOpacity = b, $(y, G.current, {
			transform: p,
			opacity: b
		}, m?.plan((e) => ({
			transform: p,
			opacity: String(Math.min(1, Math.max(0, e.value * 2 - 1)))
		})))), U.current.transform = p, c < .004 || !v) return {
			shapes: [],
			moving: s
		};
		let x = Sa + 46 * c, S = ee.current.value * l, C = Math.cos(u) * S, w = Math.sin(u) * S, T = x + Math.abs(C), D = x + Math.abs(w), O = {
			x: d + (C - T) / 2,
			y: f + (w - D) / 2,
			width: T,
			height: D
		}, k = Math.min(T, D) / 2;
		return {
			shapes: [{
				role: "thumb",
				rect: O,
				radii: [
					k,
					k,
					k,
					k
				],
				lift: l,
				magnify: 1,
				alpha: Math.min(1, c * 4),
				merge: 0,
				tint: null,
				light: 0
			}],
			moving: s
		};
	}, "still");
	V(() => {
		l && (B.current = null, H.current = null, O(null));
	}, [l]), V(() => {
		K();
	}, [
		K,
		ne,
		b.h,
		b.s
	]);
	let q = (e) => {
		let t = E.current;
		if (e.h === t.h && e.s === t.s && e.v === t.v) return;
		let r = va(t);
		E.current = e, x(e);
		let i = va(e);
		i !== r && n?.(i);
	}, se = () => r?.(va(E.current)), ce = ({ x: e, y: t }) => {
		if (l || o <= 0) return;
		let n = o / 2, r = e - n, s = t - n, c = Math.hypot(r, s), u = Math.max(0, c - n);
		a(ee.current, i(u, wa), Ea), K(), q({
			h: ma(Math.atan2(s, r) * 180 / Math.PI),
			s: pa(c / n),
			v: 1
		});
	}, J = (e, t = !1) => {
		let n = t ? null : H.current;
		if (!n) {
			let t = e.currentTarget.getBoundingClientRect();
			if (!t.width) return;
			n = {
				left: t.left,
				top: t.top,
				width: t.width
			}, H.current = n;
		}
		ce({
			x: (e.clientX - n.left) * o / n.width,
			y: (e.clientY - n.top) * o / n.width
		});
	}, Y = we(y, R, {
		down(e) {
			return l || B.current !== null || !R ? !1 : (R.focus({
				preventScroll: !0,
				focusVisible: !1
			}), O("touch"), ce(e), !0);
		},
		move: ce,
		up(e) {
			O(null), e && se();
		}
	}, !l), X = (e) => {
		B.current === e.pointerId && (B.current = null, H.current = null, e.currentTarget.hasPointerCapture(e.pointerId) && e.currentTarget.releasePointerCapture(e.pointerId), O(null), se());
	}, le = (e) => {
		let t = e.shiftKey ? 10 : 1, { h: n, s: r } = E.current, i = e.key === "ArrowRight" ? {
			h: ma(n + t),
			s: r,
			v: 1
		} : e.key === "ArrowLeft" ? {
			h: ma(n - t),
			s: r,
			v: 1
		} : e.key === "ArrowUp" ? {
			h: n,
			s: pa(r + t / 100),
			v: 1
		} : e.key === "ArrowDown" ? {
			h: n,
			s: pa(r - t / 100),
			v: 1
		} : void 0;
		i && (e.preventDefault(), D === null && O("key"), q(i));
	}, ue = b.h * Math.PI / 180, fe = y?.controllers ? {
		left: 0,
		top: 0
	} : {
		left: `${50 + Math.cos(ue) * b.s * 50}%`,
		top: `${50 + Math.sin(ue) * b.s * 50}%`
	}, pe = k(() => M ? {
		backgroundImage: `url("${M}")`,
		backgroundSize: "100% 100%"
	} : {}, [M]);
	return /* @__PURE__ */ P("div", {
		..._,
		ref: m,
		"data-lg-color-picker": "",
		"data-disabled": l || void 0,
		style: {
			...p,
			"--lg-color-wheel-size": `${o}px`,
			"--lg-color": S
		},
		children: [
			/* @__PURE__ */ N("div", {
				"data-lg-color-wheel-colors": "",
				"aria-hidden": "true",
				style: pe
			}),
			/* @__PURE__ */ P("div", {
				ref: I,
				"data-lg-color-wheel": "",
				role: "slider",
				tabIndex: l ? -1 : 0,
				"aria-label": f,
				"aria-roledescription": "color wheel",
				"aria-valuemin": 0,
				"aria-valuemax": 360,
				"aria-valuenow": Math.round(b.h),
				"aria-valuetext": `${S}, hue ${Math.round(b.h)} degrees, saturation ${Math.round(b.s * 100)} percent`,
				"aria-disabled": l || void 0,
				onPointerDown: (e) => {
					l || e.button !== 0 || B.current !== null || Y && e.pointerType === "touch" || (B.current = e.pointerId, e.preventDefault(), e.currentTarget.focus({
						preventScroll: !0,
						focusVisible: !1
					}), te(e.currentTarget, e.pointerId), O(e.pointerType === "touch" ? "touch" : "pointer"), J(e, !0));
				},
				onPointerMove: (e) => {
					!l && B.current === e.pointerId && J(e);
				},
				onPointerUp: X,
				onPointerCancel: X,
				onLostPointerCapture: X,
				onKeyDown: l ? void 0 : le,
				onKeyUp: () => {
					D === "key" && (O(null), se());
				},
				onBlur: () => {
					D === "key" && O(null);
				},
				children: [/* @__PURE__ */ N("span", {
					ref: W,
					"data-lg-color-knob": "",
					style: fe,
					"aria-hidden": "true"
				}), /* @__PURE__ */ N("span", {
					ref: G,
					"data-lg-color-point": "",
					style: {
						...fe,
						opacity: 0
					},
					"aria-hidden": "true"
				})]
			}),
			s !== void 0 && /* @__PURE__ */ N("input", {
				type: "hidden",
				name: s,
				value: S,
				disabled: l
			})
		]
	});
}
export { Ur as GlassActionSheet, Jr as GlassActionSheetAction, Kr as GlassActionSheetDescription, qr as GlassActionSheetPopup, Gr as GlassActionSheetTitle, Wr as GlassActionSheetTrigger, ze as GlassButton, Xt as GlassCallout, Oa as GlassColorPicker, si as GlassComposer, er as GlassContextMenu, ar as GlassContextMenuTrigger, xn as GlassDialog, On as GlassDialogAction, Dn as GlassDialogActions, kn as GlassDialogClose, En as GlassDialogDescription, Cn as GlassDialogPopup, Tn as GlassDialogTitle, Sn as GlassDialogTrigger, Qe as GlassGroup, li as GlassHighlight, $n as GlassMenu, wr as GlassMenuActions, Tr as GlassMenuHeading, Cr as GlassMenuItem, vr as GlassMenuPopup, Er as GlassMenuSeparator, Dr as GlassMenuSubmenu, kr as GlassMenuSubmenuPopup, Or as GlassMenuSubmenuTrigger, tr as GlassMenuTrigger, tt as GlassMorph, ci as GlassNotice, rt as GlassPageControl, Lr as GlassPopover, zr as GlassPopoverClose, Vr as GlassPopoverPopup, Br as GlassPopoverTitle, Rr as GlassPopoverTrigger, je as GlassScene, oi as GlassSearchField, mi as GlassSegmented, hi as GlassSegmentedItem, na as GlassSelect, ca as GlassSelectGroup, la as GlassSelectLabel, oa as GlassSelectOption, aa as GlassSelectPopup, ua as GlassSelectSeparator, ia as GlassSelectTrigger, wi as GlassSlider, Ge as GlassSurface, Ci as GlassSwitch, $i as GlassTab, Qi as GlassTabBar, Pi as GlassToolbar, Fi as GlassToolbarButton, Ii as GlassToolbarSeparator, Li as GlassToolbarSpacer, ke as preloadGlassEngine, ie as useGlassScene, oe as useGlassSurface, G as useGlassSurfaceContext, K as useGlassTelemetry, J as useGlassTone, W as useHasGlassScene };
