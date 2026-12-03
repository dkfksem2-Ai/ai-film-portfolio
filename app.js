window.__noSnap=true;   /* v14: 자동 이동 끔(남은 확인 코드도 이 값으로 멈춤) */
/* app.js — index.html 스크립트 묶음 (2026-12-01). 원래 25개 defer 파일을 같은 순서로 합침. 각 구간 머리의 ==== 파일명 ==== 이 원래 파일. */

/* ==================== video-config.js ==================== */
;window.PORTFOLIO_VIDEO_URLS = {
  memory: "https://tmkkkfssvlfdkihs.public.blob.vercel-storage.com/04.%EB%A9%80%ED%8B%B0%EB%AA%A8%EB%8B%AC%20%EC%97%90%EC%85%8B%20%ED%94%84%EB%A1%9C%EB%8D%95%EC%85%98-%EC%A0%95%EC%9E%AC%ED%99%98.mp4",
  tumgo: "https://tmkkkfssvlfdkihs.public.blob.vercel-storage.com/01.AI%20%EB%A6%AC%ED%84%B0%EB%9F%AC%EC%8B%9C%26%EA%B4%91%EA%B3%A0%20%EC%9C%A4%EB%A6%AC%20%EC%A0%95%EC%9E%AC%ED%99%98_Final.mp4",
  team: "assets/team/bisanggu-final-1080p.mp4",
  reel: "https://tmkkkfssvlfdkihs.public.blob.vercel-storage.com/JAE-HWAN_JUNG_CG_SHOWREEL_2026_1080p_Demo_REEL_v3.mp4"
};


/* ==================== storyboard-data.js ==================== */
;// Original Argon storyboard data preserved as submitted. Validate against final master before delivery.
    const MEMORY_CUTS = [
      { idx: 0, cut: "고지", start: 0.0, end: 3.0, time: "0.0–3.0s", era: "AI 제작 고지", aspect: "16:9", art: "memory-cover", title: "시작 3초 AI 가상 콘텐츠 고지", visual: "검은 배경 위 중앙 정렬 고지 문구. 이야기가 시작되기 전에 밝혀 둔다.", text: "본 영상은 생성형 AI를 활용해 제작된 가상의 콘텐츠입니다. 등장 인물 및 장면은 실제가 아닙니다.", sfx: "잔잔한 앰비언스 시작" },
      { idx: 1, cut: "#01", start: 3.0, end: 7.5, time: "3.0–7.5s", era: "기억 · 1999 도트", aspect: "4:3 (320×180 32색)", art: "memory-pixel", title: "찬장 문과 통의 윤곽선", visual: "어둠 속에서 통의 윤곽선이 먼저 그려진다. 찬장 문이 열리고 엄마 손이 꽃무늬 통들 사이에서 투명 락앤락 통을 꺼낸다.", text: "[도트 대화창 1999] 엄마: \"빨리 소풍 갈 준비해~\"", sfx: "아침 집안 소리, 찬장 문 열림, 통 '톡', 대화창 타이핑" },
      { idx: 2, cut: "#02", start: 7.5, end: 11.2, time: "7.5–11.2s", era: "기억 · 1999 도트", aspect: "4:3 (320×180 32색)", art: "memory-pixel", title: "계란말이를 썰다 손을 베는 엄마", visual: "초록 앞치마를 입은 엄마가 도마 위에서 계란말이를 썰다 손을 벤다. 칼질 반복 뒤 화면이 암전된 채 도트 대화창만 남는다.", text: "[도트 대화창] 엄마: \"아... 베였네...\"", sfx: "칼과 도마 소리, 순간 암전" },
      { idx: 3, cut: "#03", start: 11.2, end: 15.9, time: "11.2–15.9s", era: "기억 · 1999 도트", aspect: "4:3 (320×180 32색)", art: "memory-pixel", title: "반창고 붙은 손과 칩튠 찰칵", visual: "검지에 반창고(갈색 테두리+살구색)를 붙인 엄마 손이 통을 채우고 네 날개를 잠근다.", text: "대화창 없음 (손과 음식 움직임 집중)", sfx: "젓가락 소리, 네 날개 잠금 '찰칵' (칩튠 사운드)" },
      { idx: 4, cut: "#04", start: 15.9, end: 19.2, time: "15.9–19.2s", era: "기억 · 1999 도트", aspect: "4:3 (320×180 32색)", art: "memory-pixel", title: "1999년 봄 소풍과 일곱 살 아이", visual: "벚꽃 나무 아래 돗자리. 초록 줄무늬 옷을 입은 아이가 두 손을 활짝 벌려 도시락통을 반긴다. 실사 마지막 컷(#17)에서 이 아이가 다시 나온다.", text: "대화창 없음", sfx: "봄 바람, 새소리, 아이들 웃음" },
      { idx: 5, cut: "#05", start: 19.2, end: 26.5, time: "19.2–26.5s", era: "첫 번째 전환 (도트→3D)", aspect: "4:3 → 16:9 확장", art: "memory-3d", title: "도트가 흩어지고 3D로 모이며 16:9 확장", visual: "같은 자리의 통은 그대로 둔 채 4:3 도트 세계와 대화창이 조각으로 흩어지며 16:9로 열린다. 3D 엄마가 계란말이를 넣고 통에서 빛이 터지며 연도가 1999에서 2007로 굴러간다.", text: "[도트 대화창 소멸] 엄마: \"그러다 지각한다, 빨리 일어나~\" / 연도 1999 → 2007", sfx: "도트가 흩어지는 칩튠 반짝임 → 3D로 모이는 소리, 통 '톡', 빛 상승음" },
      { idx: 6, cut: "#06", start: 26.5, end: 27.7, time: "26.5–27.7s", era: "성장 · 2007 3D", aspect: "16:9 Stylized 3D", art: "memory-3d", title: "2007년 고등학교 교실 점심시간", visual: "교복 조끼를 입은 고등학생 아들이 턱을 괴고 엄마가 싸준 반찬통에서 계란말이를 집어 먹는다. 받는 것이 당연해졌다.", text: "자막 없음", sfx: "교실 웅성거림, 젓가락 소리" },
      { idx: 7, cut: "#07", start: 27.7, end: 31.7, time: "27.7–31.7s", era: "성장 · 2007 3D", aspect: "16:9 Stylized 3D", art: "memory-3d", title: "엄마가 싱크대에서 씻는 빈 통", visual: "엄마가 싱크대 수돗물 아래에서 빈 유리통을 헹군다. 손만 보인다 (#11 아들의 설거지 동작과 대구를 이룸).", text: "자막 없음", sfx: "수돗물 소리, 유리통 헹구는 소리, 샘플 찰칵" },
      { idx: 8, cut: "#08", start: 31.7, end: 37.7, time: "31.7–37.7s", era: "성장 · 2007→2026 3D", aspect: "16:9 Stylized 3D", art: "memory-3d", title: "한 번의 카메라 이동으로 흐르는 세월", visual: "통을 들고 돌아서는 동안 엄마의 머리가 희어지고, 연도가 2007에서 2026으로 굴러간다. 본가를 방문한 성인 아들에게 반찬 봉투를 건넨다.", text: "굴러가는 연도 2007 → 2026 | 음성: 엄마 \"이것도 가져가.\" 아들 \"너무 많아...\"", sfx: "물 빠지는 소리, 발소리, 세월이 흐르는 반짝임, 통 내려놓기, 비닐봉지" },
      { idx: 9, cut: "#09", start: 37.7, end: 41.6, time: "37.7–41.6s", era: "성장 · 3D", aspect: "16:9 Stylized 3D", art: "memory-3d", title: "냉장고 안 시점 Shot", visual: "냉장고 안 시점. 엄마가 싸준 김치·멸치·계란말이 통들이 선반 칸을 채우고, 아들의 손이 하나씩 꺼내 간다.", text: "자막 없음", sfx: "냉장고 문 열림, 통이 선반에서 미끄러지는 소리" },
      { idx: 10, cut: "#10", start: 41.6, end: 45.0, time: "41.6–45.0s", era: "성장 · 3D", aspect: "16:9 Stylized 3D", art: "memory-3d", title: "늦은 밤 자취방의 평범한 통화", visual: "늦은 밤 자취방. 앞쪽 식탁에 다 먹은 빈 통이 놓여 있고, 너머로 아들이 노트북 앞에서 엄마와 통화한다.", text: "음성(전화 대역): 아들 \"응 엄마, 잘 먹었어.\" 엄마 \"그래. 밥 챙겨 먹어.\"", sfx: "조용한 밤 방 소리, 통화음" },
      { idx: 11, cut: "#11", start: 45.0, end: 47.6, time: "45.0–47.6s", era: "성장 · 3D", aspect: "16:9 Stylized 3D", art: "memory-3d", title: "씻는 사람이 바뀌고, 처음 묻는 엄마의 끼니", visual: "#07에서 엄마가 씻던 통을 이제 아들이 싱크대에서 씻는다. 아들이 처음으로 엄마의 끼니를 묻고 손이 멈춘다.", text: "음성: 아들 \"엄마도 밥 먹었어?\" 엄마 \"난 대충 먹었지 뭐.\"", sfx: "수돗물 소리. 대사 뒤에는 물소리만 남음" },
      { idx: 12, cut: "#12", start: 47.6, end: 50.4, time: "47.6–50.4s", era: "두 번째 전환 (3D→실사)", aspect: "16:9 전환", art: "memory-cooking", title: "세제 한 방울이 거품으로 터지고 현실이 된다", visual: "통 안의 한 점에 노란 세제 한 방울이 떨어져 거품이 부풀어 하얗게 터진다. 거품이 걷히면 2026년 AI 실사 싱크대다.", text: "자막 없음", sfx: "세제 '똑', 거품이 부푸는 소리, 거품이 터지는 소리" },
      { idx: 13, cut: "#13", start: 50.4, end: 52.5, time: "50.4–52.5s", era: "현실 · 2026 실사", aspect: "16:9 AI 실사", art: "memory-cooking", title: "실사가 된 싱크대와 아들의 손", visual: "실사로 전환된 싱크대. 아들이 스펀지로 유리 반찬통을 마저 깨끗이 씻는다.", text: "자막 없음", sfx: "스펀지로 유리를 문지르는 실제 소리" },
      { idx: 14, cut: "#14", start: 52.5, end: 58.7, time: "52.5–58.7s", era: "현실 · 2026 실사", aspect: "16:9 AI 실사", art: "memory-cooking", title: "처음 만드는 서툰 계란말이", visual: "요리하는 아들은 끝까지 가슴 아래만 보인다. 휴대용 버너에 불을 붙이고 계란물을 붓다 흘리고, 모양은 삐뚤고 조금 탔다.", text: "자막 없음 (손과 음식으로만 이야기 전달)", sfx: "버너 점화, 계란 깨기, 휘젓기, 부치는 소리, 도마 칼질" },
      { idx: 15, cut: "#15", start: 58.7, end: 63.9, time: "58.7–63.9s", era: "현실 · 2026 실사", aspect: "16:9 AI 실사", art: "memory-cooking", title: "큰 통에 옮겨 담고 실제 찰칵 소리", visual: "늘 받던 작은 통에 담아 보니 너무 작다. 더 큰 통을 꺼내 계란말이를 옮겨 담고 네 날개를 잠근다.", text: "자막 없음", sfx: "통 내려놓기, 젓가락, 네 날개 잠금 '찰칵' (실제 소리)" },
      { idx: 16, cut: "#16", start: 63.9, end: 68.6, time: "63.9–68.6s", era: "현실 · 2026 실사", aspect: "16:9 AI 실사", art: "memory-family", title: "실사로 보이는 첫 얼굴, 현관문을 연 엄마", visual: "본가 현관문이 열린다. 실사로 처음 등장하는 얼굴은 엄마다. 통을 내민 아들을 보고 놀라 한참 바라보다 흐뭇하게 웃는다.", text: "음성: 엄마 \"어머...\" (놀람, 흐뭇한 웃음)", sfx: "문손잡이, 문 열림, 저녁 귀뚜라미 소리" },
      { idx: 17, cut: "#17", start: 68.6, end: 75.6, time: "68.6–74.6s", era: "현실 · 2026 실사", aspect: "16:9 AI 실사", art: "memory-reality", title: "엄마 눈에는 여전히 일곱 살 아이다", visual: "카메라가 엄마 머리 뒤로 돌아 나오면, 같은 현관·같은 통을 든 채 어른 아들이 #04와 똑같은 초록 줄무늬 옷의 일곱 살 아이로 보인다.", text: "음성: 엄마 \"아이고... 뭘 이런 걸 다 챙겼니.\"", sfx: "저녁 바람 소리" },
      { idx: 18, cut: "#18", start: 75.6, end: 82.8, time: "75.6–82.8s", era: "현실 · 엔드카드", aspect: "16:9 AI 실사+AE", art: "memory-cover", title: "담는 건, 반찬만이 아니니까. Lock&Lock", visual: "통들은 화면 오른쪽에 모으고, 글자는 왼쪽의 비어 있는 밤 창문과 식탁 위에 둔다. 글자와 제품이 겹치지 않는다.", text: "[고운바탕 크림색] \"담는 건, / 반찬만이 / 아니니까.\" + Lock&Lock 워드마크", sfx: "아들 나레이션 + 피아노·기타 음악의 마지막 화음" }
    ];

    const TUMGO_CUTS = [
      { idx: 0, cut: "CUT 01", seq: "S1 · 첫 만남", start: 0.00, end: 1.50, time: "00:00.00–00:01.50 (1.50s)", cam: "하이앵글 와이드 고정", art: "tumgo-cover", title: "야간 계단 진입", visual: "야간 골목 계단. 현우가 휴대폰을 보며 계단을 오른다. 배경은 언덕 주택가 야경.", audio: "도시 앰비언스 · VO 시작" },
      { idx: 1, cut: "CUT 02", seq: "S1 · 첫 만남", start: 1.50, end: 3.79, time: "00:01.50–00:03.79 (2.29s)", cam: "미디엄 측면 고정", art: "tumgo-cover", title: "시선 전환", visual: "휴대폰을 보던 현우가 고개를 들어 계단 위쪽을 바라본다.", audio: "VO 「그날도 늦은 퇴근길이었어.」" },
      { idx: 2, cut: "CUT 03", seq: "S1 · 첫 만남", start: 3.79, end: 6.08, time: "00:03.79–00:06.08 (2.29s)", cam: "OTS 와이드 고정", art: "tumgo-cover", title: "첫 목격 — 수거 로봇", visual: "계단 위에서 TUMGO 4족 로봇이 내려온다. 현우가 어깨너머로 휴대폰을 들어 촬영한다.", audio: "VO 「이상한 소리가 들리는 거야.」 · 서보음" },
      { idx: 3, cut: "CUT 04", seq: "S1 · 첫 만남", start: 6.08, end: 8.25, time: "00:06.08–00:08.25 (2.17s)", cam: "페이스 클로즈업 고정", art: "tumgo-cover", title: "현우 반응", visual: "현우의 얼굴 클로즈업, 휴대폰을 든 채 로봇을 응시한다.", audio: "VO 「신기해서 찍어 뒀지.」" },
      { idx: 4, cut: "CUT 05", seq: "S2 · 문제", start: 8.25, end: 9.25, time: "00:08.25–00:09.25 (1.00s)", cam: "하이앵글 와이드 고정", art: "tumgo-life", title: "귀가", visual: "밤의 원룸. 현우가 들어와 등을 보인 채 선다.", audio: "현장음 · 저역 펄스" },
      { idx: 5, cut: "CUT 06", seq: "S2 · 문제", start: 9.25, end: 9.88, time: "00:09.25–00:09.88 (0.63s)", cam: "와이드 고정", art: "tumgo-life", title: "원룸 — 낮 (화)", visual: "밝은 낮의 원룸 전경. 바닥에 옷이 흩어져 있다.", audio: "VO 「그렇게 한 일주일쯤 지났나.」" },
      { idx: 6, cut: "CUT 07", seq: "S2 · 문제", start: 9.88, end: 11.00, time: "00:09.88–00:11.00 (1.12s)", cam: "와이드 고정", art: "tumgo-life", title: "시간 경과 (수)", visual: "같은 원룸. 빨래가 더 쌓여 있다.", audio: "마이너 신스 패드" },
      { idx: 7, cut: "CUT 08", seq: "S2 · 문제", start: 11.00, end: 12.17, time: "00:11.00–00:12.17 (1.17s)", cam: "와이드 고정", art: "tumgo-life", title: "쌓인 빨래 (금)", visual: "저녁의 원룸. 현우가 옷더미 앞에 서 있다.", audio: "VO 「빨래는 또 자꾸 밀리고,」" },
      { idx: 8, cut: "CUT 09", seq: "S2 · 문제", start: 12.17, end: 13.25, time: "00:12.17–00:13.25 (1.08s)", cam: "미디엄 고정", art: "tumgo-life", title: "문제 확인 (청바지+티셔츠)", visual: "세탁기 앞에 앉은 현우가 찢어진 청바지와 얼룩진 흰 티셔츠를 들고 있다.", audio: "VO 「수선할 것도 계속 미루게 되고.」" },
      { idx: 9, cut: "CUT 10", seq: "S2 · 문제", start: 13.25, end: 14.62, time: "00:13.25–00:14.62 (1.37s)", cam: "클로즈업 고정", art: "tumgo-life", title: "얼룩 클로즈업", visual: "흰 티셔츠의 커피 얼룩을 정면에서 보여준다.", audio: "천 소리 · 뮤직" },
      { idx: 10, cut: "CUT 11", seq: "S2 · 문제", start: 14.62, end: 15.25, time: "00:14.62–00:15.25 (0.63s)", cam: "핸드 클로즈업 고정", art: "tumgo-life", title: "세탁기 조작 시도", visual: "현우의 손가락이 세탁기 조작 패널로 향한다.", audio: "버튼음" },
      { idx: 11, cut: "CUT 12", seq: "S2 · 문제", start: 15.25, end: 17.50, time: "00:15.25–00:17.50 (2.25s)", cam: "패널 클로즈업 와이드", art: "tumgo-life", title: "심야 12:35 · 포기", visual: "세탁기 패널이 12:35를 가리킨다. 현우가 그대로 물러난다.", audio: "VO 「늦은 시간이라 세탁기 돌리면 또 민원 들어오고.」" },
      { idx: 12, cut: "CUT 13", seq: "S3 · 전환", start: 17.50, end: 18.58, time: "00:17.50–00:18.58 (1.08s)", cam: "OTS 와이드 고정", art: "tumgo-cover", title: "회상 인서트", visual: "그날 밤의 기억. 계단을 내려오던 수거 로봇 (CUT 03 동일 소스 재사용).", audio: "VO 「그때 찍어뒀던 사진이 생각난 거야.」" },
      { idx: 13, cut: "CUT 14", seq: "S3 · 전환", start: 18.58, end: 19.83, time: "00:18.58–00:19.83 (1.25s)", cam: "미디엄 고정", art: "tumgo-life", title: "결심", visual: "현우가 무언가 떠올린 표정을 짓는다.", audio: "패드 상승" },
      { idx: 14, cut: "CUT 15", seq: "S3 · 전환", start: 19.83, end: 22.50, time: "00:19.83–00:22.50 (2.67s)", cam: "폰 화면 클로즈업 고정", art: "tumgo-cover", title: "앱 검색", visual: "찍어둔 로봇 사진을 확인하고 앱스토어 검색창에 TUMGO를 입력한다.", audio: "VO 「검색해 보니 진짜 있더라고.」" },
      { idx: 15, cut: "CUT 16", seq: "S3 · 전환", start: 22.50, end: 23.58, time: "00:22.50–00:23.58 (1.08s)", cam: "폰 화면 클로즈업 고정", art: "tumgo-cover", title: "앱 설치", visual: "TUMGO 앱 상세 페이지, 브랜드 키비주얼과 평점 노출 후 설치 탭.", audio: "탭음" },
      { idx: 16, cut: "CUT 17", seq: "S4 · 맡기기", start: 23.58, end: 25.42, time: "00:23.58–00:25.42 (1.84s)", cam: "문 앞 와이드 고정", art: "tumgo-hallway", title: "문 앞에 두기", visual: "현관문 앞 도어매트 위에 TUMGO 수거 가방을 내려놓는다.", audio: "VO 「다음 날 아침에 가방이 왔더라고.」" },
      { idx: 17, cut: "CUT 18", seq: "S4 · 맡기기", start: 25.42, end: 26.50, time: "00:25.42–00:26.50 (1.08s)", cam: "미디엄 로우 고정", art: "tumgo-bag", title: "가방 봉인", visual: "방 안. 현우가 세탁물을 가방에 담고 드로스트링을 조여 QR 태그로 봉인한다.", audio: "VO 「밀린 빨래랑 수선할 걸 거기 넣어서」" },
      { idx: 18, cut: "CUT 19", seq: "S4 · 맡기기", start: 26.50, end: 28.62, time: "00:26.50–00:28.62 (2.12s)", cam: "복도 깊이감 와이드 고정", art: "tumgo-hallway", title: "출근", visual: "복도. 문 앞에 가방만 남고 현우가 출근한다.", audio: "VO 「솔직히 처음엔 반신반의했어.」" },
      { idx: 19, cut: "CUT 20", seq: "S5 · 수거", start: 28.62, end: 30.88, time: "00:28.62–00:30.88 (2.26s)", cam: "로우앵글 풀샷 고정", art: "tumgo-hallway", title: "로봇 도착 · QR 인증", visual: "TUMGO 4족 로봇이 문 앞에 도착해 가방의 QR 봉인 태그를 인식한다.", audio: "서보 · QR 인식음" },
      { idx: 20, cut: "CUT 21", seq: "S5 · 수거", start: 30.88, end: 31.83, time: "00:30.88–00:31.83 (0.95s)", cam: "디테일 클로즈업 고정", art: "tumgo-hallway", title: "적재부 상세", visual: "로봇 후면 적재부 클로즈업, 투명 아코디언 캐노피 구조가 드러난다.", audio: "기계 구동음" },
      { idx: 21, cut: "CUT 22", seq: "S5 · 수거", start: 31.83, end: 33.33, time: "00:31.83–00:33.33 (1.50s)", cam: "측면 미디엄 고정", art: "tumgo-hallway", title: "로봇 암 하강", visual: "로봇 암이 적재부 밖으로 뻗어 가방 위로 내려온다.", audio: "서보 · 접촉음" },
      { idx: 22, cut: "CUT 23", seq: "S5 · 수거", start: 33.33, end: 34.17, time: "00:33.33–00:34.17 (0.84s)", cam: "클로즈업 고정", art: "tumgo-bag", title: "적재", visual: "집게가 가방을 적재 데크 위에 내려놓는다. 캐노피는 좌우로 접혀 열린 상태.", audio: "천 마찰 · 적재 접촉음" },
      { idx: 23, cut: "CUT 24", seq: "S5 · 수거", start: 34.17, end: 35.71, time: "00:34.17–00:35.71 (1.54s)", cam: "3/4 후면 미디엄 고정", art: "tumgo-bag", title: "아코디언 캐노피 밀폐", visual: "아코디언 캐노피가 양쪽에서 중앙으로 닫혀 가방을 완전 밀폐한다.", audio: "서보 · 잠금음" },
      { idx: 24, cut: "CUT 25", seq: "S5 · 수거", start: 35.71, end: 36.67, time: "00:35.71–00:36.67 (0.96s)", cam: "다리 저각 클로즈업 고정", art: "tumgo-cover", title: "우천 계단 하강", visual: "빗물이 고인 계단을 로봇의 4족 다리가 안정적으로 내려간다.", audio: "빗소리 · 보행음" },
      { idx: 25, cut: "CUT 26", seq: "S5 · 수거", start: 36.67, end: 38.17, time: "00:36.67–00:38.17 (1.50s)", cam: "현관 와이드 고정", art: "tumgo-hallway", title: "비워진 문 앞", visual: "비 내리는 바깥을 향해 열린 현관 복도. 가방이 사라지고 문 앞이 비었다.", audio: "빗소리 잔향" },
      { idx: 26, cut: "CUT 27", seq: "S6 · 처리", start: 38.17, end: 39.17, time: "00:38.17–00:39.17 (1.00s)", cam: "클로즈업 고정", art: "tumgo-bag", title: "작업장 개봉", visual: "작업장. TUMGO 가방에서 얼룩진 티셔츠와 찢어진 청바지를 꺼낸다.", audio: "VO 「세탁도 되고 수선도 같이 되는 서비스」" },
      { idx: 27, cut: "CUT 28", seq: "S6 · 처리", start: 39.17, end: 40.38, time: "00:39.17–00:40.38 (1.21s)", cam: "드럼 클로즈업 고정", art: "tumgo-life", title: "산업용 세탁", visual: "산업용 세탁기에 얼룩진 흰 티셔츠가 들어가 회전한다.", audio: "세탁 환경음" },
      { idx: 28, cut: "CUT 29", seq: "S6 · 처리", start: 40.38, end: 41.88, time: "00:40.38–00:41.88 (1.50s)", cam: "탑 클로즈업 고정", art: "tumgo-life", title: "청바지 재봉 수선", visual: "재봉틀이 찢어진 청바지 원단을 정교하게 박는다.", audio: "재봉음" },
      { idx: 29, cut: "CUT 30", seq: "S6 · 처리", start: 41.88, end: 42.67, time: "00:41.88–00:42.67 (0.79s)", cam: "클로즈업 고정", art: "tumgo-bag", title: "재포장", visual: "깨끗이 개어진 옷이 TUMGO 가방에 다시 담긴다. 봉인 태그 체결.", audio: "천 마찰음" },
      { idx: 30, cut: "CUT 31", seq: "S7 · 안심", start: 42.67, end: 45.92, time: "00:42.67–00:45.92 (3.25s)", cam: "현장 미디엄 고정", art: "tumgo-bag", title: "봉인 마감(TG-4Q7) 및 촬영 현장", visual: "가방 드로스트링이 조여지고(태그 TG-4Q7), 촬영 현장에서 일하는 현우로 이어진다.", audio: "촬영 현장음" },
      { idx: 31, cut: "CUT 32", seq: "S7 · 안심", start: 45.92, end: 46.83, time: "00:45.92–00:46.83 (0.91s)", cam: "워치 화면 클로즈업 고정", art: "tumgo-bag", title: "스마트워치 이상 감지", visual: "스마트워치에 「! 이상 감지 · 확인 필요」 경고가 뜬다.", audio: "알림음" },
      { idx: 32, cut: "CUT 33", seq: "S7 · 안심", start: 46.83, end: 48.38, time: "00:46.83–00:48.38 (1.55s)", cam: "현장 미디엄 고정", art: "tumgo-cover", title: "현장 반응", visual: "촬영 스태프로 케이블을 들던 현우가 하던 일을 멈추고 손목을 확인한다.", audio: "VO 「문제가 생겼다는 거야.」" },
      { idx: 33, cut: "CUT 34", seq: "S7 · 안심", start: 48.38, end: 49.75, time: "00:48.38–00:49.75 (1.37s)", cam: "폰 화면 클로즈업 고정", art: "tumgo-bag", title: "앱 확인 · 조치 (TG-4Q7)", visual: "TUMGO 앱에 가방 이미지와 봉인 코드 TG-4Q7, 「이상 감지」 경고와 조치 버튼을 탭한다.", audio: "VO 「핸드폰으로 신고를 눌렀어.」 · UI 탭음" },
      { idx: 34, cut: "CUT 35", seq: "S7 · 안심", start: 49.75, end: 50.67, time: "00:49.75–00:50.67 (0.92s)", cam: "현장 미디엄 고정", art: "tumgo-cover", title: "재확인", visual: "현우가 팔을 들어 다시 스마트워치를 본다.", audio: "현장음" },
      { idx: 35, cut: "CUT 36", seq: "S7 · 안심", start: 50.67, end: 52.50, time: "00:50.67–00:52.50 (1.83s)", cam: "워치 화면 클로즈업 고정", art: "tumgo-bag", title: "진행 상황 체크 완료", visual: "워치에 ✓ 수거 완료 · ✓ 세탁 완료 · ✓ 수선 완료 초록 체크가 순서대로 표시된다.", audio: "VO 「알아서 잘 진행되고 있다고.」 · 확인음" },
      { idx: 36, cut: "CUT 37", seq: "S7 · 안심", start: 52.50, end: 54.08, time: "00:52.50–00:54.08 (1.58s)", cam: "현장 미디엄 고정", art: "tumgo-cover", title: "안심 미소", visual: "현우가 워치를 보며 안도하는 미소로 표정을 푼다.", audio: "음악 리듬 정리" },
      { idx: 37, cut: "CUT 38", seq: "S8 · 후일담", start: 54.08, end: 55.54, time: "00:54.08–00:55.54 (1.46s)", cam: "미디엄 정면 고정", art: "tumgo-life", title: "카페 — 후일담", visual: "낮의 카페. 흰 티셔츠 차림의 현우가 친구에게 그동안의 일을 이야기한다 (영상 전체가 회상이었음이 드러남).", audio: "VO 「안심했어. 하루도 안 지나서」 · 카페 앰비언스" },
      { idx: 38, cut: "CUT 39", seq: "S8 · 후일담", start: 55.54, end: 56.42, time: "00:55.54–00:56.42 (0.88s)", cam: "클로즈업 고정", art: "tumgo-life", title: "세탁 결과 (흰 티셔츠)", visual: "커피 얼룩이 완벽히 사라진 새하얀 티셔츠를 클로즈업으로 보여준다.", audio: "VO 「가방이 집 앞에 와 있더라니까.」" },
      { idx: 39, cut: "CUT 40", seq: "S8 · 후일담", start: 56.42, end: 57.17, time: "00:56.42–00:57.17 (0.75s)", cam: "디테일 클로즈업 고정", art: "tumgo-life", title: "수선 결과 (청바지 패치)", visual: "찢어졌던 청바지 무릎의 깔끔한 수선 패치. 현우가 손으로 그 위를 쓸어내린다.", audio: "천 마찰 · 카페 앰비언스" },
      { idx: 40, cut: "CUT 41", seq: "S9 · 브랜드", start: 57.17, end: 58.12, time: "00:57.17–00:58.12 (0.95s)", cam: "문 앞 와이드 고정", art: "tumgo-hallway", title: "밤의 빈 현관", visual: "밤의 현관 앞. 문 앞이 비어 있고 골목 야경이 보인다.", audio: "야간 앰비언스 전환" },
      { idx: 41, cut: "CUT 42", start: 58.12, end: 62.04, seq: "S9 · 브랜드", time: "00:58.12–01:02.04 (3.92s)", cam: "고정 로고 2D 모션", art: "tumgo-bag", title: "엔드카드 (TUMGO®)", visual: "문 앞으로 들어오는 로봇 위에 TUMGO 로고와 「문 앞에 두세요. / 나머지는 틈GO가.」 카피가 올라오고 블랙으로 정리된다.", audio: "VO 「문 앞에 두세요. 나머지는 틈GO가.」 · 페이드 아웃" }
    ];



