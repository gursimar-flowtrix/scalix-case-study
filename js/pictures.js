(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches||/[?&]still/.test(location.search);
const seen=(els,fn,o={rootMargin:'0px 0px -12% 0px'})=>{const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){io.unobserve(e.target);fn(e.target)}}),o);els.forEach(e=>io.observe(e));return io};
const src=p=>window.PREVIEW?ASSETS[p]:'assets/'+p;
let NP=false; // preview only: show every page as if no client had a photo
let bin=[]; // what the current page has running, stopped when the preview swaps pages
const on=(t,e,f,o)=>{t.addEventListener(e,f,o);bin.push(()=>t.removeEventListener(e,f,o))};

/* top bar: same behaviour as the homepage */
function nav(){
  const nv=$('.nav'),DD=$$('.dd'),bg=$('.burger');
  DD.forEach(d=>{const b=$('.mi',d),set=o=>{d.classList.toggle('open',o);b.setAttribute('aria-expanded',o)};
    d.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){d.classList.remove('shut');b.setAttribute('aria-expanded',true)}});
    d.addEventListener('pointerleave',()=>{set(false);if(d.contains(document.activeElement))document.activeElement.blur()});
    b.addEventListener('click',()=>{const o=!d.classList.contains('open');DD.forEach(x=>x.classList.remove('open'));d.classList.remove('shut');set(o)});
    d.addEventListener('focusout',e=>{if(!d.contains(e.relatedTarget))set(false)});
    d.addEventListener('click',e=>{if(e.target.closest('a')){set(false);d.classList.add('shut')}})});
  addEventListener('keydown',e=>{if(e.key!=='Escape')return;DD.forEach(d=>{d.classList.remove('open');if(d.contains(document.activeElement)){$('.mi',d).focus();d.classList.add('shut')}});nv.classList.remove('open')});
  bg.addEventListener('click',()=>bg.setAttribute('aria-expanded',nv.classList.toggle('open')));
  $('.sheet').addEventListener('click',e=>{if(e.target.closest('a')){nv.classList.remove('open');bg.setAttribute('aria-expanded',false)}});
  let y=scrollY,from=y;
  addEventListener('scroll',()=>{const n=Math.max(0,scrollY),busy=nv.classList.contains('open')||$('.dd.open,.dd:hover',nv);
    if((n>y)!==(y>from))from=y;if(n>y&&n>240&&n-from>24&&!busy)nv.classList.add('up');else if(n<y&&from-n>24||n<240)nv.classList.remove('up');y=n},{passive:true});
}

/* ---------- the picture ----------
   One animation everywhere, same as the homepage testimonials: small squares gather into a client's flower,
   hold for a moment, then scatter and land as the client's photo. When a client has no photo the squares land
   as their headline result instead and the flower's stem stays standing under it. */
