// On the page of one sentence (self/w/). A link that somebody sent ends with #live: it opens on the work itself, alive, and the first thing that it says is the sentence that was sent. Without it, this is a page to read.
(() => {
  const h1 = document.querySelector('h1'), m = location.pathname.match(/\/w\/(\d+)\/(\d+)\.html$/);
  if (!h1 || !m) return;
  const home = '../../../', p = [...document.querySelectorAll('main > p')].find(e => /^About: ./.test(e.textContent)), a = p && p.querySelector('a[href^="http"]'), date = document.querySelector('meta[name="date"]'), on = date && new Date(date.content);
  const keep = () => { try { sessionStorage.setItem('expecting-sent', JSON.stringify({ x: h1.textContent, h: p ? p.textContent.slice(7) : '', u: a ? a.href : '', w: +m[1], q: +m[2], on: on && +on ? on.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) : '' })); } catch { /* the work opens as for anybody else */ } };
  const go = () => { if (location.hash === '#live') { keep(); location.replace(home); } };
  addEventListener('hashchange', go);
  addEventListener('click', e => { const l = e.target.closest && e.target.closest('a'); if (l && l.getAttribute('href') === home) keep(); });
  go();
})();