/* ==================== works.js ==================== */
;/* 작품 목록. 새 작품을 추가할 때는 이 배열에 한 덩어리를 더 넣으면 됩니다.
   첫 화면의 참여 카드, 왼쪽 작품 바로가기, 두 번째 화면의 작품 띠, 첫 화면 티저가 모두 이 목록으로 만들어집니다.
   tone: 'butter'(밝은 색) 또는 'night'(어두운 색). play가 없는 작품은 참여 링크 없이 영상만 연결됩니다.
   words: 첫 화면에 흩어지는 단어. 첫 단어가 가장 크게 나옵니다.
   font: 이 작품 단어와 제목에 쓰는 글꼴. collect: 첫 화면 담기 게임의 그릇(lunchbox 또는 bag)과 다 담았을 때 나오는 창의 문구. */
window.WORKS = [
  {
    id: 'memory', title: '반찬통의 왕복', tone: 'butter',
    words: ['반찬통', '1999', '계란말이', '2026', '엄마', '설거지'],
    wordItems: [
      { label: '반찬통', img: 'assets/v914/mem-box.webp', code: '' },
      { label: '1999', img: 'assets/v914/mem-1999.webp', code: '' },
      { label: '계란말이', img: 'assets/v914/mem-egg.webp', code: '' },
      { label: '2026', img: 'assets/v914/mem-2026.webp', code: '' },
      { label: '엄마', img: 'assets/v914/mem-mom.webp', code: '' },
      { label: '설거지', img: 'assets/v914/mem-wash.webp', code: '' }
    ],
    font: '"Pretendard Variable", Pretendard, sans-serif',
    collect: { box: 'lunchbox', icon: 'assets/v96/lunch-target.webp', name: '락앤락 반찬통', hint: '반찬통 오브젝트를 담아 주세요', wrong: '이건 반찬통에 안 들어가요', done: '반찬통이 다 찼어요', text: '1999년 소풍 돗자리에 앉아 엄마가 싸 준 반찬통을 열어 보세요.' },
    kind: '락앤락 비공식 브랜드 필름', runtime: '1분 23초', cuts: '19컷',
    line: '엄마가 채워 보내던 반찬통이, 27년 만에 아들의 손으로 채워져 돌아온다.',
    navMeta: ['1999, 2007, 2026', '1분 23초'],
    facts: [['무엇', '락앤락 비공식 브랜드 필름'], ['시대', '1999 도트, 2007 3D, 2026 실사'], ['길이', '1분 23초, 19컷']],
    teaser: 'assets/previews/memory-teaser.mp4', poster: 'assets/memory-cover.webp',
    play: { href: 'picnic.html', label: '소풍 체험하러 가기 (새 화면)', note: '돗자리에 앉아 반찬통 열기', thumb: 'assets/memory-pixel.webp' },
    scenes: [['assets/memory-pixel.webp', '1999년, 어린 시절'], ['assets/memory-3d.webp', '2007년, 학창 시절'], ['assets/memory-reality.webp', '2026년, 어른이 된 아들']]
  },
  {
    id: 'tumgo', title: '틈GO', tone: 'night',
    words: ['틈GO', '문 앞', '빨래', '수선', '배달'],
    wordItems: [
      { label: '틈GO', img: 'assets/v914/tg-robot.webp', code: '' },
      { label: '문 앞', img: 'assets/v914/tg-door.webp', code: '' },
      { label: '빨래', img: 'assets/v914/tg-laundry.webp', code: '' },
      { label: '수선', img: 'assets/v914/tg-mend.webp', code: '' },
      { label: '배달', img: 'assets/v914/tg-deliver.webp', code: '' }
    ],
    font: '"Pretendard Variable", Pretendard, sans-serif',
    collect: { box: 'bag', icon: 'assets/v96/bag-target.webp', name: '틈GO 수거 가방', hint: '틈GO 오브젝트를 담아 주세요', wrong: '이건 수거 가방에 안 들어가요', done: '수거 신청 완료', text: '현우의 원룸에서 빨래 다섯 개를 찾아 수거를 맡겨 보세요.' },
    kind: '가상의 빨래·수선 수거 서비스 광고', runtime: '약 1분', cuts: '42컷',
    line: '늦은 퇴근길 계단에서 처음 마주친 배송 로봇.',
    navMeta: ['문 앞의 로봇', '약 1분'],
    facts: [['무엇', '가상의 빨래·수선 수거 서비스 광고'], ['주인공', '김현우, 31세, 촬영 현장 스태프'], ['길이', '약 1분, 42컷']],
    teaser: 'assets/previews/tumgo-teaser.mp4', poster: 'assets/tumgo-cover.webp',
    play: { href: 'room.html', label: '현우방 체험하러 가기 (새 화면)', note: '빨래를 모아 문 앞에 두기', thumb: 'assets/tumgo-life.webp' },
    scenes: [['assets/tumgo-cover.webp', '계단에서의 조우'], ['assets/tumgo-life.webp', '밀린 빨래 앞의 고민'], ['assets/tumgo-hallway.webp', '문 앞에서의 수거']]
  }
];