const IMG={},load=s=>IMG[s]||(IMG[s]=new Promise(r=>{const i=new Image;i.onload=()=>r(i);i.onerror=()=>r(null);i.src=s}));
const flora=k=>load(FLORA[k]),NECK={anemone:.64,mint:.64,coral:.7,dahlia:.67,peony:.7,blue:.765,clematis:.765}; // the row where the stem runs clear of the petals
const LEAFY={coral:1,dahlia:1,peony:1}; // leaf on the left; the others carry it on the right
// stem and leaf, told apart from petals that hang past the neck by colour
const stemmy=(k,r,g,b,rn,neck)=>rn>=neck&&r*.3+g*.59+b*.11<172&&(k==='peony'?g>b*1.08:k==='coral'||k==='dahlia'?g>r*.86:Math.max(r,g)>b*1.1);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const shot=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';draw(x);return x.getImageData(0,0,w,h).data};
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
// a square is [x,y,size,r,g,b], x and y at its centre
const S={
  flower(k,m,W,H,st){let rows=Math.floor(H*.95/st),cols=Math.round(rows*m.width/m.height);if(cols*st>W*.9){cols=Math.floor(W*.9/st);rows=Math.round(cols*m.height/m.width)}
    const d=shot(cols,rows,x=>x.drawImage(m,0,0,cols,rows)),o=[];let s=0,n=0;for(let q=0;q<cols;q++)if(d[((rows-2)*cols+q)*4+3]>120){s+=q;n++}
    const x0=(W-cols*st)/2,y0=H-rows*st,neck=Math.round(rows*NECK[k]);
    for(let r=0;r<rows;r++)for(let q=0;q<cols;q++){const i=(r*cols+q)*4,a=d[i+3];if(a<50)continue;const z=[x0+(q+.5)*st,y0+(r+.5)*st,a>190?st-1:a>110?st*.62:st*.36,d[i],d[i+1],d[i+2]];z.stem=stemmy(k,d[i],d[i+1],d[i+2],r,neck);o.push(z)}
    o.x0=x0;o.y0=y0;o.cols=cols;o.rows=rows;o.neck=neck;o.stem=x0+((n?s/n:cols/2)+.5)*st;return o},
  photo(im,pos,W,H,st){const C=Math.ceil(W/st),R=Math.ceil(H/st),v=pos.split(' ').map(q=>parseFloat(q)/100),iw=im.naturalWidth,ih=im.naturalHeight,s=Math.max(W/iw,H/ih),w=C*st/s,h=R*st/s;
    let d;try{d=shot(C,R,x=>x.drawImage(im,(iw-W/s)*v[0],(ih-H/s)*v[1],Math.min(w,iw),Math.min(h,ih),0,0,C,R))}catch{d=new Uint8ClampedArray(C*R*4).fill(214)} // opened straight from disk, where browsers will not read a photo's colours
    const o=[];
    for(let r=0;r<R;r++)for(let q=0;q<C;q++){const i=(r*C+q)*4;o.push([(q+.5)*st,(r+.5)*st,st-1,d[i],d[i+1],d[i+2]])}return o},
  // the result is cut from the client's own petals; pale petals are deepened towards the client's colour so it always reads
  result(k,m,text,acc,W,H,st){const f=S.flower(k,m,W,H,st),t=text.split(' ')[0],C=Math.floor(W/st),R=Math.floor(H/st),F='"Instrument Sans",sans-serif',mx=document.createElement('canvas').getContext('2d');mx.font='700 100px '+F;mx.letterSpacing='-2px';
    const mw=mx.measureText(t).width,fs=Math.min(W*.84/mw*100,H*.46),Z=6,cy=Math.round(H*.4/st),a=shot(C*Z,R*Z,x=>{x.font=`700 ${fs*Z/st}px ${F}`;x.letterSpacing=-.02*fs*Z/st+'px';x.textAlign='center';x.textBaseline='alphabetic';x.fillText(t,C*Z/2,(cy+Math.round(fs*.36/st))*Z)});
    const p=shot(C,R,x=>{const w=mw*fs/100/st*1.06,h=w*.62;x.drawImage(m,m.width*.1,m.height*.06,m.width*.8,m.height*.5,(C-w)/2,cy-h/2,w,h)}),A=hex(acc).map(q=>q*.8),o=[];let low=0;
    for(let r=0;r<R;r++)for(let q=0;q<C;q++){let c=0;for(let y=0;y<Z;y++)for(let x=0;x<Z;x++)c+=a[((r*Z+y)*C*Z+q*Z+x)*4+3];c/=Z*Z*255;if(c<.22)continue;const i=(r*C+q)*4,v=p[i+3]>120?[p[i],p[i+1],p[i+2]]:A,l=(v[0]*.3+v[1]*.59+v[2]*.11)/255,g=Math.max(.12,Math.min(.92,(l-.3)/.4));
      low=Math.max(low,r);o.push([(q+.5)*st,(r+.5)*st,c>.62?st-1:c>.4?st*.68:st*.42,...v.map((e,j)=>e+(A[j]*(.86+l*.3)-e)*g)])}
    // the stem as far as the neck, then the same squares carried up to the figure
    const top=f.filter(e=>e.stem),y1=Math.min(...top.map(e=>e[1])),side=LEAFY[k]?1:-1,row=[];top.filter(e=>Math.abs(e[1]-y1)<1).sort((a,b)=>(b[0]-a[0])*side).every((e,i,q)=>!i||Math.abs(q[i-1][0]-e[0])<st*1.5?row.push(e):false);
    const mid=row.reduce((t,e)=>t+e[0],0)/row.length,dx=Math.round((W/2-mid)/st)*st;
    for(let y=y1-st;y>(low+1.6)*st;y-=st)row.forEach(e=>o.push([e[0]+dx,y,e[2],e[3],e[4],e[5]]));top.forEach(e=>o.push([e[0]+dx,...e.slice(1)]));o.low=low;return o}};
