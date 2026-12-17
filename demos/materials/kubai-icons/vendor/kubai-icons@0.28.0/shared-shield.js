import{B as e,d as t,u as n,z as r}from"./shared-clock.js";const i=`M15.5 1.4L24.2 4.8V11.4C24.2 17.2 20.6 21.6 15.5 23.8C10.4 21.6 6.8 17.2 6.8 11.4V4.8Z`,a=`M15.5 5.2L20.6 7.2V11.6C20.6 15.4 18.6 18.2 15.5 19.8C12.4 18.2 10.4 15.4 10.4 11.6V7.2Z`;var o=e({name:`shield`,category:`security`,tags:[`protect`,`security`,`safe`,`defense`,`guard`],variants:[`plus`,`minus`,`x`,`alert`,`info`,`lock`,`star`,`bolt`],svg:e=>`<g data-n="g">
      <g filter="${e.sh}"><g filter="${e.hi}"><path d="${i}" fill="${e.loS}"/></g></g>
      <path d="${i}" ${n}/>
      <g filter="${e.hi}"><path d="${a}" fill="${e.upS}"/></g>
      <path d="${a}" ${n}/>
    </g>`,target:e=>({y:e?-1:0,s:e?1.06:1}),draw(e,n){t(n.g,{transform:`translate(15.5 ${r(12.6+e.y)}) scale(${r(e.s)}) translate(-15.5 -12.6)`})}});export{o as t};