/* ==================== works-render.js ==================== */
;/* works.js 목록으로 첫 화면 단어·목록, 왼쪽 바로가기, 작품 목록 화면, 티저 목록을 만든다. site.js보다 먼저 실행된다. */
(()=>{const W=window.WORKS||[];if(!W.length)return;
  const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const fontOf=w=>w.font?` style="--work-font:${esc(w.font)}"`:'';
  // 첫 화면: 흩어진 오브젝트 카드 (작업 소스·레퍼런스 이미지 + 단어 + 우주 유영/꿈틀거림 모션)
  const words=document.getElementById('vh-words');
  if(words){W.forEach(w=>{
    const items=w.wordItems||(w.words||[w.title]).map((t,i)=>({label:t,img:w.poster,code:`#0${i+1}`}));
    items.forEach((item,k)=>{
      const t=item.label,img=item.img||w.poster,code=item.code||`#0${k+1}`;
      const b=el('button',`vh-word keep-motion tone-${w.tone}${k===0?' is-key':''}`);
      b.type='button';b.dataset.film=w.id;b.dataset.word=t;
      if(w.font)b.style.setProperty('--work-font',w.font);
      b.setAttribute('aria-label',`${t}, ${w.title}`);
      b.innerHTML=`<span class="vw-card"><span class="vw-thumb"><img src="${esc(img)}" alt="" draggable="false" loading="eager"><span class="vw-code">${esc(code)}</span></span><span class="vw-label">${esc(t)}</span></span>`;
      words.append(b);
    });
  })}
  // 첫 화면: 작품마다 오브젝트를 담는 기업형 일러스트 아이콘 그릇 (Nano Banana 2.1 기반)
  const ART={
    lunchbox:`<div class="bin-visual bin-svg">
      <div class="bin-halo"></div>
      <div class="bin-lid bg-mouth"><img class="bin-img" src="assets/v96/lunch-target.webp" alt="락앤락 반찬통 일러스트 아이콘" draggable="false"></div>
      <div class="bin-slots" aria-hidden="true"><span class="f f1"></span><span class="f f2"></span><span class="f f3"></span><span class="f f4"></span><span class="f f5"></span><span class="f f6"></span></div>
    </div>`,
    bag:`<div class="bin-visual bin-svg">
      <div class="bin-halo"></div>
      <div class="bin-body bg-mouth"><img class="bin-img" src="assets/v96/bag-target.webp" alt="틈GO 수거 가방 일러스트 아이콘" draggable="false"></div>
      <div class="bin-slots" aria-hidden="true"><span class="f f1"></span><span class="f f2"></span><span class="f f3"></span><span class="f f4"></span><span class="f f5"></span></div>
    </div>`};
  const bins=document.getElementById('vh-bins');
  if(bins){W.filter(w=>w.collect).forEach(w=>{const n=(w.words||[w.title]).length;const d=el("div",`vh-bin keep-motion bin-${w.collect.box}`);d.dataset.tone=w.tone;d.dataset.film=w.id;d.dataset.total=n;if(w.font)d.style.setProperty('--work-font',w.font);
    d.innerHTML=`${ART[w.collect.box]||''}<p class="bin-name">${esc(w.collect.name)} <span class="bin-count"><b>0</b>/${n}</span></p><p class="bin-say" aria-live="polite"></p>`;bins.append(d)})}
  // 첫 화면: 다 담으면 열리는 작품 화면 (그릇이 있던 절반을 채운다)
  const unlock=document.getElementById('vh-unlock');
  if(unlock){W.filter(w=>w.collect).forEach(w=>{const a=el('article',`vu-panel keep-motion row-${w.tone}`);a.dataset.film=w.id;if(w.font)a.style.setProperty('--work-font',w.font);a.setAttribute('aria-label',`${w.title} 열림`);
    a.innerHTML=`<button type="button" class="vu-media" data-open="${w.id}" aria-label="${esc(w.title)} 광고 영상 보기"><video muted loop playsinline preload="none" poster="${esc(w.poster)}" data-src="${esc(w.teaser||'')}"></video></button>
      <h2 class="vu-title">${esc(w.title)}</h2><p class="vu-line">${esc(w.line)}</p>
      <div class="vu-actions">${w.play?`<a class="btn vu-try" data-film="${w.id}" href="${esc(w.play.href)}"><span class="vu-try-label">${esc(w.play.label.replace(' (새 화면)',''))}</span><span class="vu-try-arrow" aria-hidden="true">→</span></a>`:''}<button type="button" class="btn btn--secondary vu-film" data-open="${w.id}">광고 영상 보기</button><a class="btn btn--secondary" href="#${esc(w.id)}" data-glide>제작 이야기</a><button type="button" class="btn--text vu-again">다시 담기</button></div>`;unlock.append(a)})}
  // 첫 화면: 작품 목록과 들어가 보기 링크
  const list=document.getElementById('vh-films');
  if(list){W.forEach(w=>{const li=el("li","vh-film keep-motion");li.dataset.tone=w.tone;li.dataset.film=w.id;
    if(w.font)li.style.setProperty("--work-font",w.font);li.innerHTML=`<button type="button" class="vh-film-name" data-open="${w.id}">${esc(w.title)}</button><span class="vh-film-meta">${esc(w.runtime)}</span>${w.play?`<a class="vh-film-play" href="${esc(w.play.href)}">${esc(w.play.label)}</a>`:''}`;list.append(li)})}
  // 첫 화면 티저 목록
  const v=document.querySelector('.ib-video');if(v)v.dataset.list=W.map(w=>w.teaser).filter(Boolean).join(',');
  // 왼쪽 바로가기
  const nav=document.getElementById('film-index-films');
  if(nav){W.forEach(w=>{const a=el('a','fi-film');a.href='#'+w.id;a.dataset.film=w.id;a.innerHTML=`<span class="fi-name">${esc(w.title)}</span><span class="fi-meta">${w.navMeta.map(esc).join('<br>')}</span>`;nav.append(a)})}
  const navPlay=document.getElementById('film-index-play');
  if(navPlay){W.filter(w=>w.play).forEach(w=>{const a=el('a','fi-link fi-play');a.href=w.play.href;a.textContent=w.play.label.replace(/ 보기$/,'');navPlay.append(a)})}
  // 두 번째 화면: 작품 목록. 한 줄에 한 작품, 고른 줄만 작품 색으로 켜진다
  const idx=document.getElementById('index-bands');
  if(idx){idx.style.setProperty('--n',W.length);W.forEach((w,k)=>{const row=el('article',`v8-row keep-motion row-${w.tone}${k===0?' is-on':''}`);row.dataset.film=w.id;if(w.font)row.style.setProperty('--work-font',w.font);
    row.innerHTML=`<div class="vr-head"><h3><a class="vr-title" href="#${w.id}" data-glide>${esc(w.title)}</a></h3><p class="vr-line">${esc(w.line)}</p><dl class="vr-facts">${w.facts.map(([a,b])=>`<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl></div>
      <div class="vr-scenes" aria-label="${esc(w.title)} 장면으로 이동">${w.scenes.map(([src,cap],n)=>`<button type="button" class="hs-scene keep-motion" data-go="${w.id}:${n}"><img src="${esc(src)}" alt=""><span>${esc(cap)}</span></button>`).join('')}</div>`;idx.append(row)})}
})();


/* ==================== site.js ==================== */
;/* Film portfolio — dependency-free interactions, 2026. */
(() => {
  'use strict';
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  // 이 사이트의 모션은 작품 표현의 일부라 OS의 '애니메이션 효과 끄기' 설정과 상관없이 재생한다.
  const prefersReducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('js');
  const projectData = {
    memory: {name:'반찬통의 왕복', number:'FILM 02 / THE RETURN',cuts: MEMORY_CUTS, duration:82.8, color:'#96a7c6', note:'1999 도트 → 2007 3D → 2026 실사. 시대가 바뀌어도 반찬통은 화면의 같은 자리에 두었고, 잠그는 소리는 칩튠에서 실제 녹음으로 바꿔 갔습니다.'},
    tumgo: {name:'틈GO (TUMGO)', number:'FILM 03 / TUMGO',cuts:TUMGO_CUTS,duration:62.04,color:'#a8e7b8',note:'서울의 야간 계단, 현관, 4족 서비스 로봇. 인물과 장소가 컷마다 달라지지 않는지 계속 확인했고, 로봇의 걸음, QR 스캔, 가방 싣기는 컷을 나눠 만들었습니다.'},
    team: {name:'비상구',cuts:[]},
    reel: {name:'CG Demo Reel',cuts:[]}
  };
  let currentFilm='memory', currentCut=0;
  // Public film URLs are configured in video-config.js (never put a Blob token here).
  const configured=window.PORTFOLIO_VIDEO_URLS||{};
  const videoState = Object.fromEntries(Object.keys(projectData).map(key => [
    key, {url: configured[key] || null, name: projectData[key].name}
  ]));
  const dialog=$('#screening-dialog'),video=$('#screen-video');
  const fmt=t=>{const m=Math.floor(t/60),s=Math.floor(t%60),d=Math.floor((t%1)*10);return `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}.${d}`};
  const escapeHTML = s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  /* Direct image exploration: pointer position selects 1999/2007/2026 or each TUMGO beat.
     Crossfades use a real F9-like ease-in-out curve in CSS, never hard timed cuts. */
  const captions={
    memory:['1999년, 소풍 가는 날','2007년, 교실의 점심','2026년, 돌려주는 반찬통'],
    tumgo:['계단에서 처음 만난 로봇','밀린 빨래 앞의 현우','문 앞 수거']
  };
  const stages={};
  function setStage(key,n){
    const stage=stages[key];if(!stage)return;
    const index=((n%stage.slides.length)+stage.slides.length)%stage.slides.length;
    stage.slides.forEach((el,i)=>el.classList.toggle('is-active',i===index));stage.index=index;
    const cap=$(`#${key}-stage-caption`);if(cap)cap.textContent=captions[key][index];
    $$('.stage-zone',stage.el).forEach((z,i)=>z.classList.toggle('is-on',i===index));
    if(key==='memory')$$('[data-era]').forEach(b=>b.classList.toggle('is-selected',Number(b.dataset.era)===index));
    if(key==='tumgo')$$('[data-tumgo-beat]').forEach(b=>b.classList.toggle('is-on',Number(b.dataset.tumgoBeat)===index));
  }
  $$('.motion-stage').forEach(stage=>{
    const key=stage.dataset.motion;
    stages[key]={el:stage,slides:$$('.stage-layer',stage),index:0};
    if(prefersReducedMotion)return;
    stage.addEventListener('pointerenter',()=>stage.classList.add('is-moving'));
    stage.addEventListener('pointerleave',()=>{stage.classList.remove('is-moving');stage.style.removeProperty('--image-shift-x');stage.style.removeProperty('--image-shift-y');});
    stage.addEventListener('pointermove',e=>{
      if(matchMedia('(pointer:coarse)').matches||$(`[data-quicklook="${key}"]`)?.hidden===false)return;
      const r=stage.getBoundingClientRect(),u=Math.max(0,Math.min(.999,(e.clientX-r.left)/r.width));
      setStage(key,Math.floor(u*3));
      stage.style.setProperty('--image-shift-x',`${(u-.5)*1.8}%`);
      stage.style.setProperty('--image-shift-y',`${((e.clientY-r.top)/r.height-.5)*1.3}%`);
    },{passive:true});
  });
  /* 호버 프리뷰: 커서가 올라간 구간의 3초 영상을 gif처럼 반복 재생 */
  $$('.motion-stage').forEach(stage=>{
    const vids=$$('.zone-video',stage);if(!vids.length||matchMedia('(hover:none)').matches)return;
    let live=-1;
    const play=i=>{
      if(i===live)return;live=i;
      vids.forEach((v,n)=>{
        if(n===i){v.currentTime=0;const p=v.play();if(p)p.catch(()=>{});v.classList.add('is-live')}
        else{v.classList.remove('is-live');setTimeout(()=>{if(!v.classList.contains('is-live'))v.pause()},500)}
      });
    };
    const stop=()=>{live=-1;vids.forEach(v=>{v.classList.remove('is-live');setTimeout(()=>{if(!v.classList.contains('is-live'))v.pause()},500)})};
    stage.addEventListener('pointerenter',()=>vids.forEach(v=>{if(v.preload!=='auto'){v.preload='auto';v.load()}}));
    stage.addEventListener('pointermove',e=>{
      const key=stage.dataset.motion;if($(`[data-quicklook="${key}"]`)?.hidden===false){stop();return}
      const r=stage.getBoundingClientRect();play(Math.min(2,Math.floor((e.clientX-r.left)/r.width*3)));
    },{passive:true});
    stage.addEventListener('pointerleave',stop);
    $$('[data-peek]',stage).forEach(b=>b.addEventListener('click',stop));
  });
  $$('[data-era]').forEach(btn=>btn.addEventListener('click',()=>setStage('memory',Number(btn.dataset.era))));
  // V9.1 양방향 연동: 틈GO 01/02/03 버튼 클릭/호버 시 좌측 화면 즉각 동기화 및 영상 재생
  const tumgoStage = document.querySelector('.tumgo-art');
  const tumgoBeatBtns = $$('[data-tumgo-beat]');
  
  function applyTumgoBeat(idx, playVideo = true) {
    if(!stages.tumgo && tumgoStage) {
      stages.tumgo = { el: tumgoStage, slides: $$('.stage-layer', tumgoStage), index: 0 };
    }
    setStage('tumgo', idx);
    tumgoBeatBtns.forEach(b => b.classList.toggle('is-on', Number(b.dataset.tumgoBeat) === idx));
    
    if(tumgoStage) {
      tumgoStage.classList.add('is-active-zone');
      $$('.stage-zone', tumgoStage).forEach((z, i) => z.classList.toggle('is-on', i === idx));
      
      const vids = $$('.zone-video', tumgoStage);
      vids.forEach((v, n) => {
        if(n === idx && playVideo) {
          if(v.preload !== 'auto') { v.preload = 'auto'; v.load(); }
          v.currentTime = 0;
          const p = v.play();
          if(p) p.catch(() => {});
          v.classList.add('is-live');
        } else {
          v.classList.remove('is-live');
          v.pause();
        }
      });
      
      // 촉각 피드백 펄스
      tumgoStage.classList.remove('is-switched');
      void tumgoStage.offsetWidth;
      tumgoStage.classList.add('is-switched');
    }
  }

  tumgoBeatBtns.forEach(btn => {
    const idx = Number(btn.dataset.tumgoBeat);
    btn.addEventListener('pointerenter', () => applyTumgoBeat(idx, true));
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      applyTumgoBeat(idx, true);
    });
  });

  /* Five-second actual video previews rendered from the user's existing photo assets.
     Not misrepresented as finished footage. Replacing assets/previews/*.mp4 with real 5s footage is supported. */
  let activePeek=null;
  function closePeek(){
    if(!activePeek)return;
    const q=activePeek, v=$('video',q), bar=$('.quicklook-progress span',q);
    v.pause();q.classList.remove('is-playing');activePeek=null;
    setTimeout(()=>{if(!q.classList.contains('is-playing')){q.hidden=true;v.currentTime=0;bar.style.width='0%';}},600);
  }
  function openPeek(key){
    closePeek();const q=$(`[data-quicklook="${key}"]`),v=$('video',q);
    if(!q)return;
    q.hidden=false;activePeek=q;v.currentTime=0;
    requestAnimationFrame(()=>q.classList.add('is-playing'));
    v.play().catch(()=>{closePeek();openFilm(key,'watch',0)});
  }
  $$('[data-peek]').forEach(btn=>btn.addEventListener('click',e=>{e.stopPropagation();openPeek(btn.dataset.peek)}));
  $$('[data-close-peek]').forEach(btn=>btn.addEventListener('click',e=>{e.stopPropagation();closePeek()}));
  $$('.quicklook video').forEach(v=>{
    v.addEventListener('timeupdate',()=>{const q=v.closest('.quicklook');const bar=$('.quicklook-progress span',q);bar.style.width=`${Math.min(100,Math.max(0,v.currentTime/5*100))}%`;if(v.currentTime>=5)closePeek()});
    v.addEventListener('ended',closePeek);
  });

  /* Pointer depth with restraint: no jump on pointer leave, eased via CSS. */
  const heroArt=$('.hero-art');
  if(heroArt&&!prefersReducedMotion&&matchMedia('(pointer:fine)').matches){
    heroArt.addEventListener('pointermove',e=>{
      const r=heroArt.getBoundingClientRect(),x=((e.clientX-r.left)/r.width-.5)*13,y=((e.clientY-r.top)/r.height-.5)*10;
      $$('.hero-sheet img',heroArt).forEach((im,i)=>{im.style.setProperty('--shift-x',`${x*(i===0?1:-.6)}px`);im.style.setProperty('--shift-y',`${y*(i===0?1:-.6)}px`)});
    },{passive:true});
    heroArt.addEventListener('pointerleave',()=>$$('.hero-sheet img',heroArt).forEach(im=>{im.style.removeProperty('--shift-x');im.style.removeProperty('--shift-y')}));
  }
  /* Easy Ease entrance (velocity decays): fade/blur/translation, with native scrolling preserved. */
  if('IntersectionObserver' in window&&!prefersReducedMotion){
    const obs=new IntersectionObserver(entries=>entries.forEach(e=>{
      if(e.isIntersecting){e.target.classList.add('is-visible');obs.unobserve(e.target)}
    }),{threshold:.10,rootMargin:'0px 0px -25px 0px'});
    $$('.reveal').forEach(el=>obs.observe(el));
  }else{$$('.reveal').forEach(el=>el.classList.add('is-visible'))}

  /* Scroll-linked cinematic parallax. requestAnimationFrame + exponential damping
     are equivalent to easing the scroll keyframes instead of making them linear.
     No external font/JS libraries and respects reduced motion. */
  const interlude=$('.interlude'), breath=$('.interlude-quote');
  const trackedStages=$$('.motion-stage');let scrollTarget=scrollY,scrollSmoothed=scrollY,animating=false;
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  function animateScroll(){
    if(prefersReducedMotion){animating=false;return}
    scrollSmoothed+=(scrollTarget-scrollSmoothed)*.085;
    const delta=scrollSmoothed-scrollTarget;
    const adjusted=scrollY+delta;
    trackedStages.forEach(stage=>{
      const top=stage.getBoundingClientRect().top+scrollY;
      const pos=clamp((innerHeight*.5 - (top+stage.offsetHeight*.5-adjusted))/(innerHeight*.7+stage.offsetHeight*.5),-1,1);
      stage.style.setProperty('--poster-scroll-y',`${(pos*15).toFixed(2)}px`);
      // Scroll-to-cinema: the three real stills change progressively while scrolling.
      // Mouse exploration overrides this while the visitor is directly interacting.
      const visibleProgress=clamp((innerHeight-(top-adjusted))/(innerHeight+stage.offsetHeight),0,.999);
      const key=stage.dataset.motion;
      if(!stage.classList.contains('is-moving')&&!stages[key]?.pinned&&$(`[data-quicklook="${key}"]`)?.hidden!==false){
        setStage(key,Math.floor(visibleProgress*3));
      }
    });
    if(interlude&&breath){const top=interlude.getBoundingClientRect().top+scrollY;
    const mid=top+interlude.offsetHeight/2-adjusted;
    const normalized=clamp((innerHeight/2-mid)/(innerHeight*.7),-1,1);
    breath.style.setProperty('--breath-y',`${(-normalized*30).toFixed(2)}px`);
    breath.style.setProperty('--breath-opacity',String((1-Math.abs(normalized)*.13).toFixed(3)));}
    const max=document.documentElement.scrollHeight-innerHeight;
    $('#reading-progress').style.width=`${max>0?clamp(scrollY/max*100,0,100):0}%`;
    if(Math.abs(scrollTarget-scrollSmoothed)>0.2){requestAnimationFrame(animateScroll)}else animating=false;
  }
  function scheduleScroll(){scrollTarget=scrollY;if(!animating){animating=true;requestAnimationFrame(animateScroll)}}
  addEventListener('scroll',scheduleScroll,{passive:true});
  addEventListener('resize',scheduleScroll,{passive:true});
  scheduleScroll();

  /* ===== Screening room (V5.2): one film, one player, quiet details ===== */
  const filmInfo={
    memory:{
      number:'두 번째 작품', next:'tumgo', nextLabel:'틈GO 광고 영상 보기',
      poster:'assets/memory-cover.webp',
      logline:'엄마가 채워 보내던 반찬통이, 27년 만에 아들의 손으로 채워져 돌아온다.',
      synopsis:'1999년은 도트, 2007년은 3D, 2026년은 실사로 만들었다. 그림은 바뀌어도 반찬통은 같은 통이다. 엄마가 채우던 그 통을 마지막에는 아들이 채워서 돌려준다.',
      meta:[['형식','브랜드 필름 (락앤락 비공식, 교육용)'],['러닝타임','1분 23초'],['제작','2026, 기획·연출·편집 정재환'],['기획','장면·대사·소리를 적은 제작 기준서 13쪽'],['이미지','GPT Image'],['영상','Seedance 2.5'],['소리','ElevenLabs v3 (대사·나레이션), Suno (음악), Mirelo (효과음)'],['편집·합성','After Effects (도트 애니메이션, 전환, 타이포), Photoshop (도트 원화 정리), Premiere Pro (편집, 색, 믹스)']],
      chapters:[['고지',0,3],['1999 기억',3,19.2],['전환',19.2,26.5],['2007 성장',26.5,47.6],['전환',47.6,50.4],['2026 현실',50.4,75.6],['엔딩',75.6,82.8]]
    },
    tumgo:{
      number:'세 번째 작품', next:'team', nextLabel:'비상구 영상 보기',
      poster:'assets/tumgo-cover.webp',
      logline:'문 앞에 두세요. 나머지는 틈GO가.',
      synopsis:'늦은 퇴근길 계단에서 처음 마주친 배송 로봇. 빨래와 수선할 옷을 문 앞에 내놓으면 로봇이 가져갔다가 다시 가져다주는 가상의 서비스 광고다.',
      meta:[['형식','서비스 광고 (가상 서비스)'],['러닝타임','약 1분'],['제작','2026, 기획·연출·편집 정재환'],['주인공','김현우, 31세, 촬영 현장 스태프'],['기획','GPT · 시나리오와 콘티'],['영상','Google Flow (Veo 3.1) · Kling · Seedance, 스마트워치 장면은 Runway'],['소리','ElevenLabs · 내레이션 소스'],['편집·합성','Premiere Pro · 요일 자막 마스크와 수동 트래킹']],
      chapters:null
    },
    team:{
      number:'네 번째 작품', next:'reel', nextLabel:'CG Demo Reel 영상 보기',
      poster:'assets/team/poster.webp',
      logline:'3인 팀 프로젝트 · Meta Quest 3·3S 비공식 광고 · 1분 34초',
      meta:[], chapters:null
    },
    reel:{
      number:'첫 번째 작품', next:'memory', nextLabel:'반찬통의 왕복 광고 영상 보기',
      poster:'assets/v109/thumb-reel.webp',
      logline:'스튜디오더블유바바 Final·Rendering · 2014–2026 · 1분 48초',
      meta:[], chapters:null
    }
  };
  const chapEl=$('#sc-chapters');
  const fmtShort=t=>`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')}`;
  function seekTo(t){
    if(!videoState[currentFilm].url||video.hidden)return;
    const go=()=>{video.currentTime=Math.min(t,Math.max(0,(video.duration||t)-.05));};
    video.readyState>=1?go():video.addEventListener('loadedmetadata',go,{once:true});
  }
  function renderChapters(){
    const f=filmInfo[currentFilm];chapEl.replaceChildren();
    const ch=f.chapters;chapEl.hidden=!ch;
    if(!ch)return;
    const total=ch[ch.length-1][2];
    ch.forEach(([name,a,b])=>{
      const btn=document.createElement('button');btn.type='button';btn.className='sc-chap';
      btn.style.flexGrow=String(b-a);btn.dataset.start=a;btn.dataset.end=b;
      btn.innerHTML=`<span class="sc-chap-name">${escapeHTML(name)}</span><span class="sc-chap-track"><span class="sc-chap-fill"></span></span><span class="sc-chap-time">${fmtShort(a)}</span>`;
      btn.addEventListener('click',()=>{seekTo(a);video.play().catch(()=>{});});
      chapEl.append(btn);
    });
    chapEl.dataset.total=total;
  }
  function updateChapters(t){
    $$('.sc-chap',chapEl).forEach(b=>{
      const a=+b.dataset.start,e=+b.dataset.end,p=Math.max(0,Math.min(1,(t-a)/(e-a)));
      b.classList.toggle('is-now',t>=a&&t<e);
      b.querySelector('.sc-chap-fill').style.transform=`scaleX(${p})`;
    });
  }
  function renderCuts(){
    const p=projectData[currentFilm],f=filmInfo[currentFilm],list=$('#sc-cut-list');list.replaceChildren();
    const timed=!!f.chapters;
    $('#sc-cuts').hidden=p.cuts.length===0;
    if(!p.cuts.length)return;
    p.cuts.forEach(c=>{
      const li=document.createElement('li');
      li.innerHTML=`<button type="button"${timed?'':' disabled'}><span class="sc-cut-time">${timed?fmtShort(c.start):''}</span><span class="sc-cut-no">${escapeHTML(c.cut)}</span><span class="sc-cut-body"><strong>${escapeHTML(c.title)}</strong><small>${escapeHTML(c.visual)}</small></span></button>`;
      if(timed)li.firstElementChild.addEventListener('click',()=>{seekTo(c.start);video.play().catch(()=>{});$('.sc-stage').scrollIntoView({behavior:prefersReducedMotion?'auto':'smooth',block:'start'});});
      list.append(li);
    });
    $('#sc-cuts-count').textContent=`${p.cuts.length}컷`;
    $('#sc-cut-note').textContent=timed?'컷을 누르면 그 장면부터 재생됩니다.':'이 목록은 기획 단계의 컷 기준이라 컷 시간은 표시하지 않습니다.';
  }
  function renderInfo(){
    const f=filmInfo[currentFilm];
    $('#sc-number').textContent=f.number;$('#sc-title').textContent=projectData[currentFilm].name;
    $('#sc-logline').textContent=f.logline;$('#sc-synopsis').textContent=f.synopsis||'';
    $('#sc-synopsis').hidden=!f.synopsis;$('#sc-meta').hidden=!f.meta.length;
    $('#sc-next-label').textContent=f.nextLabel;$('#sc-poster-img').src=f.poster;video.poster=f.poster;
    $('#sc-meta').innerHTML=f.meta.map(([k,v])=>`<div><dt>${escapeHTML(k)}</dt><dd>${escapeHTML(v)}</dd></div>`).join('');
    dialog.dataset.film=currentFilm;
  }
  const statusEl=$('#player-status');
  function connectMediaIfNeeded(){
    const state=videoState[currentFilm];
    video.pause();
    if(!state.url){video.removeAttribute('src');video.load();video.hidden=true;$('#sc-poster').hidden=false;statusEl.textContent='영상 준비 중입니다';return}
    $('#sc-poster').hidden=false;statusEl.textContent='영상을 불러오는 중입니다';
    video.preload=currentFilm==='reel'?'none':'metadata';
    video.src=state.url;video.load();
    video.onloadeddata=()=>{video.hidden=false;$('#sc-poster').hidden=true;};
    video.onerror=()=>{
      const code=video.error&&video.error.code;
      const why={2:'네트워크 문제로 영상을 받지 못했습니다',3:'영상을 해독하지 못했습니다',4:'영상 주소를 찾지 못했습니다'}[code]||'영상을 재생할 수 없습니다';
      console.warn('[portfolio video]',currentFilm,state.url,video.error);
      video.hidden=true;$('#sc-poster').hidden=false;statusEl.textContent=`${why} (오류 ${code??'-'})`;
    };
  }
  function openFilm(key,tab='watch',cut=0){
    closePeek();currentFilm=key;currentCut=cut;
    renderInfo();renderChapters();renderCuts();updateChapters(0);
    $('#sc-cuts').open=(tab==='making'||tab==='cuts');
    connectMediaIfNeeded();
    const sc=dialog.querySelector('.sc'),wasOpen=dialog.open;
    if(!wasOpen){dialog.classList.remove('is-in');dialog.showModal()}
    // 컷 아카이브: 시트가 올라오기 전에 아카이브 위치로 맞춰 두어, 올라올 때 바로 아카이브가 보이게 한다
    const toCuts=()=>{const t=$('#sc-cuts');sc.scrollTop=(tab==='making'||tab==='cuts')?Math.max(0,t.offsetTop-80):0};
    toCuts();requestAnimationFrame(()=>{toCuts();requestAnimationFrame(()=>dialog.classList.add('is-in'))});
    const c=projectData[key].cuts[cut];if(cut&&c&&filmInfo[key].chapters)seekTo(c.start);
  }
  let closing=0;
  function closeFilm(){if(!dialog.open)return;video.pause();dialog.classList.remove('is-in');clearTimeout(closing);closing=setTimeout(()=>{if(!dialog.classList.contains('is-in'))dialog.close()},700)}
  dialog.addEventListener('cancel',e=>{e.preventDefault();closeFilm()});
  $('#close-modal').addEventListener('click',closeFilm);
  dialog.addEventListener('click',e=>{if(e.target===dialog)closeFilm()});
  dialog.addEventListener('close',()=>video.pause());
  $('#switch-film').addEventListener('click',()=>openFilm(filmInfo[currentFilm].next));
  $$('[data-open]').forEach(b=>b.addEventListener('click',()=>{
    if(b.classList.contains('header-screening')){
      const tEl=$('#tumgo');
      if(tEl){const r=tEl.getBoundingClientRect();if(r.top<innerHeight*.55&&r.bottom>innerHeight*.2){openFilm('tumgo');return}}
    }
    openFilm(b.dataset.open);
    /* v13: 첫 화면 '▶ 영상 보기'는 누르는 즉시 소리와 함께 재생한다(누른 동작 안에서 부르므로 자동재생 제한에 걸리지 않는다) */
    if(true){/* v14: 어느 '영상 보기' 버튼이든 누르면 소리와 함께 바로 재생 */video.muted=false;const p=video.play();if(p)p.catch(()=>{});}
  }));
  $$('[data-open-notes]').forEach(b=>b.addEventListener('click',()=>openFilm(b.dataset.openNotes,'making')));
  $$('[data-jump]').forEach(b=>b.addEventListener('click',()=>{const [key,n]=b.dataset.jump.split(':');openFilm(key,'watch',Number(n))}));
  $('#open-evaluator')?.addEventListener('click',()=>openFilm('memory','making'));
  video.addEventListener('timeupdate',()=>updateChapters(video.currentTime));
  /* Glide: SCROLL TO EXPLORE 클릭 시 AE Easy Ease처럼 천천히 출발해 천천히 멈추는 스크롤 */
  const headerH=()=>($('.site-header')?.offsetHeight||0);
  const easeIO=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
  let glideId=0;
  function glideTo(el){
    const start=scrollY,end=(el.id==='top'||el.tagName==='HEADER')?0:Math.max(0,el.getBoundingClientRect().top+scrollY-headerH()),dist=end-start;
    if(Math.abs(dist)<2)return;
    const dur=Math.min(1700,Math.max(1000,700+Math.abs(dist)*.45)),t0=performance.now(),id=++glideId;
    const stop=()=>{glideId++;removeEventListener('wheel',stop);removeEventListener('touchstart',stop)};
    addEventListener('wheel',stop,{passive:true,once:true});addEventListener('touchstart',stop,{passive:true,once:true});
    (function step(now){
      if(id!==glideId)return;
      const p=Math.min(1,(now-t0)/dur);scrollTo(0,start+dist*easeIO(p));
      if(p<1)requestAnimationFrame(step);else stop();
    })(t0);
  }
  window.__glideTo=glideTo;window.__openFilm=(k,t,c)=>openFilm(k,t,c);
  $$('a[data-glide]').forEach(a=>a.addEventListener('click',e=>{const t=$(a.getAttribute('href'));if(!t)return;e.preventDefault();glideTo(t)}));
  /* 작품 소개 화면: 들어올 때마다 모션그래픽 재생 */
  const intro=$('.section-intro');
  if(intro&&'IntersectionObserver' in window){
    new IntersectionObserver(es=>es.forEach(e=>{
      if(e.intersectionRatio>=.55)intro.classList.add('intro-play');
      else if(e.intersectionRatio<.05)intro.classList.remove('intro-play');
    }),{threshold:[0,.05,.55]}).observe(intro);
  }else if(intro)intro.classList.add('intro-play');

  /* ABOUT: 이메일 복사 */
  const copyBtn=$('#copy-mail');
  let copyReset;
  if(copyBtn)copyBtn.addEventListener('click',async()=>{
    const mail=$('#about-mail').textContent.trim();
    try{await navigator.clipboard.writeText(mail);copyBtn.textContent='복사됨';}
    catch(e){const r=document.createRange();r.selectNodeContents($('#about-mail'));const sel=getSelection();sel.removeAllRanges();sel.addRange(r);copyBtn.textContent='선택됨 · Ctrl+C';}
    clearTimeout(copyReset);
    copyReset=setTimeout(()=>copyBtn.textContent='주소 복사',1600);
  });
  /* 구간 표시: 스크롤 옆에 현재 위치 */
  const rail=$('#sec-rail');
  if(rail){
    const secs=[['#projects','처음'],['#hero','작품 목록'],['#memory','반찬통의 왕복'],['#memory-notes','반찬통 제작 노트'],['#tumgo','틈GO'],['#process','작업 노트'],['#about','소개']].map(([sel,label])=>({el:$(sel),label})).filter(x=>x.el);
    const ticks=$('#sr-ticks'),label=$('#sr-label');
    secs.forEach((x,i)=>{const li=document.createElement('li');const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',x.label);b.addEventListener('click',()=>glideTo(x.el));li.append(b);ticks.append(li)});
    let cur=-1;
    const update=()=>{
      const y=scrollY+innerHeight*.45;let idx=0;
      secs.forEach((x,i)=>{const t=i===0?0:x.el.getBoundingClientRect().top+scrollY;if(y>=t)idx=i});
      rail.classList.toggle('is-shown',scrollY>innerHeight*.3);
      if(idx!==cur){cur=idx;document.documentElement.style.setProperty('--sec-p',(idx/(secs.length-1)).toFixed(4));label.textContent=secs[idx].label;$$('li',ticks).forEach((l,i)=>l.classList.toggle('is-on',i===idx))}
    };
    addEventListener('scroll',update,{passive:true});addEventListener('resize',update);update();
  }

  /* STORIES 위치: '이야기.' 오른쪽 끝에서 한 글자 간격 띄워 같은 줄 높이에 둔다 */
  const ghost=$('.intro-ghost'),stmt=$('.intro-statement'),line2=$('.section-intro h2 .ln:nth-child(2)>span');
  function placeGhost(){
    if(!ghost||!stmt||!line2)return;
    // offset 값은 등장 애니메이션(transform)의 영향을 받지 않는다
    const gap=parseFloat(getComputedStyle(line2.closest('h2')).fontSize)*.22;
    let x=line2.offsetLeft+line2.offsetWidth+gap,y=line2.offsetTop+(line2.offsetHeight-ghost.offsetHeight)/2;
    for(let e=line2.offsetParent;e&&e!==stmt;e=e.offsetParent){x+=e.offsetLeft;y+=e.offsetTop}
    ghost.style.setProperty('--ghost-x',`${x}px`);ghost.style.setProperty('--ghost-y',`${y}px`);
  }
  placeGhost();addEventListener('resize',placeGhost);document.fonts&&document.fonts.ready.then(placeGhost);

  /* BEHIND THE FRAME: 드래그로 비교, 탭으로 장면 바꾸기 */
  const pairs={memory:[
    {b:'assets/making/m05-before.webp',a:'assets/making/m05-after.webp',l:'1999 도트',r:'2007 3D',start:50,cap:'같은 구도로 맞춘 도트 프레임과 3D 프레임. After Effects에서 도트를 픽셀 단위로 흩었다가 같은 자리의 3D로 모으고, 화면을 4:3에서 16:9로 넓혔습니다.'},
    {b:'assets/making/m18-before.webp',a:'assets/making/m18-after.webp',l:'합성 전 배경',r:'AE 타이포 합성',start:6,cap:'Seedance로 만든 글자 없는 엔딩 배경 위에, After Effects로 카피 세 줄과 밑줄, 워드마크를 나레이션 박자에 맞춰 올렸습니다. 왼쪽은 페이드 인 중인 프레임이라 조금 어둡습니다.'}]};
  $$('.mk-compare').forEach(box=>{
    const stage=$('.mk-stage',box),before=$('.mk-before',box),list=pairs[box.dataset.film]||[];
    let pos=50,drag=false;
    const set=p=>{pos=Math.max(0,Math.min(100,p));box.style.setProperty('--mk',pos+'%');stage&&stage.setAttribute('aria-valuenow',String(Math.round(pos)))};
    const fromX=x=>{const r=stage.getBoundingClientRect();set((x-r.left)/r.width*100)};
    set(50);
    stage.addEventListener('pointerdown',e=>{drag=true;stage.setPointerCapture(e.pointerId);box.classList.add('is-drag');fromX(e.clientX)});
    stage.addEventListener('pointermove',e=>{if(drag)fromX(e.clientX)});
    const end=()=>{drag=false;box.classList.remove('is-drag')};
    stage.addEventListener('pointerup',end);stage.addEventListener('pointercancel',end);
    stage.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){set(pos-5);e.preventDefault()}if(e.key==='ArrowRight'){set(pos+5);e.preventDefault()}});
    $$('.mk-tabs button',box).forEach(btn=>btn.addEventListener('click',()=>{
      const d=list[+btn.dataset.pair];if(!d)return;
      if(btn.classList.contains('is-on')){set(pos>60?20:pos<40?50:80);return}
      $$('.mk-tabs button',box).forEach(x=>{const on=x===btn;x.classList.toggle('is-on',on);x.setAttribute('aria-selected',String(on))});
      box.classList.add('is-swap');
      setTimeout(()=>{$('.mk-after',box).src=d.a;$('img',before).src=d.b;$('.mk-tag-l',box).textContent=d.l;$('.mk-tag-r',box).textContent=d.r;$('.mk-cap',box).textContent=d.cap;set(d.start??50);box.classList.remove('is-swap')},280);
    }));
  });
  /* STORY MOMENTS: 마우스를 올리면 그 장면이 재생, 누르면 상영관에서 그 컷부터 */
  $$('.mm').forEach(m=>{const v=$('video',m);if(!v)return;
    m.addEventListener('pointerenter',()=>{if(v.preload!=='auto'){v.preload='auto';v.load()}v.currentTime=0;const p=v.play();if(p)p.catch(()=>{});m.classList.add('is-live')});
    m.addEventListener('pointerleave',()=>{m.classList.remove('is-live');setTimeout(()=>{if(!m.classList.contains('is-live'))v.pause()},450)});
  });

  /* 2번째 화면: 들어올 때마다 글자 → 양옆 장면 순서로 등장, 장면을 누르면 그 작품·그 장면으로 이동 */
  const hero2=$('.hero2');
  if(hero2&&'IntersectionObserver' in window){
    new IntersectionObserver(es=>es.forEach(e=>{
      if(e.intersectionRatio>=.5)hero2.classList.add('hero-play');
      else if(e.intersectionRatio<.05)hero2.classList.remove('hero-play');
    }),{threshold:[0,.05,.5]}).observe(hero2);
  }else if(hero2)hero2.classList.add('hero-play');
  const unpin=()=>Object.values(stages).forEach(st=>st.pinned=false);
  $$('.hs-scene').forEach(b=>b.addEventListener('click',()=>{
    const [key,n]=b.dataset.go.split(':');const target=$('#'+key);if(!target)return;
    unpin();stages[key].pinned=true;setStage(key,Number(n));glideTo(target);
    setTimeout(()=>{const once=()=>{unpin();removeEventListener('wheel',once);removeEventListener('touchmove',once);removeEventListener('keydown',once)};addEventListener('wheel',once,{passive:true});addEventListener('touchmove',once,{passive:true});addEventListener('keydown',once)},1800);
  }));

  /* G key: toggle the 1920×950 / 1440 layout guide for review */
  const guide=$('#layout-guide');
  addEventListener('keydown',e=>{if((e.key==='g'||e.key==='G')&&!e.target.closest('input,textarea')&&!dialog.open){guide.hidden=!guide.hidden}});
  if(location.hash==='#guide')guide.hidden=false;
  addEventListener('beforeunload',()=>Object.values(videoState).forEach(s=>{if(s.url&&s.url.startsWith('blob:'))URL.revokeObjectURL(s.url)}));
})();

