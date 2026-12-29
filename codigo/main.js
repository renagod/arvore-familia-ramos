import * as THREE from 'three';
import DB from './dados.json';
const $=i=>document.getElementById(i),el=(t,x,c)=>{const e=document.createElement(t);if(x!=null)e.textContent=x;if(c)e.className=c;return e};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,wide=()=>innerWidth>=820;
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),mix=(a,b,t)=>a+(b-a)*t,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const P=DB.p.map((r,i)=>({i,k:r[0],n:r[1],d:r[2],s:r[3],g:r[4],kid:r[5],p:V(r[6],r[7],r[8]),w:r[9],par:r[10],kids:[]}));P.forEach(a=>a.par.forEach(b=>P[b].kids.push(a.i)));
const ID={};P.forEach(a=>ID[a.k]=a.i);
// irmãs ao lado do Renato
[['anaclara','Ana Clara',-.2],['gabriella','Gabriella',.2]].forEach(([k,n,x])=>{const i=P.length;P.push({i,k,n,d:'',s:'c',g:0,kid:-1,sis:1,p:V(x,-.02,.1),w:1,par:[ID.mae],kids:[]});P[ID.mae].kids.push(i);ID[k]=i;DB.r[k]='Irmã do Renato.'});
const HERO=['tib','art','anad','zeca','suz','gbet','ml2','cor','tapu','mrt','was','floro','isaura','glem'],hero=new Set(HERO.map(k=>ID[k]));P.forEach(a=>a.sh=a.n);[['tib','Cacique Tibiriçá'],['art','Raposo Tavares'],['anad','Ana das Dores'],['zeca','Zeca Batista'],['ml2','Martim Leme'],['tapu','Mulher tapuia'],['mrt','Martim Tenório'],['floro','Floro Ramos'],['isaura','Isaura Batista']].forEach(([k,t])=>P[ID[k]].sh=t);
/* fotos: rosto-<id>.jpg é o recorte; a segunda coluna é a foto inteira, com a legenda */
const GRP=['familia-zeca-batista','O coronel Zeca Batista e a família, por volta de 1900. Sentados, da esquerda para a direita: Isaura, dona Chiquinha (Francisca) e o coronel.'],FT={per:['pericles-ramos','Péricles Ramos'],isaura:GRP,fran:GRP,zeca:GRP},face=k=>`fotos/rosto-${k}.jpg`;Object.keys(FT).forEach(k=>{new Image().src=face(k)});
const line=i=>{const o=[i];if(P[i].sis)return o;while(P[i].kid>=0)o.push(i=P[i].kid);return o.reverse()};
/* casais: pai e mãe de alguém da árvore */
const CP=[],mate=P.map(()=>[]);{const seen=new Set();P.forEach(a=>{if(a.par.length!==2)return;const[f,m]=a.par,k=f+'-'+m;if(seen.has(k))return;seen.add(k);CP.push([f,m]);mate[f].push([m,'Esposa']);mate[m].push([f,'Marido'])})}
const couplesOf=set=>CP.map(([f,m])=>set.has(f)||set.has(m));
/* cena */
const cv=$('c'),rd=new THREE.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance'});rd.setClearColor('#050914');
const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(26,1,.02,500),time={value:0},res={value:new THREE.Vector2(1,1)},px={value:1},foc={value:40},LZ=1.5765,TAN=Math.tan(13*Math.PI/180);
const FOC=`uniform float foc;float fz(float w,float h){float k=w/foc;return smoothstep(.20,.52,k)*mix(mix(1.,.30,smoothstep(1.3,2.2,k)),1.,h*.7);}`;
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
const lm=flip=>new THREE.ShaderMaterial({...ADD,uniforms:{res,px,time,pulse,foc,flip:{value:flip}},vertexShader:FOC+`attribute vec3 A,B,TA,TB;attribute vec2 W,G;attribute float e,on,hot;uniform vec2 res;uniform float px,flip;varying float y,o,h,gg,f;varying vec3 wp;
void main(){vec3 a=A,b=B;a.y*=flip;b.y*=flip;if(flip<0.){a.y-=.16;b.y-=.16;}vec4 p=projectionMatrix*modelViewMatrix*vec4(a,1.),q=projectionMatrix*modelViewMatrix*vec4(b,1.);float near=.03;if(p.w<near||q.w<near){gl_Position=vec4(2.,2.,2.,1.);return;}
vec4 c=mix(p,q,position.x);vec3 tg=mix(TA,TB,position.x);tg.y*=flip;vec4 r=projectionMatrix*modelViewMatrix*vec4(mix(a,b,position.x)+tg*.004,1.);vec2 s=(r.xy/r.w-c.xy/c.w)*res,s2=(q.xy/q.w-p.xy/p.w)*res;float l=length(s);vec2 d=l>.0004?s/l:normalize(s2+vec2(.0001,0));if(dot(d,s2)<0.)d=-d;vec2 n=vec2(-d.y,d.x);float dist=c.w/1.5765;float w=mix(W.x,W.y,position.x)*(1.+hot*.25)*px*clamp(15./dist,.75,2.3)*.5;float ww=w*3.2+1.4*px;
c.xy+=(n*position.y*ww)/res*2.*c.w;gl_Position=c;y=position.y*ww/max(w,.6*px);o=on*e*min(1.,w/(.6*px));h=hot;gg=mix(G.x,G.y,position.x);wp=mix(a,b,position.x);f=clamp(1.25-(dist-6.)*.028,.35,1.)*fz(c.w,hot);}`,
fragmentShader:`varying float y,o,h,gg,f;varying vec3 wp;uniform float pulse,flip,time;void main(){float a=exp(-y*y*1.6)*.85+exp(-abs(y)*1.25)*.16;vec3 c=mix(vec3(1.,.66,.30),vec3(.62,.72,.95),smoothstep(4.,16.,gg));c=mix(c,vec3(1.,.78,.40),h);float pu=exp(-pow((gg-pulse)*1.6,2.))*h;
float k=o*(.62+h*.30)+pu*.9;if(flip<0.)k*=.20*exp(wp.y*.42);gl_FragColor=vec4(c*a*k*f+vec3(1.,.93,.8)*pu*a*.6,1.);}`});
const L1=new THREE.Mesh(lg,lm(1)),L2=new THREE.Mesh(lg,lm(-1));L1.frustumCulled=L2.frustumCulled=false;sc.add(L2,L1);
/* fio dos casais: vermelho, em curva leve, com um brilho que corre de um ao outro */
const HS=14,hn=CP.length*HS,hg=new THREE.InstancedBufferGeometry();hg.setAttribute('position',lg.getAttribute('position'));hg.setIndex(lg.getIndex());
const hOn=new Float32Array(hn),hHot=new Float32Array(hn);{const a=new Float32Array(hn*3),b=new Float32Array(hn*3),g=new Float32Array(hn*3);
  CP.forEach(([f,m],c)=>{for(let s=0;s<HS;s++){const o=c*HS+s;a.set(P[f].p.toArray(),o*3);b.set(P[m].p.toArray(),o*3);g.set([s/HS,Math.min(P[f].g,P[m].g),(c*.618)%1],o*3)}});
  [['A',a],['B',b],['G',g]].forEach(([k,v])=>hg.setAttribute(k,new THREE.InstancedBufferAttribute(v,3)))}
