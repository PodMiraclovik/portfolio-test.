/* Общий движок прототипов: маршруты, разметка по умолчанию, лайтбокс, переключатель языка.
   Каждый вариант может переопределить любую функцию через window.VARIANT = { header, home, section, project, about, after }. */
(function () {
  const S = window.SITE;
  let lang = new URLSearchParams(location.search).get('lang') || localStorage.getItem('lang') || 'en';
  const t = o => (o == null ? '' : typeof o === 'object' ? (o[lang] ?? o.en) : o);
  const ui = k => S.ui[lang][k];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const num = i => String(i + 1).padStart(2, '0');
  const findSec = id => S.sections.find(s => s.id === id);

  function media(w, i) {
    const lb = i == null ? '' : ` data-lb="${i}"`;
    if (w.type === 'video') {
      const inner = w.src
        ? `<video src="${w.src}" poster="${w.poster || ''}" autoplay muted loop playsinline></video>`
        : `<img src="${w.poster}" alt="" width="${w.w}" height="${w.h}">`;
      return `<figure class="m m-video"${lb}>${inner}<span class="loop-badge">● ${ui('loop')}</span></figure>`;
    }
    if (w.type === 'embed') return `<figure class="m m-embed"${lb}><iframe src="${w.src}" allowfullscreen loading="lazy"></iframe></figure>`;
    return `<figure class="m"${lb}><img src="${w.src}" alt="${esc(t(w.caption))}" width="${w.w}" height="${w.h}" loading="lazy"></figure>`;
  }

  const langBtn = () => `<button class="lang" data-lang>${lang === 'en' ? 'RU' : 'EN'}</button>`;

  const D = {
    header: r => `<header class="site-head">
      <a class="logo" href="#/">${esc(S.artist.name)}</a>
      <nav>${S.sections.map(s => `<a href="#/${s.id}" class="${r.sec && r.sec.id === s.id ? 'on' : ''}">${t(s.title)}</a>`).join('')}
      <a href="#/about" class="${r.page === 'about' ? 'on' : ''}">${ui('about')}</a>${langBtn()}</nav></header>`,

    footer: () => `<footer class="site-foot"><span>© ${new Date().getFullYear()} ${esc(S.artist.name)}</span>
      <span>${S.artist.contacts.map(c => `<a href="${c.href}">${c.label}</a>`).join(' · ')}</span></footer>`,

    home: () => `<section class="hero"><h1>${esc(S.artist.name)}</h1><p class="roles">${t(S.artist.roles).join(' / ')}</p></section>
      <section class="sections">${S.sections.map((s, i) => `
        <a class="sec-card" href="#/${s.id}"><span class="n">${num(i)}</span>${media(s.projects[0].cover)}
          <h2>${t(s.title)}</h2><p>${t(s.blurb)}</p><small>${s.projects.length} ${ui('projects')}</small></a>`).join('')}</section>`,

    section: r => `<section class="sec-head"><h1>${t(r.sec.title)}</h1><p>${t(r.sec.blurb)}</p></section>
      <section class="projects">${r.sec.projects.map((p, i) => `
        <a class="proj-card" href="#/${r.sec.id}/${p.id}"><span class="n">${num(i)}</span>${media(p.cover)}
          <h2>${t(p.title)}</h2><p class="meta">${p.year} · ${t(p.role)}</p><small>${p.works.length} ${ui('works')}</small></a>`).join('')}</section>`,

    project: r => `<section class="proj-head"><a class="back" href="#/${r.sec.id}">← ${t(r.sec.title)}</a>
        <h1>${t(r.proj.title)}</h1><p class="meta">${r.proj.year} · ${t(r.proj.role)}</p><p class="text">${t(r.proj.text)}</p></section>
      <section class="works">${r.proj.works.map((w, i) => media(w, i)).join('')}</section>
      ${D.nextProject(r)}`,

    nextProject: r => {
      const ps = r.sec.projects, i = ps.indexOf(r.proj), nx = ps[(i + 1) % ps.length];
      return nx === r.proj ? '' : `<a class="next-proj" href="#/${r.sec.id}/${nx.id}">→ ${t(nx.title)}</a>`;
    },

    about: () => `<section class="about"><h1>${ui('about')}</h1><p class="bio">${t(S.artist.bio)}</p>
      <div class="cols"><div><h3>${ui('skills')}</h3><ul>${t(S.artist.skills).map(s => `<li>${s}</li>`).join('')}</ul></div>
      <div><h3>${ui('software')}</h3><ul>${S.artist.software.map(s => `<li>${s}</li>`).join('')}</ul></div>
      <div><h3>${ui('contact')}</h3><ul>${S.artist.contacts.map(c => `<li><a href="${c.href}">${c.label}: ${esc(c.value)}</a></li>`).join('')}</ul>
      <a class="cv" href="${S.artist.cv}">${ui('cv')} ↓</a></div></div></section>`
  };

  function parse() {
    const p = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    if (p[0] === 'about') return { page: 'about' };
    const sec = findSec(p[0]);
    if (!sec) return { page: 'home' };
    const proj = sec.projects.find(x => x.id === p[1]);
    return proj ? { page: 'project', sec, proj } : { page: 'section', sec };
  }

  let current = null;
  function render() {
    const V = window.VARIANT || {};
    const r = current = parse();
    const f = k => (V[k] || D[k]);
    document.documentElement.lang = lang;
    document.body.dataset.page = r.page;
    document.body.dataset.section = r.sec ? r.sec.id : '';
    document.getElementById('app').innerHTML =
      f('header')(r) + `<main class="page page-${r.page}">${f(r.page)(r)}</main>` + f('footer')(r);
    window.scrollTo(0, 0);
    V.after && V.after(r);
  }

  // --- лайтбокс ---
  const lb = document.createElement('div');
  lb.className = 'lb'; lb.hidden = true;
  lb.innerHTML = `<button class="lb-x" aria-label="close">×</button><button class="lb-p" aria-label="prev">‹</button>
    <div class="lb-stage"></div><button class="lb-n" aria-label="next">›</button><div class="lb-cap"></div><aside class="lb-info"></aside>`;
  let idx = 0;
  // список работ для просмотра: вариант может задать свой (r.list), иначе — работы проекта
  const listOf = r => r && (r.list || (r.proj && r.proj.works));
  function show(i) {
    const ws = listOf(current);
    idx = (i + ws.length) % ws.length;
    const w = ws[idx];
    // наброски к работе (необязательно): миниатюры в боковой панели и/или лента под работой — что видно, решает CSS варианта
    sk = w.sketches || [];
    lb.querySelector('.lb-stage').innerHTML = media(w) +
      (sk.length ? `<div class="lb-below">${sk.map(s => media(s)).join('')}</div>` : '');
    lb.querySelector('.lb-stage').scrollTop = 0;
    lb.querySelector('.lb-cap').textContent = `${num(idx)} / ${num(ws.length - 1)} — ${t(w.caption)}`;
    // информация о работе показывается, только если она заполнена
    const inf = w.info;
    lb.classList.toggle('has-info', !!inf || sk.length > 0);
    lb.classList.toggle('has-sk', sk.length > 0);
    lb.querySelector('.lb-info').innerHTML = (inf ? `<h3>${esc(t(inf.title || w.caption))}</h3>
      ${inf.year ? `<p class="i-meta">${inf.year}${inf.tools ? `<span class="i-tools"> · ${esc(inf.tools)}</span>` : ''}</p>` : ''}
      ${inf.text ? `<p>${esc(t(inf.text))}</p>` : ''}` : '') +
      (sk.length ? `<div class="lb-sk"><button class="on" data-sk="-1">${thumb(w)}</button>${sk.map((s, j) => `<button data-sk="${j}">${thumb(s)}</button>`).join('')}</div>` : '');
    lb.hidden = false;
  }
  let sk = [];
  const thumb = w => `<img src="${w.src || w.poster}" alt="">`;
  const close = () => { lb.hidden = true; };
  lb.addEventListener('click', e => {
    const k = e.target.closest('[data-sk]');
    if (k) {
      // миниатюра в панели: показать набросок (или саму работу) на месте главной картинки
      const ws = listOf(current), j = +k.dataset.sk;
      lb.querySelector('.lb-stage > .m').outerHTML = media(j < 0 ? ws[idx] : sk[j]);
      lb.querySelectorAll('[data-sk]').forEach(b => b.classList.toggle('on', b === k));
    } else if (e.target.closest('.lb-p')) show(idx - 1);
    else if (e.target.closest('.lb-n')) show(idx + 1);
    else if (e.target.closest('.lb-x') || e.target === lb) close();
  });
  document.addEventListener('keydown', e => {
    if (lb.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') show(idx - 1);
    if (e.key === 'ArrowRight') show(idx + 1);
  });

  document.addEventListener('click', e => {
    const l = e.target.closest('[data-lang]');
    if (l) { lang = lang === 'en' ? 'ru' : 'en'; localStorage.setItem('lang', lang); render(); return; }
    const m = e.target.closest('[data-lb]');
    if (m && listOf(current)) show(+m.dataset.lb);
  });

  window.APP = { S, t, ui, esc, num, media, langBtn, D, get lang() { return lang; } };
  window.addEventListener('hashchange', () => { close(); render(); });
  document.addEventListener('DOMContentLoaded', () => { document.body.appendChild(lb); render(); });
})();