/* V6.2 첫 화면 옅은 영상 배경: 두 티저를 번갈아 반복 */
(()=>{const v=document.querySelector('.ib-video');if(!v)return;const list=v.dataset.list.split(',');let i=0;
  const load=()=>{v.src=list[i];v.play().catch(()=>{})};
  v.addEventListener('playing',()=>v.classList.add('is-on'));
  v.addEventListener('timeupdate',()=>{if(v.duration&&v.duration-v.currentTime<1.2)v.classList.remove('is-on')});
  v.addEventListener('ended',()=>{i=(i+1)%list.length;load()});
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){if(!v.src)load();else v.play().catch(()=>{})}else v.pause()}));
  io.observe(v.closest('section'));
})();
/* V6.2 제목+STORIES 덩어리를 콘텐츠 띠 가운데로 */
(()=>{const st=document.querySelector('.intro-statement'),gh=document.querySelector('.intro-ghost');if(!st||!gh)return;
  const fit=()=>{if(innerWidth<=1100){st.style.removeProperty('--intro-shift');return}
    st.style.setProperty('--intro-shift','0px');
    requestAnimationFrame(()=>{let l=st.offsetLeft,r=l+st.offsetWidth;const gr=l+gh.offsetLeft+gh.offsetWidth;r=Math.max(r,gr);
      const par=st.offsetParent||document.body,cx=par.clientWidth/2;st.style.setProperty('--intro-shift',`${Math.round(cx-(l+r)/2)}px`);
      const id=st.querySelector('.intro-id'),l1=st.querySelector('h2 .ln>span');if(id&&l1){id.style.marginLeft='0px';id.style.marginLeft=`${Math.round(l1.getBoundingClientRect().left-id.getBoundingClientRect().left)}px`}});};
  addEventListener('resize',()=>setTimeout(fit,30));document.fonts&&document.fonts.ready.then(()=>setTimeout(fit,60));setTimeout(fit,300);setTimeout(fit,2700);
})();

/* V6.3 인터미션 타이포: 영문은 단어, 한글은 글자 단위로 쪼개서 순서대로 */
(()=>{const sec=document.querySelector('.interlude');if(!sec)return;
  let i=0;sec.querySelectorAll('.iq-line').forEach(l=>{const words=l.textContent.trim().split(/\s+/);l.textContent='';words.forEach((w,k)=>{const o=document.createElement('span');o.className='w';const n=document.createElement('i');n.textContent=w;n.style.setProperty('--i',i++);o.append(n);l.append(o);if(k<words.length-1)l.append(' ')})});
  let j=0;sec.querySelectorAll('.ik-line').forEach(l=>{const words=l.textContent.split(' ');l.textContent='';words.forEach((w,k)=>{const wd=document.createElement('span');wd.className='wd';[...w].forEach(c=>{const s=document.createElement('span');s.className='ch';s.textContent=c;s.style.setProperty('--i',j++);wd.append(s)});l.append(wd);if(k<words.length-1){l.append(' ');j++}})});
  new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)sec.classList.add('il-play')}),{threshold:.35}).observe(sec);
})();

/* V7.4 소풍에서 뚜껑을 닫고 오면(?play=memory) 그 작품 영상을 바로 연다 */
(()=>{const k=new URLSearchParams(location.search).get('play');if(!k||!['memory','tumgo'].includes(k))return;
  const go=()=>{if(window.__openFilm)window.__openFilm(k);else setTimeout(go,100)};setTimeout(go,400);
  history.replaceState(null,'',location.pathname+location.hash)})();

/* V7.7 첫 화면 순서: 영상 → 제목 한 줄씩 타자 치듯 → 소개 → 참여 카드 차례로 → 작품 링크 */
(()=>{const sec=document.querySelector('.section-intro');if(!sec)return;const lines=[...sec.querySelectorAll('.type-in .tl')];
  const at=(ms,fn)=>setTimeout(fn,ms);let t=200;
  at(t,()=>sec.classList.add('seq-0'));t+=500;
  at(t,()=>sec.classList.add('seq-1'));
  lines.forEach(l=>{const n=[...l.textContent].length,d=Math.max(.45,n*.075);l.style.setProperty('--tl-steps',n);l.style.setProperty('--tl-dur',d+'s');at(t,()=>l.classList.add('is-typed'));t+=d*1000+180});
  at(t+=100,()=>sec.classList.add('seq-2'));
  at(t+=550,()=>sec.classList.add('seq-3'));
  at(t+=(document.querySelectorAll('.play-card').length*160)+500,()=>sec.classList.add('seq-4'));
})();

// V9.1 BGM Audio Controller with Volume Slider & Smooth Fadeout Navigation
(()=>{
  const bgmAudio = document.getElementById('site-bgm');
  const bgmBtn = document.getElementById('bgm-toggle');
  const volSlider = document.getElementById('bgm-volume');
  if(!bgmAudio) return;
  
  let bgmPlaying = false;
  const savedVol = localStorage.getItem('portfolio-bgm-volume');
  const initialVol = savedVol !== null && Number.isFinite(Number(savedVol)) ? Math.max(0,Math.min(1,Number(savedVol))) : 0.5;
  bgmAudio.volume = initialVol;
  if(volSlider) volSlider.value = initialVol;

  function setBgmState(play) {
    bgmPlaying = play;
    if(bgmBtn) {
      bgmBtn.classList.toggle('is-playing', bgmPlaying);
      bgmBtn.setAttribute('aria-pressed', String(bgmPlaying));
      bgmBtn.setAttribute('aria-label',bgmPlaying?'체험 음악 끄기':'체험 음악 켜기');
      const txt = bgmBtn.querySelector('.bgm-text');
      if(txt) txt.textContent = bgmPlaying ? '체험 음악 끄기' : '체험 음악 켜기';
    }
    if(bgmPlaying) {
      const vol = volSlider ? parseFloat(volSlider.value) : initialVol;
      bgmAudio.volume = vol > 0 ? vol : 0.5;
      if(volSlider && vol === 0) volSlider.value = 0.5;
      const p = bgmAudio.play();
      if(p) p.catch(() => {
        bgmPlaying = false;
        if(bgmBtn) {
          bgmBtn.classList.remove('is-playing');
          bgmBtn.setAttribute('aria-pressed', 'false');bgmBtn.setAttribute('aria-label','체험 음악 켜기');
          const txt = bgmBtn.querySelector('.bgm-text');
          if(txt) txt.textContent = '체험 음악 켜기';
        }
      });
    } else {
      bgmAudio.pause();
    }
  }

  if(bgmBtn) {
    bgmBtn.addEventListener('click', (e) => {
      e.preventDefault();
      setBgmState(!bgmPlaying);
    });
  }

  if(volSlider) {
    volSlider.addEventListener('input', () => {
      const val = parseFloat(volSlider.value);
      bgmAudio.volume = val;
      localStorage.setItem('portfolio-bgm-volume', String(val));
      if(val === 0 && bgmPlaying) {
        setBgmState(false);
      }
    });
  }

  document.getElementById('screen-video')?.addEventListener('play',()=>setBgmState(false));
  document.getElementById('playground')?.addEventListener('toggle',e=>{if(!e.currentTarget.open)setBgmState(false)});

  // Smooth Fadeout before entering 1999 소풍(picnic.html) or 틈GO 원룸(room.html)
  function fadeOutAndNavigate(url, duration = 380) {
    if(!bgmAudio || bgmAudio.paused || bgmAudio.volume <= 0.01) {
      window.location.href = url;
      return;
    }
    const startVol = bgmAudio.volume;
    const startTime = performance.now();
    function step(now) {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      bgmAudio.volume = Math.max(0, startVol * (1 - progress));
      if(progress < 1) {
        requestAnimationFrame(step);
      } else {
        bgmAudio.pause();
        bgmPlaying = false;
        if(bgmBtn) {
          bgmBtn.classList.remove('is-playing');
          bgmBtn.setAttribute('aria-pressed', 'false');bgmBtn.setAttribute('aria-label','체험 음악 켜기');
        }
        window.location.href = url;
      }
    }
    requestAnimationFrame(step);
  }

  document.querySelectorAll('a[href*="picnic.html"], a[href*="room.html"]').forEach(link => {
    link.addEventListener('click', (e) => {
      // Don't intercept if modified click (new tab)
      if(e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return;
      const href = link.getAttribute('href');
      if(href && bgmAudio && !bgmAudio.paused) {
        e.preventDefault();
        fadeOutAndNavigate(href);
      }
    });
  });

  // Mouse ambient parallax
  window.addEventListener('pointermove', (e) => {
    const x = (e.clientX - window.innerWidth / 2);
    const y = (e.clientY - window.innerHeight / 2);
    document.documentElement.style.setProperty('--mouse-x', `${x}px`);
    document.documentElement.style.setProperty('--mouse-y', `${y}px`);
  }, { passive: true });
})();




/* ==================== v8.js ==================== */
;/* V8.1 첫 화면 담기 게임: 흩어진 단어를 끌어 그 작품의 그릇(락앤락 통, 틈GO 수거 가방)에 담는다.
   한 작품의 단어를 다 담으면 체험 페이지 안내 창이 열린다. 단어를 누르기만 하면 그 작품 소개로 간다.
   작품 목록 화면: 마우스를 올린 줄(또는 포커스)이 켜진다. */
(()=>{
  const hero=document.querySelector('.v8-hero'),box=document.getElementById('vh-words'),binWrap=document.getElementById('vh-bins');
  if(!hero||!box||!binWrap)return;
  const words=[...box.querySelectorAll('.vh-word')],bins=[...binWrap.querySelectorAll('.vh-bin')],meta=hero.querySelector('.vh-meta'),panels=[...hero.querySelectorAll('.vu-panel')];
  const W=window.WORKS||[],work=id=>W.find(w=>w.id===id)||{};
  panels.forEach(p=>p.inert=true);
  const st=new Map(),got={};bins.forEach(b=>got[b.dataset.film]=0);
  const set=(el,o)=>{const s=st.get(el);Object.assign(s,o);el.style.setProperty('--x',s.x+'px');el.style.setProperty('--y',s.y+'px');el.style.setProperty('--r',s.r+'deg');el.style.setProperty('--s',s.s)};
  words.forEach((el,i)=>{
    st.set(el,{
      x:0,y:0,r:0,s:1,hx:0,hy:0,hr:0,
      phX:i*1.37+.4,phY:i*2.11+.9,phR:i*1.73+.2,
      spX:.55+(i%4)*.14,spY:.48+((i+2)%4)*.13,spR:.42+(i%3)*.15,
      ampX:4+(i%3),ampY:4+((i+1)%3),
      nextPulse:performance.now()+1400+i*420+Math.random()*1800
    });
  });

  // Bounded randomness keeps every floating card inside its available half.
  const seed=Math.floor(Math.random()*0xffffffff);
  const hit=(a,b,pad=10)=>a.l<b.r+pad&&a.r>b.l-pad&&a.t<b.b+pad&&a.b>b.t-pad;
  function layout(list=words){
    const pageTop=hero.getBoundingClientRect().top+scrollY;
    hero.style.setProperty('--hero-available',Math.max(innerWidth<600?650:620,innerHeight-pageTop)+'px');
    let n=seed;const rnd=()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);
    const B=box.getBoundingClientRect();
    if(!B.width||!B.height)return;
    const mem=hero.classList.contains('has-memory'),tum=hero.classList.contains('has-tumgo');
    const minX=mem&&!tum?B.width/2:0,maxX=tum&&!mem?B.width/2:B.width;
    const specs=list.map(el=>{const scale=.78+rnd()*.36,r=(rnd()-.5)*10;return {el,scale,r};});
    let arranged=[];
    // Restart packing if an early random choice leaves no room for the last card.
    for(let pass=0;pass<60;pass++){
      arranged=[];let failed=false;
      const shrink=pass<40?1:.88;
      const sorted=specs.map(q=>{const scale=q.scale*shrink,ew=q.el.offsetWidth,eh=q.el.offsetHeight,a=Math.abs(q.r)*Math.PI/180;return {...q,scale,ew,eh,w:(ew*Math.cos(a)+eh*Math.sin(a))*scale,h:(eh*Math.cos(a)+ew*Math.sin(a))*scale};}).sort((a,b)=>b.w*b.h-a.w*a.h);
      for(const q of sorted){
        let rect=null;
        for(let attempt=0;attempt<1000;attempt++){
          const x=minX+12+rnd()*Math.max(0,maxX-minX-q.w-24),y=12+rnd()*Math.max(0,B.height-q.h-24);
          const candidate={l:x,t:y,r:x+q.w,b:y+q.h};
          if(!arranged.some(p=>hit(candidate,p.rect,12))){rect=candidate;break;}
        }
        if(!rect){failed=true;break;}arranged.push({...q,rect});
      }
      if(!failed)break;
    }
    if(arranged.length!==list.length){
      const cols=Math.max(1,Math.floor((maxX-minX)/94)),rows=Math.ceil(specs.length/cols),cw=(maxX-minX)/cols,ch=B.height/rows;
      const shuffled=[...specs].sort(()=>rnd()-.5);
      arranged=shuffled.map((q,i)=>{
        const ew=q.el.offsetWidth,eh=q.el.offsetHeight,a=Math.abs(q.r)*Math.PI/180;
        const rw=ew*Math.cos(a)+eh*Math.sin(a),rh=eh*Math.cos(a)+ew*Math.sin(a);
        const scale=Math.min(q.scale,(cw-18)/rw,(ch-18)/rh)*(.88+rnd()*.12),w=rw*scale,h=rh*scale;
        const x=minX+(i%cols)*cw+8+rnd()*Math.max(0,cw-w-16),y=Math.floor(i/cols)*ch+8+rnd()*Math.max(0,ch-h-16);
        return {...q,ew,eh,scale,w,h,rect:{l:x,t:y,r:x+w,b:y+h}};
      });
    }
    arranged.forEach(q=>{const state=st.get(q.el);state.baseScale=q.scale;state.hx=q.rect.l+(q.w-q.ew)/2;state.hy=q.rect.t+(q.h-q.eh)/2;state.hr=q.r;q.el.style.setProperty('--rest-scale',q.scale);});
  }
  function drop(list,first){
    list.forEach((el,i)=>{const s=st.get(el);
      if(first){set(el,{x:s.hx,y:-el.offsetHeight-60-Math.random()*200,r:s.hr*3,s:s.baseScale});el.classList.add('is-falling');
        setTimeout(()=>set(el,{x:s.hx,y:s.hy,r:s.hr,s:s.baseScale}),80+i*70);setTimeout(()=>el.classList.remove('is-falling'),1200+i*70)}
      else set(el,{x:s.hx,y:s.hy,r:s.hr,s:s.baseScale})});
  }
  hero.closest('details')?.addEventListener('toggle',e=>{
    hero.querySelectorAll('video').forEach(v=>{if(!e.target.open)v.pause();else if(v.closest('.vh-backdrop')&&!matchMedia('(prefers-reduced-motion: reduce)').matches)v.play().catch(()=>{});});
    if(e.target.open)requestAnimationFrame(()=>{const l=live();layout(l);drop(l,false);});
  });
  const live=()=>words.filter(w=>!w.classList.contains('is-in')&&!w.classList.contains('is-eaten'));
  const start=()=>{layout();drop(words,true);requestAnimationFrame(()=>hero.classList.add('is-set'))};
  let started=false;
  const begin=()=>{if(started)return;started=true;start();};
  setTimeout(begin,100);
  if(document.fonts)document.fonts.ready.then(()=>{if(!started)begin();else{const l=live();layout(l);drop(l,false);}});
  let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{const l=live();layout(l);drop(l,false)},200)});

  // 우주 유영(무중력 부유) + 간헐적 스케일 꿈틀거림(squirm) 및 미세 떨림(tremor) 루프
  let heroVisible=true;
  if('IntersectionObserver' in window){
    new IntersectionObserver(es=>es.forEach(e=>{heroVisible=e.isIntersecting;if(heroVisible)wake()}),{threshold:.05}).observe(hero);
  }
  /* v14: 첫 화면이 안 보이거나, 탭이 가려졌거나, 움직임 줄이기 설정이면 루프를 아예 멈춘다 */
  const calm=matchMedia('(prefers-reduced-motion: reduce)');let floating=false;
  function wake(){if(!floating&&heroVisible&&!document.hidden&&!calm.matches){floating=true;requestAnimationFrame(floatLoop)}}
  document.addEventListener('visibilitychange',wake);calm.addEventListener?.('change',wake);
  function floatLoop(now){
    if(!heroVisible||document.hidden||calm.matches){floating=false;return}
    if(heroVisible&&hero.classList.contains('is-set')){
      const t=now*.001;
      words.forEach(el=>{
        if(el.classList.contains('is-in')||el.classList.contains('is-eaten')||el.classList.contains('is-drag')||el.classList.contains('is-falling')||el.classList.contains('is-shake'))return;
        const s=st.get(el);if(!s)return;
        const dx=Math.sin(t*s.spX+s.phX)*s.ampX+Math.cos(t*s.spY*.7+s.phR)*3.5;
        const dy=Math.cos(t*s.spY+s.phY)*s.ampY+Math.sin(t*s.spX*.6+s.phX)*3.5;
        const dr=Math.sin(t*s.spR+s.phR)*1.6;
        el.style.setProperty('--dx',dx.toFixed(2)+'px');
        el.style.setProperty('--dy',dy.toFixed(2)+'px');
        el.style.setProperty('--dr',dr.toFixed(2)+'deg');
        if(false && now>=s.nextPulse){
          const mode=Math.random()<.58?'is-squirm':'is-tremor';
          el.classList.remove('is-squirm','is-tremor');
          void el.offsetWidth;
          el.classList.add(mode);
          setTimeout(()=>el.classList.remove(mode),780);
          s.nextPulse=now+2400+Math.random()*3800;
        }
      });
    }
    requestAnimationFrame(floatLoop);
  }
  wake();

  // 효과음: 단어 선택, 그릇 담기, 오답 튕김, 작품 완성
  let ac=null;
  const ctx=()=>{if(!ac){const C=window.AudioContext||window.webkitAudioContext;if(C)ac=new C()}if(ac&&ac.state==='suspended')ac.resume().catch(()=>{});return ac};
  function tone(freq,type,dur,vol,delay=0,slide=0){
    const c=ctx();if(!c)return;
    const t=c.currentTime+delay,o=c.createOscillator(),g=c.createGain();
    o.type=type;o.frequency.setValueAtTime(freq,t);
    if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+dur);
    g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
    o.connect(g).connect(c.destination);o.start(t);o.stop(t+dur+.02);
  }
  const sfxPick=id=>id==='memory'?tone(420,'triangle',.075,.11,0,580):tone(520,'sine',.07,.09,0,740);
  const sfxCollect=(id,n,total)=>{
    const base=id==='memory'?440+n*55:480+n*65;
    tone(base,'triangle',.11,.13,0,base*1.18);
    tone(base*1.33,'sine',.14,.11,.055,base*1.5);
  };
  const sfxWrong=()=>{tone(190,'sawtooth',.09,.08,0,135);tone(155,'sawtooth',.12,.08,.08,115)};
  const sfxComplete=id=>{
    const notes=id==='memory'?[523.25,659.25,783.99,1046.5]:[493.88,659.25,783.99,987.77];
    notes.forEach((f,i)=>tone(f,id==='memory'?'triangle':'sine',.32,.12,i*.075,f*1.01));
  };

  // 그릇
  const say=(bin,text,cls)=>{const p=bin.querySelector('.bin-say');p.textContent=text;bin.classList.remove('say-wrong','say-ok');if(cls){void bin.offsetWidth;bin.classList.add(cls)}};
  const binAt=(cx,cy)=>bins.find(b=>{if(b.classList.contains('is-gone'))return false;const r=b.getBoundingClientRect(),pad=24;return cx>r.left-pad&&cx<r.right+pad&&cy>r.top-pad&&cy<r.bottom+pad});
  function collect(el,bin){
    if(el.classList.contains('is-eaten')||bin.classList.contains('is-full'))return;
    const B=box.getBoundingClientRect(),m=(bin.querySelector('.bin-lid,.bg-mouth')||bin).getBoundingClientRect();
    el.classList.add('is-eaten');set(el,{x:m.left-B.left+m.width/2-el.offsetWidth/2,y:m.top-B.top+m.height/2-el.offsetHeight/2,s:.15,r:0});
    setTimeout(()=>el.classList.add('is-in'),400);
    const id=bin.dataset.film,n=++got[id],total=+bin.dataset.total;
    sfxCollect(id,n,total);
    bin.style.setProperty('--fill',n/total);bin.style.setProperty('--growth',1+n/total*.24);bin.querySelector('.bin-count b').textContent=n;
    bin.classList.remove('gulp');void bin.offsetWidth;bin.classList.add('gulp');
    bin.querySelectorAll('.f').forEach((f,i)=>f.classList.toggle('on',i<n));
    say(bin,n<total?`${n}개 담았어요. ${total-n}개 남았어요`:work(id).collect.done,'say-ok');
    if(n>=total){bin.classList.add('is-full');setTimeout(()=>bin.classList.add('is-completing'),400);setTimeout(()=>unlock(id),1500)}
  }
  function bounce(el,bin){const s=st.get(el);sfxWrong();say(bin,work(bin.dataset.film).collect.wrong||'',"say-wrong");
    el.classList.add('is-shake');setTimeout(()=>{el.classList.remove('is-shake');set(el,{x:s.hx,y:s.hy,r:s.hr,s:s.baseScale})},380);
    setTimeout(()=>say(bin,''),1800)}
  // 다 담은 작품은 그 절반을 작품 화면으로 연다. 남은 단어는 비어 있는 쪽으로 옮긴다
  function syncHeroState(){
    hero.classList.toggle('has-memory',panels.some(x=>x.dataset.film==='memory'&&x.classList.contains('is-on')));
    hero.classList.toggle('has-tumgo',panels.some(x=>x.dataset.film==='tumgo'&&x.classList.contains('is-on')));
    hero.classList.toggle('is-all',panels.every(x=>x.classList.contains('is-on')));
  }
  function unlock(id){const p=panels.find(x=>x.dataset.film===id),bin=bins.find(b=>b.dataset.film===id);if(!p)return;
    sfxComplete(id);
    p.inert=false;p.classList.add('is-on');if(bin)bin.classList.add('is-gone');
    const v=p.querySelector('video');if(v&&v.dataset.src){if(!v.src)v.src=v.dataset.src;v.play().catch(()=>{})}
    syncHeroState();
    setTimeout(()=>{const l=live();layout(l);drop(l,false)},350)}

  // 끌기
  words.forEach(el=>{
    el.title='끌어서 담기 · 키보드 Enter로 해당 용기에 담기';
    el.addEventListener('keydown',e=>{
      if((e.key==='Enter'||e.key===' ')&&!el.classList.contains('is-eaten')){
        e.preventDefault();const bin=bins.find(b=>b.dataset.film===el.dataset.film);if(bin)collect(el,bin);
      }
    });
    let p=null;
    el.addEventListener('pointerdown',e=>{if(e.button!==0||el.classList.contains('is-eaten'))return;const s=st.get(el);
      sfxPick(el.dataset.film);
      p={id:e.pointerId,sx:e.clientX,sy:e.clientY,ox:s.x,oy:s.y,moved:false,lx:e.clientX,ly:e.clientY,lt:performance.now(),vx:0,vy:0};
      el.setPointerCapture(e.pointerId)});
    el.addEventListener('pointermove',e=>{if(!p||e.pointerId!==p.id)return;const dx=e.clientX-p.sx,dy=e.clientY-p.sy;
      if(!p.moved&&Math.hypot(dx,dy)<6)return;
      if(!p.moved){p.moved=true;el.dataset.justDragged='1';el.classList.add('is-drag');hero.classList.add('is-dragging')}
      const t=performance.now(),dt=Math.max(1,t-p.lt);p.vx=(e.clientX-p.lx)/dt;p.vy=(e.clientY-p.ly)/dt;p.lx=e.clientX;p.ly=e.clientY;p.lt=t;
      set(el,{x:p.ox+dx,y:p.oy+dy,r:0,s:1.06});
      const over=binAt(e.clientX,e.clientY);
      bins.forEach(b=>{b.classList.toggle('is-open',b===over&&b.dataset.film===el.dataset.film);b.classList.toggle('is-nope',b===over&&b.dataset.film!==el.dataset.film)})});
    const end=e=>{if(!p||e.pointerId!==p.id)return;const q=p;p=null;el.classList.remove('is-drag');hero.classList.remove('is-dragging');
      bins.forEach(b=>b.classList.remove('is-open','is-nope'));
      if(!q.moved){delete el.dataset.justDragged;return}
      setTimeout(()=>delete el.dataset.justDragged,0);
      const bin=binAt(e.clientX,e.clientY);
      if(bin){if(bin.dataset.film===el.dataset.film&&!bin.classList.contains('is-full'))collect(el,bin);else bounce(el,bin);return}
      // 던지기: 놓은 속도만큼 조금 더 미끄러지고 탄력 있게 선다
      const B=box.getBoundingClientRect(),s=st.get(el),isAbs=getComputedStyle(box).position==='absolute';
      const minX=0;
      const maxX=B.width-el.offsetWidth;
      const nx=Math.max(minX,Math.min(Math.max(minX,maxX),s.x+q.vx*140)),ny=Math.max(0,Math.min(B.height-el.offsetHeight,s.y+q.vy*140));
      const nr=Math.round(Math.max(-12,Math.min(12,q.vx*10)));set(el,{x:nx,y:ny,r:nr,s:1});s.hx=nx;s.hy=ny;s.hr=nr};
    el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);
    el.addEventListener('click',()=>{if(el.dataset.justDragged)return;const t=document.getElementById(el.dataset.film);if(t&&window.__glideTo)window.__glideTo(t)});
  });

  // 다시 담기
  function resetAll(){bins.forEach(b=>{got[b.dataset.film]=0;b.style.setProperty('--fill',0);b.classList.remove('is-full','gulp','is-gone','is-completing');b.style.setProperty('--growth',1);b.querySelector('.bin-count b').textContent=0;b.querySelectorAll('.f').forEach(f=>f.classList.remove('on'));say(b,'')});
    panels.forEach(p=>{p.inert=true;p.classList.remove('is-on');const v=p.querySelector('video');if(v)v.pause()});syncHeroState();
    words.forEach(w=>w.classList.remove('is-in','is-eaten'));setTimeout(()=>{layout();drop(words,true)},300)}
  hero.querySelectorAll('.vu-again').forEach(b=>b.addEventListener('click',resetAll));

  // 다 담았을 때 창
  const dlg=document.getElementById('vh-done');let doneFilm=null;
  function openDone(id){if(!dlg)return;const w=work(id),c=w.collect||{};doneFilm=id;
    const card=document.getElementById('vh-done-card');card.className=`vd-card tone-${w.tone}`;if(w.font)card.style.setProperty('--work-font',w.font);
    document.getElementById('vh-done-title').textContent=c.done||'';document.getElementById('vh-done-text').textContent=c.text||'';
    const art=document.getElementById('vh-done-art'),bin=bins.find(b=>b.dataset.film===id),vis=bin&&bin.querySelector('.bin-visual,.bin-svg');art.innerHTML=vis?vis.outerHTML:'';art.className=`vd-art bin-${c.box} is-full`;
    const play=document.getElementById('vh-done-play');if(w.play){play.href=w.play.href;play.textContent=w.play.label;play.hidden=false}else play.hidden=true;
    document.getElementById('vh-done-film').textContent=`「${w.title}」 영상 보기`;
    dlg.showModal();requestAnimationFrame(()=>dlg.classList.add('is-in'))}
  const closeDone=()=>{if(!dlg||!dlg.open)return;dlg.classList.remove('is-in');setTimeout(()=>dlg.close(),300)};
  if(dlg){document.getElementById('vh-done-x').addEventListener('click',closeDone);document.getElementById('vh-done-close').addEventListener('click',closeDone);
    dlg.addEventListener('cancel',e=>{e.preventDefault();closeDone()});
    dlg.addEventListener('click',e=>{if(e.target===dlg)closeDone()});
    document.getElementById('vh-done-film').addEventListener('click',()=>{const id=doneFilm;dlg.classList.remove('is-in');dlg.close();if(window.__openFilm)window.__openFilm(id)})}
  window.__collectDebug={openDone,collect,unlock,resetAll,bins,words};
})();

