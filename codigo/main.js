import * as THREE from 'three';
import DB from './dados.json';
import {palco} from './palco.js';
import {caixas} from './caixas.js';
import {mapa} from './mapa.js';
import {leque} from './leque.js';
import {tempo} from './tempo.js';
const $=i=>document.getElementById(i),el=(t,x,c)=>{const e=document.createElement(t);if(x!=null)e.textContent=x;if(c)e.className=c;return e};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,wide=()=>innerWidth>=820;
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),mix=(a,b,t)=>a+(b-a)*t,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const P=DB.p.map((r,i)=>({i,k:r[0],n:r[1],d:r[2],s:r[3],g:r[4],kid:r[5],p:V(r[6],r[7],r[8]),w:r[9],par:r[10],kids:[]}));P.forEach(a=>a.par.forEach(b=>P[b].kids.push(a.i)));
const ID={};P.forEach(a=>ID[a.k]=a.i);P[ID.renato].s=P[ID.mae].s='c';
// irmãs ao lado do Renato
[['anaclara','Ana Clara',-.2],['gabriella','Gabriella',.2]].forEach(([k,n,x])=>{const i=P.length;P.push({i,k,n,d:'',s:'c',g:0,kid:-1,sis:1,p:V(x,-.02,.1),w:1,par:[ID.mae],kids:[]});P[ID.mae].kids.push(i);ID[k]=i;DB.r[k]='Irmã do Renato.'});
// irmãos do Wasington, contados pela família
[['euripedes','Eurípedes',-.50,.98,.10],['wellington','Wellington',.50,.90,-.08],['euricles','Euricles',-.44,.70,-.12]].forEach(([k,n,x,y,z])=>{const i=P.length,pr=[ID.perf,ID.olga];P.push({i,k,n,d:'',s:'c',g:2,kid:-1,sis:1,rel:'Tio-avô do Renato',p:V(x,y,z),w:1,par:pr,kids:[]});pr.forEach(b=>P[b].kids.push(i));ID[k]=i;DB.r[k]='Irmão de Wasington e filho de Péricles Ramos Filho e Olga'+(k==='euricles'?', conhecido na família como tio Liquim':'')+'. Já morreu. Quem contou foi a família; a certidão dele ainda não foi vista.'});
// irmãos do trisavô Péricles: revista de genealogia de 1954 (nomes) e FamilySearch (datas e casamentos)
[['judi','Judi Ramos','n. 1899',1,'Nasceu em Anápolis em 18 de agosto de 1899 e morreu na mesma cidade.'],
 ['francisca','Francisca Ramos','n. 1901',1,'Nasceu em Anápolis em 12 de agosto de 1901. Foi casada com José Borges de Almeida.'],
 ['araci','Araci Ramos','n. 1903',1,'Nasceu em Anápolis em 9 de junho de 1903. Foi casada com Joaquim Crispim de Sousa Sobrinho, que morreu em 1961. O FamilySearch dá dez filhos ao casal, e um deles se chamava Floro, como o avô.'],
 ['nelson','Nelson Ramos','1905–1973',0,'Nasceu em Anápolis em 27 de julho de 1905, morreu em Goiânia em 24 de junho de 1973 e foi sepultado em Anápolis. Foi casado com Idalides Rodrigues da Cunha. Uma das filhas se chamava Isaura, como a avó. Provavelmente era marceneiro: um Nelson Ramos com essa profissão, morador de Anápolis, está na lista de jurados publicada em dezembro de 1942 no jornal O Anápolis.'],
 ['alarico','Alarico Ramos','n. 1907',0,'Nasceu em Anápolis em 28 de julho de 1907. Ainda não achei casamento nem filhos. Provavelmente era marceneiro: um Alarico Ramos com essa profissão, morador de Anápolis, está na lista de jurados publicada em dezembro de 1942 no jornal O Anápolis.'],
 ['lourival','Lourival Ramos','n. 1909',0,'Nasceu em Anápolis em 27 de abril de 1909. Foi casado com Miguelina de Godói. Provavelmente era comerciário: um Lourival Ramos com essa profissão, morador de Anápolis, está na lista de jurados publicada em dezembro de 1942 no jornal O Anápolis.'],
 ['gentil','Gentil Ramos','n. 1911',0,'O caçula. Nasceu em Anápolis em 8 de dezembro de 1911 e morreu em Araguari, em Minas Gerais. Foi casado com Maria Gabriela de Lima.']
].forEach(([k,n,d,fem,t],j)=>{const i=P.length,pr=[ID.floro,ID.isaura],b=+d.match(/\d{4}/)[0],w=(-62+j*31)*Math.PI/180,q=P[ID.per].p;P.push({i,k,n,d,s:'l',g:4,kid:-1,sis:1,fem,rel:(fem?'Tia':'Tio')+'-trisav'+(fem?'ó':'ô')+' do Renato',v:[b,0,+(d.split('–')[1]||b+65),d.includes('–')?0:1],p:V(q.x+Math.cos(w)*.6,(2000-b)/62,q.z+Math.sin(w)*.6),w:1,par:pr,kids:[]});pr.forEach(x=>P[x].kids.push(i));ID[k]=i;DB.r[k]=t+' O nome está na lista de filhos de Floro e Isaura de uma revista de genealogia de 1954; as datas'+(k==='alarico'||k==='judi'?' vêm':' e o casamento vêm')+' só do FamilySearch, sem documento anexado.'});
// irmãos da Olga: edital de 1946 no jornal O Anápolis (Sebastião) e FamilySearch
[['sebastiao','Sebastião de Souza Pires','1920–1991','l',0,[1920,0,1991,0],[.30,.02,.16],'Irmão de Olga. Nasceu no município de Ipameri, em Goiás, em 28 de março de 1920. Era comerciário quando se casou com Benedita Garcia, em maio de 1946: o edital saiu no jornal O Anápolis. Morreu em Anápolis em 26 de março de 1991, segundo a certidão de óbito que está no FamilySearch.'],
 ['natal','Natal de Souza Pires','m. 2002','',0,[1924,1,2002,0],[.12,-.06,.32],'Irmão de Olga. Nasceu em Pires do Rio, em Goiás, e morreu em Anápolis em 2002. Vem só do FamilySearch, sem documento anexado.'],
 ['geralda','Geralda de Souza Pires','','',1,[1927,1,1992,1],[.34,-.10,-.12],'Irmã de Olga, conhecida como Nenzica. A família lembra dela: Euricles, filho de Olga, falava sempre da "tia Nenzica". O nome completo e o nascimento em Pires do Rio, em Goiás, vêm só do FamilySearch, sem documento anexado. A família confirma que ela já morreu, mas ainda não se sabe a data.']
].forEach(([k,n,d,s,fem,v,o,t])=>{const i=P.length,pr=[ID.jdp,ID.msn];P.push({i,k,n,d,s,g:3,kid:-1,sis:1,fem,rel:(fem?'Tia-bisavó':'Tio-bisavô')+' do Renato',v,p:P[ID.olga].p.clone().add(V(...o)),w:1,par:pr,kids:[]});pr.forEach(b=>P[b].kids.push(i));ID[k]=i;DB.r[k]=t});
// prováveis irmãos da Anália: índice de óbitos do FamilySearch (mãe Maria Lina de Matos) e memória da família
[['emeterio','Emetério José de Matos','1922–2006',[1922,0,2006,0],[-.26,.07,.10],'Provável irmão de Anália. Nasceu em 8 de dezembro de 1922 e morreu em Anápolis em 19 de abril de 2006. Um índice de óbitos do FamilySearch dá Maria Lina Matos como mãe, e o sobrenome José de Matos é o mesmo de Tertuliano. A família lembra dele, mas o parentesco exato ainda não está provado: o índice não traz o nome do pai nem a imagem da certidão.'],
 ['apolonio','Apolônio José de Matos','1929–2008',[1929,0,2008,0],[-.16,-.05,-.18],'Provável irmão de Anália, conhecido na família como tio Didi. Nasceu em 4 de fevereiro de 1929 e morreu em 3 de dezembro de 2008, com o óbito registrado em Ipirá, na Bahia. Um índice de óbitos do FamilySearch dá Maria Lina de Matos como mãe, e o sobrenome José de Matos é o mesmo de Tertuliano. O parentesco exato ainda não está provado: o índice não traz o nome do pai nem a imagem da certidão.']
].forEach(([k,n,d,v,o,t])=>{const i=P.length,pr=[ID.tertul,ID.mlina];P.push({i,k,n,d,s:'c',g:3,kid:-1,sis:1,rel:'Provável tio-bisavô do Renato',v,p:P[ID.analia].p.clone().add(V(...o)),w:1,par:pr,kids:[]});pr.forEach(b=>P[b].kids.push(i));ID[k]=i;DB.r[k]=t});
// irmãos do pentavô Inácio, filhos da Ana das Dores: FamilySearch, sem documento. Gomes, o fundador, aparece também em livro, jornal e estudo
[['antonia','Antônia de Sousa Ramos','1828–c. 1928','',1,[1828,0,1928,1],'Nasceu em Meia Ponte, hoje Pirenópolis, em 26 de março de 1828. Teria morrido em Anápolis por volta de 1928, o que lhe daria cem anos. Não há marido nem filhos registrados. Vem só do FamilySearch, sem documento anexado.'],
 ['mariaram','Maria de Sousa Ramos','m. 1829','',1,[1829,1,1829,0],'Morreu em Meia Ponte, hoje Pirenópolis, em 22 de março de 1829. Como os pais se casaram em 1827, deve ter morrido ainda bebê. Vem só do FamilySearch, sem documento anexado.'],
 ['mdores','Maria das Dores Ramos','n. 1835','',1,[1835,0,1900,1],'Nasceu em Meia Ponte, hoje Pirenópolis, em 13 de setembro de 1835, e morreu em Bonfim, hoje Silvânia. Foi casada com Francisco Gomes Pereira da Silva. O FamilySearch lista cinco filhos, entre eles um padre, o Padre Gomes, e Mecia, que se casou com o tio Gomes, o fundador de Anápolis. Vem só do FamilySearch, sem documento anexado.'],
 ['gomesf','Gomes de Sousa Ramos','1837–1889','l',0,[1837,0,1889,0],'É tido como o fundador de Anápolis: em 1871, construiu a capela de Santana que a mãe tinha prometido, e a cidade cresceu em volta dela. Nasceu em 17 de setembro de 1837 e morreu em Anápolis em 22 de setembro de 1889. Sobre o lugar do nascimento as fontes não concordam: o FamilySearch diz Jaraguá, e outras dizem Arraias, hoje no Tocantins. O FamilySearch lista sete filhos dele com Mecia Gomes Pereira da Silva, que era também sobrinha dele.'],
 ['belisaria','Belisária Gomes de Sousa','1840–1924','',1,[1840,0,1924,0],'Nasceu em 1840 e morreu em 11 de julho de 1924. Casou em 20 de abril de 1856 com o capitão Sebastião Soares de Camargo Britto. O FamilySearch lista nove filhos. Vem só do FamilySearch, sem documento anexado.'],
 ['anarosa','Ana Rosa Gomes de Sousa','','',1,[1842,1,1907,1],'Nasceu em Jaraguá. Foi casada com Teodoro Gomes Pereira da Silva, que aparece também como marido da irmã Virgínia. O FamilySearch lista três filhos, a mais velha de 1860. Vem só do FamilySearch, sem documento anexado.'],
 ['anavit','Ana Vitória de Sousa Ramos','','',1,[1844,1,1909,1],'Foi casada com Alexandre de Paula Albernaz. O FamilySearch lista quatro filhos: Alexandre, Benedito, Francisco e Joaquim. Não há datas registradas. Vem só do FamilySearch, sem documento anexado.'],
 ['josefa','Josefa Gomes de Sousa','1846–1919','',1,[1846,0,1919,0],'Nasceu em Jaraguá em 11 de maio de 1846 e morreu em Anápolis em 22 de junho de 1919. Casou em 1866 com Domingos Borges de Almeida, que morreu dois anos depois, e mais tarde com João Vaz da Costa. Teve um filho do primeiro casamento, Benedito Borges de Almeida. Vem só do FamilySearch, sem documento anexado.'],
 ['elisiario','Elisiário Gomes de Sousa','','',0,[1848,1,1913,1],'Foi casado com Luiza Antônia da Silva. O FamilySearch lista sete filhos, o mais velho de 1874. Não há datas dele registradas. Vem só do FamilySearch, sem documento anexado.'],
 ['jjoaquim','José Joaquim Ramos','n. 1851','',0,[1851,0,1916,1],'Nasceu em Jaraguá em 14 de janeiro de 1851. Foi casado com Ana Joaquina de Araújo Siqueira. O FamilySearch lista quatro filhos, e três deles usavam o sobrenome Sant’Ana Ramos, o mesmo de Floro. Vem só do FamilySearch, sem documento anexado.'],
 ['virginia','Virgínia Gomes de Sousa','n. 1856','',1,[1856,0,1921,1],'Nasceu em Jaraguá em 14 de janeiro de 1856. Foi casada com Teodoro Gomes Pereira da Silva, que morreu em 1889 e aparece também como marido da irmã Ana Rosa. O FamilySearch lista sete filhos. Vem só do FamilySearch, sem documento anexado.']
].forEach(([k,n,d,s,fem,v,t],j)=>{const i=P.length,pr=[ID.gomes,ID.anad],w=(20+j*131)*Math.PI/180,q=P[ID.inacio].p;P.push({i,k,n,d,s,g:6,kid:-1,sis:1,fem,rel:(fem?'Tia':'Tio')+'-pentav'+(fem?'ó':'ô')+' do Renato',v,p:V(q.x+Math.cos(w)*.62,(2000-v[0])/62,q.z+Math.sin(w)*.62),w:1,par:pr,kids:[]});pr.forEach(b=>P[b].kids.push(i));ID[k]=i;DB.r[k]=t});
const irm=i=>P[i].par.length?P.filter(b=>b.i!==i&&b.par.length===P[i].par.length&&b.par.every((x,j)=>x===P[i].par[j])).map(b=>b.i):[];
const HERO=['tib','art','anad','zeca','suz','gbet','ml2','cor','tapu','mrt','was','floro','isaura','glem'],hero=new Set(HERO.map(k=>ID[k]));P.forEach(a=>a.sh=a.n);[['tib','Cacique Tibiriçá'],['art','Raposo Tavares'],['anad','Ana das Dores'],['zeca','Zeca Batista'],['ml2','Martim Leme'],['tapu','Mulher tapuia'],['mrt','Martim Tenório'],['floro','Floro Ramos'],['isaura','Isaura Batista']].forEach(([k,t])=>P[ID[k]].sh=t);
/* fotos: rosto-<id>.jpg é o recorte; a segunda coluna é a foto inteira, com a legenda */
const GRP=['familia-zeca-batista','O coronel Zeca Batista e a família, por volta de 1900. Sentados, da esquerda para a direita: Isaura, dona Chiquinha (Francisca) e o coronel.'],ANA=['ana-das-dores-e-gomes','Ana das Dores com o neto Manuel Joaquim Ramos, ainda menino, e o filho Gomes de Sousa Ramos, o fundador de Anápolis. Um livro de genealogia supõe que o retrato seja de 1870 ou pouco mais.'],FT={anad:ANA,gomesf:ANA,was:['wasington-ramos','Wasington Ramos'],euricles:['euricles-ramos-1964','Euricles (tio Liquim), em 25 de março de 1964. Identificação feita pela família.'],euripedes:['euripedes-ramos','Provável retrato de Eurípedes, identificado pela família.'],msn:['maria-de-souza-novaes','Maria de Souza Novaes. Retrato guardado no FamilySearch.'],perf:['pericles-filho-recife-1942','Péricles Ramos Filho em Recife. Na foto está escrito: “Tirada em 26/12/942, Recife - Pernambuco”.'],per:['pericles-ramos','Péricles Ramos'],isaura:GRP,fran:GRP,zeca:GRP},face=k=>`fotos/rosto-${k}.jpg`;Object.keys(FT).forEach(k=>{new Image().src=face(k)});
const line=i=>{const o=[i];if(P[i].sis)return o;while(P[i].kid>=0)o.push(i=P[i].kid);return o.reverse()};
/* casais: pai e mãe de alguém da árvore */
const CP=[],mate=P.map(()=>[]);{const seen=new Set();P.forEach(a=>{if(a.par.length!==2)return;const[f,m]=a.par,k=f+'-'+m;if(seen.has(k))return;seen.add(k);CP.push([f,m]);mate[f].push([m,'Esposa']);mate[m].push([f,'Marido'])})}
const couplesOf=set=>CP.map(([f,m])=>set.has(f)||set.has(m));
/* linha do tempo e modo de ver: 3d, arvore ou mapa */
let modo='3d',PL=null,AR=null,MP=null,LQ=null;const TP=tempo({el:$('tempo'),DB,P,calm,inicio:()=>modo==='arvore'?Math.min(...[...AR.nos().values()].map(o=>TP.vida[o.i][0]))-6:1450,muda:()=>{lite(sel);nota();if(intro<1){intro=1;dirty=1}}}),st3=i=>TP.st(i);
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
const E=[];P.forEach(a=>a.par.forEach(b=>E.push([a.i,b,P[b].kid===a.i||(!!a.sis&&b===a.par[0])])));
/* uma só direção por estrela, a média do ramo que chega com os que saem: a linha nunca faz quina */
const TG=P.map(a=>{if(a.sis)return P[a.par[0]].p.clone().sub(a.p).normalize().add(V(0,.55,0)).normalize();const o=V();a.par.forEach(b=>{if(P[b].kid===a.i)o.addScaledVector(P[b].p.clone().sub(a.p).normalize(),Math.sqrt(P[b].w))});if(o.lengthSq())o.normalize();if(a.kid>=0)o.add(a.p.clone().sub(P[a.kid].p).normalize());return o.lengthSq()?o.normalize():V(0,1,0)}),dirOf=i=>TG[i].clone();
/* cada ligação é um fio contínuo: a curva é calculada na placa de vídeo, ponto a ponto, com a direção exata em cada um */
const ne=E.length,DIV=44,fita=(N)=>{const g=new THREE.InstancedBufferGeometry(),p=[],ix=[];for(let i=0;i<=N;i++){p.push(i/N,-1,0,i/N,1,0);if(i<N){const k=i*2;ix.push(k,k+2,k+1,k+1,k+2,k+3)}}g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);return g};
const onE=new Float32Array(ne).fill(1),thick=w=>.95+Math.pow(w/660,.5)*1.05,lg=fita(DIV),lg2=fita(14);
const aOn=new THREE.InstancedBufferAttribute(onE,1),aHot=new THREE.InstancedBufferAttribute(new Float32Array(ne),1);
const EQ=[0,1,2,3].map(()=>new Float32Array(ne*3)),edgeOf=new Map();
{const X=new Float32Array(ne*4),cE=new Float32Array(ne);
  E.forEach(([a,b,main],e)=>{edgeOf.set(a+'-'+b,e);const p=P[a].p,q=P[b].p,L=p.distanceTo(q)*.34;[p,p.clone().addScaledVector(dirOf(a),L),q.clone().addScaledVector(dirOf(b),-L),q].forEach((v,k)=>EQ[k].set([v.x,v.y,v.z],e*3));const wb=main?thick(P[b].w):.7;X.set([main?Math.min(thick(P[a].w),wb*1.35):.7,wb,P[a].g,P[a].g+1],e*4);cE[e]=main?1:.2});
  for(const g of[lg,lg2]){['A','C','D','B'].forEach((k,i)=>g.setAttribute(k,new THREE.InstancedBufferAttribute(EQ[i],3)));g.setAttribute('X',new THREE.InstancedBufferAttribute(X,4));g.setAttribute('e',new THREE.InstancedBufferAttribute(cE,1));g.setAttribute('on',aOn);g.setAttribute('hot',aHot);g.instanceCount=ne}}
