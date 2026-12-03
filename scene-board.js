(() => {
  'use strict';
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
      {title:team.lift.title, time:team.lift.time, clip:team.lift.mp4, poster:team.lift.poster + '-800.webp', note:team.lift.text},
      {title:chapterAt(70), time:hand.tag, clip:hand.mp4, poster:hand.poster + '-800.webp', note:hand.label},
      still(walk.items[2]),
      still(team.why.items.find(entry => entry.no === '05').imgs[0]),
      still(product.side[0]),
      still(product.main),
      {title:chapterAt(91.6), time:cookie.label.split(' · ')[0], clip:cookie.mp4, poster:cookie.poster + '-800.webp', note:cookie.label.split(' — ')[1]}
    ];
  }

  function reelDetails(items) {
    const credits = node('dl', 'reel-facts');
    const groups = [...new Set(items.map(item => item.work))];
    for (const [key, value] of [
      ['참여작', groups.join(' · ')],
      ['역할', '라이팅 · 렌더링 · 합성 (Final·Rendering 파트)'],
      ['공정', '라이팅 → 렌더링 → 합성 → 최종 검수'],
      ['도구', 'Maya · Redshift · Nuke · Deadline']
    ]) {
      const row = node('div');
      row.append(node('dt', '', key), node('dd', '', value));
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
    go.textContent = '다음 작품 · 반찬통의 왕복 →';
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
  anchor.after(root);
  let list = false, request = 0, gesture = null, suppressClick = null;
  const tiles = []; // back to front; source order in the DOM is stable for keyboard/list use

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
    if (!list && !document.hidden && window.frameElement?.isConnected && !reduced.matches && !document.querySelector('dialog[open]')) {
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
    const name = node('strong','scene-tile-name',item.label || item.title);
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
    el.append(label,art);
    canvas.append(el);
    const tile = {el, item, video:item.clip ? art : null, x:0, y:0};
    tiles.push(tile);
    el.addEventListener('focus', () => raise(tile));
    el.addEventListener('pointerdown',e => {
      if (e.button || !e.isPrimary || gesture) return;
      suppressClick = null; raise(tile);
      if (!compact.matches && !list) {
        gesture = {tile, pointer:e.pointerId, startX:e.clientX, startY:e.clientY, x:tile.x, y:tile.y, moved:false};
      }
    });
    el.addEventListener('click',e => {
      if (suppressClick === el && e.detail) return;
      if (!e.detail || list || compact.matches || e.pointerType === 'touch') enlarge(item);
    });
    el.addEventListener('dblclick',e => {
      if (!list && !compact.matches && !dialog.open && !suppressClick && e.pointerType !== 'touch') enlarge(item);
    });
  }
  window.addEventListener('pointermove',e => {
    const g = gesture;
    if (!g || g.pointer !== e.pointerId) return;
    const dx = e.clientX-g.startX, dy = e.clientY-g.startY;
    if (!g.moved && Math.hypot(dx,dy) < 5) return;
    if (!g.moved) { g.moved = true; g.tile.el.setPointerCapture(e.pointerId); }
    move(g.tile,g.x+dx,g.y+dy);
    schedule();
  });
  function endDrag(e) {
    if (!gesture || e.pointerId !== gesture.pointer) return;
    if (gesture.moved) suppressClick = gesture.tile.el;
    gesture = null;
  }
  window.addEventListener('pointerup',endDrag,true);
  window.addEventListener('pointercancel',endDrag,true);
  function resize() {
    if (compact.matches) gesture = null;
    else if (!list) tiles.forEach(tile => move(tile,tile.x,tile.y));
    schedule();
  }
  switcher.addEventListener('click', () => {
    list = !list;
    root.classList.toggle('is-list',list);
    switcher.textContent = list ? '보드로 보기' : '목록으로 보기';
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
        await import('./team-data.js');
        items = teamScenes(window.TEAM);
      } else {
        const response = await fetch(base+'works.json');
        if (!response.ok) throw Error('작품 목록');
        const {items:cuts} = await response.json();
        reelDetails(cuts);
        const works = new Set(cuts.map(cut => cut.work)).size;
        title.append(node('small', 'scene-board-count', ' · ' + works + '개 작품 · ' + cuts.length + '컷'));
        items = cuts.map(cut => ({
          id:cut.id, number:cut.id.split('_').pop(), title:cut.work, time:cut.duration.toFixed(2)+'초',
          label:[cut.work,cut.note].filter(Boolean).join(' · '),
          clip:base+cut.clip, poster:base+cut.poster, resolution:cut.resolution
        }));
      }
      items.forEach(addTile);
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
