# 정재환 · AI Film Portfolio

생성형 AI로 만든 광고 영상 포트폴리오입니다. 영상과 함께 기획·제작 과정, 직접 해 볼 수 있는 체험 페이지를 올려 두었습니다.

**사이트 → https://ai-film-portfolio-psi.vercel.app/**

| 작품 | 구분 | 길이 | 바로 가기 |
|---|---|---|---|
| 반찬통의 왕복 | 개인 작업 · 락앤락 비공식 브랜드 필름 | 1분 23초 · 19컷 | [작품 보기](https://ai-film-portfolio-psi.vercel.app/#memory) · [소풍 체험](https://ai-film-portfolio-psi.vercel.app/picnic.html) |
| 틈GO | 개인 작업 · 가상의 빨래·수선 수거 서비스 광고 | 약 1분 | [작품 보기](https://ai-film-portfolio-psi.vercel.app/#tumgo) · [현우방 체험](https://ai-film-portfolio-psi.vercel.app/room.html) |
| 마지막 놀이시간 | 팀 프로젝트 · Meta Quest 3·3S 비공식 콘셉트 광고 | 1분 34초 | [팀 페이지](https://ai-film-portfolio-psi.vercel.app/team.html) |

---

## 반찬통의 왕복
엄마가 채워 보내던 반찬통이, 27년 만에 아들의 손으로 채워져 돌아온다.
1999년은 도트, 2007년은 3D, 2026년은 실사로 시대마다 화면 질감을 바꿔 한 그릇의 시간을 따라갑니다.

## 틈GO
늦은 퇴근길 계단에서 처음 마주친 배송 로봇. 밀린 빨래와 수선을 문 앞에서 맡기는 가상 서비스 광고입니다.
- 제작 기간: 2026.09.14 – 09.29 · 기여도 100%
- 사용 도구: GPT, Codex, Claude, Gemini, Flow, Seedance, Kling, Premiere, Photoshop

## 마지막 놀이시간 (팀 프로젝트)
D조 우정망가 · 공포 게임 속 유치원에서 헤드셋을 벗으면 같은 자리의 밝은 MR 체험관이 나타나는 반전 광고입니다.

| 이름 | 역할 |
|---|---|
| **정재환** | 기획 스케줄 · 스토리보드 · 총괄 감독 · 제품 & 엔딩 & 쿠키 기획 |
| 박소망 | 공포 컨셉 캐릭터 아티스트 · 소품 및 디테일 · 스토리보드 · 배경음 & 효과음 |
| 정가송 | 공포 컨셉 배경디자인 아티스트 · 총 편집자 · 기획서 · 스토리보드 |

3인 팀의 총괄 감독으로 기획 일정과 스토리보드를 맡았습니다. 엔딩·제품·쿠키 구간(1:05–1:34)을 기획하고 연출했습니다. 강사님 피드백을 적극 반영해 게임 파트의 입장·분리·재회 흐름을 재구성하고, 오프닝은 지크Cut으로 직접 편집했습니다.
- 도구: Higgsfield · Seedance · ComfyUI → Premiere Pro → After Effects, 지크Cut

---

## 사이트 구성
- `index.html` 첫 화면 · 개인 작품 두 편과 제작 과정
- `team.html` 팀 프로젝트 페이지 (감시 카메라 → 홀로그램 전환, 손전등·렌즈 체험)
- `picnic.html` · `room.html` 작품별 체험 페이지
- 빌드 과정 없는 정적 사이트입니다. 개인 작품 본편 영상은 Vercel Blob에서 재생됩니다.

## 표기
- 세 작품 모두 해당 브랜드와 관계없는 **비공식 콘셉트 광고**이며 독립 제작물입니다. Meta·락앤락과 제휴하지 않았습니다.
- 틈GO는 가상의 서비스입니다.
- AI로 생성한 이미지·영상을 포함합니다.
- 글꼴은 각 라이선스 파일(OFL 등)과 함께 포함했습니다. 부드러운 스크롤에 쓴 Lenis는 MIT 라이선스입니다(`assets/team/LICENSE_lenis.txt`).