(()=>{const rows=[...document.querySelectorAll('.v8-row')];if(!rows.length)return;
  const on=r=>rows.forEach(x=>x.classList.toggle('is-on',x===r));
  rows.forEach(r=>{r.addEventListener('pointerenter',()=>on(r));r.addEventListener('focusin',()=>on(r))});
})();


/* ==================== v98.js ==================== */
;(()=>{
  const slider=document.getElementById('bgm-volume'),value=document.getElementById('bgm-volume-value');
  const showVolume=()=>{value.textContent=Math.round(Number(slider.value)*100)+'%';};
  if(slider && value){
    slider.addEventListener('input',showVolume);
    document.getElementById('bgm-toggle')?.addEventListener('click',()=>setTimeout(showVolume,0));
    showVolume();
  }
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  document.querySelectorAll('.feature-media').forEach(button=>{
    const video=button.querySelector('video');
    if(!video)return;
    const stop=()=>{video.pause();button.classList.remove('is-previewing');};
    button.addEventListener('pointerenter',()=>{
      if(!matchMedia('(hover:hover)').matches)return;
      video.play().then(()=>button.classList.add('is-previewing')).catch(stop);
    });
    button.addEventListener('pointerleave',stop);
    button.addEventListener('click',stop);
  });
})();


/* ==================== v109.js ==================== */
;/* V10.9 — 첫 화면 작품 카드: 마우스를 올렸을 때만 예고 영상을 불러와 재생(처음 열 때는 사진만) */
(() => {
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const save = navigator.connection && navigator.connection.saveData;
  if (!fine || reduce || save) return;
  document.querySelectorAll('.hx-film[data-teaser]').forEach(card => {
    const box = card.querySelector('.hx-thumb'); if (!box) return;
    let v = null, t = 0;
    const on = () => {
      clearTimeout(t);
      t = setTimeout(() => {
        if (!v) {
          v = document.createElement('video');
          v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto';
          v.setAttribute('aria-hidden', 'true'); v.src = card.dataset.teaser;
          box.appendChild(v);
        }
        const p = v.play(); if (p && p.catch) p.catch(() => {});
        card.classList.add('is-teasing');
      }, 140);   // 스쳐 지나갈 때는 불러오지 않음
    };
    const off = () => { clearTimeout(t); card.classList.remove('is-teasing'); if (v) v.pause(); };
    card.addEventListener('pointerenter', on);
    card.addEventListener('pointerleave', off);
    card.addEventListener('focusin', on);
    card.addEventListener('focusout', e => { if (!card.contains(e.relatedTarget)) off(); });
  });
})();


/* ==================== v105.js ==================== */
;/* V10.5 — 바로가기 막대: 첫 화면을 지나면 나타나고, 지금 보는 작품을 표시하고, 영상 두 편을 바로 연다 */
(()=>{
 'use strict';
 const qn=document.getElementById('qn');if(!qn)return;
 if(qn.parentElement!==document.body)document.body.append(qn);   // 다른 구간의 쌓임 순서에 갇히지 않게 맨 바깥으로
 const hx=document.getElementById('hx'),pop=document.getElementById('qn-pop'),btn=document.getElementById('qn-play');
 const links=[...qn.querySelectorAll('.qn-l')];
 const order=[['cl-memory','qn-memory'],['cl-tumgo','qn-tumgo'],['process','qn-process'],['about','qn-about']]
  .map(([id,c])=>({el:document.getElementById(id),a:qn.querySelector('.'+c)})).filter(o=>o.el&&o.a);
 const lightIds=['cl-memory','about'];
 function openPop(on){pop.hidden=!on;btn.setAttribute('aria-expanded',String(on));if(on)pop.querySelector('button')?.focus({preventScroll:true})}
 btn.addEventListener('click',e=>{e.stopPropagation();openPop(pop.hidden)});
 pop.addEventListener('click',e=>{if(e.target.closest('[data-open]'))openPop(false)});
 document.addEventListener('click',e=>{if(!pop.hidden&&!qn.contains(e.target))openPop(false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!pop.hidden){openPop(false);btn.focus()}});
 let raf=0;
 function update(){
  raf=0;
  const hb=hx?hx.getBoundingClientRect().bottom:0,playing=hx&&hx.classList.contains('is-playing');
  const on=!playing&&hb<innerHeight*.35;
  qn.classList.toggle('is-on',on);qn.inert=!on;if(!on&&!pop.hidden)openPop(false);
  // 지금 화면 가운데가 걸친 구간
  const mid=innerHeight*.5;let cur=null;
  order.forEach(o=>{const t=o.el.getBoundingClientRect().top;if(t<=mid)cur=o});
  links.forEach(a=>a.removeAttribute('aria-current'));
  if(cur&&on)cur.a.setAttribute('aria-current','true');
 }
 const kick=()=>{if(!raf)raf=requestAnimationFrame(update)};
 addEventListener('scroll',kick,{passive:true});addEventListener('resize',kick);
 if(hx)new MutationObserver(kick).observe(hx,{attributes:true,attributeFilter:['class']});
 update();
})();


/* ==================== v10.js ==================== */
;/* V10 — 팀 프로젝트로 넘어갈 때도 장막 전환, 돌아오면 누른 자리 그대로, 소개 커피 장면 skip */
(()=>{
 'use strict';
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const ss={get:k=>{try{return sessionStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{sessionStorage.setItem(k,v)}catch(e){}},del:k=>{try{sessionStorage.removeItem(k)}catch(e){}}};
 const about=document.getElementById('about');
 const curtain=()=>{let c=document.querySelector('.pf-curtain');if(!c){c=document.createElement('div');c.className='pf-curtain';c.setAttribute('aria-hidden','true');document.body.append(c)}return c};

 /* 장막 걷기: 덮인 상태에서 오른쪽으로 걷힌다 */
 function reveal(){
  const c=curtain();document.documentElement.classList.remove('pf-cover');
  if(reduce.matches){c.className='pf-curtain';return}
  c.style.transition='none';c.className='pf-curtain is-in';void c.offsetWidth;c.style.transition='';
  requestAnimationFrame(()=>{c.classList.remove('is-in');c.classList.add('is-out');setTimeout(()=>c.classList.remove('is-out'),560)});
 }

 /* ---------- 팀 프로젝트로 떠날 때 ---------- */
 document.addEventListener('click',e=>{
  const a=e.target.closest('a[href="team.html"]');if(!a)return;
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.button!==0)return;
  e.preventDefault();e.stopImmediatePropagation();
  const off=about?scrollY-(about.getBoundingClientRect().top+scrollY):null;
  ss.set('pf-team',JSON.stringify({y:scrollY,off,t:Date.now()}));
  if(reduce.matches){location.href='team.html';return}
  /* v10.9: 장막 대신 '감시 카메라 화면으로 빨려 들어가는' 전환 — 누른 카드의 사진 칸이 화면 전체로 커진다 */
  ss.set('pf-tv','1');
  const src=a.closest('.hx-film,.ab-nav a')||a, box=(src.querySelector('.hx-thumb')||src).getBoundingClientRect();
  const tv=document.createElement('div');tv.className='tv-go';tv.setAttribute('aria-hidden','true');
  tv.innerHTML='<i class="tv-img"></i><i class="tv-scan"></i><span class="tv-rec">● REC&nbsp;&nbsp;CAM 01 · 해바라기 놀이학교</span>';
  const W=innerWidth,H=innerHeight;
  tv.style.setProperty('--t',Math.max(0,box.top)+'px');tv.style.setProperty('--l',Math.max(0,box.left)+'px');
  tv.style.setProperty('--r',Math.max(0,W-box.right)+'px');tv.style.setProperty('--b',Math.max(0,H-box.bottom)+'px');
  document.body.append(tv);void tv.offsetWidth;requestAnimationFrame(()=>tv.classList.add('go'));
  setTimeout(()=>{location.href='team.html'},700);
 },true);


 /* 체험 페이지(원룸·소풍)로 갈 때는 그쪽 복원(v914)에 맡긴다 */
 document.addEventListener('click',e=>{if(e.target.closest('a[href^="room.html"],a[href^="picnic.html"]'))ss.del('pf-team')},true);

 /* ---------- 돌아왔을 때: 누른 자리로 옮기고 장막을 걷는다 ---------- */
 const raw=ss.get('pf-team'),wantCurtain=ss.get('pf-curtain-in')==='1';
 const navType=(performance.getEntriesByType&&performance.getEntriesByType('navigation')[0]||{}).type;
 function target(st){
  if(about&&st.off!=null)return about.getBoundingClientRect().top+scrollY+st.off;
  return st.y;
 }
 if(raw&&(wantCurtain||navType==='back_forward')){
  let st=null;try{st=JSON.parse(raw)}catch(e){}
  ss.del('pf-curtain-in');
  if(st&&Date.now()-st.t<6*3600e3){
   if('scrollRestoration' in history)history.scrollRestoration='manual';
   window.__noSnap=true;
   const jump=()=>scrollTo({top:target(st),behavior:'instant'});
   jump();
   /* 이미지·영상이 다 받아질 때까지 기다리지 않는다: 글꼴만(최대 0.4초) 기다렸다가 자리를 잡고 바로 걷는다 */
   let went=false;
   const go=()=>{if(went)return;went=true;jump();requestAnimationFrame(()=>{jump();reveal();setTimeout(()=>{jump();window.__noSnap=false},700)})};
   const fonts=document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve();
   const start=()=>{Promise.race([fonts,new Promise(r=>setTimeout(r,400))]).then(go)};
   if(document.readyState==='loading')addEventListener('DOMContentLoaded',start,{once:true});else start();
   addEventListener('load',()=>{if(went)setTimeout(jump,0)},{once:true});   // 늦게 들어온 그림 때문에 높이가 바뀌어도 같은 자리
  }else reveal();
 }else if(document.documentElement.classList.contains('pf-cover'))reveal();
 /* 브라우저 '뒤로'로 그대로 되살아난 경우(장막이 덮인 채 저장돼 있다) */
 addEventListener('pageshow',e=>{if(e.persisted){ss.del('pf-curtain-in');const c=document.querySelector('.pf-curtain');if(c&&(c.classList.contains('is-in')||document.documentElement.classList.contains('pf-cover')))reveal()}});
 /* v12: 팀 페이지에서 '뒤로'/'← 포트폴리오'로 돌아오면 브라우저가 떠날 때 화면(감시 카메라로 빨려 들어간 검은 화면)을 그대로 되살린다 → 그 화면을 걷어 낸다 */
 const clearTv=()=>{document.querySelectorAll('.tv-go').forEach(t=>{if(reduce.matches){t.remove();return}t.classList.add('tv-out');setTimeout(()=>t.remove(),420)});ss.del('pf-tv')};
 addEventListener('pageshow',e=>{if(e.persisted)clearTv()});
 addEventListener('pagehide',()=>{setTimeout(()=>{document.querySelectorAll('.tv-go').forEach(t=>t.remove())},1500)});

 /* ---------- 소개 커피 장면: skip ---------- */
 if(about?.querySelector('.ab-pin')){
  const pin=about.querySelector('.ab-pin'),foot=about.querySelector('.ab-foot');
  const btn=document.createElement('button');btn.type='button';btn.className='ab-skip';
  btn.innerHTML='skip <span aria-hidden="true">›</span>';btn.setAttribute('aria-label','소개 애니메이션 건너뛰기');
  pin.append(btn);
  const place=()=>{if(foot)pin.style.setProperty('--foot-h',foot.offsetHeight+'px')};
  const sync=()=>{const d=window.__abDone?window.__abDone():about.classList.contains('is-done');btn.hidden=d};
  btn.addEventListener('click',()=>{
   window.__abSkip&&window.__abSkip();sync();
   const end=about.getBoundingClientRect().top+scrollY+about.offsetHeight-innerHeight;
   if(end>scrollY+2)scrollTo({top:end,behavior:reduce.matches?'instant':'smooth'});
   about.querySelector('.ab-copy')?.focus({preventScroll:true});
  });
  new MutationObserver(sync).observe(about,{attributes:true,attributeFilter:['class']});
  addEventListener('resize',place);document.fonts?.ready.then(place);place();sync();
 }
})();


/* ==================== v99.js ==================== */
;/* Both stages share a scroll clock. Rest geometry follows the visible photograph. */
(()=>{
 'use strict';
 const reduce=matchMedia('(prefers-reduced-motion: reduce)'),mobile=matchMedia('(max-width: 960px)'),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
 document.querySelectorAll('.vh-word').forEach(b=>{const w=(window.WORKS||[]).find(w=>w.id===b.dataset.film);const label=`${b.dataset.word}, ${w?.title||''} 제작 이야기로 이동. 끌거나 Enter로 담기`;b.title=label;b.setAttribute('aria-label',label)});
 const leadOf=el=>matchMedia('(min-width: 961px)').matches&&!matchMedia('(prefers-reduced-motion: reduce)').matches?(parseFloat(el.dataset.lead)||0):0;
 const stages=[...document.querySelectorAll('.scene-pull')].map(sec=>({sec,pin:sec.querySelector('.pull-pin'),backdrop:sec.querySelector('.pull-background'),copy:sec.querySelector('.pull-copy'),items:[...sec.querySelectorAll('.pull-item')],seats:[...sec.querySelectorAll('.pull-seats i')],cap:sec.querySelector('.pull-caption'),read:sec.querySelector('.pull-readout'),kind:sec.dataset.kind,rest:[],front:null}));
 function stop(s){s.items.forEach(it=>{const v=it.querySelector('video');v.pause();it.classList.remove('is-playing')})}
 function measure(s){
  const W=s.pin.clientWidth,H=s.pin.clientHeight,style=getComputedStyle(s.backdrop);
  const compact=style.getPropertyValue('--compact-stage').trim()==='1';
  const pin=s.pin.getBoundingClientRect(),bg=s.backdrop.getBoundingClientRect();
  // Match background-size: cover and its percentage position against the 1920 × 1080 source.
  const scale=Math.max(bg.width/1920,bg.height/1080),iw=1920*scale,ih=1080*scale;
  const ox=bg.left-pin.left+(bg.width-iw)*parseFloat(style.backgroundPositionX)/100;
  const oy=bg.top-pin.top+(bg.height-ih)*parseFloat(style.backgroundPositionY)/100;
  s.rest=s.items.map((it,i)=>{
   const [cx,cy,width,height]=it.dataset.anchor.split(',').map(value=>parseFloat(value)/100);
   const w=width*iw,h=height?height*ih:w*9/16;
   const rest={x:ox+cx*iw-w/2,y:oy+cy*ih-h/2,w,h};
   const seat=s.seats[i];
   if(seat)Object.assign(seat.style,{left:rest.x+'px',top:rest.y+'px',width:w+'px',height:h+'px'});
   return rest;
  });
  if(compact){
   const y=s.copy.offsetTop+s.copy.offsetHeight+14;
   const restTop=Math.min(...s.rest.map(rest=>rest.y));
   const h=Math.max(66,Math.min(W*.90*9/16,restTop-y-60));
   s.front={x:(W-h*16/9)/2,y,w:h*16/9,h};
  }else{
   const w=Math.min(W*.57,H*.55*16/9);
   s.front={x:s.kind==='plate'?W*.36:W*.06,y:H*.23,w,h:w*9/16};
  }
 }
 function place(s,it,i,progress){
  const a=s.rest[i],b=s.front,t=ease(progress);
  let x=lerp(a.x,b.x,t),y=lerp(a.y,b.y,t)-Math.sin(Math.PI*t)*Math.min(65,b.h*.16);
  let w=lerp(a.w,b.w,t),h=lerp(a.h,b.h,t);
  if(s.kind==='file'){
   const slide=ease(clamp(progress/.30)),unfold=ease(clamp((progress-.30)/.70));
   x=lerp(a.x-Math.min(32,a.w*.22)*slide,b.x,unfold);
   y=lerp(a.y,b.y,unfold)-Math.sin(Math.PI*unfold)*Math.min(65,b.h*.2);
   w=lerp(a.w,b.w,unfold);h=lerp(a.h,b.h,unfold);
   it.style.setProperty('--fabric',String(clamp(progress/.18)));
   it.style.setProperty('--media-reveal',String(clamp((progress-.30)/.175)));
   it.style.setProperty('--label',String(1-clamp((progress-.02)/.08)));
   s.seats[i].style.opacity=String(clamp((progress-.17)/.25));
  }
  it.style.setProperty('--lift',String(clamp(progress/.25)));
  const restRadius=s.kind==='plate'?clamp(a.h*.18,8,18):5;
  it.style.width=w+'px';it.style.height=h+'px';it.style.borderRadius=lerp(restRadius,12,t)+'px';
  it.style.transform=`translate3d(${x}px,${y}px,0)`;it.style.zIndex=String(progress>.001?20+Math.round(progress*100):10+i);
 }
 function frame(s){
  if(reduce.matches){stop(s);s.uShown=null;s.sec.dataset.mode='static';return false}
  if(!s.front)measure(s);
  const r=s.sec.getBoundingClientRect(),ld=leadOf(s.sec),span=Math.max(1,s.sec.offsetHeight-s.pin.offsetHeight-ld),tail=Number(getComputedStyle(s.sec).getPropertyValue('--scene-tail'))||.6;
  const onScreen=r.top<s.pin.offsetHeight&&r.bottom>0;
  const uTarget=clamp((-r.top-ld)/span)*(s.items.length+tail),delta=uTarget-(s.uShown??uTarget);
  const following=onScreen&&!document.hidden&&Math.abs(delta)>.001;
  const u=s.uShown=following?s.uShown+delta*(mobile.matches ? .14 : .10):uTarget;
  const cur=Math.min(s.items.length-1,Math.floor(u)),loc=clamp((u-cur)/.5),shown=u-cur>=.5;
  s.sec.classList.toggle('has-started',u>=.5);
  const values=s.items.map(it=>Number(it.dataset.value)),start=cur?values[cur-1]:values[0];s.read.textContent=s.kind==='plate'?String(Math.round(lerp(start,values[cur],ease(loc)))):String(Math.round(lerp(cur?values[cur-1]:values[0],values[cur],ease(loc)))).padStart(2,'0');
  const n=s.items.length,end=s.kind==='plate'?clamp((u-n-.15)/.4):0;s.sec.style.setProperty('--ghost',String(lerp(.32,.92,end)));s.sec.classList.toggle('is-ending',end>.5);
  if(s.kind==='plate'&&s.rest.length===n){
   if(!s.words){s.words=['담는 건,','반찬만이','아니니까.'].map(t=>{const e=document.createElement('p');e.className='pull-word';e.setAttribute('aria-hidden','true');e.textContent=t;s.pin.append(e);return e});}
   s.words.forEach((e,i)=>{const r=s.rest[i];if(!r)return;e.style.left=(r.x+r.w/2)+'px';e.style.top=(r.y-r.h*.42)+'px';e.classList.toggle('is-on',u>=n+.45+i*.4)});
  }
  s.cap.textContent=s.items[cur].dataset.caption;s.cap.classList.toggle('is-shown',shown&&!(s.kind==='plate'&&u>n));Object.assign(s.cap.style,{left:s.front.x+'px',top:s.front.y+s.front.h+14+'px',width:s.front.w+'px'});
  const visible=onScreen&&!document.hidden&&!document.querySelector('dialog[open]');
  s.items.forEach((it,i)=>{
   const step=u-i;let p=step>0&&step<=.5?step/.5:step>.5&&(step<=1||i===s.items.length-1)?1:step>1&&step<1.5?1-(step-1)/.5:0;
   if(s.kind==='plate'&&i===s.items.length-1&&u>s.items.length)p=1-ease(clamp((u-s.items.length)/.5));
   p=clamp(p);place(s,it,i,p);const play=visible&&i===cur&&shown&&p>=.999,v=it.querySelector('video');
   it.dataset.front=String(play);it.setAttribute('aria-hidden',String(p<.99));
   if(play&&v.paused){v.play().then(()=>{if(it.dataset.front==='true')it.classList.add('is-playing');else v.pause()}).catch(()=>{})}
   else if(!play){v.pause();it.classList.remove('is-playing')}
  });
  s.sec.dataset.mode='scroll';s.sec.dataset.step=String(cur+1);s.sec.dataset.units=u.toFixed(4);
  return following;
 }
 let pending=false;
 function update(){
  pending=false;
  let following=false;
  for(const stage of stages)following=frame(stage)||following;
  if(following)schedule();
 }
 function schedule(){if(!pending){pending=true;requestAnimationFrame(update)}}
 function resize(){stages.forEach(s=>{if(!reduce.matches)measure(s)});schedule()}
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',resize);document.addEventListener('visibilitychange',schedule);document.addEventListener('click',schedule);
 document.querySelectorAll('dialog').forEach(d=>{new MutationObserver(schedule).observe(d,{attributes:true,attributeFilter:['open']})});
 reduce.addEventListener('change',()=>{stages.forEach(s=>{s.items.forEach(it=>it.removeAttribute('aria-hidden'));s.front=null});resize()});
 document.fonts?.ready.then(resize);resize();
})();


