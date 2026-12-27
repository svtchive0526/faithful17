/* SHINDO V498 — isolated full reset. Never clear another game's storage. */
(()=>{
 'use strict';
 // V820: the pre-release epoch stays unchanged until the KST release boundary.
 const RELEASE_AT=Date.parse('2026-12-25T00:00:00+09:00');
 const RELEASE_EPOCH='2026-12-25-release-v820-1';
 let releaseAcknowledged=false;
 try{releaseAcknowledged=localStorage.getItem('__shindo_reset_epoch')===RELEASE_EPOCH;}catch(_){}
 const FORCE_EPOCH=Date.now()>=RELEASE_AT||releaseAcknowledged?RELEASE_EPOCH:'2026-12-16-v717-1';
 const EPOCH='__shindo_reset_epoch', PENDING='__shindo_reset_pending', GENERATION='__shindo_reset_generation', SESSION='__shindo_reset_session_generation';
 const BOOT='shindo_v417_boot_target', DB='shindo_save_archive_v497';
 const gameKey=/^(?:shindo[_-]|svter[_-]|kamille[_-]|sh[_-]browser[_-])/i; // Original V417 game scope.
 const keys=store=>Array.from({length:store.length},(_,i)=>store.key(i)).filter(k=>k&&gameKey.test(k));
 // V731: only an explicit completed-game replay may retain read history.
 const READ_PREFIX='shindo_skip_read_v731_', ROUND=READ_PREFIX+'round', REPLAY='replay-v731:';
 const clearGame=(store,preserveRead=false)=>{for(const k of keys(store))if(!preserveRead||(!k.startsWith(READ_PREFIX)&&!k.startsWith("shindo_ending_collection_v739_")))store.removeItem(k);};
 function advanceRound(){
  try{const n=Number(localStorage.getItem(ROUND)),round=Number.isSafeInteger(n)&&n>=1?n:1;
   if(round<Number.MAX_SAFE_INTEGER)localStorage.setItem(ROUND,String(round+1));
  }catch(_){}
 }
 const nonce=()=>globalThis.crypto?.randomUUID?.()||`${Date.now()}-${Math.random().toString(36).slice(2)}`;
 // V859: a missing epoch alone is not evidence of a pre-release save.
 // Never delete the archive just because the browser lost a metadata key.
 const needsReset=()=>{
  if(localStorage.getItem(PENDING))return true;
  const epoch=localStorage.getItem(EPOCH);
  if(epoch===FORCE_EPOCH)return false;
  if(FORCE_EPOCH===RELEASE_EPOCH&&epoch===null){
   if(localStorage.getItem('shindo_preview_reached_v819')==='1')return true;
   localStorage.setItem(EPOCH,FORCE_EPOCH);
   return false;
  }
  return !!(FORCE_EPOCH&&epoch!==FORCE_EPOCH);
 };
 const resetURL=title=>{const url=new URL('shindo-reset-v498.html',location.href);if(title)url.searchParams.set('title','1');return url.href;};
 function navigate(title,startup=false){
  if(startup){
   // This runs in a parser-blocking head script. Keep the old application inert
   // during navigation so it cannot re-create cleared state or start media.
   document.documentElement.style.visibility='hidden';
   document.write('<template id="shindo-reset-redirecting-v498">');
  }
  location.replace(resetURL(title));
 }
 function syncSession(title=false){
  const generation=localStorage.getItem(GENERATION);
  if(generation&&sessionStorage.getItem(SESSION)!==generation){
   const hadSession=keys(sessionStorage).length>0;
   clearGame(sessionStorage);sessionStorage.setItem(SESSION,generation);
   if(title||hadSession)sessionStorage.setItem(BOOT,'title');
  }else if(title)sessionStorage.setItem(BOOT,'title');
 }
 function deleteArchive(status){
  return new Promise((resolve,reject)=>{
   if(!window.indexedDB){reject(new Error('IndexedDB를 사용할 수 없습니다.'));return;}
   let req;
   try{req=indexedDB.deleteDatabase(DB);}catch(error){reject(error);return;}
   req.onblocked=()=>status('다른 신도 탭을 모두 닫아 주세요. 저장소 연결이 해제되면 자동으로 계속됩니다.',true);
   req.onerror=()=>reject(req.error||new Error('저장기록 삭제에 실패했습니다.'));
   req.onsuccess=()=>resolve();
  });
 }
 if(document.currentScript?.dataset.shindoResetMode==='reset'){
  const statusEl=document.getElementById('reset-status'), retry=document.getElementById('reset-retry'), panel=statusEl.closest('main');
  const status=(message,needsAttention=false)=>{statusEl.textContent=message;panel.hidden=!needsAttention;};
  let running=false;
  async function run(){
   if(running)return;running=true;retry.hidden=true;panel.hidden=true;
   try{
    let title=new URL(location.href).searchParams.get('title')==='1';
    const task=async()=>{
     title=title||!!localStorage.getItem(PENDING);
     if(needsReset()){
      title=title||keys(localStorage).length>0||keys(sessionStorage).length>0;
      const pending=localStorage.getItem(PENDING);
      status('저장기록과 대화 스크립트를 초기화하고 있습니다.');
      // Delete the archive before clearing the small state. A blocked or failed
      // IDB deletion does not acknowledge the reset or discard local progress.
      await deleteArchive(status);
      const replay=typeof pending==='string'&&pending.startsWith(REPLAY)&&(!FORCE_EPOCH||localStorage.getItem(EPOCH)===FORCE_EPOCH);
      const explicitFull=!!pending&&!replay;
      const previewReset=!pending&&localStorage.getItem('shindo_preview_reached_v819')==='1';
      if(explicitFull||previewReset)localStorage.removeItem('__shindo_player_account_v861');
      clearGame(localStorage,replay||(!explicitFull&&!previewReset));clearGame(sessionStorage);
      if(replay)advanceRound();
      const generation=nonce();
      localStorage.setItem(GENERATION,generation);
      if(FORCE_EPOCH)localStorage.setItem(EPOCH,FORCE_EPOCH);
      if(localStorage.getItem(PENDING)===pending)localStorage.removeItem(PENDING);
      sessionStorage.setItem(SESSION,generation);
     }
     // A second tab may have finished the reset while this page waited.
     syncSession(title);
     if(needsReset())throw new Error('새 초기화 요청이 있습니다. 다시 시도해 주세요.');
    };
    if(navigator.locks?.request)await navigator.locks.request('shindo-full-reset-v498',task);else await task();
    status('초기화가 완료되었습니다.');
    location.replace(new URL('index.html',location.href).href);
   }catch(error){console.error('[SHINDO V498] reset',error);status('초기화를 완료하지 못했습니다. 다른 신도 탭을 닫고 다시 시도해 주세요.',true);retry.hidden=false;running=false;}
  }
  retry.addEventListener('click',run);run();return;
 }
 // Main document: this script must precede all other application scripts.
 // V746 — a shared, non-destructive confirmation before player-triggered reset/restart.
 // The startup epoch/reset page never goes through this UI.
 let confirmation=null,approvedReset=false;
 const replayClicks=new WeakSet();
 function askConfirmation(kind,trigger,action){
  if(confirmation)return;
  const reset=kind==='reset';
  const dialog=document.createElement('dialog');
  dialog.className='shindo-confirm-v746';
  dialog.setAttribute('aria-labelledby','shindo-v746-heading');
  dialog.setAttribute('aria-describedby','shindo-v746-description');
  const style=document.createElement('style');
  style.textContent=`
.shindo-confirm-v746{box-sizing:border-box;position:fixed;inset:0;margin:auto;width:min(420px,calc(100% - 32px));max-height:calc(100dvh - 32px);overflow:auto;padding:28px 24px;border:1px solid #444;border-radius:16px;background:#191919;color:#fff;text-align:center;font-family:Pretendard,-apple-system,BlinkMacSystemFont,sans-serif;letter-spacing:-.04em;z-index:2147483647;box-shadow:0 16px 48px #0008}
.shindo-confirm-v746::backdrop{background:rgba(0,0,0,.75)}
.shindo-confirm-v746 h2{margin:0;font-size:21px;line-height:1.4;font-weight:700;color:#fff}
.shindo-confirm-v746 p{margin:16px 0 24px;white-space:pre-line;font-size:14px;line-height:1.55;color:#bbb}
.shindo-confirm-v746-actions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.shindo-confirm-v746-actions button{box-sizing:border-box;display:flex;align-items:center;justify-content:center;min-width:0;width:100%;height:42px;border:0;border-radius:999px;padding:0 12px;margin:0;font:600 15px Pretendard,-apple-system,BlinkMacSystemFont,sans-serif;letter-spacing:-.04em;color:#fff;cursor:pointer;background:#333}
.shindo-confirm-v746-actions button[data-confirm]{background:#D50000}
.shindo-confirm-v746-actions button:focus-visible{outline:2px solid #fff;outline-offset:3px}
.shindo-confirm-v746-fallback{position:fixed;inset:0;z-index:2147483646;background:rgba(0,0,0,.75)}
@media(max-width:380px){.shindo-confirm-v746{padding:24px 18px}.shindo-confirm-v746 h2{font-size:18px}}
`;
  const heading=document.createElement('h2');heading.id='shindo-v746-heading';heading.textContent=reset?'정말 초기화하시겠습니까?':'정말 처음부터 다시 하시겠습니까?';
  const desc=document.createElement('p');desc.id='shindo-v746-description';desc.textContent=!reset
   ?'현재 진행 중인 이야기가 종료되며,\n1일차부터 다시 시작합니다.'
   :window.SHINDO_lightSession?.active
    ?'현재 라이트 모드의 진행도와 저장 기록, 계정 연동이 삭제됩니다.\n일반 모드 진행도와 공통 엔딩 도감은 유지됩니다.\n삭제된 진행 기록은 복구할 수 없습니다.'
    :'일반 모드의 플레이 기록과 계정 연동이 삭제됩니다.\n라이트 모드에서 해금한 엔딩을 포함해 이 기기의 공통 도감이 초기화됩니다.\n서버 백업은 유지되며, 계정 정보로 해금 기록을 복구할 수 있습니다.\n삭제된 진행 기록은 복구할 수 없습니다.';
  const actions=document.createElement('div');actions.className='shindo-confirm-v746-actions';
  const cancel=document.createElement('button');cancel.type='button';cancel.textContent='취소';
  const accept=document.createElement('button');accept.type='button';accept.dataset.confirm='1';accept.textContent=reset?'초기화':'다시 시작';
  let fallback=null;
  function finish(yes){
   if(confirmation!==dialog)return;
   confirmation=null;
   if(typeof dialog.close==='function'&&dialog.open)dialog.close();
   dialog.remove();style.remove();fallback?.remove();
   if(yes)action();
   else if(trigger?.isConnected)trigger.focus({preventScroll:true});
  }
  cancel.onclick=()=>finish(false);accept.onclick=()=>finish(true);
  dialog.addEventListener('cancel',e=>{e.preventDefault();finish(false);});
  dialog.addEventListener('click',e=>e.stopPropagation());
  actions.append(cancel,accept);dialog.append(heading,desc,actions);
  document.head.append(style);document.body.append(dialog);confirmation=dialog;
  try{dialog.showModal();}catch(_){
   fallback=document.createElement('div');fallback.className='shindo-confirm-v746-fallback';document.body.insertBefore(fallback,dialog);
   dialog.setAttribute('open','');dialog.setAttribute('aria-modal','true');
  }
  cancel.focus({preventScroll:true});
 }
 function requestApprovedReset(){
  approvedReset=true;
  try{window.SHINDO_requestFullResetV498();}finally{approvedReset=false;}
 }
 // Intercept before the original ending handler (including its archive prune).
 // Re-dispatch only after confirmation so all existing cleanup and retry rules stay intact.
 window.addEventListener('click',event=>{
  if(confirmation){
   if(!confirmation.contains(event.target)){event.preventDefault();event.stopImmediatePropagation();}
   return;
  }
  const button=event.target.closest?.('button,[role="button"],input[type="button"],input[type="submit"]');
  if(!button||button.disabled||button.getAttribute('aria-disabled')==='true'||replayClicks.has(button))return;
  const label=String(button.textContent||button.value||button.getAttribute('aria-label')||'').replace(/\s+/g,'').replace(/^\[|\]$/g,'');
  const reset=label==='전체초기화';
  const restart=button.matches('.shindo-restart:not(.v4973-retry)')&&!!button.closest('.shindo-ending')&&['처음부터다시하기','1일차부터다시시작','게임다시하기'].includes(label);
  if(!reset&&!restart)return;
  event.preventDefault();event.stopImmediatePropagation();
  askConfirmation(reset?'reset':'restart',button,()=>{
   if(reset){requestApprovedReset();return;}
   if(!button.isConnected||button.disabled)return;
   replayClicks.add(button);
   try{button.click();}finally{replayClicks.delete(button);}
  });
 },true);
 // Block gameplay keyboard handlers while the confirmation owns the screen.
 window.addEventListener('keydown',event=>{
  if(!confirmation)return;
  event.stopImmediatePropagation();
  if(event.key==='Escape'){event.preventDefault();confirmation.querySelector('button').click();return;}
  if(event.key==='Tab'){
   event.preventDefault();const buttons=Array.from(confirmation.querySelectorAll('button'));
   const at=buttons.indexOf(document.activeElement);buttons[(at+(event.shiftKey?-1:1)+buttons.length)%buttons.length].focus();
  }else if(!confirmation.contains(event.target))event.preventDefault();
 },true);
 function executeReset(mode){
  localStorage.setItem(PENDING,(mode==='replay-v731'?REPLAY:'')+nonce());
  navigate(true);
 }
 window.SHINDO_requestFullResetV498=(mode)=>{
  if(approvedReset||mode==='replay-v731'){executeReset(mode);return;}
  askConfirmation('reset',document.activeElement,()=>executeReset(mode));
 };
 try{
  // V590: diagnostic/safe entry must not trigger a historical forced reset.
  // Explicitly requested resets still run through the existing reset workflow.
  // V591: the newly requested one-time reset also applies to safe entry.
  if(window.SHINDO_SAFE_ENTRY===true&&!needsReset())return;
  if(needsReset()){
   navigate(!!localStorage.getItem(PENDING)||keys(localStorage).length>0||keys(sessionStorage).length>0,true);return;
  }
  syncSession();
  // Updated tabs leave the application as soon as another tab requests a reset.
  window.addEventListener('storage',event=>{
   if(event.key===PENDING&&event.newValue){navigate(true);return;}
   if(event.key===GENERATION&&event.newValue&&event.newValue!==sessionStorage.getItem(SESSION))navigate(true);
  });
 }catch(error){console.error('[SHINDO V859] reset preflight unavailable; preserving storage',error);}
})();
