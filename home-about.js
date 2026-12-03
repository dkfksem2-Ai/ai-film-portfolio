(() => {
  'use strict';
  if (new URLSearchParams(location.search).has('story')) return;
  const about = document.querySelector('#about.home-contact');
  if (!about) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const mouse = matchMedia('(any-hover: hover) and (any-pointer: fine)');
  const intro = about.querySelector('.about-opening');
  if (!motion.matches && 'IntersectionObserver' in window) {
    intro.classList.add('await-reveal');
    const io = new IntersectionObserver(entries => {
      if (!entries[0].isIntersecting) return;
      intro.classList.remove('await-reveal');
      intro.classList.add('is-entering');
      intro.querySelector('.about-words b').addEventListener('animationend', () => {
        intro.classList.remove('is-entering');
      }, {once: true});
      io.disconnect();
    });
    io.observe(intro);
    motion.addEventListener('change', () => {
      if (motion.matches) { intro.classList.remove('await-reveal','is-entering'); io.disconnect(); }
    });
  }

  const remote = document.getElementById('qn');
  new ResizeObserver(() => {
    about.style.setProperty('--remote-height', remote.offsetHeight + 'px');
  }).observe(remote);

  const marquee = about.querySelector('.about-marquee');
  const track = marquee.firstElementChild;
  track.append(track.firstElementChild.cloneNode(true));
  marquee.classList.add('is-ready');

  const list = about.querySelector('.about-links');
  const preview = document.createElement('img');
  preview.className = 'about-poster';
  preview.alt = '';
  preview.hidden = true;
  preview.setAttribute('aria-hidden','true');
  document.body.append(preview);
  const hidePreview = () => { preview.hidden = true; };
  list.addEventListener('pointermove', event => {
    const link = event.target.closest('a[data-poster]');
    if (!link || event.pointerType === 'touch' || !mouse.matches || motion.matches) {
      hidePreview();
      return;
    }
    if (preview.getAttribute('src') !== link.dataset.poster) preview.src = link.dataset.poster;
    preview.hidden = false;
    const width = preview.offsetWidth, height = preview.offsetHeight;
    const x = event.clientX + 18 + width < innerWidth ? event.clientX + 18 : event.clientX - width - 18;
    const y = event.clientY + 18 + height < innerHeight ? event.clientY + 18 : event.clientY - height - 18;
    preview.style.left = Math.max(4,x) + 'px';
    preview.style.top = Math.max(4,y) + 'px';
  });
  list.addEventListener('pointerleave',hidePreview);
  list.addEventListener('pointerdown',hidePreview);
  addEventListener('blur',hidePreview);
  document.addEventListener('scroll', () => {
    if (!list.matches(':hover')) hidePreview();
  },{passive:true});
  motion.addEventListener('change',hidePreview);

  const copy = about.querySelector('#copy-mail');
  const resetCopyPosition = () => { copy.style.translate = ''; };
  copy.addEventListener('pointermove', event => {
    if (motion.matches || !mouse.matches || event.pointerType === 'touch') return;
    const r = copy.getBoundingClientRect();
    const x = event.clientX - r.left - r.width/2, y = event.clientY - r.top - r.height/2;
    const fraction = Math.min(.22, 8 / (Math.hypot(x, y) || 1));
    copy.style.translate = (x*fraction) + 'px ' + (y*fraction) + 'px';
  });
  copy.addEventListener('pointerleave',resetCopyPosition);
  motion.addEventListener('change',resetCopyPosition);

  const clock = about.querySelector('.seoul-clock');
  const seoulTime = new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
  function updateClock() {
    const now = new Date();
    clock.dateTime = now.toISOString();
    clock.textContent = '서울 ' + seoulTime.format(now);
    clock.hidden = false;
  }
  updateClock();
  setTimeout(() => { updateClock(); setInterval(updateClock,60000); },60000 - Date.now() % 60000);

  const signature = about.querySelector('.about-signature');
  const name = signature.firstElementChild;
  function fitName() {
    const width = signature.clientWidth - 2 * parseFloat(getComputedStyle(signature).paddingLeft);
    if (name.offsetWidth) signature.style.setProperty('--name-scale', String(width / name.offsetWidth));
  }
  new ResizeObserver(fitName).observe(signature);
  document.fonts.ready.then(fitName);
})();
