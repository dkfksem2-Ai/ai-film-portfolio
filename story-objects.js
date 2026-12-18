(() => {
  'use strict';

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const kitchen = 'assets/v910/bg-memory-kitchen-daylight.webp';
  const lunchbox = 'assets/v96/lunch-target.webp';
  const bag = 'assets/v96/bag-target.webp';

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function button(className, label) {
    const node = element('button', className);
    node.type = 'button';
    node.setAttribute('aria-label', label);
    return node;
  }

  function art(image) {
    const wrap = element('span', 'aura-art');
    wrap.setAttribute('aria-hidden', 'true');
    wrap.append(image);
    return wrap;
  }

  function picture(src) {
    const img = document.createElement('img');
    img.src = src;
    img.alt = '';
    img.draggable = false;
    return img;
  }

  function lunchboxArt(image) {
    const wrap = art(image);
    wrap.classList.add('lunchbox-aura');
    const motes = element('span', 'lunchbox-motes');
    for (let i = 0; i < 5; i++) motes.append(element('i'));
    wrap.append(element('span', 'lunchbox-rings'), motes, element('span', 'lid-glint'));
    return wrap;
  }

  // Shared across successive story frames in this tab.
  function remember(node, key) {
    function mark() {
      node.classList.add('is-seen');
      try { sessionStorage.setItem('portfolio:objects:' + key, '1'); } catch {}
    }
    try {
      if (sessionStorage.getItem('portfolio:objects:' + key)) node.classList.add('is-seen');
    } catch {}
    return mark;
  }

  // Press on the hero lunchbox to grab it: it follows the mouse while the button is held and drops back when released.
  // Releasing (or a tap / Enter) tells app.js to play the photo cards forward.
  function carry(node) {
    let held = false, id = null, raf = 0, x = 0, y = 0, px = 0, py = 0, fall = null;
    const origin = () => {
      const r = node.getBoundingClientRect();
      return {x: r.left + r.width / 2 - x, y: r.top + r.height / 2 - y};
    };
    const paint = () => { node.style.translate = x || y ? x.toFixed(1) + 'px ' + y.toFixed(1) + 'px' : ''; };
    function tick() {
      raf = 0;
      if (!held) return;
      const o = origin();
      const k = motion.matches ? 1 : .32;
      x += (px - o.x - x) * k;
      y += (py - o.y - y) * k;
      paint();
      if (Math.abs(px - o.x - x) > .4 || Math.abs(py - o.y - y) > .4) raf = requestAnimationFrame(tick);
    }
    const schedule = () => { if (!raf) raf = requestAnimationFrame(tick); };
    function drop() {
      if (!held) return;
      held = false;
      if (id !== null && node.hasPointerCapture?.(id)) node.releasePointerCapture(id);
      id = null;
      node.classList.remove('is-carried');
      const from = x.toFixed(1) + 'px ' + y.toFixed(1) + 'px';
      x = y = 0;
      paint();
      if (!motion.matches && from !== '0.0px 0.0px') {
        fall?.cancel();
        // Falls back with gravity, then a small bounce on landing.
        fall = node.animate([
          {translate: from, easing: 'cubic-bezier(.55,0,.85,.4)'},
          {translate: '0 0', offset: .72, easing: 'cubic-bezier(.2,.7,.4,1)'},
          {translate: '0 -10px', offset: .86, easing: 'cubic-bezier(.6,0,.8,.4)'},
          {translate: '0 0'}
        ], {duration: 620});
      }
      node.dispatchEvent(new CustomEvent('memory-drop-release'));
    }
    node.addEventListener('pointerdown', e => {
      if (e.button) return;
      if (e.pointerType !== 'mouse') return;
      e.preventDefault();
      fall?.cancel();
      held = true;
      id = e.pointerId;
      node.setPointerCapture(id);
      px = e.clientX; py = e.clientY;
      node.classList.add('is-carried');
      schedule();
    });
    node.addEventListener('pointermove', e => {
      if (!held || e.pointerId !== id) return;
      px = e.clientX; py = e.clientY;
      schedule();
    });
    node.addEventListener('pointerup', e => {
      if (held) drop();
      else if (e.pointerType !== 'mouse') node.dispatchEvent(new CustomEvent('memory-drop-release'));
    });
    node.addEventListener('pointercancel', drop);
    node.addEventListener('lostpointercapture', drop);
    window.addEventListener('scroll', () => { if (held) schedule(); }, {passive: true});
    window.addEventListener('blur', drop);
  }

  const homeObjects = new Map();
  document.querySelectorAll('.home-objects .object-link').forEach(link => {
    const image = link.querySelector('img');
    const label = link.querySelector('.object-caption strong').textContent;
    const wrap = art(image);
    link.prepend(wrap);
    link.querySelector('.object-arrow')?.remove();
    link.classList.add('aura-object');
    if (!link.hasAttribute('aria-label')) link.setAttribute('aria-label', label + ' 제작 이야기 열기');
    homeObjects.set(link, remember(link, 'home-' + (link.dataset.story || 'team')));
  });
  if (homeObjects.size) window.addEventListener('click', e => {
    if (!e.button) homeObjects.get(e.target.closest?.('.object-link'))?.();
  }, true);

  // Reuse the film, its poster, both original descriptions and the original order.
  function collectScenes(section) {
    return [...section.querySelectorAll('figure.pull-item')].map(f => ({
      value: f.dataset.value,
      title: f.dataset.caption,
      copy: f.querySelector('figcaption').textContent.trim(),
      image: f.querySelector('img').getAttribute('src'),
      video: f.querySelector('video').getAttribute('src')
    }));
  }

  function sceneViewer() {
    const dialog = element('dialog', 'object-scene');
    dialog.id = 'object-scene';
    dialog.setAttribute('aria-labelledby', 'object-scene-title');
    dialog.innerHTML = '<div class="scene-top"><span class="scene-index"></span><button class="scene-close" type="button" aria-label="장면 닫기">닫기</button></div>'
      + '<video class="scene-film" controls muted playsinline loop preload="none"></video><img class="scene-still" alt="" hidden>'
      + '<footer><div aria-live="polite"><h3 id="object-scene-title"></h3><p class="scene-description"></p></div>'
      + '<nav aria-label="장면 이동"><button class="scene-prev" type="button" aria-label="이전 장면">이전</button>'
      + '<button class="scene-next" type="button" aria-label="다음 장면">다음</button></nav></footer>';
    document.body.append(dialog);
    const video = dialog.querySelector('video');
    const previous = dialog.querySelector('.scene-prev');
    const next = dialog.querySelector('.scene-next');
    const still = dialog.querySelector('.scene-still');
    let current = 0, scenes = [], onShow;
    function show(index) {
      if (!scenes[index]) return;
      current = index;
      const scene = scenes[index];
      video.pause();
      video.hidden = !scene.video;
      still.hidden = !!scene.video;
      if (scene.video) {
        video.poster = scene.image;
        video.src = scene.video;
        video.setAttribute('aria-label', scene.copy);
        if (!motion.matches) video.play().catch(() => {});
      } else {
        still.src = scene.image;
        still.alt = scene.title;
      }
      dialog.classList.toggle('is-photo', !!scene.photo);
      dialog.querySelector('.scene-index').textContent = scene.value;
      dialog.querySelector('h3').textContent = scene.title;
      dialog.querySelector('.scene-description').textContent = scene.copy || '';
      previous.disabled = index === 0;
      next.disabled = index === scenes.length - 1;
      onShow?.(index);
    }
    previous.addEventListener('click', () => show(current - 1));
    next.addEventListener('click', () => show(current + 1));
    dialog.querySelector('.scene-close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        dialog.close();
      }
      if (e.target === video || !['ArrowLeft','ArrowRight'].includes(e.key)) return;
      e.preventDefault();
      show(current + (e.key === 'ArrowLeft' ? -1 : 1));
    });
    dialog.addEventListener('close', () => {
      video.pause();
      video.removeAttribute('src');
      video.load();
    });
    return (items, index, onChange) => {
      scenes = items;
      onShow = onChange;
      if (!dialog.open) dialog.showModal();
      show(index);
    };
  }

  let sharedViewer;
  const viewer = () => sharedViewer || (sharedViewer = sceneViewer());

  // Process cards: any button with data-gallery opens its still images in the same scene viewer.
  document.addEventListener('click', e => {
    const trigger = e.target.closest?.('[data-gallery]');
    if (!trigger) return;
    let items;
    try { items = JSON.parse(trigger.dataset.gallery); } catch { return; }
    e.preventDefault();
    viewer()(items.map(item => ({...item, photo: true})), Number(trigger.dataset.galleryIndex) || 0);
  });

  function shelfPreview() {
    const preview = element('img', 'shelf-preview');
    preview.id = 'shelf-preview';
    preview.alt = '';
    preview.hidden = true;
    document.body.append(preview);
    const hide = () => { preview.hidden = true; };
    function place(x, y) {
      const {width, height} = preview.getBoundingClientRect();
      const gap = 17;
      const left = x + width + gap > innerWidth ? x - width - gap : x + gap;
      const top = y + height + gap > innerHeight ? y - height - gap : y + gap;
      preview.style.left = Math.max(5, left) + 'px';
      preview.style.top = Math.max(5, top) + 'px';
    }
    window.addEventListener('scroll', hide, {passive:true});
    window.addEventListener('blur', hide);
    return (target, scene) => {
      function reveal(x, y) {
        if (document.querySelector('dialog[open]')) return;
        if (preview.getAttribute('src') !== scene.image) preview.src = scene.image;
        preview.hidden = false;
        place(x, y);
      }
      target.addEventListener('pointermove', e => {
        if (e.pointerType === 'mouse') reveal(e.clientX, e.clientY);
      });
      target.addEventListener('pointerenter', e => {
        if (e.pointerType === 'mouse') reveal(e.clientX, e.clientY);
      });
      target.addEventListener('pointerleave', hide);
      target.addEventListener('pointerdown', hide);
      target.addEventListener('focus', () => {
        if (!matchMedia('(any-hover: hover)').matches || !target.matches(':focus-visible')) return;
        const rect = target.getBoundingClientRect();
        reveal(rect.left + rect.width / 2, rect.bottom);
      });
      target.addEventListener('blur', hide);
      target.addEventListener('click', hide);
    };
  }

  function setupShelf(section) {
    const scenes = collectScenes(section);
    const title = section.querySelector('h2');
    const watch = section.querySelector('[data-open="memory"]');
    const skip = section.querySelector('.pull-skip');
    const original = section.querySelectorAll('.pull-item');
    section.className = 'memory-shelf';
    const heading = element('div', 'shelf-heading');
    heading.append(title, watch);
    const stage = element('div', 'shelf-stage');
    const photo = picture(kitchen);
    photo.className = 'shelf-photo';
    const words = ['담는 건,', '반찬만이', '아니니까.'];
    stage.append(photo, element('span', 'shelf-shade'));
    const footer = element('div', 'shelf-footer');
    skip.className = 'shelf-skip story-skip-link';
    skip.href = document.querySelector('.story-footer [data-story="tumgo"]').href;
    skip.dataset.story = 'tumgo';
    skip.target = '_top';
    skip.removeAttribute('data-glide');
    footer.append(element('p', null, '담는 건, 반찬만이 아니니까.'), skip);
    section.replaceChildren(heading, stage, footer);
    const marked = [];
    const openScene = viewer();
    const dotButtons = [...document.querySelectorAll('.dot-sheet .dot-cell')];
    const dots = dotButtons.map(target => ({
      title: target.textContent.trim(), image: target.querySelector('img').getAttribute('src'),
      value: '도트 소스 시트 · 1999'
    }));
    dotButtons.forEach((target, i) => target.addEventListener('click', () => openScene(dots, i)));
    const bindPreview = shelfPreview();
    const targets = [];
    scenes.forEach((scene, i) => {
      const target = button('shelf-object aura-object', scene.value + '년 장면 크게 열기');
      target.dataset.year = scene.value;
      target.setAttribute('aria-haspopup','dialog');
      // Match the physical lid and container around the original scene's inset anchor.
      const [cx, , insetWidth, insetHeight] = original[i].dataset.anchor.split(',').map(parseFloat);
      const width = insetWidth * 1.22, height = insetHeight + 5.6;
      const left = cx - width / 2, top = 46.6 - height;
      target.style.left = left + '%';
      target.style.top = top + '%';
      target.style.width = width + '%';
      target.style.height = height + '%';
      const cutout = element('span', 'shelf-cutout');
      cutout.style.backgroundImage = 'url(' + kitchen + ')';
      cutout.style.backgroundSize = (10000 / width) + '% ' + (10000 / height) + '%';
      cutout.style.backgroundPosition = (100 * left / (100 - width)) + '% ' + (100 * top / (100 - height)) + '%';
      // The scene stays inside the glass once it has been opened (as in the earlier scroll scene).
      const [, cy] = original[i].dataset.anchor.split(',').map(parseFloat);
      const still = picture(scene.image);
      still.className = 'shelf-scene';
      still.style.left = (width - insetWidth) / 2 / width * 100 + '%';
      still.style.width = insetWidth / width * 100 + '%';
      still.style.top = (cy - insetHeight / 2 - top) / height * 100 + '%';
      still.style.height = insetHeight / height * 100 + '%';
      const word = element('p', 'shelf-word', words[i]);
      word.setAttribute('aria-hidden', 'true');
      target.append(lunchboxArt(cutout), still, word, element('span', 'shelf-year', scene.value));
      marked.push(remember(target, 'shelf-' + scene.value));
      target.addEventListener('click', () => {
        // Only scenes opened on this visit fill their container; nothing is restored from earlier visits.
        openScene(scenes, i, index => { marked[index](); targets[index]?.classList.add('is-opened'); });
        document.getElementById('object-scene')?.addEventListener('close', complete, {once: true});
      });
      bindPreview(target, scene);
      stage.append(target);
      targets.push(target);
    });
    // After all three containers have been opened on this visit, the copy rises above them one line at a time.
    function complete() {
      if (stage.classList.contains('is-complete') || !targets.every(t => t.classList.contains('is-opened'))) return;
      stage.classList.add('is-complete');
    }
  }

  const memory = document.querySelector('.story-content #cl-memory');
  const shelf = document.querySelector('.story-content #memory');
  if (memory && shelf) {
    memory.dataset.clickStory = '';
    setupShelf(shelf);
    const drop = button('memory-drop aura-object', '반찬통 잡기. 놓으면 사진 카드가 떨어집니다');
    drop.id = 'memory-drop';
    const img = picture(lunchbox);
    drop.append(lunchboxArt(img));
    memory.querySelector('.cl-title').before(drop);
    const trigger = memory.querySelector('#memory-drop-cta');
    const mark = remember(drop, 'memory-drop');
    drop.addEventListener('click', mark);
    trigger.addEventListener('click', mark);
    carry(drop);
  }

  const journey = document.querySelector('.story-content #tumgo-journey');
  if (journey) {
    const pin = document.querySelector('#cl-tumgo .tgn-pin');
    const target = button('tumgo-bag aura-object', '틈GO 수거 가방 열기 · 세탁, 수선, 포장, 배달 장면');
    target.id = 'tumgo-bag';
    target.setAttribute('aria-haspopup','dialog');
    target.append(art(picture(bag)));
    pin.append(target);
    const mark = remember(target, 'tumgo-bag');
    const scenes = collectScenes(journey);
    const openScene = viewer();
    target.addEventListener('click', () => openScene(scenes, 0, mark));
  }
})();

