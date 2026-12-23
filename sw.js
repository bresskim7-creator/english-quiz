// v226 (2026-12-23 후보 r2): 홈 '오늘의 한 장' — 안 읽은 글이 없을 때도 읽기 화면을 연다('한 장' 탭에 '다 봤어요' 안내 · '지난 글' 탭에서 읽은 글 다시 읽기 · 다시 풀기). 전에는 홈에 머물러 지난 글로 들어갈 길이 없었다. exam_home.js openReading 한 갈래 + 홈 상태 글 '준비된 읽기 완료' → '지난 글 다시 읽기'. r2: 글 목록(daily_index.js)을 받지 못한 것(오류 · 5초 넘김)을 '다 읽음'과 구분 — 빈 목록을 받은 것으로 저장하지 않고 '글 목록을 불러오지 못했어요' + 다시 불러오기, 늦게 온 응답도 받아 씀(index.html loadDailyIndexJsonpOnce · loadDailyToday · renderDailyArchive, exam_home.js). 데이터 · 풀이 기록(r3) · X8 · 다른 스크립트 · GAS 불변. 사전 캐시 목록(183) 그대로(exam_home.js?v=220 → ?v=226). index 전파 위해 CACHE_NAME v225->v226, APP_CACHE_NAME/BUILD_VERSION 동반.
// v225 (2026-12-16): 오늘의 한 장 쇼츠 배치7 4장(2026-11-14 · 18 · 19 · 20) 글 보강 — 데이터 릴리스. JH 지시 '쇼츠는 강조, 글은 주제 전체'로 쇼츠에 잘린 맥락을 확인한 출처로 채움(원고 v6, 정답 · 제목 · 그림 그대로, 11-19 그림 설명 1곳). daily_2026-11.js 4엔트리 교체(나머지 16엔트리 바이트 보존) · daily_index.js version_key. 사전 캐시 목록(183) · 렌더러 · 풀이 기록(r3) · X8 · english_final.js(?v=223) · exam_home.js(?v=220) · GAS 불변. index 전파 위해 CACHE_NAME v224->v225, APP_CACHE_NAME/BUILD_VERSION 동반.
// v224 (2026-12-15): 오늘의 한 장 쇼츠 배치7 7장(2026-11-14~20, 21문항, 시험 뒤 — 궤도 3·보다 2·김주혜 2) 추가 — 데이터 릴리스. daily_2026-11.js에 7엔트리 덧붙임(기존 11-01~13 바이트 보존, quiz 3·finish_video·diagram 3키, 렌더러 1.2), daily_index.js 7행 + version_key, PRECACHE에 img/daily_shorts_b7_11xx_v1.png 7장 등재(daily_2026-11.js는 이미 등재). 렌더러·풀이 기록(r3)·X8·english_final.js(?v=223)·exam_home.js(?v=220)·GAS 불변. index 전파 위해 CACHE_NAME v223->v224, APP_CACHE_NAME/BUILD_VERSION 동반.
// v223 (2026-12-06 후보): 오늘의 한 장 국어 기말 배치2(kb2) 9장(날짜ID 2026-11-05~13, 27문항, 교과서판·영상 없음) — daily_2026-11.js에 9엔트리 덧붙임(11-01~04 바이트 보존) · daily_index.js 9행 + version_key · PRECACHE 그림 9장. + E46 english_final.js: 쓰기 오답이 철자만 다르면 안내 문구로 어디가 다른지 보여 줌(채점·결과·저장·로그·전송 불변). CACHE_NAME v222->v223, APP_CACHE_NAME/BUILD_VERSION 동반, english_final.js?v=223. 렌더러·풀이 기록·X8·exam_support/science_review(?v=222)·exam_home(?v=220)·GAS 불변.
// v222: 영어·과학 복습 보완 — english_final.js: 다른 날 다시 쓰기(B) 첫 오답 뒤 정답을 바로 보이지 않고 두 질문을 짚어 스스로 고쳐 쓰기(첫 답 B 결과 · 독립일 · 진도 불변, 로그 토큰에 fix로 따로 — 나중 날 마감에도). science_review.js 신규: 기말 과학 정규 회차를 마친 뒤 결과 화면 앞에서 재확인 예약 개념의 보완(먼저 판단 → 짧은 설명 → 다른 예, 로그 sci_fin_rv · review_fix, 첫 답만 정답 수에, 저장 확인 뒤에만 공유 · 다음 화면). exam_support.js 결과 화면 한 곳에서 부름. index.html: 스크립트 · review_fix 전송 확인 · 판 표시. 배정 · 재출제 간격 · 서버(GAS v26 r2) 불변. CACHE_NAME v221->v222, PRECACHE에 science_review.js 1줄.
// v220 (2026-12-03 후보): 홈 오늘의 한 장 진입 확인 — 홈에서 누를 때마다 공유 읽음 기록을 먼저 받고(직전 30초 안·화면 복귀 뒤 시작한 성공 응답은 재사용, 10초 넘거나 오프라인이면 다시 확인하기/이 기기 기록으로 읽기) 첫 미열람 글을 연다. 홈의 문해력 한 장 단독 버튼 숨김(짝 카드·기록 보존). index.html·exam_home.js만 — CACHE_NAME과 exam_home.js 판 표시를 220으로.
// v218 (2026-12-01): 오늘의 한 장 국어 기말 배치1(kb1) 7장 문구 수정(원고 v4 · v5) — 데이터 릴리스. 교과서를 함께 펴야 하는 것처럼 읽히던 문구(‘교과서 ○○쪽과 함께 읽기’ · 쪽수 지시 · ‘원문은 교과서에서’) 27곳과 그림 설명 2곳을 앱 화면만으로 읽히게 고침 + 10-29 그림 설명에 글에 실린 그래프의 제목 · 범례를 적고 읽기 전 질문 1곳 정정(원고 v5). daily_2026-10.js(10-29~31) · daily_2026-11.js · daily_index.js version_key. 정답 · 그림 · 사전 캐시 목록(165) · 렌더러 · 풀이 기록 · X8 · 세 스크립트(?v=216) 불변. CACHE_NAME v217->v218, APP_CACHE_NAME/BUILD_VERSION 동반.
// v217 (2026-12-01): 오늘의 한 장 국어 기말 배치1(kb1) 7장(날짜ID 2026-10-29~11-04, 21문항, 교과서판·영상 없음) 추가 — 데이터 릴리스. daily_2026-10.js에 3엔트리 덧붙임(기존 10-01~28 바이트 보존), daily_2026-11.js 신규(4엔트리), daily_index.js 7행 + version_key, PRECACHE에 daily_2026-11.js 1줄 + img/daily_kor_kb1_MMDD_v1.png 7장(새 카드 첫 오프라인 진입용). 렌더러·풀이 기록(r3)·X8 로직·science_final/english_final/exam_support(?v=216)·exam_home.js(?v=198)·GAS v26 r2 불변. index 전파 위해 CACHE_NAME v216->v217, APP_CACHE_NAME/BUILD_VERSION 동반.
// v216 (2026-11-30 후보): 영어 대화·본문 묶음 E3·E6 + 하루 끝 화면(하나 더 하기 · 오늘 한 것 다시 하기) · 과학 'N문제 더 풀기'(추가 회차 — 시작한 날로 집계 · 힌트 표시 · 닫는 행) — english_final.js · exam_support.js · science_final.js · index.html. X8 '새로 엶': 이 sw.js가 열려 있던 옛 화면(읽음 동기화 주소에 판 표시 av가 없는 v215 이하)의 action=daily_read 스크립트 요청에 서버 대신 확인 조각(X8_PROBE)을 답으로 준다 — 조각이 그 화면 안에서 적는 답이 있는지 보고 그 탭을 한 번만 새로 연다(홈 = 바로 · 빈 문제 화면 = 바로 · 적는 중 = 답을 낸 뒤 '다음'에서 · 알 수 없으면 홈으로 돌아갈 때). v216 화면의 요청(av 있음)은 그대로 서버로. 서버(GAS v26 r2) · 사전 캐시 목록 그대로. CACHE_NAME v215->v216, APP_CACHE_NAME/BUILD_VERSION 동반, 세 파일 ?v=216.
// v215 (2026-11-25 후보, 영어 E1·E2 후속 r2): english_final.js만 — E1 S8a·E2 T8 연습 쓰기의 결과·입력을 저장한 뒤 안내(홈·재실행 뒤 같은 화면·같은 결과) · 연습 쓰기(S8a·T8·U8·V8)를 다른 기기가 먼저 마쳐도 이 기기 쓰기 결과를 한 번 남김 · v214에서 넘어온 채점 도중 상태(S8a·T8 정답 공개 · T14 직접 낸 답) 이어받기 · E2 T10 열린 화면이 받은 기록의 재확인 실패일도 합침(그날 T11 이월) · E2 T14 ①·②는 이 기기에서 직접 낸 첫 답만 채점(결과·해설만 본 문항은 분모·취약 제외). E4·E5는 연습 쓰기 한 자리만 · 서버(GAS v26 r2)·사전 캐시 목록 그대로. CACHE_NAME v214->v215, APP_CACHE_NAME/BUILD_VERSION 동반, english_final.js?v=215.
// v214 (2026-11-25 후보, 영어 E4·E5 r3 — 원고 E4E5 v1.2·시안 v1(GO)·대응표 v1): english_final.js에 셋째 묶음 E4(-thing + 꾸미는 말, U1~U12)·넷째 묶음 E5(목적격 관계대명사, V1~V14) 추가 — E2 엔진을 묶음 정의만 바꿔 쓰는 공장(묶음마다 순서표·진도·저장 키·공유 기록 eng_fin-E4·E5·결과 로그), 하루 배정은 E4가 열리기 전(E2 T13 전)에는 지금 그대로, 시연·도움 문구는 문장 데이터. index.html에 englishFinalRemoteX·enqueueEnglishFinalX·eng_fin-E4·E5 수신 합치기(E2와 같은 규칙), PRECACHE에 img/E4_u1_sparrow_socks.png. E1·E2 채점·공유 규칙·서버(GAS v26) 불변. CACHE_NAME v213->v214, APP_CACHE_NAME/BUILD_VERSION 동반, english_final.js?v=214.
// v213 (2026-11-24 후보 b3, 과학 Ⅷ 별과 우주 — 개념 11~14): lesson_sci_fin_b3.js 신규(카드 4·문항 20, 그림 visual_svg·관측 사진 visual_img 5장, final_plan.planned_total 14)·exam_support.js IDS에 sci_fin_b3·사진 출처 글(패널별 Credit·원출처 링크·CC BY 4.0, 문제 화면도 답 전부터)·사진 문항은 사진이 뜰 때까지 보기 잠금·못 불러올 때 안내(보기 숨김)·LESSON_VERSIONS lesson_sci_fin_b3 fin3-1·PRECACHE에 lesson_sci_fin_b3.js와 img/sci_fin_b3_k13_*.jpg 5장. science_final.js·서버(GAS v26) 불변.
// v212 (2026-11-24 후보, 영어 E2 r7 — 원고 E2 v1.3·시안 v1.1·대응표 v1 + Codex 착수 의견 3건 + Codex r1 검토 4건 + Codex r2 검토 3건 + Codex r3 검토 4건 + Codex r4 검토 2건 + Codex r5 검토 4건 + Codex r6 검토 1건·회차 복원 보강): english_final.js에 둘째 묶음 E2(want·tell·ask + 사람 + to, T1~T14) 추가 — E2 전용 순서표·진도·저장 키(pa_english_2026_final_e2_v1)·공유 기록(eng_fin-E2, 서버 무변경)·결과 로그(quiz_logs_eng_fin_e2), 하루 배정은 E1·E2 함께(E2 전에는 E1 그대로), 하루 끝 문구 '오늘 영어는 여기까지예요.', 고르기 보기 글자 진하게(r3c CSS). index.html에 englishFinalRemoteE2·enqueueEnglishFinalE2·eng_fin-E2 수신 합치기(받은 첫 답·단계 보존, 엇갈린 첫 답 미확인, 영어 모듈 없을 때 보관), PRECACHE에 img/E2_t1_delete_picture.png. E1 채점·공유 규칙·서버(GAS) 불변. CACHE_NAME v212->v212, APP_CACHE_NAME/BUILD_VERSION 동반.
// v212 (2026-11-22 후보, 영어 S9① A/B — 배포 점검 v3 §3-1): english_final.js만 기능 변경 — 5일차 혼자 쓰기(S8W) 채점 뒤 '본문 문장 보기'(본 날 S9v 기록)·S9 ① 발문 A(앞선 학습일에 봤을 때, 본문 문장 그대로)/B(앞뒤 조건, ① 제출 뒤 본문 문장)를 처음 보여 줄 때 고정(S9m, 공유 합치기는 B 우선)·A 첫 오답 after school 안내·로그 S9a m=·S8W orig=. SEQ·채점·배정·서버(GAS v25) 불변. CACHE_NAME v211->v212, APP_CACHE_NAME/BUILD_VERSION 동반.
// v211 (2026-11-21 후보 b2, 과학 전기 묶음 — 개념 6~10): lesson_sci_fin_b2.js 신규(카드 5·문항 29, 회로 그림 visual_svg)·exam_support.js IDS에 sci_fin_b2·밑줄은 표지 수 = underline 길이일 때만(X4)·LESSON_VERSIONS lesson_sci_fin_b2 fin2-1(b1 fin-7 그대로).
// v210 (2026-11-21 후보 c2, 배포 점검 v3 묶음 2 + K02 카드): 과학 ○/× 안내 9문항 문구(선택 방식과 일치)·밑줄 친 ㉠~㉤ 5문항 밑줄(자료 underline, 문제 화면·다시 볼 문제 같은 범위)·다시 풀기에서 ㉠~㉤ 보기 순서 고정(MARKER_OPTION)·K02 카드 기억할 점(이온 화학식 표기·여러 원자로 된 이온)과 표 양성자 수(lesson_sci_fin_b1.js LESSON_VERSIONS fin-7, exam_support.js). 채점·배정·기록·공유·서버 규칙 불변(GAS v25 그대로). CACHE_NAME v209->v210, APP_CACHE_NAME/BUILD_VERSION 동반.
// v209 (2026-11-21 후보 c1, 배포 점검 v3 묶음 1 — 첫날 노출 항목): 과학 카드 '핵심 정의' 한 줄(exam_support.js), 영어 E1 호칭 '남동생' 통일·단어 카드 문구·S9① 우리말 어순(english_final.js), K01-Q2 해설 ㄱ·복습 해설 'ㄴ·ㄷ' 순서·'이온식' → '이온을 나타낸 화학식'/'화학식'(lesson_sci_fin_b1.js, LESSON_VERSIONS fin-6). 채점·배정·기록·서버 규칙 불변(GAS v25 그대로). CACHE_NAME v208->v209, APP_CACHE_NAME/BUILD_VERSION 동반.
// v208 (2026-11-20 후보, 영어 E1 r6 — STEP323): 기말 영어 E1 english_final.js 신규(r6: 채점한 날 마감 한 경로·홈으로/홈 카드/앱 열기 실제 마감·공유 기록 받을 때 결과 키 보존·앉은 자리 로그 held 먼저·다시 보임 저장 확인 먼저), 홈 영어 카드를 E1로 교체(중간 영어 기록·자료 보존, E1 진도는 개념 기록 eng_fin-E1로 공유), 결과 로그는 GAS v25(같은 결과 키 행 합치기)와 짝. 과학 r8 파일(science_final·lesson_sci_fin_b1·exam_support)·진도 코어 과학 규칙 불변. CACHE_NAME v207->v208, APP_CACHE_NAME/BUILD_VERSION 동반.
// v207 (2026-11-19 후보 r8: Codex r7 HOLD 3건 — 재확인 예약을 최초 문항별로 순서 무관하게 합침(앱·GAS v24 같은 규칙, 해결 표시 x:)·받은 기록 저장 실패 시 시작 안 함, r7 보충 기록 제거 / r7: Codex r6 HOLD 3건 — 이어 하기 뒤·완료 직후 도착한 다른 기기 재확인 예약도 기기·서버에 남김(보충 기록)·예약 합친 결과 저장 실패 시 시작 안 함·짝 부분 확인 동률은 최초 문항 쪽 / r6: Codex 과학 r5 단독 후보 HOLD 2건 — K05 요소 문구(요소는 간에서, 세포호흡은 물·이산화 탄소)·풀던 계획 개념도 다른 기기 재확인 예약 받기 / r5: 도움 정답 뒤 휴식 재시작 없음 / r4: Codex r3 재검토 — 짝 판정 4방향 정정·부분 확인 뒤 휴식 재시작 없음 / r3: Codex r2 재검토 HOLD 6건 반영 — 짝 방향별 확인 범위(pair_confirms)·고정 짝 막힘·조합 탐색 후 새 개념·옛 중간 키 완료 회수·미전송함 기말만·복습 상한 마지막 장치 / r2: Codex 11/17 HOLD 5건 반영 — 복구 로그 위치·복습 하루 2개·쉬는 문항 전 경로 제외·최초 오답 보존 재확인·K03 그림, 다른 기기 판단·12/14 새 개념 끄기 / r1): 2학기 기말 과학 첫 묶음 — lesson_sci_fin_b1.js(개념 1~5, c3 문항 35 + 복습 9) 신규, science_final.js(오답 짝 재출제·조건부 2개념·12/6 복습 위주·같은 날 금지) 신규, exam_support.js 기말 과학 연결·카드 표, index.html 홈 문구·과학 기록 키 분리(pa_science_2026_final_v1, 진도 공유 과정값 mid2-2026-2 유지). CACHE_NAME v206->v207, APP_CACHE_NAME/BUILD_VERSION 동반.
// v206 (2026-11-13): 오늘의 한 장 쇼츠 배치6 7장(2026-10-22~28, 21문항) 추가 — 데이터 릴리스. daily_2026-10.js에 7엔트리 덧붙임(기존 10-01~21 바이트 보존, quiz 3·finish_video·diagram 3키, 렌더러 1.2), daily_index.js 7행 + version_key, PRECACHE에 img/daily_shorts_b6_10xx_v1.png 7장 등재(새 카드 첫 오프라인 진입용, daily_2026-10.js는 이미 등재). 렌더러·풀이 기록(r3)·GAS v23·exam_home.js(?v=198) 불변. index 전파 위해 CACHE_NAME v205->v206, APP_CACHE_NAME/BUILD_VERSION 동반.
// v205 (2026-11-05): 오늘의 한 장 쇼츠 배치5 7장(2026-10-15~21, 21문항) 추가 — 데이터 릴리스. daily_2026-10.js에 7엔트리 덧붙임(기존 10-01~14 바이트 보존, quiz 3·finish_video·diagram 3키, 렌더러 1.2), daily_index.js 7행 + version_key, PRECACHE에 img/daily_shorts_b5_10xx_v1.png 7장 등재(새 카드 첫 오프라인 진입용, daily_2026-10.js는 이미 등재). 렌더러·풀이 기록(r3)·GAS v23·exam_home.js(?v=198) 불변. index 전파 위해 CACHE_NAME v204->v205, APP_CACHE_NAME/BUILD_VERSION 동반.
// v204 (2026-10-30): 오늘의 한 장 쇼츠 배치4 7장(2026-10-08~14, 21문항) 추가 — 데이터 릴리스. daily_2026-10.js에 7엔트리 덧붙임(기존 10-01~07 바이트 보존, quiz 3·finish_video·diagram 3키, 렌더러 1.2), daily_index.js 7행 + version_key, PRECACHE에 img/daily_shorts_b4_10xx_v1.png 7장 등재(새 카드 첫 오프라인 진입용, daily_2026-10.js는 이미 등재). 렌더러·풀이 기록(r3)·GAS v23·exam_home.js(?v=198) 불변. index 전파 위해 CACHE_NAME v203->v204, APP_CACHE_NAME/BUILD_VERSION 동반.
// v203 (2026-10-22): 오늘의 한 장 풀이 기록 r3. v202 배치3의 PRECACHE 전체 보존.
// v202 (2026-10-22): 오늘의 한 장 쇼츠 배치3 7장(2026-10-01~07, 21문항) 추가 — 데이터 릴리스. daily_2026-10.js 신규(7엔트리, quiz 3·finish_video·diagram 3키, 렌더러 1.2), daily_index.js 7행 + version_key, PRECACHE에 daily_2026-10.js 1줄 + img/daily_shorts_b3_10xx_v1.png 7장 등재(새 카드 첫 오프라인 진입용). 렌더러·기록·GAS·exam_home.js(?v=198) 불변, 풀이 기록(r3)은 v203 별도. index 전파 위해 CACHE_NAME v201->v202, APP_CACHE_NAME/BUILD_VERSION 동반.
// v201 (2026-10-10): 오늘의 한 장 채점 결과를 1문항씩 — '채점하기'로 세 답 고정·읽음 1회 → 결과 1/3(해당 질문·내 답·정답·본문 근거·이유 + 기존 정오답 효과음 1회) → 아이가 '2번 결과 보기'·'3번 결과 보기'로 직접 넘김(처음 공개 때만 소리, 다시 보기는 무음) → 3/3에서 총점·요약 빈칸·같은 쇼츠. playSound가 멈춤 손잡이를 돌려줌(음색·길이·볼륨 불변, 영어·과학 호출부 무변경) → 넘김·음소거·화면 이탈·탭 숨김 때 결과음 정지. index.html만 기능 변경 — 데이터·기록·GAS·exam_home.js(?v=198) 불변. index 전파 위해 CACHE_NAME v200->v201, APP_CACHE_NAME/BUILD_VERSION 동반.
// v200 (2026-10-09): 오늘의 한 장 쇼츠 배치2 7장(2026-09-24~30, 21문항) 추가 — daily_2026-09.js 7엔트리(quiz 3·finish_video·diagram 3키, 렌더러 1.2), daily_index.js 7행 + version_key, img/daily_shorts_b2_09xx_v1.png 7장 PRECACHE 등재(새 카드 첫 오프라인 진입용). 렌더러·기록·v198 캐시 수정(no-cache 재검증·daily_index 시각 쿼리) 불변, exam_home.js 불변(?v=198 유지). index 전파 위해 CACHE_NAME v199->v200, APP_CACHE_NAME/BUILD_VERSION 동반. GAS 무접촉.
// v199 (2026-10-09): 쇼츠 배치1 7장(2026-09-17~23) 개념 그림 연결 — daily_2026-09.js에 diagram_url/diagram_alt/diagram_caption 3키 추가(기존 figure 분기, 빈 fallback 헤더 대신 그림), img/daily_shorts_b1_09xx_v1.png 7장 PRECACHE 등재(오프라인 첫 진입용), daily_index version_key 갱신. 본문·문항·답·기록·v198 캐시 수정 불변, exam_home.js 불변(?v=198 유지). index 전파 위해 CACHE_NAME v198->v199, APP_CACHE_NAME/BUILD_VERSION 동반. GAS 무접촉.
// v198 (2026-10-09): 오늘의 한 장 쇼츠 개편 배치1 — precache Request(cache:'no-cache') 재검증 · daily 데이터 quiz(5지선다 3문항)·finish_video 필드 신설(schema 1.2), index.html renderDailyToday에 quiz 분기(보기 선택→한 줄 요약 아래 '정답 확인'→내 답·정답·근거·이유·요약 키워드·같은 쇼츠 링크; 3문항 선택 후에만 공개, 공개 후 첫 응답 고정, 공개 시점에 읽음 처리), exam_home.js 읽기 목록을 문해력 짝 조건에서 분리(readingIds). 7장(2026-09-17~09-23) daily_2026-09.js·daily_index.js 추가. index·exam_home 전파 위해 CACHE_NAME v197->v198, PRECACHE exam_home.js?v=196->198, APP_CACHE_NAME/BUILD_VERSION 동반. GAS 무접촉.
// v187 (2026-09-14): 오늘의 한 장 도식 이미지(R2) — daily 데이터 diagram_url/diagram_alt/diagram_caption 3필드 신설(image_url은 null 유지), index.html renderDailyToday에 figure 분기(.daily-diagram, 원본 비율·onerror 시 figure 숨김) 추가. img/daily_*_m.png 10장은 PRECACHE 미등재(기존 daily 이미지 관례, 성공 fetch 시 런타임 캐시). index 전파 위해 CACHE_NAME v186r2->v187, APP_CACHE_NAME/BUILD_VERSION 동반. GAS 무접촉.
// v183 (2026-07-13): 영어 단어트랙 통합 로더 JSONP 콜백 identity 경쟁 핫픽스 — loadUnifiedVocab 전용 fetchVocabJsonp 신설(callback=데이터 capture만, resolve/reject는 onload에서만, settleOnce 1회 settle+identity 정리, 파일당 8s timeout). 실브라우저 순차 로드 hang 제거. v182 통합 큐/6:4/키잉/헤더/복습/결과/저장 전부 불변. index+sw만 수정. CACHE_NAME v182->v183.
// v182 (2026-07-13): 영어 단어트랙 통합 큐 — 홈 '영어' 카드=L5~L8+필수 병합 통합 드릴(단일 '영어 단어 10개' 버튼). 오답우선 + 남은자리 교과서:필수 6:4, 계열별 새→아는. Lesson별 복습=보조 메뉴(L2·L4 기본 큐 제외, 데이터/기록 보존). 저장 스키마 불변, 키잉=getVocabLessonKey(항목별 _lesson). index 렌더러/로직/동선만 변경, lesson 데이터 불변. CACHE_NAME v181->v182, APP_CACHE_NAME(index) 동반.
// v181 (2026-07-13): 영어 단어트랙 객관식 테스트 — 공부('다음') 후 방금 본 N개(≤10, 캡 20->10)를 en2ko/ko2en/cloze 혼합 4지선다로 채점. known=첫 시도 정오(자기분류 폐지). index 렌더러·저장(vocab_results{known,tested_at,lastType})만 변경, lesson 데이터 불변. index 전파 위해 CACHE_NAME v180->v181, APP_CACHE_NAME 동반.
// v180 (2026-07-12): 2차 필수어휘 트랙 — lesson_ess.js 신규(교육부 2022 기본어휘 **표 교과서외 100단어). index lesson-btn '필수'(selectLesson('ess'))+LESSON_VERSIONS lesson_ess=ess-1.0. 신규 lesson=PRECACHE 미등재(network-first). CACHE_NAME v179->v180, APP_CACHE_NAME 동반.
// v179 (2026-07-12): 2학기 영어 단어트랙 — lesson5~8.js 신규(천재 Word List L5~L8+Special 187어, unit 태깅, 이미지판독 검증). index lesson-btn 5~8(기본 L5)+flex-wrap, LESSON_VERSIONS lesson5~8 등재. 신규 lesson 파일은 PRECACHE 미등재(network-first). index 버튼/기본진입 변경 전파 위해 CACHE_NAME v178->v179 범프. APP_CACHE_NAME 동반.
// v175 (2026-06-28): 영어 시험 수행(exam_perf) 갭 보강 — 기출 정합 점검=조건부 GO, 어휘의미·제목 유형 갭 보강. lesson2 +2(M-SYN-L2-01/02 어휘동의 match 선택형 4지)·lesson4 +4(M-SYN-L4-01/02 어휘동의 + Q-TITLE-L4-001/002 제목 short_reading 5지). 기존 audited 학습문항에 exam_perf_variants 부착(신규 작성 0). 전부 단일정답(correct=숫자, answer_indices 미사용). 풀 L2 16->18·L4 16->20. lesson2/4 PRECACHE 등재라 CACHE_NAME v174->v175 범프 필수. 영어 lesson은 LESSON_VERSIONS 미등재→APP_CACHE_NAME fallback 캐시버스팅. APP_CACHE_NAME v174->v175. 캐시 강제 갱신용.
// v174 (2026-06-27): 국어 시험 수행(exam_perf) 활성 — kor2 10문항(피동·인용·매체)·kor3 9문항(설명·논증·고쳐쓰기·요약) (〈보기〉ㄱㄴㄷ 조합형 5지선다 + 단일발문 4지→5지 변환; Codex P1 인용축·P2 요약 보강 반영). 실제 영동중 1학기 중간국어 형식(29문·100점·전부 5지선다·정답 2개 5문·보기 heavy) 반영. 복수정답형은 〈보기〉조합형 단일정답(correct=숫자)으로 변환, answer_indices 미사용(short_reading 단일채점 경로 정합). 모든 진술은 기존 audited exam_prep에서만 재조합(새 사실 0). lesson_kor2/3 PRECACHE 등재라 CACHE_NAME v173->v174 범프 필수. index LESSON_VERSIONS k2-1.6->1.7/k3-1.4->1.5 + APP_CACHE_NAME v173->v174. 캐시 강제 갱신용.
// v173 (2026-06-27): 사회 시험 수행(exam_perf) 활성 — soc3/soc4 exam_prep 기존 audited 문항에 exam_perf_variants 부착(단원당 8). 1학기 중간고사(사회) 형식 분석 필터: 단일발문 중심+짝짓기+〈보기〉조합형(비과비중)+순서, 5지선다 단일정답만. 신규 작성 0(재사용), correct=숫자(answer_indices/multi_answer 미사용 → checkStudyChoice Array.isArray 경로 정합). lesson_soc3/4 PRECACHE 등재라 CACHE_NAME v172->v173 범프 필수. index LESSON_VERSIONS soc3-1.1/soc4-1.1 추가 + APP_CACHE_NAME v172->v173. 캐시 강제 갱신용.
// v172 (2026-06-27): 과학 시험수행(exam_perf) 활성 — sci2/3/4 exam_prep에 〈보기〉ㄱㄴㄷ 조합형 4문항(옳은것/옳지않은것 조합, 모두 단일정답·5지선다)+기존문항 wrap 변형(단원별 exam_perf 풀 7/7/8). 신규 12문항 explanation 보강. 실제 앱 채점부(checkStudyChoice=Array.isArray(correct))에 맞춰 복수정답 직접마킹은 미사용. index.html LESSON_VERSIONS sci2-1.3/sci3-1.2/sci4-1.1 추가 + APP_CACHE_NAME/CACHE_NAME v171->v172 동반. 실제 영동중 기출 형식(보기조합형 지배) 반영. 캐시 강제 갱신용.
// v171 (2026-06-24): 국어 2-2 매체 헌혈 공익광고 텍스트 지문 세트 4문항(KOR2-E054~E057, passage_group P002) lesson_kor2.js 추가. E054 다중정답(answer_indices [0,1]). lesson_kor2 PRECACHE 대상이라 CACHE_NAME 범프로 갱신 전파(PRECACHE 목록 불변). index.html LESSON_VERSIONS k2-1.5->1.6 동반 범프(데이터 URL 캐시버스팅). APP_CACHE_NAME 동반 범프(v170->v171). 캐시 강제 갱신용.
// v170 (2026-06-22): '오늘의 한 장' 빈 화면 문구를 인덱스 잔여분 기준 3분기(내일/곧/준비되면)로 분기. index.html renderDailyQueueEmpty만 변경, 데이터·렌더러 불변.
// v176 (2026-07-03): '오늘의 한 장' → 문해력 카드 연계 CTA 배포. index.html에 MUNHAERAK_CARDS 날짜→파일 맵 + renderDailyToday 말미 CTA 버튼(📖 오늘의 문해력 한 장) + .daily-munhaerak-cta CSS 추가, BUILD_VERSION/APP_CACHE_NAME v175->v176. 문해력카드/*.html은 기본 fetch 핸들러(network-first)로 서빙 — PRECACHE 미등재(offline 미고정). 버튼 전파 위해 CACHE_NAME v175->v176 범프. 카드 HTML/lesson/daily 데이터 불변.
// v177 (2026-07-04): 문해력 카드 공용 렌더러 리팩터 — 카드마다 독립 HTML(01~07)을 렌더러 1개(문해력카드/card.html?d=날짜) + 데이터 1개(문해력카드/cards.js, window.MUNHAERAK_CARDS)로 통일. index.html 인라인 파일맵 제거→cards.js 정적 로드 + CTA href=card.html?d=날짜(hasMunhaerakCard/getMunhaerakCardHref 헬퍼). standalone 01~07 원본은 존치(404 방지). card.html·cards.js는 기본 network-first(PRECACHE 미등재). index.html BUILD_VERSION/APP_CACHE_NAME v176->v177 동반. CACHE_NAME v176->v177 범프.
// v178 (2026-07-12): 집중모드 UI — 홈 국·수·사·과 카드 + 영어 문장드릴/실전대비/모두고르기 숨김(주석·return, 삭제 아님). index.html 변경 전파용 CACHE_NAME v177->v178, APP_CACHE_NAME 동반. 데이터/lesson/daily 불변.
// v184 (2026-07-16): N11 수정 — exam_perf omr_miss 측정 중단(탭 UI에 마킹 실수 분리 신호 없음 → ''=N/A) + condition_miss는 condition_trap 오답 프록시로 명시(주석). index.html getExamPerfLogFields/updateExamPerfMetrics만 변경. GAS 분석은 v16 별도(OMR 신호 available:false, 조건 표시명 변경). index 전파 위해 CACHE_NAME v183->v184, APP_CACHE_NAME/BUILD_VERSION 동반. 데이터/lesson/daily 불변.
// v185 (2026-07-20): 영어 단어드릴 전송 신뢰성 — durable outbox(vocab_outbox_v2) + event_id 멱등 ACK. 선비움 폐기·persist-before-send·ACK 8조건 확인 후에만 삭제(재읽기-filter, outbox_entry_id 하나만)·영구오류 격리(_errored). GAS는 v17 별도(vocab_batch 수신, 단어로그 6->8열, 단어세션진단 신설). index.html만 변경, 데이터/lesson/daily 불변. index 전파 위해 CACHE_NAME v184->v185, APP_CACHE_NAME/BUILD_VERSION 동반.
// v186r2 (2026-08-25): E30 §5″ (1-b) — 영어 카드 진입 즉시 로딩 표시, 단어파일·SRS 준비 전 구간 유지, 성공·실패·재시도 cleanup.
//   GAS v19 유지. index+sw만 새 캐시로 전파하며 E27·E35는 제외.
// v186r1 (2026-08-21): E30 §5″ — vocab_state 6s hedge/12s hard cap·late JSONP 격리·무캐시 fail-closed.
//   GAS v19 유지. index+sw만 새 캐시로 전파하며 E27·E35는 제외.
// v186 (2026-08-03): 영어 단어 간격 복습(E30) — 서버(GAS v18)가 사다리를 계산하고 클라는 캐시.
//   device_instance_id·answered_at·recall_mode·question_type 전송, doGet?action=vocab_state pull,
//   만기 우선 선발(due_cap 램프 + new_min 2), 만기 단어는 카드 없이 냉시험.
const CACHE_NAME = 'quiz-v226';
// v169 (2026-06-16): 국어 마인드맵 내용형 교체 — kor2 허브 kor_mindmap_kor2_v2.png, kor3 허브 kor_mindmap_kor3_v2.png(가지별 핵심 불릿 + ⚠함정). lesson_kor2/3 mindmap.img 동반 갱신. PRECACHE 2줄(v1→v2) 교체. APP_CACHE_NAME 동반 범프(v168->v169). 캐시 강제 갱신용.
// v168 (2026-06-16): 사회 마인드맵 내용형 교체 — soc3 허브 soc_mindmap_soc3_v2.png, soc4 허브 soc_mindmap_soc4_v3.png(가지별 핵심 불릿 + ⚠함정). lesson_soc3/4 mindmap.img 동반 갱신. PRECACHE 2줄(v1→v2 / v2→v3) 교체. APP_CACHE_NAME 동반 범프(v167->v168). 캐시 강제 갱신용.
// v167 (2026-06-12): 기말 총점검 보강 — 사회 soc4 환율 그래프 exam 4문항(S4-E040~E043, v1.0->1.1; img/soc_forex_shift_demand_v1.png Pillow 256색 FS 압축 -62% 배선) + 과학 sci2 형식 정합 4건(S2-E026 보기형 재설계·E032/E006 ㄱㄴㄷ 변환·E001 자구, v1.1->1.2). PRECACHE에 soc_forex_shift_demand_v1.png 등재. APP_CACHE_NAME 동반 범프(v166->v167). 캐시 강제 갱신용.
// v166 (2026-06-11): 영어 배치1 + 이미지 3장 — (배치1) lesson4 PC4-MATCH-002 지문 교과서 p.70 원문 복원·G016 already 어순 해설 정정·제목추론 2문항(Q-TITLE-L4-001/002, questions 배열) 추가; lesson2 P001 wrong_explanations 위치정합·'탑을 쌓을' 통일. (이미지) eng_present_perfect/eng_so_that/eng_rel_pronoun v1 PNG visual_img 배선(lesson4 18+13, lesson2 10) + index.html showWrongExplanation·showWrongExplanationMulti에 renderVisualMedia(q) 호출 + PRECACHE 3 PNG 등재(pngquant 미가용→Pillow 256색 Floyd-Steinberg 압축 -54~62%). lesson2 v3.20->3.21·lesson4 v1.13->1.14. APP_CACHE_NAME 동반 범프(v165->v166). 캐시 강제 갱신용.
// v165 (2026-06-10): 국어 배치1 + 카드 이미지 3장 배선 — cc-kor2-2(kor_passive_3ways_v1)·cc-kor2-3(kor_quote_convert_v1)·KC3-04(kor_expl_methods8_v1) visual_img + PRECACHE 3 PNG. lesson_kor2 1.5·kor3 1.4. APP_CACHE_NAME 동반 범프(v164->v165). 캐시 강제 갱신용.
// v164 (2026-06-10): 과학 3단원 배치1(문항 재작성·용어 병기·표현 정렬, lesson_sci2/3/4.js) + 배치2 카드 이미지 7장 배선 — CC-06(igneous_compare)·CC-07(sedimentary_classify)·CC-08(metamorphic_pairs)·PW-01(wave_vs_medium)·PW-04(sound_medium)·PC-02(photo_factors_graphs)·PC-06(starch_test_steps_v2) visual_img 추가 + PRECACHE 7 PNG 등재. APP_CACHE_NAME 동반 범프(index v161->v164). 캐시 강제 갱신용.
// v163 (2026-06-10): 사회 과학화 배치3 — 그림 9장 프리캐시 등재 + 배선. 카드 8(SC3-07 초과공급/SC3-11 대체·보완재/SC3-12·13 균형이동 매트릭스 공용/SC4-03·04 GDP 5체크 공용/SC4-06 인플레 3원인/SC4-08 물가안정 4주체/SC4-13 외화 수급) + 중립 문항 3(S3-E020·E037 수요곡선 우이동 공용/S3-E027 공급곡선 우이동). lesson_soc3/4 visual_img 배선, index.html showStudyChoice/renderVisualMedia 공용 경로(불변). ※v163 누적: v152~162 미배포분 포함(라이브 v161). 캐시 강제 갱신용.
// v162 (2026-06-10): 사회 과학화 마인드맵 허브 이미지 프리캐시 — soc3는 soc_mindmap_soc3_v1.png, soc4는 실업 4유형을 반영한 soc_mindmap_soc4_v2.png 등재. lesson_soc3/4 mindmap 메타와 파일명 일치. 캐시 강제 갱신용.
// v161 (2026-06-09): 국어 과학화 배치3 — lesson_kor2(6쌍)·lesson_kor3(14쌍) 개념카드 card_a/card_b에 easy_explanation(쉬운 풀이 2~3문장) 40면 추가(simple·example·exam_tip 유지). index.html showConceptCard에 easy_explanation 조건부 렌더(🟢, 마인드맵 가지뷰 포함). lesson_kor2 v1.4·kor3 v1.3, LESSON_VERSIONS k2-1.4·k3-1.3. PRECACHE 변경 없음. ※v161 누적: v152~160 미배포분 포함. 캐시 강제 갱신용.
// v160 (2026-06-09): 국어 과학화 배치1+2 — (배치1) lesson_kor3.js 보강 8문항(KOR3-E039~E046, 스트레스세트6·인과1·딥타임1, 38→46). (배치2) lesson_kor2/kor3 mindmap 메타 추가(국어 개념정리→마인드맵 허브, 가지6) + img/kor_mindmap_kor2_v1.png·kor_mindmap_kor3_v1.png 프리캐시 등재. index.html: 진입게이트(concept_card 블록 korean+mindmap 분기)+startMindmapBranch type 분기(국어 쌍카드=concept_card)+showConceptCard inBranch/가지완료 이식 + isNegativeFrame 정규식 보강(바르지 않/알맞지 않/아닌 것은·것을/해당하지 않/거리가 먼/보기 어려운; '수 없' 미추가)+하이라이트 정규식 일관. LESSON_VERSIONS k2-1.3·k3-1.2. ※v160 누적: v152~159 미배포분 포함. 캐시 강제 갱신용.
// v159 (2026-06-09): 과학 기말 보강 4문항 — 식물(sci4) exam_prep 10→12(S4-E011 낮밤 기체출입 A군 텍스트·linked PC-05 / S4-E012 산물확인실험 에탄올 처리 A군 텍스트·linked PC-06), 지권(sci2) exam_prep 52→54(S2-E053 암석순환 네트워크 해석 B군 visual_img=기존 sci_rock_cycle.png 재사용·linked CC-09 / S2-E054 토양단면 A~D 생성순서 D→C→A→B B군 인라인 SVG·linked CC-11). 신규 PNG·PRECACHE 변경 없음. ※v159 누적: v152~158 미배포분 포함 — 한 번 배포로 함께 반영. 캐시 강제 갱신용.
// v158 (2026-06-09): 과학 식물(sci4) 실전 2문항 보강 — lesson_sci4.js exam_prep 8→10(S4-E009 온도 그래프 B군 visual_img=sci_temp_photosynthesis_v1.png·linked PC-02 / S4-E010 광합성↔호흡 비교 A군 텍스트·linked PC-01·03·04). img/sci_temp_photosynthesis_v1.png 프리캐시 등재. ※v158 누적: v157(엽록소→엽록체 교정+마인드맵 허브) 미배포분 포함 — 한 번 배포로 함께 반영. 캐시 강제 갱신용.
// v157 (2026-06-09): 과학 식물(sci4) 교과서 표현 교정(PC-06·S4-E007 "엽록소"→"엽록체" 탈색, 5곳) + 마인드맵 허브 v1 — lesson_sci4.js에 "lesson":"sci4" 저장키 분리 필드 + mindmap 메타(가지6=PC-01~06) 추가, img/sci_mindmap_sikmul_v1.png 프리캐시 등재. 허브 로직(renderMindmapHub 등) 불변. 캐시 강제 갱신용.
// v156 (2026-06-09): 과학 파동(sci3) 실전 보강 6문항(L3-W18~23, 그림형 B군) 추가 — lesson_sci3.js exam_prep 47→53. W18~21 PNG(sci_pw_q18~21.png) 프리캐시 등재, W22~23은 인라인 SVG(파일 없음). 기존 W04·W17 세로축 라벨을 '위치'로 통일. 캐시 강제 갱신용.
// v155 (2026-06-08): 과학 파동(sci3) 마인드맵 허브 v1 — lesson_sci3.js에 mindmap 메타(가지6/카드PW-01~06) 추가, img/sci_mindmap_padong_v1.png 프리캐시 등재. index.html: 마인드맵 진행 저장키를 lesson별로 분리(pa_mm_done_<lesson>, sci2는 fallback으로 기존 키 보존). 허브 로직(renderMindmapHub 등) 불변. 캐시 강제 갱신용.
// v154 (2026-06-08): 지권 콘텐츠 사실오류 교정(이암→편암·엽리 단서·토양 교과서 프레임·암석순환 네트워크·백운모 제거) + 마인드맵 v4 교체(sci_mindmap_jigwon_v4.png, 암석순환 방향 정정). ※ 미배포 v153(sci_rock_cycle.png 네트워크 그림 교체 + CC-09·S2-E011 단방향 교정)도 본 배포에 함께 포함(라이브는 직전까지 v152였음).
// v153 (2026-06-08): sci_rock_cycle.png를 단방향 4단계 고리에서 교과서형 5노드·9경로 네트워크 그림으로 교체. lesson_sci2 CC-09·S2-E011의 단방향 설명과 중복정답 경로도 교정. 동일 파일명 이미지 갱신을 위한 캐시 강제 갱신용.
// v152 (2026-06-08): 과학 지권(sci2) 마인드맵 허브 v1 — lesson_sci2.js에 mindmap 메타(가지10/카드13) 추가, img/sci_mindmap_jigwon_v1.png 프리캐시 등재. index.html: 과학 개념정리 진입 시 마인드맵 허브 분기(currentSubject==='science'&&QUIZ_DATA.mindmap), 가지별 학습 세션(평일 5장 제한 우회)+미니맵+가지완료(localStorage pa_mm_done_sci2). limitConceptCards/scopedItems 불변, 타 과목 경로 불변. 캐시 강제 갱신용.
// v151 (2026-06-07): 기말 국어 3단원 신규 — lesson_kor3.js(개념14+문항38+해설3)·kor3_reader.js(PG3 원문 3편) 프리캐시 + img/kor_*.png 3종 등재. index.html korean FINALS_MODE 분기(kor3 기본)+getReaderTexts kor3+개념카드 visual 배선(renderVisualMedia). kor2 v1.2(피동/인용 교정+15문항). APP_CACHE_NAME 동반 범프(v149->v151 단일값). 캐시 강제 갱신용.
// v150 (2026-06-07): 기말 사회 3·4단원 신규 — lesson_soc3.js(개념 13+문항 35)·lesson_soc4.js(개념 14+문항 33) 프리캐시 추가 + img/soc_*.png 5종 등재. index.html social FINALS_MODE 분기(soc3/soc4). 데이터만, 렌더러 불변. 캐시 강제 갱신용.
// v149 (2026-06-06): 과학 개념카드 추가 그림 5개 배선 — CC-01(sci_earth_system)·CC-02(sci_earth_interior_card)·CC-16(sci_mineral_props)·CC-14(sci_plate_boundary)·PW-02(sci_wave_elements)에 visual_img 추가 + img/ PNG 5개 프리캐시 등재. (v148 헤더가 선기재돼 있었으나 실제 배선은 본 버전에서 완료.) 데이터만, 렌더러 불변. 캐시 강제 갱신용.
// v148 (2026-06-06): 기말 과학 v3 — 실적중 문항 17 추가(파동 L3-W09~17, 지권 S2-E045~052) + 그림(L3-W17/S2-E052 SVG, S2-E051 이미지) + 개념카드 이미지 5개(visual_img) + renderVisualMedia(img>svg>none). img/ PNG 5개 프리캐시. 캐시 강제 갱신용.
// v147 (2026-06-06): 기말 과학 콘텐츠 — sci2 지권 보강(CC-16/17·S2-E039~044) + sci3 파동 신규(PW·L3-W, 빛 scope_out) + sci4 식물 신규 단원. index.html FINALS_MODE 숨김 메커니즘 + visual_svg 렌더 + 셀렉터 분기. lesson_sci4.js 프리캐시 추가. 캐시 강제 갱신용.
// v146 (2026-06-05): 3차 갭팩 A(배열-N번째 선택형 Q-ARR-NTH-Lx-001~003, showPositionAsk word_bank 비파괴 분기)·E(문장삽입 Q-SENT-INS-Lx-001, 교과서 Reading verbatim). L2/L4 각 +4문항, skill_focus+exam_perf_variants(75s). lesson2 v3.20·lesson4 v1.13. 기존 P001~003·세션로직 불변. 캐시 강제 갱신용.
// v145 (2026-06-05): 2차 ①③④ — L2/L4 exam_perf_variants 부착(exam_perf 리허설 활성, D-7 자동승격) + multi_focus correct 풀 2→4(M-MULTI-OK-Lx-03/04) + polarity_miss_level 세분(진단 details, GAS 합산 불변) + lesson별 캐시버스팅(LESSON_VERSIONS). lesson2 v3.19·lesson4 v1.12. (GAS는 v15 별도 배포). 캐시 강제 갱신용.
// v144 (2026-06-05): lesson 데이터 캐시버스팅 재발방지 — loadLesson이 lesson*.js에 ?v=<version> 부착(데이터 갱신 즉시 반영). sw는 daily_v2처럼 쿼리 제거 bare 키로 정규화 저장/폴백(오프라인 유지). CSS/세션 로직·데이터 불변. 캐시 강제 갱신용.
// v143 (2026-06-05): '모두고르기 5분' 버튼 미노출 버그 수정 — #english-mode-selector를 2열 wrap(flex-wrap)로 변경. 모드 버튼 4개가 한 줄(nowrap, max-width 300px)에 안 들어가 4번째 버튼이 모바일 화면 밖으로 잘리던 문제. CSS만 수정, 로직·데이터·generateMultiFocusSession 불변. 캐시 강제 갱신용.
// v142 (2026-06-05): multi_focus 세션 mix 조정 — 예열1/awkward3/correct2(4-6번 내부 셔플로 polarity 위치 추측 차단). generateMultiFocusSession()만 수정, 데이터·GAS·로깅 불변. 캐시 강제 갱신용.
// v141 (2026-06-04): multi_focus("모두고르기 5분") 1차 — 평시 전용 얇은 모드 신설. 영어 L2/L4(기말범위)에서 D-day 무관 상시 노출. generateMultiFocusSession() 신규(generateExamPrepSession 불변), 기존 어법 다답형 8(Q-MULTI-AWK)에 focus_group/polarity 메타 부착 + positive polarity 신규 4(M-MULTI-OK, 옳은 것 모두 고르기). 다답 로깅 보강(count_mismatch/likely_polarity_miss → 조건읽기실수 컬럼 재활용, GAS 무수정). lesson2 v3.18·lesson4 v1.11. 캐시 강제 갱신용.
// v140 (2026-06-04): L4 어휘 영영풀이·영어동의어 유형 신설 — lesson4.js에 match 15문항 추가(standalone 8 + 문맥형 3 + 동의어 4 context형). L2(v139)와 대칭, 실제 시험(영영→영어) 형식 정렬. 렌더러 변경 없음, 데이터만. 캐시 강제 갱신용.
// v139 (2026-06-04): L2 어휘 영영풀이·영어동의어 유형 신설 — lesson2.js에 match 15문항 추가(standalone 8 + 문맥형 3 + 동의어 4). 실제 시험(영영→영어) 형식 정렬. 렌더러 변경 없음, 데이터만. 캐시 강제 갱신용.
// v138 (2026-06-04): 영어 기말 범위 정렬 — Lesson 1·3(중간범위) 버튼 숨김, 2·4만 노출. 과목카드 라벨 Lesson 2·4. index.html 정적+동적 셀렉터 동시 수정. 캐시 강제 갱신용.
// v138 (추가): 시험 절차 모달 하단 버튼 줄바꿈 개선 — word-break:keep-all + line-height + 너비 균형(1:1.25)으로 '않기' 단어 중간 잘림 제거.
// v137 (2026-06-03): 오늘의 한장 읽음 상태 기기 간 동기화(GAS 양방향) + 웹훅 ?wh= 링크 세팅. index.html이 markDailyAsRead POST + syncDailyReadFromServer(JSONP union 병합) + isValidWebhookUrl 검증 추가. 캐시 강제 갱신용.
// v136 (2026-05-24): STEP133 큐 모델 + 스킬화. index.html이 날짜 fallback 폐기 + 큐 1장씩 노출 + IntersectionObserver 읽음 처리 + 미열람 배지 + 탭 라벨 "한 장/지난 글"로 전환. 캐시 강제 갱신용.
// v135 (2026-05-24): daily 5/26 톱스타뉴스 순위표, 5/28 아주경제 광화문우산 추가. 매핑률 6/7 → 7/7 (100%).
// v134 (2026-05-24): daily 5/25,26,29 image_url 매핑 보강 (3/7 → 6/7). 주간경향·경인일보·국민일보 fair_use OG.
// v133 (2026-05-24): daily v2 — monthly bundle + normalised cache for daily_*.js & daily_index.js
// [Codex 2026-05-13 index-tail-restore] Force clients to replace the previously cached truncated index.html.
const PRECACHE_URLS = [
  './pa_runtime.js?v=194',  // 문해력 짝 카드가 오프라인에서 요청하는 주소
  './pa_runtime.js?v=221',
  './english_exam.js?v=197',
  './science_final.js?v=216',
  './english_final.js?v=223',
  './exam_support.js?v=222',
  './science_review.js?v=222',
  './exam_home.js?v=226',
  './문해력카드/card.html',
  './문해력카드/cards.js',
  './daily_index.js',
  './daily_2026-08.js',
  './daily_2026-09.js',
  './daily_2026-10.js',
  './daily_2026-11.js',
  "./img/daily_atom_structure_v2_m.png",
  "./img/daily_drift_evidence_v1_m.png",
  "./img/daily_element_symbols_v2_m.png",
  "./img/daily_mountain_compare_v1_m.png",
  "./img/daily_peninsula_links_v1_m.png",
  "./img/daily_place_feelings_v1_m.png",
  "./img/daily_plate_quakes_v1_m.png",
  "./img/daily_quake_warning_v1_m.png",
  "./img/daily_sea_baseline_v2_m.png",
  "./img/daily_water_split_v2_m.png",
  "./img/daily_shorts_b1_0917_v1.png",
  "./img/daily_shorts_b1_0918_v1.png",
  "./img/daily_shorts_b1_0919_v1.png",
  "./img/daily_shorts_b1_0920_v1.png",
  "./img/daily_shorts_b1_0921_v1.png",
  "./img/daily_shorts_b1_0922_v1.png",
  "./img/daily_shorts_b1_0923_v1.png",
  "./img/daily_shorts_b2_0924_v1.png",
  "./img/daily_shorts_b2_0925_v1.png",
  "./img/daily_shorts_b2_0926_v1.png",
  "./img/daily_shorts_b2_0927_v1.png",
  "./img/daily_shorts_b2_0928_v1.png",
  "./img/daily_shorts_b2_0929_v1.png",
  "./img/daily_shorts_b2_0930_v1.png",
  "./img/daily_shorts_b3_1001_v1.png",
  "./img/daily_shorts_b3_1002_v1.png",
  "./img/daily_shorts_b3_1003_v1.png",
  "./img/daily_shorts_b3_1004_v1.png",
  "./img/daily_shorts_b3_1005_v1.png",
  "./img/daily_shorts_b3_1006_v1.png",
  "./img/daily_shorts_b3_1007_v1.png",
  "./img/daily_shorts_b4_1008_v1.png",
  "./img/daily_shorts_b4_1009_v1.png",
  "./img/daily_shorts_b4_1010_v1.png",
  "./img/daily_shorts_b4_1011_v1.png",
  "./img/daily_shorts_b4_1012_v1.png",
  "./img/daily_shorts_b4_1013_v1.png",
  "./img/daily_shorts_b4_1014_v1.png",
  "./img/daily_shorts_b5_1015_v1.png",
  "./img/daily_shorts_b5_1016_v1.png",
  "./img/daily_shorts_b5_1017_v1.png",
  "./img/daily_shorts_b5_1018_v1.png",
  "./img/daily_shorts_b5_1019_v1.png",
  "./img/daily_shorts_b5_1020_v1.png",
  "./img/daily_shorts_b5_1021_v1.png",
  "./img/daily_shorts_b6_1022_v1.png",
  "./img/daily_shorts_b6_1023_v1.png",
  "./img/daily_shorts_b6_1024_v1.png",
  "./img/daily_shorts_b6_1025_v1.png",
  "./img/daily_shorts_b6_1026_v1.png",
  "./img/daily_shorts_b6_1027_v1.png",
  "./img/daily_shorts_b6_1028_v1.png",
  "./img/daily_kor_kb1_1029_v1.png",
  "./img/daily_kor_kb1_1030_v1.png",
  "./img/daily_kor_kb1_1031_v1.png",
  "./img/daily_kor_kb1_1101_v1.png",
  "./img/daily_kor_kb1_1102_v1.png",
  "./img/daily_kor_kb1_1103_v1.png",
  "./img/daily_kor_kb1_1104_v1.png",
  "./img/daily_kor_kb2_1105_v1.png",
  "./img/daily_kor_kb2_1106_v1.png",
  "./img/daily_kor_kb2_1107_v1.png",
  "./img/daily_kor_kb2_1108_v1.png",
  "./img/daily_kor_kb2_1109_v1.png",
  "./img/daily_kor_kb2_1110_v1.png",
  "./img/daily_kor_kb2_1111_v1.png",
  "./img/daily_kor_kb2_1112_v1.png",
  "./img/daily_kor_kb2_1113_v1.png",
  "./img/daily_shorts_b7_1114_v1.png",
  "./img/daily_shorts_b7_1115_v1.png",
  "./img/daily_shorts_b7_1116_v1.png",
  "./img/daily_shorts_b7_1117_v1.png",
  "./img/daily_shorts_b7_1118_v1.png",
  "./img/daily_shorts_b7_1119_v1.png",
  "./img/daily_shorts_b7_1120_v1.png",
  "./img/E2_t1_delete_picture.png",
  "./img/E4_u1_sparrow_socks.png",

  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './lesson1.js',
  './lesson2.js',
  './lesson3.js',
  './lesson4.js',
  './lesson_kor1.js',
  './lesson_kor2.js',
  './lesson_kor3.js',
  './kor1_reader.js',
  './kor2_reader.js',
  './kor3_reader.js',
  './lesson_math1.js',
  './lesson_math2.js',
  './lesson_math3.js',
  './lesson_soc1.js',
  './lesson_soc2.js',
  './lesson_soc3.js',
  './lesson_soc4.js',
  './lesson_sci1.js',
  './lesson_sci2.js',
  './lesson_sci3.js',
  './lesson_sci4.js',
  './lesson_sci_mid_plate.js',
  './lesson_sci_mid_element.js',
  './lesson_sci_mid_body.js',
  './lesson_sci_fin_b1.js',
  './lesson_sci_fin_b2.js',
  './lesson_sci_fin_b3.js',
  './img/sci_fin_b3_k13_card.jpg',
  './img/sci_fin_b3_k13_q1.jpg',
  './img/sci_fin_b3_k13_q2.jpg',
  './img/sci_fin_b3_k13_q4.jpg',
  './img/sci_fin_b3_k13_q5.jpg',
  './science_support.js?v=194',
  './img/sci_earth_interior.png',
  './img/sci_sound_three.png',
  './img/sci_photosynthesis.png',
  './img/sci_rock_cycle.png',
  './img/sci_photo_vs_resp.png',
  './img/sci_earth_system.png',
  './img/sci_earth_interior_card.png',
  './img/sci_mineral_props.png',
  './img/sci_plate_boundary.png',
  './img/sci_wave_elements.png',
  './img/sci_mindmap_jigwon_v4.png',
  './img/sci_mindmap_padong_v1.png',
  './img/sci_mindmap_sikmul_v1.png',
  './img/sci_temp_photosynthesis_v1.png',
  './img/sci_pw_q18.png',
  './img/sci_pw_q19.png',
  './img/sci_pw_q20.png',
  './img/sci_pw_q21.png',
  './img/sci_igneous_compare_v1.png',
  './img/sci_sedimentary_classify_v1.png',
  './img/sci_metamorphic_pairs_v1.png',
  './img/sci_wave_vs_medium_v1.png',
  './img/sci_sound_medium_v1.png',
  './img/sci_photo_factors_graphs_v1.png',
  './img/sci_starch_test_steps_v2.png',
  './img/soc_supply_demand_curve.png',
  './img/soc_curve_shift_vs_movement.png',
  './img/soc_price_change_mindmap.png',
  './img/soc_inflation_winners_losers.png',
  './img/soc_exchange_rate_effects.png',
  './img/soc_mindmap_soc3_v2.png',
  './img/soc_mindmap_soc4_v3.png',
  './img/soc_eq_shift_matrix_v1.png',
  './img/soc_excess_supply_demand_v1.png',
  './img/soc_demand_shift_right_v1.png',
  './img/soc_supply_shift_right_v1.png',
  './img/soc_gdp_5check_v1.png',
  './img/soc_inflation_3causes_v1.png',
  './img/soc_forex_demand_supply_v1.png',
  './img/soc_forex_shift_demand_v1.png',
  './img/soc_substitute_complement_v1.png',
  './img/soc_price_stability_4actors_v1.png',
  './img/kor_structure_intro_mid_end.png',
  './img/kor_reasoning_3types.png',
  './img/kor_writing_process_5steps.png',
  './img/kor_passive_3ways_v1.png',
  './img/kor_quote_convert_v1.png',
  './img/kor_expl_methods8_v1.png',
  './img/kor_mindmap_kor2_v2.png',
  './img/kor_mindmap_kor3_v2.png',
  './img/eng_present_perfect_v1.png',
  './img/eng_so_that_v1.png',
  './img/eng_rel_pronoun_v1.png'
];

