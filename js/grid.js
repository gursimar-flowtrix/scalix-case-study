/* Shows the layout grid over the page: ?grid in the address, or the G key */
{
  let g = null;
  const flip = () => { if (g) { g.hidden = !g.hidden; return; } g = document.createElement('div'); g.className = 'lgd'; g.setAttribute('aria-hidden', 'true'); g.innerHTML = '<i></i>'.repeat(12); document.body.append(g); };
  if (new URLSearchParams(location.search).has('grid')) flip();
  addEventListener('keydown', e => { if (e.key.toLowerCase() === 'g' && !e.ctrlKey && !e.metaKey && !e.altKey && !e.target.closest('input,textarea,select,[contenteditable]')) flip(); });
}
