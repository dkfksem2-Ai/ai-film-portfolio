(() => {
  'use strict';
  // 파일로 직접 열었을 때는 fetch·import가 막혀 스크립트로 불러온다
  const script = src => new Promise((ok, no) => { const el = document.createElement('script'); el.src = src; el.onload = ok; el.onerror = no; document.head.append(el); });
  const work = document.documentElement.dataset.work;
  const anchor = document.querySelector(work === 'team' ? '.story-team-intro' : '.story-reel');
  if (!anchor || !['team', 'reel'].includes(work)) return;

  const compact = matchMedia('(max-width:900px)');
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  const base = 'assets/v1204/reel/';
  const primary = anchor.querySelector('video');
  function node(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text != null) el.textContent = text;
    if (tag === 'button') el.type = 'button';
    return el;
  }
  function unload(video) {
    video.pause();
    if (video.hasAttribute('src')) {
      video.removeAttribute('src');
      video.load();
    }
  }

  function teamScenes(team) {
    const chapterAt = seconds => team.video.chapters.find(([start]) => start === seconds)[1];
    function still(source) {
      const [time, title] = (source.caption || source.label).split(' · ');
      return {title, time, poster:source.img + '-800.webp', image:source.img + '.webp'};
    }
    const [hand, cookie] = team.mine;
    const walk = team.process.find(entry => entry.kind === 'strip');
    const product = team.process.find(entry => entry.kind === 'endcard');
    return [
      still(team.overviewBg),
      {title:team.lift.title, time:team.lift.time, clip:team.lift.mp4, poster:'assets/team/gameover-lift-lens-800.webp', note:team.lift.text},
      {title:chapterAt(70), time:hand.tag, clip:hand.mp4, poster:hand.poster + '-800.webp', note:hand.label},
      still(walk.items[2]),
      still(team.why.items.find(entry => entry.no === '05').imgs[0]),
      still(product.side[0]),
      still(product.main),
      {title:chapterAt(91.6), time:cookie.label.split(' · ')[0], clip:cookie.mp4, poster:cookie.poster + '-800.webp', note:cookie.label.split(' — ')[1]}
    ];
  }

  /* 맡은 일이 확인되는 세 컷 (80차): 공식 크레딧이나 작업 화면이 남아 있는 것만. 확인되지 않은 공정은 적지 않는다 */
  function proofCuts() {
    const sec = node('section', 'proof-cuts'), head = node('header');
    head.append(node('h2', '', '맡은 일을 확인할 수 있는 세 컷'), node('p', '', '회사 작업 한 컷은 공식 크레딧으로, 혼자 만든 광고 두 컷은 작업 화면으로 확인됩니다.'));
    const list = node('ol'); sec.append(head, list);
    const film = (src, poster, label) => { const v = node('video'); v.muted = v.loop = v.playsInline = true; v.preload = 'none'; v.poster = poster; v.dataset.src = src; v.setAttribute('aria-label', label); return v; };
    const compare = () => {
      const box = node('div', 'proof-ab'), a = node('img'), b = node('img'), r = node('input');
      Object.assign(a, {src: 'assets/v1206/tumgo-mask/wash-clock-crop.webp', alt: '고친 뒤: 시각만 또렷하게 보이는 세탁기 표시창', loading: 'lazy', decoding: 'async'});
      Object.assign(b, {src: 'assets/v1206/tumgo-mask/wash-ai-crop.webp', alt: 'AI가 만든 그대로: 글자가 뭉개진 세탁기 표시창', loading: 'lazy', decoding: 'async'}); b.className = 'proof-b';
      Object.assign(r, {type: 'range', min: 0, max: 100, value: 50}); r.setAttribute('aria-label', 'AI가 만든 그대로와 고친 뒤 비교');
      r.addEventListener('input', () => box.style.setProperty('--x', r.value + '%'));
      box.append(a, b, node('span', 'proof-l', 'AI가 만든 그대로'), node('span', 'proof-r', '고친 뒤'), r); return box;
    };
    for (const it of [
      {m: film(base + 'clips/carbot_magician_01.mp4', base + 'posters/carbot_magician_01.webp', '극장판 헬로카봇 수상한 마술단의 비밀 장면'), t: '극장판 헬로카봇 수상한 마술단의 비밀', y: '2022, 회사 작업 (크레딧은 작품 단위)',
        d: [['담당', '렌더 · 라이팅 · 합성 팀장'], ['한 일', '파이널팀 팀장으로 최종 공정을 맡고, 팀이 만든 컷을 납품 전에 검수'], ['확인', {href: 'https://www.kobis.or.kr/kobis/business/mast/peop/searchPeopleList.do?dtTp=people&dtCd=20339589', text: '영화진흥위원회 공식 크레딧 ↗'}]]},
      {m: compare(), t: '틈GO, 세탁기 표시창', y: '2026, 수업 과제로 혼자 만든 광고',
        d: [['담당', '합성 · 편집'], ['한 일', 'AI가 뭉갠 글자를 검은 레이어로 덮어 지우고, 그 자리에 전자시계 숫자를 새로 놓음'], ['도구', 'Premiere Pro'], ['확인', {story: 'tumgo', text: '틈GO 제작 이야기 →'}]]},
      {m: film('assets/v1206/locklock-ae/ae-rig-sc002.mp4', 'assets/v1206/locklock-ae/ae-rig-sc002-poster.webp', 'After Effects 작업 화면'), t: '반찬통의 왕복, 1999년 도마 컷', y: '2026, 수업 과제로 혼자 만든 광고',
        d: [['담당', '도트 애니메이션 · 합성'], ['한 일', '손 포즈 교체, 손과 물건의 접촉, 놓는 타이밍, 패런팅, 뚜껑 원근을 직접 작업'], ['도구', 'After Effects'], ['확인', {story: 'memory', text: '반찬통 제작 이야기 →'}]]}
    ]) {
      const li = node('li'), dl = node('dl'), art = node('div', 'proof-art'), h = node('h3', '', it.t); art.append(it.m);
      for (const [k, v] of it.d) { const row = node('div'), dd = node('dd'); if (typeof v === 'string') dd.textContent = v; else { const a = node('a', '', v.text); if (v.story) { a.href = './index.html#' + {tumgo: '틈GO', memory: '반찬통의 왕복'}[v.story]; a.target = '_top'; a.dataset.story = v.story; } else { a.href = v.href; a.target = '_blank'; a.rel = 'noopener'; } dd.append(a); } row.append(node('dt', '', k), dd); dl.append(row); }
      li.append(art, h, node('p', '', it.y), dl); list.append(li);
    }
    // 화면에 들어온 것만 소리 없이 돈다. 움직임 줄이기면 멈춘 그림
    if (!reduced.matches && 'IntersectionObserver' in window) { const o = new IntersectionObserver(es => es.forEach(e => { const v = e.target; if (e.isIntersecting) { if (!v.hasAttribute('src')) v.src = v.dataset.src; v.play().catch(() => {}); } else v.pause(); }), {threshold: .35}); sec.querySelectorAll('video').forEach(v => o.observe(v)); }
    return sec;
  }
  const proof = work === 'reel' ? proofCuts() : null; if (proof) anchor.after(proof);

  function reelDetails(items) {
    const credits = node('dl', 'reel-facts');
    const groups = [...new Set(items.map(item => item.work))];
    for (const [key, value] of [
      ['릴 순서', 'B패밀리 → 메카드볼 → 피닉스맨 → 김소연 〈덤벼〉 MV → 김연자 〈쑥덕쿵 Remix〉 MV'],
      ['맡은 일', ['B패밀리 · 메카드볼: 라이팅, 렌더링, 합성', '피닉스맨: Nuke 합성', '덤벼: 렌더링, 라이팅, 최종 에러 검수와 파이널 영상', '쑥덕쿵 Remix: 무대 조명 · 합성 수정']],
      ['직책', 'Final·Rendering 파트, 그중 4년은 파이널팀 팀장'],
      ['극장판', ['헬로카봇 수상한 마술단의 비밀 (2022): 렌더 · 라이팅 · 합성 팀장', '헬로카봇 달나라를 구해줘! (2019): 렌더 · 라이팅 · 합성', '헬로카봇 옴파로스 섬의 비밀 (2018): 이펙트 · 합성 · 렌더링', '헬로카봇 백악기 시대 (2018): 이펙트 · 합성 · 렌더링', {href: 'https://www.kobis.or.kr/kobis/business/mast/peop/searchPeopleList.do?dtTp=people&dtCd=20339589', text: '영화진흥위원회 공식 크레딧 ↗'}, {href: 'https://www.kobis.or.kr/kobis/business/mast/mvie/searchMovieList.do?dtTp=movie&dtCd=20186501', text: '백악기 시대 제작진 명단 ↗'}]],
      ['그 밖에', groups.filter(name => !/B패밀리|옴파로스|달나라|마술단|백악기/.test(name)).join(' · ')],
      ['도구', 'Maya · Redshift · Nuke · Deadline']
    ]) {
      const row = node('div');
      const box = node('dd');
      for (const line of [].concat(value)) {
        const part = node(line.href ? 'a' : 'span', '', line.text || line);
        if (line.href) { part.href = line.href; part.target = '_blank'; part.rel = 'noopener'; }
        box.append(part);
      }
      row.append(node('dt', '', key), box);
      credits.append(row);
    }
    anchor.append(credits);
  }
  if (primary) {
    const player = node('div', 'reel-player');
    const end = node('div', 'reel-ending');
    const again = node('button', '', '다시 보기');
    const next = document.querySelector('.story-footer a[data-story]');
    const go = next.cloneNode(false);
    go.textContent = '다음 작품 · ' + next.querySelector('strong').textContent + ' →';
    primary.before(player);
    player.append(primary, end);
    end.append(again, go);
    end.hidden = true;
    primary.addEventListener('ended', () => { end.hidden = false; });
    primary.addEventListener('play', () => { end.hidden = true; });
    primary.addEventListener('seeking', () => { if (!primary.ended) end.hidden = true; });
    again.addEventListener('click', () => {
      primary.currentTime = 0;
      end.hidden = true;
      primary.focus();
      primary.play().catch(() => {});
    });
  }

  // Retained from the original works window board: clip to the viewport, then
  // subtract every higher tile so a fully covered video never takes a play slot.
  function intersection(a, b) {
    const left = Math.max(a.left,b.left), right = Math.min(a.right,b.right);
    const top = Math.max(a.top,b.top), bottom = Math.min(a.bottom,b.bottom);
    return left < right && top < bottom ? {left,right,top,bottom} : null;
  }
  function uncovered(rect, covers) {
    let pieces = [rect];
    for (const cover of covers) {
      const next = [];
      for (const part of pieces) {
        const cut = intersection(part,cover);
        if (!cut) { next.push(part); continue; }
        if (part.top < cut.top) next.push({...part, bottom:cut.top});
        if (part.bottom > cut.bottom) next.push({...part, top:cut.bottom});
        if (part.left < cut.left) next.push({left:part.left,right:cut.left,top:cut.top,bottom:cut.bottom});
        if (part.right > cut.right) next.push({left:cut.right,right:part.right,top:cut.top,bottom:cut.bottom});
      }
      pieces = next;
      if (!pieces.length) return false;
    }
    return true;
  }

  const root = node('section', 'scene-board');
  const heading = node('header', 'scene-board-head');
  const title = node('h2', '', work === 'reel' ? '작품별 대표 컷' : '장면 보드');
  title.id = 'scene-board-title';
  root.setAttribute('aria-labelledby',title.id);
  const switcher = node('button', 'scene-board-switch', '목록으로 보기');
  switcher.setAttribute('aria-controls','scene-board-cards');
  const canvas = node('div','scene-board-cards');
  canvas.id = 'scene-board-cards';
  const status = node('p','board-status');
  status.setAttribute('role','status');
  heading.append(title,switcher);
  root.append(heading, canvas, status);
  (proof || anchor).after(root);
  let list = false, request = 0, gesture = null, suppressClick = null;
  const tiles = []; // back to front; source order in the DOM is stable for keyboard/list use
  // 261208: 빨간 무늬는 극장판 카드에만. 극장판은 ♦·♥, 나머지는 ♠·♣를 번갈아 쓴다.
  const blackSuits = [{mark:'♠', color:'#ece8df'}, {mark:'♣', color:'#ece8df'}];
  const redSuits = [{mark:'♦', color:'#ff6b6b'}, {mark:'♥', color:'#ff6b6b'}];
  const isFilm = it => /^극장판/.test(it?.title || '');
  const suitFor = (item, index, all) => {
    const film = isFilm(item);
    const n = all.slice(0, index).filter(it => isFilm(it) === film).length;
    return (film ? redSuits : blackSuits)[n % 2];
  };
  let poker = false, dealing = false, layoutWidth = 0;
  const live = node('span', 'riffle-live');   // 화면에는 안 보이고 화면 낭독기만 읽는 알림
  live.setAttribute('role', 'status');

  const dialog = node('dialog','board-detail');
  const bar = node('header');
  const detailTitle = node('h3');
  detailTitle.id = 'board-detail-title';
  const close = node('button','','닫기');
  const picture = node('img','board-detail-art');
  const player = node('video','board-detail-art');
  const note = node('p','board-detail-note');
  dialog.setAttribute('aria-labelledby', detailTitle.id);
  player.controls = true; player.playsInline = true; player.preload = 'none';
  bar.append(detailTitle,close);
  dialog.append(bar,picture,player,note);
  document.body.append(dialog);
  close.addEventListener('click',() => dialog.close());
  dialog.addEventListener('close',() => {
    unload(player);
    picture.removeAttribute('src');
    schedule();
  });
  function enlarge(item) {
    for (const tile of tiles) tile.video?.pause();
    if (primary && !primary.paused) primary.pause();
    detailTitle.textContent = item.label || item.title + ' · ' + (item.number || item.time);
    note.textContent = item.note || '';
    note.hidden = !item.note;
    picture.hidden = !!item.clip;
    player.hidden = !item.clip;
    const [w,h] = (item.resolution || '').split('x').map(Number);
    dialog.style.setProperty('--detail-max',h && h <= 360 ? w * 2 + 'px' : '1520px');
    if (item.clip) {
      player.controlsList?.toggle('nofullscreen', h > 0 && h <= 360);
      player.poster = item.poster;
      player.src = item.clip;
      player.setAttribute('aria-label',detailTitle.textContent);
    } else {
      picture.src = item.image || item.poster;
      picture.alt = item.title;
    }
    dialog.showModal();
    if (item.clip && !reduced.matches) player.play().catch(() => {});
  }

  function sync() {
    request = 0;
    const allowed = new Set();
    let slots = primary && !primary.paused && !primary.ended ? 3 : 4;
    if (!list && !document.hidden && (window.frameElement ? window.frameElement.isConnected : self !== top) && !reduced.matches && !document.querySelector('dialog[open]')) {
      const bounds = intersection(canvas.getBoundingClientRect(), {left:0,top:0,right:innerWidth,bottom:innerHeight});
      const covers = [];
      for (const tile of [...tiles].reverse()) {
        if (!bounds || !slots) break;
        const rect = tile.video && intersection(bounds,tile.video.getBoundingClientRect());
        if (rect && uncovered(rect,covers)) {
          allowed.add(tile);
          slots--;
        }
        covers.push(tile.el.getBoundingClientRect());
      }
    }
    for (const tile of tiles) {
      if (!tile.video || allowed.has(tile)) continue;
      if (reduced.matches) unload(tile.video);
      else tile.video.pause();
    }
    for (const {video,item} of allowed) {
      if (!video.hasAttribute('src')) video.src = item.clip;
      if (video.paused && !video.error) video.play().catch(() => {});
    }
  }
  function schedule() {
    if (!request) request = requestAnimationFrame(sync);
  }

  function raise(tile) {
    const i = tiles.indexOf(tile);
    if (i === tiles.length-1) return;
    tiles.splice(i,1); tiles.push(tile);
    tiles.forEach((t,index) => { t.el.style.zIndex = index+1; });
    schedule();
  }
  function move(tile, x, y) {
    const el = tile.el;
    const clamp = (v,max) => Math.max(0,Math.min(v,max));
    tile.x = clamp(el.offsetLeft+x,canvas.clientWidth-el.offsetWidth)-el.offsetLeft;
    tile.y = clamp(el.offsetTop+y,canvas.clientHeight-el.offsetHeight)-el.offsetTop;
    el.style.transform = 'translate('+tile.x+'px,'+tile.y+'px)';
  }
  function addTile(item, index, items) {
    const el = node('button','scene-tile');
    const label = node('span','scene-tile-label');
    const number = node('span','scene-tile-number',item.number || String(index+1).padStart(2,'0'));
    const name = node('strong','scene-tile-name',work === 'reel' ? item.title : item.label || item.title);
    const time = node('span','scene-tile-time',item.time);
    label.append(number,name);
    label.append(time);
    const art = node(item.clip ? 'video' : 'img', 'scene-tile-art');
    if (item.clip) {
      art.preload = 'none'; art.muted = true; art.playsInline = true; art.loop = true; art.poster = item.poster;
    } else {
      art.src = item.poster; art.alt = ''; art.loading = 'lazy'; art.draggable = false;
    }
    art.setAttribute('aria-hidden','true');
    el.setAttribute('aria-label',[item.label || item.title,item.number,item.time,'크게 보기'].filter(Boolean).join(' · '));
    el.setAttribute('aria-haspopup','dialog');
    el.dataset.cut = item.id || String(index+1);
    // Start a new row per work only when a work has several cuts; one cut per work flows as a plain grid.
    if (work === 'reel' && items[index-1]?.title !== item.title && items.some((other, i) => i !== index && other.title === item.title)) el.dataset.first = '';
    if (work === 'reel') {
      // 261204: 포커카드. 모서리에 번호와 무늬, 가운데 장면, 아래 작품 이름과 한 줄 설명.
      const suit = suitFor(item, index, items);
      el.classList.add('poker-card');
      el.style.setProperty('--suit', suit.color);
      const corner = pos => {
        const c = node('span', 'poker-corner ' + pos);
        c.setAttribute('aria-hidden', 'true');
        c.append(node('b', '', String(index + 1).padStart(2, '0')), node('i', '', suit.mark));
        return c;
      };
      if (item.desc) label.append(node('span', 'poker-note', item.desc));
      el.append(corner('tl'), art, label, corner('br'));
    } else el.append(label,art);
    canvas.append(el);
    const tile = {el, item, video:item.clip ? art : null, x:0, y:0, px:0, py:0, pr:0};
    tiles.push(tile);
    el.addEventListener('focus', () => raise(tile));
    el.addEventListener('pointerdown',e => {
      if (e.button || !e.isPrimary || gesture) return;
      suppressClick = null; raise(tile);
      if (!compact.matches && !list && !dealing) {
        gesture = {tile, pointer:e.pointerId, startX:e.clientX, startY:e.clientY, x:poker ? tile.px : tile.x, y:poker ? tile.py : tile.y, moved:false};
      }
    });
    el.addEventListener('click',e => {
      if (suppressClick === el && e.detail) return;
      enlarge(item);
    });
  }
  window.addEventListener('pointermove',e => {
    const g = gesture;
    if (!g || g.pointer !== e.pointerId) return;
    const dx = e.clientX-g.startX, dy = e.clientY-g.startY;
    if (!g.moved && Math.hypot(dx,dy) < 5) return;
    if (!g.moved) { g.moved = true; g.tile.el.setPointerCapture(e.pointerId); if (poker) g.tile.el.classList.add('is-lifted'); }
    if (poker) {
      const t = g.tile, maxX = canvas.clientWidth - t.el.offsetWidth * .4, maxY = canvas.clientHeight - t.el.offsetHeight * .4;
      t.px = Math.max(-t.el.offsetWidth * .6, Math.min(maxX, g.x + dx));
      t.py = Math.max(-t.el.offsetHeight * .3, Math.min(maxY, g.y + dy));
      place(t);
    } else move(g.tile,g.x+dx,g.y+dy);
    schedule();
  });
  function endDrag(e) {
    if (!gesture || e.pointerId !== gesture.pointer) return;
    if (gesture.moved) suppressClick = gesture.tile.el;
    gesture.tile.el.classList.remove('is-lifted');
    gesture = null;
  }
  window.addEventListener('pointerup',endDrag,true);
  window.addEventListener('pointercancel',endDrag,true);
  function resize() {
    if (compact.matches) gesture = null;
    if (poker) {
      if (!list && !dealing && Math.abs(canvas.clientWidth - layoutWidth) > 2) layout(false);
    } else if (!compact.matches && !list) tiles.forEach(tile => move(tile,tile.x,tile.y));
    schedule();
  }

  // ---- 포커카드 배치: 넓은 화면은 부채꼴, 좁은 화면은 두 줄 ----
  function place(tile) {
    tile.el.style.transform = 'translate(' + tile.px.toFixed(1) + 'px,' + tile.py.toFixed(1) + 'px) rotate(' + tile.pr.toFixed(2) + 'deg)';
  }
  function slots() {
    const W = canvas.clientWidth, n = tiles.length;
    if (compact.matches) {
      const gap = 12, cw = (W - gap) / 2, ch = cw * 1.4;
      canvas.style.setProperty('--card-w', cw + 'px');
      canvas.style.setProperty('--board-h', Math.ceil(n / 2) * (ch + gap) + 16 + 'px');
      return tiles.map((_, i) => ({x:(i % 2) * (cw + gap), y:8 + Math.floor(i / 2) * (ch + gap), r:i % 2 ? 1.2 : -1.2}));
    }
    const cw = Math.max(190, Math.min(250, W * .19)), ch = cw * 1.4;
    const step = Math.min(cw * .7, (W - cw - 40) / Math.max(1, n - 1));
    const left = (W - (step * (n - 1) + cw)) / 2, mid = (n - 1) / 2;
    canvas.style.setProperty('--card-w', cw + 'px');
    canvas.style.setProperty('--board-h', ch + 150 + 'px');
    return tiles.map((_, i) => {
      const k = i - mid;
      return {x:left + i * step, y:46 + k * k * 4.2, r:k * 4.6};
    });
  }
  function layout(animate, order = tiles) {
    const targets = slots();
    layoutWidth = canvas.clientWidth;
    canvas.classList.toggle('is-dealing', !!animate);
    order.forEach((tile, i) => {
      const t = targets[i];
      tile.px = t.x; tile.py = t.y; tile.pr = t.r;
      tile.el.style.setProperty('--deal-d', animate ? i * 55 + 'ms' : '0ms');
      tile.el.style.zIndex = i + 1;
      place(tile);
    });
    schedule();
  }
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  function riffleState(button, state) {
    button.dataset.state = state;
    button.querySelector('.riffle-sub').textContent = {idle:'카드 섞기', loading:'섞는 중…', success:'다시 펼침'}[state];
  }
  async function riffle(button) {
    if (dealing || list || !poker) return;
    dealing = true; gesture = null;
    riffleState(button, 'loading');
    button.setAttribute('aria-busy', 'true');
    live.textContent = '';
    for (const tile of tiles) tile.video?.pause();
    const reduce = reduced.matches;
    if (!reduce) {
      const W = canvas.clientWidth, cw = tiles[0].el.offsetWidth, cx = (W - cw) / 2, top = 46;
      canvas.classList.add('is-dealing');
      // 1) 한 덩어리로 모은다
      tiles.forEach((tile, i) => {
        tile.px = cx + (Math.random() - .5) * 10; tile.py = top + (Math.random() - .5) * 8; tile.pr = (Math.random() - .5) * 8;
        tile.el.style.setProperty('--deal-d', i * 25 + 'ms'); place(tile);
      });
      await wait(650);
      // 2) 두 묶음으로 갈라 리플 셔플
      const half = Math.ceil(tiles.length / 2);
      tiles.forEach((tile, i) => {
        const leftPile = i < half;
        tile.px = cx + (leftPile ? -1 : 1) * cw * .62; tile.pr = leftPile ? -9 : 9; tile.py = top + 10;
        tile.el.style.setProperty('--deal-d', '0ms'); place(tile);
      });
      await wait(420);
      const a = tiles.slice(0, half), b = tiles.slice(half), merged = [];
      while (a.length || b.length) { if (a.length) merged.push(a.pop()); if (b.length) merged.push(b.pop()); }
      merged.forEach((tile, i) => {
        tile.px = cx + (Math.random() - .5) * 6; tile.py = top + (Math.random() - .5) * 6; tile.pr = (Math.random() - .5) * 5;
        tile.el.style.zIndex = i + 1; tile.el.style.setProperty('--deal-d', i * 45 + 'ms'); place(tile);
      });
      await wait(450 + merged.length * 45);
    }
    // 3) 순서를 섞고 다시 편다
    for (let i = tiles.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [tiles[i], tiles[j]] = [tiles[j], tiles[i]]; }
    tiles.forEach(tile => canvas.append(tile.el));
    layout(!reduce);
    await wait(reduce ? 0 : 600 + tiles.length * 55);
    canvas.classList.remove('is-dealing');
    riffleState(button, 'success');
    button.removeAttribute('aria-busy');
    live.textContent = '카드를 섞어 다시 펼쳤습니다.';
    await wait(1400);
    riffleState(button, 'idle');
    dealing = false;
    schedule();
  }
  function setupPoker() {
    poker = true;
    root.classList.add('is-poker');
    const bar = node('div', 'riffle-bar');
    const button = node('button', 'riffle-btn');
    button.dataset.state = 'idle';
    button.innerHTML = '<span class="riffle-dot" aria-hidden="true"><svg class="riffle-icon" viewBox="0 0 24 24"><path d="M3 7h4c2.5 0 4 1.5 5.5 5S16 17 18.5 17H21M3 17h4c2.5 0 4-1.5 5.5-5S16 7 18.5 7H21M18 4l3 3-3 3M18 14l3 3-3 3"/></svg><i class="riffle-spin"></i><svg class="riffle-check" viewBox="0 0 24 24"><path d="M5 12.5l4.2 4.2L19 7"/></svg></span><span class="riffle-text" lang="en">Riffle Shuffle</span><span class="riffle-sub">카드 섞기</span>';
    const hint = node('p', 'riffle-hint', '카드를 끌어 원하는 자리에 놓을 수 있고, 누르면 크게 봅니다.');
    bar.append(button, hint, live);
    canvas.after(bar);
    button.addEventListener('click', () => riffle(button));
    layout(false);
  }
  switcher.addEventListener('click', () => {
    list = !list;
    root.classList.toggle('is-list',list);
    switcher.textContent = list ? '보드로 보기' : '목록으로 보기';
    if (poker && !list) layout(false);
    resize();
  });
  document.addEventListener('scroll',schedule,{capture:true,passive:true});
  document.addEventListener('visibilitychange',sync);
  document.addEventListener('toggle',schedule,true);
  document.addEventListener('close',schedule,true);
  window.addEventListener('pagehide',() => {
    for (const tile of tiles) tile.video?.pause();
    player.pause();
  });
  for (const event of ['play','pause','ended']) primary?.addEventListener(event,schedule);
  reduced.addEventListener('change',schedule);
  compact.addEventListener('change',resize);
  new ResizeObserver(resize).observe(canvas);

  async function loadBoard() {
    status.textContent = '';
    switcher.disabled = true;
    try {
      let items;
      if (work === 'team') {
        await (location.protocol === 'file:' ? script('./team-data.js') : import('./team-data.js'));
        items = teamScenes(window.TEAM);
      } else {
        let data;
        if (location.protocol === 'file:') { await script(base+'works.data.js'); data = window.PF_WORKS; }
        else {
          const response = await fetch(base+'works.json?v=0101e');
          if (!response.ok) throw Error('작품 목록');
          data = await response.json();
        }
        const {items:cuts} = data;
        reelDetails(cuts);
        const works = new Set(cuts.map(cut => cut.work)).size;
        title.append(node('small', 'scene-board-count', works + '개 작품 · ' + cuts.length + '컷'));
        items = cuts.map(cut => ({
          id:cut.id, number:cut.id.split('_').pop(), title:cut.work, time:cut.duration.toFixed(2)+'초', desc:cut.credit || cut.note, note:cut.credit || '',
          label:[cut.work,cut.note].filter(Boolean).join(' · '),
          clip:base+cut.clip, poster:base+cut.poster, resolution:cut.resolution
        }));
      }
      items.forEach(addTile);
      if (work === 'reel') setupPoker();
      switcher.disabled = false;
      schedule();
    } catch {
      status.textContent = '장면 목록을 불러오지 못했습니다. ';
      const retry = node('button','','다시 시도');
      retry.addEventListener('click',loadBoard,{once:true});
      status.append(retry);
    }
  }
  loadBoard();
})();