const pulse={value:-9},dof={value:0},mov={value:calm?0:1};
const FIO={transparent:true,depthWrite:false,depthTest:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor};
const lm=flip=>new THREE.ShaderMaterial({...FIO,uniforms:{res,px,time,pulse,foc,dof,mov,flip:{value:flip}},vertexShader:FOC+`attribute vec3 A,B,C,D;attribute vec4 X;attribute float e,on,hot;uniform vec2 res;uniform float px,flip,dof;varying float y,hw,o,h,gg,f,br,fy,bl;
void main(){float t=position.x,u=1.-t;vec3 p=u*u*u*A+3.*u*u*t*C+3.*u*t*t*D+t*t*t*B,g=normalize(3.*u*u*(C-A)+6.*u*t*(D-C)+3.*t*t*(B-D));p.y*=flip;g.y*=flip;if(flip<0.)p.y-=.16;
vec4 m=modelViewMatrix*vec4(p,1.),c=projectionMatrix*m,q=projectionMatrix*modelViewMatrix*vec4(g,0.);vec2 d=(q.xy*c.w-c.xy*q.w)*res;d/=max(length(d),1e-6);
float dist=c.w/1.5765,blur=dof*(1.-smoothstep(.15,.70,hot));hw=mix(X.x,X.y,t)*(1.+hot*.38+blur*.55)*px*clamp(8./dist,.8,1.7)*.5;float ww=hw+(5.+blur*4.)*px;c.xy+=vec2(-d.y,d.x)*position.y*ww/res*2.*c.w;gl_Position=c;y=position.y*ww;
vec3 v=normalize(m.xyz),w=normalize((modelViewMatrix*vec4(g,0.)).xyz),H=normalize(vec3(.35,.75,.55)-v);float s=dot(w,H);br=pow(max(0.,1.-s*s),18.);o=on*mix(e,1.,hot);h=hot;bl=blur;gg=mix(X.z,X.w,t);fy=p.y;f=clamp(1.25-(dist-6.)*.024,.45,1.)*fz(c.w,hot);}`,
fragmentShader:`varying float y,hw,o,h,gg,f,br,fy,bl;uniform float pulse,flip,px,time,dof,mov;void main(){float r=abs(y),w=max(hw,.55*px),soft=(.6+bl*2.8)*px,a=smoothstep(w+soft,w-soft,r)*min(1.,hw/(.55*px))*(1.-bl*.45),x=min(r/w,1.),halo=exp(-r/((1.7+bl*2.2)*px))*mix(.13,.08,bl);
vec3 c=mix(vec3(.98,.70,.30),vec3(.86,.70,.44),smoothstep(3.,14.,gg));c=mix(c,vec3(1.,.80,.42),h);c*=(1.-.35*x*x)*mix(.60,1.,h);c+=vec3(.78,.66,.46)*br*(1.-x*x)*(1.-bl*.7);float pu=exp(-pow((gg-pulse)*1.6,2.))*h;
float fp=fract(gg*.42+time*.38),flw=exp(-pow((fp-.5)*6.5,2.))*smoothstep(.55,.95,h)*dof*mov*step(pulse,-2.);
c+=vec3(.5,.45,.35)*pu+vec3(.62,.52,.34)*flw;
float k=o*f*(.80+.20*h);if(flip<0.)k*=.20*exp(fy*.42);gl_FragColor=vec4((c*a+c*halo*(.6+.4*h+pu*4.+flw*3.))*k,a*k);}`});
const L1=new THREE.Mesh(lg,lm(1)),L2=new THREE.Mesh(lg2,lm(-1));L1.frustumCulled=L2.frustumCulled=false;sc.add(L2,L1);
/* fio dos casais: vermelho, em curva leve, com um brilho que corre de um ao outro */
const hn=CP.length,hg=fita(28);
const hOn=new Float32Array(hn),hHot=new Float32Array(hn);{const a=new Float32Array(hn*3),b=new Float32Array(hn*3),g=new Float32Array(hn*3);
  CP.forEach(([f,m],c)=>{a.set(P[f].p.toArray(),c*3);b.set(P[m].p.toArray(),c*3);g.set([0,Math.min(P[f].g,P[m].g),(c*.618)%1],c*3)});
  [['A',a],['B',b],['G',g]].forEach(([k,v])=>hg.setAttribute(k,new THREE.InstancedBufferAttribute(v,3)))}
