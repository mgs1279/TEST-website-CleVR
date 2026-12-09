// CleVR: kleine scripts die op elke pagina draaien.
{
  // Mobiel menu openen en sluiten
  const btn = document.querySelector('.menu-btn');
  const menu = document.querySelector('.menu');
  if (btn && menu) {
    btn.addEventListener('click', () => {
      const open = menu.classList.toggle('open');
      btn.setAttribute('aria-expanded', open);
    });
  }

  // Huidige pagina markeren in het menu
  const here = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.menu a').forEach(a => {
    if (a.getAttribute('href') === here) a.setAttribute('aria-current', 'page');
  });

  // Formulieren: Netlify Forms vangt ze op zodra de site live staat.
  // Lokaal of in een preview tonen we alleen een bevestiging.
  document.querySelectorAll('form.lead-form').forEach(f => {
    f.addEventListener('submit', e => {
      if (location.hostname.endsWith('netlify.app') || location.hostname.endsWith('clevr.net')) return;
      e.preventDefault();
      const ok = f.querySelector('.form-ok');
      if (ok) ok.style.display = 'block';
    });
  });

  // Nieuwsfilter
  const filters = document.querySelectorAll('.filters button');
  filters.forEach(b => b.addEventListener('click', () => {
    filters.forEach(x => x.setAttribute('aria-pressed', x === b));
    const t = b.dataset.f;
    document.querySelectorAll('.news').forEach(n => {
      n.hidden = t !== 'alle' && n.dataset.t !== t;
    });
  }));

  // Jaartal in de footer
  document.querySelectorAll('.year').forEach(y => y.textContent = new Date().getFullYear());
}

// YouTube-preview: vervang de afbeelding door de speler zodra iemand klikt
document.querySelectorAll('.video[data-yt]').forEach(function(el){
  el.addEventListener('click',function(e){
    e.preventDefault();
    var f=document.createElement('iframe');
    f.src='https://www.youtube-nocookie.com/embed/'+el.dataset.yt+'?autoplay=1&rel=0';
    f.title=el.dataset.title||'Video';
    f.allow='accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen';
    f.allowFullscreen=true;
    var box=document.createElement('div');box.className='video';box.appendChild(f);
    el.replaceWith(box);
  },{once:true});
});
