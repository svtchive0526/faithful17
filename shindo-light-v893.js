/* SHINDO light mode — optional guidance and isolated playthroughs. */
(()=>{
'use strict';
const session=window.SHINDO_lightSession;
if(!session)return;
const names={salvation:'구원',flight:'도주',judgment:'심판',escape:'탈출',gyeolsok:'결속',dogodai:'독고다이',gyeollyeol:'결렬',gaekgi:'객기',doksil:'독실',tongkwae:'통쾌',wiban:'위반',hyungje:'형제',sunjik:'순직',revenge:'복수',rapture:'휴거',jilsi:'질시',fanatic:'광신도',mollak:'몰락',shortfall:'미달',gunshot:'총살',opan:'오판',haego:'해고'};
// Room names and action labels match the in-game menus. Conditions are advisory;
// the story remains responsible for deciding the actual ending.
const guides={
 salvation:{note:'조슈아 친밀도 90 이상을 유지하고 증거 10개를 모아 탈출하세요.'},
 flight:{note:'일반 루트에서 증거 6~9개를 모으세요. 전부 모았다면 조슈아 친밀도 90 미만이 필요해요.'},
 judgment:{note:'경찰과 협력하고 전원 생존, 석민의 광신도화 방지, 증거 1개 이상을 목표로 하세요.'},
 escape:{note:'경찰과 협력해 탈출하세요. 경찰 생존자가 1명 이상이고 석민 신도화 또는 일부 경찰 사망 조건이 필요합니다.'},
 shortfall:{note:'메인루트에서 증거를 1~5개 확보한 뒤 탈출하세요.'},
 haego:{note:'증거를 수집하지 않은 상태로 탈출을 시도하세요.'},
 gunshot:{note:'탈출 과정에서 총살로 이어지는 실패 선택을 확인하세요.'},
 fanatic:{note:'7~11일차에 승관을 먼저 고발한 뒤 나머지 경찰도 고발하세요.'},
 revenge:{note:'승관은 남겨 두세요. 정한·순영·석민 중 마지막 고발 다음 날 공양제에서 승관 친밀도가 70 이하여야 해요.'},
 sunjik:{note:'경찰 루트에서 석민이 생존한 채로 7일차 기도관에서 거짓말을 선택하세요.'},
 mollak:{note:'경찰 루트에서 정한·석민을 생존시키고 정한 친밀도 50 미만으로 7일차 기도관에서 석민에게 직언하세요.'},
 gaekgi:{note:'경찰루트에서 순영을 생존시키고 탈출 중 컴퓨터 조작을 맡기세요.'},
 opan:{note:'준휘가 생존한 상태에서 탈출로를 잘못 선택하는 분기로 진행하세요.'},
 dogodai:{note:'경찰루트에서 경찰의 협력 제안을 거절하세요.'},
 jilsi:{note:'기도관의 청소 돕기로 찬을 만나고 준휘·원우·명호·한솔 중 생존해 있는 사제의 친밀도를 각각 80 이상으로 유지하세요.'},
 doksil:{note:'원우에게 신분을 털어놓거나 고해소에서 정보를 캐내는 분기를 선택하세요.'},
 tongkwae:{note:'4일차 이후 고해소에서 원우를 고발 대상으로 지목하세요.'},
 gyeolsok:{note:'승철이 살아 있을 때 4~6일차에 고발하세요. 명호 친밀도가 60 이상이면 준휘와 한솔을 피하세요.'},
 hyungje:{note:'명호 친밀도를 60 이상으로 올리고 4~6일차에 준휘나 한솔을 고발하세요.'},
 gyeollyeol:{note:'준휘를 생존시키고 오후 탈출 시도와 고해소 탐색에서 준휘와의 대화를 실패하세요.'},
 rapture:{note:'오전 첫 활동에서 준휘·명호·조슈아를 만나고 7~11일차에 고발하세요. 한솔은 생존하고 친밀도가 80 이상이어야 해요.'},
 wiban:{note:'지훈이 생존한 상태에서 오전 방에서 자료 정리를 3회 이상 선택하세요.'}
};
function make(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;}
function button(text,fn){const e=make('button','',text);e.type='button';e.onclick=fn;return e;}
let dialog=null,panel=null,launcher=null,expanded=false,selected=null,body=null;
function closeDialog(){if(dialog){dialog.close();dialog.remove();dialog=null;}}
function modal(title){closeDialog();dialog=make('dialog','sh-light-dialog');dialog.append(make('h2','',title));document.body.append(dialog);dialog.addEventListener('close',()=>{if(dialog&&!dialog.open){dialog.remove();dialog=null;}});dialog.showModal();return dialog;}
function start(id){session.start(id);location.reload();}
function stop(){if(!confirm('라이트 모드를 종료하고 일반 플레이로 돌아갈까요?'))return;session.stop();location.reload();}
function goals(onPick){selected=session.get()?.goal||null;const d=modal('목표 엔딩');const list=make('div','sh-light-goals');const detail=make('p','sh-light-detail','목표 엔딩을 선택하세요.');const go=button(session.active?'목표 변경':'공략 시작',()=>{if(!selected)return;if(session.active){session.goal(selected);closeDialog();refresh();}else onPick(selected);});go.disabled=!selected;
 for(const [group,ids] of [['진엔딩',Object.keys(names).slice(0,4)],['기타 엔딩',Object.keys(names).slice(4)]]){
  list.append(make('h3','',group));const grid=make('div','sh-light-grid');list.append(grid);
  for(const id of ids){const b=button(names[id],()=>{selected=id;for(const x of list.querySelectorAll('button'))x.setAttribute('aria-pressed',String(x===b));detail.textContent=guides[id].note;go.disabled=false;});b.setAttribute('aria-pressed',String(selected===id));grid.append(b);}
 }
 if(selected)detail.textContent=guides[selected].note;
 d.append(list,detail,go,button('취소',closeDialog));
}
window.SHINDO_openLight=()=>{
 const d=modal('신도 라이트 모드');
 d.append(make('p','',session.active?'현재 목표 · '+(names[session.get()?.goal]||''):'1일차 도입부터 시작합니다. 일반 모드의 진행도는 그대로 유지됩니다.'));
 d.append(make('p','sh-light-detail','두 모드에서 해금한 엔딩은 이 기기의 도감에 함께 기록되며, 어느 모드에서든 다시 볼 수 있습니다.'));
 d.append(button(session.active?'목표 변경':'목표 엔딩 선택',()=>goals(start)));
 if(session.active)d.append(button('라이트 모드 끄기',stop));
 d.append(button('닫기',closeDialog));
};
const style=make('style');style.textContent=`
.sh-light-dialog,.sh-light-panel{font-family:Pretendard,system-ui,sans-serif;letter-spacing:-.035em;color:#eee;background:#191919;border:1px solid #494141;border-radius:14px;box-shadow:0 12px 35px #0008}
.sh-light-dialog{width:min(440px,calc(100vw - 28px));max-height:calc(100dvh - 28px);overflow:auto;padding:20px;z-index:2147483646}
.sh-light-dialog::backdrop{background:#0009}.sh-light-dialog h2,.sh-light-panel h2{font-size:19px;margin:0 0 14px}.sh-light-dialog h3{font-size:14px;margin:14px 0 7px;color:#ccc}
.sh-light-dialog button,.sh-light-panel button,.sh-light-launch{font:inherit;color:#eee;background:#292929;border:1px solid #555;border-radius:7px;padding:9px 12px;cursor:pointer}
.sh-light-dialog>button{margin:5px 5px 0 0}.sh-light-dialog button:disabled{opacity:.5;cursor:default}
.sh-light-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}.sh-light-grid button[aria-pressed=true]{border-color:#e35b5b;background:#442323}
.sh-light-detail,.sh-light-panel p{font-size:14px;line-height:1.55;overflow-wrap:anywhere}
.sh-light-launch{position:fixed;right:12px;top:70px;z-index:30020;font:600 13px Pretendard,system-ui,sans-serif;background:#252020;border-color:#a84b4b}
.sh-light-panel{position:fixed;right:12px;top:112px;width:min(310px,calc(100vw - 24px));max-height:calc(100dvh - 130px);overflow:auto;padding:16px;z-index:30020}
.sh-light-panel[hidden],.sh-light-launch[hidden]{display:none!important}.sh-light-panel header{display:flex;align-items:center;justify-content:space-between;gap:8px}.sh-light-panel h2{margin:0}.sh-light-panel small{color:#bbb}.sh-light-panel .goal{color:#f18d8d;font-weight:700}
.sh-light-dialog,.sh-light-panel{box-sizing:border-box}
.sh-light-grid button{box-sizing:border-box;min-width:0;white-space:nowrap;padding:9px 3px;min-height:40px;font-size:clamp(12px,3.7vw,14px);line-height:1.4;letter-spacing:-.035em}
@media(max-width:359px){.sh-light-dialog{padding:14px}.sh-light-grid{gap:4px}}
@media(max-width:319px){.sh-light-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
.sh-light-actions{display:flex;flex-wrap:wrap;gap:12px;align-items:center}
.sh-light-actions button{white-space:nowrap;font-size:14px}
.sh-light-compare,.sh-light-checklist{font-size:13px;line-height:1.55;word-break:keep-all;padding:10px 11px;background:#222;border:1px solid #3b3b3b;border-radius:8px;margin:10px 0}
.sh-light-compare>div{display:grid;grid-template-columns:62px 1fr;gap:0 6px}
.sh-light-compare>div+div{border-top:1px solid #444;margin-top:7px;padding-top:7px}
.sh-light-compare strong,.sh-light-checklist b{color:#f1d5ac}
.sh-light-compare em{grid-column:2;color:#b9decf;font-style:normal;font-variant-numeric:tabular-nums}
.sh-light-checklist div{margin-top:4px}
.sh-light-panel .sh-light-jeonghan{color:#f1d5ac;word-break:keep-all}
.sh-light-panel .sh-light-tip{border-left:2px solid #db8888;background:#282222;padding:9px 11px;word-break:keep-all;margin:10px 0}
#shindo-vn button[data-sh-light-mark]{--mark-color:#9adbbd;outline:2px solid var(--mark-color)!important;outline-offset:1px}
#shindo-vn button[data-sh-light-mark="목표"]{--mark-color:#ffacac}
#shindo-vn button[data-sh-light-mark="위험"]{--mark-color:#ff7979}
#shindo-vn button[data-sh-light-mark="주의"]{--mark-color:#f4c780}
#shindo-vn button:is([data-sh-light-mark="진행"],[data-sh-light-mark="동일"],[data-sh-light-mark="허탕"],[data-sh-light-mark="별도 진행"]){--mark-color:#b8bcc2}
#shindo-vn button[data-sh-light-mark]::before{content:attr(data-sh-light-mark);display:inline-block;margin-right:7px;padding:2px 5px;vertical-align:middle;font:700 11px/1.35 Pretendard,system-ui,sans-serif;color:#161616;background:var(--mark-color);letter-spacing:0;white-space:nowrap;border-radius:4px}
#shindo-vn .shindo-v316-targets button.v316-card[data-sh-light-mark]{position:relative}
#shindo-vn .shindo-v316-targets button.v316-card[data-sh-light-mark]::before{position:absolute;top:2px;left:2px;z-index:1;pointer-events:none}
@media(max-width:600px){.sh-light-panel{top:auto;bottom:12px;max-height:50dvh;width:calc(100vw - 24px)}.sh-light-launch{top:60px}}
`;document.head.append(style);
if(!session.active)return;
launcher=button('라이트 ◂',()=>{expanded=!expanded;refresh();});launcher.className='sh-light-launch';
panel=make('aside','sh-light-panel');panel.hidden=true;panel.setAttribute('aria-label','라이트 어시스턴트');document.body.append(launcher,panel);
// Read the same scoped storage as the story. The prerequisite is not an ending item.
function guideRead(key,fallback){try{return JSON.parse(localStorage.getItem(key)||'null')??fallback;}catch(_){return fallback;}}
function guidePackageOwned(){
 const items=guideRead('shindo_evidence_items_v105',[]);
 if(Array.isArray(items)&&items.includes('escape-package'))return true;
 if(['shindo_escape_package_owned','shindo_has_escape_package'].some(k=>['1','true'].includes(localStorage.getItem(k))))return true;
 const match=value=>typeof value==='string'?['escape-package','탈출패키지','탈출 패키지','escape_package','escapePackage'].includes(value):
  Array.isArray(value)?value.some(match):value&&typeof value==='object'?['id','key','slug','name'].some(k=>match(value[k])):false;
 return ['shindo_inventory_items_v167','shindo_items_v1','shindo_item_items_v1'].some(k=>match(guideRead(k,null)));
}
function guideRoomVisits(s){
 const days=new Set((Array.isArray(s.visits?.['living:2'])?s.visits['living:2']:[]).filter(d=>Number.isInteger(d)&&d>=2&&d<s.day));
 const history=guideRead('shindo_play_history_v107',[]);
 if(Array.isArray(history))for(const row of history){
  const d=Number(row?.day);
  if(Number.isInteger(d)&&d>=2&&d<s.day&&row.type==='선택'&&['생활관 활동: ??의 방에서 대화','생활관 활동: 은재의 방에서 대화'].includes(row.label))days.add(d);
 }
 if(s.day>2&&localStorage.getItem('shindo_day2_morning')==='생활관'&&localStorage.getItem('shindo_living_branch_v156')==='2')days.add(2);
 if(s.day>3&&localStorage.getItem('shindo_day3_location_v219')==='생활관'&&localStorage.getItem('shindo_day3_living_branch_v219')==='2'&&
  !(Array.isArray(history)&&history.some(r=>Number(r?.day)===3&&r.type==='선택'&&String(r.label||'').startsWith('생활관 활동:'))))days.add(3);
 return days.size;
}
function state(goal,afternoon){try{
 const s=window.SHINDO_lightStoryState?.(goal,afternoon)||null;
 if(s&&goal==='salvation'){s.packageOwned=guidePackageOwned();s.packageVisits=guideRoomVisits(afternoon?{...s,day:s.day+1}:s);}
 return s;
}catch(_){return null;}}
// One plan drives both the collapsed choice marks and the expanded explanation.
// Never change button textContent: several scenes save it to the play log.
const policeGoals=['judgment','escape','sunjik','mollak','revenge','fanatic','gaekgi','dogodai'];
const soloGoals=['salvation','flight','shortfall','opan','gunshot'];
const team=['정한','순영','석민','승관'];
const needsJeonghan=(s,id)=>s.police&&id!=='sunjik'&&id!=='mollak';
function jeonghanTip(s){
 const score=Number(s.affinity['정한'])||0;
 if(s.day>7)return '7일차 기도관 분기를 지났어요. 지금 정한 친밀도는 '+score+'예요.';
 if(!s.jeonghanAlive||!s.prayerRisk)return '지금은 정한과 석민이 모두 생존해야 하는 몰락 조건에 해당하지 않아요.';
 const diff=50-score;
 const detail=diff<=0?'충족':s.jeonghanLocked?'친밀도 고정 · '+diff+' 부족':diff+' 더 필요';
 return '7일차 기도관까지 정한 친밀도 50 이상 유지 · 현재 '+score+' ('+detail+')';
}
// V895: compare actual, uncommitted awards. The first option benefits priests,
// the second benefits police. Never assume menu entry itself grants a reward.
function activityFocus(s,id,day,dawn,current){
 const value=name=>Number(current[name])||0;
 const protect=s.police&&s.prayerRisk&&s.jeonghanAlive&&needsJeonghan(s,id);
 const preparing=day===2&&dawn&&['judgment','escape','revenge','fanatic','gaekgi'].includes(id);
 if((protect||preparing)&&(day<7||day===7&&dawn)&&value('정한')<50+(dawn?5:10))
  return ['정한',1,'7일차 기도관까지 정한 친밀도 50 이상을 유지하세요.'];
 if(id==='mollak'&&(day<7||day===7&&dawn)&&s.jeonghanAlive)return ['정한',0,'7일차 기도관에서 정한 친밀도가 50 미만이어야 해요.'];
 if(id==='rapture'&&day<=11&&s.rapture?.alive&&!s.rapture.blocked)return ['한솔',0,'마지막 고발까지 한솔 친밀도 80 이상을 유지하세요.'];
 if(id==='jilsi'&&day<=10&&s.priests.length)return [s.priests.reduce((a,b)=>value(a)<=value(b)?a:b),0,'생존 사제의 친밀도를 각각 80 이상으로 올리세요.'];
 if(id==='hyungje'&&day<=6)return ['명호',0,'고발 전 명호 친밀도를 60 이상으로 올리세요.'];
 if(id==='gyeolsok'&&day<=6)return ['명호',1,'명호 친밀도가 60 미만이면 고발 대상 선택이 자유로워요.'];
 if(id==='revenge'&&!s.revenge&&day<=11)return ['승관',0,'복수 분기 전까지 승관 친밀도를 70 이하로 유지하세요.'];
 if(id==='salvation')return ['조슈아',0,'탈출 시 조슈아 친밀도가 90 이상이어야 해요.'];
 if(id==='flight'&&s.evidence.length===10)return ['조슈아',1,'현재 증거 조건에서는 조슈아 친밀도 90 미만이 필요해요.'];
 if(day<7&&s.jeonghanAlive&&['judgment','escape','gaekgi','fanatic'].includes(id))return ['정한',1,'경찰 친밀도를 올릴 수 있어요.'];
 return null;
}
function routinePlan(s,id,buttons,labels){
 const a=s.afternoon, dawn=!!s.prayerDay;
 if(!dawn&&!a)return null;
 const day=dawn?s.prayerDay:a.day;
 if(dawn&&day===13)return {tip:'마지막 날에는 두 답 모두 새벽기도에 참석해요. 어느 쪽을 골라도 친밀도 차이는 없어요.',marks:['동일','동일']};
 const preview=window.SHINDO_lightAffinity?.(day,dawn);
 if(!preview)return null;
 const {current,first,second}=preview;
 if(dawn&&(!first||!second))return {tip:'오늘 새벽기도 친밀도는 이미 반영됐어요. 다시 선택해도 중복으로 바뀌지 않아요.',marks:[]};
 const focus=activityFocus(s,id,day,dawn,current);
 const person=focus?.[0], before=Number(current[person])||0;
 const score=values=>Number(values?.[person])||0;
 const after=[first&&(!a||!a.empty)?score(first):before,second?score(second):before];
 const rows=dawn?
  [['참석','신도·사제 +5 / 경찰 −5'],['불참','신도·사제 −5 / 경찰 +5']]:
  [['그냥 자자',!first||a.empty?'친밀도 변화 없음':'신도 +5 / 사제 +10 / 경찰 −10'],['조사',!second?'오늘 친밀도 반영 완료':'신도 −5 / 사제 −10 / 경찰 +10']];
 if(person)rows.forEach((r,i)=>r.push(person+' '+before+' → '+after[i]));
 const result=(tip,marks)=>({tip,marks,rows});
 const side=focus&&after[0]!==after[1]?focus[1]:null;
 if(dawn){
  if(person==='정한'&&id==='mollak'&&day===7&&after[0]>=50)
   return result('참석해도 정한 친밀도가 50 이상이에요. 몰락을 목표로 한다면 이전 저장에서 친밀도를 먼저 낮추세요.',['주의','주의']);
  if(person==='정한'&&day===7&&needsJeonghan(s,id)&&s.prayerRisk&&after[1]<50)
   return result('불참해도 정한 친밀도가 50에 못 미쳐요. 순직과 몰락을 모두 피하려면 이전 저장에서 정한 친밀도를 먼저 올리세요.',['위험','주의']);
  if(side===null)return result(person?person+' 친밀도는 두 선택의 결과가 같아요. 다른 인물의 변화를 비교하세요.':'오늘은 어느 쪽도 목표 엔딩의 필수 선택은 아니에요. 원하는 쪽의 친밀도를 올리세요.',['사제↑','경찰↑']);
  const jeonghan=person==='정한'&&day<=7&&id!=='mollak';
  const caution=jeonghan&&after[0]<50||id==='mollak'&&after[1]>=50;
  const marks=['',''];marks[side]='추천';if(caution)marks[1-side]='주의';
  return result((side?'불참':'참석')+'을 추천해요. '+focus[2],marks);
 }
 const has=attr=>buttons[0].hasAttribute('data-'+attr);
 if(id==='salvation'&&!s.police)return salvationRoutine(s,buttons,labels,result);
 const seen=e=>s.evidence.includes(e);
 const wantsAll=id==='salvation'&&s.evidence.length<10,avoidLeader=id==='rapture'&&!s.rapture?.entered;
 const needEvidence=wantsAll||(['flight','opan','gunshot'].includes(id)&&s.evidence.length<6)||
   (['judgment','escape','shortfall','gaekgi'].includes(id)&&!s.evidence.length);
 const avoidEvidence=id==='haego'||id==='shortfall'&&s.evidence.length>0||id==='flight'&&s.evidence.length>=6&&s.evidence.length<10;
 const trashUseful=a.trash.some(Boolean),patrolUseful=a.patrol.some(Boolean);
 const wantLeader=a.leader&&!seen('leader-room-recording')&&needEvidence&&!avoidLeader;
 const wantPhone=a.confession&&!seen('burner-phone')&&needEvidence;
 const patrolAward=!a.special&&(patrolUseful||a.confession||a.leader&&!avoidLeader);
 const patrolGoal=wantLeader||wantPhone||patrolUseful;
 const trashGoal=!seen('escape-route')||trashUseful;
 const sleepRisk=person==='정한'&&side===1&&day<7&&after[0]<50;
 const favorSearch=!avoidEvidence&&(sleepRisk||needEvidence||side===1||id==='gyeollyeol');
 const preferSleep=avoidEvidence||!favorSearch&&(side===0||['flight','judgment','escape','gaekgi','salvation','opan','gunshot'].includes(id));
 if(has('v201-patrol')||has('v197-trash')){
  const patrol=has('v201-patrol');
  const back=preferSleep&&buttons.some(b=>b.hasAttribute('data-v453-back')&&!b.disabled);
  const marks=buttons.map((b,i)=>{
   if(b.disabled)return '';
   if(b.hasAttribute('data-v453-back'))return back?'추천':'';
   if(back)return b.hasAttribute('data-v554-leader')&&avoidLeader||avoidEvidence?'주의':'';
   if(b.hasAttribute('data-v554-leader'))return avoidLeader?'주의':wantLeader?'추천':'';
   if(b.hasAttribute('data-v453-confession'))return id==='gyeollyeol'||wantPhone&&!wantLeader?'추천':'주의';
   const fresh=patrol?a.patrol[i]:a.trash[i];
   if(!fresh)return '허탕';
   if(avoidEvidence)return '주의';
   return patrol&&(wantLeader||wantPhone)?'':'추천';
  });
  const tip=patrol&&avoidLeader&&a.leader?'교주실 탐색은 조슈아의 실종 조건을 방해할 수 있어요. 휴거를 노린다면 피하세요.':
   back?'오후 활동으로 돌아가서 ‘그냥 자자’를 선택하세요.':
   patrol&&wantLeader?'교주실 탐색 기회를 놓치지 마세요. 녹음 기록을 확보하세요.':
   patrol&&wantPhone?'고해소에서 잠긴 서랍을 열어 공기계를 챙기세요. 탐색 제한은 5분이에요.':
   avoidEvidence?'새 증거를 얻지 않도록 주의하세요. 돌아갈 수 있다면 그냥 자는 편이 좋아요.':
   '‘허탕’으로 표시된 곳은 조사 친밀도가 오르지 않아요.'+(a.empty?' 한 번 더 허탕을 치면 오늘 활동이 끝나요.':'');
  return result(tip+(patrol&&(a.confession||a.leader)?' 고해소·교주실은 탐색을 시작하면 조사로 계산돼요.':''),marks);
 }
 const searchAvailable=trashUseful||patrolAward;
 if(has('v802-choice')){
  const more=(favorSearch||id==='gyeollyeol')&&(searchAvailable||day===2);
  return result('이미 한 번 허탕을 쳐서 지금 자면 친밀도는 그대로예요. '+(more?'다른 곳에서 유효한 조사를 마치세요.':'더 조사할 필요가 없다면 오늘 활동을 마치세요.'),more?['추천','']:['','추천']);
 }
 const investigate=labels.map((name,i)=>{
  if(name==='그냥 자자')return '';
  if(name==='탈출 시도')return id==='gyeollyeol'?'목표':'위험';
  if(name==='쓰레기장')return (needEvidence?trashGoal:trashUseful)?'추천':trashGoal?'':'허탕';
  if(name==='야간순찰 자원')return a.special?'별도 진행':(needEvidence?patrolGoal:patrolAward)?'추천':patrolAward?'':'허탕';
  return '';
 });
 const marks=investigate.map((x,i)=>{
  if(labels[i]==='그냥 자자')return sleepRisk?'주의':preferSleep?'추천':!favorSearch&&first&&!a.empty?'사제↑':'';
  if(x!=='추천')return x;
  if(avoidEvidence)return '주의';
  if(!favorSearch)return !preferSleep&&second?'경찰↑':'';
  if(id==='gyeollyeol'&&day===2)return '';
  if(wantLeader||wantPhone)return labels[i]==='야간순찰 자원'?'추천':'';
  if(sleepRisk&&labels[i]==='쓰레기장'&&!trashUseful)return '';
  return '추천';
 });
 const selected=labels.filter((_,i)=>marks[i]==='추천'||marks[i]==='목표');
 let tip=selected.length?selected.join(' 또는 ')+' 선택을 추천해요. ':'원하는 친밀도 변화에 맞춰 선택하세요. ';
 if(id==='gyeollyeol'&&day===2)tip+='준휘를 만나면 길을 잃었다고 둘러대세요.';
 else if(sleepRisk)tip+='7일차 전까지 정한 친밀도 50 이상을 확보하세요.';
 else if(avoidEvidence)tip+='추가 증거 수집을 피하세요.';
 else if(needEvidence)tip+=wantLeader?'교주실 탐색을 우선하세요.':wantPhone?'고해소 탐색을 우선하세요.':'탈출에 필요한 증거를 확보하세요.';
 else if(focus)tip+=focus[2];
 if(a.empty)tip+=' 허탕 후에는 자도 친밀도가 바뀌지 않아요.';
 if(day===2&&labels.includes('탈출 시도')&&id!=='gyeollyeol')tip+=' 탈출 시도는 조사로 계산되지만 결렬 위험이 있어요.';
 if(a.special)tip+=' 6일차 야간순찰은 별도 장면으로 진행되며 조사 친밀도는 적용되지 않아요.';
 return result(tip,marks);
}
// Use the live roster for both the decision to accuse and the timed cards.
const meetings={
 '준휘':['공양실'], '명호':['예술당','캔버스 옮기기'], '조슈아':['본당','사무실'],
 '한솔':['기도관','단상 위 청소'], '찬':['기도관','청소 돕기'], '원우':['고해소'],
 '정한':['생활관','은재의 방에서 대화'], '순영':['예술당','호랑이 그림 보기'],
 '석민':['기도관','성경 한 장 넘기기'], '승관':['본당','도서실']
};
const pathOf=n=>meetings[n]?.join(' → ')||n;
const beforeSix=['gyeolsok','hyungje'];
const policeReports=['revenge','fanatic'];
const reportsFor=id=>id==='fanatic'?['승관','석민','순영','정한']:['석민','순영','정한'];
function remaining(s,id){
 return reportsFor(id).map(n=>s.roster[n]).filter(p=>!p.dead&&!p.pending);
}
function raptureStatus(s){
 const r=s.rapture,day=s.day,score=Number(s.affinity['한솔'])||0;
 const left=r.people.filter(p=>!p.done&&!p.pending);
 const locked=left.filter(p=>!p.known);
 const next=left.find(p=>p.available)?.name;
 const wait=left.length===1&&score<80;
 const pending=r.people.find(p=>p.pending&&!p.done);
 const closed=r.entered?'휴거 분기에 진입했어요.':r.blocked?'복수 분기가 이미 시작되어 휴거에 진입할 수 없어요.':
  !r.alive?'한솔이 사망해 휴거에 진입할 수 없어요.':day>11?'휴거 판정은 11일차 고해소까지예요.':
  left.length>Math.max(0,12-Math.max(7,day)-(s.reported||s.resolved?1:0))?'11일차까지 남은 고발 기회가 부족해요. 이전 저장에서 더 일찍 고발을 시작하세요.':'';
 return {left,locked,next,score,wait,pending,closed};
}
function goalWarning(s,id){
 const d=s.day,p=s.roster;
 if(s.ending||!p)return '';
 if(s.revenge&&id!=='revenge')return '이미 복수 분기에 진입했어요.';
 if(s.entered&&id!=='rapture')return '이미 휴거 분기에 진입했어요.';
 if(id==='rapture')return raptureStatus(s).closed;
 if(d>=3&&!s.police&&policeGoals.includes(id))return '경찰 접선이 필요해요. 2일차에 승관에게 진실을 밝히세요.';
 if(s.police&&soloGoals.includes(id))return '일반 루트가 필요해요. 2일차에 승관에게 진실을 숨기세요.';
 if(id==='escape'&&!s.officers.length)return '탈출에 동행할 경찰이 한 명 이상 남아 있어야 해요.';
 if(id==='judgment'&&s.officers.length<4)return '경찰 네 명이 모두 활동할 수 있어야 심판에 도달해요. 사망 또는 석민 신도화 이전으로 돌아가세요.';
 if(id==='gaekgi'&&p['순영'].dead)return '순영이 사망해서 메일 전송을 맡길 수 없어요.';
 if(id==='opan'&&p['준휘'].dead)return '준휘가 사망하면 탈출로를 묻는 선택지가 생략돼요.';
 if(id==='jilsi'&&(p['찬'].dead||!s.priests.length||d>10))return '질시는 10일차까지 찬과 사제가 생존해야 해요.';
 if(id==='wiban'&&!s.jihoonAlive)return '자료 정리로 위반에 진입하려면 지훈이 살아 있어야 해요.';
 if(id==='hyungje'&&(p['명호'].dead||p['준휘'].dead&&p['한솔'].dead))return '형제에는 명호와 고발할 준휘 또는 한솔이 살아 있어야 해요.';
 if(id==='gyeolsok'&&!s.seungcheolAlive)return '결속은 승철 생존이 필요해요.';
 if(beforeSix.includes(id)&&d>6)return '이 엔딩은 4~6일차에 고발해야 해요.';
 if(['mollak','sunjik'].includes(id)&&(d>7||p['석민'].dead||id==='mollak'&&!s.jeonghanAlive))return '7일차 기도관 판정에 필요한 생존 조건과 일차를 확인하세요.';
 if(id==='haego'&&s.evidence.length)return '이미 증거가 있어요. 해고는 증거를 얻기 전부터 진행해야 해요.';
 if(id==='shortfall'&&s.evidence.length>=6)return '증거가 미달 범위를 넘었어요. 이전 저장에서 수집을 줄이세요.';
 if(id==='revenge'&&!s.revenge&&p['승관'].dead)return '승관이 사망해서 복수 조건을 맞출 수 없어요.';
 if(policeReports.includes(id)&&!s.revenge){
  const end=id==='revenge'?10:11,slots=Math.max(0,end+1-Math.max(7,d)-(s.reported||s.resolved?1:0));
  if(remaining(s,id).length>slots)return end+'일차까지 고발할 기회가 부족해요. 이전 저장에서 시작하세요.';
 }
 return '';
}
function reportInfo(s,id){
 const day=s.day,early=day>=4&&day<=6,all=Object.values(s.roster).filter(p=>p.available).map(p=>p.name);
 const none=tip=>({targets:[],tip});
 const warn=goalWarning(s,id);
 if(warn)return none(warn);
 if(s.revenge)return none('이미 복수 분기에 들어왔어요. 추가 고발 없이 진행하세요.');
 if(s.reported)return none('오늘 고발을 확정했어요.');
 if(s.resolved)return none('오늘 고해소 선택을 마쳤어요.');
 if(early&&beforeSix.includes(id)){
  const high=s.priests.includes('명호')&&Number(s.affinity['명호']||0)>=60;
  const pair=['준휘','한솔'];
  if(id==='hyungje'&&!high)return none('명호 친밀도가 60 미만이에요. '+(day===6?'마지막 기회라 이전 저장에서 올려야 해요.':'오늘은 고발을 미루고 예술당에서 캔버스를 옮기세요.'));
  const targets=id==='hyungje'?pair.filter(n=>all.includes(n)):all.filter(n=>!high||!pair.includes(n));
  if(!targets.length)return none('지금 고발 가능한 대상이 없어요. '+(day===6?'이전 저장에서 미리 만나세요.':'오전 첫 활동에서 '+(id==='hyungje'?'준휘 또는 한솔을 만나세요.':'다른 인물을 만나세요.')));
  return {targets,tip:id==='hyungje'?'명호 친밀도 조건을 충족했어요.':high?'준휘와 한솔은 형제로 이어져요. 다른 대상을 고르세요.':'승철이 생존해 있고 명호 친밀도가 60 미만이에요.'};
 }
 if(early)return none('6일차까지는 고발을 미루세요. 지금 고발하면 형제나 결속으로 이어질 수 있어요.');
 if(day<7||day>11)return none('오늘은 고발 기간이 아니에요.');
 if(id==='rapture'){
  const a=raptureStatus(s);
  if(!a.next&&a.locked.length)return none('필수 대상이 명단에 없어요. '+(a.left.length>=12-day?'이전 저장에서 ':'다음 오전 첫 활동에서 ')+pathOf(a.locked[0].name)+' 경로로 '+a.locked[0].name+'부터 만나세요.');
  if(a.wait)return none('한솔 친밀도 80 이상이 필요해요. '+(day===11?'오늘이 마지막 기회라 이전 저장에서 올려야 해요.':'마지막 고발을 미루세요.'));
  return {targets:a.left.filter(p=>p.available).map(p=>p.name),tip:a.left.length===1?'마지막 대상은 오늘 고발해도 판정에 포함돼요.':'한솔은 반드시 남겨 두세요.'};
 }
 if(policeReports.includes(id)){
  const left=remaining(s,id),revenge=id==='revenge';
  if(!left.length)return none('남아 있는 필수 고발 대상이 없어요.');
  if(revenge&&left.length===1&&Number(s.affinity['승관']||0)>70)return none('마지막 고발 다음 공양제까지 승관 친밀도를 70 이하로 낮추세요. 그냥 자자와 새벽기도 참석이 유리해요.');
  let targets=left.filter(p=>p.available).map(p=>p.name);
  if(!revenge&&left.length===2&&left.some(p=>p.name==='승관'))targets=targets.filter(n=>n==='승관');
  if(!targets.length)return none('필요한 경찰이 명단에 없어요. 오전 첫 활동에서 '+pathOf(left[0].name)+' 경로를 확인하세요.');
  return {targets,tip:revenge?'승관은 살려 두고 다른 경찰만 고발하세요.':targets[0]==='승관'?'복수 분기를 피하려면 승관부터 고발하세요.':'남은 경찰을 한 명씩 고발하세요.'};
 }
 if(id==='escape'&&s.officers.length===4&&day<=10){
  const target=['순영','석민','정한','승관'].find(n=>all.includes(n));
  if(target)return {targets:[target],tip:'경찰 한 명이 빠지면 탈출 조건을 맞출 수 있어요. 다음부터는 나머지 경찰을 지키세요.'};
 }
 return none(id==='escape'&&s.officers.length<4?'남은 경찰을 지키세요.':'고발하지 않고 진행하세요. 눈앞의 원우를 고발하면 통쾌로 이어져요.');
}
function reportPlan(s,id,labels){
 if(id==='tongkwae'&&labels.length===3)return {tip:'‘눈앞에 있는 이’는 원우예요. 세 번째 선택으로 통쾌 엔딩에 진입하세요.',marks:['','','목표']};
 const {targets,tip}=reportInfo(s,id);
 if(targets.length)return {tip:'‘고발한다.’를 선택하고 13초 안에 '+targets[0]+' 고발을 확정하세요. '+tip,marks:['추천','','위험']};
 return {tip,marks:[s.day<=6?'위험':'주의','추천','위험']};
}
function targetMark(s,id,name,info){
 if(!name)return '';
 if(info.targets.includes(name))return name===info.targets[0]?'목표':'가능';
 if(s.day<=6||team.includes(name)||id==='rapture'&&name==='한솔'||id==='jilsi'&&name==='찬'||id==='opan'&&name==='준휘'||id==='wiban'&&name==='지훈')return '위험';
 return '';
}
function markReports(s,id,targets,cards){
 const info=reportInfo(s,id),names=cards.map(b=>b.querySelector('img')?.alt);
 info.targets=info.targets.filter(n=>names.includes(n));
 cards.forEach((b,i)=>mark(b,targetMark(s,id,names[i],info)));
 const selected=targets.querySelector('.v316-confirm-img')?.alt;
 const accept=targets.querySelector('.v316-accept'),again=targets.querySelector('.v316-reselect');
 const valid=info.targets.includes(selected);
 if(accept)mark(accept,valid?'목표':info.targets.length?'위험':'');
 if(again)mark(again,!valid&&info.targets.length?'추천':'');
 if(s.reported)return info.tip;
 if(valid)return selected+' 고발을 13초 제한 안에 확정하세요.';
 if(info.targets.length)return (selected?'‘다시 선택’을 누르고 ':'')+info.targets[0]+' 고발을 시간 안에 확정하세요. 13초가 지나면 무작위로 정해져요.';
 return '현재 명단에 목표에 맞는 추천 대상이 없어요. 13초가 지나면 무작위로 고발돼요.';
}
// First visits reveal identities. Eavesdropping can raise scores only.
// Salvation's six afternoon destinations, respecting the actual menu flags.
function salvationPackageNeeded(s){
 return !s.police&&!s.evidence.includes('burner-phone')&&!s.packageOwned;
}
function salvationAfternoonTargets(s){
 const a=s.afternoon,seen=e=>s.evidence.includes(e),out=[];
 if(!a)return out;
 const add=(ok,room,label,tip)=>{if(ok)out.push({room,label,tip});};
 add(a.leader&&!seen('leader-room-recording'),'야간순찰 자원','교주실 탐색','교주실 탐색을 우선하세요. 10일차에 탐색을 선택하면 11일차에 재도전할 수 없어요. 도어락 힌트를 활용하고 녹음 기록까지 확보하세요.');
 add(a.confession&&!seen('burner-phone'),'야간순찰 자원','고해소 탐색','고해소에서 잠긴 서랍을 열어 공기계를 확보하세요. 5분이 지나기 전에 나와야 해요.');
 // Prioritize office to trigger Joshua's special dawn encounter, and use
 // normal patrol slots before the special Day 6 patrol.
 add(!a.special&&a.patrol[1],'야간순찰 자원','본당 사무실','본당 사무실에서 회계장부를 확보하세요.');
 add(!a.special&&a.patrol[0],'야간순찰 자원','본당 도서실','본당 도서실에서 신도 관리 명부와 서약서를 확보하세요.');
 add(a.trash[1],'쓰레기장','소각로 청소','소각로에서 실종자의 팔찌와 파기된 문서1을 확보하세요.');
 add(a.trash[0],'쓰레기장','분리수거함 수색','분리수거함에서 파기된 문서4를 확보하세요.');
 if(!seen('escape-route')&&!out.some(t=>t.room==='쓰레기장'))add(true,'쓰레기장','분리수거함 수색','쓰레기장에 처음 들어가 탈출로를 확보하세요.');
 return out;
}
function salvationEvidenceWarning(s){
 if(s.police||s.ending||s.day<2)return '';
 const seen=e=>s.evidence.includes(e),a=s.afternoon,d=a?.day||s.day;
 if(a&&d===11&&!seen('leader-room-recording')&&!a.leader)
  return '교주실 녹음 기록이 없고 오늘 재탐색도 불가능해요. 10일차 교주실 선택 이전 저장에서 다시 진행하세요.';
 if(salvationPackageNeeded(s)){
  if(!s.jeonghanAlive||s.jeonghanLocked||d>=12||d===11&&(a||!s.packageVisits)||d===10&&a&&!s.packageVisits)
   return '공기계에 필요한 탈출패키지 획득 기회가 부족하거나 막혔어요. 정한의 방을 방문하기 전 저장에서 다시 진행해야 할 수 있어요.';
  if(a&&d>=5)return '고해소 탐색이 잠겨 있다면 다음 오전에 정한의 방을 방문해 탈출패키지를 먼저 얻으세요.';
 }
 if(a){
  const trashTrips=Math.max(Number(a.trash[0])+Number(a.trash[1]),Number(!seen('escape-route')));
  const patrolTrips=Number(a.patrol[0])+Number(a.patrol[1])+Number(!seen('burner-phone'))+Number(!seen('leader-room-recording'));
  const days=[2,3,4,5,6,7,8,10,11].filter(n=>n>=d);
  if(trashTrips+patrolTrips>days.length||patrolTrips>days.filter(n=>n!==6).length)
   return '남은 오후활동보다 필요한 증거 조사 횟수가 많아요. 이전 저장에서 증거를 더 일찍 확보하세요.';
  if(d===11&&!seen('burner-phone')&&!a.confession)return '오늘 고해소 탐색을 할 수 없어요. 탈출패키지를 먼저 얻었던 저장으로 돌아가세요.';
 }
 if(d>11&&(!seen('burner-phone')||!seen('leader-room-recording')||!seen('missing-bracelet')||!seen('destroyed-document-1')||!seen('destroyed-document-4')||!seen('escape-route')||!seen('believer-register')||!seen('accounting-ledger'))&&/v584|escape/.test(s.step))
  return '오후 조사에서 얻을 증거가 남아 있어요. 11일차 이전 저장으로 돌아가 필요한 조사를 마치세요.';
 return '';
}
function salvationRoutine(s,buttons,labels,result){
 const a=s.afternoon,targets=salvationAfternoonTargets(s),has=attr=>buttons[0].hasAttribute('data-'+attr);
 const sleep=a.empty?'오늘 획득할 수 있는 필수 증거가 없어요. 그냥 자면 오늘 친밀도는 그대로예요.':'오늘 획득할 수 있는 필수 증거가 없어요. 그냥 자서 조슈아 친밀도를 올리세요.';
 const warning=salvationEvidenceWarning(s);
 const withWarning=t=>warning?t+' '+warning:t;
 if(has('v802-choice'))return result(withWarning(targets.length?'다른 곳을 한 번 더 둘러봐 남은 증거를 확보하세요.':'오늘 더 조사할 필수 증거가 없어요.'),targets.length?['추천','']:['','추천']);
 if(has('v201-patrol')||has('v197-trash')){
  const room=has('v201-patrol')?'야간순찰 자원':'쓰레기장';
  const target=targets.find(t=>t.room===room&&buttons.some((b,i)=>!b.disabled&&labels[i]===t.label));
  const back=buttons.some(b=>!b.disabled&&b.hasAttribute('data-v453-back'));
  const marks=buttons.map((b,i)=>{
   if(b.disabled)return '';
   if(b.hasAttribute('data-v453-back'))return !target&&back?'추천':'';
   if(target&&labels[i]===target.label)return '추천';
   if(b.hasAttribute('data-v453-confession')||b.hasAttribute('data-v554-leader'))return '';
   return (room==='쓰레기장'?a.trash[Number(b.dataset?.v197Trash)-1]:a.patrol[Number(b.dataset?.v201Patrol)-1])?'':'허탕';
  });
  return result(withWarning(target?target.tip:back?'오후활동으로 돌아가 '+(targets[0]?.room||'그냥 자자')+' 선택을 추천해요.':'이 장소에서 얻을 새 증거가 없어요. 다른 조사 기회를 활용하세요.'),marks);
 }
 const t=targets.find(t=>labels.includes(t.room));
 const marks=labels.map(l=>l==='탈출 시도'?'위험':t&&l===t.room?'추천':!t&&l==='그냥 자자'?'추천':
  l==='쓰레기장'&&!targets.some(v=>v.room===l)?'허탕':
  l==='야간순찰 자원'&&a.special?'별도 진행':l==='야간순찰 자원'&&!targets.some(v=>v.room===l)?'허탕':'');
 return result(withWarning(t?t.room+' → '+t.label+'. '+t.tip:sleep),marks);
}
function morningGoals(s,id){
 const day=s.day,score=n=>Number(s.affinity[n])||0,p=s.roster,goals=[];
 const meet=(n,why)=>goals.push({path:meetings[n],name:n,why});
 const task=(path,why)=>goals.push({path,why});
 if(day>=3&&day<=6&&needsJeonghan(s,id)&&s.prayerRisk&&s.mollakRisk&&!s.jeonghanLocked)
  meet('정한','7일차 기도관에서 몰락을 피하려면 정한 친밀도가 50 이상이어야 해요.');
 if(id==='rapture'){
  const a=raptureStatus(s);
  for(const person of a.locked)meet(person.name,person.name+'의 이름을 확인해야 고발 명단에 나타나요.');
  if(a.score<80)meet('한솔','마지막 고발까지 한솔 친밀도 80 이상을 확보하세요.');
 }
 if(id==='hyungje'){
  const pair=['준휘','한솔'].filter(n=>!p[n].dead);
  if(!pair.some(n=>p[n].available))for(const n of pair)meet(n,'준휘와 한솔 중 한 명을 미리 만나야 고발할 수 있어요.');
  if(score('명호')<60)meet('명호','고발 전에 명호 친밀도를 60 이상으로 올리세요.');
 }
 if(id==='gyeolsok'&&!p['순영'].dead&&!Object.values(p).some(x=>x.available&&!['준휘','한솔'].includes(x.name)))meet('순영','명호 친밀도가 높아도 고발할 수 있는 다른 대상을 확보하세요.');
 if(policeReports.includes(id)&&!s.revenge){
  for(const x of remaining(s,id))if(!x.known&&(x.name!=='승관'||day>=3))
   meet(x.name,x.name+'을 고발하려면 먼저 만나서 이름을 확인하세요.');
 }
 if(id==='jilsi'){
  if(!s.chanMet)meet('찬','청소를 도와 찬을 직접 만나야 질시가 열려요.');
  for(const n of [...s.priests].sort((a,b)=>score(a)-score(b)))if(score(n)<80&&!s.locks[n])meet(n,n+' 친밀도가 80에 못 미쳐요.');
 }
 if(id==='wiban'&&s.researchCount<3)task(['생활관','방에서 자료 정리'],'자료 정리를 '+(3-s.researchCount)+'회 더 하세요.');
 if(id==='escape'&&day===8&&s.jeonghanChoice==='2'&&s.officers.length===4)meet('석민','석민 신도화로 탈출 조건을 맞추는 경로예요.');
 if(id==='gaekgi'&&!p['순영'].known)meet('순영','메일 전송을 맡길 순영의 이름을 확인하고 생존을 지키세요.');
 if(['judgment','sunjik','mollak'].includes(id)&&!p['석민'].known)meet('석민','7일차 기도관에서 석민과의 분기를 준비하세요.');
 if(id==='gyeollyeol'&&!p['준휘'].known)meet('준휘','준휘가 살아 있어야 탈출 시도 중 분기로 이어져요.');
 if(id==='salvation'&&salvationPackageNeeded(s)&&day>=2&&day<=11&&(day<11||s.packageVisits>0)&&s.jeonghanAlive&&!s.jeonghanLocked){
  task(['생활관','??의 방에서 대화'],s.packageVisits>0?'정한의 방을 다시 방문해 탈출패키지를 얻으세요. 공기계 획득에 반드시 필요해요.':'공기계를 얻으려면 탈출패키지가 먼저 필요해요. 정한의 방을 오늘 방문하고 다른 일차에 다시 방문하세요.');
 }
 const need=id==='salvation'||['flight','gunshot','opan'].includes(id)&&s.evidence.length<6||
  ['shortfall','judgment','escape','gaekgi'].includes(id)&&!s.evidence.length;
 if(need){
  if(!s.evidence.includes('destroyed-document-2'))task(['본당','도서실 조사'],'도서실 조사로 파기된 문서를 확보하세요.');
  if(!s.evidence.includes('destroyed-document-3'))task(['예술당','예술당 조사하기'],'예술당을 조사해 파기된 문서를 확보하세요.');
 }
 if(id==='salvation'&&(!p['조슈아'].known||score('조슈아')<90))meet('조슈아','탈출 시 조슈아 친밀도 90 이상이 필요해요.');
 return goals;
}
function morningPlan(s,id,labels){
 const rooms=labels.length>0&&labels.every(l=>['기도관','생활관','고해소','공양실','본당','예술당'].includes(l));
 const sub=labels.some(l=>['단상 위 청소','성경 한 장 넘기기','청소 돕기','호랑이 그림 보기','캔버스 옮기기','예술당 조사하기','방에서 자료 정리','사무실','도서실 조사'].includes(l))||(id==='salvation'&&labels.includes('??의 방에서 대화'));
 if(!rooms&&!sub&&!s.second)return null;
 const empty=tip=>({tip,marks:[]}),warning=goalWarning(s,id);
 if(warning)return empty(warning);
 const goals=morningGoals(s,id);
 if(s.second){
  const intro='오전 2회차 엿듣기는 인물을 해금하지 않아요. ';
  const focus=goals.filter(g=>g.name&&!s.locks[g.name]&&(
   g.name==='정한'&&s.mollakRisk||g.name==='명호'&&id==='hyungje'||g.name==='한솔'&&id==='rapture'||id==='jilsi'&&g.name!=='찬'||id==='salvation'&&g.name==='조슈아'));
  if(id==='gyeolsok'||id==='mollak')return {tip:intro+(id==='gyeolsok'?'명호 친밀도가 오르는 예술당을 피하세요.':'정한 친밀도가 오르는 생활관을 피하세요.'),marks:labels.map(l=>l===(id==='gyeolsok'?'예술당':'생활관')?'주의':'')};
  for(const {name} of focus){
   const route=s.routes.find(r=>r.people.includes(name)&&labels.includes(rooms?r.room:r.label));
   if(route)return {tip:intro+route.room+'에서 '+name+' 친밀도를 보충하세요.',marks:labels.map(l=>l===(rooms?route.room:route.label)?'추천':'')};
  }
  return empty(intro+'필요한 인물은 다음 오전 첫 활동에서 만나세요.');
 }
 const risk=l=>l==='방에서 자료 정리'&&s.researchCount>=2&&s.jihoonAlive&&id!=='wiban'&&!s.visits?.['living:1']?.includes(s.day)?'위험':
  (l==='도서실 조사'||l==='예술당 조사하기')&&(id==='haego'||id==='shortfall'&&s.evidence.length>0||id==='flight'&&s.evidence.length>=6)?'주의':
  (l==='예술당'||l==='캔버스 옮기기')&&id==='gyeolsok'?'주의':
  (l==='생활관'||l==='은재의 방에서 대화')&&id==='mollak'?'주의':
  (l==='성경 한 장 넘기기'||l==='기도관')&&s.day===8&&s.jeonghanChoice==='2'&&id==='judgment'?'위험':'';
 const idx=rooms?0:1;
 const label=g=>g.path[idx]==='은재의 방에서 대화'&&labels.includes('??의 방에서 대화')?'??의 방에서 대화':g.path[idx];
 const goal=goals.find(g=>labels.includes(label(g))&&!risk(label(g)));
 const marks=labels.map(l=>goal&&l===label(goal)?'추천':risk(l));
 let tip=goal?goal.path.join(' → ')+'. '+goal.why:'';
 if(!tip&&marks.includes('위험'))tip=labels.includes('방에서 자료 정리')?'세 번째 자료 정리는 위반 엔딩으로 이어져요.':'오늘 석민을 찾아가면 신도화가 진행돼요. 심판을 위해 피하세요.';
 if(!tip&&goals.length)tip='다음 가능한 오전 활동에서 '+goals[0].path.join(' → ')+' 경로를 확인하세요.';
 if(!tip&&id==='haego')tip='증거가 나오는 도서실 조사와 예술당 조사를 피하세요.';
 if(!tip&&id==='gyeolsok')tip='명호 친밀도를 60 미만으로 유지하면 고발 대상 선택이 자유로워요.';
 if(!tip&&id==='mollak')tip='7일차까지 정한 친밀도를 50 미만으로 유지하세요.';
 if(!tip&&id==='rapture')tip='필요한 인물을 만났어요. 한솔을 지키고 7~11일차에 고발하세요.';
 if(!tip&&id==='jilsi')tip=s.priests.some(n=>Number(s.affinity[n]||0)<80)?'친밀도가 부족한 사제가 있어요. 새벽기도와 오후 활동의 예상값을 확인하세요.':'찬과 생존 사제 조건을 확인했어요. 오후 분기를 기다리세요.';
 return {tip:tip||'오늘 오전에는 목표에 꼭 필요한 활동이 없어요. 위험 표시를 확인하고 선택하세요.',marks};
}
function raptureTip(s){
 const a=raptureStatus(s);
 if(a.closed)return a.closed;
 if(a.pending&&s.day===11)return '마지막 고발을 마쳤어요. 오늘 고해소에서 휴거 조건을 판정해요.';
 if(a.pending)return a.pending.name+' 고발을 마쳤어요. 다음 공양제에서 결과를 확인하세요.';
 if(a.locked.length)return '오전 첫 활동에서 '+a.locked[0].name+'부터 만나세요. '+pathOf(a.locked[0].name)+'.';
 if(a.wait)return '마지막 고발 전까지 한솔 친밀도를 80 이상으로 올리세요.';
 if(s.day<7)return '6일차까지 고발을 미루고 한솔 친밀도 80 이상을 확보하세요.';
 if(a.next&&!s.resolved)return '오늘은 '+a.next+' 고발을 추천해요. 한솔은 남겨 두세요.';
 return '고해소에서 한솔 친밀도와 세 사람의 상태가 함께 판정돼요.';
}
function goalChecklist(panel,s,id){
 if(s.ending||!s.roster)return;
 const box=make('div','sh-light-checklist'),line=t=>box.append(make('div','',t));
 const show=(n,start,end)=>{
  const p=s.roster[n];
  const status=p.dead?'사망':p.missing?'실종':p.pending?'고발 완료':!p.known?'미해금 · '+pathOf(n):!p.available?'고발 불가':s.day<start?'해금 완료':s.day>end?'기간 종료':s.reported||s.resolved?'해금 완료':'고발 가능';
  line(n+' · '+status);
 };
 if(id==='salvation'&&!s.police){
  const items=[['missing-bracelet','실종자의 팔찌'],['destroyed-document-1','파기된 문서1'],['destroyed-document-2','파기된 문서2'],['destroyed-document-3','파기된 문서3'],['destroyed-document-4','파기된 문서4'],['believer-register','신도 관리 명부'],['accounting-ledger','회계장부'],['burner-phone','공기계'],['leader-room-recording','교주실 대화 녹음'],['escape-route','탈출로']];
  const missing=items.filter(([key])=>!s.evidence.includes(key)).map(([,name])=>name);
  box.append(make('b','','구원 · 증거 조건'));
  line(missing.length?'미획득 증거 · '+missing.join(', '):'필수 증거 확보 완료');
  if(!s.evidence.includes('burner-phone'))line('탈출패키지 · '+(s.packageOwned?'획득 완료':s.packageVisits>0?'정한의 방 재방문 필요':'정한의 방 첫 방문 필요'));
 }else if(id==='rapture'&&!s.entered){
  box.append(make('b','','휴거 · 7~11일차 고해소'));
  line(s.rapture.alive?'한솔 친밀도 '+(Number(s.affinity['한솔'])||0)+' / 80 · 생존 유지':'한솔 사망');
  for(const p of s.rapture.people)show(p.name,7,11);
 }else if(policeReports.includes(id)&&!s.revenge){
  const end=id==='revenge'?10:11;
  box.append(make('b','',names[id]+' · 7~'+end+'일차 고해소'));
  if(id==='revenge')line(s.roster['승관'].dead?'승관 사망':'승관 친밀도 '+(Number(s.affinity['승관'])||0)+' · 생존 및 70 이하');
  for(const n of reportsFor(id))show(n,7,end);
 }else if(beforeSix.includes(id)){
  box.append(make('b','',names[id]+' · 4~6일차 고해소'));
  line('명호 친밀도 '+(Number(s.affinity['명호'])||0)+(id==='hyungje'?' / 60':' · 승철 '+(s.seungcheolAlive?'생존':'사망')));
  if(id==='hyungje'){show('준휘',4,6);show('한솔',4,6);}
 }else if(['judgment','escape','gaekgi'].includes(id)&&s.police)line('활동 가능한 경찰 · '+(s.officers.join(', ')||'없음'));
 else if(id==='opan'||id==='gyeollyeol')line('준휘 · '+(s.roster['준휘'].dead?'사망':'생존'));
 if(box.childElementCount)panel.append(box);
}
function dailyTip(s,id){
 const d=s.day;
 if(s.ending)return '';
 if(s.searchDeadline){
  if(s.floorForced)return '강제로 연 뒤에는 바로 나갈 수 없어요. 남은 시간 안에 대화를 마치세요.';
  if(s.repeatPatrol)return '이미 준휘와 마주쳤어요. 이번에는 시간이 끝나면 해명할 기회가 없어요. 제한 시간 안에 고해소를 나가세요.';
  if(id==='salvation')return s.evidence.includes('burner-phone')?'공기계를 확보했어요. 다른 조사를 무리하게 하지 말고 제한 시간 안에 고해소를 나가세요.':'고해소 탐색은 5분이에요. 잠긴 서랍을 열어 공기계를 확보하고, 시간이 부족하면 ‘고해소 나가기’를 누르세요.';
  return '고해소 탐색은 5분이에요. 잠긴 서랍에서 열쇠를 찾고, 시간이 부족하면 ‘고해소 나가기’를 누르세요.';
 }
 if(d===1)return id==='doksil'?'원우의 첫 질문에서 사제 포섭을 시도하세요.':'원우의 첫 질문에는 긍정적으로 답하세요. 사제를 포섭하면 독실 엔딩으로 이어져요.';
 if(d===2||d===3){
  if(id==='doksil')return '오후 고해소에서 ‘정보를 수집해보자’를 고르세요.';
  const route=d===2?(policeGoals.includes(id)?' 승관에게는 진실을 말하세요.':soloGoals.includes(id)?' 승관에게는 진실을 말하지 마세요.':''):'';
  return '오후 고해소에서 ‘'+(d===2?'일단 함구하자':'오늘도 함구하자')+'’를 고르세요.'+route;
 }
 if(id==='rapture'&&s.rapture&&!(d===7&&s.prayerRisk&&!s.reported))return raptureTip(s);
 if(d>=4&&d<=11&&id==='tongkwae')return '고해소에서 ‘눈앞에 있는 이를 고발한다.’를 고르세요. 그 대상은 원우예요.';
 if(d>=4&&d<=6){
  if(beforeSix.includes(id))return reportInfo(s,id).tip;
  if(id==='doksil'&&d===6)return '고발하지 않고 이어지는 질문에서 카밀레교의 역사를 물어보세요.';
  return '고발하지 않으면 조기 엔딩을 피할 수 있어요. 추가 질문이 나오면 ‘그냥 함구한다.’를 고르세요.';
 }
 if(d===7){
  if(!s.prayerRisk)return '고해소에서 고발에 관해 어느 쪽을 물어도 고발 여부는 다음에 따로 결정해요.';
  if(id==='sunjik')return '기도관에서 석민에게 거짓말하거나 다른 오전 활동을 마치면 순직으로 이어져요.';
  if(s.mollakRisk)return '정한 친밀도가 50 미만이에요. 기도관에서 석민에게 직언하면 몰락, 거짓말하거나 다른 장소를 고르면 순직으로 이어져요.';
  return '오전에 기도관에서 석민에게 ‘당장 정신차리라고 말한다.’를 선택하세요. 다른 장소를 고르면 순직으로 이어져요.';
 }
 if(d>=8&&d<=11&&(policeReports.includes(id)||id==='escape')){
  const info=reportInfo(s,id);return info.targets.length?'오늘은 '+info.targets[0]+' 고발을 추천해요. '+info.tip:info.tip;
 }
 if(d>=8&&d<=11)return id==='doksil'?'고발하지 않고 원우에게 질문을 이어가세요.':'원우가 더 물어보라고 해도 ‘믿을 수 없다. 함구하자.’를 고르세요. 질문을 이어가면 독실 엔딩으로 이어져요.';
 if(d===12)return s.police?'메일 전송을 순영에게 맡길지 결정할 때 객기 엔딩 분기가 있어요.':'오늘 원우와의 마지막 대화는 어느 쪽을 골라도 탈출 결정으로 이어져요.';
 if(d===13&&!s.police)return id==='opan'?'탈출로 위치를 묻는다면 본당이나 생활관 뒤를 고르세요.':'탈출 중 제한 시간은 10초예요. 탈출로 위치를 묻는다면 쓰레기장을 고르세요.';
 return '';
}
function choicePlan(s,id,buttons){
 if(!s||s.ending||!buttons.length)return null;
 const first=buttons[0],labels=buttons.map(b=>b.textContent.trim());
 const has=attr=>first.hasAttribute('data-'+attr);
 const plan=(tip,marks)=>({tip,marks});
 const routine=routinePlan(s,id,buttons,labels);
 if(routine)return routine;
 // The alternate answer can itself be the selected ending.
 const fork=(pass,end,advice,pursue,reason='위험')=>{
  const target=id===end;
  return plan(target?pursue:advice,labels.map((_,i)=>i===pass?(target?'진행':'추천'):(target?'목표':reason)));
 };
 const silence=()=>fork(1,'doksil','‘'+labels[1]+'’를 고르세요. 먼저 정보를 캐내면 독실 엔딩으로 이어져요.','‘'+labels[0]+'’를 고르면 독실 엔딩으로 이어져요.');
 if(has('branch')&&s.step==='choice')return fork(0,'doksil','긍정적이고 헌신적으로 답하세요. 사제에게 목적을 밝히면 독실 엔딩으로 이어져요.','두 번째 답으로 원우를 포섭해 보세요. 독실 엔딩으로 이어져요.');
 if(has('evening')||has('v291-choice')||s.step==='v316-s01-choice'||s.step==='wonwoo-question')return silence();
 if(s.step==='wonwoo-farewell')return plan('오늘은 원우에게 나가고 싶은지 물어도 괜찮아요. 두 답 모두 탈출 결정으로 이어져요.',[]);
 if(s.step==='accusation-question')return plan('두 질문 모두 이야기를 계속할 수 있어요. 실제 고발은 다음 선택에서 결정해요.',[]);
 if(has('seungkwan')){
  if(['rapture','jilsi','hyungje','gyeolsok','gyeollyeol','wiban','tongkwae','haego'].includes(id))return plan('이 목표에는 경찰 접선이 필요하지 않아요. 진실을 숨기면 경찰 전용 분기를 피할 수 있어요.',['','추천']);
  if(policeGoals.includes(id))return plan('승관에게 기자라는 사실을 밝히면 경찰 루트가 열려요.',['목표','']);
  if(soloGoals.includes(id))return plan('일반 루트를 유지하려면 승관에게 진실을 말하지 마세요.',['','목표']);
 }
 if(has('v178-coop'))return fork(0,'dogodai','경찰과 협력하세요. 거절하면 독고다이 엔딩으로 이어져요.','협력 제안을 거절하세요. 독고다이 엔딩으로 이어져요.');
 if(has('v205-option'))return fork(0,'gyeollyeol','10초 안에 솔직하게 비세요. 여기서 길을 잃었다고 하거나 시간이 끝나면 결렬로 이어져요.','두 번째 답으로 길을 잃었다고 둘러대세요.');
 if(has('v298-choice'))return fork(0,'jilsi','10초 안에 찬이 곧 임명될 거라고 답하세요. 관심 없다고 하거나 시간을 넘기면 질시로 이어져요.','부사제 자리에 관심이 없다고 답하세요.');
 if(has('v471-choice')&&s.step==='v471-junhui-choice')return fork(0,'gyeollyeol','고해소 순찰에 걸렸어요. 이번에는 길을 잃었다고 둘러대야 살 수 있어요.','몰래 나왔다고 빌면 결렬 엔딩으로 이어져요.');
 if(has('v471-choice')&&s.step==='v471-floor-choice')return plan('열쇠를 찾으세요. 힘으로 열면 중간에 나갈 수 없고 이후 공양 대상이 될 수 있어요.',['위험','추천']);
 if(id==='salvation'&&labels.includes('모르겠다. 힌트가 필요하다.'))return plan('교주실 탐색 기회는 한 번뿐이에요. 도어락 오답이 누적되기 전에 힌트를 확인하세요.',labels.map(l=>l==='모르겠다. 힌트가 필요하다.'?'추천':''));
 if(has('v454-go')&&s.searchDeadline){
  const drawer=buttons.some(b=>b.dataset.v454Go==='drawer');
  const urgent=s.searchDeadline-Date.now()<=30000;
  const done=id==='salvation'&&s.evidence.includes('burner-phone')&&!s.floorForced;
  return plan(urgent?'30초 이하로 남았어요. 지금 고해소 나가기를 눌러 순찰을 피하세요.':dailyTip(s,id),buttons.map(b=>urgent||done?'':b.dataset.v454Go==='drawer'?'추천':b.dataset.v454Go==='floor'&&drawer?'주의':''));
 }
 if(has('v484-room')&&s.prayerRisk){
  if(id==='mollak'&&!s.mollakRisk)return plan('몰락에는 정한이 생존하고 친밀도가 50 미만이어야 해요. 이전 저장에서 조건을 맞추세요.',labels.map(l=>l==='기도관'?'진행':'위험'));
  const martyr=id==='sunjik';
  return plan(dailyTip(s,id),labels.map(name=>name==='기도관'?(martyr?'진행':s.mollakRisk&&id!=='mollak'?'주의':'추천'):(martyr?'목표':'위험')));
 }
 if(has('v486')){
  if(id==='mollak'&&!s.mollakRisk)return plan('현재는 몰락 조건을 충족하지 못했어요. 거짓말하면 순직으로 이어져요.',['위험','진행']);
  if(s.mollakRisk)return plan(dailyTip(s,id),[id==='sunjik'?'목표':'위험',id==='mollak'?'목표':'위험']);
  return fork(1,'sunjik','석민에게 정신을 차리라고 말하세요. 거짓말하면 순직으로 이어져요.','거짓말로 둘러대면 순직으로 이어져요.');
 }
 if(labels[0]==='지금 팀장님이 알아야 할 게 있어요.'){
  if(id==='escape'&&s.officers.length===4)return plan('두 번째 답을 고른 뒤 8일차 기도관에서 성경 한 장 넘기기를 선택하면 석민 신도화로 이어져요.',['','추천']);
  return plan('정한에게 지금 알려 주세요. 두 번째 답을 고른 뒤 8일차에 석민을 만나면 신도화로 이어질 수 있어요.',['추천','주의']);
 }
 if(labels[0]==='고발한다.'&&labels[1]==='고발하지 않는다.')return reportPlan(s,id,labels);
 const morning=morningPlan(s,id,labels);
 if(morning)return morning;
 if(s.step==='escape-place')return fork(2,'opan','10초 안에 쓰레기장을 고르세요. 다른 두 장소는 오판 엔딩으로 이어져요.','본당 또는 생활관 뒤를 고르면 오판 엔딩으로 이어져요.');
 const exits={'escape-hide':0,'escape-office':1,'escape-exit':1};
 if(Object.hasOwn(exits,s.step)){
  const pass=exits[s.step];
  return fork(pass,'gunshot','10초 안에 ‘'+labels[pass]+'’를 고르세요. 다른 쪽이나 시간 초과는 총살로 이어져요.','‘'+labels[1-pass]+'’를 고르면 총살로 이어져요.');
 }
 if(labels[0]==='내가 메일을 보낸다.')return plan('순영에게 맡겨도 다음에 한 번 더 결정할 수 있어요.',id==='gaekgi'?['','목표']:['추천','주의']);
 if(s.step==='v687-choice')return fork(0,'gaekgi','메일은 직접 보내세요. 순영에게 맡기면 객기 엔딩으로 이어져요.','‘에이 이 정도는 하겠지.’를 선택해 순영에게 맡기세요.');
 return null;
}
function mark(b,label){
 const prev=b.getAttribute('data-sh-light-mark');
 if((prev||'')===label)return;
 if(prev&&b.getAttribute('aria-description')==='라이트 모드 · '+prev)b.removeAttribute('aria-description');
 if(!label){b.removeAttribute('data-sh-light-mark');return;}
 b.setAttribute('data-sh-light-mark',label);
 if(!b.hasAttribute('aria-description'))b.setAttribute('aria-description','라이트 모드 · '+label);
}
let lastPanel='';
function refresh(){
 const id=session.get()?.goal,guide=guides[id];
 const vn=document.getElementById('shindo-vn');
 const playing=!!vn?.classList.contains('active');
 launcher.hidden=!playing;panel.hidden=!playing||!expanded;
 launcher.textContent=expanded?'라이트 ▸':'라이트 ◂';launcher.setAttribute('aria-expanded',String(expanded));
 if(!playing||!guide)return;
 const menu=vn.querySelector('.shindo-choices');
 const buttons=menu&&menu.style.display!=='none'?[...menu.querySelectorAll('button')]:[];
 const targets=vn.querySelector('.shindo-v316-targets');
 const cards=targets&&targets.style.display!=='none'?[...targets.querySelectorAll('button.v316-card')]:[];
 const leave=vn.querySelector('.v475-leave-confession');
 if(!expanded&&!buttons.length&&!cards.length&&(!leave||leave.hidden))return;
 const afternoon=buttons.length>0&&['v197-night','v197-trash','v201-patrol','v802-choice'].some(attr=>buttons[0].hasAttribute('data-'+attr));
 const s=state(id,afternoon),plan=choicePlan(s,id,buttons);
 buttons.forEach((b,i)=>mark(b,!b.disabled&&plan?plan.marks[i]||'':''));
 const cardTip=cards.length&&s?markReports(s,id,targets,cards):'';
 if(leave&&!leave.hidden)mark(leave,s?.searchDeadline&&(s.searchDeadline-Date.now()<=30000||id==='salvation'&&!s.floorForced&&s.evidence.includes('burner-phone'))?'추천':'');
 if(!expanded)return;
 const warning=s?goalWarning(s,id):'';
 const tip=cardTip||plan?.tip||warning||(s?dailyTip(s,id):'');
 const evidenceWarning=s&&id==='salvation'?salvationEvidenceWarning(s):'';
 const key=JSON.stringify([id,tip,warning,evidenceWarning,id==='salvation'?s?.evidence:null,s?.packageOwned,s?.packageVisits,plan?.rows,s?.roster,s?.resolved,s?.officers,s?.rapture,s?.day,s?.ending,s?.affinity,s?.chanMet,s?.priests,s?.researchCount,s?.police,s?.prayerRisk,s?.jeonghanAlive,s?.jeonghanLocked]);
 if(key===lastPanel)return;
 lastPanel=key;panel.replaceChildren();const header=make('header');header.append(make('h2','','라이트 어시스턴트'),button('접기',()=>{expanded=false;refresh();}));panel.append(header);
 panel.append(make('p','goal','목표 · '+names[id]),make('small','',s?(s.prayerDay||s.afternoon?.day||s.day)+'일차':'진행 확인 중'));
 if(tip)panel.append(make('p','sh-light-tip',tip));
 if(plan?.rows){
  const table=make('div','sh-light-compare');
  for(const [action,groups,score] of plan.rows){
   const row=make('div');row.append(make('strong','',action),make('span','',groups));
   if(score)row.append(make('em','',score));
   table.append(row);
  }
  panel.append(table);
 }
 if(warning&&warning!==tip)panel.append(make('p','sh-light-jeonghan',warning));
 if(evidenceWarning&&!tip?.includes(evidenceWarning))panel.append(make('p','sh-light-jeonghan',evidenceWarning));
 if(s)goalChecklist(panel,s,id);
 if(s&&!s.ending&&needsJeonghan(s,id))panel.append(make('p','sh-light-jeonghan',jeonghanTip(s)));
 if(!s?.rapture&&!plan?.rows)panel.append(make('p','',guide.note));
 if(s&&id==='wiban')panel.append(make('p','','자료 정리 '+Math.min(3,s.researchCount)+'/3회'));
 if(s&&id==='jilsi'){
  const low=s.priests.filter(n=>Number(s.affinity[n]||0)<80);
  if(s.chanMet&&s.priests.length)panel.append(make('p','',low.length?'친밀도가 부족한 대상 · '+low.join(', '):'친밀도 조건 충족'));
  for(const name of s.priests)panel.append(make('p','',name+' 친밀도 · '+(s.affinity[name]??'미확인')+' / 80'));
  panel.append(make('p','',s.chanMet?'✓ 찬과의 첫 만남 완료':'○ 기도관 → 청소 돕기에서 찬 만나기'));
 }
 if(s&&!plan?.rows&&['salvation','flight'].includes(id))panel.append(make('p','','조슈아 친밀도 '+(s.affinity['조슈아']??'미확인')));
 if(s?.ending===id)panel.append(make('p','goal','목표 엔딩에 도달했습니다.'));
 const actions=make('div','sh-light-actions');
 actions.append(button('목표 변경',()=>goals()),button('라이트 모드 끄기',stop));panel.append(actions);
 panel.scrollTop=0;
}
let scheduled=false;function schedule(){if(scheduled)return;scheduled=true;requestAnimationFrame(()=>{scheduled=false;refresh();});}
const vn=document.getElementById('shindo-vn');if(vn)new MutationObserver(schedule).observe(vn,{childList:true,subtree:true,attributes:true,attributeFilter:['class','style','hidden']});
window.addEventListener('storage',schedule);document.addEventListener('shindo-inventory-change',schedule);document.addEventListener('click',schedule,true);
// Story start and resume both belong to sleep-gate-v48.js.
window.addEventListener('load',schedule,{once:true});
schedule();
})();