// v133: daily v2 — paths that must be cached under a query-stripped (normalised) key.
// daily_index.js and daily_YYYY-MM.js use ?v=<version_key> for cache-busting, but the
// service worker stores them under the bare path so offline fallback can find them.
function isDailyV2Path(pathname) {
  if (pathname.endsWith('/daily_index.js') || pathname.endsWith('/card.html')) return true;
  return /\/daily_\d{4}-\d{2}\.js$/.test(pathname);
}

// v144: lesson 데이터(.js)는 ?v=<version>로 캐시버스팅 요청되므로, daily_v2와 동일하게
// 쿼리 제거한 bare 키로 정규화 저장/폴백한다(오프라인 시 PRECACHE bare 키와 일치 보장).
// daily_*는 위 isDailyV2Path로 먼저 분기되므로 여기서 겹치지 않는다.
function isLessonPath(pathname) {
  return /\/lesson[\w]*\.js$/.test(pathname);
}

function normalisedRequest(reqUrl, origRequest) {
  // Strip query string for cache key; preserve other Request properties.
  const cleanUrl = reqUrl.origin + reqUrl.pathname;
  return new Request(cleanUrl, {
    method: 'GET',
    headers: origRequest.headers,
    mode: 'same-origin',
    credentials: origRequest.credentials,
    redirect: 'follow'
  });
}