const ahOn=new THREE.InstancedBufferAttribute(hOn,1),ahHot=new THREE.InstancedBufferAttribute(hHot,1);hg.setAttribute('on',ahOn);hg.setAttribute('hot',ahHot);hg.instanceCount=hn;
const H1=new THREE.Mesh(hg,new THREE.ShaderMaterial({...FIO,uniforms:{res,px,time,pulse,foc},vertexShader:FOC+`attribute vec3 A,B,G;attribute float on,hot;uniform vec2 res;uniform float px,pulse;varying float y,hw,o,h,t,ph;
void main(){t=position.x;float L=distance(A,B)*.55;vec3 p=mix(A,B,t),g=B-A;p.y-=L*t*(1.-t);g.y-=L*(1.-2.*t);vec4 c=projectionMatrix*modelViewMatrix*vec4(p,1.),q=projectionMatrix*modelViewMatrix*vec4(g,0.);vec2 d=(q.xy*c.w-c.xy*q.w)*res;d/=max(length(d),1e-6);
float pu=exp(-pow((G.y-pulse)*1.3,2.))*hot,dist=c.w/1.5765;hw=(1.15+hot*.7+pu*.6)*px*clamp(8./dist,.8,1.7)*.5;float ww=hw+7.*px;c.xy+=vec2(-d.y,d.x)*position.y*ww/res*2.*c.w;gl_Position=c;y=position.y*ww;h=hot;ph=G.z;o=on*(mix(clamp(1.2-dist*.062,.20,.78),1.,hot))*fz(c.w,hot);}`,
fragmentShader:`uniform float time,px;varying float y,hw,o,h,t,ph;void main(){float r=abs(y),w=max(hw,.55*px),a=smoothstep(w+.6*px,w-.6*px,r)*min(1.,hw/(.55*px)),x=fract(time*.16+ph)*1.5-.25,g=exp(-pow((t-x)*11.,2.)),q=exp(-pow((t-x)*3.2,2.)),l=exp(-r/(2.2*px))*(.22+q*.25+h*.08);
vec3 c=vec3(1.,.16,.24)*(1.+q*.25)+vec3(.2,.62,.58)*g;gl_FragColor=vec4((c*a+c*l)*o,a*o);}`}));H1.frustumCulled=false;sc.add(H1);
/* pessoas */
const n=P.length,sp=new Float32Array(n*3),sz=new Float32Array(n),sc3=new Float32Array(n*3),sh=new Float32Array(n),sOn=new Float32Array(n).fill(1),sHot=new Float32Array(n);
const COL={c:[1,.72,.34],l:[1,.95,.86],'':[.58,.70,1]};
P.forEach(a=>{sp.set([a.p.x,a.p.y,a.p.z],a.i*3);sz[a.i]=hero.has(a.i)?1.9:DB.r[a.k]?1.35:a.g<5?1.3:.82;sc3.set(COL[a.s]||COL[''],a.i*3);sh[a.i]=(a.i*7.13)%6.28});
const pg=new THREE.BufferGeometry();[['position',sp,3],['z',sz,1],['col',sc3,3],['ph',sh,1]].forEach(([k,a,s])=>pg.setAttribute(k,new THREE.BufferAttribute(a,s)));const bOn=new THREE.BufferAttribute(sOn,1),bHot=new THREE.BufferAttribute(sHot,1);pg.setAttribute('on',bOn);pg.setAttribute('hot',bHot);
const pm=flip=>new THREE.ShaderMaterial({...ADD,uniforms:{px,time,foc,dof,mov,flip:{value:flip}},vertexShader:FOC+`attribute float z,ph,on,hot;attribute vec3 col;uniform float px,time,flip,dof,mov;varying vec3 c;varying float o,s,h,fy,bl;void main(){vec3 p=position;p.y*=flip;if(flip<0.)p.y-=.16;vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;float d=-m.z/1.5765,blur=dof*(1.-smoothstep(.15,.70,hot));float k=z*(1.+hot*.45)*(1.+.06*sin(time*1.9+ph)*smoothstep(.65,1.,hot)*mov);s=k;gl_PointSize=min(150.,(k*clamp(130./d,9.,58.)*(1.+blur*.95)+4.))*px;c=mix(col,vec3(1.,.84,.52),hot*.6);o=on*(.86+.14*sin(time*1.3+ph))*clamp(1.35-(d-6.)*.028,.45,1.)*fz(-m.z,hot);h=hot;fy=p.y;bl=blur;}`,
fragmentShader:`varying vec3 c;varying float o,s,h,fy,bl;uniform float flip;void main(){vec2 q=(gl_PointCoord-.5)*2.;float d=length(q);if(d>1.)discard;float core=smoothstep(.17+bl*.38,.05,d)*(1.-bl*.78),halo=pow(1.-d,mix(3.4,1.5,bl))*mix(.50,.28,bl),bok=smoothstep(1.,.58,d)*(.22+.14*smoothstep(.35,.85,d))*bl,sk=smoothstep(1.2,1.9,s);float ray=(exp(-abs(q.x)*34.)*pow(max(0.,1.-abs(q.y)),3.)+exp(-abs(q.y)*34.)*pow(max(0.,1.-abs(q.x)),3.))*.5*sk*(1.-bl);float k=flip<0.?.22*exp(fy*.42):1.;gl_FragColor=vec4((c*(halo+ray+bok)+mix(c,vec3(1.),.72)*core*1.15)*o*k,1.);}`});
const S1=new THREE.Points(pg,pm(1)),S2=new THREE.Points(pg,pm(-1));S1.frustumCulled=S2.frustumCulled=false;sc.add(S2,S1);
/* estrelas viajando do solo até a copa pelos galhos reais */
const N_AMB=7,TAIL=14,N_TOT=N_AMB+1,NV=N_TOT*TAIL;
const mkPath=i=>{const L=line(i);if(L.length<2)return null;const es=[],cum=[0];let len=0;
  for(let k=0;k<L.length-1;k++){const e=edgeOf.get(L[k]+'-'+L[k+1]);if(e==null)return null;es.push(e);len+=P[L[k]].p.distanceTo(P[L[k+1]].p);cum.push(len)}
  return{es,cum,len,L}};