const ahOn=new THREE.InstancedBufferAttribute(hOn,1),ahHot=new THREE.InstancedBufferAttribute(hHot,1);hg.setAttribute('on',ahOn);hg.setAttribute('hot',ahHot);hg.instanceCount=hn;
const H1=new THREE.Mesh(hg,new THREE.ShaderMaterial({...ADD,uniforms:{res,px,time,pulse,foc},vertexShader:FOC+`attribute vec3 A,B,G;attribute float on,hot;uniform vec2 res;uniform float px,pulse;varying float y,o,h,t,ph;
vec4 at(float u){vec3 p=mix(A,B,u);p.y-=distance(A,B)*.55*u*(1.-u);return projectionMatrix*modelViewMatrix*vec4(p,1.);}
void main(){t=G.x+position.x/${HS}.;vec4 c=at(t),u=at(t-.02),v=at(t+.02);if(min(c.w,min(u.w,v.w))<.05){gl_Position=vec4(2.,2.,2.,1.);return;}
float pu=exp(-pow((G.y-pulse)*1.3,2.))*hot;vec2 d=(v.xy/v.w-u.xy/u.w)*res;float l=length(d);d=l>1e-5?d/l:vec2(1.,0.);float dist=c.w/1.5765,w=(1.5+hot*1.1+pu)*px*clamp(9./dist,.7,2.1)*.5,ww=w*4.2+2.*px;
c.xy+=vec2(-d.y,d.x)*position.y*ww/res*2.*c.w;gl_Position=c;y=position.y*ww/w;h=hot;ph=G.z;o=on*(mix(clamp(1.5-dist*.11,.34,.95),1.1,hot)+pu*.5)*fz(c.w,hot);}`,
fragmentShader:`uniform float time;varying float y,o,h,t,ph;void main(){float a=exp(-y*y*1.5),b=exp(-abs(y)*.9)*.42,x=fract(time*.16+ph)*1.5-.25,g=exp(-pow((t-x)*11.,2.)),r=exp(-pow((t-x)*3.2,2.));
gl_FragColor=vec4((vec3(1.,.08,.15)*(a*(.85+r*.5)+b*(1.+r*1.3))+vec3(1.,.72,.70)*g*(a*.95+b*.35)+vec3(.7,.28,.28)*a*h*.4)*o,1.);}`}));H1.frustumCulled=false;sc.add(H1);
/* pessoas */
const n=P.length,sp=new Float32Array(n*3),sz=new Float32Array(n),sc3=new Float32Array(n*3),sh=new Float32Array(n),sOn=new Float32Array(n).fill(1),sHot=new Float32Array(n);
const COL={c:[1,.72,.34],l:[1,.95,.86],'':[.58,.70,1]};
P.forEach(a=>{sp.set([a.p.x,a.p.y,a.p.z],a.i*3);sz[a.i]=hero.has(a.i)?1.9:DB.r[a.k]?1.35:a.g<5?1.3:.82;sc3.set(COL[a.s]||COL[''],a.i*3);sh[a.i]=(a.i*7.13)%6.28});
const pg=new THREE.BufferGeometry();[['position',sp,3],['z',sz,1],['col',sc3,3],['ph',sh,1]].forEach(([k,a,s])=>pg.setAttribute(k,new THREE.BufferAttribute(a,s)));const bOn=new THREE.BufferAttribute(sOn,1),bHot=new THREE.BufferAttribute(sHot,1);pg.setAttribute('on',bOn);pg.setAttribute('hot',bHot);
const pm=flip=>new THREE.ShaderMaterial({...ADD,uniforms:{px,time,foc,flip:{value:flip}},vertexShader:FOC+`attribute float z,ph,on,hot;attribute vec3 col;uniform float px,time,flip;varying vec3 c;varying float o,s,h,fy;void main(){vec3 p=position;p.y*=flip;if(flip<0.)p.y-=.16;vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;float d=-m.z/1.5765;float k=z*(1.+hot*.45);s=k;gl_PointSize=min(150.,(k*clamp(130./d,9.,58.)+4.))*px;c=mix(col,vec3(1.,.84,.52),hot*.6);o=on*(.86+.14*sin(time*1.3+ph))*clamp(1.35-(d-6.)*.028,.45,1.)*fz(-m.z,hot);h=hot;fy=p.y;}`,
fragmentShader:`varying vec3 c;varying float o,s,h,fy;uniform float flip;void main(){vec2 q=(gl_PointCoord-.5)*2.;float d=length(q);if(d>1.)discard;float core=smoothstep(.17,.05,d),halo=pow(1.-d,3.4)*.50,sk=smoothstep(1.2,1.9,s);float ray=(exp(-abs(q.x)*34.)*pow(max(0.,1.-abs(q.y)),3.)+exp(-abs(q.y)*34.)*pow(max(0.,1.-abs(q.x)),3.))*.5*sk;float k=flip<0.?.22*exp(fy*.42):1.;gl_FragColor=vec4((c*(halo+ray)+mix(c,vec3(1.),.72)*core)*o*k,1.);}`});
const S1=new THREE.Points(pg,pm(1)),S2=new THREE.Points(pg,pm(-1));S1.frustumCulled=S2.frustumCulled=false;sc.add(S2,S1);
/* anéis dos séculos */
const YR=[1900,1800,1700,1600,1500,1400,1300],ring=[];YR.forEach(y=>{const h=(2000-y)*DB.k,r=5.1,q=[];for(let i=0;i<=160;i++){const a=i/160*6.2832;q.push(Math.cos(a)*r,h,Math.sin(a)*r)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(q,3));const m=new THREE.LineBasicMaterial({color:'#8fa6cf',transparent:true,opacity:.13,depthWrite:false});sc.add(new THREE.Line(g,m));const l=el('span',y,'yr');$('labs').append(l);ring.push({h,r,l,m})});
/* câmera: um mapa que também gira. tg é o ponto no centro da tela, D a distância até ele */
let sel=-1,trip=null,dirty=0,fl=null,auto=!calm,lz=0,wx=0,wy=0,spin=0,moved=false;const tg=V(0,5.35,0),vel=[0,0],off=[0,0];let az=.5,po=1.58,D=40;
const HOME=()=>{const a=innerWidth/innerHeight;return{t:V(0,5.35,0),D:Math.max(7.1/TAN,5/(TAN*a)),po:1.58}},DMIN=1.9;
const pose=()=>{cam.position.set(tg.x+D*Math.sin(po)*Math.sin(az),tg.y+D*Math.cos(po),tg.z+D*Math.sin(po)*Math.cos(az));cam.lookAt(tg);cam.updateMatrixWorld()};
const wantOff=()=>{const up=$('sheet').classList.contains('up')&&!trip;return up?wide()?[200,0]:[0,$('sheet').offsetHeight/2-20]:[0,0]};
const shift=()=>{const w=innerWidth,h=innerHeight;if(Math.abs(off[0])+Math.abs(off[1])>.3)cam.setViewOffset(w,h,off[0],off[1],w,h);else cam.clearViewOffset()};
const turn=(a,b)=>{let d=(b-a)%(2*Math.PI);if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;return d};
const go=(t,d,z,p=1.58,ms=1300)=>{auto=false;lz=0;vel[0]=vel[1]=0;const b={t:t.clone(),D:d,az:az+turn(az,z),po:p};if(calm){tg.copy(b.t);D=d;az=z;po=p;return}fl={a:{t:tg.clone(),D,az,po},b,t:performance.now(),ms}};
const fromCam=t=>{const v=cam.position.clone().sub(t);D=v.length();po=Math.acos(cl(v.y/D,-1,1));az=Math.atan2(v.x,v.z);tg.copy(t)};
/* parentes da pessoa, com o papel de cada um */
const kin=i=>{const a=P[i],o=[];mate[i].forEach(([m,t])=>o.push([m,t.toLowerCase()]));a.par.forEach(x=>o.push([x,a.par.length===2?a.par.indexOf(x)?'mãe':'pai':x===ID.mae?'mãe':x===ID.was?'pai':'']));a.kids.forEach(x=>{if(x!==i)o.push([x,x===ID.renato?'filho':mate[x].length?mate[x][0][1]==='Esposa'?'filho':'filha':x===ID.mae||P[x].sis?'filha':'']) });return o};
/* enquadra a pessoa com pais, par e filhos, girando só o necessário para ninguém ficar em cima de ninguém */
const frameOf=i=>{const all=[i,...kin(i).map(x=>x[0])].map(x=>P[x].p);let best=-1e9,ba=az;for(let k=-18;k<18;k++){const z=az+k/18*Math.PI,c=Math.cos(z),s=Math.sin(z);let q=-Math.abs(k)*.022;for(let a=0;a<all.length;a++)for(let b=a+1;b<all.length;b++)q+=Math.min(.55,Math.hypot((all[a].x-all[b].x)*c-(all[a].z-all[b].z)*s,(all[a].y-all[b].y)*1.6));if(q>best){best=q;ba=z}}
  const bx=new THREE.Box3().setFromPoints(all),m=bx.getCenter(V()).lerp(P[i].p,.35),c=Math.cos(ba),s=Math.sin(ba);let ex=.2,ey=.2;all.forEach(p=>{ex=Math.max(ex,Math.abs((p.x-m.x)*c-(p.z-m.z)*s));ey=Math.max(ey,Math.abs(p.y-m.y))});
  const w=innerWidth-(wide()?400:0),h=innerHeight-(wide()?0:$('sheet').offsetHeight);return{t:m,az:ba,D:cl(Math.max(ey/TAN*innerHeight/(h*.62),ex/TAN*innerHeight/(w*(wide()?.62:.50))),3.4,20)}};
