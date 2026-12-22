/* 기존 홈페이지 위에 얹는 맨 앞 층 (2026-12-22)
   콘텐츠를 고르면 이 층만 걷히고 아래의 홈페이지가 드러난다. 뒤로 가기를 누르면 다시 덮인다.
   클래식과 별자리 방은 start/index.html을 온전한 페이지로 연다. */
(function () {
  'use strict';
  const root = document.documentElement, box = document.getElementById('front');
  let timer = 0;
  const remember = v => { try { v ? sessionStorage.setItem('pf-front', v) : sessionStorage.removeItem('pf-front'); } catch {} };
  function cover() {
    clearTimeout(timer); remember('');
    root.classList.remove('front-out'); root.classList.add('front-on');
    if (box.firstChild) { box.firstChild.focus(); return; }
    const page = document.createElement('iframe');
    page.title = '감상 방식 선택'; page.allow = 'autoplay; fullscreen';
    page.src = 'start/index.html';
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
    open() { history.pushState({ frontOpen: true }, '', '#hx'); reveal(); scrollTo({ top: 0, behavior: 'instant' }); },
    go(hash) { location.href = new URL('start/index.html' + hash, document.baseURI).href; }
  };
  addEventListener('popstate', () => { if (!location.hash && !root.classList.contains('front-on') && !history.state) cover(); });
  addEventListener('pageshow', e => { if (e.persisted && root.classList.contains('front-on') && !box.firstChild) cover(); });
  if (root.classList.contains('front-on')) cover();
})();
