(() => {
  'use strict';

  const work = document.documentElement.dataset.work;
  if (!['memory', 'tumgo', 'team'].includes(work)) return;
  const footer = document.querySelector('.story-footer');
  if (!footer) return;

  const presentations = {
    memory: {
      title: '반찬통의 왕복 · 제작 기준서',
      pdf: 'assets/docs/jeong-jaehwan-bancheon-presentation.pdf',
      folder: 'assets/v1204/pdf/bancheon/',
      pages: ['반찬통의 왕복', '기획 의도', '열여덟 컷, 세 시대', '기억', '도트가 3D로 자란다', '성장',
        '거품이 터지고 현실이 된다', '현실', '엔드카드', '화면 위의 글자', '대사와 소리', '만드는 방식', '마무리'],
      shortcut: {page: 12, label: 'AI로 만든 것 / 손으로 한 것 → 12쪽'},
      thumbsLabel: '제작 기준서 쪽 선택'
    },
    tumgo: {
      title: '틈GO · 60초 광고 기획서 (이전 편집본 기준)',
      note: '이 기획서(V.0919)는 9월 18일 편집본(37컷 · 61.9초)을 기준으로 썼습니다. 사이트에서 재생되는 영상은 그 뒤에 다시 편집한 최종본(42컷)이라 컷 번호와 시각이 기획서와 다릅니다.',
      pdf: 'assets/docs/jeong-jaehwan-tumgo-storyboard.pdf',
      folder: 'assets/v1208/pdf/tumgo/',
      pages: ['표지', '목차', '홍보 대상 개요', '대표 사용자 · 김현우', '현우의 하루와 해결되지 않는 것', '불만이 해소되는 지점',
        '9 시퀀스 · 37컷 · 61.9초', 'CUT 01–04', 'CUT 05–08', 'CUT 09–12', 'CUT 13–16', 'CUT 17–20', 'CUT 21–24',
        'CUT 25–28', 'CUT 29–32', 'CUT 33–36', 'CUT 37 · 엔드카드', '1인칭 회상 내레이션 설계', '생성 · 편집 · 후반 파이프라인'],
      shortcut: {page: 8, label: '컷별 스토리보드 → 8쪽'},
      thumbsLabel: '기획서 쪽 선택'
    },
    team: {
      title: '팀 기획서 · 비상구, 해바라기 놀이학교',
      pdf: 'assets/docs/jeong-jaehwan-team-quest-plan.pdf',
      folder: 'assets/v1207/pdf/team/',
      pages: ['표지', '한 장으로 보는 기획', '친구와 주말에 찾아가는 공포 체험', '반전 한 번으로 남기는 세 가지',
        '공포에서 현실로, 네 박자', '불이 세 번 깜박이는 동안', '본편 상영', '밟는 순간 시작되는 게임',
        '또 밟은 트랩, 닫히는 철창', '콘티대로, 세 번의 점멸', '떨어지고, 달리고, 다시 만난다',
        '발목을 잡는 손, 발밑에서 변하는 그림자', 'GAME OVER는 어디에 떠 있었을까?', '도윤의 한 걸음으로 두 공간을 잇다',
        '반납하는 손에서 두 모델의 얼굴로', '출구에는 누가 남았을까?', '원 기획과 최종 영상, 달라진 점',
        '선생님 피드백 뒤, 93초로 다시 편집하다', '어깨 위의 손, 어디서부터 보여줄까?', '효과가 멈췄을 때 한 문장이 읽히도록',
        '같은 사람, 같은 공간, 같은 제품', '도윤이 문양을 밟자 문이 닫힌다', '화면 속으로 한 걸음'],
      shortcut: {page: 13, label: '내가 맡은 엔딩 연출 → 13쪽'},
      thumbsLabel: '기획서 쪽 선택'
    }
  };

  const section = document.createElement('section');
  section.id = 'presentation-' + work;
  section.className = 'presentation-reader';
  footer.before(section);
  const deck = presentations[work];
  if (!deck) {
    section.hidden = true;
    return;
  }

  section.innerHTML = `<div class="pv-wrap">
    <header class="pv-head"><h2 id="presentation-title"></h2><a class="pv-source" target="_blank" rel="noopener">PDF 원본 열기 ↗</a></header>
    <button type="button" class="pv-page" aria-haspopup="dialog"><img width="1600" height="900" draggable="false"><span aria-hidden="true" class="pv-expand">⛶</span></button>
    <div class="pv-toolbar"><button type="button" class="pv-shortcut"></button><div class="pv-controls"></div></div>
    <div class="pv-thumbs" role="group"></div>
  </div>`;
  section.setAttribute('aria-labelledby','presentation-title');
  section.querySelector('h2').textContent = deck.title;
  section.querySelector('.pv-thumbs').setAttribute('aria-label', deck.thumbsLabel);
  section.querySelector('.pv-source').href = deck.pdf;
  if (deck.note) {
    const note = document.createElement('p');
    note.className = 'pv-note';
    note.textContent = deck.note;
    section.querySelector('.pv-head').after(note);
  }
  const openButton = section.querySelector('.pv-page');
  const pageImage = openButton.querySelector('img');
  const strip = section.querySelector('.pv-thumbs');
  const shortcut = section.querySelector('.pv-shortcut');
  const count = deck.pages.length;
  let current = 1;
  let loaded = false;
  let neighbours = new Map();
  let lightbox;

  function pageURL(page) {
    return deck.folder + 'page-' + String(page).padStart(2, '0') + '.webp';
  }
  function pageTitle() {
    return current + '쪽 · ' + deck.pages[current - 1];
  }
  function setImage(image) {
    image.alt = pageTitle();
    image.src = pageURL(current);
  }
  function loadImages() {
    loaded = true;
    setImage(pageImage);
    const keep = new Map();
    for (const page of [current - 1, current + 1]) {
      if (page < 1 || page > count) continue;
      const img = neighbours.get(page) || new Image();
      if (!img.src) img.src = pageURL(page);
      keep.set(page, img);
    }
    neighbours = keep;
  }
  function makeControls(view) {
    const controls = view.querySelector('.pv-controls');
    controls.innerHTML = '<button type="button" class="pv-arrow" data-step="-1" aria-label="이전 쪽">←</button>' +
      '<span class="pv-count" role="status" aria-live="polite" aria-atomic="true"></span>' +
      '<button type="button" class="pv-arrow" data-step="1" aria-label="다음 쪽">→</button>';
    controls.addEventListener('click', e => {
      const step = e.target.closest('[data-step]');
      if (step) select(current + Number(step.dataset.step));
    });
  }
  function updateControls(view) {
    view.querySelector('.pv-count').textContent = current + ' / ' + count;
    view.querySelector('[data-step="-1"]').setAttribute('aria-disabled', String(current === 1));
    view.querySelector('[data-step="1"]').setAttribute('aria-disabled', String(current === count));
  }
  function handleKey(e) {
    if (e.altKey || e.ctrlKey || e.metaKey || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
    e.preventDefault();
    e.stopPropagation();
    select(current + (e.key === 'ArrowLeft' ? -1 : 1));
  }
  function swipe(surface) {
    let start = null;
    let suppressTapUntil = 0;
    surface.addEventListener('pointerdown', e => {
      if (!e.isPrimary || e.pointerType !== 'touch') return;
      start = {x: e.clientX, y: e.clientY};
    });
    surface.addEventListener('pointercancel', () => { start = null; });
    surface.addEventListener('pointerup', e => {
      if (!start || e.pointerType !== 'touch' || !e.isPrimary) return;
      const dx = e.clientX - start.x, dy = e.clientY - start.y;
      start = null;
      if (Math.abs(dx) < 36 || Math.abs(dx) < 1.4 * Math.abs(dy)) return;
      suppressTapUntil = performance.now() + 400;
      select(current + (dx < 0 ? 1 : -1));
    });
    surface.addEventListener('click', e => {
      if (performance.now() < suppressTapUntil) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    }, true);
  }
  function select(page) {
    if (page < 1 || page > count || page === current) return;
    strip.children[current - 1].removeAttribute('aria-current');
    current = page;
    const selected = strip.children[page - 1];
    selected.setAttribute('aria-current', 'page');
    const left = selected.offsetLeft;
    if (left < strip.scrollLeft) strip.scrollLeft = left;
    else if (left + selected.offsetWidth > strip.scrollLeft + strip.clientWidth) strip.scrollLeft = left + selected.offsetWidth - strip.clientWidth;
    openButton.setAttribute('aria-label', pageTitle() + ' 화면 가득 보기');
    loadImages();
    updateControls(section);
    if (lightbox?.open) {
      setImage(lightbox.querySelector('img'));
      updateControls(lightbox);
    }
  }

  for (let page = 1; page <= count; page++) {
    const thumb = document.createElement('button');
    thumb.type = 'button';
    thumb.className = 'pv-thumbnail';
    thumb.setAttribute('aria-label', page + '쪽 · ' + deck.pages[page - 1]);
    thumb.style.setProperty('--pv-offset', (page - 1) * 100 / Math.max(1, count - 1) + '%');
    const label = document.createElement('span');
    label.textContent = String(page);
    thumb.append(label);
    thumb.addEventListener('click', () => select(page));
    strip.append(thumb);
  }
  strip.style.setProperty('--pv-thumb-image', 'url("' + deck.folder + 'thumbnails.webp")');
  strip.style.setProperty('--pv-thumb-height', count * 100 + '%');
  strip.firstElementChild.setAttribute('aria-current', 'page');
  openButton.setAttribute('aria-label', pageTitle() + ' 화면 가득 보기');
  const jump = deck.shortcut;
  shortcut.hidden = !jump;
  if (jump) {
    shortcut.textContent = jump.label;
    shortcut.addEventListener('click', () => select(jump.page));
  }
  makeControls(section);
  updateControls(section);
  section.addEventListener('keydown', handleKey);
  swipe(openButton);
  openButton.addEventListener('click', () => {
    // The story is an iframe. A modal in its host covers the whole browser viewport.
    let host = document;
    try { host = window.parent.document || document; } catch {}
    lightbox = host.createElement('dialog');
    lightbox.className = 'pv-full';
    lightbox.setAttribute('aria-label', deck.title + ' 화면 가득 보기');
    lightbox.innerHTML = '<header class="pv-full-head"><span></span><button type="button" class="pv-close" autofocus>닫기</button></header>' +
      '<div class="pv-full-image"><img width="1600" height="900" draggable="false"></div><div class="pv-controls"></div>';
    lightbox.querySelector('header span').textContent = deck.title;
    lightbox.querySelector('.pv-close').addEventListener('click', () => lightbox.close());
    lightbox.addEventListener('keydown', handleKey);
    lightbox.addEventListener('close', () => {
      lightbox.remove();
      lightbox = null;
      if (openButton.isConnected) openButton.focus({preventScroll: true});
    }, {once:true});
    host.body.append(lightbox);
    makeControls(lightbox);
    updateControls(lightbox);
    setImage(lightbox.querySelector('img'));
    swipe(lightbox.querySelector('.pv-full-image'));
    lightbox.showModal();
  });
  window.addEventListener('pagehide', () => { lightbox?.remove(); }, {once:true});

  // Links such as "기획서 19쪽 보기" scroll to this reader and open that page.
  document.addEventListener('click', e => {
    const link = e.target.closest?.('[data-pv-page]');
    if (!link) return;
    e.preventDefault();
    const page = Math.min(count, Math.max(1, Number(link.dataset.pvPage) || 1));
    if (!loaded) loadImages();
    select(page);
    section.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start'});
    openButton.focus({preventScroll: true});
  });

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(e => e.isIntersecting)) return;
      if (!loaded) loadImages();
      observer.disconnect();
    }, {rootMargin:'180px'});
    observer.observe(section);
  } else loadImages();
})();
