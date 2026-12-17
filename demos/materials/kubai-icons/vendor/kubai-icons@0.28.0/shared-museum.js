import{B as e,F as t,P as n,d as r,p as i}from"./shared-clock.js";import{c as a,n as o}from"./shared-_commerce-charts.js";const s=[7,9.9,19.1,22].map(e=>t(n(e,9.6,1.9,9.6),.4)).join(``),c=`M12.9 18.8V14.4A2.6 2.6 0 0 1 18.1 14.4V18.8Z`;var l=e({name:`museum`,category:`travel`,tags:[`gallery`,`exhibition`,`art`,`history`,`culture`,`sightseeing`],variants:[`heart`,`star`,`clock`,`check`],svg:e=>`${a(e,i(5.6,8,19.8,11.6,.6),e.loS)}
    <path d="${s}" fill="#fff"/>
    <path d="${c}" fill="${e.pure(`#2F6FE0`)}"/>
    <clipPath id="${e.id(`dr`)}"><path d="${c}"/></clipPath>
    <g clip-path="url(#${e.id(`dr`)})"><path data-n="l" fill="#fff"/><path data-n="r" fill="#fff"/></g>
    ${o(e,t([[3.8,9.2],[15.5,1.6],[27.2,9.2]],[1.2,1.8,1.2]),e.upS)}
    ${o(e,i(3.8,18.6,23.4,4.2,1.6),e.upS)}`,target:e=>({w:e?0:2.6}),draw(e,i){r(i.l,{d:t(n(12.9,11,e.w,8),0)}),r(i.r,{d:t(n(18.1-e.w,11,e.w,8),0)})}});export{l as t};