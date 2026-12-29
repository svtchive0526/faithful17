/* SHINDO V433 — deceased characters never gain or lose affinity; dim deceased inventory cards. */
(()=>{
 'use strict';
 const panel=document.getElementById('shindo-phone-panel');
 const drawer=document.getElementById('shindo-phone-drawer');
 if(!panel||!drawer)return;
 const HISTORY='shindo_play_history_v107';
 const AFFINITY='shindo_affinity_v107';
 // Keep this logical key identical in both modes: faithful17-storage-v816.js
 // scopes all non-gallery keys (including save snapshots) to the active run.
 const AFFINITY_HISTORY='shindo_affinity_history_v1';
 const affinityModeLabel=()=>window.SHINDO_lightSession?.active?'라이트 모드':'일반 모드';
 function recordAffinityChanges(before,after,names,kind,label,day){
  if(!affinityNoticesReady)return;
  const records=load(AFFINITY_HISTORY,[]);if(!Array.isArray(records))return;
  for(const name of names){const from=Number(before[name])||0,to=Number(after[name])||0;if(from!==to)records.push({name,day:Number(day)||Number(localStorage.getItem(HISTORY_DAY))||null,kind,label,before:from,after:to,delta:to-from});}
  save(AFFINITY_HISTORY,records);
 }
 function recordAffinityLock(name,locked,label,day){
  if(!affinityNoticesReady||!PEOPLE.some(p=>p[0]===name))return;
  const records=load(AFFINITY_HISTORY,[]);if(!Array.isArray(records))return;
  const score=Number(getAffinity()[name])||0;
  records.push({name,day:Number(day)||Number(localStorage.getItem(HISTORY_DAY))||null,kind:locked?'lock':'unlock',label,before:score,after:score,delta:0});
  save(AFFINITY_HISTORY,records);
 }
 window.SHINDO_recordAffinityLock=recordAffinityLock;
 const AFFINITY_EVENTS='shindo_affinity_events_v111';
 const EVIDENCE='shindo_evidence_items_v105';
 const SUB_ITEMS='shindo_sub_items_v474';
 // V470: Yellow key is a story-only flag, not a collectible inventory entry.
 // Migrate old V466-V469 saves without erasing any other evidence or key possession flag.
 try{
  const legacy=JSON.parse(localStorage.getItem(EVIDENCE)||'[]');
  if(Array.isArray(legacy)&&legacy.includes('yellow-key')){
   localStorage.setItem(EVIDENCE,JSON.stringify(legacy.filter(id=>id!=='yellow-key')));
  }
 }catch(_){}
 const MET='shindo_met_characters_v108';
 const HISTORY_DAY='shindo_current_story_day_v109';
 const AFFINITY_UNREAD='shindo_affinity_unread_v125';
 const CHARACTER_STATUS='shindo_character_status_v299';
 const AFFINITY_BLINK_MS=1100;
 const AFFINITY_BLINK_COUNT=5;
 const affinityNoticeTimers=new Map();
 // V128: notices are temporary. Discard persistent unread state from V125-V127.
 try{localStorage.removeItem(AFFINITY_UNREAD)}catch(_){}
 // Only runtime changes trigger a notice; migration/repair at startup never does.
 let affinityNoticesReady=false;
 const PEOPLE=[
  ['승철','profile-seungcheol.png'],['정한','profile-jeonghan.png'],['조슈아','profile-joshua.png'],
  ['준휘','profile-junhui.png'],['순영','profile-soonyoung.png'],['원우','profile-wonwoo.png'],
  ['지훈','profile-jihoon.png'],['명호','profile-minghao.png'],['민규','profile-mingyu.png'],
  ['석민','profile-seokmin.png'],['승관','profile-seungkwan.png'],['한솔','profile-hansol.png'],['찬','profile-chan.png']
 ];
 const LEGACY_KNOWN={
  '한솔':'shindo_hansol_known_v99','석민':'shindo_seokmin_known_v99','찬':'shindo_chan_known_v99',
  '순영':'shindo_soonyoung_known_v105','명호':'shindo_minghao_known_v105'
 };
 // V556: Hansol identity is separate from the hidden affinity score. Older
 // saves can only promote a legacy unlock when a corresponding authored
 // encounter route was actually selected; a team reward is never evidence.
 const V556_HANSOL_MET='shindo_hansol_encounter_v556';
 function v556LegacyHansolEncounter(){
  const known=localStorage.getItem(LEGACY_KNOWN['한솔'])==='1'||(Array.isArray(load(MET,[]))&&load(MET,[]).includes('한솔'));
  if(!known)return false;
  const visits=load('shindo_morning_subactivity_visits_v422',{});
  const history=load(HISTORY,[]);
  const visited=(key,label)=> (Array.isArray(visits?.[key])&&visits[key].some(day=>Number.isInteger(day)&&day>=2&&day<=13))||
   (Array.isArray(history)&&history.some(r=>r?.type==='선택'&&r.label===label&&Number(r.day)>=2&&Number(r.day)<=13));
  const prayer=visited('prayer:1','기도관 활동: 단상 위 청소')||
   (localStorage.getItem('shindo_day2_morning')==='기도관'&&localStorage.getItem('shindo_prayer_branch_v99')==='1');
  const complete=Number(localStorage.getItem('shindo_minghao_special_complete_day_v427'));
  const art=(Number.isInteger(complete)&&complete>=2&&complete<=13)||
   (localStorage.getItem('shindo_art_branch_v105')==='4'&&visited('art:2','예술당 활동: 캔버스 옮기기'));
  return prayer||art;
 }
 function v556IsHansolMet(){
  const stored=localStorage.getItem(V556_HANSOL_MET);
  if(stored==='1'||stored==='0')return stored==='1';
  const known=v556LegacyHansolEncounter();
  localStorage.setItem(V556_HANSOL_MET,known?'1':'0');
  // Do not reset affinity, the event ledger, death status, or other identities.
  if(!known){
   localStorage.removeItem(LEGACY_KNOWN['한솔']);
   const seen=load(MET,[]);if(Array.isArray(seen)&&seen.includes('한솔'))save(MET,seen.filter(n=>n!=='한솔'));
  }
  return known;
 }
 window.SHINDO_isHansolMetV556=v556IsHansolMet;
 function isMet(name){
  const test=window.SHINDO_testMetV637?.(name);if(typeof test==='boolean')return test;
  if(name==='한솔')return v556IsHansolMet();
  if(name==='조슈아'&&typeof window.SHINDO_recoverJoshuaV608==='function')return window.SHINDO_recoverJoshuaV608()===true;
  if(name==='조슈아'&&localStorage.getItem('shindo_joshua_known_v160')==='1')return true;
  if(load(MET,[]).includes(name))return true;
  if(LEGACY_KNOWN[name]&&localStorage.getItem(LEGACY_KNOWN[name])==='1')return true;
  // The initial encounter and name introductions are in the linear prologue.
  // Do not infer encounters in branching chapters from the global scene index.
  return window.SHINDO_prologueKnownV637?.(name)===true;
 }
 window.SHINDO_markCharacterMet=(name)=>{
  if(!PEOPLE.some(p=>p[0]===name)||(name==='한솔'&&!v556IsHansolMet()))return;
  const seen=load(MET,[]);if(!Array.isArray(seen)||seen.includes(name))return;
  seen.push(name);save(MET,seen);
  document.dispatchEvent(new Event('shindo-inventory-change'));
 };
 // V446: The item labels, detail text, and artwork keys are taken from the
 // corresponding acquisition scenes; saved inventories store these IDs only.
 const evidenceInfo={
  'torn-note-2':{name:'찢어진쪽지2',description:'어제 습득한 쪽지의 나머지 반 쪽이다.',image:'torn-note-2'},
  'complete-note':{name:'완성된쪽지',description:'쪽지 양쪽을 모두 다 모았다.\n이제 해독할 수 있을지도.',image:'complete-note'},
  'torn-note-1':{name:'찢어진쪽지1',description:'쪽지가 반쪽으로 찢어져있다.\n뭘 의미하는 걸까?',image:'torn-note-1'},
  'destroyed-document-1':{name:'파기된 문서1',description:'신도들의 기부 이력이다. 이 명단에 있는 이름은 거주지에 없는 사람들의 이름같다.',image:'destroyed-document-1'},
  'destroyed-document-2':{name:'파기된 문서2',description:'마을의 내부 지도다. 밖으로 이어지는 길마다 전부 X자가 쳐진 채다.',image:'destroyed-document-2'},
  'destroyed-document-3':{name:'파기된 문서3',description:'누군가의 일기. 심하게 훼손되어 읽을 수 있는 페이지가 거의 없다.',image:'destroyed-document-3'},
  'destroyed-document-4':{name:'파기된 문서4',description:'카밀레교의 교리에 대한 내용이지만 현재의 교리와 조금 다른 부분이 있다.',image:'destroyed-document-4'},
  'escape-route':{name:'탈출로',description:'믿기지 않겠지만, 탈출로처럼 생겼다. 누군가 도망치려 했던걸까?',image:'escape-route'},
  'missing-bracelet':{name:'실종자의 팔찌',description:'제보자 동생의 팔찌다. 분명한 증거품이 되어줄 터이다.',image:'missing-bracelet'},
  'believer-register':{name:'신도관리명부',description:'신도 명부와 절대 복종을 강요하는 불공정 서약서다.',image:'believer-register'},
  'accounting-ledger':{name:'회계장부',description:'회계 및 송금 내역에 실종자(공양 희생자)들의 인적 사항이 있다.',image:'accounting-ledger'},
  'escape-package':{name:'탈출패키지',description:'누군가가 탈출하려고 꾸려둔 패키지다. 손전등, 장갑, 단 간식거리, 포켓나이프, 나침반이 들어있다.',image:'escape-package'},
  'burner-phone':{name:'공기계',description:"내부 고발자를 공양자로 지정하고, 교주->사제 상명하복으로 전달되는 지시사항 메시지가 남아있다.",image:'burner-phone'},
  'leader-room-recording':{name:'교주실 대화 녹음 기록',description:"교주실에 잠입했다가 녹음한 사제들과 조슈아의 대화 녹음 기록.\n조슈아가 교주라는 사실과 그들이 이 곳을 떠날 것이라는 증거가 담겨 있다.",image:'leader-room-recording'}
 };
 const subInfo={
  "counseling-log":{"name":"상담일지","image":"counseling-log","description":"신도들의 상담일지다.\n대부분 신앙과 교리에 대한 상담이다."},
  "movie-poster-file":{"name":"포스터가 수집된 파일","image":"movie-poster-file","description":"각종 영화 포스터가 수집된 파일이다.\n파일 표지에 분홍색과 민트색이 어우러진 빈티지 스타일의 토스트 그림의 스티커가 붙어있다."},
  "vintage-sticker":{"name":"빈티지 스타일의 스티커","image":"vintage-sticker","description":"토스트 그림의 스티커 두장이다.\n분홍색과 민트색이 어우러진 빈티지 스타일의 그림이다."},
  "picture-diary":{"name":"그림일기","image":"picture-diary.webp","description":"굉장히 오래 되어보이는 그림일기다.\n앞 부분과 뒷부분은 통채로 찢겨져 나가 표지조차 남아있지 않다."},
  "burner-phone-messages":{"name":"공기계의 문자 내역","image":"burner-phone","description":"더 과거의 내역을 뒤져보니...\n원우 사제가 교주에게 직접 건의한다는 내용의 문자가 있다."},
  "priest-ordination-video":{"name":"사제 서임식 후의 영상","image":"priest-ordination-video.webp","description":"교주의 방에서 숨어있다가 발견한 영상물이다.\n10대쯤 되어보이는 남자아이의 인터뷰 영상이다."},
  'old-notebook':{image:'old-notebook',name:'누군가의 낡은 수첩',description:"스프링으로 제본된 손바닥만한 낡은 수첩이다.\n나도 초등학생 쯤에는 이런 걸 썼던 것 같기도."}};
 function load(k,fallback){try{const v=JSON.parse(localStorage.getItem(k));return v===null?fallback:v}catch(_){return fallback}}
 function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(_){}}
 // V433: Character death is a shared state across all 13 characters.
 // Keep '실종' separate from confirmed death, and do not treat ordinary
 // affinity locks as death. The existing Mingyu route already writes this key.
 function isDeceased(name){
  const statuses=load(CHARACTER_STATUS,{});
  if(!statuses||typeof statuses!=='object'||Array.isArray(statuses))return false;
  const state=String(statuses[name]??'').trim().toLowerCase();
  return state==='사망'||state==='dead'||state==='deceased';
 }
 window.SHINDO_isCharacterDeceased=(name)=>PEOPLE.some(p=>p[0]===name)&&isDeceased(name);
 // Future character routes may call this central status writer instead of
 // duplicating Mingyu's storage/refresh logic.
 window.SHINDO_markCharacterDead=(name)=>{
  if(name==='원우'||!PEOPLE.some(p=>p[0]===name))return false;
  const stored=load(CHARACTER_STATUS,{});
  const statuses=stored&&typeof stored==='object'&&!Array.isArray(stored)?stored:{};
  if(isDeceased(name))return true;
  statuses[name]='사망';save(CHARACTER_STATUS,statuses);
  document.dispatchEvent(new Event('shindo-inventory-change'));
  return true;
 };
 function getUnread(){
  const value=load(AFFINITY_UNREAD,[]);
  return Array.isArray(value)?value.filter(name=>PEOPLE.some(p=>p[0]===name)&&(name!=='한솔'||isMet(name))):[];
 }
 function addUnread(names){
  if(!affinityNoticesReady || !names.length)return;
  const unread=new Set(getUnread());
  let changed=false;
  names.forEach(name=>{
   if(!PEOPLE.some(p=>p[0]===name)||(name==='한솔'&&!isMet(name)))return;
   unread.add(name);changed=true;
   const prior=affinityNoticeTimers.get(name);
   if(prior)clearTimeout(prior);
   const timer=setTimeout(()=>{affinityNoticeTimers.delete(name);acknowledgeAffinity(name)},AFFINITY_BLINK_MS*AFFINITY_BLINK_COUNT);
   affinityNoticeTimers.set(name,timer);
  });
  if(changed){save(AFFINITY_UNREAD,[...unread]);document.dispatchEvent(new Event('shindo-inventory-change'))}
 }
 function acknowledgeAffinity(name){
  const prior=affinityNoticeTimers.get(name);
  if(prior){clearTimeout(prior);affinityNoticeTimers.delete(name)}
  const unread=getUnread();
  if(!unread.includes(name))return;
  save(AFFINITY_UNREAD,unread.filter(n=>n!==name));
  render();
 }
 function refreshUnreadIndicators(){
  const any=getUnread().length>0;
  document.getElementById('shindo-phone-toggle')?.classList.toggle('shindo-affinity-unread',any);
  panel.querySelector('[data-tab="people"]')?.classList.toggle('shindo-affinity-unread',any);
 }
 // Story runtime supplies the day; old records are migrated only where their labels are unambiguous.
 window.SHINDO_addPlayRecord=(type,label,day,transcriptLabel)=>{
  if(!type||!label)return;
   if(type==='선택')window.SHINDO_v4974Choice?.(transcriptLabel||label,day);
  const records=load(HISTORY,[]);if(!Array.isArray(records))return;
  const resolvedDay=Number(day)||Number(localStorage.getItem(HISTORY_DAY))||null;
  const id=(resolvedDay||'unknown')+'|'+type+'|'+label;
  if(records.some(r=>r.id===id||(r.type===type&&r.label===label&&(!r.day||r.day===resolvedDay))))return;
  records.push({id,type,label,day:resolvedDay,date:new Date().toISOString()});
  save(HISTORY,records.slice(-400));
  document.dispatchEvent(new Event('shindo-inventory-change'));
 };
 // Confirmed affiliation and location rosters. Values are NOT inferred from character introductions.
 const GROUPS={
  '신도':['승철','민규','지훈','찬'],
  '사제':['조슈아','원우','명호','준휘','한솔'],
  '경찰':['정한','승관','석민','순영']
 };
 const LEGACY_ROOMS={
  '기도관':['한솔','승철','석민','찬'],
  '예술당':['순영','명호'],
  // V424: Selecting the living quarters always gives Jeonghan +5 once per day.
  '생활관':['정한']
 };
 const LEGACY_PERSON_EVENTS={
  '기도관 활동: 단상 위 청소':'한솔',
  '기도관 활동: 자는 사람 깨우기':'승철',
  '기도관 활동: 성경 한 장 넘기기':'석민',
  '기도관 활동: 청소 돕기':'찬',
  '예술당 활동: 호랑이 그림 보기':'순영',
  '예술당 활동: 캔버스 옮기기':'명호',
  '생활관 활동: 빨래 수거':'민규',
  // V424: This is the ordinary per-visit +15; police contacts add OTHER people.
  '생활관 활동: ??의 방에서 대화':'정한',
  '생활관 활동: 은재의 방에서 대화':'정한'
 };
 // V501: confirmed morning activity rules. Legacy repair mappings above
 // are retained only for pre-existing historical repair; do not backfill
 // newly introduced rewards from an incomplete past ledger.
 const ROOMS={
  '기도관':['한솔','승철','석민','찬'],
  '예술당':['순영','명호'],
  '생활관':['정한','지훈','민규'],
  '본당':['조슈아','승관'],
  '고해소':['원우'],
  '공양실':['준휘']
 };
 const PERSON_EVENTS={...LEGACY_PERSON_EVENTS,
  '생활관 활동: 말 걸기':'지훈',
  '본당 탐색: 사무실':'조슈아',
  '본당 탐색: 도서실':'승관'
 };
 function morningRoomChanges(label,day,legacy=false){
  const roster=(legacy?LEGACY_ROOMS:ROOMS)[label];
  if(!Array.isArray(roster))return null;
  return roster.filter(name=>label!=='본당'||name!=='승관'||day>=3)
   .map(name=>[name,!legacy&&(label==='고해소'||label==='공양실')?20:5]);
 }
 function morningPerson(label,day,legacy=false){
  if(label==='본당 탐색: 도서실'&&day<3)return null;
  return (legacy?LEGACY_PERSON_EVENTS:PERSON_EVENTS)[label]||null;
 }
 function morningAffinityLocked(name){
  return load('shindo_affinity_locks_v222',{})?.[name]===true||
   (name==='준휘'&&localStorage.getItem('shindo_junhui_affinity_locked_v205')==='1');
 }
 // All participants start at zero except Joshua. Do not wipe existing scores on upgrades.
 function getAffinity(){const result=load(AFFINITY,{});if(!result||typeof result!=='object'||Array.isArray(result))return {};
  if(!Object.prototype.hasOwnProperty.call(result,'조슈아'))result['조슈아']=100;
  return result;
 }
 function v514SeokminFrozen(name){return name==='석민'&&localStorage.getItem('shindo_v514_seokmin_failed')==='1';}
 function updateAffinity(person,score,context={}){if(isDeceased(person)||v514SeokminFrozen(person))return;const values=getAffinity();const before=Number(values[person])||0;const after=Math.max(0,Math.min(100,Math.round(Number(score)||0)));values[person]=after;save(AFFINITY,values);if(before!==after){recordAffinityChanges({[person]:before},{[person]:after},[person],context.kind||'story',context.label||'스토리 진행',context.day);addUnread([person])}}
 window.SHINDO_setAffinity=(person,score,context)=>{if(!PEOPLE.some(p=>p[0]===person))return;updateAffinity(person,score,context);document.dispatchEvent(new Event('shindo-inventory-change'))};
 // Each authored event may be granted only once per day, even after a reload or revisit.
 // All negative values are clamped at zero; positive values at 100.
 // V895: compute on a detached inventory snapshot. Only grantAffinity commits it.
 function v895AffinityPlan(kind,label,day=2,legacy=false){
  const d=Math.max(1,Math.floor(Number(day)||2));
  let changes=null, eventId=null;
  if(kind==='prayer'){
   if(label!=='참석'&&label!=='불참')return false;
   eventId=d+'|새벽기도';
   const sign=label==='참석'?1:-1;
   changes=[...GROUPS['신도'].map(name=>[name,5*sign]),...GROUPS['사제'].map(name=>[name,5*sign]),...GROUPS['경찰'].map(name=>[name,-5*sign])];
  }else if(kind==='day4-sleep'||kind==='sleep'){
   // V428: The same sleep reward applies once per story day on every available afternoon.
   // Keep V409's original Day-4 ledger ID for backwards compatibility.
   if(label!=='그냥 자자')return false;
   eventId=d+'|저녁 활동|그냥 자자';
   changes=[...GROUPS['경찰'].map(name=>[name,-10]),
    ...GROUPS['사제'].map(name=>[name,10]),
    ...GROUPS['신도'].map(name=>[name,5])];
  }else if(kind==='afternoon'&&['쓰레기장 수색','분리수거함 수색','소각로 청소','본당 도서실 수사','본당 사무실 수사','고해소 탐색','교주실 탐색','탈출 시도'].includes(label)){
   // V511: one committed non-sleep activity award per actual story day.
   if(d<2||d>13)return false;
   eventId=d+'|저녁 활동|조사';
   changes=[...GROUPS['경찰'].map(name=>[name,10]),
    ...GROUPS['사제'].map(name=>[name,-10]),
    ...GROUPS['신도'].map(name=>[name,-5])];
  }else if(kind==='afternoon'){
   // V445: First meeting (+10) applies in either branch. Disclosing journalist
   // identity is a separate, once-only +10, and never consumes the meeting award.
   if(d!==2)return false;
   if(label==='승관 첫 만남'){
    eventId='2|오후|승관 첫 만남';
    changes=[['승관',10]];
   }else if(label==='승관 기자 신분 공개'){
    eventId='2|오후|승관 기자 신분 공개';
    changes=[['승관',10]];
   }else return false;
  }else if(kind==='eunjae-police-visit'){
   // V424: The police-contact *special* award must never replace or duplicate
   // the basic Jeonghan +15 for talking in the room. Only the extra character
   // is awarded at the 1st/3rd police-contact visit, once for each ordinal.
   if(label!=='1'&&label!=='3')return false;
   eventId=d+'|은재경찰방문|'+label;
   changes=label==='1'?[['순영',15]]:[['승관',15]];
  }else if(kind==='room'){
   changes=morningRoomChanges(label,d,legacy);if(!changes)return false;
   eventId=d+'|장소|'+label;
  }else if(kind==='person'){
   const person=morningPerson(label,d,legacy);if(!person)return false;
   // Both the pre-contact and post-contact labels name the SAME activity.
   // A day cannot grant Jeonghan's +15 twice by switching the displayed name.
   const canonical=(label==='생활관 활동: 은재의 방에서 대화')?'생활관 활동: ??의 방에서 대화':label;
   eventId=d+'|개별|'+canonical;
   changes=[[person,15]];
  }else return false;
  const ledger=load(AFFINITY_EVENTS,[]);if(!Array.isArray(ledger))return false;
  if(ledger.includes(eventId))return false;
  // Sleep and investigation are mutually exclusive daily team rewards.
  const teamEvening=eventId===d+'|저녁 활동|조사'||eventId===d+'|저녁 활동|그냥 자자';
  if(teamEvening&&(ledger.includes(d+'|저녁 활동|조사')||ledger.includes(d+'|저녁 활동|그냥 자자')))return false;
  if(kind==='eunjae-police-visit'&&ledger.some(id=>typeof id==='string'&&id.endsWith('|은재경찰방문|'+label)))return false;
  const values=getAffinity();
  const changed=[];
  for(const [name,delta] of changes){
   // Confirmed death freezes the exact saved score, including negative awards.
   if(isDeceased(name)||v514SeokminFrozen(name))continue;
   if((teamEvening||kind==='room'||kind==='person'||kind==='eunjae-police-visit')&&morningAffinityLocked(name))continue;
   if(name==='민규'){const locks=load('shindo_affinity_locks_v222',{});if(locks?.[name])continue;}
   const before=Number(values[name])||0;
   const after=Math.max(0,Math.min(100,Math.round(before+delta)));
   values[name]=after;
   if(after!==before)changed.push(name);
  }
  return {values,ledger,eventId,changed};
 }
 if(window.SHINDO_lightSession?.active)window.SHINDO_lightHansolKnown=()=>{
  const stored=localStorage.getItem(V556_HANSOL_MET);
  return stored==='1'||(stored!=='0'&&v556LegacyHansolEncounter());
 };
 if(window.SHINDO_lightSession?.active)window.SHINDO_lightAffinity=(day,dawn)=>{
  // All eligible afternoon searches share the same daily award.
  const first=dawn?v895AffinityPlan('prayer','참석',day):v895AffinityPlan('sleep','그냥 자자',day);
  const second=dawn?v895AffinityPlan('prayer','불참',day):v895AffinityPlan('afternoon','분리수거함 수색',day);
  return {current:getAffinity(),first:first?.values,second:second?.values};
 };
 function grantAffinity(kind,label,day=2,legacy=false){
  const plan=v895AffinityPlan(kind,label,day,legacy);
  if(!plan)return false;
  const {values,ledger,eventId,changed}=plan;
   const before=getAffinity();
  // Preserve the completed-event marker as part of the same synchronous operation.
  save(AFFINITY,values);ledger.push(eventId);save(AFFINITY_EVENTS,ledger);
  if(!legacy&&(kind==='room'||kind==='person'))localStorage.setItem('shindo_morning_affinity_rules_v501','1');
  recordAffinityChanges(before,values,changed,kind,label,day);
  addUnread(changed);
  document.dispatchEvent(new Event('shindo-inventory-change'));
  return true;
 }
 window.SHINDO_applyAffinityEvent=grantAffinity;
 // Read-only prediction uses exactly the same cap, ledger and lock checks as a committed award.
 window.SHINDO_previewAffinityEvent=(kind,label,day)=>v895AffinityPlan(kind,label,day)?.values||getAffinity();
 if(typeof window.SHINDO_lockAffinity!=='function')window.SHINDO_lockAffinity=(person,label,day)=>{if(!PEOPLE.some(p=>p[0]===person))return;const locks=load('shindo_affinity_locks_v222',{});const changed=locks[person]!==true;locks[person]=true;save('shindo_affinity_locks_v222',locks);if(changed)recordAffinityLock(person,true,label||'스토리 진행',day);document.dispatchEvent(new Event('shindo-inventory-change'))};
  // V424: V423 already paid Jeonghan +15 inside each police award.
  // When upgrading, classify those paid +15 credits as the *ordinary* room
  // conversation event, without adding points or making them collectible again.
  // Newly created V424 police awards always carry the ordinary event too.
  function v424MigratePreviouslyPaidJeonghan(){
   const ledger=load(AFFINITY_EVENTS,[]);if(!Array.isArray(ledger))return;
   let changed=false;
   for(const id of [...ledger]){
    if(typeof id!=='string')continue;
    const match=/^(\d+)\|은재경찰방문\|[13]$/.exec(id);
    if(!match)continue;
    const canonical=match[1]+'|개별|생활관 활동: ??의 방에서 대화';
    if(ledger.includes(canonical))continue;
    ledger.push(canonical);changed=true;
   }
   if(changed)save(AFFINITY_EVENTS,ledger);
  }
  if(!sessionStorage.getItem('svter_v4973_resume'))v424MigratePreviouslyPaidJeonghan();
 // Repair existing V107-V110 saves using only recorded, actually selected actions.
 // Inferred progress positions are NOT sufficient evidence for an affinity grant.
 function restoreAffinityFromHistory(){
  const records=load(HISTORY,[]);const seen=new Set();
  // V428: older migration must NOT award a Day-2 event from a later-day visit.
  if(Array.isArray(records))for(const r of records){
   if(Number(r?.day)===2&&typeof r?.label==='string')seen.add(r.label);
  }
  const legacy=(key,mapper)=>{const v=localStorage.getItem(key);if(v!==null){const val=mapper(v);if(val)seen.add(val)}};
  legacy('shindo_day2_prayer',v=>({'1':'새벽기도: 새벽기도에 참석한다','2':'새벽기도: 새벽기도에 참석하지 않는다'})[v]);
  legacy('shindo_day2_morning',v=>'오전 활동 장소: '+v);
  legacy('shindo_prayer_branch_v99',v=>({'1':'기도관 활동: 단상 위 청소','2':'기도관 활동: 자는 사람 깨우기','3':'기도관 활동: 성경 한 장 넘기기','4':'기도관 활동: 청소 돕기'})[v]);
  legacy('shindo_art_branch_v105',v=>({'1':'예술당 활동: 호랑이 그림 보기','2':'예술당 활동: 캔버스 옮기기','3':'예술당 활동: 예술당 조사하기'})[v]);
  for(const label of seen){
   if(label.includes('새벽기도')){
    if(/불참|않는다/.test(label))grantAffinity('prayer','불참',2);
    else if(/참석/.test(label))grantAffinity('prayer','참석',2);
   }
   if(label.startsWith('오전 활동 장소: '))grantAffinity('room',label.slice('오전 활동 장소: '.length),2,true);
   // The legacy migration has no trustworthy per-day visit attribution for
   // living-quarters conversations. Do not invent a Day-2 visit from a
   // Day-3+ record; only actual clicks and V423 paid credits are migrated.
   if(LEGACY_PERSON_EVENTS[label] && !label.startsWith('생활관 활동:')){
    const room=label.startsWith('기도관')?'기도관':'예술당';
    // Room visit is implied by an authored individual selection.
    grantAffinity('room',room,2,true);
    grantAffinity('person',label,2,true);
   }
  }
 }
 if(!sessionStorage.getItem('svter_v4973_resume')&&localStorage.getItem('shindo_morning_affinity_rules_v501')!=='1')restoreAffinityFromHistory();
 // V445: The disclosure choice was already recorded by the story in V444,
 // but older inventory code ignored its +10 event. Repair ONLY an explicit
 // saved disclosure choice; never infer it from knowing or meeting police.
 function v445RepairSavedSeungkwanDisclosure(){
  const ledger=load(AFFINITY_EVENTS,[]);
  if(!Array.isArray(ledger)||ledger.includes('2|오후|승관 기자 신분 공개'))return;
  const records=load(HISTORY,[]);
  const disclosedByHistory=Array.isArray(records)&&records.some(r=>
   r&&r.type==='선택'&&r.label==='2일차 저녁 승관: 말한다');
  const disclosedByChoice=localStorage.getItem('shindo_seungkwan_truth_branch_v177')==='1';
  if(disclosedByHistory||disclosedByChoice){
   grantAffinity('afternoon','승관 기자 신분 공개',2);
  }
 }
 if(!sessionStorage.getItem('svter_v4973_resume'))v445RepairSavedSeungkwanDisclosure();
 // V113: Older saves may contain a completed room event without every
 // participant's corresponding +5 in the saved aggregate. Recalculate the
 // minimum earned affinity from the chronological, once-only event ledger.
 // Never reset a score or add the same entrance bonus a second time.
 function reconcileRoomBonuses(){
  const ledger=load(AFFINITY_EVENTS,[]);
  if(!Array.isArray(ledger)||!ledger.some(id=>typeof id==='string'&&id.includes('|장소|')))return;
  // V511: old minimum-score reconstruction cannot safely reconstruct new deductions.
  if(ledger.some(id=>typeof id==='string'&&id.endsWith('|저녁 활동|조사')))return;
  const expected={'조슈아':100};
  let hasRoom=false;
  for(const id of ledger){
   if(typeof id!=='string')continue;
   const parts=id.split('|');
   if(parts.length<2)continue;
   let changes=[];
   if(parts[1]==='새벽기도'){
    // The original event ledger records the prayer choice only through the
    // saved player history. Its absence should not invent a choice.
    // V447: Reconstruct each morning from THAT day's recorded outcome.
    // The old generic Day-2 fallback could wrongly credit Seungcheol (+5)
    // while a later-day offering was being loaded/replayed.
    const day=Number(parts[0]);
    if(!Number.isInteger(day)||day<2||day>13)continue;
    const records=load(HISTORY,[]);
    const prayerRecord=Array.isArray(records)?records.find(r=>Number(r?.day)===day&&typeof r?.label==='string'&&r.label.includes('새벽기도')):null;
    let selected=prayerRecord?.label||'';
    if(!selected){
     if(day===2){
      const v=localStorage.getItem('shindo_day2_prayer');
      selected=v==='1'?'참석':v==='2'?'불참':'';
     }else if(day===3||day===4){
      const v=localStorage.getItem(day===3?'shindo_day3_prayer_result_v215':'shindo_day4_prayer_result_v312');
      selected=v==='참석'||v==='불참'?v:'';
     }
    }
    // No verified choice for this day: do not manufacture an affinity award.
    if(!selected)continue;
    const sign=/불참|않는다/.test(selected)?-1:1;
    changes=[...GROUPS['신도'].map(n=>[n,5*sign]),...GROUPS['사제'].map(n=>[n,5*sign]),...GROUPS['경찰'].map(n=>[n,-5*sign])];
   }else if(parts[1]==='저녁 활동'&&parts.slice(2).join('|')==='그냥 자자'){
    // V428: replay every day's sleep effect in the inventory repair pass.
    // Otherwise older positive room credits could restore the deducted points on reload.
    changes=[...GROUPS['경찰'].map(name=>[name,-10]),
     ...GROUPS['사제'].map(name=>[name,10]),
     ...GROUPS['신도'].map(name=>[name,5])];
   }else if(parts[1]==='은재경찰방문'){
    // Jeonghan's own +15 is accounted for by the ordinary individual ledger.
    if(parts[2]==='1')changes=[['순영',15]];
    else if(parts[2]==='3')changes=[['승관',15]];
   }else if(parts[1]==='장소'&&LEGACY_ROOMS[parts.slice(2).join('|')]){
    hasRoom=true;
    changes=morningRoomChanges(parts.slice(2).join('|'),Number(parts[0]),true);
   }else if(parts[1]==='개별'){
    const person=morningPerson(parts.slice(2).join('|'),Number(parts[0]),true);
    if(person)changes=[[person,15]];
   }
   for(const [name,delta] of changes){
    expected[name]=Math.max(0,Math.min(100,(expected[name]||0)+delta));
   }
  }
  if(!hasRoom)return;
  const actual=getAffinity();let changed=false;
  for(const [name,value] of Object.entries(expected)){
   // Historical ledger repair must not alter deceased characters on reload.
   if(isDeceased(name)||morningAffinityLocked(name))continue;
   // A stored Joshua score (including zero) is authoritative, not an initialization flag.
   if(name==='조슈아'&&Object.prototype.hasOwnProperty.call(load(AFFINITY,{}),name))continue;
   if(name==='민규'&&load('shindo_affinity_locks_v222',{})?.[name])continue;
   if(value>(Number(actual[name])||0)){
    actual[name]=value;changed=true;
   }
  }
  if(changed){save(AFFINITY,actual);document.dispatchEvent(new Event('shindo-inventory-change'))}
 }
 if(!sessionStorage.getItem('svter_v4973_resume')&&localStorage.getItem('shindo_morning_affinity_rules_v501')!=='1')reconcileRoomBonuses();
 affinityNoticesReady=true;
 const style=document.createElement('style');
 style.textContent=`
 #shindo-phone-panel{color:#eee;overflow:hidden;font-family:Pretendard,system-ui,sans-serif;box-sizing:border-box}
 #shindo-phone-panel *{box-sizing:border-box}
 #shindo-phone-panel .inv-shell{height:100%;display:flex;flex-direction:column;padding:clamp(12px,2vw,24px);gap:14px}
 #shindo-phone-panel .inv-title{font-size:clamp(18px,2vw,26px);font-weight:750}
 #shindo-phone-panel .inv-tabs{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:5px}
 #shindo-phone-panel button{font:inherit;cursor:pointer;color:#eee}
 #shindo-phone-panel .inv-tab{font-size:13px;padding:10px 6px;border-radius:6px;border:1px solid #777;background:#393939}
 #shindo-phone-panel .inv-tab[aria-selected=true]{background:#eee;color:#161616}
 /* V125: The unread dot is centered on the TOP-LEFT CORNER of the actual control. */
 #shindo-phone-toggle.shindo-affinity-unread::after,
 #shindo-phone-panel .inv-tab.shindo-affinity-unread::after,
 #shindo-phone-panel .inv-person.shindo-affinity-unread::after{
   content:"";position:absolute;top:-6px;left:-6px;width:12px;height:12px;
   box-sizing:border-box;border-radius:50%;background:#ff1515;
   pointer-events:none;z-index:8;animation:shindo-affinity-blink 1.1s ease-in-out 5 forwards;
 }
 #shindo-phone-panel .inv-tab{position:relative;overflow:visible;}
 #shindo-phone-panel .inv-person{position:relative;}
 #shindo-phone-toggle.shindo-affinity-unread::after{top:-6px;left:-6px;}
 @keyframes shindo-affinity-blink{0%{opacity:1}50%{opacity:.14}100%{opacity:0}}
 @media(prefers-reduced-motion:reduce){
  #shindo-phone-toggle.shindo-affinity-unread::after,
  #shindo-phone-panel .inv-tab.shindo-affinity-unread::after,
  #shindo-phone-panel .inv-person.shindo-affinity-unread::after{animation:none}
 }
 #shindo-phone-panel .inv-content{min-height:0;flex:1;overflow-y:auto;overscroll-behavior:contain;padding:9px 3px 14px;margin-top:7px}
 #shindo-phone-panel .inv-muted{color:#bbb;font-size:12px;line-height:1.65}
 #shindo-phone-panel .inv-card{border:1px solid #575757;background:#252525;border-radius:8px;padding:12px;margin-bottom:9px}
 #shindo-phone-panel .inv-item-name{font-size:15px;font-weight:700;margin-bottom:5px}
 #shindo-phone-panel .inv-evidence{display:flex;align-items:center;gap:13px;min-width:0}
 #shindo-phone-panel .inv-evidence-art{width:110px;height:102px;flex:none;object-fit:contain;display:block;background:#151515;border:1px solid #444;border-radius:6px;padding:5px}
 #shindo-phone-panel .inv-evidence-main{flex:1;min-width:0;overflow-wrap:anywhere}
 /* V448: Open each earned item in a dedicated, readable detail popup. */
 #shindo-phone-panel .inv-evidence[role="button"]{cursor:pointer;transition:border-color .16s ease,background-color .16s ease}
 #shindo-phone-panel .inv-evidence[role="button"]:hover{border-color:#969696;background:#303033}
 #shindo-phone-panel .inv-evidence[role="button"]:focus-visible{outline:2px solid #fff;outline-offset:2px}
 #shindo-phone-panel .inv-evidence-detail-overlay{position:absolute;inset:0;z-index:30;display:flex;align-items:center;justify-content:center;padding:clamp(12px,2.5vw,24px);border-radius:inherit;background:rgba(0,0,0,.94);overflow-y:auto;overscroll-behavior:contain}
 #shindo-phone-panel .inv-evidence-detail-card{width:100%;max-width:560px;max-height:100%;overflow-y:auto;flex-shrink:0;display:flex;flex-direction:column;align-items:center;gap:16px;padding:clamp(18px,3vw,30px) clamp(15px,2.5vw,25px);border:1px solid #5a5a5d;border-radius:9px;background:#101012;color:#fff;text-align:center}
 #shindo-phone-panel .inv-evidence-detail-kicker{color:#aaa;font-size:13px}
 #shindo-phone-panel .inv-evidence-detail-title{font-weight:750;font-size:clamp(20px,3vw,28px);line-height:1.45;overflow-wrap:anywhere}
 #shindo-phone-panel .inv-evidence-detail-art{display:block;width:100%;max-width:430px;height:auto;max-height:min(36vh,340px);object-fit:contain}
 #shindo-phone-panel .inv-evidence-detail-desc{color:#ccc;font-size:clamp(14px,1.7vw,16px);line-height:1.8;overflow-wrap:anywhere;white-space:pre-wrap}
 #shindo-phone-panel .inv-evidence-detail-desc.inv-burner-phone-detail{text-align:left;width:100%;white-space:pre-wrap;line-height:1.75}
 #shindo-phone-panel .inv-evidence-detail-desc.inv-old-notebook-detail{text-align:left;width:100%;white-space:pre-wrap;line-height:1.75}
 #shindo-phone-panel .inv-evidence-detail-card:has(.inv-burner-phone-detail){max-width:590px}
 #shindo-phone-panel .inv-evidence-detail-close{padding:12px 34px;border:1px solid #666;border-radius:6px;background:#252529;color:#fff;font:inherit;cursor:pointer}
 #shindo-phone-panel .inv-evidence-detail-close:hover{background:#333}
 #shindo-phone-panel .inv-evidence-detail-close:focus-visible{outline:2px solid white;outline-offset:3px}
 #shindo-phone-panel .inv-person{display:flex;gap:12px;align-items:center}
 #shindo-phone-panel .inv-person.inv-deceased{opacity:.46}
 #shindo-phone-panel .inv-avatar{width:66px;height:78px;flex:none;object-fit:cover;object-position:top;background:#3f3f3f;border-radius:5px}
 #shindo-phone-panel .inv-avatar-unknown{display:flex;align-items:center;justify-content:center;font-weight:700;font-size:21px;color:#aaa;border:1px solid #555}
 #shindo-phone-panel .inv-person-main{min-width:0;flex:1}
 #shindo-phone-panel .inv-person-top{display:flex;justify-content:space-between;gap:6px;font-size:14px;font-weight:700}
 #shindo-phone-panel .inv-person-score{font-variant-numeric:tabular-nums;white-space:nowrap}
 #shindo-phone-panel .inv-affinity-toggle{margin-top:10px;padding:6px 10px;border:1px solid #777;border-radius:5px;background:#303030;font-size:12px}
 #shindo-phone-panel .inv-affinity-history{margin-top:8px;max-height:220px;overflow-y:auto;overscroll-behavior:contain}
 #shindo-phone-panel .inv-affinity-row{padding:7px 0;border-top:1px solid #555;overflow-wrap:anywhere}
 #shindo-phone-panel .inv-affinity-value{font-size:13px;font-variant-numeric:tabular-nums}
 #shindo-phone-panel .inv-meter{height:7px;background:#595959;border-radius:5px;overflow:hidden;margin:11px 0 0}
 #shindo-phone-panel .inv-fill{height:100%;background:#b05555}
 #shindo-phone-panel .inv-save-actions{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:10px}
 #shindo-phone-panel .inv-history{display:flex;flex-direction:column;gap:5px;font-size:13px}
 #shindo-phone-panel .inv-time{font-size:11px;color:#999}
 @media(max-width:750px){#shindo-phone-panel .inv-shell{gap:10px;padding:12px}#shindo-phone-panel .inv-content{margin-top:7px;padding-top:8px}#shindo-phone-panel .inv-tabs{grid-template-columns:repeat(5,minmax(0,1fr));gap:4px}#shindo-phone-panel .inv-tab{font-size:10.5px;padding:9px 1px}#shindo-phone-panel .inv-avatar{width:48px;height:60px}#shindo-phone-panel .inv-evidence{gap:10px}#shindo-phone-panel .inv-evidence-art{width:88px;height:87px;padding:3px}}
 `;
 style.textContent+=`\n#shindo-phone-panel .inv-transcript-heading{font-size:14px;text-align:center;margin:18px 0 10px;color:#ccc} #shindo-phone-panel .inv-transcript-line{font-size:13px;line-height:1.7;margin:5px 0;white-space:pre-wrap;overflow-wrap:anywhere} #shindo-phone-panel .inv-transcript-speaker{font-weight:700;color:#bbb} #shindo-phone-panel .inv-transcript-filter{min-width:0;background:#393939;color:#eee;border:1px solid #777;border-radius:6px;font:inherit;font-size:13px}\n`;
 document.head.appendChild(style);
 panel.innerHTML='<div class="inv-shell"><div><div class="inv-title">인벤토리</div></div><div class="inv-tabs" role="tablist"><button class="inv-tab" data-tab="evidence" role="tab">증거</button><button class="inv-tab" data-tab="sub" role="tab">아이템</button><button class="inv-tab" data-tab="people" role="tab">친밀도</button><button class="inv-tab" data-tab="history" role="tab">실행기록</button><button class="inv-tab" data-tab="saves" role="tab">저장기록</button><button class="inv-tab" data-tab="hints" role="tab">힌트</button></div><div class="inv-content" id="shindo-inv-content" role="tabpanel"></div></div>';
 const content=panel.querySelector('.inv-content');let active='evidence';
 function make(tag,klass,txt){const el=document.createElement(tag);if(klass)el.className=klass;if(txt!==undefined)el.textContent=txt;return el}
 function empty(message){content.appendChild(make('p','inv-muted',message))}
 let evidenceDetail=null;
 function closeEvidenceDetail(restoreFocus=true){
  if(!evidenceDetail)return;
  const {overlay,keydown,trigger}=evidenceDetail;
  evidenceDetail=null;
  document.removeEventListener('keydown',keydown,true);
  overlay.remove();
  if(restoreFocus&&drawer.classList.contains('is-open')&&trigger.isConnected)trigger.focus({preventScroll:true});
 }

 // V449: Restore the original V212/V297 author-provided item detail text.
 // This data and renderer are used ONLY inside the detail popup. Evidence cards,
 // saved items, item acquisition, and all other inventory systems remain unchanged.
 const EVIDENCE_DETAILS={
  "counseling-log":"신도들의 상담일지다.\n대부분 신앙과 교리에 대한 상담이다.\n1:1 맞춤 세뇌나 다름 없는 것 같은 내용들 투성이다.\n일지를 뒤적이던 중 얼굴을 아는 사람의 이름이 나왔다.\n**이찬의 상담일지다.**\n\n상담자 : (검은 펜으로 가려져있다)\n내담자 : 이 찬\n고민내용 : 진정한 가족이 되고 싶음.\n상담내용 : 거주지에 온지 이제 2년 남짓, 진정한 가족이 되어 하나의 일원이 되고 싶다고 함. 이 곳에 사는 것 자체가 가족과도 같은 형태라고 하였으나 그것보다 더 큰 역할을 부여받고 하나의 부품으로써 역할을 다하고 싶다고 함. 건물 관리를 맡고 있는 사제들처럼 이 거주지의 중요한 역할을 맡는 사람이 되고 싶다고 함. 현재 목표는 조만간 있을 부사제, 교육자 선발에서 선발되는 것. 목표를 잡은 이유를 물어보니 이곳에 오기 전에는 가족들이 모두 자신을 버렸다고 답함. 자신 역시도 자식이고 가족인데 동생이 없어졌다는 이유로 자신을 내팽겨친 부모에 대한 분노와 실망이 강함. 외부 교회에 있을 때에는 청년부 일원이 적었기에 금방 눈에 띄고 부르는 사람이 많았으나 이곳은 청년부에 속하는 사람이 많아 금방 밀리는 것이 걱정되고 싫다고 답함. 우선 사제들의 부탁을 착실히 들어주고 신앙 생활에 열심히 하라고 답하고 돌려보냄.\n상담 이후 교주님을 통해 확인해 보았으나 내담자가 아닌 다른 사람이 이미 선정되어 있다고 함. 진정시킬 방법을 찾아두어야 할 듯.",
  "movie-poster-file":"각종 영화 포스터가 수집된 파일이다.\n파일 표지에 분홍색과 민트색이 어우러진 빈티지 스타일의 토스트 그림의 스티커가 붙어있다.\n안에는 각종 히어로 영화부터 좀 더 매니악한 스릴러, 공포 영화, 심지어 독립 영화까지.\n요즘은 영화 포스터를 구하는 것 자체가 어려울 텐데…\n수집률만 보면 꽤나 열성적인 영화 팬인 것 같다.\n하지만 여기서 외출하려면 교주의 허가가 있어야 하는 걸로 아는데.\n어떻게 매번 영화를 보고 온 걸까?\n\n파일을 넘기던 중 포스터 사이에서 메모가 하나 떨어졌다.\n메모에는 **\"민규 형 엔드게임 못 봄 스포 조심\"** 이라고 적혀있다.\n이 글씨는 명호 사제와 순영의 글씨가 아니다...\n민규보다 동생인 누군가가 예술당에 숨겨둔 것 같다\n이 메모 외에도 여러 메모가 포스터 사이에 붙어있었다.\n\n**\"민규 형 독립영화는 패스?\"**\n**\"나 잘 몰라 재밌는거 있어?\"**\n**\"전문분야임\"**\n**\"디X니 영화는 안 봐?\"**\n**\"겨X왕국 재밌어?\"**\n**\"ㅇㅇ 갖다줌\"**\n**\"한솔아 오티티라는 거 진짜 최고다\"**\n\n포스터의 주인은 **한솔 사제**.\n한솔 사제의 오티티 영화관을 주로 이용한 것은 **민규**인 듯 하다.\n그가 유독 이 곳과 어울리지 않게 묘하게 뜬듯한 분위기를 갖고 있는 것도 이해가 된다.\n다른 신도들과 다르게 한솔 사제를 통해 영화를 봐 왔다면, 오히려 이 곳이 너무나 이질적으로 느껴지겠지.\n**어쩌면 민규는 이 곳을 감옥처럼 느끼고 있을지도 모른다.**",
  "vintage-sticker":"토스트 그림의 스티커 두장이다.\n분홍색과 민트색이 어우러진 빈티지 스타일의 그림이다.\n스티커에 영어인지 모를 외국어 상호명도 적혀있다.\n상호명과 스티커의 분위기로 봐서는 인X타그램에서 유행할 것 같은 느낌?\n한 장의 뒷면에는 **'민규거!!!'**라고 적혀있다.\n민규가 세탁을 하러 왔다가 떨어뜨린 것 같다.\n\n…아니 근데, 외출 허락을 받고 이런 델 갔다고?\n187cm의 남자가?",
  "picture-diary":"굉장히 오래 되어보이는 그림일기다.\n앞 부분과 뒷부분은 통채로 찢겨져 나가 표지조차 남아있지 않다.\n몇 장 읽어보니 **준휘의 어릴 때 그림일기**같다.\n일단 시간 순서대로 읽어볼까.\n\nxx년 x월 x일 비\n배가 그팠다.\n엄마는 돈이 업다고 물 마시라고 했따.\n가자가 먹고십다.\n\nxx년 x월 x일 비\n배가 너무너무 그프다.\n밥먹고 십다고 했다가 얼굴을 맞았다.\n아파따.\n\nxx년 x월 x일 비\n엄마가 빵을 가져다 줬다.\n맛있었다.\n내일도 빵을 먹고십다.\n\nxx년 x월 x일 흐림\n엄마랑 아빠가 교회에 가자고 했따.\n엄청 크고 하얀색 꼬치만았다.\n밥을 마니 먹었다.\n내일 또 오고 십다.\n\nxx년 x월 x일 흐림\n엄마랑 아빠가 이제 우리는 교회에서 산다고 했따.\n빵도 밥도 가자도 고기도 먹었다.\n행복한 하루다!\n\nxx년 x월 x일 맑음\n오늘 조수아라는 형을 만나따.\n엄청 차캤다.\n형이 초코릿을 줬다.\n형한테 놀러가면 매일 준다고 했다.\n내일 또 가야지!\n\nxx년 x월 x일 맑음\n형이 명호라는 애랑 한소리라는 애를 보여줬다.\n내일은 원우라는 애가 놀러온다고 했다.\n초코릿 최고!\n\nxx년 x월 x일 흐림\n원우라는 애는 엄청 조용했따.\n그래도 착칸애였다.\n내가 일기 쓰는 걸 보고 맞춤법을 틀렸다구 가르쳐줬다.\n어려워서 시러따.\n\nxx년 x월 x일 맑음\n엄마랑 아빠가 형이랑 친하게 지내라고 했다.\n내가 친하게 지내면 맛있는 거 많이 먹을 수 있대고한다.\n형이랑 노는 건 재밌다.\n먹을거 없어두 형이랑 놀꺼야.\n\n뒷부분도 통으로 찢겨져나가 알 수 없다.\n같이 챙겨온 낱장의 일기의 날짜를 확인하니...\n짧게는 며칠 길게는 몇 달을 건너뛴 일기들이다.\n두달 간 맞춤법을 열심히 배운 건지 맞춤법이 대부분 고쳐졌다.\n\nxx년 x월 x일 태풍\n슈아 형이 우리 엄마랑 아빠는 말을 잘 듣는 어른이라고 했다.\n착한 어른이라서 새까마코 긴 옷을 받았다고 했다.\n슈아 형이 **\"저 옷은 사제복이야\"**라고 했다.\n교주님은 엄마랑 아빠가 충직한 벙경?이 되었다고 해주셨다.\n나도 자라서 벙경이(이 뒤로는 찢겨져있다.)\n\nxx년 x월 x일 맑음 (위의 일기에서 한 달 정도 건너뛰었다.)\n엄마랑 아빠가 엉엉 울었다.\n사제복을 입을 수 없다고 했다.\n엄마랑 아빠는 착한 어른이라고 했는데.\n원우한테 물어보니 큰 실수를 하신 것 같다고 한다.\n원우네 엄마랑 아빠는 나한테 엄마 아빠처럼 되면 안된다고 하셨다.\n\nxx년 x월 x일 맑음 (위의 일기에서 3일 정도 건너뛰었다.)\n엄마랑 아빠가 없어졌다.\n엄마랑 아빠는 신님의 말을 따르기 위해...\n멀리멀리 출장을 갔다고 했다.\n슈아 형이 나한테 아빠의 사제복을 줬다.\n잘 가지고 있다가 좋은 어른이 되면 형을 위해서 입어 달라고 했다.\n형은 맨날 나한테 맛있는 걸 주고 재밌게 놀아줬다.\n**꼭 형을 위해서 좋은 어른이 되어야지.**",
  "burner-phone-messages":"더 과거의 내역을 뒤져보니...\n**원우 사제가 교주에게 직접 건의한다는 내용의 문자**가 있다.\n\n[원우]\n교육자 이지훈 신도의 가족이 계속해서 저희에게 접촉을 시도하고 있습니다.\n최근에는 거주지까지 무단으로 찾아와 무단출입을 시도하였고 준휘 사제가 발견하여 내쫓았습니다.\n\n이지훈 신도는 우리에게 돌아온 자 입니다. 그의 존재가 우리에게 좋은 이미지를 만들어줄 것이라 생각됩니다.\n그를 보호하기 위해 아래 내용에 대한 검토를 요청드리고 싶습니다.\n\n-외부 교회 신자들을 통해 이지훈 신도의 가족을 유도\n-외부의 신자들 중 기자, 언론사에 근무중인 사람들이 이지훈 신도의 가족에게 접근\n-이지훈 신도의 가족을 거주지 내부로 불러들인 뒤 내부 정보 일부를 일부러 유출\n-외부의 신자들이 내부 정보를 받았다는 연락을 취할 시 이지훈 신도의 가족을 공양자로 등록\n\n현대 한국에서는 정신적 병력 질환이 없는 성인 남성의 장기 외출을 가출처리 하지 않는 경향이 있으며 특히 이지훈 신도의 가족의 경우 자신의 의지로 집을 나온 것으로 처리됩니다. 또한 종교의 자유가 있는 곳이기에 종교시설에서 머무르겠다는 것 역시 본인 의사로 처리되어 강제집행되지 않을 확률이 높습니다.\n\n해당 계획은 이지훈 신도 역시 동의하였으며 그는 이곳에 머무르고 싶고 우리와 함께 하고 싶다는 뜻을 강하게 내비쳤습니다.\n우리의 소중한 가족을 보호할 수 있도록 간곡히 부탁드립니다.\n\n[교주]\n어쩐일로 이렇게 직접 부탁을 한대?\n예정 기간은?\n\n[원우]\n전체 진행 기간은 약 3개월정도로 예정됩니다.\n\n[교주]\n확인. 이번에도 좋은 계획이네.\n언제나 힘써줘서 고마워.\n\n[원우]\n감사합니다, 당신의 귀로써 당연한 일입니다.\n바로 진행시키겠습니다.",
  "priest-ordination-video":"교주의 방에서 숨어있다가 발견한 영상물이다.\n10대쯤 되어보이는 남자아이의 인터뷰 영상이다.\n안경만 없을 뿐 **고해소의 원우와 똑같은 얼굴**이다.\n사제 서임식을 한 후의 인터뷰 영상인 듯 하다.\n인터뷰를 하는 사람은 아직 변성기가 진행중인 것인지...\n소년과 청년 가운데쯤의 목소리로 들린다.\n인터뷰어의 이름은 나오지 않지만 마지막에 교주라 칭하는 것으로 보아,\n**어릴 때의 조슈아인 것 같다.**\n\n[인터뷰어]\n사제가 되었는데 기분이 어때?\n\n[원우]\n영광이지. 우리 엄마랑 아빠는 되지 못한 거니까.\n\n[인터뷰어]\n너는 준휘, 명호, 한솔이랑 같이 내 가장 친한 친구고 가족이니까.\n당연한 거야.\n\n[원우]\n그렇게 말해줘서 고마워.\n\n[인터뷰어]\n넌 무섭거나 싫지 않았어?\n명호는 토하고 방에 틀어박히고 난리도 아니었는데.\n준이는… 비싼 밥을 며칠 사주느라 지갑이 좀 아슬아슬했었네.\n한솔인 나중에 물어보니 그 때 본 불이 아름다웠대나 뭐래나.\n\n[원우]\n무섭긴 했어.\n우리는 아직 어리고 상대는 늙은 할아버지였잖아.\n나이 많은 사람은 지혜가 많다고 하니까 우리 계획을 눈치채버릴까봐 좀 걱정됐어.\n싫은건… 딱히 없었던 것 같아.\n아, 냄새는 좀 역겨웠다.\n다음엔 냄새가 덜 나는 기름을 쓰던지,\n아니면 사람을 태울 때 냄새가 덜 나게 하는 법을 찾아봐야겠어.\n\n[인터뷰어]\n정말 대단하다 너도.\n네 그런 점이 마음에 든 거긴 하지만.\n\n[원우]\n높게 사준 건 고맙네.\n그래도 직접 참여하는 건 재미 없었어.\n난 뒤에서 기회를 노리고 하는 게 재밌나봐.\n게임같고.\n\n[인터뷰어]\n우리중에 네가 가장 게임을 잘 하긴 했지.\n**그럼 앞으로 네가 내 귀가 되어주는 게 좋겠다.**\n\n[원우]\n귀?\n\n[인터뷰어]\n응. 너희 넷 다 내가 사제로 앉힌 뒤에 맡길 수 있는 역할을 주고 싶었어.\n근데 명호는 이런 걸 싫어하는 것 같으니 빼기로 했고...\n한솔이는 계속 보여줬다간 자기가 불장난 할 것 같아서.\n준휘야 뭐. 밥만 잘 먹을 수 있다면 뭔들 해줄 착한 아이고, 발도 빠른 편이니 그 쪽으로 맡기려고.\n너는 이런 생각하고 짜맞추는 걸 재밌어하니 이 쪽을 주려는데. 어때?\n\n[원우]\n정확히 뭘 하면 돼?\n\n[인터뷰어]\n**고해성사를 네가 듣게 될 거야.** 적당히 걸러 들어도 돼.\n거기서 너는 이 안의 불온한 것들을 잘 걸러내서...\n**내 카밀레교를 뺏을 것 같은, 위험해 보이는 것들을 나에게 알려줘.**\n그럼 내가 골라서 뿌리부터 뽑을 수 있게 정해줄게.\n넌 그걸 전달하면 돼. 가끔 네가 먼저 제안해도 되고. 이번처럼.\n대신 고해실을 주로 관리할테니 좀 외로울 거야.\n예전처럼 다같이 모여서 수다떨고 놀고 그런 건 대놓고 못할지도 몰라.\n대신에 밤에는 자유롭게 우리에게 놀러와도 돼.\n우리는 늘 이 곳에 모여 있을 거니까. 그렇다고 낮에 안 가겠다는 건 아냐.\n낮에도 갈 거야. 몰래몰래.\n\n[원우]\n흠… 재밌겠네. 그러지 뭐. 혼자 있는 동안 게임같은 거 해도 돼?\n\n[인터뷰어]\n그럼, 들키지만 마.\n밖에서 사야 하는 건 준휘한테 부탁하고.\n\n[원우]\n그래 그럼 할게. **고해소 담당.**\n\n[인터뷰어]\n네가 맡아줘서 정말 기뻐. 그래도 마지막으로 물어볼게.\n정말로 괜찮겠어? 난 강요하고 싶진 않아.\n\n[원우]\n상관없어. 애초에 내 부모님은 내가 필요없다면서 여기에 버리고 갔어.\n여기 사람들은 아무렇지도 않게 날 키워줬고,\n너도 날 친구이자 가족으로 삼아줬잖아.\n준휘도 명호도 한솔이도.\n걔들이 무슨 사정을 갖고 있든 네가 가족으로 데려오고...\n친구 삼기로 했다면 나에게도 마찬가지야.\n네 가족이 내 가족이고, 네 친구가 내 친구야.\n그 사람들을 지킬 수 있다면 기꺼이 할 수 있어.\n남들이 네 생각을 신념을 뭐라 부르든 신경 안 써.\n여긴 우리 집이고, 집은 언제나 안전해야하니까.\n\n[인터뷰어]\n그래, 네 생각이 그렇다면 **정식으로 다시 임명**할게.\n**전원우 신도는 오늘부로 사제직으로 직분을 변경합니다.**\n그리고 고해소를 담당하여 우리 신도들의 죄와 고민을 가까이서 들으며,\n**진심으로 받아들여 신께 죄가 사해지도록 노력해주십시오.**\n\n[원우]\n**사제 전원우, 교주님의 명을 받들겠습니다.**",
  'old-notebook': "스프링으로 제본된 손바닥만한 낡은 수첩이다.\n나도 초등학생 쯤에는 이런 걸 썼던 것 같기도.\n안을 펼쳐보니 메모로 빽빽하게 차있다. 너무 많아 마지막 몇 페이지만 뒤적거렸다.\n\n그 인간 또 왔어 왜 자꾸 와서 귀찮게 구는 거야? 여기가 좋다는데. - S\n└미리 말해줘서 감사. 덕분에 숨어있었음 - L\n└야 저 인간 어케 안됨?? - S\n└J가 처리해준대서 기다리려고 - L\n\n오늘 공양 된 거 형이랑 아는 사람임? - L\n└나랑 같은 외부교회에 있다가 온 사람. 근데 뭐 맨날 탱자탱자 놀기만 해서 꼴사나웠으 - S\n└아 ㅋ 잘됐네 뭐 - L\n\n저 새끼 왜 여기 들어왔냐? 조치한다고 했으면서 - S\n└일부러 데려온 거래 밖에서는 종교의 자유랑 성인 가출 묶인걸로 강압 수사 못하거든 - L\n└와 미친 개똑똑해 - S\n└교주님께 감사하시오ㅋㅋ -L\n\n나 돈까쓰 먹고싶 - S\n└최또돈 - L\n\n미안한데 너네 둘 내 수첩을 언제까지 건의게시판으로 쓸 거니 -J\n└니가개바빠서같이놀시간이없잖아진짜 - S\n└최또삐 - L\n\nS, L 그리고 J가 있다. 이름은 적혀있지 않은 것으로 보아 본인들의 이니셜인 것 같다. 누가 읽더라도 특정이 되지 않으려고 한 것 같다.\n서로를 가족처럼 여기는 곳에서라면 이 정도는 들켜도 상관없어 할 줄 알았는데.\n그런데 이게 왜 고해실에 있는 걸까. **잠깐, 그러고 보니 원우 사제의 성이…**",
  "burner-phone": "[원우]\n금일 고해성사 내용입니다.\n불온자로 추정되는 이는 아래 4명입니다.\n\n이재원 - 사제를 통해 교단의 중요 정보를 캐내려는 시도를 함\n김소영 - 거주지의 신도들을 선동하여 특정 신도를 따돌림\n박유상 - 금지물품(술)을 밀반입하여 신도들에게 배부\n한시혁 - 교단 활동에 충실하지 못함, 이지훈 신도의 고발\n방성수 - 교리집 훼손\n\n추가로 신입 신도인 김봉봉에 대한 행적 보고입니다.\n-교단 활동에 충실히 임하고 있으나 신실함이 느껴지지 않음.\n-특종을 여러번 잡아낸 기자였음.\n-근무중이던 곳에서 평소 회의감을 느끼는 모습은 없었다고 함.\n\n다른 정보를 더 입수하면 추가 보고 드리겠습니다.\n\n[교주]\n확인.\n\n[교주]\n공양은 김소영. 이재원에겐 탈출로가 있다고 흘려.\n\n[원우]\n명령대로 하겠습니다.\n\n[원우]\n번견에게 전달 완료했습니다.\n내일 중 처리 후 보고드리겠습니다.\n\n-",
  "escape-package": "갈색의 낡은 가방. 안에는 손전등, 장갑, 간식거리, 포켓나이프, 나침반이 들어있다.\n간식은 넉넉하게 들어 있다. 산 속 깊은 곳에 있는 카밀레교에서 탈출하려면 꼭 필요한 것들이긴 하다. 자세히 보니 가방에 이름이 적혀 있다. **은재**...?",
  "missing-bracelet": "김제보가 보낸 동생의 팔찌와 동일하다. 큰 다이아몬드 장식이 있고 은색 체인으로 되어있다. 피인지 재인지 모를 거무튀튀한 것들이 잔뜩 묻어 지저분해졌다.",
  "destroyed-document-1": "xx년 x월 신도 기부 명단. 김명철 일백오십, 안광수 일백구십, 유은결 이백오십 이한강 삼백... 아래로 내려갈 수록 금액이 커지고 있다. 가장 마지막에는 억단위가 넘는 금액을 기부한 신도가 있다. 중간중간 페이지가 끊어져있고 찢어져있긴 하지만 신도들이 말도 안 되는 금액을 기부한 것은 확실하다. 심지어 금액이 낮은 사람에게는 건질 게 없었다는 메모까지 있다. 건질 게 없다니, 대체 뭐를? 이 거주지에 들어오기 위해서는 기부를 해야하는걸까...? 자세히 읽어보니 이 이름들... 생활관의 거주자 리스트에서 본 적 없는 이름들이다. 거주지에 있는 사람들의 이름도 없다. 잠깐, 박민우 구천팔백... 이 사람은 내가 여기에 온 첫날에 공양된 사람의 이름이다. 설마, 이 명단. 공양된 자들의 자산을 적어둔 건가...?",
  "destroyed-document-2": "**마을 내부 지도**다. 근처까지는 표시되어있지만 카밀레교가 산속 깊숙히 처박혀 있는 탓에 유의미하게 쓸 수 있는 지도는 아닌 것 같다. 군데군데 붉은 색으로 x자가 쳐져있다. 기억을 잘 되짚어보니 지도에는 없는, 하지만 동물들이 지나다녀 풀이 조금 정리된 그런 곳들이었다. 그 곳들에 전부 x자가 쳐져있다. 누군가가 탈출을 시도했다가 실패한 것일까? 아니면....",
  "destroyed-document-3": "거의 십년 전의 일기다. 누구의 일기인지 명확하지 않다.\n\n**xx년 2월 19일,** (무언가가 묻어 이름이 가려져 있다) ...정도로 화를 내는 건 처음이다. 자기 교리가 부정당했다고, 그것도 가장 믿고 사랑했던 사람이 자신의 생각을 부정했다고. 우리는 그럴 리 없다며 말렸다. 하지만 화가 진정됐을 무렵 정말 처음 볼 정도로 우울한 상태가 되더니 꼬박 일주일을 방에 처박혀 코빼기도 보이지 않았다.\n\n**xx년 2월 21일,** 방에 처박힌 지 열흘째가 되었다. 오늘 갑자기 문을 열고 나와선 자기는 깨달았다고 소리치며 기뻐했다. 무슨 얘기를 하는 건지 하나도 못 알아들었다.\n\n**xx년 2월 28일,** 우리를 모아놓고 하는 말이 가관이다. 우리는 하나였고 교주는 그 하나에서 떨어져나와 살면서 삐뚤어졌다나 뭐라나. 자기 가족한테 무슨 말을 하는 건진 알고 있는 건가...? 그러고선 공양을 해야한다고 한다. 캐모마일 꽃이 자라려면 어쩌고 저쩌고, 무슨 말인지 반은 이해 못 했다. 그냥 우리가 아끼는 형이니 그러려니 했을 뿐. 공양은 일주일 뒤에 하겠댄다. 우리에게 꼭 참여해서 증인이 되어달라는데... 진짜 뭐라는 건지 하나도 모르겠다.\n\n**xx년 3월 7일,** 씨발.\n\n**xx년 3월 8일,** (얼룩이 묻고 물에 번진 자국이 많아 군데군데  끊겨있다) 독한 술을 구해왔다. 어디서 구했냐고 물어보니 ..... 면 쉽게 구한댄다. 그걸 교주에게 선물하고 우리를 끼고 가서는 같이 식사를 했다. 교주는 술을 처먹고 골아떨어졌고, .... 로 묶어 침대에서 움직이지 못하게 했다. ...... 유를 가져와 불을 붙였다. ...... 타는 냄새가 지독했다. 계속해서 말렸지만 들은 체도 안했다. 다른 애들도 그냥, 그 형이 좋다고, 가족이라면 당연히 해야하지 않냐며 따랐다. 앞으로의 카밀레교에서는 주기적으로 공양을 할거라고 했다. ......들을 처단하고 ......확실해지기 위해선 어쩔......다. 토악질이 나온다. 활활 타버렸던 그 집을, 내일부터 정리해야한다.\n\n**xx년 3월 9일,** ...우리의 첫번째 공양은 ......다. 우리는 한 배를 탔다. 사람을 죽인 자들이 되었다. 그것도, 산채로 불구덩이에 집어넣어서 죽인, 최악의 살인마들이 됐다.\n\n**xx년 3월 21일,** 증인이 되어준 우리에는 ......를 충실......한다. ......는 우리에게 사제의 역할을 준다고 했다. 이 미친 짓이 놀이인 줄 알았는데, 엄마도 아빠도 여긴 좋은 곳이라고 했는데. ...우형은 ......의 귀가 되었고 준휘 형은 눈이 되었다. ......의 역할은 아직 정해지지 않았다. .....길 ......다.",
  "destroyed-document-4": "[3대 소명 선언문]\n\n**첫째, 자연 섭리로의 회귀**입니다. 오늘날 인간은 섭리에서 벗어나 세속의 죄악 속에서 방황합니다. 그러나 우리는 헛된 고립을 내려놓고 성스러운 자연의 흐름에 몸을 맡깁니다. 그리하여 세속의 죄악인 물욕에서 벗어나 신께서 허락하신 하나 됨 속에서 사랑과 온기를 나누는 공동체를 이룹니다.\n\n**둘째, 살아 숨 쉬는 계시의 복음**입니다. 머무르는 관념이 아닌 지금 이 순간의 생동하는 순수로 일어섭니다. 성도들은 아침저녁으로 새롭게 피어나는 진리의 말씀을 마주합니다. 성실한 신앙 활동으로 물욕에 갇힌 내부의 한계를 깨고 영적 부흥으로 나아갑니다.\n\n**셋째, 삶의 현장에서 이뤄내는 실천과 사역**입니다. 진정한 구원은 세속의 죄악인 물욕을 내려놓고 기부를 행함으로써 완성됩니다. 성도들은 베풂의 마음으로 성소의 흙을 정성껏 일구며, 하루도 쉬지 않으며 헌신합니다. 정체란 곧 부패입니다. 탁한 피를 빼면 낫는 몸처럼, 공양과 기부, 헌신과 시련으로 스스로를 채찍질하며 묵묵히 나아갑니다.\n\n과거의 카밀레교 교리인 듯 하다. 하지만 자세히 보니 군데군데 다른 곳들이 있다. 지금의 교리는 좀 더 자연추구적인 느낌이었던 것 같은데... 이상할 정도로 물욕과 기부에 집착하는 것 같다. 신도들을 무급노동시켜 고혈을 빼먹으려고 했던 건가?",
  "escape-route": "쓰레기장에 있는 유일한 탈출구다. 이것만 자물쇠도 없이 하루 종일 열려있다. 누군가가 탈출을 꿈꾸었던 것 같다. ...자세히 살펴보니 실밥이나 핏자국같은게 조금 묻어 있다. 바닥엔 무거운 걸 끌고 온 것인지 끌린 자국도 있다. 쓰레기를 옮겼다기엔... 조금 부자연스러워 보인다. 어쩌면 인신공양된 사람들을 여기를 통해 옮기고 처리하고 있었던 걸까...?",
  "believer-register": "신도 관리 명부다. 명부에는 신도들의 이름, 생년월일, 직업, 주소, 동거인 여부, 교주의 한줄 평이 적혀있다. 내가 아는 신도들을 확인 해 보니 가장 최근의 변화까지 꼼꼼하게 체크한 듯 하다. 심지어 어떤 신도들은 오늘 나눈 대화까지 적혀있다. 안에는 빈 내부 서약서가 몇 장 들어있다.\n\n**서약서**\n\n신도는 카밀레교에 투신함으로써 교에 대한 절대적인 복종과 헌신을 약속합니다.\n신도는 카밀레교의 교리를 충실히 익히고 이행하며 교리에 따른 인도의 길을 걸을 것을 약속합니다.\n신도는 카밀레교의 어떤 규칙에도 반항하지 않고 충실히 따를 것을 약속합니다.\n신도는 교단의 부정, 불온한 자를 발견시 즉시 고발하여 교단의 평온을 지킬 것을 약속합니다.\n신도는 공양되는 것에 기뻐할 것을 약속합니다.\n\n서약자 :    (서명)\n카밀레교 교주\n\n...나도 서약서를 쓰긴 했지만 이 정도면 그냥 신체포기를 하라는 것과 다를 게 없는 것 같다.",
  "accounting-ledger": "모든 신도들의 금전 내역이 적혀있다. 국세청인가 싶을 정도로 꼼꼼하게 1원 단위까지 적혀있다. 심지어 주식을 하는 신도들은 어느 종목에 몇 주를 투자했고 얼마의 손해를 봤는지도 적혀있다. 공양된 사람들의 금전 이력도 적혀있다. 자세히 살펴보니 마지막에 '**회수 완료**'라고 적혀있다. 돈 뜯어내는게 없는 종교가 어떻게 유지되는건가 했더니... 유산갈취였냐.",
  "wonwoo-chat": "[원우]\n금일 고해성사 내용입니다.\n불온자로 추정되는 이는 아래 4명입니다.\n\n이재원 - 사제를 통해 교단의 중요 정보를 캐내려는 시도를 함\n김소영 - 거주지의 신도들을 선동하여 특정 신도를 따돌림\n박유상 - 금지물품(술)을 밀반입하여 신도들에게 배부\n한시혁 - 교단 활동에 충실하지 못함, 이지훈 신도의 고발\n방성수 - 교리집 훼손\n\n추가로 신입 신도인 김봉봉에 대한 행적 보고입니다.\n-교단 활동에 충실히 임하고 있으나 신실함이 느껴지지 않음.\n-특종을 여러번 잡아낸 기자였음.\n-근무중이던 곳에서 평소 회의감을 느끼는 모습은 없었다고 함.\n\n다른 정보를 더 입수하면 추가 보고 드리겠습니다.\n\n[교주]\n확인.\n\n[교주]\n공양은 김소영. 이재원에겐 탈출로가 있다고 흘려.\n\n[원우]\n명령대로 하겠습니다.\n\n[원우]\n번견에게 전달 완료했습니다.\n내일 중 처리 후 보고드리겠습니다.",
  "conversation-recording": "[명호] 준 형, 그... 내일 바빠?\n\n[준휘] 응? 아직은 일정 없을 걸?!\n\n[명호] 갔다오고 싶은 데가 있는데... 나 며칠 전에도 나갔다 왔어서. 혹시 대신 갈 수 있나 해서 물어보려 했어.\n\n[한솔] 엥? 형이 우리 혼낸 적 없잖아.\n\n[준휘] 맞아~ 슈아 형 우리한텐 늘 친절했는데\n\n[교주?] 사제님들, 지금 밖에 신도들이 돌아다니고 있습니다...!\n\n[조슈아] 그래 얘들아. 낮에는 조심해야 한대도.\n\n[한솔] 지송~. 근데 솔직히 입에 안 붙어. 저 영감탱이가 더 교주같이 생겨서.\n\n[교주?] 죄, 죄송합니다...\n\n[조슈아] 죄송할 것 까지야. 그러려고 뽑은 건데, 역할에 충실한 게 뭐가 나쁘겠어.\n\n[준휘] 그래서 교주님, 명호 나갔다 와도 돼요? 되면 나도 같이 갔다 오고 싶은데!\n\n[조슈아] 상관은 없는데, 뭐 때문에 나가려는 거야?\n\n[명호] ...차. 이번에 박람회가 열린대서. 새로 사오고 싶어. 먹던 게 다 떨어졌거든.\n\n[조슈아] 아하. (살짝 웃는 소리) 하긴 명호는 잎차를 더 좋아하긴 했지.\n\n[조슈아] 다녀와, 대신에 준휘 말고 한솔이가 같이 갔다 와.\n\n[준휘] 에엥~~? (폴짝폴짝 뛰는 것인지 나무바닥이 끽끽거리는 소리) 그럼 나 간식 사다줘! 마라곤약! 훠궈곤약!\n\n[한솔] 와 그거 개맛있었는데. (씁, 하고 침을 삼키는 소리) 보이면 쓸어와야지. 아니 안보이면 내가 간다.\n\n[한솔] (급히 다가오는 듯한 발소리, 이어서 책상을 탕 치는 소리) 교주형, 저거 곤약 형도 먹어봐야해. 저거 훠궈 곤약이랑 마라 곤약이랑 같이 먹으면 (박수소리가 한번 크게) 땅콩 소스에 훠궈 찍어먹는 맛임.\n\n[조슈아] ...너 땅콩 알러지 있잖아.\n\n[명호] 어쨌든 나갔다 와도 되는 거지? (상기된 듯 기쁜 목소리) 많이 사와도 돼? 아, 교주님은 필요한 거 없어?\n\n[조슈아] 내가 너희를 위해서 뭘 못해주겠니. 먹고 싶은 만큼 사와. (서류뭉치를 책상에 탁탁 치는 소리) 글쎄, 나는 딱히 필요한 게 없네. 준휘한테 필요한 거나 많이 사와줘. 이번 주 내내 바쁠 예정이거든.\n\n[준휘] 진짜...? 어휴 다들 왜 이렇게 나가려고 하는 거야?\n\n[준휘] 여기 있으면 삼시세끼 다 주고, 따듯한 방에서 자고, 일도 안 해도 되는데! 바보들! 바보바보!\n\n[한솔] 내말이. 아 형, 오늘 석식 돈까쓰래.\n\n[준휘] 1등으로 가야지.\n\n[조슈아] 준아, 원우가 보고한 거 너한테도 보냈어. 잘 할 수 있지?\n\n[준휘] 당연하지~! 우리는 교주님 위해서면 뭐든 완벽하게 할 수 있어!"
};
 function v449RenderEvidenceDetail(target,raw){
  target.replaceChildren();
  const parts=String(raw).split(/(\*\*[\s\S]+?\*\*)/g);
  for(const part of parts){
   if(!part)continue;
   if(part.startsWith('**')&&part.endsWith('**')&&part.length>4){
    const strong=document.createElement('strong');
    strong.textContent=part.slice(2,-2);
    target.appendChild(strong);
   }else target.appendChild(document.createTextNode(part));
  }
 }

 function showEvidenceDetail(info,trigger,id,subItem=false){
  closeEvidenceDetail(false);
  const overlay=make('div','inv-evidence-detail-overlay');
  const card=make('div','inv-evidence-detail-card');
  const kicker=make('div','inv-evidence-detail-kicker',subItem?'아이템 상세':'증거품 상세');
  const popupName=({'wonwoo-chat':'전원우의 공기계 카톡 내역','conversation-recording':'대화녹음'})[id]||info.name;
  const title=make('div','inv-evidence-detail-title',popupName);
  const description=make('div','inv-evidence-detail-desc');
  if(id==='burner-phone')description.classList.add('inv-burner-phone-detail');
  if(subInfo[id])description.classList.add('inv-old-notebook-detail');
  if(id==='leader-room-recording'){
   description.classList.add('inv-burner-phone-detail');
   const lines=load('shindo_v583_leader_recording',[]);
   description.textContent=Array.isArray(lines)&&lines.length?lines.map(line=>'['+line.speaker+'] '+line.text).join('\n\n'):'저장된 녹음 대화 기록이 없습니다.';
  }else v449RenderEvidenceDetail(description,EVIDENCE_DETAILS[id]||info.description);
  const close=make('button','inv-evidence-detail-close','닫기');close.type='button';
  const titleId='shindo-inventory-evidence-detail-title';title.id=titleId;
  overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-labelledby',titleId);
  card.append(kicker,title);
  if(info.image){
   const img=make('img','inv-evidence-detail-art');
   img.src='story-illustrations/'+info.image+(info.image.endsWith('.webp')?'':'.png?v=641');img.alt=info.name+' 이미지';
   img.addEventListener('error',()=>img.remove(),{once:true});
   card.append(img);
   if(id==='complete-note'){const back=make('img','inv-evidence-detail-art');back.src='story-illustrations/complete-note-back.png?v=641';back.alt='완성된쪽지 뒷면';back.addEventListener('error',()=>back.remove(),{once:true});card.append(back);}
  }
  card.append(description,close);overlay.append(card);
  // Keep the dialog inside the inventory panel, not the running VN story.
  panel.append(overlay);
  const keydown=(event)=>{
   if(event.key==='Escape'){event.preventDefault();event.stopImmediatePropagation();closeEvidenceDetail()}
   else if(event.key==='Tab'){event.preventDefault();close.focus()}
  };
  evidenceDetail={overlay,keydown,trigger};
  document.addEventListener('keydown',keydown,true);
  close.addEventListener('click',event=>{event.stopPropagation();closeEvidenceDetail()});
  overlay.addEventListener('click',event=>{if(event.target===overlay){event.stopPropagation();closeEvidenceDetail()}});
  close.focus({preventScroll:true});
 }
 // V622: use the exact V582 ending IDs for display only; never migrate acquisition keys.
 const V622_ENDING_IDS=new Set(['missing-bracelet','destroyed-document-1','destroyed-document-2','destroyed-document-3','destroyed-document-4','believer-register','accounting-ledger','burner-phone','leader-room-recording','escape-route']);
 function v622AcquiredItems(){
  const evidence=load(EVIDENCE,[]),sub=load(SUB_ITEMS,[]);
  return [...new Set([...(Array.isArray(evidence)?evidence:[]),...(Array.isArray(sub)?sub:[])])].filter(id=>typeof id==='string'&&id!=='yellow-key');
 }
 function evidence(){renderAcquiredItems(v622AcquiredItems().filter(id=>V622_ENDING_IDS.has(id)),false)}
 function subItems(){renderAcquiredItems(v622AcquiredItems().filter(id=>!V622_ENDING_IDS.has(id)),true)}
 function renderAcquiredItems(items,subItem){if(!items.length){empty(subItem?'아직 획득한 아이템이 없습니다.':'아직 획득한 증거품이 없습니다.');return}
  items.forEach(id=>{
   const info=evidenceInfo[id]||subInfo[id]||{name:id,description:'아이템 상세 정보가 등록되지 않았습니다.'};
   const card=make('div','inv-card inv-evidence');
   card.setAttribute('role','button');card.setAttribute('tabindex','0');
   card.setAttribute('aria-label',info.name+' 상세 정보 보기');
   if(info.image){
    const img=make('img','inv-evidence-art');
    img.alt=info.name+' 이미지';img.loading='lazy';img.decoding='async';img.src='story-illustrations/'+info.image+(info.image.endsWith('.webp')?'':'.png?v=641');
    // Hide a broken image without replacing the verified item name/description.
    img.addEventListener('error',()=>img.remove(),{once:true});
    card.append(img);
   }
   const body=make('div','inv-evidence-main');
   body.append(make('div','inv-item-name',info.name),make('div','inv-muted',info.description));
   if(id==='torn-note-1'||id==='complete-note'||id==='leader-room-recording'||id==='old-notebook')body.lastElementChild.style.whiteSpace='pre-line';
   card.append(body);content.append(card);
   card.addEventListener('click',event=>{event.stopPropagation();showEvidenceDetail(info,card,id,subItem)});
   card.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();event.stopPropagation();showEvidenceDetail(info,card,id,subItem)}});
  })
 }
 const affinityExpanded=new Set();
 function affinityHistoryLabel(r){
  const label=r.label||'스토리 진행';
  switch(r.kind){
   case 'prayer':return '새벽기도 · '+label;
   case 'room':return '오전활동 장소 · '+label;
   case 'person':return label;
   case 'morning-second':return '오전활동 2회차 · '+label;
   case 'sleep':case 'day4-sleep':case 'afternoon':return '오후활동 · '+label;
   case 'eunjae-police-visit':return '생활관 · 은재의 방 '+label+'번째 방문';
   default:return label;
  }
 }
 function affinityHistoryPanel(name){
  const box=make('div','inv-affinity-history');
  box.append(make('div','inv-muted',affinityModeLabel()+' · 현재 플레이 기록'));
  const records=load(AFFINITY_HISTORY,[]);
  const rows=Array.isArray(records)?records.filter(r=>r&&r.name===name).reverse():[];
  if(!rows.length){box.append(make('p','inv-muted','패치 이후 기록된 친밀도 변동 내역이 없습니다.'));return box;}
  for(const r of rows){
   const row=make('div','inv-affinity-row');
   const delta=Number(r.delta)||0;
   row.append(make('div','inv-muted',(r.day?r.day+'일차':'일차 미확인')+' · '+affinityHistoryLabel(r)),
    make('span','inv-affinity-value',r.kind==='lock'||r.kind==='unlock'?(r.kind==='lock'?'친밀도 잠금':'친밀도 잠금 해제')+' · '+r.after:r.before+' → '+r.after+' ('+(delta>0?'+':'')+delta+')'));
   box.append(row);
  }
  return box;
 }
 function people(){const values=getAffinity();const unread=new Set(getUnread());PEOPLE.forEach(([name,portrait])=>{
  const known=isMet(name);
  const score=Math.max(0,Math.min(100,Number(values[name])||0));
  const card=make('div','inv-card inv-person');
  if(isDeceased(name))card.classList.add('inv-deceased');
  if(unread.has(name) && known){
   card.classList.add('shindo-affinity-unread');
   card.setAttribute('role','button');
   card.setAttribute('tabindex','0');
   card.setAttribute('aria-label',name+' 친밀도 변경 확인');
   card.addEventListener('click',()=>acknowledgeAffinity(name));
   card.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();acknowledgeAffinity(name)}});
  }
  if(known&&portrait){const img=make('img','inv-avatar');img.alt=name+' 프로필';img.loading='lazy';img.decoding='async';img.src='story-portraits/'+portrait;img.onerror=()=>{img.replaceWith(make('div','inv-avatar inv-avatar-unknown','??'))};card.append(img)}
  else{card.append(make('div','inv-avatar inv-avatar-unknown',known?'??':'??'))}
  const main=make('div','inv-person-main'),top=make('div','inv-person-top');
  const unmeasurable=name==='한솔'&&load('shindo_v528_rapture_route',{})?.affinityUnmeasurable===true;
  top.append(make('span','',known?name:'??'),make('span','inv-person-score',known?(unmeasurable?'측정불가':score+' / 100'):'??'));
  const meter=make('div','inv-meter'),fill=make('div','inv-fill');fill.style.width=known?score+'%':'0%';
  meter.append(fill);main.append(top,meter);
  if(known&&!unmeasurable){
   const button=make('button','inv-affinity-toggle',affinityExpanded.has(name)?'변동 내역 닫기':'변동 내역 보기');
   button.type='button';button.setAttribute('aria-expanded',String(affinityExpanded.has(name)));
   button.addEventListener('keydown',e=>e.stopPropagation());
   button.addEventListener('click',e=>{e.stopPropagation();const open=!affinityExpanded.has(name);if(open)affinityExpanded.add(name);else affinityExpanded.delete(name);button.setAttribute('aria-expanded',String(open));button.textContent=open?'변동 내역 닫기':'변동 내역 보기';main.querySelector('.inv-affinity-history')?.remove();if(open)main.append(affinityHistoryPanel(name));});
   main.append(button);if(affinityExpanded.has(name))main.append(affinityHistoryPanel(name));
  }
  card.append(main);content.append(card)
 })}
 function history(){
  const saved=load(HISTORY,[]);const records=(Array.isArray(saved)?saved:[]).map(r=>({...r,label:String(r.label||'').replace(/고해(?:실|소)/g,'고해소')}));
  // Reconstruct only known saved selections. Do not fabricate missing clicks or timestamps.
  const past=[
   ['shindo_day2_prayer',['','새벽기도 참석','새벽기도 불참'],'새벽기도 선택',2],
   ['shindo_confession_branch',['','긍정적 발언','사제 포섭 시도'],'고해소 선택',1],
   ['shindo_day2_morning',null,'오전 활동 장소',2],
   ['shindo_prayer_branch_v99',['','단상 위 청소','자는 사람 깨우기','성경 한 장 넘기기','청소 돕기'],'기도관 활동',2],
   ['shindo_art_branch_v105',['','호랑이 그림 보기','캔버스 옮기기','예술당 조사하기'],'예술당 활동',2]
  ];
  const seen=new Set(records.map(x=>x.label));
  past.forEach(([key,options,title,day])=>{const value=localStorage.getItem(key);if(!value)return;
   const label=title+': '+(options?(options[Number(value)]||value):value);
   if(!seen.has(label)){records.unshift({label,type:'이전 저장 상태',day,date:null});seen.add(label)}
  });
  const progress=localStorage.getItem('shindo_story_progress_v37');
  if(progress!==null){const label=progress==='complete'?'현재 스토리 완료':'스토리 진행 위치 저장됨';
   const day=Number(localStorage.getItem(HISTORY_DAY))||null;
   records.unshift({label,type:'진행 상태',day,date:null})}
  if(!records.length){empty('아직 기록된 플레이 이력이 없습니다. 앞으로 선택하는 활동과 획득한 증거품이 이곳에 저장됩니다.');return}
  function knownDay(r){if(Number(r.day)>0)return Number(r.day);
   if(/새벽기도|오전 활동|기도관 활동|예술당 활동/.test(r.label||''))return 2;
   if(/고해(?:실|소) 선택/.test(r.label||''))return 1;
   return null;
  }
  records.slice().reverse().forEach(r=>{
   const card=make('div','inv-card inv-history');
   const day=knownDay(r);
   const title=(day?day+'일차 ':'일차 미확인 · ')+(r.label||'기록');
   card.append(make('strong','',title),make('span','inv-muted',r.type||'실행기록'));
   if(r.date){let date=r.date;try{date=new Date(r.date).toLocaleString('ko-KR')}catch(_){}card.append(make('span','inv-time',date))}
   content.append(card)
  });
 }


 // V497-2: read-only archive + manual save. Restore and transcript arrive in later stages.
 let v4972UiToken=0,v4972Busy=false,v4972Notice='',v4974LogOpen=false,v4974DayFilter='all',v4974LogError=false;
 // V780: use the V726 in-game calendar (Day 1 = Monday), never the device date.
 function v780SaveLabel(record){
  const day=Number(record.day);
  const weekdays=['월요일','화요일','수요일','목요일','금요일','토요일','일요일'];
  const valid=Number.isInteger(day)&&day>=1;
  return (valid?day+'일차':'일차 미확인')+'/'+(valid?weekdays[(day-1)%7]:'요일 미확인')+'/'+(record.place||'장소 미확인');
 }
 function saves(){
  const token=++v4972UiToken;
  if(v4974LogOpen){v4974ShowTranscript(token);return;}
  const actions=make('div','inv-save-actions');
  const transcript=make('button','inv-tab','대화 스크립트');transcript.type='button';transcript.disabled=v4972Busy;transcript.onclick=()=>{v4974LogOpen=true;v4974DayFilter='all';render()};
  const manual=make('button','inv-tab','직접저장');manual.type='button';manual.disabled=v4972Busy;
  actions.append(transcript,manual);content.append(actions);
  const notice=make('p','inv-muted',v4972Notice||'저장기록을 선택하면 해당 시점으로 돌아갈 수 있습니다.');content.append(notice);
  const list=make('div','inv-save-list');content.append(list);
  manual.onclick=async()=>{
   if(v4972Busy)return;v4972Busy=true;manual.disabled=true;
   try{await window.SHINDO_v4972ManualSave();v4972Notice='현재 플레이 시점이 저장되었습니다.';}
   catch(error){v4972Notice=error?.message||'저장에 실패했습니다.';if(v4972Notice==='고해소 탐색은 직접저장이 불가합니다.'||v4972Notice==='고발 선택 중에는 직접저장이 불가합니다.')window.alert(v4972Notice);}
   finally{v4972Busy=false;if(active==='saves')render()}
  };
  if(!window.SHINDO_saveArchiveV497){list.textContent='저장 기능을 불러올 수 없습니다.';return;}
  window.SHINDO_saveArchiveV497.list().then(records=>{
   if(active!=='saves'||token!==v4972UiToken||!list.isConnected)return;
   if(!records.length){list.append(make('p','inv-muted','아직 저장기록이 없습니다.'));return;}
   for(const r of records){const card=make('button','inv-card inv-history');card.type='button';card.style.cssText='width:100%;text-align:left;color:inherit';card.disabled=v4972Busy;card.onclick=async()=>{if(v4972Busy||!window.confirm('해당 시점으로 돌아가시겠습니까? 이후의 플레이 및 저장기록은 삭제됩니다.'))return;v4972Busy=true;card.disabled=true;try{await window.SHINDO_v4973Restore(r.id)}catch(e){v4972Notice=e.message||'복원에 실패했습니다.';v4972Busy=false;if(active==='saves')render()}};
    card.append(make('span','inv-muted',r.type==='auto'?'자동저장':'직접저장'),make('strong','',v780SaveLabel(r)),make('span','inv-muted',r.type==='auto'?'장소 시작 지점':(Number.isInteger(r.step)&&r.step>0?'스크립트 '+r.step+'번':'스크립트 순번 미확인')),make('span','inv-time',new Date(r.createdAt).toLocaleString('ko-KR')));list.append(card);}
  }).catch(()=>{if(list.isConnected)list.textContent='저장기록을 불러오지 못했습니다.'});
 }
 function v4974ShowTranscript(token){
  const actions=make('div','inv-save-actions');const back=make('button','inv-tab','← 저장기록');back.type='button';back.onclick=()=>{v4974LogOpen=false;render()};
  const filter=make('select','inv-transcript-filter');filter.setAttribute('aria-label','일차 선택');actions.append(back,filter);content.append(actions);
  const note=make('p','inv-muted',v4974LogError?'일부 대화 기록 저장에 실패했습니다.':'실제 플레이에서 기록된 대사 및 선택지만 표시합니다. 업데이트 이전의 대사는 소급 생성하지 않습니다.');content.append(note);
  const body=make('div','inv-transcript');content.append(body);body.textContent='불러오는 중…';
  window.SHINDO_saveArchiveV497.transcript().then(rows=>{
   if(active!=='saves'||!v4974LogOpen||token!==v4972UiToken||!body.isConnected)return;
   filter.append(new Option('전체 일차','all'));for(const day of [...new Set(rows.map(r=>r.day))].sort((a,b)=>a-b))filter.append(new Option(day+'일차',String(day)));
   filter.value=v4974DayFilter;if(!filter.value)filter.value='all';
   function draw(){body.replaceChildren();let group=null;const visible=rows.filter(r=>filter.value==='all'||String(r.day)===filter.value);
    if(!visible.length){body.append(make('p','inv-muted','아직 기록된 대화가 없습니다.'));return;}
    for(const r of visible){const next=r.day+'일차 '+r.place;if(next!==group){group=next;body.append(make('h3','inv-transcript-heading','— '+group+' —'));}
     const line=make('p','inv-transcript-line');line.append(make('span','inv-transcript-speaker',r.speaker+' / '));
     for(const part of r.parts||[]){const span=make('span','',part.text);if(part.bold)span.style.fontWeight='700';if(part.italic){span.style.fontStyle='italic';span.style.fontSynthesis='style';}line.append(span);}body.append(line);
    }
   }
   filter.onchange=()=>{v4974DayFilter=filter.value;draw()};draw();
  }).catch(()=>{if(body.isConnected)body.textContent='대화 스크립트를 불러오지 못했습니다.'});
 }
 document.addEventListener('shindo-v4974-transcript-error',()=>{v4974LogError=true});
 document.addEventListener('shindo-v4972-save-change' ,()=>{if(active==='saves'&&!v4972Busy&&!v4974LogOpen)render()});
 document.addEventListener('shindo-v4972-save-error',event=>{v4972Notice=event.detail;if(active==='saves')render()});
 // V815: one queued render per burst; direct tab/open actions still render immediately.
 let v815InventoryTicket=0,v815InventoryPending=false;
 function v815ScheduleInventoryRender(){
  if(v815InventoryPending||active==='saves'&&v4974LogOpen)return;
  v815InventoryPending=true;const ticket=++v815InventoryTicket;
  queueMicrotask(()=>{
   if(ticket!==v815InventoryTicket)return;
   v815InventoryPending=false;
   if(active==='saves'&&v4974LogOpen)return;
   render();
  });
 }
 function render(){++v815InventoryTicket;v815InventoryPending=false;closeEvidenceDetail(false);panel.querySelectorAll('.inv-tab').forEach(b=>{b.setAttribute('aria-selected',String(b.dataset.tab===active))});refreshUnreadIndicators();if(!drawer.classList.contains('is-open')){++v4972UiToken;if(content.childElementCount)content.replaceChildren();return;}content.replaceChildren();({evidence,sub:subItems,people,history,saves,hints:()=>window.SHINDO_hints788(content)})[active]()}
 panel.querySelectorAll('.inv-tab').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();const selectTab=()=>{active=b.dataset.tab;v4974LogOpen=false;render();content.scrollTop=0};
  if(b.dataset.tab==='hints')window.SHINDO_warn788(selectTab);else selectTab()}));
 document.addEventListener('shindo-inventory-change',v815ScheduleInventoryRender);
 document.getElementById('shindo-phone-toggle')?.addEventListener('click',()=>{closeEvidenceDetail(false);render()});
 document.getElementById('shindo-phone-putaway')?.addEventListener('click',()=>closeEvidenceDetail(false));
 // Story transitions can close the drawer without going through the putaway button.
 new MutationObserver(()=>{if(!drawer.classList.contains('is-open')){closeEvidenceDetail(false);++v4972UiToken;if(content.childElementCount)content.replaceChildren();}}).observe(drawer,{attributes:true,attributeFilter:['class']});
 window.SHINDO_recoverJoshuaV608?.();
 window.addEventListener('storage',render);render();
 // V623: independent UI-only tutorial flags (shindo_phone_ is excluded from story snapshots).
 const tutorialKeys={items:'shindo_phone_tutorial_items_v623',people:'shindo_phone_tutorial_people_v623'};
 const tutorialDone=new Set();let guide=null,guideKind='',guideStep=0,guideItemTab='evidence',guideFrame=0,checkFrame=0;
 const vn=document.getElementById('shindo-vn'),toggle=document.getElementById('shindo-phone-toggle');
 const guideStyle=document.createElement('style');guideStyle.textContent=`
 #sh-inventory-guide{position:fixed;inset:0;z-index:2147483640;overflow:hidden;font:15px/1.6 Pretendard,system-ui,sans-serif;color:#222;letter-spacing:-.035em;touch-action:none}
 #sh-inventory-guide[hidden]{display:none!important}
 #sh-inventory-guide .ig-focus{position:absolute;border:2px solid #84c6a3;border-radius:8px;box-shadow:0 0 0 200vmax rgba(0,0,0,.59);box-sizing:border-box;background:transparent;padding:0;cursor:default;pointer-events:none}
 #sh-inventory-guide .ig-focus.ig-clickable{pointer-events:auto;cursor:pointer}
 #sh-inventory-guide .ig-line{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible}
 #sh-inventory-guide .ig-card{position:absolute;box-sizing:border-box;width:min(340px,calc(100% - 32px));max-height:calc(100% - 24px);overflow:auto;background:#fafafa;border-radius:12px;padding:19px 20px 15px;box-shadow:0 8px 28px #0004;touch-action:pan-y}
 #sh-inventory-guide h2{font-size:18px;line-height:1.4;margin:0 0 10px;font-weight:750;color:#222}
 #sh-inventory-guide p{font-size:14px;line-height:1.6;white-space:pre-line;margin:0;color:#444}
 #sh-inventory-guide .ig-actions{display:flex;justify-content:flex-end;gap:8px;margin-top:16px}
 #sh-inventory-guide .ig-actions button{font:inherit;font-size:13px;font-weight:700;border:1px solid #ddd;border-radius:7px;background:white;color:#555;padding:8px 13px;cursor:pointer}
 #sh-inventory-guide .ig-actions .ig-next{background:#303632;color:#fff;border-color:#303632}
 @media(max-width:750px){#sh-inventory-guide .ig-card{width:min(330px,calc(100% - 32px));padding:16px}#sh-inventory-guide p{font-size:13px}}
 `;document.head.append(guideStyle);
 function tutorialSeen(k){return (k!=='items'&&tutorialDone.has(k))||localStorage.getItem(tutorialKeys[k])==='1'}
 function tutorialSafe(){
  if(!vn?.classList.contains('active')||!drawer.classList.contains('is-visible')||localStorage.getItem('shindo_story_started_v37')!=='1')return false;
  if(sessionStorage.getItem('svter_v4973_resume')||localStorage.getItem('svter_v585_test_backup')&&localStorage.getItem('svter_v589_test_restored')!=='1')return false;
  if(localStorage.getItem('shindo_v454_confessional_explore_deadline')||localStorage.getItem('shindo_v316_selection_deadline'))return false;
  if(document.querySelector('#sh-settings-overlay:not([hidden]),#shindo-feedback.sf-open'))return false;
  if(vn.querySelector('.shindo-evidence-overlay,.shindo-ending,.v454-lock-frame,.v471-transition-mask,.v454-countdown,.v454-lock-layer,.shindo-v316-targets[style*="display: flex"],.v316-target-panel'))return false;
  const dialogue=vn.querySelector('.vn-box');return !!dialogue&&dialogue.getClientRects().length>0&&getComputedStyle(dialogue).visibility!=='hidden';
 }
 function guidePosition(){
  if(!guideKind||!guide||guide.hidden)return;
  const target=guideStep===0?toggle:panel.querySelector(guideKind==='people'?'[data-tab="people"]':'[data-tab="evidence"]');
  const r=target?.getBoundingClientRect();if(!r)return;
  const b=guideStep===1&&guideKind==='items'?panel.querySelector('[data-tab="sub"]').getBoundingClientRect():r;
  const W=innerWidth,H=innerHeight,x=Math.max(0,r.left-4),y=Math.max(0,r.top-4),right=Math.min(W,Math.max(r.right,b.right)+4),bottom=Math.min(H,Math.max(r.bottom,b.bottom)+4);
  const w=Math.max(0,right-x),h=Math.max(0,bottom-y);const focus=guide.querySelector('.ig-focus'),card=guide.querySelector('.ig-card');
  Object.assign(focus.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
  const cw=card.offsetWidth,ch=card.offsetHeight,mobile=W<=750;let cx,cy;
  if(mobile||right+24+cw>W){cx=Math.max(12,Math.min(W-cw-12,(W-cw)/2));cy=guideStep===0?Math.max(12,y-ch-22):Math.min(H-ch-12,bottom+22);if(guideStep===1&&cy<bottom+10)cy=Math.max(12,y-ch-22);}
  else {cx=Math.min(W-cw-12,right+24);cy=Math.max(12,Math.min(H-ch-12,y+h/2-ch/2));}
  card.style.left=cx+'px';card.style.top=cy+'px';const line=guide.querySelector('line');
  const sx=(mobile||cx<right)?x+w/2:right,sy=(mobile||cx<right)?(cy<y?y:bottom):y+h/2;
  const ex=(mobile||cx<right)?Math.max(cx+12,Math.min(cx+cw-12,sx)):cx,ey=(mobile||cx<right)?(cy<y?cy+ch:cy):cy+ch/2;
  for(const [k,v] of Object.entries({x1:sx,y1:sy,x2:ex,y2:ey}))line.setAttribute(k,v);
  guideFrame=requestAnimationFrame(guidePosition);
 }
 function guideCopy(){
  const people=guideKind==='people',first=guideStep===0;
  if(!people){
   guide.querySelector('h2').textContent='인벤토리 안내';
   guide.querySelector('p').textContent='획득한 아이템은 인벤토리에서 다시 확인할 수 있습니다.\n\n아이템을 선택하면 상세한 내용을 열람할 수 있습니다.\n\n수집한 아이템에는 이곳의 비밀과 신도들에 관한 이야기가 담겨 있을지도 모릅니다.';
   const focus=guide.querySelector('.ig-focus');focus.classList.remove('ig-clickable');focus.disabled=true;focus.tabIndex=-1;
   guide.querySelector('.ig-next').textContent='확인';guide.querySelector('.ig-skip').hidden=true;return;
  }
  guide.querySelector('.ig-skip').hidden=false;
  guide.querySelector('h2').textContent=first?'인벤토리 안내':people?'친밀도 안내':'증거와 아이템';
  guide.querySelector('p').textContent=first?(people?'이름을 알게 된 인물은 인벤토리에서 확인할 수 있어요. 화면 왼쪽의 화살표를 눌러보세요.':'획득한 증거와 아이템은 인벤토리에서 언제든지 확인할 수 있어요. 화면 왼쪽의 화살표를 눌러보세요.'):(people?'이름을 알게 된 인물은 친밀도 목록에서 확인할 수 있어요.\n당신의 행동과 선택에 따라 친밀도가 달라지며, 이는 앞으로의 이야기에 영향을 줄 수 있어요.':'증거는 앞으로의 이야기에 중요한 영향을 줄 수 있어요.\n아이템은 게임을 진행하며 획득한 물품이에요. 획득한 물품을 누르면 자세한 내용을 확인할 수 있어요.');
  const focus=guide.querySelector('.ig-focus');focus.classList.toggle('ig-clickable',first);focus.disabled=!first;focus.tabIndex=first?0:-1;
  guide.querySelector('.ig-next').textContent=first?'열어보기':'확인';
 }
 function finishGuide(mark=true){
  if(!guideKind)return;const old=guideKind;guideKind='';cancelAnimationFrame(guideFrame);guide.hidden=true;
  if(mark){tutorialDone.add(old);try{localStorage.setItem(tutorialKeys[old],'1')}catch(_){}}
  if(drawer.classList.contains('is-open'))panel.querySelector('[data-tab="'+active+'"]')?.focus({preventScroll:true});else toggle?.focus({preventScroll:true});
  scheduleTutorial();
 }
 function advanceGuide(){
  if(!guideKind)return;if(guideKind==='items'||guideStep===1){finishGuide();return;}
  guideStep=1;active=guideKind==='people'?'people':guideItemTab;v4974LogOpen=false;
  if(!drawer.classList.contains('is-open'))toggle.click();else render();
  guideCopy();guide.querySelector('.ig-next').focus({preventScroll:true});
 }
 function startGuide(k){
  if(!guide){guide=document.createElement('div');guide.id='sh-inventory-guide';guide.hidden=true;guide.innerHTML='<button type="button" class="ig-focus" aria-label="인벤토리 열기"></button><svg class="ig-line" aria-hidden="true"><line stroke="#84c6a3" stroke-width="2"/></svg><section class="ig-card" role="dialog" aria-modal="true" aria-labelledby="ig-title" aria-describedby="ig-copy"><h2 id="ig-title"></h2><p id="ig-copy"></p><div class="ig-actions"><button type="button" class="ig-skip">닫기</button><button type="button" class="ig-next">열어보기</button></div></section>';document.body.append(guide);
   guide.querySelector('.ig-focus').onclick=advanceGuide;guide.querySelector('.ig-next').onclick=advanceGuide;guide.querySelector('.ig-skip').onclick=()=>finishGuide();
   for(const t of ['click','pointerdown','pointerup','touchstart','touchend','keyup'])guide.addEventListener(t,e=>e.stopPropagation());
  }
  guideKind=k;guideStep=drawer.classList.contains('is-open')?1:0;guideItemTab=v622AcquiredItems().some(id=>V622_ENDING_IDS.has(id))?'evidence':'sub';
  if(guideStep===1){active=k==='people'?'people':guideItemTab;v4974LogOpen=false;render();}
  guideCopy();guide.hidden=false;guide.querySelector('.ig-next').focus({preventScroll:true});guidePosition();
 }
 // Keyboard events must never propagate to the VN's Space/Enter shortcut.
 document.addEventListener('keydown',e=>{if(!guideKind)return;e.stopImmediatePropagation();if(e.key==='Escape'){e.preventDefault();finishGuide();}else if(e.key==='Tab'){e.preventDefault();const buttons=[...guide.querySelectorAll('button:not([disabled])')];const i=buttons.indexOf(document.activeElement);buttons[(i+(e.shiftKey?-1:1)+buttons.length)%buttons.length]?.focus();}else if((e.key==='Enter'||e.key===' ')&&!guide.contains(e.target)){e.preventDefault();}},true);
 function checkTutorial(){checkFrame=0;if(guideKind){if(!tutorialSafe())finishGuide(false);return;}if(tutorialSeen('items')&&tutorialSeen('people'))return;if(!tutorialSafe())return;
  if(!tutorialSeen('items')&&v622AcquiredItems().length){startGuide('items');return;}
  if(!tutorialSeen('people')&&PEOPLE.some(([name])=>isMet(name))){startGuide('people');}
 }
 function scheduleTutorial(){if(!checkFrame)checkFrame=requestAnimationFrame(checkTutorial);}
 document.addEventListener('shindo-inventory-change',scheduleTutorial);window.addEventListener('storage',scheduleTutorial);window.addEventListener('pageshow',scheduleTutorial);
 // DOM changes catch name reveals derived from the prologue index and the end of acquisition overlays.
 if(vn)new MutationObserver(scheduleTutorial).observe(vn,{childList:true,subtree:true,attributes:true,attributeFilter:['class','style','hidden']});
 new MutationObserver(scheduleTutorial).observe(drawer,{attributes:true,attributeFilter:['class']});
 // Settings/feedback may be closed without a story mutation.
 document.addEventListener('click',scheduleTutorial,true);
 scheduleTutorial();
})();