function Flock(cv){const g=cv.getContext('2d');let W=0,H=0,D=1,im,buf,P=[],raf=0,t0=0,dur=1,sp=.5,res=null;
  const ez=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,key=p=>Math.round(p[1]/7)*1e5+p[0];
  const path=(a,b,d)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,m=(Math.random()-.5)*Math.min(l*.35,90);return{a,b,d,cx:(a[0]+b[0])/2-dy/l*m,cy:(a[1]+b[1])/2+dx/l*m,n:[...b]}};
  const draw=()=>{const w=cv.width,h=cv.height;buf.fill(0);for(const{n}of P){if(n[2]<.4)continue;const s=Math.max(1,Math.round(n[2]*D)),x0=Math.round((n[0]-n[2]/2)*D),y0=Math.round((n[1]-n[2]/2)*D),c=0xff000000|n[5]<<16|n[4]<<8|n[3];
    for(let y=Math.max(0,y0),Y=Math.min(h,y0+s);y<Y;y++)for(let x=Math.max(0,x0),X=Math.min(w,x0+s);x<X;x++)buf[y*w+x]=c}g.putImageData(im,0,0)};
  const loop=t=>{raf=0;const e=Math.min(1,Math.max(0,t-t0)/dur);for(const p of P){const k=ez(Math.max(0,Math.min(1,(e-p.d*sp)/(1-sp)))),u=1-k,{a,b,n}=p;n[0]=u*u*a[0]+2*u*k*p.cx+k*k*b[0];n[1]=u*u*a[1]+2*u*k*p.cy+k*k*b[1];for(let i=2;i<6;i++)n[i]=a[i]+(b[i]-a[i])*k}
    draw();if(e<1)raf=requestAnimationFrame(loop);else if(res){const r=res;res=null;r()}};
  return{get n(){return P.length},get W(){return W},get H(){return H},
    size(){const w=cv.clientWidth,h=cv.clientHeight,d=w*h>5e5?1:Math.min(2,devicePixelRatio||1);if(w===W&&h===H&&d===D)return false;W=w;H=h;D=d;cv.width=Math.max(1,Math.round(W*D));cv.height=Math.max(1,Math.round(H*D));im=g.createImageData(cv.width,cv.height);buf=new Uint32Array(im.data.buffer);return true},
    set(T){P=T.map(q=>path(q,q,0));draw()},wipe(){g.clearRect(0,0,cv.width,cv.height)},stop(){cancelAnimationFrame(raf);raf=0;res=null},
    to(T,ms,spread){dur=ms;sp=spread;
      if(!P.length)P=T.map(q=>path([W/2,H+8,0,q[3],q[4],q[5]],q,Math.max(0,Math.min(1,(H-q[1])/H))));
      else{const A=P.map(p=>[...p.n]).sort((a,b)=>key(a)-key(b)),B=[...T].sort((a,b)=>key(a)-key(b)),L=Math.max(A.length,B.length);P=[];for(let k=0;k<L;k++)P.push(path(A[k*A.length/L|0],B[k*B.length/L|0],Math.random()*.7))}
      t0=performance.now();return new Promise(r=>{if(res)res();res=r;if(!raf)raf=requestAnimationFrame(loop)})}}}
const grain=(w,photo)=>photo?(w<300?5:w<620?7:9):(w<200?3:w<340?4:w<480?5:w<700?6:8);

/* one picture tile. rest(): the flower stands and waits. play(): it turns into the photo or the result */
function tile(box){if(box.tile)return box.tile;
  const cv=$('canvas',box),fk=Flock(cv),k=box.dataset.f,np=box.classList.contains('np'),ph=np?null:$('.pho',box);let tk=0,done=false;
  const acc=getComputedStyle(box).getPropertyValue('--a').trim(),st=()=>grain(box.clientWidth,!np);
  const land=async m=>{if(np&&box.classList.contains('tph'))return S.flower(k,m,fk.W,fk.H,st()); // beside a quote the figures are already listed, so the flower simply stays
    if(np){await document.fonts.load('700 40px "Instrument Sans"','0').catch(()=>{});const T=S.result(k,m,box.dataset.v,acc,fk.W,fk.H,st());box.style.setProperty('--ly',(T.low+1)*st()+'px');return T}await ph.decode().catch(()=>{});return S.photo(ph,getComputedStyle(ph).objectPosition,fk.W,fk.H,st())};
  const end=()=>{done=true;box.classList.add('lit')};
  const api={np,get done(){return done},
    async rest(){const m=await flora(k);if(tk||done||!m||!box.clientWidth)return;fk.size();fk.set(S.flower(k,m,fk.W,fk.H,st()))},
    async still(){tk++;const m=await flora(k);if(!box.clientWidth)return;fk.size();if(np)fk.set(await land(m));end()},
    // from: the squares already on screen (the last client's photo); rise: grow the flower from the ground first
    async play({from,rise,hold=200}={}){const my=++tk;done=false;box.classList.remove('lit');
      try{const m=await flora(k);if(!m)return end();const n=fk.size();const f=S.flower(k,m,fk.W,fk.H,st());
        if(from)fk.set(from);if(from||rise){await fk.to(f,1300,.6);if(my!==tk)return;await wait(600)}else{if(n||!fk.n)fk.set(f);await wait(hold)}if(my!==tk)return;
        const T=api.last=await land(m);if(my!==tk)return;await fk.to(T,1200,.55);if(my!==tk)return;end();if(!np){await wait(280);if(my===tk)fk.wipe()}}catch{end()}},
    // morph: from one client's finished picture straight to this one, quick enough to follow the pointer
    async morph(from){const my=++tk;done=false;box.classList.remove('lit');try{const m=await flora(k);if(!m||my!==tk)return end();fk.size();const T=api.last=await land(m);if(my!==tk)return;fk.set(from&&from.length?from:S.flower(k,m,fk.W,fk.H,st()));await fk.to(T,620,.45);if(my!==tk)return;end();if(!np){await wait(280);if(my===tk)fk.wipe()}}catch{end()}},
    squares(){return np?api.last||null:S.photo(ph,getComputedStyle(ph).objectPosition,box.clientWidth,box.clientHeight,st())}};
  box.classList.toggle('lf',!!LEAFY[k]);const ro=new ResizeObserver(()=>{if(!box.clientWidth)return;if(done){if(np)api.still()}else if(!tk&&fk.n)api.rest()});ro.observe(box);bin.push(()=>{ro.disconnect();fk.stop();tk++});
  return box.tile=api}
