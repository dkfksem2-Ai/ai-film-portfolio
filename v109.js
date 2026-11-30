/* V10.9 — 첫 화면 작품 카드: 마우스를 올렸을 때만 예고 영상을 불러와 재생(처음 열 때는 사진만) */
(() => {
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const save = navigator.connection && navigator.connection.saveData;
  if (!fine || reduce || save) return;
  document.querySelectorAll('.hx-film[data-teaser]').forEach(card => {
    const box = card.querySelector('.hx-thumb'); if (!box) return;
    let v = null, t = 0;
    const on = () => {
      clearTimeout(t);
      t = setTimeout(() => {
        if (!v) {
          v = document.createElement('video');
          v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto';
          v.setAttribute('aria-hidden', 'true'); v.src = card.dataset.teaser;
          box.appendChild(v);
        }
        const p = v.play(); if (p && p.catch) p.catch(() => {});
        card.classList.add('is-teasing');
      }, 140);   // 스쳐 지나갈 때는 불러오지 않음
    };
    const off = () => { clearTimeout(t); card.classList.remove('is-teasing'); if (v) v.pause(); };
    card.addEventListener('pointerenter', on);
    card.addEventListener('pointerleave', off);
    card.addEventListener('focusin', on);
    card.addEventListener('focusout', e => { if (!card.contains(e.relatedTarget)) off(); });
  });
})();
