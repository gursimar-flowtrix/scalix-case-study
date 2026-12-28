/* A gives the address of a picture */
const A=new Proxy({},{get:(_,k)=>'assets/home/'+k});

const FXR=(()=>{const $$=(s,r=document)=>[...r.querySelectorAll(s)],IOK='IntersectionObserver' in window&&!/[?&]still/.test(location.search)&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
// one reveal for the whole page, with Framer Motion (motion.js). Boxes and rules are always in place; what is inside them arrives in
// reading order. data-r marks what is still waiting: w = words rising out of a mask · q = the same, for a long quote · r = a rise · f = a fade
const MO=()=>IOK&&window.Motion,EZR=[.2,.7,.2,1],clr=e=>{e.style.opacity=e.style.transform=''};
// Motion writes its end value a frame after it says it has finished, so a hand-over waits for that
const beat=f=>requestAnimationFrame(()=>requestAnimationFrame(f)),wipe=L=>{L.forEach(clr);beat(()=>L.forEach(clr))};
const words=h=>{const t=[];[...h.childNodes].forEach(n=>{const put=x=>{const o=document.createElement('span'),q=document.createElement('span');o.className='rw';q.append(x);o.append(q);t.push(q);return o};
  if(n.nodeType===1&&n.matches('.hl'))t.push(...words(n));
  else if(n.nodeType===1){n.before(put(n.cloneNode(false)));t[t.length-1].firstChild.replaceWith(n)}else n.replaceWith(...n.textContent.split(/(\s+)/).filter(Boolean).map(x=>/\S/.test(x)?put(x):x))});return t};
const unwrap=h=>{$$('.rw',h).forEach(o=>o.replaceWith(...o.firstChild.childNodes));h.normalize()};
// plays a list in order, each part starting a beat after the one before. Returns a way to stop it
const seq=(L,at=0,gap=.08,rise=24)=>{const M=MO(),run=[];let t=at,live=true;const kind=L.map(e=>e.dataset.r||'r');L.forEach(e=>{e.style.transition='none';delete e.dataset.r});if(!M){L.forEach(e=>{e.style.transition=''});return()=>{}}
 const goal=L.map(e=>+getComputedStyle(e).opacity);L.forEach(e=>{e.style.transition=''});
 const done=e=>{if(!live)return;unwrap(e);clr(e);setTimeout(()=>{if(live)clr(e)},120)}; // the second pass catches Motion's own last write
 L.forEach((e,i)=>{const k=kind[i];let c;
  if(k==='w'||k==='q'){const w=words(e);c=M.animate(w,{transform:['translateY(112%)','translateY(0%)']},{duration:.8,ease:EZR,delay:M.stagger(k==='q'?.014:.045,{startDelay:t})});t+=gap+Math.min(.24,w.length*.02)}
  else{c=M.animate(e,k==='f'?{opacity:[0,goal[i]]}:{opacity:[0,goal[i]],transform:['translateY('+rise+'px)','translateY(0px)']},{duration:.8,ease:EZR,delay:t});t+=gap}
  run.push(c);c.then(()=>done(e))});
 setTimeout(()=>{if(live)L.forEach(done)},t*1000+2200); // whatever happens to the animation, the content shows
 return()=>{if(!live)return;live=false;run.forEach(c=>c.stop());L.forEach(unwrap);wipe(L)}};
// a figure rolls up to its value and keeps its own shape ($1.44M, 32.37x, 10,000+). It starts from a number with as many digits, so nothing beside it shifts
const roll=(L,at=0,gap=.08)=>{const M=MO();if(!M)return()=>{};const all=L.map((e,i)=>{const end=e.textContent,m=end.match(/^([^\d]*)([\d,]*\.?\d+)(.*)$/);if(!m)return()=>{};
  const to=+m[2].replace(/,/g,''),d=(m[2].split('.')[1]||'').length,low=to<10?0:10**(String(Math.floor(to)).length-1),from=to<low*1.5?0:low;let on=true;
  const say=v=>{e.textContent=m[1]+v.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d,useGrouping:m[2].includes(',')})+m[3]},stop=()=>{if(!on)return;on=false;c.stop();e.textContent=end};
  say(from);const c=M.animate(from,to,{delay:at+i*gap,duration:1.5,ease:[.3,.1,.2,1],onUpdate:v=>{if(on)say(v)},onComplete:()=>stop()});setTimeout(stop,(at+i*gap)*1000+2600);return stop});return()=>all.forEach(f=>f())};
