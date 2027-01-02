// Altura = ano de nascimento (estimado quando falta). Posição no plano = simulação de forças. Saída: dados.json
import fs from 'fs';
const rows=fs.readFileSync('pessoas.txt','utf8').trim().split('\n').map(l=>{const f=l.split('|');while(f.length<6)f.push('');return f});
const res=Object.fromEntries(fs.readFileSync('resumos.txt','utf8').trim().split('\n').map(l=>{const i=l.indexOf('|');return[l.slice(0,i),l.slice(i+1)]}));
const P=Object.fromEntries(rows.map(r=>[r[0],r]));
// ramo da avó e pais do João Dantas Pires: posição escolhida à mão, para o resto da árvore não mudar de lugar. [x, z, ano estimado]
const MAO={avo:[.30,.40,1950],antsoares:[.74,.52,1923],isfran:[1.02,.74,1901],analia:[.44,.88,1927],tertul:[.36,1.20,1898],mlina:[.72,1.12,1901],jdpai:[1.62,.22,1860],jdmae:[1.40,.78,1864]};
const gen={renato:0},kid={},ord=['renato'];for(let i=0;i<ord.length;i++)for(const p of[P[ord[i]][3],P[ord[i]][4]])if(p&&!(p in gen)&&!(p in MAO)){gen[p]=gen[ord[i]]+1;kid[p]=ord[i];ord.push(p)}
const Y={renato:1998,mae:1973};
for(const k of ord.slice(2)){if(k==='jdp'||k==='msn'){Y[k]=1892;continue}/* altura fixa: o desenho não muda */const d=P[k][2],m=d.match(/\d{4}/),c=Y[kid[k]];let y=m?+m[0]:c-29;if(m&&/^m\./.test(d))y-=58;if(/^casou/.test(d))y-=25;if(m&&!/^m\./.test(d)&&/^\d{4}$/.test(d)===false&&/–/.test(d)===false&&!/^(n\.|c\.|casou)/.test(d))y=c-29;Y[k]=Math.max(Math.min(y,c-20),c-58)}
const wt={};for(const k of[...ord].reverse()){wt[k]=(wt[k]||0)+1;if(kid[k])wt[kid[k]]=(wt[kid[k]]||0)+wt[k]}
const ch={};for(const k of ord)if(kid[k])(ch[kid[k]]??=[]).push(k);
const isSide=new Set(['olga','jdp','msn','leo','josias','mlou']);
const lf={};for(const k of[...ord].reverse()){const c=(ch[k]||[]).filter(x=>!isSide.has(x));lf[k]=(c.length?c.reduce((q,x)=>q+lf[x],0):1)+(k==='inacio'?18:0)}
let n=ord.length;const ix=Object.fromEntries(ord.map((k,i)=>[k,i])),K=1/62,y=ord.map(k=>(2000-Y[k])*K),par=ord.map(k=>kid[k]?ix[kid[k]]:-1),w=ord.map(k=>wt[k]);
const trunk=ord.map(k=>wt[k]>600);
const a0=new Float64Array(n),a1=new Float64Array(n),th=new Float64Array(n),rr=new Float64Array(n);
const stepFor=g=>g<=5?.46:g<=8?.38:g<=12?.30:g<=16?.24:.15;
// leque inicial: cada ramo recebe um setor angular disjunto baseado nas folhas; inacio ganha folga para os 11 irmãos colaterais
const A_OFF=Math.PI*.38;
const assignFan=(k,lo,hi,r)=>{const i=ix[k];a0[i]=lo;a1[i]=hi;th[i]=(lo+hi)/2;rr[i]=r;const c=(ch[k]||[]).filter(x=>!isSide.has(x));if(!c.length)return;const sc=x=>lf[x]**.93+.15,t=c.reduce((q,x)=>q+sc(x),0);let a=lo;for(const x of c){const d=(hi-lo)*sc(x)/t;assignFan(x,a,a+d,r+stepFor(gen[x]));a+=d}};
a0[ix.per]=A_OFF;a1[ix.per]=A_OFF+Math.PI*2;assignFan('per',A_OFF,A_OFF+Math.PI*2,.02);
// aproxima Floro e Isaura da fronteira comum para o arco do casal ficar no quadrante livre -z
{const bnd=a1[ix.floro];th[ix.floro]=bnd-.55;th[ix.isaura]=bnd+.55}
// ramos baixos laterais posicionados fora da zona MAO
const SIDE={olga:[.38,.12],jdp:[1.02,.36],msn:[.88,-.16],leo:[-.42,-.14],josias:[-.92,.14],mlou:[-.92,-.44]};
for(const[k,[sx,sz]]of Object.entries(SIDE)){const i=ix[k];rr[i]=Math.hypot(sx,sz);th[i]=Math.atan2(sz,sx);a0[i]=th[i]-.15;a1[i]=th[i]+.15}
let s=5;const R=()=>(s=(s*16807)%2147483647)/2147483647;
for(let i=1;i<n;i++){if(trunk[i]||isSide.has(ord[i])||ord[i]==='floro'||ord[i]==='isaura')continue;th[i]+=(R()-.5)*Math.min((a1[i]-a0[i])*.20,.05);rr[i]+=(R()-.5)*.05}
const x=new Float64Array(n),z=new Float64Array(n);
const sync=()=>{for(let i=0;i<n;i++){if(trunk[i]){x[i]=0;z[i]=0}else{x[i]=Math.cos(th[i])*rr[i];z[i]=Math.sin(th[i])*rr[i]}}};
sync();
const couples=[];for(let i=0;i<n;i++){const c=(ch[ord[i]]||[]).filter(k=>!trunk[ix[k]]&&!isSide.has(k));if(c.length===2)couples.push([ix[c[0]],ix[c[1]]])}
const seg2=(ax,ay,bx,by,cx,cy,dx,dy)=>{const ccw=(p1x,p1y,p2x,p2y,p3x,p3y)=>(p3y-p1y)*(p2x-p1x)-(p2y-p1y)*(p3x-p1x);const d1=ccw(ax,ay,bx,by,cx,cy),d2=ccw(ax,ay,bx,by,dx,dy),d3=ccw(cx,cy,dx,dy,ax,ay),d4=ccw(cx,cy,dx,dy,bx,by);return((d1>0&&d2<0)||(d1<0&&d2>0))&&((d3>0&&d4<0)||(d3<0&&d4>0))};
const segDist3=(ax,ay,az,bx,by,bz,cx,cy,cz,dx,dy,dz)=>{const ux=bx-ax,uy=by-ay,uz=bz-az,vx=dx-cx,vy=dy-cy,vz=dz-cz,wx=ax-cx,wy=ay-cy,wz=az-cz,a=ux*ux+uy*uy+uz*uz,b=ux*vx+uy*vy+uz*vz,c=vx*vx+vy*vy+vz*vz,d=ux*wx+uy*wy+uz*wz,e=vx*wx+vy*wy+vz*wz,D=a*c-b*b;let sN,sD=D,tN,tD=D;if(D<1e-9){sN=0;sD=1;tN=e;tD=c}else{sN=b*e-c*d;tN=a*e-b*d;if(sN<0){sN=0;tN=e;tD=c}else if(sN>sD){sN=sD;tN=e+b;tD=c}}if(tN<0){tN=0;if(-d<0)sN=0;else if(-d>a)sN=sD;else{sN=-d;sD=a}}else if(tN>tD){tN=tD;if((-d+b)<0)sN=0;else if((-d+b)>a)sN=sD;else{sN=-d+b;sD=a}}const sc=Math.abs(sN)<1e-9?0:sN/sD,tc=Math.abs(tN)<1e-9?0:tN/tD,rx=wx+sc*ux-tc*vx,ry=wy+sc*uy-tc*vy,rz=wz+sc*uz-tc*vz;return[Math.hypot(rx,ry,rz),rx,rz,sc,tc]};
const projectPolar=(fx,fz,maxStep)=>{for(let i=1;i<n;i++){if(trunk[i]||isSide.has(ord[i]))continue;const l=Math.hypot(fx[i],fz[i]),step=Math.min(l,maxStep)/(l||1),nx=x[i]+fx[i]*step,nz=z[i]+fz[i]*step;let nr=Math.hypot(nx,nz),nt=Math.atan2(nz,nx);while(nt-th[i]>Math.PI)nt-=Math.PI*2;while(nt-th[i]<-Math.PI)nt+=Math.PI*2;const span=a1[i]-a0[i],pad=Math.min(span*.24,.028/(nr+.25));nt=Math.max(a0[i]+pad,Math.min(a1[i]-pad,nt));const pr=trunk[par[i]]?0:rr[par[i]],g=gen[ord[i]],drMin=g<=6?.34:g<=12?.16:g<=16?.12:.09,drMax=g<=6?.60:g<=12?.52:g<=16?.45:.32;nr=Math.max(pr+drMin,Math.min(pr+drMax,Math.min(4.75,nr)));if(pr+drMin>4.75)nr=pr+.08;rr[i]=nr;th[i]=nt}sync()};
const TOT=480;for(let it=0;it<TOT;it++){const q=1-it/TOT,fx=new Float64Array(n),fz=new Float64Array(n);
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){const dy=(y[i]-y[j])*1.2;if(Math.abs(dy)>1.1)continue;const dx=x[i]-x[j],dz=z[i]-z[j],d2=dx*dx+dz*dz+dy*dy+.0015;if(d2>1.5)continue;let f=.0075/d2/Math.sqrt(d2+.01);const d3=Math.sqrt(dx*dx+dz*dz+(y[i]-y[j])**2);if(d3<.15){const dXZ=Math.hypot(dx,dz);if(dXZ>1e-4)f+=(.15-d3)*1.8/dXZ;const sgn=(rr[i]>=rr[j]?1:-1)*(.15-d3)*1.2;fx[i]+=Math.cos(th[i])*sgn;fz[i]+=Math.sin(th[i])*sgn;fx[j]-=Math.cos(th[j])*sgn;fz[j]-=Math.sin(th[j])*sgn}fx[i]+=dx*f;fz[i]+=dz*f;fx[j]-=dx*f;fz[j]-=dz*f}
  for(let i=1;i<n;i++){if(trunk[i]||isSide.has(ord[i]))continue;const p=par[i],dx=x[p]-x[i],dz=z[p]-z[i],d=Math.hypot(dx,dz)||1e-6,L=stepFor(gen[ord[i]]),f=(d-L)/d*.10;fx[i]+=dx*f;fz[i]+=dz*f;if(!trunk[p]){fx[p]-=dx*f*.18;fz[p]-=dz*f*.18}const mid=ord[i]==='floro'?a1[i]-.55:ord[i]==='isaura'?a0[i]+.55:(a0[i]+a1[i])/2,tx=Math.cos(mid)*rr[i],tz=Math.sin(mid)*rr[i];fx[i]+=(tx-x[i])*.025;fz[i]+=(tz-z[i])*.025}
  for(const[f,m]of couples){const dx=x[m]-x[f],dz=z[m]-z[f],d=Math.hypot(dx,dz)||1e-6,maxD=ord[f]==='floro'?.52:.38;if(d>maxD){const k=(d-maxD)/d*.14;fx[f]+=dx*k;fz[f]+=dz*k;fx[m]-=dx*k;fz[m]-=dz*k}else if(d<.24){const k=(.24-d)/d*.22;fx[f]-=dx*k;fz[f]-=dz*k;fx[m]+=dx*k;fz[m]+=dz*k}}
  if(it>50&&it%2===0){for(let i=1;i<n;i++){if(trunk[i])continue;const pi=par[i],yi0=Math.min(y[pi],y[i]),yi1=Math.max(y[pi],y[i]);for(let j=i+1;j<n;j++){if(trunk[j]||pi===par[j]||pi===j||par[j]===i)continue;const pj=par[j];if(yi1<Math.min(y[pj],y[j])-.14||yi0>Math.max(y[pj],y[j])+.14)continue;const[d,rx,rz,sc,tc]=segDist3(x[pi],y[pi],z[pi],x[i],y[i],z[i],x[pj],y[pj],z[pj],x[j],y[j],z[j]);if(d<.15){const dXZ=Math.hypot(rx,rz),push=(.15-d)*1.1/(dXZ||1e-4),sgn=(rr[i]>=rr[j]?1:-1)*(.15-d)*.8,px=rx*push+Math.cos(th[i])*sgn,pz=rz*push+Math.sin(th[i])*sgn;if(!isSide.has(ord[i])){fx[i]+=px*sc;fz[i]+=pz*sc}if(!trunk[pi]&&!isSide.has(ord[pi])){fx[pi]+=px*(1-sc);fz[pi]+=pz*(1-sc)}if(!isSide.has(ord[j])){fx[j]-=px*tc;fz[j]-=pz*tc}if(!trunk[pj]&&!isSide.has(ord[pj])){fx[pj]-=px*(1-tc);fz[pj]-=pz*(1-tc)}}const ov=!(Math.max(y[pi],y[i])<Math.min(y[pj],y[j])||Math.max(y[pj],y[j])<Math.min(y[pi],y[i]));if(ov&&seg2(x[pi],z[pi],x[i],z[i],x[pj],z[pj],x[j],z[j])){if(rr[i]>rr[j]){fx[i]-=Math.cos(th[i])*.08;fz[i]-=Math.sin(th[i])*.08;fx[j]+=Math.cos(th[j])*.06;fz[j]+=Math.sin(th[j])*.06}else{fx[j]-=Math.cos(th[j])*.08;fz[j]-=Math.sin(th[j])*.08;fx[i]+=Math.cos(th[i])*.06;fz[i]+=Math.sin(th[i])*.06}}}}}
  projectPolar(fx,fz,.09*q+.008)}