window.TILE=tile; // the listing page (listing.js) drives its own pictures
/* tiles stand as flowers until they are read, then turn, a beat apart */
function pictures(root){
  const T=$$('.px',root).filter(b=>!b.closest('.stg,.tb,.l-pv,[data-own]'));if(RM){T.forEach(b=>tile(b).still());return}
  const near=seen(T.filter(b=>!b.classList.contains('dh-p')),b=>tile(b).rest(),{rootMargin:'400px 0px'});let line=0;
  const go=seen(T,b=>{const hero=b.classList.contains('dh-p'),now=performance.now();line=Math.max(line+130,now);setTimeout(()=>tile(b).play(hero?{rise:true}:{hold:260}),line-now)},{threshold:.35});bin.push(()=>{near.disconnect();go.disconnect()})}

/* a frame that several clients take turns in: garden card and the rows opening */
function Frame(el){const t=$('.gd-t',el),ph=$('.pho',t),fk=Flock($('canvas',t)),b=$('.plq b',el),s=$('.plq span',el);
  return{t,ph,fk,
    fill(a){const np=!a.dataset.p||NP;el.classList.toggle('np',np);el.style.cssText=el.style.cssText.replace(/--[ta]:[^;]+;?/g,'')+a.getAttribute('style');t.classList.remove('lit');fk.size();fk.wipe();if(!np){ph.src=src(a.dataset.p);ph.style.objectPosition=a.dataset.pos}b.textContent=np?a.dataset.n:a.dataset.v;s.textContent=a.dataset.l;return np},
    async land(a,st){const m=await flora(a.dataset.f),W=t.clientWidth,H=t.clientHeight;if(!a.dataset.p||NP){await document.fonts.load('700 40px "Instrument Sans"','0').catch(()=>{});return S.result(a.dataset.f,m,a.dataset.v,getComputedStyle(a).getPropertyValue('--a').trim(),W,H,st||grain(W,false))}
      const im=await load(src(a.dataset.p));return S.photo(im,a.dataset.pos,W,H,st||grain(W,true))}}}