return{MO,EZR,clr,beat,wipe,seq,roll}})()
{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],Q=new URLSearchParams(location.search),RM=matchMedia('(prefers-reduced-motion: reduce)').matches,STILL=Q.has('still');
const IOK='IntersectionObserver' in window&&!STILL&&!RM,{MO,seq}=FXR;
// a canvas for flat squares: they are written into one block of pixels, which goes to the screen in a single step.
// k = pixels per CSS pixel; the squares sit on whole pixels, so the browser can enlarge the picture without softening it
function Px(cv){const g=cv.getContext('2d');let W=0,H=0,k=1,im=null,b=null,n=[0,0,0,0],o=[0,0,0,0];cv.style.imageRendering='pixelated';const none=()=>[1e9,1e9,0,0];
 return{size(w,h,s){k=s;W=cv.width=Math.round(w*s);H=cv.height=Math.round(h*s);im=W&&H?g.createImageData(W,H):null;b=im&&new Uint32Array(im.data.buffer);n=none();o=none()},
  begin(){if(b)for(let y=n[1];y<n[3];y++)b.fill(0,y*W+n[0],y*W+n[2]);o=n;n=none()},
  rect(x,y,w,h,r,gr,bl,a){if(!b)return;let x0=Math.round(x*k),y0=Math.round(y*k),x1=x0+Math.max(1,Math.round(w*k)),y1=y0+Math.max(1,Math.round(h*k));if(x0<0)x0=0;if(y0<0)y0=0;if(x1>W)x1=W;if(y1>H)y1=H;if(x0>=x1||y0>=y1)return;
   if(x0<n[0])n[0]=x0;if(y0<n[1])n[1]=y0;if(x1>n[2])n[2]=x1;if(y1>n[3])n[3]=y1;
   const A=Math.round(a*255),c=(A<<24|bl<<16|gr<<8|r)>>>0;
   for(let j=y0;j<y1;j++)for(let q=j*W+x0,e=j*W+x1;q<e;q++){const d=b[q];if(A>252||d===0){b[q]=c;continue}
    const s=A/255,t=(d>>>24)/255*(1-s),z=s+t;b[q]=(Math.round(z*255)<<24|((bl*s+(d>>>16&255)*t)/z&255)<<16|((gr*s+(d>>>8&255)*t)/z&255)<<8|((r*s+(d&255)*t)/z&255))>>>0}},
  end(){if(!im)return;const x=Math.min(n[0],o[0]),y=Math.min(n[1],o[1]),X=Math.max(n[2],o[2]),Y=Math.max(n[3],o[3]);if(X>x&&Y>y)g.putImageData(im,0,0,x,y,X-x,Y-y)}}}