const lite=(i)=>{const set=new Set(i<0?[]:line(i));goal={n:P.map(a=>i<0?1:set.has(a.i)?1:.20),h:P.map(a=>set.has(a.i)?1:0),e:E.map(([a,b])=>i<0?1:set.has(a)&&set.has(b)&&P[b].kid===a?1:.22),k:E.map(([a,b])=>set.has(a)&&set.has(b)&&P[b].kid===a?1:0)};goal.c=CP.map(([f,m])=>i>=0&&(set.has(f)||set.has(m))?1:0);if(i>=0)CP.forEach(([f,m],c)=>{if(goal.c[c]){goal.n[f]=Math.max(goal.n[f],.85);goal.n[m]=Math.max(goal.n[m],.85)}});if(i>=0&&P[i].sis){goal.n[i]=1}dirty=1};
let goal=null;
const SRC={c:'Consta nas certidões da família.',l:'Aparece também em livro ou estudo de genealogia.','':'Vem de uma árvore feita por usuários do FamilySearch, ainda sem conferir em documento.'},GN=['','','Av','Bisav','Trisav','Tetrav','Pentav','Hexav'],parente=a=>a.g<2?'':a.g<8&&(mate[a.i].length||a.g===2)?GN[a.g]+(mate[a.i].length&&mate[a.i][0][1]==='Marido'?'ó':'ô')+' do Renato':a.g+' gerações acima do Renato';
function show(i,fly=true){stop();sel=i;hov=-1;role=new Map(kin(i).map(([x,t],n)=>[x,{t,n}]));const a=P[i];lite(i);$('sn').textContent=a.n;{const f=FT[a.k];$('ph').hidden=!f;if(f){$('phi').src=face(a.k);$('phi').alt='Foto de '+a.n}}$('sm').textContent=[a.d,parente(a)].filter(Boolean).join(' · ');
  const pr=a.par.map(x=>P[x].n);$('st').textContent=(DB.r[a.k]||(pr.length===2?`Os pais eram ${pr[0]} e ${pr[1]}. `:pr.length?`Só um dos pais é conhecido: ${pr[0]}. `:'A árvore para aqui: os pais não são conhecidos. ')+'Ainda não achei uma história sobre esta pessoa.')+(a.g<2?'':' '+SRC[a.s]);
  const r=$('sr');r.replaceChildren();const bl=(t,xs)=>{if(!xs.length)return;const d=el('p',null,'rel');d.append(el('span',t));xs.forEach(x=>{const b=el('button',P[x].n);b.type='button';b.onclick=()=>show(x);d.append(b)});r.append(d)};mate[i].forEach(([m,t])=>bl(t,[m]));bl('Pais',a.par);bl(a.kids.length>1?'Filhos':'Filho ou filha',a.kids);
  $('trip').hidden=a.g<3;$('sheet').classList.add('up');$('sheet').scrollTop=0;document.body.classList.add('sel');moved=false;$('sheet').style.setProperty('--x',0);document.documentElement.style.setProperty('--sb',(wide()?0:$('sheet').offsetHeight)+'px');if(fly){const f=frameOf(i);go(f.t,f.D,f.az)}}