/* A. the garden: one flower per case study. The one being read turns into its client, standing on its own stem */
function garden(root){
  const gd=$('.gd',root);if(!gd)return;
  const sc=$('.gd-s',gd),cv=$('.gd-g',gd),g=cv.getContext('2d'),A=$$('li a',gd),card=$('.gd-c',gd),fr=Frame(card),fly=Flock($('.gd-f',gd));
  const C=4,F=A.map((a,i)=>({a,k:a.dataset.f,h:+a.dataset.h,ph:i*1.7,f:0,cut:0,px:[]}));let W,H,D,cur=-1,live=false,t0=0,held=false,ready=false,img,buf,tk=0,busy=false;const pics={};
  const wide=()=>innerWidth>1100;
  Promise.all([...new Set(F.map(f=>f.k))].map(async k=>pics[k]=await flora(k))).then(()=>{ready=true;size();t0=performance.now();if(RM){t0=-1e9;set(3)}else loop()});
  const size=()=>{if(!ready)return;const ul=$('ul',gd),u=parseFloat(getComputedStyle(ul).height)/(wide()?540:480);W=ul.offsetWidth;H=Math.round(ul.offsetHeight-64*u);D=Math.min(2,devicePixelRatio||1);
    cv.width=Math.floor(W*D);cv.height=Math.floor(H*D);cv.style.width=W+'px';cv.style.height=H+'px';img=g.createImageData(cv.width,cv.height);buf=new Uint32Array(img.data.buffer);fly.size();
    const plot=W/F.length,room=H-12*u;
    F.forEach(f=>{const p=pics[f.k];if(!p)return;const tall=Math.round(room*(.42+.58*f.h)/C),cols=Math.round(Math.min(plot*1.95,190*u)/C),rows=Math.round(cols*p.height/p.width),d=shot(cols,rows,x=>x.drawImage(p,0,0,cols,rows));
      f.cx=plot*(F.indexOf(f)+.5);f.tall=tall;f.rows=rows;f.cols=cols;f.px=[];
      // every flower stands in the middle of its plot, whatever way its stem leans
      let s=0,n=0;for(let q=0;q<cols;q++)if(d[((rows-2)*cols+q)*4+3]>120){s+=q;n++}f.stem=n?s/n:cols/2;f.neck=Math.round(rows*NECK[f.k]);
      for(let r=0;r<rows;r++)for(let q=0;q<cols;q++){const o=(r*cols+q)*4,al=d[o+3];if(al<50)continue;f.px.push([q,r,d[o],d[o+1],d[o+2],al>190?3:al>110?2:1,stemmy(f.k,d[o],d[o+1],d[o+2],r,f.neck)])}
      // short pictures get a longer stem
      const foot=f.px.filter(e=>e[1]===rows-2&&Math.abs(e[0]-f.stem)<3);for(let r=rows;r<tall;r++)foot.forEach(e=>f.px.push([e[0],r,e[2],e[3],e[4],e[5],true]));f.top=H-tall*C});
    if(cur>=0){place();rest()}if(t0)paint(performance.now())};
  const bloom=f=>{const x0=Math.round(f.cx/C-f.stem);return f.px.filter(e=>!e[6]).map(e=>[(x0+e[0]+.5)*C,f.top+(e[1]+.5)*C,e[5],e[2],e[3],e[4]])};
  function paint(t){buf.fill(0);const w=cv.width,h=cv.height,s=C*D;
    F.map((f,i)=>i).sort((a,b)=>(a===cur)-(b===cur)||F[b].h-F[a].h).forEach(i=>{const f=F[i];if(!f.px.length)return;const age=RM?1:Math.max(0,Math.min(1,(t-t0-120-i*70)/900)),up=1-Math.pow(1-age,3);if(!up)return;
      const goal=i===cur?1:0;f.f+=(goal-f.f)*(RM?1:.34);const pale=.52*(1-f.f),drop=Math.round((1-up)*f.tall),x0=Math.round(f.cx/C-f.stem);
      for(const e of f.px){if(f.cut&&!e[6])continue;const y=e[1]+drop;if(y>=f.tall)continue;const lift=1-e[1]/f.tall,bend=RM||i===cur?0:Math.round(Math.sin(t/900+f.ph+e[1]*.03)*lift*lift*1.5);
        const X=Math.round((x0+e[0]+bend)*s),Y=Math.round((H-(f.tall-y)*C)*D),k=Math.round(e[5]*D),o=Math.round((3-e[5])*D/2),col=0xff000000|(e[4]+(255-e[4])*pale)<<16|(e[3]+(255-e[3])*pale)<<8|(e[2]+(255-e[2])*pale);
        for(let yy=Math.max(0,Y+o);yy<Math.min(h,Y+o+k);yy++)for(let xx=Math.max(0,X+o);xx<Math.min(w,X+o+k);xx++)buf[yy*w+xx]=col}});
    g.putImageData(img,0,0)}
  let raf,last=0;const loop=t=>{raf=requestAnimationFrame(loop);if(!live||!t||t-last<66)return;last=t;paint(t)};
  let cx=0,cy=0;const place=()=>{const f=F[cur],cw=card.offsetWidth,ch=card.offsetHeight,lo=wide()?0:sc.scrollLeft,hi=wide()?W:sc.scrollLeft+sc.clientWidth;
    cx=Math.round(Math.max(lo+12,Math.min(hi-cw-12,f.cx-cw/2)));cy=Math.round(Math.max(8,Math.min(H-ch-64,f.top+f.neck*C*.5-ch/2)));card.style.translate=`${cx}px ${cy}px`};
  // squares land inside the card's picture, one pixel in from its frame
  const at=T=>T.map(e=>[e[0]+cx+1,e[1]+cy+1,...e.slice(2)]);
  const done=async(a,np,my)=>{if(np)fr.fk.set(await fr.land(a));if(my!==tk)return;fr.t.classList.add('lit');await wait(np?0:280);if(my===tk)fly.wipe()};
  const rest=async()=>{const my=++tk,a=A[cur];fly.stop();F.forEach((f,i)=>f.cut=i===cur);const np=fr.fill(a);card.classList.add('open');gd.classList.add('go');await load(np?FLORA[a.dataset.f]:src(a.dataset.p));await done(a,np,my);if(RM)paint(0)};
  const set=async i=>{if(i===cur||!ready)return;const my=++tk,was=cur;cur=i;busy=true;A.forEach((a,k)=>a.classList.toggle('on',k===i));
    if(RM){place();return rest()}
    const a=A[i],f=F[i];F.forEach(x=>x.cut=0);card.classList.remove('open');fr.t.classList.remove('lit');
    if(was<0||!fly.n)await wait(620);else await fly.to(bloom(f),720,.4);if(my!==tk)return;
    fly.set(bloom(f));f.cut=1;paint(performance.now());const np=fr.fill(a);place();card.classList.add('open');gd.classList.add('go');
    const T=at(await fr.land(a));if(my!==tk)return;await fly.to(T,1100,.5);if(my!==tk)return;await done(a,np,my);busy=false};
  A.forEach((a,i)=>{let h;on(a,'pointerenter',e=>{if(e.pointerType==='mouse'){held=true;h=setTimeout(()=>set(i),120)}});on(a,'pointerleave',()=>clearTimeout(h));on(a,'focus',()=>{held=true;set(i)});on(a,'blur',()=>held=false)});
  on(gd,'pointerleave',()=>held=false);
  const io=new IntersectionObserver(e=>live=e[0].isIntersecting,{threshold:.2});io.observe(gd);on(window,'resize',size);
  let rest0=0;const tick=RM?0:setInterval(()=>{if(!ready||!live||held||busy||document.hidden||performance.now()-t0<1500)return;if(cur>=0&&performance.now()-rest0<3400)return;
    const vis=F.map((_,i)=>i).filter(i=>wide()||F[i].cx>sc.scrollLeft+40&&F[i].cx<sc.scrollLeft+sc.clientWidth-40);if(!vis.length)return;const n=cur<0?vis[Math.min(3,vis.length-1)]:vis[(vis.indexOf(cur)+(vis.length>6?5:1))%vis.length];set(n).then(()=>rest0=performance.now())},200);
  bin.push(()=>{tk++;cancelAnimationFrame(raf);clearInterval(tick);io.disconnect();fly.stop()});
}

