import{B as e,C as t,F as n,L as r,M as i,d as a,f as o,k as s,p as c,u as l,x as u,y as d,z as f}from"./shared-clock.js";var p=e({name:`photo-frame`,category:`media`,tags:[`picture frame`,`photo`,`wall`,`gallery`,`portrait`],variants:[`plus`,`check`,`x`,`heart`,`star`,`up`,`down`,`search`,`lock`],svg:e=>{let t=c(4.6,6.4,21.8,16.2,s),r=c(7,8.8,17,11.4,i);return`<clipPath id="${e.id(`pic`)}"><path d="${r}"/></clipPath>
    <g data-n="hang"><path d="M10 7.4L15.5 2.4L21 7.4" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" ${d}/>
      <g filter="${e.sh}"><g filter="${e.hi}"><path d="${t}" fill="${e.loS}"/></g></g><path d="${t}" ${l}/>
      <path d="${r}" fill="#fff"/>
      <g clip-path="url(#${e.id(`pic`)})">
        <circle cx="19.8" cy="11.8" r="1.8" ${u}/>
        <path d="${n([[5,22],[5,18.6],[12.4,13.4],[20,19.4],[20,22]],[0,0,1.4,0,0])}" ${u}/>
        <path d="${n([[11,22],[11,20.4],[18.6,15],[27,20.4],[27,22]],[0,0,1.4,0,0])}" fill="${e.pure(`#5393FF`)}"/>
      </g></g>
    <circle cx="15.5" cy="2.4" r="1.4" ${o}/>`},target:e=>({o:+!!e}),draw(e,n){a(n.hang,{transform:`rotate(${f(r(t(e.o),7,3))} 15.5 2.4)`})}});export{p as t};