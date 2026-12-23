/* Shared persistent story entry across mail/browser/church. */
(()=>{
'use strict';
const GATE='shindo_sleep_gate_v48', START='shindo_story_started_v37', PROGRESS='shindo_story_progress_v37';
const onChurch=location.pathname.replace(/\/$/,'').endsWith('/church');
const root=onChurch?'../':'./';
const safeEntry=!onChurch&&window.SHINDO_SAFE_ENTRY===true;
const read=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const write=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const hasProgress=()=>{const v=read(PROGRESS);return v!==null&&v!=='complete'&&Number.isInteger(Number(v))&&Number(v)>=0};
const started=()=>read(START)==='1'||hasProgress();
const done=()=>read(PROGRESS)==='complete';
// Older saves sometimes contain dialogue progress without the separate start flag.
if(!safeEntry&&hasProgress()&&read(START)!=='1'){write(START,'1');write(GATE,'0');}
const style=document.createElement('style');style.textContent=`
#shindo-sleep-button{position:fixed;top:50%;bottom:auto;left:50%;transform:translate(-50%,-50%);z-index:20000;padding:14px 30px;border:1px solid #888;border-radius:13px;background:#17191d;color:white;font:700 17px Pretendard,system-ui,sans-serif;box-shadow:0 5px 22px #0004;cursor:pointer;white-space:nowrap}
#shindo-sleep-button[hidden]{display:none!important}
#shindo-vn.active~#shindo-sleep-button{display:none!important}
`;document.head.appendChild(style);
const btn=document.createElement('button');btn.id='shindo-sleep-button';btn.type='button';btn.textContent='잠드시겠습니까?';btn.hidden=true;document.body.appendChild(btn);
const locked=()=>{const lock=document.getElementById('svter-lock');return !!lock&&lock.getAttribute('aria-hidden')!=='true'&&(lock.classList.contains('lock-visible')||getComputedStyle(lock).visibility==='visible');};
function refresh(){const story=document.getElementById('shindo-vn');btn.hidden=read(GATE)!=='1'||started()||done()||locked()||!!(story&&story.classList.contains('active'));}
window.SHINDO_unlockSleepButton=()=>{if(!started()&&!done()){write(GATE,'1');refresh();}};
btn.addEventListener('click',()=>{write(START,'1');write(GATE,'0');write(PROGRESS,'0');refresh();if(onChurch){location.href=root+'?shindo_story_resume=1';return;}window.SHINDO_startStory?.();});
// A started game always resumes at the saved story index, not at the lock/login screen.
if(started()&&!done()&&!onChurch){
 const resume=()=>{document.documentElement.classList.add('shindo-story-resuming');const lock=document.getElementById('svter-lock');if(lock){lock.style.setProperty('display','none','important');lock.setAttribute('aria-hidden','true');}['fiction-disclaimer','loading','title-interlude'].forEach(id=>{const e=document.getElementById(id);if(e)e.style.setProperty('display','none','important')});const app=document.getElementById('app');if(app)app.classList.add('ready');window.SHINDO_startStory?.();};
 if(safeEntry){
  const hold=()=>{const p=document.createElement('section');p.id='shindo-safe-entry';p.style.cssText='position:fixed;inset:0;z-index:50000;display:grid;place-items:center;background:#111;color:#eee;font:16px system-ui,sans-serif;padding:24px';const card=document.createElement('div');card.style.cssText='width:min(100%,420px);display:grid;gap:18px';const h=document.createElement('h2');h.textContent='저장된 진행 안전 재개';const msg=document.createElement('p');msg.textContent='자동 실행을 보류했습니다. 저장기록을 삭제하지 않고 기존 진행 위치를 불러옵니다.';const go=document.createElement('button');go.type='button';go.textContent='기존 진행 재개';go.style.cssText='padding:14px;border:1px solid #888;border-radius:8px;background:#262626;color:white;font:inherit';go.onclick=()=>{go.disabled=true;try{if(typeof window.SHINDO_startStory!=='function')throw Error('스토리 파일을 불러오지 못했습니다.');resume();p.remove();}catch(e){go.disabled=false;msg.textContent='재개 실패: '+(e.message||'알 수 없는 오류')+'. 저장 데이터는 초기화하지 않았습니다.';console.error('[SHINDO V590] safe resume:',e);}};const a=document.createElement('a');a.href='shindo-recovery.html';a.textContent='복구 안내로 돌아가기';a.style.color='#a6c7ac';card.append(h,msg,go,a);p.append(card);document.body.append(p);};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',hold,{once:true});else hold();
 }else if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',resume,{once:true});else resume();
}
if(started()&&!done()&&onChurch){location.replace(root+'?shindo_story_resume=1');return;}
// A completed beta story returns to the feedback page, not to the mail/lock screen.
if(done()&&!onChurch&&!safeEntry){const showCompleted=()=>{document.documentElement.classList.add('shindo-story-resuming');const lock=document.getElementById('svter-lock');if(lock){lock.style.setProperty('display','none','important');lock.setAttribute('aria-hidden','true')}window.SHINDO_openFeedback?.()};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',showCompleted,{once:true});else showCompleted();}
if(done()&&onChurch){location.replace(root+'?shindo_story_resume=1');return;}
// Keep the resumed story above any delayed lock/login transitions.
if(started()&&!done()&&!onChurch){const guard=document.createElement('style');guard.textContent='html.shindo-story-resuming #svter-lock,html.shindo-story-resuming #fiction-disclaimer,html.shindo-story-resuming #loading,html.shindo-story-resuming #title-interlude{display:none!important;visibility:hidden!important}html.shindo-story-resuming #shindo-vn.active{display:flex!important;visibility:visible!important;z-index:30000!important}';document.head.appendChild(guard);}
refresh();setInterval(refresh,450);
})();