/* B. the stage: one story open, the others wait as strips. Opening one runs the picture */
function stage(root){
  const st=$('.stg',root);if(!st)return;const L=$$(':scope>li',st),T=L.map(l=>tile($('.px',l)));let i=0,live=false,hold=false,over=false,el=0,last=0,raf;
  const go=(n,user)=>{if(n===i&&T[i].done)return;const old=T[i].done&&!T[i].np?T[i].squares():null;L[i].classList.remove('on');$('.sp-t',L[i]).setAttribute('aria-expanded',false);i=(n+L.length)%L.length;L[i].classList.add('on');$('.sp-t',L[i]).setAttribute('aria-expanded',true);el=0;if(user)hold=true;RM?T[i].still():T[i].play({from:old,rise:true})};
  L.forEach((l,n)=>on($('.sp-t',l),'click',()=>{if(n!==i){go(n,true);const a=$('.sp .btn',l);a&&a.focus({preventScroll:true})}}));
  if(RM)return void T[0].still();
  on(st,'pointerenter',()=>over=true);on(st,'pointerleave',()=>over=false);
  let begun=false;const io=new IntersectionObserver(e=>{live=e[0].isIntersecting;if(live&&!begun){begun=true;T[0].play({rise:true})}},{threshold:.35});io.observe(st);
  const f=t=>{raf=requestAnimationFrame(f);const d=t-last;last=t;if(!live||hold||over||d>200||st.contains(document.activeElement))return;el+=d;if(el>9000)go(i+1)};raf=requestAnimationFrame(f);bin.push(()=>{cancelAnimationFrame(raf);io.disconnect()});
}

/* C. the rows opening: clients take turns in the frame at the top of the photo column */
function cycle(root){
  const el=$('.cyc',root);if(!el)return;const fr=Frame(el),A=$$('a',el);let i=-1,live=false,tk=0;bin.push(()=>{tk++;fr.fk.stop()});
  if(RM){(async()=>{const np=fr.fill(A[0]);fr.fk.size();if(np)fr.fk.set(await fr.land(A[0]));else await load(src(A[0].dataset.p));fr.t.classList.add('lit');el.classList.add('open')})();return}
  const io=new IntersectionObserver(e=>live=e[0].isIntersecting,{threshold:.25});io.observe(el);bin.push(()=>io.disconnect());const my=tk;
  (async()=>{while(my===tk){if(!live||document.hidden){await wait(300);continue}
    i=(i+1)%A.length;const a=A[i],m=await flora(a.dataset.f);el.classList.remove('open');fr.t.classList.remove('lit');fr.fk.size();const st=grain(fr.t.clientWidth,true);
    el.style.setProperty('--t',getComputedStyle(a).getPropertyValue('--t'));await fr.fk.to(S.flower(a.dataset.f,m,fr.fk.W,fr.fk.H,st),1400,.6);if(my!==tk)return;await wait(700);if(my!==tk)return;
    const T=await fr.land(a),keep=fr.fk;const np=!a.dataset.p||NP;if(!np){fr.ph.src=src(a.dataset.p);fr.ph.style.objectPosition=a.dataset.pos;await fr.ph.decode().catch(()=>{})}
    el.classList.toggle('np',np);$('.plq b',el).textContent=np?a.dataset.n:a.dataset.v;$('.plq span',el).textContent=np?a.dataset.l:a.dataset.l+' · '+a.dataset.n;
    await keep.to(T,1300,.55);if(my!==tk)return;fr.t.classList.add('lit');el.classList.add('open');await wait(280);if(!np)keep.wipe();await wait(4200)}})();
}