const PATHS=(()=>{const seen=new Set(),ps=[];P.forEach(a=>{if(!a.sis&&(a.par.length===0&&a.g>=5||hero.has(a.i)&&a.g>=4)&&!seen.has(a.i)){seen.add(a.i);const q=mkPath(a.i);if(q&&q.len>1.5)ps.push(q)}});
  let rs=17;const R=()=>(rs=(rs*16807)%2147483647)/2147483647;
  for(let i=ps.length-1;i>0;i--){const j=(R()*(i+1))|0,tmp=ps[i];ps[i]=ps[j];ps[j]=tmp}
  return ps})();
const bezAt=(e,t,out,o)=>{const u=1-t,u2=u*u,t2=t*t,c0=u2*u,c1=3*u2*t,c2=3*u*t2,c3=t2*t,i=e*3,A=EQ[0],C=EQ[1],D=EQ[2],B=EQ[3];
  out[o]=c0*A[i]+c1*C[i]+c2*D[i]+c3*B[i];out[o+1]=c0*A[i+1]+c1*C[i+1]+c2*D[i+1]+c3*B[i+1];out[o+2]=c0*A[i+2]+c1*C[i+2]+c2*D[i+2]+c3*B[i+2]};
const samplePath=(pa,dist,out,o)=>{let s=0;const m=pa.es.length;while(s<m-1&&pa.cum[s+1]<dist)s++;
  const d0=pa.cum[s],d1=pa.cum[s+1],t=cl((dist-d0)/Math.max(1e-4,d1-d0),0,1);bezAt(pa.es[s],t,out,o);
  return st3(pa.L[s])&&st3(pa.L[s+1])?1:0};
const wPos=new Float32Array(NV*3),wA=new Float32Array(NV),wS=new Float32Array(NV),wH=new Float32Array(NV);
const bWPos=new THREE.BufferAttribute(wPos,3),bWA=new THREE.BufferAttribute(wA,1),bWS=new THREE.BufferAttribute(wS,1),bWH=new THREE.BufferAttribute(wH,1);
const wg=new THREE.BufferGeometry();wg.setAttribute('position',bWPos);wg.setAttribute('a',bWA);wg.setAttribute('s',bWS);wg.setAttribute('h',bWH);
const W1=new THREE.Points(wg,new THREE.ShaderMaterial({...ADD,uniforms:{px,foc},vertexShader:FOC+`attribute float a,s,h;uniform float px;varying float vA,vH;
void main(){vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;float d=max(.5,-m.z/1.5765);gl_PointSize=min(140.,s*clamp(120./d,7.,44.))*px;vA=a*fz(-m.z,1.);vH=h;}`,
fragmentShader:`varying float vA,vH;void main(){if(vA<.004)discard;vec2 q=(gl_PointCoord-.5)*2.;float d=length(q);if(d>1.)discard;
vec3 c;float g;if(vH>.5){float core=smoothstep(.24,.04,d),halo=pow(1.-d,2.6)*.65,ray=(exp(-abs(q.x)*24.)*pow(max(0.,1.-abs(q.y)),2.6)+exp(-abs(q.y)*24.)*pow(max(0.,1.-abs(q.x)),2.6))*.75;c=mix(vec3(1.,.82,.45),vec3(1.,.98,.92),core);g=halo+ray+core*1.15;}else{c=vec3(1.,.80,.42);g=pow(1.-d,2.2)*.72+smoothstep(.45,.05,d)*.45;}
gl_FragColor=vec4(c*g*vA,1.);}`}));W1.frustumCulled=false;W1.visible=!calm;sc.add(W1);
const WISPS=PATHS.length?Array.from({length:N_AMB},(_,i)=>{const pa=PATHS[i%PATHS.length],rest=2+((i*1.37)%2);return{pi:i%PATHS.length,u:(pa.len+rest)*(i/N_AMB),spd:1.15+(i%3)*.17,rest}}):[];
let wPick=N_AMB,focId=-1,focPath=null,focU=0;
const drawWisp=(slot,pa,u,base)=>{const off=slot*TAIL;for(let k=0;k<TAIL;k++){const idx=off+k,d=u-k*.085;
  if(!pa||base<.005||d<=0||d>=pa.len){wA[idx]=0;continue}
  const vis=samplePath(pa,d,wPos,idx*3);if(!vis){wA[idx]=0;continue}
  const fIn=cl(d/.85),fOut=cl((pa.len-d)/1.1),tl=k===0?1:Math.pow(1-k/TAIL,1.85)*.72;
  wA[idx]=base*fIn*fOut*tl;wS[idx]=k===0?2.45:mix(1.3,.42,k/(TAIL-1));wH[idx]=k===0?1:0}};
const stepWisp=dt=>{if(calm||!PATHS.length)return;
  const baseAmb=cl((intro-.75)*4)*(1-dof.value)*(trip?0:1);
  for(let i=0;i<N_AMB;i++){const w=WISPS[i],pa=PATHS[w.pi];w.u+=dt*w.spd;if(w.u>pa.len+w.rest){w.u=0;w.pi=wPick++%PATHS.length}drawWisp(i,PATHS[w.pi],w.u,baseAmb)}
  if(sel!==focId){focId=sel;const t=sel>=0?P[sel].sis?P[sel].par[0]:sel:-1;focPath=t>=0&&P[t].g>=1?mkPath(t):null;focU=0}
  const baseFoc=focPath&&!trip?dof.value*.82:0;
  if(focPath&&dof.value>.02&&!trip)focU=(focU+dt*Math.max(1.1,focPath.len/4.2))%(focPath.len+2.2);
  drawWisp(N_AMB,focPath,focU,baseFoc);
  bWPos.needsUpdate=bWA.needsUpdate=bWS.needsUpdate=bWH.needsUpdate=true};
