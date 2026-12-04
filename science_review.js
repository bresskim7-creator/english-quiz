/* v222 기말 과학 보완 — 정규 문제로는 바로 돌아오지 않는 재확인 예약 개념을, 다음 학습 때 짧게 다시 배우게 한다.
   - 자리: 그날 정규 회차를 마친 뒤 결과 화면 앞(exam_support.result가 부름). 정규 문제의 첫 답이 보완 설명보다 먼저 남게 뒤에 둔다. 문항 수 · 배정 · 재출제 간격은 손대지 않는다.
   - 대상: 그 개념에 끝나지 않은 재확인 예약(UNITS의 origins 문항)이 있고, 그 예약이 생긴 날이 오늘보다 앞이며(= 다른 날), 아직 보완을 마치지 않은 것.
   - 흐름(개념마다): ① 먼저 판단 — 처음 보는 새 예에 혼자 답한다(첫 답) ② 짧은 설명(무엇을 비교하는지 · 고른 답에 맞춘 한 줄) ③ 다른 예에 직접 답한다(설명 뒤 — 도움 받은 답).
     첫 판단은 정규 문항과 다른 증거를 받는다(예: 이동 방향을 고르는 문항이 있으면, 첫 판단은 그 결과로 바뀌는 양을 읽게 한다). 정규 문항 · 인쇄책 문제의 보기 · 정답 수치는 쓰지 않는다.
   - 기록(섞지 않음): 첫 답 = 그 개념의 보완 첫 판단(다른 날 · 처음 보는 문제 · 도움 없음) / 다른 예 = 설명 뒤 같은 날 답(도움). 결과 로그 한 줄(앉은 자리마다)
     단원 sci_fin_rv · 세션유형 review_fix · 정답수 · 첫시도정답률 = 첫 답만. 개념 기록 · 재확인 예약 · 독립일은 바꾸지 않는다.
   - 도움 표시: 설명이나 다른 예를 화면에 보이는 날마다(처음 · 다시 열기 · 다른 기기에서 이어 하기 모두) 그 화면이 답을 알려 주는 개념에 오늘 날짜로 힌트 표시(r:h:<날짜>:<문항>)를
     남긴 뒤에 보인다 — 같은 날 그 개념의 뒤 문제(5문제 더 풀기)는 '도움 받은 답'이 된다(science_final.seenToday가 읽음).
   - 날짜: 사건마다 그때의 KST 날짜를 쓴다 — 첫 답(저장한 날) · 설명 · 다른 예를 보인 날(도움 표시) · 다른 예의 답 · 마침. 같은 화면에서 자정을 넘기면
     그날 처음 보이거나 답할 때 오늘 표시를 다시 남기고(앱으로 돌아올 때 · 1분마다도 확인), 결과 로그 앉은 자리도 날짜마다 나눈다(stop=dayend). 이미 저장한 첫 답의 날짜는 그대로.
   - 기록 경로(r4): 첫 답이 있는 앉은 자리만 일반 로그(채점 행 — 과목 요약 · 주간 집계). 첫 답 없이 다른 예만 · 설명만 본 앉은 자리는 연습기록 경로(보완 상세).
     시간은 화면이 보이는 동안만 센다(숨기면 멈춤 · 저장, 자정을 넘기면 날짜별로 나눔, 숨김 신호 없이 5분 넘게 멈췄던 빈 시간도 뺌).
   - 첫 답 표시 · 마친 표시는 같은 힌트 기록에 'r:h:<날짜>:rv.<개념>.<a|d>'로 실어 다른 기기와 나눈다(날짜 = 첫 답한 날 · 마친 날 그대로. 힌트 판정은 실제 문항 ID만 읽으므로 영향 없음).
   - 저장 순서: 첫 답 · 다른 예의 답 · 마침을 이 기기에 저장한 것을 확인한 뒤에만 공유 표시를 남기고, 공유 표시까지 저장한 뒤에만 해설 · 다음 화면으로 넘어간다.
     저장하지 못하면 고른 답을 그대로 둔 채 '다시 저장하기'를 보인다(해설 · 정답 표시 없음). 저장했지만 공유 표시를 남기지 못한 것은 다음 결과 화면에서 다시 남긴다(repair).
   - 둘러보기(?mode=preview)는 저장소가 탭 메모리라 아무것도 남기지 않는다(기존 규칙). */