/* ==================== v911.js ==================== */
;/* V9.11 — 틈GO 소개 고정 무대(아래에서 닦아 올리는 단계 전환)와, 모든 무대의 멈춤 지점 붙잡기 */
(()=>{
 'use strict';
 const reduce=matchMedia('(prefers-reduced-motion: reduce)'),mobile=matchMedia('(max-width: 960px)');
 const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
 const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,out=t=>1-Math.pow(1-t,3);

 /* ---------- 틈GO 소개 ---------- */
 const intro=document.getElementById('tumgo-intro');
 const I=intro&&{
  el:intro,sticky:intro.querySelector('.tumgo-sticky'),art:intro.querySelector('.tumgo-art'),
  layers:[...intro.querySelectorAll('.stage-layer')],cap:document.getElementById('tumgo-stage-caption'),
  rows:[...intro.querySelectorAll('[data-tumgo-beat]')],bar:intro.querySelector('.tb-indicator'),count:intro.querySelector('.tb-progress b'),
  caps:['계단에서 처음 만난 로봇','밀린 빨래 앞의 현우','문 앞 수거'],cur:-1,uShown:null
 };
 const leadOf=el=>matchMedia('(min-width: 961px)').matches&&!matchMedia('(prefers-reduced-motion: reduce)').matches?(parseFloat(el.dataset.lead)||0):0;
 const OFF=.6;const introTail=()=>{const v=parseFloat(getComputedStyle(I.el).getPropertyValue('--beat-tail'));return isNaN(v)?0:v};
 const introTotal=()=>I.layers.length-OFF+introTail();
 const introLastHold=total=>(I.layers.length-.5+total)/2;
 function setBeat(i){
  if(i===I.cur)return;const first=I.cur<0;I.cur=i;
  I.rows.forEach((b,k)=>b.classList.toggle('is-on',k===i));
  if(I.count)I.count.textContent=String(i+1).padStart(2,'0');
  const big=document.querySelector('#tumgo-intro .tb-big-n');if(big){const t=String(i+1).padStart(2,'0');big.textContent=t;big.dataset.n=t;if(!first){big.classList.remove('is-jiggle');void big.offsetWidth;big.classList.add('is-jiggle')}}
  if(I.cap){I.cap.textContent=I.caps[i];if(!first){I.cap.classList.remove('is-swap');void I.cap.offsetWidth;I.cap.classList.add('is-swap')}}
  const row=I.rows[i];
  if(I.bar&&row){if(mobile.matches)Object.assign(I.bar.style,{left:row.offsetLeft+'px',width:row.offsetWidth+'px',top:'',height:''});
   else Object.assign(I.bar.style,{top:row.offsetTop+'px',height:row.offsetHeight+'px',left:'',width:''})}
 }
 function introFrame(){
  if(!I)return false;
  if(reduce.matches){I.el.classList.remove('is-scroll');I.uShown=null;return false}
  I.el.classList.add('is-scroll');I.art.classList.add('is-moving');
  const r=I.el.getBoundingClientRect(),ld=leadOf(I.el),span=Math.max(1,I.el.offsetHeight-I.sticky.offsetHeight-ld);
  const uTarget=clamp((-r.top-ld)/span)*introTotal(),delta=uTarget-(I.uShown??uTarget);
  const following=r.top<I.sticky.offsetHeight&&r.bottom>0&&!document.hidden&&Math.abs(delta)>.001;
  const u=I.uShown=following?I.uShown+delta*(mobile.matches ? .14 : .10):uTarget,n=I.layers.length;
  let cur=0,glass=0,sweep=-1;
  I.layers.forEach((L,k)=>{
   const raw=k===0?1:clamp((u-k+OFF)/.5),t=ease(raw),next=k+1<n?ease(clamp((u-k-1+OFF)/.5)):0;
   if(t>=.5)cur=k;
   if(k>0&&raw>0&&raw<1){const g=Math.sin(Math.PI*raw);if(g>glass){glass=g;sweep=raw}}
   L.style.zIndex=String(k+1);
   L.style.clipPath='none';
   L.style.setProperty('opacity',k===0?'1':t.toFixed(3),'important');
   L.style.transform=`scale(${(1+.06*(1-t)+.03*next).toFixed(4)})`;
   L.style.filter='none';
  });
  // 빛 굴절·크롬: 장면이 바뀌는 동안 유리를 통과한 듯 일그러지고 색이 갈라진 뒤 또렷해진다
  if(window.__tgGlass)window.__tgGlass(glass,sweep);
  setBeat(cur);
  I.el.dataset.units=u.toFixed(4);
  return following;
 }
 if(I){
  // 고정 무대에서는 마우스 위치 미리보기와 단계 호버가 스크롤 장면을 덮어쓰지 않게 막는다
  ['pointerenter','pointermove','pointerleave','pointerover'].forEach(type=>I.sticky.addEventListener(type,e=>{
   if(!I.el.classList.contains('is-scroll'))return;
   if(e.target.closest('.tumgo-art,.tumgo-beats'))e.stopPropagation();
  },true));
  I.sticky.querySelector('.tumgo-beats')?.addEventListener('click',e=>{
   const row=e.target.closest('[data-tumgo-beat]');if(!row||!I.el.classList.contains('is-scroll'))return;
   e.stopPropagation();e.preventDefault();
   const k=Number(row.dataset.tumgoBeat),total=introTotal();
   const hold=k===0?0:k+.5-OFF;
   const ld=leadOf(I.el);glide(stageTop(I.el)+ld+hold/total*(I.el.offsetHeight-I.sticky.offsetHeight-ld),620);
  },true);
 }

 /* ---------- 멈춤 지점 붙잡기 ---------- */
 const stageTop=el=>el.getBoundingClientRect().top+scrollY;
 const snapStages=[];
 document.querySelectorAll('.scene-pull').forEach(sec=>{
  const pin=sec.querySelector('.pull-pin'),n=sec.querySelectorAll('.pull-item').length,plate=sec.dataset.kind==='plate';
  snapStages.push({el:sec,lead:()=>leadOf(sec),span:()=>Math.max(1,sec.offsetHeight-pin.offsetHeight-leadOf(sec)),total:()=>n+(parseFloat(getComputedStyle(sec).getPropertyValue('--scene-tail'))||.6),
   holds:t=>{const h=[0];for(let i=0;i<n;i++)h.push(i+.75);if(plate&&t-n>=1.5){h.push(n+.6,n+1,n+1.4)}else if(plate&&t-n>=1)h.push(n+.85);h.push(t);return h}});
 });
 if(I)snapStages.push({el:I.el,lead:()=>leadOf(I.el),span:()=>Math.max(1,I.el.offsetHeight-I.sticky.offsetHeight-leadOf(I.el)),total:introTotal,lim:.8,holds:t=>[0,1.5-OFF,2.5-OFF,t],free:u=>introTail()>0&&u>2.5-OFF+.05});   // 03 수거 뒤 여유 구간은 붙잡지 않는다

 const snapDelay=280;
 let anim=null,timer=0,touching=false,settled=-Infinity;
 function glide(y,dur,curve=ease){
  clearTimeout(timer);cancel();const y0=scrollY,d=y-y0;if(Math.abs(d)<2)return;const t0=performance.now();
  const step=now=>{const p=clamp((now-t0)/dur);scrollTo({top:y0+d*curve(p),behavior:'instant'});if(p<1)anim=requestAnimationFrame(step);else{anim=null;settled=performance.now()}};
  anim=requestAnimationFrame(step);
 }
 function cancel(){if(anim){cancelAnimationFrame(anim);anim=null}}
 function userInput(){clearTimeout(timer);cancel();settled=-Infinity}
 function trySnap(){
  if(performance.now()-settled<300)return;
  if(window.__noSnap||reduce.matches||touching||anim||document.querySelector('dialog[open]'))return;
  for(const s of snapStages){
   const top=stageTop(s.el)+(s.lead?s.lead():0),span=s.span(),total=s.total(),pos=scrollY-top;
   if(pos<=1||pos>=span-1)continue;
   const u=pos/span*total;if(s.free&&s.free(u))return;const hs=s.holds(total);let best=null;
   const ahead=hs.filter(h=>dir>0?h>=u-.03:h<=u+.03);
   for(const h of (ahead.length?ahead:hs))if(best===null||Math.abs(h-u)<Math.abs(best-u))best=h;
   const y=top+best/total*span,distance=Math.abs(y-scrollY),limit=span/total*(s.lim||.4);
   if(distance>6&&distance<=limit)glide(y,lerp(500,900,distance/limit),out);
   return;
  }
 }
 let lastY=scrollY,dir=1;
 /* v14: 스크롤을 멈추면 페이지를 스스로 옮기던 '멈춤 지점 붙잡기'를 뺐다. 읽으려고 멈춘 자리에 그대로 둔다. */
 ['wheel','keydown','mousedown'].forEach(t=>addEventListener(t,userInput,{passive:true}));
 addEventListener('touchstart',()=>{touching=true;userInput()},{passive:true});
 ['touchend','touchcancel'].forEach(t=>addEventListener(t,()=>{touching=false},{passive:true}));

 /* ---------- 갱신 ---------- */
 let pending=false;
 const schedule=()=>{if(!pending){pending=true;requestAnimationFrame(()=>{pending=false;if(introFrame())schedule()})}};
 addEventListener('scroll',schedule,{passive:true});
 const layout=()=>{if(I)I.cur=-1;schedule()};
 addEventListener('resize',layout);
 document.addEventListener('visibilitychange',schedule);
 reduce.addEventListener('change',()=>{userInput();if(I){I.layers.forEach(L=>{L.style.clipPath='';L.style.transform='';L.style.filter='';L.style.zIndex=''})}layout()});
 document.fonts?.ready.then(layout);schedule();
})();


/* ==================== v913.js ==================== */
;/* V9.13 — 소개 문장 단어 채움 (Awwwards · Sol, Scroll-based Text Highlight 방식) */
(()=>{
 'use strict';
 const box=document.querySelector('.about-statement-clean');if(!box)return;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const words=[];
 box.querySelectorAll('.asc-row>span').forEach(span=>{
  const parts=span.textContent.split(/(\s+)/);span.textContent='';
  parts.forEach(t=>{if(/^\s+$/.test(t)){span.append(t);return}if(!t)return;const w=document.createElement('span');w.className='w';w.textContent=t;span.append(w);words.push(w)});
 });
 const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
 let shown=0,target=0,raf=0;
 function measure(){
  const r=box.getBoundingClientRect(),H=innerHeight;
  // 문장 윗부분이 화면 85% 지점에 닿을 때 시작, 문장 아랫부분이 화면 55% 지점에 닿을 때 끝
  const start=H*.95,end=H*.45;
  target=reduce.matches?1:(r.top<H*.98&&r.bottom>0?1:(r.top>H?0:target));   /* v14: 보이기 시작하면 바로 채운다(스크롤 위치로 나누지 않음) */
 }
 function paint(){
  shown+= (target-shown)*.18;if(Math.abs(target-shown)<.001)shown=target;
  const n=words.length,spread=2.2;
  words.forEach((w,i)=>w.style.setProperty('--f',String(clamp((shown*(n+spread)-i)/spread).toFixed(3))));
  raf=shown!==target?requestAnimationFrame(paint):0;
 }
 const tick=()=>{measure();if(!raf)raf=requestAnimationFrame(paint)};
 addEventListener('scroll',tick,{passive:true});addEventListener('resize',tick);reduce.addEventListener('change',tick);tick();
})();


/* ==================== v914.js ==================== */
;/* V9.14 — 장면 조각 담기 '하는 방법' 슬라이드, 체험 페이지에서 돌아오면 떠났던 위치와 상태 복원 */
(()=>{
 'use strict';
 // V9.24: 게임은 첫 화면(#hx)에 있다. '게임 시작하기'를 누른 상태를 open으로 저장한다.
 const hx=document.getElementById('hx');if(!hx)return;
 const ss={get:k=>{try{return sessionStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{sessionStorage.setItem(k,v)}catch(e){}},del:k=>{try{sessionStorage.removeItem(k)}catch(e){}}};
 const pg={get open(){return hx.classList.contains('is-playing')},set open(v){if(!v)return;if(window.__hxPlay)window.__hxPlay(true);else window.__hxPlayPending=true},classList:{remove(){},add(){}}};

 /* ---------- 체험 페이지로 떠날 때 상태 저장 ---------- */
 document.addEventListener('click',e=>{
  const a=e.target.closest('a[href^="picnic.html"],a[href^="room.html"]');if(!a)return;
  const eaten=[...document.querySelectorAll('.vh-word.is-eaten')].map(w=>({film:w.dataset.film,word:w.dataset.word}));
  ss.set('pf-return',JSON.stringify({y:scrollY,open:pg.open,eaten,t:Date.now(),panel:document.documentElement.dataset.work,hostY:window.frameElement ? window.parent.scrollY : scrollY}));
 },true);

 addEventListener('pageshow',e=>{if(e.persisted){ss.del('pf-return');ss.del('pf-return-now')}});
 /* ---------- 돌아왔을 때 복원 ---------- */
 const params=new URLSearchParams(location.search);
 const navType=(performance.getEntriesByType&&performance.getEntriesByType('navigation')[0]||{}).type;
 const raw=ss.get('pf-return');
 const now=ss.get('pf-return-now');
 // A restored game panel owns its own collected pieces.
 if(!window.frameElement && raw){try{if(JSON.parse(raw).panel==='game')return}catch{}}
 ss.del('pf-return-now');
 if(raw&&(now||params.has('return')||navType==='back_forward')){
  let st=null;try{st=JSON.parse(raw)}catch(e){}
  ss.del('pf-return');
  if(params.has('return')){params.delete('return');history.replaceState(null,'',location.pathname+(params.toString()?'?'+params:'')+location.hash)}
  if(st&&Date.now()-st.t<6*3600e3){
   if('scrollRestoration' in history)history.scrollRestoration='manual';
   const jump=()=>scrollTo({top:st.y,behavior:'instant'});
   if(st.open){pg.classList.remove('is-guide');pg.open=true}
   jump();
   const refill=()=>{
    const api=window.__collectDebug;
    if(api&&st.eaten&&st.eaten.length){
     st.eaten.forEach(({film,word})=>{
      const el=[...api.words].find(w=>w.dataset.film===film&&w.dataset.word===word),bin=api.bins.find(b=>b.dataset.film===film);
      if(el&&bin&&!el.classList.contains('is-eaten'))api.collect(el,bin);
     });
    }
    jump();setTimeout(jump,1700);
   };
   (document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve()).then(()=>setTimeout(refill,450));
  }
 }
})();


/* ==================== v915.js ==================== */
;/* V9.15 — 체험 페이지 전환 연출(소풍: 바탕색 상자가 화면을 채움 / 현우방: 로봇 스캔), 게임 첫 클릭에 배경음 7% */
(()=>{
 'use strict';
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 let ctx=null;
 const ac=()=>{try{ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();if(ctx.state==='suspended')ctx.resume();return ctx}catch(e){return null}};
 function tone(f,type,dur,vol,delay=0,to=null){const c=ac();if(!c)return;const t=c.currentTime+delay,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+dur);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g).connect(c.destination);o.start(t);o.stop(t+dur+.03)}
 const sfxPicnic=()=>{[523.25,659.25,783.99,1046.5].forEach((f,i)=>tone(f,'triangle',.28,.11,i*.09));tone(196,'sine',.7,.06,0,392)};
 const sfxScan=()=>{tone(220,'sawtooth',1.05,.07,0,1760);tone(880,'square',.06,.05,.02);tone(1320,'square',.06,.05,1.0);tone(1760,'sine',.25,.07,1.05)};

 const bgm=document.getElementById('site-bgm');
 function fadeBgm(ms){if(!bgm||bgm.paused)return;const v0=bgm.volume,t0=performance.now();const step=n=>{const p=Math.min(1,(n-t0)/ms);bgm.volume=Math.max(0,v0*(1-p));if(p<1)requestAnimationFrame(step);else bgm.pause()};requestAnimationFrame(step)}

 function visitExperience(href){
  const owner=window.frameElement?.closest('#story-panel') ? window.parent : window;
  owner.location.assign(href);
 }
 function goPicnic(a,href){
  const r=a.getBoundingClientRect(),ov=document.createElement('div'),box=document.createElement('div');
  ov.className='go-overlay';box.className='go-box';ov.append(box);document.body.append(ov);
  Object.assign(box.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});
  sfxPicnic();fadeBgm(700);
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
   const d=Math.hypot(innerWidth,innerHeight);
   Object.assign(box.style,{left:'0px',top:'0px',width:innerWidth+'px',height:innerHeight+'px',borderRadius:'0px'});
  }));
  setTimeout(()=>visitExperience(href),880);
 }
 function goRoom(href){
  const ov=document.createElement('div');ov.className='go-overlay';
  ov.innerHTML='<div class="go-scan"></div><div class="go-beam"><span>TUMGO SCAN · 현우의 원룸으로 이동</span></div>';
  document.body.append(ov);sfxScan();fadeBgm(900);
  requestAnimationFrame(()=>{ov.querySelector('.go-scan').classList.add('is-run');ov.querySelector('.go-beam').classList.add('is-run')});
  setTimeout(()=>visitExperience(href),1200);
 }
 document.addEventListener('click',e=>{
  const a=e.target.closest('a[href^="picnic.html"],a[href^="room.html"]');if(!a)return;
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.button!==0)return;
  e.preventDefault();e.stopImmediatePropagation();
  const href=a.getAttribute('href');
  if(reduce.matches){visitExperience(href);return}
  if(href.startsWith('room'))goRoom(href);else goPicnic(a,href);
 },true);
 // 뒤로 가기로 돌아왔을 때 전환 막이 남아 있지 않게
 addEventListener('pageshow',()=>document.querySelectorAll('.go-overlay').forEach(o=>o.remove()));

 /* 게임 무대를 처음 누르는 순간 배경음 7% */
 const stage=document.getElementById('play-stage');
 if(stage&&bgm){
  stage.addEventListener('pointerdown',()=>{
   if(!bgm.paused)return;
   bgm.volume=0;bgm.play().then(()=>{const t0=performance.now();const up=n=>{const p=Math.min(1,(n-t0)/2200);bgm.volume=.07*p;if(p<1&&!bgm.paused)requestAnimationFrame(up)};requestAnimationFrame(up)}).catch(()=>{});
  },true);
 }
})();


/* ==================== v917.js ==================== */
;/* V9.17 — 반찬통 카드 세 시대 전환, 틈GO 소개 빛 굴절·크롬 효과, 노이즈 */
(()=>{
 'use strict';
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');

 /* 반찬통 카드: 마우스를 올린 시대가 넓어진다. 가만히 두면 1999 → 2007 → 2026 순서로 돈다 */
 const era=document.querySelector('.feature-media--era');
 if(era){
  const slices=[...era.querySelectorAll('.era-slice')];let i=0,hover=false;
  const on=k=>{i=k;slices.forEach((s,n)=>s.classList.toggle('is-on',n===k))};
  era.addEventListener('pointermove',e=>{hover=true;const r=era.getBoundingClientRect(),x=(e.clientX-r.left)/r.width;on(Math.min(2,Math.floor(x*3)))});
  era.addEventListener('pointerleave',()=>{hover=false});
  era.addEventListener('focus',()=>{hover=true});era.addEventListener('blur',()=>{hover=false});
  if(!reduce.matches)setInterval(()=>{if(!hover&&!document.hidden)on((i+1)%3)},2600);
 }

 /* 틈GO 소개: 장면이 바뀌는 동안 유리를 통과한 빛처럼 일그러지고 색이 갈라진다 */
 const art=document.querySelector('#tumgo-intro .tumgo-art'),frame=art&&art.querySelector('.poster-frame');
 const f=document.getElementById('tg-refract');
 if(art&&frame&&f){
  const disp=f.querySelector('feDisplacementMap'),offs=f.querySelectorAll('feOffset'),turb=f.querySelector('feTurbulence');
  const sheen=document.createElement('span');sheen.className='tg-sheen';sheen.setAttribute('aria-hidden','true');art.append(sheen);
  let last=-1;
  window.__tgGlass=(g,sweep)=>{
   if(reduce.matches)g=0;
   if(Math.abs(g-last)<.004)return;last=g;const bn=document.querySelector('#tumgo-intro .tb-big');if(bn)bn.style.setProperty('--g',g.toFixed(3));
   if(g<.01){frame.style.filter='';sheen.style.opacity='0';return}
   disp.setAttribute('scale',(g*38).toFixed(1));
   offs[0].setAttribute('dx',(g*7).toFixed(1));offs[1].setAttribute('dx',(-g*7).toFixed(1));
   turb.setAttribute('baseFrequency',`${(.004+.004*g).toFixed(4)} ${(.012+.012*g).toFixed(4)}`);
   frame.style.filter='url(#tg-refract)';
   sheen.style.opacity=(g*.9).toFixed(3);sheen.style.backgroundPosition=`${(100-sweep*100).toFixed(1)}% 0`;
  };
 }

 /* 수거 다음의 일 무대에도 노이즈 */
 const jp=document.querySelector('#tumgo-journey .pull-pin');
 if(jp){const g=document.createElement('span');g.className='grain-layer';g.setAttribute('aria-hidden','true');jp.prepend(g)}
})();


/* ==================== v918.js ==================== */
;/* V9.18 — 콜라주 첫 화면: 구간마다 배경색 전환, 사진마다 다른 속도로 움직이는 깊이감 */
(()=>{
 'use strict';
 const cl=document.querySelector('.cl');if(!cl)return;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 requestAnimationFrame(()=>cl.classList.add('is-in'));
 const zones=[...cl.querySelectorAll('.cl-zone')];
 const paint=z=>{cl.style.setProperty('--cl-bg',z.dataset.bg);cl.style.setProperty('--cl-fg',z.dataset.fg)};
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('is-in');paint(e.target)}}),{threshold:.4});
 zones.forEach(z=>io.observe(z));
 const phs=[...cl.querySelectorAll('.cl-ph')];let tick=false;
 function run(){tick=false;
  if(reduce.matches||innerWidth<=760){phs.forEach(p=>p.style.transform='');return}
  const H=innerHeight;
  phs.forEach(p=>{const r=p.closest('.cl-work').getBoundingClientRect();if(r.bottom<-H||r.top>2*H)return;
   const c=r.top+r.height/2-H/2;p.style.transform=`translate3d(0,${(c*parseFloat(p.dataset.speed||0)).toFixed(1)}px,0)`});
 }
 addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(run)}},{passive:true});
 addEventListener('resize',run);run();
})();





/* ==================== v920.js ==================== */
;/* V9.20 — 첫 구간 배경 그라데이션 계산, 소개 순차 등장과 물감 번짐 */
(()=>{
 'use strict';
 const cl=document.querySelector('.cl');
 if(cl){
  const zones=[['.cl-hero','#101214'],['.cl-memory','#f1dfbf']].map(([s,c])=>[cl.querySelector(s),c]).filter(z=>z[0]);
  function grad(){
   const H=cl.offsetHeight,top=cl.getBoundingClientRect().top+scrollY,blend=Math.min(innerHeight*.35,260),stops=[];
   zones.forEach(([el,c],i)=>{const a=el.getBoundingClientRect().top+scrollY-top,b=a+el.offsetHeight;
    const s=i===0?0:a+blend,e=i===zones.length-1?H:b-blend;stops.push(`${c} ${(s/H*100).toFixed(2)}%`,`${c} ${(e/H*100).toFixed(2)}%`)});
   cl.style.setProperty('--cl-grad',`linear-gradient(180deg, ${stops.join(', ')})`);
  }
  addEventListener('resize',grad);addEventListener('load',grad);document.fonts?.ready.then(grad);grad();
 }

 // 소개 구간은 V9.21(v921.js)에서 처리
})();


/* ==================== v921.js ==================== */
;/* V9.21 — 제작 과정 숫자 카운트, 소개 카드: 물방울 낙하 → 파문 → 우유에 에스프레소처럼 번져 젖은 천 카드가 된다 */
(()=>{
 'use strict';


 /* ---------- 소개 문장: '혼자'를 크게 ---------- */
 const row2=document.querySelector('#about .ab-row2 > span');
 if(row2)row2.innerHTML='<span class="ab-solo">혼자</span> 만들었습니다.';

 // 소개 카드는 V9.22(v922.js)에서 처리
})();


/* ==================== v922.js ==================== */
;/* V9.22 — 틈GO 소개 배경을 영상으로(01 조우 · 02 고민 · 03 수거),
   소개 카드: 에스프레소 한 방울이 우유에 떨어져 파문 → 소용돌이로 섞이며 → 한 방울 얼룩으로 남는다 */