// v216 X8 '새로 엶': 옛 화면(판 표시 av가 없는 읽음 동기화 요청)에 주는 확인 조각. __CB__ 자리에 그 요청의 callback 이름이 들어간다(이름 모양을 먼저 확인).
const X8_PROBE = "(function (cb) {\n  'use strict';\n  var w = window, d = document, K = 'pa_x8_reload', KK = 'pa_x8_keep';\n  // 읽음 동기화 요청은 '받은 것 없음'(null)으로 끝낸다 — 빈 배열([])을 주면 옛 화면이 이 기기의 읽은 날짜 전부를 서버에 다시 보낸다(index.html 2918행).\n  try { if (typeof w[cb] === 'function') w[cb](null); } catch (e) {}\n  if (typeof w.__pa_x8 === 'function') { try { w.__pa_x8(); } catch (e) {} return; }   // 이미 자리 잡았으면 지금 화면만 다시 본다\n  var ss;\n  try { ss = w.sessionStorage; if (ss.getItem(K)) return; } catch (e) { return; }   // 이 탭은 이미 한 번 새로 열렸다 · 표시를 읽을 수 없으면 열지 않는다\n  var gone = false;\n  function go(from, keep) {   // from: 'h' 홈에서 · 'q' 문제 화면에서(v216 홈이 안내 한 줄을 보인다) · keep: 적던 문항(추가 회차 — v216이 그 문항부터 한 번 이어 준다)\n    if (gone) return;\n    try { ss.setItem(K, from); if (ss.getItem(K) !== from) return; } catch (e) { return; }   // 표시를 남기지 못하면 열지 않는다(되풀이 방지)\n    if (keep) { try { ss.setItem(KK, keep); } catch (e) {} }   // 이 표시는 남기지 못해도 연다 — 옛 판 코드가 그 답을 받으면 안 된다(그때는 v216 규칙대로)\n    gone = true;\n    try { w.location.reload(); } catch (e) {}\n  }\n  function pageId() { var p = d.querySelector('.page.active'); return p ? p.id : ''; }\n  // ── 과학 문제 화면(exam_support renderMultiple) ──\n  function supportQ() { try { var q = currentSession[currentQuestionIndex]; return q && q._support ? q : null; } catch (e) { return null; } }\n  function replay() { try { return !!PA_EXAM_SUPPORT.isReplay(); } catch (e) { return true; } }   // 다시 풀기는 저장하지 않는 연습 — 알 수 없으면 연습으로 본다(열지 않음)\n  function plan() { try { return PA_EXAM_SUPPORT.read(currentSubject).__plan || null; } catch (e) { return null; } }\n  // 'blank' 적은 것 · 고른 것 없음 / 'draft' 고르거나 적는 중 / 'answered' 답을 낸 뒤 / '' 알아보지 못함\n  function quizState() {\n    var box = d.getElementById('question-container');\n    if (!box || box.style.display === 'none') return '';\n    var opts = d.getElementById('study-options');\n    if (opts && box.contains(opts)) {\n      if (opts.dataset.submitted === '1') return 'answered';\n      if (opts.querySelector('[aria-pressed=\"true\"]')) return 'draft';\n      var f = opts.querySelectorAll('textarea,input');\n      for (var i = 0; i < f.length; i++) if (f[i].value) return 'draft';\n      return 'blank';\n    }\n    if (box.querySelector('.science-support-card') && box.querySelector('.science-continue')) return 'blank';   // 개념 카드 — 적는 것이 없는 화면\n    return '';\n  }\n  // 지금 고르거나 적은 것이 저장된 계획과 같은가(과학 화면은 고를 때 · 적을 때마다 계획에 저장한다)\n  function draftSaved(p) {\n    var q = supportQ(), opts = d.getElementById('study-options'), t = null, i;\n    if (!q || !opts || !p || !Array.isArray(p.tasks)) return false;\n    for (i = 0; i < p.tasks.length; i++) if (p.tasks[i] && p.tasks[i].id === q.id) t = p.tasks[i];\n    if (!t) return false;\n    var ta = opts.querySelector('textarea');\n    if (ta) return String(t.draft || '') === ta.value;\n    var b = opts.querySelectorAll('.option-btn'), on = [];\n    for (i = 0; i < b.length; i++) if (b[i].getAttribute('aria-pressed') === 'true') on.push(i);\n    var sel = (Array.isArray(t.selected) ? t.selected.slice() : []).sort(function (x, y) { return x - y; });\n    return on.length > 0 && on.join(',') === sel.join(',');\n  }\n  // 적던 문항 표시: [회차 ID, 문항 ID] — 저장이 확인된 추가 회차의 고르는 중 · 적는 중 화면을 새로 열 때만 남긴다(v216 exam_support x8Keep이 읽음)\n  function keepOf(p) { var q = supportQ(); return q && p && p.id ? JSON.stringify([String(p.id), String(q.id)]) : ''; }\n  // ── 영어 기말 화면(english_final #e1-page) ──\n  // 'blank' 답을 기다리는 화면에 적은 것 · 고른 것 · 놓은 것이 없음 / '' 그 밖(읽는 중 · 답을 낸 뒤 · 알아보지 못함)\n  function engState() {\n    var p = d.getElementById('e1-page'), m = p && p.querySelector('.e1-main');\n    if (!m || p.querySelector('.e1-hold,.e1-blocked')) return '';\n    var label = (m.textContent || '').trim();\n    // 알아보는 배치: 큰 버튼이 꺼져 있고(아직 답을 넣지 않음) 글자가 '제출' · '확인'(글 쓰기 · 순서 놓기)이거나, '다음'이면서 누를 수 있는 조각 · 보기가 있는 화면(눌러서 답하는 화면)\n    if (!m.disabled) return '';\n    if (label !== '제출' && label !== '확인' && !(label === '다음' && p.querySelector('.e1-tile:not([disabled]),.e1-opt:not([disabled])'))) return '';\n    if (p.querySelector('.e1-tile.picked,.e1-tile.lit,.e1-tile[disabled],.e1-opt.ok,.e1-opt.no,.e1-opt[disabled],.e1-note:not([hidden]),textarea[readonly],input[readonly]')) return '';\n    var f = p.querySelectorAll('textarea,input');\n    for (var i = 0; i < f.length; i++) if (f[i].value) return '';\n    return 'blank';\n  }\n  // 지금 화면을 보고 정한다 — 조각이 올 때(화면에 돌아올 때 · 홈이 열릴 때)와 '다음' 뒤에만 부른다(글자를 지우는 도중에 열지 않게).\n  function look() {\n    if (gone) return;\n    var id = pageId();\n    if (id === 'home-page' || id === 'subject-page') return go('h');\n    if (id === 'quiz-page') {\n      if (replay() || !supportQ()) return;\n      var s = quizState();\n      if (s === 'blank') return go('q');\n      // 추가 회차(v216이 만든 계획)는 옛 판 코드가 마지막 답을 채점하면 완료일을 그날로 적는다(자정 뒤면 다음 날 기본 5문제가 막힘) → 적는 중이어도 저장이 확인되면 연다.\n      if (s === 'draft') { var p = plan(); if (p && p.extra && !p.completed && draftSaved(p)) go('q', keepOf(p)); }\n      return;\n    }\n    if (id === 'e1-page' && engState() === 'blank') go('q');\n  }\n  // 답을 낸 뒤의 '다음': 원래 버튼의 처리(저장 포함)가 끝난 다음에 본다.\n  d.addEventListener('click', function (e) {\n    if (gone) return;\n    var t = e.target, b = t && t.closest ? t.closest('#btn-next,#e1-page .e1-main') : null;\n    if (!b) return;\n    if (b.id === 'btn-next') { setTimeout(function () { if (pageId() === 'quiz-page') look(); }, 0); return; }   // 다음 문항이 그려진 뒤('결과 보기'면 결과 화면 → 홈으로 돌아갈 때)\n    if (b.disabled || (b.textContent || '').trim() !== '다음') return;\n    var was = d.querySelector('#e1-page .e1');\n    setTimeout(function () {\n      if (gone || pageId() !== 'e1-page') return;\n      var p = d.getElementById('e1-page'), now = p.querySelector('.e1'), m = p.querySelector('.e1-main');\n      if (!now || now === was || !m) return;                                  // 같은 화면(저장되지 않아 멈춤 · 화면 안 단계)\n      if (p.querySelector('.e1-hold,.e1-blocked,.e1-done')) return;             // 저장 확인 화면 · 하루 끝 화면 → 홈으로 돌아갈 때\n      if ((m.textContent || '').trim() === '홈으로') return;\n      go('q');                                                                  // 앞 화면의 결과가 저장되고 새 화면이 열린 직후(아직 아무것도 넣지 않음)\n    }, 0);\n  }, true);\n  // 홈으로 돌아올 때\n  try {\n    var mo = new MutationObserver(function () { setTimeout(function () { var id = pageId(); if (id === 'home-page' || id === 'subject-page') go('h'); }, 0); });\n    ['home-page', 'subject-page'].forEach(function (id) { var el = d.getElementById(id); if (el) mo.observe(el, { attributes: true, attributeFilter: ['class'] }); });\n  } catch (e) {}\n  w.__pa_x8 = look;\n  look();\n})(\"__CB__\");\n";
function x8Callback(request, reqUrl) {
  if (request.destination && request.destination !== 'script') return '';
  const q = reqUrl.searchParams;
  if (q.get('action') !== 'daily_read' || q.has('av')) return '';
  const cb = q.get('callback') || '';
  return /^__daily_read_cb_\d+_\d+$/.test(cb) ? cb : '';
}
function x8Response(cb) {
  return new Response(X8_PROBE.replace('__CB__', cb), { headers: { 'Content-Type': 'application/javascript; charset=utf-8', 'Cache-Control': 'no-store' } });
}

