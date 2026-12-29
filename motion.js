(() => {
  const real = window.matchMedia.bind(window), R = /\(\s*prefers-reduced-motion\s*(?::\s*reduce\s*)?\)/g, N = /\(\s*prefers-reduced-motion\s*:\s*no-preference\s*\)/g;
  if (!real('(prefers-reduced-motion: reduce)').matches) return;
  const KEY = 'pf-motion'; let v = ''; try { v = localStorage.getItem(KEY) || ''; } catch {}
  if (v === 'on') {
    const swap = q => String(q).replace(N, '(min-width: 0px)').replace(R, '(max-width: 0px)');
    window.matchMedia = q => real(swap(q));
    const seen = new WeakSet(), walk = list => { for (const r of list) { if (r.media && /prefers-reduced-motion/.test(r.media.mediaText)) r.media.mediaText = swap(r.media.mediaText); if (r.cssRules && r.type !== 1) walk(r.cssRules); } };
    const sweep = () => { for (const s of document.styleSheets) { if (seen.has(s)) continue; try { walk(s.cssRules); seen.add(s); } catch {} } };
    new MutationObserver(l => { for (const m of l) for (const n of m.addedNodes) if (n.nodeName === 'LINK') n.addEventListener('load', sweep, { once: true }); sweep(); }).observe(document.documentElement, { childList: true, subtree: true });
    addEventListener('DOMContentLoaded', sweep); addEventListener('load', sweep);
    return;
  }
  if (v === 'off' || self !== top || /(quest-walk|room|picnic)\.html/.test(location.pathname)) return; // 게임 안에서는 묻지 않는다(조이스틱을 가린다)
  const ask = () => {
    if (document.getElementById('pf-motion')) return;
    const b = document.createElement('div'); b.id = 'pf-motion'; b.setAttribute('role', 'region'); b.setAttribute('aria-label', '움직임 설정');
    b.innerHTML = '<style>#pf-motion{visibility:visible!important;position:fixed;z-index:2147483000;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));max-width:520px;margin:auto;padding:16px;border-radius:18px;background:#0b1020f5;color:#fff;box-shadow:inset 0 0 0 1px #ffffff2e,0 20px 60px -10px #000;font:500 15px/1.5 "Pretendard Variable",Pretendard,-apple-system,"Malgun Gothic",sans-serif;letter-spacing:-.02em;word-break:keep-all}#pf-motion p{margin:0 0 12px}#pf-motion div{display:flex;gap:8px}#pf-motion button{flex:1;min-height:46px;padding:0 10px;border:0;border-radius:12px;font:700 15px/1 inherit;font-family:inherit;color:#fff;background:#ffffff1f;cursor:pointer}#pf-motion button.y{flex:1.35;background:#ffd58f;color:#17120a}</style><p>이 기기는 ‘동작 줄이기’가 켜져 있어, 움직이는 장면을 뺀 화면입니다.</p><div><button type="button" class="y">움직임 켜고 보기</button><button type="button">이대로 보기</button></div>';
    const [y, n] = b.querySelectorAll('button'), set = x => { try { localStorage.setItem(KEY, x); } catch {} };
    y.onclick = () => { set('on'); location.reload(); }; n.onclick = () => { set('off'); b.remove(); };
    document.body.append(b);
  };
  addEventListener('load', () => setTimeout(ask, 900), { once: true });
})();
