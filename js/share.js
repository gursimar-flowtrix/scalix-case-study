/* The share buttons pass on the address the page is read at */
for (const a of document.querySelectorAll('.shr a')) a.href = a.href.replace(/url=.*/, 'url=' + encodeURIComponent(location.origin + location.pathname));
for (const b of document.querySelectorAll('[data-copy]')) b.dataset.copy = location.origin + location.pathname;
