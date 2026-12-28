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
      li.forEach((l, i) => { l.classList.toggle('on', i === k); pic[i].classList.toggle('on', i === k); h3[i].firstElementChild?.setAttribute('aria-expanded', i === k); });
    };
    const go = k => scrollTo({ top: w.getBoundingClientRect().top + scrollY - T + track * (k + .72) / N, behavior: 'smooth' });
    const set = on => {
      if (on === pin) return; pin = on; at = -1; w.classList.toggle('pin', on);
      pic.forEach((p, i) => { (on ? card : home[i]).append(p); home[i].hidden = on; if (!on) { li[i].classList.remove('on'); p.classList.remove('on'); } });
      h3.forEach((h, i) => { if (on) { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-controls', 'sp' + (i + 1)); b.append(...h.childNodes); b.addEventListener('click', () => go(i)); h.append(b); } else h.replaceChildren(...h.firstElementChild.childNodes); });
      if (!on) w.style.height = '';
    };
    const top = a => Math.max(...a.map(e => e.offsetHeight));
    const rule = () => parseFloat(getComputedStyle(li[0]).borderTopWidth);
    const list = (c, u) => h3.reduce((a, h) => a + h.getBoundingClientRect().height, 0) + (2 * (16 - 7 * c) * N + 2 * (4 - c)) * u + (N + 1) * rule() + Math.max(...txt.map(p => p.getBoundingClientRect().height));
    // open steps: should one card need more than the common height, all of them get it
    const open = () => { set(false); ['--c', '--lh', '--mw'].forEach(v => g.style.removeProperty(v)); g.style.setProperty('--tall', top(pic) + 'px'); draws(); };
    // hold the section only where list and picture fit the window. On low windows first the space in the list gives way (--c), then the picture draws together (--d), then titles and picture get a little smaller. The text keeps the page's own size
    const fit = () => {
      ['--u', '--c', '--tx', '--lh', '--tall', '--mw'].forEach(v => g.style.removeProperty(v)); ['--u', '--d', '--gp', '--air', '--w'].forEach(v => pan.style.removeProperty(v)); w.classList.toggle('live', !still.matches);
      const U = parseFloat(getComputedStyle(h3[0]).fontSize) / 18, bar = innerWidth <= 1100 ? document.querySelector('.tc')?.offsetHeight || 0 : 0, room = innerHeight - bar - 24;
      const may = !still.matches && innerWidth > 700; if (!may) return open(); set(true);
      pan.style.setProperty('--w', 392 * U + 'px');
      const size = t => {
        const c = Math.min(1, t), d = Math.max(0, t - 1), k = 1 - .16 * d, air = 24 - 10 * d, gp = 40 - 20 * c; g.style.setProperty('--c', c); pan.style.setProperty('--d', d); pan.style.setProperty('--u', U * k + 'px');
        // every title, the space around it, the longest text; then the card with equal space above and below
        return { c, k, air, gp, H: list(c, U) + (gp + 2 * air) * U + card.offsetHeight };
      };
      const best = () => {
        let z = size(0); if (z.H > room) { z = size(2); if (z.H < room) { let a = 0, b = 2; for (let i = 0; i < 6; i++) { const m = (a + b) / 2; size(m).H > room ? a = m : b = m; } z = size(b); } }
        // all but the text itself, which keeps its size
        const F = top(txt), s = Math.min(1, (room - F) / (z.H - F)), u = U * s;
        return { z, u, H: (z.H - F) * s + F, ok: 18 * u >= 14 && 14 * z.k * u >= 10.4 };
      };
      // where the titles or the words in the picture would become too small to read, the text may use the whole width; if that isn't enough, every step stands open with its own picture
      let r = best(); if (!r.ok) { g.style.setProperty('--mw', 'none'); r = best(); } if (!r.ok) return open();
      const { z, u, H } = r;
      g.style.setProperty('--u', u + 'px'); pan.style.setProperty('--u', u * z.k + 'px'); pan.style.setProperty('--gp', z.gp * u + 'px'); pan.style.setProperty('--air', z.air * u + 'px'); g.style.setProperty('--tx', top(txt) + 'px'); g.style.setProperty('--lh', list(z.c, u) + 'px');
      T = bar + Math.max(12, (innerHeight - bar - H) / 2); track = Math.max(1280, innerHeight * 1.9) * N / 4;
      w.style.setProperty('--T', T + 'px'); w.style.setProperty('--B', bar + 'px'); w.style.height = H + track + 'px'; const k = Math.max(0, at); at = -1; show(k); draws();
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