/* anéis dos séculos */
const YR=[1900,1800,1700,1600,1500,1400,1300],ring=[];YR.forEach(y=>{const h=(2000-y)*DB.k,r=5.1,q=[];for(let i=0;i<=160;i++){const a=i/160*6.2832;q.push(Math.cos(a)*r,h,Math.sin(a)*r)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(q,3));const m=new THREE.LineBasicMaterial({color:'#8fa6cf',transparent:true,opacity:.13,depthWrite:false});sc.add(new THREE.Line(g,m));const l=el('span',y,'yr');$('labs').append(l);ring.push({h,r,l,m})});
/* anel do ano escolhido */
const anoR=(()=>{const q=[];for(let i=0;i<=160;i++){const a=i/160*6.2832;q.push(Math.cos(a)*5.1,0,Math.sin(a)*5.1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(q,3));const l=new THREE.Line(g,new THREE.LineBasicMaterial({color:'#ffc872',transparent:true,opacity:.7,depthWrite:false}));l.visible=false;sc.add(l);return l})();
/* câmera: um mapa que também gira. tg é o ponto no centro da tela, D a distância até ele */
let sel=-1,trip=null,dirty=0,fl=null,auto=!calm,lz=0,wx=0,wy=0,spin=0,moved=false,driftT=0,parEnv=0;const tg=V(0,5.35,0),vel=[0,0],off=[0,0];let az=.5,po=1.58,D=40;
const HOME=()=>{const a=innerWidth/innerHeight;return{t:V(0,5.35,0),D:Math.max(7.1/TAN,5/(TAN*a)),po:1.58}},DMIN=1.9;
const camAng=()=>[az+Math.sin(driftT*.38)*.065*parEnv,cl(po+Math.sin(driftT*.27+1.1)*.022*parEnv,.9,1.8)];
const bakePar=()=>{if(parEnv>.001){const[a,p]=camAng();az=a;po=p;parEnv=0}};
const pose=()=>{const[a,p]=camAng();cam.position.set(tg.x+D*Math.sin(p)*Math.sin(a),tg.y+D*Math.cos(p),tg.z+D*Math.sin(p)*Math.cos(a));cam.lookAt(tg);cam.updateMatrixWorld()};
const wantOff=()=>{const up=$('sheet').classList.contains('up')&&!trip;return up?wide()?[200,0]:[0,$('sheet').offsetHeight/2-(innerHeight>innerWidth?60:20)]:[0,0]};
const shift=()=>{const w=innerWidth,h=innerHeight;if(Math.abs(off[0])+Math.abs(off[1])>.3)cam.setViewOffset(w,h,off[0],off[1],w,h);else cam.clearViewOffset()};
const turn=(a,b)=>{let d=(b-a)%(2*Math.PI);if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;return d};
const go=(t,d,z,p=1.58,ms=1300)=>{bakePar();auto=false;lz=0;vel[0]=vel[1]=0;const b={t:t.clone(),D:d,az:az+turn(az,z),po:p};if(calm){tg.copy(b.t);D=d;az=z;po=p;return}fl={a:{t:tg.clone(),D,az,po},b,t:performance.now(),ms}};
const fromCam=t=>{const v=cam.position.clone().sub(t);D=v.length();po=Math.acos(cl(v.y/D,-1,1));az=Math.atan2(v.x,v.z);tg.copy(t)};
/* parentes da pessoa, com o papel de cada um */
const kin=i=>{const a=P[i],o=[];mate[i].forEach(([m,t])=>o.push([m,t.toLowerCase()]));a.par.forEach(x=>o.push([x,a.par.length===2?a.par.indexOf(x)?'mãe':'pai':x===ID.mae?'mãe':x===ID.was?'pai':'']));a.kids.forEach(x=>{if(x!==i)o.push([x,x===ID.renato?'filho':mate[x].length?mate[x][0][1]==='Esposa'?'filho':'filha':P[x].rel?P[x].fem?'filha':'filho':x===ID.mae||P[x].sis?'filha':'']) });irm(i).forEach(x=>o.push([x,P[x].rel&&!P[x].fem||x===ID.renato||x===ID.was||x===ID.per||x===ID.inacio?'irmão':'irmã']));return o};
/* enquadra a pessoa com pais, par e filhos, girando só o necessário para ninguém ficar em cima de ninguém */
const frameOf=i=>{const all=[i,...kin(i).map(x=>x[0])].map(x=>P[x].p);let best=-1e9,ba=az;for(let k=-18;k<18;k++){const z=az+k/18*Math.PI,c=Math.cos(z),s=Math.sin(z);let q=-Math.abs(k)*.022;for(let a=0;a<all.length;a++)for(let b=a+1;b<all.length;b++)q+=Math.min(.55,Math.hypot((all[a].x-all[b].x)*c-(all[a].z-all[b].z)*s,(all[a].y-all[b].y)*1.6));if(q>best){best=q;ba=z}}
  const bx=new THREE.Box3().setFromPoints(all),m=bx.getCenter(V()).lerp(P[i].p,.35),c=Math.cos(ba),s=Math.sin(ba);let ex=.2,ey=.2;all.forEach(p=>{ex=Math.max(ex,Math.abs((p.x-m.x)*c-(p.z-m.z)*s));ey=Math.max(ey,Math.abs(p.y-m.y))});
  const w=innerWidth-(wide()?400:0),h=innerHeight-(wide()?0:$('sheet').offsetHeight+(innerHeight>innerWidth?74:0));return{t:m,az:ba,D:cl(Math.max(ey/TAN*innerHeight/(h*.62),ex/TAN*innerHeight/(w*(wide()?.62:.50))),3.4,20)}};
const lite=(i,fullLine=false)=>{const ln=new Set(i<0?[]:line(i));
  if(i<0){goal={n:P.map(()=>1),h:P.map(()=>0),e:E.map(()=>1),k:E.map(()=>0),c:CP.map(()=>0)}}
  else if(fullLine){goal={n:P.map(a=>ln.has(a.i)?1:.08),h:P.map(a=>ln.has(a.i)?1:0),e:E.map(([a,b])=>ln.has(a)&&ln.has(b)&&P[b].kid===a?1:.06),k:E.map(([a,b])=>ln.has(a)&&ln.has(b)&&P[b].kid===a?1:0),c:CP.map(([f,m])=>ln.has(f)||ln.has(m)?1:0)}}
  else{const parS=new Set(P[i].par),kidS=new Set(P[i].kids),matS=new Set(mate[i].map(x=>x[0])),sibS=new Set(irm(i));
    goal={
      n:P.map(a=>a.i===i?1:parS.has(a.i)||kidS.has(a.i)||matS.has(a.i)?1:sibS.has(a.i)?.9:ln.has(a.i)?.44:.10),
      h:P.map(a=>a.i===i?1:parS.has(a.i)||kidS.has(a.i)||matS.has(a.i)?.92:sibS.has(a.i)?.72:ln.has(a.i)?.30:0),
      e:E.map(([a,b,main])=>a===i||b===i?1:sibS.has(a)&&(main||parS.has(b))?.72:ln.has(a)&&ln.has(b)&&P[b].kid===a?.34:.045),
      k:E.map(([a,b,main])=>a===i||b===i?1:sibS.has(a)&&(main||parS.has(b))?.55:ln.has(a)&&ln.has(b)&&P[b].kid===a?.25:0),
      c:CP.map(([f,m])=>f===i||m===i||parS.has(f)&&parS.has(m)?1:ln.has(f)||ln.has(m)?.32:0)}}
  {const F=[0,1,.36],T=TP.T!=null,s=P.map(a=>TP.st(a.i));goal.z=CP.map(([f,m])=>T?s[f]&&s[m]?F[s[f]===1&&s[m]===1?1:2]:0:1);if(T){goal.n=goal.n.map((v,i)=>v*F[s[i]]);goal.h=goal.h.map((v,i)=>s[i]?v:0);goal.e=goal.e.map((v,e)=>v*(s[E[e][0]]===0?0:s[E[e][0]]===1?1:.45));goal.k=goal.k.map((v,e)=>s[E[e][0]]?v:0)}}dirty=1};
let goal=null;
const REL=new Set(['antsoares','analia','tertul','mlina','isfran']),SRC={c:'Consta nas certidões da família.',l:'Aparece também em livro ou estudo de genealogia.','':'Vem de uma árvore feita por usuários do FamilySearch, ainda sem conferir em documento.'},GN=['','','Av','Bisav','Trisav','Tetrav','Pentav','Hexav'],parente=a=>a.k==='avo'?'':a.rel?a.rel:a.g<2?'':a.g<8&&(mate[a.i].length||a.g===2)?GN[a.g]+(mate[a.i].length&&mate[a.i][0][1]==='Marido'?'ó':'ô')+' do Renato':a.g+' gerações acima do Renato';
const lugares=i=>{const v=MP.vida(i);if(!v.length)return modo==='mapa'&&P[i].g>1&&P[i].k!=='avo'?[el('p','Ainda não sei o lugar desta pessoa por documento ou livro.','rel')]:[];const d=el('p',null,'rel');d.append(el('span','Lugares'));v.forEach(([t,l,q])=>{const b=el('button',`${t} em ${MP.nomeL(l)}${q?' ('+q+')':''}`);b.type='button';b.onclick=()=>{if(modo!=='mapa')troca('mapa',false);local(l)};d.append(b)});return[d]};
let pl=null;function local(l){stop();sel=-1;role=new Map();lite(-1);pl=l;const q=MP.lugar(l);$('ph').hidden=true;$('sn').textContent=l.nome;$('sm').textContent=(l.ap?'A fonte não diz a cidade':l.uf)+' · '+q.length+(q.length>1?' pessoas':' pessoa');$('st').textContent='';const r=$('sr');r.replaceChildren();const u=el('ul',null,'gente');q.forEach(([i,t])=>{const m=el('li'),b=el('button',P[i].n);b.type='button';b.append(el('small',t));b.onclick=()=>show(i);m.append(b);u.append(m)});r.append(u);$('trip').hidden=true;$('sheet').classList.add('up');$('sheet').scrollTop=0;document.body.classList.add('sel');$('sheet').style.setProperty('--x',0);document.documentElement.style.setProperty('--sb',(wide()?0:$('sheet').offsetHeight)+'px');MP.cabe([l],900,Math.max(28,Math.min(MP.v.k,120)))}
function show(i,fly=true){stop();sel=i;hov=-1;driftT=0;role=new Map(kin(i).map(([x,t],n)=>[x,{t,n}]));const a=P[i];lite(i);$('sn').textContent=a.n;{const f=FT[a.k];$('ph').hidden=!f;if(f){$('phi').src=face(a.k);$('phi').alt='Foto de '+a.n}}$('sm').textContent=[a.d,parente(a)].filter(Boolean).join(' · ');
  const pr=a.par.map(x=>P[x].n);$('st').textContent=(DB.r[a.k]||(pr.length===2?`Os pais eram ${pr[0]} e ${pr[1]}. `:pr.length?`Só um dos pais é conhecido: ${pr[0]}. `:'A árvore para aqui: os pais não são conhecidos. ')+'Ainda não achei uma história sobre esta pessoa.')+(a.g<2||a.rel||a.k==='avo'?'':' '+(REL.has(a.k)?'Falta ver a certidão.':SRC[a.s]));
  const r=$('sr');r.replaceChildren();const bl=(t,xs)=>{if(!xs.length)return;const d=el('p',null,'rel');d.append(el('span',t));xs.forEach(x=>{const b=el('button',P[x].n);b.type='button';b.onclick=()=>show(x);d.append(b)});r.append(d)};mate[i].forEach(([m,t])=>bl(t,[m]));bl('Pais',a.par);bl(a.kids.length>1?'Filhos':'Filho ou filha',a.kids);{const b=irm(i);bl(b.every(x=>P[x].sis&&!P[x].rel)?'Irmãs':'Irmãos',b)};
  if(TP.T!=null&&!TP.st(i))TP.poe(null);r.append(...lugares(i));$('trip').hidden=!!P[i].sis||a.g<3;$('ph').parentNode.hidden=false;pl=null;$('sheet').classList.add('up');$('sheet').scrollTop=0;document.body.classList.add('sel');moved=false;$('sheet').style.setProperty('--x',0);document.documentElement.style.setProperty('--sb',(wide()?0:$('sheet').offsetHeight)+'px');if(fly){if(modo==='3d'){const f=frameOf(i);go(f.t,f.D,f.az)}else cena().foco(i)}}
function close(){stop();sel=-1;pl=null;role=new Map();lite(-1);$('sheet').classList.remove('up');document.body.classList.remove('sel');document.documentElement.style.setProperty('--sb','0px')}
function home(){if(modo!=='3d'){close();cena().casa();return}close();const h=HOME();go(h.t,h.D,az,h.po,1500);if(!calm)setTimeout(()=>{if(sel<0&&!trip&&!ptr.size&&D>h.D*.9)auto=true},2500)}
/* viagem do Renato até a pessoa */
function travel(i){if(modo!=='3d')troca('3d',false);TP.poe(null);const L=line(i);sel=i;lite(i,true);$('sheet').classList.remove('up');fl=null;auto=false;lz=0;const pts=L.map(x=>P[x].p.clone());const cu=new THREE.CatmullRomCurve3(pts,false,'centripetal');trip={L,cu,t:performance.now(),step:1150,last:-1,p0:cam.position.clone(),t0:tg.clone()};document.body.classList.add('trip')}
function stop(){if(!trip)return;trip=null;fromCam(tripT);pulse.value=-9;document.body.classList.remove('trip')}
const tripT=V();function endTrip(){const i=trip.L.at(-1);stop();show(i)}
/* nomes na tela */
const lab=new Map(),free=[],MC=document.createElement('canvas').getContext('2d'),wid=new Map();const tw=(a,f,ser)=>{const k=a.i+'/'+f+ser;let w=wid.get(k);if(!w){MC.font=(ser?'500 ':'')+f+'px '+(ser?'Alegreya,Georgia,serif':'"Alegreya Sans",system-ui,sans-serif');w=MC.measureText(a.sh).width;wid.set(k,w)}return w};
const v4=V();const proj=p=>{v4.copy(p).project(cam);return v4.z>1?null:[(v4.x*.5+.5)*innerWidth,(-v4.y*.5+.5)*innerHeight]};
let boxes=[],hits=[],hov=-1,role=new Map();const SP=P.map(()=>null);
const measure=()=>{boxes=['leg','lb','ctl','foot','tempo'].map($).filter(e=>{const c=getComputedStyle(e);return c.opacity>.4&&c.visibility!=='hidden'&&c.display!=='none'}).map(e=>{const b=e.getBoundingClientRect();return[b.left-6,b.top-6,b.right+6,b.bottom+6]})};
const inView=a=>{const k=cam.position.distanceTo(a.p)/D;return k>.5&&k<2.3};
/* cada nome fica preso à sua pessoa: só muda de lado se faltar espaço, e quem já está na tela tem preferência */
function names(ms){const w=innerWidth,h=innerHeight,up=$('sheet').classList.contains('up'),pad=wide()?12:16,R=up&&wide()?w-404:w,Bm=up&&!wide()?h-$('sheet').offsetHeight:h,top=wide()||w>h?76:132,cx=R/2,cy=(top+Bm)/2,DH=HOME().D,far=D>DH*.62,c=[];
  document.body.classList.toggle('near',D<DH*.8);const pth=sel>=0?new Set(line(sel)):null;
  for(const a of P){const s=st3(a.i)?proj(a.p):null;SP[a.i]=s&&s[0]>-20&&s[0]<R+20&&s[1]>top-20&&s[1]<Bm+10?s:null}
  if(!trip)for(const a of P){const s=SP[a.i];if(!s||s[0]<pad||s[0]>R-pad||s[1]<top||s[1]>Bm-6)continue;const k=cam.position.distanceTo(a.p)/D,dc=Math.hypot(s[0]-cx,s[1]-cy),he=hero.has(a.i);let q;
    if(a.i===sel)q=-900;else if(a.i===hov)q=-1000;else if(role.has(a.i))q=-800+role.get(a.i).n;else if(k<.55||k>1.75)continue;else if(sel>=0&&!moved){if(!pth.has(a.i))continue;q=500+dc}
    else if(far){if(!he)continue;q=HERO.indexOf(a.k)*20}else q=dc+Math.max(0,k-1.15)*420+Math.max(0,.9-k)*420-(he?140:0)-(a.s==='c'?60:0);
    if(q>-800+30&&lab.has(a.i))q-=70;c.push([q,a,s])}
  c.sort((a,b)=>a[0]-b[0]);const used=boxes.slice(),keep=new Set();hits=[];const max=wide()?sel>=0&&!moved?12:15:sel>=0&&!moved?8:8;
  for(const r of ring){const rt=v4.setFromMatrixColumn(cam.matrixWorld,0).setY(0).normalize(),s=proj(V(rt.x*-r.r,r.h,rt.z*-r.r)),x=s?Math.max(pad,s[0]-48):0,on=s&&!trip&&s[1]>top&&s[1]<Bm-10&&far&&!boxes.some(b=>s[1]+14>b[1]&&s[1]-14<b[3]&&x+46>b[0]&&x-4<b[2]);r.l.style.opacity=on?.75:0;if(on){used.push([x-8,s[1]-18,x+52,s[1]+18]);r.l.style.transform=`translate(${x.toFixed(1)}px,${(s[1]-11).toFixed(1)}px)`}}
  for(const x of c)if(x[0]<=-800)used.push([x[2][0]-7,x[2][1]-7,x[2][0]+7,x[2][1]+7,x[1].i]);
  for(const[q,a,s]of c){if(keep.size>=max)break;const big=a.i===sel,ro=role.get(a.i),ser=big||hero.has(a.i),f=big?26:ser?19:16,rw=ro&&ro.t?ro.t.length*8.2+10:0,ph=FT[a.k]&&!far&&(wide()||!big)?big?68:wide()?46:32:0,W=Math.ceil(tw(a,f,ser))+rw+(ph?ph+24:18),H=ph?ph+10:Math.ceil(f*1.35)+6,g=big?17:9,old=lab.get(a.i);let bs=1e9,bb=null,bd=0;
    const lo=pad,hi=Math.max(pad,R-W-pad),xc=cl(s[0]-W/2,lo,hi);[[s[0]+g,s[1]-H/2],[s[0]-g-W,s[1]-H/2],[xc,s[1]+g],[xc,s[1]-g-H],[xc,s[1]+g+14],[xc,s[1]-g-H-14],...(ro||big?[[cl(s[0]-W+14,lo,hi),s[1]+g+H],[cl(s[0]-14,lo,hi),s[1]+g+H],...(ph?[[xc,s[1]-g-H-9],[xc,s[1]+g+9],[cl(s[0]-14,lo,hi),s[1]-g-H]]:[[xc,s[1]-g-2*H],[xc,s[1]+g+2*H],[xc,s[1]-g-3*H]])]:[])].forEach(([x,y],sd)=>{const b=[x,y,x+W,y+H];if(x<pad||b[2]>R-pad||y<top-4||b[3]>Bm-6||used.some(u=>u[4]!==a.i&&u[0]<b[2]&&u[2]>b[0]&&u[1]<b[3]&&u[3]>b[1]))return;let k=[0,1.5,3.5,big&&!wide()?-8:3.5,5,5,6.5,6.5,7.5,8.5,9.5][sd]-(old&&old.sd===sd?5:0);for(const t of P){const z=SP[t.i];if(z&&t.i!==a.i&&z[0]>b[0]-3&&z[0]<b[2]+3&&z[1]>b[1]&&z[1]<b[3]&&!far)k+=1.1}if(k<bs){bs=k;bb=b;bd=sd}});
    if(!bb)continue;used.push([bb[0]-3,bb[1]-3,bb[2]+3,bb[3]+3]);keep.add(a.i);hits.push([bb,a.i]);let L=old;if(!L){const e=free.pop()||$('labs').appendChild(el('span'));e.replaceChildren(el('b'),el('i'));if(FT[a.k]){const m=el('img');m.src=face(a.k);m.alt='';e.prepend(m)}L={e,sd:bd,x:0,y:0};lab.set(a.i,L);e.querySelector('b').textContent=a.sh}L.sd=bd;
    const cn='nm on'+(st3(a.i)===2?' mor':'')+(big?' big':ser?' he':'')+(ro?' ro':'')+(ph?' ph':'')+(a.i===hov?' hov':'')+(big||far?'':bd<2?bd?' sl':' sr':'')+(ro&&/esposa|marido/.test(ro.t)?' par':'');if(L.e.className!==cn)L.e.className=cn;const t=ro?ro.t:'';if(L.e.lastChild.textContent!==t)L.e.lastChild.textContent=t;L.e.style.transform=`translate(${bb[0].toFixed(1)}px,${bb[1].toFixed(1)}px)`}
  for(const[i,L]of lab)if(!keep.has(i)){L.e.className='nm';lab.delete(i);free.push(L.e)}
  const z=sel>=0&&!trip?SP[sel]:null,rg=$('ring');rg.style.opacity=z?1:0;if(z)rg.style.transform=`translate(${z[0].toFixed(1)}px,${z[1].toFixed(1)}px)`;
}
/* gestos: um dedo sempre move, dois aproximam e giram; no mouse, a roda aproxima e o botão direito gira */
const ptr=new Map();let st=null,pin=null;
const pick=(x,y,r)=>{for(const[b,i]of hits)if(x>b[0]-3&&x<b[2]+3&&y>b[1]-3&&y<b[3]+3)return i;let o=-1,bd=r;for(const a of P){if(!st3(a.i)||!inView(a))continue;const s=proj(a.p);if(!s)continue;const d=Math.hypot(s[0]-x,s[1]-y)-(hero.has(a.i)?5:0)-(lab.has(a.i)?6:0);if(d<bd){bd=d;o=a.i}}return o};
const fwd=V(),rt=V(),upv=V(),ray=V();const axes=()=>{cam.matrixWorld.extractBasis(rt,upv,fwd);fwd.negate()};
/* a distância de trabalho passa a ser a da pessoa mais próxima do dedo, para ela acompanhar o movimento */
const anchor=(x,y,r=130)=>{axes();let b=null,bd=r;for(const a of P){const d=v4.copy(a.p).sub(cam.position).dot(fwd);if(d<D*.6||d>D*1.6)continue;const s=proj(a.p);if(!s)continue;const e=Math.hypot(s[0]-x,s[1]-y);if(e<bd){bd=e;b=d}}if(b){D=b;tg.copy(cam.position).addScaledVector(fwd,D)}};
const pan=(dx,dy)=>{axes();const u=2*D*TAN/innerHeight;tg.addScaledVector(rt,-dx*u).addScaledVector(upv,dy*u);if(Math.abs(dx)+Math.abs(dy)>0)moved=true};
const zoomAt=(f,x,y)=>{const H=HOME(),mx=H.D*1.04,nD=cl(D*f,Math.min(D,DMIN),Math.max(D,mx));f=nD/D;axes();ray.set(x/innerWidth*2-1,1-y/innerHeight*2,.5).unproject(cam).sub(cam.position);const q=cam.position.clone().addScaledVector(ray,D/ray.dot(fwd));tg.sub(q).multiplyScalar(f).add(q);if(f>1){const u=H.D-D>.01?cl((nD-D)/(H.D-D)):1;tg.lerp(H.t,u);po=mix(po,H.po,u)}D=nD;moved=true};
const grabStart=()=>{bakePar();if(trip)endTrip();if(fl)fl=null;auto=false;vel[0]=vel[1]=0;lz=0};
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
const ctr=()=>{const s=proj(tg);return s||[innerWidth/2,innerHeight/2]};[['zi',-.55],['zo',.55]].forEach(([k,d])=>$(k).onclick=()=>{if(modo!=='3d'){PL.zoom(Math.exp(-d));return}const z=lz;grabStart();lz=z+d;[wx,wy]=ctr();anchor(wx,wy,260)});$('all').onclick=home;$('lb').onclick=()=>{$('lb').setAttribute('aria-expanded',document.body.classList.toggle('lo'));setTimeout(measure,20)};
/* foto inteira */
$('ph').onclick=()=>{const f=FT[P[sel].k];$('big').src=`fotos/${f[0]}.jpg`;$('big').alt=f[1];$('bl').textContent=f[1];$('fv').showModal()};$('fv').onclick=()=>$('fv').close();
/* controles */
$('x').onclick=close;$('home').onclick=home;$('trip').onclick=()=>travel(sel);$('skip').onclick=endTrip;
[['tib','Cacique Tibiriçá'],['art','Raposo Tavares'],['anad','A Ana de Anápolis'],['zeca','Coronel Zeca Batista'],['suz','Suzana Dias'],['gbet','Geraldo Betting, holandês'],['ml2','Martim Leme, de Bruges'],['cor','Cornélio de Arzão, flamengo'],['tapu','A mulher tapuia']].forEach(([k,t])=>{const b=el('button',t);b.type='button';b.onclick=()=>{menu(false);calm||modo!=='3d'?show(ID[k]):travel(ID[k])};$('ways').append(b)});
const menu=o=>{$('menu').hidden=!o;$('mb').setAttribute('aria-expanded',o);if(o){if(wide())$('q').focus()}else{$('q').value='';find()}};$('mb').onclick=()=>menu($('menu').hidden);
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(),idx=P.map(a=>norm(a.n));
function find(){const v=norm($('q').value.trim()),h=$('hits');h.replaceChildren();$('pre').hidden=!!v;if(!v)return;const w=v.split(/\s+/),r=P.filter(a=>w.every(x=>idx[a.i].includes(x))).sort((a,b)=>a.g-b.g);if(!r.length)h.append(el('p','Ninguém com esse nome.'));r.slice(0,50).forEach(a=>{const b=el('button',a.n),t=[a.d,parente(a).replace(' do Renato','')].filter(Boolean).join(' · ');b.type='button';if(t)b.append(el('small',t));b.onclick=()=>{menu(false);show(a.i)};h.append(b)})}
$('q').oninput=find;addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('fv').open){if(!$('menu').hidden)menu(false);else if(trip)endTrip();else close()}});
/* quadro a quadro */
let dpr=Math.min(devicePixelRatio||1,2.5);const DP=Math.min(1.75,dpr);const fit=()=>{const w=innerWidth,h=innerHeight;rd.setPixelRatio(dpr);rd.setSize(w,h,false);cam.aspect=w/h;res.value.set(w*dpr,h*dpr);px.value=dpr;shift();cam.updateProjectionMatrix();measure()};addEventListener('resize',()=>{fit();PL.fit();if(sel<0&&!trip&&D>HOME().D*.8){const q=HOME();D=q.D;tg.copy(q.t)}});
/* árvore de caixas e mapa: mesma tela 2D, mesma ficha, mesmo ano */
{const fo={},foto=k=>{if(!fo[k]){fo[k]=new Image();fo[k].src=face(k)}return fo[k].complete&&fo[k].naturalWidth?fo[k]:null},area=()=>{const up=$('sheet').classList.contains('up'),R=up&&wide()?innerWidth-400:innerWidth,B=up&&!wide()?innerHeight-$('sheet').offsetHeight:innerHeight-(wide()?148:modo==='mapa'?138:148),t=wide()?92:innerWidth>innerHeight?76:128;return{x:R/2,y:(t+B)/2,w:R,h:Math.max(160,B-t)}};
PL=palco($('p'),{area,calm,onUse:()=>{if(!$('menu').hidden)menu(false)}});const co={P,ID,irm,FT,foto,hero,DB,wide,calm,st:st3,ano:()=>TP.T,pal:()=>PL,getSel:()=>sel,getLine:line,show};AR=caixas(co);LQ=leque(co);LQ.vao=area;MP=mapa({...co,abre:local});MP.vao=AR.vao=area}
const nota=()=>{if(modo==='3d')return;const t=modo==='mapa'?MP.com+' pessoas com lugar documentado':modo==='arvore'&&TP.T!=null&&AR.vazio()?`Ninguém das caixas abertas vivia em ${TP.T}`:'';if($('nl').textContent!==t)$('nl').textContent=t};
const cena=()=>modo==='arvore'?AR:modo==='leque'?LQ:MP;
const troca=(m,foco=true)=>{if(m===modo)return;stop();if($('menu').hidden===false)menu(false);modo=m;document.body.dataset.modo=m;['3d','arvore','leque','mapa'].forEach(k=>$('m-'+k).setAttribute('aria-pressed',k===m));try{history.replaceState(null,'',m==='3d'?location.pathname+location.search:'#'+m)}catch{}
  if(m==='3d'){fit();if(pl)close();if(sel>=0)show(sel);return}PL.fit();PL.scene(cena());if(m!=='arvore')cena().casa(0);else if(!AR.ja){AR.ja=1;AR.casa(0)}if(pl&&m!=='mapa')close();if(foco&&sel>=0)show(sel);nota()};
