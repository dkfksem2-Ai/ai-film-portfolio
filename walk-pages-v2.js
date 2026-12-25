/* Shared dialog, media helpers and unchanged sections come from walk-pages-v1.js. */
const noticePoster = 'assets/walk-v2/film_0.3s_ai_notice.jpg';
const hallImage = 'assets/team/hall-r1-east.webp';
const hallDepth = 'assets/team/hall-r1-east-depth.png';
const portfolioHome = 'https://ai-film-portfolio-psi.vercel.app/index.html#team-film-card';

function chapterTime(seconds) {
  const n = Math.max(0, Math.round(seconds));
  return Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0');
}

function cameraFigure(m) {
  const label = (m.displayLabel || m.label || '').replace(/\s*\(영상 배경 레퍼런스\)$/, '');
  return fig({img: m.img, caption: label});
}

function informationV2() {
  return title(D.title.join(' ').trim()) + para(D.subtitle) + para(D.label) +
    para('An unofficial Meta Quest 3 · 3S concept film') +
    para(D.logline) + para(D.notice) +
    para('본 페이지의 영상과 이미지는 생성형 AI를 활용해 제작된 가상의 콘텐츠입니다. 등장 인물 및 장면은 실제가 아닙니다.') +
    fig(D.overviewBg) + pairs(D.overview.facts) + pairs(D.overview.synopsis) +
    para(D.overview.intent.line) + list(D.overview.intent.goals) +
    title('헤드셋 너머 현실') +
    para('헤드셋 안에서는 공포의 해바라기 놀이학교, 벗으면 밝은 MR 체험관입니다.') +
    grid(D.cams.map(c => section('CAM ' + c.id + ' · ' + c.name,
      cameraFigure(c.dark) + cameraFigure(c.lit)))) +
    para((coarse.matches ? D.hintTouch : D.hint).join(' / '));
}

function filmV2() {
  return para('The Film') +
    para(chapterTime(D.video.duration) + ' · 1920×1080 · 최종 제출본') +
    `<video controls playsinline preload="none" poster="${noticePoster}" src="${esc(D.video.mp4)}"></video>` +
    '<div class="chapters">' + D.video.chapters.map(([seconds, name]) =>
      `<button data-seek="${seconds}">${chapterTime(seconds)} ${esc(name)}</button>`
    ).join('') + '</div>' + para(D.overview.intent.goals[0]) +
    pairs(D.overview.facts) + fig(D.filmBg);
}

function sheetCard(person, face, sheet) {
  const label = person.name + ' 캐릭터 시트';
  return `<button class="sheet-card" aria-label="${esc(label)}" aria-pressed="false">
    <img loading="lazy" class="portrait" src="${esc(face.img)}.webp" alt="${esc(person.name)}">
    <img loading="lazy" class="sheet" src="${esc(sheet.img)}.webp" alt="${esc(label)}">
  </button>`;
}

function castV2() {
  const v = D.cast.villain;
  const hint = matchMedia('(hover:hover) and (pointer:fine)').matches
    ? '카드에 마우스를 올리면 캐릭터 시트가 보입니다' : '카드를 누르면 캐릭터 시트가 보입니다';
  return para('Characters') + para(D.cast.text) + para(hint) +
    D.cast.people.map(p => section(p.name,
      para(p.tag + ' · ' + p.meta.join(' · ')) + sheetCard(p, p.face, p.body) +
      para(p.persona) + para(p.story) + para(p.quote) + fig(p.bg))).join('') +
    section(v.name, para(v.tag + ' · ' + v.meta.join(' · ')) +
      sheetCard(v, v.head, v.sheet) + fig(v.glove) +
      para(v.concept) + para(v.story) + para(v.credit) + fig(v.bg)) +
    section(D.cast.boards.title, para(D.cast.boards.text) + grid(D.cast.boards.items.map(fig)));
}

