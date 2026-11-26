(() => {
  'use strict';

  // To receive messages directly, paste a form endpoint here (for example from Formspree).
  // While empty, "Send Message" opens the visitor's email app with the message filled in.
  const FORM_ENDPOINT = '';
  const EMAIL = 'nnrgurunagaraj0606@gmail.com';

  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Toast */
  let toastTimer;
  function toast(text) {
    const el = $('#toast');
    el.textContent = text;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 3500);
  }

  /* Scroll progress (the current page is highlighted in the HTML) */
  const progress = $('#progress');
  function onScroll() {
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? Math.min(scrollY / max, 1) : 0})`;
  }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  /* Fade-in on scroll */
  if (!reduced && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.filter(e => e.isIntersecting).forEach((e, i) => {
        e.target.style.transitionDelay = `${i * 90}ms`;
        e.target.classList.remove('pre');
        setTimeout(() => { e.target.style.transitionDelay = ''; }, 1000);
        io.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    $$('.reveal').forEach(el => {
      if (el.getBoundingClientRect().top > innerHeight) { el.classList.add('pre'); io.observe(el); }
    });
  }

  /* Typing effect */
  const typed = $('#typed');
  const roles = ['Full Stack Developer', 'Java Developer', 'Problem Solver', 'AI Enthusiast'];
  let role = 0, chars = roles[0].length, deleting = true;
  function type() {
    if (reduced) {
      role = (role + 1) % roles.length;
      typed.textContent = roles[role];
      return setTimeout(type, 2800);
    }
    chars += deleting ? -1 : 1;
    typed.textContent = roles[role].slice(0, chars);
    let wait = deleting ? 40 : 80;
    if (deleting && chars === 0) { deleting = false; role = (role + 1) % roles.length; wait = 300; }
    else if (!deleting && chars === roles[role].length) { deleting = true; wait = 1800; }
    setTimeout(type, wait);
  }
  if (typed) setTimeout(type, 2000);

  /* 3D tilt on project cards (mouse only) */
  if (!reduced && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    $$('.tilt').forEach(card => {
      card.addEventListener('pointermove', e => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        card.style.setProperty('--ry', `${(x - 0.5) * 9}deg`);
        card.style.setProperty('--rx', `${(0.5 - y) * 9}deg`);
        card.style.setProperty('--mx', `${x * 100}%`);
        card.style.setProperty('--my', `${y * 100}%`);
      });
      card.addEventListener('pointerleave', () => {
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
      });
    });
  }

  /* Particle network background */
  const canvas = $('#particles');
  const ctx = canvas.getContext('2d');
  if (ctx) {
    let w = 0, h = 0, dots = [], frame = 0;
    const mouse = { x: -999, y: -999 };
    function resize() {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      const newW = innerWidth, newH = innerHeight;
      const rebuild = newW !== w;
      w = newW; h = newH;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (rebuild) {
        const count = Math.min(Math.round(w * h / 17000), 80);
        dots = Array.from({ length: count }, () => ({
          x: Math.random() * w, y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.3, vy: (Math.random() - 0.5) * 0.3,
          r: Math.random() * 1.5 + 0.6
        }));
      }
      draw();
    }
    function link(a, b, dist, strength) {
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d >= dist) return;
      ctx.strokeStyle = `rgba(80,160,255,${(1 - d / dist) * strength})`;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
    function draw() {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(110,210,255,.7)';
      dots.forEach((p, i) => {
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
        for (let j = i + 1; j < dots.length; j++) link(p, dots[j], 120, 0.22);
        link(p, mouse, 170, 0.5);
      });
    }
    function loop() {
      dots.forEach(p => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
      });
      draw();
      frame = requestAnimationFrame(loop);
    }
    addEventListener('resize', resize);
    addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
    document.addEventListener('pointerleave', () => { mouse.x = mouse.y = -999; });
    document.addEventListener('visibilitychange', () => {
      cancelAnimationFrame(frame);
      if (!document.hidden && !reduced) loop();
    });
    resize();
    if (!reduced) loop();
  }

  /* Clipboard */
  async function copy(text, done) {
    try { await navigator.clipboard.writeText(text); toast(done); }
    catch { toast('Copy is blocked here. Select the text and copy it manually.'); }
  }
  $$('[data-copy]').forEach(b => b.addEventListener('click', () => copy(b.dataset.copy, 'Email address copied')));

  /* Contact form */
  const form = $('#contactForm');
  const status = $('#formStatus');
  const copyMsg = $('#copyMsg');
  let draft = '';
  function say(text, isError = false) {
    status.textContent = text;
    status.classList.toggle('error', isError);
  }
  form?.addEventListener('input', e => e.target.removeAttribute('aria-invalid'));
  form?.addEventListener('submit', async e => {
    e.preventDefault();
    const fields = ['name', 'email', 'message'].map(id => $('#' + id));
    const bad = fields.filter(f => !f.value.trim() || !f.checkValidity());
    fields.forEach(f => f.setAttribute('aria-invalid', String(bad.includes(f))));
    if (bad.length) {
      say('Please add your name, a valid email address and a message.', true);
      bad[0].focus();
      return;
    }
    const [name, email, message] = fields.map(f => f.value.trim());
    const subject = $('#subject').value.trim() || `Portfolio enquiry from ${name}`;
    if (FORM_ENDPOINT) {
      say('Sending…');
      try {
        const res = await fetch(FORM_ENDPOINT, { method: 'POST', headers: { Accept: 'application/json' }, body: new FormData(form) });
        if (!res.ok) throw new Error(res.status);
        form.reset();
        say('Message sent. Thank you!');
      } catch {
        say(`The message didn’t send. Please email ${EMAIL} instead.`, true);
      }
      return;
    }
    const body = `${message}\n\nFrom: ${name} (${email})`;
    draft = `To: ${EMAIL}\nSubject: ${subject}\n\n${body}`;
    copyMsg.hidden = false;
    say(`Your email app should open with this message. Press send there to deliver it. If nothing opens, copy the message and email it to ${EMAIL}.`);
    location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });
  copyMsg?.addEventListener('click', () => copy(draft, 'Message copied'));
  $('#hireBtn')?.addEventListener('click', () => {
    const subject = $('#subject'), message = $('#message');
    if (!subject.value) subject.value = 'Job opportunity for N Guru Prasad';
    if (!message.value) message.value = 'Hi Guru Prasad,\n\nWe would like to talk with you about a role at our company.\n';
    $('#name').focus();
    say('Subject and message filled in. Add your name and email, then press Send Message.');
  });

  /* Resume download inside a Claude artifact, where plain file links are blocked.
     On normal web hosting window.claude is absent and the link downloads the PDF. */
  const resumeBtn = $('#resumeBtn');
  if (resumeBtn && window.claude?.use) {
    const ready = window.claude.use('downloads').catch(() => null);
    resumeBtn.addEventListener('click', async e => {
      e.preventDefault();
      const downloads = await ready;
      if (!downloads) return toast(`Download isn’t available in this view. Email ${EMAIL} for the resume.`);
      try {
        const res = await fetch(resumeBtn.getAttribute('href'));
        if (!res.ok) throw new Error(res.status);
        await downloads.save({ filename: 'N-Guru-Prasad-Resume.pdf', data: await res.blob() });
      } catch (err) {
        if (err?.code !== 'declined') toast('The resume couldn’t be downloaded. Please try again.');
      }
    });
  }
})();