/* the board keeps its rhythm (1, 3, 2, 3, 2 ...) whatever the filter leaves, and a flower takes any gap */
function board(root){
  const gr=$('.ca .board',root);if(!gr)return;const cards=$$('.story',gr),B=$$('.sg1 button',root),mix=gr.classList.contains('b-garden'),rowsy=gr.classList.contains('b-rows');let key='';
  const filler=n=>{const x=document.createElement('div');x.className='cc-x';x.setAttribute('aria-hidden','true');x.style.cssText=`grid-column:span ${n};--t:#E2F2ED`;const im=new Image;im.src=src('flora/mint.webp');im.alt='';x.append(im);gr.append(x)};
  const lay=()=>{$$('.cc-x',gr).forEach(x=>x.remove());const show=cards.filter(c=>{const o=key?c.dataset.ch.split(' ').includes(key):!('lead'in c.dataset);c.hidden=!o;return o});if(rowsy)return;
    if(!mix){const n=innerWidth>1100?3:2,r=show.length%n;if(r&&innerWidth>700)filler((n-r)*(6/n));return}
    const wide=innerWidth>1100,one=innerWidth<=700,kind=(c,k)=>{c.classList.remove('k-f','k-w','k-s');c.classList.add('k-'+k)};let i=0,gap=0;
    if(show[0])kind(show[i++],'f');
    if(one)for(;i<show.length;i++)kind(show[i],i%3===1?'w':'s');
    else if(!wide){const left=show.length-1;for(;i<show.length;i++)kind(show[i],Math.floor((i-1)/2)%2?'w':'s');gap=left%2?3:0}
    else for(let r=0;i<show.length;r++){const n=r%2?2:3,row=show.slice(i,i+n);row.forEach(c=>kind(c,n===3?'s':'w'));i+=n;gap=(n-row.length)*(6/n)}
    if(gap&&!one)filler(gap)};
  B.forEach(b=>on(b,'click',()=>{if(b.dataset.k===key)return;key=b.dataset.k;B.forEach(x=>x.setAttribute('aria-pressed',x===b));
    if(document.startViewTransition&&!RM){cards.forEach(c=>c.style.viewTransitionName='c-'+c.dataset.s);const v=document.startViewTransition(lay);v.finished.finally(()=>cards.forEach(c=>c.style.viewTransitionName=''))}else lay()}));
  let w=innerWidth;on(window,'resize',()=>{if(innerWidth!==w){w=innerWidth;lay()}});if(innerWidth<=1100||!mix)lay();
}

function quotes(root){
  const P=$$('.tb',root),T=$$('.tt button',root);if(!T.length)return;const X=P.map(p=>tile($('.px',p)));let i=0,p=0,live=false,hold=false,last=0,raf;const DUR=9000;
  const go=(n,user)=>{const old=X[i].done&&!X[i].np?X[i].squares():null;T[i].classList.remove('on');T[i].setAttribute('aria-selected',false);P[i].hidden=true;i=(n+T.length)%T.length;T[i].classList.add('on');T[i].setAttribute('aria-selected',true);P[i].hidden=false;p=0;RM?X[i].still():X[i].play({from:old,rise:true});if(user)hold=true};
  T.forEach((b,n)=>{on(b,'click',()=>go(n,true));on(b,'keydown',e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){go(i+d,true);T[i].focus()}})});
  if(RM)return void X[0].still();const tw=$('.tw',root);let begun=false;on(tw,'pointerenter',()=>live=false);on(tw,'pointerleave',()=>live=true);const io=new IntersectionObserver(e=>{live=e[0].isIntersecting;if(live&&!begun){begun=true;X[0].play({rise:true})}},{threshold:.4});io.observe(tw);
  const f=t=>{raf=requestAnimationFrame(f);const d=t-last;last=t;if(!live||hold||d>200){if(hold)T[i].style.setProperty('--p',1);return}p+=d/DUR;T[i].style.setProperty('--p',Math.min(1,p));if(p>=1)go(i+1)};raf=requestAnimationFrame(f);bin.push(()=>{cancelAnimationFrame(raf);io.disconnect()});
}

