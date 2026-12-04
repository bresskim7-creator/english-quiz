/* Subject-isolated, five-question launch sessions. All progress stays in existing quiz log flow. */
const PA_EXAM_SUPPORT = (() => {
  'use strict';
  // 2026-11 기말: 과학 기록은 중간(pa_science_2026_midterm_v2)과 나눠 새 키에 쌓는다. 중간 기록은 그대로 둔다.
  const KEYS={science:'pa_science_2026_final_v1',english:'pa_english_2026_midterm_v1'};
  const IDS=['sci_fin_b1','sci_fin_b2','sci_fin_b3'];  // 기말 과학 묶음(b2 = 개념 6~10 전기, b3 = 개념 11~14 별과 우주. 배정 설정은 마지막 묶음의 final_plan)
  let loading=false, active=null, pending=null, timer=null, finishIssue='';
  let moreReq=null,choice=null;   // v216 B2b-2b r3: moreReq = '더 풀기'로 정한 계획(다음 session이 씀) · choice = 고르기 화면(오늘 완료 뒤 홈 카드)
  const tick=()=>typeof performance!=='undefined'?performance.now():Date.now();
  function elapsed(){return timer?Math.round((timer.ms+(timer.start==null?0:tick()-timer.start))/1000):0;}
  document.addEventListener?.('visibilitychange',()=>{if(!timer)return;if(document.hidden&&timer.start!=null){timer.ms+=tick()-timer.start;timer.start=null;}else if(!document.hidden&&timer.start==null)timer.start=tick();});
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const emphasize=s=>esc(s).replace(/(해당하지 않는|적절하지 않은|올바르지 않은|옳지 않은|바르지 않은|알맞지 않은|거리가 먼|아닌 것|틀린 것|틀린|아닌|않는|없는|못한)/g,'<span class="exam-negative" style="color:#E53935;font-weight:700;text-decoration:underline">$1</span>');
  const day=(d=new Date())=>PA_PROGRESS.day(d);
  const later=n=>{const d=new Date();d.setDate(d.getDate()+n);return day(d);};
  const laterFrom=(s,n)=>new Date(Date.parse(s+'T00:00:00Z')+n*86400000).toISOString().slice(0,10);   // v216: 추가 회차는 시작한 날부터 센다
  function read(subject){
    const raw=PA_STORAGE.getItem(KEYS[subject]);
    if(!raw)return {};
    const s=JSON.parse(raw);
    if(!s||typeof s!=='object'||Array.isArray(s))throw Error('학습 기록을 읽지 못했어요. 기록을 보존한 채 확인이 필요해요.');
    return s;
  }
  function isReplay(){return !!active?.replay;}
  function showPracticeIssue(){
    const n=document.getElementById('exam-replay-notice');
    if(n&&practiceIssue){n.hidden=false;n.textContent=practiceIssue;}
  }
  function write(s){return isReplay()?true:safeSetItem(KEYS[active.subject],JSON.stringify(s));}
  const REPLAY_SUBJECTS=['english','science'];
  // ── 연습(재연습) 기록 ──────────────────────────────────────────────
  // 3단계로 나눈다: ①문항별 진행중 저장 ②종료·완주 확정(불변 payload) ③재전송·ACK.
  // 재연습 구간에서 저장소에 쓰는 것은 PRACTICE_KEY 하나뿐이다(격리 계약).
  // 서버 전송은 하지 않는다 — GAS v21은 미등록 sheet 봉투를 일반 '로그'로 낙하시킨다.
  const PRACTICE_KEY='pa_practice_logs_v1',PRACTICE_CAP=60;
  let practiceIssue='';
  function practiceNotice(){return practiceIssue;}
  // 손상된 JSON을 []로 바꾸지 않는다. 그러면 다음 저장이 원문을 덮어 기존 기록이 사라진다.
  function practiceRead(){
    let raw=null;
    try{raw=PA_STORAGE.getItem(PRACTICE_KEY);}catch(_){return {ok:false,reason:'storage',list:null};}
    if(raw==null||raw==='')return {ok:true,list:[]};
    try{const v=JSON.parse(raw);if(Array.isArray(v))return {ok:true,list:v};}catch(_){}
    return {ok:false,reason:'corrupt',list:null};
  }
  function practiceLogs(){const r=practiceRead();return r.ok?r.list:[];}
  // 확인된(전송 완료) 기록만 정리 대상이다. 미전송은 cap을 넘겨도 버리지 않는다.
  function pruneForCap(list){
    if(list.length<=PRACTICE_CAP)return list;
    let drop=list.length-PRACTICE_CAP;const out=[];
    for(const r of list){
      if(drop>0&&r&&r.status==='final'&&r.sent===true){drop--;continue;}
      out.push(r);
    }
    return out;
  }
  function practiceRound(originEventId){
    return practiceLogs().filter(r=>r&&r.kind!=='supplement'&&r.origin_event_id===originEventId).length+1;   // r4: 복습 보완 상세는 재연습 회차가 아니다
  }
  function buildPracticeRecord(stage,completed){
    const pr=active.practice,c=summaryCounts();
    return {v:1,status:stage,practice_id:pr.practice_id,event_id:pr.event_id,
      origin_event_id:pr.origin_event_id,origin_session_id:pr.origin_session_id||null,
      continues_from:pr.continues_from||null,
      subject:active.subject,plan_date:active.state?.__plan?.date||day(),
      started_at:pr.started_at,updated_at:new Date().toISOString(),
      finished_at:stage==='final'?new Date().toISOString():null,
      round:pr.round,completed:stage==='final'?!!completed:false,
      total:c.total,answered:sessionAnswers.length,correct:c.correct,wrong:c.wrong,unknown:c.unknown,
      unanswered:c.unanswered,independent:c.independent,assisted:c.assisted,precheck:c.precheck,
      // 문항별 오답 복습을 위해 '무엇을 골랐는지'를 남긴다. 연습기록 시트 전용이며
      // 일반 로그의 detail() 은 그대로 빈 문자열이다(분류 미생성 계약 유지).
      items:sessionAnswers.map(a=>({id:a.id,correct:!!a.correct,status:a.answer_status,
        assisted:!!a.practice_assisted,time_sec:a.time_sec||0,
        ...(a.selected_indices?{selected:a.selected_indices.slice()}:{}),
        ...(Array.isArray(a.display_order)?{display_order:a.display_order.slice()}:{}),
        ...(typeof a.writing_normalized==='string'?{typed:a.writing_normalized}:{})})),
      sent:false,sent_at:null};
  }
  function upsertPractice(rec){
    const r=practiceRead();
    if(!r.ok){practiceIssue=r.reason==='corrupt'
      ?'연습 기록 파일이 손상돼 새 기록을 저장하지 않았어요. 기존 기록은 그대로 두었어요.'
      :'연습 기록을 읽지 못했어요.';return false;}
    const prev=r.list.find(x=>x&&x.practice_id===rec.practice_id);
    // 확정 payload 는 불변이다. 결과 화면 재렌더·재저장 버튼이 같은 봉투를 그대로 쓰게 해서
    // ACK 유실 뒤 재전송이 서버 dedup(event_id)에 정확히 걸리도록 한다.
    // 확정 payload 는 불변이다. 이미 확정(그리고 어쩌면 전송)된 event 는 절대 되돌리지 않는다.
    if(prev&&prev.status==='final'){practiceIssue='';return true;}
    if(prev&&prev.sent===true)rec.sent=prev.sent,rec.sent_at=prev.sent_at;
    const all=r.list.filter(x=>x&&x.practice_id!==rec.practice_id);all.push(rec);
    let ok=false;
    try{ok=safeSetItem(PRACTICE_KEY,JSON.stringify(pruneForCap(all)));}catch(_){ok=false;}
    practiceIssue=ok?'':'연습 기록을 저장하지 못했어요. 저장 공간을 확인해 주세요.';
    return ok;
  }
  // 새로고침·앱 종료로 남은 in_progress 는 영원히 로컬에만 두지 않는다.
  // 다만 '다른 탭에서 진행 중'을 시간으로 추정하지 않는다 — 한 문항에 오래 머무는 아이도 있다.
  // 대신 진행 중인 탭이 주기적으로 갱신하는 리스(lease)를 본다.
  const PRACTICE_LEASE_MS=20000,PRACTICE_LEASE_GRACE=3;          // 20초 갱신 · 3회 놓치면 만료
  const TAB_ID=(crypto?.randomUUID?crypto.randomUUID():String(Date.now())+Math.random().toString(16).slice(2));
  let leaseTimer=null;
  function touchLease(){
    if(!isReplay()||!active?.practice)return;
    const r=practiceRead();if(!r.ok)return;
    const i=r.list.findIndex(x=>x&&x.practice_id===active.practice.practice_id);
    if(i<0)return;
    if(r.list[i].status==='final')return;   // 확정된 event 는 수정하지 않는다(분기는 savePracticeProgress 가 한다)
    r.list[i]={...r.list[i],lease_owner:TAB_ID,lease_at:new Date().toISOString()};
    try{safeSetItem(PRACTICE_KEY,JSON.stringify(pruneForCap(r.list)));}catch(_){}
  }
  function startLease(){stopLease();touchLease();leaseTimer=setInterval(touchLease,PRACTICE_LEASE_MS);}
  function stopLease(){if(leaseTimer){clearInterval(leaseTimer);leaseTimer=null;}}
  function leaseAlive(x){
    const t=Date.parse(x&&(x.lease_at||x.updated_at||x.started_at)||'')||0;
    return (Date.now()-t)<PRACTICE_LEASE_MS*PRACTICE_LEASE_GRACE;
  }
  function recoverPractice(){
    const r=practiceRead();
    if(!r.ok)return false;
    let changed=false;
    const out=r.list.map(x=>{
      if(!x||x.status!=='in_progress')return x;
      if(active?.practice?.practice_id===x.practice_id)return x;   // 이 탭에서 진행 중
      if(leaseAlive(x))return x;                                   // 리스가 살아 있다 = 다른 탭이 갱신 중
      changed=true;
      return {...x,status:'final',completed:false,recovered:true,
        finished_at:x.finished_at||x.updated_at||new Date().toISOString()};
    });
    if(!changed)return true;
    try{return safeSetItem(PRACTICE_KEY,JSON.stringify(pruneForCap(out)));}catch(_){return false;}
  }
  // ── ③ 재전송 · 전용 ACK ────────────────────────────────────────────
  // 저장된 버전 문자열을 믿지 않는다. 보낼 때마다 '현재 endpoint'에 practice 지원을 직접 묻는다.
  // 확인 실패·구형 응답·endpoint 변경은 전부 '큐 보존 · POST 금지'다.
  let practiceSending=false;
  function practiceJsonp(url,action,timeoutMs=8000){
    return new Promise(resolve=>{
      let done=false;const cb='__pa_cap_'+Math.random().toString(36).slice(2);
      const s=document.createElement('script');
      const finish=v=>{if(done)return;done=true;clearTimeout(t);delete window[cb];s.remove();resolve(v);};
      const t=setTimeout(()=>finish(null),timeoutMs);
      window[cb]=v=>finish(v);
      s.onerror=()=>finish(null);
      s.src=url+(url.includes('?')?'&':'?')+'action='+encodeURIComponent(action)+'&callback='+cb+'&_='+Date.now();
      document.head.appendChild(s);
    });
  }
  async function practiceCapability(url){
    const v=await practiceJsonp(url,'capabilities');
    return !!(v&&v.status==='ok'&&Array.isArray(v.capabilities)&&v.capabilities.indexOf('practice')>=0);
  }
  function practicePayload(rec){
    return {sheet:'practice',status:'final',event_id:rec.event_id,practice_id:rec.practice_id,
      origin_event_id:rec.origin_event_id,origin_session_id:rec.origin_session_id,
      continues_from:rec.continues_from?rec.continues_from.event_id:'',
      subject:rec.subject,plan_date:rec.plan_date,round:rec.round,completed:!!rec.completed,
      total:rec.total,answered:rec.answered,correct:rec.correct,wrong:rec.wrong,unknown:rec.unknown,
      unanswered:rec.unanswered,independent:rec.independent,assisted:rec.assisted,precheck:rec.precheck,
      started_at:rec.started_at,finished_at:rec.finished_at,
      details:typeof rec.details_raw==='string'?rec.details_raw:(rec.items||[]).map(i=>`${i.id}${i.correct?'✓':'✗'}[${i.status}${i.assisted?';도움':''}`
        +`${i.selected?';선택='+i.selected.map(n=>n+1).join('+'):''}`
        +`${Array.isArray(i.display_order)?';보인순서='+i.display_order.map(n=>n+1).join('-'):''}`
        +`${typeof i.typed==='string'?';쓴답='+encodeURIComponent(i.typed):''}`
        +`${i.time_sec?';'+i.time_sec+'s':''}]`).join(', ')};
  }
  // v222 r4: 복습의 보완 상세(채점 없음 — 영어 재확인 고쳐 쓰기 줄 · 과학 보완에서 첫 답 없는 앉은 자리)를 같은 연습기록 경로로 보낸다.
  //  일반 '로그'(과목 요약 · 주간 집계)에는 넣지 않는다. 확정(final) 봉투 · 고정 사건ID(같은 봉투 재전송 = 서버 dedup) · 한 번 저장하면 바꾸지 않는다.
  //  보내기 · ACK · 재전송은 sendPractice 그대로. 둘러보기는 저장소가 탭 메모리이고 sendPractice가 보내지 않는다. 반환 = 저장(또는 이미 있음) 여부.
  //  r5: 시작 · 종료 시각은 부르는 쪽이 준 실제 시각(문자열)을 그대로 — 빈칸('')이면 빈칸으로 둔다(지난 시각을 만들어 내지 않음). 주지 않았을 때만 지금.
  //  r6: 보완 행의 시작 · 종료 시각은 같은 순간을 한국 시간(+09:00) ISO 문자열로 보낸다 — 서버 주간 첨부(normDate)가 문자열 앞 10자를 날짜로 읽으므로
  //  KST 0~9시 연습이 전날(UTC 날짜)로 읽혀 범위 밖으로 빠지지 않게. 빈칸('') · 읽을 수 없는 값은 그대로(만들어 내지 않음).
  function kstIso(v){if(typeof v!=='string'||!v)return v;const ms=Date.parse(v);if(!Number.isFinite(ms))return v;return new Date(ms+32400000).toISOString().slice(0,23)+'+09:00';}
  function queueSupplement(x){
    if(!x||typeof x.event_id!=='string'||!x.event_id||typeof x.practice_id!=='string'||!x.practice_id)return false;
    const r=practiceRead();if(!r.ok)return false;
    if(r.list.some(y=>y&&y.practice_id===x.practice_id))return true;
    const now=new Date().toISOString(),n=v=>Math.max(0,Number(v)||0);
    const rec={v:1,status:'final',kind:'supplement',practice_id:x.practice_id,event_id:x.event_id,origin_event_id:x.origin_event_id||'',origin_session_id:x.origin_session_id||null,
      continues_from:null,subject:x.subject,plan_date:x.plan_date,started_at:kstIso(typeof x.started_at==='string'?x.started_at:now),updated_at:now,finished_at:kstIso(typeof x.finished_at==='string'?x.finished_at:now),round:'',completed:x.completed!==false,
      total:n(x.total),answered:n(x.answered),correct:n(x.correct),wrong:n(x.wrong),unknown:0,unanswered:n(x.unanswered),independent:0,assisted:n(x.assisted),precheck:0,
      details_raw:String(x.details||''),items:[],sent:false,sent_at:null};
    let ok=false;try{ok=safeSetItem(PRACTICE_KEY,JSON.stringify(pruneForCap(r.list.concat([rec]))));}catch(_){ok=false;}
    return ok;
  }
  function markPracticeFlag(practiceId,patch){
    const r=practiceRead();if(!r.ok)return false;
    const i=r.list.findIndex(x=>x&&x.practice_id===practiceId);if(i<0)return false;
    r.list[i]={...r.list[i],...patch};
    try{return safeSetItem(PRACTICE_KEY,JSON.stringify(pruneForCap(r.list)));}catch(_){return false;}
  }
  function markPracticeSent(practiceId,at,eventId){
    const r=practiceRead();if(!r.ok)return false;
    const i=r.list.findIndex(x=>x&&x.practice_id===practiceId);if(i<0)return false;
    // 보내는 동안 기록이 바뀌었으면(분기·재확정) 그 ACK 로 새 내용을 전송 완료로 치지 않는다.
    if(r.list[i].status!=='final'||r.list[i].event_id!==eventId)return false;
    r.list[i]={...r.list[i],sent:true,sent_at:at};
    try{return safeSetItem(PRACTICE_KEY,JSON.stringify(pruneForCap(r.list)));}catch(_){return false;}
  }
  async function sendPractice(){
    if(practiceSending)return {sent:0,reason:'in-flight'};
    if(PA_RUNTIME.preview)return {sent:0,reason:'preview'};
    const r=practiceRead();
    if(!r.ok)return {sent:0,reason:'corrupt'};
    const queue=r.list.filter(x=>x&&x.status==='final'&&x.sent!==true&&x.conflict!==true);
    if(!queue.length)return {sent:0,reason:'empty'};
    const url=PA_RUNTIME.endpoint();
    if(!url)return {sent:0,reason:'no-endpoint'};
    practiceSending=true;
    try{
      if(!await practiceCapability(url))return {sent:0,reason:'no-capability'};   // 큐 보존 · POST 0
      if(PA_RUNTIME.endpoint()!==url)return {sent:0,reason:'endpoint-changed'};   // 확인 중 바뀌면 중단
      let sent=0;
      for(const rec of queue){
        if(PA_RUNTIME.endpoint()!==url)break;
        try{
          const res=await PA_RUNTIME.fetch(url,{method:'POST',body:JSON.stringify(practicePayload(rec))});
          if(!res.ok)continue;
          let body=null;try{body=JSON.parse(await res.text());}catch(_){}
          // 전용 ACK — event_id 가 정확히 일치할 때만 전송 완료로 본다.
          if(!body||body.status!=='ok'||body.event_id!==rec.event_id)continue;
          if(body.conflict===true){   // 같은 event_id 에 다른 내용이 이미 있다 — 덮지 않고 남긴다
            markPracticeFlag(rec.practice_id,{conflict:true,conflict_reason:body.reason_code||'payload_conflict'});
            practiceIssue='연습 기록 하나가 서버 기록과 달라 보내지 않았어요. 어른에게 알려 주세요.';
            continue;
          }
          if(markPracticeSent(rec.practice_id,new Date().toISOString(),rec.event_id))sent++;
        }catch(_){}
      }
      return {sent};
    }finally{practiceSending=false;}
  }
  // ① 문항별 — 답이 수락될 때마다 즉시 durable 저장. 실패를 성공으로 처리하지 않는다.
  function savePracticeProgress(){
    if(!isReplay()||!active?.practice)return true;
    const r=practiceRead();
    if(!r.ok){practiceIssue='연습 기록 파일이 손상돼 새 기록을 저장하지 않았어요. 기존 기록은 그대로 두었어요.';return false;}
    const prev=r.list.find(x=>x&&x.practice_id===active.practice.practice_id);
    if(prev&&prev.status==='final'){
      // 다른 탭이 이 세션을 중단 확정하고 이미 보냈을 수 있다. 되살리면 sent 를 물려받아
      // 이후 답이 영영 전송되지 않는다. 그래서 되살리지 않고 '새 event 로 분기'한다.
      const nid=(crypto?.randomUUID?crypto.randomUUID():String(Date.now())+Math.random().toString(16).slice(2));
      active.practice={...active.practice,practice_id:nid,
        event_id:active.practice.origin_event_id+':practice:'+nid,
        continues_from:{practice_id:prev.practice_id,event_id:prev.event_id},
        round:practiceRound(active.practice.origin_event_id)};
    }
    return upsertPractice(buildPracticeRecord('in_progress',false));
  }
  // ② 확정 — 완주(true) / 중도 종료(false)
  function savePractice(completed){
    if(!isReplay()||!active?.practice)return false;
    stopLease();
    const ok=upsertPractice(buildPracticeRecord('final',completed));
    // 확정되면 바로 전송을 예약한다. 다음 pageshow/online 까지 기다리지 않는다.
    // 실패하면 기존 bounded retry 사다리에 얹는다.
    try{
      if(ok){if(typeof scheduleRecordSync==='function')scheduleRecordSync(0);}
      else if(typeof retryRecordSync==='function')retryRecordSync();
    }catch(_){}
    return ok;
  }
  // 오늘 실제로 완료한 묶음만 재연습 대상이다. 저장된 __plan.tasks 의 문항 ID를 그대로 쓰며
  // 과학도 makePlan()을 다시 부르지 않는다(새 문제가 뽑히면 '같은 문제'가 아니게 된다).
  function replaySourceState(subject){
    if(PA_RUNTIME.preview)return null;
    try{
      const state=read(subject),p=state.__plan;
      if(subject==='science'&&p&&(p.extra||state.__rounds))return sciReplayState(state);   // v216 D8: 오늘 답한 모든 회차(1개 이상) — 추가 회차가 없던 날은 아래 v215 그대로
      if(!p?.completed||!supportPlanIsToday(p,day())||!Array.isArray(p.tasks)||p.tasks.length!==5)return null;
      const ids=p.tasks.map(t=>t.id);
      if(new Set(ids).size!==5)return null;
      if(!p.tasks.every(t=>t.support&&Array.isArray(p.answers)&&p.answers.some(a=>a.id===t.id)))return null;
      if(subject==='english'){const d=window.PA_ENGLISH_EXAM;if(!d||!ids.every(id=>d.exam_prep.some(q=>q.id===id)))return null;}
      return state;
    }catch(_){return null;}
  }
  function refreshReplayButton(){
    for(const s of REPLAY_SUBJECTS){const b=document.getElementById(s+'-replay');if(b)b.hidden=!replaySourceState(s);}
  }
  function clearReplay(){
    if(!isReplay())return;
    stopLease();
    active=null;pending=null;timer=null;finishIssue='';
    const n=document.getElementById('exam-replay-notice');if(n)n.hidden=true;
  }
  // 다시 풀기에서만 선택지 ①~⑤의 보이는 순서를 매 회 새로 섞는다(2026-09-24).
  // 문제 순서·sentence(〈보기〉)·그림·서술형은 그대로이고, 첫 풀이는 섞지 않는다(preserve_option_order).
  // 기록은 원래 번호(selected_indices)와 보인 순서(display_order: 원래 인덱스 배열)로 남긴다.
  // 시험에서는 window.PA_REPLAY_RANDOM 에 고정 시드 난수를 넣어 결정적으로 검증한다.
  function replayRandom(){const f=window.PA_REPLAY_RANDOM;const r=typeof f==='function'?Number(f()):Math.random();return Number.isFinite(r)?r:Math.random();}
  function shuffleOrder(n,rand=replayRandom){
    const base=Array.from({length:n},(_,i)=>i);
    for(let t=0;t<10;t++){
      const a=base.slice();
      for(let i=n-1;i>0;i--){const j=Math.min(i,Math.max(0,Math.floor(rand()*(i+1))));[a[i],a[j]]=[a[j],a[i]];}
      if(n<2||a.some((v,i)=>v!==i))return a;   // 원래 순서와 똑같이 나오면 다시 섞는다
    }
    return base.slice(1).concat(base.slice(0,1));   // 주입한 난수가 계속 원래 순서만 낼 때의 안전장치
  }
  // 첫 풀이 보기 순서(2026-09-25, Codex v4 검수 F2): 자료의 options·correct·sentence 는 원래 순서 그대로 둔다(옛 코드가 읽는 계약).
  // 이 코드만 first_display_order(보일 순서 = 원래 번호 배열)와 display_sentence(보일 제시어)로 보여 주고, 기록은 다시 풀기와 같이
  // 원래 번호(selected_indices)와 보인 순서(display_order)로 남긴다(제시어가 바뀌어 보였으면 display_sentence 도) → 옛 코드·새 코드·옛 자료·새 자료
  // 어느 조합에서도 저장 번호의 뜻이 같고, 결과 카드는 그 답을 낸 화면을 다시 세운다(asAnswered).
  function validOrder(q,o){return Array.isArray(o)&&Array.isArray(q.options)&&o.length===q.options.length&&o.map(Number).sort((m,n)=>m-n).every((v,i)=>v===i);}
  function presentSentence(q){return typeof q.display_sentence==='string'?{...q,sentence:q.display_sentence}:q;}
  function presentFirst(q){
    const o=q.first_display_order,c=Number(q.correct);
    if(q.answer_mode==='writing'||q.answer_mode==='multiple'||Array.isArray(q.correct)||!Number.isInteger(c)||!validOrder(q,o))return q;
    const order=o.map(Number);
    return {...presentSentence(q),options:order.map(i=>q.options[i]),correct:order.indexOf(c),_display_order:order,
      _original:{sentence:q.sentence,options:q.options.slice(),correct:q.correct}};
  }
  // 결과 카드는 답을 낸 그때의 보기로 그린다(정오답은 다시 채점하지 않는다). 저장 번호(selected_indices)는 늘 자료의 원래 보기 순서
  // 기준이므로 '원래 보기 + 답에 남은 보인 순서(display_order)'로 그 화면을 다시 세운다(2026-09-25 v6). 그래서 지금 읽은 자료가
  // 답할 때와 달라도(업데이트 중 옛 자료·새 자료가 번갈아 로드) 카드의 낱말이 누른 낱말과 같다. 보인 순서가 없는 답은 원래 순서로
  // 받은 답(업데이트 전 코드, 보이기 필드 없는 자료)이다. 제시어는 답에 남은 display_sentence 가 있으면 그것으로 그린다.
  function asAnswered(q,a){
    if(!q||!a||!Array.isArray(q.options))return q;
    const cur=Array.isArray(q._display_order)?q._display_order:null,d=Array.isArray(a.display_order)?a.display_order.map(Number):null;
    const said=typeof a.display_sentence==='string'?{sentence:a.display_sentence}:{};
    if(cur&&d&&cur.length===d.length&&cur.every((v,i)=>v===d[i]))return {...q,...said};   // 이 화면과 같은 순서로 받은 답
    const {_display_order,_original,...rest}=q;
    let base=rest;   // 원래 순서의 제시어·보기·정답
    if(_original)base={...rest,sentence:_original.sentence,options:_original.options,correct:_original.correct};
    else if(cur&&validOrder(q,cur)){const options=[];cur.forEach((i,k)=>{options[i]=q.options[k];});const back=k=>cur[k];
      base={...rest,options,correct:Array.isArray(q.correct)?q.correct.map(back).sort((x,y)=>x-y):back(q.correct)};}
    if(!d||!validOrder(base,d))return base;
    const at=i=>d.indexOf(i);
    return {...base,...said,options:d.map(i=>base.options[i]),correct:Array.isArray(base.correct)?base.correct.map(at).sort((x,y)=>x-y):at(base.correct),_display_order:d};
  }
  // 보기가 지문 속 위치 표지뿐인 문항(ⓐ~ⓩ, (A)~(Z))은 섞지 않는다(2026-09-24c, JH 승인 — 명세 §3-6 보완).
  // 답이 번호가 아니라 표지로 정해지므로 섞어도 자리 기억을 막지 못하고, 시험의 'ⓒ=③' 짝만 흐트러진다.
  // 섞지 않은 문항은 첫 풀이처럼 display_order·;보인순서= 가 남지 않고, 난수도 쓰지 않는다.
  // c2: 밑줄 표지 ㉠~㉭(U+3260~326D)도 같은 이유로 섞지 않는다 — 다시 풀어도 ①=㉠ … ⑤=㉤ 짝과 정답 번호가 첫 풀이와 같다.
  const MARKER_OPTION=/^\s*(?:[ⓐ-ⓩ]|[㉠-㉭]|\([A-Z]\))\s*$/;
  function markerOnly(q){return q.options.every(o=>MARKER_OPTION.test(String(o)));}
  function shuffleForReplay(q){
    if(q.answer_mode==='writing'||!Array.isArray(q.options)||q.options.length<2)return q;
    if(markerOnly(q))return q;
    const order=shuffleOrder(q.options.length),at=i=>order.indexOf(i);
    return {...q,options:order.map(i=>q.options[i]),
      correct:Array.isArray(q.correct)?q.correct.map(at).sort((a,b)=>a-b):at(q.correct),_display_order:order};
  }
  async function replay(subject='english'){
    if(loading||isReplay())return;
    const state0=replaySourceState(subject),status=document.getElementById(subject+'-support-status');
    if(!state0){refreshReplayButton();if(status)status.textContent='이 기기에 오늘 푼 문제가 없어 다시 연습할 수 없어요.';return;}
    choice=null;loading=true;const home=document.getElementById('home-page');home.inert=true;
    recoverPractice();
    if(status)status.textContent='자료를 준비하고 있어요…';
    try{
      const data=await loadSubjectData(subject);
      const state=JSON.parse(JSON.stringify(state0)),p=state.__plan;
      if(!data||!p.tasks.every(t=>data.exam_prep.some(q=>q.id===t.id)))throw Error('replay-question-missing');
      p.answers=[];p.answered=[];p.completed=false;p.finalized=false;p.logged=false;
      for(const k of ['completed_day','completed_at','completion_event_id'])delete p[k];
      p.tasks.forEach(t=>{delete t.draft;delete t.selected;for(const k of ['ready','answered','hint','countWarning'])delete t.support[k];});
      const originEvent=(state0.__plan?.completion_event_id)||`${PA_CURRICULUM}:${subject}:${state0.__plan?.id}`;
      // 재연습ID는 시작 시 한 번 만들어 저장하고 재전송에 그대로 재사용한다(회차는 표시값).
      const practiceId=(crypto?.randomUUID?crypto.randomUUID():String(Date.now())+Math.random().toString(16).slice(2));
      // 원본 세션의 id·답·총계를 시작 시점에 스냅샷해 둔다. 저장된 __plan 을 나중에 다시 읽으면
      // 다른 탭·다음 날 학습으로 plan 이 교체됐을 때 '처음 풀 때'에 엉뚱한 세션이 보인다.
      const practice={practice_id:practiceId,origin_event_id:originEvent,
        origin_session_id:state0.__plan?.id||null,
        origin:{id:state0.__plan?.id||null,total:(state0.__plan?.tasks||[]).length,
          answers:JSON.parse(JSON.stringify(state0.__plan?.answers||[]))},
        event_id:originEvent+':practice:'+practiceId,started_at:new Date().toISOString(),round:practiceRound(originEvent)};
      active={subject,data,state,replay:true,practice};pending=null;timer=null;finishIssue='';
      QUIZ_DATA=data;currentSubject=subject;currentLesson=data.lesson;currentMode='exam_prep';
      retryMode=false;originalSession=[];originalSessionAnswers=[];sessionAnswers=[];currentQuestionIndex=0;
      currentSession=p.tasks.map(t=>shuffleForReplay(presentSentence({...data.exam_prep.find(q=>q.id===t.id),_support:{...t.support,ready:false,answered:false}})));
      sessionStartTime=Date.now();currentSessionMeta={type:subject+'_replay',lesson:currentLesson,mode:currentMode,size:currentSession.length};
      const n=document.getElementById('exam-replay-notice');if(n)n.hidden=false;
      document.getElementById('btn-support-details').hidden=true;
      const exit=document.querySelector('.btn-quit');exit.textContent='연습 그만하기';exit.style.display='';
      document.querySelector('.header-title').textContent=subject==='english'?'같은 영어 문제 연습':'같은 과학 문제 연습';
      startLease();
      showPage('quiz-page');showQuestion();window.scrollTo?.(0,0);
    }catch(err){
      console.error('[exam-replay]',err);
      if(status)status.textContent='다시 연습을 시작하지 못했어요. 잠시 뒤 다시 눌러 주세요.';
      active=null;pending=null;
    }finally{loading=false;const h=document.getElementById('home-page');if(h)h.inert=false;refreshReplayButton();}
  }

  function rules(q){return [...new Set([q.linked_concept[0],...(q.rule_tags||[])])];}
  function englishPlan(data,state,date){
    const learningDay=PA_PROGRESS.nextDay(state,data.launch_days.length);
    const n=learningDay===null?data.launch_days.length:learningDay-1, spec=data.launch_days[n];
    if(!spec)return null;
    const mixed=spec.mode==='mixed_recall';
    return {date,learningDay:n+1,concepts:mixed?[...new Set(spec.ids.map(id=>data.exam_prep.find(q=>q.id===id).linked_concept[0]))]:[spec.concept],exception:spec.exception,answers:[],answered:[],exposed:[],completed:false,
      tasks:spec.ids.map((id,i)=>{const q=data.exam_prep.find(q=>q.id===id);return {id,support:{subject:'english',concept:q.linked_concept[0],
        stage:q.practice_role,new:!mixed&&i>=2,showCard:!mixed&&i===2,taught:!mixed&&i>=2,previousDay:state[q.linked_concept[0]]?.last_day,...(mixed?{mixed:true}:{})}};})};
  }
  function planFor(data,state,date=day(),opt){
    const old=state.__plan;
    // v216 B2b-2b(사양 v1.15~1.16 §4-2 · README B §25-3 D1): '5문제 더 풀기' = 별도 회차(extra · round · base_day = 오늘). 같은 날 끝나지 않은 추가 회차는 잇는다.
    if(opt&&opt.more){
      if(old&&old.extra&&!old.completed&&old.base_day===date)return old;
      const x=sciFinal(data)?PA_SCIENCE_FINAL.makeExtra(data,state,date,todayIds(state,date)):null;
      if(!x)return null;
      x.subject=data.subject;x.started_at=new Date().toISOString();x.id=data.subject+'-'+x.started_at+devTag();x.extra=true;x.base_day=date;x.round=nextRound(state,date);   // r4: 기기 꼬리표 · 회차 번호(다른 기기의 기본 포함)
      x.tasks.forEach(t=>t.support.subject=data.subject);
      return x;
    }
    // An unfinished block survives midnight/absence. Completion on the new day uses that day's five-slot allowance.
    if(old && (!old.completed || supportPlanIsToday(old,date)))return old; // finalized is presentation state, never the next-day gate.
    const p=data.subject==='english'?englishPlan(data,state,date):PA_SCIENCE_FINAL.isFinal(data)?PA_SCIENCE_FINAL.makePlan(data,state,date):PA_SCIENCE_SUPPORT.makePlan(data,state,date);
    if(p){p.subject=data.subject;p.started_at=new Date().toISOString();p.id=data.subject+'-'+p.started_at;
      p.tasks.forEach(t=>t.support.subject=data.subject);}
    return p;
  }
  function session(data){
    const state=read(data.subject),req=moreReq;moreReq=null;choice=null;
    const plan=req&&req.plan?req.plan:planFor(data,state);
    if(!plan)return [];
    x8Seen(plan);   // v216 X8 (나): 표시의 회차를 이 탭이 다시 열었다 — 표시를 지운다
    const previousPlan=state.__plan;
    if(previousPlan&&previousPlan.id!==plan.id){PA_PROGRESS.beforeAdvance(data.subject,state);keepRound(data,state,previousPlan,day());}   // v216: 오늘 답한 회차는 다시 풀기용으로
    state.__plan=plan;
    active={subject:data.subject,data,state};
    if(!write(state))throw Error('저장할 수 없어 시작하지 않았어요. 저장 공간을 확인한 뒤 다시 눌러 주세요.');
    finishIssue='';
    noteSupportPlanAdvance(data.subject,previousPlan,plan);
    return plan.tasks.map(t=>{
      const q=data.exam_prep.find(q=>q.id===t.id);
      if(!q)throw Error('배정 문항을 찾지 못했어요. 앱 자료를 다시 확인해야 해요.');
      return presentFirst({...q,_support:{...t.support,ready:!!t.support.ready,answered:false}});
    });
  }
  function restore(){
    if(!QUIZ_DATA?.support_mode||!active)return;
    sessionAnswers=active.state.__plan.answers.map(a=>({...a}));currentQuestionIndex=sessionAnswers.length;
    // Duration is time spent answering, excluding pauses and nights.
    sessionStartTime=Date.now()-sessionAnswers.reduce((n,a)=>n+(a.time_sec||0)*1000,0);
    if(currentSessionMeta)currentSessionMeta.type=active.subject+'_support';
  }
  function canSave(){
    if(!active)return true;
    const state=JSON.parse(JSON.stringify(active.state)),input=document.querySelector('#question-container .exam-writing');
    const task=state.__plan.tasks.find(t=>t.id===currentSession?.[currentQuestionIndex]?.id);
    if(!state.__plan.completed&&typeof input?.value==='string'&&task)task.draft=input.value;
    if(!write(state))return false;active.state=state;return true;
  }
  function finalize(){
    if(isReplay())return true;
    if(!active?.state.__plan?.completed)return true;
    if(active.state.__plan.finalized){finishIssue='';return true;}
    const state=JSON.parse(JSON.stringify(active.state));state.__plan.finalized=true;
    if(!write(state)){finishIssue='답은 저장됐어요. 마무리 표시는 다음에 다시 저장할게요.';return false;}
    active.state=state;finishIssue='';return true;
  }
  function finishNotice(){return finishIssue;}
  function leave(){goHome();}
  function showDetails(){if(!isReplay()&&active?.state.__plan?.completed)showPage('result-page');}
  // 과목별 문항 데이터 조립. 최초 학습과 재연습이 같은 묶음을 쓰도록 한 곳에 둔다.
  async function loadSubjectData(subject){
    if(subject==='english')return window.PA_ENGLISH_EXAM;
    const lessons=[];
    for(const id of IDS){const l=await fetchVocabJsonp('lesson_'+id+'.json');if(l.lesson_id!==id)throw Error('자료 버전이 맞지 않아요. 다시 시작해 주세요.');lessons.push(l);}
    return {subject:'science',lesson:'sci_fin_mix',lesson_id:'sci_fin_mix',title:'오늘의 과학',support_mode:true,exam_campaign:'2026-2-final',
      final_plan:lessons[lessons.length-1].final_plan,
      concept_cards:lessons.flatMap(l=>l.concept_cards),review_cards:lessons.flatMap(l=>l.review_cards||[]),
      review_items:lessons.flatMap(l=>l.review_items||[]),exam_prep:lessons.flatMap(l=>l.exam_prep)};
  }
  async function start(subject){
    if(loading)return;
    clearReplay();
    loading=true;
    const home=document.getElementById('home-page');home.inert=true;
    const status=document.getElementById(subject+'-support-status');status.textContent='자료를 준비하고 있어요…';
    try{
      const data=await loadSubjectData(subject);
      recoverSupportLogs();recoverPractice();
      PA_PROGRESS.promote();
      const local=read(subject);
      if(PA_RUNTIME.preview&&local.__plan?.completed)delete local.__plan;
      const sf=sciFinal(data);choice=null;
      // v216 X8 (나)(STEP402 · JH 11/30 — Codex 11/30): X8이 새로 연 탭이 그때 고르던(적던) 문항 — 전날의 끝나지 않은 추가 회차라도 닫지 않고 그 문항부터 한 번 잇는다(kp).
      //  받은 기록을 합친 뒤에도 같은 문항일 때만 · 표시는 여기서 지운다(한 번만 — 제출하지 않고 나간 뒤 다시 누르면 아래 규칙대로 닫고 오늘 기본 5문제). 표시가 없으면 아래는 앞 후보와 같은 길.
      let x8st=null,kp=null;
      if(sf&&!PA_RUNTIME.preview&&x8Keep(local)){x8st=PA_PROGRESS.applyStart(subject,local);kp=x8Keep(x8st)&&x8Drop()?x8st.__plan:null;}
      if(!kp&&!PA_RUNTIME.preview&&PA_PROGRESS.guard(subject,local,day())){
        // v216 D7: 다른 기기가 오늘 마친 날 — 고르기 화면(받은 기록으로 '더 풀기'). r4(Codex 11/30 2차 ③): 전날의 끝나지 않은 추가 회차를 먼저 닫는다(그 답을 보내고 '더 풀기'가 가려지지 않게).
        if(sf){choose(subject,data,closeStale(subject,PA_PROGRESS.applyStart(subject,local),false),true);return;}
        status.textContent='✓ 오늘 학습 완료 (다른 기기)';return;}
      let state=x8st||PA_PROGRESS.applyStart(subject,local);
      if(!kp){
      if(sf)state=closeStale(subject,state,false);   // v216 D2: 전날의 끝나지 않은 추가 회차는 닫고 오늘 기본 5문제
      if(sf&&state.__plan?.extra&&!state.__plan.completed){choose(subject,data,state,false);return;}   // v216 D6: 같은 날 끝나지 않은 추가 회차 — 고르기 화면에서 잇기
      }   // kp면 아래 planFor가 그 끝나지 않은 계획을 그대로 돌려준다(하던 곳에서 이어 하기와 같은 길)
      const p=planFor(data,state);
      if(!p){status.textContent=subject==='english'?`준비된 ${data.launch_days.length}학습일 완료 · 다음 분량 준비 중`:'준비된 학습을 마쳤어요';return;}
      if(p.completed){active={subject,data,state};finalize();if(sf){choose(subject,data,active.state,false);return;}status.textContent='✓ 오늘 학습 완료';return;}   // v216 D6: 오늘 완료 뒤 카드 = 고르기 화면
      QUIZ_DATA=data;currentSubject=subject;currentLesson=data.lesson;currentMode='exam_prep';
      retryMode=false;originalSession=[];originalSessionAnswers=[];loadQuestionHistory();
      document.getElementById('btn-support-details').hidden=true;
      const exit=document.querySelector('.btn-quit');exit.textContent='홈으로 돌아가기';exit.style.display='';
      await startSession();
      document.querySelector('.header-title').textContent=(subject==='english'?'오늘의 영어':'오늘의 과학')+' · '+(((active&&active.state.__plan&&active.state.__plan.tasks)||[]).length||5)+'문제';   // v216 D5
      status.textContent='하던 곳에서 이어 하기';
    }catch(e){status.textContent='학습을 시작하지 못했어요. 저장 공간과 연결을 확인한 뒤 다시 눌러 주세요.';console.error('[exam-start]',e);}
    finally{loading=false;home.inert=false;}
  }
  // v213(b3): 사진 자료(visual_img + visual_credit) — 패널별 출처(Credit 원문)·원출처 링크·CC BY 4.0·고친 내용을 사진과 같은 화면에 글로 보인다
  //   (Codex b3 계획 검토 §4 · 후보 검토 §2). 문제 화면도 답을 고르기 전부터 모두 보인다(첫 풀이·다시 풀기 같음). 문제 화면의 출처 글은 보기 아래에 둔다(사진과 보기가 가깝게).
  //   링크 문구는 '(가) 사진 출처'처럼 쓰임만 밝히고 천체 이름·종류는 말하지 않는다. 링크를 열지 않아도 사진만 보고 풀리게 문항을 만든다.
  //   사진이 필요한 문제는 사진이 실제로 뜰 때까지 보기·'아직 모르겠어요'를 잠근다(renderMultiple의 photoLock — 후보 검토 §1).
  //   사진을 못 불러오면 그림 칸을 숨기지 않고 안내한다. 문제 화면에서는 보기를 숨겨, 사진 없이 고른 답이 오답으로 남지 않게 한다(검토 §6).
  //   다시 불러오기는 <button>이 아니라 링크로 둔다 — 카드 화면은 box.querySelector('button')(첫 버튼)에 '이제 문제로 확인하기'를 건다.
  //   visual_credit이 없는 그림은 지금처럼 index.html의 renderVisualMedia로 그린다(b1·b2·다른 과목 그대로).
  function photoCredit(item){
    const c=item&&item.visual_credit;if(!c)return '';
    const link='color:#2F5496;text-decoration:underline';
    const lines=(c.panels||[]).map(p=>`<div class="pc-line"><a href="${esc(p.url)}" target="_blank" rel="noopener" style="${link}">${esc(p.label)} 사진 출처</a> · ${esc(p.credit)}</div>`).join('');
    const lic=c.license?`<div><a href="${esc(c.license.url)}" target="_blank" rel="noopener" style="${link}">${esc(c.license.name)}</a> · ${esc(c.note||'')}</div>`:'';
    return `<div class="mc-photo-credit" style="font-size:12.5px;line-height:1.5;color:#5a6472;text-align:left;overflow-wrap:anywhere;margin:6px 0 10px">${lines}${lic}</div>`;
  }
  function visualMarkup(item,opt){
    if(!item||!item.visual_img||!item.visual_credit)return renderVisualMedia(item);
    const inQuestion=!!(opt&&opt.question);
    const svg=item.visual_svg?`<div class="mc-visual" style="margin-bottom:12px;text-align:center;overflow-x:auto;max-width:100%;">${item.visual_svg.replace(/<svg /,'<svg style="max-width:100%;height:auto;" ')}</div>`:'';
    return `<figure class="mc-photo" style="margin:0 0 12px"><div class="mc-visual" style="margin-bottom:6px;text-align:center;max-width:100%;"><img src="${esc(item.visual_img)}" alt="${esc(item.visual_alt||'')}" style="max-width:100%;height:auto;border-radius:8px;" onerror="PA_EXAM_SUPPORT.photoMissing(this)"></div>`
      +`<div class="photo-missing" role="alert" hidden style="background:#fff3cd;border:2px solid #ac6600;border-radius:8px;padding:10px;margin:6px 0;font-size:15px;line-height:1.5">사진을 불러오지 못했어요. 인터넷에 연결한 뒤 아래 버튼을 눌러 주세요.<span class="photo-missing-q" hidden> 사진을 보고 푸는 문제라 사진이 보일 때까지 답을 고를 수 없어요.</span><br><a href="#" role="button" class="photo-retry" style="display:inline-block;margin-top:8px;padding:10px 14px;border-radius:8px;background:#1565c0;color:#fff;font-weight:700;text-decoration:none" onclick="PA_EXAM_SUPPORT.photoRetry(this);return false">사진 다시 불러오기</a></div>`
      +(inQuestion?'':photoCredit(item))+`</figure>${svg}`;
  }
  // 문제 화면(#question-container의 첫 그림)이면 보기(#study-options)를 숨긴다. 카드·'헷갈린 핵심 짚어 보기'·'다시 볼 문제'는 안내만.
  //   r3: 제출 여부는 data-submitted로 본다 — 사진을 기다리는 동안에는 제출 전에도 보기가 잠겨(disabled) 있다.
  function photoMissing(img){
    const fig=img&&img.closest&&img.closest('figure.mc-photo');if(!fig)return;
    img.style.display='none';const note=fig.querySelector('.photo-missing');if(note)note.hidden=false;
    const box=fig.closest('#question-container');
    if(!box||fig.closest('.science-repair')||fig.closest('.science-support-card'))return;
    const opts=box.querySelector('#study-options');if(!opts||opts.dataset.submitted)return;   // 이미 제출한 문항은 그대로
    opts.style.display='none';opts.dataset.photoMissing='1';const q=fig.querySelector('.photo-missing-q');if(q)q.hidden=false;
  }
  function photoRetry(btn){
    const fig=btn&&btn.closest('figure.mc-photo'),img=fig&&fig.querySelector('img');if(!img)return;
    img.onload=()=>{img.style.display='';const note=fig.querySelector('.photo-missing');if(note)note.hidden=true;
      const opts=fig.closest('#question-container')?.querySelector('#study-options');if(opts&&opts.dataset.photoMissing){opts.style.display='';delete opts.dataset.photoMissing;}};
    img.src=img.getAttribute('src').split('#')[0]+'#retry'+Date.now();
  }
  // 기말 카드: '이름 | 하는 일 | 위치·특징' 표(table)와 여러 줄 시험 함정(exam_tip 배열)을 함께 보여 준다. 중간 카드(문자열)는 그대로.
  // v209: 기말 설계(DESIGN_v2)대로 쉬운 설명 다음에 '핵심 정의'(definition) 한 줄 — 첫날 K01-Q2 ㄱ이 분자 정의를 그대로 묻는다.
  function cardTable(t){if(!t||!Array.isArray(t.head)||!Array.isArray(t.rows))return '';
    const cell='border:1px solid #d9dee5;padding:6px 7px;vertical-align:top;text-align:left;';
    return `<div style="overflow-x:auto;margin:10px 0"><table style="border-collapse:collapse;width:100%;font-size:14px;line-height:1.45"><thead><tr>${t.head.map(h=>`<th style="${cell}background:#eef3fb;color:#234c80">${esc(h)}</th>`).join('')}</tr></thead><tbody>${t.rows.map(r=>`<tr>${r.map((v,i)=>`<td style="${cell}${i===0?'font-weight:700;':''}">${esc(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;}
  function cardTips(t){return Array.isArray(t)?`<div class="science-tip">기억할 점<ul style="margin:6px 0 0;padding-left:18px">${t.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`:`<p class="science-tip">기억할 점 · ${esc(t)}</p>`;}
  function cardMarkup(c){return `<section class="science-support-card"><h2>${esc(c.term)}</h2>${visualMarkup(c)}<p class="exam-card-lines">${esc(c.easy_explanation)}</p>${c.definition?`<p class="exam-card-def" style="margin:8px 0 0;font-size:15px;line-height:1.55"><b>핵심 정의</b> · ${esc(c.definition)}</p>`:''}${cardTable(c.table)}${cardTips(c.exam_tip)}<small>교과서 ${c.source_refs[0].printed_pages.join('·')}쪽</small></section>`;}
  function expose(state,q,key){
    key=key||dkey();   // v216: 추가 회차는 시작한 날의 노출(JH v1.16)
    state.__exposures=state.__exposures||{};const list=state.__exposures[key]||[];
    state.__exposures={[key]:[...new Set([...list,...rules(q)])]};
  }
  function before(q){
    if(!q._support)return false;
    const s=q._support;s.answered=false;
    if(!s.showCard||s.ready)return false;
    const c=QUIZ_DATA.concept_cards.find(c=>c.id===s.concept);
    const state=JSON.parse(JSON.stringify(active.state));expose(state,q);
    state.__exposures[dkey()]=[...new Set([...state.__exposures[dkey()],...(c.rules||[])])];
    if(!write(state))return true;
    active.state=state;
    const box=document.getElementById('question-container');box.style.display='block';
    document.getElementById('instruction-text').textContent='먼저 한 가지를 이해해 보자';
    document.getElementById('btn-hint').style.display='none';
    box.innerHTML=cardMarkup(c)+'<button class="science-continue">이제 문제로 확인하기 →</button>';
    {const pg0=box.closest('.page');if(pg0)pg0.scrollTop=0;}   // r2(JH 결정 11/24): 카드는 맨 위부터(앞 문항 해설 위치에 머물지 않게)
    box.querySelector('button').onclick=()=>{
      const st=JSON.parse(JSON.stringify(active.state));st.__plan.tasks.find(t=>t.id===q.id).support.ready=true;
      if(!write(st))return;active.state=st;s.ready=true;showQuestion();
    };
    return true;
  }
  function markHelp(q,kind){
    const st=JSON.parse(JSON.stringify(active.state));const t=st.__plan.tasks.find(t=>t.id===q.id);
    t.support[kind]=true;expose(st,q);
    // v216 r3 · r4(Codex 11/30 ② · 2차 ②): 과학 기말 힌트 — 'r:h:<날짜>:<문항>'을 힌트 전용 기록에 적고 바로 보낸다(다른 기기에서 맞혀도 '도움 받아 맞힘' · 같은 복습일 · 재확인 예약 유지).
    //  그 개념 기록이 아직 없는 문항(첫 복습 문항 · 새 개념)도 간다. 힌트만 본 문항은 푼 문항에 넣지 않는다. 보내기 = PA_PROGRESS.sciHints(실패해도 다음 동기화가 다시 넣음).
    const hintNote=kind==='hint'&&!isReplay()&&PA_SCIENCE_FINAL.isFinal(active.data);
    if(hintNote)PA_SCIENCE_FINAL.noteHint(st,PA_SCIENCE_FINAL.hintToken(dkey(),q.id),new Date().toISOString());
    if(!write(st))return false;
    active.state=st;q._support[kind]=true;hintUsedThisQuestion=true;
    if(hintNote)try{PA_PROGRESS.sciHints(st);PA_PROGRESS.sync();}catch(_){}
    return true;
  }
  function record(q,correct){
    if(!q._support)return {};
    if(isReplay()){
      // 숙달 연산(error_days·due·independent_days)과 상태 쓰기는 그대로 생략한다.
      // 다만 화면 요약과 연습 기록에 쓸 '사실값'은 만든다 — 모르겠어요를 틀림에 합치지 않기 위해서다.
      // 도움 판정은 이번 세션 안의 플래그만 본다. 원본 세션의 당일 노출 이력을 보면
      // 재연습이 전부 assisted로 찍히는 분류 드리프트가 다시 생긴다(2026-09-20 probe6/7).
      const s=q._support,date=day();
      const helped=!!(hintUsedThisQuestion||s.hint||s.countWarning||s.taught);
      const status=q._support_unsure?'unknown':!correct?'incorrect':helped?'assisted':'independent';
      s.answered=true;pending=JSON.parse(JSON.stringify(active.state));
      return {answer_status:status,practice:true,practice_assisted:helped,
        plan_date:active.state.__plan?.date||date,answer_date:date};
    }
    const s=q._support,state=JSON.parse(JSON.stringify(active.state)),old=state[s.concept]||{};
    const xp=state.__plan&&state.__plan.extra&&state.__plan.base_day?state.__plan:null,date=xp?xp.base_day:day();   // v216 D2(JH v1.16): 추가 회차는 시작한 날로 집계 — 실제 답한 날 · 시각은 answer_date · answered_at
    const fin=PA_SCIENCE_FINAL.isFinal(active.data);
    // v216 r4(Codex 11/30 2차 ②): 이 문항의 힌트를 오늘 본 적이 있으면(다른 기기에서 본 것 · 나갔다 온 뒤 포함) 힌트를 쓴 답과 같게 채점한다 — 도움 판정뿐 아니라 clean(오답 일수 · 다음 복습일)도.
    const hintQ=!!(hintUsedThisQuestion||(fin&&PA_SCIENCE_FINAL.hintedToday(active.data,state,date).has(q.id)));
    const helped=!!(hintQ||s.hint||s.countWarning||s.taught||!s.previousDay||s.previousDay>=date||
      rules(q).some(r=>(state.__exposures?.[date]||[]).includes(r))||
      (fin&&PA_SCIENCE_FINAL.seenToday(active.data,state,date,q.id)));   // v216 D10: 받은 기록에서 오늘 낸 · 힌트 본 문항과 규칙이 겹침(같은 기기는 늘 오늘 노출에 있음)
    const diagnostic=s.stage==='diagnostic';
    const status=q._support_unsure?'unknown':!correct?'incorrect':diagnostic?'precheck':helped?'assisted':'independent';
    const independent=status==='independent';const same=old.last_day===date;
    const clean=correct&&!q._support_unsure&&!hintQ;   // v216 r4: 힌트를 본 문항(다른 기기 포함)
    const errorDays=diagnostic?(old.error_days||0):independent?0:!clean&&(!same||old.last_ok)?(old.error_days||0)+1:(old.error_days||0);
    state[s.concept]={...old,introduced:old.introduced||!diagnostic,last_day:date,last_ok:clean&&(!same||old.last_ok),
      due:same&&clean&&old.due?old.due:(xp?laterFrom(date,!clean&&errorDays>=3?2:independent?3:1):later(!clean&&errorDays>=3?2:independent?3:1)),error_days:errorDays,
      independent_days:[...new Set([...(old.independent_days||[]),...(independent?[date]:[])])].slice(-8),last_status:status,
      last_questions:same?[...new Set([...(old.last_questions||[]),q.id])]:[q.id]};
    // 기말: 틀린 문항을 다른 날 다시 낼 표시를 같은 개념 기록(last_questions)에 이어 적는다 — 기기 간 공유되는 기존 필드만 쓴다.
    // r2: 재확인 정보(최초 오답 문항·같은 문항/다른 형식·해결 여부)를 풀이 기록에 남긴다.
    const recheck=PA_SCIENCE_FINAL.isFinal(active.data)?PA_SCIENCE_FINAL.update(active.data,state[s.concept],old,q,s,status,date):null;
    state.__usage=state.__usage||{};state.__usage[q.id]=(state.__usage[q.id]||0)+1;
    expose(state,q,date);pending=state;s.answered=true;
    return {support_subject:active.subject,support_concept:s.concept,support_stage:s.stage,support_assisted:helped,
      answer_status:status,learning_day:state.__plan.learningDay||null,plan_date:state.__plan.date,answer_date:xp?day():date,
      ...(xp?{base_day:xp.base_day,round:xp.round}:{}),...(fin?{answered_at:new Date().toISOString()}:{}),...(hintQ&&!hintUsedThisQuestion?{hint_prior:true,hint_used:true}:{}),   // r4: 답한 시각은 기말 과학 답 모두에(닫는 회차의 개념별 근거 시각) · hint_prior = 이 문항의 힌트를 앞서(다른 기기 등) 봄 — r5: 그 답도 힌트를 쓴 답(hint_used)이다. 결과 행의 힌트 수 · 첫시도 정답률 · 💡이 힌트를 본 기기와 같아진다
      count_warning:!!s.countWarning,rule_tags:q.rule_tags||[],diagnostic,
      ...(recheck&&recheck.recheck_of?{recheck_of:recheck.recheck_of,recheck_mode:recheck.recheck_mode,recheck_resolved:recheck.recheck_resolved,...(recheck.recheck_partial?{recheck_partial:true}:{})}:{}),
      ...(recheck&&recheck.recheck_started?{recheck_started:true}:{})};
  }
  function capture(){
    if(!QUIZ_DATA?.support_mode||!active||!pending)return true;
    const state=pending,p=state.__plan;p.answers=sessionAnswers.map(a=>({...a}));p.answered=p.answers.map(a=>a.id);
    const complete=p.tasks.every(t=>p.answered.includes(t.id));
    if(isReplay()){
      const before=active.state;active.state=state;
      if(!savePracticeProgress()){   // 저장 실패 = 답 미수락. 롤백해 다시 풀 수 있게 둔다.
        active.state=before;sessionAnswers.pop();
        if(currentSession[currentQuestionIndex]?._support)currentSession[currentQuestionIndex]._support.answered=false;
        pending=null;showPracticeIssue();return false;
      }
      p.completed=complete;pending=null;return true;
    }
    const newlyCompleted=complete&&!p.completed;
    if(complete&&!p.completed){p.completed=true;p.completed_day=p.extra&&p.base_day?p.base_day:day();if(!p.extra)state.completed_days=(state.completed_days||0)+1;PA_PROGRESS.stamp(state,active.subject,p);}   // v216 D2: 추가 회차의 완료일 = 시작한 날
    if(!write(state)){sessionAnswers.pop();currentSession[currentQuestionIndex]._support.answered=false;pending=null;return false;}
    active.state=state;pending=null;
    if(newlyCompleted){
      PA_PROGRESS.ensureCompletion(active.subject,state);
      const saved=persistSupportLog(active.subject,p);
      if(saved.ok){active.state.__plan.logged=true;sendToGoogleSheets();}
      else {showSupportRecordIssue(active.subject);scheduleRecordSync();}
      PA_PROGRESS.sync();
    }
    return true;
  }
  function gradeWriting(q,value){
    const norm=String(value).trim().replace(/\s+/g,' ').replace(/[.!?]$/,'').toLowerCase();
    const words=norm?norm.split(' '):[];
    const count_ok=words.length===q.word_count;
    const form_ok=q.accepted_answers.some(a=>a.toLowerCase()===norm);
    return {correct:count_ok&&form_ok,writing_normalized:norm,word_count:words.length,word_count_ok:count_ok,
      writing_error:!count_ok?'word_count':!form_ok?'form_or_meaning':'none'};
  }
  // ── 답 확인 표시(2026-09-24) — 시험모드(오늘의 영어·과학 5문제) 전용 ────────────────────
  // 부정 발문 12문항의 표시 문구. 발문 조건을 그대로 옮긴 고정 표이며, 표에 없는 문항은 추측하지 않는다.
  const NEG_LABEL={'E-L701-A2':'글의 내용과 일치하지 않는 보기','E-L703-A2':'글의 내용과 일치하지 않는 보기',
    'E-L704-A2':'글의 내용과 일치하지 않는 보기','E-L705-A2':'보고서의 내용과 일치하지 않는 보기',
    'E-L503-R3':'알맞지 않은 설명','E-L704-R3':'흐름에 알맞지 않은 문장','E-L506-R2':'기사와 일치하지 않는 보기 2개',
    'E-L506-R3':'대화의 흐름에 가장 알맞지 않은 발화','sci_mid_plate-K01-Q4':'대륙 이동의 증거에 해당하지 않는 보기',
    'sci_mid_element-K04-Q4':'옳지 않은 설명 2개','sci_mid_body-K01-Q2':'옳지 않은 설명','sci_mid_body-K03-Q2':'옳지 않은 설명'};
  const CIRC=i=>String.fromCharCode(0x2460+i);
  // 과학 보기조합: 정답 선택지에 든 기호는 ○, 나머지는 ×. '옳은 것만' 발문에만 붙인다(부정형 조합에는 붙이지 않는다).
  function comboLine(q){
    if(Array.isArray(q.correct)||!Array.isArray(q.options)||!/옳은 것만/.test(q.question||''))return '';
    const labels=[...new Set(String(q.sentence||'').match(/^[ㄱㄴㄷㄹㅁ](?=\.)/gm)||[])];
    const opt=String(q.options[q.correct]??'').trim();
    if(labels.length<2||!/^[ㄱㄴㄷㄹㅁ](, ?[ㄱㄴㄷㄹㅁ])*$/.test(opt))return '';
    const on=new Set(opt.split(/, ?/));
    return labels.map(l=>l+' '+(on.has(l)?'○':'×')).join(' · ');
  }
  // 정답 상자. q 는 화면에 보인 그대로의 문항(다시 풀기면 섞인 options/correct), shown 은 보인 번호(0부터)다.
  // mode 'question' = 문제 화면(정답 2개는 번호만), 'card' = 결과 카드(정답 2개도 문구까지).
  function answerBoxHtml(q,shown,unknown,mode,answer){
    const correct=Array.isArray(q.correct)?q.correct:[q.correct],multi=q.answer_mode==='multiple';
    const label=NEG_LABEL[q.id]||'',neg=label?`<span class="exam-ab-neg">· ${esc(label)}</span>`:'';
    const row=(k,v)=>`<div class="exam-ab-row"><span class="exam-ab-k">${k}</span>${v}</div>`;
    const none='<span class="exam-ab-v none">아직 모르겠어요</span>';
    if(q.answer_mode==='writing'){
      // 내가 쓴 답은 입력 원문. 원문이 없는 과거 기록은 저장된 값(정규화 값)을 그대로 보여 주고 복원하지 않는다.
      const typed=typeof answer?.writing_raw==='string'?answer.writing_raw:typeof answer?.writing_normalized==='string'?answer.writing_normalized:'';
      return row('내가 쓴 답',unknown?none:`<span class="exam-ab-v bad">${esc(typed)}</span>`)
        +row('모범답',`<span class="exam-ab-v ok">${esc((q.accepted_answers||[])[0]||'')}</span>`);
    }
    let mine,right;
    if(multi&&mode==='card'){
      const line=(i,cls,tag)=>`<span class="exam-ab-ln ${cls}">${CIRC(i)} ${esc(q.options[i])}${tag?` <span class="exam-ab-tag">${tag}</span>`:''}</span>`;
      mine=unknown?none:`<span class="exam-ab-v">${shown.map(i=>correct.includes(i)?line(i,'ok','맞게 고름'):line(i,'bad','잘못 고름')).join('')}</span>`;
      right=`<span class="exam-ab-v">${label?`<span class="exam-ab-ln">${neg}</span>`:''}${correct.map(i=>line(i,'ok',unknown||shown.includes(i)?'':'못 고름')).join('')}</span>`;
    }else{
      if(unknown)mine=none;
      else if(multi)mine=`<span class="exam-ab-v ${shown.length===correct.length&&shown.every(i=>correct.includes(i))?'ok':'bad'}">${shown.map(CIRC).join('·')}</span>`;
      else mine=shown.length?`<span class="exam-ab-v ${correct.includes(shown[0])?'ok':'bad'}">${CIRC(shown[0])} ${esc(q.options[shown[0]])}</span>`:'<span class="exam-ab-v none"></span>';   // 선택 기록이 없는 옛 답안은 비워 둔다(추측하지 않음)
      if(multi)right=`<span class="exam-ab-v ok">${correct.map(CIRC).join('·')}${label?' '+neg:''}</span>`;
      else right=label?`<span class="exam-ab-v ok">${CIRC(correct[0])} ${neg}<br>${esc(q.options[correct[0]])}</span>`
        :`<span class="exam-ab-v ok">${CIRC(correct[0])} ${esc(q.options[correct[0]])}</span>`;
    }
    const combo=comboLine(q);
    return row('내 선택',mine)+row('정답',right)
      +(combo?`<div class="exam-ab-row exam-ab-combo"><span class="exam-ab-k">보기 판단</span><span class="exam-ab-v">${combo}</span></div>`:'');
  }
  // 답이 받아들여진 뒤에만 부른다: 고른 보기·정답 보기 표시, 정답 상자, 흐려진 버튼 숨김.
  function showAnswer(q,opts,shown,unknown){
    const correct=Array.isArray(q.correct)?q.correct:[q.correct],multi=q.answer_mode==='multiple';
    opts.querySelectorAll('.option-btn').forEach((b,i)=>{
      const c=correct.includes(i),s=shown.includes(i);if(!c&&!s)return;
      const kind=c&&s?'ok':s?'bad':multi&&shown.length?'miss':'ok';
      const t=document.createElement('span');t.className='exam-mark-badge exam-mark-badge-'+kind;
      t.textContent=c&&s?'내 선택 · 정답':s?'내 선택':kind==='miss'?'정답 · 못 고름':'정답';
      b.classList.add('exam-mark','exam-mark-'+kind);b.appendChild(t);
    });
    opts.querySelectorAll('.science-unsure,.science-continue').forEach(b=>{b.style.display='none';});
    const ab=document.createElement('div');ab.className='exam-answer-box';ab.innerHTML=answerBoxHtml(q,shown,unknown,'question');
    opts.after(ab);
  }
  // 해설의 n번째 줄 아래 끝(화면 좌표). 줄은 실제로 그려진 글자 줄로 센다(글자 크기·확대와 무관).
  function lineBottom(el,n){
    const rg=document.createRange();rg.selectNodeContents(el);const rows=[];
    for(const r of rg.getClientRects()){if(!r.height)continue;const row=rows.find(x=>Math.abs(x.top-r.top)<2);if(row)row.bottom=Math.max(row.bottom,r.bottom);else rows.push({top:r.top,bottom:r.bottom});}
    rows.sort((a,b)=>a.top-b.top);
    return rows.length?rows[Math.min(n,rows.length)-1].bottom:null;
  }
  // 제출 직후 스크롤(시험모드 전용): 정답 상자 전체와 해설 첫 두 줄이 보이는 만큼만 움직인다.
  // 정답 상자 윗부분은 화면 위로 넘기지 않고, '다음 문항'·'결과 보기' 버튼까지 끌어내리지 않는다.
  function scrollToAnswer(box){
    const fb=box.querySelector('#exam-feedback'),ab=box.querySelector('.exam-answer-box'),pg=box.closest('.page');
    setTimeout(()=>{
      // 그사이 다음 문항으로 넘어갔으면(이 해설 노드가 교체됨) 움직이지 않는다
      if(!fb||!pg||!fb.isConnected||!pg.classList.contains('active'))return;
      const view=pg.getBoundingClientRect();
      let d=0;const want=(lineBottom(fb,2)??fb.getBoundingClientRect().top+52)+8;
      if(want>view.bottom)d=Math.ceil(want-view.bottom);
      const top=(ab&&ab.isConnected?ab:fb).getBoundingClientRect().top-d;
      if(top<view.top+8)d-=Math.ceil(view.top+8-top);
      if(d)pg.scrollBy({top:d,behavior:'smooth'});
    },150);
  }
  // c2(밑줄 친 ㉠~㉤ 문항): 자료의 underline[i]는 표지(㉠+i) 바로 뒤에 밑줄을 그을 말이다. 문제 화면과 '다시 볼 문제' 카드가 같은 함수로 그린다.
  // 표지마다 제시문에 한 번만 있고 바로 뒤의 말이 underline과 정확히 같을 때만 긋는다. 하나라도 어긋나면 밑줄 없이 지금처럼 글자만 보인다.
  // b2(backlog X4, Codex c2 검토 정정 2): 제시문의 표지(㉠~㉭) 수가 underline 길이와 같을 때만 긋는다 — 배열이 짧으면 앞의 것만 그어지던 것을 막음.
  function sentenceHtml(q,text){
    const s=String(text??''),u=q&&Array.isArray(q.underline)?q.underline:null;
    if(!u||!u.length)return esc(s);
    let marks=0;for(let c=0x3260;c<=0x326D;c++)if(s.indexOf(String.fromCharCode(c))>=0)marks++;
    if(marks!==u.length)return esc(s);
    let html='',at=0;
    for(let i=0;i<u.length;i++){
      const m=String.fromCharCode(0x3260+i),w=String(u[i]||''),k=s.indexOf(m+w);
      if(!w||k<at||s.split(m).length!==2)return esc(s);
      html+=esc(s.slice(at,k))+m+'<u class="exam-ul" style="text-decoration:underline;text-decoration-thickness:1.5px;text-underline-offset:3px">'+esc(w)+'</u>';
      at=k+m.length+w.length;
    }
    return html+esc(s.slice(at));
  }
  // 결과 화면 '다시 볼 문제' — 틀림·모르겠어요 문제만 펼쳐 보여 준다(처음 풀이·다시 풀기 공통).
  // 문항 ID 같은 내부 값은 쓰지 않는다. 보기 번호는 그 회차에 보인 번호다.
  function reviewHtml(){
    const cards=(Array.isArray(currentSession)?currentSession:[]).map((q,k)=>{
      const a=q&&(Array.isArray(sessionAnswers)?sessionAnswers:[]).find(x=>x&&x.id===q.id);
      if(!a||a.correct)return '';
      const unknown=a.answer_status==='unknown';
      const v=asAnswered(q,a),order=Array.isArray(v._display_order)?v._display_order:null;   // v = 답을 낸 그때의 보기(원래 보기 + 답에 남은 보인 순서)
      const shown=(a.selected_indices||[]).map(i=>order?order.indexOf(i):i).filter(i=>i>=0).sort((x,y)=>x-y);
      return `<article class="exam-review-card"><span class="exam-review-tag${unknown?' unk':''}">${k+1}번 · ${unknown?'모르겠어요':'틀림'}</span>`
        +(v.sentence?`<p class="exam-review-sent">${sentenceHtml(q,v.sentence)}</p>`:'')+visualMarkup(q)
        +`<p class="exam-review-q">${emphasize(q.question)}</p>`
        +`<div class="exam-answer-box">${answerBoxHtml(v,shown,unknown,'card',a)}</div>`
        +`<p class="exam-review-expl">${esc(q.explanation)}</p></article>`;
    }).filter(Boolean);
    return cards.length?`<section class="exam-review"><h3>다시 볼 문제 ${cards.length}개</h3>${cards.join('')}</section>`:'';
  }
  function renderMultiple(q){
    if(!q._support)return PA_SCIENCE_SUPPORT.renderMultiple(q);
    timer={ms:0,start:document.hidden?null:tick()};
    const s=q._support;const box=document.getElementById('question-container');box.style.display='block';
    const label=s.stage==='diagnostic'?'처음 만나는 내용 · 사전 확인 (복습 점수 아님)':s.new?'오늘 배운 내용 적용하기':s.mixed?'여러 날 배운 내용 섞어서 기억 확인':'설명 보기 전, 기억 확인';
    document.getElementById('instruction-text').textContent=label;
    document.getElementById('question-text').innerHTML=emphasize(q.instruction||'알맞은 답을 골라 보세요');
    box.innerHTML=`<p class="exam-card-lines">${sentenceHtml(q,q.sentence||'')}</p>${visualMarkup(q,{question:true})}<p><b>${emphasize(q.question)}</b></p><div id="study-options"></div><p id="exam-feedback" role="status"></p>${photoCredit(q)}`;
    {const pg0=box.closest('.page');if(pg0)pg0.scrollTop=0;}   // r2(JH 결정 11/24): 새 문항은 맨 위(그림·사진)부터 보이게
    const opts=box.querySelector('#study-options'),feedback=box.querySelector('#exam-feedback');
    const multi=q.answer_mode==='multiple',writing=q.answer_mode==='writing';
    let selected=new Set(),submitted=false,armTimer=null;
    // r3(Codex 후보 검토 §1): 사진이 필요한 문제는 사진이 실제로 뜰 때까지 보기·제출·'아직 모르겠어요'를 잠근다.
    //   캐시에서 바로 읽은 사진(complete·naturalWidth)도 인식하고, 채점 직전(finish)에도 다시 본다. 사진이 없는 문제는 그대로다.
    const photoImg=q.visual_img&&q.visual_credit?box.querySelector('figure.mc-photo img'):null;
    const photoOk=()=>!photoImg||(photoImg.isConnected&&photoImg.complete&&photoImg.naturalWidth>0);
    const PHOTO_WAIT='사진이 보이면 답을 고를 수 있어요.';let armed=false;
    //   기다리는 동안은 보기 바로 위에 안내 한 줄(사진 칸이 비어 있어 보기만 흐리게 보이므로). 못 불러오면 사진 칸의 안내(photoMissing)가 대신한다.
    const photoLock=()=>{if(!photoImg||submitted)return;const ready=photoOk();
      opts.querySelectorAll('button,input,textarea').forEach(b=>{b.disabled=!ready||(b.classList.contains('science-unsure')&&!armed);});
      let w=box.querySelector('.photo-wait');const show=!ready&&!opts.dataset.photoMissing;
      if(show&&!w){w=document.createElement('p');w.className='photo-wait';w.setAttribute('role','status');w.style.cssText='margin:6px 0 2px;color:#5a6472;font-size:15px;line-height:1.5';w.textContent=PHOTO_WAIT;opts.before(w);}
      else if(!show&&w)w.remove();};
    // 기록은 원래 번호(selected_indices)로 남긴다. 다시 풀기에서 섞였거나 첫 풀이에서 새 순서로 보였으면 보인 순서(display_order)도,
    // 첫 풀이에서 제시어가 바뀌어 보였으면 그 제시어(display_sentence)도 함께 남긴다(기기 안 기록만, 전송 필드는 그대로).
    const order=Array.isArray(q._display_order)?q._display_order:null;
    const shownSentence=q._original&&typeof q.sentence==='string'&&q.sentence!==q._original.sentence?{display_sentence:q.sentence}:{};
    const shownOrder=order?{display_order:order.slice(),...shownSentence}:{};
    const chosen=list=>({selected_indices:list.map(i=>order?order[i]:i).sort((a,b)=>a-b),...shownOrder});
    const finish=(correct,extra={},shown=null)=>{
      if(submitted)return;
      if(!photoOk()){photoLock();return false;}   // r3: 채점 직전에도 이 문항의 사진이 떴는지 본다(사진 없이 고른 답·복습 예약을 남기지 않음)
      if(recordAnswer(q,correct,extra)===false)return false;
      submitted=true;clearTimeout(armTimer);opts.dataset.submitted='1';opts.querySelectorAll('button,input,textarea').forEach(b=>b.disabled=true);
      const hint=document.getElementById('btn-hint');hint.disabled=true;
      feedback.textContent=(correct?'맞았어요. ':'다시 짚어 보자. ')+q.explanation;
      if(!correct){const c=QUIZ_DATA.concept_cards.find(c=>c.id===s.concept)||(QUIZ_DATA.review_cards||[]).find(c=>c.id===q.review_card);if(c){const d=document.createElement('details');d.className='science-repair';d.open=true;d.innerHTML='<summary>헷갈린 핵심 짚어 보기</summary>'+cardMarkup(c);box.appendChild(d);}}
      if(!writing)showAnswer(q,opts,shown||[],!shown);   // 서술형 문제 화면은 바꾸지 않는다(스크롤만 적용)
      showNextButton();
      scrollToAnswer(box);
      return true;
    };
    if(writing){
      const input=document.createElement('textarea');input.className='exam-writing';input.setAttribute('aria-label','빈칸에 들어갈 말');input.autocapitalize='none';input.spellcheck=false;
      const draft=active.state.__plan.tasks.find(t=>t.id===q.id).draft||'';input.value=draft;
      input.oninput=()=>{const st=JSON.parse(JSON.stringify(active.state));st.__plan.tasks.find(t=>t.id===q.id).draft=input.value;if(write(st))active.state=st;};opts.appendChild(input);
      const b=document.createElement('button');b.className='science-continue';b.textContent='쓴 답 제출';b.onclick=()=>{if(!input.value.trim()){feedback.textContent='빈칸에 들어갈 말만 써 보세요. 모르면 아래 버튼을 눌러도 좋아요.';return;}const g=gradeWriting(q,input.value);finish(g.correct,{...g,writing_raw:String(input.value).trim()});};opts.appendChild(b);
    }else{
      const draft=active.state.__plan.tasks.find(t=>t.id===q.id).selected||[];selected=new Set(draft);
      q.options.forEach((option,i)=>{const b=document.createElement('button');b.className='option-btn';b.style.cssText='display:block;width:100%;text-align:left;padding:12px;margin:8px 0;border:2px solid #ddd;border-radius:10px;background:white;font-size:16px;line-height:1.6';b.textContent=String.fromCharCode(0x2460+i)+' '+option;
        if(multi){b.setAttribute('aria-pressed',String(selected.has(i)));b.style.borderColor=selected.has(i)?'#1565c0':'#ddd';}
        b.onclick=()=>{if(submitted)return;if(!multi){finish(i===q.correct,chosen([i]),[i]);return;}
          const next=new Set(selected);next.has(i)?next.delete(i):next.add(i);const st=JSON.parse(JSON.stringify(active.state));st.__plan.tasks.find(t=>t.id===q.id).selected=[...next];if(!write(st))return;active.state=st;selected=next;b.setAttribute('aria-pressed',String(selected.has(i)));b.style.borderColor=selected.has(i)?'#1565c0':'#ddd';feedback.textContent=`${selected.size}개 선택 · 정답 ${q.answer_count}개`;};opts.appendChild(b);});
      if(multi){feedback.textContent=`정답 ${q.answer_count}개를 선택하세요.`;const b=document.createElement('button');b.className='science-continue';b.textContent='선택한 답 제출';
        b.onclick=()=>{if(submitted)return;if(selected.size!==q.answer_count){if(markHelp(q,'countWarning'))feedback.textContent=`정답 ${q.answer_count}개를 선택한 뒤 제출하세요. 개수 도움을 받았어요.`;return;}
          finish(selected.size===q.correct.length&&q.correct.every(i=>selected.has(i)),{...chosen([...selected]),required_count:q.answer_count},[...selected].sort((a,b)=>a-b));};opts.appendChild(b);}
    }
    const unsure=document.createElement('button');unsure.className='science-unsure';unsure.textContent='아직 모르겠어요';unsure.onclick=()=>{q._support_unsure=true;if(finish(false,{...shownOrder})===false)q._support_unsure=false;};
    // 오터치 방지(2026-09-21): 개념카드 '이제 문제로 확인하기 →'와 같은 좌표에 놓이므로 렌더 직후 잠시 잠근다.
    // 제출된 문항·떨어져 나간 노드는 다시 풀지 않는다(submitted / isConnected).
    unsure.disabled=true;armTimer=setTimeout(()=>{armed=true;if(!submitted&&unsure.isConnected&&photoOk())unsure.disabled=false;},Number(window.PA_UNSURE_ARM_MS)||600);
    opts.appendChild(unsure);
    if(photoImg){photoLock();photoImg.addEventListener('load',photoLock);photoImg.addEventListener('error',photoLock);}   // r3: 사진이 뜨면 열고, 못 불러오거나 다시 불러오는 동안은 잠근 채로
    const hint=document.getElementById('btn-hint');hint.disabled=false;hint.style.display=q.hint?'':'none';
    hint.onclick=()=>{if(submitted||!markHelp(q,'hint'))return;document.getElementById('hint-display').style.display='block';document.getElementById('hint-display').textContent=q.hint;};
    if(s.hint||s.countWarning)hintUsedThisQuestion=true;
    return true;
  }
  function after(q){if(!q._support)PA_SCIENCE_SUPPORT.after(q);}
  function detail(a){
    if(a.practice)return "";
    if(!a.support_subject)return PA_SCIENCE_SUPPORT.detail(a);
    return `[${a.support_subject};concept=${a.support_concept};stage=${a.support_stage};status=${a.answer_status};assisted=${Number(a.support_assisted)};plan=${a.plan_date};answered=${a.answer_date}${a.answered_at&&atKst(a.answered_at)?';at='+atKst(a.answered_at):''};countHelp=${Number(a.count_warning)}${a.selected_indices?';selected='+a.selected_indices.map(i=>i+1).join('+'):''}${Array.isArray(a.display_order)?';shown='+a.display_order.map(i=>i+1).join('-'):''}${a.writing_error?';writing='+a.writing_error+';words='+a.word_count+';typed='+encodeURIComponent(a.writing_normalized):''}${a.recheck_of?';recheck_of='+a.recheck_of+';recheck='+a.recheck_mode+';resolved='+Number(!!a.recheck_resolved)+(a.recheck_partial?';partial=1':''):''}${a.recheck_started?';recheck_start=1':''}]`;
  }
  // 최초 완료와 재연습 완료가 같은 요약을 쓴다. 맞힘/틀림/모르겠어요를 합치지 않는다.
  // 맞힘 + 틀림 + 모르겠어요 + 미응답 = 전체. 도움 여부는 합치지 않고 별도 차원으로 센다.
  function countAnswers(list,planned){
    const n=Array.isArray(list)?list:[];
    const c={total:planned||n.length,correct:0,wrong:0,unknown:0,unanswered:0,independent:0,assisted:0,precheck:0};
    n.forEach(a=>{
      if(a.answer_status==='unknown'){c.unknown++;return;}
      if(a.correct)c.correct++;else c.wrong++;
      if(a.answer_status==='independent')c.independent++;
      else if(a.answer_status==='assisted')c.assisted++;
      else if(a.answer_status==='precheck')c.precheck++;
    });
    c.unanswered=Math.max(0,c.total-n.length);
    return c;
  }
  function summaryCounts(){
    const planned=(active?.state?.__plan?.tasks||[]).length||(Array.isArray(currentSession)?currentSession.length:0)||sessionAnswers.length;
    return countAnswers(sessionAnswers,planned);
  }
  // '처음 풀 때'는 재연습 시작 시점에 묶어 둔 스냅샷만 본다.
  // 저장소를 다시 읽으면 그 사이 plan 이 교체됐을 때 다른 세션 점수를 보여 준다.
  function originalCounts(){
    const o=active?.practice?.origin;
    if(!o||!Array.isArray(o.answers)||!o.answers.length)return null;
    return countAnswers(o.answers,o.total);
  }
  function result(){
    const againBtn=document.getElementById('btn-support-replay');
    if(!QUIZ_DATA?.support_mode){
      PA_SCIENCE_SUPPORT.result();document.getElementById('exam-support-result')?.remove();
      document.getElementById('result-page')?.classList.remove('exam-result-top');   // 다른 결과 화면은 가운데 정렬 그대로
      // 시험모드 결과에서 쓰던 버튼/핸들러가 다른 학습 결과 화면에 남지 않게 초기화한다.
      if(againBtn){againBtn.hidden=true;againBtn.onclick=null;}
      setMore(null,0);
      return;
    }
    const isRep=isReplay(),subject=active?.subject||currentSubject;
    // v222: 오늘 정규 문제를 마친 뒤 — 결과 · 고르기 화면 앞에서 재확인 예약 개념의 보완(science_review.js).
    //  정규 문제의 첫 답이 보완 설명보다 먼저 남도록 결과 화면에서만 연다. 다시 풀기 · 영어 · 중간 과학은 그대로. 보완이 없거나 마쳤으면 아래 그대로.
    if(!isRep&&subject==='science'&&sciFinal(active?.data)&&typeof PA_SCIENCE_REVIEW!=='undefined'){
      try{if(PA_SCIENCE_REVIEW.offer({data:active.data,state:active.state,date:day(),save:s=>{if(!write(s))return false;active.state=s;return true;},back:()=>showPage('result-page')}))return true;}catch(e){console.error('[sci-review]',e);}}
    if(!isRep&&choice)return chooseView(subject);   // v216 D6 · D7: 고르기 화면
    const rp=document.getElementById('result-page');
    if(rp){rp.classList.add('exam-result-top');rp.scrollTop=0;}   // 카드가 붙어도 위쪽이 잘리지 않게 위에서부터 쌓고, 늘 맨 위(요약)부터 연다
    if(isRep)stopLease();
    const saveOk=isRep?savePractice(true):true;   // ② 완주 확정
    document.getElementById('btn-retry').style.display='none';document.querySelector('.result-score').style.display='none';
    document.getElementById('missed-questions-container').style.display='none';
    let box=document.getElementById('exam-support-result');if(!box){box=document.createElement('div');box.id='exam-support-result';document.getElementById('result-kid-message').after(box);}
    const c=summaryCounts();
    const how=[c.independent?`도움 없이 맞힘 ${c.independent}`:'',c.assisted?`설명·힌트 본 뒤 맞힘 ${c.assisted}`:'',c.precheck?`처음 사전 확인 맞힘 ${c.precheck}`:''].filter(Boolean).join(' · ');
    // 점수·정답률·등급 표현은 쓰지 않는다. 같은 날 다시 맞힌 것을 숙달로 적지 않는다.
    const tally=x=>`맞힘 ${x.correct} · 틀림 ${x.wrong} · 모르겠어요 ${x.unknown}${x.unanswered?' · 미응답 '+x.unanswered:''}`;
    box.innerHTML=(isRep
        ?`<p class="exam-summary-line">이번 연습: 맞힘 ${c.correct} · 틀림 ${c.wrong}${c.unknown?' · 모르겠어요 '+c.unknown:''}${c.unanswered?' · 미응답 '+c.unanswered:''}</p>`
         +'<p class="exam-summary-note">처음 푼 기록은 그대로예요.</p>'
        :`<p class="exam-summary-line">총 ${c.total}문항 · ${tally(c)}</p>`
         +(how?`<p class="exam-summary-sub">${how}</p>`:'')
         +'<p class="exam-summary-note">연습 결과예요. 시험 예상 점수는 아니에요.</p>')
      +(isRep&&!saveOk?`<p class="exam-summary-warn">${esc(practiceNotice()||'연습 기록을 저장하지 못했어요.')}</p><button id="btn-practice-retry">연습 기록 다시 저장</button>`:'');
    const retry=document.getElementById('btn-practice-retry');
    if(retry)retry.onclick=()=>{if(savePractice(true))result();else showPracticeIssue();};
    if(!isRep){
      const together=QUIZ_DATA.concept_cards.filter(x=>active?.state?.[x.id]?.error_days>=3);
      if(together.length)box.innerHTML+='<details><summary>부모와 같이 짚어 볼 개념</summary><p>'+together.map(x=>esc(x.term)).join(' · ')+'</p><p>오늘 문제는 늘리지 않고 다음 복습에서 다시 확인해요.</p></details>';
    }
    const review=reviewHtml();
    if(review)box.insertAdjacentHTML('beforeend',review);
    const again=againBtn;
    if(again){
      again.hidden=!replaySourceState(subject);
      again.textContent=isRep?'한 번 더 같은 문제 풀기':'같은 문제 다시 풀기';
      again.onclick=()=>replayOrCard(subject);   // v216 r4: 날이 바뀐 어제 화면에서는 카드와 같다(과학)
    }
    setMore(subject,isRep?0:moreCount(active?.data,active?.state,false));   // v216 D5: 'N문제 더 풀기'(낼 문항이 없으면 숨김)
    const home=document.querySelector('#result-page .btn-home');home.disabled=false;home.textContent='홈으로 돌아가기';
    document.getElementById('result-kid-message').textContent=isRep?'✓ 다시 풀기 끝':'✓ 학습 완료';
    document.querySelector('.result-emoji').textContent='🌱';
    return true;
  }

  // ── v216 B2b-2b r3(STEP397 · 사양 v1.16 §4 · README B §25-3 · §26-4 · §27): 과학 추가 회차 화면 · 기록 ──
  //  추가 회차도 __plan(extra · round 2, 3… · base_day = 시작한 날)이라 채점 record · 저장 capture · 완료 봉투 · 결과 로그 · 동기화가 그대로 돈다.
  //  마친 회차는 __rounds{date, list}에 둔다(다시 풀기용 문항 · 답 — '__' 칸이라 보내지 않음). 과학 기말이 아니면(영어 · 중간 과학) 이 아래는 쓰지 않는다.
  function sciFinal(data){return !!data&&data.subject==='science'&&PA_SCIENCE_FINAL.isFinal(data);}
  function dkey(){const p=active&&active.state&&active.state.__plan;return p&&p.extra&&p.base_day?p.base_day:day();}   // 집계하는 날 — 추가 회차는 시작한 날(JH v1.16)
  function onDay(p,date){return !!p&&(p.extra?p.base_day===date:p.completed?supportPlanIsToday(p,date):p.date===date);}
  function todayIds(state,date){const ids=[],add=p=>{if(p&&Array.isArray(p.tasks))p.tasks.forEach(t=>ids.push(t.id));};
    if(state.__rounds&&state.__rounds.date===date)(state.__rounds.list||[]).forEach(add);
    if(onDay(state.__plan,date))add(state.__plan);return ids;}
  function todayRounds(state,date){return (state.__rounds&&state.__rounds.date===date?(state.__rounds.list||[]).length:0)+(onDay(state.__plan,date)?1:0);}
  const copyJ=x=>JSON.parse(JSON.stringify(x));
  function slim(p){return {id:p.id,date:p.date,extra:!!p.extra,round:p.round||1,base_day:p.base_day||null,completed:!!p.completed,completed_day:p.completed_day||null,
    completion_event_id:p.completion_event_id||null,tasks:copyJ(p.tasks||[]),answers:copyJ(p.answers||[])};}
  function pushRound(state,p,date){const list=state.__rounds&&state.__rounds.date===date?state.__rounds.list||[]:[];if(!list.some(x=>x.id===p.id))list.push(slim(p));state.__rounds={date,list:list.slice(-12)};}
  // 계획을 바꾸기 전: 오늘 답한 회차를 __rounds에 남긴다(다른 날 것은 지움).
  function keepRound(data,state,prev,date){
    if(!sciFinal(data))return;
    if(state.__rounds&&state.__rounds.date!==date)delete state.__rounds;
    if(prev&&(prev.answers||[]).length&&onDay(prev,date))pushRound(state,prev,date);
  }
  // 다시 풀기(D8 · 사양 §4-3): 오늘(집계하는 날) 이 기기에서 실제로 답한 모든 회차의 문항 — 1개 이상 · 중복 없음. 진도 · 익힘 · 재확인은 바꾸지 않는다(replay 그대로).
  function sciReplayState(state){
    const date=day(),rounds=(state.__rounds&&state.__rounds.date===date?state.__rounds.list||[]:[]).slice(),p=state.__plan;
    if(p&&onDay(p,date)&&(p.answers||[]).length&&!rounds.some(x=>x.id===p.id))rounds.push(p);
    const tasks=[],answers=[],seen=new Set();let last=null;
    for(const r of rounds){for(const t of r.tasks||[]){const a=(r.answers||[]).find(x=>x.id===t.id);if(!a||!t.support||seen.has(t.id))continue;seen.add(t.id);tasks.push(t);answers.push(a);}
      if((r.answers||[]).length)last=r;}
    if(!tasks.length||!last)return null;
    return {...state,__plan:{...copyJ(last),tasks:copyJ(tasks),answers:copyJ(answers),completed:true}};
  }
  // 닫기(D2 · §27): 전날의 끝나지 않은 추가 회차 · (다른 기기가 오늘 마친 날 '더 풀기'를 누르면) 이 기기의 끝나지 않은 기본 회차.
  //  답한 개념 기록은 retired 봉투로 다른 기기에도(PA_PROGRESS.retireScience — 개념마다 실제로 답한 시각) · 결과 로그는 나갈 때의 부분 기록 + 그것이 모든 답을 담지 못했으면 닫는 행(:closed) ·
  //  오늘 답한 기본 회차는 다시 풀기용으로 남김.
  function closeStale(subject,state,other){
    const p=state.__plan,date=day();
    if(!p||p.completed)return state;
    if(!(p.extra?p.base_day!==date:!!other))return state;
    const st=copyJ(state);
    const answered=(p.answers||[]).length>0&&!PA_RUNTIME.preview;
    if(answered&&!PA_PROGRESS.retireScience(st,st.__plan))throw Error('저장할 수 없어 시작하지 않았어요. 저장 공간을 확인한 뒤 다시 눌러 주세요.');
    // r4: 닫는 회차의 답을 결과 로그에도(첫 부분 기록이 모든 답을 담고 있지 않을 때만 — index.html persistClosedSupportLog). 저장하지 못하면 닫지 않는다.
    if(answered&&!persistClosedSupportLog(subject,st.__plan))throw Error('저장할 수 없어 시작하지 않았어요. 저장 공간을 확인한 뒤 다시 눌러 주세요.');
    if(!p.extra&&p.date===date&&(p.answers||[]).length)pushRound(st,st.__plan,date);
    if(st.__rounds&&st.__rounds.date!==date)delete st.__rounds;
    delete st.__plan;
    if(!safeSetItem(KEYS[subject],JSON.stringify(st)))throw Error('저장할 수 없어 시작하지 않았어요. 저장 공간을 확인한 뒤 다시 눌러 주세요.');
    // r4(Codex 11/30 2차 ①): 풀던 회차가 쥐고 있던 개념도 이제 받은 기록과 합친다 — 닫은 기기도 최신 진도로 다음 회차를 연다.
    //  (applyStart는 풀던 계획이 건드린 개념의 그 밖 칸을 이 기기 것 그대로 두므로, 계획을 지운 뒤 한 번 더 부른다. 저장하지 못하면 applyStart가 '저장 공간' 길로 멈춘다.)
    if(answered)try{sendToGoogleSheets();}catch(_){}
    return PA_PROGRESS.applyStart(subject,st);
  }
  // '더 풀기'로 낼 계획(없으면 null) — 고르기 화면의 버튼 수와 누른 뒤의 배정이 같은 길을 쓴다. other = 다른 기기가 오늘 마친 날(이 기기의 끝나지 않은 기본 회차는 닫힐 것으로 본다).
  function extraFor(data,state,other){
    if(!sciFinal(data)||!state)return null;
    const date=day(),st=copyJ(state);
    if(st.__plan&&st.__plan.extra&&!st.__plan.completed){if(st.__plan.base_day===date)return st.__plan;delete st.__plan;}   // r4: 전날의 끝나지 않은 추가 회차는 누를 때 닫힐 회차 — 없는 것으로 본다
    const p=st.__plan;
    if(other){if(p&&!p.completed){if(p.date===date&&(p.answers||[]).length)pushRound(st,p,date);delete st.__plan;}}
    else if(!p||!p.completed||supportCompletionDate(p)!==date)return null;   // 마친 날이 오늘일 때만 — 자정을 넘겨 마친 추가 회차는 그날 학습이라 오늘은 기본부터(v1.16)
    return planFor(data,st,date,{more:true});
  }
  function moreCount(data,state,other){try{const p=extraFor(data,state,other);return p?p.tasks.length-(p.answers||[]).length:0;}catch(e){console.error('[exam-more]',e);return 0;}}
  function setMore(subject,n){const b=document.getElementById('btn-sci-more');if(!b)return;b.hidden=!n;b.disabled=false;b.textContent=n?n+'문제 더 풀기':'';
    b.onclick=n?()=>{if(b.disabled)return;b.disabled=true;startMore(subject).finally(()=>{b.disabled=false;});}:null;}
  // 고르기 화면(D6 · D7): 오늘 완료 뒤 홈 카드를 누르면 결과 화면 모양 — '✓ 학습 완료' + 이 기기의 마지막 회차 요약(있으면) + N문제 더 풀기 · 같은 문제 다시 풀기 · 홈으로.
  function choose(subject,data,state,other){
    active={subject,data,state};QUIZ_DATA=data;currentSubject=subject;currentLesson=data.lesson;currentMode='exam_prep';
    retryMode=false;currentSession=null;sessionAnswers=[];
    const p=state.__plan,date=day(),rs=state.__rounds&&state.__rounds.date===date?state.__rounds.list||[]:[];
    const last=other?null:p&&p.completed&&onDay(p,date)?p:rs.length?rs[rs.length-1]:null;
    choice={other:!!other,last:last?{total:(last.tasks||[]).length,answers:copyJ(last.answers||[])}:null,n:moreCount(data,state,other)};
    document.getElementById('btn-support-details').hidden=true;
    showPage('result-page');
  }
  function summaryHtml(c){
    const how=[c.independent?`도움 없이 맞힘 ${c.independent}`:'',c.assisted?`설명·힌트 본 뒤 맞힘 ${c.assisted}`:'',c.precheck?`처음 사전 확인 맞힘 ${c.precheck}`:''].filter(Boolean).join(' · ');
    return `<p class="exam-summary-line">총 ${c.total}문항 · 맞힘 ${c.correct} · 틀림 ${c.wrong} · 모르겠어요 ${c.unknown}${c.unanswered?' · 미응답 '+c.unanswered:''}</p>`
      +(how?`<p class="exam-summary-sub">${how}</p>`:'')+'<p class="exam-summary-note">연습 결과예요. 시험 예상 점수는 아니에요.</p>';
  }
  function chooseView(subject){
    const rp=document.getElementById('result-page');if(rp){rp.classList.add('exam-result-top');rp.scrollTop=0;}
    document.getElementById('btn-retry').style.display='none';document.querySelector('.result-score').style.display='none';
    document.getElementById('missed-questions-container').style.display='none';
    let box=document.getElementById('exam-support-result');if(!box){box=document.createElement('div');box.id='exam-support-result';document.getElementById('result-kid-message').after(box);}
    box.innerHTML=choice.last?summaryHtml(countAnswers(choice.last.answers,choice.last.total)):'';
    setMore(subject,choice.n);
    const again=document.getElementById('btn-support-replay');
    if(again){again.hidden=!replaySourceState(subject);again.textContent='같은 문제 다시 풀기';again.onclick=()=>replayOrCard(subject);}
    const home=document.querySelector('#result-page .btn-home');home.disabled=false;home.textContent='홈으로 돌아가기';
    document.getElementById('result-kid-message').textContent='✓ 학습 완료';
    document.querySelector('.result-emoji').textContent='🌱';
    return true;
  }
  // 'N문제 더 풀기'(사양 §4-2): 같은 날 끝나지 않은 추가 회차는 잇고, 아니면 새 회차. 날이 바뀐 어제 화면에서 누르면 카드와 같다(오늘 기본).
  //  r4(Codex 11/30 2차 ③): 어제 화면 분기에서 try 안의 return은 finally 뒤의 start를 건너뛰어 버튼이 아무 일도 하지 않았다 — 표시만 해 두고 끝에서 카드 길로 넘긴다.
  async function startMore(subject){
    if(loading)return;
    clearReplay();choice=null;loading=true;
    const home=document.getElementById('home-page');if(home)home.inert=true;
    let toCard=false;
    try{
      const data=await loadSubjectData(subject);
      recoverSupportLogs();recoverPractice();
      PA_PROGRESS.promote();
      const local=read(subject),date=day();
      const other=!PA_RUNTIME.preview&&PA_PROGRESS.guard(subject,local,date);
      let state=PA_PROGRESS.applyStart(subject,local);
      const p0=state.__plan;
      toCard=!other&&!(p0&&(p0.extra?p0.base_day===date:(p0.completed&&supportCompletionDate(p0)===date)));
      if(!toCard){
        state=closeStale(subject,state,other);
        const p=planFor(data,state,date,{more:true});
        if(!p)choose(subject,data,state,false);   // 낼 문항이 없어짐 — 고르기 화면(버튼 숨김)
        else{
          moreReq={plan:p};
          QUIZ_DATA=data;currentSubject=subject;currentLesson=data.lesson;currentMode='exam_prep';
          retryMode=false;originalSession=[];originalSessionAnswers=[];loadQuestionHistory();
          document.getElementById('btn-support-details').hidden=true;
          const exit=document.querySelector('.btn-quit');exit.textContent='홈으로 돌아가기';exit.style.display='';
          await startSession();
          document.querySelector('.header-title').textContent='오늘의 과학 · '+p.tasks.length+'문제';
        }
      }
    }catch(e){
      moreReq=null;toCard=false;console.error('[exam-more]',e);
      try{goHome();}catch(_){}
      const s=document.getElementById(subject+'-support-status');if(s)s.textContent='학습을 시작하지 못했어요. 저장 공간과 연결을 확인한 뒤 다시 눌러 주세요.';
    }finally{loading=false;if(home)home.inert=false;}
    if(toCard)return start(subject);
  }
  // r4(Cowork 자체 점검): 결과 · 고르기 화면의 '같은 문제 다시 풀기' — 날이 바뀌어 다시 풀 문제가 없는 어제 화면에서 누르면 카드와 같다(오늘 기본 · 위 '더 풀기'와 같은 규칙).
  //  v215는 홈 카드 문구만 바꿔 화면에서는 아무 일도 일어나지 않았다. 과학만 — 그 밖(영어 중간 지원 · 다시 풀 문제가 있는 날)은 v215 그대로.
  function replayOrCard(subject){clearReplay();if(subject==='science'&&!replaySourceState(subject))return start(subject);return replay(subject);}
  // r4(Codex 11/30 2차 ④): 추가 회차 ID = 과목 + 시작 시각 + 기기 꼬리표 — 두 기기가 같은 밀리초에 시작해도 회차 · 결과 로그 사건 · 완료 사건이 따로 남는다(서버는 사건 ID로 중복을 거른다).
  //  기본 회차 ID는 v215 그대로(과목 + 시작 시각).
  function devTag(){
    try{const s=String(PA_PROGRESS.englishFinalDeviceId()).replace(/[^A-Za-z0-9]/g,'').slice(0,8);if(s)return '-'+s;}catch(_){}
    return '-'+Math.random().toString(36).slice(2,10).padEnd(8,'0');
  }
  // 회차 번호: 기본이 1 — 이 기기의 오늘 회차와 받은 기록 · 미전송함의 오늘 완료 사건(다른 기기의 기본 포함)을 합쳐 센 수의 다음.
  //  r5(STEP399 · Codex 11/30 3차): '큰 쪽'이 아니라 합집합 — 전송 확인으로 미전송함에서 빠진 이 기기의 추가 회차와 받아 둔 다른 기기의 기본을 따로 세어, 바로 이어 누른 회차가 같은 번호가 됐다.
  function todayRoundIds(state,date){const ids=[],add=p=>{if(p&&typeof p.id==='string')ids.push(p.id);};
    if(state.__rounds&&state.__rounds.date===date)(state.__rounds.list||[]).forEach(add);if(onDay(state.__plan,date))add(state.__plan);return ids;}
  function nextRound(state,date){const ids=todayRoundIds(state,date);let n=new Set(ids).size;try{n=PA_PROGRESS.sciRounds(date,ids);}catch(_){}return Math.max(2,n+1);}
  // r5(Codex 11/30 3차): 결과 로그 문항별 상세에 남기는 실제 답한 시각(한국 시각 · 초 단위 — detail의 at=). 날짜(answered=)만으로는 자정 전후로 푼 답의 시각을 알 수 없다.
  const atKst=s=>{const t=Date.parse(s);return Number.isFinite(t)?new Date(t+9*3600000).toISOString().slice(0,19)+'+09:00':'';};
  // ── v216 X8 (나)(STEP402 · JH 11/30 — Codex 11/30 의견 · 설계안 v0.3): X8이 새로 연 탭에 한해, 그때 고르던(적던) 문항부터 전날의 끝나지 않은 추가 회차를 한 번 이어 준다 ──
  //  표시 = sw.js 확인 조각이 그 탭에 남긴 것(sessionStorage 'pa_x8_keep' = [회차 ID, 문항 ID] — 저장이 확인된 추가 회차의 고르는 중 · 적는 중 화면을 새로 열 때만).
  //  x8Keep(state): 표시의 회차가 지금도 이 기기의 끝나지 않은 '전날' 추가 회차이고 · 다음에 답할 문항이 그 문항이며 · 고른 보기(적은 글)가 저장돼 있을 때만 그 계획(읽기만).
  //   다른 탭이 그 회차를 마쳤거나 그 문항에 답했거나 고른 것을 비웠으면 null → 지금 규칙대로 닫힌다. 같은 날이면 null(고르기 화면의 'N문제 더 풀기'로 잇는 기존 길).
  //  x8Drop(): 표시를 지운다(한 번만). 지워졌는지 확인하지 못하면 false → 잇지 않는다(제출하지 않고 나간 뒤 다시 누르면 오늘 기본 5문제로 갈 수 있어야 한다).
  //  x8Seen(plan): 이 탭이 표시의 회차를 다시 열면(같은 날 'N문제 더 풀기' 포함) 표시를 지운다 — X8이 끊은 화면으로 한 번 돌아갔으면 그 뒤는 지금 규칙.
  const X8_KEEP='pa_x8_keep';
  function x8Mark(){try{const k=JSON.parse(window.sessionStorage.getItem(X8_KEEP));return Array.isArray(k)&&typeof k[0]==='string'&&typeof k[1]==='string'?k:null;}catch(_){return null;}}
  function x8Keep(state){
    const k=x8Mark(),p=state&&state.__plan;
    if(!k||!p||!p.extra||p.completed||!p.base_day||p.base_day===day()||p.id!==k[0]||!Array.isArray(p.tasks))return null;
    const t=p.tasks[(p.answers||[]).length];   // 다음에 답할 문항(restore가 여는 자리)
    if(!t||t.id!==k[1])return null;
    return (Array.isArray(t.selected)&&t.selected.length>0)||(typeof t.draft==='string'&&t.draft!=='')?p:null;
  }
  function x8Drop(){try{const s=window.sessionStorage;s.removeItem(X8_KEEP);return s.getItem(X8_KEEP)===null;}catch(_){return false;}}
  function x8Seen(p){const k=x8Mark();if(k&&p&&p.id===k[0])x8Drop();}

  return {shuffleOrder,more:startMore,replay,isReplay,clearReplay,refreshReplayButton,replaySourceState,summaryCounts,originalCounts,savePractice,savePracticeProgress,recoverPractice,sendPractice,queueSupplement,practiceLogs,practiceNotice,start,session,restore,before,after,renderMultiple,record,capture,detail,result,canSave,finalize,finishNotice,leave,showDetails,planFor,englishPlan,gradeWriting,day,read,elapsed,emphasize,photoMissing,photoRetry};
})();
