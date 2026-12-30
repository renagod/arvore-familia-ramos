// Linha do tempo: um só ano vale para as três telas. T nulo quer dizer "todos os anos".
export function tempo({el,DB,P,calm,muda,inicio}){
  const t=DB.t,n0=t.length,A0=Math.min(...t.map(x=>x[0])),A1=2026,vida=P.map((a,i)=>i<n0?t[i]:a.v?a.v:a.g===0?[2000,1,2100,1]:[1947,1,2010,1]);
  let T=null,toca=0,f=0;const $=s=>el.querySelector(s),r=$('input'),b=$('button'),y=$('b'),q=$('small');r.min=A0;r.max=A1+1;
  const st=i=>T==null||T>=A1?T==null?1:vida[i][2]>=T?1:2:T<vida[i][0]?0:T<=vida[i][2]?1:2;
  const pinta=()=>{r.value=T==null?A1+1:T;r.style.setProperty('--p',((T==null?A1+1:T)-A0)/(A1+1-A0)*100+'%');y.textContent=T==null?'Todos os anos':T;if(T==null)q.textContent=P.length+' pessoas';else{let v=0;for(let i=0;i<P.length;i++)v+=st(i)===1;q.textContent=v===1?'1 pessoa viva':'cerca de '+v+' vivos'}r.setAttribute('aria-valuetext',y.textContent+', '+q.textContent)};
  const poe=a=>{a=a==null||a>A1?null:Math.round(a);if(a===T)return;T=a;pinta();muda()};
  const para=()=>{if(!toca)return;cancelAnimationFrame(toca);toca=0;el.classList.remove('on');b.setAttribute('aria-label','Tocar a linha do tempo')};
  const roda=()=>{let u=performance.now();f=T==null?inicio():T;if(T==null)poe(f);el.classList.add('on');b.setAttribute('aria-label','Parar');const g=m=>{const d=Math.min(.1,(m-u)/1000);u=m;f+=d*(f<1540?45:16);if(f>A1){para();poe(null);return}poe(f);toca=requestAnimationFrame(g)};toca=requestAnimationFrame(g)};
  b.onclick=()=>toca?para():roda();r.oninput=()=>{para();poe(+r.value)};pinta();
  return{get T(){return T},st,poe:a=>{para();poe(a)},vida,roda,para,A0,A1};
}
