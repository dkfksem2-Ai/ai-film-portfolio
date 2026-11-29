/* 팀 프로젝트 페이지(team.html)에 들어갈 내용.
   이 파일만 고치면 됩니다. 비워 둔 칸('')이나 빈 목록([])은 화면에서 빠집니다.
   v7(11/28 23:20 지시): 공포 서체(Black And White Picture) + 유치원 간판 서체(개구) + 본문 프리텐다드.
   v8(11/29 03:28 지시): 헤드셋을 벗은 뒤(1인칭부터)는 홀로그램 화면 — 홀로그램 레퍼런스.mp4처럼 파란 복셀 가장자리로 가상 세계가 부서지며 현실이 드러난다. 팀원 소개는 그대로.
   근거: 팀 기획안 수정반영(11/27) PPT, 노션 페르소나(P01)·캐릭터 리디자인·공포 VR 공간/현실 체험실 기준 이미지,
   C07 반납 안내 데스크 작업 기록(11/25), 최종본 D조_소환송_제출용v3.mp4(장면 시각·스틸·클립). */
window.TEAM = {
  // ---------- 첫 화면 ----------
  title: ['마지막', '놀이시간'],
  subtitle: '해바라기 유치원',
  label: '팀 프로젝트 Ai 컨텐츠제작 광고영상',
  logline: '헤드셋을 벗기 전까지는, 진짜 공포였다.',
  loglineHot: '진짜 공포였다.',          // 이 부분만 빨갛게 떨린다
  hint: ['마우스 · 손전등', '누르고 있기 · 헤드셋 너머 현실', '1–4 · 카메라'],
  hintTouch: ['손전등이 저절로 움직입니다', '길게 누르기 · 헤드셋 너머 현실'],

  // 감시 카메라 4대: dark = 게임 속 공간(고정 배경 세트 11/16 · 확정 로비), lit = 렌즈 안에 보이는 현실 체험관(MR 체험관 배경 11/17 · 로비 매치컷 레퍼런스)
  cams: [
    { id: '01', name: '볼풀장',
      dark: { img: 'assets/team/cam-ballpit', depth: 'assets/team/cam-ballpit-depth.png', w: 2400, label: '게임 속 · 볼풀장' },
      lit: { img: 'assets/team/hall-r1', depth: 'assets/team/hall-r1-depth.png', w: 2048, label: '현실 · R1 홀 (영상 배경 레퍼런스)' } },
    { id: '02', name: '미끄럼틀 통로',
      dark: { img: 'assets/team/cam-slide', depth: 'assets/team/cam-slide-depth.png', w: 2400, label: '게임 속 · 미끄럼틀 통로' },
      lit: { img: 'assets/team/hall-r1-east', depth: 'assets/team/hall-r1-east-depth.png', w: 1920, label: '현실 · R1 홀 흰 미끄럼틀 쪽 (영상 배경 레퍼런스)' } },
    { id: '03', name: '정글짐 통로',
      dark: { img: 'assets/team/cam-jungle', depth: 'assets/team/cam-jungle-depth.png', w: 2400, label: '게임 속 · 정글짐 통로' },
      lit: { img: 'assets/team/hall-r2', depth: 'assets/team/hall-r2-depth.png', w: 1671, label: '현실 · R2 반납 안내 데스크 (영상 배경 레퍼런스)' } },
    { id: '04', name: '로비',
      dark: { img: 'assets/team/lobby-horror', depth: 'assets/team/lobby-horror-depth.png', w: 1920, label: '게임 속 · 확정 로비' },
      lit: { img: 'assets/team/lobby-real', depth: 'assets/team/lobby-real-depth.png', w: 1920, label: '현실 · 같은 자리의 체험장' } }
  ],

  // ---------- 개요 (탭) ----------
  overviewBg: { img: 'assets/team/frame-entrance', w: 1920, label: '0:02 · 입구' },
  overview: {
    facts: [
      ['작품', '마지막 놀이시간'],
      ['종류', 'Meta Quest 3·3S 비공식 콘셉트 광고 · 공포 반전'],
      ['길이', '1분 34초'],
      ['타깃', '주말 체험을 찾는 24세 친구 — 구매 전에 친구와 직접 써 보고 싶은 사람들'],
      ['제작', '2026년 11월 · TEAM 소환송 3명'],
      ['도구', 'Higgsfield · Seedance · ComfyUI → Premiere Pro → After Effects'],
      ['내 역할', '기획 스케줄 · 스토리보드 · 총괄 감독 · 제품 & 엔딩 & 쿠키 기획']
    ],
    synopsis: [
      ['공포', '해바라기 트랩을 밟자 정문이 닫히고 철창이 내려온다. 출구를 찾던 두 사람은 양쪽 통로로 갈라진다.'],
      ['반전', '다시 만난 순간 그림자가 손 모양으로 덮치고 GAME OVER. 헤드셋을 올리면 같은 자리의 밝은 MR 체험관이다.'],
      ['제품', '게임 공간이 현실 위에 겹치고, 반납한 헤드셋이 그대로 Quest 3·3S 제품 컷이 된다.'],
      ['쿠키', '출구로 나란히 걷던 두 사람 앞을 행인이 지나가면, 도윤만 남는다.']
    ],
    intent: {
      line: '헤드셋을 벗기 전까지는, 진짜 공포였다.',
      goals: [
        '반전 한 번으로 Quest 3·3S의 몰입감을 체감시킨다.',
        '현실 공간이 게임 무대가 되는 혼합현실을 설명 없이 보여 준다.',
        '“우리도 해볼까?” — 친구에게 공유하고 체험 장소를 탐색하게 한다.'
      ]
    }
  },

  // ---------- 본편 ----------
  filmBg: { img: 'assets/team/cam-jungle', w: 2400 },
  video: {
    approved: true,
    youtube: '',
    mp4: 'assets/team/bisanggu-final-1080p.mp4',   // 최종본 웹용(1920×1080, 1분 34초)
    poster: 'assets/team/poster.webp',
    duration: 94.2,
    chapters: [[0, '해바라기 유치원'], [66, 'GAME OVER'], [68, '헤드셋을 올리면'], [70, '어깨 위의 손'], [76, '혼합현실'], [80, '반납'], [86, '제품'], [91.6, '쿠키']]
  },

  // ---------- 반전 ----------
  divider: { img: 'assets/team/reveal-1-gameover', w: 1920 },
  lift: {
    no: '01', time: '1:05 – 1:08', title: '렌즈 속 GAME OVER',
    text: 'TV 노이즈가 화면을 찢고 GAME OVER. 실패 화면이 렌즈에 남은 채 헤드셋이 끝까지 올라간다.',
    note: 'TV 노이즈 전환은 지크Cut에서 직접 편집 · 웹용 선명도 보정',
    mp4: 'assets/team/gameover-lift.mp4', poster: 'assets/team/gameover-lift-first',
    pov: { title: '헤드셋을 벗으면', text: '게임 속 공간이 파란 조각으로 부서지고, 같은 자리의 밝은 MR 체험관이 드러납니다. 마우스를 움직여 고개를 돌려 보세요.', textTouch: '게임 속 공간이 파란 조각으로 부서지고, 같은 자리의 밝은 MR 체험관이 드러납니다. 고개가 좌우로 천천히 돌아갑니다.',
           img: 'assets/team/hall-r1', depth: 'assets/team/hall-r1-depth.png', label: 'MR 체험관 R1 홀 · 배경 레퍼런스',
           virtual: { img: 'assets/team/lobby-horror', depth: 'assets/team/lobby-horror-depth.png' } }
  },

  // ---------- 내 담당 ----------
  mineIntro: {
    bg: { img: 'assets/team/ending-hand-first', w: 1920 }, span: '1:05 – 1:34',
    text: '팀 프로젝트에서 총괄 감독을 맡았고, 최종본의 대부분을 다시 작업했습니다. 강사 피드백을 반영해 게임 파트의 입장·분리·재회 흐름을 재구성하고, 지크Cut으로 오프닝을 직접 편집했습니다. 아래는 그중 엔딩 연출과 편집을 보여주는 대표 사례입니다.'
  },
  mine: [
    {
      kind: 'clip', title: '엔딩 연출', tag: '1:07 – 1:10',
      mp4: 'assets/team/ending-hand.mp4', poster: 'assets/team/ending-hand-first', end: 'assets/team/ending-hand-last',
      label: '어깨에 손이 얹히고, 도윤이 돌아보기 직전에서 멈춤',
      points: [
        'GAME OVER → 렌즈 → 밝은 MR 체험관으로 이어지는 반전',
        '현실에서 한 번 더 놀라는 ‘어깨 위의 손’',
        '혼합현실 → 반납 → 제품 매크로 → 투샷과 엔딩 카피',
        '쿠키: 출구로 걸어 나가는 건 도윤 혼자'
      ]
    },
    {
      kind: 'credits', title: '엔딩 편집', tag: '1:05 – 1:34',
      mp4: 'assets/team/cookie.mp4', poster: 'assets/team/cookie-first', end: 'assets/team/cookie-last',
      bg: { img: 'assets/team/frame-cookie', w: 1920 },
      label: '1:31 · 쿠키 — 나란히 걷던 두 사람 앞을 행인이 지나가면, 도윤만 남는다',
      points: [
        '피드백(요지: “2분이 안 되는 영상이 3분 이상 본 것처럼 느껴진다”) 뒤 엔딩을 대사 중심 7컷에서 ‘놀람 한 번 → 제품 투샷과 카피 → 쿠키’로 다시 편집',
        '엔딩 카피 ‘화면 속으로 한 걸음’을 홀로그램 타이포로 만들어 합성',
        '쿠키 반전: 서아는 처음부터 현실에 없었다'
      ]
    }
  ],

  // ---------- 제작 과정 ----------
  processBg: { img: 'assets/team/cam-slide', w: 2400 },
  sets: {
    label: '배경 · 게임 속 ↔ 현실', title: '같은 자리, 다른 세계',
    text: '게임 속 놀이 시설마다 현실 체험관의 흰 대역 소품을 하나씩 맞췄습니다. 헤드셋을 벗으면 볼풀은 흰 볼풀로, 미끄럼틀은 흰 미끄럼틀로, 정글짐은 흰 프레임으로 남습니다.',
    keys: ['흰 대역 소품', '같은 자리'],
    bg: { img: 'assets/team/lobby-horror', w: 1920 },
    pairs: [
      { game: { img: 'assets/team/cam-ballpit', w: 2400, caption: '게임 속 · 볼풀장' }, real: { img: 'assets/team/mr-ballpit', w: 1672, caption: '현실 · 흰 볼풀' } },
      { game: { img: 'assets/team/cam-slide', w: 2400, caption: '게임 속 · 미끄럼틀 통로' }, real: { img: 'assets/team/mr-slide', w: 1672, caption: '현실 · 흰 미끄럼틀' } },
      { game: { img: 'assets/team/cam-jungle', w: 2400, caption: '게임 속 · 정글짐 통로' }, real: { img: 'assets/team/mr-frames', w: 1672, caption: '현실 · 흰 프레임 · 구멍벽' } }
    ],
    source: '고정 배경 세트 11/16 · MR 체험관 배경 11/17'
  },

  // 등장인물: 스크롤하면 오른쪽으로 넘어간다
  // 이름·나이·성격: 노션 페르소나 P01(11/16 확정), 기획안 11/27. 키: 11/19 확정. 기기: 최종 영상(도윤 Quest 3 · 서아 Quest 3S). 대사: 11/26 합의안.
  cast: {
    title: '등장인물',
    text: '팀 기획용 가상 페르소나. 주말 체험을 찾는 24세 친구 두 사람과, 두 사람을 쫓는 해바라기.',
    people: [
      { no: '01', name: '한도윤', tag: '피험자 01', meta: ['남 · 24세', '180cm', 'Quest 3'],
        persona: '서아의 제안을 받으면 같은 시간대에 체험할 수 있는지, 대여비와 이용 시간부터 확인한다. Quest 3와 3S는 직접 착용해 보고 싶어 한다.',
        story: '출구를 찾다 해바라기 트랩을 두 번 밟고, 노란 구멍을 지나 볼풀로 떨어진다. 헤드셋을 벗은 뒤 어깨에 손이 얹힌다.',
        quote: '야, 진짜 간 떨어질 뻔했잖아.',
        face: { img: 'assets/team/dy-face', w: 618, h: 652 }, body: { img: 'assets/team/dy-full', w: 574, h: 1437 },
        bg: { img: 'assets/team/cam-ballpit', w: 2400 } },
      { no: '02', name: '윤서아', tag: '피험자 02', meta: ['여 · 24세', '163cm', 'Quest 3S'],
        persona: '새로운 주말 체험을 발견하면 도윤에게 먼저 보낸다. 헤드셋 체험이었다는 걸 알게 되는 순간 “우리도 해볼까?”라고 생각한다.',
        story: '불이 꺼질 때마다 CCTV 복도를 혼자 걷고, 해바라기가 바로 뒤까지 다가온다. 쿠키에서 드러난다 — 서아는 처음부터 현실에 없었다.',
        quote: '진짜… 갖고 싶다.',
        face: { img: 'assets/team/sa-face', w: 921, h: 1146 }, body: { img: 'assets/team/duo-sheet', w: 1105, h: 1424 },
        bg: { img: 'assets/team/cam-jungle', w: 2400 } }
    ],
    villain: { no: '03', name: '해바라기', tag: '공포 캐릭터', meta: ['유치원 마스코트', '빌런'],
      concept: '캐릭터 컨셉: 파피 플레이타임에 나오는 빌런들을 참고해, 유치원 마스코트였던 해바라기를 공포 캐릭터로 설계했습니다.',
      story: '바닥의 해바라기 트랩, 불이 켜질 때마다 가까워지는 실루엣, 손 모양으로 변해 덮치는 그림자.',
      credit: '캐릭터 시트 · 박소망',
      sheet: { img: 'assets/team/vil-sheet', w: 1448, h: 1086 }, head: { img: 'assets/team/vil-head', w: 1920, h: 1920 }, glove: { img: 'assets/team/vil-glove', w: 1920, h: 1072 },
      bg: { img: 'assets/team/lobby-horror', w: 1920 } },
    boards: {
      title: '콘티 디자인', text: '노션 기획 페이지의 팀 기획안 콘티(11/17) SC001–SC010.',
      items: ['001', '002', '003', '004', '005', '006', '007', '008', '009', '010'].map(n => ({ img: 'assets/team/board-sc' + n, w: 1672, h: 941, caption: 'SC' + n }))
    }
  },

  process: [
    {
      kind: 'strip', label: '최종 장면 · 1:17–1:19',
      title: '걷는 동안 두 공간이 겹친다',
      text: '도윤이 걷는 동안 게임 속 놀이 공간이 현실 체험관 위에 겹쳐 보입니다. 기능을 설명하지 않고 혼합현실을 체감하게 하는 장면입니다.',
      keys: ['겹쳐', '체감'],
      items: [
        { img: 'assets/team/mr-walk-2', w: 1920, caption: '1:17 · 게임 속 놀이 공간' },
        { img: 'assets/team/mr-walk-1', w: 1920, caption: '1:18 · 다른 놀이 공간으로' },
        { img: 'assets/team/mr-walk-3', w: 1920, caption: '1:19 · 체험관 위에 놀이 공간이 겹친다' }
      ]
    },
    {
      kind: 'exp', label: '체험 · 가상 ↔ 현실',
      title: '직접 비춰 보기',
      text: '마우스로 손전등을 비추고, 클릭하면 그 자리에서 가상 세계가 파란 조각으로 부서지며 현실 체험관이 드러납니다. 다시 클릭하면 게임 속으로 돌아갑니다.',
      textTouch: '손전등이 저절로 비추고, 화면을 누르면 그 자리에서 가상 세계가 파란 조각으로 부서지며 현실 체험관이 드러납니다. 다시 누르면 게임 속으로 돌아갑니다.',
      hint: ['마우스 · 손전등', '클릭 · 현실 ↔ 가상'], hintTouch: ['손전등이 저절로 움직입니다', '누르기 · 현실 ↔ 가상'],
      maps: [
        { id: '01', name: '로비',
          game: { img: 'assets/team/lobby-horror', depth: 'assets/team/lobby-horror-depth.png', w: 1920, label: '가상 · 해바라기 유치원 로비' },
          real: { img: 'assets/team/lobby-real', depth: 'assets/team/lobby-real-depth.png', w: 1920, label: '현실 · 같은 자리의 체험장' },
          pairs: [['녹슨 회전판', '흰 회전판'], ['주황 튜브 미끄럼틀', '흰 미끄럼틀'], ['2층 철제 통로 · 계단', '같은 자리의 회색 통로 · 계단'], ['오락기 · 인형', '회색 대역 소품']] },
        { id: '02', name: '볼풀장',
          game: { img: 'assets/team/cam-ballpit', depth: 'assets/team/cam-ballpit-depth.png', w: 2400, label: '가상 · 볼풀장' },
          real: { img: 'assets/team/mr-ballpit', depth: 'assets/team/mr-ballpit-depth.png', w: 1672, label: '현실 · MR 체험관' },
          pairs: [['색색 볼풀', '흰 볼풀'], ['노란 미끄럼틀', '흰 미끄럼틀'], ['정글짐', '흰 프레임'], ['색 타일 바닥', '나무 바닥']] },
        { id: '03', name: '정글짐 통로',
          game: { img: 'assets/team/cam-jungle', depth: 'assets/team/cam-jungle-depth.png', w: 2400, label: '가상 · 정글짐 통로' },
          real: { img: 'assets/team/mr-frames', depth: 'assets/team/mr-frames-depth.png', w: 1672, label: '현실 · MR 체험관' },
          pairs: [['그물 정글짐', '흰 프레임'], ['구멍 뚫린 패드', '흰 구멍벽'], ['좁은 통로', '트인 홀'], ['볼풀', '흰 볼풀']] }
      ]
    },
    {
      kind: 'plan', label: '팀 기획안 · MR 체험관',
      title: '컷이 바뀌어도 같은 공간',
      text: '24×24m 메인 홀, 천장 9m, 구름 하늘색 기둥 8개. 정문과 좌우 복도 날개로 이어지는 입구 4개가 첫 장면에서 둘이 양쪽으로 흩어지는 동선이 됩니다.',
      keys: ['24×24m', '입구 4개'],
      bg: { img: 'assets/team/mr-studio-hero', w: 1920, h: 1071 },
      main: { img: 'assets/team/mr-topview', w: 1920, h: 1320, caption: 'MR 체험관 평면 · 팀 기획안' },
      side: [
        { img: 'assets/team/hall-r1', w: 2048, h: 1152, caption: 'R1 홀 · 배경 레퍼런스' },
        { img: 'assets/team/real-hall', w: 2400, h: 1350, caption: '현실 홀 · 고정 배경 세트' }
      ]
    },
    {
      kind: 'endcard', label: '최종 장면 · 1:23–1:29',
      title: '제품은 마지막에, 카피는 홀로그램으로',
      text: '인물 컷에서는 헤드셋을 간접적으로만 보이고, 제품 정면은 마지막에 공개했습니다. 엔딩 카피 ‘화면 속으로 한 걸음’은 직접 만든 홀로그램 타이포 소스를 그대로 얹었습니다.',
      keys: ['마지막', '홀로그램'],
      main: { img: 'assets/team/endcard-clean', w: 1920, caption: '1:27 · 엔딩 카드 배경' },
      holoClip: { webm: 'assets/team/copy-holo.webm', still: 'assets/team/copy-holo-hold', hold: 2.5 },
      side: [
        { img: 'assets/team/product-3s', w: 1920, caption: '1:23 · Quest 3S' },
        { img: 'assets/team/product-3', w: 1920, caption: '1:25 · Quest 3' }
      ]
    }
  ],

  // ---------- 왜 Meta Quest 3 & 3S로 제작하였는가? ----------
  // 근거: 기획안 수정반영 11/27(2·3·4·13·14쪽), 노션 페르소나 P01, C07 반납 안내 데스크 기록(11/25: 거치대는 Meta 공식 스토어 판매 제품, 로고 제거)
  why: {
    title: '왜 Meta Quest 3 & 3S로 제작하였는가?',
    lead: '공포가 진짜 같았다면, 그게 곧 Quest 3·3S의 성능이다.',
    bg: { img: 'assets/team/hall-r2', w: 1671, h: 941, label: '반납 안내 데스크 · R2 홀 배경 레퍼런스' },
    items: [
      { no: '01', title: '친구 둘, 헤드셋 둘',
        text: '타깃은 구매 전에 친구와 직접 써 보고 싶은 24세 친구입니다. 도윤은 Quest 3, 서아는 Quest 3S를 쓰고, 마지막 투샷에서 두 모델을 나란히 보여 줍니다.',
        imgs: [{ img: 'assets/team/endcard-clean', w: 1920, caption: '1:27 · 왼쪽 Quest 3 · 오른쪽 Quest 3S' }] },
      { no: '02', title: '몰입',
        text: '공포가 끝난 뒤에야 가상이었다는 걸 알게 됩니다. 보는 사람도 같이 속습니다.',
        imgs: [{ img: 'assets/team/reveal-2-lens', w: 1920, caption: '1:07 · 렌즈 속 GAME OVER' }] },
      { no: '03', title: '혼합현실',
        text: '게임 속 놀이 공간이 현실의 MR 체험관 위에 겹쳐 보입니다. 기능을 설명하지 않고 체감시킵니다.',
        imgs: [{ img: 'assets/team/mr-walk-3', w: 1920, caption: '1:19 · 체험관 위에 겹친 놀이 공간' }] },
      { no: '04', title: '외형으로 구분',
        text: 'Quest 3는 세로 알약형 모듈 3개, 3S는 삼각형 센서 배열. 인물 컷에서는 간접적으로만 보이고, 제품 정면은 마지막에 공개합니다.',
        imgs: [{ img: 'assets/team/product-3', w: 1920, caption: 'Quest 3' }, { img: 'assets/team/product-3s', w: 1920, caption: 'Quest 3S' }] },
      { no: '05', title: '컨트롤러와 거치대',
        text: '체험을 마친 도윤이 Quest 3S와 Touch Plus 컨트롤러를 반납 안내 데스크에 내려놓고, 거치대에 놓인 헤드셋이 그대로 제품 컷이 됩니다. 거치대는 Meta 공식 스토어에서 판매 중인 제품을 레퍼런스로 삼아 로고를 지우고 안내 데스크 위에 놓았습니다.',
        imgs: [{ img: 'assets/team/desk-return', w: 1920, caption: '1:21 · 반납' }, { img: 'assets/team/desk-dock', w: 1920, caption: '1:22 · 컨트롤러 거치' }, { img: 'assets/team/desk-glow', w: 1920, caption: '1:23 · 헤드셋 거치' }] }
    ]
  },

  // ---------- 팀 프로젝트 팀원들 ----------
  credits: [
    { name: '정재환', roles: ['기획 스케줄', '스토리보드', '총괄 감독', '제품 & 엔딩 & 쿠키 기획'], me: true },
    { name: '박소망', roles: ['공포 컨셉 캐릭터 아티스트', '소품 및 디테일', '스토리보드', '배경음 & 효과음'] },
    { name: '정가송', roles: ['공포 컨셉 배경디자인 아티스트', '총 편집자', '기획서', '스토리보드'] }
  ],
  creditsBg: { img: 'assets/team/real-hall', w: 2400, h: 1350 },

  notice: '비공식 콘셉트 광고 · 독립 제작 · AI 생성 이미지·영상 포함 · Meta와 제휴 없음'
};
