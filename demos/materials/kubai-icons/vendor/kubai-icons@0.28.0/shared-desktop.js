import{A as e,B as t,E as n,F as r,M as i,P as a,R as o,d as s,k as c,p as l,z as u}from"./shared-clock.js";import{i as d,r as f}from"./shared-_devices.js";var p=t({name:`desktop`,category:`devices`,tags:[`computer`,`pc`,`tower`,`workstation`],variants:[`plus`,`check`,`x`,`alert`,`lock`,`search`,`sync`,`cog`,`down`,`sparkle`],badgeAt:[22.6,19.6],svg:t=>`${f(t,r(a(10.4,15,3.6,6),0),t.loS,{sh:!1,hi:!1})}
      ${f(t,l(6.6,19.6,10.4,2.4,1.2),t.upS)}
      ${f(t,l(4,3.6,15.4,12.4,c),t.loS)}
      <path d="${l(6,5.6,11.4,8.4,i)}" fill="#fff"/>
      <path data-n="ln" ${o}/>
      ${f(t,l(21,3.6,6,18.4,1.8),t.loS)}
      <path d="M22.8 7.4H25.2" class="ln" ${e}/>
      <circle data-n="led" cx="24" cy="11.4" r="1.3" ${n}/>`,target:e=>({o:+!!e}),draw(e,t){s(t.led,{r:u(1.3+.35*d(e.o,0,.3)+.4*Math.sin(Math.PI*d(e.o,0,.6))),opacity:u(.45+.55*d(e.o,0,.4))});let n=d(e.o,.35,.85);s(t.ln,{d:`M8.2 8.6H${u(8.2+2.6+4.8*d(e.o,.1,.55))}`+(n>0?`M8.2 11.4H${u(8.2+7*n)}`:``)})}});export{p as t};