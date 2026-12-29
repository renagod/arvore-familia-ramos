import * as THREE from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import D from './dados.json';
const $=i=>document.getElementById(i),el=(t,x,c)=>{const e=document.createElement(t);if(x!=null)e.textContent=x;if(c)e.className=c;return e};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,wide=()=>innerWidth>=820;
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),mix=(a,b,t)=>a+(b-a)*t,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const P=D.p.map((r,i)=>({i,k:r[0],n:r[1],d:r[2],s:r[3],g:r[4],kid:r[5],p:V(r[6],r[7],r[8]),w:r[9],par:r[10],kids:[]}));P.forEach(a=>a.par.forEach(b=>P[b].kids.push(a.i)));
const ID={};P.forEach(a=>ID[a.k]=a.i);
// irmãs ao lado do Renato
[['anaclara','Ana Clara',-.2],['gabriella','Gabriella',.2]].forEach(([k,n,x])=>{const i=P.length;P.push({i,k,n,d:'',s:'c',g:0,kid:-1,sis:1,p:V(x,-.02,.1),w:1,par:[ID.mae],kids:[]});P[ID.mae].kids.push(i);ID[k]=i;D.r[k]='Irmã do Renato.'});
const HERO=['tib','art','anad','zeca','suz','gbet','ml2','cor','tapu','mrt','was','floro','isaura','glem'],hero=new Set(HERO.map(k=>ID[k]));P.forEach(a=>a.sh=a.n);[['tib','Cacique Tibiriçá'],['art','Raposo Tavares'],['anad','Ana das Dores'],['zeca','Zeca Batista'],['ml2','Martim Leme'],['tapu','Mulher tapuia'],['mrt','Martim Tenório'],['floro','Floro Ramos'],['isaura','Isaura Batista']].forEach(([k,t])=>P[ID[k]].sh=t);
const line=i=>{const o=[i];if(P[i].sis)return o;while(P[i].kid>=0)o.push(i=P[i].kid);return o.reverse()};
/* casais: pai e mãe de alguém da árvore */
const CP=[],mate=P.map(()=>[]);{const seen=new Set();P.forEach(a=>{if(a.par.length!==2)return;const[f,m]=a.par,k=f+'-'+m;if(seen.has(k))return;seen.add(k);CP.push([f,m]);mate[f].push([m,'Esposa']);mate[m].push([f,'Marido'])})}
const couplesOf=set=>CP.map(([f,m])=>set.has(f)||set.has(m));
/* cena */
const cv=$('c'),rd=new THREE.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance'});rd.setClearColor('#050914');
const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(40,1,.02,400),time={value:0},res={value:new THREE.Vector2(1,1)},px={value:1};
const ADD={transparent:true,depthWrite:false,depthTest:false,blending:THREE.AdditiveBlending};
sc.add(new THREE.Mesh(new THREE.SphereGeometry(200,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,depthTest:false,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 d;
float h(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}float n(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1)),f.x),f.y),f.z);}
void main(){vec3 v=normalize(d);float y=v.y;vec3 c=mix(vec3(.040,.075,.125),vec3(.012,.022,.052),smoothstep(-.02,.55,y));c+=vec3(.060,.062,.085)*exp(-pow((y+.12)*2.4,2.))*.55;c=mix(c,vec3(.010,.017,.036),smoothstep(-.05,-.75,y));
float b=exp(-pow(dot(v,normalize(vec3(.55,.42,-.72)))*2.6,2.));float m=n(v*4.)*.45+n(v*9.)*.3+n(v*21.)*.25;c+=vec3(.022,.030,.052)*b*smoothstep(.25,.85,m);
c+=(h(v*913.)-.5)*.006;gl_FragColor=vec4(pow(c,vec3(.85)),1.);}`})));
{const n=1500,p=new Float32Array(n*3),a=new Float32Array(n);let s=3;const R=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<n;i++){const y=R()*1.0,t=R()*6.283,r=Math.sqrt(1-y*y);p.set([Math.cos(t)*r*150,y*150,Math.sin(t)*r*150],i*3);a[i]=.25+Math.pow(R(),5)*1.4}
const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('a',new THREE.BufferAttribute(a,1));sc.add(new THREE.Points(g,new THREE.ShaderMaterial({...ADD,uniforms:{px},vertexShader:'attribute float a;uniform float px;varying float v;void main(){v=a;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=(1.1+a*1.1)*px;}',fragmentShader:'varying float v;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(.72,.80,1.)*smoothstep(1.,.1,d)*v*.55,1.);}'})))}
/* galhos de luz */
const E=[];P.forEach(a=>a.par.forEach(b=>E.push([a.i,b,P[b].kid===a.i||!!a.sis])));
/* uma só direção por estrela, a média do ramo que chega com os que saem: a linha nunca faz quina */
const TG=P.map(a=>{if(a.sis)return V(-Math.sign(a.p.x)*.25,1,0).normalize();const o=V();a.par.forEach(b=>{if(P[b].kid===a.i)o.addScaledVector(P[b].p.clone().sub(a.p).normalize(),Math.sqrt(P[b].w))});if(o.lengthSq())o.normalize();if(a.kid>=0)o.add(a.p.clone().sub(P[a.kid].p).normalize());return o.lengthSq()?o.normalize():V(0,1,0)}),dirOf=i=>TG[i].clone();
const SEG=12,cnt=E.length*SEG,A=new Float32Array(cnt*3),B=new Float32Array(cnt*3),W=new Float32Array(cnt*2),TT=new Float32Array(cnt*2),onE=new Float32Array(cnt).fill(1),onB=new Float32Array(cnt).fill(1),cE=new Float32Array(cnt),TA=new Float32Array(cnt*3),TB=new Float32Array(cnt*3);
const thick=w=>.85+Math.pow(w/660,.55)*6.4;
E.forEach(([a,b,main],e)=>{const p=P[a].p,q=P[b].p,L=p.distanceTo(q),t0=dirOf(a).multiplyScalar(L*.36),t1=dirOf(b).multiplyScalar(L*.36);const cu=new THREE.CubicBezierCurve3(p,p.clone().add(t0),q.clone().sub(t1),q),wb=main?thick(P[b].w):.5,wa=main?Math.min(thick(P[a].w),wb*1.7):.5;
  for(let s=0;s<SEG;s++){const o=e*SEG+s,u=cu.getPoint(s/SEG),v=cu.getPoint((s+1)/SEG);A.set([u.x,u.y,u.z],o*3);B.set([v.x,v.y,v.z],o*3);const ta=cu.getTangent(s/SEG),tb=cu.getTangent((s+1)/SEG);TA.set([ta.x,ta.y,ta.z],o*3);TB.set([tb.x,tb.y,tb.z],o*3);W.set([mix(wa,wb,s/SEG),mix(wa,wb,(s+1)/SEG)],o*2);TT.set([P[a].g+s/SEG,P[a].g+(s+1)/SEG],o*2);cE[o]=main?1:.16}});
const lg=new THREE.InstancedBufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute([0,-1,0,1,-1,0,1,1,0,0,1,0],3));lg.setIndex([0,1,2,0,2,3]);
const I=(n,a,s)=>{const t=new THREE.InstancedBufferAttribute(a,s);lg.setAttribute(n,t);return t};I('A',A,3);I('B',B,3);I('W',W,2);I('TA',TA,3);I('TB',TB,3);I('G',TT,2);I('e',cE,1);const aOn=I('on',onE,1),aHot=I('hot',new Float32Array(cnt),1);lg.instanceCount=cnt;
const pulse={value:-9},dimU={value:1};
const lm=flip=>new THREE.ShaderMaterial({...ADD,uniforms:{res,px,time,pulse,flip:{value:flip}},vertexShader:`attribute vec3 A,B,TA,TB;attribute vec2 W,G;attribute float e,on,hot;uniform vec2 res;uniform float px,flip;varying float y,o,h,gg,f;varying vec3 wp;
void main(){vec3 a=A,b=B;a.y*=flip;b.y*=flip;if(flip<0.){a.y-=.16;b.y-=.16;}vec4 p=projectionMatrix*modelViewMatrix*vec4(a,1.),q=projectionMatrix*modelViewMatrix*vec4(b,1.);float near=.03;if(p.w<near||q.w<near){gl_Position=vec4(2.,2.,2.,1.);return;}
vec4 c=mix(p,q,position.x);vec3 tg=mix(TA,TB,position.x);tg.y*=flip;vec4 r=projectionMatrix*modelViewMatrix*vec4(mix(a,b,position.x)+tg*.004,1.);vec2 s=(r.xy/r.w-c.xy/c.w)*res,s2=(q.xy/q.w-p.xy/p.w)*res;float l=length(s);vec2 d=l>.0004?s/l:normalize(s2+vec2(.0001,0));if(dot(d,s2)<0.)d=-d;vec2 n=vec2(-d.y,d.x);float dist=c.w;float w=mix(W.x,W.y,position.x)*(1.+hot*.25)*px*clamp(15./dist,.75,2.3)*.5;float ww=w*3.2+1.4*px;
c.xy+=(n*position.y*ww)/res*2.*c.w;gl_Position=c;y=position.y*ww/max(w,.6*px);o=on*e*min(1.,w/(.6*px));h=hot;gg=mix(G.x,G.y,position.x);wp=mix(a,b,position.x);f=clamp(1.25-(dist-6.)*.028,.35,1.);}`,
fragmentShader:`varying float y,o,h,gg,f;varying vec3 wp;uniform float pulse,flip,time;void main(){float a=exp(-y*y*1.6)*.85+exp(-abs(y)*1.25)*.16;vec3 c=mix(vec3(1.,.66,.30),vec3(.62,.72,.95),smoothstep(4.,16.,gg));c=mix(c,vec3(1.,.78,.40),h);float pu=exp(-pow((gg-pulse)*1.6,2.))*h;
float k=o*(.62+h*.30)+pu*.9;if(flip<0.)k*=.20*exp(wp.y*.42);gl_FragColor=vec4(c*a*k*f+vec3(1.,.93,.8)*pu*a*.6,1.);}`});
const L1=new THREE.Mesh(lg,lm(1)),L2=new THREE.Mesh(lg,lm(-1));L1.frustumCulled=L2.frustumCulled=false;sc.add(L2,L1);
/* fio dos casais: vermelho, em curva leve, com um brilho que corre de um ao outro */
const HS=14,hn=CP.length*HS,hg=new THREE.InstancedBufferGeometry();hg.setAttribute('position',lg.getAttribute('position'));hg.setIndex(lg.getIndex());
const hOn=new Float32Array(hn),hHot=new Float32Array(hn);{const a=new Float32Array(hn*3),b=new Float32Array(hn*3),g=new Float32Array(hn*3);
  CP.forEach(([f,m],c)=>{for(let s=0;s<HS;s++){const o=c*HS+s;a.set(P[f].p.toArray(),o*3);b.set(P[m].p.toArray(),o*3);g.set([s/HS,Math.min(P[f].g,P[m].g),(c*.618)%1],o*3)}});
  [['A',a],['B',b],['G',g]].forEach(([k,v])=>hg.setAttribute(k,new THREE.InstancedBufferAttribute(v,3)))}
const ahOn=new THREE.InstancedBufferAttribute(hOn,1),ahHot=new THREE.InstancedBufferAttribute(hHot,1);hg.setAttribute('on',ahOn);hg.setAttribute('hot',ahHot);hg.instanceCount=hn;
const H1=new THREE.Mesh(hg,new THREE.ShaderMaterial({...ADD,uniforms:{res,px,time,pulse},vertexShader:`attribute vec3 A,B,G;attribute float on,hot;uniform vec2 res;uniform float px,pulse;varying float y,o,h,t,ph;
vec4 at(float u){vec3 p=mix(A,B,u);p.y-=distance(A,B)*.55*u*(1.-u);return projectionMatrix*modelViewMatrix*vec4(p,1.);}
void main(){t=G.x+position.x/${HS}.;vec4 c=at(t),u=at(t-.02),v=at(t+.02);if(min(c.w,min(u.w,v.w))<.05){gl_Position=vec4(2.,2.,2.,1.);return;}
float pu=exp(-pow((G.y-pulse)*1.3,2.))*hot;vec2 d=(v.xy/v.w-u.xy/u.w)*res;float l=length(d);d=l>1e-5?d/l:vec2(1.,0.);float dist=c.w,w=(1.5+hot*1.1+pu)*px*clamp(9./dist,.7,2.1)*.5,ww=w*4.2+2.*px;
c.xy+=vec2(-d.y,d.x)*position.y*ww/res*2.*c.w;gl_Position=c;y=position.y*ww/w;h=hot;ph=G.z;o=on*(mix(clamp(1.5-dist*.11,.34,.95),1.1,hot)+pu*.5);}`,
fragmentShader:`uniform float time;varying float y,o,h,t,ph;void main(){float a=exp(-y*y*1.5),b=exp(-abs(y)*.9)*.42,x=fract(time*.16+ph)*1.5-.25,g=exp(-pow((t-x)*11.,2.)),r=exp(-pow((t-x)*3.2,2.));
gl_FragColor=vec4((vec3(1.,.08,.15)*(a*(.85+r*.5)+b*(1.+r*1.3))+vec3(1.,.72,.70)*g*(a*.95+b*.35)+vec3(.7,.28,.28)*a*h*.4)*o,1.);}`}));H1.frustumCulled=false;sc.add(H1);
/* pessoas */
const n=P.length,sp=new Float32Array(n*3),sz=new Float32Array(n),sc3=new Float32Array(n*3),sh=new Float32Array(n),sOn=new Float32Array(n).fill(1),sHot=new Float32Array(n);
const COL={c:[1,.72,.34],l:[1,.95,.86],'':[.58,.70,1]};
P.forEach(a=>{sp.set([a.p.x,a.p.y,a.p.z],a.i*3);sz[a.i]=hero.has(a.i)?1.9:D.r[a.k]?1.35:a.g<5?1.3:.82;sc3.set(COL[a.s]||COL[''],a.i*3);sh[a.i]=(a.i*7.13)%6.28});
const pg=new THREE.BufferGeometry();[['position',sp,3],['z',sz,1],['col',sc3,3],['ph',sh,1]].forEach(([k,a,s])=>pg.setAttribute(k,new THREE.BufferAttribute(a,s)));const bOn=new THREE.BufferAttribute(sOn,1),bHot=new THREE.BufferAttribute(sHot,1);pg.setAttribute('on',bOn);pg.setAttribute('hot',bHot);
const pm=flip=>new THREE.ShaderMaterial({...ADD,uniforms:{px,time,flip:{value:flip}},vertexShader:`attribute float z,ph,on,hot;attribute vec3 col;uniform float px,time,flip;varying vec3 c;varying float o,s,h,fy;void main(){vec3 p=position;p.y*=flip;if(flip<0.)p.y-=.16;vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;float d=-m.z;float k=z*(1.+hot*.45);s=k;gl_PointSize=min(150.,(k*clamp(130./d,9.,58.)+4.))*px;c=mix(col,vec3(1.,.84,.52),hot*.6);o=on*(.86+.14*sin(time*1.3+ph))*clamp(1.35-(d-6.)*.028,.45,1.);h=hot;fy=p.y;}`,
fragmentShader:`varying vec3 c;varying float o,s,h,fy;uniform float flip;void main(){vec2 q=(gl_PointCoord-.5)*2.;float d=length(q);if(d>1.)discard;float core=smoothstep(.17,.05,d),halo=pow(1.-d,3.4)*.50,sk=smoothstep(1.2,1.9,s);float ray=(exp(-abs(q.x)*34.)*pow(max(0.,1.-abs(q.y)),3.)+exp(-abs(q.y)*34.)*pow(max(0.,1.-abs(q.x)),3.))*.5*sk;float k=flip<0.?.22*exp(fy*.42):1.;gl_FragColor=vec4((c*(halo+ray)+mix(c,vec3(1.),.72)*core)*o*k,1.);}`});
const S1=new THREE.Points(pg,pm(1)),S2=new THREE.Points(pg,pm(-1));S1.frustumCulled=S2.frustumCulled=false;sc.add(S2,S1);
/* anéis dos séculos */
const YR=[1900,1800,1700,1600,1500,1400,1300],ring=[];YR.forEach(y=>{const h=(2000-y)*D.k,r=5.1,q=[];for(let i=0;i<=160;i++){const a=i/160*6.2832;q.push(Math.cos(a)*r,h,Math.sin(a)*r)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(q,3));const m=new THREE.LineBasicMaterial({color:'#8fa6cf',transparent:true,opacity:.13,depthWrite:false});sc.add(new THREE.Line(g,m));const l=el('span',y,'yr');$('labs').append(l);ring.push({h,r,l,m})});
/* câmera */
const oc=new OrbitControls(cam,cv);Object.assign(oc,{enableDamping:true,dampingFactor:.07,enablePan:true,screenSpacePanning:true,minDistance:.9,maxDistance:34,minPolarAngle:.35,maxPolarAngle:1.68,rotateSpeed:.6,zoomSpeed:.9,autoRotate:!calm,autoRotateSpeed:.35,zoomToCursor:true});
let fl=null,sel=-1,trip=null,labels=[],dirty=0;
const HOME=()=>{const a=innerWidth/innerHeight,t=V(0,5.35,0),half=Math.tan(20*Math.PI/180),d=Math.max(7.1/half,5.0/(half*a));return{t,p:V(Math.sin(.5)*d,5.0,Math.cos(.5)*d)}};
const shift=()=>{const w=innerWidth,h=innerHeight,up=$('sheet').classList.contains('up');if(up&&!trip)wide()?cam.setViewOffset(w,h,200,0,w,h):cam.setViewOffset(w,h,0,h*.24,w,h);else cam.clearViewOffset()};
const go=(p,t,ms=1500)=>{oc.autoRotate=false;if(calm){cam.position.copy(p);oc.target.copy(t);return}fl={a:cam.position.clone(),b:p,c:oc.target.clone(),d:t,t:performance.now(),ms}};
const near=(i,d=2.7)=>{const q=P[i].p,o=V(q.x,0,q.z);if(o.length()<.25)o.copy(cam.position).sub(oc.target).setY(0);o.normalize();const s=V(-o.z,0,o.x);return q.clone().addScaledVector(o,d*.86).addScaledVector(s,d*.42).add(V(0,d*.14,0))};
const lite=(i)=>{const set=new Set(i<0?[]:line(i));goal={n:P.map(a=>i<0?1:set.has(a.i)?1:.20),h:P.map(a=>set.has(a.i)?1:0),e:E.map(([a,b])=>i<0?1:set.has(a)&&set.has(b)&&P[b].kid===a?1:.22),k:E.map(([a,b])=>set.has(a)&&set.has(b)&&P[b].kid===a?1:0)};goal.c=CP.map(([f,m])=>i>=0&&(set.has(f)||set.has(m))?1:0);if(i>=0)CP.forEach(([f,m],c)=>{if(goal.c[c]){goal.n[f]=Math.max(goal.n[f],.85);goal.n[m]=Math.max(goal.n[m],.85)}});if(i>=0&&P[i].sis){goal.n[i]=1}dirty=1};
let goal=null;
const SRC={c:'Consta nas certidões da família.',l:'Aparece também em livro ou estudo de genealogia.','':'Vem de uma árvore feita por usuários do FamilySearch, ainda sem conferir em documento.'},GN=['','','Av','Bisav','Trisav','Tetrav','Pentav','Hexav'],parente=a=>a.g<2?'':a.g<8&&(mate[a.i].length||a.g===2)?GN[a.g]+(mate[a.i].length&&mate[a.i][0][1]==='Marido'?'ó':'ô')+' do Renato':a.g+' gerações acima do Renato';
function show(i,fly=true){stop();sel=i;const a=P[i];lite(i);$('sn').textContent=a.n;$('sm').textContent=[a.d,parente(a)].filter(Boolean).join(' · ');
  const pr=a.par.map(x=>P[x].n);$('st').textContent=(D.r[a.k]||(pr.length===2?`Os pais eram ${pr[0]} e ${pr[1]}. `:pr.length?`Só um dos pais é conhecido: ${pr[0]}. `:'A árvore para aqui: os pais não são conhecidos. ')+'Ainda não achei uma história sobre esta pessoa.')+(a.g<2?'':' '+SRC[a.s]);
  const r=$('sr');r.replaceChildren();const bl=(t,xs)=>{if(!xs.length)return;const d=el('p',null,'rel');d.append(el('span',t));xs.forEach(x=>{const b=el('button',P[x].n);b.type='button';b.onclick=()=>show(x);d.append(b)});r.append(d)};mate[i].forEach(([m,t])=>bl(t,[m]));bl('Pais',a.par);bl(a.kids.length>1?'Filhos':'Filho ou filha',a.kids);
  $('trip').hidden=a.g<3;$('sheet').classList.add('up');$('sheet').scrollTop=0;document.body.classList.add('sel');shift();if(fly)go(near(i),a.p.clone(),1600)}
function close(){stop();sel=-1;lite(-1);$('sheet').classList.remove('up');document.body.classList.remove('sel');shift()}
function home(){close();const h=HOME();go(h.p,h.t,1700);if(!calm)setTimeout(()=>{if(sel<0&&!trip)oc.autoRotate=true},1900)}
/* viagem do Renato até a pessoa */
function travel(i){const L=line(i);sel=i;lite(i);$('sheet').classList.remove('up');fl=null;oc.enabled=false;oc.autoRotate=false;const pts=L.map(x=>P[x].p.clone());const cu=new THREE.CatmullRomCurve3(pts,false,'centripetal');trip={L,cu,t:performance.now(),step:1150,last:-1,p0:cam.position.clone(),t0:oc.target.clone()};document.body.classList.add('trip');shift()}
function stop(){if(!trip)return;trip=null;oc.enabled=true;pulse.value=-9;document.body.classList.remove('trip')}
function endTrip(){const i=trip.L.at(-1);stop();show(i)}
/* nomes na tela */
const pool=[];for(let i=0;i<34;i++){const e=el('span','','nm');$('labs').append(e);pool.push(e)}
const v4=V();const proj=p=>{v4.copy(p).project(cam);return v4.z>1?null:[(v4.x*.5+.5)*innerWidth,(-v4.y*.5+.5)*innerHeight]};
let boxes=[];const measure=()=>{boxes=[$('leg'),$('foot')].filter(e=>e.id==='leg'||!document.body.classList.contains('knows')).map(e=>{const b=e.getBoundingClientRect();return[b.left-6,b.top-4,b.right+6,b.bottom+4]})};
function names(){const w=innerWidth,h=innerHeight,cd=cam.position.distanceTo(oc.target),path=sel>=0?new Set(line(sel)):null,near2=path?new Set([...path].flatMap(x=>mate[x].map(m=>m[0]))):null,c=[];
  for(const a of P){const d=cam.position.distanceTo(a.p);let pr;if(a.i===sel)pr=-9;else if(path&&path.has(a.i))pr=d<7?d*.35:99;else if(near2&&near2.has(a.i))pr=mate[sel].some(m=>m[0]===a.i)?-8:d<7?d*.35+.2:99;else if(hero.has(a.i))pr=path?d<3?4+d:99:cd>8?1+HERO.indexOf(a.k)*.05:2+d*.3;else if(a.g<1)pr=cd<9?3:99;else pr=d<(cd<2.2?2.6:3.4)?5+d:99;if(pr<99)c.push([pr,a,d])}
  c.sort((a,b)=>a[0]-b[0]);document.body.classList.toggle('near',cd<9);const used=[];for(const x of cd<9?boxes.slice(0,1):boxes)if(!(sel>=0&&!wide()))used.push(x);let k=0;const top=70,sheet=$('sheet').classList.contains('up'),R=sheet&&wide()?w-400:w,Bm=sheet&&!wide()?h*.5:h;
  const rt=V().setFromMatrixColumn(cam.matrixWorld,0).setY(0).normalize();for(const r of ring){const s=proj(V(rt.x*-r.r,r.h,rt.z*-r.r)),on=s&&!trip&&s[1]>top&&s[1]<Bm-10&&cd>5.5;r.l.style.opacity=on?.75:0;if(on){used.push([Math.max(8,s[0]-44)-4,s[1]-12,Math.max(8,s[0]-44)+40,s[1]+12]);r.l.style.transform=`translate(${Math.max(8,s[0]-44).toFixed(1)}px,${(s[1]-12).toFixed(1)}px)`}}
  for(const[pr,a,d]of c){if(k>=(wide()?34:20))break;const s=proj(a.p);if(!s||s[0]<0||s[0]>R||s[1]<top||s[1]>Bm-8)continue;const big=a.i===sel,f=big?25:hero.has(a.i)?21:17,tw=a.sh.length*f*.47+10,x0=s[0]+(big?16:11),fl2=x0+tw>R?s[0]-11-tw:x0,bx=[fl2,s[1]-f*.65,fl2+tw,s[1]+f*.65];if(bx[0]<4||used.some(u=>u[0]<bx[2]&&u[2]>bx[0]&&u[1]<bx[3]&&u[3]>bx[1]))continue;used.push(bx);const e=pool[k++];if(e.textContent!==a.sh)e.textContent=a.sh;e.className='nm on'+(big?' big':hero.has(a.i)?' he':'');e.style.transform=`translate(${fl2.toFixed(1)}px,${(s[1]-f*.72).toFixed(1)}px)`;e.style.opacity=big?1:cl(1.25-(path&&!path.has(a.i)&&!near2.has(a.i)?.45:0)-Math.max(0,d-(hero.has(a.i)?30:2))*.16,.25,.95)}
  for(;k<pool.length;k++)pool[k].className='nm';
}
/* arrastar: pegou perto de uma pessoa, a árvore vem junto com o dedo; pegou o vazio, gira */
const pick=(e,r)=>{let b=-1,bd=r;for(const a of P){const s=proj(a.p);if(!s)continue;const d=Math.hypot(s[0]-e.clientX,s[1]-e.clientY)-(hero.has(a.i)?7:0);if(d<bd){bd=d;b=a.i}}return b},fwd=V();let grab=-1,npt=0;
const depth=i=>{cam.getWorldDirection(fwd);return P[i].p.clone().sub(cam.position).dot(fwd)};
cv.addEventListener('pointerdown',e=>{npt=e.isPrimary?1:npt+1;if(npt>1){grab=-1;oc.enableDamping=true;return}if(trip)return;grab=e.button===0?pick(e,e.pointerType==='mouse'?26:36):-1;const g=grab>=0;oc.mouseButtons.LEFT=g?THREE.MOUSE.PAN:THREE.MOUSE.ROTATE;oc.touches.ONE=g?THREE.TOUCH.PAN:THREE.TOUCH.ROTATE;cv.classList.toggle('pull',g);
  if(g){fl=null;const d=Math.max(oc.minDistance*1.02,depth(grab));oc.target.copy(cam.position).addScaledVector(fwd,d);oc.enableDamping=false}},true);
let hinted=0;cv.addEventListener('pointermove',e=>{if(e.buttons||e.pointerType!=='mouse'){if(npt&&dn&&Math.hypot(e.clientX-dn[0],e.clientY-dn[1])>40&&!hinted){hinted=1;setTimeout(()=>{document.body.classList.add('knows');measure()},2500)}}else cv.classList.toggle('over',pick(e,26)>=0)});
const off=()=>{npt=Math.max(0,npt-1);if(!npt){grab=-1;oc.enableDamping=true;cv.classList.remove('pull')}};addEventListener('pointerup',off);addEventListener('pointercancel',off);
/* toque */
let dn=null;cv.addEventListener('pointerdown',e=>{dn=e.isPrimary?[e.clientX,e.clientY,performance.now()]:null;if(trip)endTrip()});
cv.addEventListener('pointerup',e=>{if(!dn||Math.hypot(e.clientX-dn[0],e.clientY-dn[1])>8||performance.now()-dn[2]>600)return;const b=pick(e,e.pointerType==='mouse'?18:30);if(b>=0)show(b)});
oc.addEventListener('start',()=>{fl=null;oc.autoRotate=false});
/* controles */
$('x').onclick=close;$('home').onclick=home;$('trip').onclick=()=>travel(sel);$('skip').onclick=endTrip;
[['tib','Cacique Tibiriçá'],['art','Raposo Tavares'],['anad','A Ana de Anápolis'],['zeca','Coronel Zeca Batista'],['suz','Suzana Dias'],['gbet','Geraldo Betting, holandês'],['ml2','Martim Leme, de Bruges'],['cor','Cornélio de Arzão, flamengo'],['tapu','A mulher tapuia']].forEach(([k,t])=>{const b=el('button',t);b.type='button';b.onclick=()=>{menu(false);calm?show(ID[k]):travel(ID[k])};$('ways').append(b)});
const menu=o=>{$('menu').hidden=!o;$('mb').setAttribute('aria-expanded',o);if(o){if(wide())$('q').focus()}else{$('q').value='';find()}};$('mb').onclick=()=>menu($('menu').hidden);
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(),idx=P.map(a=>norm(a.n));
function find(){const v=norm($('q').value.trim()),h=$('hits');h.replaceChildren();$('pre').hidden=!!v;if(!v)return;const w=v.split(/\s+/),r=P.filter(a=>w.every(x=>idx[a.i].includes(x))).sort((a,b)=>a.g-b.g);if(!r.length)h.append(el('p','Ninguém com esse nome.'));r.slice(0,50).forEach(a=>{const b=el('button',a.n);b.type='button';if(a.d)b.append(el('small',a.d));b.onclick=()=>{menu(false);show(a.i)};h.append(b)})}
$('q').oninput=find;addEventListener('keydown',e=>{if(e.key==='Escape'){if(!$('menu').hidden)menu(false);else if(trip)endTrip();else close()}});
/* quadro a quadro */
let dpr=Math.min(devicePixelRatio||1,2);const fit=()=>{const w=innerWidth,h=innerHeight;rd.setPixelRatio(dpr);rd.setSize(w,h,false);cam.aspect=w/h;res.value.set(w*dpr,h*dpr);px.value=dpr;shift();cam.updateProjectionMatrix();measure()};addEventListener('resize',()=>{fit();if(sel<0&&!trip){const q=HOME();cam.position.copy(q.p);oc.target.copy(q.t)}});
fit();{const q=HOME();oc.target.copy(q.t);cam.position.copy(q.p);oc.update()}
let last=0,ac=0,fc=0,intro=calm?1:0;
function frame(ms){const dt=Math.min(.05,(ms-last)/1000||0);last=ms;if(!calm)time.value+=dt;
  if(intro<1){intro=Math.min(1,intro+dt/2.6);const g=intro*25;for(let i=0;i<n;i++)sOn[i]=cl(g-P[i].g);for(let e=0;e<E.length;e++)onE.fill(cl(g-P[E[e][0]].g-.3),e*SEG,e*SEG+SEG);for(let c=0;c<CP.length;c++)hOn.fill(cl(g-P[CP[c][0]].g-.8),c*HS,c*HS+HS);ahOn.needsUpdate=bOn.needsUpdate=aOn.needsUpdate=true}
  else if(dirty){const k=1-Math.exp(-dt*7);let m=0;for(let i=0;i<n;i++){const a=goal.n[i]-sOn[i],b=goal.h[i]-sHot[i];sOn[i]+=a*k;sHot[i]+=b*k;m=Math.max(m,Math.abs(a),Math.abs(b))}const H=aHot.array;for(let e=0;e<E.length;e++)for(let s=0;s<SEG;s++){const o=e*SEG+s;onE[o]+=(goal.e[e]-onE[o])*k;H[o]+=(goal.k[e]-H[o])*k}for(let c=0;c<CP.length;c++){const g=goal.c[c],t=sel<0?1:g?1:.12;for(let s=0;s<HS;s++){const o=c*HS+s;hOn[o]+=(t-hOn[o])*k;hHot[o]+=(g-hHot[o])*k}}ahOn.needsUpdate=ahHot.needsUpdate=bOn.needsUpdate=bHot.needsUpdate=aOn.needsUpdate=aHot.needsUpdate=true;if(m<.004)dirty=0}
  if(fl){const u=cl((ms-fl.t)/fl.ms),e=ease(u);cam.position.lerpVectors(fl.a,fl.b,e);oc.target.lerpVectors(fl.c,fl.d,e);if(u>=1)fl=null}
  if(trip){const N=trip.L.length,f=cl((ms-trip.t-1300)/trip.step,0,N-1),u=f/(N-1),q=trip.cu.getPoint(trip.cu.getUtoTmapping?u:u),an=.5+f*.16,d=2.9,cp=q.clone().add(V(Math.sin(an)*d,.35,Math.cos(an)*d)),b=ease(cl((ms-trip.t)/1500));cam.position.lerpVectors(trip.p0,cp,b);oc.target.lerpVectors(trip.t0,q,b);pulse.value=f;const i=Math.round(f);if(i!==trip.last){trip.last=i;const a=P[trip.L[i]];$('tn').textContent=a.n;$('td').textContent=[a.d,i?i+(i>1?' gerações':' geração'):''].filter(Boolean).join(' · ');const mt=mate[a.i][0];$('tm').textContent=mt?'com '+P[mt[0]].n:'';$('cap').animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:350,easing:'ease-out'})}if(f>=N-1&&ms-trip.t>1300+trip.step*(N-1)+900)endTrip()}
  if(!trip)oc.update(dt);else cam.lookAt(oc.target);cam.updateMatrixWorld();names();for(const r of ring)r.m.opacity=trip||sel>=0?.05:.13;rd.render(sc,cam);
  if(dt>0){ac+=dt;if(++fc===60){if(ac/fc>1/36&&dpr>1.1){dpr=Math.max(1,dpr*.8);fit()}ac=fc=0}}}
goal=null;window.__E=()=>{const o=[];for(let e=0;e<E.length;e++){if(!E[e][2])continue;const seg=s=>{const k=(e*SEG+s)*3;return V(B[k]-A[k],B[k+1]-A[k+1],B[k+2]-A[k+2])};for(let s=1;s<SEG;s++)o.push([seg(s-1).angleTo(seg(s))*57.3,e,s]);const a=P[E[e][0]];if(a.kid>=0){const f=E.findIndex(x=>x[0]===a.kid&&x[1]===a.i),k=(f*SEG+SEG-1)*3;o.push([V(B[k]-A[k],B[k+1]-A[k+1],B[k+2]-A[k+2]).angleTo(seg(0))*57.3,e,0])}}o.sort((a,b)=>b[0]-a[0]);return[o.slice(0,4).map(x=>x[0].toFixed(1)+' '+P[E[x[1]][0]].n+' > '+P[E[x[1]][1]].n+' '+x[2]),o.filter(x=>x[0]>15).length,o.length]};
rd.setAnimationLoop(frame);document.body.classList.add('ok');document.fonts?.ready.then(measure);window.__t={show,travel,home,ID,P,cam,oc,proj,mate,CP,info:()=>rd.info.render};