// one canvas of small squares that can gather into a flower, scatter, and land as a photo
function Dots(cv,q0){const g=Px(cv),ST=()=>q0||(cv.clientWidth<500?6:7),ez=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;let W=0,H=0,P=[],t0=0,dur=1,sp=.5,raf=0,res=null;
 const sample=(w,h,ox,oy,min,draw)=>{const st=ST(),C=Math.max(1,Math.ceil(w/st)),R=Math.max(1,Math.ceil(h/st)),c=document.createElement('canvas');c.width=C;c.height=R;const x=c.getContext('2d',{willReadFrequently:true});draw(x,C,R);const d=x.getImageData(0,0,C,R).data,o=[];
  for(let j=0;j<R;j++)for(let k=0;k<C;k++){const q=(j*C+k)*4,a=d[q+3]/255;if(a>=min)o.push({x:ox+(k+.5)*st,y:oy+(j+.5)*st,c:[d[q],d[q+1],d[q+2]],a:Math.min(1,a*1.15),s:st-(q0?.5:1)})}return o};
 const path=(a,b,d)=>{const dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy)||1,m=(Math.random()-.5)*Math.min(l*.35,90);return{a,b,d,cx:(a.x+b.x)/2-dy/l*m,cy:(a.y+b.y)/2+dx/l*m,x:a.x,y:a.y,c:[a.c[0],a.c[1],a.c[2]],o:a.a,s:a.s}};
 const loop=n=>{raf=0;const e=Math.min(1,Math.max(0,n-t0)/dur);g.begin();
  for(const p of P){const t=ez(Math.max(0,Math.min(1,(e-p.d*sp)/(1-sp)))),u=1-t,A=p.a,B=p.b;p.x=u*u*A.x+2*u*t*p.cx+t*t*B.x;p.y=u*u*A.y+2*u*t*p.cy+t*t*B.y;p.s=A.s+(B.s-A.s)*t;p.o=A.a+(B.a-A.a)*t;const c=p.c;c[0]=A.c[0]+(B.c[0]-A.c[0])*t;c[1]=A.c[1]+(B.c[1]-A.c[1])*t;c[2]=A.c[2]+(B.c[2]-A.c[2])*t;
   if(p.o<.02||p.s<.4)continue;const s=q0?p.s:Math.ceil(p.s);g.rect(p.x-p.s/2,p.y-p.s/2,s,s,c[0]|0,c[1]|0,c[2]|0,p.o)}
  g.end();if(e<1)raf=requestAnimationFrame(loop);else if(res){const r=res;res=null;r()}};
 return{get n(){return P.length},
  size(){W=cv.clientWidth;H=cv.clientHeight;g.size(W,H,q0?2:1)},
  set(T){P=T.map(q=>path(q,q,0))},
  // a flower tile, framed as object-fit:cover frames it; squares the colour of its background are left out
  tile:(m,bg,z)=>sample(W,H,0,0,.5,(x,C,R)=>{const w=m.naturalWidth,h=m.naturalHeight,s=(z<1?Math.min(C/w,R/h):Math.max(C/w,R/h))*z;x.imageSmoothingQuality='high';x.fillStyle='rgb('+bg+')';x.fillRect(0,0,C,R);x.drawImage(m,(C-w*s)/2,z<1?R-h*s:(R-h*s)/2,w*s,h*s)}).filter(q=>Math.abs(q.c[0]-bg[0])+Math.abs(q.c[1]-bg[1])+Math.abs(q.c[2]-bg[2])>22),
  flower:(m,t,w,h)=>sample(w,h,(W-w)/2,H-h,.2,(x,C,R)=>{const s=Math.min(C/640,R/960);x.imageSmoothingQuality='high';x.drawImage(m,t%2*640,(t>>1)*960,640,960,(C-640*s)/2,R-960*s,640*s,960*s)}),
  // a whole plant that stands on the ground, as high as h
  plant:(m,h)=>{const w=Math.min(W,h*m.naturalWidth/m.naturalHeight);return sample(w,h,(W-w)/2,H-h,.35,(x,C,R)=>{const s=Math.min(C/m.naturalWidth,R/m.naturalHeight);x.imageSmoothingQuality='high';x.drawImage(m,(C-m.naturalWidth*s)/2,R-m.naturalHeight*s,m.naturalWidth*s,m.naturalHeight*s)})},
  photo:(m,pos)=>sample(W,H,0,0,.01,(x,C,R)=>{x.imageSmoothingQuality='high';const v=pos.split(' ').map(q=>parseFloat(q)/100),s=Math.max(C/m.naturalWidth,R/m.naturalHeight),w=C/s,h=R/s;x.drawImage(m,(m.naturalWidth-w)*v[0],(m.naturalHeight-h)*v[1],w,h,0,0,C,R)}),
  clear(){P=[];g.begin();g.end()},
  // every square drifts up and shrinks away
  out(ms){dur=ms;sp=.6;P=P.map(p=>path({x:p.x,y:p.y,c:p.c,a:p.o,s:p.s},{x:p.x+(Math.random()-.5)*14,y:p.y-H*.35,c:p.c,a:0,s:0},Math.random()*.7));t0=performance.now();return new Promise(r=>{if(res)res();res=r;if(!raf)raf=requestAnimationFrame(loop)})},
  // every square travels to its new place; with nothing on screen yet they grow up from the bottom edge
  to(T,ms,spread){dur=ms;sp=spread;const key=p=>Math.round(p.y/ST())*1e5+p.x;
   if(!P.length)P=T.map(q=>path({x:W/2,y:H+8,c:q.c,a:q.a,s:0},q,Math.max(0,Math.min(1,(H-q.y)/H))));
   else{const A=P.map(p=>({x:p.x,y:p.y,c:p.c,a:p.o,s:p.s})).sort((a,b)=>key(a)-key(b)),B=[...T].sort((a,b)=>key(a)-key(b)),L=Math.max(A.length,B.length);P=[];for(let k=0;k<L;k++)P.push(path(A[k*A.length/L|0],B[k*B.length/L|0],Math.random()*.7))}
   t0=performance.now();return new Promise(r=>{if(res)res();res=r;if(!raf)raf=requestAnimationFrame(loop)})}}}
