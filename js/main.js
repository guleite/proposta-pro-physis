/* =========================================================
   PRÓ PHYSIS — interações
   ========================================================= */
(() => {
  const WA_NUMBER = '5561982510044';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const isMobile = () => window.matchMedia('(max-width:760px)').matches;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- intro ---------- */
  window.addEventListener('load', () => {
    setTimeout(() => {
      $('.intro').classList.add('out');
      document.body.classList.add('loaded');
      heroIntro();
    }, reduce ? 0 : 1100);
  });

  /* ---------- header + botão flutuante ---------- */
  const top = $('.top'), wa = $('.wa-float');
  const onScrollUI = () => {
    const y = window.scrollY;
    top.classList.toggle('solid', y > window.innerHeight * 0.7);
    wa.classList.toggle('show', y > window.innerHeight * 0.5);
  };

  /* ---------- menu mobile ---------- */
  const burger = $('.burger'), drawer = $('.drawer');
  const toggleDrawer = (force) => {
    const open = force ?? !drawer.classList.contains('open');
    drawer.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
    drawer.setAttribute('aria-hidden', !open);
    document.body.classList.toggle('lock', open);
    if (open) top.classList.remove('solid'); else onScrollUI();
    top.style.color = open ? '#fff' : '';
  };
  burger.addEventListener('click', () => toggleDrawer());
  $$('.drawer a').forEach(a => a.addEventListener('click', () => toggleDrawer(false)));

  /* =========================================================
     HERO — divisor arrastável
     ========================================================= */
  const stage = $('.hero__stage'), handle = $('.hero__handle');
  let pos = 50, target = 50, dragging = false, introDone = false, raf;
  const setPos = (p) => {
    pos = p;
    stage.style.setProperty('--pos', p + '%');
    handle.setAttribute('aria-valuenow', Math.round(p));
  };
  const animateTo = (t) => {
    target = Math.max(0, Math.min(100, t));
    cancelAnimationFrame(raf);
    const step = () => {
      const d = target - pos;
      if (Math.abs(d) < 0.05) { setPos(target); return; }
      setPos(pos + d * 0.12);
      raf = requestAnimationFrame(step);
    };
    step();
  };
  // o divisor fica parado em 50%; só se move enquanto é segurado
  function heroIntro() { if (isMobile()) mobileHero(); }
  const fromEvent = (e) => {
    const r = stage.getBoundingClientRect();
    return ((e.clientX - r.left) / r.width) * 100;
  };
  handle.addEventListener('pointerdown', (e) => {
    if (isMobile()) return;
    e.preventDefault();
    dragging = true;
    handle.classList.add('drag');
    document.body.classList.add('dragging');
    handle.setPointerCapture(e.pointerId);
  });
  handle.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    setPos(Math.max(4, Math.min(96, fromEvent(e))));
  });
  const endDrag = () => { dragging = false; handle.classList.remove('drag'); document.body.classList.remove('dragging'); };
  handle.addEventListener('pointerup', endDrag);
  handle.addEventListener('pointercancel', endDrag);
  handle.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') animateTo(target - 5);
    if (e.key === 'ArrowRight') animateTo(target + 5);
  });

  // mobile: alterna Reabilitar / Realçar
  const sw = $$('.hero__switch button');
  let heroTimer;
  const showSide = (side) => {
    sw.forEach(b => b.setAttribute('aria-selected', b.dataset.side === side));
    setPos(side === 'fisio' ? 100 : 0);
  };
  function mobileHero() {
    showSide('fisio');
    clearInterval(heroTimer);
    heroTimer = setInterval(() => {
      const cur = $('.hero__switch [aria-selected="true"]').dataset.side;
      showSide(cur === 'fisio' ? 'est' : 'fisio');
    }, 5000);
  }
  sw.forEach(b => b.addEventListener('click', () => { clearInterval(heroTimer); showSide(b.dataset.side); }));
  let wasMobile = isMobile();
  window.addEventListener('resize', () => {
    if (isMobile() !== wasMobile) {
      wasMobile = isMobile();
      if (wasMobile) mobileHero(); else { clearInterval(heroTimer); setPos(50); }
    }
  });

  /* =========================================================
     ESSÊNCIA — palavras acendem com o scroll
     ========================================================= */
  const words = $('[data-words]');
  const highlight = ['Physis,', 'crescer,', 'refazer', 'florescer.', 'movimento', 'luz'];
  words.innerHTML = words.textContent.trim().split(/\s+/).map(w =>
    `<span class="w${highlight.includes(w) ? ' hl' : ''}">${w}</span>`).join(' ');
  const wordEls = $$('.w', words);
  const paintWords = () => {
    const r = words.getBoundingClientRect(), vh = window.innerHeight;
    const prog = Math.max(0, Math.min(1, (vh * 0.85 - r.top) / (r.height + vh * 0.35)));
    const n = Math.round(prog * wordEls.length);
    wordEls.forEach((w, i) => w.classList.toggle('on', i < n));
  };

  /* ---------- contadores ---------- */
  const counters = $$('[data-count]');
  const countIO = new IntersectionObserver((ents) => {
    ents.forEach(en => {
      if (!en.isIntersecting) return;
      const el = en.target, end = parseFloat(el.dataset.count), dec = +el.dataset.decimals || 0;
      const t0 = performance.now(), dur = 1800;
      const tick = (t) => {
        const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 4);
        el.textContent = (end * e).toFixed(dec).replace('.', ',');
        if (k < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      countIO.unobserve(el);
    });
  }, { threshold: .6 });
  counters.forEach(c => countIO.observe(c));

  /* =========================================================
     MAPA DO CUIDADO
     ========================================================= */
  const MAP = {
    corpo: [
      { k: 'cervical', area: 'Cervical & postura', title: 'RPG — Reeducação Postural Global', desc: 'Para tensão no pescoço, dor de cabeça tensional e a postura cobrada por horas de tela.', tags: ['Cervicalgia', 'Escoliose', 'Postura'], pre: 'fisio-clinica' },
      { k: 'ombro', area: 'Ombro', title: 'Fisioterapia ortopédica', desc: 'Tendinites, bursites, luxações e lesões do manguito rotador. Recuperamos força e amplitude sem pressa e sem dor.', tags: ['Tendinite', 'Bursite', 'Manguito'], pre: 'fisio-clinica' },
      { k: 'lombar', area: 'Coluna lombar', title: 'Coluna & dor crônica', desc: 'Lombalgia, hérnia de disco e ciatalgia tratadas com terapia manual, exercício terapêutico e educação em dor.', tags: ['Lombalgia', 'Hérnia', 'Ciático'], pre: 'fisio-clinica' },
      { k: 'pelve', area: 'Assoalho pélvico', title: 'Fisioterapia pélvica', desc: 'Incontinência, preparo e recuperação pós-parto, dor pélvica e saúde íntima — com acolhimento e total privacidade.', tags: ['Incontinência', 'Pós-parto', 'Saúde íntima'], pre: 'fisio-clinica' },
      { k: 'joelho', area: 'Joelho & membros', title: 'Pré e pós-operatório', desc: 'Reabilitação de cirurgias, entorses e lesões ligamentares, com metas claras até o retorno às suas atividades.', tags: ['LCA', 'Menisco', 'Entorse'], pre: 'fisio-clinica' }
    ],
    rosto: [
      { k: 'testa', area: 'Testa & olhar', title: 'Toxina botulínica', desc: 'Suaviza rugas dinâmicas da testa, entre as sobrancelhas e ao redor dos olhos, mantendo a expressão natural.', tags: ['Rugas', 'Pés de galinha', 'Prevenção'], pre: 'estetica-facial' },
      { k: 'bochecha', area: 'Pele', title: 'Microagulhamento & limpeza de pele', desc: 'Renovação para textura, manchas, poros dilatados e marcas de acne — começando por uma pele limpa e equilibrada.', tags: ['Textura', 'Manchas', 'Acne'], pre: 'estetica-facial' },
      { k: 'labios', area: 'Lábios', title: 'Preenchimento labial', desc: 'Contorno, hidratação e volume na medida certa, respeitando a proporção do seu rosto.', tags: ['Contorno', 'Volume', 'Hidratação'], pre: 'estetica-facial' },
      { k: 'contorno', area: 'Contorno facial', title: 'Bioestimulador & harmonização', desc: 'Firmeza, sustentação e definição de mandíbula e mento, com planejamento a partir da sua anatomia.', tags: ['Flacidez', 'Mandíbula', 'Firmeza'], pre: 'estetica-facial' }
    ]
  };
  let mapMode = 'corpo', mapIdx = 0, mapTimer;
  const card = $('.map__card');
  const renderMap = (anim = true) => {
    const d = MAP[mapMode][mapIdx];
    $('.map__num').textContent = String(mapIdx + 1).padStart(2, '0');
    $('.map__total').textContent = String(MAP[mapMode].length).padStart(2, '0');
    $('.map__area').textContent = d.area;
    $('.map__title').textContent = d.title;
    $('.map__desc').textContent = d.desc;
    $('.map__list').innerHTML = d.tags.map(t => `<li>${t}</li>`).join('');
    $('.map__cta').dataset.pre = d.pre;
    $('.map__cta').dataset.detail = d.title;
    $$('.spot').forEach(s => s.classList.toggle('is-on', s.dataset.spot === d.k));
    if (anim) ['.map__area', '.map__title', '.map__desc', '.map__list'].forEach((s, i) => {
      const el = $(s, card); el.classList.remove('swap'); void el.offsetWidth;
      el.style.animationDelay = i * 0.06 + 's'; el.classList.add('swap');
    });
  };
  const setMode = (m) => {
    mapMode = m; mapIdx = 0;
    $$('.map__toggle button').forEach(b => b.setAttribute('aria-selected', b.dataset.map === m));
    $('.map__toggle').classList.toggle('is-rosto', m === 'rosto');
    $$('.figure').forEach(f => f.classList.toggle('is-active', f.dataset.figure === m));
    renderMap();
  };
  const autoMap = () => { clearInterval(mapTimer); mapTimer = setInterval(() => { mapIdx = (mapIdx + 1) % MAP[mapMode].length; renderMap(); }, 5200); };
  const stopAuto = () => clearInterval(mapTimer);
  $$('.map__toggle button').forEach(b => b.addEventListener('click', () => { stopAuto(); setMode(b.dataset.map); }));
  $$('.spot').forEach(s => s.addEventListener('click', () => {
    stopAuto();
    const fig = s.closest('.figure').dataset.figure;
    if (fig !== mapMode) setMode(fig);
    mapIdx = MAP[mapMode].findIndex(d => d.k === s.dataset.spot);
    renderMap();
  }));
  $('.map__prev').addEventListener('click', () => { stopAuto(); mapIdx = (mapIdx - 1 + MAP[mapMode].length) % MAP[mapMode].length; renderMap(); });
  $('.map__next').addEventListener('click', () => { stopAuto(); mapIdx = (mapIdx + 1) % MAP[mapMode].length; renderMap(); });
  renderMap(false);
  new IntersectionObserver((e) => { e[0].isIntersecting ? autoMap() : stopAuto(); }, { threshold: .35 }).observe($('.map'));

  /* =========================================================
     ESTÉTICA — scroll vertical vira horizontal
     ========================================================= */
  const aesth = $('.aesth'), track = $('.aesth__track'), bar = $('.aesth__bar span');
  let travel = 0;
  const aIntro = $('.aesth__intro'), aEnd = $('.aesth__end');
  const placeAesth = () => {
    if (isMobile()) { if (aIntro.parentNode === track) { track.before(aIntro); track.after(aEnd); } }
    else if (aIntro.parentNode !== track) { track.prepend(aIntro); track.append(aEnd); }
  };
  track.addEventListener('scroll', () => {
    if (!isMobile()) return;
    const max = track.scrollWidth - track.clientWidth || 1;
    bar.style.transform = `scaleX(${Math.max(.08, track.scrollLeft / max)})`;
  }, { passive: true });
  const sizeAesth = () => {
    placeAesth();
    if (isMobile()) { aesth.style.height = ''; track.style.transform = ''; bar.style.transform = 'scaleX(.08)'; return; }
    travel = Math.max(0, track.scrollWidth - window.innerWidth);
    aesth.style.height = (window.innerHeight + travel) + 'px';
  };
  const paintAesth = () => {
    if (isMobile()) return;
    const r = aesth.getBoundingClientRect();
    const p = Math.max(0, Math.min(1, -r.top / (aesth.offsetHeight - window.innerHeight || 1)));
    track.style.transform = `translate3d(${-travel * p}px,0,0)`;
    bar.style.transform = `scaleX(${p})`;
    $$('.panel img', track).forEach((img) => {
      const b = img.getBoundingClientRect();
      const c = (b.left + b.width / 2 - window.innerWidth / 2) / window.innerWidth;
      img.style.transform = `scale(1.15) translateX(${c * -6}%)`;
    });
  };

  /* =========================================================
     FISIOTERAPIA — vitrine por abas com troca automática
     ========================================================= */
  const PHYSIO = [
    { desc: 'Entorses, fraturas, tendinites, bursites e lesões musculares. Avaliação funcional, terapia manual e exercícios terapêuticos para recuperar força e amplitude.', tags: ['Entorses', 'Tendinites', 'Fraturas', 'Lesões musculares'], detail: 'Dor no ombro, joelho ou quadril' },
    { desc: 'Trata a origem das dores posturais com posturas ativas e alongamento global. Indicada para escoliose, hérnias, cervicalgia e tensão crônica.', tags: ['Escoliose', 'Cervicalgia', 'Hérnia de disco', 'Postura'], detail: 'RPG / postura' },
    { desc: 'Incontinência urinária, preparo e recuperação pós-parto, dor pélvica e saúde íntima — com acolhimento, privacidade e sigilo.', tags: ['Incontinência', 'Gestação', 'Pós-parto', 'Dor pélvica'], detail: 'Fisioterapia pélvica' },
    { desc: 'Preparo para a cirurgia e reabilitação depois dela — joelho, ombro, coluna e quadril — com metas claras a cada fase.', tags: ['LCA e menisco', 'Ombro', 'Prótese de quadril', 'Coluna'], detail: 'Pré ou pós-operatório' },
    { desc: 'Lombalgia, ciatalgia e dores persistentes tratadas com terapia manual, educação em dor e exercício orientado.', tags: ['Lombalgia', 'Ciático', 'Dor crônica', 'Torcicolo'], detail: 'Dor na coluna' },
    { desc: 'Planos de acompanhamento para fortalecer, prevenir recaídas e manter o corpo em dia depois da alta.', tags: ['Fortalecimento', 'Esporte', 'Prevenção', 'Manutenção'], detail: 'Lesão esportiva' }
  ];
  const ptabs = $('.ptabs'), ptabBtns = $$('.ptab'), pvs = $$('.pv');
  let pIdx = 0, pTimer, pVisible = false;
  const P_DUR = 7000;
  ptabs.style.setProperty('--dur', P_DUR / 1000 + 's');
  const setPhysio = (k) => {
    if (k === pIdx) return;
    const prev = pIdx; pIdx = k;
    pvs.forEach((f, i) => { if (i !== k && i !== prev) f.classList.remove('is-on', 'is-out'); });
    pvs[prev].classList.remove('is-on'); pvs[prev].classList.add('is-out');
    pvs[k].classList.remove('is-out'); pvs[k].classList.add('is-on');
    setTimeout(() => { if (pIdx !== prev) pvs[prev].classList.remove('is-out'); }, 1150);
    ptabBtns.forEach((b, i) => { b.classList.toggle('is-on', i === k); b.setAttribute('aria-selected', i === k); });
    const big = $('.physio__big'); big.textContent = String(k + 1).padStart(2, '0');
    big.classList.remove('swap'); void big.offsetWidth; big.classList.add('swap');
    $('.physio__cap').textContent = ptabBtns[k].querySelector('.ptab__t').textContent;
    const d = PHYSIO[k];
    $('.pdetail__desc').textContent = d.desc;
    $('.pdetail__tags').innerHTML = d.tags.map(t => `<li>${t}</li>`).join('');
    $('.pdetail__cta').dataset.detail = d.detail;
    ['.pdetail__desc', '.pdetail__tags'].forEach(sel => { const el = $(sel); el.classList.remove('swap'); void el.offsetWidth; el.classList.add('swap'); });
  };
  const restartBar = () => {
    const bar = ptabBtns[pIdx].querySelector('.ptab__bar b');
    bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = '';
  };
  const runPhysio = () => {
    clearInterval(pTimer);
    restartBar();
    if (!pVisible || reduce) return;
    pTimer = setInterval(() => { setPhysio((pIdx + 1) % PHYSIO.length); restartBar(); }, P_DUR);
  };
  ptabBtns.forEach((b, i) => b.addEventListener('click', () => { setPhysio(i); runPhysio(); }));
  ptabs.addEventListener('mouseenter', () => { if (isMobile()) return; ptabs.classList.add('paused'); clearInterval(pTimer); });
  ptabs.addEventListener('mouseleave', () => { if (isMobile()) return; ptabs.classList.remove('paused'); runPhysio(); });
  $('.pdetail__cta').dataset.detail = PHYSIO[0].detail;
  new IntersectionObserver((e) => {
    pVisible = e[0].isIntersecting;
    ptabs.classList.toggle('paused', !pVisible);
    if (pVisible) runPhysio(); else clearInterval(pTimer);
  }, { threshold: .3 }).observe($('.physio__grid'));
  const phasesIO = new IntersectionObserver((e) => { if (e[0].isIntersecting) { $('.phases__list').classList.add('in'); phasesIO.disconnect(); } }, { threshold: .4 });
  phasesIO.observe($('.phases__list'));

  /* =========================================================
     DOMICILIAR — pontos do radar acendem
     ========================================================= */
  const dots = $$('.radar__dot');
  new IntersectionObserver((e, o) => {
    if (!e[0].isIntersecting) return;
    dots.forEach((d, i) => setTimeout(() => d.classList.add('on'), 250 + i * 220));
    o.disconnect();
  }, { threshold: .3 }).observe($('.radar'));

  /* =========================================================
     EQUIPE — órbita
     ========================================================= */
  const ORB = [
    'Movimento, dor e reabilitação — na clínica ou em casa.',
    'Facial e corporal, para homens e mulheres.',
    'Voz, fala, deglutição e linguagem, em todas as idades.',
    'Alimentação que acompanha seu tratamento e seus objetivos.',
    'Escuta e suporte emocional em cada fase do cuidado.',
    'Autonomia e independência nas atividades do dia a dia.'
  ];
  const orbDesc = $('.orbit__desc'), planets = $$('.planet');
  let orbIdx = 0, orbTimer;
  const setOrb = (k) => {
    orbIdx = k;
    planets.forEach(p => p.classList.toggle('is-active', +p.dataset.k === k));
    orbDesc.style.opacity = 0;
    setTimeout(() => { orbDesc.textContent = ORB[k]; orbDesc.style.opacity = 1; }, 220);
    $('.orbit__you').textContent = planets[k].textContent.trim().split(' ')[0].toLowerCase();
  };
  planets.forEach(p => {
    p.addEventListener('mouseenter', () => { clearInterval(orbTimer); setOrb(+p.dataset.k); });
    p.addEventListener('click', () => { clearInterval(orbTimer); setOrb(+p.dataset.k); });
  });
  $('.orbit__system').addEventListener('mouseleave', () => runOrb());
  const runOrb = () => { clearInterval(orbTimer); orbTimer = setInterval(() => setOrb((orbIdx + 1) % planets.length), 3000); };
  runOrb();

  /* =========================================================
     20 ANOS — preenchimento e linha do tempo
     ========================================================= */
  const years = $('.years'), twenty = $('.years__twenty'), line = $('.line'), lineItems = $$('.line li');
  const paintYears = () => {
    const r = years.getBoundingClientRect(), vh = window.innerHeight;
    const p = Math.max(0, Math.min(1, (vh * 0.75 - r.top) / (r.height * 0.85)));
    twenty.style.setProperty('--fill', (p * 100).toFixed(1) + '%');
    const lr = line.getBoundingClientRect();
    const lp = Math.max(0, Math.min(1, (vh * 0.6 - lr.top) / lr.height));
    line.style.setProperty('--prog', (lp * 100).toFixed(1) + '%');
    lineItems.forEach(li => li.classList.toggle('on', li.getBoundingClientRect().top < vh * 0.72));
  };

  /* =========================================================
     DEPOIMENTOS — baralho arrastável
     ========================================================= */
  const deck = $('.deck');
  let cards = $$('.card', deck), deckIdx = 0;
  const layoutDeck = () => {
    cards.forEach((c, i) => {
      const pos = (i - deckIdx + cards.length) % cards.length;
      c.style.zIndex = cards.length - pos;
      c.style.opacity = pos > 2 ? 0 : 1;
      c.style.transform = `translate(${pos * 18}px, ${pos * -18}px) rotate(${pos * 2.5}deg) scale(${1 - pos * 0.04})`;
      c.style.pointerEvents = pos === 0 ? 'auto' : 'none';
    });
    $('.deck__count b').textContent = deckIdx + 1;
  };
  const nextCard = (dir = 1) => { deckIdx = (deckIdx + dir + cards.length) % cards.length; layoutDeck(); };
  cards.forEach(c => {
    let sx = 0, dx = 0, on = false;
    c.addEventListener('pointerdown', (e) => { on = true; sx = e.clientX; dx = 0; c.style.transition = 'none'; c.setPointerCapture(e.pointerId); });
    c.addEventListener('pointermove', (e) => { if (!on) return; dx = e.clientX - sx; c.style.transform = `translateX(${dx}px) rotate(${dx / 18}deg)`; });
    const end = () => {
      if (!on) return; on = false; c.style.transition = '';
      if (Math.abs(dx) > 90) {
        c.style.transform = `translateX(${Math.sign(dx) * 140}%) rotate(${Math.sign(dx) * 20}deg)`;
        c.style.opacity = 0;
        setTimeout(() => nextCard(1), 260);
      } else layoutDeck();
    };
    c.addEventListener('pointerup', end); c.addEventListener('pointercancel', end);
  });
  $('.deck__next').addEventListener('click', () => nextCard(1));
  $('.deck__prev').addEventListener('click', () => nextCard(-1));
  layoutDeck();

  /* ---------- reveal ---------- */
  $$('.physio__content > *:not(.ptabs):not(.pdetail), .phases__head, .home__txt, .orbit__head, .years__body h2, .voices__score, .call h2, .visit__info > *, .map__head, .aesth__intro').forEach(el => el.setAttribute('data-reveal', ''));
  const revIO = new IntersectionObserver((ents) => ents.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); revIO.unobserve(en.target); } }), { threshold: .12, rootMargin: '0px 0px -40px 0px' });
  $$('[data-reveal]').forEach((el, i) => { el.style.transitionDelay = (i % 4) * 0.07 + 's'; revIO.observe(el); });

  /* ---------- loop de scroll ---------- */
  let ticking = false;
  const onScroll = () => {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => { onScrollUI(); paintWords(); paintAesth(); paintYears(); ticking = false; });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', () => { sizeAesth(); onScroll(); });
  sizeAesth(); onScroll();
  window.addEventListener('load', () => { sizeAesth(); onScroll(); });

  /* =========================================================
     FORMULÁRIO QUALIFICADOR → WHATSAPP
     ========================================================= */
  const modal = $('#modal'), form = $('.qform'), steps = $$('.qstep'), bars = $$('.steps i');
  const btnNext = $('.qnext'), btnBack = $('.qback');
  let step = 1, lastFocus = null;

  const AREA = {
    'fisio-clinica': { label: 'Fisioterapia na clínica', q: 'O que mais se aproxima do seu caso?', subs: ['Dor na coluna', 'Dor no ombro, joelho ou quadril', 'Pré ou pós-operatório', 'RPG / postura', 'Fisioterapia pélvica', 'Lesão esportiva', 'Outro'] },
    'fisio-domiciliar': { label: 'Fisioterapia domiciliar', q: 'Para quem é o atendimento em casa?', subs: ['Paciente acamado', 'Idoso com dificuldade de locomoção', 'Pós-operatório', 'Pós-internação / AVC', 'Reabilitação neurológica', 'Outro'] },
    'estetica-facial': { label: 'Estética facial', q: 'Qual procedimento te interessa?', subs: ['Toxina botulínica (botox)', 'Bioestimulador de colágeno', 'Harmonização facial', 'Lábios', 'Microagulhamento', 'Limpeza de pele', 'Quero uma avaliação'] },
    'estetica-corporal': { label: 'Estética corporal e massagens', q: 'Qual é o seu objetivo?', subs: ['Gordura localizada', 'Flacidez / celulite', 'Drenagem linfática', 'Massagem relaxante', 'Pré e pós-operatório de plástica', 'Quero uma avaliação'] },
    'multi': { label: 'Outras especialidades', q: 'Com qual especialidade quer falar?', subs: ['Fonoaudiologia', 'Nutrição', 'Psicologia', 'Terapia ocupacional'] }
  };

  const renderSubs = () => {
    const a = form.area.value, conf = AREA[a];
    if (!conf) return;
    $('.q2-title').textContent = conf.q;
    const prev = form.querySelector('input[name="sub"]:checked')?.value;
    $('#subOpts').innerHTML = conf.subs.map(s =>
      `<label class="chip"><input type="radio" name="sub" value="${s}"${s === prev ? ' checked' : ''}><span>${s}</span></label>`).join('');
  };

  const goto = (n) => {
    step = n;
    steps.forEach(s => s.classList.toggle('is-on', +s.dataset.step === n));
    bars.forEach((b, i) => b.classList.toggle('on', i < n));
    btnBack.classList.toggle('show', n > 1);
    $('span', btnNext).textContent = n === 4 ? 'Enviar e abrir WhatsApp' : 'Continuar';
    const first = steps[n - 1].querySelector('input');
    if (first && !isMobile()) setTimeout(() => first.focus({ preventScroll: true }), 80);
    $('.modal__box').scrollTop = 0;
  };
  const err = (msg) => { const e = $('.qerr', steps[step - 1]); e.textContent = msg; if (msg) setTimeout(() => (e.textContent = ''), 3500); };

  const openModal = (pre, detail) => {
    lastFocus = document.activeElement;
    resetForm();
    if (pre && AREA[pre]) {
      form.querySelector(`input[name="area"][value="${pre}"]`).checked = true;
      renderSubs();
      if (detail) {
        const match = [...form.querySelectorAll('input[name="sub"]')].find(i => detail.toLowerCase().includes(i.value.toLowerCase().split(' (')[0].split(' /')[0]));
        if (match) match.checked = true;
      }
      goto(2);
    }
    modal.classList.add('open'); modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lock');
    setTimeout(() => $('.modal__x').focus({ preventScroll: true }), 50);
  };
  const closeModal = () => {
    modal.classList.remove('open'); modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('lock');
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  };
  function resetForm() {
    form.reset(); form.classList.remove('done');
    $('#subOpts').innerHTML = '';
    $('.field--plano').classList.remove('show');
    $$('.field input').forEach(i => i.classList.remove('bad'));
    goto(1);
  }

  $$('[data-open-form]').forEach(b => b.addEventListener('click', (e) => {
    e.preventDefault();
    if (drawer.classList.contains('open')) toggleDrawer(false);
    openModal(b.dataset.pre, b.dataset.detail);
  }));
  $$('[data-close]', modal).forEach(b => b.addEventListener('click', closeModal));
  document.addEventListener('keydown', (e) => {
    if (!modal.classList.contains('open')) return;
    if (e.key === 'Escape') closeModal();
    if (e.key === 'Tab') { // foco preso no diálogo
      const f = $$('button, a[href], input', $('.modal__box')).filter(el => el.offsetParent !== null);
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  form.addEventListener('change', (e) => {
    if (e.target.name === 'area') { renderSubs(); setTimeout(() => goto(2), 260); }
    if (e.target.name === 'sub') setTimeout(() => goto(3), 260);
    if (e.target.name === 'pagamento') $('.field--plano').classList.toggle('show', e.target.value === 'Convênio');
  });

  // máscara de telefone
  const fone = $('#fone');
  fone.addEventListener('input', () => {
    let d = fone.value.replace(/\D/g, '').slice(0, 11);
    if (d.length > 10) d = d.replace(/(\d{2})(\d{5})(\d{0,4})/, '($1) $2-$3');
    else if (d.length > 6) d = d.replace(/(\d{2})(\d{4})(\d{0,4})/, '($1) $2-$3');
    else if (d.length > 2) d = d.replace(/(\d{2})(\d{0,5})/, '($1) $2');
    else if (d.length) d = d.replace(/(\d{0,2})/, '($1');
    fone.value = d;
  });

  const buildMessage = () => {
    const f = form;
    const lines = [
      'Olá, Pró Physis! Vim pelo site e gostaria de agendar.',
      '',
      `*Nome:* ${f.nome.value.trim()}`,
      `*Procuro:* ${AREA[f.area.value].label}`,
      `*Detalhe:* ${f.sub.value}`,
      `*Atendimento:* ${f.pagamento.value}${f.pagamento.value === 'Convênio' && f.plano.value.trim() ? ' (' + f.plano.value.trim() + ')' : ''}`,
      `*Melhor período:* ${f.periodo.value}`,
      `*WhatsApp:* ${f.fone.value}`
    ];
    return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
  };

  btnNext.addEventListener('click', () => {
    if (step === 1) { if (!form.area.value) return err('Escolha uma das opções para continuar.'); renderSubs(); return goto(2); }
    if (step === 2) { if (!form.sub.value) return err('Selecione a opção mais próxima do seu caso.'); return goto(3); }
    if (step === 3) {
      if (!form.pagamento.value) return err('Conte se será por convênio ou particular.');
      if (!form.periodo.value) return err('Escolha o melhor período para você.');
      return goto(4);
    }
    if (step === 4) {
      const nome = form.nome.value.trim(), tel = form.fone.value.replace(/\D/g, '');
      form.nome.classList.toggle('bad', nome.length < 3);
      form.fone.classList.toggle('bad', tel.length < 10);
      if (nome.length < 3) return err('Digite seu nome, por favor.');
      if (tel.length < 10) return err('Digite um WhatsApp válido com DDD.');
      const url = buildMessage();
      $('.qdone__wa').href = url;
      $('.qdone__name').textContent = nome.split(' ')[0];
      bars.forEach(b => b.classList.add('on'));
      form.classList.add('done');
      window.open(url, '_blank', 'noopener');
    }
  });
  btnBack.addEventListener('click', () => step > 1 && goto(step - 1));
  $('.qdone__redo').addEventListener('click', resetForm);
})();
