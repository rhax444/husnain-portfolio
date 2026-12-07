(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const isMobile = () => window.matchMedia('(max-width: 767px)').matches;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Preloader curve (top-down reveal) ---------- */
  const pre = $('.preloader');
  const path = pre && $('path', pre);
  if (pre && !reduce) {
    const dur = 1100, start = performance.now();
    const ease = t => 1 - Math.pow(1 - t, 3);
    const frame = now => {
      const t = Math.min((now - start) / dur, 1), e = ease(t);
      const edge = 1000 - 1000 * e;                // bottom edge moves up
      const bulge = Math.sin(Math.PI * t) * 260;    // curve depth
      path.setAttribute('d', `M0,0 L1000,0 L1000,${edge} Q500,${edge - bulge} 0,${edge} Z`);
      t < 1 ? requestAnimationFrame(frame) : pre.classList.add('done');
    };
    requestAnimationFrame(frame);
  } else if (pre) pre.classList.add('done');

  /* ---------- Theme ---------- */
  const themeBtn = $('.theme-btn');
  const setTheme = light => {
    document.body.classList.toggle('theme-light', light);
    $('i', themeBtn).className = light ? 'far fa-moon' : 'far fa-sun';
    try { localStorage.setItem('hb-theme', light ? 'light' : 'dark'); } catch (e) {}
  };
  try { if (localStorage.getItem('hb-theme') === 'light') setTheme(true); } catch (e) {}
  themeBtn.addEventListener('click', () => setTheme(!document.body.classList.contains('theme-light')));

  /* ---------- Burger: sidebar on desktop, nav on mobile ---------- */
  const header = $('.header'), sidebar = $('.content-sidebar'), overlay = $('.s_overlay');
  const toggleSidebar = open => {
    sidebar.classList.toggle('open', open);
    overlay.classList.toggle('open', open);
    sidebar.setAttribute('aria-hidden', String(!open));
  };
  $('.menu-btn').addEventListener('click', () => {
    if (isMobile()) header.classList.toggle('menu-open');
    else toggleSidebar(!sidebar.classList.contains('open'));
  });
  $$('[data-close-sidebar]').forEach(el => el.addEventListener('click', () => toggleSidebar(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { toggleSidebar(false); header.classList.remove('menu-open'); } });

  /* ---------- One-page nav active state ---------- */
  const links = $$('.top-menu a');
  links.forEach(a => a.addEventListener('click', () => header.classList.remove('menu-open')));
  const sections = links.map(a => $(a.getAttribute('href')));
  const onScroll = () => {
    const y = window.scrollY + window.innerHeight * 0.35;
    let idx = 0;
    sections.forEach((s, i) => { if (s && s.offsetTop <= y) idx = i; });
    if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 4) idx = sections.length - 1;
    links.forEach((a, i) => a.parentElement.classList.toggle('active', i === idx));
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Text rotators ---------- */
  $$('.rotator').forEach(r => {
    const words = r.dataset.words.split('|');
    let i = 0;
    setInterval(() => {
      i = (i + 1) % words.length;
      r.innerHTML = '';
      const s = document.createElement('span');
      s.textContent = words[i];
      r.appendChild(s);
    }, 3200);
  });

  /* ---------- Language dots ---------- */
  $$('.dots').forEach(d => {
    const p = +d.dataset.p, on = Math.round(p / 10);
    d.innerHTML = Array.from({ length: 10 }, (_, i) => `<i data-on="${i < on ? 1 : 0}"></i>`).join('') + `<b>${p}%</b>`;
  });

  /* ---------- Reveal + skill animations ---------- */
  const animate = el => {
    el.classList.add('in');
    $$('.skill-progress span', el).forEach(s => { s.style.width = s.dataset.w + '%'; });
    $$('.circle-item', el).forEach(c => {
      const bar = $('.bar', c), len = 2 * Math.PI * 43;
      bar.style.strokeDasharray = len;
      bar.style.strokeDashoffset = len * (1 - c.dataset.p / 100);
    });
    $$('.dots i', el).forEach((dot, i) => setTimeout(() => dot.classList.toggle('on', dot.dataset.on === '1'), 60 * (i % 10)));
    $$('[data-count]', el).forEach(n => {
      if (n.dataset.done) return; n.dataset.done = 1;
      const target = parseFloat(n.dataset.count), dec = +(n.dataset.dec || 0), t0 = performance.now();
      const tick = now => {
        const t = Math.min((now - t0) / 1800, 1), v = target * (1 - Math.pow(1 - t, 3));
        n.textContent = v.toFixed(dec);
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  };
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver(entries => entries.forEach(en => {
      if (en.isIntersecting) { animate(en.target); io.unobserve(en.target); }
    }), { threshold: 0.12 });
    $$('.reveal').forEach(el => io.observe(el));
  } else $$('.reveal').forEach(animate);

  /* ---------- Filters ---------- */
  $$('.filter-menu').forEach(menu => {
    const list = menu.nextElementSibling;
    menu.addEventListener('click', e => {
      const btn = e.target.closest('.f_btn'); if (!btn) return;
      $$('.f_btn', menu).forEach(b => b.classList.toggle('active', b === btn));
      const f = btn.dataset.filter;
      [...list.children].forEach(item => {
        const show = f === '*' || item.dataset.cat.split(' ').includes(f);
        item.classList.toggle('hide', !show);
        if (show) { item.animate([{ opacity: 0, transform: 'scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 500, easing: 'cubic-bezier(.22,1,.36,1)' }); }
      });
    });
  });

  /* ---------- Resume timeline slider ---------- */
  const tl = $('.timeline');
  if (tl) {
    const track = $('.timeline-track', tl), dotsWrap = $('.tl-dots', tl), items = $$('.tl-item', tl);
    let page = 0, timer;
    const perView = () => (isMobile() ? 1 : 2);
    const pages = () => Math.max(1, items.length - perView() + 1);
    const go = p => {
      page = (p + pages()) % pages();
      track.style.transform = `translateX(-${page * (100 / perView())}%)`;
      $$('button', dotsWrap).forEach((b, i) => b.classList.toggle('active', i === page));
    };
    const build = () => {
      dotsWrap.innerHTML = Array.from({ length: pages() }, (_, i) => `<button aria-label="Slide ${i + 1}"></button>`).join('');
      $$('button', dotsWrap).forEach((b, i) => b.addEventListener('click', () => { go(i); restart(); }));
      go(Math.min(page, pages() - 1));
    };
    const restart = () => { clearInterval(timer); timer = setInterval(() => go(page + 1), 5000); };
    // swipe
    let sx = null;
    track.addEventListener('pointerdown', e => { sx = e.clientX; });
    window.addEventListener('pointerup', e => {
      if (sx === null) return;
      const dx = e.clientX - sx; sx = null;
      if (Math.abs(dx) > 40) { go(page + (dx < 0 ? 1 : -1)); restart(); }
    });
    build(); restart();
    let lastPV = perView();
    window.addEventListener('resize', () => { if (perView() !== lastPV) { lastPV = perView(); build(); } });
  }

  /* ---------- Contact form → mail client ---------- */
  const form = $('#contact-form');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const note = $('.form-note', form);
    let ok = true;
    $$('input, textarea', form).forEach(f => {
      const bad = !f.value.trim() || (f.type === 'email' && !/^\S+@\S+\.\S+$/.test(f.value));
      f.classList.toggle('field-error', bad); if (bad) ok = false;
    });
    if (!ok) { note.textContent = 'Please fill in all fields with a valid email.'; return; }
    const { name, email, message } = Object.fromEntries(new FormData(form));
    const subject = encodeURIComponent(`Portfolio enquiry from ${name}`);
    const body = encodeURIComponent(`${message}\n\n— ${name} (${email})`);
    window.location.href = `mailto:husnainbutt399@gmail.com?subject=${subject}&body=${body}`;
    note.textContent = 'Opening your email app…';
    form.reset();
  });

  /* ---------- Custom cursor ---------- */
  const cursor = $('.cursor');
  if (cursor && window.matchMedia('(hover: hover)').matches) {
    let x = 0, y = 0, cx = 0, cy = 0;
    document.addEventListener('mousemove', e => { x = e.clientX; y = e.clientY; cursor.classList.add('visible'); });
    document.addEventListener('mouseleave', () => cursor.classList.remove('visible'));
    const loop = () => { cx += (x - cx) * 0.2; cy += (y - cy) * 0.2; cursor.style.transform = `translate(${cx}px, ${cy}px)`; requestAnimationFrame(loop); };
    loop();
    document.addEventListener('mouseover', e => cursor.classList.toggle('hover', !!e.target.closest('a, button, input, textarea')));
  }

  const yr = $('#year'); if (yr) yr.textContent = new Date().getFullYear();
})();
