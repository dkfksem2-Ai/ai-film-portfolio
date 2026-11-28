/* 팀 프로젝트 페이지(team.html)에 들어갈 내용.
   이 파일만 고치면 됩니다. 비워 둔 칸('')이나 빈 목록([])은 화면에서 빠집니다.
   디자인: ops/META-8_design_system_v1.md v1.1 + 11/28 지시(전체 화면 이미지 배열, 시차·손전등, 스케일·접힘 전환, Quest 홀로그램, 검은 잉크·입자).
   근거: 팀 기획안(로비 원안·확정 로비·현실 매치·MR 체험관 설계·빌런·콘티), 엔딩 파트 발표 자료(11/27), 팀 역할 정리, 최종본 D조_소환송_제출용v3.mp4(장면 시각·스틸). */
window.TEAM = {
  // ---------- 기본 정보 ----------
  title: '마지막 놀이시간',
  subtitle: '해바라기 놀이학교',
  label: 'D조 우정망가 · TEAM 소환송 · 팀 프로젝트',
  logline: '헤드셋을 벗기 전까지, 공포는 진짜였다.',
  summary: '폐쇄된 해바라기 놀이학교에서 비상구를 찾는 공포 게임이 GAME OVER로 끝나면, 그곳은 밝은 MR 체험관이다. 기능을 설명하는 대신, 진짜처럼 느낀 공포로 Meta Quest 3·3S의 몰입감을 보여 주는 광고입니다.',
  hint: ['손전등 · 마우스', '렌즈 · 누르고 있기'],
  hintTouch: ['손전등이 저절로 움직입니다', '렌즈 · 길게 누르기'],
  facts: [
    ['무엇', 'Meta Quest 3·3S 비공식 콘셉트 광고'],
    ['길이', '1분 34초'],
    ['제작', '2026년 11월 · 팀 3명'],
    ['내 역할', '엔딩 연출 · 엔딩 편집·사운드 보완']
  ],

  // ---------- 첫 화면 (전체 화면 · 마우스 시차 · 손전등 · 누르면 렌즈) ----------
  // 팀 기획안의 확정 로비(공포)와 같은 카메라·화각의 현실 체험장(매치컷 레퍼런스). 2K가 오면 같은 이름으로 교체.
  lens: {
    dark: { img: 'assets/team/lobby-horror', depth: 'assets/team/lobby-horror-depth.png', w: 1920, label: '게임 속 · 해바라기 놀이학교 로비' },
    lit: { img: 'assets/team/lobby-real', depth: 'assets/team/lobby-real-depth.png', w: 1920, label: '현실 · 같은 자리의 체험장' }
  },

  // ---------- 소개 화면 배경 ----------
  storyBg: { img: 'assets/team/frame-entrance', w: 1920, label: '0:02 · 해바라기 놀이학교 입구' },

  // ---------- 최종 광고 ----------
  // AI 고지와 최신 엔딩 카피가 들어간 최종본이고, 웹 공개가 확인됐을 때만 approved를 true로 두세요.
  video: {
    approved: true,
    youtube: '',
    mp4: 'assets/team/bisanggu-final-1080p.mp4',   // 최종본 웹용(1920×1080, 1분 34초, 약 22MB)
    poster: 'assets/team/poster.webp',
    duration: 94.2,
    ending: [65, 94.2],
    chapters: [[66, 'GAME OVER'], [68, '헤드셋을 올리면'], [70, '어깨 위의 손'], [76, '혼합현실'], [83, '제품'], [88, '엔딩 카드'], [92, '쿠키']]
  },

  // ---------- 엔딩 반전 ----------
  // clip: 최종본 1:05.6–1:07.6(지크 컷에서 편집한 TV 노이즈 → GAME OVER → 렌즈 속 GAME OVER)을 선명도 보정해 이어서 재생.
  reveal: {
    eyebrow: '엔딩 반전 · 1:05–1:08',
    clip: {
      mp4: 'assets/team/gameover-lens.mp4', poster: 'assets/team/gameover-poster',
      note: '최종본 1:05–1:07 · TV 노이즈 전환은 지크 컷에서 직접 편집 · 웹용 선명도 보정',
      marks: [
        { t: 0, time: '1:05', label: 'GAME OVER', text: 'TV 노이즈가 화면을 찢고, 공포 체험이 GAME OVER로 끝난다.', alarm: true },
        { t: 1.2, time: '1:07', label: '렌즈 속 GAME OVER', text: '실패 화면이 아직 헤드셋 렌즈 안에 남아 있다.' }
      ]
    },
    steps: [
      { img: 'assets/team/reveal-3-mr', w: 1920, time: '1:08', label: '밝은 MR 체험관', text: '헤드셋을 올리면 같은 자리가 밝은 체험관이다.', light: true, holo: '같은 자리, 다른 세계' }
    ]
  },

  // ---------- 내 담당 (화면마다 큰 이미지 한 장) ----------
  mine: [
    {
      title: '엔딩 연출', tag: 'SC011–SC015 · 내 담당',
      bg: { img: 'assets/team/shoulder-look-last', w: 1920, label: '1:10 · 손이 얹히고, 도윤이 돌아본다' },
      clip: { mp4: 'assets/team/shoulder-look.mp4', poster: 'assets/team/shoulder-look-first', end: 'assets/team/shoulder-look-last' },   // 손이 얹히고 도윤이 돌아보는 순간에서 멈춤
      points: [
        'GAME OVER → 렌즈 → 밝은 MR 체험관으로 이어지는 반전',
        '현실에서 한 번 더 놀라는 ‘어깨 위의 손’',
        '혼합현실 → 거치대 → 제품 매크로 → 투샷과 엔딩 카피',
        '쿠키: 출구로 걸어 나가는 건 도윤 혼자'
      ]
    },
    {
      title: '엔딩 편집 · 사운드 보완', tag: '1:05–1:34 · 내 담당',
      bg: { img: 'assets/team/frame-cookie', w: 1920, label: '1:33 · 쿠키 · 도윤 혼자 출구로' },
      points: [
        '피드백(요지: “2분이 안 되는 영상이 3분 이상 본 것처럼 느껴진다”) 뒤 엔딩을 대사 중심 7컷에서 ‘놀람 한 번 → 제품 투샷과 카피 → 쿠키’로 다시 편집',
        '엔딩 카피 ‘화면 속으로 한 걸음’을 홀로그램 타이포로 만들어 합성',
        '엔딩 구간의 사운드 보완'
      ]
    }
  ],

  // ---------- 제작 과정 (전체 화면 카드) ----------
  // kind: split(밀어서 비교) · sheet(밝은 바탕에 시트) · seam(콘티 → 최종) · strip(장면 바꿔 보기) · plan(평면도 + 공간) · endcard(엔딩 카드 + 홀로그램)
  process: [
    {
      kind: 'split', label: '팀 기획안 · 배경',
      title: '같은 자리에 두 세계를 겹쳤다',
      text: '확정 로비와 같은 카메라·화각으로 현실 체험장을 맞췄습니다. 회전판·미끄럼틀·계단·볼풀·구멍벽·정글짐이 같은 자리의 흰 대역 소품으로 대응하고, 바닥 해바라기는 홀 센터가 됩니다.',
      a: { img: 'assets/team/lobby-horror', w: 1920, label: '확정 로비 · 게임 속' },
      b: { img: 'assets/team/lobby-real', w: 1920, label: '현실 체험장 · 매치컷 레퍼런스' }
    },
    {
      kind: 'sheet', label: '팀 기획안 · 빌런',
      title: '웃는 얼굴이라 더 무서운 해바라기',
      text: '놀이학교 마스코트였던 해바라기가 괴물이 되어 두 사람을 쫓습니다. 로비 원안의 간판·벽화·인형·2층 통로는 팀원 디자인 그대로 두고 공포 조명만 바꿨습니다.',
      main: { img: 'assets/team/vil-sheet', w: 1448, caption: '빌런 시트 · 공포 파트 박소망' },
      side: [
        { img: 'assets/team/lobby-orig', w: 1670, caption: '로비 원안 · 배경 정가송' },
        { img: 'assets/team/vil-head', w: 1920, caption: '해바라기 마스코트' }
      ]
    },
    {
      kind: 'seam', label: '기획 콘티 → 최종 장면',
      title: 'GAME OVER를 이음매로 삼았다',
      text: '기획 콘티의 GAME OVER 화면을, 최종 영상에서는 헤드셋 렌즈 안에 남은 GAME OVER로 바꿨습니다. 렌즈 속 실패 화면을 본 채 헤드셋이 올라가면서, 공포와 현실이 한 동작으로 이어집니다.',
      before: { img: 'assets/team/plan-sb-sc010', w: 1600, caption: '기획 콘티 · SC010 GAME OVER' },
      after: { img: 'assets/team/reveal-2-lens', w: 1920, caption: '최종 · 1:07 렌즈 속 GAME OVER' }
    },
    {
      kind: 'strip', label: '최종 장면 · 1:17–1:19',
      title: '걷는 동안 두 공간이 겹친다',
      text: '도윤이 걷는 동안 게임 속 놀이학교가 현실 공간 위에 겹쳐 보입니다. 기능을 설명하지 않고 혼합현실을 체감하게 하는 장면입니다.',
      items: [
        { img: 'assets/team/mr-walk-2', w: 1920, caption: '1:17 · 게임 속 놀이학교' },
        { img: 'assets/team/mr-walk-1', w: 1920, caption: '1:18 · 다른 놀이 공간으로' },
        { img: 'assets/team/mr-walk-3', w: 1920, caption: '1:19 · 체험관 위에 놀이 공간이 겹친다' }
      ]
    },
    {
      kind: 'plan', label: '팀 기획안 · MR 체험관',
      title: '컷이 바뀌어도 같은 공간',
      text: '24×24m 메인 홀, 천장 9m, 구름 하늘색 기둥 8개. 정문과 좌우 복도 날개로 이어지는 입구 4개가 첫 장면에서 둘이 양쪽으로 흩어지는 동선이 됩니다.',
      main: { img: 'assets/team/mr-topview', w: 1920, caption: 'MR 체험관 평면 · 팀 기획안' },
      side: [
        { img: 'assets/team/mr-studio-hero', w: 1920, caption: 'MR 체험관 · 정면' },
        { img: 'assets/team/mr-studio-wide', w: 1920, caption: 'MR 체험관 · 넓게' }
      ]
    },
    {
      kind: 'endcard', label: '최종 장면 · 1:23–1:29',
      title: '제품은 마지막에, 카피는 홀로그램으로',
      text: '인물 컷에서는 헤드셋을 간접적으로만 보이고, 제품 정면은 마지막에 공개했습니다. 엔딩 카피 ‘화면 속으로 한 걸음’은 직접 만든 홀로그램 타이포 소스를 그대로 얹었습니다. Quest 3의 세로 알약형 모듈 3개와 3S의 삼각형 센서 배열을 컷마다 확인했습니다.',
      main: { img: 'assets/team/endcard-clean', w: 1920, caption: '1:27 · 엔딩 카드 배경' },
      holoClip: { webm: 'assets/team/copy-holo.webm', still: 'assets/team/copy-holo-hold', hold: 2.5 },   // 홀로그램 타이포 v4(카피만, 알파) · 2.5초에서 멈춤
      side: [
        { img: 'assets/team/product-3s', w: 1920, caption: '1:23 · Quest 3S' },
        { img: 'assets/team/product-3', w: 1920, caption: '1:25 · Quest 3' }
      ]
    }
  ],

  // ---------- 기획 자료 (가로로 넘어가는 띠) ----------
  archive: {
    title: '기획 자료 (과거)',
    note: '11/17 팀 기획안 콘티와 캐릭터 · 가로로 넘어갑니다',
    items: [
      { img: 'assets/team/board-sc001', w: 1672, caption: '콘티 SC001' },
      { img: 'assets/team/board-sc002', w: 1672, caption: '콘티 SC002' },
      { img: 'assets/team/board-sc003', w: 1672, caption: '콘티 SC003' },
      { img: 'assets/team/char-dy', w: 574, h: 1437, caption: '도윤 · 캐릭터', tall: true },
      { img: 'assets/team/board-sc004', w: 1671, caption: '콘티 SC004' },
      { img: 'assets/team/board-sc005', w: 1671, caption: '콘티 SC005' },
      { img: 'assets/team/char-sa', w: 923, h: 1146, caption: '서아 · 캐릭터', tall: true },
      { img: 'assets/team/board-sc006', w: 1672, caption: '콘티 SC006' },
      { img: 'assets/team/board-sc007', w: 1671, caption: '콘티 SC007' },
      { img: 'assets/team/board-sc008', w: 1670, caption: '콘티 SC008' },
      { img: 'assets/team/board-sc009', w: 1671, caption: '콘티 SC009' },
      { img: 'assets/team/board-sc010', w: 1672, caption: '콘티 SC010 · GAME OVER' }
    ]
  },

  // ---------- 기획 자료 (현재): 선생님 피드백 이후 반영한 것 ----------
  // 근거: 11/25 선생님 피드백 녹음 정리, 노션 합의 보드(11/25 구성 변경), 엔딩 파트 발표 자료(11/27). 5차 검토용 콘티는 아스트라가 노션 레퍼런스 이미지로 다시 작성 중(영상 캡처는 쓰지 않음).
  now: {
    title: '기획 자료 (현재)',
    label: '선생님 피드백 · 11/25 이후',
    rows: [
      ['대사 압축', '게임 본편을 〈비상구〉 이야기로 다시 짜고, 대사는 “비상구 찾아보자. 난 이쪽만 볼게.”와 “서아야…” 두 줄로 줄임. 나머지는 행동과 소리로 전달'],
      ['두 인물이 함께 나와야 하는 이유 · 헤드셋을 벗기 전 VR 안에서 먼저 재회', '둘이 비상구를 찾아 갈라졌다가, 비명을 들은 도윤이 달려가 모퉁이에서 서아와 재회하고 함께 출구로 향함'],
      ['기괴함보다 긴장', '빌런을 정면으로 보여 주는 대신, CCTV 비상등이 깜빡일 때마다 다가오는 실루엣과 출구를 지날 때 서아의 그림자만 해바라기로 바뀌는 반전'],
      ['광고 효과 · 2분이 안 되는 영상이 3분 이상처럼 느껴짐', '엔딩을 대사 중심 7컷에서 ‘놀람 한 번 → 제품 투샷과 카피 → 쿠키’로 줄이고, 카피는 ‘화면 속으로 한 걸음’'],
      ['일부 AI 소스 재제작', '쓸 만한 컷만 남기고 나머지 장면을 지크에서 다시 생성·편집'],
      ['뒤쪽 반전 장치는 좋음', '유지: GAME OVER → 렌즈 → 헤드셋을 올리면 밝은 MR 체험관, 마지막 쿠키에서 출구로 걸어 나가는 건 도윤 혼자']
    ],
    pending: '5차 검토용 콘티는 노션의 레퍼런스 이미지를 그대로 써서 아스트라가 다시 작성하고 있습니다. 받으면 이 자리에 넣습니다.'
  },

  // ---------- 만든 사람 ----------
  credits: [
    { name: '정재환', role: '조장 · 기획 · 엔딩', note: '엔딩 연출, 엔딩 편집·사운드 보완', me: true },
    { name: '박소망', role: '공포 파트 · 음악', note: '최종 영상 다듬기, 배경음악·효과음' },
    { name: '정가송', role: '배경 · 편집 총괄', note: '팀 기획안, 전체 편집' }
  ],
  creditsBg: { img: 'assets/team/frame-cookie', w: 1920 },
  creditNote: '역할은 팀 기획안(11/27)과 팀 역할 정리 기준입니다.',

  notice: '비공식 콘셉트 광고 · 독립 제작 · AI 생성 이미지·영상 포함 · Meta와 제휴 없음'
};
