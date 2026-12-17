import{B as e,N as t,d as n,h as r,u as i,z as a}from"./shared-clock.js";var o=e({name:`clock`,category:`time`,tags:[`time`,`hour`,`watch`,`history`],variants:[`plus`,`minus`,`check`,`x`,`alert`],svg:e=>`
    <g filter="${e.sh}"><g filter="${e.hi}"><path d="${t(15.5,12.5,11.5)}" fill="${e.loS}"/></g></g>
    <path d="${t(15.5,12.5,11.5)}" ${i}/>
    <path d="${t(15.5,12.5,8.2)}" fill="#fff"/>
    <g filter="${e.hi}"><path data-n="sweep" fill="${e.upS}"/></g>
    <path data-n="hh" d="M15.5 12.5V8.3" stroke-width="2.6" stroke-linecap="round" data-t="stroke:#89B5FF"/>
    <path data-n="mh" d="M15.5 12.5V6.2" stroke-width="2" stroke-linecap="round" data-t="stroke:#2F6FE0"/>
    <circle cx="15.5" cy="12.5" r="1.7" data-t="fill:#2F6FE0"/>`,target:e=>{let t=e?150:0;return{base:3648,sw:t,mA:3648+t,hA:304+t/12}},draw(e,t){n(t.sweep,{d:r(e.base,Math.max(0,e.sw),7)}),n(t.mh,{transform:`rotate(${a(e.mA)} 15.5 12.5)`}),n(t.hh,{transform:`rotate(${a(e.hA)} 15.5 12.5)`})}});export{o as t};