// ramos de fora caem um pouco, como copa, e nenhuma aresta (nem de endogamia) fica apontando para baixo
for(let i=0;i<n;i++){const r=Math.hypot(x[i],z[i]);y[i]-=r*r*.009}
const allPar=ord.map(k=>[P[k][3],P[k][4]].filter(p=>p&&p in ix).map(p=>ix[p]));
for(let pass=0;pass<30;pass++){let chg=0;for(let a=0;a<n;a++)for(const b of allPar[a])if(y[b]<y[a]+.08){y[b]=y[a]+.08;chg++}if(!chg)break}
// polimento pós-queda no y final para eliminar quase-colisões restantes
for(let it=0;it<40;it++){const fx=new Float64Array(n),fz=new Float64Array(n);let hits=0;
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){const dy=y[i]-y[j];if(Math.abs(dy)>.15)continue;const dx=x[i]-x[j],dz=z[i]-z[j],d=Math.hypot(dx,dy,dz);if(d<.13){hits++;const dXZ=Math.hypot(dx,dz)||1e-4,p=(.13-d)*1.5/dXZ,sgn=(rr[i]>=rr[j]?1:-1)*(.13-d)*1.2;fx[i]+=dx*p+Math.cos(th[i])*sgn;fz[i]+=dz*p+Math.sin(th[i])*sgn;fx[j]-=dx*p+Math.cos(th[j])*sgn;fz[j]-=dz*p+Math.sin(th[j])*sgn}}
  for(let i=1;i<n;i++){if(trunk[i])continue;const pi=par[i],yi0=Math.min(y[pi],y[i]),yi1=Math.max(y[pi],y[i]);for(let j=i+1;j<n;j++){if(trunk[j]||pi===par[j]||pi===j||par[j]===i)continue;const pj=par[j];if(yi1<Math.min(y[pj],y[j])-.14||yi0>Math.max(y[pj],y[j])+.14)continue;const[d,rx,rz,sc,tc]=segDist3(x[pi],y[pi],z[pi],x[i],y[i],z[i],x[pj],y[pj],z[pj],x[j],y[j],z[j]);if(d<.12){hits++;const dXZ=Math.hypot(rx,rz)||1e-4,p=(.12-d)*1.8/dXZ,sgn=(rr[i]>=rr[j]?1:-1)*(.12-d)*1.2,px=rx*p+Math.cos(th[i])*sgn,pz=rz*p+Math.sin(th[i])*sgn;if(!isSide.has(ord[i])){fx[i]+=px*sc;fz[i]+=pz*sc}if(!trunk[pi]&&!isSide.has(ord[pi])){fx[pi]+=px*(1-sc);fz[pi]+=pz*(1-sc)}if(!isSide.has(ord[j])){fx[j]-=px*tc;fz[j]-=pz*tc}if(!trunk[pj]&&!isSide.has(ord[pj])){fx[pj]-=px*(1-tc);fz[pj]-=pz*(1-tc)}}const ov=!(Math.max(y[pi],y[i])<Math.min(y[pj],y[j])||Math.max(y[pj],y[j])<Math.min(y[pi],y[i]));if(ov&&seg2(x[pi],z[pi],x[i],z[i],x[pj],z[pj],x[j],z[j])){hits++;if(rr[i]>rr[j]){fx[i]-=Math.cos(th[i])*.08;fz[i]-=Math.sin(th[i])*.08}else{fx[j]-=Math.cos(th[j])*.08;fz[j]-=Math.sin(th[j])*.08}}}}
  if(!hits)break;projectPolar(fx,fz,.03)}
