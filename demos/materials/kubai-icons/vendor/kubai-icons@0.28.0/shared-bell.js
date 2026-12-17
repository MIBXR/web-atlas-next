import{B as e,d as t,f as n,p as r,u as i,z as a}from"./shared-clock.js";var o=e({name:`bell`,category:`communication`,tags:[`notification`,`alert`,`alarm`,`ring`,`reminder`],variants:[`plus`,`minus`,`check`,`x`,`alert`,`clock`,`cog`,`sparkle`],off:!0,svg:e=>{let t=`M7.8 18.4C9 17 9.3 15 9.3 12C9.3 8 12 5.2 15.5 5.2C19 5.2 21.7 8 21.7 12C21.7 15 22 17 23.2 18.4Z`,a=r(5.6,17.4,19.8,3.8,1.9);return`<g data-n="bell">
      <circle cx="15.5" cy="4.4" r="1.8" ${n}/>
      <circle data-n="clap" cx="15.5" cy="21.4" r="2.3" ${n}/>
      <g filter="${e.sh}"><g filter="${e.hi}"><path d="${t}" fill="${e.loS}"/></g></g><path d="${t}" ${i}/>
      <g filter="${e.hi}"><path d="${a}" fill="${e.upS}"/></g><path d="${a}" ${i}/>
    </g>`},target:e=>({swing:e?14:0,clap:e?-1.6:0}),draw(e,n){t(n.bell,{transform:`rotate(${a(e.swing)} 15.5 4.4)`}),t(n.clap,{cx:a(15.5+e.clap)})}});export{o as t};