import{B as e,M as t,V as n,d as r,f as i,p as a,z as o}from"./shared-clock.js";import{c as s,n as c}from"./shared-_commerce-charts.js";var l=e({name:`subway`,category:`transport`,tags:[`metro`,`underground`,`tube`,`subway`,`transit`,`tunnel`],variants:[`check`,`clock`,`alert`],svg:e=>`${s(e,`M4 22.6V11.5A11.5 11.5 0 0 1 27 11.5V22.6Z`,e.loS)}
    <path d="M7.6 22.6V12.6A7.9 7.9 0 0 1 23.4 12.6V22.6Z" fill="${e.pure(`#2F6FE0`)}"/>
    <g data-n="tr">${c(e,a(10.4,9.6,10.2,13,3),e.upS)}
      <path d="${a(12.2,11.6,6.6,4,t)}" fill="#fff"/>
      <circle cx="13" cy="19.2" r="1.7" ${i}/><circle cx="18" cy="19.2" r="1.7" ${i}/>
      <g data-n="lit"><circle cx="13" cy="19.2" r="1.2" fill="#fff"/><circle cx="18" cy="19.2" r="1.2" fill="#fff"/></g></g>`,target:e=>({s:e?1.1:1,lit:+!!e}),draw(e,t){r(t.tr,{transform:n(e.s,15.5,22.6)}),r(t.lit,{opacity:o(e.lit)})}});export{l as t};