// hero: the client's flower grows from the ground, holds for a moment, then its squares scatter and land as the photo. Once, then the photo stays
{const box=$('.q-hp'),cv=$('canvas',box),im=$('img',box),wait=ms=>new Promise(r=>setTimeout(r,ms)),load=s=>new Promise(r=>{const m=new Image();m.onload=()=>r(m);m.onerror=()=>r(null);m.src=s});
 let tk=0,done=false;const end=()=>{done=true;box.classList.add('on')};
 const play=async()=>{const my=++tk;try{
  const[f,p]=await Promise.all([load(box.dataset.flower?FLORA[box.dataset.flower]:A['img/flower-linq.webp']),load(im.src)]);if(my!==tk)return;if(!f||!p)return end();
  const dots=Dots(cv);dots.size();const W=cv.clientWidth,H=cv.clientHeight;
  await dots.to(box.dataset.flower?dots.plant(f,H*.94):dots.flower(f,0,W*.86,H*.94),1400,.6);if(my!==tk)return;await wait(700);if(my!==tk)return;
  await dots.to(dots.photo(p,getComputedStyle(im).objectPosition),1300,.55);if(my!==tk)return;end();await wait(400);dots.clear()}catch{end()}};
 if(!IOK)end();
 else{const io=new IntersectionObserver(es=>{if(es[es.length-1].isIntersecting){io.disconnect();play()}},{threshold:.35});io.observe(box);
  let w=innerWidth;addEventListener('resize',()=>{if(innerWidth!==w){w=innerWidth;if(!done){tk++;end();cv.style.display='none'}}})}}
