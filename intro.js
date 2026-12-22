/* 첫 방문 인트로 (2026-12-22)
   소리 없는 10초 영상 → 기존 첫 화면으로 겹쳐 넘어감. 건너뛰기: 버튼 · 화면 누르기 · 스크롤 · 아무 키.
   보일지 말지는 index.html <head>의 짧은 스크립트가 정한다(html.intro-on). */
(function () {
  'use strict';
  const root = document.documentElement, box = document.getElementById('intro');
  if (!box || !root.classList.contains('intro-on')) { if (box) box.remove(); return; }
  const skip = box.querySelector('.intro-skip'), film = document.createElement('video');
  let done = false, timer = 0;

  film.muted = film.defaultMuted = true; film.playsInline = true; film.autoplay = true; film.preload = 'auto';
  film.setAttribute('muted', ''); film.setAttribute('playsinline', ''); film.setAttribute('aria-hidden', 'true');
  film.disablePictureInPicture = true; film.tabIndex = -1;
  const tall = innerWidth / innerHeight < .74;
  film.poster = 'assets/intro-1222.jpg';
  film.src = 'assets/' + (tall ? 'intro-1222-m.mp4' : 'intro-1222.mp4');

  function finish(quick) {
    if (done) return;
    done = true; clearTimeout(timer);
    for (const [type, fn, opt] of listeners) removeEventListener(type, fn, opt);
    if (quick) { root.classList.add('intro-quick'); film.pause(); }
    root.classList.add('intro-out');
    setTimeout(() => {
      root.classList.remove('intro-on', 'intro-out', 'intro-quick');
      film.removeAttribute('src'); film.load(); box.remove();
    }, quick ? 430 : 940);
  }
  // 화면이 멈춘 채로 기다리게 하지 않는다: 3초 안에 못 나오거나 중간에 3초 넘게 끊기면 첫 화면으로
  function watch() { clearTimeout(timer); timer = setTimeout(() => document.hidden ? watch() : finish(true), 3000); }
  const byScroll = e => { e.preventDefault(); finish(true); };
  const byKey = e => {
    if (e.ctrlKey || e.metaKey || e.altKey || ['Tab', 'Shift', 'Control', 'Alt', 'Meta'].includes(e.key) || /^F\d+$/.test(e.key)) return;
    e.preventDefault(); e.stopPropagation(); finish(true);
  };
  const listeners = [['wheel', byScroll, { passive: false }], ['touchmove', byScroll, { passive: false }], ['keydown', byKey, true]];
  for (const [type, fn, opt] of listeners) addEventListener(type, fn, opt);
  box.addEventListener('click', () => finish(true));

  film.addEventListener('ended', () => finish(false));
  film.addEventListener('error', () => finish(true));
  film.addEventListener('waiting', watch);
  film.addEventListener('playing', () => clearTimeout(timer));
  document.addEventListener('visibilitychange', () => { if (!done && !document.hidden && film.paused && !film.ended) film.play().catch(() => finish(true)); });
  watch();
  box.prepend(film);
  const start = film.play();
  if (start) start.catch(() => { if (!document.hidden) finish(true); });
  skip.focus({ preventScroll: true });
})();
