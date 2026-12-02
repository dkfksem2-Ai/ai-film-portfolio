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

  const homeObjects = new Map();
  document.querySelectorAll('.home-objects .object-link[data-story]').forEach(link => {
    const image = link.querySelector('img');
    const label = link.querySelector('.object-caption strong').textContent;
    const wrap = art(image);
    link.prepend(wrap);
    link.querySelector('.object-arrow')?.remove();
    link.classList.add('aura-object');
    link.setAttribute('aria-label', label + ' 제작 이야기 열기');
    homeObjects.set(link, remember(link, 'home-' + link.dataset.story));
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

  function sceneViewer(scenes, onShow) {
    const dialog = element('dialog', 'object-scene');
    dialog.id = 'object-scene';
    dialog.setAttribute('aria-labelledby', 'object-scene-title');
    dialog.innerHTML = '<div class="scene-top"><span class="scene-index"></span><button class="scene-close" type="button" aria-label="장면 닫기">닫기</button></div>'
      + '<video class="scene-film" controls muted playsinline loop preload="none"></video>'
      + '<footer><div aria-live="polite"><h3 id="object-scene-title"></h3><p class="scene-description"></p></div>'
      + '<nav aria-label="장면 이동"><button class="scene-prev" type="button" aria-label="이전 장면">이전</button>'
      + '<button class="scene-next" type="button" aria-label="다음 장면">다음</button></nav></footer>';
    document.body.append(dialog);
    const video = dialog.querySelector('video');
    const previous = dialog.querySelector('.scene-prev');
    const next = dialog.querySelector('.scene-next');
    let current = 0;
    function show(index) {
      if (!scenes[index]) return;
      current = index;
      const scene = scenes[index];
      video.pause();
      video.poster = scene.image;
      video.src = scene.video;
      video.setAttribute('aria-label', scene.copy);
      dialog.querySelector('.scene-index').textContent = scene.value;
      dialog.querySelector('h3').textContent = scene.title;
      dialog.querySelector('.scene-description').textContent = scene.copy;
      previous.disabled = index === 0;
      next.disabled = index === scenes.length - 1;
      onShow(index);
      if (!motion.matches) video.play().catch(() => {});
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
    return index => {
      if (!dialog.open) dialog.showModal();
      show(index);
    };
  }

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
    stage.append(photo);
    const footer = element('div', 'shelf-footer');
    skip.className = 'shelf-skip';
    skip.href = document.querySelector('.story-footer [data-story="tumgo"]').href;
    skip.dataset.story = 'tumgo';
    skip.target = '_top';
    skip.removeAttribute('data-glide');
    footer.append(element('p', null, '담는 건, 반찬만이 아니니까.'), skip);
    section.replaceChildren(heading, stage, footer);
    const marked = [];
    const show = sceneViewer(scenes, i => marked[i]());
    const bindPreview = shelfPreview();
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
      target.append(art(cutout), element('span', 'shelf-year', scene.value));
      marked.push(remember(target, 'shelf-' + scene.value));
      target.addEventListener('click', () => show(i));
      bindPreview(target, scene);
      stage.append(target);
    });
  }

  const memory = document.querySelector('.story-content #cl-memory');
  const shelf = document.querySelector('.story-content #memory');
  if (memory && shelf) {
    memory.dataset.clickStory = '';
    setupShelf(shelf);
    const drop = button('memory-drop aura-object', '반찬통 내려오는 애니메이션과 선반 보기');
    drop.id = 'memory-drop';
    const img = picture(lunchbox);
    drop.append(art(img));
    memory.querySelector('.cl-title').before(drop);
    const oldLink = memory.querySelector('.cl-cta .cl-link');
    const trigger = button('cl-link drop-cta', '제작 이야기 · ' + drop.getAttribute('aria-label'));
    trigger.id = 'memory-drop-cta';
    trigger.textContent = oldLink.textContent.replace(/\s*↓\s*$/, '');
    oldLink.replaceWith(trigger);
    const mark = remember(drop, 'memory-drop');
    let flight;
    async function start() {
      if (flight) return;
      mark();
      if (!motion.matches) {
        drop.classList.add('is-dropping');
        flight = img.animate([
          {transform:'translateY(-130%) scale(.76) rotate(-11deg)',opacity:0},
          {offset:.18,opacity:1},
          {offset:.72,transform:'translateY(9%) scale(1.03) rotate(3deg)'},
          {offset:.88,transform:'translateY(-4%) scale(1) rotate(-1deg)'},
          {transform:'translateY(0) scale(1) rotate(0deg)',opacity:1}
        ], {duration:1150,easing:'cubic-bezier(.26,.65,.38,1)'});
        try { await flight.finished; } catch { return; }
        finally { drop.classList.remove('is-dropping'); flight = null; }
      }
      // Scroll the story's own browsing context, leaving the home position alone.
      window.scrollTo({top:scrollY + shelf.getBoundingClientRect().top,behavior:motion.matches?'instant':'smooth'});
      shelf.querySelector('.shelf-object').focus({preventScroll:true});
    }
    drop.addEventListener('click', start);
    trigger.addEventListener('click', start);
    motion.addEventListener('change', () => { if (motion.matches) flight?.finish(); });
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
    const show = sceneViewer(collectScenes(journey), mark);
    target.addEventListener('click', () => show(0));
  }
})();