const xo=[...x],yo=[...y],zo=[...z];
for(const[k,f]of[['avo','mae'],['antsoares','avo'],['analia','avo'],['isfran','antsoares'],['tertul','analia'],['mlina','analia'],['jdpai','jdp'],['jdmae','jdp']]){const[a,b,c]=MAO[k];gen[k]=gen[f]+1;kid[k]=f;Y[k]=c;ix[k]=ord.length;ord.push(k);xo.push(a);zo.push(b);yo.push((2000-c)*K);par.push(ix[f]);w.push(1);for(let q=f;q;q=kid[q])w[ix[q]]++}n=ord.length;
const f3=v=>+v.toFixed(3),g=ord.map(k=>gen[k]);
const out=ord.map((k,i)=>[k,P[k][1],P[k][2],P[k][5],g[i],par[i],f3(xo[i]),f3(yo[i]),f3(zo[i]),w[i],[P[k][3],P[k][4]].filter(Boolean).map(p=>ix[p])]);
// anos para a linha do tempo: [nasceu, é estimado?, morreu, é estimado?]. Sem data de morte, conta 65 anos de vida
const tempo=ord.map(k=>{const d=P[k][2];let b=null,m=null,x;if(x=d.match(/^(?:c\. )?(\d{4})–(?:c\. )?(\d{4})$/)){b=+x[1];m=+x[2]}else if(x=d.match(/^n\. (?:c\. )?(\d{4})$/))b=+x[1];else if(x=d.match(/^m\. (\d{4})$/))m=+x[1];const eb=b==null,em=m==null;if(eb)b=m!=null?m-60:Y[k];if(em)m=b+65;if(k==='renato'||k==='mae'||k==='avo')m=2100;return[b,+eb,m,+em]});
const txt=(f,n)=>fs.readFileSync(f,'utf8').trim().split('\n').map(l=>{const q=l.split('|');while(q.length<n)q.push('');return q});
const lug=txt('lugares.txt',6).map(q=>[q[0],q[1],q[2],+q[3],+q[4],q[5]?1:0]),vid=txt('vidas.txt',5).map(q=>{if(!(q[0]in ix)||!lug.some(l=>l[0]===q[3]))throw Error('vidas.txt: '+q);return[ix[q[0]],q[1],q[2]?+q[2]:tempo[ix[q[0]]][q[1]==='m'?2:0],q[3],q[2]?0:1,q[4]?1:0]});
fs.writeFileSync('dados.json',JSON.stringify({p:out,r:res,k:K,t:tempo,l:lug,v:vid}));
let near=0;for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(Math.hypot(xo[i]-xo[j],yo[i]-yo[j],zo[i]-zo[j])<.09)near++;
console.log(n,'pessoas; altura',f3(Math.max(...yo)),'raio',f3(Math.max(...xo.map((v,i)=>Math.hypot(v,zo[i])))),'muito juntos',near,'mais antigo',Math.min(...Object.values(Y)));