/* reading: the contents list follows, and the strategy rail fills */
function reading(root){
  if($('.lq'))return;      // that page marks its own list
  const S=$$('.as',root),L=$$('.tc li a',root),ab=$('.tc .ab',root),R=$$('.steps',root),bar=$('.tc nav',root);if(!S.length)return;let cur=-1;
  R.forEach(r=>{const l=r.lastElementChild;r.style.setProperty('--tail',0)});
  const f=()=>{const line=innerHeight*.34;let n=0;S.forEach((s,i)=>{if(s.getBoundingClientRect().top<line)n=i});if(innerHeight+scrollY>=document.documentElement.scrollHeight-4)n=S.length-1;
    if(n!==cur){cur=n;L.forEach((a,i)=>{a.classList.toggle('on',i===n);i===n?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current')});ab.style.transform=`translateY(${L[n].offsetTop}px)`;if(innerWidth<=1100)bar.scrollTo({left:L[n].offsetLeft-20,behavior:RM?'auto':'smooth'})}
    R.forEach(r=>{const li=$$(':scope>li',r),last=li[li.length-1],b=r.getBoundingClientRect();r.style.setProperty('--tail',Math.max(0,last.offsetHeight-14));const len=last.offsetTop,at=innerHeight*.62-b.top;r.style.setProperty('--p',RM?1:Math.max(0,Math.min(1,at/Math.max(1,len))).toFixed(4));li.forEach(x=>x.classList.toggle('on',RM||at>=x.offsetTop))})};
  f();on(window,'scroll',f,{passive:true});on(window,'resize',f);
  if(window.PREVIEW)$$('.vd button',root).forEach(b=>{const a=document.createElement('a');a.className='vd-p';a.href='https://www.youtube.com/watch?v='+b.closest('.vd').dataset.yt;a.target='_blank';a.rel='noopener';a.setAttribute('aria-label',b.getAttribute('aria-label')+' (opens YouTube)');a.append(...b.childNodes);b.replaceWith(a)});
  $$('.vd button',root).forEach(b=>on(b,'click',()=>{const v=b.closest('.vd').dataset.yt,i=document.createElement('iframe');i.src=`https://www.youtube.com/embed/${v}?autoplay=1`;i.allow='autoplay; fullscreen; picture-in-picture';i.allowFullscreen=true;i.title=b.getAttribute('aria-label');const d=document.createElement('div');d.style.cssText='position:relative;aspect-ratio:16/9';d.append(i);b.replaceWith(d)}));
}

function init(root){
  if(NP)$$('.px',root).forEach(b=>b.classList.add('np'));
  garden(root);stage(root);cycle(root);board(root);pictures(root);quotes(root);reading(root);
  const b=seen($$('.xg,.pcs',root),e=>e.classList.add('in'),{rootMargin:'0px 0px -22% 0px'});bin.push(()=>b.disconnect());
  // the photo of the card you press becomes the photo of its page
  on(root,'click',e=>{const c=e.target.closest('.story');if(c&&e.target.closest('a')){const p=$('.cc-p',c);const h=$('.dh-p',root);if(h)h.style.viewTransitionName='none';p.style.viewTransitionName='case-photo'}},true);
}

nav();
if(!window.PREVIEW)init($('main'));
else{ // single-file preview: pages are templates, links swap them
  const app=$('#app'),fill=r=>$$('[data-src]',r).forEach(i=>{i.src=ASSETS[i.dataset.src];i.removeAttribute('data-src')});fill(document);
  const LAY=['garden','stage','rows'],bar=$('.rvw'),RB=$$('[data-lay]',bar),RP=$('.rv-p',bar);let lay='garden';
  const show=s=>{if(LAY.includes(s))lay=s;RB.forEach(b=>b.setAttribute('aria-pressed',b.dataset.lay===s));const t=$('#p-'+(LAY.includes(s)?'layout-'+s:s));bin.forEach(f=>f());bin=[];const n=t.content.cloneNode(true);fill(n);app.replaceChildren(n);document.title=t.dataset.title;$('.nav').classList.remove('up');scrollTo({top:0,behavior:'instant'});init(app.firstElementChild)};
  // one plain #name per page, so a link to a single case study can be shared
  const slug=()=>{const h=location.hash.slice(1).replace(/[^a-z0-9-]/g,'');return h&&(LAY.includes(h)||$('#p-'+h))?h:lay},pos={};let now=slug(),fwd=false;show(now);
  try{history.scrollRestoration='manual'}catch{}
  addEventListener('hashchange',()=>{const s=slug(),y=fwd?0:pos[s]||0;fwd=false;if(s===now)return;now=s;const f=()=>{show(s);scrollTo({top:y,behavior:'instant'})};document.startViewTransition&&!RM?document.startViewTransition(f):f()});
  RB.forEach(b=>b.addEventListener('click',()=>{if(b.dataset.lay===now)return;pos[b.dataset.lay]=0;location.hash=b.dataset.lay}));
  RP.addEventListener('click',()=>{NP=!NP;RP.setAttribute('aria-checked',!NP);const y=scrollY;show(now);scrollTo({top:y,behavior:'instant'})});
  document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a||e.metaKey||e.ctrlKey)return;const h=a.getAttribute('href'),m=h.match(/^([a-z0-9-]+)\.html$/);
    if(m){const to=m[1]==='index'?lay:m[1];e.preventDefault();pos[now]=scrollY;if(to===now)return scrollTo({top:0,behavior:RM?'auto':'smooth'});fwd=true;location.hash=to}
    else if(h[0]==='#'){const t=document.getElementById(h.slice(1));if(t){e.preventDefault();t.scrollIntoView({behavior:RM?'auto':'smooth'})}}});
}
})();