function close(){stop();sel=-1;role=new Map();lite(-1);$('sheet').classList.remove('up');document.body.classList.remove('sel');document.documentElement.style.setProperty('--sb','0px')}
function home(){close();const h=HOME();go(h.t,h.D,az,h.po,1500);if(!calm)setTimeout(()=>{if(sel<0&&!trip&&!ptr.size&&D>h.D*.9)auto=true},2500)}
/* viagem do Renato até a pessoa */
function travel(i){const L=line(i);sel=i;lite(i);$('sheet').classList.remove('up');fl=null;auto=false;lz=0;const pts=L.map(x=>P[x].p.clone());const cu=new THREE.CatmullRomCurve3(pts,false,'centripetal');trip={L,cu,t:performance.now(),step:1150,last:-1,p0:cam.position.clone(),t0:tg.clone()};document.body.classList.add('trip')}
function stop(){if(!trip)return;trip=null;fromCam(tripT);pulse.value=-9;document.body.classList.remove('trip')}
const tripT=V();function endTrip(){const i=trip.L.at(-1);stop();show(i)}
/* nomes na tela */
const lab=new Map(),free=[],MC=document.createElement('canvas').getContext('2d'),wid=new Map();const tw=(a,f,ser)=>{const k=a.i+'/'+f+ser;let w=wid.get(k);if(!w){MC.font=(ser?'500 ':'')+f+'px '+(ser?'Alegreya,Georgia,serif':'"Alegreya Sans",system-ui,sans-serif');w=MC.measureText(a.sh).width;wid.set(k,w)}return w};
const v4=V();const proj=p=>{v4.copy(p).project(cam);return v4.z>1?null:[(v4.x*.5+.5)*innerWidth,(-v4.y*.5+.5)*innerHeight]};
let boxes=[],hits=[],hov=-1,role=new Map();const SP=P.map(()=>null);
const measure=()=>{boxes=['leg','lb','ctl','foot'].map($).filter(e=>{const c=getComputedStyle(e);return c.opacity>.4&&c.visibility!=='hidden'&&c.display!=='none'}).map(e=>{const b=e.getBoundingClientRect();return[b.left-4,b.top-4,b.right+4,b.bottom+4]})};
const inView=a=>{const k=cam.position.distanceTo(a.p)/D;return k>.5&&k<2.3};
/* cada nome fica preso à sua pessoa: só muda de lado se faltar espaço, e quem já está na tela tem preferência */
function names(ms){const w=innerWidth,h=innerHeight,up=$('sheet').classList.contains('up'),R=up&&wide()?w-404:w,Bm=up&&!wide()?h-$('sheet').offsetHeight:h,top=wide()?70:66,cx=R/2,cy=(top+Bm)/2,DH=HOME().D,far=D>DH*.62,c=[];
  document.body.classList.toggle('near',D<DH*.8);const pth=sel>=0?new Set(line(sel)):null;
  for(const a of P){const s=proj(a.p);SP[a.i]=s&&s[0]>-20&&s[0]<R+20&&s[1]>top-20&&s[1]<Bm+10?s:null}
  if(!trip)for(const a of P){const s=SP[a.i];if(!s||s[0]<6||s[0]>R-6||s[1]<top||s[1]>Bm-6)continue;const k=cam.position.distanceTo(a.p)/D,dc=Math.hypot(s[0]-cx,s[1]-cy),he=hero.has(a.i);let q;
    if(a.i===sel)q=-900;else if(a.i===hov)q=-1000;else if(role.has(a.i))q=-800+role.get(a.i).n;else if(k<.55||k>1.75)continue;else if(sel>=0&&!moved){if(!pth.has(a.i))continue;q=500+dc}
    else if(far){if(!he)continue;q=HERO.indexOf(a.k)*20}else q=dc+Math.max(0,k-1.15)*420+Math.max(0,.9-k)*420-(he?140:0)-(a.s==='c'?60:0);
    if(q>-800+30&&lab.has(a.i))q-=70;c.push([q,a,s])}
  c.sort((a,b)=>a[0]-b[0]);const used=boxes.slice(),keep=new Set();hits=[];const max=wide()?sel>=0&&!moved?12:15:sel>=0&&!moved?8:8;
  for(const r of ring){const rt=v4.setFromMatrixColumn(cam.matrixWorld,0).setY(0).normalize(),s=proj(V(rt.x*-r.r,r.h,rt.z*-r.r)),on=s&&!trip&&s[1]>top&&s[1]<Bm-10&&far&&!boxes.some(b=>s[1]>b[1]-8&&s[1]<b[3]+8&&Math.max(8,s[0]-44)<b[2]),x=on?Math.max(8,s[0]-44):0;r.l.style.opacity=on?.75:0;if(on){used.push([x-4,s[1]-12,x+40,s[1]+12]);r.l.style.transform=`translate(${x.toFixed(1)}px,${(s[1]-12).toFixed(1)}px)`}}
  for(const x of c)if(x[0]<=-800)used.push([x[2][0]-7,x[2][1]-7,x[2][0]+7,x[2][1]+7,x[1].i]);
  for(const[q,a,s]of c){if(keep.size>=max)break;const big=a.i===sel,ro=role.get(a.i),ser=big||hero.has(a.i),f=big?26:ser?22:18,rw=ro&&ro.t?ro.t.length*8.2+10:0,ph=FT[a.k]&&!far&&(wide()||!big)?big?68:wide()?46:32:0,W=tw(a,f,ser)+rw+(ph?ph+20:12),H=ph?ph+8:f*1.3+4,g=big?17:9,old=lab.get(a.i);let bs=1e9,bb=null,bd=0;
    const xc=cl(s[0]-W/2,6,Math.max(6,R-W-6));[[s[0]+g,s[1]-H/2],[s[0]-g-W,s[1]-H/2],[xc,s[1]+g],[xc,s[1]-g-H],...(ro||big?[[cl(s[0]-W+14,6,R-W-6),s[1]+g+H],[cl(s[0]-14,6,R-W-6),s[1]+g+H],...(ph?[[xc,s[1]-g-H-9],[xc,s[1]+g+9],[cl(s[0]-14,6,R-W-6),s[1]-g-H]]:[[xc,s[1]-g-2*H],[xc,s[1]+g+2*H],[xc,s[1]-g-3*H]])]:[])].forEach(([x,y],sd)=>{const b=[x,y,x+W,y+H];if(x<4||b[2]>R-4||y<top-8||b[3]>Bm-2||used.some(u=>u[4]!==a.i&&u[0]<b[2]&&u[2]>b[0]&&u[1]<b[3]&&u[3]>b[1]))return;let k=[0,1.5,3.5,big&&!wide()?-8:3.5,6,6,7,8,9][sd]-(old&&old.sd===sd?5:0);for(const t of P){const z=SP[t.i];if(z&&t.i!==a.i&&z[0]>b[0]-3&&z[0]<b[2]+3&&z[1]>b[1]&&z[1]<b[3]&&!far)k+=1.1}if(k<bs){bs=k;bb=b;bd=sd}});
    if(!bb)continue;used.push(bb);keep.add(a.i);hits.push([bb,a.i]);let L=old;if(!L){const e=free.pop()||$('labs').appendChild(el('span'));e.replaceChildren(el('b'),el('i'));if(FT[a.k]){const m=el('img');m.src=face(a.k);m.alt='';e.prepend(m)}L={e,sd:bd,x:0,y:0};lab.set(a.i,L);e.querySelector('b').textContent=a.sh}L.sd=bd;
    const cn='nm on'+(big?' big':ser?' he':'')+(ro?' ro':'')+(ph?' ph':'')+(a.i===hov?' hov':'')+(big||far?'':bd<2?bd?' sl':' sr':'')+(ro&&/esposa|marido/.test(ro.t)?' par':'');if(L.e.className!==cn)L.e.className=cn;const t=ro?ro.t:'';if(L.e.lastChild.textContent!==t)L.e.lastChild.textContent=t;L.e.style.transform=`translate(${bb[0].toFixed(1)}px,${bb[1].toFixed(1)}px)`}
  for(const[i,L]of lab)if(!keep.has(i)){L.e.className='nm';lab.delete(i);free.push(L.e)}
  const z=sel>=0&&!trip?SP[sel]:null,rg=$('ring');rg.style.opacity=z?1:0;if(z)rg.style.transform=`translate(${z[0].toFixed(1)}px,${z[1].toFixed(1)}px)`;
}
/* gestos: um dedo sempre move, dois aproximam e giram; no mouse, a roda aproxima e o botão direito gira */
const ptr=new Map();let st=null,pin=null;
const pick=(x,y,r)=>{for(const[b,i]of hits)if(x>b[0]-3&&x<b[2]+3&&y>b[1]-3&&y<b[3]+3)return i;let o=-1,bd=r;for(const a of P){if(!inView(a))continue;const s=proj(a.p);if(!s)continue;const d=Math.hypot(s[0]-x,s[1]-y)-(hero.has(a.i)?5:0)-(lab.has(a.i)?6:0);if(d<bd){bd=d;o=a.i}}return o};
const fwd=V(),rt=V(),upv=V(),ray=V();const axes=()=>{cam.matrixWorld.extractBasis(rt,upv,fwd);fwd.negate()};
/* a distância de trabalho passa a ser a da pessoa mais próxima do dedo, para ela acompanhar o movimento */
const anchor=(x,y,r=130)=>{axes();let b=null,bd=r;for(const a of P){const d=v4.copy(a.p).sub(cam.position).dot(fwd);if(d<D*.6||d>D*1.6)continue;const s=proj(a.p);if(!s)continue;const e=Math.hypot(s[0]-x,s[1]-y);if(e<bd){bd=e;b=d}}if(b){D=b;tg.copy(cam.position).addScaledVector(fwd,D)}};
const pan=(dx,dy)=>{axes();const u=2*D*TAN/innerHeight;tg.addScaledVector(rt,-dx*u).addScaledVector(upv,dy*u);if(Math.abs(dx)+Math.abs(dy)>0)moved=true};
const zoomAt=(f,x,y)=>{const H=HOME(),mx=H.D*1.04,nD=cl(D*f,Math.min(D,DMIN),Math.max(D,mx));f=nD/D;axes();ray.set(x/innerWidth*2-1,1-y/innerHeight*2,.5).unproject(cam).sub(cam.position);const q=cam.position.clone().addScaledVector(ray,D/ray.dot(fwd));tg.sub(q).multiplyScalar(f).add(q);if(f>1){const u=H.D-D>.01?cl((nD-D)/(H.D-D)):1;tg.lerp(H.t,u);po=mix(po,H.po,u)}D=nD;moved=true};
const grabStart=()=>{if(trip)endTrip();if(fl)fl=null;auto=false;vel[0]=vel[1]=0;lz=0};
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('pointerdown',e=>{if(trip){endTrip();return}if(!$('menu').hidden)menu(false);grabStart();try{cv.setPointerCapture(e.pointerId)}catch{}ptr.set(e.pointerId,[e.clientX,e.clientY]);
  if(ptr.size===1){st={x:e.clientX,y:e.clientY,t:performance.now(),m:false,rot:e.button===2||e.shiftKey||e.ctrlKey,mouse:e.pointerType==='mouse',l:performance.now()};anchor(e.clientX,e.clientY);cv.classList.add('pull')}
  else if(ptr.size===2){const[a,b]=[...ptr.values()];st&&(st.m=true);pin={d:Math.hypot(a[0]-b[0],a[1]-b[1]),g:Math.atan2(b[1]-a[1],b[0]-a[0]),x:(a[0]+b[0])/2,y:(a[1]+b[1])/2,tw:0};anchor(pin.x,pin.y)}});
