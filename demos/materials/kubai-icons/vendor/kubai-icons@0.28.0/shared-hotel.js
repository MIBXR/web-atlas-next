import{B as e,F as t,M as n,P as r,d as i,k as a,p as o,u as s}from"./shared-clock.js";const c=[8.8,13.8,18.8].flatMap(e=>[4.2,9.2].map(t=>o(e,t,3.4,3.4,.9))).join(``);var l=e({name:`hotel`,category:`travel`,tags:[`hotel`,`lodging`,`stay`,`accommodation`,`building`],variants:[`plus`,`check`,`x`,`search`,`heart`,`star`],svg:e=>{let i=o(6.4,1.4,18.2,22.2,a),l=t(r(12.6,17,5.8,6.6),[n,n,0,0]),u=o(10.2,14.6,10.6,2.8,1.4);return`<g filter="${e.sh}"><g filter="${e.hi}"><path d="${i}" fill="${e.loS}"/></g></g><path d="${i}" ${s}/>
      <path d="${c}" fill="#fff"/>
      <path d="${l}" fill="${e.pure(`#2F6FE0`)}"/>
      <clipPath id="${e.id(`dr`)}"><path d="${l}"/></clipPath>
      <g clip-path="url(#${e.id(`dr`)})"><path data-n="l" fill="#fff"/><path data-n="r" fill="#fff"/></g>
      <g filter="${e.hi}"><path d="${u}" fill="${e.upS}"/></g><path d="${u}" ${s}/>`},target:e=>({w:e?0:2.7}),draw(e,n){i(n.l,{d:t(r(12.6,16,e.w,8),0)}),i(n.r,{d:t(r(18.4-e.w,16,e.w,8),0)})}});export{l as t};