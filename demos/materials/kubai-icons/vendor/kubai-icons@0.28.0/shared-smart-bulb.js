import{A as e,B as t,N as n,_ as r,b as i,d as a,f as o,p as s,w as c,y as l,z as u}from"./shared-clock.js";import{i as d,n as f}from"./shared-_devices.js";import{i as p,r as m}from"./shared-_w2-devices.js";const h=15.5,g=12.6;var _=t({name:`smart-bulb`,category:`home`,tags:[`smart light`,`connected bulb`,`iot`,`wifi light`,`smart home`,`lighting`],variants:[`check`,`x`,`clock`,`cog`],off:!0,svg:t=>`${m(t,`M11 15.8C8.6 14 7 11.4 7 8.8A8.5 8.5 0 0 1 24 8.8C24 11.4 22.4 14 20 15.8V17.6H11Z`)}
      <circle data-n="glow" cx="${h}" cy="9" fill="#fff"/>
      <path data-n="a1" d="${f(h,g,3.4,-46,46)}" fill="none" stroke-width="2.2" stroke-linecap="round" ${l}/>
      <path data-n="a2" d="${f(h,g,6.8,-42,42)}" fill="none" stroke-width="2.2" stroke-linecap="round" ${l}/>
      <path d="${n(h,g,1.5)}" ${o}/>
      ${p(t,s(10.8,17,9.4,6.4,2),t.loS)}
      <path d="${c(13.6,20.2,[3.8])}" class="ln" ${e}/>`,target:e=>({o:+!!e}),draw(e,t){let n=e.o,o=(e,t)=>i(n,n=>Math.sin(Math.PI*r(d(n,e,t))));a(t.glow,{r:6.5}),a(t.a1,{opacity:u(1-.75*o(0,.5))}),a(t.a2,{opacity:u(1-.75*o(.3,.85))})}});export{_ as t};