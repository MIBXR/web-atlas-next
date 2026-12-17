import{B as e,F as t,M as n,P as r,d as i,k as a,p as o,u as s,z as c}from"./shared-clock.js";var l=e({name:`calendar`,allow:{text:`the date is the point of the icon`},category:`time`,tags:[`date`,`day`,`schedule`,`event`],variants:[`plus`,`minus`,`check`,`x`,`clock`,`search`,`heart`,`star`,`sync`,`lock`,`alert`,`cog`],svg:e=>{let i=o(5.2,3.4,20.6,19.4,a),c=t(r(8.2,9,14.6,10.8),[0,0,n,n]),l=t(r(5.2,3.4,20.6,5.6),[a,a,0,0]),u=o(10.4,1.6,1.8,3.8,.9)+o(18.8,1.6,1.8,3.8,.9);return`
    <g filter="${e.sh}"><path d="${i}" fill="${e.loS}"/></g>
    <path d="${c}" fill="#fff"/>
    <text x="15.5" y="17.4" text-anchor="middle" font-size="8.4" font-weight="700" data-t="fill:#81B0FF">18</text>
    <g data-n="sheet"><path d="${c}" fill="#fff"/>
      <text x="15.5" y="17.4" text-anchor="middle" font-size="8.4" font-weight="700" data-t="fill:#4389FF">17</text>
      <path data-n="shade" d="${c}" data-t="fill:#4389FF" opacity="0"/></g>
    <path d="${i}" ${s}/>
    <g filter="${e.hi}"><path d="${l}" fill="${e.upS}"/></g>
    <path d="${l}" ${s}/>
    <g data-n="rings"><path d="${u}" fill="#fff"/><path d="${u}" ${s}/></g>`},target:e=>({o:+!!e,rings:e?-.6:0}),draw(e,t){let n=Math.max(0,Math.min(1,e.o)),r=Math.cos(n*Math.PI/2);i(t.sheet,{transform:`translate(0 9) scale(1 ${c(Math.max(.001,r))}) translate(0 -9)`,opacity:n>.985?0:1}),i(t.shade,{opacity:c(.45*Math.sin(n*Math.PI/2))}),i(t.rings,{transform:`translate(0 ${c(e.rings)})`})}});export{l as t};