// closing board: one thing at a time, in a set order. The dark card, the two flowers and the results share the board; the results stay put and count to the next one,
// the other three never come back to the box they left. A flower breaks up into a client, who clears away, and grows again in another box; the dark card's words leave one by one, the card closes, and it opens elsewhere with its next line.
if(!RM&&!STILL&&IOK){const M=$('.cta-m'),R=[{"k":26,"s":A["logos/clients/pam.svg"],"n":"PAM","v":"32.37×","l":"ROAS on LinkedIn","h":16},{"k":3,"s":A["logos/clients/wispr-flow.svg"],"n":"Wispr Flow","v":"$1.44M","l":"Influenced revenue","h":16},{"k":16,"s":A["logos/clients/oneleet.svg"],"n":"Oneleet","v":"660","l":"Demos from Google","h":16},{"k":16,"s":A["logos/clients/oneleet.svg"],"n":"Oneleet","v":"$3.7M","l":"Influenced via LinkedIn","h":16},{"k":22,"s":A["logos/clients/linq.svg"],"n":"Linq","v":"4×","l":"Pipeline","h":22},{"k":15,"s":A["logos/clients/serval.svg"],"n":"Serval","v":"40","l":"Demos booked","h":16},{"k":15,"s":A["logos/clients/serval.svg"],"n":"Serval","v":"$619K","l":"Pipeline","h":16},{"k":7,"s":A["logos/clients/tavus.svg"],"n":"Tavus","v":"2.6×","l":"Q2 vs Q1 leads","h":14},{"k":7,"s":A["logos/clients/tavus.svg"],"n":"Tavus","v":"651","l":"Leads in Q2","h":14},{"k":29,"s":A["logos/clients/arini.svg"],"n":"Arini","v":"90+","l":"Qualified demos","h":16},{"k":14,"s":A["logos/clients/delve.svg"],"n":"Delve","v":"$1.2M","l":"Closed-won revenue","h":16}],PP=[[A["people/cta-abdullah.jpg"],"Abdullah Baig","32.37× ROAS · PamHQ"],[A["people/cta-waqas.webp"],"Waqas Khokhar","Founder, ScalixAI"],[A["people/cta-nate.jpg"],"Nate Jones","4× pipeline · Linq"],[A["people/cta-lauren.jpg"],"Lauren Kroeger","40 demos · Serval"],[A["people/cta-matt.jpg"],"Matt Swulinski","$1.44M influenced · Flow"]],wait=ms=>new Promise(r=>setTimeout(r,ms)),IM={},
  FLS={f:[A['img/tile-clematis.webp'],[227,231,246]],o:[A['img/tile-dahlia.webp'],[251,231,228]]},HOME={d:13,f:1,o:15},
  WIDE=[['d',8],['f',6],['d',1],['o',8],['d',15],['f',13],['d',7],['o',10],['d',4],['f',1],['d',13],['o',15]],SMALL=[['d',8],['f',6],['d',13],['o',8],['d',15],['f',1],['d',13],['o',15]],
  load=s=>IM[s]=IM[s]||new Promise(r=>{const m=new Image();m.onload=()=>r(m);m.onerror=()=>r(null);m.src=s});
 const C=[...M.children],GU=C.filter((c,i)=>![0,3,11].includes(i)),ST=[3,11,0].map(i=>C[i]),shown=[1,2,0],small=()=>!C[2].offsetWidth;let on=false,run=false,n=0,q=0,rn=2,step=0,mode=null,at={...HOME};
 // every free box can hold any of the pieces; what a box looks like when it is empty stays with the box
 GU.forEach(c=>{c.classList.remove('pc1','fc','dk');if([1,13].includes(C.indexOf(c)))c.classList.add('w');if(C.indexOf(c)===15)c.classList.add('t');c.classList.add('gu');
  c.innerHTML='<img decoding="async" class="base" alt=""><img decoding="async" class="who" alt=""><p><b></b><span></span></p><div class="dkt"></div><canvas></canvas>'});
 [6,8].forEach(i=>C[i].classList.add('w'));
 const dots=c=>{const d=Dots($('canvas',c),Math.max(3,Math.round(c.clientWidth/55)));d.size();return d},warm=(c,k)=>c.style.setProperty('--warm','rgb('+FLS[k][1]+')');
 // every line is already said elsewhere on the page
 const LN=[['Inside your account, daily','Google Ads · LinkedIn Ads'],['One-week account overhaul','Tracking, copy and CRO'],['Flat fee, no cut of spend','No annual contracts'],['Senior operators on every call','Direct expert access'],['Nine years at Google','Ex-Google judgement'],['One revenue number everyone trusts','CRM and attribution']];let ln=0;
 const say=(c,k)=>{let i=0;const w=s=>s.split(' ').map(x=>'<i><em style="--i:'+(i++)+'">'+x+'</em></i>').join(' ');$('.dkt',c).innerHTML='<b>'+w(LN[k][0])+'</b><span>'+w(LN[k][1])+'</span>'};
 const home=()=>{GU.forEach(c=>c.classList.remove('act','lv','fl','ph','nm','dkc','tx','ty','dko'));at={...HOME};step=0;ln=0;say(C[at.d],0);['f','o'].forEach(k=>{const c=C[at[k]];warm(c,k);$('.base',c).src=FLS[k][0];c.classList.add('act','fl')});C[at.d].classList.add('dkc','tx')};
 const flower=async(k,to)=>{const c=C[at[k]],e=C[to],p=PP[n++%PP.length],f=await load(FLS[k][0]),im=await load(p[0]);if(!f||!im)return wait(500);
  let d=dots(c);const T=d.tile(f,FLS[k][1],1),F=d.photo(im,'50% 0%');d.set(T);await d.to(T,60,.1);c.classList.remove('fl');await wait(260);
  await d.to(F,900,.5);$('.who',c).src=p[0];$('b',c).textContent=p[1];$('p span',c).textContent=p[2];c.classList.add('ph');await wait(280);d.clear();c.classList.add('nm');
  await wait(2600);c.classList.remove('nm');await wait(350);d.set(F);c.classList.remove('ph');await d.out(800);d.clear();c.classList.add('lv');c.classList.remove('act');await wait(600);c.classList.remove('lv');
  at[k]=to;warm(e,k);$('.base',e).src=FLS[k][0];e.classList.add('act');d=dots(e);await wait(200);await d.to(d.tile(f,FLS[k][1],1),1100,.6);e.classList.add('fl');await wait(260);d.clear();await wait(700)};
 const dark=async to=>{const c=C[at.d],e=C[to];c.classList.add('ty');await wait(850);c.classList.add('dko');await wait(700);c.classList.remove('dkc','dko','tx','ty');
  at.d=to;ln=(ln+1)%LN.length;say(e,ln);void e.offsetWidth;e.classList.add('dkc');await wait(450);e.classList.add('tx');await wait(2000)};
 const html=(s,x)=>{const m=s.match(/^([$]?)([0-9.]+)(.*)$/),dec=(m[2].split('.')[1]||'').length;return(m[1]?'<small>$</small>':'')+(parseFloat(m[2])*x).toFixed(dec)+(m[3]==='×'?'<small>×</small>':m[3])};
 const stat=async()=>{const i=q++%ST.length,c=ST[i];do rn=(rn+1)%R.length;while(shown.some(k=>R[k].k===R[rn].k));const r=R[rn],img=$('img',c),b=$('b',c);if(!await load(r.s))return;shown[i]=rn;
  c.classList.add('mv');await wait(260);img.removeAttribute('width');img.src=r.s;img.style.height='calc('+r.h+'*var(--u))';img.alt=r.n;$('span',c).textContent=r.l;b.innerHTML=html(r.v,0);c.classList.remove('mv');
  await new Promise(ok=>{const t0=performance.now(),st=z=>{const k=Math.max(0,Math.min(1,(z-t0)/1100));b.innerHTML=html(r.v,1-Math.pow(1-k,3));if(k<1)requestAnimationFrame(st);else ok()};requestAnimationFrame(st)});
  await wait(900)};
 // the phone board has fewer boxes, so it has its own route; crossing over starts again from the first layout
 const fit=()=>{const s=small();if(s!==mode){mode=s;home()}};
 const loop=async()=>{if(run)return;run=true;await wait(700);while(on){if(document.hidden){await wait(500);continue}fit();const L=mode?SMALL:WIDE,[k,to]=L[step++%L.length];if(k==='d')await dark(to);else{await flower(k,to);if(on)await stat()}}run=false};
 fit();new IntersectionObserver(es=>{on=es[es.length-1].isIntersecting;if(on)loop()},{threshold:.3}).observe(M)}
// the closing section arrives as on the homepage: the heading word by word, the text and buttons after it, then the boxes one by one
if(IOK){const U=[['.fq1',':scope>*',0,.08],['.fi',':scope>*',0,.08],['.ct2',':scope>*',0,.08],['.cta-m',':scope>*','f',.04]].flatMap(([t,s,k,gap])=>$$(t).map(e=>{const L=$$(s,e);L.forEach(x=>{x.dataset.r=k||(x.matches('.h2')?'w':'r')});return{t:e,L,gap}}));
 if(!MO())$$('[data-r]').forEach(e=>delete e.dataset.r);
 else{let Q=[];const flush=()=>{const q=Q.sort((a,b)=>a.t.compareDocumentPosition(b.t)&4?-1:1);Q=[];q.forEach((u,i)=>seq(u.L,Math.min(.6,i*.12),u.gap))},M=new Map(U.map(u=>[u.t,u]));
  MO().inView(U.map(u=>u.t),e=>{const u=M.get(e);if(!u)return;M.delete(e);if(!Q.length)requestAnimationFrame(flush);Q.push(u)},{margin:'0px 0px -16% 0px'})}}
}