cv.addEventListener('pointermove',e=>{const p=ptr.get(e.pointerId);if(!p){if(e.pointerType==='mouse'&&!trip){hov=pick(e.clientX,e.clientY,20);cv.classList.toggle('over',hov>=0)}return}
  const dx=e.clientX-p[0],dy=e.clientY-p[1];
  if(ptr.size===1){if(!st)return;if(!st.m){if(Math.hypot(e.clientX-st.x,e.clientY-st.y)<(st.mouse?4:9))return;st.m=true;hov=-1}p[0]=e.clientX;p[1]=e.clientY;if(st.rot){az-=dx*.006;po=cl(po-dy*.004,.9,1.8);moved=true}else{pan(dx,dy);const n=performance.now(),q=Math.max(8,n-st.l);st.l=n;vel[0]=mix(vel[0],dx/q,.5);vel[1]=mix(vel[1],dy/q,.5)}}
  else if(ptr.size===2&&pin){p[0]=e.clientX;p[1]=e.clientY;const[a,b]=[...ptr.values()],d=Math.max(20,Math.hypot(a[0]-b[0],a[1]-b[1])),g=Math.atan2(b[1]-a[1],b[0]-a[0]),x=(a[0]+b[0])/2,y=(a[1]+b[1])/2;pan(x-pin.x,y-pin.y);pose();zoomAt(pin.d/d,x,y);const w=turn(pin.g,g);pin.tw+=w;if(Math.abs(pin.tw)>.16)az-=w*1.5;pin.d=d;pin.g=g;pin.x=x;pin.y=y}pose()});