const PA_SCIENCE_REVIEW=(()=>{
  'use strict';
  const KEY='pa_science_review_v1',LOG_KEY='quiz_logs_sci_fin_rv',LESSON='sci_fin_rv',SESSION='review_fix';
  const SUP=['⁰','¹','²','³','⁴','⁵','⁶','⁷','⁸','⁹'];
  const ion=(x,n,sign)=>x+(n===1?'':String(n).split('').map(d=>SUP[+d]).join(''))+(sign>0?'⁺':'⁻');
  // 개념 단위. parts = 한 화면의 질문들(모두 맞혀야 그 단계 정답). why[고른 번호] = 고른 답에 맞춘 한 줄.
  //  hints = 설명을 보이는 날 힌트 표시를 남길 문항(그 설명이 답을 알려 주는 개념마다 하나) · next.hints = 다른 예 화면이 더 알려 주는 개념.
  const BEFORE='들어가기 전 혈액',AFTER='지나고 나온 혈액',SAME='둘이 같아요';
  const UNITS=[
    {id:'ion',store:'sci_fin-K02',origins:['sci_fin-K02-Q1','sci_fin-K02-Q5'],hints:['sci_fin-K02-Q1'],title:'이온을 나타낸 화학식',src:'K02-Q1',
      first:{lead:'원자 A가 전자를 잃거나 얻어 이온이 되었어요. (A는 원소 기호 대신 쓴 글자예요.)',data:'양성자 13개 · 전자 10개',
        parts:[{q:'A가 만든 이온을 나타낸 화학식은?',options:[ion('A',3,-1),ion('A',10,-1),ion('A',3,1),ion('A',13,1),ion('A',1,1)],correct:2,
          why:{0:'부호가 거꾸로예요. 전자가 양성자보다 적으면 (+)가 남아요.',1:'전자 수를 그대로 쓰지 않아요. 두 수의 차이만큼만 써요.',3:'양성자 수를 그대로 쓰지 않아요. 두 수의 차이만큼만 써요.',4:'차이가 1이 아니에요. 13 − 10을 해 봐요.'}}]},
      explain:['양성자는 (+), 전자는 (−)예요. 두 수를 빼서 남는 쪽을 봐요.','양성자 13 − 전자 10 → (+)가 3 남아요 → 전자를 3개 잃은 양이온 → '+ion('A',3,1)+'.','원소 기호 오른쪽 위에 남은 수와 부호를 써요(1이면 숫자 1은 쓰지 않아요). 전자가 더 많으면 (−)가 남는 음이온이에요.'],
      next:{lead:'이번엔 다른 원자 B예요. 같은 방법으로 직접 구해 봐요.',data:'양성자 16개 · 전자 18개',hints:[],
        parts:[{q:'B가 만든 이온을 나타낸 화학식은?',options:[ion('B',2,1),ion('B',2,-1),ion('B',18,-1),ion('B',16,1),ion('B',1,-1)],correct:1}],
        ok:'맞아요. 전자가 2개 더 많아 (−)가 2 남는 음이온 '+ion('B',2,-1)+'이에요.',no:'전자 18 − 양성자 16 → (−)가 2 남아요 → 전자를 2개 얻은 음이온 '+ion('B',2,-1)+'이에요.'}},
    // 첫 판단 = 허파꽈리를 지나기 전 · 뒤 혈액의 두 기체 양 비교(교과서 204~205쪽 허파순환 · 208쪽 허파꽈리). 이동 방향은 설명에서 다룬다.
    {id:'gas',store:'sci_fin-K03',origins:['sci_fin-K03-Q2','sci_fin-K03-Q8'],hints:['sci_fin-K03-Q2'],title:'허파꽈리에서 바뀌는 기체',src:'K03-Q8',
      first:{lead:'혈액이 허파꽈리를 둘러싼 모세혈관을 지나가요. 모세혈관에 들어가기 전 혈액과, 허파꽈리 옆을 지나고 나온 혈액을 비교해요.',data:'들어가기 전 혈액 → 허파꽈리 옆 모세혈관 → 지나고 나온 혈액',
        parts:[{q:'산소가 더 많은 혈액은?',options:[BEFORE,AFTER,SAME],correct:1,
            why:{0:'산소는 허파꽈리에서 혈액으로 들어가요. 지나는 동안 받으니 지나고 나온 혈액에 더 많아요.',2:'혈액은 허파꽈리 옆을 지나는 동안 기체를 주고받아요. 양이 그대로 있지 않아요.'}},
          {q:'이산화 탄소가 더 많은 혈액은?',options:[BEFORE,AFTER,SAME],correct:0,
            why:{1:'이산화 탄소는 혈액에서 허파꽈리로 나가요. 지나는 동안 내보내니 들어가기 전 혈액에 더 많아요.',2:'혈액은 허파꽈리 옆을 지나는 동안 기체를 주고받아요. 양이 그대로 있지 않아요.'}}]},
      explain:['숨을 쉬는 까닭은 산소를 몸 안으로 받아들이고, 이산화 탄소를 몸 밖으로 내보내려는 거예요.','허파꽈리 속 공기는 바깥에서 들어온 공기, 모세혈관 속 혈액은 몸 안을 돌고 온 혈액이에요.',
        '혈액은 허파꽈리 옆을 지나는 동안 산소를 받고(허파꽈리 → 모세혈관), 이산화 탄소를 내보내요(모세혈관 → 허파꽈리).','그래서 지나고 나온 혈액은 들어가기 전보다 산소가 많고, 이산화 탄소가 적어요.'],
      next:{lead:'이번엔 다른 곳이에요. 온몸의 세포는 산소를 써서 에너지를 얻고, 그때 이산화 탄소가 생겨요. 혈액은 세포 옆 모세혈관을 지나요.',data:'',hints:['sci_fin-K05-Q7'],
        parts:[{q:'산소는 어느 쪽으로 이동할까요?',options:['모세혈관 → 세포','세포 → 모세혈관'],correct:0},
          {q:'이산화 탄소는 어느 쪽으로 이동할까요?',options:['모세혈관 → 세포','세포 → 모세혈관'],correct:1}],
        ok:'맞아요. 산소는 쓰는 곳(세포)으로, 이산화 탄소는 생긴 곳(세포)에서 혈액으로 나와요.',no:'산소는 쓰는 곳으로 가요: 모세혈관 → 세포. 이산화 탄소는 세포에서 생겨 혈액으로 나와요: 세포 → 모세혈관.'}}
  ];
  const U=Object.fromEntries(UNITS.map(u=>[u.id,u]));
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const copy=x=>JSON.parse(JSON.stringify(x));
  let ctx=null,sit=null,busy=false;
  // ── 기록 ──
  function load(){try{const o=JSON.parse(PA_STORAGE.getItem(KEY)||'null');return o&&o.v===1&&o.units&&typeof o.units==='object'?o:{v:1,units:{},sit:null};}catch(_){return {v:1,units:{},sit:null};}}
  function store(o){try{PA_STORAGE.setItem(KEY,JSON.stringify(o));return true;}catch(_){return false;}}
  // 이 기기 기록 + 과학 상태의 힌트 기록(받은 기록 포함 — exam_support 시작 때 합쳐진다)에 실린 표시
  function marks(state){const m={};
    for(const [k,v] of Object.entries(state||{})){if(!/^sci_fin-hint/.test(k)||!v||!Array.isArray(v.last_questions))continue;
      for(const t of v.last_questions){const x=/^r:h:(\d{4}-\d{2}-\d{2}):rv\.([a-z]+)\.([ad])$/.exec(String(t));if(x){const e=m[x[2]]||(m[x[2]]={});if(!e[x[3]]||x[1]<e[x[3]])e[x[3]]=x[1];}}}
    return m;}
  function unitState(rec,state,id){const loc=rec.units[id]||{},rm=marks(state)[id]||{};return {a:loc.a||null,c:loc.c||null,done:loc.done||rm.d||null,aDay:(loc.a&&loc.a.day)||rm.a||null};}
  // 대상: 끝나지 않은 재확인 예약(그 개념의 최초 문항 · 짝)이 다른 날 틀린 것으로 남아 있고, 보완을 마치지 않음
  function due(data,state,date){
    if(!data||!state||typeof PA_SCIENCE_FINAL==='undefined'||!PA_SCIENCE_FINAL.isFinal(data))return [];
    const rec=load(),pend=PA_SCIENCE_FINAL.pending(state);
    return UNITS.filter(u=>{const s=unitState(rec,state,u.id);if(s.done)return false;
      return pend.some(e=>e.store===u.store&&u.origins.includes(e.origin)&&e.day<date);}).map(u=>u.id);}
  function today(){return typeof PA_PROGRESS!=='undefined'&&PA_PROGRESS.day?PA_PROGRESS.day():new Date(Date.now()+9*3600000).toISOString().slice(0,10);}
  // 힌트 기록에 표시를 남기고 과학 상태를 저장 · 보낸다. 저장하지 못하면 false(부르는 쪽이 화면을 넘기지 않는다).
  //  날짜가 늦은 것부터 적는다 — 보낼 목록(__hints)은 마지막에 적은 표시의 날짜 기준으로 그날 · 전날 것만 남기므로, 첫 답한 날 표시가 오늘 표시에 밀려 빠지지 않게.
  function mark(toks){if(!ctx)return false;
    try{const F=PA_SCIENCE_FINAL,s=copy(ctx.state),at=new Date().toISOString();
      for(const t of toks.slice().sort((a,b)=>b.slice(4,14).localeCompare(a.slice(4,14))))F.noteHint(s,t,at);
      if(!ctx.save(s))return false;ctx.state=s;
      try{if(typeof PA_PROGRESS!=='undefined'){PA_PROGRESS.sciHints(s);PA_PROGRESS.sync();}}catch(_){}
      return true;}catch(e){console.warn('[sci-review-mark]',e&&e.message);return false;}}
  // 이 기기에 저장한 첫 답 · 마침 가운데 공유 표시가 아직 과학 상태에 없는 것(지난번에 표시를 남기지 못함)을 다시 남긴다.
  function repair(o){try{const rec=load(),m=marks(o.state),t=[];
      for(const u of UNITS){const l=rec.units[u.id]||{},r=m[u.id]||{};
        if(l.a&&l.a.day&&!r.a)t.push('r:h:'+l.a.day+':rv.'+u.id+'.a');
        if(l.done&&!r.d)t.push('r:h:'+l.done+':rv.'+u.id+'.d');}
      if(!t.length)return;const keep=ctx;ctx={...o};try{if(mark(t))o.state=ctx.state;}finally{ctx=keep;}}catch(_){}}
  // ── 결과 로그(앉은 자리마다 한 줄 — 첫 답만 정답 수 · 첫시도정답률에) ──
  function newSit(){const id=(crypto&&crypto.randomUUID?crypto.randomUUID():String(Date.now())+Math.random().toString(16).slice(2));beat=Date.now();return {id,day:today(),start:new Date().toISOString(),sec:0,t0:hidden()?0:Date.now(),items:{}};}
  // r4 시간: 화면이 보이는 동안만 센다(숨기면 멈추고 저장 · 돌아오면 다시). 날짜가 바뀌면 자정을 기준으로 나눠 각 날짜 줄에.
  //  숨김 신호 없이 페이지가 멈췄다 깨어난 경우(타이머가 5분 넘게 돌지 않음 — 보이는 화면은 1분마다 깨어남)도 그 빈 시간은 세지 않는다: 마지막 깨어남까지만 세고 지금부터 다시.
  const SLEEP_MS=300000;let beat=0;
  function catchUp(){const n=Date.now();if(sit&&sit.t0&&beat&&n-beat>SLEEP_MS){sit.sec+=Math.max(0,beat-sit.t0)/1000;sit.t0=n;}beat=n;}
  function hidden(){try{return typeof document!=='undefined'&&document.visibilityState==='hidden';}catch(_){return false;}}
  function pauseSit(){catchUp();if(sit&&sit.t0){sit.sec+=Math.max(0,Date.now()-sit.t0)/1000;sit.t0=0;}}
  function resumeSit(){catchUp();if(sit&&!sit.t0&&!hidden())sit.t0=Date.now();}
  function persistSit(){if(!sit)return;try{saveSit(load());}catch(_){}}
  function tok(id,it){const u=U[id],p=[];
    if(it.a)p.push('first='+(it.a.ok?'ok':'fail'),'sel='+it.a.sel.map(i=>i+1).join('.'));else if(it.skipA)p.push('first=-');
    if(it.c)p.push('next='+(it.c.ok?'ok':'fail'),'sel2='+it.c.sel.map(i=>i+1).join('.'));
    p.push('src='+u.src);return 'RV.'+id+'['+p.join(';')+']';}
  function logOf(s,reason){
    const ids=Object.keys(s.items).filter(k=>{const it=s.items[k]||{};return it.a||it.c||it.skipA;});if(!ids.length)return null;   // r3: 저장하지 못한 빈 칸은 줄에 넣지 않는다
    const firsts=ids.filter(k=>s.items[k].a),ok=firsts.filter(k=>s.items[k].a.ok).length,n=firsts.length;
    const ts=typeof newQuizTimestamp==='function'?newQuizTimestamp():new Date().toISOString();
    return {lesson:LESSON,subject:'science',date:s.day,session_type:SESSION,support_session_id:'rv-'+s.id,
      event_id:(typeof PA_CURRICULUM!=='undefined'?PA_CURRICULUM:'mid2-2026-2')+':science:rv-'+s.id+':'+(reason==='done'?'complete':'exit'),
      total:n,correct:ok,percentage:n?Math.round(100*ok/n):0,duration_sec:Math.round(s.sec+(s.t0?(Date.now()-s.t0)/1000:0)),
      weak:firsts.filter(k=>!s.items[k].a.ok).map(k=>U[k].title).join(', '),type_breakdown:'RV:'+ok+'/'+n,hint_count:0,
      metrics:{first_attempt_rate:n?Math.round(100*ok/n):'',condition_compliance:null,arrange_success:null,arrange_count:0},
      condition_miss:'',omr_miss:'',time_complete:'',score_group:'',recovery_band:'',
      details:'[RV;stop='+reason+'] '+ids.map(k=>tok(k,s.items[k])).join(', '),timestamp:ts,partial:reason!=='done'};}
  // r4: 첫 답이 없는 앉은 자리(다른 예만 · 다른 기기 첫 답 뒤 설명만)는 채점 행이 아니다 — 일반 로그(과목 요약 · 주간 집계)에 넣지 않고
  //  연습기록 경로(exam_support.queueSupplement — 확정 봉투 · 고정 사건ID · 서버 연습기록 시트)로. 첫 답과 이어 볼 수 있게 of=rv-<첫 답 앉은 자리> · od=<첫 답한 날>(다른 기기 첫 답이면 of=other · od=공유 표시 날짜).
  //  r5: 다른 기기 첫 답 날짜는 그 화면을 열 때 앉은 자리 칸(od)에 함께 저장 — 새로고침 뒤 복구로 닫을 때(ctx 전)도 남는다. 종료 시각: 복구로 닫으면 마지막으로 저장한 시각(없으면 빈칸), 그 밖에는 닫는 지금.
  function supplement(s,log,reason){
    if(typeof PA_EXAM_SUPPORT==='undefined'||typeof PA_EXAM_SUPPORT.queueSupplement!=='function')return false;
    const rec=load(),ids=Object.keys(s.items).filter(k=>{const it=s.items[k]||{};return it.a||it.c||it.skipA;});
    const far=k=>{try{return ((ctx&&ctx.state?marks(ctx.state):{})[k]||{}).a||null;}catch(_){return null;}};   // 다른 기기 첫 답 날짜(공유 표시)
    const link=k=>{const a=(rec.units[k]||{}).a;if(a)return ';of='+(a.sit?'rv-'+a.sit:'-')+';od='+a.day;const d=(s.items[k]||{}).od||far(k);return d?';of=other;od='+d:'';};
    const toks=ids.map(k=>tok(k,s.items[k]).replace(/\]$/,link(k)+']'));
    const cs=ids.map(k=>s.items[k].c).filter(Boolean),origin=ids.map(k=>(rec.units[k]||{}).a).find(a=>a&&a.sit);
    const C=typeof PA_CURRICULUM!=='undefined'?PA_CURRICULUM:'mid2-2026-2';
    return PA_EXAM_SUPPORT.queueSupplement({practice_id:'rv-'+s.id,event_id:C+':science:rv-'+s.id+':supplement',origin_event_id:origin?'rv-'+origin.sit:'',origin_session_id:origin?'rv-'+origin.sit:null,
      subject:'science',plan_date:s.day,started_at:s.start,finished_at:reason==='recovered'?(s.at||''):new Date().toISOString(),completed:reason==='done',
      total:ids.length,answered:cs.length,correct:cs.filter(c=>c.ok).length,wrong:cs.filter(c=>!c.ok).length,unanswered:ids.length-cs.length,assisted:cs.filter(c=>c.ok).length,
      details:'[RV;stop='+reason+';sec='+log.duration_sec+'] '+toks.join(', ')});}
  function writeLog(s,reason){const log=logOf(s,reason);if(!log)return true;
    if(!log.total){const ok=supplement(s,log,reason);if(ok){try{if(typeof scheduleRecordSync==='function')scheduleRecordSync();}catch(_){}}return ok;}
    try{const a=JSON.parse(PA_STORAGE.getItem(LOG_KEY)||'[]');if(a.some(x=>x&&x.support_session_id===log.support_session_id))return true;
      a.push(log);PA_STORAGE.setItem(LOG_KEY,JSON.stringify(a));
      try{if(typeof scheduleRecordSync==='function')scheduleRecordSync();}catch(_){}
      return true;}catch(_){return false;}}
  // 앉은 자리를 닫는다(끝 · 홈으로 · 지난번에 닫지 못한 것). 로그를 쓰지 못하면 다음에 다시.
  function closeSit(reason){const rec=load();const s=sit||rec.sit;if(!s){return true;}
    const run=!!(sit&&sit.t0);pauseSit();
    if(!writeLog(s,reason)){if(run)resumeSit();return false;}sit=null;rec.sit=null;store(rec);return true;}
  // 보완 기록(rec)과 지금 앉은 자리를 함께 저장 — 저장했으면 true
  function saveSit(rec){catchUp();if(sit){const s={...sit,sec:sit.sec+(sit.t0?(Date.now()-sit.t0)/1000:0),t0:0,at:new Date().toISOString()};rec.sit=s;}return store(rec);}
  // ── 화면 ──
  const CSS='#sci-rv-page{padding:0}#sci-rv-page .rv{padding:16px 16px 120px;max-width:640px;margin:0 auto}#sci-rv-page .rv-top{display:flex;justify-content:space-between;align-items:center;color:#5a6472;font-size:14px;margin-bottom:6px}'
    +'#sci-rv-page h2{font-size:19px;margin:4px 0 10px;color:#1f3b63}#sci-rv-page .rv-lead{font-size:16px;line-height:1.6;margin:8px 0}#sci-rv-page .rv-data{display:inline-block;padding:8px 14px;border-radius:10px;background:#eef3fb;color:#1f3b63;font-size:18px;font-weight:700;margin:4px 0 8px}'
    +'#sci-rv-page .rv-q{font-weight:700;font-size:16.5px;margin:12px 0 4px}#sci-rv-page .rv-opt{display:block;width:100%;text-align:left;padding:12px;margin:8px 0;border:2px solid #ddd;border-radius:10px;background:#fff;font-size:17px;line-height:1.5;font-family:inherit;color:#1f2937}'
    +'#sci-rv-page .rv-opt.sel{border-color:#1565c0;background:#eef4fd}#sci-rv-page .rv-opt.ok{border-color:#1b7f3b;background:#e6f6ea}#sci-rv-page .rv-opt.no{border-color:#e0a3a3;background:#fdf1f1}#sci-rv-page .rv-opt:disabled{opacity:1;cursor:default}'
    +'#sci-rv-page .rv-note{margin:10px 0;padding:10px 12px;border-radius:10px;font-size:15.5px;line-height:1.55}#sci-rv-page .rv-note.ok{background:#e6f6ea;border:1px solid #9fd6ae;color:#1b7f3b}#sci-rv-page .rv-note.info{background:#eef3fb;border:1px solid #c9d8ef;color:#234c80}#sci-rv-page .rv-note.help{background:#fff4e5;border:1px solid #f3c98b;color:#8a4b00}'
    +'#sci-rv-page .rv-note.err{background:#fff3cd;border:2px solid #ac6600;color:#5c3b00}'
    +'#sci-rv-page .rv-note ul{margin:4px 0 0;padding-left:20px}#sci-rv-page .rv-foot{position:fixed;left:0;right:0;bottom:0;background:#fff;border-top:1px solid #e3e7ee;padding:10px 16px;display:flex;gap:8px;justify-content:center}'
    +'#sci-rv-page .rv-main{flex:1;max-width:420px;padding:14px;border:none;border-radius:10px;background:#2F5496;color:#fff;font-size:17px;font-weight:700}#sci-rv-page .rv-main:disabled{background:#b8c4d6}#sci-rv-page .rv-home{padding:14px 16px;border:1px solid #ccd6e2;border-radius:10px;background:#fff;color:#234c80;font-size:15px}';
  function page(){let p=document.getElementById('sci-rv-page');
    if(!p){p=document.createElement('div');p.id='sci-rv-page';p.className='page';const home=document.getElementById('home-page');(home?home.parentNode:document.body).appendChild(p);
      const css=document.createElement('style');css.textContent=CSS;document.head.appendChild(css);}
    return p;}
  function frame(u,step,n,of){const p=page();
    p.innerHTML=`<div class="rv"><div class="rv-top"><span>지난번 헷갈린 것 다시 보기</span><span>${n}/${of}</span></div><h2>${esc(u.title)} · ${step==='first'?'먼저 판단해 보기':'다른 예에 적용하기'}</h2><div class="rv-body"></div></div><div class="rv-foot"><button type="button" class="rv-main" disabled></button><button type="button" class="rv-home">홈으로</button></div>`;
    const h=document.querySelector('.header-title');if(h)h.textContent='과학 · 지난번 헷갈린 것';
    p.querySelector('.rv-home').onclick=()=>leave();
    const body=p.querySelector('.rv-body'),btn=p.querySelector('.rv-main');
    if(typeof showPage==='function'&&!p.classList.contains('active'))showPage('sci-rv-page');
    window.scrollTo&&window.scrollTo(0,0);p.scrollTop=0;
    return {body,add(h){body.insertAdjacentHTML('beforeend',h);return body.lastElementChild;},main(label,on,fn){btn.textContent=label;btn.disabled=!on;btn.onclick=fn&&on?fn:null;}};}
  // 저장 실패 안내(한 칸) — 고른 답은 그대로, 같은 단계를 다시 저장
  function failNote(f,msg,retry){let el=f.body.querySelector('.rv-note.err');if(!el)el=f.add('<div class="rv-note err" role="alert"></div>');el.textContent=msg;el.scrollIntoView&&el.scrollIntoView({block:'nearest'});f.main('다시 저장하기',true,retry);}
  function clearFail(f){const el=f.body.querySelector('.rv-note.err');if(el)el.remove();}
  const SAVE_MSG='저장하지 못했어요. 고른 답은 그대로 있어요. 아래 버튼을 눌러 다시 저장해요.';
  // 질문들(parts)을 그린다. 차례대로 하나씩 고르고(고른 것은 파란 테두리), 모두 고르면 잠근다(onAll(sel) 한 번).
  //  맞고 틀림은 부르는 쪽이 저장을 확인한 뒤 show()로만 보인다(앞 질문의 정답이 뒤 질문의 힌트가 되지 않게 · 저장 전에 답을 보이지 않게).
  //  picks가 다 차 있으면(다시 열기) 처음부터 잠근 모습.
  function drawParts(f,parts,picks,onAll){
    const box=f.add('<div class="rv-parts"></div>');let shown=false;
    const all=()=>parts.every((_,i)=>picks[i]!==undefined);
    const draw=()=>{const done=all();box.innerHTML='';
      parts.forEach((pt,i)=>{const k=picks[i],open=!done&&k===undefined&&(i===0||picks[i-1]!==undefined);
        box.insertAdjacentHTML('beforeend',`<p class="rv-q">${esc(pt.q)}</p>`);
        const g=document.createElement('div');
        g.innerHTML=pt.options.map((o,j)=>{const cls=shown?(j===pt.correct?' ok':k===j?' no':''):(k===j?' sel':'');
          return `<button type="button" class="rv-opt${cls}" data-j="${j}"${open?'':' disabled'}>${pt.options.length>2?String.fromCharCode(0x2460+j)+' ':''}${esc(o)}</button>`;}).join('');
        box.appendChild(g);
        if(open)g.querySelectorAll('button').forEach(b=>b.onclick=()=>{if(picks[i]!==undefined||busy)return;picks[i]=+b.dataset.j;draw();if(all())onAll(picks.slice());});
      });};
    draw();return {show(){shown=true;draw();}};}
  function sound(ok){try{if(typeof playSound==='function')playSound(ok?'correct':'incorrect');}catch(_){}}
  const explainHtml=u=>'<div class="rv-note info"><b>짚어 보기</b><ul>'+u.explain.map(x=>`<li>${esc(x)}</li>`).join('')+'</ul></div>';
  // 날짜가 바뀌면(같은 화면에서 자정을 넘김) 앉은 자리를 그 날짜로 닫고 새로 연다 — 결과 로그 한 줄에는 그날 한 일만. 로그를 쓰지 못하면 false(부르는 쪽이 다시 저장하기).
  function rollSit(){catchUp();const d=today();
    if(sit&&sit.day!==d){const now=Date.now(),mid=Date.parse(d+'T00:00:00+09:00'),t0=sit.t0,sec0=sit.sec;let carry=0;
      if(t0){sit.sec+=Math.max(0,Math.min(now,mid)-t0)/1000;carry=Math.max(0,now-Math.max(t0,mid))/1000;sit.t0=0;}   // 보이는 채 자정을 넘김: 자정 전은 전날 줄, 뒤는 오늘 줄
      if(!closeSit('dayend')){if(sit){sit.sec=sec0;sit.t0=t0;}return false;}
      sit=newSit();sit.sec=carry;}
    if(!sit)sit=newSit();return true;}
  // 화면이 다시 보일 때(앱으로 돌아옴 · 창 포커스 · 화면을 누름 · 1분마다) 지금 보이는 화면이 설명 · 다른 예를 담고 있으면 오늘 도움 표시를 남긴다(날짜가 바뀐 경우만 실제로 저장).
  let wake=null,wakeOn=false;
  function onWake(){try{catchUp();const p=document.getElementById('sci-rv-page');if(!ctx||!p||!p.classList.contains('active')||hidden())return;
      if(sit&&sit.day!==today())rollSit();   // 날짜가 바뀐 채 돌아옴 — 전날 줄을 닫고 오늘 줄로(실패하면 다음 저장 때 다시)
      resumeSit();if(wake)wake();}catch(_){}}
  // 숨김(잠금 · 다른 앱 · 탭 전환): 시계를 멈추고 지금까지의 보이는 시간을 저장 — 백그라운드에 둔 시간은 세지 않는다.
  function onHide(){try{if(sit&&sit.t0){pauseSit();persistSit();}}catch(_){}}
  function onVis(){if(hidden())onHide();else onWake();}
  function wakeInit(){if(wakeOn)return;wakeOn=true;try{document.addEventListener('visibilitychange',onVis);window.addEventListener('pagehide',onHide);window.addEventListener('focus',onWake);window.addEventListener('pageshow',onWake);document.addEventListener('pointerdown',onWake,{capture:true,passive:true});document.addEventListener('keydown',onWake,true);setInterval(onWake,60000);}catch(_){}}
  const marked=new Set();   // 이 페이지에서 이미 남긴 도움 표시(개념:화면:날짜)
  // 한 개념: 먼저 판단 → 설명 → 다른 예. 마치면 next().
  //  날짜는 사건마다 그때의 KST 날짜(today())를 읽는다 — 첫 답(저장한 날) · 설명 · 다른 예를 보인 날(도움 표시) · 다른 예의 답 · 마침이 각자 실제로 일어난 날.
  //  이미 저장한 첫 답의 날짜는 그대로 둔다.
  function runUnit(id,n,of,next){
    const u=U[id];
    if(!sit){sit=newSit();}
    const item=()=>sit.items[id]||(sit.items[id]={});
    const cur=()=>unitState(load(),ctx.state,id);
    // 설명 · 다른 예를 보일 때 남길 표시: 오늘 이 화면이 알려 주는 개념(뒤 문제 = 도움 받은 답) + 이 기기의 첫 답 표시(첫 답한 날 그대로)
    const helpToks=extra=>{const s=cur(),F=PA_SCIENCE_FINAL,d=today(),t=[...u.hints,...(extra||[])].map(q=>F.hintToken(d,q));if(s.a&&s.a.day)t.push('r:h:'+s.a.day+':rv.'+id+'.a');return t;};
    // scope = 'explain'(설명 화면) | 'next'(다른 예 화면). 그날 처음이면 저장 — 저장했으면 true.
    const ensureHelp=scope=>{const k=id+':'+scope+':'+today();if(marked.has(k))return true;if(!mark(helpToks(scope==='next'?u.next.hints:[])))return false;marked.add(k);return true;};
    const SAVE2='저장하지 못했어요. 아래 버튼을 눌러 다시 저장해요.';
    const firstScreen=()=>{const f=frame(u,'first',n,of);wake=null;
      f.add(`<p class="rv-lead">${esc(u.first.lead)}</p>`);if(u.first.data)f.add(`<div class="rv-data">${esc(u.first.data)}</div>`);
      const a0=cur().a,picks=a0?a0.sel.slice():[];
      const show=(sel,ok)=>{const why=[...new Set(u.first.parts.map((pt,i)=>pt.why&&pt.why[sel[i]]).filter(Boolean))];
        const res=f.add(`<div class="rv-note ${ok?'ok':'help'}">${ok?'맞아요. 왜 그런지 한 번 더 짚어 봐요.':'이번엔 틀렸어요. 왜 그런지 짚어 봐요.'}${why.length?'<br>'+why.map(esc).join('<br>'):''}</div>`);
        f.add(explainHtml(u));try{res.scrollIntoView({block:'start',behavior:'smooth'});}catch(_){}
        f.main('다른 예로 확인하기',true,nextScreen);wake=()=>ensureHelp('explain');};
      // 첫 답 저장(아직 없을 때 — 저장하는 날짜로) → 공유 표시 · 오늘 도움 표시 → 맞고 틀림 · 설명. 어느 저장이든 실패하면 고른 답을 둔 채 다시 저장하기.
      const commit=(sel,fresh)=>{if(busy)return;busy=true;let done=null;
        try{if(!rollSit()){failNote(f,SAVE_MSG,()=>commit(sel,fresh));return;}
          if(!cur().a){const ok=sel.every((j,i)=>j===u.first.parts[i].correct),r=load();
            r.units[id]={...(r.units[id]||{}),a:{ok,sel,day:today(),at:new Date().toISOString(),sit:sit.id}};item().a=r.units[id].a;   // 앉은 자리 기록(sit)에도 함께 저장
            if(!saveSit(r)){delete item().a;failNote(f,SAVE_MSG,()=>commit(sel,fresh));return;}}
          const a=cur().a;
          if(!ensureHelp('explain')){failNote(f,SAVE_MSG,()=>commit(sel,fresh));return;}
          done=a;}finally{busy=false;}
        clearFail(f);parts.show();if(fresh)sound(done.ok);show(done.sel,done.ok);};
      const parts=drawParts(f,u.first.parts,picks,sel=>commit(sel,true));
      if(a0)commit(a0.sel,false);
      else f.main('답을 고르세요',false,null);};
    const nextScreen=()=>{const f=frame(u,'next',n,of);wake=null;
      // 다른 예 화면도 설명이 알려 준 것을 쓴다 → 오늘 도움 표시를 남긴 뒤에 보인다(다른 날 이 화면부터 이어 해도 · 설명을 본 다음 날 이 버튼을 눌러도)
      const open=()=>{if(busy)return;busy=true;let ok=false;try{ok=ensureHelp('next');}finally{busy=false;}
        if(!ok)return failNote(f,SAVE2,open);
        clearFail(f);body();wake=()=>ensureHelp('next');};
      const body=()=>{const c0=(load().units[id]||{}).c;
        f.add(`<p class="rv-lead">${esc(u.next.lead)}</p>`);if(u.next.data)f.add(`<div class="rv-data">${esc(u.next.data)}</div>`);
        const end=ok=>{const res=f.add(`<div class="rv-note ${ok?'ok':'info'}">${esc(ok?u.next.ok:u.next.no)}</div>`);try{res.scrollIntoView({block:'nearest',behavior:'smooth'});}catch(_){}f.main(n<of?'다음':'마치기',true,()=>finishUnit(f));};
        // 다른 예의 답 저장(답한 날짜로) → (날짜가 바뀌었으면) 오늘 도움 표시 → 맞고 틀림 · 해설
        const commit=(sel,fresh)=>{if(busy)return;busy=true;let c=null;
          try{if(!rollSit()){failNote(f,SAVE_MSG,()=>commit(sel,fresh));return;}
            c=(load().units[id]||{}).c;
            if(!c){const ok=sel.every((j,i)=>j===u.next.parts[i].correct),r=load();
              r.units[id]={...(r.units[id]||{}),c:{ok,sel,day:today(),at:new Date().toISOString()}};item().c=r.units[id].c;
              if(!saveSit(r)){delete item().c;failNote(f,SAVE_MSG,()=>commit(sel,fresh));return;}
              c=r.units[id].c;}
            if(!ensureHelp('next')){failNote(f,SAVE_MSG,()=>commit(sel,fresh));return;}}finally{busy=false;}
          clearFail(f);parts.show();if(fresh)sound(c.ok);end(c.ok);};
        const parts=drawParts(f,u.next.parts,c0?c0.sel.slice():[],sel=>commit(sel,true));
        if(c0)commit(c0.sel,false);else f.main('답을 고르세요',false,null);};
      open();};
    // 마침 저장(마친 날짜로) → 마친 표시 공유 → 다음 개념. 실패하면 이 화면에서 다시 저장하기.
    const finishUnit=f=>{if(busy)return;busy=true;let ok=false;
      try{if(!rollSit()){failNote(f,SAVE2,()=>finishUnit(f));return;}
        let d=(load().units[id]||{}).done;
        if(!d){const t=today(),r=load();r.units[id]={...(r.units[id]||{}),done:t};if(!saveSit(r)){failNote(f,SAVE2,()=>finishUnit(f));return;}d=t;}
        if(!mark(['r:h:'+d+':rv.'+id+'.d'])){failNote(f,SAVE2,()=>finishUnit(f));return;}
        ok=true;}finally{busy=false;}
      if(ok){wake=null;next();}};
    // 다른 기기에서 첫 판단을 이미 했으면(표시만 있고 이 기기 답이 없음) 첫 판단을 다시 받지 않는다 — 오늘 도움 표시를 남긴 뒤 설명부터
    const s=cur();
    if(!s.a&&s.aDay){const f=frame(u,'first',n,of);wake=null;f.add('<div class="rv-note info">이 문제는 다른 기기에서 먼저 답했어요. 짚어 보고 다른 예로 확인해요.</div>');
      const open=()=>{if(busy)return;busy=true;let ok=false;try{ok=rollSit()&&ensureHelp('explain');if(ok){item().skipA=true;item().od=s.aDay;}}finally{busy=false;}
        if(!ok)return failNote(f,SAVE2,open);
        clearFail(f);f.add(explainHtml(u));f.main('다른 예로 확인하기',true,nextScreen);wake=()=>ensureHelp('explain');};
      open();return;}
    if(s.a&&s.c)return nextScreen();
    firstScreen();
  }
  function leave(){wake=null;try{closeSit('exit');}catch(_){}const c=ctx;ctx=null;if(c&&c.home)return c.home();if(typeof goHome==='function')goHome();}
  // exam_support.result가 부른다: 오늘 할 보완이 있으면 보완 화면을 띄우고 true. o = {data,state,date,save(state)→bool,back()}
  function offer(o){
    if(!o||!o.data||!o.state)return false;
    try{const rec=load();if(rec.sit&&!sit)closeSit('recovered');}catch(_){}
    repair(o);
    const ids=due(o.data,o.state,o.date||today());if(!ids.length)return false;
    ctx={...o};wakeInit();const of=ids.length;let i=0;
    const go=()=>{if(i>=ids.length){wake=null;closeSit('done');const b=ctx&&ctx.back;ctx=null;if(b)b();return;}const id=ids[i++];runUnit(id,i,of,go);};
    go();return true;}
  return Object.freeze({offer,due,marks,UNITS,KEY,LOG_KEY,logOf,tok,_closeSit:closeSit});
})();
if(typeof module!=='undefined')module.exports=PA_SCIENCE_REVIEW;