(() => {
  'use strict';

  const card = document.querySelector('#process .pr-ending[data-work="team"]');
  if (!card) return;

  const switches = [...card.querySelectorAll('[data-ending-cut]')];
  const frames = [...card.querySelectorAll('.pr-ending-strip figure')].map(figure => ({
    button: figure.querySelector('button'),
    img: figure.querySelector('img'),
    title: figure.querySelector('figcaption strong').textContent,
    caption: figure.querySelector('figcaption span')
  }));

  const cuts = {
    c01: frames.map(frame => ({
      image: frame.img.getAttribute('src'),
      alt: frame.img.alt,
      copy: frame.caption.textContent
    })),
    c02: [
      {
        image: 'assets/v1218/ending/c02-1-previz.webp',
        alt: '이마 위에 헤드셋을 올린 마네킹을 아래에서 올려다본 블렌더 프리비즈.',
        copy: '카메라는 블렌더에서 직접(85mm)'
      },
      {
        image: 'assets/v1218/ending/c02-2-start.webp',
        alt: '이마 위에 Quest를 올리고 입을 벌린 인물을 낮은 각도에서 잡은 시작 원화.',
        copy: '프리비즈 첫 프레임 구도'
      },
      {
        image: 'assets/v1218/ending/c02-3-draft.webp',
        alt: '이마 위에 Quest를 올린 인물이 눈을 가늘게 뜬 Draft 영상 장면.',
        copy: '프리비즈 영상 없이 원화+프롬프트'
      },
      {
        image: 'assets/v1218/ending/c02-4-final.webp',
        alt: '이마 위에 Quest를 올린 인물이 눈과 입을 크게 벌리며 놀라는 최종본 장면.',
        copy: '1:08 · 같은 구도'
      }
    ]
  };

  function selectCut(selected) {
    const cut = cuts[selected.dataset.endingCut];
    const label = selected.textContent.trim();
    const gallery = JSON.stringify(cut.map((item, index) => ({
      value: label,
      title: frames[index].title,
      image: item.image,
      copy: item.copy
    })));

    switches.forEach(button => {
      button.setAttribute('aria-pressed', String(button === selected));
    });

    frames.forEach((frame, index) => {
      const item = cut[index];
      if (frame.img.getAttribute('src') !== item.image) {
        frame.img.src = item.image;
      }
      frame.img.alt = item.alt;
      frame.caption.textContent = item.copy;
      frame.button.dataset.gallery = gallery;
      frame.button.setAttribute('aria-label', `${label} · ${frame.title} 크게 보기`);
    });
  }

  switches.forEach(button => {
    button.addEventListener('click', () => {
      if (button.getAttribute('aria-pressed') !== 'true') selectCut(button);
    });
  });

  selectCut(switches.find(button => button.dataset.endingCut === 'c01'));
})();
