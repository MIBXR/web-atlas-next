// \0rolldown/runtime.js
var e = Object.create, t = Object.defineProperty, n = Object.getOwnPropertyDescriptor, r = Object.getOwnPropertyNames, i = Object.getPrototypeOf, a = Object.prototype.hasOwnProperty, o = (e, t) => () => (t || (e((t = { exports: {} }).exports, t, t.exports), e = null), t.exports), s = (e, i, o, s) => {
	if (i && typeof i == "object" || typeof i == "function") for (var c = r(i), l = 0, u = c.length, d; l < u; l++) d = c[l], !a.call(e, d) && d !== o && t(e, d, {
		get: ((e) => i[e]).bind(null, d),
		enumerable: !(s = n(i, d)) || s.enumerable
	});
	return e;
}, c = (n, r, o) => (o = n == null ? {} : e(i(n)), s(r || !n || !n.__esModule || !a.call(n, "default") ? t(o, "default", {
	value: n,
	enumerable: !0
}) : o, n)), l = /* @__PURE__ */ o(((e) => {
	var t = Symbol.for("react.transitional.element"), n = Symbol.for("react.portal"), r = Symbol.for("react.fragment"), i = Symbol.for("react.strict_mode"), a = Symbol.for("react.profiler"), o = Symbol.for("react.consumer"), s = Symbol.for("react.context"), c = Symbol.for("react.forward_ref"), l = Symbol.for("react.suspense"), u = Symbol.for("react.memo"), d = Symbol.for("react.lazy"), f = Symbol.for("react.activity"), p = Symbol.for("react.view_transition"), m = Symbol.iterator;
	function h(e) {
		return typeof e != "object" || !e ? null : (e = m && e[m] || e["@@iterator"], typeof e == "function" ? e : null);
	}
	var g = {
		isMounted: function() {
			return !1;
		},
		enqueueForceUpdate: function() {},
		enqueueReplaceState: function() {},
		enqueueSetState: function() {}
	}, _ = Object.assign, v = {};
	function y(e, t, n) {
		this.props = e, this.context = t, this.refs = v, this.updater = n || g;
	}
	y.prototype.isReactComponent = {}, y.prototype.setState = function(e, t) {
		if (typeof e != "object" && typeof e != "function" && e != null) throw Error("takes an object of state variables to update or a function which returns an object of state variables.");
		this.updater.enqueueSetState(this, e, t, "setState");
	}, y.prototype.forceUpdate = function(e) {
		this.updater.enqueueForceUpdate(this, e, "forceUpdate");
	};
	function b() {}
	b.prototype = y.prototype;
	function ee(e, t, n) {
		this.props = e, this.context = t, this.refs = v, this.updater = n || g;
	}
	var te = ee.prototype = new b();
	te.constructor = ee, _(te, y.prototype), te.isPureReactComponent = !0;
	var ne = Array.isArray;
	function re() {}
	var x = {
		H: null,
		A: null,
		T: null,
		S: null
	}, ie = Object.prototype.hasOwnProperty;
	function ae(e, n, r) {
		var i = r.ref;
		return {
			$$typeof: t,
			type: e,
			key: n,
			ref: i === void 0 ? null : i,
			props: r
		};
	}
	function oe(e, t) {
		return ae(e.type, t, e.props);
	}
	function se(e) {
		return typeof e == "object" && !!e && e.$$typeof === t;
	}
	function ce(e) {
		var t = {
			"=": "=0",
			":": "=2"
		};
		return "$" + e.replace(/[=:]/g, function(e) {
			return t[e];
		});
	}
	var le = /\/+/g;
	function ue(e, t) {
		return typeof e == "object" && e && e.key != null ? ce("" + e.key) : t.toString(36);
	}
	function de(e) {
		switch (e.status) {
			case "fulfilled": return e.value;
			case "rejected": throw e.reason;
			default: switch (typeof e.status == "string" ? e.then(re, re) : (e.status = "pending", e.then(function(t) {
				e.status === "pending" && (e.status = "fulfilled", e.value = t);
			}, function(t) {
				e.status === "pending" && (e.status = "rejected", e.reason = t);
			})), e.status) {
				case "fulfilled": return e.value;
				case "rejected": throw e.reason;
			}
		}
		throw e;
	}
	function fe(e, r, i, a, o) {
		var s = typeof e;
		(s === "undefined" || s === "boolean") && (e = null);
		var c = !1;
		if (e === null) c = !0;
		else switch (s) {
			case "bigint":
			case "string":
			case "number":
				c = !0;
				break;
			case "object": switch (e.$$typeof) {
				case t:
				case n:
					c = !0;
					break;
				case d: return c = e._init, fe(c(e._payload), r, i, a, o);
			}
		}
		if (c) return o = o(e), c = a === "" ? "." + ue(e, 0) : a, ne(o) ? (i = "", c != null && (i = c.replace(le, "$&/") + "/"), fe(o, r, i, "", function(e) {
			return e;
		})) : o != null && (se(o) && (o = oe(o, i + (o.key == null || e && e.key === o.key ? "" : ("" + o.key).replace(le, "$&/") + "/") + c)), r.push(o)), 1;
		c = 0;
		var l = a === "" ? "." : a + ":";
		if (ne(e)) for (var u = 0; u < e.length; u++) a = e[u], s = l + ue(a, u), c += fe(a, r, i, s, o);
		else if (u = h(e), typeof u == "function") for (e = u.call(e), u = 0; !(a = e.next()).done;) a = a.value, s = l + ue(a, u++), c += fe(a, r, i, s, o);
		else if (s === "object") {
			if (typeof e.then == "function") return fe(de(e), r, i, a, o);
			throw r = String(e), Error("Objects are not valid as a React child (found: " + (r === "[object Object]" ? "object with keys {" + Object.keys(e).join(", ") + "}" : r) + "). If you meant to render a collection of children, use an array instead.");
		}
		return c;
	}
	function pe(e, t, n) {
		if (e == null) return e;
		var r = [], i = 0;
		return fe(e, r, "", "", function(e) {
			return t.call(n, e, i++);
		}), r;
	}
	function me(e) {
		if (e._status === -1) {
			var t = e._result, n = t();
			n.then(function(t) {
				(e._status === 0 || e._status === -1) && (e._status = 1, e._result = t, n.status === void 0 && (n.status = "fulfilled", n.value = t));
			}, function(t) {
				(e._status === 0 || e._status === -1) && (e._status = 2, e._result = t, n.status === void 0 && (n.status = "rejected", n.reason = t));
			}), e._status === -1 && (e._status = 0, e._result = n);
		}
		if (e._status === 1) return e._result.default;
		throw e._result;
	}
	var he = typeof reportError == "function" ? reportError : function(e) {
		if (typeof window == "object" && typeof window.ErrorEvent == "function") {
			var t = new window.ErrorEvent("error", {
				bubbles: !0,
				cancelable: !0,
				message: typeof e == "object" && e && typeof e.message == "string" ? String(e.message) : String(e),
				error: e
			});
			if (!window.dispatchEvent(t)) return;
		} else if (typeof process == "object" && typeof process.emit == "function") {
			process.emit("uncaughtException", e);
			return;
		}
		console.error(e);
	};
	function ge(e) {
		var t = x.T, n = {};
		n.types = t === null ? null : t.types, x.T = n;
		try {
			var r = e(), i = x.S;
			i !== null && i(n, r), typeof r == "object" && r && typeof r.then == "function" && r.then(re, he);
		} catch (e) {
			he(e);
		} finally {
			t !== null && n.types !== null && (t.types = n.types), x.T = t;
		}
	}
	function _e(e) {
		var t = x.T;
		if (t !== null) {
			var n = t.types;
			n === null ? t.types = [e] : n.indexOf(e) === -1 && n.push(e);
		} else ge(_e.bind(null, e));
	}
	var ve = {
		map: pe,
		forEach: function(e, t, n) {
			pe(e, function() {
				t.apply(this, arguments);
			}, n);
		},
		count: function(e) {
			var t = 0;
			return pe(e, function() {
				t++;
			}), t;
		},
		toArray: function(e) {
			return pe(e, function(e) {
				return e;
			}) || [];
		},
		only: function(e) {
			if (!se(e)) throw Error("React.Children.only expected to receive a single React element child.");
			return e;
		}
	};
	e.Activity = f, e.Children = ve, e.Component = y, e.Fragment = r, e.Profiler = a, e.PureComponent = ee, e.StrictMode = i, e.Suspense = l, e.ViewTransition = p, e.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = x, e.__COMPILER_RUNTIME = {
		__proto__: null,
		c: function(e) {
			return x.H.useMemoCache(e);
		}
	}, e.addTransitionType = _e, e.cache = function(e) {
		return function() {
			return e.apply(null, arguments);
		};
	}, e.cacheSignal = function() {
		return null;
	}, e.cloneElement = function(e, t, n) {
		if (e == null) throw Error("The argument must be a React element, but you passed " + e + ".");
		var r = _({}, e.props), i = e.key;
		if (t != null) for (a in t.key !== void 0 && (i = "" + t.key), t) !ie.call(t, a) || a === "key" || a === "__self" || a === "__source" || a === "ref" && t.ref === void 0 || (r[a] = t[a]);
		var a = arguments.length - 2;
		if (a === 1) r.children = n;
		else if (1 < a) {
			for (var o = Array(a), s = 0; s < a; s++) o[s] = arguments[s + 2];
			r.children = o;
		}
		return ae(e.type, i, r);
	}, e.createContext = function(e) {
		return e = {
			$$typeof: s,
			_currentValue: e,
			_currentValue2: e,
			_threadCount: 0,
			Provider: null,
			Consumer: null
		}, e.Provider = e, e.Consumer = {
			$$typeof: o,
			_context: e
		}, e;
	}, e.createElement = function(e, t, n) {
		var r, i = {}, a = null;
		if (t != null) for (r in t.key !== void 0 && (a = "" + t.key), t) ie.call(t, r) && r !== "key" && r !== "__self" && r !== "__source" && (i[r] = t[r]);
		var o = arguments.length - 2;
		if (o === 1) i.children = n;
		else if (1 < o) {
			for (var s = Array(o), c = 0; c < o; c++) s[c] = arguments[c + 2];
			i.children = s;
		}
		if (e && e.defaultProps) for (r in o = e.defaultProps, o) i[r] === void 0 && (i[r] = o[r]);
		return ae(e, a, i);
	}, e.createRef = function() {
		return { current: null };
	}, e.forwardRef = function(e) {
		return {
			$$typeof: c,
			render: e
		};
	}, e.isValidElement = se, e.lazy = function(e) {
		return {
			$$typeof: d,
			_payload: {
				_status: -1,
				_result: e
			},
			_init: me
		};
	}, e.memo = function(e, t) {
		return {
			$$typeof: u,
			type: e,
			compare: t === void 0 ? null : t
		};
	}, e.startTransition = ge, e.unstable_useCacheRefresh = function() {
		return x.H.useCacheRefresh();
	}, e.use = function(e) {
		return x.H.use(e);
	}, e.useActionState = function(e, t, n) {
		return x.H.useActionState(e, t, n);
	}, e.useCallback = function(e, t) {
		return x.H.useCallback(e, t);
	}, e.useContext = function(e) {
		return x.H.useContext(e);
	}, e.useDebugValue = function() {}, e.useDeferredValue = function(e, t) {
		return x.H.useDeferredValue(e, t);
	}, e.useEffect = function(e, t) {
		return x.H.useEffect(e, t);
	}, e.useEffectEvent = function(e) {
		return x.H.useEffectEvent(e);
	}, e.useId = function() {
		return x.H.useId();
	}, e.useImperativeHandle = function(e, t, n) {
		return x.H.useImperativeHandle(e, t, n);
	}, e.useInsertionEffect = function(e, t) {
		return x.H.useInsertionEffect(e, t);
	}, e.useLayoutEffect = function(e, t) {
		return x.H.useLayoutEffect(e, t);
	}, e.useMemo = function(e, t) {
		return x.H.useMemo(e, t);
	}, e.useOptimistic = function(e, t) {
		return x.H.useOptimistic(e, t);
	}, e.useReducer = function(e, t, n) {
		return x.H.useReducer(e, t, n);
	}, e.useRef = function(e) {
		return x.H.useRef(e);
	}, e.useState = function(e) {
		return x.H.useState(e);
	}, e.useSyncExternalStore = function(e, t, n) {
		return x.H.useSyncExternalStore(e, t, n);
	}, e.useTransition = function() {
		return x.H.useTransition();
	}, e.version = "19.3.1";
})), u = /* @__PURE__ */ o(((e, t) => {
	t.exports = l();
})), d = /* @__PURE__ */ c(u(), 1);
function f(e) {
	let t = e;
	return !!(t?.isDefaultPrevented?.() ?? t?.defaultPrevented);
}
function p(...e) {
	let t = {};
	for (let n of e) for (let e in n) {
		let r = n[e];
		if (r === void 0) continue;
		let i = t[e];
		i === void 0 ? t[e] = r : e === "className" && i ? t.className = `${i} ${r}` : e === "style" && i ? t.style = m(i, r) : e === "ref" && i ? t.ref = _(i, r) : t[e] = /^on[A-Z]/.test(e) && typeof i == "function" && typeof r == "function" ? (...e) => {
			let t = r(...e);
			return f(e[0]) || i(...e), t;
		} : r;
	}
	return t;
}
function m(e, t) {
	if (typeof e != "function" && typeof t != "function") return {
		...e,
		...t
	};
	let n = (e, t) => typeof e == "function" ? e(t) : e;
	return (r) => ({
		...n(e, r),
		...n(t, r)
	});
}
var h = /* @__PURE__ */ new WeakMap();
function g(e, t) {
	if (typeof e == "function") return e(t);
	e && (e.current = t);
}
function _(e, t) {
	if (!e || !t) return e ?? t;
	let n = h.get(e);
	n || h.set(e, n = /* @__PURE__ */ new WeakMap());
	let r = n.get(t);
	return r || (r = (n) => {
		let r = [g(e, n), g(t, n)];
		return () => r.forEach((n, r) => typeof n == "function" ? n() : g(r ? t : e, null));
	}, n.set(t, r)), r;
}
function v(e) {
	let t = e, n = t;
	for (; n?.$$typeof === /* @__PURE__ */ Symbol.for("react.lazy");) t = n._init(n._payload), n = t;
	return t;
}
function y(e, t, n, r = {}) {
	if (typeof t.className == "function" && (t = {
		...t,
		className: t.className(r)
	}), typeof t.style == "function" && (t = {
		...t,
		style: t.style(r)
	}), typeof t.children == "function" && (t = {
		...t,
		children: t.children(r)
	}), typeof n == "function") return n(t, r);
	let i = v(n);
	return i ? d.cloneElement(i, p(t, i.props)) : d.createElement(e, t);
}
// ../../../../../AppData/Local/Temp/web-atlas-dots-engine-official/dependencies/node_modules/@ui-sdk/core/dist/foundation/kernel/after-bind.js
var b = /* @__PURE__ */ new Set(), ee = !1;
function te(e) {
	b.add(e), ee || (ee = !0, queueMicrotask(ne));
}
function ne() {
	ee = !1;
	try {
		for (let e of b) b.delete(e), e();
	} finally {
		b.size && !ee && (ee = !0, queueMicrotask(ne));
	}
}
// ../../../../../AppData/Local/Temp/web-atlas-dots-engine-official/dependencies/node_modules/@ui-sdk/core/dist/foundation/kernel/keep.js
var re = /* @__PURE__ */ new WeakMap(), x, ie = !1, ae = 0;
function oe(e) {
	ae++;
	try {
		e();
	} finally {
		ae--;
	}
}
function se(e) {
	let t = x, n = { starts: [] };
	x = n;
	let r;
	try {
		r = e();
	} finally {
		x = t;
	}
	return re.set(r, n), t ? t.starts.push(() => (de(r), () => fe(r))) : !ie && typeof document < "u" && de(r), r;
}
function ce(e) {
	let t = ie;
	ie = !0;
	try {
		return e();
	} finally {
		ie = t;
	}
}
function le(e) {
	x && x.starts.push(e);
}
function ue(e, t) {
	let n = x, r = { starts: [] };
	x = r;
	try {
		t();
	} finally {
		x = n;
	}
	let i = re.get(e);
	if (i) {
		i.starts.push(...r.starts);
		for (let e of i.stops ? r.starts : []) {
			let t = e();
			t && i.stops.push(t);
		}
	}
}
function de(e) {
	let t = re.get(e);
	if (!t || t.stops) return;
	let n = t.stops = [];
	for (let e of t.starts) {
		let t = e();
		t && n.push(t);
	}
}
function fe(e) {
	let t = re.get(e), n = t?.stops;
	n && (t.stops = void 0, n.forEach((e) => e()));
}
function pe(e) {
	fe(e), re.delete(e);
}
// ../../../../../AppData/Local/Temp/web-atlas-dots-engine-official/dependencies/node_modules/@ui-sdk/core/dist/foundation/kernel/controller.js
var me = /* @__PURE__ */ Symbol.for("ui-sdk.controller.attach"), he = /* @__PURE__ */ Symbol.for("ui-sdk.controller.detach");
function ge(e, t) {
	e?.[me]?.(t);
}
function _e(e, t) {
	e?.[he]?.(t);
}
function ve(e, t) {
	let n = e.options().controller, r = !1;
	le(() => (r = !0, ge(n, t), () => {
		r = !1, _e(n, t);
	})), e.onOptions(({ controller: e }) => {
		e !== n && (_e(n, t), n = e, r && ge(e, t));
	});
}
// ../../../../../AppData/Local/Temp/web-atlas-dots-engine-official/dependencies/node_modules/@ui-sdk/core/dist/foundation/kernel/derive.js
var ye = /* @__PURE__ */ new WeakMap();
function be(e, t, n, r) {
	let i = ye.get(e);
	if (!i) return n;
	let a = n ?? {}, o = !n, s = !!n;
	for (let c = 0; c < i.length; c++) {
		let l = i[c];
		if (!n && l.from === "state") continue;
		let u = s ? {
			...r,
			...a
		} : r, d = l.from === "state" ? e.view(u, () => l.derive(u)) : l.derive(a, r, t);
		if (d || l.from !== "options") {
			o ||= (a = { ...a }, !0);
			for (let e = 0; e < l.keys.length; e++) {
				let t = l.keys[e];
				d && t in d ? (a[t] = d[t], s = !0) : l.from === "state" && (a[t] = u[t], s = !0);
			}
		}
	}
	return s ? a : void 0;
}
var xe = (e) => ye.has(e);
// ../../../../../AppData/Local/Temp/web-atlas-dots-engine-official/dependencies/node_modules/@ui-sdk/core/dist/foundation/kernel/events.js
function Se(e, t, n, r) {
	return e.addEventListener(t, n, r), () => e.removeEventListener(t, n, r);
}
function Ce(e) {
	let t = "nativeEvent" in e ? e.nativeEvent : e;
	return t.isComposing === !0 || t.keyCode === 229;
}
// ../../../../../AppData/Local/Temp/web-atlas-dots-engine-official/dependencies/node_modules/@ui-sdk/core/dist/foundation/platform/style.js
var we = () => globalThis[/* @__PURE__ */ Symbol.for("ui-sdk.styles@1")] ??= /* @__PURE__ */ new WeakMap(), Te = /* @__PURE__ */ new WeakMap();
function Ee(e) {
	if (Te.has(e)) return Te.get(e);
	let t;
	for (let n = e; n && !t; n = n.defaultView?.frameElement?.ownerDocument) t = n.head?.querySelector("meta[property=\"csp-nonce\"]");
	let n = t ? t.nonce || t.getAttribute("nonce") || "" : null;
	return Te.set(e, n), n;
}
function S(e, t, n) {
	if (!e.head) return;
	let r = e.defaultView;
	Ee(e) === "" && r && "adoptedStyleSheets" in e ? Oe(e, r, t, n) : De(e, t, n);
}
var C = /* @__PURE__ */ new WeakMap();
function De(e, t, n) {
	let r = e.getElementById(t);
	if (r) {
		if (C.get(r) === n) return;
		r.textContent !== n && (r.textContent = n), C.set(r, n);
		return;
	}
	let i = e.createElement("style");
	i.id = t;
	let a = Ee(e);
	a && (i.nonce = a), i.textContent = n, C.set(i, n);
	let o = e.head.querySelectorAll(":scope > style[id^=\"ui-sdk-\"]");
	o.length ? o[o.length - 1].after(i) : e.head.prepend(i);
}
function Oe(e, t, n, r) {
	let i = we().get(e);
	i || we().set(e, i = /* @__PURE__ */ new Map());
	let a = i.get(n);
	a || i.set(n, a = {
		sheet: new t.CSSStyleSheet(),
		css: ""
	}), a.css !== r && (a.sheet.replaceSync(r), a.css = r), e.adoptedStyleSheets.includes(a.sheet) || (e.adoptedStyleSheets = [...e.adoptedStyleSheets, a.sheet]);
}
function ke(e) {
	S(e, "ui-sdk-hidden", "@layer ui-sdk { :where([data-slot][hidden]:not([hidden=\"until-found\"])) { display: none !important } }");
}
// ../../../../../AppData/Local/Temp/web-atlas-dots-engine-official/dependencies/node_modules/@ui-sdk/core/dist/foundation/kernel/store.js
var Ae = /* @__PURE__ */ new WeakSet();
function je(e, t) {
	return Object.is(e, t) ? !0 : !Array.isArray(e) || !Array.isArray(t) || e.length !== t.length || Ae.has(e) || Ae.has(t) ? !1 : e.every((e, n) => Object.is(e, t[n]));
}
var w = (e) => {
	if (typeof e != "object" || !e) return !1;
	let t = Object.getPrototypeOf(e);
	return t === Object.prototype || t === null;
};
function Me(e, t) {
	return Ne(e, t, void 0);
}
function Ne(e, t, n) {
	if (Object.is(e, t)) return !0;
	let r = Array.isArray(e) && Array.isArray(t);
	if (!r && !(w(e) && w(t))) return !1;
	if (n) {
		for (let r = 0; r < n.length; r += 2) if (n[r] === e && n[r + 1] === t) return !0;
	}
	let i = n ?? [];
	i.push(e, t);
	try {
		if (r) {
			let n = e, r = t;
			if (n.length !== r.length || Ae.has(n) || Ae.has(r)) return !1;
			for (let e = 0; e < n.length; e++) if (!Ne(n[e], r[e], i)) return !1;
			return !0;
		}
		let n = e, a = t, o = Object.keys(n);
		if (o.length !== Object.keys(a).length) return !1;
		for (let e of o) if (!(e in a) || !Ne(n[e], a[e], i)) return !1;
		return !0;
	} finally {
		i.length -= 2;
	}
}
function Pe(e, t) {
	let n = e, r, i, a = !1, o, s = /* @__PURE__ */ new Set(), c = /* @__PURE__ */ new Map(), l, u = {
		state: e,
		renders: 0,
		writes: 0,
		touch: () => p([], n, !1, !1),
		skipping: c
	}, d = {
		get() {
			return o ?? f();
		},
		set(e, i = !1) {
			if (r && !i && !a) {
				let t = f();
				if (t !== n) {
					let n = { ...t };
					for (let t in e) delete n[t];
					d.set(n, !0);
				}
			}
			let o;
			for (let t in e) je(n[t], e[t]) || (o ??= []).push(t);
			if (!o) return;
			let s = n;
			n = {
				...n,
				...e
			}, u.state = n;
			let c = t.length > 0;
			if (c) {
				for (let e = 0; e < o.length; e++) if (!t.includes(o[e])) {
					c = !1;
					break;
				}
			}
			p(o, s, c, i);
		},
		subscribe(e) {
			return s.add(e), () => {
				s.delete(e);
			};
		},
		setFanout(e) {
			l = e;
		},
		follow(e) {
			r = e;
		},
		view(e, t) {
			let n = o;
			o = e;
			try {
				return t();
			} finally {
				o = n;
			}
		}
	};
	function f() {
		if (!r || a) return n;
		a = !0;
		let e;
		try {
			e = r(n);
		} finally {
			a = !1;
		}
		if (!e) return n;
		if (i?.state === n && i.over === e) return i.result;
		let t = n;
		for (let r in e) if (!je(n[r], e[r])) {
			t = {
				...n,
				...e
			};
			break;
		}
		return i = {
			state: n,
			over: e,
			result: t
		}, t;
	}
	function p(e, t, n, r) {
		n || u.renders++, r || u.writes++;
		for (let t of s) t(n, r, e);
		for (let [t, i] of c) {
			let a = !e.length;
			if (!a) {
				for (let n = 0; n < e.length; n++) if (!Object.hasOwn(t, e[n])) {
					a = !0;
					break;
				}
			}
			if (a) for (let t of i) t(n, r, e);
		}
		l?.(e, t, n, r);
	}
	return Fe.set(d, u), d;
}
var Fe = /* @__PURE__ */ new WeakMap();
function Ie(e, t, n) {
	return Le(Fe.get(e).skipping, t, n);
}
function Le(e, t, n) {
	let r = e.get(t);
	return r || e.set(t, r = /* @__PURE__ */ new Set()), r.add(n), () => {
		r.delete(n), !r.size && e.get(t) === r && e.delete(t);
	};
}
var Re = (e) => Fe.get(e).state, ze = (e) => Fe.get(e).renders, Be = (e, t) => {
	Fe.set(e, Fe.get(t));
}, Ve = (e) => Fe.get(e).touch(), He;
function Ue(e, t) {
	let n = He;
	He = e;
	try {
		return t();
	} finally {
		He = n;
	}
}
// ../../../../../AppData/Local/Temp/web-atlas-dots-engine-official/dependencies/node_modules/@ui-sdk/core/dist/foundation/kernel/watchers.js
var We = {}, Ge = /* @__PURE__ */ new Set(), Ke = /* @__PURE__ */ new WeakMap();
function qe(e, t, n, r) {
	le(() => {
		let i, a, o;
		if (We.add) i = We.add(e, t, n, r);
		else if (typeof document < "u" && (Ge.add(a = new WeakRef(e)), o = {
			parts: t,
			definition: n,
			options: r
		}, Ke.set(e, o), Ge.size % 1e3 == 0)) for (let e of Ge) e.deref() || Ge.delete(e);
		return () => {
			(i ?? o?.unwatch)?.(), i = void 0, o && (o.unwatch = void 0), a &&= (Ge.delete(a), void 0);
		};
	});
}
// ../../../../../AppData/Local/Temp/web-atlas-dots-engine-official/dependencies/node_modules/@ui-sdk/core/dist/foundation/kernel/part.js
var Je = Object.freeze({});
Object.freeze({});
var Ye = Object.freeze({}), Xe = /* @__PURE__ */ Symbol(), Ze = (e) => e.owner, T = (e) => Ze(e).slots[e.slot], Qe = class {
	slot;
	key;
	mapKey;
	id;
	store;
	props;
	el = void 0;
	owner;
	leases = 0;
	constructor(e, t, n, r, i, a, o) {
		this.slot = e, this.key = t, this.mapKey = n, this.id = r, this.store = i, this.props = a, this.owner = o;
	}
	get api() {
		return this.owner.api;
	}
}, $e = class {
	id;
	key;
	props;
	[Xe];
	constructor(e, t) {
		this.id = e.id, this.key = e.key, this.props = t, this[Xe] = e;
	}
	get api() {
		return bt(this[Xe]);
	}
}, et = class {
	el;
	id;
	key;
	props;
	store;
	#e;
	constructor(e, t) {
		this.el = e.el, this.id = e.id, this.key = e.key, this.props = t, this.store = e.store, this.#e = e;
	}
	get api() {
		return bt(this.#e);
	}
};
function tt(e, t) {
	let n = e;
	if (n.owner.sleeping) return new $e(n, t);
	let r = n.view;
	if (r && r.props === t && r.api === e.api) return r;
	let i = {
		id: e.id,
		key: e.key,
		props: t,
		api: e.api
	};
	return t === e.props && (n.view = i), i;
}
var nt = (e, t = e.props) => Ze(e).sleeping ? new et(e, t) : {
	el: e.el,
	id: e.id,
	key: e.key,
	props: t,
	store: e.store,
	api: e.api
};
function rt(e) {
	e.dropped && !e.owner.parts.has(e.mapKey) && (st(e), e.dropped = !1), e.leases++;
	let t = !0;
	return () => {
		if (!t || (t = !1, --e.leases)) return;
		let { owner: n } = e;
		n.released ? n.released.push(e) : (n.released = [e], queueMicrotask(() => at(n)));
	};
}
function it(e) {
	let { owner: t } = e;
	t.released ? t.released.push(e) : (t.released = [e], queueMicrotask(() => at(t)));
}
function at(e) {
	let t = e.released;
	if (t) {
		e.released = void 0;
		for (let n = 0; n < t.length; n++) {
			let r = t[n];
			if (!r.leases && e.parts.get(r.mapKey) === r) {
				e.parts.delete(r.mapKey);
				let t = e.keyed.get(r.slot);
				t === r ? e.keyed.delete(r.slot) : t instanceof Map && t.get(r.key) === r && t.delete(r.key), r.dropped = !0;
			}
		}
	}
}
function ot(e) {
	let { parts: t } = e;
	if (e.unordered) {
		e.unordered = !1;
		let n = 0, r = !0;
		for (let e of t.values()) {
			if (e.rank < n) {
				r = !1;
				break;
			}
			n = e.rank;
		}
		if (!r) {
			let e = [...t.values()].sort((e, t) => e.rank - t.rank);
			t.clear();
			for (let n of e) t.set(n.mapKey, n);
		}
	}
	return t;
}
function st(e) {
	let { owner: t } = e, { parts: n, keyed: r } = t;
	e.rank = ++t.rank, n.set(e.mapKey, e);
	let i = r.get(e.slot);
	if (!i) r.set(e.slot, e);
	else if (i instanceof Map) i.set(e.key, e);
	else if (i.key === e.key) r.set(e.slot, e);
	else {
		let t = /* @__PURE__ */ new Map();
		t.set(i.key, i), t.set(e.key, e), r.set(e.slot, t);
	}
}
function ct(e, t = e.props, n = e.store.get()) {
	let r = Ze(e), i = r.slots[e.slot], a = i.role, o = i.attrs || typeof a == "function" ? tt(e, t) : void 0, s = i.attrs?.(n, o), c = typeof a == "function" ? a(n, o) : a;
	if (s) {
		let e = Ct.get(i);
		e === void 0 ? Ct.set(i, ("hidden" in s ? xt : 0) | ("id" in s ? St : 0)) : !(e & St) && "id" in s && Ct.set(i, e | St);
	}
	let l = t.id;
	e.made = l === void 0 || s?.id !== l ? s?.id ?? null : void 0;
	let u = r.slotNames[e.slot] ?? (r.slotNames[e.slot] = e.slot === "root" ? r.name : `${r.name}-${e.slot}`), d = a === void 0 ? {
		"data-slot": u,
		...s
	} : {
		"data-slot": u,
		role: c,
		...s
	};
	return a !== void 0 && (d.role = c), jt(e, d);
}
var lt = /* @__PURE__ */ new Set([
	"aria-label",
	"aria-labelledby",
	"aria-description",
	"title",
	"autocomplete",
	"autocapitalize",
	"autocorrect",
	"spellcheck",
	"inputmode",
	"enterkeyhint"
]);
function ut(e, t) {
	let n;
	for (let r in e) e[r] !== void 0 && lt.has(r) && t(r) && ((n ??= { ...e })[r] = void 0);
	return n ?? e;
}
function dt(e, t = e.props, n = e.store.get()) {
	let r = T(e).state;
	return r ? r(n, tt(e, t)) : Je;
}
function ft(e, t = e.props, n = e.store.get()) {
	let r = T(e).present;
	return !r || r(n, tt(e, t));
}
var pt = (e) => T(e).direct?.names, mt = (e, t = e.props) => T(e).selects?.selection(e, t) ?? "", ht = {};
function gt(e, t, n = e.props) {
	let r = T(e).selects, i = rt(e), a = r ? r.subscribe(e, t, n) : Ie(e.store, ht, t);
	return () => {
		i(), a();
	};
}
function _t(e) {
	let t = e, n = T(e);
	if (t.handlersFor === n && t.handlers) return t.handlers;
	let { on: r, press: i } = n;
	if (!r && typeof i != "function") return t.handlersFor = n, t.handlers = Ye;
	let a = {};
	for (let t in r) {
		let n = r[t];
		a[t] = (t) => {
			t.defaultPrevented || Wt(t) || n(t, nt(e));
		};
	}
	return typeof i == "function" && !a.click && (a.click = (n) => {
		n.defaultPrevented || (t.owner.sleeping?.wake(), i(nt(e), n));
	}), t.handlersFor = n, t.handlers = a;
}
function vt(e, t) {
	e.props !== t && (e.props = t, yt(e));
}
function yt(e) {
	e.propsListeners?.forEach((e) => e());
}
function bt(e) {
	return Ze(e).sleeping?.wake(), e.api;
}
var xt = 1, St = 2, Ct = /* @__PURE__ */ new WeakMap(), wt = /* @__PURE__ */ new WeakMap();
function Tt(e) {
	let t = wt.get(e);
	return t || (t = new Set(e), wt.set(e, t)), t;
}
function Et(e) {
	let t = T(e), n = Ct.get(t);
	if (n === void 0) {
		let r = t.attrs?.(e.store.get(), tt(e, e.props));
		n = r ? ("hidden" in r ? xt : 0) | ("id" in r ? St : 0) : 0, Ct.set(t, n);
	}
	return n;
}
function Dt(e, t, n = { by: "core" }) {
	let r = e, { owner: i } = r, a = e.el ? r : i.parts.get(r.mapKey);
	a ? !e.el && a === r && r.rank !== i.rank && (r.rank = ++i.rank, i.unordered = !0) : st(r);
	let o = T(e), s = {};
	e.el = t, r.binding = s;
	let c = [rt(r)], l = Et(e);
	if (l & xt && ke(t.ownerDocument), (n.by === "core" || n.attaches !== "all") && (o.on || typeof o.press == "function")) {
		let r = n.by === "framework" && n.attaches !== "all" ? Tt(n.attaches) : void 0, i = n.by === "core";
		if (r) {
			for (let e in o.on) if (!r.has(e)) {
				i = !0;
				break;
			}
			!i && typeof o.press == "function" && !r.has("click") && (i = !0);
		}
		if (i) {
			let n = _t(e);
			for (let e in n) r && r.has(e) || c.push(Se(t, e, n[e]));
		}
	}
	o.live && c.push(o.live.attach(e, t)), n.by === "framework" && o.direct && c.push(o.direct.attach(e, t));
	let u = o.asleep?.(t, e);
	u && c.push(u);
	let { sleeping: d } = i;
	if (d && o.bind) {
		let n = () => {
			let n = o.bind?.(t, e);
			n && c.push(n);
		};
		d.binds.add(n), c.push(() => d.binds.delete(n));
	} else if (o.bind) {
		let n = o.bind(t, e);
		n && c.push(n);
	}
	return l & St && typeof MutationObserver < "u" && c.push(Nt(r, t)), () => {
		for (let e = 0; e < c.length; e++) c[e]();
		r.binding === s && (e.el = r.binding = void 0, r.own !== void 0 && zt(r));
	};
}
function Ot(e, t) {
	let n = e;
	if (n.ref) return n.ref;
	let r = null, i = () => {};
	return n.ref = (n) => {
		n !== r && (i(), r = n, i = n ? Dt(e, n, t) : () => {});
	};
}
var kt = [
	"aria-activedescendant",
	"aria-controls",
	"aria-describedby",
	"aria-details",
	"aria-errormessage",
	"aria-flowto",
	"aria-labelledby",
	"aria-owns",
	"for",
	"headers"
], At = (e) => T(e).attrs?.(e.store.get(), tt(e, {
	...e.props,
	id: void 0
})).id;
function jt(e, t) {
	let { owner: n } = e;
	if (!n.named?.size || !kt.some((e) => t[e])) return t;
	let r = Mt(n, e.store);
	if (!r.size) return t;
	let i = { ...t };
	for (let e of kt) {
		let t = i[e];
		t && (i[e] = t.split(" ").map((e) => r.get(e) ?? e).join(" "));
	}
	return i;
}
function Mt(e, t) {
	let n = ze(t);
	if (e.aliases?.version === n) return e.aliases.map;
	let r = /* @__PURE__ */ new Map();
	for (let t of e.named) {
		let e = At(t);
		e !== void 0 && e !== t.own && r.set(e, t.own);
	}
	return e.aliases = {
		version: n,
		map: r
	}, r;
}
function Nt(e, t) {
	let n = Vt(t);
	(e.own !== void 0 || n && n !== e.made) && zt(e);
	let r = Ft.get(t);
	r ? r instanceof Set ? r.add(e) : r !== e && Ft.set(t, /* @__PURE__ */ new Set([r, e])) : (Ft.set(t, e), Rt().observe(t, Pt)), Lt++;
	let i = !0;
	return () => {
		if (!i) return;
		i = !1;
		let n = Ft.get(t);
		n === e ? Ft.delete(t) : n instanceof Set && (n.delete(e), n.size || Ft.delete(t)), !--Lt && It && (It.disconnect(), It = void 0);
	};
}
var Pt = { attributeFilter: ["id"] }, Ft = /* @__PURE__ */ new WeakMap(), It, Lt = 0;
function Rt() {
	return It ||= new MutationObserver((e) => {
		for (let { target: t } of e) {
			let e = Ft.get(t);
			if (e instanceof Set) for (let t of e) zt(t);
			else e && zt(e);
		}
	}), It;
}
function zt(e) {
	let { owner: t } = e;
	t.unread || (t.unread = /* @__PURE__ */ new Set(), te(() => Bt(t, e.store))), t.unread.add(e);
}
function Bt(e, t) {
	let n = e.unread;
	e.unread = void 0;
	let r = e.renamed === !0;
	e.renamed = void 0;
	for (let e of n) r = Ut(e, e.el && Vt(e.el)) || r;
	r && Ve(t);
}
function Vt(e) {
	let t = e.id;
	return t && typeof t == "object" ? e.getAttribute("id") : t;
}
function Ht(e, t) {
	!e.el && typeof t == "string" && T(e).attrs && Ut(e, t) && (Ze(e).renamed = !0);
}
function Ut(e, t) {
	let n = At(e), r = t && t !== n ? t : void 0;
	if (r === e.own) return !1;
	let { owner: i } = e;
	return e.own = r, i.named ??= /* @__PURE__ */ new Set(), r === void 0 ? i.named.delete(e) : i.named.add(e), i.aliases = void 0, n !== void 0;
}
function Wt(e) {
	return (e.type === "keydown" || e.type === "keyup") && (typeof e.key != "string" || Ce(e));
}
// ../../../../../AppData/Local/Temp/web-atlas-dots-engine-official/dependencies/node_modules/@ui-sdk/core/dist/foundation/platform/announce.js
var Gt = /* @__PURE__ */ new WeakMap(), Kt = {};
function qt(e, t) {
	let n = Gt.get(e);
	n || Gt.set(e, n = {});
	let r = n[t];
	if (r?.isConnected) return r;
	let i = e.createElement("div");
	return i.setAttribute("role", t === "assertive" ? "alert" : "status"), i.setAttribute("aria-live", t), i.setAttribute("aria-atomic", "true"), i.setAttribute("data-ui-sdk-announcer", t === "assertive" ? "assertive" : ""), i.style.cssText = "position:fixed;width:1px;height:1px;margin:-1px;padding:0;border:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap", e.body.append(i), n[t] = i, i;
}
function Jt(e) {
	e.body && (qt(e, "polite"), qt(e, "assertive"));
}
function Yt(e, { priority: t = "polite", doc: n = typeof document > "u" ? void 0 : document } = {}) {
	if (!e || !n?.body) return;
	let r = qt(n, t);
	r.textContent = "", clearTimeout(Kt[t]), Kt[t] = setTimeout(() => {
		r.textContent = e;
	}, 100);
}
// ../../../../../AppData/Local/Temp/web-atlas-dots-engine-official/dependencies/node_modules/@ui-sdk/core/dist/foundation/kernel/primitive.js
function Xt(e) {
	let t = e.slots((e) => e), n = e.name, r = e.label ?? n, i = {};
	for (let e in t) i[e] = e === "root" ? n : `${n}-${e}`;
	let a = (a) => {
		let o = a, s = a.id, c = e.state(o), l = e.sync?.(o), u = Pe(l ? {
			...c,
			...l
		} : c, e.live ?? Zt), d, f, p = t, m;
		function h(e) {
			m?.has(e) || (m || (m = /* @__PURE__ */ new Set(), g.slots = Object.create(p)), m.add(e), Object.assign(g.slots, e.slots), ie(), e.extend?.(ne));
		}
		let g = {
			name: n,
			label: r,
			slots: p,
			slotNames: i,
			parts: /* @__PURE__ */ new Map(),
			keyed: /* @__PURE__ */ new Map(),
			rank: 0
		}, { parts: _ } = g;
		function v(e = {}) {
			return e.id ?? (e.value == null ? "" : String(e.value));
		}
		let y;
		function b(e, t = {}, n = !1) {
			let r = v(t), i = g.keyed.get(e), a = i instanceof Map ? i.get(r) : i?.key === r ? i : void 0;
			if (!a) {
				let i = `${e}:${r}`;
				a = g.sleeping ? new Qe(e, r, i, s, u, t, g) : {
					slot: e,
					key: r,
					mapKey: i,
					id: s,
					api: ne,
					store: u,
					props: t,
					el: void 0,
					owner: g,
					leases: 0
				}, st(a), n && it(a);
			} else if (n) return a;
			return a.props = t, yt(a), a;
		}
		function ee(e, t) {
			if (t === void 0) {
				for (let t of ot(g).values()) if (t.slot === e && t.el?.isConnected) return t.el;
				return;
			}
			let n = _.get(`${e}:${t}`)?.el;
			return n?.isConnected ? n : void 0;
		}
		let te = {
			id: s,
			label: r,
			store: u,
			options: () => o,
			onOptions: (e) => {
				(f ??= []).push(e);
			},
			onDestroy: (e) => {
				(d ??= []).push(e);
			},
			parts: () => ot(g).values(),
			element: ee,
			props: (e, t = "") => {
				let n = y?.[e];
				return n && v(n) === t ? n : _.get(`${e}:${t}`)?.props;
			}
		}, ne;
		function re() {
			ne = e.api(te), g.api = ne, ve(te, ne);
		}
		let x = !1;
		function ie() {
			let { sleeping: e } = g;
			if (e && !x) {
				x = !0, ue(ce, re), g.sleeping = void 0;
				for (let t of [...e.binds]) t();
			}
		}
		e.asleep?.(o) ? g.sleeping = {
			wake: ie,
			binds: /* @__PURE__ */ new Set()
		} : re();
		let ae = !1, se = (t, n) => be(u, t, e.sync?.(t), n), ce = {
			types: void 0,
			name: n,
			id: s,
			get: u.get,
			subscribe: u.subscribe,
			get api() {
				return ie(), ne;
			},
			part: b,
			use: h,
			preview(e) {
				let t = se({
					...e,
					id: s
				}, u.get()), n = u.get();
				for (let e in t) if (!je(n[e], t[e])) return {
					...n,
					...t
				};
			},
			get derives() {
				return xe(u);
			},
			view(e, t, n) {
				let r = y;
				y = n;
				try {
					return u.view(e, t);
				} finally {
					y = r;
				}
			},
			setOptions(t) {
				let n = Re(u);
				o = t.id === s ? t : {
					...t,
					id: s
				}, g.sleeping && !e.asleep(o) && ie();
				let r = se(o, n), i;
				try {
					if (f) for (let e of f) i = e(o, r) ?? i;
					let e = Re(u) === n ? r : se(o, Re(u));
					e && Ue(i, () => u.set(e, !0));
				} finally {}
			},
			startState: (t) => e.state({
				...t,
				id: s
			}),
			follow(e) {
				let t, n, r = (r = Re(u), i) => {
					if (i) return se({
						...i,
						id: s
					}, r);
					if (ae) return n;
					let a = e();
					return (t?.options !== a || t.state !== r) && (t = {
						options: a,
						state: r
					}, n = se({
						...a,
						id: s
					}, r)), n;
				};
				return u.follow(r), r;
			},
			destroy() {
				ae || (ae = !0, pe(ce), d && oe(() => {
					for (let e = 0; e < d.length; e++) d[e]();
				}));
			}
		};
		return Be(ce, u), qe(ce, _, e, te.options), ce;
	}, o = (e) => se(() => a(e));
	return Object.defineProperty(o, "name", { value: n }), Object.assign(o, {
		options: e.options,
		slots: t
	});
}
var Zt = [], Qt = /* @__PURE__ */ new WeakMap();
function $t(e) {
	let t = Qt.get(e);
	if (!t) {
		let { options: n, slots: r = {} } = e;
		t = {
			options: {
				debug: "boolean",
				...n
			},
			slots: Object.fromEntries(Object.entries(r).map(([e, t]) => [e, t.props ?? {}]))
		}, Qt.set(e, t);
	}
	return t;
}
var en = (e) => ze(e), tn = /* @__PURE__ */ o(((e) => {
	var t = Symbol.for("react.transitional.element");
	function n(e, n, r) {
		var i = null;
		if (r !== void 0 && (i = "" + r), n.key !== void 0 && (i = "" + n.key), "key" in n) for (var a in r = {}, n) a !== "key" && (r[a] = n[a]);
		else r = n;
		return n = r.ref, {
			$$typeof: t,
			type: e,
			key: i,
			ref: n === void 0 ? null : n,
			props: r
		};
	}
	e.jsx = n, e.jsxs = n;
})), nn = (/* @__PURE__ */ o(((e, t) => {
	t.exports = tn();
})))(), E = (e, t = "") => Object.fromEntries(e.split(" ").map((e) => [e.toLowerCase(), t + e])), rn = {
	class: "className",
	for: "htmlFor",
	checked: "defaultChecked",
	.../* @__PURE__ */ E("tabIndex readOnly inputMode enterKeyHint autoComplete autoCapitalize autoCorrect spellCheck contentEditable maxLength minLength")
}, an = /* @__PURE__ */ new Set([
	"hidden",
	"disabled",
	"readonly",
	"required",
	"inert",
	"checked",
	"multiple"
]), on = /* @__PURE__ */ new Map();
function sn(e) {
	let t = on.get(e);
	if (t) return t;
	t = {};
	for (let n of e.split(";")) {
		let e = n.indexOf(":");
		if (e === -1) continue;
		let r = n.slice(0, e).trim();
		t[r.startsWith("--") ? r : r.replace(/-(\w)/g, (e, t) => t.toUpperCase())] = n.slice(e + 1).trim();
	}
	return on.size >= 500 && on.clear(), on.set(e, t), t;
}
var cn = /* @__PURE__ */ Object.assign(/* @__PURE__ */ E("Click KeyDown KeyUp ContextMenu PointerDown MouseDown PointerUp PointerMove", "on"), {
	dblclick: "onDoubleClick",
	focusin: "onFocus",
	focusout: "onBlur",
	input: "onChange",
	submit: "onSubmit"
}), ln = {
	by: "framework",
	attaches: /* @__PURE__ */ Object.keys(cn)
}, un = /* @__PURE__ */ new WeakMap();
function dn(e, t) {
	let n = `ui-sdk-${d.useId()}`, r = (r = {}) => ce(() => e({
		...t,
		...r,
		controller: void 0,
		id: n
	})), [i, a] = d.useState(() => {
		let e = r();
		return e.derives && e.preview({
			...t,
			id: n
		}) || un.set(e, t), e;
	});
	d.useLayoutEffect(() => de(i), [i]);
	let o = gn(t), s = un.get(i) === t && !o, c, l;
	if (!s) {
		let e = {
			...t,
			id: n
		};
		c = e;
		let r = i.get(), a = _n(o, () => i.preview(e));
		a && (l = {
			options: e,
			outers: o,
			base: r,
			state: a,
			handed: !1,
			pending: /* @__PURE__ */ new Set()
		});
	}
	d.useLayoutEffect(() => {
		un.delete(i), s && t.controller === void 0 || mn(i, c ?? {
			...t,
			id: n
		}, l, o);
	});
	let u = d.useRef({
		mounted: 0,
		destroyed: !1
	});
	d.useEffect(() => {
		let n = u.current;
		return n.mounted++, wn.delete(i), Cn?.unregister(n), n.destroyed && (n.destroyed = !1, a(r(Dn(e, i, t)))), () => {
			n.mounted--, queueMicrotask(() => {
				if (n.mounted || n.destroyed) return;
				fe(i);
				let e = () => {
					n.destroyed = !0, i.destroy();
				};
				xn.has(i) ? Sn(i) ? En(i, e) : e() : Cn?.register(n, i, n);
			});
		};
	}, [i]), d.useEffect(() => ne());
	let f = d.useMemo(() => ({
		primitive: e,
		instance: i,
		get state() {
			return yn(this);
		},
		get api() {
			return i.api;
		}
	}), [i]);
	if (!l) return f;
	let p = vn(f, {});
	return fn.set(p, l), p;
}
var fn = /* @__PURE__ */ new WeakMap(), pn;
function mn(e, t, n, r) {
	n && (n.handed = !0);
	let i = pn;
	pn = n;
	try {
		_n(r, () => e.setOptions(t));
	} finally {
		pn = i;
	}
}
var hn = /* @__PURE__ */ new WeakMap();
function gn(e) {
	let t;
	for (let n in e) {
		let r = hn.get(e[n]);
		r && (t ??= []).push(r);
	}
	return t;
}
function _n(e, t) {
	if (!e) return t();
	let n = t;
	for (let t of e) {
		let e = n;
		n = () => bn(t, e);
	}
	return n();
}
function vn(e, t) {
	let n = Object.defineProperties({}, {
		...Object.getOwnPropertyDescriptors(e),
		...Object.getOwnPropertyDescriptors(t),
		state: {
			get: () => yn(n),
			enumerable: !0
		}
	}), r = fn.get(e);
	return r && fn.set(n, r), n;
}
function yn(e) {
	let { instance: t } = e, n = t.get(), r = fn.get(e);
	return !r || r.handed ? n : (r.base !== n && (r.base = n, r.state = _n(r.outers, () => t.preview(r.options))), r.state ?? n);
}
function bn(e, t, n) {
	let r = yn(e);
	return r === e.instance.get() && !n ? t(r) : e.instance.view(r, () => t(r), n);
}
var xn = /* @__PURE__ */ new WeakMap(), Sn = (e) => !!xn.get(e)?.isConnected, Cn = typeof FinalizationRegistry > "u" ? void 0 : new FinalizationRegistry((e) => e.destroy()), wn = /* @__PURE__ */ new Map(), Tn;
function En(e, t) {
	wn.set(e, t), Tn ??= setInterval(() => {
		for (let [e, t] of wn) Sn(e) || (wn.delete(e), t());
		wn.size || (clearInterval(Tn), Tn = void 0);
	}, 1e3);
}
function Dn(e, t, n) {
	let r = $t(e).options, i = t.get(), a = {};
	for (let e in i) {
		let t = `default${e[0].toUpperCase()}${e.slice(1)}`;
		t in r && n[e] === void 0 && (a[t] = i[e]);
	}
	return a;
}
var On = /* @__PURE__ */ new WeakMap(), kn = /* @__PURE__ */ new WeakMap(), An = /* @__PURE__ */ new WeakMap();
function jn(e) {
	let t = On.get(e);
	if (t) return t;
	let n = Ot(e, ln), r = !1;
	return t = (t) => {
		if (r = !t, t) {
			let r = kn.get(e);
			return r !== void 0 && r !== e.props && (An.has(e) || An.set(e, e.props), vt(e, r)), n(t);
		}
		queueMicrotask(() => {
			r && n(null);
		});
	}, On.set(e, t), t;
}
var Mn = /* @__PURE__ */ new WeakMap();
function Nn(e) {
	let t = _t(e), n = Mn.get(e);
	if (n && n.source === t) return n.handlers;
	let r = null;
	for (let e in t) {
		let n = cn[e];
		if (!n) continue;
		let i = t[e];
		(r ??= {})[n] = (e) => {
			i(e.nativeEvent), e.nativeEvent.defaultPrevented && !e.isDefaultPrevented() && e.preventDefault();
		};
	}
	return Mn.set(e, {
		source: t,
		handlers: r
	}), r;
}
function Pn(e, t, n, r, i = !1) {
	let a = {}, o = Nn(e);
	if (o) for (let e in o) a[e] = o[e];
	for (let e in n) {
		if (i && e === "render") continue;
		let t = n[e];
		if (t === void 0) continue;
		let r = a[e];
		a[e] = r !== void 0 && typeof r == "function" && typeof t == "function" ? (...e) => {
			t(...e), f(e[0]) || r(...e);
		} : t;
	}
	let s = ut(t, (e) => n[rn[e] ?? e] != null);
	for (let e in s) {
		let t = s[e];
		if (t === void 0) continue;
		let n = rn[e] ?? e, r = an.has(e) ? !0 : e === "style" ? sn(t) : t, i = a[n];
		i === void 0 ? a[n] = r : n === "className" && i ? a.className = `${i} ${r}` : n === "style" && i ? a.style = m(i, r) : a[n] = r;
	}
	r !== void 0 && (a.id = r);
	let c = jn(e);
	return a.ref = a.ref ? _(a.ref, c) : c, a;
}
function Fn(e, t, n) {
	let r = 0;
	for (let i in e) if (r++, (e[i] !== t[i] || !(i in t)) && !n?.includes(i)) return !1;
	let i = 0;
	for (let e in t) i++;
	return r === i;
}
var In = /* @__PURE__ */ new WeakMap();
function Ln(e, t) {
	for (let n in e) if ((typeof e[n] != "function" || typeof t[n] != "function") && !je(e[n], t[n])) return !0;
	for (let n in t) if (!(n in e) && !je(void 0, t[n])) return !0;
	return !1;
}
var Rn = {}, zn = {};
function Bn(e, t, n, r, i, a, o) {
	let { instance: s } = e, [, c] = d.useReducer((e) => e + 1, 0), l = s.part(t, n, !0), u = bn(e, (t) => {
		let c = ft(l, n, t), u = o;
		if (c) {
			if (a !== void 0) {
				let e = v(a);
				d.isValidElement(e) && e.props.id !== void 0 && (u = e.props.id);
			}
			Ht(l, u);
		}
		return {
			handle: e,
			around: r,
			props: n,
			userId: u,
			state: t,
			snapshot: c && i ? dt(l, n, t) : Rn,
			read: void 0,
			attrs: c ? ct(l, n, t) : zn,
			present: c,
			version: en(s)
		};
	}, r), f = u.present && i ? new Proxy(u.snapshot, { get(e, t) {
		return typeof t == "string" && (u.read ??= /* @__PURE__ */ new Set()).add(t), e[t];
	} }) : Rn, p = d.useRef(u), m = fn.get(e);
	m && !m.handed && m.pending.add(p);
	let h = d.useCallback((e, t = !1) => {
		let n = p.current;
		bn(n.handle, (r) => {
			if (n.read?.size) {
				let e = dt(l, n.props, r);
				for (let t of n.read) if (!Me(e[t], n.snapshot[t])) return n.snapshot = e, !0;
			}
			let i = ft(l, n.props, r);
			return i === n.present ? en(s) === n.version && !t ? !1 : (n.version = en(s), i && !Fn(ct(l, n.props, r), n.attrs, e ? void 0 : pt(l))) : !0;
		}, n.around) && c();
	}, [s, l]);
	d.useLayoutEffect(() => {
		let e = An.has(l) ? An.get(l) : l.props;
		An.delete(l);
		let t = e !== n && Ln(e, n);
		vt(l, n), m?.pending.delete(p), l.el && !Sn(s) && xn.set(s, l.el), p.current = u, (u.state !== s.get() || u.version !== en(s) || u.around !== void 0 || m !== void 0) && h(!0), t && In.get(s)?.forEach((e) => e());
	});
	let g = mt(l, n);
	return d.useLayoutEffect(() => {
		let e = () => h(!0, !0), t = In.get(s);
		t || In.set(s, t = /* @__PURE__ */ new Set()), t.add(e);
		let n = gt(l, () => {
			pn?.pending.has(p) || h(!1);
		}, p.current.props);
		return () => {
			t.delete(e), n();
		};
	}, [
		l,
		g,
		h
	]), {
		part: l,
		rendered: u,
		state: f
	};
}
var Vn = (e) => typeof e == "object" ? e.kind : e, Hn = (e, t) => {
	if (typeof e != "object") return;
	let [n, r = t] = e.from.split(".");
	return {
		slot: n,
		prop: r
	};
}, Un = (e) => e.replace(/(^|-)(\w)/g, (e, t, n) => n.toUpperCase());
function Wn(e, t) {
	let n = {}, r = {};
	for (let i in e) (i in t ? n : r)[i] = e[i];
	return [n, r];
}
var Gn = /* @__PURE__ */ new WeakMap();
function Kn(e) {
	let t = Gn.get(e);
	return t || Gn.set(e, t = {
		context: d.createContext(null),
		provides: /* @__PURE__ */ new Set(),
		keyed: /* @__PURE__ */ new Set()
	}), t;
}
function qn({ handle: e, children: t }) {
	let { context: n } = Kn(e.primitive), r = d.useMemo(() => ({
		handle: e,
		around: {}
	}), [e]);
	return /* @__PURE__ */ (0, nn.jsx)(n.Provider, {
		value: r,
		children: t
	});
}
var Jn = /* @__PURE__ */ new WeakMap(), Yn = /* @__PURE__ */ new WeakMap();
function Xn(e) {
	let t = Yn.get(e);
	return t || (t = {
		handle: e,
		around: {}
	}, Yn.set(e, t)), t;
}
var Zn = Object.freeze({});
function Qn(e, t, n, r = {}, i = "div") {
	let a = typeof e == "function" ? e : e.primitive, { context: o, provides: s, keyed: c } = Kn(a), l = d.useContext(o), u = typeof e == "function" ? l?.handle : e;
	if (!u) throw Error(`The ${a.name} ${t} part must be used inside its root.`);
	let f = r.render, p = l?.handle === u ? l : Xn(u), m = s.has(t) ? {
		handle: u,
		around: {
			...p.around,
			[t]: c.has(t) ? {
				...n,
				value: n.id
			} : n
		},
		shown: {
			...p.shown,
			[t]: n
		}
	} : p, h = typeof f == "function" || typeof r.className == "function" || typeof r.style == "function" || typeof r.children == "function", { part: g, rendered: _, state: v } = Bn(u, t, n, m.shown, h, f, r.id);
	d.useLayoutEffect(() => () => {
		g.el && Ot(g, ln)(null);
	}, [g]), d.useInsertionEffect(() => {
		g.props !== n && kn.set(g, n);
	}), d.useLayoutEffect(() => {
		let e = Jn.get(g);
		e?.shows.has(_) && (e.committed = _);
	});
	let b = Jn.get(g);
	if (b?.committed && b.tag === i && _.present && typeof f != "function" && typeof r.children != "function" && Fn(b.props, r) && Fn(b.slotProps, n) && Fn(b.attrs, _.attrs) && [...b.read].every((e) => Me(_.snapshot[e], b.snapshot[e]))) {
		for (let e of b.read) v[e];
		return b.shows.add(_), m === l ? b.element : /* @__PURE__ */ (0, nn.jsx)(o.Provider, {
			value: m,
			children: b.element
		});
	}
	let ee = _.present ? Pn(g, _.attrs, r, _.userId, !0) : void 0, te = ee ? y(i, ee, f, v) : null;
	return ee ? Jn.set(g, {
		shows: new WeakSet([_]),
		tag: i,
		props: r,
		slotProps: n,
		attrs: _.attrs,
		snapshot: _.snapshot,
		read: new Set(_.read),
		element: te
	}) : Jn.delete(g), m === l ? te : /* @__PURE__ */ (0, nn.jsx)(o.Provider, {
		value: m,
		children: te
	});
}
function $n(e, t) {
	let n = $t(e), { context: r, provides: i, keyed: a } = Kn(e);
	for (let [e, t] of Object.entries(n.slots)) for (let n in t) {
		let r = Hn(t[n], n);
		r && i.add(r.slot), Vn(t[n]) === "key" && a.add(e);
	}
	let o = Un(e.name ?? ""), s = {}, c = n.slots.root ?? {}, l = Object.keys(c).length > 0;
	function u(r) {
		let [i, a] = Wn(r, n.options), o = dn(e, i);
		if (t.root) {
			let [e, n] = l ? Wn(a, c) : [Zn, a];
			return Qn(o, "root", e, n, t.root);
		}
		return /* @__PURE__ */ (0, nn.jsx)(qn, {
			handle: o,
			children: r.children
		});
	}
	u.displayName = o, s.Root = u;
	for (let [i, a] of Object.entries(t)) {
		if (i === "root") continue;
		let t = n.slots[i] ?? {}, c = Object.keys(t), l = c.filter((e) => Vn(t[e]) === "id"), u = c.find((e) => Vn(t[e]) === "key"), f = [];
		for (let e of c) {
			let n = t[e], r = Hn(n, e);
			r && f.push({
				prop: e,
				slot: r.slot,
				fromProp: r.prop,
				required: !!n.required
			});
		}
		let p = c.length > 0, m = u !== void 0 || f.length > 0, h = p ? (n) => {
			let [s, c] = Wn(n, t);
			n.id !== void 0 && (c.id = n.id);
			for (let e of l) {
				let t = d.useId();
				s[e] ??= t;
			}
			if (m) {
				let e = d.useContext(r);
				u && (s.id ??= e?.handle.api?.internal.keyOf(s[u]));
				for (let t of f) {
					if (s[t.prop] !== void 0) continue;
					let n = e?.around[t.slot];
					if (!n && t.required) throw Error(`<${h.displayName}> must be used inside <${o}${Un(t.slot)}>.`);
					s[t.prop] = n?.[t.fromProp];
				}
			}
			return Qn(e, i, s, c, a);
		} : (t) => Qn(e, i, Zn, t, a);
		h.displayName = o + Un(i), s[Un(i)] = h;
	}
	return s;
}
// demos/materials/dots-engine/vendor/dots-engine/src/dot-matrix/dot-matrix-dots.ts
var er = [
	"round",
	"square",
	"pixel",
	"triangle",
	"diamond",
	"star",
	"plus",
	"ring",
	"dash"
];
function tr(e, t) {
	return Array.from({ length: e * 2 }, (n, r) => {
		let i = r * Math.PI / e, a = r % 2 == 0 ? .5 : .5 * t;
		return [.5 + Math.sin(i) * a, .52 - Math.cos(i) * a];
	});
}
var nr = {
	round: {
		form: {
			kind: "box",
			corner: .5
		},
		fill: .7
	},
	square: {
		form: {
			kind: "box",
			corner: .28
		},
		fill: .78
	},
	pixel: {
		form: {
			kind: "box",
			corner: .12,
			soft: !0
		},
		fill: .86
	},
	triangle: {
		form: {
			kind: "polygon",
			points: [
				[.5, .06],
				[.98, .9],
				[.02, .9]
			]
		},
		fill: .9
	},
	diamond: {
		form: {
			kind: "polygon",
			points: [
				[.5, 0],
				[1, .5],
				[.5, 1],
				[0, .5]
			]
		},
		fill: .86
	},
	star: {
		form: {
			kind: "polygon",
			points: tr(5, .46)
		},
		fill: .98
	},
	plus: {
		form: {
			kind: "polygon",
			points: [
				[.34, 0],
				[.66, 0],
				[.66, .34],
				[1, .34],
				[1, .66],
				[.66, .66],
				[.66, 1],
				[.34, 1],
				[.34, .66],
				[0, .66],
				[0, .34],
				[.34, .34]
			]
		},
		fill: .82
	},
	ring: {
		form: {
			kind: "ring",
			width: .3
		},
		fill: .78
	},
	dash: {
		form: {
			kind: "polygon",
			points: [
				[0, .34],
				[1, .34],
				[1, .66],
				[0, .66]
			]
		},
		fill: .84
	}
};
function rr(e, t) {
	return e.map(([e, n]) => t === "%" ? `${(e * 100).toFixed(1)}% ${(n * 100).toFixed(1)}%` : `${(e * t).toFixed(2)},${(n * t).toFixed(2)}`).join(t === "%" ? ", " : " ");
}
// demos/materials/dots-engine/vendor/dots-engine/src/dot-matrix/dot-matrix-lattice.ts
var ir = Math.sqrt(3) / 2;
function ar(e) {
	return (t, n, r, i, a) => {
		let o = (Math.min(r, i) + a) * e, s = Math.max(Math.abs(t) - (r + a - o), 0), c = Math.max(Math.abs(n) - (i + a - o), 0);
		return Math.hypot(s, c) <= o;
	};
}
var or = {
	rect: () => !0,
	circle: (e, t, n, r, i) => Math.hypot(e, t) <= Math.min(n, r) + i,
	ring: (e, t, n, r, i) => {
		let a = Math.min(n, r) + i, o = Math.hypot(e, t);
		return o <= a && o >= a * .5;
	},
	rounded: ar(.55),
	capsule: ar(1)
}, sr = /* @__PURE__ */ new Map();
function cr(e) {
	let t = Math.max(1, Math.round(e.cols)), n = Math.max(1, Math.round(e.rows)), r = e.mask ?? "rect", i = e.hex === !0, a = `${t}x${n}:${r}${i ? ":hex" : ""}`, o = sr.get(a);
	if (o !== void 0) return o;
	let s = i ? ir : 1, c = i ? .25 : 0, l = 2 / Math.max(t - 1 + c * 2, (n - 1) * s, 1), u = ((t - 1) / 2 + c) * l, d = (n - 1) / 2 * l * s, f = [], p = [], m = [], h = [];
	for (let e = 0; e < n; e += 1) {
		let a = (i && e % 2 == 1 ? .5 : 0) - c;
		for (let i = 0; i < t; i += 1) {
			let o = (i + a - (t - 1) / 2) * l, c = (e - (n - 1) / 2) * l * s;
			or[r](o, c, u, d, l * .5) && (f.push(i), p.push(e), m.push(o), h.push(c));
		}
	}
	let g = {
		cols: t,
		rows: n,
		mask: r,
		hex: i,
		count: m.length,
		xs: Int16Array.from(f),
		ys: Int16Array.from(p),
		us: Float32Array.from(m),
		vs: Float32Array.from(h),
		unit: l,
		width: u,
		height: d,
		rowStep: s,
		key: a
	};
	return sr.set(a, g), g;
}
function lr(e, t) {
	return t / ((e.rows - 1) * e.rowStep + 1);
}
function ur(e, t) {
	let n = lr(e, t);
	return {
		width: (e.cols + (e.hex ? .5 : 0)) * n,
		height: t
	};
}
function dr(e, t) {
	let n = e.width + e.unit / 2, r = e.height + e.unit / 2;
	return [((e.us[t] ?? 0) + n) / (2 * n), ((e.vs[t] ?? 0) + r) / (2 * r)];
}
var fr = [
	"square",
	"circle",
	"rounded",
	"ring",
	"capsule",
	"bar",
	"hex"
], pr = {
	square: (e) => ({
		cols: e,
		rows: e
	}),
	circle: (e) => ({
		cols: e,
		rows: e,
		mask: "circle"
	}),
	rounded: (e) => ({
		cols: e,
		rows: e,
		mask: "rounded"
	}),
	ring: (e) => ({
		cols: e,
		rows: e,
		mask: "ring"
	}),
	capsule: (e) => ({
		cols: e * 2 + 1,
		rows: e,
		mask: "capsule"
	}),
	bar: (e) => ({
		cols: e * 3,
		rows: e
	}),
	hex: (e) => ({
		cols: e,
		rows: e + 2,
		mask: "circle",
		hex: !0
	})
}, mr = 4;
function hr(e, t) {
	let n = Math.floor(e / mr);
	return Math.max(3, Math.min(t % 2 == 0 ? t - 1 : t, n % 2 == 0 ? n - 1 : n));
}
function gr(e, t) {
	return cr(typeof e == "string" ? pr[e](t) : e);
}
// demos/materials/dots-engine/vendor/dots-engine/src/dot-matrix/dot-matrix-look.ts
var D = {
	floor: {
		light: .12,
		dark: .14,
		smallLight: .08,
		smallDark: .1,
		smallPitch: 5
	},
	core: {
		light: .7,
		dark: .25
	},
	halo: {
		tight: {
			reach: .35,
			light: .3,
			dark: .9
		},
		wide: {
			reach: 1.1,
			light: .15,
			dark: .55
		}
	},
	blur: {
		share: .08,
		max: 3
	}
};
function _r(e, t) {
	let n = e < D.floor.smallPitch;
	return t ? n ? D.floor.smallDark : D.floor.dark : n ? D.floor.smallLight : D.floor.light;
}
function vr(e, t) {
	let { form: n } = nr[e];
	return n.kind === "box" && n.soft === !0 ? Math.min(t * D.blur.share, D.blur.max) : 0;
}
var yr = .62;
function br(e) {
	return e <= .62 ? 0 : (e - yr) / .38;
}
function xr(e, t = "transparent") {
	return `color-mix(in oklab, currentColor ${Math.round(e)}%, ${t})`;
}
function Sr(e) {
	return {
		tight: `light-dark(${xr(100 * D.halo.tight.light * e)}, ${xr(100 * D.halo.tight.dark * e)})`,
		wide: `light-dark(${xr(100 * D.halo.wide.light * e)}, ${xr(100 * D.halo.wide.dark * e)})`
	};
}
function Cr(e, t = 1) {
	return `light-dark(${xr(100 * _r(e, !1) * t)}, ${xr(100 * _r(e, !0) * t)})`;
}
var wr = `light-dark(${xr(100 * D.core.light, "black")}, ${xr(100 * D.core.dark, "white")})`;
function Tr(e, t, n) {
	let { form: r } = nr[e];
	return r.kind === "ring" ? {
		background: "transparent",
		border: `${(n * r.width).toFixed(2)}px solid ${t}`,
		"border-radius": "50%",
		"clip-path": "none"
	} : r.kind === "polygon" ? {
		background: t,
		border: "0",
		"border-radius": "0",
		"clip-path": `polygon(${rr(r.points, "%")})`
	} : {
		background: t,
		border: "0",
		"border-radius": `${r.corner * 100}%`,
		"clip-path": "none"
	};
}
function Er(e, t, n, r = 1) {
	let i = n * nr[e].fill, a = (n * D.halo.tight.reach * t).toFixed(2), o = (n * D.halo.wide.reach * t).toFixed(2), s = {
		position: "absolute",
		inset: "0",
		"box-sizing": "border-box"
	}, c = Sr(t), l = vr(e, n), u = nr[e].form.kind === "polygon", d = {
		position: "absolute",
		width: `${i.toFixed(2)}px`,
		height: `${i.toFixed(2)}px`,
		translate: "-50% -50%",
		filter: l > 0 ? `blur(${l.toFixed(2)}px)` : "none"
	};
	if (u) return {
		cell: d,
		floor: {
			...s,
			...Tr(e, Cr(n, r), i)
		},
		light: {
			...s,
			filter: t > 0 ? `drop-shadow(0 0 ${a}px ${c.tight}) drop-shadow(0 0 ${o}px ${c.wide})` : "none"
		},
		mark: {
			...s,
			...Tr(e, "currentColor", i)
		},
		core: {
			...s,
			...Tr(e, wr, i)
		}
	};
	let { form: f } = nr[e], p = f.kind === "ring" ? { inset: `-${(i * f.width).toFixed(2)}px` } : {};
	return {
		cell: {
			...d,
			...Tr(e, Cr(n, r), i),
			"box-sizing": "border-box"
		},
		floor: void 0,
		light: {
			...s,
			...p,
			...Tr(e, "currentColor", i),
			"box-shadow": t > 0 ? `0 0 ${a}px ${c.tight}, 0 0 ${o}px ${c.wide}` : "none"
		},
		mark: void 0,
		core: {
			...s,
			...p,
			...Tr(e, wr, i)
		}
	};
}
function Dr(e, t) {
	let [n, r] = dr(e, t);
	return {
		left: `${(n * 100).toFixed(3)}%`,
		top: `${(r * 100).toFixed(3)}%`
	};
}
function Or(e, t, n) {
	return e <= 1 ? +(t === 0) : Math.max(0, 1 - Math.abs(n * (e - 1) - t));
}
// demos/materials/dots-engine/vendor/dots-engine/src/dot-matrix/dot-matrix-messages.ts
var kr = {
	loading: "Loading",
	success: "Done",
	failure: "Something went wrong"
};
// ../../../../../AppData/Local/Temp/web-atlas-dots-engine-official/dependencies/node_modules/@ui-sdk/core/dist/foundation/kernel/inline-style.js
function Ar(e) {
	let t = "";
	for (let n in e) {
		let r = e[n];
		r !== void 0 && (t += `${t ? ";" : ""}${n}:${r}`);
	}
	return t;
}
// demos/materials/dots-engine/vendor/dots-engine/src/dot-matrix/dot-matrix-ease.ts
var jr = {
	linear: (e) => e,
	in: (e) => e * e * e,
	out: (e) => 1 - (1 - e) ** 3,
	inOut: (e) => e < .5 ? 4 * e * e * e : 1 - (-2 * e + 2) ** 3 / 2,
	sine: (e) => .5 - Math.cos(Math.PI * e) / 2,
	outBack: (e) => 1 + 2.70158 * (e - 1) ** 3 + 1.70158 * (e - 1) ** 2,
	spring: (e) => 1 - Math.cos(e * Math.PI * 4.5) * Math.exp(-e * 6)
};
Object.keys(jr).filter((e) => e in jr);
function Mr(e, t, n) {
	let [r] = e;
	if (r === void 0 || n <= r[0]) return r?.[1] ?? 0;
	for (let r = 1; r < e.length; r += 1) {
		let i = e[r], a = e[r - 1];
		if (i !== void 0 && a !== void 0 && n <= i[0]) return a[1] + (i[1] - a[1]) * t((n - a[0]) / (i[0] - a[0] || 1));
	}
	return e.at(-1)?.[1] ?? r[1];
}
// demos/materials/dots-engine/vendor/dots-engine/src/dot-matrix/dot-matrix-field.ts
function Nr() {
	return {
		t: 0,
		input: 0,
		u: 0,
		v: 0,
		unit: 1,
		width: 1,
		height: 1,
		index: 0,
		col: 0,
		row: 0,
		i: 0,
		count: 1,
		seed: 0,
		lattice: void 0,
		frames: 1
	};
}
function Pr(e, t, n) {
	e.lattice = t, e.index = n, e.u = t.us[n] ?? 0, e.v = t.vs[n] ?? 0, e.col = t.xs[n] ?? 0, e.row = t.ys[n] ?? 0, e.unit = t.unit, e.width = t.width, e.height = t.height;
}
function O(e) {
	return e < 0 ? 0 : e > 1 ? 1 : e;
}
function Fr(e, t, n) {
	let r = O((n - e) / (t - e || 1));
	return r * r * (3 - 2 * r);
}
function Ir(e, t) {
	return (e % t + t) % t;
}
function k(e, t, n) {
	return e + (t - e) * n;
}
function Lr(e) {
	let t = Math.sin(e * 127.1 + 311.7) * 43758.5453;
	return t - Math.floor(t);
}
function Rr(e, t, n) {
	return Lr(e * 57 + t * 113 + n * 199);
}
function zr(e) {
	return .5 - Math.cos(Math.PI * e) / 2;
}
function Br(e, t, n, r = 0) {
	let i = Math.floor(e), a = Math.floor(t), o = Math.floor(n), s = zr(e - i), c = zr(t - a), l = r > 0 ? Ir(o, r) : o, u = r > 0 ? Ir(o + 1, r) : o + 1, d = (e) => k(k(Rr(i, a, e), Rr(i + 1, a, e), s), k(Rr(i, a + 1, e), Rr(i + 1, a + 1, e), s), c);
	return k(d(l), d(u), zr(n - o));
}
var Vr = {
	"5x7": {
		width: 5,
		height: 7,
		glyphs: {
			" ": [
				"00000",
				"00000",
				"00000",
				"00000",
				"00000",
				"00000",
				"00000"
			],
			"!": [
				"00100",
				"00100",
				"00100",
				"00100",
				"00000",
				"00000",
				"00100"
			],
			"\"": [
				"01010",
				"01010",
				"01010",
				"00000",
				"00000",
				"00000",
				"00000"
			],
			"#": [
				"01010",
				"01010",
				"11111",
				"01010",
				"11111",
				"01010",
				"01010"
			],
			$: [
				"00100",
				"01111",
				"10100",
				"01110",
				"00101",
				"11110",
				"00100"
			],
			"%": [
				"11000",
				"11001",
				"00010",
				"00100",
				"01000",
				"10011",
				"00011"
			],
			"&": [
				"01100",
				"10010",
				"10100",
				"01000",
				"10101",
				"10010",
				"01101"
			],
			"'": [
				"01100",
				"00100",
				"01000",
				"00000",
				"00000",
				"00000",
				"00000"
			],
			"(": [
				"00010",
				"00100",
				"01000",
				"01000",
				"01000",
				"00100",
				"00010"
			],
			")": [
				"01000",
				"00100",
				"00010",
				"00010",
				"00010",
				"00100",
				"01000"
			],
			"*": [
				"00000",
				"00100",
				"10101",
				"01110",
				"10101",
				"00100",
				"00000"
			],
			"+": [
				"00000",
				"00100",
				"00100",
				"11111",
				"00100",
				"00100",
				"00000"
			],
			",": [
				"00000",
				"00000",
				"00000",
				"00000",
				"01100",
				"00100",
				"01000"
			],
			"-": [
				"00000",
				"00000",
				"00000",
				"11111",
				"00000",
				"00000",
				"00000"
			],
			".": [
				"00000",
				"00000",
				"00000",
				"00000",
				"00000",
				"01100",
				"01100"
			],
			"/": [
				"00000",
				"00001",
				"00010",
				"00100",
				"01000",
				"10000",
				"00000"
			],
			0: [
				"01110",
				"10001",
				"10011",
				"10101",
				"11001",
				"10001",
				"01110"
			],
			1: [
				"00100",
				"01100",
				"00100",
				"00100",
				"00100",
				"00100",
				"01110"
			],
			2: [
				"01110",
				"10001",
				"00001",
				"00010",
				"00100",
				"01000",
				"11111"
			],
			3: [
				"11111",
				"00010",
				"00100",
				"00010",
				"00001",
				"10001",
				"01110"
			],
			4: [
				"00010",
				"00110",
				"01010",
				"10010",
				"11111",
				"00010",
				"00010"
			],
			5: [
				"11111",
				"10000",
				"11110",
				"00001",
				"00001",
				"10001",
				"01110"
			],
			6: [
				"00110",
				"01000",
				"10000",
				"11110",
				"10001",
				"10001",
				"01110"
			],
			7: [
				"11111",
				"00001",
				"00010",
				"00100",
				"01000",
				"01000",
				"01000"
			],
			8: [
				"01110",
				"10001",
				"10001",
				"01110",
				"10001",
				"10001",
				"01110"
			],
			9: [
				"01110",
				"10001",
				"10001",
				"01111",
				"00001",
				"00010",
				"01100"
			],
			":": [
				"00000",
				"01100",
				"01100",
				"00000",
				"01100",
				"01100",
				"00000"
			],
			";": [
				"00000",
				"01100",
				"01100",
				"00000",
				"01100",
				"00100",
				"01000"
			],
			"<": [
				"00010",
				"00100",
				"01000",
				"10000",
				"01000",
				"00100",
				"00010"
			],
			"=": [
				"00000",
				"00000",
				"11111",
				"00000",
				"11111",
				"00000",
				"00000"
			],
			">": [
				"01000",
				"00100",
				"00010",
				"00001",
				"00010",
				"00100",
				"01000"
			],
			"?": [
				"01110",
				"10001",
				"00001",
				"00010",
				"00100",
				"00000",
				"00100"
			],
			"@": [
				"01110",
				"10001",
				"00001",
				"01101",
				"10101",
				"10101",
				"01110"
			],
			A: [
				"01110",
				"10001",
				"10001",
				"10001",
				"11111",
				"10001",
				"10001"
			],
			B: [
				"11110",
				"10001",
				"10001",
				"11110",
				"10001",
				"10001",
				"11110"
			],
			C: [
				"01110",
				"10001",
				"10000",
				"10000",
				"10000",
				"10001",
				"01110"
			],
			D: [
				"11100",
				"10010",
				"10001",
				"10001",
				"10001",
				"10010",
				"11100"
			],
			E: [
				"11111",
				"10000",
				"10000",
				"11110",
				"10000",
				"10000",
				"11111"
			],
			F: [
				"11111",
				"10000",
				"10000",
				"11110",
				"10000",
				"10000",
				"10000"
			],
			G: [
				"01110",
				"10001",
				"10000",
				"10111",
				"10001",
				"10001",
				"01111"
			],
			H: [
				"10001",
				"10001",
				"10001",
				"11111",
				"10001",
				"10001",
				"10001"
			],
			I: [
				"01110",
				"00100",
				"00100",
				"00100",
				"00100",
				"00100",
				"01110"
			],
			J: [
				"00111",
				"00010",
				"00010",
				"00010",
				"00010",
				"10010",
				"01100"
			],
			K: [
				"10001",
				"10010",
				"10100",
				"11000",
				"10100",
				"10010",
				"10001"
			],
			L: [
				"10000",
				"10000",
				"10000",
				"10000",
				"10000",
				"10000",
				"11111"
			],
			M: [
				"10001",
				"11011",
				"10101",
				"10101",
				"10001",
				"10001",
				"10001"
			],
			N: [
				"10001",
				"10001",
				"11001",
				"10101",
				"10011",
				"10001",
				"10001"
			],
			O: [
				"01110",
				"10001",
				"10001",
				"10001",
				"10001",
				"10001",
				"01110"
			],
			P: [
				"11110",
				"10001",
				"10001",
				"11110",
				"10000",
				"10000",
				"10000"
			],
			Q: [
				"01110",
				"10001",
				"10001",
				"10001",
				"10101",
				"10010",
				"01101"
			],
			R: [
				"11110",
				"10001",
				"10001",
				"11110",
				"10100",
				"10010",
				"10001"
			],
			S: [
				"01111",
				"10000",
				"10000",
				"01110",
				"00001",
				"00001",
				"11110"
			],
			T: [
				"11111",
				"00100",
				"00100",
				"00100",
				"00100",
				"00100",
				"00100"
			],
			U: [
				"10001",
				"10001",
				"10001",
				"10001",
				"10001",
				"10001",
				"01110"
			],
			V: [
				"10001",
				"10001",
				"10001",
				"10001",
				"10001",
				"01010",
				"00100"
			],
			W: [
				"10001",
				"10001",
				"10001",
				"10101",
				"10101",
				"10101",
				"01010"
			],
			X: [
				"10001",
				"10001",
				"01010",
				"00100",
				"01010",
				"10001",
				"10001"
			],
			Y: [
				"10001",
				"10001",
				"10001",
				"01010",
				"00100",
				"00100",
				"00100"
			],
			Z: [
				"11111",
				"00001",
				"00010",
				"00100",
				"01000",
				"10000",
				"11111"
			],
			"[": [
				"01110",
				"01000",
				"01000",
				"01000",
				"01000",
				"01000",
				"01110"
			],
			"\\": [
				"00000",
				"10000",
				"01000",
				"00100",
				"00010",
				"00001",
				"00000"
			],
			"]": [
				"01110",
				"00010",
				"00010",
				"00010",
				"00010",
				"00010",
				"01110"
			],
			"^": [
				"00100",
				"01010",
				"10001",
				"00000",
				"00000",
				"00000",
				"00000"
			],
			_: [
				"00000",
				"00000",
				"00000",
				"00000",
				"00000",
				"00000",
				"11111"
			],
			"`": [
				"01000",
				"00100",
				"00010",
				"00000",
				"00000",
				"00000",
				"00000"
			],
			a: [
				"00000",
				"00000",
				"01110",
				"00001",
				"01111",
				"10001",
				"01111"
			],
			b: [
				"10000",
				"10000",
				"10110",
				"11001",
				"10001",
				"10001",
				"11110"
			],
			c: [
				"00000",
				"00000",
				"01110",
				"10000",
				"10000",
				"10001",
				"01110"
			],
			d: [
				"00001",
				"00001",
				"01101",
				"10011",
				"10001",
				"10001",
				"01111"
			],
			e: [
				"00000",
				"00000",
				"01110",
				"10001",
				"11111",
				"10000",
				"01110"
			],
			f: [
				"00110",
				"01001",
				"01000",
				"11100",
				"01000",
				"01000",
				"01000"
			],
			g: [
				"00000",
				"01111",
				"10001",
				"10001",
				"01111",
				"00001",
				"01110"
			],
			h: [
				"10000",
				"10000",
				"10110",
				"11001",
				"10001",
				"10001",
				"10001"
			],
			i: [
				"00100",
				"00000",
				"01100",
				"00100",
				"00100",
				"00100",
				"01110"
			],
			j: [
				"00010",
				"00000",
				"00110",
				"00010",
				"00010",
				"10010",
				"01100"
			],
			k: [
				"10000",
				"10000",
				"10010",
				"10100",
				"11000",
				"10100",
				"10010"
			],
			l: [
				"01100",
				"00100",
				"00100",
				"00100",
				"00100",
				"00100",
				"01110"
			],
			m: [
				"00000",
				"00000",
				"11010",
				"10101",
				"10101",
				"10001",
				"10001"
			],
			n: [
				"00000",
				"00000",
				"10110",
				"11001",
				"10001",
				"10001",
				"10001"
			],
			o: [
				"00000",
				"00000",
				"01110",
				"10001",
				"10001",
				"10001",
				"01110"
			],
			p: [
				"00000",
				"11110",
				"10001",
				"10001",
				"11110",
				"10000",
				"10000"
			],
			q: [
				"00000",
				"01111",
				"10001",
				"10001",
				"01111",
				"00001",
				"00001"
			],
			r: [
				"00000",
				"00000",
				"10110",
				"11001",
				"10000",
				"10000",
				"10000"
			],
			s: [
				"00000",
				"00000",
				"01110",
				"10000",
				"01110",
				"00001",
				"11110"
			],
			t: [
				"01000",
				"01000",
				"11100",
				"01000",
				"01000",
				"01001",
				"00110"
			],
			u: [
				"00000",
				"00000",
				"10001",
				"10001",
				"10001",
				"10011",
				"01101"
			],
			v: [
				"00000",
				"00000",
				"10001",
				"10001",
				"10001",
				"01010",
				"00100"
			],
			w: [
				"00000",
				"00000",
				"10001",
				"10001",
				"10101",
				"10101",
				"01010"
			],
			x: [
				"00000",
				"00000",
				"10001",
				"01010",
				"00100",
				"01010",
				"10001"
			],
			y: [
				"00000",
				"10001",
				"10001",
				"10001",
				"01111",
				"00001",
				"01110"
			],
			z: [
				"00000",
				"00000",
				"11111",
				"00010",
				"00100",
				"01000",
				"11111"
			],
			"{": [
				"00010",
				"00100",
				"00100",
				"01000",
				"00100",
				"00100",
				"00010"
			],
			"|": [
				"00100",
				"00100",
				"00100",
				"00100",
				"00100",
				"00100",
				"00100"
			],
			"}": [
				"01000",
				"00100",
				"00100",
				"00010",
				"00100",
				"00100",
				"01000"
			],
			"~": [
				"00000",
				"00000",
				"01000",
				"10101",
				"00010",
				"00000",
				"00000"
			],
			"°": [
				"01100",
				"10010",
				"10010",
				"01100",
				"00000",
				"00000",
				"00000"
			],
			"•": [
				"00000",
				"00000",
				"01110",
				"01110",
				"01110",
				"00000",
				"00000"
			],
			"…": [
				"00000",
				"00000",
				"00000",
				"00000",
				"00000",
				"00000",
				"10101"
			],
			"→": [
				"00000",
				"00100",
				"00010",
				"11111",
				"00010",
				"00100",
				"00000"
			],
			"←": [
				"00000",
				"00100",
				"01000",
				"11111",
				"01000",
				"00100",
				"00000"
			],
			"✓": [
				"00000",
				"00001",
				"00001",
				"00010",
				"10100",
				"01000",
				"00000"
			],
			"✗": [
				"00000",
				"10001",
				"01010",
				"00100",
				"01010",
				"10001",
				"00000"
			]
		}
	},
	"3x5": {
		width: 3,
		height: 5,
		glyphs: {
			" ": [
				"000",
				"000",
				"000",
				"000",
				"000"
			],
			0: [
				"111",
				"101",
				"101",
				"101",
				"111"
			],
			1: [
				"010",
				"110",
				"010",
				"010",
				"111"
			],
			2: [
				"111",
				"001",
				"111",
				"100",
				"111"
			],
			3: [
				"111",
				"001",
				"111",
				"001",
				"111"
			],
			4: [
				"101",
				"101",
				"111",
				"001",
				"001"
			],
			5: [
				"111",
				"100",
				"111",
				"001",
				"111"
			],
			6: [
				"111",
				"100",
				"111",
				"101",
				"111"
			],
			7: [
				"111",
				"001",
				"001",
				"001",
				"001"
			],
			8: [
				"111",
				"101",
				"111",
				"101",
				"111"
			],
			9: [
				"111",
				"101",
				"111",
				"001",
				"111"
			],
			A: [
				"010",
				"101",
				"111",
				"101",
				"101"
			],
			B: [
				"110",
				"101",
				"110",
				"101",
				"110"
			],
			C: [
				"011",
				"100",
				"100",
				"100",
				"011"
			],
			D: [
				"110",
				"101",
				"101",
				"101",
				"110"
			],
			E: [
				"111",
				"100",
				"110",
				"100",
				"111"
			],
			F: [
				"111",
				"100",
				"110",
				"100",
				"100"
			],
			G: [
				"011",
				"100",
				"101",
				"101",
				"011"
			],
			H: [
				"101",
				"101",
				"111",
				"101",
				"101"
			],
			I: [
				"111",
				"010",
				"010",
				"010",
				"111"
			],
			J: [
				"001",
				"001",
				"001",
				"101",
				"010"
			],
			K: [
				"101",
				"101",
				"110",
				"101",
				"101"
			],
			L: [
				"100",
				"100",
				"100",
				"100",
				"111"
			],
			M: [
				"101",
				"111",
				"111",
				"101",
				"101"
			],
			N: [
				"110",
				"101",
				"101",
				"101",
				"101"
			],
			O: [
				"010",
				"101",
				"101",
				"101",
				"010"
			],
			P: [
				"110",
				"101",
				"110",
				"100",
				"100"
			],
			Q: [
				"010",
				"101",
				"101",
				"110",
				"011"
			],
			R: [
				"110",
				"101",
				"110",
				"101",
				"101"
			],
			S: [
				"011",
				"100",
				"010",
				"001",
				"110"
			],
			T: [
				"111",
				"010",
				"010",
				"010",
				"010"
			],
			U: [
				"101",
				"101",
				"101",
				"101",
				"111"
			],
			V: [
				"101",
				"101",
				"101",
				"101",
				"010"
			],
			W: [
				"101",
				"101",
				"111",
				"111",
				"101"
			],
			X: [
				"101",
				"101",
				"010",
				"101",
				"101"
			],
			Y: [
				"101",
				"101",
				"010",
				"010",
				"010"
			],
			Z: [
				"111",
				"001",
				"010",
				"100",
				"111"
			],
			".": [
				"000",
				"000",
				"000",
				"000",
				"010"
			],
			",": [
				"000",
				"000",
				"000",
				"010",
				"100"
			],
			":": [
				"000",
				"010",
				"000",
				"010",
				"000"
			],
			";": [
				"000",
				"010",
				"000",
				"010",
				"100"
			],
			"!": [
				"010",
				"010",
				"010",
				"000",
				"010"
			],
			"?": [
				"110",
				"001",
				"010",
				"000",
				"010"
			],
			"-": [
				"000",
				"000",
				"111",
				"000",
				"000"
			],
			"+": [
				"000",
				"010",
				"111",
				"010",
				"000"
			],
			"=": [
				"000",
				"111",
				"000",
				"111",
				"000"
			],
			"/": [
				"001",
				"001",
				"010",
				"100",
				"100"
			],
			"%": [
				"101",
				"001",
				"010",
				"100",
				"101"
			],
			"(": [
				"010",
				"100",
				"100",
				"100",
				"010"
			],
			")": [
				"010",
				"001",
				"001",
				"001",
				"010"
			],
			"'": [
				"010",
				"010",
				"000",
				"000",
				"000"
			],
			"\"": [
				"101",
				"101",
				"000",
				"000",
				"000"
			],
			"#": [
				"101",
				"111",
				"101",
				"111",
				"101"
			],
			"*": [
				"000",
				"101",
				"010",
				"101",
				"000"
			],
			"<": [
				"001",
				"010",
				"100",
				"010",
				"001"
			],
			">": [
				"100",
				"010",
				"001",
				"010",
				"100"
			],
			_: [
				"000",
				"000",
				"000",
				"000",
				"111"
			]
		}
	}
};
function Hr(e, t) {
	return e.glyphs[t] ?? e.glyphs[t.toUpperCase()] ?? e.glyphs["?"] ?? Array.from({ length: e.height }, () => "0".repeat(e.width));
}
// demos/materials/dots-engine/vendor/dots-engine/src/dot-matrix/dot-matrix-image.ts
function Ur(e, t, n) {
	let r = new Float64Array((t + 1) * (n + 1));
	for (let i = 0; i < n; i += 1) {
		let n = 0;
		for (let a = 0; a < t; a += 1) {
			let o = (i * t + a) * 4, s = (.2126 * (e[o] ?? 0) + .7152 * (e[o + 1] ?? 0) + .0722 * (e[o + 2] ?? 0)) / 255;
			n += s * ((e[o + 3] ?? 0) / 255), r[(i + 1) * (t + 1) + a + 1] = (r[i * (t + 1) + a + 1] ?? 0) + n;
		}
	}
	return r;
}
var Wr = 256;
async function Gr(e) {
	if (typeof createImageBitmap != "function" || typeof OffscreenCanvas != "function") return {
		width: 1,
		height: 1,
		sums: /* @__PURE__ */ new Float64Array(4)
	};
	let t = await fetch(e);
	if (!t.ok) throw Error(`Dot Matrix: the image "${e.slice(0, 80)}" did not load (${t.status}).`);
	let n = await createImageBitmap(await t.blob()), r = Math.min(1, Wr / Math.max(n.width, n.height)), i = Math.max(1, Math.round(n.width * r)), a = Math.max(1, Math.round(n.height * r)), o = new OffscreenCanvas(i, a).getContext("2d");
	if (o === null) throw Error("Dot Matrix: no 2D canvas context to read an image.");
	return o.drawImage(n, 0, 0, i, a), n.close(), {
		width: i,
		height: a,
		sums: Ur(o.getImageData(0, 0, i, a).data, i, a)
	};
}
function Kr(e, t, n) {
	let r = Math.max(0, Math.min(e.width, Math.round(t))), i = Math.max(0, Math.min(e.height, Math.round(n)));
	return e.sums[i * (e.width + 1) + r] ?? 0;
}
function qr(e, t) {
	let n = 2 * t.width + t.unit, r = 2 * t.height + t.unit, i = Math.max(n / e.width, r / e.height), a = t.u / i + e.width / 2, o = t.v / i + e.height / 2, s = t.unit / i / 2, [c, l, u, d] = [
		a - s,
		a + s,
		o - s,
		o + s
	], f = Math.max(1, (Math.round(l) - Math.round(c)) * (Math.round(d) - Math.round(u)));
	return O((Kr(e, l, d) - Kr(e, c, d) - Kr(e, l, u) + Kr(e, c, u)) / f);
}
// demos/materials/dots-engine/vendor/dots-engine/src/dot-matrix/dot-matrix-sdf.ts
function Jr(e, t) {
	return Math.atan2(e, -t);
}
function Yr(e, t, n, r, i) {
	let a = Math.abs(e) - n + i, o = Math.abs(t) - r + i;
	return Math.hypot(Math.max(a, 0), Math.max(o, 0)) + Math.min(Math.max(a, o), 0) - i;
}
function Xr(e, t, [n, r], [i, a]) {
	let o = e - n, s = t - r, c = i - n, l = a - r, u = O((o * c + s * l) / (c * c + l * l || 1));
	return Math.hypot(o - c * u, s - l * u);
}
function Zr(e) {
	let t = 0;
	for (let n = 1; n < e.length; n += 1) {
		let r = e[n - 1], i = e[n];
		r !== void 0 && i !== void 0 && (t += Math.hypot(i[0] - r[0], i[1] - r[1]));
	}
	return t;
}
function Qr(e, t, n, r) {
	let i = Zr(n) * O(r), a = Infinity;
	for (let r = 1; r < n.length && i > 0; r += 1) {
		let o = n[r - 1], s = n[r];
		if (o === void 0 || s === void 0) break;
		let c = Math.hypot(s[0] - o[0], s[1] - o[1]), l = Math.min(1, i / (c || 1));
		a = Math.min(a, Xr(e, t, o, [o[0] + (s[0] - o[0]) * l, o[1] + (s[1] - o[1]) * l])), i -= c;
	}
	return a;
}
function $r(e, t, n) {
	let r = n && e[0] !== void 0 ? [...e, e[0]] : e, i = Zr(r) * Ir(t, 1);
	for (let e = 1; e < r.length; e += 1) {
		let t = r[e - 1], n = r[e];
		if (t === void 0 || n === void 0) break;
		let a = Math.hypot(n[0] - t[0], n[1] - t[1]);
		if (i <= a) {
			let e = i / (a || 1);
			return [t[0] + (n[0] - t[0]) * e, t[1] + (n[1] - t[1]) * e];
		}
		i -= a;
	}
	return r.at(-1) ?? [0, 0];
}
function ei(e, t, n, r, i) {
	let a = Math.min(Math.abs(i), Math.PI * 2) / 2, o = Ir(Jr(e, t) - r + Math.PI, Math.PI * 2) - Math.PI;
	if (Math.abs(o) <= a) return Math.abs(Math.hypot(e, t) - n);
	let s = r + Math.sign(o) * a;
	return Math.hypot(e - Math.sin(s) * n, t + Math.cos(s) * n);
}
function ti(e, t, n, r) {
	let i = Math.PI * 2 / Math.max(3, n), a = Ir(Jr(e, t), i) - i / 2;
	return Math.hypot(e, t) * Math.cos(a) - r * Math.cos(i / 2);
}
function ni(e, t, n, r, i) {
	let a = Math.PI * 2 / Math.max(2, n), o = Math.abs(Ir(Jr(e, t) + a / 2, a) - a / 2), s = Math.hypot(e, t), c = Math.sin(o) * s, l = Math.cos(o) * s, u = [Math.sin(a / 2) * r * i, Math.cos(a / 2) * r * i], d = Xr(c, l, [0, r], u);
	return c * (u[1] - r) - (l - r) * u[0] > 0 ? -d : d;
}
function ri(e, t, n) {
	let r = O(.5 + .5 * (t - e) / (n || 1e-6));
	return t + (e - t) * r - n * r * (1 - r);
}
// demos/materials/dots-engine/vendor/dots-engine/src/dot-matrix/dot-matrix-simulate.ts
function ii(e, t) {
	return Lr(t * 1.618034 + e * 1013.7);
}
function ai(e, t, n) {
	return Math.max(n, Math.round(Number.isFinite(e) ? e ?? t : t));
}
function oi(e, t) {
	return Number.isFinite(e) ? e ?? t : t;
}
function si(e, t, n, r, i) {
	for (let a = 0; a < i; a += 1) {
		let o = (a + i - 1) % i * r, s = a * r, c = (a + 1) % i * r;
		for (let i = 0; i < r; i += 1) {
			let a = (i + r - 1) % r, l = (i + 1) % r, u = (e[t + o + a] ?? 0) + (e[t + o + i] ?? 0) + (e[t + o + l] ?? 0) + (e[t + s + a] ?? 0) + (e[t + s + l] ?? 0) + (e[t + c + a] ?? 0) + (e[t + c + i] ?? 0) + (e[t + c + l] ?? 0), d = (e[t + s + i] ?? 0) === 1;
			e[n + s + i] = u === 3 || d && u === 2 ? 1 : 0;
		}
	}
}
function ci(e, t, n, r) {
	for (let i = 0; i < r; i += 1) if (e[t + i] !== e[n + i]) return !1;
	return !0;
}
function li(e, t) {
	let { cols: n, rows: r, cells: i, frames: a, total: o, seed: s, light: c } = e, l = O(oi(t.density, .35)), u = a / ai(t.steps, 12, 1), d = Math.ceil(o / u) + 2, f = new Uint8Array(i * d);
	for (let e = 0; e < i; e += 1) f[e] = +(ii(s, e) < l);
	let p = Math.max(3, Math.round(i * .04));
	for (let e = 1; e < d; e += 1) {
		let t = e * i;
		si(f, t - i, t, n, r);
		let a = 0;
		for (let e = 0; e < i; e += 1) a += f[t + e] ?? 0;
		let o = ci(f, t, t - i, i), c = e >= 2 && ci(f, t, t - i * 2, i);
		if (a < p || o || c) for (let n = 0; n < i; n += 1) ii(s, e * 7919 + n) < l * .4 && (f[t + n] = 1);
	}
	for (let e = 0; e < o; e += 1) {
		let t = e / u, n = Math.floor(t), r = Fr(0, 1, t - n), a = n * i, o = e * i;
		for (let e = 0; e < i; e += 1) c[o + e] = k(f[a + e] ?? 0, f[a + i + e] ?? 0, r);
	}
}
var ui = .55, di = .68, fi = .45, pi = 2;
function mi(e, t, n, r, i) {
	let a = n + t + i;
	return r + i < 0 || r + i >= t || e[a] !== 0 ? !1 : (e[n] = 0, e[a] = 1, !0);
}
function hi(e, t, n, r) {
	let i = r % 2 == 1;
	for (let a = n - 2; a >= 0; --a) for (let n = 0; n < t; n += 1) {
		let o = i ? t - 1 - n : n, s = a * t + o;
		if (e[s] !== 1) continue;
		let c = s + t;
		if (e[c] === 0) {
			e[s] = 0, e[c] = 1;
			continue;
		}
		let l = (o + a + r) % 2 == 0 ? 1 : -1;
		mi(e, t, s, o, l) || mi(e, t, s, o, -l);
	}
}
function gi(e, t) {
	let { cols: n, rows: r, cells: i, frames: a, total: o, seed: s, light: c } = e, l = Math.max(0, oi(t.rate, .5)), u = Math.max(1, Math.round(a * ui)), d = Math.round(a * di), f = O(l * r * pi / u), p = new Uint8Array(i), m = new Uint8Array(i), h = (r - 1) * n;
	for (let e = 0; e < o; e += 1) {
		let t = e % pi;
		if (t === 0) {
			m.set(p);
			let t = e % a;
			if (t >= d && p.fill(0, h, i), hi(p, n, r, e / pi), t < u) for (let t = 0; t < n; t += 1) p[t] === 0 && ii(s, e * n + t) < f && (p[t] = 1);
		}
		let o = (t + 1) / pi, l = e * i;
		for (let t = 0; t < i; t += 1) {
			let n = e > 0 ? (c[l - i + t] ?? 0) * fi : 0;
			c[l + t] = Math.max(k(m[t] ?? 0, p[t] ?? 0, o), n);
		}
	}
}
function _i(e, t) {
	return e - t * Math.round(e / t);
}
var vi = {
	see: 4,
	avoid: 1.6,
	fastest: .3,
	slowest: .14,
	align: .06,
	cohere: .01,
	separate: .05,
	wander: .025
};
function yi(e, t, n) {
	let { count: r, px: i, py: a, vx: o, vy: s, spanU: c, spanV: l, unit: u } = e, d = vi.see * u, f = vi.avoid * u;
	for (let e = 0; e < r; e += 1) {
		let p = i[e] ?? 0, m = a[e] ?? 0, h = 0, g = 0, _ = 0, v = 0, y = 0, b = 0, ee = 0;
		for (let t = 0; t < r; t += 1) {
			if (t === e) continue;
			let n = _i((i[t] ?? 0) - p, c), r = _i((a[t] ?? 0) - m, l), u = Math.hypot(n, r);
			if (u < d && (h += 1, g += o[t] ?? 0, _ += s[t] ?? 0, v += n, y += r), u < f && u > 0) {
				let e = (f - u) / (f * u);
				b -= n * e, ee -= r * e;
			}
		}
		let te = b * vi.separate * u, ne = ee * vi.separate * u;
		h > 0 && (te += (g / h - (o[e] ?? 0)) * vi.align + v / h * vi.cohere, ne += (_ / h - (s[e] ?? 0)) * vi.align + y / h * vi.cohere);
		let re = (ii(t, n * 97 + e) - .5) * Math.PI * 2;
		te += Math.cos(re) * vi.wander * u, ne += Math.sin(re) * vi.wander * u;
		let x = (o[e] ?? 0) + te, ie = (s[e] ?? 0) + ne, ae = Math.hypot(x, ie) || 1, oe = Math.min(vi.fastest * u, Math.max(vi.slowest * u, ae)) / ae;
		x *= oe, ie *= oe, o[e] = x, s[e] = ie;
	}
	for (let e = 0; e < r; e += 1) i[e] = Ir((i[e] ?? 0) + (o[e] ?? 0) + c / 2, c) - c / 2, a[e] = Ir((a[e] ?? 0) + (s[e] ?? 0) + l / 2, l) - l / 2;
}
var bi = 60, xi = .6;
function Si(e, t, n) {
	let { cols: r, cells: i, total: a, seed: o, light: s } = e, c = ai(n.count, 6, 1), { unit: l } = t, u = {
		count: c,
		px: new Float32Array(c),
		py: new Float32Array(c),
		vx: new Float32Array(c),
		vy: new Float32Array(c),
		spanU: t.width * 2 + l,
		spanV: t.height * 2 + l * t.rowStep,
		unit: l
	};
	for (let e = 0; e < c; e += 1) {
		u.px[e] = (ii(o, e * 4) - .5) * u.spanU, u.py[e] = (ii(o, e * 4 + 1) - .5) * u.spanV;
		let t = ii(o, e * 4 + 2) * Math.PI * 2;
		u.vx[e] = Math.cos(t) * vi.fastest * l, u.vy[e] = Math.sin(t) * vi.fastest * l;
	}
	for (let e = 0; e < bi; e += 1) yi(u, o, e - bi);
	let d = .30000000000000004 * l, f = 1.3 * l;
	for (let e = 0; e < a; e += 1) {
		yi(u, o, e);
		let n = e * i;
		for (let a = 0; a < t.count; a += 1) {
			let o = (t.ys[a] ?? 0) * r + (t.xs[a] ?? 0), l = t.us[a] ?? 0, p = t.vs[a] ?? 0, m = e > 0 ? (s[n - i + o] ?? 0) * xi : 0;
			for (let e = 0; e < c; e += 1) {
				let t = _i(l - (u.px[e] ?? 0), u.spanU), n = _i(p - (u.py[e] ?? 0), u.spanV);
				m = Math.max(m, 1 - Fr(d, f, Math.hypot(t, n)));
			}
			s[n + o] = m;
		}
	}
}
var Ci = 3, wi = 250, Ti = 3, Ei = {
	radius: 2.2,
	speed: .12,
	bite: .25
}, Di = 256, Oi = .35, ki = .985;
function Ai(e) {
	let { cols: t, rows: n, a: r, b: i, nextA: a, nextB: o, left: s, right: c, feed: l, kill: u } = e;
	for (let d = 0; d < n; d += 1) {
		let n = e.up[d] ?? 0, f = d * t, p = e.down[d] ?? 0;
		for (let e = 0; e < t; e += 1) {
			let t = s[e] ?? 0, d = c[e] ?? 0, m = r[f + e] ?? 0, h = i[f + e] ?? 0, g = ((r[n + e] ?? 0) + (r[p + e] ?? 0) + (r[f + t] ?? 0) + (r[f + d] ?? 0)) * .2 + ((r[n + t] ?? 0) + (r[n + d] ?? 0) + (r[p + t] ?? 0) + (r[p + d] ?? 0)) * .05 - m, _ = ((i[n + e] ?? 0) + (i[p + e] ?? 0) + (i[f + t] ?? 0) + (i[f + d] ?? 0)) * .2 + ((i[n + t] ?? 0) + (i[n + d] ?? 0) + (i[p + t] ?? 0) + (i[p + d] ?? 0)) * .05 - h, v = m * h * h;
			a[f + e] = O(m + g - v + l * (1 - m)), o[f + e] = O(h + _ * .5 + v - (u + l) * h);
		}
	}
	e.a = a, e.b = o, e.nextA = r, e.nextB = i;
}
function ji(e, t, n, r) {
	let i = Math.floor(ii(t, n * 2) * e.cols), a = Math.floor(ii(t, n * 2 + 1) * e.rows);
	for (let t = 0; t < r; t += 1) for (let n = 0; n < r; n += 1) {
		let r = (a + t) % e.rows * e.cols + (i + n) % e.cols;
		e.a[r] = 0, e.b[r] = 1;
	}
}
function Mi(e, t, n, r) {
	let { cols: i, rows: a, a: o, b: s } = e, c = Math.ceil(r);
	for (let e = -c; e <= c; e += 1) for (let l = -c; l <= c; l += 1) {
		let c = Math.floor(t) + l, u = Math.floor(n) + e, d = 1 - Fr(r * .5, r, Math.hypot(c - t, u - n));
		if (d <= 0) continue;
		let f = Ir(u, a) * i + Ir(c, i), p = Ei.bite * d;
		s[f] = (s[f] ?? 0) * (1 - p), o[f] = k(o[f] ?? 0, 1, p);
	}
}
function Ni(e, t, n) {
	let r = new Int32Array(e);
	for (let i = 0; i < e; i += 1) r[i] = (i + t + e) % e * n;
	return r;
}
function Pi(e, t, n) {
	let r = n - t || 1, i = new Uint32Array(Di);
	for (let n = 0; n < e.length; n += 1) {
		let a = Math.floor(((e[n] ?? 0) - t) / r * 255);
		i[a] = (i[a] ?? 0) + 1;
	}
	let a = 0, o = -1, s = 255;
	for (let t = 0; t < Di; t += 1) if (a += i[t] ?? 0, o < 0 && a >= e.length * Oi && (o = t), a >= e.length * ki) {
		s = t;
		break;
	}
	let c = t + Math.max(o, 0) / 255 * r, l = Math.max(t + s / 255 * r, c + r * .05);
	for (let t = 0; t < e.length; t += 1) e[t] = Fr(c, l, e[t] ?? 0);
}
function Fi(e, t) {
	let { cols: n, rows: r, cells: i, total: a, seed: o, light: s } = e, c = ai(t.steps, 8, 1), l = n * Ci, u = r * Ci, d = l * u, f = {
		cols: l,
		rows: u,
		a: new Float32Array(d).fill(1),
		b: new Float32Array(d),
		nextA: new Float32Array(d),
		nextB: new Float32Array(d),
		left: Ni(l, -1, 1),
		right: Ni(l, 1, 1),
		up: Ni(u, -1, l),
		down: Ni(u, 1, l),
		feed: oi(t.feed, .037),
		kill: oi(t.kill, .06)
	}, p = Ti;
	for (let e = 0; e < p; e += 1) ji(f, o, e, 3);
	for (let e = 0; e < wi; e += 1) Ai(f);
	let m = ii(o, 7) * Math.PI * 2, h = Ei.speed * Ci, g = ii(o, 8) * l, _ = ii(o, 9) * u, v = 1, y = 0, b = 1;
	for (let e = 0; e < a; e += 1) {
		let t = g + Math.cos(m) * h * e, a = _ + Math.sin(m) * h * e;
		b < .01 && ji(f, o, p + e, 6), Mi(f, Ir(t, l), Ir(a, u), Ei.radius * Ci);
		for (let e = 0; e < c; e += 1) Ai(f);
		b = 0;
		let d = e * i;
		for (let e = 0; e < r; e += 1) for (let t = 0; t < n; t += 1) {
			let r = 0;
			for (let n = 0; n < Ci; n += 1) {
				let i = (e * Ci + n) * l + t * Ci;
				for (let e = 0; e < Ci; e += 1) r += f.b[i + e] ?? 0;
			}
			let i = r * .1111111111111111;
			s[d + e * n + t] = i, b = Math.max(b, i), v = Math.min(v, i), y = Math.max(y, i);
		}
	}
	Pi(s, v, y);
}
var Ii = .25;
function Li(e, t, n, r) {
	let i = Math.max(1, Math.round(n)), a = Math.max(1, Math.round(i * Ii)), o = t.cols * t.rows, s = {
		cols: t.cols,
		rows: t.rows,
		cells: o,
		frames: i,
		total: i + a,
		seed: oi(r.seed, 1),
		light: new Float32Array(o * (i + a))
	};
	e === "life" ? li(s, r) : e === "sand" ? gi(s, r) : e === "flock" ? Si(s, t, r) : Fi(s, r);
	let c = new Float32Array(t.count * i), { light: l } = s;
	for (let e = 0; e < t.count; e += 1) {
		let n = (t.ys[e] ?? 0) * t.cols + (t.xs[e] ?? 0), r = e * i;
		for (let e = 0; e < i; e += 1) {
			let t = l[e * o + n] ?? 0;
			if (e < a) {
				let s = l[(i + e) * o + n] ?? 0;
				c[r + e] = O(k(s, t, Fr(0, 1, (e + 1) / (a + 1))));
			} else c[r + e] = O(t);
		}
	}
	return c;
}
// demos/materials/dots-engine/vendor/dots-engine/src/dot-matrix/dot-matrix-compile.ts
var Ri = Math.PI * 2, zi = {
	t: (e) => e.t,
	input: (e) => e.input,
	u: (e) => e.u,
	v: (e) => e.v,
	r: (e) => Math.hypot(e.u, e.v),
	angle: (e) => Ir(Jr(e.u, e.v), Ri),
	width: (e) => e.width,
	height: (e) => e.height,
	unit: (e) => e.unit,
	index: (e) => e.index,
	seed: (e) => e.seed,
	i: (e) => e.i,
	count: (e) => e.count,
	col: (e) => e.col,
	row: (e) => e.row
};
function Bi(e, t, n) {
	return (r) => {
		let i = t;
		for (let t of e) i = n(i, t(r));
		return i;
	};
}
function Vi(e, t, n) {
	let r = e.value(t);
	return (e) => n(r(e));
}
function Hi(e, t, n, r) {
	let i = e.value(t), a = e.value(n);
	return (e) => r(i(e), a(e));
}
var Ui = {
	keys: (e) => {
		let t = jr[e.ease ?? "inOut"];
		return (n) => Mr(e.stops, t, n.t);
	},
	spin: (e, t) => {
		let n = t.value(e.offset ?? 0);
		return (t) => t.t * Ri * e.turns + n(t);
	},
	pulse: (e, t) => {
		let n = t.value(e.low), r = t.value(e.high), i = t.value(e.phase ?? 0), a = e.beats ?? 1;
		return (e) => {
			let t = .5 - Math.cos(Ri * (e.t * a + i(e))) / 2;
			return k(n(e), r(e), t);
		};
	},
	ref: (e) => zi[e.name],
	add: (e, t) => Bi(e.of.map(t.value), 0, (e, t) => e + t),
	mul: (e, t) => Bi(e.of.map(t.value), 1, (e, t) => e * t),
	min: (e, t) => Bi(e.of.map(t.value), Infinity, Math.min),
	max: (e, t) => Bi(e.of.map(t.value), -Infinity, Math.max),
	sub: (e, t) => Hi(t, e.a, e.b, (e, t) => e - t),
	div: (e, t) => Hi(t, e.a, e.b, (e, t) => t === 0 ? 0 : e / t),
	pow: (e, t) => Hi(t, e.a, e.b, (e, t) => Math.abs(e) ** t),
	mod: (e, t) => Hi(t, e.a, e.b, (e, t) => t === 0 ? 0 : Ir(e, t)),
	sin: (e, t) => Vi(t, e.of, Math.sin),
	cos: (e, t) => Vi(t, e.of, Math.cos),
	abs: (e, t) => Vi(t, e.of, Math.abs),
	exp: (e, t) => Vi(t, e.of, Math.exp),
	floor: (e, t) => Vi(t, e.of, Math.floor),
	clamp: (e, t) => Vi(t, e.of, O),
	hash: (e, t) => Vi(t, e.of, Lr),
	mix: (e, t) => {
		let n = t.value(e.from), r = t.value(e.to), i = t.value(e.k);
		return (e) => k(n(e), r(e), i(e));
	},
	smooth: (e, t) => {
		let n = t.value(e.from), r = t.value(e.to), i = t.value(e.of);
		return (e) => Fr(n(e), r(e), i(e));
	},
	ease: (e, t) => {
		let n = jr[e.name];
		return Vi(t, e.of, (e) => n(O(e)));
	},
	noise: (e, t) => {
		let n = t.value(e.x), r = t.value(e.y), i = t.value(e.z);
		return (t) => Br(n(t), r(t), i(t), e.period ?? 0);
	}
};
function Wi(e, t) {
	return t.map(e.form);
}
var Gi = {
	circle: (e, t) => {
		let n = t.value(e.radius);
		return (e, t, r) => Math.hypot(t, r) - n(e);
	},
	box: (e, t) => {
		let n = t.value(e.w), r = t.value(e.h), i = t.value(e.r ?? 0);
		return (e, t, a) => Yr(t, a, n(e), r(e), i(e));
	},
	segment: (e, t) => {
		let [n, r, i, a, o] = [
			e.x1,
			e.y1,
			e.x2,
			e.y2,
			e.width
		].map(t.value);
		return (e, t, s) => Xr(t, s, [n?.(e) ?? 0, r?.(e) ?? 0], [i?.(e) ?? 0, a?.(e) ?? 0]) - (o?.(e) ?? 0) / 2;
	},
	polyline: (e, t) => {
		let n = t.value(e.width), r = t.value(e.upTo ?? 1);
		return (t, i, a) => Qr(i, a, e.points, r(t)) - n(t) / 2;
	},
	dot: (e, t) => {
		let n = t.value(e.radius), r = t.value(e.at), i = e.closed === !0, a = e.stretch === !0;
		return (t, o, s) => {
			let [c, l] = $r(e.along, r(t), i), u = a ? c * t.width : c, d = a ? l * t.height : l;
			return Math.hypot(o - u, s - d) - n(t);
		};
	},
	arc: (e, t) => {
		let [n, r, i, a] = [
			e.radius,
			e.start,
			e.sweep,
			e.width
		].map(t.value);
		return (e, t, o) => ei(t, o, n?.(e) ?? 0, r?.(e) ?? 0, i?.(e) ?? 0) - (a?.(e) ?? 0) / 2;
	},
	polygon: (e, t) => {
		let n = t.value(e.radius);
		return (t, r, i) => ti(r, i, e.sides, n(t));
	},
	star: (e, t) => {
		let n = t.value(e.radius), r = t.value(e.depth ?? .45);
		return (t, i, a) => ni(i, a, e.tips, n(t), r(t));
	},
	cross: (e, t) => {
		let n = t.value(e.size), r = t.value(e.width);
		return (e, t, i) => {
			let a = n(e), o = r(e) / 2;
			return Math.min(Yr(t, i, a, o, o), Yr(t, i, o, a, o));
		};
	},
	union: (e, t) => {
		let n = Wi(t, e.of);
		return (e, t, r) => {
			let i = Infinity;
			for (let a of n) i = Math.min(i, a(e, t, r));
			return i;
		};
	},
	smoothUnion: (e, t) => {
		let n = Wi(t, e.of), r = t.value(e.k);
		return (e, t, i) => {
			let a = r(e), o = Infinity;
			for (let r of n) {
				let n = r(e, t, i);
				o = o === Infinity ? n : ri(o, n, a);
			}
			return o;
		};
	},
	subtract: (e, t) => {
		let n = t.form(e.a), r = t.form(e.b);
		return (e, t, i) => Math.max(n(e, t, i), -r(e, t, i));
	},
	morph: (e, t) => {
		let n = t.form(e.a), r = t.form(e.b), i = t.value(e.k);
		return (e, t, a) => k(n(e, t, a), r(e, t, a), i(e));
	},
	cycle: (e, t) => {
		let n = Wi(t, e.of), r = e.hold ?? .45;
		return (e, t, i) => {
			let a = e.t * n.length, o = Math.floor(a), s = jr.inOut(Fr(r, 1, a - o)), c = n[o % n.length], l = n[(o + 1) % n.length];
			return k(c?.(e, t, i) ?? 1, l?.(e, t, i) ?? 1, s);
		};
	},
	outline: (e, t) => {
		let n = t.form(e.of), r = t.value(e.width);
		return (e, t, i) => Math.abs(n(e, t, i)) - r(e) / 2;
	},
	place: (e, t) => {
		let n = t.form(e.of), [r, i, a, o] = [
			e.x ?? 0,
			e.y ?? 0,
			e.angle ?? 0,
			e.scale ?? 1
		].map(t.value);
		return (e, t, s) => {
			let c = o?.(e) ?? 1, l = c === 0 ? 1 : c, u = a?.(e) ?? 0, d = (t - (r?.(e) ?? 0)) / l, f = (s - (i?.(e) ?? 0)) / l, p = Math.cos(u), m = Math.sin(u);
			return n(e, d * p + f * m, -d * m + f * p) * l;
		};
	},
	repeat: (e, t) => {
		let n = t.form(e.of);
		return (t, r, i) => {
			let a = [
				t.i,
				t.count,
				t.seed
			], o = Infinity;
			for (let a = 0; a < e.count; a += 1) t.i = a, t.count = e.count, t.seed = Lr(a + 1), o = Math.min(o, n(t, r, i));
			return [t.i, t.count, t.seed] = a, o;
		};
	}
};
function Ki(e, t, n) {
	let r = e.t;
	e.t = t;
	let i = n(e);
	return e.t = r, i;
}
function qi(e, t, n) {
	let r = /* @__PURE__ */ new Map();
	return n.prepares.push((n, i) => {
		let a = `${n.key}:${i}`;
		r.has(a) || r.set(a, Li(e, n, i, t));
	}), (e) => {
		let t = e.lattice === void 0 ? void 0 : r.get(`${e.lattice.key}:${e.frames}`), n = Math.round(Ir(e.t, 1) * e.frames) % e.frames;
		return t?.[e.index * e.frames + n] ?? 0;
	};
}
function Ji(e, t, n) {
	let r = e.map(() => void 0);
	return n.loads.push(Promise.all(e.map(async (e, t) => {
		r[t] = await Gr(e);
	})).then(() => void 0)), (e) => {
		let n = r[Math.floor(Ir(e.t, 1) * r.length) % r.length], i = n === void 0 ? 0 : qr(n, e);
		return t ? 1 - i : i;
	};
}
var Yi = new Intl.Segmenter(), Xi = {
	paint: (e, t) => {
		let n = t.form(e.form), r = t.value(e.light ?? 1), i = e.glow ?? 0, a = e.bold ?? .25;
		return (e) => {
			let t = n(e, e.u, e.v) / e.unit - a, o = O(.5 - t), s = i > 0 && t > 0 ? Math.exp(-t / i) * .45 : 0;
			return Math.max(o, s) * r(e);
		};
	},
	light: (e, t) => {
		let n = t.value(e.value);
		return (e) => O(n(e));
	},
	trail: (e, t) => {
		let n = t.field(e.of), r = e.length ?? .12, i = Math.max(1, e.samples ?? 6);
		return (e) => {
			let t = n(e);
			for (let a = 1; a <= i; a += 1) {
				let o = Ki(e, Ir(e.t - r * a / i, 1), n);
				t = Math.max(t, o * (1 - a / (i + 1)) ** 1.6);
			}
			return t;
		};
	},
	brightest: (e, t) => Bi(e.of.map(t.field), 0, Math.max),
	sum: (e, t) => {
		let n = Bi(e.of.map(t.field), 0, (e, t) => e + t);
		return (e) => O(n(e));
	},
	gain: (e, t) => {
		let n = t.field(e.of), r = t.value(e.by);
		return (e) => O(n(e) * r(e));
	},
	fit: (e, t) => {
		let n = t.field(e.of);
		return (e) => {
			let t = Math.min(e.width, e.height) || 1, r = [
				e.u,
				e.v,
				e.unit,
				e.width,
				e.height
			];
			e.u /= t, e.v /= t, e.unit /= t, e.width /= t, e.height /= t;
			let i = n(e);
			return [e.u, e.v, e.unit, e.width, e.height] = r, i;
		};
	},
	time: (e, t) => {
		let n = t.field(e.of), r = t.value(e.speed ?? 1), i = t.value(e.offset ?? 0);
		return (e) => Ki(e, Ir(e.t * r(e) + i(e), 1), n);
	},
	sequence: (e, t) => {
		let n = e.of.map(t.field), r = e.blend ?? .15;
		return (e) => {
			let t = Ir(e.t, 1) * n.length, i = Math.floor(t) % n.length, a = t - Math.floor(t), o = Ki(e, a, n[i] ?? (() => 0));
			return r <= 0 || a < 1 - r ? o : k(o, Ki(e, 0, n[(i + 1) % n.length] ?? (() => 0)), Fr(1 - r, 1, a));
		};
	},
	particles: (e, t) => {
		let [n, r, i, a] = [
			e.x,
			e.y,
			e.size,
			e.light ?? 1
		].map(t.value);
		return (t) => {
			let o = [
				t.i,
				t.count,
				t.seed
			], s = 0;
			for (let o = 0; o < e.count; o += 1) {
				t.i = o, t.count = e.count, t.seed = Lr(o + 1);
				let c = n?.(t) ?? 0, l = r?.(t) ?? 0, u = (Math.hypot(t.u - c, t.v - l) - (i?.(t) ?? 0)) / t.unit;
				s = Math.max(s, O(.5 - u) * (a?.(t) ?? 1));
			}
			return [t.i, t.count, t.seed] = o, s;
		};
	},
	sparkle: (e) => {
		let t = e.density ?? .15, n = Math.max(1, Math.round(e.speed ?? 2));
		return (e) => {
			let r = e.t * n + Lr(e.index + 7), i = Math.floor(r);
			return Lr(e.index * 3 + Ir(i, n)) < t ? Math.sin((r - i) * Math.PI) ** 2 : 0;
		};
	},
	text: (e, t) => {
		let n = Vr[e.font ?? "5x7"], r = Array.from(Yi.segment(e.text), (e) => e.segment), i = n.width + 1, a = Math.max(0, r.length * i - 1), o = t.value(e.x ?? 0), s = t.value(e.y ?? 0), c = e.scroll ?? 0, l = (e, t) => e < 0 || t < 0 || t >= n.height || e >= a ? 0 : +(Hr(n, r[Math.floor(e / i)] ?? " ")[t]?.[e % i] === "1");
		return (e) => {
			let t = e.lattice?.cols ?? 1, r = e.lattice?.rows ?? 1, i = c > 0 ? t - Ir(e.t * c, 1) * (a + t) : (t - a) / 2, u = e.col - i - o(e), d = Math.round(e.row - (r - n.height) / 2 - s(e)), f = Math.floor(u);
			return k(l(f, d), l(f + 1, d), u - f);
		};
	},
	image: (e, t) => Ji([e.src], e.invert === !0, t),
	frames: (e, t) => Ji(e.src, e.invert === !0, t),
	life: (e, t) => qi("life", e, t),
	sand: (e, t) => qi("sand", e, t),
	flock: (e, t) => qi("flock", e, t),
	reaction: (e, t) => qi("reaction", e, t)
};
function Zi(e, t, n) {
	return Ui[e](t, n);
}
function Qi(e, t, n) {
	return Gi[e](t, n);
}
function $i(e, t, n) {
	return Xi[e](t, n);
}
function ea(e) {
	let t = {
		value: (e) => typeof e == "number" ? () => e : Zi(e.fn, e, t),
		form: (e) => Qi(e.form, e, t),
		field: (e) => $i(e.op, e, t),
		prepares: [],
		loads: []
	}, n = (e) => e === void 0 ? void 0 : t.field(e);
	return {
		light: t.field(e.light),
		scale: n(e.scale),
		angle: n(e.angle),
		tint: n(e.tint),
		prepare: (e, n) => {
			for (let r of t.prepares) r(e, n);
		},
		ready: Promise.all(t.loads).then(() => void 0)
	};
}
var ta = /* @__PURE__ */ new WeakMap();
function na(e) {
	let t = ta.get(e);
	if (t !== void 0) return t;
	let n = ea(e);
	return ta.set(e, n), n;
}
// demos/materials/dots-engine/vendor/dots-engine/src/dot-matrix/dot-matrix-track.ts
var ra = 1.6, ia = {
	light: 0,
	scale: 1 / ra,
	angle: 0,
	tint: 0,
	hue: 1
}, aa = /* @__PURE__ */ new WeakMap();
function oa(e) {
	return Math.max(2, Math.round(e.duration / 1e3 * 30));
}
function sa(e, t) {
	let n = aa.get(e) ?? /* @__PURE__ */ new Map();
	aa.set(e, n);
	let r = n.get(t.key);
	if (r !== void 0) return r;
	let i = na(e), a = oa(e), o = Math.max(1, Math.round(e.input ?? 1)), s = o * t.count * a, c = [], l = (e) => {
		if (e === void 0) return;
		let t = new Uint8Array(s);
		return c.push([e, t]), t;
	}, u = new Uint8Array(s);
	c.push([i.light, u]);
	let [d, f, p] = [
		l(i.scale),
		l(i.angle),
		l(i.tint)
	], m = {
		track: {
			lattice: t,
			frames: a,
			duration: e.duration,
			once: e.once === !0,
			steps: o,
			light: u,
			...d === void 0 ? {} : { scale: d },
			...f === void 0 ? {} : { angle: f },
			...p === void 0 ? {} : { tint: p }
		},
		program: i,
		fills: c,
		next: 0,
		done: void 0
	};
	return n.set(t.key, m), m;
}
var ca = Nr();
function la(e) {
	let { track: t, fills: n } = e, { lattice: r, frames: i, steps: a, once: o } = t, s = e.next;
	if (e.next += 1, s >= a * r.count) return;
	s === 0 && e.program.prepare(r, i);
	let c = Math.floor(s / r.count);
	Pr(ca, r, s % r.count), ca.frames = i, ca.input = a > 1 ? c / (a - 1) : 0;
	let l = s * i;
	for (let e = 0; e < i; e += 1) {
		ca.t = o ? e / (i - 1) : e / i;
		for (let [t, r] of n) r[l + e] = Math.round(O(t(ca)) * 255);
	}
}
function ua(e) {
	return e.next >= e.track.steps * e.track.lattice.count;
}
function da(e, t) {
	let n = aa.get(e)?.get(t.key);
	return n !== void 0 && ua(n) ? n.track : void 0;
}
function A(e, t, n) {
	let r = na(e), i = oa(e);
	r.prepare(t, i);
	let a = new Uint8Array(t.count * 2);
	ca.frames = i, ca.t = 0, ca.input = O(n);
	for (let e = 0; e < t.count; e += 1) {
		Pr(ca, t, e);
		let n = Math.round(O(r.light(ca)) * 255);
		a[e * 2] = n, a[e * 2 + 1] = n;
	}
	return {
		lattice: t,
		frames: 2,
		duration: e.duration,
		once: !0,
		steps: 1,
		light: a
	};
}
function j(e, t) {
	let { frames: n, once: r } = e, i = r ? O(t) * (n - 1) : (t - Math.floor(t)) * n, a = Math.floor(i);
	return [
		r ? Math.min(a, n - 1) : a % n,
		r ? Math.min(a + 1, n - 1) : (a + 1) % n,
		i - a
	];
}
function fa(e, t, n, r, i = 0) {
	let a = e[t];
	if (a === void 0) return ia[t];
	let { frames: o, steps: s } = e, { count: c } = e.lattice, [l, u, d] = j(e, r), f = O(i) * (s - 1), p = Math.floor(f), m = Math.min(p + 1, s - 1), h = (e) => {
		let t = (e * c + n) * o, r = a[t + l] ?? 0;
		return r + ((a[t + u] ?? 0) - r) * d;
	}, g = h(p);
	return (g + (h(m) - g) * (f - p)) / 255;
}
function pa(e, t, n, r = 0) {
	return fa(e, "light", t, n, r);
}
function ma(e, t, n = 0) {
	return Array.from({ length: e.lattice.count }, (r, i) => Math.round(pa(e, i, t, n) * 1e3) / 1e3);
}
// demos/materials/dots-engine/vendor/dots-engine/src/dot-matrix/dot-matrix-bake-pool.ts
var ha = 4;
function ga(e) {
	typeof requestIdleCallback == "function" ? requestIdleCallback(e, { timeout: 100 }) : setTimeout(e, 0);
}
function _a(e, t) {
	let n = performance.now() + ha;
	for (; !ua(e) && performance.now() < n;) la(e);
	ua(e) ? t(e.track) : ga(() => {
		_a(e, t);
	});
}
function va(e) {
	return e.program.ready.then(() => new Promise((t) => {
		_a(e, t);
	}));
}
var ya = {
	worker: void 0,
	broken: typeof Worker != "function",
	next: 0,
	waiting: /* @__PURE__ */ new Map()
};
function ba(e) {
	let t = ya.waiting.get(e.id);
	if (ya.waiting.delete(e.id), t === void 0) return;
	if ("problem" in e) {
		t.fail(/* @__PURE__ */ Error(`Dot Matrix: a pattern failed to bake in the worker: ${e.problem}`));
		return;
	}
	let { track: n } = t.bake;
	n.light.set(e.light);
	for (let t of [
		"scale",
		"angle",
		"tint"
	]) {
		let r = e[t];
		r !== void 0 && n[t]?.set(r);
	}
	t.bake.next = n.steps * n.lattice.count, t.resolve(n);
}
function xa() {
	if (!ya.broken) {
		if (ya.worker !== void 0) return ya.worker;
		try {
			let e = new Worker(new URL(
				/* @vite-ignore */
				new URL("dot-matrix-bake-worker.js", import.meta.url).href,
				"" + import.meta.url
			), { type: "module" });
			return e.addEventListener("message", (e) => {
				ba(e.data);
			}), e.addEventListener("error", () => {
				ya.broken = !0, ya.worker = void 0;
				for (let e of ya.waiting.values()) va(e.bake).then(e.resolve);
				ya.waiting.clear();
			}), ya.worker = e, e;
		} catch (e) {
			ya.broken = !0, reportError(Error("Dot Matrix: the bake worker did not start; baking on the page in idle time.", { cause: e }));
			return;
		}
	}
}
function Sa(e, t) {
	let n = sa(e, t);
	if (n.done !== void 0) return n.done;
	let r = xa();
	return r === void 0 ? (n.done = va(n), n.done) : (n.done = new Promise((i, a) => {
		ya.next += 1, ya.waiting.set(ya.next, {
			bake: n,
			resolve: i,
			fail: a
		});
		let o = {
			id: ya.next,
			scene: e,
			lattice: {
				cols: t.cols,
				rows: t.rows,
				mask: t.mask,
				hex: t.hex
			}
		};
		r.postMessage(o, []);
	}), n.done);
}
// demos/materials/dots-engine/vendor/dots-engine/src/dot-matrix/dot-matrix-theme.ts
var Ca = [
	"class",
	"style",
	"data-color-scheme",
	"data-theme"
];
function wa(e) {
	return [
		e.className,
		e.dataset.colorScheme,
		e.dataset.theme,
		e.style.colorScheme,
		e.style.color
	].join("|");
}
var M = {
	listeners: /* @__PURE__ */ new Set(),
	observer: void 0,
	key: "",
	media: void 0,
	schemes: /* @__PURE__ */ new WeakMap()
};
function Ta() {
	M.schemes = /* @__PURE__ */ new WeakMap();
}
function Ea() {
	Ta();
	for (let e of M.listeners) e();
}
function Da(e, t) {
	if (M.listeners.add(t), M.observer !== void 0) return;
	let n = e.documentElement;
	M.key = wa(n), M.observer = new MutationObserver(() => {
		let e = wa(n);
		e !== M.key && (M.key = e, Ea());
	}), M.observer.observe(e.documentElement, {
		attributes: !0,
		attributeFilter: Ca
	}), M.media = e.defaultView?.matchMedia("(prefers-color-scheme: dark)"), M.media?.addEventListener("change", Ea);
}
function Oa(e) {
	M.listeners.delete(e), M.listeners.size > 0 || (M.observer?.disconnect(), M.media?.removeEventListener("change", Ea), M.observer = void 0, M.media = void 0, Ta());
}
function ka(e, t) {
	let n = e.ownerDocument, r = n.defaultView;
	if (r === null) return !1;
	let i = M.schemes.get(n) ?? /* @__PURE__ */ new Map();
	M.schemes.set(n, i);
	let a = i.get(t);
	if (a !== void 0) return a;
	let o;
	if (r.CSS.supports("color", "light-dark(#000, #fff)")) {
		let t = n.createElement("span");
		t.style.display = "none", t.style.color = "light-dark(rgb(0, 0, 0), rgb(255, 255, 255))", e.append(t), o = r.getComputedStyle(t).color !== "rgb(0, 0, 0)", t.remove();
	} else o = r.matchMedia("(prefers-color-scheme: dark)").matches;
	return i.set(t, o), o;
}
// demos/materials/dots-engine/vendor/dots-engine/src/dot-matrix/dot-matrix-paint.ts
function Aa(e, t, n) {
	return n * D.halo.wide.reach * t * 1.5 + vr(e, n) * 3;
}
function ja(e, t, n, r) {
	let i = n * nr[e].fill / 2, a = r.angle === void 0 ? i : i * Math.SQRT2, o = r.scale === void 0 ? 1 : ra;
	return Math.ceil((a + Aa(e, t, n)) * o - i);
}
var Ma = {
	context: void 0,
	colors: /* @__PURE__ */ new Map()
};
function Na(e) {
	if (Ma.context ??= e.createElement("canvas").getContext("2d", { willReadFrequently: !0 }) ?? void 0, Ma.context === void 0) throw Error("Dot Matrix: no 2D canvas context to read colors.");
	return Ma.context;
}
function Pa(e, t) {
	let n = Ma.colors.get(t);
	if (n !== void 0) return n;
	let r = Na(e);
	r.fillStyle = "#000", r.fillStyle = t;
	let i = r.fillStyle;
	if (r.fillStyle = "#fff", r.fillStyle = t, r.fillStyle !== i) return;
	r.clearRect(0, 0, 1, 1), r.fillRect(0, 0, 1, 1);
	let [a = 0, o = 0, s = 0] = r.getImageData(0, 0, 1, 1).data, c = [
		a,
		o,
		s
	];
	return Ma.colors.set(t, c), c;
}
var Fa = /^var\(\s*(--[\w-]+)\s*(?:,\s*(.+))?\)$/u;
function Ia(e, t, n = 0) {
	let { layer: r, style: i, current: a } = e, o = t.trim();
	if (o.toLowerCase() === "currentcolor") return a;
	let s = r.ownerDocument, c = Pa(s, o);
	if (c !== void 0) return c;
	let [, l, u] = Fa.exec(o) ?? [];
	if (l !== void 0 && i !== void 0 && n < 4) {
		let t = i.getPropertyValue(l).trim();
		return Ia(e, t === "" ? u ?? "currentColor" : t, n + 1);
	}
	let d = s.createElement("span");
	d.style.display = "none", d.style.color = o, r.append(d);
	let f = s.defaultView?.getComputedStyle(d).color ?? "";
	return d.remove(), Pa(s, f) ?? a;
}
var N = (e) => {
	let t = e / 255;
	return t <= .04045 ? t / 12.92 : ((t + .055) / 1.055) ** 2.4;
}, La = (e) => {
	let t = e <= .0031308 ? e * 12.92 : 1.055 * e ** (1 / 2.4) - .055;
	return Math.round(Math.min(1, Math.max(0, t)) * 255);
};
function Ra(e) {
	let [t, n, r] = [
		N(e[0]),
		N(e[1]),
		N(e[2])
	], i = Math.cbrt(.4122214708 * t + .5363325363 * n + .0514459929 * r), a = Math.cbrt(.2119034982 * t + .6806995451 * n + .1073969566 * r), o = Math.cbrt(.0883024619 * t + .2817188376 * n + .6299787005 * r);
	return [
		.2104542553 * i + .793617785 * a - .0040720468 * o,
		1.9779984951 * i - 2.428592205 * a + .4505937099 * o,
		.0259040371 * i + .7827717662 * a - .808675766 * o
	];
}
function za([e, t, n]) {
	let r = (e + .3963377774 * t + .2158037573 * n) ** 3, i = (e - .1055613458 * t - .0638541728 * n) ** 3, a = (e - .0894841775 * t - 1.291485548 * n) ** 3;
	return [
		La(4.0767416621 * r - 3.3077115913 * i + .2309699292 * a),
		La(-1.2684380046 * r + 2.6097574011 * i - .3413193965 * a),
		La(-.0041960863 * r - .7034186147 * i + 1.707614701 * a)
	];
}
function Ba(e, t, n) {
	let [r, i] = [Ra(e), Ra(n)];
	return za([
		r[0] * t + i[0] * (1 - t),
		r[1] * t + i[1] * (1 - t),
		r[2] * t + i[2] * (1 - t)
	]);
}
function Va(e, t) {
	return e.kind === "box" ? t * e.corner : e.kind === "ring" ? t / 2 : 0;
}
function Ha(e, t) {
	return t ? Ba(e, D.core.dark, [
		255,
		255,
		255
	]) : Ba(e, D.core.light, [
		0,
		0,
		0
	]);
}
function Ua(e, t, n) {
	let { dot: r, glow: i, track: a } = t, o = e.ownerDocument, s = o.defaultView?.getComputedStyle(e), c = Pa(o, s?.color ?? "#000") ?? [
		0,
		0,
		0
	], l = ka(e, s?.getPropertyValue("color-scheme") ?? "normal"), u = {
		layer: e,
		style: s,
		current: c
	}, d = a.tint === void 0 || t.colors === void 0 || t.colors.length === 0 ? [c] : t.colors.map((e) => Ia(u, e)), { form: f, fill: p } = nr[r], m = n * p;
	return {
		color: c,
		palette: d,
		cores: d.map((e) => Ha(e, l)),
		from: t.from === void 0 ? void 0 : Ia(u, t.from),
		dark: l,
		floor: _r(n, l) * t.floor,
		tight: {
			blur: n * D.halo.tight.reach * i,
			alpha: (l ? D.halo.tight.dark : D.halo.tight.light) * i
		},
		wide: {
			blur: n * D.halo.wide.reach * i,
			alpha: (l ? D.halo.wide.dark : D.halo.wide.light) * i
		},
		size: m,
		form: f,
		corner: Va(f, m),
		soften: vr(r, n)
	};
}
function Wa(e, t = 1) {
	return `rgb(${e[0]} ${e[1]} ${e[2]} / ${t})`;
}
// demos/materials/dots-engine/vendor/dots-engine/src/dot-matrix/dot-matrix-clock.ts
var Ga = {
	clients: /* @__PURE__ */ new Set(),
	request: 0
};
function Ka(e) {
	Ga.request = 0;
	for (let t of Ga.clients) t.frame(e);
	Ga.clients.size > 0 && Ga.request === 0 && (Ga.request = requestAnimationFrame(Ka));
}
function qa(e) {
	Ga.clients.add(e), Ga.request === 0 && (Ga.request = requestAnimationFrame(Ka));
}
function Ja(e) {
	Ga.clients.delete(e), Ga.clients.size === 0 && Ga.request !== 0 && (cancelAnimationFrame(Ga.request), Ga.request = 0);
}
// demos/materials/dots-engine/vendor/dots-engine/src/dot-matrix/dot-matrix-view.ts
function Ya(e, t) {
	let { duration: n, once: r } = e.scene.track;
	if (r) {
		let r = Math.max(0, t - e.last) * e.speed;
		e.progress = Math.min(1, e.progress + r / n);
	} else e.progress = t * e.speed / n;
	e.last = t;
}
function Xa(e, t, n, r) {
	let i = e.ownerDocument.createElement("canvas"), a = t.width + n * 2, o = t.height + n * 2;
	return i.width = Math.ceil(a * r), i.height = Math.ceil(o * r), Object.assign(i.style, {
		position: "absolute",
		left: `${-n}px`,
		top: `${-n}px`,
		width: `${a}px`,
		height: `${o}px`,
		pointerEvents: "none"
	}), e.append(i), i;
}
function Za(e, t, n) {
	let r = new Float32Array(e.count * 2);
	for (let i = 0; i < e.count; i += 1) {
		let [a, o] = dr(e, i);
		r[i * 2] = n + a * t.width, r[i * 2 + 1] = n + o * t.height;
	}
	return r;
}
function Qa(e) {
	return e.playing && !(e.scene.track.once && e.progress >= 1);
}
function $a(e, t) {
	Ya(e, t), e.paint !== void 0 && e.painter.draw(e), Qa(e) || Ja(e.client);
}
var eo = {
	views: /* @__PURE__ */ new Set(),
	queued: !1
};
function to() {
	eo.queued = !1;
	let e = [...eo.views];
	eo.views.clear();
	for (let t of e) t.stale &&= (t.paint = Ua(t.layer, t.scene, t.pitch), !1);
	for (let t of e) t.painter.draw(t);
}
function no(e, t) {
	e.stale ||= t, eo.views.add(e), eo.queued || (eo.queued = !0, queueMicrotask(to));
}
function ro(e) {
	e.playing || (e.playing = !0, e.last = performance.now(), qa(e.client));
}
function io(e) {
	e.playing = !1, Ja(e.client);
}
function ao(e, t) {
	e.input = O(t), Qa(e) || no(e, !1);
}
function oo(e) {
	io(e), eo.views.delete(e), Oa(e.restyle), e.painter.release?.(e), e.canvas.remove();
}
function so(e, t, n) {
	let { lattice: r } = t.track, i = e.ownerDocument, { size: a } = t, o = ur(r, a), s = lr(r, a), c = ja(t.dot, t.glow, s, t.track), l = i.defaultView?.devicePixelRatio ?? 1, u = Xa(e, o, c, l), d = u.getContext("2d");
	if (d === null) throw Error(`Dot Matrix: no 2D canvas context for a ${r.key} loader.`);
	let f = {
		layer: e,
		scene: t,
		painter: n,
		canvas: u,
		context: d,
		box: o,
		pitch: s,
		bleed: c,
		centers: Za(r, o, c),
		dpr: l,
		client: { frame: (e) => {
			$a(f, e);
		} },
		restyle: () => {
			no(f, !0);
		},
		paint: void 0,
		stale: !0,
		speed: t.speed,
		input: O(t.input),
		playing: !1,
		progress: 0,
		last: 0
	};
	return Da(i, f.restyle), no(f, !0), {
		play: () => {
			ro(f);
		},
		pause: () => {
			io(f);
		},
		setSpeed: (e) => {
			f.speed = e;
		},
		setInput: (e) => {
			ao(f, e);
		},
		destroy: () => {
			oo(f);
		}
	};
}
// demos/materials/dots-engine/vendor/dots-engine/src/dot-matrix/dot-matrix-canvas.ts
var co = /* @__PURE__ */ new Map(), lo = 192;
function uo(e, t) {
	let n = e.createElement("canvas");
	n.width = t, n.height = t;
	let r = n.getContext("2d");
	if (r === null) throw Error(`Dot Matrix: no 2D canvas context for a ${t}px dot sprite.`);
	return [n, r];
}
function fo(e, t, n, r) {
	let [i, a] = uo(e, t);
	if (n <= 0) return r(a), i;
	let [o, s] = uo(e, t);
	return r(s), a.filter = `blur(${n}px)`, a.drawImage(o, 0, 0), i;
}
function po(e, t, n, r, i) {
	let a = (n - r) / 2;
	if (e.beginPath(), t.kind === "ring") {
		let a = r * t.width;
		e.arc(n / 2, n / 2, (r - a) / 2, 0, Math.PI * 2), e.lineWidth = a, e.strokeStyle = i, e.stroke();
	} else {
		if (t.kind === "polygon") {
			for (let [n, i] of t.points) e.lineTo(a + n * r, a + i * r);
			e.closePath();
		} else e.roundRect(a, a, r, r, t.corner * r);
		e.fillStyle = i, e.fill();
	}
}
function mo(e, t, n, r, i) {
	let { dpr: a } = e, { dot: o, glow: s } = e.scene, c = [
		n,
		...r,
		t.dark,
		o,
		s,
		e.pitch,
		a
	].join(":"), l = co.get(c);
	if (l !== void 0) return l;
	let u = t.size * a, d = fo(e.layer.ownerDocument, i, t.soften * a, (e) => {
		if (n === "floor") po(e, t.form, i, u, Wa(r, t.floor));
		else if (n === "core") po(e, t.form, i, u, Wa(r));
		else {
			for (let n of [t.wide, t.tight]) n.blur > 0 && n.alpha > 0 && (e.shadowColor = Wa(r, n.alpha), e.shadowBlur = n.blur * a, po(e, t.form, i, u, Wa(r)));
			e.shadowColor = "transparent", po(e, t.form, i, u, Wa(r));
		}
	});
	return co.size >= lo && co.delete(co.keys().next().value ?? ""), co.set(c, d), d;
}
var ho = {
	light: [],
	core: [],
	x: 0,
	y: 0,
	grow: 1,
	turn: 0,
	reach: 0
};
function go(e, t) {
	let { context: n, dpr: r } = e, { x: i, y: a, grow: o, turn: s, reach: c } = ho, l = Math.cos(s) * o * r, u = Math.sin(s) * o * r;
	n.setTransform(l, u, -u, l, i * r, a * r), n.drawImage(t, -c, -c, c * 2, c * 2);
}
function _o(e, t, n, r) {
	for (let i = 0; i < t.length; i += 1) {
		let a = n * Or(t.length, i, r), o = t[i];
		a > 0 && o !== void 0 && (e.context.globalAlpha = a, go(e, o));
	}
}
function vo(e) {
	let { context: t, canvas: n, scene: r, paint: i, centers: a, dpr: o, progress: s, input: c } = e;
	if (i === void 0) return;
	let { track: l } = r, u = i.size / 2 + Math.ceil(Aa(r.dot, r.glow, e.pitch)) + 1, d = Math.ceil(u * 2 * o), f = mo(e, i, "floor", i.color, d);
	ho.light.length = 0, ho.core.length = 0;
	for (let [t, n] of i.palette.entries()) ho.light.push(mo(e, i, "light", n, d)), ho.core.push(mo(e, i, "core", i.cores[t] ?? n, d));
	let p = i.from === void 0 || l.hue === void 0 ? void 0 : mo(e, i, "light", i.from, d);
	ho.reach = u, t.setTransform(1, 0, 0, 1, 0, 0), t.globalAlpha = 1, t.clearRect(0, 0, n.width, n.height);
	for (let n = 0; n < l.lattice.count; n += 1) {
		ho.x = a[n * 2] ?? 0, ho.y = a[n * 2 + 1] ?? 0, ho.grow = 1, ho.turn = 0, t.globalAlpha = 1, go(e, f);
		let r = fa(l, "light", n, s, c);
		if (ho.grow = fa(l, "scale", n, s, c) * ra, r <= 0 || ho.grow <= 0) continue;
		ho.turn = fa(l, "angle", n, s, c) * Math.PI * 2;
		let i = fa(l, "tint", n, s, c), o = p === void 0 ? 1 : fa(l, "hue", n, s, c);
		_o(e, ho.light, r * o, i), p !== void 0 && o < 1 && (t.globalAlpha = r * (1 - o), go(e, p)), _o(e, ho.core, br(r), i);
	}
}
var yo = {
	name: "canvas",
	mount: (e, t) => so(e, t, { draw: vo })
}, bo = {
	listeners: /* @__PURE__ */ new Map(),
	observer: void 0,
	inert: !1
};
function xo(e, t) {
	return t.length > 0 && t.every((t) => !t.contains(e));
}
function So(e) {
	return bo.inert ? [...e.querySelectorAll("[aria-modal=\"true\"]")].filter((e) => e.getClientRects().length > 0) : [];
}
function Co(e) {
	bo.inert = e.querySelector("[inert]") !== null;
	let t = So(e);
	for (let [e, n] of bo.listeners) n(xo(e, t));
}
function wo(e, t) {
	let n = e.ownerDocument;
	bo.listeners.set(e, t), bo.observer === void 0 && (bo.observer = new MutationObserver(() => {
		Co(n);
	}), bo.observer.observe(n.documentElement, {
		attributes: !0,
		attributeFilter: [
			"inert",
			"hidden",
			"aria-modal"
		],
		subtree: !0
	}), bo.inert = n.querySelector("[inert]") !== null), t(xo(e, So(n)));
}
function To(e) {
	bo.listeners.delete(e), bo.listeners.size > 0 || (bo.observer?.disconnect(), bo.observer = void 0, bo.inert = !1);
}
// demos/materials/dots-engine/vendor/dots-engine/src/dot-matrix/dot-matrix-morph.ts
var Eo = [
	"wave",
	"implode",
	"sweep",
	"dissolve",
	"flow",
	"fly"
];
function Do(e) {
	return Math.hypot(e.width, e.height) || 1;
}
var Oo = {
	wave: {
		order: (e, t, n) => Math.hypot(e, t) / Do(n),
		flash: .45
	},
	implode: {
		order: (e, t, n) => 1 - Math.hypot(e, t) / Do(n),
		flash: .4
	},
	sweep: {
		order: (e, t, n) => (e + n.width) / (2 * n.width || 1),
		flash: .4
	},
	dissolve: {
		order: (e, t, n, r) => Lr(r + .5),
		flash: .3
	},
	flow: {
		order: () => 0,
		flash: 0
	}
}, ko = .55;
function Ao(e, t, n) {
	let { track: r, start: i } = e;
	if (i === void 0) {
		let e = t * n / r.duration;
		return e - Math.floor(e);
	}
	return O((t - i) * n / r.duration);
}
function jo(e, t) {
	let n = new Int32Array(t.count);
	if (e.key === t.key) return n.map((e, t) => t);
	let r = Math.max(e.unit, t.unit) * .75;
	for (let i = 0; i < t.count; i += 1) {
		let a = t.us[i] ?? 0, o = t.vs[i] ?? 0, s = -1, c = r;
		for (let t = 0; t < e.count; t += 1) {
			let n = Math.hypot((e.us[t] ?? 0) - a, (e.vs[t] ?? 0) - o);
			n < c && (c = n, s = t);
		}
		n[i] = s;
	}
	return n;
}
var Mo = [
	"scale",
	"angle",
	"tint"
];
function No(e, t, n, r) {
	let i = t.lattice.count * n, a = {};
	for (let n of Mo) (e[n] !== void 0 || t[n] !== void 0) && (a[n] = new Uint8Array(i));
	return {
		lattice: t.lattice,
		frames: n,
		duration: r,
		once: !0,
		steps: 1,
		light: new Uint8Array(i),
		hue: new Uint8Array(i),
		...a
	};
}
function Po(e, t, n) {
	let { now: r, speed: i, duration: a } = n, o = a * i, s = t.once ? Math.max(o, t.duration) : o, c = Math.max(2, Math.round(s / 1e3 * 30) + 1), l = (e) => e / (c - 1) * s;
	return {
		frames: c,
		total: s,
		span: o,
		old: (t) => Ao(e, r + l(t) / i, i),
		next: (e) => t.once ? O(l(e) / t.duration) : (r * i + l(e)) / t.duration,
		progress: (e) => O(l(e) / o)
	};
}
function Fo(e, t, n, r, i) {
	for (let a of Mo) {
		let o = e[a];
		if (o !== void 0) {
			let s = t.map[r] ?? -1, c = s < 0 ? ia[a] : fa(t.from.track, a, s, n.old, t.from.input), l = fa(t.to, a, r, n.next, n.input);
			o[r * e.frames + n.frame] = Math.round(O(k(c, l, i)) * 255);
		}
	}
}
function Io(e, t, n, r) {
	let i = Oo[r], a = Po(e, t, n), o = No(e.track, t, a.frames, a.total), { lattice: s } = t, c = jo(e.track.lattice, s);
	for (let r = 0; r < a.frames; r += 1) {
		let l = {
			frame: r,
			old: a.old(r),
			next: a.next(r),
			input: n.input
		}, u = a.progress(r);
		for (let d = 0; d < s.count; d += 1) {
			let f = i.order(s.us[d] ?? 0, s.vs[d] ?? 0, s, d), p = jr.inOut(O((u - f * ko) / .44999999999999996)), m = c[d] ?? -1, h = m < 0 ? 0 : fa(e.track, "light", m, l.old, e.input), g = fa(t, "light", d, l.next, n.input), _ = i.flash * 4 * p * (1 - p);
			o.light[d * a.frames + r] = Math.round(O(k(h, g, p) + _) * 255), o.hue !== void 0 && (o.hue[d * a.frames + r] = Math.round(Fr(.3, .7, p) * 255)), Fo(o, {
				from: e,
				to: t,
				map: c
			}, l, d, p);
		}
	}
	return o;
}
function Lo(e, t) {
	return Jr(e.u, e.v) - Jr(t.u, t.v) || Math.hypot(e.u, e.v) - Math.hypot(t.u, t.v);
}
function Ro(e, t) {
	let n = [];
	for (let r = 0; r < e.count; r += 1) {
		let i = t(r);
		if (i > .12) {
			let t = {
				u: e.us[r] ?? 0,
				v: e.vs[r] ?? 0,
				light: i
			}, a = 0, o = n.length;
			for (; a < o;) {
				let e = a + o >> 1, r = n[e];
				r !== void 0 && Lo(r, t) <= 0 ? a = e + 1 : o = e;
			}
			n.splice(a, 0, t);
		}
	}
	return n;
}
function zo(e, t, n) {
	let r = Po(e, t, n), { lattice: i } = t, a = Ro(e.track.lattice, (t) => fa(e.track, "light", t, r.old(0), e.input)), o = Ro(i, (e) => fa(t, "light", e, r.next(r.frames - 1), n.input));
	if (a.length === 0 || o.length === 0) return Io(e, t, n, "flow");
	let s = No(e.track, t, r.frames, r.total), c = jo(e.track.lattice, i), l = Math.max(a.length, o.length), u = i.unit * .55;
	for (let d = 0; d < r.frames; d += 1) {
		let f = jr.inOut(r.progress(d)), p = {
			frame: d,
			old: r.old(d),
			next: r.next(d),
			input: n.input
		};
		for (let m = 0; m < i.count; m += 1) {
			let h = i.us[m] ?? 0, g = i.vs[m] ?? 0, _ = 0;
			for (let e = 0; e < l; e += 1) {
				let t = a[Math.floor(e * a.length / l)], n = o[Math.floor(e * o.length / l)];
				if (t !== void 0 && n !== void 0) {
					let e = (Math.hypot(h - k(t.u, n.u, f), g - k(t.v, n.v, f)) - u) / i.unit;
					_ = Math.max(_, O(.5 - e) * k(t.light, n.light, f));
				}
			}
			let v = Fr(.8, 1, r.progress(d)), y = fa(t, "light", m, p.next, n.input);
			s.light[m * r.frames + d] = Math.round(O(k(_, y, v)) * 255), s.hue !== void 0 && (s.hue[m * r.frames + d] = Math.round(Fr(.3, .7, f) * 255)), Fo(s, {
				from: e,
				to: t,
				map: c
			}, p, m, f);
		}
	}
	return s;
}
function Bo(e, t, n) {
	return n.kind === "fly" ? zo(e, t, n) : Io(e, t, n, n.kind);
}
function Vo(e, t) {
	return {
		lattice: e,
		frames: 2,
		duration: t,
		once: !0,
		steps: 1,
		light: new Uint8Array(e.count * 2)
	};
}
// demos/materials/dots-engine/vendor/dots-engine/src/dot-matrix/dot-matrix-patterns.ts
var P = Math.PI * 2;
function F(e) {
	return {
		fn: "ref",
		name: e
	};
}
var I = F("t"), L = F("unit"), Ho = F("width"), Uo = F("height");
function R(...e) {
	return {
		fn: "add",
		of: e
	};
}
function z(...e) {
	return {
		fn: "mul",
		of: e
	};
}
function B(e, t) {
	return {
		fn: "sub",
		a: e,
		b: t
	};
}
function Wo(e, t) {
	return {
		fn: "div",
		a: e,
		b: t
	};
}
function Go(e) {
	return {
		fn: "sin",
		of: e
	};
}
function Ko(e) {
	return {
		fn: "cos",
		of: e
	};
}
function qo(e, t = "inOut") {
	return {
		fn: "keys",
		stops: e,
		ease: t
	};
}
function Jo(e, t, n) {
	return {
		form: "place",
		of: {
			form: "circle",
			radius: e
		},
		x: t,
		y: n
	};
}
function Yo(e, t, n) {
	return Jo(e, z(Go(n), t), z(-1, Ko(n), t));
}
function Xo(e, t = {}) {
	return {
		op: "fit",
		of: {
			op: "paint",
			form: e,
			...t
		}
	};
}
function V(e, t, n) {
	return {
		op: "trail",
		of: e,
		length: t,
		samples: n
	};
}
function Zo(e) {
	return {
		fn: "clamp",
		of: B(.75, Wo(e, L))
	};
}
var Qo = {
	duration: 1400,
	light: {
		op: "fit",
		of: V({
			op: "paint",
			form: {
				form: "repeat",
				count: 2,
				of: Yo(.17, .62, R({
					fn: "spin",
					turns: 1
				}, z(F("i"), Math.PI)))
			}
		}, .3, 8)
	}
}, $o = 3.9, es = qo([
	[0, .5],
	[.5, 4.4],
	[1, .5]
]), ts = {
	duration: 1600,
	light: Xo({
		form: "arc",
		radius: .62,
		start: R(R(z(I, P * 2 - $o), qo([
			[0, 0],
			[.5, 0],
			[1, $o]
		])), z(es, .5)),
		sweep: es,
		width: .26
	})
};
function ns(e) {
	let t = {
		fn: "mod",
		a: R(I, e),
		b: 1
	};
	return {
		op: "paint",
		form: {
			form: "arc",
			radius: R(.08, z(t, .92)),
			start: 0,
			sweep: P,
			width: .3
		},
		light: {
			fn: "pow",
			a: B(1, t),
			b: .8
		}
	};
}
var rs = {
	duration: 1800,
	light: {
		op: "fit",
		of: {
			op: "brightest",
			of: [ns(0), ns(.5)]
		}
	}
}, is = {
	duration: 2400,
	light: Xo({
		form: "circle",
		radius: {
			fn: "pulse",
			low: .22,
			high: .62
		}
	}, {
		light: {
			fn: "pulse",
			low: .45,
			high: 1
		},
		glow: 1.2
	})
}, as = {
	duration: 1800,
	light: V({
		op: "paint",
		form: {
			form: "place",
			of: {
				form: "box",
				w: z(L, .45),
				h: R(Uo, L)
			},
			x: z(qo([
				[0, -1],
				[.5, 1],
				[1, -1]
			]), R(Ho, L))
		}
	}, .14, 6)
}, H = {
	fn: "mod",
	a: B(z(I, P), F("angle")),
	b: P
}, os = {
	duration: 2e3,
	light: {
		op: "fit",
		of: {
			op: "light",
			value: z({
				fn: "clamp",
				of: R(.5, Wo(B(.95, F("r")), L))
			}, {
				fn: "max",
				of: [Zo(z({
					fn: "min",
					of: [H, B(P, H)]
				}, F("r"))), z(.7, {
					fn: "pow",
					a: {
						fn: "clamp",
						of: B(1, Wo(H, Math.PI * .9))
					},
					b: 3
				})]
			})
		}
	}
}, ss = {
	fn: "ease",
	name: "inOut",
	of: B(1, {
		fn: "abs",
		of: B(z(I, 2), 1)
	})
}, cs = {
	duration: 2200,
	light: {
		op: "fit",
		of: V({
			op: "paint",
			form: Yo(.15, R(.15, z(ss, .62)), z(ss, P * 1.75))
		}, .16, 8)
	}
}, ls = R(1, z(.35, {
	fn: "smooth",
	from: .12,
	to: 0,
	of: {
		fn: "min",
		of: [I, B(1, I)]
	}
})), us = {
	duration: 1100,
	light: Xo({
		form: "place",
		of: {
			form: "box",
			w: z(.24, ls),
			h: Wo(.24, ls),
			r: Wo(.24, ls)
		},
		y: R(B(Uo, .24), z(-1, {
			fn: "pow",
			a: Go(z(I, Math.PI)),
			b: .8
		}, R(B(Uo, .24), .6)), B(.24, Wo(.24, ls)))
	})
}, ds = R(.12, z(.78, {
	fn: "pow",
	a: {
		fn: "noise",
		x: z(F("col"), 1.7),
		y: .3,
		z: z(I, 5),
		period: 5
	},
	b: 1.6
})), fs = {
	duration: 1600,
	light: {
		op: "light",
		value: R(.5, Wo(B(F("v"), B(Uo, z(ds, 2, R(Uo, z(L, .5))))), L))
	}
}, ps = {
	fn: "pow",
	a: Go(z(Math.PI, {
		fn: "min",
		of: [1, Wo({
			fn: "mod",
			a: B(I, z(F("i"), .14)),
			b: 1
		}, .45)]
	})),
	b: 2
}, ms = {
	duration: 1400,
	light: {
		op: "paint",
		form: {
			form: "repeat",
			count: 3,
			of: Jo(.2, z(B(F("i"), 1), {
				fn: "min",
				of: [.55, z(Ho, .55)]
			}), z(-1, ps, {
				fn: "min",
				of: [.42, z(Uo, .9)]
			}))
		}
	}
}, hs = {
	duration: 1800,
	light: {
		op: "light",
		value: Zo(B({
			fn: "abs",
			of: B(F("v"), z({
				fn: "max",
				of: [Uo, L]
			}, .7, Go(B(z(F("u"), 2.6), z(I, P)))))
		}, z(L, .45)))
	}
}, gs = {
	fn: "mod",
	a: R(z(I, R(1, {
		fn: "floor",
		of: z(F("seed"), 2)
	})), F("seed")),
	b: 1
}, _s = {
	duration: 1600,
	light: V({
		op: "particles",
		count: 7,
		x: B(z({
			fn: "floor",
			of: R(.5, z(Wo(F("i"), 6), 2, Wo(Ho, L)))
		}, L), Ho),
		y: R(B(-.5, Uo), z(gs, R(z(Uo, 2), 1))),
		size: z(L, .4)
	}, .08, 5)
}, vs = {
	duration: 2400,
	light: {
		op: "sparkle",
		density: .2,
		speed: 2
	}
}, ys = {
	duration: 4e3,
	most: 13,
	light: {
		op: "light",
		value: {
			fn: "smooth",
			from: .38,
			to: .82,
			of: {
				fn: "noise",
				x: R(z(F("u"), 2.2), 4),
				y: R(z(F("v"), 2.2), 4),
				z: z(I, 3),
				period: 3
			}
		}
	}
}, bs = z(I, P), xs = {
	duration: 3200,
	light: Xo({
		form: "smoothUnion",
		k: .42,
		of: [
			Jo(.26, z(Go(bs), .45), z(Ko(z(bs, 2)), .32)),
			Jo(.22, z(Ko(bs), .5), z(Go(bs), .45)),
			Jo(.2, z(Go(z(bs, -2)), .35), z(Ko(z(bs, -1)), .5))
		]
	}, { glow: .6 })
}, Ss = {
	duration: 4800,
	light: Xo({
		form: "place",
		angle: z(I, Math.PI),
		of: {
			form: "cycle",
			of: [
				{
					form: "circle",
					radius: .6
				},
				{
					form: "box",
					w: .5,
					h: .5,
					r: .08
				},
				{
					form: "place",
					of: {
						form: "polygon",
						sides: 3,
						radius: .72
					},
					y: .12
				},
				{
					form: "star",
					tips: 5,
					radius: .75,
					depth: .48
				}
			]
		}
	})
}, Cs = {
	op: "fit",
	of: {
		op: "light",
		value: z({
			fn: "pow",
			a: {
				fn: "clamp",
				of: Go(B(z(F("r"), 9), z(I, P * 2)))
			},
			b: 2
		}, {
			fn: "exp",
			of: z(F("r"), -1.4)
		})
	}
}, ws = {
	duration: 2e3,
	most: 13,
	light: Cs
}, Ts = {
	duration: 2400,
	light: V({
		op: "paint",
		form: {
			form: "dot",
			radius: z(L, .45),
			along: [
				[-1, -1],
				[1, -1],
				[1, 1],
				[-1, 1]
			],
			at: I,
			closed: !0,
			stretch: !0
		}
	}, .22, 10)
}, Es = R(z(I, P), z(F("v"), 2.6)), Ds = z(Go(Es), {
	fn: "min",
	of: [.7, z(Ho, .8)]
});
function Os(e, t) {
	return z(Zo(B({
		fn: "abs",
		of: B(F("u"), e)
	}, z(L, .3))), t);
}
var ks = {
	duration: 2e3,
	light: {
		op: "light",
		value: {
			fn: "max",
			of: [Os(Ds, R(.55, z(.45, Ko(Es)))), Os(z(Ds, -1), B(.55, z(.45, Ko(Es))))]
		}
	}
}, As = {
	duration: 1800,
	light: V({
		op: "paint",
		form: {
			form: "dot",
			radius: z(L, .45),
			along: [
				[-1, 0],
				[-.35, 0],
				[-.2, -.25],
				[-.08, .75],
				[.06, -.95],
				[.2, .3],
				[.32, 0],
				[1, 0]
			],
			at: I,
			stretch: !0
		}
	}, .3, 12)
}, js = {
	duration: 2800,
	light: {
		op: "light",
		value: Zo(B(R(z(-1, qo([
			[0, -1.15],
			[.45, .45],
			[.6, .45],
			[1, -1.15]
		]), R(Uo, L)), z(.12, Go(R(z(F("u"), 3.5), z(I, P * 2))))), F("v")))
	}
}, Ms = B(z(F("input"), R(z(Ho, 2), L)), R(Ho, z(L, .5))), Ns = {
	duration: 1600,
	input: 33,
	light: {
		op: "brightest",
		of: [{
			op: "light",
			value: Zo(B(F("u"), Ms))
		}, {
			op: "gain",
			of: {
				op: "sparkle",
				density: .12,
				speed: 2
			},
			by: .35
		}]
	}
}, Ps = {
	duration: 1600,
	input: 33,
	light: Xo({
		form: "arc",
		radius: .66,
		start: z(F("input"), Math.PI),
		sweep: z(F("input"), P),
		width: .24
	}, { light: R(.75, z(.25, {
		fn: "pulse",
		low: 0,
		high: 1,
		beats: 2
	})) })
}, Fs = z(R(Uo, L), R(.08, z(F("input"), R(.35, z(.65, {
	fn: "noise",
	x: z(F("col"), 1.3),
	y: 0,
	z: z(I, 4),
	period: 4
}))))), Is = {
	duration: 1200,
	input: 9,
	light: {
		op: "light",
		value: Zo(B({
			fn: "abs",
			of: F("v")
		}, Fs))
	}
}, Ls = {
	duration: 4e3,
	light: {
		op: "text",
		text: "LOADING",
		font: "5x7",
		scroll: 1
	}
}, Rs = {
	duration: 4e3,
	most: 13,
	light: {
		op: "life",
		density: .35,
		steps: 12
	}
}, zs = {
	duration: 4e3,
	most: 13,
	light: {
		op: "sand",
		rate: .5
	}
}, Bs = {
	duration: 4e3,
	most: 13,
	light: {
		op: "flock",
		count: 6
	}
}, Vs = {
	duration: 5e3,
	most: 13,
	light: { op: "reaction" }
}, Hs = {
	duration: 2e3,
	light: Cs,
	scale: Cs
}, Us = {
	fn: "mod",
	a: R(I, F("seed")),
	b: 1
}, Ws = {
	duration: 2400,
	light: V({
		op: "particles",
		count: 8,
		x: z(Go(z(F("seed"), P)), Us, 1.1),
		y: z(-1, Ko(z(F("seed"), P)), Us, 1.1),
		size: z(L, .45),
		light: B(1, Us)
	}, .06, 4),
	angle: {
		op: "light",
		value: {
			fn: "mod",
			a: R(z(I, 2), z(F("index"), .13)),
			b: 1
		}
	}
}, Gs = {
	duration: 3e3,
	light: {
		op: "light",
		value: R(.35, z(.65, {
			fn: "pow",
			a: {
				fn: "clamp",
				of: Go(R(z(F("u"), 3), z(I, P)))
			},
			b: 1.5
		}))
	},
	tint: {
		op: "light",
		value: {
			fn: "mod",
			a: R(z(F("u"), .25), z(F("v"), .15), I),
			b: 1
		}
	}
}, Ks = {
	duration: 900,
	once: !0,
	outcome: "success",
	light: Xo({
		form: "polyline",
		points: [
			[-.58, .02],
			[-.16, .44],
			[.6, -.42]
		],
		width: .27,
		upTo: qo([[.05, 0], [.55, 1]], "out")
	}, {
		light: qo([
			[0, .75],
			[.55, 1],
			[1, .92]
		]),
		glow: .5
	})
}, qs = {
	fn: "max",
	of: [0, B(I, .6)]
};
function Js(e, t, n, r) {
	return {
		form: "polyline",
		points: [e, t],
		width: .27,
		upTo: qo([[n, 0], [r, 1]], "out")
	};
}
var Ys = {
	orbit: Qo,
	spinner: ts,
	pulse: rs,
	breathe: is,
	scan: as,
	radar: os,
	spiral: cs,
	bounce: us,
	equalizer: fs,
	typing: ms,
	wave: hs,
	rain: _s,
	sparkle: vs,
	plasma: ys,
	metaballs: xs,
	forms: Ss,
	ripple: ws,
	snake: Ts,
	helix: ks,
	heartbeat: As,
	fill: js,
	progress: Ns,
	progressRing: Ps,
	voice: Is,
	marquee: Ls,
	life: Rs,
	sand: zs,
	flock: Bs,
	reaction: Vs,
	swell: Hs,
	confetti: Ws,
	spectrum: Gs,
	check: Ks,
	cross: {
		duration: 900,
		once: !0,
		outcome: "failure",
		light: Xo({
			form: "place",
			x: z(Go(z(qs, 40)), .12, B(1, {
				fn: "ease",
				name: "out",
				of: Wo(qs, .4)
			})),
			of: {
				form: "union",
				of: [Js([-.5, -.5], [.5, .5], .05, .35), Js([.5, -.5], [-.5, .5], .3, .6)]
			}
		}, { glow: .5 })
	}
}, Xs = Object.keys(Ys).filter((e) => e in Ys);
function Zs(e) {
	return typeof e == "string" ? Ys[e] : e;
}
// demos/materials/dots-engine/vendor/dots-engine/src/dot-matrix/dot-matrix-primitive.ts
var Qs = ["running", "paused"], $s = [...Eo, "none"], ec = 560;
function tc(e, t, n) {
	return t !== void 0 && e.includes(t) ? t : n;
}
function nc(e, t, n) {
	return e !== void 0 && Number.isFinite(e) && e >= t ? e : n;
}
function rc(e) {
	return typeof e == "object" ? e : tc(Xs, e, "orbit");
}
function ic(e) {
	return typeof e == "object" ? e : tc(fr, e, "square");
}
function ac(e) {
	return typeof e == "string" ? e.split(",").map((e) => e.trim()) : e ?? [];
}
function oc(e) {
	let t = ac(e);
	return t.length > 1 ? t.slice(0, 8) : void 0;
}
function sc(e) {
	return {
		pattern: rc(e.pattern),
		lattice: ic(e.lattice),
		size: nc(e.size, 8, 20),
		grid: e.grid === void 0 ? void 0 : Math.round(nc(e.grid, 1, 9)),
		dot: tc(er, e.dot, "round"),
		glow: Math.min(1, nc(e.glow, 0, 1)),
		floor: Math.min(1, nc(e.floor, 0, 1)),
		speed: nc(e.speed, .01, 1),
		status: tc(Qs, e.status, "running"),
		color: e.color ?? ac(e.colors)[0],
		colors: oc(e.colors),
		input: Math.min(1, nc(e.value, 0, 0)),
		active: e.active !== !1,
		enter: e.enter === !0,
		morph: tc($s, e.morph, "wave"),
		renderer: e.renderer ?? yo,
		messages: e.messages ?? kr
	};
}
function cc(e) {
	let t = Zs(e.pattern);
	return gr(e.lattice, e.grid ?? hr(e.size, t.most ?? 9));
}
var lc = /* @__PURE__ */ new WeakMap(), uc = { seen: 0 };
function dc(e) {
	if (typeof e == "string") return e;
	let t = lc.get(e);
	if (t !== void 0) return `custom-${t}`;
	uc.seen += 1;
	let n = uc.seen;
	return lc.set(e, n), `custom-${n}`;
}
function fc(e, t) {
	return e.look === t.look && e.content === t.content && e.color === t.color;
}
function pc(e) {
	return {
		look: [
			e.size,
			e.dot,
			e.glow,
			e.floor,
			e.renderer.name
		].join(":"),
		content: [
			dc(e.pattern),
			cc(e).key,
			e.active
		].join(":"),
		color: [e.color ?? "current", ...e.colors ?? []].join("|")
	};
}
function mc(e, t, n, r) {
	let i = e.ownerDocument.createElement("span");
	return i.dataset.slot = "dot-matrix-layer", i.setAttribute("aria-hidden", "true"), Object.assign(i.style, {
		position: "absolute",
		inset: "0"
	}), t.color !== void 0 && (i.style.color = t.color), e.append(i), {
		el: i,
		player: t.renderer.mount(i, {
			track: n,
			dot: t.dot,
			glow: t.glow,
			floor: t.floor,
			speed: t.speed,
			size: t.size,
			input: t.input,
			...t.colors === void 0 ? {} : { colors: t.colors },
			...r === void 0 ? {} : { from: r }
		})
	};
}
function hc(e) {
	e?.player.destroy(), e?.el.remove();
}
function gc(e) {
	return e.closest("[aria-hidden=\"true\"]") === null;
}
function _c(e) {
	let t = e.timeline.currentTime;
	return typeof t == "number" ? t : performance.now();
}
var vc = Xt({
	name: "dot-matrix",
	options: {
		pattern: (e) => e ?? void 0,
		lattice: (e) => e ?? void 0,
		size: "number",
		grid: "number",
		dot: "string",
		glow: "number",
		floor: "number",
		speed: "number",
		status: "string",
		color: "string",
		colors: "list",
		value: "number",
		active: "boolean",
		enter: "boolean",
		morph: "string",
		renderer: "value",
		messages: "value"
	},
	state: (e) => ({
		...sc(e),
		mounted: !1,
		onScreen: !1,
		visible: !0,
		covered: !1,
		drawn: void 0,
		shown: void 0,
		layer: void 0,
		showing: void 0,
		handoff: void 0,
		entering: !1
	}),
	live: [
		"onScreen",
		"visible",
		"covered",
		"drawn",
		"shown",
		"layer",
		"showing",
		"handoff",
		"entering"
	],
	sync: sc,
	controlled: [],
	api: () => ({}),
	agent: { actions: [] },
	slots: (e) => ({
		root: e({
			attrs: (e) => {
				let t = Zs(e.pattern).outcome ?? "loading", n = ur(cc(e), e.size);
				return {
					"aria-label": e.messages[t],
					"data-pattern": dc(e.pattern),
					"data-state": e.status,
					style: Ar({
						position: "relative",
						display: "inline-block",
						"flex-shrink": "0",
						"vertical-align": "middle",
						contain: "layout",
						width: `${n.width.toFixed(2)}px`,
						height: `${n.height}px`
					})
				};
			},
			bind: (e, t) => {
				let n = e.ownerDocument, r = { alive: !0 }, i = () => {
					let e = t.store.get();
					return e.onScreen && e.visible && !e.covered && e.status === "running";
				}, a = () => {
					let { layer: e, speed: n, input: r, entering: a } = t.store.get();
					e?.player.setSpeed(n), e?.player.setInput(r), a && i() ? (t.store.set({ entering: !1 }), c()) : i() ? e?.player.play() : e?.player.pause();
				}, o = (n, r, i, o) => {
					let s = t.store.get(), c = s.layer, l = mc(e, s, n, o);
					hc(c), t.store.set({
						layer: l,
						showing: {
							track: n,
							start: r,
							input: s.input
						},
						shown: i,
						mounted: !0
					}), a();
				}, s = (e, r) => {
					let a = t.store.get(), { morph: s, showing: c, shown: l } = a, u = _c(n);
					if (s === "none" || c === void 0 || l?.look !== r.look || !i()) {
						o(e, e.once ? u : void 0, r);
						return;
					}
					let d = l.color === r.color || a.layer === void 0 ? void 0 : getComputedStyle(a.layer.el).color, f = Bo(c, e, {
						now: u,
						speed: a.speed,
						kind: s,
						duration: ec,
						input: a.input
					});
					o(f, u, r, d), e.once || t.store.set({ handoff: setTimeout(() => {
						t.store.set({ handoff: void 0 }), o(e, void 0, r);
					}, ec) });
				};
				function c() {
					let e = t.store.get();
					clearTimeout(e.handoff);
					let i = Zs(e.pattern), a = cc(e), c = pc(e);
					if (t.store.set({
						drawn: c,
						handoff: void 0
					}), e.enter && e.showing === void 0) {
						o(Vo(a, i.duration), _c(n), {
							...c,
							content: "dark"
						}), t.store.set({ entering: !0 });
						return;
					}
					let l = e.active ? da(i, a) : Vo(a, i.duration);
					l === void 0 ? ((e.showing === void 0 || e.shown?.look !== c.look) && o(A(i, a, e.input), _c(n), c), Sa(i, a).then((e) => {
						let { drawn: n } = t.store.get();
						return r.alive && n !== void 0 && fc(n, c) && s(e, c), e;
					}).catch((e) => {
						reportError(Error(`Dot Matrix: the pattern "${c.content}" failed to bake.`, { cause: e }));
					})) : s(l, c);
				}
				let l = new IntersectionObserver((e) => {
					t.store.set({ onScreen: e.at(-1)?.isIntersecting ?? !1 });
				});
				l.observe(e);
				let u = () => {
					t.store.set({ visible: n.visibilityState === "visible" });
				};
				n.addEventListener("visibilitychange", u), u(), wo(e, (e) => {
					t.store.set({ covered: e });
				}), gc(e) && Jt(n);
				let d = t.store.subscribe((r, i, o) => {
					let s = t.store.get(), { outcome: l } = Zs(s.pattern);
					o.includes("pattern") && l !== void 0 && gc(e) && Yt(s.messages[l], { doc: n }), s.drawn !== void 0 && fc(pc(s), s.drawn) ? a() : c();
				});
				return c(), () => {
					r.alive = !1, d(), l.disconnect(), n.removeEventListener("visibilitychange", u), To(e);
					let { layer: i, handoff: a } = t.store.get();
					clearTimeout(a), hc(i);
				};
			}
		}),
		stage: e({
			present: (e) => !e.mounted,
			state: (e) => {
				let t = Zs(e.pattern), n = cc(e), r = da(t, n) ?? A(t, n, e.input);
				return {
					lights: e.enter || !e.active ? ma(Vo(n, 1e3), 0) : ma(r, 0, e.input),
					places: Array.from({ length: n.count }, (e, t) => Dr(n, t)),
					look: Er(e.dot, e.glow, lr(n, e.size), e.floor)
				};
			},
			attrs: (e) => ({
				"aria-hidden": "true",
				style: Ar({
					position: "absolute",
					inset: "0",
					color: e.color
				})
			})
		})
	})
}), { Stage: yc } = $n(vc, { stage: "span" }), bc = [];
function xc(e) {
	for (let t = bc.length; t <= e; t += 1) bc.push(`dot-${t}`);
	return bc[e] ?? "";
}
function Sc() {
	return () => {};
}
function Cc() {
	return (0, d.useSyncExternalStore)(Sc, () => !1, () => !0);
}
function wc(...e) {
	let t = {};
	for (let n of e) for (let [e, r] of Object.entries(n ?? {})) t[e.replaceAll(/-([a-z])/gu, (e, t) => t.toUpperCase())] = r;
	return t;
}
function Tc({ pattern: e, lattice: t, size: n, color: r, look: i, value: a, state: o, active: s, enter: c, renderer: l, messages: u = kr, ...d }) {
	let f = Cc();
	return Qn(dn(vc, {
		pattern: e ?? i?.pattern,
		lattice: t ?? i?.lattice,
		size: n,
		grid: i?.grid,
		dot: i?.dot,
		glow: i?.glow,
		floor: i?.floor,
		speed: i?.speed,
		status: o,
		color: r,
		colors: i?.colors,
		value: a,
		active: s,
		enter: c,
		morph: i?.morph,
		renderer: l,
		messages: u
	}), "root", {}, {
		...d,
		children: /* @__PURE__ */ (0, nn.jsx)(yc, { children: ({ lights: e, places: t, look: n }) => {
			if (!f) return;
			let r = wc(n.cell), i = n.floor === void 0 ? void 0 : wc(n.floor), a = wc(n.light), o = n.mark === void 0 ? void 0 : wc(n.mark), s = wc(n.core);
			return e.map((e, n) => {
				let c = br(e);
				return /* @__PURE__ */ (0, nn.jsxs)("span", {
					style: {
						...r,
						...wc(t[n])
					},
					children: [
						i === void 0 ? void 0 : /* @__PURE__ */ (0, nn.jsx)("span", { style: i }),
						e > 0 ? /* @__PURE__ */ (0, nn.jsx)("span", {
							style: {
								...a,
								opacity: e
							},
							children: o === void 0 ? void 0 : /* @__PURE__ */ (0, nn.jsx)("span", { style: o })
						}) : void 0,
						c > 0 ? /* @__PURE__ */ (0, nn.jsx)("span", { style: {
							...s,
							opacity: c
						} }) : void 0
					]
				}, xc(n));
			});
		} })
	}, "output");
}
// ../../../../../AppData/Local/Temp/web-atlas-dots-engine-official/dependencies/node_modules/scheduler/cjs/scheduler.production.js
var Ec = /* @__PURE__ */ o(((e) => {
	function t(e, t) {
		var n = e.length;
		e.push(t);
		a: for (; 0 < n;) {
			var r = n - 1 >>> 1, a = e[r];
			if (0 < i(a, t)) e[r] = t, e[n] = a, n = r;
			else break a;
		}
	}
	function n(e) {
		return e.length === 0 ? null : e[0];
	}
	function r(e) {
		if (e.length === 0) return null;
		var t = e[0], n = e.pop();
		if (n !== t) {
			e[0] = n;
			a: for (var r = 0, a = e.length, o = a >>> 1; r < o;) {
				var s = 2 * (r + 1) - 1, c = e[s], l = s + 1, u = e[l];
				if (0 > i(c, n)) l < a && 0 > i(u, c) ? (e[r] = u, e[l] = n, r = l) : (e[r] = c, e[s] = n, r = s);
				else if (l < a && 0 > i(u, n)) e[r] = u, e[l] = n, r = l;
				else break a;
			}
		}
		return t;
	}
	function i(e, t) {
		var n = e.sortIndex - t.sortIndex;
		return n === 0 ? e.id - t.id : n;
	}
	if (e.unstable_now = void 0, typeof performance == "object" && typeof performance.now == "function") {
		var a = performance;
		e.unstable_now = function() {
			return a.now();
		};
	} else {
		var o = Date, s = o.now();
		e.unstable_now = function() {
			return o.now() - s;
		};
	}
	var c = [], l = [], u = 1, d = null, f = 3, p = !1, m = !1, h = !1, g = !1, _ = typeof setTimeout == "function" ? setTimeout : null, v = typeof clearTimeout == "function" ? clearTimeout : null, y = typeof setImmediate < "u" ? setImmediate : null;
	function b(e) {
		for (var i = n(l); i !== null;) {
			if (i.callback === null) r(l);
			else if (i.startTime <= e) r(l), i.sortIndex = i.expirationTime, t(c, i);
			else break;
			i = n(l);
		}
	}
	function ee(e) {
		if (h = !1, b(e), !m) {
			if (n(c) !== null) m = !0, te || (te = !0, oe());
			else {
				var t = n(l);
				t !== null && le(ee, t.startTime - e);
			}
		}
	}
	var te = !1, ne = -1, re = 5, x = -1;
	function ie() {
		return g ? !0 : !(e.unstable_now() - x < re);
	}
	function ae() {
		if (g = !1, te) {
			var t = e.unstable_now();
			x = t;
			var i = !0;
			try {
				a: {
					m = !1, h && (h = !1, v(ne), ne = -1), p = !0;
					var a = f;
					try {
						b: {
							for (b(t), d = n(c); d !== null && !(d.expirationTime > t && ie());) {
								var o = d.callback;
								if (typeof o == "function") {
									d.callback = null, f = d.priorityLevel;
									var s = o(d.expirationTime <= t);
									if (t = e.unstable_now(), typeof s == "function") {
										d.callback = s, b(t), i = !0;
										break b;
									}
									d === n(c) && r(c), b(t);
								} else r(c);
								d = n(c);
							}
							if (d !== null) i = !0;
							else {
								var u = n(l);
								u !== null && le(ee, u.startTime - t), i = !1;
							}
						}
						break a;
					} finally {
						d = null, f = a, p = !1;
					}
					i = void 0;
				}
			} finally {
				i ? oe() : te = !1;
			}
		}
	}
	var oe;
	if (typeof y == "function") oe = function() {
		y(ae);
	};
	else if (typeof MessageChannel < "u") {
		var se = new MessageChannel(), ce = se.port2;
		se.port1.onmessage = ae, oe = function() {
			ce.postMessage(null);
		};
	} else oe = function() {
		_(ae, 0);
	};
	function le(t, n) {
		ne = _(function() {
			t(e.unstable_now());
		}, n);
	}
	e.unstable_IdlePriority = 5, e.unstable_ImmediatePriority = 1, e.unstable_LowPriority = 4, e.unstable_NormalPriority = 3, e.unstable_Profiling = null, e.unstable_UserBlockingPriority = 2, e.unstable_cancelCallback = function(e) {
		e.callback = null;
	}, e.unstable_forceFrameRate = function(e) {
		0 > e || 125 < e ? console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported") : re = 0 < e ? Math.floor(1e3 / e) : 5;
	}, e.unstable_getCurrentPriorityLevel = function() {
		return f;
	}, e.unstable_next = function(e) {
		switch (f) {
			case 1:
			case 2:
			case 3:
				var t = 3;
				break;
			default: t = f;
		}
		var n = f;
		f = t;
		try {
			return e();
		} finally {
			f = n;
		}
	}, e.unstable_requestPaint = function() {
		g = !0;
	}, e.unstable_runWithPriority = function(e, t) {
		switch (e) {
			case 1:
			case 2:
			case 3:
			case 4:
			case 5: break;
			default: e = 3;
		}
		var n = f;
		f = e;
		try {
			return t();
		} finally {
			f = n;
		}
	}, e.unstable_scheduleCallback = function(r, i, a) {
		var o = e.unstable_now();
		switch (typeof a == "object" && a ? (a = a.delay, a = typeof a == "number" && 0 < a ? o + a : o) : a = o, r) {
			case 1:
				var s = -1;
				break;
			case 2:
				s = 250;
				break;
			case 5:
				s = 1073741823;
				break;
			case 4:
				s = 1e4;
				break;
			default: s = 5e3;
		}
		return s = a + s, r = {
			id: u++,
			callback: i,
			priorityLevel: r,
			startTime: a,
			expirationTime: s,
			sortIndex: -1
		}, a > o ? (r.sortIndex = a, t(l, r), n(c) === null && r === n(l) && (h ? (v(ne), ne = -1) : h = !0, le(ee, a - o))) : (r.sortIndex = s, t(c, r), m || p || (m = !0, te || (te = !0, oe()))), r;
	}, e.unstable_shouldYield = ie, e.unstable_wrapCallback = function(e) {
		var t = f;
		return function() {
			var n = f;
			f = t;
			try {
				return e.apply(this, arguments);
			} finally {
				f = n;
			}
		};
	};
})), Dc = /* @__PURE__ */ o(((e, t) => {
	t.exports = Ec();
})), Oc = /* @__PURE__ */ o(((e) => {
	var t = u();
	function n(e) {
		var t = "https://react.dev/errors/" + e;
		if (1 < arguments.length) {
			t += "?args[]=" + encodeURIComponent(arguments[1]);
			for (var n = 2; n < arguments.length; n++) t += "&args[]=" + encodeURIComponent(arguments[n]);
		}
		return "Minified React error #" + e + "; visit " + t + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
	}
	function r() {}
	var i = {
		d: {
			f: r,
			r: function() {
				throw Error(n(522));
			},
			D: r,
			C: r,
			L: r,
			m: r,
			X: r,
			S: r,
			M: r
		},
		p: 0,
		findDOMNode: null
	}, a = Symbol.for("react.portal"), o = Symbol.for("react.recoverable"), s = Symbol.for("react.optimistic_key");
	function c(e, t, n) {
		var r = 3 < arguments.length && arguments[3] !== void 0 ? arguments[3] : null;
		return {
			$$typeof: a,
			key: r == null ? null : r === s ? s : "" + r,
			children: e,
			containerInfo: t,
			implementation: n
		};
	}
	var l = t.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
	function d(e, t) {
		if (e === "font") return "";
		if (typeof t == "string") return t === "use-credentials" ? t : "";
	}
	e.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = i, e.browser = function(e) {
		return {
			$$typeof: o,
			_reason: e
		};
	}, e.createPortal = function(e, t) {
		var r = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
		if (!t || t.nodeType !== 1 && t.nodeType !== 9 && t.nodeType !== 11) throw Error(n(299));
		return c(e, t, null, r);
	}, e.flushSync = function(e) {
		var t = l.T, n = i.p;
		try {
			if (l.T = null, i.p = 2, e) return e();
		} finally {
			l.T = t, i.p = n, i.d.f();
		}
	}, e.preconnect = function(e, t) {
		typeof e == "string" && (t ? (t = t.crossOrigin, t = typeof t == "string" ? t === "use-credentials" ? t : "" : void 0) : t = null, i.d.C(e, t));
	}, e.prefetchDNS = function(e) {
		typeof e == "string" && i.d.D(e);
	}, e.preinit = function(e, t) {
		if (typeof e == "string" && t && typeof t.as == "string") {
			var n = t.as, r = d(n, t.crossOrigin), a = typeof t.integrity == "string" ? t.integrity : void 0, o = typeof t.fetchPriority == "string" ? t.fetchPriority : void 0;
			n === "style" ? i.d.S(e, typeof t.precedence == "string" ? t.precedence : void 0, {
				crossOrigin: r,
				integrity: a,
				fetchPriority: o
			}) : n === "script" && i.d.X(e, {
				crossOrigin: r,
				integrity: a,
				fetchPriority: o,
				nonce: typeof t.nonce == "string" ? t.nonce : void 0
			});
		}
	}, e.preinitModule = function(e, t) {
		if (typeof e == "string") {
			if (typeof t == "object" && t) {
				if (t.as == null || t.as === "script") {
					var n = d(t.as, t.crossOrigin);
					i.d.M(e, {
						crossOrigin: n,
						integrity: typeof t.integrity == "string" ? t.integrity : void 0,
						nonce: typeof t.nonce == "string" ? t.nonce : void 0,
						fetchPriority: typeof t.fetchPriority == "string" ? t.fetchPriority : void 0
					});
				}
			} else t ?? i.d.M(e);
		}
	}, e.preload = function(e, t) {
		if (typeof e == "string" && typeof t == "object" && t && typeof t.as == "string") {
			var n = t.as, r = d(n, t.crossOrigin);
			i.d.L(e, n, {
				crossOrigin: r,
				integrity: typeof t.integrity == "string" ? t.integrity : void 0,
				nonce: typeof t.nonce == "string" ? t.nonce : void 0,
				type: typeof t.type == "string" ? t.type : void 0,
				fetchPriority: typeof t.fetchPriority == "string" ? t.fetchPriority : void 0,
				referrerPolicy: typeof t.referrerPolicy == "string" ? t.referrerPolicy : void 0,
				imageSrcSet: typeof t.imageSrcSet == "string" ? t.imageSrcSet : void 0,
				imageSizes: typeof t.imageSizes == "string" ? t.imageSizes : void 0,
				media: typeof t.media == "string" ? t.media : void 0
			});
		}
	}, e.preloadModule = function(e, t) {
		if (typeof e == "string") {
			if (t) {
				var n = d(t.as, t.crossOrigin);
				i.d.m(e, {
					as: typeof t.as == "string" && t.as !== "script" ? t.as : void 0,
					crossOrigin: n,
					integrity: typeof t.integrity == "string" ? t.integrity : void 0,
					nonce: typeof t.nonce == "string" ? t.nonce : void 0,
					fetchPriority: typeof t.fetchPriority == "string" ? t.fetchPriority : void 0
				});
			} else i.d.m(e);
		}
	}, e.requestFormReset = function(e) {
		i.d.r(e);
	}, e.unstable_batchedUpdates = function(e, t) {
		return e(t);
	}, e.useFormState = function(e, t, n) {
		return l.H.useFormState(e, t, n);
	}, e.useFormStatus = function() {
		return l.H.useHostTransitionStatus();
	}, e.version = "19.3.1";
})), kc = /* @__PURE__ */ o(((e, t) => {
	function n() {
		if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u" && typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE == "function") try {
			__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(n);
		} catch (e) {
			console.error(e);
		}
	}
	n(), t.exports = Oc();
})), Ac = /* @__PURE__ */ o(((e) => {
	var t = Dc(), n = u(), r = kc();
	function i(e) {
		var t = "https://react.dev/errors/" + e;
		if (1 < arguments.length) {
			t += "?args[]=" + encodeURIComponent(arguments[1]);
			for (var n = 2; n < arguments.length; n++) t += "&args[]=" + encodeURIComponent(arguments[n]);
		}
		return "Minified React error #" + e + "; visit " + t + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
	}
	function a(e) {
		return !(!e || e.nodeType !== 1 && e.nodeType !== 9 && e.nodeType !== 11);
	}
	function o(e) {
		for (var t = e, n = t; n && !n.alternate;) t = n, t.flags & 4098 && (e = t.return), n = t.return;
		for (; t.return;) t = t.return;
		return t.tag === 3 ? e : null;
	}
	function s(e) {
		if (e.tag === 13) {
			var t = e.memoizedState;
			if (t === null && (e = e.alternate, e !== null && (t = e.memoizedState)), t !== null) return t.dehydrated;
		}
		return null;
	}
	function c(e) {
		if (e.tag === 31) {
			var t = e.memoizedState;
			if (t === null && (e = e.alternate, e !== null && (t = e.memoizedState)), t !== null) return t.dehydrated;
		}
		return null;
	}
	function l(e) {
		if (o(e) !== e) throw Error(i(188));
	}
	function d(e) {
		var t = e.alternate;
		if (!t) {
			if (t = o(e), t === null) throw Error(i(188));
			return t === e ? e : null;
		}
		for (var n = e, r = t;;) {
			var a = n.return;
			if (a === null) break;
			var s = a.alternate;
			if (s === null) {
				if (r = a.return, r !== null) {
					n = r;
					continue;
				}
				break;
			}
			if (a.child === s.child) {
				for (s = a.child; s;) {
					if (s === n) return l(a), e;
					if (s === r) return l(a), t;
					s = s.sibling;
				}
				throw Error(i(188));
			}
			if (n.return !== r.return) n = a, r = s;
			else {
				for (var c = !1, u = a.child; u;) {
					if (u === n) {
						c = !0, n = a, r = s;
						break;
					}
					if (u === r) {
						c = !0, r = a, n = s;
						break;
					}
					u = u.sibling;
				}
				if (!c) {
					for (u = s.child; u;) {
						if (u === n) {
							c = !0, n = s, r = a;
							break;
						}
						if (u === r) {
							c = !0, r = s, n = a;
							break;
						}
						u = u.sibling;
					}
					if (!c) throw Error(i(189));
				}
			}
			if (n.alternate !== r) throw Error(i(190));
		}
		if (n.tag !== 3) throw Error(i(188));
		return n.stateNode.current === n ? e : t;
	}
	function f(e) {
		var t = e.tag;
		if (t === 5 || t === 26 || t === 27 || t === 6) return e;
		for (e = e.child; e !== null;) {
			if (t = f(e), t !== null) return t;
			e = e.sibling;
		}
		return null;
	}
	function p(e, t, n, r, i, a) {
		for (; e !== null;) {
			if ((e.tag === 5 || e.tag === 27 || e.tag === 6) && n(e, r, i, a) || (e.tag !== 22 || e.memoizedState === null) && (t || e.tag !== 5 && e.tag !== 27) && p(e.child, t, n, r, i, a)) return !0;
			e = e.sibling;
		}
		return !1;
	}
	function m(e) {
		for (e = e.return; e !== null;) {
			if (e.tag === 3 || e.tag === 5 || e.tag === 27) return e;
			e = e.return;
		}
		return null;
	}
	function h(e) {
		var t = !1;
		for (e = e.return; e !== null && (e.tag === 4 && (t = !0), e.tag !== 3 && e.tag !== 5 && e.tag !== 27);) e = e.return;
		return t;
	}
	function g(e) {
		var t = [null, null], n = m(e);
		return n === null || _(t, e, n.child, { foundSelf: !1 }), t;
	}
	function _(e, t, n, r) {
		for (; n !== null;) {
			if (n === t) r.foundSelf = !0;
			else if (n.tag === 5 || n.tag === 27 || n.tag === 6) {
				if (r.foundSelf) return e[1] = n, !0;
				e[0] = n;
			} else if ((n.tag !== 22 || n.memoizedState === null) && _(e, t, n.child, r)) return !0;
			n = n.sibling;
		}
		return !1;
	}
	function v(e) {
		switch (e.tag) {
			case 5:
			case 27:
			case 6: return e.stateNode;
			case 3: return e.stateNode.containerInfo;
			default: throw Error(i(559));
		}
	}
	var y = null, b = null;
	function ee(e, t, n) {
		return e === n || e === t && (y = e, !0);
	}
	function te(e, t, n) {
		return e === n ? (b = e, !1) : e === t && (b !== null && (y = e), !0);
	}
	function ne(e) {
		if (e === null) return null;
		do
			e = e === null ? null : e.return;
		while (e && e.tag !== 5 && e.tag !== 27 && e.tag !== 3);
		return e || null;
	}
	function re(e, t, n) {
		for (var r = 0, i = e; i; i = n(i)) r++;
		i = 0;
		for (var a = t; a; a = n(a)) i++;
		for (; 0 < r - i;) e = n(e), r--;
		for (; 0 < i - r;) t = n(t), i--;
		for (; r--;) {
			if (e === t || t !== null && e === t.alternate) return e;
			e = n(e), t = n(t);
		}
		return null;
	}
	var x = Object.assign, ie = Symbol.for("react.element"), ae = Symbol.for("react.transitional.element"), oe = Symbol.for("react.portal"), se = Symbol.for("react.fragment"), ce = Symbol.for("react.strict_mode"), le = Symbol.for("react.profiler"), ue = Symbol.for("react.consumer"), de = Symbol.for("react.context"), fe = Symbol.for("react.forward_ref"), pe = Symbol.for("react.suspense"), me = Symbol.for("react.suspense_list"), he = Symbol.for("react.memo"), ge = Symbol.for("react.lazy"), _e = Symbol.for("react.activity"), ve = Symbol.for("react.legacy_hidden"), ye = Symbol.for("react.memo_cache_sentinel"), be = Symbol.for("react.view_transition"), xe = Symbol.for("react.recoverable"), Se = Symbol.iterator;
	function Ce(e) {
		return typeof e != "object" || !e ? null : (e = Se && e[Se] || e["@@iterator"], typeof e == "function" ? e : null);
	}
	var we = Symbol.for("react.client.reference");
	function Te(e) {
		if (e == null) return null;
		if (typeof e == "function") return e.$$typeof === we ? null : e.displayName || e.name || null;
		if (typeof e == "string") return e;
		switch (e) {
			case se: return "Fragment";
			case le: return "Profiler";
			case ce: return "StrictMode";
			case pe: return "Suspense";
			case me: return "SuspenseList";
			case _e: return "Activity";
			case be: return "ViewTransition";
		}
		if (typeof e == "object") switch (e.$$typeof) {
			case oe: return "Portal";
			case de: return e.displayName || "Context";
			case ue: return (e._context.displayName || "Context") + ".Consumer";
			case fe:
				var t = e.render;
				return e = e.displayName, e ||= (e = t.displayName || t.name || "", e === "" ? "ForwardRef" : "ForwardRef(" + e + ")"), e;
			case he: return t = e.displayName || null, t === null ? Te(e.type) || "Memo" : t;
			case ge:
				t = e._payload, e = e._init;
				try {
					return Te(e(t));
				} catch {}
		}
		return null;
	}
	var Ee = Array.isArray, S = n.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, C = r.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, De = {
		pending: !1,
		data: null,
		method: null,
		action: null
	}, Oe = [], ke = -1;
	function Ae(e) {
		return { current: e };
	}
	function je(e) {
		0 > ke || (e.current = Oe[ke], Oe[ke] = null, ke--);
	}
	function w(e, t) {
		ke++, Oe[ke] = e.current, e.current = t;
	}
	var Me = Ae(null), Ne = Ae(null), Pe = Ae(null), Fe = Ae(null);
	function Ie(e, t) {
		switch (w(Pe, t), w(Ne, e), w(Me, null), t.nodeType) {
			case 9:
			case 11:
				e = (e = t.documentElement) && (e = e.namespaceURI) ? up(e) : 0;
				break;
			default: if (e = t.tagName, t = t.namespaceURI) t = up(t), e = dp(t, e);
			else switch (e) {
				case "svg":
					e = 1;
					break;
				case "math":
					e = 2;
					break;
				default: e = 0;
			}
		}
		je(Me), w(Me, e);
	}
	function Le() {
		je(Me), je(Ne), je(Pe);
	}
	function Re(e) {
		var t = e.memoizedState;
		t !== null && (sh._currentValue = t.memoizedState, w(Fe, e)), t = Me.current;
		var n = dp(t, e.type);
		t !== n && (w(Ne, e), w(Me, n));
	}
	function ze(e) {
		Ne.current === e && (je(Me), je(Ne)), Fe.current === e && (je(Fe), sh._currentValue = De);
	}
	var Be, Ve;
	function He(e) {
		if (Be === void 0) try {
			throw Error();
		} catch (e) {
			var t = e.stack.trim().match(/\n( *(at )?)/);
			Be = t && t[1] || "", Ve = -1 < e.stack.indexOf("\n    at") ? " (<anonymous>)" : -1 < e.stack.indexOf("@") ? "@unknown:0:0" : "";
		}
		return "\n" + Be + e + Ve;
	}
	var Ue = !1;
	function We(e, t) {
		if (!e || Ue) return "";
		Ue = !0;
		var n = Error.prepareStackTrace;
		Error.prepareStackTrace = void 0;
		try {
			var r = { DetermineComponentFrameRoot: function() {
				try {
					if (t) {
						var n = function() {
							throw Error();
						};
						if (Object.defineProperty(n.prototype, "props", { set: function() {
							throw Error();
						} }), typeof Reflect == "object" && Reflect.construct) {
							try {
								Reflect.construct(n, []);
							} catch (e) {
								var r = e;
							}
							Reflect.construct(e, [], n);
						} else {
							try {
								n.call();
							} catch (e) {
								r = e;
							}
							n = !1;
							try {
								var i = Object.getOwnPropertyDescriptor(e.prototype, "props");
								Object.defineProperty(e.prototype, "props", {
									configurable: !0,
									set: function() {
										throw Error();
									}
								}), n = !0, new e();
							} finally {
								n && (i === void 0 ? delete e.prototype.props : Object.defineProperty(e.prototype, "props", i));
							}
						}
					} else {
						try {
							throw Error();
						} catch (e) {
							r = e;
						}
						(n = e()) && typeof n.catch == "function" && n.catch(function() {});
					}
				} catch (e) {
					if (e && r && typeof e.stack == "string") return [e.stack, r.stack];
				}
				return [null, null];
			} };
			r.DetermineComponentFrameRoot.displayName = "DetermineComponentFrameRoot";
			var i = Object.getOwnPropertyDescriptor(r.DetermineComponentFrameRoot, "name");
			i && i.configurable && Object.defineProperty(r.DetermineComponentFrameRoot, "name", { value: "DetermineComponentFrameRoot" });
			var a = r.DetermineComponentFrameRoot(), o = a[0], s = a[1];
			if (o && s) {
				var c = o.split("\n"), l = s.split("\n");
				for (i = r = 0; r < c.length && !c[r].includes("DetermineComponentFrameRoot");) r++;
				for (; i < l.length && !l[i].includes("DetermineComponentFrameRoot");) i++;
				if (r === c.length || i === l.length) for (r = c.length - 1, i = l.length - 1; 1 <= r && 0 <= i && c[r] !== l[i];) i--;
				for (; 1 <= r && 0 <= i; r--, i--) if (c[r] !== l[i]) {
					if (r !== 1 || i !== 1) do
						if (r--, i--, 0 > i || c[r] !== l[i]) {
							var u = "\n" + c[r].replace(" at new ", " at ");
							return e.displayName && u.includes("<anonymous>") && (u = u.replace("<anonymous>", e.displayName)), u;
						}
					while (1 <= r && 0 <= i);
					break;
				}
			}
		} finally {
			Ue = !1, Error.prepareStackTrace = n;
		}
		return (n = e ? e.displayName || e.name : "") ? He(n) : "";
	}
	function Ge(e, t) {
		switch (e.tag) {
			case 26:
			case 27:
			case 5: return He(e.type);
			case 16: return He("Lazy");
			case 13: return e.child !== t && t !== null ? He("Suspense Fallback") : He("Suspense");
			case 19: return He("SuspenseList");
			case 0:
			case 15: return We(e.type, !1);
			case 11: return We(e.type.render, !1);
			case 1: return We(e.type, !0);
			case 31: return He("Activity");
			case 30: return He("ViewTransition");
			default: return "";
		}
	}
	function Ke(e) {
		try {
			var t = "", n = null;
			do
				t += Ge(e, n), n = e, e = e.return;
			while (e);
			return t;
		} catch (e) {
			return "\nError generating stack: " + e.message + "\n" + e.stack;
		}
	}
	var qe = Object.prototype.hasOwnProperty, Je = t.unstable_scheduleCallback, Ye = t.unstable_cancelCallback, Xe = t.unstable_shouldYield, Ze = t.unstable_requestPaint, T = t.unstable_now, Qe = t.unstable_getCurrentPriorityLevel, $e = t.unstable_ImmediatePriority, et = t.unstable_UserBlockingPriority, tt = t.unstable_NormalPriority, nt = t.unstable_LowPriority, rt = t.unstable_IdlePriority, it = t.log, at = t.unstable_setDisableYieldValue, ot = null, st = null;
	function ct(e) {
		if (typeof it == "function" && at(e), st && typeof st.setStrictMode == "function") try {
			st.setStrictMode(ot, e);
		} catch {}
	}
	var lt = Math.clz32 ? Math.clz32 : ft, ut = Math.log, dt = Math.LN2;
	function ft(e) {
		return e >>>= 0, e === 0 ? 32 : 31 - (ut(e) / dt | 0) | 0;
	}
	var pt = 256, mt = 262144, ht = 4194304;
	function gt(e) {
		var t = e & 42;
		if (t !== 0) return t;
		switch (e & -e) {
			case 1: return 1;
			case 2: return 2;
			case 4: return 4;
			case 8: return 8;
			case 16: return 16;
			case 32: return 32;
			case 64: return 64;
			case 128: return 128;
			case 256:
			case 512:
			case 1024:
			case 2048:
			case 4096:
			case 8192:
			case 16384:
			case 32768:
			case 65536:
			case 131072: return e & -e;
			case 262144:
			case 524288:
			case 1048576:
			case 2097152: return e & 3932160;
			case 4194304:
			case 8388608:
			case 16777216:
			case 33554432: return e & 62914560;
			case 67108864: return 67108864;
			case 134217728: return 134217728;
			case 268435456: return 268435456;
			case 536870912: return 536870912;
			case 1073741824: return 0;
			default: return e;
		}
	}
	function _t(e, t, n) {
		var r = e.pendingLanes;
		if (r === 0) return 0;
		var i = 0, a = e.suspendedLanes, o = e.pingedLanes;
		e = e.warmLanes;
		var s = r & 134217727;
		return s === 0 ? (s = r & ~a, s === 0 ? o === 0 ? n || (n = r & ~e, n !== 0 && (i = gt(n))) : i = gt(o) : i = gt(s)) : (r = s & ~a, r === 0 ? (o &= s, o === 0 ? n || (n = s & ~e, n !== 0 && (i = gt(n))) : i = gt(o)) : i = gt(r)), i === 0 ? 0 : t !== 0 && t !== i && (t & a) === 0 && (a = i & -i, n = t & -t, a >= n || a === 32 && n & 4194048) ? t : i;
	}
	function vt(e, t) {
		return (e.pendingLanes & ~(e.suspendedLanes & ~e.pingedLanes) & t) === 0;
	}
	function yt(e, t) {
		t & 8 && (t |= t & 32);
		var n = e.entangledLanes;
		if (n !== 0) for (e = e.entanglements, n &= t; 0 < n;) {
			var r = 31 - lt(n), i = 1 << r;
			t |= e[r], n &= ~i;
		}
		return t;
	}
	function bt(e, t) {
		switch (e) {
			case 1:
			case 2:
			case 4:
			case 8:
			case 64: return t + 250;
			case 16:
			case 32:
			case 128:
			case 256:
			case 512:
			case 1024:
			case 2048:
			case 4096:
			case 8192:
			case 16384:
			case 32768:
			case 65536:
			case 131072:
			case 262144:
			case 524288:
			case 1048576:
			case 2097152: return t + 5e3;
			case 4194304:
			case 8388608:
			case 16777216:
			case 33554432: return -1;
			case 67108864:
			case 134217728:
			case 268435456:
			case 536870912:
			case 1073741824: return -1;
			default: return -1;
		}
	}
	function xt() {
		var e = ht;
		return ht <<= 1, !(ht & 62914560) && (ht = 4194304), e;
	}
	function St(e) {
		for (var t = [], n = 0; 31 > n; n++) t.push(e);
		return t;
	}
	function Ct(e, t) {
		e.pendingLanes |= t, t !== 268435456 && (e.suspendedLanes = 0, e.pingedLanes = 0, e.warmLanes = 0);
	}
	function wt(e, t, n, r, i, a) {
		var o = e.pendingLanes;
		e.pendingLanes = n, e.suspendedLanes = 0, e.pingedLanes = 0, e.warmLanes = 0, e.expiredLanes &= n, e.entangledLanes &= n, e.errorRecoveryDisabledLanes &= n, e.shellSuspendCounter = 0;
		var s = e.entanglements, c = e.expirationTimes, l = e.hiddenUpdates;
		for (n = o & ~n; 0 < n;) {
			var u = 31 - lt(n), d = 1 << u;
			s[u] = 0, c[u] = -1;
			var f = l[u];
			if (f !== null) for (l[u] = null, u = 0; u < f.length; u++) {
				var p = f[u];
				p !== null && (p.lane &= -536870913);
			}
			n &= ~d;
		}
		r !== 0 && Tt(e, r, 0), a !== 0 && i === 0 && e.tag !== 0 && (e.suspendedLanes |= a & ~(o & ~t));
	}
	function Tt(e, t, n) {
		e.pendingLanes |= t, e.suspendedLanes &= ~t;
		var r = 31 - lt(t);
		e.entangledLanes |= t, e.entanglements[r] = e.entanglements[r] | 1073741824 | n & 261930;
	}
	function Et(e, t) {
		var n = e.entangledLanes |= t;
		for (e = e.entanglements; n;) {
			var r = 31 - lt(n), i = 1 << r;
			i & t | e[r] & t && (e[r] |= t), n &= ~i;
		}
	}
	function Dt(e, t) {
		var n = t & -t;
		return n = n & 42 ? 1 : Ot(n), (n & (e.suspendedLanes | t)) === 0 ? n : 0;
	}
	function Ot(e) {
		switch (e) {
			case 2:
				e = 1;
				break;
			case 8:
				e = 4;
				break;
			case 32:
				e = 16;
				break;
			case 256:
			case 512:
			case 1024:
			case 2048:
			case 4096:
			case 8192:
			case 16384:
			case 32768:
			case 65536:
			case 131072:
			case 262144:
			case 524288:
			case 1048576:
			case 2097152:
			case 4194304:
			case 8388608:
			case 16777216:
			case 33554432:
				e = 128;
				break;
			case 268435456:
				e = 134217728;
				break;
			default: e = 0;
		}
		return e;
	}
	function kt(e) {
		return e &= -e, 2 < e ? 8 < e ? e & 134217727 ? 32 : 268435456 : 8 : 2;
	}
	function At() {
		var e = C.p;
		return e === 0 ? (e = window.event, e === void 0 ? 32 : Ch(e.type)) : e;
	}
	function jt(e, t) {
		var n = C.p;
		try {
			return C.p = e, t();
		} finally {
			C.p = n;
		}
	}
	var Mt = Math.random().toString(36).slice(2), Nt = "__reactFiber$" + Mt, Pt = "__reactProps$" + Mt, Ft = "__reactContainer$" + Mt, It = "__reactEvents$" + Mt, Lt = "__reactListeners$" + Mt, Rt = "__reactHandles$" + Mt, zt = "__reactResources$" + Mt, Bt = "__reactMarker$" + Mt, Vt = "__reactLoad$" + Mt;
	function Ht(e) {
		delete e[Nt], delete e[Pt], delete e[Lt], delete e[Rt];
	}
	function Ut(e) {
		var t;
		if (t = e[Nt]) return t;
		for (var n = e.parentNode; n;) {
			if (t = n[Ft] || n[Nt]) {
				if (n = t.alternate, t.child !== null || n !== null && n.child !== null) for (e = fm(e); e !== null;) {
					if (n = e[Nt]) return n;
					e = fm(e);
				}
				return t;
			}
			e = n, n = e.parentNode;
		}
		return null;
	}
	function Wt(e) {
		if (e = e[Nt] || e[Ft]) {
			var t = e.tag;
			if (t === 5 || t === 6 || t === 13 || t === 31 || t === 26 || t === 27 || t === 3) return e;
		}
		return null;
	}
	function Gt(e) {
		var t = e.tag;
		if (t === 5 || t === 26 || t === 27 || t === 6) return e.stateNode;
		throw Error(i(33));
	}
	function Kt(e) {
		var t = e[zt];
		return t ||= e[zt] = {
			hoistableStyles: /* @__PURE__ */ new Map(),
			hoistableScripts: /* @__PURE__ */ new Map()
		}, t;
	}
	function qt(e) {
		e[Bt] = !0;
	}
	function Jt(e) {
		e[Vt] = void 0;
	}
	var Yt = /* @__PURE__ */ new Set(), Xt = {};
	function Zt(e, t) {
		Qt(e, t), Qt(e + "Capture", t);
	}
	function Qt(e, t) {
		for (Xt[e] = t, e = 0; e < t.length; e++) Yt.add(t[e]);
	}
	var $t = RegExp("^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"), en = {}, tn = {};
	function nn(e) {
		return qe.call(tn, e) ? !0 : qe.call(en, e) ? !1 : $t.test(e) ? tn[e] = !0 : (en[e] = !0, !1);
	}
	var E = !1;
	function rn() {
		var e = E;
		return E = !1, e;
	}
	function an(e, t, n) {
		if (nn(t)) {
			if (n === null) e.removeAttribute(t);
			else {
				switch (typeof n) {
					case "undefined":
					case "function":
					case "symbol":
						e.removeAttribute(t);
						return;
					case "boolean":
						var r = t.toLowerCase().slice(0, 5);
						if (r !== "data-" && r !== "aria-") {
							e.removeAttribute(t);
							return;
						}
				}
				e.setAttribute(t, n);
			}
		}
	}
	function on(e, t, n) {
		if (n === null) e.removeAttribute(t);
		else {
			switch (typeof n) {
				case "undefined":
				case "function":
				case "symbol":
				case "boolean":
					e.removeAttribute(t);
					return;
			}
			e.setAttribute(t, n);
		}
	}
	function sn(e, t, n, r) {
		if (r === null) e.removeAttribute(n);
		else {
			switch (typeof r) {
				case "undefined":
				case "function":
				case "symbol":
				case "boolean":
					e.removeAttribute(n);
					return;
			}
			e.setAttributeNS(t, n, r);
		}
	}
	function cn(e) {
		switch (typeof e) {
			case "bigint":
			case "boolean":
			case "number":
			case "string":
			case "undefined": return e;
			case "object": return e;
			default: return "";
		}
	}
	function ln(e) {
		var t = e.type;
		return (e = e.nodeName) && e.toLowerCase() === "input" && (t === "checkbox" || t === "radio");
	}
	function un(e, t, n) {
		var r = Object.getOwnPropertyDescriptor(e.constructor.prototype, t);
		if (!e.hasOwnProperty(t) && r !== void 0 && typeof r.get == "function" && typeof r.set == "function") {
			var i = r.get, a = r.set;
			return Object.defineProperty(e, t, {
				configurable: !0,
				get: function() {
					return i.call(this);
				},
				set: function(e) {
					n = "" + e, a.call(this, e);
				}
			}), Object.defineProperty(e, t, { enumerable: r.enumerable }), {
				getValue: function() {
					return n;
				},
				setValue: function(e) {
					n = "" + e;
				},
				stopTracking: function() {
					e._valueTracker = null, delete e[t];
				}
			};
		}
	}
	function dn(e) {
		if (!e._valueTracker) {
			var t = ln(e) ? "checked" : "value";
			e._valueTracker = un(e, t, "" + e[t]);
		}
	}
	function fn(e) {
		if (!e) return !1;
		var t = e._valueTracker;
		if (!t) return !0;
		var n = t.getValue(), r = "";
		return e && (r = ln(e) ? e.checked ? "true" : "false" : e.value), e = r, e !== n && (t.setValue(e), !0);
	}
	var pn = /[\n"\\]/g;
	function mn(e) {
		return e.replace(pn, function(e) {
			return "\\" + e.charCodeAt(0).toString(16) + " ";
		});
	}
	function hn(e, t, n, r, i, a, o, s) {
		e.name = "", o != null && typeof o != "function" && typeof o != "symbol" && typeof o != "boolean" ? e.type = o : e.removeAttribute("type"), t == null ? o !== "submit" && o !== "reset" || e.removeAttribute("value") : o === "number" ? (t === 0 && e.value === "" || e.value != t) && (e.value = "" + cn(t)) : e.value !== "" + cn(t) && (e.value = "" + cn(t)), t == null ? n == null ? r != null && e.removeAttribute("value") : _n(e, cn(n)) : o === "number" && e.value == t ? _n(e, cn(e.value)) : _n(e, cn(t)), i == null && a != null && (e.defaultChecked = !!a), i != null && (e.checked = i && typeof i != "function" && typeof i != "symbol"), s != null && typeof s != "function" && typeof s != "symbol" && typeof s != "boolean" ? e.name = "" + cn(s) : e.removeAttribute("name");
	}
	function gn(e, t, n, r, i, a, o, s) {
		if (a != null && typeof a != "function" && typeof a != "symbol" && typeof a != "boolean" && (e.type = a), t != null || n != null) {
			if (!(a !== "submit" && a !== "reset" || t != null)) {
				dn(e);
				return;
			}
			n = n == null ? "" : "" + cn(n), t = t == null ? n : "" + cn(t), s || t === e.value || (e.value = t), e.defaultValue = t;
		}
		r ??= i, r = typeof r != "function" && typeof r != "symbol" && !!r, e.checked = s ? e.checked : !!r, e.defaultChecked = !!r, o != null && typeof o != "function" && typeof o != "symbol" && typeof o != "boolean" && (e.name = o), dn(e);
	}
	function _n(e, t) {
		e.defaultValue !== "" + t && (e.defaultValue = "" + t);
	}
	function vn(e, t, n, r) {
		if (e = e.options, t) {
			t = {};
			for (var i = 0; i < n.length; i++) t["$" + n[i]] = !0;
			for (n = 0; n < e.length; n++) i = t.hasOwnProperty("$" + e[n].value), e[n].selected !== i && (e[n].selected = i), i && r && (e[n].defaultSelected = !0);
		} else {
			for (n = "" + cn(n), t = null, i = 0; i < e.length; i++) {
				if (e[i].value === n) {
					e[i].selected = !0, r && (e[i].defaultSelected = !0);
					return;
				}
				t !== null || e[i].disabled || (t = e[i]);
			}
			t !== null && (t.selected = !0);
		}
	}
	function yn(e, t, n) {
		t != null && (t = "" + cn(t), t !== e.value && (e.value = t), n == null) ? e.defaultValue !== t && (e.defaultValue = t) : e.defaultValue = n == null ? "" : "" + cn(n);
	}
	function bn(e, t, n, r) {
		if (t == null) {
			if (r != null) {
				if (n != null) throw Error(i(92));
				if (Ee(r)) {
					if (1 < r.length) throw Error(i(93));
					r = r[0];
				}
				n = r;
			}
			n ??= "", t = n;
		}
		n = cn(t), e.defaultValue = n, r = e.textContent, r === n && r !== "" && r !== null && (e.value = r), dn(e);
	}
	function xn(e, t) {
		if (t) {
			var n = e.firstChild;
			if (n && n === e.lastChild && n.nodeType === 3) {
				n.nodeValue = t;
				return;
			}
		}
		e.textContent = t;
	}
	var Sn = new Set("animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(" "));
	function Cn(e, t, n) {
		var r = t.indexOf("--") === 0;
		n == null || typeof n == "boolean" || n === "" ? r ? e.setProperty(t, "") : t === "float" ? e.cssFloat = "" : e[t] = "" : r ? e.setProperty(t, n) : typeof n != "number" || n === 0 || Sn.has(t) ? t === "float" ? e.cssFloat = n : e[t] = ("" + n).trim() : e[t] = n + "px";
	}
	function wn(e, t, n) {
		if (t != null && typeof t != "object") throw Error(i(62));
		if (e = e.style, n != null) {
			for (var r in n) !n.hasOwnProperty(r) || t != null && t.hasOwnProperty(r) || (r.indexOf("--") === 0 ? e.setProperty(r, "") : r === "float" ? e.cssFloat = "" : e[r] = "", E = !0);
			for (var a in t) r = t[a], t.hasOwnProperty(a) && n[a] !== r && (Cn(e, a, r), E = !0);
		} else for (var o in t) t.hasOwnProperty(o) && Cn(e, o, t[o]);
	}
	function Tn(e) {
		if (e.indexOf("-") === -1) return !1;
		switch (e) {
			case "annotation-xml":
			case "color-profile":
			case "font-face":
			case "font-face-src":
			case "font-face-uri":
			case "font-face-format":
			case "font-face-name":
			case "missing-glyph": return !1;
			default: return !0;
		}
	}
	var En = /* @__PURE__ */ new Map([
		["acceptCharset", "accept-charset"],
		["htmlFor", "for"],
		["httpEquiv", "http-equiv"],
		["crossOrigin", "crossorigin"],
		["accentHeight", "accent-height"],
		["alignmentBaseline", "alignment-baseline"],
		["arabicForm", "arabic-form"],
		["baselineShift", "baseline-shift"],
		["capHeight", "cap-height"],
		["clipPath", "clip-path"],
		["clipRule", "clip-rule"],
		["colorInterpolation", "color-interpolation"],
		["colorInterpolationFilters", "color-interpolation-filters"],
		["colorProfile", "color-profile"],
		["colorRendering", "color-rendering"],
		["dominantBaseline", "dominant-baseline"],
		["enableBackground", "enable-background"],
		["fillOpacity", "fill-opacity"],
		["fillRule", "fill-rule"],
		["floodColor", "flood-color"],
		["floodOpacity", "flood-opacity"],
		["fontFamily", "font-family"],
		["fontSize", "font-size"],
		["fontSizeAdjust", "font-size-adjust"],
		["fontStretch", "font-stretch"],
		["fontStyle", "font-style"],
		["fontVariant", "font-variant"],
		["fontWeight", "font-weight"],
		["glyphName", "glyph-name"],
		["glyphOrientationHorizontal", "glyph-orientation-horizontal"],
		["glyphOrientationVertical", "glyph-orientation-vertical"],
		["horizAdvX", "horiz-adv-x"],
		["horizOriginX", "horiz-origin-x"],
		["imageRendering", "image-rendering"],
		["letterSpacing", "letter-spacing"],
		["lightingColor", "lighting-color"],
		["markerEnd", "marker-end"],
		["markerMid", "marker-mid"],
		["markerStart", "marker-start"],
		["maskType", "mask-type"],
		["overlinePosition", "overline-position"],
		["overlineThickness", "overline-thickness"],
		["paintOrder", "paint-order"],
		["panose-1", "panose-1"],
		["pointerEvents", "pointer-events"],
		["renderingIntent", "rendering-intent"],
		["shapeRendering", "shape-rendering"],
		["stopColor", "stop-color"],
		["stopOpacity", "stop-opacity"],
		["strikethroughPosition", "strikethrough-position"],
		["strikethroughThickness", "strikethrough-thickness"],
		["strokeDasharray", "stroke-dasharray"],
		["strokeDashoffset", "stroke-dashoffset"],
		["strokeLinecap", "stroke-linecap"],
		["strokeLinejoin", "stroke-linejoin"],
		["strokeMiterlimit", "stroke-miterlimit"],
		["strokeOpacity", "stroke-opacity"],
		["strokeWidth", "stroke-width"],
		["textAnchor", "text-anchor"],
		["textDecoration", "text-decoration"],
		["textRendering", "text-rendering"],
		["transformOrigin", "transform-origin"],
		["underlinePosition", "underline-position"],
		["underlineThickness", "underline-thickness"],
		["unicodeBidi", "unicode-bidi"],
		["unicodeRange", "unicode-range"],
		["unitsPerEm", "units-per-em"],
		["vAlphabetic", "v-alphabetic"],
		["vHanging", "v-hanging"],
		["vIdeographic", "v-ideographic"],
		["vMathematical", "v-mathematical"],
		["vectorEffect", "vector-effect"],
		["vertAdvY", "vert-adv-y"],
		["vertOriginX", "vert-origin-x"],
		["vertOriginY", "vert-origin-y"],
		["wordSpacing", "word-spacing"],
		["writingMode", "writing-mode"],
		["xmlnsXlink", "xmlns:xlink"],
		["xHeight", "x-height"]
	]), Dn = /^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;
	function On(e) {
		return Dn.test("" + e) ? "javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')" : e;
	}
	function kn() {}
	var An = null;
	function jn(e) {
		return e = e.target || e.srcElement || window, e.correspondingUseElement && (e = e.correspondingUseElement), e.nodeType === 3 ? e.parentNode : e;
	}
	var Mn = null, Nn = null;
	function Pn(e) {
		var t = Wt(e);
		if (t && (e = t.stateNode)) {
			var n = e[Pt] || null;
			a: switch (e = t.stateNode, t.type) {
				case "input":
					if (hn(e, n.value, n.defaultValue, n.defaultValue, n.checked, n.defaultChecked, n.type, n.name), t = n.name, n.type === "radio" && t != null) {
						for (n = e; n.parentNode;) n = n.parentNode;
						for (n = n.querySelectorAll("input[name=\"" + mn("" + t) + "\"][type=\"radio\"]"), t = 0; t < n.length; t++) {
							var r = n[t];
							if (r !== e && r.form === e.form) {
								var a = r[Pt] || null;
								if (!a) throw Error(i(90));
								hn(r, a.value, a.defaultValue, a.defaultValue, a.checked, a.defaultChecked, a.type, a.name);
							}
						}
						for (t = 0; t < n.length; t++) r = n[t], r.form === e.form && fn(r);
					}
					break a;
				case "textarea":
					yn(e, n.value, n.defaultValue);
					break a;
				case "select": t = n.value, t != null && vn(e, !!n.multiple, t, !1);
			}
		}
	}
	var Fn = !1;
	function In(e, t, n) {
		if (Fn) return e(t, n);
		Fn = !0;
		try {
			return e(t);
		} finally {
			if (Fn = !1, (Mn !== null || Nn !== null) && (zd(), Mn && (t = Mn, e = Nn, Nn = Mn = null, Pn(t), e))) for (t = 0; t < e.length; t++) Pn(e[t]);
		}
	}
	function Ln(e, t) {
		var n = e.stateNode;
		if (n === null) return null;
		var r = n[Pt] || null;
		if (r === null) return null;
		n = r[t];
		a: switch (t) {
			case "onClick":
			case "onClickCapture":
			case "onDoubleClick":
			case "onDoubleClickCapture":
			case "onMouseDown":
			case "onMouseDownCapture":
			case "onMouseMove":
			case "onMouseMoveCapture":
			case "onMouseUp":
			case "onMouseUpCapture":
			case "onMouseEnter":
				(r = !r.disabled) || (e = e.type, r = e !== "button" && e !== "input" && e !== "select" && e !== "textarea"), e = !r;
				break a;
			default: e = !1;
		}
		if (e) return null;
		if (n && typeof n != "function") throw Error(i(231, t, typeof n));
		return n;
	}
	var Rn = typeof window < "u" && window.document !== void 0 && window.document.createElement !== void 0, zn = !1;
	if (Rn) try {
		var Bn = {};
		Object.defineProperty(Bn, "passive", { get: function() {
			zn = !0;
		} }), window.addEventListener("test", Bn, Bn), window.removeEventListener("test", Bn, Bn);
	} catch {
		zn = !1;
	}
	var Vn = null, Hn = null, Un = null;
	function Wn() {
		if (Un) return Un;
		var e, t = Hn, n = t.length, r, i = "value" in Vn ? Vn.value : Vn.textContent, a = i.length;
		for (e = 0; e < n && t[e] === i[e]; e++);
		var o = n - e;
		for (r = 1; r <= o && t[n - r] === i[a - r]; r++);
		return Un = i.slice(e, 1 < r ? 1 - r : void 0);
	}
	function Gn(e) {
		var t = e.keyCode;
		return "charCode" in e ? (e = e.charCode, e === 0 && t === 13 && (e = 13)) : e = t, e === 10 && (e = 13), 32 <= e || e === 13 ? e : 0;
	}
	function Kn() {
		return !0;
	}
	function qn() {
		return !1;
	}
	function Jn(e) {
		function t(t, n, r, i, a) {
			for (var o in this._reactName = t, this._targetInst = r, this.type = n, this.nativeEvent = i, this.target = a, this.currentTarget = null, e) e.hasOwnProperty(o) && (t = e[o], this[o] = t ? t(i) : i[o]);
			return this.isDefaultPrevented = (i.defaultPrevented == null ? !1 === i.returnValue : i.defaultPrevented) ? Kn : qn, this.isPropagationStopped = qn, this;
		}
		return x(t.prototype, {
			preventDefault: function() {
				this.defaultPrevented = !0;
				var e = this.nativeEvent;
				e && (e.preventDefault ? e.preventDefault() : typeof e.returnValue != "unknown" && (e.returnValue = !1), this.isDefaultPrevented = Kn);
			},
			stopPropagation: function() {
				var e = this.nativeEvent;
				e && (e.stopPropagation ? e.stopPropagation() : typeof e.cancelBubble != "unknown" && (e.cancelBubble = !0), this.isPropagationStopped = Kn);
			},
			persist: function() {},
			isPersistent: Kn
		}), t;
	}
	var Yn = {
		eventPhase: 0,
		bubbles: 0,
		cancelable: 0,
		timeStamp: function(e) {
			return e.timeStamp || Date.now();
		},
		defaultPrevented: 0,
		isTrusted: 0
	}, Xn = Jn(Yn), Zn = x({}, Yn, {
		view: 0,
		detail: 0
	}), Qn = Jn(Zn), $n, er, tr, nr = x({}, Zn, {
		screenX: 0,
		screenY: 0,
		clientX: 0,
		clientY: 0,
		pageX: 0,
		pageY: 0,
		ctrlKey: 0,
		shiftKey: 0,
		altKey: 0,
		metaKey: 0,
		getModifierState: pr,
		button: 0,
		buttons: 0,
		relatedTarget: function(e) {
			return e.relatedTarget === void 0 ? e.fromElement === e.srcElement ? e.toElement : e.fromElement : e.relatedTarget;
		},
		movementX: function(e) {
			return "movementX" in e ? e.movementX : (e !== tr && (tr && e.type === "mousemove" ? ($n = e.screenX - tr.screenX, er = e.screenY - tr.screenY) : er = $n = 0, tr = e), $n);
		},
		movementY: function(e) {
			return "movementY" in e ? e.movementY : er;
		}
	}), rr = Jn(nr), ir = Jn(x({}, nr, { dataTransfer: 0 })), ar = Jn(x({}, Zn, { relatedTarget: 0 })), or = Jn(x({}, Yn, {
		animationName: 0,
		elapsedTime: 0,
		pseudoElement: 0
	})), sr = Jn(x({}, Yn, { clipboardData: function(e) {
		return "clipboardData" in e ? e.clipboardData : window.clipboardData;
	} })), cr = Jn(x({}, Yn, { data: 0 })), lr = {
		Esc: "Escape",
		Spacebar: " ",
		Left: "ArrowLeft",
		Up: "ArrowUp",
		Right: "ArrowRight",
		Down: "ArrowDown",
		Del: "Delete",
		Win: "OS",
		Menu: "ContextMenu",
		Apps: "ContextMenu",
		Scroll: "ScrollLock",
		MozPrintableKey: "Unidentified"
	}, ur = {
		8: "Backspace",
		9: "Tab",
		12: "Clear",
		13: "Enter",
		16: "Shift",
		17: "Control",
		18: "Alt",
		19: "Pause",
		20: "CapsLock",
		27: "Escape",
		32: " ",
		33: "PageUp",
		34: "PageDown",
		35: "End",
		36: "Home",
		37: "ArrowLeft",
		38: "ArrowUp",
		39: "ArrowRight",
		40: "ArrowDown",
		45: "Insert",
		46: "Delete",
		112: "F1",
		113: "F2",
		114: "F3",
		115: "F4",
		116: "F5",
		117: "F6",
		118: "F7",
		119: "F8",
		120: "F9",
		121: "F10",
		122: "F11",
		123: "F12",
		144: "NumLock",
		145: "ScrollLock",
		224: "Meta"
	}, dr = {
		Alt: "altKey",
		Control: "ctrlKey",
		Meta: "metaKey",
		Shift: "shiftKey"
	};
	function fr(e) {
		var t = this.nativeEvent;
		return t.getModifierState ? t.getModifierState(e) : (e = dr[e]) ? !!t[e] : !1;
	}
	function pr() {
		return fr;
	}
	var mr = Jn(x({}, Zn, {
		key: function(e) {
			if (e.key) {
				var t = lr[e.key] || e.key;
				if (t !== "Unidentified") return t;
			}
			return e.type === "keypress" ? (e = Gn(e), e === 13 ? "Enter" : String.fromCharCode(e)) : e.type === "keydown" || e.type === "keyup" ? ur[e.keyCode] || "Unidentified" : "";
		},
		code: 0,
		location: 0,
		ctrlKey: 0,
		shiftKey: 0,
		altKey: 0,
		metaKey: 0,
		repeat: 0,
		locale: 0,
		getModifierState: pr,
		charCode: function(e) {
			return e.type === "keypress" ? Gn(e) : 0;
		},
		keyCode: function(e) {
			return e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
		},
		which: function(e) {
			return e.type === "keypress" ? Gn(e) : e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
		}
	})), hr = Jn(x({}, nr, {
		pointerId: 0,
		width: 0,
		height: 0,
		pressure: 0,
		tangentialPressure: 0,
		tiltX: 0,
		tiltY: 0,
		twist: 0,
		pointerType: 0,
		isPrimary: 0
	})), gr = Jn(x({}, Yn, { submitter: 0 })), D = Jn(x({}, Zn, {
		touches: 0,
		targetTouches: 0,
		changedTouches: 0,
		altKey: 0,
		metaKey: 0,
		ctrlKey: 0,
		shiftKey: 0,
		getModifierState: pr
	})), _r = Jn(x({}, Yn, {
		propertyName: 0,
		elapsedTime: 0,
		pseudoElement: 0
	})), vr = Jn(x({}, nr, {
		deltaX: function(e) {
			return "deltaX" in e ? e.deltaX : "wheelDeltaX" in e ? -e.wheelDeltaX : 0;
		},
		deltaY: function(e) {
			return "deltaY" in e ? e.deltaY : "wheelDeltaY" in e ? -e.wheelDeltaY : "wheelDelta" in e ? -e.wheelDelta : 0;
		},
		deltaZ: 0,
		deltaMode: 0
	})), yr = Jn(x({}, Yn, {
		newState: 0,
		oldState: 0,
		source: 0
	})), br = [
		9,
		13,
		27,
		32
	], xr = Rn && "CompositionEvent" in window, Sr = null;
	Rn && "documentMode" in document && (Sr = document.documentMode);
	var Cr = Rn && "TextEvent" in window && !Sr, wr = Rn && (!xr || Sr && 8 < Sr && 11 >= Sr), Tr = " ", Er = !1;
	function Dr(e, t) {
		switch (e) {
			case "keyup": return br.indexOf(t.keyCode) !== -1;
			case "keydown": return t.keyCode !== 229;
			case "keypress":
			case "mousedown":
			case "focusout": return !0;
			default: return !1;
		}
	}
	function Or(e) {
		return e = e.detail, typeof e == "object" && "data" in e ? e.data : null;
	}
	var kr = !1;
	function Ar(e, t) {
		switch (e) {
			case "compositionend": return Or(t);
			case "keypress": return t.which === 32 ? (Er = !0, Tr) : null;
			case "textInput": return e = t.data, e === Tr && Er ? null : e;
			default: return null;
		}
	}
	function jr(e, t) {
		if (kr) return e === "compositionend" || !xr && Dr(e, t) ? (e = Wn(), Un = Hn = Vn = null, kr = !1, e) : null;
		switch (e) {
			case "paste": return null;
			case "keypress":
				if (!(t.ctrlKey || t.altKey || t.metaKey) || t.ctrlKey && t.altKey) {
					if (t.char && 1 < t.char.length) return t.char;
					if (t.which) return String.fromCharCode(t.which);
				}
				return null;
			case "compositionend": return wr && t.locale !== "ko" ? null : t.data;
			default: return null;
		}
	}
	var Mr = {
		color: !0,
		date: !0,
		datetime: !0,
		"datetime-local": !0,
		email: !0,
		month: !0,
		number: !0,
		password: !0,
		range: !0,
		search: !0,
		tel: !0,
		text: !0,
		time: !0,
		url: !0,
		week: !0
	};
	function Nr(e) {
		var t = e && e.nodeName && e.nodeName.toLowerCase();
		return t === "input" ? !!Mr[e.type] : t === "textarea";
	}
	function Pr(e, t, n, r) {
		Mn ? Nn ? Nn.push(r) : Nn = [r] : Mn = r, t = Jf(t, "onChange"), 0 < t.length && (n = new Xn("onChange", "change", null, n, r), e.push({
			event: n,
			listeners: t
		}));
	}
	var O = null, Fr = null;
	function Ir(e) {
		Vf(e, 0);
	}
	function k(e) {
		if (fn(Gt(e))) return e;
	}
	function Lr(e, t) {
		if (e === "change") return t;
	}
	var Rr = !1;
	if (Rn) {
		var zr;
		if (Rn) {
			var Br = "oninput" in document;
			if (!Br) {
				var Vr = document.createElement("div");
				Vr.setAttribute("oninput", "return;"), Br = typeof Vr.oninput == "function";
			}
			zr = Br;
		} else zr = !1;
		Rr = zr && (!document.documentMode || 9 < document.documentMode);
	}
	function Hr() {
		O && (O.detachEvent("onpropertychange", Ur), Fr = O = null);
	}
	function Ur(e) {
		if (e.propertyName === "value" && k(Fr)) {
			var t = [];
			Pr(t, Fr, e, jn(e)), In(Ir, t);
		}
	}
	function Wr(e, t, n) {
		e === "focusin" ? (Hr(), O = t, Fr = n, O.attachEvent("onpropertychange", Ur)) : e === "focusout" && Hr();
	}
	function Gr(e) {
		if (e === "selectionchange" || e === "keyup" || e === "keydown") return k(Fr);
	}
	function Kr(e, t) {
		if (e === "click") return k(t);
	}
	function qr(e, t) {
		if (e === "input" || e === "change") return k(t);
	}
	function Jr(e, t) {
		return e === t && (e !== 0 || 1 / e == 1 / t) || e !== e && t !== t;
	}
	var Yr = typeof Object.is == "function" ? Object.is : Jr;
	function Xr(e, t) {
		if (Yr(e, t)) return !0;
		if (typeof e != "object" || !e || typeof t != "object" || !t) return !1;
		var n = Object.keys(e), r = Object.keys(t);
		if (n.length !== r.length) return !1;
		for (r = 0; r < n.length; r++) {
			var i = n[r];
			if (!qe.call(t, i) || !Yr(e[i], t[i])) return !1;
		}
		return !0;
	}
	function Zr(e) {
		if (e ||= typeof document < "u" ? document : void 0, e === void 0) return null;
		try {
			return e.activeElement || e.body;
		} catch {
			return e.body;
		}
	}
	function Qr(e) {
		for (; e && e.firstChild;) e = e.firstChild;
		return e;
	}
	function $r(e, t) {
		var n = Qr(e);
		e = 0;
		for (var r; n;) {
			if (n.nodeType === 3) {
				if (r = e + n.textContent.length, e <= t && r >= t) return {
					node: n,
					offset: t - e
				};
				e = r;
			}
			a: {
				for (; n;) {
					if (n.nextSibling) {
						n = n.nextSibling;
						break a;
					}
					n = n.parentNode;
				}
				n = void 0;
			}
			n = Qr(n);
		}
	}
	function ei(e, t) {
		return e && t ? e === t ? !0 : e && e.nodeType === 3 ? !1 : t && t.nodeType === 3 ? ei(e, t.parentNode) : "contains" in e ? e.contains(t) : e.compareDocumentPosition ? !!(e.compareDocumentPosition(t) & 16) : !1 : !1;
	}
	function ti(e) {
		e = e != null && e.ownerDocument != null && e.ownerDocument.defaultView != null ? e.ownerDocument.defaultView : window;
		for (var t = Zr(e.document); t instanceof e.HTMLIFrameElement;) {
			try {
				var n = typeof t.contentWindow.location.href == "string";
			} catch {
				n = !1;
			}
			if (n) e = t.contentWindow;
			else break;
			t = Zr(e.document);
		}
		return t;
	}
	function ni(e) {
		var t = e && e.nodeName && e.nodeName.toLowerCase();
		return t && (t === "input" && (e.type === "text" || e.type === "search" || e.type === "tel" || e.type === "url" || e.type === "password") || t === "textarea" || e.contentEditable === "true");
	}
	var ri = Rn && "documentMode" in document && 11 >= document.documentMode, ii = null, ai = null, oi = null, si = !1;
	function ci(e, t, n) {
		var r = n.window === n ? n.document : n.nodeType === 9 ? n : n.ownerDocument;
		si || ii == null || ii !== Zr(r) || (r = ii, "selectionStart" in r && ni(r) ? r = {
			start: r.selectionStart,
			end: r.selectionEnd
		} : (r = (r.ownerDocument && r.ownerDocument.defaultView || window).getSelection(), r = {
			anchorNode: r.anchorNode,
			anchorOffset: r.anchorOffset,
			focusNode: r.focusNode,
			focusOffset: r.focusOffset
		}), oi && Xr(oi, r) || (oi = r, r = Jf(ai, "onSelect"), 0 < r.length && (t = new Xn("onSelect", "select", null, t, n), e.push({
			event: t,
			listeners: r
		}), t.target = ii)));
	}
	function li(e, t) {
		var n = {};
		return n[e.toLowerCase()] = t.toLowerCase(), n["Webkit" + e] = "webkit" + t, n["Moz" + e] = "moz" + t, n;
	}
	var ui = {
		animationend: li("Animation", "AnimationEnd"),
		animationiteration: li("Animation", "AnimationIteration"),
		animationstart: li("Animation", "AnimationStart"),
		transitionrun: li("Transition", "TransitionRun"),
		transitionstart: li("Transition", "TransitionStart"),
		transitioncancel: li("Transition", "TransitionCancel"),
		transitionend: li("Transition", "TransitionEnd")
	}, di = {}, fi = {};
	Rn && (fi = document.createElement("div").style, "AnimationEvent" in window || (delete ui.animationend.animation, delete ui.animationiteration.animation, delete ui.animationstart.animation), "TransitionEvent" in window || delete ui.transitionend.transition);
	function pi(e) {
		if (di[e]) return di[e];
		if (!ui[e]) return e;
		var t = ui[e], n;
		for (n in t) if (t.hasOwnProperty(n) && n in fi) return di[e] = t[n];
		return e;
	}
	var mi = pi("animationend"), hi = pi("animationiteration"), gi = pi("animationstart"), _i = pi("transitionrun"), vi = pi("transitionstart"), yi = pi("transitioncancel"), bi = pi("transitionend"), xi = /* @__PURE__ */ new Map(), Si = "abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");
	Si.push("scrollEnd");
	function Ci(e, t) {
		xi.set(e, t), Zt(t, [e]);
	}
	var wi = 0;
	function Ti(e, t) {
		if (e.name != null && e.name !== "auto") return e.name;
		if (t.autoName !== null) return t.autoName;
		e = bd.identifierPrefix;
		var n = wi++;
		return e = "_" + e + "t_" + n.toString(32) + "_", t.autoName = e;
	}
	function Ei(e) {
		if (e == null || typeof e == "string") return e;
		var t = null, n = Od;
		if (n !== null) for (var r = 0; r < n.length; r++) {
			var i = e[n[r]];
			if (i != null) {
				if (i === "none") return "none";
				t = t == null ? i : t + (" " + i);
			}
		}
		return t ?? e.default;
	}
	function Di(e, t) {
		return e = Ei(e), t = Ei(t), t == null ? e === "auto" ? null : e : t === "auto" ? null : t;
	}
	var Oi = typeof reportError == "function" ? reportError : function(e) {
		if (typeof window == "object" && typeof window.ErrorEvent == "function") {
			var t = new window.ErrorEvent("error", {
				bubbles: !0,
				cancelable: !0,
				message: typeof e == "object" && e && typeof e.message == "string" ? String(e.message) : String(e),
				error: e
			});
			if (!window.dispatchEvent(t)) return;
		} else if (typeof process == "object" && typeof process.emit == "function") {
			process.emit("uncaughtException", e);
			return;
		}
		console.error(e);
	}, ki = [], Ai = 0, ji = 0;
	function Mi() {
		for (var e = Ai, t = ji = Ai = 0; t < e;) {
			var n = ki[t];
			ki[t++] = null;
			var r = ki[t];
			ki[t++] = null;
			var i = ki[t];
			ki[t++] = null;
			var a = ki[t];
			if (ki[t++] = null, r !== null && i !== null) {
				var o = r.pending;
				o === null ? i.next = i : (i.next = o.next, o.next = i), r.pending = i;
			}
			a !== 0 && Ii(n, i, a);
		}
	}
	function Ni(e, t, n, r) {
		ki[Ai++] = e, ki[Ai++] = t, ki[Ai++] = n, ki[Ai++] = r, ji |= r, e.lanes |= r, e = e.alternate, e !== null && (e.lanes |= r);
	}
	function Pi(e, t, n, r) {
		return Ni(e, t, n, r), Li(e);
	}
	function Fi(e, t) {
		return Ni(e, null, null, t), Li(e);
	}
	function Ii(e, t, n) {
		e.lanes |= n;
		var r = e.alternate;
		r !== null && (r.lanes |= n);
		for (var i = !1, a = e.return; a !== null;) a.childLanes |= n, r = a.alternate, r !== null && (r.childLanes |= n), a.tag === 22 && (e = a.stateNode, e === null || e._visibility & 1 || (i = !0)), e = a, a = a.return;
		return e.tag === 3 ? (a = e.stateNode, i && t !== null && (i = 31 - lt(n), e = a.hiddenUpdates, r = e[i], r === null ? e[i] = [t] : r.push(t), t.lane = n | 536870912), a) : null;
	}
	function Li(e) {
		if (50 < kd) throw kd = 0, Ad = null, Error(i(185));
		for (var t = e.return; t !== null;) e = t, t = e.return;
		return e.tag === 3 ? e.stateNode : null;
	}
	var Ri = {};
	function zi(e, t, n, r) {
		this.tag = e, this.key = n, this.sibling = this.child = this.return = this.stateNode = this.type = this.elementType = null, this.index = 0, this.refCleanup = this.ref = null, this.pendingProps = t, this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null, this.mode = r, this.subtreeFlags = this.flags = 0, this.deletions = null, this.childLanes = this.lanes = 0, this.alternate = null;
	}
	function Bi(e, t, n, r) {
		return new zi(e, t, n, r);
	}
	function Vi(e) {
		return e = e.prototype, !(!e || !e.isReactComponent);
	}
	function Hi(e, t) {
		var n = e.alternate;
		return n === null ? (n = Bi(e.tag, t, e.key, e.mode), n.elementType = e.elementType, n.type = e.type, n.stateNode = e.stateNode, n.alternate = e, e.alternate = n) : (n.pendingProps = t, n.type = e.type, n.flags = 0, n.subtreeFlags = 0, n.deletions = null), n.flags = e.flags & 1206910976, n.childLanes = e.childLanes, n.lanes = e.lanes, n.child = e.child, n.memoizedProps = e.memoizedProps, n.memoizedState = e.memoizedState, n.updateQueue = e.updateQueue, t = e.dependencies, n.dependencies = t === null ? null : {
			lanes: t.lanes,
			firstContext: t.firstContext
		}, n.sibling = e.sibling, n.index = e.index, n.ref = e.ref, n.refCleanup = e.refCleanup, n;
	}
	function Ui(e, t) {
		e.flags &= 1206910978;
		var n = e.alternate;
		return n === null ? (e.childLanes = 0, e.lanes = t, e.child = null, e.subtreeFlags = 0, e.memoizedProps = null, e.memoizedState = null, e.updateQueue = null, e.dependencies = null, e.stateNode = null) : (e.childLanes = n.childLanes, e.lanes = n.lanes, e.child = n.child, e.subtreeFlags = 0, e.deletions = null, e.memoizedProps = n.memoizedProps, e.memoizedState = n.memoizedState, e.updateQueue = n.updateQueue, e.type = n.type, t = n.dependencies, e.dependencies = t === null ? null : {
			lanes: t.lanes,
			firstContext: t.firstContext
		}), e;
	}
	function Wi(e, t, n, r, a, o) {
		var s = 0;
		if (r = e, typeof r == "function") Vi(r) && (s = 1);
		else if (typeof r == "string") s = qm(e, n, Me.current) ? 26 : e === "html" || e === "head" || e === "body" ? 27 : 5;
		else a: switch (r) {
			case _e: return e = Bi(31, n, t, a), e.elementType = _e, e.lanes = o, e;
			case se: return Gi(n.children, a, o, t);
			case ce:
				s = 8, a |= 24;
				break;
			case le: return e = Bi(12, n, t, a | 2), e.elementType = le, e.lanes = o, e;
			case pe: return e = Bi(13, n, t, a), e.elementType = pe, e.lanes = o, e;
			case me: return e = Bi(19, n, t, a), e.elementType = me, e.lanes = o, e;
			case ve:
			case be: return e = a | 32, e = Bi(30, n, t, e), e.elementType = be, e.lanes = o, e.stateNode = {
				autoName: null,
				paired: null,
				clones: null,
				ref: null
			}, e;
			default:
				if (typeof r == "object" && r) switch (r.$$typeof) {
					case de:
						s = 10;
						break a;
					case ue:
						s = 9;
						break a;
					case fe:
						s = 11;
						break a;
					case he:
						s = 14;
						break a;
					case ge:
						s = 16, r = null;
						break a;
				}
				s = 29, n = Error(i(130, e === null ? "null" : typeof e, "")), r = null;
		}
		return t = Bi(s, n, t, a), t.elementType = e, t.type = r, t.lanes = o, t;
	}
	function Gi(e, t, n, r) {
		return e = Bi(7, e, r, t), e.lanes = n, e;
	}
	function Ki(e, t, n) {
		return e = Bi(6, e, null, t), e.lanes = n, e;
	}
	function qi(e) {
		var t = Bi(18, null, null, 0);
		return t.stateNode = e, t;
	}
	function Ji(e, t, n) {
		return t = Bi(4, e.children === null ? [] : e.children, e.key, t), t.lanes = n, t.stateNode = {
			containerInfo: e.containerInfo,
			pendingChildren: null,
			implementation: e.implementation
		}, t;
	}
	var Yi = /* @__PURE__ */ new WeakMap();
	function Xi(e, t) {
		if (typeof e == "object" && e) {
			var n = Yi.get(e);
			return n === void 0 ? (t = {
				value: e,
				source: t,
				stack: Ke(t)
			}, Yi.set(e, t), t) : n;
		}
		return {
			value: e,
			source: t,
			stack: Ke(t)
		};
	}
	var Zi = [], Qi = 0, $i = null, ea = 0, ta = [], na = 0, ra = null, ia = 1, aa = "";
	function oa(e, t) {
		Zi[Qi++] = ea, Zi[Qi++] = $i, $i = e, ea = t;
	}
	function sa(e, t, n) {
		ta[na++] = ia, ta[na++] = aa, ta[na++] = ra, ra = e;
		var r = ia;
		e = aa;
		var i = 32 - lt(r) - 1;
		r &= ~(1 << i), n += 1;
		var a = 32 - lt(t) + i;
		if (30 < a) {
			var o = i - i % 5;
			a = (r & (1 << o) - 1).toString(32), r >>= o, i -= o, ia = 1 << 32 - lt(t) + i | n << i | r, aa = a + e;
		} else ia = 1 << a | n << i | r, aa = e;
	}
	function ca(e) {
		e.return !== null && (oa(e, 1), sa(e, 1, 0));
	}
	function la(e) {
		for (; e === $i;) $i = Zi[--Qi], Zi[Qi] = null, ea = Zi[--Qi], Zi[Qi] = null;
		for (; e === ra;) ra = ta[--na], ta[na] = null, aa = ta[--na], ta[na] = null, ia = ta[--na], ta[na] = null;
	}
	function ua(e, t) {
		ta[na++] = ia, ta[na++] = aa, ta[na++] = ra, ia = t.id, aa = t.overflow, ra = e;
	}
	var da = null, A = null, j = !1, fa = null, pa = !1, ma = Error(i(519));
	function ha(e) {
		throw xa(Xi(Error(i(418, 1 < arguments.length && arguments[1] !== void 0 && arguments[1] ? "text" : "HTML", "")), e)), ma;
	}
	function ga(e) {
		var t = e.stateNode, n = e.type, r = e.memoizedProps;
		switch (t[Nt] = e, t[Pt] = r, n) {
			case "dialog":
				Q("cancel", t), Q("close", t);
				break;
			case "iframe":
			case "object":
			case "embed":
				Q("load", t);
				break;
			case "video":
			case "audio":
				for (n = 0; n < zf.length; n++) Q(zf[n], t);
				break;
			case "source":
				Q("error", t);
				break;
			case "img":
			case "image":
			case "link":
				Q("error", t), Q("load", t);
				break;
			case "details":
				Q("toggle", t);
				break;
			case "input":
				Q("invalid", t), gn(t, r.value, r.defaultValue, r.checked, r.defaultChecked, r.type, r.name, !0);
				break;
			case "select":
				Q("invalid", t);
				break;
			case "textarea": Q("invalid", t), bn(t, r.value, r.defaultValue, r.children);
		}
		n = r.children, typeof n != "string" && typeof n != "number" && typeof n != "bigint" || t.textContent === "" + n || !0 === r.suppressHydrationWarning || ep(t.textContent, n) ? (r.popover != null && (Q("beforetoggle", t), Q("toggle", t)), r.onScroll != null && Q("scroll", t), r.onScrollEnd != null && Q("scrollend", t), r.onClick != null && (t.onclick = kn), t = !0) : t = !1, t || ha(e, !0);
	}
	function _a(e) {
		for (da = e.return; da;) switch (da.tag) {
			case 5:
			case 31:
			case 13:
				pa = !1;
				return;
			case 27:
			case 3:
				pa = !0;
				return;
			default: da = da.return;
		}
	}
	function va(e) {
		if (e !== da) return !1;
		if (!j) return _a(e), j = !0, !1;
		var t = e.tag, n;
		if ((n = t !== 3 && t !== 27) && ((n = t === 5) && (n = e.type, n = n === "form" || n === "button" || pp(e.type, e.memoizedProps)), n = !n), n && A && ha(e), _a(e), t === 13) {
			if (e = e.memoizedState, e = e === null ? null : e.dehydrated, !e) throw Error(i(317));
			A = dm(e);
		} else if (t === 31) {
			if (e = e.memoizedState, e = e === null ? null : e.dehydrated, !e) throw Error(i(317));
			A = dm(e);
		} else t === 27 ? (t = A, Sp(e.type) ? (e = um, um = null, A = e) : A = t) : A = da ? lm(e.stateNode.nextSibling) : null;
		return !0;
	}
	function ya() {
		A = da = null, j = !1;
	}
	function ba() {
		var e = fa;
		return e !== null && (fd === null ? fd = e : fd.push.apply(fd, e), fa = null), e;
	}
	function xa(e) {
		fa === null ? fa = [e] : fa.push(e);
	}
	var Sa = Ae(null), Ca = null, wa = null;
	function M(e, t, n) {
		w(Sa, t._currentValue), t._currentValue = n;
	}
	function Ta(e) {
		e._currentValue = Sa.current, je(Sa);
	}
	function Ea(e, t, n) {
		for (; e !== null;) {
			var r = e.alternate;
			if ((e.childLanes & t) === t ? r !== null && (r.childLanes & t) !== t && (r.childLanes |= t) : (e.childLanes |= t, r !== null && (r.childLanes |= t)), e === n) break;
			e = e.return;
		}
	}
	function Da(e, t, n, r) {
		var a = e.child;
		for (a !== null && (a.return = e); a !== null;) {
			var o = a.dependencies;
			if (o !== null) {
				var s = a.child;
				o = o.firstContext;
				a: for (; o !== null;) {
					var c = o;
					o = a;
					for (var l = 0; l < t.length; l++) if (c.context === t[l]) {
						o.lanes |= n, c = o.alternate, c !== null && (c.lanes |= n), Ea(o.return, n, e), r || (s = null);
						break a;
					}
					o = c.next;
				}
			} else if (a.tag === 18) {
				if (s = a.return, s === null) throw Error(i(341));
				s.lanes |= n, o = s.alternate, o !== null && (o.lanes |= n), Ea(s, n, e), s = null;
			} else a.tag === 13 && a.memoizedState !== null && a.memoizedState.dehydrated === null ? (a.lanes |= n, s = a.alternate, s !== null && (s.lanes |= n), Ea(a.return, n, e), s = a.child, s = s === null ? null : s.sibling) : s = a.child;
			if (s !== null) s.return = a;
			else for (s = a; s !== null;) {
				if (s === e) {
					s = null;
					break;
				}
				if (a = s.sibling, a !== null) {
					a.return = s.return, s = a;
					break;
				}
				s = s.return;
			}
			a = s;
		}
	}
	function Oa(e, t, n, r) {
		e = null;
		for (var a = t, o = !1; a !== null;) {
			if (!o) {
				if (a.flags & 524288) o = !0;
				else if (a.flags & 262144) break;
			}
			if (a.tag === 10) {
				var s = a.alternate;
				if (s === null) throw Error(i(387));
				if (s = s.memoizedProps, s !== null) {
					var c = a.type;
					Yr(a.pendingProps.value, s.value) || (e === null ? e = [c] : e.push(c));
				}
			} else if (a === Fe.current) {
				if (s = a.alternate, s === null) throw Error(i(387));
				s.memoizedState.memoizedState !== a.memoizedState.memoizedState && (e === null ? e = [sh] : e.push(sh));
			}
			a = a.return;
		}
		return e !== null && Da(t, e, n, r), t.flags |= 262144, e !== null;
	}
	function ka(e) {
		for (e = e.firstContext; e !== null;) {
			if (!Yr(e.context._currentValue, e.memoizedValue)) return !0;
			e = e.next;
		}
		return !1;
	}
	function Aa(e) {
		Ca = e, wa = null, e = e.dependencies, e !== null && (e.firstContext = null);
	}
	function ja(e) {
		return Na(Ca, e);
	}
	function Ma(e, t) {
		return Ca === null && Aa(e), Na(e, t);
	}
	function Na(e, t) {
		var n = t._currentValue;
		if (t = {
			context: t,
			memoizedValue: n,
			next: null
		}, wa === null) {
			if (e === null) throw Error(i(308));
			wa = t, e.dependencies = {
				lanes: 0,
				firstContext: t
			}, e.flags |= 524288;
		} else wa = wa.next = t;
		return n;
	}
	var Pa = typeof AbortController < "u" ? AbortController : function() {
		var e = [], t = this.signal = {
			aborted: !1,
			addEventListener: function(t, n) {
				e.push(n);
			}
		};
		this.abort = function() {
			t.aborted = !0, e.forEach(function(e) {
				return e();
			});
		};
	}, Fa = t.unstable_scheduleCallback, Ia = t.unstable_NormalPriority, N = {
		$$typeof: de,
		Consumer: null,
		Provider: null,
		_currentValue: null,
		_currentValue2: null,
		_threadCount: 0
	};
	function La() {
		return {
			controller: new Pa(),
			data: /* @__PURE__ */ new Map(),
			refCount: 0
		};
	}
	function Ra(e) {
		e.refCount--, e.refCount === 0 && Fa(Ia, function() {
			e.controller.abort();
		});
	}
	function za(e, t) {
		if (e.pendingLanes & 4194048) {
			var n = e.transitionTypes;
			for (n === null && (n = e.transitionTypes = []), e = 0; e < t.length; e++) {
				var r = t[e];
				n.indexOf(r) === -1 && n.push(r);
			}
		}
	}
	var Ba = null;
	function Va(e) {
		var t = e.transitionTypes;
		return e.transitionTypes = null, t;
	}
	var Ha = null, Ua = 0, Wa = 0, Ga = null;
	function Ka(e, t) {
		if (Ha === null) {
			var n = Ha = [];
			Ua = 0, Wa = Pf(), Ga = {
				status: "pending",
				value: void 0,
				then: function(e) {
					n.push(e);
				}
			};
		}
		return Ua++, t.then(qa, qa), t;
	}
	function qa() {
		if (--Ua === 0 && (Ba = null, Ha !== null)) {
			Ga !== null && (Ga.status = "fulfilled");
			var e = Ha;
			Ha = null, Wa = 0, Ga = null;
			for (var t = 0; t < e.length; t++) (0, e[t])();
		}
	}
	function Ja(e, t) {
		var n = [], r = {
			status: "pending",
			value: null,
			reason: null,
			then: function(e) {
				n.push(e);
			}
		};
		return e.then(function() {
			r.status = "fulfilled", r.value = t;
			for (var e = 0; e < n.length; e++) (0, n[e])(t);
		}, function(e) {
			for (r.status = "rejected", r.reason = e, e = 0; e < n.length; e++) (0, n[e])(void 0);
		}), r;
	}
	var Ya = S.S;
	S.S = function(e, t) {
		if (hd = T(), typeof t == "object" && t && typeof t.then == "function" && Ka(e, t), Ba !== null) for (var n = bf; n !== null;) za(n, Ba), n = n.next;
		if (n = e.types, n !== null) {
			for (var r = bf; r !== null;) za(r, n), r = r.next;
			if (Wa !== 0) {
				r = Ba, r === null && (r = Ba = []);
				for (var i = 0; i < n.length; i++) {
					var a = n[i];
					r.indexOf(a) === -1 && r.push(a);
				}
			}
		}
		Ya !== null && Ya(e, t);
	};
	var Xa = Ae(null);
	function Za() {
		var e = Xa.current;
		return e === null ? q.pooledCache : e;
	}
	function Qa(e, t) {
		t === null ? w(Xa, Xa.current) : w(Xa, t.pool);
	}
	function $a() {
		var e = Za();
		return e === null ? null : {
			parent: N._currentValue,
			pool: e
		};
	}
	var eo = Error(i(460)), to = Error(i(474)), no = Error(i(542)), ro = { then: function() {} };
	function io(e) {
		return e = e.status, e === "fulfilled" || e === "rejected";
	}
	function ao(e, t, n) {
		switch (n = e[n], n === void 0 ? e.push(t) : n !== t && (t.then(kn, kn), t = n), t.status) {
			case "fulfilled": return t.value;
			case "rejected": throw e = t.reason, lo(e), e === void 0 && !("reason" in t) ? Error(i(600)) : e;
			default:
				if (typeof t.status == "string") t.then(kn, kn);
				else {
					if (e = q, e !== null && 100 < e.shellSuspendCounter) throw Error(i(482));
					e = t, e.status = "pending", e.then(function(e) {
						if (t.status === "pending") {
							var n = t;
							n.status = "fulfilled", n.value = e;
						}
					}, function(e) {
						if (t.status === "pending") {
							var n = t;
							n.status = "rejected", n.reason = e;
						}
					});
				}
				switch (t.status) {
					case "fulfilled": return t.value;
					case "rejected": throw e = t.reason, lo(e), e;
				}
				throw so = t, eo;
		}
	}
	function oo(e) {
		try {
			var t = e._init;
			return t(e._payload);
		} catch (e) {
			throw typeof e == "object" && e && typeof e.then == "function" ? (so = e, eo) : e;
		}
	}
	var so = null;
	function co() {
		if (so === null) throw Error(i(459));
		var e = so;
		return so = null, e;
	}
	function lo(e) {
		if (e === eo || e === no) throw Error(i(483));
	}
	var uo = null, fo = 0;
	function po(e) {
		var t = fo;
		return fo += 1, uo === null && (uo = []), ao(uo, e, t);
	}
	function mo(e, t) {
		t = t.props.ref, e.ref = t === void 0 ? null : t;
	}
	function ho(e, t) {
		throw t.$$typeof === ie ? Error(i(525)) : (e = Object.prototype.toString.call(t), Error(i(31, e === "[object Object]" ? "object with keys {" + Object.keys(t).join(", ") + "}" : e)));
	}
	function go(e) {
		function t(t, n) {
			if (e) {
				var r = t.deletions;
				r === null ? (t.deletions = [n], t.flags |= 16) : r.push(n);
			}
		}
		function n(n, r) {
			if (!e) return null;
			for (; r !== null;) t(n, r), r = r.sibling;
			return null;
		}
		function r(e) {
			for (var t = /* @__PURE__ */ new Map(); e !== null;) e.key === null ? t.set(e.index, e) : t.set(e.key, e), e = e.sibling;
			return t;
		}
		function a(e, t) {
			return e = Hi(e, t), e.index = 0, e.sibling = null, e;
		}
		function o(t, n, r) {
			return t.index = r, e ? (r = t.alternate, r === null ? (t.flags |= 134217730, n) : (r = r.index, r < n ? (t.flags |= 2, n) : r)) : (t.flags |= 1048576, n);
		}
		function s(t) {
			return e && t.alternate === null && (t.flags |= 134217730), t;
		}
		function c(e, t, n, r) {
			return t === null || t.tag !== 6 ? (t = Ki(n, e.mode, r), t.return = e, t) : (t = a(t, n), t.return = e, t);
		}
		function l(e, t, n, r) {
			var i = n.type;
			return i === se ? (e = d(e, t, n.props.children, r, n.key), mo(e, n), e) : t !== null && (t.elementType === i || typeof i == "object" && i && i.$$typeof === ge && oo(i) === t.type) ? (t = a(t, n.props), mo(t, n), t.return = e, t) : (t = Wi(n.type, n.key, n.props, null, e.mode, r), mo(t, n), t.return = e, t);
		}
		function u(e, t, n, r) {
			return t === null || t.tag !== 4 || t.stateNode.containerInfo !== n.containerInfo || t.stateNode.implementation !== n.implementation ? (t = Ji(n, e.mode, r), t.return = e, t) : (t = a(t, n.children || []), t.return = e, t);
		}
		function d(e, t, n, r, i) {
			return t === null || t.tag !== 7 ? (t = Gi(n, e.mode, r, i), t.return = e, t) : (t = a(t, n), t.return = e, t);
		}
		function f(e, t, n) {
			if (typeof t == "string" && t !== "" || typeof t == "number" || typeof t == "bigint") return t = Ki("" + t, e.mode, n), t.return = e, t;
			if (typeof t == "object" && t) {
				switch (t.$$typeof) {
					case ae: return n = Wi(t.type, t.key, t.props, null, e.mode, n), mo(n, t), n.return = e, n;
					case oe: return t = Ji(t, e.mode, n), t.return = e, t;
					case ge: return t = oo(t), f(e, t, n);
				}
				if (Ee(t) || Ce(t)) return t = Gi(t, e.mode, n, null), t.return = e, t;
				if (typeof t.then == "function") return f(e, po(t), n);
				if (t.$$typeof === de) return f(e, Ma(e, t), n);
				ho(e, t);
			}
			return null;
		}
		function p(e, t, n, r) {
			var i = t === null ? null : t.key;
			if (typeof n == "string" && n !== "" || typeof n == "number" || typeof n == "bigint") return i === null ? c(e, t, "" + n, r) : null;
			if (typeof n == "object" && n) {
				switch (n.$$typeof) {
					case ae: return n.key === i ? l(e, t, n, r) : null;
					case oe: return n.key === i ? u(e, t, n, r) : null;
					case ge: return n = oo(n), p(e, t, n, r);
				}
				if (Ee(n) || Ce(n)) return i === null ? d(e, t, n, r, null) : null;
				if (typeof n.then == "function") return p(e, t, po(n), r);
				if (n.$$typeof === de) return p(e, t, Ma(e, n), r);
				ho(e, n);
			}
			return null;
		}
		function m(e, t, n, r, i) {
			if (typeof r == "string" && r !== "" || typeof r == "number" || typeof r == "bigint") return e = e.get(n) || null, c(t, e, "" + r, i);
			if (typeof r == "object" && r) {
				switch (r.$$typeof) {
					case ae: return e = e.get(r.key === null ? n : r.key) || null, l(t, e, r, i);
					case oe: return e = e.get(r.key === null ? n : r.key) || null, u(t, e, r, i);
					case ge: return r = oo(r), m(e, t, n, r, i);
				}
				if (Ee(r) || Ce(r)) return e = e.get(n) || null, d(t, e, r, i, null);
				if (typeof r.then == "function") return m(e, t, n, po(r), i);
				if (r.$$typeof === de) return m(e, t, n, Ma(t, r), i);
				ho(t, r);
			}
			return null;
		}
		function h(i, a, s, c) {
			for (var l = null, u = null, d = a, h = a = 0, g = null; d !== null && h < s.length; h++) {
				d.index > h ? (g = d, d = null) : g = d.sibling;
				var _ = p(i, d, s[h], c);
				if (_ === null) {
					d === null && (d = g);
					break;
				}
				e && d && _.alternate === null && t(i, d), a = o(_, a, h), u === null ? l = _ : u.sibling = _, u = _, d = g;
			}
			if (h === s.length) return n(i, d), j && oa(i, h), l;
			if (d === null) {
				for (; h < s.length; h++) d = f(i, s[h], c), d !== null && (a = o(d, a, h), u === null ? l = d : u.sibling = d, u = d);
				return j && oa(i, h), l;
			}
			for (d = r(d); h < s.length; h++) g = m(d, i, h, s[h], c), g !== null && (e && (_ = g.alternate, _ !== null && d.delete(_.key === null ? h : _.key)), a = o(g, a, h), u === null ? l = g : u.sibling = g, u = g);
			return e && d.forEach(function(e) {
				return t(i, e);
			}), j && oa(i, h), l;
		}
		function g(a, s, c, l) {
			if (c == null) throw Error(i(151));
			for (var u = null, d = null, h = s, g = s = 0, _ = null, v = c.next(); h !== null && !v.done; g++, v = c.next()) {
				h.index > g ? (_ = h, h = null) : _ = h.sibling;
				var y = p(a, h, v.value, l);
				if (y === null) {
					h === null && (h = _);
					break;
				}
				e && h && y.alternate === null && t(a, h), s = o(y, s, g), d === null ? u = y : d.sibling = y, d = y, h = _;
			}
			if (v.done) return n(a, h), j && oa(a, g), u;
			if (h === null) {
				for (; !v.done; g++, v = c.next()) v = f(a, v.value, l), v !== null && (s = o(v, s, g), d === null ? u = v : d.sibling = v, d = v);
				return j && oa(a, g), u;
			}
			for (h = r(h); !v.done; g++, v = c.next()) v = m(h, a, g, v.value, l), v !== null && (e && (_ = v.alternate, _ !== null && h.delete(_.key === null ? g : _.key)), s = o(v, s, g), d === null ? u = v : d.sibling = v, d = v);
			return e && h.forEach(function(e) {
				return t(a, e);
			}), j && oa(a, g), u;
		}
		function _(e, r, o, c) {
			if (typeof o == "object" && o && o.type === se && o.key === null && o.props.ref === void 0 && (o = o.props.children), typeof o == "object" && o) {
				switch (o.$$typeof) {
					case ae:
						a: {
							for (var l = o.key; r !== null;) {
								if (r.key === l) {
									if (l = o.type, l === se) {
										if (r.tag === 7) {
											n(e, r.sibling), c = a(r, o.props.children), mo(c, o), c.return = e, e = c;
											break a;
										}
									} else if (r.elementType === l || typeof l == "object" && l && l.$$typeof === ge && oo(l) === r.type) {
										n(e, r.sibling), c = a(r, o.props), mo(c, o), c.return = e, e = c;
										break a;
									}
									n(e, r);
									break;
								}
								t(e, r), r = r.sibling;
							}
							o.type === se ? (c = Gi(o.props.children, e.mode, c, o.key), mo(c, o), c.return = e, e = c) : (c = Wi(o.type, o.key, o.props, null, e.mode, c), mo(c, o), c.return = e, e = c);
						}
						return s(e);
					case oe:
						a: {
							for (l = o.key; r !== null;) {
								if (r.key === l) {
									if (r.tag === 4 && r.stateNode.containerInfo === o.containerInfo && r.stateNode.implementation === o.implementation) {
										n(e, r.sibling), c = a(r, o.children || []), c.return = e, e = c;
										break a;
									}
									n(e, r);
									break;
								}
								t(e, r), r = r.sibling;
							}
							c = Ji(o, e.mode, c), c.return = e, e = c;
						}
						return s(e);
					case ge: return o = oo(o), _(e, r, o, c);
				}
				if (Ee(o)) return h(e, r, o, c);
				if (Ce(o)) {
					if (l = Ce(o), typeof l != "function") throw Error(i(150));
					return o = l.call(o), g(e, r, o, c);
				}
				if (typeof o.then == "function") return _(e, r, po(o), c);
				if (o.$$typeof === de) return _(e, r, Ma(e, o), c);
				ho(e, o);
			}
			return typeof o == "string" && o !== "" || typeof o == "number" || typeof o == "bigint" ? (o = "" + o, r !== null && r.tag === 6 ? (n(e, r.sibling), c = a(r, o), c.return = e, e = c) : (n(e, r), c = Ki(o, e.mode, c), c.return = e, e = c), s(e)) : n(e, r);
		}
		return function(e, t, n, r) {
			try {
				fo = 0;
				var i = _(e, t, n, r);
				return uo = null, i;
			} catch (t) {
				if (t === eo || t === no) throw t;
				var a = Bi(29, t, null, e.mode);
				return a.lanes = r, a.return = e, a;
			}
		};
	}
	var _o = go(!0), vo = go(!1), yo = !1;
	function bo(e) {
		e.updateQueue = {
			baseState: e.memoizedState,
			firstBaseUpdate: null,
			lastBaseUpdate: null,
			shared: {
				pending: null,
				lanes: 0,
				hiddenCallbacks: null
			},
			callbacks: null
		};
	}
	function xo(e, t) {
		e = e.updateQueue, t.updateQueue === e && (t.updateQueue = {
			baseState: e.baseState,
			firstBaseUpdate: e.firstBaseUpdate,
			lastBaseUpdate: e.lastBaseUpdate,
			shared: e.shared,
			callbacks: null
		});
	}
	function So(e) {
		return {
			lane: e,
			tag: 0,
			payload: null,
			callback: null,
			next: null
		};
	}
	function Co(e, t, n) {
		var r = e.updateQueue;
		if (r === null) return null;
		if (r = r.shared, K & 2) {
			var i = r.pending;
			return i === null ? t.next = t : (t.next = i.next, i.next = t), r.pending = t, t = Li(e), Ii(e, null, n), t;
		}
		return Ni(e, r, t, n), Li(e);
	}
	function wo(e, t, n) {
		if (t = t.updateQueue, t !== null && (t = t.shared, n & 4194048)) {
			var r = t.lanes;
			r &= e.pendingLanes, n |= r, t.lanes = n, Et(e, n);
		}
	}
	function To(e, t) {
		var n = e.updateQueue, r = e.alternate;
		if (r !== null && (r = r.updateQueue, n === r)) {
			var i = null, a = null;
			if (n = n.firstBaseUpdate, n !== null) {
				do {
					var o = {
						lane: n.lane,
						tag: n.tag,
						payload: n.payload,
						callback: null,
						next: null
					};
					a === null ? i = a = o : a = a.next = o, n = n.next;
				} while (n !== null);
				a === null ? i = a = t : a = a.next = t;
			} else i = a = t;
			n = {
				baseState: r.baseState,
				firstBaseUpdate: i,
				lastBaseUpdate: a,
				shared: r.shared,
				callbacks: r.callbacks
			}, e.updateQueue = n;
		} else e = n.lastBaseUpdate, e === null ? n.firstBaseUpdate = t : e.next = t, n.lastBaseUpdate = t;
	}
	var Eo = !1;
	function Do() {
		if (Eo) {
			var e = Ga;
			if (e !== null) throw e;
		}
	}
	function Oo(e, t, n, r) {
		Eo = !1;
		var i = e.updateQueue;
		yo = !1;
		var a = i.firstBaseUpdate, o = i.lastBaseUpdate, s = i.shared.pending;
		if (s !== null) {
			i.shared.pending = null;
			var c = s, l = c.next;
			c.next = null, o === null ? a = l : o.next = l, o = c;
			var u = e.alternate;
			u !== null && (u = u.updateQueue, s = u.lastBaseUpdate, s !== o && (s === null ? u.firstBaseUpdate = l : s.next = l, u.lastBaseUpdate = c));
		}
		if (a !== null) {
			var d = i.baseState;
			o = 0, u = l = c = null, s = a;
			do {
				var f = s.lane & -536870913, p = f !== s.lane;
				if (p ? (Y & f) === f : (r & f) === f) {
					f !== 0 && f === Wa && (Eo = !0), u !== null && (u = u.next = {
						lane: 0,
						tag: s.tag,
						payload: s.payload,
						callback: null,
						next: null
					});
					a: {
						var m = e, h = s;
						f = t;
						var g = n;
						switch (h.tag) {
							case 1:
								if (m = h.payload, typeof m == "function") {
									d = m.call(g, d, f);
									break a;
								}
								d = m;
								break a;
							case 3: m.flags = m.flags & -65537 | 128;
							case 0:
								if (m = h.payload, f = typeof m == "function" ? m.call(g, d, f) : m, f == null) break a;
								d = x({}, d, f);
								break a;
							case 2: yo = !0;
						}
					}
					f = s.callback, f !== null && (e.flags |= 64, p && (e.flags |= 8192), p = i.callbacks, p === null ? i.callbacks = [f] : p.push(f));
				} else p = {
					lane: f,
					tag: s.tag,
					payload: s.payload,
					callback: s.callback,
					next: null
				}, u === null ? (l = u = p, c = d) : u = u.next = p, o |= f;
				if (s = s.next, s === null) {
					if (s = i.shared.pending, s === null) break;
					p = s, s = p.next, p.next = null, i.lastBaseUpdate = p, i.shared.pending = null;
				}
			} while (1);
			u === null && (c = d), i.baseState = c, i.firstBaseUpdate = l, i.lastBaseUpdate = u, a === null && (i.shared.lanes = 0), od |= o, e.lanes = o, e.memoizedState = d;
		}
	}
	function ko(e, t) {
		if (typeof e != "function") throw Error(i(191, e));
		e.call(t);
	}
	function Ao(e, t) {
		var n = e.callbacks;
		if (n !== null) for (e.callbacks = null, e = 0; e < n.length; e++) ko(n[e], t);
	}
	var jo = Ae(null), Mo = Ae(0);
	function No(e, t) {
		e = id, w(Mo, e), w(jo, t), id = e | t.baseLanes;
	}
	function Po() {
		w(Mo, id), w(jo, jo.current);
	}
	function Fo() {
		id = Mo.current, je(jo), je(Mo);
	}
	var Io = Ae(null), Lo = null;
	function Ro(e) {
		var t = e.alternate;
		w(F, F.current & 1), w(Io, e), Lo === null && (t === null || jo.current !== null || t.memoizedState !== null) && (Lo = e);
	}
	function zo(e) {
		w(F, F.current), w(Io, e), Lo === null && (Lo = e);
	}
	function Bo(e) {
		e.tag === 22 ? (w(F, F.current), w(Io, e), Lo === null && (Lo = e)) : Vo();
	}
	function Vo() {
		w(F, F.current), w(Io, Io.current);
	}
	function P(e) {
		je(Io), Lo === e && (Lo = null), je(F);
	}
	var F = Ae(0);
	function I(e, t) {
		w(Io, Io.current), w(F, t);
	}
	function L(e) {
		je(F), je(Io), Lo === e && (Lo = null);
	}
	function Ho(e) {
		for (var t = e; t !== null;) {
			if (t.tag === 13) {
				var n = t.memoizedState;
				if (n !== null && (n = n.dehydrated, n === null || om(n) || sm(n))) return t;
			} else if (t.tag === 19 && t.memoizedProps.revealOrder !== "independent") {
				if (t.flags & 128) return t;
			} else if (t.child !== null) {
				t.child.return = t, t = t.child;
				continue;
			}
			if (t === e) break;
			for (; t.sibling === null;) {
				if (t.return === null || t.return === e) return null;
				t = t.return;
			}
			t.sibling.return = t.return, t = t.sibling;
		}
		return null;
	}
	var Uo = 0, R = null, z = null, B = null, Wo = !1, Go = !1, Ko = !1, qo = 0, Jo = 0, Yo = null, Xo = 0;
	function V() {
		throw Error(i(321));
	}
	function Zo(e, t) {
		if (t === null) return !1;
		for (var n = 0; n < t.length && n < e.length; n++) if (!Yr(e[n], t[n])) return !1;
		return !0;
	}
	function Qo(e, t, n, r, i, a) {
		return Uo = a, R = t, t.memoizedState = null, t.updateQueue = null, t.lanes = 0, S.H = e === null || e.memoizedState === null ? mc : hc, Ko = !1, a = n(r, i), Ko = !1, Go && (a = es(t, n, r, i)), $o(e), a;
	}
	function $o(e) {
		S.H = pc;
		var t = z !== null && z.next !== null;
		if (Uo = 0, B = z = R = null, Wo = !1, Jo = 0, Yo = null, t) throw Error(i(300));
		e === null || Pc || (e = e.dependencies, e !== null && ka(e) && (Pc = !0));
	}
	function es(e, t, n, r) {
		R = e;
		var a = 0;
		do {
			if (Go && (Yo = null), Jo = 0, Go = !1, 25 <= a) throw Error(i(301));
			if (a += 1, B = z = null, e.updateQueue != null) {
				var o = e.updateQueue;
				o.lastEffect = null, o.events = null, o.stores = null, o.memoCache != null && (o.memoCache.index = 0);
			}
			S.H = gc, o = t(n, r);
		} while (Go);
		return o;
	}
	function ts() {
		var e = S.H, t = e.useState()[0];
		return t = typeof t.then == "function" ? ss(t) : t, e = e.useState()[0], (z === null ? null : z.memoizedState) !== e && (R.flags |= 1024), t;
	}
	function ns() {
		var e = qo !== 0;
		return qo = 0, e;
	}
	function rs(e, t, n) {
		t.updateQueue = e.updateQueue, t.flags &= -2053, e.lanes &= ~n;
	}
	function is(e) {
		if (Wo) {
			for (e = e.memoizedState; e !== null;) {
				var t = e.queue;
				t !== null && (t.pending = null), e = e.next;
			}
			Wo = !1;
		}
		Uo = 0, B = z = R = null, Go = !1, Jo = qo = 0, Yo = null;
	}
	function as() {
		var e = {
			memoizedState: null,
			baseState: null,
			baseQueue: null,
			queue: null,
			next: null
		};
		return B === null ? R.memoizedState = B = e : B = B.next = e, B;
	}
	function H() {
		if (z === null) {
			var e = R.alternate;
			e = e === null ? null : e.memoizedState;
		} else e = z.next;
		var t = B === null ? R.memoizedState : B.next;
		if (t !== null) B = t, z = e;
		else {
			if (e === null) throw R.alternate === null ? Error(i(467)) : Error(i(310));
			z = e, e = {
				memoizedState: z.memoizedState,
				baseState: z.baseState,
				baseQueue: z.baseQueue,
				queue: z.queue,
				next: null
			}, B === null ? R.memoizedState = B = e : B = B.next = e;
		}
		return B;
	}
	function os() {
		return {
			lastEffect: null,
			events: null,
			stores: null,
			memoCache: null
		};
	}
	function ss(e) {
		var t = Jo;
		return Jo += 1, Yo === null && (Yo = []), e = ao(Yo, e, t), t = R, (B === null ? t.memoizedState : B.next) === null && (t = t.alternate, S.H = t === null || t.memoizedState === null ? mc : hc), e;
	}
	function cs(e) {
		if (typeof e == "object" && e) {
			if (typeof e.then == "function") return ss(e);
			if (e.$$typeof === xe) return;
			if (e.$$typeof === de) return ja(e);
		}
		throw Error(i(438, String(e)));
	}
	function ls(e) {
		var t = null, n = R.updateQueue;
		if (n !== null && (t = n.memoCache), t == null) {
			var r = R.alternate;
			r !== null && (r = r.updateQueue, r !== null && (r = r.memoCache, r != null && (t = {
				data: r.data.map(function(e) {
					return e.slice();
				}),
				index: 0
			})));
		}
		if (t ??= {
			data: [],
			index: 0
		}, n === null && (n = os(), R.updateQueue = n), n.memoCache = t, n = t.data[t.index], n === void 0) for (n = t.data[t.index] = Array(e), r = 0; r < e; r++) n[r] = ye;
		return t.index++, n;
	}
	function us(e, t) {
		return typeof t == "function" ? t(e) : t;
	}
	function ds(e) {
		return fs(H(), z, e);
	}
	function fs(e, t, n) {
		var r = e.queue;
		if (r === null) throw Error(i(311));
		r.lastRenderedReducer = n;
		var a = e.baseQueue, o = r.pending;
		if (o !== null) {
			if (a !== null) {
				var s = a.next;
				a.next = o.next, o.next = s;
			}
			t.baseQueue = a = o, r.pending = null;
		}
		if (o = e.baseState, a === null) e.memoizedState = o;
		else {
			t = a.next;
			var c = s = null, l = null, u = t, d = !1;
			do {
				var f = u.lane & -536870913;
				if (f === u.lane ? (Uo & f) === f : (Y & f) === f) {
					var p = u.revertLane;
					if (p === 0) l !== null && (l = l.next = {
						lane: 0,
						revertLane: 0,
						gesture: null,
						action: u.action,
						hasEagerState: u.hasEagerState,
						eagerState: u.eagerState,
						next: null
					}), f === Wa && (d = !0);
					else if ((Uo & p) === p) {
						u = u.next, p === Wa && (d = !0);
						continue;
					} else f = {
						lane: 0,
						revertLane: u.revertLane,
						gesture: null,
						action: u.action,
						hasEagerState: u.hasEagerState,
						eagerState: u.eagerState,
						next: null
					}, l === null ? (c = l = f, s = o) : l = l.next = f, R.lanes |= p, od |= p;
					f = u.action, Ko && n(o, f), o = u.hasEagerState ? u.eagerState : n(o, f);
				} else p = {
					lane: f,
					revertLane: u.revertLane,
					gesture: u.gesture,
					action: u.action,
					hasEagerState: u.hasEagerState,
					eagerState: u.eagerState,
					next: null
				}, l === null ? (c = l = p, s = o) : l = l.next = p, R.lanes |= f, od |= f;
				u = u.next;
			} while (u !== null && u !== t);
			if (l === null ? s = o : l.next = c, !Yr(o, e.memoizedState) && (Pc = !0, d && (n = Ga, n !== null))) throw n;
			e.memoizedState = o, e.baseState = s, e.baseQueue = l, r.lastRenderedState = o;
		}
		return a === null && (r.lanes = 0), [e.memoizedState, r.dispatch];
	}
	function ps(e) {
		var t = H(), n = t.queue;
		if (n === null) throw Error(i(311));
		n.lastRenderedReducer = e;
		var r = n.dispatch, a = n.pending, o = t.memoizedState;
		if (a !== null) {
			n.pending = null;
			var s = a = a.next;
			do
				o = e(o, s.action), s = s.next;
			while (s !== a);
			Yr(o, t.memoizedState) || (Pc = !0), t.memoizedState = o, t.baseQueue === null && (t.baseState = o), n.lastRenderedState = o;
		}
		return [o, r];
	}
	function ms(e, t, n) {
		var r = R, a = H(), o = j;
		if (o) {
			if (n === void 0) throw Error(i(407));
			n = n();
		} else n = t();
		var s = !Yr((z || a).memoizedState, n);
		if (s && (a.memoizedState = n, Pc = !0), a = a.queue, zs(_s.bind(null, r, a, e), [e]), e = a.getSnapshot !== t || s || B !== null && !!(B.memoizedState.tag & 1), Ps(e ? 9 : 8, { destroy: void 0 }, gs.bind(null, r, a, n, t), null), e) {
			if (r.flags |= 2048, q === null) throw Error(i(349));
			o || Uo & 127 || hs(r, t, n);
		}
		return n;
	}
	function hs(e, t, n) {
		e.flags |= 16384, e = {
			getSnapshot: t,
			value: n
		}, t = R.updateQueue, t === null ? (t = os(), R.updateQueue = t, t.stores = [e]) : (n = t.stores, n === null ? t.stores = [e] : n.push(e));
	}
	function gs(e, t, n, r) {
		t.value = n, t.getSnapshot = r, vs(t) && ys(e);
	}
	function _s(e, t, n) {
		return n(function() {
			vs(t) && ys(e);
		});
	}
	function vs(e) {
		var t = e.getSnapshot;
		e = e.value;
		try {
			var n = t();
			return !Yr(e, n);
		} catch {
			return !0;
		}
	}
	function ys(e) {
		var t = Fi(e, 2);
		t !== null && Pd(t, e, 2);
	}
	function bs(e) {
		var t = as();
		if (typeof e == "function") {
			var n = e;
			if (e = n(), Ko) {
				ct(!0);
				try {
					n();
				} finally {
					ct(!1);
				}
			}
		}
		return t.memoizedState = t.baseState = e, t.queue = {
			pending: null,
			lanes: 0,
			dispatch: null,
			lastRenderedReducer: us,
			lastRenderedState: e
		}, t;
	}
	function xs(e, t, n, r) {
		return e.baseState = n, fs(e, z, typeof r == "function" ? r : us);
	}
	function Ss(e, t, n, r, a) {
		if (uc(e)) throw Error(i(485));
		if (e = t.action, e !== null) {
			var o = {
				payload: a,
				action: e,
				next: null,
				isTransition: !0,
				status: "pending",
				value: null,
				reason: null,
				listeners: [],
				then: function(e) {
					o.listeners.push(e);
				}
			};
			S.T === null ? o.isTransition = !1 : n(!0), r(o), n = t.pending, n === null ? (o.next = t.pending = o, Cs(t, o)) : (o.next = n.next, t.pending = n.next = o);
		}
	}
	function Cs(e, t) {
		var n = t.action, r = t.payload, i = e.state;
		if (t.isTransition) {
			var a = S.T, o = {};
			o.types = a === null ? null : a.types, S.T = o;
			try {
				var s = n(i, r), c = S.S;
				c !== null && c(o, s), ws(e, t, s);
			} catch (n) {
				Es(e, t, n);
			} finally {
				a !== null && o.types !== null && (a.types = o.types), S.T = a;
			}
		} else try {
			a = n(i, r), ws(e, t, a);
		} catch (n) {
			Es(e, t, n);
		}
	}
	function ws(e, t, n) {
		typeof n == "object" && n && typeof n.then == "function" ? n.then(function(n) {
			Ts(e, t, n);
		}, function(n) {
			return Es(e, t, n);
		}) : Ts(e, t, n);
	}
	function Ts(e, t, n) {
		t.status = "fulfilled", t.value = n, Ds(t), e.state = n, t = e.pending, t !== null && (n = t.next, n === t ? e.pending = null : (n = n.next, t.next = n, Cs(e, n)));
	}
	function Es(e, t, n) {
		var r = e.pending;
		if (e.pending = null, r !== null) {
			r = r.next;
			do
				t.status = "rejected", t.reason = n, Ds(t), t = t.next;
			while (t !== r);
		}
		e.action = null;
	}
	function Ds(e) {
		e = e.listeners;
		for (var t = 0; t < e.length; t++) (0, e[t])();
	}
	function Os(e, t) {
		return t;
	}
	function ks(e, t) {
		if (j) {
			var n = q.formState;
			if (n !== null) {
				a: {
					var r = R;
					if (j) {
						if (A) {
							b: {
								for (var i = A, a = pa; i.nodeType !== 8;) if (!a || (i = lm(i.nextSibling), i === null)) {
									i = null;
									break b;
								}
								a = i.data, i = a === "F!" || a === "F" ? i : null;
							}
							if (i) {
								A = lm(i.nextSibling), r = i.data === "F!";
								break a;
							}
						}
						ha(r);
					}
					r = !1;
				}
				r && (t = n[0]);
			}
		}
		return n = as(), n.memoizedState = n.baseState = t, r = {
			pending: null,
			lanes: 0,
			dispatch: null,
			lastRenderedReducer: Os,
			lastRenderedState: t
		}, n.queue = r, n = sc.bind(null, R, r), r.dispatch = n, r = bs(!1), a = lc.bind(null, R, !1, r.queue), r = as(), i = {
			state: t,
			dispatch: null,
			action: e,
			pending: null
		}, r.queue = i, n = Ss.bind(null, R, i, a, n), i.dispatch = n, r.memoizedState = e, [
			t,
			n,
			!1
		];
	}
	function As(e) {
		return js(H(), z, e);
	}
	function js(e, t, n) {
		if (t = fs(e, t, Os)[0], e = ds(us)[0], typeof t == "object" && t && typeof t.then == "function") try {
			var r = ss(t);
		} catch (e) {
			throw e === eo ? no : e;
		}
		else r = t;
		t = H();
		var i = t.queue, a = i.dispatch;
		return n !== t.memoizedState && (R.flags |= 2048, Ps(9, { destroy: void 0 }, Ms.bind(null, i, n), null)), [
			r,
			a,
			e
		];
	}
	function Ms(e, t) {
		e.action = t;
	}
	function Ns(e) {
		var t = H(), n = z;
		if (n !== null) return js(t, n, e);
		H(), t = t.memoizedState, n = H();
		var r = n.queue.dispatch;
		return n.memoizedState = e, [
			t,
			r,
			!1
		];
	}
	function Ps(e, t, n, r) {
		return e = {
			tag: e,
			create: n,
			deps: r,
			inst: t,
			next: null
		}, t = R.updateQueue, t === null && (t = os(), R.updateQueue = t), n = t.lastEffect, n === null ? t.lastEffect = e.next = e : (r = n.next, n.next = e, e.next = r, t.lastEffect = e), e;
	}
	function Fs() {
		return H().memoizedState;
	}
	function Is(e, t, n, r) {
		var i = as();
		R.flags |= e, i.memoizedState = Ps(1 | t, { destroy: void 0 }, n, r === void 0 ? null : r);
	}
	function Ls(e, t, n, r) {
		var i = H();
		r = r === void 0 ? null : r;
		var a = i.memoizedState.inst;
		z !== null && r !== null && Zo(r, z.memoizedState.deps) ? i.memoizedState = Ps(t, a, n, r) : (R.flags |= e, i.memoizedState = Ps(1 | t, a, n, r));
	}
	function Rs(e, t) {
		Is(8390656, 8, e, t);
	}
	function zs(e, t) {
		Ls(2048, 8, e, t);
	}
	function Bs(e) {
		R.flags |= 4;
		var t = R.updateQueue;
		if (t === null) t = os(), R.updateQueue = t, t.events = [e];
		else {
			var n = t.events;
			n === null ? t.events = [e] : n.push(e);
		}
	}
	function Vs(e) {
		var t = H().memoizedState;
		return Bs({
			ref: t,
			nextImpl: e
		}), function() {
			if (K & 2) throw Error(i(440));
			return t.impl.apply(void 0, arguments);
		};
	}
	function Hs(e, t) {
		return Ls(4, 2, e, t);
	}
	function Us(e, t) {
		return Ls(4, 4, e, t);
	}
	function Ws(e, t) {
		if (typeof t == "function") {
			e = e();
			var n = t(e);
			return function() {
				typeof n == "function" ? n() : t(null);
			};
		}
		if (t != null) return e = e(), t.current = e, function() {
			t.current = null;
		};
	}
	function Gs(e, t, n) {
		n = n == null ? null : n.concat([e]), Ls(4, 4, Ws.bind(null, t, e), n);
	}
	function Ks() {}
	function qs(e, t) {
		var n = H();
		t = t === void 0 ? null : t;
		var r = n.memoizedState;
		return t !== null && Zo(t, r[1]) ? r[0] : (n.memoizedState = [e, t], e);
	}
	function Js(e, t) {
		var n = H();
		t = t === void 0 ? null : t;
		var r = n.memoizedState;
		if (t !== null && Zo(t, r[1])) return r[0];
		if (r = e(), Ko) {
			ct(!0);
			try {
				e();
			} finally {
				ct(!1);
			}
		}
		return n.memoizedState = [r, t], r;
	}
	function Ys(e, t, n) {
		return n === void 0 || Uo & 1073741824 && !(Y & 261930) ? e.memoizedState = t : (e.memoizedState = n, e = Md(), R.lanes |= e, od |= e, n);
	}
	function Xs(e, t, n, r) {
		return Yr(n, t) ? n : jo.current === null ? !(Uo & 106) || Uo & 1073741824 && !(Y & 261930) ? (Pc = !0, e.memoizedState = n) : (e = Md(), R.lanes |= e, od |= e, t) : (e = Ys(e, n, r), Yr(e, t) || (Pc = !0), e);
	}
	function Zs(e, t, n, r, i) {
		var a = C.p;
		C.p = a !== 0 && 8 > a ? a : 8;
		var o = S.T, s = {};
		s.types = o === null ? null : o.types, S.T = s, lc(e, !1, t, n);
		try {
			var c = i(), l = S.S;
			l !== null && l(s, c), typeof c == "object" && c && typeof c.then == "function" ? cc(e, t, Ja(c, r), jd(e)) : cc(e, t, r, jd(e));
		} catch (n) {
			cc(e, t, {
				then: function() {},
				status: "rejected",
				reason: n
			}, jd());
		} finally {
			C.p = a, o !== null && s.types !== null && (o.types = s.types), S.T = o;
		}
	}
	function Qs() {}
	function $s(e, t, n, r) {
		if (e.tag !== 5) throw Error(i(476));
		var a = ec(e).queue;
		Zs(e, a, t, De, n === null ? Qs : function() {
			return tc(e), n(r);
		});
	}
	function ec(e) {
		var t = e.memoizedState;
		if (t !== null) return t;
		t = {
			memoizedState: De,
			baseState: De,
			baseQueue: null,
			queue: {
				pending: null,
				lanes: 0,
				dispatch: null,
				lastRenderedReducer: us,
				lastRenderedState: De
			},
			next: null
		};
		var n = {};
		return t.next = {
			memoizedState: n,
			baseState: n,
			baseQueue: null,
			queue: {
				pending: null,
				lanes: 0,
				dispatch: null,
				lastRenderedReducer: us,
				lastRenderedState: n
			},
			next: null
		}, e.memoizedState = t, e = e.alternate, e !== null && (e.memoizedState = t), t;
	}
	function tc(e) {
		var t = ec(e);
		t.next === null && (t = e.alternate.memoizedState), cc(e, t.next.queue, {}, jd());
	}
	function nc() {
		return ja(sh);
	}
	function rc() {
		return H().memoizedState;
	}
	function ic() {
		return H().memoizedState;
	}
	function ac(e) {
		for (var t = e.return; t !== null;) {
			switch (t.tag) {
				case 24:
				case 3:
					var n = jd();
					e = So(n);
					var r = Co(t, e, n);
					r !== null && (Pd(r, t, n), wo(r, t, n)), t = { cache: La() }, e.payload = t;
					return;
			}
			t = t.return;
		}
	}
	function oc(e, t, n) {
		var r = jd();
		n = {
			lane: r,
			revertLane: 0,
			gesture: null,
			action: n,
			hasEagerState: !1,
			eagerState: null,
			next: null
		}, uc(e) ? dc(t, n) : (n = Pi(e, t, n, r), n !== null && (Pd(n, e, r), fc(n, t, r)));
	}
	function sc(e, t, n) {
		cc(e, t, n, jd());
	}
	function cc(e, t, n, r) {
		var i = {
			lane: r,
			revertLane: 0,
			gesture: null,
			action: n,
			hasEagerState: !1,
			eagerState: null,
			next: null
		};
		if (uc(e)) dc(t, i);
		else {
			var a = e.alternate;
			if (e.lanes === 0 && (a === null || a.lanes === 0) && (a = t.lastRenderedReducer, a !== null)) try {
				var o = t.lastRenderedState, s = a(o, n);
				if (i.hasEagerState = !0, i.eagerState = s, Yr(s, o)) return Ni(e, t, i, 0), q === null && Mi(), !1;
			} catch {}
			if (n = Pi(e, t, i, r), n !== null) return Pd(n, e, r), fc(n, t, r), !0;
		}
		return !1;
	}
	function lc(e, t, n, r) {
		if (r = {
			lane: 2,
			revertLane: Pf(),
			gesture: null,
			action: r,
			hasEagerState: !1,
			eagerState: null,
			next: null
		}, uc(e)) {
			if (t) throw Error(i(479));
		} else t = Pi(e, n, r, 2), t !== null && Pd(t, e, 2);
	}
	function uc(e) {
		var t = e.alternate;
		return e === R || t !== null && t === R;
	}
	function dc(e, t) {
		Go = Wo = !0;
		var n = e.pending;
		n === null ? t.next = t : (t.next = n.next, n.next = t), e.pending = t;
	}
	function fc(e, t, n) {
		if (n & 4194048) {
			var r = t.lanes;
			r &= e.pendingLanes, n |= r, t.lanes = n, Et(e, n);
		}
	}
	var pc = {
		readContext: ja,
		use: cs,
		useCallback: V,
		useContext: V,
		useEffect: V,
		useImperativeHandle: V,
		useLayoutEffect: V,
		useInsertionEffect: V,
		useMemo: V,
		useReducer: V,
		useRef: V,
		useState: V,
		useDebugValue: V,
		useDeferredValue: V,
		useTransition: V,
		useSyncExternalStore: V,
		useId: V,
		useHostTransitionStatus: V,
		useFormState: V,
		useActionState: V,
		useOptimistic: V,
		useMemoCache: V,
		useCacheRefresh: V,
		useEffectEvent: V
	}, mc = {
		readContext: ja,
		use: cs,
		useCallback: function(e, t) {
			return as().memoizedState = [e, t === void 0 ? null : t], e;
		},
		useContext: ja,
		useEffect: Rs,
		useImperativeHandle: function(e, t, n) {
			n = n == null ? null : n.concat([e]), Is(4194308, 4, Ws.bind(null, t, e), n);
		},
		useLayoutEffect: function(e, t) {
			return Is(4194308, 4, e, t);
		},
		useInsertionEffect: function(e, t) {
			Is(4, 2, e, t);
		},
		useMemo: function(e, t) {
			var n = as();
			t = t === void 0 ? null : t;
			var r = e();
			if (Ko) {
				ct(!0);
				try {
					e();
				} finally {
					ct(!1);
				}
			}
			return n.memoizedState = [r, t], r;
		},
		useReducer: function(e, t, n) {
			var r = as();
			if (n !== void 0) {
				var i = n(t);
				if (Ko) {
					ct(!0);
					try {
						n(t);
					} finally {
						ct(!1);
					}
				}
			} else i = t;
			return r.memoizedState = r.baseState = i, e = {
				pending: null,
				lanes: 0,
				dispatch: null,
				lastRenderedReducer: e,
				lastRenderedState: i
			}, r.queue = e, e = e.dispatch = oc.bind(null, R, e), [r.memoizedState, e];
		},
		useRef: function(e) {
			var t = as();
			return e = { current: e }, t.memoizedState = e;
		},
		useState: function(e) {
			e = bs(e);
			var t = e.queue, n = sc.bind(null, R, t);
			return t.dispatch = n, [e.memoizedState, n];
		},
		useDebugValue: Ks,
		useDeferredValue: function(e, t) {
			return Ys(as(), e, t);
		},
		useTransition: function() {
			var e = bs(!1);
			return e = Zs.bind(null, R, e.queue, !0, !1), as().memoizedState = e, [!1, e];
		},
		useSyncExternalStore: function(e, t, n) {
			var r = R, a = as();
			if (j) {
				if (n === void 0) throw Error(i(407));
				n = n();
			} else {
				if (n = t(), q === null) throw Error(i(349));
				Y & 127 || hs(r, t, n);
			}
			a.memoizedState = n;
			var o = {
				value: n,
				getSnapshot: t
			};
			return a.queue = o, Rs(_s.bind(null, r, o, e), [e]), r.flags |= 2048, Ps(9, { destroy: void 0 }, gs.bind(null, r, o, n, t), null), n;
		},
		useId: function() {
			var e = as(), t = q.identifierPrefix;
			if (j) {
				var n = aa, r = ia;
				n = (r & ~(1 << 32 - lt(r) - 1)).toString(32) + n, t = "_" + t + "R_" + n, n = qo++, 0 < n && (t += "H" + n.toString(32)), t += "_";
			} else n = Xo++, t = "_" + t + "r_" + n.toString(32) + "_";
			return e.memoizedState = t;
		},
		useHostTransitionStatus: nc,
		useFormState: ks,
		useActionState: ks,
		useOptimistic: function(e) {
			var t = as();
			t.memoizedState = t.baseState = e;
			var n = {
				pending: null,
				lanes: 0,
				dispatch: null,
				lastRenderedReducer: null,
				lastRenderedState: null
			};
			return t.queue = n, t = lc.bind(null, R, !0, n), n.dispatch = t, [e, t];
		},
		useMemoCache: ls,
		useCacheRefresh: function() {
			return as().memoizedState = ac.bind(null, R);
		},
		useEffectEvent: function(e) {
			var t = as(), n = { impl: e };
			return t.memoizedState = n, function() {
				if (K & 2) throw Error(i(440));
				return n.impl.apply(void 0, arguments);
			};
		}
	}, hc = {
		readContext: ja,
		use: cs,
		useCallback: qs,
		useContext: ja,
		useEffect: zs,
		useImperativeHandle: Gs,
		useInsertionEffect: Hs,
		useLayoutEffect: Us,
		useMemo: Js,
		useReducer: ds,
		useRef: Fs,
		useState: function() {
			return ds(us);
		},
		useDebugValue: Ks,
		useDeferredValue: function(e, t) {
			return Xs(H(), z.memoizedState, e, t);
		},
		useTransition: function() {
			var e = ds(us)[0], t = H().memoizedState;
			return [typeof e == "boolean" ? e : ss(e), t];
		},
		useSyncExternalStore: ms,
		useId: rc,
		useHostTransitionStatus: nc,
		useFormState: As,
		useActionState: As,
		useOptimistic: function(e, t) {
			return xs(H(), z, e, t);
		},
		useMemoCache: ls,
		useCacheRefresh: ic,
		useEffectEvent: Vs
	}, gc = {
		readContext: ja,
		use: cs,
		useCallback: qs,
		useContext: ja,
		useEffect: zs,
		useImperativeHandle: Gs,
		useInsertionEffect: Hs,
		useLayoutEffect: Us,
		useMemo: Js,
		useReducer: ps,
		useRef: Fs,
		useState: function() {
			return ps(us);
		},
		useDebugValue: Ks,
		useDeferredValue: function(e, t) {
			var n = H();
			return z === null ? Ys(n, e, t) : Xs(n, z.memoizedState, e, t);
		},
		useTransition: function() {
			var e = ps(us)[0], t = H().memoizedState;
			return [typeof e == "boolean" ? e : ss(e), t];
		},
		useSyncExternalStore: ms,
		useId: rc,
		useHostTransitionStatus: nc,
		useFormState: Ns,
		useActionState: Ns,
		useOptimistic: function(e, t) {
			var n = H();
			return z === null ? (n.baseState = e, [e, n.queue.dispatch]) : xs(n, z, e, t);
		},
		useMemoCache: ls,
		useCacheRefresh: ic,
		useEffectEvent: Vs
	};
	function _c(e, t, n, r) {
		t = e.memoizedState, n = n(r, t), n = n == null ? t : x({}, t, n), e.memoizedState = n, e.lanes === 0 && (e.updateQueue.baseState = n);
	}
	var vc = {
		enqueueSetState: function(e, t, n) {
			e = e._reactInternals;
			var r = jd(), i = So(r);
			i.payload = t, n != null && (i.callback = n), t = Co(e, i, r), t !== null && (Pd(t, e, r), wo(t, e, r));
		},
		enqueueReplaceState: function(e, t, n) {
			e = e._reactInternals;
			var r = jd(), i = So(r);
			i.tag = 1, i.payload = t, n != null && (i.callback = n), t = Co(e, i, r), t !== null && (Pd(t, e, r), wo(t, e, r));
		},
		enqueueForceUpdate: function(e, t) {
			e = e._reactInternals;
			var n = jd(), r = So(n);
			r.tag = 2, t != null && (r.callback = t), t = Co(e, r, n), t !== null && (Pd(t, e, n), wo(t, e, n));
		}
	};
	function yc(e, t, n, r, i, a, o) {
		return e = e.stateNode, typeof e.shouldComponentUpdate == "function" ? e.shouldComponentUpdate(r, a, o) : t.prototype && t.prototype.isPureReactComponent ? !Xr(n, r) || !Xr(i, a) : !0;
	}
	function bc(e, t, n, r) {
		e = t.state, typeof t.componentWillReceiveProps == "function" && t.componentWillReceiveProps(n, r), typeof t.UNSAFE_componentWillReceiveProps == "function" && t.UNSAFE_componentWillReceiveProps(n, r), t.state !== e && vc.enqueueReplaceState(t, t.state, null);
	}
	function xc(e, t) {
		var n = t;
		if ("ref" in t) for (var r in n = {}, t) r !== "ref" && (n[r] = t[r]);
		if (e = e.defaultProps) for (var i in n === t && (n = x({}, n)), e) n[i] === void 0 && (n[i] = e[i]);
		return n;
	}
	function Sc(e) {
		Oi(e);
	}
	function Cc(e) {
		console.error(e);
	}
	function wc(e) {
		Oi(e);
	}
	function Tc(e, t) {
		try {
			var n = e.onUncaughtError;
			n(t.value, { componentStack: t.stack });
		} catch (e) {
			setTimeout(function() {
				throw e;
			});
		}
	}
	function Ec(e, t, n) {
		try {
			var r = e.onCaughtError;
			r(n.value, {
				componentStack: n.stack,
				errorBoundary: t.tag === 1 ? t.stateNode : null
			});
		} catch (e) {
			setTimeout(function() {
				throw e;
			});
		}
	}
	function Oc(e, t, n) {
		return n = So(n), n.tag = 3, n.payload = { element: null }, n.callback = function() {
			Tc(e, t);
		}, n;
	}
	function Ac(e) {
		return e = So(e), e.tag = 3, e;
	}
	function jc(e, t, n, r) {
		var i = n.type.getDerivedStateFromError;
		if (typeof i == "function") {
			var a = r.value;
			e.payload = function() {
				return i(a);
			}, e.callback = function() {
				Ec(t, n, r);
			};
		}
		var o = n.stateNode;
		o !== null && typeof o.componentDidCatch == "function" && (e.callback = function() {
			Ec(t, n, r), typeof i != "function" && (vd === null ? vd = /* @__PURE__ */ new Set([this]) : vd.add(this));
			var e = r.stack;
			this.componentDidCatch(r.value, { componentStack: e === null ? "" : e });
		});
	}
	function Mc(e, t, n, r, a) {
		if (n.flags |= 32768, typeof r == "object" && r && typeof r.then == "function") {
			if (t = n.alternate, t !== null && Oa(t, n, a, !0), n = Io.current, n !== null) {
				switch (n.tag) {
					case 31:
					case 13:
					case 19: return Lo === null ? Kd() : n.alternate === null && ad === 0 && (ad = 3), n.flags &= -257, n.flags |= 65536, n.lanes = a, r === ro ? n.flags |= 16384 : (t = n.updateQueue, t === null ? n.updateQueue = /* @__PURE__ */ new Set([r]) : t.add(r), mf(e, r, a)), !1;
					case 22: return n.flags |= 65536, r === ro ? n.flags |= 16384 : (t = n.updateQueue, t === null ? (t = {
						transitions: null,
						markerInstances: null,
						retryQueue: /* @__PURE__ */ new Set([r])
					}, n.updateQueue = t) : (n = t.retryQueue, n === null ? t.retryQueue = /* @__PURE__ */ new Set([r]) : n.add(r)), mf(e, r, a)), !1;
				}
				throw Error(i(435, n.tag));
			}
			return mf(e, r, a), Kd(), !1;
		}
		if (j) return t = Io.current, t === null ? (r !== ma && (t = Error(i(423), { cause: r }), xa(Xi(t, n))), e = e.current.alternate, e.flags |= 65536, a &= -a, e.lanes |= a, r = Xi(r, n), a = Oc(e.stateNode, r, a), To(e, a), ad !== 4 && (ad = 2)) : (!(t.flags & 65536) && (t.flags |= 256), t.flags |= 65536, t.lanes = a, r !== ma && (e = Error(i(422), { cause: r }), xa(Xi(e, n)))), !1;
		var o = Error(i(520), { cause: r });
		if (o = Xi(o, n), dd === null ? dd = [o] : dd.push(o), ad !== 4 && (ad = 2), t === null) return !0;
		r = Xi(r, n), n = t;
		do {
			switch (n.tag) {
				case 3: return n.flags |= 65536, e = a & -a, n.lanes |= e, e = Oc(n.stateNode, r, e), To(n, e), !1;
				case 1:
					if (t = n.type, o = n.stateNode, !(n.flags & 128) && (typeof t.getDerivedStateFromError == "function" || o !== null && typeof o.componentDidCatch == "function" && (vd === null || !vd.has(o)))) return n.flags |= 65536, a &= -a, n.lanes |= a, a = Ac(a), jc(a, e, n, r), To(n, a), !1;
					break;
				case 22: if (n.memoizedState !== null) return n.flags |= 65536, !1;
			}
			n = n.return;
		} while (n !== null);
		return !1;
	}
	var Nc = Error(i(461)), Pc = !1;
	function Fc(e, t, n, r) {
		t.child = e === null ? vo(t, null, n, r) : _o(t, e.child, n, r);
	}
	function Ic(e, t, n, r, i) {
		n = n.render;
		var a = t.ref;
		if ("ref" in r) {
			var o = {};
			for (var s in r) s !== "ref" && (o[s] = r[s]);
		} else o = r;
		return Aa(t), r = Qo(e, t, n, o, a, i), s = ns(), e !== null && !Pc ? (rs(e, t, i), ul(e, t, i)) : (j && s && ca(t), t.flags |= 1, Fc(e, t, r, i), t.child);
	}
	function Lc(e, t, n, r, i) {
		if (e === null) {
			var a = n.type;
			return typeof a == "function" && !Vi(a) && a.defaultProps === void 0 && n.compare === null ? (t.tag = 15, t.type = a, Rc(e, t, a, r, i)) : (e = Wi(n.type, null, r, t, t.mode, i), e.ref = t.ref, e.return = t, t.child = e);
		}
		if (a = e.child, !dl(e, i)) {
			var o = a.memoizedProps;
			if (n = n.compare, n = n === null ? Xr : n, n(o, r) && e.ref === t.ref) return ul(e, t, i);
		}
		return t.flags |= 1, e = Hi(a, r), e.ref = t.ref, e.return = t, t.child = e;
	}
	function Rc(e, t, n, r, i) {
		if (e !== null) {
			var a = e.memoizedProps;
			if (Xr(a, r) && e.ref === t.ref) {
				if (Pc = !1, t.pendingProps = r = a, dl(e, i)) e.flags & 131072 && (Pc = !0);
				else return t.lanes = e.lanes, ul(e, t, i);
			}
		}
		return Kc(e, t, n, r, i);
	}
	function zc(e, t, n, r) {
		var i = r.children, a = e === null ? null : e.memoizedState;
		if (e === null && t.stateNode === null && (t.stateNode = {
			_visibility: 1,
			_pendingMarkers: null,
			_retryCache: null,
			_transitions: null
		}), r.mode === "hidden") {
			if (t.flags & 128) {
				if (a = a === null ? n : a.baseLanes | n, e !== null) {
					for (r = t.child = e.child, i = 0; r !== null;) i = i | r.lanes | r.childLanes, r = r.sibling;
					r = i & ~a;
				} else r = 0, t.child = null;
				return Vc(e, t, a, n, r);
			}
			if (n & 536870912) t.memoizedState = {
				baseLanes: 0,
				cachePool: null
			}, e !== null && Qa(t, a === null ? null : a.cachePool), a === null ? Po() : No(t, a), Bo(t);
			else return r = t.lanes = 536870912, Vc(e, t, a === null ? n : a.baseLanes | n, n, r);
		} else a === null ? (e !== null && Qa(t, null), Po(), Vo()) : (Qa(t, a.cachePool), No(t, a), Vo(), t.memoizedState = null);
		return Fc(e, t, i, n), t.child;
	}
	function Bc(e, t) {
		return e !== null && e.tag === 22 || t.stateNode !== null || (t.stateNode = {
			_visibility: 1,
			_pendingMarkers: null,
			_retryCache: null,
			_transitions: null
		}), t.sibling;
	}
	function Vc(e, t, n, r, i) {
		var a = Za();
		return a = a === null ? null : {
			parent: N._currentValue,
			pool: a
		}, t.memoizedState = {
			baseLanes: n,
			cachePool: a
		}, e !== null && Qa(t, null), Po(), Bo(t), e !== null && Oa(e, t, r, !0), t.childLanes = i, null;
	}
	function Hc(e, t) {
		return t = tl({
			mode: t.mode,
			children: t.children
		}, e.mode), t.ref = e.ref, e.child = t, t.return = e, t;
	}
	function Uc(e, t, n) {
		return _o(t, e.child, null, n), e = Hc(t, t.pendingProps), e.flags |= 2, P(t), t.memoizedState = null, e;
	}
	function Wc(e, t, n) {
		var r = t.pendingProps, a = !!(t.flags & 128);
		if (t.flags &= -129, e === null) {
			if (j) {
				if (r.mode === "hidden") return e = Hc(t, r), t.lanes = 536870912, e.memoizedState = {
					baseLanes: 0,
					cachePool: null
				}, Bc(null, e);
				if (zo(t), (e = A) ? (e = am(e, pa), e = e !== null && e.data === "&" ? e : null, e !== null && (t.memoizedState = {
					dehydrated: e,
					treeContext: ra === null ? null : {
						id: ia,
						overflow: aa
					},
					retryLane: 536870912,
					hydrationErrors: null
				}, n = qi(e), n.return = t, t.child = n, da = t, A = null)) : e = null, e === null) throw ha(t);
				return t.lanes = 536870912, null;
			}
			return Hc(t, r);
		}
		var o = e.memoizedState;
		if (o !== null) {
			var s = o.dehydrated;
			if (zo(t), a) {
				if (t.flags & 256) t.flags &= -257, t = Uc(e, t, n);
				else if (t.memoizedState !== null) t.child = e.child, t.flags |= 128, t = null;
				else throw Error(i(558));
			} else if (Pc || Oa(e, t, n, !1), a = (n & e.childLanes) !== 0, Pc || a) {
				if (jo.current === null) {
					if (r = q, r !== null && (s = Dt(r, n), s !== 0 && s !== o.retryLane)) throw o.retryLane = s, Fi(e, s), Pd(r, e, s), Nc;
					Kd();
				}
				t = Uc(e, t, n);
			} else e = o.treeContext, A = lm(s.nextSibling), da = t, j = !0, fa = null, pa = !1, e !== null && ua(t, e), t = Hc(t, r), t.flags |= 134221824;
			return t;
		}
		return e = Hi(e.child, {
			mode: r.mode,
			children: r.children
		}), e.ref = t.ref, t.child = e, e.return = t, e;
	}
	function Gc(e, t) {
		var n = t.ref;
		if (n === null) e !== null && e.ref !== null && (t.flags |= 4194816);
		else {
			if (typeof n != "function" && typeof n != "object") throw Error(i(284));
			(e === null || e.ref !== n) && (t.flags |= 4194816);
		}
	}
	function Kc(e, t, n, r, i) {
		return Aa(t), n = Qo(e, t, n, r, void 0, i), r = ns(), e !== null && !Pc ? (rs(e, t, i), ul(e, t, i)) : (j && r && ca(t), t.flags |= 1, Fc(e, t, n, i), t.child);
	}
	function qc(e, t, n, r, i, a) {
		return Aa(t), t.updateQueue = null, n = es(t, r, n, i), $o(e), r = ns(), e !== null && !Pc ? (rs(e, t, a), ul(e, t, a)) : (j && r && ca(t), t.flags |= 1, Fc(e, t, n, a), t.child);
	}
	function Jc(e, t, n, r, i) {
		if (Aa(t), t.stateNode === null) {
			var a = Ri, o = n.contextType;
			typeof o == "object" && o && (a = ja(o)), a = new n(r, a), t.memoizedState = a.state !== null && a.state !== void 0 ? a.state : null, a.updater = vc, t.stateNode = a, a._reactInternals = t, a = t.stateNode, a.props = r, a.state = t.memoizedState, a.refs = {}, bo(t), o = n.contextType, a.context = typeof o == "object" && o ? ja(o) : Ri, a.state = t.memoizedState, o = n.getDerivedStateFromProps, typeof o == "function" && (_c(t, n, o, r), a.state = t.memoizedState), typeof n.getDerivedStateFromProps == "function" || typeof a.getSnapshotBeforeUpdate == "function" || typeof a.UNSAFE_componentWillMount != "function" && typeof a.componentWillMount != "function" || (o = a.state, typeof a.componentWillMount == "function" && a.componentWillMount(), typeof a.UNSAFE_componentWillMount == "function" && a.UNSAFE_componentWillMount(), o !== a.state && vc.enqueueReplaceState(a, a.state, null), Oo(t, r, a, i), Do(), a.state = t.memoizedState), typeof a.componentDidMount == "function" && (t.flags |= 4194308), r = !0;
		} else if (e === null) {
			a = t.stateNode;
			var s = t.memoizedProps, c = xc(n, s);
			a.props = c;
			var l = a.context, u = n.contextType;
			o = Ri, typeof u == "object" && u && (o = ja(u));
			var d = n.getDerivedStateFromProps;
			u = typeof d == "function" || typeof a.getSnapshotBeforeUpdate == "function", s = t.pendingProps !== s, u || typeof a.UNSAFE_componentWillReceiveProps != "function" && typeof a.componentWillReceiveProps != "function" || (s || l !== o) && bc(t, a, r, o), yo = !1;
			var f = t.memoizedState;
			a.state = f, Oo(t, r, a, i), Do(), l = t.memoizedState, s || f !== l || yo ? (typeof d == "function" && (_c(t, n, d, r), l = t.memoizedState), (c = yo || yc(t, n, c, r, f, l, o)) ? (u || typeof a.UNSAFE_componentWillMount != "function" && typeof a.componentWillMount != "function" || (typeof a.componentWillMount == "function" && a.componentWillMount(), typeof a.UNSAFE_componentWillMount == "function" && a.UNSAFE_componentWillMount()), typeof a.componentDidMount == "function" && (t.flags |= 4194308)) : (typeof a.componentDidMount == "function" && (t.flags |= 4194308), t.memoizedProps = r, t.memoizedState = l), a.props = r, a.state = l, a.context = o, r = c) : (typeof a.componentDidMount == "function" && (t.flags |= 4194308), r = !1);
		} else {
			a = t.stateNode, xo(e, t), o = t.memoizedProps, u = xc(n, o), a.props = u, d = t.pendingProps, f = a.context, l = n.contextType, c = Ri, typeof l == "object" && l && (c = ja(l)), s = n.getDerivedStateFromProps, (l = typeof s == "function" || typeof a.getSnapshotBeforeUpdate == "function") || typeof a.UNSAFE_componentWillReceiveProps != "function" && typeof a.componentWillReceiveProps != "function" || (o !== d || f !== c) && bc(t, a, r, c), yo = !1, f = t.memoizedState, a.state = f, Oo(t, r, a, i), Do();
			var p = t.memoizedState;
			o !== d || f !== p || yo || e !== null && e.dependencies !== null && ka(e.dependencies) ? (typeof s == "function" && (_c(t, n, s, r), p = t.memoizedState), (u = yo || yc(t, n, u, r, f, p, c) || e !== null && e.dependencies !== null && ka(e.dependencies)) ? (l || typeof a.UNSAFE_componentWillUpdate != "function" && typeof a.componentWillUpdate != "function" || (typeof a.componentWillUpdate == "function" && a.componentWillUpdate(r, p, c), typeof a.UNSAFE_componentWillUpdate == "function" && a.UNSAFE_componentWillUpdate(r, p, c)), typeof a.componentDidUpdate == "function" && (t.flags |= 4), typeof a.getSnapshotBeforeUpdate == "function" && (t.flags |= 1024)) : (typeof a.componentDidUpdate != "function" || o === e.memoizedProps && f === e.memoizedState || (t.flags |= 4), typeof a.getSnapshotBeforeUpdate != "function" || o === e.memoizedProps && f === e.memoizedState || (t.flags |= 1024), t.memoizedProps = r, t.memoizedState = p), a.props = r, a.state = p, a.context = c, r = u) : (typeof a.componentDidUpdate != "function" || o === e.memoizedProps && f === e.memoizedState || (t.flags |= 4), typeof a.getSnapshotBeforeUpdate != "function" || o === e.memoizedProps && f === e.memoizedState || (t.flags |= 1024), r = !1);
		}
		return a = r, Gc(e, t), r = !!(t.flags & 128), a || r ? (a = t.stateNode, n = r && typeof n.getDerivedStateFromError != "function" ? null : a.render(), t.flags |= 1, e !== null && r ? (t.child = _o(t, e.child, null, i), t.child = _o(t, null, n, i)) : Fc(e, t, n, i), t.memoizedState = a.state, e = t.child) : e = ul(e, t, i), e;
	}
	function Yc(e, t, n, r) {
		return ya(), t.flags |= 256, Fc(e, t, n, r), t.child;
	}
	var Xc = {
		dehydrated: null,
		treeContext: null,
		retryLane: 0,
		hydrationErrors: null
	};
	function Zc(e) {
		return {
			baseLanes: e,
			cachePool: $a()
		};
	}
	function Qc(e, t, n) {
		return e = e === null ? 0 : e.childLanes & ~n, t && (e |= ld), e;
	}
	function $c(e, t, n) {
		var r = t.pendingProps, i = !1, a = !!(t.flags & 128), o;
		if ((o = a) || (o = e !== null && e.memoizedState === null ? !1 : !!(F.current & 2)), o && (i = !0, t.flags &= -129), o = !!(t.flags & 32), t.flags &= -33, e === null) {
			if (j) {
				if (i ? Ro(t) : Vo(), (e = A) ? (e = am(e, pa), e = e !== null && e.data !== "&" ? e : null, e !== null && (t.memoizedState = {
					dehydrated: e,
					treeContext: ra === null ? null : {
						id: ia,
						overflow: aa
					},
					retryLane: 536870912,
					hydrationErrors: null
				}, n = qi(e), n.return = t, t.child = n, da = t, A = null)) : e = null, e === null) throw ha(t);
				return t.lanes = sm(e) ? 32 : 536870912, null;
			}
			return a = r.children, r = r.fallback, i ? (Vo(), i = t.mode, a = tl({
				mode: "hidden",
				children: a
			}, i), r = Gi(r, i, n, null), a.return = t, r.return = t, a.sibling = r, t.child = a, r = t.child, r.memoizedState = Zc(n), r.childLanes = Qc(e, o, n), t.memoizedState = Xc, Bc(null, r)) : (Ro(t), el(t, a));
		}
		var s = e.memoizedState;
		if (s !== null) {
			var c = s.dehydrated;
			if (c !== null) return rl(e, t, a, o, r, c, s, n);
		}
		return i ? (Vo(), i = r.fallback, a = t.mode, s = e.child, c = s.sibling, r = Hi(s, {
			mode: "hidden",
			children: r.children
		}), r.subtreeFlags = s.subtreeFlags & 1206910976, c === null ? (i = Gi(i, a, n, null), i.flags |= 2) : i = Hi(c, i), i.return = t, r.return = t, r.sibling = i, t.child = r, Bc(null, r), r = t.child, i = e.child.memoizedState, i === null ? i = Zc(n) : (a = i.cachePool, a === null ? a = $a() : (s = N._currentValue, a = a.parent === s ? a : {
			parent: s,
			pool: s
		}), i = {
			baseLanes: i.baseLanes | n,
			cachePool: a
		}), r.memoizedState = i, r.childLanes = Qc(e, o, n), t.memoizedState = Xc, Bc(e.child, r)) : (Ro(t), n = e.child, e = n.sibling, n = Hi(n, {
			mode: "visible",
			children: r.children
		}), n.return = t, n.sibling = null, e !== null && (o = t.deletions, o === null ? (t.deletions = [e], t.flags |= 16) : o.push(e)), t.child = n, t.memoizedState = null, n);
	}
	function el(e, t) {
		return t = tl({
			mode: "visible",
			children: t
		}, e.mode), t.return = e, e.child = t;
	}
	function tl(e, t) {
		return e = Bi(22, e, null, t), e.lanes = 0, e;
	}
	function nl(e, t, n) {
		return _o(t, e.child, null, n), e = el(t, t.pendingProps.children), e.flags |= 2, t.memoizedState = null, e;
	}
	function rl(e, t, n, r, a, o, s, c) {
		if (n) return t.flags & 256 ? (Ro(t), t.flags &= -257, nl(e, t, c)) : t.memoizedState === null ? (Vo(), o = a.fallback, s = t.mode, a = tl({
			mode: "visible",
			children: a.children
		}, s), o = Gi(o, s, c, null), o.flags |= 2, a.return = t, o.return = t, a.sibling = o, t.child = a, _o(t, e.child, null, c), a = t.child, a.memoizedState = Zc(c), a.childLanes = Qc(e, r, c), t.memoizedState = Xc, Bc(null, a)) : (Vo(), t.child = e.child, t.flags |= 128, null);
		if (Ro(t), sm(o)) {
			if (r = o.nextSibling && o.nextSibling.dataset, r) var l = r.dgst;
			return r = l, r !== "" && (a = Error(i(419)), a.stack = "", a.digest = r, xa({
				value: a,
				source: null,
				stack: null
			})), nl(e, t, c);
		}
		if (Pc || Oa(e, t, c, !1), r = (c & e.childLanes) !== 0, Pc || r) {
			if (jo.current !== null) return nl(e, t, c);
			if (r = q, r !== null && (a = Dt(r, c), a !== 0 && a !== s.retryLane)) throw s.retryLane = a, Fi(e, a), Pd(r, e, a), Nc;
			return om(o) || Kd(), nl(e, t, c);
		}
		return om(o) ? (t.flags |= 192, t.child = e.child, null) : (e = s.treeContext, A = lm(o.nextSibling), da = t, j = !0, fa = null, pa = !1, e !== null && ua(t, e), t = el(t, a.children), t.flags |= 134221824, t);
	}
	function il(e, t, n) {
		e.lanes |= t;
		var r = e.alternate;
		r !== null && (r.lanes |= t), Ea(e.return, t, n);
	}
	function al(e) {
		for (var t = null; e !== null;) {
			var n = e.alternate;
			n !== null && Ho(n) === null && (t = e), e = e.sibling;
		}
		return t;
	}
	function ol(e, t, n, r, i, a) {
		var o = e.memoizedState;
		o === null ? e.memoizedState = {
			isBackwards: t,
			rendering: null,
			renderingStartTime: 0,
			last: r,
			tail: n,
			tailMode: i,
			treeForkCount: a
		} : (o.isBackwards = t, o.rendering = null, o.renderingStartTime = 0, o.last = r, o.tail = n, o.tailMode = i, o.treeForkCount = a);
	}
	function sl(e) {
		var t = e.child;
		for (e.child = null; t !== null;) {
			var n = t.sibling;
			t.sibling = e.child, e.child = t, t = n;
		}
	}
	function cl(e, t, n) {
		var r = t.pendingProps, i = r.revealOrder, a = r.tail;
		r = r.children;
		var o = F.current;
		if (t.flags & 128) return I(t, o), null;
		var s = !!(o & 2);
		if (s ? (o = o & 1 | 2, t.flags |= 128) : o &= 1, I(t, o), i === "backwards" && e !== null ? (sl(e), Fc(e, t, r, n), sl(e)) : Fc(e, t, r, n), r = j ? ea : 0, !s && e !== null && e.flags & 128) a: for (e = t.child; e !== null;) {
			if (e.tag === 13) e.memoizedState !== null && il(e, n, t);
			else if (e.tag === 19) il(e, n, t);
			else if (e.child !== null) {
				e.child.return = e, e = e.child;
				continue;
			}
			if (e === t) break a;
			for (; e.sibling === null;) {
				if (e.return === null || e.return === t) break a;
				e = e.return;
			}
			e.sibling.return = e.return, e = e.sibling;
		}
		switch (i) {
			case "backwards":
				n = al(t.child), n === null ? (i = t.child, t.child = null) : (i = n.sibling, n.sibling = null, sl(t)), ol(t, !0, i, null, a, r);
				break;
			case "unstable_legacy-backwards":
				for (n = null, i = t.child, t.child = null; i !== null;) {
					if (e = i.alternate, e !== null && Ho(e) === null) {
						t.child = i;
						break;
					}
					e = i.sibling, i.sibling = n, n = i, i = e;
				}
				ol(t, !0, n, null, a, r);
				break;
			case "together":
				ol(t, !1, null, null, void 0, r);
				break;
			case "independent":
				t.memoizedState = null;
				break;
			default: n = al(t.child), n === null ? (i = t.child, t.child = null) : (i = n.sibling, n.sibling = null), ol(t, !1, i, n, a, r);
		}
		return t.child;
	}
	function ll(e, t, n) {
		var r = t.pendingProps;
		return M(t, t.type, r.value), Fc(e, t, r.children, n), t.child;
	}
	function ul(e, t, n) {
		if (e !== null && (t.dependencies = e.dependencies), od |= t.lanes, (n & t.childLanes) === 0) {
			if (e !== null) {
				if (Oa(e, t, n, !1), (n & t.childLanes) === 0) return null;
			} else return null;
		}
		if (e !== null && t.child !== e.child) throw Error(i(153));
		if (t.child !== null) {
			for (e = t.child, n = Hi(e, e.pendingProps), t.child = n, n.return = t; e.sibling !== null;) e = e.sibling, n = n.sibling = Hi(e, e.pendingProps), n.return = t;
			n.sibling = null;
		}
		return t.child;
	}
	function dl(e, t) {
		return (e.lanes & t) !== 0 || (e = e.dependencies, !!(e !== null && ka(e)));
	}
	function fl(e, t, n) {
		switch (t.tag) {
			case 3:
				Ie(t, t.stateNode.containerInfo), M(t, N, e.memoizedState.cache), ya();
				break;
			case 27:
			case 5:
				Re(t);
				break;
			case 4:
				Ie(t, t.stateNode.containerInfo);
				break;
			case 10:
				M(t, t.type, t.memoizedProps.value);
				break;
			case 31:
				if (t.memoizedState !== null) return t.flags |= 128, zo(t), null;
				break;
			case 13:
				var r = t.memoizedState;
				if (r !== null) {
					if (r.dehydrated !== null) return Ro(t), t.flags |= 128, null;
					r = Oa(e, t, n, !1);
					var i = t.child.childLanes;
					return r || (n & i) !== 0 ? $c(e, t, n) : (Ro(t), e = ul(e, t, n), e === null ? null : e.sibling);
				}
				Ro(t);
				break;
			case 19:
				if (t.flags & 128) return cl(e, t, n);
				if (i = !!(e.flags & 128), r = (n & t.childLanes) !== 0, r ||= (Oa(e, t, n, !1), (n & t.childLanes) !== 0), i) {
					if (r) return cl(e, t, n);
					t.flags |= 128;
				}
				if (i = t.memoizedState, i !== null && (i.rendering = null, i.tail = null, i.lastEffect = null), I(t, F.current), r) break;
				return null;
			case 22: return t.lanes = 0, zc(e, t, n, t.pendingProps);
			case 24: M(t, N, e.memoizedState.cache);
		}
		return ul(e, t, n);
	}
	function pl(e, t, n) {
		if (e !== null) {
			if (e.memoizedProps !== t.pendingProps) Pc = !0;
			else {
				if (!dl(e, n) && !(t.flags & 128)) return Pc = !1, fl(e, t, n);
				Pc = !!(e.flags & 131072);
			}
		} else Pc = !1, j && t.flags & 1048576 && sa(t, ea, t.index);
		switch (t.lanes = 0, t.tag) {
			case 16:
				a: {
					var r = t.pendingProps;
					if (e = oo(t.elementType), t.type = e, typeof e == "function") Vi(e) ? (r = xc(e, r), t.tag = 1, t = Jc(null, t, e, r, n)) : (t.tag = 0, t = Kc(null, t, e, r, n));
					else {
						if (e != null) {
							var a = e.$$typeof;
							if (a === fe) {
								t.tag = 11, t = Ic(null, t, e, r, n);
								break a;
							}
							if (a === he) {
								t.tag = 14, t = Lc(null, t, e, r, n);
								break a;
							}
							if (a === de) {
								t.tag = 10, t.type = e, t = ll(null, t, n);
								break a;
							}
						}
						throw t = Te(e) || e, Error(i(306, t, ""));
					}
				}
				return t;
			case 0: return Kc(e, t, t.type, t.pendingProps, n);
			case 1: return r = t.type, a = xc(r, t.pendingProps), Jc(e, t, r, a, n);
			case 3:
				a: {
					if (Ie(t, t.stateNode.containerInfo), e === null) throw Error(i(387));
					r = t.pendingProps;
					var o = t.memoizedState;
					a = o.element, xo(e, t), Oo(t, r, null, n);
					var s = t.memoizedState;
					if (r = s.cache, M(t, N, r), r !== o.cache && Da(t, [N], n, !0), Do(), r = s.element, o.isDehydrated) {
						if (o = {
							element: r,
							isDehydrated: !1,
							cache: s.cache
						}, t.updateQueue.baseState = o, t.memoizedState = o, t.flags & 256) {
							t = Yc(e, t, r, n);
							break a;
						}
						if (r !== a) {
							a = Xi(Error(i(424)), t), xa(a), t = Yc(e, t, r, n);
							break a;
						}
						switch (e = t.stateNode.containerInfo, e.nodeType) {
							case 9:
								e = e.body;
								break;
							default: e = e.nodeName === "HTML" ? e.ownerDocument.body : e;
						}
						for (A = lm(e.firstChild), da = t, j = !0, fa = null, pa = !0, n = vo(t, null, r, n), t.child = n; n;) n.flags = n.flags & -3 | 134221824, n = n.sibling;
					} else {
						if (ya(), r === a) {
							t = ul(e, t, n);
							break a;
						}
						Fc(e, t, r, n);
					}
					t = t.child;
				}
				return t;
			case 26: return Gc(e, t), e === null ? (n = Nm(t.type, null, t.pendingProps, null)) ? t.memoizedState = n : j || (t.stateNode = fp(t.type, t.pendingProps, Pe.current, t)) : t.memoizedState = Nm(t.type, e.memoizedProps, t.pendingProps, e.memoizedState), null;
			case 27: return Re(t), e === null && j && (r = t.stateNode = hm(t.type, t.pendingProps, Pe.current), da = t, pa = !0, a = A, Sp(t.type) ? (um = a, A = lm(r.firstChild)) : A = a), Fc(e, t, t.pendingProps.children, n), Gc(e, t), e === null && (t.flags |= 4194304), t.child;
			case 5: return e === null && j && ((a = r = A) && (r = rm(r, t.type, t.pendingProps, pa), r === null ? a = !1 : (t.stateNode = r, da = t, A = lm(r.firstChild), pa = !1, a = !0)), a || ha(t)), Re(t), a = t.type, o = t.pendingProps, s = e === null ? null : e.memoizedProps, r = o.children, pp(a, o) ? r = null : s !== null && pp(a, s) && (t.flags |= 32), t.memoizedState !== null && (a = Qo(e, t, ts, null, null, n), sh._currentValue = a), Gc(e, t), Fc(e, t, r, n), t.child;
			case 6: return e === null && j && ((e = n = A) && (n = im(n, t.pendingProps, pa), n === null ? e = !1 : (t.stateNode = n, da = t, A = null, e = !0)), e || ha(t)), null;
			case 13: return $c(e, t, n);
			case 4: return Ie(t, t.stateNode.containerInfo), r = t.pendingProps, e === null ? t.child = _o(t, null, r, n) : Fc(e, t, r, n), t.child;
			case 11: return Ic(e, t, t.type, t.pendingProps, n);
			case 7: return r = t.pendingProps, Gc(e, t), Fc(e, t, r, n), t.child;
			case 8: return Fc(e, t, t.pendingProps.children, n), t.child;
			case 12: return Fc(e, t, t.pendingProps.children, n), t.child;
			case 10: return ll(e, t, n);
			case 9: return a = t.type._context, r = t.pendingProps.children, Aa(t), a = ja(a), r = r(a), t.flags |= 1, Fc(e, t, r, n), t.child;
			case 14: return Lc(e, t, t.type, t.pendingProps, n);
			case 15: return Rc(e, t, t.type, t.pendingProps, n);
			case 19: return cl(e, t, n);
			case 31: return Wc(e, t, n);
			case 22: return zc(e, t, n, t.pendingProps);
			case 24: return Aa(t), r = ja(N), e === null ? (a = Za(), a === null && (a = q, o = La(), a.pooledCache = o, o.refCount++, o !== null && (a.pooledCacheLanes |= n), a = o), t.memoizedState = {
				parent: r,
				cache: a
			}, bo(t), M(t, N, a)) : ((e.lanes & n) !== 0 && (xo(e, t), Oo(t, null, null, n), Do()), a = e.memoizedState, o = t.memoizedState, a.parent === r ? (r = o.cache, M(t, N, r), r !== a.cache && Da(t, [N], n, !0)) : (a = {
				parent: r,
				cache: r
			}, t.memoizedState = a, t.lanes === 0 && (t.memoizedState = t.updateQueue.baseState = a), M(t, N, r))), Fc(e, t, t.pendingProps.children, n), t.child;
			case 30: return t.stateNode === null && (t.stateNode = {
				autoName: null,
				paired: null,
				clones: null,
				ref: null
			}), r = t.pendingProps, r.name != null && r.name !== "auto" ? t.flags |= e === null ? 18882560 : 18874368 : j && ca(t), e !== null && e.memoizedProps.name !== r.name ? t.flags |= 4194816 : Gc(e, t), Fc(e, t, r.children, n), t.child;
			case 29: throw t.pendingProps;
		}
		throw Error(i(156, t.tag));
	}
	function ml(e) {
		e.flags |= 4;
	}
	function hl(e, t, n, r, i) {
		var a;
		if ((a = !!(e.mode & 32)) && (a = n === null ? Jm(t, r) : Jm(t, r) && (r.src !== n.src || r.srcSet !== n.srcSet)), a) {
			if (e.flags |= 16777216, (i & 335544128) === i) {
				if (e.stateNode.complete) e.flags |= 8192;
				else if (Ud()) e.flags |= 8192;
				else throw so = ro, to;
			}
		} else e.flags &= -16777217;
	}
	function gl(e, t) {
		if (t.type !== "stylesheet" || t.state.loading & 4) e.flags &= -16777217;
		else if (e.flags |= 16777216, !Ym(t)) {
			if (Ud()) e.flags |= 8192;
			else throw so = ro, to;
		}
	}
	function _l(e, t) {
		t !== null && (e.flags |= 4), e.flags & 16384 && (t = e.tag === 22 ? 536870912 : xt(), e.lanes |= t, ud |= t);
	}
	function vl(e, t) {
		if (!j) switch (e.tailMode) {
			case "visible": break;
			case "collapsed":
				for (var n = e.tail, r = null; n !== null;) n.alternate !== null && (r = n), n = n.sibling;
				r === null ? t || e.tail === null ? e.tail = null : e.tail.sibling = null : r.sibling = null;
				break;
			default:
				for (t = e.tail, n = null; t !== null;) t.alternate !== null && (n = t), t = t.sibling;
				n === null ? e.tail = null : n.sibling = null;
		}
	}
	function U(e) {
		var t = e.alternate !== null && e.alternate.child === e.child, n = 0, r = 0;
		if (t) for (var i = e.child; i !== null;) n |= i.lanes | i.childLanes, r |= i.subtreeFlags & 1206910976, r |= i.flags & 1206910976, i.return = e, i = i.sibling;
		else for (i = e.child; i !== null;) n |= i.lanes | i.childLanes, r |= i.subtreeFlags, r |= i.flags, i.return = e, i = i.sibling;
		return e.subtreeFlags |= r, e.childLanes = n, t;
	}
	function yl(e, t, n) {
		var r = t.pendingProps;
		switch (la(t), t.tag) {
			case 16:
			case 15:
			case 0:
			case 11:
			case 7:
			case 8:
			case 12:
			case 9:
			case 14: return U(t), null;
			case 1: return U(t), null;
			case 3: return n = t.stateNode, r = null, e !== null && (r = e.memoizedState.cache), t.memoizedState.cache !== r && (t.flags |= 2048), Ta(N), Le(), n.pendingContext && (n.context = n.pendingContext, n.pendingContext = null), (e === null || e.child === null) && (va(t) ? ml(t) : e === null || e.memoizedState.isDehydrated && !(t.flags & 256) || (t.flags |= 1024, ba())), U(t), null;
			case 26:
				var a = t.type, o = t.memoizedState;
				return e === null ? (ml(t), o === null ? (U(t), hl(t, a, null, r, n)) : (U(t), gl(t, o))) : o ? o === e.memoizedState ? (U(t), t.flags &= -16777217) : (ml(t), U(t), gl(t, o)) : (e = e.memoizedProps, e !== r && ml(t), U(t), hl(t, a, e, r, n)), null;
			case 27:
				if (ze(t), n = Pe.current, a = t.type, e !== null && t.stateNode != null) e.memoizedProps !== r && ml(t);
				else {
					if (!r) {
						if (t.stateNode === null) throw Error(i(166));
						return U(t), t.subtreeFlags &= -33554433, null;
					}
					e = Me.current, va(t) ? ga(t, e) : (e = hm(a, r, n), t.stateNode = e, ml(t));
				}
				return U(t), t.subtreeFlags &= -33554433, null;
			case 5:
				if (ze(t), a = t.type, e !== null && t.stateNode != null) e.memoizedProps !== r && ml(t);
				else {
					if (!r) {
						if (t.stateNode === null) throw Error(i(166));
						return U(t), t.subtreeFlags &= -33554433, null;
					}
					if (o = Me.current, va(t)) ga(t, o);
					else {
						var s = lp(Pe.current);
						switch (o) {
							case 1:
								o = s.createElementNS("http://www.w3.org/2000/svg", a);
								break;
							case 2:
								o = s.createElementNS("http://www.w3.org/1998/Math/MathML", a);
								break;
							default: switch (a) {
								case "svg":
									o = s.createElementNS("http://www.w3.org/2000/svg", a);
									break;
								case "math":
									o = s.createElementNS("http://www.w3.org/1998/Math/MathML", a);
									break;
								case "script":
									o = s.createElement("div"), o.innerHTML = "<script><\/script>", o = o.removeChild(o.firstChild);
									break;
								case "select":
									o = typeof r.is == "string" ? s.createElement("select", { is: r.is }) : s.createElement("select"), r.multiple ? o.multiple = !0 : r.size && (o.size = r.size);
									break;
								default: o = typeof r.is == "string" ? s.createElement(a, { is: r.is }) : s.createElement(a);
							}
						}
						o[Nt] = t, o[Pt] = r;
						a: for (s = t.child; s !== null;) {
							if (s.tag === 5 || s.tag === 6) o.appendChild(s.stateNode);
							else if (s.tag !== 4 && s.tag !== 27 && s.child !== null) {
								s.child.return = s, s = s.child;
								continue;
							}
							if (s === t) break a;
							for (; s.sibling === null;) {
								if (s.return === null || s.return === t) break a;
								s = s.return;
							}
							s.sibling.return = s.return, s = s.sibling;
						}
						t.stateNode = o;
						a: switch (np(o, a, r), a) {
							case "button":
							case "input":
							case "select":
							case "textarea":
								r = !!r.autoFocus;
								break a;
							case "img":
								r = !0;
								break a;
							default: r = !1;
						}
						r && ml(t);
					}
				}
				return U(t), t.subtreeFlags &= -33554433, hl(t, t.type, e === null ? null : e.memoizedProps, t.pendingProps, n), null;
			case 6:
				if (e && t.stateNode != null) e.memoizedProps !== r && ml(t);
				else {
					if (typeof r != "string" && t.stateNode === null) throw Error(i(166));
					if (e = Pe.current, va(t)) {
						if (e = t.stateNode, n = t.memoizedProps, r = null, a = da, a !== null) switch (a.tag) {
							case 27:
							case 5: r = a.memoizedProps;
						}
						e[Nt] = t, e = !!(e.nodeValue === n || r !== null && !0 === r.suppressHydrationWarning || ep(e.nodeValue, n)), e || ha(t, !0);
					} else e = lp(e).createTextNode(r), e[Nt] = t, t.stateNode = e;
				}
				return U(t), null;
			case 31:
				if (n = t.memoizedState, e === null || e.memoizedState !== null) {
					if (r = va(t), n !== null) {
						if (e === null) {
							if (!r) throw Error(i(318));
							if (e = t.memoizedState, e = e === null ? null : e.dehydrated, !e) throw Error(i(557));
							e[Nt] = t;
						} else ya(), !(t.flags & 128) && (t.memoizedState = null), t.flags |= 4;
						U(t), e = !1;
					} else n = ba(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = n), e = !0;
					if (!e) return t.flags & 256 ? (P(t), t) : (P(t), null);
					if (t.flags & 128) throw Error(i(558));
				}
				return U(t), null;
			case 13:
				if (r = t.memoizedState, e === null || e.memoizedState !== null && e.memoizedState.dehydrated !== null) {
					if (a = va(t), r !== null && r.dehydrated !== null) {
						if (e === null) {
							if (!a) throw Error(i(318));
							if (a = t.memoizedState, a = a === null ? null : a.dehydrated, !a) throw Error(i(317));
							a[Nt] = t;
						} else ya(), !(t.flags & 128) && (t.memoizedState = null), t.flags |= 4;
						U(t), a = !1;
					} else a = ba(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = a), a = !0;
					if (!a) return t.flags & 256 ? (P(t), t) : (P(t), null);
				}
				return P(t), t.flags & 128 ? (t.lanes = n, t) : (n = r !== null, e = e !== null && e.memoizedState !== null, n && (r = t.child, a = null, r.alternate !== null && r.alternate.memoizedState !== null && r.alternate.memoizedState.cachePool !== null && (a = r.alternate.memoizedState.cachePool.pool), o = null, r.memoizedState !== null && r.memoizedState.cachePool !== null && (o = r.memoizedState.cachePool.pool), o !== a && (r.flags |= 2048)), n !== e && n && (t.child.flags |= 8192), _l(t, t.updateQueue), U(t), null);
			case 4: return Le(), e === null && Wf(t.stateNode.containerInfo), t.flags |= 67108864, U(t), null;
			case 10: return Ta(t.type), U(t), null;
			case 19:
				if (L(t), r = t.memoizedState, r === null) return U(t), null;
				if (a = !!(t.flags & 128), o = r.rendering, o === null) {
					if (a) vl(r, !1);
					else {
						if (ad !== 0 || e !== null && e.flags & 128) for (e = t.child; e !== null;) {
							if (o = Ho(e), o !== null) {
								for (t.flags |= 128, vl(r, !1), e = o.updateQueue, t.updateQueue = e, _l(t, e), t.subtreeFlags = 0, e = n, n = t.child; n !== null;) Ui(n, e), n = n.sibling;
								return I(t, F.current & 1 | 2), j && oa(t, r.treeForkCount), t.child;
							}
							e = e.sibling;
						}
						r.tail !== null && T() > gd && (t.flags |= 128, a = !0, vl(r, !1), t.lanes = 4194304);
					}
				} else {
					if (!a) {
						if (e = Ho(o), e !== null) {
							if (t.flags |= 128, a = !0, e = e.updateQueue, t.updateQueue = e, _l(t, e), vl(r, !0), r.tail === null && r.tailMode !== "collapsed" && r.tailMode !== "visible" && !o.alternate && !j) return U(t), null;
						} else 2 * T() - r.renderingStartTime > gd && n !== 536870912 && (t.flags |= 128, a = !0, vl(r, !1), t.lanes = 4194304);
					}
					r.isBackwards ? (o.sibling = t.child, t.child = o) : (e = r.last, e === null ? t.child = o : e.sibling = o, r.last = o);
				}
				if (r.tail !== null) {
					e = r.tail;
					a: {
						for (n = e; n !== null;) {
							if (n.alternate !== null) {
								n = !1;
								break a;
							}
							n = n.sibling;
						}
						n = !0;
					}
					return r.rendering = e, r.tail = e.sibling, r.renderingStartTime = T(), e.sibling = null, o = F.current, o = a ? o & 1 | 2 : o & 1, r.tailMode === "visible" || r.tailMode === "collapsed" || !n || j ? I(t, o) : (n = o, w(Io, t), w(F, n), Lo === null && (Lo = t)), j && oa(t, r.treeForkCount), e;
				}
				return U(t), null;
			case 22:
			case 23: return P(t), Fo(), r = t.memoizedState !== null, e === null ? r && (t.flags |= 8192) : e.memoizedState !== null !== r && (t.flags |= 8192), r ? n & 536870912 && !(t.flags & 128) && (U(t), t.subtreeFlags & 6 && (t.flags |= 8192)) : U(t), n = t.updateQueue, n !== null && _l(t, n.retryQueue), n = null, e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (n = e.memoizedState.cachePool.pool), r = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (r = t.memoizedState.cachePool.pool), r !== n && (t.flags |= 2048), e !== null && je(Xa), null;
			case 24: return n = null, e !== null && (n = e.memoizedState.cache), t.memoizedState.cache !== n && (t.flags |= 2048), Ta(N), U(t), null;
			case 25: return null;
			case 30: return t.flags |= 33554432, U(t), null;
		}
		throw Error(i(156, t.tag));
	}
	function bl(e, t) {
		switch (la(t), t.tag) {
			case 1: return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
			case 3: return Ta(N), Le(), e = t.flags, e & 65536 && !(e & 128) ? (t.flags = e & -65537 | 128, t) : null;
			case 26:
			case 27:
			case 5: return ze(t), null;
			case 31:
				if (t.memoizedState !== null) {
					if (P(t), t.alternate === null) throw Error(i(340));
					ya();
				}
				return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
			case 13:
				if (P(t), e = t.memoizedState, e !== null && e.dehydrated !== null) {
					if (t.alternate === null) throw Error(i(340));
					ya();
				}
				return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
			case 19: return L(t), e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, e = t.memoizedState, e !== null && (e.rendering = null, e.tail = null), t.flags |= 4, t) : null;
			case 4: return Le(), null;
			case 10: return Ta(t.type), null;
			case 22:
			case 23: return P(t), Fo(), e !== null && je(Xa), e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
			case 24: return Ta(N), null;
			case 25: return null;
			default: return null;
		}
	}
	function xl(e, t) {
		switch (la(t), t.tag) {
			case 3:
				Ta(N), Le();
				break;
			case 26:
			case 27:
			case 5:
				ze(t);
				break;
			case 4:
				Le();
				break;
			case 31:
				t.memoizedState !== null && P(t);
				break;
			case 13:
				P(t);
				break;
			case 19:
				L(t);
				break;
			case 10:
				Ta(t.type);
				break;
			case 22:
			case 23:
				P(t), Fo(), e !== null && je(Xa);
				break;
			case 24: Ta(N);
		}
	}
	function Sl(e, t) {
		try {
			var n = t.updateQueue, r = n === null ? null : n.lastEffect;
			if (r !== null) {
				var i = r.next;
				n = i;
				do {
					if ((n.tag & e) === e) {
						r = void 0;
						var a = n.create, o = n.inst;
						r = a(), o.destroy = r;
					}
					n = n.next;
				} while (n !== i);
			}
		} catch (e) {
			Z(t, t.return, e);
		}
	}
	function Cl(e, t, n) {
		try {
			var r = t.updateQueue, i = r === null ? null : r.lastEffect;
			if (i !== null) {
				var a = i.next;
				r = a;
				do {
					if ((r.tag & e) === e) {
						var o = r.inst, s = o.destroy;
						if (s !== void 0) {
							o.destroy = void 0, i = t;
							var c = n, l = s;
							try {
								l();
							} catch (e) {
								Z(i, c, e);
							}
						}
					}
					r = r.next;
				} while (r !== a);
			}
		} catch (e) {
			Z(t, t.return, e);
		}
	}
	function wl(e) {
		var t = e.updateQueue;
		if (t !== null) {
			var n = e.stateNode;
			try {
				Ao(t, n);
			} catch (t) {
				Z(e, e.return, t);
			}
		}
	}
	function Tl(e, t, n) {
		n.props = xc(e.type, e.memoizedProps), n.state = e.memoizedState;
		try {
			n.componentWillUnmount();
		} catch (n) {
			Z(e, t, n);
		}
	}
	function El(e, t) {
		try {
			var n = e.ref;
			if (n !== null) {
				switch (e.tag) {
					case 26:
					case 27:
					case 5:
						var r = e.stateNode;
						break;
					case 30:
						var i = e.stateNode, a = Ti(e.memoizedProps, i);
						(i.ref === null || i.ref.name !== a) && (i.ref = Pp(a)), r = i.ref;
						break;
					case 7:
						if (e.stateNode === null) {
							var o = new Fp(e);
							p(e.child, !1, Qp, o, void 0, void 0), e.stateNode = o;
						}
						r = e.stateNode;
						break;
					default: r = e.stateNode;
				}
				typeof n == "function" ? e.refCleanup = n(r) : n.current = r;
			}
		} catch (n) {
			Z(e, t, n);
		}
	}
	function Dl(e, t) {
		var n = e.ref, r = e.refCleanup;
		if (n !== null) {
			if (typeof r == "function") try {
				r();
			} catch (n) {
				Z(e, t, n);
			} finally {
				e.refCleanup = null, e = e.alternate, e != null && (e.refCleanup = null);
			}
			else if (typeof n == "function") try {
				n(null);
			} catch (n) {
				Z(e, t, n);
			}
			else n.current = null;
		}
	}
	function Ol(e, t) {
		if ((e.tag === 5 || e.tag === 27 || e.tag === 6) && e.alternate === null && t !== null) for (var n = 0; n < t.length; n++) em(e.stateNode, t[n]);
	}
	function kl(e) {
		for (var t = e.return; t !== null && (Ml(t) && em(e.stateNode, t.stateNode), !jl(t));) t = t.return;
	}
	function Al(e) {
		for (var t = e.return; t !== null && (Ml(t) && tm(e.stateNode, t.stateNode), !jl(t));) t = t.return;
	}
	function jl(e) {
		return e.tag === 5 || e.tag === 3 || e.tag === 27;
	}
	function Ml(e) {
		return e && e.tag === 7 && e.stateNode !== null;
	}
	function Nl(e) {
		var t = e.type, n = e.memoizedProps, r = e.stateNode;
		try {
			a: switch (t) {
				case "button":
				case "input":
				case "select":
				case "textarea":
					n.autoFocus && r.focus();
					break a;
				case "img": n.src ? r.src = n.src : n.srcSet && (r.srcset = n.srcSet);
			}
		} catch (t) {
			Z(e, e.return, t);
		}
	}
	function Pl(e, t, n) {
		try {
			var r = e.stateNode;
			ip(r, e.type, n, t), r[Pt] = t;
		} catch (t) {
			Z(e, e.return, t);
		}
	}
	function Fl(e) {
		return e.tag === 5 || e.tag === 3 || e.tag === 26 || e.tag === 27 && Sp(e.type) || e.tag === 4;
	}
	function Il(e) {
		a: for (;;) {
			for (; e.sibling === null;) {
				if (e.return === null || Fl(e.return)) return null;
				e = e.return;
			}
			for (e.sibling.return = e.return, e = e.sibling; e.tag !== 5 && e.tag !== 6 && e.tag !== 18;) {
				if (e.tag === 27 && Sp(e.type) || e.flags & 2 || e.child === null || e.tag === 4) continue a;
				e.child.return = e, e = e.child;
			}
			if (!(e.flags & 2)) return e.stateNode;
		}
	}
	function Ll(e, t, n, r) {
		var i = e.tag;
		if (i === 5 || i === 6) i = e.stateNode, t ? (n.nodeType === 9 ? n.body : n.nodeName === "HTML" ? n.ownerDocument.body : n).insertBefore(i, t) : (t = n.nodeType === 9 ? n.body : n.nodeName === "HTML" ? n.ownerDocument.body : n, t.appendChild(i), n = n._reactRootContainer, n != null || t.onclick !== null || (t.onclick = kn)), Ol(e, r), E = !0;
		else if (i !== 4 && (i === 27 && (Ol(e, r), r = null, Sp(e.type) && (n = e.stateNode, t = null)), e = e.child, e !== null)) for (Ll(e, t, n, r), e = e.sibling; e !== null;) Ll(e, t, n, r), e = e.sibling;
	}
	function Rl(e, t, n, r) {
		var i = e.tag;
		if (i === 5 || i === 6) i = e.stateNode, t ? n.insertBefore(i, t) : n.appendChild(i), Ol(e, r), E = !0;
		else if (i !== 4 && (i === 27 && (Ol(e, r), r = null, Sp(e.type) && (n = e.stateNode)), e = e.child, e !== null)) for (Rl(e, t, n, r), e = e.sibling; e !== null;) Rl(e, t, n, r), e = e.sibling;
	}
	function zl(e) {
		var t = e.stateNode, n = e.memoizedProps;
		try {
			for (var r = e.type, i = t.attributes; i.length;) t.removeAttributeNode(i[0]);
			np(t, r, n), t[Nt] = e, t[Pt] = n;
		} catch (t) {
			Z(e, e.return, t);
		}
	}
	var Bl = !1, Vl = null;
	function Hl(e) {
		(e.tag === 30 || e.subtreeFlags & 33554432) && (Bl = !0);
	}
	var Ul = null;
	function Wl() {
		var e = Ul;
		return Ul = null, e;
	}
	var Gl = 0;
	function Kl(e, t, n, r, i) {
		return Gl = 0, ql(e.child, t, n, r, i);
	}
	function ql(e, t, n, r, i) {
		for (var a = !1; e !== null;) {
			if (e.tag === 5) {
				var o = e.stateNode;
				if (r !== null) {
					var s = Op(o);
					r.push(s), s.view && (a = !0);
				} else a || Op(o).view && (a = !0);
				Bl = !0, Tp(o, Gl === 0 ? t : t + "_" + Gl, n), Gl++;
			} else e.tag === 22 && e.memoizedState !== null || e.tag === 30 && i || ql(e.child, t, n, r, i) && (a = !0);
			e = e.sibling;
		}
		return a;
	}
	function Jl(e, t) {
		for (; e !== null;) e.tag === 5 ? Ep(e.stateNode, e.memoizedProps) : e.tag === 22 && e.memoizedState !== null || e.tag === 30 && t || Jl(e.child, t), e = e.sibling;
	}
	function Yl(e) {
		if (e.subtreeFlags & 18874368) for (e = e.child; e !== null;) {
			if ((e.tag !== 22 || e.memoizedState === null) && (Yl(e), e.tag === 30 && e.flags & 18874368 && e.stateNode.paired)) {
				var t = e.memoizedProps;
				if (t.name == null || t.name === "auto") throw Error(i(544));
				var n = t.name;
				t = Di(t.default, t.share), t !== "none" && (Kl(e, n, t, null, !1) || Jl(e.child, !1));
			}
			e = e.sibling;
		}
	}
	function Xl(e, t) {
		if (e.tag === 30) {
			var n = e.stateNode, r = e.memoizedProps, i = Ti(r, n), a = Di(r.default, n.paired ? r.share : r.enter);
			a === "none" ? Yl(e) : Kl(e, i, a, null, !1) ? (Yl(e), n.paired || t || Nd(e, r.onEnter)) : Jl(e.child, !1);
		} else if (e.subtreeFlags & 33554432) for (e = e.child; e !== null;) Xl(e, t), e = e.sibling;
		else Yl(e);
	}
	function Zl(e) {
		if (Vl !== null && Vl.size !== 0) {
			var t = Vl;
			if (e.subtreeFlags & 18874368) for (e = e.child; e !== null;) {
				if (e.tag !== 22 || e.memoizedState === null) {
					if (e.tag === 30 && e.flags & 18874368) {
						var n = e.memoizedProps, r = n.name;
						if (r != null && r !== "auto") {
							var i = t.get(r);
							if (i !== void 0) {
								var a = Di(n.default, n.share);
								if (a !== "none" && (Kl(e, r, a, null, !1) ? (a = e.stateNode, i.paired = a, a.paired = i, Nd(e, n.onShare)) : Jl(e.child, !1)), t.delete(r), t.size === 0) break;
							}
						}
					}
					Zl(e);
				}
				e = e.sibling;
			}
		}
	}
	function Ql(e) {
		if (e.tag === 30) {
			var t = e.memoizedProps, n = Ti(t, e.stateNode), r = Vl === null ? void 0 : Vl.get(n), i = Di(t.default, r === void 0 ? t.exit : t.share);
			i !== "none" && (Kl(e, n, i, null, !1) ? r === void 0 ? Nd(e, t.onExit) : (i = e.stateNode, r.paired = i, i.paired = r, Vl.delete(n), Nd(e, t.onShare)) : Jl(e.child, !1)), Vl !== null && Zl(e);
		} else if (e.subtreeFlags & 33554432) for (e = e.child; e !== null;) Ql(e), e = e.sibling;
		else Vl !== null && Zl(e);
	}
	function $l(e) {
		for (e = e.child; e !== null;) {
			if (e.tag === 30) {
				var t = e.memoizedProps, n = Ti(t, e.stateNode);
				t = Di(t.default, t.update), e.flags &= -5, t !== "none" && Kl(e, n, t, e.memoizedState = [], !1);
			} else e.subtreeFlags & 33554432 && $l(e);
			e = e.sibling;
		}
	}
	function eu(e) {
		if (e.subtreeFlags & 18874368) for (e = e.child; e !== null;) {
			if (e.tag !== 22 || e.memoizedState === null) {
				if (e.tag === 30 && e.flags & 18874368) {
					var t = e.stateNode;
					t.paired !== null && (t.paired = null, Jl(e.child, !1));
				}
				eu(e);
			}
			e = e.sibling;
		}
	}
	function tu(e) {
		if (e.tag === 30) e.stateNode.paired = null, Jl(e.child, !1), eu(e);
		else if (e.subtreeFlags & 33554432) for (e = e.child; e !== null;) tu(e), e = e.sibling;
		else eu(e);
	}
	function nu(e) {
		for (e = e.child; e !== null;) e.tag === 30 ? Jl(e.child, !1) : e.subtreeFlags & 33554432 && nu(e), e = e.sibling;
	}
	function ru(e, t, n, r, i, a, o) {
		for (var s = !1; t !== null;) {
			if (t.tag === 5) {
				var c = t.stateNode;
				if (a !== null && Gl < a.length) {
					var l = a[Gl], u = Op(c);
					(l.view || u.view) && (s = !0);
					var d;
					if (d = !(e.flags & 4)) {
						if (u.clip) d = !0;
						else {
							d = l.rect;
							var f = u.rect;
							d = d.y !== f.y || d.x !== f.x || d.height !== f.height || d.width !== f.width;
						}
					}
					d && (e.flags |= 4), u.abs ? u = !l.abs : (l = l.rect, u = u.rect, u = l.height !== u.height || l.width !== u.width), u && (e.flags |= 32);
				} else e.flags |= 32;
				e.flags & 4 && Tp(c, Gl === 0 ? n : n + "_" + Gl, i), s && e.flags & 4 || (Ul === null && (Ul = []), Ul.push(c, Gl === 0 ? r : r + "_" + Gl, t.memoizedProps)), Gl++;
			} else (t.tag !== 22 || t.memoizedState === null) && (t.tag === 30 && o ? e.flags |= t.flags & 32 : ru(e, t.child, n, r, i, a, o) && (s = !0));
			t = t.sibling;
		}
		return s;
	}
	function iu(e, t) {
		for (e = e.child; e !== null;) {
			if (e.tag === 30) {
				var n = e.memoizedProps, r = e.stateNode, i = Ti(n, r), a = Di(n.default, n.update);
				if (t) {
					r = r.clones;
					var o = r === null ? null : r.map(kp);
				} else o = e.memoizedState, e.memoizedState = null;
				r = e;
				var s = e.child;
				Gl = 0, i = ru(r, s, i, i, a, o, !1), e.flags & 4 && i && (t || Nd(e, n.onUpdate));
			} else e.subtreeFlags & 33554432 && iu(e, t);
			e = e.sibling;
		}
	}
	var au = !1, W = !1, ou = !1, su = !1, cu = typeof WeakSet == "function" ? WeakSet : Set, lu = null, uu = !1, du = !1, fu = !1, pu = !1;
	function mu(e, t, n) {
		if (e = e.containerInfo, sp = gh, e = ti(e), ni(e)) {
			if ("selectionStart" in e) var r = {
				start: e.selectionStart,
				end: e.selectionEnd
			};
			else a: {
				r = (r = e.ownerDocument) && r.defaultView || window;
				var i = r.getSelection && r.getSelection();
				if (i && i.rangeCount !== 0) {
					r = i.anchorNode;
					var a = i.anchorOffset, o = i.focusNode;
					i = i.focusOffset;
					try {
						r.nodeType, o.nodeType;
					} catch {
						r = null;
						break a;
					}
					var s = 0, c = -1, l = -1, u = 0, d = 0, f = e, p = null;
					b: for (;;) {
						for (var m; f !== r || a !== 0 && f.nodeType !== 3 || (c = s + a), f !== o || i !== 0 && f.nodeType !== 3 || (l = s + i), f.nodeType === 3 && (s += f.nodeValue.length), (m = f.firstChild) !== null;) p = f, f = m;
						for (;;) {
							if (f === e) break b;
							if (p === r && ++u === a && (c = s), p === o && ++d === i && (l = s), (m = f.nextSibling) !== null) break;
							f = p, p = f.parentNode;
						}
						f = m;
					}
					r = c === -1 || l === -1 ? null : {
						start: c,
						end: l
					};
				} else r = null;
			}
			r ||= {
				start: 0,
				end: 0
			};
		} else r = null;
		for (cp = {
			focusedElem: e,
			selectionRange: r
		}, gh = !1, n = (n & 335544064) === n, lu = t, t = n ? 9270 : 1024; lu !== null;) {
			if (e = lu, n && (r = e.deletions, r !== null)) for (a = 0; a < r.length; a++) n && Ql(r[a]);
			if (e.alternate === null && e.flags & 2) n && Hl(e), hu(n);
			else {
				if (e.tag === 22) {
					if (r = e.alternate, e.memoizedState !== null) {
						r !== null && r.memoizedState === null && n && Ql(r), hu(n);
						continue;
					}
					if (r !== null && r.memoizedState !== null) {
						n && Hl(e), hu(n);
						continue;
					}
				}
				r = e.child, (e.subtreeFlags & t) !== 0 && r !== null ? (r.return = e, lu = r) : (n && $l(e), hu(n));
			}
		}
		Vl = null;
	}
	function hu(e) {
		for (; lu !== null;) {
			var t = lu, n = e, r = t.alternate, a = t.flags;
			switch (t.tag) {
				case 0:
				case 11:
				case 15: break;
				case 1:
					if (a & 1024 && r !== null) {
						n = void 0, a = r.memoizedProps, r = r.memoizedState;
						var o = t.stateNode;
						try {
							var s = xc(t.type, a);
							n = o.getSnapshotBeforeUpdate(s, r), o.__reactInternalSnapshotBeforeUpdate = n;
						} catch (e) {
							Z(t, t.return, e);
						}
					}
					break;
				case 3:
					if (a & 1024) {
						if (r = t.stateNode.containerInfo, n = r.nodeType, n === 9) nm(r);
						else if (n === 1) switch (r.nodeName) {
							case "HEAD":
							case "HTML":
							case "BODY":
								nm(r);
								break;
							default: r.textContent = "";
						}
					}
					break;
				case 5:
				case 26:
				case 27:
				case 6:
				case 4:
				case 17: break;
				case 30:
					n && r !== null && (n = Ti(r.memoizedProps, r.stateNode), a = t.memoizedProps, a = Di(a.default, a.update), a !== "none" && Kl(r, n, a, r.memoizedState = [], !0));
					break;
				default: if (a & 1024) throw Error(i(163));
			}
			if (r = t.sibling, r !== null) {
				r.return = t.return, lu = r;
				break;
			}
			lu = t.return;
		}
	}
	function gu(e, t, n) {
		var r = n.flags;
		switch (n.tag) {
			case 0:
			case 11:
			case 15:
				Fu(e, n), r & 4 && Sl(5, n);
				break;
			case 1:
				if (Fu(e, n), r & 4) {
					if (e = n.stateNode, t === null) try {
						e.componentDidMount();
					} catch (e) {
						Z(n, n.return, e);
					}
					else {
						var i = xc(n.type, t.memoizedProps);
						t = t.memoizedState;
						try {
							e.componentDidUpdate(i, t, e.__reactInternalSnapshotBeforeUpdate);
						} catch (e) {
							Z(n, n.return, e);
						}
					}
				}
				r & 64 && wl(n), r & 512 && El(n, n.return);
				break;
			case 3:
				if (Fu(e, n), r & 64 && (e = n.updateQueue, e !== null)) {
					if (t = null, n.child !== null) switch (n.child.tag) {
						case 27:
						case 5:
							t = n.child.stateNode;
							break;
						case 1: t = n.child.stateNode;
					}
					try {
						Ao(e, t);
					} catch (e) {
						Z(n, n.return, e);
					}
				}
				break;
			case 27: t === null && r & 4 && zl(n);
			case 26:
			case 5:
				Fu(e, n), t === null && r & 4 && Nl(n), r & 512 && El(n, n.return);
				break;
			case 12:
				Fu(e, n);
				break;
			case 31:
				Fu(e, n), r & 4 && wu(e, n);
				break;
			case 13:
				Fu(e, n), r & 4 && Tu(e, n), r & 64 && (e = n.memoizedState, e !== null && (e = e.dehydrated, e !== null && (n = _f.bind(null, n), cm(e, n))));
				break;
			case 22:
				if (r = n.memoizedState !== null || au, !r) {
					var a = t !== null && t.memoizedState !== null || W;
					t = au, i = W, au = r, (W = a) && !i ? (r = 2, n.subtreeFlags & 8772 && (r |= 1), Lu(e, n, r)) : Fu(e, n), au = t, W = i;
				}
				break;
			case 30:
				Fu(e, n), r & 512 && El(n, n.return);
				break;
			case 7: r & 512 && El(n, n.return);
			default: Fu(e, n);
		}
	}
	function _u(e, t) {
		for (e = e.child; e !== null;) vu(e, t), e = e.sibling;
	}
	function vu(e, t) {
		switch (e.tag) {
			case 5:
			case 26:
				try {
					var n = e.stateNode;
					if (t) {
						var r = n.style;
						typeof r.setProperty == "function" ? r.setProperty("display", "none", "important") : r.display = "none";
					} else {
						var i = e.stateNode, a = e.memoizedProps.style, o = a != null && a.hasOwnProperty("display") ? a.display : null;
						i.style.display = o == null || typeof o == "boolean" ? "" : ("" + o).trim();
					}
				} catch (t) {
					Z(e, e.return, t);
				}
				yu(e, t);
				break;
			case 6:
				try {
					e.stateNode.nodeValue = t ? "" : e.memoizedProps, E = !0;
				} catch (t) {
					Z(e, e.return, t);
				}
				break;
			case 18:
				try {
					var s = e.stateNode;
					t ? wp(s, !0) : wp(e.stateNode, !1);
				} catch (t) {
					Z(e, e.return, t);
				}
				break;
			case 22:
			case 23:
				e.memoizedState === null && _u(e, t);
				break;
			default: _u(e, t);
		}
	}
	function yu(e, t) {
		if (e.subtreeFlags & 67108864) for (e = e.child; e !== null;) {
			a: {
				var n = e, r = t;
				switch (n.tag) {
					case 4:
						vu(n, r);
						break a;
					case 22:
						n.memoizedState === null && yu(n, r);
						break a;
					default: yu(n, r);
				}
			}
			e = e.sibling;
		}
	}
	function bu(e) {
		var t = e.alternate;
		t !== null && (e.alternate = null, bu(t)), e.child = null, e.deletions = null, e.sibling = null, e.tag === 5 && (t = e.stateNode, t !== null && Ht(t)), e.stateNode = null, e.return = null, e.dependencies = null, e.memoizedProps = null, e.memoizedState = null, e.pendingProps = null, e.stateNode = null, e.updateQueue = null;
	}
	var G = null, xu = !1;
	function Su(e, t, n) {
		for (n = n.child; n !== null;) Cu(e, t, n), n = n.sibling;
	}
	function Cu(e, t, n) {
		if (st && typeof st.onCommitFiberUnmount == "function") try {
			st.onCommitFiberUnmount(ot, n);
		} catch {}
		switch (n.tag) {
			case 26:
				W || Dl(n, t), Su(e, t, n), n.memoizedState ? n.memoizedState.count-- : n.stateNode && !W && (n = n.stateNode, n.parentNode.removeChild(n));
				break;
			case 27:
				W || Dl(n, t), Al(n);
				var r = G, i = xu;
				Sp(n.type) && (G = n.stateNode, xu = !1), Su(e, t, n), gm(n.stateNode, n.type, n.memoizedProps), G = r, xu = i;
				break;
			case 5: W || Dl(n, t), Al(n);
			case 6:
				if (n.tag === 6 && Al(n), r = G, i = xu, G = null, Su(e, t, n), G = r, xu = i, G !== null) {
					if (xu) try {
						(G.nodeType === 9 ? G.body : G.nodeName === "HTML" ? G.ownerDocument.body : G).removeChild(n.stateNode), E = !0;
					} catch (e) {
						Z(n, t, e);
					}
					else try {
						G.removeChild(n.stateNode), E = !0;
					} catch (e) {
						Z(n, t, e);
					}
				}
				break;
			case 18:
				G !== null && (xu ? (e = G, Cp(e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e, n.stateNode), Hh(e)) : Cp(G, n.stateNode));
				break;
			case 4:
				r = G, i = xu, G = n.stateNode.containerInfo, xu = !0, Su(e, t, n), G = r, xu = i;
				break;
			case 0:
			case 11:
			case 14:
			case 15:
				Cl(2, n, t), W || Cl(4, n, t), Su(e, t, n);
				break;
			case 1:
				W || (Dl(n, t), r = n.stateNode, typeof r.componentWillUnmount == "function" && Tl(n, t, r)), Su(e, t, n);
				break;
			case 21:
				Su(e, t, n);
				break;
			case 22:
				W = (r = W) || n.memoizedState !== null, Su(e, t, n), W = r;
				break;
			case 30:
				Dl(n, t), Su(e, t, n);
				break;
			case 7:
				W || Dl(n, t), Su(e, t, n);
				break;
			default: Su(e, t, n);
		}
	}
	function wu(e, t) {
		if (t.memoizedState === null && (e = t.alternate, e !== null && (e = e.memoizedState, e !== null))) {
			e = e.dehydrated;
			try {
				Hh(e);
			} catch (e) {
				Z(t, t.return, e);
			}
		}
	}
	function Tu(e, t) {
		if (t.memoizedState === null && (e = t.alternate, e !== null && (e = e.memoizedState, e !== null && (e = e.dehydrated, e !== null)))) try {
			Hh(e);
		} catch (e) {
			Z(t, t.return, e);
		}
	}
	function Eu(e) {
		switch (e.tag) {
			case 31:
			case 13:
			case 19:
				var t = e.stateNode;
				return t === null && (t = e.stateNode = new cu()), t;
			case 22: return e = e.stateNode, t = e._retryCache, t === null && (t = e._retryCache = new cu()), t;
			default: throw Error(i(435, e.tag));
		}
	}
	function Du(e, t) {
		var n = Eu(e);
		t.forEach(function(t) {
			if (!n.has(t)) {
				n.add(t);
				var r = vf.bind(null, e, t);
				t.then(r, r);
			}
		});
	}
	function Ou(e, t, n) {
		var r = t.deletions;
		if (r !== null) for (var a = 0; a < r.length; a++) {
			var o = r[a], s = e, c = t, l = c;
			a: for (; l !== null;) {
				switch (l.tag) {
					case 27:
						if (Sp(l.type)) {
							G = l.stateNode, xu = !1;
							break a;
						}
						break;
					case 5:
						G = l.stateNode, xu = !1;
						break a;
					case 3:
					case 4:
						G = l.stateNode.containerInfo, xu = !0;
						break a;
				}
				l = l.return;
			}
			if (G === null) throw Error(i(160));
			Cu(s, c, o), G = null, xu = !1, s = o.alternate, s !== null && (s.return = null), o.return = null;
		}
		if (t.subtreeFlags & 13886) for (t = t.child; t !== null;) Au(t, e, n), t = t.sibling;
	}
	var ku = null;
	function Au(e, t, n) {
		var r = e.alternate, a = e.flags;
		switch (e.tag) {
			case 0:
			case 11:
			case 14:
			case 15:
				if (a & 4 && (r = e.updateQueue, r = r === null ? null : r.events, r !== null)) for (var o = 0; o < r.length; o++) {
					var s = r[o];
					s.ref.impl = s.nextImpl;
				}
				Ou(t, e, n), ju(e), a & 4 && (Cl(3, e, e.return), Sl(3, e), Cl(5, e, e.return));
				break;
			case 1:
				Ou(t, e, n), ju(e), a & 512 && (W || r === null || Dl(r, r.return)), a & 64 && au && (e = e.updateQueue, e !== null && (t = e.callbacks, t !== null && (n = e.shared.hiddenCallbacks, e.shared.hiddenCallbacks = n === null ? t : n.concat(t))));
				break;
			case 26:
				if (o = ku, Ou(t, e, n), ju(e), a & 512 && (W || r === null || Dl(r, r.return)), a & 4) {
					if (a = r === null ? null : r.memoizedState, n = e.memoizedState, r === null) {
						if (n === null) {
							if (e.stateNode === null) {
								if (au) e.stateNode = fp(e.type, e.memoizedProps, t.containerInfo, e);
								else {
									a: {
										t = e.type, n = e.memoizedProps, a = o.ownerDocument || o;
										b: switch (t) {
											case "title":
												r = a.getElementsByTagName("title")[0], (!r || r[Bt] || r[Nt] || r.namespaceURI === "http://www.w3.org/2000/svg" || r.hasAttribute("itemprop")) && (r = a.createElement(t), a.head.insertBefore(r, a.querySelector("head > title"))), np(r, t, n), r[Nt] = e, qt(r), t = r;
												break a;
											case "link":
												if (o = Gm("link", "href", a).get(t + (n.href || ""))) {
													for (s = 0; s < o.length; s++) if (r = o[s], r.getAttribute("href") === (n.href == null || n.href === "" ? null : n.href) && r.getAttribute("rel") === (n.rel == null ? null : n.rel) && r.getAttribute("title") === (n.title == null ? null : n.title) && r.getAttribute("crossorigin") === (n.crossOrigin == null ? null : n.crossOrigin)) {
														o.splice(s, 1);
														break b;
													}
												}
												r = a.createElement(t), np(r, t, n), a.head.appendChild(r);
												break;
											case "meta":
												if (o = Gm("meta", "content", a).get(t + (n.content || ""))) {
													for (s = 0; s < o.length; s++) if (r = o[s], r.getAttribute("content") === (n.content == null ? null : "" + n.content) && r.getAttribute("name") === (n.name == null ? null : n.name) && r.getAttribute("property") === (n.property == null ? null : n.property) && r.getAttribute("http-equiv") === (n.httpEquiv == null ? null : n.httpEquiv) && r.getAttribute("charset") === (n.charSet == null ? null : n.charSet)) {
														o.splice(s, 1);
														break b;
													}
												}
												r = a.createElement(t), np(r, t, n), a.head.appendChild(r);
												break;
											default: throw Error(i(468, t));
										}
										r[Nt] = e, qt(r), t = r;
									}
									e.stateNode = t;
								}
							} else au || Km(o, e.type, e.stateNode);
						} else e.stateNode = Bm(o, n, e.memoizedProps);
					} else a === n ? n === null && e.stateNode !== null && Pl(e, e.memoizedProps, r.memoizedProps) : (a === null ? (t = r.stateNode, t === null || W || t.parentNode.removeChild(t)) : a.count--, n === null ? au || Km(o, e.type, e.stateNode) : Bm(o, n, e.memoizedProps));
				}
				break;
			case 27:
				Ou(t, e, n), ju(e), a & 512 && (W || r === null || Dl(r, r.return)), r !== null && a & 4 && Pl(e, e.memoizedProps, r.memoizedProps);
				break;
			case 5:
				if (o = ou, ou = !1, Ou(t, e, n), ou = o, ju(e), a & 512 && (W || r === null || Dl(r, r.return)), e.flags & 32) {
					t = e.stateNode;
					try {
						xn(t, ""), E = !0;
					} catch (t) {
						Z(e, e.return, t);
					}
				}
				a & 4 && e.stateNode != null && (t = e.memoizedProps, Pl(e, t, r === null ? t : r.memoizedProps)), a & 1024 && (su = !0);
				break;
			case 6:
				if (Ou(t, e, n), ju(e), a & 4) {
					if (e.stateNode === null) throw Error(i(162));
					t = e.memoizedProps, n = e.stateNode;
					try {
						n.nodeValue = t, E = !0;
					} catch (t) {
						Z(e, e.return, t);
					}
				}
				break;
			case 3:
				if (E = !1, Wm = null, o = ku, ku = bm(t.containerInfo), Ou(t, e, n), ku = o, ju(e), a & 4 && r !== null && r.memoizedState.isDehydrated) try {
					Hh(t.containerInfo);
				} catch (t) {
					Z(e, e.return, t);
				}
				su && (su = !1, Mu(e)), E = !1;
				break;
			case 4:
				a = ou, ou = au, r = rn(), o = ku, ku = bm(e.stateNode.containerInfo), Ou(t, e, n), ju(e), ku = o, E && du && (fu = !0), E = r, ou = a;
				break;
			case 12:
				Ou(t, e, n), ju(e);
				break;
			case 31:
				Ou(t, e, n), ju(e), a & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, Du(e, t)));
				break;
			case 13:
				Ou(t, e, n), ju(e), e.child.flags & 8192 && e.memoizedState !== null != (r !== null && r.memoizedState !== null) && (md = T()), a & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, Du(e, t)));
				break;
			case 22:
				o = e.memoizedState !== null, s = r !== null && r.memoizedState !== null;
				var c = au, l = W, u = ou;
				au = c || o, ou = u || o, W = l || s, Ou(t, e, n), W = l, ou = u, au = c, ju(e), a & 8192 && (t = e.stateNode, t._visibility = o ? t._visibility & -2 : t._visibility | 1, !o || r === null || s || au || W || (t = s || W, n = au, r = W, au = o || au, W = t, Iu(e, 2), au = n, W = r), !o && ou || _u(e, o)), a & 4 && (t = e.updateQueue, t !== null && (n = t.retryQueue, n !== null && (t.retryQueue = null, Du(e, n))));
				break;
			case 19:
				Ou(t, e, n), ju(e), a & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, Du(e, t)));
				break;
			case 30:
				a & 512 && (W || r === null || Dl(r, r.return)), a = rn(), o = du, s = (n & 335544064) === n, c = e.memoizedProps, du = s && Di(c.default, c.update) !== "none", Ou(t, e, n), ju(e), s && r !== null && E && (e.flags |= 4), du = o, E = a;
				break;
			case 21: break;
			case 7: a & 512 && (W || r === null || Dl(r, r.return)), r && r.stateNode !== null && (r.stateNode._fragmentFiber = e);
			default: Ou(t, e, n), ju(e);
		}
	}
	function ju(e) {
		var t = e.flags;
		if (t & 2) {
			try {
				for (var n, r = e.return; r !== null;) {
					if (Fl(r)) {
						n = r;
						break;
					}
					r = r.return;
				}
				r = null;
				for (var a = e.return; a !== null;) {
					if (Ml(a)) {
						var o = a.stateNode;
						r === null ? r = [o] : r.push(o);
					}
					if (jl(a)) break;
					a = a.return;
				}
				var s = r;
				if (n == null) throw Error(i(160));
				switch (n.tag) {
					case 27:
						var c = n.stateNode;
						Rl(e, Il(e), c, s);
						break;
					case 5:
						var l = n.stateNode;
						n.flags & 32 && (xn(l, ""), n.flags &= -33), Rl(e, Il(e), l, s);
						break;
					case 3:
					case 4:
						var u = n.stateNode.containerInfo;
						Ll(e, Il(e), u, s);
						break;
					default: throw Error(i(161));
				}
			} catch (t) {
				Z(e, e.return, t);
			}
			e.flags &= -3;
		}
		t & 4096 && (e.flags &= -4097);
	}
	function Mu(e) {
		if (e.subtreeFlags & 1024) for (e = e.child; e !== null;) {
			var t = e;
			Mu(t), t.tag === 5 && t.flags & 1024 && (t = t.stateNode, gh = !0, t.reset(), gh = !1), e = e.sibling;
		}
	}
	function Nu(e, t) {
		if (t.subtreeFlags & 9270) for (t = t.child; t !== null;) Pu(t, e), t = t.sibling;
		else iu(t, !1);
	}
	function Pu(e, t) {
		var n = e.alternate;
		if (n === null) Xl(e, !1);
		else switch (e.tag) {
			case 3:
				if (pu = uu = !1, Wl(), Nu(t, e), !uu && !fu) {
					if (e = Ul, e !== null) for (var r = 0; r < e.length; r += 3) {
						n = e[r];
						var i = e[r + 1];
						Ep(n, e[r + 2]), n = n.ownerDocument.documentElement, n !== null && n.animate({
							opacity: [0, 0],
							pointerEvents: ["none", "none"]
						}, {
							duration: 0,
							fill: "forwards",
							pseudoElement: "::view-transition-group(" + i + ")"
						});
					}
					e = t.containerInfo, e = e.nodeType === 9 ? e.documentElement : e.ownerDocument.documentElement, e !== null && e.style.viewTransitionName === "" && (e.style.viewTransitionName = "none", e.animate({
						opacity: [0, 0],
						pointerEvents: ["none", "none"]
					}, {
						duration: 0,
						fill: "forwards",
						pseudoElement: "::view-transition-group(root)"
					}), e.animate({
						width: [0, 0],
						height: [0, 0]
					}, {
						duration: 0,
						fill: "forwards",
						pseudoElement: "::view-transition"
					})), pu = !0;
				}
				Ul = null;
				break;
			case 5:
				Nu(t, e);
				break;
			case 4:
				r = uu, uu = !1, Nu(t, e), uu && (fu = !0), uu = r;
				break;
			case 22:
				e.memoizedState === null && (n.memoizedState === null ? Nu(t, e) : Xl(e, !1));
				break;
			case 30:
				r = uu, i = Wl(), uu = !1, Nu(t, e), uu && (e.flags |= 4);
				var a = e.memoizedProps, o = e.stateNode;
				t = Ti(a, o), o = Ti(n.memoizedProps, o);
				var s = Di(a.default, a.update);
				s === "none" ? t = !1 : (a = n.memoizedState, n.memoizedState = null, n = e.child, Gl = 0, t = ru(e, n, t, o, s, a, !0), Gl !== (a === null ? 0 : a.length) && (e.flags |= 32)), e.flags & 4 && t ? (Nd(e, e.memoizedProps.onUpdate), Ul = i) : i !== null && (i.push.apply(i, Ul), Ul = i), uu = e.flags & 32 ? !0 : r;
				break;
			default: Nu(t, e);
		}
	}
	function Fu(e, t) {
		if (t.subtreeFlags & 8772) for (t = t.child; t !== null;) gu(e, t.alternate, t), t = t.sibling;
	}
	function Iu(e, t) {
		for (e = e.child; e !== null;) {
			var n = e, r = t;
			switch (n.tag) {
				case 0:
				case 11:
				case 14:
				case 15:
					Cl(4, n, n.return), Iu(n, r);
					break;
				case 1:
					Dl(n, n.return);
					var i = n.stateNode;
					typeof i.componentWillUnmount == "function" && Tl(n, n.return, i), Iu(n, r);
					break;
				case 27: r & 2 && gm(n.stateNode, n.type, n.memoizedProps);
				case 5:
					Dl(n, n.return), n.tag !== 5 && n.tag !== 27 || Al(n), Iu(n, r);
					break;
				case 6:
					Al(n);
					break;
				case 26:
					Dl(n, n.return), i = n.stateNode, n.memoizedState !== null || i === null || W || i.parentNode.removeChild(i), Iu(n, r);
					break;
				case 22:
					n.memoizedState === null && Iu(n, r);
					break;
				case 30:
					Dl(n, n.return), Iu(n, r);
					break;
				case 7: Dl(n, n.return);
				default: Iu(n, r);
			}
			e = e.sibling;
		}
	}
	function Lu(e, t, n) {
		for (n = t.subtreeFlags & 8772 ? n : n & -2, t = t.child; t !== null;) {
			var r = t.alternate, i = e, a = t, o = a.flags, s = !!(n & 1);
			switch (a.tag) {
				case 0:
				case 11:
				case 15:
					Lu(i, a, n), Sl(4, a);
					break;
				case 1:
					if (Lu(i, a, n), r = a, i = r.stateNode, typeof i.componentDidMount == "function") try {
						i.componentDidMount();
					} catch (e) {
						Z(r, r.return, e);
					}
					if (r = a, i = r.updateQueue, i !== null) {
						var c = r.stateNode;
						try {
							var l = i.shared.hiddenCallbacks;
							if (l !== null) for (i.shared.hiddenCallbacks = null, i = 0; i < l.length; i++) ko(l[i], c);
						} catch (e) {
							Z(r, r.return, e);
						}
					}
					s && o & 64 && wl(a), El(a, a.return);
					break;
				case 27: n & 2 && zl(a);
				case 5:
					a.tag !== 5 && a.tag !== 27 || kl(a), Lu(i, a, n), s && r === null && o & 4 && Nl(a), El(a, a.return);
					break;
				case 6:
					kl(a);
					break;
				case 26:
					c = a.stateNode, a.memoizedState !== null || c === null || au || Km(bm(c.ownerDocument), a.type, c), Lu(i, a, n), s && r === null && o & 4 && Nl(a), El(a, a.return);
					break;
				case 12:
					Lu(i, a, n);
					break;
				case 31:
					Lu(i, a, n), s && o & 4 && wu(i, a);
					break;
				case 13:
					Lu(i, a, n), s && o & 4 && Tu(i, a);
					break;
				case 22:
					a.memoizedState === null && Lu(i, a, n), El(a, a.return);
					break;
				case 30:
					Lu(i, a, n), El(a, a.return);
					break;
				case 7: El(a, a.return);
				default: Lu(i, a, n);
			}
			t = t.sibling;
		}
	}
	function Ru(e, t) {
		var n = null;
		e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (n = e.memoizedState.cachePool.pool), e = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (e = t.memoizedState.cachePool.pool), e !== n && (e != null && e.refCount++, n != null && Ra(n));
	}
	function zu(e, t) {
		e = null, t.alternate !== null && (e = t.alternate.memoizedState.cache), t = t.memoizedState.cache, t !== e && (t.refCount++, e != null && Ra(e));
	}
	function Bu(e, t, n, r) {
		var i = (n & 335544064) === n;
		if (t.subtreeFlags & (i ? 10262 : 10256)) for (t = t.child; t !== null;) Vu(e, t, n, r), t = t.sibling;
		else i && nu(t);
	}
	function Vu(e, t, n, r) {
		var i = (n & 335544064) === n;
		i && t.alternate === null && t.return !== null && t.return.alternate !== null && tu(t);
		var a = t.flags;
		switch (t.tag) {
			case 0:
			case 11:
			case 15:
				Bu(e, t, n, r), a & 2048 && Sl(9, t);
				break;
			case 1:
				Bu(e, t, n, r);
				break;
			case 3:
				Bu(e, t, n, r), i && pu && (e = e.containerInfo, e = e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e, e.style.viewTransitionName === "root" && (e.style.viewTransitionName = ""), e = e.ownerDocument.documentElement, e !== null && e.style.viewTransitionName === "none" && (e.style.viewTransitionName = "")), a & 2048 && (a = null, t.alternate !== null && (a = t.alternate.memoizedState.cache), t = t.memoizedState.cache, t !== a && (t.refCount++, a != null && Ra(a)));
				break;
			case 12:
				if (a & 2048) {
					Bu(e, t, n, r), a = t.stateNode;
					try {
						var o = t.memoizedProps, s = o.id, c = o.onPostCommit;
						typeof c == "function" && c(s, t.alternate === null ? "mount" : "update", a.passiveEffectDuration, -0);
					} catch (e) {
						Z(t, t.return, e);
					}
				} else Bu(e, t, n, r);
				break;
			case 31:
				Bu(e, t, n, r);
				break;
			case 13:
				Bu(e, t, n, r);
				break;
			case 23: break;
			case 22:
				o = t.stateNode, s = t.alternate, t.memoizedState === null ? (i && s !== null && s.memoizedState !== null && tu(t), o._visibility & 2 ? Bu(e, t, n, r) : (o._visibility |= 2, Hu(e, t, n, r, !!(t.subtreeFlags & 10256) || !1))) : (i && s !== null && s.memoizedState === null && tu(s), o._visibility & 2 ? Bu(e, t, n, r) : Uu(e, t)), a & 2048 && Ru(s, t);
				break;
			case 24:
				Bu(e, t, n, r), a & 2048 && zu(t.alternate, t);
				break;
			case 30:
				i && (a = t.alternate, a !== null && (Jl(a.child, !0), Jl(t.child, !0))), Bu(e, t, n, r);
				break;
			default: Bu(e, t, n, r);
		}
	}
	function Hu(e, t, n, r, i) {
		for (i &&= !!(t.subtreeFlags & 10256) || !1, t = t.child; t !== null;) {
			var a = e, o = t, s = n, c = r, l = o.flags;
			switch (o.tag) {
				case 0:
				case 11:
				case 15:
					Hu(a, o, s, c, i), Sl(8, o);
					break;
				case 23: break;
				case 22:
					var u = o.stateNode;
					o.memoizedState === null ? (u._visibility |= 2, Hu(a, o, s, c, i)) : u._visibility & 2 ? Hu(a, o, s, c, i) : Uu(a, o), i && l & 2048 && Ru(o.alternate, o);
					break;
				case 24:
					Hu(a, o, s, c, i), i && l & 2048 && zu(o.alternate, o);
					break;
				default: Hu(a, o, s, c, i);
			}
			t = t.sibling;
		}
	}
	function Uu(e, t) {
		if (t.subtreeFlags & 10256) for (t = t.child; t !== null;) {
			var n = e, r = t, i = r.flags;
			switch (r.tag) {
				case 22:
					Uu(n, r), i & 2048 && Ru(r.alternate, r);
					break;
				case 24:
					Uu(n, r), i & 2048 && zu(r.alternate, r);
					break;
				default: Uu(n, r);
			}
			t = t.sibling;
		}
	}
	var Wu = 8192;
	function Gu(e, t, n) {
		if (e.subtreeFlags & Wu) for (e = e.child; e !== null;) Ku(e, t, n), e = e.sibling;
	}
	function Ku(e, t, n) {
		switch (e.tag) {
			case 26:
				Gu(e, t, n), e.flags & Wu && (e.memoizedState === null ? (e = e.stateNode, (t & 335544128) === t && Zm(n, e)) : Qm(n, ku, e.memoizedState, e.memoizedProps));
				break;
			case 5:
				Gu(e, t, n), e.flags & Wu && (e = e.stateNode, (t & 335544128) === t && Zm(n, e));
				break;
			case 3:
			case 4:
				var r = ku;
				ku = bm(e.stateNode.containerInfo), Gu(e, t, n), ku = r;
				break;
			case 22:
				e.memoizedState === null && (r = e.alternate, r !== null && r.memoizedState !== null ? (r = Wu, Wu = 16777216, Gu(e, t, n), Wu = r) : Gu(e, t, n));
				break;
			case 30:
				if ((e.flags & Wu) !== 0 && (r = e.memoizedProps.name, r != null && r !== "auto")) {
					var i = e.stateNode;
					i.paired = null, Vl === null && (Vl = /* @__PURE__ */ new Map()), Vl.set(r, i);
				}
				Gu(e, t, n);
				break;
			default: Gu(e, t, n);
		}
	}
	function qu(e) {
		var t = e.alternate;
		if (t !== null && (e = t.child, e !== null)) {
			t.child = null;
			do
				t = e.sibling, e.sibling = null, e = t;
			while (e !== null);
		}
	}
	function Ju(e) {
		var t = e.deletions;
		if (e.flags & 16) {
			if (t !== null) for (var n = 0; n < t.length; n++) {
				var r = t[n];
				lu = r, Zu(r, e);
			}
			qu(e);
		}
		if (e.subtreeFlags & 10256) for (e = e.child; e !== null;) Yu(e), e = e.sibling;
	}
	function Yu(e) {
		switch (e.tag) {
			case 0:
			case 11:
			case 15:
				Ju(e), e.flags & 2048 && Cl(9, e, e.return);
				break;
			case 3:
				Ju(e);
				break;
			case 12:
				Ju(e);
				break;
			case 22:
				var t = e.stateNode;
				e.memoizedState !== null && t._visibility & 2 && (e.return === null || e.return.tag !== 13) ? (t._visibility &= -3, Xu(e)) : Ju(e);
				break;
			default: Ju(e);
		}
	}
	function Xu(e) {
		var t = e.deletions;
		if (e.flags & 16) {
			if (t !== null) for (var n = 0; n < t.length; n++) {
				var r = t[n];
				lu = r, Zu(r, e);
			}
			qu(e);
		}
		for (e = e.child; e !== null;) {
			switch (t = e, t.tag) {
				case 0:
				case 11:
				case 15:
					Cl(8, t, t.return), Xu(t);
					break;
				case 22:
					n = t.stateNode, n._visibility & 2 && (n._visibility &= -3, Xu(t));
					break;
				default: Xu(t);
			}
			e = e.sibling;
		}
	}
	function Zu(e, t) {
		for (; lu !== null;) {
			var n = lu;
			switch (n.tag) {
				case 0:
				case 11:
				case 15:
					Cl(8, n, t);
					break;
				case 23:
				case 22:
					if (n.memoizedState !== null && n.memoizedState.cachePool !== null) {
						var r = n.memoizedState.cachePool.pool;
						r != null && r.refCount++;
					}
					break;
				case 24: Ra(n.memoizedState.cache);
			}
			if (r = n.child, r !== null) r.return = n, lu = r;
			else a: for (n = e; lu !== null;) {
				r = lu;
				var i = r.sibling, a = r.return;
				if (bu(r), r === n) {
					lu = null;
					break a;
				}
				if (i !== null) {
					i.return = a, lu = i;
					break a;
				}
				lu = a;
			}
		}
	}
	var Qu = {
		getCacheForType: function(e) {
			var t = ja(N), n = t.data.get(e);
			return n === void 0 && (n = e(), t.data.set(e, n)), n;
		},
		cacheSignal: function() {
			return ja(N).controller.signal;
		}
	}, $u = typeof WeakMap == "function" ? WeakMap : Map, K = 0, q = null, J = null, Y = 0, X = 0, ed = null, td = !1, nd = !1, rd = !1, id = 0, ad = 0, od = 0, sd = 0, cd = 0, ld = 0, ud = 0, dd = null, fd = null, pd = !1, md = 0, hd = 0, gd = Infinity, _d = null, vd = null, yd = 0, bd = null, xd = null, Sd = 0, Cd = 0, wd = null, Td = null, Ed = null, Dd = null, Od = null, kd = 0, Ad = null;
	function jd() {
		return K & 2 && Y !== 0 ? Y & -Y : S.T === null ? At() : Pf();
	}
	function Md() {
		if (ld === 0) {
			if (!(Y & 536870912) || j) {
				var e = mt;
				mt <<= 1, !(mt & 3932160) && (mt = 262144), ld = e;
			} else ld = 536870912;
		}
		return e = Io.current, e !== null && (e.flags |= 32), ld;
	}
	function Nd(e, t) {
		if (t != null) {
			var n = e.stateNode, r = n.ref;
			r === null && (r = n.ref = Pp(Ti(e.memoizedProps, n))), Dd === null && (Dd = []), Dd.push(t.bind(null, r));
		}
	}
	function Pd(e, t, n) {
		(e === q && (X === 2 || X === 9) || e.cancelPendingCommit !== null) && (Vd(e, 0), Rd(e, Y, ld, !1)), Ct(e, n), K & 2 && e === q || (e === q && (!(K & 2) && (sd |= n), ad === 4 && Rd(e, Y, ld, !1)), Ef(e));
	}
	function Fd(e, t, n) {
		if (K & 6) throw Error(i(327));
		var r = !n && !(t & 127) && (t & e.expiredLanes) === 0 || vt(e, t), a = r ? Yd(e, t) : qd(e, t, !0), o = r;
		do {
			if (a === 0) {
				nd && !r && Rd(e, t, 0, !1);
				break;
			}
			if (n = e.current.alternate, o && !Ld(n)) a = qd(e, t, !1), o = !1;
			else {
				if (a === 2) {
					if (o = t, e.errorRecoveryDisabledLanes & o) var s = 0;
					else s = e.pendingLanes & -536870913, s = s === 0 ? s & 536870912 ? 536870912 : 0 : s;
					if (s !== 0) {
						t = s;
						a: {
							var c = e;
							a = dd;
							var l = c.current.memoizedState.isDehydrated;
							if (l && (Vd(c, s).flags |= 256), s = qd(c, s, !1), s !== 2 && s !== 6) {
								if (rd && !l) {
									c.errorRecoveryDisabledLanes |= o, sd |= o, a = 4;
									break a;
								}
								o = fd, fd = a, o !== null && (fd === null ? fd = o : fd.push.apply(fd, o));
							}
							a = s;
						}
						if (o = !1, a !== 2) continue;
					}
				}
				if (a === 1) {
					Vd(e, 0), Rd(e, t, 0, !0);
					break;
				}
				a: {
					switch (r = e, o = a, o) {
						case 0:
						case 1: throw Error(i(345));
						case 4: if ((t & 4194048) !== t && (t & 62914560) !== t) break;
						case 6:
							Rd(r, t, ld, !td);
							break a;
						case 2:
							fd = null;
							break;
						case 3:
						case 5: break;
						default: throw Error(i(329));
					}
					if ((t & 62914560) === t && (a = md + 300 - T(), 10 < a)) {
						if (Rd(r, t, ld, !td), _t(r, 0, !0) !== 0) break a;
						Sd = t, r.timeoutHandle = gp(Id.bind(null, r, n, fd, _d, pd, t, ld, sd, ud, td, o, "Throttled", -0, 0), a);
						break a;
					}
					Id(r, n, fd, _d, pd, t, ld, sd, ud, td, o, null, -0, 0);
				}
				break;
			}
		} while (1);
		Ef(e);
	}
	function Id(e, t, n, r, i, a, o, s, c, l, u, d, f, p) {
		e.timeoutHandle = -1;
		var m = t.subtreeFlags, h = (a & 335544064) === a;
		d = null, (h || m & 8192 || (m & 16785408) == 16785408) && (d = {
			stylesheets: null,
			count: 0,
			imgCount: 0,
			imgBytes: 0,
			suspenseyImages: [],
			waitingForImages: !0,
			waitingForViewTransition: !1,
			unsuspend: kn
		}, Vl = null, Ku(t, a, d), h && (m = d, h = e.containerInfo, h = (h.nodeType === 9 ? h : h.ownerDocument).__reactViewTransition, h != null && (m.count++, m.waitingForViewTransition = !0, m = nh.bind(m), h.finished.then(m, m))), m = (a & 62914560) === a ? md - T() : (a & 4194048) === a ? hd - T() : 0, m = eh(d, m), m !== null) ? (Sd = a, e.cancelPendingCommit = m(nf.bind(null, e, t, a, n, r, i, o, s, c, l, u, d, null, f, p)), Rd(e, a, o, !l)) : nf(e, t, a, n, r, i, o, s, c, l, u, d);
	}
	function Ld(e) {
		for (var t = e;;) {
			var n = t.tag;
			if ((n === 0 || n === 11 || n === 15) && t.flags & 16384 && (n = t.updateQueue, n !== null && (n = n.stores, n !== null))) for (var r = 0; r < n.length; r++) {
				var i = n[r], a = i.getSnapshot;
				i = i.value;
				try {
					if (!Yr(a(), i)) return !1;
				} catch {
					return !1;
				}
			}
			if (n = t.child, t.subtreeFlags & 16384 && n !== null) n.return = t, t = n;
			else {
				if (t === e) break;
				for (; t.sibling === null;) {
					if (t.return === null || t.return === e) return !0;
					t = t.return;
				}
				t.sibling.return = t.return, t = t.sibling;
			}
		}
		return !0;
	}
	function Rd(e, t, n, r) {
		t = yt(e, t), t &= ~cd, t &= ~sd, e.suspendedLanes |= t, e.pingedLanes &= ~t, r && (e.warmLanes |= t), r = e.expirationTimes;
		for (var i = t; 0 < i;) {
			var a = 31 - lt(i), o = 1 << a;
			r[a] = -1, i &= ~o;
		}
		n !== 0 && Tt(e, n, t);
	}
	function zd() {
		return K & 6 ? !0 : (Df(0, !1), !1);
	}
	function Bd() {
		if (J !== null) {
			if (X === 0) var e = J.return;
			else e = J, wa = Ca = null, is(e), uo = null, fo = 0, e = J;
			for (; e !== null;) xl(e.alternate, e), e = e.return;
			J = null;
		}
	}
	function Vd(e, t) {
		var n = e.timeoutHandle;
		return n !== -1 && (e.timeoutHandle = -1, _p(n)), n = e.cancelPendingCommit, n !== null && (e.cancelPendingCommit = null, n()), Sd = 0, Bd(), q = e, J = n = Hi(e.current, null), Y = t, X = 0, ed = null, td = !1, nd = vt(e, t), rd = !1, ud = ld = cd = sd = od = ad = 0, fd = dd = null, pd = !1, id = yt(e, t), Mi(), n;
	}
	function Hd(e, t) {
		R = null, S.H = pc, t === eo || t === no ? (t = co(), X = 3) : t === to ? (t = co(), X = 4) : X = t === Nc ? 8 : typeof t == "object" && t && typeof t.then == "function" ? 6 : 1, ed = t, J === null && (ad = 1, Tc(e, Xi(t, e.current)));
	}
	function Ud() {
		var e = Io.current;
		return e === null ? !0 : (Y & 4194048) === Y ? Lo === null : (Y & 62914560) === Y || Y & 536870912 ? e === Lo : !1;
	}
	function Wd() {
		var e = S.H;
		return S.H = pc, e === null ? pc : e;
	}
	function Gd() {
		var e = S.A;
		return S.A = Qu, e;
	}
	function Kd() {
		ad = 4, td || (Y & 4194048) !== Y && Io.current !== null || (nd = !0), !(od & 134217727) && !(sd & 134217727) || q === null || Rd(q, Y, ld, !1);
	}
	function qd(e, t, n) {
		var r = K;
		K |= 2;
		var i = Wd(), a = Gd();
		(q !== e || Y !== t) && (_d = null, Vd(e, t)), t = !1;
		var o = ad;
		a: do
			try {
				if (X !== 0 && J !== null) {
					var s = J, c = ed;
					switch (X) {
						case 8:
							Bd(), o = 6;
							break a;
						case 3:
						case 2:
						case 9:
						case 6:
							Io.current === null && (t = !0);
							var l = X;
							if (X = 0, ed = null, $d(e, s, c, l), n && nd) {
								o = 0;
								break a;
							}
							break;
						default: l = X, X = 0, ed = null, $d(e, s, c, l);
					}
				}
				Jd(), o = ad;
				break;
			} catch (t) {
				Hd(e, t);
			}
		while (1);
		return t && e.shellSuspendCounter++, wa = Ca = null, K = r, S.H = i, S.A = a, J === null && (q = null, Y = 0, Mi()), o;
	}
	function Jd() {
		for (; J !== null;) Zd(J);
	}
	function Yd(e, t) {
		var n = K;
		K |= 2;
		var r = Wd(), a = Gd();
		q !== e || Y !== t ? (_d = null, gd = T() + 500, Vd(e, t)) : nd = vt(e, t);
		a: do
			try {
				if (X !== 0 && J !== null) {
					t = J;
					var o = ed;
					b: switch (X) {
						case 1:
							X = 0, ed = null, $d(e, t, o, 1);
							break;
						case 2:
						case 9:
							if (io(o)) {
								X = 0, ed = null, Qd(t);
								break;
							}
							t = function() {
								X !== 2 && X !== 9 || q !== e || (X = 7), Ef(e);
							}, o.then(t, t);
							break a;
						case 3:
							X = 7;
							break a;
						case 4:
							X = 5;
							break a;
						case 7:
							io(o) ? (X = 0, ed = null, Qd(t)) : (X = 0, ed = null, $d(e, t, o, 7));
							break;
						case 5:
							var s = null;
							switch (J.tag) {
								case 26: s = J.memoizedState;
								case 5:
								case 27:
									var c = J;
									if (s ? Ym(s) : c.stateNode.complete) {
										X = 0, ed = null;
										var l = c.sibling;
										if (l !== null) J = l;
										else {
											var u = c.return;
											u === null ? J = null : (J = u, ef(u));
										}
										break b;
									}
							}
							X = 0, ed = null, $d(e, t, o, 5);
							break;
						case 6:
							X = 0, ed = null, $d(e, t, o, 6);
							break;
						case 8:
							Bd(), ad = 6;
							break a;
						default: throw Error(i(462));
					}
				}
				Xd();
				break;
			} catch (t) {
				Hd(e, t);
			}
		while (1);
		return wa = Ca = null, S.H = r, S.A = a, K = n, J === null ? (q = null, Y = 0, Mi(), ad) : 0;
	}
	function Xd() {
		for (; J !== null && !Xe();) Zd(J);
	}
	function Zd(e) {
		var t = pl(e.alternate, e, id);
		e.memoizedProps = e.pendingProps, t === null ? ef(e) : J = t;
	}
	function Qd(e) {
		var t = e, n = t.alternate;
		switch (t.tag) {
			case 15:
			case 0:
				t = qc(n, t, t.pendingProps, t.type, void 0, Y);
				break;
			case 11:
				t = qc(n, t, t.pendingProps, t.type.render, t.ref, Y);
				break;
			case 5:
				is(t);
				var r = t;
				r === da && (j ? (_a(r), r.tag === 5 && r.stateNode != null && (A = r.stateNode)) : (_a(r), j = !0));
			default: xl(n, t), t = J = Ui(t, id), t = pl(n, t, id);
		}
		e.memoizedProps = e.pendingProps, t === null ? ef(e) : J = t;
	}
	function $d(e, t, n, r) {
		wa = Ca = null, is(t), uo = null, fo = 0;
		var i = t.return;
		try {
			if (Mc(e, i, t, n, Y)) {
				ad = 1, Tc(e, Xi(n, e.current)), J = null;
				return;
			}
		} catch (t) {
			if (i !== null) throw J = i, t;
			ad = 1, Tc(e, Xi(n, e.current)), J = null;
			return;
		}
		t.flags & 32768 ? (j || r === 1 ? e = !0 : nd || Y & 536870912 ? e = !1 : (td = e = !0, (r === 2 || r === 9 || r === 3 || r === 6) && (r = Io.current, r !== null && r.tag === 13 && (r.flags |= 16384))), tf(t, e)) : ef(t);
	}
	function ef(e) {
		var t = e;
		do {
			if (t.flags & 32768) {
				tf(t, td);
				return;
			}
			e = t.return;
			var n = yl(t.alternate, t, id);
			if (n !== null) {
				J = n;
				return;
			}
			if (t = t.sibling, t !== null) {
				J = t;
				return;
			}
			J = t = e;
		} while (t !== null);
		ad === 0 && (ad = 5);
	}
	function tf(e, t) {
		do {
			var n = bl(e.alternate, e);
			if (n !== null) {
				n.flags &= 32767, J = n;
				return;
			}
			if (n = e.return, n !== null && (n.flags |= 32768, n.subtreeFlags = 0, n.deletions = null), !t && (e = e.sibling, e !== null)) {
				J = e;
				return;
			}
			J = e = n;
		} while (e !== null);
		ad = 6, J = null;
	}
	function nf(e, t, n, r, a, o, s, c, l, u, d, f) {
		e.cancelPendingCommit = null;
		do
			df();
		while (yd !== 0);
		if (K & 6) throw Error(i(327));
		if (t !== null) {
			if (t === e.current) throw Error(i(177));
			e === q && (J = q = null, Y = 0), xd = t, bd = e, Sd = n, wd = a, Td = r, rf(e, t, n, s, c, l, f);
		}
	}
	function rf(e, t, n, r, i, a, o) {
		var s = t.lanes | t.childLanes;
		if (Cd = s, s |= ji, wt(e, n, s, r, i, a), Dd = null, (n & 335544064) === n ? (Od = Va(e), r = 10262) : (Od = null, r = 10256), (t.subtreeFlags & r) !== 0 || (t.flags & r) !== 0 ? (e.callbackNode = null, e.callbackPriority = 0, yf(tt, function() {
			return ff(), null;
		})) : (e.callbackNode = null, e.callbackPriority = 0), Bl = !1, r = !!(t.flags & 13878), t.subtreeFlags & 13878 || r) {
			r = S.T, S.T = null, i = C.p, C.p = 2, a = K, K |= 4;
			try {
				mu(e, t, n);
			} finally {
				K = a, C.p = i, S.T = r;
			}
		}
		yd = 1, Bl ? Ed = Mp(o, e.containerInfo, Od, sf, cf, of, lf, ff, af, null, null) : (sf(), cf(), lf());
	}
	function af(e) {
		if (yd !== 0) {
			var t = bd.onRecoverableError;
			t(e, { componentStack: null });
		}
	}
	function of() {
		yd === 3 && (yd = 0, Pu(xd, bd), yd = 4);
	}
	function sf() {
		if (yd === 1) {
			yd = 0;
			var e = bd, t = xd, n = Sd, r = !!(t.flags & 13878);
			if (t.subtreeFlags & 13878 || r) {
				r = S.T, S.T = null;
				var i = C.p;
				C.p = 2;
				var a = K;
				K |= 4;
				try {
					du = fu = !1, Au(t, e, n), n = cp;
					var o = ti(e.containerInfo), s = n.focusedElem, c = n.selectionRange;
					if (o !== s && s && s.ownerDocument && ei(s.ownerDocument.documentElement, s)) {
						if (c !== null && ni(s)) {
							var l = c.start, u = c.end;
							if (u === void 0 && (u = l), "selectionStart" in s) s.selectionStart = l, s.selectionEnd = Math.min(u, s.value.length);
							else {
								var d = s.ownerDocument || document, f = d && d.defaultView || window;
								if (f.getSelection) {
									var p = f.getSelection(), m = s.textContent.length, h = Math.min(c.start, m), g = c.end === void 0 ? h : Math.min(c.end, m);
									!p.extend && h > g && (o = g, g = h, h = o);
									var _ = $r(s, h), v = $r(s, g);
									if (_ && v && (p.rangeCount !== 1 || p.anchorNode !== _.node || p.anchorOffset !== _.offset || p.focusNode !== v.node || p.focusOffset !== v.offset)) {
										var y = d.createRange();
										y.setStart(_.node, _.offset), p.removeAllRanges(), h > g ? (p.addRange(y), p.extend(v.node, v.offset)) : (y.setEnd(v.node, v.offset), p.addRange(y));
									}
								}
							}
						}
						for (d = [], p = s; p = p.parentNode;) p.nodeType === 1 && d.push({
							element: p,
							left: p.scrollLeft,
							top: p.scrollTop
						});
						for (typeof s.focus == "function" && s.focus(), s = 0; s < d.length; s++) {
							var b = d[s];
							b.element.scrollLeft = b.left, b.element.scrollTop = b.top;
						}
					}
					gh = !!sp, cp = sp = null;
				} finally {
					K = a, C.p = i, S.T = r;
				}
			}
			e.current = t, yd = 2;
		}
	}
	function cf() {
		if (yd === 2) {
			yd = 0;
			var e = bd, t = xd, n = !!(t.flags & 8772);
			if (t.subtreeFlags & 8772 || n) {
				n = S.T, S.T = null;
				var r = C.p;
				C.p = 2;
				var i = K;
				K |= 4;
				try {
					gu(e, t.alternate, t);
				} finally {
					K = i, C.p = r, S.T = n;
				}
			}
			yd = 3;
		}
	}
	function lf() {
		if (yd === 4 || yd === 3) {
			yd = 0;
			var e = Ed;
			Ed = null, Ze();
			var t = bd, n = xd, r = Sd, i = Td, a = (r & 335544064) === r ? 10262 : 10256;
			if ((n.subtreeFlags & a) !== 0 || (n.flags & a) !== 0 ? yd = 5 : (yd = 0, xd = bd = null, uf(t, t.pendingLanes)), a = t.pendingLanes, a === 0 && (vd = null), kt(r), n = n.stateNode, st && typeof st.onCommitFiberRoot == "function") try {
				st.onCommitFiberRoot(ot, n, void 0, (n.current.flags & 128) == 128);
			} catch {}
			if (i !== null) {
				n = S.T, a = C.p, C.p = 2, S.T = null;
				try {
					for (var o = t.onRecoverableError, s = 0; s < i.length; s++) {
						var c = i[s];
						o(c.value, { componentStack: c.stack });
					}
				} finally {
					S.T = n, C.p = a;
				}
			}
			if (i = Dd, o = Od, Od = null, i !== null && (Dd = null, o === null && (o = []), e !== null)) for (c = 0; c < i.length; c++) n = (0, i[c])(o), n !== void 0 && e.finished.finally(n);
			Sd & 3 && df(), Ef(t), a = t.pendingLanes, r & 261930 && a & 42 ? t === Ad ? kd++ : (kd = 0, Ad = t) : (kd = 0, Ad = null), Df(0, !1);
		}
	}
	function uf(e, t) {
		(e.pooledCacheLanes &= t) === 0 && (t = e.pooledCache, t != null && (e.pooledCache = null, Ra(t)));
	}
	function df() {
		return Ed !== null && (Ed.skipTransition(), Ed = null), sf(), cf(), lf(), ff();
	}
	function ff() {
		if (yd !== 5) return !1;
		var e = bd, t = Cd;
		Cd = 0;
		var n = kt(Sd), r = S.T, a = C.p;
		try {
			C.p = 32 > n ? 32 : n, S.T = null, n = wd, wd = null;
			var o = bd, s = Sd;
			if (yd = 0, xd = bd = null, Sd = 0, K & 6) throw Error(i(331));
			var c = K;
			if (K |= 4, Yu(o.current), Vu(o, o.current, s, n), K = c, Df(0, !1), st && typeof st.onPostCommitFiberRoot == "function") try {
				st.onPostCommitFiberRoot(ot, o);
			} catch {}
			return !0;
		} finally {
			C.p = a, S.T = r, uf(e, t);
		}
	}
	function pf(e, t, n) {
		t = Xi(n, t), t = Oc(e.stateNode, t, 2), e = Co(e, t, 2), e !== null && (Ct(e, 2), Ef(e));
	}
	function Z(e, t, n) {
		if (e.tag === 3) pf(e, e, n);
		else for (; t !== null;) {
			if (t.tag === 3) {
				pf(t, e, n);
				break;
			}
			if (t.tag === 1) {
				var r = t.stateNode;
				if (typeof t.type.getDerivedStateFromError == "function" || typeof r.componentDidCatch == "function" && (vd === null || !vd.has(r))) {
					e = Xi(n, e), n = Ac(2), r = Co(t, n, 2), r !== null && (jc(n, r, t, e), Ct(r, 2), Ef(r));
					break;
				}
			}
			t = t.return;
		}
	}
	function mf(e, t, n) {
		var r = e.pingCache;
		if (r === null) {
			r = e.pingCache = new $u();
			var i = /* @__PURE__ */ new Set();
			r.set(t, i);
		} else i = r.get(t), i === void 0 && (i = /* @__PURE__ */ new Set(), r.set(t, i));
		i.has(n) || (rd = !0, i.add(n), e = hf.bind(null, e, t, n), t.then(e, e));
	}
	function hf(e, t, n) {
		var r = e.pingCache;
		r !== null && r.delete(t), e.pingedLanes |= e.suspendedLanes & n, e.warmLanes &= ~n, q === e && (Y & n) === n && (ad === 4 || ad === 3 && (Y & 62914560) === Y && 300 > T() - md ? K & 2 ? cd |= n : Vd(e, 0) : cd |= n, ud === Y && (ud = 0)), Ef(e);
	}
	function gf(e, t) {
		t === 0 && (t = xt()), e = Fi(e, t), e !== null && (Ct(e, t), Ef(e));
	}
	function _f(e) {
		var t = e.memoizedState, n = 0;
		t !== null && (n = t.retryLane), gf(e, n);
	}
	function vf(e, t) {
		var n = 0;
		switch (e.tag) {
			case 31:
			case 13:
				var r = e.stateNode, a = e.memoizedState;
				a !== null && (n = a.retryLane);
				break;
			case 19:
				r = e.stateNode;
				break;
			case 22:
				r = e.stateNode._retryCache;
				break;
			default: throw Error(i(314));
		}
		r !== null && r.delete(t), gf(e, n);
	}
	function yf(e, t) {
		return Je(e, t);
	}
	var bf = null, xf = null, Sf = !1, Cf = !1, wf = !1, Tf = 0;
	function Ef(e) {
		e !== xf && e.next === null && (xf === null ? bf = xf = e : xf = xf.next = e), Cf = !0, Sf || (Sf = !0, Nf());
	}
	function Df(e, t) {
		if (!wf && Cf) {
			wf = !0;
			do
				for (var n = !1, r = bf; r !== null;) {
					if (!t) {
						if (e !== 0) {
							var i = r.pendingLanes;
							if (i === 0) var a = 0;
							else {
								var o = r.suspendedLanes, s = r.pingedLanes;
								a = (1 << 31 - lt(42 | e) + 1) - 1, a &= i & ~(o & ~s), a = a & 201326741 ? a & 201326741 | 1 : a ? a | 2 : 0;
							}
							a !== 0 && (n = !0, Mf(r, a));
						} else a = Y, a = _t(r, r === q ? a : 0, r.cancelPendingCommit !== null || r.timeoutHandle !== -1), !(a & 3) || vt(r, a) || (n = !0, Mf(r, a));
					}
					r = r.next;
				}
			while (n);
			wf = !1;
		}
	}
	function Of() {
		kf();
	}
	function kf() {
		Cf = Sf = !1;
		var e = 0;
		Tf !== 0 && hp() && (e = Tf);
		for (var t = T(), n = null, r = bf; r !== null;) {
			var i = r.next, a = Af(r, t);
			a === 0 ? (r.next = null, n === null ? bf = i : n.next = i, i === null && (xf = n)) : (n = r, (e !== 0 || a & 3) && (Cf = !0)), r = i;
		}
		yd !== 0 && yd !== 5 || Df(e, !1), Tf !== 0 && (Tf = 0);
	}
	function Af(e, t) {
		for (var n = e.suspendedLanes, r = e.pingedLanes, i = e.expirationTimes, a = e.pendingLanes & -62914561; 0 < a;) {
			var o = 31 - lt(a), s = 1 << o, c = i[o];
			c === -1 ? ((s & n) === 0 || (s & r) !== 0) && (i[o] = bt(s, t)) : c <= t && (e.expiredLanes |= s), a &= ~s;
		}
		if (t = q, n = Y, n = _t(e, e === t ? n : 0, e.cancelPendingCommit !== null || e.timeoutHandle !== -1), r = e.callbackNode, n === 0 || e === t && (X === 2 || X === 9) || e.cancelPendingCommit !== null) return r !== null && r !== null && Ye(r), e.callbackNode = null, e.callbackPriority = 0;
		if (!(n & 3) || vt(e, n)) {
			if (t = n & -n, t === e.callbackPriority) return t;
			switch (r !== null && Ye(r), kt(n)) {
				case 2:
				case 8:
					n = et;
					break;
				case 32:
					n = tt;
					break;
				case 268435456:
					n = rt;
					break;
				default: n = tt;
			}
			return r = jf.bind(null, e), n = Je(n, r), e.callbackPriority = t, e.callbackNode = n, t;
		}
		return r !== null && r !== null && Ye(r), e.callbackPriority = 2, e.callbackNode = null, 2;
	}
	function jf(e, t) {
		if (yd !== 0 && yd !== 5) return e.callbackNode = null, e.callbackPriority = 0, null;
		var n = e.callbackNode;
		if (df() && e.callbackNode !== n) return null;
		var r = Y;
		return r = _t(e, e === q ? r : 0, e.cancelPendingCommit !== null || e.timeoutHandle !== -1), r === 0 ? null : (Fd(e, r, t), Af(e, T()), e.callbackNode != null && e.callbackNode === n ? jf.bind(null, e) : null);
	}
	function Mf(e, t) {
		if (df()) return null;
		Fd(e, t, !0);
	}
	function Nf() {
		bp(function() {
			K & 6 ? Je($e, Of) : kf();
		});
	}
	function Pf() {
		if (Tf === 0) {
			var e = Wa;
			e === 0 && (e = pt, pt <<= 1, !(pt & 261888) && (pt = 256)), Tf = e;
		}
		return Tf;
	}
	function Ff(e) {
		return e == null || typeof e == "symbol" || typeof e == "boolean" ? null : typeof e == "function" ? e : On(e);
	}
	function If(e, t, n, r, i) {
		if (t === "submit" && n && n.stateNode === i) {
			var a = Ff((i[Pt] || null).action), o = r.submitter;
			o && (t = (t = o[Pt] || null) ? Ff(t.formAction) : o.getAttribute("formAction"), t !== null && (a = t, o = null));
			var s = new Xn("action", "action", null, r, i);
			e.push({
				event: s,
				listeners: [{
					instance: null,
					listener: function() {
						if (r.defaultPrevented) {
							if (Tf !== 0) {
								var e = new FormData(i, o);
								$s(n, {
									pending: !0,
									data: e,
									method: i.method,
									action: a
								}, null, e);
							}
						} else typeof a == "function" && (s.preventDefault(), e = new FormData(i, o), $s(n, {
							pending: !0,
							data: e,
							method: i.method,
							action: a
						}, a, e));
					},
					currentTarget: i
				}]
			});
		}
	}
	for (var Lf = 0; Lf < Si.length; Lf++) {
		var Rf = Si[Lf];
		Ci(Rf.toLowerCase(), "on" + (Rf[0].toUpperCase() + Rf.slice(1)));
	}
	Ci(mi, "onAnimationEnd"), Ci(hi, "onAnimationIteration"), Ci(gi, "onAnimationStart"), Ci("dblclick", "onDoubleClick"), Ci("focusin", "onFocus"), Ci("focusout", "onBlur"), Ci(_i, "onTransitionRun"), Ci(vi, "onTransitionStart"), Ci(yi, "onTransitionCancel"), Ci(bi, "onTransitionEnd"), Qt("onMouseEnter", ["mouseout", "mouseover"]), Qt("onMouseLeave", ["mouseout", "mouseover"]), Qt("onPointerEnter", ["pointerout", "pointerover"]), Qt("onPointerLeave", ["pointerout", "pointerover"]), Zt("onChange", "change click focusin focusout input keydown keyup selectionchange".split(" ")), Zt("onSelect", "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" ")), Zt("onBeforeInput", [
		"compositionend",
		"keypress",
		"textInput",
		"paste"
	]), Zt("onCompositionEnd", "compositionend focusout keydown keypress keyup mousedown".split(" ")), Zt("onCompositionStart", "compositionstart focusout keydown keypress keyup mousedown".split(" ")), Zt("onCompositionUpdate", "compositionupdate focusout keydown keypress keyup mousedown".split(" "));
	var zf = "abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "), Bf = new Set("beforetoggle cancel close invalid load scroll scrollend toggle".split(" ").concat(zf));
	function Vf(e, t) {
		t = !!(t & 4);
		for (var n = 0; n < e.length; n++) {
			var r = e[n], i = r.event;
			r = r.listeners;
			a: {
				var a = void 0;
				if (t) for (var o = r.length - 1; 0 <= o; o--) {
					var s = r[o], c = s.instance, l = s.currentTarget;
					if (s = s.listener, c !== a && i.isPropagationStopped()) break a;
					a = s, i.currentTarget = l;
					try {
						a(i);
					} catch (e) {
						Oi(e);
					}
					i.currentTarget = null, a = c;
				}
				else for (o = 0; o < r.length; o++) {
					if (s = r[o], c = s.instance, l = s.currentTarget, s = s.listener, c !== a && i.isPropagationStopped()) break a;
					a = s, i.currentTarget = l;
					try {
						a(i);
					} catch (e) {
						Oi(e);
					}
					i.currentTarget = null, a = c;
				}
			}
		}
	}
	function Q(e, t) {
		var n = t[It];
		n === void 0 && (n = t[It] = /* @__PURE__ */ new Set());
		var r = e + "__bubble";
		n.has(r) || (Gf(t, e, 2, !1), n.add(r));
	}
	function Hf(e, t, n) {
		var r = 0;
		t && (r |= 4), Gf(n, e, r, t);
	}
	var Uf = "_reactListening" + Math.random().toString(36).slice(2);
	function Wf(e) {
		if (!e[Uf]) {
			e[Uf] = !0, Yt.forEach(function(t) {
				t !== "selectionchange" && (Bf.has(t) || Hf(t, !1, e), Hf(t, !0, e));
			});
			var t = e.nodeType === 9 ? e : e.ownerDocument;
			t === null || t[Uf] || (t[Uf] = !0, Hf("selectionchange", !1, t));
		}
	}
	function Gf(e, t, n, r) {
		switch (Ch(t)) {
			case 2:
				var i = _h;
				break;
			case 8:
				i = vh;
				break;
			default: i = yh;
		}
		n = i.bind(null, t, n, e), i = void 0, !zn || t !== "touchstart" && t !== "touchmove" && t !== "wheel" || (i = !0), r ? i === void 0 ? e.addEventListener(t, n, !0) : e.addEventListener(t, n, {
			capture: !0,
			passive: i
		}) : i === void 0 ? e.addEventListener(t, n, !1) : e.addEventListener(t, n, { passive: i });
	}
	function Kf(e, t, n, r, i) {
		var a = r;
		if (!(t & 1) && !(t & 2) && r !== null) a: for (;;) {
			if (r === null) return;
			var s = r.tag;
			if (s === 3 || s === 4) {
				var c = r.stateNode.containerInfo;
				if (c === i) break;
				if (s === 4) for (s = r.return; s !== null;) {
					var l = s.tag;
					if ((l === 3 || l === 4) && s.stateNode.containerInfo === i) return;
					s = s.return;
				}
				for (; c !== null;) {
					if (s = Ut(c), s === null) return;
					if (l = s.tag, l === 5 || l === 6 || l === 26 || l === 27) {
						r = a = s;
						continue a;
					}
					c = c.parentNode;
				}
			}
			r = r.return;
		}
		In(function() {
			var r = a, i = jn(n), s = [];
			a: {
				var c = xi.get(e);
				if (c !== void 0) {
					var l = Xn, u = e;
					switch (e) {
						case "keypress": if (Gn(n) === 0) break a;
						case "keydown":
						case "keyup":
							l = mr;
							break;
						case "focusin":
							u = "focus", l = ar;
							break;
						case "focusout":
							u = "blur", l = ar;
							break;
						case "beforeblur":
						case "afterblur":
							l = ar;
							break;
						case "click": if (n.button === 2) break a;
						case "auxclick":
						case "dblclick":
						case "mousedown":
						case "mousemove":
						case "mouseup":
						case "mouseout":
						case "mouseover":
						case "contextmenu":
							l = rr;
							break;
						case "drag":
						case "dragend":
						case "dragenter":
						case "dragexit":
						case "dragleave":
						case "dragover":
						case "dragstart":
						case "drop":
							l = ir;
							break;
						case "touchcancel":
						case "touchend":
						case "touchmove":
						case "touchstart":
							l = D;
							break;
						case mi:
						case hi:
						case gi:
							l = or;
							break;
						case bi:
							l = _r;
							break;
						case "scroll":
						case "scrollend":
							l = Qn;
							break;
						case "wheel":
							l = vr;
							break;
						case "copy":
						case "cut":
						case "paste":
							l = sr;
							break;
						case "gotpointercapture":
						case "lostpointercapture":
						case "pointercancel":
						case "pointerdown":
						case "pointermove":
						case "pointerout":
						case "pointerover":
						case "pointerup":
							l = hr;
							break;
						case "submit":
							l = gr;
							break;
						case "toggle":
						case "beforetoggle": l = yr;
					}
					var d = !!(t & 4), f = !d && (e === "scroll" || e === "scrollend"), p = d ? c === null ? null : c + "Capture" : c;
					d = [];
					for (var m = r, h; m !== null;) {
						var g = m;
						if (h = g.stateNode, g = g.tag, g !== 5 && g !== 26 && g !== 27 || h === null || p === null || (g = Ln(m, p), g != null && d.push(qf(m, g, h))), f) break;
						m = m.return;
					}
					0 < d.length && (c = new l(c, u, null, n, i), s.push({
						event: c,
						listeners: d
					}));
				}
			}
			if (!(t & 7)) {
				a: {
					if (l = e === "mouseover" || e === "pointerover", c = e === "mouseout" || e === "pointerout", l && n !== An && (u = n.relatedTarget || n.fromElement) && (Ut(u) || u[Ft])) break a;
					(c || l) && (u = i.window === i ? i : (l = i.ownerDocument) ? l.defaultView || l.parentWindow : window, c ? (l = n.relatedTarget || n.toElement, c = r, l = l ? Ut(l) : null, l !== null && (f = o(l), d = l.tag, l !== f || d !== 5 && d !== 27 && d !== 6) && (l = null)) : (c = null, l = r), c !== l && (d = rr, g = "onMouseLeave", p = "onMouseEnter", m = "mouse", (e === "pointerout" || e === "pointerover") && (d = hr, g = "onPointerLeave", p = "onPointerEnter", m = "pointer"), f = c == null ? u : Gt(c), h = l == null ? u : Gt(l), u = new d(g, m + "leave", c, n, i), u.target = f, u.relatedTarget = h, g = null, Ut(i) === r && (d = new d(p, m + "enter", l, n, i), d.target = h, d.relatedTarget = f, g = d), f = g, d = c && l ? re(c, l, Yf) : null, c !== null && Xf(s, u, c, d, !1), l !== null && f !== null && Xf(s, f, l, d, !0)));
				}
				a: {
					if (c = r ? Gt(r) : window, l = c.nodeName && c.nodeName.toLowerCase(), l === "select" || l === "input" && c.type === "file") var _ = Lr;
					else if (Nr(c)) {
						if (Rr) _ = qr;
						else {
							_ = Gr;
							var v = Wr;
						}
					} else l = c.nodeName, !l || l.toLowerCase() !== "input" || c.type !== "checkbox" && c.type !== "radio" ? r && Tn(r.elementType) && (_ = Lr) : _ = Kr;
					if (_ &&= _(e, r)) {
						Pr(s, _, n, i);
						break a;
					}
					v && v(e, c, r);
				}
				switch (v = r ? Gt(r) : window, e) {
					case "focusin":
						(Nr(v) || v.contentEditable === "true") && (ii = v, ai = r, oi = null);
						break;
					case "focusout":
						oi = ai = ii = null;
						break;
					case "mousedown":
						si = !0;
						break;
					case "contextmenu":
					case "mouseup":
					case "dragend":
						si = !1, ci(s, n, i);
						break;
					case "selectionchange": if (ri) break;
					case "keydown":
					case "keyup": ci(s, n, i);
				}
				var y;
				if (xr) b: {
					switch (e) {
						case "compositionstart":
							var b = "onCompositionStart";
							break b;
						case "compositionend":
							b = "onCompositionEnd";
							break b;
						case "compositionupdate":
							b = "onCompositionUpdate";
							break b;
					}
					b = void 0;
				}
				else kr ? Dr(e, n) && (b = "onCompositionEnd") : e === "keydown" && n.keyCode === 229 && (b = "onCompositionStart");
				b && (wr && n.locale !== "ko" && (kr || b !== "onCompositionStart" ? b === "onCompositionEnd" && kr && (y = Wn()) : (Vn = i, Hn = "value" in Vn ? Vn.value : Vn.textContent, kr = !0)), v = Jf(r, b), 0 < v.length && (b = new cr(b, e, null, n, i), s.push({
					event: b,
					listeners: v
				}), y ? b.data = y : (y = Or(n), y !== null && (b.data = y)))), (y = Cr ? Ar(e, n) : jr(e, n)) && (b = Jf(r, "onBeforeInput"), 0 < b.length && (v = new cr("onBeforeInput", "beforeinput", null, n, i), s.push({
					event: v,
					listeners: b
				}), v.data = y)), If(s, e, r, n, i);
			}
			Vf(s, t);
		});
	}
	function qf(e, t, n) {
		return {
			instance: e,
			listener: t,
			currentTarget: n
		};
	}
	function Jf(e, t) {
		for (var n = t + "Capture", r = []; e !== null;) {
			var i = e, a = i.stateNode;
			if (i = i.tag, i !== 5 && i !== 26 && i !== 27 || a === null || (i = Ln(e, n), i != null && r.unshift(qf(e, i, a)), i = Ln(e, t), i != null && r.push(qf(e, i, a))), e.tag === 3) return r;
			e = e.return;
		}
		return [];
	}
	function Yf(e) {
		if (e === null) return null;
		do
			e = e.return;
		while (e && e.tag !== 5 && e.tag !== 27);
		return e || null;
	}
	function Xf(e, t, n, r, i) {
		for (var a = t._reactName, o = []; n !== null && n !== r;) {
			var s = n, c = s.alternate, l = s.stateNode;
			if (s = s.tag, c !== null && c === r) break;
			s !== 5 && s !== 26 && s !== 27 || l === null || (c = l, i ? (l = Ln(n, a), l != null && o.unshift(qf(n, l, c))) : i || (l = Ln(n, a), l != null && o.push(qf(n, l, c)))), n = n.return;
		}
		o.length !== 0 && e.push({
			event: t,
			listeners: o
		});
	}
	var Zf = /\r\n?/g, Qf = /\u0000|\uFFFD/g;
	function $f(e) {
		return (typeof e == "string" ? e : "" + e).replace(Zf, "\n").replace(Qf, "");
	}
	function ep(e, t) {
		return t = $f(t), $f(e) === t;
	}
	function $(e, t, n, r, a, o) {
		switch (n) {
			case "children":
				if (typeof r == "string") t === "body" || t === "textarea" && r === "" || xn(e, r);
				else if (typeof r == "number" || typeof r == "bigint") t !== "body" && xn(e, "" + r);
				else return;
				break;
			case "className":
				on(e, "class", r);
				break;
			case "tabIndex":
				on(e, "tabindex", r);
				break;
			case "dir":
			case "role":
			case "viewBox":
			case "width":
			case "height":
				on(e, n, r);
				break;
			case "style":
				wn(e, r, o);
				return;
			case "data": if (t !== "object") {
				on(e, "data", r);
				break;
			}
			case "src":
			case "href":
				if (r === "" && (t !== "a" || n !== "href") || r == null || typeof r == "function" || typeof r == "symbol" || typeof r == "boolean") {
					e.removeAttribute(n);
					break;
				}
				r = On(r), e.setAttribute(n, r);
				break;
			case "action":
			case "formAction":
				if (typeof r == "function") {
					e.setAttribute(n, "javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')");
					break;
				}
				if (typeof o == "function" && (n === "formAction" ? (t !== "input" && $(e, t, "name", a.name, a, null), $(e, t, "formEncType", a.formEncType, a, null), $(e, t, "formMethod", a.formMethod, a, null), $(e, t, "formTarget", a.formTarget, a, null)) : ($(e, t, "encType", a.encType, a, null), $(e, t, "method", a.method, a, null), $(e, t, "target", a.target, a, null))), r == null || typeof r == "symbol" || typeof r == "boolean") {
					e.removeAttribute(n);
					break;
				}
				r = On(r), e.setAttribute(n, r);
				break;
			case "onClick":
				r != null && (e.onclick = kn);
				return;
			case "onScroll":
				r != null && Q("scroll", e);
				return;
			case "onScrollEnd":
				r != null && Q("scrollend", e);
				return;
			case "dangerouslySetInnerHTML":
				if (r != null) {
					if (typeof r != "object" || !("__html" in r)) throw Error(i(61));
					if (n = r.__html, n != null) {
						if (a.children != null) throw Error(i(60));
						o?.__html !== n && (e.innerHTML = n);
					}
				}
				break;
			case "multiple":
				e.multiple = r && typeof r != "function" && typeof r != "symbol";
				break;
			case "muted":
				e.muted = r && typeof r != "function" && typeof r != "symbol";
				break;
			case "suppressContentEditableWarning":
			case "suppressHydrationWarning":
			case "defaultValue":
			case "defaultChecked":
			case "innerHTML":
			case "ref": break;
			case "autoFocus": break;
			case "xlinkHref":
				if (r == null || typeof r == "function" || typeof r == "boolean" || typeof r == "symbol") {
					e.removeAttribute("xlink:href");
					break;
				}
				n = On(r), e.setAttributeNS("http://www.w3.org/1999/xlink", "xlink:href", n);
				break;
			case "contentEditable":
			case "spellCheck":
			case "draggable":
			case "value":
			case "autoReverse":
			case "externalResourcesRequired":
			case "focusable":
			case "preserveAlpha":
				r != null && typeof r != "function" && typeof r != "symbol" ? e.setAttribute(n, r) : e.removeAttribute(n);
				break;
			case "inert":
			case "allowFullScreen":
			case "async":
			case "autoPlay":
			case "controls":
			case "credentialless":
			case "default":
			case "defer":
			case "disabled":
			case "disablePictureInPicture":
			case "disableRemotePlayback":
			case "formNoValidate":
			case "hidden":
			case "loop":
			case "noModule":
			case "noValidate":
			case "open":
			case "playsInline":
			case "readOnly":
			case "required":
			case "reversed":
			case "scoped":
			case "seamless":
			case "itemScope":
				r && typeof r != "function" && typeof r != "symbol" ? e.setAttribute(n, "") : e.removeAttribute(n);
				break;
			case "capture":
			case "download":
				!0 === r ? e.setAttribute(n, "") : !1 !== r && r != null && typeof r != "function" && typeof r != "symbol" ? e.setAttribute(n, r) : e.removeAttribute(n);
				break;
			case "cols":
			case "rows":
			case "size":
			case "span":
				r != null && typeof r != "function" && typeof r != "symbol" && !isNaN(r) && 1 <= r ? e.setAttribute(n, r) : e.removeAttribute(n);
				break;
			case "rowSpan":
			case "start":
				r == null || typeof r == "function" || typeof r == "symbol" || isNaN(r) ? e.removeAttribute(n) : e.setAttribute(n, r);
				break;
			case "popover":
				Q("beforetoggle", e), Q("toggle", e), an(e, "popover", r);
				break;
			case "xlinkActuate":
				sn(e, "http://www.w3.org/1999/xlink", "xlink:actuate", r);
				break;
			case "xlinkArcrole":
				sn(e, "http://www.w3.org/1999/xlink", "xlink:arcrole", r);
				break;
			case "xlinkRole":
				sn(e, "http://www.w3.org/1999/xlink", "xlink:role", r);
				break;
			case "xlinkShow":
				sn(e, "http://www.w3.org/1999/xlink", "xlink:show", r);
				break;
			case "xlinkTitle":
				sn(e, "http://www.w3.org/1999/xlink", "xlink:title", r);
				break;
			case "xlinkType":
				sn(e, "http://www.w3.org/1999/xlink", "xlink:type", r);
				break;
			case "xmlBase":
				sn(e, "http://www.w3.org/XML/1998/namespace", "xml:base", r);
				break;
			case "xmlLang":
				sn(e, "http://www.w3.org/XML/1998/namespace", "xml:lang", r);
				break;
			case "xmlSpace":
				sn(e, "http://www.w3.org/XML/1998/namespace", "xml:space", r);
				break;
			case "is":
				an(e, "is", r);
				break;
			case "innerText":
			case "textContent": return;
			default: if (!(2 < n.length) || n[0] !== "o" && n[0] !== "O" || n[1] !== "n" && n[1] !== "N") n = En.get(n) || n, an(e, n, r);
			else return;
		}
		E = !0;
	}
	function tp(e, t, n, r, a, o) {
		switch (n) {
			case "style":
				wn(e, r, o);
				return;
			case "dangerouslySetInnerHTML":
				if (r != null) {
					if (typeof r != "object" || !("__html" in r)) throw Error(i(61));
					if (n = r.__html, n != null) {
						if (a.children != null) throw Error(i(60));
						o?.__html !== n && (e.innerHTML = n);
					}
				}
				break;
			case "children":
				if (typeof r == "string") xn(e, r);
				else if (typeof r == "number" || typeof r == "bigint") xn(e, "" + r);
				else return;
				break;
			case "onScroll":
				r != null && Q("scroll", e);
				return;
			case "onScrollEnd":
				r != null && Q("scrollend", e);
				return;
			case "onClick":
				r != null && (e.onclick = kn);
				return;
			case "suppressContentEditableWarning":
			case "suppressHydrationWarning":
			case "innerHTML":
			case "ref": return;
			case "innerText":
			case "textContent": return;
			default:
				if (!Xt.hasOwnProperty(n)) a: {
					if (n[0] === "o" && n[1] === "n" && (a = n.endsWith("Capture"), o = n.slice(2, a ? n.length - 7 : void 0), t = e[Pt] || null, t = t == null ? null : t[n], typeof t == "function" && e.removeEventListener(o, t, a), typeof r == "function")) {
						typeof t != "function" && t !== null && (n in e ? e[n] = null : e.hasAttribute(n) && e.removeAttribute(n)), e.addEventListener(o, r, a);
						break a;
					}
					E = !0, n in e ? e[n] = r : !0 === r ? e.setAttribute(n, "") : an(e, n, r);
				}
				return;
		}
		E = !0;
	}
	function np(e, t, n) {
		switch (t) {
			case "div":
			case "span":
			case "svg":
			case "path":
			case "a":
			case "g":
			case "p":
			case "li": break;
			case "img":
				Q("error", e), Q("load", e);
				var r = !1, a = !1, o;
				for (o in n) if (n.hasOwnProperty(o)) {
					var s = n[o];
					if (s != null) switch (o) {
						case "src":
							r = !0;
							break;
						case "srcSet":
							a = !0;
							break;
						case "children":
						case "dangerouslySetInnerHTML": throw Error(i(137, t));
						default: $(e, t, o, s, n, null);
					}
				}
				a && $(e, t, "srcSet", n.srcSet, n, null), r && $(e, t, "src", n.src, n, null);
				return;
			case "input":
				Q("invalid", e);
				var c = o = s = a = null, l = null, u = null;
				for (r in n) if (n.hasOwnProperty(r)) {
					var d = n[r];
					if (d != null) switch (r) {
						case "name":
							a = d;
							break;
						case "type":
							s = d;
							break;
						case "checked":
							l = d;
							break;
						case "defaultChecked":
							u = d;
							break;
						case "value":
							o = d;
							break;
						case "defaultValue":
							c = d;
							break;
						case "children":
						case "dangerouslySetInnerHTML":
							if (d != null) throw Error(i(137, t));
							break;
						default: $(e, t, r, d, n, null);
					}
				}
				gn(e, o, c, l, u, s, a, !1);
				return;
			case "select":
				for (a in Q("invalid", e), r = s = o = null, n) if (n.hasOwnProperty(a) && (c = n[a], c != null)) switch (a) {
					case "value":
						o = c;
						break;
					case "defaultValue":
						s = c;
						break;
					case "multiple": r = c;
					default: $(e, t, a, c, n, null);
				}
				t = o, n = s, e.multiple = !!r, t == null ? n != null && vn(e, !!r, n, !0) : vn(e, !!r, t, !1);
				return;
			case "textarea":
				for (s in Q("invalid", e), o = a = r = null, n) if (n.hasOwnProperty(s) && (c = n[s], c != null)) switch (s) {
					case "value":
						r = c;
						break;
					case "defaultValue":
						a = c;
						break;
					case "children":
						o = c;
						break;
					case "dangerouslySetInnerHTML":
						if (c != null) throw Error(i(91));
						break;
					default: $(e, t, s, c, n, null);
				}
				bn(e, r, a, o);
				return;
			case "option":
				for (l in n) if (n.hasOwnProperty(l) && (r = n[l], r != null)) switch (l) {
					case "selected":
						e.selected = r && typeof r != "function" && typeof r != "symbol";
						break;
					default: $(e, t, l, r, n, null);
				}
				return;
			case "dialog":
				Q("beforetoggle", e), Q("toggle", e), Q("cancel", e), Q("close", e);
				break;
			case "iframe":
			case "object":
				Q("load", e);
				break;
			case "video":
			case "audio":
				for (r = 0; r < zf.length; r++) Q(zf[r], e);
				break;
			case "image":
				Q("error", e), Q("load", e);
				break;
			case "details":
				Q("toggle", e);
				break;
			case "embed":
			case "source":
			case "link": Q("error", e), Q("load", e);
			case "area":
			case "base":
			case "br":
			case "col":
			case "hr":
			case "keygen":
			case "meta":
			case "param":
			case "track":
			case "wbr":
			case "menuitem":
				for (u in n) if (n.hasOwnProperty(u) && (r = n[u], r != null)) switch (u) {
					case "children":
					case "dangerouslySetInnerHTML": throw Error(i(137, t));
					default: $(e, t, u, r, n, null);
				}
				return;
			default: if (Tn(t)) {
				for (d in n) n.hasOwnProperty(d) && (r = n[d], r !== void 0 && tp(e, t, d, r, n, void 0));
				return;
			}
		}
		for (c in n) n.hasOwnProperty(c) && (r = n[c], r != null && $(e, t, c, r, n, null));
	}
	var rp = {};
	function ip(e, t, n, r) {
		switch (t) {
			case "div":
			case "span":
			case "svg":
			case "path":
			case "a":
			case "g":
			case "p":
			case "li": break;
			case "input":
				var a = null, o = null, s = null, c = null, l = null, u = null, d = null;
				for (m in n) {
					var f = n[m];
					if (n.hasOwnProperty(m) && f != null) switch (m) {
						case "checked": break;
						case "value": break;
						case "defaultValue": l = f;
						default: r.hasOwnProperty(m) || $(e, t, m, null, r, f);
					}
				}
				for (var p in r) {
					var m = r[p];
					if (f = n[p], r.hasOwnProperty(p) && (m != null || f != null)) switch (p) {
						case "type":
							m !== f && (E = !0), o = m;
							break;
						case "name":
							m !== f && (E = !0), a = m;
							break;
						case "checked":
							m !== f && (E = !0), u = m;
							break;
						case "defaultChecked":
							m !== f && (E = !0), d = m;
							break;
						case "value":
							m !== f && (E = !0), s = m;
							break;
						case "defaultValue":
							m !== f && (E = !0), c = m;
							break;
						case "children":
						case "dangerouslySetInnerHTML":
							if (m != null) throw Error(i(137, t));
							break;
						default: m !== f && $(e, t, p, m, r, f);
					}
				}
				hn(e, s, c, l, u, d, o, a);
				return;
			case "select":
				for (o in m = s = c = p = null, n) if (l = n[o], n.hasOwnProperty(o) && l != null) switch (o) {
					case "value": break;
					case "multiple": m = l;
					default: r.hasOwnProperty(o) || $(e, t, o, null, r, l);
				}
				for (a in r) if (o = r[a], l = n[a], r.hasOwnProperty(a) && (o != null || l != null)) switch (a) {
					case "value":
						o !== l && (E = !0), p = o;
						break;
					case "defaultValue":
						o !== l && (E = !0), c = o;
						break;
					case "multiple": o !== l && (E = !0), s = o;
					default: o !== l && $(e, t, a, o, r, l);
				}
				t = c, n = s, r = m, p == null ? !!r != !!n && (t == null ? vn(e, !!n, n ? [] : "", !1) : vn(e, !!n, t, !0)) : vn(e, !!n, p, !1);
				return;
			case "textarea":
				for (c in m = p = null, n) if (a = n[c], n.hasOwnProperty(c) && a != null && !r.hasOwnProperty(c)) switch (c) {
					case "value": break;
					case "children": break;
					default: $(e, t, c, null, r, a);
				}
				for (s in r) if (a = r[s], o = n[s], r.hasOwnProperty(s) && (a != null || o != null)) switch (s) {
					case "value":
						a !== o && (E = !0), p = a;
						break;
					case "defaultValue":
						a !== o && (E = !0), m = a;
						break;
					case "children": break;
					case "dangerouslySetInnerHTML":
						if (a != null) throw Error(i(91));
						break;
					default: a !== o && $(e, t, s, a, r, o);
				}
				yn(e, p, m);
				return;
			case "option":
				for (var h in n) if (p = n[h], n.hasOwnProperty(h) && p != null && !r.hasOwnProperty(h)) switch (h) {
					case "selected":
						e.selected = !1;
						break;
					default: $(e, t, h, null, r, p);
				}
				for (l in r) if (p = r[l], m = n[l], r.hasOwnProperty(l) && p !== m && (p != null || m != null)) switch (l) {
					case "selected":
						p !== m && (E = !0), e.selected = p && typeof p != "function" && typeof p != "symbol";
						break;
					default: $(e, t, l, p, r, m);
				}
				return;
			case "img":
			case "link":
			case "area":
			case "base":
			case "br":
			case "col":
			case "embed":
			case "hr":
			case "keygen":
			case "meta":
			case "param":
			case "source":
			case "track":
			case "wbr":
			case "menuitem":
				for (var g in n) p = n[g], n.hasOwnProperty(g) && p != null && !r.hasOwnProperty(g) && $(e, t, g, null, r, p);
				for (u in r) if (p = r[u], m = n[u], r.hasOwnProperty(u) && p !== m && (p != null || m != null)) switch (u) {
					case "children":
					case "dangerouslySetInnerHTML":
						if (p != null) throw Error(i(137, t));
						break;
					default: $(e, t, u, p, r, m);
				}
				return;
			default: if (Tn(t)) {
				for (var _ in n) p = n[_], n.hasOwnProperty(_) && p !== void 0 && !r.hasOwnProperty(_) && tp(e, t, _, void 0, r, p);
				for (d in r) p = r[d], m = n[d], !r.hasOwnProperty(d) || p === m || p === void 0 && m === void 0 || tp(e, t, d, p, r, m);
				return;
			}
		}
		for (var v in n) p = n[v], n.hasOwnProperty(v) && p != null && !r.hasOwnProperty(v) && $(e, t, v, null, r, p);
		for (f in r) p = r[f], m = n[f], !r.hasOwnProperty(f) || p === m || p == null && m == null || $(e, t, f, p, r, m);
	}
	function ap(e) {
		switch (e) {
			case "css":
			case "script":
			case "font":
			case "img":
			case "image":
			case "input":
			case "link": return !0;
			default: return !1;
		}
	}
	function op() {
		if (typeof performance.getEntriesByType == "function") {
			for (var e = 0, t = 0, n = performance.getEntriesByType("resource"), r = 0; r < n.length; r++) {
				var i = n[r], a = i.transferSize, o = i.initiatorType, s = i.duration;
				if (a && s && ap(o)) {
					for (o = 0, s = i.responseEnd, r += 1; r < n.length; r++) {
						var c = n[r], l = c.startTime;
						if (l > s) break;
						var u = c.transferSize, d = c.initiatorType;
						u && ap(d) && (c = c.responseEnd, o += u * (c < s ? 1 : (s - l) / (c - l)));
					}
					if (--r, t += 8 * (a + o) / (i.duration / 1e3), e++, 10 < e) break;
				}
			}
			if (0 < e) return t / e / 1e6;
		}
		return navigator.connection && (e = navigator.connection.downlink, typeof e == "number") ? e : 5;
	}
	var sp = null, cp = null;
	function lp(e) {
		return e.nodeType === 9 ? e : e.ownerDocument;
	}
	function up(e) {
		switch (e) {
			case "http://www.w3.org/2000/svg": return 1;
			case "http://www.w3.org/1998/Math/MathML": return 2;
			default: return 0;
		}
	}
	function dp(e, t) {
		if (e === 0) switch (t) {
			case "svg": return 1;
			case "math": return 2;
			default: return 0;
		}
		return e === 1 && t === "foreignObject" ? 0 : e;
	}
	function fp(e, t, n, r) {
		return n = lp(n).createElement(e), n[Nt] = r, n[Pt] = t, np(n, e, t), qt(n), n;
	}
	function pp(e, t) {
		return e === "textarea" || e === "noscript" || typeof t.children == "string" || typeof t.children == "number" || typeof t.children == "bigint" || typeof t.dangerouslySetInnerHTML == "object" && t.dangerouslySetInnerHTML !== null && t.dangerouslySetInnerHTML.__html != null;
	}
	var mp = null;
	function hp() {
		var e = window.event;
		return e && e.type === "popstate" ? e !== mp && (mp = e, !0) : (mp = null, !1);
	}
	var gp = typeof setTimeout == "function" ? setTimeout : void 0, _p = typeof clearTimeout == "function" ? clearTimeout : void 0, vp = typeof Promise == "function" ? Promise : void 0, yp = typeof requestAnimationFrame == "function" ? requestAnimationFrame : gp, bp = typeof queueMicrotask == "function" ? queueMicrotask : vp === void 0 ? gp : function(e) {
		return vp.resolve(null).then(e).catch(xp);
	};
	function xp(e) {
		setTimeout(function() {
			throw e;
		});
	}
	function Sp(e) {
		return e === "head";
	}
	function Cp(e, t) {
		var n = t, r = 0;
		do {
			var i = n.nextSibling;
			if (e.removeChild(n), i && i.nodeType === 8) {
				if (n = i.data, n === "/$" || n === "/&") {
					if (r === 0) {
						e.removeChild(i), Hh(t);
						return;
					}
					r--;
				} else if (n === "$" || n === "$?" || n === "$~" || n === "$!" || n === "&") r++;
				else if (n === "html") _m(e.ownerDocument.documentElement);
				else if (n === "head") {
					n = e.ownerDocument.head, _m(n);
					for (var a = n.firstChild; a;) {
						var o = a.nextSibling, s = a.nodeName;
						a[Bt] || s === "SCRIPT" || s === "STYLE" || s === "LINK" && a.rel.toLowerCase() === "stylesheet" || n.removeChild(a), a = o;
					}
				} else n === "body" && _m(e.ownerDocument.body);
			}
			n = i;
		} while (n);
		Hh(t);
	}
	function wp(e, t) {
		var n = e;
		e = 0;
		do {
			var r = n.nextSibling;
			if (n.nodeType === 1 ? t ? (n._stashedDisplay = n.style.display, n.style.display = "none") : (n.style.display = n._stashedDisplay || "", n.getAttribute("style") === "" && n.removeAttribute("style")) : n.nodeType === 3 && (t ? (n._stashedText = n.nodeValue, n.nodeValue = "") : n.nodeValue = n._stashedText || ""), r && r.nodeType === 8) {
				if (n = r.data, n === "/$") {
					if (e === 0) break;
					e--;
				} else n !== "$" && n !== "$?" && n !== "$~" && n !== "$!" || e++;
			}
			n = r;
		} while (n);
	}
	function Tp(e, t, n) {
		if (t = CSS.escape(t) === t ? t : "r-" + btoa(t).replace(/=/g, ""), e.style.viewTransitionName = t, n != null && (e.style.viewTransitionClass = n), n = getComputedStyle(e), n.display === "inline") {
			if (t = e.getClientRects(), t.length === 1) var r = 1;
			else for (var i = r = 0; i < t.length; i++) {
				var a = t[i];
				0 < a.width && 0 < a.height && r++;
			}
			r === 1 && (e = e.style, e.display = t.length === 1 ? "inline-block" : "block", e.marginTop = "-" + n.paddingTop, e.marginBottom = "-" + n.paddingBottom);
		}
	}
	function Ep(e, t) {
		e = e.style, t = t.style;
		var n = t == null ? null : t.hasOwnProperty("viewTransitionName") ? t.viewTransitionName : t.hasOwnProperty("view-transition-name") ? t["view-transition-name"] : null;
		e.viewTransitionName = n == null || typeof n == "boolean" ? "" : ("" + n).trim(), n = t == null ? null : t.hasOwnProperty("viewTransitionClass") ? t.viewTransitionClass : t.hasOwnProperty("view-transition-class") ? t["view-transition-class"] : null, e.viewTransitionClass = n == null || typeof n == "boolean" ? "" : ("" + n).trim(), e.display === "inline-block" && (t == null ? e.display = e.margin = "" : (n = t.display, e.display = n == null || typeof n == "boolean" ? "" : n, n = t.margin, n == null ? (n = t.hasOwnProperty("marginTop") ? t.marginTop : t["margin-top"], e.marginTop = n == null || typeof n == "boolean" ? "" : n, t = t.hasOwnProperty("marginBottom") ? t.marginBottom : t["margin-bottom"], e.marginBottom = t == null || typeof t == "boolean" ? "" : t) : e.margin = n));
	}
	function Dp(e, t, n) {
		return n = n.ownerDocument.defaultView, {
			rect: e,
			abs: t.position === "absolute" || t.position === "fixed",
			clip: t.clipPath !== "none" || t.overflow !== "visible" || t.filter !== "none" || t.mask !== "none" || t.mask !== "none" || t.borderRadius !== "0px",
			view: 0 <= e.bottom && 0 <= e.right && e.top <= n.innerHeight && e.left <= n.innerWidth
		};
	}
	function Op(e) {
		return Dp(e.getBoundingClientRect(), getComputedStyle(e), e);
	}
	function kp(e) {
		var t = e.getBoundingClientRect();
		t = new DOMRect(t.x + 2e4, t.y + 2e4, t.width, t.height);
		var n = getComputedStyle(e);
		return Dp(t, n, e);
	}
	function Ap(e) {
		return e.documentElement.clientHeight;
	}
	function jp(e) {
		this.addEventListener("load", e), this.addEventListener("error", e);
	}
	function Mp(e, t, n, r, i, a, o, s, c) {
		var l = t.nodeType === 9 ? t : t.ownerDocument;
		try {
			var u = l.startViewTransition({
				update: function() {
					var t = l.defaultView, n = t.navigation && t.navigation.transition, o = l.fonts.status;
					r();
					var s = [];
					if (o === "loaded" && (Ap(l), l.fonts.status === "loading" && s.push(l.fonts.ready)), o = s.length, e !== null) for (var c = e.suspenseyImages, u = 0, d = 0; d < c.length; d++) {
						var f = c[d];
						if (!f.complete) {
							var p = f.getBoundingClientRect();
							if (0 < p.bottom && 0 < p.right && p.top < t.innerHeight && p.left < t.innerWidth) {
								if (u += Xm(f), u > $m) {
									s.length = o;
									break;
								}
								f = new Promise(jp.bind(f)), s.push(f);
							}
						}
					}
					if (0 < s.length) return t = Promise.race([Promise.all(s), new Promise(function(e) {
						return setTimeout(e, 500);
					})]).then(i, i), (n ? Promise.allSettled([n.finished, t]) : t).then(a, a);
					if (i(), n) return n.finished.then(a, a);
					a();
				},
				types: n
			});
			l.__reactViewTransition = u;
			var d = [];
			return u.ready.then(function() {
				for (var e = l.documentElement.getAnimations({ subtree: !0 }), t = 0; t < e.length; t++) {
					var n = e[t], r = n.effect, i = r.pseudoElement;
					if (i != null && i.startsWith("::view-transition")) {
						d.push(n), n = r.getKeyframes();
						for (var a = i = void 0, s = !0, c = 0; c < n.length; c++) {
							var u = n[c], f = u.width;
							if (i === void 0) i = f;
							else if (i !== f) {
								s = !1;
								break;
							}
							if (f = u.height, a === void 0) a = f;
							else if (a !== f) {
								s = !1;
								break;
							}
							delete u.width, delete u.height, u.transform === "none" && delete u.transform;
						}
						s && i !== void 0 && a !== void 0 && (r.setKeyframes(n), s = getComputedStyle(r.target, r.pseudoElement), s.width !== i || s.height !== a) && (s = n[0], s.width = i, s.height = a, s = n[n.length - 1], s.width = i, s.height = a, r.setKeyframes(n));
					}
				}
				o();
			}, function(e) {
				l.__reactViewTransition === u && (l.__reactViewTransition = null);
				try {
					if (typeof e == "object" && e) switch (e.name) {
						case "InvalidStateError": (e.message === "View transition was skipped because document visibility state is hidden." || e.message === "Skipping view transition because document visibility state has become hidden." || e.message === "Skipping view transition because viewport size changed." || e.message === "Transition was aborted because of invalid state") && (e = null);
					}
					e !== null && c(e);
				} finally {
					r(), i(), o();
				}
			}), u.finished.finally(function() {
				for (var e = 0; e < d.length; e++) d[e].cancel();
				l.__reactViewTransition === u && (l.__reactViewTransition = null), s();
			}), u;
		} catch {
			return r(), i(), o(), null;
		}
	}
	function Np(e, t) {
		this._scope = document.documentElement, this._selector = "::view-transition-" + e + "(" + t + ")";
	}
	Np.prototype.animate = function(e, t) {
		return t = typeof t == "number" ? { duration: t } : x({}, t), t.pseudoElement = this._selector, this._scope.animate(e, t);
	}, Np.prototype.getAnimations = function() {
		for (var e = this._scope, t = this._selector, n = e.getAnimations({ subtree: !0 }), r = [], i = 0; i < n.length; i++) {
			var a = n[i].effect;
			a !== null && a.target === e && a.pseudoElement === t && r.push(n[i]);
		}
		return r;
	}, Np.prototype.getComputedStyle = function() {
		return getComputedStyle(this._scope, this._selector);
	};
	function Pp(e) {
		return {
			name: e,
			group: new Np("group", e),
			imagePair: new Np("image-pair", e),
			old: new Np("old", e),
			new: new Np("new", e)
		};
	}
	function Fp(e) {
		this._fragmentFiber = e, this._observers = this._eventListeners = null;
	}
	Fp.prototype.addEventListener = function(e, t, n) {
		var r = null, i = null;
		if (!(n != null && typeof n != "boolean" && (r = n.signal || null, r !== null && r.aborted))) {
			this._eventListeners === null && (this._eventListeners = []);
			var a = this._eventListeners;
			if (Bp(a, e, t, n) === -1) {
				var o = this, s = t;
				n != null && typeof n != "boolean" && !0 === n.once && (s = function(r) {
					o.removeEventListener(e, t, n), typeof t == "function" ? t.call(this, r) : t.handleEvent(r);
				}), r !== null && (i = o.removeEventListener.bind(o, e, t, n), r.addEventListener("abort", i, { once: !0 }), i = r.removeEventListener.bind(r, "abort", i)), r = Rp(n), a.push({
					type: e,
					listener: t,
					optionsOrUseCapture: n,
					attachedListener: s,
					cleanup: i
				}), p(this._fragmentFiber.child, !1, Ip, e, s, r);
			}
			this._eventListeners = a;
		}
	};
	function Ip(e, t, n, r) {
		return v(e).addEventListener(t, n, r), !1;
	}
	Fp.prototype.removeEventListener = function(e, t, n) {
		var r = this._eventListeners;
		if (r !== null && (t = Bp(r, e, t, n), t !== -1)) {
			var i = r[t];
			n = i.attachedListener;
			var a = i.cleanup;
			i = Rp(i.optionsOrUseCapture), p(this._fragmentFiber.child, !1, Lp, e, n, i), r.splice(t, 1), a !== null && a();
		}
	};
	function Lp(e, t, n, r) {
		return v(e).removeEventListener(t, n, r), !1;
	}
	function Rp(e) {
		return e != null && typeof e != "boolean" && (!0 === e.once || e.signal instanceof AbortSignal) ? {
			capture: e.capture,
			passive: e.passive
		} : e;
	}
	function zp(e) {
		return e == null ? "c=0" : typeof e == "boolean" ? "c=" + (e ? "1" : "0") : "c=" + (e.capture ? "1" : "0");
	}
	function Bp(e, t, n, r) {
		if (e.length === 0) return -1;
		r = zp(r);
		for (var i = 0; i < e.length; i++) {
			var a = e[i];
			if (a.type === t && a.listener === n && zp(a.optionsOrUseCapture) === r) return i;
		}
		return -1;
	}
	Fp.prototype.dispatchEvent = function(e) {
		var t = m(this._fragmentFiber);
		if (t === null) return !0;
		t = v(t);
		var n = this._eventListeners;
		if (n !== null && 0 < n.length || !e.bubbles) {
			var r = t.nodeType === 9 ? t.createComment("") : document.createTextNode("");
			if (n) for (var i = 0; i < n.length; i++) {
				var a = n[i];
				r.addEventListener(a.type, a.attachedListener, Rp(a.optionsOrUseCapture));
			}
			if (t.appendChild(r), e = r.dispatchEvent(e), n) for (i = 0; i < n.length; i++) a = n[i], r.removeEventListener(a.type, a.attachedListener, Rp(a.optionsOrUseCapture));
			return t.removeChild(r), e;
		}
		return t.dispatchEvent(e);
	}, Fp.prototype.focus = function(e) {
		p(this._fragmentFiber.child, !0, Vp, e, void 0, void 0);
	};
	function Vp(e, t) {
		return e.tag !== 6 && (e = v(e), pm(e, t));
	}
	Fp.prototype.focusLast = function(e) {
		var t = [];
		p(this._fragmentFiber.child, !0, Hp, t, void 0, void 0);
		for (var n = t.length - 1; 0 <= n && !Vp(t[n], e); n--);
	};
	function Hp(e, t) {
		return t.push(e), !1;
	}
	Fp.prototype.blur = function() {
		var e = m(this._fragmentFiber);
		e !== null && (e = v(e), e = lp(e).activeElement, e !== null && p(this._fragmentFiber.child, !1, Up, e, void 0, void 0));
	};
	function Up(e, t) {
		return e.tag !== 6 && (e = v(e), e === t || e.contains(t) ? (t.blur(), !0) : !1);
	}
	Fp.prototype.observeUsing = function(e) {
		this._observers === null && (this._observers = /* @__PURE__ */ new Set()), this._observers.add(e), p(this._fragmentFiber.child, !1, Wp, e, void 0, void 0);
	};
	function Wp(e, t) {
		return e.tag === 6 || (e = v(e), t.observe(e)), !1;
	}
	Fp.prototype.unobserveUsing = function(e) {
		var t = this._observers;
		if (t !== null && t.has(e)) {
			t.delete(e), p(this._fragmentFiber.child, !1, Gp, e, void 0, void 0);
			for (var n = t = 0; n < Kp.length; n++) {
				var r = Kp[n];
				r.fragmentInstance === this && r.observer === e ? e.unobserve(r.instance) : Kp[t++] = r;
			}
			Kp.length = t;
		}
	};
	function Gp(e, t) {
		return e.tag === 6 || (e = v(e), t.unobserve(e)), !1;
	}
	var Kp = [], qp = !1;
	function Jp(e, t, n) {
		Kp.push({
			fragmentInstance: e,
			observer: t,
			instance: n
		}), qp || (qp = !0, mm(function() {
			qp = !1;
			var e = Kp;
			Kp = [];
			for (var t = 0; t < e.length; t++) {
				var n = e[t];
				n.observer.unobserve(n.instance);
			}
		}));
	}
	Fp.prototype.getClientRects = function() {
		var e = [];
		return p(this._fragmentFiber.child, !1, Yp, e, void 0, void 0), e;
	};
	function Yp(e, t) {
		if (e.tag === 6) {
			e = e.stateNode;
			var n = e.ownerDocument.createRange();
			n.selectNodeContents(e), t.push.apply(t, n.getClientRects());
		} else e = v(e), t.push.apply(t, e.getClientRects());
		return !1;
	}
	Fp.prototype.getRootNode = function(e) {
		var t = m(this._fragmentFiber);
		return t === null ? this : v(t).getRootNode(e);
	}, Fp.prototype.compareDocumentPosition = function(e) {
		var t = m(this._fragmentFiber);
		if (t === null) return Node.DOCUMENT_POSITION_DISCONNECTED;
		var n = [];
		p(this._fragmentFiber.child, !1, Hp, n, void 0, void 0);
		var r = v(t);
		if (n.length === 0) {
			if (n = r, h(this._fragmentFiber)) {
				a: {
					for (t = this._fragmentFiber.return; t !== null;) {
						if (t.tag === 4) {
							t = t.stateNode.containerInfo;
							break a;
						}
						if (t.tag === 3 || t.tag === 5 || t.tag === 27) break;
						t = t.return;
					}
					t = null;
				}
				t != null && (n = t);
			}
			t = this._fragmentFiber;
			var i = r = n.compareDocumentPosition(e);
			return n === e ? i = Node.DOCUMENT_POSITION_CONTAINS : r & Node.DOCUMENT_POSITION_CONTAINED_BY && (n = g(t)[1], n === null ? i = Node.DOCUMENT_POSITION_PRECEDING : (e = v(n).compareDocumentPosition(e), i = e === 0 || e & Node.DOCUMENT_POSITION_FOLLOWING ? Node.DOCUMENT_POSITION_FOLLOWING : Node.DOCUMENT_POSITION_PRECEDING)), i |= Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
		}
		t = v(n[0]), i = v(n[n.length - 1]);
		var a = h(this._fragmentFiber) ? t.parentElement : r;
		if (a == null) return Node.DOCUMENT_POSITION_DISCONNECTED;
		r = a.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_CONTAINED_BY, a = a.compareDocumentPosition(i) & Node.DOCUMENT_POSITION_CONTAINED_BY;
		var o = t.compareDocumentPosition(e), s = i.compareDocumentPosition(e), c = o & Node.DOCUMENT_POSITION_CONTAINED_BY || s & Node.DOCUMENT_POSITION_CONTAINED_BY;
		return s = r && a && o & Node.DOCUMENT_POSITION_FOLLOWING && s & Node.DOCUMENT_POSITION_PRECEDING, t = r && t === e || a && i === e || c || s ? Node.DOCUMENT_POSITION_CONTAINED_BY : !r && t === e || !a && i === e ? Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC : o, t & Node.DOCUMENT_POSITION_DISCONNECTED || t & Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC || Xp(t, this._fragmentFiber, n[0], n[n.length - 1], e) ? t : Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
	};
	function Xp(e, t, n, r, i) {
		var a = Ut(i);
		if (e & Node.DOCUMENT_POSITION_CONTAINED_BY) {
			if (n = !!a) a: {
				for (; a !== null;) {
					if (a.tag === 7 && (a === t || a.alternate === t)) {
						n = !0;
						break a;
					}
					a = a.return;
				}
				n = !1;
			}
			return n;
		}
		if (e & Node.DOCUMENT_POSITION_CONTAINS) {
			if (a === null) return a = i.ownerDocument, i === a || i === a.documentElement || i === a.body;
			a: {
				for (a = t, t = m(t); a !== null;) {
					if (!(a.tag !== 5 && a.tag !== 3 && a.tag !== 27 || a !== t && a.alternate !== t)) {
						a = !0;
						break a;
					}
					a = a.return;
				}
				a = !1;
			}
			return a;
		}
		return e & Node.DOCUMENT_POSITION_PRECEDING ? ((t = !!a) && !(t = a === n) && (t = re(n, a, ne), t === null ? t = !1 : (p(t, !0, ee, a, n), a = y, y = null, t = a !== null)), t) : e & Node.DOCUMENT_POSITION_FOLLOWING ? ((t = !!a) && !(t = a === r) && (t = re(r, a, ne), t === null ? t = !1 : (p(t, !0, te, a, r), a = y, b = y = null, t = a !== null)), t) : !1;
	}
	function Zp(e, t) {
		var n = e.ownerDocument.createRange();
		n.selectNodeContents(e), e = n.getBoundingClientRect(), window.scrollTo(window.scrollX + e.left, t ? window.scrollY + e.top : window.scrollY + e.bottom - window.innerHeight);
	}
	Fp.prototype.scrollIntoView = function(e) {
		if (typeof e == "object") throw Error(i(566));
		var t = [];
		p(this._fragmentFiber.child, !1, Hp, t, void 0, void 0);
		var n = !1 !== e;
		if (t.length === 0) {
			var r = g(this._fragmentFiber);
			if (r = n ? r[1] || r[0] || m(this._fragmentFiber) : r[0] || r[1], r === null) return;
			if (r.tag === 6) {
				e = v(r), Zp(e, n);
				return;
			}
			if (r = v(r), r.nodeType !== 9) {
				if (r.nodeType === 11) {
					n = "host" in r ? r.host : null, n !== null && n.scrollIntoView(e);
					return;
				}
				r.scrollIntoView(e);
			}
		}
		for (r = n ? t.length - 1 : 0; r !== (n ? -1 : t.length);) {
			var a = t[r];
			a.tag === 6 ? (a = v(a), Zp(a, n)) : v(a).scrollIntoView(e), r += n ? -1 : 1;
		}
	};
	function Qp(e, t) {
		return e = v(e), $p(e, t), !1;
	}
	function $p(e, t) {
		e.reactFragments ??= /* @__PURE__ */ new Set(), e.reactFragments.add(t);
	}
	function em(e, t) {
		var n = t._eventListeners;
		if (n !== null) for (var r = 0; r < n.length; r++) {
			var i = n[r];
			e.addEventListener(i.type, i.attachedListener, Rp(i.optionsOrUseCapture));
		}
		e.nodeType !== 3 && (n = t._observers, n !== null && n.forEach(function(n) {
			for (var r = 0, i = 0; i < Kp.length; i++) {
				var a = Kp[i];
				(a.fragmentInstance !== t || a.observer !== n || a.instance !== e) && (Kp[r++] = a);
			}
			Kp.length = r, n.observe(e);
		}), $p(e, t));
	}
	function tm(e, t) {
		var n = t._eventListeners;
		if (n !== null) for (var r = 0; r < n.length; r++) {
			var i = n[r];
			e.removeEventListener(i.type, i.attachedListener, Rp(i.optionsOrUseCapture));
		}
		e.nodeType !== 3 && (n = t._observers, n !== null && n.forEach(function(n) {
			typeof n.rootMargin == "string" ? Jp(t, n, e) : n.unobserve(e);
		}), e.reactFragments != null && e.reactFragments.delete(t));
	}
	function nm(e) {
		var t = e.firstChild;
		for (t && t.nodeType === 10 && (t = t.nextSibling); t;) {
			var n = t;
			switch (t = t.nextSibling, n.nodeName) {
				case "HTML":
				case "HEAD":
				case "BODY":
					nm(n), Ht(n);
					continue;
				case "SCRIPT":
				case "STYLE": continue;
				case "LINK": if (n.rel.toLowerCase() === "stylesheet") continue;
			}
			e.removeChild(n);
		}
	}
	function rm(e, t, n, r) {
		for (; e.nodeType === 1;) {
			var i = n;
			if (e.nodeName.toLowerCase() !== t.toLowerCase()) {
				if (!r && (e.nodeName !== "INPUT" || e.type !== "hidden")) break;
			} else if (!r) {
				if (t === "input" && e.type === "hidden") {
					var a = i.name == null ? null : "" + i.name;
					if (i.type === "hidden" && e.getAttribute("name") === a) return e;
				} else return e;
			} else if (!e[Bt]) switch (t) {
				case "meta":
					if (!e.hasAttribute("itemprop")) break;
					return e;
				case "link":
					if (a = e.getAttribute("rel"), a === "stylesheet" && e.hasAttribute("data-precedence") || a !== i.rel || e.getAttribute("href") !== (i.href == null || i.href === "" ? null : i.href) || e.getAttribute("crossorigin") !== (i.crossOrigin == null ? null : i.crossOrigin) || e.getAttribute("title") !== (i.title == null ? null : i.title)) break;
					return e;
				case "style":
					if (e.hasAttribute("data-precedence")) break;
					return e;
				case "script":
					if (a = e.getAttribute("src"), (a !== (i.src == null ? null : i.src) || e.getAttribute("type") !== (i.type == null ? null : i.type) || e.getAttribute("crossorigin") !== (i.crossOrigin == null ? null : i.crossOrigin)) && a && e.hasAttribute("async") && !e.hasAttribute("itemprop")) break;
					return e;
				default: return e;
			}
			if (e = lm(e.nextSibling), e === null) break;
		}
		return null;
	}
	function im(e, t, n) {
		if (t === "") return null;
		for (; e.nodeType !== 3;) if ((e.nodeType !== 1 || e.nodeName !== "INPUT" || e.type !== "hidden") && !n || (e = lm(e.nextSibling), e === null)) return null;
		return e;
	}
	function am(e, t) {
		for (; e.nodeType !== 8;) if ((e.nodeType !== 1 || e.nodeName !== "INPUT" || e.type !== "hidden") && !t || (e = lm(e.nextSibling), e === null)) return null;
		return e;
	}
	function om(e) {
		return e.data === "$?" || e.data === "$~";
	}
	function sm(e) {
		return e.data === "$!" || e.data === "$?" && e.ownerDocument.readyState !== "loading";
	}
	function cm(e, t) {
		var n = e.ownerDocument;
		if (e.data === "$~") e._reactRetry = t;
		else if (e.data !== "$?" || n.readyState !== "loading") t();
		else {
			var r = function() {
				t(), n.removeEventListener("DOMContentLoaded", r);
			};
			n.addEventListener("DOMContentLoaded", r), e._reactRetry = r;
		}
	}
	function lm(e) {
		for (; e != null; e = e.nextSibling) {
			var t = e.nodeType;
			if (t === 1 || t === 3) break;
			if (t === 8) {
				if (t = e.data, t === "$" || t === "$!" || t === "$?" || t === "$~" || t === "&" || t === "F!" || t === "F") break;
				if (t === "/$" || t === "/&") return null;
			}
		}
		return e;
	}
	var um = null;
	function dm(e) {
		e = e.nextSibling;
		for (var t = 0; e;) {
			if (e.nodeType === 8) {
				var n = e.data;
				if (n === "/$" || n === "/&") {
					if (t === 0) return lm(e.nextSibling);
					t--;
				} else n !== "$" && n !== "$!" && n !== "$?" && n !== "$~" && n !== "&" || t++;
			}
			e = e.nextSibling;
		}
		return null;
	}
	function fm(e) {
		e = e.previousSibling;
		for (var t = 0; e;) {
			if (e.nodeType === 8) {
				var n = e.data;
				if (n === "$" || n === "$!" || n === "$?" || n === "$~" || n === "&") {
					if (t === 0) return e;
					t--;
				} else n !== "/$" && n !== "/&" || t++;
			}
			e = e.previousSibling;
		}
		return null;
	}
	function pm(e, t) {
		function n() {
			r = !0;
		}
		if (e.ownerDocument.activeElement === e) return !0;
		var r = !1;
		try {
			e.ownerDocument.addEventListener("focus", n, !0), (e.focus || HTMLElement.prototype.focus).call(e, t);
		} finally {
			e.ownerDocument.removeEventListener("focus", n, !0);
		}
		return r;
	}
	function mm(e) {
		yp(function() {
			yp(function(t) {
				return e(t);
			});
		});
	}
	function hm(e, t, n) {
		switch (t = lp(n), e) {
			case "html":
				if (e = t.documentElement, !e) throw Error(i(452));
				return e;
			case "head":
				if (e = t.head, !e) throw Error(i(453));
				return e;
			case "body":
				if (e = t.body, !e) throw Error(i(454));
				return e;
			default: throw Error(i(451));
		}
	}
	function gm(e, t, n) {
		for (var r in n) {
			var i = n[r];
			n.hasOwnProperty(r) && i != null && $(e, t, r, null, rp, i);
		}
		n.dangerouslySetInnerHTML != null && (e.textContent = ""), e.onclick === kn && (e.onclick = null), Ht(e);
	}
	function _m(e) {
		for (var t = e.attributes; t.length;) e.removeAttributeNode(t[0]);
		Ht(e);
	}
	var vm = /* @__PURE__ */ new Map(), ym = /* @__PURE__ */ new Set();
	function bm(e) {
		if (typeof e.getRootNode == "function") {
			var t = e.getRootNode();
			if (t.nodeType === 9 || t.nodeType === 11) return t;
		}
		return e.nodeType === 9 ? e : e.ownerDocument;
	}
	var xm = C.d;
	C.d = {
		f: Sm,
		r: Cm,
		D: Em,
		C: Dm,
		L: Om,
		m: km,
		X: jm,
		S: Am,
		M: Mm
	};
	function Sm() {
		var e = xm.f(), t = zd();
		return e || t;
	}
	function Cm(e) {
		var t = Wt(e);
		t !== null && t.tag === 5 && t.type === "form" ? tc(t) : xm.r(e);
	}
	var wm = typeof document > "u" ? null : document;
	function Tm(e, t, n) {
		var r = wm;
		if (r && typeof t == "string" && t) {
			var i = mn(t);
			i = "link[rel=\"" + e + "\"][href=\"" + i + "\"]", typeof n == "string" && (i += "[crossorigin=\"" + n + "\"]"), ym.has(i) || (ym.add(i), e = {
				rel: e,
				crossOrigin: n,
				href: t
			}, r.querySelector(i) === null && (t = r.createElement("link"), np(t, "link", e), qt(t), r.head.appendChild(t)));
		}
	}
	function Em(e) {
		xm.D(e), Tm("dns-prefetch", e, null);
	}
	function Dm(e, t) {
		xm.C(e, t), Tm("preconnect", e, t);
	}
	function Om(e, t, n) {
		xm.L(e, t, n);
		var r = wm;
		if (r && e && t) {
			var i = "link[rel=\"preload\"][as=\"" + mn(t) + "\"]";
			t === "image" && n && n.imageSrcSet ? (i += "[imagesrcset=\"" + mn(n.imageSrcSet) + "\"]", typeof n.imageSizes == "string" && (i += "[imagesizes=\"" + mn(n.imageSizes) + "\"]")) : i += "[href=\"" + mn(e) + "\"]";
			var a = i;
			switch (t) {
				case "style":
					a = Pm(e);
					break;
				case "script": a = Rm(e);
			}
			if (!(vm.has(a) || (e = x({
				rel: "preload",
				href: t === "image" && n && n.imageSrcSet ? void 0 : e,
				as: t
			}, n), vm.set(a, e), r.querySelector(i) !== null || t === "style" && r.querySelector(Fm(a)) || t === "script" && r.querySelector(zm(a))))) {
				var o = r.createElement("link");
				np(o, "link", e), t === "style" && (o[Vt] = !0, o.onload = o.onerror = function() {
					Jt(o);
				}), qt(o), r.head.appendChild(o);
			}
		}
	}
	function km(e, t) {
		xm.m(e, t);
		var n = wm;
		if (n && e) {
			var r = t && typeof t.as == "string" ? t.as : "script", i = "link[rel=\"modulepreload\"][as=\"" + mn(r) + "\"][href=\"" + mn(e) + "\"]", a = i;
			switch (r) {
				case "audioworklet":
				case "paintworklet":
				case "serviceworker":
				case "sharedworker":
				case "worker":
				case "script": a = Rm(e);
			}
			if (!vm.has(a) && (e = x({
				rel: "modulepreload",
				href: e
			}, t), vm.set(a, e), n.querySelector(i) === null)) {
				switch (r) {
					case "audioworklet":
					case "paintworklet":
					case "serviceworker":
					case "sharedworker":
					case "worker":
					case "script": if (n.querySelector(zm(a))) return;
				}
				r = n.createElement("link"), np(r, "link", e), qt(r), n.head.appendChild(r);
			}
		}
	}
	function Am(e, t, n) {
		xm.S(e, t, n);
		var r = wm;
		if (r && e) {
			var i = Kt(r).hoistableStyles, a = Pm(e);
			t ||= "default";
			var o = i.get(a);
			if (!o) {
				var s = {
					loading: 0,
					preload: null
				};
				if (o = r.querySelector(Fm(a))) s.loading = 5;
				else {
					e = x({
						rel: "stylesheet",
						href: e,
						"data-precedence": t
					}, n), (n = vm.get(a)) && Hm(e, n);
					var c = o = r.createElement("link");
					qt(c), np(c, "link", e), c._p = new Promise(function(e, t) {
						c.onload = e, c.onerror = t;
					}), c.addEventListener("load", function() {
						s.loading |= 1;
					}), c.addEventListener("error", function() {
						s.loading |= 2;
					}), s.loading |= 4, Vm(o, t, r);
				}
				o = {
					type: "stylesheet",
					instance: o,
					count: 1,
					state: s
				}, i.set(a, o);
			}
		}
	}
	function jm(e, t) {
		xm.X(e, t);
		var n = wm;
		if (n && e) {
			var r = Kt(n).hoistableScripts, i = Rm(e), a = r.get(i);
			a || (a = n.querySelector(zm(i)), a || (e = x({
				src: e,
				async: !0
			}, t), (t = vm.get(i)) && Um(e, t), a = n.createElement("script"), qt(a), np(a, "link", e), n.head.appendChild(a)), a = {
				type: "script",
				instance: a,
				count: 1,
				state: null
			}, r.set(i, a));
		}
	}
	function Mm(e, t) {
		xm.M(e, t);
		var n = wm;
		if (n && e) {
			var r = Kt(n).hoistableScripts, i = Rm(e), a = r.get(i);
			a || (a = n.querySelector(zm(i)), a || (e = x({
				src: e,
				async: !0,
				type: "module"
			}, t), (t = vm.get(i)) && Um(e, t), a = n.createElement("script"), qt(a), np(a, "link", e), n.head.appendChild(a)), a = {
				type: "script",
				instance: a,
				count: 1,
				state: null
			}, r.set(i, a));
		}
	}
	function Nm(e, t, n, r) {
		var a = (a = Pe.current) ? bm(a) : null;
		if (!a) throw Error(i(446));
		switch (e) {
			case "meta":
			case "title": return null;
			case "style": return typeof n.precedence == "string" && typeof n.href == "string" ? (n = Pm(n.href), t = Kt(a).hoistableStyles, r = t.get(n), r || (r = {
				type: "style",
				instance: null,
				count: 0,
				state: null
			}, t.set(n, r)), r) : {
				type: "void",
				instance: null,
				count: 0,
				state: null
			};
			case "link":
				if (n.rel === "stylesheet" && typeof n.href == "string" && typeof n.precedence == "string") {
					e = Pm(n.href);
					var o = Kt(a).hoistableStyles, s = o.get(e);
					if (s || (a = a.ownerDocument || a, s = {
						type: "stylesheet",
						instance: null,
						count: 0,
						state: {
							loading: 0,
							preload: null
						}
					}, o.set(e, s), (o = a.querySelector(Fm(e))) ? o._p || (s.instance = o, s.state.loading = 5) : (o = vm.get(e), o || (o = {
						rel: "preload",
						as: "style",
						href: n.href,
						crossOrigin: n.crossOrigin,
						integrity: n.integrity,
						media: n.media,
						hrefLang: n.hrefLang,
						referrerPolicy: n.referrerPolicy
					}, vm.set(e, o)), Lm(a, e, o, s.state))), t && r === null) throw Error(i(528, ""));
					return s;
				}
				if (t && r !== null) throw Error(i(529, ""));
				return null;
			case "script": return t = n.async, n = n.src, typeof n == "string" && t && typeof t != "function" && typeof t != "symbol" ? (n = Rm(n), t = Kt(a).hoistableScripts, r = t.get(n), r || (r = {
				type: "script",
				instance: null,
				count: 0,
				state: null
			}, t.set(n, r)), r) : {
				type: "void",
				instance: null,
				count: 0,
				state: null
			};
			default: throw Error(i(444, e));
		}
	}
	function Pm(e) {
		return "href=\"" + mn(e) + "\"";
	}
	function Fm(e) {
		return "link[rel=\"stylesheet\"][" + e + "]";
	}
	function Im(e) {
		return x({}, e, {
			"data-precedence": e.precedence,
			precedence: null
		});
	}
	function Lm(e, t, n, r) {
		if (t = e.querySelector("link[rel=\"preload\"][as=\"style\"][" + t + "]")) {
			if (!0 !== t[Vt]) {
				r.loading = 1;
				return;
			}
		} else t = e.createElement("link"), t[Vt] = !0, t.onload = t.onerror = Jt.bind(null, t), np(t, "link", n), qt(t), e.head.appendChild(t);
		r.preload = t, t.addEventListener("load", function() {
			return r.loading |= 1;
		}), t.addEventListener("error", function() {
			return r.loading |= 2;
		});
	}
	function Rm(e) {
		return "[src=\"" + mn(e) + "\"]";
	}
	function zm(e) {
		return "script[async]" + e;
	}
	function Bm(e, t, n) {
		if (t.count++, t.instance === null) switch (t.type) {
			case "style":
				var r = e.querySelector("style[data-href~=\"" + mn(n.href) + "\"]");
				if (r) return t.instance = r, qt(r), r;
				var a = x({}, n, {
					"data-href": n.href,
					"data-precedence": n.precedence,
					href: null,
					precedence: null
				});
				return r = (e.ownerDocument || e).createElement("style"), qt(r), np(r, "style", a), Vm(r, n.precedence, e), t.instance = r;
			case "stylesheet":
				a = Pm(n.href);
				var o = e.querySelector(Fm(a));
				if (o) return t.state.loading |= 4, t.instance = o, qt(o), o;
				r = Im(n), (a = vm.get(a)) && Hm(r, a), o = (e.ownerDocument || e).createElement("link"), qt(o);
				var s = o;
				return s._p = new Promise(function(e, t) {
					s.onload = e, s.onerror = t;
				}), np(o, "link", r), t.state.loading |= 4, Vm(o, n.precedence, e), t.instance = o;
			case "script": return o = Rm(n.src), (a = e.querySelector(zm(o))) ? (t.instance = a, qt(a), a) : (r = n, (a = vm.get(o)) && (r = x({}, n), Um(r, a)), e = e.ownerDocument || e, a = e.createElement("script"), qt(a), np(a, "link", r), e.head.appendChild(a), t.instance = a);
			case "void": return null;
			default: throw Error(i(443, t.type));
		}
		else t.type === "stylesheet" && !(t.state.loading & 4) && (r = t.instance, t.state.loading |= 4, Vm(r, n.precedence, e));
		return t.instance;
	}
	function Vm(e, t, n) {
		for (var r = n.querySelectorAll("link[rel=\"stylesheet\"][data-precedence],style[data-precedence]"), i = r.length ? r[r.length - 1] : null, a = i, o = 0; o < r.length; o++) {
			var s = r[o];
			if (s.dataset.precedence === t) a = s;
			else if (a !== i) break;
		}
		a ? a.parentNode.insertBefore(e, a.nextSibling) : (t = n.nodeType === 9 ? n.head : n, t.insertBefore(e, t.firstChild));
	}
	function Hm(e, t) {
		e.crossOrigin ??= t.crossOrigin, e.referrerPolicy ??= t.referrerPolicy, e.title ??= t.title;
	}
	function Um(e, t) {
		e.crossOrigin ??= t.crossOrigin, e.referrerPolicy ??= t.referrerPolicy, e.integrity ??= t.integrity;
	}
	var Wm = null;
	function Gm(e, t, n) {
		if (Wm === null) {
			var r = /* @__PURE__ */ new Map(), i = Wm = /* @__PURE__ */ new Map();
			i.set(n, r);
		} else i = Wm, r = i.get(n), r || (r = /* @__PURE__ */ new Map(), i.set(n, r));
		if (r.has(e)) return r;
		for (r.set(e, null), n = n.getElementsByTagName(e), i = 0; i < n.length; i++) {
			var a = n[i];
			if (!(a[Bt] || a[Nt] || e === "link" && a.getAttribute("rel") === "stylesheet") && a.namespaceURI !== "http://www.w3.org/2000/svg") {
				var o = a.getAttribute(t) || "";
				o = e + o;
				var s = r.get(o);
				s ? s.push(a) : r.set(o, [a]);
			}
		}
		return r;
	}
	function Km(e, t, n) {
		e = e.ownerDocument || e, e.head.insertBefore(n, t === "title" ? e.querySelector("head > title") : null);
	}
	function qm(e, t, n) {
		if (n === 1 || t.itemProp != null) return !1;
		switch (e) {
			case "meta":
			case "title": return !0;
			case "style":
				if (typeof t.precedence != "string" || typeof t.href != "string" || t.href === "") break;
				return !0;
			case "link":
				if (typeof t.rel != "string" || typeof t.href != "string" || t.href === "" || t.onLoad || t.onError) break;
				switch (t.rel) {
					case "stylesheet": return e = t.disabled, typeof t.precedence == "string" && e == null;
					default: return !0;
				}
			case "script": if (t.async && typeof t.async != "function" && typeof t.async != "symbol" && !t.onLoad && !t.onError && t.src && typeof t.src == "string") return !0;
		}
		return !1;
	}
	function Jm(e, t) {
		return e === "img" && t.src != null && t.src !== "" && t.onLoad == null && t.loading !== "lazy";
	}
	function Ym(e) {
		return !(e.type === "stylesheet" && !(e.state.loading & 3));
	}
	function Xm(e) {
		return (e.width || 100) * (e.height || 100) * (typeof devicePixelRatio == "number" ? devicePixelRatio : 1) * .25;
	}
	function Zm(e, t) {
		typeof t.decode == "function" && (e.imgCount++, t.complete || (e.imgBytes += Xm(t), e.suspenseyImages.push(t)), e = rh.bind(e), t.decode().then(e, e));
	}
	function Qm(e, t, n, r) {
		if (n.type === "stylesheet" && (typeof r.media != "string" || !1 !== matchMedia(r.media).matches) && !(n.state.loading & 4)) {
			if (n.instance === null) {
				var i = Pm(r.href), a = t.querySelector(Fm(i));
				if (a) {
					t = a._p, typeof t == "object" && t && typeof t.then == "function" && (e.count++, e = nh.bind(e), t.then(e, e)), n.state.loading |= 4, n.instance = a, qt(a);
					return;
				}
				a = t.ownerDocument || t, r = Im(r), (i = vm.get(i)) && Hm(r, i), a = a.createElement("link"), qt(a);
				var o = a;
				o._p = new Promise(function(e, t) {
					o.onload = e, o.onerror = t;
				}), np(a, "link", r), n.instance = a;
			}
			e.stylesheets === null && (e.stylesheets = /* @__PURE__ */ new Map()), e.stylesheets.set(n, t), (t = n.state.preload) && !(n.state.loading & 3) && (e.count++, n = nh.bind(e), t.addEventListener("load", n), t.addEventListener("error", n));
		}
	}
	var $m = 0;
	function eh(e, t) {
		return e.stylesheets && e.count === 0 && ah(e, e.stylesheets), 0 < e.count || 0 < e.imgCount ? function(n) {
			var r = setTimeout(function() {
				if (e.stylesheets && ah(e, e.stylesheets), e.unsuspend) {
					var t = e.unsuspend;
					e.unsuspend = null, t();
				}
			}, 6e4 + t);
			0 < e.imgBytes && $m === 0 && ($m = 62500 * op());
			var i = setTimeout(function() {
				if (e.waitingForImages = !1, e.count === 0 && (e.stylesheets && ah(e, e.stylesheets), e.unsuspend)) {
					var t = e.unsuspend;
					e.unsuspend = null, t();
				}
			}, (e.imgBytes > $m ? 50 : 800) + t);
			return e.unsuspend = n, function() {
				e.unsuspend = null, clearTimeout(r), clearTimeout(i);
			};
		} : null;
	}
	function th(e) {
		if (e.count === 0 && (e.imgCount === 0 || !e.waitingForImages)) {
			if (e.stylesheets) ah(e, e.stylesheets);
			else if (e.unsuspend) {
				var t = e.unsuspend;
				e.unsuspend = null, t();
			}
		}
	}
	function nh() {
		this.count--, th(this);
	}
	function rh() {
		this.imgCount--, th(this);
	}
	var ih = null;
	function ah(e, t) {
		e.stylesheets = null, e.unsuspend !== null && (e.count++, ih = /* @__PURE__ */ new Map(), t.forEach(oh, e), ih = null, nh.call(e));
	}
	function oh(e, t) {
		if (!(t.state.loading & 4)) {
			var n = ih.get(e);
			if (n) var r = n.get(null);
			else {
				n = /* @__PURE__ */ new Map(), ih.set(e, n);
				for (var i = e.querySelectorAll("link[data-precedence],style[data-precedence]"), a = 0; a < i.length; a++) {
					var o = i[a];
					(o.nodeName === "LINK" || o.getAttribute("media") !== "not all") && (n.set(o.dataset.precedence, o), r = o);
				}
				r && n.set(null, r);
			}
			i = t.instance, o = i.getAttribute("data-precedence"), a = n.get(o) || r, a === r && n.set(null, i), n.set(o, i), this.count++, r = nh.bind(this), i.addEventListener("load", r), i.addEventListener("error", r), a ? a.parentNode.insertBefore(i, a.nextSibling) : (e = e.nodeType === 9 ? e.head : e, e.insertBefore(i, e.firstChild)), t.state.loading |= 4;
		}
	}
	var sh = {
		$$typeof: de,
		Provider: null,
		Consumer: null,
		_currentValue: De,
		_currentValue2: De,
		_threadCount: 0
	};
	function ch(e, t, n, r, i, a, o, s, c) {
		this.tag = 1, this.containerInfo = e, this.pingCache = this.current = this.pendingChildren = null, this.timeoutHandle = -1, this.callbackNode = this.next = this.pendingContext = this.context = this.cancelPendingCommit = null, this.callbackPriority = 0, this.expirationTimes = St(-1), this.entangledLanes = this.shellSuspendCounter = this.errorRecoveryDisabledLanes = this.expiredLanes = this.warmLanes = this.pingedLanes = this.suspendedLanes = this.pendingLanes = 0, this.entanglements = St(0), this.hiddenUpdates = St(null), this.identifierPrefix = r, this.onUncaughtError = i, this.onCaughtError = a, this.onRecoverableError = o, this.pooledCache = null, this.pooledCacheLanes = 0, this.formState = c, this.transitionTypes = null, this.incompleteTransitions = /* @__PURE__ */ new Map();
	}
	function lh(e, t, n, r, i, a, o, s, c, l, u, d) {
		return e = new ch(e, t, n, o, c, l, u, d, s), t = 1, !0 === a && (t |= 24), a = Bi(3, null, null, t), e.current = a, a.stateNode = e, t = La(), t.refCount++, e.pooledCache = t, t.refCount++, a.memoizedState = {
			element: r,
			isDehydrated: n,
			cache: t
		}, bo(a), e;
	}
	function uh(e) {
		return e ? (e = Ri, e) : Ri;
	}
	function dh(e, t, n, r, i, a) {
		i = uh(i), r.context === null ? r.context = i : r.pendingContext = i, r = So(t), r.payload = { element: n }, a = a === void 0 ? null : a, a !== null && (r.callback = a), n = Co(e, r, t), n !== null && (Pd(n, e, t), wo(n, e, t));
	}
	function fh(e, t) {
		if (e = e.memoizedState, e !== null && e.dehydrated !== null) {
			var n = e.retryLane;
			e.retryLane = n !== 0 && n < t ? n : t;
		}
	}
	function ph(e, t) {
		fh(e, t), (e = e.alternate) && fh(e, t);
	}
	function mh(e) {
		if (e.tag === 13 || e.tag === 31) {
			var t = Fi(e, 67108864);
			t !== null && Pd(t, e, 67108864), ph(e, 67108864);
		}
	}
	function hh(e) {
		if (e.tag === 13 || e.tag === 31) {
			var t = jd();
			t = Ot(t);
			var n = Fi(e, t);
			n !== null && Pd(n, e, t), ph(e, t);
		}
	}
	var gh = !0;
	function _h(e, t, n, r) {
		var i = S.T;
		S.T = null;
		var a = C.p;
		try {
			C.p = 2, yh(e, t, n, r);
		} finally {
			C.p = a, S.T = i;
		}
	}
	function vh(e, t, n, r) {
		var i = S.T;
		S.T = null;
		var a = C.p;
		try {
			C.p = 8, yh(e, t, n, r);
		} finally {
			C.p = a, S.T = i;
		}
	}
	function yh(e, t, n, r) {
		if (gh) {
			var i = bh(r);
			if (i === null) Kf(e, t, r, xh, n), Mh(e, r);
			else if (Ph(i, e, t, n, r)) r.stopPropagation();
			else if (Mh(e, r), t & 4 && -1 < jh.indexOf(e)) {
				for (; i !== null;) {
					var a = Wt(i);
					if (a !== null) switch (a.tag) {
						case 3:
							if (a = a.stateNode, a.current.memoizedState.isDehydrated) {
								var o = gt(a.pendingLanes);
								if (o !== 0) {
									var s = a;
									for (s.pendingLanes |= 2, s.entangledLanes |= 2; o;) {
										var c = 1 << 31 - lt(o);
										s.entanglements[1] |= c, o &= ~c;
									}
									Ef(a), !(K & 6) && (gd = T() + 500, Df(0, !1));
								}
							}
							break;
						case 31:
						case 13: s = Fi(a, 2), s !== null && Pd(s, a, 2), zd(), ph(a, 2);
					}
					if (a = bh(r), a === null && Kf(e, t, r, xh, n), a === i) break;
					i = a;
				}
				i !== null && r.stopPropagation();
			} else Kf(e, t, r, null, n);
		}
	}
	function bh(e) {
		return e = jn(e), Sh(e);
	}
	var xh = null;
	function Sh(e) {
		if (xh = null, e = Ut(e), e !== null) {
			var t = o(e);
			if (t === null) e = null;
			else {
				var n = t.tag;
				if (n === 13) {
					if (e = s(t), e !== null) return e;
					e = null;
				} else if (n === 31) {
					if (e = c(t), e !== null) return e;
					e = null;
				} else if (n === 3) {
					if (t.stateNode.current.memoizedState.isDehydrated) return t.tag === 3 ? t.stateNode.containerInfo : null;
					e = null;
				} else t !== e && (e = null);
			}
		}
		return xh = e, null;
	}
	function Ch(e) {
		switch (e) {
			case "beforetoggle":
			case "cancel":
			case "click":
			case "close":
			case "contextmenu":
			case "copy":
			case "cut":
			case "auxclick":
			case "dblclick":
			case "dragend":
			case "dragstart":
			case "drop":
			case "focusin":
			case "focusout":
			case "input":
			case "invalid":
			case "keydown":
			case "keypress":
			case "keyup":
			case "mousedown":
			case "mouseup":
			case "paste":
			case "pause":
			case "play":
			case "pointercancel":
			case "pointerdown":
			case "pointerup":
			case "ratechange":
			case "reset":
			case "seeked":
			case "submit":
			case "toggle":
			case "touchcancel":
			case "touchend":
			case "touchstart":
			case "volumechange":
			case "change":
			case "selectionchange":
			case "textInput":
			case "compositionstart":
			case "compositionend":
			case "compositionupdate":
			case "beforeblur":
			case "afterblur":
			case "beforeinput":
			case "blur":
			case "fullscreenchange":
			case "fullscreenerror":
			case "focus":
			case "hashchange":
			case "popstate":
			case "select":
			case "selectstart": return 2;
			case "drag":
			case "dragenter":
			case "dragexit":
			case "dragleave":
			case "dragover":
			case "mousemove":
			case "mouseout":
			case "mouseover":
			case "pointermove":
			case "pointerout":
			case "pointerover":
			case "resize":
			case "scroll":
			case "touchmove":
			case "wheel":
			case "mouseenter":
			case "mouseleave":
			case "pointerenter":
			case "pointerleave": return 8;
			case "message": switch (Qe()) {
				case $e: return 2;
				case et: return 8;
				case tt:
				case nt: return 32;
				case rt: return 268435456;
				default: return 32;
			}
			default: return 32;
		}
	}
	var wh = !1, Th = null, Eh = null, Dh = null, Oh = /* @__PURE__ */ new Map(), kh = /* @__PURE__ */ new Map(), Ah = [], jh = "mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(" ");
	function Mh(e, t) {
		switch (e) {
			case "focusin":
			case "focusout":
				Th = null;
				break;
			case "dragenter":
			case "dragleave":
				Eh = null;
				break;
			case "mouseover":
			case "mouseout":
				Dh = null;
				break;
			case "pointerover":
			case "pointerout":
				Oh.delete(t.pointerId);
				break;
			case "gotpointercapture":
			case "lostpointercapture": kh.delete(t.pointerId);
		}
	}
	function Nh(e, t, n, r, i, a) {
		return e === null || e.nativeEvent !== a ? (e = {
			blockedOn: t,
			domEventName: n,
			eventSystemFlags: r,
			nativeEvent: a,
			targetContainers: [i]
		}, t !== null && (t = Wt(t), t !== null && mh(t)), e) : (e.eventSystemFlags |= r, t = e.targetContainers, i !== null && t.indexOf(i) === -1 && t.push(i), e);
	}
	function Ph(e, t, n, r, i) {
		switch (t) {
			case "focusin": return Th = Nh(Th, e, t, n, r, i), !0;
			case "dragenter": return Eh = Nh(Eh, e, t, n, r, i), !0;
			case "mouseover": return Dh = Nh(Dh, e, t, n, r, i), !0;
			case "pointerover":
				var a = i.pointerId;
				return Oh.set(a, Nh(Oh.get(a) || null, e, t, n, r, i)), !0;
			case "gotpointercapture": return a = i.pointerId, kh.set(a, Nh(kh.get(a) || null, e, t, n, r, i)), !0;
		}
		return !1;
	}
	function Fh(e) {
		var t = Ut(e.target);
		if (t !== null) {
			var n = o(t);
			if (n !== null) {
				if (t = n.tag, t === 13) {
					if (t = s(n), t !== null) {
						e.blockedOn = t, jt(e.priority, function() {
							hh(n);
						});
						return;
					}
				} else if (t === 31) {
					if (t = c(n), t !== null) {
						e.blockedOn = t, jt(e.priority, function() {
							hh(n);
						});
						return;
					}
				} else if (t === 3 && n.stateNode.current.memoizedState.isDehydrated) {
					e.blockedOn = n.tag === 3 ? n.stateNode.containerInfo : null;
					return;
				}
			}
		}
		e.blockedOn = null;
	}
	function Ih(e) {
		if (e.blockedOn !== null) return !1;
		for (var t = e.targetContainers; 0 < t.length;) {
			var n = bh(e.nativeEvent);
			if (n === null) {
				n = e.nativeEvent;
				var r = new n.constructor(n.type, n);
				An = r, n.target.dispatchEvent(r), An = null;
			} else return t = Wt(n), t !== null && mh(t), e.blockedOn = n, !1;
			t.shift();
		}
		return !0;
	}
	function Lh(e, t, n) {
		Ih(e) && n.delete(t);
	}
	function Rh() {
		wh = !1, Th !== null && Ih(Th) && (Th = null), Eh !== null && Ih(Eh) && (Eh = null), Dh !== null && Ih(Dh) && (Dh = null), Oh.forEach(Lh), kh.forEach(Lh);
	}
	function zh(e, n) {
		e.blockedOn === n && (e.blockedOn = null, wh || (wh = !0, t.unstable_scheduleCallback(t.unstable_NormalPriority, Rh)));
	}
	var Bh = null;
	function Vh(e) {
		Bh !== e && (Bh = e, t.unstable_scheduleCallback(t.unstable_NormalPriority, function() {
			Bh === e && (Bh = null);
			for (var t = 0; t < e.length; t += 3) {
				var n = e[t], r = e[t + 1], i = e[t + 2];
				if (typeof r != "function") {
					if (Sh(r || n) === null) continue;
					break;
				}
				var a = Wt(n);
				a !== null && (e.splice(t, 3), t -= 3, $s(a, {
					pending: !0,
					data: i,
					method: n.method,
					action: r
				}, r, i));
			}
		}));
	}
	function Hh(e) {
		function t(t) {
			return zh(t, e);
		}
		Th !== null && zh(Th, e), Eh !== null && zh(Eh, e), Dh !== null && zh(Dh, e), Oh.forEach(t), kh.forEach(t);
		for (var n = 0; n < Ah.length; n++) {
			var r = Ah[n];
			r.blockedOn === e && (r.blockedOn = null);
		}
		for (; 0 < Ah.length && (n = Ah[0], n.blockedOn === null);) Fh(n), n.blockedOn === null && Ah.shift();
		if (n = (e.ownerDocument || e).$$reactFormReplay, n != null) for (r = 0; r < n.length; r += 3) {
			var i = n[r], a = n[r + 1], o = i[Pt] || null;
			if (typeof a == "function") o || Vh(n);
			else if (o) {
				var s = null;
				if (a && a.hasAttribute("formAction")) {
					if (i = a, o = a[Pt] || null) s = o.formAction;
					else if (Sh(i) !== null) continue;
				} else s = o.action;
				typeof s == "function" ? n[r + 1] = s : (n.splice(r, 3), r -= 3), Vh(n);
			}
		}
	}
	function Uh() {
		function e(e) {
			e.canIntercept && e.info === "react-transition" && e.intercept({
				handler: function() {
					return new Promise(function(e) {
						return i = e;
					});
				},
				focusReset: "manual",
				scroll: "manual"
			});
		}
		function t() {
			i !== null && (i(), i = null), r || setTimeout(n, 20);
		}
		function n() {
			if (!r && !navigation.transition) {
				var e = navigation.currentEntry;
				e && e.url != null && navigation.navigate(e.url, {
					state: e.getState(),
					info: "react-transition",
					history: "replace"
				});
			}
		}
		if (typeof navigation == "object") {
			var r = !1, i = null;
			return navigation.addEventListener("navigate", e), navigation.addEventListener("navigatesuccess", t), navigation.addEventListener("navigateerror", t), setTimeout(n, 100), function() {
				r = !0, navigation.removeEventListener("navigate", e), navigation.removeEventListener("navigatesuccess", t), navigation.removeEventListener("navigateerror", t), i !== null && (i(), i = null);
			};
		}
	}
	function Wh(e) {
		this._internalRoot = e;
	}
	Gh.prototype.render = Wh.prototype.render = function(e) {
		var t = this._internalRoot;
		if (t === null) throw Error(i(409));
		var n = t.current;
		dh(n, jd(), e, t, null, null);
	}, Gh.prototype.unmount = Wh.prototype.unmount = function() {
		var e = this._internalRoot;
		if (e !== null) {
			this._internalRoot = null;
			var t = e.containerInfo;
			dh(e.current, 2, null, e, null, null), zd(), t[Ft] = null;
		}
	};
	function Gh(e) {
		this._internalRoot = e;
	}
	Gh.prototype.unstable_scheduleHydration = function(e) {
		if (e) {
			var t = At();
			e = {
				blockedOn: null,
				target: e,
				priority: t
			};
			for (var n = 0; n < Ah.length && t !== 0 && t < Ah[n].priority; n++);
			Ah.splice(n, 0, e), n === 0 && Fh(e);
		}
	};
	var Kh = n.version;
	if (Kh !== "19.3.1") throw Error(i(527, Kh, "19.3.1"));
	C.findDOMNode = function(e) {
		var t = e._reactInternals;
		if (t === void 0) throw typeof e.render == "function" ? Error(i(188)) : (e = Object.keys(e).join(","), Error(i(268, e)));
		return e = d(t), e = e === null ? null : f(e), e = e === null ? null : e.stateNode, e;
	};
	var qh = {
		bundleType: 0,
		version: "19.3.1",
		rendererPackageName: "react-dom",
		currentDispatcherRef: S,
		reconcilerVersion: "19.3.1"
	};
	if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u") {
		var Jh = __REACT_DEVTOOLS_GLOBAL_HOOK__;
		if (!Jh.isDisabled && Jh.supportsFiber) try {
			ot = Jh.inject(qh), st = Jh;
		} catch {}
	}
	e.createRoot = function(e, t) {
		if (!a(e)) throw Error(i(299));
		var n = !1, r = "", o = Sc, s = Cc, c = wc;
		return t != null && (!0 === t.unstable_strictMode && (n = !0), t.identifierPrefix !== void 0 && (r = t.identifierPrefix), t.onUncaughtError !== void 0 && (o = t.onUncaughtError), t.onCaughtError !== void 0 && (s = t.onCaughtError), t.onRecoverableError !== void 0 && (c = t.onRecoverableError)), t = lh(e, 1, !1, null, null, n, r, null, o, s, c, Uh), e[Ft] = t.current, Wf(e), new Wh(t);
	};
})), jc = (/* @__PURE__ */ o(((e, t) => {
	function n() {
		if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u" && typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE == "function") try {
			__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(n);
		} catch (e) {
			console.error(e);
		}
	}
	n(), t.exports = Ac();
})))(), Mc = d.createElement, Nc = jc.createRoot;
export { Tc as DotMatrix, Mc as createElement, Nc as createRoot };
