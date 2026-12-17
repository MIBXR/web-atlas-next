import{B as e,F as t,M as n,d as r,p as i,x as a,z as o}from"./shared-clock.js";import{i as s,r as c}from"./shared-_files-text.js";const l=i(9,9.4,13,10.8,n),u=e=>t([[8,21+e],[8,19.6+e],[13.2,15+e],[19,21+e]],[0,0,1.4,0]),d=e=>t([[11.6,21+e],[17.6,13.4+e],[24,21+e]],[0,1.4,0]);var f=e({name:`file-image`,category:`files`,tags:[`image`,`picture`,`photo`,`jpg`,`png`],variants:s,svg:e=>c(e,`<clipPath id="${e.id(`pic`)}"><path d="${l}"/></clipPath>
    <path d="${l}" fill="#fff"/>
    <g clip-path="url(#${e.id(`pic`)})">
      <circle data-n="sun" cx="13" r="1.8" ${a}/>
      <path data-n="h0" d="${u(0)}" fill="${e.loS}"/>
      <path data-n="h1" d="${d(0)}" fill="${e.pure(`#5393FF`)}"/>
    </g>`),target:e=>({sun:+!!e}),draw(e,t){let n=Math.max(0,Math.min(1,e.sun));r(t.h0,{d:u(.9*n)}),r(t.h1,{d:d(1.1*n)}),r(t.sun,{cx:o(13+2*n),cy:o(15.2-1.4*Math.sin(Math.PI/2*n)),r:o(1.8+.5*n)})}});export{f as t};