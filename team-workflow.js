(() => {
  'use strict';
  if (document.documentElement.dataset.work !== 'team') return;
  const process = document.querySelector('.story-content #process');
  if (!process) return;

  // Scope model credits to the shots in the production records. The sound software was not recorded.
  const rows = [
    ['기획', 'Notion', '열 장면 콘티와 제작 일정, 반전·제품·쿠키 구성을 정리했습니다.', '정재환 · 조장·기획서\n박소망 · 시나리오·콘티\n세 팀원 · 스토리보드'],
    ['이미지·영상', 'Nano Banana 2.1', '엔딩에서 서아가 도윤을 내려다보는 컷의 시작 원화를 골랐습니다.', '정재환 · 엔딩 원화 선택'],
    ['이미지·영상', '', '공포 캐릭터와 소품, 게임 공간과 현실 체험관의 배경을 설계했습니다.', '박소망 · 캐릭터·소품\n정가송 · 게임·현실 배경'],
    ['이미지·영상', '지크 · Seedance 2.5', '시작 원화와 동작 레퍼런스를 넣어 엔딩의 놀람 반응을 영상 시안으로 비교했습니다.', '정재환 · 엔딩 연출·시안 검수'],
    ['소리', '', '팀 광고의 배경음악과 장면 효과음을 맡았습니다.', '박소망 · 배경음악·효과음'],
    ['편집', '지크Cut', '오프닝을 직접 편집하고 엔딩을 놀람·제품·쿠키 순서로 재구성했습니다.', '정재환 · 오프닝·엔딩'],
    ['편집', '', '팀의 컷을 모아 전체 편집을 총괄했습니다.', '정가송 · 전체 편집']
  ];
  const table = document.createElement('table');
  table.className = 'team-workflow';
  table.setAttribute('aria-labelledby', 'process-title');
  table.innerHTML = '<thead><tr><th scope="col">단계</th><th scope="col">쓴 도구</th><th scope="col">한 일</th><th scope="col">누가</th></tr></thead>';
  let body, stepHeader;
  for (const [step,tool,work,credit] of rows) {
    if (!stepHeader || stepHeader.textContent !== step) {
      body = table.createTBody();
      stepHeader = document.createElement('th');
      stepHeader.scope = 'rowgroup';
      stepHeader.textContent = step;
      body.insertRow().append(stepHeader);
    } else {
      stepHeader.rowSpan += 1;
      body.insertRow();
    }
    const row = body.rows[body.rows.length - 1];
    for (const text of [tool,work,credit]) { const cell = row.insertCell(); cell.textContent = text || '—'; if (!text) cell.className = 'none'; }
  }
  process.querySelector('.pr-head').after(table);
})();
