// Protocollenpagina: zoeken en filteren. De protocollen zelf staan als gewone HTML in protocollen.html.
{
  const $ = id => document.getElementById(id);
  const cards = [...document.querySelectorAll('.pt')];
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const S = { q: '', sec: '', soort: '', dl: false };
  const render = () => {
    const words = norm(S.q).split(/\s+/).filter(Boolean);
    let n = 0;
    cards.forEach(c => {
      const hay = norm(c.dataset.q);
      const ok = words.every(w => hay.includes(w))
        && (!S.sec || c.dataset.sec.split('|').includes(S.sec))
        && (!S.soort || c.dataset.soort === S.soort)
        && (!S.dl || c.dataset.dl === 'gratis');
      c.hidden = !ok;
      if (ok) n++;
    });
    $('pcnt').textContent = n === 1 ? '1 protocol' : n + ' protocollen';
    $('pempty').hidden = n > 0;
    document.querySelectorAll('.pf-chip').forEach(b => b.setAttribute('aria-pressed', S[b.dataset.f] === b.dataset.v));
  };
  $('pq').addEventListener('input', e => { S.q = e.target.value; render(); });
  $('pdl').addEventListener('change', e => { S.dl = e.target.checked; render(); });
  document.querySelectorAll('.pf-chip').forEach(b => b.addEventListener('click', () => { S[b.dataset.f] = b.dataset.v; render(); }));
  $('preset').addEventListener('click', () => { S.q = ''; S.sec = ''; S.soort = ''; S.dl = false; $('pq').value = ''; $('pdl').checked = false; render(); });
  render();
}
