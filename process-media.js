(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  // Work-screen recordings loop silently while on screen and pause when scrolled away.
  // With reduced motion they do not autoplay; native controls are shown instead.
  const videos = [...document.querySelectorAll('video[data-visible-play]')];
  if (videos.length) {
    const visible = new Set();
    const sync = () => {
      for (const video of videos) {
        video.controls = reduced.matches;
        if (reduced.matches || document.hidden || !visible.has(video)) {
          if (!reduced.matches) video.pause();
          continue;
        }
        video.play().catch(() => {});
      }
    };
    videos.forEach(video => { video.muted = true; });
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target);
          else visible.delete(entry.target);
        }
        sync();
      }, {threshold: .25});
      videos.forEach(video => io.observe(video));
    } else videos.forEach(video => visible.add(video));
    document.addEventListener('visibilitychange', sync);
    reduced.addEventListener('change', sync);
    sync();
  }

  // Three-stage compare (AI original | erase | replace): drag either seam, or the stage to move the nearest seam.
  document.querySelectorAll('.pr-tri').forEach(box => {
    const stage = box.querySelector('.pr-tri-stage');
    const handles = {a: box.querySelector('[data-handle="a"]'), b: box.querySelector('[data-handle="b"]')};
    const tags = [...box.querySelectorAll('.pr-tri-tag')];
    const gap = 4;
    const pos = {a: 33.3, b: 66.6};
    let active = null;
    function set(which, value) {
      value = Math.max(0, Math.min(100, value));
      if (which === 'a') value = Math.min(value, pos.b - gap);
      else value = Math.max(value, pos.a + gap);
      pos[which] = Math.max(0, Math.min(100, value));
      box.style.setProperty('--' + which, pos[which] + '%');
      handles[which].setAttribute('aria-valuenow', String(Math.round(pos[which])));
      const widths = [pos.a, pos.b - pos.a, 100 - pos.b];
      tags.forEach((tag, i) => tag.classList.toggle('is-hidden', widths[i] < 13));
    }
    const fromX = x => {
      const r = stage.getBoundingClientRect();
      return (x - r.left) / r.width * 100;
    };
    stage.addEventListener('pointerdown', e => {
      if (e.button) return;
      const x = fromX(e.clientX);
      active = e.target.dataset?.handle || (Math.abs(x - pos.a) <= Math.abs(x - pos.b) ? 'a' : 'b');
      stage.setPointerCapture(e.pointerId);
      box.classList.add('is-drag');
      set(active, x);
    });
    stage.addEventListener('pointermove', e => { if (active) set(active, fromX(e.clientX)); });
    const end = () => { active = null; box.classList.remove('is-drag'); };
    stage.addEventListener('pointerup', end);
    stage.addEventListener('pointercancel', end);
    Object.entries(handles).forEach(([which, handle]) => handle.addEventListener('keydown', e => {
      const step = {ArrowLeft: -5, ArrowRight: 5, Home: -100, End: 100}[e.key];
      if (step === undefined) return;
      e.preventDefault();
      set(which, pos[which] + step);
    }));
    set('a', pos.a);
    set('b', pos.b);
  });
})();