self.addEventListener('install', event => {
  // v198: precache는 HTTP 캐시가 신선해도 서버에 조건부 재검증한다(cache:'no-cache' → If-None-Match/If-Modified-Since; 변경 없는 자산은 304).
  // 이유: 기본 fetch는 max-age(Pages 600초) 안의 구버전 HTTP 캐시 응답을 그대로 precache에 넣을 수 있어, 새 SW가 옛 daily_2026-09.js/daily_index.js를 품을 수 있다.
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(PRECACHE_URLS.map(u => new Request(u, { cache: 'no-cache' }))))
  );
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  // v128: non-GET requests must bypass Cache API. POST webhook requests cannot be cached.
  if (event.request.method !== 'GET') return;

  // v128: external origins such as Apps Script webhooks are never app-cache entries.
  const reqUrl = new URL(event.request.url);
  if (reqUrl.origin !== self.location.origin) {
    // v216 X8: 옛 화면의 읽음 동기화 요청에만 확인 조각을 답으로 준다. 그 밖의 바깥 요청(v216 화면의 읽음 동기화 포함)은 지금처럼 손대지 않는다.
    const x8cb = x8Callback(event.request, reqUrl);
    if (x8cb) event.respondWith(x8Response(x8cb));
    return;
  }

  // v133: daily v2 normalised-key branch.
  // Network-first; on success cache under query-less key. On failure serve normalised cache.
  if (isDailyV2Path(reqUrl.pathname)) {
    const cacheKey = normalisedRequest(reqUrl, event.request);
    event.respondWith(
      fetch(event.request)
        .then(response => {
          if (response && response.ok) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(cacheKey, clone));
          }
          return response;
        })
        .catch(() => caches.match(cacheKey).then(hit => hit || caches.match(event.request)))
    );
    return;
  }

  // v144: lesson 데이터 normalised-key 분기. Network-first; 성공 시 쿼리 제거한 bare 키로 저장,
  // 실패(오프라인) 시 bare 키 캐시로 폴백.
  if (isLessonPath(reqUrl.pathname)) {
    const cacheKey = normalisedRequest(reqUrl, event.request);
    event.respondWith(
      fetch(event.request)
        .then(response => {
          if (response && response.ok) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(cacheKey, clone));
          }
          return response;
        })
        .catch(() => caches.match(cacheKey).then(hit => hit || caches.match(event.request)))
    );
    return;
  }

  event.respondWith(
    fetch(event.request)
      .then(response => {
        // v11: 성공 응답(2xx)만 캐싱 — 404 등 에러 응답 캐싱 방지
        if (response.ok) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
        }
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});
