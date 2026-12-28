/* The case studies page, second layout: the line of logos, the large stories, the quotes, the list and the entrance.
   Uses TILE from case-study.js (flower -> photo, for the large stories and the quotes only) and FXR from linq-home.js (the homepage's Motion reveals). */
{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],RM=matchMedia('(prefers-reduced-motion: reduce)').matches,mod=(a,n)=>(a%n+n)%n;

// logos: a second copy, so the line has no end
if(!RM){const r=$('.z-lr'),c=$('ul',r).cloneNode(true);c.setAttribute('aria-hidden','true');r.append(c);r.classList.add('go')}

// large stories: the one in front, its neighbours at the sides. The bar under them fills and moves on; once somebody chooses, it stays
if($('.z-f')){const f=$('.z-f'),L=$$('.z-s',f),D=$$('.z-d button',f),N=L.length;let i=0,was=L.map(()=>0);
 const put=first=>{L.forEach((l,k)=>{let p=mod(k-i,N);if(p>N/2)p-=N;const j=first||Math.abs(p-was[k])>1;was[k]=p;if(j){l.classList.add('jump');l.offsetWidth}
   l.style.setProperty('--p',p);l.style.setProperty('--b',Math.min(1,Math.abs(p)));l.style.zIndex=p?0:1;l.classList.toggle('far',Math.abs(p)>1);l.inert=!!p;
   if(j){l.offsetWidth;l.classList.remove('jump')}});
  D.forEach((d,k)=>k===i?d.setAttribute('aria-current','true'):d.removeAttribute('aria-current'))};
 const go=(n,mine)=>{if(mine)f.classList.remove('auto');n=mod(n,N);if(n===i)return;i=n;put()};
 put(true);
 $$('.z-ar button',f).forEach(b=>b.addEventListener('click',()=>go(i+ +b.dataset.d,true)));D.forEach((d,k)=>d.addEventListener('click',()=>go(k,true)));
 let x=null,y=0;const ul=$('ul',f);ul.addEventListener('touchstart',e=>{x=e.touches[0].clientX;y=e.touches[0].clientY},{passive:true});
 ul.addEventListener('touchend',e=>{if(x===null)return;const t=e.changedTouches[0],d=t.clientX-x;x=null;if(Math.abs(d)>44&&Math.abs(d)>1.5*Math.abs(t.clientY-y))go(i+(d<0?1:-1),true)});
 // the first photo forms out of its flower; the others are ready beside it
 const T=L.map(l=>TILE($('.px',l)));T.slice(1).forEach(t=>t.still());
 if(RM)T[0].still();else{T[0].rest();
  const st={over:false,focus:false,seen:false},hold=()=>f.classList.toggle('hold',st.over||st.focus||!st.seen);let played=false;
  new IntersectionObserver(es=>{const e=es[es.length-1];st.seen=e.intersectionRatio>.3;hold();if(st.seen&&!played){played=true;T[0].play({rise:true}).then(()=>{if(i===0||!f.dataset.off)f.classList.add('auto')})}},{threshold:[0,.3,.6]}).observe(ul);
  f.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){st.over=true;hold()}});f.addEventListener('pointerleave',()=>{st.over=false;hold()});
  f.addEventListener('focusin',e=>{st.focus=e.target.matches(':focus-visible');hold()});f.addEventListener('focusout',()=>{st.focus=false;hold()});
  f.addEventListener('click',e=>{if(e.target.closest('button'))f.dataset.off=1},true);
  f.addEventListener('animationend',e=>{if(e.animationName==='z-t')go(i+1)})}}

if($('.z-q')){const s=$('.z-q'),u=$('ul',s),B=$$('.z-ar button',s),step=()=>u.children[1].offsetLeft-u.children[0].offsetLeft,see=()=>{const m=u.scrollWidth-u.clientWidth;B[0].disabled=u.scrollLeft<4;B[1].disabled=u.scrollLeft>m-4};
 B.forEach(b=>b.addEventListener('click',()=>u.scrollBy({left:b.dataset.d*step(),behavior:RM?'auto':'smooth'})));u.addEventListener('scroll',see,{passive:true});addEventListener('resize',see);see()}

// the list: the row under the pointer turns dark and its picture shows at the left
const box=$('.z-rows'),pv=$('.z-pv'),R=$$('.z-r'),X=$$('.z-pv .z-im'),nm=$('.z-cp b'),to=$('.z-pv>a'),wide=matchMedia('(min-width:1101px)'),touch=matchMedia('(hover:none)');
let cur=0;
const light=n=>R.forEach((r,i)=>r.classList.toggle('on',i===n&&wide.matches));
/* The picture changes as in 60fps.fr "Latest projects" (its own values): going down the list the new one comes up from below and
   cuts the last one away, going up it comes from above. The last photo stands still while its window leaves; the new one travels half
   as far as its window, from 1.02 to 1, out of a light shade. .5s, cubic out. A change in mid-change carries on from where things are. */
