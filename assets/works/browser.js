(() => {
  'use strict';
  const room = document.querySelector('#screening-dialog');
  const sheet = room.querySelector('.sc');
  const root = room.querySelector('#work-browser');
  const folders = root.querySelector('.ww-folders');
  const space = root.querySelector('.ww-space');
  const status = root.querySelector('.ww-status');
  const viewer = root.querySelector('.ww-view');
  const largeVideo = viewer.querySelector('video');
  const reel = room.querySelector('#screen-video');
  const mobile = matchMedia('(max-width: 760px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const base = new URL('./assets/works/', document.baseURI);
  const pending = new Map([
    ['극장판 헬로카봇 백악기 시대', 'https://www.youtube.com/watch?v=hXj_jUC1P20'],
    ['극장판 헬로카봇 옴파로스 섬의 비밀', 'https://www.youtube.com/watch?v=Ktn2M22ASRY'],
    ['극장판 헬로카봇 달나라를 구해줘', 'https://www.youtube.com/watch?v=ACBOqZuGvgo'],
    ['헬로카봇 TV 시리즈', ''], ['MV 김소연 – 덤벼', ''], ['MV 김연자 – 쑥덕쿵 Remix', '']
  ]);
  const windows = []; // back to front
  let active = false, loading = false, frame = 0, gesture = null, suppressClick = null;
  const clamp = (v, max) => Math.max(0, Math.min(v, max));
  const url = path => new URL(path, base).href;
  function element(tag, cls, text) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = text;
    return el;
  }
  function button(cls, text) {
    const el = element('button', cls, text);
    el.type = 'button';
    return el;
  }
  function unload(video) {
    video.pause();
    if (video.hasAttribute('src')) { video.removeAttribute('src'); video.load(); }
  }
  function closeViewer() {
    unload(largeVideo);
    if (viewer.open) viewer.close();
    schedule();
  }
  function enlarge(work, item) {
    for (const win of windows) for (const tile of win.tiles) tile.video.pause();
    viewer.querySelector('h4').textContent = work + ' · ' + item.id;
    viewer.querySelector('.ww-view-note').textContent = item.note;
    const [w,h] = item.resolution.split('x').map(Number);
    viewer.style.setProperty('--ww-view-width', h <= 360 ? (w * 2) + 'px' : '1600px');
    largeVideo.controlsList?.toggle('nofullscreen', h <= 360);
    largeVideo.poster = url(item.poster);
    largeVideo.src = url(item.clip);
    viewer.showModal();
    largeVideo.play().catch(() => {}); // native controls remain available
  }
  viewer.querySelector('button').addEventListener('click', closeViewer);
  viewer.addEventListener('cancel', e => { e.preventDefault(); e.stopPropagation(); closeViewer(); });
  viewer.addEventListener('close', () => { if (!viewer.open) unload(largeVideo); schedule(); });
  function tileFor(win, item) {
    const el = button('ww-tile');
    const video = element('video');
    video.poster = url(item.poster);
    video.preload = 'none'; video.muted = true; video.loop = true; video.playsInline = true;
    el.dataset.clip = item.id;
    el.append(video, element('span','ww-note',item.note));
    if (item.role?.trim()) el.append(element('span','ww-role',item.role));
    el.setAttribute('aria-label', win.name + ' · ' + item.note + ' 크게 보기');
    el.addEventListener('click', () => enlarge(win.name, item));
    const tile = {el, video, item, x:0, y:0};
    win.canvas.append(el); win.tiles.push(tile);
    return tile;
  }
  function paintOrder() {
    windows.forEach((win, i) => {
      win.el.style.zIndex = i + 1;
      win.el.classList.toggle('is-front', i === windows.length - 1);
    });
    schedule();
  }
  function raise(win) {
    const i = windows.indexOf(win);
    if (i < 0 || i === windows.length - 1) return;
    windows.splice(i, 1); windows.push(win); paintOrder();
  }
  function position(win, x, y) {
    if (mobile.matches) return;
    win.x = clamp(x, space.clientWidth - win.el.offsetWidth);
    win.y = clamp(y, space.clientHeight - win.el.offsetHeight);
    win.el.style.transform = 'translate(' + win.x + 'px,' + win.y + 'px)';
  }
  function moveTile(win, tile, x, y) {
    if (mobile.matches) return;
    const canvas = win.canvas, el = tile.el;
    tile.x = clamp(el.offsetLeft + x, canvas.clientWidth - el.offsetWidth) - el.offsetLeft;
    tile.y = clamp(el.offsetTop + y, canvas.clientHeight - el.offsetHeight) - el.offsetTop;
    el.style.transform = 'translate(' + tile.x + 'px,' + tile.y + 'px)';
  }
  function closeWindow(win, restore = true) {
    const i = windows.indexOf(win);
    if (i < 0) return;
    for (const tile of win.tiles) unload(tile.video);
    windows.splice(i, 1); win.el.remove();
    win.opener.setAttribute('aria-expanded','false');
    win.opener.removeAttribute('aria-controls');
    space.hidden = !windows.length; paintOrder();
    if (restore) win.opener.focus({preventScroll:true});
  }
  function openWindow(name, items, opener, link) {
    const existing = windows.find(win => win.name === name);
    if (existing) { raise(existing); existing.close.focus(); return; }
    const el = element('section','ww-window');
    el.id = opener.id + '-window';
    const head = element('div','ww-window-head');
    const title = element('h4','',name); title.id = el.id + '-title';
    el.setAttribute('aria-labelledby', title.id);
    const close = button('ww-close','×'); close.setAttribute('aria-label',name + ' 창 닫기');
    head.append(title, close);
    const body = element('div','ww-body');
    el.append(head, element('p','ww-path','Wbaba > ' + name), body);
    // Offset newly opened windows across the workspace; keep the full title bar reachable.
    const i = windows.length;
    const win = {name, el, close, body, opener, tiles:[], x:9+(i%3)*105, y:12+(i%5)*31};
    if (items.length) {
      win.canvas = element('div','ww-canvas'); body.append(win.canvas);
      items.forEach(item => tileFor(win,item));
    } else {
      const box = element('div','ww-pending'); box.append(element('p','','영상 준비 중'));
      if (link) {
        const a = element('a','','공식 영상 보기 ↗'); a.href = link; a.target = '_blank';
        a.rel = 'noopener noreferrer'; box.append(a);
      }
      body.append(box);
    }
    close.addEventListener('click', () => closeWindow(win));
    el.addEventListener('focusin', () => raise(win));
    el.addEventListener('pointerdown', e => beginDrag(e,win));
    opener.setAttribute('aria-expanded','true'); opener.setAttribute('aria-controls',el.id);
    space.hidden = false;
    (mobile.matches ? opener.parentElement : space).append(el);
    windows.push(win); position(win,win.x,win.y); paintOrder();
    close.focus({preventScroll:true});
    head.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
  }
  function makeFolder(name, items, link, i) {
    const entry = element('div','ww-entry');
    const opener = button('ww-folder' + (items.length ? '' : ' ww-folder--pending'));
    opener.id = 'ww-folder-' + i; opener.setAttribute('aria-expanded','false');
    const icon = element('span','ww-icon'); icon.setAttribute('aria-hidden','true');
    opener.append(icon,element('span','ww-folder-name',name),
      element('span','ww-folder-meta', items.length ? items.length + '컷' : '영상 준비 중'));
    opener.addEventListener('click', () => openWindow(name,items,opener,link));
    entry.append(opener); folders.append(entry);
  }
  async function loadFolders() {
    if (folders.childElementCount || loading) return;
    loading = true; status.hidden = true;
    try {
      const response = await fetch(url('works.json'));
      if (!response.ok) throw Error(response.status);
      const {items} = await response.json(), groups = new Map();
      for (const item of items) {
        if (!groups.has(item.work)) groups.set(item.work,[]);
        groups.get(item.work).push(item);
      }
      for (const name of pending.keys()) if (!groups.has(name)) groups.set(name,[]);
      let i=0; for (const [name, clips] of groups) makeFolder(name,clips,pending.get(name),++i);
    } catch {
      status.textContent = '작품 목록을 불러오지 못했습니다. ';
      const retry = button('','다시 시도'); retry.addEventListener('click',loadFolders,{once:true});
      status.append(retry); status.hidden = false;
    } finally { loading = false; }
  }
  function beginDrag(e,win) {
    raise(win);
    suppressClick = null;
    if (mobile.matches || !e.isPrimary || e.button !== 0 || gesture) return;
    const el = e.target.closest('.ww-window-head,.ww-tile');
    if (!el || e.target.closest('.ww-close')) return;
    const tile = win.tiles.find(t => t.el === el);
    gesture = {pointer:e.pointerId, win, el, tile, startX:e.clientX, startY:e.clientY,
      x:tile ? tile.x : win.x, y:tile ? tile.y : win.y, moved:false};
  }
  function drag(e) {
    const g = gesture;
    if (!g || g.pointer !== e.pointerId) return;
    const dx = e.clientX - g.startX, dy = e.clientY - g.startY;
    if (!g.moved && Math.hypot(dx,dy) < 5) return;
    if (!g.moved) {
      g.moved = true; g.el.setPointerCapture(e.pointerId);
      if (g.tile) {
        const list = g.win.tiles; list.splice(list.indexOf(g.tile),1); list.push(g.tile);
        list.forEach((t,i) => t.el.style.zIndex = i+1);
      }
    }
    if (g.tile) moveTile(g.win,g.tile,g.x+dx,g.y+dy);
    else position(g.win,g.x+dx,g.y+dy);
    schedule();
  }
  function endDrag(e) {
    if (!gesture || e.pointerId !== gesture.pointer) return;
    if (gesture.moved && e.type === 'pointerup') suppressClick = gesture.el;
    gesture = null;
  }
  window.addEventListener('pointermove',drag);
  window.addEventListener('pointerup',endDrag,true);
  window.addEventListener('pointercancel',endDrag,true);
  root.addEventListener('click', e => {
    if (e.detail && suppressClick?.contains(e.target)) {
      e.preventDefault(); e.stopImmediatePropagation(); suppressClick = null;
    }
  },true);

  // Clip each video to its scrollports, then subtract opaque windows and overlapping tiles.
  function intersection(a,b) {
    const left=Math.max(a.left,b.left), top=Math.max(a.top,b.top);
    const right=Math.min(a.right,b.right), bottom=Math.min(a.bottom,b.bottom);
    return left < right && top < bottom ? {left,top,right,bottom} : null;
  }
  function uncovered(rect,covers) {
    let pieces=[rect];
    for (const cover of covers) {
      const next=[];
      for (const p of pieces) {
        const cut=intersection(p,cover);
        if (!cut) { next.push(p); continue; }
        if (p.top<cut.top) next.push({...p,bottom:cut.top});
        if (p.bottom>cut.bottom) next.push({...p,top:cut.bottom});
        if (p.left<cut.left) next.push({left:p.left,right:cut.left,top:cut.top,bottom:cut.bottom});
        if (p.right>cut.right) next.push({left:cut.right,right:p.right,top:cut.top,bottom:cut.bottom});
      }
      pieces=next; if (!pieces.length) return false;
    }
    return pieces.length>0;
  }
  function syncPreviews() {
    frame=0;
    const allowed = new Set();
    let slots = 8 - Number(!reel.paused && !reel.ended);
    if (active && !viewer.open && !document.hidden && !reduced.matches) {
      const viewport = intersection(sheet.getBoundingClientRect(),{left:0,top:0,right:innerWidth,bottom:innerHeight});
      const covers = [room.querySelector('.sc-bar').getBoundingClientRect()];
      for (const win of windows.slice().reverse()) {
        const body = viewport && intersection(viewport,win.body.getBoundingClientRect());
        if (body && slots) {
          const blockers = [...covers];
          for (const tile of win.tiles.slice().reverse()) {
            const rect = intersection(body,tile.video.getBoundingClientRect());
            if (rect && slots && uncovered(rect,blockers)) { allowed.add(tile); slots--; }
            blockers.push(tile.el.getBoundingClientRect());
          }
        }
        covers.push(win.el.getBoundingClientRect());
      }
    }
    for (const win of windows) for (const tile of win.tiles) {
      if (!allowed.has(tile)) {
        if (reduced.matches) unload(tile.video);
        else if (!tile.video.paused) tile.video.pause();
      }
    }
    for (const {video,item} of allowed) {
      if (!video.hasAttribute('src')) video.src=url(item.clip);
      if (video.paused && !video.error) video.play().catch(() => {});
    }
  }
  function schedule() { if (active && !frame) frame=requestAnimationFrame(syncPreviews); }
  function resize() {
    for (const win of windows) {
      const parent = mobile.matches ? win.opener.parentElement : space;
      if (win.el.parentElement !== parent) parent.append(win.el);
      position(win,win.x,win.y);
      for (const tile of win.tiles) moveTile(win,tile,tile.x,tile.y);
    }
    if (mobile.matches) gesture=null;
    schedule();
  }
  function syncRoom() {
    const shown=room.open && room.dataset.film==='reel';
    root.hidden=!shown;
    const run=shown && room.classList.contains('is-in');
    if (run===active) return;
    active=run;
    if (active) { loadFolders(); schedule(); return; }
    gesture=null; suppressClick=null; closeViewer();
    for (const win of windows.slice()) closeWindow(win,false);
    cancelAnimationFrame(frame); frame=0;
  }
  new MutationObserver(syncRoom).observe(room,{attributes:true,attributeFilter:['class','open','data-film']});
  room.addEventListener('cancel',e => {
    if (e.target!==room || !active || !windows.length) return;
    e.preventDefault(); e.stopImmediatePropagation(); closeWindow(windows[windows.length-1]);
  },true);
  viewer.addEventListener('click', e => { if (e.target===viewer && !intersection(viewer.getBoundingClientRect(),
    {left:e.clientX,top:e.clientY,right:e.clientX+1,bottom:e.clientY+1})) closeViewer(); });
  document.addEventListener('scroll',schedule,{capture:true,passive:true});
  document.addEventListener('visibilitychange', () => { if (document.hidden) syncPreviews(); else schedule(); });
  for (const event of ['play','pause','ended']) reel.addEventListener(event,schedule);
  reduced.addEventListener('change',schedule); mobile.addEventListener('change',resize);
  new ResizeObserver(resize).observe(root);
  syncRoom();
})();
