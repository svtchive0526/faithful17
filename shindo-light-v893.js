/* SHINDO light mode — optional guidance and isolated playthroughs. */
(()=>{
'use strict';
const session=window.SHINDO_lightSession;
if(!session)return;
const names={salvation:'구원',flight:'도주',judgment:'심판',escape:'탈출',gyeolsok:'결속',dogodai:'독고다이',gyeollyeol:'결렬',gaekgi:'객기',doksil:'독실',tongkwae:'통쾌',wiban:'위반',hyungje:'형제',sunjik:'순직',revenge:'복수',rapture:'휴거',jilsi:'질시',fanatic:'광신도',mollak:'몰락',shortfall:'미달',gunshot:'총살',opan:'오판',haego:'해고'};
// Room names and action labels match the in-game menus. Conditions are advisory;
// the story remains responsible for deciding the actual ending.
const guides={
 salvation:{rooms:['본당'],actions:['사무실','도서실','도서실 조사'],note:'조슈아 친밀도 90 이상을 유지하고 증거 10개를 모아 탈출하세요.'},
 flight:{rooms:['본당'],actions:['사무실','도서실','도서실 조사'],note:'메인루트에서 증거 6~9개를 확보하고 조슈아 친밀도를 확인하세요.'},
 judgment:{rooms:['기도관','본당'],actions:['석민','성경 한 장 넘기기','사무실','도서실','도서실 조사'],note:'경찰과 협력하고 전원 생존, 석민의 광신도화 방지, 증거 1개 이상을 목표로 하세요.'},
 escape:{rooms:['본당'],actions:['사무실','도서실'],note:'경찰과 협력해 탈출하세요. 경찰 생존자가 1명 이상이고 석민 신도화 또는 일부 경찰 사망 조건이 필요합니다.'},
 shortfall:{rooms:['본당'],actions:['사무실','도서실','도서실 조사'],note:'메인루트에서 증거를 1~5개 확보한 뒤 탈출하세요.'},
 haego:{rooms:[],actions:[],note:'증거를 수집하지 않은 상태로 탈출을 시도하세요.'},
 gunshot:{rooms:[],actions:[],note:'탈출 과정에서 총살로 이어지는 실패 선택을 확인하세요.'},
 fanatic:{rooms:[],actions:[],note:'경찰루트에서 모든 경찰을 고발하는 분기를 선택하세요.'},
 revenge:{rooms:['고해소'],actions:['고발한다.'],note:'승관을 제외한 경찰을 모두 고발하고 승관 친밀도를 70 이하로 유지하세요.'},
 sunjik:{rooms:[],actions:[],note:'경찰 루트에서 석민이 생존한 채로 7일차 기도관에서 거짓말을 선택하세요.'},
 mollak:{rooms:[],actions:[],note:'경찰 루트에서 정한·석민을 생존시키고 정한 친밀도 50 미만으로 7일차 기도관에서 석민에게 직언하세요.'},
 gaekgi:{rooms:[],actions:['순영에게 맡긴다.'],note:'경찰루트에서 순영을 생존시키고 탈출 중 컴퓨터 조작을 맡기세요.'},
 opan:{rooms:[],actions:[],note:'준휘가 생존한 상태에서 탈출로를 잘못 선택하는 분기로 진행하세요.'},
 dogodai:{rooms:[],actions:['협력 거절'],note:'경찰루트에서 경찰의 협력 제안을 거절하세요.'},
 jilsi:{rooms:['기도관'],actions:['청소 돕기'],note:'기도관의 청소 돕기로 찬을 만나고 준휘·원우·명호·한솔 중 생존해 있는 사제의 친밀도를 각각 80 이상으로 유지하세요.'},
 doksil:{rooms:[],actions:[],note:'원우에게 신분을 털어놓거나 고해소에서 정보를 캐내는 분기를 선택하세요.'},
 tongkwae:{rooms:['고해소'],actions:['원우를 고발한다.','원우 고발'],note:'4일차 이후 고해소에서 원우를 고발 대상으로 지목하세요.'},
 gyeolsok:{rooms:['예술당'],actions:['캔버스 옮기기'],note:'승철을 생존시키고 명호 친밀도를 60 미만으로 유지하며 7일차 이전 누군가를 고발하세요.'},
 hyungje:{rooms:['예술당'],actions:['캔버스 옮기기'],note:'명호 친밀도를 60 이상으로 올리고 7일차 이전 준휘나 한솔을 고발하세요.'},
 gyeollyeol:{rooms:['공양실'],actions:['탈출 시도'],note:'준휘를 생존시키고 오후 탈출 시도와 고해소 탐색에서 준휘와의 대화를 실패하세요.'},
 rapture:{rooms:['기도관'],actions:['단상 위 청소'],note:'한솔 친밀도 80 이상을 유지하고 준휘·명호 사망, 조슈아 실종, 경찰 생존 조건을 확인하세요.'},
 wiban:{rooms:['생활관'],actions:['방에서 자료 정리'],note:'지훈이 생존한 상태에서 오전 방에서 자료 정리를 3회 이상 선택하세요.'}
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
 d.append(make('p','',''+(session.active?'현재 목표 · '+(names[session.get()?.goal]||''):'활성화하면 1일차 도입부터 별도 진행을 시작합니다.')));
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
.sh-light-panel .sh-light-jeonghan{color:#f1d5ac;word-break:keep-all}
.sh-light-panel .sh-light-tip{border-left:2px solid #db8888;background:#282222;padding:9px 11px;word-break:keep-all;margin:10px 0}
#shindo-vn button[data-sh-light-mark]{--mark-color:#9adbbd;outline:2px solid var(--mark-color)!important;outline-offset:1px}
#shindo-vn button[data-sh-light-mark="목표"]{--mark-color:#ffacac}
#shindo-vn button[data-sh-light-mark="위험"]{--mark-color:#ff7979}
#shindo-vn button[data-sh-light-mark="주의"]{--mark-color:#f4c780}
#shindo-vn button[data-sh-light-mark="진행"]{--mark-color:#b8bcc2}
#shindo-vn button[data-sh-light-mark]::before{content:attr(data-sh-light-mark);display:inline-block;margin-right:7px;padding:2px 5px;vertical-align:middle;font:700 11px/1.35 Pretendard,system-ui,sans-serif;color:#161616;background:var(--mark-color);letter-spacing:0;white-space:nowrap;border-radius:4px}
#shindo-vn .shindo-v316-targets button.v316-card[data-sh-light-mark]{position:relative}
#shindo-vn .shindo-v316-targets button.v316-card[data-sh-light-mark]::before{position:absolute;top:2px;left:2px;z-index:1;pointer-events:none}
@media(max-width:600px){.sh-light-panel{top:auto;bottom:12px;max-height:50dvh;width:calc(100vw - 24px)}.sh-light-launch{top:60px}}
`;document.head.append(style);
if(!session.active)return;
launcher=button('라이트 ◂',()=>{expanded=!expanded;refresh();});launcher.className='sh-light-launch';
panel=make('aside','sh-light-panel');panel.hidden=true;panel.setAttribute('aria-label','라이트 어시스턴트');document.body.append(launcher,panel);
function state(){try{return window.SHINDO_lightStoryState?.()||null;}catch(_){return null;}}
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
function dailyTip(s,id){
 const d=s.day;
 if(s.ending)return '';
 if(s.searchDeadline){
  if(s.floorForced)return '강제로 연 뒤에는 바로 나갈 수 없어요. 남은 시간 안에 대화를 마치세요.';
  if(s.repeatPatrol)return '이미 준휘와 마주쳤어요. 이번에는 시간이 끝나면 해명할 기회가 없어요. 제한 시간 안에 고해소를 나가세요.';
  return '고해소 탐색은 5분이에요. 잠긴 서랍에서 열쇠를 찾고, 시간이 부족하면 ‘고해소 나가기’를 누르세요.';
 }
 if(d===1)return id==='doksil'?'원우의 첫 질문에서 사제 포섭을 시도하세요.':'원우의 첫 질문에는 긍정적으로 답하세요. 사제를 포섭하면 독실 엔딩으로 이어져요.';
 if(d===2||d===3){
  if(id==='doksil')return '오후 고해소에서 ‘정보를 수집해보자’를 고르세요.';
  const route=d===2?(policeGoals.includes(id)?' 승관에게는 진실을 말하세요.':soloGoals.includes(id)?' 승관에게는 진실을 말하지 마세요.':''):'';
  return '오후 고해소에서 ‘'+(d===2?'일단 함구하자':'오늘도 함구하자')+'’를 고르세요.'+route;
 }
 if(d>=4&&d<=11&&id==='tongkwae')return '고해소에서 ‘눈앞에 있는 이를 고발한다.’를 고르세요. 그 대상은 원우예요.';
 if(d>=4&&d<=6){
  if(id==='hyungje')return '명호가 살아 있고 친밀도가 60 이상일 때 준휘나 한솔을 고발하세요.';
  if(id==='gyeolsok')return '승철이 살아 있을 때 고발하세요. 명호 친밀도가 60 이상이면 준휘와 한솔은 피하세요.';
  if(id==='doksil'&&d===6)return '고발하지 않고 이어지는 질문에서 카밀레교의 역사를 물어보세요.';
  return '고발하지 않으면 조기 엔딩을 피할 수 있어요. 추가 질문이 나오면 ‘그냥 함구한다.’를 고르세요.';
 }
 if(d===7){
  if(!s.prayerRisk)return '고해소에서 고발에 관해 어느 쪽을 물어도 고발 여부는 다음에 따로 결정해요.';
  if(id==='sunjik')return '기도관에서 석민에게 거짓말하거나 다른 오전 활동을 마치면 순직으로 이어져요.';
  if(s.mollakRisk)return '정한 친밀도가 50 미만이에요. 기도관에서 석민에게 직언하면 몰락, 거짓말하거나 다른 장소를 고르면 순직으로 이어져요.';
  return '오전에 기도관에서 석민에게 ‘당장 정신차리라고 말한다.’를 선택하세요. 다른 장소를 고르면 순직으로 이어져요.';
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
  if(policeGoals.includes(id))return plan('승관에게 기자라는 사실을 밝히면 경찰 루트가 열려요.',['목표','']);
  if(soloGoals.includes(id))return plan('일반 루트를 유지하려면 승관에게 진실을 말하지 마세요.',['','목표']);
 }
 if(has('v178-coop'))return fork(0,'dogodai','경찰과 협력하세요. 거절하면 독고다이 엔딩으로 이어져요.','협력 제안을 거절하세요. 독고다이 엔딩으로 이어져요.');
 if(has('v205-option'))return fork(0,'gyeollyeol','10초 안에 솔직하게 비세요. 여기서 길을 잃었다고 하거나 시간이 끝나면 결렬로 이어져요.','두 번째 답으로 길을 잃었다고 둘러대세요.');
 if(has('v298-choice'))return fork(0,'jilsi','10초 안에 찬이 곧 임명될 거라고 답하세요. 관심 없다고 하거나 시간을 넘기면 질시로 이어져요.','부사제 자리에 관심이 없다고 답하세요.');
 if(has('v471-choice')&&s.step==='v471-junhui-choice')return fork(0,'gyeollyeol','고해소 순찰에 걸렸어요. 이번에는 길을 잃었다고 둘러대야 살 수 있어요.','몰래 나왔다고 빌면 결렬 엔딩으로 이어져요.');
 if(has('v471-choice')&&s.step==='v471-floor-choice')return plan('열쇠를 찾으세요. 힘으로 열면 중간에 나갈 수 없고 이후 공양 대상이 될 수 있어요.',['위험','추천']);
 if(has('v454-go')&&s.searchDeadline){
  const drawer=buttons.some(b=>b.dataset.v454Go==='drawer');
  const urgent=s.searchDeadline-Date.now()<=30000;
  return plan(urgent?'30초 이하로 남았어요. 지금 고해소 나가기를 눌러 순찰을 피하세요.':dailyTip(s,id),buttons.map(b=>urgent?'':b.dataset.v454Go==='drawer'?'추천':b.dataset.v454Go==='floor'&&drawer?'주의':''));
 }
 if(s.day>=3&&s.day<=7&&needsJeonghan(s,id)&&s.prayerRisk&&s.jeonghanAlive&&!s.jeonghanLocked&&(Number(s.affinity['정한'])||0)<55&&['v215-prayer','v312-prayer','v452-prayer','v478-day6-prayer','v484-prayer'].some(has)){
  return plan('새벽기도에 불참하면 경찰 친밀도가 5 올라요. 참석하면 5 내려가니 정한 친밀도를 확인하세요.',['주의','추천']);
 }
 if(s.day>=3&&s.day<=6&&needsJeonghan(s,id)&&s.prayerRisk&&s.mollakRisk&&!s.jeonghanLocked){
  const room=labels.indexOf('생활관'),talk=labels.indexOf('은재의 방에서 대화');
  if(room>=0||talk>=0){
   const tips='몰락을 피하려면 생활관에서 은재의 방을 방문하세요. 새벽기도 참석과 ‘그냥 자자’는 경찰 친밀도를 낮춰요.';
   return plan(tips,labels.map((x,i)=>i===room||i===talk?'추천':x==='방에서 자료 정리'&&s.researchCount>=2&&s.jihoonAlive?'위험':''));
  }
 }
 if(has('v484-room')&&s.prayerRisk){
  const martyr=id==='sunjik';
  return plan(dailyTip(s,id),labels.map(name=>name==='기도관'?(martyr?'진행':s.mollakRisk&&id!=='mollak'?'주의':'추천'):(martyr?'목표':'위험')));
 }
 if(has('v486')){
  if(s.mollakRisk)return plan(dailyTip(s,id),[id==='sunjik'?'목표':'위험',id==='mollak'?'목표':'위험']);
  return fork(1,'sunjik','석민에게 정신을 차리라고 말하세요. 거짓말하면 순직으로 이어져요.','거짓말로 둘러대면 순직으로 이어져요.');
 }
 if(labels[0]==='고발한다.'&&labels[1]==='고발하지 않는다.'){
  const early=s.day>=4&&s.day<=6;
  if(id==='tongkwae'&&labels.length===3)return plan('‘눈앞에 있는 이’는 원우예요. 세 번째 선택으로 통쾌 엔딩에 진입하세요.',['','','목표']);
  const report=early?['hyungje','gyeolsok'].includes(id):s.police&&['revenge','fanatic'].includes(id);
  const tip=report?(early?dailyTip(s,id):id==='revenge'?'승관은 남겨 두고 다른 경찰을 고발하세요.':'남아 있는 경찰을 고발하세요.'):'고발하지 않으면 고발 대상 선택을 건너뛰어요.'+(labels.length===3?' 눈앞의 원우를 고발하면 통쾌 엔딩으로 이어져요.':'');
  return plan(tip,[report?'목표':early?'위험':'주의',report?'':'추천','위험']);
 }
 if(s.step==='escape-place')return fork(2,'opan','10초 안에 쓰레기장을 고르세요. 다른 두 장소는 오판 엔딩으로 이어져요.','본당 또는 생활관 뒤를 고르면 오판 엔딩으로 이어져요.');
 const exits={'escape-hide':0,'escape-office':1,'escape-exit':1};
 if(Object.hasOwn(exits,s.step)){
  const pass=exits[s.step];
  return fork(pass,'gunshot','10초 안에 ‘'+labels[pass]+'’를 고르세요. 다른 쪽이나 시간 초과는 총살로 이어져요.','‘'+labels[1-pass]+'’를 고르면 총살로 이어져요.');
 }
 if(labels[0]==='내가 메일을 보낸다.')return plan('순영에게 맡겨도 다음에 한 번 더 결정할 수 있어요.',id==='gaekgi'?['','목표']:['추천','주의']);
 if(s.step==='v687-choice')return fork(0,'gaekgi','메일은 직접 보내세요. 순영에게 맡기면 객기 엔딩으로 이어져요.','‘에이 이 정도는 하겠지.’를 선택해 순영에게 맡기세요.');
 if(labels.includes('방에서 자료 정리')&&s.jihoonAlive&&s.researchCount>=2&&!s.visits?.['living:1']?.includes(s.day)){
  return plan('자료 정리를 세 번 하면 위반 엔딩으로 이어져요.',labels.map(x=>x==='방에서 자료 정리'?(id==='wiban'?'목표':'위험'):''));
 }
 return null;
}
function recommend(button,guide,id,s){
 const label=button.textContent.trim();
 if(!label)return false;
 const isRoom=button.matches('[data-v219-room],[data-v411-location],[data-v513-room],[data-v698-room]')||['기도관','예술당','생활관','본당','고해소','공양실'].includes(label);
 if(id==='jilsi'&&s?.chanMet){
  const locations={'준휘':'공양실','원우':'고해소','명호':'예술당','한솔':'기도관'};
  const actions={'준휘':'준휘','원우':'원우','명호':'캔버스 옮기기','한솔':'단상 위 청소'};
  return s.priests.some(n=>Number(s.affinity[n]||0)<80&&(isRoom?locations[n]:actions[n])===label);
 }
 return (isRoom?guide.rooms:guide.actions).includes(label);
}
function mark(b,label){
 const prev=b.getAttribute('data-sh-light-mark');
 if((prev||'')===label)return;
 if(prev&&b.getAttribute('aria-description')==='라이트 모드 · '+prev)b.removeAttribute('aria-description');
 if(!label){b.removeAttribute('data-sh-light-mark');return;}
 b.setAttribute('data-sh-light-mark',label);
 if(!b.hasAttribute('aria-description'))b.setAttribute('aria-description','라이트 모드 · '+label);
}
function targetMark(s,id,name){
 if(s.day>=4&&s.day<=6){
  const brothers=(name==='준휘'||name==='한솔')&&s.priests.includes('명호')&&Number(s.affinity['명호']||0)>=60;
  if(brothers)return id==='hyungje'?'목표':'위험';
  if(s.seungcheolAlive)return id==='gyeolsok'?'목표':'위험';
 }
 if(team.includes(name)){
  if(s.police&&(id==='fanatic'||(id==='revenge'&&name!=='승관')))return '목표';
  if(['judgment','revenge','gaekgi','sunjik','mollak'].includes(id))return '주의';
 }
 return '';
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
 const s=state(),plan=choicePlan(s,id,buttons);
 buttons.forEach((b,i)=>{
  const relevant=!s?.ending&&!(id==='wiban'&&s?.researchCount>=3)&&recommend(b,guide,id,s);
  mark(b,plan?(plan.marks[i]||''):relevant?'추천':'');
 });
 if(s)for(const b of cards)mark(b,targetMark(s,id,b.querySelector('img')?.alt));
 if(leave&&!leave.hidden)mark(leave,s?.searchDeadline&&s.searchDeadline-Date.now()<=30000?'추천':'');
 if(!expanded)return;
 const tip=cards.length?'13초 안에 대상을 고르고 고발을 확정하세요. 시간이 지나면 고발 가능한 대상 중 한 명이 무작위로 정해져요.':plan?.tip||(s?dailyTip(s,id):'');
 const key=JSON.stringify([id,tip,s?.day,s?.ending,s?.affinity,s?.chanMet,s?.priests,s?.researchCount,s?.police,s?.prayerRisk,s?.jeonghanAlive,s?.jeonghanLocked]);
 if(key===lastPanel)return;
 lastPanel=key;panel.replaceChildren();const header=make('header');header.append(make('h2','','라이트 어시스턴트'),button('접기',()=>{expanded=false;refresh();}));panel.append(header);
 panel.append(make('p','goal','목표 · '+names[id]),make('small','',s?s.day+'일차':'진행 확인 중'));
 if(tip)panel.append(make('p','sh-light-tip',tip));
 if(s&&!s.ending&&needsJeonghan(s,id))panel.append(make('p','sh-light-jeonghan',jeonghanTip(s)));
 panel.append(make('p','',guide.note));
 if(s&&id==='wiban')panel.append(make('p','','자료 정리 '+Math.min(3,s.researchCount)+'/3회'));
 if(s&&id==='jilsi'){
  const low=s.priests.filter(n=>Number(s.affinity[n]||0)<80);
  if(s.chanMet&&s.priests.length)panel.append(make('p','',low.length?'친밀도가 부족한 대상 · '+low.join(', '):'친밀도 조건 충족'));
  for(const name of s.priests)panel.append(make('p','',name+' 친밀도 · '+(s.affinity[name]??'미확인')+' / 80'));
  panel.append(make('p','',s.chanMet?'✓ 찬과의 첫 만남 완료':'○ 기도관 → 청소 돕기에서 찬 만나기'));
 }
 if(s&&['salvation','flight','shortfall','haego','judgment'].includes(id))panel.append(make('p','','조슈아 친밀도 '+(s.affinity['조슈아']??'미확인')));
 if(s?.ending===id)panel.append(make('p','goal','목표 엔딩에 도달했습니다.'));
 const actions=make('div','sh-light-actions');
 actions.append(button('목표 변경',()=>goals()),button('라이트 모드 끄기',stop));panel.append(actions);
 panel.scrollTop=0;
}
let scheduled=false;function schedule(){if(scheduled)return;scheduled=true;requestAnimationFrame(()=>{scheduled=false;refresh();});}
const vn=document.getElementById('shindo-vn');if(vn)new MutationObserver(schedule).observe(vn,{childList:true,subtree:true,attributes:true,attributeFilter:['class','style','hidden']});
window.addEventListener('storage',schedule);document.addEventListener('click',schedule,true);
// Story start and resume both belong to sleep-gate-v48.js.
window.addEventListener('load',schedule,{once:true});
schedule();
})();
