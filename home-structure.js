(() => {
  'use strict';

  const works = {
    memory: '반찬통의 왕복',
    tumgo: '틈GO',
    team: '비상구',
    reel: 'CG Demo Reel',
    game: '장면 조각 담기'
  };
  const sequence = ['reel', 'memory', 'tumgo', 'team'];
  const aliases = {
    '#cl-memory': 'memory', '#memory': 'memory', '#process': 'memory',
    '#cl-tumgo': 'tumgo', '#tumgo-start': 'tumgo', '#tumgo': 'tumgo', '#tumgo-journey': 'tumgo'
  };
  const main = document.querySelector('main');
  const panel = document.getElementById('story-panel');
  const url = new URL(location.href);
  // 파일을 더블클릭해 열면(file:) 안쪽 창이 바깥 창을 볼 수 없어 frameElement가 비어 있다.
  // 그때 자기를 바깥 페이지로 착각해 창을 한 번 더 띄우던 문제: 최상위 창인지로 판단하고, 말은 postMessage로 건넨다.
  const embedded = window.self !== window.top;
  const content = name => document.getElementById('story-' + name).content.cloneNode(true);

  function workFromHash(hash) {
    let title;
    try { title = decodeURIComponent(hash.slice(1)); } catch { return null; }
    if (title.endsWith('/process')) title = title.slice(0, -'/process'.length);
    return Object.keys(works).find(key => works[key] === title) || null;
  }

  function publicURL(work, anchor = '') {
    const address = new URL(location.href);
    address.searchParams.delete('story');
    address.hash = works[work] + (anchor === '#process' ? '/process' : '');
    return address;
  }

  function frameAction(type, detail) {
    if (window.frameElement) window.frameElement.dispatchEvent(new window.frameElement.ownerDocument.defaultView.CustomEvent(type, {bubbles: true, detail}));
    else window.parent.postMessage({pfStory: type, detail}, '*');
  }

  function mountCredits(work) {
    const process = content('process');
    process.querySelectorAll('[data-work]').forEach(el => {
      if (el.dataset.work !== work) el.remove();
    });
    if (work === 'team') process.querySelectorAll('.pr-steps').forEach(el => el.remove());
    if (work === 'team' || work === 'reel') process.querySelectorAll('.seam').forEach(el => el.remove());
    if (!process.querySelector('.pr-case')) process.querySelector('.pr-sub')?.remove();
    const notes = process.querySelector('.pr-notes');
    if (notes && !notes.querySelector('.process-pill')) notes.remove();
    main.append(process);
  }

  // 본편을 그 자리에서 재생한다. 누르기 전에는 첫 화면과 재생 단추만 보인다
  function filmStage(name, length, poster, src) {
    const stage = document.createElement('div');
    stage.className = 'story-film';
    const video = document.createElement('video');
    video.playsInline = true;
    video.preload = 'none';
    video.poster = poster;
    video.src = src;
    video.setAttribute('aria-label', name);
    const play = document.createElement('button');
    play.type = 'button';
    play.className = 'story-film-play';
    play.setAttribute('aria-label', name + ' 재생, ' + length);
    const pill = document.createElement('span');
    pill.textContent = '▶ 영상 보기 ';
    const time = document.createElement('small');
    time.textContent = length;
    pill.append(time);
    play.append(pill);
    play.addEventListener('click', () => {
      video.play().catch(() => { video.controls = true; play.hidden = true; });
    });
    video.addEventListener('play', () => {
      const held = document.activeElement === play;
      video.controls = true;
      play.hidden = true;
      if (held) video.focus({preventScroll: true});
      // 바깥 페이지의 배경음을 멈춘다(다른 작품 영상과 같은 신호)
      document.dispatchEvent(new Event('portfolio-film-play'));
      try { if (window.parent !== window) window.parent.document.dispatchEvent(new Event('portfolio-film-play')); } catch {}
    });
    video.addEventListener('error', () => {
      if (!video.error) return;
      play.hidden = false;
      play.disabled = true;
      pill.textContent = '영상을 재생할 수 없습니다';
    });
    window.addEventListener('portfolio-story-close', () => video.pause(), {once: true});
    window.addEventListener('pagehide', () => video.pause(), {once: true});
    stage.append(video, play);
    return stage;
  }

  function mountStory(work) {
    const teamCard = work === 'team' ? main.querySelector('.hx-film--team') : null;
    main.className = 'story-content';
    main.removeAttribute('id');
    main.replaceChildren();
    if (work === 'reel') {
      main.append(content(work));
      mountCredits(work);
      document.addEventListener('DOMContentLoaded', () => {
        const native = main.querySelector('.story-reel video');
        if (!native) return;

        const reel = window.PortfolioVideo.create(native);
        const source = window.PORTFOLIO_VIDEO_URLS.reel;

        reel.connect(source); // 바로 재생하지 않고 ▶ 재생 버튼에서 멈춤

        window.addEventListener('portfolio-story-close', () => {
          reel.destroy();
        }, { once: true });

        window.addEventListener('pagehide', () => {
          reel.destroy();
        }, { once: true });
      }, { once: true });
    } else {
      if (teamCard) {
        const header = document.createElement('section');
        header.className = 'story-reel story-team-intro';
        const title = document.createElement('h1');
        title.textContent = works.team;
        const meta = document.createElement('p');
        meta.textContent = teamCard.querySelector('.hx-film-t small').textContent;
        header.append(filmStage('비상구 본편', '1분 34초', 'assets/v109/film-team.webp', window.PORTFOLIO_VIDEO_URLS.team), title, meta);
        main.append(header);
      }
      if (work !== 'team') {
        const story = content(work);
        if (work === 'memory') {
          const wrap = document.createElement('div');
          wrap.className = 'cl';
          wrap.append(story.querySelector('.cl-works'), story.querySelector('.cl-disclosure'));
          main.append(wrap);
        }
        main.append(story);
      }
      mountCredits(work);
    }

    const next = sequence[(sequence.indexOf(work) + 1) % sequence.length];
    const nav = document.createElement('nav');
    nav.className = 'story-footer';
    nav.setAttribute('aria-label', '작품 이동');
    const link = document.createElement('a');
    link.href = publicURL(next);
    link.target = '_top';
    link.dataset.story = next;
    link.setAttribute('aria-label', '다음 작품 ' + works[next]);
    const caption = document.createElement('small');
    caption.textContent = '다음 작품 →';
    const title = document.createElement('strong');
    title.textContent = works[next];
    link.append(caption, title);
    nav.append(link);
    main.append(nav);
    main.querySelectorAll('a[href="team.html"]').forEach(a => {
      a.href = './team.html';
      a.target = '_top';
    });
  }

  function mountGame() {
    const hero = document.getElementById('hx');
    main.replaceChildren(hero);
    main.classList.add('game-content');
    hero.querySelector('#qn').remove();
    window.__hxPlayPending = true;
    document.addEventListener('click', e => {
      const back = e.target.closest('#hx-back');
      const word = e.target.closest('.vh-word[data-film]');
      if (!back && (!word || word.dataset.justDragged)) return;
      e.preventDefault();
      e.stopPropagation();
      if (back) frameAction('story-close');
      else frameAction('story-navigate', word.dataset.film);
    }, true);
  }

  // 이 작품의 첫 표지가 실제로 그려졌을 때, 그림이 놓인 자리를 바깥 창에 알린다 (2026-12-30)
  function announceCover(work) {
    const root = document.documentElement, star = url.searchParams.has('star');
    const open = () => root.classList.remove('is-arriving');
    if (star) {
      addEventListener('message', e => { if (e.source === window.parent && e.data?.pfSeated) open(); });
      setTimeout(open, 9000);
    }
    const contain = (el, src) => {
      const r = el.getBoundingClientRect(), k = Math.min(r.width / src.naturalWidth, r.height / src.naturalHeight);
      const w = src.naturalWidth * k, h = src.naturalHeight * k, box = [r.left + (r.width - w) / 2, r.top + (r.height - h) / 2, w, h];
      return {img: box, clip: box};
    };
    const draw = src => { const i = new Image(); i.src = src; return i.decode().then(() => i, () => i); };
    const covers = {
      reel: async () => { const v = document.querySelector('.story-reel video'), i = await draw(v.poster); return () => contain(v.nextElementSibling?.offsetWidth ? v.nextElementSibling : v, i); },
      team: async () => { const v = document.querySelector('.story-film video'), i = await draw(v.poster); return () => contain(v, i); },
      tumgo: async () => {
        const i = document.querySelector('.tgn-bg-off');
        await Promise.all([...document.querySelectorAll('.tgn-bg img')].map(x => { x.loading = 'eager'; return x.decode().catch(() => {}); }));
        return () => { const r = i.getBoundingClientRect(); return {img: [r.left, r.top, r.width, r.height], clip: [0, 0, innerWidth, innerHeight], full: 1}; };
      },
      // 손에 든 통이 표지의 통 위에 겹친다. 그림 속 통의 자리는 galaxy-warp.js의 PLACE.box에 있다
      memory: async () => {
        const i = document.querySelector('.lunchbox-aura img, .memory-drop img') || await new Promise(ok => { const t = setInterval(() => { const x = document.querySelector('.lunchbox-aura img, .memory-drop img'); if (x) { clearInterval(t); ok(x); } }, 40); setTimeout(() => { clearInterval(t); ok(null); }, 2500); });
        if (!i) return () => null;
        i.loading = 'eager'; await i.decode().catch(() => {});
        return () => {
          const r = i.getBoundingClientRect(), bw = r.width * .86, cx = r.left + r.width / 2, cy = r.top + r.height * .56;
          return {img: [cx - bw / 2, cy - bw / 4, bw, bw / 2], clip: [cx - bw / 2, cy - bw / 4, bw, bw / 2], melt: 1};
        };
      }
    };
    if (!covers[work]) return;
    const frames = () => new Promise(ok => { requestAnimationFrame(() => requestAnimationFrame(ok)); setTimeout(ok, 300); });
    (async () => {
      const at = await covers[work]();
      await Promise.race([document.fonts?.ready, new Promise(ok => setTimeout(ok, 900))]);
      await frames();
      const say = () => { if (scrollY < 2 || work === 'tumgo') frameAction('story-cover', {work, ...at()}); };
      say(); addEventListener('resize', say);
    })().catch(() => frameAction('story-cover', {work}));
  }

  const frameWork = url.searchParams.get('story');
  // A bookmarked iframe URL opens the normal page, with the same shareable fragment.
  if (Object.hasOwn(works, frameWork) && !embedded) {
    location.replace(publicURL(frameWork));
    return;
  }
  if (embedded && Object.hasOwn(works, frameWork)) {
    document.documentElement.classList.add('story-document');
    document.documentElement.dataset.work = frameWork;
    if (url.searchParams.has('star')) document.documentElement.classList.add('is-arriving');
    document.title = works[frameWork];
    if (frameWork === 'game') mountGame();
    else mountStory(frameWork);
    panel.remove();
    document.addEventListener('DOMContentLoaded', () => { frameAction('story-ready'); announceCover(frameWork); }, {once: true});
    if (!window.frameElement) window.addEventListener('message', e => {
      if (e.source !== window.parent || !e.data?.pfGoto) return;
      const section = document.getElementById(e.data.pfGoto);
      section?.scrollIntoView({behavior: 'instant', block: 'start'});
    });

    document.addEventListener('keydown', e => {
      if (e.key !== 'Escape' || e.defaultPrevented || document.querySelector('dialog[open]')) return;
      e.preventDefault();
      e.stopPropagation();
      frameAction('story-close');
    }, true);
    document.addEventListener('click', e => {
      if (e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      const link = e.target.closest('a');
      if (!link) return;
      if (link.matches('.story-skip-link')) {
        e.preventDefault();
        e.stopPropagation();
        frameAction('story-skip', link.getAttribute('href') === '#process' ? 'process' : 'tumgo');
        return;
      }
      const href = link.getAttribute('href');
      const name = link.dataset.story || (aliases[href] && !document.getElementById(href.slice(1)) && aliases[href]);
      if (!name) return;
      e.preventDefault();
      e.stopPropagation();
      frameAction('story-navigate', name);
    }, true);
    return;
  }

  // Only the game frame needs to construct and animate the eleven collectible pieces.
  main.querySelectorAll('#vh-words,#vh-bins,#vh-unlock').forEach(el => el.remove());
  let currentWork = null;
  let opener = null;
  let originY = 0;
  let priorRestoration;
  let pendingAnchor = '';
  let returningGame = false;
  const viewport = panel.querySelector('.story-viewport');
  const closeButton = document.getElementById('story-close');
  let skipController = null;

  function clearFrame() {
    const frame = viewport.querySelector('iframe');

    if (frame?.contentWindow && frame.contentDocument) {
      frame.contentWindow.dispatchEvent(
        new frame.contentWindow.Event('portfolio-story-close')
      );

      frame.contentDocument
        .querySelectorAll('video,audio')
        .forEach(media => media.pause());
    }

    viewport.replaceChildren();
  }

  function show(work) {
    if (currentWork === work) return;
    if (!panel.open) {
      originY = window.scrollY;
      priorRestoration = history.scrollRestoration;
      history.scrollRestoration = 'manual';
      panel.showModal();
    }
    currentWork = work;
    const title = work === 'game' ? works[work] : works[work] + ' 제작 이야기';
    panel.querySelector('h2').textContent = title;
    panel.dataset.work = work;
    const frame = document.createElement('iframe');
    frame.allow = 'autoplay; fullscreen';
    frame.allowFullscreen = true;
    frame.title = title;
    const address = new URL(location.pathname, location.origin);
    address.searchParams.set('story', work);
    if (!window.PFWarpOff && window.PortfolioFront?.starred) address.searchParams.set('star', '1');
    if (returningGame && work === 'game') {
      address.searchParams.set('return', '1');
      returningGame = false;
    }
    address.hash = pendingAnchor;
    pendingAnchor = '';
    frame.src = address.href;
    // 261204: 새 창이 제 내용을 다 붙이기 전에는 숨겨 둔다(메인 제목이 잠깐 비치던 문제).
    frame.classList.add('is-booting');
    const reveal = () => frame.classList.remove('is-booting');
    // 표지가 그려졌다: 별에서 온 그림(galaxy-warp.js)이 그 자리로 들어간다
    frame.addEventListener('story-cover', e => {
      const d = e.detail || {}, f = frame.getBoundingClientRect(), p = panel.getBoundingClientRect(), at = r => [r[0] + f.left, r[1] + f.top, r[2], r[3]];
      reveal(); viewport.removeAttribute('data-boot');
      dispatchEvent(new CustomEvent('story:cover', {detail: d.img ? {...d, img: at(d.img), clip: d.full ? [f.left, f.top, f.width, p.bottom - f.top] : at(d.clip)} : {work}}));
    });
    frame.addEventListener('load', () => setTimeout(() => { if (currentWork === work && !frame.dataset.cover) dispatchEvent(new CustomEvent('story:cover', {detail: {work}})); }, 2600), {once: true});
    frame.addEventListener('story-cover', () => { frame.dataset.cover = '1'; });
    frame.addEventListener('story-ready', reveal, {once: true});
    frame.addEventListener('load', reveal, {once: true});
    setTimeout(reveal, 4000);
    clearFrame();
    dispatchEvent(new Event('story:gone'));
    viewport.dataset.boot = work;
    viewport.append(frame);
    closeButton.focus({preventScroll: true});
    window.scrollTo({top: originY, behavior: 'instant'});
  }

  function hide() {
    if (!panel.open) return;
    skipController?.abort();
    currentWork = null;
    panel.close();
    clearFrame();
    dispatchEvent(new Event('story:gone'));
    opener?.focus({preventScroll: true});
    window.scrollTo({top: originY, behavior: 'instant'});
    const y = originY, stay = () => { if (!panel.open) window.scrollTo({top: y, behavior: 'instant'}); };
    addEventListener('hashchange', stay, {once: true});
    requestAnimationFrame(() => { removeEventListener('hashchange', stay); stay(); });
    history.scrollRestoration = priorRestoration;
    opener = null;
  }

  function sync() {
    const work = workFromHash(location.hash);
    if (work) {
      pendingAnchor = location.hash.endsWith('/process') ? '#process' : '';
      show(work);
    }
    else hide();
  }

  function navigate(work, trigger, anchor = '') {
    if (!Object.hasOwn(works, work)) return;
    pendingAnchor = anchor;
    if (!panel.open) {
      opener = trigger;
      history.pushState({...history.state, storyEntry: true}, '', publicURL(work, anchor));
    } else {
      // A visit to several works is one panel visit. Back returns to the main.
      history.replaceState(history.state, '', publicURL(work, anchor));
    }
    show(work);
  }

  // The curtain belongs to the outer page so it can cover a story frame replacement.
  async function skipStory(destination) {
    if (skipController || !panel.open) return;
    const controller = new AbortController();
    skipController = controller;
    const {signal} = controller;
    const curtain = document.createElement('div');
    curtain.className = 'story-skip-curtain';
    curtain.popover = 'manual';
    curtain.setAttribute('aria-hidden', 'true');
    panel.append(curtain);
    curtain.showPopover?.();
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const covered = reduce ? {opacity: 1} : {transform: 'translateY(0)'};
    const play = async (from, to, duration) => {
      const animation = curtain.animate([from, to], {duration, easing: 'cubic-bezier(.76,0,.24,1)', fill: 'both'});
      const cancel = () => animation.cancel();
      signal.addEventListener('abort', cancel, {once: true});
      try { await animation.finished; }
      finally { signal.removeEventListener('abort', cancel); }
    };
    try {
      await play(reduce ? {opacity: 0} : {transform: 'translateY(-100%)'}, covered, reduce ? 75 : 420);
      let frame = viewport.querySelector('iframe');
      if (destination === 'tumgo') {
        // Its own scripts mount the next panel. Keep it covered until it has a title.
        navigate('tumgo', null);
        frame = viewport.querySelector('iframe');
        if (!frame.contentDocument?.querySelector('#tgn-title')) {
          await new Promise(resolve => {
            frame.addEventListener('story-ready', resolve, {once: true, signal});
            frame.addEventListener('load', resolve, {once: true, signal});
            signal.addEventListener('abort', resolve, {once: true});
          });
        }
      } else {
        history.replaceState(history.state, '', publicURL(currentWork, '#process'));
      }
      if (signal.aborted) return;
      const doc = frame.contentDocument;
      if (!doc) {
        frame.contentWindow.postMessage({pfGoto: destination === 'process' ? 'process' : 'cl-tumgo'}, '*');
        await play(covered, covered, 120);
        await play(covered, reduce ? {opacity: 0} : {transform: 'translateY(100%)'}, reduce ? 75 : 480);
        return;
      }
      const section = doc?.getElementById(destination === 'process' ? 'process' : 'cl-tumgo');
      if (!section) return;
      const heading = doc.getElementById(section.getAttribute('aria-labelledby')) || section.querySelector('h2');
      section.scrollIntoView({behavior: 'instant', block: 'start'});
      heading.tabIndex = -1;
      heading.focus({preventScroll: true});
      if (!reduce) await play(covered, covered, 80);
      await play(covered, reduce ? {opacity: 0} : {transform: 'translateY(100%)'}, reduce ? 75 : 480);
    } catch (error) {
      if (!signal.aborted) throw error;
    } finally {
      controller.abort();
      curtain.remove();
      skipController = null;
    }
  }

  function requestClose() {
    if (!panel.open) return;
    if (history.state?.storyEntry || document.documentElement.classList.contains('front-held')) {
      history.back();
    } else {
      const address = new URL(location.href);
      address.hash = '';
      history.replaceState(history.state, '', address);
      hide();
    }
  }

  document.addEventListener('click', e => {
    if (e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    const trigger = e.target.closest('a,button[data-story]');
    if (!trigger) return;
    const href = trigger.getAttribute('href');
    const work = trigger.dataset.story || aliases[href];
    if (!work) return;
    e.preventDefault();
    e.stopPropagation();
    navigate(work, trigger, href === '#process' ? href : '');
  }, true);
  window.addEventListener('message', e => {
    const frame = viewport.querySelector('iframe'), type = e.data?.pfStory;
    if (!frame || e.source !== frame.contentWindow || !['story-ready', 'story-cover', 'story-navigate', 'story-skip', 'story-close'].includes(type)) return;
    frame.dispatchEvent(new CustomEvent(type, {bubbles: true, detail: e.data.detail}));
  });
  panel.addEventListener('story-navigate', e => navigate(e.detail, null));
  panel.addEventListener('story-skip', e => skipStory(e.detail));
  panel.addEventListener('story-close', requestClose);
  closeButton.addEventListener('click', requestClose);
  panel.addEventListener('cancel', e => { e.preventDefault(); requestClose(); });

  function outside(e) {
    const r = panel.getBoundingClientRect();
    return e.target === panel && (e.clientX < r.left || e.clientX >= r.right || e.clientY < r.top || e.clientY >= r.bottom);
  }
  let pressedOutside = false;
  panel.addEventListener('pointerdown', e => { pressedOutside = outside(e); });
  panel.addEventListener('click', e => { if (pressedOutside && outside(e)) requestClose(); pressedOutside = false; });
  window.addEventListener('warp:seated', () => viewport.querySelector('iframe')?.contentWindow?.postMessage({pfSeated: 1}, '*'));
  window.addEventListener('popstate', sync);
  window.addEventListener('hashchange', sync);
  // The two original game experiences can return via browser Back or their own exit link.
  try {
    const saved = JSON.parse(sessionStorage.getItem('pf-return') || 'null');
    const fromExperience = url.searchParams.has('return') || sessionStorage.getItem('pf-return-now') ||
      performance.getEntriesByType('navigation')[0]?.type === 'back_forward';
    if (fromExperience && saved?.panel === 'game' && Date.now() - saved.t < 21600000 && !url.searchParams.has('play')) {
      returningGame = true;
      const address = publicURL('game');
      address.searchParams.delete('return');
      history.replaceState(history.state, '', address);
      window.scrollTo({top: saved.hostY || 0, behavior: 'instant'});
    }
  } catch {}
  // A bookmarked work must also have a home entry immediately behind the panel.
  const initialWork = workFromHash(location.hash);
  // 제작 과정이나 클래식에서 왔으면 끼워 넣지 않는다. 닫기 · Esc · 뒤로 가기가 모두 한 번에 그 자리로 돌아간다.
  const fromOther = (() => { try { const f = sessionStorage.getItem('pf-from'); sessionStorage.removeItem('pf-from'); return f === 'thoughts' || f === 'cine' || /\/(thoughts|cine)(\.html)?$/.test(document.referrer.split(/[?#]/)[0]); } catch { return false; } })() && history.length > 1;
  if (initialWork && fromOther && !history.state?.storyEntry) history.replaceState({...history.state, storyEntry: true}, '', url.href);
  if (initialWork && !history.state?.storyEntry) {
    const home = new URL(location.href);
    home.hash = '';
    history.replaceState(history.state, '', home);
    history.pushState({...history.state, storyEntry: true}, '', url.href);
  }
  sync();
})();

// 10차: 첫 화면은 제목만. 작품 네 편은 다음 화면에서 보일 때 차례로 올라온다.
(() => {
  'use strict';
  if (document.documentElement.classList.contains('story-document')) return;
  const works = document.getElementById('hx-works');
  const cue = document.querySelector('.hx-cue');
  if (!works) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const reveal = () => works.classList.add('is-in');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      reveal();
      io.disconnect();
    }, {rootMargin: '0px 0px -18% 0px'});
    io.observe(works);
  } else reveal();
  cue?.addEventListener('click', e => {
    e.preventDefault();
    works.scrollIntoView({behavior: reduce.matches ? 'instant' : 'smooth', block: 'start'});
    reveal();
  });
})();
