const PA_EXAM_HOME=(()=>{
  const literacy=()=>Object.fromEntries(PA_PROGRESS.literacy().map(id=>[id,true]));
  // 읽기 대상(2026-10-08 쇼츠 개편): 2026-08-30 이후 ~ 오늘의 모든 오늘의 한 장. 짝 문해력 카드 존재를 요구하지 않는다(새 카드는 3문항을 카드 안에 포함).
  function readingIds(){const today=getTodayDateStr();return (DAILY_INDEX_DATA||[]).map(x=>x.date).filter(d=>d>='2026-08-30'&&d<=today).sort();}
  // 문해력 대상: 기존 짝 카드(08-30~09-16, cards.js에 있는 날짜)만 — 기존 기록·진입 보존.
  function ids(){return readingIds().filter(d=>d<='2026-09-16'&&window.MUNHAERAK_CARDS?.[d]);}
  function readingId(){const reads=loadDailyReadIds();return readingIds().find(id=>!reads.includes(id))||null;}
  function indexReady(){return DAILY_INDEX_LOADED===true;}   // v226 r2: 글 목록(daily_index.js)을 실제로 받았는가 — 받지 못한 것과 '안 읽은 글 없음'을 구분한다
  function literacyId(){const lit=literacy();return ids().find(id=>!lit[id])||null;}
  function update(){
    PA_EXAM_SUPPORT.refreshReplayButton();
    const reading=readingId(),lit=literacyId();
    document.getElementById('exam-reading-status').textContent=!indexReady()?'글 목록 다시 불러오기':reading?'아직 읽지 않은 글 읽기':'지난 글 다시 읽기';   // v226: 안 읽은 글이 없을 때 — 누르면 읽기 화면('다 봤어요' 안내 · 지난 글)이 열린다 · r2: 글 목록을 받지 못했으면 다 읽은 것으로 보지 않는다
    document.getElementById('exam-literacy-status').textContent=lit?'아직 마치지 않은 요약 연습':'준비된 문해력 완료';
    for(const subject of ['english','science']){
      const state=PA_EXAM_SUPPORT.read(subject);
      document.getElementById(subject+'-support-status').textContent=supportTodayStatus(subject,state,PA_EXAM_SUPPORT.day());
    }
    document.getElementById('exam-home-status').textContent=supportRecordNotice();
  }
  async function refresh(){try{await loadDailyIndexJsonp();update();}catch(e){document.getElementById('exam-home-status').textContent=e.message;}}
  async function prepare(){await loadDailyIndexJsonp();PA_PROGRESS.sync();}
  // v220 오늘의 한 장 진입 확인(평소 홈·기록 없이 둘러보기 같음): 홈에서 누를 때마다 다른 기기에서 읽은 글을 먼저 받아 합친 뒤 첫 미열람 글을 연다.
  //  - 직전 30초 안에, 마지막으로 화면에 돌아온 뒤 시작한 성공 응답이 있으면 기다리지 않고 바로 연다(앱을 오래 열어 두었거나 백그라운드에서 돌아오면 다시 묻는다).
  //  - 기다리는 동안 옛 글을 띄우지 않는다. 10초가 지나면 '확인하지 못했어요', 오프라인이면 바로 '연결되어 있지 않아요' — 다시 확인하기 / 이 기기 기록으로 읽기.
  //  - 안내 화면에 머문 사이 응답이 오면 그때 연다. 홈으로 나갔거나 지난 글의 글을 연 뒤 온 응답은 화면을 바꾸지 않는다. 읽는 중인 글은 건드리지 않는다.
  //  - r2: 홈에서 누른 뒤 준비를 기다리는 사이 다른 화면으로 옮겼으면 읽기 화면으로 데려가지 않는다(홈 밖으로 옮긴 횟수 paPageSeq). 안내를 띄우면 글 자리 표(dailyViewSeq)를 받아 옛 열기가 덮지 못하게 한다.
  const FRESH_MS=30000,WAIT_MS=10000;
  let shownAt=0,gateSeq=0;
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')shownAt=Date.now();});
  window.addEventListener('pageshow',e=>{if(e.persisted)shownAt=Date.now();});
  function since(){return Math.max(shownAt,Date.now()-FRESH_MS);}
  function freshRead(){return typeof dailyReadOkAt==='number'&&dailyReadOkAt>0&&dailyReadOkAt>=since();}
  const GATE={wait:['다른 기기에서 읽은 글을 확인하고 있어요…',''],fail:['읽은 글 기록을 확인하지 못했어요.','다른 기기에서 읽은 글이 다시 나올 수 있어요.'],off:['인터넷에 연결되어 있지 않아요.','연결한 뒤 다시 확인하거나, 이 기기 기록으로 읽을 수 있어요.']};
  function gateEl(t){const g=document.getElementById('daily-read-gate');return t===gateSeq&&g&&g.dataset.t===String(t)&&document.getElementById('daily-page').classList.contains('active')?g:null;}
  function gateShow(t,state){
    const [msg,sub]=GATE[state];
    if(typeof dailyViewSeq==='number')dailyViewSeq++;
    document.getElementById('daily-today-view').innerHTML='<div class="daily-empty" id="daily-read-gate" data-t="'+t+'" data-state="'+state+'" role="status" aria-live="polite"><div>'+msg+'</div>'+(sub?'<div style="margin-top:6px;font-size:13px;color:#666;">'+sub+'</div>':'')+(state==='wait'?'':'<button type="button" class="learning-finish" onclick="PA_EXAM_HOME.retryReading()">다시 확인하기</button><button type="button" class="learning-home" onclick="PA_EXAM_HOME.readLocal()">이 기기 기록으로 읽기</button>')+'</div>';
  }
  function gateCheck(t,notBefore){
    gateShow(t,navigator.onLine===false?'off':'wait');
    const timer=setTimeout(()=>{const g=gateEl(t);if(g&&g.dataset.state==='wait')gateShow(t,navigator.onLine===false?'off':'fail');},WAIT_MS);
    syncDailyReadFromServer(notBefore).then(ok=>{
      clearTimeout(timer);const g=gateEl(t);if(!g)return;
      if(ok)return loadDailyToday({synced:true,guard:()=>!!gateEl(t)});
      if(g.dataset.state==='wait')gateShow(t,navigator.onLine===false?'off':'fail');
    }).catch(e=>console.warn('[daily-read-gate]',e&&e.message));
  }
  function gateStart(){
    const t=++gateSeq,today=getTodayDateStr();
    currentSubject='daily';
    document.querySelector('.header-title').textContent='오늘의 한 장';
    document.getElementById('daily-header-date').textContent=today+' ('+getWeekdayKo(today)+')';
    showPage('daily-page');showDailyTab('today');
    gateCheck(t,since());
    void loadDailyArchive();
  }
  // v226: 안 읽은 글이 없어도 읽기 화면을 연다 — '한 장' 탭에 '다 봤어요' 안내, '지난 글' 탭에서 읽은 글 다시 읽기 · 다시 풀기. (전에는 홈에 머물러 지난 글로 들어갈 길이 없었다.)
  //  이때는 진입 확인(공유 읽음 기록을 기다리는 안내)을 거치지 않는다 — 공유 기록은 읽음을 더할 뿐이라 안 읽은 글이 새로 생기지 않는다. 읽음 기록은 화면을 연 뒤 뒤에서 받아 지난 글 목록에 합친다(v220 r2).
  function enter(){const id=readingId();if(!id){update();selectSubject('daily');return;}if(freshRead()){selectSubject('daily');return;}gateStart();}
  // v226 r2: 글 목록을 받지 못했을 때 — '다 봤어요'나 빈 지난 글로 보내지 않고, 읽기 화면에 '글 목록을 불러오지 못했어요'와 다시 불러오기를 보인다(안내 글 · 버튼은 index.html renderDailyIndexFail).
  //  - 다시 불러오기(retryIndex): 불러오는 중 → 받으면 평소처럼 연다(enter). 지난 글 탭에서 눌렀으면 그 탭에 머문다. 그사이 홈 · 다른 화면으로 옮겼으면 화면을 바꾸지 않는다.
  //  - 늦게 온 응답(indexArrived): 홈 상태 글만 새로 하고, 안내에 머물러 있을 때만 이어서 연다.
  let indexRetry=null;
  function indexFailShow(state){gateSeq++;if(typeof dailyViewSeq==='number')dailyViewSeq++;renderDailyIndexFail(state);}
  function indexFailStart(){
    const today=getTodayDateStr();
    currentSubject='daily';
    document.querySelector('.header-title').textContent='오늘의 한 장';
    document.getElementById('daily-header-date').textContent=today+' ('+getWeekdayKo(today)+')';
    showPage('daily-page');showDailyTab('today');
    indexFailShow('fail');
  }
  function onIndexNotice(){return document.getElementById('daily-page').classList.contains('active')&&!!document.querySelector('#daily-today-view .daily-index-fail');}
  function retryIndex(){
    if(indexRetry)return indexRetry;
    if(!onIndexNotice())return Promise.resolve();
    const arch=document.getElementById('daily-tab-archive').classList.contains('active'),seq=window.paPageSeq||0;
    indexFailShow('wait');
    indexRetry=loadDailyIndexJsonp().then(()=>{
      if((window.paPageSeq||0)!==seq||!onIndexNotice()){update();return;}
      if(!indexReady()){indexFailShow('fail');return;}
      enter();if(arch)showDailyTab('archive');
    }).catch(e=>console.warn('[daily-index]',e&&e.message)).finally(()=>{indexRetry=null;});
    return indexRetry;
  }
  function indexArrived(){try{update();}catch(_){}if(onIndexNotice())retryIndex();}
  async function openReading(){try{const seq=window.paPageSeq||0;await prepare();if((window.paPageSeq||0)!==seq||!document.getElementById('home-page')?.classList.contains('active'))return;if(!indexReady()){update();indexFailStart();return;}enter();}catch(e){document.getElementById('exam-home-status').textContent=e.message;}}
  function retryReading(){if(document.getElementById('daily-read-gate'))gateCheck(++gateSeq,Infinity);}   // r2: Infinity = 진행 중 요청과 무관하게 새로 묻는다(시계 해상도·고정 시계에서도)
  function readLocal(){if(!document.getElementById('daily-read-gate'))return;gateSeq++;loadDailyToday().catch(e=>console.warn('[daily-read-gate]',e&&e.message));}
  async function openLiteracy(){try{await prepare();const id=literacyId();if(!id){update();return;}location.href=getMunhaerakCardHref(id);}catch(e){document.getElementById('exam-home-status').textContent=e.message;}}
  // init already loads the index; wait for load completion before our status refresh.
  window.addEventListener('load',()=>setTimeout(()=>refresh(),250));
  window.addEventListener('storage',()=>refresh());
  return {pair:readingId,readingId,literacyId,refresh,openReading,openLiteracy,ids,readingIds,retryReading,readLocal,retryIndex,indexArrived};
})();
