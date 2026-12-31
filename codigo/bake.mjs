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
let s=5;const R=()=>(s=(s*16807)%2147483647)/2147483647;
const X={},Z={};X.renato=Z.renato=0;
// leque inicial: cada ramo recebe uma fatia do círculo do tamanho dele
const fan=(k,a0,a1,r)=>{const c=ch[k]||[],t=c.reduce((q,x)=>q+wt[x]**.8,0);let a=a0;for(const x of c){const w=(a1-a0)*wt[x]**.8/t,m=a+w/2,big=wt[k]>620;const rr=big?r+.02:r+.34;X[x]=Math.cos(m)*rr;Z[x]=Math.sin(m)*rr;fan(x,a,a+w,rr);a+=w}};fan('renato',0,Math.PI*2,0);
let n=ord.length;const ix=Object.fromEntries(ord.map((k,i)=>[k,i])),K=1/62,y=ord.map(k=>(2000-Y[k])*K),x=ord.map(k=>X[k]+R()*.05),z=ord.map(k=>Z[k]+R()*.05),par=ord.map(k=>kid[k]?ix[kid[k]]:-1),w=ord.map(k=>wt[k]);
const trunk=ord.map(k=>wt[k]>600);
const TOT=1100;for(let it=0;it<TOT;it++){const q=1-it/TOT,fx=new Float64Array(n),fz=new Float64Array(n);
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){const dy=(y[i]-y[j])*1.15;if(Math.abs(dy)>1.5)continue;const dx=x[i]-x[j],dz=z[i]-z[j],d2=dx*dx+dz*dz+dy*dy+.004;if(d2>2.6)continue;const f=.0105/d2/Math.sqrt(d2+.02);fx[i]+=dx*f;fz[i]+=dz*f;fx[j]-=dx*f;fz[j]-=dz*f}
  for(let i=1;i<n;i++){const p=par[i],dx=x[p]-x[i],dz=z[p]-z[i],d=Math.hypot(dx,dz)||1e-6,L=trunk[i]?.05:.30,f=(d-L)/d*.13;fx[i]+=dx*f;fz[i]+=dz*f;fx[p]-=dx*f*.35;fz[p]-=dz*f*.35;const r=Math.hypot(x[i],z[i]);fx[i]-=x[i]*.0035;fz[i]-=z[i]*.0035;if(r>4.3){fx[i]-=x[i]/r*(r-4.3)*.2;fz[i]-=z[i]/r*(r-4.3)*.2}}
  for(let i=1;i<n;i++){const l=Math.hypot(fx[i],fz[i]),c=Math.min(l,.12*q+.004)/(l||1);x[i]+=fx[i]*c;z[i]+=fz[i]*c;if(trunk[i]){x[i]*=.8;z[i]*=.8}}
  // nos últimos passos, limita só as viradas fortes e os galhos quase deitados
  if(q<.45){const k=1-q/.45;for(let i=1;i<n;i++){if(trunk[i])continue;const p=par[i],dy=y[i]-y[p];let vx=0,vz=0;if(p>0){const g=par[p],h=y[p]-y[g];vx=(x[p]-x[g])/h;vz=(z[p]-z[g])/h}const ux=(x[i]-x[p])/dy,uz=(z[i]-z[p])/dy;let ex=ux-vx*.9,ez=uz-vz*.9;const e=Math.hypot(ex,ez),em=1.05;if(e>em){ex*=em/e;ez*=em/e}let nx=vx*.9+ex,nz=vz*.9+ez;const u=Math.hypot(nx,nz),um=1.75;if(u>um){nx*=um/u;nz*=um/u}x[i]+=(x[p]+nx*dy-x[i])*k;z[i]+=(z[p]+nz*dy-z[i])*k}}}
// ramos de fora caem um pouco, como copa
for(let i=0;i<n;i++){const r=Math.hypot(x[i],z[i]);y[i]-=r*r*.012}
for(const[k,f]of[['avo','mae'],['antsoares','avo'],['analia','avo'],['isfran','antsoares'],['tertul','analia'],['mlina','analia'],['jdpai','jdp'],['jdmae','jdp']]){const[a,b,c]=MAO[k];gen[k]=gen[f]+1;kid[k]=f;Y[k]=c;ix[k]=ord.length;ord.push(k);x.push(a);z.push(b);y.push((2000-c)*K);par.push(ix[f]);w.push(1);for(let q=f;q;q=kid[q])w[ix[q]]++}n=ord.length;
const f3=v=>+v.toFixed(3),g=ord.map(k=>gen[k]);
const out=ord.map((k,i)=>[k,P[k][1],P[k][2],P[k][5],g[i],par[i],f3(x[i]),f3(y[i]),f3(z[i]),w[i],[P[k][3],P[k][4]].filter(Boolean).map(p=>ix[p])]);
// anos para a linha do tempo: [nasceu, é estimado?, morreu, é estimado?]. Sem data de morte, conta 65 anos de vida
const tempo=ord.map(k=>{const d=P[k][2];let b=null,m=null,x;if(x=d.match(/^(?:c\. )?(\d{4})–(?:c\. )?(\d{4})$/)){b=+x[1];m=+x[2]}else if(x=d.match(/^n\. (?:c\. )?(\d{4})$/))b=+x[1];else if(x=d.match(/^m\. (\d{4})$/))m=+x[1];const eb=b==null,em=m==null;if(eb)b=m!=null?m-60:Y[k];if(em)m=b+65;if(k==='renato'||k==='mae'||k==='avo')m=2100;return[b,+eb,m,+em]});
const txt=(f,n)=>fs.readFileSync(f,'utf8').trim().split('\n').map(l=>{const q=l.split('|');while(q.length<n)q.push('');return q});
const lug=txt('lugares.txt',6).map(q=>[q[0],q[1],q[2],+q[3],+q[4],q[5]?1:0]),vid=txt('vidas.txt',5).map(q=>{if(!(q[0]in ix)||!lug.some(l=>l[0]===q[3]))throw Error('vidas.txt: '+q);return[ix[q[0]],q[1],q[2]?+q[2]:tempo[ix[q[0]]][q[1]==='m'?2:0],q[3],q[2]?0:1,q[4]?1:0]});
fs.writeFileSync('dados.json',JSON.stringify({p:out,r:res,k:K,t:tempo,l:lug,v:vid}));
let near=0;for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(Math.hypot(x[i]-x[j],y[i]-y[j],z[i]-z[j])<.09)near++;
console.log(n,'pessoas; altura',f3(Math.max(...y)),'raio',f3(Math.max(...x.map((v,i)=>Math.hypot(v,z[i])))),'muito juntos',near,'mais antigo',Math.min(...Object.values(Y)));