const lift=(e,ok)=>{if(!ptr.delete(e.pointerId))return;pin=null;if(ptr.size)return;cv.classList.remove('pull');const s=st;st=null;if(!s)return;if(s.m){if(performance.now()-s.l>70||s.rot)vel[0]=vel[1]=0;knows();return}if(!ok||performance.now()-s.t>700||s.rot)return;const b=pick(e.clientX,e.clientY,s.mouse?18:30);if(b>=0)show(b);else if(performance.now()-tapT<350){wx=e.clientX;wy=e.clientY;lz-=.9}tapT=performance.now()};let tapT=0;
cv.addEventListener('pointerup',e=>lift(e,true));cv.addEventListener('pointercancel',e=>lift(e,false));cv.addEventListener('pointerleave',()=>{hov=-1});
let wt=0;cv.addEventListener('wheel',e=>{e.preventDefault();if(trip)return;const n=performance.now();if(n-wt>220){const z=lz;grabStart();lz=z;anchor(e.clientX,e.clientY)}wt=n;wx=e.clientX;wy=e.clientY;lz=cl(lz+e.deltaY*(e.deltaMode===1?.05:e.ctrlKey?.01:.0016),-1.6,1.6);knows()},{passive:false});
let kn=0;const knows=()=>{if(!kn){kn=1;setTimeout(()=>{document.body.classList.add('knows')},2500)}};
/* botões de girar, aproximar e ver tudo */
[['rl',1],['rr',-1]].forEach(([k,d])=>{const b=$(k),on=()=>{grabStart();anchor(...ctr(),260);spin=d},of=()=>spin=0;b.addEventListener('pointerdown',e=>{e.preventDefault();on()});['pointerup','pointerleave','pointercancel'].forEach(t=>b.addEventListener(t,of));b.addEventListener('contextmenu',e=>e.preventDefault());b.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){grabStart();az-=d*.35}})});
const ctr=()=>{const s=proj(tg);return s||[innerWidth/2,innerHeight/2]};[['zi',-.55],['zo',.55]].forEach(([k,d])=>$(k).onclick=()=>{const z=lz;grabStart();lz=z+d;[wx,wy]=ctr();anchor(wx,wy,260)});$('all').onclick=home;$('lb').onclick=()=>{document.body.classList.toggle('lo');setTimeout(measure,20)};
/* foto inteira */
$('ph').onclick=()=>{const f=FT[P[sel].k];$('big').src=`fotos/${f[0]}.jpg`;$('big').alt=f[1];$('bl').textContent=f[1];$('fv').showModal()};$('fv').onclick=()=>$('fv').close();
/* controles */
$('x').onclick=close;$('home').onclick=home;$('trip').onclick=()=>travel(sel);$('skip').onclick=endTrip;
[['tib','Cacique Tibiriçá'],['art','Raposo Tavares'],['anad','A Ana de Anápolis'],['zeca','Coronel Zeca Batista'],['suz','Suzana Dias'],['gbet','Geraldo Betting, holandês'],['ml2','Martim Leme, de Bruges'],['cor','Cornélio de Arzão, flamengo'],['tapu','A mulher tapuia']].forEach(([k,t])=>{const b=el('button',t);b.type='button';b.onclick=()=>{menu(false);calm?show(ID[k]):travel(ID[k])};$('ways').append(b)});
const menu=o=>{$('menu').hidden=!o;$('mb').setAttribute('aria-expanded',o);if(o){if(wide())$('q').focus()}else{$('q').value='';find()}};$('mb').onclick=()=>menu($('menu').hidden);
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(),idx=P.map(a=>norm(a.n));
function find(){const v=norm($('q').value.trim()),h=$('hits');h.replaceChildren();$('pre').hidden=!!v;if(!v)return;const w=v.split(/\s+/),r=P.filter(a=>w.every(x=>idx[a.i].includes(x))).sort((a,b)=>a.g-b.g);if(!r.length)h.append(el('p','Ninguém com esse nome.'));r.slice(0,50).forEach(a=>{const b=el('button',a.n),t=[a.d,parente(a).replace(' do Renato','')].filter(Boolean).join(' · ');b.type='button';if(t)b.append(el('small',t));b.onclick=()=>{menu(false);show(a.i)};h.append(b)})}
$('q').oninput=find;addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('fv').open){if(!$('menu').hidden)menu(false);else if(trip)endTrip();else close()}});
/* quadro a quadro */
let dpr=Math.min(devicePixelRatio||1,2);const fit=()=>{const w=innerWidth,h=innerHeight;rd.setPixelRatio(dpr);rd.setSize(w,h,false);cam.aspect=w/h;res.value.set(w*dpr,h*dpr);px.value=dpr;shift();cam.updateProjectionMatrix();measure()};addEventListener('resize',()=>{fit();if(sel<0&&!trip&&D>HOME().D*.8){const q=HOME();D=q.D;tg.copy(q.t)}});
{const q=HOME();D=q.D;tg.copy(q.t);foc.value=D}fit();pose();
let last=0,ac=0,fc=0,intro=calm?1:0;
function frame(ms){const dt=Math.min(.05,(ms-last)/1000||0);last=ms;if(!calm)time.value+=dt;
  if(intro<1){intro=Math.min(1,intro+dt/2.6);const g=intro*25;for(let i=0;i<n;i++)sOn[i]=cl(g-P[i].g);for(let e=0;e<E.length;e++)onE.fill(cl(g-P[E[e][0]].g-.3),e*SEG,e*SEG+SEG);for(let c=0;c<CP.length;c++)hOn.fill(cl(g-P[CP[c][0]].g-.8),c*HS,c*HS+HS);ahOn.needsUpdate=bOn.needsUpdate=aOn.needsUpdate=true}
  else if(dirty){const k=1-Math.exp(-dt*7);let m=0;for(let i=0;i<n;i++){const a=goal.n[i]-sOn[i],b=goal.h[i]-sHot[i];sOn[i]+=a*k;sHot[i]+=b*k;m=Math.max(m,Math.abs(a),Math.abs(b))}const H=aHot.array;for(let e=0;e<E.length;e++)for(let s=0;s<SEG;s++){const o=e*SEG+s;onE[o]+=(goal.e[e]-onE[o])*k;H[o]+=(goal.k[e]-H[o])*k}for(let c=0;c<CP.length;c++){const g=goal.c[c],t=sel<0?1:g?1:.12;for(let s=0;s<HS;s++){const o=c*HS+s;hOn[o]+=(t-hOn[o])*k;hHot[o]+=(g-hHot[o])*k}}ahOn.needsUpdate=ahHot.needsUpdate=bOn.needsUpdate=bHot.needsUpdate=aOn.needsUpdate=aHot.needsUpdate=true;if(m<.004)dirty=0}
  {const w=wantOff(),k=calm?1:1-Math.exp(-dt*9);off[0]+=(w[0]-off[0])*k;off[1]+=(w[1]-off[1])*k;shift()}
  if(fl){const u=cl((ms-fl.t)/fl.ms),e=ease(u),{a,b}=fl;tg.lerpVectors(a.t,b.t,e);D=Math.exp(mix(Math.log(a.D),Math.log(b.D),e));az=mix(a.az,b.az,e);po=mix(a.po,b.po,e);if(u>=1)fl=null}
  else if(!trip){if(auto)az+=dt*.037;if(spin){az+=spin*dt*.95;moved=true}if(Math.abs(lz)>.002){const s=lz*(1-Math.exp(-dt*13));lz-=s;pose();zoomAt(Math.exp(s),wx,wy)}
    if(!ptr.size){if(!calm&&Math.hypot(...vel)>.02){pan(vel[0]*dt*1000,vel[1]*dt*1000);const f=Math.exp(-dt*5.5);vel[0]*=f;vel[1]*=f}const q=Math.hypot(tg.x,tg.z),mr=6,k=1-Math.exp(-dt*5),y=cl(tg.y,0,11.4);if(q>mr){const f=1-(1-mr/q)*k;tg.x*=f;tg.z*=f}tg.y+=(y-tg.y)*k;
      if(moved&&sel<0){let o=null,m=1e9;for(const a of P){const e=a.p.distanceToSquared(tg);if(e<m){m=e;o=a.p}}m=Math.sqrt(m);const lim=D*TAN*Math.min(1,innerWidth/innerHeight)*.55;if(m>lim)tg.lerp(o,(1-lim/m)*k)}}}
  if(trip){const N=trip.L.length,f=cl((ms-trip.t-1300)/trip.step,0,N-1),u=f/(N-1),q=trip.cu.getPoint(trip.cu.getUtoTmapping?u:u),an=.5+f*.16,d=2.9*LZ,cp=q.clone().add(V(Math.sin(an)*d,.35,Math.cos(an)*d)),b=ease(cl((ms-trip.t)/1500));cam.position.lerpVectors(trip.p0,cp,b);tripT.lerpVectors(trip.t0,q,b);pulse.value=f;const i=Math.round(f);if(i!==trip.last){trip.last=i;const a=P[trip.L[i]];$('tn').textContent=a.n;$('td').textContent=[a.d,i?i+(i>1?' gerações':' geração'):''].filter(Boolean).join(' · ');$('ti').hidden=!FT[a.k];if(FT[a.k])$('ti').src=face(a.k);const mt=mate[a.i][0];$('tm').textContent=mt?'com '+P[mt[0]].n:'';$('cap').animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:350,easing:'ease-out'})}if(f>=N-1&&ms-trip.t>1300+trip.step*(N-1)+900)endTrip()}
  if(!trip)pose();else{cam.lookAt(tripT);cam.updateMatrixWorld()}{const d=trip?cam.position.distanceTo(tripT):D;foc.value+=(d-foc.value)*(1-Math.exp(-dt*8))}names(ms);for(const r of ring)r.m.opacity=trip||sel>=0?.05:.13;rd.render(sc,cam);
  if(dt>0){ac+=dt;if(++fc===60){if(ac/fc>1/36&&dpr>1.1){dpr=Math.max(1,dpr*.8);fit()}ac=fc=0}}}
