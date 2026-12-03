(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  // Work-screen recordings: play silently only while visible; with reduced motion show the poster and native controls.
  const videos = [...document.querySelectorAll('video[data-visible-play]')];
  if (videos.length) {
    const visible = new Set();
    const sync = () => {
      for (const video of videos) {
        video.controls = reduced.matches;
        if (reduced.matches || document.hidden || !visible.has(video)) {
          if (!video.paused && !video.dataset.userPlay) video.pause();
          continue;
        }
        video.play().catch(() => {});
      }
    };
    for (const video of videos) {
      video.muted = true;
      video.addEventListener('play', () => { if (reduced.matches) video.dataset.userPlay = '1'; });
      video.addEventListener('pause', () => { delete video.dataset.userPlay; });
    }
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target);
          else visible.delete(entry.target);
        }
        sync();
      }, {threshold: .35});
      videos.forEach(video => io.observe(video));
    }
    document.addEventListener('visibilitychange', sync);
    reduced.addEventListener('change', sync);
    sync();
  }

  // Step switcher (AI original → erase → replace): click or ←/→ changes the picture; the zoom opens on the same step.
  document.querySelectorAll('.pr-wash').forEach(card => {
    const tabs = [...card.querySelectorAll('[role="tab"]')];
    const view = card.querySelector('.pr-wash-view');
    const image = view.querySelector('img');
    const sources = image.dataset.steps.split('|');
    const alts = image.dataset.alts.split('|');
    sources.forEach(src => { const pre = new Image(); pre.src = src; });
    function select(index, focus) {
      index = (index + tabs.length) % tabs.length;
      tabs.forEach((tab, i) => {
        const on = i === index;
        tab.setAttribute('aria-selected', String(on));
        tab.tabIndex = on ? 0 : -1;
      });
      image.src = sources[index];
      image.alt = alts[index];
      view.dataset.galleryIndex = String(index);
      if (focus) tabs[index].focus();
    }
    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => select(i));
      tab.addEventListener('keydown', e => {
        if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
        e.preventDefault();
        select(i + (e.key === 'ArrowLeft' ? -1 : 1), true);
      });
    });
    view.addEventListener('keydown', e => {
      if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
      e.preventDefault();
      const current = tabs.findIndex(tab => tab.getAttribute('aria-selected') === 'true');
      select(current + (e.key === 'ArrowLeft' ? -1 : 1));
    });
  });
})();
