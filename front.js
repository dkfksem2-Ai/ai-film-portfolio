/* 기존 홈페이지 위에 얹는 맨 앞 층 (2026-12-22, 12/24 새 인트로 intro_mix.html로 교체)
   콘텐츠를 고르면 이 층만 걷히고 아래의 홈페이지가 드러난다. 뒤로 가기를 누르면 다시 덮인다.
   클래식은 start/cine.html, 별자리 방은 start/index.html#room을 온전한 페이지로 연다. */
(function () {
  'use strict';
  const root = document.documentElement, box = document.getElementById('front');
  let timer = 0, again = (performance.getEntriesByType('navigation')[0] || {}).type === 'reload';
  const remember = v => { try { v ? sessionStorage.setItem('pf-front', v) : sessionStorage.removeItem('pf-front'); } catch {} };
  function cover() {
    clearTimeout(timer); remember('');
    root.classList.remove('front-out'); root.classList.add('front-on');
    if (box.firstChild) { box.firstChild.focus(); return; }
    const page = document.createElement('iframe');
    page.title = '인트로와 감상 방식 선택'; page.allow = 'autoplay; fullscreen';
    page.src = 'intro_mix.html' + (again ? '?again' : ''); again = false; // 새로고침하면 인트로를 처음부터
    page.addEventListener('load', () => page.focus());
    page.addEventListener('error', () => reveal(true));
    box.append(page);
  }
  function reveal(now) {
    clearTimeout(timer); remember('home');
    root.classList.add('front-out');
    timer = setTimeout(() => { root.classList.remove('front-on', 'front-out'); box.replaceChildren(); }, now ? 0 : 1080);
  }
  window.PortfolioFront = {
    open(at) { history.pushState({ frontOpen: true }, '', '#hx'); scrollTo({ top: 0, behavior: 'instant' }); reveal(); setTimeout(() => dispatchEvent(new CustomEvent('front:open', { detail: at })), 520); },
    intro() { history.pushState(null, '', location.pathname + location.search); cover(); }, // 콘텐츠에서 인트로(감상 방식 선택)로 되돌아가기
    visit(hash) { location.hash = hash; }, // 작품 별: 층을 걷으며 그 작품으로
    go(hash) { location.href = new URL('start/index.html' + hash, document.baseURI).href; }
  };
  addEventListener('popstate', () => { if (!location.hash && !root.classList.contains('front-on') && !history.state) cover(); });
  // 파일로 직접 열면 안쪽 층이 바깥을 부를 수 없어 주소만 바뀐다. 그때도 층을 걷는다.
  addEventListener('hashchange', () => { if (location.hash && root.classList.contains('front-on') && !root.classList.contains('front-out')) { reveal(); setTimeout(() => dispatchEvent(new CustomEvent('front:open')), 520); } });
  addEventListener('pageshow', e => { if (e.persisted && root.classList.contains('front-on') && !box.firstChild) cover(); });
  if (root.classList.contains('front-on')) cover();
})();
