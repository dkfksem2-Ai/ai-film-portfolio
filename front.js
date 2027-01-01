/* 인트로와 홈을 잇는 앞 화면. */
(function () {
  'use strict';
  const root = document.documentElement, box = document.getElementById('front');
  const scriptURL = document.currentScript?.src || document.baseURI;
  let timer = 0, signal = 0, opening = false;
  let again = (performance.getEntriesByType('navigation')[0] || {}).type === 'reload';
  const remember = v => { try { v ? sessionStorage.setItem('pf-front', v) : sessionStorage.removeItem('pf-front'); } catch {} };
  const emit = at => dispatchEvent(new CustomEvent('front:open', { detail: at }));
  // 은하에서 작품을 열면 앞 층을 걷지 않고 뒤에 어둡게 남긴다. 닫으면 고르던 은하가 그대로 있다 (2026-12-28)
  let rest = 0;
  const tell = on => { try { box.firstChild?.contentWindow.postMessage({ pfRest: on }, '*'); } catch {} };
  const held = () => root.classList.contains('front-held');
  function hold() { root.classList.add('front-held'); clearTimeout(rest); rest = setTimeout(() => tell(1), 2100); }
  function release(back) {
    if (!held()) return;
    clearTimeout(rest); root.classList.remove('front-held');
    if (!back) return;
    tell(0); setTimeout(() => { if (root.classList.contains('front-on') && !held()) box.firstChild?.focus({ preventScroll: true }); }, 0);
  }
  let late = 0;
  function clear() {
    if (late) { clearTimeout(late); late = 0; box.replaceChildren(); }
    clearTimeout(timer); clearTimeout(signal);
    opening = false;
  }
  function cover() {
    clear(); remember('');
    root.classList.remove('front-out', 'contents-on'); root.classList.add('front-on');
    if (box.firstChild) { box.firstChild.focus(); return; }
    const page = document.createElement('iframe');
    page.title = '인트로와 감상 방식 선택'; page.allow = 'autoplay; fullscreen';
    page.src = 'intro_mix.html' + (again ? '?again' : ''); again = false;
    page.addEventListener('load', () => { if (!opening) page.focus(); });
    page.addEventListener('error', () => { if (!opening) reveal(true); });
    box.append(page);
  }
  function uncover() {
    clear(); release();
    root.classList.remove('front-on', 'front-out', 'contents-on');
    box.replaceChildren();
  }
  function reveal(now, at) {
    clear(); remember('home');
    if (now) { uncover(); emit(at); return; }
    // 걷히기 시작할 때부터 별자리 · 제목을 비워 둔다. 전에는 걷히는 동안 다 그려진 화면이 한 번 비쳤다가 사라졌다 (2026-12-28 15:42)
    if (location.hash === '#hx' && document.querySelector('.n-con')) root.classList.add('n-wait');
    root.classList.add('front-out');
    signal = setTimeout(() => emit(at), 520);
    timer = setTimeout(uncover, 1080);
  }
  // 콘텐츠: 영상 없이 앞 층을 걷고, 밤하늘에서 빛이 날아오는 장면은 home-descent.js가 그린다 (2026-12-28)
  // 지구에서 내려온 길: 두 화면이 같은 안개를 그리고 있을 때 0.3초 만에 바꾼다. 크기가 변하거나 어두워지는 순간이 없다 (2027-01-01)
  let dived = -1e9;
  function contents(at) {
    if (opening || !root.classList.contains('front-on') || location.hash !== '#hx') return;
    if (performance.now() - dived < 12000 && !matchMedia('(prefers-reduced-motion: reduce)').matches) { dived = -1e9; clear(); remember('home'); if (document.querySelector('.n-con')) root.classList.add('n-wait'); root.classList.add('front-dive', 'front-out'); emit('dive'); timer = setTimeout(() => { release(); root.classList.remove('front-on', 'front-out', 'front-dive', 'contents-on'); late = setTimeout(() => { late = 0; box.replaceChildren(); }, 3200); }, 340); return; } // 내려오는 바람 소리가 끝날 때까지 창만 숨겨 둔다
    reveal(matchMedia('(prefers-reduced-motion: reduce)').matches, at);
  }
  // 작품 창이 열린 다음 그 위에서만 같은 색을 걷는다. 일반 링크에는 추가 요청이 없다.
  let arriving = false, arrivalScript, pending;
  const warpTint = value => /^#[0-9a-f]{6}$/i.test(value || '');
  function loadArrival() {
    if (window.PFWarp) return Promise.resolve();
    if (!arrivalScript) arrivalScript = new Promise(resolve => {
      const script = document.createElement('script');
      script.src = new URL('galaxy-warp.js?v=1231', scriptURL).href;
      script.dataset.arrival = '1';
      script.onload = script.onerror = () => resolve();
      document.head.append(script);
    });
    return arrivalScript;
  }
  // file:의 자식 창과 부모는 저장소가 다를 수 있다. 현재 인트로가 보낸 색만 잠깐 보관한다.
  addEventListener('message', e => {
    const frame = box.querySelector('iframe');
    if (frame && e.source === frame.contentWindow && e.data?.pfDive) { dived = performance.now(); dispatchEvent(new Event('front:dive')); return; }
    if (frame && e.source === frame.contentWindow && e.data?.pfPlay) { window.PortfolioFront.play(e.data.pfPlay); return; }
    if (!frame || e.source !== frame.contentWindow || !warpTint(e.data?.pfWarpStart)) return;
    if (location.protocol !== 'file:' && e.origin !== location.origin) return;
    const began = e.data.at - performance.timeOrigin;
    pending = { frame, tint: e.data.pfWarpStart, began, until: performance.now() + 5200 };
    loadArrival().then(() => window.PFWarp?.preload?.(e.data.pfWarpStart));
    // 홈의 작품 창이 뜬 직후, 다음 화면을 그리기 전에 도착 빛을 놓는다.
    addEventListener('popstate', afterStory);
  });
  function afterStory() {
    if (pending && location.hash) fromGalaxy();
  }
  function fromGalaxy() {
    if (self !== top || !location.hash || location.hash === '#hx') return false;
    if (arriving) return true;
    const event = pending?.frame.parentNode === box && performance.now() < pending.until ? pending : null;
    try {
      if (!warpTint(sessionStorage.getItem('pf-warp')) && event)
        sessionStorage.setItem('pf-warp', event.tint);
      pending = null;
      if (!warpTint(sessionStorage.getItem('pf-warp'))) return false;
    } catch { return false; }
    arriving = true;
    const dest = location.hash;
    // 도착 그림을 아직 받지 못했으면 빈 작품 창이 먼저 보이지 않게 가려 둔다 (2026-12-30)
    if (!window.PFWarp) { root.classList.add('pf-star'); setTimeout(() => root.classList.remove('pf-star'), 3500); }
    if (root.classList.contains('front-on')) { if (box.firstChild && document.getElementById('story-panel')?.open) hold(); else reveal(true); }
    const arrive = () => {
      arriving = false;
      if (location.hash === dest && window.PFWarp) window.PFWarp.arrive(event?.began);
      else { root.classList.remove('pf-star'); try { sessionStorage.removeItem('pf-warp'); } catch {} }
    };
    if (window.PFWarp && document.querySelector('dialog[open]')) arrive();
    else loadArrival().then(() => requestAnimationFrame(arrive));
    return true;
  }
  window.PortfolioFront = {
    sky(ok) { try { box.firstChild?.contentWindow.postMessage({ pfSky: ok }, '*'); } catch {} },
    // 별을 눌러 들어오는 중인가. 작품 창은 이때 그림이 앉은 다음 글을 연다
    get starred() { if (matchMedia('(prefers-reduced-motion: reduce)').matches) return false; if (pending && performance.now() < pending.until) return true; try { return warpTint(sessionStorage.getItem('pf-warp')); } catch { return false; } },
    open(at) {
      if (opening) return;
      history.pushState({frontOpen:true}, '', '#hx');
      scrollTo({top:0,behavior:'instant'});
      contents(at);
    },
    intro() { history.pushState(null, '', location.pathname+location.search); cover(); },
    visit(hash) { location.hash = hash; },
    // 인트로의 '데모릴 재생': 앞 층을 걷자마자 영상 창을 연다
    play(kind) {
      const film = document.getElementById('screening-dialog'), open = document.querySelector(`[data-open="${kind}"]`);
      if (film && open && root.classList.contains('front-on') && !opening && !root.classList.contains('front-out')) {
        root.classList.add('front-held', 'front-film'); clearTimeout(rest); rest = setTimeout(() => tell(1), 600);
        const back = () => { if (film.open && !film.inert) return; film.removeEventListener('close', back); root.classList.remove('front-film'); release(true); };
        film.addEventListener('close', back); open.click(); return;
      }
      addEventListener('front:open', () => setTimeout(() => document.querySelector(`[data-open="${kind}"]`)?.click(), 60), { once: true }); location.hash = '#hx-works';
    },
    go(hash) { location.href = new URL('start/index.html'+hash, document.baseURI).href; }
  };
  addEventListener('popstate', () => {
    if (!location.hash && held()) { release(true); return; }
    if (!location.hash && !history.state && (!root.classList.contains('front-on') || opening)) cover();
  });
  // file://에서는 부모 함수를 부를 수 없는 경우에 같은 문서의 해시가 바뀐다.
  addEventListener('hashchange', () => {
    if (fromGalaxy()) return;
    if (held()) { if (!location.hash || document.getElementById('story-panel')?.open) return; release(); }
    if (!location.hash || !root.classList.contains('front-on') || opening || root.classList.contains('front-out')) return;
    if (location.hash === '#hx') contents(); else reveal(false);
  });
  addEventListener('pageshow', e => { if (e.persisted && root.classList.contains('front-on') && !box.firstChild) cover(); });
  if (!fromGalaxy() && root.classList.contains('front-on')) cover();
})();