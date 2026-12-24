"use client";
import { Children as e, cloneElement as t, createContext as n, createElement as r, useContext as i, useEffect as a, useLayoutEffect as o, useRef as s, useState as c, useSyncExternalStore as l } from "react";
import { C as u, S as d, _ as f, a as p, b as m, c as h, d as g, f as _, g as v, h as y, i as b, l as x, m as S, n as C, o as w, p as T, r as E, s as D, t as O, u as ee, v as te, x as k, y as A } from "./engine-BdOUkh8E.js";
import { Fragment as ne, jsx as j, jsxs as M } from "react/jsx-runtime";
import { createPortal as re } from "react-dom";
// src/controls/pieces.ts
var ie = /* @__PURE__ */ new WeakMap();
function ae(e, t) {
	let n = t.closest("[data-lg-surface]"), r = n ? e.surfaceOf(n) : void 0;
	if (r && n !== t) {
		let e = ie.get(r)?.().find(({ elements: e, bar: n }) => e.some((e) => e === t || n && e.contains(t)));
		if (e) return {
			faces: e.elements,
			pad: e.pad ?? 0,
			surface: r
		};
	}
	return {
		faces: [t],
		pad: 0,
		surface: n === t ? r : void 0
	};
}
function N(e) {
	let t = e.map((e) => e.getBoundingClientRect()), n = Math.min(...t.map((e) => e.left)), r = Math.min(...t.map((e) => e.top));
	return {
		x: n,
		y: r,
		width: Math.max(...t.map((e) => e.right)) - n,
		height: Math.max(...t.map((e) => e.bottom)) - r
	};
}
function oe({ faces: e, pad: t }) {
	let { x: n, y: r, width: i, height: a } = N(e);
	return {
		x: n - t,
		y: r - t,
		width: i + 2 * t,
		height: a + 2 * t
	};
}
function se(e, t, n) {
	ie.set(e, t), e.look = (r) => ce(e, r, t(), n);
}
function ce(e, t, n, r) {
	let i = [], a = 1e400;
	for (let { elements: r, radius: o, pad: s = 0 } of n) {
		if (r.some((t) => e.away.has(t))) continue;
		let n = N(r), c = n.width / t.scaleX + 2 * s, l = n.height / t.scaleY + 2 * s;
		if (!(c > 0 && l > 0)) continue;
		a = Math.min(a, c, l);
		let u = {
			x: (n.x - t.x) / t.scaleX - s,
			y: (n.y - t.y) / t.scaleY - s,
			width: c,
			height: l
		};
		i.push(...b(u, o ?? E(r[0])));
	}
	if (i.length === 0) return null;
	let o = e.recipe(a, devicePixelRatio), s = e.recipe(Math.min(t.width, t.height), devicePixelRatio), c = h(s) + 16;
	return {
		recipe: o,
		melt: r,
		shapes: Float32Array.from(i),
		box: {
			x: -c,
			y: -c,
			width: t.width + 2 * c,
			height: t.height + 2 * c
		}
	};
}
// src/react/base.tsx
var le = n({});
function ue({ material: e, appearance: t, backdrop: n, children: r }) {
	let a = i(le);
	o(() => {
		n !== void 0 && (O().backdrop = n);
	}, [n]);
	let s = {
		material: e ?? a.material,
		appearance: t ?? a.appearance
	};
	return /* @__PURE__ */ j(le, {
		value: s,
		children: r
	});
}
var de = n(null);
function P(e, t, n, r = () => !0) {
	let a = s(null), c = i(le), { radius: l, tint: u } = t, d = t.material ?? c.material, f = t.appearance ?? c.appearance, p = s(t);
	return p.current = {
		radius: l,
		tint: u,
		material: d,
		appearance: f
	}, o(() => {
		if (!r()) return;
		let t = O(), i = t.add(e.current, p.current);
		a.current = i;
		let o = n?.(i);
		return () => {
			o?.(), t.remove(i), a.current = null;
		};
	}, []), o(() => {
		a.current && a.current.options !== p.current && (a.current.options = p.current, O().invalidate());
	}, [
		String(l),
		u,
		d,
		f
	]), a;
}
function F({ surface: e, children: t }) {
	return /* @__PURE__ */ j(de, {
		value: e,
		children: /* @__PURE__ */ j(et, {
			value: null,
			children: t
		})
	});
}
var et = n(null);
function tt(e, { interactive: t, ...n }, r) {
	let a = i(et), s = () => a !== null && e.current.closest("[data-lg-group]") !== null, l = R(n.radius), u = (e) => () => (r?.(e) ?? [{ elements: [e] }]).map((e) => ({
		...e,
		radius: l.current
	})), d = P(e, n, (e) => r ? se(e, u(e.host), 0) : void 0, () => !s());
	o(() => {
		if (!a || !s()) return;
		let t = u(e.current);
		return a.pieces.add(t), O().invalidate(), () => {
			a.pieces.delete(t), O().invalidate();
		};
	}, [a]);
	let [f] = c(() => {
		let t = { get current() {
			return d.current ?? a?.surface.current ?? null;
		} }, n;
		return {
			surface: t,
			light: (r) => {
				let i = t.current;
				if (i) {
					if (!r || i === d.current) n = void 0, i.glow = r;
					else {
						if (!n) {
							let [t, r] = [e.current, i.host].map((e) => e.getBoundingClientRect());
							n = {
								x: t.x - r.x,
								y: t.y - r.y
							};
						}
						i.glow = {
							...r,
							fill: 0,
							x: r.x + n.x,
							y: r.y + n.y
						};
					}
				}
			}
		};
	});
	return o(() => t ? g(O(), e.current, f.light) : void 0, [t]), f;
}
function nt(e, t) {
	let n = {
		...e,
		...t
	};
	for (let [r, i] of Object.entries(t)) {
		let t = e[r];
		t !== void 0 && (i === void 0 ? n[r] = t : r === "className" ? n[r] = `${t} ${i}` : r === "style" ? n[r] = {
			...t,
			...i
		} : r === "ref" ? n[r] = I(t, i) : /^on[A-Z]/.test(r) && typeof i == "function" && typeof t == "function" && (n[r] = (...e) => {
			i(...e), t(...e);
		}));
	}
	return n;
}
function I(...e) {
	return (t) => {
		let n = e.map((e) => typeof e == "function" ? e(t) ?? (() => void e(null)) : (e && (e.current = t), () => {
			e && (e.current = null);
		}));
		return () => {
			for (let e of n) e();
		};
	};
}
function L(e, n, i) {
	if (!n) return r(e, i);
	let a = n.props, { children: o } = i, s = nt(i, a);
	return t(n, o === void 0 ? s : {
		...s,
		children: o
	});
}
function R(e) {
	let t = s(e);
	return o(() => {
		t.current = e;
	}), t;
}
// src/react/blur.tsx
var rt = "minmax(0, 1fr) / minmax(0, 1fr)", it = [
	"top",
	"right",
	"bottom",
	"left"
], at = [
	[1 / 16, 100],
	[1 / 8, 82],
	[.25, 66],
	[.5, 50],
	[1, 36]
], ot = Array.from({ length: 9 }, (e, t) => {
	let n = t / 8;
	return [n, n * n * (3 - 2 * n)];
}), st = (e, t) => `rgb(0 0 0 / ${e.toFixed(3)}) ${t}`, ct = (e, t) => {
	let n = ot.map(([e, n]) => st(1 - n, `${(e * t).toFixed(1)}%`));
	return `linear-gradient(to ${{
		top: "bottom",
		bottom: "top",
		left: "right",
		right: "left"
	}[e]}, ${n.join()})`;
}, lt = (e) => typeof e == "number" ? `${e}px` : e;
function ut(e, t, n) {
	let r = (e, r, i) => {
		let a = (e, r) => ot.map(([i, a]) => {
			let o = (t + i * (n - t)).toFixed(3);
			return st(a, `calc(${r}${lt(e)} * ${o})`);
		});
		return !r && !i ? [] : [`linear-gradient(to ${e}, ${[...r ? a(r, "") : [], ...i ? a(i, "100% - ").reverse() : []].join()})`];
	}, i = [...r("bottom", e.top, e.bottom), ...r("right", e.left, e.right)].join();
	return i ? {
		maskImage: i,
		WebkitMaskImage: i,
		maskComposite: "intersect",
		WebkitMaskComposite: "source-in"
	} : {};
}
function dt({ top: e, right: t, bottom: n, left: r, max: i = 64, page: a = !1, children: o, style: s, ...c }) {
	let l = {
		top: e,
		right: t,
		bottom: n,
		left: r
	}, u = it.map((e) => {
		let t = l[e];
		return t ? /* @__PURE__ */ j("div", {
			"aria-hidden": "true",
			"data-lg-blur": `${e} ${i}`,
			...a && c,
			style: {
				...function(e, t, n) {
					let r = e === "top" || e === "bottom";
					return {
						position: n ? "fixed" : "absolute",
						pointerEvents: "none",
						[e]: 0,
						...r ? {
							left: 0,
							right: 0,
							height: t
						} : {
							top: 0,
							bottom: 0,
							width: t
						}
					};
				}(e, t, a),
				...a && s
			},
			children: at.map(([t, n]) => {
				let r = `blur(${i * t}px)`, a = ct(e, n);
				return /* @__PURE__ */ j("div", { style: {
					position: "absolute",
					inset: 0,
					backdropFilter: r,
					WebkitBackdropFilter: r,
					maskImage: a,
					WebkitMaskImage: a
				} }, t);
			})
		}, e) : null;
	});
	return a ? u : /* @__PURE__ */ M("div", {
		...c,
		style: {
			position: "relative",
			...s,
			...ut(l, 0, .5)
		},
		children: [/* @__PURE__ */ j("div", {
			style: {
				display: "grid",
				gridTemplate: rt,
				height: "100%",
				...ut(l, .1, .85)
			},
			children: o
		}), u]
	});
}
// src/motion/lens.ts
var en = {
	up: {
		size: [.27, .625],
		impulse: .032
	},
	down: {
		size: [.5, .7],
		impulse: .016
	}
}, tn = {
	size: [.25, 1],
	impulse: 0
}, nn = {
	knob: en,
	thumb: en,
	lens: {
		up: tn,
		down: tn
	}
}, rn = [.4, 1], an = .22, z = class {
	surface;
	size = new A(0, [.25, 1]);
	glass = new A(0, [.25, 1]);
	#e = new v();
	#t;
	#n;
	#r;
	#i = document.createElement("span");
	#a = {
		x: 0,
		y: 0
	};
	#o = [0, 0];
	#s = [0, 0];
	#c = !1;
	#l = 0;
	#u = "";
	constructor(e, t) {
		this.#n = e, this.#t = t, this.#i.setAttribute("data-lg-lens", ""), t.control.append(this.#i), this.surface = e.add(this.#i, {}, !0), this.surface.look = (e) => this.#p(e.width, e.height), this.#r = e.drive(t.pill), t.material !== "lens" && e.roles.set(t.pill, { content: this.surface.id });
	}
	get lifted() {
		return this.#c || this.glass.value > 0;
	}
	lift() {
		this.#c = !0, this.#l = 0;
		let { size: e, impulse: t } = nn[this.#t.material].up;
		this.size.to(1, e, t), this.glass.to(1, e, t);
	}
	lower() {
		this.#c = !1;
	}
	place(e, t, n) {
		this.#a = e, this.#o = t, this.#s = n;
	}
	step(e) {
		if (this.#l += e, !this.#c && this.size.target === 1 && this.#l >= an) {
			let { size: e, impulse: t } = nn[this.#t.material].down;
			this.size.to(0, e, t), this.glass.to(0, rn);
		}
		let t = this.glass.value > 0 || this.glass.target > 0, n = [this.size.step(e), this.glass.step(e, .002)].includes(!0);
		if (t) {
			this.#e.step(e) && (n = !0);
			let [t, r] = this.size.target === 1 ? this.#s : this.#o, i = {
				x: this.#a.x + this.#e.x.value,
				y: this.#a.y + this.#e.y.value
			};
			this.#e.follow(i, t, r, this.#c, e);
		}
		return this.#t.control.toggleAttribute("data-lg-lifted", this.glass.value > .5), this.#f(), n || this.size.target === 1;
	}
	#d() {
		let e = this.size.value, { scaleX: t, scaleY: n, x: r, y: i } = this.#e, a = d(this.#o[0], this.#s[0], e) * t.value, o = d(this.#o[1], this.#s[1], e) * n.value;
		return {
			x: this.#a.x + r.value * t.value - a / 2,
			y: this.#a.y + i.value * n.value - o / 2,
			width: a,
			height: o
		};
	}
	#f() {
		let { pill: e } = this.#t, [t, n] = this.#o, r = `${t}px ${n}px`;
		r !== this.#u && (this.#u = r, e.style.width = `${t}px`, e.style.height = `${n}px`, this.#n.invalidate());
		let i = this.#d(), [a, o] = [i.width / (t || 1), i.height / (n || 1)];
		e.style.transform = a === 1 && o === 1 ? `translate(${i.x}px, ${i.y}px)` : `translate(${i.x}px, ${i.y}px) scale(${a}, ${o})`, e.style.opacity = String(1 - k(this.glass.value));
	}
	#p(e, t) {
		let n = k(this.glass.value);
		if (n === 0) return null;
		let { margin: r = 32, material: i } = this.#t, a = this.#d(), o = Math.min(a.width, a.height), s = x(i, {
			side: o,
			dark: this.surface.darkness > .5,
			pixelRatio: devicePixelRatio
		});
		return {
			recipe: D(w[i], s, n),
			box: {
				x: -r,
				y: -r,
				width: e + 2 * r,
				height: t + 2 * r
			},
			shapes: Float32Array.from(b(a, "capsule"))
		};
	}
	remove() {
		this.#r(), this.#n.roles.delete(this.#t.pill), this.#n.remove(this.surface), this.#i.remove();
	}
}, on = {
	rest: [28, 28],
	lifted: [48, 48]
}, sn = 24, cn = class {
	#e;
	#t;
	#n;
	#r;
	#i;
	#a;
	constructor(e, t, n, r) {
		this.#e = e, this.#t = t, this.#r = new A(n.x, [.4, 1]), this.#i = new A(n.y, [.4, 1]), this.#n = new z(e, {
			material: "thumb",
			control: t.control,
			pill: t.pill
		});
		let i = {
			x: 0,
			y: 0
		}, a = ({ x: e, y: n }) => {
			let { offsetWidth: a, offsetHeight: o } = t.control;
			r.change({
				x: k((e + i.x) / a),
				y: k((n + i.y) / o)
			});
		};
		this.#a = T(t.control, {
			down: (e) => {
				if (t.control.matches("[data-disabled]")) return !1;
				let n = this.#r.value * t.control.offsetWidth - e.x, r = this.#i.value * t.control.offsetHeight - e.y, o = Math.hypot(n, r) <= sn;
				i = o ? {
					x: n,
					y: r
				} : {
					x: 0,
					y: 0
				}, this.#n.lift(), o || a(e), this.layout();
			},
			move: a,
			up: () => {
				this.#n.lower(), r.commit(), this.layout();
			}
		}), this.#o(0);
	}
	set({ x: e, y: t }) {
		(e !== this.#r.target || t !== this.#i.target) && (this.#r.to(e), this.#i.to(t), this.layout());
	}
	layout() {
		this.#e.animate(this.#o);
	}
	#o = (e) => {
		let { offsetWidth: t, offsetHeight: n } = this.#t.control, r = [this.#r.step(e, 1e-4), this.#i.step(e, 1e-4)].includes(!0), i = {
			x: this.#r.value * t,
			y: this.#i.value * n
		};
		return this.#n.place(i, on.rest, on.lifted), this.#n.step(e) || r;
	};
	remove() {
		this.#a(), this.#n.remove();
	}
}, ln = [24, 16], un = 4, dn = class {
	#e;
	#t;
	#n;
	#r = new A(0, [.4, .85]);
	#i = new A(0, [.25, 1]);
	#a;
	#o = [];
	#s = 0;
	#c = 2;
	#l = !1;
	#u = -1;
	#d;
	constructor(e, t, n) {
		this.#e = e, this.#t = t, this.#n = new z(e, {
			material: "lens",
			control: t.control,
			pill: t.pill
		});
		let r = 0, i = -1, a = !1, o = (e) => {
			for (let [t, { element: n }] of this.#o.entries()) n.toggleAttribute("data-pressed", t === e);
		};
		this.#a = T(t.control, {
			down: ({ x: e }) => {
				if (i = this.#f(e), this.#o[i]?.element.matches(":disabled")) return !1;
				r = e, i === this.#u ? (this.#d = i, a = !1, this.#n.lift(), this.#_()) : o(i);
			},
			move: ({ x: e, y: n }, s) => {
				if (this.#d === void 0) {
					i = Math.max(-e, e - t.control.offsetWidth, -n, n - this.#s) > 70 ? -1 : this.#f(e), o(i);
					return;
				}
				Math.abs(e - r) >= un && (a = !0), this.#d = this.#f(this.#p(this.#u) + e - r);
				let c = this.#p(this.#d), l = this.#p(this.#u) + e - r, u = this.#d === 0 ? c : -1e400, d = this.#d === this.#o.length - 1 ? c : 1e400, f = Math.min(d, Math.max(u, l));
				this.#r.to(f + m(l - f, S(s)), [.2, .85]), this.#i.to(this.#m(this.#d)), this.#_();
			},
			up: (e, t) => {
				let r = this.#d !== void 0, s = t ? this.#u : this.#d ?? i;
				if (this.#d = void 0, o(-1), s < 0) return;
				let c = s !== this.#u;
				!r && c && this.#n.lift(), this.select(s), this.#n.lower(), (c || !(t || a)) && n(s);
			}
		});
	}
	#f(e) {
		let t = this.#o.length - 1, n = this.#o.findIndex(({ left: t, width: n }) => e < t + n);
		return n < 0 ? t : n;
	}
	#p(e) {
		let t = this.#o[e];
		return t ? t.left + t.width / 2 : 0;
	}
	#m(e) {
		return Math.max(0, (this.#o[e]?.width ?? 0) - 2 * this.#c);
	}
	select(e) {
		let t = this.#u < 0;
		(e !== this.#u || this.#n.lifted || this.#r.target !== this.#p(e)) && (this.#u = e, this.#d === void 0 && (this.#r.to(this.#p(e), [.4, .85]), this.#i.to(this.#m(e)), t && (this.#r.jump(this.#r.target), this.#i.jump(this.#i.target)), this.#_()));
	}
	layout(e) {
		let { control: t } = this.#t;
		this.#s = t.offsetHeight, this.#l = t.dataset.lgSegmented === "glass", this.#c = this.#s / (this.#l ? 12 : 16), this.#h(), this.#o = e.map((e) => ({
			element: e,
			left: e.offsetLeft,
			width: e.offsetWidth
		}));
		for (let t of e) this.#e.roles.set(t, { content: this.#n.surface.id });
		this.#d !== void 0 || this.#u < 0 || (this.#r.jump(this.#p(this.#u)), this.#i.jump(this.#m(this.#u)), this.#_());
	}
	#h() {
		for (let { element: e } of this.#o) this.#e.roles.delete(e);
	}
	#g = (e) => {
		let t = [this.#r.step(e, .01), this.#i.step(e, .01)].includes(!0), n = this.#i.value, r = this.#s - 2 * this.#c, i = this.#s / (this.#l ? 48 : 32);
		return this.#n.place({
			x: this.#r.value,
			y: this.#s / 2
		}, [n, r], [n + ln[0] * i, r + ln[1] * i]), this.#n.step(e) || t;
	};
	#_() {
		this.#e.animate(this.#g);
	}
	remove() {
		this.#a(), this.#h(), this.#n.remove();
	}
}, B = {
	rest: [37, 24],
	lifted: [57.35, 37.2]
}, er = 24, tr = .099, nr = (e, t) => t > 0 ? Math.min(1, Math.round(k(e) / t) * t) : k(e);
function rr(e, t) {
	if (t <= 0 || e <= 0 || e >= 1) return e;
	let n = Math.floor(e / t), r = 1 / (1 + Math.exp(-16 * (e / t - n - .5)));
	return d(n * t, Math.min(1, (n + 1) * t), r);
}
var ir = class {
	#e;
	#t;
	options;
	#n;
	#r;
	#i;
	#a = 0;
	#o = 0;
	#s = !1;
	#c = !1;
	#l;
	#u = 1;
	constructor(e, t, n) {
		this.#e = e, this.#t = t, this.options = n, this.#l = n.value, this.#r = new A(n.value, [.4, 1]), this.#n = new z(e, {
			material: "thumb",
			control: t.control,
			pill: t.pill
		});
		let r = 0, i = 0;
		this.#i = T(t.control, {
			down: (e, n) => {
				let a = this.#p(e.x);
				if (t.control.matches("[data-disabled]")) return !1;
				let o = Math.abs(a - this.#g(this.#r.value)) <= Math.max(er, this.#h[0] / 2);
				if (!o && !this.options.jumps) return !1;
				this.#c = !0, this.#u = S(n), r = a, i = this.#l, this.#l = o ? this.#r.value : this.#_(a), this.#r.to(this.#d, o ? [.4, 1] : [.4, .8]), o || this.#f(), this.#n.lift(), this.#y();
			},
			move: (e) => {
				let t = this.#p(e.x);
				this.#l += (t - r) / this.#a, r = t, this.#r.to(this.#d, [.4, 1]), this.#f(), this.#y();
			},
			up: (e, t) => {
				this.#c = !1;
				let n = this.#r.value + tr * this.#r.velocity, r = Math.abs(n - this.#r.value) >= 10 / this.#a, a = t ? i : nr(r ? n : this.#l, this.options.step);
				this.#l = a, this.#r.to(a, [.4, 1]), this.#n.lower(), this.options.onChange(a), this.options.onCommit(a), this.#y();
			}
		}), this.layout(), this.#v(0);
	}
	get #d() {
		return rr(this.#l, this.options.step);
	}
	#f() {
		this.options.onChange(nr(this.#l, this.options.step));
	}
	set(e) {
		this.#c || e === this.#l || (this.#l = e, this.#r.to(e, [.4, .8]), this.#y());
	}
	layout() {
		let { control: e } = this.#t;
		this.#a = e.offsetWidth, this.#o = e.offsetHeight, this.#s = y(e), this.#y();
	}
	#p(e) {
		return this.#s ? this.#a - e : e;
	}
	get #m() {
		return this.#o / 34 || 1;
	}
	get #h() {
		return [B.rest[0] * this.#m, B.rest[1] * this.#m];
	}
	#g(e) {
		let [t] = this.#h;
		return (this.#a - t) * k(e) + t / 2;
	}
	#_(e) {
		let [t] = this.#h;
		return k((e - t / 2) / (this.#a - t));
	}
	#v = (e) => {
		let t = this.#r.step(e, 1e-4), { value: n } = this.#r, r = k(n), i = m((n - r) * this.#a, this.#u), a = Math.abs(i), [o] = this.#h, s = this.#m, c = this.#a + .73 * a, l = d(6, 2, k(a / 12)) * s, u = (this.#a - c) / 2 + .77 * i, f = u + (c - o) * r, { track: p, fill: h } = this.#t;
		p.style.insetInlineStart = `${u}px`, p.style.width = `${c}px`, p.style.height = `${l}px`;
		let g = r <= .02 ? r / .02 : r >= .98 ? 2 - (1 - r) / .02 : 1;
		h.style.width = `${(c - o) * r + o / 2 * g}px`;
		let _ = {
			x: this.#p(f + o / 2),
			y: this.#o / 2
		};
		return this.#n.place(_, this.#h, [B.lifted[0] * s, B.lifted[1] * s]), this.#n.step(e) || t;
	};
	#y() {
		this.#e.animate(this.#v);
	}
	remove() {
		this.#i(), this.#n.remove();
	}
}, [ar, or] = [63, 28], V = {
	off: 20.5,
	on: 42.5,
	rest: [37, 24],
	lifted: [58, 38.33]
}, sr = 25, cr = class {
	#e;
	#t;
	#n;
	#r;
	#i;
	#a;
	#o;
	#s = 0;
	#c = 1;
	#l = 0;
	#u = 0;
	#d = !1;
	#f = !1;
	#p;
	#m;
	constructor(e, t, n, r) {
		this.#e = e, this.#t = t, this.#p = this.#m = n, this.#r = new A(n ? V.on : V.off, [.3, 1]), this.#i = new A(n ? 0 : -567, [.68, 1]), this.#n = new z(e, {
			material: "knob",
			control: t.control,
			pill: t.pill
		}), this.#o = e.drive(t.fill), this.#a = T(t.control, {
			down: ({ x: e }, n) => {
				if (t.control.matches(":disabled")) return !1;
				this.#d = this.#f = !0, this.#l = e, this.#c = S(n), this.#m = this.#p, this.#u = this.#s = 0, this.#n.lift(), this.#y();
			},
			move: ({ x: e }) => {
				this.#s = (e - this.#l) / this.#g * (this.#h ? -1 : 1);
				let t = this.#p ? -25 : sr, n = this.#s - this.#u;
				Math.sign(n) !== Math.sign(t) || Math.abs(n) <= sr || (this.#f = !1, this.#u = this.#s, this.#_(!this.#p));
			},
			up: (e, t) => {
				this.#d = !1, t ? this.#_(this.#m) : this.#f && this.#_(!this.#p), this.#n.lower(), this.#p !== this.#m && r(this.#p), this.#y();
			}
		}), this.#v(0);
	}
	get #h() {
		return y(this.#t.control);
	}
	get #g() {
		return this.#t.control.offsetHeight / or || 1;
	}
	set(e) {
		e === this.#p || this.#d || (this.#_(e), this.#y());
	}
	#_(e) {
		e !== this.#p && (this.#p = e, this.#i.velocity = 0, this.#i.to(e ? 0 : -567, e ? [.68, 1] : [.4, 1]));
	}
	#v = (e) => {
		let t = ((this.#d ? this.#m : this.#p) ? V.on : V.off) + (this.#d ? this.#s : 0), n = k(t, V.off, V.on);
		this.#r.to(n + m(t - n, this.#c));
		let r = [this.#r.step(e, .01), this.#i.step(e, .5)].includes(!0), i = this.#g, a = this.#h ? -1 : 1, o = ar * i / 2, s = ([e, t]) => [e * i, t * i];
		return this.#n.place({
			x: o + (this.#r.value * i - o) * a,
			y: or / 2 * i
		}, s(V.rest), s(V.lifted)), this.#t.fill.style.transform = `translateX(${this.#i.value * i * a}px)`, this.#n.step(e) || r;
	};
	#y() {
		this.#e.animate(this.#v);
	}
	layout() {
		this.#y();
	}
	remove() {
		this.#a(), this.#o(), this.#n.remove();
	}
}, lr = 4, ur = 16 / 62, dr = .16, ei = class {
	#e;
	#t;
	#n;
	#r = new f();
	#i;
	#a = new A(0, [.4, .85]);
	#o;
	#s;
	#c = [];
	#l = [];
	#u = [];
	#d = {
		width: 0,
		height: 0
	};
	#f = -1;
	#p = !1;
	#m = !1;
	#h = !1;
	#g = "";
	constructor(e, t, n, r) {
		this.#e = e, this.#o = t, this.#i = new ee(n.control), this.#t = n, this.#n = new z(e, {
			material: "lens",
			control: n.control,
			pill: n.pill
		}), e.roles.set(n.row, { except: this.#n.surface.id }), e.roles.set(n.tinted, {
			only: this.#n.surface.id,
			content: this.#n.surface.id
		}), this.#c.push(e.drive(n.control));
		let i = 0, a = 0, o = 0;
		this.#s = T(n.control, {
			down: (e, t) => {
				o = this.#_(e.x), i = e.x - this.#v(o), a = e.x, this.#p = !0, this.#m = this.#h = !1, this.#n.lift(), this.#a.to(this.#v(o), [.4, .85]), this.#r.press(e, this.#d.width, this.#d.height, _(t)), this.#b();
			},
			move: (e) => {
				if (this.#r.move(e), Math.abs(e.x - a) >= lr && (this.#m = !0), this.#m) {
					let t = (this.#u[o]?.width ?? 0) / 2;
					this.#a.to(k(e.x - i, t, this.#d.width - t), [.2, .85]), o = this.#_(e.x);
				}
				this.#b();
			},
			up: (e, t) => {
				this.#p = !1, this.#r.release();
				let n = t ? this.#f : o, i = n === this.#f;
				Math.abs(this.#a.value - this.#a.target) < 8 ? this.#n.lower() : this.#h = !0, this.#f = n, this.#a.to(this.#v(n), [.4, .85]), t || i && this.#m || r(n), this.#b();
			}
		});
	}
	#_(e) {
		let t = ({ left: t, width: n }) => e >= t && e < t + n, n = this.#u[this.#f];
		if (n && t(n)) return this.#f;
		let r = 0;
		for (let t of this.#u.keys()) Math.abs(this.#v(t) - e) < Math.abs(this.#v(r) - e) && (r = t);
		return r;
	}
	#v(e) {
		let t = this.#u[e];
		return t ? t.left + t.width / 2 : 0;
	}
	select(e) {
		if (this.#p || e === this.#f) return;
		let t = this.#f < 0;
		this.#f = e, this.#a.to(this.#v(e), [.4, .85]), t && this.#a.jump(this.#a.target), this.#b();
	}
	layout(e, t) {
		let { control: n } = this.#t;
		if (this.#d = {
			width: n.offsetWidth,
			height: n.offsetHeight
		}, this.#u = e.map((e) => ({
			left: e.offsetLeft,
			width: e.offsetWidth
		})), t.some((e, t) => e !== this.#l[t])) {
			for (let e of this.#c.splice(1)) e();
			for (let e of t) this.#c.push(this.#e.drive(e));
			this.#l = [...t];
		}
		this.#p || this.#f < 0 || (this.#a.jump(this.#v(this.#f)), this.#b());
	}
	#y = (e) => {
		let t = [this.#a.step(e, .01), this.#r.step(e)].includes(!0);
		this.#h && Math.abs(this.#a.value - this.#a.target) < 8 && (this.#h = !1, this.#n.lower());
		let { width: n, height: r } = this.#d, i = [this.#u[Math.max(0, this.#f)]?.width ?? n, r - 8], a = [i[0] + ur * r, i[1] + ur * r];
		this.#n.place({
			x: this.#a.value,
			y: r / 2
		}, i, a);
		let o = this.#n.step(e), s = `scale(${1 + dr * k(this.#n.size.value)})`;
		if (s !== this.#g) {
			this.#g = s;
			for (let e of this.#l) e.style.transform = s;
		}
		return this.#i.apply(this.#r), this.#o(this.#r.light), o || t || this.#p;
	};
	#b() {
		this.#e.animate(this.#y);
	}
	remove() {
		this.#s();
		for (let e of this.#c) e();
		this.#e.roles.delete(this.#t.row), this.#e.roles.delete(this.#t.tinted), this.#n.remove();
	}
}, ti = class {
	#e;
	#t = null;
	#n = "";
	#r = new ResizeObserver(() => this.#i(!1));
	constructor(e) {
		this.#e = e;
	}
	to(e) {
		if (e === this.#t) return;
		let t = this.#t !== null;
		if (this.#t = e, this.#r.disconnect(), this.#e.style.opacity = e ? "1" : "0", !e) return;
		this.#i(t);
		let n = this.#e.parentElement;
		for (let t of [
			e,
			n,
			...n.children
		]) t !== this.#e && this.#r.observe(t, { box: "border-box" });
	}
	#i(e) {
		let t = this.#t;
		if (!t) return;
		let [n, r] = [0, 0];
		for (let e = t; e && e !== this.#e.offsetParent; e = e.offsetParent) n += e.offsetLeft, r += e.offsetTop;
		let i = [
			n,
			r,
			t.offsetWidth,
			t.offsetHeight
		].join();
		if (i === this.#n && !e) return;
		this.#n = i;
		let { style: a } = this.#e;
		a.transitionProperty = e ? "" : "opacity", a.width = `${t.offsetWidth}px`, a.height = `${t.offsetHeight}px`, a.transform = `translate(${n}px, ${r}px)`;
	}
};
// src/react/surface.tsx
function ni({ render: e, material: t, appearance: n, tint: r, radius: i, interactive: a, ref: o, ...c }) {
	let l = s(null), { surface: u } = tt(l, {
		material: t,
		appearance: n,
		tint: r,
		radius: i,
		interactive: a
	});
	return /* @__PURE__ */ j(F, {
		surface: u,
		children: L("div", e, {
			...c,
			ref: I(l, o)
		})
	});
}
function ri({ spacing: e = 8, material: t, appearance: n, tint: r, ref: i, ...a }) {
	let o = s(null), [l] = c(() => /* @__PURE__ */ new Set()), u = P(o, {
		material: t,
		appearance: n,
		tint: r
	}, (t) => se(t, () => [...l].flatMap((e) => e()), e)), [d] = c({
		surface: u,
		pieces: l
	});
	return /* @__PURE__ */ j(et, {
		value: d,
		children: /* @__PURE__ */ j("div", {
			"data-lg-group": "",
			...a,
			ref: I(o, i)
		})
	});
}
function ii({ render: e, radius: t = "capsule", ...n }) {
	return /* @__PURE__ */ j(ni, {
		type: e ? void 0 : "button",
		"data-lg-button": "",
		...n,
		radius: t,
		interactive: !0,
		render: e ?? /* @__PURE__ */ j("button", {})
	});
}
function ai() {
	let e = i(de), [t, n] = c(null);
	return a(() => n(e?.current ?? null), [e]), l((e) => t?.onTone(e) ?? (() => {}), () => t?.tone ?? null, () => null);
}
function oi({ target: e, ref: t, ...n }) {
	let r = s(null), i = s(null), a = R(e);
	return o(() => {
		i.current ??= new ti(r.current), i.current.to(a.current);
	}, [e]), /* @__PURE__ */ j("span", {
		"aria-hidden": "true",
		"data-lg-highlight": "",
		...n,
		ref: I(r, t)
	});
}
// src/react/controls.tsx
function si(e, t, n) {
	let [r, i] = c(t), a = e === void 0 ? r : e;
	return [a, (t) => {
		e === void 0 && i(t), t !== a && n?.(t);
	}];
}
function H(e, t) {
	let n = new ResizeObserver(t);
	return n.observe(e), () => n.disconnect();
}
function ci({ checked: e, defaultChecked: t = !1, onCheckedChange: n, tint: r, name: i, style: a, ref: c, ...l }) {
	let [u, d] = si(e, t, n), f = s(null), p = s(null), m = s(null), h = s(null), g = R(d);
	return o(() => {
		let e = {
			control: f.current,
			pill: p.current,
			fill: m.current
		}, t = new cr(O(), e, u, (e) => g.current(e));
		h.current = t;
		let n = H(e.control, () => t.layout());
		return () => {
			n(), t.remove();
		};
	}, []), o(() => h.current?.set(u)), /* @__PURE__ */ M("button", {
		type: "button",
		role: "switch",
		"aria-checked": u,
		"data-lg-switch": "",
		...l,
		ref: I(f, c),
		style: {
			...a,
			...r && { "--lg-switch-on": r }
		},
		onClick: (e) => {
			l.onClick?.(e), e.detail === 0 && !e.defaultPrevented && d(!u);
		},
		children: [
			/* @__PURE__ */ j("span", {
				"data-lg-track": "",
				children: /* @__PURE__ */ j("span", {
					"data-lg-fill": "",
					ref: m
				})
			}),
			/* @__PURE__ */ j("span", {
				"data-lg-thumb": "",
				ref: p
			}),
			i && /* @__PURE__ */ j("input", {
				type: "hidden",
				name: i,
				value: u ? "on" : "",
				disabled: !u
			})
		]
	});
}
function li({ value: e, defaultValue: t, onValueChange: n, onValueCommitted: r, min: i = 0, max: a = 100, step: c = 1, ticks: l, tint: u, disabled: d = !1, jumps: f = !0, name: p, style: m, ref: h, ...g }) {
	let [_, v] = si(e, t ?? i, n), b = s(null), x = s(null), S = s(null), C = s(null), w = s(null), T = a - i || 1, E = (e) => Number((i + e * T).toFixed(6)), D = {
		value: (_ - i) / T,
		jumps: f,
		step: c / T,
		onChange: (e) => v(E(e)),
		onCommit: (e) => r?.(E(e))
	};
	o(() => {
		let e = {
			control: b.current,
			track: x.current,
			fill: S.current,
			pill: C.current
		}, t = new ir(O(), e, D);
		w.current = t;
		let n = H(e.control, () => t.layout());
		return () => {
			n(), t.remove();
		};
	}, []), o(() => {
		w.current && (w.current.options = D, w.current.set(D.value));
	});
	let ee = (e) => {
		g.onKeyDown?.(e);
		let t = c || T / 100, n = y(e.currentTarget) ? -1 : 1, o = {
			ArrowRight: _ + t * n,
			ArrowLeft: _ - t * n,
			ArrowUp: _ + t,
			ArrowDown: _ - t,
			PageUp: _ + T / 10,
			PageDown: _ - T / 10,
			Home: i,
			End: a
		}[e.key];
		if (o === void 0 || d || e.defaultPrevented) return;
		e.preventDefault();
		let s = E(nr((o - i) / T, c / T));
		v(s), r?.(s);
	}, te = l && c > 0 ? Math.min(100, Math.round(T / c)) : 0;
	return /* @__PURE__ */ M("div", {
		role: "slider",
		tabIndex: d ? -1 : 0,
		"aria-valuemin": i,
		"aria-valuemax": a,
		"aria-valuenow": _,
		"aria-disabled": d || void 0,
		"data-disabled": d ? "" : void 0,
		"data-lg-slider": "",
		...g,
		ref: I(b, h),
		onKeyDown: ee,
		style: {
			...m,
			...u && { "--lg-slider-fill": u }
		},
		children: [
			/* @__PURE__ */ j("span", {
				"data-lg-track": "",
				ref: x,
				children: /* @__PURE__ */ j("span", {
					"data-lg-fill": "",
					ref: S
				})
			}),
			te > 1 && /* @__PURE__ */ j("span", {
				"data-lg-ticks": "",
				children: Array.from({ length: te + 1 }, (e, t) => /* @__PURE__ */ j("span", {}, t))
			}),
			/* @__PURE__ */ j("span", {
				"data-lg-thumb": "",
				ref: C
			}),
			p && /* @__PURE__ */ j("input", {
				type: "hidden",
				name: p,
				value: _
			})
		]
	});
}
function ui({ value: e, onValueChange: t, onValueCommitted: n, disabled: r = !1, ref: i, ...a }) {
	let c = s(null), l = s(null), u = s(null), d = R({
		change: t,
		commit: n
	});
	o(() => {
		let t = {
			control: c.current,
			pill: l.current
		}, n = new cn(O(), t, e, {
			change: (e) => d.current.change(e),
			commit: () => d.current.commit?.()
		});
		u.current = n;
		let r = H(t.control, () => n.layout());
		return () => {
			r(), n.remove();
		};
	}, []), o(() => u.current?.set(e));
	let f = (i) => {
		a.onKeyDown?.(i);
		let o = {
			ArrowRight: [1, 0],
			ArrowLeft: [-1, 0],
			ArrowDown: [0, 1],
			ArrowUp: [0, -1]
		}[i.key];
		!o || r || i.defaultPrevented || (i.preventDefault(), t({
			x: k(e.x + o[0] / 40),
			y: k(e.y + o[1] / 40)
		}), n?.());
	};
	return /* @__PURE__ */ j("div", {
		role: "slider",
		tabIndex: r ? -1 : 0,
		"aria-valuenow": Math.round(e.x * 100),
		"aria-disabled": r || void 0,
		"data-disabled": r ? "" : void 0,
		"data-lg-pad": "",
		...a,
		ref: I(c, i),
		onKeyDown: f,
		children: /* @__PURE__ */ j("span", {
			"data-lg-thumb": "",
			ref: l
		})
	});
}
var di = n({
	value: null,
	choose: () => {}
}), U = (e) => [...e.querySelectorAll("[data-lg-item]")];
function ea(e, t) {
	let n = U(t).filter((e) => !e.matches(":disabled")), r = n.indexOf(document.activeElement), i = y(t) ? -1 : 1, a = {
		ArrowRight: r + i,
		ArrowDown: r + 1,
		ArrowLeft: r - i,
		ArrowUp: r - 1,
		Home: 0,
		End: n.length - 1
	}[e.key];
	if (a === void 0 || e.defaultPrevented) return;
	e.preventDefault();
	let o = n[(a + n.length) % n.length];
	o?.focus(), o?.click();
}
function ta(e, t, n, r) {
	let [i, a] = si(e, t ?? null, n);
	return {
		value: i,
		choose: (e) => e === i ? r?.(e) : a(e)
	};
}
var na = n("radio");
function ra({ value: t, defaultValue: n, onValueChange: r, onReselect: i, kind: a = "radio", glass: c, children: l, ref: u, ...d }) {
	let { value: f, choose: p } = ta(t, n, r, i), m = s(null), h = s(null), g = s(null), _ = R(p);
	o(() => {
		let e = {
			control: m.current,
			pill: h.current
		}, t = new dn(O(), e, (t) => {
			let n = U(e.control)[t]?.dataset.lgItem;
			n !== void 0 && _.current(n);
		});
		g.current = t;
		let n = H(e.control, () => t.layout(U(e.control)));
		return () => {
			n(), t.remove();
		};
	}, []);
	let v = e.count(l);
	o(() => {
		let e = U(m.current);
		g.current?.layout(e);
	}, [v]), o(() => {
		g.current?.select(U(m.current).findIndex((e) => e.dataset.lgItem === f));
	}, [f, v]);
	let y = {
		...d,
		ref: I(m, u),
		onKeyDown(e) {
			d.onKeyDown?.(e), ea(e, e.currentTarget);
		},
		children: /* @__PURE__ */ M(ne, { children: [/* @__PURE__ */ j("span", {
			"data-lg-pill": "",
			ref: h,
			hidden: f === null
		}), /* @__PURE__ */ j(na, {
			value: a,
			children: /* @__PURE__ */ j(di, {
				value: {
					value: f,
					choose: p
				},
				children: l
			})
		})] })
	}, b = a === "tabs" ? "tablist" : "radiogroup";
	return c ? /* @__PURE__ */ j(ni, {
		interactive: !0,
		role: b,
		"data-lg-segmented": "glass",
		radius: "capsule",
		...y
	}) : /* @__PURE__ */ j("div", {
		role: b,
		"data-lg-segmented": "",
		...y
	});
}
function ia({ value: e, children: t, ...n }) {
	let r = i(di), a = i(na) === "tabs", o = r.value === e;
	return /* @__PURE__ */ j("button", {
		type: "button",
		role: a ? "tab" : "radio",
		...a ? { "aria-selected": o } : { "aria-checked": o },
		tabIndex: o || r.value === null ? 0 : -1,
		"data-lg-item": e,
		"data-lg-segment": "",
		"data-selected": o ? "" : void 0,
		...n,
		onClick: (t) => {
			n.onClick?.(t), t.detail === 0 && r.choose(e);
		},
		children: t
	});
}
var aa = n(!1);
function oa({ value: t, defaultValue: n, onValueChange: r, onReselect: i, material: a, appearance: c, tint: l, radius: u = "capsule", children: d, ref: f, ...p }) {
	let { value: m, choose: h } = ta(t, n, r, i), g = s(null), _ = s(null), v = s(null), y = s(null), b = s(null), x = R(h), { light: S } = tt(g, {
		material: a,
		appearance: c,
		tint: l,
		radius: u
	});
	o(() => {
		let e = {
			control: g.current,
			pill: _.current,
			row: v.current,
			tinted: y.current
		}, t = new ei(O(), S, e, (t) => {
			let n = U(e.row)[t]?.dataset.lgItem;
			n !== void 0 && x.current(n);
		});
		b.current = t;
		let n = H(e.control, () => t.layout(U(e.row), U(e.tinted)));
		return () => {
			n(), t.remove();
		};
	}, []);
	let C = e.count(d);
	return o(() => {
		b.current?.layout(U(v.current), U(y.current));
	}, [C]), o(() => {
		b.current?.select(U(v.current).findIndex((e) => e.dataset.lgItem === m));
	}, [m, C]), /* @__PURE__ */ M("div", {
		role: "tablist",
		"data-lg-tabbar": "",
		...p,
		ref: I(g, f),
		onKeyDown: (e) => {
			p.onKeyDown?.(e), ea(e, v.current);
		},
		children: [/* @__PURE__ */ j("span", {
			"data-lg-pill": "",
			ref: _,
			hidden: m === null
		}), /* @__PURE__ */ M(di, {
			value: {
				value: m,
				choose: h
			},
			children: [/* @__PURE__ */ j("div", {
				"data-lg-tabs": "",
				ref: v,
				children: d
			}), /* @__PURE__ */ j(aa, {
				value: !0,
				children: /* @__PURE__ */ j("div", {
					"data-lg-tabs": "tinted",
					ref: y,
					"aria-hidden": "true",
					inert: !0,
					children: d
				})
			})]
		})]
	});
}
function sa({ value: e, icon: t, label: n, children: r, ref: a, id: o, ...s }) {
	let c = i(di), l = i(aa), u = c.value === e;
	return /* @__PURE__ */ M("button", {
		type: "button",
		"data-lg-item": e,
		"data-lg-tab": "",
		"data-selected": u ? "" : void 0,
		...s,
		...!l && {
			ref: a,
			id: o,
			role: "tab",
			"aria-selected": u,
			tabIndex: u || c.value === null ? 0 : -1
		},
		onClick: (t) => {
			s.onClick?.(t), t.detail === 0 && c.choose(e);
		},
		children: [t && /* @__PURE__ */ j("span", {
			"data-lg-tab-icon": "",
			children: t
		}), /* @__PURE__ */ j("span", {
			"data-lg-tab-label": "",
			children: n ?? r
		})]
	});
}
// src/controls/cut.ts
function ca({ box: e, radius: t }, n) {
	let r = Math.min(e.width, e.height) / 2, i = Math.min(1, t / (r || 1)) * n, a = r - Math.sqrt(Math.max(0, r * r - 1.57 * i * i));
	return {
		box: {
			x: e.x + a,
			y: e.y + a,
			width: e.width - 2 * a,
			height: e.height - 2 * a
		},
		radius: Math.max(0, t - a)
	};
}
function la(e, { box: t, radius: n }, r, i) {
	let { offsetWidth: a, offsetHeight: o, style: s } = e, c = (t.x - r.x) / i, l = (t.y - r.y) / i;
	s.clipPath = `inset(${l}px ${a - c - t.width / i}px ${o - l - t.height / i}px ${c}px round ${n / i}px)`;
}
// src/controls/morph.ts
var { max: W, min: G } = Math, K = [.35, .75], q = [.49, .8], ua = () => null, J = ({ x: e, y: t, width: n, height: r }) => ({
	x: e + n / 2,
	y: t + r / 2
}), da = class {
	x = new A(0, K);
	y = new A(0, K);
	width = new A(0, K);
	height = new A(0, K);
	scale = new A(0, K);
	radius = new A(0, K);
	kick = new A(0, K);
	to(e, t) {
		for (let n of [
			"x",
			"y",
			"width",
			"height",
			"scale",
			"radius"
		]) this[n].to(e[n], t);
	}
	jump(e) {
		for (let t of [
			"x",
			"y",
			"width",
			"height",
			"scale",
			"radius"
		]) this[t].jump(e[t]);
	}
	step(e) {
		let { x: t, y: n, width: r, height: i, radius: a, kick: o, scale: s } = this, c = [
			t,
			n,
			r,
			i,
			a,
			o
		].map((t) => t.step(e, .1));
		return [s.step(e, .001), ...c].includes(!0);
	}
	get box() {
		let e = W(0, this.scale.value), t = W(0, this.width.value) * e, n = W(0, this.height.value) * e;
		return {
			x: this.x.value - t / 2,
			y: this.y.value + e * this.kick.value - n / 2,
			width: t,
			height: n
		};
	}
	get corner() {
		let e = G(this.width.value, this.height.value) / 2;
		return k(this.radius.value, 0, e) * this.scale.value;
	}
}, eo = class {
	#e;
	#t;
	#n = new da();
	#r = new da();
	#i = new A(0, K);
	#a = new A(1, K);
	#o = new A(0, [.07, 1]);
	#s = new A(0, [.21, 1]);
	#c = new A(1, [.21, 1]);
	#l = new A(0, [.35, .85]);
	#u;
	#d;
	#f;
	#p;
	#m;
	#h = 0;
	#g = [];
	#_ = !1;
	#v;
	constructor(e, t, n) {
		this.#e = e, this.#t = t, this.#d = n, this.#y();
		let { faces: r } = t.source;
		this.#u = r.map((t) => e.drive(t));
		for (let n of r) e.roles.set(n, {
			only: t.surface.id,
			front: !0
		});
		this.#n.jump(this.#b()), this.#r.jump(this.#x());
	}
	#y() {
		let { source: e } = this.#t, { faces: t } = e, n = t.map(({ style: e }) => e.transform);
		for (let { style: e } of t) e.transform = "";
		this.#p = t.map(C), this.#m = N(t), this.#f = oe(e);
		for (let [e, { style: r }] of t.entries()) r.transform = n[e];
	}
	#b() {
		let { width: e, height: t } = this.#d, n = G(this.#f.width, this.#f.height) * .5 / W(e, t);
		return {
			...J(this.#f),
			width: e,
			height: e,
			scale: n,
			radius: e / 2
		};
	}
	#x() {
		let { width: e, height: t } = this.#f;
		return {
			...J(this.#f),
			width: e,
			height: t,
			scale: 1,
			radius: G(e, t) / 2
		};
	}
	open() {
		this.#S(!0, K);
		let { height: e } = this.#d, t = K, n = {
			...J(this.#d),
			width: this.#d.width,
			height: e,
			scale: 1
		};
		this.#n.to({
			...n,
			radius: this.#d.width
		}, t);
		let r = G(this.#f.width, this.#f.height), i = J(this.#f), a = J(this.#d);
		this.#r.to({
			x: d(i.x, a.x, .25),
			y: d(i.y, a.y, .25),
			width: r,
			height: r,
			scale: .25,
			radius: r / 2
		}, t), this.#r.width.to(r, [.21, 1]), this.#r.height.to(r, [.21, 1]), this.#T(this.#n, 1, t), this.#g.push({
			at: .07,
			run: () => this.#n.radius.to(this.#t.radius, t)
		}, {
			at: .084,
			run: () => this.#C()
		}, {
			at: .21,
			run: () => this.#o.to(0, [.42, 1])
		});
	}
	close(e, t) {
		let { source: n, list: r } = this.#t;
		this.#v = e, this.#d = t, n.faces[0].isConnected && this.#y(), this.#i.value = G(this.#i.value, Number(r.style.opacity || 1)), this.#S(!1, q), this.#n.to(this.#b(), q), this.#r.to(this.#x(), q), this.#T(this.#n, 1, q), this.#r.kick.to(-this.#w() / 2, q), this.#g.push({
			at: .07,
			run: () => this.#C()
		}, {
			at: .07,
			run: () => this.#o.to(0, [.42, 1])
		}, {
			at: .105,
			run: () => this.#r.kick.to(0, q)
		});
	}
	#S(e, t) {
		this.#_ = e, this.#t.surface.look = this.#k, this.#h = 0, this.#g = [], this.#i.to(+!!e, u() ? [.2, 1] : t), this.#a.to(+!e, t), this.#l.to(+!e), this.#o.to(20 * k(this.#d.height / 64), [.07, 1]), this.#s.to(4, [.21, 1]), this.#c.to(d(1.65, 1.2, k((this.#d.height - 215) / 305)), [.21, 1]), this.#e.animate(this.#E);
	}
	#C() {
		this.#s.to(0, [.315, .8]), this.#c.to(1, [.315, .8]);
	}
	#w() {
		return (J(this.#d).y >= J(this.#f).y ? 80 : -80) * k((this.#d.height - 60) / 140, .5, 1);
	}
	#T(e, t, n) {
		e.kick.to(this.#w() * t, [.14, 1]), this.#g.push({
			at: .07,
			run: () => e.kick.to(0, n)
		});
	}
	#E = (e) => {
		let { surface: t } = this.#t, n = [
			this.#n.step(e),
			this.#r.step(e),
			this.#i.step(e),
			this.#a.step(e),
			this.#o.step(e, .05),
			this.#s.step(e, .02),
			this.#c.step(e),
			this.#l.step(e)
		].includes(!0);
		for (this.#h += e; this.#g[0] && this.#g[0].at <= this.#h;) this.#g.shift().run();
		if (this.#g.length > 0 && (n = !0), n) {
			let { surface: e, faces: t } = this.#t.source;
			for (let n of t) e?.away.add(n);
			return this.#D(), !0;
		}
		return this.#_ ? (this.#t.list.style.cssText = "", !1) : (t.look = ua, this.#A(), !1);
	};
	resize(e) {
		this.#d = e, this.#g.length > 0 || (this.#n.jump({
			...J(e),
			width: e.width,
			height: e.height,
			scale: 1,
			radius: this.#t.radius
		}), this.#e.invalidate());
	}
	#D() {
		let { list: e, source: t } = this.#t, n = String(k(this.#a.value));
		if (u()) {
			e.style.opacity = String(k(this.#i.value));
			for (let { style: e } of t.faces) e.opacity = n;
			return;
		}
		let r = this.#n.box, i = W(.001, this.#n.scale.value), a = this.#c.value, o = J(r), s = i * a, c = o.x - this.#d.width * s / 2 - this.#d.x, l = o.y - r.height * a / 2 - this.#d.y;
		e.style.transformOrigin = "0 0", e.style.transform = `translate(${c}px, ${l}px) scale(${s})`, la(e, ca({
			box: {
				...r,
				x: r.x - this.#d.x,
				y: r.y - this.#d.y
			},
			radius: this.#n.corner
		}, this.#o.value), {
			x: c,
			y: l
		}, s), e.style.opacity = String(k(this.#i.value));
		let d = this.#s.value + 4 * W(0, 1 - this.#i.value);
		e.style.filter = d > .05 ? `blur(${d / s}px)` : "";
		let f = ca({
			box: this.#r.box,
			radius: this.#r.corner
		}, this.#o.value), p = J(this.#r.box), m = J(this.#f), h = this.#O, g = 4 * W(0, 1 - this.#a.value) / h;
		for (let [e, r] of t.faces.entries()) {
			let t = this.#p[e], i = {
				x: p.x + (t.x - m.x) * h,
				y: p.y + (t.y - m.y) * h
			}, a = i.x - t.x + t.width * (h - 1) / 2, o = i.y - t.y + t.height * (h - 1) / 2;
			r.style.transform = `translate(${a}px, ${o}px) scale(${h})`, r.style.opacity = n, r.style.filter = g > .05 ? `blur(${g}px)` : "", la(r, f, i, h * t.width / r.offsetWidth);
		}
	}
	get #O() {
		return W(.001, this.#r.scale.value);
	}
	#k = (e, t) => {
		let { x: n, y: r, width: i, height: a } = this.#d, o = G(i, a), s = t.recipe(o, devicePixelRatio), c = h(s) + 24, l = (e) => ({
			...e,
			x: e.x - n,
			y: e.y - r
		}), d = l(this.#f), f = G(0, d.x) - c, m = G(0, d.y) - c, g = {
			x: f,
			y: m,
			width: W(e.width, d.x + d.width) + c - f,
			height: W(e.height, d.y + d.height) + c - m
		};
		if (u()) {
			let e = s.slice();
			e[p.opacity] = k(this.#i.value);
			let t = b({
				x: 0,
				y: 0,
				width: i,
				height: a
			}, this.#t.radius);
			return {
				box: g,
				recipe: e,
				shapes: Float32Array.from(t)
			};
		}
		let { surface: _, faces: v } = this.#t.source, y = (_ ?? t).recipe(G(this.#f.width, this.#f.height), devicePixelRatio), x = b(l(this.#n.box), this.#n.corner);
		if (_) {
			let e = N(v), t = this.#r.box, n = e.width / (this.#m.width * this.#O), r = J(e), [i, a] = [t.width * n, t.height * n], o = {
				x: r.x - i / 2,
				y: r.y - a / 2,
				width: i,
				height: a
			};
			x.push(...b(l(o), this.#r.corner * n));
		}
		let S = D(s, y, k(this.#l.value)).slice();
		return _ || (S[p.opacity] = k(this.#i.value * 4)), {
			box: g,
			recipe: S,
			shapes: Float32Array.from(x),
			soft: this.#o.value
		};
	};
	#A() {
		let { faces: e, surface: t } = this.#t.source;
		for (let n of e) {
			for (let e of [
				"transform",
				"opacity",
				"filter",
				"clipPath"
			]) n.style[e] = "";
			this.#e.roles.delete(n), t?.away.delete(n);
		}
		for (let e of this.#u) e();
		this.#v?.();
	}
	remove() {
		this.#v = void 0, this.#g = [], this.#A();
	}
}, to = class {
	engine;
	surface;
	list;
	box;
	#e = !1;
	#t;
	constructor(e, t, n, r) {
		this.engine = e, this.surface = t, this.list = n, this.box = r, t.look = this.#n;
	}
	#n = () => {
		let { width: e, height: t } = this.box, { box: n, radius: r, opacity: i } = this.shown(), a = this.surface.recipe(Math.min(e, t), devicePixelRatio).slice();
		a[p.opacity] = k(i);
		let o = h(a) + 16;
		return {
			recipe: a,
			shapes: Float32Array.from(b(n, r)),
			box: {
				x: -o,
				y: -o,
				width: e + 2 * o,
				height: t + 2 * o
			}
		};
	};
	cut(e, t) {
		la(this.list, this.shown(), e, t);
	}
	step = (e) => {
		if (this.surface.look !== this.#n) return !1;
		let t = this.move(e);
		return t ? this.place() : this.#e ? this.#t?.() : this.list.style.cssText = "", t;
	};
	resize(e) {
		this.box = e, this.engine.invalidate();
	}
	open() {
		this.#e = !1, this.enter(), this.engine.animate(this.step);
	}
	close(e) {
		this.#t = e, this.#e = !0, this.leave(), this.engine.animate(this.step);
	}
}, no = class extends to {
	#e = new A(0, [.32, .8]);
	#t;
	#n;
	constructor(e, t, n, r, i, a) {
		super(e, t, n, r), this.#t = {
			x: i.x - r.x,
			y: i.y - r.y
		}, this.#n = a;
	}
	shown() {
		let e = this.#e.value, t = d(.2, 1, e), { width: n, height: r } = this.box, i = d(Math.min(r, 110), r, e), a = this.#t.y > r / 2;
		return {
			box: {
				x: this.#t.x * (1 - t),
				y: a ? this.#t.y - i * t * (this.#t.y / r) : this.#t.y * (1 - t),
				width: n * t,
				height: i * t
			},
			radius: this.#n * t,
			opacity: e
		};
	}
	move(e) {
		return this.#e.step(e);
	}
	place() {
		let { box: e, opacity: t } = this.shown(), n = e.width / this.box.width, { style: r } = this.list;
		r.transformOrigin = "0 0", r.transform = `translate(${e.x}px, ${e.y}px) scale(${n})`, this.cut(e, n), r.opacity = String(k(t));
	}
	enter() {
		this.#e.to(1);
	}
	leave() {
		this.#e.to(0, [.35, .85]);
	}
}, Y = [.4, .85], ro = [.4, 1], io = class extends to {
	#e = new A(0, Y);
	#t = new A(0, Y);
	#n;
	#r;
	#i;
	#a;
	#o;
	#s;
	#c = !1;
	constructor(e, t, n, r, i, a, o, s) {
		super(e, t, n, r), this.#n = {
			...i,
			x: i.x - r.x,
			y: i.y - r.y
		}, this.#r = s, this.#i = a, this.#a = o.host, this.#o = o.list, this.#s = o.side;
	}
	shown() {
		let e = this.#e.value, { width: t, height: n } = this.box, r = this.#n, i = {
			x: d(r.x, 0, e),
			y: d(r.y, 0, e),
			width: Math.max(1, d(r.width, t, e)),
			height: Math.max(1, d(r.height, n, e))
		};
		return {
			box: i,
			radius: Math.min(this.#r, i.width / 2, i.height / 2),
			opacity: this.#t.value
		};
	}
	move(e) {
		return [this.#e.step(e), this.#t.step(e)].includes(!0);
	}
	place() {
		let { style: e } = this.list;
		if (this.#c) {
			e.opacity = String(k(this.#t.value * 2));
			return;
		}
		let { y: t } = this.shown().box, n = {
			x: 0,
			y: t - this.#i.offsetTop * (1 - k(this.#e.value))
		};
		e.transform = `translateY(${n.y}px)`, e.setProperty("--lg-unfolded", String(k(this.#e.value))), this.cut(n, 1);
		let r = k(this.#e.value, 0, 1.2), { offsetWidth: i, offsetHeight: a, style: o } = this.#a, s = .03 * r;
		o.transform = r > 0 ? `translate(${(this.#s - .5) * s * i}px, ${-s * a / 2}px) scale(${1 - s})` : "", this.#o.style.opacity = r > 0 ? String(1 - .5 * k(r)) : "";
	}
	enter() {
		this.#c = !1, this.#e.to(1, Y), this.#t.to(1, Y);
	}
	leave() {
		this.#c || this.#e.to(0, ro), this.#t.to(0, ro);
	}
	vanish(e) {
		this.#c = !0, this.#a.style.transform = "", this.close(e);
	}
}, ao = 8, oo = (e) => Number.parseFloat(getComputedStyle(e).borderRadius), X = (e, t, n) => Math.max(ao, Math.min(e, n - ao - t));
function Z(e, t, n) {
	let r = {
		x: t,
		y: n,
		width: e.offsetWidth,
		height: e.offsetHeight
	};
	return e.style.left = `${t}px`, e.style.top = `${n}px`, r;
}
var so = class {
	#e;
	#t;
	#n;
	#r;
	#i;
	#a;
	#o;
	side = .5;
	#s = !1;
	constructor(e, t, n) {
		this.#e = e, this.#t = t, this.#r = n, this.#i = [e.drive(t.host), e.drive(t.list)];
	}
	open(e) {
		if (this.#s = !0, this.#a && e === this.#n) {
			this.#a.open();
			return;
		}
		this.#n = e;
		let { host: t, surface: n, list: r } = this.#t, i = oo(t);
		if (this.#a?.remove(), e instanceof HTMLElement) {
			let t = ae(this.#e, e), a = this.#l(e, t);
			this.#a = new eo(this.#e, {
				surface: n,
				list: r,
				source: t,
				radius: i
			}, a), this.#a.open();
		} else {
			let t = this.#c(e);
			this.#o = new no(this.#e, n, r, t, e, i), this.#o.open();
		}
	}
	#c({ x: e, y: t }) {
		let { host: n } = this.#t, { offsetWidth: r, offsetHeight: i } = n;
		return this.side = 0, Z(n, X(e + 2, r, innerWidth), X(t, i, innerHeight));
	}
	#l(e, t) {
		let { host: n } = this.#t, { offsetWidth: r, offsetHeight: i } = n, a = C(e), o = oe(t), s = o.x + o.width / 2, c = y(e), l = s - innerWidth / 2, u = Math.max(innerWidth * .05, 2);
		this.side = this.#r === "center" ? .5 : this.#r === "auto" ? l > u ? 1 : l < -u ? 0 : .5 : this.#r === "end" === c ? 0 : 1;
		let d = (e, t) => e.x + (e.width - r) * t, f = d(o, this.side);
		if (o.width > r && t.faces[0] !== e) {
			let e = d(a, this.#r === "auto" ? .5 : this.side);
			f = Math.max(o.x, Math.min(e, o.x + o.width - r));
		}
		let p = o.y + o.height / 2 <= innerHeight / 2 ? o.y : o.y + o.height - i;
		return Z(n, X(f, r, innerWidth), X(p, i, innerHeight));
	}
	fit() {
		if (!this.#s) return;
		let { host: e } = this.#t, { offsetLeft: t, offsetTop: n, offsetWidth: r, offsetHeight: i } = e, a = Z(e, X(t, r, innerWidth), X(n, i, innerHeight));
		this.#a?.resize(a), this.#o?.resize(a);
	}
	close(e) {
		this.#s = !1;
		let { offsetLeft: t, offsetTop: n, offsetWidth: r, offsetHeight: i } = this.#t.host;
		this.#a?.close(e, {
			x: t,
			y: n,
			width: r,
			height: i
		}), this.#o?.close(e);
	}
	remove() {
		this.#a?.remove();
		for (let e of this.#i) e();
	}
}, co = class {
	#e;
	#t;
	#n;
	constructor(e, { host: t, list: n, surface: r }, i, a, o) {
		let s = C(o.host), c = C(i);
		t.style.width = `${s.width}px`;
		let l = getComputedStyle(o.host);
		t.style.setProperty("--lg-menu-font", l.fontSize);
		for (let e of [
			"--row",
			"--around",
			"--lg-menu-corner"
		]) t.style.setProperty(e, l.getPropertyValue(e));
		for (let e of ["--lead", "--indent"]) a.style.setProperty(e, getComputedStyle(i).getPropertyValue(e));
		let u = X(s.y + (c.y - s.y) * .97 - a.offsetTop, t.offsetHeight, innerHeight), d = Z(t, s.x, u);
		this.#t = [e.drive(t), e.drive(n)], this.#e = new io(e, r, n, d, c, a, o, oo(t)), this.#n = i, i.setAttribute("data-lg-open", "");
	}
	open() {
		this.#e.open();
	}
	close(e, t) {
		t ? this.#e.vanish(e) : this.#e.close(e);
	}
	remove() {
		this.#n.removeAttribute("data-lg-open");
		for (let e of this.#t) e();
	}
}, lo = 10, uo = 150, es = 500, ts = 700, ns = (e) => [...e.querySelectorAll("[data-lg-row]:not([aria-disabled=true])")], rs = class {
	#e;
	#t;
	#n = [];
	#r = new AbortController();
	#i = null;
	#a;
	keyed = !1;
	#o = 0;
	#s = "";
	#c = 0;
	constructor(e, t, n) {
		this.#e = e, this.#t = n;
		let { signal: r } = this.#r;
		t.addEventListener("pointerdown", (e) => this.#f(e), { signal: r }), t.addEventListener("touchmove", (e) => {
			let t = this.#l?.list, n = t && t.scrollHeight > t.clientHeight;
			this.#a && (this.#a.lit || !n) && e.cancelable && e.preventDefault();
		}, {
			signal: r,
			passive: !1
		}), t.addEventListener("keydown", (e) => this.#y(e), { signal: r }), t.addEventListener("contextmenu", (e) => e.preventDefault(), { signal: r }), window.addEventListener("pointermove", (e) => this.#m(e), { signal: r }), window.addEventListener("pointerup", (e) => this.#g(e), { signal: r }), window.addEventListener("pointercancel", (e) => this.#_(e), { signal: r });
	}
	get #l() {
		return this.#n.at(-1);
	}
	add(e, { from: t, byKey: n = !t && this.keyed } = {}) {
		return this.keyed = n, this.light(null), this.#n.push(e), t ? this.#a = {
			id: t.pointerId,
			from: {
				x: t.clientX,
				y: t.clientY
			},
			opened: !0,
			flex: void 0,
			toLocal: () => ({
				x: 0,
				y: 0
			}),
			moved: !1,
			lit: !1,
			skip: void 0
		} : this.#a && (this.#a.skip = null), n ? this.light(ns(e.list)[+!!e.row] ?? null) : e.host.focus({ preventScroll: !0 }), () => {
			this.light(null), this.#n.splice(this.#n.indexOf(e), 1), this.#l?.host.focus({ preventScroll: !0 }), this.keyed && this.light(e.row ?? null), this.#a && (this.#a.skip = null);
		};
	}
	light(e) {
		e !== this.#i && (this.#i?.removeAttribute("data-highlighted"), e?.setAttribute("data-highlighted", ""), this.#i = e, this.#l?.highlight.to(e), e ? e.focus({ preventScroll: !0 }) : this.#l?.host.focus({ preventScroll: !0 }), this.#u());
	}
	#u() {
		clearTimeout(this.#o);
		let e = this.#i;
		this.#a && e?.hasAttribute("data-lg-leads") && (this.#o = window.setTimeout(() => e.click(), es));
	}
	#d({ clientX: e, clientY: t }) {
		let n = this.#l?.list, r = document.elementFromPoint(e, t)?.closest("[data-lg-row]");
		return r && n?.contains(r) && r.ariaDisabled !== "true" ? r : null;
	}
	#f(e) {
		this.keyed = !1;
		let t = e.target, n = this.#l;
		if (!n || this.#a) return;
		if (!n.host.contains(t)) {
			Q(), n.back && this.#n.some(({ host: e }) => e.contains(t)) ? n.back() : this.#t();
			return;
		}
		let r = this.#d(e);
		if (!r && t.closest("button, input, textarea, select, a, [role=slider], [role=switch]")) return;
		let { host: i } = n, a = i.getBoundingClientRect(), o = ({ clientX: e, clientY: t }) => ({
			x: e - a.x,
			y: t - a.y
		}), s = new f(), { width: c, height: l } = a;
		s.press(o(e), c, l, _(e), te(c, l)), this.#p(i, s);
		let u = {
			id: e.pointerId,
			from: {
				x: e.clientX,
				y: e.clientY
			},
			opened: !1,
			flex: s,
			toLocal: o,
			moved: !1,
			lit: e.pointerType === "mouse",
			skip: void 0
		};
		this.#a = u, u.lit ? this.light(r) : this.#o = window.setTimeout(() => {
			u.lit = !0, this.light(r);
		}, uo);
	}
	#p(e, t) {
		let n = new ee(e), r = this.#e.surfaceOf(e);
		this.#e.animate((e) => {
			let i = t.step(e);
			return n.apply(t), r && (r.glow = t.light), i || t.held;
		});
	}
	#m(e) {
		let t = this.#a;
		t ? e.pointerId === t.id && (t.flex?.move(t.toLocal(e)), Math.max(Math.abs(e.clientX - t.from.x), Math.abs(e.clientY - t.from.y)) >= lo && (t.moved = t.lit = !0), (!t.opened || t.moved || e.pointerType === "mouse") && t.lit && this.light(this.#h(t, e))) : e.pointerType === "mouse" && this.light(this.#d(e));
	}
	#h(e, t) {
		let n = this.#d(t);
		return e.skip === null && (e.skip = n ?? void 0), e.skip === n ? null : (e.skip = void 0, n);
	}
	#g(e) {
		let t = this.#a;
		if (!t || e.pointerId !== t.id) return;
		let n = t.opened && !t.moved ? null : this.#h(t, e);
		this.#_(e), Q(), n && this.#v(n, e);
	}
	#_(e) {
		e.pointerId === this.#a?.id && (this.#a.flex?.release(), this.#a = void 0, clearTimeout(this.#o), e.pointerType !== "mouse" && this.light(null));
	}
	#v(e, { metaKey: t, ctrlKey: n, shiftKey: r, altKey: i }) {
		let a = {
			metaKey: t,
			ctrlKey: n,
			shiftKey: r,
			altKey: i
		};
		e.dispatchEvent(new MouseEvent("click", {
			bubbles: !0,
			cancelable: !0,
			view: window,
			...a
		}));
	}
	#y(e) {
		let { key: t } = e, n = this.#l;
		if (!n) return;
		this.keyed = !0;
		let [r, i] = y(n.list) ? ["ArrowLeft", "ArrowRight"] : ["ArrowRight", "ArrowLeft"], a = e.target.closest("input, textarea, select, [role=slider]"), o = ns(n.list), s = this.#i ? o.indexOf(this.#i) : -1, c = (e) => {
			let t = o[(e + o.length) % o.length] ?? null;
			this.light(t), t?.scrollIntoView({ block: "nearest" });
		};
		if (t === "Escape") n.back ? n.back() : this.#t();
		else if (t === "Tab") this.#t();
		else if (a) return;
		else if (t === "ArrowDown") c(s + 1);
		else if (t === "ArrowUp") c(s < 0 ? -1 : s - 1);
		else if (t === "Home") c(0);
		else if (t === "End") c(-1);
		else if (t === i) n.back?.();
		else if (t === "Enter" || t === r || t === " " && !this.#s) this.#i && (t !== r || this.#i.hasAttribute("data-lg-leads")) && this.#v(this.#i, e);
		else if (t.length === 1 && !e.metaKey && !e.ctrlKey) {
			e.timeStamp - this.#c > ts && (this.#s = ""), this.#c = e.timeStamp, this.#s += t.toLowerCase();
			let n = [...o.slice(s + (this.#s.length > 1 ? 0 : 1)), ...o].find((e) => (e.ariaLabel ?? e.textContent).trim().toLowerCase().startsWith(this.#s));
			n && c(o.indexOf(n));
		} else return;
		e.preventDefault(), e.stopPropagation();
	}
	remove() {
		this.#r.abort(), clearTimeout(this.#o);
	}
};
function Q() {
	let e = new AbortController(), t = () => e.abort(), n = {
		capture: !0,
		signal: e.signal
	};
	addEventListener("click", (e) => {
		e.isTrusted && (e.preventDefault(), e.stopImmediatePropagation(), t());
	}, n), addEventListener("pointerdown", t, n), addEventListener("keydown", t, n);
}
function is(e, t) {
	let n = new AbortController(), { signal: r } = n, i, a = !1, o = () => {
		clearTimeout(i?.timer), i = void 0;
	}, s = () => e.matches(":disabled, [aria-disabled=true]");
	return e.addEventListener("pointerdown", (e) => {
		if (a = !1, e.button !== 0 || s()) return;
		let n = () => {
			o(), a = !0, Q(), t({ from: e });
		};
		e.pointerType === "mouse" ? n() : i = {
			event: e,
			timer: window.setTimeout(n, uo)
		};
	}, { signal: r }), e.addEventListener("mousedown", (e) => e.preventDefault(), { signal: r }), window.addEventListener("pointermove", ({ pointerId: e, clientX: t, clientY: n }) => {
		if (!i || e !== i.event.pointerId) return;
		let { clientX: r, clientY: a } = i.event;
		Math.max(Math.abs(t - r), Math.abs(n - a)) > lo && o();
	}, { signal: r }), window.addEventListener("pointercancel", o, { signal: r }), e.addEventListener("pointerup", () => {
		i && (o(), Q(), t({}));
	}, { signal: r }), e.addEventListener("touchmove", (e) => a && e.preventDefault(), {
		signal: r,
		passive: !1
	}), e.addEventListener("click", (e) => {
		e.detail === 0 && !s() && t({ byKey: !0 });
	}, { signal: r }), e.addEventListener("keydown", (e) => {
		e.key !== "ArrowDown" || s() || (e.preventDefault(), t({ byKey: !0 }));
	}, { signal: r }), () => {
		o(), n.abort();
	};
}
var as = 500;
function os(e, t, n) {
	let r = new AbortController(), { signal: i } = r, a, o = !1, s, c = () => {
		clearTimeout(a?.timer), a = void 0;
	};
	e.addEventListener("pointerdown", (e) => {
		o = !1, s = e, e.pointerType !== "mouse" && e.isPrimary && !t(e.target) && (a = {
			event: e,
			timer: window.setTimeout(() => {
				c(), o = !0, Q(), n({
					x: e.clientX,
					y: e.clientY
				}, { from: e });
			}, as)
		});
	}, { signal: i }), window.addEventListener("pointermove", ({ pointerId: e, clientX: t, clientY: n }) => {
		if (!a || e !== a.event.pointerId) return;
		let { clientX: r, clientY: i } = a.event;
		Math.max(Math.abs(t - r), Math.abs(n - i)) > lo && c();
	}, { signal: i });
	for (let e of ["pointerup", "pointercancel"]) window.addEventListener(e, c, { signal: i });
	return e.addEventListener("touchmove", (e) => o && e.preventDefault(), {
		signal: i,
		passive: !1
	}), e.addEventListener("contextmenu", (e) => {
		if (e.defaultPrevented || t(e.target) || (e.preventDefault(), e.stopPropagation(), a || o)) return;
		let r = e.button !== 2 && !e.ctrlKey, i = e.target.getBoundingClientRect();
		r ? n({
			x: i.x + i.width / 2,
			y: i.y + i.height / 2
		}, { byKey: r }) : n({
			x: e.clientX,
			y: e.clientY
		}, { from: s });
	}, { signal: i }), () => {
		c(), r.abort();
	};
}
// src/react/menu.tsx
var ss = n(null);
function $() {
	let e = i(ss);
	if (!e) throw Error("[liquid-glass] This belongs in a GlassMenu or a GlassContextMenu.");
	return e;
}
function cs({ open: e, defaultOpen: t = !1, onOpenChange: n, children: r }) {
	let [i, a] = c(t), o = e ?? i, l = s(null), u = s(null), d = s({}), f = s(null);
	return /* @__PURE__ */ j(ss, {
		value: {
			open: o,
			setOpen: (t) => {
				t !== o && (e === void 0 && a(t), n?.(t));
			},
			trigger: l,
			from: u,
			opening: d,
			focused: f
		},
		children: r
	});
}
var ls = cs;
function us({ render: e, ref: t, ...n }) {
	let r = $(), i = s(null), a = R(r);
	o(() => is(i.current, (e) => {
		let { opening: t, from: n, open: r, setOpen: o } = a.current;
		t.current = e, n.current = i.current, r || o(!0);
	}), []), o(() => {
		r.from.current ??= i.current;
	});
	let c = {
		"aria-haspopup": "menu",
		"aria-expanded": r.open,
		"data-lg-menu-trigger": "",
		"data-popup-open": r.open ? "" : void 0,
		...n,
		ref: I(i, r.trigger, t)
	};
	return e ? L("button", e, c) : /* @__PURE__ */ j(ii, {
		...c,
		"aria-haspopup": "menu"
	});
}
function ds({ render: e, ignore: t, ref: n, ...r }) {
	let i = $(), a = s(null), c = R({
		menu: i,
		ignore: t
	});
	return o(() => os(a.current, (e) => c.current.ignore !== void 0 && e.closest(c.current.ignore) !== null, (e, t) => {
		let { from: n, opening: r, setOpen: i } = c.current.menu;
		n.current = e, r.current = t, i(!0);
	}), []), L("div", e, {
		"data-lg-context-trigger": "",
		"data-popup-open": i.open ? "" : void 0,
		...r,
		ref: I(a, i.trigger, n)
	});
}
var ec = n(null);
function tc(e) {
	let [t, n] = c(e);
	return e && !t && n(!0), [t || e, () => n(!1)];
}
var nc = (e) => e.stopPropagation();
function rc(e) {
	let t = $(), [n, r] = tc(t.open);
	if (!n) return null;
	let i = e.container ?? [...document.querySelectorAll("dialog:modal")].at(-1) ?? document.body;
	return re(/* @__PURE__ */ j(ic, {
		...e,
		menu: t,
		gone: r
	}), i);
}
function ic({ menu: e, gone: t, align: n = "auto", material: r = "regular", appearance: i, container: a, children: c, ref: l, ...u }) {
	let d = s(null), f = s(null), p = s(null), m = s(null), h = s(null), g = s(null), _ = s(null), v = R(e), y = P(f, {
		material: r,
		appearance: i
	});
	return o(() => {
		let e = v.current.trigger.current, t = O();
		if (e?.parentElement) {
			let { colorScheme: n, direction: r } = getComputedStyle(e.parentElement), i = e.closest("[data-lg-surface]"), a = i && t.surfaceOf(i)?.options.material === "clear";
			Object.assign(d.current.style, {
				colorScheme: a ? "dark" : n,
				direction: r
			});
		}
		d.current.showPopover();
		let r = {
			host: f.current,
			list: p.current
		}, { list: i } = r, a = i.querySelector("[data-current], [aria-checked=true]");
		a && (i.scrollTop = a.offsetTop - (i.clientHeight - a.offsetHeight) / 2);
		let o = new so(t, {
			...r,
			surface: y.current
		}, n), s = new rs(t, d.current, () => v.current.setOpen(!1));
		h.current = o, g.current = {
			picker: s,
			layer: d.current,
			...r,
			get side() {
				return o.side;
			}
		};
		let c = new ResizeObserver(() => o.fit());
		return c.observe(r.host), () => {
			c.disconnect(), s.remove(), o.remove();
		};
	}, []), o(() => {
		let n = h.current, { picker: r } = g.current;
		if (e.open) {
			let { from: e, focused: t, opening: i } = v.current;
			t.current = document.activeElement;
			let a = {
				host: f.current,
				list: p.current,
				highlight: new ti(m.current)
			};
			_.current = r.add(a, i.current), n.open(e.current ?? {
				x: innerWidth / 2,
				y: innerHeight / 2
			});
		} else {
			if (_.current?.(), d.current.contains(document.activeElement)) {
				let { from: e, focused: t } = v.current;
				(e.current instanceof HTMLElement ? e.current : t.current)?.focus({
					preventScroll: !0,
					focusVisible: r.keyed
				});
			}
			n.close(t);
		}
	}, [e.open]), /* @__PURE__ */ j("div", {
		ref: d,
		popover: "manual",
		"data-lg-menu-layer": "",
		"data-lg-closing": e.open ? void 0 : "",
		onClick: nc,
		onPointerDown: nc,
		onKeyDown: nc,
		onContextMenu: nc,
		children: /* @__PURE__ */ j(F, {
			surface: y,
			children: /* @__PURE__ */ j(ec, {
				value: g,
				children: /* @__PURE__ */ j("div", {
					role: "menu",
					tabIndex: -1,
					"data-lg-menu-popup": "",
					...u,
					ref: I(f, l),
					children: /* @__PURE__ */ M("div", {
						ref: p,
						"data-lg-menu-list": "",
						children: [/* @__PURE__ */ j("span", {
							ref: m,
							"data-lg-highlight": "",
							"aria-hidden": "true"
						}), c]
					})
				})
			})
		})
	});
}
var ac = () => /* @__PURE__ */ j("svg", {
	"data-lg-check": "",
	viewBox: "0 0 15 15",
	"aria-hidden": "true",
	children: /* @__PURE__ */ j("path", { d: "M2.2 8.3 5.6 12 12.6 2.9" })
}), oc = () => /* @__PURE__ */ j("svg", {
	"data-lg-chevron": "",
	viewBox: "0 0 9 15",
	"aria-hidden": "true",
	children: /* @__PURE__ */ j("path", { d: "M2 2 7 7.5 2 13" })
});
function sc({ icon: e, detail: t, current: n, destructive: r, disabled: i, render: a, children: o, before: s, after: c, ...l }) {
	return L("div", a, {
		role: "menuitem",
		tabIndex: -1,
		"data-lg-row": "",
		"data-current": n ? "" : void 0,
		"data-destructive": r ? "" : void 0,
		"aria-disabled": i || void 0,
		...l,
		children: /* @__PURE__ */ M(ne, { children: [
			s,
			e && /* @__PURE__ */ j("span", {
				"data-lg-row-icon": "",
				children: e
			}),
			/* @__PURE__ */ M("span", {
				"data-lg-row-text": "",
				children: [o, t && /* @__PURE__ */ j("span", {
					"data-lg-row-detail": "",
					children: t
				})]
			}),
			c
		] })
	});
}
function cc({ checked: e, closeOnSelect: t = !0, onSelect: n, ...r }) {
	let i = $();
	return /* @__PURE__ */ j(sc, {
		...e !== void 0 && {
			role: "menuitemcheckbox",
			"aria-checked": e
		},
		...r,
		before: e && /* @__PURE__ */ j(ac, {}),
		onClick: (e) => {
			r.onClick?.(e), n?.(e.nativeEvent), t && !e.isDefaultPrevented() && i.setOpen(!1);
		}
	});
}
function lc(e) {
	return /* @__PURE__ */ j("div", {
		role: "presentation",
		"data-lg-menu-heading": "",
		...e
	});
}
function uc(e) {
	return /* @__PURE__ */ j("div", {
		role: "separator",
		"data-lg-menu-separator": "",
		...e
	});
}
var dc = n(null);
function el() {
	let e = i(dc);
	if (!e) throw Error("[liquid-glass] This belongs in a GlassMenuSubmenu.");
	return e;
}
function tl({ onOpenChange: e, children: t }) {
	let [n, r] = c(!1), i = s(null), a = s({});
	return /* @__PURE__ */ j(dc, {
		value: {
			open: n,
			setOpen: (t) => {
				t !== n && (r(t), e?.(t));
			},
			row: i,
			title: a
		},
		children: t
	});
}
function nl({ ref: e, ...t }) {
	let n = el();
	return o(() => {
		n.title.current = t;
	}), /* @__PURE__ */ j(sc, {
		"aria-haspopup": "menu",
		"aria-expanded": n.open,
		"data-lg-leads": "",
		...t,
		ref: I(n.row, e),
		after: /* @__PURE__ */ j(oc, {}),
		onClick: (e) => {
			t.onClick?.(e), n.setOpen(!0);
		}
	});
}
function rl(e) {
	let t = el(), n = i(ec), [r, a] = tc(t.open), o = n?.current?.layer;
	return !r || !o ? null : re(/* @__PURE__ */ j(il, {
		...e,
		submenu: t,
		parent: n,
		gone: a
	}), o);
}
function il({ submenu: e, parent: t, gone: n, material: r = "regular", appearance: i, children: a, ref: c, ...l }) {
	let u = $(), d = s(null), f = s(null), p = s(null), m = s(null), h = s(null), g = s(null), _ = s(null), v = R(e), y = P(d, {
		material: r,
		appearance: i
	});
	o(() => {
		let n = t.current, r = {
			host: d.current,
			list: f.current
		}, i = {
			...r,
			surface: y.current
		}, a = new co(O(), i, e.row.current, m.current, n);
		return g.current = a, h.current = {
			...r,
			picker: n.picker,
			layer: n.layer,
			side: n.side
		}, () => {
			_.current?.(), a.remove();
		};
	}, []);
	let b = e.open && u.open;
	o(() => {
		if (b) {
			let e = {
				host: d.current,
				list: f.current,
				highlight: new ti(p.current),
				row: v.current.row.current,
				back: () => v.current.setOpen(!1)
			};
			_.current = h.current.picker.add(e), g.current.open();
		} else _.current?.(), _.current = null, v.current.setOpen(!1), g.current.close(n, !u.open);
	}, [b]);
	let { onClick: x, ...S } = e.title.current;
	return /* @__PURE__ */ j(F, {
		surface: y,
		children: /* @__PURE__ */ j(ec, {
			value: h,
			children: /* @__PURE__ */ j("div", {
				role: "menu",
				tabIndex: -1,
				"data-lg-menu-popup": "submenu",
				"data-lg-closing": b ? void 0 : "",
				...l,
				ref: I(d, c),
				children: /* @__PURE__ */ M("div", {
					ref: f,
					"data-lg-menu-list": "",
					children: [
						/* @__PURE__ */ j("span", {
							ref: p,
							"data-lg-highlight": "",
							"aria-hidden": "true"
						}),
						/* @__PURE__ */ j(sc, {
							...S,
							ref: m,
							"data-lg-title": "",
							"data-lg-leads": "",
							after: /* @__PURE__ */ j(oc, {}),
							onClick: () => e.setOpen(!1)
						}),
						/* @__PURE__ */ j(uc, {}),
						a
					]
				})
			})
		})
	});
}
// src/react/toolbar.tsx
var al = "[data-lg-toolbar-button]";
function ol({ material: e, appearance: t, tint: n, radius: r = "capsule", children: i, ref: a, ...o }) {
	let l = s(null), [u, d] = c(null), { surface: f } = tt(l, {
		material: e,
		appearance: t,
		tint: n,
		radius: r,
		interactive: !0
	}, (e) => {
		let t = sl(e);
		if (t.length === 1) return [{
			elements: [e],
			bar: !0
		}];
		let n = t[0][0].offsetTop;
		return t.map((e) => ({
			elements: e,
			pad: n,
			bar: !0
		}));
	});
	return /* @__PURE__ */ j(F, {
		surface: f,
		children: /* @__PURE__ */ M("div", {
			role: "toolbar",
			"data-lg-toolbar": "",
			...o,
			ref: I(l, a),
			onPointerOver: (e) => {
				o.onPointerOver?.(e);
				let t = e.target.closest(al);
				d(e.pointerType === "mouse" && !t?.matches(":disabled") ? t : null);
			},
			onPointerLeave: (e) => {
				o.onPointerLeave?.(e), d(null);
			},
			children: [/* @__PURE__ */ j(oi, { target: u }), i]
		})
	});
}
function sl(e) {
	let t = [[]];
	for (let n of e.children) n.hasAttribute("data-lg-spacer") ? t.push([]) : n.matches("[data-lg-ignore], [data-lg-highlight]") || t.at(-1).push(n);
	return t.filter((e) => e.length > 0);
}
function cl({ render: e, ...t }) {
	return L("button", e, {
		type: e ? void 0 : "button",
		"data-lg-toolbar-button": "",
		...t
	});
}
function ll(e) {
	return /* @__PURE__ */ j("div", {
		role: "separator",
		"aria-orientation": "vertical",
		"data-lg-toolbar-separator": "",
		...e
	});
}
function ul(e) {
	return /* @__PURE__ */ j("div", {
		"aria-hidden": "true",
		"data-lg-spacer": "",
		...e
	});
}
export { ii as GlassButton, ls as GlassContextMenu, ds as GlassContextMenuTrigger, ri as GlassGroup, oi as GlassHighlight, cs as GlassMenu, lc as GlassMenuHeading, cc as GlassMenuItem, rc as GlassMenuPopup, uc as GlassMenuSeparator, tl as GlassMenuSubmenu, rl as GlassMenuSubmenuPopup, nl as GlassMenuSubmenuTrigger, us as GlassMenuTrigger, ui as GlassPad, dt as GlassProgressiveBlur, ue as GlassProvider, ra as GlassSegmented, ia as GlassSegmentedItem, li as GlassSlider, ni as GlassSurface, ci as GlassSwitch, sa as GlassTab, oa as GlassTabBar, ol as GlassToolbar, cl as GlassToolbarButton, ll as GlassToolbarSeparator, ul as GlassToolbarSpacer, ai as useGlassTone };
