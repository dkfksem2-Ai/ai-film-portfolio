(() => {
  'use strict';
  if (document.documentElement.dataset.work !== 'team') return;
  const process = document.querySelector('.story-content #process');
  if (!process) return;

  // Scope model credits to the shots in the production records. The sound software was not recorded.
  const rows = [
    ['기획', 'Notion', '열 장면 콘티와 제작 일정, 반전·제품·쿠키 구성을 정리했습니다.', '정재환 · 기획 총괄\n정가송 · 팀 기획안\n세 팀원 · 스토리보드'],
    ['이미지', 'Nano Banana 2.1', '엔딩에서 서아가 도윤을 내려다보는 컷의 시작 원화를 골랐습니다.', '정재환 · 엔딩 원화 선택'],
    ['이미지', '', '공포 캐릭터와 소품, 게임 공간과 현실 체험관의 배경을 설계했습니다.', '박소망 · 캐릭터·소품\n정가송 · 게임·현실 배경'],
    ['영상', '지크 · Seedance 2.5', '시작 원화와 동작 레퍼런스를 넣어 엔딩의 놀람 반응을 영상 시안으로 비교했습니다.', '정재환 · 엔딩 연출·시안 검수'],
    ['소리·음악', '', '팀 광고의 배경음악과 장면 효과음을 맡았습니다.', '박소망 · 배경음악·효과음'],
    ['편집', '지크Cut', '오프닝을 직접 편집하고 엔딩을 놀람·제품·쿠키 순서로 재구성했습니다.', '정재환 · 오프닝·엔딩'],
    ['편집', '', '팀의 컷을 모아 전체 편집을 총괄했습니다.', '정가송 · 전체 편집']
  ];
  const section = document.createElement('section');
  section.className = 'team-workflow';
  section.setAttribute('aria-labelledby','team-workflow-title');
  section.innerHTML = '<h2 id="team-workflow-title">AI 제작 과정</h2><table aria-labelledby="team-workflow-title"><thead><tr><th scope="col">단계</th><th scope="col">쓴 도구</th><th scope="col">한 일</th><th scope="col">누가</th></tr></thead><tbody></tbody></table>';
  const body = section.querySelector('tbody');
  for (const [step,tool,work,credit] of rows) {
    const row = body.insertRow();
    const heading = document.createElement('th');
    heading.scope = 'row';
    heading.textContent = step;
    row.append(heading);
    for (const text of [tool,work,credit]) row.insertCell().textContent = text || '—';
  }
  process.before(section);
})();
