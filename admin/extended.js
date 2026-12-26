/* Additional analytics: aggregated, administrator-only, no client telemetry. */
'use strict';
let ext=null, backup=null, extSeq=0, neverPage=0;
const itemNames={...evidence,...ordinary};
const endList=Object.keys(endings);
const cleanRows=x=>Array.isArray(x)?x:[];
const sumRows=x=>cleanRows(x).reduce((s,r)=>s+n(r.n),0);
const asMap=x=>Object.fromEntries(cleanRows(x).map(r=>[r.name??r.label,n(r.n)]));
const counted=(label,count,total)=>row(label,n(count),n(total));
function emptyTo(id,message='집계된 데이터가 없습니다.'){ $(id).replaceChildren(el('p','empty',message)); }
function ranked(id,data,total,labels={},limit=Infinity){
 const entries=Object.entries(data).sort((a,b)=>n(b[1])-n(a[1])||a[0].localeCompare(b[0],'ko')).slice(0,limit);
 if(!entries.length){emptyTo(id);return;}
 $(id).replaceChildren(...entries.map(([key,value])=>counted(labels[key]||key,value,total)));
}
function table(id,headers,data){
 const t=el('table','data-table'),h=el('thead'),hr=el('tr');
 headers.forEach(x=>{const c=el('th','',x);c.scope='col';hr.append(c);});h.append(hr);t.append(h);
 const body=el('tbody');
 for(const values of data){const tr=el('tr');for(const x of values)tr.append(el('td','',String(x??'—')));body.append(tr);}
 t.append(body);const host=$(id);host.replaceChildren(data.length?t:el('p','empty','집계된 데이터가 없습니다.'));
}
function magnitude(id,values,label,xkey='n'){
 const arr=cleanRows(values);if(!arr.length){emptyTo(id);return;}
 const peak=Math.max(1,...arr.map(r=>n(r[xkey])));
 $(id).replaceChildren(...arr.map(r=>{const x=el('div','row magnitude'),name=el('span','name',label(r)),bar=el('div','track'),fill=el('div','fill'),val=el('span','num',fmt(r[xkey])+'건');fill.style.width=(100*n(r[xkey])/peak)+'%';bar.append(fill);x.append(name,bar,val);return x;}));
}
function endingAvg(){
 const rowsBy=Object.fromEntries(cleanRows(ext.ending_items).map(r=>[r.ending,r]));
 function avg(which,target,max){
  const r=endList.map(k=>({label:endings[k],v:rowsBy[k]?.[which],count:n(rowsBy[k]?.n)})).sort((a,b)=>n(b.v)-n(a.v));
  $(target).replaceChildren(...r.map(a=>{const d=el('div','row'),label=el('span','name',a.label),track=el('div','track'),fill=el('div','fill'),num=el('span','num',a.count?n(a.v).toFixed(2)+'개':'—');fill.style.width=(a.count?100*n(a.v)/max:0)+'%';track.append(fill);num.append(el('small','',fmt(a.count)+'건'));d.append(label,track,num);return d;}));
 }
 avg('avg_evidence','avgEvidence',10);avg('avg_ordinary','avgOrdinary',7);
 $('joinNote').textContent='연결된 엔딩·아이템 기록 '+fmt(ext.linked_item_total)+'건 / 아이템 기록 '+fmt(stats.item_total)+'건'+(n(ext.unmapped_item_total)?' · 해석되지 않은 엔딩 ID '+fmt(ext.unmapped_item_total)+'건 제외':'');
}
function endingItem(){
 if(!ext)return;const key=$('endingItemSelect').value,selected=cleanRows(ext.ending_items).find(r=>r.ending===key),den=n(selected?.n);
 $('endingItemNote').textContent=endings[key]+' 엔딩의 아이템 보유 기록 '+fmt(den)+'건 (분모)';
 const found=cleanRows(ext.item_rates).filter(r=>r.ending===key);
 rows('endingEvidence',evidence,Object.fromEntries(found.filter(r=>r.kind==='evidence').map(r=>[r.item,n(r.n)])),den);
 rows('endingOrdinary',ordinary,Object.fromEntries(found.filter(r=>r.kind==='ordinary').map(r=>[r.item,n(r.n)])),den);
}
function dist(){
 if(!ext)return;const size=Number($('evidenceSize').value),found=cleanRows(ext.evidence_distribution).filter(r=>n(r.size)===size),den=sumRows(found);
 $('distNote').textContent='증거 '+size+'개 보유 엔딩 기록 '+fmt(den)+'건 (분모)';
 rows('distribution',endings,Object.fromEntries(found.map(r=>[r.ending,n(r.n)])),den,true);
}
function pairs(){
 if(!ext)return;const x=$('pairedItem').value;
 const data=cleanRows(ext.item_pairs).filter(r=>!x||r.first_item===x||r.second_item===x);
 const den=x?n((stats.evidence||{})[x]??(stats.ordinary||{})[x]):n(stats.item_total);
 $('pairNote').textContent=(x?itemNames[x]+' 보유 플레이 기준':'아이템 기록이 있는 전체 엔딩 기준')+' · '+fmt(den)+'건';
 const rows=data.map(r=>[x?itemNames[r.first_item===x?r.second_item:r.first_item]??r.first_item:(itemNames[r.first_item]||r.first_item)+' + '+(itemNames[r.second_item]||r.second_item),fmt(r.n),ratio(n(r.n),den)]);
 table('pairsTable',['동시 보유 아이템','동시 보유 건수','비율'],rows);
}
function groupDay(data,day){
 const map={};for(const r of cleanRows(data)){if(day&&String(r.day)!==day)continue;map[r.name]=n(map[r.name])+n(r.n);}return map;
}
function characters(){
 if(!ext)return;const day=$('characterDay').value,all=groupDay(ext.accusations,day),unknown=n(all['대상 미기록']);delete all['대상 미기록'];
 const count=Object.values(all).reduce((a,b)=>a+n(b),0);
 $('accuseNote').textContent='대상이 기록된 고발 '+fmt(count)+'건 · 대상 미기록 '+fmt(unknown)+'건(순위 제외)';
 ranked('accusations',all,count);const rm=groupDay(ext.rooms,day);ranked('rooms',rm,Object.values(rm).reduce((a,b)=>a+n(b),0));
 const c=asMap(ext.police);rows('policeContact',{'접선':'접선 · 말한다','미접선':'미접선 · 말하지 않는다'},c,sumRows(ext.police));
}
function never(){
 if(!ext)return;const filter=$('neverSearch').value.trim().toLowerCase(),min=Math.max(1,n($('neverMin').value)||1);
 const list=cleanRows(ext.never_chosen).filter(r=>n(r.exposure)>=min&&[r.question,r.answer,r.day+'일차',r.scene].join(' ').toLowerCase().includes(filter));
 const per=25;neverPage=Math.max(0,Math.min(neverPage,Math.ceil(list.length/per)-1));
 table('neverTable',['일차 / 장면','질문','미선택 답변','표시 건수'],list.slice(neverPage*per,(neverPage+1)*per).map(r=>[r.day+'일차 / '+r.scene,r.question,r.answer,fmt(r.exposure)]));
 $('neverCount').textContent=fmt(list.length)+'개 · '+(neverPage+1)+' / '+Math.max(1,Math.ceil(list.length/per));
 $('neverPrev').disabled=neverPage===0;$('neverNext').disabled=(neverPage+1)*per>=list.length;
}
function timeline(){
 const days=Object.fromEntries(cleanRows(ext.days).map(r=>[r.day,n(r.n)]));
 magnitude('storyDays',Array.from({length:13},(_,i)=>({day:i+1,n:days[i+1]||0})),r=>r.day+'일차');
 $('day14Note').textContent=days[14]?'14일차로 기록된 예외 이벤트 '+fmt(days[14])+'건 (별도 확인 필요)':'';
 const hour=Object.fromEntries(cleanRows(ext.hours).map(r=>[r.hour,n(r.n)]));
 magnitude('hours',Array.from({length:24},(_,i)=>({hour:i,n:hour[i]||0})),r=>String(r.hour).padStart(2,'0')+'시');
 const d=cleanRows(ext.calendar);magnitude('calendar',d,r=>r.day);
}
function bugs(){
 const b=ext.bugs;if(!b?.available){$('bugNote').textContent='버그 제보 테이블이 아직 연결되지 않았습니다.';for(const id of ['bugEnv','bugCategory','bugDay','bugScene','bugVersion','bugPolice','bugStatus','bugCalendar'])emptyTo(id,'데이터 없음');return;}
 const den=n(b.total),r=cleanRows(b.groups);
 const groups=kind=>r.filter(x=>x.kind===kind);
 const done=n(groups('status').find(x=>x.label==='수정 완료')?.n);
 $('bugNote').textContent='전체 '+fmt(den)+'건 · 수정 완료 '+fmt(done)+'건 ('+ratio(done,den)+') · 제보 내용과 첨부파일은 기존 관리자 페이지에서 확인';
 for(const [kind,id] of [['environment','bugEnv'],['category','bugCategory'],['day','bugDay'],['scene','bugScene'],['version','bugVersion'],['police','bugPolice'],['status','bugStatus']])ranked(id,asMap(groups(kind)),den,{},kind==='scene'?25:Infinity);
 magnitude('bugCalendar',groups('calendar').sort((a,b)=>a.label.localeCompare(b.label)),x=>x.label);
}
function backupStats(){
 if(!backup)return;
 const total=n(backup.account_total),complete=n(backup.complete_total);
 const avg=n(backup.avg_endings),median=n(backup.median_endings);
 $('backupMetrics').replaceChildren(
  metric('백업 계정',fmt(total),'명'),
  metric('평균 해금 엔딩',avg.toFixed(2),'개'),
  metric('중앙 해금 엔딩',median.toFixed(1),'개'),
  metric('22개 완주',fmt(complete),'명')
 );
 $('backupNote').textContent=total
  ? '완주율 '+ratio(complete,total)+' · 최근 7일 갱신 '+fmt(backup.recent_7_total)+'명 · 최근 30일 갱신 '+fmt(backup.recent_30_total)+'명'
  : '아직 등록된 플레이어 백업이 없습니다.';
 const unlocks=Object.fromEntries(cleanRows(backup.ending_unlocks).map(r=>[r.ending,n(r.n)]));
 rows('backupEndings',endings,unlocks,total,true);
 const dist=cleanRows(backup.distribution).sort((a,b)=>n(a.unlocked)-n(b.unlocked));
 table('backupDistribution',['해금 엔딩 수','플레이어 수','비율'],dist.map(r=>[n(r.unlocked)+'개',fmt(r.n),ratio(n(r.n),total)]));
 const milestones=cleanRows(backup.milestones);
 table('backupMilestones',['기준','플레이어 수','비율'],milestones.map(r=>[n(r.threshold)+'개 이상',fmt(r.n),ratio(n(r.n),total)]));
 magnitude('backupCalendar',cleanRows(backup.calendar),r=>r.day);
}
function showExtended(tab){
 if(tab==='backup'){
  if(!backup)return;
  backupStats();
 }else{
  if(!ext)return;
 if(tab==='ending'){endingAvg();dist()}
 if(tab==='items'){endingItem();pairs()}
 if(tab==='choices')never();
 if(tab==='characters')characters();
 if(tab==='time')timeline();
 if(tab==='bugs')bugs();
 }
 $(tab).querySelectorAll('[data-ext-body]').forEach(x=>x.hidden=false);
 $(tab).querySelectorAll('[data-ext-state]').forEach(x=>x.hidden=true);
}
function clearExtended(){
 extSeq++;ext=null;backup=null;neverPage=0;
 document.querySelectorAll('[data-ext-body]').forEach(x=>x.hidden=true);
 document.querySelectorAll('[data-ext-state]').forEach(x=>{x.hidden=false;x.textContent='확장 통계를 불러오는 중…'});
 document.querySelectorAll('[data-ext-result]').forEach(x=>x.replaceChildren());
}
async function refreshExtended(tab){
 const seq=++extSeq,auth=token,epoch=sessionEpoch,host=$(tab);
 if(tab==='backup')backup=null;else ext=null;
 const state=host.querySelectorAll('[data-ext-state]');
 if(!host.querySelector('[data-ext-body]'))return;
 state.forEach(x=>{x.hidden=false;x.textContent='확장 통계를 불러오는 중…'});
 try{
  const result=tab==='backup'
   ? await post('/rest/v1/rpc/get_shindo_admin_backup_stats_v862',{},auth)
   : await post('/rest/v1/rpc/get_shindo_admin_extended_stats_v860',{p_section:tab},auth);
  if(seq!==extSeq||epoch!==sessionEpoch||token!==auth||tab!==activeTab())return;
  if(tab==='backup'){
   if(!result||!Array.isArray(result.ending_unlocks)||!Array.isArray(result.distribution)||!Array.isArray(result.milestones))throw Error('Unexpected backup statistics response');
   backup=result;showExtended(tab);return;
  }
  if(!result||!Array.isArray(result.ending_items)||!Array.isArray(result.days))throw Error('Unexpected statistics response');
  ext=result;showExtended(tab);
  if(!stats.rollup?.backfill_done&&['choices','characters','time'].includes(tab)){$('status').textContent+=' · 초기 집계 중(부분 통계)'}
 }catch(err){
  if(seq!==extSeq||epoch!==sessionEpoch)return;
  if(err.status===401||err.status===403){signOut('로그인 세션이 만료됐거나 관리자 권한이 없습니다.');return}
  state.forEach(x=>{x.hidden=false;x.textContent='확장 통계: '+(tab==='backup'&&err.status===404?'V862 SQL 설치 필요':errorLabel(err))+' · 기존 표시 결과는 이전 조회 기준입니다.'});
 }
}
for(const id of endList)$('endingItemSelect').append(new Option(endings[id],id));
for(let i=0;i<=10;i++)$('evidenceSize').append(new Option(i+'개',String(i)));
for(const [id,name] of Object.entries(itemNames))$('pairedItem').append(new Option(name,id));
for(let i=1;i<=13;i++)$('characterDay').append(new Option(i+'일차',String(i)));
$('endingItemSelect').onchange=endingItem;$('evidenceSize').onchange=dist;$('pairedItem').onchange=pairs;$('characterDay').onchange=characters;
$('neverSearch').oninput=$('neverMin').onchange=()=>{neverPage=0;never();};$('neverPrev').onclick=()=>{neverPage--;never();};$('neverNext').onclick=()=>{neverPage++;never();};
