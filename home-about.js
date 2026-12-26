(() => {
  'use strict';
  if (new URLSearchParams(location.search).has('story')) return;
  const about = document.querySelector('#about.home-contact');
  if (!about) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const mouse = matchMedia('(any-hover: hover) and (any-pointer: fine)');
  const remote = document.getElementById('qn');
  new ResizeObserver(() => {
    about.style.setProperty('--remote-height', remote.offsetHeight + 'px');
  }).observe(remote);

  const marquee = about.querySelector('.about-marquee');
  const track = marquee.firstElementChild;
  track.append(track.firstElementChild.cloneNode(true));
  marquee.classList.add('is-ready');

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

  // 12차: 배경 — 네 작품 화면을 흐리게 깔고 천천히 바꾼다(화면에 보일 때만).
  const bgs = [...about.querySelectorAll('.about-bg img')];
  let bgIndex = 0, bgTimer = 0;
  const showBg = i => bgs.forEach((img, k) => img.classList.toggle('is-on', k === i));
  showBg(0);
  const cycle = on => {
    clearInterval(bgTimer);
    if (on && !motion.matches) bgTimer = setInterval(() => { bgIndex = (bgIndex + 1) % bgs.length; showBg(bgIndex); }, 6500);
  };
  new IntersectionObserver(entries => cycle(entries[0].isIntersecting)).observe(about);
})();
