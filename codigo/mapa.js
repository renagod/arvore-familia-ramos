// Mapa: onde cada pessoa nasceu, casou, viveu e morreu. Contornos do Natural Earth (domínio público).
import {GEO} from './geo.js';
const RAD=Math.PI/180,my=y=>-Math.log(Math.tan(Math.PI/4+y*RAD/2))/RAD,cl=(x,a,b)=>Math.min(b,Math.max(a,x));
const VAL=new Uint8Array(128);'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'.split('').forEach((c,i)=>VAL[c.charCodeAt(0)]=i);
const le=s=>{let i=0,x=0,y=0;const r=[],n=()=>{let u=0,b,d=0;do{b=VAL[s.charCodeAt(i++)];u|=(b&31)<<d;d+=5}while(b&32);return u&1?-((u+1)>>1):u>>1};while(i<s.length){x+=n();y+=n();r.push([x*GEO.passo,my(cl(y*GEO.passo,-84,84))])}return r};
const caixa=p=>{const b=[1e9,1e9,-1e9,-1e9];for(const[x,y]of p){b[0]=Math.min(b[0],x);b[1]=Math.min(b[1],y);b[2]=Math.max(b[2],x);b[3]=Math.max(b[3],y)}return b};
const rala=(p,t)=>{const o=[p[0]];let q=p[0];for(let i=1;i<p.length-1;i++)if(Math.hypot(p[i][0]-q[0],p[i][1]-q[1])>t)o.push(q=p[i]);o.push(p.at(-1));return o};
const VB={n:'nasceu',c:'casou',v:'viveu',m:'morreu'},SANS='"Alegreya Sans",system-ui,sans-serif';
export function mapa({P,DB,ano,st,pal,getSel,getLine,abre,wide,calm,fecha}){
  let geo=null;const abreGeo=()=>{const cam=(l,f)=>l.map(p=>{const b=caixa(p),g=q=>{const h=new Path2D();q.forEach(([x,y],i)=>i?h.lineTo(x,y):h.moveTo(x,y));if(f)h.closePath();return h};return{b,p:[g(rala(p,.35)),g(rala(p,.06)),g(p)],s:Math.max(b[2]-b[0],b[3]-b[1])}});geo={terra:cam(GEO.terra.map(le),1),div:cam(GEO.divisas.map(le)),uf:cam(GEO.estados.map(le))}};
  const L=DB.l.map(([id,nome,uf,lat,lon,ap],i)=>({i,id,nome,uf,x:lon,y:my(lat),ap,ev:[]})),LI=Object.fromEntries(L.map(l=>[l.id,l.i])),EV=P.map(()=>[]);
  DB.v.forEach(([i,t,y,l,ey,pv])=>{const e={i,t,y,l:LI[l],ey,pv};EV[i].push(e);L[e.l].ev.push(e)});EV.forEach(e=>e.sort((a,b)=>a.y-b.y||'ncvm'.indexOf(a.t)-'ncvm'.indexOf(b.t)));
  // mudanças: da própria pessoa e, entre gerações, até o descendente seguinte com lugar conhecido
  const mv=new Map(),liga=(a,b,y,i,j,d)=>{if(a===b)return;const k=a+'>'+b,m=mv.get(k)||{a,b,l:[]};m.l.push({y,i,j,d});mv.set(k,m)};
  EV.forEach((e,i)=>{for(let k=1;k<e.length;k++)liga(e[k-1].l,e[k].l,e[k].y,i,i,0);if(!e.length)return;let j=P[i].kid,s=0;while(j>=0&&!EV[j].length){j=P[j].kid;s++}if(j<0)return;const f=EV[j][0],a=e.filter(x=>x.y<=f.y).at(-1)||e.at(-1);liga(a.l,f.l,f.y,i,j,s)});
  const MV=[...mv.values()],vivos=new Set(P.filter(a=>a.g<2).map(a=>a.i)),com=EV.filter(e=>e.length).length;
  const ondeVivo=(i,T)=>EV[i].filter(e=>e.y<=T).at(-1);let gr=[],hovK=-1;
  const nomeL=l=>l.nome+(l.ap?', sem cidade':'');
  const conta=l=>{const T=ano(),s=new Set(),v=new Set();l.ev.forEach(e=>{if(T!=null&&(e.y>T||st(e.i)===0))return;s.add(e.i);if(T!=null&&st(e.i)===1&&ondeVivo(e.i,T)?.l===l.i)v.add(e.i)});return[s.size,v.size]};
  const Sx=(l)=>pal().S(l.x,l.y);
  const junta=()=>{const sel=getSel(),on=new Set(sel>=0?getLine(sel).flatMap(i=>EV[i].map(e=>e.l)):[]);gr=[];L.map(l=>{const[n,v]=conta(l);return{l,n,v,on:on.has(l.i),me:sel>=0&&EV[sel].some(e=>e.l===l.i)}}).filter(o=>o.n).sort((a,b)=>b.me-a.me||b.on-a.on||b.n-a.n||a.l.i-b.l.i).forEach(o=>{const[x,y]=Sx(o.l),g=gr.find(g=>Math.hypot(g.sx-x,g.sy-y)<(wide()?34:40));if(g){g.m.push(o);g.v+=o.v;g.on||=o.on}else gr.push({sx:x,sy:y,m:[o],v:o.v,on:o.on})});const T=ano();gr.forEach(g=>{const s=new Set();g.m.forEach(o=>o.l.ev.forEach(e=>{if(T==null||e.y<=T&&st(e.i))s.add(e.i)}));g.n=s.size;g.r=7+Math.sqrt(g.n)*3.4})};
  const deL=i=>gr.find(g=>g.m.some(o=>o.l.i===i));
  const M={v:{x:-20,y:0,k:8},kmin:()=>Math.min(innerWidth/220,innerHeight/190),kmax:420,box:()=>[-75,my(58),25,my(-34)],
    draw(cx,ms,w,h,dpr){if(!geo)abreGeo();const k=M.v.k,c=pal().mid,lod=k<9?0:k<60?1:2,T=ano(),sel=getSel();cx.fillStyle='#0a1326';cx.fillRect(0,0,w,h);
      const x0=M.v.x-c.x/k,x1=M.v.x+(w-c.x)/k,y0=M.v.y-c.y/k,y1=M.v.y+(h-c.y)/k,vis=o=>o.b[2]>x0&&o.b[0]<x1&&o.b[3]>y0&&o.b[1]<y1&&o.s*k>1.5;
      cx.setTransform(dpr*k,0,0,dpr*k,dpr*(c.x-M.v.x*k),dpr*(c.y-M.v.y*k));cx.lineJoin='round';cx.fillStyle='#1c2a45';cx.strokeStyle='#4d638f';cx.lineWidth=1/k;for(const o of geo.terra)if(vis(o)){cx.fill(o.p[lod]);cx.stroke(o.p[lod])}
      if(k>14){cx.strokeStyle='#33466d';cx.lineWidth=.9/k;for(const o of geo.uf)if(vis(o))cx.stroke(o.p[lod])}cx.strokeStyle='#566c99';cx.lineWidth=1/k;for(const o of geo.div)if(vis(o))cx.stroke(o.p[lod]);
      cx.setTransform(dpr,0,0,dpr,0,0);junta();const pth=sel>=0?new Set(getLine(sel)):null,us=[],top=wide()||w>h?84:128,bot=h-12;['nl','tempo','ctl','lb'].forEach(id=>{const e=document.getElementById(id);if(!e)return;const r=e.getBoundingClientRect();if(r.width&&r.height&&getComputedStyle(e).visibility!=='hidden')us.push([r.left-6,r.top-6,r.right+6,r.bottom+6])});
      /* mudanças */
      cx.lineCap='round';const ag=new Map();MV.forEach(m=>{const a=deL(m.a),b=deL(m.b);if(!a||!b||a===b)return;const l=m.l.filter(q=>T==null||q.y<=T);if(!l.length)return;const k=gr.indexOf(a)+'>'+gr.indexOf(b),o=ag.get(k)||{a,b,n:0,nw:0,on:false,sv:true};o.n+=l.length;if(T!=null)o.nw=Math.max(o.nw,...l.map(q=>1-(T-q.y)/45));o.on||=!!pth&&l.some(q=>pth.has(q.i)&&(q.j===q.i||pth.has(q.j)));ag.set(k,o)});
      [...ag.values()].sort((a,b)=>a.on-b.on).forEach((o,ix)=>{const{a,b}=o,dx=b.sx-a.sx,dy=b.sy-a.sy,d=Math.hypot(dx,dy),q=Math.min(.24,70/d+.1)*(dx<0?1:-1),mx=(a.sx+b.sx)/2-dy*q*-1,my2=(a.sy+b.sy)/2-dx*q,ux=b.sx-mx,uy=b.sy-my2,ul=Math.hypot(ux,uy)||1,ex=b.sx-ux/ul*(b.r+4),ey=b.sy-uy/ul*(b.r+4);
        const al=pth?o.on?1:.13:T!=null?.22+.78*cl(o.nw,0,1):.62;cx.globalAlpha=al;cx.strokeStyle=o.on?'#ffc872':'#e2a65c';cx.lineWidth=(o.on?2.8:1.3)+Math.min(2.2,Math.sqrt(o.n)*.5);cx.beginPath();cx.moveTo(a.sx,a.sy);cx.quadraticCurveTo(mx,my2,ex,ey);cx.stroke();const g=Math.atan2(uy,ux);cx.beginPath();cx.moveTo(ex-Math.cos(g-.5)*9,ey-Math.sin(g-.5)*9);cx.lineTo(ex,ey);cx.lineTo(ex-Math.cos(g+.5)*9,ey-Math.sin(g+.5)*9);cx.stroke();
        if(!calm&&(!pth||o.on)&&al>.4){const t=(ms*.00022+ix*.31)%1,z=1-t;cx.fillStyle='#fff3dc';cx.globalAlpha=al*Math.sin(t*Math.PI);cx.beginPath();cx.arc(z*z*a.sx+2*z*t*mx+t*t*ex,z*z*a.sy+2*z*t*my2+t*t*ey,2.8,0,7);cx.fill()}});
      /* lugares */
      gr.forEach((g,i)=>{const f=pth&&!g.on?.42:1,viv=T==null||g.v>0,ap=g.m.length===1&&g.m[0].l.ap;cx.globalAlpha=f;cx.beginPath();cx.arc(g.sx,g.sy,g.r+7,0,7);cx.fillStyle=viv?'rgba(255,184,87,.17)':'rgba(148,163,196,.10)';cx.fill();cx.beginPath();cx.arc(g.sx,g.sy,g.r,0,7);cx.fillStyle=ap?'#0a1326':viv?i===hovK?'#ffe0a8':'#ffb857':'#66789f';cx.fill();if(ap){cx.setLineDash([4,4]);cx.strokeStyle=viv?'#ffb857':'#8496bd';cx.lineWidth=2;cx.stroke();cx.setLineDash([])}cx.fillStyle=ap?'#ffe3b3':'#241603';cx.font='700 '+(g.r>13?17:15)+'px '+SANS;cx.textAlign='center';cx.fillText(g.n,g.sx,g.sy+5.5);cx.textAlign='left';us.push([g.sx-g.r-3,g.sy-g.r-3,g.sx+g.r+3,g.sy+g.r+3,g])});
      gr.forEach(g=>{const l=g.m[0].l,t=g.m.length===1?nomeL(l):l.nome,t2=g.m.length>1?' e mais '+(g.m.length-1):'';cx.font='500 21px Alegreya,Georgia,serif';const a=cx.measureText(t).width;cx.font='16px '+SANS;const W=a+(t2?cx.measureText(t2).width:0)+14,ops=[[g.sx+g.r+5,g.sy-15],[g.sx-g.r-5-W,g.sy-15],[g.sx-W/2,g.sy+g.r+5],[g.sx-W/2,g.sy-g.r-35]];for(const[x,y]of ops){const b=[x,y,x+W,y+30,g];if(x<8||x+W>w-8||y<top||y+30>bot||us.some(u=>u[4]!==g&&u[0]<b[2]&&u[2]>b[0]&&u[1]<b[3]&&u[3]>b[1]))continue;us.push(b);g.lb=b;cx.globalAlpha=pth&&!g.on?.5:1;cx.fillStyle='rgba(6,11,23,.82)';cx.beginPath();cx.roundRect(x,y,W,30,5);cx.fill();cx.font='500 21px Alegreya,Georgia,serif';cx.fillStyle='#fff';cx.fillText(t,x+7,y+21);if(t2){cx.font='16px '+SANS;cx.fillStyle='#a9b6d0';cx.fillText(t2,x+7+a,y+21)}break}});
      cx.globalAlpha=1;cx.textAlign='center';GEO.nomes.forEach(([t,x,y,p])=>{if(p===0?k<17:p===1?k<4:p===2?k<11:k<20)return;if(p&&k>90)return;const[sx,sy]=pal().S(x,my(y));if(sx<30||sx>w-30||sy<top+12||sy>h-96||L.some(l=>l.nome===t&&deL(l.i)?.m[0].l===l))return;cx.font=(p?'500 17px ':'16px ')+SANS;const W=cx.measureText(t).width/2+5,b=[sx-W,sy-14,sx+W,sy+6];if(us.some(u=>u[0]<b[2]&&u[2]>b[0]&&u[1]<b[3]&&u[3]>b[1]))return;us.push(b);cx.fillStyle=p?'#8494b8':'#7486ac';cx.fillText(t,sx,sy)});cx.textAlign='left'},
    acha(sx,sy,r){let o=null,m=r;gr.forEach(g=>{const d=Math.hypot(g.sx-sx,g.sy-sy)-g.r;if(d<m){m=d;o=g}});return o||gr.find(g=>g.lb&&sx>g.lb[0]&&sx<g.lb[2]&&sy>g.lb[1]&&sy<g.lb[3])||null},
    hover(x,y,sx,sy){const g=M.acha(sx,sy,6);hovK=g?gr.indexOf(g):-1;return!!g},
    tap(x,y,sx,sy,mouse){const g=M.acha(sx,sy,mouse?8:16);if(!g)return false;if(g.m.length>1)M.cabe(g.m.map(o=>o.l),800,400);else abre(g.m[0].l);return true},
    cabe(ls,ms=900,mk=60){if(!ls.length)return;const b=caixa(ls.map(l=>[l.x,l.y])),a=M.vao(),k=Math.min(mk,a.w*.76/Math.max(.05,b[2]-b[0]),a.h*.80/Math.max(.05,b[3]-b[1]));pal().fly((b[0]+b[2])/2,(b[1]+b[3])/2,ls.length>1?k:mk,ms)},
    vao:()=>({w:innerWidth,h:innerHeight}),
    casa(ms){M.cabe(L.filter(l=>l.ev.length),ms)},goias(ms){M.cabe(L.filter(l=>['Goiás','São Paulo','Minas Gerais'].includes(l.uf)),ms,90)},
    foco(i){const l=[...new Set(EV[i].map(e=>e.l))].map(j=>L[j]);if(l.length)M.cabe(l,900,l.every(x=>x.ap)?20:90);return l.length},
    lugar:l=>{const m=new Map();l.ev.forEach(e=>{if(!m.has(e.i))m.set(e.i,[]);m.get(e.i).push(e)});return[...m].map(([i,e])=>[i,e.map(x=>VB[x.t]+(x.ey?'':x.t==='v'?' por volta de '+x.y:' em '+x.y)+(x.pv?', provável':'')).join(', '),e[0].y]).sort((a,b)=>b[2]-a[2])},
    vida:i=>EV[i].map(e=>{const l=L[e.l];return[VB[e.t],l,(e.ey?'':e.t==='v'?'por volta de '+e.y:String(e.y))+(e.pv?(e.ey?'':', ')+'provável':'')]}),L,com,EV,get gr(){return gr},nomeL};
  return M;
}
