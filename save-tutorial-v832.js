/* V832: one-time save instructions at the first morning title. */
(()=>{
 'use strict';
 const seen=new Set();let active=null;
 function acknowledged(key){try{return seen.has(key)||localStorage.getItem(key)==='1'}catch(_){return seen.has(key)}}
 function openTutorial(onConfirm,late=false){
  const key=late?'svter_save_location_tutorial_v888':'svter_save_tutorial_v832';
  if(acknowledged(key))return false;
  if(active)return true;
  const dialog=document.createElement('dialog'),style=document.createElement('style');
  dialog.className='shindo-save-tutorial-v832';
  dialog.setAttribute('aria-labelledby','shindo-save-tutorial-heading');
  dialog.setAttribute('aria-describedby','shindo-save-tutorial-content');
  style.textContent=`
.shindo-save-tutorial-v832{box-sizing:border-box;position:fixed;inset:0;margin:auto;width:min(420px,calc(100% - 32px));max-height:calc(100vh - 32px);max-height:calc(100dvh - 32px);overflow:auto;padding:26px 24px;border:1px solid #444;border-radius:16px;background:#191919;color:#fff;text-align:left;font-family:Pretendard,-apple-system,BlinkMacSystemFont,sans-serif;letter-spacing:-.04em;z-index:2147483647;box-shadow:0 16px 48px #0008}
.shindo-save-tutorial-v832::backdrop,.shindo-save-tutorial-v832-fallback{background:rgba(0,0,0,.75)}
.shindo-save-tutorial-v832-fallback{position:fixed;inset:0;z-index:2147483646}
.shindo-save-tutorial-v832 h2{margin:0 0 22px;font-size:21px;line-height:1.4;text-align:center;color:white;font-weight:700}
.shindo-save-tutorial-v832 h3{margin:0 0 6px;font-size:16px;line-height:1.5;color:#fff;font-weight:700}
.shindo-save-tutorial-v832 p{margin:0;font-size:14px;line-height:1.6;color:#ddd;word-break:keep-all;overflow-wrap:anywhere}
.shindo-save-tutorial-v832 section+section{margin-top:18px;padding-top:18px;border-top:1px solid #383838}
.shindo-save-tutorial-v832 .tutorial-note{margin-top:8px;color:#aaa;font-size:13px}
.shindo-save-tutorial-v832 .tutorial-warning{margin:20px 0;color:#ff7777;font-size:13px}
.shindo-save-tutorial-v832 button{box-sizing:border-box;width:100%;height:44px;border:0;border-radius:999px;background:#D50000;color:#fff;font:600 15px Pretendard,-apple-system,BlinkMacSystemFont,sans-serif;letter-spacing:-.04em;cursor:pointer}
.shindo-save-tutorial-v832 button:focus-visible{outline:2px solid white;outline-offset:3px}
@media(max-width:380px){.shindo-save-tutorial-v832{padding:22px 18px}}
`;
  dialog.innerHTML='<h2 id="shindo-save-tutorial-heading">저장 기능 안내</h2><div id="shindo-save-tutorial-content"><section><h3>자동저장</h3><p>매 일차가 시작되는 시점에 플레이 기록이 자동으로 저장됩니다.</p></section><section><h3>직접저장</h3><p>인벤토리의 [저장기록]에서 [직접저장] 버튼을 눌러 현재 플레이 시점을 저장할 수 있습니다.</p><p class="tutorial-note">일부 미니게임 및 특수 연출 중에는 직접저장이 제한됩니다.</p></section><p class="tutorial-warning">이전 저장기록을 불러올 경우, 해당 시점 이후의 플레이 및 저장기록은 삭제됩니다.</p></div><button type="button">확인</button>';
  if(late)dialog.innerHTML='<h2 id="shindo-save-tutorial-heading">자동저장 기능 안내</h2><div id="shindo-save-tutorial-content"><section><h3>10일차부터 장소별 자동저장</h3><p>지금부터는 일차가 시작되는 시점뿐 아니라 주요 장소에 진입하는 시점에도 플레이 기록이 자동으로 저장됩니다.</p><p class="tutorial-note">인벤토리의 [저장기록] 또는 엔딩 화면의 [시점 선택하여 다시 하기]에서 저장된 시점으로 돌아갈 수 있습니다. 미니게임과 일부 특수 연출 중에는 저장이 제한됩니다.</p></section><p class="tutorial-warning">이전 저장기록을 불러올 경우, 해당 시점 이후의 플레이 및 저장기록은 삭제됩니다.</p></div><button type="button">확인</button>';
  const button=dialog.querySelector('button');let fallback=null;
  function finish(e){
   e?.stopPropagation();
   if(active!==dialog)return;
   seen.add(key);try{localStorage.setItem(key,'1')}catch(_){}
   active=null;
   if(dialog.open&&typeof dialog.close==='function')dialog.close();
   dialog.remove();style.remove();fallback?.remove();
   onConfirm();
  }
  button.addEventListener('click',finish);
  dialog.addEventListener('cancel',e=>e.preventDefault());
  dialog.addEventListener('click',e=>e.stopPropagation());
  dialog.addEventListener('keydown',e=>{
   e.stopPropagation();
   if(e.key==='Escape'||e.key==='Tab'){e.preventDefault();button.focus()}
   if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat)finish(e)}
  });
  document.head.append(style);document.body.append(dialog);active=dialog;
  try{dialog.showModal()}catch(_){
   fallback=document.createElement('div');fallback.className='shindo-save-tutorial-v832-fallback';
   fallback.addEventListener('click',e=>e.stopPropagation());document.body.insertBefore(fallback,dialog);
   dialog.setAttribute('open','');dialog.setAttribute('aria-modal','true');
  }
  button.focus({preventScroll:true});
  return true;
 }
 window.SHINDO_saveTutorialV832=onConfirm=>openTutorial(onConfirm);
 window.SHINDO_saveLocationTutorialV888=onConfirm=>openTutorial(onConfirm,true);
})();
