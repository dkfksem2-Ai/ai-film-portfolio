/* 팀 프로젝트 페이지(team.html)에 들어갈 내용.
   이 파일만 고치면 됩니다. 비워 둔 칸('')이나 빈 목록([])은 화면에서 빠집니다.
   디자인: ops/META-8_design_system_v1.md v1.1 + 11/28 지시(전체 화면 시차·손전등, 스케일·접힘 전환, Quest 홀로그램, 검은 잉크·입자).
   근거: 팀 기획안 수정반영(11/27), 엔딩 파트 발표 자료(11/27), 팀 역할 정리(미카), 최종본 D조_소환송_제출용v3.mp4(장면 시각·스틸). */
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
  // 2K 이미지가 오면 같은 이름(hero-horror.webp / hero-mr.webp)으로 바꾸고, 깊이 지도(-depth.png)는 Claude가 다시 만든다.
  lens: {
    dark: { img: 'assets/team/hero-horror', depth: 'assets/team/hero-horror-depth.png', w: 1920, label: '1:17 · 게임 속 해바라기 놀이학교' },
    lit: { img: 'assets/team/hero-mr', depth: 'assets/team/hero-mr-depth.png', w: 1920, label: '1:16 · 현실의 MR 체험관' },
    caption: '최종 광고 1:16–1:17 · 같은 장면 안에서 바뀌는 두 공간'
  },

  // ---------- 최종 광고 ----------
  // AI 고지와 최신 엔딩 카피가 들어간 최종본이고, 웹 공개가 확인됐을 때만 approved를 true로 두세요.
  // approved가 false이거나 주소가 비어 있으면 영상 칸은 화면에서 숨겨집니다(빈 플레이어를 보여 주지 않음).
  video: {
    approved: true,
    youtube: '',
    mp4: 'assets/team/bisanggu-final-1080p.mp4',   // 최종본 웹용(1920×1080, 1분 34초, 약 22MB)
    poster: 'assets/team/poster.webp',
    duration: 94.2,
    ending: [65, 94.2],                            // 내가 맡은 엔딩 구간(초)
    chapters: [
      [66, 'GAME OVER'],
      [68, '헤드셋을 올리면'],
      [70, '어깨 위의 손'],
      [76, '혼합현실'],
      [83, '제품'],
      [88, '엔딩 카드'],
      [92, '쿠키']
    ]
  },

  // ---------- 엔딩 반전 (영상 아래) ----------
  reveal: {
    eyebrow: '엔딩 반전 · 1:06–1:08',
    title: '같은 자리, 다른 세계',
    steps: [
      { img: 'assets/team/reveal-1-gameover', w: 1920, time: '1:06', label: 'GAME OVER', text: '그림자가 덮치는 순간, 공포 체험이 끝난다.', alarm: true },
      { img: 'assets/team/reveal-2-lens', w: 1920, time: '1:07', label: '렌즈 속 GAME OVER', text: '실패 화면이 아직 헤드셋 렌즈 안에 남아 있다.' },
      { img: 'assets/team/reveal-3-mr', w: 1920, time: '1:08', label: '밝은 MR 체험관', text: '헤드셋을 올리면 같은 자리가 밝은 체험관이다.', light: true, holo: '같은 자리, 다른 세계' }
    ],
    text: '지금까지의 공포가 전부 Quest 안이었다는 것을 한 번의 동작으로 보여 줍니다. 이어서 현실에서 한 번 더 놀라고, Quest 3·3S 제품 투샷과 엔딩 카피 ‘화면 속으로 한 걸음’, 짧은 쿠키로 끝납니다.'
  },

  // ---------- 내 담당 ----------
  mine: [
    {
      title: '엔딩 연출',
      tag: 'SC011–SC015',
      points: [
        'GAME OVER → 렌즈 → 밝은 MR 체험관으로 이어지는 반전',
        '현실에서 한 번 더 놀라는 ‘어깨 위의 손’',
        '혼합현실 → 거치대 → 제품 매크로 → 투샷과 엔딩 카피',
        '쿠키: 출구로 걸어 나가는 건 도윤 혼자'
      ]
    },
    {
      title: '엔딩 편집 · 사운드 보완',
      tag: '1:05–1:34',
      points: [
        '피드백(요지: “2분이 안 되는 영상이 3분 이상 본 것처럼 느껴진다”) 뒤 엔딩을 대사 중심 7컷에서 ‘놀람 한 번 → 제품 투샷과 카피 → 쿠키’로 다시 편집',
        '엔딩 카피 ‘화면 속으로 한 걸음’을 홀로그램 타이포로 만들어 합성',
        '엔딩 구간의 사운드 보완'
      ]
    }
  ],

  // ---------- 제작 과정 ----------
  // kind: 'compare'(렌즈/밀어서 비교), 'pair'(기획 콘티 → 최종 장면 한 쌍), 'row'(장면 나열), 'product'(제품 컷)
  process: [
    {
      kind: 'compare',
      label: '기획 단계 이미지 · 11/17',
      title: '같은 자리에 두 세계를 겹쳤다',
      text: '공포 로비와 MR 체험관을 같은 구도로 맞췄습니다. 해바라기 바닥은 흰 원형 단상, 빨간 미끄럼틀은 흰 미끄럼틀, 안쪽 복도는 정문 자리에 두어, 헤드셋을 벗는 순간 같은 공간이 바뀌어 보이게 했습니다.',
      a: { img: 'assets/team/plan-lobby-horror', w: 1600, label: '공포 로비 · 팀 배경 디자인' },
      b: { img: 'assets/team/plan-lobby-mr', w: 1600, label: 'MR 체험관 · 매치 시안' }
    },
    {
      kind: 'pair',
      label: '기획 콘티 → 최종 장면',
      title: 'GAME OVER를 이음매로 삼았다',
      text: '기획 콘티의 GAME OVER 화면을, 최종 영상에서는 헤드셋 렌즈 안에 남은 GAME OVER로 바꿨습니다. 렌즈 속 실패 화면을 본 채 헤드셋이 올라가면서, 공포와 현실이 한 동작으로 이어집니다.',
      before: { img: 'assets/team/plan-sb-sc010', w: 1600, caption: '기획 콘티 · 11/17 · SC010 GAME OVER' },
      after: { img: 'assets/team/reveal-2-lens', w: 1920, caption: '최종 장면 · 1:07 · 렌즈 속 GAME OVER' }
    },
    {
      kind: 'row',
      label: '최종 장면 · 1:17–1:19',
      title: '걷는 동안 두 공간이 겹친다',
      text: '도윤이 걷는 동안 게임 속 놀이학교가 현실 공간 위에 겹쳐 보입니다. 기능을 설명하지 않고 혼합현실을 체감하게 하는 장면입니다.',
      items: [
        { img: 'assets/team/mr-walk-2', w: 1920, caption: '1:17 · 게임 속 놀이학교' },
        { img: 'assets/team/mr-walk-1', w: 1920, caption: '1:18 · 다른 놀이 공간으로' },
        { img: 'assets/team/mr-walk-3', w: 1920, caption: '1:19 · 체험관 위에 놀이 공간이 겹친다' }
      ]
    },
    {
      kind: 'product',
      label: '최종 장면 · 1:23–1:29',
      title: '제품은 마지막에, 카피는 홀로그램으로',
      holo: ['화면 속으로', '한 걸음'],
      text: '인물 컷에서는 헤드셋을 간접적으로만 보이고, 제품 정면은 마지막에 공개했습니다. Quest 3의 세로 알약형 모듈 3개와 3S의 삼각형 센서 배열을 컷마다 확인했고, 엔딩 카피는 홀로그램처럼 나타나고 사라지게 만들었습니다.',
      main: { img: 'assets/team/endcard', w: 1920, caption: '1:29 · 엔딩 카드 · 화면 속으로 한 걸음' },
      side: [
        { img: 'assets/team/product-3s', w: 1920, caption: '1:23 · Quest 3S · 삼각형 센서 배열' },
        { img: 'assets/team/product-3', w: 1920, caption: '1:25 · Quest 3 · 세로 알약형 모듈 3개' }
      ]
    }
  ],

  // ---------- 만든 사람 ----------
  credits: [
    { name: '정재환', role: '조장 · 기획 · 엔딩', note: '엔딩 연출, 엔딩 편집·사운드 보완', me: true },
    { name: '박소망', role: '공포 파트 · 음악', note: '최종 영상 다듬기, 배경음악·효과음' },
    { name: '정가송', role: '배경 · 편집 총괄', note: '팀 기획안, 전체 편집' }
  ],
  creditNote: '역할은 팀 기획안(11/27)과 팀 역할 정리 기준입니다.',

  notice: '비공식 콘셉트 광고 · 독립 제작 · AI 생성 이미지·영상 포함 · Meta와 제휴 없음'
};