goal=null;window.__E=()=>{const o=[];for(let e=0;e<E.length;e++){if(!E[e][2])continue;const seg=s=>{const k=(e*SEG+s)*3;return V(B[k]-A[k],B[k+1]-A[k+1],B[k+2]-A[k+2])};for(let s=1;s<SEG;s++)o.push([seg(s-1).angleTo(seg(s))*57.3,e,s]);const a=P[E[e][0]];if(a.kid>=0){const f=E.findIndex(x=>x[0]===a.kid&&x[1]===a.i),k=(f*SEG+SEG-1)*3;o.push([V(B[k]-A[k],B[k+1]-A[k+1],B[k+2]-A[k+2]).angleTo(seg(0))*57.3,e,0])}}o.sort((a,b)=>b[0]-a[0]);return[o.slice(0,4).map(x=>x[0].toFixed(1)+' '+P[E[x[1]][0]].n+' > '+P[E[x[1]][1]].n+' '+x[2]),o.filter(x=>x[0]>15).length,o.length]};
rd.setAnimationLoop(frame);document.body.classList.add('ok');document.fonts?.ready.then(()=>{wid.clear();measure()});setInterval(measure,400);window.__t={show,travel,home,ID,P,cam,proj,mate,CP,go,frameOf,V,lab,pick,get s(){return{D,az,po,tg,auto,lz}},set auto(v){auto=v},set(o){fl=null;auto=false;if(o.D)D=o.D;if(o.az!=null)az=o.az;if(o.po)po=o.po;if(o.t)tg.copy(o.t)},info:()=>rd.info.render};
