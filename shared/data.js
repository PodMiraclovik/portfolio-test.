/* Контент сайта. Позже этот же формат будет редактироваться через админку (CMS).
   Каждая работа: type = image | video | embed, src, w/h (пропорции), caption.
   В прототипе вместо картинок — сгенерированные заглушки (функция PH). */

(function () {
  // --- генератор заглушек: детерминированная SVG-картинка с "зерном" ---
  function rng(seed) {
    let s = seed * 9301 + 49297;
    return () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  }
  const COLORS = ['#f4c430', '#e8452c', '#3d6cc4', '#e86fa8', '#2f9e6a', '#f08a5d', '#7a5cc4'];

  function PH(seed, w, h, mode) {
    const r = rng(seed);
    const color = mode === 'color';
    const g = () => { const v = Math.floor(30 + r() * 190); return `rgb(${v},${v},${v})`; };
    const fill = () => (color ? COLORS[Math.floor(r() * COLORS.length)] : g());
    const bg = color ? '#111' : (() => { const v = Math.floor(r() > .5 ? 190 + r() * 50 : 15 + r() * 40); return `rgb(${v},${v},${v})`; })();
    let shapes = '';
    // горизонт / план
    shapes += `<rect x="0" y="${h * (0.45 + r() * 0.3)}" width="${w}" height="${h}" fill="${fill()}" opacity=".85"/>`;
    const n = 3 + Math.floor(r() * 4);
    for (let i = 0; i < n; i++) {
      const x = r() * w, y = r() * h, s = (0.1 + r() * 0.35) * Math.min(w, h);
      const k = r();
      if (k < 0.4) shapes += `<circle cx="${x}" cy="${y}" r="${s / 2}" fill="${fill()}"/>`;
      else if (k < 0.75) shapes += `<rect x="${x - s / 2}" y="${y - s}" width="${s * 0.6}" height="${s * 2}" fill="${fill()}"/>`;
      else shapes += `<polygon points="${x},${y - s} ${x + s},${y + s} ${x - s},${y + s}" fill="${fill()}"/>`;
    }
    // режим «набросок»: светлая бумага и контуры вместо заливки
    const sketch = mode === 'sketch';
    if (sketch) shapes = shapes.replace(/fill="[^"]*"( opacity="[^"]*")?/g, `fill="none" stroke="#3a3a3a" stroke-width="${Math.max(3, w / 260)}" stroke-linejoin="round"`);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
<filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="table" tableValues="0 ${sketch ? '.12' : '.35'}"/></feComponentTransfer></filter>
<rect width="100%" height="100%" fill="${sketch ? '#f4f3ef' : bg}"/>${shapes}<rect width="100%" height="100%" filter="url(#n)"/></svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  // анимированная заглушка вместо видео-цикла (в реальном сайте здесь будет loop.mp4)
  function PHLOOP(seed, w, h, mode) {
    const r = rng(seed);
    const c1 = mode === 'color' ? COLORS[seed % COLORS.length] : '#ddd';
    const c2 = mode === 'color' ? COLORS[(seed + 3) % COLORS.length] : '#777';
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
<rect width="100%" height="100%" fill="#151515"/>
<rect x="0" y="${h * .72}" width="${w}" height="${h}" fill="#2a2a2a"/>
<circle cx="${w * .2}" cy="${h * .5}" r="${h * .12}" fill="${c1}">
 <animate attributeName="cx" values="${w * .15};${w * .85};${w * .15}" dur="${2.5 + r() * 2}s" repeatCount="indefinite"/>
 <animate attributeName="cy" values="${h * .6};${h * .25};${h * .6}" dur="1.1s" repeatCount="indefinite"/>
</circle>
<rect x="${w * .45}" y="${h * .35}" width="${h * .1}" height="${h * .37}" fill="${c2}">
 <animateTransform attributeName="transform" type="rotate" values="-8 ${w * .5} ${h * .72};8 ${w * .5} ${h * .72};-8 ${w * .5} ${h * .72}" dur="2s" repeatCount="indefinite"/>
</rect></svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  // --- вспомогательное: набор работ для проекта ---
  const SIZES = [[1600, 900], [1200, 1500], [1600, 1000], [1000, 1000], [1600, 700], [1100, 1400]];
  function works(seed, count, mode, opts = {}) {
    return Array.from({ length: count }, (_, i) => {
      const [w, h] = SIZES[(seed + i) % SIZES.length];
      if (opts.loops && i < opts.loops) {
        return { type: 'video', src: null, poster: PHLOOP(seed + i, 1280, 720, mode), w: 1280, h: 720,
          caption: { en: `Loop ${i + 1}`, ru: `Цикл ${i + 1}` } };
      }
      return { type: 'image', src: PH(seed * 31 + i, w, h, mode), w, h,
        caption: { en: `Frame ${String(i + 1).padStart(2, '0')}`, ru: `Кадр ${String(i + 1).padStart(2, '0')}` },
        // необязательная информация о работе: если её нет, в просмотре показывается только картинка
        info: i % 2 ? null : {
          title: { en: `Work ${String(i + 1).padStart(2, '0')}`, ru: `Работа ${String(i + 1).padStart(2, '0')}` },
          year: 2025 - (i % 3), tools: ['Photoshop', 'Procreate', 'Blender + Photoshop'][i % 3],
          text: { en: 'A few lines about the piece: the task, the idea, what was important here. This block appears only if it is filled in.',
                  ru: 'Пара строк о работе: задача, идея, что здесь было важно. Этот блок появляется, только если он заполнен.' } } };
    });
  }
  function project(id, title, year, role, seed, count, mode, opts) {
    const ws = works(seed, count, mode, opts);
    return { id, title, year, role, cover: ws.find(w => w.type === 'image') || ws[0], works: ws,
      text: opts && opts.text || { en: 'Short description of the project: what it is, what I did, tools used. Two or three sentences are enough.',
        ru: 'Короткое описание проекта: что это, что я делала, какие инструменты. Двух-трёх предложений достаточно.' } };
  }

  window.PH = PH; // генератор заглушек доступен вариантам (раунд 4 строит свои проекты концепт-арта)
  window.SITE = {
    artist: {
      name: 'kurbmar',
      roles: { en: ['Film', 'Concept art', 'Animation'], ru: ['Кино', 'Концепт-арт', 'Анимация'] },
      bio: {
        en: 'Multidisciplinary artist working across film production design, concept art and animation. Open for freelance and studio projects worldwide.',
        ru: 'Разноплановая художница: художник-постановщик в кино, концепт-арт и анимация. Открыта для фриланса и работы со студиями по всему миру.'
      },
      photo: null,
      contacts: [
        { label: 'Email', value: 'hello@example.com', href: 'mailto:hello@example.com' },
        { label: 'Instagram', value: '@kurbmar', href: '#' },
        { label: 'ArtStation', value: 'kurbmar', href: '#' },
        { label: 'Telegram', value: '@kurbmar', href: '#' }
      ],
      skills: { en: ['Production design', 'Environment concept', 'Character design', 'Storyboards', '2D animation', 'Props'],
                ru: ['Художник-постановщик', 'Концепт окружения', 'Дизайн персонажей', 'Раскадровки', '2D-анимация', 'Реквизит'] },
      software: ['Photoshop', 'Procreate', 'Blender', 'After Effects', 'Toon Boom', 'Clip Studio'],
      cv: '#'
    },
    ui: {
      en: { works: 'works', projects: 'projects', about: 'About', contact: 'Contact', back: 'Back', role: 'Role', year: 'Year', all: 'All sections', cv: 'Download CV', skills: 'Skills', software: 'Software', loop: 'LOOP' },
      ru: { works: 'работ', projects: 'проектов', about: 'Обо мне', contact: 'Контакты', back: 'Назад', role: 'Роль', year: 'Год', all: 'Все разделы', cv: 'Скачать резюме', skills: 'Навыки', software: 'Программы', loop: 'ЦИКЛ' }
    },
    sections: [
      {
        id: 'film', title: { en: 'Film', ru: 'Кино' },
        blurb: { en: 'Production design, set dressing and visual development for film.', ru: 'Работа художником-постановщиком, оформление площадки, визуальная разработка для кино.' },
        projects: [
          project('salt', { en: 'Salt', ru: 'Соль' }, 2025, { en: 'Production designer · short film', ru: 'Художник-постановщик · короткий метр' }, 3, 7),
          project('night-ferry', { en: 'Night Ferry', ru: 'Ночной паром' }, 2024, { en: 'Art department · feature', ru: 'Художественный отдел · полный метр' }, 11, 6),
          project('static', { en: 'Static — music video', ru: 'Static — клип' }, 2023, { en: 'Set design', ru: 'Дизайн декораций' }, 19, 4)
        ]
      },
      {
        id: 'concept', title: { en: 'Concept art', ru: 'Концепт-арт' },
        blurb: { en: 'Environments, characters and props for games and animation.', ru: 'Окружение, персонажи и реквизит для игр и анимации.' },
        projects: [
          project('drowned-city', { en: 'Drowned City', ru: 'Затонувший город' }, 2025, { en: 'Environment concepts', ru: 'Концепты окружения' }, 23, 6, 'color'),
          project('wanderers', { en: 'Wanderers', ru: 'Странники' }, 2024, { en: 'Character design', ru: 'Дизайн персонажей' }, 29, 5, 'color'),
          project('props', { en: 'Prop sheets', ru: 'Реквизит' }, 2023, { en: 'Props & keyframes', ru: 'Реквизит и ключевые кадры' }, 37, 4, 'color')
        ]
      },
      {
        id: 'animation', title: { en: 'Animation', ru: 'Анимация' },
        blurb: { en: 'Short films, loops and animation tests.', ru: 'Короткие фильмы, циклы и анимационные тесты.' },
        projects: [
          project('paper-bird', { en: 'Paper Bird', ru: 'Бумажная птица' }, 2025, { en: 'Director · 2D animation', ru: 'Режиссёр · 2D-анимация' }, 41, 6, 'color', { loops: 2 }),
          project('tests', { en: 'Animation tests', ru: 'Анимационные тесты' }, 2024, { en: 'Walk cycles, effects', ru: 'Циклы ходьбы, эффекты' }, 47, 4, 'mono', { loops: 3 })
        ]
      }
    ]
  };
})();
