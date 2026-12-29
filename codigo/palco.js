// Tela 2D que se move como um mapa: usada pela árvore de caixas e pelo mapa.
const cl=(x,a,b)=>Math.min(b,Math.max(a,x)),ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
export function palco(cv,{area,calm,onUse}){
  const cx=cv.getContext('2d'),ptr=new Map();let sc=null,vel=[0,0],fl=null,st=null,pin=null,lz=0,wz=[0,0],off=null,dpr=1,W=0,H=0,tapT=0,tapTm=0;
  const fit=()=>{dpr=Math.min(devicePixelRatio||1,2.5);W=innerWidth;H=innerHeight;cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr)};
  const mid=()=>off||area();
  const S=(x,y)=>{const c=mid(),v=sc.v;return[(x-v.x)*v.k+c.x,(y-v.y)*v.k+c.y]},U=(x,y)=>{const c=mid(),v=sc.v;return[(x-c.x)/v.k+v.x,(y-c.y)/v.k+v.y]};
  const zoomAt=(f,x,y)=>{const v=sc.v,c=mid(),k=cl(v.k*f,sc.kmin(),sc.kmax),[ux,uy]=U(x,y);v.k=k;v.x=ux-(x-c.x)/k;v.y=uy-(y-c.y)/k};
  const fly=(x,y,k,ms=900)=>{k=cl(k,sc.kmin(),sc.kmax);vel=[0,0];lz=0;if(calm){Object.assign(sc.v,{x,y,k});return}fl={a:{...sc.v},b:{x,y,k},t:performance.now(),ms}};
  const start=()=>{fl=null;vel=[0,0];lz=0};
  cv.addEventListener('contextmenu',e=>e.preventDefault());
  cv.addEventListener('pointerdown',e=>{start();onUse('down');try{cv.setPointerCapture(e.pointerId)}catch{}ptr.set(e.pointerId,[e.clientX,e.clientY]);
    if(ptr.size===1)st={x:e.clientX,y:e.clientY,t:performance.now(),l:performance.now(),m:false,mouse:e.pointerType==='mouse'};
    else if(ptr.size===2){const[a,b]=[...ptr.values()];if(st)st.m=true;pin={d:Math.hypot(a[0]-b[0],a[1]-b[1]),x:(a[0]+b[0])/2,y:(a[1]+b[1])/2}}cv.classList.add('pull')});
  cv.addEventListener('pointermove',e=>{const p=ptr.get(e.pointerId);if(!p){if(e.pointerType==='mouse')cv.classList.toggle('over',!!sc?.hover(...U(e.clientX,e.clientY),e.clientX,e.clientY));return}
    const dx=e.clientX-p[0],dy=e.clientY-p[1];
    if(ptr.size===1){if(!st)return;if(!st.m){if(Math.hypot(e.clientX-st.x,e.clientY-st.y)<(st.mouse?4:9))return;st.m=true}p[0]=e.clientX;p[1]=e.clientY;sc.v.x-=dx/sc.v.k;sc.v.y-=dy/sc.v.k;const n=performance.now(),q=Math.max(8,n-st.l);st.l=n;vel[0]=vel[0]*.5+dx/q*.5;vel[1]=vel[1]*.5+dy/q*.5}
    else if(ptr.size===2&&pin){p[0]=e.clientX;p[1]=e.clientY;const[a,b]=[...ptr.values()],d=Math.max(20,Math.hypot(a[0]-b[0],a[1]-b[1])),x=(a[0]+b[0])/2,y=(a[1]+b[1])/2;sc.v.x-=(x-pin.x)/sc.v.k;sc.v.y-=(y-pin.y)/sc.v.k;zoomAt(d/pin.d,x,y);pin={d,x,y}}});
  const lift=(e,ok)=>{if(!ptr.delete(e.pointerId))return;pin=null;if(ptr.size)return;cv.classList.remove('pull');const s=st;st=null;if(!s)return;if(s.m){if(performance.now()-s.l>70)vel=[0,0];onUse('moved');return}if(!ok||performance.now()-s.t>700)return;
    if(!sc.tap(...U(e.clientX,e.clientY),e.clientX,e.clientY,s.mouse)){if(performance.now()-tapT<350){wz=[e.clientX,e.clientY];lz+=.9}tapT=performance.now()}};
  cv.addEventListener('pointerup',e=>lift(e,true));cv.addEventListener('pointercancel',e=>lift(e,false));
  cv.addEventListener('wheel',e=>{e.preventDefault();fl=null;vel=[0,0];wz=[e.clientX,e.clientY];lz=cl(lz-e.deltaY*(e.deltaMode===1?.05:e.ctrlKey?.01:.0016),-1.6,1.6);onUse('moved')},{passive:false});
  const step=dt=>{const g=area();if(!off||calm)off={...g};else{const k=1-Math.exp(-dt*9);off.x+=(g.x-off.x)*k;off.y+=(g.y-off.y)*k}
    if(fl){const u=cl((performance.now()-fl.t)/fl.ms,0,1),e=ease(u),{a,b}=fl,k=Math.exp(Math.log(a.k)+(Math.log(b.k)-Math.log(a.k))*e),q=Math.abs(b.k/a.k-1)<.02?e:(1/k-1/a.k)/(1/b.k-1/a.k);sc.v.k=k;sc.v.x=a.x+(b.x-a.x)*q;sc.v.y=a.y+(b.y-a.y)*q;if(u>=1)fl=null;return}
    if(Math.abs(lz)>.002){const s=lz*(1-Math.exp(-dt*13));lz-=s;zoomAt(Math.exp(s),...wz)}
    if(!ptr.size){if(!calm&&Math.hypot(...vel)>.02){sc.v.x-=vel[0]*dt*1000/sc.v.k;sc.v.y-=vel[1]*dt*1000/sc.v.k;const f=Math.exp(-dt*5.5);vel[0]*=f;vel[1]*=f}
      const b=sc.box(),k=1-Math.exp(-dt*7);sc.v.x+=(cl(sc.v.x,b[0],b[2])-sc.v.x)*k;sc.v.y+=(cl(sc.v.y,b[1],b[3])-sc.v.y)*k}};
  return{cx,S,U,fly,fit,zoom(f){start();const c=mid();wz=[c.x,c.y];lz=Math.log(f)},scene(s){sc=s;start();off=null},frame(dt,ms){step(dt);cx.setTransform(dpr,0,0,dpr,0,0);cx.clearRect(0,0,W,H);sc.draw(cx,ms,W,H,dpr)},get mid(){return mid()},get busy(){return!!fl}};
}