['3d','arvore','leque','mapa'].forEach(k=>$('m-'+k).onclick=()=>troca(k));[['ge',-1],['gm',1]].forEach(([k,d])=>$(k).onclick=()=>{AR.gera(d);$('gn').textContent=AR.ger()+' gerações';nota()});
{const q=HOME();D=q.D;tg.copy(q.t);foc.value=D}fit();pose();
let last=0,ac=0,fc=0,intro=calm?1:0;
function frame(ms){const dt=Math.min(.05,(ms-last)/1000||0);last=ms;if(modo!=='3d'){PL.frame(dt,ms);return}if(!calm)time.value+=dt;
  if(intro<1){intro=Math.min(1,intro+dt/2.6);const g=intro*25;for(let i=0;i<n;i++)sOn[i]=cl(g-P[i].g);for(let e=0;e<E.length;e++)onE[e]=cl(g-P[E[e][0]].g-.3);for(let c=0;c<CP.length;c++)hOn[c]=cl(g-P[CP[c][0]].g-.8);ahOn.needsUpdate=bOn.needsUpdate=aOn.needsUpdate=true}
  else if(dirty){const k=1-Math.exp(-dt*7);let m=0;for(let i=0;i<n;i++){const a=goal.n[i]-sOn[i],b=goal.h[i]-sHot[i];sOn[i]+=a*k;sHot[i]+=b*k;m=Math.max(m,Math.abs(a),Math.abs(b))}const H=aHot.array;for(let e=0;e<ne;e++){const ae=goal.e[e]-onE[e],be=goal.k[e]-H[e];onE[e]+=ae*k;H[e]+=be*k;m=Math.max(m,Math.abs(ae),Math.abs(be))}for(let c=0;c<CP.length;c++){const g=goal.c[c],t=(sel<0?1:g>0?Math.max(.35,g):.035)*goal.z[c],ac=t-hOn[c];hOn[c]+=ac*k;hHot[c]+=(g-hHot[c])*k;m=Math.max(m,Math.abs(ac))}ahOn.needsUpdate=ahHot.needsUpdate=bOn.needsUpdate=bHot.needsUpdate=aOn.needsUpdate=aHot.needsUpdate=true;if(m<.004)dirty=0}
  {const w=wantOff(),k=calm?1:1-Math.exp(-dt*9);off[0]+=(w[0]-off[0])*k;off[1]+=(w[1]-off[1])*k;shift()}
  if(fl){const u=cl((ms-fl.t)/fl.ms),e=ease(u),{a,b}=fl;tg.lerpVectors(a.t,b.t,e);D=Math.exp(mix(Math.log(a.D),Math.log(b.D),e));az=mix(a.az,b.az,e);po=mix(a.po,b.po,e);if(u>=1)fl=null}
  else if(!trip){if(auto)az+=dt*.037;if(spin){az+=spin*dt*.95;moved=true}if(Math.abs(lz)>.002){const s=lz*(1-Math.exp(-dt*13));lz-=s;pose();zoomAt(Math.exp(s),wx,wy)}
    if(!ptr.size){if(!calm&&Math.hypot(...vel)>.02){pan(vel[0]*dt*1000,vel[1]*dt*1000);const f=Math.exp(-dt*5.5);vel[0]*=f;vel[1]*=f}const q=Math.hypot(tg.x,tg.z),mr=6,k=1-Math.exp(-dt*5),y=cl(tg.y,0,11.4);if(q>mr){const f=1-(1-mr/q)*k;tg.x*=f;tg.z*=f}tg.y+=(y-tg.y)*k;
      if(moved&&sel<0){let o=null,m=1e9;for(const a of P){const e=a.p.distanceToSquared(tg);if(e<m){m=e;o=a.p}}m=Math.sqrt(m);const lim=D*TAN*Math.min(1,innerWidth/innerHeight)*.55;if(m>lim)tg.lerp(o,(1-lim/m)*k)}}}
  if(trip){const N=trip.L.length,f=cl((ms-trip.t-1300)/trip.step,0,N-1),u=f/(N-1),q=trip.cu.getPoint(trip.cu.getUtoTmapping?u:u),an=.5+f*.16,d=2.9*LZ,cp=q.clone().add(V(Math.sin(an)*d,.35,Math.cos(an)*d)),b=ease(cl((ms-trip.t)/1500));cam.position.lerpVectors(trip.p0,cp,b);tripT.lerpVectors(trip.t0,q,b);pulse.value=f;const i=Math.round(f);if(i!==trip.last){trip.last=i;const a=P[trip.L[i]];$('tn').textContent=a.n;$('td').textContent=[a.d,i?i+(i>1?' gerações':' geração'):''].filter(Boolean).join(' · ');$('ti').hidden=!FT[a.k];if(FT[a.k])$('ti').src=face(a.k);const mt=mate[a.i][0];$('tm').textContent=mt?'com '+P[mt[0]].n:'';if(!calm)$('cap').animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:220,easing:'cubic-bezier(0.22, 1, 0.36, 1)'})}if(f>=N-1&&ms-trip.t>1300+trip.step*(N-1)+900)endTrip()}
  dof.value+=((sel>=0&&!trip?1:0)-dof.value)*(calm?1:1-Math.exp(-dt*5.5));const wantPar=!calm&&sel>=0&&!trip&&!fl&&!ptr.size&&!moved&&!spin&&Math.abs(lz)<.002&&Math.hypot(...vel)<.02?1:0;parEnv+=(wantPar-parEnv)*(1-Math.exp(-dt*(wantPar?1.8:8)));if(parEnv>.001)driftT+=dt;
  if(!trip)pose();else{cam.lookAt(tripT);cam.updateMatrixWorld()}{const d=trip?cam.position.distanceTo(tripT):D;foc.value+=(d-foc.value)*(1-Math.exp(-dt*8))}names(ms);for(const r of ring)r.m.opacity=trip||sel>=0?.035:.13;{const T=TP.T;anoR.visible=T!=null&&!trip;if(T!=null)anoR.position.y+=((2000-T)*DB.k-anoR.position.y)*(calm?1:.25)}stepWisp(dt);rd.render(sc,cam);
  if(dt>0){ac+=dt;if(++fc===60){if(ac/fc>1/25&&dpr>DP){dpr=Math.max(DP,dpr*.85);fit()}ac=fc=0}}}
goal=null;document.body.dataset.modo='3d';lite(-1);dirty=0;{const h=location.hash.slice(1);if(['arvore','leque','mapa'].includes(h))troca(h)}rd.setAnimationLoop(frame);document.body.classList.add('ok');document.fonts?.ready.then(()=>{wid.clear();AR.limpa();LQ.limpa();measure()});setInterval(measure,400);window.__t={TP,troca,get AR(){return AR},get MP(){return MP},get LQ(){return LQ},get PL(){return PL},local,get modo(){return modo},show,travel,home,ID,P,cam,proj,mate,CP,go,frameOf,V,lab,pick,get s(){return{D,az,po,tg,auto,lz}},set auto(v){auto=v},set(o){fl=null;auto=false;if(o.D)D=o.D;if(o.az!=null)az=o.az;if(o.po)po=o.po;if(o.t)tg.copy(o.t)},info:()=>rd.info.render};
