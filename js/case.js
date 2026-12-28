/* One case study: the strategy that opens with the scroll, the share buttons, the video and the row of more case studies */
{
  const all = (s, r = document) => [...r.querySelectorAll(s)];
  // strategy: the scroll opens the steps and draws their pictures
  all('.q-st').forEach(w => {
    const g = w.firstElementChild, li = all('.stp>li', g), h3 = li.map(l => l.querySelector('h3')), txt = li.map(l => l.querySelector('.stb .tx')), home = li.map(l => l.querySelector('.vz')), pic = home.map(z => z.firstElementChild);
    const N = li.length, pan = g.querySelector('.stv'), card = pan.firstElementChild, still = matchMedia('(prefers-reduced-motion:reduce)'), clamp = v => Math.max(0, Math.min(1, v));
    // what a picture is drawn with, in order: pairs of squares for the budget that moves, else squares or rows one by one
    const beats = pic.map(p => { const a = all('.q-a i', p), b = all('.q-b i', p); return a.length ? a.map((x, i) => [x, b[i]]) : all('.sqs i', p).length ? all('.sqs i', p).map(x => [x]) : all('li,.v-q,dl div', p).map(x => [x]); });
    const had = pic.map(() => -1), draw = (k, p) => { const B = beats[k], n = Math.round(clamp(p / .6) * B.length); if (n === had[k]) return; had[k] = n; B.forEach((x, i) => x.forEach(e => e.classList.toggle('dn', i < n))); };
    let pin = false, at = -1, T = 16, track = 1, due = 0;
    const show = k => {
      if (k === at) return; at = k; pan.style.setProperty('--v', home[k].style.getPropertyValue('--v'));
      li.forEach((l, i) => { l.classList.toggle('on', i === k); pic[i].classList.toggle('on', i === k); h3[i].firstElementChild?.setAttribute('aria-expanded', i === k); }); card.style.height = pic[k].offsetHeight + 'px';
    };
    const go = k => scrollTo({ top: w.getBoundingClientRect().top + scrollY - T + track * (k + .72) / N, behavior: 'smooth' });
    const set = on => {
      if (on === pin) return; pin = on; at = -1; w.classList.toggle('pin', on);
      pic.forEach((p, i) => { (on ? card : home[i]).append(p); home[i].hidden = on; if (!on) { li[i].classList.remove('on'); p.classList.remove('on'); } });
      h3.forEach((h, i) => { if (on) { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-controls', 'sp' + (i + 1)); b.append(...h.childNodes); b.addEventListener('click', () => go(i)); h.append(b); } else h.replaceChildren(...h.firstElementChild.childNodes); });
      if (!on) { w.style.height = card.style.height = ''; ['--u', '--ph', '--gp', '--hh'].forEach(v => g.style.removeProperty(v)); }
    };
    const tall = () => Math.max(...pic.map(p => p.offsetHeight)) + 2;
    // hold the section only where list and picture fit the window; a little scaling is allowed on low screens
    const fit = () => {
      ['--u', '--ph', '--gp', '--hh'].forEach(v => g.style.removeProperty(v)); w.classList.toggle('live', !still.matches);
      const U = parseFloat(getComputedStyle(h3[0]).fontSize) / 18, bar = innerWidth <= 1100 ? document.querySelector('.tc')?.offsetHeight || 0 : 0, room = innerHeight - bar - 32;
      // the picture stands under the list, as designed. On a window too low for that it stands beside it, if that lets the section hold still
      const size = side => {
        w.classList.toggle('side', side);
        // every title, the space around it, and the longest text
        const list = h3.reduce((a, h) => a + h.offsetHeight, 0) + (33 * N + 9) * U + Math.max(...txt.map(p => p.offsetHeight)), vc = tall() / U;
        // the panel is the tallest card plus equal space above and below; on low windows that space (24 to 19) and the gap over the panel (40 to 24) give a little
        const less = clamp((vc + 88 - (room - list) / U) / 26), air = 24 - 5 * less, gp = 40 - 16 * less, H = side ? Math.max(list, (vc + 48) * U) : list + (gp + vc + 2 * air) * U, s = Math.min(1, room / H);
        return { air, gp, H, s };
      };
      const may = !still.matches && innerWidth > 700; if (may) set(true);      // measured as it will stand
      let z = size(false); if (z.s < .83 && innerWidth > 1100) { const y = size(true); if (y.s > z.s && y.s >= .77) z = y; else size(false); }
      const { air, gp, H, s } = z; set(may && s >= .77); if (!pin) { w.classList.remove('side'); return draws(); }
      g.style.setProperty('--u', U * s + 'px'); g.style.setProperty('--gp', gp); g.style.setProperty('--ph', tall() / (U * s) + 2 * air); g.style.setProperty('--hh', H / U); T = bar + Math.max(16, (innerHeight - bar - H * s) / 2); track = Math.max(1280, innerHeight * 1.9) * N / 4;
      w.style.setProperty('--T', T + 'px'); w.style.setProperty('--B', bar + 'px'); w.style.height = H * s + track + 'px'; const k = Math.max(0, at); at = -1; show(k); draws();
    };
    const draws = () => {
      due = 0; if (still.matches) return;
      if (!pin) return pic.forEach((p, i) => draw(i, (innerHeight * .9 - p.getBoundingClientRect().top) / (innerHeight * .6)));
      const s = clamp((T - w.getBoundingClientRect().top) / track) * N, k = Math.min(N - 1, Math.floor(s)); show(k); pic.forEach((p, i) => draw(i, i < k ? 1 : i > k ? 0 : s - k));
    };
    addEventListener('scroll', () => due ||= requestAnimationFrame(draws), { passive: true }); addEventListener('resize', fit); still.addEventListener('change', fit); document.fonts?.ready.then(fit); fit();
  });
  // the contents list: the part being read is marked, and its tint moves with it
  const list = all('.tc li a');
  if (list.length) {
    const parts = list.map(a => document.getElementById(a.hash.slice(1))), ab = document.querySelector('.tc .ab'), bar = document.querySelector('.tc nav'); let cur = -1, wait = 0;
    const mark = () => {
      wait = 0; const line = innerHeight * .34; let n = 0; parts.forEach((s, i) => { if (s.getBoundingClientRect().top < line) n = i; }); if (n === cur) return; cur = n;
      list.forEach((a, i) => { a.classList.toggle('on', i === n); i === n ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); });
      ab.style.transform = `translateY(${list[n].offsetTop}px)`; if (innerWidth <= 1100) bar.scrollTo({ left: list[n].parentElement.offsetLeft - 20, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
    };
    addEventListener('scroll', () => wait ||= requestAnimationFrame(mark), { passive: true }); addEventListener('resize', () => { cur = -1; mark(); }); mark();
  }
  // copy link
  all('[data-copy]').forEach(b => b.addEventListener('click', async () => {
    const say = b.parentElement.querySelector('[role=status]');
    try { await navigator.clipboard.writeText(b.dataset.copy); say.textContent = 'Link copied'; } catch { say.textContent = 'Copy did not work'; }
    setTimeout(() => say.textContent = '', 2400);
  }));
  // the charts draw themselves when they come into view
  { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); e.target.classList.add('in'); } }), { rootMargin: '0px 0px -18% 0px' }); all('.pcs').forEach(e => io.observe(e)); }
  // the video plays in its place, and only after a click
  all('.vd button').forEach(b => b.addEventListener('click', () => { const v = b.closest('.vd').dataset.yt, i = document.createElement('iframe'), d = document.createElement('div'); i.src = `https://www.youtube.com/embed/${v}?autoplay=1`; i.allow = 'autoplay; fullscreen; picture-in-picture'; i.allowFullscreen = true; i.title = b.getAttribute('aria-label'); d.className = 'vd-f'; d.append(i); b.replaceWith(d); i.focus(); }));
  // more case studies: a native scroller with two buttons
  const row = document.querySelector('.q-r2'), [prev, next] = all('.arw button'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const go = d => row.scrollBy({ left: d * row.firstElementChild.offsetWidth, behavior: calm ? 'auto' : 'smooth' });
  const ends = () => { prev.disabled = row.scrollLeft < 4; next.disabled = row.scrollLeft + row.clientWidth > row.scrollWidth - 4; };
  prev.addEventListener('click', () => go(-1)); next.addEventListener('click', () => go(1));
  row.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d && e.target === row) { e.preventDefault(); go(d); } });
  row.addEventListener('scroll', ends, { passive: true }); addEventListener('resize', ends); ends();
}
