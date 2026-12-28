{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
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
nav();
}