const P=X.map(e=>({e,n:$('.z-in',e),y:0,i:0,s:1,m:0})),paint=p=>{p.e.style.transform=p.y?`translateY(${p.y}%)`:'';p.n.style.transform=p.i||p.s!==1?`translateY(${p.i}%) scale(${p.s})`:'';p.e.style.setProperty('--m',p.m)};
let top=1,run=null;
const land=()=>{run=null;P.forEach(p=>{p.y=p.i=p.m=0;p.s=1;p.e.classList.remove('was');paint(p)})};
const pick=n=>{if(n===cur||n<0)return;const a=P[cur],z=P[n],d=n>cur?1:-1,M=FXR.MO();cur=n;nm.textContent=R[n].dataset.n;to.href=$('a',R[n]).href;
 if(run)run.stop();a.e.classList.add('was');X.forEach(e=>e.classList.toggle('on',e===z.e));z.e.style.zIndex=++top;if(!M||!wide.matches)return land();
 // edge to edge with the one that leaves; a picture still on its way out turns round where it is
 const y=a.y+d*100;if(!z.e.matches('.was')||Math.abs(z.y-y)>2){z.i=-y/2;z.s=1.02;z.m=1}z.y=y;z.e.classList.remove('was');paint(z);
 const f=[a,z].map(p=>({p,y:p.y,i:p.i,s:p.s,m:p.m})),g=[[-d*100,d*100],[0,0]];
 const c=run=M.animate(0,1,{duration:.5,ease:'linear',onUpdate:t=>{const e=1-(1-t)**3,h=(1-Math.max(0,(t-.2)/.8))**2;f.forEach((q,k)=>{q.p.y=q.y+(g[k][0]-q.y)*e;q.p.i=q.i+(g[k][1]-q.i)*e;q.p.s=q.s+(1-q.s)*e;q.p.m=q.m*h;paint(q.p)})}});
 c.then(()=>{if(run===c)land()})};
R.forEach((r,i)=>{r.addEventListener('pointerenter',e=>{if(e.pointerType!=='mouse')return;light(i);pick(i)});
 r.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible')){light(i);pick(i)}});r.addEventListener('focusout',()=>light(-1))});
box.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')light(-1)});
// a wide touch screen has no pointer: there the row in the middle of the window is the one that shows
let s=0;addEventListener('scroll',()=>{if(!touch.matches||!wide.matches)return;clearTimeout(s);s=setTimeout(()=>{const y=innerHeight*.5,b=box.getBoundingClientRect();if(b.bottom<y*.5||b.top>innerHeight*.8)return light(-1);let n=-1,d=1e9;R.forEach((r,i)=>{if(r.hidden)return;const e=r.getBoundingClientRect(),z=Math.abs((e.top+e.bottom)/2-y);if(z<d){d=z;n=i}});light(n);pick(n)},120)},{passive:true});
wide.addEventListener('change',()=>light(-1));
// narrow screens show the same pictures inside the rows
R.forEach((r,i)=>{const c=X[i].cloneNode(true);c.className='z-th z-im';r.prepend(c)});

// the whole row opens the page, also while it is still sliding in
R.forEach(r=>r.addEventListener('click',e=>{if(e.target.closest('a'))return;const a=$('h3 a',r);if(e.metaKey||e.ctrlKey||e.shiftKey)open(a.href);else a.click()}));
// channel filter
const B=$$('.z-fs button');B.forEach(b=>b.addEventListener('click',()=>{B.forEach(x=>x.setAttribute('aria-pressed',x===b));const k=b.dataset.k;R.forEach(r=>{r.hidden=!!k&&!r.dataset.ch.split(' ').includes(k)});
  if(R[cur].hidden)pick(R.findIndex(r=>!r.hidden));$('.z-say').textContent=R.filter(r=>!r.hidden).length+' case studies';
  if(FXR.MO()){const L=R.filter(r=>!r.hidden).slice(0,10);FXR.MO().animate(L,{opacity:[0,1]},{duration:.35,delay:FXR.MO().stagger(.025)}).then(()=>L.forEach(e=>e.style.opacity=''))}}));

// entrance: one block after another as each section comes into view; the closing section has its own, from the homepage
const M=FXR.MO();if(M){
 const U=[['.z-h','h1,.lead,.z-l,.z-s:first-child .z-c>*,.z-s:first-child .z-go',.09],['.z-q','figure>*,.z-a',.06],['.z-i','h2,p,dt',.07],['.z-o','.z-ol,h2',.09],['.z-o dl','div',.08],['.z-wt','h2,.z-fs button',.07],['.z-pv',':scope>:not(a)',.08],['.z-rows','.z-r>*',.02]].map(([t,s,gap])=>{const e=$(t);if(!e)return null;
  const L=$$(s,e);L.forEach(x=>{x.dataset.r=x.matches('.z-o h2')?'q':x.matches('h1,h2')&&!x.matches('.z-w h2')?'w':x.matches('.z-l')?'f':'r'});return{t:e,L,gap}}).filter(Boolean);
 const m=new Map(U.map(u=>[u.t,u]));
 M.inView(U.map(u=>u.t),e=>{const u=m.get(e);if(!u)return;m.delete(e);FXR.seq(u.L,0,u.gap);if(u.t.matches('.z-i,.z-o dl'))FXR.roll($$('dd',u.t),.25,.1)},{margin:'0px 0px -16% 0px'});
}
}
// questions, as on the homepage: one answer open at a time
{const F=[...document.querySelectorAll('.fi')];F.forEach(f=>f.querySelector('button').addEventListener('click',()=>{const o=!f.classList.contains('on');F.forEach(x=>{const y=x===f&&o;x.classList.toggle('on',y);x.querySelector('button').setAttribute('aria-expanded',y)})}))}