function wallCatalogue() {
  const frames = [];
  function add(media, x, y, z, width, height, yaw, heading = '', caption = '', note = '') {
    frames.push({src: media.img + '.webp', thumb: media.img + '-800.webp',
      x, y, z, width, height, yaw, heading, caption, note});
  }

  const boards = D.cast.boards;
  boards.items.forEach((m, i) => {
    add(m, 14.92, i < 5 ? 3.55 : 2.60, [-3.10, -1.55, 0, 1.55, 3.10][i % 5],
      1.40, .79, -Math.PI / 2, boards.title, m.caption, i >= 5 ? boards.text : '');
  });

  const plan = D.process[2];
  [plan.main, ...plan.side].forEach((m, i) =>
    add(m, 14.92, 1.45, [-1.45, 0, 1.45][i], 1.20, [.83, .68, .68][i],
      -Math.PI / 2, plan.title, m.caption));

  const v = D.cast.villain;
  [v.sheet, v.head, v.glove].forEach((m, i) =>
    add(m, [13.6, 12.1, 10.6][i], 3.55, 3.95, [1.45, 1, 1.40][i],
      [1.09, 1, .78][i], Math.PI, v.name, v.credit));

  D.cast.people.forEach((p, i) =>
    add(p.body, [9.1, 7.9][i], 3.4, 3.95, [.70, 1.36][i], 1.75, Math.PI, '', p.name));

  ['plan-lobby-horror', 'plan-lobby-mr', 'plan-sb-sc010', 'plan-sb-sc011'].forEach((name, i) =>
    add({img: 'assets/team/' + name}, [12.6, 14.0][i % 2], i < 2 ? 2.9 : 2.05,
      -3.95, 1.30, .73, 0));

  add({img: D.process[3].holoClip.still}, 14.92, .75, 2.6, 1, .56,
    -Math.PI / 2, '', D.process[3].title);
  return frames;
}

const wallFrames = wallCatalogue();

function galleryIndex() {
  return '<div class="wall-index">' + wallFrames.map((f, i) =>
    `<button data-frame="${i}" aria-label="${esc(f.caption || f.heading || String(i + 1))}">
       <img loading="lazy" src="${esc(f.thumb)}" alt="">
     </button>`).join('') + '</div>';
}

function openFrame(i) {
  const f = wallFrames[i];
  if (!f) return;
  if (!panel.open) showPanel('R', 0);
  clearPage();
  for (const tab of $('tabs').children) tab.setAttribute('aria-pressed', 'false');
  $('heading').textContent = f.heading || '제작 과정';
  body.innerHTML = `<figure class="wall-large"><img src="${esc(f.src)}" alt="${esc(f.caption)}">` +
    (f.caption ? `<figcaption>${esc(f.caption)}</figcaption>` : '') +
    '</figure>' + para(f.note);
  body.scrollTop = 0;
}

body.addEventListener('click', e => {
  const sheet = e.target.closest('.sheet-card');
  if (sheet) sheet.setAttribute('aria-pressed', String(sheet.getAttribute('aria-pressed') !== 'true'));
  const frame = e.target.closest('[data-frame]');
  if (frame) openFrame(Number(frame.dataset.frame));
});

const cookie = D.mine.find(m => m.mp4 === 'assets/team/cookie.mp4');
pages.info = [
  ['작품 정보', informationV2],
  [D.lift.title, () => para('The Twist — game over, headset off, the same room turns real') +
    para('Headset off · mixed reality') + lift()]
];
pages.L = [['본편', filmV2]];
pages.R = [
  ['제작 과정', galleryIndex],
  ...D.process.map(s => [s.title, () =>
    (s.kind === 'exp' ? para('Try it — shine the light, click to reveal the real room') : '') +
    (s.kind === 'endcard' ? para('Product last, the copy as a hologram') : '') + processPage(s)]),
  [D.sets.label, sets]
];
pages.E = [
  ['Role Position', () => para('MY PART — LEAD DIRECTOR · ENDING · PRODUCT · COOKIE') + mine()],
  [D.cast.title, castV2],
  ['왜 Quest 3·3S', () => para('Why Meta Quest 3 & 3S') + why() +
    '<p><a href="assets/walk-v2/jeong-jaehwan-team-quest-plan.pdf" target="_blank" rel="noopener">↗ 팀 기획서 PDF · 23쪽</a></p>' +
    para('근거: 팀 기획안 수정반영(11/27) · 노션 페르소나 · 반납 안내 데스크 작업 기록(11/25)')],
  ['팀원', () => title('소환송') +
    para("D조 우정망가 · 세 사람 이름에서 한 글자씩 — 박소망의 '소', 정재환의 '환', 정가송의 '송'") +
    credits() + para('수업 과제 · 팀 프로젝트') +
    `<p><a href="${portfolioHome}">← 포트폴리오로 돌아가기</a></p>`],
  ['반전 영상', () => clip(cookie) + para(cookie.label)]
];

/* The original POV is now an information tab. The process comparison keeps its switch. */
const attachOriginalReality = attachReality;
attachReality = () => attachOriginalReality(!$('swap'));
