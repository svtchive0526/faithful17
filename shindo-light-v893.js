/* SHINDO light mode — optional guidance and isolated playthroughs. */
(()=>{
'use strict';
const session=window.SHINDO_lightSession;
if(!session)return;
const names={salvation:'구원',flight:'도주',judgment:'심판',escape:'탈출',gyeolsok:'결속',dogodai:'독고다이',gyeollyeol:'결렬',gaekgi:'객기',doksil:'독실',tongkwae:'통쾌',wiban:'위반',hyungje:'형제',sunjik:'순직',revenge:'복수',rapture:'휴거',jilsi:'질시',fanatic:'광신도',mollak:'몰락',shortfall:'미달',gunshot:'총살',opan:'오판',haego:'해고'};
const trueEnds=['salvation','flight','judgment','escape'];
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
 fanatic:{rooms:['고해소','생활관','기도관','예술당','공양실','본당'],actions:['고발한다.','눈앞에 있는 이를 고발한다.'],note:'경찰루트에서 모든 경찰을 고발하는 분기를 선택하세요.'},
 revenge:{rooms:['고해소'],actions:['고발한다.'],note:'승관을 제외한 경찰을 모두 고발하고 승관 친밀도를 70 이하로 유지하세요.'},
 sunjik:{rooms:['기도관'],actions:['성경 한 장 넘기기','긍정 발언'],note:'경찰루트 7일차 석민 대화에서 긍정 발언으로 이어지는 분기를 확인하세요.'},
 mollak:{rooms:['생활관'],actions:['정한'],note:'경찰루트에서 7일차까지 진행하고 정한 친밀도를 50 미만으로 유지하세요.'},
 gaekgi:{rooms:[],actions:['순영에게 맡긴다.'],note:'경찰루트에서 순영을 생존시키고 탈출 중 컴퓨터 조작을 맡기세요.'},
 opan:{rooms:[],actions:[],note:'준휘가 생존한 상태에서 탈출로를 잘못 선택하는 분기로 진행하세요.'},
 dogodai:{rooms:[],actions:['협력 거절'],note:'경찰루트에서 경찰의 협력 제안을 거절하세요.'},
 jilsi:{rooms:['기도관'],actions:['청소 돕기'],note:'기도관의 청소 돕기로 찬을 만나고 준휘·원우·명호·한솔 친밀도를 각각 80 이상으로 유지하세요.'},
 doksil:{rooms:['고해소'],actions:['원우','부정 발언','포섭한다.','자료를 수집해보자'],note:'원우에게 부정 발언과 포섭을 시도하고 자료 수집·기자 관련 발언을 선택하세요.'},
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
#shindo-vn .shindo-choices button.sh-light-recommended{outline:2px solid #c94747!important;outline-offset:1px;box-shadow:0 0 9px #b3292945!important}
@media(max-width:600px){.sh-light-panel{top:auto;bottom:12px;max-height:50dvh;width:calc(100vw - 24px)}.sh-light-launch{top:60px}}
`;document.head.append(style);
if(!session.active)return;
launcher=button('라이트 ◂',()=>{expanded=!expanded;refresh();});launcher.className='sh-light-launch';
panel=make('aside','sh-light-panel');panel.hidden=true;panel.setAttribute('aria-label','라이트 어시스턴트');document.body.append(launcher,panel);
function state(){try{return window.SHINDO_lightStoryState?.()||null;}catch(_){return null;}}
function recommend(button,guide,id,s){
 const label=button.textContent.trim();
 if(!label)return false;
 const isRoom=button.matches('[data-v219-room],[data-v411-location],[data-v513-room],[data-v698-room]')||['기도관','예술당','생활관','본당','고해소','공양실'].includes(label);
 if(id==='jilsi'&&s?.chanMet){
  const locations={'준휘':'공양실','원우':'고해소','명호':'예술당','한솔':'기도관'};
  const actions={'준휘':'준휘','원우':'원우','명호':'캔버스 옮기기','한솔':'단상 위 청소'};
  return Object.keys(locations).some(n=>Number(s.affinity[n]||0)<80&&(isRoom?locations[n]:actions[n])===label);
 }
 return (isRoom?guide.rooms:guide.actions).includes(label);
}
function refresh(){
 const s=state(),id=session.get()?.goal,guide=guides[id];
 const vn=document.getElementById('shindo-vn');
 const playing=!!vn?.classList.contains('active');
 launcher.hidden=!playing;panel.hidden=!playing||!expanded;
 launcher.textContent=expanded?'라이트 ▸':'라이트 ◂';launcher.setAttribute('aria-expanded',String(expanded));
 if(playing&&guide&&expanded){
  panel.replaceChildren();const header=make('header');header.append(make('h2','','라이트 어시스턴트'),button('접기',()=>{expanded=false;refresh();}));panel.append(header);
  panel.append(make('p','goal','목표 · '+names[id]),make('small','',s?s.day+'일차':'진행 확인 중'));
  panel.append(make('p','',guide.note));
  if(s&&id==='wiban')panel.append(make('p','','자료 정리 '+Math.min(3,s.visits?.['living:1']?.length||0)+'/3회'));
  if(s&&id==='jilsi'&&s.chanMet){
   const low=['준휘','원우','명호','한솔'].filter(n=>Number(s.affinity[n]||0)<80);
   panel.append(make('p','',low.length?'친밀도가 부족한 대상 · '+low.join(', '):'네 명의 친밀도 조건 충족'));
  }
  if(s&&id==='jilsi')for(const name of ['준휘','원우','명호','한솔'])panel.append(make('p','',name+' 친밀도 · '+(s.affinity[name]??'미확인')+' / 80'));
  if(id==='jilsi'&&s)panel.append(make('p','',s.chanMet?'✓ 찬과의 첫 만남 완료':'○ 기도관 → 청소 돕기에서 찬 만나기'));
  if(s&&['salvation','flight','shortfall','haego','judgment'].includes(id))panel.append(make('p','','증거 '+s.evidence.length+'/10 · 조슈아 친밀도 '+(s.affinity['조슈아']??'미확인')));
  if(s?.ending===id)panel.append(make('p','goal','목표 엔딩에 도달했습니다.'));
  panel.append(button('목표 변경',()=>goals()),button('라이트 모드 끄기',stop));
 }
 const buttons=vn?.querySelectorAll('.shindo-choices button,.shindo-morning-options button,.art-branch-options button')||[];
 for(const b of buttons){const match=!!(playing&&guide&&recommend(b,guide,id,s)&&!(id==='wiban'&&(s?.visits?.['living:1']?.length||0)>=3));if(b.classList.contains('sh-light-recommended')!==match)b.classList.toggle('sh-light-recommended',match);if(match){if(!b.hasAttribute('aria-description'))b.setAttribute('aria-description','목표 엔딩 공략에 참고할 선택지');}else if(b.hasAttribute('aria-description'))b.removeAttribute('aria-description');}
}
let scheduled=false;function schedule(){if(scheduled)return;scheduled=true;requestAnimationFrame(()=>{scheduled=false;refresh();});}
const vn=document.getElementById('shindo-vn');if(vn)new MutationObserver(schedule).observe(vn,{childList:true,subtree:true,attributes:true,attributeFilter:['class','style']});
window.addEventListener('storage',schedule);document.addEventListener('click',schedule,true);
window.addEventListener('load',()=>{if(session.get()?.start || (localStorage.getItem('shindo_story_started_v37')==='1' && localStorage.getItem('shindo_story_progress_v37')!=='complete')){session.started();window.SHINDO_startStory?.();}schedule();},{once:true});
schedule();
})();
