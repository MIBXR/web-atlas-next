var yE=Object.create;var $b=Object.defineProperty;var xE=Object.getOwnPropertyDescriptor;var SE=Object.getOwnPropertyNames;var _E=Object.getPrototypeOf,wE=Object.prototype.hasOwnProperty;var We=(e,t)=>()=>{try{return t||e((t={exports:{}}).exports,t),t.exports}catch(r){throw t=0,r}};var CE=(e,t,r,o)=>{if(t&&typeof t=="object"||typeof t=="function")for(let a of SE(t))!wE.call(e,a)&&a!==r&&$b(e,a,{get:()=>t[a],enumerable:!(o=xE(t,a))||o.enumerable});return e};var _=(e,t,r)=>(r=e!=null?yE(_E(e)):{},CE(t||!e||!e.__esModule?$b(r,"default",{value:e,enumerable:!0}):r,e));var sy=We(pe=>{"use strict";var Ug=Symbol.for("react.transitional.element"),PE=Symbol.for("react.portal"),AE=Symbol.for("react.fragment"),EE=Symbol.for("react.strict_mode"),RE=Symbol.for("react.profiler"),DE=Symbol.for("react.consumer"),kE=Symbol.for("react.context"),TE=Symbol.for("react.forward_ref"),ME=Symbol.for("react.suspense"),OE=Symbol.for("react.memo"),ty=Symbol.for("react.lazy"),zE=Symbol.for("react.activity"),Kb=Symbol.iterator;function BE(e){return e===null||typeof e!="object"?null:(e=Kb&&e[Kb]||e["@@iterator"],typeof e=="function"?e:null)}var ry={isMounted:function(){return!1},enqueueForceUpdate:function(){},enqueueReplaceState:function(){},enqueueSetState:function(){}},oy=Object.assign,ay={};function Ol(e,t,r){this.props=e,this.context=t,this.refs=ay,this.updater=r||ry}Ol.prototype.isReactComponent={};Ol.prototype.setState=function(e,t){if(typeof e!="object"&&typeof e!="function"&&e!=null)throw Error("takes an object of state variables to update or a function which returns an object of state variables.");this.updater.enqueueSetState(this,e,t,"setState")};Ol.prototype.forceUpdate=function(e){this.updater.enqueueForceUpdate(this,e,"forceUpdate")};function ny(){}ny.prototype=Ol.prototype;function Vg(e,t,r){this.props=e,this.context=t,this.refs=ay,this.updater=r||ry}var Ng=Vg.prototype=new ny;Ng.constructor=Vg;oy(Ng,Ol.prototype);Ng.isPureReactComponent=!0;var Zb=Array.isArray;function Bg(){}var rt={H:null,A:null,T:null,S:null},iy=Object.prototype.hasOwnProperty;function Ig(e,t,r){var o=r.ref;return{$$typeof:Ug,type:e,key:t,ref:o!==void 0?o:null,props:r}}function UE(e,t){return Ig(e.type,t,e.props)}function Hg(e){return typeof e=="object"&&e!==null&&e.$$typeof===Ug}function VE(e){var t={"=":"=0",":":"=2"};return"$"+e.replace(/[=:]/g,function(r){return t[r]})}var Jb=/\/+/g;function zg(e,t){return typeof e=="object"&&e!==null&&e.key!=null?VE(""+e.key):t.toString(36)}function NE(e){switch(e.status){case"fulfilled":return e.value;case"rejected":throw e.reason;default:switch(typeof e.status=="string"?e.then(Bg,Bg):(e.status="pending",e.then(function(t){e.status==="pending"&&(e.status="fulfilled",e.value=t)},function(t){e.status==="pending"&&(e.status="rejected",e.reason=t)})),e.status){case"fulfilled":return e.value;case"rejected":throw e.reason}}throw e}function Ml(e,t,r,o,a){var n=typeof e;(n==="undefined"||n==="boolean")&&(e=null);var i=!1;if(e===null)i=!0;else switch(n){case"bigint":case"string":case"number":i=!0;break;case"object":switch(e.$$typeof){case Ug:case PE:i=!0;break;case ty:return i=e._init,Ml(i(e._payload),t,r,o,a)}}if(i)return a=a(e),i=o===""?"."+zg(e,0):o,Zb(a)?(r="",i!=null&&(r=i.replace(Jb,"$&/")+"/"),Ml(a,t,r,"",function(u){return u})):a!=null&&(Hg(a)&&(a=UE(a,r+(a.key==null||e&&e.key===a.key?"":(""+a.key).replace(Jb,"$&/")+"/")+i)),t.push(a)),1;i=0;var s=o===""?".":o+":";if(Zb(e))for(var l=0;l<e.length;l++)o=e[l],n=s+zg(o,l),i+=Ml(o,t,r,n,a);else if(l=BE(e),typeof l=="function")for(e=l.call(e),l=0;!(o=e.next()).done;)o=o.value,n=s+zg(o,l++),i+=Ml(o,t,r,n,a);else if(n==="object"){if(typeof e.then=="function")return Ml(NE(e),t,r,o,a);throw t=String(e),Error("Objects are not valid as a React child (found: "+(t==="[object Object]"?"object with keys {"+Object.keys(e).join(", ")+"}":t)+"). If you meant to render a collection of children, use an array instead.")}return i}function Lm(e,t,r){if(e==null)return e;var o=[],a=0;return Ml(e,o,"","",function(n){return t.call(r,n,a++)}),o}function IE(e){if(e._status===-1){var t=e._result;t=t(),t.then(function(r){(e._status===0||e._status===-1)&&(e._status=1,e._result=r)},function(r){(e._status===0||e._status===-1)&&(e._status=2,e._result=r)}),e._status===-1&&(e._status=0,e._result=t)}if(e._status===1)return e._result.default;throw e._result}var ey=typeof reportError=="function"?reportError:function(e){if(typeof window=="object"&&typeof window.ErrorEvent=="function"){var t=new window.ErrorEvent("error",{bubbles:!0,cancelable:!0,message:typeof e=="object"&&e!==null&&typeof e.message=="string"?String(e.message):String(e),error:e});if(!window.dispatchEvent(t))return}else if(typeof process=="object"&&typeof process.emit=="function"){process.emit("uncaughtException",e);return}console.error(e)},HE={map:Lm,forEach:function(e,t,r){Lm(e,function(){t.apply(this,arguments)},r)},count:function(e){var t=0;return Lm(e,function(){t++}),t},toArray:function(e){return Lm(e,function(t){return t})||[]},only:function(e){if(!Hg(e))throw Error("React.Children.only expected to receive a single React element child.");return e}};pe.Activity=zE;pe.Children=HE;pe.Component=Ol;pe.Fragment=AE;pe.Profiler=RE;pe.PureComponent=Vg;pe.StrictMode=EE;pe.Suspense=ME;pe.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE=rt;pe.__COMPILER_RUNTIME={__proto__:null,c:function(e){return rt.H.useMemoCache(e)}};pe.cache=function(e){return function(){return e.apply(null,arguments)}};pe.cacheSignal=function(){return null};pe.cloneElement=function(e,t,r){if(e==null)throw Error("The argument must be a React element, but you passed "+e+".");var o=oy({},e.props),a=e.key;if(t!=null)for(n in t.key!==void 0&&(a=""+t.key),t)!iy.call(t,n)||n==="key"||n==="__self"||n==="__source"||n==="ref"&&t.ref===void 0||(o[n]=t[n]);var n=arguments.length-2;if(n===1)o.children=r;else if(1<n){for(var i=Array(n),s=0;s<n;s++)i[s]=arguments[s+2];o.children=i}return Ig(e.type,a,o)};pe.createContext=function(e){return e={$$typeof:kE,_currentValue:e,_currentValue2:e,_threadCount:0,Provider:null,Consumer:null},e.Provider=e,e.Consumer={$$typeof:DE,_context:e},e};pe.createElement=function(e,t,r){var o,a={},n=null;if(t!=null)for(o in t.key!==void 0&&(n=""+t.key),t)iy.call(t,o)&&o!=="key"&&o!=="__self"&&o!=="__source"&&(a[o]=t[o]);var i=arguments.length-2;if(i===1)a.children=r;else if(1<i){for(var s=Array(i),l=0;l<i;l++)s[l]=arguments[l+2];a.children=s}if(e&&e.defaultProps)for(o in i=e.defaultProps,i)a[o]===void 0&&(a[o]=i[o]);return Ig(e,n,a)};pe.createRef=function(){return{current:null}};pe.forwardRef=function(e){return{$$typeof:TE,render:e}};pe.isValidElement=Hg;pe.lazy=function(e){return{$$typeof:ty,_payload:{_status:-1,_result:e},_init:IE}};pe.memo=function(e,t){return{$$typeof:OE,type:e,compare:t===void 0?null:t}};pe.startTransition=function(e){var t=rt.T,r={};rt.T=r;try{var o=e(),a=rt.S;a!==null&&a(r,o),typeof o=="object"&&o!==null&&typeof o.then=="function"&&o.then(Bg,ey)}catch(n){ey(n)}finally{t!==null&&r.types!==null&&(t.types=r.types),rt.T=t}};pe.unstable_useCacheRefresh=function(){return rt.H.useCacheRefresh()};pe.use=function(e){return rt.H.use(e)};pe.useActionState=function(e,t,r){return rt.H.useActionState(e,t,r)};pe.useCallback=function(e,t){return rt.H.useCallback(e,t)};pe.useContext=function(e){return rt.H.useContext(e)};pe.useDebugValue=function(){};pe.useDeferredValue=function(e,t){return rt.H.useDeferredValue(e,t)};pe.useEffect=function(e,t){return rt.H.useEffect(e,t)};pe.useEffectEvent=function(e){return rt.H.useEffectEvent(e)};pe.useId=function(){return rt.H.useId()};pe.useImperativeHandle=function(e,t,r){return rt.H.useImperativeHandle(e,t,r)};pe.useInsertionEffect=function(e,t){return rt.H.useInsertionEffect(e,t)};pe.useLayoutEffect=function(e,t){return rt.H.useLayoutEffect(e,t)};pe.useMemo=function(e,t){return rt.H.useMemo(e,t)};pe.useOptimistic=function(e,t){return rt.H.useOptimistic(e,t)};pe.useReducer=function(e,t,r){return rt.H.useReducer(e,t,r)};pe.useRef=function(e){return rt.H.useRef(e)};pe.useState=function(e){return rt.H.useState(e)};pe.useSyncExternalStore=function(e,t,r){return rt.H.useSyncExternalStore(e,t,r)};pe.useTransition=function(){return rt.H.useTransition()};pe.version="19.2.2"});var N=We((iU,ly)=>{"use strict";ly.exports=sy()});var by=We(lt=>{"use strict";function Yg(e,t){var r=e.length;e.push(t);e:for(;0<r;){var o=r-1>>>1,a=e[o];if(0<Fm(a,t))e[o]=t,e[r]=a,r=o;else break e}}function Ma(e){return e.length===0?null:e[0]}function jm(e){if(e.length===0)return null;var t=e[0],r=e.pop();if(r!==t){e[0]=r;e:for(var o=0,a=e.length,n=a>>>1;o<n;){var i=2*(o+1)-1,s=e[i],l=i+1,u=e[l];if(0>Fm(s,r))l<a&&0>Fm(u,s)?(e[o]=u,e[l]=r,o=l):(e[o]=s,e[i]=r,o=i);else if(l<a&&0>Fm(u,r))e[o]=u,e[l]=r,o=l;else break e}}return t}function Fm(e,t){var r=e.sortIndex-t.sortIndex;return r!==0?r:e.id-t.id}lt.unstable_now=void 0;typeof performance=="object"&&typeof performance.now=="function"?(uy=performance,lt.unstable_now=function(){return uy.now()}):(Gg=Date,cy=Gg.now(),lt.unstable_now=function(){return Gg.now()-cy});var uy,Gg,cy,en=[],Ci=[],GE=1,Go=null,Tr=3,jg=!1,gc=!1,hc=!1,Wg=!1,dy=typeof setTimeout=="function"?setTimeout:null,py=typeof clearTimeout=="function"?clearTimeout:null,fy=typeof setImmediate<"u"?setImmediate:null;function Ym(e){for(var t=Ma(Ci);t!==null;){if(t.callback===null)jm(Ci);else if(t.startTime<=e)jm(Ci),t.sortIndex=t.expirationTime,Yg(en,t);else break;t=Ma(Ci)}}function qg(e){if(hc=!1,Ym(e),!gc)if(Ma(en)!==null)gc=!0,Bl||(Bl=!0,zl());else{var t=Ma(Ci);t!==null&&Xg(qg,t.startTime-e)}}var Bl=!1,vc=-1,gy=5,hy=-1;function vy(){return Wg?!0:!(lt.unstable_now()-hy<gy)}function Lg(){if(Wg=!1,Bl){var e=lt.unstable_now();hy=e;var t=!0;try{e:{gc=!1,hc&&(hc=!1,py(vc),vc=-1),jg=!0;var r=Tr;try{t:{for(Ym(e),Go=Ma(en);Go!==null&&!(Go.expirationTime>e&&vy());){var o=Go.callback;if(typeof o=="function"){Go.callback=null,Tr=Go.priorityLevel;var a=o(Go.expirationTime<=e);if(e=lt.unstable_now(),typeof a=="function"){Go.callback=a,Ym(e),t=!0;break t}Go===Ma(en)&&jm(en),Ym(e)}else jm(en);Go=Ma(en)}if(Go!==null)t=!0;else{var n=Ma(Ci);n!==null&&Xg(qg,n.startTime-e),t=!1}}break e}finally{Go=null,Tr=r,jg=!1}t=void 0}}finally{t?zl():Bl=!1}}}var zl;typeof fy=="function"?zl=function(){fy(Lg)}:typeof MessageChannel<"u"?(Fg=new MessageChannel,my=Fg.port2,Fg.port1.onmessage=Lg,zl=function(){my.postMessage(null)}):zl=function(){dy(Lg,0)};var Fg,my;function Xg(e,t){vc=dy(function(){e(lt.unstable_now())},t)}lt.unstable_IdlePriority=5;lt.unstable_ImmediatePriority=1;lt.unstable_LowPriority=4;lt.unstable_NormalPriority=3;lt.unstable_Profiling=null;lt.unstable_UserBlockingPriority=2;lt.unstable_cancelCallback=function(e){e.callback=null};lt.unstable_forceFrameRate=function(e){0>e||125<e?console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"):gy=0<e?Math.floor(1e3/e):5};lt.unstable_getCurrentPriorityLevel=function(){return Tr};lt.unstable_next=function(e){switch(Tr){case 1:case 2:case 3:var t=3;break;default:t=Tr}var r=Tr;Tr=t;try{return e()}finally{Tr=r}};lt.unstable_requestPaint=function(){Wg=!0};lt.unstable_runWithPriority=function(e,t){switch(e){case 1:case 2:case 3:case 4:case 5:break;default:e=3}var r=Tr;Tr=e;try{return t()}finally{Tr=r}};lt.unstable_scheduleCallback=function(e,t,r){var o=lt.unstable_now();switch(typeof r=="object"&&r!==null?(r=r.delay,r=typeof r=="number"&&0<r?o+r:o):r=o,e){case 1:var a=-1;break;case 2:a=250;break;case 5:a=1073741823;break;case 4:a=1e4;break;default:a=5e3}return a=r+a,e={id:GE++,callback:t,priorityLevel:e,startTime:r,expirationTime:a,sortIndex:-1},r>o?(e.sortIndex=r,Yg(Ci,e),Ma(en)===null&&e===Ma(Ci)&&(hc?(py(vc),vc=-1):hc=!0,Xg(qg,r-o))):(e.sortIndex=a,Yg(en,e),gc||jg||(gc=!0,Bl||(Bl=!0,zl()))),e};lt.unstable_shouldYield=vy;lt.unstable_wrapCallback=function(e){var t=Tr;return function(){var r=Tr;Tr=t;try{return e.apply(this,arguments)}finally{Tr=r}}}});var xy=We((lU,yy)=>{"use strict";yy.exports=by()});var _y=We(Yr=>{"use strict";var LE=N();function Sy(e){var t="https://react.dev/errors/"+e;if(1<arguments.length){t+="?args[]="+encodeURIComponent(arguments[1]);for(var r=2;r<arguments.length;r++)t+="&args[]="+encodeURIComponent(arguments[r])}return"Minified React error #"+e+"; visit "+t+" for the full message or use the non-minified dev environment for full errors and additional helpful warnings."}function Pi(){}var Fr={d:{f:Pi,r:function(){throw Error(Sy(522))},D:Pi,C:Pi,L:Pi,m:Pi,X:Pi,S:Pi,M:Pi},p:0,findDOMNode:null},FE=Symbol.for("react.portal");function YE(e,t,r){var o=3<arguments.length&&arguments[3]!==void 0?arguments[3]:null;return{$$typeof:FE,key:o==null?null:""+o,children:e,containerInfo:t,implementation:r}}var bc=LE.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;function Wm(e,t){if(e==="font")return"";if(typeof t=="string")return t==="use-credentials"?t:""}Yr.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE=Fr;Yr.createPortal=function(e,t){var r=2<arguments.length&&arguments[2]!==void 0?arguments[2]:null;if(!t||t.nodeType!==1&&t.nodeType!==9&&t.nodeType!==11)throw Error(Sy(299));return YE(e,t,null,r)};Yr.flushSync=function(e){var t=bc.T,r=Fr.p;try{if(bc.T=null,Fr.p=2,e)return e()}finally{bc.T=t,Fr.p=r,Fr.d.f()}};Yr.preconnect=function(e,t){typeof e=="string"&&(t?(t=t.crossOrigin,t=typeof t=="string"?t==="use-credentials"?t:"":void 0):t=null,Fr.d.C(e,t))};Yr.prefetchDNS=function(e){typeof e=="string"&&Fr.d.D(e)};Yr.preinit=function(e,t){if(typeof e=="string"&&t&&typeof t.as=="string"){var r=t.as,o=Wm(r,t.crossOrigin),a=typeof t.integrity=="string"?t.integrity:void 0,n=typeof t.fetchPriority=="string"?t.fetchPriority:void 0;r==="style"?Fr.d.S(e,typeof t.precedence=="string"?t.precedence:void 0,{crossOrigin:o,integrity:a,fetchPriority:n}):r==="script"&&Fr.d.X(e,{crossOrigin:o,integrity:a,fetchPriority:n,nonce:typeof t.nonce=="string"?t.nonce:void 0})}};Yr.preinitModule=function(e,t){if(typeof e=="string")if(typeof t=="object"&&t!==null){if(t.as==null||t.as==="script"){var r=Wm(t.as,t.crossOrigin);Fr.d.M(e,{crossOrigin:r,integrity:typeof t.integrity=="string"?t.integrity:void 0,nonce:typeof t.nonce=="string"?t.nonce:void 0})}}else t==null&&Fr.d.M(e)};Yr.preload=function(e,t){if(typeof e=="string"&&typeof t=="object"&&t!==null&&typeof t.as=="string"){var r=t.as,o=Wm(r,t.crossOrigin);Fr.d.L(e,r,{crossOrigin:o,integrity:typeof t.integrity=="string"?t.integrity:void 0,nonce:typeof t.nonce=="string"?t.nonce:void 0,type:typeof t.type=="string"?t.type:void 0,fetchPriority:typeof t.fetchPriority=="string"?t.fetchPriority:void 0,referrerPolicy:typeof t.referrerPolicy=="string"?t.referrerPolicy:void 0,imageSrcSet:typeof t.imageSrcSet=="string"?t.imageSrcSet:void 0,imageSizes:typeof t.imageSizes=="string"?t.imageSizes:void 0,media:typeof t.media=="string"?t.media:void 0})}};Yr.preloadModule=function(e,t){if(typeof e=="string")if(t){var r=Wm(t.as,t.crossOrigin);Fr.d.m(e,{as:typeof t.as=="string"&&t.as!=="script"?t.as:void 0,crossOrigin:r,integrity:typeof t.integrity=="string"?t.integrity:void 0})}else Fr.d.m(e)};Yr.requestFormReset=function(e){Fr.d.r(e)};Yr.unstable_batchedUpdates=function(e,t){return e(t)};Yr.useFormState=function(e,t,r){return bc.H.useFormState(e,t,r)};Yr.useFormStatus=function(){return bc.H.useHostTransitionStatus()};Yr.version="19.2.2"});var Ai=We((cU,Cy)=>{"use strict";function wy(){if(!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__>"u"||typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE!="function"))try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(wy)}catch(e){console.error(e)}}wy(),Cy.exports=_y()});var U_=We(vp=>{"use strict";var ar=xy(),$2=N(),jE=Ai();function M(e){var t="https://react.dev/errors/"+e;if(1<arguments.length){t+="?args[]="+encodeURIComponent(arguments[1]);for(var r=2;r<arguments.length;r++)t+="&args[]="+encodeURIComponent(arguments[r])}return"Minified React error #"+e+"; visit "+t+" for the full message or use the non-minified dev environment for full errors and additional helpful warnings."}function K2(e){return!(!e||e.nodeType!==1&&e.nodeType!==9&&e.nodeType!==11)}function af(e){var t=e,r=e;if(e.alternate)for(;t.return;)t=t.return;else{e=t;do t=e,(t.flags&4098)!==0&&(r=t.return),e=t.return;while(e)}return t.tag===3?r:null}function Z2(e){if(e.tag===13){var t=e.memoizedState;if(t===null&&(e=e.alternate,e!==null&&(t=e.memoizedState)),t!==null)return t.dehydrated}return null}function J2(e){if(e.tag===31){var t=e.memoizedState;if(t===null&&(e=e.alternate,e!==null&&(t=e.memoizedState)),t!==null)return t.dehydrated}return null}function Py(e){if(af(e)!==e)throw Error(M(188))}function WE(e){var t=e.alternate;if(!t){if(t=af(e),t===null)throw Error(M(188));return t!==e?null:e}for(var r=e,o=t;;){var a=r.return;if(a===null)break;var n=a.alternate;if(n===null){if(o=a.return,o!==null){r=o;continue}break}if(a.child===n.child){for(n=a.child;n;){if(n===r)return Py(a),e;if(n===o)return Py(a),t;n=n.sibling}throw Error(M(188))}if(r.return!==o.return)r=a,o=n;else{for(var i=!1,s=a.child;s;){if(s===r){i=!0,r=a,o=n;break}if(s===o){i=!0,o=a,r=n;break}s=s.sibling}if(!i){for(s=n.child;s;){if(s===r){i=!0,r=n,o=a;break}if(s===o){i=!0,o=n,r=a;break}s=s.sibling}if(!i)throw Error(M(189))}}if(r.alternate!==o)throw Error(M(190))}if(r.tag!==3)throw Error(M(188));return r.stateNode.current===r?e:t}function ex(e){var t=e.tag;if(t===5||t===26||t===27||t===6)return e;for(e=e.child;e!==null;){if(t=ex(e),t!==null)return t;e=e.sibling}return null}var nt=Object.assign,qE=Symbol.for("react.element"),qm=Symbol.for("react.transitional.element"),Ac=Symbol.for("react.portal"),Gl=Symbol.for("react.fragment"),tx=Symbol.for("react.strict_mode"),Rh=Symbol.for("react.profiler"),rx=Symbol.for("react.consumer"),un=Symbol.for("react.context"),w0=Symbol.for("react.forward_ref"),Dh=Symbol.for("react.suspense"),kh=Symbol.for("react.suspense_list"),C0=Symbol.for("react.memo"),Ei=Symbol.for("react.lazy"),Th=Symbol.for("react.activity"),XE=Symbol.for("react.memo_cache_sentinel"),Ay=Symbol.iterator;function yc(e){return e===null||typeof e!="object"?null:(e=Ay&&e[Ay]||e["@@iterator"],typeof e=="function"?e:null)}var QE=Symbol.for("react.client.reference");function Mh(e){if(e==null)return null;if(typeof e=="function")return e.$$typeof===QE?null:e.displayName||e.name||null;if(typeof e=="string")return e;switch(e){case Gl:return"Fragment";case Rh:return"Profiler";case tx:return"StrictMode";case Dh:return"Suspense";case kh:return"SuspenseList";case Th:return"Activity"}if(typeof e=="object")switch(e.$$typeof){case Ac:return"Portal";case un:return e.displayName||"Context";case rx:return(e._context.displayName||"Context")+".Consumer";case w0:var t=e.render;return e=e.displayName,e||(e=t.displayName||t.name||"",e=e!==""?"ForwardRef("+e+")":"ForwardRef"),e;case C0:return t=e.displayName||null,t!==null?t:Mh(e.type)||"Memo";case Ei:t=e._payload,e=e._init;try{return Mh(e(t))}catch{}}return null}var Ec=Array.isArray,de=$2.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,Ve=jE.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,js={pending:!1,data:null,method:null,action:null},Oh=[],Ll=-1;function Va(e){return{current:e}}function fr(e){0>Ll||(e.current=Oh[Ll],Oh[Ll]=null,Ll--)}function et(e,t){Ll++,Oh[Ll]=e.current,e.current=t}var Ua=Va(null),Yc=Va(null),Ni=Va(null),Ad=Va(null);function Ed(e,t){switch(et(Ni,t),et(Yc,e),et(Ua,null),t.nodeType){case 9:case 11:e=(e=t.documentElement)&&(e=e.namespaceURI)?O2(e):0;break;default:if(e=t.tagName,t=t.namespaceURI)t=O2(t),e=__(t,e);else switch(e){case"svg":e=1;break;case"math":e=2;break;default:e=0}}fr(Ua),et(Ua,e)}function iu(){fr(Ua),fr(Yc),fr(Ni)}function zh(e){e.memoizedState!==null&&et(Ad,e);var t=Ua.current,r=__(t,e.type);t!==r&&(et(Yc,e),et(Ua,r))}function Rd(e){Yc.current===e&&(fr(Ua),fr(Yc)),Ad.current===e&&(fr(Ad),tf._currentValue=js)}var Qg,Ey;function Gs(e){if(Qg===void 0)try{throw Error()}catch(r){var t=r.stack.trim().match(/\n( *(at )?)/);Qg=t&&t[1]||"",Ey=-1<r.stack.indexOf(`
    at`)?" (<anonymous>)":-1<r.stack.indexOf("@")?"@unknown:0:0":""}return`
`+Qg+e+Ey}var $g=!1;function Kg(e,t){if(!e||$g)return"";$g=!0;var r=Error.prepareStackTrace;Error.prepareStackTrace=void 0;try{var o={DetermineComponentFrameRoot:function(){try{if(t){var m=function(){throw Error()};if(Object.defineProperty(m.prototype,"props",{set:function(){throw Error()}}),typeof Reflect=="object"&&Reflect.construct){try{Reflect.construct(m,[])}catch(g){var f=g}Reflect.construct(e,[],m)}else{try{m.call()}catch(g){f=g}e.call(m.prototype)}}else{try{throw Error()}catch(g){f=g}(m=e())&&typeof m.catch=="function"&&m.catch(function(){})}}catch(g){if(g&&f&&typeof g.stack=="string")return[g.stack,f.stack]}return[null,null]}};o.DetermineComponentFrameRoot.displayName="DetermineComponentFrameRoot";var a=Object.getOwnPropertyDescriptor(o.DetermineComponentFrameRoot,"name");a&&a.configurable&&Object.defineProperty(o.DetermineComponentFrameRoot,"name",{value:"DetermineComponentFrameRoot"});var n=o.DetermineComponentFrameRoot(),i=n[0],s=n[1];if(i&&s){var l=i.split(`
`),u=s.split(`
`);for(a=o=0;o<l.length&&!l[o].includes("DetermineComponentFrameRoot");)o++;for(;a<u.length&&!u[a].includes("DetermineComponentFrameRoot");)a++;if(o===l.length||a===u.length)for(o=l.length-1,a=u.length-1;1<=o&&0<=a&&l[o]!==u[a];)a--;for(;1<=o&&0<=a;o--,a--)if(l[o]!==u[a]){if(o!==1||a!==1)do if(o--,a--,0>a||l[o]!==u[a]){var c=`
`+l[o].replace(" at new "," at ");return e.displayName&&c.includes("<anonymous>")&&(c=c.replace("<anonymous>",e.displayName)),c}while(1<=o&&0<=a);break}}}finally{$g=!1,Error.prepareStackTrace=r}return(r=e?e.displayName||e.name:"")?Gs(r):""}function $E(e,t){switch(e.tag){case 26:case 27:case 5:return Gs(e.type);case 16:return Gs("Lazy");case 13:return e.child!==t&&t!==null?Gs("Suspense Fallback"):Gs("Suspense");case 19:return Gs("SuspenseList");case 0:case 15:return Kg(e.type,!1);case 11:return Kg(e.type.render,!1);case 1:return Kg(e.type,!0);case 31:return Gs("Activity");default:return""}}function Ry(e){try{var t="",r=null;do t+=$E(e,r),r=e,e=e.return;while(e);return t}catch(o){return`
Error generating stack: `+o.message+`
`+o.stack}}var Bh=Object.prototype.hasOwnProperty,P0=ar.unstable_scheduleCallback,Zg=ar.unstable_cancelCallback,KE=ar.unstable_shouldYield,ZE=ar.unstable_requestPaint,Po=ar.unstable_now,JE=ar.unstable_getCurrentPriorityLevel,ox=ar.unstable_ImmediatePriority,ax=ar.unstable_UserBlockingPriority,Dd=ar.unstable_NormalPriority,eR=ar.unstable_LowPriority,nx=ar.unstable_IdlePriority,tR=ar.log,rR=ar.unstable_setDisableYieldValue,nf=null,Ao=null;function Oi(e){if(typeof tR=="function"&&rR(e),Ao&&typeof Ao.setStrictMode=="function")try{Ao.setStrictMode(nf,e)}catch{}}var Eo=Math.clz32?Math.clz32:nR,oR=Math.log,aR=Math.LN2;function nR(e){return e>>>=0,e===0?32:31-(oR(e)/aR|0)|0}var Xm=256,Qm=262144,$m=4194304;function Ls(e){var t=e&42;if(t!==0)return t;switch(e&-e){case 1:return 1;case 2:return 2;case 4:return 4;case 8:return 8;case 16:return 16;case 32:return 32;case 64:return 64;case 128:return 128;case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:return e&261888;case 262144:case 524288:case 1048576:case 2097152:return e&3932160;case 4194304:case 8388608:case 16777216:case 33554432:return e&62914560;case 67108864:return 67108864;case 134217728:return 134217728;case 268435456:return 268435456;case 536870912:return 536870912;case 1073741824:return 0;default:return e}}function tp(e,t,r){var o=e.pendingLanes;if(o===0)return 0;var a=0,n=e.suspendedLanes,i=e.pingedLanes;e=e.warmLanes;var s=o&134217727;return s!==0?(o=s&~n,o!==0?a=Ls(o):(i&=s,i!==0?a=Ls(i):r||(r=s&~e,r!==0&&(a=Ls(r))))):(s=o&~n,s!==0?a=Ls(s):i!==0?a=Ls(i):r||(r=o&~e,r!==0&&(a=Ls(r)))),a===0?0:t!==0&&t!==a&&(t&n)===0&&(n=a&-a,r=t&-t,n>=r||n===32&&(r&4194048)!==0)?t:a}function sf(e,t){return(e.pendingLanes&~(e.suspendedLanes&~e.pingedLanes)&t)===0}function iR(e,t){switch(e){case 1:case 2:case 4:case 8:case 64:return t+250;case 16:case 32:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return t+5e3;case 4194304:case 8388608:case 16777216:case 33554432:return-1;case 67108864:case 134217728:case 268435456:case 536870912:case 1073741824:return-1;default:return-1}}function ix(){var e=$m;return $m<<=1,($m&62914560)===0&&($m=4194304),e}function Jg(e){for(var t=[],r=0;31>r;r++)t.push(e);return t}function lf(e,t){e.pendingLanes|=t,t!==268435456&&(e.suspendedLanes=0,e.pingedLanes=0,e.warmLanes=0)}function sR(e,t,r,o,a,n){var i=e.pendingLanes;e.pendingLanes=r,e.suspendedLanes=0,e.pingedLanes=0,e.warmLanes=0,e.expiredLanes&=r,e.entangledLanes&=r,e.errorRecoveryDisabledLanes&=r,e.shellSuspendCounter=0;var s=e.entanglements,l=e.expirationTimes,u=e.hiddenUpdates;for(r=i&~r;0<r;){var c=31-Eo(r),m=1<<c;s[c]=0,l[c]=-1;var f=u[c];if(f!==null)for(u[c]=null,c=0;c<f.length;c++){var g=f[c];g!==null&&(g.lane&=-536870913)}r&=~m}o!==0&&sx(e,o,0),n!==0&&a===0&&e.tag!==0&&(e.suspendedLanes|=n&~(i&~t))}function sx(e,t,r){e.pendingLanes|=t,e.suspendedLanes&=~t;var o=31-Eo(t);e.entangledLanes|=t,e.entanglements[o]=e.entanglements[o]|1073741824|r&261930}function lx(e,t){var r=e.entangledLanes|=t;for(e=e.entanglements;r;){var o=31-Eo(r),a=1<<o;a&t|e[o]&t&&(e[o]|=t),r&=~a}}function ux(e,t){var r=t&-t;return r=(r&42)!==0?1:A0(r),(r&(e.suspendedLanes|t))!==0?0:r}function A0(e){switch(e){case 2:e=1;break;case 8:e=4;break;case 32:e=16;break;case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:case 4194304:case 8388608:case 16777216:case 33554432:e=128;break;case 268435456:e=134217728;break;default:e=0}return e}function E0(e){return e&=-e,2<e?8<e?(e&134217727)!==0?32:268435456:8:2}function cx(){var e=Ve.p;return e!==0?e:(e=window.event,e===void 0?32:O_(e.type))}function Dy(e,t){var r=Ve.p;try{return Ve.p=e,t()}finally{Ve.p=r}}var Ki=Math.random().toString(36).slice(2),vr="__reactFiber$"+Ki,uo="__reactProps$"+Ki,vu="__reactContainer$"+Ki,Uh="__reactEvents$"+Ki,lR="__reactListeners$"+Ki,uR="__reactHandles$"+Ki,ky="__reactResources$"+Ki,uf="__reactMarker$"+Ki;function R0(e){delete e[vr],delete e[uo],delete e[Uh],delete e[lR],delete e[uR]}function Fl(e){var t=e[vr];if(t)return t;for(var r=e.parentNode;r;){if(t=r[vu]||r[vr]){if(r=t.alternate,t.child!==null||r!==null&&r.child!==null)for(e=N2(e);e!==null;){if(r=e[vr])return r;e=N2(e)}return t}e=r,r=e.parentNode}return null}function bu(e){if(e=e[vr]||e[vu]){var t=e.tag;if(t===5||t===6||t===13||t===31||t===26||t===27||t===3)return e}return null}function Rc(e){var t=e.tag;if(t===5||t===26||t===27||t===6)return e.stateNode;throw Error(M(33))}function Jl(e){var t=e[ky];return t||(t=e[ky]={hoistableStyles:new Map,hoistableScripts:new Map}),t}function cr(e){e[uf]=!0}var fx=new Set,mx={};function tl(e,t){su(e,t),su(e+"Capture",t)}function su(e,t){for(mx[e]=t,e=0;e<t.length;e++)fx.add(t[e])}var cR=RegExp("^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"),Ty={},My={};function fR(e){return Bh.call(My,e)?!0:Bh.call(Ty,e)?!1:cR.test(e)?My[e]=!0:(Ty[e]=!0,!1)}function fd(e,t,r){if(fR(t))if(r===null)e.removeAttribute(t);else{switch(typeof r){case"undefined":case"function":case"symbol":e.removeAttribute(t);return;case"boolean":var o=t.toLowerCase().slice(0,5);if(o!=="data-"&&o!=="aria-"){e.removeAttribute(t);return}}e.setAttribute(t,""+r)}}function Km(e,t,r){if(r===null)e.removeAttribute(t);else{switch(typeof r){case"undefined":case"function":case"symbol":case"boolean":e.removeAttribute(t);return}e.setAttribute(t,""+r)}}function tn(e,t,r,o){if(o===null)e.removeAttribute(r);else{switch(typeof o){case"undefined":case"function":case"symbol":case"boolean":e.removeAttribute(r);return}e.setAttributeNS(t,r,""+o)}}function Fo(e){switch(typeof e){case"bigint":case"boolean":case"number":case"string":case"undefined":return e;case"object":return e;default:return""}}function dx(e){var t=e.type;return(e=e.nodeName)&&e.toLowerCase()==="input"&&(t==="checkbox"||t==="radio")}function mR(e,t,r){var o=Object.getOwnPropertyDescriptor(e.constructor.prototype,t);if(!e.hasOwnProperty(t)&&typeof o<"u"&&typeof o.get=="function"&&typeof o.set=="function"){var a=o.get,n=o.set;return Object.defineProperty(e,t,{configurable:!0,get:function(){return a.call(this)},set:function(i){r=""+i,n.call(this,i)}}),Object.defineProperty(e,t,{enumerable:o.enumerable}),{getValue:function(){return r},setValue:function(i){r=""+i},stopTracking:function(){e._valueTracker=null,delete e[t]}}}}function Vh(e){if(!e._valueTracker){var t=dx(e)?"checked":"value";e._valueTracker=mR(e,t,""+e[t])}}function px(e){if(!e)return!1;var t=e._valueTracker;if(!t)return!0;var r=t.getValue(),o="";return e&&(o=dx(e)?e.checked?"true":"false":e.value),e=o,e!==r?(t.setValue(e),!0):!1}function kd(e){if(e=e||(typeof document<"u"?document:void 0),typeof e>"u")return null;try{return e.activeElement||e.body}catch{return e.body}}var dR=/[\n"\\]/g;function Wo(e){return e.replace(dR,function(t){return"\\"+t.charCodeAt(0).toString(16)+" "})}function Nh(e,t,r,o,a,n,i,s){e.name="",i!=null&&typeof i!="function"&&typeof i!="symbol"&&typeof i!="boolean"?e.type=i:e.removeAttribute("type"),t!=null?i==="number"?(t===0&&e.value===""||e.value!=t)&&(e.value=""+Fo(t)):e.value!==""+Fo(t)&&(e.value=""+Fo(t)):i!=="submit"&&i!=="reset"||e.removeAttribute("value"),t!=null?Ih(e,i,Fo(t)):r!=null?Ih(e,i,Fo(r)):o!=null&&e.removeAttribute("value"),a==null&&n!=null&&(e.defaultChecked=!!n),a!=null&&(e.checked=a&&typeof a!="function"&&typeof a!="symbol"),s!=null&&typeof s!="function"&&typeof s!="symbol"&&typeof s!="boolean"?e.name=""+Fo(s):e.removeAttribute("name")}function gx(e,t,r,o,a,n,i,s){if(n!=null&&typeof n!="function"&&typeof n!="symbol"&&typeof n!="boolean"&&(e.type=n),t!=null||r!=null){if(!(n!=="submit"&&n!=="reset"||t!=null)){Vh(e);return}r=r!=null?""+Fo(r):"",t=t!=null?""+Fo(t):r,s||t===e.value||(e.value=t),e.defaultValue=t}o=o??a,o=typeof o!="function"&&typeof o!="symbol"&&!!o,e.checked=s?e.checked:!!o,e.defaultChecked=!!o,i!=null&&typeof i!="function"&&typeof i!="symbol"&&typeof i!="boolean"&&(e.name=i),Vh(e)}function Ih(e,t,r){t==="number"&&kd(e.ownerDocument)===e||e.defaultValue===""+r||(e.defaultValue=""+r)}function eu(e,t,r,o){if(e=e.options,t){t={};for(var a=0;a<r.length;a++)t["$"+r[a]]=!0;for(r=0;r<e.length;r++)a=t.hasOwnProperty("$"+e[r].value),e[r].selected!==a&&(e[r].selected=a),a&&o&&(e[r].defaultSelected=!0)}else{for(r=""+Fo(r),t=null,a=0;a<e.length;a++){if(e[a].value===r){e[a].selected=!0,o&&(e[a].defaultSelected=!0);return}t!==null||e[a].disabled||(t=e[a])}t!==null&&(t.selected=!0)}}function hx(e,t,r){if(t!=null&&(t=""+Fo(t),t!==e.value&&(e.value=t),r==null)){e.defaultValue!==t&&(e.defaultValue=t);return}e.defaultValue=r!=null?""+Fo(r):""}function vx(e,t,r,o){if(t==null){if(o!=null){if(r!=null)throw Error(M(92));if(Ec(o)){if(1<o.length)throw Error(M(93));o=o[0]}r=o}r==null&&(r=""),t=r}r=Fo(t),e.defaultValue=r,o=e.textContent,o===r&&o!==""&&o!==null&&(e.value=o),Vh(e)}function lu(e,t){if(t){var r=e.firstChild;if(r&&r===e.lastChild&&r.nodeType===3){r.nodeValue=t;return}}e.textContent=t}var pR=new Set("animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(" "));function Oy(e,t,r){var o=t.indexOf("--")===0;r==null||typeof r=="boolean"||r===""?o?e.setProperty(t,""):t==="float"?e.cssFloat="":e[t]="":o?e.setProperty(t,r):typeof r!="number"||r===0||pR.has(t)?t==="float"?e.cssFloat=r:e[t]=(""+r).trim():e[t]=r+"px"}function bx(e,t,r){if(t!=null&&typeof t!="object")throw Error(M(62));if(e=e.style,r!=null){for(var o in r)!r.hasOwnProperty(o)||t!=null&&t.hasOwnProperty(o)||(o.indexOf("--")===0?e.setProperty(o,""):o==="float"?e.cssFloat="":e[o]="");for(var a in t)o=t[a],t.hasOwnProperty(a)&&r[a]!==o&&Oy(e,a,o)}else for(var n in t)t.hasOwnProperty(n)&&Oy(e,n,t[n])}function D0(e){if(e.indexOf("-")===-1)return!1;switch(e){case"annotation-xml":case"color-profile":case"font-face":case"font-face-src":case"font-face-uri":case"font-face-format":case"font-face-name":case"missing-glyph":return!1;default:return!0}}var gR=new Map([["acceptCharset","accept-charset"],["htmlFor","for"],["httpEquiv","http-equiv"],["crossOrigin","crossorigin"],["accentHeight","accent-height"],["alignmentBaseline","alignment-baseline"],["arabicForm","arabic-form"],["baselineShift","baseline-shift"],["capHeight","cap-height"],["clipPath","clip-path"],["clipRule","clip-rule"],["colorInterpolation","color-interpolation"],["colorInterpolationFilters","color-interpolation-filters"],["colorProfile","color-profile"],["colorRendering","color-rendering"],["dominantBaseline","dominant-baseline"],["enableBackground","enable-background"],["fillOpacity","fill-opacity"],["fillRule","fill-rule"],["floodColor","flood-color"],["floodOpacity","flood-opacity"],["fontFamily","font-family"],["fontSize","font-size"],["fontSizeAdjust","font-size-adjust"],["fontStretch","font-stretch"],["fontStyle","font-style"],["fontVariant","font-variant"],["fontWeight","font-weight"],["glyphName","glyph-name"],["glyphOrientationHorizontal","glyph-orientation-horizontal"],["glyphOrientationVertical","glyph-orientation-vertical"],["horizAdvX","horiz-adv-x"],["horizOriginX","horiz-origin-x"],["imageRendering","image-rendering"],["letterSpacing","letter-spacing"],["lightingColor","lighting-color"],["markerEnd","marker-end"],["markerMid","marker-mid"],["markerStart","marker-start"],["overlinePosition","overline-position"],["overlineThickness","overline-thickness"],["paintOrder","paint-order"],["panose-1","panose-1"],["pointerEvents","pointer-events"],["renderingIntent","rendering-intent"],["shapeRendering","shape-rendering"],["stopColor","stop-color"],["stopOpacity","stop-opacity"],["strikethroughPosition","strikethrough-position"],["strikethroughThickness","strikethrough-thickness"],["strokeDasharray","stroke-dasharray"],["strokeDashoffset","stroke-dashoffset"],["strokeLinecap","stroke-linecap"],["strokeLinejoin","stroke-linejoin"],["strokeMiterlimit","stroke-miterlimit"],["strokeOpacity","stroke-opacity"],["strokeWidth","stroke-width"],["textAnchor","text-anchor"],["textDecoration","text-decoration"],["textRendering","text-rendering"],["transformOrigin","transform-origin"],["underlinePosition","underline-position"],["underlineThickness","underline-thickness"],["unicodeBidi","unicode-bidi"],["unicodeRange","unicode-range"],["unitsPerEm","units-per-em"],["vAlphabetic","v-alphabetic"],["vHanging","v-hanging"],["vIdeographic","v-ideographic"],["vMathematical","v-mathematical"],["vectorEffect","vector-effect"],["vertAdvY","vert-adv-y"],["vertOriginX","vert-origin-x"],["vertOriginY","vert-origin-y"],["wordSpacing","word-spacing"],["writingMode","writing-mode"],["xmlnsXlink","xmlns:xlink"],["xHeight","x-height"]]),hR=/^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;function md(e){return hR.test(""+e)?"javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')":e}function cn(){}var Hh=null;function k0(e){return e=e.target||e.srcElement||window,e.correspondingUseElement&&(e=e.correspondingUseElement),e.nodeType===3?e.parentNode:e}var Yl=null,tu=null;function zy(e){var t=bu(e);if(t&&(e=t.stateNode)){var r=e[uo]||null;e:switch(e=t.stateNode,t.type){case"input":if(Nh(e,r.value,r.defaultValue,r.defaultValue,r.checked,r.defaultChecked,r.type,r.name),t=r.name,r.type==="radio"&&t!=null){for(r=e;r.parentNode;)r=r.parentNode;for(r=r.querySelectorAll('input[name="'+Wo(""+t)+'"][type="radio"]'),t=0;t<r.length;t++){var o=r[t];if(o!==e&&o.form===e.form){var a=o[uo]||null;if(!a)throw Error(M(90));Nh(o,a.value,a.defaultValue,a.defaultValue,a.checked,a.defaultChecked,a.type,a.name)}}for(t=0;t<r.length;t++)o=r[t],o.form===e.form&&px(o)}break e;case"textarea":hx(e,r.value,r.defaultValue);break e;case"select":t=r.value,t!=null&&eu(e,!!r.multiple,t,!1)}}}var eh=!1;function yx(e,t,r){if(eh)return e(t,r);eh=!0;try{var o=e(t);return o}finally{if(eh=!1,(Yl!==null||tu!==null)&&(dp(),Yl&&(t=Yl,e=tu,tu=Yl=null,zy(t),e)))for(t=0;t<e.length;t++)zy(e[t])}}function jc(e,t){var r=e.stateNode;if(r===null)return null;var o=r[uo]||null;if(o===null)return null;r=o[t];e:switch(t){case"onClick":case"onClickCapture":case"onDoubleClick":case"onDoubleClickCapture":case"onMouseDown":case"onMouseDownCapture":case"onMouseMove":case"onMouseMoveCapture":case"onMouseUp":case"onMouseUpCapture":case"onMouseEnter":(o=!o.disabled)||(e=e.type,o=!(e==="button"||e==="input"||e==="select"||e==="textarea")),e=!o;break e;default:e=!1}if(e)return null;if(r&&typeof r!="function")throw Error(M(231,t,typeof r));return r}var gn=!(typeof window>"u"||typeof window.document>"u"||typeof window.document.createElement>"u"),Gh=!1;if(gn)try{Ul={},Object.defineProperty(Ul,"passive",{get:function(){Gh=!0}}),window.addEventListener("test",Ul,Ul),window.removeEventListener("test",Ul,Ul)}catch{Gh=!1}var Ul,zi=null,T0=null,dd=null;function xx(){if(dd)return dd;var e,t=T0,r=t.length,o,a="value"in zi?zi.value:zi.textContent,n=a.length;for(e=0;e<r&&t[e]===a[e];e++);var i=r-e;for(o=1;o<=i&&t[r-o]===a[n-o];o++);return dd=a.slice(e,1<o?1-o:void 0)}function pd(e){var t=e.keyCode;return"charCode"in e?(e=e.charCode,e===0&&t===13&&(e=13)):e=t,e===10&&(e=13),32<=e||e===13?e:0}function Zm(){return!0}function By(){return!1}function co(e){function t(r,o,a,n,i){this._reactName=r,this._targetInst=a,this.type=o,this.nativeEvent=n,this.target=i,this.currentTarget=null;for(var s in e)e.hasOwnProperty(s)&&(r=e[s],this[s]=r?r(n):n[s]);return this.isDefaultPrevented=(n.defaultPrevented!=null?n.defaultPrevented:n.returnValue===!1)?Zm:By,this.isPropagationStopped=By,this}return nt(t.prototype,{preventDefault:function(){this.defaultPrevented=!0;var r=this.nativeEvent;r&&(r.preventDefault?r.preventDefault():typeof r.returnValue!="unknown"&&(r.returnValue=!1),this.isDefaultPrevented=Zm)},stopPropagation:function(){var r=this.nativeEvent;r&&(r.stopPropagation?r.stopPropagation():typeof r.cancelBubble!="unknown"&&(r.cancelBubble=!0),this.isPropagationStopped=Zm)},persist:function(){},isPersistent:Zm}),t}var rl={eventPhase:0,bubbles:0,cancelable:0,timeStamp:function(e){return e.timeStamp||Date.now()},defaultPrevented:0,isTrusted:0},rp=co(rl),cf=nt({},rl,{view:0,detail:0}),vR=co(cf),th,rh,xc,op=nt({},cf,{screenX:0,screenY:0,clientX:0,clientY:0,pageX:0,pageY:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,getModifierState:M0,button:0,buttons:0,relatedTarget:function(e){return e.relatedTarget===void 0?e.fromElement===e.srcElement?e.toElement:e.fromElement:e.relatedTarget},movementX:function(e){return"movementX"in e?e.movementX:(e!==xc&&(xc&&e.type==="mousemove"?(th=e.screenX-xc.screenX,rh=e.screenY-xc.screenY):rh=th=0,xc=e),th)},movementY:function(e){return"movementY"in e?e.movementY:rh}}),Uy=co(op),bR=nt({},op,{dataTransfer:0}),yR=co(bR),xR=nt({},cf,{relatedTarget:0}),oh=co(xR),SR=nt({},rl,{animationName:0,elapsedTime:0,pseudoElement:0}),_R=co(SR),wR=nt({},rl,{clipboardData:function(e){return"clipboardData"in e?e.clipboardData:window.clipboardData}}),CR=co(wR),PR=nt({},rl,{data:0}),Vy=co(PR),AR={Esc:"Escape",Spacebar:" ",Left:"ArrowLeft",Up:"ArrowUp",Right:"ArrowRight",Down:"ArrowDown",Del:"Delete",Win:"OS",Menu:"ContextMenu",Apps:"ContextMenu",Scroll:"ScrollLock",MozPrintableKey:"Unidentified"},ER={8:"Backspace",9:"Tab",12:"Clear",13:"Enter",16:"Shift",17:"Control",18:"Alt",19:"Pause",20:"CapsLock",27:"Escape",32:" ",33:"PageUp",34:"PageDown",35:"End",36:"Home",37:"ArrowLeft",38:"ArrowUp",39:"ArrowRight",40:"ArrowDown",45:"Insert",46:"Delete",112:"F1",113:"F2",114:"F3",115:"F4",116:"F5",117:"F6",118:"F7",119:"F8",120:"F9",121:"F10",122:"F11",123:"F12",144:"NumLock",145:"ScrollLock",224:"Meta"},RR={Alt:"altKey",Control:"ctrlKey",Meta:"metaKey",Shift:"shiftKey"};function DR(e){var t=this.nativeEvent;return t.getModifierState?t.getModifierState(e):(e=RR[e])?!!t[e]:!1}function M0(){return DR}var kR=nt({},cf,{key:function(e){if(e.key){var t=AR[e.key]||e.key;if(t!=="Unidentified")return t}return e.type==="keypress"?(e=pd(e),e===13?"Enter":String.fromCharCode(e)):e.type==="keydown"||e.type==="keyup"?ER[e.keyCode]||"Unidentified":""},code:0,location:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,repeat:0,locale:0,getModifierState:M0,charCode:function(e){return e.type==="keypress"?pd(e):0},keyCode:function(e){return e.type==="keydown"||e.type==="keyup"?e.keyCode:0},which:function(e){return e.type==="keypress"?pd(e):e.type==="keydown"||e.type==="keyup"?e.keyCode:0}}),TR=co(kR),MR=nt({},op,{pointerId:0,width:0,height:0,pressure:0,tangentialPressure:0,tiltX:0,tiltY:0,twist:0,pointerType:0,isPrimary:0}),Ny=co(MR),OR=nt({},cf,{touches:0,targetTouches:0,changedTouches:0,altKey:0,metaKey:0,ctrlKey:0,shiftKey:0,getModifierState:M0}),zR=co(OR),BR=nt({},rl,{propertyName:0,elapsedTime:0,pseudoElement:0}),UR=co(BR),VR=nt({},op,{deltaX:function(e){return"deltaX"in e?e.deltaX:"wheelDeltaX"in e?-e.wheelDeltaX:0},deltaY:function(e){return"deltaY"in e?e.deltaY:"wheelDeltaY"in e?-e.wheelDeltaY:"wheelDelta"in e?-e.wheelDelta:0},deltaZ:0,deltaMode:0}),NR=co(VR),IR=nt({},rl,{newState:0,oldState:0}),HR=co(IR),GR=[9,13,27,32],O0=gn&&"CompositionEvent"in window,Tc=null;gn&&"documentMode"in document&&(Tc=document.documentMode);var LR=gn&&"TextEvent"in window&&!Tc,Sx=gn&&(!O0||Tc&&8<Tc&&11>=Tc),Iy=" ",Hy=!1;function _x(e,t){switch(e){case"keyup":return GR.indexOf(t.keyCode)!==-1;case"keydown":return t.keyCode!==229;case"keypress":case"mousedown":case"focusout":return!0;default:return!1}}function wx(e){return e=e.detail,typeof e=="object"&&"data"in e?e.data:null}var jl=!1;function FR(e,t){switch(e){case"compositionend":return wx(t);case"keypress":return t.which!==32?null:(Hy=!0,Iy);case"textInput":return e=t.data,e===Iy&&Hy?null:e;default:return null}}function YR(e,t){if(jl)return e==="compositionend"||!O0&&_x(e,t)?(e=xx(),dd=T0=zi=null,jl=!1,e):null;switch(e){case"paste":return null;case"keypress":if(!(t.ctrlKey||t.altKey||t.metaKey)||t.ctrlKey&&t.altKey){if(t.char&&1<t.char.length)return t.char;if(t.which)return String.fromCharCode(t.which)}return null;case"compositionend":return Sx&&t.locale!=="ko"?null:t.data;default:return null}}var jR={color:!0,date:!0,datetime:!0,"datetime-local":!0,email:!0,month:!0,number:!0,password:!0,range:!0,search:!0,tel:!0,text:!0,time:!0,url:!0,week:!0};function Gy(e){var t=e&&e.nodeName&&e.nodeName.toLowerCase();return t==="input"?!!jR[e.type]:t==="textarea"}function Cx(e,t,r,o){Yl?tu?tu.push(o):tu=[o]:Yl=o,t=Xd(t,"onChange"),0<t.length&&(r=new rp("onChange","change",null,r,o),e.push({event:r,listeners:t}))}var Mc=null,Wc=null;function WR(e){y_(e,0)}function ap(e){var t=Rc(e);if(px(t))return e}function Ly(e,t){if(e==="change")return t}var Px=!1;gn&&(gn?(ed="oninput"in document,ed||(ah=document.createElement("div"),ah.setAttribute("oninput","return;"),ed=typeof ah.oninput=="function"),Jm=ed):Jm=!1,Px=Jm&&(!document.documentMode||9<document.documentMode));var Jm,ed,ah;function Fy(){Mc&&(Mc.detachEvent("onpropertychange",Ax),Wc=Mc=null)}function Ax(e){if(e.propertyName==="value"&&ap(Wc)){var t=[];Cx(t,Wc,e,k0(e)),yx(WR,t)}}function qR(e,t,r){e==="focusin"?(Fy(),Mc=t,Wc=r,Mc.attachEvent("onpropertychange",Ax)):e==="focusout"&&Fy()}function XR(e){if(e==="selectionchange"||e==="keyup"||e==="keydown")return ap(Wc)}function QR(e,t){if(e==="click")return ap(t)}function $R(e,t){if(e==="input"||e==="change")return ap(t)}function KR(e,t){return e===t&&(e!==0||1/e===1/t)||e!==e&&t!==t}var Do=typeof Object.is=="function"?Object.is:KR;function qc(e,t){if(Do(e,t))return!0;if(typeof e!="object"||e===null||typeof t!="object"||t===null)return!1;var r=Object.keys(e),o=Object.keys(t);if(r.length!==o.length)return!1;for(o=0;o<r.length;o++){var a=r[o];if(!Bh.call(t,a)||!Do(e[a],t[a]))return!1}return!0}function Yy(e){for(;e&&e.firstChild;)e=e.firstChild;return e}function jy(e,t){var r=Yy(e);e=0;for(var o;r;){if(r.nodeType===3){if(o=e+r.textContent.length,e<=t&&o>=t)return{node:r,offset:t-e};e=o}e:{for(;r;){if(r.nextSibling){r=r.nextSibling;break e}r=r.parentNode}r=void 0}r=Yy(r)}}function Ex(e,t){return e&&t?e===t?!0:e&&e.nodeType===3?!1:t&&t.nodeType===3?Ex(e,t.parentNode):"contains"in e?e.contains(t):e.compareDocumentPosition?!!(e.compareDocumentPosition(t)&16):!1:!1}function Rx(e){e=e!=null&&e.ownerDocument!=null&&e.ownerDocument.defaultView!=null?e.ownerDocument.defaultView:window;for(var t=kd(e.document);t instanceof e.HTMLIFrameElement;){try{var r=typeof t.contentWindow.location.href=="string"}catch{r=!1}if(r)e=t.contentWindow;else break;t=kd(e.document)}return t}function z0(e){var t=e&&e.nodeName&&e.nodeName.toLowerCase();return t&&(t==="input"&&(e.type==="text"||e.type==="search"||e.type==="tel"||e.type==="url"||e.type==="password")||t==="textarea"||e.contentEditable==="true")}var ZR=gn&&"documentMode"in document&&11>=document.documentMode,Wl=null,Lh=null,Oc=null,Fh=!1;function Wy(e,t,r){var o=r.window===r?r.document:r.nodeType===9?r:r.ownerDocument;Fh||Wl==null||Wl!==kd(o)||(o=Wl,"selectionStart"in o&&z0(o)?o={start:o.selectionStart,end:o.selectionEnd}:(o=(o.ownerDocument&&o.ownerDocument.defaultView||window).getSelection(),o={anchorNode:o.anchorNode,anchorOffset:o.anchorOffset,focusNode:o.focusNode,focusOffset:o.focusOffset}),Oc&&qc(Oc,o)||(Oc=o,o=Xd(Lh,"onSelect"),0<o.length&&(t=new rp("onSelect","select",null,t,r),e.push({event:t,listeners:o}),t.target=Wl)))}function Hs(e,t){var r={};return r[e.toLowerCase()]=t.toLowerCase(),r["Webkit"+e]="webkit"+t,r["Moz"+e]="moz"+t,r}var ql={animationend:Hs("Animation","AnimationEnd"),animationiteration:Hs("Animation","AnimationIteration"),animationstart:Hs("Animation","AnimationStart"),transitionrun:Hs("Transition","TransitionRun"),transitionstart:Hs("Transition","TransitionStart"),transitioncancel:Hs("Transition","TransitionCancel"),transitionend:Hs("Transition","TransitionEnd")},nh={},Dx={};gn&&(Dx=document.createElement("div").style,"AnimationEvent"in window||(delete ql.animationend.animation,delete ql.animationiteration.animation,delete ql.animationstart.animation),"TransitionEvent"in window||delete ql.transitionend.transition);function ol(e){if(nh[e])return nh[e];if(!ql[e])return e;var t=ql[e],r;for(r in t)if(t.hasOwnProperty(r)&&r in Dx)return nh[e]=t[r];return e}var kx=ol("animationend"),Tx=ol("animationiteration"),Mx=ol("animationstart"),JR=ol("transitionrun"),e8=ol("transitionstart"),t8=ol("transitioncancel"),Ox=ol("transitionend"),zx=new Map,Yh="abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");Yh.push("scrollEnd");function ga(e,t){zx.set(e,t),tl(t,[e])}var Td=typeof reportError=="function"?reportError:function(e){if(typeof window=="object"&&typeof window.ErrorEvent=="function"){var t=new window.ErrorEvent("error",{bubbles:!0,cancelable:!0,message:typeof e=="object"&&e!==null&&typeof e.message=="string"?String(e.message):String(e),error:e});if(!window.dispatchEvent(t))return}else if(typeof process=="object"&&typeof process.emit=="function"){process.emit("uncaughtException",e);return}console.error(e)},Lo=[],Xl=0,B0=0;function np(){for(var e=Xl,t=B0=Xl=0;t<e;){var r=Lo[t];Lo[t++]=null;var o=Lo[t];Lo[t++]=null;var a=Lo[t];Lo[t++]=null;var n=Lo[t];if(Lo[t++]=null,o!==null&&a!==null){var i=o.pending;i===null?a.next=a:(a.next=i.next,i.next=a),o.pending=a}n!==0&&Bx(r,a,n)}}function ip(e,t,r,o){Lo[Xl++]=e,Lo[Xl++]=t,Lo[Xl++]=r,Lo[Xl++]=o,B0|=o,e.lanes|=o,e=e.alternate,e!==null&&(e.lanes|=o)}function U0(e,t,r,o){return ip(e,t,r,o),Md(e)}function al(e,t){return ip(e,null,null,t),Md(e)}function Bx(e,t,r){e.lanes|=r;var o=e.alternate;o!==null&&(o.lanes|=r);for(var a=!1,n=e.return;n!==null;)n.childLanes|=r,o=n.alternate,o!==null&&(o.childLanes|=r),n.tag===22&&(e=n.stateNode,e===null||e._visibility&1||(a=!0)),e=n,n=n.return;return e.tag===3?(n=e.stateNode,a&&t!==null&&(a=31-Eo(r),e=n.hiddenUpdates,o=e[a],o===null?e[a]=[t]:o.push(t),t.lane=r|536870912),n):null}function Md(e){if(50<Lc)throw Lc=0,f0=null,Error(M(185));for(var t=e.return;t!==null;)e=t,t=e.return;return e.tag===3?e.stateNode:null}var Ql={};function r8(e,t,r,o){this.tag=e,this.key=r,this.sibling=this.child=this.return=this.stateNode=this.type=this.elementType=null,this.index=0,this.refCleanup=this.ref=null,this.pendingProps=t,this.dependencies=this.memoizedState=this.updateQueue=this.memoizedProps=null,this.mode=o,this.subtreeFlags=this.flags=0,this.deletions=null,this.childLanes=this.lanes=0,this.alternate=null}function wo(e,t,r,o){return new r8(e,t,r,o)}function V0(e){return e=e.prototype,!(!e||!e.isReactComponent)}function mn(e,t){var r=e.alternate;return r===null?(r=wo(e.tag,t,e.key,e.mode),r.elementType=e.elementType,r.type=e.type,r.stateNode=e.stateNode,r.alternate=e,e.alternate=r):(r.pendingProps=t,r.type=e.type,r.flags=0,r.subtreeFlags=0,r.deletions=null),r.flags=e.flags&65011712,r.childLanes=e.childLanes,r.lanes=e.lanes,r.child=e.child,r.memoizedProps=e.memoizedProps,r.memoizedState=e.memoizedState,r.updateQueue=e.updateQueue,t=e.dependencies,r.dependencies=t===null?null:{lanes:t.lanes,firstContext:t.firstContext},r.sibling=e.sibling,r.index=e.index,r.ref=e.ref,r.refCleanup=e.refCleanup,r}function Ux(e,t){e.flags&=65011714;var r=e.alternate;return r===null?(e.childLanes=0,e.lanes=t,e.child=null,e.subtreeFlags=0,e.memoizedProps=null,e.memoizedState=null,e.updateQueue=null,e.dependencies=null,e.stateNode=null):(e.childLanes=r.childLanes,e.lanes=r.lanes,e.child=r.child,e.subtreeFlags=0,e.deletions=null,e.memoizedProps=r.memoizedProps,e.memoizedState=r.memoizedState,e.updateQueue=r.updateQueue,e.type=r.type,t=r.dependencies,e.dependencies=t===null?null:{lanes:t.lanes,firstContext:t.firstContext}),e}function gd(e,t,r,o,a,n){var i=0;if(o=e,typeof e=="function")V0(e)&&(i=1);else if(typeof e=="string")i=n6(e,r,Ua.current)?26:e==="html"||e==="head"||e==="body"?27:5;else e:switch(e){case Th:return e=wo(31,r,t,a),e.elementType=Th,e.lanes=n,e;case Gl:return Ws(r.children,a,n,t);case tx:i=8,a|=24;break;case Rh:return e=wo(12,r,t,a|2),e.elementType=Rh,e.lanes=n,e;case Dh:return e=wo(13,r,t,a),e.elementType=Dh,e.lanes=n,e;case kh:return e=wo(19,r,t,a),e.elementType=kh,e.lanes=n,e;default:if(typeof e=="object"&&e!==null)switch(e.$$typeof){case un:i=10;break e;case rx:i=9;break e;case w0:i=11;break e;case C0:i=14;break e;case Ei:i=16,o=null;break e}i=29,r=Error(M(130,e===null?"null":typeof e,"")),o=null}return t=wo(i,r,t,a),t.elementType=e,t.type=o,t.lanes=n,t}function Ws(e,t,r,o){return e=wo(7,e,o,t),e.lanes=r,e}function ih(e,t,r){return e=wo(6,e,null,t),e.lanes=r,e}function Vx(e){var t=wo(18,null,null,0);return t.stateNode=e,t}function sh(e,t,r){return t=wo(4,e.children!==null?e.children:[],e.key,t),t.lanes=r,t.stateNode={containerInfo:e.containerInfo,pendingChildren:null,implementation:e.implementation},t}var qy=new WeakMap;function qo(e,t){if(typeof e=="object"&&e!==null){var r=qy.get(e);return r!==void 0?r:(t={value:e,source:t,stack:Ry(t)},qy.set(e,t),t)}return{value:e,source:t,stack:Ry(t)}}var $l=[],Kl=0,Od=null,Xc=0,Yo=[],jo=0,qi=null,Oa=1,za="";function sn(e,t){$l[Kl++]=Xc,$l[Kl++]=Od,Od=e,Xc=t}function Nx(e,t,r){Yo[jo++]=Oa,Yo[jo++]=za,Yo[jo++]=qi,qi=e;var o=Oa;e=za;var a=32-Eo(o)-1;o&=~(1<<a),r+=1;var n=32-Eo(t)+a;if(30<n){var i=a-a%5;n=(o&(1<<i)-1).toString(32),o>>=i,a-=i,Oa=1<<32-Eo(t)+a|r<<a|o,za=n+e}else Oa=1<<n|r<<a|o,za=e}function N0(e){e.return!==null&&(sn(e,1),Nx(e,1,0))}function I0(e){for(;e===Od;)Od=$l[--Kl],$l[Kl]=null,Xc=$l[--Kl],$l[Kl]=null;for(;e===qi;)qi=Yo[--jo],Yo[jo]=null,za=Yo[--jo],Yo[jo]=null,Oa=Yo[--jo],Yo[jo]=null}function Ix(e,t){Yo[jo++]=Oa,Yo[jo++]=za,Yo[jo++]=qi,Oa=t.id,za=t.overflow,qi=e}var br=null,at=null,Ce=!1,Ii=null,Xo=!1,jh=Error(M(519));function Xi(e){var t=Error(M(418,1<arguments.length&&arguments[1]!==void 0&&arguments[1]?"text":"HTML",""));throw Qc(qo(t,e)),jh}function Xy(e){var t=e.stateNode,r=e.type,o=e.memoizedProps;switch(t[vr]=e,t[uo]=o,r){case"dialog":ye("cancel",t),ye("close",t);break;case"iframe":case"object":case"embed":ye("load",t);break;case"video":case"audio":for(r=0;r<Jc.length;r++)ye(Jc[r],t);break;case"source":ye("error",t);break;case"img":case"image":case"link":ye("error",t),ye("load",t);break;case"details":ye("toggle",t);break;case"input":ye("invalid",t),gx(t,o.value,o.defaultValue,o.checked,o.defaultChecked,o.type,o.name,!0);break;case"select":ye("invalid",t);break;case"textarea":ye("invalid",t),vx(t,o.value,o.defaultValue,o.children)}r=o.children,typeof r!="string"&&typeof r!="number"&&typeof r!="bigint"||t.textContent===""+r||o.suppressHydrationWarning===!0||S_(t.textContent,r)?(o.popover!=null&&(ye("beforetoggle",t),ye("toggle",t)),o.onScroll!=null&&ye("scroll",t),o.onScrollEnd!=null&&ye("scrollend",t),o.onClick!=null&&(t.onclick=cn),t=!0):t=!1,t||Xi(e,!0)}function Qy(e){for(br=e.return;br;)switch(br.tag){case 5:case 31:case 13:Xo=!1;return;case 27:case 3:Xo=!0;return;default:br=br.return}}function Vl(e){if(e!==br)return!1;if(!Ce)return Qy(e),Ce=!0,!1;var t=e.tag,r;if((r=t!==3&&t!==27)&&((r=t===5)&&(r=e.type,r=!(r!=="form"&&r!=="button")||h0(e.type,e.memoizedProps)),r=!r),r&&at&&Xi(e),Qy(e),t===13){if(e=e.memoizedState,e=e!==null?e.dehydrated:null,!e)throw Error(M(317));at=V2(e)}else if(t===31){if(e=e.memoizedState,e=e!==null?e.dehydrated:null,!e)throw Error(M(317));at=V2(e)}else t===27?(t=at,Zi(e.type)?(e=x0,x0=null,at=e):at=t):at=br?$o(e.stateNode.nextSibling):null;return!0}function $s(){at=br=null,Ce=!1}function lh(){var e=Ii;return e!==null&&(so===null?so=e:so.push.apply(so,e),Ii=null),e}function Qc(e){Ii===null?Ii=[e]:Ii.push(e)}var Wh=Va(null),nl=null,fn=null;function Di(e,t,r){et(Wh,t._currentValue),t._currentValue=r}function dn(e){e._currentValue=Wh.current,fr(Wh)}function qh(e,t,r){for(;e!==null;){var o=e.alternate;if((e.childLanes&t)!==t?(e.childLanes|=t,o!==null&&(o.childLanes|=t)):o!==null&&(o.childLanes&t)!==t&&(o.childLanes|=t),e===r)break;e=e.return}}function Xh(e,t,r,o){var a=e.child;for(a!==null&&(a.return=e);a!==null;){var n=a.dependencies;if(n!==null){var i=a.child;n=n.firstContext;e:for(;n!==null;){var s=n;n=a;for(var l=0;l<t.length;l++)if(s.context===t[l]){n.lanes|=r,s=n.alternate,s!==null&&(s.lanes|=r),qh(n.return,r,e),o||(i=null);break e}n=s.next}}else if(a.tag===18){if(i=a.return,i===null)throw Error(M(341));i.lanes|=r,n=i.alternate,n!==null&&(n.lanes|=r),qh(i,r,e),i=null}else i=a.child;if(i!==null)i.return=a;else for(i=a;i!==null;){if(i===e){i=null;break}if(a=i.sibling,a!==null){a.return=i.return,i=a;break}i=i.return}a=i}}function yu(e,t,r,o){e=null;for(var a=t,n=!1;a!==null;){if(!n){if((a.flags&524288)!==0)n=!0;else if((a.flags&262144)!==0)break}if(a.tag===10){var i=a.alternate;if(i===null)throw Error(M(387));if(i=i.memoizedProps,i!==null){var s=a.type;Do(a.pendingProps.value,i.value)||(e!==null?e.push(s):e=[s])}}else if(a===Ad.current){if(i=a.alternate,i===null)throw Error(M(387));i.memoizedState.memoizedState!==a.memoizedState.memoizedState&&(e!==null?e.push(tf):e=[tf])}a=a.return}e!==null&&Xh(t,e,r,o),t.flags|=262144}function zd(e){for(e=e.firstContext;e!==null;){if(!Do(e.context._currentValue,e.memoizedValue))return!0;e=e.next}return!1}function Ks(e){nl=e,fn=null,e=e.dependencies,e!==null&&(e.firstContext=null)}function yr(e){return Hx(nl,e)}function td(e,t){return nl===null&&Ks(e),Hx(e,t)}function Hx(e,t){var r=t._currentValue;if(t={context:t,memoizedValue:r,next:null},fn===null){if(e===null)throw Error(M(308));fn=t,e.dependencies={lanes:0,firstContext:t},e.flags|=524288}else fn=fn.next=t;return r}var o8=typeof AbortController<"u"?AbortController:function(){var e=[],t=this.signal={aborted:!1,addEventListener:function(r,o){e.push(o)}};this.abort=function(){t.aborted=!0,e.forEach(function(r){return r()})}},a8=ar.unstable_scheduleCallback,n8=ar.unstable_NormalPriority,Ft={$$typeof:un,Consumer:null,Provider:null,_currentValue:null,_currentValue2:null,_threadCount:0};function H0(){return{controller:new o8,data:new Map,refCount:0}}function ff(e){e.refCount--,e.refCount===0&&a8(n8,function(){e.controller.abort()})}var zc=null,Qh=0,uu=0,ru=null;function i8(e,t){if(zc===null){var r=zc=[];Qh=0,uu=f1(),ru={status:"pending",value:void 0,then:function(o){r.push(o)}}}return Qh++,t.then($y,$y),t}function $y(){if(--Qh===0&&zc!==null){ru!==null&&(ru.status="fulfilled");var e=zc;zc=null,uu=0,ru=null;for(var t=0;t<e.length;t++)(0,e[t])()}}function s8(e,t){var r=[],o={status:"pending",value:null,reason:null,then:function(a){r.push(a)}};return e.then(function(){o.status="fulfilled",o.value=t;for(var a=0;a<r.length;a++)(0,r[a])(t)},function(a){for(o.status="rejected",o.reason=a,a=0;a<r.length;a++)(0,r[a])(void 0)}),o}var Ky=de.S;de.S=function(e,t){e_=Po(),typeof t=="object"&&t!==null&&typeof t.then=="function"&&i8(e,t),Ky!==null&&Ky(e,t)};var qs=Va(null);function G0(){var e=qs.current;return e!==null?e:Ke.pooledCache}function hd(e,t){t===null?et(qs,qs.current):et(qs,t.pool)}function Gx(){var e=G0();return e===null?null:{parent:Ft._currentValue,pool:e}}var xu=Error(M(460)),L0=Error(M(474)),sp=Error(M(542)),Bd={then:function(){}};function Zy(e){return e=e.status,e==="fulfilled"||e==="rejected"}function Lx(e,t,r){switch(r=e[r],r===void 0?e.push(t):r!==t&&(t.then(cn,cn),t=r),t.status){case"fulfilled":return t.value;case"rejected":throw e=t.reason,e2(e),e;default:if(typeof t.status=="string")t.then(cn,cn);else{if(e=Ke,e!==null&&100<e.shellSuspendCounter)throw Error(M(482));e=t,e.status="pending",e.then(function(o){if(t.status==="pending"){var a=t;a.status="fulfilled",a.value=o}},function(o){if(t.status==="pending"){var a=t;a.status="rejected",a.reason=o}})}switch(t.status){case"fulfilled":return t.value;case"rejected":throw e=t.reason,e2(e),e}throw Xs=t,xu}}function Fs(e){try{var t=e._init;return t(e._payload)}catch(r){throw r!==null&&typeof r=="object"&&typeof r.then=="function"?(Xs=r,xu):r}}var Xs=null;function Jy(){if(Xs===null)throw Error(M(459));var e=Xs;return Xs=null,e}function e2(e){if(e===xu||e===sp)throw Error(M(483))}var ou=null,$c=0;function rd(e){var t=$c;return $c+=1,ou===null&&(ou=[]),Lx(ou,e,t)}function Sc(e,t){t=t.props.ref,e.ref=t!==void 0?t:null}function od(e,t){throw t.$$typeof===qE?Error(M(525)):(e=Object.prototype.toString.call(t),Error(M(31,e==="[object Object]"?"object with keys {"+Object.keys(t).join(", ")+"}":e)))}function Fx(e){function t(d,p){if(e){var y=d.deletions;y===null?(d.deletions=[p],d.flags|=16):y.push(p)}}function r(d,p){if(!e)return null;for(;p!==null;)t(d,p),p=p.sibling;return null}function o(d){for(var p=new Map;d!==null;)d.key!==null?p.set(d.key,d):p.set(d.index,d),d=d.sibling;return p}function a(d,p){return d=mn(d,p),d.index=0,d.sibling=null,d}function n(d,p,y){return d.index=y,e?(y=d.alternate,y!==null?(y=y.index,y<p?(d.flags|=67108866,p):y):(d.flags|=67108866,p)):(d.flags|=1048576,p)}function i(d){return e&&d.alternate===null&&(d.flags|=67108866),d}function s(d,p,y,S){return p===null||p.tag!==6?(p=ih(y,d.mode,S),p.return=d,p):(p=a(p,y),p.return=d,p)}function l(d,p,y,S){var A=y.type;return A===Gl?c(d,p,y.props.children,S,y.key):p!==null&&(p.elementType===A||typeof A=="object"&&A!==null&&A.$$typeof===Ei&&Fs(A)===p.type)?(p=a(p,y.props),Sc(p,y),p.return=d,p):(p=gd(y.type,y.key,y.props,null,d.mode,S),Sc(p,y),p.return=d,p)}function u(d,p,y,S){return p===null||p.tag!==4||p.stateNode.containerInfo!==y.containerInfo||p.stateNode.implementation!==y.implementation?(p=sh(y,d.mode,S),p.return=d,p):(p=a(p,y.children||[]),p.return=d,p)}function c(d,p,y,S,A){return p===null||p.tag!==7?(p=Ws(y,d.mode,S,A),p.return=d,p):(p=a(p,y),p.return=d,p)}function m(d,p,y){if(typeof p=="string"&&p!==""||typeof p=="number"||typeof p=="bigint")return p=ih(""+p,d.mode,y),p.return=d,p;if(typeof p=="object"&&p!==null){switch(p.$$typeof){case qm:return y=gd(p.type,p.key,p.props,null,d.mode,y),Sc(y,p),y.return=d,y;case Ac:return p=sh(p,d.mode,y),p.return=d,p;case Ei:return p=Fs(p),m(d,p,y)}if(Ec(p)||yc(p))return p=Ws(p,d.mode,y,null),p.return=d,p;if(typeof p.then=="function")return m(d,rd(p),y);if(p.$$typeof===un)return m(d,td(d,p),y);od(d,p)}return null}function f(d,p,y,S){var A=p!==null?p.key:null;if(typeof y=="string"&&y!==""||typeof y=="number"||typeof y=="bigint")return A!==null?null:s(d,p,""+y,S);if(typeof y=="object"&&y!==null){switch(y.$$typeof){case qm:return y.key===A?l(d,p,y,S):null;case Ac:return y.key===A?u(d,p,y,S):null;case Ei:return y=Fs(y),f(d,p,y,S)}if(Ec(y)||yc(y))return A!==null?null:c(d,p,y,S,null);if(typeof y.then=="function")return f(d,p,rd(y),S);if(y.$$typeof===un)return f(d,p,td(d,y),S);od(d,y)}return null}function g(d,p,y,S,A){if(typeof S=="string"&&S!==""||typeof S=="number"||typeof S=="bigint")return d=d.get(y)||null,s(p,d,""+S,A);if(typeof S=="object"&&S!==null){switch(S.$$typeof){case qm:return d=d.get(S.key===null?y:S.key)||null,l(p,d,S,A);case Ac:return d=d.get(S.key===null?y:S.key)||null,u(p,d,S,A);case Ei:return S=Fs(S),g(d,p,y,S,A)}if(Ec(S)||yc(S))return d=d.get(y)||null,c(p,d,S,A,null);if(typeof S.then=="function")return g(d,p,y,rd(S),A);if(S.$$typeof===un)return g(d,p,y,td(p,S),A);od(p,S)}return null}function b(d,p,y,S){for(var A=null,P=null,C=p,k=p=0,O=null;C!==null&&k<y.length;k++){C.index>k?(O=C,C=null):O=C.sibling;var D=f(d,C,y[k],S);if(D===null){C===null&&(C=O);break}e&&C&&D.alternate===null&&t(d,C),p=n(D,p,k),P===null?A=D:P.sibling=D,P=D,C=O}if(k===y.length)return r(d,C),Ce&&sn(d,k),A;if(C===null){for(;k<y.length;k++)C=m(d,y[k],S),C!==null&&(p=n(C,p,k),P===null?A=C:P.sibling=C,P=C);return Ce&&sn(d,k),A}for(C=o(C);k<y.length;k++)O=g(C,d,k,y[k],S),O!==null&&(e&&O.alternate!==null&&C.delete(O.key===null?k:O.key),p=n(O,p,k),P===null?A=O:P.sibling=O,P=O);return e&&C.forEach(function(z){return t(d,z)}),Ce&&sn(d,k),A}function v(d,p,y,S){if(y==null)throw Error(M(151));for(var A=null,P=null,C=p,k=p=0,O=null,D=y.next();C!==null&&!D.done;k++,D=y.next()){C.index>k?(O=C,C=null):O=C.sibling;var z=f(d,C,D.value,S);if(z===null){C===null&&(C=O);break}e&&C&&z.alternate===null&&t(d,C),p=n(z,p,k),P===null?A=z:P.sibling=z,P=z,C=O}if(D.done)return r(d,C),Ce&&sn(d,k),A;if(C===null){for(;!D.done;k++,D=y.next())D=m(d,D.value,S),D!==null&&(p=n(D,p,k),P===null?A=D:P.sibling=D,P=D);return Ce&&sn(d,k),A}for(C=o(C);!D.done;k++,D=y.next())D=g(C,d,k,D.value,S),D!==null&&(e&&D.alternate!==null&&C.delete(D.key===null?k:D.key),p=n(D,p,k),P===null?A=D:P.sibling=D,P=D);return e&&C.forEach(function(V){return t(d,V)}),Ce&&sn(d,k),A}function x(d,p,y,S){if(typeof y=="object"&&y!==null&&y.type===Gl&&y.key===null&&(y=y.props.children),typeof y=="object"&&y!==null){switch(y.$$typeof){case qm:e:{for(var A=y.key;p!==null;){if(p.key===A){if(A=y.type,A===Gl){if(p.tag===7){r(d,p.sibling),S=a(p,y.props.children),S.return=d,d=S;break e}}else if(p.elementType===A||typeof A=="object"&&A!==null&&A.$$typeof===Ei&&Fs(A)===p.type){r(d,p.sibling),S=a(p,y.props),Sc(S,y),S.return=d,d=S;break e}r(d,p);break}else t(d,p);p=p.sibling}y.type===Gl?(S=Ws(y.props.children,d.mode,S,y.key),S.return=d,d=S):(S=gd(y.type,y.key,y.props,null,d.mode,S),Sc(S,y),S.return=d,d=S)}return i(d);case Ac:e:{for(A=y.key;p!==null;){if(p.key===A)if(p.tag===4&&p.stateNode.containerInfo===y.containerInfo&&p.stateNode.implementation===y.implementation){r(d,p.sibling),S=a(p,y.children||[]),S.return=d,d=S;break e}else{r(d,p);break}else t(d,p);p=p.sibling}S=sh(y,d.mode,S),S.return=d,d=S}return i(d);case Ei:return y=Fs(y),x(d,p,y,S)}if(Ec(y))return b(d,p,y,S);if(yc(y)){if(A=yc(y),typeof A!="function")throw Error(M(150));return y=A.call(y),v(d,p,y,S)}if(typeof y.then=="function")return x(d,p,rd(y),S);if(y.$$typeof===un)return x(d,p,td(d,y),S);od(d,y)}return typeof y=="string"&&y!==""||typeof y=="number"||typeof y=="bigint"?(y=""+y,p!==null&&p.tag===6?(r(d,p.sibling),S=a(p,y),S.return=d,d=S):(r(d,p),S=ih(y,d.mode,S),S.return=d,d=S),i(d)):r(d,p)}return function(d,p,y,S){try{$c=0;var A=x(d,p,y,S);return ou=null,A}catch(C){if(C===xu||C===sp)throw C;var P=wo(29,C,null,d.mode);return P.lanes=S,P.return=d,P}}}var Zs=Fx(!0),Yx=Fx(!1),Ri=!1;function F0(e){e.updateQueue={baseState:e.memoizedState,firstBaseUpdate:null,lastBaseUpdate:null,shared:{pending:null,lanes:0,hiddenCallbacks:null},callbacks:null}}function $h(e,t){e=e.updateQueue,t.updateQueue===e&&(t.updateQueue={baseState:e.baseState,firstBaseUpdate:e.firstBaseUpdate,lastBaseUpdate:e.lastBaseUpdate,shared:e.shared,callbacks:null})}function Hi(e){return{lane:e,tag:0,payload:null,callback:null,next:null}}function Gi(e,t,r){var o=e.updateQueue;if(o===null)return null;if(o=o.shared,(Ue&2)!==0){var a=o.pending;return a===null?t.next=t:(t.next=a.next,a.next=t),o.pending=t,t=Md(e),Bx(e,null,r),t}return ip(e,o,t,r),Md(e)}function Bc(e,t,r){if(t=t.updateQueue,t!==null&&(t=t.shared,(r&4194048)!==0)){var o=t.lanes;o&=e.pendingLanes,r|=o,t.lanes=r,lx(e,r)}}function uh(e,t){var r=e.updateQueue,o=e.alternate;if(o!==null&&(o=o.updateQueue,r===o)){var a=null,n=null;if(r=r.firstBaseUpdate,r!==null){do{var i={lane:r.lane,tag:r.tag,payload:r.payload,callback:null,next:null};n===null?a=n=i:n=n.next=i,r=r.next}while(r!==null);n===null?a=n=t:n=n.next=t}else a=n=t;r={baseState:o.baseState,firstBaseUpdate:a,lastBaseUpdate:n,shared:o.shared,callbacks:o.callbacks},e.updateQueue=r;return}e=r.lastBaseUpdate,e===null?r.firstBaseUpdate=t:e.next=t,r.lastBaseUpdate=t}var Kh=!1;function Uc(){if(Kh){var e=ru;if(e!==null)throw e}}function Vc(e,t,r,o){Kh=!1;var a=e.updateQueue;Ri=!1;var n=a.firstBaseUpdate,i=a.lastBaseUpdate,s=a.shared.pending;if(s!==null){a.shared.pending=null;var l=s,u=l.next;l.next=null,i===null?n=u:i.next=u,i=l;var c=e.alternate;c!==null&&(c=c.updateQueue,s=c.lastBaseUpdate,s!==i&&(s===null?c.firstBaseUpdate=u:s.next=u,c.lastBaseUpdate=l))}if(n!==null){var m=a.baseState;i=0,c=u=l=null,s=n;do{var f=s.lane&-536870913,g=f!==s.lane;if(g?(_e&f)===f:(o&f)===f){f!==0&&f===uu&&(Kh=!0),c!==null&&(c=c.next={lane:0,tag:s.tag,payload:s.payload,callback:null,next:null});e:{var b=e,v=s;f=t;var x=r;switch(v.tag){case 1:if(b=v.payload,typeof b=="function"){m=b.call(x,m,f);break e}m=b;break e;case 3:b.flags=b.flags&-65537|128;case 0:if(b=v.payload,f=typeof b=="function"?b.call(x,m,f):b,f==null)break e;m=nt({},m,f);break e;case 2:Ri=!0}}f=s.callback,f!==null&&(e.flags|=64,g&&(e.flags|=8192),g=a.callbacks,g===null?a.callbacks=[f]:g.push(f))}else g={lane:f,tag:s.tag,payload:s.payload,callback:s.callback,next:null},c===null?(u=c=g,l=m):c=c.next=g,i|=f;if(s=s.next,s===null){if(s=a.shared.pending,s===null)break;g=s,s=g.next,g.next=null,a.lastBaseUpdate=g,a.shared.pending=null}}while(!0);c===null&&(l=m),a.baseState=l,a.firstBaseUpdate=u,a.lastBaseUpdate=c,n===null&&(a.shared.lanes=0),$i|=i,e.lanes=i,e.memoizedState=m}}function jx(e,t){if(typeof e!="function")throw Error(M(191,e));e.call(t)}function Wx(e,t){var r=e.callbacks;if(r!==null)for(e.callbacks=null,e=0;e<r.length;e++)jx(r[e],t)}var cu=Va(null),Ud=Va(0);function t2(e,t){e=yn,et(Ud,e),et(cu,t),yn=e|t.baseLanes}function Zh(){et(Ud,yn),et(cu,cu.current)}function Y0(){yn=Ud.current,fr(cu),fr(Ud)}var ko=Va(null),Qo=null;function ki(e){var t=e.alternate;et(Ot,Ot.current&1),et(ko,e),Qo===null&&(t===null||cu.current!==null||t.memoizedState!==null)&&(Qo=e)}function Jh(e){et(Ot,Ot.current),et(ko,e),Qo===null&&(Qo=e)}function qx(e){e.tag===22?(et(Ot,Ot.current),et(ko,e),Qo===null&&(Qo=e)):Ti(e)}function Ti(){et(Ot,Ot.current),et(ko,ko.current)}function _o(e){fr(ko),Qo===e&&(Qo=null),fr(Ot)}var Ot=Va(0);function Vd(e){for(var t=e;t!==null;){if(t.tag===13){var r=t.memoizedState;if(r!==null&&(r=r.dehydrated,r===null||b0(r)||y0(r)))return t}else if(t.tag===19&&(t.memoizedProps.revealOrder==="forwards"||t.memoizedProps.revealOrder==="backwards"||t.memoizedProps.revealOrder==="unstable_legacy-backwards"||t.memoizedProps.revealOrder==="together")){if((t.flags&128)!==0)return t}else if(t.child!==null){t.child.return=t,t=t.child;continue}if(t===e)break;for(;t.sibling===null;){if(t.return===null||t.return===e)return null;t=t.return}t.sibling.return=t.return,t=t.sibling}return null}var hn=0,he=null,Xe=null,Gt=null,Nd=!1,au=!1,Js=!1,Id=0,Kc=0,nu=null,l8=0;function Et(){throw Error(M(321))}function j0(e,t){if(t===null)return!1;for(var r=0;r<t.length&&r<e.length;r++)if(!Do(e[r],t[r]))return!1;return!0}function W0(e,t,r,o,a,n){return hn=n,he=t,t.memoizedState=null,t.updateQueue=null,t.lanes=0,de.H=e===null||e.memoizedState===null?CS:o1,Js=!1,n=r(o,a),Js=!1,au&&(n=Qx(t,r,o,a)),Xx(e),n}function Xx(e){de.H=Zc;var t=Xe!==null&&Xe.next!==null;if(hn=0,Gt=Xe=he=null,Nd=!1,Kc=0,nu=null,t)throw Error(M(300));e===null||Yt||(e=e.dependencies,e!==null&&zd(e)&&(Yt=!0))}function Qx(e,t,r,o){he=e;var a=0;do{if(au&&(nu=null),Kc=0,au=!1,25<=a)throw Error(M(301));if(a+=1,Gt=Xe=null,e.updateQueue!=null){var n=e.updateQueue;n.lastEffect=null,n.events=null,n.stores=null,n.memoCache!=null&&(n.memoCache.index=0)}de.H=PS,n=t(r,o)}while(au);return n}function u8(){var e=de.H,t=e.useState()[0];return t=typeof t.then=="function"?mf(t):t,e=e.useState()[0],(Xe!==null?Xe.memoizedState:null)!==e&&(he.flags|=1024),t}function q0(){var e=Id!==0;return Id=0,e}function X0(e,t,r){t.updateQueue=e.updateQueue,t.flags&=-2053,e.lanes&=~r}function Q0(e){if(Nd){for(e=e.memoizedState;e!==null;){var t=e.queue;t!==null&&(t.pending=null),e=e.next}Nd=!1}hn=0,Gt=Xe=he=null,au=!1,Kc=Id=0,nu=null}function jr(){var e={memoizedState:null,baseState:null,baseQueue:null,queue:null,next:null};return Gt===null?he.memoizedState=Gt=e:Gt=Gt.next=e,Gt}function zt(){if(Xe===null){var e=he.alternate;e=e!==null?e.memoizedState:null}else e=Xe.next;var t=Gt===null?he.memoizedState:Gt.next;if(t!==null)Gt=t,Xe=e;else{if(e===null)throw he.alternate===null?Error(M(467)):Error(M(310));Xe=e,e={memoizedState:Xe.memoizedState,baseState:Xe.baseState,baseQueue:Xe.baseQueue,queue:Xe.queue,next:null},Gt===null?he.memoizedState=Gt=e:Gt=Gt.next=e}return Gt}function lp(){return{lastEffect:null,events:null,stores:null,memoCache:null}}function mf(e){var t=Kc;return Kc+=1,nu===null&&(nu=[]),e=Lx(nu,e,t),t=he,(Gt===null?t.memoizedState:Gt.next)===null&&(t=t.alternate,de.H=t===null||t.memoizedState===null?CS:o1),e}function up(e){if(e!==null&&typeof e=="object"){if(typeof e.then=="function")return mf(e);if(e.$$typeof===un)return yr(e)}throw Error(M(438,String(e)))}function $0(e){var t=null,r=he.updateQueue;if(r!==null&&(t=r.memoCache),t==null){var o=he.alternate;o!==null&&(o=o.updateQueue,o!==null&&(o=o.memoCache,o!=null&&(t={data:o.data.map(function(a){return a.slice()}),index:0})))}if(t==null&&(t={data:[],index:0}),r===null&&(r=lp(),he.updateQueue=r),r.memoCache=t,r=t.data[t.index],r===void 0)for(r=t.data[t.index]=Array(e),o=0;o<e;o++)r[o]=XE;return t.index++,r}function vn(e,t){return typeof t=="function"?t(e):t}function vd(e){var t=zt();return K0(t,Xe,e)}function K0(e,t,r){var o=e.queue;if(o===null)throw Error(M(311));o.lastRenderedReducer=r;var a=e.baseQueue,n=o.pending;if(n!==null){if(a!==null){var i=a.next;a.next=n.next,n.next=i}t.baseQueue=a=n,o.pending=null}if(n=e.baseState,a===null)e.memoizedState=n;else{t=a.next;var s=i=null,l=null,u=t,c=!1;do{var m=u.lane&-536870913;if(m!==u.lane?(_e&m)===m:(hn&m)===m){var f=u.revertLane;if(f===0)l!==null&&(l=l.next={lane:0,revertLane:0,gesture:null,action:u.action,hasEagerState:u.hasEagerState,eagerState:u.eagerState,next:null}),m===uu&&(c=!0);else if((hn&f)===f){u=u.next,f===uu&&(c=!0);continue}else m={lane:0,revertLane:u.revertLane,gesture:null,action:u.action,hasEagerState:u.hasEagerState,eagerState:u.eagerState,next:null},l===null?(s=l=m,i=n):l=l.next=m,he.lanes|=f,$i|=f;m=u.action,Js&&r(n,m),n=u.hasEagerState?u.eagerState:r(n,m)}else f={lane:m,revertLane:u.revertLane,gesture:u.gesture,action:u.action,hasEagerState:u.hasEagerState,eagerState:u.eagerState,next:null},l===null?(s=l=f,i=n):l=l.next=f,he.lanes|=m,$i|=m;u=u.next}while(u!==null&&u!==t);if(l===null?i=n:l.next=s,!Do(n,e.memoizedState)&&(Yt=!0,c&&(r=ru,r!==null)))throw r;e.memoizedState=n,e.baseState=i,e.baseQueue=l,o.lastRenderedState=n}return a===null&&(o.lanes=0),[e.memoizedState,o.dispatch]}function ch(e){var t=zt(),r=t.queue;if(r===null)throw Error(M(311));r.lastRenderedReducer=e;var o=r.dispatch,a=r.pending,n=t.memoizedState;if(a!==null){r.pending=null;var i=a=a.next;do n=e(n,i.action),i=i.next;while(i!==a);Do(n,t.memoizedState)||(Yt=!0),t.memoizedState=n,t.baseQueue===null&&(t.baseState=n),r.lastRenderedState=n}return[n,o]}function $x(e,t,r){var o=he,a=zt(),n=Ce;if(n){if(r===void 0)throw Error(M(407));r=r()}else r=t();var i=!Do((Xe||a).memoizedState,r);if(i&&(a.memoizedState=r,Yt=!0),a=a.queue,Z0(Jx.bind(null,o,a,e),[e]),a.getSnapshot!==t||i||Gt!==null&&Gt.memoizedState.tag&1){if(o.flags|=2048,fu(9,{destroy:void 0},Zx.bind(null,o,a,r,t),null),Ke===null)throw Error(M(349));n||(hn&127)!==0||Kx(o,t,r)}return r}function Kx(e,t,r){e.flags|=16384,e={getSnapshot:t,value:r},t=he.updateQueue,t===null?(t=lp(),he.updateQueue=t,t.stores=[e]):(r=t.stores,r===null?t.stores=[e]:r.push(e))}function Zx(e,t,r,o){t.value=r,t.getSnapshot=o,eS(t)&&tS(e)}function Jx(e,t,r){return r(function(){eS(t)&&tS(e)})}function eS(e){var t=e.getSnapshot;e=e.value;try{var r=t();return!Do(e,r)}catch{return!0}}function tS(e){var t=al(e,2);t!==null&&lo(t,e,2)}function e0(e){var t=jr();if(typeof e=="function"){var r=e;if(e=r(),Js){Oi(!0);try{r()}finally{Oi(!1)}}}return t.memoizedState=t.baseState=e,t.queue={pending:null,lanes:0,dispatch:null,lastRenderedReducer:vn,lastRenderedState:e},t}function rS(e,t,r,o){return e.baseState=r,K0(e,Xe,typeof o=="function"?o:vn)}function c8(e,t,r,o,a){if(fp(e))throw Error(M(485));if(e=t.action,e!==null){var n={payload:a,action:e,next:null,isTransition:!0,status:"pending",value:null,reason:null,listeners:[],then:function(i){n.listeners.push(i)}};de.T!==null?r(!0):n.isTransition=!1,o(n),r=t.pending,r===null?(n.next=t.pending=n,oS(t,n)):(n.next=r.next,t.pending=r.next=n)}}function oS(e,t){var r=t.action,o=t.payload,a=e.state;if(t.isTransition){var n=de.T,i={};de.T=i;try{var s=r(a,o),l=de.S;l!==null&&l(i,s),r2(e,t,s)}catch(u){t0(e,t,u)}finally{n!==null&&i.types!==null&&(n.types=i.types),de.T=n}}else try{n=r(a,o),r2(e,t,n)}catch(u){t0(e,t,u)}}function r2(e,t,r){r!==null&&typeof r=="object"&&typeof r.then=="function"?r.then(function(o){o2(e,t,o)},function(o){return t0(e,t,o)}):o2(e,t,r)}function o2(e,t,r){t.status="fulfilled",t.value=r,aS(t),e.state=r,t=e.pending,t!==null&&(r=t.next,r===t?e.pending=null:(r=r.next,t.next=r,oS(e,r)))}function t0(e,t,r){var o=e.pending;if(e.pending=null,o!==null){o=o.next;do t.status="rejected",t.reason=r,aS(t),t=t.next;while(t!==o)}e.action=null}function aS(e){e=e.listeners;for(var t=0;t<e.length;t++)(0,e[t])()}function nS(e,t){return t}function a2(e,t){if(Ce){var r=Ke.formState;if(r!==null){e:{var o=he;if(Ce){if(at){t:{for(var a=at,n=Xo;a.nodeType!==8;){if(!n){a=null;break t}if(a=$o(a.nextSibling),a===null){a=null;break t}}n=a.data,a=n==="F!"||n==="F"?a:null}if(a){at=$o(a.nextSibling),o=a.data==="F!";break e}}Xi(o)}o=!1}o&&(t=r[0])}}return r=jr(),r.memoizedState=r.baseState=t,o={pending:null,lanes:0,dispatch:null,lastRenderedReducer:nS,lastRenderedState:t},r.queue=o,r=SS.bind(null,he,o),o.dispatch=r,o=e0(!1),n=r1.bind(null,he,!1,o.queue),o=jr(),a={state:t,dispatch:null,action:e,pending:null},o.queue=a,r=c8.bind(null,he,a,n,r),a.dispatch=r,o.memoizedState=e,[t,r,!1]}function n2(e){var t=zt();return iS(t,Xe,e)}function iS(e,t,r){if(t=K0(e,t,nS)[0],e=vd(vn)[0],typeof t=="object"&&t!==null&&typeof t.then=="function")try{var o=mf(t)}catch(i){throw i===xu?sp:i}else o=t;t=zt();var a=t.queue,n=a.dispatch;return r!==t.memoizedState&&(he.flags|=2048,fu(9,{destroy:void 0},f8.bind(null,a,r),null)),[o,n,e]}function f8(e,t){e.action=t}function i2(e){var t=zt(),r=Xe;if(r!==null)return iS(t,r,e);zt(),t=t.memoizedState,r=zt();var o=r.queue.dispatch;return r.memoizedState=e,[t,o,!1]}function fu(e,t,r,o){return e={tag:e,create:r,deps:o,inst:t,next:null},t=he.updateQueue,t===null&&(t=lp(),he.updateQueue=t),r=t.lastEffect,r===null?t.lastEffect=e.next=e:(o=r.next,r.next=e,e.next=o,t.lastEffect=e),e}function sS(){return zt().memoizedState}function bd(e,t,r,o){var a=jr();he.flags|=e,a.memoizedState=fu(1|t,{destroy:void 0},r,o===void 0?null:o)}function cp(e,t,r,o){var a=zt();o=o===void 0?null:o;var n=a.memoizedState.inst;Xe!==null&&o!==null&&j0(o,Xe.memoizedState.deps)?a.memoizedState=fu(t,n,r,o):(he.flags|=e,a.memoizedState=fu(1|t,n,r,o))}function s2(e,t){bd(8390656,8,e,t)}function Z0(e,t){cp(2048,8,e,t)}function m8(e){he.flags|=4;var t=he.updateQueue;if(t===null)t=lp(),he.updateQueue=t,t.events=[e];else{var r=t.events;r===null?t.events=[e]:r.push(e)}}function lS(e){var t=zt().memoizedState;return m8({ref:t,nextImpl:e}),function(){if((Ue&2)!==0)throw Error(M(440));return t.impl.apply(void 0,arguments)}}function uS(e,t){return cp(4,2,e,t)}function cS(e,t){return cp(4,4,e,t)}function fS(e,t){if(typeof t=="function"){e=e();var r=t(e);return function(){typeof r=="function"?r():t(null)}}if(t!=null)return e=e(),t.current=e,function(){t.current=null}}function mS(e,t,r){r=r!=null?r.concat([e]):null,cp(4,4,fS.bind(null,t,e),r)}function J0(){}function dS(e,t){var r=zt();t=t===void 0?null:t;var o=r.memoizedState;return t!==null&&j0(t,o[1])?o[0]:(r.memoizedState=[e,t],e)}function pS(e,t){var r=zt();t=t===void 0?null:t;var o=r.memoizedState;if(t!==null&&j0(t,o[1]))return o[0];if(o=e(),Js){Oi(!0);try{e()}finally{Oi(!1)}}return r.memoizedState=[o,t],o}function e1(e,t,r){return r===void 0||(hn&1073741824)!==0&&(_e&261930)===0?e.memoizedState=t:(e.memoizedState=r,e=r_(),he.lanes|=e,$i|=e,r)}function gS(e,t,r,o){return Do(r,t)?r:cu.current!==null?(e=e1(e,r,o),Do(e,t)||(Yt=!0),e):(hn&42)===0||(hn&1073741824)!==0&&(_e&261930)===0?(Yt=!0,e.memoizedState=r):(e=r_(),he.lanes|=e,$i|=e,t)}function hS(e,t,r,o,a){var n=Ve.p;Ve.p=n!==0&&8>n?n:8;var i=de.T,s={};de.T=s,r1(e,!1,t,r);try{var l=a(),u=de.S;if(u!==null&&u(s,l),l!==null&&typeof l=="object"&&typeof l.then=="function"){var c=s8(l,o);Nc(e,t,c,Ro(e))}else Nc(e,t,o,Ro(e))}catch(m){Nc(e,t,{then:function(){},status:"rejected",reason:m},Ro())}finally{Ve.p=n,i!==null&&s.types!==null&&(i.types=s.types),de.T=i}}function d8(){}function r0(e,t,r,o){if(e.tag!==5)throw Error(M(476));var a=vS(e).queue;hS(e,a,t,js,r===null?d8:function(){return bS(e),r(o)})}function vS(e){var t=e.memoizedState;if(t!==null)return t;t={memoizedState:js,baseState:js,baseQueue:null,queue:{pending:null,lanes:0,dispatch:null,lastRenderedReducer:vn,lastRenderedState:js},next:null};var r={};return t.next={memoizedState:r,baseState:r,baseQueue:null,queue:{pending:null,lanes:0,dispatch:null,lastRenderedReducer:vn,lastRenderedState:r},next:null},e.memoizedState=t,e=e.alternate,e!==null&&(e.memoizedState=t),t}function bS(e){var t=vS(e);t.next===null&&(t=e.alternate.memoizedState),Nc(e,t.next.queue,{},Ro())}function t1(){return yr(tf)}function yS(){return zt().memoizedState}function xS(){return zt().memoizedState}function p8(e){for(var t=e.return;t!==null;){switch(t.tag){case 24:case 3:var r=Ro();e=Hi(r);var o=Gi(t,e,r);o!==null&&(lo(o,t,r),Bc(o,t,r)),t={cache:H0()},e.payload=t;return}t=t.return}}function g8(e,t,r){var o=Ro();r={lane:o,revertLane:0,gesture:null,action:r,hasEagerState:!1,eagerState:null,next:null},fp(e)?_S(t,r):(r=U0(e,t,r,o),r!==null&&(lo(r,e,o),wS(r,t,o)))}function SS(e,t,r){var o=Ro();Nc(e,t,r,o)}function Nc(e,t,r,o){var a={lane:o,revertLane:0,gesture:null,action:r,hasEagerState:!1,eagerState:null,next:null};if(fp(e))_S(t,a);else{var n=e.alternate;if(e.lanes===0&&(n===null||n.lanes===0)&&(n=t.lastRenderedReducer,n!==null))try{var i=t.lastRenderedState,s=n(i,r);if(a.hasEagerState=!0,a.eagerState=s,Do(s,i))return ip(e,t,a,0),Ke===null&&np(),!1}catch{}if(r=U0(e,t,a,o),r!==null)return lo(r,e,o),wS(r,t,o),!0}return!1}function r1(e,t,r,o){if(o={lane:2,revertLane:f1(),gesture:null,action:o,hasEagerState:!1,eagerState:null,next:null},fp(e)){if(t)throw Error(M(479))}else t=U0(e,r,o,2),t!==null&&lo(t,e,2)}function fp(e){var t=e.alternate;return e===he||t!==null&&t===he}function _S(e,t){au=Nd=!0;var r=e.pending;r===null?t.next=t:(t.next=r.next,r.next=t),e.pending=t}function wS(e,t,r){if((r&4194048)!==0){var o=t.lanes;o&=e.pendingLanes,r|=o,t.lanes=r,lx(e,r)}}var Zc={readContext:yr,use:up,useCallback:Et,useContext:Et,useEffect:Et,useImperativeHandle:Et,useLayoutEffect:Et,useInsertionEffect:Et,useMemo:Et,useReducer:Et,useRef:Et,useState:Et,useDebugValue:Et,useDeferredValue:Et,useTransition:Et,useSyncExternalStore:Et,useId:Et,useHostTransitionStatus:Et,useFormState:Et,useActionState:Et,useOptimistic:Et,useMemoCache:Et,useCacheRefresh:Et};Zc.useEffectEvent=Et;var CS={readContext:yr,use:up,useCallback:function(e,t){return jr().memoizedState=[e,t===void 0?null:t],e},useContext:yr,useEffect:s2,useImperativeHandle:function(e,t,r){r=r!=null?r.concat([e]):null,bd(4194308,4,fS.bind(null,t,e),r)},useLayoutEffect:function(e,t){return bd(4194308,4,e,t)},useInsertionEffect:function(e,t){bd(4,2,e,t)},useMemo:function(e,t){var r=jr();t=t===void 0?null:t;var o=e();if(Js){Oi(!0);try{e()}finally{Oi(!1)}}return r.memoizedState=[o,t],o},useReducer:function(e,t,r){var o=jr();if(r!==void 0){var a=r(t);if(Js){Oi(!0);try{r(t)}finally{Oi(!1)}}}else a=t;return o.memoizedState=o.baseState=a,e={pending:null,lanes:0,dispatch:null,lastRenderedReducer:e,lastRenderedState:a},o.queue=e,e=e.dispatch=g8.bind(null,he,e),[o.memoizedState,e]},useRef:function(e){var t=jr();return e={current:e},t.memoizedState=e},useState:function(e){e=e0(e);var t=e.queue,r=SS.bind(null,he,t);return t.dispatch=r,[e.memoizedState,r]},useDebugValue:J0,useDeferredValue:function(e,t){var r=jr();return e1(r,e,t)},useTransition:function(){var e=e0(!1);return e=hS.bind(null,he,e.queue,!0,!1),jr().memoizedState=e,[!1,e]},useSyncExternalStore:function(e,t,r){var o=he,a=jr();if(Ce){if(r===void 0)throw Error(M(407));r=r()}else{if(r=t(),Ke===null)throw Error(M(349));(_e&127)!==0||Kx(o,t,r)}a.memoizedState=r;var n={value:r,getSnapshot:t};return a.queue=n,s2(Jx.bind(null,o,n,e),[e]),o.flags|=2048,fu(9,{destroy:void 0},Zx.bind(null,o,n,r,t),null),r},useId:function(){var e=jr(),t=Ke.identifierPrefix;if(Ce){var r=za,o=Oa;r=(o&~(1<<32-Eo(o)-1)).toString(32)+r,t="_"+t+"R_"+r,r=Id++,0<r&&(t+="H"+r.toString(32)),t+="_"}else r=l8++,t="_"+t+"r_"+r.toString(32)+"_";return e.memoizedState=t},useHostTransitionStatus:t1,useFormState:a2,useActionState:a2,useOptimistic:function(e){var t=jr();t.memoizedState=t.baseState=e;var r={pending:null,lanes:0,dispatch:null,lastRenderedReducer:null,lastRenderedState:null};return t.queue=r,t=r1.bind(null,he,!0,r),r.dispatch=t,[e,t]},useMemoCache:$0,useCacheRefresh:function(){return jr().memoizedState=p8.bind(null,he)},useEffectEvent:function(e){var t=jr(),r={impl:e};return t.memoizedState=r,function(){if((Ue&2)!==0)throw Error(M(440));return r.impl.apply(void 0,arguments)}}},o1={readContext:yr,use:up,useCallback:dS,useContext:yr,useEffect:Z0,useImperativeHandle:mS,useInsertionEffect:uS,useLayoutEffect:cS,useMemo:pS,useReducer:vd,useRef:sS,useState:function(){return vd(vn)},useDebugValue:J0,useDeferredValue:function(e,t){var r=zt();return gS(r,Xe.memoizedState,e,t)},useTransition:function(){var e=vd(vn)[0],t=zt().memoizedState;return[typeof e=="boolean"?e:mf(e),t]},useSyncExternalStore:$x,useId:yS,useHostTransitionStatus:t1,useFormState:n2,useActionState:n2,useOptimistic:function(e,t){var r=zt();return rS(r,Xe,e,t)},useMemoCache:$0,useCacheRefresh:xS};o1.useEffectEvent=lS;var PS={readContext:yr,use:up,useCallback:dS,useContext:yr,useEffect:Z0,useImperativeHandle:mS,useInsertionEffect:uS,useLayoutEffect:cS,useMemo:pS,useReducer:ch,useRef:sS,useState:function(){return ch(vn)},useDebugValue:J0,useDeferredValue:function(e,t){var r=zt();return Xe===null?e1(r,e,t):gS(r,Xe.memoizedState,e,t)},useTransition:function(){var e=ch(vn)[0],t=zt().memoizedState;return[typeof e=="boolean"?e:mf(e),t]},useSyncExternalStore:$x,useId:yS,useHostTransitionStatus:t1,useFormState:i2,useActionState:i2,useOptimistic:function(e,t){var r=zt();return Xe!==null?rS(r,Xe,e,t):(r.baseState=e,[e,r.queue.dispatch])},useMemoCache:$0,useCacheRefresh:xS};PS.useEffectEvent=lS;function fh(e,t,r,o){t=e.memoizedState,r=r(o,t),r=r==null?t:nt({},t,r),e.memoizedState=r,e.lanes===0&&(e.updateQueue.baseState=r)}var o0={enqueueSetState:function(e,t,r){e=e._reactInternals;var o=Ro(),a=Hi(o);a.payload=t,r!=null&&(a.callback=r),t=Gi(e,a,o),t!==null&&(lo(t,e,o),Bc(t,e,o))},enqueueReplaceState:function(e,t,r){e=e._reactInternals;var o=Ro(),a=Hi(o);a.tag=1,a.payload=t,r!=null&&(a.callback=r),t=Gi(e,a,o),t!==null&&(lo(t,e,o),Bc(t,e,o))},enqueueForceUpdate:function(e,t){e=e._reactInternals;var r=Ro(),o=Hi(r);o.tag=2,t!=null&&(o.callback=t),t=Gi(e,o,r),t!==null&&(lo(t,e,r),Bc(t,e,r))}};function l2(e,t,r,o,a,n,i){return e=e.stateNode,typeof e.shouldComponentUpdate=="function"?e.shouldComponentUpdate(o,n,i):t.prototype&&t.prototype.isPureReactComponent?!qc(r,o)||!qc(a,n):!0}function u2(e,t,r,o){e=t.state,typeof t.componentWillReceiveProps=="function"&&t.componentWillReceiveProps(r,o),typeof t.UNSAFE_componentWillReceiveProps=="function"&&t.UNSAFE_componentWillReceiveProps(r,o),t.state!==e&&o0.enqueueReplaceState(t,t.state,null)}function el(e,t){var r=t;if("ref"in t){r={};for(var o in t)o!=="ref"&&(r[o]=t[o])}if(e=e.defaultProps){r===t&&(r=nt({},r));for(var a in e)r[a]===void 0&&(r[a]=e[a])}return r}function AS(e){Td(e)}function ES(e){console.error(e)}function RS(e){Td(e)}function Hd(e,t){try{var r=e.onUncaughtError;r(t.value,{componentStack:t.stack})}catch(o){setTimeout(function(){throw o})}}function c2(e,t,r){try{var o=e.onCaughtError;o(r.value,{componentStack:r.stack,errorBoundary:t.tag===1?t.stateNode:null})}catch(a){setTimeout(function(){throw a})}}function a0(e,t,r){return r=Hi(r),r.tag=3,r.payload={element:null},r.callback=function(){Hd(e,t)},r}function DS(e){return e=Hi(e),e.tag=3,e}function kS(e,t,r,o){var a=r.type.getDerivedStateFromError;if(typeof a=="function"){var n=o.value;e.payload=function(){return a(n)},e.callback=function(){c2(t,r,o)}}var i=r.stateNode;i!==null&&typeof i.componentDidCatch=="function"&&(e.callback=function(){c2(t,r,o),typeof a!="function"&&(Li===null?Li=new Set([this]):Li.add(this));var s=o.stack;this.componentDidCatch(o.value,{componentStack:s!==null?s:""})})}function h8(e,t,r,o,a){if(r.flags|=32768,o!==null&&typeof o=="object"&&typeof o.then=="function"){if(t=r.alternate,t!==null&&yu(t,r,a,!0),r=ko.current,r!==null){switch(r.tag){case 31:case 13:return Qo===null?jd():r.alternate===null&&Rt===0&&(Rt=3),r.flags&=-257,r.flags|=65536,r.lanes=a,o===Bd?r.flags|=16384:(t=r.updateQueue,t===null?r.updateQueue=new Set([o]):t.add(o),_h(e,o,a)),!1;case 22:return r.flags|=65536,o===Bd?r.flags|=16384:(t=r.updateQueue,t===null?(t={transitions:null,markerInstances:null,retryQueue:new Set([o])},r.updateQueue=t):(r=t.retryQueue,r===null?t.retryQueue=new Set([o]):r.add(o)),_h(e,o,a)),!1}throw Error(M(435,r.tag))}return _h(e,o,a),jd(),!1}if(Ce)return t=ko.current,t!==null?((t.flags&65536)===0&&(t.flags|=256),t.flags|=65536,t.lanes=a,o!==jh&&(e=Error(M(422),{cause:o}),Qc(qo(e,r)))):(o!==jh&&(t=Error(M(423),{cause:o}),Qc(qo(t,r))),e=e.current.alternate,e.flags|=65536,a&=-a,e.lanes|=a,o=qo(o,r),a=a0(e.stateNode,o,a),uh(e,a),Rt!==4&&(Rt=2)),!1;var n=Error(M(520),{cause:o});if(n=qo(n,r),Gc===null?Gc=[n]:Gc.push(n),Rt!==4&&(Rt=2),t===null)return!0;o=qo(o,r),r=t;do{switch(r.tag){case 3:return r.flags|=65536,e=a&-a,r.lanes|=e,e=a0(r.stateNode,o,e),uh(r,e),!1;case 1:if(t=r.type,n=r.stateNode,(r.flags&128)===0&&(typeof t.getDerivedStateFromError=="function"||n!==null&&typeof n.componentDidCatch=="function"&&(Li===null||!Li.has(n))))return r.flags|=65536,a&=-a,r.lanes|=a,a=DS(a),kS(a,e,r,o),uh(r,a),!1}r=r.return}while(r!==null);return!1}var a1=Error(M(461)),Yt=!1;function hr(e,t,r,o){t.child=e===null?Yx(t,null,r,o):Zs(t,e.child,r,o)}function f2(e,t,r,o,a){r=r.render;var n=t.ref;if("ref"in o){var i={};for(var s in o)s!=="ref"&&(i[s]=o[s])}else i=o;return Ks(t),o=W0(e,t,r,i,n,a),s=q0(),e!==null&&!Yt?(X0(e,t,a),bn(e,t,a)):(Ce&&s&&N0(t),t.flags|=1,hr(e,t,o,a),t.child)}function m2(e,t,r,o,a){if(e===null){var n=r.type;return typeof n=="function"&&!V0(n)&&n.defaultProps===void 0&&r.compare===null?(t.tag=15,t.type=n,TS(e,t,n,o,a)):(e=gd(r.type,null,o,t,t.mode,a),e.ref=t.ref,e.return=t,t.child=e)}if(n=e.child,!n1(e,a)){var i=n.memoizedProps;if(r=r.compare,r=r!==null?r:qc,r(i,o)&&e.ref===t.ref)return bn(e,t,a)}return t.flags|=1,e=mn(n,o),e.ref=t.ref,e.return=t,t.child=e}function TS(e,t,r,o,a){if(e!==null){var n=e.memoizedProps;if(qc(n,o)&&e.ref===t.ref)if(Yt=!1,t.pendingProps=o=n,n1(e,a))(e.flags&131072)!==0&&(Yt=!0);else return t.lanes=e.lanes,bn(e,t,a)}return n0(e,t,r,o,a)}function MS(e,t,r,o){var a=o.children,n=e!==null?e.memoizedState:null;if(e===null&&t.stateNode===null&&(t.stateNode={_visibility:1,_pendingMarkers:null,_retryCache:null,_transitions:null}),o.mode==="hidden"){if((t.flags&128)!==0){if(n=n!==null?n.baseLanes|r:r,e!==null){for(o=t.child=e.child,a=0;o!==null;)a=a|o.lanes|o.childLanes,o=o.sibling;o=a&~n}else o=0,t.child=null;return d2(e,t,n,r,o)}if((r&536870912)!==0)t.memoizedState={baseLanes:0,cachePool:null},e!==null&&hd(t,n!==null?n.cachePool:null),n!==null?t2(t,n):Zh(),qx(t);else return o=t.lanes=536870912,d2(e,t,n!==null?n.baseLanes|r:r,r,o)}else n!==null?(hd(t,n.cachePool),t2(t,n),Ti(t),t.memoizedState=null):(e!==null&&hd(t,null),Zh(),Ti(t));return hr(e,t,a,r),t.child}function Dc(e,t){return e!==null&&e.tag===22||t.stateNode!==null||(t.stateNode={_visibility:1,_pendingMarkers:null,_retryCache:null,_transitions:null}),t.sibling}function d2(e,t,r,o,a){var n=G0();return n=n===null?null:{parent:Ft._currentValue,pool:n},t.memoizedState={baseLanes:r,cachePool:n},e!==null&&hd(t,null),Zh(),qx(t),e!==null&&yu(e,t,o,!0),t.childLanes=a,null}function yd(e,t){return t=Gd({mode:t.mode,children:t.children},e.mode),t.ref=e.ref,e.child=t,t.return=e,t}function p2(e,t,r){return Zs(t,e.child,null,r),e=yd(t,t.pendingProps),e.flags|=2,_o(t),t.memoizedState=null,e}function v8(e,t,r){var o=t.pendingProps,a=(t.flags&128)!==0;if(t.flags&=-129,e===null){if(Ce){if(o.mode==="hidden")return e=yd(t,o),t.lanes=536870912,Dc(null,e);if(Jh(t),(e=at)?(e=C_(e,Xo),e=e!==null&&e.data==="&"?e:null,e!==null&&(t.memoizedState={dehydrated:e,treeContext:qi!==null?{id:Oa,overflow:za}:null,retryLane:536870912,hydrationErrors:null},r=Vx(e),r.return=t,t.child=r,br=t,at=null)):e=null,e===null)throw Xi(t);return t.lanes=536870912,null}return yd(t,o)}var n=e.memoizedState;if(n!==null){var i=n.dehydrated;if(Jh(t),a)if(t.flags&256)t.flags&=-257,t=p2(e,t,r);else if(t.memoizedState!==null)t.child=e.child,t.flags|=128,t=null;else throw Error(M(558));else if(Yt||yu(e,t,r,!1),a=(r&e.childLanes)!==0,Yt||a){if(o=Ke,o!==null&&(i=ux(o,r),i!==0&&i!==n.retryLane))throw n.retryLane=i,al(e,i),lo(o,e,i),a1;jd(),t=p2(e,t,r)}else e=n.treeContext,at=$o(i.nextSibling),br=t,Ce=!0,Ii=null,Xo=!1,e!==null&&Ix(t,e),t=yd(t,o),t.flags|=4096;return t}return e=mn(e.child,{mode:o.mode,children:o.children}),e.ref=t.ref,t.child=e,e.return=t,e}function xd(e,t){var r=t.ref;if(r===null)e!==null&&e.ref!==null&&(t.flags|=4194816);else{if(typeof r!="function"&&typeof r!="object")throw Error(M(284));(e===null||e.ref!==r)&&(t.flags|=4194816)}}function n0(e,t,r,o,a){return Ks(t),r=W0(e,t,r,o,void 0,a),o=q0(),e!==null&&!Yt?(X0(e,t,a),bn(e,t,a)):(Ce&&o&&N0(t),t.flags|=1,hr(e,t,r,a),t.child)}function g2(e,t,r,o,a,n){return Ks(t),t.updateQueue=null,r=Qx(t,o,r,a),Xx(e),o=q0(),e!==null&&!Yt?(X0(e,t,n),bn(e,t,n)):(Ce&&o&&N0(t),t.flags|=1,hr(e,t,r,n),t.child)}function h2(e,t,r,o,a){if(Ks(t),t.stateNode===null){var n=Ql,i=r.contextType;typeof i=="object"&&i!==null&&(n=yr(i)),n=new r(o,n),t.memoizedState=n.state!==null&&n.state!==void 0?n.state:null,n.updater=o0,t.stateNode=n,n._reactInternals=t,n=t.stateNode,n.props=o,n.state=t.memoizedState,n.refs={},F0(t),i=r.contextType,n.context=typeof i=="object"&&i!==null?yr(i):Ql,n.state=t.memoizedState,i=r.getDerivedStateFromProps,typeof i=="function"&&(fh(t,r,i,o),n.state=t.memoizedState),typeof r.getDerivedStateFromProps=="function"||typeof n.getSnapshotBeforeUpdate=="function"||typeof n.UNSAFE_componentWillMount!="function"&&typeof n.componentWillMount!="function"||(i=n.state,typeof n.componentWillMount=="function"&&n.componentWillMount(),typeof n.UNSAFE_componentWillMount=="function"&&n.UNSAFE_componentWillMount(),i!==n.state&&o0.enqueueReplaceState(n,n.state,null),Vc(t,o,n,a),Uc(),n.state=t.memoizedState),typeof n.componentDidMount=="function"&&(t.flags|=4194308),o=!0}else if(e===null){n=t.stateNode;var s=t.memoizedProps,l=el(r,s);n.props=l;var u=n.context,c=r.contextType;i=Ql,typeof c=="object"&&c!==null&&(i=yr(c));var m=r.getDerivedStateFromProps;c=typeof m=="function"||typeof n.getSnapshotBeforeUpdate=="function",s=t.pendingProps!==s,c||typeof n.UNSAFE_componentWillReceiveProps!="function"&&typeof n.componentWillReceiveProps!="function"||(s||u!==i)&&u2(t,n,o,i),Ri=!1;var f=t.memoizedState;n.state=f,Vc(t,o,n,a),Uc(),u=t.memoizedState,s||f!==u||Ri?(typeof m=="function"&&(fh(t,r,m,o),u=t.memoizedState),(l=Ri||l2(t,r,l,o,f,u,i))?(c||typeof n.UNSAFE_componentWillMount!="function"&&typeof n.componentWillMount!="function"||(typeof n.componentWillMount=="function"&&n.componentWillMount(),typeof n.UNSAFE_componentWillMount=="function"&&n.UNSAFE_componentWillMount()),typeof n.componentDidMount=="function"&&(t.flags|=4194308)):(typeof n.componentDidMount=="function"&&(t.flags|=4194308),t.memoizedProps=o,t.memoizedState=u),n.props=o,n.state=u,n.context=i,o=l):(typeof n.componentDidMount=="function"&&(t.flags|=4194308),o=!1)}else{n=t.stateNode,$h(e,t),i=t.memoizedProps,c=el(r,i),n.props=c,m=t.pendingProps,f=n.context,u=r.contextType,l=Ql,typeof u=="object"&&u!==null&&(l=yr(u)),s=r.getDerivedStateFromProps,(u=typeof s=="function"||typeof n.getSnapshotBeforeUpdate=="function")||typeof n.UNSAFE_componentWillReceiveProps!="function"&&typeof n.componentWillReceiveProps!="function"||(i!==m||f!==l)&&u2(t,n,o,l),Ri=!1,f=t.memoizedState,n.state=f,Vc(t,o,n,a),Uc();var g=t.memoizedState;i!==m||f!==g||Ri||e!==null&&e.dependencies!==null&&zd(e.dependencies)?(typeof s=="function"&&(fh(t,r,s,o),g=t.memoizedState),(c=Ri||l2(t,r,c,o,f,g,l)||e!==null&&e.dependencies!==null&&zd(e.dependencies))?(u||typeof n.UNSAFE_componentWillUpdate!="function"&&typeof n.componentWillUpdate!="function"||(typeof n.componentWillUpdate=="function"&&n.componentWillUpdate(o,g,l),typeof n.UNSAFE_componentWillUpdate=="function"&&n.UNSAFE_componentWillUpdate(o,g,l)),typeof n.componentDidUpdate=="function"&&(t.flags|=4),typeof n.getSnapshotBeforeUpdate=="function"&&(t.flags|=1024)):(typeof n.componentDidUpdate!="function"||i===e.memoizedProps&&f===e.memoizedState||(t.flags|=4),typeof n.getSnapshotBeforeUpdate!="function"||i===e.memoizedProps&&f===e.memoizedState||(t.flags|=1024),t.memoizedProps=o,t.memoizedState=g),n.props=o,n.state=g,n.context=l,o=c):(typeof n.componentDidUpdate!="function"||i===e.memoizedProps&&f===e.memoizedState||(t.flags|=4),typeof n.getSnapshotBeforeUpdate!="function"||i===e.memoizedProps&&f===e.memoizedState||(t.flags|=1024),o=!1)}return n=o,xd(e,t),o=(t.flags&128)!==0,n||o?(n=t.stateNode,r=o&&typeof r.getDerivedStateFromError!="function"?null:n.render(),t.flags|=1,e!==null&&o?(t.child=Zs(t,e.child,null,a),t.child=Zs(t,null,r,a)):hr(e,t,r,a),t.memoizedState=n.state,e=t.child):e=bn(e,t,a),e}function v2(e,t,r,o){return $s(),t.flags|=256,hr(e,t,r,o),t.child}var mh={dehydrated:null,treeContext:null,retryLane:0,hydrationErrors:null};function dh(e){return{baseLanes:e,cachePool:Gx()}}function ph(e,t,r){return e=e!==null?e.childLanes&~r:0,t&&(e|=Co),e}function OS(e,t,r){var o=t.pendingProps,a=!1,n=(t.flags&128)!==0,i;if((i=n)||(i=e!==null&&e.memoizedState===null?!1:(Ot.current&2)!==0),i&&(a=!0,t.flags&=-129),i=(t.flags&32)!==0,t.flags&=-33,e===null){if(Ce){if(a?ki(t):Ti(t),(e=at)?(e=C_(e,Xo),e=e!==null&&e.data!=="&"?e:null,e!==null&&(t.memoizedState={dehydrated:e,treeContext:qi!==null?{id:Oa,overflow:za}:null,retryLane:536870912,hydrationErrors:null},r=Vx(e),r.return=t,t.child=r,br=t,at=null)):e=null,e===null)throw Xi(t);return y0(e)?t.lanes=32:t.lanes=536870912,null}var s=o.children;return o=o.fallback,a?(Ti(t),a=t.mode,s=Gd({mode:"hidden",children:s},a),o=Ws(o,a,r,null),s.return=t,o.return=t,s.sibling=o,t.child=s,o=t.child,o.memoizedState=dh(r),o.childLanes=ph(e,i,r),t.memoizedState=mh,Dc(null,o)):(ki(t),i0(t,s))}var l=e.memoizedState;if(l!==null&&(s=l.dehydrated,s!==null)){if(n)t.flags&256?(ki(t),t.flags&=-257,t=gh(e,t,r)):t.memoizedState!==null?(Ti(t),t.child=e.child,t.flags|=128,t=null):(Ti(t),s=o.fallback,a=t.mode,o=Gd({mode:"visible",children:o.children},a),s=Ws(s,a,r,null),s.flags|=2,o.return=t,s.return=t,o.sibling=s,t.child=o,Zs(t,e.child,null,r),o=t.child,o.memoizedState=dh(r),o.childLanes=ph(e,i,r),t.memoizedState=mh,t=Dc(null,o));else if(ki(t),y0(s)){if(i=s.nextSibling&&s.nextSibling.dataset,i)var u=i.dgst;i=u,o=Error(M(419)),o.stack="",o.digest=i,Qc({value:o,source:null,stack:null}),t=gh(e,t,r)}else if(Yt||yu(e,t,r,!1),i=(r&e.childLanes)!==0,Yt||i){if(i=Ke,i!==null&&(o=ux(i,r),o!==0&&o!==l.retryLane))throw l.retryLane=o,al(e,o),lo(i,e,o),a1;b0(s)||jd(),t=gh(e,t,r)}else b0(s)?(t.flags|=192,t.child=e.child,t=null):(e=l.treeContext,at=$o(s.nextSibling),br=t,Ce=!0,Ii=null,Xo=!1,e!==null&&Ix(t,e),t=i0(t,o.children),t.flags|=4096);return t}return a?(Ti(t),s=o.fallback,a=t.mode,l=e.child,u=l.sibling,o=mn(l,{mode:"hidden",children:o.children}),o.subtreeFlags=l.subtreeFlags&65011712,u!==null?s=mn(u,s):(s=Ws(s,a,r,null),s.flags|=2),s.return=t,o.return=t,o.sibling=s,t.child=o,Dc(null,o),o=t.child,s=e.child.memoizedState,s===null?s=dh(r):(a=s.cachePool,a!==null?(l=Ft._currentValue,a=a.parent!==l?{parent:l,pool:l}:a):a=Gx(),s={baseLanes:s.baseLanes|r,cachePool:a}),o.memoizedState=s,o.childLanes=ph(e,i,r),t.memoizedState=mh,Dc(e.child,o)):(ki(t),r=e.child,e=r.sibling,r=mn(r,{mode:"visible",children:o.children}),r.return=t,r.sibling=null,e!==null&&(i=t.deletions,i===null?(t.deletions=[e],t.flags|=16):i.push(e)),t.child=r,t.memoizedState=null,r)}function i0(e,t){return t=Gd({mode:"visible",children:t},e.mode),t.return=e,e.child=t}function Gd(e,t){return e=wo(22,e,null,t),e.lanes=0,e}function gh(e,t,r){return Zs(t,e.child,null,r),e=i0(t,t.pendingProps.children),e.flags|=2,t.memoizedState=null,e}function b2(e,t,r){e.lanes|=t;var o=e.alternate;o!==null&&(o.lanes|=t),qh(e.return,t,r)}function hh(e,t,r,o,a,n){var i=e.memoizedState;i===null?e.memoizedState={isBackwards:t,rendering:null,renderingStartTime:0,last:o,tail:r,tailMode:a,treeForkCount:n}:(i.isBackwards=t,i.rendering=null,i.renderingStartTime=0,i.last=o,i.tail=r,i.tailMode=a,i.treeForkCount=n)}function zS(e,t,r){var o=t.pendingProps,a=o.revealOrder,n=o.tail;o=o.children;var i=Ot.current,s=(i&2)!==0;if(s?(i=i&1|2,t.flags|=128):i&=1,et(Ot,i),hr(e,t,o,r),o=Ce?Xc:0,!s&&e!==null&&(e.flags&128)!==0)e:for(e=t.child;e!==null;){if(e.tag===13)e.memoizedState!==null&&b2(e,r,t);else if(e.tag===19)b2(e,r,t);else if(e.child!==null){e.child.return=e,e=e.child;continue}if(e===t)break e;for(;e.sibling===null;){if(e.return===null||e.return===t)break e;e=e.return}e.sibling.return=e.return,e=e.sibling}switch(a){case"forwards":for(r=t.child,a=null;r!==null;)e=r.alternate,e!==null&&Vd(e)===null&&(a=r),r=r.sibling;r=a,r===null?(a=t.child,t.child=null):(a=r.sibling,r.sibling=null),hh(t,!1,a,r,n,o);break;case"backwards":case"unstable_legacy-backwards":for(r=null,a=t.child,t.child=null;a!==null;){if(e=a.alternate,e!==null&&Vd(e)===null){t.child=a;break}e=a.sibling,a.sibling=r,r=a,a=e}hh(t,!0,r,null,n,o);break;case"together":hh(t,!1,null,null,void 0,o);break;default:t.memoizedState=null}return t.child}function bn(e,t,r){if(e!==null&&(t.dependencies=e.dependencies),$i|=t.lanes,(r&t.childLanes)===0)if(e!==null){if(yu(e,t,r,!1),(r&t.childLanes)===0)return null}else return null;if(e!==null&&t.child!==e.child)throw Error(M(153));if(t.child!==null){for(e=t.child,r=mn(e,e.pendingProps),t.child=r,r.return=t;e.sibling!==null;)e=e.sibling,r=r.sibling=mn(e,e.pendingProps),r.return=t;r.sibling=null}return t.child}function n1(e,t){return(e.lanes&t)!==0?!0:(e=e.dependencies,!!(e!==null&&zd(e)))}function b8(e,t,r){switch(t.tag){case 3:Ed(t,t.stateNode.containerInfo),Di(t,Ft,e.memoizedState.cache),$s();break;case 27:case 5:zh(t);break;case 4:Ed(t,t.stateNode.containerInfo);break;case 10:Di(t,t.type,t.memoizedProps.value);break;case 31:if(t.memoizedState!==null)return t.flags|=128,Jh(t),null;break;case 13:var o=t.memoizedState;if(o!==null)return o.dehydrated!==null?(ki(t),t.flags|=128,null):(r&t.child.childLanes)!==0?OS(e,t,r):(ki(t),e=bn(e,t,r),e!==null?e.sibling:null);ki(t);break;case 19:var a=(e.flags&128)!==0;if(o=(r&t.childLanes)!==0,o||(yu(e,t,r,!1),o=(r&t.childLanes)!==0),a){if(o)return zS(e,t,r);t.flags|=128}if(a=t.memoizedState,a!==null&&(a.rendering=null,a.tail=null,a.lastEffect=null),et(Ot,Ot.current),o)break;return null;case 22:return t.lanes=0,MS(e,t,r,t.pendingProps);case 24:Di(t,Ft,e.memoizedState.cache)}return bn(e,t,r)}function BS(e,t,r){if(e!==null)if(e.memoizedProps!==t.pendingProps)Yt=!0;else{if(!n1(e,r)&&(t.flags&128)===0)return Yt=!1,b8(e,t,r);Yt=(e.flags&131072)!==0}else Yt=!1,Ce&&(t.flags&1048576)!==0&&Nx(t,Xc,t.index);switch(t.lanes=0,t.tag){case 16:e:{var o=t.pendingProps;if(e=Fs(t.elementType),t.type=e,typeof e=="function")V0(e)?(o=el(e,o),t.tag=1,t=h2(null,t,e,o,r)):(t.tag=0,t=n0(null,t,e,o,r));else{if(e!=null){var a=e.$$typeof;if(a===w0){t.tag=11,t=f2(null,t,e,o,r);break e}else if(a===C0){t.tag=14,t=m2(null,t,e,o,r);break e}}throw t=Mh(e)||e,Error(M(306,t,""))}}return t;case 0:return n0(e,t,t.type,t.pendingProps,r);case 1:return o=t.type,a=el(o,t.pendingProps),h2(e,t,o,a,r);case 3:e:{if(Ed(t,t.stateNode.containerInfo),e===null)throw Error(M(387));o=t.pendingProps;var n=t.memoizedState;a=n.element,$h(e,t),Vc(t,o,null,r);var i=t.memoizedState;if(o=i.cache,Di(t,Ft,o),o!==n.cache&&Xh(t,[Ft],r,!0),Uc(),o=i.element,n.isDehydrated)if(n={element:o,isDehydrated:!1,cache:i.cache},t.updateQueue.baseState=n,t.memoizedState=n,t.flags&256){t=v2(e,t,o,r);break e}else if(o!==a){a=qo(Error(M(424)),t),Qc(a),t=v2(e,t,o,r);break e}else for(e=t.stateNode.containerInfo,e.nodeType===9?e=e.body:e=e.nodeName==="HTML"?e.ownerDocument.body:e,at=$o(e.firstChild),br=t,Ce=!0,Ii=null,Xo=!0,r=Yx(t,null,o,r),t.child=r;r;)r.flags=r.flags&-3|4096,r=r.sibling;else{if($s(),o===a){t=bn(e,t,r);break e}hr(e,t,o,r)}t=t.child}return t;case 26:return xd(e,t),e===null?(r=H2(t.type,null,t.pendingProps,null))?t.memoizedState=r:Ce||(r=t.type,e=t.pendingProps,o=Qd(Ni.current).createElement(r),o[vr]=t,o[uo]=e,xr(o,r,e),cr(o),t.stateNode=o):t.memoizedState=H2(t.type,e.memoizedProps,t.pendingProps,e.memoizedState),null;case 27:return zh(t),e===null&&Ce&&(o=t.stateNode=P_(t.type,t.pendingProps,Ni.current),br=t,Xo=!0,a=at,Zi(t.type)?(x0=a,at=$o(o.firstChild)):at=a),hr(e,t,t.pendingProps.children,r),xd(e,t),e===null&&(t.flags|=4194304),t.child;case 5:return e===null&&Ce&&((a=o=at)&&(o=W8(o,t.type,t.pendingProps,Xo),o!==null?(t.stateNode=o,br=t,at=$o(o.firstChild),Xo=!1,a=!0):a=!1),a||Xi(t)),zh(t),a=t.type,n=t.pendingProps,i=e!==null?e.memoizedProps:null,o=n.children,h0(a,n)?o=null:i!==null&&h0(a,i)&&(t.flags|=32),t.memoizedState!==null&&(a=W0(e,t,u8,null,null,r),tf._currentValue=a),xd(e,t),hr(e,t,o,r),t.child;case 6:return e===null&&Ce&&((e=r=at)&&(r=q8(r,t.pendingProps,Xo),r!==null?(t.stateNode=r,br=t,at=null,e=!0):e=!1),e||Xi(t)),null;case 13:return OS(e,t,r);case 4:return Ed(t,t.stateNode.containerInfo),o=t.pendingProps,e===null?t.child=Zs(t,null,o,r):hr(e,t,o,r),t.child;case 11:return f2(e,t,t.type,t.pendingProps,r);case 7:return hr(e,t,t.pendingProps,r),t.child;case 8:return hr(e,t,t.pendingProps.children,r),t.child;case 12:return hr(e,t,t.pendingProps.children,r),t.child;case 10:return o=t.pendingProps,Di(t,t.type,o.value),hr(e,t,o.children,r),t.child;case 9:return a=t.type._context,o=t.pendingProps.children,Ks(t),a=yr(a),o=o(a),t.flags|=1,hr(e,t,o,r),t.child;case 14:return m2(e,t,t.type,t.pendingProps,r);case 15:return TS(e,t,t.type,t.pendingProps,r);case 19:return zS(e,t,r);case 31:return v8(e,t,r);case 22:return MS(e,t,r,t.pendingProps);case 24:return Ks(t),o=yr(Ft),e===null?(a=G0(),a===null&&(a=Ke,n=H0(),a.pooledCache=n,n.refCount++,n!==null&&(a.pooledCacheLanes|=r),a=n),t.memoizedState={parent:o,cache:a},F0(t),Di(t,Ft,a)):((e.lanes&r)!==0&&($h(e,t),Vc(t,null,null,r),Uc()),a=e.memoizedState,n=t.memoizedState,a.parent!==o?(a={parent:o,cache:o},t.memoizedState=a,t.lanes===0&&(t.memoizedState=t.updateQueue.baseState=a),Di(t,Ft,o)):(o=n.cache,Di(t,Ft,o),o!==a.cache&&Xh(t,[Ft],r,!0))),hr(e,t,t.pendingProps.children,r),t.child;case 29:throw t.pendingProps}throw Error(M(156,t.tag))}function rn(e){e.flags|=4}function vh(e,t,r,o,a){if((t=(e.mode&32)!==0)&&(t=!1),t){if(e.flags|=16777216,(a&335544128)===a)if(e.stateNode.complete)e.flags|=8192;else if(n_())e.flags|=8192;else throw Xs=Bd,L0}else e.flags&=-16777217}function y2(e,t){if(t.type!=="stylesheet"||(t.state.loading&4)!==0)e.flags&=-16777217;else if(e.flags|=16777216,!R_(t))if(n_())e.flags|=8192;else throw Xs=Bd,L0}function ad(e,t){t!==null&&(e.flags|=4),e.flags&16384&&(t=e.tag!==22?ix():536870912,e.lanes|=t,mu|=t)}function _c(e,t){if(!Ce)switch(e.tailMode){case"hidden":t=e.tail;for(var r=null;t!==null;)t.alternate!==null&&(r=t),t=t.sibling;r===null?e.tail=null:r.sibling=null;break;case"collapsed":r=e.tail;for(var o=null;r!==null;)r.alternate!==null&&(o=r),r=r.sibling;o===null?t||e.tail===null?e.tail=null:e.tail.sibling=null:o.sibling=null}}function ot(e){var t=e.alternate!==null&&e.alternate.child===e.child,r=0,o=0;if(t)for(var a=e.child;a!==null;)r|=a.lanes|a.childLanes,o|=a.subtreeFlags&65011712,o|=a.flags&65011712,a.return=e,a=a.sibling;else for(a=e.child;a!==null;)r|=a.lanes|a.childLanes,o|=a.subtreeFlags,o|=a.flags,a.return=e,a=a.sibling;return e.subtreeFlags|=o,e.childLanes=r,t}function y8(e,t,r){var o=t.pendingProps;switch(I0(t),t.tag){case 16:case 15:case 0:case 11:case 7:case 8:case 12:case 9:case 14:return ot(t),null;case 1:return ot(t),null;case 3:return r=t.stateNode,o=null,e!==null&&(o=e.memoizedState.cache),t.memoizedState.cache!==o&&(t.flags|=2048),dn(Ft),iu(),r.pendingContext&&(r.context=r.pendingContext,r.pendingContext=null),(e===null||e.child===null)&&(Vl(t)?rn(t):e===null||e.memoizedState.isDehydrated&&(t.flags&256)===0||(t.flags|=1024,lh())),ot(t),null;case 26:var a=t.type,n=t.memoizedState;return e===null?(rn(t),n!==null?(ot(t),y2(t,n)):(ot(t),vh(t,a,null,o,r))):n?n!==e.memoizedState?(rn(t),ot(t),y2(t,n)):(ot(t),t.flags&=-16777217):(e=e.memoizedProps,e!==o&&rn(t),ot(t),vh(t,a,e,o,r)),null;case 27:if(Rd(t),r=Ni.current,a=t.type,e!==null&&t.stateNode!=null)e.memoizedProps!==o&&rn(t);else{if(!o){if(t.stateNode===null)throw Error(M(166));return ot(t),null}e=Ua.current,Vl(t)?Xy(t,e):(e=P_(a,o,r),t.stateNode=e,rn(t))}return ot(t),null;case 5:if(Rd(t),a=t.type,e!==null&&t.stateNode!=null)e.memoizedProps!==o&&rn(t);else{if(!o){if(t.stateNode===null)throw Error(M(166));return ot(t),null}if(n=Ua.current,Vl(t))Xy(t,n);else{var i=Qd(Ni.current);switch(n){case 1:n=i.createElementNS("http://www.w3.org/2000/svg",a);break;case 2:n=i.createElementNS("http://www.w3.org/1998/Math/MathML",a);break;default:switch(a){case"svg":n=i.createElementNS("http://www.w3.org/2000/svg",a);break;case"math":n=i.createElementNS("http://www.w3.org/1998/Math/MathML",a);break;case"script":n=i.createElement("div"),n.innerHTML="<script><\/script>",n=n.removeChild(n.firstChild);break;case"select":n=typeof o.is=="string"?i.createElement("select",{is:o.is}):i.createElement("select"),o.multiple?n.multiple=!0:o.size&&(n.size=o.size);break;default:n=typeof o.is=="string"?i.createElement(a,{is:o.is}):i.createElement(a)}}n[vr]=t,n[uo]=o;e:for(i=t.child;i!==null;){if(i.tag===5||i.tag===6)n.appendChild(i.stateNode);else if(i.tag!==4&&i.tag!==27&&i.child!==null){i.child.return=i,i=i.child;continue}if(i===t)break e;for(;i.sibling===null;){if(i.return===null||i.return===t)break e;i=i.return}i.sibling.return=i.return,i=i.sibling}t.stateNode=n;e:switch(xr(n,a,o),a){case"button":case"input":case"select":case"textarea":o=!!o.autoFocus;break e;case"img":o=!0;break e;default:o=!1}o&&rn(t)}}return ot(t),vh(t,t.type,e===null?null:e.memoizedProps,t.pendingProps,r),null;case 6:if(e&&t.stateNode!=null)e.memoizedProps!==o&&rn(t);else{if(typeof o!="string"&&t.stateNode===null)throw Error(M(166));if(e=Ni.current,Vl(t)){if(e=t.stateNode,r=t.memoizedProps,o=null,a=br,a!==null)switch(a.tag){case 27:case 5:o=a.memoizedProps}e[vr]=t,e=!!(e.nodeValue===r||o!==null&&o.suppressHydrationWarning===!0||S_(e.nodeValue,r)),e||Xi(t,!0)}else e=Qd(e).createTextNode(o),e[vr]=t,t.stateNode=e}return ot(t),null;case 31:if(r=t.memoizedState,e===null||e.memoizedState!==null){if(o=Vl(t),r!==null){if(e===null){if(!o)throw Error(M(318));if(e=t.memoizedState,e=e!==null?e.dehydrated:null,!e)throw Error(M(557));e[vr]=t}else $s(),(t.flags&128)===0&&(t.memoizedState=null),t.flags|=4;ot(t),e=!1}else r=lh(),e!==null&&e.memoizedState!==null&&(e.memoizedState.hydrationErrors=r),e=!0;if(!e)return t.flags&256?(_o(t),t):(_o(t),null);if((t.flags&128)!==0)throw Error(M(558))}return ot(t),null;case 13:if(o=t.memoizedState,e===null||e.memoizedState!==null&&e.memoizedState.dehydrated!==null){if(a=Vl(t),o!==null&&o.dehydrated!==null){if(e===null){if(!a)throw Error(M(318));if(a=t.memoizedState,a=a!==null?a.dehydrated:null,!a)throw Error(M(317));a[vr]=t}else $s(),(t.flags&128)===0&&(t.memoizedState=null),t.flags|=4;ot(t),a=!1}else a=lh(),e!==null&&e.memoizedState!==null&&(e.memoizedState.hydrationErrors=a),a=!0;if(!a)return t.flags&256?(_o(t),t):(_o(t),null)}return _o(t),(t.flags&128)!==0?(t.lanes=r,t):(r=o!==null,e=e!==null&&e.memoizedState!==null,r&&(o=t.child,a=null,o.alternate!==null&&o.alternate.memoizedState!==null&&o.alternate.memoizedState.cachePool!==null&&(a=o.alternate.memoizedState.cachePool.pool),n=null,o.memoizedState!==null&&o.memoizedState.cachePool!==null&&(n=o.memoizedState.cachePool.pool),n!==a&&(o.flags|=2048)),r!==e&&r&&(t.child.flags|=8192),ad(t,t.updateQueue),ot(t),null);case 4:return iu(),e===null&&m1(t.stateNode.containerInfo),ot(t),null;case 10:return dn(t.type),ot(t),null;case 19:if(fr(Ot),o=t.memoizedState,o===null)return ot(t),null;if(a=(t.flags&128)!==0,n=o.rendering,n===null)if(a)_c(o,!1);else{if(Rt!==0||e!==null&&(e.flags&128)!==0)for(e=t.child;e!==null;){if(n=Vd(e),n!==null){for(t.flags|=128,_c(o,!1),e=n.updateQueue,t.updateQueue=e,ad(t,e),t.subtreeFlags=0,e=r,r=t.child;r!==null;)Ux(r,e),r=r.sibling;return et(Ot,Ot.current&1|2),Ce&&sn(t,o.treeForkCount),t.child}e=e.sibling}o.tail!==null&&Po()>Fd&&(t.flags|=128,a=!0,_c(o,!1),t.lanes=4194304)}else{if(!a)if(e=Vd(n),e!==null){if(t.flags|=128,a=!0,e=e.updateQueue,t.updateQueue=e,ad(t,e),_c(o,!0),o.tail===null&&o.tailMode==="hidden"&&!n.alternate&&!Ce)return ot(t),null}else 2*Po()-o.renderingStartTime>Fd&&r!==536870912&&(t.flags|=128,a=!0,_c(o,!1),t.lanes=4194304);o.isBackwards?(n.sibling=t.child,t.child=n):(e=o.last,e!==null?e.sibling=n:t.child=n,o.last=n)}return o.tail!==null?(e=o.tail,o.rendering=e,o.tail=e.sibling,o.renderingStartTime=Po(),e.sibling=null,r=Ot.current,et(Ot,a?r&1|2:r&1),Ce&&sn(t,o.treeForkCount),e):(ot(t),null);case 22:case 23:return _o(t),Y0(),o=t.memoizedState!==null,e!==null?e.memoizedState!==null!==o&&(t.flags|=8192):o&&(t.flags|=8192),o?(r&536870912)!==0&&(t.flags&128)===0&&(ot(t),t.subtreeFlags&6&&(t.flags|=8192)):ot(t),r=t.updateQueue,r!==null&&ad(t,r.retryQueue),r=null,e!==null&&e.memoizedState!==null&&e.memoizedState.cachePool!==null&&(r=e.memoizedState.cachePool.pool),o=null,t.memoizedState!==null&&t.memoizedState.cachePool!==null&&(o=t.memoizedState.cachePool.pool),o!==r&&(t.flags|=2048),e!==null&&fr(qs),null;case 24:return r=null,e!==null&&(r=e.memoizedState.cache),t.memoizedState.cache!==r&&(t.flags|=2048),dn(Ft),ot(t),null;case 25:return null;case 30:return null}throw Error(M(156,t.tag))}function x8(e,t){switch(I0(t),t.tag){case 1:return e=t.flags,e&65536?(t.flags=e&-65537|128,t):null;case 3:return dn(Ft),iu(),e=t.flags,(e&65536)!==0&&(e&128)===0?(t.flags=e&-65537|128,t):null;case 26:case 27:case 5:return Rd(t),null;case 31:if(t.memoizedState!==null){if(_o(t),t.alternate===null)throw Error(M(340));$s()}return e=t.flags,e&65536?(t.flags=e&-65537|128,t):null;case 13:if(_o(t),e=t.memoizedState,e!==null&&e.dehydrated!==null){if(t.alternate===null)throw Error(M(340));$s()}return e=t.flags,e&65536?(t.flags=e&-65537|128,t):null;case 19:return fr(Ot),null;case 4:return iu(),null;case 10:return dn(t.type),null;case 22:case 23:return _o(t),Y0(),e!==null&&fr(qs),e=t.flags,e&65536?(t.flags=e&-65537|128,t):null;case 24:return dn(Ft),null;case 25:return null;default:return null}}function US(e,t){switch(I0(t),t.tag){case 3:dn(Ft),iu();break;case 26:case 27:case 5:Rd(t);break;case 4:iu();break;case 31:t.memoizedState!==null&&_o(t);break;case 13:_o(t);break;case 19:fr(Ot);break;case 10:dn(t.type);break;case 22:case 23:_o(t),Y0(),e!==null&&fr(qs);break;case 24:dn(Ft)}}function df(e,t){try{var r=t.updateQueue,o=r!==null?r.lastEffect:null;if(o!==null){var a=o.next;r=a;do{if((r.tag&e)===e){o=void 0;var n=r.create,i=r.inst;o=n(),i.destroy=o}r=r.next}while(r!==a)}}catch(s){Fe(t,t.return,s)}}function Qi(e,t,r){try{var o=t.updateQueue,a=o!==null?o.lastEffect:null;if(a!==null){var n=a.next;o=n;do{if((o.tag&e)===e){var i=o.inst,s=i.destroy;if(s!==void 0){i.destroy=void 0,a=t;var l=r,u=s;try{u()}catch(c){Fe(a,l,c)}}}o=o.next}while(o!==n)}}catch(c){Fe(t,t.return,c)}}function VS(e){var t=e.updateQueue;if(t!==null){var r=e.stateNode;try{Wx(t,r)}catch(o){Fe(e,e.return,o)}}}function NS(e,t,r){r.props=el(e.type,e.memoizedProps),r.state=e.memoizedState;try{r.componentWillUnmount()}catch(o){Fe(e,t,o)}}function Ic(e,t){try{var r=e.ref;if(r!==null){switch(e.tag){case 26:case 27:case 5:var o=e.stateNode;break;case 30:o=e.stateNode;break;default:o=e.stateNode}typeof r=="function"?e.refCleanup=r(o):r.current=o}}catch(a){Fe(e,t,a)}}function Ba(e,t){var r=e.ref,o=e.refCleanup;if(r!==null)if(typeof o=="function")try{o()}catch(a){Fe(e,t,a)}finally{e.refCleanup=null,e=e.alternate,e!=null&&(e.refCleanup=null)}else if(typeof r=="function")try{r(null)}catch(a){Fe(e,t,a)}else r.current=null}function IS(e){var t=e.type,r=e.memoizedProps,o=e.stateNode;try{e:switch(t){case"button":case"input":case"select":case"textarea":r.autoFocus&&o.focus();break e;case"img":r.src?o.src=r.src:r.srcSet&&(o.srcset=r.srcSet)}}catch(a){Fe(e,e.return,a)}}function bh(e,t,r){try{var o=e.stateNode;H8(o,e.type,r,t),o[uo]=t}catch(a){Fe(e,e.return,a)}}function HS(e){return e.tag===5||e.tag===3||e.tag===26||e.tag===27&&Zi(e.type)||e.tag===4}function yh(e){e:for(;;){for(;e.sibling===null;){if(e.return===null||HS(e.return))return null;e=e.return}for(e.sibling.return=e.return,e=e.sibling;e.tag!==5&&e.tag!==6&&e.tag!==18;){if(e.tag===27&&Zi(e.type)||e.flags&2||e.child===null||e.tag===4)continue e;e.child.return=e,e=e.child}if(!(e.flags&2))return e.stateNode}}function s0(e,t,r){var o=e.tag;if(o===5||o===6)e=e.stateNode,t?(r.nodeType===9?r.body:r.nodeName==="HTML"?r.ownerDocument.body:r).insertBefore(e,t):(t=r.nodeType===9?r.body:r.nodeName==="HTML"?r.ownerDocument.body:r,t.appendChild(e),r=r._reactRootContainer,r!=null||t.onclick!==null||(t.onclick=cn));else if(o!==4&&(o===27&&Zi(e.type)&&(r=e.stateNode,t=null),e=e.child,e!==null))for(s0(e,t,r),e=e.sibling;e!==null;)s0(e,t,r),e=e.sibling}function Ld(e,t,r){var o=e.tag;if(o===5||o===6)e=e.stateNode,t?r.insertBefore(e,t):r.appendChild(e);else if(o!==4&&(o===27&&Zi(e.type)&&(r=e.stateNode),e=e.child,e!==null))for(Ld(e,t,r),e=e.sibling;e!==null;)Ld(e,t,r),e=e.sibling}function GS(e){var t=e.stateNode,r=e.memoizedProps;try{for(var o=e.type,a=t.attributes;a.length;)t.removeAttributeNode(a[0]);xr(t,o,r),t[vr]=e,t[uo]=r}catch(n){Fe(e,e.return,n)}}var ln=!1,Lt=!1,xh=!1,x2=typeof WeakSet=="function"?WeakSet:Set,ur=null;function S8(e,t){if(e=e.containerInfo,p0=Jd,e=Rx(e),z0(e)){if("selectionStart"in e)var r={start:e.selectionStart,end:e.selectionEnd};else e:{r=(r=e.ownerDocument)&&r.defaultView||window;var o=r.getSelection&&r.getSelection();if(o&&o.rangeCount!==0){r=o.anchorNode;var a=o.anchorOffset,n=o.focusNode;o=o.focusOffset;try{r.nodeType,n.nodeType}catch{r=null;break e}var i=0,s=-1,l=-1,u=0,c=0,m=e,f=null;t:for(;;){for(var g;m!==r||a!==0&&m.nodeType!==3||(s=i+a),m!==n||o!==0&&m.nodeType!==3||(l=i+o),m.nodeType===3&&(i+=m.nodeValue.length),(g=m.firstChild)!==null;)f=m,m=g;for(;;){if(m===e)break t;if(f===r&&++u===a&&(s=i),f===n&&++c===o&&(l=i),(g=m.nextSibling)!==null)break;m=f,f=m.parentNode}m=g}r=s===-1||l===-1?null:{start:s,end:l}}else r=null}r=r||{start:0,end:0}}else r=null;for(g0={focusedElem:e,selectionRange:r},Jd=!1,ur=t;ur!==null;)if(t=ur,e=t.child,(t.subtreeFlags&1028)!==0&&e!==null)e.return=t,ur=e;else for(;ur!==null;){switch(t=ur,n=t.alternate,e=t.flags,t.tag){case 0:if((e&4)!==0&&(e=t.updateQueue,e=e!==null?e.events:null,e!==null))for(r=0;r<e.length;r++)a=e[r],a.ref.impl=a.nextImpl;break;case 11:case 15:break;case 1:if((e&1024)!==0&&n!==null){e=void 0,r=t,a=n.memoizedProps,n=n.memoizedState,o=r.stateNode;try{var b=el(r.type,a);e=o.getSnapshotBeforeUpdate(b,n),o.__reactInternalSnapshotBeforeUpdate=e}catch(v){Fe(r,r.return,v)}}break;case 3:if((e&1024)!==0){if(e=t.stateNode.containerInfo,r=e.nodeType,r===9)v0(e);else if(r===1)switch(e.nodeName){case"HEAD":case"HTML":case"BODY":v0(e);break;default:e.textContent=""}}break;case 5:case 26:case 27:case 6:case 4:case 17:break;default:if((e&1024)!==0)throw Error(M(163))}if(e=t.sibling,e!==null){e.return=t.return,ur=e;break}ur=t.return}}function LS(e,t,r){var o=r.flags;switch(r.tag){case 0:case 11:case 15:an(e,r),o&4&&df(5,r);break;case 1:if(an(e,r),o&4)if(e=r.stateNode,t===null)try{e.componentDidMount()}catch(i){Fe(r,r.return,i)}else{var a=el(r.type,t.memoizedProps);t=t.memoizedState;try{e.componentDidUpdate(a,t,e.__reactInternalSnapshotBeforeUpdate)}catch(i){Fe(r,r.return,i)}}o&64&&VS(r),o&512&&Ic(r,r.return);break;case 3:if(an(e,r),o&64&&(e=r.updateQueue,e!==null)){if(t=null,r.child!==null)switch(r.child.tag){case 27:case 5:t=r.child.stateNode;break;case 1:t=r.child.stateNode}try{Wx(e,t)}catch(i){Fe(r,r.return,i)}}break;case 27:t===null&&o&4&&GS(r);case 26:case 5:an(e,r),t===null&&o&4&&IS(r),o&512&&Ic(r,r.return);break;case 12:an(e,r);break;case 31:an(e,r),o&4&&jS(e,r);break;case 13:an(e,r),o&4&&WS(e,r),o&64&&(e=r.memoizedState,e!==null&&(e=e.dehydrated,e!==null&&(r=k8.bind(null,r),X8(e,r))));break;case 22:if(o=r.memoizedState!==null||ln,!o){t=t!==null&&t.memoizedState!==null||Lt,a=ln;var n=Lt;ln=o,(Lt=t)&&!n?nn(e,r,(r.subtreeFlags&8772)!==0):an(e,r),ln=a,Lt=n}break;case 30:break;default:an(e,r)}}function FS(e){var t=e.alternate;t!==null&&(e.alternate=null,FS(t)),e.child=null,e.deletions=null,e.sibling=null,e.tag===5&&(t=e.stateNode,t!==null&&R0(t)),e.stateNode=null,e.return=null,e.dependencies=null,e.memoizedProps=null,e.memoizedState=null,e.pendingProps=null,e.stateNode=null,e.updateQueue=null}var ut=null,io=!1;function on(e,t,r){for(r=r.child;r!==null;)YS(e,t,r),r=r.sibling}function YS(e,t,r){if(Ao&&typeof Ao.onCommitFiberUnmount=="function")try{Ao.onCommitFiberUnmount(nf,r)}catch{}switch(r.tag){case 26:Lt||Ba(r,t),on(e,t,r),r.memoizedState?r.memoizedState.count--:r.stateNode&&(r=r.stateNode,r.parentNode.removeChild(r));break;case 27:Lt||Ba(r,t);var o=ut,a=io;Zi(r.type)&&(ut=r.stateNode,io=!1),on(e,t,r),Fc(r.stateNode),ut=o,io=a;break;case 5:Lt||Ba(r,t);case 6:if(o=ut,a=io,ut=null,on(e,t,r),ut=o,io=a,ut!==null)if(io)try{(ut.nodeType===9?ut.body:ut.nodeName==="HTML"?ut.ownerDocument.body:ut).removeChild(r.stateNode)}catch(n){Fe(r,t,n)}else try{ut.removeChild(r.stateNode)}catch(n){Fe(r,t,n)}break;case 18:ut!==null&&(io?(e=ut,B2(e.nodeType===9?e.body:e.nodeName==="HTML"?e.ownerDocument.body:e,r.stateNode),hu(e)):B2(ut,r.stateNode));break;case 4:o=ut,a=io,ut=r.stateNode.containerInfo,io=!0,on(e,t,r),ut=o,io=a;break;case 0:case 11:case 14:case 15:Qi(2,r,t),Lt||Qi(4,r,t),on(e,t,r);break;case 1:Lt||(Ba(r,t),o=r.stateNode,typeof o.componentWillUnmount=="function"&&NS(r,t,o)),on(e,t,r);break;case 21:on(e,t,r);break;case 22:Lt=(o=Lt)||r.memoizedState!==null,on(e,t,r),Lt=o;break;default:on(e,t,r)}}function jS(e,t){if(t.memoizedState===null&&(e=t.alternate,e!==null&&(e=e.memoizedState,e!==null))){e=e.dehydrated;try{hu(e)}catch(r){Fe(t,t.return,r)}}}function WS(e,t){if(t.memoizedState===null&&(e=t.alternate,e!==null&&(e=e.memoizedState,e!==null&&(e=e.dehydrated,e!==null))))try{hu(e)}catch(r){Fe(t,t.return,r)}}function _8(e){switch(e.tag){case 31:case 13:case 19:var t=e.stateNode;return t===null&&(t=e.stateNode=new x2),t;case 22:return e=e.stateNode,t=e._retryCache,t===null&&(t=e._retryCache=new x2),t;default:throw Error(M(435,e.tag))}}function nd(e,t){var r=_8(e);t.forEach(function(o){if(!r.has(o)){r.add(o);var a=T8.bind(null,e,o);o.then(a,a)}})}function ao(e,t){var r=t.deletions;if(r!==null)for(var o=0;o<r.length;o++){var a=r[o],n=e,i=t,s=i;e:for(;s!==null;){switch(s.tag){case 27:if(Zi(s.type)){ut=s.stateNode,io=!1;break e}break;case 5:ut=s.stateNode,io=!1;break e;case 3:case 4:ut=s.stateNode.containerInfo,io=!0;break e}s=s.return}if(ut===null)throw Error(M(160));YS(n,i,a),ut=null,io=!1,n=a.alternate,n!==null&&(n.return=null),a.return=null}if(t.subtreeFlags&13886)for(t=t.child;t!==null;)qS(t,e),t=t.sibling}var pa=null;function qS(e,t){var r=e.alternate,o=e.flags;switch(e.tag){case 0:case 11:case 14:case 15:ao(t,e),no(e),o&4&&(Qi(3,e,e.return),df(3,e),Qi(5,e,e.return));break;case 1:ao(t,e),no(e),o&512&&(Lt||r===null||Ba(r,r.return)),o&64&&ln&&(e=e.updateQueue,e!==null&&(o=e.callbacks,o!==null&&(r=e.shared.hiddenCallbacks,e.shared.hiddenCallbacks=r===null?o:r.concat(o))));break;case 26:var a=pa;if(ao(t,e),no(e),o&512&&(Lt||r===null||Ba(r,r.return)),o&4){var n=r!==null?r.memoizedState:null;if(o=e.memoizedState,r===null)if(o===null)if(e.stateNode===null){e:{o=e.type,r=e.memoizedProps,a=a.ownerDocument||a;t:switch(o){case"title":n=a.getElementsByTagName("title")[0],(!n||n[uf]||n[vr]||n.namespaceURI==="http://www.w3.org/2000/svg"||n.hasAttribute("itemprop"))&&(n=a.createElement(o),a.head.insertBefore(n,a.querySelector("head > title"))),xr(n,o,r),n[vr]=e,cr(n),o=n;break e;case"link":var i=L2("link","href",a).get(o+(r.href||""));if(i){for(var s=0;s<i.length;s++)if(n=i[s],n.getAttribute("href")===(r.href==null||r.href===""?null:r.href)&&n.getAttribute("rel")===(r.rel==null?null:r.rel)&&n.getAttribute("title")===(r.title==null?null:r.title)&&n.getAttribute("crossorigin")===(r.crossOrigin==null?null:r.crossOrigin)){i.splice(s,1);break t}}n=a.createElement(o),xr(n,o,r),a.head.appendChild(n);break;case"meta":if(i=L2("meta","content",a).get(o+(r.content||""))){for(s=0;s<i.length;s++)if(n=i[s],n.getAttribute("content")===(r.content==null?null:""+r.content)&&n.getAttribute("name")===(r.name==null?null:r.name)&&n.getAttribute("property")===(r.property==null?null:r.property)&&n.getAttribute("http-equiv")===(r.httpEquiv==null?null:r.httpEquiv)&&n.getAttribute("charset")===(r.charSet==null?null:r.charSet)){i.splice(s,1);break t}}n=a.createElement(o),xr(n,o,r),a.head.appendChild(n);break;default:throw Error(M(468,o))}n[vr]=e,cr(n),o=n}e.stateNode=o}else F2(a,e.type,e.stateNode);else e.stateNode=G2(a,o,e.memoizedProps);else n!==o?(n===null?r.stateNode!==null&&(r=r.stateNode,r.parentNode.removeChild(r)):n.count--,o===null?F2(a,e.type,e.stateNode):G2(a,o,e.memoizedProps)):o===null&&e.stateNode!==null&&bh(e,e.memoizedProps,r.memoizedProps)}break;case 27:ao(t,e),no(e),o&512&&(Lt||r===null||Ba(r,r.return)),r!==null&&o&4&&bh(e,e.memoizedProps,r.memoizedProps);break;case 5:if(ao(t,e),no(e),o&512&&(Lt||r===null||Ba(r,r.return)),e.flags&32){a=e.stateNode;try{lu(a,"")}catch(b){Fe(e,e.return,b)}}o&4&&e.stateNode!=null&&(a=e.memoizedProps,bh(e,a,r!==null?r.memoizedProps:a)),o&1024&&(xh=!0);break;case 6:if(ao(t,e),no(e),o&4){if(e.stateNode===null)throw Error(M(162));o=e.memoizedProps,r=e.stateNode;try{r.nodeValue=o}catch(b){Fe(e,e.return,b)}}break;case 3:if(wd=null,a=pa,pa=$d(t.containerInfo),ao(t,e),pa=a,no(e),o&4&&r!==null&&r.memoizedState.isDehydrated)try{hu(t.containerInfo)}catch(b){Fe(e,e.return,b)}xh&&(xh=!1,XS(e));break;case 4:o=pa,pa=$d(e.stateNode.containerInfo),ao(t,e),no(e),pa=o;break;case 12:ao(t,e),no(e);break;case 31:ao(t,e),no(e),o&4&&(o=e.updateQueue,o!==null&&(e.updateQueue=null,nd(e,o)));break;case 13:ao(t,e),no(e),e.child.flags&8192&&e.memoizedState!==null!=(r!==null&&r.memoizedState!==null)&&(mp=Po()),o&4&&(o=e.updateQueue,o!==null&&(e.updateQueue=null,nd(e,o)));break;case 22:a=e.memoizedState!==null;var l=r!==null&&r.memoizedState!==null,u=ln,c=Lt;if(ln=u||a,Lt=c||l,ao(t,e),Lt=c,ln=u,no(e),o&8192)e:for(t=e.stateNode,t._visibility=a?t._visibility&-2:t._visibility|1,a&&(r===null||l||ln||Lt||Ys(e)),r=null,t=e;;){if(t.tag===5||t.tag===26){if(r===null){l=r=t;try{if(n=l.stateNode,a)i=n.style,typeof i.setProperty=="function"?i.setProperty("display","none","important"):i.display="none";else{s=l.stateNode;var m=l.memoizedProps.style,f=m!=null&&m.hasOwnProperty("display")?m.display:null;s.style.display=f==null||typeof f=="boolean"?"":(""+f).trim()}}catch(b){Fe(l,l.return,b)}}}else if(t.tag===6){if(r===null){l=t;try{l.stateNode.nodeValue=a?"":l.memoizedProps}catch(b){Fe(l,l.return,b)}}}else if(t.tag===18){if(r===null){l=t;try{var g=l.stateNode;a?U2(g,!0):U2(l.stateNode,!1)}catch(b){Fe(l,l.return,b)}}}else if((t.tag!==22&&t.tag!==23||t.memoizedState===null||t===e)&&t.child!==null){t.child.return=t,t=t.child;continue}if(t===e)break e;for(;t.sibling===null;){if(t.return===null||t.return===e)break e;r===t&&(r=null),t=t.return}r===t&&(r=null),t.sibling.return=t.return,t=t.sibling}o&4&&(o=e.updateQueue,o!==null&&(r=o.retryQueue,r!==null&&(o.retryQueue=null,nd(e,r))));break;case 19:ao(t,e),no(e),o&4&&(o=e.updateQueue,o!==null&&(e.updateQueue=null,nd(e,o)));break;case 30:break;case 21:break;default:ao(t,e),no(e)}}function no(e){var t=e.flags;if(t&2){try{for(var r,o=e.return;o!==null;){if(HS(o)){r=o;break}o=o.return}if(r==null)throw Error(M(160));switch(r.tag){case 27:var a=r.stateNode,n=yh(e);Ld(e,n,a);break;case 5:var i=r.stateNode;r.flags&32&&(lu(i,""),r.flags&=-33);var s=yh(e);Ld(e,s,i);break;case 3:case 4:var l=r.stateNode.containerInfo,u=yh(e);s0(e,u,l);break;default:throw Error(M(161))}}catch(c){Fe(e,e.return,c)}e.flags&=-3}t&4096&&(e.flags&=-4097)}function XS(e){if(e.subtreeFlags&1024)for(e=e.child;e!==null;){var t=e;XS(t),t.tag===5&&t.flags&1024&&t.stateNode.reset(),e=e.sibling}}function an(e,t){if(t.subtreeFlags&8772)for(t=t.child;t!==null;)LS(e,t.alternate,t),t=t.sibling}function Ys(e){for(e=e.child;e!==null;){var t=e;switch(t.tag){case 0:case 11:case 14:case 15:Qi(4,t,t.return),Ys(t);break;case 1:Ba(t,t.return);var r=t.stateNode;typeof r.componentWillUnmount=="function"&&NS(t,t.return,r),Ys(t);break;case 27:Fc(t.stateNode);case 26:case 5:Ba(t,t.return),Ys(t);break;case 22:t.memoizedState===null&&Ys(t);break;case 30:Ys(t);break;default:Ys(t)}e=e.sibling}}function nn(e,t,r){for(r=r&&(t.subtreeFlags&8772)!==0,t=t.child;t!==null;){var o=t.alternate,a=e,n=t,i=n.flags;switch(n.tag){case 0:case 11:case 15:nn(a,n,r),df(4,n);break;case 1:if(nn(a,n,r),o=n,a=o.stateNode,typeof a.componentDidMount=="function")try{a.componentDidMount()}catch(u){Fe(o,o.return,u)}if(o=n,a=o.updateQueue,a!==null){var s=o.stateNode;try{var l=a.shared.hiddenCallbacks;if(l!==null)for(a.shared.hiddenCallbacks=null,a=0;a<l.length;a++)jx(l[a],s)}catch(u){Fe(o,o.return,u)}}r&&i&64&&VS(n),Ic(n,n.return);break;case 27:GS(n);case 26:case 5:nn(a,n,r),r&&o===null&&i&4&&IS(n),Ic(n,n.return);break;case 12:nn(a,n,r);break;case 31:nn(a,n,r),r&&i&4&&jS(a,n);break;case 13:nn(a,n,r),r&&i&4&&WS(a,n);break;case 22:n.memoizedState===null&&nn(a,n,r),Ic(n,n.return);break;case 30:break;default:nn(a,n,r)}t=t.sibling}}function i1(e,t){var r=null;e!==null&&e.memoizedState!==null&&e.memoizedState.cachePool!==null&&(r=e.memoizedState.cachePool.pool),e=null,t.memoizedState!==null&&t.memoizedState.cachePool!==null&&(e=t.memoizedState.cachePool.pool),e!==r&&(e!=null&&e.refCount++,r!=null&&ff(r))}function s1(e,t){e=null,t.alternate!==null&&(e=t.alternate.memoizedState.cache),t=t.memoizedState.cache,t!==e&&(t.refCount++,e!=null&&ff(e))}function da(e,t,r,o){if(t.subtreeFlags&10256)for(t=t.child;t!==null;)QS(e,t,r,o),t=t.sibling}function QS(e,t,r,o){var a=t.flags;switch(t.tag){case 0:case 11:case 15:da(e,t,r,o),a&2048&&df(9,t);break;case 1:da(e,t,r,o);break;case 3:da(e,t,r,o),a&2048&&(e=null,t.alternate!==null&&(e=t.alternate.memoizedState.cache),t=t.memoizedState.cache,t!==e&&(t.refCount++,e!=null&&ff(e)));break;case 12:if(a&2048){da(e,t,r,o),e=t.stateNode;try{var n=t.memoizedProps,i=n.id,s=n.onPostCommit;typeof s=="function"&&s(i,t.alternate===null?"mount":"update",e.passiveEffectDuration,-0)}catch(l){Fe(t,t.return,l)}}else da(e,t,r,o);break;case 31:da(e,t,r,o);break;case 13:da(e,t,r,o);break;case 23:break;case 22:n=t.stateNode,i=t.alternate,t.memoizedState!==null?n._visibility&2?da(e,t,r,o):Hc(e,t):n._visibility&2?da(e,t,r,o):(n._visibility|=2,Il(e,t,r,o,(t.subtreeFlags&10256)!==0||!1)),a&2048&&i1(i,t);break;case 24:da(e,t,r,o),a&2048&&s1(t.alternate,t);break;default:da(e,t,r,o)}}function Il(e,t,r,o,a){for(a=a&&((t.subtreeFlags&10256)!==0||!1),t=t.child;t!==null;){var n=e,i=t,s=r,l=o,u=i.flags;switch(i.tag){case 0:case 11:case 15:Il(n,i,s,l,a),df(8,i);break;case 23:break;case 22:var c=i.stateNode;i.memoizedState!==null?c._visibility&2?Il(n,i,s,l,a):Hc(n,i):(c._visibility|=2,Il(n,i,s,l,a)),a&&u&2048&&i1(i.alternate,i);break;case 24:Il(n,i,s,l,a),a&&u&2048&&s1(i.alternate,i);break;default:Il(n,i,s,l,a)}t=t.sibling}}function Hc(e,t){if(t.subtreeFlags&10256)for(t=t.child;t!==null;){var r=e,o=t,a=o.flags;switch(o.tag){case 22:Hc(r,o),a&2048&&i1(o.alternate,o);break;case 24:Hc(r,o),a&2048&&s1(o.alternate,o);break;default:Hc(r,o)}t=t.sibling}}var kc=8192;function Nl(e,t,r){if(e.subtreeFlags&kc)for(e=e.child;e!==null;)$S(e,t,r),e=e.sibling}function $S(e,t,r){switch(e.tag){case 26:Nl(e,t,r),e.flags&kc&&e.memoizedState!==null&&i6(r,pa,e.memoizedState,e.memoizedProps);break;case 5:Nl(e,t,r);break;case 3:case 4:var o=pa;pa=$d(e.stateNode.containerInfo),Nl(e,t,r),pa=o;break;case 22:e.memoizedState===null&&(o=e.alternate,o!==null&&o.memoizedState!==null?(o=kc,kc=16777216,Nl(e,t,r),kc=o):Nl(e,t,r));break;default:Nl(e,t,r)}}function KS(e){var t=e.alternate;if(t!==null&&(e=t.child,e!==null)){t.child=null;do t=e.sibling,e.sibling=null,e=t;while(e!==null)}}function wc(e){var t=e.deletions;if((e.flags&16)!==0){if(t!==null)for(var r=0;r<t.length;r++){var o=t[r];ur=o,JS(o,e)}KS(e)}if(e.subtreeFlags&10256)for(e=e.child;e!==null;)ZS(e),e=e.sibling}function ZS(e){switch(e.tag){case 0:case 11:case 15:wc(e),e.flags&2048&&Qi(9,e,e.return);break;case 3:wc(e);break;case 12:wc(e);break;case 22:var t=e.stateNode;e.memoizedState!==null&&t._visibility&2&&(e.return===null||e.return.tag!==13)?(t._visibility&=-3,Sd(e)):wc(e);break;default:wc(e)}}function Sd(e){var t=e.deletions;if((e.flags&16)!==0){if(t!==null)for(var r=0;r<t.length;r++){var o=t[r];ur=o,JS(o,e)}KS(e)}for(e=e.child;e!==null;){switch(t=e,t.tag){case 0:case 11:case 15:Qi(8,t,t.return),Sd(t);break;case 22:r=t.stateNode,r._visibility&2&&(r._visibility&=-3,Sd(t));break;default:Sd(t)}e=e.sibling}}function JS(e,t){for(;ur!==null;){var r=ur;switch(r.tag){case 0:case 11:case 15:Qi(8,r,t);break;case 23:case 22:if(r.memoizedState!==null&&r.memoizedState.cachePool!==null){var o=r.memoizedState.cachePool.pool;o!=null&&o.refCount++}break;case 24:ff(r.memoizedState.cache)}if(o=r.child,o!==null)o.return=r,ur=o;else e:for(r=e;ur!==null;){o=ur;var a=o.sibling,n=o.return;if(FS(o),o===r){ur=null;break e}if(a!==null){a.return=n,ur=a;break e}ur=n}}}var w8={getCacheForType:function(e){var t=yr(Ft),r=t.data.get(e);return r===void 0&&(r=e(),t.data.set(e,r)),r},cacheSignal:function(){return yr(Ft).controller.signal}},C8=typeof WeakMap=="function"?WeakMap:Map,Ue=0,Ke=null,xe=null,_e=0,Le=0,So=null,Bi=!1,Su=!1,l1=!1,yn=0,Rt=0,$i=0,Qs=0,u1=0,Co=0,mu=0,Gc=null,so=null,l0=!1,mp=0,e_=0,Fd=1/0,Yd=null,Li=null,or=0,Fi=null,du=null,pn=0,u0=0,c0=null,t_=null,Lc=0,f0=null;function Ro(){return(Ue&2)!==0&&_e!==0?_e&-_e:de.T!==null?f1():cx()}function r_(){if(Co===0)if((_e&536870912)===0||Ce){var e=Qm;Qm<<=1,(Qm&3932160)===0&&(Qm=262144),Co=e}else Co=536870912;return e=ko.current,e!==null&&(e.flags|=32),Co}function lo(e,t,r){(e===Ke&&(Le===2||Le===9)||e.cancelPendingCommit!==null)&&(pu(e,0),Ui(e,_e,Co,!1)),lf(e,r),((Ue&2)===0||e!==Ke)&&(e===Ke&&((Ue&2)===0&&(Qs|=r),Rt===4&&Ui(e,_e,Co,!1)),Na(e))}function o_(e,t,r){if((Ue&6)!==0)throw Error(M(327));var o=!r&&(t&127)===0&&(t&e.expiredLanes)===0||sf(e,t),a=o?E8(e,t):Sh(e,t,!0),n=o;do{if(a===0){Su&&!o&&Ui(e,t,0,!1);break}else{if(r=e.current.alternate,n&&!P8(r)){a=Sh(e,t,!1),n=!1;continue}if(a===2){if(n=t,e.errorRecoveryDisabledLanes&n)var i=0;else i=e.pendingLanes&-536870913,i=i!==0?i:i&536870912?536870912:0;if(i!==0){t=i;e:{var s=e;a=Gc;var l=s.current.memoizedState.isDehydrated;if(l&&(pu(s,i).flags|=256),i=Sh(s,i,!1),i!==2){if(l1&&!l){s.errorRecoveryDisabledLanes|=n,Qs|=n,a=4;break e}n=so,so=a,n!==null&&(so===null?so=n:so.push.apply(so,n))}a=i}if(n=!1,a!==2)continue}}if(a===1){pu(e,0),Ui(e,t,0,!0);break}e:{switch(o=e,n=a,n){case 0:case 1:throw Error(M(345));case 4:if((t&4194048)!==t)break;case 6:Ui(o,t,Co,!Bi);break e;case 2:so=null;break;case 3:case 5:break;default:throw Error(M(329))}if((t&62914560)===t&&(a=mp+300-Po(),10<a)){if(Ui(o,t,Co,!Bi),tp(o,0,!0)!==0)break e;pn=t,o.timeoutHandle=w_(S2.bind(null,o,r,so,Yd,l0,t,Co,Qs,mu,Bi,n,"Throttled",-0,0),a);break e}S2(o,r,so,Yd,l0,t,Co,Qs,mu,Bi,n,null,-0,0)}}break}while(!0);Na(e)}function S2(e,t,r,o,a,n,i,s,l,u,c,m,f,g){if(e.timeoutHandle=-1,m=t.subtreeFlags,m&8192||(m&16785408)===16785408){m={stylesheets:null,count:0,imgCount:0,imgBytes:0,suspenseyImages:[],waitingForImages:!0,waitingForViewTransition:!1,unsuspend:cn},$S(t,n,m);var b=(n&62914560)===n?mp-Po():(n&4194048)===n?e_-Po():0;if(b=s6(m,b),b!==null){pn=n,e.cancelPendingCommit=b(w2.bind(null,e,t,n,r,o,a,i,s,l,c,m,null,f,g)),Ui(e,n,i,!u);return}}w2(e,t,n,r,o,a,i,s,l)}function P8(e){for(var t=e;;){var r=t.tag;if((r===0||r===11||r===15)&&t.flags&16384&&(r=t.updateQueue,r!==null&&(r=r.stores,r!==null)))for(var o=0;o<r.length;o++){var a=r[o],n=a.getSnapshot;a=a.value;try{if(!Do(n(),a))return!1}catch{return!1}}if(r=t.child,t.subtreeFlags&16384&&r!==null)r.return=t,t=r;else{if(t===e)break;for(;t.sibling===null;){if(t.return===null||t.return===e)return!0;t=t.return}t.sibling.return=t.return,t=t.sibling}}return!0}function Ui(e,t,r,o){t&=~u1,t&=~Qs,e.suspendedLanes|=t,e.pingedLanes&=~t,o&&(e.warmLanes|=t),o=e.expirationTimes;for(var a=t;0<a;){var n=31-Eo(a),i=1<<n;o[n]=-1,a&=~i}r!==0&&sx(e,r,t)}function dp(){return(Ue&6)===0?(pf(0,!1),!1):!0}function c1(){if(xe!==null){if(Le===0)var e=xe.return;else e=xe,fn=nl=null,Q0(e),ou=null,$c=0,e=xe;for(;e!==null;)US(e.alternate,e),e=e.return;xe=null}}function pu(e,t){var r=e.timeoutHandle;r!==-1&&(e.timeoutHandle=-1,F8(r)),r=e.cancelPendingCommit,r!==null&&(e.cancelPendingCommit=null,r()),pn=0,c1(),Ke=e,xe=r=mn(e.current,null),_e=t,Le=0,So=null,Bi=!1,Su=sf(e,t),l1=!1,mu=Co=u1=Qs=$i=Rt=0,so=Gc=null,l0=!1,(t&8)!==0&&(t|=t&32);var o=e.entangledLanes;if(o!==0)for(e=e.entanglements,o&=t;0<o;){var a=31-Eo(o),n=1<<a;t|=e[a],o&=~n}return yn=t,np(),r}function a_(e,t){he=null,de.H=Zc,t===xu||t===sp?(t=Jy(),Le=3):t===L0?(t=Jy(),Le=4):Le=t===a1?8:t!==null&&typeof t=="object"&&typeof t.then=="function"?6:1,So=t,xe===null&&(Rt=1,Hd(e,qo(t,e.current)))}function n_(){var e=ko.current;return e===null?!0:(_e&4194048)===_e?Qo===null:(_e&62914560)===_e||(_e&536870912)!==0?e===Qo:!1}function i_(){var e=de.H;return de.H=Zc,e===null?Zc:e}function s_(){var e=de.A;return de.A=w8,e}function jd(){Rt=4,Bi||(_e&4194048)!==_e&&ko.current!==null||(Su=!0),($i&134217727)===0&&(Qs&134217727)===0||Ke===null||Ui(Ke,_e,Co,!1)}function Sh(e,t,r){var o=Ue;Ue|=2;var a=i_(),n=s_();(Ke!==e||_e!==t)&&(Yd=null,pu(e,t)),t=!1;var i=Rt;e:do try{if(Le!==0&&xe!==null){var s=xe,l=So;switch(Le){case 8:c1(),i=6;break e;case 3:case 2:case 9:case 6:ko.current===null&&(t=!0);var u=Le;if(Le=0,So=null,Zl(e,s,l,u),r&&Su){i=0;break e}break;default:u=Le,Le=0,So=null,Zl(e,s,l,u)}}A8(),i=Rt;break}catch(c){a_(e,c)}while(!0);return t&&e.shellSuspendCounter++,fn=nl=null,Ue=o,de.H=a,de.A=n,xe===null&&(Ke=null,_e=0,np()),i}function A8(){for(;xe!==null;)l_(xe)}function E8(e,t){var r=Ue;Ue|=2;var o=i_(),a=s_();Ke!==e||_e!==t?(Yd=null,Fd=Po()+500,pu(e,t)):Su=sf(e,t);e:do try{if(Le!==0&&xe!==null){t=xe;var n=So;t:switch(Le){case 1:Le=0,So=null,Zl(e,t,n,1);break;case 2:case 9:if(Zy(n)){Le=0,So=null,_2(t);break}t=function(){Le!==2&&Le!==9||Ke!==e||(Le=7),Na(e)},n.then(t,t);break e;case 3:Le=7;break e;case 4:Le=5;break e;case 7:Zy(n)?(Le=0,So=null,_2(t)):(Le=0,So=null,Zl(e,t,n,7));break;case 5:var i=null;switch(xe.tag){case 26:i=xe.memoizedState;case 5:case 27:var s=xe;if(i?R_(i):s.stateNode.complete){Le=0,So=null;var l=s.sibling;if(l!==null)xe=l;else{var u=s.return;u!==null?(xe=u,pp(u)):xe=null}break t}}Le=0,So=null,Zl(e,t,n,5);break;case 6:Le=0,So=null,Zl(e,t,n,6);break;case 8:c1(),Rt=6;break e;default:throw Error(M(462))}}R8();break}catch(c){a_(e,c)}while(!0);return fn=nl=null,de.H=o,de.A=a,Ue=r,xe!==null?0:(Ke=null,_e=0,np(),Rt)}function R8(){for(;xe!==null&&!KE();)l_(xe)}function l_(e){var t=BS(e.alternate,e,yn);e.memoizedProps=e.pendingProps,t===null?pp(e):xe=t}function _2(e){var t=e,r=t.alternate;switch(t.tag){case 15:case 0:t=g2(r,t,t.pendingProps,t.type,void 0,_e);break;case 11:t=g2(r,t,t.pendingProps,t.type.render,t.ref,_e);break;case 5:Q0(t);default:US(r,t),t=xe=Ux(t,yn),t=BS(r,t,yn)}e.memoizedProps=e.pendingProps,t===null?pp(e):xe=t}function Zl(e,t,r,o){fn=nl=null,Q0(t),ou=null,$c=0;var a=t.return;try{if(h8(e,a,t,r,_e)){Rt=1,Hd(e,qo(r,e.current)),xe=null;return}}catch(n){if(a!==null)throw xe=a,n;Rt=1,Hd(e,qo(r,e.current)),xe=null;return}t.flags&32768?(Ce||o===1?e=!0:Su||(_e&536870912)!==0?e=!1:(Bi=e=!0,(o===2||o===9||o===3||o===6)&&(o=ko.current,o!==null&&o.tag===13&&(o.flags|=16384))),u_(t,e)):pp(t)}function pp(e){var t=e;do{if((t.flags&32768)!==0){u_(t,Bi);return}e=t.return;var r=y8(t.alternate,t,yn);if(r!==null){xe=r;return}if(t=t.sibling,t!==null){xe=t;return}xe=t=e}while(t!==null);Rt===0&&(Rt=5)}function u_(e,t){do{var r=x8(e.alternate,e);if(r!==null){r.flags&=32767,xe=r;return}if(r=e.return,r!==null&&(r.flags|=32768,r.subtreeFlags=0,r.deletions=null),!t&&(e=e.sibling,e!==null)){xe=e;return}xe=e=r}while(e!==null);Rt=6,xe=null}function w2(e,t,r,o,a,n,i,s,l){e.cancelPendingCommit=null;do gp();while(or!==0);if((Ue&6)!==0)throw Error(M(327));if(t!==null){if(t===e.current)throw Error(M(177));if(n=t.lanes|t.childLanes,n|=B0,sR(e,r,n,i,s,l),e===Ke&&(xe=Ke=null,_e=0),du=t,Fi=e,pn=r,u0=n,c0=a,t_=o,(t.subtreeFlags&10256)!==0||(t.flags&10256)!==0?(e.callbackNode=null,e.callbackPriority=0,M8(Dd,function(){return p_(),null})):(e.callbackNode=null,e.callbackPriority=0),o=(t.flags&13878)!==0,(t.subtreeFlags&13878)!==0||o){o=de.T,de.T=null,a=Ve.p,Ve.p=2,i=Ue,Ue|=4;try{S8(e,t,r)}finally{Ue=i,Ve.p=a,de.T=o}}or=1,c_(),f_(),m_()}}function c_(){if(or===1){or=0;var e=Fi,t=du,r=(t.flags&13878)!==0;if((t.subtreeFlags&13878)!==0||r){r=de.T,de.T=null;var o=Ve.p;Ve.p=2;var a=Ue;Ue|=4;try{qS(t,e);var n=g0,i=Rx(e.containerInfo),s=n.focusedElem,l=n.selectionRange;if(i!==s&&s&&s.ownerDocument&&Ex(s.ownerDocument.documentElement,s)){if(l!==null&&z0(s)){var u=l.start,c=l.end;if(c===void 0&&(c=u),"selectionStart"in s)s.selectionStart=u,s.selectionEnd=Math.min(c,s.value.length);else{var m=s.ownerDocument||document,f=m&&m.defaultView||window;if(f.getSelection){var g=f.getSelection(),b=s.textContent.length,v=Math.min(l.start,b),x=l.end===void 0?v:Math.min(l.end,b);!g.extend&&v>x&&(i=x,x=v,v=i);var d=jy(s,v),p=jy(s,x);if(d&&p&&(g.rangeCount!==1||g.anchorNode!==d.node||g.anchorOffset!==d.offset||g.focusNode!==p.node||g.focusOffset!==p.offset)){var y=m.createRange();y.setStart(d.node,d.offset),g.removeAllRanges(),v>x?(g.addRange(y),g.extend(p.node,p.offset)):(y.setEnd(p.node,p.offset),g.addRange(y))}}}}for(m=[],g=s;g=g.parentNode;)g.nodeType===1&&m.push({element:g,left:g.scrollLeft,top:g.scrollTop});for(typeof s.focus=="function"&&s.focus(),s=0;s<m.length;s++){var S=m[s];S.element.scrollLeft=S.left,S.element.scrollTop=S.top}}Jd=!!p0,g0=p0=null}finally{Ue=a,Ve.p=o,de.T=r}}e.current=t,or=2}}function f_(){if(or===2){or=0;var e=Fi,t=du,r=(t.flags&8772)!==0;if((t.subtreeFlags&8772)!==0||r){r=de.T,de.T=null;var o=Ve.p;Ve.p=2;var a=Ue;Ue|=4;try{LS(e,t.alternate,t)}finally{Ue=a,Ve.p=o,de.T=r}}or=3}}function m_(){if(or===4||or===3){or=0,ZE();var e=Fi,t=du,r=pn,o=t_;(t.subtreeFlags&10256)!==0||(t.flags&10256)!==0?or=5:(or=0,du=Fi=null,d_(e,e.pendingLanes));var a=e.pendingLanes;if(a===0&&(Li=null),E0(r),t=t.stateNode,Ao&&typeof Ao.onCommitFiberRoot=="function")try{Ao.onCommitFiberRoot(nf,t,void 0,(t.current.flags&128)===128)}catch{}if(o!==null){t=de.T,a=Ve.p,Ve.p=2,de.T=null;try{for(var n=e.onRecoverableError,i=0;i<o.length;i++){var s=o[i];n(s.value,{componentStack:s.stack})}}finally{de.T=t,Ve.p=a}}(pn&3)!==0&&gp(),Na(e),a=e.pendingLanes,(r&261930)!==0&&(a&42)!==0?e===f0?Lc++:(Lc=0,f0=e):Lc=0,pf(0,!1)}}function d_(e,t){(e.pooledCacheLanes&=t)===0&&(t=e.pooledCache,t!=null&&(e.pooledCache=null,ff(t)))}function gp(){return c_(),f_(),m_(),p_()}function p_(){if(or!==5)return!1;var e=Fi,t=u0;u0=0;var r=E0(pn),o=de.T,a=Ve.p;try{Ve.p=32>r?32:r,de.T=null,r=c0,c0=null;var n=Fi,i=pn;if(or=0,du=Fi=null,pn=0,(Ue&6)!==0)throw Error(M(331));var s=Ue;if(Ue|=4,ZS(n.current),QS(n,n.current,i,r),Ue=s,pf(0,!1),Ao&&typeof Ao.onPostCommitFiberRoot=="function")try{Ao.onPostCommitFiberRoot(nf,n)}catch{}return!0}finally{Ve.p=a,de.T=o,d_(e,t)}}function C2(e,t,r){t=qo(r,t),t=a0(e.stateNode,t,2),e=Gi(e,t,2),e!==null&&(lf(e,2),Na(e))}function Fe(e,t,r){if(e.tag===3)C2(e,e,r);else for(;t!==null;){if(t.tag===3){C2(t,e,r);break}else if(t.tag===1){var o=t.stateNode;if(typeof t.type.getDerivedStateFromError=="function"||typeof o.componentDidCatch=="function"&&(Li===null||!Li.has(o))){e=qo(r,e),r=DS(2),o=Gi(t,r,2),o!==null&&(kS(r,o,t,e),lf(o,2),Na(o));break}}t=t.return}}function _h(e,t,r){var o=e.pingCache;if(o===null){o=e.pingCache=new C8;var a=new Set;o.set(t,a)}else a=o.get(t),a===void 0&&(a=new Set,o.set(t,a));a.has(r)||(l1=!0,a.add(r),e=D8.bind(null,e,t,r),t.then(e,e))}function D8(e,t,r){var o=e.pingCache;o!==null&&o.delete(t),e.pingedLanes|=e.suspendedLanes&r,e.warmLanes&=~r,Ke===e&&(_e&r)===r&&(Rt===4||Rt===3&&(_e&62914560)===_e&&300>Po()-mp?(Ue&2)===0&&pu(e,0):u1|=r,mu===_e&&(mu=0)),Na(e)}function g_(e,t){t===0&&(t=ix()),e=al(e,t),e!==null&&(lf(e,t),Na(e))}function k8(e){var t=e.memoizedState,r=0;t!==null&&(r=t.retryLane),g_(e,r)}function T8(e,t){var r=0;switch(e.tag){case 31:case 13:var o=e.stateNode,a=e.memoizedState;a!==null&&(r=a.retryLane);break;case 19:o=e.stateNode;break;case 22:o=e.stateNode._retryCache;break;default:throw Error(M(314))}o!==null&&o.delete(t),g_(e,r)}function M8(e,t){return P0(e,t)}var Wd=null,Hl=null,m0=!1,qd=!1,wh=!1,Vi=0;function Na(e){e!==Hl&&e.next===null&&(Hl===null?Wd=Hl=e:Hl=Hl.next=e),qd=!0,m0||(m0=!0,z8())}function pf(e,t){if(!wh&&qd){wh=!0;do for(var r=!1,o=Wd;o!==null;){if(!t)if(e!==0){var a=o.pendingLanes;if(a===0)var n=0;else{var i=o.suspendedLanes,s=o.pingedLanes;n=(1<<31-Eo(42|e)+1)-1,n&=a&~(i&~s),n=n&201326741?n&201326741|1:n?n|2:0}n!==0&&(r=!0,P2(o,n))}else n=_e,n=tp(o,o===Ke?n:0,o.cancelPendingCommit!==null||o.timeoutHandle!==-1),(n&3)===0||sf(o,n)||(r=!0,P2(o,n));o=o.next}while(r);wh=!1}}function O8(){h_()}function h_(){qd=m0=!1;var e=0;Vi!==0&&L8()&&(e=Vi);for(var t=Po(),r=null,o=Wd;o!==null;){var a=o.next,n=v_(o,t);n===0?(o.next=null,r===null?Wd=a:r.next=a,a===null&&(Hl=r)):(r=o,(e!==0||(n&3)!==0)&&(qd=!0)),o=a}or!==0&&or!==5||pf(e,!1),Vi!==0&&(Vi=0)}function v_(e,t){for(var r=e.suspendedLanes,o=e.pingedLanes,a=e.expirationTimes,n=e.pendingLanes&-62914561;0<n;){var i=31-Eo(n),s=1<<i,l=a[i];l===-1?((s&r)===0||(s&o)!==0)&&(a[i]=iR(s,t)):l<=t&&(e.expiredLanes|=s),n&=~s}if(t=Ke,r=_e,r=tp(e,e===t?r:0,e.cancelPendingCommit!==null||e.timeoutHandle!==-1),o=e.callbackNode,r===0||e===t&&(Le===2||Le===9)||e.cancelPendingCommit!==null)return o!==null&&o!==null&&Zg(o),e.callbackNode=null,e.callbackPriority=0;if((r&3)===0||sf(e,r)){if(t=r&-r,t===e.callbackPriority)return t;switch(o!==null&&Zg(o),E0(r)){case 2:case 8:r=ax;break;case 32:r=Dd;break;case 268435456:r=nx;break;default:r=Dd}return o=b_.bind(null,e),r=P0(r,o),e.callbackPriority=t,e.callbackNode=r,t}return o!==null&&o!==null&&Zg(o),e.callbackPriority=2,e.callbackNode=null,2}function b_(e,t){if(or!==0&&or!==5)return e.callbackNode=null,e.callbackPriority=0,null;var r=e.callbackNode;if(gp()&&e.callbackNode!==r)return null;var o=_e;return o=tp(e,e===Ke?o:0,e.cancelPendingCommit!==null||e.timeoutHandle!==-1),o===0?null:(o_(e,o,t),v_(e,Po()),e.callbackNode!=null&&e.callbackNode===r?b_.bind(null,e):null)}function P2(e,t){if(gp())return null;o_(e,t,!0)}function z8(){Y8(function(){(Ue&6)!==0?P0(ox,O8):h_()})}function f1(){if(Vi===0){var e=uu;e===0&&(e=Xm,Xm<<=1,(Xm&261888)===0&&(Xm=256)),Vi=e}return Vi}function A2(e){return e==null||typeof e=="symbol"||typeof e=="boolean"?null:typeof e=="function"?e:md(""+e)}function E2(e,t){var r=t.ownerDocument.createElement("input");return r.name=t.name,r.value=t.value,e.id&&r.setAttribute("form",e.id),t.parentNode.insertBefore(r,t),e=new FormData(e),r.parentNode.removeChild(r),e}function B8(e,t,r,o,a){if(t==="submit"&&r&&r.stateNode===a){var n=A2((a[uo]||null).action),i=o.submitter;i&&(t=(t=i[uo]||null)?A2(t.formAction):i.getAttribute("formAction"),t!==null&&(n=t,i=null));var s=new rp("action","action",null,o,a);e.push({event:s,listeners:[{instance:null,listener:function(){if(o.defaultPrevented){if(Vi!==0){var l=i?E2(a,i):new FormData(a);r0(r,{pending:!0,data:l,method:a.method,action:n},null,l)}}else typeof n=="function"&&(s.preventDefault(),l=i?E2(a,i):new FormData(a),r0(r,{pending:!0,data:l,method:a.method,action:n},n,l))},currentTarget:a}]})}}for(id=0;id<Yh.length;id++)sd=Yh[id],R2=sd.toLowerCase(),D2=sd[0].toUpperCase()+sd.slice(1),ga(R2,"on"+D2);var sd,R2,D2,id;ga(kx,"onAnimationEnd");ga(Tx,"onAnimationIteration");ga(Mx,"onAnimationStart");ga("dblclick","onDoubleClick");ga("focusin","onFocus");ga("focusout","onBlur");ga(JR,"onTransitionRun");ga(e8,"onTransitionStart");ga(t8,"onTransitionCancel");ga(Ox,"onTransitionEnd");su("onMouseEnter",["mouseout","mouseover"]);su("onMouseLeave",["mouseout","mouseover"]);su("onPointerEnter",["pointerout","pointerover"]);su("onPointerLeave",["pointerout","pointerover"]);tl("onChange","change click focusin focusout input keydown keyup selectionchange".split(" "));tl("onSelect","focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" "));tl("onBeforeInput",["compositionend","keypress","textInput","paste"]);tl("onCompositionEnd","compositionend focusout keydown keypress keyup mousedown".split(" "));tl("onCompositionStart","compositionstart focusout keydown keypress keyup mousedown".split(" "));tl("onCompositionUpdate","compositionupdate focusout keydown keypress keyup mousedown".split(" "));var Jc="abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "),U8=new Set("beforetoggle cancel close invalid load scroll scrollend toggle".split(" ").concat(Jc));function y_(e,t){t=(t&4)!==0;for(var r=0;r<e.length;r++){var o=e[r],a=o.event;o=o.listeners;e:{var n=void 0;if(t)for(var i=o.length-1;0<=i;i--){var s=o[i],l=s.instance,u=s.currentTarget;if(s=s.listener,l!==n&&a.isPropagationStopped())break e;n=s,a.currentTarget=u;try{n(a)}catch(c){Td(c)}a.currentTarget=null,n=l}else for(i=0;i<o.length;i++){if(s=o[i],l=s.instance,u=s.currentTarget,s=s.listener,l!==n&&a.isPropagationStopped())break e;n=s,a.currentTarget=u;try{n(a)}catch(c){Td(c)}a.currentTarget=null,n=l}}}}function ye(e,t){var r=t[Uh];r===void 0&&(r=t[Uh]=new Set);var o=e+"__bubble";r.has(o)||(x_(t,e,2,!1),r.add(o))}function Ch(e,t,r){var o=0;t&&(o|=4),x_(r,e,o,t)}var ld="_reactListening"+Math.random().toString(36).slice(2);function m1(e){if(!e[ld]){e[ld]=!0,fx.forEach(function(r){r!=="selectionchange"&&(U8.has(r)||Ch(r,!1,e),Ch(r,!0,e))});var t=e.nodeType===9?e:e.ownerDocument;t===null||t[ld]||(t[ld]=!0,Ch("selectionchange",!1,t))}}function x_(e,t,r,o){switch(O_(t)){case 2:var a=c6;break;case 8:a=f6;break;default:a=h1}r=a.bind(null,t,r,e),a=void 0,!Gh||t!=="touchstart"&&t!=="touchmove"&&t!=="wheel"||(a=!0),o?a!==void 0?e.addEventListener(t,r,{capture:!0,passive:a}):e.addEventListener(t,r,!0):a!==void 0?e.addEventListener(t,r,{passive:a}):e.addEventListener(t,r,!1)}function Ph(e,t,r,o,a){var n=o;if((t&1)===0&&(t&2)===0&&o!==null)e:for(;;){if(o===null)return;var i=o.tag;if(i===3||i===4){var s=o.stateNode.containerInfo;if(s===a)break;if(i===4)for(i=o.return;i!==null;){var l=i.tag;if((l===3||l===4)&&i.stateNode.containerInfo===a)return;i=i.return}for(;s!==null;){if(i=Fl(s),i===null)return;if(l=i.tag,l===5||l===6||l===26||l===27){o=n=i;continue e}s=s.parentNode}}o=o.return}yx(function(){var u=n,c=k0(r),m=[];e:{var f=zx.get(e);if(f!==void 0){var g=rp,b=e;switch(e){case"keypress":if(pd(r)===0)break e;case"keydown":case"keyup":g=TR;break;case"focusin":b="focus",g=oh;break;case"focusout":b="blur",g=oh;break;case"beforeblur":case"afterblur":g=oh;break;case"click":if(r.button===2)break e;case"auxclick":case"dblclick":case"mousedown":case"mousemove":case"mouseup":case"mouseout":case"mouseover":case"contextmenu":g=Uy;break;case"drag":case"dragend":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"dragstart":case"drop":g=yR;break;case"touchcancel":case"touchend":case"touchmove":case"touchstart":g=zR;break;case kx:case Tx:case Mx:g=_R;break;case Ox:g=UR;break;case"scroll":case"scrollend":g=vR;break;case"wheel":g=NR;break;case"copy":case"cut":case"paste":g=CR;break;case"gotpointercapture":case"lostpointercapture":case"pointercancel":case"pointerdown":case"pointermove":case"pointerout":case"pointerover":case"pointerup":g=Ny;break;case"toggle":case"beforetoggle":g=HR}var v=(t&4)!==0,x=!v&&(e==="scroll"||e==="scrollend"),d=v?f!==null?f+"Capture":null:f;v=[];for(var p=u,y;p!==null;){var S=p;if(y=S.stateNode,S=S.tag,S!==5&&S!==26&&S!==27||y===null||d===null||(S=jc(p,d),S!=null&&v.push(ef(p,S,y))),x)break;p=p.return}0<v.length&&(f=new g(f,b,null,r,c),m.push({event:f,listeners:v}))}}if((t&7)===0){e:{if(f=e==="mouseover"||e==="pointerover",g=e==="mouseout"||e==="pointerout",f&&r!==Hh&&(b=r.relatedTarget||r.fromElement)&&(Fl(b)||b[vu]))break e;if((g||f)&&(f=c.window===c?c:(f=c.ownerDocument)?f.defaultView||f.parentWindow:window,g?(b=r.relatedTarget||r.toElement,g=u,b=b?Fl(b):null,b!==null&&(x=af(b),v=b.tag,b!==x||v!==5&&v!==27&&v!==6)&&(b=null)):(g=null,b=u),g!==b)){if(v=Uy,S="onMouseLeave",d="onMouseEnter",p="mouse",(e==="pointerout"||e==="pointerover")&&(v=Ny,S="onPointerLeave",d="onPointerEnter",p="pointer"),x=g==null?f:Rc(g),y=b==null?f:Rc(b),f=new v(S,p+"leave",g,r,c),f.target=x,f.relatedTarget=y,S=null,Fl(c)===u&&(v=new v(d,p+"enter",b,r,c),v.target=y,v.relatedTarget=x,S=v),x=S,g&&b)t:{for(v=V8,d=g,p=b,y=0,S=d;S;S=v(S))y++;S=0;for(var A=p;A;A=v(A))S++;for(;0<y-S;)d=v(d),y--;for(;0<S-y;)p=v(p),S--;for(;y--;){if(d===p||p!==null&&d===p.alternate){v=d;break t}d=v(d),p=v(p)}v=null}else v=null;g!==null&&k2(m,f,g,v,!1),b!==null&&x!==null&&k2(m,x,b,v,!0)}}e:{if(f=u?Rc(u):window,g=f.nodeName&&f.nodeName.toLowerCase(),g==="select"||g==="input"&&f.type==="file")var P=Ly;else if(Gy(f))if(Px)P=$R;else{P=XR;var C=qR}else g=f.nodeName,!g||g.toLowerCase()!=="input"||f.type!=="checkbox"&&f.type!=="radio"?u&&D0(u.elementType)&&(P=Ly):P=QR;if(P&&(P=P(e,u))){Cx(m,P,r,c);break e}C&&C(e,f,u),e==="focusout"&&u&&f.type==="number"&&u.memoizedProps.value!=null&&Ih(f,"number",f.value)}switch(C=u?Rc(u):window,e){case"focusin":(Gy(C)||C.contentEditable==="true")&&(Wl=C,Lh=u,Oc=null);break;case"focusout":Oc=Lh=Wl=null;break;case"mousedown":Fh=!0;break;case"contextmenu":case"mouseup":case"dragend":Fh=!1,Wy(m,r,c);break;case"selectionchange":if(ZR)break;case"keydown":case"keyup":Wy(m,r,c)}var k;if(O0)e:{switch(e){case"compositionstart":var O="onCompositionStart";break e;case"compositionend":O="onCompositionEnd";break e;case"compositionupdate":O="onCompositionUpdate";break e}O=void 0}else jl?_x(e,r)&&(O="onCompositionEnd"):e==="keydown"&&r.keyCode===229&&(O="onCompositionStart");O&&(Sx&&r.locale!=="ko"&&(jl||O!=="onCompositionStart"?O==="onCompositionEnd"&&jl&&(k=xx()):(zi=c,T0="value"in zi?zi.value:zi.textContent,jl=!0)),C=Xd(u,O),0<C.length&&(O=new Vy(O,e,null,r,c),m.push({event:O,listeners:C}),k?O.data=k:(k=wx(r),k!==null&&(O.data=k)))),(k=LR?FR(e,r):YR(e,r))&&(O=Xd(u,"onBeforeInput"),0<O.length&&(C=new Vy("onBeforeInput","beforeinput",null,r,c),m.push({event:C,listeners:O}),C.data=k)),B8(m,e,u,r,c)}y_(m,t)})}function ef(e,t,r){return{instance:e,listener:t,currentTarget:r}}function Xd(e,t){for(var r=t+"Capture",o=[];e!==null;){var a=e,n=a.stateNode;if(a=a.tag,a!==5&&a!==26&&a!==27||n===null||(a=jc(e,r),a!=null&&o.unshift(ef(e,a,n)),a=jc(e,t),a!=null&&o.push(ef(e,a,n))),e.tag===3)return o;e=e.return}return[]}function V8(e){if(e===null)return null;do e=e.return;while(e&&e.tag!==5&&e.tag!==27);return e||null}function k2(e,t,r,o,a){for(var n=t._reactName,i=[];r!==null&&r!==o;){var s=r,l=s.alternate,u=s.stateNode;if(s=s.tag,l!==null&&l===o)break;s!==5&&s!==26&&s!==27||u===null||(l=u,a?(u=jc(r,n),u!=null&&i.unshift(ef(r,u,l))):a||(u=jc(r,n),u!=null&&i.push(ef(r,u,l)))),r=r.return}i.length!==0&&e.push({event:t,listeners:i})}var N8=/\r\n?/g,I8=/\u0000|\uFFFD/g;function T2(e){return(typeof e=="string"?e:""+e).replace(N8,`
`).replace(I8,"")}function S_(e,t){return t=T2(t),T2(e)===t}function qe(e,t,r,o,a,n){switch(r){case"children":typeof o=="string"?t==="body"||t==="textarea"&&o===""||lu(e,o):(typeof o=="number"||typeof o=="bigint")&&t!=="body"&&lu(e,""+o);break;case"className":Km(e,"class",o);break;case"tabIndex":Km(e,"tabindex",o);break;case"dir":case"role":case"viewBox":case"width":case"height":Km(e,r,o);break;case"style":bx(e,o,n);break;case"data":if(t!=="object"){Km(e,"data",o);break}case"src":case"href":if(o===""&&(t!=="a"||r!=="href")){e.removeAttribute(r);break}if(o==null||typeof o=="function"||typeof o=="symbol"||typeof o=="boolean"){e.removeAttribute(r);break}o=md(""+o),e.setAttribute(r,o);break;case"action":case"formAction":if(typeof o=="function"){e.setAttribute(r,"javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')");break}else typeof n=="function"&&(r==="formAction"?(t!=="input"&&qe(e,t,"name",a.name,a,null),qe(e,t,"formEncType",a.formEncType,a,null),qe(e,t,"formMethod",a.formMethod,a,null),qe(e,t,"formTarget",a.formTarget,a,null)):(qe(e,t,"encType",a.encType,a,null),qe(e,t,"method",a.method,a,null),qe(e,t,"target",a.target,a,null)));if(o==null||typeof o=="symbol"||typeof o=="boolean"){e.removeAttribute(r);break}o=md(""+o),e.setAttribute(r,o);break;case"onClick":o!=null&&(e.onclick=cn);break;case"onScroll":o!=null&&ye("scroll",e);break;case"onScrollEnd":o!=null&&ye("scrollend",e);break;case"dangerouslySetInnerHTML":if(o!=null){if(typeof o!="object"||!("__html"in o))throw Error(M(61));if(r=o.__html,r!=null){if(a.children!=null)throw Error(M(60));e.innerHTML=r}}break;case"multiple":e.multiple=o&&typeof o!="function"&&typeof o!="symbol";break;case"muted":e.muted=o&&typeof o!="function"&&typeof o!="symbol";break;case"suppressContentEditableWarning":case"suppressHydrationWarning":case"defaultValue":case"defaultChecked":case"innerHTML":case"ref":break;case"autoFocus":break;case"xlinkHref":if(o==null||typeof o=="function"||typeof o=="boolean"||typeof o=="symbol"){e.removeAttribute("xlink:href");break}r=md(""+o),e.setAttributeNS("http://www.w3.org/1999/xlink","xlink:href",r);break;case"contentEditable":case"spellCheck":case"draggable":case"value":case"autoReverse":case"externalResourcesRequired":case"focusable":case"preserveAlpha":o!=null&&typeof o!="function"&&typeof o!="symbol"?e.setAttribute(r,""+o):e.removeAttribute(r);break;case"inert":case"allowFullScreen":case"async":case"autoPlay":case"controls":case"default":case"defer":case"disabled":case"disablePictureInPicture":case"disableRemotePlayback":case"formNoValidate":case"hidden":case"loop":case"noModule":case"noValidate":case"open":case"playsInline":case"readOnly":case"required":case"reversed":case"scoped":case"seamless":case"itemScope":o&&typeof o!="function"&&typeof o!="symbol"?e.setAttribute(r,""):e.removeAttribute(r);break;case"capture":case"download":o===!0?e.setAttribute(r,""):o!==!1&&o!=null&&typeof o!="function"&&typeof o!="symbol"?e.setAttribute(r,o):e.removeAttribute(r);break;case"cols":case"rows":case"size":case"span":o!=null&&typeof o!="function"&&typeof o!="symbol"&&!isNaN(o)&&1<=o?e.setAttribute(r,o):e.removeAttribute(r);break;case"rowSpan":case"start":o==null||typeof o=="function"||typeof o=="symbol"||isNaN(o)?e.removeAttribute(r):e.setAttribute(r,o);break;case"popover":ye("beforetoggle",e),ye("toggle",e),fd(e,"popover",o);break;case"xlinkActuate":tn(e,"http://www.w3.org/1999/xlink","xlink:actuate",o);break;case"xlinkArcrole":tn(e,"http://www.w3.org/1999/xlink","xlink:arcrole",o);break;case"xlinkRole":tn(e,"http://www.w3.org/1999/xlink","xlink:role",o);break;case"xlinkShow":tn(e,"http://www.w3.org/1999/xlink","xlink:show",o);break;case"xlinkTitle":tn(e,"http://www.w3.org/1999/xlink","xlink:title",o);break;case"xlinkType":tn(e,"http://www.w3.org/1999/xlink","xlink:type",o);break;case"xmlBase":tn(e,"http://www.w3.org/XML/1998/namespace","xml:base",o);break;case"xmlLang":tn(e,"http://www.w3.org/XML/1998/namespace","xml:lang",o);break;case"xmlSpace":tn(e,"http://www.w3.org/XML/1998/namespace","xml:space",o);break;case"is":fd(e,"is",o);break;case"innerText":case"textContent":break;default:(!(2<r.length)||r[0]!=="o"&&r[0]!=="O"||r[1]!=="n"&&r[1]!=="N")&&(r=gR.get(r)||r,fd(e,r,o))}}function d0(e,t,r,o,a,n){switch(r){case"style":bx(e,o,n);break;case"dangerouslySetInnerHTML":if(o!=null){if(typeof o!="object"||!("__html"in o))throw Error(M(61));if(r=o.__html,r!=null){if(a.children!=null)throw Error(M(60));e.innerHTML=r}}break;case"children":typeof o=="string"?lu(e,o):(typeof o=="number"||typeof o=="bigint")&&lu(e,""+o);break;case"onScroll":o!=null&&ye("scroll",e);break;case"onScrollEnd":o!=null&&ye("scrollend",e);break;case"onClick":o!=null&&(e.onclick=cn);break;case"suppressContentEditableWarning":case"suppressHydrationWarning":case"innerHTML":case"ref":break;case"innerText":case"textContent":break;default:if(!mx.hasOwnProperty(r))e:{if(r[0]==="o"&&r[1]==="n"&&(a=r.endsWith("Capture"),t=r.slice(2,a?r.length-7:void 0),n=e[uo]||null,n=n!=null?n[r]:null,typeof n=="function"&&e.removeEventListener(t,n,a),typeof o=="function")){typeof n!="function"&&n!==null&&(r in e?e[r]=null:e.hasAttribute(r)&&e.removeAttribute(r)),e.addEventListener(t,o,a);break e}r in e?e[r]=o:o===!0?e.setAttribute(r,""):fd(e,r,o)}}}function xr(e,t,r){switch(t){case"div":case"span":case"svg":case"path":case"a":case"g":case"p":case"li":break;case"img":ye("error",e),ye("load",e);var o=!1,a=!1,n;for(n in r)if(r.hasOwnProperty(n)){var i=r[n];if(i!=null)switch(n){case"src":o=!0;break;case"srcSet":a=!0;break;case"children":case"dangerouslySetInnerHTML":throw Error(M(137,t));default:qe(e,t,n,i,r,null)}}a&&qe(e,t,"srcSet",r.srcSet,r,null),o&&qe(e,t,"src",r.src,r,null);return;case"input":ye("invalid",e);var s=n=i=a=null,l=null,u=null;for(o in r)if(r.hasOwnProperty(o)){var c=r[o];if(c!=null)switch(o){case"name":a=c;break;case"type":i=c;break;case"checked":l=c;break;case"defaultChecked":u=c;break;case"value":n=c;break;case"defaultValue":s=c;break;case"children":case"dangerouslySetInnerHTML":if(c!=null)throw Error(M(137,t));break;default:qe(e,t,o,c,r,null)}}gx(e,n,s,l,u,i,a,!1);return;case"select":ye("invalid",e),o=i=n=null;for(a in r)if(r.hasOwnProperty(a)&&(s=r[a],s!=null))switch(a){case"value":n=s;break;case"defaultValue":i=s;break;case"multiple":o=s;default:qe(e,t,a,s,r,null)}t=n,r=i,e.multiple=!!o,t!=null?eu(e,!!o,t,!1):r!=null&&eu(e,!!o,r,!0);return;case"textarea":ye("invalid",e),n=a=o=null;for(i in r)if(r.hasOwnProperty(i)&&(s=r[i],s!=null))switch(i){case"value":o=s;break;case"defaultValue":a=s;break;case"children":n=s;break;case"dangerouslySetInnerHTML":if(s!=null)throw Error(M(91));break;default:qe(e,t,i,s,r,null)}vx(e,o,a,n);return;case"option":for(l in r)r.hasOwnProperty(l)&&(o=r[l],o!=null)&&(l==="selected"?e.selected=o&&typeof o!="function"&&typeof o!="symbol":qe(e,t,l,o,r,null));return;case"dialog":ye("beforetoggle",e),ye("toggle",e),ye("cancel",e),ye("close",e);break;case"iframe":case"object":ye("load",e);break;case"video":case"audio":for(o=0;o<Jc.length;o++)ye(Jc[o],e);break;case"image":ye("error",e),ye("load",e);break;case"details":ye("toggle",e);break;case"embed":case"source":case"link":ye("error",e),ye("load",e);case"area":case"base":case"br":case"col":case"hr":case"keygen":case"meta":case"param":case"track":case"wbr":case"menuitem":for(u in r)if(r.hasOwnProperty(u)&&(o=r[u],o!=null))switch(u){case"children":case"dangerouslySetInnerHTML":throw Error(M(137,t));default:qe(e,t,u,o,r,null)}return;default:if(D0(t)){for(c in r)r.hasOwnProperty(c)&&(o=r[c],o!==void 0&&d0(e,t,c,o,r,void 0));return}}for(s in r)r.hasOwnProperty(s)&&(o=r[s],o!=null&&qe(e,t,s,o,r,null))}function H8(e,t,r,o){switch(t){case"div":case"span":case"svg":case"path":case"a":case"g":case"p":case"li":break;case"input":var a=null,n=null,i=null,s=null,l=null,u=null,c=null;for(g in r){var m=r[g];if(r.hasOwnProperty(g)&&m!=null)switch(g){case"checked":break;case"value":break;case"defaultValue":l=m;default:o.hasOwnProperty(g)||qe(e,t,g,null,o,m)}}for(var f in o){var g=o[f];if(m=r[f],o.hasOwnProperty(f)&&(g!=null||m!=null))switch(f){case"type":n=g;break;case"name":a=g;break;case"checked":u=g;break;case"defaultChecked":c=g;break;case"value":i=g;break;case"defaultValue":s=g;break;case"children":case"dangerouslySetInnerHTML":if(g!=null)throw Error(M(137,t));break;default:g!==m&&qe(e,t,f,g,o,m)}}Nh(e,i,s,l,u,c,n,a);return;case"select":g=i=s=f=null;for(n in r)if(l=r[n],r.hasOwnProperty(n)&&l!=null)switch(n){case"value":break;case"multiple":g=l;default:o.hasOwnProperty(n)||qe(e,t,n,null,o,l)}for(a in o)if(n=o[a],l=r[a],o.hasOwnProperty(a)&&(n!=null||l!=null))switch(a){case"value":f=n;break;case"defaultValue":s=n;break;case"multiple":i=n;default:n!==l&&qe(e,t,a,n,o,l)}t=s,r=i,o=g,f!=null?eu(e,!!r,f,!1):!!o!=!!r&&(t!=null?eu(e,!!r,t,!0):eu(e,!!r,r?[]:"",!1));return;case"textarea":g=f=null;for(s in r)if(a=r[s],r.hasOwnProperty(s)&&a!=null&&!o.hasOwnProperty(s))switch(s){case"value":break;case"children":break;default:qe(e,t,s,null,o,a)}for(i in o)if(a=o[i],n=r[i],o.hasOwnProperty(i)&&(a!=null||n!=null))switch(i){case"value":f=a;break;case"defaultValue":g=a;break;case"children":break;case"dangerouslySetInnerHTML":if(a!=null)throw Error(M(91));break;default:a!==n&&qe(e,t,i,a,o,n)}hx(e,f,g);return;case"option":for(var b in r)f=r[b],r.hasOwnProperty(b)&&f!=null&&!o.hasOwnProperty(b)&&(b==="selected"?e.selected=!1:qe(e,t,b,null,o,f));for(l in o)f=o[l],g=r[l],o.hasOwnProperty(l)&&f!==g&&(f!=null||g!=null)&&(l==="selected"?e.selected=f&&typeof f!="function"&&typeof f!="symbol":qe(e,t,l,f,o,g));return;case"img":case"link":case"area":case"base":case"br":case"col":case"embed":case"hr":case"keygen":case"meta":case"param":case"source":case"track":case"wbr":case"menuitem":for(var v in r)f=r[v],r.hasOwnProperty(v)&&f!=null&&!o.hasOwnProperty(v)&&qe(e,t,v,null,o,f);for(u in o)if(f=o[u],g=r[u],o.hasOwnProperty(u)&&f!==g&&(f!=null||g!=null))switch(u){case"children":case"dangerouslySetInnerHTML":if(f!=null)throw Error(M(137,t));break;default:qe(e,t,u,f,o,g)}return;default:if(D0(t)){for(var x in r)f=r[x],r.hasOwnProperty(x)&&f!==void 0&&!o.hasOwnProperty(x)&&d0(e,t,x,void 0,o,f);for(c in o)f=o[c],g=r[c],!o.hasOwnProperty(c)||f===g||f===void 0&&g===void 0||d0(e,t,c,f,o,g);return}}for(var d in r)f=r[d],r.hasOwnProperty(d)&&f!=null&&!o.hasOwnProperty(d)&&qe(e,t,d,null,o,f);for(m in o)f=o[m],g=r[m],!o.hasOwnProperty(m)||f===g||f==null&&g==null||qe(e,t,m,f,o,g)}function M2(e){switch(e){case"css":case"script":case"font":case"img":case"image":case"input":case"link":return!0;default:return!1}}function G8(){if(typeof performance.getEntriesByType=="function"){for(var e=0,t=0,r=performance.getEntriesByType("resource"),o=0;o<r.length;o++){var a=r[o],n=a.transferSize,i=a.initiatorType,s=a.duration;if(n&&s&&M2(i)){for(i=0,s=a.responseEnd,o+=1;o<r.length;o++){var l=r[o],u=l.startTime;if(u>s)break;var c=l.transferSize,m=l.initiatorType;c&&M2(m)&&(l=l.responseEnd,i+=c*(l<s?1:(s-u)/(l-u)))}if(--o,t+=8*(n+i)/(a.duration/1e3),e++,10<e)break}}if(0<e)return t/e/1e6}return navigator.connection&&(e=navigator.connection.downlink,typeof e=="number")?e:5}var p0=null,g0=null;function Qd(e){return e.nodeType===9?e:e.ownerDocument}function O2(e){switch(e){case"http://www.w3.org/2000/svg":return 1;case"http://www.w3.org/1998/Math/MathML":return 2;default:return 0}}function __(e,t){if(e===0)switch(t){case"svg":return 1;case"math":return 2;default:return 0}return e===1&&t==="foreignObject"?0:e}function h0(e,t){return e==="textarea"||e==="noscript"||typeof t.children=="string"||typeof t.children=="number"||typeof t.children=="bigint"||typeof t.dangerouslySetInnerHTML=="object"&&t.dangerouslySetInnerHTML!==null&&t.dangerouslySetInnerHTML.__html!=null}var Ah=null;function L8(){var e=window.event;return e&&e.type==="popstate"?e===Ah?!1:(Ah=e,!0):(Ah=null,!1)}var w_=typeof setTimeout=="function"?setTimeout:void 0,F8=typeof clearTimeout=="function"?clearTimeout:void 0,z2=typeof Promise=="function"?Promise:void 0,Y8=typeof queueMicrotask=="function"?queueMicrotask:typeof z2<"u"?function(e){return z2.resolve(null).then(e).catch(j8)}:w_;function j8(e){setTimeout(function(){throw e})}function Zi(e){return e==="head"}function B2(e,t){var r=t,o=0;do{var a=r.nextSibling;if(e.removeChild(r),a&&a.nodeType===8)if(r=a.data,r==="/$"||r==="/&"){if(o===0){e.removeChild(a),hu(t);return}o--}else if(r==="$"||r==="$?"||r==="$~"||r==="$!"||r==="&")o++;else if(r==="html")Fc(e.ownerDocument.documentElement);else if(r==="head"){r=e.ownerDocument.head,Fc(r);for(var n=r.firstChild;n;){var i=n.nextSibling,s=n.nodeName;n[uf]||s==="SCRIPT"||s==="STYLE"||s==="LINK"&&n.rel.toLowerCase()==="stylesheet"||r.removeChild(n),n=i}}else r==="body"&&Fc(e.ownerDocument.body);r=a}while(r);hu(t)}function U2(e,t){var r=e;e=0;do{var o=r.nextSibling;if(r.nodeType===1?t?(r._stashedDisplay=r.style.display,r.style.display="none"):(r.style.display=r._stashedDisplay||"",r.getAttribute("style")===""&&r.removeAttribute("style")):r.nodeType===3&&(t?(r._stashedText=r.nodeValue,r.nodeValue=""):r.nodeValue=r._stashedText||""),o&&o.nodeType===8)if(r=o.data,r==="/$"){if(e===0)break;e--}else r!=="$"&&r!=="$?"&&r!=="$~"&&r!=="$!"||e++;r=o}while(r)}function v0(e){var t=e.firstChild;for(t&&t.nodeType===10&&(t=t.nextSibling);t;){var r=t;switch(t=t.nextSibling,r.nodeName){case"HTML":case"HEAD":case"BODY":v0(r),R0(r);continue;case"SCRIPT":case"STYLE":continue;case"LINK":if(r.rel.toLowerCase()==="stylesheet")continue}e.removeChild(r)}}function W8(e,t,r,o){for(;e.nodeType===1;){var a=r;if(e.nodeName.toLowerCase()!==t.toLowerCase()){if(!o&&(e.nodeName!=="INPUT"||e.type!=="hidden"))break}else if(o){if(!e[uf])switch(t){case"meta":if(!e.hasAttribute("itemprop"))break;return e;case"link":if(n=e.getAttribute("rel"),n==="stylesheet"&&e.hasAttribute("data-precedence"))break;if(n!==a.rel||e.getAttribute("href")!==(a.href==null||a.href===""?null:a.href)||e.getAttribute("crossorigin")!==(a.crossOrigin==null?null:a.crossOrigin)||e.getAttribute("title")!==(a.title==null?null:a.title))break;return e;case"style":if(e.hasAttribute("data-precedence"))break;return e;case"script":if(n=e.getAttribute("src"),(n!==(a.src==null?null:a.src)||e.getAttribute("type")!==(a.type==null?null:a.type)||e.getAttribute("crossorigin")!==(a.crossOrigin==null?null:a.crossOrigin))&&n&&e.hasAttribute("async")&&!e.hasAttribute("itemprop"))break;return e;default:return e}}else if(t==="input"&&e.type==="hidden"){var n=a.name==null?null:""+a.name;if(a.type==="hidden"&&e.getAttribute("name")===n)return e}else return e;if(e=$o(e.nextSibling),e===null)break}return null}function q8(e,t,r){if(t==="")return null;for(;e.nodeType!==3;)if((e.nodeType!==1||e.nodeName!=="INPUT"||e.type!=="hidden")&&!r||(e=$o(e.nextSibling),e===null))return null;return e}function C_(e,t){for(;e.nodeType!==8;)if((e.nodeType!==1||e.nodeName!=="INPUT"||e.type!=="hidden")&&!t||(e=$o(e.nextSibling),e===null))return null;return e}function b0(e){return e.data==="$?"||e.data==="$~"}function y0(e){return e.data==="$!"||e.data==="$?"&&e.ownerDocument.readyState!=="loading"}function X8(e,t){var r=e.ownerDocument;if(e.data==="$~")e._reactRetry=t;else if(e.data!=="$?"||r.readyState!=="loading")t();else{var o=function(){t(),r.removeEventListener("DOMContentLoaded",o)};r.addEventListener("DOMContentLoaded",o),e._reactRetry=o}}function $o(e){for(;e!=null;e=e.nextSibling){var t=e.nodeType;if(t===1||t===3)break;if(t===8){if(t=e.data,t==="$"||t==="$!"||t==="$?"||t==="$~"||t==="&"||t==="F!"||t==="F")break;if(t==="/$"||t==="/&")return null}}return e}var x0=null;function V2(e){e=e.nextSibling;for(var t=0;e;){if(e.nodeType===8){var r=e.data;if(r==="/$"||r==="/&"){if(t===0)return $o(e.nextSibling);t--}else r!=="$"&&r!=="$!"&&r!=="$?"&&r!=="$~"&&r!=="&"||t++}e=e.nextSibling}return null}function N2(e){e=e.previousSibling;for(var t=0;e;){if(e.nodeType===8){var r=e.data;if(r==="$"||r==="$!"||r==="$?"||r==="$~"||r==="&"){if(t===0)return e;t--}else r!=="/$"&&r!=="/&"||t++}e=e.previousSibling}return null}function P_(e,t,r){switch(t=Qd(r),e){case"html":if(e=t.documentElement,!e)throw Error(M(452));return e;case"head":if(e=t.head,!e)throw Error(M(453));return e;case"body":if(e=t.body,!e)throw Error(M(454));return e;default:throw Error(M(451))}}function Fc(e){for(var t=e.attributes;t.length;)e.removeAttributeNode(t[0]);R0(e)}var Ko=new Map,I2=new Set;function $d(e){return typeof e.getRootNode=="function"?e.getRootNode():e.nodeType===9?e:e.ownerDocument}var xn=Ve.d;Ve.d={f:Q8,r:$8,D:K8,C:Z8,L:J8,m:e6,X:r6,S:t6,M:o6};function Q8(){var e=xn.f(),t=dp();return e||t}function $8(e){var t=bu(e);t!==null&&t.tag===5&&t.type==="form"?bS(t):xn.r(e)}var _u=typeof document>"u"?null:document;function A_(e,t,r){var o=_u;if(o&&typeof t=="string"&&t){var a=Wo(t);a='link[rel="'+e+'"][href="'+a+'"]',typeof r=="string"&&(a+='[crossorigin="'+r+'"]'),I2.has(a)||(I2.add(a),e={rel:e,crossOrigin:r,href:t},o.querySelector(a)===null&&(t=o.createElement("link"),xr(t,"link",e),cr(t),o.head.appendChild(t)))}}function K8(e){xn.D(e),A_("dns-prefetch",e,null)}function Z8(e,t){xn.C(e,t),A_("preconnect",e,t)}function J8(e,t,r){xn.L(e,t,r);var o=_u;if(o&&e&&t){var a='link[rel="preload"][as="'+Wo(t)+'"]';t==="image"&&r&&r.imageSrcSet?(a+='[imagesrcset="'+Wo(r.imageSrcSet)+'"]',typeof r.imageSizes=="string"&&(a+='[imagesizes="'+Wo(r.imageSizes)+'"]')):a+='[href="'+Wo(e)+'"]';var n=a;switch(t){case"style":n=gu(e);break;case"script":n=wu(e)}Ko.has(n)||(e=nt({rel:"preload",href:t==="image"&&r&&r.imageSrcSet?void 0:e,as:t},r),Ko.set(n,e),o.querySelector(a)!==null||t==="style"&&o.querySelector(gf(n))||t==="script"&&o.querySelector(hf(n))||(t=o.createElement("link"),xr(t,"link",e),cr(t),o.head.appendChild(t)))}}function e6(e,t){xn.m(e,t);var r=_u;if(r&&e){var o=t&&typeof t.as=="string"?t.as:"script",a='link[rel="modulepreload"][as="'+Wo(o)+'"][href="'+Wo(e)+'"]',n=a;switch(o){case"audioworklet":case"paintworklet":case"serviceworker":case"sharedworker":case"worker":case"script":n=wu(e)}if(!Ko.has(n)&&(e=nt({rel:"modulepreload",href:e},t),Ko.set(n,e),r.querySelector(a)===null)){switch(o){case"audioworklet":case"paintworklet":case"serviceworker":case"sharedworker":case"worker":case"script":if(r.querySelector(hf(n)))return}o=r.createElement("link"),xr(o,"link",e),cr(o),r.head.appendChild(o)}}}function t6(e,t,r){xn.S(e,t,r);var o=_u;if(o&&e){var a=Jl(o).hoistableStyles,n=gu(e);t=t||"default";var i=a.get(n);if(!i){var s={loading:0,preload:null};if(i=o.querySelector(gf(n)))s.loading=5;else{e=nt({rel:"stylesheet",href:e,"data-precedence":t},r),(r=Ko.get(n))&&d1(e,r);var l=i=o.createElement("link");cr(l),xr(l,"link",e),l._p=new Promise(function(u,c){l.onload=u,l.onerror=c}),l.addEventListener("load",function(){s.loading|=1}),l.addEventListener("error",function(){s.loading|=2}),s.loading|=4,_d(i,t,o)}i={type:"stylesheet",instance:i,count:1,state:s},a.set(n,i)}}}function r6(e,t){xn.X(e,t);var r=_u;if(r&&e){var o=Jl(r).hoistableScripts,a=wu(e),n=o.get(a);n||(n=r.querySelector(hf(a)),n||(e=nt({src:e,async:!0},t),(t=Ko.get(a))&&p1(e,t),n=r.createElement("script"),cr(n),xr(n,"link",e),r.head.appendChild(n)),n={type:"script",instance:n,count:1,state:null},o.set(a,n))}}function o6(e,t){xn.M(e,t);var r=_u;if(r&&e){var o=Jl(r).hoistableScripts,a=wu(e),n=o.get(a);n||(n=r.querySelector(hf(a)),n||(e=nt({src:e,async:!0,type:"module"},t),(t=Ko.get(a))&&p1(e,t),n=r.createElement("script"),cr(n),xr(n,"link",e),r.head.appendChild(n)),n={type:"script",instance:n,count:1,state:null},o.set(a,n))}}function H2(e,t,r,o){var a=(a=Ni.current)?$d(a):null;if(!a)throw Error(M(446));switch(e){case"meta":case"title":return null;case"style":return typeof r.precedence=="string"&&typeof r.href=="string"?(t=gu(r.href),r=Jl(a).hoistableStyles,o=r.get(t),o||(o={type:"style",instance:null,count:0,state:null},r.set(t,o)),o):{type:"void",instance:null,count:0,state:null};case"link":if(r.rel==="stylesheet"&&typeof r.href=="string"&&typeof r.precedence=="string"){e=gu(r.href);var n=Jl(a).hoistableStyles,i=n.get(e);if(i||(a=a.ownerDocument||a,i={type:"stylesheet",instance:null,count:0,state:{loading:0,preload:null}},n.set(e,i),(n=a.querySelector(gf(e)))&&!n._p&&(i.instance=n,i.state.loading=5),Ko.has(e)||(r={rel:"preload",as:"style",href:r.href,crossOrigin:r.crossOrigin,integrity:r.integrity,media:r.media,hrefLang:r.hrefLang,referrerPolicy:r.referrerPolicy},Ko.set(e,r),n||a6(a,e,r,i.state))),t&&o===null)throw Error(M(528,""));return i}if(t&&o!==null)throw Error(M(529,""));return null;case"script":return t=r.async,r=r.src,typeof r=="string"&&t&&typeof t!="function"&&typeof t!="symbol"?(t=wu(r),r=Jl(a).hoistableScripts,o=r.get(t),o||(o={type:"script",instance:null,count:0,state:null},r.set(t,o)),o):{type:"void",instance:null,count:0,state:null};default:throw Error(M(444,e))}}function gu(e){return'href="'+Wo(e)+'"'}function gf(e){return'link[rel="stylesheet"]['+e+"]"}function E_(e){return nt({},e,{"data-precedence":e.precedence,precedence:null})}function a6(e,t,r,o){e.querySelector('link[rel="preload"][as="style"]['+t+"]")?o.loading=1:(t=e.createElement("link"),o.preload=t,t.addEventListener("load",function(){return o.loading|=1}),t.addEventListener("error",function(){return o.loading|=2}),xr(t,"link",r),cr(t),e.head.appendChild(t))}function wu(e){return'[src="'+Wo(e)+'"]'}function hf(e){return"script[async]"+e}function G2(e,t,r){if(t.count++,t.instance===null)switch(t.type){case"style":var o=e.querySelector('style[data-href~="'+Wo(r.href)+'"]');if(o)return t.instance=o,cr(o),o;var a=nt({},r,{"data-href":r.href,"data-precedence":r.precedence,href:null,precedence:null});return o=(e.ownerDocument||e).createElement("style"),cr(o),xr(o,"style",a),_d(o,r.precedence,e),t.instance=o;case"stylesheet":a=gu(r.href);var n=e.querySelector(gf(a));if(n)return t.state.loading|=4,t.instance=n,cr(n),n;o=E_(r),(a=Ko.get(a))&&d1(o,a),n=(e.ownerDocument||e).createElement("link"),cr(n);var i=n;return i._p=new Promise(function(s,l){i.onload=s,i.onerror=l}),xr(n,"link",o),t.state.loading|=4,_d(n,r.precedence,e),t.instance=n;case"script":return n=wu(r.src),(a=e.querySelector(hf(n)))?(t.instance=a,cr(a),a):(o=r,(a=Ko.get(n))&&(o=nt({},r),p1(o,a)),e=e.ownerDocument||e,a=e.createElement("script"),cr(a),xr(a,"link",o),e.head.appendChild(a),t.instance=a);case"void":return null;default:throw Error(M(443,t.type))}else t.type==="stylesheet"&&(t.state.loading&4)===0&&(o=t.instance,t.state.loading|=4,_d(o,r.precedence,e));return t.instance}function _d(e,t,r){for(var o=r.querySelectorAll('link[rel="stylesheet"][data-precedence],style[data-precedence]'),a=o.length?o[o.length-1]:null,n=a,i=0;i<o.length;i++){var s=o[i];if(s.dataset.precedence===t)n=s;else if(n!==a)break}n?n.parentNode.insertBefore(e,n.nextSibling):(t=r.nodeType===9?r.head:r,t.insertBefore(e,t.firstChild))}function d1(e,t){e.crossOrigin==null&&(e.crossOrigin=t.crossOrigin),e.referrerPolicy==null&&(e.referrerPolicy=t.referrerPolicy),e.title==null&&(e.title=t.title)}function p1(e,t){e.crossOrigin==null&&(e.crossOrigin=t.crossOrigin),e.referrerPolicy==null&&(e.referrerPolicy=t.referrerPolicy),e.integrity==null&&(e.integrity=t.integrity)}var wd=null;function L2(e,t,r){if(wd===null){var o=new Map,a=wd=new Map;a.set(r,o)}else a=wd,o=a.get(r),o||(o=new Map,a.set(r,o));if(o.has(e))return o;for(o.set(e,null),r=r.getElementsByTagName(e),a=0;a<r.length;a++){var n=r[a];if(!(n[uf]||n[vr]||e==="link"&&n.getAttribute("rel")==="stylesheet")&&n.namespaceURI!=="http://www.w3.org/2000/svg"){var i=n.getAttribute(t)||"";i=e+i;var s=o.get(i);s?s.push(n):o.set(i,[n])}}return o}function F2(e,t,r){e=e.ownerDocument||e,e.head.insertBefore(r,t==="title"?e.querySelector("head > title"):null)}function n6(e,t,r){if(r===1||t.itemProp!=null)return!1;switch(e){case"meta":case"title":return!0;case"style":if(typeof t.precedence!="string"||typeof t.href!="string"||t.href==="")break;return!0;case"link":if(typeof t.rel!="string"||typeof t.href!="string"||t.href===""||t.onLoad||t.onError)break;return t.rel==="stylesheet"?(e=t.disabled,typeof t.precedence=="string"&&e==null):!0;case"script":if(t.async&&typeof t.async!="function"&&typeof t.async!="symbol"&&!t.onLoad&&!t.onError&&t.src&&typeof t.src=="string")return!0}return!1}function R_(e){return!(e.type==="stylesheet"&&(e.state.loading&3)===0)}function i6(e,t,r,o){if(r.type==="stylesheet"&&(typeof o.media!="string"||matchMedia(o.media).matches!==!1)&&(r.state.loading&4)===0){if(r.instance===null){var a=gu(o.href),n=t.querySelector(gf(a));if(n){t=n._p,t!==null&&typeof t=="object"&&typeof t.then=="function"&&(e.count++,e=Kd.bind(e),t.then(e,e)),r.state.loading|=4,r.instance=n,cr(n);return}n=t.ownerDocument||t,o=E_(o),(a=Ko.get(a))&&d1(o,a),n=n.createElement("link"),cr(n);var i=n;i._p=new Promise(function(s,l){i.onload=s,i.onerror=l}),xr(n,"link",o),r.instance=n}e.stylesheets===null&&(e.stylesheets=new Map),e.stylesheets.set(r,t),(t=r.state.preload)&&(r.state.loading&3)===0&&(e.count++,r=Kd.bind(e),t.addEventListener("load",r),t.addEventListener("error",r))}}var Eh=0;function s6(e,t){return e.stylesheets&&e.count===0&&Cd(e,e.stylesheets),0<e.count||0<e.imgCount?function(r){var o=setTimeout(function(){if(e.stylesheets&&Cd(e,e.stylesheets),e.unsuspend){var n=e.unsuspend;e.unsuspend=null,n()}},6e4+t);0<e.imgBytes&&Eh===0&&(Eh=62500*G8());var a=setTimeout(function(){if(e.waitingForImages=!1,e.count===0&&(e.stylesheets&&Cd(e,e.stylesheets),e.unsuspend)){var n=e.unsuspend;e.unsuspend=null,n()}},(e.imgBytes>Eh?50:800)+t);return e.unsuspend=r,function(){e.unsuspend=null,clearTimeout(o),clearTimeout(a)}}:null}function Kd(){if(this.count--,this.count===0&&(this.imgCount===0||!this.waitingForImages)){if(this.stylesheets)Cd(this,this.stylesheets);else if(this.unsuspend){var e=this.unsuspend;this.unsuspend=null,e()}}}var Zd=null;function Cd(e,t){e.stylesheets=null,e.unsuspend!==null&&(e.count++,Zd=new Map,t.forEach(l6,e),Zd=null,Kd.call(e))}function l6(e,t){if(!(t.state.loading&4)){var r=Zd.get(e);if(r)var o=r.get(null);else{r=new Map,Zd.set(e,r);for(var a=e.querySelectorAll("link[data-precedence],style[data-precedence]"),n=0;n<a.length;n++){var i=a[n];(i.nodeName==="LINK"||i.getAttribute("media")!=="not all")&&(r.set(i.dataset.precedence,i),o=i)}o&&r.set(null,o)}a=t.instance,i=a.getAttribute("data-precedence"),n=r.get(i)||o,n===o&&r.set(null,a),r.set(i,a),this.count++,o=Kd.bind(this),a.addEventListener("load",o),a.addEventListener("error",o),n?n.parentNode.insertBefore(a,n.nextSibling):(e=e.nodeType===9?e.head:e,e.insertBefore(a,e.firstChild)),t.state.loading|=4}}var tf={$$typeof:un,Provider:null,Consumer:null,_currentValue:js,_currentValue2:js,_threadCount:0};function u6(e,t,r,o,a,n,i,s,l){this.tag=1,this.containerInfo=e,this.pingCache=this.current=this.pendingChildren=null,this.timeoutHandle=-1,this.callbackNode=this.next=this.pendingContext=this.context=this.cancelPendingCommit=null,this.callbackPriority=0,this.expirationTimes=Jg(-1),this.entangledLanes=this.shellSuspendCounter=this.errorRecoveryDisabledLanes=this.expiredLanes=this.warmLanes=this.pingedLanes=this.suspendedLanes=this.pendingLanes=0,this.entanglements=Jg(0),this.hiddenUpdates=Jg(null),this.identifierPrefix=o,this.onUncaughtError=a,this.onCaughtError=n,this.onRecoverableError=i,this.pooledCache=null,this.pooledCacheLanes=0,this.formState=l,this.incompleteTransitions=new Map}function D_(e,t,r,o,a,n,i,s,l,u,c,m){return e=new u6(e,t,r,i,l,u,c,m,s),t=1,n===!0&&(t|=24),n=wo(3,null,null,t),e.current=n,n.stateNode=e,t=H0(),t.refCount++,e.pooledCache=t,t.refCount++,n.memoizedState={element:o,isDehydrated:r,cache:t},F0(n),e}function k_(e){return e?(e=Ql,e):Ql}function T_(e,t,r,o,a,n){a=k_(a),o.context===null?o.context=a:o.pendingContext=a,o=Hi(t),o.payload={element:r},n=n===void 0?null:n,n!==null&&(o.callback=n),r=Gi(e,o,t),r!==null&&(lo(r,e,t),Bc(r,e,t))}function Y2(e,t){if(e=e.memoizedState,e!==null&&e.dehydrated!==null){var r=e.retryLane;e.retryLane=r!==0&&r<t?r:t}}function g1(e,t){Y2(e,t),(e=e.alternate)&&Y2(e,t)}function M_(e){if(e.tag===13||e.tag===31){var t=al(e,67108864);t!==null&&lo(t,e,67108864),g1(e,67108864)}}function j2(e){if(e.tag===13||e.tag===31){var t=Ro();t=A0(t);var r=al(e,t);r!==null&&lo(r,e,t),g1(e,t)}}var Jd=!0;function c6(e,t,r,o){var a=de.T;de.T=null;var n=Ve.p;try{Ve.p=2,h1(e,t,r,o)}finally{Ve.p=n,de.T=a}}function f6(e,t,r,o){var a=de.T;de.T=null;var n=Ve.p;try{Ve.p=8,h1(e,t,r,o)}finally{Ve.p=n,de.T=a}}function h1(e,t,r,o){if(Jd){var a=S0(o);if(a===null)Ph(e,t,o,ep,r),W2(e,o);else if(d6(a,e,t,r,o))o.stopPropagation();else if(W2(e,o),t&4&&-1<m6.indexOf(e)){for(;a!==null;){var n=bu(a);if(n!==null)switch(n.tag){case 3:if(n=n.stateNode,n.current.memoizedState.isDehydrated){var i=Ls(n.pendingLanes);if(i!==0){var s=n;for(s.pendingLanes|=2,s.entangledLanes|=2;i;){var l=1<<31-Eo(i);s.entanglements[1]|=l,i&=~l}Na(n),(Ue&6)===0&&(Fd=Po()+500,pf(0,!1))}}break;case 31:case 13:s=al(n,2),s!==null&&lo(s,n,2),dp(),g1(n,2)}if(n=S0(o),n===null&&Ph(e,t,o,ep,r),n===a)break;a=n}a!==null&&o.stopPropagation()}else Ph(e,t,o,null,r)}}function S0(e){return e=k0(e),v1(e)}var ep=null;function v1(e){if(ep=null,e=Fl(e),e!==null){var t=af(e);if(t===null)e=null;else{var r=t.tag;if(r===13){if(e=Z2(t),e!==null)return e;e=null}else if(r===31){if(e=J2(t),e!==null)return e;e=null}else if(r===3){if(t.stateNode.current.memoizedState.isDehydrated)return t.tag===3?t.stateNode.containerInfo:null;e=null}else t!==e&&(e=null)}}return ep=e,null}function O_(e){switch(e){case"beforetoggle":case"cancel":case"click":case"close":case"contextmenu":case"copy":case"cut":case"auxclick":case"dblclick":case"dragend":case"dragstart":case"drop":case"focusin":case"focusout":case"input":case"invalid":case"keydown":case"keypress":case"keyup":case"mousedown":case"mouseup":case"paste":case"pause":case"play":case"pointercancel":case"pointerdown":case"pointerup":case"ratechange":case"reset":case"resize":case"seeked":case"submit":case"toggle":case"touchcancel":case"touchend":case"touchstart":case"volumechange":case"change":case"selectionchange":case"textInput":case"compositionstart":case"compositionend":case"compositionupdate":case"beforeblur":case"afterblur":case"beforeinput":case"blur":case"fullscreenchange":case"focus":case"hashchange":case"popstate":case"select":case"selectstart":return 2;case"drag":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"mousemove":case"mouseout":case"mouseover":case"pointermove":case"pointerout":case"pointerover":case"scroll":case"touchmove":case"wheel":case"mouseenter":case"mouseleave":case"pointerenter":case"pointerleave":return 8;case"message":switch(JE()){case ox:return 2;case ax:return 8;case Dd:case eR:return 32;case nx:return 268435456;default:return 32}default:return 32}}var _0=!1,Yi=null,ji=null,Wi=null,rf=new Map,of=new Map,Mi=[],m6="mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(" ");function W2(e,t){switch(e){case"focusin":case"focusout":Yi=null;break;case"dragenter":case"dragleave":ji=null;break;case"mouseover":case"mouseout":Wi=null;break;case"pointerover":case"pointerout":rf.delete(t.pointerId);break;case"gotpointercapture":case"lostpointercapture":of.delete(t.pointerId)}}function Cc(e,t,r,o,a,n){return e===null||e.nativeEvent!==n?(e={blockedOn:t,domEventName:r,eventSystemFlags:o,nativeEvent:n,targetContainers:[a]},t!==null&&(t=bu(t),t!==null&&M_(t)),e):(e.eventSystemFlags|=o,t=e.targetContainers,a!==null&&t.indexOf(a)===-1&&t.push(a),e)}function d6(e,t,r,o,a){switch(t){case"focusin":return Yi=Cc(Yi,e,t,r,o,a),!0;case"dragenter":return ji=Cc(ji,e,t,r,o,a),!0;case"mouseover":return Wi=Cc(Wi,e,t,r,o,a),!0;case"pointerover":var n=a.pointerId;return rf.set(n,Cc(rf.get(n)||null,e,t,r,o,a)),!0;case"gotpointercapture":return n=a.pointerId,of.set(n,Cc(of.get(n)||null,e,t,r,o,a)),!0}return!1}function z_(e){var t=Fl(e.target);if(t!==null){var r=af(t);if(r!==null){if(t=r.tag,t===13){if(t=Z2(r),t!==null){e.blockedOn=t,Dy(e.priority,function(){j2(r)});return}}else if(t===31){if(t=J2(r),t!==null){e.blockedOn=t,Dy(e.priority,function(){j2(r)});return}}else if(t===3&&r.stateNode.current.memoizedState.isDehydrated){e.blockedOn=r.tag===3?r.stateNode.containerInfo:null;return}}}e.blockedOn=null}function Pd(e){if(e.blockedOn!==null)return!1;for(var t=e.targetContainers;0<t.length;){var r=S0(e.nativeEvent);if(r===null){r=e.nativeEvent;var o=new r.constructor(r.type,r);Hh=o,r.target.dispatchEvent(o),Hh=null}else return t=bu(r),t!==null&&M_(t),e.blockedOn=r,!1;t.shift()}return!0}function q2(e,t,r){Pd(e)&&r.delete(t)}function p6(){_0=!1,Yi!==null&&Pd(Yi)&&(Yi=null),ji!==null&&Pd(ji)&&(ji=null),Wi!==null&&Pd(Wi)&&(Wi=null),rf.forEach(q2),of.forEach(q2)}function ud(e,t){e.blockedOn===t&&(e.blockedOn=null,_0||(_0=!0,ar.unstable_scheduleCallback(ar.unstable_NormalPriority,p6)))}var cd=null;function X2(e){cd!==e&&(cd=e,ar.unstable_scheduleCallback(ar.unstable_NormalPriority,function(){cd===e&&(cd=null);for(var t=0;t<e.length;t+=3){var r=e[t],o=e[t+1],a=e[t+2];if(typeof o!="function"){if(v1(o||r)===null)continue;break}var n=bu(r);n!==null&&(e.splice(t,3),t-=3,r0(n,{pending:!0,data:a,method:r.method,action:o},o,a))}}))}function hu(e){function t(l){return ud(l,e)}Yi!==null&&ud(Yi,e),ji!==null&&ud(ji,e),Wi!==null&&ud(Wi,e),rf.forEach(t),of.forEach(t);for(var r=0;r<Mi.length;r++){var o=Mi[r];o.blockedOn===e&&(o.blockedOn=null)}for(;0<Mi.length&&(r=Mi[0],r.blockedOn===null);)z_(r),r.blockedOn===null&&Mi.shift();if(r=(e.ownerDocument||e).$$reactFormReplay,r!=null)for(o=0;o<r.length;o+=3){var a=r[o],n=r[o+1],i=a[uo]||null;if(typeof n=="function")i||X2(r);else if(i){var s=null;if(n&&n.hasAttribute("formAction")){if(a=n,i=n[uo]||null)s=i.formAction;else if(v1(a)!==null)continue}else s=i.action;typeof s=="function"?r[o+1]=s:(r.splice(o,3),o-=3),X2(r)}}}function B_(){function e(n){n.canIntercept&&n.info==="react-transition"&&n.intercept({handler:function(){return new Promise(function(i){return a=i})},focusReset:"manual",scroll:"manual"})}function t(){a!==null&&(a(),a=null),o||setTimeout(r,20)}function r(){if(!o&&!navigation.transition){var n=navigation.currentEntry;n&&n.url!=null&&navigation.navigate(n.url,{state:n.getState(),info:"react-transition",history:"replace"})}}if(typeof navigation=="object"){var o=!1,a=null;return navigation.addEventListener("navigate",e),navigation.addEventListener("navigatesuccess",t),navigation.addEventListener("navigateerror",t),setTimeout(r,100),function(){o=!0,navigation.removeEventListener("navigate",e),navigation.removeEventListener("navigatesuccess",t),navigation.removeEventListener("navigateerror",t),a!==null&&(a(),a=null)}}}function b1(e){this._internalRoot=e}hp.prototype.render=b1.prototype.render=function(e){var t=this._internalRoot;if(t===null)throw Error(M(409));var r=t.current,o=Ro();T_(r,o,e,t,null,null)};hp.prototype.unmount=b1.prototype.unmount=function(){var e=this._internalRoot;if(e!==null){this._internalRoot=null;var t=e.containerInfo;T_(e.current,2,null,e,null,null),dp(),t[vu]=null}};function hp(e){this._internalRoot=e}hp.prototype.unstable_scheduleHydration=function(e){if(e){var t=cx();e={blockedOn:null,target:e,priority:t};for(var r=0;r<Mi.length&&t!==0&&t<Mi[r].priority;r++);Mi.splice(r,0,e),r===0&&z_(e)}};var Q2=$2.version;if(Q2!=="19.2.2")throw Error(M(527,Q2,"19.2.2"));Ve.findDOMNode=function(e){var t=e._reactInternals;if(t===void 0)throw typeof e.render=="function"?Error(M(188)):(e=Object.keys(e).join(","),Error(M(268,e)));return e=WE(t),e=e!==null?ex(e):null,e=e===null?null:e.stateNode,e};var g6={bundleType:0,version:"19.2.2",rendererPackageName:"react-dom",currentDispatcherRef:de,reconcilerVersion:"19.2.2"};if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<"u"&&(Pc=__REACT_DEVTOOLS_GLOBAL_HOOK__,!Pc.isDisabled&&Pc.supportsFiber))try{nf=Pc.inject(g6),Ao=Pc}catch{}var Pc;vp.createRoot=function(e,t){if(!K2(e))throw Error(M(299));var r=!1,o="",a=AS,n=ES,i=RS;return t!=null&&(t.unstable_strictMode===!0&&(r=!0),t.identifierPrefix!==void 0&&(o=t.identifierPrefix),t.onUncaughtError!==void 0&&(a=t.onUncaughtError),t.onCaughtError!==void 0&&(n=t.onCaughtError),t.onRecoverableError!==void 0&&(i=t.onRecoverableError)),t=D_(e,1,!1,null,null,r,o,null,a,n,i,B_),e[vu]=t.current,m1(e),new b1(t)};vp.hydrateRoot=function(e,t,r){if(!K2(e))throw Error(M(299));var o=!1,a="",n=AS,i=ES,s=RS,l=null;return r!=null&&(r.unstable_strictMode===!0&&(o=!0),r.identifierPrefix!==void 0&&(a=r.identifierPrefix),r.onUncaughtError!==void 0&&(n=r.onUncaughtError),r.onCaughtError!==void 0&&(i=r.onCaughtError),r.onRecoverableError!==void 0&&(s=r.onRecoverableError),r.formState!==void 0&&(l=r.formState)),t=D_(e,1,!0,t,r??null,o,a,l,n,i,s,B_),t.context=k_(null),r=t.current,o=Ro(),o=A0(o),a=Hi(o),a.callback=null,Gi(r,a,o),r=o,t.current.lanes=r,lf(t,r),Na(t),e[vu]=t.current,m1(e),new hp(t)};vp.version="19.2.2"});var I_=We((mU,N_)=>{"use strict";function V_(){if(!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__>"u"||typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE!="function"))try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(V_)}catch(e){console.error(e)}}V_(),N_.exports=U_()});var Y_=We(xp=>{"use strict";var b6=Symbol.for("react.transitional.element"),y6=Symbol.for("react.fragment");function F_(e,t,r){var o=null;if(r!==void 0&&(o=""+r),t.key!==void 0&&(o=""+t.key),"key"in t){r={};for(var a in t)a!=="key"&&(r[a]=t[a])}else r=t;return t=r.ref,{$$typeof:b6,type:e,key:o,ref:t!==void 0?t:null,props:r}}xp.Fragment=y6;xp.jsx=F_;xp.jsxs=F_});var R=We((gU,j_)=>{"use strict";j_.exports=Y_()});var A4=We((rj,P4)=>{"use strict";var KO="SECRET_DO_NOT_PASS_THIS_OR_YOU_WILL_BE_FIRED";P4.exports=KO});var k4=We((oj,D4)=>{"use strict";var ZO=A4();function E4(){}function R4(){}R4.resetWarningCache=E4;D4.exports=function(){function e(o,a,n,i,s,l){if(l!==ZO){var u=new Error("Calling PropTypes validators directly is not supported by the `prop-types` package. Use PropTypes.checkPropTypes() to call them. Read more at http://fb.me/use-check-prop-types");throw u.name="Invariant Violation",u}}e.isRequired=e;function t(){return e}var r={array:e,bigint:e,bool:e,func:e,number:e,object:e,string:e,symbol:e,any:e,arrayOf:t,element:e,elementType:e,instanceOf:t,node:e,objectOf:t,oneOf:t,oneOfType:t,shape:t,exact:t,checkPropTypes:R4,resetWarningCache:E4};return r.PropTypes=r,r}});var M4=We((ij,T4)=>{T4.exports=k4()();var aj,nj});var N4=We(gb=>{"use strict";gb.__esModule=!0;gb.default=function(e,t){if(e&&t){var r=Array.isArray(t)?t:t.split(",");if(r.length===0)return!0;var o=e.name||"",a=(e.type||"").toLowerCase(),n=a.replace(/\/.*$/,"");return r.some(function(i){var s=i.trim().toLowerCase();return s.charAt(0)==="."?o.toLowerCase().endsWith(s):s.endsWith("/*")?n===s.replace(/\/.*$/,""):a===s})}return!0}});var lP=We((_j,sP)=>{"use strict";sP.exports=function(t){return t!=null&&typeof t=="object"&&Array.isArray(t)===!1}});var Pb=We((wj,cP)=>{"use strict";var Vz=lP();function uP(e){return Vz(e)===!0&&Object.prototype.toString.call(e)==="[object Object]"}cP.exports=function(t){var r,o;return!(uP(t)===!1||(r=t.constructor,typeof r!="function")||(o=r.prototype,uP(o)===!1)||o.hasOwnProperty("isPrototypeOf")===!1)}});var fg=We((Cj,fP)=>{"use strict";var Nz=Pb();fP.exports=function(t){return Nz(t)||typeof t=="function"||Array.isArray(t)}});var dP=We((Pj,mP)=>{"use strict";mP.exports=function(t,r,o){for(var a in t)if(r.call(o,t[a],a,t)===!1)break}});var hP=We((Aj,gP)=>{"use strict";var Iz=fg(),Hz=dP();function pP(e,t){for(var r=arguments.length,o=0;++o<r;){var a=arguments[o];Ab(a)&&Hz(a,Gz,e)}return e}function Gz(e,t){if(Lz(t)){var r=this[t];Ab(e)&&Ab(r)?pP(r,e):this[t]=e}}function Ab(e){return Iz(e)&&!Array.isArray(e)}function Lz(e){return e!=="__proto__"&&e!=="constructor"&&e!=="prototype"}gP.exports=pP});var bP=We((Ej,vP)=>{vP.exports=function(e,t,r,o,a){if(!Fz(e)||!t)return e;if(t=mg(t),r&&(t+="."+mg(r)),o&&(t+="."+mg(o)),a&&(t+="."+mg(a)),t in e)return e[t];for(var n=t.split("."),i=n.length,s=-1;e&&++s<i;){for(var l=n[s];l[l.length-1]==="\\";)l=l.slice(0,-1)+"."+n[++s];e=e[l]}return e};function Fz(e){return e!==null&&(typeof e=="object"||typeof e=="function")}function mg(e){return e?Array.isArray(e)?e.join("."):e:""}});var xP=We((Rj,yP)=>{"use strict";yP.exports=function(e,t){if(e===null||typeof e>"u")throw new TypeError("expected first argument to be an object.");if(typeof t>"u"||typeof Symbol>"u"||typeof Object.getOwnPropertySymbols!="function")return e;for(var r=Object.prototype.propertyIsEnumerable,o=Object(e),a=arguments.length,n=0;++n<a;)for(var i=Object(arguments[n]),s=Object.getOwnPropertySymbols(i),l=0;l<s.length;l++){var u=s[l];r.call(i,u)&&(o[u]=i[u])}return o}});var wP=We((Dj,_P)=>{"use strict";var Yz=fg(),jz=xP();_P.exports=Object.assign||function(e){if(e===null||typeof e>"u")throw new TypeError("Cannot convert undefined or null to object");SP(e)||(e={});for(var t=1;t<arguments.length;t++){var r=arguments[t];qz(r)&&(r=Xz(r)),SP(r)&&(Wz(e,r),jz(e,r))}return e};function Wz(e,t){for(var r in t)Qz(t,r)&&(e[r]=t[r])}function qz(e){return e&&typeof e=="string"}function Xz(e){var t={};for(var r in e)t[r]=e[r];return t}function SP(e){return e&&typeof e=="object"||Yz(e)}function Qz(e,t){return Object.prototype.hasOwnProperty.call(e,t)}});var PP=We((kj,CP)=>{"use strict";var $z=wP();CP.exports=function(e,t,r){if(typeof e!="string")throw new TypeError("expected a string");typeof t=="function"&&(r=t,t=null),typeof t=="string"&&(t={sep:t});var o=$z({sep:"."},t),a=o.quotes||['"',"'","`"],n;o.brackets===!0?n={"<":">","(":")","[":"]","{":"}"}:o.brackets&&(n=o.brackets);var i=[],s=[],l=[""],u=o.sep,c=e.length,m=-1,f;function g(){if(n&&s.length)return n[s[s.length-1]]}for(;++m<c;){var b=e[m],v=e[m+1],x={val:b,idx:m,arr:l,str:e};if(i.push(x),b==="\\"){x.val=Zz(o,e,m)===!0?b+v:v,x.escaped=!0,typeof r=="function"&&r(x),l[l.length-1]+=x.val,m++;continue}if(n&&n[b]){s.push(b);var d=g(),p=m+1;if(e.indexOf(d,p+1)!==-1)for(;s.length&&p<c;){var y=e[++p];if(y==="\\"){y++;continue}if(a.indexOf(y)!==-1){p=Eb(e,y,p+1);continue}if(d=g(),s.length&&e.indexOf(d,p+1)===-1)break;if(n[y]){s.push(y);continue}d===y&&s.pop()}if(f=p,f===-1){l[l.length-1]+=b;continue}b=e.slice(m,f+1),x.val=b,x.idx=m=f}if(a.indexOf(b)!==-1){if(f=Eb(e,b,m+1),f===-1){l[l.length-1]+=b;continue}Kz(b,o)===!0?b=e.slice(m,f+1):b=e.slice(m+1,f),x.val=b,x.idx=m=f}if(typeof r=="function"&&(r(x,i),b=x.val,m=x.idx),x.val===u&&x.split!==!1){l.push("");continue}l[l.length-1]+=x.val}return l};function Eb(e,t,r,o){var a=e.indexOf(t,r);return e.charAt(a-1)==="\\"?Eb(e,t,a+1):a}function Kz(e,t){return t.keepDoubleQuotes===!0&&e==='"'||t.keepSingleQuotes===!0&&e==="'"?!0:t.keepQuotes}function Zz(e,t,r){return typeof e.keepEscaping=="function"?e.keepEscaping(t,r):e.keepEscaping===!0||t[r+1]==="\\"}});var EP=We((Tj,AP)=>{"use strict";AP.exports=function(t){return typeof t<"u"&&t!==null&&(typeof t=="object"||typeof t=="function")}});var kP=We((Mj,DP)=>{"use strict";var RP=EP();DP.exports=function(t){RP(t)||(t={});for(var r=arguments.length,o=1;o<r;o++){var a=arguments[o];RP(a)&&Jz(t,a)}return t};function Jz(e,t){for(var r in t)e9(t,r)&&(e[r]=t[r])}function e9(e,t){return Object.prototype.hasOwnProperty.call(e,t)}});var MP=We((Oj,TP)=>{"use strict";TP.exports=function(t){return typeof t<"u"&&t!==null&&(typeof t=="object"||typeof t=="function")}});var UP=We((zj,BP)=>{"use strict";var t9=PP(),r9=kP(),OP=Pb(),zP=MP();BP.exports=function(e,t,r){if(!zP(e)||(Array.isArray(t)&&(t=[].concat.apply([],t).join(".")),typeof t!="string"))return e;for(var o=t9(t,{sep:".",brackets:!0}).filter(o9),a=o.length,n=-1,i=e;++n<a;){var s=o[n];if(n!==a-1){zP(i[s])||(i[s]={}),i=i[s];continue}OP(i[s])&&OP(r)?i[s]=r9({},i[s],r):i[s]=r}return e};function o9(e){return e!=="__proto__"&&e!=="constructor"&&e!=="prototype"}});var HP=We((Bj,IP)=>{"use strict";var Rb=fg(),VP=hP(),a9=bP(),NP=UP();IP.exports=function(t,r,o){if(!Rb(t))throw new TypeError("expected an object");if(typeof r!="string"||o==null)return VP.apply(null,arguments);if(typeof o=="string")return NP(t,r,o),t;var a=a9(t,r);return Rb(o)&&Rb(a)&&(o=VP({},a,o)),NP(t,r,o),t}});globalThis.__paperAsset=e=>{if(/^(?:https?:|data:|blob:)/i.test(e))return e;let t=e.replace(/^\/+/,"");return new URL(`assets/${t}`,document.baseURI).href};var mE=_(N(),1),dE=_(I_(),1),qb=_(Ai(),1);var NC=_(N());var h6=["paper-texture","fluted-glass","water","image-dithering","halftone-dots","halftone-cmyk","lens-distortion","heatmap","liquid-metal","gem-smoke","mesh-gradient","static-mesh-gradient","static-radial-gradient","dithering","grain-gradient","dot-orbit","dot-grid","warp","spiral","swirl","waves","neuro-noise","perlin-noise","simplex-noise","voronoi","pulsing-border","metaballs","color-panels","smoke-ring","god-rays"],v6=new Set(h6);function S1(e){return!!(e&&v6.has(e))}function vf(e){let t=e.replace(/^\/+|\/+$/g,"");return S1(t)?t:"overview"}function bp(e){return S1(e)?`/${e}`:"/"}function bf(e){let t=vf(e);return t==="overview"?"index.html":`index.html?demo=${encodeURIComponent(t)}`}function _1(){try{let e=new URLSearchParams(window.location.search).get("demo");return bp(e)}catch{return"/"}}var y1=new Set,Cu=_1(),H_=null,x1=null;function yf(){return Cu}function w1(){return H_}function G_(e){return y1.add(e),()=>y1.delete(e)}function L_(e){x1=e}function yp(e,{report:t=!1,scrollTop:r=!0}={}){let o=e==="/"?"/":bp(e.replace(/^\/+/,""));if(o!=="/"&&!S1(o.slice(1)))return!1;if(o!==Cu){H_=Cu,Cu=o;for(let a of y1)a(Cu);r&&window.scrollTo({top:0,behavior:"instant"})}return t&&x1&&x1(Cu),!0}function il(e){yp(e,{report:!0,scrollTop:!0})}var W_=_(R(),1);function Ji({href:e,onClick:t,target:r,rel:o,children:a,...n}){let i=/^(?:https?:|mailto:|tel:|\/\/)/i.test(e),s=i?e:bf(e);return(0,W_.jsx)("a",{href:s,target:r,rel:r==="_blank"?o??"noreferrer":o,onClick:u=>{t?.(u),!(u.defaultPrevented||i)&&(u.metaKey||u.ctrlKey||u.shiftKey||u.altKey||u.button!==0||(u.preventDefault(),il(e)))},...n,children:a})}var q_=_(R(),1);function C1({src:e,unoptimized:t,priority:r,quality:o,fill:a,placeholder:n,blurDataURL:i,alt:s="",...l}){let u=typeof e=="string"?e:e.src;return(0,q_.jsx)("img",{src:u,alt:s,decoding:"async",...l})}var X_={src:"assets/shaders/mesh-gradient.webp"};var Q_={src:"assets/shaders/simplex-noise.webp"};var $_={src:"assets/shaders/neuro-noise.webp"};var K_={src:"assets/shaders/perlin-noise.webp"};var Z_={src:"assets/shaders/dot-grid.webp"};var J_={src:"assets/shaders/dot-orbit.webp"};var ew={src:"assets/shaders/smoke-ring.webp"};var tw={src:"assets/shaders/metaballs.webp"};var rw={src:"assets/shaders/voronoi.webp"};var ow={src:"assets/shaders/waves.webp"};var aw={src:"assets/shaders/warp.webp"};var nw={src:"assets/shaders/god-rays.webp"};var iw={src:"assets/shaders/spiral.webp"};var sw={src:"assets/shaders/swirl.webp"};var lw={src:"assets/shaders/dithering.webp"};var uw={src:"assets/shaders/grain-gradient.webp"};var cw={src:"assets/shaders/pulsing-border.webp"};var fw={src:"assets/shaders/color-panels.webp"};var mw={src:"assets/shaders/static-mesh-gradient.webp"};var dw={src:"assets/shaders/static-radial-gradient.webp"};var pw={src:"assets/shaders/fluted-glass.webp"};var gw={src:"assets/shaders/image-dithering.webp"};var hw={src:"assets/shaders/paper-texture.webp"};var vw={src:"assets/shaders/water.webp"};var bw={src:"assets/shaders/heatmap.webp"};var yw={src:"assets/shaders/liquid-metal.webp"};var xw={src:"assets/shaders/halftone-dots.webp"};var Sw={src:"assets/shaders/halftone-cmyk.webp"};var _w={src:"assets/shaders/gem-smoke.webp"};var ww={src:"assets/shaders/lens-distortion.webp"};var Wr=_(N(),1);var Cw=`#version 300 es
precision mediump float;

layout(location = 0) in vec4 a_position;

uniform vec2 u_resolution;
uniform float u_pixelRatio;
uniform float u_imageAspectRatio;
uniform float u_originX;
uniform float u_originY;
uniform float u_worldWidth;
uniform float u_worldHeight;
uniform float u_fit;
uniform float u_scale;
uniform float u_rotation;
uniform float u_offsetX;
uniform float u_offsetY;

out vec2 v_objectUV;
out vec2 v_objectBoxSize;
out vec2 v_responsiveUV;
out vec2 v_responsiveBoxGivenSize;
out vec2 v_patternUV;
out vec2 v_patternBoxSize;
out vec2 v_imageUV;

vec3 getBoxSize(float boxRatio, vec2 givenBoxSize) {
  vec2 box = vec2(0.);
  // fit = none
  box.x = boxRatio * min(givenBoxSize.x / boxRatio, givenBoxSize.y);
  float noFitBoxWidth = box.x;
  if (u_fit == 1.) { // fit = contain
    box.x = boxRatio * min(u_resolution.x / boxRatio, u_resolution.y);
  } else if (u_fit == 2.) { // fit = cover
    box.x = boxRatio * max(u_resolution.x / boxRatio, u_resolution.y);
  }
  box.y = box.x / boxRatio;
  return vec3(box, noFitBoxWidth);
}

void main() {
  gl_Position = a_position;

  vec2 uv = gl_Position.xy * .5;
  vec2 boxOrigin = vec2(.5 - u_originX, u_originY - .5);
  vec2 givenBoxSize = vec2(u_worldWidth, u_worldHeight);
  givenBoxSize = max(givenBoxSize, vec2(1.)) * u_pixelRatio;
  float r = u_rotation * 3.14159265358979323846 / 180.;
  mat2 graphicRotation = mat2(cos(r), sin(r), -sin(r), cos(r));
  vec2 graphicOffset = vec2(-u_offsetX, u_offsetY);


  // ===================================================

  float fixedRatio = 1.;
  vec2 fixedRatioBoxGivenSize = vec2(
  (u_worldWidth == 0.) ? u_resolution.x : givenBoxSize.x,
  (u_worldHeight == 0.) ? u_resolution.y : givenBoxSize.y
  );

  v_objectBoxSize = getBoxSize(fixedRatio, fixedRatioBoxGivenSize).xy;
  vec2 objectWorldScale = u_resolution.xy / v_objectBoxSize;

  v_objectUV = uv;
  v_objectUV *= objectWorldScale;
  v_objectUV += boxOrigin * (objectWorldScale - 1.);
  v_objectUV += graphicOffset;
  v_objectUV /= u_scale;
  v_objectUV = graphicRotation * v_objectUV;

  // ===================================================

  v_responsiveBoxGivenSize = vec2(
  (u_worldWidth == 0.) ? u_resolution.x : givenBoxSize.x,
  (u_worldHeight == 0.) ? u_resolution.y : givenBoxSize.y
  );
  float responsiveRatio = v_responsiveBoxGivenSize.x / v_responsiveBoxGivenSize.y;
  vec2 responsiveBoxSize = getBoxSize(responsiveRatio, v_responsiveBoxGivenSize).xy;
  vec2 responsiveBoxScale = u_resolution.xy / responsiveBoxSize;

  #ifdef ADD_HELPERS
  v_responsiveHelperBox = uv;
  v_responsiveHelperBox *= responsiveBoxScale;
  v_responsiveHelperBox += boxOrigin * (responsiveBoxScale - 1.);
  #endif

  v_responsiveUV = uv;
  v_responsiveUV *= responsiveBoxScale;
  v_responsiveUV += boxOrigin * (responsiveBoxScale - 1.);
  v_responsiveUV += graphicOffset;
  v_responsiveUV /= u_scale;
  v_responsiveUV.x *= responsiveRatio;
  v_responsiveUV = graphicRotation * v_responsiveUV;
  v_responsiveUV.x /= responsiveRatio;

  // ===================================================

  float patternBoxRatio = givenBoxSize.x / givenBoxSize.y;
  vec2 patternBoxGivenSize = vec2(
  (u_worldWidth == 0.) ? u_resolution.x : givenBoxSize.x,
  (u_worldHeight == 0.) ? u_resolution.y : givenBoxSize.y
  );
  patternBoxRatio = patternBoxGivenSize.x / patternBoxGivenSize.y;

  vec3 boxSizeData = getBoxSize(patternBoxRatio, patternBoxGivenSize);
  v_patternBoxSize = boxSizeData.xy;
  float patternBoxNoFitBoxWidth = boxSizeData.z;
  vec2 patternBoxScale = u_resolution.xy / v_patternBoxSize;

  v_patternUV = uv;
  v_patternUV += graphicOffset / patternBoxScale;
  v_patternUV += boxOrigin;
  v_patternUV -= boxOrigin / patternBoxScale;
  v_patternUV *= u_resolution.xy;
  v_patternUV /= u_pixelRatio;
  if (u_fit > 0.) {
    v_patternUV *= (patternBoxNoFitBoxWidth / v_patternBoxSize.x);
  }
  v_patternUV /= u_scale;
  v_patternUV = graphicRotation * v_patternUV;
  v_patternUV += boxOrigin / patternBoxScale;
  v_patternUV -= boxOrigin;
  // x100 is a default multiplier between vertex and fragmant shaders
  // we use it to avoid UV presision issues
  v_patternUV *= .01;

  // ===================================================

  vec2 imageBoxSize;
  if (u_fit == 1.) { // contain
    imageBoxSize.x = min(u_resolution.x / u_imageAspectRatio, u_resolution.y) * u_imageAspectRatio;
  } else if (u_fit == 2.) { // cover
    imageBoxSize.x = max(u_resolution.x / u_imageAspectRatio, u_resolution.y) * u_imageAspectRatio;
  } else {
    imageBoxSize.x = min(10.0, 10.0 / u_imageAspectRatio * u_imageAspectRatio);
  }
  imageBoxSize.y = imageBoxSize.x / u_imageAspectRatio;
  vec2 imageBoxScale = u_resolution.xy / imageBoxSize;

  v_imageUV = uv;
  v_imageUV *= imageBoxScale;
  v_imageUV += boxOrigin * (imageBoxScale - 1.);
  v_imageUV += graphicOffset;
  v_imageUV /= u_scale;
  v_imageUV.x *= u_imageAspectRatio;
  v_imageUV = graphicRotation * v_imageUV;
  v_imageUV.x /= u_imageAspectRatio;

  v_imageUV += .5;
  v_imageUV.y = 1. - v_imageUV.y;
}`;var Pw=1920*1080*4,xf=class{parentElement;canvasElement;gl;program=null;uniformLocations={};fragmentShader;rafId=null;lastRenderTime=0;currentFrame=0;speed=0;currentSpeed=0;providedUniforms;mipmaps=[];hasBeenDisposed=!1;resolutionChanged=!0;textures=new Map;minPixelRatio;maxPixelCount;isSafari=_6();uniformCache={};textureUnitMap=new Map;ownerDocument;constructor(t,r,o,a,n=0,i=0,s=2,l=Pw,u=[]){if(t?.nodeType===1)this.parentElement=t;else throw new Error("Paper Shaders: parent element must be an HTMLElement");if(this.ownerDocument=t.ownerDocument,!this.ownerDocument.querySelector("style[data-paper-shader]")){let f=this.ownerDocument.createElement("style");f.innerHTML=S6,f.setAttribute("data-paper-shader",""),this.ownerDocument.head.prepend(f)}let c=this.ownerDocument.createElement("canvas");this.canvasElement=c,this.parentElement.prepend(c),this.fragmentShader=r,this.providedUniforms=o,this.mipmaps=u,this.currentFrame=i,this.minPixelRatio=s,this.maxPixelCount=l;let m=c.getContext("webgl2",{antialias:!1,depth:!1,stencil:!1,...a});if(!m)throw new Error("Paper Shaders: WebGL is not supported in this browser");this.gl=m,this.gl.pixelStorei(this.gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!0),this.initProgram(),this.setupPositionAttribute(),this.setupUniforms(),this.setUniformValues(this.providedUniforms),this.setupResizeObserver(),visualViewport?.addEventListener("resize",this.handleVisualViewportChange),this.setupIntersectionObserver(),this.setSpeed(n),this.parentElement.setAttribute("data-paper-shader",""),this.parentElement.paperShaderMount=this,this.ownerDocument.addEventListener("visibilitychange",this.handleDocumentVisibilityChange)}initProgram=()=>{let t=x6(this.gl,Cw,this.fragmentShader);t&&(this.program=t,this.gl.useProgram(t))};setupPositionAttribute=()=>{let t=this.gl.getAttribLocation(this.program,"a_position"),r=this.gl.createBuffer();this.gl.bindBuffer(this.gl.ARRAY_BUFFER,r);let o=[-1,-1,1,-1,-1,1,-1,1,1,-1,1,1];this.gl.bufferData(this.gl.ARRAY_BUFFER,new Float32Array(o),this.gl.STATIC_DRAW),this.gl.enableVertexAttribArray(t),this.gl.vertexAttribPointer(t,2,this.gl.FLOAT,!1,0,0)};setupUniforms=()=>{let t={u_time:this.gl.getUniformLocation(this.program,"u_time"),u_pixelRatio:this.gl.getUniformLocation(this.program,"u_pixelRatio"),u_resolution:this.gl.getUniformLocation(this.program,"u_resolution")};Object.entries(this.providedUniforms).forEach(([r,o])=>{if(t[r]=this.gl.getUniformLocation(this.program,r),o instanceof HTMLImageElement){let a=`${r}AspectRatio`;t[a]=this.gl.getUniformLocation(this.program,a)}}),this.uniformLocations=t};renderScale=1;parentWidth=0;parentHeight=0;parentDevicePixelWidth=0;parentDevicePixelHeight=0;devicePixelsSupported=!1;intersectionObserver=null;isInViewport=!0;resizeObserver=null;setupResizeObserver=()=>{this.resizeObserver=new ResizeObserver(([t])=>{if(t?.borderBoxSize[0]){let r=t.devicePixelContentBoxSize?.[0];r!==void 0&&(this.devicePixelsSupported=!0,this.parentDevicePixelWidth=r.inlineSize,this.parentDevicePixelHeight=r.blockSize),this.parentWidth=t.borderBoxSize[0].inlineSize,this.parentHeight=t.borderBoxSize[0].blockSize}this.handleResize()}),this.resizeObserver.observe(this.canvasElement)};setupIntersectionObserver=()=>{let t=this.ownerDocument.defaultView;t?.IntersectionObserver&&(this.intersectionObserver=new t.IntersectionObserver(([r])=>{this.isInViewport=r?.isIntersecting??!0,this.updateCurrentSpeed()}),this.intersectionObserver.observe(this.parentElement))};handleVisualViewportChange=()=>{this.resizeObserver?.disconnect(),this.setupResizeObserver()};handleResize=()=>{let t=0,r=0,o=Math.max(1,window.devicePixelRatio),a=visualViewport?.scale??1;if(this.devicePixelsSupported){let c=Math.max(1,this.minPixelRatio/o);t=this.parentDevicePixelWidth*c*a,r=this.parentDevicePixelHeight*c*a}else{let c=Math.max(o,this.minPixelRatio)*a;if(this.isSafari){let m=w6(this.ownerDocument);c*=Math.max(1,m)}t=Math.round(this.parentWidth)*c,r=Math.round(this.parentHeight)*c}let n=Math.sqrt(this.maxPixelCount)/Math.sqrt(t*r),i=Math.min(1,n),s=Math.round(t*i),l=Math.round(r*i),u=s/Math.round(this.parentWidth);(this.canvasElement.width!==s||this.canvasElement.height!==l||this.renderScale!==u)&&(this.renderScale=u,this.canvasElement.width=s,this.canvasElement.height=l,this.resolutionChanged=!0,this.gl.viewport(0,0,this.gl.canvas.width,this.gl.canvas.height),this.render(performance.now()))};render=t=>{if(this.hasBeenDisposed)return;if(this.program===null){console.warn("Tried to render before program or gl was initialized");return}let r=t-this.lastRenderTime;this.lastRenderTime=t,this.currentSpeed!==0&&(this.currentFrame+=r*this.currentSpeed),this.gl.clear(this.gl.COLOR_BUFFER_BIT),this.gl.uniform1f(this.uniformLocations.u_time,this.currentFrame*.001),this.resolutionChanged&&(this.gl.uniform2f(this.uniformLocations.u_resolution,this.gl.canvas.width,this.gl.canvas.height),this.gl.uniform1f(this.uniformLocations.u_pixelRatio,this.renderScale),this.resolutionChanged=!1),this.gl.drawArrays(this.gl.TRIANGLES,0,6),this.currentSpeed!==0?this.requestRender():this.rafId=null};requestRender=()=>{this.rafId!==null&&cancelAnimationFrame(this.rafId),this.rafId=requestAnimationFrame(this.render)};setTextureUniform=(t,r)=>{if(!r.complete||r.naturalWidth===0)throw new Error(`Paper Shaders: image for uniform ${t} must be fully loaded`);let{texture:o,textureUnit:a}=this.createTexture(t);this.gl.texImage2D(this.gl.TEXTURE_2D,0,this.gl.RGBA,this.gl.RGBA,this.gl.UNSIGNED_BYTE,r),this.mipmaps.includes(t)&&(this.gl.generateMipmap(this.gl.TEXTURE_2D),this.gl.texParameteri(this.gl.TEXTURE_2D,this.gl.TEXTURE_MIN_FILTER,this.gl.LINEAR_MIPMAP_LINEAR));let n=this.gl.getError();if(n!==this.gl.NO_ERROR||o===null){console.error("Paper Shaders: WebGL error when uploading texture:",n);return}this.textures.set(t,o);let i=this.uniformLocations[t];if(i){this.gl.uniform1i(i,a);let s=`${t}AspectRatio`,l=this.uniformLocations[s];if(l){let u=r.naturalWidth/r.naturalHeight;this.gl.uniform1f(l,u)}}};createTexture=t=>{let r=this.textures.get(t);r&&this.gl.deleteTexture(r),this.textureUnitMap.has(t)||this.textureUnitMap.set(t,this.textureUnitMap.size);let o=this.textureUnitMap.get(t);this.gl.activeTexture(this.gl.TEXTURE0+o);let a=this.gl.createTexture();return this.gl.bindTexture(this.gl.TEXTURE_2D,a),this.gl.texParameteri(this.gl.TEXTURE_2D,this.gl.TEXTURE_WRAP_S,this.gl.CLAMP_TO_EDGE),this.gl.texParameteri(this.gl.TEXTURE_2D,this.gl.TEXTURE_WRAP_T,this.gl.CLAMP_TO_EDGE),this.gl.texParameteri(this.gl.TEXTURE_2D,this.gl.TEXTURE_MIN_FILTER,this.gl.LINEAR),this.gl.texParameteri(this.gl.TEXTURE_2D,this.gl.TEXTURE_MAG_FILTER,this.gl.LINEAR),{texture:a,textureUnit:o}};areUniformValuesEqual=(t,r)=>t===r?!0:Array.isArray(t)&&Array.isArray(r)&&t.length===r.length?t.every((o,a)=>this.areUniformValuesEqual(o,r[a])):!1;setUniformValues=t=>{Object.entries(t).forEach(([r,o])=>{let a=o;if(o instanceof HTMLImageElement&&(a=`${o.src.slice(0,200)}|${o.naturalWidth}x${o.naturalHeight}`),this.areUniformValuesEqual(this.uniformCache[r],a))return;this.uniformCache[r]=a;let n=this.uniformLocations[r];if(!n){console.warn(`Uniform location for ${r} not found`);return}if(o instanceof HTMLImageElement)this.setTextureUniform(r,o);else if(Array.isArray(o)){let i=null,s=null;if(o[0]!==void 0&&Array.isArray(o[0])){let l=o[0].length;if(o.every(u=>u.length===l))i=o.flat(),s=l;else{console.warn(`All child arrays must be the same length for ${r}`);return}}else i=o,s=i.length;switch(s){case 2:this.gl.uniform2fv(n,i);break;case 3:this.gl.uniform3fv(n,i);break;case 4:this.gl.uniform4fv(n,i);break;case 9:this.gl.uniformMatrix3fv(n,!1,i);break;case 16:this.gl.uniformMatrix4fv(n,!1,i);break;default:console.warn(`Unsupported uniform array length: ${s}`)}}else typeof o=="number"?this.gl.uniform1f(n,o):typeof o=="boolean"?this.gl.uniform1i(n,o?1:0):console.warn(`Unsupported uniform type for ${r}: ${typeof o}`)})};getCurrentFrame=()=>this.currentFrame;setFrame=t=>{this.currentFrame=t,this.lastRenderTime=performance.now(),this.renderUnlessAnimating()};setSpeed=(t=1)=>{this.speed=t,this.updateCurrentSpeed()};updateCurrentSpeed=()=>{this.setCurrentSpeed(this.ownerDocument.hidden||!this.isInViewport?0:this.speed)};setCurrentSpeed=t=>{this.currentSpeed=t,this.rafId===null&&t!==0&&(this.lastRenderTime=performance.now(),this.rafId=requestAnimationFrame(this.render)),this.rafId!==null&&t===0&&(cancelAnimationFrame(this.rafId),this.rafId=null)};setMaxPixelCount=(t=Pw)=>{this.maxPixelCount=t,this.handleResize()};setMinPixelRatio=(t=2)=>{this.minPixelRatio=t,this.handleResize()};setUniforms=t=>{this.setUniformValues(t),this.providedUniforms={...this.providedUniforms,...t},this.renderUnlessAnimating()};renderUnlessAnimating=()=>{this.rafId===null&&this.render(performance.now())};handleDocumentVisibilityChange=()=>{this.updateCurrentSpeed()};dispose=()=>{this.hasBeenDisposed=!0,this.rafId!==null&&(cancelAnimationFrame(this.rafId),this.rafId=null),this.gl&&this.program&&(this.textures.forEach(t=>{this.gl.deleteTexture(t)}),this.textures.clear(),this.gl.deleteProgram(this.program),this.program=null,this.gl.bindBuffer(this.gl.ARRAY_BUFFER,null),this.gl.bindBuffer(this.gl.ELEMENT_ARRAY_BUFFER,null),this.gl.bindRenderbuffer(this.gl.RENDERBUFFER,null),this.gl.bindFramebuffer(this.gl.FRAMEBUFFER,null),this.gl.getError()),this.gl.getExtension("WEBGL_lose_context")?.loseContext(),this.resizeObserver&&(this.resizeObserver.disconnect(),this.resizeObserver=null),this.intersectionObserver&&(this.intersectionObserver.disconnect(),this.intersectionObserver=null),visualViewport?.removeEventListener("resize",this.handleVisualViewportChange),this.ownerDocument.removeEventListener("visibilitychange",this.handleDocumentVisibilityChange),this.uniformLocations={},this.canvasElement.remove(),delete this.parentElement.paperShaderMount}};function Aw(e,t,r){let o=e.createShader(t);return o?(e.shaderSource(o,r),e.compileShader(o),e.getShaderParameter(o,e.COMPILE_STATUS)?o:(console.error("An error occurred compiling the shaders: "+e.getShaderInfoLog(o)),e.deleteShader(o),null)):null}function x6(e,t,r){let o=e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT),a=o?o.precision:null;a&&a<23&&(t=t.replace(/precision\s+(lowp|mediump)\s+float;/g,"precision highp float;"),r=r.replace(/precision\s+(lowp|mediump)\s+float/g,"precision highp float").replace(/\b(uniform|varying|attribute)\s+(lowp|mediump)\s+(\w+)/g,"$1 highp $3"));let n=Aw(e,e.VERTEX_SHADER,t),i=Aw(e,e.FRAGMENT_SHADER,r);if(!n||!i)return null;let s=e.createProgram();return s?(e.attachShader(s,n),e.attachShader(s,i),e.linkProgram(s),e.getProgramParameter(s,e.LINK_STATUS)?(e.detachShader(s,n),e.detachShader(s,i),e.deleteShader(n),e.deleteShader(i),s):(console.error("Unable to initialize the shader program: "+e.getProgramInfoLog(s)),e.deleteProgram(s),e.deleteShader(n),e.deleteShader(i),null)):null}var S6=`@layer paper-shaders {
  :where([data-paper-shader]) {
    isolation: isolate;
    position: relative;

    & > canvas {
      contain: strict;
      display: block;
      position: absolute;
      inset: 0;
      z-index: -1;
      width: 100%;
      height: 100%;
      border-radius: inherit;
      corner-shape: inherit;
    }
  }
}`;function _6(){let e=navigator.userAgent.toLowerCase();return e.includes("safari")&&!e.includes("chrome")&&!e.includes("android")}function w6(e){let t=visualViewport?.scale??1,r=visualViewport?.width??window.innerWidth,o=window.innerWidth-e.documentElement.clientWidth,a=t*r+o,n=outerWidth/a,i=Math.round(100*n);return i%5===0?i/100:i===33?1/3:i===67?2/3:i===133?4/3:n}var B={fit:"contain",scale:1,rotation:0,offsetX:0,offsetY:0,originX:.5,originY:.5,worldWidth:0,worldHeight:0},ae={fit:"none",scale:1,rotation:0,offsetX:0,offsetY:0,originX:.5,originY:.5,worldWidth:0,worldHeight:0},Q={none:0,contain:1,cover:2};var ie=`
#define TWO_PI 6.28318530718
#define PI 3.14159265358979323846
`,He=`
vec2 rotate(vec2 uv, float th) {
  return mat2(cos(th), sin(th), -sin(th), cos(th)) * uv;
}
`,es=`
  float hash11(float p) {
    p = fract(p * 0.3183099) + 0.1;
    p *= p + 19.19;
    return fract(p * p);
  }
`,jt=`
  float hash21(vec2 p) {
    p = fract(p * vec2(0.3183099, 0.3678794)) + 0.1;
    p += dot(p, p + 19.19);
    return fract(p.x * p.y);
  }
`,Ew=`
  vec2 hash22(vec2 p) {
    p = fract(p * vec2(0.3183099, 0.3678794)) + 0.1;
    p += dot(p, p.yx + 19.19);
    return fract(vec2(p.x * p.y, p.x + p.y));
  }
`,Ia=`
  float randomR(vec2 p) {
    vec2 uv = floor(p) / 100. + .5;
    return texture(u_noiseTexture, fract(uv)).r;
  }
`,Pu=`
  vec2 randomGB(vec2 p) {
    vec2 uv = floor(p) / 100. + .5;
    return texture(u_noiseTexture, fract(uv)).gb;
  }
`,ct=`
  color += 1. / 256. * (fract(sin(dot(.014 * gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453123) - .5);
`,Mr=`
vec3 permute(vec3 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }
float snoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439,
    -0.577350269189626, 0.024390243902439);
  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1;
  i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod(i, 289.0);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0))
    + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy),
      dot(x12.zw, x12.zw)), 0.0);
  m = m * m;
  m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}
`;var Au={maxColorCount:10},P1=`#version 300 es
precision mediump float;

uniform float u_time;

uniform vec4 u_colors[${Au.maxColorCount}];
uniform float u_colorsCount;

uniform float u_distortion;
uniform float u_swirl;
uniform float u_grainMixer;
uniform float u_grainOverlay;

in vec2 v_objectUV;
out vec4 fragColor;

${ie}
${He}
${jt}

float valueNoise(vec2 st) {
  vec2 i = floor(st);
  vec2 f = fract(st);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  vec2 u = f * f * (3.0 - 2.0 * f);
  float x1 = mix(a, b, u.x);
  float x2 = mix(c, d, u.x);
  return mix(x1, x2, u.y);
}

float noise(vec2 n, vec2 seedOffset) {
  return valueNoise(n + seedOffset);
}

vec2 getPosition(int i, float t) {
  float a = float(i) * .37;
  float b = .6 + fract(float(i) / 3.) * .9;
  float c = .8 + fract(float(i + 1) / 4.);

  float x = sin(t * b + a);
  float y = cos(t * c + a * 1.5);

  return .5 + .5 * vec2(x, y);
}

void main() {
  vec2 uv = v_objectUV;
  uv += .5;
  vec2 grainUV = uv * 1000.;

  float mixerGrain = 0.;
  if (u_grainMixer > 0.) {
    mixerGrain = .4 * u_grainMixer * (noise(grainUV, vec2(0.)) - .5);
  }

  const float firstFrameOffset = 41.5;
  float t = .5 * (u_time + firstFrameOffset);

  float radius = smoothstep(0., 1., length(uv - .5));
  float center = 1. - radius;
  for (float i = 1.; i <= 2.; i++) {
    uv.x += u_distortion * center / i * sin(t + i * .4 * smoothstep(.0, 1., uv.y)) * cos(.2 * t + i * 2.4 * smoothstep(.0, 1., uv.y));
    uv.y += u_distortion * center / i * cos(t + i * 2. * smoothstep(.0, 1., uv.x));
  }

  vec2 uvRotated = uv;
  uvRotated -= vec2(.5);
  float angle = 3. * u_swirl * radius;
  uvRotated = rotate(uvRotated, -angle);
  uvRotated += vec2(.5);

  vec3 color = vec3(0.);
  float opacity = 0.;
  float totalWeight = 0.;

  for (int i = 0; i < ${Au.maxColorCount}; i++) {
    if (i >= int(u_colorsCount)) break;

    vec2 pos = getPosition(i, t) + mixerGrain;
    vec3 colorFraction = u_colors[i].rgb * u_colors[i].a;
    float opacityFraction = u_colors[i].a;

    float dist = length(uvRotated - pos);

    dist = pow(dist, 3.5);
    float weight = 1. / (dist + 1e-3);
    color += colorFraction * weight;
    opacity += opacityFraction * weight;
    totalWeight += weight;
  }

  color /= max(1e-4, totalWeight);
  opacity /= max(1e-4, totalWeight);

  if (u_grainOverlay > 0.) {
    float grainOverlay = valueNoise(rotate(grainUV, 1.) + vec2(3.));
    grainOverlay = mix(grainOverlay, valueNoise(rotate(grainUV, 2.) + vec2(-1.)), .5);
    grainOverlay = pow(grainOverlay, 1.3);

    float grainOverlayV = grainOverlay * 2. - 1.;
    vec3 grainOverlayColor = vec3(step(0., grainOverlayV));
    float grainOverlayStrength = (u_grainOverlay <= 1. ? u_grainOverlay : sqrt(u_grainOverlay)) * abs(grainOverlayV);
    grainOverlayStrength = pow(grainOverlayStrength, .8);
    color = mix(color, grainOverlayColor, min(1., .35 * grainOverlayStrength));

    opacity += .5 * grainOverlayStrength;
  }
  opacity = clamp(opacity, 0., 1.);

  fragColor = vec4(color, opacity);
}
`;var sl={maxColorCount:10,maxNoiseIterations:8},A1=`#version 300 es
precision mediump float;

uniform float u_time;

uniform sampler2D u_noiseTexture;

uniform vec4 u_colorBack;
uniform vec4 u_colors[${sl.maxColorCount}];
uniform float u_colorsCount;

uniform float u_thickness;
uniform float u_radius;
uniform float u_innerShape;
uniform float u_noiseScale;
uniform float u_noiseIterations;

in vec2 v_objectUV;

out vec4 fragColor;

${ie}
${Ia}
float valueNoise(vec2 st) {
  vec2 i = floor(st);
  vec2 f = fract(st);
  float a = randomR(i);
  float b = randomR(i + vec2(1.0, 0.0));
  float c = randomR(i + vec2(0.0, 1.0));
  float d = randomR(i + vec2(1.0, 1.0));
  vec2 u = f * f * (3.0 - 2.0 * f);
  float x1 = mix(a, b, u.x);
  float x2 = mix(c, d, u.x);
  return mix(x1, x2, u.y);
}
vec2 fbm(vec2 n0, vec2 n1) {
  vec2 total = vec2(0.0);
  float amplitude = .4;
  for (int i = 0; i < ${sl.maxNoiseIterations}; i++) {
    if (i >= int(u_noiseIterations)) break;
    total.x += valueNoise(n0) * amplitude;
    total.y += valueNoise(n1) * amplitude;
    n0 *= 1.99;
    n1 *= 1.99;
    amplitude *= 0.65;
  }
  return total;
}

float getNoise(vec2 uv, vec2 pUv, float t) {
  vec2 pUvLeft = pUv + .03 * t;
  float period = max(abs(u_noiseScale * TWO_PI), 1e-6);
  vec2 pUvRight = vec2(fract(pUv.x / period) * period, pUv.y) + .03 * t;
  vec2 noise = fbm(pUvLeft, pUvRight);
  return mix(noise.y, noise.x, smoothstep(-.25, .25, uv.x));
}

float getRingShape(vec2 uv) {
  float radius = u_radius;
  float thickness = u_thickness;

  float distance = length(uv);
  float ringValue = 1. - smoothstep(radius, radius + thickness, distance);
  ringValue *= smoothstep(radius - pow(u_innerShape, 3.) * thickness, radius, distance);

  return ringValue;
}

void main() {
  vec2 shape_uv = v_objectUV;

  float t = u_time;

  float cycleDuration = 3.;
  float period2 = 2.0 * cycleDuration;
  float localTime1 = fract((0.1 * t + cycleDuration) / period2) * period2;
  float localTime2 = fract((0.1 * t) / period2) * period2;
  float timeBlend = .5 + .5 * sin(.1 * t * PI / cycleDuration - .5 * PI);

  float atg = atan(shape_uv.y, shape_uv.x) + .001;
  float l = length(shape_uv);
  float radialOffset = .5 * l - inversesqrt(max(1e-4, l));
  vec2 polar_uv1 = vec2(atg, localTime1 - radialOffset) * u_noiseScale;
  vec2 polar_uv2 = vec2(atg, localTime2 - radialOffset) * u_noiseScale;
  
  float noise1 = getNoise(shape_uv, polar_uv1, t);
  float noise2 = getNoise(shape_uv, polar_uv2, t);

  float noise = mix(noise1, noise2, timeBlend);

  shape_uv *= (.8 + 1.2 * noise);

  float ringShape = getRingShape(shape_uv);

  float mixer = ringShape * ringShape * (u_colorsCount - 1.);
  int idxLast = int(u_colorsCount) - 1;
  vec4 gradient = u_colors[idxLast];
  gradient.rgb *= gradient.a;
  for (int i = ${sl.maxColorCount} - 2; i >= 0; i--) {
    float localT = clamp(mixer - float(idxLast - i - 1), 0., 1.);
    vec4 c = u_colors[i];
    c.rgb *= c.a;
    gradient = mix(gradient, c, localT);
  }

  vec3 color = gradient.rgb * ringShape;
  float opacity = gradient.a * ringShape;

  vec3 bgColor = u_colorBack.rgb * u_colorBack.a;
  color = color + bgColor * (1. - opacity);
  opacity = opacity + u_colorBack.a * (1. - opacity);

  ${ct}

  fragColor = vec4(color, opacity);
}
`;var E1=`#version 300 es
precision mediump float;

uniform float u_time;

uniform vec4 u_colorFront;
uniform vec4 u_colorMid;
uniform vec4 u_colorBack;
uniform float u_brightness;
uniform float u_contrast;

in vec2 v_patternUV;

out vec4 fragColor;

${He}

float neuroShape(vec2 uv, float t) {
  vec2 sine_acc = vec2(0.);
  vec2 res = vec2(0.);
  float scale = 8.;

  for (int j = 0; j < 15; j++) {
    uv = rotate(uv, 1.);
    sine_acc = rotate(sine_acc, 1.);
    vec2 layer = uv * scale + float(j) + sine_acc - t;
    sine_acc += sin(layer);
    res += (.5 + .5 * cos(layer)) / scale;
    scale *= (1.2);
  }
  return res.x + res.y;
}

void main() {
  vec2 shape_uv = v_patternUV;
  shape_uv *= .13;

  float t = .5 * u_time;

  float noise = neuroShape(shape_uv, t);

  noise = (1. + u_brightness) * noise * noise;
  noise = pow(noise, .7 + 6. * u_contrast);
  noise = min(1.4, noise);

  float blend = smoothstep(0.7, 1.4, noise);

  vec4 frontC = u_colorFront;
  frontC.rgb *= frontC.a;
  vec4 midC = u_colorMid;
  midC.rgb *= midC.a;
  vec4 blendFront = mix(midC, frontC, blend);

  float safeNoise = max(noise, 0.0);
  vec3 color = blendFront.rgb * safeNoise;
  float opacity = clamp(blendFront.a * safeNoise, 0., 1.);

  vec3 bgColor = u_colorBack.rgb * u_colorBack.a;
  color = color + bgColor * (1. - opacity);
  opacity = opacity + u_colorBack.a * (1. - opacity);

  ${ct}

  fragColor = vec4(color, opacity);
}
`;var Eu={maxColorCount:10},R1=`#version 300 es
precision mediump float;

uniform float u_time;

uniform sampler2D u_noiseTexture;

uniform vec4 u_colorBack;
uniform vec4 u_colors[${Eu.maxColorCount}];
uniform float u_colorsCount;
uniform float u_stepsPerColor;
uniform float u_size;
uniform float u_sizeRange;
uniform float u_spreading;

in vec2 v_patternUV;

out vec4 fragColor;

${ie}
${He}
${Ia}
${Pu}


vec3 voronoiShape(vec2 uv, float time) {
  vec2 i_uv = floor(uv);
  vec2 f_uv = fract(uv);

  float spreading = .25 * u_spreading;

  float minDist = 1.;
  vec2 randomizer = vec2(0.);
  for (int y = -1; y <= 1; y++) {
    for (int x = -1; x <= 1; x++) {
      vec2 tileOffset = vec2(float(x), float(y));
      vec2 rand = randomGB(i_uv + tileOffset);
      vec2 cellCenter = vec2(.5 + 1e-4);
      cellCenter += spreading * cos(time + TWO_PI * rand);
      cellCenter -= .5;
      cellCenter = rotate(cellCenter, randomR(vec2(rand.x, rand.y)) + .1 * time);
      cellCenter += .5;
      float dist = length(tileOffset + cellCenter - f_uv);
      if (dist < minDist) {
        minDist = dist;
        randomizer = rand;
      }
    }
  }

  return vec3(minDist, randomizer);
}

void main() {

  vec2 shape_uv = v_patternUV;
  shape_uv *= 1.5;

  const float firstFrameOffset = -10.;
  float t = u_time + firstFrameOffset;

  vec3 voronoi = voronoiShape(shape_uv, t) + 1e-4;

  float radius = .25 * u_size - .5 * u_sizeRange * voronoi[2];
  float dist = voronoi[0];
  float edgeWidth = fwidth(dist);
  float dots = 1. - smoothstep(radius - edgeWidth, radius + edgeWidth, dist);

  float shape = voronoi[1];

  float mixer = (shape - .5 / u_colorsCount) * u_colorsCount;
  float steps = max(1., u_stepsPerColor);

  vec4 gradient = u_colors[0];
  gradient.rgb *= gradient.a;
  for (int i = 1; i < ${Eu.maxColorCount}; i++) {
    if (i >= int(u_colorsCount)) break;
    float localT = clamp(mixer - float(i - 1), 0.0, 1.0);
    localT = round(localT * steps) / steps;
    vec4 c = u_colors[i];
    c.rgb *= c.a;
    gradient = mix(gradient, c, localT);
  }

  if ((mixer < 0.) || (mixer > (u_colorsCount - 1.))) {
    float localT = mixer + 1.;
    if (mixer > (u_colorsCount - 1.)) {
      localT = mixer - (u_colorsCount - 1.);
    }
    localT = round(localT * steps) / steps;
    vec4 cFst = u_colors[0];
    cFst.rgb *= cFst.a;
    vec4 cLast = u_colors[int(u_colorsCount - 1.)];
    cLast.rgb *= cLast.a;
    gradient = mix(cLast, cFst, localT);
  }

  vec3 color = gradient.rgb * dots;
  float opacity = gradient.a * dots;

  vec3 bgColor = u_colorBack.rgb * u_colorBack.a;
  color = color + bgColor * (1. - opacity);
  opacity = opacity + u_colorBack.a * (1. - opacity);

  fragColor = vec4(color, opacity);
}
`;var D1=`#version 300 es
precision mediump float;

uniform vec4 u_colorBack;
uniform vec4 u_colorFill;
uniform vec4 u_colorStroke;
uniform float u_dotSize;
uniform float u_gapX;
uniform float u_gapY;
uniform float u_strokeWidth;
uniform float u_sizeRange;
uniform float u_opacityRange;
uniform float u_shape;

in vec2 v_patternUV;

out vec4 fragColor;

${ie}
${Mr}

float polygon(vec2 p, float N, float rot) {
  float a = atan(p.x, p.y) + rot;
  float r = TWO_PI / float(N);

  return cos(floor(.5 + a / r) * r - a) * length(p);
}

void main() {

  // x100 is a default multiplier between vertex and fragmant shaders
  // we use it to avoid UV presision issues
  vec2 shape_uv = 100. * v_patternUV;

  vec2 gap = max(abs(vec2(u_gapX, u_gapY)), vec2(1e-6));
  vec2 grid = fract(shape_uv / gap) + 1e-4;
  vec2 grid_idx = floor(shape_uv / gap);
  float sizeRandomizer = .5 + .8 * snoise(2. * vec2(grid_idx.x * 100., grid_idx.y));
  float opacity_randomizer = .5 + .7 * snoise(2. * vec2(grid_idx.y, grid_idx.x));

  vec2 center = vec2(0.5) - 1e-3;
  vec2 p = (grid - center) * vec2(u_gapX, u_gapY);

  float baseSize = u_dotSize * (1. - sizeRandomizer * u_sizeRange);
  float strokeWidth = u_strokeWidth * (1. - sizeRandomizer * u_sizeRange);

  float dist;
  if (u_shape < 0.5) {
    // Circle
    dist = length(p);
  } else if (u_shape < 1.5) {
    // Diamond
    strokeWidth *= 1.5;
    dist = polygon(1.5 * p, 4., .25 * PI);
  } else if (u_shape < 2.5) {
    // Square
    dist = polygon(1.03 * p, 4., 1e-3);
  } else {
    // Triangle
    strokeWidth *= 1.5;
    p = p * 2. - 1.;
    p *= .9;
    p.y = 1. - p.y;
    p.y -= .75 * baseSize;
    dist = polygon(p, 3., 1e-3);
  }

  float edgeWidth = fwidth(dist);
  float shapeOuter = 1. - smoothstep(baseSize - edgeWidth, baseSize + edgeWidth, dist - strokeWidth);
  float shapeInner = 1. - smoothstep(baseSize - edgeWidth, baseSize + edgeWidth, dist);
  float stroke = shapeOuter - shapeInner;

  float dotOpacity = clamp(1. - opacity_randomizer * u_opacityRange, 0., 1.);
  stroke *= dotOpacity;
  shapeInner *= dotOpacity;

  stroke *= u_colorStroke.a;
  shapeInner *= u_colorFill.a;

  vec3 color = vec3(0.);
  color += stroke * u_colorStroke.rgb;
  color += shapeInner * u_colorFill.rgb;
  color += (1. - shapeInner - stroke) * u_colorBack.rgb * u_colorBack.a;

  float opacity = 0.;
  opacity += stroke;
  opacity += shapeInner;
  opacity += (1. - opacity) * u_colorBack.a;

  fragColor = vec4(color, opacity);
}
`,Sf={circle:0,diamond:1,square:2,triangle:3};var Ru={maxColorCount:10},k1=`#version 300 es
precision mediump float;

uniform float u_time;

uniform vec4 u_colors[${Ru.maxColorCount}];
uniform float u_colorsCount;
uniform float u_stepsPerColor;
uniform float u_softness;

in vec2 v_patternUV;

out vec4 fragColor;

${Mr}

float getNoise(vec2 uv, float t) {
  float noise = .5 * snoise(uv - vec2(0., .3 * t));
  noise += .5 * snoise(2. * uv + vec2(0., .32 * t));

  return noise;
}

float steppedSmooth(float m, float steps, float softness) {
  float stepT = floor(m * steps) / steps;
  float f = m * steps - floor(m * steps);
  float fw = steps * fwidth(m);
  float s = clamp(softness, 0., .5);
  float smoothed = smoothstep(.5 - s, min(1., .5 + s + fw), f);
  smoothed = mix(smoothed, f, clamp(2. * softness - 1., 0., 1.));
  return stepT + smoothed / steps;
}

void main() {
  vec2 shape_uv = v_patternUV;
  shape_uv *= .1;

  float t = .2 * u_time;

  float shape = .5 + .5 * getNoise(shape_uv, t);

  float mixer = (shape - .5 / u_colorsCount) * u_colorsCount;

  float steps = max(1., u_stepsPerColor);

  vec4 gradient = u_colors[0];
  gradient.rgb *= gradient.a;
  for (int i = 1; i < ${Ru.maxColorCount}; i++) {
    if (i >= int(u_colorsCount)) break;

    float localM = clamp(mixer - float(i - 1), 0., 1.);
    localM = steppedSmooth(localM, steps, u_softness);

    vec4 c = u_colors[i];
    c.rgb *= c.a;
    gradient = mix(gradient, c, localM);
  }

  if ((mixer < 0.) || (mixer > (u_colorsCount - 1.))) {
    float localM = mixer + 1.;
    if (mixer > (u_colorsCount - 1.)) {
      localM = mixer - (u_colorsCount - 1.);
    }
    localM = steppedSmooth(localM, steps, u_softness);
    vec4 cFst = u_colors[0];
    cFst.rgb *= cFst.a;
    vec4 cLast = u_colors[int(u_colorsCount - 1.)];
    cLast.rgb *= cLast.a;
    gradient = mix(cLast, cFst, localM);
  }

  vec3 color = gradient.rgb;
  float opacity = gradient.a;

  ${ct}

  fragColor = vec4(color, opacity);
}
`;var ll={maxColorCount:8,maxBallsCount:20},T1=`#version 300 es
precision mediump float;

uniform float u_time;

uniform sampler2D u_noiseTexture;

uniform vec4 u_colorBack;
uniform vec4 u_colors[${ll.maxColorCount}];
uniform float u_colorsCount;
uniform float u_size;
uniform float u_count;

in vec2 v_objectUV;

out vec4 fragColor;

${ie}
${Ia}
float noise(float x) {
  float i = floor(x);
  float f = fract(x);
  float u = f * f * (3.0 - 2.0 * f);
  vec2 p0 = vec2(i, 0.0);
  vec2 p1 = vec2(i + 1.0, 0.0);
  return mix(randomR(p0), randomR(p1), u);
}

float getBallShape(vec2 uv, vec2 c, float p) {
  float s = .5 * length(uv - c);
  s = 1. - clamp(s, 0., 1.);
  s = pow(s, p);
  return s;
}

void main() {
  vec2 shape_uv = v_objectUV;

  shape_uv += .5;

  const float firstFrameOffset = 2503.4;
  float t = .2 * (u_time + firstFrameOffset);

  vec3 totalColor = vec3(0.);
  float totalShape = 0.;
  float totalOpacity = 0.;

  for (int i = 0; i < ${ll.maxBallsCount}; i++) {
    if (i >= int(ceil(u_count))) break;

    float idxFract = float(i) / float(${ll.maxBallsCount});
    float angle = TWO_PI * idxFract;

    float speed = 1. - .2 * idxFract;
    float noiseX = noise(angle * 10. + float(i) + t * speed);
    float noiseY = noise(angle * 20. + float(i) - t * speed);

    vec2 pos = vec2(.5) + 1e-4 + .9 * (vec2(noiseX, noiseY) - .5);

    int safeIndex = i % int(u_colorsCount + 0.5);
    vec4 ballColor = u_colors[safeIndex];
    ballColor.rgb *= ballColor.a;

    float sizeFrac = 1.;
    if (float(i) > floor(u_count - 1.)) {
      sizeFrac *= fract(u_count);
    }

    float shape = getBallShape(shape_uv, pos, 45. - 30. * u_size * sizeFrac);
    shape *= pow(u_size, .2);
    shape = smoothstep(0., 1., shape);

    totalColor += ballColor.rgb * shape;
    totalShape += shape;
    totalOpacity += ballColor.a * shape;
  }

  totalColor /= max(totalShape, 1e-4);
  totalOpacity /= max(totalShape, 1e-4);

  float edge_width = fwidth(totalShape);
  float finalShape = smoothstep(.4, .4 + edge_width, totalShape);

  vec3 color = totalColor * finalShape;
  float opacity = totalOpacity * finalShape;

  vec3 bgColor = u_colorBack.rgb * u_colorBack.a;
  color = color + bgColor * (1. - opacity);
  opacity = opacity + u_colorBack.a * (1. - opacity);

  ${ct}

  fragColor = vec4(color, opacity);
}
`;var M1=`#version 300 es
precision mediump float;

uniform float u_time;

uniform vec4 u_colorFront;
uniform vec4 u_colorBack;
uniform float u_proportion;
uniform float u_softness;
uniform float u_octaveCount;
uniform float u_persistence;
uniform float u_lacunarity;

in vec2 v_patternUV;

out vec4 fragColor;

${ie}
${es}
${jt}

float hash31(vec3 p) {
  p = fract(p * 0.3183099) + 0.1;
  p += dot(p, p.yzx + 19.19);
  return fract(p.x * (p.y + p.z));
}

vec3 gradientPredefined(float hash) {
  int idx = int(hash * 12.0) % 12;

  if (idx == 0) return vec3(1, 1, 0);
  if (idx == 1) return vec3(-1, 1, 0);
  if (idx == 2) return vec3(1, -1, 0);
  if (idx == 3) return vec3(-1, -1, 0);
  if (idx == 4) return vec3(1, 0, 1);
  if (idx == 5) return vec3(-1, 0, 1);
  if (idx == 6) return vec3(1, 0, -1);
  if (idx == 7) return vec3(-1, 0, -1);
  if (idx == 8) return vec3(0, 1, 1);
  if (idx == 9) return vec3(0, -1, 1);
  if (idx == 10) return vec3(0, 1, -1);
  return vec3(0, -1, -1);// idx == 11
}

float interpolateSafe(float v000, float v001, float v010, float v011,
float v100, float v101, float v110, float v111, vec3 t) {
  t = clamp(t, 0.0, 1.0);

  float v00 = mix(v000, v100, t.x);
  float v01 = mix(v001, v101, t.x);
  float v10 = mix(v010, v110, t.x);
  float v11 = mix(v011, v111, t.x);

  float v0 = mix(v00, v10, t.y);
  float v1 = mix(v01, v11, t.y);

  return mix(v0, v1, t.z);
}

vec3 fade(vec3 t) {
  return t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
}

float perlinNoise(vec3 position, float seed) {
  position += vec3(seed * 127.1, seed * 311.7, seed * 74.7);

  vec3 i = floor(position);
  vec3 f = fract(position);
  float h000 = hash31(i);
  float h001 = hash31(i + vec3(0, 0, 1));
  float h010 = hash31(i + vec3(0, 1, 0));
  float h011 = hash31(i + vec3(0, 1, 1));
  float h100 = hash31(i + vec3(1, 0, 0));
  float h101 = hash31(i + vec3(1, 0, 1));
  float h110 = hash31(i + vec3(1, 1, 0));
  float h111 = hash31(i + vec3(1, 1, 1));
  vec3 g000 = gradientPredefined(h000);
  vec3 g001 = gradientPredefined(h001);
  vec3 g010 = gradientPredefined(h010);
  vec3 g011 = gradientPredefined(h011);
  vec3 g100 = gradientPredefined(h100);
  vec3 g101 = gradientPredefined(h101);
  vec3 g110 = gradientPredefined(h110);
  vec3 g111 = gradientPredefined(h111);
  float v000 = dot(g000, f - vec3(0, 0, 0));
  float v001 = dot(g001, f - vec3(0, 0, 1));
  float v010 = dot(g010, f - vec3(0, 1, 0));
  float v011 = dot(g011, f - vec3(0, 1, 1));
  float v100 = dot(g100, f - vec3(1, 0, 0));
  float v101 = dot(g101, f - vec3(1, 0, 1));
  float v110 = dot(g110, f - vec3(1, 1, 0));
  float v111 = dot(g111, f - vec3(1, 1, 1));

  vec3 u = fade(f);
  return interpolateSafe(v000, v001, v010, v011, v100, v101, v110, v111, u);
}

float p_noise(vec3 position, int octaveCount, float persistence, float lacunarity) {
  float value = 0.0;
  float amplitude = 1.0;
  float frequency = 10.0;
  octaveCount = clamp(octaveCount, 1, 8);

  for (int i = 0; i < octaveCount; i++) {
    float seed = float(i) * 0.7319;
    value += perlinNoise(position * frequency, seed) * amplitude;
    amplitude *= persistence;
    frequency *= lacunarity;
  }
  return value;
}

float get_max_amp(float persistence, float octaveCount) {
  persistence = clamp(persistence * 0.999, 0.0, 0.999);
  octaveCount = clamp(octaveCount, 1.0, 8.0);

  return (1.0 - pow(persistence, octaveCount)) / max(1e-4, (1.0 - persistence));
}

void main() {
  vec2 uv = v_patternUV;
  uv *= .5;

  float t = .2 * u_time;

  vec3 p = vec3(uv, t);

  float octCount = floor(u_octaveCount);
  float noise = p_noise(p, int(octCount), u_persistence, u_lacunarity);

  float max_amp = get_max_amp(u_persistence, octCount);
  float noise_normalized = clamp((noise + max_amp) / max(1e-4, (2. * max_amp)) + (u_proportion - .5), 0.0, 1.0);
  float sharpness = max(u_softness, 0.);
  float smooth_w = 0.5 * max(fwidth(noise_normalized), 0.001);
  float res = smoothstep(
  .5 - .5 * sharpness - smooth_w,
  .5 + .5 * sharpness + smooth_w,
  noise_normalized
  );

  vec3 fgColor = u_colorFront.rgb * u_colorFront.a;
  float fgOpacity = u_colorFront.a;
  vec3 bgColor = u_colorBack.rgb * u_colorBack.a;
  float bgOpacity = u_colorBack.a;

  vec3 color = fgColor * res;
  float opacity = fgOpacity * res;

  color += bgColor * (1. - opacity);
  opacity += bgOpacity * (1. - opacity);

  ${ct}

  fragColor = vec4(color, opacity);
}
`;var Du={maxColorCount:5},O1=`#version 300 es
precision mediump float;

uniform float u_time;

uniform float u_scale;

uniform sampler2D u_noiseTexture;

uniform vec4 u_colors[${Du.maxColorCount}];
uniform float u_colorsCount;

uniform float u_stepsPerColor;
uniform vec4 u_colorGlow;
uniform vec4 u_colorGap;
uniform float u_distortion;
uniform float u_gap;
uniform float u_glow;

in vec2 v_patternUV;

out vec4 fragColor;

${ie}
${Pu}

vec4 voronoi(vec2 x, float t) {
  vec2 ip = floor(x);
  vec2 fp = fract(x);

  vec2 mg, mr;
  float md = 8.;
  float rand = 0.;

  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 g = vec2(float(i), float(j));
      vec2 o = randomGB(ip + g);
      float raw_hash = o.x;
      o = .5 + u_distortion * sin(t + TWO_PI * o);
      vec2 r = g + o - fp;
      float d = dot(r, r);

      if (d < md) {
        md = d;
        mr = r;
        mg = g;
        rand = raw_hash;
      }
    }
  }

  md = 8.;
  for (int j = -2; j <= 2; j++) {
    for (int i = -2; i <= 2; i++) {
      vec2 g = mg + vec2(float(i), float(j));
      vec2 o = randomGB(ip + g);
      o = .5 + u_distortion * sin(t + TWO_PI * o);
      vec2 r = g + o - fp;
      if (dot(mr - r, mr - r) > .00001) {
        md = min(md, dot(.5 * (mr + r), normalize(r - mr)));
      }
    }
  }

  return vec4(md, mr, rand);
}

void main() {
  vec2 shape_uv = v_patternUV;
  shape_uv *= 1.25;

  float t = u_time;

  vec4 voronoiRes = voronoi(shape_uv, t);

  float shape = clamp(voronoiRes.w, 0., 1.);
  float mixer = (shape - .5 / u_colorsCount) * u_colorsCount;
  float steps = max(1., u_stepsPerColor);

  vec4 gradient = u_colors[0];
  gradient.rgb *= gradient.a;
  for (int i = 1; i < ${Du.maxColorCount}; i++) {
    if (i >= int(u_colorsCount)) break;
    float localT = clamp(mixer - float(i - 1), 0.0, 1.0);
    localT = round(localT * steps) / steps;
    vec4 c = u_colors[i];
    c.rgb *= c.a;
    gradient = mix(gradient, c, localT);
  }

  if ((mixer < 0.) || (mixer > (u_colorsCount - 1.))) {
    float localT = mixer + 1.;
    if (mixer > (u_colorsCount - 1.)) {
      localT = mixer - (u_colorsCount - 1.);
    }
    localT = round(localT * steps) / steps;
    vec4 cFst = u_colors[0];
    cFst.rgb *= cFst.a;
    vec4 cLast = u_colors[int(u_colorsCount - 1.)];
    cLast.rgb *= cLast.a;
    gradient = mix(cLast, cFst, localT);
  }

  vec3 cellColor = gradient.rgb;
  float cellOpacity = gradient.a;

  float glows = length(voronoiRes.yz * u_glow);
  glows = pow(glows, 1.5);

  vec3 color = mix(cellColor, u_colorGlow.rgb * u_colorGlow.a, u_colorGlow.a * glows);
  float opacity = cellOpacity + u_colorGlow.a * glows;

  float edge = voronoiRes.x;
  float smoothEdge = .02 / (2. * u_scale) * (1. + .5 * u_gap);
  edge = smoothstep(u_gap - smoothEdge, u_gap + smoothEdge, edge);

  color = mix(u_colorGap.rgb * u_colorGap.a, color, edge);
  opacity = mix(u_colorGap.a, opacity, edge);

  fragColor = vec4(color, opacity);
}
`;var z1=`#version 300 es
precision mediump float;

uniform vec4 u_colorFront;
uniform vec4 u_colorBack;
uniform float u_shape;
uniform float u_frequency;
uniform float u_amplitude;
uniform float u_spacing;
uniform float u_proportion;
uniform float u_softness;

in vec2 v_patternUV;

out vec4 fragColor;

${ie}

void main() {
  vec2 shape_uv = v_patternUV;
  shape_uv *= 4.;

  float wave = .5 * cos(shape_uv.x * u_frequency * TWO_PI);
  float zigzag = 2. * abs(fract(shape_uv.x * u_frequency) - .5);
  float irregular = sin(shape_uv.x * .25 * u_frequency * TWO_PI) * cos(shape_uv.x * u_frequency * TWO_PI);
  float irregular2 = .75 * (sin(shape_uv.x * u_frequency * TWO_PI) + .5 * cos(shape_uv.x * .5 * u_frequency * TWO_PI));

  float offset = mix(zigzag, wave, smoothstep(0., 1., u_shape));
  offset = mix(offset, irregular, smoothstep(1., 2., u_shape));
  offset = mix(offset, irregular2, smoothstep(2., 3., u_shape));
  offset *= 2. * u_amplitude;

  float spacing = (.001 + u_spacing);
  float shape = .5 + .5 * sin((shape_uv.y + offset) * PI / spacing);

  float aa = .0001 + fwidth(shape);
  float dc = 1. - clamp(u_proportion, 0., 1.);
  float e0 = dc - u_softness - aa;
  float e1 = dc + u_softness + aa;
  float res = smoothstep(min(e0, e1), max(e0, e1), shape);

  vec3 fgColor = u_colorFront.rgb * u_colorFront.a;
  float fgOpacity = u_colorFront.a;
  vec3 bgColor = u_colorBack.rgb * u_colorBack.a;
  float bgOpacity = u_colorBack.a;

  vec3 color = fgColor * res;
  float opacity = fgOpacity * res;

  color += bgColor * (1. - opacity);
  opacity += bgOpacity * (1. - opacity);

  fragColor = vec4(color, opacity);
}
`;var ku={maxColorCount:10},B1=`#version 300 es
precision mediump float;

uniform float u_time;

uniform sampler2D u_noiseTexture;

uniform vec4 u_colors[${ku.maxColorCount}];
uniform float u_colorsCount;
uniform float u_proportion;
uniform float u_softness;
uniform float u_shape;
uniform float u_shapeScale;
uniform float u_distortion;
uniform float u_swirl;
uniform float u_swirlIterations;

in vec2 v_patternUV;

out vec4 fragColor;

${ie}
${He}
float randomG(vec2 p) {
  vec2 uv = floor(p) / 100. + .5;
  return texture(u_noiseTexture, fract(uv)).g;
}
float valueNoise(vec2 st) {
  vec2 i = floor(st);
  vec2 f = fract(st);
  float a = randomG(i);
  float b = randomG(i + vec2(1.0, 0.0));
  float c = randomG(i + vec2(0.0, 1.0));
  float d = randomG(i + vec2(1.0, 1.0));
  vec2 u = f * f * (3.0 - 2.0 * f);
  float x1 = mix(a, b, u.x);
  float x2 = mix(c, d, u.x);
  return mix(x1, x2, u.y);
}


void main() {
  vec2 uv = v_patternUV;
  uv *= .5;

  const float firstFrameOffset = 118.;
  float t = 0.0625 * (u_time + firstFrameOffset);

  float n1 = valueNoise(uv * 1. + t);
  float n2 = valueNoise(uv * 2. - t);
  float angle = n1 * TWO_PI;
  uv.x += 4. * u_distortion * n2 * cos(angle);
  uv.y += 4. * u_distortion * n2 * sin(angle);

  float swirl = u_swirl;
  for (int i = 1; i <= 20; i++) {
    if (i >= int(u_swirlIterations)) break;
    float iFloat = float(i);
    uv.x += swirl / iFloat * cos(t + iFloat * 1.5 * uv.y);
    uv.y += swirl / iFloat * cos(t + iFloat * 1. * uv.x);
  }

  float proportion = u_proportion;

  float shape = 0.;
  if (u_shape < .5) {
    vec2 checksShape_uv = uv * (.5 + 3.5 * u_shapeScale);
    shape = .5 + .5 * sin(checksShape_uv.x) * cos(checksShape_uv.y);
    shape += .48 * sign(proportion - .5) * pow(abs(proportion - .5), .5);
  } else if (u_shape < 1.5) {
    vec2 stripesShape_uv = uv * (2. * u_shapeScale);
    float f = fract(stripesShape_uv.y);
    shape = smoothstep(.0, .55, f) * (1.0 - smoothstep(.45, 1., f));
    shape += .48 * sign(proportion - .5) * pow(abs(proportion - .5), .5);
  } else {
    float shapeScaling = 5. * (1. - u_shapeScale);
    float e0 = 0.45 - shapeScaling;
    float e1 = 0.55 + shapeScaling;
    shape = smoothstep(min(e0, e1), max(e0, e1), 1.0 - uv.y + 0.3 * (proportion - 0.5));
  }

  float mixer = shape * (u_colorsCount - 1.);
  vec4 gradient = u_colors[0];
  gradient.rgb *= gradient.a;
  float aa = fwidth(shape);
  for (int i = 1; i < ${ku.maxColorCount}; i++) {
    if (i >= int(u_colorsCount)) break;
    float m = clamp(mixer - float(i - 1), 0.0, 1.0);

    float localMixerStart = floor(m);
    float softness = .5 * u_softness + fwidth(m);
    float smoothed = smoothstep(max(0., .5 - softness - aa), min(1., .5 + softness + aa), m - localMixerStart);
    float stepped = localMixerStart + smoothed;

    m = mix(stepped, m, u_softness);

    vec4 c = u_colors[i];
    c.rgb *= c.a;
    gradient = mix(gradient, c, m);
  }

  vec3 color = gradient.rgb;
  float opacity = gradient.a;

  ${ct}

  fragColor = vec4(color, opacity);
}
`,_f={checks:0,stripes:1,edge:2};var Tu={maxColorCount:5},U1=`#version 300 es
precision mediump float;

uniform float u_time;

uniform sampler2D u_noiseTexture;

uniform vec4 u_colorBack;
uniform vec4 u_colorBloom;
uniform vec4 u_colors[${Tu.maxColorCount}];
uniform float u_colorsCount;

uniform float u_density;
uniform float u_spotty;
uniform float u_midSize;
uniform float u_midIntensity;
uniform float u_intensity;
uniform float u_bloom;

in vec2 v_objectUV;

out vec4 fragColor;

${ie}
${He}
${Ia}
float valueNoise(vec2 st) {
  vec2 i = floor(st);
  vec2 f = fract(st);
  float a = randomR(i);
  float b = randomR(i + vec2(1.0, 0.0));
  float c = randomR(i + vec2(0.0, 1.0));
  float d = randomR(i + vec2(1.0, 1.0));
  vec2 u = f * f * (3.0 - 2.0 * f);
  float x1 = mix(a, b, u.x);
  float x2 = mix(c, d, u.x);
  return mix(x1, x2, u.y);
}

${es}

float raysShape(vec2 uv, float r, float freq, float intensity) {
  float a = atan(uv.y, uv.x);
  vec2 left = vec2(a * freq, r);
  vec2 right = vec2(fract(a / TWO_PI) * TWO_PI * freq, r);
  float n_left = pow(valueNoise(left), intensity);
  float n_right = pow(valueNoise(right), intensity);
  float shape = mix(n_right, n_left, smoothstep(-.15, .15, uv.x));
  return shape;
}

void main() {
  vec2 shape_uv = v_objectUV;

  float t = .2 * u_time;

  float radius = length(shape_uv);
  float spots = 6.5 * abs(u_spotty);

  float intensity = u_intensity <= 1. ? 4. - 3. * u_intensity : 1. / u_intensity;

  float midSize = 10. * abs(u_midSize);
  float ms_lo = 0.02 * midSize;
  float ms_hi = max(midSize, 1e-6);
  float middleShape = pow(u_midIntensity, 0.3) * (1. - smoothstep(ms_lo, ms_hi, 3.0 * radius));
  middleShape = pow(middleShape, 5.0);

  vec3 accumColor = vec3(0.0);
  float accumAlpha = 0.0;

  for (int i = 0; i < ${Tu.maxColorCount}; i++) {
    if (i >= int(u_colorsCount)) break;

    vec2 rotatedUV = rotate(shape_uv, float(i) + 1.0);

    float r1 = radius * (1.0 + 0.4 * float(i)) - 3.0 * t;
    float r2 = 0.5 * radius * (1.0 + spots) - 2.0 * t;
    float density = 6. * u_density + step(.5, u_density) * pow(4.5 * (u_density - .5), 4.);
    float f = mix(1.0, 3.0 + 0.5 * float(i), hash11(float(i) * 15.)) * density;

    float ray = raysShape(rotatedUV, r1, 5.0 * f, intensity);
    ray *= raysShape(rotatedUV, r2, 4.0 * f, intensity);
    ray += (1. + 4. * ray) * middleShape;
    ray = clamp(ray, 0.0, 1.0);

    float srcAlpha = u_colors[i].a * ray;
    vec3 srcColor = u_colors[i].rgb * srcAlpha;

    vec3 alphaBlendColor = accumColor + (1.0 - accumAlpha) * srcColor;
    float alphaBlendAlpha = accumAlpha + (1.0 - accumAlpha) * srcAlpha;

    vec3 addBlendColor = accumColor + srcColor;
    float addBlendAlpha = accumAlpha + srcAlpha;

    accumColor = mix(alphaBlendColor, addBlendColor, u_bloom);
    accumAlpha = mix(alphaBlendAlpha, addBlendAlpha, u_bloom);
  }

  float overlayAlpha = u_colorBloom.a;
  vec3 overlayColor = u_colorBloom.rgb * overlayAlpha;

  vec3 colorWithOverlay = accumColor + accumAlpha * overlayColor;
  accumColor = mix(accumColor, colorWithOverlay, u_bloom);

  vec3 bgColor = u_colorBack.rgb * u_colorBack.a;

  vec3 color = accumColor + (1. - accumAlpha) * bgColor;
  float opacity = accumAlpha + (1. - accumAlpha) * u_colorBack.a;
  color = clamp(color, 0., 1.);
  opacity = clamp(opacity, 0., 1.);

  ${ct}

  fragColor = vec4(color, opacity);
}
`;var V1=`#version 300 es
precision mediump float;

uniform float u_time;

uniform vec4 u_colorBack;
uniform vec4 u_colorFront;
uniform float u_density;
uniform float u_distortion;
uniform float u_strokeWidth;
uniform float u_strokeCap;
uniform float u_strokeTaper;
uniform float u_noise;
uniform float u_noiseFrequency;
uniform float u_softness;

in vec2 v_patternUV;

out vec4 fragColor;

${ie}
${Mr}

void main() {
  vec2 uv = 2. * v_patternUV;

  float t = u_time;
  float r = max(length(uv), 1e-6);
  float density = clamp(u_density, 0., 1.);
  float l = pow(r, density);
  float angle = atan(uv.y, uv.x) - t;
  float angleNormalised = angle / TWO_PI;

  if (u_noise > 0.) {
    angleNormalised += .125 * u_noise * snoise(16. * pow(u_noiseFrequency, 3.) * uv);
  }

  float offset = l + angleNormalised;
  offset -= u_distortion * (sin(4. * l - .5 * t) * cos(PI + l + .5 * t));
  float stripe = fract(offset);

  float shape = 2. * abs(stripe - .5);

  vec2 uvDx = dFdx(uv);
  vec2 uvDy = dFdy(uv);
  float rGrad = max(r, 1e-3);
  vec2 angleGrad = vec2(uv.x * uvDx.y - uv.y * uvDx.x, uv.x * uvDy.y - uv.y * uvDy.x) / rGrad / rGrad / TWO_PI;
  float smoothOffset = offset - angle / TWO_PI;
  vec2 offsetGrad = vec2(dFdx(smoothOffset), dFdy(smoothOffset)) + angleGrad;
  float fw = length(offsetGrad);
  float pixelSize = fw;
  float softness = u_softness;

  float cap = sqrt(sqrt(density)) * clamp(u_strokeCap, 0., 1.);
  if (cap > 0.) {
    float capDensity = max(density, 1e-3);
    float radialGrad = capDensity * l / r;
    float widthFix = radialGrad / length(vec2(radialGrad, 1. / (TWO_PI * r)));
    widthFix = mix(1., widthFix, sqrt(cap));
    float strokeDist = .5 * (1. - shape) * widthFix;
    float halfWidth = .5 * clamp(u_strokeWidth, 0., 1.);
    float capU = (1. - cap) * halfWidth;
    float capAngle = t - TWO_PI * (capU - u_distortion * sin(4. * capU - .5 * t) * cos(PI + capU + .5 * t));
    vec2 capCenter = pow(capU, 1. / capDensity) * vec2(cos(capAngle), sin(capAngle));
    float capDist = length(uv - capCenter) * max(capDensity * pow(.5, capDensity - 1.), 1.);
    float blend = max(cap * halfWidth, 1e-4);
    capDist += (1. - cap) * halfWidth;
    float h = clamp(.5 + .5 * (capDist - strokeDist) / blend, 0., 1.);
    float dist = mix(capDist, strokeDist, h) - blend * h * (1. - h);
    float capShape = 1. - 2. * dist;
    float distPixel = length(vec2(dFdx(dist), dFdy(dist)));
    float grow = step(shape, capShape);
    pixelSize = mix(pixelSize, mix(distPixel, fw * widthFix, step(1., h)), grow);
    vec2 capGrad = vec2(dFdx(capDist), dFdy(capDist));
    vec2 strokeGrad = widthFix * offsetGrad;
    float side = clamp(4. * sin(TWO_PI * stripe), -1., 1.);
    float blended = length(mix(capGrad, sign(side) * strokeGrad, h));
    float crossing = length(vec2((1. - h) * length(capGrad), h * length(strokeGrad)));
    softness *= mix(crossing, blended, abs(side) * (1. - smoothstep(.1, .5, u_softness))) / max(fw, 1e-5);
    shape = max(shape, capShape);
  }

  float minWidth = min(pixelSize, .5);
  float baseWidth = clamp(u_strokeWidth, minWidth, 1. - minWidth);
  float taper = clamp(u_strokeTaper, -1., 1.);
  float taperFactor = 1. - max(taper, 0.) * l - max(-taper, 0.) * (1. - l);
  float taperCut = .5 * minWidth / max(baseWidth, 1e-5);
  float taperPixel = max(fwidth(taperFactor), 1e-5);
  float taperSoftness = abs(taper) * u_softness;
  float taperEnd = clamp((taperFactor - taperCut + .5 * taperPixel) / (taperPixel + taperSoftness), 0., 1.);
  taperEnd = mix(taperEnd, taperEnd * taperEnd * (3. - 2. * taperEnd), taperSoftness / (taperSoftness + taperPixel));
  float strokeWidth = min(max(baseWidth * taperFactor, minWidth), 1.);
  float width = 1. - strokeWidth;

  float edge = clamp((shape - width + pixelSize + softness) / (2. * (pixelSize + softness)), 0., 1.);
  float res = mix(edge, edge * edge * (3. - 2. * edge), softness / (softness + pixelSize));
  res *= taperEnd;
  res = mix(res, 1., clamp(1. - width / max(pixelSize, 1e-4), 0., 1.));
  res = mix(res, clamp(u_strokeWidth, 0., 1.) * clamp(taperFactor, 0., 1.), smoothstep(.3, .7, fw));

  vec3 fgColor = u_colorFront.rgb * u_colorFront.a;
  float fgOpacity = u_colorFront.a;
  vec3 bgColor = u_colorBack.rgb * u_colorBack.a;
  float bgOpacity = u_colorBack.a;

  vec3 color = fgColor * res;
  float opacity = fgOpacity * res;

  vec3 colorLinear = pow(u_colorFront.rgb, vec3(2.2)) * opacity + pow(u_colorBack.rgb, vec3(2.2)) * bgOpacity * (1. - opacity);

  color += bgColor * (1. - opacity);
  opacity += bgOpacity * (1. - opacity);

  colorLinear = pow(colorLinear / max(opacity, 1e-4), vec3(1. / 2.2)) * opacity;
  color = mix(color, colorLinear, pixelSize / (pixelSize + softness));

  ${ct}

  fragColor = vec4(color, opacity);
}
`;var Mu={maxColorCount:10},N1=`#version 300 es
precision mediump float;

uniform float u_time;

uniform vec4 u_colorBack;
uniform vec4 u_colors[${Mu.maxColorCount}];
uniform float u_colorsCount;
uniform float u_bandCount;
uniform float u_twist;
uniform float u_center;
uniform float u_proportion;
uniform float u_softness;
uniform float u_noise;
uniform float u_noiseFrequency;

in vec2 v_objectUV;

out vec4 fragColor;

${ie}
${Mr}
${He}

void main() {
  vec2 shape_uv = v_objectUV;

  float l = length(shape_uv);
  l = max(1e-4, l);

  float t = u_time;

  float angle = ceil(u_bandCount) * atan(shape_uv.y, shape_uv.x) + t;
  float angle_norm = angle / TWO_PI;

  float twist = 3. * max(u_twist, 0.);
  float twistPow = min(pow(l, -twist), 1e4);
  float offset = twistPow + angle_norm;
  float offsetAA = fwidth(twistPow) + min(fwidth(angle_norm), fwidth(fract(angle_norm + .5)));

  float shape = fract(offset);
  shape = 1. - abs(2. * shape - 1.);
  if (u_noise > 0.) {
    shape += u_noise * snoise(15. * pow(u_noiseFrequency, 2.) * shape_uv);
  }

  float midPow = pow(l, twist);
  float mid = smoothstep(.2, .2 + max(.8 * u_center, fwidth(midPow)), midPow);
  shape = mix(0., shape, mid);
  shape = max(shape, 0.);
  float shapeAA = max(2. * offsetAA * mid, fwidth(shape));

  float proportion = clamp(u_proportion, 0., 1.);
  float exponent = mix(.25, 1., proportion * 2.);
  exponent = mix(exponent, 10., max(0., proportion * 2. - 1.));
  float lift = clamp(-u_proportion, 0., 1.);
  float shapeScale = (1. - lift) * clamp(2. - u_proportion, 0., 1.);
  float aa = clamp(u_colorsCount * exponent * pow(max(shape, 1e-3), exponent - 1.) * shapeAA * shapeScale, 1e-4, 1.);
  shape = lift + shapeScale * pow(shape, exponent);

  float mixer = shape * u_colorsCount;
  vec4 gradient = u_colors[0];
  gradient.rgb *= gradient.a;

  float outerShape = 0.;
  for (int i = 1; i < ${Mu.maxColorCount+1}; i++) {
    if (i > int(u_colorsCount)) break;

    float m = clamp(mixer - float(i - 1), 0., 1.);
    m = smoothstep(.5 - .5 * u_softness - aa, .5 + .5 * u_softness + aa, m);

    if (i == 1) {
      outerShape = m;
    }

    vec4 c = u_colors[i - 1];
    c.rgb *= c.a;
    gradient = mix(gradient, c, m);
  }

  float midAA = .1 * fwidth(twistPow);
  float outerMid = smoothstep(.2, .2 + midAA, midPow);
  outerShape = mix(0., outerShape, outerMid);

  vec3 color = gradient.rgb * outerShape;
  float opacity = gradient.a * outerShape;

  vec3 bgColor = u_colorBack.rgb * u_colorBack.a;
  color = color + bgColor * (1.0 - opacity);
  opacity = opacity + u_colorBack.a * (1.0 - opacity);

  ${ct}

  fragColor = vec4(color, opacity);
}
`;var I1=`#version 300 es
precision mediump float;

uniform float u_time;

uniform vec2 u_resolution;
uniform float u_pixelRatio;
uniform float u_originX;
uniform float u_originY;
uniform float u_worldWidth;
uniform float u_worldHeight;
uniform float u_fit;
uniform float u_scale;
uniform float u_rotation;
uniform float u_offsetX;
uniform float u_offsetY;

uniform float u_pxSize;
uniform vec4 u_colorBack;
uniform vec4 u_colorFront;
uniform float u_shape;
uniform float u_type;

out vec4 fragColor;

${Mr}
${ie}
${es}
${jt}

float getSimplexNoise(vec2 uv, float t) {
  float noise = .5 * snoise(uv - vec2(0., .3 * t));
  noise += .5 * snoise(2. * uv + vec2(0., .32 * t));

  return noise;
}

const int bayer2x2[4] = int[4](0, 2, 3, 1);
const int bayer4x4[16] = int[16](
0, 8, 2, 10,
12, 4, 14, 6,
3, 11, 1, 9,
15, 7, 13, 5
);

const int bayer8x8[64] = int[64](
0, 32, 8, 40, 2, 34, 10, 42,
48, 16, 56, 24, 50, 18, 58, 26,
12, 44, 4, 36, 14, 46, 6, 38,
60, 28, 52, 20, 62, 30, 54, 22,
3, 35, 11, 43, 1, 33, 9, 41,
51, 19, 59, 27, 49, 17, 57, 25,
15, 47, 7, 39, 13, 45, 5, 37,
63, 31, 55, 23, 61, 29, 53, 21
);

float getBayerValue(vec2 uv, int size) {
  ivec2 pos = ivec2(fract(uv / float(size)) * float(size));
  int index = pos.y * size + pos.x;

  if (size == 2) {
    return float(bayer2x2[index]) / 4.0;
  } else if (size == 4) {
    return float(bayer4x4[index]) / 16.0;
  } else if (size == 8) {
    return float(bayer8x8[index]) / 64.0;
  }
  return 0.0;
}


void main() {
  float t = .5 * u_time;

  float pxSize = u_pxSize * u_pixelRatio;
  vec2 pxSizeUV = gl_FragCoord.xy - .5 * u_resolution;
  pxSizeUV /= pxSize;
  vec2 canvasPixelizedUV = (floor(pxSizeUV) + .5) * pxSize;
  vec2 normalizedUV = canvasPixelizedUV / u_resolution;

  vec2 ditheringNoiseUV = canvasPixelizedUV;
  vec2 shapeUV = normalizedUV;

  vec2 boxOrigin = vec2(.5 - u_originX, u_originY - .5);
  vec2 givenBoxSize = vec2(u_worldWidth, u_worldHeight);
  givenBoxSize = max(givenBoxSize, vec2(1.)) * u_pixelRatio;
  float r = u_rotation * PI / 180.;
  mat2 graphicRotation = mat2(cos(r), sin(r), -sin(r), cos(r));
  vec2 graphicOffset = vec2(-u_offsetX, u_offsetY);

  float patternBoxRatio = givenBoxSize.x / givenBoxSize.y;
  vec2 boxSize = vec2(
  (u_worldWidth == 0.) ? u_resolution.x : givenBoxSize.x,
  (u_worldHeight == 0.) ? u_resolution.y : givenBoxSize.y
  );
  
  if (u_shape > 3.5) {
    vec2 objectBoxSize = vec2(0.);
    // fit = none
    objectBoxSize.x = min(boxSize.x, boxSize.y);
    if (u_fit == 1.) { // fit = contain
      objectBoxSize.x = min(u_resolution.x, u_resolution.y);
    } else if (u_fit == 2.) { // fit = cover
      objectBoxSize.x = max(u_resolution.x, u_resolution.y);
    }
    objectBoxSize.y = objectBoxSize.x;
    vec2 objectWorldScale = u_resolution.xy / objectBoxSize;

    shapeUV *= objectWorldScale;
    shapeUV += boxOrigin * (objectWorldScale - 1.);
    shapeUV += vec2(-u_offsetX, u_offsetY);
    shapeUV /= u_scale;
    shapeUV = graphicRotation * shapeUV;
  } else {
    vec2 patternBoxSize = vec2(0.);
    // fit = none
    patternBoxSize.x = patternBoxRatio * min(boxSize.x / patternBoxRatio, boxSize.y);
    float patternWorldNoFitBoxWidth = patternBoxSize.x;
    if (u_fit == 1.) { // fit = contain
      patternBoxSize.x = patternBoxRatio * min(u_resolution.x / patternBoxRatio, u_resolution.y);
    } else if (u_fit == 2.) { // fit = cover
      patternBoxSize.x = patternBoxRatio * max(u_resolution.x / patternBoxRatio, u_resolution.y);
    }
    patternBoxSize.y = patternBoxSize.x / patternBoxRatio;
    vec2 patternWorldScale = u_resolution.xy / patternBoxSize;

    shapeUV += vec2(-u_offsetX, u_offsetY) / patternWorldScale;
    shapeUV += boxOrigin;
    shapeUV -= boxOrigin / patternWorldScale;
    shapeUV *= u_resolution.xy;
    shapeUV /= u_pixelRatio;
    if (u_fit > 0.) {
      shapeUV *= (patternWorldNoFitBoxWidth / patternBoxSize.x);
    }
    shapeUV /= u_scale;
    shapeUV = graphicRotation * shapeUV;
    shapeUV += boxOrigin / patternWorldScale;
    shapeUV -= boxOrigin;
    shapeUV += .5;
  }

  float shape = 0.;
  if (u_shape < 1.5) {
    // Simplex noise
    shapeUV *= .001;

    shape = 0.5 + 0.5 * getSimplexNoise(shapeUV, t);
    shape = smoothstep(0.3, 0.9, shape);

  } else if (u_shape < 2.5) {
    // Warp
    shapeUV *= .003;

    for (float i = 1.0; i < 6.0; i++) {
      shapeUV.x += 0.6 / i * cos(i * 2.5 * shapeUV.y + t);
      shapeUV.y += 0.6 / i * cos(i * 1.5 * shapeUV.x + t);
    }

    shape = .15 / max(0.001, abs(sin(t - shapeUV.y - shapeUV.x)));
    shape = smoothstep(0.02, 1., shape);

  } else if (u_shape < 3.5) {
    // Dots
    shapeUV *= .05;

    float stripeIdx = floor(2. * shapeUV.x / TWO_PI);
    float rand = hash11(stripeIdx * 10.);
    rand = sign(rand - .5) * pow(.1 + abs(rand), .4);
    shape = sin(shapeUV.x) * cos(shapeUV.y - 5. * rand * t);
    shape = pow(abs(shape), 6.);

  } else if (u_shape < 4.5) {
    // Sine wave
    shapeUV *= 4.;

    float wave = cos(.5 * shapeUV.x - 2. * t) * sin(1.5 * shapeUV.x + t) * (.75 + .25 * cos(3. * t));
    shape = 1. - smoothstep(-1., 1., shapeUV.y + wave);

  } else if (u_shape < 5.5) {
    // Ripple

    float dist = length(shapeUV);
    float waves = sin(pow(dist, 1.7) * 7. - 3. * t) * .5 + .5;
    shape = waves;

  } else if (u_shape < 6.5) {
    // Swirl

    float l = length(shapeUV);
    float angle = 6. * atan(shapeUV.y, shapeUV.x) + 4. * t;
    float twist = 1.2;
    float offset = 1. / pow(max(l, 1e-6), twist) + angle / TWO_PI;
    float mid = smoothstep(0., 1., pow(l, twist));
    shape = mix(0., fract(offset), mid);

  } else {
    // Sphere
    shapeUV *= 2.;

    float d = 1. - pow(length(shapeUV), 2.);
    vec3 pos = vec3(shapeUV, sqrt(max(0., d)));
    vec3 lightPos = normalize(vec3(cos(1.5 * t), .8, sin(1.25 * t)));
    shape = .5 + .5 * dot(lightPos, pos);
    shape *= step(0., d);
  }


  int type = int(floor(u_type));
  float dithering = 0.0;

  switch (type) {
    case 1: {
      dithering = step(hash21(ditheringNoiseUV), shape);
    } break;
    case 2:
    dithering = getBayerValue(pxSizeUV, 2);
    break;
    case 3:
    dithering = getBayerValue(pxSizeUV, 4);
    break;
    default :
    dithering = getBayerValue(pxSizeUV, 8);
    break;
  }

  dithering -= .5;
  float res = step(.5, shape + dithering);

  vec3 fgColor = u_colorFront.rgb * u_colorFront.a;
  float fgOpacity = u_colorFront.a;
  vec3 bgColor = u_colorBack.rgb * u_colorBack.a;
  float bgOpacity = u_colorBack.a;

  vec3 color = fgColor * res;
  float opacity = fgOpacity * res;

  color += bgColor * (1. - opacity);
  opacity += bgOpacity * (1. - opacity);

  fragColor = vec4(color, opacity);
}
`,wf={simplex:1,warp:2,dots:3,wave:4,ripple:5,swirl:6,sphere:7},Sn={random:1,"2x2":2,"4x4":3,"8x8":4};var Ou={maxColorCount:7},H1=`#version 300 es
precision lowp float;

uniform mediump float u_time;
uniform mediump vec2 u_resolution;
uniform mediump float u_pixelRatio;

uniform sampler2D u_noiseTexture;

uniform vec4 u_colorBack;
uniform vec4 u_colors[${Ou.maxColorCount}];
uniform float u_colorsCount;
uniform float u_softness;
uniform float u_intensity;
uniform float u_noise;
uniform float u_shape;

uniform mediump float u_worldWidth;
uniform mediump float u_worldHeight;
uniform mediump float u_fit;

uniform mediump float u_scale;
uniform mediump float u_rotation;
uniform mediump float u_offsetX;
uniform mediump float u_offsetY;

in vec2 v_objectUV;
in vec2 v_patternUV;
in vec2 v_objectBoxSize;
in vec2 v_patternBoxSize;

out vec4 fragColor;

${ie}
${Mr}
${He}
${Ia}

float valueNoiseR(vec2 st) {
  vec2 i = floor(st);
  vec2 f = fract(st);
  float a = randomR(i);
  float b = randomR(i + vec2(1.0, 0.0));
  float c = randomR(i + vec2(0.0, 1.0));
  float d = randomR(i + vec2(1.0, 1.0));
  vec2 u = f * f * (3.0 - 2.0 * f);
  float x1 = mix(a, b, u.x);
  float x2 = mix(c, d, u.x);
  return mix(x1, x2, u.y);
}
vec4 fbmR(vec2 n0, vec2 n1, vec2 n2, vec2 n3) {
  float amplitude = 0.2;
  vec4 total = vec4(0.);
  for (int i = 0; i < 3; i++) {
    n0 = rotate(n0, 0.3);
    n1 = rotate(n1, 0.3);
    n2 = rotate(n2, 0.3);
    n3 = rotate(n3, 0.3);
    total.x += valueNoiseR(n0) * amplitude;
    total.y += valueNoiseR(n1) * amplitude;
    total.z += valueNoiseR(n2) * amplitude;
    total.z += valueNoiseR(n3) * amplitude;
    n0 *= 1.99;
    n1 *= 1.99;
    n2 *= 1.99;
    n3 *= 1.99;
    amplitude *= 0.6;
  }
  return total;
}

${es}

vec2 truchet(vec2 uv, float idx){
  idx = fract(((idx - .5) * 2.));
  if (idx > 0.75) {
    uv = vec2(1.0) - uv;
  } else if (idx > 0.5) {
    uv = vec2(1.0 - uv.x, uv.y);
  } else if (idx > 0.25) {
    uv = 1.0 - vec2(1.0 - uv.x, uv.y);
  }
  return uv;
}

void main() {

  const float firstFrameOffset = 7.;
  float t = .1 * (u_time + firstFrameOffset);

  vec2 shape_uv = vec2(0.);
  vec2 grain_uv = vec2(0.);

  float r = u_rotation * PI / 180.;
  float cr = cos(r);
  float sr = sin(r);
  mat2 graphicRotation = mat2(cr, sr, -sr, cr);
  vec2 graphicOffset = vec2(-u_offsetX, u_offsetY);

  if (u_shape > 3.5) {
    shape_uv = v_objectUV;
    grain_uv = shape_uv;

    // apply inverse transform to grain_uv so it respects the originXY
    grain_uv = transpose(graphicRotation) * grain_uv;
    grain_uv *= u_scale;
    grain_uv -= graphicOffset;
    grain_uv *= v_objectBoxSize;
    grain_uv *= .7;
  } else {
    shape_uv = .5 * v_patternUV;
    grain_uv = 100. * v_patternUV;

    // apply inverse transform to grain_uv so it respects the originXY
    grain_uv = transpose(graphicRotation) * grain_uv;
    grain_uv *= u_scale;
    if (u_fit > 0.) {
      vec2 givenBoxSize = vec2(u_worldWidth, u_worldHeight);
      givenBoxSize = max(givenBoxSize, vec2(1.)) * u_pixelRatio;
      float patternBoxRatio = givenBoxSize.x / givenBoxSize.y;
      vec2 patternBoxGivenSize = vec2(
      (u_worldWidth == 0.) ? u_resolution.x : givenBoxSize.x,
      (u_worldHeight == 0.) ? u_resolution.y : givenBoxSize.y
      );
      patternBoxRatio = patternBoxGivenSize.x / patternBoxGivenSize.y;
      float patternBoxNoFitBoxWidth = patternBoxRatio * min(patternBoxGivenSize.x / patternBoxRatio, patternBoxGivenSize.y);
      grain_uv /= (patternBoxNoFitBoxWidth / v_patternBoxSize.x);
    }
    vec2 patternBoxScale = u_resolution.xy / v_patternBoxSize;
    grain_uv -= graphicOffset / patternBoxScale;
    grain_uv *= 1.6;
  }


  float shape = 0.;

  if (u_shape < 1.5) {
    // Sine wave

    float wave = cos(.5 * shape_uv.x - 4. * t) * sin(1.5 * shape_uv.x + 2. * t) * (.75 + .25 * cos(6. * t));
    shape = 1. - smoothstep(-1., 1., shape_uv.y + wave);

  } else if (u_shape < 2.5) {
    // Grid (dots)

    float stripeIdx = floor(2. * shape_uv.x / TWO_PI);
    float rand = hash11(stripeIdx * 100.);
    rand = sign(rand - .5) * pow(4. * abs(rand), .3);
    shape = sin(shape_uv.x) * cos(shape_uv.y - 5. * rand * t);
    shape = pow(abs(shape), 4.);

  } else if (u_shape < 3.5) {
    // Truchet pattern

    float n2 = valueNoiseR(shape_uv * .4 - 3.75 * t);
    shape_uv.x += 10.;
    shape_uv *= .6;

    vec2 tile = truchet(fract(shape_uv), randomR(floor(shape_uv)));

    float distance1 = length(tile);
    float distance2 = length(tile - vec2(1.));

    n2 -= .5;
    n2 *= .1;
    shape = smoothstep(.2, .55, distance1 + n2) * (1. - smoothstep(.45, .8, distance1 - n2));
    shape += smoothstep(.2, .55, distance2 + n2) * (1. - smoothstep(.45, .8, distance2 - n2));

    shape = pow(shape, 1.5);

  } else if (u_shape < 4.5) {
    // Corners

    shape_uv *= .6;
    vec2 outer = vec2(.5);

    vec2 bl = smoothstep(vec2(0.), outer, shape_uv + vec2(.1 + .1 * sin(3. * t), .2 - .1 * sin(5.25 * t)));
    vec2 tr = smoothstep(vec2(0.), outer, 1. - shape_uv);
    shape = 1. - bl.x * bl.y * tr.x * tr.y;

    shape_uv = -shape_uv;
    bl = smoothstep(vec2(0.), outer, shape_uv + vec2(.1 + .1 * sin(3. * t), .2 - .1 * cos(5.25 * t)));
    tr = smoothstep(vec2(0.), outer, 1. - shape_uv);
    shape -= bl.x * bl.y * tr.x * tr.y;

    shape = 1. - smoothstep(0., 1., shape);

  } else if (u_shape < 5.5) {
    // Ripple

    shape_uv *= 2.;
    float dist = length(.4 * shape_uv);
    float waves = sin(pow(dist, 1.2) * 5. - 3. * t) * .5 + .5;
    shape = waves;

  } else if (u_shape < 6.5) {
    // Blob

    t *= 2.;

    vec2 f1_traj = .25 * vec2(1.3 * sin(t), .2 + 1.3 * cos(.6 * t + 4.));
    vec2 f2_traj = .2 * vec2(1.2 * sin(-t), 1.3 * sin(1.6 * t));
    vec2 f3_traj = .25 * vec2(1.7 * cos(-.6 * t), cos(-1.6 * t));
    vec2 f4_traj = .3 * vec2(1.4 * cos(.8 * t), 1.2 * sin(-.6 * t - 3.));

    shape = .5 * pow(1. - clamp(0., 1., length(shape_uv + f1_traj)), 5.);
    shape += .5 * pow(1. - clamp(0., 1., length(shape_uv + f2_traj)), 5.);
    shape += .5 * pow(1. - clamp(0., 1., length(shape_uv + f3_traj)), 5.);
    shape += .5 * pow(1. - clamp(0., 1., length(shape_uv + f4_traj)), 5.);

    shape = smoothstep(.0, .9, shape);
    float edge = smoothstep(.25, .3, shape);
    shape = mix(.0, shape, edge);

  } else {
    // Sphere

    shape_uv *= 2.;
    float d = 1. - pow(length(shape_uv), 2.);
    vec3 pos = vec3(shape_uv, sqrt(max(d, 0.)));
    vec3 lightPos = normalize(vec3(cos(1.5 * t), .8, sin(1.25 * t)));
    shape = .5 + .5 * dot(lightPos, pos);
    shape *= step(0., d);
  }

  float baseNoise = snoise(grain_uv * .5);
  vec4 fbmVals = fbmR(
  .002 * grain_uv + 10.,
  .003 * grain_uv,
  .001 * grain_uv,
  rotate(.4 * grain_uv, 2.)
  );
  float grainDist = baseNoise * snoise(grain_uv * .2) - fbmVals.x - fbmVals.y;
  float rawNoise = .75 * baseNoise - fbmVals.w - fbmVals.z;
  float noise = clamp(rawNoise, 0., 1.);

  shape += u_intensity * 2. / u_colorsCount * (grainDist + .5);
  shape += u_noise * 10. / u_colorsCount * noise;

  float aa = fwidth(shape);

  shape = clamp(shape - .5 / u_colorsCount, 0., 1.);
  float totalShape = smoothstep(0., u_softness + 2. * aa, clamp(shape * u_colorsCount, 0., 1.));
  float mixer = shape * (u_colorsCount - 1.);

  int cntStop = int(u_colorsCount) - 1;
  vec4 gradient = u_colors[0];
  gradient.rgb *= gradient.a;
  for (int i = 1; i < ${Ou.maxColorCount}; i++) {
    if (i > cntStop) break;

    float localT = clamp(mixer - float(i - 1), 0., 1.);
    localT = smoothstep(.5 - .5 * u_softness - aa, .5 + .5 * u_softness + aa, localT);

    vec4 c = u_colors[i];
    c.rgb *= c.a;
    gradient = mix(gradient, c, localT);
  }

  vec3 color = gradient.rgb * totalShape;
  float opacity = gradient.a * totalShape;

  vec3 bgColor = u_colorBack.rgb * u_colorBack.a;
  color = color + bgColor * (1.0 - opacity);
  opacity = opacity + u_colorBack.a * (1.0 - opacity);

  fragColor = vec4(color, opacity);
}
`,Cf={wave:1,dots:2,truchet:3,corners:4,ripple:5,blob:6,sphere:7};var ul={maxColorCount:5,maxSpots:4},G1=`#version 300 es
precision lowp float;

uniform float u_time;

uniform vec4 u_colorBack;
uniform vec4 u_colors[${ul.maxColorCount}];
uniform float u_colorsCount;
uniform float u_roundness;
uniform float u_thickness;
uniform float u_marginLeft;
uniform float u_marginRight;
uniform float u_marginTop;
uniform float u_marginBottom;
uniform float u_aspectRatio;
uniform float u_softness;
uniform float u_intensity;
uniform float u_bloom;
uniform float u_spotSize;
uniform float u_spots;
uniform float u_pulse;
uniform float u_smoke;
uniform float u_smokeSize;

uniform sampler2D u_noiseTexture;

in vec2 v_responsiveUV;
in vec2 v_responsiveBoxGivenSize;
in vec2 v_patternUV;

out vec4 fragColor;

${ie}

float beat(float time) {
  float first = pow(abs(sin(time * TWO_PI)), 10.);
  float second = pow(abs(sin((time - .15) * TWO_PI)), 10.);

  return clamp(first + 0.6 * second, 0.0, 1.0);
}

float sst(float edge0, float edge1, float x) {
  return smoothstep(edge0, edge1, x);
}

float roundedBox(vec2 uv, vec2 halfSize, float distance, float cornerDistance, float thickness, float softness) {
  float borderDistance = abs(distance);
  float aa = 2. * fwidth(distance);
  float border = 1. - sst(min(mix(thickness, -thickness, softness), thickness + aa), max(mix(thickness, -thickness, softness), thickness + aa), borderDistance);
  float cornerFadeCircles = 0.;
  cornerFadeCircles = mix(1., cornerFadeCircles, sst(0., 1., length((uv + halfSize) / thickness)));
  cornerFadeCircles = mix(1., cornerFadeCircles, sst(0., 1., length((uv - vec2(-halfSize.x, halfSize.y)) / thickness)));
  cornerFadeCircles = mix(1., cornerFadeCircles, sst(0., 1., length((uv - vec2(halfSize.x, -halfSize.y)) / thickness)));
  cornerFadeCircles = mix(1., cornerFadeCircles, sst(0., 1., length((uv - halfSize) / thickness)));
  aa = fwidth(cornerDistance);
  float cornerFade = sst(0., mix(aa, thickness, softness), cornerDistance);
  cornerFade *= cornerFadeCircles;
  border += cornerFade;
  return border;
}

${Pu}

float randomG(vec2 p) {
  vec2 uv = floor(p) / 100. + .5;
  return texture(u_noiseTexture, fract(uv)).g;
}
float valueNoise(vec2 st) {
  vec2 i = floor(st);
  vec2 f = fract(st);
  float a = randomG(i);
  float b = randomG(i + vec2(1.0, 0.0));
  float c = randomG(i + vec2(0.0, 1.0));
  float d = randomG(i + vec2(1.0, 1.0));
  vec2 u = f * f * (3.0 - 2.0 * f);
  float x1 = mix(a, b, u.x);
  float x2 = mix(c, d, u.x);
  return mix(x1, x2, u.y);
}

void main() {
  const float firstFrameOffset = 109.;
  float t = 1.2 * (u_time + firstFrameOffset);

  vec2 borderUV = v_responsiveUV;
  float pulse = u_pulse * beat(.18 * u_time);

  float canvasRatio = v_responsiveBoxGivenSize.x / v_responsiveBoxGivenSize.y;
  vec2 halfSize = vec2(.5);
  borderUV.x *= max(canvasRatio, 1.);
  borderUV.y /= min(canvasRatio, 1.);
  halfSize.x *= max(canvasRatio, 1.);
  halfSize.y /= min(canvasRatio, 1.);

  float mL = u_marginLeft;
  float mR = u_marginRight;
  float mT = u_marginTop;
  float mB = u_marginBottom;
  float mX = mL + mR;
  float mY = mT + mB;

  if (u_aspectRatio > 0.) {
    float shapeRatio = canvasRatio * (1. - mX) / max(1. - mY, 1e-6);
    float freeX = shapeRatio > 1. ? (1. - mX) * (1. - 1. / max(abs(shapeRatio), 1e-6)) : 0.;
    float freeY = shapeRatio < 1. ? (1. - mY) * (1. - shapeRatio) : 0.;
    mL += freeX * 0.5;
    mR += freeX * 0.5;
    mT += freeY * 0.5;
    mB += freeY * 0.5;
    mX = mL + mR;
    mY = mT + mB;
  }

  float thickness = .5 * u_thickness * min(halfSize.x, halfSize.y);

  halfSize.x *= (1. - mX);
  halfSize.y *= (1. - mY);

  vec2 centerShift = vec2(
  (mL - mR) * max(canvasRatio, 1.) * 0.5,
  (mB - mT) / min(canvasRatio, 1.) * 0.5
  );

  borderUV -= centerShift;
  halfSize -= mix(thickness, 0., u_softness);

  float radius = mix(0., min(halfSize.x, halfSize.y), u_roundness);
  vec2 d = abs(borderUV) - halfSize + radius;
  float outsideDistance = length(max(d, .0001)) - radius;
  float insideDistance = min(max(d.x, d.y), .0001);
  float cornerDistance = abs(min(max(d.x, d.y) - .45 * radius, .0));
  float distance = outsideDistance + insideDistance;

  float borderThickness = mix(thickness, 3. * thickness, u_softness);
  float border = roundedBox(borderUV, halfSize, distance, cornerDistance, borderThickness, u_softness);
  border = pow(border, 1. + u_softness);

  vec2 smokeUV = .3 * u_smokeSize * v_patternUV;
  float smoke = clamp(3. * valueNoise(2.7 * smokeUV + .5 * t), 0., 1.);
  smoke -= valueNoise(3.4 * smokeUV - .5 * t);
  float smokeThickness = thickness + .2;
  smokeThickness = min(.4, max(smokeThickness, .1));
  smoke *= roundedBox(borderUV, halfSize, distance, cornerDistance, smokeThickness, 1.);
  smoke = 30. * smoke * smoke;
  smoke *= mix(0., .5, pow(u_smoke, 2.));
  smoke *= mix(1., pulse, u_pulse);
  smoke = clamp(smoke, 0., 1.);
  border += smoke;

  border = clamp(border, 0., 1.);

  vec3 blendColor = vec3(0.);
  float blendAlpha = 0.;
  vec3 addColor = vec3(0.);
  float addAlpha = 0.;

  float bloom = 4. * u_bloom;
  float intensity = 1. + (1. + 4. * u_softness) * u_intensity;

  float angle = atan(borderUV.y, borderUV.x) / TWO_PI;

  float spotShrink = clamp(1. + u_spotSize, 0., 1.);
  float spotGrow = max(u_spotSize, 0.);
  spotGrow = .6 * spotGrow * spotGrow;

  for (int colorIdx = 0; colorIdx < ${ul.maxColorCount}; colorIdx++) {
    if (colorIdx >= int(u_colorsCount)) break;
    float colorIdxF = float(colorIdx);

    vec3 c = u_colors[colorIdx].rgb * u_colors[colorIdx].a;
    float a = u_colors[colorIdx].a;

    for (int spotIdx = 0; spotIdx < ${ul.maxSpots}; spotIdx++) {
      if (spotIdx >= int(u_spots)) break;
      float spotIdxF = float(spotIdx);

      vec2 randVal = randomGB(vec2(spotIdxF * 10. + 2., 40. + colorIdxF));

      float time = (.1 + .15 * abs(sin(spotIdxF * (2. + colorIdxF)) * cos(spotIdxF * (2. + 2.5 * colorIdxF)))) * t + randVal.x * 3.;
      time *= mix(1., -1., step(.5, randVal.y));

      float mask = .5 + .5 * mix(
      sin(t + spotIdxF * (5. - 1.5 * colorIdxF)),
      cos(t + spotIdxF * (3. + 1.3 * colorIdxF)),
      step(mod(colorIdxF, 2.), .5)
      );

      float p = clamp(2. * u_pulse - randVal.x, 0., 1.);
      mask = mix(mask, pulse, p);

      float atg1 = fract(angle + time);
      float spotSize = (.05 + .05 * randVal.x) * spotShrink + spotGrow;
      spotSize = max(mix(spotSize, .1, p), 1e-3);
      float sector = sst(.5 - spotSize, .5, atg1) * (1. - sst(.5, .5 + spotSize, atg1));
      sector *= spotShrink;

      sector *= mask;
      sector *= border;
      sector *= intensity;
      sector = clamp(sector, 0., 1.);

      vec3 srcColor = c * sector;
      float srcAlpha = a * sector;

      blendColor += ((1. - blendAlpha) * srcColor);
      blendAlpha = blendAlpha + (1. - blendAlpha) * srcAlpha;
      addColor += srcColor;
      addAlpha += srcAlpha;
    }
  }

  vec3 accumColor = mix(blendColor, addColor, bloom);
  float accumAlpha = mix(blendAlpha, addAlpha, bloom);
  accumAlpha = clamp(accumAlpha, 0., 1.);

  vec3 bgColor = u_colorBack.rgb * u_colorBack.a;
  vec3 color = accumColor + (1. - accumAlpha) * bgColor;
  float opacity = accumAlpha + (1. - accumAlpha) * u_colorBack.a;

  ${ct}

  fragColor = vec4(color, opacity);
}`,Pf={auto:0,square:1};var cl={maxColorCount:7},L1=`#version 300 es
precision lowp float;

uniform float u_time;
uniform mediump float u_scale;

uniform vec4 u_colors[${cl.maxColorCount}];
uniform float u_colorsCount;
uniform vec4 u_colorBack;
uniform float u_density;
uniform float u_angle1;
uniform float u_angle2;
uniform float u_length;
uniform bool u_edges;
uniform float u_blur;
uniform float u_fadeIn;
uniform float u_fadeOut;
uniform float u_gradient;

in vec2 v_objectUV;

out vec4 fragColor;

${ie}

const float zLimit = .5;

vec3 getPanel(float angle, vec2 uv, vec2 uvPx, float invLength, float aa) {
  float sinA = sin(angle);
  float cosA = cos(angle);

  float denom = sinA - uv.y * cosA;
  if (abs(denom) < 1e-4) return vec3(0.);

  float z = uv.y / denom;

  if (z <= 0. || z > zLimit) return vec3(0.);

  float zRatio = z / zLimit;
  float panelMap = 1. - zRatio;
  float x = uv.x * (cosA * z + 1.) * invLength;

  float zOffset = zRatio - .5;
  float left = -.5 + zOffset * u_angle1;
  float right = .5 - zOffset * u_angle2;
  float invDenom = 1. / denom;
  float dzRatio = sinA * invDenom * invDenom / zLimit;
  float dxdx = (cosA * z + 1.) * invLength;
  float dxdy = uv.x * cosA * dzRatio * zLimit * invLength;
  float aaLeft = max(aa, dot(abs(vec2(dxdx, dxdy - u_angle1 * dzRatio)), uvPx));
  float aaRight = max(aa, dot(abs(vec2(dxdx, dxdy + u_angle2 * dzRatio)), uvPx));
  float blur = 2. * panelMap * u_blur;
  float blurLeft = aaLeft + blur;
  float blurRight = aaRight + blur;

  float leftEdge1 = left - blurLeft;
  float leftEdge2 = left + .25 * blurLeft;
  float rightEdge1 = right - .25 * blurRight;
  float rightEdge2 = right + blurRight;

  float panel = smoothstep(leftEdge1, leftEdge2, x) * (1.0 - smoothstep(rightEdge1, rightEdge2, x));
  float mapPx = abs(dzRatio) * uvPx.y;
  panel *= mix(0., panel, smoothstep(0., max(.01 / u_scale, mapPx), panelMap));

  float midScreen = abs(sinA);
  if (u_edges == true) {
    panelMap = mix(.99, panelMap, panel * clamp(panelMap / max(.15 * (1. - pow(midScreen, .1)), 1e-4), 0.0, 1.0));
  } else if (midScreen < .07) {
    panel *= midScreen / .07;
  }

  return vec3(panel, panelMap, mapPx);
}

vec4 blendColor(vec4 colorA, float panelMask, float panelMap, float mapPx) {
  float fade = 1. - smoothstep(min(.97 - .97 * u_fadeIn, 1. - mapPx), 1., panelMap);

  fade *= smoothstep(-.2 * (1. - u_fadeOut), u_fadeOut, panelMap);

  vec3 blendedRGB = mix(vec3(0.), colorA.rgb, fade);
  float blendedAlpha = mix(0., colorA.a, fade);

  return vec4(blendedRGB, blendedAlpha) * panelMask;
}

void main() {
  vec2 uv = v_objectUV;
  uv *= 1.25;

  float t = .02 * u_time;
  t = fract(t);
  bool reverseTime = (t < 0.5);

  vec3 color = vec3(0.);
  float opacity = 0.;

  float aa = .005 / u_scale;
  vec2 uvPx = fwidth(uv);
  int colorsCount = int(u_colorsCount);

  vec4 premultipliedColors[${cl.maxColorCount}];
  for (int i = 0; i < ${cl.maxColorCount}; i++) {
    if (i >= colorsCount) break;
    vec4 c = u_colors[i];
    c.rgb *= c.a;
    premultipliedColors[i] = c;
  }

  float invLength = 1.5 / max(u_length, .001);

  float totalColorWeight = 0.;
  int panelsNumber = 12;

  float densityNormalizer = 1.;
  if (colorsCount == 4) {
    panelsNumber = 16;
    densityNormalizer = 1.34;
  } else if (colorsCount == 5) {
    panelsNumber = 20;
    densityNormalizer = 1.67;
  } else if (colorsCount == 7) {
    panelsNumber = 14;
    densityNormalizer = 1.17;
  }

  float fPanelsNumber = float(panelsNumber);

  float totalPanelsShape = 0.;
  float panelGrad = 1. - clamp(u_gradient, 0., 1.);

  for (int set = 0; set < 2; set++) {
    bool isForward = (set == 0 && !reverseTime) || (set == 1 && reverseTime);
    if (!isForward) continue;

    for (int i = 0; i <= 20; i++) {
      if (i >= panelsNumber) break;

      int idx = panelsNumber - 1 - i;

      float offset = float(idx) / fPanelsNumber;
      if (set == 1) {
        offset += .5;
      }

      float densityFract = densityNormalizer * fract(t + offset);
      float angleNorm = densityFract / u_density;
      if (densityFract >= .5 || angleNorm >= .3) continue;

      float smoothDensity = clamp((.5 - densityFract) / .1, 0., 1.) * clamp(densityFract / .01, 0., 1.);
      float smoothAngle = clamp((.3 - angleNorm) / .05, 0., 1.);
      if (smoothDensity * smoothAngle < .001) continue;

      vec3 panel = getPanel(angleNorm * TWO_PI + PI, uv, uvPx, invLength, aa);
      if (panel[0] <= .001) continue;
      float panelMask = panel[0] * smoothDensity * smoothAngle;
      float panelMap = panel[1];

      int colorIdx = idx % colorsCount;
      int nextColorIdx = (idx + 1) % colorsCount;

      vec4 colorA = premultipliedColors[colorIdx];
      vec4 colorB = premultipliedColors[nextColorIdx];

      colorA = mix(colorA, colorB, max(0., smoothstep(.0, .45, panelMap) - panelGrad));
      vec4 blended = blendColor(colorA, panelMask, panelMap, panel[2]);
      color = blended.rgb + color * (1. - blended.a);
      opacity = blended.a + opacity * (1. - blended.a);
    }


    for (int i = 0; i <= 20; i++) {
      if (i >= panelsNumber) break;

      int idx = panelsNumber - 1 - i;

      float offset = float(idx) / fPanelsNumber;
      if (set == 0) {
        offset += .5;
      }

      float densityFract = densityNormalizer * fract(-t + offset);
      float angleNorm = -densityFract / u_density;
      if (densityFract >= .5 || angleNorm < -.3) continue;

      float smoothDensity = clamp((.5 - densityFract) / .1, 0., 1.) * clamp(densityFract / .01, 0., 1.);
      float smoothAngle = clamp((angleNorm + .3) / .05, 0., 1.);
      if (smoothDensity * smoothAngle < .001) continue;

      vec3 panel = getPanel(angleNorm * TWO_PI + PI, uv, uvPx, invLength, aa);
      float panelMask = panel[0] * smoothDensity * smoothAngle;
      if (panelMask <= .001) continue;
      float panelMap = panel[1];

      int colorIdx = (colorsCount - (idx % colorsCount)) % colorsCount;
      if (colorIdx < 0) colorIdx += colorsCount;
      int nextColorIdx = (colorIdx + 1) % colorsCount;

      vec4 colorA = premultipliedColors[colorIdx];
      vec4 colorB = premultipliedColors[nextColorIdx];

      colorA = mix(colorA, colorB, max(0., smoothstep(.0, .45, panelMap) - panelGrad));
      vec4 blended = blendColor(colorA, panelMask, panelMap, panel[2]);
      color = blended.rgb + color * (1. - blended.a);
      opacity = blended.a + opacity * (1. - blended.a);
    }
  }

  vec3 bgColor = u_colorBack.rgb * u_colorBack.a;
  color = color + bgColor * (1.0 - opacity);
  opacity = opacity + u_colorBack.a * (1.0 - opacity);

  ${ct}

  fragColor = vec4(color, opacity);
}
`;var ts={maxColorCount:10},F1=`#version 300 es
precision mediump float;

uniform vec4 u_colors[${ts.maxColorCount}];
uniform float u_colorsCount;

uniform float u_positions;
uniform float u_waveX;
uniform float u_waveXShift;
uniform float u_waveY;
uniform float u_waveYShift;
uniform float u_mixing;
uniform float u_grainMixer;
uniform float u_grainOverlay;

in vec2 v_objectUV;
out vec4 fragColor;

${ie}
${He}
${jt}

float valueNoise(vec2 st) {
  vec2 i = floor(st);
  vec2 f = fract(st);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  vec2 u = f * f * (3.0 - 2.0 * f);
  float x1 = mix(a, b, u.x);
  float x2 = mix(c, d, u.x);
  return mix(x1, x2, u.y);
}

float noise(vec2 n, vec2 seedOffset) {
  return valueNoise(n + seedOffset);
}

vec2 getPosition(int i, float t) {
  float a = float(i) * .37;
  float b = .6 + mod(float(i), 3.) * .3;
  float c = .8 + mod(float(i + 1), 4.) * 0.25;

  float x = sin(t * b + a);
  float y = cos(t * c + a * 1.5);

  return .5 + .5 * vec2(x, y);
}

void main() {
  vec2 uv = v_objectUV;
  uv += .5;
  vec2 grainUV = uv * 1000.;

  float mixerGrain = 0.;
  if (u_grainMixer > 0.) {
    mixerGrain = .4 * u_grainMixer * (noise(grainUV, vec2(0.)) - .5);
  }

  float radius = smoothstep(0., 1., length(uv - .5));
  float center = 1. - radius;
  for (float i = 1.; i <= 2.; i++) {
    uv.x += u_waveX * center / i * cos(TWO_PI * u_waveXShift + i * 2. * smoothstep(.0, 1., uv.y));
    uv.y += u_waveY * center / i * cos(TWO_PI * u_waveYShift + i * 2. * smoothstep(.0, 1., uv.x));
  }

  vec3 color = vec3(0.);
  float opacity = 0.;
  float totalWeight = 0.;
  float positionSeed = 25. + .33 * u_positions;

  float m = clamp(u_mixing, 0., 1.);
  float mixingValue = m < .2 ? -2. * pow(1. - m / .2, 2.)
    : m < .75 ? pow((m - .2) / .55, .6)
    : 1. + 2. * pow((m - .75) / .25, 1.5);
  float mixing = pow(clamp(mixingValue, 0., 1.), .7);
  float power = mix(2., 1., mixing);
  float flatten = 1. / pow(max(mixingValue, 1.), 2.);
  float sharpen = exp2(3. * max(-mixingValue, 0.));

  float weights[${ts.maxColorCount}];
  float maxWeight = 1e-20;
  for (int i = 0; i < ${ts.maxColorCount}; i++) {
    if (i >= int(u_colorsCount)) break;

    vec2 pos = getPosition(i, positionSeed) + mixerGrain;
    float dist = pow(length(uv - pos), power);

    float w = 1. / (dist + 1e-3);
    float baseSharpness = mix(.0, 8., clamp(w, 0., 1.));
    float sharpness = mix(baseSharpness, 1., mixing);
    w = pow(w, sharpness * flatten);
    weights[i] = w;
    maxWeight = max(maxWeight, w);
  }

  for (int i = 0; i < ${ts.maxColorCount}; i++) {
    if (i >= int(u_colorsCount)) break;

    float w = weights[i];
    if (sharpen > 1.) {
      w = pow(w / maxWeight, sharpen);
    }
    color += u_colors[i].rgb * u_colors[i].a * w;
    opacity += u_colors[i].a * w;
    totalWeight += w;
  }

  color /= max(1e-4, totalWeight);
  opacity /= max(1e-4, totalWeight);

  if (u_grainOverlay > 0.) {
    float grainOverlay = valueNoise(rotate(grainUV, 1.) + vec2(3.));
    grainOverlay = mix(grainOverlay, valueNoise(rotate(grainUV, 2.) + vec2(-1.)), .5);
    grainOverlay = pow(grainOverlay, 1.3);

    float grainOverlayV = grainOverlay * 2. - 1.;
    vec3 grainOverlayColor = vec3(step(0., grainOverlayV));
    float grainOverlayStrength = (u_grainOverlay <= 1. ? u_grainOverlay : sqrt(u_grainOverlay)) * abs(grainOverlayV);
    grainOverlayStrength = pow(grainOverlayStrength, .8);
    color = mix(color, grainOverlayColor, min(1., .35 * grainOverlayStrength));

    opacity += .5 * grainOverlayStrength;
  }
  opacity = clamp(opacity, 0., 1.);

  fragColor = vec4(color, opacity);
}
`;var zu={maxColorCount:10},Y1=`#version 300 es
precision mediump float;

uniform vec4 u_colorBack;
uniform vec4 u_colors[${zu.maxColorCount}];
uniform float u_colorsCount;

uniform float u_radius;
uniform float u_focalDistance;
uniform float u_focalAngle;
uniform float u_falloff;
uniform float u_mixing;
uniform float u_distortion;
uniform float u_distortionShift;
uniform float u_distortionFreq;
uniform float u_grainMixer;
uniform float u_grainOverlay;

in vec2 v_objectUV;
out vec4 fragColor;

${ie}
${He}
${jt}

float valueNoise(vec2 st) {
  vec2 i = floor(st);
  vec2 f = fract(st);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  vec2 u = f * f * (3.0 - 2.0 * f);
  float x1 = mix(a, b, u.x);
  float x2 = mix(c, d, u.x);
  return mix(x1, x2, u.y);
}

float noise(vec2 n, vec2 seedOffset) {
  return valueNoise(n + seedOffset);
}

vec2 getPosition(int i, float t) {
  float a = float(i) * .37;
  float b = .6 + mod(float(i), 3.) * .3;
  float c = .8 + mod(float(i + 1), 4.) * 0.25;

  float x = sin(t * b + a);
  float y = cos(t * c + a * 1.5);

  return .5 + .5 * vec2(x, y);
}

float blendCurve(float mLinear, float width, float aa, float quadBlend) {
  float t = clamp((mLinear - (0.5 - width - aa)) / (2. * width + 2. * aa), 0., 1.);
  float p = 2. - quadBlend;
  float m = t < 0.5
    ? 0.5 * pow(2. * t, p)
    : 1. - 0.5 * pow(2. * (1. - t), p);
  return mix(m, m * m, 0.5 * quadBlend);
}

void main() {
  vec2 uv = 2. * v_objectUV;
  vec2 grainUV = uv * 1000.;

  vec2 center = vec2(0.);
  float angleRad = -radians(u_focalAngle + 90.);
  vec2 focalPoint = vec2(cos(angleRad), sin(angleRad)) * u_focalDistance;
  float radius = u_radius;

  vec2 c_to_uv = uv - center;
  vec2 f_to_uv = uv - focalPoint;
  vec2 f_to_c = center - focalPoint;
  float r = length(c_to_uv);

  float fragAngle = atan(c_to_uv.y, c_to_uv.x);
  float angleDiff = fract((fragAngle - angleRad + PI) / TWO_PI) * TWO_PI - PI;

  float halfAngle = acos(clamp(radius / max(u_focalDistance, 1e-4), 0.0, 1.0));
  float e0 = 0.6 * PI, e1 = halfAngle;
  float lo = min(e0, e1), hi = max(e0, e1);
  float s  = smoothstep(lo, hi, abs(angleDiff));
  float isInSector = (e1 >= e0) ? (1.0 - s) : s;

  float a = dot(f_to_uv, f_to_uv);
  float b = -2.0 * dot(f_to_uv, f_to_c);
  float c = dot(f_to_c, f_to_c) - radius * radius;

  float discriminant = b * b - 4.0 * a * c;
  float t = 1.0;

  if (discriminant >= 0.0) {
    float sqrtD = sqrt(discriminant);
    float div = max(1e-4, 2.0 * a);
    float t0 = (-b - sqrtD) / div;
    float t1 = (-b + sqrtD) / div;
    t = max(t0, t1);
    if (t < 0.0) t = 0.0;
  }

  float dist = length(f_to_uv);
  float normalized = dist / max(1e-4, length(f_to_uv * t));
  float shape = clamp(normalized, 0.0, 1.0);

  float falloffMapped = mix(.2 + .8 * max(0., u_falloff + 1.), mix(1., 15., u_falloff * u_falloff), step(.0, u_falloff));

  float falloffExp = mix(falloffMapped, 1., shape);
  shape = pow(shape, falloffExp);
  shape = 1. - clamp(shape, 0., 1.);


  float outerMask = .002;
  float outer = 1.0 - smoothstep(radius - outerMask, radius + outerMask, r);
  outer = mix(outer, 1., isInSector);

  shape = mix(0., shape, outer);
  shape *= 1. - smoothstep(radius - .01, radius, r);

  float angle = atan(f_to_uv.y, f_to_uv.x);
  shape -= pow(u_distortion, 2.) * shape * pow(abs(sin(PI * clamp(length(f_to_uv) - 0.2 + u_distortionShift, 0.0, 1.0))), 4.0) * (sin(u_distortionFreq * angle) + cos(floor(0.65 * u_distortionFreq) * angle));

  float mixerGrain = 0.;
  if (u_grainMixer > 0.) {
    mixerGrain = .4 * u_grainMixer * (noise(grainUV, vec2(0.)) - .5);
  }

  float mixer = shape * u_colorsCount + mixerGrain;
  vec4 gradient = u_colors[0];
  gradient.rgb *= gradient.a;

  float outerShape = 0.;
  float quadBlend = clamp((u_mixing - 0.5) * 2., 0., 1.);
  float edgeWidth = clamp(u_mixing, 0., .5);
  float colorWidth = edgeWidth + max(u_mixing - 1., 0.);
  for (int i = 1; i < ${zu.maxColorCount+1}; i++) {
    if (i > int(u_colorsCount)) break;
    float mLinear = clamp(mixer - float(i - 1), 0.0, 1.0);

    float aa = fwidth(mLinear);
    float m = blendCurve(mLinear, colorWidth, aa, quadBlend);

    if (i == 1) {
      outerShape = blendCurve(mLinear, edgeWidth, aa, quadBlend);
    }

    vec4 c = u_colors[i - 1];
    c.rgb *= c.a;
    gradient = mix(gradient, c, m);
  }

  vec3 color = gradient.rgb * outerShape;
  float opacity = gradient.a * outerShape;

  vec3 bgColor = u_colorBack.rgb * u_colorBack.a;
  color = color + bgColor * (1.0 - opacity);
  opacity = opacity + u_colorBack.a * (1.0 - opacity);

  if (u_grainOverlay > 0.) {
    float grainOverlay = valueNoise(rotate(grainUV, 1.) + vec2(3.));
    grainOverlay = mix(grainOverlay, valueNoise(rotate(grainUV, 2.) + vec2(-1.)), .5);
    grainOverlay = pow(grainOverlay, 1.3);

    float grainOverlayV = grainOverlay * 2. - 1.;
    vec3 grainOverlayColor = vec3(step(0., grainOverlayV));
    float grainOverlayStrength = (u_grainOverlay <= 1. ? u_grainOverlay : sqrt(u_grainOverlay)) * abs(grainOverlayV);
    grainOverlayStrength = pow(grainOverlayStrength, .8);
    color = mix(color, grainOverlayColor, min(1., .35 * grainOverlayStrength));

    opacity += .5 * grainOverlayStrength;
  }
  opacity = clamp(opacity, 0., 1.);

  fragColor = vec4(color, opacity);
}
`;var Af={maxCrumpleCount:15},j1=`#version 300 es
precision mediump float;

uniform sampler2D u_image;
uniform bool u_isImage;
uniform float u_imageAspectRatio;

uniform vec4 u_colorBack;
uniform vec4 u_colorPaper;
uniform vec4 u_colorShadow;

uniform float u_blending;
uniform float u_distortion;
uniform bool u_clip;
uniform float u_angle;
uniform float u_seed;

uniform float u_roughness;
uniform float u_roughnessSize;
uniform float u_roughnessRows;
uniform float u_fiber;
uniform float u_fiberSize;
uniform float u_folds;
uniform float u_foldSizeX;
uniform float u_foldSizeY;
uniform float u_foldOffsetX;
uniform float u_foldOffsetY;
uniform float u_wrinkles;
uniform float u_wrinkleSize;
uniform float u_crumples;
uniform float u_crumpleCount;
uniform float u_drops;

uniform sampler2D u_noiseTexture;

in vec2 v_imageUV;
out vec4 fragColor;

float getUvFrame(vec2 uv) {
  vec2 invAA = .5 / clamp(fwidth(uv), 1e-5, .02);
  vec2 lo = clamp(uv * invAA + .5, 0., 1.);
  vec2 hi = clamp((1. - uv) * invAA + .5, 0., 1.);
  return lo.x * hi.x * lo.y * hi.y;
}

float lst(float edge0, float edge1, float x) {
  return clamp((x - edge0) / (edge1 - edge0), 0.0, 1.0);
}

${ie}
${jt}
${Ew}

float sizeScale(float size, float smallScale, float bigScale) {
  return size <= 1. ? mix(smallScale, bigScale, size) : bigScale / size;
}

float getRoughness(vec2 p, vec2 lightDir, vec2 seedShift, float basePixel) {
  vec2 u = p / vec2(2, 4);
  float w = 100. * basePixel;
  float eps = 4. * w;

  float size = sizeScale(u_roughnessSize, 3.2, .8);
  float logLac = log2(2.1);
  float level = -log2(w + 1e-8) / logLac;
  float baseLevel = floor(level) - 2.;
  float fade = fract(level);

  vec2 px = (u.x + vec2(eps, -eps)) * .1;
  float py = u.y * .1;

  vec2 sum = vec2(0.);
  float norm = 0., amp = .5;
  float freq = exp2(baseLevel * logLac);
  for (int i = 0; i < 4; i++) {
    float absIdx = baseLevel + float(i);
    vec2 qx = size * px * freq;
    float qy = size * py * freq;

    float wi = 1.;
    if (i == 0) wi = 1. - fade;
    if (i == 3) wi = fade;

    vec2 fx = fract(qx);
    float fy = fract(qy);
    vec2 shift = .5 + absIdx * .3 + seedShift;
    float uvY = floor(qy) / 50. + shift.y;
    vec2 s0a = textureLod(u_noiseTexture, fract(vec2(floor(qx.x) / 50. + shift.x, uvY)), 0.).rg;
    vec2 s1a = textureLod(u_noiseTexture, fract(vec2( ceil(qx.x) / 50. + shift.x, uvY)), 0.).rg;
    vec2 s0b = textureLod(u_noiseTexture, fract(vec2(floor(qx.y) / 50. + shift.x, uvY)), 0.).rg;
    vec2 s1b = textureLod(u_noiseTexture, fract(vec2( ceil(qx.y) / 50. + shift.x, uvY)), 0.).rg;
    vec2 ny0 = mix(vec2(s0a.r, s0b.r), vec2(s0a.g, s0b.g), fy);
    vec2 ny1 = mix(vec2(s1a.r, s1b.r), vec2(s1a.g, s1b.g), fy);
    vec2 n = mix(ny0, ny1, fx);

    sum += amp * wi * n;
    norm += amp * wi;
    amp *= .8;
    freq *= 2.1;
  }

  vec2 r = sum / norm;
  float dx = .5 + r.x - r.y;
  float grain = 3. * dx * dx - .7;

  float rowBand = fract(dot(p, lightDir) * .05 * size);
  return grain + .6 * u_roughnessRows * (rowBand - .5);
}

float getFiber(vec2 p, vec2 seedShift, float basePixel) {
  float size = sizeScale(u_fiberSize, 4., 1.);
  float w = 50. * basePixel;
  float level = -log2(w + 1e-8);
  float baseLevel = floor(level) - 3.;
  float fade = fract(level);

  vec2 grad = vec2(0.);
  float scale = 1.;
  float amp = 1.;
  float freq = pow(1.7, baseLevel);
  for (int i = 0; i < 5; i++) {
    float absIdx = baseLevel + float(i);
    vec2 q = size * p * freq;

    float an = absIdx * .8;
    float rc = cos(an), rs = sin(an);
    q = vec2(rc * q.x - rs * q.y, rs * q.x + rc * q.y);

    float wi = 1.;
    if (i == 0) wi = 1. - fade;
    if (i == 4) wi = fade;

    vec2 iq = floor(q);
    vec2 fq = fract(q);
    float shift = absIdx * .3;
    vec4 uv = fract(vec4(iq, iq + 1.) / 50. + .5 + shift + seedShift.xyxy);
    float aF = textureLod(u_noiseTexture, uv.xy, 0.).b;
    float bF = textureLod(u_noiseTexture, uv.zy, 0.).b;
    float cF = textureLod(u_noiseTexture, uv.xw, 0.).b;
    float dF = textureLod(u_noiseTexture, uv.zw, 0.).b;
    vec2 u = fq * fq * (3. - 2. * fq);
    vec2 du = 8. * fq * (1. - fq);
    float dx = du.x * mix(bF - aF, dF - cF, u.y);
    float dy = du.y * mix(cF - aF, dF - bF, u.x);
    grad += wi * amp * scale * vec2(rc * dx + rs * dy, -rs * dx + rc * dy);
    scale *= 1.7;
    amp *= .5;
    freq *= 1.7;
  }

  return clamp(.333 * length(grad), 0., 1.);
}

vec2 smoothNoise(vec2 p) {
  vec2 t = p * 50. - .5;
  vec2 i = floor(t);
  vec2 f = fract(t);
  f = f * f * (3. - 2. * f);
  return textureLod(u_noiseTexture, fract((i + f + .5) / vec2(50.)), 0.).rg;
}

float getDrops(vec2 uv, vec2 seedShift) {
  vec2 iDropsUV = floor(uv);
  vec2 fDropsUV = fract(uv);
  float dropsMinDist = 1.;
  for (int y = -1; y < 2; y += 1) {
    for (int x = -1; x < 2; x += 1) {
      vec2 neighbor = vec2(float(y), float(x));
      vec2 offset = hash22(iDropsUV + neighbor + 50. * seedShift);
      vec2 pos = neighbor + offset - fDropsUV;
      dropsMinDist *= min(1., dot(pos, pos));
    }
  }
  return .5 * lst(.09, .08, sqrt(sqrt(dropsMinDist)));
}

vec2 getCellTilt(float idx, float radius) {
  vec2 rand = hash22(vec2(idx + 31., idx * u_seed + 17.));
  float an = rand.x * TWO_PI;
  return vec2(cos(an), sin(an)) * mix(.3, 1.7, rand.y * rand.y) * mix(.7, 1., radius);
}

vec2 getCrumpleDetail(vec2 uv, float freq, float shift, float basePixel, out float depth) {
  depth = 0.;
  vec2 v = uv * freq;
  float pixel = .9 * freq * basePixel;
  vec2 base = floor(v);
  float n1 = 9., n2 = 9.;
  vec2 s1 = vec2(0.), s2 = vec2(0.), q1 = vec2(0.), q2 = vec2(0.);

  for (int y = -1; y <= 1; y++) {
    for (int x = -1; x <= 1; x++) {
      vec2 cell = base + vec2(float(x), float(y));
      vec2 q = hash22(vec2(cell.y * 1.9 + 3.1 + shift, cell.x * 1.3 + .11 * u_seed));
      float keep = .8;
      if (q.y > keep) continue;

      vec2 r = hash22(vec2(cell.x + .37 * u_seed + shift + 11.1, cell.y - .21 * u_seed + 5.7));
      vec2 s = cell + .06 + .88 * r;

      vec2 d = v - s;
      float dsq = dot(d, d);
      if (dsq < n1) {
        n2 = n1;
        s2 = s1;
        q2 = q1;
        n1 = dsq;
        s1 = s;
        q1 = q;
      } else if (dsq < n2) {
        n2 = dsq;
        s2 = s;
        q2 = q;
      }
    }
  }

  if (n1 > 8.) return vec2(0.);

  float an1 = q1.x * TWO_PI, mag1 = q1.y / .8;
  vec2 t1 = vec2(cos(an1), sin(an1)) * mix(.3, 1.7, mag1 * mag1);
  float an2 = q2.x * TWO_PI, mag2 = q2.y / .8;
  vec2 t2 = vec2(cos(an2), sin(an2)) * mix(.3, 1.7, mag2 * mag2);

  vec2 span = s1 - s2;
  float spanLen = max(length(span), 1e-4);
  float toEdge = (n2 - n1) / (2. * spanLen);

  float pair = hash21(s1 + s2 + 1.7 * abs(s1 - s2));
  float pairSoft = .05 + .1 * step(pair, .4);
  float b = clamp(toEdge / max(1.5 * pixel, .5 * pairSoft), 0., 1.);
  b = b * b * (3. - 2. * b);
  float d1 = max(sqrt(n1), 1e-4);
  depth = .2 * d1;
  float shoulderAmt = max(0., 1. - toEdge / .42) * b;
  vec2 shoulder = vec2(0.);
  if (shoulderAmt > 0.) {
    float d2 = max(sqrt(n2), 1e-4);
    shoulder = shoulderAmt * ((v - s2) / d2 - (v - s1) / d1);
  }

  vec2 mid = .5 * (t1 + t2);
  return mid + (t1 - mid) * b + .9 * shoulder;
}

vec4 getCrumples(vec2 uv) {
  float crumpleN = max(2., floor(u_crumpleCount + .5));
  float near = 60000., nearB = 60000.;
  float idx = 0., rad = 0.;
  vec2 nearP = vec2(0.), nearPb = vec2(0.);
  vec4 seeds[${Af.maxCrumpleCount}];
  for (int i = 0; i < ${Af.maxCrumpleCount}; i++) {
    if (float(i) >= crumpleN) break;
    vec2 rand = hash22(vec2(float(i), float(i) * u_seed));
    float an = rand.x * TWO_PI;
    vec2 p = vec2(cos(an), sin(an)) * rand.y;
    seeds[i] = vec4(p, rand);

    vec2 d = uv - p;
    float dsq = dot(d, d);
    if (dsq < near) {
      nearB = near;
      nearPb = nearP;
      near = dsq;
      idx = float(i);
      rad = rand.y;
      nearP = p;
    } else if (dsq < nearB) {
      nearB = dsq;
      nearPb = p;
    }
  }
  float l = sqrt(near), lb = sqrt(nearB);
  vec2 dir = (uv - nearP) / max(l, 1e-4);
  float edge = lst(0., .5, lb - l);

  float shoulderLimit = l + .5;

  vec2 tilt = getCellTilt(idx, rad);
  float tiltSum = 1.;
  vec2 wide = vec2(0.);
  float wideSum = 0.;
  float toEdge = 9., edgeSoft = 0.;

  for (int i = 0; i < ${Af.maxCrumpleCount}; i++) {
    if (float(i) >= crumpleN) break;
    if (float(i) == idx) continue;
    vec4 seed = seeds[i];
    vec2 p = seed.xy;
    vec2 rand = seed.zw;

    vec2 d = uv - p;
    float dsq = dot(d, d);

    if (dsq < shoulderLimit * shoulderLimit) {
      float di = sqrt(dsq);
      float shoulder = lst(.5, 0., di - l);
      wide += shoulder * (d / max(di, 1e-4) - dir);
      wideSum += shoulder;
    }

    float pairSoft = .01 + .05 * step(.2, rand.x) + .3 * rand.y;
    float toBisector = (dsq - near) / (.2 * max(length(p - nearP), 1e-4));
    if (toBisector < toEdge) {
      toEdge = toBisector;
      edgeSoft = pairSoft;
    }

    float w = 1. - toBisector / pairSoft;
    if (w > 0.) {
      w *= w;
      tilt += w * getCellTilt(float(i), rand.y);
      tiltSum += w;
    }
  }

  float blend = clamp(toEdge / edgeSoft, 0., 1.);
  vec2 sharp = (1. - edge) * ((uv - nearPb) / max(lb, 1e-4) - dir);
  vec2 rounding = mix(sharp, wide / max(wideSum, 1.), min(2. * edgeSoft, 1.));
  float radial = l / max(l + toEdge, 1e-4);

  return vec4(tilt / tiltSum + rounding * blend * radial, .2 * l, edge);
}

void getFolds(vec2 coord, vec2 offset, vec2 count, vec2 noise, vec2 baseFwidth, out vec2 slope, out vec2 dark, out vec2 lift) {
  vec2 g = coord * count + .5 * offset + noise;
  vec2 dx = fract(g) - .5;
  vec2 adx = abs(dx);
  float foldRadius = .3;
  vec2 t = clamp(adx / foldRadius, 0., 1.);
  dark = t * t * (3. - 2. * t);
  lift = 1. - t;
  lift *= lift;

  vec2 crease = clamp(dx / max(count * baseFwidth, 1e-5), -1., 1.);
  slope = crease * (1. - dark);

  vec2 lineWidth = .02 * count * mix(vec2(2.5), vec2(.8), dark.yx) + .1 * noise;
  slope -= 1. - smoothstep(vec2(0.), lineWidth, adx);
}

void main() {

  vec2 patternUV = (v_imageUV - .5) * vec2(u_imageAspectRatio, 1.);
  float basePixel = max(length(dFdx(patternUV)), length(dFdy(patternUV)));
  vec2 baseFwidth = fwidth(patternUV);

  float pattern = 0.;

  float crumpleDepth = 0.;
  float wrinkleDepth = 0.;
  float foldDepth = 0.;
  float roughness = 0.;
  float fiber = 0.;
  float drops = 0.;

  float grazing = 0.7;
  float lightRad = radians(u_angle);
  vec2 lightDir = vec2(sin(lightRad), -cos(lightRad));
  float foldAngleInSector = mod(u_angle, 90.);
  float foldLightRad = radians(u_angle - foldAngleInSector + mix(12., 78., foldAngleInSector / 90.));
  vec2 foldLightDir = vec2(sin(foldLightRad), -cos(foldLightRad));
  vec2 relief = vec2(0.);
  vec2 foldSlope = vec2(0.);
  float reliefAmount = 0.;
  float foldInk = 1.;
  vec2 crumpleFlow = vec2(0.);

  vec2 warpNoise = vec2(0.);
  if (u_crumples > 0. || u_folds > 0. || u_wrinkles > 0.) {
    warpNoise = smoothNoise(patternUV * .1 + .2 + .6 * fract(.017 * u_seed)) - .5;
  }
  vec2 crumplesUV = (patternUV * .9) + .012 * warpNoise;

  if (u_crumples > 0.) {
    vec4 crumples = getCrumples(crumplesUV);

    vec2 crumpleTilt = .5 * u_crumples * crumples.xy;
    crumpleTilt -= .1 * max(dot(crumpleTilt, lightDir), 0.) * lightDir;
    relief += crumpleTilt;
    reliefAmount += .6 * u_crumples;
    crumpleFlow = crumples.w * crumpleTilt;

    crumpleDepth = clamp(5. * crumples.z, 0., 1.);
  }

  if (u_wrinkles > 0.) {
    float detailFreq = sizeScale(u_wrinkleSize, 10., 1.);
    float detailAmp = .2;
    vec2 detailGrad = vec2(0.);
    float detailDepth = 0., depthSum = 0.;
    for (int i = 0; i < 3; i++) {
      float layerDepth;
      detailGrad += detailAmp * getCrumpleDetail(crumplesUV, detailFreq, 31. * float(i), basePixel, layerDepth);
      detailDepth += detailAmp * layerDepth;
      depthSum += detailAmp;
      detailAmp *= (.5 + .2 * detailGrad.x);
      detailFreq *= 2.1;
    }

    vec2 detailTilt = 1.5 * u_wrinkles * detailGrad;
    detailTilt -= .65 * max(dot(detailTilt, lightDir), 0.) * lightDir;
    relief += detailTilt;
    reliefAmount += .6 * u_wrinkles;

    wrinkleDepth = clamp(5. * detailDepth / max(depthSum, 1e-4), 0., 1.);
  }

  if (u_folds > 0.) {
    vec2 foldOffset = vec2(1. - 2. * u_foldOffsetX, 1. - 2. * u_foldOffsetY);
    vec2 foldCount = vec2(sizeScale(u_foldSizeX, 3., .5), sizeScale(u_foldSizeY, 3., .5));
    vec2 foldNoise = .005 * warpNoise * foldCount;
    vec2 uv = patternUV + .03 * crumpleFlow;

    vec2 slope, dark, lift;
    getFolds(uv, foldOffset, foldCount, foldNoise, baseFwidth, slope, dark, lift);

    foldSlope = u_folds * slope;
    reliefAmount += 1. * u_folds;
    vec2 ink = mix(vec2(.96), vec2(1.), dark);
    float flatness = dark.x * dark.y;
    foldInk *= mix(1., ink.x * ink.y * mix(.5, .3, flatness), u_folds);

    foldDepth = u_folds * (lift.y * foldLightDir.y - lift.x * foldLightDir.x);
  }

  float unlit = cos(grazing);
  float lit = unlit;

  if (reliefAmount > 0.) {
    float lightFalloff = clamp(.5 + dot(v_imageUV - .5, lightDir), 0., 1.);
    float lightPower = mix(.5, 1., lightFalloff);
    float slope = clamp(dot(relief, lightDir) + dot(foldSlope, foldLightDir), -1.2, 1.2);
    lit = max(cos(slope + grazing), 0.);

    pattern += (clamp(reliefAmount, 0., 1.) * unlit + (lit - unlit)) * foldInk * lightPower;
  }

  patternUV += .04 * crumpleFlow;

  vec2 seedShift = floor(fract(u_seed * vec2(.7548776662, .5698402909)) * 50.) / 50.;

  if (u_roughness > 0.) {
    roughness = u_roughness * getRoughness(1000. * patternUV, lightDir, seedShift, basePixel);
    pattern += roughness;
  }

  if (u_fiber > 0.) {
    fiber = u_fiber * getFiber(50. * patternUV, seedShift, basePixel);
    pattern += fiber;
  }

  if (u_drops > 0.) {
    drops = u_drops * getDrops(patternUV * 10., seedShift);
  }

  pattern = clamp(pattern, 0., 1.);

  vec3 backColor = u_colorBack.rgb * u_colorBack.a;
  float backOpacity = u_colorBack.a;
  vec3 baseColor = u_colorPaper.rgb * u_colorPaper.a;
  float baseOpacity = u_colorPaper.a;
  vec3 shadowColor = u_colorShadow.rgb * u_colorShadow.a;
  float shadowOpacity = u_colorShadow.a;

  float notClipped = u_clip ? .1 : 1.;
  vec2 imageCenteredUV = v_imageUV - .5;
  float edgeDist = 2. * max(abs(imageCenteredUV.x), abs(imageCenteredUV.y));
  float wrinkleDistortion = mix(.38, .0175, smoothstep(0., 1., edgeDist));
  float scaleDistortion = .15 * u_crumples * (crumpleDepth - .5) + wrinkleDistortion * u_wrinkles * (wrinkleDepth - .5) + .05 * foldDepth;
  vec2 linearDistortion = notClipped * .002 * lightDir * drops;
  float radialDistortion = notClipped * .02 * (roughness + fiber);
  vec2 centeredUV = imageCenteredUV * (1. - u_distortion * scaleDistortion);
  centeredUV -= u_distortion * linearDistortion;
  vec2 imageUV = .5 + centeredUV * (1. - abs(u_distortion) * radialDistortion * dot(centeredUV, centeredUV));

  vec3 color = shadowColor * pattern;
  float opacity = shadowOpacity * pattern;
  color += baseColor * (1. - opacity);
  opacity += baseOpacity * (1. - opacity);

  if (u_isImage) {
    float frame = getUvFrame(imageUV);
    vec4 image = texture(u_image, imageUV);
    image.rgb /= max(image.a, .0001);
    frame *= image.a;

    float maxC = max(max(image.r, image.g), image.b);
    float minC = min(min(image.r, image.g), image.b);
    float sat = maxC > 0. ? (maxC - minC) / maxC : 0.;
    float midC = image.r + image.g + image.b - maxC - minC;
    float secondaryness = maxC > minC ? (midC - minC) / (maxC - minC) : 0.;
    float satDampen = sat * (1. - .5 * secondaryness);
    float darkDampen = 1. - dot(vec3(.2126, .7152, .0722), image.rgb);
    float dampen = mix(0., .7, u_blending) * max(satDampen, darkDampen);

    vec3 paper = vec3(1.) - opacity + color;
    vec3 pic = image.rgb * paper * u_blending + image.rgb * (1. - u_blending);
    pic = mix(pic, vec3(1.), .6 * pow(dampen, 2. + 3. * pattern));

    color = mix(color, pic, frame);
    opacity = frame + opacity * (1. - frame);

    if (u_clip) {
      color *= frame;
      opacity *= frame;
    }
  }

  color *= mix(vec3(1.), .5 * u_colorShadow.rgb, drops * shadowOpacity);

  color += backColor * (1. - opacity);
  opacity += backOpacity * (1. - opacity);

  fragColor = vec4(color, opacity);
}
`;var W1=`#version 300 es
precision mediump float;

uniform float u_time;

uniform vec4 u_colorBack;
uniform vec4 u_colorHighlight;

uniform sampler2D u_image;
uniform float u_imageAspectRatio;

uniform float u_size;
uniform float u_highlights;
uniform float u_layering;
uniform float u_edges;
uniform float u_caustic;
uniform float u_waves;

in vec2 v_imageUV;

out vec4 fragColor;

${ie}
${He}
${Mr}

float getUvFrame(vec2 uv) {
  float aax = 2. * fwidth(uv.x);
  float aay = 2. * fwidth(uv.y);

  float left   = smoothstep(0., aax, uv.x);
  float right = 1.0 - smoothstep(1. - aax, 1., uv.x);
  float bottom = smoothstep(0., aay, uv.y);
  float top = 1.0 - smoothstep(1. - aay, 1., uv.y);

  return left * right * bottom * top;
}

mat2 rotate2D(float r) {
  return mat2(cos(r), sin(r), -sin(r), cos(r));
}

float getCausticNoise(vec2 uv, float t, float scale) {
  vec2 n = vec2(.1);
  vec2 N = vec2(.1);
  mat2 m = rotate2D(.5);
  for (int j = 0; j < 6; j++) {
    uv *= m;
    n *= m;
    vec2 q = uv * scale + float(j) + n + (.5 + .5 * float(j)) * (mod(float(j), 2.) - 1.) * t;
    n += sin(q);
    N += cos(q) / scale;
    scale *= 1.1;
  }
  return (N.x + N.y + 1.);
}

void main() {
  vec2 imageUV = v_imageUV;
  vec2 patternUV = v_imageUV - .5;
  patternUV = (patternUV * vec2(u_imageAspectRatio, 1.));
  patternUV /= (.01 + .09 * u_size);

  float t = u_time;

  float wavesNoise = snoise((.3 + .1 * sin(t)) * .1 * patternUV + vec2(0., .4 * t));

  float causticNoise = getCausticNoise(patternUV + u_waves * vec2(1., -1.) * wavesNoise, 2. * t, 1.5);

  if (u_layering > 0.) {
    causticNoise += u_layering * getCausticNoise(patternUV + 2. * u_waves * vec2(1., -1.) * wavesNoise, 1.5 * t, 2.);
  }
  causticNoise = causticNoise * causticNoise;

  float edgesDistortion = smoothstep(0., .1, imageUV.x);
  edgesDistortion *= smoothstep(0., .1, imageUV.y);
  edgesDistortion *= (smoothstep(1., 1.1, imageUV.x) + (1.0 - smoothstep(.8, .95, imageUV.x)));
  edgesDistortion *= (1.0 - smoothstep(.9, 1., imageUV.y));
  edgesDistortion = mix(edgesDistortion, 1., u_edges);

  float causticNoiseDistortion = .02 * causticNoise * edgesDistortion;

  float wavesDistortion = .1 * u_waves * wavesNoise;

  imageUV += vec2(wavesDistortion, -wavesDistortion);
  imageUV += (u_caustic * causticNoiseDistortion);

  float frame = getUvFrame(imageUV);

  vec4 image = texture(u_image, imageUV);
  vec4 backColor = u_colorBack;
  backColor.rgb *= backColor.a;

  vec3 color = backColor.rgb * (1. - image.a * frame) + image.rgb * frame;
  float opacity = backColor.a + image.a * frame;

  float hightlight = .025 * u_highlights * causticNoise;
  hightlight *= u_colorHighlight.a;
  color = mix(color, u_colorHighlight.rgb, .05 * u_highlights * causticNoise * u_colorHighlight.a);
  opacity += hightlight;

  color += hightlight * (.5 + .5 * wavesNoise);
  opacity += hightlight * (.5 + .5 * wavesNoise);

  opacity = clamp(opacity, 0., 1.);

  fragColor = vec4(color, opacity);
}
`;var q1=`#version 300 es
precision mediump float;

uniform vec2 u_resolution;
uniform float u_pixelRatio;

uniform vec4 u_colorBack;
uniform vec4 u_colorShadow;
uniform vec4 u_colorHighlight;

uniform sampler2D u_image;
uniform float u_imageAspectRatio;

uniform float u_size;
uniform float u_shadows;
uniform float u_angle;
uniform float u_stretch;
uniform float u_shape;
uniform float u_distortion;
uniform float u_highlights;
uniform float u_distortionShape;
uniform float u_shift;
uniform float u_blur;
uniform float u_edges;
uniform float u_marginLeft;
uniform float u_marginRight;
uniform float u_marginTop;
uniform float u_marginBottom;
uniform float u_grainMixer;
uniform float u_grainOverlay;

in vec2 v_imageUV;

out vec4 fragColor;

${ie}
${He}
${jt}

float valueNoise(vec2 st) {
  vec2 i = floor(st);
  vec2 f = fract(st);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  vec2 u = f * f * (3.0 - 2.0 * f);
  float x1 = mix(a, b, u.x);
  float x2 = mix(c, d, u.x);
  return mix(x1, x2, u.y);
}

float getUvFrame(vec2 uv, float softness) {
  float aax = 2. * fwidth(uv.x);
  float aay = 2. * fwidth(uv.y);
  float left   = smoothstep(0., aax + softness, uv.x);
  float right  = 1. - smoothstep(1. - softness - aax, 1., uv.x);
  float bottom = smoothstep(0., aay + softness, uv.y);
  float top    = 1. - smoothstep(1. - softness - aay, 1., uv.y);
  return left * right * bottom * top;
}

const int MAX_RADIUS = 50;
vec4 getBlur(sampler2D tex, vec2 uv, vec2 texelSize, vec2 dir, float sigma) {
  if (sigma <= .5) return texture(tex, uv);
  int radius = int(min(float(MAX_RADIUS), ceil(3.0 * sigma)));

  float twoSigma2 = 2.0 * sigma * sigma;
  float gaussianNorm = 1.0 / sqrt(TWO_PI * sigma * sigma);

  vec4 sum = texture(tex, uv) * gaussianNorm;
  float weightSum = gaussianNorm;

  for (int i = 1; i <= MAX_RADIUS; i++) {
    if (i > radius) break;

    float x = float(i);
    float w = exp(-(x * x) / twoSigma2) * gaussianNorm;

    vec2 offset = dir * texelSize * x;
    vec4 s1 = texture(tex, uv + offset);
    vec4 s2 = texture(tex, uv - offset);

    sum += (s1 + s2) * w;
    weightSum += 2.0 * w;
  }

  return sum / weightSum;
}

vec2 rotateAspect(vec2 p, float a, float aspect) {
  p.x *= aspect;
  p = rotate(p, a);
  p.x /= aspect;
  return p;
}

float smoothFract(float x) {
  float f = fract(x);
  float w = fwidth(x);

  float edge = abs(f - 0.5) - 0.5;
  float band = smoothstep(-w, w, edge);

  return mix(f, 1.0 - f, band);
}

float marginMask(float t, float marginStart, float marginEnd, float edgeFrom, float edgeTo, float shift) {
  float fromStart = smoothstep(marginStart + edgeFrom, marginStart + edgeTo, t + shift);
  float fromEnd = smoothstep(marginEnd + edgeFrom, marginEnd + edgeTo, 1. - t + shift);
  return marginStart + marginEnd > 1. ? fromStart + fromEnd - fromStart * fromEnd : fromStart * fromEnd;
}

void main() {

  float patternRotation = -u_angle * PI / 180.;
  float patternSize = u_size <= 1. ? mix(200., 5., u_size) : 5. / u_size;
  float aaSize = min(u_size, 1.);

  vec2 uv = v_imageUV;

  vec2 uvMask = gl_FragCoord.xy / u_resolution.xy;
  float sw = .005;
  float mask =
  marginMask(uvMask.x, u_marginLeft, u_marginRight, 0., sw, sw) *
  marginMask(uvMask.y, u_marginBottom, u_marginTop, 0., sw, sw);
  float maskOuter =
  marginMask(uvMask.x, u_marginLeft, u_marginRight, -sw, 0., sw) *
  marginMask(uvMask.y, u_marginBottom, u_marginTop, -sw, 0., sw);
  float maskStroke = maskOuter - mask;
  float maskInner =
  marginMask(uvMask.x, u_marginLeft, u_marginRight, -2. * sw, 0., 0.) *
  marginMask(uvMask.y, u_marginBottom, u_marginTop, -2. * sw, 0., 0.);
  float maskStrokeInner = maskInner - mask;

  uv -= .5;
  uv *= patternSize;
  uv = rotateAspect(uv, patternRotation, u_imageAspectRatio);

  float curve = 0.;
  float patternY = uv.y / u_imageAspectRatio;
  if (u_shape > 4.5) {
    // pattern
    curve = .5 + .5 * sin(.5 * PI * uv.x) * cos(.5 * PI * patternY);
  } else if (u_shape > 3.5) {
    // zigzag
    curve = 10. * abs(fract(.1 * patternY) - .5);
  } else if (u_shape > 2.5) {
    // wave
    curve = 4. * sin(.23 * patternY);
  } else if (u_shape > 1.5) {
    // lines irregular
    curve = .5 + .5 * sin(.5 * uv.x) * sin(1.7 * uv.x);
  } else {
    // lines
  }

  vec2 UvToFract = uv + curve;
  vec2 fractOrigUV = fract(uv);
  vec2 floorOrigUV = floor(uv);

  float x = smoothFract(UvToFract.x);
  float xNonSmooth = fract(UvToFract.x) + .0001;

  float highlightsWidth = 2. * max(.001, fwidth(UvToFract.x));
  highlightsWidth += 2. * maskStrokeInner;
  float highlights = smoothstep(0., highlightsWidth, xNonSmooth);
  highlights *= smoothstep(1., 1. - highlightsWidth, xNonSmooth);
  highlights = 1. - highlights;
  highlights *= u_highlights;
  highlights = clamp(highlights, 0., 1.);
  highlights *= mask;

  float shadows = pow(x, 1.3);
  float distortion = 0.;
  float fadeX = 1.;
  float frameFade = 0.;

  float aa = fwidth(xNonSmooth);
  aa = max(aa, fwidth(uv.x));
  aa = max(aa, fwidth(UvToFract.x));
  aa = max(aa, .0001);

  if (u_distortionShape == 1.) {
    distortion = -pow(1.5 * x, 3.);
    distortion += (.5 - u_shift);

    frameFade = pow(1.5 * x, 3.);
    aa = max(.2, aa);
    aa += mix(.2, 0., aaSize);
    fadeX = smoothstep(0., aa, xNonSmooth) * smoothstep(1., 1. - aa, xNonSmooth);
    distortion = mix(.5, distortion, fadeX);
  } else if (u_distortionShape == 2.) {
    distortion = 2. * pow(x, 2.);
    distortion -= (.5 + u_shift);

    frameFade = pow(abs(x - .5), 4.);
    aa = max(.2, aa);
    aa += mix(.2, 0., aaSize);
    fadeX = smoothstep(0., aa, xNonSmooth) * smoothstep(1., 1. - aa, xNonSmooth);
    distortion = mix(.5, distortion, fadeX);
    frameFade = mix(1., frameFade, .5 * fadeX);
  } else if (u_distortionShape == 3.) {
    distortion = pow(2. * (xNonSmooth - .5), 6.);
    distortion -= .25;
    distortion -= u_shift;

    frameFade = 1. - 2. * pow(abs(x - .4), 2.);
    aa = .15;
    aa += mix(.1, 0., aaSize);
    fadeX = smoothstep(0., aa, xNonSmooth) * smoothstep(1., 1. - aa, xNonSmooth);
    frameFade = mix(1., frameFade, fadeX);

  } else if (u_distortionShape == 4.) {
    x = xNonSmooth;
    distortion = sin((x + .25) * TWO_PI);
    shadows = .5 + .5 * asin(distortion) / (.5 * PI);
    distortion *= .5;
    distortion -= u_shift;
    frameFade = .5 + .5 * sin(x * TWO_PI);
  } else if (u_distortionShape == 5.) {
    distortion -= pow(abs(x), .2) * x;
    distortion += .33;
    distortion -= 3. * u_shift;
    distortion *= .33;

    frameFade = .3 * (smoothstep(.0, 1., x));
    shadows = pow(x, 2.5);

    aa = max(.1, aa);
    aa += mix(.1, 0., aaSize);
    fadeX = smoothstep(0., aa, xNonSmooth) * smoothstep(1., 1. - aa, xNonSmooth);
    distortion *= fadeX;
  }

  vec2 dudx = dFdx(v_imageUV);
  vec2 dudy = dFdy(v_imageUV);
  vec2 grainUV = v_imageUV - .5;
  grainUV *= (.8 / vec2(length(dudx), length(dudy)));
  grainUV += .5;
  if (u_grainMixer > 0.) {
    float grain = valueNoise(grainUV);
    grain = smoothstep(.4, .7, grain);
    grain *= u_grainMixer;
    distortion = mix(distortion, 0., grain);
  }

  shadows = min(shadows, 1.);
  shadows += maskStrokeInner;
  shadows *= mask;
  shadows = min(shadows, 1.);
  shadows *= pow(u_shadows, 2.);
  shadows = clamp(shadows, 0., 1.);

  distortion *= 3. * u_distortion;
  frameFade *= u_distortion;

  fractOrigUV.x += distortion;
  floorOrigUV = rotateAspect(floorOrigUV, -patternRotation, u_imageAspectRatio);
  fractOrigUV = rotateAspect(fractOrigUV, -patternRotation, u_imageAspectRatio);

  uv = (floorOrigUV + fractOrigUV) / patternSize;
  uv += pow(maskStroke, 4.);

  uv += vec2(.5);

  uv = mix(v_imageUV, uv, smoothstep(0., .7, mask));
  float blur = mix(0., 50., u_blur);
  blur = mix(0., blur, smoothstep(.5, 1., mask));

  float edgeDistortion = mix(.0, .04, u_edges);
  edgeDistortion += .06 * frameFade * u_edges;
  edgeDistortion *= mask;
  float frame = getUvFrame(uv, edgeDistortion);

  float stretch = 1. - smoothstep(0., .5, xNonSmooth) * smoothstep(1., 1. - .5, xNonSmooth);
  stretch = pow(stretch, 2.);
  stretch *= mask;
  stretch *= getUvFrame(uv, .1 + .05 * mask * frameFade);
  uv.y = mix(uv.y, .5, u_stretch * stretch);

  vec4 image = getBlur(u_image, uv, 1. / u_resolution / u_pixelRatio, vec2(0., 1.), blur);
  vec4 backColor = u_colorBack;
  backColor.rgb *= backColor.a;
  vec4 highlightColor = u_colorHighlight;
  highlightColor.rgb *= highlightColor.a;
  vec4 shadowColor = u_colorShadow;

  vec3 color = highlightColor.rgb * highlights;
  float opacity = highlightColor.a * highlights;

  shadows = mix(shadows * shadowColor.a, 0., highlights);
  color = mix(color, shadowColor.rgb * shadowColor.a, .5 * shadows);
  color += .5 * pow(shadows, .5) * shadowColor.rgb;
  opacity += shadows;
  color = clamp(color, vec3(0.), vec3(1.));
  opacity = clamp(opacity, 0., 1.);

  color += image.rgb * (1. - opacity) * frame;
  opacity += image.a * (1. - opacity) * frame;

  color += backColor.rgb * (1. - opacity);
  opacity += backColor.a * (1. - opacity);

  if (u_grainOverlay > 0.) {
    float grainOverlay = valueNoise(rotate(grainUV, 1.) + vec2(3.));
    grainOverlay = mix(grainOverlay, valueNoise(rotate(grainUV, 2.) + vec2(-1.)), .5);
    grainOverlay = pow(grainOverlay, 1.3);

    float grainOverlayV = grainOverlay * 2. - 1.;
    vec3 grainOverlayColor = vec3(step(0., grainOverlayV));
    float grainOverlayStrength = (u_grainOverlay <= 1. ? u_grainOverlay : sqrt(u_grainOverlay)) * abs(grainOverlayV);
    grainOverlayStrength = pow(grainOverlayStrength, .8);
    grainOverlayStrength *= mask;
    color = mix(color, grainOverlayColor, min(1., .35 * grainOverlayStrength));

    opacity += .5 * grainOverlayStrength;
  }
  opacity = clamp(opacity, 0., 1.);

  fragColor = vec4(color, opacity);
}
`,Ef={lines:1,linesIrregular:2,wave:3,zigzag:4,pattern:5},Rf={prism:1,lens:2,contour:3,cascade:4,flat:5};var X1=`#version 300 es
precision mediump float;

uniform vec2 u_resolution;
uniform float u_pixelRatio;
uniform float u_originX;
uniform float u_originY;
uniform float u_fit;

uniform float u_scale;
uniform float u_rotation;
uniform float u_offsetX;
uniform float u_offsetY;

uniform vec4 u_colorFront;
uniform vec4 u_colorBack;
uniform vec4 u_colorHighlight;

uniform sampler2D u_image;
uniform float u_imageAspectRatio;

uniform float u_type;
uniform float u_pxSize;
uniform bool u_originalColors;
uniform bool u_inverted;
uniform float u_colorSteps;

out vec4 fragColor;

vec4 sampleImage(vec2 uv) {
  vec4 image = texture(u_image, uv);
  image.rgb /= max(image.a, .0001);
  return image;
}


${jt}
${ie}

float getUvFrame(vec2 uv, vec2 pad) {
  float aa = 0.0001;

  float left   = smoothstep(-pad.x, -pad.x + aa, uv.x);
  float right  = smoothstep(1.0 + pad.x, 1.0 + pad.x - aa, uv.x);
  float bottom = smoothstep(-pad.y, -pad.y + aa, uv.y);
  float top    = smoothstep(1.0 + pad.y, 1.0 + pad.y - aa, uv.y);

  return left * right * bottom * top;
}

vec2 getImageUV(vec2 uv) {
  vec2 boxOrigin = vec2(.5 - u_originX, u_originY - .5);
  float r = u_rotation * PI / 180.;
  mat2 graphicRotation = mat2(cos(r), sin(r), -sin(r), cos(r));
  vec2 graphicOffset = vec2(-u_offsetX, u_offsetY);

  vec2 imageBoxSize;
  if (u_fit == 1.) { // contain
    imageBoxSize.x = min(u_resolution.x / u_imageAspectRatio, u_resolution.y) * u_imageAspectRatio;
  } else if (u_fit == 2.) { // cover
    imageBoxSize.x = max(u_resolution.x / u_imageAspectRatio, u_resolution.y) * u_imageAspectRatio;
  } else {
    imageBoxSize.x = min(10.0, 10.0 / u_imageAspectRatio * u_imageAspectRatio);
  }
  imageBoxSize.y = imageBoxSize.x / u_imageAspectRatio;
  vec2 imageBoxScale = u_resolution.xy / imageBoxSize;

  vec2 imageUV = uv;
  imageUV *= imageBoxScale;
  imageUV += boxOrigin * (imageBoxScale - 1.);
  imageUV += graphicOffset;
  imageUV /= u_scale;
  imageUV.x *= u_imageAspectRatio;
  imageUV = graphicRotation * imageUV;
  imageUV.x /= u_imageAspectRatio;

  imageUV += .5;
  imageUV.y = 1. - imageUV.y;

  return imageUV;
}

const int bayer2x2[4] = int[4](0, 2, 3, 1);
const int bayer4x4[16] = int[16](
0, 8, 2, 10,
12, 4, 14, 6,
3, 11, 1, 9,
15, 7, 13, 5
);

const int bayer8x8[64] = int[64](
0, 32, 8, 40, 2, 34, 10, 42,
48, 16, 56, 24, 50, 18, 58, 26,
12, 44, 4, 36, 14, 46, 6, 38,
60, 28, 52, 20, 62, 30, 54, 22,
3, 35, 11, 43, 1, 33, 9, 41,
51, 19, 59, 27, 49, 17, 57, 25,
15, 47, 7, 39, 13, 45, 5, 37,
63, 31, 55, 23, 61, 29, 53, 21
);

float getBayerValue(vec2 uv, int size) {
  ivec2 pos = ivec2(fract(uv / float(size)) * float(size));
  int index = pos.y * size + pos.x;

  if (size == 2) {
    return float(bayer2x2[index]) / 4.0;
  } else if (size == 4) {
    return float(bayer4x4[index]) / 16.0;
  } else if (size == 8) {
    return float(bayer8x8[index]) / 64.0;
  }
  return 0.0;
}


void main() {

  float pxSize = u_pxSize * u_pixelRatio;
  vec2 pxSizeUV = gl_FragCoord.xy - .5 * u_resolution;
  pxSizeUV /= pxSize;
  vec2 canvasPixelizedUV = (floor(pxSizeUV) + .5) * pxSize;
  vec2 normalizedUV = canvasPixelizedUV / u_resolution;

  vec2 imageUV = getImageUV(normalizedUV);
  vec2 ditheringNoiseUV = canvasPixelizedUV;
  vec4 image = sampleImage(imageUV);
  float frame = getUvFrame(imageUV, pxSize / u_resolution);

  int type = int(floor(u_type));
  float dithering = 0.0;

  float lum = dot(vec3(.2126, .7152, .0722), image.rgb);
  lum = u_inverted ? (1. - lum) : lum;

  switch (type) {
    case 1: {
      dithering = step(hash21(ditheringNoiseUV), lum);
    } break;
    case 2:
    dithering = getBayerValue(pxSizeUV, 2);
    break;
    case 3:
    dithering = getBayerValue(pxSizeUV, 4);
    break;
    default :
    dithering = getBayerValue(pxSizeUV, 8);
    break;
  }

  float colorSteps = max(floor(u_colorSteps), 1.);
  vec3 color = vec3(0.0);
  float opacity = 1.;

  dithering -= .5;
  float brightness = clamp(lum + dithering / colorSteps, 0.0, 1.0);
  brightness = mix(0.0, brightness, frame);
  brightness = mix(0.0, brightness, image.a);
  float quantLum = floor(brightness * colorSteps + 0.5) / colorSteps;
  quantLum = mix(0.0, quantLum, frame);

  if (u_originalColors == true) {
    vec3 normColor = image.rgb / max(lum, 0.001);
    color = normColor * quantLum;

    float quantAlpha = floor(image.a * colorSteps + 0.5) / colorSteps;
    opacity = mix(quantLum, 1., quantAlpha);
  } else {
    vec3 fgColor = u_colorFront.rgb * u_colorFront.a;
    float fgOpacity = u_colorFront.a;
    vec3 bgColor = u_colorBack.rgb * u_colorBack.a;
    float bgOpacity = u_colorBack.a;
    vec3 hlColor = u_colorHighlight.rgb * u_colorHighlight.a;
    float hlOpacity = u_colorHighlight.a;

    fgColor = mix(fgColor, hlColor, step(1.02 - .02 * u_colorSteps, brightness));
    fgOpacity = mix(fgOpacity, hlOpacity, step(1.02 - .02 * u_colorSteps, brightness));

    color = fgColor * quantLum;
    opacity = fgOpacity * quantLum;
    color += bgColor * (1.0 - opacity);
    opacity += bgOpacity * (1.0 - opacity);
  }

  fragColor = vec4(color, opacity);
}
`;var Q1={maxSamples:50},$1=`#version 300 es
precision mediump float;

uniform sampler2D u_image;
uniform float u_imageAspectRatio;
uniform float u_spread;
uniform float u_bias;
uniform float u_angle;
uniform float u_perspective;
uniform float u_count;
uniform float u_dispersion;
uniform float u_dispersionShift;
uniform float u_dispersionColor;
uniform float u_focusCenter;
uniform float u_focusEdges;
uniform float u_swirl;
uniform float u_noise;
uniform float u_noiseFrequency;
uniform float u_noiseOffset;
uniform float u_lensBulge;
uniform float u_lensCircle;
uniform float u_grainMixer;
uniform float u_grainOverlay;
uniform float u_imageX;
uniform float u_imageY;

in vec2 v_imageUV;

out vec4 fragColor;

${ie}
${jt}
${He}

float valueNoise(vec2 st) {
  vec2 i = floor(st);
  vec2 f = fract(st);
  float a = hash21(i);
  float b = hash21(i + vec2(1., 0.));
  float c = hash21(i + vec2(0., 1.));
  float d = hash21(i + vec2(1., 1.));
  vec2 u = f * f * (3. - 2. * f);
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float getUvFrame(vec2 uv) {
  vec2 invAA = 1. / clamp(fwidth(uv), 1e-5, .02);
  vec2 lo = clamp(uv * invAA + .5, 0., 1.);
  vec2 hi = clamp((1. - uv) * invAA + .5, 0., 1.);
  return lo.x * hi.x * lo.y * hi.y;
}

vec4 sampleOverWhite(vec2 uv) {
  vec4 img = texture(u_image, uv);
  float frame = getUvFrame(uv);
  float cover = img.a * frame;
  return vec4(1. - cover + img.rgb * frame, cover);
}

vec3 hueColor(float hue) {
  vec3 rgb = clamp(abs(mod(hue * 6. + vec3(0., 4., 2.), 6.) - 3.) - 1., 0., 1.);
  rgb = rgb * rgb * (3. - 2. * rgb);
  return rgb;
}
                                            
float boxInradius() {
  return .5 * min(u_imageAspectRatio, 1.);
}

float boxOutradius() {
  return .5 * length(vec2(u_imageAspectRatio, 1.));
}

float spreadReach() {
  float spread = abs(u_spread);
  return .7 * pow(spread, 1.3 + 2.7 * spread);
}

float innerCircleMask(float radius, float inradius) {
  return 1. - smoothstep(.5 * inradius, 1.1 * inradius, radius);
}

float dispersionCurve(float t, float biasPow) {
  float mirroredT = u_bias < 0. ? 1. - t : t;
  float curved = pow(mirroredT, biasPow);
  return u_bias < 0. ? 1. - curved : curved;
}

vec2 getSpread(vec2 fromCenter, float radius, vec2 warpedUV, float edgeAA, float inradius, float outradius, float reach, out float outStrength) {
  float angleRad = radians(u_angle);
  vec2 uniformDir = vec2(cos(angleRad), sin(angleRad));

  float invInradius = 1. / inradius;
  vec2 radialDir = fromCenter * invInradius;
  float maxLen = (outradius + reach) * invInradius;
  float radialLen = radius * invInradius;
  if (radialLen > maxLen) radialDir *= maxLen / radialLen;
  vec2 spreadDir = mix(uniformDir, radialDir, u_perspective);

  float bandProximity = smoothstep(inradius * .8, inradius, radius);
  float lensCircleMaxing = bandProximity * u_lensCircle * u_lensCircle * u_lensCircle;
  spreadDir = mix(spreadDir, radialDir, lensCircleMaxing);

  vec2 warpedAbs = abs(warpedUV - .5);
  float inner = mix(1., smoothstep(0., mix(inradius, outradius, u_focusCenter), radius), u_focusCenter);
  float boxDist = max(warpedAbs.x, warpedAbs.y) * 2.;
  float outer = mix(1., 1. - min(boxDist, 1.), u_focusEdges);
  float strength = inner * outer;

  strength *= mix(1., mix(.15, .03, max(-u_lensBulge, 0.)), lensCircleMaxing);

  vec2 outside = max(warpedAbs - .5, 0.);
  float margin = max(reach * length(spreadDir) * (1. - u_lensCircle), edgeAA);
  strength *= 1. - smoothstep(0., margin, length(outside));

  outStrength = strength;
  vec2 axis = spreadDir * (reach * strength);

  if (u_noise > 0.) {
    float turn = (valueNoise(fromCenter * u_noiseFrequency * 18. + u_noiseOffset * 30.) - .5) * 2. * u_noise;
    float cs = cos(turn), sn = sin(turn);
    axis = mat2(cs, -sn, sn, cs) * axis;
  }

  axis.x /= u_imageAspectRatio;
  return axis;
}

vec2 lensWarp(vec2 fromCenter, float radius, float inradius, out float bulgeFade) {
  bulgeFade = 1.;
  if (u_lensBulge == 0. && u_lensCircle <= 0.) return fromCenter;
  if (radius < 1e-5) return fromCenter;
  
  float r = radius;

  if (u_lensBulge != 0.) {
    float rn = radius / inradius;
    float bulge = abs(u_lensBulge) * (u_lensBulge > 0. ? 1.4 : 1.2);
    if (u_lensBulge > 0.) bulgeFade = 1. - smoothstep(1.45, 1.53, rn * bulge);
    float map = u_lensBulge > 0.
      ? tan(min(rn * bulge, 1.53)) / tan(bulge)
      : atan(rn * tan(bulge)) / bulge;
    float bulgeScale = map / rn;
    fromCenter *= bulgeScale;
    r *= bulgeScale;
  }

  if (u_lensCircle > 0.) {
    vec2 dir = fromCenter / max(r, 1e-5);
    vec2 halfBox = vec2(u_imageAspectRatio, 1.) * .5;
    float rBox = min(halfBox.x / max(abs(dir.x), 1e-4), halfBox.y / max(abs(dir.y), 1e-4));
    float band = inradius * mix(.03, .2, .5 * (u_lensBulge + 1.));
    float innerEdge = inradius - band;
    float over = smoothstep(0., 1., (r - innerEdge) / band);
    float g = r + (rBox - inradius) * pow(over, 14.);
    fromCenter = dir * mix(r, g, u_lensCircle);
  }

  return fromCenter;
}

void main() {
  vec2 uv = v_imageUV;

  float invAspect = 1. / u_imageAspectRatio;
  float inradius = boxInradius();
  float outradius = boxOutradius();
  float reach = spreadReach();

  vec2 fromCenter = uv - .5;
  fromCenter.x *= u_imageAspectRatio;
  float radius = length(fromCenter);

  float bulgeFade;
  vec2 warpedFromCenter = lensWarp(fromCenter, radius, inradius, bulgeFade);
  vec2 baseUV = vec2(warpedFromCenter.x * invAspect, warpedFromCenter.y) + .5;

  vec2 baseDerivative = fwidth(baseUV);
  float edgeAA = clamp(2. * max(baseDerivative.x, baseDerivative.y), .001, .02);

  float spreadStrength;
  vec2 spreadAxis = getSpread(fromCenter, radius, baseUV, edgeAA, inradius, outradius, reach, spreadStrength);
  if (u_spread < 0.) spreadAxis = -spreadAxis;

  vec2 grainUV = vec2(0.);
  if (u_grainMixer > 0. || u_grainOverlay > 0.) {
    vec2 dudx = dFdx(v_imageUV);
    vec2 dudy = dFdy(v_imageUV);
    grainUV = (v_imageUV - .5) * (.8 / vec2(length(dudx), length(dudy))) + .5;
  }

  if (u_grainMixer > 0.) {
    float grainSeed = valueNoise(grainUV);
    vec2 jit = fract(grainSeed * vec2(157.31, 113.57)) * 2. - 1.;
    spreadAxis += jit * .3 * u_grainMixer * length(spreadAxis);
  }

  float count = floor(u_count);
  int countInteger = int(count);

  float invCount = 1. / count;
  float invSpan = 1. / max(count - 1., 1.);
  float hueBase = u_dispersionColor + .5;
  float biasPower = 1. + 2. * abs(u_bias);
  vec2 tapBias = .5 - vec2(u_imageX, u_imageY);

  float centerAmount = clamp(1. - u_dispersionShift, 0., 1.);
  float edgesAmount = clamp(1. + u_dispersionShift, 0., 1.);
  float shiftCircle = exp2(u_dispersionShift - clamp(u_dispersionShift, -1., 1.));
  float dispersion = u_dispersion * mix(edgesAmount, centerAmount, innerCircleMask(radius, inradius * shiftCircle));
  float dispersionPower = pow(dispersion, .8);

  float warpedRadius = length(warpedFromCenter);
  float swirlAngle = u_swirl * .4 * PI * spreadStrength * u_spread * min(1., inradius / max(warpedRadius, 1e-4));

  vec3 colorSum = vec3(0.);
  vec3 weightSum = vec3(0.);
  float coverSum = 0.;

  for (int i = 0; i < ${Q1.maxSamples}; i++) {
    if (i >= countInteger) break;

    float layer = float(i);
    float hue = hueBase + layer * invCount;

    float spread = layer * invSpan;
    if (u_bias != 0.) spread = dispersionCurve(spread, biasPower);

    // mix(axis, -axis, spread) is axis scaled by the signed position along the fan
    float fanPos = 1. - 2. * spread;
    vec2 tapUV = baseUV + spreadAxis * fanPos - .5;

    if (u_swirl != 0.) {
      tapUV.x *= u_imageAspectRatio;
      tapUV = rotate(tapUV, swirlAngle * fanPos);
      tapUV.x *= invAspect;
    }

    vec4 tap = sampleOverWhite(tapUV + tapBias);
    vec3 weight = 1. - dispersionPower * hueColor(hue);

    colorSum += tap.rgb * weight;
    weightSum += weight;
    coverSum += tap.a;
  }

  vec3 color = colorSum / max(weightSum, 1e-4);
  float coverAvg = coverSum * invCount;

  float ground = min(color.r, min(color.g, color.b));
  float alpha = max(coverAvg, 1. - ground);
  vec3 premult = max(color - (1. - alpha), 0.);
  fragColor = vec4(premult, alpha) * bulgeFade;

  if (u_grainOverlay > 0.) {
    float grain = valueNoise(rotate(grainUV, 1.) + vec2(3.));
    grain = mix(grain, valueNoise(rotate(grainUV, 2.) + vec2(-1.)), .5);
    grain = pow(grain, 1.3);
    float grainV = grain * 2. - 1.;
    float grainStrength = pow((u_grainOverlay <= 1. ? u_grainOverlay : sqrt(u_grainOverlay)) * abs(grainV), .8) * fragColor.a;
    fragColor.rgb = mix(fragColor.rgb, vec3(step(0., grainV)) * fragColor.a, min(1., .35 * grainStrength));
  }
}
`;var Bu={maxColorCount:10},Z1=`#version 300 es
precision highp float;

in mediump vec2 v_imageUV;
in mediump vec2 v_objectUV;
out vec4 fragColor;

uniform sampler2D u_image;
uniform float u_time;

uniform vec4 u_colorBack;
uniform vec4 u_colors[${Bu.maxColorCount}];
uniform float u_colorsCount;

uniform float u_angle;
uniform float u_noise;
uniform float u_innerGlow;
uniform float u_outerGlow;
uniform float u_contour;

#define TWO_PI 6.28318530718
#define PI 3.14159265358979323846

float getImgFrame(vec2 uv, float th) {
  float frame = 1.;
  frame *= smoothstep(0., th, uv.y);
  frame *= 1. - smoothstep(1. - th, 1., uv.y);
  frame *= smoothstep(0., th, uv.x);
  frame *= 1. - smoothstep(1. - th, 1., uv.x);
  return frame;
}

float circle(vec2 uv, vec2 c, vec2 r) {
  return 1. - smoothstep(r[0], r[1], length(uv - c));
}

float lst(float edge0, float edge1, float x) {
  return clamp((x - edge0) / (edge1 - edge0), 0.0, 1.0);
}

float sst(float edge0, float edge1, float x) {
  return smoothstep(edge0, edge1, x);
}

float shadowShape(vec2 uv, float t, float contour) {
  vec2 scaledUV = uv;

  // base shape tranjectory
  float posY = mix(-1., 2., t);

  // scaleX when it's moving down
  scaledUV.y -= .5;
  float mainCircleScale = sst(0., .8, posY) * lst(1.4, .9, posY);
  scaledUV *= vec2(1., 1. + 1.5 * mainCircleScale);
  scaledUV.y += .5;

  // base shape
  float innerR = .4;
  float outerR = 1. - .3 * (sst(.1, .2, t) * (1. - sst(.2, .5, t)));
  float s = circle(scaledUV, vec2(.5, posY - .2), vec2(innerR, outerR));
  float shapeSizing = sst(.2, .3, t) * sst(.6, .3, t);
  s = pow(s, 1.4);
  s *= 1.2;

  // flat gradient to take over the shadow shape
  float topFlattener = 0.;
  {
    float pos = posY - uv.y;
    float edge = 1.2;
    topFlattener = lst(-.4, 0., pos) * (1. - sst(.0, edge, pos));
    topFlattener = pow(topFlattener, 3.);
    float topFlattenerMixer = (1. - sst(.0, .3, pos));
    s = mix(topFlattener, s, topFlattenerMixer);
  }

  // apple right circle
  {
    float visibility = sst(.6, .7, t) * (1. - sst(.8, .9, t));
    float angle = -2. -t * TWO_PI;
    float rightCircle = circle(uv, vec2(.95 - .2 * cos(angle), .4 - .1 * sin(angle)), vec2(.15, .3));
    rightCircle *= visibility;
    s = mix(s, 0., rightCircle);
  }

  // apple top circle
  {
    float topCircle = circle(uv, vec2(.5, .19), vec2(.05, .25));
    topCircle += 2. * contour * circle(uv, vec2(.5, .19), vec2(.2, .5));
    float visibility = .55 * sst(.2, .3, t) * (1. - sst(.3, .45, t));
    topCircle *= visibility;
    s = mix(s, 0., topCircle);
  }

  float leafMask = circle(uv, vec2(.53, .13), vec2(.08, .19));
  leafMask = mix(leafMask, 0., 1. - sst(.4, .54, uv.x));
  leafMask = mix(0., leafMask, sst(.0, .2, uv.y));
  leafMask *= (sst(.5, 1.1, posY) * sst(1.5, 1.3, posY));
  s += leafMask;

  // apple bottom circle
  {
    float visibility = sst(.0, .4, t) * (1. - sst(.6, .8, t));
    s = mix(s, 0., visibility * circle(uv, vec2(.52, .92), vec2(.09, .25)));
  }

  // random balls that are invisible if apple logo is selected
  {
    float pos = sst(.0, .6, t) * (1. - sst(.6, 1., t));
    s = mix(s, .5, circle(uv, vec2(.0, 1.2 - .5 * pos), vec2(.1, .3)));
    s = mix(s, .0, circle(uv, vec2(1., .5 + .5 * pos), vec2(.1, .3)));

    s = mix(s, 1., circle(uv, vec2(.95, .2 + .2 * sst(.3, .4, t) * sst(.7, .5, t)), vec2(.07, .22)));
    s = mix(s, 1., circle(uv, vec2(.95, .2 + .2 * sst(.3, .4, t) * (1. - sst(.5, .7, t))), vec2(.07, .22)));
    s /= max(1e-4, sst(1., .85, uv.y));
  }

  s = clamp(0., 1., s);
  return s;
}

float blurEdge3x3(sampler2D tex, vec2 uv, vec2 dudx, vec2 dudy, float radius, float centerSample) {
  vec2 texel = 1.0 / vec2(textureSize(tex, 0));
  vec2 r = radius * texel;

  float w1 = 1.0, w2 = 2.0, w4 = 4.0;
  float norm = 16.0;
  float sum = w4 * centerSample;

  sum += w2 * textureGrad(tex, uv + vec2(0.0, -r.y), dudx, dudy).g;
  sum += w2 * textureGrad(tex, uv + vec2(0.0, r.y), dudx, dudy).g;
  sum += w2 * textureGrad(tex, uv + vec2(-r.x, 0.0), dudx, dudy).g;
  sum += w2 * textureGrad(tex, uv + vec2(r.x, 0.0), dudx, dudy).g;

  sum += w1 * textureGrad(tex, uv + vec2(-r.x, -r.y), dudx, dudy).g;
  sum += w1 * textureGrad(tex, uv + vec2(r.x, -r.y), dudx, dudy).g;
  sum += w1 * textureGrad(tex, uv + vec2(-r.x, r.y), dudx, dudy).g;
  sum += w1 * textureGrad(tex, uv + vec2(r.x, r.y), dudx, dudy).g;

  return sum / norm;
}

void main() {
  vec2 uv = v_objectUV + .5;
  uv.y = 1. - uv.y;

  vec2 imgUV = v_imageUV;
  imgUV -= .5;
  imgUV *= 0.5714285714285714;
  imgUV += .5;
  float imgSoftFrame = getImgFrame(imgUV, .03);

  vec4 img = texture(u_image, imgUV);
  vec2 dudx = dFdx(imgUV);
  vec2 dudy = dFdy(imgUV);

  if (img.a == 0.) {
    fragColor = u_colorBack;
    return;
  }

  float t = .1 * u_time;
  t -= .3;

  float tCopy = t + 1. / 3.;
  float tCopy2 = t + 2. / 3.;

  t = mod(t, 1.);
  tCopy = mod(tCopy, 1.);
  tCopy2 = mod(tCopy2, 1.);

  vec2 animationUV = imgUV - vec2(.5);
  float angle = -u_angle * PI / 180.;
  float cosA = cos(angle);
  float sinA = sin(angle);
  animationUV = vec2(
  animationUV.x * cosA - animationUV.y * sinA,
  animationUV.x * sinA + animationUV.y * cosA
  ) + vec2(.5);

  float shape = img[0];

  img[1] = blurEdge3x3(u_image, imgUV, dudx, dudy, 8., img[1]);

  float outerBlur = 1. - mix(1., img[1], shape);
  float innerBlur = mix(img[1], 0., shape);
  float contour = mix(img[2], 0., shape);

  outerBlur *= imgSoftFrame;

  float shadow = shadowShape(animationUV, t, innerBlur);
  float shadowCopy = shadowShape(animationUV, tCopy, innerBlur);
  float shadowCopy2 = shadowShape(animationUV, tCopy2, innerBlur);

  float inner = .8 + .8 * innerBlur;
  inner = mix(inner, 0., shadow);
  inner = mix(inner, 0., shadowCopy);
  inner = mix(inner, 0., shadowCopy2);

  inner *= mix(0., 2., u_innerGlow);

  inner += (u_contour * 2.) * contour;
  inner = min(1., inner);
  inner *= (1. - shape);

  float outer = 0.;
  {
    t *= 3.;
    t = mod(t - .1, 1.);

    outer = .9 * pow(outerBlur, .8);
    float y = mod(animationUV.y - t, 1.);
    float animatedMask = sst(.3, .65, y) * (1. - sst(.65, 1., y));
    animatedMask = .5 + animatedMask;
    outer *= animatedMask;
    outer *= mix(0., 5., pow(u_outerGlow, 2.));
    outer *= imgSoftFrame;
  }

  inner = pow(inner, 1.2);
  float heat = clamp(inner + outer, 0., 1.);

  heat += (.005 + .35 * u_noise) * (fract(sin(dot(uv, vec2(12.9898, 78.233))) * 43758.5453123) - .5);

  float mixer = heat * u_colorsCount;
  vec4 gradient = u_colors[0];
  gradient.rgb *= gradient.a;
  float outerShape = 0.;
  for (int i = 1; i < ${Bu.maxColorCount+1}; i++) {
    if (i > int(u_colorsCount)) break;
    float m = clamp(mixer - float(i - 1), 0., 1.);
    if (i == 1) {
      outerShape = m;
    }
    vec4 c = u_colors[i - 1];
    c.rgb *= c.a;
    gradient = mix(gradient, c, m);
  }

  vec3 color = gradient.rgb * outerShape;
  float opacity = gradient.a * outerShape;

  vec3 bgColor = u_colorBack.rgb * u_colorBack.a;
  color = color + bgColor * (1.0 - opacity);
  opacity = opacity + u_colorBack.a * (1.0 - opacity);

  color += .02 * (fract(sin(dot(uv + 1., vec2(12.9898, 78.233))) * 43758.5453123) - .5);

  fragColor = vec4(color, opacity);
}
`;function Sp(e){let t=document.createElement("canvas"),r=1e3;return new Promise((o,a)=>{let n=new Image;n.crossOrigin="anonymous",n.addEventListener("load",()=>{(typeof e=="string"?e.endsWith(".svg"):e.type==="image/svg+xml")&&(n.width=r,n.height=r);let i=n.naturalWidth/n.naturalHeight,s=Math.floor(r*.15),l=Math.ceil(s*2.5),u=r,c=r;i>1?c=Math.floor(r/i):u=Math.floor(r*i),t.width=u+2*l,t.height=c+2*l;let m=t.getContext("2d",{willReadFrequently:!0});if(!m)throw new Error("Failed to get canvas 2d context");m.fillStyle="white",m.fillRect(0,0,t.width,t.height),m.drawImage(n,l,l,u,c);let{width:f,height:g}=t,v=m.getImageData(0,0,f,g).data,x=f*g,d=new Uint8ClampedArray(x);for(let D=0;D<x;D++){let z=D*4,V=v[z]??0,L=v[z+1]??0,j=v[z+2]??0;d[D]=.299*V+.587*L+.114*j|0}let p=s,y=Math.max(1,Math.round(.12*s)),S=5,A=K1(d,f,g,p,3),P=K1(d,f,g,y,3),C=K1(d,f,g,S,1),k=m.createImageData(f,g),O=k.data;for(let D=0;D<x;D++){let z=D*4;O[z]=C[D]??0,O[z+1]=A[D]??0,O[z+2]=P[D]??0,O[z+3]=255}m.putImageData(k,0,0),t.toBlob(D=>{if(!D){a(new Error("Failed to create PNG blob"));return}o({blob:D})},"image/png")}),n.addEventListener("error",()=>{a(new Error("Failed to load image"))}),n.src=typeof e=="string"?e:URL.createObjectURL(e)})}function Rw(e,t,r,o){if(o<=0)return e.slice();let a=new Uint8ClampedArray(t*r),n=new Uint32Array(t*r);for(let i=0;i<r;i++){let s=0;for(let l=0;l<t;l++){let u=i*t+l,c=e[u]??0;s+=c,n[u]=s+(i>0?n[u-t]??0:0)}}for(let i=0;i<r;i++){let s=Math.max(0,i-o),l=Math.min(r-1,i+o);for(let u=0;u<t;u++){let c=Math.max(0,u-o),m=Math.min(t-1,u+o),f=l*t+m,g=l*t+(c-1),b=(s-1)*t+m,v=(s-1)*t+(c-1),x=n[f]??0,d=c>0?n[g]??0:0,p=s>0?n[b]??0:0,y=c>0&&s>0?n[v]??0:0,S=x-d-p+y,A=(m-c+1)*(l-s+1);a[i*t+u]=Math.round(S/A)}}return a}function K1(e,t,r,o,a){if(o<=0||a<=1)return Rw(e,t,r,o);let n=e,i=e;for(let s=0;s<a;s++)i=Rw(n,t,r,o),n=i;return i}var J1=`#version 300 es
precision mediump float;

uniform sampler2D u_image;

uniform vec2 u_resolution;
uniform float u_time;

uniform vec4 u_colorBack;
uniform vec4 u_colorTint;

uniform float u_softness;
uniform float u_repetition;
uniform float u_shiftRed;
uniform float u_shiftBlue;
uniform float u_distortion;
uniform float u_contour;
uniform float u_angle;

uniform float u_shape;
uniform bool u_isImage;

in vec2 v_objectUV;
in vec2 v_responsiveUV;
in vec2 v_responsiveBoxGivenSize;
in vec2 v_imageUV;

out vec4 fragColor;

${ie}
${He}
${Mr}

float getColorChanges(float c1, float c2, float stripe_p, vec3 w, float blur, float bump, float tint) {

  float ch = mix(c2, c1, smoothstep(.0, 2. * blur, stripe_p));

  float border = w[0];
  ch = mix(ch, c2, smoothstep(border, border + 2. * blur, stripe_p));

  if (u_isImage == true) {
    bump = smoothstep(.2, .8, bump);
  }
  border = w[0] + .4 * (1. - bump) * w[1];
  ch = mix(ch, c1, smoothstep(border, border + 2. * blur, stripe_p));

  border = w[0] + .5 * (1. - bump) * w[1];
  ch = mix(ch, c2, smoothstep(border, border + 2. * blur, stripe_p));

  border = w[0] + w[1];
  ch = mix(ch, c1, smoothstep(border, border + 2. * blur, stripe_p));

  float gradient_t = (stripe_p - w[0] - w[1]) / w[2];
  float gradient = mix(c1, c2, smoothstep(0., 1., gradient_t));
  ch = mix(ch, gradient, smoothstep(border, border + .5 * blur, stripe_p));

  // Tint color is applied with color burn blending
  ch = mix(ch, 1. - min(1., (1. - ch) / max(tint, 0.0001)), u_colorTint.a);
  return ch;
}

float getImgFrame(vec2 uv, float th) {
  float frame = 1.;
  frame *= smoothstep(0., th, uv.y);
  frame *= 1.0 - smoothstep(1. - th, 1., uv.y);
  frame *= smoothstep(0., th, uv.x);
  frame *= 1.0 - smoothstep(1. - th, 1., uv.x);
  return frame;
}

float blurEdge3x3(sampler2D tex, vec2 uv, vec2 dudx, vec2 dudy, float radius, float centerSample) {
  vec2 texel = 1.0 / vec2(textureSize(tex, 0));
  vec2 r = radius * texel;

  float w1 = 1.0, w2 = 2.0, w4 = 4.0;
  float norm = 16.0;
  float sum = w4 * centerSample;

  sum += w2 * textureGrad(tex, uv + vec2(0.0, -r.y), dudx, dudy).r;
  sum += w2 * textureGrad(tex, uv + vec2(0.0, r.y), dudx, dudy).r;
  sum += w2 * textureGrad(tex, uv + vec2(-r.x, 0.0), dudx, dudy).r;
  sum += w2 * textureGrad(tex, uv + vec2(r.x, 0.0), dudx, dudy).r;

  sum += w1 * textureGrad(tex, uv + vec2(-r.x, -r.y), dudx, dudy).r;
  sum += w1 * textureGrad(tex, uv + vec2(r.x, -r.y), dudx, dudy).r;
  sum += w1 * textureGrad(tex, uv + vec2(-r.x, r.y), dudx, dudy).r;
  sum += w1 * textureGrad(tex, uv + vec2(r.x, r.y), dudx, dudy).r;

  return sum / norm;
}

float lst(float edge0, float edge1, float x) {
  return clamp((x - edge0) / (edge1 - edge0), 0.0, 1.0);
}

void main() {

  const float firstFrameOffset = 2.8;
  float t = .3 * (u_time + firstFrameOffset);

  vec2 uv = v_imageUV;
  vec2 dudx = dFdx(v_imageUV);
  vec2 dudy = dFdy(v_imageUV);
  vec4 img = textureGrad(u_image, uv, dudx, dudy);

  if (u_isImage == false) {
    uv = v_objectUV + .5;
    uv.y = 1. - uv.y;
  }

  float cycleWidth = u_repetition;
  float edge = 0.;
  float contOffset = 1.;

  vec2 rotatedUV = uv - vec2(.5);
  float angle = (-u_angle + 70.) * PI / 180.;
  float cosA = cos(angle);
  float sinA = sin(angle);
  rotatedUV = vec2(
  rotatedUV.x * cosA - rotatedUV.y * sinA,
  rotatedUV.x * sinA + rotatedUV.y * cosA
  ) + vec2(.5);

  // u_contour is applied in 2 separate ranges:
  // - 0 to .4 sets the edge hardness, saturated above .4 (both branches below)
  // - .5 to 1 warps the stripes direction along the edges, inactive below .5 (see u_contour range 2)
  if (u_isImage == true) {
    float edgeRaw = img.r;
    edge = blurEdge3x3(u_image, uv, dudx, dudy, 6., edgeRaw);
    edge = pow(edge, 1.6);
    edge *= mix(0.0, 1.0, smoothstep(0.0, 0.4, u_contour));
  } else {
    if (u_shape < 1.) {
      // full-fill on canvas
      vec2 borderUV = v_responsiveUV + .5;
      float ratio = v_responsiveBoxGivenSize.x / v_responsiveBoxGivenSize.y;
      vec2 mask = min(borderUV, 1. - borderUV);
      vec2 pixel_thickness = min(250. / v_responsiveBoxGivenSize, vec2(.5));
      float maskX = smoothstep(0.0, pixel_thickness.x, mask.x);
      float maskY = smoothstep(0.0, pixel_thickness.y, mask.y);
      maskX = pow(maskX, .25);
      maskY = pow(maskY, .25);
      edge = clamp(1. - maskX * maskY, 0., 1.);

      uv = v_responsiveUV;
      if (ratio > 1.) {
        uv.y /= ratio;
      } else {
        uv.x *= ratio;
      }
      uv += .5;
      uv.y = 1. - uv.y;

      cycleWidth *= 2.;
      contOffset = 1.5;

    } else if (u_shape < 2.) {
      // circle
      vec2 shapeUV = uv - .5;
      shapeUV *= .67;
      edge = pow(clamp(3. * length(shapeUV), 0., 1.), 18.);
    } else if (u_shape < 3.) {
      // daisy
      vec2 shapeUV = uv - .5;
      shapeUV *= 1.68;

      float r = length(shapeUV) * 2.;
      float a = atan(shapeUV.y, shapeUV.x) + .2;
      r *= (1. + .05 * sin(3. * a + 2. * t));
      float f = abs(cos(a * 3.));
      edge = smoothstep(f, f + .7, r);
      edge *= edge;

      uv *= .8;
      cycleWidth *= 1.6;

    } else if (u_shape < 4.) {
      // diamond
      vec2 shapeUV = uv - .5;
      shapeUV = rotate(shapeUV, .25 * PI);
      shapeUV *= 1.42;
      shapeUV += .5;
      vec2 mask = min(shapeUV, 1. - shapeUV);
      vec2 pixel_thickness = vec2(.15);
      float maskX = smoothstep(0.0, pixel_thickness.x, mask.x);
      float maskY = smoothstep(0.0, pixel_thickness.y, mask.y);
      maskX = pow(maskX, .25);
      maskY = pow(maskY, .25);
      edge = clamp(1. - maskX * maskY, 0., 1.);
    } else if (u_shape < 5.) {
      // metaballs
      vec2 shapeUV = uv - .5;
      shapeUV *= 1.3;
      edge = 0.;
      for (int i = 0; i < 5; i++) {
        float fi = float(i);
        float speed = 1.5 + 2./3. * sin(fi * 12.345);
        float angle = -fi * 1.5;
        vec2 dir1 = vec2(cos(angle), sin(angle));
        vec2 dir2 = vec2(cos(angle + 1.57), sin(angle + 1.));
        vec2 traj = .4 * (dir1 * sin(t * speed + fi * 1.23) + dir2 * cos(t * (speed * 0.7) + fi * 2.17));
        float d = length(shapeUV + traj);
        edge += pow(1.0 - clamp(d, 0.0, 1.0), 4.0);
      }
      edge = 1. - smoothstep(.65, .9, edge);
      edge = pow(edge, 4.);
    }

    edge = mix(smoothstep(.9 - 2. * fwidth(edge), .9, edge), edge, smoothstep(0.0, 0.4, u_contour));

  }

  float opacity = 0.;
  if (u_isImage == true) {
    opacity = img.g;
    float frame = getImgFrame(v_imageUV, 0.);
    opacity *= frame;
  } else {
    opacity = 1. - smoothstep(.9 - 2. * fwidth(edge), .9, edge);
    if (u_shape < 2.) {
      edge = 1.2 * edge;
    } else if (u_shape < 5.) {
      edge = 1.8 * pow(edge, 1.5);
    }
  }

  float diagBLtoTR = rotatedUV.x - rotatedUV.y;
  float diagTLtoBR = rotatedUV.x + rotatedUV.y;

  vec3 color = vec3(0.);
  vec3 color1 = vec3(.98, 0.98, 1.);
  vec3 color2 = vec3(.1, .1, .1 + .1 * smoothstep(.7, 1.3, diagTLtoBR));

  vec2 grad_uv = uv - .5;

  float dist = length(grad_uv + vec2(0., .2 * diagBLtoTR));
  grad_uv = rotate(grad_uv, (.25 - .2 * diagBLtoTR) * PI);
  float direction = grad_uv.x;

  float bump = pow(1.8 * dist, 1.2);
  bump = 1. - bump;
  bump *= pow(uv.y, .3);


  float thin_strip_1_ratio = .12 / cycleWidth * (1. - .4 * bump);
  float thin_strip_2_ratio = .07 / cycleWidth * (1. + .4 * bump);
  float wide_strip_ratio = (1. - thin_strip_1_ratio - thin_strip_2_ratio);

  float thin_strip_1_width = cycleWidth * thin_strip_1_ratio;
  float thin_strip_2_width = cycleWidth * thin_strip_2_ratio;

  float noise = snoise(uv - t);

  edge += (1. - edge) * u_distortion * noise;

  direction += diagBLtoTR;
  direction -= 2. * noise * diagBLtoTR * (smoothstep(0., 1., edge) * (1.0 - smoothstep(0., 1., edge)));
  // u_contour range 2
  direction *= mix(1., 1. - edge, smoothstep(.5, 1., u_contour));
  direction -= 1.7 * edge * smoothstep(.5, 1., u_contour);
  direction += .2 * pow(u_contour, 4.) * (1.0 - smoothstep(0., 1., edge));

  bump *= clamp(pow(uv.y, .1), .3, 1.);
  direction *= (.1 + (1.1 - edge) * bump);

  direction *= (.4 + .6 * (1.0 - smoothstep(.5, 1., edge)));
  direction += .18 * (smoothstep(.1, .2, uv.y) * (1.0 - smoothstep(.2, .4, uv.y)));
  direction += .03 * (smoothstep(.1, .2, 1. - uv.y) * (1.0 - smoothstep(.2, .4, 1. - uv.y)));

  direction *= (.5 + .5 * pow(uv.y, 2.));
  direction *= cycleWidth;
  direction -= t;


  float colorDispersion = (1. - bump);
  colorDispersion = clamp(colorDispersion, 0., 1.);
  float dispersionRed = colorDispersion;
  dispersionRed += .03 * bump * noise;
  dispersionRed += 5. * (smoothstep(-.1, .2, uv.y) * (1.0 - smoothstep(.1, .5, uv.y))) * (smoothstep(.4, .6, bump) * (1.0 - smoothstep(.4, 1., bump)));
  dispersionRed -= diagBLtoTR;

  float dispersionBlue = colorDispersion;
  dispersionBlue *= 1.3;
  dispersionBlue += (smoothstep(0., .4, uv.y) * (1.0 - smoothstep(.1, .8, uv.y))) * (smoothstep(.4, .6, bump) * (1.0 - smoothstep(.4, .8, bump)));
  dispersionBlue -= .2 * edge;

  dispersionRed *= (u_shiftRed / 20.);
  dispersionBlue *= (u_shiftBlue / 20.);

  float blur = 0.;
  float rExtraBlur = 0.;
  float gExtraBlur = 0.;
  if (u_isImage == true) {
    float softness = 0.05 * u_softness;
    blur = softness + .5 * smoothstep(1., 10., u_repetition) * smoothstep(.0, 1., edge);
    float smallCanvasT = 1.0 - smoothstep(100., 500., min(u_resolution.x, u_resolution.y));
    blur += smallCanvasT * smoothstep(.0, 1., edge);
    rExtraBlur = softness * (0.05 + .1 * (u_shiftRed / 20.) * bump);
    gExtraBlur = softness * 0.05 / max(0.001, abs(1. - diagBLtoTR));
  } else {
    blur = u_softness / 15.;
  }

  vec3 w = vec3(thin_strip_1_width, thin_strip_2_width, wide_strip_ratio);
  w[1] -= .02 * smoothstep(.0, 1., edge + bump);
  float stripe_r = fract(direction + dispersionRed);
  float r = getColorChanges(color1.r, color2.r, stripe_r, w, blur + fwidth(stripe_r) + rExtraBlur, bump, u_colorTint.r);
  float stripe_g = fract(direction);
  float g = getColorChanges(color1.g, color2.g, stripe_g, w, blur + fwidth(stripe_g) + gExtraBlur, bump, u_colorTint.g);
  float stripe_b = fract(direction - dispersionBlue);
  float b = getColorChanges(color1.b, color2.b, stripe_b, w, blur + fwidth(stripe_b), bump, u_colorTint.b);

  color = vec3(r, g, b);
  color *= opacity;

  vec3 bgColor = u_colorBack.rgb * u_colorBack.a;
  color = color + bgColor * (1. - opacity);
  opacity = opacity + u_colorBack.a * (1. - opacity);

  ${ct}

  fragColor = vec4(color, opacity);
}
`,fl={measurePerformance:!1,workingSize:512,iterations:40};function _p(e){let t=document.createElement("canvas"),r=t.getContext("2d"),o=typeof e=="string"&&e.startsWith("blob:");return new Promise((a,n)=>{if(!e||!r){n(new Error("Invalid file or canvas context"));return}let i=o&&fetch(e).then(u=>u.headers.get("Content-Type")),s=new Image;s.crossOrigin="anonymous";let l=performance.now();s.onload=async()=>{let u,c=await i;c?u=c==="image/svg+xml":typeof e=="string"?u=e.endsWith(".svg")||e.startsWith("data:image/svg+xml"):u=e.type==="image/svg+xml";let m=s.width||s.naturalWidth,f=s.height||s.naturalHeight;if(u){let ve=m/f;m>f?(m=4096,f=4096/ve):(f=4096,m=4096*ve),s.width=m,s.height=f}let g=Math.min(m,f),v=fl.workingSize/g,x=Math.round(m*v),d=Math.round(f*v);fl.measurePerformance&&(console.log("[Processing Mode]"),console.log(`  Original: ${m}\xD7${f}`),console.log(`  Working: ${x}\xD7${d} (${(v*100).toFixed(1)}% scale)`),v<1&&console.log(`  Speedup: ~${Math.round(1/(v*v))}\xD7`)),t.width=m,t.height=f;let p=document.createElement("canvas");p.width=x,p.height=d;let y=p.getContext("2d");y.drawImage(s,0,0,x,d);let S=performance.now(),P=y.getImageData(0,0,x,d).data,C=new Uint8Array(x*d),k=new Uint8Array(x*d),O=0;for(let me=0,ve=0;me<P.length;me+=4,ve++){let vt=P[me+3]===0?0:1;C[ve]=vt,O+=vt}let D=[],z=[];for(let me=0;me<d;me++)for(let ve=0;ve<x;ve++){let Be=me*x+ve;if(!C[Be])continue;let vt=!1;ve===0||ve===x-1||me===0||me===d-1?vt=!0:vt=!C[Be-1]||!C[Be+1]||!C[Be-x]||!C[Be+x]||!C[Be-x-1]||!C[Be-x+1]||!C[Be+x-1]||!C[Be+x+1],vt?(k[Be]=1,D.push(Be)):z.push(Be)}fl.measurePerformance&&(console.log(`[Mask Building] Time: ${(performance.now()-S).toFixed(2)}ms`),console.log(`  Shape pixels: ${O} / ${x*d} (${(O/(x*d)*100).toFixed(1)}%)`),console.log(`  Interior pixels: ${z.length}`),console.log(`  Boundary pixels: ${D.length}`));let V=C6(C,k,new Uint32Array(z),new Uint32Array(D),x,d),L=performance.now(),j=P6(V,C,k,x,d);fl.measurePerformance&&console.log(`[Poisson Solve] Time: ${(performance.now()-L).toFixed(2)}ms`);let W=0,ne;for(let me=0;me<z.length;me++){let ve=z[me];j[ve]>W&&(W=j[ve])}let we=document.createElement("canvas");we.width=x,we.height=d;let Ne=we.getContext("2d"),ze=Ne.createImageData(x,d);for(let me=0;me<d;me++)for(let ve=0;ve<x;ve++){let Be=me*x+ve,vt=Be*4;if(!C[Be])ze.data[vt]=255,ze.data[vt+1]=255,ze.data[vt+2]=255,ze.data[vt+3]=0;else{let Ja=255*(1-j[Be]/W);ze.data[vt]=Ja,ze.data[vt+1]=Ja,ze.data[vt+2]=Ja,ze.data[vt+3]=255}}Ne.putImageData(ze,0,0),r.imageSmoothingEnabled=!0,r.imageSmoothingQuality="high",r.drawImage(we,0,0,x,d,0,0,m,f);let $e=r.getImageData(0,0,m,f),lr=document.createElement("canvas");lr.width=m,lr.height=f;let Ho=lr.getContext("2d");Ho.drawImage(s,0,0,m,f);let Za=Ho.getImageData(0,0,m,f);for(let me=0;me<$e.data.length;me+=4){let ve=Za.data[me+3],Be=$e.data[me+3];ve===0?($e.data[me]=255,$e.data[me+1]=0):($e.data[me]=Be===0?0:$e.data[me],$e.data[me+1]=ve),$e.data[me+2]=255,$e.data[me+3]=255}r.putImageData($e,0,0),ne=$e,t.toBlob(me=>{if(!me){n(new Error("Failed to create PNG blob"));return}if(fl.measurePerformance){let ve=performance.now()-l;if(console.log(`[Total Processing Time] ${ve.toFixed(2)}ms`),v<1){let Be=ve*Math.pow(m*f/(x*d),1.5);console.log(`[Estimated time at full resolution] ~${Be.toFixed(0)}ms`),console.log(`[Time saved] ~${(Be-ve).toFixed(0)}ms (${Math.round(Be/ve)}\xD7 faster)`)}}a({imageData:ne,pngBlob:me})},"image/png")},s.onerror=()=>n(new Error("Failed to load image")),s.src=typeof e=="string"?e:URL.createObjectURL(e)})}function C6(e,t,r,o,a,n){let i=r.length,s=new Int32Array(i*4);for(let l=0;l<i;l++){let u=r[l],c=u%a,m=Math.floor(u/a);s[l*4+0]=c<a-1&&e[u+1]?u+1:-1,s[l*4+1]=c>0&&e[u-1]?u-1:-1,s[l*4+2]=m>0&&e[u-a]?u-a:-1,s[l*4+3]=m<n-1&&e[u+a]?u+a:-1}return{interiorPixels:r,boundaryPixels:o,pixelCount:i,neighborIndices:s}}function P6(e,t,r,o,a){let n=fl.iterations,i=.01,s=new Float32Array(o*a),{interiorPixels:l,neighborIndices:u,pixelCount:c}=e,m=performance.now(),f=1.9,g=[],b=[];for(let v=0;v<c;v++){let x=l[v],d=x%o,p=Math.floor(x/o);(d+p)%2===0?g.push(v):b.push(v)}for(let v=0;v<n;v++){for(let x of g){let d=l[x],p=u[x*4+0],y=u[x*4+1],S=u[x*4+2],A=u[x*4+3],P=0;p>=0&&(P+=s[p]),y>=0&&(P+=s[y]),S>=0&&(P+=s[S]),A>=0&&(P+=s[A]);let C=(i+P)/4;s[d]=f*C+(1-f)*s[d]}for(let x of b){let d=l[x],p=u[x*4+0],y=u[x*4+1],S=u[x*4+2],A=u[x*4+3],P=0;p>=0&&(P+=s[p]),y>=0&&(P+=s[y]),S>=0&&(P+=s[S]),A>=0&&(P+=s[A]);let C=(i+P)/4;s[d]=f*C+(1-f)*s[d]}}if(fl.measurePerformance){let v=performance.now()-m;console.log(`[Optimized Poisson Solver (SOR \u03C9=${f})]`),console.log(`  Working size: ${o}\xD7${a}`),console.log(`  Iterations: ${n}`),console.log(`  Time: ${v.toFixed(2)}ms`),console.log(`  Interior pixels processed: ${c}`),console.log(`  Speed: ${(n*c/(v*1e3)).toFixed(2)} Mpixels/sec`)}return s}var Df={none:0,circle:1,daisy:2,diamond:3,metaballs:4};var ev=`#version 300 es
precision mediump float;

uniform vec4 u_colorFront;
uniform vec4 u_colorBack;
uniform float u_radius;
uniform float u_contrast;

uniform sampler2D u_image;
uniform float u_imageAspectRatio;

uniform float u_size;
uniform float u_grainMixer;
uniform float u_grainOverlay;
uniform float u_grainSize;
uniform float u_grid;
uniform bool u_originalColors;
uniform bool u_inverted;
uniform float u_type;

in vec2 v_imageUV;

out vec4 fragColor;

vec4 sampleImage(vec2 uv) {
  vec4 image = texture(u_image, uv);
  image.rgb /= max(image.a, .0001);
  return image;
}

${ie}
${He}
${jt}

float valueNoise(vec2 st) {
  vec2 i = floor(st);
  vec2 f = fract(st);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  vec2 u = f * f * (3.0 - 2.0 * f);
  float x1 = mix(a, b, u.x);
  float x2 = mix(c, d, u.x);
  return mix(x1, x2, u.y);
}

float lst(float edge0, float edge1, float x) {
  return clamp((x - edge0) / (edge1 - edge0), 0.0, 1.0);
}

float sst(float edge0, float edge1, float x) {
  return smoothstep(edge0, edge1, x);
}

float getCircle(vec2 uv, float r, float baseR) {
  r = mix(.25 * baseR, 0., r);
  float d = length(uv - .5);
  float aa = fwidth(d);
  return 1. - smoothstep(r - aa, r + aa, d);
}

float getCell(vec2 uv) {
  float insideX = step(0.0, uv.x) * (1.0 - step(1.0, uv.x));
  float insideY = step(0.0, uv.y) * (1.0 - step(1.0, uv.y));
  return insideX * insideY;
}

float getCircleWithHole(vec2 uv, float r, float baseR) {
  float cell = getCell(uv);

  r = mix(.75 * baseR, 0., r);
  float rMod = mod(r, .5);

  float d = length(uv - .5);
  float aa = fwidth(d);
  float circle = 1. - smoothstep(rMod - aa, rMod + aa, d);
  if (r < .5) {
    return circle;
  } else {
    return cell - circle;
  }
}

float getGooeyBall(vec2 uv, float r, float baseR) {
  float d = length(uv - .5);
  float sizeRadius = .3;
  if (u_grid == 1.) {
    sizeRadius = .42;
  }
  sizeRadius = mix(sizeRadius * baseR, 0., r);
  d = 1. - sst(0., sizeRadius, d);

  d = pow(d, 2. + baseR);
  return d;
}

float getSoftBall(vec2 uv, float r, float baseR) {
  float d = length(uv - .5);
  float sizeRadius = clamp(baseR, 0., 1.);
  sizeRadius = mix(.5 * sizeRadius, 0., r);
  d = 1. - lst(0., sizeRadius, d);
  float powRadius = 1. - lst(0., 2., baseR);
  d = pow(d, 4. + 3. * powRadius);
  return d;
}

float getUvFrame(vec2 uv, vec2 pad) {
  float aa = 0.0001;

  float left   = smoothstep(-pad.x, -pad.x + aa, uv.x);
  float right  = smoothstep(1.0 + pad.x, 1.0 + pad.x - aa, uv.x);
  float bottom = smoothstep(-pad.y, -pad.y + aa, uv.y);
  float top    = smoothstep(1.0 + pad.y, 1.0 + pad.y - aa, uv.y);

  return left * right * bottom * top;
}

float sigmoid(float x, float k) {
  return 1.0 / (1.0 + exp(-k * (x - 0.5)));
}

float getLumAtPx(vec2 uv, float contrast) {
  vec4 tex = sampleImage(uv);
  vec3 color = vec3(
  sigmoid(tex.r, contrast),
  sigmoid(tex.g, contrast),
  sigmoid(tex.b, contrast)
  );
  float lum = dot(vec3(0.2126, 0.7152, 0.0722), color);
  lum = mix(1., lum, tex.a);
  lum = u_inverted ? (1. - lum) : lum;
  return lum;
}

float getLumBall(vec2 p, vec2 pad, vec2 inCellOffset, float contrast, float baseR, float stepSize, out vec4 ballColor) {
  p += inCellOffset;
  vec2 uv_i = floor(p);
  vec2 uv_f = fract(p);
  vec2 samplingUV = (uv_i + .5 - inCellOffset) * pad + vec2(.5);
  float outOfFrame = getUvFrame(samplingUV, pad * stepSize);

  float lum = getLumAtPx(samplingUV, contrast);
  ballColor = texture(u_image, samplingUV);
  ballColor *= outOfFrame;

  float ball = 0.;
  if (u_type == 0.) {
    // classic
    ball = getCircle(uv_f, lum, baseR);
  } else if (u_type == 1.) {
    // gooey
    ball = getGooeyBall(uv_f, lum, baseR);
  } else if (u_type == 2.) {
    // holes
    ball = getCircleWithHole(uv_f, lum, baseR);
  } else if (u_type == 3.) {
    // soft
    ball = getSoftBall(uv_f, lum, baseR);
  }

  return ball * outOfFrame;
}


void main() {

  float stepMultiplier = 1.;
  if (u_type == 0.) {
    // classic
    stepMultiplier = 2.;
  } else if (u_type == 1. || u_type == 3.) {
    // gooey & soft
    stepMultiplier = 6.;
  }

  float cellsPerSide = mix(300., 7., pow(u_size, .7));
  if (u_size > 1.) {
    cellsPerSide = 7. / u_size;
  }
  cellsPerSide /= stepMultiplier;
  float cellSizeY = 1. / cellsPerSide;
  vec2 pad = cellSizeY * vec2(1. / u_imageAspectRatio, 1.);
  if (u_type == 1. && u_grid == 1.) {
    // gooey diagonal grid works differently
    pad *= .7;
  }

  vec2 uv = v_imageUV;
  uv -= vec2(.5);
  uv /= pad;

  float contrast = mix(0., 15., pow(u_contrast, 1.5));
  float baseRadius = u_radius;
  if (u_originalColors == true) {
    contrast = mix(.1, 4., pow(u_contrast, 2.));
    baseRadius = 2. * pow(.5 * u_radius, .3);
  }

  float totalShape = 0.;
  vec3 totalColor = vec3(0.);
  float totalOpacity = 0.;

  vec4 ballColor;
  float shape;
  float stepSize = 1. / stepMultiplier;
  for (float x = -0.5; x < 0.5; x += stepSize) {
    for (float y = -0.5; y < 0.5; y += stepSize) {
      vec2 offset = vec2(x, y);

      if (u_grid == 1.) {
        float rowIndex = floor((y + .5) / stepSize);
        float colIndex = floor((x + .5) / stepSize);
        if (stepSize == 1.) {
          rowIndex = floor(uv.y + y + 1.);
          if (u_type == 1.) {
            colIndex = floor(uv.x + x + 1.);
          }
        }
        if (u_type == 1.) {
          if (mod(rowIndex + colIndex, 2.) == 1.) {
            continue;
          }
        } else {
          if (mod(rowIndex, 2.) == 1.) {
            offset.x += .5 * stepSize;
          }
        }
      }

      shape = getLumBall(uv, pad, offset, contrast, baseRadius, stepSize, ballColor);
      totalColor   += ballColor.rgb * shape;
      totalShape   += shape;
      totalOpacity += shape;
    }
  }

  const float eps = 1e-4;

  totalColor /= max(totalShape, eps);
  totalOpacity /= max(totalShape, eps);

  float finalShape = 0.;
  if (u_type == 0.) {
    finalShape = min(1., totalShape);
  } else if (u_type == 1.) {
    float aa = fwidth(totalShape);
    float th = .5;
    finalShape = smoothstep(th - aa, th + aa, totalShape);
  } else if (u_type == 2.) {
    finalShape = min(1., totalShape);
  } else if (u_type == 3.) {
    finalShape = totalShape;
  }

  float grainDensity = u_grainSize <= 1. ? mix(2000., 200., u_grainSize) : 200. / (u_grainSize * u_grainSize);
  vec2 grainSize = grainDensity * vec2(1., 1. / u_imageAspectRatio);
  vec2 grainUV = v_imageUV - .5;
  grainUV *= grainSize;
  grainUV += .5;
  if (u_grainMixer > 0.) {
    float grainMixer = min(u_grainMixer, 1.);
    float grainReach = .3 * max(u_grainMixer - 1., 0.);
    float grain = valueNoise(grainUV);
    grain = smoothstep(.55 - grainReach, .7 + .2 * grainMixer - grainReach, grain);
    grain *= grainMixer;
    finalShape = mix(finalShape, 0., grain);
  }

  vec3 color = vec3(0.);
  float opacity = 0.;

  if (u_originalColors == true) {
    color = totalColor * finalShape;
    opacity = totalOpacity * finalShape;

    vec3 bgColor = u_colorBack.rgb * u_colorBack.a;
    color = color + bgColor * (1. - opacity);
    opacity = opacity + u_colorBack.a * (1. - opacity);
  } else {
    vec3 fgColor = u_colorFront.rgb * u_colorFront.a;
    float fgOpacity = u_colorFront.a;
    vec3 bgColor = u_colorBack.rgb * u_colorBack.a;
    float bgOpacity = u_colorBack.a;

    color = fgColor * finalShape;
    opacity = fgOpacity * finalShape;
    color += bgColor * (1. - opacity);
    opacity += bgOpacity * (1. - opacity);
  }

  if (u_grainOverlay > 0.) {
    float grainOverlay = valueNoise(rotate(grainUV, 1.) + vec2(3.));
    grainOverlay = mix(grainOverlay, valueNoise(rotate(grainUV, 2.) + vec2(-1.)), .5);
    grainOverlay = pow(grainOverlay, 1.3);

    float grainOverlayV = grainOverlay * 2. - 1.;
    vec3 grainOverlayColor = vec3(step(0., grainOverlayV));
    float grainOverlayStrength = (u_grainOverlay <= 1. ? u_grainOverlay : sqrt(u_grainOverlay)) * abs(grainOverlayV);
    grainOverlayStrength = pow(grainOverlayStrength, .8);
    color = mix(color, grainOverlayColor, min(1., .5 * grainOverlayStrength));

    opacity += .5 * grainOverlayStrength;
  }
  opacity = clamp(opacity, 0., 1.);

  fragColor = vec4(color, opacity);
}
`,kf={classic:0,gooey:1,holes:2,soft:3},Tf={square:0,hex:1};var tv=`#version 300 es
precision mediump float;

uniform sampler2D u_image;
uniform float u_imageAspectRatio;

uniform vec4 u_colorBack;
uniform vec4 u_colorC;
uniform vec4 u_colorM;
uniform vec4 u_colorY;
uniform vec4 u_colorK;
uniform float u_size;
uniform float u_contrast;
uniform float u_grainSize;
uniform float u_grainMixer;
uniform float u_grainOverlay;
uniform float u_gridNoise;
uniform float u_softness;
uniform float u_floodC;
uniform float u_floodM;
uniform float u_floodY;
uniform float u_floodK;
uniform float u_gainC;
uniform float u_gainM;
uniform float u_gainY;
uniform float u_gainK;
uniform float u_type;
uniform sampler2D u_noiseTexture;

in vec2 v_imageUV;
out vec4 fragColor;

vec4 sampleImage(vec2 uv) {
  vec4 image = texture(u_image, uv);
  image.rgb /= max(image.a, .0001);
  return image;
}

const float shiftC = -.5;
const float shiftM = -.25;
const float shiftY = .2;
const float shiftK = 0.;

// Precomputed sin/cos for rotation angles (15\xB0, 75\xB0, 0\xB0, 45\xB0)
const float cosC = 0.9659258;  const float sinC = 0.2588190;   // 15\xB0
const float cosM = 0.2588190;  const float sinM = 0.9659258;   // 75\xB0
const float cosY = 1.0;        const float sinY = 0.0;         // 0\xB0
const float cosK = 0.7071068;  const float sinK = 0.7071068;   // 45\xB0

${ie}

vec2 randomRG(vec2 p) {
  vec2 uv = floor(p) / 100. + .5;
  return texture(u_noiseTexture, fract(uv)).rg;
}
vec3 hash23(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * vec3(0.3183099, 0.3678794, 0.3141592)) + 0.1;
  p3 += dot(p3, p3.yzx + 19.19);
  return fract(vec3(p3.x * p3.y, p3.y * p3.z, p3.z * p3.x));
}

float sst(float edge0, float edge1, float x) {
  return smoothstep(edge0, edge1, x);
}

vec3 valueNoise3(vec2 st) {
  vec2 i = floor(st);
  vec2 f = fract(st);
  vec3 a = hash23(i);
  vec3 b = hash23(i + vec2(1.0, 0.0));
  vec3 c = hash23(i + vec2(0.0, 1.0));
  vec3 d = hash23(i + vec2(1.0, 1.0));
  vec2 u = f * f * (3.0 - 2.0 * f);
  vec3 x1 = mix(a, b, u.x);
  vec3 x2 = mix(c, d, u.x);
  return mix(x1, x2, u.y);
}

float getUvFrame(vec2 uv, vec2 pad) {
  float left   = smoothstep(-pad.x, 0., uv.x);
  float right  = smoothstep(1. + pad.x, 1., uv.x);
  float bottom = smoothstep(-pad.y, 0., uv.y);
  float top    = smoothstep(1. + pad.y, 1., uv.y);

  return left * right * bottom * top;
}

vec4 RGBAtoCMYK(vec4 rgba) {
  float k = 1. - max(max(rgba.r, rgba.g), rgba.b);
  float denom = 1. - k;
  vec3 cmy = vec3(0.);
  if (denom > 1e-5) {
    cmy = (1. - rgba.rgb - vec3(k)) / denom;
  }
  return vec4(cmy, k) * rgba.a;
}

vec3 applyContrast(vec3 rgb) {
  return clamp((rgb - 0.5) * u_contrast + 0.5, 0.0, 1.0);
}

// Single-component CMYK extractors with contrast built-in, alpha-aware
float getCyan(vec4 rgba) {
  vec3 c = clamp((rgba.rgb - 0.5) * u_contrast + 0.5, 0.0, 1.0);
  float maxRGB = max(max(c.r, c.g), c.b);
  return (maxRGB > 1e-5 ? (maxRGB - c.r) / maxRGB : 0.) * rgba.a;
}
float getMagenta(vec4 rgba) {
  vec3 c = clamp((rgba.rgb - 0.5) * u_contrast + 0.5, 0.0, 1.0);
  float maxRGB = max(max(c.r, c.g), c.b);
  return (maxRGB > 1e-5 ? (maxRGB - c.g) / maxRGB : 0.) * rgba.a;
}
float getYellow(vec4 rgba) {
  vec3 c = clamp((rgba.rgb - 0.5) * u_contrast + 0.5, 0.0, 1.0);
  float maxRGB = max(max(c.r, c.g), c.b);
  return (maxRGB > 1e-5 ? (maxRGB - c.b) / maxRGB : 0.) * rgba.a;
}
float getBlack(vec4 rgba) {
  vec3 c = clamp((rgba.rgb - 0.5) * u_contrast + 0.5, 0.0, 1.0);
  return (1. - max(max(c.r, c.g), c.b)) * rgba.a;
}

vec2 cellCenterPos(vec2 uv, vec2 cellOffset, float channelIdx) {
  vec2 cellCenter = floor(uv) + .5 + cellOffset;
  return cellCenter + (randomRG(cellCenter + channelIdx * 50.) - .5) * u_gridNoise;
}

vec2 gridToImageUV(vec2 cellCenter, float cosA, float sinA, float shift, vec2 pad) {
  vec2 uvGrid = mat2(cosA, -sinA, sinA, cosA) * (cellCenter - shift);
  return uvGrid * pad + 0.5;
}

void colorMask(vec2 pos, vec2 cellCenter, float rad, float transparency, float grain, float channelAddon, float channelgain, float generalComp, bool isJoined, inout float outMask) {
  float dist = length(pos - cellCenter);

  float radius = rad;
  radius *= (1. + generalComp);
  radius += (.15 + channelgain * radius);
  radius = max(0., radius);
  radius = mix(0., radius, transparency);
  radius += channelAddon;
  radius *= (1. - grain);
  radius = max(radius, 1e-4);

  float mask = 1. - sst(0., radius, dist);
  if (isJoined) {
    // ink or sharp (joined)
    mask = pow(mask, 1.2);
  } else {
    // dots (separate)
    mask = sst(.5 - .5 * u_softness, .51 + .49 * u_softness, mask);
  }

  mask *= mix(1., mix(.5, 1., 1.5 * radius), u_softness);
  outMask += mask;
}

vec3 applyInk(vec3 paper, vec3 inkColor, float cov) {
  vec3 inkEffect = mix(vec3(1.0), inkColor, clamp(cov, 0.0, 1.0));
  return paper * inkEffect;
}

void main() {
  vec2 uv = v_imageUV;

  float cellsPerSide = mix(400.0, 7.0, pow(u_size, 0.7));
  if (u_size > 1.) {
    cellsPerSide = 7. / u_size;
  }
  float cellSizeY = 1.0 / cellsPerSide;
  vec2 pad = cellSizeY * vec2(1.0 / u_imageAspectRatio, 1.0);
  vec2 uvGrid = (uv - .5) / pad;
  float insideImageBox = getUvFrame(uv, pad);

  float generalComp = .1 * u_softness + .1 * u_gridNoise + .1 * (1. - step(0.5, u_type)) * (1.5 - u_softness);

  vec2 uvC = mat2(cosC, sinC, -sinC, cosC) * uvGrid + shiftC;
  vec2 uvM = mat2(cosM, sinM, -sinM, cosM) * uvGrid + shiftM;
  vec2 uvY = mat2(cosY, sinY, -sinY, cosY) * uvGrid + shiftY;
  vec2 uvK = mat2(cosK, sinK, -sinK, cosK) * uvGrid + shiftK;

  float grainDensity = u_grainSize <= 1. ? mix(2000., 200., u_grainSize) : 200. / (u_grainSize * u_grainSize);
  vec2 grainSize = grainDensity * vec2(1., 1. / u_imageAspectRatio);
  vec2 grainUV = (v_imageUV - .5) * grainSize + .5;
  // shared by the grain mixer and the grain overlay, skip it when neither is on
  vec3 noiseValues = vec3(0.);
  if (u_grainMixer > 0. || u_grainOverlay > 0.) {
    noiseValues = valueNoise3(grainUV);
  }
  float grain = sst(.55, 1., noiseValues.r);
  grain *= u_grainMixer;

  vec4 outMask = vec4(0.);
  bool isJoined = u_type > 0.5;

  if (u_type < 1.5) {
    // dots or ink: per-cell color sampling
    for (int dy = -1; dy <= 1; dy++) {
      for (int dx = -1; dx <= 1; dx++) {
        vec2 cellOffset = vec2(float(dx), float(dy));

        vec2 cellCenterC = cellCenterPos(uvC, cellOffset, 0.);
        vec4 texC = sampleImage(gridToImageUV(cellCenterC, cosC, sinC, shiftC, pad));
        colorMask(uvC, cellCenterC, getCyan(texC), insideImageBox * texC.a, grain, u_floodC, u_gainC, generalComp, isJoined, outMask[0]);

        vec2 cellCenterM = cellCenterPos(uvM, cellOffset, 1.);
        vec4 texM = sampleImage(gridToImageUV(cellCenterM, cosM, sinM, shiftM, pad));
        colorMask(uvM, cellCenterM, getMagenta(texM), insideImageBox * texM.a, grain, u_floodM, u_gainM, generalComp, isJoined, outMask[1]);

        vec2 cellCenterY = cellCenterPos(uvY, cellOffset, 2.);
        vec4 texY = sampleImage(gridToImageUV(cellCenterY, cosY, sinY, shiftY, pad));
        colorMask(uvY, cellCenterY, getYellow(texY), insideImageBox * texY.a, grain, u_floodY, u_gainY, generalComp, isJoined, outMask[2]);

        vec2 cellCenterK = cellCenterPos(uvK, cellOffset, 3.);
        vec4 texK = sampleImage(gridToImageUV(cellCenterK, cosK, sinK, shiftK, pad));
        colorMask(uvK, cellCenterK, getBlack(texK), insideImageBox * texK.a, grain, u_floodK, u_gainK, generalComp, isJoined, outMask[3]);
      }
    }
  } else {
    // sharp: direct px color sampling
    vec4 tex = sampleImage(uv);
    tex.rgb = applyContrast(tex.rgb);
    insideImageBox *= tex.a;
    vec4 cmykOriginal = RGBAtoCMYK(tex);
    for (int dy = -1; dy <= 1; dy++) {
      for (int dx = -1; dx <= 1; dx++) {
        vec2 cellOffset = vec2(float(dx), float(dy));

        colorMask(uvC, cellCenterPos(uvC, cellOffset, 0.), cmykOriginal.x, insideImageBox, grain, u_floodC, u_gainC, generalComp, isJoined, outMask[0]);
        colorMask(uvM, cellCenterPos(uvM, cellOffset, 1.), cmykOriginal.y, insideImageBox, grain, u_floodM, u_gainM, generalComp, isJoined, outMask[1]);
        colorMask(uvY, cellCenterPos(uvY, cellOffset, 2.), cmykOriginal.z, insideImageBox, grain, u_floodY, u_gainY, generalComp, isJoined, outMask[2]);
        colorMask(uvK, cellCenterPos(uvK, cellOffset, 3.), cmykOriginal.w, insideImageBox, grain, u_floodK, u_gainK, generalComp, isJoined, outMask[3]);
      }
    }
  }

  float shape;

  float C = outMask[0];
  float M = outMask[1];
  float Y = outMask[2];
  float K = outMask[3];

  if (isJoined) {
    // ink or sharp: apply threshold for joined dots
    float th = .5;
    float sLeft = th * u_softness;
    float sRight = (1. - th) * u_softness + .01;
    C = smoothstep(th - sLeft - fwidth(C), th + sRight, C);
    M = smoothstep(th - sLeft - fwidth(M), th + sRight, M);
    Y = smoothstep(th - sLeft - fwidth(Y), th + sRight, Y);
    K = smoothstep(th - sLeft - fwidth(K), th + sRight, K);
  }

  C *= u_colorC.a;
  M *= u_colorM.a;
  Y *= u_colorY.a;
  K *= u_colorK.a;

  vec3 ink = vec3(1.);
  ink = applyInk(ink, u_colorK.rgb, K);
  ink = applyInk(ink, u_colorC.rgb, C);
  ink = applyInk(ink, u_colorM.rgb, M);
  ink = applyInk(ink, u_colorY.rgb, Y);

  shape = clamp(max(max(C, M), max(Y, K)), 0., 1.);

  vec3 color = u_colorBack.rgb * u_colorBack.a;

  float opacity = u_colorBack.a;
  color = mix(color, ink, shape);
  opacity += shape;
  opacity = clamp(opacity, 0., 1.);

  if (u_grainOverlay > 0.) {
    float grainOverlay = mix(noiseValues.g, noiseValues.b, .5);
    grainOverlay = pow(grainOverlay, 1.3);

    float grainOverlayV = grainOverlay * 2. - 1.;
    vec3 grainOverlayColor = vec3(step(0., grainOverlayV));
    float grainOverlayStrength = (u_grainOverlay <= 1. ? u_grainOverlay : sqrt(u_grainOverlay)) * abs(grainOverlayV);
    grainOverlayStrength = pow(grainOverlayStrength, .8);
    color = mix(color, grainOverlayColor, min(1., .5 * grainOverlayStrength));

    opacity += .5 * grainOverlayStrength;
    opacity = clamp(opacity, 0., 1.);
  }

  fragColor = vec4(color, opacity);
}
`,Mf={dots:0,ink:1,sharp:2};var Of={maxColorCount:6},rv=`#version 300 es
precision mediump float;

in mediump vec2 v_imageUV;
in mediump vec2 v_objectUV;
in mediump vec2 v_responsiveUV;
in mediump vec2 v_responsiveBoxGivenSize;
                                               
out vec4 fragColor;

uniform sampler2D u_image;
uniform float u_shape;
uniform bool u_isImage;

uniform float u_time;
uniform vec4 u_colors[${Of.maxColorCount}];
uniform float u_colorsCount;
uniform vec4 u_colorBack;
uniform vec4 u_colorInner;
uniform float u_innerDistortion;
uniform float u_outerDistortion;
uniform float u_outerGlow;
uniform float u_innerGlow;
uniform float u_offset;
uniform float u_angle;
uniform float u_size;

${ie}
${He}

// 9x9 Gaussian blur on R and G channels
vec2 gaussBlur9x9RG(sampler2D tex, vec2 uv, float radius) {
  vec2 texel = 1.0 / vec2(textureSize(tex, 0));
  vec2 r = max(radius, 0.0) * texel;
  // Pascal's row 8: sum = 256, 2D norm = 65536
  const float k[9] = float[9](1.0, 8.0, 28.0, 56.0, 70.0, 56.0, 28.0, 8.0, 1.0);
  vec2 sum = vec2(0.0);

  for (int j = -4; j <= 4; ++j) {
    float wy = k[j + 4];
    for (int i = -4; i <= 4; ++i) {
      float w = k[i + 4] * wy;
      vec2 off = vec2(float(i) * r.x, float(j) * r.y);
      sum += w * texture(tex, uv + off).rg;
    }
  }

  return sum / 65536.0;
}

float sst(float a, float b, float x) {
  return smoothstep(a, b, x);
}

void main() {
  float time = u_time;

  float roundness = 0.;
  float imgAlpha = 0.;

  if (u_isImage == true) {
    // Image sampling (UV scaled inward to account for padding)
    vec2 imageUV = v_imageUV;
    imageUV -= .5;
    imageUV *= .95;
    imageUV += .5;

    // Blurred image: x = roundness, y = alpha
    vec2 blurred = gaussBlur9x9RG(u_image, imageUV, 10.);
    roundness = 1. - blurred.x;
    vec2 texelA = 1.0 / vec2(textureSize(u_image, 0));
    const float k3[3] = float[3](1.0, 2.0, 1.0);
    for (int j = -1; j <= 1; ++j) {
      for (int i = -1; i <= 1; ++i) {
        imgAlpha += k3[i + 1] * k3[j + 1] * texture(u_image, imageUV + vec2(float(i) * texelA.x, float(j) * texelA.y)).g;
      }
    }
    imgAlpha /= 16.0;
  } else {
    vec2 uv = v_objectUV + .5;
    uv.y = 1. - uv.y;
    float edge = 0.;

    if (u_shape < 1.) {
      // full-fill on canvas
      vec2 borderUV = v_responsiveUV + .5;
      vec2 mask = min(borderUV, 1. - borderUV);
      vec2 pixel_thickness = min(250. / v_responsiveBoxGivenSize, vec2(.5));
      float maskX = smoothstep(0.0, pixel_thickness.x, mask.x);
      float maskY = smoothstep(0.0, pixel_thickness.y, mask.y);
      maskX = pow(maskX, .25);
      maskY = pow(maskY, .25);
      edge = clamp(1. - maskX * maskY, 0., 1.);
    } else if (u_shape < 2.) {
      // circle
      vec2 shapeUV = uv - .5;
      shapeUV *= .67;
      edge = pow(clamp(3. * length(shapeUV), 0., 1.), 18.);
    } else if (u_shape < 3.) {
      // daisy
      vec2 shapeUV = uv - .5;
      shapeUV *= 1.68;

      float r = length(shapeUV) * 2.;
      float a = atan(shapeUV.y, shapeUV.x) + .2;
      r *= (1. + .05 * sin(3. * a + 2. * time));
      float f = abs(cos(a * 3.));
      edge = smoothstep(f, f + .7, r);
      edge *= edge;
    } else if (u_shape < 4.) {
      // diamond
      vec2 shapeUV = uv - .5;
      shapeUV = rotate(shapeUV, .25 * PI);
      shapeUV *= 1.42;
      shapeUV += .5;
      vec2 mask = min(shapeUV, 1. - shapeUV);
      vec2 pixel_thickness = vec2(.15);
      float maskX = smoothstep(0.0, pixel_thickness.x, mask.x);
      float maskY = smoothstep(0.0, pixel_thickness.y, mask.y);
      maskX = pow(maskX, .25);
      maskY = pow(maskY, .25);
      edge = clamp(1. - maskX * maskY, 0., 1.);
    } else if (u_shape < 5.) {
      // metaballs
      vec2 shapeUV = uv - .5;
      shapeUV *= 1.3;
      edge = 0.;
      for (int i = 0; i < 5; i++) {
        float fi = float(i);
        float speed = 1.5 + 2./3. * sin(fi * 12.345);
        float angle = -fi * 1.5;
        vec2 dir1 = vec2(cos(angle), sin(angle));
        vec2 dir2 = vec2(cos(angle + 1.57), sin(angle + 1.));
        vec2 traj = .4 * (dir1 * sin(time * speed + fi * 1.23) + dir2 * cos(time * (speed * 0.7) + fi * 2.17));
        float d = length(shapeUV + traj);
        edge += pow(1.0 - clamp(d, 0.0, 1.0), 4.0);
      }
      edge = 1. - smoothstep(.65, .9, edge);
      edge = pow(edge, 4.);
    }

    imgAlpha = 1. - smoothstep(.9 - 2. * fwidth(edge), .9, edge);
    roundness = 1. - edge;
  }

// Smoke UV setup
  vec2 smokeUV = v_objectUV;
  smokeUV = rotate(smokeUV, u_angle * PI / 180.);
  smokeUV *= u_size <= 1. ? mix(4., 1., u_size) : 1. / u_size;

  // Two swirl paths: inner (shape-masked) and outer (free), each with independent distortion
  vec2 innerUV = smokeUV;
  vec2 outerUV = smokeUV;

  // Vertical displacement \u2014 applied independently to inner and outer
  innerUV.y += u_innerDistortion * (1. - sst(0., 1., length(.4 * innerUV)));
  innerUV.y -= .4 * u_innerDistortion;
  innerUV.y += .7 * u_offset * roundness;

  outerUV.y += u_outerDistortion * (1. - sst(0., 1., length(.4 * outerUV)));
  outerUV.y -= .4 * u_outerDistortion;

  float innerSwirl = u_innerDistortion * roundness;
  float outerSwirl = u_outerDistortion;

  for (int i = 1; i < 5; i++) {
    float fi = float(i);

    float stretchIn = max(length(dFdx(innerUV)), length(dFdy(innerUV)));
    float dampenIn = 1. / (1. + stretchIn * 8.);
    float sIn = innerSwirl * dampenIn;
    innerUV.x += sIn / fi * cos(time + fi * 2.9 * innerUV.y);
    innerUV.y += sIn / fi * cos(time + fi * 1.5 * innerUV.x);

    float stretchOut = max(length(dFdx(outerUV)), length(dFdy(outerUV)));
    float dampenOut = 1. / (1. + stretchOut * 8.);
    float sOut = outerSwirl * dampenOut;
    outerUV.x += sOut / fi * cos(time + fi * 2.9 * outerUV.y);
    outerUV.y += sOut / fi * cos(time + fi * 1.5 * outerUV.x);
  }

  // Smoke shapes from swirl fields
  float innerShape = exp(-1.5 * dot(innerUV, innerUV));
  float outerShape = exp(-1.5 * dot(outerUV, outerUV));

  // Visibility masks
  float outerMask = pow(u_outerGlow, 2.) * (1. - imgAlpha);
  float innerMask = (.01 + .99 * u_innerGlow) * imgAlpha;

  innerShape *= innerMask;
  outerShape *= outerMask;

  // Color gradient
  float mixer = (innerShape + outerShape) * u_colorsCount;
  vec4 gradient = u_colors[0];
  gradient.rgb *= gradient.a;

  float smokeMask = 0.;
  for (int i = 1; i < ${Of.maxColorCount+1}; i++) {
    if (i > int(u_colorsCount)) break;

    float m = sst(0., 1., clamp(mixer - float(i - 1), 0., 1.));
    if (i == 1) smokeMask = m;

    vec4 c = u_colors[i - 1];
    c.rgb *= c.a;
    gradient = mix(gradient, c, m);
  }

  // Compositing (premultiplied alpha, front-to-back)
  vec3 color = gradient.rgb * smokeMask;
  float opacity = gradient.a * smokeMask;

  float innerOpacity = u_colorInner.a * imgAlpha;
  vec3 innerColor = u_colorInner.rgb * innerOpacity;
  color += innerColor * (1.0 - opacity);
  opacity += innerOpacity * (1.0 - opacity);

  vec3 backColor = u_colorBack.rgb * u_colorBack.a;
  color += backColor * (1.0 - opacity);
  opacity += u_colorBack.a * (1.0 - opacity);

  fragColor = vec4(color, opacity);
}
`,ml={measurePerformance:!1,workingSize:512,iterations:32};function wp(e){let t=document.createElement("canvas"),r=t.getContext("2d"),o=typeof e=="string"&&e.startsWith("blob:");return new Promise((a,n)=>{if(!e||!r){n(new Error("Invalid file or canvas context"));return}let i=o&&fetch(e).then(u=>u.headers.get("Content-Type")),s=new Image;s.crossOrigin="anonymous";let l=performance.now();s.onload=async()=>{let u,c=await i;c?u=c==="image/svg+xml":typeof e=="string"?u=e.endsWith(".svg")||e.startsWith("data:image/svg+xml"):u=e.type==="image/svg+xml";let m=s.width||s.naturalWidth,f=s.height||s.naturalHeight;if(u){let Ge=m/f;m>f?(m=4096,f=4096/Ge):(f=4096,m=4096*Ge),s.width=m,s.height=f}let g=Math.min(m,f),v=ml.workingSize/g,x=Math.round(m*v),d=Math.round(f*v);ml.measurePerformance&&(console.log("[Processing Mode]"),console.log(`  Original: ${m}\xD7${f}`),console.log(`  Working: ${x}\xD7${d} (${(v*100).toFixed(1)}% scale)`),v<1&&console.log(`  Speedup: ~${Math.round(1/(v*v))}\xD7`)),t.width=m,t.height=f;let p=.025,y=Math.ceil(x*p),S=Math.ceil(d*p),A=x-2*y,P=d-2*S,C=document.createElement("canvas");C.width=x,C.height=d;let k=C.getContext("2d");k.drawImage(s,y,S,A,P);let O=performance.now(),z=k.getImageData(0,0,x,d).data,V=new Uint8Array(x*d),L=new Uint8Array(x*d),j=0;for(let Se=0,Ge=0;Se<z.length;Se+=4,Ge++){let rr=z[Se+3]===0?0:1;V[Ge]=rr,j+=rr}let W=[],ne=[];for(let Se=0;Se<d;Se++)for(let Ge=0;Ge<x;Ge++){let Ie=Se*x+Ge;if(!V[Ie])continue;let rr=!1;Ge===0||Ge===x-1||Se===0||Se===d-1?rr=!0:rr=!V[Ie-1]||!V[Ie+1]||!V[Ie-x]||!V[Ie+x]||!V[Ie-x-1]||!V[Ie-x+1]||!V[Ie+x-1]||!V[Ie+x+1],rr?(L[Ie]=1,W.push(Ie)):ne.push(Ie)}ml.measurePerformance&&(console.log(`[Mask Building] Time: ${(performance.now()-O).toFixed(2)}ms`),console.log(`  Shape pixels: ${j} / ${x*d} (${(j/(x*d)*100).toFixed(1)}%)`),console.log(`  Interior pixels: ${ne.length}`),console.log(`  Boundary pixels: ${W.length}`));let we=A6(V,L,new Uint32Array(ne),new Uint32Array(W),x,d),Ne=performance.now(),ze=E6(we,V,L,x,d);ml.measurePerformance&&console.log(`[Poisson Solve] Time: ${(performance.now()-Ne).toFixed(2)}ms`);let $e=0,lr;for(let Se=0;Se<ne.length;Se++){let Ge=ne[Se];ze[Ge]>$e&&($e=ze[Ge])}let Ho=document.createElement("canvas");Ho.width=x,Ho.height=d;let Za=Ho.getContext("2d"),me=Za.createImageData(x,d);for(let Se=0;Se<d;Se++)for(let Ge=0;Ge<x;Ge++){let Ie=Se*x+Ge,rr=Ie*4;if(!V[Ie])me.data[rr]=255,me.data[rr+1]=255,me.data[rr+2]=255,me.data[rr+3]=0;else{let wi=255*(1-ze[Ie]/$e);me.data[rr]=wi,me.data[rr+1]=wi,me.data[rr+2]=wi,me.data[rr+3]=255}}Za.putImageData(me,0,0),r.imageSmoothingEnabled=!0,r.imageSmoothingQuality="high",r.drawImage(Ho,0,0,x,d,0,0,m,f);let ve=r.getImageData(0,0,m,f),Be=Math.ceil(m*p),vt=Math.ceil(f*p),fa=document.createElement("canvas");fa.width=m,fa.height=f;let Ja=fa.getContext("2d");Ja.drawImage(s,Be,vt,m-2*Be,f-2*vt);let Hm=Ja.getImageData(0,0,m,f);for(let Se=0;Se<ve.data.length;Se+=4){let Ge=Hm.data[Se+3],Ie=ve.data[Se+3];Ge===0?(ve.data[Se]=255,ve.data[Se+1]=0):(ve.data[Se]=Ie===0?0:ve.data[Se],ve.data[Se+1]=Ge),ve.data[Se+2]=255,ve.data[Se+3]=255}r.putImageData(ve,0,0),lr=ve,t.toBlob(Se=>{if(!Se){n(new Error("Failed to create PNG blob"));return}if(ml.measurePerformance){let Ge=performance.now()-l;if(console.log(`[Total Processing Time] ${Ge.toFixed(2)}ms`),v<1){let Ie=Ge*Math.pow(m*f/(x*d),1.5);console.log(`[Estimated time at full resolution] ~${Ie.toFixed(0)}ms`),console.log(`[Time saved] ~${(Ie-Ge).toFixed(0)}ms (${Math.round(Ie/Ge)}\xD7 faster)`)}}a({imageData:lr,pngBlob:Se})},"image/png")},s.onerror=()=>n(new Error("Failed to load image")),s.src=typeof e=="string"?e:URL.createObjectURL(e)})}function A6(e,t,r,o,a,n){let i=r.length,s=new Int32Array(i*4);for(let l=0;l<i;l++){let u=r[l],c=u%a,m=Math.floor(u/a);s[l*4+0]=c<a-1&&e[u+1]?u+1:-1,s[l*4+1]=c>0&&e[u-1]?u-1:-1,s[l*4+2]=m>0&&e[u-a]?u-a:-1,s[l*4+3]=m<n-1&&e[u+a]?u+a:-1}return{interiorPixels:r,boundaryPixels:o,pixelCount:i,neighborIndices:s}}function E6(e,t,r,o,a){let n=ml.iterations,i=.01,s=new Float32Array(o*a),{interiorPixels:l,neighborIndices:u,pixelCount:c}=e,m=performance.now(),f=1.9,g=[],b=[];for(let x=0;x<c;x++){let d=l[x],p=d%o,y=Math.floor(d/o);(p+y)%2===0?g.push(x):b.push(x)}for(let x=0;x<n;x++){for(let d of g){let p=l[d],y=u[d*4+0],S=u[d*4+1],A=u[d*4+2],P=u[d*4+3],C=0;y>=0&&(C+=s[y]),S>=0&&(C+=s[S]),A>=0&&(C+=s[A]),P>=0&&(C+=s[P]);let k=(i+C)/4;s[p]=f*k+(1-f)*s[p]}for(let d of b){let p=l[d],y=u[d*4+0],S=u[d*4+1],A=u[d*4+2],P=u[d*4+3],C=0;y>=0&&(C+=s[y]),S>=0&&(C+=s[S]),A>=0&&(C+=s[A]),P>=0&&(C+=s[P]);let k=(i+C)/4;s[p]=f*k+(1-f)*s[p]}}let v=new Float32Array(o*a);for(let x=0;x<3;x++){v.set(s);for(let d=0;d<c;d++){let p=l[d],y=u[d*4+0],S=u[d*4+1],A=u[d*4+2],P=u[d*4+3],C=0,k=0;y>=0&&(C+=v[y],k++),S>=0&&(C+=v[S],k++),A>=0&&(C+=v[A],k++),P>=0&&(C+=v[P],k++),s[p]=k>0?(v[p]+C/k)*.5:v[p]}}if(ml.measurePerformance){let x=performance.now()-m;console.log(`[Optimized Poisson Solver (SOR \u03C9=${f})]`),console.log(`  Working size: ${o}\xD7${a}`),console.log(`  Iterations: ${n}`),console.log(`  Time: ${x.toFixed(2)}ms`),console.log(`  Interior pixels processed: ${c}`),console.log(`  Speed: ${(n*c/(x*1e3)).toFixed(2)} Mpixels/sec`)}return s}var zf={none:0,circle:1,daisy:2,diamond:3,metaballs:4};function U(e){if(Array.isArray(e))return e.length===4?e:e.length===3?[...e,1]:Uu;if(typeof e!="string")return Uu;let t,r,o,a=1;if(e.startsWith("#"))[t,r,o,a]=R6(e);else if(e.startsWith("rgb")){let n=D6(e);if(n===null)return Uu;[t,r,o,a]=n}else if(e.startsWith("hsl")){let n=k6(e);if(n===null)return Uu;[t,r,o,a]=T6(n)}else return console.error("Unsupported color format",e),Uu;return[Cp(t,0,1),Cp(r,0,1),Cp(o,0,1),Cp(a,0,1)]}function R6(e){if(e=e.replace(/^#/,""),(e.length===3||e.length===4)&&(e=e.split("").map(n=>n+n).join("")),e.length===6&&(e=e+"ff"),!/^[0-9a-f]{8}$/i.test(e))return console.warn("Invalid hex color"),Uu;let t=parseInt(e.slice(0,2),16)/255,r=parseInt(e.slice(2,4),16)/255,o=parseInt(e.slice(4,6),16)/255,a=parseInt(e.slice(6,8),16)/255;return[t,r,o,a]}function D6(e){let t=e.match(/^rgba?\s*\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([0-9.]+))?\s*\)$/i);return t?[parseInt(t[1]??"0")/255,parseInt(t[2]??"0")/255,parseInt(t[3]??"0")/255,t[4]===void 0?1:parseFloat(t[4])]:null}function k6(e){let t=e.match(/^hsla?\s*\(\s*(\d+)\s*,\s*(\d+)%\s*,\s*(\d+)%\s*(?:,\s*([0-9.]+))?\s*\)$/i);return t?[parseInt(t[1]??"0"),parseInt(t[2]??"0"),parseInt(t[3]??"0"),t[4]===void 0?1:parseFloat(t[4])]:null}function T6(e){let[t,r,o,a]=e,n=t/360,i=r/100,s=o/100,l,u,c;if(r===0)l=u=c=s;else{let m=(b,v,x)=>(x<0&&(x+=1),x>1&&(x-=1),x<.16666666666666666?b+(v-b)*6*x:x<.5?v:x<.6666666666666666?b+(v-b)*(.6666666666666666-x)*6:b),f=s<.5?s*(1+i):s+i-s*i,g=2*s-f;l=m(g,f,n+1/3),u=m(g,f,n),c=m(g,f,n-1/3)}return[l,u,c,a]}var Cp=(e,t,r)=>Math.min(Math.max(e,t),r),Uu=[.5,.5,.5,1];function Bt(){if(typeof window>"u")return;let e=new Image;return e.src=M6,e}var M6="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIAAAACACAMAAAD04JH5AAADAFBMVEUCAQMBAf7/AgMD/wID//7+/wT+A/4FAmYIAqIKnw7+//4EAisEAUgGBIYIewkFVhEJjAoFAuEFA8GWAv6T/gz+AzER/25z/wu1/w1nAggL/049BQUC/y39BrckAQQp/wr+AZYNOvx9AQkN/pELUvMFaAZTBAgIRgsO/7cJNQT+YgkLwRELIf5O/wlP/v79/q4IGAYLK4+kAQ1tAv4IdMpc/4xNMBF2/lQN2vTFAws9BLf9/3kJJgsMRF3+HwkLxfv9BVL8BHEN/9gMsg7cA/13/vv9OAqWA0sOofP9TAsIe/4FQqoF4Q/aAgsQwnKQAwa5BP0JW21NqgmY/f3Z/wkI7whGjAr7oAkLrGGf/JH8jg4zAj4R0Qr+xQ8VZv1Y/8O6//wfA/5bAT79/lQ1AGn8egkKdom0BgYOsfjtBAVDBoz9/zG0A238P/tsbQ/+A9rIig/HCEtvIgrM/1lwBWgIlmr62Q5qA5FndnEIXa+PthUMrqiRfw6SAodE/0cQm6UOirP5swuMCrEOjvo/dBVSA/79KvCgSBL9M1E/TwjUag/e//2WdPZ2TQ9ZMvfPxRD7aPpmOFqXSPu3pww5B/wR00wTgVf3y6dXW137ffv3c7GNj/icJG+4xvYQ61++CZOVll8p//uXzgyTKg6m/1L47w3cAY8EI1T7xvgKbkr7UsGBJPNsB7xL2wuvd5z3svmDmgipcGT8jez8oP0R6bNYuVpUxRn9LZVkqIijYxK7K/dZBtjH/71ZT/1myfz52fVm2WBfk0vxUFj+Vfv9/9plbfz3yl6VUl+flbNijrpfpfz5TZSGRKAI15X14pSt4vwQKMHOTQlKifz1sKW6A9u2A7R65waprffGcfeY/8iyUsFh3rn4lGERMUHJolveAs+PBdb5iZFuX8S8SH7Ekfe8Lwy0t5cLwsD3s2TzbHXa/478nLtNQ6NtstW15QvaKgr25FJm4vyXwFlPInIPId79dUr77fmr18BGdLHIS/mGx6dKw64L7v6k32XMJrWl8ELA3C70AAAgAElEQVR42gTBCTyUeQMA4P97zIx3ZjDvHGaMYQxjhhm33BGTY8h95sodkaNkXVGhKGdUri+SIxQ6nG36VUhS0rnZ6tsVfR2ibKlta7/d5wH7kMaTxlOVozEoHgU29/ayNC9YlrZdyVT+Lf/dAsDDc/xfzX+MLBa2LK23goK0aXhCxZ8qIAdXYj+c8zviDOtRkhEtRxNajHWLuCtdcfQqV2mgRlpDD6wJpKpBrGON27qa4nNeQOU8ViU0pZ2eCMN5mWO7bfR17Q9ItpsqgZJNJcJSq6cSWiV4q1zIDMmkqzAdpqT8gI5G3qm3YEyliPPG9kiwF7P99ghNn7zLs9EXFvFdLmlOdKBAp2ZyGTcI4JuBPYrWyGCYwgFwOhTmHeYC0zEDSp1iX3W71cqoW332M++OAYJUrEySVX0c5lzmDgLcAQ1yFVVOgQ5l+j1k6TEBidTUek7OF4T2kDYo2eVGwOrglKyGBXYyBrxFv9ptR16B+BJ0IFCsryJve0ZEuzNjLeEcw/0aK/kyku6JW0BiicnCBFptKAQRRNRrtmUV/YOn6GNMHXddsFf1YZCHMnFWgcyp2gnLOWTTBcVQVvM/FTgJAHl0NWHHzL0eqzuRXTDCEO03DoThV3kezhrtpNqKW0Bb3MSSAJMmmVnLEpexS8JrmYOr4KXz1cUmByty3N/sbEzBSP8tfGSCJ3caYDhymsPdGbwO4HAl/+PYDCZNf+H6kofkNk4N4Zn6NM4y1lJD7Tt2gyklnrR48dgbfHXgd9uzHvpamm3wKhcaLcawXWxL5T97dL7MeW3aZ7NDWksVZyZv8VQyjm94CDU7UjtbedqOCvB2DdE+wFC6a5JcEIgkKRJ8cfTGmW/2jMS5LEWWKiGY0BFaDNQ++2+sOifPMQ7CcHeFx+PPpcbzRoy4IKmVwHg/1842BwoGc2qlRVoNjCF59oXsrcBgVEP4u1GIX7jshIMqqPdbGTRJzMXcyyyiNG5fr5qFrUVntrktt4QdJugkr1kzNJCK1roWpTraix9JVMpZcsxGYsJlGiSyEgOFZzHy6YVlilnicmxUVkdX/PetzMBk92PNJNkIaLhmA30XPCrMuncWxOZK9kpLnqpYOOsLFFmaf2Mk8OH+BbwPH7HBX2KGI0Ns80gleH+Y6k0YZcF0sWgpoJA30BBbG59XaKyBHoxFtc2p9sFvyXqo2v2aRKN+1HLPshCibfZESAESYsLXmz3tT4wNMp0Wali+VPN93JIJaQ0AcXGrNMnSS0YASPcaNh32NhO0sWHKPhrNVpCBzyk4EWR/PnmKE+3s2cDO+YF6OddPNx7G4AIrZBPldw6tcss4bqzb6hBy6ccf3YaBSNRBFELueRFp7DXWNMFVAT9J1LNTntEyEI2gJS64oyKMKvSRrbpPQGE0rEEmHyqCl2oQravq51FwJXG0m/pPdRA6Xp3sSLdwGwNytaLg3g3VEE2eFESy/GijQPwmYPjwJT+bH/ax0dNT0NZAFQxyIqKzET00vUDuJ+T25QGCclaGZiJBxsjtz3YMZ0PPsq751h0ldwbZstMgHfnauk/7n1eZxEmYIPf5wPt0KJvg2V9bcYWGgua/Lvn/xG5q98tPLcGzHaac2+Cbs3niyPtGgfYgBT2OHgxvhGxzApoPxPoCOtUNCXX+ojW0ug7DOuyrOOG5GkWhaAzx6ZyGE8qbCPS1oxzPjcWSrG/ICNaNMKsra8bIlQVvmRQ/FY4WiHhnrVz/VfdOiOu6u66gG3NKogJ/0rGdbC+iPN1pbZ4HQAZODS+mC2z9dNBqSzd6mTQWKq+EI3fXgJQdqfqz6jY6Fbs4sWT/QkaLUOBnMhWRmSdrpTy769BcCql1UOmaqtFbDA9d7qEox8Lpa+TPXX+xm40jrB7EBK1lwu6IMud9xh7NBZCbq6PNN/QdTu0BVa2neF+s8b1dGns5tMGxQIP/+fiY60jZNp9n5D9MLm4NLWO2gXVG4xwDXHeHXMFEAITOVUGJRoBUwOV3miiTEPPzLrwDm74zFsW9zkfCASQvPi2RaF9qJ2HHWMJNxCHzDym6tNfXiEe28ZnjmHVGwlSvfgBo4afqcoTh4NNq7QQ1KrPJW+1uHEK1VvTghGa0DAePo8D6D1NCYgEPY239D/RQSUMxWJsAIi5KEp/3/9LH1wSTwl8/mfekwWyIhAwMPErzWxVSL7sFnFT1NqJ+Zb8hX4cqwyucXdUVkaqNeVL7abNtJV++aASn/d+Fw9qlVwplz4SqpVw5CBK7nq483nxbZ8p/8TtFwr8oD5uhq+lxfovd0x4+MHo1Wv14SJzqBo9Un1KCZ8NWfbA7jLeoMjnCcS8bjtKuxii0+0RPZlLS6NdhNKHeN2NSdCswa+K+aGFUTD9MLW9R7mhPT5i88TZvV5rWtuek07W/vBev9eJznPGkM8FrCZ53AB8+Ig7vKms99yRb5fpyoQssijTwz0i22O+HvjsjyGXpqseb4t4j6YW86PfJF2cnjmy8EKVF8sIomGUdVGBquOIDIlHsrgPkJEzw7KovqHB/kS+NPgs9nG9FkG1MJiA0GNwTyj5dRS0uiWTfSLf7jpL0ioLExajL/OJPkUbA6CIdKjpU6XrSY/6mE5Z1IDBoHX7tGx9fFkJZQPrPIW49pj9oUEykkiolzaein8mBh/C/0eAzYoFXHWJxYZWrv/ayPmcWsjfWyDy8ndnmPTldcJ05MaxOoIHWPcND2SOan44Wc1Oxyk59KHbiXwbrxB3qvAEA+Pd3zc3MkDFmxjG3K4ZxjHHfFXKNI691kyRLjmRCUmTQWnQo6XS8JNFBsTkqiRQpijalraTe1VPbpa1394/4PM+naUIl5jb9OQw4tXHsFyAoD/x8vmlYJu23hfowcTnJOXSMUdKum4IqKUd4HJguRiprd/Etw9K/NJ+UKE+T2v39ms2JRGhtNDxShw6kmZEdsr6fwVSzZUCgj/xK8CaD46MMqjtVmEE0DTPS7yo7so402lkAAr5A9TA8YbapYO+4tLHK+uBAqCsdrmkNB/tSNQxgrZRiBjhVSt904TQbBmEDW36UhZEwZN9TbWh1vtrLVYdkQKayJHgjO5aVftyaOhbtIVFjq0gImWcFJbXqPp+aGTaOzHzPptvWbli/tEz5BHs2WdU4y01sOWIdG+CPWbxSDnQ/KbYgddG1ggtPPUFvXeLdNH2EoslAveJl8GUVaLs6WWsoo3G2Q8KnvSkrNV13rJm4fF2jG2NKE3FMgjWPyCyVVZXDxk0WKQyzIcdGvhovfXwvS237WZN3PvX9Dh50V1CMuemc5AkPWBJzzlg8giqz/M3mICBajNsO3PSuByw3zV51gCTybHlfu/R+zXwVekhzN1C0gZCgqc3x8EUR5Mt8LndPRv3AbLnf2ZMLJ2TZBapthY8hSsIET5/vpH1T7/l1IKZl4pTp2eMVFT8J+1JyElnizM32GmBQTaTDJOwuvPCV3QDonD/6xjwgR6SA92MF+v+Xlo/BDyOZJpkM7QFh73uKxzX9hlDol/x5HVESyPM/HNyF6MwCg866UWXm9Jd2xsjrXyEKgjl11K41nEwzFzjyP0V9T87dStAustB/MkOwBaQoOCNG0+6dfSw2YIL2d+aAFbtewoPIATWJC+6il2nDFDx8Vlxg2a22oZG4My48gnrQEcDxOuE71wz51mkfvC3B8gjF04baNRpg6SGoHIAc+zB2Qqqn9yEzCXfpmpdN2kxdkiMQ/W/X7iT/RzkpBGvlGrx2Bs4pl3s8Akl3mRTsubk3x+CQH47r1ZNgECzf7IP0nV8lRUj1XqsW9+wNI0+oAx/lOGVsHcmalqdAqT/Rb+rp3wthEPxjXI6irxhTZc9U20OHSbYAJCX6MKHYW/P8XRlyam7KHfk5VTu8Tmebd889NmQ7hiuPb6bQu8inM/FOXkO7iEWd9hgyBVEErR+8P+Om2lFcXGp8DGe734LHfS2Pk7/pzSwPvdrkd7/NgVo0V8s5ir4NYME0CzGbOVoiygQKh+vexBN5PkUBa1bYInKhFqBi7f3FP9xdy5wmH5ByEL6YmlsN4H+lvQJBG8TSvwBmhcGUafV9uPlIYlkx7S81YuG+rzfC3Eb07PGLSnvKO1ujlkiGMoliWkYJ6XYpHzhP4z5odeImZqKxZT1hFN+arPz5Dw2e00ODXsBCGrf4jB+45ZT7UrN7VBRUYgrUJx0WkxNyMCSxRCIYwgyqxP8Zv9VC+6aiUgB0eIt08YI0fh2ZFRqSilUuRRvmt5jejdoSCjfaRFSca6RXh9kVAjX/OeC8Fbgdo+Ffx9K0zF8p4sLEk27kG2vWNThL82M/h1BScI2Kr8fOKkYdh+WXxAYVPhsD11sx5SDIEyx5CGwE1cQ3osdYdlEP3/AZPwvH8oc1WdqXU/OM6fdPELtY9JRSNHEepmC3ZWgsLZss2H2qwq00xxA81SAexVdwbL1ektQlJeVMZAGObIMXLK5lkb95dhjMzkc/Lq17iiAPa1uAovfIZZLe/kaNzRCUCr39gjN5YW18DwBEKdQkVriaJc5BKEHi5s3DEMukQIe9bStXDHyciJ0Xv84FSgb6OW6WuhFqtyjdjWTw/jt87MnpqzC9LTP5d6vqhMo3Y4u6dwfNAzL++6ah0G8ahltlcWiZPeGtcG104UJ67f4QMwOqq/jMIFw8leQ9VsbOhuOtjYqx9cXIaiBcng3fueAQPIz7hl+NJ2ltWAECQIyl81LAaRwlbECUyuuxtH/i/nb25kFilIsdm9q0qzIVxbO2/dyBPwsOdwI/A1NIhXctIgDDfKCMOLIhEHXE0TYiDRDEMkzWtQ9aBbO3WRIhTdI8MGpPh+xE3SEvZM3TsaSkSwo8aIp7vcBPSpNIUWc9dx2ihGIUfcCMA6h6H0sgzlYo2LzwzsSBG/vPLUKBRAIDClNo2hylJMPNHUF6/FyCi7vsPpUBU5f1Zryco/9dyqeIEYzdzRL4fhRqyDTW1lv0jlQjuBtfaUaKBPI7Hr/G7RcawKWd8xytCCHq0tGrABFlLf+tFnXvcFRUS9SdsaU+DOI67yy47KiS86yVHnkbvbnhw7R5+QMX6efQ0ueOVdVkKZ5o+0GzRYPc72WXnZ220/EEPvQ2mJs9umccvaJ9JQDlWujkWdH+bCuOl6OBriPwtt/6D57aofIHy0JVbraWRZDo7xiUeThF4JL+APjur4ftrBDOoDbMmJGGRvnl0iv71YPgcPgMSa8PT1ZvFkRgx3zPM6BFff0dTJbRNIHNd92hlQTTuYNVd2W6Pu7Myx+NgVOiFPeih7aHHc/Dn2tVtPIQZTLWhr1BSVJzNpZo72uzoDQW1D6KG7aCPz+193FdMxFtZ/hYE8idJqfsq7jHo6USnTep5tp8D4LWtSPqIJS9+U4cc8Ym8lJ94wuv8uj5DlIsflhtItJUoeNhAnkdEmUMIsLbGt6thjaw5suLGIwXg96aII8ttrigpcKpcdmqmOegLraj5h8AAQj+90zF3YhqscELTAFaWZuUAQMThYiUb/FNHAlDUttdbQAyP0iCmwvBlXj3bwwGkEZxh7Y8fY1TB+UUdVfjDXKAaoLYaWGWCmVzzxQxUQK7wSFq7btNyjcmKx2vXgKNSocDI3W0q3gacABoST1YfO0NC0OZ3VJ2PUAwXIcsOj7fJ6GGGw3hkT0GAMOIASUuHGB1NI2BNAAuhQtFj2vT4FWOBwA8AZQCJQw8v+fPYq97G8tFNng/7Ieg+y8KHAcI5wACkQOUMBG9bgUsiYNGzPHqgpWonRw8Fzw7aDForw4oGUkSvQQ4H18ev2sHhEVc+aMCAykFFh8LmGKQVJKhIlOdALmkAKIDBkf5txoCxwKdUAz0ToWOJaUGAeneA3pOjwFyZwApO7V3akpwjkl8oyOFoQqEjYfUC0cBHVCoAzuMMH42EggBKSJqxhsQWwBEu1doBqQKAktnbzMzwTSck8w4yPZwGjYeKiAjDxSHIz0HE3EjHAUOAk5RLXQHqIsOrysqUAHM8BmGZRVNw6Mi1QOeAQRaLLABABIkQAM0yABTbYCxYAC+HWBJ00xdN0r3YZU7ubbjAi0CrjFHxLMzaNEjFLz+4ScStCg4r358a5kbAtifbaHcTY18qVrMIdEEISdanHgWFdkBnM8/SEkTKfoHaS1aNTmZvNwAflsqqgZLAjBXyAMFyrIpbAVGV6oAKrCcPqAr45KYS/sfi9mObGiSlB0D+wALckOOCGOriDK83ywNfxUfTw5tHzwDGiJaJ4SU9holF5fx3X6qZhsRAQeNjT8E/kvHIKvUY1sAUZAea4Onlj9sE68EoEUB458HLCDmAB8MIw6JSiQAN73SPLEOfGU31KMYEYrTousmiyRtBTQ7ClaT3ANP6uFYKL84ahsIP6ssogAAK2ks+AYESgB6V3UYAypGWgKVqngClwwJ4MMim9fqCAHJWh0U5DQ7OVAdSk8dtdOMDCrNkgSBo/c0qyIuBDEFbkh0SUHxE+47GQEo0sga4YD6zesDkgAXwjKzLArVShiyFFWSYXkS3iSlNQsBUb4kAQKUESNv4bFLCMoBtfxJAAAACsmEpW4PjIM0DDK2ZbpZmBCz6FoZBgXsbtnLKab9EAxgAVmSeUimBgihp8IvMSfWAwTyz2AE0IhEJxVzmmrwNT0PncoCGQXQtXwua50xk3uPDI1DfqKHdklTBVYAioGcInu/CGIX1GcrkE1cTAHQHxBAprY2Ib/AxT4WBxZveQAd5CwBQsaMPgkdmgYbVQpqCW6JAP29BmFQDW+aDAMuXCMvfT9WrGXn00cmaaaXZvgDOV/4nwXQKgfTiEmisC6eemBCMrpfiElpnHRef3auBiVEA0qLWeFLEAUBBa5BCblqmQV/CgAZ1UEFS2EgCvpyuAMpGyc9BVooZsCBADmIoACXkboDAEwGNNmnABevAQcGNhceIVFDux3uWIIEPQAsjr5l1g8ClQpMAwJsOVsOFi0Uvq4cDl8PEVl0AAdaC6mFaVQiDNeeA9ECv47hpTZ7Qk1VRRwbdRax8vFXryTiYolAIwprBlZ0pa+KKl5wBU1lQRMCjFIw0l0YdXYDC6i9MgDUC6kp3+A48fLH86hBDQILLQBhZJ5hWwInm3QIHgYZEWvbV70xWqoFLAPERDLK4HM5/cWVKbX8bAMEE7o/Am2aue5ZF6OcLqqvVu8EC6f8aJbYBZOWXW5xKyBANEqjA6AskyIoAf5MBQGnKBpoPTABR+0/oFUHAU1VAKsOqV5NYgBBHwZZh1rUncwDCp7sSWwDQTYKBQdpCzmIrMgNN5QDEbEvW2QFgmmkKFOns0WDQamWLPHDNVGTniIfRQ5HqfKsg8Uue/ER8pZHd+ebUSOm7KgF63WiTIhrWg6oJYgEMYc0LhWELTvncXdcgScC3S+BnrjLYYsZK1PXQ4GJZugCuQAClGncjGcMCJwGMHx8c7mRwoVCQAMJPQO/MQBbcs68Zz2lDQgs/R85PVvPAzRJwGkC7MYIF/UDBRoHd1GhwYuAEoXDO6sFqIIUr3wOHGmZFK1zH11Bh8iGFWc8HgEoQwXvQRxHJDEUBTF/AplEfWUmWSMJpiEUvAcghlFGEQtETwA/BxQAeDBBt1IYKa4cADo6WpUuAAMg0w4DBroB1hgTiAJ/RN9REX0qcIM3Fb7b2AEEm+mOawIEXgFg1ne8ByE6fvMKVpI3IjdsAQETBiWUmjZGDQhjQTF8FgldAgNRNiACM16kCBXhkWoUp+4SP+hEEghL9k9wZjlmc6scT6cUqAASj5U5aTAbAwOEl3ICCG25JR4ffsEKYfUNKIkoY2UMcAkXDqEhrGQ2b2RrqaXjAx81CAUWeXVrAI4mGDm6bXtoAwYVMi4GSk5PUVtclscH8gIhvXQ9UiUA1unQH3gHBwkwq/5SRAaUD0GYbE0QL2MAiQbzlasuGxcYAwE0vhmvfgAe3CW/9BQfAiZ8Tnxx5COM3BRtf6U+K/tpYA+lJQO+LQPteW4WmCHRYyCQALcpWAIX8w0S5CQPI1seMBmCcEAegczCb/8FJpCzbAWD3H5NorMaMENXbcyM+SqnzMa1KAA9KRESUQB+C5mbhqFe5lVYhRtCGAK/a7AxcRIgu2O0PwDuLixjUViaEgz3FA0zqDci2tBRCSARPgRBM/NkGRlZeCFnHlEiyaQrgIgQyl66REcXNJslVzwimlyANCOKfrhClEyKOdFL7hiibMlFBQQg1jaLPAADCPz3BFXbRsbE1+oiTTkKCl8XnvRMQbUbRUgqR+ICSw/lJnACx3kIAhaIfB8W/BnkAGo4MoPAYEEA7RTnB5Sg3RinVnQRBQYS8wR+CaYzXT07BdYMDs8Gu44ABtULIyJHDl9wejIEAGo6jg0VoCpEOI0/YewzCgIzcEmGYDY8+rhtRfEyZQblSwUeDSI/X7sFhPM8FQbc4nCqKe0BtEIkeVqJcscyajxYOUfpyk2ANDYfAOmZD6zJTRSBDpgL/N5wnUqyClKcYB05MI1UBooALCvUhuAcyf9sJiv8GyJRzX/IQQCyC3ZBSzwcO9sXB4AIlRE2vh0HBpcF5grsAQPnqAA7obcALildiZ92TM224bdMmAwPQINWrPd+RCgHJxgDfwMv0YKRlEBHJnpxkJytDXXpANUtIEdWWmUSBAcJCSPkZZ0GEy8MDKof72cdh+oTQjqaLH0McSmDa3cQnJ6lQ0N/+aitLGabIwgrEzCvmmp/o49p5V0GNlRLPRbu2UehI31oa8rgCQhEB6mYuZpU0KMCA2URBW47L4EFCEEgFz8IC8xlQBN3t0iRJY+oxFKsIMEPAMBxbQZ5ChYjF24zfKVBA5UGcHmAAsQ3Zgwn9mMueQ53L9/rahkcB2PJEpl5AIasYhP/UBsSETYp00xgawArAIQDBEgPegICAY7xP353eEuT/Ty9fCWnKMRFNQQACMlLA661MINMsM2jlS7bJr8GyFo0bmasanYGCDqsgIONKQqkAGeBYAkHowDYzhhEM59lCAFQLOH9SCzwQAl9AQZI8AdUPFsoFXJbAAEoFp1vvyL6CQ8nDsdymYQNX0B+FM0EBi+IBmIX5R0i5ed+S0/eRBB2EQBmGBUDWLTLNyEHJKJOPiJaTmkSDpwQNgYCGQqA1LUHqtAwOYMi/of0CMIHTBipAIYEO2MKkkC1BQPDFD4Ax8nmll9bNkZ7bmwv1wIH6qkQQndEHQYPeXxUrLUnE28cVsctUWoZGjYVKWe9VAI7RFHZnmsoBWVmYD4xTWNtGZ9wFawr+wAASdAIf6sAjAbfucWuRAx4jNliQHDSAII30QYUYqZ4xSGTct2+WT1bCnw+AJcbNXKKSE8ZFR+fPATWLFkeHQcVH4CxT9sDtA1cAFADBk8ZBBaRRpJovyFHBAEoMwPaXYvvOh8bfQxDvxShtHKe4KQeeg/AXhcIJKBkjxwgXgB+PCAtPifdTwusJGdXJibqGQzCPyySkBZJpz9En7iGYiCX83wDeQbt1TdkV6IAAGxhL0wERTmBBzESBRUdFRMctnmVblQLazgBAsJXtHhcHCclXRoeywgpDynhVqyFWAZBYTWCEviIXzaHwMxdN05xDT5FAwDkBC0TbBYFo2ssKCNOTQkodAEG0uYMXix5sMvSBZxfQ3Egc5k+AjwvJQOEN9rFpuYXv4oFPCULWRr5AKprOYWuCATtAAlKBrcGkIICAd6cnwxqtl0lfz/5+hUR6q/mHdbFA68Qz8syO8Gibp8LetHFNF8tRAV0bEYORkJhTRQFxAMdPwUJMicmXlQKBmMsZwKoAMA1DGAAEQEnMhcBtQZgNggLxcHiAoCFFYEMAd91E7K+4vHKXBbOfJrOAG1E1YEkqxGsNwUr0w0pR2MitIQ5BlqXAA1atwMCSgBYnTuUtAxxNg0ApC4fgrhL7D5sQQM+pLcGg2RmHwIZNZPGC/cI+3Dbb8WlBSCJ/uO2txmjCBULLyHgqeRjEBLnACxYAkBvBQE2owNsMXy0kzWqADm6Oh7HbSK2kQ53AIoKAFWwN02IAuhiBIQgP30OBTUCcpQr5T2fJjB+bUd/2g5Go9sMv5CrnFlpfAWsi+mamCLtIz5VFsBrbb4AM42rGna4cyoQ2eMO3z8NN8BeNKCKBQp3jFrOL+zqP9WWCQukQGBjmPsTAChybv4zgnVctaQ+ynQlaFQJtTPSxEAsRLwRAK0pStgs2M0EBQtIBmKomNWHKHU1uDIsAg2kEHvlUc5/AgICJ34VcpskFZHSgGFydLhFCo6nCXFfWXgIGgY6R9CKIkFdswK6euK1SRkYAxdXV1Z+9UWpQQOzIqloZy0FIoAZfxX7FAEasEKHC04pAAbnGP4CkFFkEZniWC3xBD13ADNArAFjkW8nICQKAOvmzBI8y+QwMBUgcrY0WJdtSxl0hFiiptgP3hDTlmpdVwDTCwZ0BDrZS0eTQt5GALQLQQJcPsQNOkguZZwCIMTEeadTAyR+ijoz4Qo4VzZZAAAlkSVs6VUcZJepUq0Svzx14BNIbWLpMC7XFJGvfVpoWr+cAI4twmWi2I9wqgwAaiwDPtB9E7z2SlYSA4hvaKQ1nAZ/MnZ2kRZ5P60FIq16lCYDVwVsKAx1BqPRgzsOZvKTPIoBn9kCKTDuDtMFqtp2nRYWNRw6ZBc0MvZ2DYu0CLhiWBeCK9jSZwBQ2CySAafnVwKo3rdJXGWGUQv5gHlWsQQUAFUmWXi4AQNX/oqvEnkEUKG6tlZ9QkzDT1jLpmR9fWCg4wByAi0AWeNCBgYJ12ItvmMCNwrVZkYzcU5GBs8aT0XcqZ04IN6FTgQuL9dZDbIa1W0ER64dUb07oB0eE80fZ8/do84xBFGBcwGbppkJq530TW9GuGMsjLJLNAWrBU0KAKYedUoDH3QB0iGTAE7OOxuOVL8BIAMPUxKLA7HUBjHBHEQvFD87HYE40ZqAAXEF3+EI/FQAACAASURBVAA5VAcYSqwlTR4TFY8AFHwtHQXQhYMABwj490xjbrxCQRY1FA0MBmQdfy8KK5JQK5jIhiNb0AgjOAP7zB0TqcsihQUwRXSdVE4CD0RhWQx6EEYLhhYAeoE3P05iEwbgIiTEHEUiq1SOJcmGFl7Xv0dlavCgAliw5QDiemOUAuaucf5lhTXGhc5AoiqoZFu0WZDr+oQYAoJy3YAB2FsNETiWuCXLoc1tIQasfWYAMgQUTgYARFslHwpiRDUs1hBRoB0bQ7+s0NKTRd1E/RCeHiCeUK9JN5EAdJfznAEq8htHb5ADuUQCf8tY/UgQKaRCDSYrhAiA7UateS9WPksK2cYTfUrVpCTmA0SUrFBkXh0Am/veTf7P7Lb4DU8aKbKXz0zdwW3XchzRimAwkx59hHaKO2GnMbYaFW0YBYkNxWp1SEXiNNCm5g3DNIMgtw+ShZNpOpYq/Q8AswmkIiOEHX99N+JMMAC+JKYI7yrXvJWhZgcNbtz2wQA+bk7APAHTMxnOjSWcrcbzX+OZWahITJEaSlVq6X0QGs2kD7jsDlU8ixd3KQOKAgHdAVMANmNMOIuMjEusSjd7Aw4HHBUmlmJgCkxWYk4Veq5jVQ9CFDiuddoVjHF4dDYARDwtTkEhkSROFdWSdDsWaCj4BExuaA8OTiCxBNJIORyAAoMOTk1iT5wDLiZJBrs7VV4uAKKQCxESEKAfymPGhzOP0pVhBGA8ol5iCxpyOoZZFCJJRRXFTm8sA7PfEnuAEgFx0kBskwNQZhyzMLaesB4SdgBuQAKmhMetRhYAICQAP7EL9S9J8rk7xDAYgIxMIlDWBG0DAW8BYAdGkayHGwwrAi4b/r5sA0rCezgdXjtnijaFR5eSBAz/aVQ+mggCDxmYem6hDQtN369pqjuUEgAYD0BSUCT2CaA0BkkSSiDM6jOEQDOFjTDiIQAVX1TPI7bMwK6hF1sFT16bBoFTnVAAFcgndTYODzc/52xpHRZyNxDDkQBPhGMNhklGAbYDJLs3NFGGnC8lCpbuAl06ZWbRM0QQJgfnBAVVCyqR6L9SLIHQDAVNGpYiAIc1AJk8AIAA0TfDOzNArLrhf7hEtVMnMAEBCT81VCmAL7wJ+AKFpQS0Xx0tbQDcQgEJZzcdBW4AOQB2yAAFEeGWwhWAatIHABBbsCfCPlQAikYBjxdYEHgjNAUNL8OWdGkAXgMfOQDJ05gDZyTItT4pIibKF7+xXSp4Shfkxy9Vylsra8P4h50uKHAGw0KZJbkH2GZs1xvMPI3ddzg1sNxcsWHdA6IsCN0GeRJtVDCuDUWwaQAlQj0Ad2Ca6wMJA8+cfEoKOwP0EoXGHg6EdQUZaed7cUveOVMeswMfGy++GDwFsSsb6S9ehSIqVZF71JbZh6LBFLIRDiAACUrQGh3yN1sIIYIkUOeTKl1MTeQYCiMBFATQgh+ynTsCSAOav9AxNUF/AClE0gY7BIsUJiVNABBFJRT2FwgAslkF4mtM9lMDI6AGHrsDBEMhcPQBAnwmdg8o7YkIzxJYkJ77A35vQ2M8AOfeGivv6N1CumQj+RUGPQOXLeEAqgIp1Ig6o3nGdRl8PTUJyQFDEAJ/KNdr3gkIBywcNHDoiAfNW0CHClyw+AbbsU+ruOwbBAncmpU0WePmFgtJd4UAHD+zLgBSQQAugirUKWA8ERwyAjfDPLchDh3EdJRQgbHANWS4bDX2QWzJ2mJZh18YFTBxVgJsBe9gFSoE7VZXKLlzBo5G6q7l1hLxmQMMA6MLWH9PJUb3QgGZC4SBAx0BINreFj822QBjNwMgk00EK/kAtPUvcwxhc8cPRQBSsLgAbRwSGiMBLa5gDN0OekNWCnc1aV9sqeReuiznCC+PLMjJAh4xhq9iAwgOI3IvvyBg2TibaC5IlpM0Lkp8BdcGL9/LB3D9u3oJVwBZDSkkPQIITsjVS5NtqzukBoSUItLaLUeGQlRph9bxmRwAOCK8upGsTd/aP9AhFkwjBnErDQYAAT28k+5LG8IaPTLcvCciEHIbDW8PS3F7ZABuCV2xjgQ+9MHk5jktIvwbTCddCpWOGVBD4QIOfa+MURkdX70FKoRNAA08ttApUKfTq7tHm6YZAJYNRtEWHxgn4AKWIzQrKipAgSK8tk9aOQpky24DUkQGZnVQoRUBP0NDRI/UwgIAMfAoEBSLZDEgLRO1Br6SV38EF7rXIx/JAQ8E3EALBQcSgN0AFFDXMM+Lcw4EFpWDb2knRW/mRYYdfAUdfQLwWhkUCJQyms1ksgTMpHhbAHil+gEBS7anHDTwiRpCrmULHlgkaWl2VL1GDsrg1apysgeLQcKytiGpZUOcDMqz7zAAQwIiuAc+MjjuBK+JmoanK95NcXD4JyZd2Nh5dmU8IRLLDQdeCTYLvtBn6g+P6dw9JTYeVpoGi4ogu1N/K1HYkQC/YBpZAtrEZABeIfY1qIPPzFLFqQ4DDANRwxLNOQFjDca2WfiWsYh/pDePNz8H8AwduiJsSFkTWQRoen8WGw4Ahh81nyQBP5AGhR0E26ZwQ6DHcrwHTrJhA8yogTgLH9PiAFsgFGUJZgB2SLsyWzN9ASa5CB0yXwEJCam2WKEPNT54YlMBn+0OZwAdDwgEA9SnqxNDFoEDQT0NGaOFEHRADFm8F23JWUQQGhMCArWvLhNCfHChBBcNC6QNK40boQEAO+lRHA2CUxLhZyStpJ7pkDc/Cj5S9VMYHgC1PkR/KyVZmwEdKqJACDEcjSYbdxq+AKHVJUhxUMLPdHUdbAACCP33H9UAA8AELkYySGs1NZFvoAsnLu86CBTGMDtrpS3xOIHVHOVVSwUjxA3XFS3diDMPLbOzB9k7Wc9QwVJ5rhsB6E8S1AAGLXom2BIGMhblrl1bFXIYjQSmRiUtBVEKRbNsx4GKS0NiJC+HPpi9LQ76mjyf6OVwqBcGUmYEXgMTd2A6HWqzv7eGEQxBjkcBU/NVLCeshKpDLHJlq2tKGXeSSwFCJS0yAwEd0QEQYULiWW5o1uMgCv2UbVQVInoFKCv7FzYEEgB+31t4HjUs6mheCcGtRwxkMsMlBBHf1b0ADh8dZLtXOJM2kDUSjgxbWZmpAjISVgRbC4sCJugEjdR31gAp7hMAnkgTM5YXSQOZPGsHOAKwefkwknwPEBMqfn0NhJUI15ICbM0TWmmseAWuYeBQiaoWCRAA1AKbxAo92wPXEUQw7wDfnSIrnG4CGV3YXaBnPavwW4OXApQBfZxDwQ1iC6MENCEJAOKZqDFUARg48iFDTDLhNwWjqH4WHAE7PALJFQV7EwMBmYl4Mx4WDqsCAVgA3AQC/Ncp2LMA2aotBnxeNApPDKe9EVSiGS9JMEtKwJUIlwMUDac5oIEPRnapEikLMwAhzQUgJ3QiA/CiOgqWe23hYA0ZAglKDSQZOAEOC72KBJoavjfOPF3IWRciaEYtEzhLKwC2bklkNZgpRwI6WBtPAw+npsDsD6wU0TJ18JCbBy4aNIHPCstFAhRbFzkDOiYSlyULWoWJuUmHMaMPQhe5B3kbXkVL5bZfW0cOMzb+WAAAkGLfDwBkZAAVpGI4umrpsOchSIGKAzcBIjSXoBNokAlDLAFxFpsCbPTQTw5xswgtiyR9QVUGBDzWTAaVDqEAbCsATiO9za1IUezkU2NfcW/LHFaJ0Z8ACSpJVAV9AnL57hOjBs+jBFaPVyvne8dqLUfbF8GOEKVCDVsBLgxdJgBoClkAqUMmZS9cZrUUCgko/DTSHhYGPC75Dm1CIhnzGV44TgJ57DncEMTOEBWMAIEzFCASqi8BMQDtz2WwAChwVFEFYF5qEVJU837Uyx7fUGxE1YBGgu1N0nEsGiYBARCJGiv7nw4CCctmfyoGrnruhwzdwJUyHQMCWypq8T6caAAE20uVHZAlymbvOgSEAwDthEIcfAVjEQBvBRkXkhxrAm2ikI8RNt45FNuOoFokRRdegaaQOtexKJK1HiUAJWEDJgZz22IINjqFaReWG/QEzfsCRBPGyDdYRgcCrzIksE9ZRSXiAdKtH2VYAuzuqgMa3rADi5QGUH9vDzLeOQIEWwAJV4ubXVPDh5EkEzIVBjBkdMcxmAdVxQcDjxzkZr7HeTUzAQ3p9AaLaZGNHWb007EKkvOzc+9NfzgpIllL5myLFbQLygM4XgYF1J2Tvk0uFwIOEtlkSmFFA/yLJ80NAoMAXcbeHgxwl1jcouxbixCh2lPHTFx3qtaG2fp20wrwOgAL5yMrCgRJvQQtg38vXwf6doIW284PZBpHpsBJPzedw5AHCAEMS7YabRQzbkW6L7ndADPqNCkhAZiLdAMYfiZIPOYjGAwGD9Y6vGuiItqzLShPPJ6nT1V7ZoqepyOwL/dvFVxifBwAiHaMARYTQUxgAgACKxRvBh4kjk4AAwUq3gAAEeZC8yAMw5i22C0+GDtgBDwBXg98AwkROUA8S8YCBF903leViZjUa90cdTEOBrwDXHw1Bg8SIAD9EsSgIQwFDEcasGfBcl/3AGhtMD6YjLVaO7gLSl0BA32wU8o5AecqKYOtbh4BdQNIjo0geknWgXWS7wGzHxZ0A3NqHQEBcwCtNqlyt+c0AOkASngGAApBSYNSsGARwxoqz0NA/ggLh2AmkXEAlkauySUDu3QbBNpQUzkdYm+uYokbAjUmTZkCjHh5Zg4uAQ1OY2Z3mUl9vCwNoKYnFjSlbmiP4RmPUKK7eZ0DPgnn0ZqDmJDuA98yAQ+aL1PCSm9NBjcyE3BMmwCmEOyvBOilD8z03gZJS04dEK5yxwBKUnLULgA795xy0+1MXWEPe0MSTWdOSllnH4JfHofxViJmgMVAnbIMYSY+wAUMGScQ1g8AYqARnwEBAwBI5pMFeFOj84MHBNMeuweIjvkDExPKh9omslGCSVgAiN7YEB44Qpp2LiBjPdarEADOBIQdaOdMeA1XMJ8TpvwQ2tGMe61kiAcdEAoCrtBNJ2/Rhs5WfILCBiM/lIG64B5EVH5MfuQS8x03Za2ACu7cEw7NMQ8fIgA9EhYzJYmjV4svwhdqDI+guRTTWvBAXB1UdpDG1QI4DIY3NMjq48cHAg/PbAeQEFlY8rE5ClIACwBx5RxSJp0jQxFhGENVSjUQBQw2iMOKTHxkGjWS9SnbArELcrY0rwyMZT8ShykQV+FwUJMuUgaIWSeyRBZdbRACRCCiiSAml2AEGGImDUh7HGwsHG5KaxaGKsADQ18qC6KJsaYtDUsAATMPnDFfNa8EAH09YH2HsN5GykhFWAxNkwAGCSh0Vh/nMSOlhmUY7RVMBADQmDc6QPpXOVQoBbAMOyECuunUyxPgsQ0ETnBwRXQBAD4Z9IYX3tRMpbUBBbEOtydiCAIYue+9ssJjHgR/2AeVIIGbAmlLYUymQyRwZQTXBlCWmgNl48hVM7QSIL0CdJNSu2lFnk8fiZUZPRFODQCEH0ExjxJKSHJHTWlhSvJmIZZqczI+ADBfRQ6D4Q78UtkAAwsBw2I4MWsZlxhDLwD/BwD4WAUGCne4shiGGyeronSUAQXP5UkAOZ+BfwIRRANQS2eyNSEDcP67cPQAAA5dPwTl5Eg5FHSFGiQZF6BZBxttv2GoyEQFB0xSNBUW/EssG1aRABX0L0oXTk9w9P/nm+ZVMmhBQhcIGxhYOHHoHwNzJldxFQB0KHapYgBDkY+WKIQBBS3cJQYOvmYAR0qKAE8GApuhVQDTKawrE0mPBQG0gt28GoU0YHBDwfqHHhjbkDpoSWVWA6kEs0e1jAIvmkyegpM6G1IBXUzELwUOM2kAISwmADRsQ0MwYxeYL/A6RQABzliwKBgSK4MIxgogDTzGA86dDMa+XUMCLkazOuVDGApvbCfg4CQac2iJU8SvkQMoMrD+PQICV+oinEEdBm0iJT4MyAhTZgFYEnkWnG9xn0y74ilvXe25Jbli4UIJQAJDDjXiA4QDDSiVdiMi/rXIbh7VAPAPxA4UU/bFj9kDQwQKkZtHAlmRGwAt1n4c5uKmg4kORgd5WBq/V17bNiFuAu4AXIauVmwyb1tJ3gLMkljMvYJpCGEM79RBkhofAX06o1gaLwLwTDaMDQEFuzw6UlE9ASVc4VhyijlwMBC8q5TXBwY+MsgHe0VJoAJjlgAUvh8zAAcyNgUYl0e7u2JdGR5GbEOPBQRZBIQBZnrZAvJGzYKVQg8nTwskXgRp1hvgBRwEizz0V35fMqtosBADNwJ5EsGJBAriES8rADV+1ohgBwcBL3YBFAiISgIAAaiaHtpdDgh2Oj1Dg8G1gzdxdGkYQwW7CQCTNDW1GGtT5qJptqfhAAM2bhqP/YwZCWvDU8wVZmt9qQ2yMo6+KHLZ/dslAgWy5BanAIcBnb5hcjI7WBZ6AqTuASP9LHZRiHh0WQ1dJzgqMXGNqSWF7duSohXEqt3EAck4ZwUVVX45ChZEIBYeFnpOC5wPIwA/Gt0cIcKsoqTJPZ1UTRMBWA9OMqWcK8/YAIvfnzBhEwXifwgthgYgEecXBAsQZSVfVQ0ER3w4TgE8iE6ZEIwoFTYzUwGwt2El03Wp4Q2IALsOJnVYBGZdKCUBwQAqAFqlQEZJRbtrwqcgXlIIUx2NcEShuvIBbgq0XVCNBAKhUT4JQB/OBgqIf3FzY6V7OyKAOAoBASg2GU9GAA4AfSMKojG0m5gyqAe3MXWTUgDAAgxFtBcbx3gCmAYBRCEIaWdBmXYDgQdPhQMSeVkjt+IFTuC6Ij8N8+cIOhMxFvN0DJU7rf6eCTpJ9QNR1LoQQQMgEY26fApxVC5HOGr9sKU9GORpdSRjAW4rUEs3GgRFo9IJvYmKIxn3EuAwADMMjc+dCqyePSGpQbkhEXoVHwb9SJ5eMR3zbXZ4JW2BqZVw2l7pIXRrAhSAEAVRS84yK4rNO2l2wNVcCFW7FQwbADpohDhH+ALV5AgD4rQpGReMQ9tkmLIzbxPPHStlIdXCbS1hCEj4yktcH8cO9QspuSFFc2sfFMjhw8WBfwH4AL00SwUDOthSQB54xEsG0i0ACE7WuddaHtLJZxcCSUEYrDRF7xRceFE3AC2x0k8HnShj+8mn1AICDQvHh7yrNLLpdSMBOF7XG0MIKTpg3XePZSgxj4EUDQW6ERczAmkHACMqRzp7jwLBHE1J+9rgGE0jMKR9eAC3iUeONakBJAvMALJ5jyVnHDpo4HcqIQQqJDKFNBhoGQpAAb6m34tpMCwA0p2et1pv9wIkr2yOkSgpxQLKc1IqDDsWJgQWiFnICOdG5B2pQ1FQEqBk2k0FSQ8oLkFGe38tCE61lDAABt0AMaACES7m5uDMWkOQJp0/Hg41dp5mhRNyv+xrYjkRExpXAACXB7ToUYIOVBcRGpltVbe8OYgfXFsByY4hGhkpkyoB7hcF6K0uvEqfZ3griUwBA1c/lD66CQFPcuK8UwRxQHrjeyZEa4w1vRQqYTgxzxgQEhpdGRUUHRNnf4vqR4ObYGCWlrtDMwhWI0ZhExohPDYcfbYDowruYrcukRU+j0IGABZOTatOWA6DbwRHWnODFRc4PImVa24k7ATGb0kbQpcSsL4YFbkgARWhBHl6vFpBPRSyVmOdTmIXefPQCLgLUWUpNV+MAwdW3p10p0eu5BxC504BVIXy9c4JWFeJA2BjBxPZAnIBVQAZhQU1ADH4DjnMGeNHLOhzGY0L6yQtbYoXAJyb6u1PF7UZ5yAt4JwGYldYBd0VembYLQBnVTpvhSA/ckID5KwqDCHKBp0YAiR0oOcfXFD5GQY+oUJH5JqHAR8UBB9QqIcTPwQDE/cukJsaOVIbAuUBaxEVKvd3i2+Q8BAfV8nGOwKY/DtMAgkLMOnoHpCTARcGXgIUhPyYDnVrAExDQSJ1gGIMGgtYAytm5mAuUxtoB58TXTtv6wUAa0NdRSmbkMUEc15QPzEmWRQCSiw5cA1VoRQfWtxc+T0F03kr1T9b7QirrbwAXiw9TpIQLwMRz1BPIlLVz2C9KLQez0US9jMGnUkwCDWWKKWkjQlmXDZjQFxL7nsoey5VQwonAARTHV+7T2o2FlIjAghKc4pLVFWlP5YBH+iWBrccMUpWvxfLgF2Uc3GlpxBgKSA1C26DD6lECOuPBZ1vBhzxaoJkOfOGBXEfH4SpqLmcqQgHLqpA2FJvoLGFBTTtEVwPgIAWD5czgF1YKwbKK0omhid9pnsG3sdBFgMCnWEwrAt/AAxsDcl3PWYuBXYZt/VAEHZFRyu9ERMlZA7aGdcCBgAJCPb3D2AtAxKrHCcRQEh3PMxxSgZzhpKkABTYngRSabRPLwAEwOdIZ7q4CXUDSQBW4y0NAs3GAJEzApI+A3ch8L5wJxDHl31utHwtomsfuOkYFHczQFQ9YpEkspI90XQaQREGQDYArfYUTT1n+WnEVRlkMK0YFEehewNFXB9Qf7NnPPRJozTB8ggFWhokACEeqsVTFD4NFOtfQSlGkYutE1BndA5zBjM1zCAsKWfDYBYCKsZanqqU8mgF3ANrEAI/HOsHDjgi8oycUYmlahbDEym+E2RZoJ7CuZQvFIZ+Jo+CNsk+dvgAXSsCovgCRS0tyH+aFYaA2V8ApQLIFAW2ZfgiAlIEuwIO4Ap2I1xnL9wAdig3UgIGf6YE6DbBBHsBdxUYPHjSAHNWkIRV4yToTJo9fHKeIa32X0luKS0KMxP3Ko1eRBJCWkIMxCT0QmGFVau4JCE8fyjMBrtGXRFQD0ey3ylvRggAFQMds0jrARM9SsnGPBPwES6Nxm00yQBywllTABaqCdwPMUoO5Qd85Skqddq+OgvwnB0cAXVO92EWHA4IdbRkNjHKtgz1P9igRVKWJTcjwZrR8wLfBG0HCOFOoHq8bxdTQkAxKg8nE1DGHtA3kQgro0sY9PUYwjnZqgN5FQeHiEMAFRkElNIELGVYpCzs7psuagceOx6VnFMNPy/MDQe9BwEqPVUNBAhc0tpXAFewAxZ+AKsGSriss+52JIsIOj6JVHuNtiQnblFpaV8ED8LHvw4EmBgHL1UP5gNrBQ0SQdz+AxUBqnMDNuBtmgbCMweoGxIq9AbOQIyvOd0DVEUOXzQAcJCuFF52j5Jz5aHRQ5YwMny8QQJcFYgAF1sGkRMQBTDDzDdfK4SKytaorCm44gSOswA1lc1IVWqFuh+6x3LnBSUAE2QIWigFHb3YC1BVDwWdb4eIFzrNRimjqSKpwzltIIWEdI49Mh06XQYKBw41oWjUAHwgEoKXEKItKQEDAAsANWhxAN8K2QR2g1UjAts3mDkh2jA/LHK7BM5OEQ6oBqLLHj0aA3U3MX2Kb1wEBNIHNul/ogAnOGEERQWVVxvZA01dshtiBA9sUJqjJEs0APzrxA5TLhld+ImbOIIBSAJ5CsWQ9nwDE4EAmwYAFsoF28p6D1uFMYMFfgYtE6qkNwAATiwqvE9QADoAAQBqF4wG3QAumBeeN0klpFMCJGmFA9QrBAiYUiAsAFvNnm/HCXOBHKIZXyFlQikDC34xeT4IqQES+kh8NAMYAUEAvgB0HiVoCiMIbI4DGSYNQndiOymW01MRHDwWzs/FkmNBosBbZlMJj0LSAQJUiguvPQAHSxcATgAEbkceKlAmA966PQGGvYaul2NcZG64cOS55stIjxIVAZyuYlwBAVoJLrV6cSQeOwLpDQQb3gMFBUOMOKCAHgTAJd/0fsZGRCZz9eoBhQZ9Lx+BmQgjUNWgNZEbkzIzJz7Kn22XMHV5p49UihqXk6EAeqS6kDqzQcAcjElhAwsAIw4bkjXuBXHmkwJFAT8NLgCQSA9fAmoWAII8yBinKIFM5qNFDVITCBY3q1P2BKNnIPIJoA1wSGtOVkMVL0wuW3qGmRItFEJdIwMNRwI4VlZyFA5ntqYu3bk8FuzvX73m+0e8MiSObrkfXIS3PqwgW30csgKb+sNWNAqkAUAHHBcAHisPF8KyNVwdjib4CQEEqB8BBk3RmxoOcAYqEdnBQnikHk+GCzazSTmuSQXIjV1IPVWWBJEz61wSEA0AQA89r+DVIWexHfEtWzwaxWhXkAxh4jFolqsEVsMROEk9ijfAAR5jTmj6exsBtYRyIiMoZ/4tVhPlPMTKWBfLMQIxUwEAmQxJGCMFSwPjJwj2GUxYFhcWg5u0ntEASB9dCwNnhlcp7wADVo2t9ZEqG8wJWw3bW4IBpoWxDiGWcPxTjgYaN78JGGW0oA4BFsFpqTAKAAQ80REueg8DlcPFnx1jXTAK5NnxwgEb60cNmUb1gDo4IDUGyQgCAW8uBE8AClg+kQEACiJyVT5uW8RBG87AFApFlOwHAicmhoIYJ5YKAQzVZCfCeuuSnEUSeZckEiordDgJUX3LlPazKnfNjiIeqMxVZAZZADTEEkZ8EXGL+gFGwrjaTHyCEb//H6AY7NQKJgsWLAEZPFuLZnZGRnQtp1EuJRVuJTGdca2pHwCthB51+ZgAuXp+lRMyJ2SAgrYB6m0Q+/4YDM6aKGi/fSuVCQVuWtMBKztbqWEoa85PVdo7zihmsFxiXjnaYQAUn5bbKOh6s08RBhjdaU82QD8htgUalV8OGmIHAFTgUJyiMgTgxg8fON4ZAaBIgnxJeaqd1gRvBBMITAdGJWRKWx0lAVHR0j4AdvYAdQNaQJUDRHlHml5cSLMjaYxAqHmbAaTZAZcZ5s6JLJGip7sCXaw2LCRnK1YMO4sFRAgVWgfXMfc+zt038JeI6lkCDQU5yCGeZRBOA9aMG3e0AZ7cmQmKjgeCWvmJnn7yAwY8uoEEL1wLBADizps1VFIzm5UYtBHFT5Qy46UAsQTBZCwPgljNPekNGEwdic0FR1JmP5AAhShTl4MCWwq2By1NKlUqzQQGAidkywDoSgYGtQ8JRdefJLqPjw5YsD85GiBWlRsDZ2GzVDkCvRSyUzIq16YUXEBLd2kGn+rLIwAAAK1JREFUf54DD3C0WwmGPi9OSjpCA0A7fFwUZTm0ktDZLl5VXmbFDDQACl7+QSry5QCM2bfNC+WAFj1LAzLsiwEBaQCW/1EGcMN/tG8OViQtylulBUxRADYm5SEBRAcAARkeMC5iRNgZhOoxnz4oHApa6gD3ASdbmF188wxpDZVKUL4RUhTSSRvrQAZLDcgauImabgJzkXIaALePAXot1j6Bdwe3AXoQAnXMFVuCApGWbjuRvTu7AAAAAElFTkSuQmCC";var ov="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";var Vu=_(N(),1);function Dw(e){let t=Vu.useRef(void 0),r=Vu.useCallback(o=>{let a=e.map(n=>{if(n!=null){if(typeof n=="function"){let i=n,s=i(o);return typeof s=="function"?s:()=>{i(null)}}return n.current=o,()=>{n.current=null}}});return()=>{a.forEach(n=>n?.())}},e);return Vu.useMemo(()=>e.every(o=>o==null)?null:o=>{t.current&&(t.current(),t.current=void 0),o!=null&&(t.current=r(o))},e)}function av(e){if(e.naturalWidth<1024&&e.naturalHeight<1024){if(e.naturalWidth<1||e.naturalHeight<1)return;let t=e.naturalWidth/e.naturalHeight;e.width=Math.round(t>1?1024*t:1024),e.height=Math.round(t>1?1024:1024/t)}}var Tw=_(R(),1);async function kw(e){let t={},r=[],o=n=>{try{return n.startsWith("/")||new URL(n),!0}catch{return!1}},a=n=>{try{return n.startsWith("/")?!1:new URL(n,window.location.origin).origin!==window.location.origin}catch{return!1}};return Object.entries(e).forEach(([n,i])=>{if(typeof i=="string"){let s=i||ov;if(!o(s)){console.warn(`Uniform "${n}" has invalid URL "${s}". Skipping image loading.`);return}let l=new Promise((u,c)=>{let m=new Image;a(s)&&(m.crossOrigin="anonymous"),m.onload=()=>{av(m),t[n]=m,u()},m.onerror=()=>{console.error(`Could not set uniforms. Failed to load image at ${s}`),c()},m.src=s});r.push(l)}else if(i instanceof HTMLImageElement){let s=i.decode().then(()=>{av(i),t[n]=i});r.push(s)}else t[n]=i}),await Promise.all(r),t}var $=(0,Wr.forwardRef)(function({fragmentShader:t,uniforms:r,webGlContextAttributes:o,speed:a=0,frame:n=0,width:i,height:s,minPixelRatio:l,maxPixelCount:u,mipmaps:c,style:m,...f},g){let[b,v]=(0,Wr.useState)(!1),x=(0,Wr.useRef)(null),d=(0,Wr.useRef)(null),p=(0,Wr.useRef)(o);(0,Wr.useEffect)(()=>((async()=>{let A=await kw(r);x.current&&!d.current&&(d.current=new xf(x.current,t,A,p.current,a,n,l,u,c),v(!0))})(),()=>{d.current?.dispose(),d.current=null}),[t]),(0,Wr.useEffect)(()=>{let S=!1;return(async()=>{let P=await kw(r);S||d.current?.setUniforms(P)})(),()=>{S=!0}},[r,b]),(0,Wr.useEffect)(()=>{d.current?.setSpeed(a)},[a,b]),(0,Wr.useEffect)(()=>{d.current?.setMaxPixelCount(u)},[u,b]),(0,Wr.useEffect)(()=>{d.current?.setMinPixelRatio(l)},[l,b]),(0,Wr.useEffect)(()=>{d.current?.setFrame(n)},[n,b]);let y=Dw([x,g]);return(0,Tw.jsx)("div",{ref:y,style:i!==void 0||s!==void 0?{width:typeof i=="string"&&isNaN(+i)===!1?+i:i,height:typeof s=="string"&&isNaN(+s)===!1?+s:s,...m}:m,...f})});$.displayName="ShaderMount";var Mw=_(N(),1);function le(e,t){if(Object.keys(e).length!==Object.keys(t).length)return!1;for(let r in e){if(r==="colors"){let o=Array.isArray(e.colors),a=Array.isArray(t.colors);if(!o||!a){if(Object.is(e.colors,t.colors)===!1)return!1;continue}if(e.colors?.length!==t.colors?.length||!e.colors?.every((n,i)=>n===t.colors?.[i]))return!1;continue}if(Object.is(e[r],t[r])===!1)return!1}return!0}var Ow=_(R(),1),Sr={name:"Default",params:{...B,speed:1,frame:0,colors:["#e0eaff","#241d9a","#f75092","#9f50d3"],distortion:.8,swirl:.1,grainMixer:0,grainOverlay:0}},O6={name:"Purple",params:{...B,speed:.6,frame:0,colors:["#aaa7d7","#3c2b8e"],distortion:1,swirl:1,grainMixer:0,grainOverlay:0}},z6={name:"Beach",params:{...B,speed:.1,frame:0,colors:["#bcecf6","#00aaff","#00f7ff","#ffd447"],distortion:.8,swirl:.35,grainMixer:0,grainOverlay:0}},B6={name:"Ink",params:{...B,speed:1,frame:0,colors:["#ffffff","#000000"],distortion:1,swirl:.2,rotation:90,grainMixer:0,grainOverlay:0}},_n=[Sr,B6,O6,z6],Bf=(0,Mw.memo)(function({speed:t=Sr.params.speed,frame:r=Sr.params.frame,colors:o=Sr.params.colors,distortion:a=Sr.params.distortion,swirl:n=Sr.params.swirl,grainMixer:i=Sr.params.grainMixer,grainOverlay:s=Sr.params.grainOverlay,fit:l=Sr.params.fit,rotation:u=Sr.params.rotation,scale:c=Sr.params.scale,originX:m=Sr.params.originX,originY:f=Sr.params.originY,offsetX:g=Sr.params.offsetX,offsetY:b=Sr.params.offsetY,worldWidth:v=Sr.params.worldWidth,worldHeight:x=Sr.params.worldHeight,...d}){let p={u_colors:o.map(U),u_colorsCount:o.length,u_distortion:a,u_swirl:n,u_grainMixer:i,u_grainOverlay:s,u_fit:Q[l],u_rotation:u,u_scale:c,u_offsetX:g,u_offsetY:b,u_originX:m,u_originY:f,u_worldWidth:v,u_worldHeight:x};return(0,Ow.jsx)($,{...d,speed:t,frame:r,fragmentShader:P1,uniforms:p})},le);var zw=_(N(),1);var Bw=_(R(),1),nr={name:"Default",params:{...B,speed:.5,frame:0,colorBack:"#000000",colors:["#ffffff"],noiseScale:3,noiseIterations:8,radius:.25,thickness:.65,innerShape:.7,scale:.8}},U6={name:"Solar",params:{...B,speed:1,frame:0,colorBack:"#000000",colors:["#ffffff","#ffca0a","#fc6203","#fc620366"],noiseScale:2,noiseIterations:3,radius:.4,thickness:.8,innerShape:2,scale:2,offsetY:1}},V6={name:"Line",params:{...B,frame:0,colorBack:"#000000",colors:["#4540a4","#1fe8ff"],noiseScale:1.1,noiseIterations:2,radius:.38,thickness:.01,innerShape:.88,speed:4}},N6={name:"Cloud",params:{...B,frame:0,colorBack:"#81ADEC",colors:["#ffffff"],noiseScale:3,noiseIterations:8,radius:.5,thickness:.65,innerShape:.85,speed:.5,scale:2.5}},wn=[nr,V6,U6,N6],Uf=(0,zw.memo)(function({speed:t=nr.params.speed,frame:r=nr.params.frame,colorBack:o=nr.params.colorBack,colors:a=nr.params.colors,noiseScale:n=nr.params.noiseScale,thickness:i=nr.params.thickness,radius:s=nr.params.radius,innerShape:l=nr.params.innerShape,noiseIterations:u=nr.params.noiseIterations,fit:c=nr.params.fit,scale:m=nr.params.scale,rotation:f=nr.params.rotation,originX:g=nr.params.originX,originY:b=nr.params.originY,offsetX:v=nr.params.offsetX,offsetY:x=nr.params.offsetY,worldWidth:d=nr.params.worldWidth,worldHeight:p=nr.params.worldHeight,...y}){let S={u_colorBack:U(o),u_colors:a.map(U),u_colorsCount:a.length,u_noiseScale:n,u_thickness:i,u_radius:s,u_innerShape:l,u_noiseIterations:u,u_noiseTexture:Bt(),u_fit:Q[c],u_scale:m,u_rotation:f,u_offsetX:v,u_offsetY:x,u_originX:g,u_originY:b,u_worldWidth:d,u_worldHeight:p};return(0,Bw.jsx)($,{...y,speed:t,frame:r,fragmentShader:A1,uniforms:S})},le);var Uw=_(N(),1);var Vw=_(R(),1),_r={name:"Default",params:{...ae,speed:1,frame:0,colorFront:"#ffffff",colorMid:"#47a6ff",colorBack:"#000000",brightness:.05,contrast:.3}},I6={name:"Sensation",params:{...ae,speed:1,frame:0,colorFront:"#00c8ff",colorMid:"#fbff00",colorBack:"#8b42ff",brightness:.19,contrast:.12,scale:3}},H6={name:"Bloodstream",params:{...ae,speed:1,frame:0,colorFront:"#ff0000",colorMid:"#ff0000",colorBack:"#ffffff",brightness:.24,contrast:.17,scale:.7}},G6={name:"Ghost",params:{...ae,speed:1,frame:0,colorFront:"#ffffff",colorMid:"#000000",colorBack:"#ffffff",brightness:0,contrast:1,scale:.55}},Cn=[_r,I6,H6,G6],Vf=(0,Uw.memo)(function({speed:t=_r.params.speed,frame:r=_r.params.frame,colorFront:o=_r.params.colorFront,colorMid:a=_r.params.colorMid,colorBack:n=_r.params.colorBack,brightness:i=_r.params.brightness,contrast:s=_r.params.contrast,fit:l=_r.params.fit,scale:u=_r.params.scale,rotation:c=_r.params.rotation,originX:m=_r.params.originX,originY:f=_r.params.originY,offsetX:g=_r.params.offsetX,offsetY:b=_r.params.offsetY,worldWidth:v=_r.params.worldWidth,worldHeight:x=_r.params.worldHeight,...d}){let p={u_colorFront:U(o),u_colorMid:U(a),u_colorBack:U(n),u_brightness:i,u_contrast:s,u_fit:Q[l],u_scale:u,u_rotation:c,u_offsetX:g,u_offsetY:b,u_originX:m,u_originY:f,u_worldWidth:v,u_worldHeight:x};return(0,Vw.jsx)($,{...d,speed:t,frame:r,fragmentShader:E1,uniforms:p})},le);var Nw=_(N(),1);var Iw=_(R(),1),mr={name:"Default",params:{...ae,speed:1.5,frame:0,colorBack:"#000000",colors:["#ffc96b","#ff6200","#ff2f00","#421100","#1a0000"],size:1,sizeRange:0,spreading:1,stepsPerColor:4}},L6={name:"Shine",params:{...ae,speed:.1,frame:0,colors:["#ffffff","#006aff","#fff675"],colorBack:"#000000",stepsPerColor:4,size:.3,sizeRange:.2,spreading:1,scale:.4}},F6={name:"Bubbles",params:{...ae,speed:.4,frame:0,colors:["#D0D2D5"],colorBack:"#989CA4",stepsPerColor:2,size:.9,sizeRange:.7,spreading:1,scale:1.64}},Y6={name:"Hallucinatory",params:{...ae,speed:5,frame:0,colors:["#000000"],colorBack:"#ffe500",stepsPerColor:2,size:.65,sizeRange:0,spreading:.3,scale:.5}},Pn=[mr,F6,L6,Y6],Nf=(0,Nw.memo)(function({speed:t=mr.params.speed,frame:r=mr.params.frame,colorBack:o=mr.params.colorBack,colors:a=mr.params.colors,size:n=mr.params.size,sizeRange:i=mr.params.sizeRange,spreading:s=mr.params.spreading,stepsPerColor:l=mr.params.stepsPerColor,fit:u=mr.params.fit,scale:c=mr.params.scale,rotation:m=mr.params.rotation,originX:f=mr.params.originX,originY:g=mr.params.originY,offsetX:b=mr.params.offsetX,offsetY:v=mr.params.offsetY,worldWidth:x=mr.params.worldWidth,worldHeight:d=mr.params.worldHeight,...p}){let y={u_colorBack:U(o),u_colors:a.map(U),u_colorsCount:a.length,u_size:n,u_sizeRange:i,u_spreading:s,u_stepsPerColor:l,u_noiseTexture:Bt(),u_fit:Q[u],u_scale:c,u_rotation:m,u_offsetX:b,u_offsetY:v,u_originX:f,u_originY:g,u_worldWidth:x,u_worldHeight:d};return(0,Iw.jsx)($,{...p,speed:t,frame:r,fragmentShader:R1,uniforms:y})},le);var Hw=_(N(),1);var Gw=_(R(),1),Wt={name:"Default",params:{...ae,colorBack:"#000000",colorFill:"#ffffff",colorStroke:"#ffaa00",size:2,gapX:32,gapY:32,strokeWidth:0,sizeRange:0,opacityRange:0,shape:"circle"}},j6={name:"Triangles",params:{...ae,colorBack:"#ffffff",colorFill:"#ffffff",colorStroke:"#808080",size:5,gapX:32,gapY:32,strokeWidth:1,sizeRange:0,opacityRange:0,shape:"triangle"}},W6={name:"Tree line",params:{...ae,colorBack:"#f4fce7",colorFill:"#052e19",colorStroke:"#000000",size:8,gapX:20,gapY:90,strokeWidth:0,sizeRange:1,opacityRange:.6,shape:"circle"}},q6={name:"Wallpaper",params:{...ae,colorBack:"#204030",colorFill:"#000000",colorStroke:"#bd955b",size:9,gapX:32,gapY:32,strokeWidth:1,sizeRange:0,opacityRange:0,shape:"diamond"}},An=[Wt,j6,W6,q6],If=(0,Hw.memo)(function({colorBack:t=Wt.params.colorBack,colorFill:r=Wt.params.colorFill,colorStroke:o=Wt.params.colorStroke,size:a=Wt.params.size,gapX:n=Wt.params.gapX,gapY:i=Wt.params.gapY,strokeWidth:s=Wt.params.strokeWidth,sizeRange:l=Wt.params.sizeRange,opacityRange:u=Wt.params.opacityRange,shape:c=Wt.params.shape,fit:m=Wt.params.fit,scale:f=Wt.params.scale,rotation:g=Wt.params.rotation,originX:b=Wt.params.originX,originY:v=Wt.params.originY,offsetX:x=Wt.params.offsetX,offsetY:d=Wt.params.offsetY,worldWidth:p=Wt.params.worldWidth,worldHeight:y=Wt.params.worldHeight,maxPixelCount:S=6016*3384,...A}){let P={u_colorBack:U(t),u_colorFill:U(r),u_colorStroke:U(o),u_dotSize:a,u_gapX:n,u_gapY:i,u_strokeWidth:s,u_sizeRange:l,u_opacityRange:u,u_shape:Sf[c],u_fit:Q[m],u_scale:f,u_rotation:g,u_offsetX:x,u_offsetY:d,u_originX:b,u_originY:v,u_worldWidth:p,u_worldHeight:y};return(0,Gw.jsx)($,{...A,maxPixelCount:S,fragmentShader:D1,uniforms:P})},le);var Lw=_(N(),1);var Fw=_(R(),1),qr={name:"Default",params:{...ae,scale:.6,speed:.5,frame:0,colors:["#4449CF","#FFD1E0","#F94446","#FFD36B","#FFFFFF"],stepsPerColor:2,softness:0}},X6={name:"Bubblegum",params:{...ae,speed:2,frame:0,colors:["#ffffff","#ff9e9e","#5f57ff","#00f7ff"],stepsPerColor:1,softness:.5,scale:1.6}},Q6={name:"Spots",params:{...ae,speed:.6,frame:0,colors:["#ff7b00","#f9ffeb","#320d82"],stepsPerColor:1,softness:0,scale:1}},$6={name:"First contact",params:{...ae,speed:2,frame:0,colors:["#e8cce6","#120d22","#442c44","#e6baba","#fff5f5"],stepsPerColor:2,softness:0,scale:.2}},En=[qr,Q6,$6,X6],Hf=(0,Lw.memo)(function({speed:t=qr.params.speed,frame:r=qr.params.frame,colors:o=qr.params.colors,stepsPerColor:a=qr.params.stepsPerColor,softness:n=qr.params.softness,fit:i=qr.params.fit,scale:s=qr.params.scale,rotation:l=qr.params.rotation,originX:u=qr.params.originX,originY:c=qr.params.originY,offsetX:m=qr.params.offsetX,offsetY:f=qr.params.offsetY,worldWidth:g=qr.params.worldWidth,worldHeight:b=qr.params.worldHeight,...v}){let x={u_colors:o.map(U),u_colorsCount:o.length,u_stepsPerColor:a,u_softness:n,u_fit:Q[i],u_scale:s,u_rotation:l,u_offsetX:m,u_offsetY:f,u_originX:u,u_originY:c,u_worldWidth:g,u_worldHeight:b};return(0,Fw.jsx)($,{...v,speed:t,frame:r,fragmentShader:k1,uniforms:x})},le);var Yw=_(N(),1);var jw=_(R(),1),Or={name:"Default",params:{...B,scale:1,speed:1,frame:0,colorBack:"#000000",colors:["#6e33cc","#ff5500","#ffc105","#ffc800","#f585ff"],count:10,size:.83}},K6={name:"Ink Drops",params:{...B,scale:1,speed:2,frame:0,colorBack:"#ffffff00",colors:["#000000"],count:18,size:.1}},Z6={name:"Background",params:{...B,speed:.5,frame:0,colors:["#ae00ff","#00ff95","#ffc105"],colorBack:"#2a273f",count:13,size:.81,scale:4,rotation:0,offsetX:-.3}},J6={name:"Solar",params:{...B,speed:1,frame:0,colors:["#ffc800","#ff5500","#ffc105"],colorBack:"#102f84",count:7,size:.75,scale:1}},Rn=[Or,K6,J6,Z6],Gf=(0,Yw.memo)(function({speed:t=Or.params.speed,frame:r=Or.params.frame,colorBack:o=Or.params.colorBack,colors:a=Or.params.colors,size:n=Or.params.size,count:i=Or.params.count,fit:s=Or.params.fit,rotation:l=Or.params.rotation,scale:u=Or.params.scale,originX:c=Or.params.originX,originY:m=Or.params.originY,offsetX:f=Or.params.offsetX,offsetY:g=Or.params.offsetY,worldWidth:b=Or.params.worldWidth,worldHeight:v=Or.params.worldHeight,...x}){let d={u_colorBack:U(o),u_colors:a.map(U),u_colorsCount:a.length,u_size:n,u_count:i,u_noiseTexture:Bt(),u_fit:Q[s],u_rotation:l,u_scale:u,u_offsetX:f,u_offsetY:g,u_originX:c,u_originY:m,u_worldWidth:b,u_worldHeight:v};return(0,jw.jsx)($,{...x,speed:t,frame:r,fragmentShader:T1,uniforms:d})},le);var Ww=_(N(),1);var qw=_(R(),1),dr={name:"Default",params:{...ae,scale:.6,colorFront:"#ffbb00",colorBack:"#000000",shape:0,frequency:.5,amplitude:.5,spacing:1.2,proportion:.1,softness:0}},eD={name:"Groovy",params:{...ae,scale:5,rotation:90,colorFront:"#fcfcee",colorBack:"#ff896b",shape:3,frequency:.2,amplitude:.25,spacing:1.17,proportion:.57,softness:0}},tD={name:"Tangled up",params:{...ae,scale:.5,rotation:0,colorFront:"#133a41",colorBack:"#c2d8b6",shape:2.07,frequency:.44,amplitude:.57,spacing:1.05,proportion:.75,softness:0}},rD={name:"Ride the wave",params:{...ae,scale:1.7,rotation:0,colorFront:"#fdffe6",colorBack:"#1f1f1f",shape:2.25,frequency:.2,amplitude:1,spacing:1.25,proportion:1,softness:0}},Dn=[dr,eD,tD,rD],Lf=(0,Ww.memo)(function({colorFront:t=dr.params.colorFront,colorBack:r=dr.params.colorBack,shape:o=dr.params.shape,frequency:a=dr.params.frequency,amplitude:n=dr.params.amplitude,spacing:i=dr.params.spacing,proportion:s=dr.params.proportion,softness:l=dr.params.softness,fit:u=dr.params.fit,scale:c=dr.params.scale,rotation:m=dr.params.rotation,offsetX:f=dr.params.offsetX,offsetY:g=dr.params.offsetY,originX:b=dr.params.originX,originY:v=dr.params.originY,worldWidth:x=dr.params.worldWidth,worldHeight:d=dr.params.worldHeight,maxPixelCount:p=6016*3384,...y}){let S={u_colorFront:U(t),u_colorBack:U(r),u_shape:o,u_frequency:a,u_amplitude:n,u_spacing:i,u_proportion:s,u_softness:l,u_fit:Q[u],u_scale:c,u_rotation:m,u_offsetX:f,u_offsetY:g,u_originX:b,u_originY:v,u_worldWidth:x,u_worldHeight:d};return(0,qw.jsx)($,{...y,fragmentShader:z1,uniforms:S})},le);var Xw=_(N(),1);var Qw=_(R(),1),Dt={name:"Default",params:{...ae,speed:.5,frame:0,colorBack:"#632ad5",colorFront:"#fccff7",proportion:.35,softness:.1,octaveCount:1,persistence:1,lacunarity:1.5}},oD={name:"Nintendo Water",params:{...ae,scale:1/.2,speed:.4,frame:0,colorBack:"#2d69d4",colorFront:"#d1eefc",proportion:.42,softness:0,octaveCount:2,persistence:.55,lacunarity:1.8}},aD={name:"Moss",params:{...ae,scale:1/.15,speed:.02,frame:0,colorBack:"#05ff4a",colorFront:"#262626",proportion:.65,softness:.35,octaveCount:6,persistence:1,lacunarity:2.55}},nD={name:"Worms",params:{...ae,scale:.9,speed:0,frame:0,colorBack:"#ffffff00",colorFront:"#595959",proportion:.5,softness:0,octaveCount:1,persistence:1,lacunarity:1.5}},kn=[Dt,oD,aD,nD],Ff=(0,Xw.memo)(function({speed:t=Dt.params.speed,frame:r=Dt.params.frame,colorFront:o=Dt.params.colorFront,colorBack:a=Dt.params.colorBack,proportion:n=Dt.params.proportion,softness:i=Dt.params.softness,octaveCount:s=Dt.params.octaveCount,persistence:l=Dt.params.persistence,lacunarity:u,fit:c=Dt.params.fit,worldWidth:m=Dt.params.worldWidth,worldHeight:f=Dt.params.worldHeight,scale:g=Dt.params.scale,rotation:b=Dt.params.rotation,originX:v=Dt.params.originX,originY:x=Dt.params.originY,offsetX:d=Dt.params.offsetX,offsetY:p=Dt.params.offsetY,...y}){let S={u_colorBack:U(a),u_colorFront:U(o),u_proportion:n,u_softness:i??Dt.params.softness,u_octaveCount:s??Dt.params.octaveCount,u_persistence:l??Dt.params.persistence,u_lacunarity:u??Dt.params.lacunarity,u_fit:Q[c],u_scale:g,u_rotation:b,u_offsetX:d,u_offsetY:p,u_originX:v,u_originY:x,u_worldWidth:m,u_worldHeight:f};return(0,Qw.jsx)($,{...y,speed:t,frame:r,fragmentShader:M1,uniforms:S})},le);var $w=_(N(),1);var Kw=_(R(),1),ir={name:"Default",params:{...ae,speed:.5,frame:0,colors:["#ff8247","#ffe53d"],stepsPerColor:3,colorGlow:"#ffffff",colorGap:"#2e0000",distortion:.4,gap:.04,glow:0,scale:.5}},iD={name:"Cells",params:{...ae,scale:.5,speed:.5,frame:0,colors:["#ffffff"],stepsPerColor:1,colorGlow:"#ffffff",colorGap:"#000000",distortion:.5,gap:.03,glow:.8}},sD={name:"Bubbles",params:{...ae,scale:.75,speed:.5,frame:0,colors:["#83c9fb"],stepsPerColor:1,colorGlow:"#ffffff",colorGap:"#ffffff",distortion:.4,gap:0,glow:1}},lD={name:"Lights",params:{...ae,scale:3.3,speed:.5,frame:0,colors:["#fffffffc","#bbff00","#00ffff"],colorGlow:"#ff00d0",colorGap:"#ff00d0",stepsPerColor:2,distortion:.38,gap:0,glow:1}},Tn=[ir,lD,iD,sD],Yf=(0,$w.memo)(function({speed:t=ir.params.speed,frame:r=ir.params.frame,colors:o=ir.params.colors,stepsPerColor:a=ir.params.stepsPerColor,colorGlow:n=ir.params.colorGlow,colorGap:i=ir.params.colorGap,distortion:s=ir.params.distortion,gap:l=ir.params.gap,glow:u=ir.params.glow,fit:c=ir.params.fit,scale:m=ir.params.scale,rotation:f=ir.params.rotation,originX:g=ir.params.originX,originY:b=ir.params.originY,offsetX:v=ir.params.offsetX,offsetY:x=ir.params.offsetY,worldWidth:d=ir.params.worldWidth,worldHeight:p=ir.params.worldHeight,...y}){let S={u_colors:o.map(U),u_colorsCount:o.length,u_stepsPerColor:a,u_colorGlow:U(n),u_colorGap:U(i),u_distortion:s,u_gap:l,u_glow:u,u_noiseTexture:Bt(),u_fit:Q[c],u_scale:m,u_rotation:f,u_offsetX:v,u_offsetY:x,u_originX:g,u_originY:b,u_worldWidth:d,u_worldHeight:p};return(0,Kw.jsx)($,{...y,speed:t,frame:r,fragmentShader:O1,uniforms:S})},le);var Zw=_(N(),1);var Jw=_(R(),1),qt={name:"Default",params:{...ae,rotation:0,speed:1,frame:0,colors:["#121212","#9470ff","#121212","#8838ff"],proportion:.45,softness:1,distortion:.25,swirl:.8,swirlIterations:10,shapeScale:.1,shape:"checks"}},uD={name:"Cauldron Pot",params:{...ae,scale:.9,rotation:160,speed:10,frame:0,colors:["#a7e58b","#324472","#0a180d"],proportion:.64,softness:1,distortion:.2,swirl:.86,swirlIterations:7,shapeScale:.6,shape:"edge"}},cD={name:"Live Ink",params:{...ae,scale:1.2,rotation:44,offsetY:-.3,speed:2.5,frame:0,colors:["#111314","#9faeab","#f3fee7","#f3fee7"],proportion:.05,softness:0,distortion:.25,swirl:.8,swirlIterations:10,shapeScale:.28,shape:"checks"}},fD={name:"Kelp",params:{...ae,scale:.8,rotation:50,speed:20,frame:0,colors:["#dbff8f","#404f3e","#091316"],proportion:.67,softness:0,distortion:0,swirl:.2,swirlIterations:3,shapeScale:1,shape:"stripes"}},mD={name:"Nectar",params:{...ae,scale:2,offsetY:.6,rotation:0,speed:4.2,frame:0,colors:["#151310","#d3a86b","#f0edea"],proportion:.24,softness:1,distortion:.21,swirl:.57,swirlIterations:10,shapeScale:.75,shape:"edge"}},dD={name:"Passion",params:{...ae,scale:2.5,rotation:1.35,speed:3,frame:0,colors:["#3b1515","#954751","#ffc085"],proportion:.5,softness:1,distortion:.09,swirl:.9,swirlIterations:6,shapeScale:.25,shape:"checks"}},Mn=[qt,uD,cD,fD,mD,dD],jf=(0,Zw.memo)(function({speed:t=qt.params.speed,frame:r=qt.params.frame,colors:o=qt.params.colors,proportion:a=qt.params.proportion,softness:n=qt.params.softness,distortion:i=qt.params.distortion,swirl:s=qt.params.swirl,swirlIterations:l=qt.params.swirlIterations,shapeScale:u=qt.params.shapeScale,shape:c=qt.params.shape,fit:m=qt.params.fit,scale:f=qt.params.scale,rotation:g=qt.params.rotation,originX:b=qt.params.originX,originY:v=qt.params.originY,offsetX:x=qt.params.offsetX,offsetY:d=qt.params.offsetY,worldWidth:p=qt.params.worldWidth,worldHeight:y=qt.params.worldHeight,...S}){let A={u_colors:o.map(U),u_colorsCount:o.length,u_proportion:a,u_softness:n,u_distortion:i,u_swirl:s,u_swirlIterations:l,u_shapeScale:u,u_shape:_f[c],u_noiseTexture:Bt(),u_scale:f,u_rotation:g,u_fit:Q[m],u_offsetX:x,u_offsetY:d,u_originX:b,u_originY:v,u_worldWidth:p,u_worldHeight:y};return(0,Jw.jsx)($,{...S,speed:t,frame:r,fragmentShader:B1,uniforms:A})},le);var eC=_(N(),1);var tC=_(R(),1),Ut={name:"Default",params:{...B,offsetX:0,offsetY:-.55,colorBack:"#000000",colorBloom:"#0000ff",colors:["#a600ff6e","#6200fff0","#ffffff","#33fff5"],density:.3,spotty:.3,midIntensity:.4,midSize:.2,intensity:.8,bloom:.4,speed:.75,frame:0}},pD={name:"Warp",params:{...B,colorBack:"#000000",colorBloom:"#222288",colors:["#ff47d4","#ff8c00","#ffffff"],density:.45,spotty:.15,midIntensity:.4,midSize:.33,intensity:.79,bloom:.4,speed:2,frame:0}},gD={name:"Linear",params:{...B,offsetX:.2,offsetY:-.8,colorBack:"#000000",colorBloom:"#eeeeee",colors:["#ffffff1f","#ffffff3d","#ffffff29"],density:.41,spotty:.25,midSize:.1,midIntensity:.75,intensity:.79,bloom:1,speed:.5,frame:0}},hD={name:"Ether",params:{...B,offsetX:-.6,colorBack:"#090f1d",colorBloom:"#ffffff",colors:["#148effa6","#c4dffebe","#232a47"],density:.03,spotty:.77,midSize:.1,midIntensity:.6,intensity:.6,bloom:.6,speed:1,frame:0}},On=[Ut,pD,gD,hD],Wf=(0,eC.memo)(function({speed:t=Ut.params.speed,frame:r=Ut.params.frame,colorBloom:o=Ut.params.colorBloom,colorBack:a=Ut.params.colorBack,colors:n=Ut.params.colors,density:i=Ut.params.density,spotty:s=Ut.params.spotty,midIntensity:l=Ut.params.midIntensity,midSize:u=Ut.params.midSize,intensity:c=Ut.params.intensity,bloom:m=Ut.params.bloom,fit:f=Ut.params.fit,scale:g=Ut.params.scale,rotation:b=Ut.params.rotation,originX:v=Ut.params.originX,originY:x=Ut.params.originY,offsetX:d=Ut.params.offsetX,offsetY:p=Ut.params.offsetY,worldWidth:y=Ut.params.worldWidth,worldHeight:S=Ut.params.worldHeight,...A}){let P={u_colorBloom:U(o),u_colorBack:U(a),u_colors:n.map(U),u_colorsCount:n.length,u_density:i,u_spotty:s,u_midIntensity:l,u_midSize:u,u_intensity:c,u_bloom:m,u_noiseTexture:Bt(),u_fit:Q[f],u_scale:g,u_rotation:b,u_offsetX:d,u_offsetY:p,u_originX:v,u_originY:x,u_worldWidth:y,u_worldHeight:S};return(0,tC.jsx)($,{...A,speed:t,frame:r,fragmentShader:U1,uniforms:P})},le);var rC=_(N(),1);var oC=_(R(),1),kt={name:"Default",params:{...ae,scale:1,colorBack:"#001429",colorFront:"#79D1FF",density:1,distortion:0,strokeWidth:.5,strokeTaper:0,strokeCap:0,noise:0,noiseFrequency:.3,softness:0,speed:1,frame:0}},vD={name:"Droplet",params:{...ae,colorBack:"#bf40a0",colorFront:"#effafe",density:.9,distortion:0,strokeWidth:.28,strokeTaper:.18,strokeCap:1,noise:.74,noiseFrequency:.33,softness:.02,speed:1,frame:0}},bD={name:"Jungle",params:{...ae,scale:1.3,density:.5,colorBack:"#a0ef2a",colorFront:"#288b18",distortion:0,strokeWidth:.5,strokeTaper:0,strokeCap:0,noise:1,noiseFrequency:.25,softness:0,speed:.75,frame:0}},yD={name:"Swirl",params:{...ae,scale:.45,colorBack:"#b3e6d9",colorFront:"#1a2b4d",density:.2,distortion:0,strokeWidth:.5,strokeTaper:0,strokeCap:0,noise:0,noiseFrequency:.3,softness:.5,speed:1,frame:0}},zn=[kt,bD,vD,yD],qf=(0,rC.memo)(function({speed:t=kt.params.speed,frame:r=kt.params.frame,colorBack:o=kt.params.colorBack,colorFront:a=kt.params.colorFront,density:n=kt.params.density,distortion:i=kt.params.distortion,strokeWidth:s=kt.params.strokeWidth,strokeTaper:l=kt.params.strokeTaper,strokeCap:u=kt.params.strokeCap,noiseFrequency:c=kt.params.noiseFrequency,noise:m=kt.params.noise,softness:f=kt.params.softness,fit:g=kt.params.fit,rotation:b=kt.params.rotation,scale:v=kt.params.scale,originX:x=kt.params.originX,originY:d=kt.params.originY,offsetX:p=kt.params.offsetX,offsetY:y=kt.params.offsetY,worldWidth:S=kt.params.worldWidth,worldHeight:A=kt.params.worldHeight,...P}){let C={u_colorBack:U(o),u_colorFront:U(a),u_density:n,u_distortion:i,u_strokeWidth:s,u_strokeTaper:l,u_strokeCap:u,u_noiseFrequency:c,u_noise:m,u_softness:f,u_fit:Q[g],u_scale:v,u_rotation:b,u_offsetX:p,u_offsetY:y,u_originX:x,u_originY:d,u_worldWidth:S,u_worldHeight:A};return(0,oC.jsx)($,{...P,speed:t,frame:r,fragmentShader:V1,uniforms:C})},le);var aC=_(N(),1);var nC=_(R(),1),Vt={name:"Default",params:{...B,speed:.32,frame:0,colorBack:"#330000",colors:["#ffd1d1","#ff8a8a","#660000"],bandCount:4,twist:.1,center:.2,proportion:.5,softness:0,noiseFrequency:.4,noise:.2}},xD={name:"Opening",params:{...B,offsetX:-.4,offsetY:1,speed:.5,frame:0,colorBack:"#ff8b61",colors:["#fefff0","#ffd8bd","#ff8b61"],bandCount:2,twist:.3,center:.2,proportion:.5,softness:0,noiseFrequency:0,noise:0,scale:1}},SD={name:"007",params:{...B,speed:1,frame:0,colorBack:"#E9E7DA",colors:["#000000"],bandCount:5,twist:.3,center:0,proportion:0,softness:0,noiseFrequency:.5,noise:0}},_D={name:"Candy",params:{...B,speed:1,frame:0,colorBack:"#ffcd66",colors:["#6bbceb","#d7b3ff","#ff9fff"],bandCount:2,twist:.15,center:.2,proportion:.5,softness:1,noiseFrequency:.5,noise:0}},Bn=[Vt,SD,xD,_D],Xf=(0,aC.memo)(function({speed:t=Vt.params.speed,frame:r=Vt.params.frame,colorBack:o=Vt.params.colorBack,colors:a=Vt.params.colors,bandCount:n=Vt.params.bandCount,twist:i=Vt.params.twist,center:s=Vt.params.center,proportion:l=Vt.params.proportion,softness:u=Vt.params.softness,noiseFrequency:c=Vt.params.noiseFrequency,noise:m=Vt.params.noise,fit:f=Vt.params.fit,rotation:g=Vt.params.rotation,scale:b=Vt.params.scale,originX:v=Vt.params.originX,originY:x=Vt.params.originY,offsetX:d=Vt.params.offsetX,offsetY:p=Vt.params.offsetY,worldWidth:y=Vt.params.worldWidth,worldHeight:S=Vt.params.worldHeight,...A}){let P={u_colorBack:U(o),u_colors:a.map(U),u_colorsCount:a.length,u_bandCount:n,u_twist:i,u_center:s,u_proportion:l,u_softness:u,u_noiseFrequency:c,u_noise:m,u_fit:Q[f],u_scale:b,u_rotation:g,u_offsetX:d,u_offsetY:p,u_originX:v,u_originY:x,u_worldWidth:y,u_worldHeight:S};return(0,nC.jsx)($,{...A,speed:t,frame:r,fragmentShader:N1,uniforms:P})},le);var iC=_(N(),1);var sC=_(R(),1),wr={name:"Default",params:{...ae,speed:1,frame:0,scale:.6,colorBack:"#000000",colorFront:"#00b2ff",shape:"sphere",type:"4x4",size:2}},wD={name:"Sine Wave",params:{...ae,speed:1,frame:0,colorBack:"#730d54",colorFront:"#00becc",shape:"wave",type:"4x4",size:11,scale:1.2}},CD={name:"Bugs",params:{...ae,speed:1,frame:0,colorBack:"#000000",colorFront:"#008000",shape:"dots",type:"random",size:9}},PD={name:"Ripple",params:{...B,speed:1,frame:0,colorBack:"#603520",colorFront:"#c67953",shape:"ripple",type:"2x2",size:3}},AD={name:"Swirl",params:{...B,speed:1,frame:0,colorBack:"#00000000",colorFront:"#47a8e1",shape:"swirl",type:"8x8",size:2}},ED={name:"Warp",params:{...B,speed:1,frame:0,colorBack:"#301c2a",colorFront:"#56ae6c",shape:"warp",type:"4x4",size:2.5}},Un=[wr,ED,wD,PD,CD,AD],Qf=(0,iC.memo)(function({speed:t=wr.params.speed,frame:r=wr.params.frame,colorBack:o=wr.params.colorBack,colorFront:a=wr.params.colorFront,shape:n=wr.params.shape,type:i=wr.params.type,pxSize:s,size:l=s===void 0?wr.params.size:s,fit:u=wr.params.fit,scale:c=wr.params.scale,rotation:m=wr.params.rotation,originX:f=wr.params.originX,originY:g=wr.params.originY,offsetX:b=wr.params.offsetX,offsetY:v=wr.params.offsetY,worldWidth:x=wr.params.worldWidth,worldHeight:d=wr.params.worldHeight,...p}){let y={u_colorBack:U(o),u_colorFront:U(a),u_shape:wf[n],u_type:Sn[i],u_pxSize:l,u_fit:Q[u],u_scale:c,u_rotation:m,u_offsetX:b,u_offsetY:v,u_originX:f,u_originY:g,u_worldWidth:x,u_worldHeight:d};return(0,sC.jsx)($,{...p,speed:t,frame:r,fragmentShader:I1,uniforms:y})});var lC=_(N(),1);var uC=_(R(),1),pr={name:"Default",params:{...B,speed:1,frame:0,colorBack:"#000000",colors:["#7300ff","#eba8ff","#00bfff","#2a00ff"],softness:.5,intensity:.5,noise:.25,shape:"corners"}},RD={name:"Wave",params:{...ae,speed:1,frame:0,colorBack:"#000a0f",colors:["#c4730b","#bdad5f","#d8ccc7"],softness:.7,intensity:.15,noise:.5,shape:"wave"}},DD={name:"Dots",params:{...ae,scale:.6,speed:1,frame:0,colorBack:"#0a0000",colors:["#6f0000","#0080ff","#f2ebc9","#33cc33"],softness:1,intensity:1,noise:.7,shape:"dots"}},kD={name:"Truchet",params:{...ae,speed:1,frame:0,colorBack:"#0a0000",colors:["#6f2200","#eabb7c","#39b523"],softness:0,intensity:.2,noise:1,shape:"truchet"}},TD={name:"Ripple",params:{...B,scale:.5,speed:1,frame:0,colorBack:"#140a00",colors:["#6f2d00","#88ddae","#2c0b1d"],softness:.5,intensity:.5,noise:.5,shape:"ripple"}},MD={name:"Blob",params:{...B,scale:1.3,speed:1,frame:0,colorBack:"#0f0e18",colors:["#3e6172","#a49b74","#568c50"],softness:0,intensity:.15,noise:.5,shape:"blob"}},Vn=[pr,RD,DD,kD,TD,MD],$f=(0,lC.memo)(function({speed:t=pr.params.speed,frame:r=pr.params.frame,colorBack:o=pr.params.colorBack,colors:a=pr.params.colors,softness:n=pr.params.softness,intensity:i=pr.params.intensity,noise:s=pr.params.noise,shape:l=pr.params.shape,fit:u=pr.params.fit,scale:c=pr.params.scale,rotation:m=pr.params.rotation,originX:f=pr.params.originX,originY:g=pr.params.originY,offsetX:b=pr.params.offsetX,offsetY:v=pr.params.offsetY,worldWidth:x=pr.params.worldWidth,worldHeight:d=pr.params.worldHeight,...p}){let y={u_colorBack:U(o),u_colors:a.map(U),u_colorsCount:a.length,u_softness:n,u_intensity:i,u_noise:s,u_shape:Cf[l],u_noiseTexture:Bt(),u_fit:Q[u],u_scale:c,u_rotation:m,u_offsetX:b,u_offsetY:v,u_originX:f,u_originY:g,u_worldWidth:x,u_worldHeight:d};return(0,uC.jsx)($,{...p,speed:t,frame:r,fragmentShader:H1,uniforms:y})});var cC=_(N(),1);var fC=_(R(),1),Ye={name:"Default",params:{...B,speed:1,frame:0,scale:.6,colorBack:"#000000",colors:["#0dc1fd","#d915ef","#ff3f2ecc"],roundness:.25,thickness:.1,margin:0,marginLeft:0,marginRight:0,marginTop:0,marginBottom:0,aspectRatio:"auto",softness:.75,intensity:.2,bloom:.25,spots:4,spotSize:.5,pulse:.25,smoke:.3,smokeSize:.6}},OD={name:"Circle",params:{...B,aspectRatio:"square",scale:.6,speed:1,frame:0,colorBack:"#000000",colors:["#0dc1fd","#d915ef","#ff3f2ecc"],roundness:1,margin:0,marginLeft:0,marginRight:0,marginTop:0,marginBottom:0,thickness:0,softness:.75,intensity:.2,bloom:.45,spots:3,spotSize:.4,pulse:.5,smoke:1,smokeSize:0}},zD={name:"Northern lights",params:{...B,speed:.18,scale:1.1,frame:0,colors:["#4c4794","#774a7d","#12694a","#0aff78","#4733cc"],colorBack:"#0c182c",roundness:0,thickness:1,softness:1,margin:0,marginLeft:0,marginRight:0,marginTop:0,marginBottom:0,aspectRatio:"auto",intensity:.1,bloom:.2,spots:4,spotSize:.25,pulse:0,smoke:.32,smokeSize:.5}},BD={name:"Solid line",params:{...B,speed:1,frame:0,colors:["#81ADEC"],colorBack:"#00000000",roundness:0,thickness:.05,margin:0,marginLeft:0,marginRight:0,marginTop:0,marginBottom:0,aspectRatio:"auto",softness:0,intensity:0,bloom:.15,spots:4,spotSize:1,pulse:0,smoke:0,smokeSize:0}},Nn=[Ye,OD,zD,BD],Kf=(0,cC.memo)(function({speed:t=Ye.params.speed,frame:r=Ye.params.frame,colors:o=Ye.params.colors,colorBack:a=Ye.params.colorBack,roundness:n=Ye.params.roundness,thickness:i=Ye.params.thickness,aspectRatio:s=Ye.params.aspectRatio,softness:l=Ye.params.softness,bloom:u=Ye.params.bloom,intensity:c=Ye.params.intensity,spots:m=Ye.params.spots,spotSize:f=Ye.params.spotSize,pulse:g=Ye.params.pulse,smoke:b=Ye.params.smoke,smokeSize:v=Ye.params.smokeSize,margin:x,marginLeft:d=x??Ye.params.marginLeft,marginRight:p=x??Ye.params.marginRight,marginTop:y=x??Ye.params.marginTop,marginBottom:S=x??Ye.params.marginBottom,fit:A=Ye.params.fit,rotation:P=Ye.params.rotation,scale:C=Ye.params.scale,originX:k=Ye.params.originX,originY:O=Ye.params.originY,offsetX:D=Ye.params.offsetX,offsetY:z=Ye.params.offsetY,worldWidth:V=Ye.params.worldWidth,worldHeight:L=Ye.params.worldHeight,...j}){let W={u_colorBack:U(a),u_colors:o.map(U),u_colorsCount:o.length,u_roundness:n,u_thickness:i,u_marginLeft:d,u_marginRight:p,u_marginTop:y,u_marginBottom:S,u_aspectRatio:Pf[s],u_softness:l,u_intensity:c,u_bloom:u,u_spots:m,u_spotSize:f,u_pulse:g,u_smoke:b,u_smokeSize:v,u_noiseTexture:Bt(),u_fit:Q[A],u_rotation:P,u_scale:C,u_offsetX:D,u_offsetY:z,u_originX:k,u_originY:O,u_worldWidth:V,u_worldHeight:L};return(0,fC.jsx)($,{...j,speed:t,frame:r,fragmentShader:G1,uniforms:W})},le);var mC=_(N(),1);var dC=_(R(),1),bt={name:"Default",params:{...B,speed:.5,frame:0,colors:["#ff9d00","#fd4f30","#809bff","#6d2eff","#333aff","#f15cff","#ffd557"],colorBack:"#000000",angle1:0,angle2:0,length:1.1,edges:!1,blur:0,fadeIn:1,fadeOut:.3,gradient:0,density:3,scale:.8}},UD={name:"Glass",params:{...B,rotation:112,speed:1,frame:0,colors:["#00cfff","#ff2d55","#34c759","#af52de"],colorBack:"#ffffff00",angle1:.3,angle2:.3,length:1,edges:!0,blur:.25,fadeIn:.85,fadeOut:.3,gradient:0,density:1.6}},VD={name:"Gradient",params:{...B,speed:.5,frame:0,colors:["#f2ff00","#00000000","#00000000","#5a0283","#005eff"],colorBack:"#8ffff2",angle1:.4,angle2:.4,length:3,edges:!1,blur:.5,fadeIn:1,fadeOut:.39,gradient:.78,density:1.65,scale:1.72,rotation:270,offsetX:.18}},ND={name:"Opening",params:{...B,speed:2,frame:0,colors:["#00ffff"],colorBack:"#570044",angle1:-1,angle2:-1,length:.52,edges:!1,blur:0,fadeIn:0,fadeOut:1,gradient:0,density:2.21,scale:2.32,rotation:360,offsetX:-.3,offsetY:.6}},In=[bt,UD,VD,ND],Zf=(0,mC.memo)(function({speed:t=bt.params.speed,frame:r=bt.params.frame,colors:o=bt.params.colors,colorBack:a=bt.params.colorBack,angle1:n=bt.params.angle1,angle2:i=bt.params.angle2,length:s=bt.params.length,edges:l=bt.params.edges,blur:u=bt.params.blur,fadeIn:c=bt.params.fadeIn,fadeOut:m=bt.params.fadeOut,density:f=bt.params.density,gradient:g=bt.params.gradient,fit:b=bt.params.fit,scale:v=bt.params.scale,rotation:x=bt.params.rotation,originX:d=bt.params.originX,originY:p=bt.params.originY,offsetX:y=bt.params.offsetX,offsetY:S=bt.params.offsetY,worldWidth:A=bt.params.worldWidth,worldHeight:P=bt.params.worldHeight,...C}){let k={u_colors:o.map(U),u_colorsCount:o.length,u_colorBack:U(a),u_angle1:n,u_angle2:i,u_length:s,u_edges:l,u_blur:u,u_fadeIn:c,u_fadeOut:m,u_density:f,u_gradient:g,u_fit:Q[b],u_scale:v,u_rotation:x,u_offsetX:y,u_offsetY:S,u_originX:d,u_originY:p,u_worldWidth:A,u_worldHeight:P};return(0,dC.jsx)($,{...C,speed:t,frame:r,fragmentShader:L1,uniforms:k})},le);var pC=_(N(),1);var gC=_(R(),1),Nt={name:"Default",params:{...B,rotation:270,speed:0,frame:0,colors:["#ffad0a","#6200ff","#e2a3ff","#ff99fd"],positions:2,waveX:1,waveXShift:.6,waveY:1,waveYShift:.21,mixing:.69,grainMixer:0,grainOverlay:0}},ID={name:"Sea",params:{...B,speed:0,frame:0,colors:["#013b65","#03738c","#a3d3ff","#f2faef"],positions:0,waveX:.53,waveXShift:0,waveY:.95,waveYShift:.64,mixing:.37,grainMixer:0,grainOverlay:0}},HD={name:"1960s",params:{...B,speed:0,frame:0,colors:["#000000","#082400","#b1aa91","#8e8c15"],positions:42,waveX:.45,waveXShift:0,waveY:1,waveYShift:0,mixing:.2,grainMixer:.37,grainOverlay:.78}},GD={name:"Sunset",params:{...B,speed:0,frame:0,colors:["#264653","#9c2b2b","#f4a261","#ffffff"],positions:0,waveX:.6,waveXShift:.7,waveY:.7,waveYShift:.7,mixing:.37,grainMixer:0,grainOverlay:0}},Hn=[Nt,HD,GD,ID],Jf=(0,pC.memo)(function({speed:t=Nt.params.speed,frame:r=Nt.params.frame,colors:o=Nt.params.colors,positions:a=Nt.params.positions,waveX:n=Nt.params.waveX,waveXShift:i=Nt.params.waveXShift,waveY:s=Nt.params.waveY,waveYShift:l=Nt.params.waveYShift,mixing:u=Nt.params.mixing,grainMixer:c=Nt.params.grainMixer,grainOverlay:m=Nt.params.grainOverlay,fit:f=Nt.params.fit,rotation:g=Nt.params.rotation,scale:b=Nt.params.scale,originX:v=Nt.params.originX,originY:x=Nt.params.originY,offsetX:d=Nt.params.offsetX,offsetY:p=Nt.params.offsetY,worldWidth:y=Nt.params.worldWidth,worldHeight:S=Nt.params.worldHeight,...A}){let P={u_colors:o.map(U),u_colorsCount:o.length,u_positions:a,u_waveX:n,u_waveXShift:i,u_waveY:s,u_waveYShift:l,u_mixing:u,u_grainMixer:c,u_grainOverlay:m,u_fit:Q[f],u_rotation:g,u_scale:b,u_offsetX:d,u_offsetY:p,u_originX:v,u_originY:x,u_worldWidth:y,u_worldHeight:S};return(0,gC.jsx)($,{...A,speed:t,frame:r,fragmentShader:F1,uniforms:P})},le);var hC=_(N(),1);var vC=_(R(),1),ft={name:"Default",params:{...B,scale:1,speed:0,frame:0,colorBack:"#000000",colors:["#00bbff","#00ffe1","#ffffff"],radius:.8,focalDistance:.99,focalAngle:0,falloff:.24,mixing:.5,distortion:0,distortionShift:0,distortionFreq:12,grainMixer:0,grainOverlay:0}},LD={name:"Cross Section",params:{...B,scale:1,speed:0,frame:0,colorBack:"#3d348b",colors:["#7678ed","#f7b801","#f18701","#37a066"],radius:1,focalDistance:0,focalAngle:0,falloff:0,mixing:0,distortion:1,distortionShift:0,distortionFreq:12,grainMixer:0,grainOverlay:0}},FD={name:"Radial",params:{...B,scale:1,speed:0,frame:0,colorBack:"#264653",colors:["#9c2b2b","#f4a261","#ffffff"],radius:1,focalDistance:0,focalAngle:0,falloff:0,mixing:1,distortion:0,distortionShift:0,distortionFreq:12,grainMixer:0,grainOverlay:0}},YD={name:"Lo-Fi",params:{...B,speed:0,frame:0,colorBack:"#2e1f27",colors:["#d72638","#3f88c5","#f49d37"],radius:1,focalDistance:0,focalAngle:0,falloff:.9,mixing:.7,distortion:0,distortionShift:0,distortionFreq:12,grainMixer:1,grainOverlay:.5}},Gn=[ft,YD,LD,FD],em=(0,hC.memo)(function({speed:t=ft.params.speed,frame:r=ft.params.frame,colorBack:o=ft.params.colorBack,colors:a=ft.params.colors,radius:n=ft.params.radius,focalDistance:i=ft.params.focalDistance,focalAngle:s=ft.params.focalAngle,falloff:l=ft.params.falloff,grainMixer:u=ft.params.grainMixer,mixing:c=ft.params.mixing,distortion:m=ft.params.distortion,distortionShift:f=ft.params.distortionShift,distortionFreq:g=ft.params.distortionFreq,grainOverlay:b=ft.params.grainOverlay,fit:v=ft.params.fit,rotation:x=ft.params.rotation,scale:d=ft.params.scale,originX:p=ft.params.originX,originY:y=ft.params.originY,offsetX:S=ft.params.offsetX,offsetY:A=ft.params.offsetY,worldWidth:P=ft.params.worldWidth,worldHeight:C=ft.params.worldHeight,...k}){let O={u_colorBack:U(o),u_colors:a.map(U),u_colorsCount:a.length,u_radius:n,u_focalDistance:i,u_focalAngle:s,u_falloff:l,u_mixing:c,u_distortion:m,u_distortionShift:f,u_distortionFreq:g,u_grainMixer:u,u_grainOverlay:b,u_fit:Q[v],u_rotation:x,u_scale:d,u_offsetX:S,u_offsetY:A,u_originX:p,u_originY:y,u_worldWidth:P,u_worldHeight:C};return(0,vC.jsx)($,{...k,speed:t,frame:r,fragmentShader:Y1,uniforms:O})},le);var bC=_(N(),1);var yC=_(R(),1),Pe={name:"Default",params:{...B,fit:"contain",scale:.9,speed:0,frame:0,colorBack:"#d3d2ab",colorPaper:"#ffffff",colorShadow:"#cccccc",blending:1,distortion:.75,clip:!1,angle:300,seed:4,roughness:.4,roughnessSize:.5,roughnessRows:0,fiber:.4,fiberSize:.5,folds:.5,foldSizeX:1,foldSizeY:1,foldOffsetX:0,foldOffsetY:0,wrinkles:1,wrinkleSize:.65,crumples:0,crumpleCount:6,drops:.4}},jD={name:"Creased",params:{...B,fit:"contain",scale:.9,speed:0,frame:0,colorBack:"#d3d2ab",colorPaper:"#ffffff",colorShadow:"#b3b3b3",blending:1,distortion:-.5,clip:!1,angle:60,seed:49,roughness:.4,roughnessSize:.25,roughnessRows:0,fiber:.4,fiberSize:.5,folds:0,foldSizeX:.6,foldSizeY:.89,foldOffsetX:.59,foldOffsetY:1,wrinkles:0,wrinkleSize:.65,crumples:1,crumpleCount:4,drops:0}},WD={name:"Spread",params:{...B,fit:"contain",scale:.9,speed:0,frame:0,colorBack:"#ffffff00",colorPaper:"#ffffffb5",colorShadow:"#b3b3b3",blending:1,distortion:-.3,clip:!0,angle:236,seed:613,roughness:.15,roughnessSize:.25,roughnessRows:0,fiber:.5,fiberSize:.5,folds:1,foldSizeX:.4,foldSizeY:.89,foldOffsetX:0,foldOffsetY:0,wrinkles:0,wrinkleSize:.65,crumples:0,crumpleCount:9,drops:0}},qD={name:"Flat",params:{...B,fit:"contain",scale:.9,speed:0,frame:0,colorBack:"#d4cdab",colorPaper:"#ffffffa8",colorShadow:"#b3b3b3",blending:1,distortion:0,clip:!1,angle:0,seed:455,roughness:1,roughnessSize:.5,roughnessRows:.6,fiber:.7,fiberSize:1,folds:0,foldSizeX:0,foldSizeY:.44,foldOffsetX:0,foldOffsetY:0,wrinkles:0,wrinkleSize:0,crumples:0,crumpleCount:6,drops:.2}},Ln=[Pe,WD,jD,qD],tm=(0,bC.memo)(function({speed:t=Pe.params.speed,frame:r=Pe.params.frame,image:o="",colorBack:a=Pe.params.colorBack,colorPaper:n=Pe.params.colorPaper,colorShadow:i=Pe.params.colorShadow,blending:s=Pe.params.blending,distortion:l=Pe.params.distortion,clip:u=Pe.params.clip,angle:c=Pe.params.angle,seed:m=Pe.params.seed,roughness:f=Pe.params.roughness,roughnessSize:g=Pe.params.roughnessSize,roughnessRows:b=Pe.params.roughnessRows,fiber:v=Pe.params.fiber,fiberScale:x,fiberSize:d=x===void 0?Pe.params.fiberSize:.2/x,folds:p=Pe.params.folds,foldSizeX:y=Pe.params.foldSizeX,foldSizeY:S=Pe.params.foldSizeY,foldOffsetX:A=Pe.params.foldOffsetX,foldOffsetY:P=Pe.params.foldOffsetY,wrinkles:C=Pe.params.wrinkles,wrinkleSize:k=Pe.params.wrinkleSize,crumples:O=Pe.params.crumples,foldsNumber:D,crumpleCount:z=D===void 0?Pe.params.crumpleCount:D,drops:V=Pe.params.drops,fit:L=Pe.params.fit,scale:j=Pe.params.scale,rotation:W=Pe.params.rotation,originX:ne=Pe.params.originX,originY:we=Pe.params.originY,offsetX:Ne=Pe.params.offsetX,offsetY:ze=Pe.params.offsetY,worldWidth:$e=Pe.params.worldWidth,worldHeight:lr=Pe.params.worldHeight,...Ho}){let Za=typeof window<"u"&&{u_noiseTexture:Bt()},me={u_image:o,u_isImage:!!o,u_colorBack:U(a),u_colorPaper:U(n),u_colorShadow:U(i),u_blending:s,u_distortion:l,u_clip:u,u_angle:c,u_seed:m,u_roughness:f,u_roughnessSize:g,u_roughnessRows:b,u_fiber:v,u_fiberSize:d,u_folds:p,u_foldSizeX:y,u_foldSizeY:S,u_foldOffsetX:A,u_foldOffsetY:P,u_wrinkles:C,u_wrinkleSize:k,u_crumples:O,u_crumpleCount:z,u_drops:V,...Za,u_fit:Q[L],u_scale:j,u_rotation:W,u_offsetX:Ne,u_offsetY:ze,u_originX:ne,u_originY:we,u_worldWidth:$e,u_worldHeight:lr};return(0,yC.jsx)($,{...Ho,speed:t,frame:r,fragmentShader:j1,mipmaps:["u_image"],uniforms:me})},le);var xC=_(N(),1);var SC=_(R(),1),ke={name:"Default",params:{...B,fit:"cover",speed:0,frame:0,colorBack:"#00000000",colorShadow:"#000000",colorHighlight:"#ffffff",shadows:.25,size:.5,angle:0,distortionShape:"prism",highlights:.1,shape:"lines",distortion:.5,shift:0,blur:0,edges:.25,stretch:0,margin:0,marginLeft:0,marginRight:0,marginTop:0,marginBottom:0,grainMixer:0,grainOverlay:0}},XD={name:"Waves",params:{...B,fit:"cover",scale:1.2,speed:0,frame:0,colorBack:"#00000000",colorShadow:"#000000",colorHighlight:"#ffffff",shadows:0,size:.9,angle:0,distortionShape:"contour",highlights:0,shape:"wave",distortion:.5,shift:0,blur:.1,edges:.5,stretch:1,margin:0,marginLeft:0,marginRight:0,marginTop:0,marginBottom:0,grainMixer:0,grainOverlay:.05}},QD={name:"Abstract",params:{...B,fit:"cover",scale:4,speed:0,frame:0,colorBack:"#00000000",colorShadow:"#000000",colorHighlight:"#ffffff",shadows:0,size:.7,angle:30,distortionShape:"flat",highlights:0,shape:"linesIrregular",distortion:1,shift:0,blur:1,edges:.5,stretch:1,margin:0,marginLeft:0,marginRight:0,marginTop:0,marginBottom:0,grainMixer:.1,grainOverlay:.1}},$D={name:"Folds",params:{...B,fit:"cover",speed:0,frame:0,colorBack:"#00000000",colorShadow:"#000000",colorHighlight:"#ffffff",shadows:.4,size:.4,angle:0,distortionShape:"cascade",highlights:0,shape:"lines",distortion:.75,shift:0,blur:.25,edges:.5,stretch:0,margin:.1,marginLeft:.1,marginRight:.1,marginTop:.1,marginBottom:.1,grainMixer:0,grainOverlay:0}},Fn=[ke,QD,XD,$D],rm=(0,xC.memo)(function({speed:t=ke.params.speed,frame:r=ke.params.frame,colorBack:o=ke.params.colorBack,colorShadow:a=ke.params.colorShadow,colorHighlight:n=ke.params.colorHighlight,image:i="",shadows:s=ke.params.shadows,angle:l=ke.params.angle,distortion:u=ke.params.distortion,distortionShape:c=ke.params.distortionShape,highlights:m=ke.params.highlights,shape:f=ke.params.shape,shift:g=ke.params.shift,blur:b=ke.params.blur,edges:v=ke.params.edges,margin:x,marginLeft:d=x??ke.params.marginLeft,marginRight:p=x??ke.params.marginRight,marginTop:y=x??ke.params.marginTop,marginBottom:S=x??ke.params.marginBottom,grainMixer:A=ke.params.grainMixer,grainOverlay:P=ke.params.grainOverlay,stretch:C=ke.params.stretch,count:k,size:O=k===void 0?ke.params.size:Math.pow(1/(k*1.6),1/6)/.7-.5,fit:D=ke.params.fit,scale:z=ke.params.scale,rotation:V=ke.params.rotation,originX:L=ke.params.originX,originY:j=ke.params.originY,offsetX:W=ke.params.offsetX,offsetY:ne=ke.params.offsetY,worldWidth:we=ke.params.worldWidth,worldHeight:Ne=ke.params.worldHeight,...ze}){let $e={u_image:i,u_colorBack:U(o),u_colorShadow:U(a),u_colorHighlight:U(n),u_shadows:s,u_size:O,u_angle:l,u_distortion:u,u_shift:g,u_blur:b,u_edges:v,u_stretch:C,u_distortionShape:Rf[c],u_highlights:m,u_shape:Ef[f],u_marginLeft:d,u_marginRight:p,u_marginTop:y,u_marginBottom:S,u_grainMixer:A,u_grainOverlay:P,u_fit:Q[D],u_scale:z,u_rotation:V,u_offsetX:W,u_offsetY:ne,u_originX:L,u_originY:j,u_worldWidth:we,u_worldHeight:Ne};return(0,SC.jsx)($,{...ze,speed:t,frame:r,fragmentShader:q1,mipmaps:["u_image"],uniforms:$e})});var _C=_(N(),1);var wC=_(R(),1),Xt={name:"Default",params:{...B,scale:.8,speed:1,frame:0,colorBack:"#909090",colorHighlight:"#ffffff",highlights:.07,layering:.5,edges:.8,waves:.3,caustic:.1,size:1}},KD={name:"Abstract",params:{...B,fit:"cover",scale:3,speed:1,frame:0,colorBack:"#909090",colorHighlight:"#ffffff",highlights:0,layering:0,edges:1,waves:1,caustic:.4,size:.15}},ZD={name:"Streaming",params:{...B,fit:"contain",scale:.4,speed:2,frame:0,colorBack:"#909090",colorHighlight:"#ffffff",highlights:0,layering:0,edges:0,waves:.5,caustic:0,size:.5}},JD={name:"Slow-mo",params:{...B,fit:"cover",scale:1,speed:.1,frame:0,colorBack:"#909090",colorHighlight:"#ffffff",highlights:.4,layering:0,edges:0,waves:0,caustic:.2,size:.7}},Yn=[Xt,JD,KD,ZD],om=(0,_C.memo)(function({speed:t=Xt.params.speed,frame:r=Xt.params.frame,colorBack:o=Xt.params.colorBack,colorHighlight:a=Xt.params.colorHighlight,image:n="",highlights:i=Xt.params.highlights,layering:s=Xt.params.layering,waves:l=Xt.params.waves,edges:u=Xt.params.edges,caustic:c=Xt.params.caustic,effectScale:m,size:f=m===void 0?Xt.params.size:10/9/m-1/9,fit:g=Xt.params.fit,scale:b=Xt.params.scale,rotation:v=Xt.params.rotation,originX:x=Xt.params.originX,originY:d=Xt.params.originY,offsetX:p=Xt.params.offsetX,offsetY:y=Xt.params.offsetY,worldWidth:S=Xt.params.worldWidth,worldHeight:A=Xt.params.worldHeight,...P}){let C={u_image:n,u_colorBack:U(o),u_colorHighlight:U(a),u_highlights:i,u_layering:s,u_waves:l,u_edges:u,u_caustic:c,u_size:f,u_fit:Q[g],u_rotation:v,u_scale:b,u_offsetX:p,u_offsetY:y,u_originX:x,u_originY:d,u_worldWidth:S,u_worldHeight:A};return(0,wC.jsx)($,{...P,speed:t,frame:r,fragmentShader:W1,mipmaps:["u_image"],uniforms:C})},le);var CC=_(N(),1);var PC=_(R(),1),Qt={name:"Default",params:{...B,fit:"cover",speed:0,frame:0,colorFront:"#94ffaf",colorBack:"#000c38",colorHighlight:"#eaff94",type:"8x8",size:2,colorSteps:2,originalColors:!1,inverted:!1}},ek={name:"Retro",params:{...B,fit:"cover",speed:0,frame:0,colorFront:"#eeeeee",colorBack:"#5452ff",colorHighlight:"#eeeeee",type:"2x2",size:3,colorSteps:1,originalColors:!0,inverted:!1}},tk={name:"Noise",params:{...B,fit:"cover",speed:0,frame:0,colorFront:"#a2997c",colorBack:"#000000",colorHighlight:"#ededed",type:"random",size:1,colorSteps:1,originalColors:!1,inverted:!1}},rk={name:"Natural",params:{...B,fit:"cover",speed:0,frame:0,colorFront:"#ffffff",colorBack:"#000000",colorHighlight:"#ffffff",type:"8x8",size:2,colorSteps:5,originalColors:!0,inverted:!1}},jn=[Qt,tk,ek,rk],am=(0,CC.memo)(function({speed:t=Qt.params.speed,frame:r=Qt.params.frame,colorFront:o=Qt.params.colorFront,colorBack:a=Qt.params.colorBack,colorHighlight:n=Qt.params.colorHighlight,image:i="",type:s=Qt.params.type,colorSteps:l=Qt.params.colorSteps,originalColors:u=Qt.params.originalColors,inverted:c=Qt.params.inverted,pxSize:m,size:f=m===void 0?Qt.params.size:m,fit:g=Qt.params.fit,scale:b=Qt.params.scale,rotation:v=Qt.params.rotation,originX:x=Qt.params.originX,originY:d=Qt.params.originY,offsetX:p=Qt.params.offsetX,offsetY:y=Qt.params.offsetY,worldWidth:S=Qt.params.worldWidth,worldHeight:A=Qt.params.worldHeight,...P}){let C={u_image:i,u_colorFront:U(o),u_colorBack:U(a),u_colorHighlight:U(n),u_type:Sn[s],u_pxSize:f,u_colorSteps:l,u_originalColors:u,u_inverted:c,u_fit:Q[g],u_rotation:v,u_scale:b,u_offsetX:p,u_offsetY:y,u_originX:x,u_originY:d,u_worldWidth:S,u_worldHeight:A};return(0,PC.jsx)($,{...P,speed:t,frame:r,fragmentShader:X1,uniforms:C})},le);var AC=_(N(),1);var EC=_(R(),1),Te={name:"Default",params:{...B,scale:1,fit:"contain",speed:0,frame:0,spread:.6,bias:1,angle:0,perspective:.1,count:35,dispersion:1,dispersionShift:0,dispersionColor:.6,focusCenter:.8,focusEdges:1,swirl:.35,noise:0,noiseFrequency:.25,noiseOffset:0,lensBulge:0,lensCircle:0,grainMixer:0,grainOverlay:0,imageX:0,imageY:0}},ok={name:"Fisheye",params:{...B,scale:1,fit:"contain",speed:0,frame:0,spread:.7,bias:1,angle:0,perspective:.75,count:15,dispersion:1,dispersionShift:0,dispersionColor:.7,focusCenter:.9,focusEdges:1,swirl:1,noise:0,noiseFrequency:.25,noiseOffset:0,lensBulge:.95,lensCircle:1,grainMixer:.5,grainOverlay:0,imageX:0,imageY:0}},ak={name:"Duotone",params:{...B,fit:"contain",speed:0,frame:0,spread:.1,bias:0,angle:0,perspective:0,count:2,dispersion:1,dispersionShift:0,dispersionColor:.1,focusCenter:0,focusEdges:0,swirl:0,noise:0,noiseFrequency:.25,noiseOffset:0,lensBulge:0,lensCircle:0,grainMixer:.1,grainOverlay:.3,imageX:0,imageY:0}},nk={name:"Smoke",params:{...B,scale:1,fit:"contain",speed:0,frame:0,spread:.65,bias:-1,angle:0,perspective:.4,count:50,dispersion:0,dispersionShift:0,dispersionColor:.31,focusCenter:0,focusEdges:.6,swirl:0,noise:1,noiseFrequency:.35,noiseOffset:.3,lensBulge:0,lensCircle:0,grainMixer:0,grainOverlay:0,imageX:0,imageY:0}},Wn=[Te,ok,ak,nk],nm=(0,AC.memo)(function({speed:t=Te.params.speed,frame:r=Te.params.frame,image:o="",spread:a=Te.params.spread,bias:n=Te.params.bias,angle:i=Te.params.angle,perspective:s=Te.params.perspective,count:l=Te.params.count,dispersion:u=Te.params.dispersion,dispersionShift:c=Te.params.dispersionShift,dispersionColor:m=Te.params.dispersionColor,focusCenter:f=Te.params.focusCenter,focusEdges:g=Te.params.focusEdges,swirl:b=Te.params.swirl,noise:v=Te.params.noise,noiseFrequency:x=Te.params.noiseFrequency,noiseOffset:d=Te.params.noiseOffset,lensBulge:p=Te.params.lensBulge,lensCircle:y=Te.params.lensCircle,grainMixer:S=Te.params.grainMixer,grainOverlay:A=Te.params.grainOverlay,imageX:P=Te.params.imageX,imageY:C=Te.params.imageY,fit:k=Te.params.fit,scale:O=Te.params.scale,rotation:D=Te.params.rotation,originX:z=Te.params.originX,originY:V=Te.params.originY,offsetX:L=Te.params.offsetX,offsetY:j=Te.params.offsetY,worldWidth:W=Te.params.worldWidth,worldHeight:ne=Te.params.worldHeight,...we}){let Ne={u_image:o,u_spread:a,u_bias:n,u_angle:i,u_perspective:s,u_count:l,u_dispersion:u,u_dispersionShift:c,u_dispersionColor:m,u_focusCenter:f,u_focusEdges:g,u_swirl:b,u_noise:v,u_noiseFrequency:x,u_noiseOffset:d,u_lensBulge:p,u_lensCircle:y,u_grainMixer:S,u_grainOverlay:A,u_imageX:P,u_imageY:C,u_fit:Q[k],u_rotation:D,u_scale:O,u_offsetX:L,u_offsetY:j,u_originX:z,u_originY:V,u_worldWidth:W,u_worldHeight:ne};return(0,EC.jsx)($,{...we,speed:t,frame:r,fragmentShader:$1,mipmaps:["u_image"],uniforms:Ne})},le);var rs=_(N(),1);var qn="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";var ik=e=>typeof e=="object"&&typeof e.then=="function",RC=[];function sk(e,t){if(e===t)return!0;if(!e||!t)return!1;let r=e.length;if(t.length!==r)return!1;for(let o=0;o<r;o++)if(e[o]!==t[o])return!1;return!0}function lk(e,t=null){t===null&&(t=[e]);for(let o of RC)if(sk(t,o.keys)){if(Object.prototype.hasOwnProperty.call(o,"error"))throw o.error;if(Object.prototype.hasOwnProperty.call(o,"response"))return o.response;throw o.promise}let r={keys:t,promise:(ik(e)?e:e(...t)).then(o=>{r.response=o}).catch(o=>r.error=o)};throw RC.push(r),r.promise}var Nu=(e,t)=>lk(e,t);var DC=_(R(),1),sr={name:"Default",params:{...B,scale:.75,speed:1,frame:0,contour:.5,angle:0,noise:0,innerGlow:.5,outerGlow:.5,colorBack:"#000000",colors:["#11206a","#1f3ba2","#2f63e7","#6bd7ff","#ffe679","#ff991e","#ff4c00"]}},uk={name:"Sepia",params:{...B,scale:.75,speed:.5,frame:0,contour:.5,angle:0,noise:.75,innerGlow:.5,outerGlow:.5,colorBack:"#000000",colors:["#997F45","#ffffff"]}},Xn=[sr,uk],im=(0,rs.memo)(function({speed:t=sr.params.speed,frame:r=sr.params.frame,image:o="",contour:a=sr.params.contour,angle:n=sr.params.angle,noise:i=sr.params.noise,innerGlow:s=sr.params.innerGlow,outerGlow:l=sr.params.outerGlow,colorBack:u=sr.params.colorBack,colors:c=sr.params.colors,suspendWhenProcessingImage:m=!1,fit:f=sr.params.fit,offsetX:g=sr.params.offsetX,offsetY:b=sr.params.offsetY,originX:v=sr.params.originX,originY:x=sr.params.originY,rotation:d=sr.params.rotation,scale:p=sr.params.scale,worldHeight:y=sr.params.worldHeight,worldWidth:S=sr.params.worldWidth,...A}){let P=typeof o=="string"?o:o.src,[C,k]=(0,rs.useState)(qn),O;m&&typeof window<"u"?O=Nu(()=>Sp(P).then(z=>URL.createObjectURL(z.blob)),[P,"heatmap"]):O=C,(0,rs.useLayoutEffect)(()=>{if(m)return;if(!P){k(qn);return}let z,V=!0;return Sp(P).then(L=>{V&&(z=URL.createObjectURL(L.blob),k(z))}),()=>{V=!1}},[P,m]);let D=(0,rs.useMemo)(()=>({u_image:O,u_contour:a,u_angle:n,u_noise:i,u_innerGlow:s,u_outerGlow:l,u_colorBack:U(u),u_colors:c.map(U),u_colorsCount:c.length,u_fit:Q[f],u_offsetX:g,u_offsetY:b,u_originX:v,u_originY:x,u_rotation:d,u_scale:p,u_worldHeight:y,u_worldWidth:S}),[t,r,a,n,i,s,l,c,u,O,f,g,b,v,x,d,p,y,S]);return(0,DC.jsx)($,{...A,speed:t,frame:r,fragmentShader:Z1,mipmaps:["u_image"],uniforms:D})},le);var Iu=_(N(),1);var kC=_(R(),1),Tt={name:"Default",params:{...B,scale:.6,speed:1,frame:0,colorBack:"#AAAAAC",colorTint:"#ffffff",distortion:.07,repetition:2,shiftRed:.3,shiftBlue:.3,contour:.4,softness:.1,angle:70,shape:"diamond"}},ck={name:"Noir",params:{...B,scale:.6,speed:1,frame:0,colorBack:"#000000",colorTint:"#606060",softness:.45,repetition:1.5,shiftRed:0,shiftBlue:0,distortion:0,contour:0,angle:90,shape:"diamond"}},fk={name:"Backdrop",params:{...B,speed:1,frame:0,scale:1,colorBack:"#AAAAAC",colorTint:"#ffffff",softness:.05,repetition:1.5,shiftRed:.3,shiftBlue:.3,distortion:.1,contour:.4,shape:"none",angle:90,worldWidth:0,worldHeight:0}},mk={name:"Stripes",params:{...B,speed:1,frame:0,scale:.6,colorBack:"#000000",colorTint:"#2c5d72",softness:.8,repetition:6,shiftRed:1,shiftBlue:-1,distortion:.4,contour:.4,shape:"circle",angle:0}},Qn=[Tt,ck,fk,mk],sm=(0,Iu.memo)(function({colorBack:t=Tt.params.colorBack,colorTint:r=Tt.params.colorTint,speed:o=Tt.params.speed,frame:a=Tt.params.frame,image:n="",contour:i=Tt.params.contour,distortion:s=Tt.params.distortion,softness:l=Tt.params.softness,repetition:u=Tt.params.repetition,shiftRed:c=Tt.params.shiftRed,shiftBlue:m=Tt.params.shiftBlue,angle:f=Tt.params.angle,shape:g=Tt.params.shape,suspendWhenProcessingImage:b=!1,fit:v=Tt.params.fit,scale:x=Tt.params.scale,rotation:d=Tt.params.rotation,originX:p=Tt.params.originX,originY:y=Tt.params.originY,offsetX:S=Tt.params.offsetX,offsetY:A=Tt.params.offsetY,worldWidth:P=Tt.params.worldWidth,worldHeight:C=Tt.params.worldHeight,...k}){let O=typeof n=="string"?n:n.src,[D,z]=(0,Iu.useState)(qn),V;b&&typeof window<"u"&&O?V=Nu(()=>_p(O).then(j=>URL.createObjectURL(j.pngBlob)),[O,"liquid-metal"]):V=D,(0,Iu.useLayoutEffect)(()=>{if(b)return;if(!O){z(qn);return}let j,W=!0;return _p(O).then(ne=>{W&&(j=URL.createObjectURL(ne.pngBlob),z(j))}),()=>{W=!1}},[O,b]);let L={u_colorBack:U(t),u_colorTint:U(r),u_image:V,u_contour:i,u_distortion:s,u_softness:l,u_repetition:u,u_shiftRed:c,u_shiftBlue:m,u_angle:f,u_isImage:!!n,u_shape:Df[g],u_fit:Q[v],u_scale:x,u_rotation:d,u_offsetX:S,u_offsetY:A,u_originX:p,u_originY:y,u_worldWidth:P,u_worldHeight:C};return(0,kC.jsx)($,{...k,speed:o,frame:a,fragmentShader:J1,mipmaps:["u_image"],uniforms:L})});var TC=_(N(),1);var MC=_(R(),1),mt={name:"Default",params:{...B,fit:"cover",speed:0,frame:0,colorBack:"#f2f1e8",colorFront:"#2b2b2b",size:.5,radius:1.25,contrast:.4,originalColors:!1,inverted:!1,grainMixer:.2,grainOverlay:.2,grainSize:.5,grid:"hex",type:"gooey"}},dk={name:"LED screen",params:{...B,fit:"cover",speed:0,frame:0,colorBack:"#000000",colorFront:"#29ff7b",size:.5,radius:1.5,contrast:.3,originalColors:!1,inverted:!1,grainMixer:0,grainOverlay:0,grainSize:.5,grid:"square",type:"soft"}},pk={name:"Mosaic",params:{...B,fit:"cover",speed:0,frame:0,colorBack:"#000000",colorFront:"#b2aeae",size:.6,radius:2,contrast:.01,originalColors:!0,inverted:!1,grainMixer:0,grainOverlay:0,grainSize:.5,grid:"hex",type:"classic"}},gk={name:"Round and square",params:{...B,fit:"cover",speed:0,frame:0,colorBack:"#141414",colorFront:"#ff8000",size:.8,radius:1,contrast:1,originalColors:!1,inverted:!0,grainMixer:.05,grainOverlay:.3,grainSize:.5,grid:"square",type:"holes"}},$n=[mt,dk,pk,gk],lm=(0,TC.memo)(function({speed:t=mt.params.speed,frame:r=mt.params.frame,colorFront:o=mt.params.colorFront,colorBack:a=mt.params.colorBack,image:n="",size:i=mt.params.size,radius:s=mt.params.radius,contrast:l=mt.params.contrast,originalColors:u=mt.params.originalColors,inverted:c=mt.params.inverted,grainMixer:m=mt.params.grainMixer,grainOverlay:f=mt.params.grainOverlay,grainSize:g=mt.params.grainSize,grid:b=mt.params.grid,type:v=mt.params.type,fit:x=mt.params.fit,scale:d=mt.params.scale,rotation:p=mt.params.rotation,originX:y=mt.params.originX,originY:S=mt.params.originY,offsetX:A=mt.params.offsetX,offsetY:P=mt.params.offsetY,worldWidth:C=mt.params.worldWidth,worldHeight:k=mt.params.worldHeight,...O}){let D={u_image:n,u_colorFront:U(o),u_colorBack:U(a),u_size:i,u_radius:s,u_contrast:l,u_originalColors:u,u_inverted:c,u_grainMixer:m,u_grainOverlay:f,u_grainSize:g,u_grid:Tf[b],u_type:kf[v],u_fit:Q[x],u_rotation:p,u_scale:d,u_offsetX:A,u_offsetY:P,u_originX:y,u_originY:S,u_worldWidth:C,u_worldHeight:k};return(0,MC.jsx)($,{...O,speed:t,frame:r,fragmentShader:ev,uniforms:D})},le);var OC=_(N(),1);var zC=_(R(),1),Re={name:"Default",params:{...B,scale:1,fit:"cover",speed:0,frame:0,colorBack:"#fbfaf5",colorC:"#00b4ff",colorM:"#fc519f",colorY:"#ffd800",colorK:"#231f20",size:.2,contrast:1,softness:1,grainSize:.5,grainMixer:0,grainOverlay:0,gridNoise:.2,floodC:.15,floodM:0,floodY:0,floodK:0,gainC:.3,gainM:0,gainY:.2,gainK:0,type:"ink"}},hk={name:"Drops",params:{...B,scale:1,fit:"cover",speed:0,frame:0,colorBack:"#eeefd7",colorC:"#00b2ff",colorM:"#fc4f4f",colorY:"#ffd900",colorK:"#231f20",size:.88,contrast:1.15,softness:0,grainSize:.01,grainMixer:.05,grainOverlay:.25,gridNoise:.5,floodC:.15,floodM:0,floodY:0,floodK:0,gainC:1,gainM:.44,gainY:-1,gainK:0,type:"ink"}},vk={name:"Newspaper",params:{...B,scale:1,fit:"cover",speed:0,frame:0,colorBack:"#f2f1e8",colorC:"#7a7a75",colorM:"#7a7a75",colorY:"#7a7a75",colorK:"#231f20",size:.01,contrast:2,softness:.2,grainSize:0,grainMixer:0,grainOverlay:.2,gridNoise:.6,floodC:0,floodM:0,floodY:0,floodK:.1,gainC:-.17,gainM:-.45,gainY:-.45,gainK:0,type:"dots"}},bk={name:"Vintage",params:{...B,scale:1,fit:"cover",speed:0,frame:0,colorBack:"#fffaf0",colorC:"#59afc5",colorM:"#d8697c",colorY:"#fad85c",colorK:"#2d2824",size:.2,contrast:1.25,softness:.4,grainSize:.5,grainMixer:.15,grainOverlay:.1,gridNoise:.45,floodC:.15,floodM:0,floodY:0,floodK:0,gainC:.3,gainM:0,gainY:.2,gainK:0,type:"sharp"}},Kn=[Re,hk,vk,bk],um=(0,OC.memo)(function({speed:t=Re.params.speed,frame:r=Re.params.frame,colorBack:o=Re.params.colorBack,colorC:a=Re.params.colorC,colorM:n=Re.params.colorM,colorY:i=Re.params.colorY,colorK:s=Re.params.colorK,image:l="",size:u=Re.params.size,contrast:c=Re.params.contrast,softness:m=Re.params.softness,grainSize:f=Re.params.grainSize,grainMixer:g=Re.params.grainMixer,grainOverlay:b=Re.params.grainOverlay,gridNoise:v=Re.params.gridNoise,floodC:x=Re.params.floodC,floodM:d=Re.params.floodM,floodY:p=Re.params.floodY,floodK:y=Re.params.floodK,gainC:S=Re.params.gainC,gainM:A=Re.params.gainM,gainY:P=Re.params.gainY,gainK:C=Re.params.gainK,type:k=Re.params.type,fit:O=Re.params.fit,scale:D=Re.params.scale,rotation:z=Re.params.rotation,originX:V=Re.params.originX,originY:L=Re.params.originY,offsetX:j=Re.params.offsetX,offsetY:W=Re.params.offsetY,worldWidth:ne=Re.params.worldWidth,worldHeight:we=Re.params.worldHeight,...Ne}){let ze={u_image:l,u_noiseTexture:Bt(),u_colorBack:U(o),u_colorC:U(a),u_colorM:U(n),u_colorY:U(i),u_colorK:U(s),u_size:u,u_contrast:c,u_softness:m,u_grainSize:f,u_grainMixer:g,u_grainOverlay:b,u_gridNoise:v,u_floodC:x,u_floodM:d,u_floodY:p,u_floodK:y,u_gainC:S,u_gainM:A,u_gainY:P,u_gainK:C,u_type:Mf[k],u_fit:Q[O],u_rotation:z,u_scale:D,u_offsetX:j,u_offsetY:W,u_originX:V,u_originY:L,u_worldWidth:ne,u_worldHeight:we};return(0,zC.jsx)($,{...Ne,speed:t,frame:r,fragmentShader:tv,uniforms:ze})},le);var Hu=_(N(),1);var BC=_(R(),1),yt={name:"Default",params:{...B,scale:.6,speed:1,frame:0,colorBack:"#f0efea",colorInner:"#fafaf5",colors:["#333333","#e7e6df"],outerGlow:.55,innerGlow:1,innerDistortion:.8,outerDistortion:.6,offset:0,angle:0,size:.8,shape:"diamond"}},yk={name:"Fluorescent",params:{...B,scale:.6,speed:1,frame:0,colorBack:"#000000",colorInner:"#000000",colors:["#2fb64c","#cdff61","#ffffff"],outerGlow:0,innerGlow:1,innerDistortion:1,outerDistortion:.8,offset:0,angle:0,size:.8,shape:"diamond"}},xk={name:"Fire",params:{...B,scale:.6,speed:1,frame:0,colorBack:"#000000",colorInner:"#000000",colors:["#fe5b16","#f7ff61","#ffffff"],outerGlow:1,innerGlow:.65,innerDistortion:.6,outerDistortion:.8,offset:0,angle:0,size:.8,shape:"diamond"}},Sk={name:"Infrared",params:{...B,scale:.6,speed:.5,frame:0,colorBack:"#cd28dc",colorInner:"#00000000",colors:["#ff9900","#fff67a","#dcff52","#00ffbb","#0077ff"],outerGlow:1,innerGlow:1,innerDistortion:1,outerDistortion:1,offset:.2,angle:0,size:1,shape:"diamond"}},Zn=[yt,xk,yk,Sk],cm=(0,Hu.memo)(function({colorBack:t=yt.params.colorBack,colors:r=yt.params.colors,speed:o=yt.params.speed,frame:a=yt.params.frame,image:n="",innerDistortion:i=yt.params.innerDistortion,outerDistortion:s=yt.params.outerDistortion,outerGlow:l=yt.params.outerGlow,innerGlow:u=yt.params.innerGlow,colorInner:c=yt.params.colorInner,offset:m=yt.params.offset,angle:f=yt.params.angle,size:g=yt.params.size,shape:b=yt.params.shape,suspendWhenProcessingImage:v=!1,fit:x=yt.params.fit,scale:d=yt.params.scale,rotation:p=yt.params.rotation,originX:y=yt.params.originX,originY:S=yt.params.originY,offsetX:A=yt.params.offsetX,offsetY:P=yt.params.offsetY,worldWidth:C=yt.params.worldWidth,worldHeight:k=yt.params.worldHeight,...O}){let D=typeof n=="string"?n:n.src,[z,V]=(0,Hu.useState)(qn),L;v&&typeof window<"u"&&D?L=Nu(()=>wp(D).then(W=>URL.createObjectURL(W.pngBlob)),[D,"gemSmoke"]):L=z,(0,Hu.useLayoutEffect)(()=>{if(v)return;if(!D){V(qn);return}let W,ne=!0;return wp(D).then(we=>{ne&&(W=URL.createObjectURL(we.pngBlob),V(W))}),()=>{ne=!1}},[D,v]);let j={u_colors:r.map(U),u_colorsCount:r.length,u_colorBack:U(t),u_image:L,u_innerDistortion:i,u_outerDistortion:s,u_outerGlow:l,u_innerGlow:u,u_colorInner:U(c),u_offset:m,u_angle:f,u_size:g,u_isImage:!!n,u_shape:zf[b],u_fit:Q[x],u_scale:d,u_rotation:p,u_offsetX:A,u_offsetY:P,u_originX:y,u_originY:S,u_worldWidth:C,u_worldHeight:k};return(0,BC.jsx)($,{...O,speed:o,frame:a,fragmentShader:rv,mipmaps:["u_image"],uniforms:j})},le);var nv=[{name:"Image Filters",shaders:[{name:"paper texture",url:"/paper-texture",ShaderComponent:tm,image:hw,shaderConfig:{...Ln[0].params,scale:1.05,image:globalThis.__paperAsset("/images/image-filters/0018.webp")}},{name:"fluted glass",url:"/fluted-glass",ShaderComponent:rm,image:pw,shaderConfig:{...Fn[0].params,scale:1.05,distortion:.2}},{name:"water",url:"/water",ShaderComponent:om,image:vw,shaderConfig:{...Yn[0].params,scale:1.05,colorBack:"#e0f2ff",image:globalThis.__paperAsset("/images/image-filters/0018.webp")}},{name:"image dithering",url:"/image-dithering",ShaderComponent:am,image:gw,shaderConfig:{...jn[0].params,scale:1.05}},{name:"halftone dots",url:"/halftone-dots",ShaderComponent:lm,image:xw,shaderConfig:{...$n[0].params,image:globalThis.__paperAsset("/images/image-filters/0018.webp"),speed:0}},{name:"halftone cmyk",url:"/halftone-cmyk",ShaderComponent:um,image:Sw,shaderConfig:{...Kn[0].params,image:globalThis.__paperAsset("/images/image-filters/0018.webp"),size:.7,softness:.5,speed:0}},{name:"lens distortion",url:"/lens-distortion",ShaderComponent:nm,image:ww,shaderConfig:{...Wn[0].params,image:globalThis.__paperAsset("/images/image-filters/0018.webp")}}]},{name:"Logo Animations",shaders:[{name:"heatmap",url:"/heatmap",ShaderComponent:im,image:bw,shaderConfig:{...Xn[0].params,scale:.9,frame:5800,suspendWhenProcessingImage:!0,image:globalThis.__paperAsset("/images/logos/diamond.svg")}},{name:"liquid metal",url:"/liquid-metal",ShaderComponent:sm,image:yw,shaderConfig:{...Qn[0].params,scale:.9,suspendWhenProcessingImage:!0,image:globalThis.__paperAsset("/images/logos/diamond.svg")}},{name:"gem smoke",url:"/gem-smoke",ShaderComponent:cm,image:_w,shaderConfig:{...Zn[0].params,frame:1e3,scale:.9,outerGlow:.4,size:.5,suspendWhenProcessingImage:!0,image:globalThis.__paperAsset("/images/logos/diamond.svg")}}]},{name:"Effects",shaders:[{name:"mesh gradient",image:X_,url:"/mesh-gradient",ShaderComponent:Bf,shaderConfig:{..._n[0].params}},{name:"static mesh gradient",url:"/static-mesh-gradient",ShaderComponent:Jf,image:mw,shaderConfig:{...Hn[0].params}},{name:"static radial gradient",url:"/static-radial-gradient",ShaderComponent:em,image:dw,shaderConfig:{...Gn[0].params,radius:.65,offsetY:-.03}},{name:"dithering",url:"/dithering",ShaderComponent:Qf,image:lw,pixelated:!0,shaderConfig:{...Un[0].params},alwaysLivePreview:!0},{name:"grain gradient",image:uw,url:"/grain-gradient",ShaderComponent:$f,shaderConfig:{...Vn[0].params,speed:1.5},alwaysLivePreview:!0},{name:"dot orbit",image:J_,url:"/dot-orbit",ShaderComponent:Nf,shaderConfig:{...Pn[0].params,scale:.45}},{name:"dot grid",url:"/dot-grid",ShaderComponent:If,image:Z_,shaderConfig:{...An[0].params,gapX:24,gapY:24,size:1.5,speed:0}},{name:"warp",url:"/warp",ShaderComponent:jf,image:aw,shaderConfig:{...Mn[0].params,scale:.6}},{name:"spiral",url:"/spiral",ShaderComponent:qf,image:iw,shaderConfig:{...zn[0].params,scale:.5,speed:2}},{name:"swirl",url:"/swirl",ShaderComponent:Xf,image:sw,shaderConfig:{...Bn[0].params}},{name:"waves",url:"/waves",ShaderComponent:Lf,image:ow,shaderConfig:{...Dn[0].params,speed:0,scale:.55,spacing:1.2}},{name:"neuro noise",image:$_,url:"/neuro-noise",ShaderComponent:Vf,shaderConfig:{...Cn[0].params,scale:.8}},{name:"perlin",url:"/perlin-noise",ShaderComponent:Ff,image:K_,shaderConfig:{...kn[0].params,scale:.8,speed:.2}},{name:"simplex noise",image:Q_,url:"/simplex-noise",ShaderComponent:Hf,shaderConfig:{...En[0].params,scale:.4}},{name:"voronoi",url:"/voronoi",ShaderComponent:Yf,image:rw,shaderConfig:{...Tn[0].params,scale:.35}},{name:"pulsing border",url:"/pulsing-border",ShaderComponent:Kf,image:cw,shaderConfig:{...Nn[0].params}},{name:"metaballs",image:tw,url:"/metaballs",ShaderComponent:Gf,shaderConfig:{...Rn[0].params,scale:1,count:8,speed:1.5}},{name:"color panels",url:"/color-panels",ShaderComponent:Zf,image:fw,shaderConfig:{...In[0].params,scale:.75,speed:2}},{name:"smoke ring",image:ew,url:"/smoke-ring",ShaderComponent:Uf,shaderConfig:{...wn[0].params,scale:.8,speed:1}},{name:"god rays",url:"/god-rays",ShaderComponent:Wf,image:nw,shaderConfig:{...On[0].params,offsetY:-.7,speed:1.25}}]}],RL=nv.flatMap(e=>e.shaders);var iv=_(R()),Pp=({className:e=""})=>(0,iv.jsx)("svg",{className:e,width:"15",height:"15",viewBox:"0 0 15 15",fill:"none",children:(0,iv.jsx)("path",{fill:"currentColor",fillRule:"evenodd",clipRule:"evenodd",d:"M7.49933 0.25C3.49635 0.25 0.25 3.49593 0.25 7.50024C0.25 10.703 2.32715 13.4206 5.2081 14.3797C5.57084 14.446 5.70302 14.2222 5.70302 14.0299C5.70302 13.8576 5.69679 13.4019 5.69323 12.797C3.67661 13.235 3.25112 11.825 3.25112 11.825C2.92132 10.9874 2.44599 10.7644 2.44599 10.7644C1.78773 10.3149 2.49584 10.3238 2.49584 10.3238C3.22353 10.375 3.60629 11.0711 3.60629 11.0711C4.25298 12.1788 5.30335 11.8588 5.71638 11.6732C5.78225 11.205 5.96962 10.8854 6.17658 10.7043C4.56675 10.5209 2.87415 9.89918 2.87415 7.12104C2.87415 6.32925 3.15677 5.68257 3.62053 5.17563C3.54576 4.99226 3.29697 4.25521 3.69174 3.25691C3.69174 3.25691 4.30015 3.06196 5.68522 3.99973C6.26337 3.83906 6.8838 3.75895 7.50022 3.75583C8.1162 3.75895 8.73619 3.83906 9.31523 3.99973C10.6994 3.06196 11.3069 3.25691 11.3069 3.25691C11.7026 4.25521 11.4538 4.99226 11.3795 5.17563C11.8441 5.68257 12.1245 6.32925 12.1245 7.12104C12.1245 9.9063 10.4292 10.5192 8.81452 10.6985C9.07444 10.9224 9.30633 11.3648 9.30633 12.0413C9.30633 13.0102 9.29742 13.7922 9.29742 14.0299C9.29742 14.2239 9.42828 14.4496 9.79591 14.3788C12.6746 13.4179 14.75 10.7025 14.75 7.50024C14.75 3.49593 11.5036 0.25 7.49933 0.25Z"})});function UC(e){var t,r,o="";if(typeof e=="string"||typeof e=="number")o+=e;else if(typeof e=="object")if(Array.isArray(e)){var a=e.length;for(t=0;t<a;t++)e[t]&&(r=UC(e[t]))&&(o&&(o+=" "),o+=r)}else for(r in e)e[r]&&(o&&(o+=" "),o+=r);return o}function _k(){for(var e,t,r=0,o="",a=arguments.length;r<a;r++)(e=arguments[r])&&(t=UC(e))&&(o&&(o+=" "),o+=t);return o}var VC=_k;var Gu=_(N()),os=_(R());function dl({getText:e,className:t,children:r,...o}){let[a,n]=(0,Gu.useState)(!1),i=(0,Gu.useRef)(0),s=(0,Gu.useRef)(null),l=(0,Gu.useRef)(null),u=async()=>{try{let c=e();if(await navigator.clipboard.writeText(c),!i.current){let m=s.current,f=l.current;m&&f&&(Object.assign(m.style,{filter:"blur(3px)",scale:.5,opacity:0}),setTimeout(()=>{Object.assign(f.style,{filter:"none",scale:1,opacity:1})},100)),n(!0)}clearTimeout(i.current),i.current=window.setTimeout(()=>{i.current=0,n(!1);let m=s.current,f=l.current;m&&f&&(Object.assign(f.style,{filter:"blur(3px)",scale:.5,opacity:0}),Object.assign(m.style,{filter:"none",scale:1,opacity:1}))},2e3)}catch(c){console.error("Failed to copy text:",c)}};return(0,os.jsxs)("button",{"aria-label":a?"Copied!":"Copy to clipboard",type:"button",className:VC("group flex cursor-pointer items-center justify-center",t),onClick:u,...o,children:[(0,os.jsxs)("span",{className:"relative flex size-16 items-center justify-center will-change-transform",children:[(0,os.jsx)("svg",{width:"16",height:"16",viewBox:"0 0 16 16",fill:"currentcolor",ref:s,className:"absolute transition-[opacity,filter,scale] duration-300 ease-out-smooth",children:(0,os.jsx)("path",{d:"M11 4V2C11 1.48232 10.6067 1.05621 10.1025 1.00488L10 1H2C1.48232 1 1.05621 1.39333 1.00488 1.89746L1 2V10C1 10.5523 1.44772 11 2 11H4V6C4 4.89543 4.89543 4 6 4H11ZM6 5C5.48232 5 5.05621 5.39333 5.00488 5.89746L5 6V14C5 14.5523 5.44772 15 6 15H14C14.5523 15 15 14.5523 15 14V6C15 5.48232 14.6067 5.05621 14.1025 5.00488L14 5H6ZM14.2041 4.01074C15.2128 4.113 16 4.96435 16 6V14L15.9893 14.2041C15.8938 15.1457 15.1457 15.8938 14.2041 15.9893L14 16H6C4.96435 16 4.113 15.2128 4.01074 14.2041L4 14V12H2C0.96435 12 0.113005 11.2128 0.0107422 10.2041L0 10V2C1.28853e-07 0.895431 0.895431 3.22128e-08 2 0H10L10.2041 0.0107422C11.2128 0.113005 12 0.964349 12 2V4H14L14.2041 4.01074Z"})}),(0,os.jsx)("svg",{width:"16",height:"16",viewBox:"0 0 16 16",fill:"none",className:"absolute transition-[opacity,filter,scale] duration-150 ease-out-smooth",ref:l,style:{opacity:0,filter:"blur(3px)",scale:.5},children:(0,os.jsx)("path",{d:"M2.05957 8.16504L6.55957 12.9952L13.6784 3.16504",stroke:"currentcolor",strokeWidth:"1.75",strokeLinecap:"round",strokeLinejoin:"round"})})]}),r]})}var fm=_(R());function Ap(e){return(0,fm.jsxs)("svg",{height:"40",viewBox:"0 0 110 40",...e,children:[(0,fm.jsx)("path",{d:"M34.9805 30.974V9.97559H42.3299C46.6196 9.97559 49.4394 12.5254 49.4394 16.3951C49.4394 20.2648 46.6196 22.8146 42.3299 22.8146H38.4002V30.974H34.9805ZM38.4002 19.6949H42.3299C44.6098 19.6949 45.9597 18.435 45.9597 16.3951C45.9597 14.3553 44.6098 13.1254 42.3299 13.1254H38.4002V19.6949ZM49.2871 23.6245C49.2871 28.1541 52.1369 31.3039 56.2166 31.3039C58.3464 31.3039 60.2063 30.314 61.1062 28.7541V30.9739H64.376V16.245H61.1062V18.3149C60.2963 16.905 58.3464 15.915 56.2166 15.915C52.1369 15.915 49.2871 19.0648 49.2871 23.6245ZM56.8765 28.3341C54.3567 28.3341 52.5569 26.3843 52.5569 23.6245C52.5569 20.8647 54.3567 18.8848 56.8765 18.8848C59.4264 18.8848 61.2262 20.8347 61.2262 23.6245C61.2262 26.3843 59.4264 28.3341 56.8765 28.3341ZM67.0505 36.9735V16.245H70.2903V18.4948C71.1602 16.935 73.0501 15.915 75.2099 15.915C79.2896 15.915 82.1394 19.0648 82.1394 23.5945C82.1394 28.1541 79.2896 31.3039 75.2099 31.3039C73.0801 31.3039 71.1302 30.314 70.2903 28.8741V36.9735H67.0505ZM70.2003 23.5945C70.2003 26.3843 71.9701 28.3341 74.5199 28.3341C77.0698 28.3341 78.8396 26.3543 78.8396 23.5945C78.8396 20.8347 77.0698 18.8848 74.5199 18.8848C72.0001 18.8848 70.2003 20.8347 70.2003 23.5945ZM83.4049 23.6245C83.4049 28.0641 86.5247 31.3039 90.9344 31.3039C94.1331 31.3039 96.9147 29.427 97.7651 26.6233H94.4187C93.6778 27.7657 92.3991 28.4541 90.9344 28.4541C88.6245 28.4541 86.9746 26.9242 86.6747 24.4944H97.7139C97.7739 24.2244 97.8038 23.8645 97.8038 23.3545C97.8038 18.7648 95.134 15.915 90.8744 15.915C86.5547 15.915 83.4049 19.1248 83.4049 23.6245ZM94.6241 22.0946H86.7947C87.3046 20.0547 88.8345 18.7348 90.8744 18.7348C93.0042 18.7348 94.3541 19.9947 94.6241 22.0946ZM100.068 16.245V30.9739H103.308V23.4445C103.308 20.6247 104.688 19.0948 107.327 19.0948C108.167 19.0948 108.947 19.2448 109.547 19.3948V16.245C109.007 16.035 108.287 15.915 107.537 15.915C105.618 15.915 104.118 16.905 103.308 18.7348V16.245H100.068Z",fill:"var(--color-foreground)"}),(0,fm.jsx)("path",{d:"M15.9874 7H3.99685V10.9969H15.9874V22.9874H3.99685V10.9969L0 10.9969V22.9874V32.9795H3.99685H15.9874V22.9874H25.9795V10.9969V7H15.9874Z",fill:"var(--color-blue)"})]})}var Ze=_(R());function sv(){return(0,Ze.jsxs)("div",{className:"mx-auto box-content max-w-1104 px-16 xs:px-24 sm:px-32 md:px-48 2xl:max-w-1472",children:[(0,Ze.jsxs)("div",{className:"pt-20 pb-64",children:[(0,Ze.jsxs)("div",{className:"mb-64 flex w-full items-center justify-between sm:mb-48 md:mb-32",children:[(0,Ze.jsx)(Ji,{className:"-mx-6 flex px-6 outline-0 outline-offset-2 outline-focus focus-visible:rounded-sm focus-visible:outline-2",href:"https://paper.design/",target:"_blank",children:(0,Ze.jsx)(Ap,{})}),(0,Ze.jsx)(Ji,{className:"flex outline-0 outline-offset-4 outline-focus focus-visible:rounded-full focus-visible:outline-2",href:"https://github.com/paper-design/shaders",target:"_blank",children:(0,Ze.jsx)(Pp,{className:"size-28"})})]}),(0,Ze.jsxs)("div",{className:"mx-auto mb-8 flex flex-col items-center gap-8 text-center",children:[(0,Ze.jsx)("h1",{className:"text-3xl font-light lowercase xs:text-4xl",style:{fontFeatureSettings:'"ss01"',wordSpacing:"0.1em"},children:"Paper Shaders"}),(0,Ze.jsx)("p",{className:"max-w-256 text-lg text-current/70",children:"ultra fast zero-dependency shaders for your designs"})]}),(0,Ze.jsxs)("div",{className:"mx-auto mt-20 flex h-48 w-fit max-w-full items-center rounded-lg border border-current/20 bg-white font-mono text-sm text-nowrap sm:text-base dark:bg-[#111]",children:[(0,Ze.jsx)("div",{className:"no-scrollbar flex h-full w-full items-center overflow-x-scroll overscroll-y-none px-16",children:"npm i @paper-design/shaders-react"}),(0,Ze.jsx)("div",{className:"h-full shrink-0 border-l border-current/20"}),(0,Ze.jsx)(dl,{className:"hidden h-full w-48 shrink-0 items-center justify-center rounded-r-[inherit] outline-0 outline-focus focus-visible:outline-2 xs:flex",getText:()=>"npm i @paper-design/shaders-react"})]})]}),(0,Ze.jsx)("main",{className:"flex flex-col gap-48 pb-128",children:nv.map(e=>(0,Ze.jsxs)("div",{children:[(0,Ze.jsx)("h2",{className:"mb-24 text-2xl font-light lowercase sm:mb-32 sm:text-3xl",children:e.name}),(0,Ze.jsx)("div",{className:"grid grid-cols-1 gap-32 text-lg xs:grid-cols-2 md:gap-48 lg:grid-cols-3 2xl:grid-cols-4 3xl:gap-64",children:e.shaders.map(t=>(0,Ze.jsx)(wk,{...t},t.name))})]},e.name))})]})}function wk({name:e,image:t,url:r,pixelated:o,shaderConfig:a,ShaderComponent:n,alwaysLivePreview:i}){let[s,l]=(0,NC.useState)("hidden");return(0,Ze.jsxs)(Ji,{href:r,className:"group flex flex-col gap-8 outline-0",children:[(0,Ze.jsxs)("div",{"data-pixelated":o?"":void 0,className:"relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-2xl bg-header/50 outline-offset-4 outline-focus will-change-transform group-focus-visible:outline-2 data-pixelated:pixelated squircle:rounded-4xl",onPointerEnter:u=>{u.pointerType!=="touch"&&l("visible")},onPointerLeave:u=>{u.pointerType!=="touch"&&l("fading-out")},...i&&{style:{background:`${a.colorBack??"black"} url(${t.src}) center/cover`}},children:[i?(0,Ze.jsx)(n,{className:"absolute aspect-[4/3] h-full w-full",...a,speed:0,worldWidth:400,worldHeight:300,fit:"contain"}):(0,Ze.jsx)(C1,{className:"absolute aspect-[4/3] h-full w-full",src:t,alt:`Preview of ${e}`,unoptimized:!0,priority:!0}),s!=="hidden"&&a.speed!==0&&(0,Ze.jsx)(n,{className:"absolute aspect-[4/3] h-full w-full",style:{opacity:s==="fading-out"?0:1,filter:s==="fading-out"?"blur(4px)":"none",transitionProperty:"opacity, filter",transitionDuration:"100ms",transitionTimingFunction:"ease-out"},...a,worldWidth:400,worldHeight:300,fit:"contain",onTransitionEnd:()=>{s==="fading-out"&&l("hidden")}})]}),(0,Ze.jsx)("div",{className:"text-center",children:e})]})}var IC=_(N(),1);function Ep(){return(0,IC.useSyncExternalStore)(G_,yf,yf)}function HC(){return{push(e){il(e)},replace(e){il(e)},back(){if(window.AtlasEmbedDemo?.hosted){il(w1()??"/");return}w1()?window.history.back():il("/")}}}var GC=_(N());function LC(){let e=Ep();return(0,GC.useLayoutEffect)(()=>{let t=globalThis?.sessionStorage;if(t){let r=t.getItem("currentPath");r&&r!==e&&t.setItem("prevPath",r),t.setItem("currentPath",e)}},[e]),null}function FC(){return globalThis?.sessionStorage?.getItem("prevPath")||null}var zr=_(R()),YC=()=>{let e=HC();return(0,zr.jsxs)("div",{className:"relative flex w-full items-center justify-between py-20 lg:max-w-[calc(100%-332px)] 3xl:max-w-none",children:[(0,zr.jsxs)(Ji,{href:"/",className:"-mx-6 mr-auto flex items-center gap-8 px-6 text-xl lowercase outline-0 outline-offset-2 outline-focus select-none focus-visible:rounded-sm focus-visible:outline-2",style:{fontFeatureSettings:'"ss02"'},onClick:t=>{if(t.shiftKey||t.altKey||t.metaKey||t.ctrlKey)return;FC()==="/"&&(t.preventDefault(),e.back())},children:[(0,zr.jsx)(Ap,{}),(0,zr.jsx)(Ck,{})]}),(0,zr.jsx)(Ji,{href:"https://github.com/paper-design/shaders",target:"_blank",className:"ml-auto hidden outline-0 outline-offset-4 outline-focus focus-visible:rounded-full focus-visible:outline-2 xs:flex",children:(0,zr.jsx)(Pp,{className:"size-28"})})]})};function Ck(e){return(0,zr.jsxs)("svg",{width:"105",height:"40",viewBox:"0 0 105 40",fill:"currentcolor",children:[(0,zr.jsx)("path",{d:"M98.7395 31.2321C97.6955 31.2321 96.7579 31.0581 95.9265 30.7101C95.1145 30.3428 94.4475 29.8401 93.9255 29.2021C93.4035 28.5448 93.0459 27.7811 92.8525 26.9111L94.6795 26.3601C94.8922 27.3654 95.3369 28.1388 96.0135 28.6801C96.7095 29.2214 97.6182 29.4921 98.7395 29.4921C99.7642 29.4921 100.586 29.2698 101.205 28.8251C101.823 28.3611 102.133 27.7134 102.133 26.8821C102.133 26.3214 101.959 25.8671 101.611 25.5191C101.282 25.1711 100.866 24.9004 100.364 24.7071C99.8609 24.5138 99.1842 24.3011 98.3335 24.0691C97.3089 23.8178 96.4775 23.5664 95.8395 23.3151C95.2209 23.0444 94.6892 22.6481 94.2445 22.1261C93.7999 21.6041 93.5775 20.8984 93.5775 20.0091C93.5775 19.2744 93.7805 18.6171 94.1865 18.0371C94.5925 17.4378 95.1629 16.9738 95.8975 16.6451C96.6322 16.3164 97.4635 16.1521 98.3915 16.1521C99.7835 16.1521 100.963 16.4808 101.93 17.1381C102.916 17.7761 103.573 18.6558 103.902 19.7771L102.075 20.4731C101.843 19.5838 101.408 18.9361 100.77 18.5301C100.151 18.1048 99.3582 17.8921 98.3915 17.8921C97.5602 17.8921 96.8739 18.0758 96.3325 18.4431C95.8105 18.7911 95.5495 19.2841 95.5495 19.9221C95.5495 20.4054 95.7042 20.8018 96.0135 21.1111C96.3229 21.4204 96.6999 21.6621 97.1445 21.8361C97.6085 21.9908 98.2562 22.1648 99.0875 22.3581C100.17 22.6481 101.04 22.9284 101.698 23.1991C102.374 23.4698 102.954 23.8951 103.438 24.4751C103.921 25.0551 104.163 25.8478 104.163 26.8531C104.163 27.7038 103.931 28.4674 103.467 29.1441C103.003 29.8014 102.355 30.3138 101.524 30.6811C100.692 31.0484 99.7642 31.2321 98.7395 31.2321Z"}),(0,zr.jsx)("path",{d:"M84.373 16.3841H86.345V19.4581C86.751 18.4141 87.3601 17.6021 88.1721 17.0221C89.0034 16.4421 89.9507 16.1521 91.0141 16.1521C91.7681 16.1521 92.3674 16.2584 92.812 16.4711L92.6961 18.3561C92.1547 18.1434 91.5264 18.0371 90.8111 18.0371C89.9411 18.0371 89.1677 18.3174 88.4911 18.8781C87.8337 19.4388 87.3117 20.2508 86.925 21.3141C86.5384 22.3774 86.345 23.6438 86.345 25.1131V31.0001H84.373V16.3841Z"}),(0,zr.jsx)("path",{d:"M75.1848 31.2321C73.7928 31.2321 72.5555 30.9131 71.4728 30.2751C70.4095 29.6371 69.5685 28.7478 68.9498 27.6071C68.3504 26.4471 68.0508 25.1421 68.0508 23.6921C68.0508 22.2421 68.3504 20.9468 68.9498 19.8061C69.5491 18.6654 70.3901 17.7761 71.4728 17.1381C72.5555 16.4808 73.7735 16.1521 75.1268 16.1521C76.5381 16.1521 77.7754 16.4904 78.8388 17.1671C79.9021 17.8438 80.6851 18.7621 81.1878 19.9221C81.6904 21.0821 81.8645 22.3678 81.7098 23.7791H69.1818V22.1551H79.6798C79.6798 21.3044 79.4865 20.5601 79.0998 19.9221C78.7131 19.2841 78.1718 18.7911 77.4758 18.4431C76.7991 18.0758 76.0161 17.8921 75.1268 17.8921C74.1408 17.8921 73.2611 18.1241 72.4878 18.5881C71.7338 19.0521 71.1441 19.7191 70.7188 20.5891C70.2935 21.4591 70.0808 22.4741 70.0808 23.6341C70.0808 24.7748 70.2935 25.7898 70.7188 26.6791C71.1441 27.5491 71.7435 28.2354 72.5168 28.7381C73.3095 29.2408 74.1988 29.4921 75.1848 29.4921C76.3255 29.4921 77.3211 29.1924 78.1718 28.5931C79.0418 27.9744 79.5735 27.2108 79.7668 26.3021L81.5938 26.7661C81.3811 27.6361 80.9751 28.4094 80.3758 29.0861C79.7765 29.7628 79.0225 30.2944 78.1138 30.6811C77.2245 31.0484 76.2481 31.2321 75.1848 31.2321Z"}),(0,zr.jsx)("path",{d:"M58.0384 31.232C56.6077 31.232 55.3414 30.9227 54.2394 30.304C53.1567 29.666 52.3157 28.7767 51.7164 27.636C51.117 26.4954 50.8174 25.1807 50.8174 23.692C50.8174 22.2033 51.117 20.8887 51.7164 19.748C52.3157 18.6073 53.1567 17.7277 54.2394 17.109C55.3414 16.471 56.6077 16.152 58.0384 16.152C59.1984 16.152 60.2714 16.4324 61.2574 16.993C62.2627 17.5344 62.9877 18.2593 63.4324 19.168V10.468H65.4334V31H63.4324V28.187C62.9877 29.0957 62.2627 29.8304 61.2574 30.391C60.2714 30.9517 59.1984 31.232 58.0384 31.232ZM58.1254 29.492C59.15 29.492 60.0587 29.2407 60.8514 28.738C61.6634 28.2354 62.2917 27.549 62.7364 26.679C63.2004 25.809 63.4324 24.8133 63.4324 23.692C63.4324 22.5707 63.2004 21.575 62.7364 20.705C62.2917 19.8157 61.6634 19.1294 60.8514 18.646C60.0587 18.1434 59.15 17.892 58.1254 17.892C57.12 17.892 56.2114 18.1434 55.3994 18.646C54.6067 19.1294 53.9784 19.8157 53.5144 20.705C53.0697 21.575 52.8474 22.5707 52.8474 23.692C52.8474 24.8133 53.0697 25.8187 53.5144 26.708C53.9784 27.578 54.6067 28.2644 55.3994 28.767C56.2114 29.2504 57.12 29.492 58.1254 29.492Z"}),(0,zr.jsx)("path",{d:"M40.805 31.2321C39.3743 31.2321 38.108 30.9228 37.006 30.3041C35.9233 29.6661 35.0823 28.7768 34.483 27.6361C33.8836 26.4954 33.584 25.1808 33.584 23.6921C33.584 22.2034 33.8836 20.8888 34.483 19.7481C35.0823 18.6074 35.9233 17.7278 37.006 17.1091C38.108 16.4711 39.3743 16.1521 40.805 16.1521C41.965 16.1521 43.038 16.4324 44.024 16.9931C45.0293 17.5344 45.7543 18.2594 46.199 19.1681V16.3841H48.2V31.0001H46.199V28.1871C45.7543 29.0958 45.0293 29.8304 44.024 30.3911C43.038 30.9518 41.965 31.2321 40.805 31.2321ZM40.892 29.4921C41.9166 29.4921 42.8253 29.2408 43.618 28.7381C44.43 28.2354 45.0583 27.5491 45.503 26.6791C45.967 25.8091 46.199 24.8134 46.199 23.6921C46.199 22.5708 45.967 21.5751 45.503 20.7051C45.0583 19.8158 44.43 19.1294 43.618 18.6461C42.8253 18.1434 41.9166 17.8921 40.892 17.8921C39.8866 17.8921 38.978 18.1434 38.166 18.6461C37.3733 19.1294 36.745 19.8158 36.281 20.7051C35.8363 21.5751 35.614 22.5708 35.614 23.6921C35.614 24.8134 35.8363 25.8188 36.281 26.7081C36.745 27.5781 37.3733 28.2644 38.166 28.7671C38.978 29.2504 39.8866 29.4921 40.892 29.4921Z"}),(0,zr.jsx)("path",{d:"M18.3271 10.468H20.2991V19.458C20.7825 18.4913 21.4978 17.6987 22.4452 17.08C23.4118 16.4614 24.5235 16.152 25.7801 16.152C26.8048 16.152 27.7135 16.3647 28.5061 16.79C29.3181 17.196 29.9561 17.7954 30.4201 18.588C30.8841 19.3614 31.1161 20.299 31.1161 21.401V31H29.1152V21.807C29.1152 20.9563 28.9605 20.2507 28.6511 19.69C28.3611 19.11 27.9358 18.675 27.3751 18.385C26.8338 18.0757 26.1958 17.921 25.4611 17.921C24.4171 17.921 23.5085 18.2013 22.7351 18.762C21.9618 19.3227 21.3625 20.125 20.9371 21.169C20.5118 22.1937 20.2991 23.3923 20.2991 24.765V31H18.3271V10.468Z"}),(0,zr.jsx)("path",{d:"M8.78827 31.232C7.39627 31.232 6.1396 31 5.01827 30.536C3.91627 30.0527 2.98827 29.347 2.23427 28.419C1.4996 27.4717 0.987266 26.3214 0.697266 24.968L2.64027 24.446C2.93027 26.012 3.62627 27.23 4.72827 28.1C5.8496 28.9507 7.20293 29.376 8.78827 29.376C10.1996 29.376 11.3499 29.057 12.2393 28.419C13.1286 27.7617 13.5733 26.7854 13.5733 25.49C13.5733 24.6394 13.3219 23.953 12.8193 23.431C12.3359 22.8897 11.7366 22.4837 11.0213 22.213C10.3059 21.923 9.33927 21.6137 8.12127 21.285C6.70993 20.9177 5.57893 20.56 4.72827 20.212C3.8776 19.8447 3.14293 19.3033 2.52427 18.588C1.92493 17.8727 1.62527 16.9254 1.62527 15.746C1.62527 14.6827 1.91527 13.7547 2.49527 12.962C3.07527 12.1693 3.86793 11.5603 4.87327 11.135C5.8786 10.6904 6.99993 10.468 8.23727 10.468C9.45527 10.468 10.5476 10.671 11.5143 11.077C12.4809 11.4637 13.2929 12.0243 13.9503 12.759C14.6076 13.4937 15.0523 14.383 15.2843 15.427L13.3993 16.065C13.0706 14.8277 12.4519 13.8997 11.5433 13.281C10.6539 12.643 9.54227 12.324 8.20827 12.324C7.31893 12.324 6.53593 12.4593 5.85927 12.73C5.1826 13.0007 4.6606 13.397 4.29327 13.919C3.92593 14.4217 3.74227 15.0017 3.74227 15.659C3.74227 16.413 3.9646 17.022 4.40927 17.486C4.87327 17.9307 5.43393 18.2787 6.09127 18.53C6.76793 18.7814 7.6766 19.052 8.81727 19.342C10.2866 19.7093 11.4756 20.0863 12.3843 20.473C13.2929 20.8403 14.0663 21.4203 14.7043 22.213C15.3616 22.9863 15.6903 24.0303 15.6903 25.345C15.6903 26.6403 15.3809 27.7327 14.7623 28.622C14.1436 29.492 13.3123 30.1494 12.2683 30.594C11.2436 31.0194 10.0836 31.232 8.78827 31.232Z"})]})}var mm=_(R());function lv({children:e}){return(0,mm.jsxs)("div",{className:"mx-auto box-content max-w-1104 px-16 pb-96 xs:px-24 sm:px-32 md:px-48 2xl:max-w-1472 3xl:max-w-1104",children:[(0,mm.jsx)(YC,{}),(0,mm.jsx)("main",{className:"lg:max-w-[calc(100%-332px)] 3xl:max-w-1104",children:e})]})}var x5=_(Ai()),T=_(N());var jC=_(N());function uv(...e){return t=>e.forEach((r=>(function(o,a){typeof o=="function"?o(a):o!=null&&(o.current=a)})(r,t)))}function pl(...e){return jC.useCallback(uv(...e),e)}var It=_(N());function De(){return De=Object.assign?Object.assign.bind():function(e){for(var t=1;t<arguments.length;t++){var r=arguments[t];for(var o in r)({}).hasOwnProperty.call(r,o)&&(e[o]=r[o])}return e},De.apply(null,arguments)}var ha=It.forwardRef(((e,t)=>{let{children:r,...o}=e;return It.Children.toArray(r).some(WC)?It.createElement(It.Fragment,null,It.Children.map(r,(a=>WC(a)?It.createElement(cv,De({},o,{ref:t}),a.props.children):a))):It.createElement(cv,De({},o,{ref:t}),r)}));ha.displayName="Slot";var cv=It.forwardRef(((e,t)=>{let{children:r,...o}=e;return It.isValidElement(r)?It.cloneElement(r,{...Pk(o,r.props),ref:uv(t,r.ref)}):It.Children.count(r)>1?It.Children.only(null):null}));cv.displayName="SlotClone";var fv=({children:e})=>It.createElement(It.Fragment,null,e);function WC(e){return It.isValidElement(e)&&e.type===fv}function Pk(e,t){let r={...t};for(let o in t){let a=e[o],n=t[o];/^on[A-Z]/.test(o)?r[o]=(...i)=>{n?.(...i),a?.(...i)}:o==="style"?r[o]={...a,...n}:o==="className"&&(r[o]=[a,n].filter(Boolean).join(" "))}return{...e,...r}}var Lu=_(N());var qC=["a","button","div","h2","h3","img","li","nav","ol","p","span","svg","ul"].reduce(((e,t)=>({...e,[t]:Lu.forwardRef(((r,o)=>{let{asChild:a,...n}=r,i=a?ha:t;return Lu.useEffect((()=>{window[Symbol.for("radix-ui")]=!0}),[]),Lu.createElement(i,De({},n,{ref:o}))}))})),{});var XC=_(N()),Jn=globalThis?.document?XC.useLayoutEffect:()=>{};var QC=_(Ai()),Fu=_(N());var Ak=Fu.forwardRef(((e,t)=>{var r,o;let{containerRef:a,style:n,...i}=e,s=(r=a?.current)!==null&&r!==void 0?r:globalThis==null||(o=globalThis.document)===null||o===void 0?void 0:o.body,[,l]=Fu.useState({});return Jn((()=>{l({})}),[]),s?QC.default.createPortal(Fu.createElement(qC.div,De({"data-radix-portal":""},i,{ref:t,style:s===document.body?{position:"absolute",top:0,left:0,zIndex:2147483647,...n}:void 0})),s):null}));var $C=Ak;var KC=Object.prototype.hasOwnProperty;function as(e,t){var r,o;if(e===t)return!0;if(e&&t&&(r=e.constructor)===t.constructor){if(r===Date)return e.getTime()===t.getTime();if(r===RegExp)return e.toString()===t.toString();if(r===Array){if((o=e.length)===t.length)for(;o--&&as(e[o],t[o]););return o===-1}if(!r||typeof e=="object"){o=0;for(r in e)if(KC.call(e,r)&&++o&&!KC.call(t,r)||!(r in t)||!as(e[r],t[r]))return!1;return Object.keys(t).length===o}}return e!==e&&t!==t}function gl(e,t){if(Object.is(e,t))return!0;if(typeof e!="object"||e===null||typeof t!="object"||t===null)return!1;let r=Object.keys(e);if(r.length!==Object.keys(t).length)return!1;for(let o=0;o<r.length;o++)if(!Object.prototype.hasOwnProperty.call(t,r[o])||!Object.is(e[r[o]],t[r[o]]))return!1;return!0}var kp=function(t,r,o,a){this.name=t,this.fn=r,this.args=o,this.modifiers=a};kp.prototype._test=function(t){var r=this.fn;try{ju(this.modifiers.slice(),r,this)(t)}catch{r=function(){return!1}}try{return ju(this.modifiers.slice(),r,this)(t)}catch{return!1}};kp.prototype._check=function(t){try{ju(this.modifiers.slice(),this.fn,this)(t)}catch{if(ju(this.modifiers.slice(),function(o){return o},this)(!1))return}if(!ju(this.modifiers.slice(),this.fn,this)(t))throw null};kp.prototype._testAsync=function(t){var r=this;return new Promise(function(o,a){t3(r.modifiers.slice(),r.fn,r)(t).then(function(n){n?o(t):a(null)}).catch(function(n){return a(n)})})};function e3(e,t){return t===void 0&&(t="simple"),typeof e=="object"?e[t]:e}function ju(e,t,r){if(e.length){var o=e.shift(),a=ju(e,t,r);return o.perform(a,r)}else return e3(t)}function t3(e,t,r){if(e.length){var o=e.shift(),a=t3(e,t,r);return o.performAsync(a,r)}else return function(n){return Promise.resolve(e3(t,"async")(n))}}var Rk=function(t,r,o){this.name=t,this.perform=r,this.performAsync=o},pv=(function(e){function t(r,o,a,n){for(var i=[],s=arguments.length-4;s-- >0;)i[s]=arguments[s+4];e.call(this,i),e.captureStackTrace&&e.captureStackTrace(this,t),this.rule=r,this.value=o,this.cause=a,this.target=n}return e&&(t.__proto__=e),t.prototype=Object.create(e&&e.prototype),t.prototype.constructor=t,t})(Error),Ha=function(t,r){t===void 0&&(t=[]),r===void 0&&(r=[]),this.chain=t,this.nextRuleModifiers=r};Ha.prototype._applyRule=function(t,r){var o=this;return function(){for(var a=[],n=arguments.length;n--;)a[n]=arguments[n];return o.chain.push(new kp(r,t.apply(o,a),a,o.nextRuleModifiers)),o.nextRuleModifiers=[],o}};Ha.prototype._applyModifier=function(t,r){return this.nextRuleModifiers.push(new Rk(r,t.simple,t.async)),this};Ha.prototype._clone=function(){return new Ha(this.chain.slice(),this.nextRuleModifiers.slice())};Ha.prototype.test=function(t){return this.chain.every(function(r){return r._test(t)})};Ha.prototype.testAll=function(t){var r=[];return this.chain.forEach(function(o){try{o._check(t)}catch(a){r.push(new pv(o,t,a))}}),r};Ha.prototype.check=function(t){this.chain.forEach(function(r){try{r._check(t)}catch(o){throw new pv(r,t,o)}})};Ha.prototype.testAsync=function(t){var r=this;return new Promise(function(o,a){r3(t,r.chain.slice(),o,a)})};function r3(e,t,r,o){if(t.length){var a=t.shift();a._testAsync(e).then(function(){r3(e,t,r,o)},function(n){o(new pv(a,e,n))})}else r(e)}var ZC=function(e,t){return t&&typeof e=="string"&&e.trim().length===0?!0:e==null};function Dk(e,t){return t===void 0&&(t=!1),{simple:function(r){return ZC(r,t)||e.check(r)===void 0},async:function(r){return ZC(r,t)||e.testAsync(r)}}}function gv(){return typeof Proxy<"u"?o3(new Ha):mv(new Ha)}var dm={};gv.extend=function(e){Object.assign(dm,e)};gv.clearCustomRules=function(){dm={}};function o3(e){return new Proxy(e,{get:function(r,o){if(o in r)return r[o];var a=o3(e._clone());if(o in Dp)return a._applyModifier(Dp[o],o);if(o in dm)return a._applyRule(dm[o],o);if(o in dv)return a._applyRule(dv[o],o)}})}function mv(e){var t=function(a,n){return Object.keys(a).forEach(function(i){n[i]=function(){for(var s=[],l=arguments.length;l--;)s[l]=arguments[l];var u=mv(n._clone()),c=u._applyRule(a[i],i).apply(void 0,s);return c}}),n},r=t(dv,e),o=t(dm,r);return Object.keys(Dp).forEach(function(a){Object.defineProperty(o,a,{get:function(){var n=mv(o._clone());return n._applyModifier(Dp[a],a)}})}),o}var Dp={not:{simple:function(e){return function(t){return!e(t)}},async:function(e){return function(t){return Promise.resolve(e(t)).then(function(r){return!r}).catch(function(){return!0})}}},some:{simple:function(e){return function(t){return Rp(t).some(function(r){try{return e(r)}catch{return!1}})}},async:function(e){return function(t){return Promise.all(Rp(t).map(function(r){try{return e(r).catch(function(){return!1})}catch{return!1}})).then(function(r){return r.some(Boolean)})}}},every:{simple:function(e){return function(t){return t!==!1&&Rp(t).every(e)}},async:function(e){return function(t){return Promise.all(Rp(t).map(e)).then(function(r){return r.every(Boolean)})}}},strict:{simple:function(e,t){return function(r){return JC(t)&&r&&typeof r=="object"?Object.keys(t.args[0]).length===Object.keys(r).length&&e(r):e(r)}},async:function(e,t){return function(r){return Promise.resolve(e(r)).then(function(o){return JC(t)&&r&&typeof r=="object"?Object.keys(t.args[0]).length===Object.keys(r).length&&o:o}).catch(function(){return!1})}}}};function JC(e){return e&&e.name==="schema"&&e.args.length>0&&typeof e.args[0]=="object"}function Rp(e){return typeof e=="string"?e.split(""):e}var dv={equal:function(e){return function(t){return t==e}},exact:function(e){return function(t){return t===e}},number:function(e){return e===void 0&&(e=!0),function(t){return typeof t=="number"&&(e||isFinite(t))}},integer:function(){return function(e){var t=Number.isInteger||kk;return t(e)}},numeric:function(){return function(e){return!isNaN(parseFloat(e))&&isFinite(e)}},string:function(){return Yu("string")},boolean:function(){return Yu("boolean")},undefined:function(){return Yu("undefined")},null:function(){return Yu("null")},array:function(){return Yu("array")},object:function(){return Yu("object")},instanceOf:function(e){return function(t){return t instanceof e}},pattern:function(e){return function(t){return e.test(t)}},lowercase:function(){return function(e){return typeof e=="boolean"||e===e.toLowerCase()&&e.trim()!==""}},uppercase:function(){return function(e){return e===e.toUpperCase()&&e.trim()!==""}},vowel:function(){return function(e){return/^[aeiou]+$/i.test(e)}},consonant:function(){return function(e){return/^(?=[^aeiou])([a-z]+)$/i.test(e)}},first:function(e){return function(t){return t[0]==e}},last:function(e){return function(t){return t[t.length-1]==e}},empty:function(){return function(e){return e.length===0}},length:function(e,t){return function(r){return r.length>=e&&r.length<=(t||e)}},minLength:function(e){return function(t){return t.length>=e}},maxLength:function(e){return function(t){return t.length<=e}},negative:function(){return function(e){return e<0}},positive:function(){return function(e){return e>=0}},between:function(e,t){return function(r){return r>=e&&r<=t}},range:function(e,t){return function(r){return r>=e&&r<=t}},lessThan:function(e){return function(t){return t<e}},lessThanOrEqual:function(e){return function(t){return t<=e}},greaterThan:function(e){return function(t){return t>e}},greaterThanOrEqual:function(e){return function(t){return t>=e}},even:function(){return function(e){return e%2===0}},odd:function(){return function(e){return e%2!==0}},includes:function(e){return function(t){return~t.indexOf(e)}},schema:function(e){return Tk(e)},passesAnyOf:function(){for(var e=[],t=arguments.length;t--;)e[t]=arguments[t];return function(r){return e.some(function(o){return o.test(r)})}},optional:Dk};function Yu(e){return function(t){return Array.isArray(t)&&e==="array"||t===null&&e==="null"||typeof t===e}}function kk(e){return typeof e=="number"&&isFinite(e)&&Math.floor(e)===e}function Tk(e){return{simple:function(t){var r=[];if(Object.keys(e).forEach(function(o){var a=e[o];try{a.check((t||{})[o])}catch(n){n.target=o,r.push(n)}}),r.length>0)throw r;return!0},async:function(t){var r=[],o=Object.keys(e).map(function(a){var n=e[a];return n.testAsync((t||{})[a]).catch(function(i){i.target=a,r.push(i)})});return Promise.all(o).then(function(){if(r.length>0)throw r;return!0})}}}var fo=gv;var hl=_(N(),1),Qe="colors",Xr="sizes",q="space",Mk={gap:q,gridGap:q,columnGap:q,gridColumnGap:q,rowGap:q,gridRowGap:q,inset:q,insetBlock:q,insetBlockEnd:q,insetBlockStart:q,insetInline:q,insetInlineEnd:q,insetInlineStart:q,margin:q,marginTop:q,marginRight:q,marginBottom:q,marginLeft:q,marginBlock:q,marginBlockEnd:q,marginBlockStart:q,marginInline:q,marginInlineEnd:q,marginInlineStart:q,padding:q,paddingTop:q,paddingRight:q,paddingBottom:q,paddingLeft:q,paddingBlock:q,paddingBlockEnd:q,paddingBlockStart:q,paddingInline:q,paddingInlineEnd:q,paddingInlineStart:q,top:q,right:q,bottom:q,left:q,scrollMargin:q,scrollMarginTop:q,scrollMarginRight:q,scrollMarginBottom:q,scrollMarginLeft:q,scrollMarginX:q,scrollMarginY:q,scrollMarginBlock:q,scrollMarginBlockEnd:q,scrollMarginBlockStart:q,scrollMarginInline:q,scrollMarginInlineEnd:q,scrollMarginInlineStart:q,scrollPadding:q,scrollPaddingTop:q,scrollPaddingRight:q,scrollPaddingBottom:q,scrollPaddingLeft:q,scrollPaddingX:q,scrollPaddingY:q,scrollPaddingBlock:q,scrollPaddingBlockEnd:q,scrollPaddingBlockStart:q,scrollPaddingInline:q,scrollPaddingInlineEnd:q,scrollPaddingInlineStart:q,fontSize:"fontSizes",background:Qe,backgroundColor:Qe,backgroundImage:Qe,borderImage:Qe,border:Qe,borderBlock:Qe,borderBlockEnd:Qe,borderBlockStart:Qe,borderBottom:Qe,borderBottomColor:Qe,borderColor:Qe,borderInline:Qe,borderInlineEnd:Qe,borderInlineStart:Qe,borderLeft:Qe,borderLeftColor:Qe,borderRight:Qe,borderRightColor:Qe,borderTop:Qe,borderTopColor:Qe,caretColor:Qe,color:Qe,columnRuleColor:Qe,fill:Qe,outline:Qe,outlineColor:Qe,stroke:Qe,textDecorationColor:Qe,fontFamily:"fonts",fontWeight:"fontWeights",lineHeight:"lineHeights",letterSpacing:"letterSpacings",blockSize:Xr,minBlockSize:Xr,maxBlockSize:Xr,inlineSize:Xr,minInlineSize:Xr,maxInlineSize:Xr,width:Xr,minWidth:Xr,maxWidth:Xr,height:Xr,minHeight:Xr,maxHeight:Xr,flexBasis:Xr,gridTemplateColumns:Xr,gridTemplateRows:Xr,borderWidth:"borderWidths",borderTopWidth:"borderWidths",borderRightWidth:"borderWidths",borderBottomWidth:"borderWidths",borderLeftWidth:"borderWidths",borderStyle:"borderStyles",borderTopStyle:"borderStyles",borderRightStyle:"borderStyles",borderBottomStyle:"borderStyles",borderLeftStyle:"borderStyles",borderRadius:"radii",borderTopLeftRadius:"radii",borderTopRightRadius:"radii",borderBottomRightRadius:"radii",borderBottomLeftRadius:"radii",boxShadow:"shadows",textShadow:"shadows",transition:"transitions",zIndex:"zIndices"},Ok=(e,t)=>typeof t=="function"?{"()":Function.prototype.toString.call(t)}:t,Xu=()=>{let e=Object.create(null);return(t,r,...o)=>{let a=(n=>JSON.stringify(n,Ok))(t);return a in e?e[a]:e[a]=r(t,...o)}},vl=Symbol.for("sxs.internal"),bv=(e,t)=>Object.defineProperties(e,Object.getOwnPropertyDescriptors(t)),a3=e=>{for(let t in e)return!0;return!1},{hasOwnProperty:zk}=Object.prototype,vv=e=>e.includes("-")?e:e.replace(/[A-Z]/g,(t=>"-"+t.toLowerCase())),Bk=/\s+(?![^()]*\))/,Wu=e=>t=>e(...typeof t=="string"?String(t).split(Bk):[t]),n3={appearance:e=>({WebkitAppearance:e,appearance:e}),backfaceVisibility:e=>({WebkitBackfaceVisibility:e,backfaceVisibility:e}),backdropFilter:e=>({WebkitBackdropFilter:e,backdropFilter:e}),backgroundClip:e=>({WebkitBackgroundClip:e,backgroundClip:e}),boxDecorationBreak:e=>({WebkitBoxDecorationBreak:e,boxDecorationBreak:e}),clipPath:e=>({WebkitClipPath:e,clipPath:e}),content:e=>({content:e.includes('"')||e.includes("'")||/^([A-Za-z]+\([^]*|[^]*-quote|inherit|initial|none|normal|revert|unset)$/.test(e)?e:`"${e}"`}),hyphens:e=>({WebkitHyphens:e,hyphens:e}),maskImage:e=>({WebkitMaskImage:e,maskImage:e}),maskSize:e=>({WebkitMaskSize:e,maskSize:e}),tabSize:e=>({MozTabSize:e,tabSize:e}),textSizeAdjust:e=>({WebkitTextSizeAdjust:e,textSizeAdjust:e}),userSelect:e=>({WebkitUserSelect:e,userSelect:e}),marginBlock:Wu(((e,t)=>({marginBlockStart:e,marginBlockEnd:t||e}))),marginInline:Wu(((e,t)=>({marginInlineStart:e,marginInlineEnd:t||e}))),maxSize:Wu(((e,t)=>({maxBlockSize:e,maxInlineSize:t||e}))),minSize:Wu(((e,t)=>({minBlockSize:e,minInlineSize:t||e}))),paddingBlock:Wu(((e,t)=>({paddingBlockStart:e,paddingBlockEnd:t||e}))),paddingInline:Wu(((e,t)=>({paddingInlineStart:e,paddingInlineEnd:t||e})))},hv=/([\d.]+)([^]*)/,Uk=(e,t)=>e.length?e.reduce(((r,o)=>(r.push(...t.map((a=>a.includes("&")?a.replace(/&/g,/[ +>|~]/.test(o)&&/&.*&/.test(a)?`:is(${o})`:o):o+" "+a))),r)),[]):t,Vk=(e,t)=>e in Nk&&typeof t=="string"?t.replace(/^((?:[^]*[^\w-])?)(fit-content|stretch)((?:[^\w-][^]*)?)$/,((r,o,a,n)=>o+(a==="stretch"?`-moz-available${n};${vv(e)}:${o}-webkit-fill-available`:`-moz-fit-content${n};${vv(e)}:${o}fit-content`)+n)):String(t),Nk={blockSize:1,height:1,inlineSize:1,maxBlockSize:1,maxHeight:1,maxInlineSize:1,maxWidth:1,minBlockSize:1,minHeight:1,minInlineSize:1,minWidth:1,width:1},ei=e=>e?e+"-":"",c3=(e,t,r)=>e.replace(/([+-])?((?:\d+(?:\.\d*)?|\.\d+)(?:[Ee][+-]?\d+)?)?(\$|--)([$\w-]+)/g,((o,a,n,i,s)=>i=="$"==!!n?o:(a||i=="--"?"calc(":"")+"var(--"+(i==="$"?ei(t)+(s.includes("$")?"":ei(r))+s.replace(/\$/g,"-"):s)+")"+(a||i=="--"?"*"+(a||"")+(n||"1")+")":""))),Ik=/\s*,\s*(?![^()]*\))/,Hk=Object.prototype.toString,qu=(e,t,r,o,a)=>{let n,i,s,l=(u,c,m)=>{let f,g,b=v=>{for(f in v){let p=f.charCodeAt(0)===64,y=p&&Array.isArray(v[f])?v[f]:[v[f]];for(g of y){let S=/[A-Z]/.test(d=f)?d:d.replace(/-[^]/g,(P=>P[1].toUpperCase())),A=typeof g=="object"&&g&&g.toString===Hk&&(!o.utils[S]||!c.length);if(S in o.utils&&!A){let P=o.utils[S];if(P!==i){i=P,b(P(g)),i=null;continue}}else if(S in n3){let P=n3[S];if(P!==s){s=P,b(P(g)),s=null;continue}}if(p&&(x=f.slice(1)in o.media?"@media "+o.media[f.slice(1)]:f,f=x.replace(/\(\s*([\w-]+)\s*(=|<|<=|>|>=)\s*([\w-]+)\s*(?:(<|<=|>|>=)\s*([\w-]+)\s*)?\)/g,((P,C,k,O,D,z)=>{let V=hv.test(C),L=.0625*(V?-1:1),[j,W]=V?[O,C]:[C,O];return"("+(k[0]==="="?"":k[0]===">"===V?"max-":"min-")+j+":"+(k[0]!=="="&&k.length===1?W.replace(hv,((ne,we,Ne)=>Number(we)+L*(k===">"?1:-1)+Ne)):W)+(D?") and ("+(D[0]===">"?"min-":"max-")+j+":"+(D.length===1?z.replace(hv,((ne,we,Ne)=>Number(we)+L*(D===">"?-1:1)+Ne)):z):"")+")"}))),A){let P=p?m.concat(f):[...m],C=p?[...c]:Uk(c,f.split(Ik));n!==void 0&&a(i3(...n)),n=void 0,l(g,C,P)}else n===void 0&&(n=[[],c,m]),f=p||f.charCodeAt(0)!==36?f:`--${ei(o.prefix)}${f.slice(1).replace(/\$/g,"-")}`,g=A?g:typeof g=="number"?g&&S in Gk?String(g)+"px":String(g):c3(Vk(S,g??""),o.prefix,o.themeMap[S]),n[0].push(`${p?`${f} `:`${vv(f)}:`}${g}`)}}var x,d};b(u),n!==void 0&&a(i3(...n)),n=void 0};l(e,t,r)},i3=(e,t,r)=>`${r.map((o=>`${o}{`)).join("")}${t.length?`${t.join(",")}{`:""}${e.join(";")}${t.length?"}":""}${Array(r.length?r.length+1:0).join("}")}`,Gk={animationDelay:1,animationDuration:1,backgroundSize:1,blockSize:1,border:1,borderBlock:1,borderBlockEnd:1,borderBlockEndWidth:1,borderBlockStart:1,borderBlockStartWidth:1,borderBlockWidth:1,borderBottom:1,borderBottomLeftRadius:1,borderBottomRightRadius:1,borderBottomWidth:1,borderEndEndRadius:1,borderEndStartRadius:1,borderInlineEnd:1,borderInlineEndWidth:1,borderInlineStart:1,borderInlineStartWidth:1,borderInlineWidth:1,borderLeft:1,borderLeftWidth:1,borderRadius:1,borderRight:1,borderRightWidth:1,borderSpacing:1,borderStartEndRadius:1,borderStartStartRadius:1,borderTop:1,borderTopLeftRadius:1,borderTopRightRadius:1,borderTopWidth:1,borderWidth:1,bottom:1,columnGap:1,columnRule:1,columnRuleWidth:1,columnWidth:1,containIntrinsicSize:1,flexBasis:1,fontSize:1,gap:1,gridAutoColumns:1,gridAutoRows:1,gridTemplateColumns:1,gridTemplateRows:1,height:1,inlineSize:1,inset:1,insetBlock:1,insetBlockEnd:1,insetBlockStart:1,insetInline:1,insetInlineEnd:1,insetInlineStart:1,left:1,letterSpacing:1,margin:1,marginBlock:1,marginBlockEnd:1,marginBlockStart:1,marginBottom:1,marginInline:1,marginInlineEnd:1,marginInlineStart:1,marginLeft:1,marginRight:1,marginTop:1,maxBlockSize:1,maxHeight:1,maxInlineSize:1,maxWidth:1,minBlockSize:1,minHeight:1,minInlineSize:1,minWidth:1,offsetDistance:1,offsetRotate:1,outline:1,outlineOffset:1,outlineWidth:1,overflowClipMargin:1,padding:1,paddingBlock:1,paddingBlockEnd:1,paddingBlockStart:1,paddingBottom:1,paddingInline:1,paddingInlineEnd:1,paddingInlineStart:1,paddingLeft:1,paddingRight:1,paddingTop:1,perspective:1,right:1,rowGap:1,scrollMargin:1,scrollMarginBlock:1,scrollMarginBlockEnd:1,scrollMarginBlockStart:1,scrollMarginBottom:1,scrollMarginInline:1,scrollMarginInlineEnd:1,scrollMarginInlineStart:1,scrollMarginLeft:1,scrollMarginRight:1,scrollMarginTop:1,scrollPadding:1,scrollPaddingBlock:1,scrollPaddingBlockEnd:1,scrollPaddingBlockStart:1,scrollPaddingBottom:1,scrollPaddingInline:1,scrollPaddingInlineEnd:1,scrollPaddingInlineStart:1,scrollPaddingLeft:1,scrollPaddingRight:1,scrollPaddingTop:1,shapeMargin:1,textDecoration:1,textDecorationThickness:1,textIndent:1,textUnderlineOffset:1,top:1,transitionDelay:1,transitionDuration:1,verticalAlign:1,width:1,wordSpacing:1},s3=e=>String.fromCharCode(e+(e>25?39:97)),bl=e=>(t=>{let r,o="";for(r=Math.abs(t);r>52;r=r/52|0)o=s3(r%52)+o;return s3(r%52)+o})(((t,r)=>{let o=r.length;for(;o;)t=33*t^r.charCodeAt(--o);return t})(5381,JSON.stringify(e))>>>0),gm=["themed","global","styled","onevar","resonevar","allvar","inline"],Lk=e=>{if(e.href&&!e.href.startsWith(location.origin))return!1;try{return!!e.cssRules}catch{return!1}},Fk=e=>{let t,r=()=>{let{cssRules:a}=t.sheet;return[].map.call(a,((n,i)=>{let{cssText:s}=n,l="";if(s.startsWith("--sxs"))return"";if(a[i-1]&&(l=a[i-1].cssText).startsWith("--sxs")){if(!n.cssRules.length)return"";for(let u in t.rules)if(t.rules[u].group===n)return`--sxs{--sxs:${[...t.rules[u].cache].join(" ")}}${s}`;return n.cssRules.length?`${l}${s}`:""}return s})).join("")},o=()=>{if(t){let{rules:s,sheet:l}=t;if(!l.deleteRule){for(;Object(Object(l.cssRules)[0]).type===3;)l.cssRules.splice(0,1);l.cssRules=[]}for(let u in s)delete s[u]}let a=Object(e).styleSheets||[];for(let s of a)if(Lk(s)){for(let l=0,u=s.cssRules;u[l];++l){let c=Object(u[l]);if(c.type!==1)continue;let m=Object(u[l+1]);if(m.type!==4)continue;++l;let{cssText:f}=c;if(!f.startsWith("--sxs"))continue;let g=f.slice(14,-3).trim().split(/\s+/),b=gm[g[0]];b&&(t||(t={sheet:s,reset:o,rules:{},toString:r}),t.rules[b]={group:m,index:l,cache:new Set(g)})}if(t)break}if(!t){let s=(l,u)=>({type:u,cssRules:[],insertRule(c,m){this.cssRules.splice(m,0,s(c,{import:3,undefined:1}[(c.toLowerCase().match(/^@([a-z]+)/)||[])[1]]||4))},get cssText(){return l==="@media{}"?`@media{${[].map.call(this.cssRules,(c=>c.cssText)).join("")}}`:l}});t={sheet:e?(e.head||e).appendChild(document.createElement("style")).sheet:s("","text/css"),rules:{},reset:o,toString:r}}let{sheet:n,rules:i}=t;for(let s=gm.length-1;s>=0;--s){let l=gm[s];if(!i[l]){let u=gm[s+1],c=i[u]?i[u].index:n.cssRules.length;n.insertRule("@media{}",c),n.insertRule(`--sxs{--sxs:${s}}`,c),i[l]={group:n.cssRules[c+1],index:c,cache:new Set([s])}}Yk(i[l])}};return o(),t},Yk=e=>{let t=e.group,r=t.cssRules.length;e.apply=o=>{try{t.insertRule(o,r),++r}catch{}}},pm=Symbol(),jk=Xu(),l3=(e,t)=>jk(e,(()=>(...r)=>{let o={type:null,composers:new Set};for(let a of r)if(a!=null)if(a[vl]){o.type==null&&(o.type=a[vl].type);for(let n of a[vl].composers)o.composers.add(n)}else a.constructor!==Object||a.$$typeof?o.type==null&&(o.type=a):o.composers.add(Wk(a,e));return o.type==null&&(o.type="span"),o.composers.size||o.composers.add(["PJLV",{},[],[],{},[]]),qk(e,o,t)})),Wk=({variants:e,compoundVariants:t,defaultVariants:r,...o},a)=>{let n=`${ei(a.prefix)}c-${bl(o)}`,i=[],s=[],l=Object.create(null),u=[];for(let f in r)l[f]=String(r[f]);if(typeof e=="object"&&e)for(let f in e){c=l,m=f,zk.call(c,m)||(l[f]="undefined");let g=e[f];for(let b in g){let v={[f]:String(b)};String(b)==="undefined"&&u.push(f);let x=g[b],d=[v,x,!a3(x)];i.push(d)}}var c,m;if(typeof t=="object"&&t)for(let f of t){let{css:g,...b}=f;g=typeof g=="object"&&g||{};for(let x in b)b[x]=String(b[x]);let v=[b,g,!a3(g)];s.push(v)}return[n,o,i,s,l,u]},qk=(e,t,r)=>{let[o,a,n,i]=Xk(t.composers),s=typeof t.type=="function"||t.type.$$typeof?(m=>{function f(){for(let g=0;g<f[pm].length;g++){let[b,v]=f[pm][g];m.rules[b].apply(v)}return f[pm]=[],null}return f[pm]=[],f.rules={},gm.forEach((g=>f.rules[g]={apply:b=>f[pm].push([g,b])})),f})(r):null,l=(s||r).rules,u=`.${o}${a.length>1?`:where(.${a.slice(1).join(".")})`:""}`,c=m=>{m=typeof m=="object"&&m||Qk;let{css:f,...g}=m,b={};for(let d in n)if(delete g[d],d in m){let p=m[d];typeof p=="object"&&p?b[d]={"@initial":n[d],...p}:(p=String(p),b[d]=p!=="undefined"||i.has(d)?p:n[d])}else b[d]=n[d];let v=new Set([...a]);for(let[d,p,y,S]of t.composers){r.rules.styled.cache.has(d)||(r.rules.styled.cache.add(d),qu(p,[`.${d}`],[],e,(C=>{l.styled.apply(C)})));let A=u3(y,b,e.media),P=u3(S,b,e.media,!0);for(let C of A)if(C!==void 0)for(let[k,O,D]of C){let z=`${d}-${bl(O)}-${k}`;v.add(z);let V=(D?r.rules.resonevar:r.rules.onevar).cache,L=D?l.resonevar:l.onevar;V.has(z)||(V.add(z),qu(O,[`.${z}`],[],e,(j=>{L.apply(j)})))}for(let C of P)if(C!==void 0)for(let[k,O]of C){let D=`${d}-${bl(O)}-${k}`;v.add(D),r.rules.allvar.cache.has(D)||(r.rules.allvar.cache.add(D),qu(O,[`.${D}`],[],e,(z=>{l.allvar.apply(z)})))}}if(typeof f=="object"&&f){let d=`${o}-i${bl(f)}-css`;v.add(d),r.rules.inline.cache.has(d)||(r.rules.inline.cache.add(d),qu(f,[`.${d}`],[],e,(p=>{l.inline.apply(p)})))}for(let d of String(m.className||"").trim().split(/\s+/))d&&v.add(d);let x=g.className=[...v].join(" ");return{type:t.type,className:x,selector:u,props:g,toString:()=>x,deferredInjector:s}};return bv(c,{className:o,selector:u,[vl]:t,toString:()=>(r.rules.styled.cache.has(o)||c(),o)})},Xk=e=>{let t="",r=[],o={},a=[];for(let[n,,,,i,s]of e){t===""&&(t=n),r.push(n),a.push(...s);for(let l in i){let u=i[l];(o[l]===void 0||u!=="undefined"||s.includes(u))&&(o[l]=u)}}return[t,r,o,new Set(a)]},u3=(e,t,r,o)=>{let a=[];e:for(let[n,i,s]of e){if(s)continue;let l,u=0,c=!1;for(l in n){let m=n[l],f=t[l];if(f!==m){if(typeof f!="object"||!f)continue e;{let g,b,v=0;for(let x in f){if(m===String(f[x])){if(x!=="@initial"){let d=x.slice(1);(b=b||[]).push(d in r?r[d]:x.replace(/^@media ?/,"")),c=!0}u+=v,g=!0}++v}if(b&&b.length&&(i={["@media "+b.join(", ")]:i}),!g)continue e}}}(a[u]=a[u]||[]).push([o?"cv":`${l}-${n[l]}`,i,c])}return a},Qk={},$k=Xu(),Kk=(e,t)=>$k(e,(()=>(...r)=>{let o=()=>{for(let a of r){a=typeof a=="object"&&a||{};let n=bl(a);if(!t.rules.global.cache.has(n)){if(t.rules.global.cache.add(n),"@import"in a){let i=[].indexOf.call(t.sheet.cssRules,t.rules.themed.group)-1;for(let s of[].concat(a["@import"]))s=s.includes('"')||s.includes("'")?s:`"${s}"`,t.sheet.insertRule(`@import ${s};`,i++);delete a["@import"]}qu(a,[],[],e,(i=>{t.rules.global.apply(i)}))}}return""};return bv(o,{toString:o})})),Zk=Xu(),Jk=(e,t)=>Zk(e,(()=>r=>{let o=`${ei(e.prefix)}k-${bl(r)}`,a=()=>{if(!t.rules.global.cache.has(o)){t.rules.global.cache.add(o);let n=[];qu(r,[],[],e,(s=>n.push(s)));let i=`@keyframes ${o}{${n.join("")}}`;t.rules.global.apply(i)}return o};return bv(a,{get name(){return a()},toString:a})})),eT=class{constructor(e,t,r,o){this.token=e==null?"":String(e),this.value=t==null?"":String(t),this.scale=r==null?"":String(r),this.prefix=o==null?"":String(o)}get computedValue(){return"var("+this.variable+")"}get variable(){return"--"+ei(this.prefix)+ei(this.scale)+this.token}toString(){return this.computedValue}},tT=Xu(),rT=(e,t)=>tT(e,(()=>(r,o)=>{o=typeof r=="object"&&r||Object(o);let a=`.${r=(r=typeof r=="string"?r:"")||`${ei(e.prefix)}t-${bl(o)}`}`,n={},i=[];for(let l in o){n[l]={};for(let u in o[l]){let c=`--${ei(e.prefix)}${l}-${u}`,m=c3(String(o[l][u]),e.prefix,l);n[l][u]=new eT(u,m,l,e.prefix),i.push(`${c}:${m}`)}}let s=()=>{if(i.length&&!t.rules.themed.cache.has(r)){t.rules.themed.cache.add(r);let l=`${o===e.theme?":root,":""}.${r}{${i.join(";")}}`;t.rules.themed.apply(l)}return r};return{...n,get className(){return s()},selector:a,toString:s}})),oT=Xu();var aT=Xu(),f3=e=>{let t=(r=>{let o=!1,a=oT(r,(n=>{o=!0;let i="prefix"in(n=typeof n=="object"&&n||{})?String(n.prefix):"",s=typeof n.media=="object"&&n.media||{},l=typeof n.root=="object"?n.root||null:globalThis.document||null,u=typeof n.theme=="object"&&n.theme||{},c={prefix:i,media:s,theme:u,themeMap:typeof n.themeMap=="object"&&n.themeMap||{...Mk},utils:typeof n.utils=="object"&&n.utils||{}},m=Fk(l),f={css:l3(c,m),globalCss:Kk(c,m),keyframes:Jk(c,m),createTheme:rT(c,m),reset(){m.reset(),f.theme.toString()},theme:{},sheet:m,config:c,prefix:i,getCssText:m.toString,toString:m.toString};return String(f.theme=f.createTheme(u)),f}));return o||a.reset(),a})(e);return t.styled=(({config:r,sheet:o})=>aT(r,(()=>{let a=l3(r,o);return(...n)=>{let i=a(...n),s=i[vl].type,l=hl.default.forwardRef(((u,c)=>{let m=u&&u.as||s,{props:f,deferredInjector:g}=i(u);return delete f.as,f.ref=c,g?hl.default.createElement(hl.default.Fragment,null,hl.default.createElement(m,f),hl.default.createElement(g,null)):hl.default.createElement(m,f)}));return l.className=i.className,l.displayName=`Styled.${s.displayName||s.name||s}`,l.selector=i.selector,l.toString=()=>i.selector,l[vl]=i[vl],l}})))(t),t};function nT(e,t,r){return Math.max(t,Math.min(e,r))}var Cr={toVector(e,t){return e===void 0&&(e=t),Array.isArray(e)?e:[e,e]},add(e,t){return[e[0]+t[0],e[1]+t[1]]},sub(e,t){return[e[0]-t[0],e[1]-t[1]]},addTo(e,t){e[0]+=t[0],e[1]+=t[1]},subTo(e,t){e[0]-=t[0],e[1]-=t[1]}};function m3(e,t,r){return t===0||Math.abs(t)===1/0?Math.pow(e,r*5):e*t*r/(t+r*e)}function d3(e,t,r,o=.15){return o===0?nT(e,t,r):e<t?-m3(t-e,r-t,o)+t:e>r?+m3(e-r,r-t,o)+r:e}function p3(e,[t,r],[o,a]){let[[n,i],[s,l]]=e;return[d3(t,n,i,o),d3(r,s,l,a)]}function iT(e,t){if(typeof e!="object"||e===null)return e;var r=e[Symbol.toPrimitive];if(r!==void 0){var o=r.call(e,t||"default");if(typeof o!="object")return o;throw new TypeError("@@toPrimitive must return a primitive value.")}return(t==="string"?String:Number)(e)}function sT(e){var t=iT(e,"string");return typeof t=="symbol"?t:String(t)}function Qr(e,t,r){return t=sT(t),t in e?Object.defineProperty(e,t,{value:r,enumerable:!0,configurable:!0,writable:!0}):e[t]=r,e}function g3(e,t){var r=Object.keys(e);if(Object.getOwnPropertySymbols){var o=Object.getOwnPropertySymbols(e);t&&(o=o.filter(function(a){return Object.getOwnPropertyDescriptor(e,a).enumerable})),r.push.apply(r,o)}return r}function dt(e){for(var t=1;t<arguments.length;t++){var r=arguments[t]!=null?arguments[t]:{};t%2?g3(Object(r),!0).forEach(function(o){Qr(e,o,r[o])}):Object.getOwnPropertyDescriptors?Object.defineProperties(e,Object.getOwnPropertyDescriptors(r)):g3(Object(r)).forEach(function(o){Object.defineProperty(e,o,Object.getOwnPropertyDescriptor(r,o))})}return e}var _3={pointer:{start:"down",change:"move",end:"up"},mouse:{start:"down",change:"move",end:"up"},touch:{start:"start",change:"move",end:"end"},gesture:{start:"start",change:"change",end:"end"}};function h3(e){return e?e[0].toUpperCase()+e.slice(1):""}var lT=["enter","leave"];function uT(e=!1,t){return e&&!lT.includes(t)}function w3(e,t="",r=!1){let o=_3[e],a=o&&o[t]||t;return"on"+h3(e)+h3(a)+(uT(r,a)?"Capture":"")}var cT=["gotpointercapture","lostpointercapture"];function C3(e){let t=e.substring(2).toLowerCase(),r=!!~t.indexOf("passive");r&&(t=t.replace("passive",""));let o=cT.includes(t)?"capturecapture":"capture",a=!!~t.indexOf(o);return a&&(t=t.replace("capture","")),{device:t,capture:a,passive:r}}function P3(e,t=""){let r=_3[e],o=r&&r[t]||t;return e+o}function hm(e){return"touches"in e}function A3(e){return hm(e)?"touch":"pointerType"in e?e.pointerType:"mouse"}function fT(e){return Array.from(e.touches).filter(t=>{var r,o;return t.target===e.currentTarget||((r=e.currentTarget)===null||r===void 0||(o=r.contains)===null||o===void 0?void 0:o.call(r,t.target))})}function mT(e){return e.type==="touchend"||e.type==="touchcancel"?e.changedTouches:e.targetTouches}function E3(e){return hm(e)?mT(e)[0]:e}function R3(e){return fT(e).map(t=>t.identifier)}function yv(e){let t=E3(e);return hm(e)?t.identifier:t.pointerId}function v3(e){let t=E3(e);return[t.clientX,t.clientY]}function dT(e){let t={};if("buttons"in e&&(t.buttons=e.buttons),"shiftKey"in e){let{shiftKey:r,altKey:o,metaKey:a,ctrlKey:n}=e;Object.assign(t,{shiftKey:r,altKey:o,metaKey:a,ctrlKey:n})}return t}function Tp(e,...t){return typeof e=="function"?e(...t):e}function pT(){}function D3(...e){return e.length===0?pT:e.length===1?e[0]:function(){let t;for(let r of e)t=r.apply(this,arguments)||t;return t}}function b3(e,t){return Object.assign({},t,e||{})}var gT=32,xv=class{constructor(t,r,o){this.ctrl=t,this.args=r,this.key=o,this.state||(this.state={},this.computeValues([0,0]),this.computeInitial(),this.init&&this.init(),this.reset())}get state(){return this.ctrl.state[this.key]}set state(t){this.ctrl.state[this.key]=t}get shared(){return this.ctrl.state.shared}get eventStore(){return this.ctrl.gestureEventStores[this.key]}get timeoutStore(){return this.ctrl.gestureTimeoutStores[this.key]}get config(){return this.ctrl.config[this.key]}get sharedConfig(){return this.ctrl.config.shared}get handler(){return this.ctrl.handlers[this.key]}reset(){let{state:t,shared:r,ingKey:o,args:a}=this;r[o]=t._active=t.active=t._blocked=t._force=!1,t._step=[!1,!1],t.intentional=!1,t._movement=[0,0],t._distance=[0,0],t._direction=[0,0],t._delta=[0,0],t._bounds=[[-1/0,1/0],[-1/0,1/0]],t.args=a,t.axis=void 0,t.memo=void 0,t.elapsedTime=t.timeDelta=0,t.direction=[0,0],t.distance=[0,0],t.overflow=[0,0],t._movementBound=[!1,!1],t.velocity=[0,0],t.movement=[0,0],t.delta=[0,0],t.timeStamp=0}start(t){let r=this.state,o=this.config;r._active||(this.reset(),this.computeInitial(),r._active=!0,r.target=t.target,r.currentTarget=t.currentTarget,r.lastOffset=o.from?Tp(o.from,r):r.offset,r.offset=r.lastOffset,r.startTime=r.timeStamp=t.timeStamp)}computeValues(t){let r=this.state;r._values=t,r.values=this.config.transform(t)}computeInitial(){let t=this.state;t._initial=t._values,t.initial=t.values}compute(t){let{state:r,config:o,shared:a}=this;r.args=this.args;let n=0;if(t&&(r.event=t,o.preventDefault&&t.cancelable&&r.event.preventDefault(),r.type=t.type,a.touches=this.ctrl.pointerIds.size||this.ctrl.touchIds.size,a.locked=!!document.pointerLockElement,Object.assign(a,dT(t)),a.down=a.pressed=a.buttons%2===1||a.touches>0,n=t.timeStamp-r.timeStamp,r.timeStamp=t.timeStamp,r.elapsedTime=r.timeStamp-r.startTime),r._active){let P=r._delta.map(Math.abs);Cr.addTo(r._distance,P)}this.axisIntent&&this.axisIntent(t);let[i,s]=r._movement,[l,u]=o.threshold,{_step:c,values:m}=r;if(o.hasCustomTransform?(c[0]===!1&&(c[0]=Math.abs(i)>=l&&m[0]),c[1]===!1&&(c[1]=Math.abs(s)>=u&&m[1])):(c[0]===!1&&(c[0]=Math.abs(i)>=l&&Math.sign(i)*l),c[1]===!1&&(c[1]=Math.abs(s)>=u&&Math.sign(s)*u)),r.intentional=c[0]!==!1||c[1]!==!1,!r.intentional)return;let f=[0,0];if(o.hasCustomTransform){let[P,C]=m;f[0]=c[0]!==!1?P-c[0]:0,f[1]=c[1]!==!1?C-c[1]:0}else f[0]=c[0]!==!1?i-c[0]:0,f[1]=c[1]!==!1?s-c[1]:0;this.restrictToAxis&&!r._blocked&&this.restrictToAxis(f);let g=r.offset,b=r._active&&!r._blocked||r.active;b&&(r.first=r._active&&!r.active,r.last=!r._active&&r.active,r.active=a[this.ingKey]=r._active,t&&(r.first&&("bounds"in o&&(r._bounds=Tp(o.bounds,r)),this.setup&&this.setup()),r.movement=f,this.computeOffset()));let[v,x]=r.offset,[[d,p],[y,S]]=r._bounds;r.overflow=[v<d?-1:v>p?1:0,x<y?-1:x>S?1:0],r._movementBound[0]=r.overflow[0]?r._movementBound[0]===!1?r._movement[0]:r._movementBound[0]:!1,r._movementBound[1]=r.overflow[1]?r._movementBound[1]===!1?r._movement[1]:r._movementBound[1]:!1;let A=r._active?o.rubberband||[0,0]:[0,0];if(r.offset=p3(r._bounds,r.offset,A),r.delta=Cr.sub(r.offset,g),this.computeMovement(),b&&(!r.last||n>gT)){r.delta=Cr.sub(r.offset,g);let P=r.delta.map(Math.abs);Cr.addTo(r.distance,P),r.direction=r.delta.map(Math.sign),r._direction=r._delta.map(Math.sign),!r.first&&n>0&&(r.velocity=[P[0]/n,P[1]/n],r.timeDelta=n)}}emit(){let t=this.state,r=this.shared,o=this.config;if(t._active||this.clean(),(t._blocked||!t.intentional)&&!t._force&&!o.triggerAllEvents)return;let a=this.handler(dt(dt(dt({},r),t),{},{[this.aliasKey]:t.values}));a!==void 0&&(t.memo=a)}clean(){this.eventStore.clean(),this.timeoutStore.clean()}};function hT([e,t],r){let o=Math.abs(e),a=Math.abs(t);if(o>a&&o>r)return"x";if(a>o&&a>r)return"y"}var Sv=class extends xv{constructor(...t){super(...t),Qr(this,"aliasKey","xy")}reset(){super.reset(),this.state.axis=void 0}init(){this.state.offset=[0,0],this.state.lastOffset=[0,0]}computeOffset(){this.state.offset=Cr.add(this.state.lastOffset,this.state.movement)}computeMovement(){this.state.movement=Cr.sub(this.state.offset,this.state.lastOffset)}axisIntent(t){let r=this.state,o=this.config;if(!r.axis&&t){let a=typeof o.axisThreshold=="object"?o.axisThreshold[A3(t)]:o.axisThreshold;r.axis=hT(r._movement,a)}r._blocked=(o.lockDirection||!!o.axis)&&!r.axis||!!o.axis&&o.axis!==r.axis}restrictToAxis(t){if(this.config.axis||this.config.lockDirection)switch(this.state.axis){case"x":t[1]=0;break;case"y":t[0]=0;break}}},vT=e=>e,y3=.15,k3={enabled(e=!0){return e},eventOptions(e,t,r){return dt(dt({},r.shared.eventOptions),e)},preventDefault(e=!1){return e},triggerAllEvents(e=!1){return e},rubberband(e=0){switch(e){case!0:return[y3,y3];case!1:return[0,0];default:return Cr.toVector(e)}},from(e){if(typeof e=="function")return e;if(e!=null)return Cr.toVector(e)},transform(e,t,r){let o=e||r.shared.transform;return this.hasCustomTransform=!!o,o||vT},threshold(e){return Cr.toVector(e,0)}},bT=0,vm=dt(dt({},k3),{},{axis(e,t,{axis:r}){if(this.lockDirection=r==="lock",!this.lockDirection)return r},axisThreshold(e=bT){return e},bounds(e={}){if(typeof e=="function")return n=>vm.bounds(e(n));if("current"in e)return()=>e.current;if(typeof HTMLElement=="function"&&e instanceof HTMLElement)return e;let{left:t=-1/0,right:r=1/0,top:o=-1/0,bottom:a=1/0}=e;return[[t,r],[o,a]]}}),x3={ArrowRight:(e,t=1)=>[e*t,0],ArrowLeft:(e,t=1)=>[-1*e*t,0],ArrowUp:(e,t=1)=>[0,-1*e*t],ArrowDown:(e,t=1)=>[0,e*t]},_v=class extends Sv{constructor(...t){super(...t),Qr(this,"ingKey","dragging")}reset(){super.reset();let t=this.state;t._pointerId=void 0,t._pointerActive=!1,t._keyboardActive=!1,t._preventScroll=!1,t._delayed=!1,t.swipe=[0,0],t.tap=!1,t.canceled=!1,t.cancel=this.cancel.bind(this)}setup(){let t=this.state;if(t._bounds instanceof HTMLElement){let r=t._bounds.getBoundingClientRect(),o=t.currentTarget.getBoundingClientRect(),a={left:r.left-o.left+t.offset[0],right:r.right-o.right+t.offset[0],top:r.top-o.top+t.offset[1],bottom:r.bottom-o.bottom+t.offset[1]};t._bounds=vm.bounds(a)}}cancel(){let t=this.state;t.canceled||(t.canceled=!0,t._active=!1,setTimeout(()=>{this.compute(),this.emit()},0))}setActive(){this.state._active=this.state._pointerActive||this.state._keyboardActive}clean(){this.pointerClean(),this.state._pointerActive=!1,this.state._keyboardActive=!1,super.clean()}pointerDown(t){let r=this.config,o=this.state;if(t.buttons!=null&&(Array.isArray(r.pointerButtons)?!r.pointerButtons.includes(t.buttons):r.pointerButtons!==-1&&r.pointerButtons!==t.buttons))return;let a=this.ctrl.setEventIds(t);r.pointerCapture&&t.target.setPointerCapture(t.pointerId),!(a&&a.size>1&&o._pointerActive)&&(this.start(t),this.setupPointer(t),o._pointerId=yv(t),o._pointerActive=!0,this.computeValues(v3(t)),this.computeInitial(),r.preventScrollAxis&&A3(t)!=="mouse"?(o._active=!1,this.setupScrollPrevention(t)):r.delay>0?(this.setupDelayTrigger(t),r.triggerAllEvents&&(this.compute(t),this.emit())):this.startPointerDrag(t))}startPointerDrag(t){let r=this.state;r._active=!0,r._preventScroll=!0,r._delayed=!1,this.compute(t),this.emit()}pointerMove(t){let r=this.state,o=this.config;if(!r._pointerActive)return;let a=yv(t);if(r._pointerId!==void 0&&a!==r._pointerId)return;let n=v3(t);if(document.pointerLockElement===t.target?r._delta=[t.movementX,t.movementY]:(r._delta=Cr.sub(n,r._values),this.computeValues(n)),Cr.addTo(r._movement,r._delta),this.compute(t),r._delayed&&r.intentional){this.timeoutStore.remove("dragDelay"),r.active=!1,this.startPointerDrag(t);return}if(o.preventScrollAxis&&!r._preventScroll)if(r.axis)if(r.axis===o.preventScrollAxis||o.preventScrollAxis==="xy"){r._active=!1,this.clean();return}else{this.timeoutStore.remove("startPointerDrag"),this.startPointerDrag(t);return}else return;this.emit()}pointerUp(t){this.ctrl.setEventIds(t);try{this.config.pointerCapture&&t.target.hasPointerCapture(t.pointerId)&&t.target.releasePointerCapture(t.pointerId)}catch{}let r=this.state,o=this.config;if(!r._active||!r._pointerActive)return;let a=yv(t);if(r._pointerId!==void 0&&a!==r._pointerId)return;this.state._pointerActive=!1,this.setActive(),this.compute(t);let[n,i]=r._distance;if(r.tap=n<=o.tapsThreshold&&i<=o.tapsThreshold,r.tap&&o.filterTaps)r._force=!0;else{let[s,l]=r._delta,[u,c]=r._movement,[m,f]=o.swipe.velocity,[g,b]=o.swipe.distance,v=o.swipe.duration;if(r.elapsedTime<v){let x=Math.abs(s/r.timeDelta),d=Math.abs(l/r.timeDelta);x>m&&Math.abs(u)>g&&(r.swipe[0]=Math.sign(s)),d>f&&Math.abs(c)>b&&(r.swipe[1]=Math.sign(l))}}this.emit()}pointerClick(t){!this.state.tap&&t.detail>0&&(t.preventDefault(),t.stopPropagation())}setupPointer(t){let r=this.config,o=r.device;r.pointerLock&&t.currentTarget.requestPointerLock(),r.pointerCapture||(this.eventStore.add(this.sharedConfig.window,o,"change",this.pointerMove.bind(this)),this.eventStore.add(this.sharedConfig.window,o,"end",this.pointerUp.bind(this)),this.eventStore.add(this.sharedConfig.window,o,"cancel",this.pointerUp.bind(this)))}pointerClean(){this.config.pointerLock&&document.pointerLockElement===this.state.currentTarget&&document.exitPointerLock()}preventScroll(t){this.state._preventScroll&&t.cancelable&&t.preventDefault()}setupScrollPrevention(t){this.state._preventScroll=!1,yT(t);let r=this.eventStore.add(this.sharedConfig.window,"touch","change",this.preventScroll.bind(this),{passive:!1});this.eventStore.add(this.sharedConfig.window,"touch","end",r),this.eventStore.add(this.sharedConfig.window,"touch","cancel",r),this.timeoutStore.add("startPointerDrag",this.startPointerDrag.bind(this),this.config.preventScrollDelay,t)}setupDelayTrigger(t){this.state._delayed=!0,this.timeoutStore.add("dragDelay",()=>{this.state._step=[0,0],this.startPointerDrag(t)},this.config.delay)}keyDown(t){let r=x3[t.key];if(r){let o=this.state,a=t.shiftKey?10:t.altKey?.1:1;this.start(t),o._delta=r(this.config.keyboardDisplacement,a),o._keyboardActive=!0,Cr.addTo(o._movement,o._delta),this.compute(t),this.emit()}}keyUp(t){t.key in x3&&(this.state._keyboardActive=!1,this.setActive(),this.compute(t),this.emit())}bind(t){let r=this.config.device;t(r,"start",this.pointerDown.bind(this)),this.config.pointerCapture&&(t(r,"change",this.pointerMove.bind(this)),t(r,"end",this.pointerUp.bind(this)),t(r,"cancel",this.pointerUp.bind(this)),t("lostPointerCapture","",this.pointerUp.bind(this))),this.config.keys&&(t("key","down",this.keyDown.bind(this)),t("key","up",this.keyUp.bind(this))),this.config.filterTaps&&t("click","",this.pointerClick.bind(this),{capture:!0,passive:!1})}};function yT(e){"persist"in e&&typeof e.persist=="function"&&e.persist()}var bm=typeof window<"u"&&window.document&&window.document.createElement;function T3(){return bm&&"ontouchstart"in window}function xT(){return T3()||bm&&window.navigator.maxTouchPoints>1}function ST(){return bm&&"onpointerdown"in window}function _T(){return bm&&"exitPointerLock"in window.document}function wT(){try{return"constructor"in GestureEvent}catch{return!1}}var To={isBrowser:bm,gesture:wT(),touch:T3(),touchscreen:xT(),pointer:ST(),pointerLock:_T()},CT=250,PT=180,AT=.5,ET=50,RT=250,DT=10,S3={mouse:0,touch:0,pen:8},kT=dt(dt({},vm),{},{device(e,t,{pointer:{touch:r=!1,lock:o=!1,mouse:a=!1}={}}){return this.pointerLock=o&&To.pointerLock,To.touch&&r?"touch":this.pointerLock?"mouse":To.pointer&&!a?"pointer":To.touch?"touch":"mouse"},preventScrollAxis(e,t,{preventScroll:r}){if(this.preventScrollDelay=typeof r=="number"?r:r||r===void 0&&e?CT:void 0,!(!To.touchscreen||r===!1))return e||(r!==void 0?"y":void 0)},pointerCapture(e,t,{pointer:{capture:r=!0,buttons:o=1,keys:a=!0}={}}){return this.pointerButtons=o,this.keys=a,!this.pointerLock&&this.device==="pointer"&&r},threshold(e,t,{filterTaps:r=!1,tapsThreshold:o=3,axis:a=void 0}){let n=Cr.toVector(e,r?o:a?1:0);return this.filterTaps=r,this.tapsThreshold=o,n},swipe({velocity:e=AT,distance:t=ET,duration:r=RT}={}){return{velocity:this.transform(Cr.toVector(e)),distance:this.transform(Cr.toVector(t)),duration:r}},delay(e=0){switch(e){case!0:return PT;case!1:return 0;default:return e}},axisThreshold(e){return e?dt(dt({},S3),e):S3},keyboardDisplacement(e=DT){return e}});var xF=dt(dt({},k3),{},{device(e,t,{shared:r,pointer:{touch:o=!1}={}}){if(r.target&&!To.touch&&To.gesture)return"gesture";if(To.touch&&o)return"touch";if(To.touchscreen){if(To.pointer)return"pointer";if(To.touch)return"touch"}},bounds(e,t,{scaleBounds:r={},angleBounds:o={}}){let a=i=>{let s=b3(Tp(r,i),{min:-1/0,max:1/0});return[s.min,s.max]},n=i=>{let s=b3(Tp(o,i),{min:-1/0,max:1/0});return[s.min,s.max]};return typeof r!="function"&&typeof o!="function"?[a(),n()]:i=>[a(i),n(i)]},threshold(e,t,r){return this.lockDirection=r.axis==="lock",Cr.toVector(e,this.lockDirection?[.1,3]:0)},modifierKey(e){return e===void 0?"ctrlKey":e},pinchOnWheel(e=!0){return e}});var SF=dt(dt({},vm),{},{mouseOnly:(e=!0)=>e});var _F=dt(dt({},vm),{},{mouseOnly:(e=!0)=>e}),Mp=new Map,ym=new Map;function wv(e){Mp.set(e.key,e.engine),ym.set(e.key,e.resolver)}var Cv={key:"drag",engine:_v,resolver:kT};var Up=_(N());function UT(e,t){if(e==null)return{};var r={},o=Object.keys(e),a,n;for(n=0;n<o.length;n++)a=o[n],!(t.indexOf(a)>=0)&&(r[a]=e[a]);return r}function VT(e,t){if(e==null)return{};var r=UT(e,t),o,a;if(Object.getOwnPropertySymbols){var n=Object.getOwnPropertySymbols(e);for(a=0;a<n.length;a++)o=n[a],!(t.indexOf(o)>=0)&&Object.prototype.propertyIsEnumerable.call(e,o)&&(r[o]=e[o])}return r}var NT={target(e){if(e)return()=>"current"in e?e.current:e},enabled(e=!0){return e},window(e=To.isBrowser?window:void 0){return e},eventOptions({passive:e=!0,capture:t=!1}={}){return{passive:e,capture:t}},transform(e){return e}},IT=["target","eventOptions","window","enabled","transform"];function Op(e={},t){let r={};for(let[o,a]of Object.entries(t))switch(typeof a){case"function":r[o]=a.call(r,e[o],o,e);break;case"object":r[o]=Op(e[o],a);break;case"boolean":a&&(r[o]=e[o]);break}return r}function HT(e,t,r={}){let o=e,{target:a,eventOptions:n,window:i,enabled:s,transform:l}=o,u=VT(o,IT);if(r.shared=Op({target:a,eventOptions:n,window:i,enabled:s,transform:l},NT),t){let c=ym.get(t);r[t]=Op(dt({shared:r.shared},u),c)}else for(let c in u){let m=ym.get(c);m&&(r[c]=Op(dt({shared:r.shared},u[c]),m))}return r}var zp=class{constructor(t,r){Qr(this,"_listeners",new Set),this._ctrl=t,this._gestureKey=r}add(t,r,o,a,n){let i=this._listeners,s=P3(r,o),l=this._gestureKey?this._ctrl.config[this._gestureKey].eventOptions:{},u=dt(dt({},l),n);t.addEventListener(s,a,u);let c=()=>{t.removeEventListener(s,a,u),i.delete(c)};return i.add(c),c}clean(){this._listeners.forEach(t=>t()),this._listeners.clear()}},Pv=class{constructor(){Qr(this,"_timeouts",new Map)}add(t,r,o=140,...a){this.remove(t),this._timeouts.set(t,window.setTimeout(r,o,...a))}remove(t){let r=this._timeouts.get(t);r&&window.clearTimeout(r)}clean(){this._timeouts.forEach(t=>{window.clearTimeout(t)}),this._timeouts.clear()}},Bp=class{constructor(t){Qr(this,"gestures",new Set),Qr(this,"_targetEventStore",new zp(this)),Qr(this,"gestureEventStores",{}),Qr(this,"gestureTimeoutStores",{}),Qr(this,"handlers",{}),Qr(this,"config",{}),Qr(this,"pointerIds",new Set),Qr(this,"touchIds",new Set),Qr(this,"state",{shared:{shiftKey:!1,metaKey:!1,ctrlKey:!1,altKey:!1}}),GT(this,t)}setEventIds(t){if(hm(t))return this.touchIds=new Set(R3(t)),this.touchIds;if("pointerId"in t)return t.type==="pointerup"||t.type==="pointercancel"?this.pointerIds.delete(t.pointerId):t.type==="pointerdown"&&this.pointerIds.add(t.pointerId),this.pointerIds}applyHandlers(t,r){this.handlers=t,this.nativeHandlers=r}applyConfig(t,r){this.config=HT(t,r,this.config)}clean(){this._targetEventStore.clean();for(let t of this.gestures)this.gestureEventStores[t].clean(),this.gestureTimeoutStores[t].clean()}effect(){return this.config.shared.target&&this.bind(),()=>this._targetEventStore.clean()}bind(...t){let r=this.config.shared,o={},a;if(!(r.target&&(a=r.target(),!a))){if(r.enabled){for(let i of this.gestures){let s=this.config[i],l=M3(o,s.eventOptions,!!a);if(s.enabled){let u=Mp.get(i);new u(this,t,i).bind(l)}}let n=M3(o,r.eventOptions,!!a);for(let i in this.nativeHandlers)n(i,"",s=>this.nativeHandlers[i](dt(dt({},this.state.shared),{},{event:s,args:t})),void 0,!0)}for(let n in o)o[n]=D3(...o[n]);if(!a)return o;for(let n in o){let{device:i,capture:s,passive:l}=C3(n);this._targetEventStore.add(a,i,"",o[n],{capture:s,passive:l})}}}};function Qu(e,t){e.gestures.add(t),e.gestureEventStores[t]=new zp(e,t),e.gestureTimeoutStores[t]=new Pv}function GT(e,t){t.drag&&Qu(e,"drag"),t.wheel&&Qu(e,"wheel"),t.scroll&&Qu(e,"scroll"),t.move&&Qu(e,"move"),t.pinch&&Qu(e,"pinch"),t.hover&&Qu(e,"hover")}var M3=(e,t,r)=>(o,a,n,i={},s=!1)=>{var l,u;let c=(l=i.capture)!==null&&l!==void 0?l:t.capture,m=(u=i.passive)!==null&&u!==void 0?u:t.passive,f=s?o:w3(o,a,c);r&&m&&(f+="Passive"),e[f]=e[f]||[],e[f].push(n)};function LT(e,t={},r,o){let a=Up.default.useMemo(()=>new Bp(e),[]);if(a.applyHandlers(e,o),a.applyConfig(t,r),Up.default.useEffect(a.effect.bind(a)),Up.default.useEffect(()=>a.clean.bind(a),[]),t.target===void 0)return a.bind.bind(a)}function O3(e,t){return wv(Cv),LT({drag:e},t||{},"drag")}var yl=_(N()),FT=yl.useId||(()=>{}),YT=0;function z3(e){let[t,r]=yl.useState(FT());return Jn((()=>{e||r((o=>o??String(YT++)))}),[e]),e||(t?`radix-${t}`:"")}var $u=_(N());var B3=["a","button","div","h2","h3","img","li","nav","p","span","svg","ul"].reduce(((e,t)=>({...e,[t]:$u.forwardRef(((r,o)=>{let{asChild:a,...n}=r,i=a?ha:t;return $u.useEffect((()=>{window[Symbol.for("radix-ui")]=!0}),[]),r.as&&console.error(jT),$u.createElement(i,De({},n,{ref:o}))}))})),{}),jT="Warning: The `as` prop has been removed in favour of `asChild`. For details, see https://radix-ui.com/docs/primitives/overview/styling#changing-the-rendered-element";var Vp=_(N());var WT=Vp.forwardRef(((e,t)=>Vp.createElement(B3.span,De({},e,{ref:t,style:{...e.style,position:"absolute",border:0,width:1,height:1,padding:0,margin:-1,overflow:"hidden",clip:"rect(0, 0, 0, 0)",whiteSpace:"nowrap",wordWrap:"normal"}})))),U3=WT;var Ku=_(N());var Np=["a","button","div","h2","h3","img","li","nav","p","span","svg","ul"].reduce(((e,t)=>({...e,[t]:Ku.forwardRef(((r,o)=>{let{asChild:a,...n}=r,i=a?ha:t;return Ku.useEffect((()=>{window[Symbol.for("radix-ui")]=!0}),[]),r.as&&console.error(XT),Ku.createElement(i,De({},n,{ref:o}))}))})),{}),XT="Warning: The `as` prop has been removed in favour of `asChild`. For details, see https://radix-ui.com/docs/primitives/overview/styling#changing-the-rendered-element";var V3=_(Ai()),Zu=_(N());var N3=Zu.forwardRef(((e,t)=>{var r,o;let{containerRef:a,style:n,...i}=e,s=(r=a?.current)!==null&&r!==void 0?r:globalThis==null||(o=globalThis.document)===null||o===void 0?void 0:o.body,[,l]=Zu.useState({});return Jn((()=>{l({})}),[]),s?V3.default.createPortal(Zu.createElement(Np.div,De({"data-radix-portal":""},i,{ref:t,style:s===document.body?{position:"absolute",top:0,left:0,zIndex:2147483647,...n}:void 0})),s):null}));var Ju=_(N());var I3=["a","button","div","h2","h3","img","li","nav","p","span","svg","ul"].reduce(((e,t)=>({...e,[t]:Ju.forwardRef(((r,o)=>{let{asChild:a,...n}=r,i=a?ha:t;return Ju.useEffect((()=>{window[Symbol.for("radix-ui")]=!0}),[]),r.as&&console.error(QT),Ju.createElement(i,De({},n,{ref:o}))}))})),{}),QT="Warning: The `as` prop has been removed in favour of `asChild`. For details, see https://radix-ui.com/docs/primitives/overview/styling#changing-the-rendered-element";var xm=_(N());var $T=xm.forwardRef(((e,t)=>{let{children:r,width:o=10,height:a=5,...n}=e;return xm.createElement(I3.svg,De({},n,{ref:t,width:o,height:a,viewBox:"0 0 30 10",preserveAspectRatio:"none"}),e.asChild?r:xm.createElement("polygon",{points:"0,0 30,0 15,10"}))})),H3=$T;var ec=_(N());var Av=["a","button","div","h2","h3","img","li","nav","p","span","svg","ul"].reduce(((e,t)=>({...e,[t]:ec.forwardRef(((r,o)=>{let{asChild:a,...n}=r,i=a?ha:t;return ec.useEffect((()=>{window[Symbol.for("radix-ui")]=!0}),[]),r.as&&console.error(ZT),ec.createElement(i,De({},n,{ref:o}))}))})),{}),ZT="Warning: The `as` prop has been removed in favour of `asChild`. For details, see https://radix-ui.com/docs/primitives/overview/styling#changing-the-rendered-element";var Ip=_(N());function Ev(e){let[t,r]=Ip.useState(void 0);return Ip.useEffect((()=>{if(e){let o=new ResizeObserver((a=>{if(!Array.isArray(a)||!a.length)return;let n=a[0],i,s;if("borderBoxSize"in n){let l=n.borderBoxSize,u=Array.isArray(l)?l[0]:l;i=u.inlineSize,s=u.blockSize}else{let l=e.getBoundingClientRect();i=l.width,s=l.height}r({width:i,height:s})}));return o.observe(e,{box:"border-box"}),()=>{r(void 0),o.unobserve(e)}}}),[e]),t}function G3(e,t){let r=xl.get(e);return r===void 0?(xl.set(e,{rect:{},callbacks:[t]}),xl.size===1&&(Rv=requestAnimationFrame(L3))):(r.callbacks.push(t),t(e.getBoundingClientRect())),()=>{let o=xl.get(e);if(o===void 0)return;let a=o.callbacks.indexOf(t);a>-1&&o.callbacks.splice(a,1),o.callbacks.length===0&&(xl.delete(e),xl.size===0&&cancelAnimationFrame(Rv))}}var Rv,xl=new Map;function L3(){let e=[];xl.forEach(((t,r)=>{let o=r.getBoundingClientRect();var a,n;a=t.rect,n=o,(a.width!==n.width||a.height!==n.height||a.top!==n.top||a.right!==n.right||a.bottom!==n.bottom||a.left!==n.left)&&(t.rect=o,e.push(t))})),e.forEach((t=>{t.callbacks.forEach((r=>r(t.rect)))})),Rv=requestAnimationFrame(L3)}var Hp=_(N());function Gp(e){let[t,r]=Hp.useState();return Hp.useEffect((()=>{if(e){let o=G3(e,r);return()=>{r(void 0),o()}}}),[e]),t}var va=_(N());function Lp(e,t=[]){let r=[],o=()=>{let a=r.map((n=>va.createContext(n)));return function(n){let i=n?.[e]||a;return va.useMemo((()=>({[`__scope${e}`]:{...n,[e]:i}})),[n,i])}};return o.scopeName=e,[function(a,n){let i=va.createContext(n),s=r.length;function l(u){let{scope:c,children:m,...f}=u,g=c?.[e][s]||i,b=va.useMemo((()=>f),Object.values(f));return va.createElement(g.Provider,{value:b},m)}return r=[...r,n],l.displayName=a+"Provider",[l,function(u,c){let m=c?.[e][s]||i,f=va.useContext(m);if(f)return f;if(n!==void 0)return n;throw new Error(`\`${u}\` must be used within \`${a}\``)}]},JT(o,...t)]}function JT(...e){let t=e[0];if(e.length===1)return t;let r=()=>{let o=e.map((a=>({useScope:a(),scopeName:a.scopeName})));return function(a){let n=o.reduce(((i,{useScope:s,scopeName:l})=>({...i,...s(a)[`__scope${l}`]})),{});return va.useMemo((()=>({[`__scope${t.scopeName}`]:n})),[n])}};return r.scopeName=t.scopeName,r}function Q3({anchorRect:e,popperSize:t,arrowSize:r,arrowOffset:o=0,side:a,sideOffset:n=0,align:i,alignOffset:s=0,shouldAvoidCollisions:l=!0,collisionBoundariesRect:u,collisionTolerance:c=0}){if(!e||!t||!u)return{popperStyles:eM,arrowStyles:Dv};let m=(function(C,k,O=0,D=0,z){let V=z?z.height:0,L=F3(k,C,"x"),j=F3(k,C,"y"),W=j.before-O-V,ne=j.after+O+V,we=L.before-O-V,Ne=L.after+O+V;return{top:{start:{x:L.start+D,y:W},center:{x:L.center,y:W},end:{x:L.end-D,y:W}},right:{start:{x:Ne,y:j.start+D},center:{x:Ne,y:j.center},end:{x:Ne,y:j.end-D}},bottom:{start:{x:L.start+D,y:ne},center:{x:L.center,y:ne},end:{x:L.end-D,y:ne}},left:{start:{x:we,y:j.start+D},center:{x:we,y:j.center},end:{x:we,y:j.end-D}}}})(t,e,n,s,r),f=m[a][i];if(l===!1){let C=Y3(f),k=Dv;return r&&(k=W3({popperSize:t,arrowSize:r,arrowOffset:o,side:a,align:i})),{popperStyles:{...C,"--radix-popper-transform-origin":j3(t,a,i,o,r)},arrowStyles:k,placedSide:a,placedAlign:i}}let g=DOMRect.fromRect({...t,...f}),b=(v=u,x=c,DOMRect.fromRect({width:v.width-2*x,height:v.height-2*x,x:v.left+x,y:v.top+x}));var v,x;let d=X3(g,b),p=m[q3(a)][i],y=(function(C,k,O){let D=q3(C);return k[C]&&!O[D]?D:C})(a,d,X3(DOMRect.fromRect({...t,...p}),b)),S=(function(C,k,O,D,z){let V=O==="top"||O==="bottom",L=V?"left":"top",j=V?"right":"bottom",W=V?"width":"height",ne=k[W]>C[W];return(D==="start"||D==="center")&&(z[L]&&ne||z[j]&&!ne)?"end":(D==="end"||D==="center")&&(z[j]&&ne||z[L]&&!ne)?"start":D})(t,e,a,i,d),A=Y3(m[y][S]),P=Dv;return r&&(P=W3({popperSize:t,arrowSize:r,arrowOffset:o,side:y,align:S})),{popperStyles:{...A,"--radix-popper-transform-origin":j3(t,y,S,o,r)},arrowStyles:P,placedSide:y,placedAlign:S}}function F3(e,t,r){let o=e[r==="x"?"left":"top"],a=r==="x"?"width":"height",n=e[a],i=t[a];return{before:o-i,start:o,center:o+(n-i)/2,end:o+n-i,after:o+n}}function Y3(e){return{position:"absolute",top:0,left:0,minWidth:"max-content",willChange:"transform",transform:`translate3d(${Math.round(e.x+window.scrollX)}px, ${Math.round(e.y+window.scrollY)}px, 0)`}}function j3(e,t,r,o,a){let n=t==="top"||t==="bottom",i=a?a.width:0,s=a?a.height:0,l=i/2+o,u="",c="";return n?(u={start:`${l}px`,center:"center",end:e.width-l+"px"}[r],c=t==="top"?`${e.height+s}px`:-s+"px"):(u=t==="left"?`${e.width+s}px`:-s+"px",c={start:`${l}px`,center:"center",end:e.height-l+"px"}[r]),`${u} ${c}`}var eM={position:"fixed",top:0,left:0,opacity:0,transform:"translate3d(0, -200%, 0)"},Dv={position:"absolute",opacity:0};function W3({popperSize:e,arrowSize:t,arrowOffset:r,side:o,align:a}){let n=(e.width-t.width)/2,i=(e.height-t.width)/2,s={top:0,right:90,bottom:180,left:-90}[o],l=Math.max(t.width,t.height),u={width:`${l}px`,height:`${l}px`,transform:`rotate(${s}deg)`,willChange:"transform",position:"absolute",[o]:"100%",direction:tM(o,a)};return o!=="top"&&o!=="bottom"||(a==="start"&&(u.left=`${r}px`),a==="center"&&(u.left=`${n}px`),a==="end"&&(u.right=`${r}px`)),o!=="left"&&o!=="right"||(a==="start"&&(u.top=`${r}px`),a==="center"&&(u.top=`${i}px`),a==="end"&&(u.bottom=`${r}px`)),u}function tM(e,t){return(e!=="top"&&e!=="right"||t!=="end")&&(e!=="bottom"&&e!=="left"||t==="end")?"ltr":"rtl"}function q3(e){return{top:"bottom",right:"left",bottom:"top",left:"right"}[e]}function X3(e,t){return{top:e.top<t.top,right:e.right>t.right,bottom:e.bottom>t.bottom,left:e.left<t.left}}var it=_(N());var[$3,kv]=Lp("Popper");var[rM,K3]=$3("Popper"),oM=e=>{let{__scopePopper:t,children:r}=e,[o,a]=it.useState(null);return it.createElement(rM,{scope:t,anchor:o,onAnchorChange:a},r)},aM=it.forwardRef(((e,t)=>{let{__scopePopper:r,virtualRef:o,...a}=e,n=K3("PopperAnchor",r),i=it.useRef(null),s=pl(t,i);return it.useEffect((()=>{n.onAnchorChange(o?.current||i.current)})),o?null:it.createElement(Av.div,De({},a,{ref:s}))})),[nM,iM]=$3("PopperContent"),sM=it.forwardRef(((e,t)=>{let{__scopePopper:r,side:o="bottom",sideOffset:a,align:n="center",alignOffset:i,collisionTolerance:s,avoidCollisions:l=!0,...u}=e,c=K3("PopperContent",r),[m,f]=it.useState(),g=Gp(c.anchor),[b,v]=it.useState(null),x=Ev(b),[d,p]=it.useState(null),y=Ev(d),S=pl(t,(V=>v(V))),A=(function(){let[V,L]=it.useState(void 0);return it.useEffect((()=>{let j;function W(){L({width:window.innerWidth,height:window.innerHeight})}function ne(){window.clearTimeout(j),j=window.setTimeout(W,100)}return W(),window.addEventListener("resize",ne),()=>window.removeEventListener("resize",ne)}),[]),V})(),P=A?DOMRect.fromRect({...A,x:0,y:0}):void 0,{popperStyles:C,arrowStyles:k,placedSide:O,placedAlign:D}=Q3({anchorRect:g,popperSize:x,arrowSize:y,arrowOffset:m,side:o,sideOffset:a,align:n,alignOffset:i,shouldAvoidCollisions:l,collisionBoundariesRect:P,collisionTolerance:s}),z=O!==void 0;return it.createElement("div",{style:C,"data-radix-popper-content-wrapper":""},it.createElement(nM,{scope:r,arrowStyles:k,onArrowChange:p,onArrowOffsetChange:f},it.createElement(Av.div,De({"data-side":O,"data-align":D},u,{style:{...u.style,animation:z?void 0:"none"},ref:S}))))})),lM=it.forwardRef((function(e,t){let{__scopePopper:r,offset:o,...a}=e,n=iM("PopperArrow",r),{onArrowOffsetChange:i}=n;return it.useEffect((()=>i(o)),[i,o]),it.createElement("span",{style:{...n.arrowStyles,pointerEvents:"none"}},it.createElement("span",{ref:n.onArrowChange,style:{display:"inline-block",verticalAlign:"top",pointerEvents:"auto"}},it.createElement(H3,De({},a,{ref:t,style:{...a.style,display:"block"}}))))})),Z3=oM,J3=aM,e5=sM,t5=lM;var Br=_(N()),Tv=e=>{let{present:t,children:r}=e,o=(function(i){let[s,l]=Br.useState(),u=Br.useRef({}),c=Br.useRef(i),m=Br.useRef("none"),f=i?"mounted":"unmounted",[g,b]=(function(v,x){return Br.useReducer(((d,p)=>{let y=x[d][p];return y??d}),v)})(f,{mounted:{UNMOUNT:"unmounted",ANIMATION_OUT:"unmountSuspended"},unmountSuspended:{MOUNT:"mounted",ANIMATION_END:"unmounted"},unmounted:{MOUNT:"mounted"}});return Br.useEffect((()=>{let v=Fp(u.current);m.current=g==="mounted"?v:"none"}),[g]),Jn((()=>{let v=u.current,x=c.current;if(x!==i){let d=m.current,p=Fp(v);i?b("MOUNT"):p==="none"||v?.display==="none"?b("UNMOUNT"):b(x&&d!==p?"ANIMATION_OUT":"UNMOUNT"),c.current=i}}),[i,b]),Jn((()=>{if(s){let v=d=>{let p=Fp(u.current).includes(d.animationName);d.target===s&&p&&b("ANIMATION_END")},x=d=>{d.target===s&&(m.current=Fp(u.current))};return s.addEventListener("animationstart",x),s.addEventListener("animationcancel",v),s.addEventListener("animationend",v),()=>{s.removeEventListener("animationstart",x),s.removeEventListener("animationcancel",v),s.removeEventListener("animationend",v)}}}),[s,b]),{isPresent:["mounted","unmountSuspended"].includes(g),ref:Br.useCallback((v=>{v&&(u.current=getComputedStyle(v)),l(v)}),[])}})(t),a=typeof r=="function"?r({present:o.isPresent}):Br.Children.only(r),n=pl(o.ref,a.ref);return typeof r=="function"||o.isPresent?Br.cloneElement(a,{ref:n}):null};function Fp(e){return e?.animationName||"none"}Tv.displayName="Presence";var Yp=_(N());function Mv(e){let t=Yp.useRef(e);return Yp.useEffect((()=>{t.current=e}),[e]),t.current}var tc=_(N());function Sm(e){let t=tc.useRef(e);return tc.useEffect((()=>{t.current=e})),tc.useMemo((()=>(...r)=>{var o;return(o=t.current)===null||o===void 0?void 0:o.call(t,...r)}),[])}var r5=_(N());function o5(e){let t=Sm(e);r5.useEffect((()=>{let r=o=>{o.key==="Escape"&&t(o)};return document.addEventListener("keydown",r),()=>document.removeEventListener("keydown",r)}),[t])}var ns=_(N());function a5({prop:e,defaultProp:t,onChange:r=(()=>{})}){let[o,a]=(function({defaultProp:l,onChange:u}){let c=ns.useState(l),[m]=c,f=ns.useRef(m),g=Sm(u);return ns.useEffect((()=>{f.current!==m&&(g(m),f.current=m)}),[m,f,g]),c})({defaultProp:t,onChange:r}),n=e!==void 0,i=n?e:o,s=Sm(r);return[i,ns.useCallback((l=>{if(n){let u=l,c=typeof l=="function"?u(e):l;c!==e&&s(c)}else a(l)}),[n,e,a,s])]}function Sl(e,t,{checkForDefaultPrevented:r=!0}={}){return function(o){if(e?.(o),r===!1||!o.defaultPrevented)return t?.(o)}}var be=_(N());var[n5,GY]=Lp("Tooltip",[kv]);var jp=kv(),cM=700,[LY,fM]=n5("TooltipProvider",{isOpenDelayed:!0,delayDuration:cM,onOpen:()=>{},onClose:()=>{}});var[mM,Wp]=n5("Tooltip"),dM=e=>{let{__scopeTooltip:t,children:r,open:o,defaultOpen:a=!1,onOpenChange:n,delayDuration:i}=e,s=fM("Tooltip",t),l=jp(t),[u,c]=be.useState(null),m=z3(),f=be.useRef(0),g=i??s.delayDuration,b=be.useRef(!1),{onOpen:v,onClose:x}=s,[d=!1,p]=a5({prop:o,defaultProp:a,onChange:P=>{P&&(document.dispatchEvent(new CustomEvent("tooltip.open")),v()),n?.(P)}}),y=be.useMemo((()=>d?b.current?"delayed-open":"instant-open":"closed"),[d]),S=be.useCallback((()=>{window.clearTimeout(f.current),b.current=!1,p(!0)}),[p]),A=be.useCallback((()=>{window.clearTimeout(f.current),f.current=window.setTimeout((()=>{b.current=!0,p(!0)}),g)}),[g,p]);return be.useEffect((()=>()=>window.clearTimeout(f.current)),[]),be.createElement(Z3,l,be.createElement(mM,{scope:t,contentId:m,open:d,stateAttribute:y,trigger:u,onTriggerChange:c,onTriggerEnter:be.useCallback((()=>{s.isOpenDelayed?A():S()}),[s.isOpenDelayed,A,S]),onOpen:be.useCallback(S,[S]),onClose:be.useCallback((()=>{window.clearTimeout(f.current),p(!1),x()}),[p,x])},r))},pM=be.forwardRef(((e,t)=>{let{__scopeTooltip:r,...o}=e,a=Wp("TooltipTrigger",r),n=jp(r),i=pl(t,a.onTriggerChange),s=be.useRef(!1),l=be.useCallback((()=>s.current=!1),[]);return be.useEffect((()=>()=>document.removeEventListener("mouseup",l)),[l]),be.createElement(J3,De({asChild:!0},n),be.createElement(Np.button,De({"aria-describedby":a.open?a.contentId:void 0,"data-state":a.stateAttribute},o,{ref:i,onMouseEnter:Sl(e.onMouseEnter,a.onTriggerEnter),onMouseLeave:Sl(e.onMouseLeave,a.onClose),onMouseDown:Sl(e.onMouseDown,(()=>{a.onClose(),s.current=!0,document.addEventListener("mouseup",l,{once:!0})})),onFocus:Sl(e.onFocus,(()=>{s.current||a.onOpen()})),onBlur:Sl(e.onBlur,a.onClose),onClick:Sl(e.onClick,a.onClose)})))})),gM=be.forwardRef(((e,t)=>{let{forceMount:r,...o}=e,a=Wp("TooltipContent",e.__scopeTooltip);return be.createElement(Tv,{present:r||a.open},be.createElement(hM,De({ref:t},o)))})),hM=be.forwardRef(((e,t)=>{let{__scopeTooltip:r,children:o,"aria-label":a,portalled:n=!0,...i}=e,s=Wp("TooltipContent",r),l=jp(r),u=n?N3:be.Fragment,{onClose:c}=s;return o5((()=>c())),be.useEffect((()=>(document.addEventListener("tooltip.open",c),()=>document.removeEventListener("tooltip.open",c))),[c]),be.createElement(u,null,be.createElement(bM,{__scopeTooltip:r}),be.createElement(e5,De({"data-state":s.stateAttribute},l,i,{ref:t,style:{...i.style,"--radix-tooltip-content-transform-origin":"var(--radix-popper-transform-origin)"}}),be.createElement(fv,null,o),be.createElement(U3,{id:s.contentId,role:"tooltip"},a||o)))})),vM=be.forwardRef(((e,t)=>{let{__scopeTooltip:r,...o}=e,a=jp(r);return be.createElement(t5,De({},a,o,{ref:t}))}));function bM(e){let{__scopeTooltip:t}=e,r=Wp("CheckTriggerMoved",t),o=Gp(r.trigger),a=o?.left,n=Mv(a),i=o?.top,s=Mv(i),l=r.onClose;return be.useEffect((()=>{(n!==void 0&&n!==a||s!==void 0&&s!==i)&&l()}),[l,n,s,a,i]),null}var i5=dM,s5=pM,l5=gM,u5=vM;function xM(e,t){if(e==null)return{};var r={},o=Object.keys(e),a,n;for(n=0;n<o.length;n++)a=o[n],!(t.indexOf(a)>=0)&&(r[a]=e[a]);return r}function je(e,t){if(e==null)return{};var r=xM(e,t),o,a;if(Object.getOwnPropertySymbols){var n=Object.getOwnPropertySymbols(e);for(a=0;a<n.length;a++)o=n[a],!(t.indexOf(o)>=0)&&Object.prototype.propertyIsEnumerable.call(e,o)&&(r[o]=e[o])}return r}var pt;(function(e){e[e.UNSUPPORTED_INPUT=0]="UNSUPPORTED_INPUT",e[e.NO_COMPONENT_FOR_TYPE=1]="NO_COMPONENT_FOR_TYPE",e[e.UNKNOWN_INPUT=2]="UNKNOWN_INPUT",e[e.DUPLICATE_KEYS=3]="DUPLICATE_KEYS",e[e.ALREADY_REGISTERED_TYPE=4]="ALREADY_REGISTERED_TYPE",e[e.CLIPBOARD_ERROR=5]="CLIPBOARD_ERROR",e[e.THEME_ERROR=6]="THEME_ERROR",e[e.PATH_DOESNT_EXIST=7]="PATH_DOESNT_EXIST",e[e.INPUT_TYPE_OVERRIDE=8]="INPUT_TYPE_OVERRIDE",e[e.EMPTY_KEY=9]="EMPTY_KEY"})(pt||(pt={}));var SM={[pt.UNSUPPORTED_INPUT]:(e,t)=>[`An input with type \`${e}\` input was found at path \`${t}\` but it's not supported yet.`],[pt.NO_COMPONENT_FOR_TYPE]:(e,t)=>[`Type \`${e}\` found at path \`${t}\` can't be displayed in panel because no component supports it yet.`],[pt.UNKNOWN_INPUT]:(e,t)=>[`input at path \`${e}\` is not recognized.`,t],[pt.DUPLICATE_KEYS]:(e,t,r)=>[`Key \`${e}\` of path \`${t}\` already exists at path \`${r}\`. Even nested keys need to be unique. Rename one of the keys.`],[pt.ALREADY_REGISTERED_TYPE]:e=>[`Type ${e} has already been registered. You can't register a component with the same type.`],[pt.CLIPBOARD_ERROR]:e=>["Error copying the value",e],[pt.THEME_ERROR]:(e,t)=>[`Error accessing the theme \`${e}.${t}\` value.`],[pt.PATH_DOESNT_EXIST]:e=>[`Error getting the value at path \`${e}\`. There is probably an error in your \`render\` function.`],[pt.PATH_DOESNT_EXIST]:e=>[`Error accessing the value at path \`${e}\``],[pt.INPUT_TYPE_OVERRIDE]:(e,t,r)=>[`Input at path \`${e}\` already exists with type: \`${t}\`. Its type cannot be overridden with type \`${r}\`.`],[pt.EMPTY_KEY]:()=>["Keys can not be empty, if you want to hide a label use whitespace."]};function S5(e,t,...r){let[o,...a]=SM[t](...r);console[e]("LEVA: "+o,...a)}var Ga=S5.bind(null,"warn"),_5=S5.bind(null,"log"),_M=["value"],wM=["schema"],CM=["value"],w5=[],ri={};function c5(e){let{value:t}=e,r=je(e,_M);for(let o of w5){let a=o(t,r);if(a)return a}}function La(e,t){let{schema:r}=t,o=je(t,wM);if(e in ri){Ga(pt.ALREADY_REGISTERED_TYPE,e);return}w5.push((a,n)=>r(a,n)&&e),ri[e]=o}var PM=()=>"__CUSTOM__PLUGIN__"+Math.random().toString(36).substr(2,9);function Vv(e){let t=PM();return ri[t]=e,r=>({type:t,__customInput:r})}function Ov(e,t,r,o){let{normalize:a}=ri[e];if(a)return a(t,r,o);if(typeof t!="object"||!("value"in t))return{value:t};let{value:n}=t,i=je(t,CM);return{value:n,settings:i}}function AM(e,t,r,o,a,n){let{sanitize:i}=ri[e];return i?i(t,r,o,a,n):t}function f5(e,t,r){let{format:o}=ri[e];return o?o(t,r):t}function EM(e,t,r){return t in e?Object.defineProperty(e,t,{value:r,enumerable:!0,configurable:!0,writable:!0}):e[t]=r,e}function m5(e,t){var r=Object.keys(e);if(Object.getOwnPropertySymbols){var o=Object.getOwnPropertySymbols(e);t&&(o=o.filter(function(a){return Object.getOwnPropertyDescriptor(e,a).enumerable})),r.push.apply(r,o)}return r}function ue(e){for(var t=1;t<arguments.length;t++){var r=arguments[t]!=null?arguments[t]:{};t%2?m5(Object(r),!0).forEach(function(o){EM(e,o,r[o])}):Object.getOwnPropertyDescriptors?Object.defineProperties(e,Object.getOwnPropertyDescriptors(r)):m5(Object(r)).forEach(function(o){Object.defineProperty(e,o,Object.getOwnPropertyDescriptor(r,o))})}return e}var $r=(e,t,r)=>e>r?r:e<t?t:e;var RM=e=>{if(e===""||typeof e=="number")return e;try{let t=ti(e);if(!isNaN(t))return t}catch{}return parseFloat(e)},DM=Math.log(10);function d5(e){let t=Math.abs(+String(e).replace(".",""));if(t===0)return .01;for(;t!==0&&t%10===0;)t/=10;let r=Math.floor(Math.log(t)/DM)+1,o=Math.floor(Math.log10(Math.abs(e))),a=Math.pow(10,o-r);return Math.max(a,.001)}var ai=(e,t,r)=>r===t?0:($r(e,t,r)-t)/(r-t),oi=(e,t,r)=>e*(r-t)+t,C5=()=>"_"+Math.random().toString(36).substr(2,9),p5=/\(([0-9+\-*/^ .]+)\)/,g5=/(\d+(?:\.\d+)?) ?\^ ?(\d+(?:\.\d+)?)/,h5=/(\d+(?:\.\d+)?) ?\* ?(\d+(?:\.\d+)?)/,v5=/(\d+(?:\.\d+)?) ?\/ ?(\d+(?:\.\d+)?)/,b5=/(\d+(?:\.\d+)?) ?\+ ?(\d+(?:\.\d+)?)/,y5=/(\d+(?:\.\d+)?) ?- ?(\d+(?:\.\d+)?)/;function ti(e){if(isNaN(Number(e)))if(p5.test(e)){let t=e.replace(p5,(r,o)=>String(ti(o)));return ti(t)}else if(g5.test(e)){let t=e.replace(g5,(r,o,a)=>String(Math.pow(Number(o),Number(a))));return ti(t)}else if(h5.test(e)){let t=e.replace(h5,(r,o,a)=>String(Number(o)*Number(a)));return ti(t)}else if(v5.test(e)){let t=e.replace(v5,(r,o,a)=>{if(a!=0)return String(Number(o)/Number(a));throw new Error("Division by zero")});return ti(t)}else if(b5.test(e)){let t=e.replace(b5,(r,o,a)=>String(Number(o)+Number(a)));return ti(t)}else if(y5.test(e)){let t=e.replace(y5,(r,o,a)=>String(Number(o)-Number(a)));return ti(t)}else return Number(e);return Number(e)}function P5(e,t){return t.reduce((r,o)=>(e&&e.hasOwnProperty(o)&&(r[o]=e[o]),r),{})}function A5(e,t){let r=ue({},e);return t.forEach(o=>o in e&&delete r[o]),r}function kM(e,t){return e.reduce((r,o,a)=>Object.assign(r,{[t[a]]:o}),{})}function E5(e){return Object.prototype.toString.call(e)==="[object Object]"}var TM=e=>E5(e)&&Object.keys(e).length===0,mo;(function(e){e.BUTTON="BUTTON",e.BUTTON_GROUP="BUTTON_GROUP",e.MONITOR="MONITOR",e.FOLDER="FOLDER"})(mo||(mo={}));var po;(function(e){e.SELECT="SELECT",e.IMAGE="IMAGE",e.NUMBER="NUMBER",e.COLOR="COLOR",e.STRING="STRING",e.BOOLEAN="BOOLEAN",e.INTERVAL="INTERVAL",e.VECTOR3D="VECTOR3D",e.VECTOR2D="VECTOR2D"})(po||(po={}));var MM=["type","__customInput"],OM=["render","label","optional","order","disabled","hint","onChange","onEditStart","onEditEnd","transient"],zM=["type"];function R5(e,t,r={},o){var a,n;if(typeof e!="object"||Array.isArray(e))return{type:o,input:e,options:ue({key:t,label:t,optional:!1,disabled:!1,order:0},r)};if("__customInput"in e){let{type:A,__customInput:P}=e,C=je(e,MM);return R5(P,t,C,A)}let{render:i,label:s,optional:l,order:u=0,disabled:c,hint:m,onChange:f,onEditStart:g,onEditEnd:b,transient:v}=e,x=je(e,OM),d=ue({render:i,key:t,label:s??t,hint:m,transient:v??!!f,onEditStart:g,onEditEnd:b,disabled:c,optional:l,order:u},r),{type:p}=x,y=je(x,zM);if(p=o??p,p in mo)return{type:p,input:y,options:d};let S;return o&&E5(y)&&"value"in y?S=y.value:S=TM(y)?void 0:y,{type:p,input:S,options:ue(ue({},d),{},{onChange:f,optional:(a=d.optional)!==null&&a!==void 0?a:!1,disabled:(n=d.disabled)!==null&&n!==void 0?n:!1})}}function D5(e,t,r,o){let a=R5(e,t),{type:n,input:i,options:s}=a;if(n)return n in mo?a:{type:n,input:Ov(n,i,r,o),options:s};let l=c5(i);return l?{type:l,input:Ov(l,i,r,o),options:s}:(l=c5({value:i}),l?{type:l,input:Ov(l,{value:i},r,o),options:s}:!1)}function Nv(e,t,r,o,a){let{value:n,type:i,settings:s}=e;e.value=k5({type:i,value:n,settings:s},t,r,o),e.fromPanel=a}var BM=function(t,r,o){this.type="LEVA_ERROR",this.message="LEVA: "+t,this.previousValue=r,this.error=o};function k5({type:e,value:t,settings:r},o,a,n){let i=e!=="SELECT"&&typeof o=="function"?o(t):o,s;try{s=AM(e,i,r,t,a,n)}catch(l){throw new BM(`The value \`${o}\` did not result in a correct value.`,t,l)}return as(s,t)?t:s}var Qp=(e,t,r=!1)=>{let o=0;return function(){let a=arguments,n=r&&!o,i=()=>e.apply(this,a);window.clearTimeout(o),o=window.setTimeout(i,t),n&&i()}},Iv=e=>e.shiftKey?5:e.altKey?1/5:1;function T5(e,t){let r=console.error;console.error=()=>{},x5.default.render(e,t),console.error=r}var UM=["value"],VM=["min","max"],NM=e=>{if(typeof e=="number")return!0;if(typeof e=="string"){let t=parseFloat(e);return isNaN(t)?!1:e.substring((""+t).length).trim().length<4}return!1},M5=(e,{min:t=-1/0,max:r=1/0,suffix:o})=>{let a=parseFloat(e);if(e===""||isNaN(a))throw Error("Invalid number");let n=$r(a,t,r);return o?n+o:n},IM=(e,{pad:t=0,suffix:r})=>{let o=parseFloat(e).toFixed(t);return r?o+r:o},O5=e=>{let{value:t}=e,r=je(e,UM),{min:o=-1/0,max:a=1/0}=r,n=je(r,VM),i=parseFloat(t),s=typeof t=="string"?t.substring((""+i).length):void 0;i=$r(i,o,a);let l=r.step;l||(Number.isFinite(o)?Number.isFinite(a)?l=+(Math.abs(a-o)/100).toPrecision(1):l=+(Math.abs(i-o)/100).toPrecision(1):Number.isFinite(a)&&(l=+(Math.abs(a-i)/100).toPrecision(1)));let u=l?d5(l)*10:d5(i);l=l||u/10;let c=Math.round($r(Math.log10(1/u),0,2));return{value:s?i+s:i,settings:ue({initialValue:i,step:l,pad:c,min:o,max:a,suffix:s},n)}},z5=(e,{step:t,initialValue:r})=>{let o=Math.round((e-r)/t);return r+o*t},B5=Object.freeze({__proto__:null,schema:NM,sanitize:M5,format:IM,normalize:O5,sanitizeStep:z5});function xt(){return xt=Object.assign?Object.assign.bind():function(e){for(var t=1;t<arguments.length;t++){var r=arguments[t];for(var o in r)Object.prototype.hasOwnProperty.call(r,o)&&(e[o]=r[o])}return e},xt.apply(this,arguments)}var Hv=(0,T.createContext)({});function $t(){return(0,T.useContext)(Hv)}var $p=(0,T.createContext)(null),Gv=(0,T.createContext)(null),Lv=(0,T.createContext)(null);function ni(){return(0,T.useContext)(Gv)}function HM(){return(0,T.useContext)(Lv)}var U5=()=>({colors:{elevation1:"#292d39",elevation2:"#181c20",elevation3:"#373c4b",accent1:"#0066dc",accent2:"#007bff",accent3:"#3c93ff",highlight1:"#535760",highlight2:"#8c92a4",highlight3:"#fefefe",vivid1:"#ffcc00",folderWidgetColor:"$highlight2",folderTextColor:"$highlight3",toolTipBackground:"$highlight3",toolTipText:"$elevation2"},radii:{xs:"2px",sm:"3px",lg:"10px"},space:{xs:"3px",sm:"6px",md:"10px",rowGap:"7px",colGap:"7px"},fonts:{mono:"ui-monospace, SFMono-Regular, Menlo, 'Roboto Mono', monospace",sans:"system-ui, sans-serif"},fontSizes:{root:"11px",toolTip:"$root"},sizes:{rootWidth:"280px",controlWidth:"160px",numberInputMinWidth:"38px",scrubberWidth:"8px",scrubberHeight:"16px",rowHeight:"24px",folderTitleHeight:"20px",checkboxSize:"16px",joystickWidth:"100px",joystickHeight:"100px",colorPickerWidth:"$controlWidth",colorPickerHeight:"100px",imagePreviewWidth:"$controlWidth",imagePreviewHeight:"100px",monitorHeight:"60px",titleBarHeight:"39px"},shadows:{level1:"0 0 9px 0 #00000088",level2:"0 4px 14px #00000033"},borderWidths:{root:"0px",input:"1px",focus:"1px",hover:"1px",active:"1px",folder:"1px"},fontWeights:{label:"normal",folder:"normal",button:"normal"}});function qp(e,t){let[r,o]=e.split(" "),a={};return r!=="none"&&(a.boxShadow=`${t.inset?"inset ":""}0 0 0 $borderWidths${[t.key]} $colors${r!=="default"&&r||t.borderColor}`),o&&(a.backgroundColor=o),a}var _m={$inputStyle:()=>e=>qp(e,{key:"$input",borderColor:"$highlight1",inset:!0}),$focusStyle:()=>e=>qp(e,{key:"$focus",borderColor:"$accent2"}),$hoverStyle:()=>e=>qp(e,{key:"$hover",borderColor:"$accent1",inset:!0}),$activeStyle:()=>e=>qp(e,{key:"$active",borderColor:"$accent1",inset:!0})},{styled:K,css:QY,createTheme:GM,globalCss:LM,keyframes:FM}=f3({prefix:"leva",theme:U5(),utils:ue(ue({},_m),{},{$flex:()=>({display:"flex",alignItems:"center"}),$flexCenter:()=>({display:"flex",alignItems:"center",justifyContent:"center"}),$reset:()=>({outline:"none",fontSize:"inherit",fontWeight:"inherit",color:"inherit",fontFamily:"inherit",border:"none",backgroundColor:"transparent",appearance:"none"}),$draggable:()=>({touchAction:"none",WebkitUserDrag:"none",userSelect:"none"}),$focus:e=>({"&:focus":_m.$focusStyle()(e)}),$focusWithin:e=>({"&:focus-within":_m.$focusStyle()(e)}),$hover:e=>({"&:hover":_m.$hoverStyle()(e)}),$active:e=>({"&:active":_m.$activeStyle()(e)})})}),V5=LM({".leva__panel__dragged":{WebkitUserDrag:"none",userSelect:"none",input:{userSelect:"none"},"*":{cursor:"ew-resize !important"}}});function N5(e){let t=U5();if(!e)return{theme:t,className:""};Object.keys(e).forEach(o=>{Object.assign(t[o],e[o])});let r=GM(t);return{theme:t,className:r.className}}function Mo(e,t){let{theme:r}=(0,T.useContext)($p);if(!(e in r)||!(t in r[e]))return Ga(pt.THEME_ERROR,e,t),"";let o=t;for(;;){let a=r[e][o];if(typeof a=="string"&&a.charAt(0)==="$")o=a.substr(1);else return a}}var I5=K("input",{$reset:"",padding:"0 $sm",width:0,minWidth:0,flex:1,height:"100%",variants:{levaType:{number:{textAlign:"right"}},as:{textarea:{padding:"$sm"}}}}),Kp=K("div",{$draggable:"",height:"100%",$flexCenter:"",position:"relative",padding:"0 $xs",fontSize:"0.8em",opacity:.8,cursor:"default",touchAction:"none",[`& + ${I5}`]:{paddingLeft:0}}),YM=K(Kp,{cursor:"ew-resize",marginRight:"-$xs",textTransform:"uppercase",opacity:.3,"&:hover":{opacity:1},variants:{dragging:{true:{backgroundColor:"$accent2",opacity:1}}}}),jM=K("div",{$flex:"",position:"relative",borderRadius:"$sm",overflow:"hidden",color:"inherit",height:"$rowHeight",backgroundColor:"$elevation3",$inputStyle:"$elevation1",$hover:"",$focusWithin:"",variants:{textArea:{true:{height:"auto"}}}}),WM=["innerLabel","value","onUpdate","onChange","onKeyDown","type","id","inputType","rows"],qM=["onUpdate"];function Zp(e){let{innerLabel:t,value:r,onUpdate:o,onChange:a,onKeyDown:n,type:i,id:s,inputType:l="text",rows:u=0}=e,c=je(e,WM),{id:m,emitOnEditStart:f,emitOnEditEnd:g,disabled:b}=$t(),v=s||m,x=(0,T.useRef)(null),d=u>0,p=d?"textarea":"input",y=(0,T.useCallback)(P=>C=>{let k=C.currentTarget.value;P(k)},[]);T.default.useEffect(()=>{let P=x.current,C=y(k=>{o(k),g()});return P?.addEventListener("blur",C),()=>P?.removeEventListener("blur",C)},[y,o,g]);let S=(0,T.useCallback)(P=>{P.key==="Enter"&&y(o)(P)},[y,o]),A=Object.assign({as:p},d?{rows:u}:{},c);return T.default.createElement(jM,{textArea:d},t&&typeof t=="string"?T.default.createElement(Kp,null,t):t,T.default.createElement(I5,xt({levaType:i,ref:x,id:v,type:l,autoComplete:"off",spellCheck:"false",value:r,onChange:y(a),onFocus:()=>f(),onKeyPress:S,onKeyDown:n,disabled:b},A)))}function XM(e){let{onUpdate:t}=e,r=je(e,qM),o=(0,T.useCallback)(n=>t(RM(n)),[t]),a=(0,T.useCallback)(n=>{let i=n.key==="ArrowUp"?1:n.key==="ArrowDown"?-1:0;if(i){n.preventDefault();let s=n.altKey?.1:n.shiftKey?10:1;t(l=>parseFloat(l)+i*s)}},[t]);return T.default.createElement(Zp,xt({},r,{onUpdate:o,onKeyDown:a,type:"number"}))}var Cm=K("div",{}),Xp=K("div",{position:"relative",background:"$elevation2",transition:"height 300ms ease",variants:{fill:{true:{},false:{}},flat:{false:{},true:{}},isRoot:{true:{},false:{paddingLeft:"$md","&::after":{content:'""',position:"absolute",left:0,top:0,width:"$borderWidths$folder",height:"100%",backgroundColor:"$folderWidgetColor",opacity:.4,transform:"translateX(-50%)"}}}},compoundVariants:[{isRoot:!0,fill:!1,css:{overflowY:"auto",maxHeight:"calc(100vh - 20px - $$titleBarHeight)"}},{isRoot:!0,flat:!1,css:{borderRadius:"$lg"}}]}),H5=K("div",{$flex:"",color:"$folderTextColor",userSelect:"none",cursor:"pointer",height:"$folderTitleHeight",fontWeight:"$folder","> svg":{marginLeft:-4,marginRight:4,cursor:"pointer",fill:"$folderWidgetColor",opacity:.6},"&:hover > svg":{fill:"$folderWidgetColor"},[`&:hover + ${Xp}::after`]:{opacity:.6},[`${Cm}:hover > & + ${Xp}::after`]:{opacity:.6},[`${Cm}:hover > & > svg`]:{opacity:1}}),Fv=K("div",{position:"relative",display:"grid",gridTemplateColumns:"100%",rowGap:"$rowGap",transition:"opacity 250ms ease",variants:{toggled:{true:{opacity:1,transitionDelay:"250ms"},false:{opacity:0,transitionDelay:"0ms",pointerEvents:"none"}},isRoot:{true:{"& > div":{paddingLeft:"$md",paddingRight:"$md"},"& > div:first-of-type":{paddingTop:"$sm"},"& > div:last-of-type":{paddingBottom:"$sm"},[`> ${Cm}:not(:first-of-type)`]:{paddingTop:"$sm",marginTop:"$md",borderTop:"$borderWidths$folder solid $colors$elevation1"}}}}}),G5=K("div",{position:"relative",zIndex:100,display:"grid",rowGap:"$rowGap",gridTemplateRows:"minmax($sizes$rowHeight, max-content)",alignItems:"center",color:"$highlight2",[`${Fv} > &`]:{"&:first-of-type":{marginTop:"$rowGap"},"&:last-of-type":{marginBottom:"$rowGap"}},variants:{disabled:{true:{pointerEvents:"none"},false:{"&:hover,&:focus-within":{color:"$highlight3"}}}}}),Yv=K(G5,{gridTemplateColumns:"auto $sizes$controlWidth",columnGap:"$colGap"}),QM=K("div",{$flex:"",height:"100%",position:"relative",overflow:"hidden","& > div":{marginLeft:"$colGap",padding:"0 $xs",opacity:.4},"& > div:hover":{opacity:.8},"& > div > svg":{display:"none",cursor:"pointer",width:13,minWidth:13,height:13,backgroundColor:"$elevation2"},"&:hover > div > svg":{display:"block"},variants:{align:{top:{height:"100%",alignItems:"flex-start",paddingTop:"$sm"}}}}),$M=K("input",{$reset:"",height:0,width:0,opacity:0,margin:0,"& + label":{position:"relative",$flexCenter:"",height:"100%",userSelect:"none",cursor:"pointer",paddingLeft:2,paddingRight:"$sm",pointerEvents:"auto"},"& + label:after":{content:'""',width:6,height:6,backgroundColor:"$elevation3",borderRadius:"50%",$activeStyle:""},"&:focus + label:after":{$focusStyle:""},"& + label:active:after":{backgroundColor:"$accent1",$focusStyle:""},"&:checked + label:after":{backgroundColor:"$accent1"}}),Bv=K("label",{fontWeight:"$label",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap","& > svg":{display:"block"}}),L5=K("div",{opacity:1,variants:{disabled:{true:{opacity:.6,pointerEvents:"none",[`& ${Bv}`]:{pointerEvents:"auto"}}}}}),Pm=K("div",{position:"fixed",top:0,bottom:0,right:0,left:0,zIndex:1e3,userSelect:"none"}),KM=K("div",{background:"$toolTipBackground",fontFamily:"$sans",fontSize:"$toolTip",padding:"$xs $sm",color:"$toolTipText",borderRadius:"$xs",boxShadow:"$level2",maxWidth:260}),ZM=K(u5,{fill:"$toolTipBackground"});function rc({children:e}){let{className:t}=(0,T.useContext)($p);return T.default.createElement($C,{className:t},e)}var JM=["align"];function eO(){let{id:e,disable:t,disabled:r}=$t();return T.default.createElement(T.default.Fragment,null,T.default.createElement($M,{id:e+"__disable",type:"checkbox",checked:!r,onChange:()=>t(!r)}),T.default.createElement("label",{htmlFor:e+"__disable"}))}function tO(e){let{id:t,optional:r,hint:o}=$t(),a=e.htmlFor||(t?{htmlFor:t}:null),n=!o&&typeof e.children=="string"?{title:e.children}:null;return T.default.createElement(T.default.Fragment,null,r&&T.default.createElement(eO,null),o!==void 0?T.default.createElement(i5,null,T.default.createElement(s5,{asChild:!0},T.default.createElement(Bv,xt({},a,e))),T.default.createElement(l5,{side:"top",sideOffset:2},T.default.createElement(KM,null,o,T.default.createElement(ZM,null)))):T.default.createElement(Bv,xt({},a,n,e)))}function go(e){let{align:t}=e,r=je(e,JM),{value:o,label:a,key:n,disabled:i}=$t(),{hideCopyButton:s}=HM(),l=!s&&n!==void 0,[u,c]=(0,T.useState)(!1),m=async()=>{try{await navigator.clipboard.writeText(JSON.stringify({[n]:o??""})),c(!0)}catch{Ga(pt.CLIPBOARD_ERROR,{[n]:o})}};return T.default.createElement(QM,{align:t,onPointerLeave:()=>c(!1)},T.default.createElement(tO,r),l&&!i&&T.default.createElement("div",{title:`Click to copy ${typeof a=="string"?a:n} value`},u?T.default.createElement("svg",{xmlns:"http://www.w3.org/2000/svg",viewBox:"0 0 20 20",fill:"currentColor"},T.default.createElement("path",{d:"M9 2a1 1 0 000 2h2a1 1 0 100-2H9z"}),T.default.createElement("path",{fillRule:"evenodd",d:"M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm9.707 5.707a1 1 0 00-1.414-1.414L9 12.586l-1.293-1.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z",clipRule:"evenodd"})):T.default.createElement("svg",{onClick:m,xmlns:"http://www.w3.org/2000/svg",viewBox:"0 0 20 20",fill:"currentColor"},T.default.createElement("path",{d:"M8 3a1 1 0 011-1h2a1 1 0 110 2H9a1 1 0 01-1-1z"}),T.default.createElement("path",{d:"M6 3a2 2 0 00-2 2v11a2 2 0 002 2h8a2 2 0 002-2V5a2 2 0 00-2-2 3 3 0 01-3 3H9a3 3 0 01-3-3z"}))))}var rO=["toggled"],oO=K("svg",{fill:"currentColor",transition:"transform 350ms ease, fill 250ms ease"});function Jp(e){let{toggled:t}=e,r=je(e,rO);return T.default.createElement(oO,xt({width:"9",height:"5",viewBox:"0 0 9 5",xmlns:"http://www.w3.org/2000/svg",style:{transform:`rotate(${t?0:-90}deg)`}},r),T.default.createElement("path",{d:"M3.8 4.4c.4.3 1 .3 1.4 0L8 1.7A1 1 0 007.4 0H1.6a1 1 0 00-.7 1.7l3 2.7z"}))}var aO=["input"];function Kr(e){let{input:t}=e,r=je(e,aO);return t?T.default.createElement(Yv,r):T.default.createElement(G5,r)}function eg({value:e,type:t,settings:r,setValue:o}){let[a,n]=(0,T.useState)(f5(t,e,r)),i=(0,T.useRef)(e),s=(0,T.useRef)(r);s.current=r;let l=(0,T.useCallback)(c=>n(f5(t,c,s.current)),[t]),u=(0,T.useCallback)(c=>{try{o(c)}catch(m){let{type:f,previousValue:g}=m;if(f!=="LEVA_ERROR")throw m;l(g)}},[l,o]);return(0,T.useEffect)(()=>{as(e,i.current)||l(e),i.current=e},[e,l]),{displayValue:a,onChange:n,onUpdate:u}}function ii(e,t){let{emitOnEditStart:r,emitOnEditEnd:o}=$t();return O3(a=>{a.first&&(document.body.classList.add("leva__panel__dragged"),r?.());let n=e(a);return a.last&&(document.body.classList.remove("leva__panel__dragged"),o?.()),n},t)}function jv(e){let t=(0,T.useRef)(null),r=(0,T.useRef)(null),o=(0,T.useRef)(!1);return(0,T.useEffect)(()=>{let a=Qp(()=>{t.current.width=t.current.offsetWidth*window.devicePixelRatio,t.current.height=t.current.offsetHeight*window.devicePixelRatio,e(t.current,r.current)},250);return window.addEventListener("resize",a),o.current||(a(),o.current=!0),()=>window.removeEventListener("resize",a)},[e]),(0,T.useEffect)(()=>{r.current=t.current.getContext("2d")},[]),[t,r]}function tg(){let e=(0,T.useRef)(null),t=(0,T.useRef)({x:0,y:0}),r=(0,T.useCallback)(o=>{Object.assign(t.current,o),e.current&&(e.current.style.transform=`translate3d(${t.current.x}px, ${t.current.y}px, 0)`)},[]);return[e,r]}var nO=["__refCount"],zv=(e,t)=>{if(!e[t])return null;let r=e[t];return je(r,nO)};function Wv(e){let t=ni(),[r,o]=(0,T.useState)(zv(t.getData(),e)),a=(0,T.useCallback)(u=>t.setValueAtPath(e,u,!0),[e,t]),n=(0,T.useCallback)(u=>t.setSettingsAtPath(e,u),[e,t]),i=(0,T.useCallback)(u=>t.disableInputAtPath(e,u),[e,t]),s=(0,T.useCallback)(()=>t.emitOnEditStart(e),[e,t]),l=(0,T.useCallback)(()=>t.emitOnEditEnd(e),[e,t]);return(0,T.useEffect)(()=>{o(zv(t.getData(),e));let u=t.useStore.subscribe(c=>zv(c.data,e),o,{equalityFn:gl});return()=>u()},[t,e]),[r,{set:a,setSettings:n,disable:i,storeId:t.storeId,emitOnEditStart:s,emitOnEditEnd:l}]}var iO=K("div",{variants:{hasRange:{true:{position:"relative",display:"grid",gridTemplateColumns:"auto $sizes$numberInputMinWidth",columnGap:"$colGap",alignItems:"center"}}}}),qv=K("div",{position:"relative",width:"100%",height:2,borderRadius:"$xs",backgroundColor:"$elevation1"}),rg=K("div",{position:"absolute",width:"$scrubberWidth",height:"$scrubberHeight",borderRadius:"$xs",boxShadow:"0 0 0 2px $colors$elevation2",backgroundColor:"$accent2",cursor:"pointer",$active:"none $accent1",$hover:"none $accent3",variants:{position:{left:{borderTopRightRadius:0,borderBottomRightRadius:0,transform:"translateX(calc(-0.5 * ($sizes$scrubberWidth + 4px)))"},right:{borderTopLeftRadius:0,borderBottomLeftRadius:0,transform:"translateX(calc(0.5 * ($sizes$scrubberWidth + 4px)))"}}}}),Xv=K("div",{position:"relative",$flex:"",height:"100%",cursor:"pointer",touchAction:"none"}),Qv=K("div",{position:"absolute",height:"100%",backgroundColor:"$accent2"});function sO({value:e,min:t,max:r,onDrag:o,step:a,initialValue:n}){let i=(0,T.useRef)(null),s=(0,T.useRef)(null),l=(0,T.useRef)(0),u=Mo("sizes","scrubberWidth"),c=ii(({event:f,first:g,xy:[b],movement:[v],memo:x})=>{if(g){let{width:p,left:y}=i.current.getBoundingClientRect();l.current=p-parseFloat(u),x=f?.target===s.current?e:oi((b-y)/p,t,r)}let d=x+oi(v/l.current,0,r-t);return o(z5(d,{step:a,initialValue:n})),x}),m=ai(e,t,r);return T.default.createElement(Xv,xt({ref:i},c()),T.default.createElement(qv,null,T.default.createElement(Qv,{style:{left:0,right:`${(1-m)*100}%`}})),T.default.createElement(rg,{ref:s,style:{left:`calc(${m} * (100% - ${u}))`}}))}var lO=T.default.memo(({label:e,onUpdate:t,step:r,innerLabelTrim:o})=>{let[a,n]=(0,T.useState)(!1),i=ii(({active:s,delta:[l],event:u,memo:c=0})=>(n(s),c+=l/2,Math.abs(c)>=1&&(t(m=>parseFloat(m)+Math.floor(c)*r*Iv(u)),c=0),c));return T.default.createElement(YM,xt({dragging:a,title:e.length>1?e:""},i()),e.slice(0,o))});function og({label:e,id:t,displayValue:r,onUpdate:o,onChange:a,settings:n,innerLabelTrim:i=1}){let s=i>0&&T.default.createElement(lO,{label:e,step:n.step,onUpdate:o,innerLabelTrim:i});return T.default.createElement(XM,{id:t,value:String(r),onUpdate:o,onChange:a,innerLabel:s})}function uO(){let e=$t(),{label:t,value:r,onUpdate:o,settings:a,id:n}=e,{min:i,max:s}=a,l=s!==1/0&&i!==-1/0;return T.default.createElement(Kr,{input:!0},T.default.createElement(go,null,t),T.default.createElement(iO,{hasRange:l},l&&T.default.createElement(sO,xt({value:parseFloat(r),onDrag:o},a)),T.default.createElement(og,xt({},e,{id:n,label:"value",innerLabelTrim:l?0:1}))))}var{sanitizeStep:F5}=B5,cO=je(B5,["sanitizeStep"]),Y5=ue({component:uO},cO),fO=(e,t)=>fo().schema({options:fo().passesAnyOf(fo().object(),fo().array())}).test(t),mO=(e,{values:t})=>{if(t.indexOf(e)<0)throw Error("Selected value doesn't match Select options");return e},dO=(e,{values:t})=>t.indexOf(e),pO=e=>{let{value:t,options:r}=e,o,a;return Array.isArray(r)?(a=r,o=r.map(n=>String(n))):(a=Object.values(r),o=Object.keys(r)),"value"in e?a.includes(t)||(o.unshift(String(t)),a.unshift(t)):t=a[0],Object.values(r).includes(t)||(r[String(t)]=t),{value:t,settings:{keys:o,values:a}}},gO=Object.freeze({__proto__:null,schema:fO,sanitize:mO,format:dO,normalize:pO}),hO=K("div",{$flexCenter:"",position:"relative","> svg":{pointerEvents:"none",position:"absolute",right:"$md"}}),Uv=K("select",{position:"absolute",top:0,left:0,width:"100%",height:"100%",opacity:0}),vO=K("div",{display:"flex",alignItems:"center",width:"100%",height:"$rowHeight",backgroundColor:"$elevation3",borderRadius:"$sm",padding:"0 $sm",cursor:"pointer",[`${Uv}:focus + &`]:{$focusStyle:""},[`${Uv}:hover + &`]:{$hoverStyle:""}});function $v({displayValue:e,value:t,onUpdate:r,id:o,settings:a,disabled:n}){let{keys:i,values:s}=a,l=(0,T.useRef)();return t===s[e]&&(l.current=i[e]),T.default.createElement(hO,null,T.default.createElement(Uv,{id:o,value:e,onChange:u=>r(s[Number(u.currentTarget.value)]),disabled:n},i.map((u,c)=>T.default.createElement("option",{key:u,value:c},u))),T.default.createElement(vO,null,l.current),T.default.createElement(Jp,{toggled:!0}))}function bO(){let{label:e,value:t,displayValue:r,onUpdate:o,id:a,disabled:n,settings:i}=$t();return T.default.createElement(Kr,{input:!0},T.default.createElement(go,null,e),T.default.createElement($v,{id:a,value:t,displayValue:r,onUpdate:o,settings:i,disabled:n}))}var j5=ue({component:bO},gO),yO=e=>fo().string().test(e),xO=e=>{if(typeof e!="string")throw Error("Invalid string");return e},SO=({value:e,editable:t=!0,rows:r=!1})=>({value:e,settings:{editable:t,rows:typeof r=="number"?r:r?5:0}}),_O=Object.freeze({__proto__:null,schema:yO,sanitize:xO,normalize:SO}),wO=["displayValue","onUpdate","onChange","editable"],CO=K("div",{whiteSpace:"pre-wrap"});function Kv(e){let{displayValue:t,onUpdate:r,onChange:o,editable:a=!0}=e,n=je(e,wO);return a?T.default.createElement(Zp,xt({value:t,onUpdate:r,onChange:o},n)):T.default.createElement(CO,null,t)}function PO(){let{label:e,settings:t,displayValue:r,onUpdate:o,onChange:a}=$t();return T.default.createElement(Kr,{input:!0},T.default.createElement(go,null,e),T.default.createElement(Kv,xt({displayValue:r,onUpdate:o,onChange:a},t)))}var W5=ue({component:PO},_O),AO=e=>fo().boolean().test(e),EO=e=>{if(typeof e!="boolean")throw Error("Invalid boolean");return e},RO=Object.freeze({__proto__:null,schema:AO,sanitize:EO}),DO=K("div",{position:"relative",$flex:"",height:"$rowHeight",input:{$reset:"",height:0,width:0,opacity:0,margin:0},label:{position:"relative",$flexCenter:"",userSelect:"none",cursor:"pointer",height:"$checkboxSize",width:"$checkboxSize",backgroundColor:"$elevation3",borderRadius:"$sm",$hover:""},"input:focus + label":{$focusStyle:""},"input:focus:checked + label, input:checked + label:hover":{$hoverStyle:"$accent3"},"input + label:active":{backgroundColor:"$accent1"},"input:checked + label:active":{backgroundColor:"$accent1"},"label > svg":{display:"none",width:"90%",height:"90%",stroke:"$highlight3"},"input:checked + label":{backgroundColor:"$accent2"},"input:checked + label > svg":{display:"block"}});function Zv({value:e,onUpdate:t,id:r,disabled:o}){return T.default.createElement(DO,null,T.default.createElement("input",{id:r,type:"checkbox",checked:e,onChange:a=>t(a.currentTarget.checked),disabled:o}),T.default.createElement("label",{htmlFor:r},T.default.createElement("svg",{xmlns:"http://www.w3.org/2000/svg",fill:"none",viewBox:"0 0 24 24"},T.default.createElement("path",{strokeLinecap:"round",strokeLinejoin:"round",strokeWidth:2,d:"M5 13l4 4L19 7"}))))}function kO(){let{label:e,value:t,onUpdate:r,disabled:o,id:a}=$t();return T.default.createElement(Kr,{input:!0},T.default.createElement(go,null,e),T.default.createElement(Zv,{value:t,onUpdate:r,id:a,disabled:o}))}var q5=ue({component:kO},RO),TO=["locked"];function MO({value:e,id:t,valueKey:r,settings:o,onUpdate:a,innerLabelTrim:n}){let i=(0,T.useRef)(e[r]);i.current=e[r];let s=(0,T.useCallback)(u=>a({[r]:k5({type:"NUMBER",value:i.current,settings:o},u)}),[a,o,r]),l=eg({type:"NUMBER",value:e[r],settings:o,setValue:s});return T.default.createElement(og,{id:t,label:r,value:e[r],displayValue:l.displayValue,onUpdate:l.onUpdate,onChange:l.onChange,settings:o,innerLabelTrim:n})}var OO=K("div",{display:"grid",columnGap:"$colGap",gridAutoFlow:"column dense",alignItems:"center",variants:{withLock:{true:{gridTemplateColumns:"10px auto","> svg":{cursor:"pointer"}}}}});function zO(e){let{locked:t}=e,r=je(e,TO);return T.default.createElement("svg",xt({width:"10",height:"10",viewBox:"0 0 15 15",fill:"none",xmlns:"http://www.w3.org/2000/svg"},r),t?T.default.createElement("path",{d:"M5 4.63601C5 3.76031 5.24219 3.1054 5.64323 2.67357C6.03934 2.24705 6.64582 1.9783 7.5014 1.9783C8.35745 1.9783 8.96306 2.24652 9.35823 2.67208C9.75838 3.10299 10 3.75708 10 4.63325V5.99999H5V4.63601ZM4 5.99999V4.63601C4 3.58148 4.29339 2.65754 4.91049 1.99307C5.53252 1.32329 6.42675 0.978302 7.5014 0.978302C8.57583 0.978302 9.46952 1.32233 10.091 1.99162C10.7076 2.65557 11 3.57896 11 4.63325V5.99999H12C12.5523 5.99999 13 6.44771 13 6.99999V13C13 13.5523 12.5523 14 12 14H3C2.44772 14 2 13.5523 2 13V6.99999C2 6.44771 2.44772 5.99999 3 5.99999H4ZM3 6.99999H12V13H3V6.99999Z",fill:"currentColor",fillRule:"evenodd",clipRule:"evenodd"}):T.default.createElement("path",{d:"M9 3.63601C9 2.76044 9.24207 2.11211 9.64154 1.68623C10.0366 1.26502 10.6432 1 11.5014 1C12.4485 1 13.0839 1.30552 13.4722 1.80636C13.8031 2.23312 14 2.84313 14 3.63325H15C15 2.68242 14.7626 1.83856 14.2625 1.19361C13.6389 0.38943 12.6743 0 11.5014 0C10.4294 0 9.53523 0.337871 8.91218 1.0021C8.29351 1.66167 8 2.58135 8 3.63601V6H1C0.447715 6 0 6.44772 0 7V13C0 13.5523 0.447715 14 1 14H10C10.5523 14 11 13.5523 11 13V7C11 6.44772 10.5523 6 10 6H9V3.63601ZM1 7H10V13H1V7Z",fill:"currentColor",fillRule:"evenodd",clipRule:"evenodd"}))}function oc({value:e,onUpdate:t,settings:r,innerLabelTrim:o}){let{id:a,setSettings:n}=$t(),{lock:i,locked:s}=r;return T.default.createElement(OO,{withLock:i},i&&T.default.createElement(zO,{locked:s,onClick:()=>n({locked:!s})}),Object.keys(e).map((l,u)=>T.default.createElement(MO,{id:u===0?a:`${a}.${l}`,key:l,valueKey:l,value:e,settings:r[l],onUpdate:t,innerLabelTrim:o})))}var ag=(e,t)=>{let r={},o=0,a=1/0;Object.entries(e).forEach(([n,i])=>{r[n]=O5(ue({value:i},t[n])).settings,o=Math.max(o,r[n].step),a=Math.min(a,r[n].pad)});for(let n in r){let{step:i,min:s,max:l}=t[n]||{};!isFinite(i)&&(!isFinite(s)||!isFinite(l))&&(r[n].step=o,r[n].pad=a)}return r},BO=["lock"],UO=["value"];function X5(e){let t=fo().array().length(e).every.number(),r=o=>{if(!o||typeof o!="object")return!1;let a=Object.values(o);return a.length===e&&a.every(n=>isFinite(n))};return o=>t.test(o)||r(o)}function Q5(e){return Array.isArray(e)?"array":"object"}function wm(e,t,r){return Q5(e)===t?e:t==="array"?Object.values(e):kM(e,r)}var $5=(e,t,r)=>{let o=wm(e,"object",t.keys);for(let i in o)o[i]=M5(o[i],t[i]);let a=Object.keys(o),n={};if(a.length===t.keys.length)n=o;else{let i=wm(r,"object",t.keys);if(a.length===1&&t.locked){let s=a[0],l=o[s],u=i[s],c=u!==0?l/u:1;for(let m in i)m===s?n[s]=l:n[m]=i[m]*c}else n=ue(ue({},i),o)}return wm(n,t.format,t.keys)},K5=(e,t)=>wm(e,"object",t.keys),VO=e=>!!e&&("step"in e||"min"in e||"max"in e);function Z5(e,t,r=[]){let{lock:o=!1}=t,a=je(t,BO),n=Array.isArray(e)?"array":"object",i=n==="object"?Object.keys(e):r,s=wm(e,"object",i),l=VO(a)?i.reduce((c,m)=>Object.assign(c,{[m]:a}),{}):a,u=ag(s,l);return{value:n==="array"?e:s,settings:ue(ue({},u),{},{format:n,keys:i,lock:o,locked:!1})}}function ng(e){return{schema:X5(e.length),normalize:t=>{let{value:r}=t,o=je(t,UO);return Z5(r,o,e)},format:(t,r)=>K5(t,r),sanitize:(t,r,o)=>$5(t,r,o)}}for(n4={grad:.9,turn:360,rad:360/(2*Math.PI)},Fa=function(e){return typeof e=="string"?e.length>0:typeof e=="number"},ba=function(e,t,r){return t===void 0&&(t=0),r===void 0&&(r=Math.pow(10,t)),Math.round(r*e)/r+0},Rm=function(e){var t=Math.round(100*e)/100;return Math.round(255*t)===255*e?t:Math.round(1e3*e)/1e3},ho=function(e,t,r){return t===void 0&&(t=0),r===void 0&&(r=1),e>r?r:e>t?e:t},nb=function(e){return(e=isFinite(e)?e%360:0)<0?e+360:e},lg=function(e,t){return t===void 0&&(t=0),ba(t?e:e+1e-9,t)%360},tb=function(e){return{r:ho(e.r,0,255),g:ho(e.g,0,255),b:ho(e.b,0,255),a:ho(e.a)}},sg=function(e){return{r:ba(e.r),g:ba(e.g),b:ba(e.b),a:Rm(e.a)}},i4=/^#([0-9a-f]{3,8})$/i,_l=function(e,t){var r=e.charCodeAt(t);return(15&r)+9*(r>>6)},Em=function(e,t){return _l(e,t)<<4|_l(e,t+1)},rb=[],Am=0;Am<256;Am++)rb.push((Am<16?"0":"")+Am.toString(16));var n4,Fa,ba,Rm,ho,nb,lg,tb,sg,i4,_l,Em,rb,Am,ig=function(e){return rb[ho(e,0,255)]},s4=function(e){var t=e.r,r=e.g,o=e.b,a=e.a,n=Math.max(t,r,o),i=n-Math.min(t,r,o),s=i?n===t?(r-o)/i:n===r?2+(o-t)/i:4+(t-r)/i:0;return{h:60*(s<0?s+6:s),s:n?i/n*100:0,v:n/255*100,a}},l4=function(e){var t=e.h,r=e.s,o=e.v,a=e.a;t=t/360*6,r/=100,o/=100;var n=Math.floor(t),i=o*(1-r),s=o*(1-(t-n)*r),l=o*(1-(1-t+n)*r),u=n%6,c=function(m){return Math.round(255e9*m)/1e9+0};return{r:c([o,s,i,i,l,o][u]),g:c([l,o,o,s,i,i][u]),b:c([i,i,l,o,o,s][u]),a}},J5=function(e){return{h:nb(e.h),s:ho(e.s,0,100),l:ho(e.l,0,100),a:ho(e.a)}},e4=function(e){return{h:lg(e.h),s:ba(e.s+1e-9),l:ba(e.l),a:Rm(e.a)}},t4=function(e){return l4((r=(t=e).s,{h:t.h,s:(r*=((o=t.l)<50?o:100-o)/100)>0?2*r/(o+r)*100:0,v:o+r,a:t.a}));var t,r,o},ac=function(e){return{h:(t=s4(e)).h,s:(a=(200-(r=t.s))*(o=t.v)/100)>0&&a<200?r*o/100/(a<=100?a:200-a)*100:0,l:a/2,a:t.a};var t,r,o,a},NO=/^hsla?\(\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?)(deg|rad|grad|turn)?\s*,\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?)%\s*,\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?)%\s*(?:,\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?)(%)?\s*)?\)$/i,IO=/^hsla?\(\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?)(deg|rad|grad|turn)?\s+([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?)%?\s+([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?)%?\s*(?:\/\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?)(%)?\s*)?\)$/i,HO=/^rgba?\(\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?)(%)?\s*,\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?)(%)?\s*,\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?)(%)?\s*(?:,\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?)(%)?\s*)?\)$/i,GO=/^rgba?\(\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?)(%)?\s+([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?)(%)?\s+([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?)(%)?\s*(?:\/\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?)(%)?\s*)?\)$/i,ob={string:[[function(e){if(!i4.test(e))return null;var t=e.length;return t<=5?{r:17*_l(e,1),g:17*_l(e,2),b:17*_l(e,3),a:t===5?17*_l(e,4)/255:1}:t===7||t===9?{r:Em(e,1),g:Em(e,3),b:Em(e,5),a:t===9?Em(e,7)/255:1}:null},"hex"],[function(e){var t=HO.exec(e);if(t&&(t[2]!==t[4]||t[4]!==t[6]))return null;var r=t||GO.exec(e);return r?tb({r:Number(r[1])/(r[2]?100/255:1),g:Number(r[3])/(r[4]?100/255:1),b:Number(r[5])/(r[6]?100/255:1),a:r[7]===void 0?1:Number(r[7])/(r[8]?100:1)}):null},"rgb"],[function(e){var t=NO.exec(e)||IO.exec(e);if(!t)return null;var r,o,a=J5({h:(r=t[1],o=t[2],o===void 0&&(o="deg"),Number(r)*(n4[o.toLowerCase()]||1)),s:Number(t[3]),l:Number(t[4]),a:t[5]===void 0?1:Number(t[5])/(t[6]?100:1)});return t4(a)},"hsl"]],object:[[function(e){var t=e.r,r=e.g,o=e.b,a=e.a,n=a===void 0?1:a;return Fa(t)&&Fa(r)&&Fa(o)?tb({r:Number(t),g:Number(r),b:Number(o),a:Number(n)}):null},"rgb"],[function(e){var t=e.h,r=e.s,o=e.l,a=e.a,n=a===void 0?1:a;if(!Fa(t)||!Fa(r)||!Fa(o))return null;var i=J5({h:Number(t),s:Number(r),l:Number(o),a:Number(n)});return t4(i)},"hsl"],[function(e){var t=e.h,r=e.s,o=e.v,a=e.a,n=a===void 0?1:a;if(!Fa(t)||!Fa(r)||!Fa(o))return null;var i=(function(s){return{h:nb(s.h),s:ho(s.s,0,100),v:ho(s.v,0,100),a:ho(s.a)}})({h:Number(t),s:Number(r),v:Number(o),a:Number(n)});return l4(i)},"hsv"]]},r4=function(e,t){for(var r=0;r<t.length;r++){var o=t[r][0](e);if(o)return[o,t[r][1]]}return[null,void 0]},u4=function(e){return typeof e=="string"?r4(e.trim(),ob.string):typeof e=="object"&&e!==null?r4(e,ob.object):[null,void 0]},c4=function(e){return u4(e)[1]},Jv=function(e,t,r){var o=ac(e);return{h:o.h,s:ho(o.s+t*(r?o.s:100),0,100),l:o.l,a:o.a}},eb=function(e){return(299*e.r+587*e.g+114*e.b)/1e3/255},o4=function(e,t,r){var o=ac(e);return{h:o.h,s:o.s,l:ho(o.l+t*(r?o.l:100),0,100),a:o.a}},ab=(function(){function e(t){this.parsed=u4(t)[0],this.rgba=this.parsed||{r:0,g:0,b:0,a:1}}return e.prototype.isValid=function(){return this.parsed!==null},e.prototype.brightness=function(){return ba(eb(this.rgba)+1e-9,2)},e.prototype.isDark=function(){return eb(this.rgba)<.5},e.prototype.isLight=function(){return eb(this.rgba)>=.5},e.prototype.toHex=function(){return t=sg(this.rgba),r=t.r,o=t.g,a=t.b,i=(n=t.a)<1?ig(ba(255*n)):"","#"+ig(r)+ig(o)+ig(a)+i;var t,r,o,a,n,i},e.prototype.toRgb=function(){return sg(this.rgba)},e.prototype.toRgbString=function(){return t=sg(this.rgba),r=t.r,o=t.g,a=t.b,(n=t.a)<1?"rgba("+r+", "+o+", "+a+", "+n+")":"rgb("+r+", "+o+", "+a+")";var t,r,o,a,n},e.prototype.toHsl=function(){return e4(ac(this.rgba))},e.prototype.toHslString=function(){return t=e4(ac(this.rgba)),r=t.h,o=t.s,a=t.l,(n=t.a)<1?"hsla("+r+", "+o+"%, "+a+"%, "+n+")":"hsl("+r+", "+o+"%, "+a+"%)";var t,r,o,a,n},e.prototype.toHsv=function(){return t=s4(this.rgba),{h:lg(t.h),s:ba(t.s+1e-9),v:ba(t.v),a:Rm(t.a)};var t},e.prototype.invert=function(){return Ur({r:255-(t=this.rgba).r,g:255-t.g,b:255-t.b,a:t.a});var t},e.prototype.saturate=function(t,r){return t===void 0&&(t=.1),Ur(Jv(this.rgba,t,r?.relative))},e.prototype.desaturate=function(t,r){return t===void 0&&(t=.1),Ur(Jv(this.rgba,-t,r?.relative))},e.prototype.grayscale=function(){return Ur(Jv(this.rgba,-1))},e.prototype.lighten=function(t,r){return t===void 0&&(t=.1),Ur(o4(this.rgba,t,r?.relative))},e.prototype.darken=function(t,r){return t===void 0&&(t=.1),Ur(o4(this.rgba,-t,r?.relative))},e.prototype.rotate=function(t){return t===void 0&&(t=15),this.hue(ac(this.rgba).h+t)},e.prototype.alpha=function(t){return typeof t=="number"?Ur({r:(r=this.rgba).r,g:r.g,b:r.b,a:t}):Rm(this.rgba.a);var r},e.prototype.hue=function(t){var r=ac(this.rgba);return typeof t=="number"?Ur({h:t,s:r.s,l:r.l,a:r.a}):lg(r.h)},e.prototype.isEqual=function(t){return this.toHex()===Ur(t).toHex()},e})(),Ur=function(e){return e instanceof ab?e:new ab(e)},a4=[],f4=function(e){e.forEach(function(t){var r=typeof t=="function"?t:t.default;a4.indexOf(r)<0&&(r(ab,ob),a4.push(r))})};var m4=function(e,t){var r={white:"#ffffff",bisque:"#ffe4c4",blue:"#0000ff",cadetblue:"#5f9ea0",chartreuse:"#7fff00",chocolate:"#d2691e",coral:"#ff7f50",antiquewhite:"#faebd7",aqua:"#00ffff",azure:"#f0ffff",whitesmoke:"#f5f5f5",papayawhip:"#ffefd5",plum:"#dda0dd",blanchedalmond:"#ffebcd",black:"#000000",gold:"#ffd700",goldenrod:"#daa520",gainsboro:"#dcdcdc",cornsilk:"#fff8dc",cornflowerblue:"#6495ed",burlywood:"#deb887",aquamarine:"#7fffd4",beige:"#f5f5dc",crimson:"#dc143c",cyan:"#00ffff",darkblue:"#00008b",darkcyan:"#008b8b",darkgoldenrod:"#b8860b",darkkhaki:"#bdb76b",darkgray:"#a9a9a9",darkgreen:"#006400",darkgrey:"#a9a9a9",peachpuff:"#ffdab9",darkmagenta:"#8b008b",darkred:"#8b0000",darkorchid:"#9932cc",darkorange:"#ff8c00",darkslateblue:"#483d8b",gray:"#808080",darkslategray:"#2f4f4f",darkslategrey:"#2f4f4f",deeppink:"#ff1493",deepskyblue:"#00bfff",wheat:"#f5deb3",firebrick:"#b22222",floralwhite:"#fffaf0",ghostwhite:"#f8f8ff",darkviolet:"#9400d3",magenta:"#ff00ff",green:"#008000",dodgerblue:"#1e90ff",grey:"#808080",honeydew:"#f0fff0",hotpink:"#ff69b4",blueviolet:"#8a2be2",forestgreen:"#228b22",lawngreen:"#7cfc00",indianred:"#cd5c5c",indigo:"#4b0082",fuchsia:"#ff00ff",brown:"#a52a2a",maroon:"#800000",mediumblue:"#0000cd",lightcoral:"#f08080",darkturquoise:"#00ced1",lightcyan:"#e0ffff",ivory:"#fffff0",lightyellow:"#ffffe0",lightsalmon:"#ffa07a",lightseagreen:"#20b2aa",linen:"#faf0e6",mediumaquamarine:"#66cdaa",lemonchiffon:"#fffacd",lime:"#00ff00",khaki:"#f0e68c",mediumseagreen:"#3cb371",limegreen:"#32cd32",mediumspringgreen:"#00fa9a",lightskyblue:"#87cefa",lightblue:"#add8e6",midnightblue:"#191970",lightpink:"#ffb6c1",mistyrose:"#ffe4e1",moccasin:"#ffe4b5",mintcream:"#f5fffa",lightslategray:"#778899",lightslategrey:"#778899",navajowhite:"#ffdead",navy:"#000080",mediumvioletred:"#c71585",powderblue:"#b0e0e6",palegoldenrod:"#eee8aa",oldlace:"#fdf5e6",paleturquoise:"#afeeee",mediumturquoise:"#48d1cc",mediumorchid:"#ba55d3",rebeccapurple:"#663399",lightsteelblue:"#b0c4de",mediumslateblue:"#7b68ee",thistle:"#d8bfd8",tan:"#d2b48c",orchid:"#da70d6",mediumpurple:"#9370db",purple:"#800080",pink:"#ffc0cb",skyblue:"#87ceeb",springgreen:"#00ff7f",palegreen:"#98fb98",red:"#ff0000",yellow:"#ffff00",slateblue:"#6a5acd",lavenderblush:"#fff0f5",peru:"#cd853f",palevioletred:"#db7093",violet:"#ee82ee",teal:"#008080",slategray:"#708090",slategrey:"#708090",aliceblue:"#f0f8ff",darkseagreen:"#8fbc8f",darkolivegreen:"#556b2f",greenyellow:"#adff2f",seagreen:"#2e8b57",seashell:"#fff5ee",tomato:"#ff6347",silver:"#c0c0c0",sienna:"#a0522d",lavender:"#e6e6fa",lightgreen:"#90ee90",orange:"#ffa500",orangered:"#ff4500",steelblue:"#4682b4",royalblue:"#4169e1",turquoise:"#40e0d0",yellowgreen:"#9acd32",salmon:"#fa8072",saddlebrown:"#8b4513",sandybrown:"#f4a460",rosybrown:"#bc8f8f",darksalmon:"#e9967a",lightgoldenrodyellow:"#fafad2",snow:"#fffafa",lightgrey:"#d3d3d3",lightgray:"#d3d3d3",dimgray:"#696969",dimgrey:"#696969",olivedrab:"#6b8e23",olive:"#808000"},o={};for(var a in r)o[r[a]]=a;var n={};e.prototype.toName=function(i){if(!(this.rgba.a||this.rgba.r||this.rgba.g||this.rgba.b))return"transparent";var s,l,u=o[this.toHex()];if(u)return u;if(i?.closest){var c=this.toRgb(),m=1/0,f="black";if(!n.length)for(var g in r)n[g]=new e(r[g]).toRgb();for(var b in r){var v=(s=c,l=n[b],Math.pow(s.r-l.r,2)+Math.pow(s.g-l.g,2)+Math.pow(s.b-l.b,2));v<m&&(m=v,f=b)}return f}},t.string.push([function(i){var s=i.toLowerCase(),l=s==="transparent"?"#0000":r[s];return typeof l=="string"?new e(l).toRgb():null},"name"])};var Fj=_(Ai()),w=_(N());var ce=_(N(),1);function ic(){return(ic=Object.assign||function(e){for(var t=1;t<arguments.length;t++){var r=arguments[t];for(var o in r)Object.prototype.hasOwnProperty.call(r,o)&&(e[o]=r[o])}return e}).apply(this,arguments)}function ub(e,t){if(e==null)return{};var r,o,a={},n=Object.keys(e);for(o=0;o<n.length;o++)t.indexOf(r=n[o])>=0||(a[r]=e[r]);return a}function Dm(e){var t=(0,ce.useRef)(e),r=(0,ce.useRef)(function(o){t.current&&t.current(o)});return t.current=e,r.current}var nc=function(e,t,r){return t===void 0&&(t=0),r===void 0&&(r=1),e>r?r:e<t?t:e},wl=function(e){return"touches"in e},sb=function(e){return e&&e.ownerDocument.defaultView||self},d4=function(e,t,r){var o=e.getBoundingClientRect(),a=wl(t)?(function(n,i){for(var s=0;s<n.length;s++)if(n[s].identifier===i)return n[s];return n[0]})(t.touches,r):t;return{left:nc((a.pageX-(o.left+sb(e).pageXOffset))/o.width),top:nc((a.pageY-(o.top+sb(e).pageYOffset))/o.height)}},p4=function(e){!wl(e)&&e.preventDefault()},cb=ce.default.memo(function(e){var t=e.onMove,r=e.onKey,o=e.onEnd,a=ub(e,["onMove","onKey","onEnd"]),n=(0,ce.useRef)(null),i=Dm(t),s=Dm(r),l=Dm(o),u=(0,ce.useRef)(null),c=(0,ce.useMemo)(function(){var v=!1,x=0,d=function(S){wl(S)&&(x=Date.now()),p4(S),(wl(S)?S.touches.length>0:S.buttons>0)&&n.current?i(d4(n.current,S,u.current)):(y(!1),l())},p=function(){v&&(x=Date.now()),y(!1),l()};function y(S){var A=sb(n.current),P=S?A.addEventListener:A.removeEventListener;P(v?"touchmove":"mousemove",d),P(v?"touchend":"mouseup",p),v&&P("touchcancel",p)}return[function(S){var A=S.nativeEvent,P=n.current;if(P&&(wl(A)||!(A.button||Date.now()-x<800))){if(p4(A),y(!1),v=wl(A),wl(A)){x=Date.now();var C=A.changedTouches||[];C.length&&(u.current=C[0].identifier)}P.focus(),y(!0),i(d4(P,A,u.current))}},function(S){var A=S.which||S.keyCode;A<37||A>40||(S.preventDefault(),s({left:A===39?.05:A===37?-.05:0,top:A===40?.05:A===38?-.05:0}))},function(S){var A=S.which||S.keyCode;A>=37&&A<=40&&l()},y]},[s,i,l]),m=c[0],f=c[1],g=c[2],b=c[3];return(0,ce.useEffect)(function(){return b},[b]),ce.default.createElement("div",ic({},a,{onTouchStart:m,onMouseDown:m,className:"react-colorful__interactive",ref:n,onKeyDown:f,onKeyUp:g,tabIndex:0,role:"slider"}))}),km=function(e){return e.filter(Boolean).join(" ")},fb=function(e){var t=e.color,r=e.left,o=e.top,a=o===void 0?.5:o,n=km(["react-colorful__pointer",e.className]);return ce.default.createElement("div",{className:n,style:{top:100*a+"%",left:100*r+"%"}},ce.default.createElement("div",{className:"react-colorful__pointer-fill",style:{backgroundColor:t}}))},Oo=function(e,t,r){return t===void 0&&(t=0),r===void 0&&(r=Math.pow(10,t)),Math.round(r*e)/r},JY={grad:.9,turn:360,rad:360/(2*Math.PI)};var h4=function(e){var t=e.s,r=e.v,o=e.a,a=(200-t)*r/100;return{h:Oo(e.h),s:Oo(a>0&&a<200?t*r/100/(a<=100?a:200-a)*100:0),l:Oo(a/2),a:Oo(o,2)}},lb=function(e){var t=h4(e);return"hsl("+t.h+", "+t.s+"%, "+t.l+"%)"},ib=function(e){var t=h4(e);return"hsla("+t.h+", "+t.s+"%, "+t.l+"%, "+t.a+")"},v4=function(e){var t=e.h,r=e.s,o=e.v,a=e.a;t=t/360*6,r/=100,o/=100;var n=Math.floor(t),i=o*(1-r),s=o*(1-(t-n)*r),l=o*(1-(1-t+n)*r),u=n%6;return{r:Oo(255*[o,s,i,i,l,o][u]),g:Oo(255*[l,o,o,s,i,i][u]),b:Oo(255*[i,i,l,o,o,s][u]),a:Oo(a,2)}};var b4=function(e){var t=e.r,r=e.g,o=e.b,a=e.a,n=Math.max(t,r,o),i=n-Math.min(t,r,o),s=i?n===t?(r-o)/i:n===r?2+(o-t)/i:4+(t-r)/i:0;return{h:60*(s<0?s+6:s),s:n?i/n*100:0,v:n/255*100,a}};var y4=ce.default.memo(function(e){var t=e.hue,r=e.onChange,o=e.onChangeEnd,a=km(["react-colorful__hue",e.className]);return ce.default.createElement("div",{className:a},ce.default.createElement(cb,{onMove:function(n){r({h:360*n.left})},onKey:function(n){r({h:nc(t+360*n.left,0,360)})},onEnd:o,"aria-label":"Hue","aria-valuenow":Oo(t),"aria-valuemax":"360","aria-valuemin":"0"},ce.default.createElement(fb,{className:"react-colorful__hue-pointer",left:t/360,color:lb({h:t,s:100,v:100,a:1})})))}),x4=ce.default.memo(function(e){var t=e.hsva,r=e.onChange,o=e.onChangeEnd,a={backgroundColor:lb({h:t.h,s:100,v:100,a:1})};return ce.default.createElement("div",{className:"react-colorful__saturation",style:a},ce.default.createElement(cb,{onMove:function(n){r({s:100*n.left,v:100-100*n.top})},onKey:function(n){r({s:nc(t.s+100*n.left,0,100),v:nc(t.v-100*n.top,0,100)})},onEnd:o,"aria-label":"Color","aria-valuetext":"Saturation "+Oo(t.s)+"%, Brightness "+Oo(t.v)+"%","aria-valuenow":Oo(t.s)},ce.default.createElement(fb,{className:"react-colorful__saturation-pointer",top:1-t.v/100,left:t.s/100,color:lb(t)})))}),mb=function(e,t){if(e===t)return!0;for(var r in e)if(e[r]!==t[r])return!1;return!0};function S4(e,t,r,o){var a=Dm(r),n=Dm(o),i=(0,ce.useState)(function(){return e.toInternal(t)}),s=i[0],l=i[1],u=(0,ce.useRef)({color:t,internal:s,colorModel:e}),c=(0,ce.useRef)(!1),m=(0,ce.useRef)(s),f=(0,ce.useRef)(t);return(0,ce.useEffect)(function(){var g=t!==f.current&&!e.equal(t,u.current.color);if(f.current=t,g||e!==u.current.colorModel){var b=g?t:u.current.color,v=e.toInternal(b);u.current={internal:v,color:b,colorModel:e},l(m.current=v),g&&(c.current=!1)}},[t,e]),[s,(0,ce.useCallback)(function(g){var b,v=m.current=Object.assign({},m.current,g);l(v),mb(v,u.current.internal)||e.equal(b=e.fromInternal(v),u.current.color)||(u.current={internal:v,color:b,colorModel:e},c.current=!0,a(b))},[e,a]),(0,ce.useCallback)(function(){c.current&&(c.current=!1,n(u.current.color))},[n])]}var LO,FO=typeof window<"u"?ce.useLayoutEffect:ce.useEffect,YO=function(){return LO||(typeof __webpack_nonce__<"u"?__webpack_nonce__:void 0)};var g4=new WeakMap,_4=function(e){FO(function(){var t=e.current;if(typeof document<"u"&&t){var r=t.getRootNode?t.getRootNode():t.ownerDocument,o=r&&("head"in r||"host"in r)?r:t.ownerDocument;if(!g4.has(o)){var a="head"in o?o.head||o.documentElement:o,n=(a.ownerDocument||document).createElement("style");n.textContent=`.react-colorful{position:relative;display:flex;flex-direction:column;width:200px;height:200px;-webkit-user-select:none;-moz-user-select:none;-ms-user-select:none;user-select:none;cursor:default}.react-colorful__saturation{position:relative;flex-grow:1;border-color:transparent;border-bottom:12px solid #000;border-radius:8px 8px 0 0;background-image:linear-gradient(0deg,#000,transparent),linear-gradient(90deg,#fff,hsla(0,0%,100%,0))}.react-colorful__alpha-gradient,.react-colorful__pointer-fill{content:"";position:absolute;left:0;top:0;right:0;bottom:0;pointer-events:none;border-radius:inherit}.react-colorful__alpha-gradient,.react-colorful__saturation{box-shadow:inset 0 0 0 1px rgba(0,0,0,.05)}.react-colorful__alpha,.react-colorful__hue{position:relative;height:24px}.react-colorful__hue{background:linear-gradient(90deg,red 0,#ff0 17%,#0f0 33%,#0ff 50%,#00f 67%,#f0f 83%,red)}.react-colorful__last-control{border-radius:0 0 8px 8px}.react-colorful__interactive{position:absolute;left:0;top:0;right:0;bottom:0;border-radius:inherit;outline:none;touch-action:none}.react-colorful__pointer{position:absolute;z-index:1;box-sizing:border-box;width:28px;height:28px;transform:translate(-50%,-50%);background-color:#fff;border:2px solid #fff;border-radius:50%;box-shadow:0 2px 4px rgba(0,0,0,.2)}.react-colorful__interactive:focus .react-colorful__pointer{transform:translate(-50%,-50%) scale(1.1)}.react-colorful__alpha,.react-colorful__alpha-pointer{background-color:#fff;background-image:url('data:image/svg+xml;charset=utf-8,<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill-opacity=".05"><path d="M8 0h8v8H8zM0 8h8v8H0z"/></svg>')}.react-colorful__saturation-pointer{z-index:3}.react-colorful__hue-pointer{z-index:2}`;var i=YO();i&&n.setAttribute("nonce",i),g4.set(o,n),a.appendChild(n)}}},[])},jO=function(e){var t=e.className,r=e.colorModel,o=e.color,a=o===void 0?r.defaultColor:o,n=e.onChange,i=e.onChangeEnd,s=ub(e,["className","colorModel","color","onChange","onChangeEnd"]),l=(0,ce.useRef)(null);_4(l);var u=S4(r,a,n,i),c=u[0],m=u[1],f=u[2],g=km(["react-colorful",t]);return ce.default.createElement("div",ic({},s,{ref:l,className:g}),ce.default.createElement(x4,{hsva:c,onChange:m,onChangeEnd:f}),ce.default.createElement(y4,{hue:c.h,onChange:m,onChangeEnd:f,className:"react-colorful__last-control"}))};var WO=function(e){var t=e.className,r=e.hsva,o=e.onChange,a=e.onChangeEnd,n={backgroundImage:"linear-gradient(90deg, "+ib(Object.assign({},r,{a:0}))+", "+ib(Object.assign({},r,{a:1}))+")"},i=km(["react-colorful__alpha",t]),s=Oo(100*r.a);return ce.default.createElement("div",{className:i},ce.default.createElement("div",{className:"react-colorful__alpha-gradient",style:n}),ce.default.createElement(cb,{onMove:function(l){o({a:l.left})},onKey:function(l){o({a:nc(r.a+l.left)})},onEnd:a,"aria-label":"Alpha","aria-valuetext":s+"%","aria-valuenow":s,"aria-valuemin":"0","aria-valuemax":"100"},ce.default.createElement(fb,{className:"react-colorful__alpha-pointer",left:r.a,color:ib(r)})))},qO=function(e){var t=e.className,r=e.colorModel,o=e.color,a=o===void 0?r.defaultColor:o,n=e.onChange,i=e.onChangeEnd,s=ub(e,["className","colorModel","color","onChange","onChangeEnd"]),l=(0,ce.useRef)(null);_4(l);var u=S4(r,a,n,i),c=u[0],m=u[1],f=u[2],g=km(["react-colorful",t]);return ce.default.createElement("div",ic({},s,{ref:l,className:g}),ce.default.createElement(x4,{hsva:c,onChange:m,onChangeEnd:f}),ce.default.createElement(y4,{hue:c.h,onChange:m,onChangeEnd:f}),ce.default.createElement(WO,{hsva:c,onChange:m,onChangeEnd:f,className:"react-colorful__last-control"}))};var XO=.206,ej=(1+XO)/1.03;var QO={defaultColor:{r:0,g:0,b:0,a:1},toInternal:b4,fromInternal:v4,equal:mb},w4=function(e){return ce.default.createElement(qO,ic({},e,{colorModel:QO}))};var $O={defaultColor:{r:0,g:0,b:0},toInternal:function(e){return b4({r:e.r,g:e.g,b:e.b,a:1})},fromInternal:function(e){return{r:(t=v4(e)).r,g:t.g,b:t.b};var t},equal:mb},C4=function(e){return ce.default.createElement(jO,ic({},e,{colorModel:$O}))};var Ae=_(N()),Je=_(M4());function Cl(e,t,r,o){function a(n){return n instanceof r?n:new r(function(i){i(n)})}return new(r||(r=Promise))(function(n,i){function s(c){try{u(o.next(c))}catch(m){i(m)}}function l(c){try{u(o.throw(c))}catch(m){i(m)}}function u(c){c.done?n(c.value):a(c.value).then(s,l)}u((o=o.apply(e,t||[])).next())})}function Pl(e,t){var r={label:0,sent:function(){if(n[0]&1)throw n[1];return n[1]},trys:[],ops:[]},o,a,n,i=Object.create((typeof Iterator=="function"?Iterator:Object).prototype);return i.next=s(0),i.throw=s(1),i.return=s(2),typeof Symbol=="function"&&(i[Symbol.iterator]=function(){return this}),i;function s(u){return function(c){return l([u,c])}}function l(u){if(o)throw new TypeError("Generator is already executing.");for(;i&&(i=0,u[0]&&(r=0)),r;)try{if(o=1,a&&(n=u[0]&2?a.return:u[0]?a.throw||((n=a.return)&&n.call(a),0):a.next)&&!(n=n.call(a,u[1])).done)return n;switch(a=0,n&&(u=[u[0]&2,n.value]),u[0]){case 0:case 1:n=u;break;case 4:return r.label++,{value:u[1],done:!1};case 5:r.label++,a=u[1],u=[0];continue;case 7:u=r.ops.pop(),r.trys.pop();continue;default:if(n=r.trys,!(n=n.length>0&&n[n.length-1])&&(u[0]===6||u[0]===2)){r=0;continue}if(u[0]===3&&(!n||u[1]>n[0]&&u[1]<n[3])){r.label=u[1];break}if(u[0]===6&&r.label<n[1]){r.label=n[1],n=u;break}if(n&&r.label<n[2]){r.label=n[2],r.ops.push(u);break}n[2]&&r.ops.pop(),r.trys.pop();continue}u=t.call(e,r)}catch(c){u=[6,c],a=0}finally{o=n=0}if(u[0]&5)throw u[1];return{value:u[0]?u[1]:void 0,done:!0}}}function JO(e,t){var r=typeof Symbol=="function"&&e[Symbol.iterator];if(!r)return e;var o=r.call(e),a,n=[],i;try{for(;(t===void 0||t-- >0)&&!(a=o.next()).done;)n.push(a.value)}catch(s){i={error:s}}finally{try{a&&!a.done&&(r=o.return)&&r.call(o)}finally{if(i)throw i.error}}return n}function O4(){for(var e=[],t=0;t<arguments.length;t++)e=e.concat(JO(arguments[t]));return e}var ez=new Map([["aac","audio/aac"],["abw","application/x-abiword"],["arc","application/x-freearc"],["avif","image/avif"],["avi","video/x-msvideo"],["azw","application/vnd.amazon.ebook"],["bin","application/octet-stream"],["bmp","image/bmp"],["bz","application/x-bzip"],["bz2","application/x-bzip2"],["cda","application/x-cdf"],["csh","application/x-csh"],["css","text/css"],["csv","text/csv"],["doc","application/msword"],["docx","application/vnd.openxmlformats-officedocument.wordprocessingml.document"],["eot","application/vnd.ms-fontobject"],["epub","application/epub+zip"],["gz","application/gzip"],["gif","image/gif"],["heic","image/heic"],["heif","image/heif"],["htm","text/html"],["html","text/html"],["ico","image/vnd.microsoft.icon"],["ics","text/calendar"],["jar","application/java-archive"],["jpeg","image/jpeg"],["jpg","image/jpeg"],["js","text/javascript"],["json","application/json"],["jsonld","application/ld+json"],["mid","audio/midi"],["midi","audio/midi"],["mjs","text/javascript"],["mp3","audio/mpeg"],["mp4","video/mp4"],["mpeg","video/mpeg"],["mpkg","application/vnd.apple.installer+xml"],["odp","application/vnd.oasis.opendocument.presentation"],["ods","application/vnd.oasis.opendocument.spreadsheet"],["odt","application/vnd.oasis.opendocument.text"],["oga","audio/ogg"],["ogv","video/ogg"],["ogx","application/ogg"],["opus","audio/opus"],["otf","font/otf"],["png","image/png"],["pdf","application/pdf"],["php","application/x-httpd-php"],["ppt","application/vnd.ms-powerpoint"],["pptx","application/vnd.openxmlformats-officedocument.presentationml.presentation"],["rar","application/vnd.rar"],["rtf","application/rtf"],["sh","application/x-sh"],["svg","image/svg+xml"],["swf","application/x-shockwave-flash"],["tar","application/x-tar"],["tif","image/tiff"],["tiff","image/tiff"],["ts","video/mp2t"],["ttf","font/ttf"],["txt","text/plain"],["vsd","application/vnd.visio"],["wav","audio/wav"],["weba","audio/webm"],["webm","video/webm"],["webp","image/webp"],["woff","font/woff"],["woff2","font/woff2"],["xhtml","application/xhtml+xml"],["xls","application/vnd.ms-excel"],["xlsx","application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"],["xml","application/xml"],["xul","application/vnd.mozilla.xul+xml"],["zip","application/zip"],["7z","application/x-7z-compressed"],["mkv","video/x-matroska"],["mov","video/quicktime"],["msg","application/vnd.ms-outlook"]]);function sc(e,t){var r=tz(e);if(typeof r.path!="string"){var o=e.webkitRelativePath;Object.defineProperty(r,"path",{value:typeof t=="string"?t:typeof o=="string"&&o.length>0?o:e.name,writable:!1,configurable:!1,enumerable:!0})}return r}function tz(e){var t=e.name,r=t&&t.lastIndexOf(".")!==-1;if(r&&!e.type){var o=t.split(".").pop().toLowerCase(),a=ez.get(o);a&&Object.defineProperty(e,"type",{value:a,writable:!1,configurable:!1,enumerable:!0})}return e}var rz=[".DS_Store","Thumbs.db"];function pb(e){return Cl(this,void 0,void 0,function(){return Pl(this,function(t){return ug(e)&&oz(e)?[2,sz(e.dataTransfer,e.type)]:az(e)?[2,nz(e)]:Array.isArray(e)&&e.every(function(r){return"getFile"in r&&typeof r.getFile=="function"})?[2,iz(e)]:[2,[]]})})}function oz(e){return ug(e.dataTransfer)}function az(e){return ug(e)&&ug(e.target)}function ug(e){return typeof e=="object"&&e!==null}function nz(e){return db(e.target.files).map(function(t){return sc(t)})}function iz(e){return Cl(this,void 0,void 0,function(){var t;return Pl(this,function(r){switch(r.label){case 0:return[4,Promise.all(e.map(function(o){return o.getFile()}))];case 1:return t=r.sent(),[2,t.map(function(o){return sc(o)})]}})})}function sz(e,t){return Cl(this,void 0,void 0,function(){var r,o;return Pl(this,function(a){switch(a.label){case 0:return e===null?[2,[]]:e.items?(r=db(e.items).filter(function(n){return n.kind==="file"}),t!=="drop"?[2,r]:[4,Promise.all(r.map(lz))]):[3,2];case 1:return o=a.sent(),[2,z4(U4(o))];case 2:return[2,z4(db(e.files).map(function(n){return sc(n)}))]}})})}function z4(e){return e.filter(function(t){return rz.indexOf(t.name)===-1})}function db(e){if(e===null)return[];for(var t=[],r=0;r<e.length;r++){var o=e[r];t.push(o)}return t}function lz(e){if(typeof e.webkitGetAsEntry!="function")return B4(e);var t=e.webkitGetAsEntry();return t&&t.isDirectory?V4(t):B4(e)}function U4(e){return e.reduce(function(t,r){return O4(t,Array.isArray(r)?U4(r):[r])},[])}function B4(e){var t=e.getAsFile();if(!t)return Promise.reject(e+" is not a File");var r=sc(t);return Promise.resolve(r)}function uz(e){return Cl(this,void 0,void 0,function(){return Pl(this,function(t){return[2,e.isDirectory?V4(e):cz(e)]})})}function V4(e){var t=e.createReader();return new Promise(function(r,o){var a=[];function n(){var i=this;t.readEntries(function(s){return Cl(i,void 0,void 0,function(){var l,u,c;return Pl(this,function(m){switch(m.label){case 0:if(s.length)return[3,5];m.label=1;case 1:return m.trys.push([1,3,,4]),[4,Promise.all(a)];case 2:return l=m.sent(),r(l),[3,4];case 3:return u=m.sent(),o(u),[3,4];case 4:return[3,6];case 5:c=Promise.all(s.map(uz)),a.push(c),n(),m.label=6;case 6:return[2]}})})},function(s){o(s)})}n()})}function cz(e){return Cl(this,void 0,void 0,function(){return Pl(this,function(t){return[2,new Promise(function(r,o){e.file(function(a){var n=sc(a,e.fullPath);r(n)},function(a){o(a)})})]})})}var W4=_(N4());function I4(e,t){var r=Object.keys(e);if(Object.getOwnPropertySymbols){var o=Object.getOwnPropertySymbols(e);t&&(o=o.filter(function(a){return Object.getOwnPropertyDescriptor(e,a).enumerable})),r.push.apply(r,o)}return r}function H4(e){for(var t=1;t<arguments.length;t++){var r=arguments[t]!=null?arguments[t]:{};t%2?I4(Object(r),!0).forEach(function(o){j4(e,o,r[o])}):Object.getOwnPropertyDescriptors?Object.defineProperties(e,Object.getOwnPropertyDescriptors(r)):I4(Object(r)).forEach(function(o){Object.defineProperty(e,o,Object.getOwnPropertyDescriptor(r,o))})}return e}function j4(e,t,r){return t in e?Object.defineProperty(e,t,{value:r,enumerable:!0,configurable:!0,writable:!0}):e[t]=r,e}function G4(e,t){return pz(e)||dz(e,t)||mz(e,t)||fz()}function fz(){throw new TypeError(`Invalid attempt to destructure non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`)}function mz(e,t){if(e){if(typeof e=="string")return L4(e,t);var r=Object.prototype.toString.call(e).slice(8,-1);if(r==="Object"&&e.constructor&&(r=e.constructor.name),r==="Map"||r==="Set")return Array.from(e);if(r==="Arguments"||/^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(r))return L4(e,t)}}function L4(e,t){(t==null||t>e.length)&&(t=e.length);for(var r=0,o=new Array(t);r<t;r++)o[r]=e[r];return o}function dz(e,t){var r=e==null?null:typeof Symbol<"u"&&e[Symbol.iterator]||e["@@iterator"];if(r!=null){var o=[],a=!0,n=!1,i,s;try{for(r=r.call(e);!(a=(i=r.next()).done)&&(o.push(i.value),!(t&&o.length===t));a=!0);}catch(l){n=!0,s=l}finally{try{!a&&r.return!=null&&r.return()}finally{if(n)throw s}}return o}}function pz(e){if(Array.isArray(e))return e}var gz="file-invalid-type",hz="file-too-large",vz="file-too-small",bz="too-many-files";var yz=function(t){t=Array.isArray(t)&&t.length===1?t[0]:t;var r=Array.isArray(t)?"one of ".concat(t.join(", ")):t;return{code:gz,message:"File type must be ".concat(r)}},F4=function(t){return{code:hz,message:"File is larger than ".concat(t," ").concat(t===1?"byte":"bytes")}},Y4=function(t){return{code:vz,message:"File is smaller than ".concat(t," ").concat(t===1?"byte":"bytes")}},q4={code:bz,message:"Too many files"};function hb(e,t){var r=e.type==="application/x-moz-file"||(0,W4.default)(e,t);return[r,r?null:yz(t)]}function vb(e,t,r){if(Tm(e.size))if(Tm(t)&&Tm(r)){if(e.size>r)return[!1,F4(r)];if(e.size<t)return[!1,Y4(t)]}else{if(Tm(t)&&e.size<t)return[!1,Y4(t)];if(Tm(r)&&e.size>r)return[!1,F4(r)]}return[!0,null]}function Tm(e){return e!=null}function X4(e){var t=e.files,r=e.accept,o=e.minSize,a=e.maxSize,n=e.multiple,i=e.maxFiles;return!n&&t.length>1||n&&i>=1&&t.length>i?!1:t.every(function(s){var l=hb(s,r),u=G4(l,1),c=u[0],m=vb(s,o,a),f=G4(m,1),g=f[0];return c&&g})}function Mm(e){return typeof e.isPropagationStopped=="function"?e.isPropagationStopped():typeof e.cancelBubble<"u"?e.cancelBubble:!1}function Om(e){return e.dataTransfer?Array.prototype.some.call(e.dataTransfer.types,function(t){return t==="Files"||t==="application/x-moz-file"}):!!e.target&&!!e.target.files}function bb(e){e.preventDefault()}function xz(e){return e.indexOf("MSIE")!==-1||e.indexOf("Trident/")!==-1}function Sz(e){return e.indexOf("Edge/")!==-1}function Q4(){var e=arguments.length>0&&arguments[0]!==void 0?arguments[0]:window.navigator.userAgent;return xz(e)||Sz(e)}function ya(){for(var e=arguments.length,t=new Array(e),r=0;r<e;r++)t[r]=arguments[r];return function(o){for(var a=arguments.length,n=new Array(a>1?a-1:0),i=1;i<a;i++)n[i-1]=arguments[i];return t.some(function(s){return!Mm(o)&&s&&s.apply(void 0,[o].concat(n)),Mm(o)})}}function $4(){return"showOpenFilePicker"in window}function K4(e){return e=typeof e=="string"?e.split(","):e,[{description:"everything",accept:Array.isArray(e)?e.filter(function(t){return t==="audio/*"||t==="video/*"||t==="image/*"||t==="text/*"||/\w+\/[-+.\w]+/g.test(t)}).reduce(function(t,r){return H4(H4({},t),{},j4({},r,[]))},{}):{}}]}function Z4(e){return e instanceof DOMException&&(e.name==="AbortError"||e.code===e.ABORT_ERR)}function J4(e){return e instanceof DOMException&&(e.name==="SecurityError"||e.code===e.SECURITY_ERR)}var _z=["children"],wz=["open"],Cz=["refKey","role","onKeyDown","onFocus","onBlur","onClick","onDragEnter","onDragOver","onDragLeave","onDrop"],Pz=["refKey","onChange","onClick"];function Az(e){return Dz(e)||Rz(e)||rP(e)||Ez()}function Ez(){throw new TypeError(`Invalid attempt to spread non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`)}function Rz(e){if(typeof Symbol<"u"&&e[Symbol.iterator]!=null||e["@@iterator"]!=null)return Array.from(e)}function Dz(e){if(Array.isArray(e))return xb(e)}function yb(e,t){return Mz(e)||Tz(e,t)||rP(e,t)||kz()}function kz(){throw new TypeError(`Invalid attempt to destructure non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`)}function rP(e,t){if(e){if(typeof e=="string")return xb(e,t);var r=Object.prototype.toString.call(e).slice(8,-1);if(r==="Object"&&e.constructor&&(r=e.constructor.name),r==="Map"||r==="Set")return Array.from(e);if(r==="Arguments"||/^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(r))return xb(e,t)}}function xb(e,t){(t==null||t>e.length)&&(t=e.length);for(var r=0,o=new Array(t);r<t;r++)o[r]=e[r];return o}function Tz(e,t){var r=e==null?null:typeof Symbol<"u"&&e[Symbol.iterator]||e["@@iterator"];if(r!=null){var o=[],a=!0,n=!1,i,s;try{for(r=r.call(e);!(a=(i=r.next()).done)&&(o.push(i.value),!(t&&o.length===t));a=!0);}catch(l){n=!0,s=l}finally{try{!a&&r.return!=null&&r.return()}finally{if(n)throw s}}return o}}function Mz(e){if(Array.isArray(e))return e}function eP(e,t){var r=Object.keys(e);if(Object.getOwnPropertySymbols){var o=Object.getOwnPropertySymbols(e);t&&(o=o.filter(function(a){return Object.getOwnPropertyDescriptor(e,a).enumerable})),r.push.apply(r,o)}return r}function St(e){for(var t=1;t<arguments.length;t++){var r=arguments[t]!=null?arguments[t]:{};t%2?eP(Object(r),!0).forEach(function(o){Sb(e,o,r[o])}):Object.getOwnPropertyDescriptors?Object.defineProperties(e,Object.getOwnPropertyDescriptors(r)):eP(Object(r)).forEach(function(o){Object.defineProperty(e,o,Object.getOwnPropertyDescriptor(r,o))})}return e}function Sb(e,t,r){return t in e?Object.defineProperty(e,t,{value:r,enumerable:!0,configurable:!0,writable:!0}):e[t]=r,e}function cg(e,t){if(e==null)return{};var r=Oz(e,t),o,a;if(Object.getOwnPropertySymbols){var n=Object.getOwnPropertySymbols(e);for(a=0;a<n.length;a++)o=n[a],!(t.indexOf(o)>=0)&&Object.prototype.propertyIsEnumerable.call(e,o)&&(r[o]=e[o])}return r}function Oz(e,t){if(e==null)return{};var r={},o=Object.keys(e),a,n;for(n=0;n<o.length;n++)a=o[n],!(t.indexOf(a)>=0)&&(r[a]=e[a]);return r}var wb=(0,Ae.forwardRef)(function(e,t){var r=e.children,o=cg(e,_z),a=Cb(o),n=a.open,i=cg(a,wz);return(0,Ae.useImperativeHandle)(t,function(){return{open:n}},[n]),Ae.default.createElement(Ae.Fragment,null,r(St(St({},i),{},{open:n})))});wb.displayName="Dropzone";var oP={disabled:!1,getFilesFromEvent:pb,maxSize:1/0,minSize:0,multiple:!0,maxFiles:0,preventDropOnDocument:!0,noClick:!1,noKeyboard:!1,noDrag:!1,noDragEventsBubbling:!1,validator:null,useFsAccessApi:!0};wb.defaultProps=oP;wb.propTypes={children:Je.default.func,accept:Je.default.oneOfType([Je.default.string,Je.default.arrayOf(Je.default.string)]),multiple:Je.default.bool,preventDropOnDocument:Je.default.bool,noClick:Je.default.bool,noKeyboard:Je.default.bool,noDrag:Je.default.bool,noDragEventsBubbling:Je.default.bool,minSize:Je.default.number,maxSize:Je.default.number,maxFiles:Je.default.number,disabled:Je.default.bool,getFilesFromEvent:Je.default.func,onFileDialogCancel:Je.default.func,onFileDialogOpen:Je.default.func,useFsAccessApi:Je.default.bool,onDragEnter:Je.default.func,onDragLeave:Je.default.func,onDragOver:Je.default.func,onDrop:Je.default.func,onDropAccepted:Je.default.func,onDropRejected:Je.default.func,validator:Je.default.func};var _b={isFocused:!1,isFileDialogActive:!1,isDragActive:!1,isDragAccept:!1,isDragReject:!1,draggedFiles:[],acceptedFiles:[],fileRejections:[]};function Cb(){var e=arguments.length>0&&arguments[0]!==void 0?arguments[0]:{},t=St(St({},oP),e),r=t.accept,o=t.disabled,a=t.getFilesFromEvent,n=t.maxSize,i=t.minSize,s=t.multiple,l=t.maxFiles,u=t.onDragEnter,c=t.onDragLeave,m=t.onDragOver,f=t.onDrop,g=t.onDropAccepted,b=t.onDropRejected,v=t.onFileDialogCancel,x=t.onFileDialogOpen,d=t.useFsAccessApi,p=t.preventDropOnDocument,y=t.noClick,S=t.noKeyboard,A=t.noDrag,P=t.noDragEventsBubbling,C=t.validator,k=(0,Ae.useMemo)(function(){return typeof x=="function"?x:tP},[x]),O=(0,Ae.useMemo)(function(){return typeof v=="function"?v:tP},[v]),D=(0,Ae.useRef)(null),z=(0,Ae.useRef)(null),V=(0,Ae.useReducer)(zz,_b),L=yb(V,2),j=L[0],W=L[1],ne=j.isFocused,we=j.isFileDialogActive,Ne=j.draggedFiles,ze=(0,Ae.useRef)(typeof window<"u"&&window.isSecureContext&&d&&$4()),$e=function(){!ze.current&&we&&setTimeout(function(){if(z.current){var ge=z.current.files;ge.length||(W({type:"closeDialog"}),O())}},300)};(0,Ae.useEffect)(function(){return window.addEventListener("focus",$e,!1),function(){window.removeEventListener("focus",$e,!1)}},[z,we,O,ze]);var lr=(0,Ae.useRef)([]),Ho=function(ge){D.current&&D.current.contains(ge.target)||(ge.preventDefault(),lr.current=[])};(0,Ae.useEffect)(function(){return p&&(document.addEventListener("dragover",bb,!1),document.addEventListener("drop",Ho,!1)),function(){p&&(document.removeEventListener("dragover",bb),document.removeEventListener("drop",Ho))}},[D,p]);var Za=(0,Ae.useCallback)(function(F){F.preventDefault(),F.persist(),wi(F),lr.current=[].concat(Az(lr.current),[F.target]),Om(F)&&Promise.resolve(a(F)).then(function(ge){Mm(F)&&!P||(W({draggedFiles:ge,isDragActive:!0,type:"setDraggedFiles"}),u&&u(F))})},[a,u,P]),me=(0,Ae.useCallback)(function(F){F.preventDefault(),F.persist(),wi(F);var ge=Om(F);if(ge&&F.dataTransfer)try{F.dataTransfer.dropEffect="copy"}catch{}return ge&&m&&m(F),!1},[m,P]),ve=(0,Ae.useCallback)(function(F){F.preventDefault(),F.persist(),wi(F);var ge=lr.current.filter(function(oo){return D.current&&D.current.contains(oo)}),gr=ge.indexOf(F.target);gr!==-1&&ge.splice(gr,1),lr.current=ge,!(ge.length>0)&&(W({isDragActive:!1,type:"setDraggedFiles",draggedFiles:[]}),Om(F)&&c&&c(F))},[D,c,P]),Be=(0,Ae.useCallback)(function(F,ge){var gr=[],oo=[];F.forEach(function(ma){var pc=hb(ma,r),Tl=yb(pc,2),Eg=Tl[0],Rg=Tl[1],Dg=vb(ma,i,n),Gm=yb(Dg,2),kg=Gm[0],Tg=Gm[1],Mg=C?C(ma):null;if(Eg&&kg&&!Mg)gr.push(ma);else{var Og=[Rg,Tg];Mg&&(Og=Og.concat(Mg)),oo.push({file:ma,errors:Og.filter(function(bE){return bE})})}}),(!s&&gr.length>1||s&&l>=1&&gr.length>l)&&(gr.forEach(function(ma){oo.push({file:ma,errors:[q4]})}),gr.splice(0)),W({acceptedFiles:gr,fileRejections:oo,type:"setFiles"}),f&&f(gr,oo,ge),oo.length>0&&b&&b(oo,ge),gr.length>0&&g&&g(gr,ge)},[W,s,r,i,n,l,f,g,b,C]),vt=(0,Ae.useCallback)(function(F){F.preventDefault(),F.persist(),wi(F),lr.current=[],Om(F)&&Promise.resolve(a(F)).then(function(ge){Mm(F)&&!P||Be(ge,F)}),W({type:"reset"})},[a,Be,P]),fa=(0,Ae.useCallback)(function(){if(ze.current){W({type:"openDialog"}),k();var F={multiple:s,types:K4(r)};window.showOpenFilePicker(F).then(function(ge){return a(ge)}).then(function(ge){Be(ge,null),W({type:"closeDialog"})}).catch(function(ge){Z4(ge)?(O(ge),W({type:"closeDialog"})):J4(ge)&&(ze.current=!1,z.current&&(z.current.value=null,z.current.click()))});return}z.current&&(W({type:"openDialog"}),k(),z.current.value=null,z.current.click())},[W,k,O,d,Be,r,s]),Ja=(0,Ae.useCallback)(function(F){!D.current||!D.current.isEqualNode(F.target)||(F.key===" "||F.key==="Enter"||F.keyCode===32||F.keyCode===13)&&(F.preventDefault(),fa())},[D,fa]),Hm=(0,Ae.useCallback)(function(){W({type:"focus"})},[]),Se=(0,Ae.useCallback)(function(){W({type:"blur"})},[]),Ge=(0,Ae.useCallback)(function(){y||(Q4()?setTimeout(fa,0):fa())},[y,fa]),Ie=function(ge){return o?null:ge},rr=function(ge){return S?null:Ie(ge)},dc=function(ge){return A?null:Ie(ge)},wi=function(ge){P&&ge.stopPropagation()},pE=(0,Ae.useMemo)(function(){return function(){var F=arguments.length>0&&arguments[0]!==void 0?arguments[0]:{},ge=F.refKey,gr=ge===void 0?"ref":ge,oo=F.role,ma=F.onKeyDown,pc=F.onFocus,Tl=F.onBlur,Eg=F.onClick,Rg=F.onDragEnter,Dg=F.onDragOver,Gm=F.onDragLeave,kg=F.onDrop,Tg=cg(F,Cz);return St(St(Sb({onKeyDown:rr(ya(ma,Ja)),onFocus:rr(ya(pc,Hm)),onBlur:rr(ya(Tl,Se)),onClick:Ie(ya(Eg,Ge)),onDragEnter:dc(ya(Rg,Za)),onDragOver:dc(ya(Dg,me)),onDragLeave:dc(ya(Gm,ve)),onDrop:dc(ya(kg,vt)),role:typeof oo=="string"&&oo!==""?oo:"button"},gr,D),!o&&!S?{tabIndex:0}:{}),Tg)}},[D,Ja,Hm,Se,Ge,Za,me,ve,vt,S,A,o]),gE=(0,Ae.useCallback)(function(F){F.stopPropagation()},[]),hE=(0,Ae.useMemo)(function(){return function(){var F=arguments.length>0&&arguments[0]!==void 0?arguments[0]:{},ge=F.refKey,gr=ge===void 0?"ref":ge,oo=F.onChange,ma=F.onClick,pc=cg(F,Pz),Tl=Sb({accept:r,multiple:s,type:"file",style:{display:"none"},onChange:Ie(ya(oo,vt)),onClick:Ie(ya(ma,gE)),tabIndex:-1},gr,z);return St(St({},Tl),pc)}},[z,r,s,vt,o]),Xb=Ne.length,Qb=Xb>0&&X4({files:Ne,accept:r,minSize:i,maxSize:n,multiple:s,maxFiles:l}),vE=Xb>0&&!Qb;return St(St({},j),{},{isDragAccept:Qb,isDragReject:vE,isFocused:ne&&!o,getRootProps:pE,getInputProps:hE,rootRef:D,inputRef:z,open:Ie(fa)})}function zz(e,t){switch(t.type){case"focus":return St(St({},e),{},{isFocused:!0});case"blur":return St(St({},e),{},{isFocused:!1});case"openDialog":return St(St({},_b),{},{isFileDialogActive:!0});case"closeDialog":return St(St({},e),{},{isFileDialogActive:!1});case"setDraggedFiles":var r=t.isDragActive,o=t.draggedFiles;return St(St({},e),{},{draggedFiles:o,isDragActive:r});case"setFiles":return St(St({},e),{},{acceptedFiles:t.acceptedFiles,fileRejections:t.fileRejections});case"reset":return St({},_b);default:return e}}function tP(){}var Zr=_(N());function Bz(e){let t,r=new Set,o=(u,c)=>{let m=typeof u=="function"?u(t):u;if(m!==t){let f=t;t=c?m:Object.assign({},t,m),r.forEach(g=>g(t,f))}},a=()=>t,n=(u,c=a,m=Object.is)=>{console.warn("[DEPRECATED] Please use `subscribeWithSelector` middleware");let f=c(t);function g(){let b=c(t);if(!m(f,b)){let v=f;u(f=b,v)}}return r.add(g),()=>r.delete(g)},l={setState:o,getState:a,subscribe:(u,c,m)=>c||m?n(u,c,m):(r.add(u),()=>r.delete(u)),destroy:()=>r.clear()};return t=e(o,a,l),l}var Uz=typeof window>"u"||!window.navigator||/ServerSideRendering|^Deno\//.test(window.navigator.userAgent),aP=Uz?Zr.useEffect:Zr.useLayoutEffect;function nP(e){let t=typeof e=="function"?Bz(e):e,r=(o=t.getState,a=Object.is)=>{let[,n]=(0,Zr.useReducer)(x=>x+1,0),i=t.getState(),s=(0,Zr.useRef)(i),l=(0,Zr.useRef)(o),u=(0,Zr.useRef)(a),c=(0,Zr.useRef)(!1),m=(0,Zr.useRef)();m.current===void 0&&(m.current=o(i));let f,g=!1;(s.current!==i||l.current!==o||u.current!==a||c.current)&&(f=o(i),g=!a(m.current,f)),aP(()=>{g&&(m.current=f),s.current=i,l.current=o,u.current=a,c.current=!1});let b=(0,Zr.useRef)(i);aP(()=>{let x=()=>{try{let p=t.getState(),y=l.current(p);u.current(m.current,y)||(s.current=p,m.current=y,n())}catch{c.current=!0,n()}},d=t.subscribe(x);return t.getState()!==b.current&&x(),d},[]);let v=g?f:m.current;return(0,Zr.useDebugValue)(v),v};return Object.assign(r,t),r[Symbol.iterator]=function(){console.warn("[useStore, api] = create() is deprecated and will be removed in v4");let o=[r,t];return{next(){let a=o.length<=0;return{value:o.shift(),done:a}}}},r}var iP=e=>(t,r,o)=>{let a=o.subscribe;return o.subscribe=(i,s,l)=>{let u=i;if(s){let c=l?.equalityFn||Object.is,m=i(o.getState());u=f=>{let g=i(f);if(!c(m,g)){let b=m;s(m=g,b)}},l?.fireImmediately&&s(m,m)}return a(u)},e(t,r,o)};var WP=_(HP());var Db=(...e)=>e.filter(Boolean).join(".");function n9(e){let t=e.split(".");return[t.pop(),t.join(".")||void 0]}function i9(e,t){return Object.entries(P5(e,t)).reduce((r,[,{value:o,disabled:a,key:n}])=>(r[n]=a?void 0:o,r),{})}function s9(e,t){let r=(0,w.useRef)();return(t?as:gl)(e,r.current)||(r.current=e),r.current}function qP(e,t){return(0,w.useMemo)(e,s9(t,!0))}function l9(e){let t=(0,w.useRef)(null),r=(0,w.useRef)(null),o=(0,w.useRef)(!0);return(0,w.useLayoutEffect)(()=>{e||(t.current.style.height="0px",t.current.style.overflow="hidden")},[]),(0,w.useEffect)(()=>{if(o.current){o.current=!1;return}let a,n=t.current,i=()=>{e&&(n.style.removeProperty("height"),n.style.removeProperty("overflow"),r.current.scrollIntoView({behavior:"smooth",block:"nearest"}))};n.addEventListener("transitionend",i,{once:!0});let{height:s}=r.current.getBoundingClientRect();return n.style.height=s+"px",e||(n.style.overflow="hidden",a=window.setTimeout(()=>n.style.height="0px",50)),()=>{n.removeEventListener("transitionend",i),clearTimeout(a)}},[e]),{wrapperRef:t,contentRef:r}}var u9=e=>{let[t,r]=(0,w.useState)(e.getVisiblePaths());return(0,w.useEffect)(()=>{r(e.getVisiblePaths());let o=e.useStore.subscribe(e.getVisiblePaths,r,{equalityFn:gl});return()=>o()},[e]),t};function c9(e,t,r){return e.useStore(a=>{let n=ue(ue({},r),a.data);return i9(n,t)},gl)}function XP(e=3){let t=(0,w.useRef)(null),r=(0,w.useRef)(null),[o,a]=(0,w.useState)(!1),n=(0,w.useCallback)(()=>a(!0),[]),i=(0,w.useCallback)(()=>a(!1),[]);return(0,w.useLayoutEffect)(()=>{if(o){let{bottom:s,top:l,left:u}=t.current.getBoundingClientRect(),{height:c}=r.current.getBoundingClientRect(),m=s+c>window.innerHeight-40?"up":"down";r.current.style.position="fixed",r.current.style.zIndex="10000",r.current.style.left=u+"px",m==="down"?r.current.style.top=s+e+"px":r.current.style.bottom=window.innerHeight-l+e+"px"}},[e,o]),{popinRef:t,wrapperRef:r,shown:o,show:n,hide:i}}f4([m4]);var f9={rgb:"toRgb",hsl:"toHsl",hsv:"toHsv",hex:"toHex"};fo.extend({color:()=>e=>Ur(e).isValid()});var m9=e=>fo().color().test(e);function QP(e,{format:t,hasAlpha:r,isString:o}){let a=f9[t]+(o&&t!=="hex"?"String":""),n=e[a]();return typeof n=="object"&&!r?A5(n,["a"]):n}var $P=(e,t)=>{let r=Ur(e);if(!r.isValid())throw Error("Invalid color");return QP(r,t)},d9=(e,t)=>QP(Ur(e),ue(ue({},t),{},{isString:!0,format:"hex"})),p9=({value:e})=>{let t=c4(e),r=t==="name"?"hex":t,o=typeof e=="object"?"a"in e:t==="hex"&&e.length===8||/^(rgba)|(hsla)|(hsva)/.test(e),a={format:r,hasAlpha:o,isString:typeof e=="string"};return{value:$P(e,a),settings:a}},g9=Object.freeze({__proto__:null,schema:m9,sanitize:$P,format:d9,normalize:p9}),h9=K("div",{position:"relative",boxSizing:"border-box",borderRadius:"$sm",overflow:"hidden",cursor:"pointer",height:"$rowHeight",width:"$rowHeight",backgroundColor:"#fff",backgroundImage:`url('data:image/svg+xml;charset=utf-8,<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill-opacity=".05"><path d="M8 0h8v8H8zM0 8h8v8H0z"/></svg>')`,$inputStyle:"",$hover:"",zIndex:1,variants:{active:{true:{$inputStyle:"$accent1"}}},"&::before":{content:'""',position:"absolute",top:0,bottom:0,right:0,left:0,backgroundColor:"currentColor",zIndex:1}}),v9=K("div",{position:"relative",display:"grid",gridTemplateColumns:"$sizes$rowHeight auto",columnGap:"$colGap",alignItems:"center"}),b9=K("div",{width:"$colorPickerWidth",height:"$colorPickerHeight",".react-colorful":{width:"100%",height:"100%",boxShadow:"$level2",cursor:"crosshair"},".react-colorful__saturation":{borderRadius:"$sm $sm 0 0"},".react-colorful__alpha, .react-colorful__hue":{height:10},".react-colorful__last-control":{borderRadius:"0 0 $sm $sm"},".react-colorful__pointer":{height:12,width:12}});function GP(e,t){return t!=="rgb"?Ur(e).toRgb():e}function y9({value:e,displayValue:t,settings:r,onUpdate:o}){let{emitOnEditStart:a,emitOnEditEnd:n}=$t(),{format:i,hasAlpha:s}=r,{popinRef:l,wrapperRef:u,shown:c,show:m,hide:f}=XP(),g=(0,w.useRef)(0),[b,v]=(0,w.useState)(()=>GP(e,i)),x=s?w4:C4,d=()=>{v(GP(e,i)),m(),a()},p=()=>{f(),n(),window.clearTimeout(g.current)},y=()=>{g.current=window.setTimeout(p,500)};return(0,w.useEffect)(()=>()=>window.clearTimeout(g.current),[]),w.default.createElement(w.default.Fragment,null,w.default.createElement(h9,{ref:l,active:c,onClick:()=>d(),style:{color:t}}),c&&w.default.createElement(rc,null,w.default.createElement(Pm,{onPointerUp:p}),w.default.createElement(b9,{ref:u,onMouseEnter:()=>window.clearTimeout(g.current),onMouseLeave:S=>S.buttons===0&&y()},w.default.createElement(x,{color:b,onChange:o}))))}function x9(){let{value:e,displayValue:t,label:r,onChange:o,onUpdate:a,settings:n}=$t();return w.default.createElement(Kr,{input:!0},w.default.createElement(go,null,r),w.default.createElement(v9,null,w.default.createElement(y9,{value:e,displayValue:t,onChange:o,onUpdate:a,settings:n}),w.default.createElement(Zp,{value:t,onChange:o,onUpdate:a})))}var S9=ue({component:x9},g9);function _9(){let{label:e,displayValue:t,onUpdate:r,settings:o}=$t();return w.default.createElement(Kr,{input:!0},w.default.createElement(go,null,e),w.default.createElement(oc,{value:t,settings:o,onUpdate:r}))}var w9=ue({component:_9},ng(["x","y","z"])),C9=K("div",{$flexCenter:"",position:"relative",backgroundColor:"$elevation3",borderRadius:"$sm",cursor:"pointer",height:"$rowHeight",width:"$rowHeight",touchAction:"none",$draggable:"",$hover:"","&:active":{cursor:"none"},"&::after":{content:'""',backgroundColor:"$accent2",height:4,width:4,borderRadius:2}}),P9=K("div",{$flexCenter:"",width:"$joystickWidth",height:"$joystickHeight",borderRadius:"$sm",boxShadow:"$level2",position:"fixed",zIndex:1e4,overflow:"hidden",$draggable:"",transform:"translate(-50%, -50%)",variants:{isOutOfBounds:{true:{backgroundColor:"$elevation1"},false:{backgroundColor:"$elevation3"}}},"> div":{position:"absolute",$flexCenter:"",borderStyle:"solid",borderWidth:1,borderColor:"$highlight1",backgroundColor:"$elevation3",width:"80%",height:"80%","&::after,&::before":{content:'""',position:"absolute",zindex:10,backgroundColor:"$highlight1"},"&::before":{width:"100%",height:1},"&::after":{height:"100%",width:1}},"> span":{position:"relative",zindex:100,width:10,height:10,backgroundColor:"$accent2",borderRadius:"50%"}});function A9({value:e,settings:t,onUpdate:r}){let o=(0,w.useRef)(),a=(0,w.useRef)(0),n=(0,w.useRef)(0),i=(0,w.useRef)(1),[s,l]=(0,w.useState)(!1),[u,c]=(0,w.useState)(!1),[m,f]=tg(),g=(0,w.useRef)(null),b=(0,w.useRef)(null);(0,w.useLayoutEffect)(()=>{if(s){let{top:V,left:L,width:j,height:W}=g.current.getBoundingClientRect();b.current.style.left=L+j/2+"px",b.current.style.top=V+W/2+"px"}},[s]);let{keys:[v,x],joystick:d}=t,p=d==="invertY"?1:-1,{[v]:{step:y},[x]:{step:S}}=t,A=Mo("sizes","joystickWidth"),P=Mo("sizes","joystickHeight"),C=parseFloat(A)*.8/2,k=parseFloat(P)*.8/2,O=(0,w.useCallback)(()=>{o.current||(c(!0),a.current&&f({x:a.current*C}),n.current&&f({y:n.current*-k}),o.current=window.setInterval(()=>{r(V=>{let L=y*a.current*i.current,j=p*S*n.current*i.current;return Array.isArray(V)?{[v]:V[0]+L,[x]:V[1]+j}:{[v]:V[v]+L,[x]:V[x]+j}})},16))},[C,k,r,f,y,S,v,x,p]),D=(0,w.useCallback)(()=>{window.clearTimeout(o.current),o.current=void 0,c(!1)},[]);(0,w.useEffect)(()=>{function V(L){i.current=Iv(L)}return window.addEventListener("keydown",V),window.addEventListener("keyup",V),()=>{window.clearTimeout(o.current),window.removeEventListener("keydown",V),window.removeEventListener("keyup",V)}},[]);let z=ii(({first:V,active:L,delta:[j,W],movement:[ne,we]})=>{V&&l(!0);let Ne=$r(ne,-C,C),ze=$r(we,-k,k);a.current=Math.abs(ne)>Math.abs(Ne)?Math.sign(ne-Ne):0,n.current=Math.abs(we)>Math.abs(ze)?Math.sign(ze-we):0;let $e=e[v],lr=e[x];L?(a.current||($e+=j*y*i.current,f({x:Ne})),n.current||(lr-=p*W*S*i.current,f({y:ze})),a.current||n.current?O():D(),r({[v]:$e,[x]:lr})):(l(!1),a.current=0,n.current=0,f({x:0,y:0}),D())});return w.default.createElement(C9,xt({ref:g},z()),s&&w.default.createElement(rc,null,w.default.createElement(P9,{ref:b,isOutOfBounds:u},w.default.createElement("div",null),w.default.createElement("span",{ref:m}))))}var E9=K("div",{display:"grid",columnGap:"$colGap",variants:{withJoystick:{true:{gridTemplateColumns:"$sizes$rowHeight auto"},false:{gridTemplateColumns:"auto"}}}});function R9(){let{label:e,displayValue:t,onUpdate:r,settings:o}=$t();return w.default.createElement(Kr,{input:!0},w.default.createElement(go,null,e),w.default.createElement(E9,{withJoystick:!!o.joystick},o.joystick&&w.default.createElement(A9,{value:t,settings:o,onUpdate:r}),w.default.createElement(oc,{value:t,settings:o,onUpdate:r})))}var D9=["joystick"],KP=ng(["x","y"]),k9=e=>{let{joystick:t=!0}=e,r=je(e,D9),{value:o,settings:a}=KP.normalize(r);return{value:o,settings:ue(ue({},a),{},{joystick:t})}},T9=ue(ue({component:R9},KP),{},{normalize:k9}),M9=e=>{if(e!==void 0){if(e instanceof File)try{return URL.createObjectURL(e)}catch{return}if(typeof e=="string"&&e.indexOf("blob:")===0)return e;throw Error("Invalid image format [undefined | blob |\xA0File].")}},O9=(e,t)=>typeof t=="object"&&"image"in t,z9=({image:e})=>({value:e}),B9=Object.freeze({__proto__:null,sanitize:M9,schema:O9,normalize:z9}),U9=K("div",{position:"relative",display:"grid",gridTemplateColumns:"$sizes$rowHeight auto 20px",columnGap:"$colGap",alignItems:"center"}),V9=K("div",{$flexCenter:"",overflow:"hidden",height:"$rowHeight",background:"$elevation3",textAlign:"center",color:"inherit",borderRadius:"$sm",outline:"none",userSelect:"none",cursor:"pointer",$inputStyle:"",$hover:"",$focusWithin:"",$active:"$accent1 $elevation1",variants:{isDragAccept:{true:{$inputStyle:"$accent1",backgroundColor:"$elevation1"}}}}),N9=K("div",{boxSizing:"border-box",borderRadius:"$sm",height:"$rowHeight",width:"$rowHeight",$inputStyle:"",backgroundSize:"cover",backgroundPosition:"center",variants:{hasImage:{true:{cursor:"pointer",$hover:"",$active:""}}}}),I9=K("div",{$flexCenter:"",width:"$imagePreviewWidth",height:"$imagePreviewHeight",borderRadius:"$sm",boxShadow:"$level2",pointerEvents:"none",$inputStyle:"",backgroundSize:"cover",backgroundPosition:"center"}),H9=K("div",{fontSize:"0.8em",height:"100%",padding:"$rowGap $md"}),G9=K("div",{$flexCenter:"",top:"0",right:"0",marginRight:"$sm",height:"100%",cursor:"pointer",variants:{disabled:{true:{color:"$elevation3",cursor:"default"}}},"&::after,&::before":{content:'""',position:"absolute",height:2,width:10,borderRadius:1,backgroundColor:"currentColor"},"&::after":{transform:"rotate(45deg)"},"&::before":{transform:"rotate(-45deg)"}});function L9(){let{label:e,value:t,onUpdate:r,disabled:o}=$t(),{popinRef:a,wrapperRef:n,shown:i,show:s,hide:l}=XP(),u=(0,w.useCallback)(b=>{b.length&&r(b[0])},[r]),c=(0,w.useCallback)(b=>{b.stopPropagation(),r(void 0)},[r]),{getRootProps:m,getInputProps:f,isDragAccept:g}=Cb({maxFiles:1,accept:"image/*",onDrop:u,disabled:o});return w.default.createElement(Kr,{input:!0},w.default.createElement(go,null,e),w.default.createElement(U9,null,w.default.createElement(N9,{ref:a,hasImage:!!t,onPointerDown:()=>!!t&&s(),onPointerUp:l,style:{backgroundImage:t?`url(${t})`:"none"}}),i&&!!t&&w.default.createElement(rc,null,w.default.createElement(Pm,{onPointerUp:l,style:{cursor:"pointer"}}),w.default.createElement(I9,{ref:n,style:{backgroundImage:`url(${t})`}})),w.default.createElement(V9,m({isDragAccept:g}),w.default.createElement("input",f()),w.default.createElement(H9,null,g?"drop image":"click or drop")),w.default.createElement(G9,{onClick:c,disabled:!t})))}var F9=ue({component:L9},B9),LP=fo().number(),Y9=(e,t)=>fo().array().length(2).every.number().test(e)&&fo().schema({min:LP,max:LP}).test(t),dg=e=>({min:e[0],max:e[1]}),ZP=(e,{bounds:[t,r]},o)=>{let a=Array.isArray(e)?dg(e):e,n={min:o[0],max:o[1]},{min:i,max:s}=ue(ue({},n),a);return[$r(Number(i),t,Math.max(t,s)),$r(Number(s),Math.min(r,i),r)]},j9=({value:e,min:t,max:r})=>{let o={min:t,max:r},a=ag(dg(e),{min:o,max:o}),n=[t,r],i=ue(ue({},a),{},{bounds:n});return{value:ZP(dg(e),i,e),settings:i}},W9=Object.freeze({__proto__:null,schema:Y9,format:dg,sanitize:ZP,normalize:j9}),q9=["value","bounds","onDrag"],X9=["bounds"],Q9=K("div",{display:"grid",columnGap:"$colGap",gridTemplateColumns:"auto calc($sizes$numberInputMinWidth * 2 + $space$rowGap)"});function $9(e){let{value:t,bounds:[r,o],onDrag:a}=e,n=je(e,q9),i=(0,w.useRef)(null),s=(0,w.useRef)(null),l=(0,w.useRef)(null),u=(0,w.useRef)(0),c=Mo("sizes","scrubberWidth"),m=ii(({event:b,first:v,xy:[x],movement:[d],memo:p={}})=>{if(v){let{width:S,left:A}=i.current.getBoundingClientRect();u.current=S-parseFloat(c);let P=b?.target===s.current||b?.target===l.current;p.pos=oi((x-A)/S,r,o);let C=Math.abs(p.pos-t.min)-Math.abs(p.pos-t.max);p.key=C<0||C===0&&p.pos<=t.min?"min":"max",P&&(p.pos=t[p.key])}let y=p.pos+oi(d/u.current,0,o-r);return a({[p.key]:F5(y,n[p.key])}),p}),f=`calc(${ai(t.min,r,o)} * (100% - ${c} - 8px) + 4px)`,g=`calc(${1-ai(t.max,r,o)} * (100% - ${c} - 8px) + 4px)`;return w.default.createElement(Xv,xt({ref:i},m()),w.default.createElement(qv,null,w.default.createElement(Qv,{style:{left:f,right:g}})),w.default.createElement(rg,{position:"left",ref:s,style:{left:f}}),w.default.createElement(rg,{position:"right",ref:l,style:{right:g}}))}function K9(){let{label:e,displayValue:t,onUpdate:r,settings:o}=$t(),a=je(o,X9);return w.default.createElement(w.default.Fragment,null,w.default.createElement(Kr,{input:!0},w.default.createElement(go,null,e),w.default.createElement(Q9,null,w.default.createElement($9,xt({value:t},o,{onDrag:r})),w.default.createElement(oc,{value:t,settings:a,onUpdate:r,innerLabelTrim:0}))))}var Z9=ue({component:K9},W9),J9=()=>{let e=new Map;return{on:(t,r)=>{let o=e.get(t);o===void 0&&(o=new Set,e.set(t,o)),o.add(r)},off:(t,r)=>{let o=e.get(t);o!==void 0&&(o.delete(r),o.size===0&&e.delete(t))},emit:(t,...r)=>{let o=e.get(t);if(o!==void 0)for(let a of o)a(...r)}}},eB=["type","value"],tB=["onChange","transient","onEditStart","onEditEnd"],rB=function(){let t=nP(iP(()=>({data:{}}))),r=J9();this.storeId=C5(),this.useStore=t;let o={},a=new Set;this.getVisiblePaths=()=>{let i=this.getData(),s=Object.keys(i),l=[];Object.entries(o).forEach(([c,m])=>{m.render&&s.some(f=>f.indexOf(c)===0)&&!m.render(this.get)&&l.push(c+".")});let u=[];return a.forEach(c=>{c in i&&i[c].__refCount>0&&l.every(m=>c.indexOf(m)===-1)&&(!i[c].render||i[c].render(this.get))&&u.push(c)}),u},this.setOrderedPaths=i=>{i.forEach(s=>a.add(s))},this.orderPaths=i=>(this.setOrderedPaths(i),i),this.disposePaths=i=>{t.setState(s=>{let l=s.data;return i.forEach(u=>{if(u in l){let c=l[u];c.__refCount--,c.__refCount===0&&c.type in mo&&delete l[u]}}),{data:l}})},this.dispose=()=>{t.setState(()=>({data:{}}))},this.getFolderSettings=i=>o[i]||{},this.getData=()=>t.getState().data,this.addData=(i,s)=>{t.setState(l=>{let u=l.data;return Object.entries(i).forEach(([c,m])=>{let f=u[c];if(f){let{type:g,value:b}=m,v=je(m,eB);g!==f.type?Ga(pt.INPUT_TYPE_OVERRIDE,g):((f.__refCount===0||s)&&Object.assign(f,v),f.__refCount++)}else u[c]=ue(ue({},m),{},{__refCount:1})}),{data:u}})},this.setValueAtPath=(i,s,l)=>{t.setState(u=>{let c=u.data;return Nv(c[i],s,i,this,l),{data:c}})},this.setSettingsAtPath=(i,s)=>{t.setState(l=>{let u=l.data;return u[i].settings=ue(ue({},u[i].settings),s),{data:u}})},this.disableInputAtPath=(i,s)=>{t.setState(l=>{let u=l.data;return u[i].disabled=s,{data:u}})},this.set=(i,s)=>{t.setState(l=>{let u=l.data;return Object.entries(i).forEach(([c,m])=>{try{Nv(u[c],m,void 0,void 0,s)}catch{}}),{data:u}})},this.getInput=i=>{try{return this.getData()[i]}catch{Ga(pt.PATH_DOESNT_EXIST,i)}},this.get=i=>{var s;return(s=this.getInput(i))===null||s===void 0?void 0:s.value},this.emitOnEditStart=i=>{r.emit(`onEditStart:${i}`,this.get(i),i,ue(ue({},this.getInput(i)),{},{get:this.get}))},this.emitOnEditEnd=i=>{r.emit(`onEditEnd:${i}`,this.get(i),i,ue(ue({},this.getInput(i)),{},{get:this.get}))},this.subscribeToEditStart=(i,s)=>{let l=`onEditStart:${i}`;return r.on(l,s),()=>r.off(l,s)},this.subscribeToEditEnd=(i,s)=>{let l=`onEditEnd:${i}`;return r.on(l,s),()=>r.off(l,s)};let n=(i,s,l)=>{let u={};return Object.entries(i).forEach(([c,m])=>{if(c==="")return Ga(pt.EMPTY_KEY);let f=Db(s,c);if(m.type===mo.FOLDER){let g=n(m.schema,f,l);Object.assign(u,g),f in o||(o[f]=m.settings)}else if(c in l)Ga(pt.DUPLICATE_KEYS,c,f,l[c].path);else{let g=D5(m,c,f,u);if(g){let{type:b,options:v,input:x}=g,{onChange:d,transient:p,onEditStart:y,onEditEnd:S}=v,A=je(v,tB);u[f]=ue(ue(ue({type:b},A),x),{},{fromPanel:!0}),l[c]={path:f,onChange:d,transient:p,onEditStart:y,onEditEnd:S}}else Ga(pt.UNKNOWN_INPUT,f,m)}}),u};this.getDataFromSchema=i=>{let s={};return[n(i,"",s),s]}},JP=new rB;var oB={collapsed:!1};function E(e,t){return{type:mo.FOLDER,schema:e,settings:ue(ue({},oB),t)}}var aB={disabled:!1};function X(e,t){return{type:mo.BUTTON,onClick:e,settings:ue(ue({},aB),t)}}var FP=e=>"__levaInput"in e,nB=(e,t)=>{let r={},o=t?t.toLowerCase():null;return e.forEach(a=>{let[n,i]=n9(a);(!o||n.toLowerCase().indexOf(o)>-1)&&(0,WP.default)(r,i,{[n]:{__levaInput:!0,path:a}})}),r},iB=["type","label","path","valueKey","value","settings","setValue","disabled"];function sB(e){let{type:t,label:r,path:o,valueKey:a,value:n,settings:i,setValue:s,disabled:l}=e,u=je(e,iB),{displayValue:c,onChange:m,onUpdate:f}=eg({type:t,value:n,settings:i,setValue:s}),g=ri[t].component;return g?w.default.createElement(Hv.Provider,{value:ue({key:a,path:o,id:""+o,label:r,displayValue:c,value:n,onChange:m,onUpdate:f,settings:i,setValue:s,disabled:l},u)},w.default.createElement(L5,{disabled:l},w.default.createElement(g,null))):(Ga(pt.NO_COMPONENT_FOR_TYPE,t,o),null)}var lB=K("button",{display:"block",$reset:"",fontWeight:"$button",height:"$rowHeight",borderStyle:"none",borderRadius:"$sm",backgroundColor:"$elevation1",color:"$highlight1","&:not(:disabled)":{color:"$highlight3",backgroundColor:"$accent2",cursor:"pointer",$hover:"$accent3",$active:"$accent3 $accent1",$focus:""}});function uB({onClick:e,settings:t,label:r}){let o=ni();return w.default.createElement(Kr,null,w.default.createElement(lB,{disabled:t.disabled,onClick:()=>e(o.get)},r))}var cB=K("div",{$flex:"",justifyContent:"flex-end",gap:"$colGap"}),fB=K("button",{$reset:"",cursor:"pointer",borderRadius:"$xs","&:hover":{backgroundColor:"$elevation3"}}),mB=({label:e,opts:t})=>{let r=typeof e=="string"&&e.trim()===""?null:e,o=t;return typeof t.opts=="object"&&(o.label!==void 0&&(r=t.label),o=t.opts),{label:r,opts:o}};function dB(e){let{label:t,opts:r}=mB(e),o=ni();return w.default.createElement(Kr,{input:!!t},t&&w.default.createElement(go,null,t),w.default.createElement(cB,null,Object.entries(r).map(([a,n])=>w.default.createElement(fB,{key:a,onClick:()=>n(o.get)},a))))}var pB=K("canvas",{height:"$monitorHeight",width:"100%",display:"block",borderRadius:"$sm"}),eA=100;function gB(e,t){e.push(t),e.length>eA&&e.shift()}var hB=(0,w.forwardRef)(function({initialValue:e},t){let r=Mo("colors","highlight3"),o=Mo("colors","elevation2"),a=Mo("colors","highlight1"),[n,i]=(0,w.useMemo)(()=>[Ur(a).alpha(.4).toRgbString(),Ur(a).alpha(.1).toRgbString()],[a]),s=(0,w.useRef)([e]),l=(0,w.useRef)(e),u=(0,w.useRef)(e),c=(0,w.useRef)(),m=(0,w.useCallback)((b,v)=>{if(!b)return;let{width:x,height:d}=b,p=new Path2D,y=x/eA,S=d*.05;for(let C=0;C<s.current.length;C++){let k=ai(s.current[C],l.current,u.current),O=y*C,D=d-k*(d-S*2)-S;p.lineTo(O,D)}v.clearRect(0,0,x,d);let A=new Path2D(p);A.lineTo(y*(s.current.length+1),d),A.lineTo(0,d),A.lineTo(0,0);let P=v.createLinearGradient(0,0,0,d);P.addColorStop(0,n),P.addColorStop(1,i),v.fillStyle=P,v.fill(A),v.strokeStyle=o,v.lineJoin="round",v.lineWidth=14,v.stroke(p),v.strokeStyle=r,v.lineWidth=2,v.stroke(p)},[r,o,n,i]),[f,g]=jv(m);return(0,w.useImperativeHandle)(t,()=>({frame:b=>{(l.current===void 0||b<l.current)&&(l.current=b),(u.current===void 0||b>u.current)&&(u.current=b),gB(s.current,b),c.current=requestAnimationFrame(()=>m(f.current,g.current))}}),[f,g,m]),(0,w.useEffect)(()=>()=>cancelAnimationFrame(c.current),[]),w.default.createElement(pB,{ref:f})}),YP=e=>Number.isFinite(e)?e.toPrecision(2):e.toString(),vB=(0,w.forwardRef)(function({initialValue:e},t){let[r,o]=(0,w.useState)(YP(e));return(0,w.useImperativeHandle)(t,()=>({frame:a=>o(YP(a))}),[]),w.default.createElement("div",null,r)});function jP(e){return typeof e=="function"?e():e.current}function bB({label:e,objectOrFn:t,settings:r}){let o=(0,w.useRef)(),a=(0,w.useRef)(jP(t));return(0,w.useEffect)(()=>{let n=window.setInterval(()=>{var i;document.hidden||(i=o.current)===null||i===void 0||i.frame(jP(t))},r.interval);return()=>window.clearInterval(n)},[t,r.interval]),w.default.createElement(Kr,{input:!0},w.default.createElement(go,{align:"top"},e),r.graph?w.default.createElement(hB,{ref:o,initialValue:a.current}):w.default.createElement(vB,{ref:o,initialValue:a.current}))}var yB=["type","label","key"],xB={[mo.BUTTON]:uB,[mo.BUTTON_GROUP]:dB,[mo.MONITOR]:bB},SB=w.default.memo(({path:e})=>{let[t,{set:r,setSettings:o,disable:a,storeId:n,emitOnEditStart:i,emitOnEditEnd:s}]=Wv(e);if(!t)return null;let{type:l,label:u,key:c}=t,m=je(t,yB);if(l in mo){let f=xB[l];return w.default.createElement(f,xt({label:u,path:e},m))}return l in ri?w.default.createElement(sB,xt({key:n+e,type:l,label:u,storeId:n,path:e,valueKey:c,setValue:r,setSettings:o,disable:a,emitOnEditStart:i,emitOnEditEnd:s},m)):(_5(pt.UNSUPPORTED_INPUT,l,e),null)});function _B({toggle:e,toggled:t,name:r}){return w.default.createElement(H5,{onClick:()=>e()},w.default.createElement(Jp,{toggled:t}),w.default.createElement("div",null,r))}var wB=({name:e,path:t,tree:r})=>{let o=ni(),a=Db(t,e),{collapsed:n,color:i}=o.getFolderSettings(a),[s,l]=(0,w.useState)(!n),u=(0,w.useRef)(null),c=Mo("colors","folderWidgetColor"),m=Mo("colors","folderTextColor");return(0,w.useLayoutEffect)(()=>{u.current.style.setProperty("--leva-colors-folderWidgetColor",i||c),u.current.style.setProperty("--leva-colors-folderTextColor",i||m)},[i,c,m]),w.default.createElement(Cm,{ref:u},w.default.createElement(_B,{name:e,toggled:s,toggle:()=>l(f=>!f)}),w.default.createElement(tA,{parent:a,tree:r,toggled:s}))},tA=w.default.memo(({isRoot:e=!1,fill:t=!1,flat:r=!1,parent:o,tree:a,toggled:n})=>{let{wrapperRef:i,contentRef:s}=l9(n),l=ni(),u=([m,f])=>{var g;return(FP(f)?(g=l.getInput(f.path))===null||g===void 0?void 0:g.order:l.getFolderSettings(Db(o,m)).order)||0},c=Object.entries(a).sort((m,f)=>u(m)-u(f));return w.default.createElement(Xp,{ref:i,isRoot:e,fill:t,flat:r},w.default.createElement(Fv,{ref:s,isRoot:e,toggled:n},c.map(([m,f])=>FP(f)?w.default.createElement(SB,{key:f.path,valueKey:f.valueKey,path:f.path}):w.default.createElement(wB,{key:m,name:m,path:o,tree:f}))))}),CB=K("div",{position:"relative",fontFamily:"$mono",fontSize:"$root",color:"$rootText",backgroundColor:"$elevation1",variants:{fill:{false:{position:"fixed",top:"10px",right:"10px",zIndex:1e3,width:"$rootWidth"},true:{position:"relative",width:"100%"}},flat:{false:{borderRadius:"$lg",boxShadow:"$level1"}},oneLineLabels:{true:{[`${Yv}`]:{gridTemplateColumns:"auto",gridAutoColumns:"minmax(max-content, 1fr)",gridAutoRows:"minmax($sizes$rowHeight), auto)",rowGap:0,columnGap:0,marginTop:"$rowGap"}}},hideTitleBar:{true:{$$titleBarHeight:"0px"},false:{$$titleBarHeight:"$sizes$titleBarHeight"}}},"&,*,*:after,*:before":{boxSizing:"border-box"},"*::selection":{backgroundColor:"$accent2"}}),rA=40,pg=K("i",{$flexCenter:"",width:rA,userSelect:"none",cursor:"pointer","> svg":{fill:"$highlight1",transition:"transform 350ms ease, fill 250ms ease"},"&:hover > svg":{fill:"$highlight3"},variants:{active:{true:{"> svg":{fill:"$highlight2"}}}}}),PB=K("div",{display:"flex",alignItems:"stretch",justifyContent:"space-between",height:"$titleBarHeight",variants:{mode:{drag:{cursor:"grab"}}}}),AB=K("div",{$flex:"",position:"relative",width:"100%",overflow:"hidden",transition:"height 250ms ease",color:"$highlight3",paddingLeft:"$md",[`> ${pg}`]:{height:30},variants:{toggled:{true:{height:30},false:{height:0}}}}),EB=K("input",{$reset:"",flex:1,position:"relative",height:30,width:"100%",backgroundColor:"transparent",fontSize:"10px",borderRadius:"$root","&:focus":{},"&::placeholder":{color:"$highlight2"}}),RB=K("div",{touchAction:"none",$flexCenter:"",flex:1,"> svg":{fill:"$highlight1"},color:"$highlight1",variants:{drag:{true:{$draggable:"","> svg":{transition:"fill 250ms ease"},"&:hover":{color:"$highlight3"},"&:hover > svg":{fill:"$highlight3"}}},filterEnabled:{false:{paddingRight:rA}}}}),DB=w.default.forwardRef(({setFilter:e,toggle:t},r)=>{let[o,a]=(0,w.useState)(""),n=(0,w.useMemo)(()=>Qp(e,250),[e]),i=()=>{e(""),a("")},s=l=>{let u=l.currentTarget.value;t(!0),a(u)};return(0,w.useEffect)(()=>{n(o)},[o,n]),w.default.createElement(w.default.Fragment,null,w.default.createElement(EB,{ref:r,value:o,placeholder:"[Open filter with CMD+SHIFT+L]",onPointerDown:l=>l.stopPropagation(),onChange:s}),w.default.createElement(pg,{onClick:()=>i(),style:{visibility:o?"visible":"hidden"}},w.default.createElement("svg",{xmlns:"http://www.w3.org/2000/svg",height:"14",width:"14",viewBox:"0 0 20 20",fill:"currentColor"},w.default.createElement("path",{fillRule:"evenodd",d:"M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z",clipRule:"evenodd"}))))});function kB({setFilter:e,onDrag:t,onDragStart:r,onDragEnd:o,toggle:a,toggled:n,title:i,drag:s,filterEnabled:l,from:u}){let[c,m]=(0,w.useState)(!1),f=(0,w.useRef)(null);(0,w.useEffect)(()=>{var b,v;c?(b=f.current)===null||b===void 0||b.focus():(v=f.current)===null||v===void 0||v.blur()},[c]);let g=ii(({offset:[b,v],first:x,last:d})=>{t({x:b,y:v}),x&&r({x:b,y:v}),d&&o({x:b,y:v})},{filterTaps:!0,from:({offset:[b,v]})=>[u?.x||b,u?.y||v]});return(0,w.useEffect)(()=>{let b=v=>{v.key==="L"&&v.shiftKey&&v.metaKey&&m(x=>!x)};return window.addEventListener("keydown",b),()=>window.removeEventListener("keydown",b)},[]),w.default.createElement(w.default.Fragment,null,w.default.createElement(PB,{mode:s?"drag":void 0},w.default.createElement(pg,{active:!n,onClick:()=>a()},w.default.createElement(Jp,{toggled:n,width:12,height:8})),w.default.createElement(RB,xt({},s?g():{},{drag:s,filterEnabled:l}),i===void 0&&s?w.default.createElement("svg",{width:"20",height:"10",viewBox:"0 0 28 14",xmlns:"http://www.w3.org/2000/svg"},w.default.createElement("circle",{cx:"2",cy:"2",r:"2"}),w.default.createElement("circle",{cx:"14",cy:"2",r:"2"}),w.default.createElement("circle",{cx:"26",cy:"2",r:"2"}),w.default.createElement("circle",{cx:"2",cy:"12",r:"2"}),w.default.createElement("circle",{cx:"14",cy:"12",r:"2"}),w.default.createElement("circle",{cx:"26",cy:"12",r:"2"})):i),l&&w.default.createElement(pg,{active:c,onClick:()=>m(b=>!b)},w.default.createElement("svg",{xmlns:"http://www.w3.org/2000/svg",height:"20",viewBox:"0 0 20 20"},w.default.createElement("path",{d:"M9 9a2 2 0 114 0 2 2 0 01-4 0z"}),w.default.createElement("path",{fillRule:"evenodd",d:"M10 18a8 8 0 100-16 8 8 0 000 16zm1-13a4 4 0 00-3.446 6.032l-2.261 2.26a1 1 0 101.414 1.415l2.261-2.261A4 4 0 1011 5z",clipRule:"evenodd"})))),w.default.createElement(AB,{toggled:c},w.default.createElement(DB,{ref:f,setFilter:e,toggle:a})))}var TB=["store","hidden","theme","collapsed"];function MB(e){let{store:t,hidden:r=!1,theme:o,collapsed:a=!1}=e,n=je(e,TB),i=qP(()=>N5(o),[o]),[s,l]=(0,w.useState)(!a),u=typeof a=="object"?!a.collapsed:s,c=(0,w.useMemo)(()=>typeof a=="object"?m=>{typeof m=="function"?a.onChange(!m(!a.collapsed)):a.onChange(!m)}:l,[a]);return!t||r?null:w.default.createElement($p.Provider,{value:i},w.default.createElement(OB,xt({store:t},n,{toggled:u,setToggle:c,rootClass:i.className})))}var OB=w.default.memo(({store:e,rootClass:t,fill:r=!1,flat:o=!1,neverHide:a=!1,oneLineLabels:n=!1,titleBar:i={title:void 0,drag:!0,filter:!0,position:void 0,onDrag:void 0,onDragStart:void 0,onDragEnd:void 0},hideCopyButton:s=!1,toggled:l,setToggle:u})=>{var c,m;let f=u9(e),[g,b]=(0,w.useState)(""),v=(0,w.useMemo)(()=>nB(f,g),[f,g]),[x,d]=tg(),p=a||f.length>0,y=typeof i=="object"&&i.title||void 0,S=typeof i=="object"&&(c=i.drag)!==null&&c!==void 0?c:!0,A=typeof i=="object"&&(m=i.filter)!==null&&m!==void 0?m:!0,P=typeof i=="object"&&i.position||void 0,C=typeof i=="object"&&i.onDrag||void 0,k=typeof i=="object"&&i.onDragStart||void 0,O=typeof i=="object"&&i.onDragEnd||void 0;return w.default.useEffect(()=>{d({x:P?.x,y:P?.y})},[P,d]),V5(),w.default.createElement(Lv.Provider,{value:{hideCopyButton:s}},w.default.createElement(CB,{ref:x,className:t,fill:r,flat:o,oneLineLabels:n,hideTitleBar:!i,style:{display:p?"block":"none"}},i&&w.default.createElement(kB,{onDrag:D=>{d(D),C?.(D)},onDragStart:D=>k?.(D),onDragEnd:D=>O?.(D),setFilter:b,toggle:D=>u(z=>D??!z),toggled:l,title:y,drag:S,filterEnabled:A,from:P}),p&&w.default.createElement(Gv.Provider,{value:e},w.default.createElement(tA,{isRoot:!0,fill:r,flat:o,tree:v,toggled:l}))))}),zB=["isRoot"],gg=!1,Al=null;function kb(e){let{isRoot:t=!1}=e,r=je(e,zB);return(0,w.useEffect)(()=>(gg=!0,!t&&Al&&(Al.remove(),Al=null),()=>{t||(gg=!1)}),[t]),w.default.createElement(MB,xt({store:JP},r))}function BB(e){(0,w.useEffect)(()=>{e&&!gg&&(Al||(Al=document.getElementById("leva__root")||Object.assign(document.createElement("div"),{id:"leva__root"}),document.body&&(document.body.appendChild(Al),T5(w.default.createElement(kb,{isRoot:!0}),Al))),gg=!0)},[e])}function UB(e,t,r,o,a){let n,i,s,l,u;return typeof e=="string"?(i=e,n=t,Array.isArray(r)?u=r:r&&("store"in r?(l=r,u=o):(s=r,Array.isArray(o)?u=o:(l=o,u=a)))):(n=e,Array.isArray(t)?u=t:(l=t,u=r)),{schema:n,folderName:i,folderSettings:s,hookSettings:l,deps:u||[]}}function I(e,t,r,o,a){let{folderName:n,schema:i,folderSettings:s,hookSettings:l,deps:u}=UB(e,t,r,o,a),c=typeof i=="function",m=(0,w.useRef)(!1),f=(0,w.useRef)(!0),g=qP(()=>{m.current=!0;let z=typeof i=="function"?i():i;return n?{[n]:E(z,s)}:z},u),b=!(l!=null&&l.store);BB(b);let[v]=(0,w.useState)(()=>l?.store||JP),[x,d]=(0,w.useMemo)(()=>v.getDataFromSchema(g),[v,g]),[p,y,S,A,P]=(0,w.useMemo)(()=>{let z=[],V=[],L={},j={},W={};return Object.values(d).forEach(({path:ne,onChange:we,onEditStart:Ne,onEditEnd:ze,transient:$e})=>{z.push(ne),we?(L[ne]=we,$e||V.push(ne)):V.push(ne),Ne&&(j[ne]=Ne),ze&&(W[ne]=ze)}),[z,V,L,j,W]},[d]),C=(0,w.useMemo)(()=>v.orderPaths(p),[p,v]),k=c9(v,y,x),O=(0,w.useCallback)(z=>{let V=Object.entries(z).reduce((L,[j,W])=>Object.assign(L,{[d[j].path]:W}),{});v.set(V,!1)},[v,d]),D=(0,w.useCallback)(z=>v.get(d[z].path),[v,d]);return(0,w.useEffect)(()=>{let z=!f.current&&m.current;return v.addData(x,z),f.current=!1,m.current=!1,()=>v.disposePaths(C)},[v,C,x]),(0,w.useEffect)(()=>{let z=[];return Object.entries(S).forEach(([V,L])=>{L(v.get(V),V,ue({initial:!0,get:v.get},v.getInput(V)));let j=v.useStore.subscribe(W=>{let ne=W.data[V];return[ne.disabled?void 0:ne.value,ne]},([W,ne])=>L(W,V,ue({initial:!1,get:v.get},ne)),{equalityFn:gl});z.push(j)}),()=>z.forEach(V=>V())},[v,S]),(0,w.useEffect)(()=>{let z=[];return Object.entries(A).forEach(([V,L])=>z.push(v.subscribeToEditStart(V,L))),Object.entries(P).forEach(([V,L])=>z.push(v.subscribeToEditEnd(V,L))),()=>z.forEach(V=>V())},[A,P,v]),c?[k,O,D]:k}La(po.SELECT,j5);La(po.IMAGE,F9);La(po.NUMBER,Y5);La(po.COLOR,S9);La(po.STRING,W5);La(po.BOOLEAN,q5);La(po.INTERVAL,Z9);La(po.VECTOR3D,w9);La(po.VECTOR2D,T9);var oA=_(N());function Z(e,t,r){(0,oA.useEffect)(()=>{window.location.hash||Y(e,t,r)},[r])}function Y(e,t,r,o){let a={};for(let[n,i]of Object.entries(r))n in e&&(a[n]=i);if(t(a),r.image&&typeof r.image=="string"&&o){let n=new Image;n.src=r.image,n.onload=()=>{o(n)}}}var vA=_(N());var VB=(e,t)=>{if(typeof e=="number"){if(t===3)return{mode:"rgb",r:(e>>8&15|e>>4&240)/255,g:(e>>4&15|e&240)/255,b:(e&15|e<<4&240)/255};if(t===4)return{mode:"rgb",r:(e>>12&15|e>>8&240)/255,g:(e>>8&15|e>>4&240)/255,b:(e>>4&15|e&240)/255,alpha:(e&15|e<<4&240)/255};if(t===6)return{mode:"rgb",r:(e>>16&255)/255,g:(e>>8&255)/255,b:(e&255)/255};if(t===8)return{mode:"rgb",r:(e>>24&255)/255,g:(e>>16&255)/255,b:(e>>8&255)/255,alpha:(e&255)/255}}},aA=VB;var NB=/^#?([0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{4}|[0-9a-f]{3})$/i,IB=e=>{let t;return(t=e.match(NB))?aA(parseInt(t[1],16),t[1].length):void 0},Tb=IB;var xa="([+-]?\\d*\\.?\\d+(?:[eE][+-]?\\d+)?)",tW=`(?:${xa}|none)`,Mb=`${xa}%`,rW=`(?:${xa}%|none)`,nA=`(?:${xa}%|${xa})`,HB=`(?:${xa}%|${xa}|none)`,iA=`(?:${xa}(deg|grad|rad|turn)|${xa})`,oW=`(?:${xa}(deg|grad|rad|turn)|${xa}|none)`,Ob="\\s*,\\s*";var aW=new RegExp("^"+HB+"$");var GB=(e,t)=>e===void 0?void 0:typeof e!="object"?lA(e):e.mode!==void 0?e:t?{...e,mode:t}:void 0,sA=GB;var LB=(e="rgb")=>t=>(t=sA(t,e))!==void 0?t.mode===e?t:lc[t.mode][e]?lc[t.mode][e](t):e==="rgb"?lc[t.mode].rgb(t):lc.rgb[e](lc[t.mode].rgb(t)):void 0,zb=LB;var lc={},FB={},Bb=[],uA={};var cA=e=>FB[e];var Ub=/[^\x00-\x7F]|[a-zA-Z_]/,YB=/[^\x00-\x7F]|[-\w]/,Ee={Function:"function",Ident:"ident",Number:"number",Percentage:"percentage",ParenClose:")",None:"none",Hue:"hue",Alpha:"alpha"},fe=0;function hg(e){let t=e[fe],r=e[fe+1];return t==="-"||t==="+"?/\d/.test(r)||r==="."&&/\d/.test(e[fe+2]):t==="."?/\d/.test(r):/\d/.test(t)}function Vb(e){if(fe>=e.length)return!1;let t=e[fe];if(Ub.test(t))return!0;if(t==="-"){if(e.length-fe<2)return!1;let r=e[fe+1];return!!(r==="-"||Ub.test(r))}return!1}var jB={deg:1,rad:180/Math.PI,grad:9/10,turn:360};function zm(e){let t="";if((e[fe]==="-"||e[fe]==="+")&&(t+=e[fe++]),t+=vg(e),e[fe]==="."&&/\d/.test(e[fe+1])&&(t+=e[fe++]+vg(e)),(e[fe]==="e"||e[fe]==="E")&&((e[fe+1]==="-"||e[fe+1]==="+")&&/\d/.test(e[fe+2])?t+=e[fe++]+e[fe++]+vg(e):/\d/.test(e[fe+1])&&(t+=e[fe++]+vg(e))),Vb(e)){let r=bg(e);return r==="deg"||r==="rad"||r==="turn"||r==="grad"?{type:Ee.Hue,value:t*jB[r]}:void 0}return e[fe]==="%"?(fe++,{type:Ee.Percentage,value:+t}):{type:Ee.Number,value:+t}}function vg(e){let t="";for(;/\d/.test(e[fe]);)t+=e[fe++];return t}function bg(e){let t="";for(;fe<e.length&&YB.test(e[fe]);)t+=e[fe++];return t}function WB(e){let t=bg(e);return e[fe]==="("?(fe++,{type:Ee.Function,value:t}):t==="none"?{type:Ee.None,value:void 0}:{type:Ee.Ident,value:t}}function qB(e=""){let t=e.trim(),r=[],o;for(fe=0;fe<t.length;){if(o=t[fe++],o===`
`||o==="	"||o===" "){for(;fe<t.length&&(t[fe]===`
`||t[fe]==="	"||t[fe]===" ");)fe++;continue}if(o===",")return;if(o===")"){r.push({type:Ee.ParenClose});continue}if(o==="+"){if(fe--,hg(t)){r.push(zm(t));continue}return}if(o==="-"){if(fe--,hg(t)){r.push(zm(t));continue}if(Vb(t)){r.push({type:Ee.Ident,value:bg(t)});continue}return}if(o==="."){if(fe--,hg(t)){r.push(zm(t));continue}return}if(o==="/"){for(;fe<t.length&&(t[fe]===`
`||t[fe]==="	"||t[fe]===" ");)fe++;let a;if(hg(t)&&(a=zm(t),a.type!==Ee.Hue)){r.push({type:Ee.Alpha,value:a});continue}if(Vb(t)&&bg(t)==="none"){r.push({type:Ee.Alpha,value:{type:Ee.None,value:void 0}});continue}return}if(/\d/.test(o)){fe--,r.push(zm(t));continue}if(Ub.test(o)){fe--,r.push(WB(t));continue}return}return r}function XB(e){e._i=0;let t=e[e._i++];if(!t||t.type!==Ee.Function||t.value!=="color"||(t=e[e._i++],t.type!==Ee.Ident))return;let r=uA[t.value];if(!r)return;let o={mode:r},a=fA(e,!1);if(!a)return;let n=cA(r).channels;for(let i=0,s,l;i<n.length;i++)s=a[i],l=n[i],s.type!==Ee.None&&(o[l]=s.type===Ee.Number?s.value:s.value/100,l==="alpha"&&(o[l]=Math.max(0,Math.min(1,o[l]))));return o}function fA(e,t){let r=[],o;for(;e._i<e.length;){if(o=e[e._i++],o.type===Ee.None||o.type===Ee.Number||o.type===Ee.Alpha||o.type===Ee.Percentage||t&&o.type===Ee.Hue){r.push(o);continue}if(o.type===Ee.ParenClose){if(e._i<e.length)return;continue}return}if(!(r.length<3||r.length>4)){if(r.length===4){if(r[3].type!==Ee.Alpha)return;r[3]=r[3].value}return r.length===3&&r.push({type:Ee.None,value:void 0}),r.every(a=>a.type!==Ee.Alpha)?r:void 0}}function QB(e,t){e._i=0;let r=e[e._i++];if(!r||r.type!==Ee.Function)return;let o=fA(e,t);if(o)return o.unshift(r.value),o}var $B=e=>{if(typeof e!="string")return;let t=qB(e),r=t?QB(t,!0):void 0,o,a=0,n=Bb.length;for(;a<n;)if((o=Bb[a++](e,r))!==void 0)return o;return t?XB(t):void 0},lA=$B;var KB=e=>(e=e%360)<0?e+360:e,mA=KB;function yg({h:e,s:t,l:r,alpha:o}){e=mA(e!==void 0?e:0),t===void 0&&(t=0),r===void 0&&(r=0);let a=r+t*(r<.5?r:1-r),n=a-(a-r)*2*Math.abs(e/60%2-1),i;switch(Math.floor(e/60)){case 0:i={r:a,g:n,b:2*r-a};break;case 1:i={r:n,g:a,b:2*r-a};break;case 2:i={r:2*r-a,g:a,b:n};break;case 3:i={r:2*r-a,g:n,b:a};break;case 4:i={r:n,g:2*r-a,b:a};break;case 5:i={r:a,g:2*r-a,b:n};break;default:i={r:2*r-a,g:2*r-a,b:2*r-a}}return i.mode="rgb",o!==void 0&&(i.alpha=o),i}function Bm({r:e,g:t,b:r,alpha:o}){e===void 0&&(e=0),t===void 0&&(t=0),r===void 0&&(r=0);let a=Math.max(e,t,r),n=Math.min(e,t,r),i={mode:"hsl",s:a===n?0:(a-n)/(1-Math.abs(a+n-1)),l:.5*(a+n)};return a-n!==0&&(i.h=(a===e?(t-r)/(a-n)+(t<r)*6:a===t?(r-e)/(a-n)+2:(e-t)/(a-n)+4)*60),o!==void 0&&(i.alpha=o),i}var ZB=(e,t)=>{switch(t){case"deg":return+e;case"rad":return e/Math.PI*180;case"grad":return e/10*9;case"turn":return e*360}},dA=ZB;var JB=new RegExp(`^hsla?\\(\\s*${iA}${Ob}${Mb}${Ob}${Mb}\\s*(?:,\\s*${nA}\\s*)?\\)$`),e7=e=>{let t=e.match(JB);if(!t)return;let r={mode:"hsl"};return t[3]!==void 0?r.h=+t[3]:t[1]!==void 0&&t[2]!==void 0&&(r.h=dA(t[1],t[2])),t[4]!==void 0&&(r.s=Math.min(Math.max(0,t[4]/100),1)),t[5]!==void 0&&(r.l=Math.min(Math.max(0,t[5]/100),1)),t[6]!==void 0?r.alpha=Math.max(0,Math.min(1,t[6]/100)):t[7]!==void 0&&(r.alpha=Math.max(0,Math.min(1,+t[7]))),r},Nb=e7;function t7(e,t){if(!t||t[0]!=="hsl"&&t[0]!=="hsla")return;let r={mode:"hsl"},[,o,a,n,i]=t;if(o.type!==Ee.None){if(o.type===Ee.Percentage)return;r.h=o.value}if(a.type!==Ee.None){if(a.type===Ee.Hue)return;r.s=a.value/100}if(n.type!==Ee.None){if(n.type===Ee.Hue)return;r.l=n.value/100}return i.type!==Ee.None&&(r.alpha=Math.min(1,Math.max(0,i.type===Ee.Number?i.value:i.value/100))),r}var Ib=t7;var r7=(e,t)=>Math.round(e*(t=Math.pow(10,t)))/t,o7=(e=4)=>t=>typeof t=="number"?r7(t,e):t,pA=o7;var EW=pA(2),a7=e=>Math.max(0,Math.min(1,e||0)),xg=e=>Math.round(a7(e)*255),RW=zb("rgb"),DW=zb("hsl"),Sg=e=>{if(e===void 0)return;let t=xg(e.r),r=xg(e.g),o=xg(e.b);return"#"+(1<<24|t<<16|r<<8|o).toString(16).slice(1)},Hb=e=>{if(e===void 0)return;let t=xg(e.alpha!==void 0?e.alpha:1);return Sg(e)+(256|t).toString(16).slice(1)};var gA=e=>{let t=Math.round(e.h??0),r=Math.round((e.s??0)*100),o=Math.round((e.l??0)*100),a=Math.round((e.alpha??1)*100)/100;return`hsla(${t}, ${r}%, ${o}%, ${a})`},H=e=>{if(e.startsWith("hsla"))return e;let[t,r,o,a]=U(e),n={mode:"rgb",r:t,g:r,b:o,alpha:a},i=Bm(n);if(!i)throw new Error(`Invalid RGB color: ${JSON.stringify(n)}`);return gA(i)},uc=e=>{let t=Ib(e)||Nb(e);if(!t)throw new Error(`Invalid HSL string: ${e}`);let r=yg(t);if(!r)throw new Error(`Invalid HSL color: ${JSON.stringify(t)}`);return r.alpha!==void 0&&r.alpha!==1?Hb(r):Sg(r)},Gb=e=>{let t=Tb(e);if(!t)throw new Error(`Invalid Hex string: ${e}`);let r=Bm(t);if(!r)throw new Error(`Invalid RGB color: ${JSON.stringify(t)}`);return gA(r)};var hA=e=>typeof e=="string"&&/^(#|rgba?\(|hsla?\()/i.test(e),bA=(e,t)=>Array.isArray(e)&&Array.isArray(t)?e.length===t.length&&e.every((r,o)=>bA(r,t[o])):hA(e)&&hA(t)?H(e)===H(t):e===t,J=(e,t)=>{let r=e.find(({params:o})=>Object.entries(o).every(([a,n])=>t[a]===void 0||bA(n,t[a])))?.name;(0,vA.useEffect)(()=>{let o=document.querySelector("[data-leva-container]");if(!o)return;let a=()=>{o.querySelectorAll("button").forEach(i=>{let s=i.textContent===r;i.hasAttribute("data-selected-preset")!==s&&i.toggleAttribute("data-selected-preset",s)})};a();let n=new MutationObserver(a);return n.observe(o,{childList:!0,subtree:!0}),()=>n.disconnect()},[r])};var ee=e=>{for(let t of Object.keys(e))(t==="default"||t.match(/^[A-Z]/))&&delete e[t]};var si=_(N());function Me({defaultColors:e,maxColorCount:t}){let r=(0,si.useRef)(!0),[o,a]=(0,si.useState)(()=>Object.fromEntries(e.map((m,f)=>[`color${f+1}`,H(m)]))),[{colorCount:n},i]=I(()=>({Colors:E({colorCount:{value:Object.values(o).length,min:1,max:t,step:1}})}));(0,si.useLayoutEffect)(()=>{i({colorCount:Object.values(o).length})},[o,i]);let[s,l]=I(()=>{let m={};for(let f=0;f<n;f++)m[`color${f+1}`]={value:o[f]?H(o[f]):`hsla(${40*f%360}, 60%, 50%, 1)`};return{Colors:E(m)}},[n]);(0,si.useLayoutEffect)(()=>{Object.values(o).length===n&&r.current&&Y(o,l,o)},[o,n,l]),(0,si.useEffect)(()=>{Object.values(o).length===n&&r.current&&(Y(o,l,o),r.current=!1)},[o,n,l]);let u=m=>{r.current=!0,a(Object.fromEntries(m.map((f,g)=>[`color${g+1}`,H(f)])))};return{colors:Object.values(s),setColors:u}}var se={speed:{name:"speed",type:"number",description:"Controls how fast the animation runs. speed=0 stops the animation loop, and speed=1 defines frame prop as timestamp in milliseconds"},frame:{name:"frame",type:"number",description:"Starting point of the animation. When speed=1, this value is treated as start time in milliseconds (try large frame values to see the difference). When speed=0 frame fully defines the state of static shader"},scale:{name:"scale",type:"number",min:0,description:"Overall zoom level of the graphics"},rotation:{name:"rotation",type:"number",recommendedRange:[-360,360],description:"Overall rotation angle of the graphics"},offsetX:{name:"offsetX",type:"number",recommendedRange:[-1,1],description:"Horizontal offset of the graphics center"},offsetY:{name:"offsetY",type:"number",recommendedRange:[-1,1],description:"Vertical offset of the graphics center"},width:{name:"width",type:"number | string",description:"CSS width style of the shader element"},height:{name:"height",type:"number | string",description:"CSS height style of the shader element"},fit:{name:"fit",type:"enum",description:"How to fit the rendered shader into the canvas dimensions",options:["none","contain","cover"]},worldWidth:{name:"worldWidth",type:"number",description:"Virtual graphic width before scaling to fit the canvas"},worldHeight:{name:"worldHeight",type:"number",description:"Virtual graphic height before scaling to fit the canvas"},originX:{name:"originX",type:"number",min:0,max:1,description:"Reference point for positioning world width in the canvas"},originY:{name:"originY",type:"number",min:0,max:1,description:"Reference point for positioning world height in the canvas"},minPixelRatio:{name:"minPixelRatio",type:"number",description:"Minimum pixel ratio to use when rendering the shader (default is 2 for double resolution)"},maxPixelCount:{name:"maxPixelCount",type:"number",description:"Maximum pixel count that the shader may process"}},Oe=[se.speed,se.frame,se.scale,se.rotation,se.offsetX,se.offsetY,se.width,se.height,se.fit,se.worldWidth,se.worldHeight,se.originX,se.originY,se.minPixelRatio,se.maxPixelCount],is=[se.scale,se.rotation,se.offsetX,se.offsetY,se.width,se.height,se.fit,se.worldWidth,se.worldHeight,se.originX,se.originY,se.minPixelRatio,se.maxPixelCount],Zo=[se.scale,se.rotation,se.offsetX,se.offsetY,se.width,se.height,{...se.fit,options:["contain","cover"]},se.originX,se.originY,se.minPixelRatio,se.maxPixelCount],ss=[se.speed,se.frame,se.scale,se.rotation,se.offsetX,se.offsetY,se.width,se.height,{...se.fit,options:["contain","cover"]},se.originX,se.originY,se.minPixelRatio,se.maxPixelCount];function yA(e){return new Lb(e).highlightJs(!1)}var n7=new Set(["const","delete","else","false","from","if","import","let","new","return","true"]),Lb=class{code;index=0;constructor(t){this.code=t}highlightJs(t){let r="",o=0,a="";for(;this.index<this.code.length;){let n=this.code.slice(this.index),i=n[0];if(i==="}"&&t&&o===0)break;let s=n.match(/^\s+/)?.[0];if(s){r+=this.take(s);continue}if(i==="<"&&/^<[\w/>]/.test(n)&&!/[\w)\]]$/.test(a)){r+=this.highlightJsxElement(),a=">";continue}let l=n.match(/^"(?:\\.|[^"\\])*"|^'(?:\\.|[^'\\])*'|^`(?:\\.|[^`\\])*`/)?.[0],u=n.match(/^\d*\.?\d+/)?.[0],c=n.match(/^[\w$]+/)?.[0];if(l)r+=this.take(l,"string");else if(u)r+=this.take(u,"number");else if(c){let m=a==="."||/^[{,]$/.test(a)&&/^\s*:/.test(n.slice(c.length));r+=this.take(c,n7.has(c)?"keyword":m?"property":"identifier")}else i==="{"&&o++,i==="}"&&o--,r+=this.take(i,"sign");a=l??u??c??i}return r}highlightJsxElement(){let t=this.code.startsWith("</",this.index),r=this.take(t?"</":"<","sign"),o=this.code.slice(this.index).match(/^[\w.]*/)[0];for(r+=this.take(o,"entity");this.index<this.code.length;){let a=this.code.slice(this.index),n=a.match(/^\s+/)?.[0],i=a.match(/^[\w-]+/)?.[0],s=a.match(/^"[^"]*"/)?.[0];if(n)r+=this.take(n);else{if(a.startsWith("/>"))return r+this.take("/>","sign");if(a[0]===">")return r+=this.take(">","sign"),t?r:r+this.highlightJsxChildren();i?r+=this.take(i,"property"):s?r+=this.take(s,"string"):a[0]==="{"?r+=this.take("{","sign")+this.highlightJs(!0)+this.take("}","sign"):r+=this.take(a[0],"sign")}}return r}highlightJsxChildren(){let t="";for(;this.index<this.code.length;){let r=this.code.slice(this.index);if(r.startsWith("</"))return t+this.highlightJsxElement();if(r[0]==="<")t+=this.highlightJsxElement();else if(r[0]==="{")t+=this.take("{","sign")+this.highlightJs(!0)+this.take("}","sign");else{let o=r.match(/^[^<{]+/)[0];t+=this.take(o,o.trim()?"text":void 0)}}return t}take(t,r){return this.code.startsWith(t,this.index)?(this.index+=t.length,r?i7(r,t):xA(t)):""}};function i7(e,t){return t?`<span style="color:var(--syntax-${e})">${xA(t)}</span>`:""}function xA(e){return e.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}var G=_(R());function s7({param:e}){let{min:t,max:r,recommendedRange:o}=e;return(0,G.jsxs)(G.Fragment,{children:[(0,G.jsx)("span",{className:"whitespace-nowrap",children:t!==void 0&&r!==void 0?(0,G.jsxs)(G.Fragment,{children:[(0,G.jsx)("span",{className:"font-mono",children:t})," to ",(0,G.jsx)("span",{className:"font-mono",children:r})]}):t!==void 0?(0,G.jsxs)(G.Fragment,{children:["\u2265 ",(0,G.jsx)("span",{className:"font-mono",children:t})]}):r!==void 0?(0,G.jsxs)(G.Fragment,{children:["\u2264 ",(0,G.jsx)("span",{className:"font-mono",children:r})]}):"any number"}),e.step===1&&" (integer)",o&&(0,G.jsxs)("span",{className:"block whitespace-nowrap text-current/60",children:["recommended ",(0,G.jsx)("span",{className:"font-mono",children:o[0]})," to"," ",(0,G.jsx)("span",{className:"font-mono",children:o[1]})]})]})}var Fb=(e,t)=>{if(t===!0)return e;if(t===!1)return`${e}={false}`;if(typeof t=="string")return`${e}="${t}"`;if(typeof t=="number"){let r=Number.isInteger(t)?t:parseFloat(t.toFixed(2));return`${e}={${r}}`}return Array.isArray(t)?`${e}={[${t.map(r=>JSON.stringify(r)).join(", ")}]}`:typeof t=="object"?`${e}={${JSON.stringify(t)}}`:`${e}={${JSON.stringify(t)}}`};function SA({params:e}){return(0,G.jsxs)("table",{className:"w-full text-base",children:[(0,G.jsx)("thead",{children:(0,G.jsxs)("tr",{className:"bg-backplate-2",children:[(0,G.jsx)("th",{className:"px-16 py-12 text-left align-top font-medium lowercase",children:"Name"}),(0,G.jsx)("th",{className:"px-16 py-12 text-left align-top font-medium lowercase",children:"Description"}),(0,G.jsx)("th",{className:"px-16 py-12 text-left align-top font-medium lowercase",children:"Type"}),(0,G.jsx)("th",{className:"px-16 py-12 text-left align-top font-medium lowercase",children:"Values"})]})}),(0,G.jsx)("tbody",{children:e.map(t=>(0,G.jsxs)("tr",{className:"border-table-border not-last:border-b",children:[(0,G.jsx)("td",{className:"min-w-140 px-16 py-12 align-top font-medium sm:min-w-148",children:t.name}),(0,G.jsx)("td",{className:"w-full min-w-240 px-16 py-12 align-top text-pretty text-current/70",children:t.description}),(0,G.jsx)("td",{className:"min-w-150 px-16 py-12 align-top text-sm whitespace-nowrap text-current/70",children:(0,G.jsx)("code",{children:t.type})}),(0,G.jsx)("td",{className:"min-w-240 px-16 py-12 align-top text-sm text-current/70",children:t.options&&t.options.length>0?typeof t.options[0]=="string"?(0,G.jsx)("div",{className:"flex flex-wrap text-pretty",children:t.options.map(r=>(0,G.jsxs)("span",{className:t.type==="boolean"||t.type==="enum"?"whitespace-nowrap":"",children:[(0,G.jsx)("span",{className:"text-stone-400 mx-4",children:" | "}),(0,G.jsx)("code",{className:"font-mono",children:t.type==="enum"?`"${r}"`:r})]},r))}):(0,G.jsx)("ul",{className:"space-y-4",children:t.options.map(r=>(0,G.jsxs)("li",{children:[(0,G.jsx)("code",{className:"font-mono",children:t.type==="enum"?`"${r.name}"`:r.name})," ",(0,G.jsx)("span",{className:"text-stone-400",children:"-"})," ",r.description]},r.name))}):t.min!==void 0||t.max!==void 0||t.recommendedRange?(0,G.jsx)(s7,{param:t}):t.isColor?(0,G.jsx)("span",{className:"whitespace-nowrap",children:"Hex, RGB, or HSL color"}):t.name==="image"?(0,G.jsx)("span",{className:"whitespace-nowrap",children:"Image object or URL"}):(0,G.jsx)("span",{className:"text-current/40",children:"\u2014"})})]},t.name))})]})}function te({shaderDef:e,currentParams:t,notes:r,codeSampleImageName:o}){let a=e.name.replace(/ /g,""),n="npm i @paper-design/shaders-react",i=o?`https://shaders.paper.design/${o}`:"https://paper.design/flowers.webp",s=`import { ${a} } from '@paper-design/shaders-react';

<${a}
  width={1280}
  height={720}${e.params.find(m=>m.name==="image")?`
  image="${i}"`:""}
  ${Object.entries(t).filter(([m,f])=>!(["offsetX","offsetY","rotation"].includes(m)&&f===0||m==="scale"&&f===1)).map(([m,f])=>{if(e.params.find(b=>b.name===m&&b.isColor)){if(typeof f=="string")return Fb(m,uc(f));if(Array.isArray(f))return Fb(m,f.map(b=>uc(b)))}else return Fb(m,f)}).join(`
  `)}
/>
`,l=Object.keys(se),u=e.params.filter(m=>!l.includes(m.name)),c=e.params.filter(m=>l.includes(m.name));return(0,G.jsxs)("div",{className:"mt-24 flex w-full flex-col gap-32 md:mt-40 [&_a]:link [&>section]:flex [&>section]:flex-col [&>section]:gap-16",children:[(0,G.jsxs)("section",{children:[(0,G.jsxs)("div",{className:"flex items-center gap-8",children:[(0,G.jsx)("h2",{className:"text-2xl font-medium lowercase",children:"Installation"}),(0,G.jsx)(dl,{className:"-mt-14 -mb-16 size-32 rounded-md outline-0 outline-focus transition-colors hover:bg-backplate-1 focus-visible:outline-2 active:bg-backplate-2 squircle:rounded-lg",getText:()=>n})]}),(0,G.jsx)("pre",{className:"no-scrollbar w-full overflow-x-auto rounded-xl bg-backplate-1 p-24 text-code squircle:rounded-2xl",children:n})]}),(0,G.jsxs)("section",{children:[(0,G.jsxs)("div",{className:"flex items-center gap-8",children:[(0,G.jsx)("h2",{className:"text-2xl font-medium lowercase",children:"Code"}),(0,G.jsx)(dl,{className:"-mt-14 -mb-16 size-32 rounded-md outline-0 outline-focus transition-colors hover:bg-backplate-1 focus-visible:outline-2 active:bg-backplate-2 squircle:rounded-lg",getText:()=>s})]}),(0,G.jsx)("div",{className:"flex flex-col gap-8",children:(0,G.jsx)("pre",{className:"syntax-highlight custom-scrollbar overflow-x-auto rounded-xl bg-backplate-1 p-24 text-code squircle:rounded-2xl",dangerouslySetInnerHTML:{__html:yA(s)}})})]}),(0,G.jsx)("section",{children:(0,G.jsxs)("div",{className:"flex flex-col gap-16",children:[(0,G.jsx)("h2",{className:"text-2xl font-medium lowercase",children:"Shader Props"}),(0,G.jsx)("div",{className:"custom-scrollbar overflow-x-auto rounded-xl bg-backplate-1 squircle:rounded-2xl",children:(0,G.jsx)(SA,{params:u})})]})}),(0,G.jsx)("section",{children:(0,G.jsxs)("div",{className:"flex flex-col gap-16",children:[(0,G.jsx)("h2",{className:"text-2xl font-medium lowercase",children:"Common Props"}),(0,G.jsx)("div",{className:"custom-scrollbar overflow-x-auto rounded-xl bg-backplate-1 squircle:rounded-2xl",children:(0,G.jsx)(SA,{params:c})})]})}),e.description&&(0,G.jsxs)("section",{children:[(0,G.jsx)("h2",{className:"text-2xl font-medium lowercase",children:"Description"}),(0,G.jsx)("p",{className:"text-pretty text-current/70",children:e.description})]}),r&&(0,G.jsxs)("section",{children:[(0,G.jsx)("h2",{className:"text-2xl font-medium lowercase",children:"Notes"}),(0,G.jsx)("p",{className:"text-pretty text-current/70",children:r})]})]})}var Ya=In[0].params,Pr={name:"Color Panels",description:"Glowing translucent 3D panels rotating around a central axis.",params:[{name:"colors",type:"string[]",defaultValue:[],isColor:!0,description:"Up to 7 colors used to color the panels"},{name:"colorBack",type:"string",defaultValue:Ya.colorBack,isColor:!0,description:"Background color"},{name:"density",type:"number",min:0,recommendedRange:[0,7],defaultValue:Ya.density,description:"Angle between every 2 panels"},{name:"angle1",type:"number",recommendedRange:[-1,1],defaultValue:Ya.angle1,description:"Skew angle applied to all panes"},{name:"angle2",type:"number",recommendedRange:[-1,1],defaultValue:Ya.angle2,description:"Skew angle applied to all panes"},{name:"length",type:"number",min:0,recommendedRange:[0,3],defaultValue:Ya.length,description:"Panel length (relative to total height)"},{name:"edges",type:"boolean",defaultValue:Ya.edges,description:"Color highlight on the panels edges",options:["true","false"]},{name:"blur",type:"number",min:0,recommendedRange:[0,.5],defaultValue:Ya.blur,description:"Side blur (0 for sharp edges)"},{name:"fadeIn",type:"number",min:0,recommendedRange:[0,1],defaultValue:Ya.fadeIn,description:"Transparency near central axis"},{name:"fadeOut",type:"number",min:0,recommendedRange:[0,1],defaultValue:Ya.fadeOut,description:"Transparency near viewer"},{name:"gradient",type:"number",min:0,max:1,defaultValue:Ya.gradient,description:"Color mixing within a panel (0 = solid panel color, 1 = gradient of two colors), needs 2+ colors"},...Oe.map(e=>e.name==="speed"?{...e,recommendedRange:[0,20]}:e.name==="scale"?{...e,recommendedRange:[.01,4]}:e)]};var wg=_(N());var gq=_(N());var hq=_(Ai());var _g={Row:Kr,Label:go,Portal:rc,Overlay:Pm,String:Kv,Number:og,Boolean:Zv,Select:$v,Vector:oc,InnerLabel:Kp};var Jo=_(R()),l7=10,u7=e=>(String(e).split(".")[1]??"").length,c7=Vv({normalize:({initial:e,min:t,max:r,step:o,inputMin:a=-1/0,inputMax:n=1/0,snaps:i=[]})=>{let s=o??+(Math.abs(r-t)/100).toPrecision(1);return{value:$r(e,a,n),settings:{min:t,max:r,step:s,pad:u7(s),inputMin:a,inputMax:n,snaps:i}}},sanitize:(e,{inputMin:t,inputMax:r})=>{let o=parseFloat(e);if(e===""||isNaN(o))throw Error("Invalid number");return $r(o,t,r)},format:(e,{pad:t})=>parseFloat(e).toFixed(t),component:m7}),f7=({value:e,...t})=>c7({initial:e,...t});function h(e,t,r,{step:o=.01,snaps:a}={}){let n=e.params.find(l=>l.name===t);if(!n)throw new Error(`levaSlider: "${t}" is not in the ${e.name} def`);let[i,s]=n.recommendedRange??[n.min,n.max];if(i===void 0||s===void 0)throw new Error(`levaSlider: "${t}" in the ${e.name} def has no range`);return f7({value:r,min:i,max:s,step:n.step??o,inputMin:n.min,inputMax:n.max,snaps:a})}function m7(){let e=$t(),{key:t,...r}=e,{label:o,value:a,onUpdate:n,settings:i,id:s}=e;return(0,Jo.jsxs)(_g.Row,{input:!0,children:[(0,Jo.jsx)(_g.Label,{children:o}),(0,Jo.jsxs)(p7,{children:[(0,Jo.jsx)(d7,{value:a,onDrag:n,...i}),(0,Jo.jsx)(_g.Number,{...r,id:s,label:"value",innerLabelTrim:0})]})]})}function d7({value:e,min:t,max:r,step:o,pad:a,snaps:n,onDrag:i}){let s=(0,wg.useRef)(null),l=(0,wg.useRef)(null),u=(0,wg.useRef)(0),c=Mo("sizes","scrubberWidth"),m=ii(({event:g,first:b,xy:[v],movement:[x],memo:d})=>{if(b){let{width:A,left:P}=s.current.getBoundingClientRect();u.current=A-parseFloat(c),d=g?.target===l.current?$r(e,t,r):oi((v-P)/A,t,r)}let p=$r(d+oi(x/u.current,0,r-t),t,r),y=l7/u.current*(r-t),S=n.reduce((A,P)=>Math.abs(p-P)<=y&&(A===null||Math.abs(p-P)<Math.abs(p-A))?P:A,null);return i(S??+(Math.round(p/o)*o).toFixed(a)),d}),f=ai(e,t,r);return(0,Jo.jsxs)(g7,{ref:s,...m(),children:[n.filter(g=>g>=t&&g<=r).map(g=>(0,Jo.jsx)(b7,{style:{left:`calc(${ai(g,t,r)} * (100% - ${c}) + ${c} / 2)`}},g)),(0,Jo.jsx)(h7,{children:(0,Jo.jsx)(v7,{style:{left:0,right:`${(1-f)*100}%`}})}),(0,Jo.jsx)(y7,{ref:l,style:{left:`calc(${f} * (100% - ${c}))`}})]})}var p7=K("div",{position:"relative",display:"grid",gridTemplateColumns:"auto $sizes$numberInputMinWidth",columnGap:"$colGap",alignItems:"center"}),g7=K("div",{position:"relative",$flex:"",height:"100%",cursor:"pointer",touchAction:"none"}),h7=K("div",{position:"relative",width:"100%",height:2,borderRadius:"$xs",backgroundColor:"$elevation1"}),v7=K("div",{position:"absolute",height:"100%",backgroundColor:"$accent2"}),b7=K("div",{position:"absolute",top:"calc(50% + $sizes$scrubberHeight / 2 - 4px)",width:4,height:4,transform:"translateX(-50%)",borderRadius:"50%",backgroundColor:"$accent2",pointerEvents:"none"}),y7=K("div",{position:"absolute",width:"$scrubberWidth",height:"$scrubberHeight",borderRadius:"$xs",boxShadow:"0 0 0 2px $colors$elevation2",backgroundColor:"$accent2",cursor:"pointer",$active:"none $accent1",$hover:"none $accent3"});var _A=(e,t)=>Object.entries(e).map(([o,a])=>{let n=t.find(l=>l.name===o);if(!n)throw new Error(`Parameter definition not found: ${o}`);let i=n.isColor,s;if(typeof a=="boolean")return s=a?"true":"false",`${o}=${s}`;if(typeof a=="number")return s=(Number.isInteger(a)?a:parseFloat(a.toFixed(2))).toString(),`${o}=${s}`;if(typeof a=="string")return s=i?uc(a).slice(1):a,`${o}=${s}`;if(Array.isArray(a))return s=a.map(l=>{let u=String(l);return i?uc(u).slice(1):u}).join(","),`${o}=${s}`;throw new Error(`Unsupported value type: ${typeof a}`)}).join("&"),x7=(e,t)=>{if(t.type==="boolean")return e==="true";if(t.type==="number")return Number(e);if(t.type==="string[]"){let r=e.includes(",")?e.split(","):[e];return t.isColor?r.map(o=>Gb(`#${o}`)):r}return t.type==="number[]"?(e.includes(",")?e.split(","):[e]).map(o=>Number(o)):t.type==="string"&&t.isColor?Gb(`#${e}`):e},wA=(e,t)=>e.split("&").reduce((r,o)=>{let a=o.indexOf("=");if(a===-1)throw new Error(`Invalid parameter pair: ${o}`);let n=o.slice(0,a),i=o.slice(a+1),s=t.find(l=>l.name===n);if(!s)throw new Error(`Parameter definition not found: ${n}`);return r[n]=x7(i,s),r},{});var CA=_(N()),Mt=_(R());function re({children:e,currentParams:t,shaderDef:r}){return(0,Mt.jsxs)("div",{className:"md:mb-24",children:[r&&t&&(0,Mt.jsxs)("div",{className:"flex h-80 items-center justify-between border-t border-current/10 dark:border-current/20",children:[(0,Mt.jsx)("h1",{className:"text-3xl font-[330] lowercase",children:r.name}),(0,Mt.jsxs)("div",{className:"hidden items-center gap-24 lg:flex",children:[(0,Mt.jsx)(_7,{shaderDef:r,currentParams:t,className:"-mx-8 flex h-32 items-center gap-8 rounded-md px-8 outline-0 outline-focus transition-colors hover:bg-backplate-2 focus-visible:outline-2 active:bg-backplate-3 squircle:rounded-lg"}),(0,Mt.jsxs)("a",{href:"https://app.paper.design",target:"_blank",className:"-mx-8 flex h-32 items-center gap-8 rounded-md px-8 outline-0 outline-focus transition-colors hover:bg-backplate-2 focus-visible:outline-2 active:bg-backplate-3 squircle:rounded-lg",children:[(0,Mt.jsxs)("svg",{width:"14",height:"14",viewBox:"0 0 14 14",fill:"currentcolor",children:[(0,Mt.jsx)("path",{d:"M12.2041 0.0107422C13.2128 0.113003 14 0.964351 14 2V12L13.9893 12.2041C13.8938 13.1457 13.1457 13.8938 12.2041 13.9893L12 14H6V13H12C12.5523 13 13 12.5523 13 12V2C13 1.48233 12.6067 1.05623 12.1025 1.00488L12 1H2C1.48232 1 1.05621 1.39333 1.00488 1.89746L1 2V8H0V2C0 0.89543 0.89543 0 2 0H12L12.2041 0.0107422Z"}),(0,Mt.jsx)("path",{d:"M8 9.5V6.5C7.99921 6.36201 7.94251 6.23434 7.85143 6.14433C7.80398 6.09744 7.74949 6.06198 7.69139 6.03794C7.63244 6.01349 7.56779 6 7.5 6H4.5C4.22386 6 4 6.22386 4 6.5C4 6.77614 4.22386 7 4.5 7H6.29289L0.146453 13.1464C-0.0488175 13.3417 -0.0488175 13.6583 0.146453 13.8536C0.341713 14.0488 0.658292 14.0488 0.853552 13.8536L7 7.70711V9.5C7 9.77614 7.22386 10 7.5 10C7.77614 10 8 9.77614 8 9.5Z"})]}),(0,Mt.jsxs)("span",{children:["open ",(0,Mt.jsx)("span",{style:{fontFeatureSettings:'"ss01"'},children:"Paper"})]})]})]})]}),(0,Mt.jsxs)("div",{className:"relative",children:[(0,Mt.jsx)(S7,{children:e}),(0,Mt.jsxs)("div",{className:"absolute -top-4 -right-332 hidden w-300 overflow-auto rounded-xl bg-(--color-leva-background) pb-4 has-[[data-leva-container]>[style*='display:none']]:hidden lg:block squircle:rounded-2xl",style:{boxShadow:`
            rgba(58, 34, 17, 0.1) 0px 4px 40px -8px,
            rgba(58, 34, 17, 0.2) 0px 12px 20px -8px,
            rgba(58, 34, 17, 0.1) 0px 0px 0px 1px
          `},children:[(0,Mt.jsx)("div",{className:"-mb-14 cursor-default p-10 font-mono text-[11px]",children:"Presets"}),(0,Mt.jsx)("div",{"data-leva-container":!0,children:(0,Mt.jsx)(kb,{fill:!0,flat:!0,hideCopyButton:!0,titleBar:!1,theme:{fonts:{mono:"var(--font-mono)"},colors:{elevation1:"var(--color-leva-separators)",elevation2:"transparent",elevation3:"var(--color-leva-input)",accent1:"var(--color-leva-control-pressed)",accent2:"var(--color-leva-button)",accent3:"var(--color-leva-control-pressed)",highlight2:"var(--color-foreground)",folderTextColor:"var(--color-foreground)"},sizes:{folderTitleHeight:"28px",numberInputMinWidth:"7ch"}}})})]})]})]})}function S7({children:e}){let[t,r]=(0,CA.useState)(!1);return(0,Mt.jsx)("div",{className:"flex aspect-4/3 *:size-full *:max-h-full not-has-[[data-paper-shader]]:bg-header xs:aspect-3/2 md:aspect-16/9",onPointerMove:o=>r(o.altKey),onPointerLeave:()=>r(!1),children:(0,Mt.jsx)("div",{"data-resizable":t||void 0,className:"flex overflow-hidden *:size-full data-resizable:resize [[style*='width']]:resize",children:e})})}function _7({currentParams:e,shaderDef:t,className:r}){return(0,Mt.jsx)(dl,{getText:()=>{let o=typeof window<"u"?window.location.href.split("#")[0]:"",a=_A(e,t.params);return`${o}#${a}`},className:r,children:"copy link"})}var PA=_(N());var oe=(e,t,r,o)=>{(0,PA.useEffect)(()=>{let a=window.location.hash.slice(1);if(!a)return;let n;try{n=wA(a,r.params)}catch(s){console.warn("Failed to parse URL parameters:",s)}if(!n||Object.keys(n).length===0)return;if(o){let s=r.params.find(l=>l.type==="string[]"&&l.isColor);if(s&&n[s.name]){let l=n[s.name],u=Array.isArray(l)?l:[l];o(u)}}Y(e,t,n);let i=new URL(window.location.href);i.hash="",window.history.replaceState({},"",i.toString())},[e,t,o,r])};var ls=_(R()),{worldWidth:Wq,worldHeight:qq,...Ar}=In[0].params,w7=()=>{let{colors:e,setColors:t}=Me({defaultColors:Ar.colors,maxColorCount:cl.maxColorCount}),[r,o]=I(()=>({colorBack:{value:H(Ar.colorBack),order:100},Parameters:E({speed:{...h(Pr,"speed",Ar.speed),order:200},scale:{...h(Pr,"scale",Ar.scale),order:201},density:{...h(Pr,"density",Ar.density,{snaps:[1]}),order:202},angle1:{...h(Pr,"angle1",Ar.angle1,{snaps:[0]}),order:203},angle2:{...h(Pr,"angle2",Ar.angle2,{snaps:[0]}),order:204},length:{...h(Pr,"length",Ar.length,{snaps:[1]}),order:205},edges:{value:Ar.edges,order:206},blur:{...h(Pr,"blur",Ar.blur),order:207},fadeIn:{...h(Pr,"fadeIn",Ar.fadeIn),order:208},fadeOut:{...h(Pr,"fadeOut",Ar.fadeOut),order:209},gradient:{...h(Pr,"gradient",Ar.gradient),order:210}},{order:200}),Transform:E({rotation:{...h(Pr,"rotation",Ar.rotation,{step:1,snaps:[0]}),order:211},offsetX:{...h(Pr,"offsetX",Ar.offsetX,{snaps:[0]}),order:212},offsetY:{...h(Pr,"offsetY",Ar.offsetY,{snaps:[0]}),order:213}},{order:300})}),[e.length]);return I(()=>{let a=Object.fromEntries(In.map(({name:n,params:{worldWidth:i,worldHeight:s,...l}})=>[n,X(()=>{let{colors:u,...c}=l;t(u),Y(r,o,c)})]));return{Presets:E(a,{order:-1})}}),Z(r,o,Ar),oe(r,o,Pr,t),J(In,{colors:e,...r}),ee(r),(0,ls.jsxs)(ls.Fragment,{children:[(0,ls.jsx)(re,{shaderDef:Pr,currentParams:{colors:e,...r},children:(0,ls.jsx)(Zf,{...r,colors:e})}),(0,ls.jsx)(te,{shaderDef:Pr,currentParams:{colors:e,...r}})]})},AA=w7;var Um=Un[0].params,ja={name:"Dithering",description:"Animated 2-color dithering over multiple pattern sources (noise, warp, dots, waves, ripple, swirl, sphere). Great for retro, print-like, or stylized UI textures.",params:[{name:"colorBack",type:"string",defaultValue:Um.colorBack,isColor:!0,description:"Background color"},{name:"colorFront",type:"string",defaultValue:Um.colorFront,isColor:!0,description:"Foreground (ink) color"},{name:"type",type:"enum",defaultValue:Um.type,description:"Dithering type",options:["random","2x2","4x4","8x8"]},{name:"shape",type:"enum",defaultValue:Um.shape,description:"Shape pattern type",options:["simplex","warp","dots","wave","ripple","swirl","sphere"]},{name:"size",type:"number",min:0,recommendedRange:[.1,120],defaultValue:Um.size,description:"Pixel size of dithering grid"},...Oe.map(e=>e.name==="speed"?{...e,recommendedRange:[0,5]}:e.name==="scale"?{...e,recommendedRange:[.01,4]}:e)]};var us=_(R()),{worldWidth:mX,worldHeight:dX,...Sa}=Un[0].params,C7=()=>{let[e,t]=I(()=>{let r=Object.fromEntries(Un.map(({name:o,params:{worldWidth:a,worldHeight:n,...i}})=>[o,X(()=>Y(e,t,i))]));return{Colors:E({colorBack:{value:H(Sa.colorBack),order:100},colorFront:{value:H(Sa.colorFront),order:101}},{order:100}),Parameters:E({speed:{...h(ja,"speed",Sa.speed),order:200},scale:{...h(ja,"scale",Sa.scale),order:201},type:{value:Sa.type,options:Object.keys(Sn),order:202},shape:{value:Sa.shape,options:Object.keys(wf),order:203},size:{...h(ja,"size",Sa.size,{step:.1}),order:204}},{order:200}),Transform:E({offsetX:{...h(ja,"offsetX",Sa.offsetX,{snaps:[0]}),order:205},offsetY:{...h(ja,"offsetY",Sa.offsetY,{snaps:[0]}),order:206},rotation:{...h(ja,"rotation",Sa.rotation,{step:1,snaps:[0]}),order:207}},{order:300}),Presets:E(r,{order:-1})}});return Z(e,t,Sa),oe(e,t,ja),J(Un,e),ee(e),(0,us.jsxs)(us.Fragment,{children:[(0,us.jsx)(re,{shaderDef:ja,currentParams:e,children:(0,us.jsx)(Qf,{...e})}),(0,us.jsx)(te,{shaderDef:ja,currentParams:e})]})},EA=C7;var Wa=An[0].params,_a={name:"Dot Grid",description:"Static grid pattern made of circles, diamonds, squares or triangles.",params:[{name:"colorBack",type:"string",defaultValue:Wa.colorBack,isColor:!0,description:"Background color"},{name:"colorFill",type:"string",defaultValue:Wa.colorFill,isColor:!0,description:"Shape fill color"},{name:"colorStroke",type:"string",defaultValue:Wa.colorStroke,isColor:!0,description:"Shape stroke color (needs strokeWidth > 0)"},{name:"shape",type:"enum",defaultValue:Wa.shape,description:"Shape type",options:["circle","diamond","square","triangle"]},{name:"size",type:"number",min:0,recommendedRange:[0,100],defaultValue:Wa.size,description:"Base size of each shape, pixels"},{name:"gapX",type:"number",min:0,recommendedRange:[0,1e3],defaultValue:Wa.gapX,description:"Pattern horizontal spacing, pixels"},{name:"gapY",type:"number",min:0,recommendedRange:[0,1e3],defaultValue:Wa.gapY,description:"Pattern vertical spacing, pixels"},{name:"strokeWidth",type:"number",min:0,recommendedRange:[0,100],defaultValue:Wa.strokeWidth,description:"Outline stroke width, pixels (needs colorStroke alpha > 0)"},{name:"sizeRange",type:"number",recommendedRange:[0,1],defaultValue:Wa.sizeRange,description:"Random variation in shape size (0 = uniform size, higher = random value up to base size)"},{name:"opacityRange",type:"number",min:0,recommendedRange:[0,1],defaultValue:Wa.opacityRange,description:"Random variation in shape opacity (0 = all shapes opaque, higher = semi-transparent dots)"},...is]};var cs=_(R()),{worldWidth:TX,worldHeight:MX,...ea}=An[0].params,P7=()=>{let[e,t]=I(()=>({Colors:E({colorBack:{value:H(ea.colorBack),order:100},colorFill:{value:H(ea.colorFill),order:101},colorStroke:{value:H(ea.colorStroke),order:102}},{order:100}),Parameters:E({shape:{value:ea.shape,options:Object.keys(Sf),order:200},size:{...h(_a,"size",ea.size,{step:.1}),order:201},gapX:{...h(_a,"gapX",ea.gapX,{step:1}),order:202},gapY:{...h(_a,"gapY",ea.gapY,{step:1}),order:203},strokeWidth:{...h(_a,"strokeWidth",ea.strokeWidth,{step:.1}),order:204},sizeRange:{...h(_a,"sizeRange",ea.sizeRange),order:205},opacityRange:{...h(_a,"opacityRange",ea.opacityRange),order:206}},{order:200}),Transform:E({rotation:{...h(_a,"rotation",ea.rotation,{step:1,snaps:[0]}),order:207}},{order:300})}));return I(()=>{let r=Object.fromEntries(An.map(({name:o,params:{worldWidth:a,worldHeight:n,...i}})=>[o,X(()=>Y(e,t,i))]));return{Presets:E(r,{order:-1})}}),Z(e,t,ea),oe(e,t,_a),J(An,e),ee(e),(0,cs.jsxs)(cs.Fragment,{children:[(0,cs.jsx)(re,{shaderDef:_a,currentParams:e,children:(0,cs.jsx)(If,{...e})}),(0,cs.jsx)(te,{shaderDef:_a,currentParams:e})]})},RA=P7;var Vm=Pn[0].params,qa={name:"Dot Orbit",description:"Animated multi-color dots pattern with each dot orbiting around its cell center. Supports up to (4 x 10) colors, shape and motion controls. Great for playful, dynamic backgrounds and UI textures.",params:[{name:"colors",type:"string[]",defaultValue:[],isColor:!0,description:"Up to 10 base colors"},{name:"colorBack",type:"string",defaultValue:Vm.colorBack,isColor:!0,description:"Background color"},{name:"size",type:"number",min:0,max:1,defaultValue:Vm.size,description:"Dot radius relative to cell size"},{name:"sizeRange",type:"number",min:0,recommendedRange:[0,1],defaultValue:Vm.sizeRange,description:"Random variation in shape size (0 = uniform size, higher = random value up to base size)"},{name:"spreading",type:"number",min:-2,max:2,recommendedRange:[0,1],defaultValue:Vm.spreading,description:"Maximum orbit distance (dots are static at spreading = 0)"},{name:"stepsPerColor",type:"number",min:1,max:4,step:1,defaultValue:Vm.stepsPerColor,description:"Number of extra colors between base colors (1 = N colors, 2 = 2\xD7N, 3 = 3\xD7N, \u2026), needs 2+ colors"},...Oe.map(e=>e.name==="speed"?{...e,recommendedRange:[0,10]}:e.name==="scale"?{...e,recommendedRange:[.01,4]}:e)]};var fs=_(R()),{worldWidth:$X,worldHeight:KX,...li}=Pn[0].params,A7=()=>{let{colors:e,setColors:t}=Me({defaultColors:li.colors,maxColorCount:Eu.maxColorCount}),[r,o]=I(()=>({colorBack:{value:H(li.colorBack),order:100},Parameters:E({speed:{...h(qa,"speed",li.speed),order:200},scale:{...h(qa,"scale",li.scale),order:201},size:{...h(qa,"size",li.size),order:202},sizeRange:{...h(qa,"sizeRange",li.sizeRange),order:203},spreading:{...h(qa,"spreading",li.spreading),order:204},stepsPerColor:{...h(qa,"stepsPerColor",li.stepsPerColor),order:205}},{order:200})}),[e.length]);return I(()=>{let a=Object.fromEntries(Pn.map(({name:n,params:{worldWidth:i,worldHeight:s,...l}})=>[n,X(()=>{let{colors:u,...c}=l;t(u),Y(r,o,c)})]));return{Presets:E(a,{order:-1})}}),Z(r,o,li),oe(r,o,qa,t),J(Pn,{colors:e,...r}),ee(r),(0,fs.jsxs)(fs.Fragment,{children:[(0,fs.jsx)(re,{shaderDef:qa,currentParams:{colors:e,...r},children:(0,fs.jsx)(Nf,{...r,colors:e})}),(0,fs.jsx)(te,{shaderDef:qa,currentParams:{colors:e,...r}})]})},DA=A7;function Kt(e){return X(()=>{let t=document.createElement("input");t.type="file",t.accept="image/*",t.onchange=r=>{let o=r.target.files?.[0];if(o){let a=new FileReader;a.onload=n=>{let i=new Image;i.src=n.target?.result,i.onload=()=>e(i)},a.readAsDataURL(o)}},t.click()})}function ms(e){return X(()=>{let t=new Image;t.src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==",t.onload=()=>e(t)})}var ds=_(N());var Zt=Fn[0].params,Jt={name:"Fluted Glass",description:"Fluted glass image filter transforms an image into streaked, ribbed distortions, giving a mix of clarity and obscurity.",params:[{name:"colorBack",type:"string",defaultValue:Zt.colorBack,isColor:!0,description:"Background color"},{name:"colorShadow",type:"string",defaultValue:Zt.colorShadow,isColor:!0,description:"Shadows color (needs shadows > 0)"},{name:"colorHighlight",type:"string",defaultValue:Zt.colorHighlight,isColor:!0,description:"Highlights color (needs highlights > 0)"},{name:"image",type:"HTMLImageElement | string",description:"Image to use for the effect"},{name:"shape",type:"enum",defaultValue:Zt.shape,description:"Shape of the grid",options:["pattern","wave","lines","linesIrregular","zigzag"]},{name:"distortionShape",type:"enum",defaultValue:Zt.distortionShape,description:"Shape of the distortion",options:["prism","lens","contour","cascade","flat"]},{name:"size",type:"number",min:0,recommendedRange:[.01,1],defaultValue:Zt.size,description:"Size of the distortion shape grid"},{name:"highlights",type:"number",min:0,max:1,defaultValue:Zt.highlights,description:"Thin strokes along distortion shape; useful for antialiasing on the small grid"},{name:"shadows",type:"number",min:0,recommendedRange:[0,1],defaultValue:Zt.shadows,description:"Color gradient added over both image and background, following the distortion shape (needs colorShadow alpha > 0)"},{name:"angle",type:"number",recommendedRange:[-360,360],defaultValue:Zt.angle,description:"Direction of the grid relative to the image"},{name:"distortion",type:"number",min:0,recommendedRange:[0,1],defaultValue:Zt.distortion,description:"Power of distortion applied within each stripe"},{name:"shift",type:"number",recommendedRange:[-1,1],defaultValue:Zt.shift,description:"Texture shift in direction opposite to the grid (needs distortion > 0)"},{name:"stretch",type:"number",recommendedRange:[0,1],defaultValue:Zt.stretch,description:"Extra distortion along the grid lines"},{name:"blur",type:"number",min:0,max:1,defaultValue:Zt.blur,description:"One-directional blur over the image and extra blur around the edges"},{name:"edges",type:"number",min:0,recommendedRange:[0,1],defaultValue:Zt.edges,description:"Glass distortion and softness on the image edges"},{name:"grainMixer",type:"number",min:0,recommendedRange:[0,1],defaultValue:Zt.grainMixer,description:"Strength of grain distortion applied to the shapes\u2019 edges (needs distortion > 0)"},{name:"grainOverlay",type:"number",min:0,recommendedRange:[0,1],defaultValue:Zt.grainOverlay,description:"Post-processing b/w grain overlay"},{name:"marginLeft",type:"number",min:0,max:1,defaultValue:Zt.marginLeft,description:"Distance from the left edge to the effect"},{name:"marginRight",type:"number",min:0,max:1,defaultValue:Zt.marginRight,description:"Distance from the right edge to the effect"},{name:"marginTop",type:"number",min:0,max:1,defaultValue:Zt.marginTop,description:"Distance from the top edge to the effect"},{name:"marginBottom",type:"number",min:0,max:1,defaultValue:Zt.marginBottom,description:"Distance from the bottom edge to the effect"},{name:"margin",type:"number",min:0,max:1,defaultValue:void 0,description:"Shorthand for marginLeft, marginRight, marginTop and marginBottom: sets all four at once, a side set on its own wins"},...Zo.map(e=>e.name==="scale"?{...e,recommendedRange:[.1,4]}:e)]};var ui=_(R()),{worldWidth:yQ,worldHeight:xQ,..._t}=Fn[0].params,kA=["001.webp","002.webp","003.webp","004.webp","005.webp","006.webp","007.webp","008.webp","009.webp","0010.webp","0011.webp","0012.webp","0013.webp","0014.webp","0015.webp","0016.webp","0017.webp","0018.webp"],E7=()=>{let[e,t]=(0,ds.useState)(-1),[r,o]=(0,ds.useState)(globalThis.__paperAsset("/images/image-filters/0018.webp"));(0,ds.useEffect)(()=>{if(e>=0){let l=kA[e],u=new Image;u.src=globalThis.__paperAsset(`/images/image-filters/${l}`),u.onload=()=>o(u)}},[e]);let a=(0,ds.useCallback)(()=>{t(l=>(l+1)%kA.length)},[]),n=(0,ds.useCallback)(l=>{o(l??""),t(-1)},[]),[i,s]=I(()=>{let l=Object.fromEntries(Fn.map(({name:u,params:{worldWidth:c,worldHeight:m,...f}})=>[u,X(()=>Y(i,s,f))]));return{Colors:E({colorBack:{value:H(_t.colorBack),order:100},colorShadow:{value:H(_t.colorShadow),order:101},colorHighlight:{value:H(_t.colorHighlight),order:102}},{order:100}),Parameters:E({scale:{...h(Jt,"scale",_t.scale),order:200},shape:{value:_t.shape,options:Object.keys(Ef),order:201},distortionShape:{value:_t.distortionShape,options:Object.keys(Rf),order:202},size:{...h(Jt,"size",_t.size),order:203},highlights:{...h(Jt,"highlights",_t.highlights),order:204},shadows:{...h(Jt,"shadows",_t.shadows),order:205},angle:{...h(Jt,"angle",_t.angle,{step:1,snaps:[0]}),order:206},distortion:{...h(Jt,"distortion",_t.distortion),order:207},shift:{...h(Jt,"shift",_t.shift,{snaps:[0]}),order:208},stretch:{...h(Jt,"stretch",_t.stretch),order:209},blur:{...h(Jt,"blur",_t.blur),order:210},edges:{...h(Jt,"edges",_t.edges),order:211}},{order:200}),Grain:E({grainMixer:{...h(Jt,"grainMixer",_t.grainMixer),order:212},grainOverlay:{...h(Jt,"grainOverlay",_t.grainOverlay),order:213}},{order:300}),Margin:E({marginLeft:{...h(Jt,"marginLeft",_t.marginLeft,{snaps:[.5]}),order:214},marginRight:{...h(Jt,"marginRight",_t.marginRight,{snaps:[.5]}),order:215},marginTop:{...h(Jt,"marginTop",_t.marginTop,{snaps:[.5]}),order:216},marginBottom:{...h(Jt,"marginBottom",_t.marginBottom,{snaps:[.5]}),order:217}},{order:400}),Image:E({"Upload image":Kt(n)},{order:0}),ImageOptions:E({fit:{value:_t.fit,options:["contain","cover"],order:200}},{order:1}),Presets:E(l,{order:-1})}});return Z(i,s,_t),oe(i,s,Jt),J(Fn,i),ee(i),(0,ui.jsxs)(ui.Fragment,{children:[(0,ui.jsx)(re,{shaderDef:Jt,currentParams:i,children:(0,ui.jsx)(rm,{onClick:a,...i,image:r})}),(0,ui.jsx)("div",{onClick:a,className:"mx-auto mt-16 mb-48 w-fit text-base text-current/70 select-none",children:"Click to change the sample image"}),(0,ui.jsx)(te,{shaderDef:Jt,currentParams:i})]})},TA=E7;var fi=_(N());var Xa=Zn[0].params,zo={name:"Gem Smoke",description:"Fluid, smoke shape animating behind the input image and being distorted by shape",params:[{name:"colors",type:"string[]",defaultValue:[],isColor:!0,description:"Up to 6 colors"},{name:"colorBack",type:"string",defaultValue:Xa.colorBack,isColor:!0,description:"Background color"},{name:"colorInner",type:"string",defaultValue:Xa.colorInner,isColor:!0,description:"Additional color inside the input shape, mixing with smoke"},{name:"image",type:"HTMLImageElement | string",description:"Optional image used as an effect mask. A transparent background is required."},{name:"shape",type:"enum",defaultValue:Xa.shape,description:"Predefined shape used as an effect mask (needs no image)",options:["none","circle","daisy","diamond","metaballs"]},{name:"size",type:"number",recommendedRange:[0,1],defaultValue:Xa.size,description:"Size of smoke shape relative to the image box"},{name:"outerDistortion",type:"number",recommendedRange:[0,1],defaultValue:Xa.outerDistortion,description:"Power of smoke distortion outside the input shape, defined by the alpha channel (needs outerGlow > 0)"},{name:"innerDistortion",type:"number",recommendedRange:[0,1],defaultValue:Xa.innerDistortion,description:"Power of smoke distortion inside the input shape, defined by the alpha channel (needs innerGlow > 0)"},{name:"outerGlow",type:"number",min:0,recommendedRange:[0,1],defaultValue:Xa.outerGlow,description:"Visibility of smoke shape out of the input shape (shape defined by alpha channel)"},{name:"innerGlow",type:"number",min:0,recommendedRange:[0,1],defaultValue:Xa.innerGlow,description:"Visibility of smoke shape inside the input shape (shape defined by alpha channel)"},{name:"offset",type:"number",recommendedRange:[-1,1],defaultValue:Xa.offset,description:"Vertical offset of smoke inside the shape (needs innerGlow > 0)"},{name:"angle",type:"number",recommendedRange:[-360,360],defaultValue:Xa.angle,description:"Smoke direction"},...ss.map(e=>e.name==="speed"?{...e,recommendedRange:[0,3]}:e.name==="scale"?{...e,recommendedRange:[.01,4]}:e)]};var ci=_(R()),{worldWidth:HQ,worldHeight:GQ,...vo}=Zn[0].params,MA=["contra.svg","apple.svg","paradigm.svg","paper-logo-only.svg","brave.svg","capy.svg","infinite.svg","linear.svg","mercury.svg","mymind.svg","resend.svg","shopify.svg","wealth-simple.svg","chanel.svg","cibc.svg","cloudflare.svg","discord.svg","nasa.svg","nike.svg","volkswagen.svg","diamond.svg"],R7=()=>{let[e,t]=(0,fi.useState)(-1),[r,o]=(0,fi.useState)("");(0,fi.useEffect)(()=>{if(e>=0){let u=MA[e],c=new Image;c.src=globalThis.__paperAsset(`/images/logos/${u}`),c.onload=()=>o(c)}},[e]);let a=(0,fi.useCallback)(()=>{t(u=>(u+1)%MA.length)},[]),{colors:n,setColors:i}=Me({defaultColors:vo.colors,maxColorCount:Of.maxColorCount}),[s,l]=I(()=>({colorBack:{value:H(vo.colorBack),order:100},colorInner:{value:H(vo.colorInner),order:101},Parameters:E({speed:{...h(zo,"speed",vo.speed),order:200},scale:{...h(zo,"scale",vo.scale),order:201},size:{...h(zo,"size",vo.size),order:202},outerDistortion:{...h(zo,"outerDistortion",vo.outerDistortion),order:203},innerDistortion:{...h(zo,"innerDistortion",vo.innerDistortion),order:204},outerGlow:{...h(zo,"outerGlow",vo.outerGlow),order:205},innerGlow:{...h(zo,"innerGlow",vo.innerGlow),order:206},offset:{...h(zo,"offset",vo.offset,{snaps:[0]}),order:207},angle:{...h(zo,"angle",vo.angle,{step:1,snaps:[0]}),order:208}},{order:200}),Image:E({"Upload image":Kt(u=>o(u??"")),...r&&{"Delete image":ms(()=>o(""))}},{order:-1}),ImageOptions:E({shape:{value:vo.shape,options:Object.keys(zf),order:200,disabled:!!r}},{order:1})}),[n.length,r]);return I(()=>{let u=Object.fromEntries(Zn.map(({name:c,params:{worldWidth:m,worldHeight:f,...g}})=>[c,X(()=>{let{colors:b,...v}=g;i(b),Y(s,l,v)})]));return{Presets:E(u,{order:-2})}}),Z(s,l,vo),oe(s,l,zo,i),J(Zn,{colors:n,...s}),ee(s),(0,ci.jsxs)(ci.Fragment,{children:[(0,ci.jsx)(re,{shaderDef:zo,currentParams:s,children:(0,ci.jsx)(fi.Suspense,{fallback:null,children:(0,ci.jsx)(cm,{onClick:a,...s,colors:n,image:r,suspendWhenProcessingImage:!0})})}),(0,ci.jsx)(te,{shaderDef:zo,currentParams:{colors:n,...s},codeSampleImageName:"images/logos/diamond.svg"})]})},OA=R7;var ps=On[0].params,Jr={name:"God Rays",description:"Animated rays of light radiating from the center, blended with up to 5 colors. The rays are adjustable by size, density, brightness and center glow. Great for dramatic backgrounds, logo reveals, and VFX like energy bursts or sun shafts.",params:[{name:"colors",type:"string[]",defaultValue:[],isColor:!0,description:"Up to 5 ray colors"},{name:"colorBack",type:"string",defaultValue:ps.colorBack,isColor:!0,description:"Background color"},{name:"colorBloom",type:"string",defaultValue:ps.colorBloom,isColor:!0,description:"Color overlay blended with the rays (needs bloom > 0)"},{name:"intensity",type:"number",min:0,recommendedRange:[0,1],defaultValue:ps.intensity,description:"Visibility/strength of the rays"},{name:"density",type:"number",min:0,recommendedRange:[0,1],defaultValue:ps.density,description:"Number of rays"},{name:"spotty",type:"number",min:0,recommendedRange:[0,1],defaultValue:ps.spotty,description:"Length of the rays"},{name:"midSize",type:"number",min:0,recommendedRange:[0,10],defaultValue:ps.midSize,description:"Size of the circular glow shape in the center (needs midIntensity > 0)"},{name:"midIntensity",type:"number",min:0,recommendedRange:[0,1],defaultValue:ps.midIntensity,description:"Brightness/intensity of the central glow (needs midSize > 0)"},{name:"bloom",type:"number",recommendedRange:[0,1],defaultValue:ps.bloom,description:"Strength of the bloom/overlay effect"},...Oe.map(e=>e.name==="speed"?{...e,recommendedRange:[-10,10]}:e.name==="scale"?{...e,recommendedRange:[.01,4]}:e)]};var gs=_(R()),{worldWidth:n$,worldHeight:i$,...eo}=On[0].params,D7=()=>{let{colors:e,setColors:t}=Me({defaultColors:eo.colors,maxColorCount:Tu.maxColorCount}),[r,o]=I(()=>({colorBack:{value:H(eo.colorBack),order:100},colorBloom:{value:H(eo.colorBloom),order:101},Parameters:E({speed:{...h(Jr,"speed",eo.speed,{snaps:[0]}),order:200},scale:{...h(Jr,"scale",eo.scale),order:201},intensity:{...h(Jr,"intensity",eo.intensity),order:202},density:{...h(Jr,"density",eo.density),order:203},spotty:{...h(Jr,"spotty",eo.spotty),order:204},midSize:{...h(Jr,"midSize",eo.midSize,{snaps:[1]}),order:205},midIntensity:{...h(Jr,"midIntensity",eo.midIntensity),order:206},bloom:{...h(Jr,"bloom",eo.bloom),order:207}},{order:200}),Transform:E({offsetX:{...h(Jr,"offsetX",eo.offsetX,{snaps:[0]}),order:208},offsetY:{...h(Jr,"offsetY",eo.offsetY,{snaps:[0]}),order:209},rotation:{...h(Jr,"rotation",eo.rotation,{step:1,snaps:[0]}),order:210}},{order:300})}),[e.length]);return I(()=>{let a=Object.fromEntries(On.map(({name:n,params:{worldWidth:i,worldHeight:s,...l}})=>[n,X(()=>{let{colors:u,...c}=l;t(u),Y(r,o,c)})]));return{Presets:E(a,{order:-1})}}),Z(r,o,eo),oe(r,o,Jr,t),J(On,{colors:e,...r}),ee(r),(0,gs.jsxs)(gs.Fragment,{children:[(0,gs.jsx)(re,{shaderDef:Jr,currentParams:{colors:e,...r},children:(0,gs.jsx)(Wf,{...r,colors:e})}),(0,gs.jsx)(te,{shaderDef:Jr,currentParams:{colors:e,...r}})]})},zA=D7;var Nm=Vn[0].params,ta={name:"Grain Gradient",description:"Multi-color gradients with grainy, noise-textured distortion available in 7 animated abstract forms.",params:[{name:"colors",type:"string[]",defaultValue:[],isColor:!0,description:"Up to 7 colors used in the gradient"},{name:"colorBack",type:"string",defaultValue:Nm.colorBack,isColor:!0,description:"Background color"},{name:"shape",type:"enum",defaultValue:Nm.shape,description:"Shape type",options:["wave","dots","truchet","corners","ripple","blob","sphere"]},{name:"softness",type:"number",recommendedRange:[0,1],defaultValue:Nm.softness,description:"Color transition sharpness (0 = hard edge, 1 = smooth gradient)"},{name:"intensity",type:"number",recommendedRange:[0,1],defaultValue:Nm.intensity,description:"Distortion between color bands"},{name:"noise",type:"number",min:0,max:1,defaultValue:Nm.noise,description:"Grainy noise overlay"},...Oe.map(e=>e.name==="speed"?{...e,recommendedRange:[0,10]}:e.name==="scale"?{...e,recommendedRange:[.01,4]}:e)]};var hs=_(R()),{worldWidth:P$,worldHeight:A$,...ra}=Vn[0].params,k7=()=>{let{colors:e,setColors:t}=Me({defaultColors:ra.colors,maxColorCount:Ou.maxColorCount}),[r,o]=I(()=>({colorBack:{value:H(ra.colorBack),order:100},Parameters:E({speed:{...h(ta,"speed",ra.speed),order:200},scale:{...h(ta,"scale",ra.scale),order:201},shape:{value:ra.shape,options:Object.keys(Cf),order:202},softness:{...h(ta,"softness",ra.softness),order:203},intensity:{...h(ta,"intensity",ra.intensity),order:204},noise:{...h(ta,"noise",ra.noise),order:205}},{order:200}),Transform:E({rotation:{...h(ta,"rotation",ra.rotation,{step:1,snaps:[0]}),order:206},offsetX:{...h(ta,"offsetX",ra.offsetX,{snaps:[0]}),order:207},offsetY:{...h(ta,"offsetY",ra.offsetY,{snaps:[0]}),order:208}},{order:300})}),[e.length]);return I(()=>{let a=Object.fromEntries(Vn.map(({name:n,params:{worldWidth:i,worldHeight:s,...l}})=>[n,X(()=>{let{colors:u,...c}=l;t(u),Y(r,o,c)})]));return{Presets:E(a,{order:-1})}}),Z(r,o,ra),oe(r,o,ta,t),J(Vn,{colors:e,...r}),ee(r),(0,hs.jsxs)(hs.Fragment,{children:[(0,hs.jsx)(re,{shaderDef:ta,currentParams:{colors:e,...r},children:(0,hs.jsx)($f,{...r,colors:e})}),(0,hs.jsx)(te,{shaderDef:ta,currentParams:{colors:e,...r}})]})},BA=k7;var vs=_(N());var Ht=Kn[0].params,er={name:"Halftone CMYK",description:"CMYK halftone printing effect with customizable dot patterns and ink colors for each channel",params:[{name:"colorBack",type:"string",defaultValue:Ht.colorBack,isColor:!0,description:"Background (paper) color"},{name:"colorC",type:"string",defaultValue:Ht.colorC,isColor:!0,description:"Cyan ink color (alpha controls layer transparency, not dot size)"},{name:"colorM",type:"string",defaultValue:Ht.colorM,isColor:!0,description:"Magenta ink color (alpha controls layer transparency, not dot size)"},{name:"colorY",type:"string",defaultValue:Ht.colorY,isColor:!0,description:"Yellow ink color (alpha controls layer transparency, not dot size)"},{name:"colorK",type:"string",defaultValue:Ht.colorK,isColor:!0,description:"Black ink color (alpha controls layer transparency, not dot size)"},{name:"image",type:"HTMLImageElement | string",description:"Image to use for the effect"},{name:"type",type:"enum",defaultValue:Ht.type,description:"Dot type style (dots and ink differ most at low softness)",options:["dots","ink","sharp"]},{name:"size",type:"number",min:0,recommendedRange:[.01,1],defaultValue:Ht.size,description:"Grid size (relative to image box)"},{name:"gridNoise",type:"number",min:0,max:1,defaultValue:Ht.gridNoise,description:"Displaces both dot positions and color sampling points (positions only with sharp type); naturally makes the background more visible"},{name:"softness",type:"number",min:0,max:1,defaultValue:Ht.softness,description:"Dots edge softness"},{name:"contrast",type:"number",recommendedRange:[0,2],defaultValue:Ht.contrast,description:"Input image contrast"},{name:"gainC",type:"number",min:-1,max:1,defaultValue:Ht.gainC,description:"Proportional cyan gain that enhances existing dots (needs colorC alpha > 0)"},{name:"gainM",type:"number",min:-1,max:1,defaultValue:Ht.gainM,description:"Proportional magenta gain that enhances existing dots (needs colorM alpha > 0)"},{name:"gainY",type:"number",min:-1,max:1,defaultValue:Ht.gainY,description:"Proportional yellow gain that enhances existing dots (needs colorY alpha > 0)"},{name:"gainK",type:"number",min:-1,max:1,defaultValue:Ht.gainK,description:"Proportional black gain that enhances existing dots (needs colorK alpha > 0)"},{name:"floodC",type:"number",recommendedRange:[0,1],defaultValue:Ht.floodC,description:"Uniform cyan flood applied to all dots (needs colorC alpha > 0)"},{name:"floodM",type:"number",recommendedRange:[0,1],defaultValue:Ht.floodM,description:"Uniform magenta flood applied to all dots (needs colorM alpha > 0)"},{name:"floodY",type:"number",recommendedRange:[0,1],defaultValue:Ht.floodY,description:"Uniform yellow flood applied to all dots (needs colorY alpha > 0)"},{name:"floodK",type:"number",recommendedRange:[0,1],defaultValue:Ht.floodK,description:"Uniform black flood applied to all dots (needs colorK alpha > 0)"},{name:"grainMixer",type:"number",min:0,recommendedRange:[0,1],defaultValue:Ht.grainMixer,description:"Strength of grain disturbing dots shape"},{name:"grainOverlay",type:"number",min:0,recommendedRange:[0,1],defaultValue:Ht.grainOverlay,description:"Post-processing b/w grain overlay"},{name:"grainSize",type:"number",min:0,recommendedRange:[0,1],defaultValue:Ht.grainSize,description:"Grain texture size for both grain and overlay, relative to image box (needs grainMixer or grainOverlay > 0)"},...Zo.map(e=>e.name==="scale"?{...e,recommendedRange:[.1,4]}:e)]};var mi=_(R()),{worldWidth:W$,worldHeight:q$,...gt}=Kn[0].params,UA=["001.webp","002.webp","003.webp","004.webp","005.webp","006.webp","007.webp","008.webp","009.webp","0010.webp","0011.webp","0012.webp","0013.webp","0014.webp","0015.webp","0016.webp","0017.webp","0018.webp"],T7=()=>{let[e,t]=(0,vs.useState)(-1),[r,o]=(0,vs.useState)(globalThis.__paperAsset("/images/image-filters/0018.webp"));(0,vs.useEffect)(()=>{if(e>=0){let l=UA[e],u=new Image;u.src=globalThis.__paperAsset(`/images/image-filters/${l}`),u.onload=()=>o(u)}},[e]);let a=(0,vs.useCallback)(()=>{t(l=>(l+1)%UA.length)},[]),n=(0,vs.useCallback)(l=>{o(l??""),t(-1)},[]),[i,s]=I(()=>{let l=Object.fromEntries(Kn.map(({name:u,params:{worldWidth:c,worldHeight:m,...f}})=>[u,X(()=>Y(i,s,f))]));return{Colors:E({colorBack:{value:H(gt.colorBack),order:100},colorC:{value:H(gt.colorC),order:101},colorM:{value:H(gt.colorM),order:102},colorY:{value:H(gt.colorY),order:103},colorK:{value:H(gt.colorK),order:104}},{order:100}),Parameters:E({scale:{...h(er,"scale",gt.scale),order:200},type:{value:gt.type,options:Object.keys(Mf),order:201},size:{...h(er,"size",gt.size),order:202},gridNoise:{...h(er,"gridNoise",gt.gridNoise),order:203},softness:{...h(er,"softness",gt.softness),order:204},contrast:{...h(er,"contrast",gt.contrast,{snaps:[1]}),order:205}},{order:200}),Gain:E({gainC:{...h(er,"gainC",gt.gainC,{snaps:[0]}),order:206},gainM:{...h(er,"gainM",gt.gainM,{snaps:[0]}),order:207},gainY:{...h(er,"gainY",gt.gainY,{snaps:[0]}),order:208},gainK:{...h(er,"gainK",gt.gainK,{snaps:[0]}),order:209}},{order:300}),Flood:E({floodC:{...h(er,"floodC",gt.floodC),order:210},floodM:{...h(er,"floodM",gt.floodM),order:211},floodY:{...h(er,"floodY",gt.floodY),order:212},floodK:{...h(er,"floodK",gt.floodK),order:213}},{order:400}),Grain:E({grainMixer:{...h(er,"grainMixer",gt.grainMixer),order:214},grainOverlay:{...h(er,"grainOverlay",gt.grainOverlay),order:215},grainSize:{...h(er,"grainSize",gt.grainSize),order:216}},{order:500}),Image:E({"Upload image":Kt(n)},{order:0}),ImageOptions:E({fit:{value:gt.fit,options:["contain","cover"],order:200}},{order:1}),Presets:E(l,{order:-1})}});return Z(i,s,gt),oe(i,s,er),J(Kn,i),ee(i),(0,mi.jsxs)(mi.Fragment,{children:[(0,mi.jsx)(re,{shaderDef:er,currentParams:i,children:(0,mi.jsx)(um,{onClick:a,...i,image:r})}),(0,mi.jsx)("div",{onClick:a,className:"mx-auto mt-16 mb-48 w-fit text-base text-current/70 select-none",children:"Click to change the sample image"}),(0,mi.jsx)(te,{shaderDef:er,currentParams:i})]})},VA=T7;var bs=_(N());var oa=$n[0].params,wa={name:"Halftone Dots",description:"A halftone-dot image filter featuring customizable grids, color palettes, and dot styles",params:[{name:"colorBack",type:"string",defaultValue:oa.colorBack,isColor:!0,description:"Background color"},{name:"colorFront",type:"string",defaultValue:oa.colorFront,isColor:!0,description:"Foreground color (needs originalColors off)"},{name:"image",type:"HTMLImageElement | string",description:"Image to use for the effect"},{name:"type",type:"enum",defaultValue:oa.type,description:"Dot style",options:["classic","gooey","holes","soft"]},{name:"originalColors",type:"boolean",defaultValue:oa.originalColors,description:"Use the sampled image\u2019s original colors instead of colorFront",options:["true","false"]},{name:"inverted",type:"boolean",defaultValue:oa.inverted,description:"Inverts the image luminance, doesn\u2019t affect the color scheme (needs contrast > 0)",options:["true","false"]},{name:"grid",type:"enum",defaultValue:oa.grid,description:"Dots grid type",options:["square","hex"]},{name:"size",type:"number",min:0,recommendedRange:[.01,1],defaultValue:oa.size,description:"Grid size relative to the image box"},{name:"radius",type:"number",min:0,recommendedRange:[0,2],defaultValue:oa.radius,description:"Maximum dot size (relative to the grid cell)"},{name:"contrast",type:"number",min:0,recommendedRange:[0,1],defaultValue:oa.contrast,description:"Contrast of the sampled image: at 0 luminance is flat, so all dots are equal size and the image is lost (with originalColors, dots still take the image colors)"},{name:"grainMixer",type:"number",min:0,recommendedRange:[0,1],defaultValue:oa.grainMixer,description:"Strength of grain distortion applied to shape edges"},{name:"grainOverlay",type:"number",min:0,recommendedRange:[0,1],defaultValue:oa.grainOverlay,description:"Post-processing b/w grain overlay"},{name:"grainSize",type:"number",min:0,recommendedRange:[0,1],defaultValue:oa.grainSize,description:"Scale of both grain distortion and grain overlay (needs grainMixer or grainOverlay > 0)"},...Zo.map(e=>e.name==="scale"?{...e,recommendedRange:[.1,4]}:e)]};var di=_(R()),{worldWidth:pK,worldHeight:gK,...to}=$n[0].params,NA=["001.webp","002.webp","003.webp","004.webp","005.webp","006.webp","007.webp","008.webp","009.webp","0010.webp","0011.webp","0012.webp","0013.webp","0014.webp","0015.webp","0016.webp","0017.webp","0018.webp"],M7=()=>{let[e,t]=(0,bs.useState)(-1),[r,o]=(0,bs.useState)(globalThis.__paperAsset("/images/image-filters/0018.webp"));(0,bs.useEffect)(()=>{if(e>=0){let l=NA[e],u=new Image;u.src=globalThis.__paperAsset(`/images/image-filters/${l}`),u.onload=()=>o(u)}},[e]);let a=(0,bs.useCallback)(()=>{t(l=>(l+1)%NA.length)},[]),n=(0,bs.useCallback)(l=>{o(l??""),t(-1)},[]),[i,s]=I(()=>{let l=Object.fromEntries($n.map(({name:u,params:{worldWidth:c,worldHeight:m,...f}})=>[u,X(()=>Y(i,s,f))]));return{Colors:E({colorBack:{value:H(to.colorBack),order:100},colorFront:{value:H(to.colorFront),order:101}},{order:100}),Parameters:E({scale:{...h(wa,"scale",to.scale),order:200},type:{value:to.type,options:Object.keys(kf),order:201},originalColors:{value:to.originalColors,order:202},inverted:{value:to.inverted,order:203},grid:{value:to.grid,options:Object.keys(Tf),order:204},size:{...h(wa,"size",to.size),order:205},radius:{...h(wa,"radius",to.radius,{snaps:[1]}),order:206},contrast:{...h(wa,"contrast",to.contrast),order:207}},{order:200}),Grain:E({grainMixer:{...h(wa,"grainMixer",to.grainMixer),order:208},grainOverlay:{...h(wa,"grainOverlay",to.grainOverlay),order:209},grainSize:{...h(wa,"grainSize",to.grainSize),order:210}},{order:300}),Image:E({"Upload image":Kt(n)},{order:0}),ImageOptions:E({fit:{value:to.fit,options:["contain","cover"],order:200}},{order:1}),Presets:E(l,{order:-1})}});return Z(i,s,to),oe(i,s,wa),J($n,i),ee(i),(0,di.jsxs)(di.Fragment,{children:[(0,di.jsx)(re,{shaderDef:wa,currentParams:i,children:(0,di.jsx)(lm,{onClick:a,...i,image:r})}),(0,di.jsx)("div",{onClick:a,className:"mx-auto mt-16 mb-48 w-fit text-base text-current/70 select-none",children:"Click to change the sample image"}),(0,di.jsx)(te,{shaderDef:wa,currentParams:i})]})},IA=M7;var gi=_(N());var cc=Xn[0].params,bo={name:"Heatmap",description:"A glowing gradient of colors flowing through an input shape. The effect creates a smoothly animated wave of intensity across the image. With default colors, it shifts from cool blues to hot reds, like thermal energy radiating through the shape.",params:[{name:"colors",type:"string[]",defaultValue:[],isColor:!0,description:"Up to 10 colors used to color the heatmap"},{name:"colorBack",type:"string",defaultValue:cc.colorBack,isColor:!0,description:"Background color"},{name:"image",type:"HTMLImageElement | string",description:"Image to use for the effect"},{name:"angle",type:"number",recommendedRange:[-360,360],defaultValue:cc.angle,description:"Direction of the heatwaves (angle relative to the shape), needs innerGlow or outerGlow > 0"},{name:"noise",type:"number",defaultValue:cc.noise,min:0,recommendedRange:[0,1],description:"Grain applied across the entire graphic"},{name:"innerGlow",type:"number",defaultValue:cc.innerGlow,min:0,recommendedRange:[0,1],description:"Size of the heated area inside the input shape"},{name:"outerGlow",type:"number",defaultValue:cc.outerGlow,min:0,recommendedRange:[0,1],description:"Size of the heated area outside the input shape"},{name:"contour",type:"number",recommendedRange:[0,1],defaultValue:cc.contour,description:"Heat intensity near the edges of the input shape"},...ss.map(e=>e.name==="speed"?{...e,recommendedRange:[0,5]}:e.name==="scale"?{...e,recommendedRange:[.01,4]}:e)]};var pi=_(R()),{worldWidth:OK,worldHeight:zK,...Bo}=Xn[0].params,HA=["contra.svg","apple.svg","paradigm.svg","paper-logo-only.svg","brave.svg","capy.svg","infinite.svg","linear.svg","mercury.svg","mymind.svg","resend.svg","shopify.svg","wealth-simple.svg","chanel.svg","cibc.svg","cloudflare.svg","discord.svg","nasa.svg","nike.svg","volkswagen.svg","diamond.svg"],O7=()=>{let[e,t]=(0,gi.useState)(-1),[r,o]=(0,gi.useState)(globalThis.__paperAsset("/images/logos/diamond.svg"));(0,gi.useEffect)(()=>{if(e>=0){let u=HA[e],c=new Image;c.src=globalThis.__paperAsset(`/images/logos/${u}`),c.onload=()=>o(c)}},[e]);let a=(0,gi.useCallback)(()=>{t(u=>(u+1)%HA.length)},[]),{colors:n,setColors:i}=Me({defaultColors:Bo.colors,maxColorCount:Bu.maxColorCount}),[s,l]=I(()=>({colorBack:{value:H(Bo.colorBack),order:100},Parameters:E({speed:{...h(bo,"speed",Bo.speed),order:200},scale:{...h(bo,"scale",Bo.scale),order:201},angle:{...h(bo,"angle",Bo.angle,{step:1,snaps:[0]}),order:202},noise:{...h(bo,"noise",Bo.noise),order:203},innerGlow:{...h(bo,"innerGlow",Bo.innerGlow),order:204},outerGlow:{...h(bo,"outerGlow",Bo.outerGlow),order:205},contour:{...h(bo,"contour",Bo.contour),order:206}},{order:200}),Transform:E({rotation:{...h(bo,"rotation",Bo.rotation,{step:1,snaps:[0]}),order:207},offsetX:{...h(bo,"offsetX",Bo.offsetX,{snaps:[0]}),order:208},offsetY:{...h(bo,"offsetY",Bo.offsetY,{snaps:[0]}),order:209}},{order:300}),Image:E({"Upload image":Kt(u=>o(u??""))},{order:-1})}),[n.length]);return I(()=>{let u=Object.fromEntries(Xn.map(({name:c,params:{worldWidth:m,worldHeight:f,...g}})=>[c,X(()=>{let{colors:b,...v}=g;i(b),Y(s,l,v)})]));return{Presets:E(u,{order:-2})}}),Z(s,l,Bo),oe(s,l,bo,i),J(Xn,{colors:n,...s}),ee(s),(0,pi.jsxs)(pi.Fragment,{children:[(0,pi.jsx)(re,{shaderDef:bo,currentParams:{colors:n,...s},children:(0,pi.jsx)(gi.Suspense,{fallback:null,children:(0,pi.jsx)(im,{onClick:a,...s,colors:n,image:r,suspendWhenProcessingImage:!0})})}),(0,pi.jsx)(te,{shaderDef:bo,currentParams:{colors:n,...s},codeSampleImageName:"images/logos/diamond.svg"})]})},GA=O7;var xs=_(N());var ys=jn[0].params,El={name:"Image Dithering",description:"A dithering image filter with support for 4 dithering modes and multiple color palettes (2-color, 3-color, and multicolor options, using either predefined colors or colors sampled from the original image).",params:[{name:"colorBack",type:"string",defaultValue:ys.colorBack,isColor:!0,description:"Background color (needs originalColors off)"},{name:"colorFront",type:"string",defaultValue:ys.colorFront,isColor:!0,description:"Foreground color (needs originalColors off)"},{name:"colorHighlight",type:"string",defaultValue:ys.colorHighlight,isColor:!0,description:"Secondary foreground color (set it same as colorFront to get a classic 2-color dithering), needs originalColors off"},{name:"image",type:"HTMLImageElement | string",description:"Image to use for the effect"},{name:"type",type:"enum",defaultValue:ys.type,description:"Dithering type",options:["random","2x2","4x4","8x8"]},{name:"originalColors",type:"boolean",defaultValue:ys.originalColors,description:"Use the original colors of the image",options:["true","false"]},{name:"inverted",type:"boolean",defaultValue:ys.inverted,description:"Inverts the image luminance, doesn\u2019t affect the color scheme",options:["true","false"]},{name:"size",type:"number",min:0,recommendedRange:[.1,120],defaultValue:ys.size,description:"Pixel size of dithering grid; linked to the screen space, not to the image box"},{name:"colorSteps",type:"number",min:1,max:7,step:1,defaultValue:ys.colorSteps,description:"Number of colors to use (applies to both color modes)"},...Zo.map(e=>e.name==="scale"?{...e,recommendedRange:[.1,4]}:e)]};var hi=_(R()),{worldWidth:eZ,worldHeight:tZ,...Ca}=jn[0].params,LA=["001.webp","002.webp","003.webp","004.webp","005.webp","006.webp","007.webp","008.webp","009.webp","0010.webp","0011.webp","0012.webp","0013.webp","0014.webp","0015.webp","0016.webp","0017.webp","0018.webp"],z7=()=>{let[e,t]=(0,xs.useState)(-1),[r,o]=(0,xs.useState)(globalThis.__paperAsset("/images/image-filters/0018.webp"));(0,xs.useEffect)(()=>{if(e>=0){let l=LA[e],u=new Image;u.src=globalThis.__paperAsset(`/images/image-filters/${l}`),u.onload=()=>o(u)}},[e]);let a=(0,xs.useCallback)(()=>{t(l=>(l+1)%LA.length)},[]),n=(0,xs.useCallback)(l=>{o(l??""),t(-1)},[]),[i,s]=I(()=>{let l=Object.fromEntries(jn.map(({name:u,params:{worldWidth:c,worldHeight:m,...f}})=>[u,X(()=>Y(i,s,f))]));return{Colors:E({colorBack:{value:H(Ca.colorBack),order:100},colorFront:{value:H(Ca.colorFront),order:101},colorHighlight:{value:H(Ca.colorHighlight),order:102}},{order:100}),Parameters:E({scale:{...h(El,"scale",Ca.scale),order:200},type:{value:Ca.type,options:Object.keys(Sn),order:201},originalColors:{value:Ca.originalColors,order:202},inverted:{value:Ca.inverted,order:203},size:{...h(El,"size",Ca.size,{step:.1}),order:204},colorSteps:{...h(El,"colorSteps",Ca.colorSteps),order:205}},{order:200}),Image:E({"Upload image":Kt(n)},{order:0}),ImageOptions:E({fit:{value:Ca.fit,options:["contain","cover"],order:200}},{order:1}),Presets:E(l,{order:-1})}});return Z(i,s,Ca),oe(i,s,El),J(jn,i),ee(i),(0,hi.jsxs)(hi.Fragment,{children:[(0,hi.jsx)(re,{shaderDef:El,currentParams:i,children:(0,hi.jsx)(am,{onClick:a,...i,image:r})}),(0,hi.jsx)("div",{onClick:a,className:"mx-auto mt-16 mb-48 w-fit text-base text-current/70 select-none",children:"Click to change the sample image"}),(0,hi.jsx)(te,{shaderDef:El,currentParams:i})]})},FA=z7;var Ss=_(N());var tr=Wn[0].params,st={name:"Lens Distortion",description:"Lens Distortion image filter separates an image into shifting color layers (recreating the chromatic aberration of a lens) and warps the image geometry itself, curving it outward or inward like barrel and pincushion distortion.",params:[{name:"image",type:"HTMLImageElement | string",description:"Image to use for the effect"},{name:"imageX",type:"number",recommendedRange:[-1,1],defaultValue:tr.imageX,description:"Pans the image horizontally behind the effect without moving the effect (0 = centered)"},{name:"imageY",type:"number",recommendedRange:[-1,1],defaultValue:tr.imageY,description:"Pans the image vertically behind the effect without moving the effect (0 = centered)"},{name:"spread",type:"number",recommendedRange:[0,1],defaultValue:tr.spread,description:"Color split strength, how far the layers are pushed apart; the master control for chromatic aberration: at 0 there is no split and other color controls do nothing"},{name:"bias",type:"number",recommendedRange:[-1,1],defaultValue:tr.bias,description:"Color distribution along the spread: 0 = even, toward \xB11 = bunched at one end of the fan and spread out at the other (needs spread > 0, count > 2)"},{name:"angle",type:"number",recommendedRange:[-360,360],defaultValue:tr.angle,description:"Angle of the color spread in degrees (needs spread > 0, perspective < 1)"},{name:"perspective",type:"number",recommendedRange:[0,1],defaultValue:tr.perspective,description:"Spread direction: 0 = straight line along angle, 1 = radial burst from the center (needs spread > 0)"},{name:"count",type:"number",min:2,max:50,step:1,defaultValue:tr.count,description:"Number of color layers in the spread: more blend into a blur, fewer stay as separate ghost copies (needs spread > 0)"},{name:"dispersion",type:"number",min:0,recommendedRange:[0,1],defaultValue:tr.dispersion,description:"Color dispersion: 1 = each layer gets its own spectrum color for a chromatic aberration look, 0 = all layers keep the image color for a plain blur (needs spread > 0)"},{name:"dispersionShift",type:"number",recommendedRange:[-1,1],defaultValue:tr.dispersionShift,description:"Where dispersion applies: 0 = whole image, -1 = soft circular center zone only, 1 = edges only (needs spread > 0, dispersion > 0)"},{name:"dispersionColor",type:"number",min:0,max:1,defaultValue:tr.dispersionColor,description:"Rotates the colors around the hue wheel, 0 to 1 for a full turn (needs spread > 0, dispersion > 0)"},{name:"focusCenter",type:"number",min:0,max:1,defaultValue:tr.focusCenter,description:"Reduces the spread in a circular center zone: 0 = full spread, higher = layers move closer, creating a focus illusion (needs spread > 0)"},{name:"focusEdges",type:"number",min:0,max:1,defaultValue:tr.focusEdges,description:"Reduces the spread along the image edges: 0 = full spread, 1 = original image at the edges whatever the spread (needs spread > 0)"},{name:"swirl",type:"number",recommendedRange:[-1,1],defaultValue:tr.swirl,description:"Bends the spread around the image center so layers trail along circles like a vortex; each layer rotates by an angle growing along the spread, fading out beyond the inscribed circle (needs spread > 0)"},{name:"noise",type:"number",min:0,recommendedRange:[0,1],defaultValue:tr.noise,description:"Noise distortion over the spread direction within the spread distance (needs spread > 0)"},{name:"noiseFrequency",type:"number",min:0,recommendedRange:[0,1],defaultValue:tr.noiseFrequency,description:"Noise frequency (scale), higher value gives more detailed distortion (needs spread > 0, noise > 0)"},{name:"noiseOffset",type:"number",recommendedRange:[0,1],defaultValue:tr.noiseOffset,description:"Moves the noise diagonally; works as a seed for a different scatter (needs spread > 0, noise > 0)"},{name:"lensBulge",type:"number",recommendedRange:[-1,1],defaultValue:tr.lensBulge,description:"Lens warp of the image geometry, applied before the color spread: 0 = flat, positive = fisheye bulge, negative = pincushion; strong positive values fade the corners"},{name:"lensCircle",type:"number",recommendedRange:[0,1],defaultValue:tr.lensCircle,description:"Squeezes pixels outside the circle inward: 0 = off, 1 = exact circular image at any lensBulge; near the rim it also makes the spread radial and damps it, keeping the edge clean"},{name:"grainMixer",type:"number",min:0,recommendedRange:[0,1],defaultValue:tr.grainMixer,description:"Scatters the spread with grain noise, breaking up the edges of the colored layers (needs spread > 0)"},{name:"grainOverlay",type:"number",min:0,recommendedRange:[0,1],defaultValue:tr.grainOverlay,description:"Post-processing b/w grain overlay"},...Zo.map(e=>e.name==="scale"?{...e,recommendedRange:[.1,4]}:e)]};var vi=_(R()),{worldWidth:vZ,worldHeight:bZ,...wt}=Wn[0].params,YA=["001.webp","002.webp","003.webp","004.webp","005.webp","006.webp","007.webp","008.webp","009.webp","0010.webp","0011.webp","0012.webp","0013.webp","0014.webp","0015.webp","0016.webp","0017.webp","0018.webp"],B7=()=>{let[e,t]=(0,Ss.useState)(-1),[r,o]=(0,Ss.useState)(globalThis.__paperAsset("/images/image-filters/0018.webp"));(0,Ss.useEffect)(()=>{if(e>=0){let l=YA[e],u=new Image;u.src=globalThis.__paperAsset(`/images/image-filters/${l}`),u.onload=()=>o(u)}},[e]);let a=(0,Ss.useCallback)(()=>{t(l=>(l+1)%YA.length)},[]),n=(0,Ss.useCallback)(l=>{o(l??""),t(-1)},[]),[i,s]=I(()=>{let l=Object.fromEntries(Wn.map(({name:u,params:{worldWidth:c,worldHeight:m,...f}})=>[u,X(()=>Y(i,s,f))]));return{Parameters:E({scale:{...h(st,"scale",wt.scale),order:200},spread:{...h(st,"spread",wt.spread),order:201},bias:{...h(st,"bias",wt.bias,{snaps:[0]}),order:202},angle:{...h(st,"angle",wt.angle,{step:1,snaps:[0]}),order:203},perspective:{...h(st,"perspective",wt.perspective),order:204},count:{...h(st,"count",wt.count),order:205},dispersion:{...h(st,"dispersion",wt.dispersion),order:206},dispersionShift:{...h(st,"dispersionShift",wt.dispersionShift,{snaps:[0]}),order:207},dispersionColor:{...h(st,"dispersionColor",wt.dispersionColor),order:208},focusCenter:{...h(st,"focusCenter",wt.focusCenter),order:209},focusEdges:{...h(st,"focusEdges",wt.focusEdges),order:210},swirl:{...h(st,"swirl",wt.swirl,{snaps:[0]}),order:211},noise:{...h(st,"noise",wt.noise),order:212},noiseFrequency:{...h(st,"noiseFrequency",wt.noiseFrequency),order:213},noiseOffset:{...h(st,"noiseOffset",wt.noiseOffset),order:214},lensBulge:{...h(st,"lensBulge",wt.lensBulge,{snaps:[0]}),order:215},lensCircle:{...h(st,"lensCircle",wt.lensCircle),order:216}},{order:200}),Grain:E({grainMixer:{...h(st,"grainMixer",wt.grainMixer),order:217},grainOverlay:{...h(st,"grainOverlay",wt.grainOverlay),order:218}},{order:300}),Image:E({"Upload image":Kt(n)},{order:0}),ImageOptions:E({fit:{value:wt.fit,options:["contain","cover"],order:200},imageX:{...h(st,"imageX",wt.imageX,{snaps:[0]}),order:201},imageY:{...h(st,"imageY",wt.imageY,{snaps:[0]}),order:202}},{order:1}),Presets:E(l,{order:-1})}});return Z(i,s,wt),oe(i,s,st),J(Wn,i),ee(i),(0,vi.jsxs)(vi.Fragment,{children:[(0,vi.jsx)(re,{shaderDef:st,currentParams:i,children:(0,vi.jsx)(nm,{onClick:a,...i,image:r})}),(0,vi.jsx)("div",{onClick:a,className:"mx-auto mt-16 mb-48 w-fit text-base text-current/70 select-none",children:"Click to change the sample image"}),(0,vi.jsx)(te,{shaderDef:st,currentParams:i})]})},jA=B7;var Cg=_(N());var Qa=Qn[0].params,Vr={name:"Liquid Metal",description:"Futuristic liquid metal material applied to uploaded logo or abstract shape.",params:[{name:"colorBack",type:"string",defaultValue:Qa.colorBack,isColor:!0,description:"Background color"},{name:"colorTint",type:"string",defaultValue:Qa.colorTint,isColor:!0,description:"Overlay color (color burn blending used)"},{name:"image",type:"HTMLImageElement | string",description:"Optional image used as an effect mask. A transparent background is required."},{name:"shape",type:"enum",defaultValue:Qa.shape,description:"Predefined shape used as an effect mask (none = the effect fills the canvas), needs no image",options:["none","circle","daisy","diamond","metaballs"]},{name:"repetition",type:"number",recommendedRange:[1,10],defaultValue:Qa.repetition,description:"Density of pattern stripes"},{name:"contour",type:"number",min:0,max:1,defaultValue:Qa.contour,description:"Strength of the distortion on the shape edges"},{name:"distortion",type:"number",recommendedRange:[0,1],defaultValue:Qa.distortion,description:"Noise distortion over the stripes pattern"},{name:"softness",type:"number",min:0,recommendedRange:[0,1],defaultValue:Qa.softness,description:"Color transition sharpness (0 = hard edge, 1 = smooth gradient)"},{name:"angle",type:"number",recommendedRange:[-360,360],defaultValue:Qa.angle,description:"Direction of pattern animation (angle relative to the shape)"},{name:"shiftRed",type:"number",recommendedRange:[-1,1],defaultValue:Qa.shiftRed,description:"R-channel dispersion"},{name:"shiftBlue",type:"number",recommendedRange:[-1,1],defaultValue:Qa.shiftBlue,description:"B-channel dispersion"},...ss.map(e=>e.name==="speed"?{...e,recommendedRange:[0,5]}:e.name==="scale"?{...e,recommendedRange:[.01,4]}:e)]};var bi=_(R()),{worldWidth:VZ,worldHeight:NZ,...Er}=Qn[0].params,U7=()=>{let[e,t]=(0,Cg.useState)(""),[r,o]=I(()=>{let a=Object.fromEntries(Qn.map(({name:n,params:{worldWidth:i,worldHeight:s,...l}})=>[n,X(()=>Y(r,o,l))]));return{Colors:E({colorBack:{value:H(Er.colorBack),order:100},colorTint:{value:H(Er.colorTint),order:101}},{order:100}),Parameters:E({speed:{...h(Vr,"speed",Er.speed),order:200},scale:{...h(Vr,"scale",Er.scale),order:201},repetition:{...h(Vr,"repetition",Er.repetition),order:202},contour:{...h(Vr,"contour",Er.contour),order:203},distortion:{...h(Vr,"distortion",Er.distortion),order:204},softness:{...h(Vr,"softness",Er.softness),order:205},angle:{...h(Vr,"angle",Er.angle,{step:1,snaps:[0]}),order:206},shiftRed:{...h(Vr,"shiftRed",Er.shiftRed,{snaps:[0]}),order:207},shiftBlue:{...h(Vr,"shiftBlue",Er.shiftBlue,{snaps:[0]}),order:208}},{order:200}),Transform:E({rotation:{...h(Vr,"rotation",Er.rotation,{step:1,snaps:[0]}),order:209},offsetX:{...h(Vr,"offsetX",Er.offsetX,{snaps:[0]}),order:210},offsetY:{...h(Vr,"offsetY",Er.offsetY,{snaps:[0]}),order:211}},{order:300}),Image:E({"Upload image":Kt(n=>t(n??"")),...e&&{"Delete image":ms(()=>t(""))}}),ImageOptions:E({shape:{value:Er.shape,options:Object.keys(Df),order:200,disabled:!!e},fit:{value:Er.fit,options:["contain","cover"],order:201}},{order:1}),Presets:E(a,{order:-1})}},[e]);return Z(r,o,Er),oe(r,o,Vr),J(Qn,r),ee(r),(0,bi.jsxs)(bi.Fragment,{children:[(0,bi.jsx)(re,{shaderDef:Vr,currentParams:r,children:(0,bi.jsx)(Cg.Suspense,{fallback:null,children:(0,bi.jsx)(sm,{...r,image:e,suspendWhenProcessingImage:!0})})}),(0,bi.jsx)(te,{shaderDef:Vr,currentParams:r,codeSampleImageName:"images/logos/diamond.svg"})]})},WA=U7;var Pg=_n[0].params,Uo={name:"Mesh Gradient",description:"A flowing composition of color spots, moving along distinct trajectories and transformed by organic distortion.",params:[{name:"colors",type:"string[]",defaultValue:[],isColor:!0,description:"Up to 10 color spots"},{name:"distortion",type:"number",recommendedRange:[0,1],defaultValue:Pg.distortion,description:"Power of organic noise distortion"},{name:"swirl",type:"number",recommendedRange:[0,1],defaultValue:Pg.swirl,description:"Power of vortex distortion"},{name:"grainMixer",type:"number",min:0,recommendedRange:[0,1],defaultValue:Pg.grainMixer,description:"Strength of grain distortion applied to the shapes\u2019 edges"},{name:"grainOverlay",type:"number",min:0,recommendedRange:[0,1],defaultValue:Pg.grainOverlay,description:"Post-processing b/w grain overlay"},...Oe.map(e=>e.name==="speed"?{...e,recommendedRange:[0,5]}:e.name==="scale"?{...e,recommendedRange:[.01,10]}:e)]};var _s=_(R()),{worldWidth:tJ,worldHeight:rJ,...Pa}=_n[0].params,V7=()=>{let{colors:e,setColors:t}=Me({defaultColors:Pa.colors,maxColorCount:Au.maxColorCount}),[r,o]=I(()=>({Parameters:E({speed:{...h(Uo,"speed",Pa.speed),order:200},scale:{...h(Uo,"scale",Pa.scale),order:201},distortion:{...h(Uo,"distortion",Pa.distortion),order:202},swirl:{...h(Uo,"swirl",Pa.swirl),order:203}},{order:200}),Grain:E({grainMixer:{...h(Uo,"grainMixer",Pa.grainMixer),order:204},grainOverlay:{...h(Uo,"grainOverlay",Pa.grainOverlay),order:205}},{order:300}),Transform:E({offsetX:{...h(Uo,"offsetX",Pa.offsetX,{snaps:[0]}),order:206},offsetY:{...h(Uo,"offsetY",Pa.offsetY,{snaps:[0]}),order:207},rotation:{...h(Uo,"rotation",Pa.rotation,{step:1,snaps:[0]}),order:208}},{order:400})}),[e.length]);return I(()=>{let a=Object.fromEntries(_n.map(({name:n,params:{worldWidth:i,worldHeight:s,...l}})=>[n,X(()=>{let{colors:u,...c}=l;t(u),Y(r,o,c)})]));return{Presets:E(a,{order:-1})}}),Z(r,o,Pa),oe(r,o,Uo,t),J(_n,{colors:e,...r}),ee(r),(0,_s.jsxs)(_s.Fragment,{children:[(0,_s.jsx)(re,{shaderDef:Uo,currentParams:{colors:e,...r},children:(0,_s.jsx)(Bf,{...r,colors:e})}),(0,_s.jsx)(te,{shaderDef:Uo,currentParams:{colors:e,...r}})]})},qA=V7;var Yb=Rn[0].params,Aa={name:"Metaballs",description:"Up to 20 colored gooey balls moving around the center and merging into smooth organic shapes.",params:[{name:"colors",type:"string[]",defaultValue:[],isColor:!0,description:"Up to 8 base colors, applied to the balls in order (colors beyond count are unused)"},{name:"colorBack",type:"string",defaultValue:Yb.colorBack,isColor:!0,description:"Background color"},{name:"size",type:"number",min:0,recommendedRange:[.01,1.25],defaultValue:Yb.size,description:"Size of the balls"},{name:"count",type:"number",min:1,max:20,defaultValue:Yb.count,description:"Number of balls (fractional values shrink the last ball)"},...Oe.map(e=>e.name==="speed"?{...e,recommendedRange:[0,10]}:e.name==="scale"?{...e,recommendedRange:[.01,4]}:e)]};var ws=_(R()),{worldWidth:xJ,worldHeight:SJ,...$a}=Rn[0].params,N7=()=>{let{colors:e,setColors:t}=Me({defaultColors:$a.colors,maxColorCount:ll.maxColorCount}),[r,o]=I(()=>({colorBack:{value:H($a.colorBack),order:100},Parameters:E({speed:{...h(Aa,"speed",$a.speed),order:200},scale:{...h(Aa,"scale",$a.scale),order:201},size:{...h(Aa,"size",$a.size,{snaps:[1]}),order:202},count:{...h(Aa,"count",$a.count),order:203}},{order:200}),Transform:E({offsetX:{...h(Aa,"offsetX",$a.offsetX,{snaps:[0]}),order:204},offsetY:{...h(Aa,"offsetY",$a.offsetY,{snaps:[0]}),order:205},rotation:{...h(Aa,"rotation",$a.rotation,{step:1,snaps:[0]}),order:206}},{order:300})}),[e.length]);return I(()=>{let a=Object.fromEntries(Rn.map(({name:n,params:{worldWidth:i,worldHeight:s,...l}})=>[n,X(()=>{let{colors:u,...c}=l;t(u),Y(r,o,c)})]));return{Presets:E(a,{order:-1})}}),Z(r,o,$a),oe(r,o,Aa,t),J(Rn,{colors:e,...r}),ee(r),(0,ws.jsxs)(ws.Fragment,{children:[(0,ws.jsx)(re,{shaderDef:Aa,currentParams:{colors:e,...r},children:(0,ws.jsx)(Gf,{...r,colors:e})}),(0,ws.jsx)(te,{shaderDef:Aa,currentParams:{colors:e,...r}})]})},XA=N7;var Im=Cn[0].params,yi={name:"Neuro Noise",description:"A glowing, web-like structure of fluid lines and soft intersections. Great for creating atmospheric, organic-yet-futuristic visuals.",params:[{name:"colorFront",type:"string",defaultValue:Im.colorFront,isColor:!0,description:"Graphics highlight color"},{name:"colorMid",type:"string",defaultValue:Im.colorMid,isColor:!0,description:"Graphics main color"},{name:"colorBack",type:"string",defaultValue:Im.colorBack,isColor:!0,description:"Background color"},{name:"brightness",type:"number",min:0,recommendedRange:[0,1],defaultValue:Im.brightness,description:"Luminosity of the crossing points"},{name:"contrast",type:"number",recommendedRange:[0,1],defaultValue:Im.contrast,description:"Sharpness of the transition between colorMid and colorBack"},...Oe.map(e=>e.name==="speed"?{...e,recommendedRange:[0,10]}:e.name==="scale"?{...e,recommendedRange:[.01,4]}:e)]};var aa=_(R()),{worldWidth:VJ,worldHeight:NJ,...xi}=Cn[0].params,I7=()=>{let[e,t]=I(()=>{let r=Object.fromEntries(Cn.map(({name:o,params:{worldWidth:a,worldHeight:n,...i}})=>[o,X(()=>Y(e,t,i))]));return{Colors:E({colorFront:{value:H(xi.colorFront),order:100},colorMid:{value:H(xi.colorMid),order:101},colorBack:{value:H(xi.colorBack),order:102}},{order:100}),Parameters:E({speed:{...h(yi,"speed",xi.speed),order:200},scale:{...h(yi,"scale",xi.scale),order:201},brightness:{...h(yi,"brightness",xi.brightness),order:202},contrast:{...h(yi,"contrast",xi.contrast),order:203}},{order:200}),Transform:E({rotation:{...h(yi,"rotation",xi.rotation,{step:1,snaps:[0]}),order:204}},{order:300}),Presets:E(r,{order:-1})}});return Z(e,t,xi),oe(e,t,yi),J(Cn,e),ee(e),(0,aa.jsxs)(aa.Fragment,{children:[(0,aa.jsx)(re,{shaderDef:yi,currentParams:e,children:(0,aa.jsx)(Vf,{...e})}),(0,aa.jsx)(te,{shaderDef:yi,currentParams:e,notes:(0,aa.jsxs)(aa.Fragment,{children:["Thanks to"," ",(0,aa.jsx)("a",{href:"https://x.com/zozuar",target:"_blank",rel:"noopener",children:"zozuar"})," ","for the amazing"," ",(0,aa.jsx)("a",{href:"https://twigl.app/?ol=true&ss=-NOAlYulOVLklxMdxBDx",target:"_blank",rel:"noopener",children:"recursive fractal noise algorithm"}),"."]})})]})},QA=I7;var Cs=_(N());var Ct=Ln[0].params,ht={name:"Paper Texture",description:"Static texture built from a combination of grains, noises and fold patterns; works as an image filter or as a standalone texture",params:[{name:"colorBack",type:"string",defaultValue:Ct.colorBack,isColor:!0,description:"Color behind the paper sheet, visible where clip cuts the image away, or through a semi-transparent colorPaper or colorShadow"},{name:"colorPaper",type:"string",defaultValue:Ct.colorPaper,isColor:!0,description:"Color of the paper sheet, can be blended into the image"},{name:"colorShadow",type:"string",defaultValue:Ct.colorShadow,isColor:!0,description:"Color of the patterns (grain, fiber, crumples, wrinkles and folds) over the paper sheet, can be blended into the image"},{name:"image",type:"HTMLImageElement | string",description:"Image over the paper texture; it can be blended into the texture and bend by it"},{name:"clip",type:"boolean",defaultValue:Ct.clip,description:"Cuts the paper sheet to the image frame (needs image)"},{name:"distortion",type:"number",recommendedRange:[-1,1],defaultValue:Ct.distortion,description:"How much the image bends with the paper surface; negative values bend it the opposite way (needs image)"},{name:"blending",type:"number",min:0,recommendedRange:[0,1],defaultValue:Ct.blending,description:"Amount of image-to-paper blending (0 = original image color, 1 = image multiplied with the paper pattern), needs image"},{name:"seed",type:"number",recommendedRange:[0,1e3],defaultValue:Ct.seed,description:"Seed applied to every pattern: crumples, wrinkles, folds, roughness, fiber and drops"},{name:"angle",type:"number",recommendedRange:[-360,360],defaultValue:Ct.angle,description:"Light direction, clockwise from the canvas top; also sets the direction of the roughness rows (needs crumples, wrinkles, folds, roughnessRows or drops > 0)"},{name:"roughness",type:"number",min:0,recommendedRange:[0,1],defaultValue:Ct.roughness,description:"Fine grain covering the surface evenly"},{name:"roughnessSize",type:"number",recommendedRange:[0,1],defaultValue:Ct.roughnessSize,description:"Scale of the roughness grain (needs roughness > 0)"},{name:"roughnessRows",type:"number",min:0,recommendedRange:[0,1],defaultValue:Ct.roughnessRows,description:"Aligns roughness into stripes: 0 = even scatter, 1 = laid-paper rows running across the angle direction (needs roughness > 0)"},{name:"fiber",type:"number",min:0,recommendedRange:[0,1],defaultValue:Ct.fiber,description:"Curly thread-like noise covering the surface evenly"},{name:"fiberSize",type:"number",recommendedRange:[0,1],defaultValue:Ct.fiberSize,description:"Scale of the fiber noise (needs fiber > 0)"},{name:"drops",type:"number",min:0,recommendedRange:[0,1],defaultValue:Ct.drops,description:"Speckle visibility; unlike other patterns it darkens the image instead of adding a colorShadow shape"},{name:"folds",type:"number",min:0,max:1,defaultValue:Ct.folds,description:"Straight vertical and horizontal fold lines producing ridges and valleys, depending on the angle value"},{name:"foldSizeX",type:"number",recommendedRange:[0,1],defaultValue:Ct.foldSizeX,description:"Size of the vertical folds; higher values give fewer and wider folds (needs folds > 0)"},{name:"foldSizeY",type:"number",recommendedRange:[0,1],defaultValue:Ct.foldSizeY,description:"Size of the horizontal folds; higher values give fewer and wider folds (needs folds > 0)"},{name:"foldOffsetX",type:"number",recommendedRange:[0,1],defaultValue:Ct.foldOffsetX,description:"Shifts the vertical folds across the surface (needs folds > 0)"},{name:"foldOffsetY",type:"number",recommendedRange:[0,1],defaultValue:Ct.foldOffsetY,description:"Shifts the horizontal folds across the surface (needs folds > 0)"},{name:"wrinkles",type:"number",min:0,recommendedRange:[0,1],defaultValue:Ct.wrinkles,description:"Even facet pattern over the surface; looks like crumple lines but repeats instead of being counted; shaped by seed and angle"},{name:"wrinkleSize",type:"number",recommendedRange:[0,1],defaultValue:Ct.wrinkleSize,description:"Scale of the wrinkle facets (needs wrinkles > 0)"},{name:"crumples",type:"number",min:0,recommendedRange:[0,1],defaultValue:Ct.crumples,description:"Set of irregular folding lines, shaped by a combination of seed and angle values"},{name:"crumpleCount",type:"number",min:2,max:15,step:1,defaultValue:Ct.crumpleCount,description:"Number of facets in the crumple field (needs crumples > 0)"},...Zo.map(e=>e.name==="scale"?{...e,recommendedRange:[.1,4]}:e)]};var Si=_(R()),{worldWidth:tee,worldHeight:ree,...tt}=Ln[0].params,$A=["001.webp","002.webp","003.webp","004.webp","005.webp","006.webp","007.webp","008.webp","009.webp","0010.webp","0011.webp","0012.webp","0013.webp","0014.webp","0015.webp","0016.webp","0017.webp","0018.webp"],H7=()=>{let[e,t]=(0,Cs.useState)(-1),[r,o]=(0,Cs.useState)(globalThis.__paperAsset("/images/image-filters/0018.webp"));(0,Cs.useEffect)(()=>{if(e>=0){let l=$A[e],u=new Image;u.src=globalThis.__paperAsset(`/images/image-filters/${l}`),u.onload=()=>o(u)}},[e]);let a=(0,Cs.useCallback)(()=>{t(l=>(l+1)%$A.length)},[]),n=(0,Cs.useCallback)(l=>{o(l??""),t(-1)},[]),[i,s]=I(()=>{let l=Object.fromEntries(Ln.map(({name:u,params:{worldWidth:c,worldHeight:m,...f}})=>[u,X(()=>Y(i,s,f))]));return{Colors:E({colorBack:{value:H(tt.colorBack),order:100},colorPaper:{value:H(tt.colorPaper),order:101},colorShadow:{value:H(tt.colorShadow),order:102}},{order:100}),Parameters:E({scale:{...h(ht,"scale",tt.scale),order:200},seed:{...h(ht,"seed",tt.seed,{step:1}),order:201},angle:{...h(ht,"angle",tt.angle,{step:1,snaps:[0]}),order:202},roughness:{...h(ht,"roughness",tt.roughness),order:203},roughnessSize:{...h(ht,"roughnessSize",tt.roughnessSize),order:204},roughnessRows:{...h(ht,"roughnessRows",tt.roughnessRows),order:205},fiber:{...h(ht,"fiber",tt.fiber),order:206},fiberSize:{...h(ht,"fiberSize",tt.fiberSize),order:207},drops:{...h(ht,"drops",tt.drops),order:208}},{order:200}),Folds:E({folds:{...h(ht,"folds",tt.folds),order:209},foldSizeX:{...h(ht,"foldSizeX",tt.foldSizeX),order:210},foldSizeY:{...h(ht,"foldSizeY",tt.foldSizeY),order:211},foldOffsetX:{...h(ht,"foldOffsetX",tt.foldOffsetX,{snaps:[.5]}),order:212},foldOffsetY:{...h(ht,"foldOffsetY",tt.foldOffsetY,{snaps:[.5]}),order:213}},{order:300}),Wrinkles:E({wrinkles:{...h(ht,"wrinkles",tt.wrinkles),order:214},wrinkleSize:{...h(ht,"wrinkleSize",tt.wrinkleSize),order:215}},{order:400}),Crumples:E({crumples:{...h(ht,"crumples",tt.crumples),order:216},crumpleCount:{...h(ht,"crumpleCount",tt.crumpleCount),order:217}},{order:500}),Image:E({"Upload image":Kt(n),...r&&{"Delete image":ms(()=>o(""))}},{order:0}),ImageOptions:E({fit:{value:tt.fit,options:["contain","cover"],order:200},clip:{value:tt.clip,order:201},distortion:{...h(ht,"distortion",tt.distortion,{snaps:[0]}),order:202},blending:{...h(ht,"blending",tt.blending),order:203}},{order:1}),Presets:E(l,{order:-1})}},[r]);return Z(i,s,tt),oe(i,s,ht),J(Ln,i),ee(i),(0,Si.jsxs)(Si.Fragment,{children:[(0,Si.jsx)(re,{shaderDef:ht,currentParams:i,children:(0,Si.jsx)(tm,{onClick:a,...i,image:r})}),(0,Si.jsx)("div",{onClick:a,className:"mx-auto mt-16 mb-48 w-fit text-base text-current/70 select-none",children:"Click to change the sample image"}),(0,Si.jsx)(te,{shaderDef:ht,currentParams:i})]})},KA=H7;var Rl=kn[0].params,na={name:"Perlin Noise",description:"Classic animated 3D Perlin noise with exposed controls.",params:[{name:"colorBack",type:"string",defaultValue:Rl.colorBack,isColor:!0,description:"Background color"},{name:"colorFront",type:"string",defaultValue:Rl.colorFront,isColor:!0,description:"Foreground color"},{name:"proportion",type:"number",min:0,max:1,defaultValue:Rl.proportion,description:"Blend point between two colors (0.5 = equal distribution)"},{name:"softness",type:"number",min:0,recommendedRange:[0,1],defaultValue:Rl.softness,description:"Color transition sharpness (0 = hard edge, 1 = smooth gradient)"},{name:"octaveCount",type:"number",min:1,max:8,step:1,defaultValue:Rl.octaveCount,description:"Perlin noise octaves number (more octaves for more detailed patterns)"},{name:"lacunarity",type:"number",min:1.5,max:10,defaultValue:Rl.lacunarity,description:"Frequency step, typically around 2. Defines how compressed the pattern is (needs octaveCount > 1)"},{name:"persistence",type:"number",recommendedRange:[0,1],defaultValue:Rl.persistence,description:"Roughness, falloff between octaves (needs octaveCount > 1)"},...Oe.map(e=>e.name==="speed"?{...e,recommendedRange:[0,3]}:e.name==="scale"?{...e,recommendedRange:[.01,10]}:e)]};var Ps=_(R()),{worldWidth:bee,worldHeight:yee,...Ea}=kn[0].params,G7=()=>{let[e,t]=I(()=>({Colors:E({colorBack:{value:H(Ea.colorBack),order:100},colorFront:{value:H(Ea.colorFront),order:101}},{order:100}),Parameters:E({speed:{...h(na,"speed",Ea.speed),order:200},scale:{...h(na,"scale",Ea.scale),order:201},proportion:{...h(na,"proportion",Ea.proportion,{snaps:[.5]}),order:202},softness:{...h(na,"softness",Ea.softness),order:203},octaveCount:{...h(na,"octaveCount",Ea.octaveCount),order:204},lacunarity:{...h(na,"lacunarity",Ea.lacunarity),order:205},persistence:{...h(na,"persistence",Ea.persistence),order:206}},{order:200}),Transform:E({rotation:{...h(na,"rotation",Ea.rotation,{step:1,snaps:[0]}),order:207}},{order:300})}));return I(()=>{let r=Object.fromEntries(kn.map(({name:o,params:{worldWidth:a,worldHeight:n,...i}})=>[o,X(()=>Y(e,t,i))]));return{Presets:E(r,{order:-1})}}),Z(e,t,Ea),oe(e,t,na),J(kn,e),ee(e),(0,Ps.jsxs)(Ps.Fragment,{children:[(0,Ps.jsx)(re,{shaderDef:na,currentParams:e,children:(0,Ps.jsx)(Ff,{...e})}),(0,Ps.jsx)(te,{shaderDef:na,currentParams:e})]})},ZA=G7;var Nr=Nn[0].params,Pt={name:"Pulsing Border",description:"Luminous trails of color merging into a glowing gradient contour.",params:[{name:"colors",type:"string[]",defaultValue:[],isColor:!0,description:"Up to 5 colors"},{name:"colorBack",type:"string",defaultValue:Nr.colorBack,isColor:!0,description:"Background color"},{name:"aspectRatio",type:"enum",defaultValue:Nr.aspectRatio,description:"Aspect ratio of the effect",options:["auto","square"]},{name:"roundness",type:"number",min:0,max:1,defaultValue:Nr.roundness,description:"Border radius"},{name:"softness",type:"number",min:0,max:1,defaultValue:Nr.softness,description:"Border edge sharpness (0 = hard edge, 1 = smooth gradient)"},{name:"thickness",type:"number",min:0,recommendedRange:[0,1],defaultValue:Nr.thickness,description:"Border base width"},{name:"intensity",type:"number",min:0,recommendedRange:[0,1],defaultValue:Nr.intensity,description:"Thickness of individual color spots (amplified by softness)"},{name:"bloom",type:"number",min:0,recommendedRange:[0,1],defaultValue:Nr.bloom,description:"Power of glow (0 = normal color blending, 1 = fully additive blending)"},{name:"spots",type:"number",min:1,max:4,step:1,defaultValue:Nr.spots,description:"Number of spots added for each color"},{name:"spotSize",type:"number",recommendedRange:[0,1],defaultValue:Nr.spotSize,description:"Angular size of spots"},{name:"pulse",type:"number",min:0,max:1,defaultValue:Nr.pulse,description:"Optional pulsing animation"},{name:"smoke",type:"number",min:0,recommendedRange:[0,1],defaultValue:Nr.smoke,description:"Optional noisy shape extending the border shape"},{name:"smokeSize",type:"number",min:0,recommendedRange:[0,1],defaultValue:Nr.smokeSize,description:"Size of the smoke effect (needs smoke > 0)"},{name:"marginLeft",type:"number",min:0,max:1,defaultValue:Nr.marginLeft,description:"Distance from the left edge to the effect"},{name:"marginRight",type:"number",min:0,max:1,defaultValue:Nr.marginRight,description:"Distance from the right edge to the effect"},{name:"marginTop",type:"number",min:0,max:1,defaultValue:Nr.marginTop,description:"Distance from the top edge to the effect"},{name:"marginBottom",type:"number",min:0,max:1,defaultValue:Nr.marginBottom,description:"Distance from the bottom edge to the effect"},{name:"margin",type:"number",min:0,max:1,defaultValue:void 0,description:"Shorthand for marginLeft, marginRight, marginTop and marginBottom: sets all four at once, a side set on its own wins"},...Oe.map(e=>e.name==="speed"?{...e,recommendedRange:[0,5]}:e.name==="scale"?{...e,recommendedRange:[.01,2]}:e)]};var As=_(R()),{worldWidth:Nee,worldHeight:Iee,...At}=Nn[0].params,L7=()=>{let{colors:e,setColors:t}=Me({defaultColors:At.colors,maxColorCount:ul.maxColorCount}),[r,o]=I(()=>({colorBack:{value:H(At.colorBack),order:100},Parameters:E({speed:{...h(Pt,"speed",At.speed),order:200},scale:{...h(Pt,"scale",At.scale),order:201},aspectRatio:{value:At.aspectRatio,options:Object.keys(Pf),order:202},roundness:{...h(Pt,"roundness",At.roundness),order:203},softness:{...h(Pt,"softness",At.softness),order:204},thickness:{...h(Pt,"thickness",At.thickness),order:205},intensity:{...h(Pt,"intensity",At.intensity),order:206},bloom:{...h(Pt,"bloom",At.bloom),order:207},spots:{...h(Pt,"spots",At.spots),order:208},spotSize:{...h(Pt,"spotSize",At.spotSize),order:209},pulse:{...h(Pt,"pulse",At.pulse),order:210},smoke:{...h(Pt,"smoke",At.smoke),order:211},smokeSize:{...h(Pt,"smokeSize",At.smokeSize),order:212}},{order:200}),Margins:E({marginLeft:{...h(Pt,"marginLeft",At.marginLeft,{snaps:[.5]}),order:213},marginRight:{...h(Pt,"marginRight",At.marginRight,{snaps:[.5]}),order:214},marginTop:{...h(Pt,"marginTop",At.marginTop,{snaps:[.5]}),order:215},marginBottom:{...h(Pt,"marginBottom",At.marginBottom,{snaps:[.5]}),order:216}},{order:300}),Transform:E({rotation:{...h(Pt,"rotation",At.rotation,{step:1,snaps:[0]}),order:217},offsetX:{...h(Pt,"offsetX",At.offsetX,{snaps:[0]}),order:218},offsetY:{...h(Pt,"offsetY",At.offsetY,{snaps:[0]}),order:219}},{order:400})}),[e.length]);return I(()=>{let a=Object.fromEntries(Nn.map(({name:n,params:i})=>[n,X(()=>{let{colors:s,...l}=i;t(s),Y(r,o,l)})]));return{Presets:E(a,{order:-1})}}),Z(r,o,At),oe(r,o,Pt,t),J(Nn,{colors:e,...r}),ee(r),(0,As.jsxs)(As.Fragment,{children:[(0,As.jsx)(re,{shaderDef:Pt,currentParams:{colors:e,...r},children:(0,As.jsx)(Kf,{...r,colors:e})}),(0,As.jsx)(te,{shaderDef:Pt,currentParams:{colors:e,...r}})]})},JA=L7;var eE=En[0].params,_i={name:"Simplex Noise",description:"A multi-color gradient mapped into smooth, animated curves built as a combination of 2 Simplex noises.",params:[{name:"colors",type:"string[]",defaultValue:[],isColor:!0,description:"Up to 10 base colors"},{name:"stepsPerColor",type:"number",min:1,recommendedRange:[1,10],step:1,defaultValue:eE.stepsPerColor,description:"Number of extra colors between base colors (1 = N colors, 2 = 2\xD7N, 3 = 3\xD7N, \u2026), needs 2+ colors"},{name:"softness",type:"number",min:0,max:1,defaultValue:eE.softness,description:"Color transition sharpness (0 = hard edge, 1 = smooth gradient), needs 2+ colors"},...Oe.map(e=>e.name==="speed"?{...e,recommendedRange:[0,10]}:e.name==="scale"?{...e,recommendedRange:[.01,10]}:e)]};var Es=_(R()),{worldWidth:rte,worldHeight:ote,...Dl}=En[0].params,F7=()=>{let{colors:e,setColors:t}=Me({defaultColors:Dl.colors,maxColorCount:Ru.maxColorCount}),[r,o]=I(()=>({Parameters:E({speed:{...h(_i,"speed",Dl.speed),order:200},scale:{...h(_i,"scale",Dl.scale),order:201},stepsPerColor:{...h(_i,"stepsPerColor",Dl.stepsPerColor),order:202},softness:{...h(_i,"softness",Dl.softness),order:203}},{order:200}),Transform:E({rotation:{...h(_i,"rotation",Dl.rotation,{step:1,snaps:[0]}),order:204}},{order:300})}),[e.length]);return I(()=>{let a=Object.fromEntries(En.map(({name:n,params:{worldWidth:i,worldHeight:s,...l}})=>[n,X(()=>{let{colors:u,...c}=l;t(u),Y(r,o,c)})]));return{Presets:E(a,{order:-1})}}),Z(r,o,Dl),oe(r,o,_i,t),J(En,{colors:e,...r}),ee(r),(0,Es.jsxs)(Es.Fragment,{children:[(0,Es.jsx)(re,{shaderDef:_i,currentParams:{colors:e,...r},children:(0,Es.jsx)(Hf,{...r,colors:e})}),(0,Es.jsx)(te,{shaderDef:_i,currentParams:{colors:e,...r}})]})},tE=F7;var fc=wn[0].params,yo={name:"Smoke Ring",description:"Radial multi-colored gradient shaped with layered noise for a natural, smoky aesthetic.",params:[{name:"colors",type:"string[]",defaultValue:[],isColor:!0,description:"Up to 10 colors used for the gradient"},{name:"colorBack",type:"string",defaultValue:fc.colorBack,isColor:!0,description:"Background color"},{name:"thickness",type:"number",min:0,recommendedRange:[0,1],defaultValue:fc.thickness,description:"Thickness of the ring shape"},{name:"radius",type:"number",min:0,recommendedRange:[0,1],defaultValue:fc.radius,description:"Radius of the ring shape"},{name:"innerShape",type:"number",min:0,max:2,defaultValue:fc.innerShape,description:"Ring inner fill (needs radius > 0)"},{name:"noiseScale",type:"number",min:0,recommendedRange:[0,5],defaultValue:fc.noiseScale,description:"Noise frequency"},{name:"noiseIterations",type:"number",min:1,max:8,step:1,defaultValue:fc.noiseIterations,description:"Number of noise layers, more layers gives more details"},...Oe.map(e=>e.name==="speed"?{...e,recommendedRange:[-10,10]}:e.name==="scale"?{...e,recommendedRange:[.01,2]}:e)]};var Rs=_(R()),{worldWidth:Ste,worldHeight:_te,...Vo}=wn[0].params,Y7=()=>{let{colors:e,setColors:t}=Me({defaultColors:Vo.colors,maxColorCount:sl.maxColorCount}),[r,o]=I(()=>({colorBack:{value:H(Vo.colorBack),order:100},Parameters:E({speed:{...h(yo,"speed",Vo.speed,{snaps:[0]}),order:200},scale:{...h(yo,"scale",Vo.scale),order:201},thickness:{...h(yo,"thickness",Vo.thickness),order:202},radius:{...h(yo,"radius",Vo.radius),order:203},innerShape:{...h(yo,"innerShape",Vo.innerShape,{snaps:[1]}),order:204},noiseScale:{...h(yo,"noiseScale",Vo.noiseScale,{snaps:[1]}),order:205},noiseIterations:{...h(yo,"noiseIterations",Vo.noiseIterations),order:206}},{order:200}),Transform:E({offsetX:{...h(yo,"offsetX",Vo.offsetX,{snaps:[0]}),order:207},offsetY:{...h(yo,"offsetY",Vo.offsetY,{snaps:[0]}),order:208},rotation:{...h(yo,"rotation",Vo.rotation,{step:1,snaps:[0]}),order:209}},{order:300})}),[e.length]);return I(()=>{let a=Object.fromEntries(wn.map(({name:n,params:{worldWidth:i,worldHeight:s,...l}})=>[n,X(()=>{let{colors:u,...c}=l;t(u),Y(r,o,c)})]));return{Presets:E(a,{order:-1})}}),Z(r,o,Vo),oe(r,o,yo,t),J(wn,{colors:e,...r}),ee(r),(0,Rs.jsxs)(Rs.Fragment,{children:[(0,Rs.jsx)(re,{shaderDef:yo,currentParams:{colors:e,...r},children:(0,Rs.jsx)(Uf,{...r,colors:e})}),(0,Rs.jsx)(te,{shaderDef:yo,currentParams:{colors:e,...r}})]})},rE=Y7;var Ka=zn[0].params,Rr={name:"Spiral",description:"A single-colored animated spiral that morphs across a wide range of shapes - from crisp, thin-lined geometry to flowing whirlpool forms and wavy, abstract rings.",params:[{name:"colorBack",type:"string",defaultValue:Ka.colorBack,isColor:!0,description:"Background color"},{name:"colorFront",type:"string",defaultValue:Ka.colorFront,isColor:!0,description:"Foreground (ink) color"},{name:"softness",type:"number",min:0,recommendedRange:[0,1],defaultValue:Ka.softness,description:"Color transition sharpness (0 = hard edge, 1 = smooth gradient)"},{name:"density",type:"number",min:0,max:1,defaultValue:Ka.density,description:"Spacing falloff simulating perspective (0 = flat spiral)"},{name:"distortion",type:"number",recommendedRange:[0,1],defaultValue:Ka.distortion,description:"Power of shape distortion applied along the spiral"},{name:"strokeWidth",type:"number",min:0,max:1,defaultValue:Ka.strokeWidth,description:"Thickness of spiral curve"},{name:"strokeTaper",type:"number",min:-1,max:1,recommendedRange:[0,1],defaultValue:Ka.strokeTaper,description:"How much the stroke thins away from center (0 = constant width)"},{name:"strokeCap",type:"number",min:0,max:1,defaultValue:Ka.strokeCap,description:"Round cap at the start of the stroke (0 = pointed, 1 = round)"},{name:"noise",type:"number",min:0,recommendedRange:[0,1],defaultValue:Ka.noise,description:"Noise distortion applied over the canvas (needs noiseFrequency > 0)"},{name:"noiseFrequency",type:"number",min:0,max:2,defaultValue:Ka.noiseFrequency,description:"Noise frequency (needs noise > 0)"},...Oe.map(e=>e.name==="speed"?{...e,recommendedRange:[-10,10]}:e.name==="scale"?{...e,recommendedRange:[.01,4]}:e)]};var Ds=_(R()),{worldWidth:Nte,worldHeight:Ite,...Ir}=zn[0].params,j7=()=>{let[e,t]=I(()=>({Colors:E({colorBack:{value:H(Ir.colorBack),order:100},colorFront:{value:H(Ir.colorFront),order:101}},{order:100}),Parameters:E({speed:{...h(Rr,"speed",Ir.speed,{snaps:[0]}),order:200},scale:{...h(Rr,"scale",Ir.scale),order:201},softness:{...h(Rr,"softness",Ir.softness),order:202},density:{...h(Rr,"density",Ir.density),order:203},distortion:{...h(Rr,"distortion",Ir.distortion),order:204},strokeWidth:{...h(Rr,"strokeWidth",Ir.strokeWidth,{snaps:[.5]}),order:205},strokeTaper:{...h(Rr,"strokeTaper",Ir.strokeTaper),order:206},strokeCap:{...h(Rr,"strokeCap",Ir.strokeCap),order:207},noise:{...h(Rr,"noise",Ir.noise),order:208},noiseFrequency:{...h(Rr,"noiseFrequency",Ir.noiseFrequency,{snaps:[1]}),order:209}},{order:200}),Transform:E({rotation:{...h(Rr,"rotation",Ir.rotation,{step:1,snaps:[0]}),order:210},offsetX:{...h(Rr,"offsetX",Ir.offsetX,{snaps:[0]}),order:211},offsetY:{...h(Rr,"offsetY",Ir.offsetY,{snaps:[0]}),order:212}},{order:300})}));return I(()=>{let r=Object.fromEntries(zn.map(({name:o,params:{worldWidth:a,worldHeight:n,...i}})=>[o,X(()=>Y(e,t,i))]));return{Presets:E(r,{order:-1})}}),Z(e,t,Ir),oe(e,t,Rr),J(zn,e),ee(e),(0,Ds.jsxs)(Ds.Fragment,{children:[(0,Ds.jsx)(re,{shaderDef:Rr,currentParams:e,children:(0,Ds.jsx)(qf,{...e})}),(0,Ds.jsx)(te,{shaderDef:Rr,currentParams:e})]})},oE=j7;var ks=Hn[0].params,Hr={name:"Static Mesh Gradient",description:"Multi-point mesh gradient with up to 10 color spots, enhanced by two-direction warping, adjustable blend sharpness, and grain controls. Perfect for elegant wallpapers and atmospheric backdrops.",params:[{name:"colors",type:"string[]",defaultValue:[],isColor:!0,description:"Up to 10 colors used in the gradient"},{name:"positions",type:"number",recommendedRange:[0,100],defaultValue:ks.positions,description:"Color spots placement"},{name:"waveX",type:"number",recommendedRange:[0,1],defaultValue:ks.waveX,description:"Strength of sine wave distortion along X axis"},{name:"waveXShift",type:"number",recommendedRange:[0,1],defaultValue:ks.waveXShift,description:"Phase offset applied to the X-axis wave (needs waveX > 0)"},{name:"waveY",type:"number",recommendedRange:[0,1],defaultValue:ks.waveY,description:"Strength of sine wave distortion along Y axis"},{name:"waveYShift",type:"number",recommendedRange:[0,1],defaultValue:ks.waveYShift,description:"Phase offset applied to the Y-axis wave (needs waveY > 0)"},{name:"mixing",type:"number",min:0,max:1,defaultValue:ks.mixing,description:"Blending behavior (sharper vs. smoother color transitions)"},{name:"grainMixer",type:"number",min:0,recommendedRange:[0,1],defaultValue:ks.grainMixer,description:"Strength of grain distortion applied to the shapes\u2019 edges"},{name:"grainOverlay",type:"number",min:0,recommendedRange:[0,1],defaultValue:ks.grainOverlay,description:"Post-processing b/w grain overlay"},...is.map(e=>e.name==="scale"?{...e,recommendedRange:[.01,10]}:e)]};var Ts=_(R()),{worldWidth:rre,worldHeight:ore,...xo}=Hn[0].params,W7=()=>{let{colors:e,setColors:t}=Me({defaultColors:xo.colors,maxColorCount:ts.maxColorCount}),[r,o]=I(()=>({Parameters:E({scale:{...h(Hr,"scale",xo.scale),order:200},positions:{...h(Hr,"positions",xo.positions),order:201},waveX:{...h(Hr,"waveX",xo.waveX),order:202},waveXShift:{...h(Hr,"waveXShift",xo.waveXShift),order:203},waveY:{...h(Hr,"waveY",xo.waveY),order:204},waveYShift:{...h(Hr,"waveYShift",xo.waveYShift),order:205},mixing:{...h(Hr,"mixing",xo.mixing),order:206}},{order:200}),Grain:E({grainMixer:{...h(Hr,"grainMixer",xo.grainMixer),order:207},grainOverlay:{...h(Hr,"grainOverlay",xo.grainOverlay),order:208}},{order:300}),Transform:E({rotation:{...h(Hr,"rotation",xo.rotation,{step:1,snaps:[0]}),order:209},offsetX:{...h(Hr,"offsetX",xo.offsetX,{snaps:[0]}),order:210},offsetY:{...h(Hr,"offsetY",xo.offsetY,{snaps:[0]}),order:211}},{order:400})}),[e.length]);return I(()=>{let a=Object.fromEntries(Hn.map(({name:n,params:{worldWidth:i,worldHeight:s,...l}})=>[n,X(()=>{let{colors:u,...c}=l;t(u),Y(r,o,c)})]));return{Presets:E(a,{order:-1})}}),Z(r,o,xo),oe(r,o,Hr,t),J(Hn,{colors:e,...r}),ee(r),(0,Ts.jsxs)(Ts.Fragment,{children:[(0,Ts.jsx)(re,{shaderDef:Hr,currentParams:{colors:e,...r},children:(0,Ts.jsx)(Jf,{...r,colors:e})}),(0,Ts.jsx)(te,{shaderDef:Hr,currentParams:{colors:e,...r}})]})},aE=W7;var Ra=Gn[0].params,Dr={name:"Static Radial Gradient",description:"Radial gradient with up to 10 blended colors, featuring advanced mixing modes, focal point controls, shape distortion, and grain effects",params:[{name:"colors",type:"string[]",defaultValue:[],isColor:!0,description:"Up to 10 colors used in the gradient"},{name:"colorBack",type:"string",defaultValue:Ra.colorBack,isColor:!0,description:"Background color"},{name:"radius",type:"number",min:0,recommendedRange:[0,3],defaultValue:Ra.radius,description:"Size of the shape"},{name:"focalDistance",type:"number",recommendedRange:[0,3],defaultValue:Ra.focalDistance,description:"Distance of the focal point from center"},{name:"focalAngle",type:"number",recommendedRange:[-360,360],defaultValue:Ra.focalAngle,description:"Angle of the focal point in degrees (needs focalDistance > 0)"},{name:"falloff",type:"number",min:-1,recommendedRange:[-1,1],defaultValue:Ra.falloff,description:"Gradient decay (0 = equal color distribution)"},{name:"mixing",type:"number",min:0,recommendedRange:[0,1],defaultValue:Ra.mixing,description:"Blending behavior (sharper vs. smoother color transitions)"},{name:"distortion",type:"number",min:0,recommendedRange:[0,1],defaultValue:Ra.distortion,description:"Strength of radial distortion"},{name:"distortionShift",type:"number",min:-1,max:1,defaultValue:Ra.distortionShift,description:"Radial distortion offset (needs distortion > 0)"},{name:"distortionFreq",type:"number",min:0,recommendedRange:[0,40],defaultValue:Ra.distortionFreq,description:"Radial distortion frequency (needs distortion > 0)"},{name:"grainMixer",type:"number",min:0,recommendedRange:[0,1],defaultValue:Ra.grainMixer,description:"Strength of grain distortion applied to the shapes\u2019 edges"},{name:"grainOverlay",type:"number",min:0,recommendedRange:[0,1],defaultValue:Ra.grainOverlay,description:"Post-processing b/w grain overlay"},...is.map(e=>e.name==="scale"?{...e,recommendedRange:[.01,10]}:e)]};var Ms=_(R()),{worldWidth:Sre,worldHeight:_re,...Gr}=Gn[0].params,q7=()=>{let{colors:e,setColors:t}=Me({defaultColors:Gr.colors,maxColorCount:zu.maxColorCount}),[r,o]=I(()=>({colorBack:{value:H(Gr.colorBack),order:100},Parameters:E({scale:{...h(Dr,"scale",Gr.scale),order:200},radius:{...h(Dr,"radius",Gr.radius,{snaps:[1]}),order:201},focalDistance:{...h(Dr,"focalDistance",Gr.focalDistance,{snaps:[1]}),order:202},focalAngle:{...h(Dr,"focalAngle",Gr.focalAngle,{step:1,snaps:[0]}),order:203},falloff:{...h(Dr,"falloff",Gr.falloff,{snaps:[0]}),order:204},mixing:{...h(Dr,"mixing",Gr.mixing),order:205}},{order:200}),Distortion:E({distortion:{...h(Dr,"distortion",Gr.distortion),order:206},distortionShift:{...h(Dr,"distortionShift",Gr.distortionShift,{snaps:[0]}),order:207},distortionFreq:{...h(Dr,"distortionFreq",Gr.distortionFreq),order:208}},{order:300}),Grain:E({grainMixer:{...h(Dr,"grainMixer",Gr.grainMixer),order:209},grainOverlay:{...h(Dr,"grainOverlay",Gr.grainOverlay),order:210}},{order:400}),Transform:E({offsetX:{...h(Dr,"offsetX",Gr.offsetX,{snaps:[0]}),order:211},offsetY:{...h(Dr,"offsetY",Gr.offsetY,{snaps:[0]}),order:212}},{order:500})}),[e.length]);return I(()=>{let a=Object.fromEntries(Gn.map(({name:n,params:{worldWidth:i,worldHeight:s,...l}})=>[n,X(()=>{let{colors:u,...c}=l;t(u),Y(r,o,c)})]));return{Presets:E(a,{order:-1})}}),Z(r,o,Gr),oe(r,o,Dr,t),J(Gn,{colors:e,...r}),ee(r),(0,Ms.jsxs)(Ms.Fragment,{children:[(0,Ms.jsx)(re,{shaderDef:Dr,currentParams:{colors:e,...r},children:(0,Ms.jsx)(em,{...r,colors:e})}),(0,Ms.jsx)(te,{shaderDef:Dr,currentParams:{colors:e,...r}})]})},nE=q7;var Os=Bn[0].params,Lr={name:"Swirl",description:"Animated bands of color twisting and bending, producing spirals, arcs, and flowing circular patterns.",params:[{name:"colors",type:"string[]",defaultValue:[],isColor:!0,description:"Up to 10 colors used for the stripes"},{name:"colorBack",type:"string",defaultValue:Os.colorBack,isColor:!0,description:"Background color"},{name:"softness",type:"number",min:0,recommendedRange:[0,1],defaultValue:Os.softness,description:"Color transition sharpness (0 = hard edge, 1 = smooth gradient)"},{name:"bandCount",type:"number",min:0,recommendedRange:[0,15],step:1,defaultValue:Os.bandCount,description:"Number of color bands (0 for concentric ripples)"},{name:"twist",type:"number",min:0,recommendedRange:[0,1],defaultValue:Os.twist,description:"Vortex power (0 = straight sectoral shapes)"},{name:"proportion",type:"number",recommendedRange:[0,1],defaultValue:Os.proportion,description:"Blend point between colors (0.5 = equal distribution)"},{name:"center",type:"number",min:0,recommendedRange:[0,1],defaultValue:Os.center,description:"How far from the center the swirl colors begin to appear (needs twist > 0)"},{name:"noise",type:"number",min:0,max:1,defaultValue:Os.noise,description:"Strength of noise distortion (needs noiseFrequency > 0)"},{name:"noiseFrequency",type:"number",min:0,recommendedRange:[0,2],defaultValue:Os.noiseFrequency,description:"Noise frequency (needs noise > 0)"},...Oe.map(e=>e.name==="speed"?{...e,recommendedRange:[-10,10]}:e.name==="scale"?{...e,recommendedRange:[.01,4]}:e)]};var zs=_(R()),{worldWidth:Ire,worldHeight:Hre,...ro}=Bn[0].params,X7=()=>{let{colors:e,setColors:t}=Me({defaultColors:ro.colors,maxColorCount:Mu.maxColorCount}),[r,o]=I(()=>({colorBack:{value:H(ro.colorBack),order:100},Parameters:E({speed:{...h(Lr,"speed",ro.speed,{snaps:[0]}),order:200},scale:{...h(Lr,"scale",ro.scale),order:201},softness:{...h(Lr,"softness",ro.softness),order:202},bandCount:{...h(Lr,"bandCount",ro.bandCount),order:203},twist:{...h(Lr,"twist",ro.twist),order:204},proportion:{...h(Lr,"proportion",ro.proportion,{snaps:[.5]}),order:205},center:{...h(Lr,"center",ro.center),order:206},noise:{...h(Lr,"noise",ro.noise),order:207},noiseFrequency:{...h(Lr,"noiseFrequency",ro.noiseFrequency,{snaps:[1]}),order:208}},{order:200}),Transform:E({offsetX:{...h(Lr,"offsetX",ro.offsetX,{snaps:[0]}),order:209},offsetY:{...h(Lr,"offsetY",ro.offsetY,{snaps:[0]}),order:210},rotation:{...h(Lr,"rotation",ro.rotation,{step:1,snaps:[0]}),order:211}},{order:300})}),[e.length]);return I(()=>{let a=Object.fromEntries(Bn.map(({name:n,params:{worldWidth:i,worldHeight:s,...l}})=>[n,X(()=>{let{colors:u,...c}=l;t(u),Y(r,o,c)})]));return{Presets:E(a,{order:-1})}}),Z(r,o,ro),oe(r,o,Lr,t),J(Bn,{colors:e,...r}),ee(r),(0,zs.jsxs)(zs.Fragment,{children:[(0,zs.jsx)(re,{shaderDef:Lr,currentParams:{colors:e,...r},children:(0,zs.jsx)(Xf,{...r,colors:e})}),(0,zs.jsx)(te,{shaderDef:Lr,currentParams:{colors:e,...r}})]})},iE=X7;var mc=Tn[0].params,Da={name:"Voronoi",description:"Anti-aliased animated Voronoi pattern with smooth and customizable edges.",params:[{name:"colors",type:"string[]",defaultValue:[],isColor:!0,description:"Base cell colors (up to 5)"},{name:"colorGlow",type:"string",defaultValue:mc.colorGlow,isColor:!0,description:"Color tint for the radial inner shadow effect inside cells (needs glow > 0)"},{name:"colorGap",type:"string",defaultValue:mc.colorGap,isColor:!0,description:"Color used for cell borders/gaps"},{name:"stepsPerColor",type:"number",min:1,max:5,step:1,defaultValue:mc.stepsPerColor,description:"Number of extra colors between base colors (1 = N colors, 2 = 2\xD7N, 3 = 3\xD7N, \u2026), needs 2+ colors"},{name:"glow",type:"number",min:0,recommendedRange:[0,1],defaultValue:mc.glow,description:"Strength of the radial inner shadow inside cells (needs colorGlow alpha > 0)"},{name:"gap",type:"number",min:0,recommendedRange:[0,.1],defaultValue:mc.gap,description:"Width of the border/gap between cells"},{name:"distortion",type:"number",min:0,max:.5,defaultValue:mc.distortion,description:"Strength of noise-driven displacement of cell centers"},...Oe.map(e=>e.name==="speed"?{...e,recommendedRange:[0,10]}:e.name==="scale"?{...e,recommendedRange:[.01,10]}:e)]};var ia=_(R()),{worldWidth:aoe,worldHeight:noe,...ka}=Tn[0].params,Q7=()=>{let{colors:e,setColors:t}=Me({defaultColors:ka.colors,maxColorCount:Du.maxColorCount}),[r,o]=I(()=>({colorGlow:{value:H(ka.colorGlow),order:100},colorGap:{value:H(ka.colorGap),order:101},Parameters:E({speed:{...h(Da,"speed",ka.speed),order:200},scale:{...h(Da,"scale",ka.scale),order:201},stepsPerColor:{...h(Da,"stepsPerColor",ka.stepsPerColor),order:202},glow:{...h(Da,"glow",ka.glow),order:203},gap:{...h(Da,"gap",ka.gap),order:204},distortion:{...h(Da,"distortion",ka.distortion),order:205}},{order:200}),Transform:E({rotation:{...h(Da,"rotation",ka.rotation,{step:1,snaps:[0]}),order:206}},{order:300})}),[e.length]);return I(()=>{let a=Object.fromEntries(Tn.map(({name:n,params:{worldWidth:i,worldHeight:s,...l}})=>[n,X(()=>{let{colors:u,...c}=l;t(u),Y(r,o,c)})]));return{Presets:E(a,{order:-1})}}),Z(r,o,ka),oe(r,o,Da,t),J(Tn,{colors:e,...r}),ee(r),(0,ia.jsxs)(ia.Fragment,{children:[(0,ia.jsx)(re,{shaderDef:Da,currentParams:{colors:e,...r},children:(0,ia.jsx)(Yf,{...r,colors:e})}),(0,ia.jsx)(te,{shaderDef:Da,currentParams:{colors:e,...r},notes:(0,ia.jsxs)(ia.Fragment,{children:["Thanks to"," ",(0,ia.jsx)("a",{href:"https://x.com/iquilezles",target:"_blank",rel:"noopener",children:"Inigo Quilez"})," ","for the amazing"," ",(0,ia.jsx)("a",{href:"https://iquilezles.org/articles/voronoilines/",target:"_blank",rel:"noopener",children:"solution on Voronoi cell boundaries"}),"."]})})]})},sE=Q7;var kl=Mn[0].params,No={name:"Warp",description:"Animated color fields warped by noise and swirls, applied over base patterns (checks, stripes, or split edge). Blends up to 10 colors with adjustable distribution, softness, distortion, and swirl. Great for fluid, smoky, or marbled effects.",params:[{name:"colors",type:"string[]",defaultValue:[],isColor:!0,description:"Up to 10 colors in the gradient"},{name:"shape",type:"enum",defaultValue:kl.shape,description:"Base pattern type",options:["checks","stripes","edge"]},{name:"softness",type:"number",min:0,recommendedRange:[0,1],defaultValue:kl.softness,description:"Color transition sharpness (0 = hard edge, 1 = smooth gradient)"},{name:"proportion",type:"number",recommendedRange:[0,1],defaultValue:kl.proportion,description:"Blend point between two colors (0.5 = equal distribution)"},{name:"swirl",type:"number",min:0,recommendedRange:[0,2],defaultValue:kl.swirl,description:"Strength of the swirl distortion (needs swirlIterations > 1)"},{name:"swirlIterations",type:"number",min:1,max:20,step:1,defaultValue:kl.swirlIterations,description:"Number of layered swirl passes (integer), needs swirl > 0"},{name:"distortion",type:"number",min:0,recommendedRange:[0,2],defaultValue:kl.distortion,description:"Strength of noise-based distortion"},{name:"shapeScale",type:"number",min:0,recommendedRange:[0,2],defaultValue:kl.shapeScale,description:"Zoom level of the base pattern"},...Oe.map(e=>e.name==="speed"?{...e,recommendedRange:[0,20]}:e.name==="scale"?{...e,recommendedRange:[.01,10]}:e)]};var Bs=_(R()),{worldWidth:woe,worldHeight:Coe,...sa}=Mn[0].params,$7=()=>{let{colors:e,setColors:t}=Me({defaultColors:sa.colors,maxColorCount:ku.maxColorCount}),[r,o]=I(()=>({Parameters:E({speed:{...h(No,"speed",sa.speed),order:200},scale:{...h(No,"scale",sa.scale),order:201},shape:{value:sa.shape,options:Object.keys(_f),order:202},softness:{...h(No,"softness",sa.softness),order:203},proportion:{...h(No,"proportion",sa.proportion,{snaps:[.5]}),order:204},swirl:{...h(No,"swirl",sa.swirl,{snaps:[1]}),order:205},swirlIterations:{...h(No,"swirlIterations",sa.swirlIterations),order:206},distortion:{...h(No,"distortion",sa.distortion,{snaps:[1]}),order:207},shapeScale:{...h(No,"shapeScale",sa.shapeScale,{snaps:[1]}),order:208}},{order:200}),Transform:E({rotation:{...h(No,"rotation",sa.rotation,{step:1,snaps:[0]}),order:209}},{order:300})}),[e.length]);return I(()=>{let a=Object.fromEntries(Mn.map(({name:n,params:{worldWidth:i,worldHeight:s,...l}})=>[n,X(()=>{let{colors:u,...c}=l;t(u),Y(r,o,c)})]));return{Presets:E(a,{order:-1})}}),Z(r,o,sa),oe(r,o,No,t),J(Mn,{colors:e,...r}),ee(r),(0,Bs.jsxs)(Bs.Fragment,{children:[(0,Bs.jsx)(re,{shaderDef:No,currentParams:{colors:e,...r},children:(0,Bs.jsx)(jf,{...r,colors:e})}),(0,Bs.jsx)(te,{shaderDef:No,currentParams:{colors:e,...r}})]})},lE=$7;var Vs=_(N());var Us=Yn[0].params,la={name:"Water",description:"Water-like surface distortion with natural caustic realism. Works as an image filter or standalone animated texture.",params:[{name:"colorBack",type:"string",defaultValue:Us.colorBack,isColor:!0,description:"Background color"},{name:"colorHighlight",type:"string",defaultValue:Us.colorHighlight,isColor:!0,description:"Highlight color (needs highlights > 0)"},{name:"image",type:"HTMLImageElement | string",description:"Image to use for the effect"},{name:"caustic",type:"number",recommendedRange:[0,1],defaultValue:Us.caustic,description:"Power of caustic distortion (needs image)"},{name:"edges",type:"number",min:0,max:1,defaultValue:Us.edges,description:"Caustic distortion power on the image edges (needs image and caustic > 0)"},{name:"size",type:"number",min:0,recommendedRange:[.01,7],defaultValue:Us.size,description:"Pattern scale relative to the image"},{name:"highlights",type:"number",min:0,recommendedRange:[0,1],defaultValue:Us.highlights,description:"Coloring added over the image/background, following the caustic shape (needs colorHighlight alpha > 0)"},{name:"layering",type:"number",min:0,recommendedRange:[0,1],defaultValue:Us.layering,description:"Power of 2nd layer of caustic distortion (needs caustic or highlights > 0)"},{name:"waves",type:"number",recommendedRange:[0,1],defaultValue:Us.waves,description:"Additional distortion based in simplex noise, independent from caustic"},...ss.map(e=>e.name==="speed"?{...e,recommendedRange:[0,2]}:e.name==="scale"?{...e,recommendedRange:[.1,4]}:e)]};var Io=_(R()),{worldWidth:Goe,worldHeight:Loe,...ua}=Yn[0].params,uE=["001.webp","002.webp","003.webp","004.webp","005.webp","006.webp","007.webp","008.webp","009.webp","0010.webp","0011.webp","0012.webp","0013.webp","0014.webp","0015.webp","0016.webp","0017.webp","0018.webp"],K7=()=>{let[e,t]=(0,Vs.useState)(-1),[r,o]=(0,Vs.useState)(globalThis.__paperAsset("/images/image-filters/0018.webp"));(0,Vs.useEffect)(()=>{if(e>=0){let l=uE[e],u=new Image;u.src=globalThis.__paperAsset(`/images/image-filters/${l}`),u.onload=()=>o(u)}},[e]);let a=(0,Vs.useCallback)(()=>{t(l=>(l+1)%uE.length)},[]),n=(0,Vs.useCallback)(l=>{o(l??""),t(-1)},[]),[i,s]=I(()=>{let l=Object.fromEntries(Yn.map(({name:u,params:{worldWidth:c,worldHeight:m,...f}})=>[u,X(()=>Y(i,s,f))]));return{Colors:E({colorBack:{value:H(ua.colorBack),order:100},colorHighlight:{value:H(ua.colorHighlight),order:101}},{order:100}),Parameters:E({speed:{...h(la,"speed",ua.speed),order:200},scale:{...h(la,"scale",ua.scale),order:201},size:{...h(la,"size",ua.size,{snaps:[1]}),order:202},highlights:{...h(la,"highlights",ua.highlights),order:203},layering:{...h(la,"layering",ua.layering),order:204},waves:{...h(la,"waves",ua.waves),order:205}},{order:200}),Image:E({"Upload image":Kt(n),...r&&{"Delete image":ms(()=>o(""))}},{order:0}),ImageOptions:E({fit:{value:ua.fit,options:["contain","cover"],order:200},caustic:{...h(la,"caustic",ua.caustic),order:201},edges:{...h(la,"edges",ua.edges),order:202}},{order:1}),Presets:E(l,{order:-1})}},[r]);return Z(i,s,ua),oe(i,s,la),J(Yn,i),ee(i),(0,Io.jsxs)(Io.Fragment,{children:[(0,Io.jsx)(re,{shaderDef:la,currentParams:i,children:(0,Io.jsx)(om,{onClick:a,...i,image:r})}),(0,Io.jsx)("div",{onClick:a,className:"mx-auto mt-16 mb-48 w-fit text-base text-current/70 select-none",children:"Click to change the sample image"}),(0,Io.jsx)(te,{shaderDef:la,currentParams:i,notes:(0,Io.jsxs)(Io.Fragment,{children:["Thanks to"," ",(0,Io.jsx)("a",{href:"https://x.com/zozuar",target:"_blank",rel:"noopener",children:"zozuar"})," ","for the amazing"," ",(0,Io.jsx)("a",{href:"https://twigl.app/?ol=true&ss=-NOAlYulOVLklxMdxBDx",target:"_blank",rel:"noopener",children:"recursive fractal noise algorithm"}),"."]})})]})},cE=K7;var Ns=Dn[0].params,ca={name:"Waves",description:"Static line pattern configurable into textures ranging from sharp zigzags to smooth flowing waves.",params:[{name:"colorBack",type:"string",defaultValue:Ns.colorBack,isColor:!0,description:"Background color"},{name:"colorFront",type:"string",defaultValue:Ns.colorFront,isColor:!0,description:"Foreground color"},{name:"frequency",type:"number",min:0,recommendedRange:[0,2],defaultValue:Ns.frequency,description:"Wave frequency (needs amplitude > 0)"},{name:"amplitude",type:"number",recommendedRange:[0,10],defaultValue:Ns.amplitude,description:"Wave amplitude (at frequency = 0 it only shifts the lines)"},{name:"spacing",type:"number",min:0,recommendedRange:[0,10],defaultValue:Ns.spacing,description:"Space between every two wavy lines"},{name:"proportion",type:"number",min:0,max:1,defaultValue:Ns.proportion,description:"Blend point between front and back colors (0.5 = equal distribution)"},{name:"softness",type:"number",min:0,recommendedRange:[0,1],defaultValue:Ns.softness,description:"Color transition sharpness (0 = hard edge, 1 = smooth gradient)"},{name:"shape",type:"number",min:0,max:3,defaultValue:Ns.shape,description:"Line shape: 0 = zigzag, 1 = sine, 2 and 3 = irregular waves, morphing gradually in between (needs amplitude > 0, frequency > 0)"},...is.map(e=>e.name==="scale"?{...e,recommendedRange:[.01,10]}:e)]};var Is=_(R()),{worldWidth:aae,worldHeight:nae,...Ta}=Dn[0].params,Z7=()=>{let[e,t]=I(()=>({Colors:E({colorBack:{value:H(Ta.colorBack),order:100},colorFront:{value:H(Ta.colorFront),order:101}},{order:100}),Parameters:E({scale:{...h(ca,"scale",Ta.scale),order:200},frequency:{...h(ca,"frequency",Ta.frequency,{snaps:[1]}),order:201},amplitude:{...h(ca,"amplitude",Ta.amplitude,{snaps:[1]}),order:202},spacing:{...h(ca,"spacing",Ta.spacing,{snaps:[1]}),order:203},proportion:{...h(ca,"proportion",Ta.proportion,{snaps:[.5]}),order:204},softness:{...h(ca,"softness",Ta.softness),order:205},shape:{...h(ca,"shape",Ta.shape,{snaps:[1]}),order:206}},{order:200}),Transform:E({rotation:{...h(ca,"rotation",Ta.rotation,{step:1,snaps:[0]}),order:207}},{order:300})}));return I(()=>{let r=Object.fromEntries(Dn.map(({name:o,params:{worldWidth:a,worldHeight:n,...i}})=>[o,X(()=>Y(e,t,i))]));return{Presets:E(r,{order:-1})}}),Z(e,t,Ta),oe(e,t,ca),J(Dn,e),ee(e),(0,Is.jsxs)(Is.Fragment,{children:[(0,Is.jsx)(re,{shaderDef:ca,currentParams:e,children:(0,Is.jsx)(Lf,{...e})}),(0,Is.jsx)(te,{shaderDef:ca,currentParams:e})]})},fE=Z7;var kr=_(R(),1),Wb={"color-panels":AA,dithering:EA,"dot-grid":RA,"dot-orbit":DA,"fluted-glass":TA,"gem-smoke":OA,"god-rays":zA,"grain-gradient":BA,"halftone-cmyk":VA,"halftone-dots":IA,heatmap:GA,"image-dithering":FA,"lens-distortion":jA,"liquid-metal":WA,"mesh-gradient":qA,metaballs:XA,"neuro-noise":QA,"paper-texture":KA,"perlin-noise":ZA,"pulsing-border":JA,"simplex-noise":tE,"smoke-ring":rE,spiral:oE,"static-mesh-gradient":aE,"static-radial-gradient":nE,swirl:iE,voronoi:sE,warp:lE,water:cE,waves:fE},J7={"color-panels":"Color Panels",dithering:"Dithering","dot-grid":"Dot Grid","dot-orbit":"Dot Orbit","fluted-glass":"Fluted Glass","gem-smoke":"Gem Smoke","god-rays":"God Rays","grain-gradient":"Grain Gradient","halftone-cmyk":"Halftone CMYK","halftone-dots":"Halftone Dots",heatmap:"Heatmap","image-dithering":"Image Dithering","lens-distortion":"Lens Distortion","liquid-metal":"Liquid Metal","mesh-gradient":"Mesh Gradient",metaballs:"Metaballs","neuro-noise":"Neuro Noise","paper-texture":"Paper Texture","perlin-noise":"Perlin Noise","pulsing-border":"Pulsing Border","simplex-noise":"Simplex Noise","smoke-ring":"Smoke Ring",spiral:"Spiral","static-mesh-gradient":"Static Mesh Gradient","static-radial-gradient":"Static Radial Gradient",swirl:"Swirl",voronoi:"Voronoi",warp:"Warp",water:"Water",waves:"Waves"},Ag=class extends mE.Component{state={hasError:!1,message:""};static getDerivedStateFromError(t){return{hasError:!0,message:t?.message||"WebGL2 initialization failed."}}componentDidUpdate(t){t.resetKey!==this.props.resetKey&&this.state.hasError&&this.setState({hasError:!1,message:""})}render(){if(this.state.hasError){let t=this.props.resetKey.replace(/^\/+/,"");return(0,kr.jsxs)("div",{className:"my-24 flex flex-col gap-16 rounded-xl bg-backplate-1 p-24",children:[(0,kr.jsx)("div",{className:"text-xl font-medium",children:"WebGL2 \u4E0D\u53EF\u7528\u6216\u521D\u59CB\u5316\u5931\u8D25"}),(0,kr.jsxs)("p",{className:"text-base text-current/70",children:["Paper Shaders \u9700\u8981\u6D4F\u89C8\u5668\u652F\u6301 WebGL2 \u6E32\u67D3\u4E0A\u4E0B\u6587\u3002\u5F53\u524D\u73AF\u5883\u62A5\u9519\uFF1A",this.state.message]}),t&&t in Wb&&(0,kr.jsx)("img",{src:`assets/shaders/${t}.webp`,alt:`${t} static preview`,className:"aspect-4/3 max-w-480 rounded-lg object-cover"}),(0,kr.jsx)("div",{children:(0,kr.jsx)("button",{type:"button",className:"cursor-pointer rounded-md bg-backplate-2 px-16 py-8 text-sm hover:bg-backplate-3",onClick:()=>this.setState({hasError:!1,message:""}),children:"\u91CD\u8BD5\u521D\u59CB\u5316"})})]})}return this.props.children}};function eU(e){let t=vf(e);if(t==="overview")document.title="Paper Shaders \u2013 Ultra-fast zero-dependency shaders";else{let r=J7[t]??t;document.title=`${r} \xB7 Paper Shaders`}}function tU(){let e=Ep();eU(e);let t=e.replace(/^\/+/,""),r=t&&t in Wb?Wb[t]:null;return(0,kr.jsxs)("div",{className:"isolate min-h-dvh bg-background",children:[(0,kr.jsx)("div",{inert:"",className:"absolute top-0 right-0 left-0 -z-1 h-800 bg-linear-to-b from-header"}),r?(0,kr.jsx)(lv,{children:(0,kr.jsx)(Ag,{resetKey:e,children:(0,kr.jsx)(r,{},e)})}):(0,kr.jsx)(Ag,{resetKey:"/",children:(0,kr.jsx)(sv,{})}),(0,kr.jsx)(LC,{})]})}var rU=document.getElementById("app"),oU=(0,dE.createRoot)(rU);(0,qb.flushSync)(()=>oU.render((0,kr.jsx)(tU,{})));var jb=window.AtlasEmbedDemo;if(jb){let e=jb.connect({read:()=>{let t=yf();return{id:vf(t),href:bf(t)}},select:t=>{let r=t?.query?.demo??t?.id??"overview",o=bp(r);if(r!=="overview"&&o==="/")return!1;let a=!1;return(0,qb.flushSync)(()=>{a=yp(o,{report:!1,scrollTop:!0})}),a}});L_(t=>{e.report({id:vf(t),href:bf(t)})}),jb.hosted||window.addEventListener("popstate",()=>{yp(_1(),{report:!1,scrollTop:!1})})}
/*! Bundled license information:

react/cjs/react.production.js:
  (**
   * @license React
   * react.production.js
   *
   * Copyright (c) Meta Platforms, Inc. and affiliates.
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE file in the root directory of this source tree.
   *)

scheduler/cjs/scheduler.production.js:
  (**
   * @license React
   * scheduler.production.js
   *
   * Copyright (c) Meta Platforms, Inc. and affiliates.
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE file in the root directory of this source tree.
   *)

react-dom/cjs/react-dom.production.js:
  (**
   * @license React
   * react-dom.production.js
   *
   * Copyright (c) Meta Platforms, Inc. and affiliates.
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE file in the root directory of this source tree.
   *)

react-dom/cjs/react-dom-client.production.js:
  (**
   * @license React
   * react-dom-client.production.js
   *
   * Copyright (c) Meta Platforms, Inc. and affiliates.
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE file in the root directory of this source tree.
   *)

react/cjs/react-jsx-runtime.production.js:
  (**
   * @license React
   * react-jsx-runtime.production.js
   *
   * Copyright (c) Meta Platforms, Inc. and affiliates.
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE file in the root directory of this source tree.
   *)

isobject/index.js:
  (*!
   * isobject <https://github.com/jonschlinkert/isobject>
   *
   * Copyright (c) 2014-2017, Jon Schlinkert.
   * Released under the MIT License.
   *)

is-plain-object/index.js:
  (*!
   * is-plain-object <https://github.com/jonschlinkert/is-plain-object>
   *
   * Copyright (c) 2014-2017, Jon Schlinkert.
   * Released under the MIT License.
   *)

is-extendable/index.js:
  (*!
   * is-extendable <https://github.com/jonschlinkert/is-extendable>
   *
   * Copyright (c) 2015-2017, Jon Schlinkert.
   * Released under the MIT License.
   *)

for-in/index.js:
  (*!
   * for-in <https://github.com/jonschlinkert/for-in>
   *
   * Copyright (c) 2014-2017, Jon Schlinkert.
   * Released under the MIT License.
   *)

get-value/index.js:
  (*!
   * get-value <https://github.com/jonschlinkert/get-value>
   *
   * Copyright (c) 2014-2015, Jon Schlinkert.
   * Licensed under the MIT License.
   *)

assign-symbols/index.js:
  (*!
   * assign-symbols <https://github.com/jonschlinkert/assign-symbols>
   *
   * Copyright (c) 2015, Jon Schlinkert.
   * Licensed under the MIT License.
   *)

split-string/index.js:
  (*!
   * split-string <https://github.com/jonschlinkert/split-string>
   *
   * Copyright (c) 2015-2017, Jon Schlinkert.
   * Released under the MIT License.
   *)

is-extendable/index.js:
is-extendable/index.js:
  (*!
   * is-extendable <https://github.com/jonschlinkert/is-extendable>
   *
   * Copyright (c) 2015, Jon Schlinkert.
   * Licensed under the MIT License.
   *)

set-value/index.js:
  (*!
   * set-value <https://github.com/jonschlinkert/set-value>
   *
   * Copyright (c) 2014-2015, 2017, Jon Schlinkert.
   * Released under the MIT License.
   *)
*/