(()=>{
 'use strict';
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));

 /* ---------- 틈GO 소개: 단계마다 해당 영상 재생 ---------- */
 const intro=document.getElementById('tumgo-intro');
 if(intro){
  const vids=[...intro.querySelectorAll('.zone-video')];
  const big=intro.querySelector('.tb-big-n');
  const words=['조우','고민','수거'];
  let w=intro.querySelector('.tb-big-w');
  if(big&&!w){w=document.createElement('span');w.className='tb-big-w';big.after(w)}
  vids.forEach((v,i)=>{v.preload='none';v.muted=true;v.setAttribute('muted','')});   /* v14: 첫 화면에서 미리 받지 않고, 구간이 1.5화면 앞으로 다가오면 첫 영상만 받기 시작 */
  if('IntersectionObserver' in window){const pre=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){if(vids[0])vids[0].preload='auto';pre.disconnect()}},{rootMargin:'0px 0px 150% 0px'});pre.observe(intro)}else if(vids[0])vids[0].preload='auto';
  let cur=-1,inView=false;
  function show(i){
   if(i===cur)return;cur=i;
   vids.forEach((v,k)=>{
    const on=k===i;v.classList.toggle('is-play',on);
    if(on&&inView){if(v.preload!=='auto')v.preload='auto';const p=v.play();p&&p.catch(()=>{})}
    else setTimeout(()=>{if(!v.classList.contains('is-play'))v.pause()},700);
   });
   if(w){w.textContent=words[i]||'';w.classList.remove('is-in');void w.offsetWidth;w.classList.add('is-in')}
  }
  const read=()=>{const n=parseInt(big?.dataset.n||'1',10)-1;show(clamp(n,0,2))};
  if(big)new MutationObserver(read).observe(big,{attributes:true,attributeFilter:['data-n']});
  new IntersectionObserver(es=>es.forEach(e=>{inView=e.isIntersecting;
   const v=vids[cur];if(!v)return;if(inView){const p=v.play();p&&p.catch(()=>{})}else v.pause()}),{threshold:.05}).observe(intro);
  read();
 }

 /* ---------- 소개: 에스프레소 한 방울 ---------- */
 const ab=document.getElementById('about');
 if(!ab||!ab.querySelector('.ab-pin'))return;
 const pin=ab.querySelector('.ab-pin'),card=ab.querySelector('.ab-card'),steps=[...ab.querySelectorAll('.ab-step')];
 const DROP=1.6;            // 물방울 장면에 쓰는 스크롤 칸 수
 const DUR=5.2;             // 떨어지고 얼룩으로 굳기까지 걸리는 시간(초)
 let t0=-1,visible=false,gl=null,prog=null,U={},inst=false;const SPD=2;
 /* V10: 한 번 끝까지 본 뒤에는(또는 skip) 이 탭을 닫기 전까지 완성된 모습 그대로 둔다 */
 const KEY='ab-done';let done=false;try{done=sessionStorage.getItem(KEY)==='1'}catch(e){}
 function finish(){if(done)return;done=true;try{sessionStorage.setItem(KEY,'1')}catch(e){}ab.classList.add('is-done');}
 if(done)ab.classList.add('is-done','is-restored');

 const cv=document.createElement('canvas');cv.className='ab-gl';cv.setAttribute('aria-hidden','true');pin.prepend(cv);
 try{gl=cv.getContext('webgl',{premultipliedAlpha:false,antialias:false})}catch(e){gl=null}
 if(gl){
  const vs='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const fs=`precision highp float;
uniform vec2 uRes,uC;uniform float uR,uT,uTime,uDpr;
const float PI=3.14159265;
float h1(float x){return fract(sin(x*127.1)*43758.5453);}
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;mat2 m=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<5;i++){v+=a*n(p);p=m*p;a*=.5;}return v;}
float fbm3(vec2 p){float v=0.,a=.5;mat2 m=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<3;i++){v+=a*n(p);p=m*p;a*=.5;}return v;}
/* 둥글게 감긴 각도 노이즈 (θ가 한 바퀴 돌면 이어지게) */
float angN(float th,float f,float s){return fbm3(vec2(cos(th),sin(th))*f+s);}
float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float sdSeg(vec2 p,vec2 a,vec2 b,float ra,float rb){vec2 pa=p-a,ba=b-a;float t=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*t)-mix(ra,rb,t);}
/* 한 방울 얼룩: 들쭉날쭉한 몸통 + 끝이 동그랗게 맺힌 팔 */
float stainD(vec2 q,float R,float grow,float s){
 float r=length(q),th=atan(q.y,q.x);
 float body=r-R*(.93+.09*angN(th,1.4,3.1)+.035*angN(th,4.5,7.7));
 float d=body;
 for(int i=0;i<13;i++){
  float fi=float(i);
  float a=(fi+.5*h1(fi*2.3))/13.*2.*PI;
  float len=R*(.05+.30*pow(h1(fi*9.1),1.8))*grow;
  if(len<1.)continue;
  vec2 dir=vec2(cos(a),sin(a));
  float w=(4.+7.*h1(fi*5.3))*s;
  vec2 p0=dir*R*.86,p1=dir*(R*.92+len);
  /* 팔이 살짝 휘어진다 */
  vec2 bend=vec2(-dir.y,dir.x)*(h1(fi*1.7)-.5)*len*.35;
  float arm=min(sdSeg(q,p0,p0+(p1-p0)*.55+bend,w,w*.6),sdSeg(q,p0+(p1-p0)*.55+bend,p1,w*.6,w*.42));
  float tip=length(q-p1)-w*(.75+.5*h1(fi*8.8));
  d=smin(d,min(arm,tip),9.*s);
 }
 return d+(fbm3(q/(14.*s))-.5)*3.*s;
}
vec3 milk=vec3(.953,.937,.906);
vec3 esp=vec3(.30,.17,.08);
vec3 crema=vec3(.62,.40,.20);
vec3 latte=vec3(.86,.75,.58);
vec3 paper=vec3(.94,.89,.80);
/* 물결 높이: 퍼지며 흩어지는 세 줄의 파동 */
float wave(float r,float t){
 if(t<=0.)return 0.;
 float hgt=0.;
 for(int i=0;i<3;i++){
  float fi=float(i);float tt=t-fi*.16;if(tt<=0.)continue;
  float front=tt*230.*uDpr;
  float x=(r-front)/(26.*uDpr);
  float env=exp(-x*x*.55)*exp(-tt*1.15)*(1.-fi*.25);
  hgt+=sin((r-front)/(7.5*uDpr)+fi)*env;
 }
 /* 중심의 출렁임 */
 hgt+=sin(r/(9.*uDpr)-t*14.)*exp(-r/(60.*uDpr))*exp(-t*2.2)*.8;
 return hgt/sqrt(1.+r/(120.*uDpr));
}
void main(){
 vec2 px=gl_FragCoord.xy;float s=uDpr;
 vec2 d=px-uC;float r=length(d);float th=atan(d.y,d.x);
 float T=uT;                 /* 시작 후 경과 초 (-1이면 아직) */
 float IMP=.62;              /* 닿는 순간 */
 float tt=T-IMP;             /* 닿은 뒤 경과 */
 /* 우유 표면: 창가 빛이 비친 듯 아주 옅은 밝기 차 */
 vec3 col=milk*(.985+.03*smoothstep(uRes.y*.9,0.,length(px-vec2(uRes.x*.3,uRes.y*1.05))));
 col*=1.-.03*fbm3(px/(220.*s));
 /* 파문으로 생기는 표면 기울기 */
 vec2 grad=vec2(0.);
 if(tt>0.){
  float e=1.5*s;
  float g=(wave(r+e,tt)-wave(r-e,tt))/(2.*e);
  grad=g*d/max(r,1.)*34.*s;
 }
 vec3 N=normalize(vec3(-grad,1.));
 vec3 L=normalize(vec3(-.45,.55,.7));
 /* 굴절: 얼룩 무늬를 기울기만큼 밀어서 본다 */
 vec2 q=d-grad*10.*s;float rq=length(q);float thq=atan(q.y,q.x);
 if(tt>0.){
  float R=uR;
  float spread=1.-exp(-tt*1.25);                    /* 퍼짐 */
  float settle=smoothstep(2.3,DURV,tt);             /* 얼룩으로 굳음 */
  float grow=smoothstep(0.,.38,tt);                 /* 튄 가시가 뻗음 */
  /* 소용돌이: 가운데일수록 많이 감기고, 결은 불규칙하게 비틀린다 */
  float swirl=(3.4*(1.-exp(-tt*.85)))*exp(-rq/(R*.6));
  float a=thq+swirl+(fbm3(q/(90.*s))-.5)*1.2;
  vec2 w=vec2(cos(a),sin(a))*rq/s;
  vec2 wq=w*.0095;
  vec2 warp=vec2(fbm(wq+vec2(1.7,tt*.07)),fbm(wq+vec2(8.3,2.8)-tt*.05));
  vec2 warp2=vec2(fbm(wq*1.9+warp*1.6+vec2(4.1,.6)),fbm(wq*1.9+warp*1.6+vec2(.9,6.2)));
  float marb=fbm(wq*1.4+warp2*2.2);
  float vein=1.-smoothstep(0.,.045,abs(marb-.5));           /* 우유가 접혀 들어간 가는 흰 결 */
  float vein2=1.-smoothstep(0.,.03,abs(fbm(wq*2.6+warp*3.)-.48));
  float scale=mix(.06,1.,spread);
  float sd=stainD(q/scale,R,grow,s/scale)*scale;
  float inside=1.-smoothstep(-1.4*s,1.4*s,sd);
  float mixAmt=smoothstep(.0,2.4,tt);
  float core=smoothstep(R*1.1*scale,0.,rq);
  float dens=clamp(mix(1.,.15,mixAmt)*(.55+.45*core)+(smoothstep(.42,.72,marb)-.4)*.9*(1.-settle),0.,1.);
  vec3 dye=mix(latte,esp,dens);
  dye=mix(dye,crema,smoothstep(.3,.6,marb)*(1.-smoothstep(.6,.8,marb))*.45*(1.-settle));
  dye=mix(dye,vec3(.97,.95,.9),max(vein*.85,vein2*.6)*smoothstep(.15,.9,tt)*(1.-settle));
  /* 굳은 얼룩: 안쪽은 종이빛, 가장자리로 갈수록 짙은 커피 테 */
  float rimD=-sd;
  float rimW=(6.+10.*angN(thq,3.,1.3))*s;
  float rim=smoothstep(rimW*3.,0.,rimD)*inside;
  float mottled=fbm(q/(42.*s)+5.);
  vec3 stain=mix(paper,latte,smoothstep(.45,.85,mottled)*.6+smoothstep(R*.25,R*1.05,rq)*.25);
  stain=mix(stain,vec3(.6,.38,.18),pow(rim,1.4)*.8);
  stain=mix(stain,vec3(.40,.22,.09),smoothstep(rimW*.55,0.,rimD)*inside*.7);
  float fib=n(vec2(q.x/(1.3*s),q.y/(7.*s)))*.5+n(vec2(q.x/(6.*s),q.y/(1.2*s)))*.5;
  stain*=1.-.05*fib-.035*n(q/(2.2*s));
  vec3 inner=mix(dye,stain,settle);
  inner=mix(inner,inner*vec3(.74,.64,.54),smoothstep(12.*s,0.,rimD)*(1.-settle)*.65*inside);
  /* 젖은 얼룩 바깥으로 살짝 번진 물기 */
  float halo=(1.-smoothstep(0.,7.*s,sd))*(1.-inside);
  col=mix(col,col*vec3(.94,.9,.85),halo*.6);
  col=mix(col,inner,inside);
  /* 가시 끝에 튄 작은 방울 */
  for(int i=0;i<7;i++){
   float fi=float(i);
   float aa=h1(fi*13.1)*2.*PI;float dist=R*(1.18+.16*h1(fi*4.4))*mix(.12,1.,spread);
   vec2 c=uC+vec2(cos(aa),sin(aa))*dist;
   float rr=(2.+3.8*h1(fi*7.7))*s*smoothstep(.05,.3,tt);
   float dd=length(px-c)-rr;
   float m=1.-smoothstep(-1.*s,1.*s,dd);
   vec3 dc=mix(mix(esp,latte,mixAmt),vec3(.6,.38,.18),settle);
   dc=mix(dc,dc*.75,smoothstep(-rr*.6,0.,dd));
   col=mix(col,dc,m);
  }
 }
 /* 빛: 파문의 결이 반짝이도록 */
 float diff=dot(N,L);
 vec3 V=vec3(0,0,1);
 float spec=pow(max(dot(reflect(-L,N),V),0.),70.);
 col*=.9+.1*(diff/.7);
 col+=spec*.55*step(0.,tt);
 /* 떨어지는 방울 */
 if(T>=0.&&T<IMP){
  float f=T/IMP;
  vec2 dp=uC+vec2(0.,(uRes.y-uC.y+40.*s)*(1.-f*f));
  vec2 dq=px-dp;
  float stretch=1.+f*f*.7;
  dq.y/=stretch;
  float R=15.*s;
  float tip=max(dq.y,0.)/(R*1.5);
  float dd=length(vec2(dq.x*(1.+tip*1.5),dq.y*.85))-R;
  float m=1.-smoothstep(-1.2*s,1.2*s,dd);
  /* 그림자: 떨어질수록 진하고 작아진다 */
  float sh=exp(-pow(length((px-uC)/(R*(3.2-f*1.8))),2.))*f*.22;
  col*=1.-sh;
  vec3 dc=mix(esp,crema,smoothstep(R,-R*.4,dq.x*.6+dq.y));
  float hl=smoothstep(R*.45,0.,length(dq-vec2(-R*.38,R*.3)));
  float hl2=smoothstep(R*.25,0.,length(dq-vec2(R*.35,-R*.4)))*.35;
  dc+=hl*.8+hl2;
  dc=mix(dc,esp*.6,smoothstep(-4.*s,0.,dd)*.6);
  col=mix(col,dc,m);
 }
 /* 튀어 오르는 작은 방울(왕관 모양) */
 if(tt>0.&&tt<.6){
  for(int i=0;i<9;i++){
   float fi=float(i);float aa=fi/9.*2.*PI+.3;
   float u=tt/.6;
   vec2 c=uC+vec2(cos(aa),sin(aa))*(18.*s+uR*.35*u)+vec2(0.,sin(u*PI)*26.*s);
   float rr=(4.5-3.*u)*s;
   float m=1.-smoothstep(rr-1.,rr+1.,length(px-c));
   col=mix(col,mix(esp,crema,.5)+.25*smoothstep(rr,0.,length(px-c-vec2(-1.2,1.2)*s)),m*(1.-u*.3));
  }
  float u=tt/.6;
  vec2 jc=uC+vec2(0.,sin(clamp(u*1.4,0.,1.)*PI)*62.*s);
  float jr=(6.-3.*u)*s;
  float jm=1.-smoothstep(jr-1.,jr+1.,length(px-jc));
  col=mix(col,crema+.3*smoothstep(jr,0.,length(px-jc-vec2(-1.5,1.5)*s)),jm*step(u,.72));
 }
 gl_FragColor=vec4(col,1.);
}`.replace('DURV',DUR.toFixed(2));
  const sh=(t,src)=>{const o=gl.createShader(t);gl.shaderSource(o,src);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)){console.warn(gl.getShaderInfoLog(o));return null}return o};
  const v=sh(gl.VERTEX_SHADER,vs),f=sh(gl.FRAGMENT_SHADER,fs);
  if(v&&f){prog=gl.createProgram();gl.attachShader(prog,v);gl.attachShader(prog,f);gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))prog=null}
  if(prog){gl.useProgram(prog);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
   const loc=gl.getAttribLocation(prog,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
   ['uRes','uC','uR','uT','uTime','uDpr'].forEach(k=>U[k]=gl.getUniformLocation(prog,k))}
 }
 if(prog)ab.classList.add('has-gl');else cv.remove();

 let dpr=1,W=0,H=0;
 function size(){dpr=Math.min(1.5,devicePixelRatio||1)*.65;   /* v12: 잉크 번짐은 부드러운 화면이라 65% 해상도로 그려 늘린다 */
 const r=pin.getBoundingClientRect();W=Math.round(r.width*dpr);H=Math.round(r.height*dpr);
  if(prog&&(cv.width!==W||cv.height!==H)){cv.width=W;cv.height=H;gl.viewport(0,0,W,H)}}
 function elapsed(now){if(window.__abFix!=null)return window.__abFix;if(reduce.matches||done||inst)return DUR+1;return t0<0?-1:(now-t0)/1000*SPD}
 function draw(now){
  if(!prog)return;
  const pr=pin.getBoundingClientRect(),cr=card.getBoundingClientRect();
  const cx=(cr.left+cr.width/2-pr.left)*dpr,cy=(pr.bottom-(cr.top+cr.height/2))*dpr;
  gl.uniform2f(U.uRes,W,H);gl.uniform2f(U.uC,cx,cy);gl.uniform1f(U.uR,Math.min(cr.width,cr.height)/2*dpr*.8);
  gl.uniform1f(U.uT,elapsed(now));gl.uniform1f(U.uTime,now/1000);gl.uniform1f(U.uDpr,dpr);
  gl.drawArrays(gl.TRIANGLES,0,3);
 }
 /* v14: 소개는 들어오는 즉시 읽혀야 한다.
    - 구간이 화면 아래쪽에 들어오기 시작하면 방울이 떨어지고(2배 빠르게), 다 내려오기 전에 얼룩이 거의 굳는다.
    - 바로가기로 곧장 도착하면(위쪽까지 와 있는데 아직 시작 전) 연출 없이 완성된 모습으로 둔다.
    - 문장·연락처·경력·바로가기 칸은 스크롤 단계로 나누지 않고 한꺼번에 보인다. */
 function measure(){
  const r=ab.getBoundingClientRect(),H=innerHeight;
  visible=r.bottom>0&&r.top<H;
  if(reduce.matches||done){steps.forEach(s=>s.classList.add('is-on'));ab.classList.add('is-formed');return}
  if(t0<0&&!inst){
   if(r.top<=H*.2&&r.bottom>H*.5)inst=true;          // 곧장 도착
   else if(r.top<H*.92)t0=performance.now();          // 다가오는 중
  }
  if(r.top>H*1.05&&!inst){t0=-1}                      // 위로 완전히 벗어나면 다음에 다시
  const ready=elapsed(performance.now())>DUR*.62;
  steps.forEach(s=>s.classList.toggle('is-on',ready));
  ab.classList.toggle('is-formed',ready);
  if(ready&&r.top<=H*.2)finish();
 }
 let running=false;
 let still=false;   /* v14: 얼룩이 다 굳으면 한 번만 그리고 멈춘다(크기가 바뀌면 다시) */
 let calmFrames=0;
 function loop(now){measure();draw(now);const settled=elapsed(now)>DUR+.5;calmFrames=settled?calmFrames+1:0;if(visible&&calmFrames<20&&!document.hidden){still=false;requestAnimationFrame(loop)}else{running=false;still=settled&&calmFrames>=20}}   /* 굳은 뒤에도 20프레임은 더 그려 크기 변화가 반영되게 */
 function kick(){measure();if(visible&&!running&&!still){running=true;requestAnimationFrame(loop)}}
 addEventListener('scroll',kick,{passive:true});
 addEventListener('resize',()=>{size();still=false;kick()});
 document.fonts?.ready.then(()=>{size();still=false;kick()});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){still=false;kick()}});
 size();kick();
 window.__abDrop=()=>({t:elapsed(performance.now()),gl:!!prog});
 window.__abStart=sec=>{t0=performance.now()-sec*1000};
 window.__abSkip=()=>{finish();kick()};
 window.__abDone=()=>done;
})();


/* ==================== v924.js ==================== */
;/* V9.24 — 첫 화면으로 돌아온 장면 조각 담기.
   처음에는 조각들이 배경에서 계속 떠다니고(영상 두 편도 뒤에서 반복), 가운데에 갈림길이 있다:
   '게임 시작하기'를 누르면 조각을 잡을 수 있고, '작품 바로 보기'를 누르면 아래 작품 소개로 내려간다.
   그릇마다 다 담으면 무엇이 열리는지 미리 적어 둔다. */
(()=>{
 'use strict';
 const hx=document.getElementById('hx');if(!hx)return;
 const stage=document.getElementById('play-stage'),gate=document.getElementById('hx-gate'),bar=document.getElementById('hx-bar');
 const playBtn=document.getElementById('hx-play'),backBtn=document.getElementById('hx-back');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');

 /* 그릇 아래에 '다 담으면 무엇이 열리는지' */
 const dest={memory:'1999년 소풍 체험',tumgo:'현우의 원룸 체험'};
 document.querySelectorAll('#vh-bins .vh-bin').forEach(b=>{
  if(b.querySelector('.hx-dest'))return;
  const d=document.createElement('span');d.className='hx-dest';
  d.innerHTML=`다 담으면 <b>${dest[b.dataset.film]||'체험'}</b>`;
  b.append(d);
 });

 /* 처음에는 조각을 잡을 수 없다(키보드로도) */
 const words=()=>[...document.querySelectorAll('#vh-words .vh-word')];
 function lock(on){
  stage.inert=on;
  words().forEach(w=>{if(on){w.dataset.tab=w.getAttribute('tabindex')??'';w.setAttribute('tabindex','-1')}else if('tab' in w.dataset){w.dataset.tab===''?w.removeAttribute('tabindex'):w.setAttribute('tabindex',w.dataset.tab);delete w.dataset.tab}});
 }
 function play(on){
  const was=hx.classList.contains('is-playing');   // v10.9: 처음 열 때는 게임 버튼에 초점을 주지 않음(게임에서 돌아올 때만)
  hx.classList.toggle('is-playing',on);
  gate.setAttribute('aria-hidden',String(on));gate.inert=on;
  bar.hidden=!on;lock(!on);
  if(on){
   requestAnimationFrame(()=>dispatchEvent(new Event('resize')));   // 조각 자리 다시 잡기
   const r=hx.getBoundingClientRect();if(Math.abs(r.top)>4)scrollTo({top:scrollY+r.top,behavior:reduce.matches?'instant':'smooth'});
   setTimeout(()=>words().find(w=>!w.classList.contains('is-eaten'))?.focus({preventScroll:true}),400);
  }else{
   resetGame();setTimeout(()=>{if(!hx.classList.contains('is-playing'))resetGame()},1700);   // 마지막 조각 직후에 돌아와도(1.5초 뒤 열림) 다시 비운다
   if(was)playBtn.focus({preventScroll:true});
  }
 }
 /* 처음 화면으로 돌아가면 퍼즐을 처음 상태로: 담은 조각, 그릇, 열린 작품 화면, 완료 창 모두 */
 function resetGame(){
  const api=window.__collectDebug;if(!api)return;
  const dirty=document.querySelector('#vh-words .is-eaten,#vh-words .is-in,#vh-bins .is-full,#vh-bins .is-gone,#vh-unlock .is-on');
  const dlg=document.getElementById('vh-done');if(dlg&&dlg.open)dlg.close();
  if(dirty)api.resetAll();
 }
 window.__hxPlay=play;
 playBtn.addEventListener('click',()=>play(true));
 backBtn.addEventListener('click',()=>play(false));
 addEventListener('keydown',e=>{if(e.key==='Escape'&&hx.classList.contains('is-playing')&&!document.querySelector('dialog[open]'))play(false)});
 play(!!window.__hxPlayPending);

 /* 배경 영상: 첫 화면이 보일 때만 재생 */
 const vids=[...stage.querySelectorAll('.vh-backdrop video')];
 const run=on=>vids.forEach(v=>{if(on&&!reduce.matches){const p=v.play();p&&p.catch(()=>{})}else v.pause()});
 new IntersectionObserver(es=>es.forEach(e=>run(e.isIntersecting)),{threshold:.05}).observe(hx);
})();


/* ==================== v925.js ==================== */
;/* V9.25 — 틈GO 인트로: 밤하늘에서 계단 위 주인공까지 내려오고,
   배경이 흐려지면 주인공 실루엣 주변에 장면 사진이 떠다니며 선으로 이어진다.
   스크롤 단계(휠 한 칸 ≈ 100px): 들어오기 3칸 → 내려오기 5칸 → 사진 3칸 → 제목 3칸 → 머무름 1칸 */
(()=>{
 'use strict';
 const sec=document.getElementById('cl-tumgo');if(!sec||!sec.classList.contains('tgn'))return;
 const pin=sec.querySelector('.tgn-pin'),bg=sec.querySelector('.tgn-bg'),bgImg=sec.querySelector('.tgn-bg-img'),hero=sec.querySelector('.tgn-hero');
 const bgOff=sec.querySelector('.tgn-bg-off'),capA=sec.querySelector('.tgn-cap--a'),capB=sec.querySelector('.tgn-cap--b'),copy=sec.querySelector('.tgn-copy'),cue=sec.querySelector('.tgn-scroll');
 const phs=[...sec.querySelectorAll('.tgn-ph')],svg=sec.querySelector('.tgn-lines');
 const hasBag=!!pin.querySelector('.tumgo-bag');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),seg=(v,a,b)=>clamp((v-a)/(b-a)),ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
 bg.append(hero);                                   // 주인공은 배경과 함께 움직이고, 흐림은 배경 그림에만
 const markEmpty=()=>bg.classList.add('is-empty');
 bgImg.addEventListener('error',markEmpty);if(bgImg.complete&&!bgImg.naturalWidth)markEmpty();
 const desktopKeep=()=>matchMedia('(min-width: 961px)').matches&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
 const TICK=100,D=(desktopKeep()?18:15)*TICK;   // 데스크톱: 끝의 휠 세 칸은 다음 화면으로 넘어가는 크로마 전환                          // 스크롤 길이(섹션 높이에 반영)
 sec.style.setProperty('--tgn-len',D+'px');
 const A=[3,8,11,14].map(k=>k*TICK);                // 단계 경계
 const anchorAt={head:[.42,.12],phone:[.30,.285],chest:[.58,.40],knee:[.62,.66],foot:[.55,.945]};   // 주인공 그림 안의 위치(가로, 세로 비율)
 // 연결선
 const NS='http://www.w3.org/2000/svg';
 const lines=phs.map(()=>{const g=document.createElementNS(NS,'g');const l=document.createElementNS(NS,'line');const c=document.createElementNS(NS,'circle');c.setAttribute('r','4');g.append(l,c);svg.append(g);return {g,l,c}});
 const seeds=phs.map((_,i)=>({a:i*1.9+.3,b:i*2.7+1.1,sx:.11+i*.017,sy:.09+i*.013}));
 let cur=0,target=0,visible=false,raf=0;
 /* 가로등: 꺼진 채 시작 → 스크롤 두 칸쯤에서 두 번 깜빡이고 켜진다 */
 const FLICK=[[0,0],[90,1],[230,0],[310,1],[630,0]];   // [ms, 꺼짐(1)/켜짐(0)]
 let lampT0=-1;
 function lamp(s,now){
  if(reduce.matches){bgOff.style.opacity=0;return}
  if(s<120&&lampT0>=0)lampT0=-1;
  if(s>=200&&lampT0<0)lampT0=now;
  if(lampT0<0){bgOff.style.opacity=1;return}
  const e=now-lampT0;let st=0;for(const [t,v] of FLICK)if(e>=t)st=v;
  bgOff.style.opacity=st;
 }
 function measure(){const r=sec.getBoundingClientRect();target=clamp(-r.top,0,D);visible=r.bottom>0&&r.top<innerHeight;if(reduce.matches)target=D}
 function frame(now){
  raf=0;cur+=(target-cur)*(reduce.matches?1:.11);if(Math.abs(target-cur)<.3)cur=target;
  const s=cur,t=now/1000;
  const pE=seg(s,0,A[0]),pD=ease(seg(s,A[0]*.5,A[1])),pF=ease(seg(s,A[1],A[2])),pT=ease(seg(s,A[2],A[3]));
  // 1·2. 하늘 → 계단: 배경이 위로 올라간다
  const range=Math.max(0,bg.offsetHeight-pin.offsetHeight);
  bg.style.transform=`translate3d(-50%,${(-range*(pE*.06+pD*.94)).toFixed(1)}px,0)`;
  capA.style.opacity=(seg(s,40,220)*(1-seg(s,A[0]+60,A[0]+260))).toFixed(3);
  capB.style.opacity=(seg(s,A[1]-260,A[1]-40)*(1-seg(s,A[2]+40,A[2]+220))).toFixed(3);
  cue.style.opacity=(1-seg(s,20,160)).toFixed(3);
  const pH=ease(seg(s,A[1]-320,A[1]-40));
  hero.style.opacity=1;bg.style.setProperty('--hs',1);   // 주인공은 처음부터 계단 위에 있고, 카메라가 내려가며 만난다
  // 3. 배경 흐림 + 주인공 실루엣
  bgImg.style.filter=pF>0?`blur(${(pF*4.5).toFixed(2)}px) brightness(${(1-pF*.45).toFixed(3)}) saturate(${(1-pF*.3).toFixed(3)})`:'';
  bg.style.setProperty('--dim',pF.toFixed(3));
  // 주인공은 흐리지 않고 그대로, 배경과 살짝 떨어져 보이게만
  hero.style.filter=pF>0?`drop-shadow(0 0 24px rgb(0 0 0 / ${(pF*.55).toFixed(2)}))`:'';
  bgOff.style.filter=bgImg.style.filter;
  lamp(s,now);
  // 사진: 하나씩 나타나 아주 천천히 떠다닌다
  const hr=hero.getBoundingClientRect(),pr=pin.getBoundingClientRect();
  phs.forEach((f,i)=>{
   const k=ease(seg(s,A[1]+i*55,A[1]+i*55+170));
   const sd=seeds[i],dx=Math.sin(t*sd.sx+sd.a)*9,dy=Math.cos(t*sd.sy+sd.b)*8,rot=Math.sin(t*sd.sx*.7+sd.b)*.8;
   f.style.opacity=k.toFixed(3);
   f.style.transform=`translate3d(${dx.toFixed(1)}px,${(dy+(1-k)*24).toFixed(1)}px,0) rotate(${rot.toFixed(2)}deg) scale(${(.94+.06*k).toFixed(3)})`;
   const L=lines[i];
   if(k<.02||hr.width<2){L.g.style.opacity=0;return}
   const r=f.getBoundingClientRect(),[ax,ay]=anchorAt[f.dataset.a]||[.5,.5];
   if(r.width<2){L.g.style.opacity=0;return}            // 숨긴 사진(휴대폰)의 선은 그리지 않는다
   const x2=hr.left+hr.width*ax-pr.left,y2=hr.top+hr.height*ay-pr.top;
   const cx=Math.max(r.left,Math.min(x2+pr.left,r.right))-pr.left,cy=Math.max(r.top,Math.min(y2+pr.top,r.bottom))-pr.top;
   const x1=cx+(x2-cx)*.0,y1=cy;
   const xe=x1+(x2-x1)*k,ye=y1+(y2-y1)*k;
   L.l.setAttribute('x1',x1.toFixed(1));L.l.setAttribute('y1',y1.toFixed(1));L.l.setAttribute('x2',xe.toFixed(1));L.l.setAttribute('y2',ye.toFixed(1));
   L.c.setAttribute('cx',x2.toFixed(1));L.c.setAttribute('cy',y2.toFixed(1));L.c.style.opacity=k>.95?1:0;
   L.g.style.opacity=(k*(1-pT*.35)).toFixed(3);
  });
  // 4. 제목
  const titleProgress=hasBag?1:pT;
  copy.style.opacity=titleProgress.toFixed(3);copy.style.transform=`translate3d(0,${(30*(1-titleProgress)).toFixed(1)}px,0)`;
  copy.inert=titleProgress<.5;
  if(visible&&(Math.abs(target-cur)>.3||pF>0||s>A[1]-320||(lampT0>=0&&now-lampT0<700)))raf=requestAnimationFrame(frame);
 }
 const kick=()=>{measure();if(visible&&!raf)raf=requestAnimationFrame(frame)};
 addEventListener('scroll',kick,{passive:true});addEventListener('resize',kick);
 kick();raf=raf||requestAnimationFrame(frame);
 window.__tgn={get s(){return cur},jump(v){cur=target=v}};
})();


/* ==================== v927.js ==================== */
;/* V9.27
   1. 반찬통의 왕복: 화면은 고정, 스크롤할 때마다 사진 6장이 천장에서 고무줄에 매달린 돌처럼 떨어져 출렁이다 멈춘다.
   2. 틈GO: 밤 인트로 → 01 조우·02 고민·03 수거 → 수거 다음의 일을 화면 고정 상태에서 크로마·지글 효과로 전환.
      '틈GO' 글자는 맨 위에 고정된 채 그대로 남는다. */
(()=>{
 'use strict';
 const reduce=matchMedia('(prefers-reduced-motion: reduce)'),desk=matchMedia('(min-width: 961px)'),wide=matchMedia('(min-width: 761px)');
 const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));

 /* ================= 1. 반찬통 사진 낙하 ================= */
 const mem=document.getElementById('cl-memory');
 if(mem){
  const figs=[...mem.querySelectorAll('.cl-ph')],collage=mem.querySelector('.cl-collage');
  const tilt=[-2.2,1.6,-1.2,2.1,-1.6,1.2];
  const S=figs.map((f,i)=>({f,i,y:0,v:0,rot:0,on:false,hide:0,init:false}));
  const STEP=110,FIRST=30;                       // 휠 한 칸쯤마다 한 장
  mem.style.setProperty('--drop-len',(FIRST+STEP*figs.length+260)+'px');
  function hiddenOffset(s){const r=collage.getBoundingClientRect(),top=r.top+s.f.offsetTop;return -(Math.max(0,top)+s.f.offsetHeight+90)}
  function targetsPinned(){const p=-mem.getBoundingClientRect().top;S.forEach(s=>{s.on=p>FIRST+s.i*STEP})}
  const io=new IntersectionObserver(es=>es.forEach(e=>{const s=S.find(x=>x.f===e.target);if(!s)return;if(e.isIntersecting)s.on=true;else if(e.boundingClientRect.top>innerHeight)s.on=false;kick()}),{threshold:.2});
  let mobileObs=false;
  function mode(){
   if(!wide.matches&&!mobileObs){figs.forEach(f=>io.observe(f));mobileObs=true}
   if(wide.matches&&mobileObs){figs.forEach(f=>io.unobserve(f));mobileObs=false}
  }
  let last=0,raf=0;
  function integrate(s,hid,dt,still){
    let moving=false;
    if(!s.init){s.y=s.on?0:hid;s.locked=!s.on;s.init=true}
    if(still){s.y=0;s.v=0}
    else{
     const tgt=s.on?0:hid,k=s.on?95:170,c=s.on?9.5:26;
     if(!s.on&&s.locked){s.y=tgt;s.v=0}              // 숨어 있는 동안은 화면 밖에 붙여 둔다
     else{
      if(s.on)s.locked=false;
      const a=-k*(s.y-tgt)-c*s.v;s.v+=a*dt;s.y+=s.v*dt;
      if(Math.abs(s.y-tgt)<.4&&Math.abs(s.v)<4){s.y=tgt;s.v=0;if(!s.on)s.locked=true}else moving=true;
     }
    }
    s.rot=clamp(s.v*.011,-7,7);
    return moving;
  }
  function step(now){
   raf=0;const dt=Math.min(.033,(now-(last||now))/1000)||.016;last=now;
   if(wide.matches)targetsPinned();
   let moving=false;
   S.forEach(s=>{
    const hid=wide.matches?hiddenOffset(s):-160;
    if(integrate(s,hid,dt,reduce.matches))moving=true;
    s.f.style.translate=`0 ${s.y.toFixed(1)}px`;
    s.f.style.rotate=`${(tilt[s.i]+s.rot).toFixed(2)}deg`;
    s.f.style.setProperty('--cord',s.on?'1':'0');
    s.f.classList.toggle('is-down',s.on&&Math.abs(s.y)<1);
   });
   if(moving)raf=requestAnimationFrame(step);else last=0;
  }
  function kick(){if(!raf)raf=requestAnimationFrame(step)}
  if(mem.hasAttribute('data-click-story')){
   // Replay af29d14's spring at a fixed simulation rate. Seeking these same samples
   // backwards, including between bounces, never resets a card's position or tilt.
   const duration=6500, sweep=6000, frames=390, dt=duration/frames/1000;
   const distance=FIRST+STEP*figs.length+260;
   // The CTA toggles play/rewind; the lunchbox only ever plays forward when it is dropped.
   const lunchbox=mem.querySelector('#memory-drop'), controls=[mem.querySelector('#memory-drop-cta')];
   const tracks=[];
   let position=0, direction=0, previousTime=null, playerFrame=0;
   function cordTiming(down){
    figs[0].classList.toggle('is-down',down);
    const css=getComputedStyle(figs[0],'::before');
    return {duration:parseFloat(css.transitionDuration)*1000,delay:parseFloat(css.transitionDelay)*1000,easing:css.transitionTimingFunction};
   }
   const appear=cordTiming(false), fade=cordTiming(true);
   figs[0].classList.remove('is-down');
   function addTrack(figure,keyframes){
    const track=figure.animate(keyframes,{duration,fill:'both'});
    track.pause(); track.currentTime=position; tracks.push(track);
   }
   function prepare(){
    tracks.forEach(track=>track.cancel());tracks.length=0;
    figs.forEach((f,i)=>{
     const state={i,f,y:0,v:0,on:false,init:false};
     // In the old pinned scene the collage stayed at 8svh for the entire drop.
     const hid=wide.matches?-(innerHeight*.08+f.offsetTop+f.offsetHeight+90):-160;
     const poses=[];
     let release=0,settled=0;
     for(let frame=0;frame<=frames;frame++){
      const ms=frame*dt*1000, wasOn=state.on;
      state.on=Math.min(ms/sweep,1)*distance>FIRST+i*STEP;
      if(state.on&&!wasOn)release=ms;
      integrate(state,hid,dt,false);
      if(state.on&&Math.abs(state.y)>=1)settled=ms+dt*1000;
      poses.push({translate:'0 '+state.y.toFixed(1)+'px',rotate:(tilt[i]+state.rot).toFixed(2)+'deg',visibility:state.on?'visible':'hidden'});
     }
     addTrack(f,poses);
     // Use the original pseudo-elements and their authored fade-in, hold and fade-out.
     const cord=(ms,value,easing='linear')=>({offset:clamp(ms/duration),'--cord':String(value),easing});
     addTrack(f,[cord(0,0),cord(release,0,appear.easing),cord(release+appear.duration,1),
      cord(settled+fade.delay,1,fade.easing),cord(settled+fade.delay+fade.duration,0),cord(duration,0)]);
    });
   }
   function stateLabel(){
    mem.dataset.playback=direction>0?'forward':direction<0?'reverse':position===0?'ready':'complete';
    const rewind=direction>0||(!direction&&position===duration);
    controls.forEach(button=>button.setAttribute('aria-pressed',String(rewind)));
   }
   function render(ms){
    position=clamp(ms,0,duration);
    tracks.forEach(track=>{track.currentTime=position});
   }
   function advance(now){
    if(previousTime!==null)render(position+direction*(now-previousTime));
    previousTime=now;
   }
   function tick(now){
    playerFrame=0;advance(now);
    if((direction>0&&position<duration)||(direction<0&&position>0))playerFrame=requestAnimationFrame(tick);
    else{direction=0;previousTime=null;stateLabel()}
   }
   function toggle(){
    const now=performance.now();
    if(direction)advance(now);
    direction=direction?-direction:position===duration?-1:1;
    if(reduce.matches){render(direction>0?duration:0);direction=0}
    previousTime=now;stateLabel();
    if(direction&&!playerFrame)playerFrame=requestAnimationFrame(tick);
   }
   function forward(){
    if(direction>0||position===duration)return;
    const now=performance.now();
    if(direction)advance(now);
    direction=1;
    if(reduce.matches){render(duration);direction=0}
    previousTime=now;stateLabel();
    if(direction&&!playerFrame)playerFrame=requestAnimationFrame(tick);
   }
   controls.forEach(button=>button.addEventListener('click',toggle));
   lunchbox?.addEventListener('memory-drop-release',forward);
   lunchbox?.addEventListener('click',e=>{if(!e.detail)forward()});
   reduce.addEventListener('change',()=>{
    if(reduce.matches&&direction){
     cancelAnimationFrame(playerFrame);playerFrame=0;
     render(direction>0?duration:0);direction=0;previousTime=null;stateLabel();
    }
   });
   // ResizeObserver also catches a panel resize or a font changing the mobile grid.
   new ResizeObserver(prepare).observe(collage);
   prepare();stateLabel();
  }else{
   addEventListener('scroll',kick,{passive:true});
   addEventListener('resize',()=>{mode();S.forEach(s=>s.init=false);kick()});
   wide.addEventListener('change',()=>{mode();S.forEach(s=>s.init=false);kick()});
   mode();kick();
  }
 }

 /* ================= 2. 틈GO 화면 전환 ================= */
 const tgn=document.getElementById('cl-tumgo'),intro=document.getElementById('tumgo-intro'),journey=document.getElementById('tumgo-journey');
 if(!tgn||!intro||!journey)return;
 const tgnPin=tgn.querySelector('.tgn-pin'),tgnTitle=tgn.querySelector('.tgn-title'),introSticky=intro.querySelector('.tumgo-sticky'),journeyPin=journey.querySelector('.pull-pin');
 const keep=document.querySelector('.tg-keep');
 const turb=document.getElementById('tgc-turb'),disp=document.getElementById('tgc-disp'),offR=document.getElementById('tgc-r'),offB=document.getElementById('tgc-b');
 const door=document.createElement('div');door.className='tg-door';door.setAttribute('aria-hidden','true');door.innerHTML='<b class="tg-vig"></b><i></i><s class="tg-flare"><u></u><u></u><u></u></s>';document.body.append(door);
 const scan=document.createElement('div');scan.className='tg-scan';scan.setAttribute('aria-hidden','true');document.body.append(scan);
 const T=300;                                    // 전환 길이(휠 세 칸)
 const A3=1400;                                  // 밤 인트로에서 제목이 다 나온 지점(v925.js와 같음)
 const pairs=[{out:tgnPin,inn:introSticky,sec:intro,T:300},{out:introSticky,inn:journeyPin,sec:journey,T:500}];   // ② 문틈 전환은 휠 다섯 칸
 let seed=3,lastJig=0,keepRect=null,tD=0,tDt=0;
 const on=()=>desk.matches&&!reduce.matches;

 function measureKeep(){
  // 밤 인트로 고정 화면 안에서 '틈GO' 제목이 놓이는 자리(화면 기준)
  const pr=tgnPin.getBoundingClientRect(),tr=tgnTitle.getBoundingClientRect(),cs=getComputedStyle(tgnTitle);
  if(tr.width<2)return;
  keepRect={left:tr.left-pr.left,top:tr.top-pr.top,fs:cs.fontSize};
  Object.assign(keep.style,{left:keepRect.left+'px',top:keepRect.top+'px',fontSize:keepRect.fs});
 }
 function fx(el,g,jx){
  if(g<.02){el.style.filter='';el.style.translate='';return}
  el.style.filter='url(#tg-chroma)';el.style.translate=`${jx.toFixed(1)}px 0`;
 }
 function frame(now){
  raf2=0;
  if(!on()){
   pairs.forEach(p=>{p.inn.style.opacity='';fx(p.out,0,0);fx(p.inn,0,0)});introSticky.style.transform='';door.style.opacity=0;
   keep.classList.remove('is-on');tgnTitle.style.opacity='';scan.style.opacity=0;return;
  }
  const moving=now-lastScrollT<450;   /* v14: 스크롤을 멈추면 지글·깜빡임도 멈춘다 */
  const jig=moving&&now-lastJig>70;if(jig){lastJig=now;seed=(seed*7+3)%97}
  let gMax=0,busy=false,conv=false;
  const ps=pairs.map(p=>clamp(-p.sec.getBoundingClientRect().top/p.T));
  // ① 밤 인트로 → 01 조우: 크로마 + 지글
  {const p=pairs[0],r=p.sec.getBoundingClientRect(),t=ps[0];
   const g=Math.sin(Math.PI*t);gMax=g;
   let op;
   if(r.top>0||t<.12)op=0;                        // 아직 아래에서 올라오는 중 → 보이지 않게
   else if(t<.72){const want=(t-.12)/.6;op=+(want*want*(3-2*want)).toFixed(3)}   // v14: 화면 전체가 깜빡이던 전환을 부드러운 겹침으로(빛 번쩍임 위험 제거)
   else op=1;
   p.inn.style.opacity=String(op);
   const jx=((seed%11)-5)/5*g*14;
   fx(p.out,t>0&&t<.85?g:0,-jx);fx(p.inn,op?g:0,jx);
   if(t>0&&t<1)busy=true;}
  // ② 03 수거 → 수거 이후 과정: 영상이 멈추고, 문틈만 빛나며 바깥은 어둠으로 닫히고, 문틈 속으로 천천히 들어간다
  {const p=pairs[1],r=p.sec.getBoundingClientRect(),raw=ps[1];
   const before=r.top>0;
   const dtD=Math.min(.1,(now-(tDt||now))/1000);tDt=now;
   const far=journey.getBoundingClientRect().bottom<0||before;   // V10: 화면이 이미 지나갔거나(새로고침·바로가기 복귀) 아직이면 따라가지 않고 바로 맞춘다
   if(far||Math.abs(raw-tD)>.6)tD=raw;else tD+=(raw-tD)*(1-Math.exp(-dtD*4.5));if(Math.abs(raw-tD)<.0008)tD=raw;   // 화면 속도와 무관하게 약 0.6초에 걸쳐 따라간다           // 스크롤 칸 단위로 튀지 않게 부드럽게 따라간다
   const t=before?0:tD;
   const glow=clamp(t/.22),vig=clamp((t-.06)/.34),zoom=clamp((t-.34)/.5),flash=clamp((t-.76)/.14),reveal=clamp((t-.9)/.1);
   const ez=zoom*zoom*(3-2*zoom),sw=Math.sin(Math.PI*zoom);
   // 영상 멈춤 / 다시 재생
   const v=introSticky.querySelector('.zone-video.is-play');
   if(v){if(t>.005&&!v.paused){v.pause();v.dataset.held='1'}else if(t<=.005&&v.dataset.held){delete v.dataset.held;const q=v.play();q&&q.catch(()=>{})}}
   // 문틈 위치: 03 영상(1280×720, 화면을 꽉 채움)의 가로 59.2% 지점
   // 확대 전 크기로 계산(확대 중 화면 좌표를 다시 재면 기준점이 흔들린다): 영상은 고정 화면을 꽉 채운다
   const art={left:0,top:0,width:introSticky.clientWidth||innerWidth,height:introSticky.clientHeight||innerHeight};
   const vw=Math.max(art.width,art.height*16/9),vh=vw*9/16;
   const gx=art.left+(art.width-vw)/2+vw*.592,gTop=art.top+(art.height-vh)/2,gBot=gTop+vh*.9,gy=(Math.max(0,gTop)+Math.min(innerHeight,gBot))/2;
   if(t>.002){
    const S=1+ez*2.6;                                          // 확대
    door.style.opacity=String(1-reveal);
    door.style.setProperty('--x',(gx+(gx-gx)*0)+'px');door.style.setProperty('--y',gy+'px');
    door.style.setProperty('--top',Math.max(0,gy-(gy-Math.max(0,gTop))*S)+'px');door.style.setProperty('--bot',Math.max(0,innerHeight-(gy+(Math.min(innerHeight,gBot)-gy)*S))+'px');
    door.style.setProperty('--w',(2+glow*3+ez*10+flash*innerWidth*.9).toFixed(1)+'px');
    door.style.setProperty('--glow',(glow*(.85+.15*Math.sin(now/180))).toFixed(3));
    door.style.setProperty('--vig',vig.toFixed(3));
    door.style.setProperty('--vw',(70-vig*42-ez*10).toFixed(1)+'vw');
    door.style.setProperty('--flare',(sw*.9+flash*.4).toFixed(3));
    door.style.setProperty('--white',flash.toFixed(3));
    p.out.style.transformOrigin=`${gx}px ${gy}px`;
    p.out.style.transform=`scale(${S.toFixed(4)})`;
    p.out.style.filter='';                                     // v12: 확대 중 SVG 크로마는 뺀다 — 전체 화면 SVG 필터가 이 구간을 크게 느리게 만들었다(문틈 빛·플레어·확대는 그대로)
   }else{door.style.opacity=0;p.out.style.transform='';if(!(pairs[0].sec.getBoundingClientRect().top<0&&ps[0]<1))p.out.style.filter=''}
   p.inn.style.opacity=before?'0':String(reveal>0?1:0);
   if((raw>0&&raw<1)||Math.abs(raw-tD)>.0008)busy=true;if(Math.abs(raw-tD)>.0008)conv=true;}
  if(gMax>.02){
   turb.setAttribute('seed',String(seed));
   turb.setAttribute('baseFrequency',`0.0015 ${(0.04+(seed%9)*.015).toFixed(3)}`);
   disp.setAttribute('scale',(gMax*80).toFixed(1));
   offR.setAttribute('dx',(-gMax*24).toFixed(1));offB.setAttribute('dx',(gMax*24).toFixed(1));
  }
  scan.style.opacity=(gMax*.55).toFixed(3);scan.style.backgroundPositionY=(seed*7)+'px';
  // '틈GO' 고정: 밤 인트로에서 제목이 다 나온 뒤부터, 수거 다음의 일로 넘어갈 때까지
  const s=-tgn.getBoundingClientRect().top;
  const kOn=s>=A3&&ps[1]<.32;
  if(kOn&&!keepRect)measureKeep();
  if(s>=A3&&s<A3+T)measureKeep();
  keep.classList.toggle('is-on',kOn);
  keep.style.filter='';
  keep.style.opacity=kOn?String(1-clamp((ps[1]-.05)/.25)):'';
  tgnTitle.style.opacity=kOn?'0':'';
  intro.classList.toggle('has-keep',kOn);
  if(conv||((busy||gMax>.02)&&moving))raf2=requestAnimationFrame(frame);
 }
 let raf2=0,lastScrollT=-1e9;
 const kick2=()=>{if(!raf2)raf2=requestAnimationFrame(frame)};
 addEventListener('scroll',()=>{lastScrollT=performance.now();kick2()},{passive:true});
 addEventListener('resize',()=>{keepRect=null;kick2()});
 desk.addEventListener('change',kick2);document.fonts?.ready.then(()=>{keepRect=null;kick2()});
 kick2();

})();


/* ==================== v928.js ==================== */
;/* V9.28 — 맨 아래 바로가기를 누르면 어둠 장막이 왼쪽에서 오른쪽으로 0.5초 동안 덮고, 그 뒤에 해당 위치로 옮겨 장막을 걷는다 */
(()=>{
 'use strict';
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const curtain=document.createElement('div');curtain.className='pf-curtain';curtain.setAttribute('aria-hidden','true');document.body.append(curtain);
 let busy=false;
 document.addEventListener('click',e=>{
  if(e.defaultPrevented)return;
  const a=e.target.closest('.ab-nav a[href^="#"], .qn a[href^="#"], a.hx-jump[href^="#"]');if(!a||busy)return;
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.button!==0)return;
  e.preventDefault();e.stopImmediatePropagation();
  const id=a.getAttribute('href').slice(1),el=id==='top'?null:document.getElementById(id);
  const go=()=>{const y=el?el.getBoundingClientRect().top+scrollY-(parseFloat(getComputedStyle(el).scrollMarginTop)||0):0;scrollTo({top:y,behavior:'instant'});history.replaceState(null,'','#'+id)};   /* v14: scroll-margin-top 반영 */
  if(reduce.matches){go();return}
  busy=true;curtain.classList.remove('is-out');void curtain.offsetWidth;curtain.classList.add('is-in');
  setTimeout(()=>{
   go();
   setTimeout(()=>{curtain.classList.remove('is-in');curtain.classList.add('is-out');setTimeout(()=>{curtain.classList.remove('is-out');busy=false},520)},180);   // 새 화면이 자리 잡을 시간
  },520);
 },true);
})();


/* ==================== v14 — 화면 밖 무한 반복 애니메이션 멈춤 ==================== */
;(()=>{
 'use strict';
 const map=new Map();let io=null;
 const sync=(t,on)=>(map.get(t)||[]).forEach(a=>{try{on&&!document.hidden?a.play():a.pause()}catch(e){}});
 function scan(){
  if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  io=io||new IntersectionObserver(es=>es.forEach(e=>{e.target.__v14on=e.isIntersecting;sync(e.target,e.isIntersecting)}),{rootMargin:'120px'});
  document.getAnimations().forEach(a=>{const ef=a.effect,t=ef&&ef.target;if(!t||ef.getTiming().iterations!==Infinity)return;
   if(!map.has(t)){map.set(t,[]);io.observe(t)}const l=map.get(t);if(!l.includes(a))l.push(a)});
 }
 addEventListener('load',()=>setTimeout(scan,1200));
 document.addEventListener('visibilitychange',()=>map.forEach((_,t)=>sync(t,t.__v14on!==false)));
})();

/* ==================== v14 — 겹친 구간의 클릭 가로채기 방지 ====================
   틈GO 인트로 → 틈GO 소개 → 수거 이후 과정은 다음 구간이 위로 겹쳐 시작한다(전환 연출용).
   앞 구간이 아직 화면을 덮고 있는 동안에는 겹친 다음 구간 전체가 클릭을 통과시켜, 앞 구간의 버튼이 눌린다. */
;(()=>{
 const pairs=[['cl-tumgo','tumgo'],['cl-memory','memory']].map(([a,b])=>[document.getElementById(a),document.getElementById(b)]).filter(p=>p[0]&&p[1]);
 let raf=0;const upd=()=>{raf=0;pairs.forEach(([a,b])=>{const r=a.getBoundingClientRect(),o=b.getBoundingClientRect().top<r.bottom-1;b.classList.toggle('v14-pass',o&&r.top<innerHeight&&r.bottom>innerHeight+1)})};
 const kick=()=>{if(!raf)raf=requestAnimationFrame(upd)};addEventListener('scroll',kick,{passive:true});addEventListener('resize',kick);upd();
})();

/* ==================== v14 — 제작 과정 '이 장면부터 보기' ==================== */
;(()=>{
 document.querySelectorAll('[data-film-cut]').forEach(b=>b.addEventListener('click',()=>{
  const [k,c]=b.dataset.filmCut.split(':');if(!window.__openFilm)return;
  window.__openFilm(k,'watch',Number(c));
  const v=document.querySelector('#screening-dialog video');if(!v)return;
  v.muted=false;const p=v.play();if(p)p.catch(()=>{});            // 누른 동작 안에서 재생(소리 허용)
  const t=parseFloat(b.dataset.t)||0,go=()=>{try{v.currentTime=t}catch(e){}};   // 영상이 처음 연결될 때는 길이를 안 뒤에 옮긴다
  v.readyState>=1?go():v.addEventListener('loadedmetadata',go,{once:true});
 }));
})();
