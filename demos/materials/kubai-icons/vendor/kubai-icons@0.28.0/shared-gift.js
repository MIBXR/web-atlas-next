import{B as e,N as t,d as n,f as r,k as i,p as a,u as o,z as s}from"./shared-clock.js";var c=e({name:`gift`,allow:{peek:`the bow loops cross over the ribbon`},category:`commerce`,tags:[`present`,`box`,`birthday`,`reward`],variants:[`plus`,`check`,`heart`,`star`,`sparkle`,`clock`],svg:e=>{let n=a(6.6,11,17.8,11.8,i),s=a(5.2,7.2,20.6,4.6,1.6);return`<g filter="${e.sh}"><g filter="${e.hi}"><path d="${n}" fill="${e.loS}"/></g></g><path d="${n}" ${o}/>
      <path d="${a(14.2,11,2.6,11.8,0)}" fill="#fff"/>
      <g data-n="lid">
        <path d="${t(12.8,5.6,2.4)+t(18.2,5.6,2.4)}" fill="${e.loS}"/><path d="${t(12.8,5.6,2.4)+t(18.2,5.6,2.4)}" ${o}/>
        <g filter="${e.sh}"><g filter="${e.hi}"><path d="${s}" fill="${e.upS}"/></g></g><path d="${s}" ${o}/>
        <path d="${a(14.2,7.2,2.6,4.6,0)}" ${r}/>
      </g>`},target:e=>({lid:e?[-.6,-3,-8]:[0,0,0]}),draw(e,t){n(t.lid,{transform:`translate(${s(e.lid[0])} ${s(e.lid[1])}) rotate(${s(e.lid[2])} 15.5 9.5)`})}});export{c as t};