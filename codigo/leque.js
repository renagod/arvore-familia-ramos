// Leque: Renato no centro e uma geração por anel. Cada fatia se divide entre o pai, à esquerda, e a mãe, à direita.
const cl=(x,a,b)=>Math.min(b,Math.max(a,x)),SW=4.9,R0=62,TH=g=>g<3?58:g<7?98:g<12?124:104,SANS='"Alegreya Sans",system-ui,sans-serif';
const COR={c:['#6b4c20','#ffb857'],l:['#57513f','#fff3dc'],'':['#1f2e52','#94b3ff']};
export function leque({P,ID,st,FT,foto,hero,pal,show,getSel,getLine,wide,calm}){
  const nos=[],por=new Map(),RI=[0,R0];for(let g=1;g<40;g++)RI.push(RI[g]+TH(g));
  const folhas=(i,ref)=>{const p=ref?[]:P[i].par;return p.length?p.reduce((s,q)=>s+folhas(q,P[q].kid!==i),0):1};
  // a largura segue a quantidade de antepassados, suavizada para os ramos curtos não sumirem
  const rec=(i,g,a0,a1,ref)=>{const n={i,g,a0,a1,ref,r0:RI[g],r1:RI[g+1],m:(a0+a1)/2,al:0};nos.push(n);if(!ref)por.set(i,n);if(ref)return n;const p=P[i].par,w=p.map(q=>Math.pow(folhas(q,P[q].kid!==i),.62)),t=w.reduce((x,y)=>x+y,0);let a=a0;n.up=p.map((q,j)=>{const d=(a1-a0)*w[j]/t,k=rec(q,g+1,a,a+d,P[q].kid!==i);a+=d;return k});return n};
  rec(ID.renato,0,-SW/2,SW/2,false);const RM=Math.max(...nos.map(n=>n.r1));
  const no=i=>por.get(i)||por.get(P[i].g===0?ID.renato:ID.was);let hov=null;
  const med=new Map(),larg=(cx,t)=>{let w=med.get(t);if(w==null){cx.font='500 20px '+SANS;w=cx.measureText(t).width/20;med.set(t,w)}return w};
  const corta=(cx,t,m)=>{if(larg(cx,t)<=m)return t;while(t.length>2&&larg(cx,t+'…')>m)t=t.slice(0,-1).trimEnd();return t+'…'};
  const quebra=(cx,t,m,max)=>{const l=[''];t.split(' ').forEach(p=>{const j=l.length-1,s=l[j]?l[j]+' '+p:p;if(!l[j]||larg(cx,s)<=m||l.length>=max)l[j]=s;else l.push(p)});return l.map(x=>corta(cx,x,m))};
  const curva=(cx,t,f,r,m)=>{const inv=Math.abs(m)>1.75,W=larg(cx,t)*f,s=inv?-1:1;let x=-W/2;for(const c of t){const w=larg(cx,c)*f,a=m+s*(x+w/2)/r;cx.save();cx.translate(Math.sin(a)*r,-Math.cos(a)*r);cx.rotate(inv?a+Math.PI:a);cx.fillText(c,0,f*.34);cx.restore();x+=w}};
  const fatia=(cx,n)=>{const h=Math.PI/2;cx.beginPath();if(n.g===0)cx.arc(0,0,n.r1,0,7);else{cx.arc(0,0,n.r1,n.a0-h,n.a1-h);cx.arc(0,0,n.r0,n.a1-h,n.a0-h,true)}cx.closePath()};
  const T={v:{x:0,y:0,k:.2},kmax:9,kmin:()=>{const a=T.vao();return Math.min(a.w,a.h)*.4/RM},box:()=>[-RM*.9,-RM*.95,RM*.9,RM*.6],vao:()=>({w:innerWidth,h:innerHeight}),
    draw(cx,ms,w,h,dpr){const k=T.v.k,sel=getSel(),pth=sel>=0?new Set(getLine(sel)):null,c=pal().mid,ox=c.x-T.v.x*k,oy=c.y-T.v.y*k;cx.setTransform(dpr*k,0,0,dpr*k,dpr*ox,dpr*oy);cx.textAlign='center';
      const vis=n=>{if(n.g<2)return true;const e=(n.r1-n.r0)/2+(n.a1-n.a0)*n.r1/2,r=(n.r0+n.r1)/2,x=Math.sin(n.m)*r*k+ox,y=-Math.cos(n.m)*r*k+oy;return n.a1-n.a0>1||x>-e*k&&x<w+e*k&&y>-e*k&&y<h+e*k};
      const ver=nos.filter(vis);
      for(const n of ver){const a=P[n.i],s=st(n.i),on=!n.ref&&pth?.has(n.i),eu=n.i===sel&&!n.ref,al=[.10,1,.42][s]*(pth&&!on?.5:1)*(n.ref?.6:1);n.al+=(al-n.al)*(calm?1:.18);const q=COR[a.s]||COR[''];fatia(cx,n);cx.globalAlpha=n.al;cx.fillStyle=eu?'#ffc872':on?'#8f6424':n===hov?'#33477a':q[0];cx.fill();cx.globalAlpha=1;cx.strokeStyle='#070d1b';cx.lineWidth=Math.min(1.6/k,(n.a1-n.a0)*n.r0*.18||2);cx.stroke()}
      /* casais: um fio vermelho entre o pai e a mãe */
      cx.lineCap='butt';for(const n of ver)if(n.up?.length===2){const[a,b]=n.up,A=Math.min(a.al,b.al),x=Math.sin(a.a1),y=-Math.cos(a.a1),e=(a.r1-a.r0)*.14;cx.globalAlpha=A*cl(k/.55,.28,1);cx.strokeStyle='#ff4056';cx.lineWidth=Math.min(2.2/Math.max(k,.35),(n.a1-n.a0)*a.r0*.12);cx.beginPath();cx.moveTo(x*(a.r0+e),y*(a.r0+e));cx.lineTo(x*(a.r1-e),y*(a.r1-e));cx.stroke()}
      /* nomes */
      for(const n of nos)n.tx=0;for(const n of ver){const a=P[n.i],eu=n.i===sel&&!n.ref,on=pth?.has(n.i),D=n.a1-n.a0,rm=(n.r0+n.r1)/2,th=n.r1-n.r0,arc=D*rm;if(!st(n.i)||Math.min(arc,th)*k<9)continue;cx.globalAlpha=Math.max(n.al,.5);let nome=a.n.replace(/ \(.*\)$/,'');const d=a.d||'',tinta=eu?'#241603':on?'#fff':'#eef1f8',leve=eu?'#5a3a08':'#b7c2da';cx.fillStyle=tinta;
        if(n.g===0){cx.font='500 25px Alegreya,Georgia,serif';cx.fillText(a.n,0,8);continue}
        const im=!n.ref&&FT[a.k]&&arc>96&&foto(a.k);
        if(arc>=th*1.05||D>1){const f=Math.min(n.g<3?20:17,th*.24),m=Math.min(arc,rm*2.2)*.88/f,l=quebra(cx,nome,m,2),dd=d&&larg(cx,d)*f*.85<arc*.88?d:'',H=(l.length+(dd?.95:0))*f*1.12,ph=im&&th>90?Math.min(34,th-H-14):0,inv=Math.abs(n.m)>1.75;if(f*k<8)continue;n.tx=1;let r=inv?rm-(H-f*1.12)/2-(ph?ph/2:0):rm+(H-f*1.12)/2-(ph?ph/2:0);const p=inv?1:-1;
          if(ph>18){const R=rm+(H+4)/2,x=Math.sin(n.m)*R,y=-Math.cos(n.m)*R;cx.save();cx.beginPath();cx.arc(x,y,ph/2,0,7);cx.clip();cx.drawImage(im,x-ph/2,y-ph/2,ph,ph);cx.restore()}else r=inv?rm-(H-f*1.12)/2:rm+(H-f*1.12)/2;
          cx.font='500 '+f+'px '+SANS;l.forEach(t=>{curva(cx,t,f,r,n.m);r+=p*f*1.12});if(dd){cx.fillStyle=leve;cx.font=f*.85+'px '+SANS;curva(cx,dd,f*.85,r,n.m)}}
        else{const M=th-12,A=arc*.9;if(A<=24&&larg(cx,nome)*Math.min(16,A/1.15)>M)nome=a.sh;const um=larg(cx,nome);let f=Math.min(16,A/1.15),l=[nome];if(um*f>M&&A>24){f=Math.min(15,A/2.3);l=quebra(cx,nome,M/f,A>f*3.6?3:2)}else if(um*f>M){f=Math.max(f*.68,Math.min(f,M/um));l=[corta(cx,nome,M/f)]}if(f*k<7.5)continue;n.tx=1;const dd=d&&A>f*1.12*(l.length+1)&&larg(cx,d)*f*.85<M?d:'',N=l.length+(dd?1:0);cx.save();cx.rotate(n.m);cx.translate(0,-rm);cx.rotate(n.m<0?Math.PI/2:-Math.PI/2);cx.font='500 '+f+'px '+SANS;let y=-(N-1)*f*.56+f*.34;l.forEach(t=>{cx.fillText(t,0,y);y+=f*1.12});if(dd){cx.fillStyle=leve;cx.font=f*.85+'px '+SANS;cx.fillText(dd,0,y)}cx.restore()}}
      /* de longe, só os nomes mais conhecidos */
      cx.globalAlpha=1;cx.textAlign='left';if(k<.62){cx.setTransform(dpr,0,0,dpr,0,0);const us=[],pad=wide()?12:16,top=wide()?86:128,bot=h-144;cx.font='500 '+(wide()?20:19)+'px Alegreya,Georgia,serif';nos.filter(n=>!n.ref&&!n.tx&&st(n.i)&&(hero.has(n.i)&&n.g>1||n.i===sel)).sort((a,b)=>(b.i===sel)-(a.i===sel)||a.g-b.g).forEach(n=>{const r=(n.r0+n.r1)/2,x=Math.sin(n.m)*r*k+ox,y=-Math.cos(n.m)*r*k+oy,t=P[n.i].sh,l=cx.measureText(t).width;for(const[dx,dy]of[[9,-14],[-l-21,-14],[-l/2-6,8],[-l/2-6,-36]]){const b=[x+dx,y+dy,x+dx+l+12,y+dy+28];if(b[0]<pad||b[2]>w-pad||b[1]<top||b[3]>bot||us.some(u=>u[0]<b[2]+3&&u[2]>b[0]-3&&u[1]<b[3]+2&&u[3]>b[1]-2))continue;us.push(b,[x-6,y-6,x+6,y+6]);cx.fillStyle='rgba(6,11,23,.84)';cx.beginPath();cx.roundRect(b[0],b[1],l+12,28,5);cx.fill();cx.fillStyle='#ffe3b3';cx.fillText(t,b[0]+6,b[1]+20);cx.fillStyle='#fff';cx.beginPath();cx.arc(x,y,3.4,0,7);cx.fill();break}})}},
    acha(x,y){const r=Math.hypot(x,y),a=Math.atan2(x,-y);return nos.find(n=>r>=n.r0&&r<n.r1&&(n.g===0||a>=n.a0&&a<n.a1)&&st(n.i))||null},
    hover(x,y){hov=T.acha(x,y);return!!hov},
    tap(x,y){const n=T.acha(x,y);if(!n)return false;show(n.i);return true},
    foco(i){const n=no(i),r=(n.r0+n.r1)/2,arc=(n.a1-n.a0)*r,a=T.vao();if(n.g<3){pal().fly(0,-r*.55,wide()?1:.85,900);return}pal().fly(Math.sin(n.m)*r,-Math.cos(n.m)*r,cl(16/Math.min(15,arc*.8),.95,Math.min(8,a.w*.8/(n.r1-n.r0))),900)},
    casa(ms){const a=T.vao(),b=[1e9,1e9,-1e9,-1e9];nos.forEach(n=>[n.a0,n.m,n.a1].forEach(q=>{const x=Math.sin(q)*n.r1,y=-Math.cos(q)*n.r1;b[0]=Math.min(b[0],x);b[1]=Math.min(b[1],y);b[2]=Math.max(b[2],x);b[3]=Math.max(b[3],y)}));pal().fly((b[0]+b[2])/2,(b[1]+b[3])/2,Math.min(a.w*.92/(b[2]-b[0]),a.h*.92/(b[3]-b[1])),ms??900)},
    limpa(){med.clear()},no,nos,RM};
  return T;
}
