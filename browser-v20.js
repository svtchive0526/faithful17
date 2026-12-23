
(function(){
const main=document.querySelector('#app .main');if(!main)return;
const bar=document.createElement('div');bar.id='sh-browserbar';bar.innerHTML=`<div class="sh-tab-strip"><div class="sh-real-tabs" id="sh-real-tabs" role="tablist" aria-label="현재 열려 있는 페이지 탭"></div><button type="button" class="sh-circle" id="sh-plus" title="새 탭 열기" aria-label="새 탭 열기">+</button></div><div class="sh-toolbar"><span id="sh-back" class="sh-browser-nav sh-browser-nav-disabled" role="button" tabindex="-1" aria-disabled="true" title="이전으로 가기" aria-label="이전으로 가기"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m14.5 5-7 7 7 7"/></svg></span><span id="sh-forward" class="sh-browser-nav sh-browser-nav-disabled" role="button" tabindex="-1" aria-disabled="true" title="이후로 가기" aria-label="이후로 가기"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m9.5 5 7 7-7 7"/></svg></span><span id="sh-refresh" class="sh-browser-nav sh-browser-reload" role="button" tabindex="0" title="새로고침" aria-label="새로고침"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M20 11a8 8 0 1 0-1.9 6.5"/><path d="M20 4v7h-7"/></svg></span><div class="sh-address" id="sh-address">mail.svter.com/mailinventory</div><span class="sh-tablabel" id="sh-tab-b" hidden>열려있는 탭 주소</span><div class="sh-chrome-spacer"></div><button type="button" class="sh-count" id="sh-count" title="현재 열려있는 탭" aria-label="현재 열려있는 탭">1</button><button type="button" class="sh-menu" id="sh-menu" title="게임 설정" aria-label="게임 설정"><span class="sh-settings-gear" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.08A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.08A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.08A1.65 1.65 0 0 0 15 4.6a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.08A1.65 1.65 0 0 0 19.4 15Z"/></svg></span></button></div>`;
main.prepend(bar);
// V250: A visible, temporary desktop tab for the browser's own utility pages.
// This is a presentation tab, not a stored mail/church/document tab.
const realTabStrip=bar.querySelector('#sh-real-tabs');
const utilityTab=document.createElement('div');
utilityTab.id='sh-utility-tab';
utilityTab.className='sh-tab-shell sh-utility-tab';
utilityTab.setAttribute('role','tab');
utilityTab.setAttribute('aria-selected','true');
utilityTab.innerHTML='<span class="sh-tab-favicon sh-utility-favicon" aria-hidden="true">▤</span><span class="sh-utility-label" id="sh-utility-label">새 탭 열기</span><button type="button" class="sh-tab-close" id="sh-utility-close" title="화면 닫기" aria-label="현재 탭 관리 화면 닫기">×</button>';
realTabStrip.append(utilityTab);
// Keep a long desktop tab row navigable with a regular mouse wheel as well
// as touchpad horizontal scrolling; mobile uses the existing bottom bar.
realTabStrip.addEventListener('wheel',e=>{
 if(realTabStrip.scrollWidth<=realTabStrip.clientWidth+2 || Math.abs(e.deltaX)>=Math.abs(e.deltaY))return;
 realTabStrip.scrollLeft+=e.deltaY;
 e.preventDefault();
},{passive:false});
// On phones, the browser chrome must live above the embedded church iframe,
// outside the scrolling game content's stacking context.
const mobileChrome=window.matchMedia('(max-width:750px)');
function placeChrome(){if(mobileChrome.matches){if(bar.parentNode!==document.body)document.body.append(bar)}else{if(bar.parentNode!==main)main.prepend(bar)}}
placeChrome();
mobileChrome.addEventListener?.('change',placeChrome);
const view=document.createElement('div');view.id='sh-browserview';view.innerHTML='<div class="sh-view-inner"><div class="sh-view-head"><div class="sh-view-titles"><h2 id="sh-view-title">새 탭 열기</h2><p id="sh-view-description" class="sh-view-description"></p></div><button type="button" class="sh-return" id="sh-view-return">← 돌아가기</button></div><div class="sh-view-section" id="sh-view-section"></div><div class="sh-list" id="sh-list"></div><div class="sh-list-add-wrap" id="sh-list-add-wrap"></div></div>';main.append(view);
const church=document.createElement('div');church.id='sh-church-layer';church.innerHTML='<iframe id="sh-church-frame" title="카밀레교 홈페이지"></iframe>';main.append(church);
const documentLayer=document.createElement('div');documentLayer.id='sh-document-layer';documentLayer.innerHTML='<img alt="카밀레교 신도 신청서" decoding="async">';main.append(documentLayer);
const toast=document.createElement('div');toast.id='sh-toast';toast.textContent='아직 이용할 수 없습니다.';document.body.append(toast);
// V245: No artificial loading overlay for mail clicks, church navigation or tab changes.
// V246: Soft, original mouse-click sound for the pre-story fictional browser only.
// This intentionally excludes the lock screen, opening animation, and the visual novel.
const browserClickAudio=Array.from({length:4},()=>{
 const audio=new Audio('browser-click.wav');audio.preload='auto';audio.volume=0.78;return audio;
});
let browserClickAudioIndex=0;
function browserClickEnabled(){
 if(!document.body.classList.contains('sh-browser-unlocked'))return false;
 if(document.querySelector('#shindo-vn.active'))return false;
 try{if(localStorage.getItem('shindo_story_started_v37')==='1')return false}catch(e){}
 return true;
}
function playBrowserClick(e){
 if(e&&!e.isTrusted)return;
 if(!browserClickEnabled())return;
 const audio=browserClickAudio[browserClickAudioIndex++%browserClickAudio.length];
 try{audio.pause();audio.currentTime=0;const playback=audio.play();if(playback?.catch)playback.catch(()=>{});}catch(e){}
}
// Capture clicks on both buttons and empty browser surfaces, including mobile taps.
document.addEventListener('click',playBrowserClick,true);
function attachChurchClickSound(){
 try{
  const frame=document.getElementById('sh-church-frame');
  const doc=frame?.contentDocument;
  if(!doc||doc.__shBrowserClickBound)return;
  doc.__shBrowserClickBound=true;
  doc.addEventListener('click',e=>{if(church.classList.contains('active'))playBrowserClick(e)},true);
 }catch(e){/* Cross-origin frames cannot be instrumented; local church/ is same-origin. */}
}
const STORAGE_KEY='shindo_browser_tabs_v21';
// The church shortcut is unlocked only by the link in the welcome mail.
const CHURCH_UNLOCK_KEY='shindo_church_link_unlocked_v30';
const DOCUMENT_UNLOCK_KEY='shindo_attachment_unlocked_v31';
// V810: distinct attachment types share the original document viewer.
const BRACELET_UNLOCK_KEY='shindo_attachment_bracelet_unlocked_v810';
const isDocumentType=type=>type==='document'||type==='bracelet';
const attachmentInfo={
 document:{title:'첨부파일: 카밀레 새 가족',address:'mail.svter.com/download:카밀레 새 가족',src:'shindo_application.png',alt:'카밀레교 신도 신청서',unlockKey:DOCUMENT_UNLOCK_KEY},
 bracelet:{title:'첨부파일: 동생의 팔찌 사진',address:'mail.svter.com/download:동생의 팔찌 사진',src:'shindo_reporter_bracelet.webp',alt:'동생의 팔찌 사진',unlockKey:BRACELET_UNLOCK_KEY}
};
const documentUnlocked=(type='document')=>isDocumentType(type)&&localStorage.getItem(attachmentInfo[type].unlockKey)==='1';
let renderedAttachment=null;
function showAttachment(type){
 if(!isDocumentType(type)||renderedAttachment===type)return;
 const img=documentLayer.querySelector('img');if(!img)return;
 const info=attachmentInfo[type];img.alt=info.alt;img.src=info.src;renderedAttachment=type;
}
const churchUnlocked=()=>localStorage.getItem(CHURCH_UNLOCK_KEY)==='1';
function lockedNotice(){toast.textContent='해금되지 않았습니다';toast.style.display='block';clearTimeout(window.__shToastTimer);window.__shToastTimer=setTimeout(()=>toast.style.display='none',2200)}
const initialTab={id:1,type:'mail',label:'SVTER 메일함',address:'mail.svter.com/mailinventory'};
let saved=null;try{saved=JSON.parse(localStorage.getItem(STORAGE_KEY)||'null')}catch(e){}
let tabs=Array.isArray(saved?.tabs)?saved.tabs.filter(t=>t&&['mail','church','document','bracelet'].includes(t.type)&&Number.isInteger(t.id)&& (t.type!=='church'||churchUnlocked())&&(!isDocumentType(t.type)||documentUnlocked(t.type))):[initialTab];
let active=tabs.some(t=>t.id===saved?.active)?saved.active:(tabs[0]?.id??null);
let seq=Math.max(1,...tabs.map(t=>t.id)),mode='',previous=active;
function persist(){try{localStorage.setItem(STORAGE_KEY,JSON.stringify({tabs,active}))}catch(e){}}
function scrollTopNow(){if('scrollRestoration' in history)history.scrollRestoration='manual';window.scrollTo({top:0,left:0,behavior:'instant'});document.documentElement.scrollTop=0;document.body.scrollTop=0;for(const el of [main,view,documentLayer,church])if(el)el.scrollTop=0;}

const byId=id=>document.getElementById(id);
const titleOf=t=>t.type==='mail'?'SVTER 메일함':t.type==='church'?'카밀레교':isDocumentType(t.type)?attachmentInfo[t.type].title:'새 탭 열기';
const urlOf=t=>t.type==='mail'?mailAddress():t.type==='church'?churchAddress():isDocumentType(t.type)?attachmentInfo[t.type].address:'새 탭 열기';
function mailAddress(){const panel=byId('mail-panel');if(!panel||!panel.classList.contains('active'))return 'mail.svter.com/mailinventory';if(panel.querySelector('.send-confirm'))return 'mail.svter.com/send';if(panel.querySelector('.compose-area'))return panel.querySelector('#compose-to')?.readOnly?'mail.svter.com/myself-send':'mail.svter.com/send-edit';const detail=panel.querySelector('[data-detail-kind]');if(detail)return 'mail.svter.com/'+(detail.dataset.detailKind==='sent'?'outbox':'inbox')+String(Number(detail.dataset.detailIndex)+1).padStart(2,'0');return 'mail.svter.com/mailinventory'}
function churchAddress(){try{const doc=byId('sh-church-frame').contentDocument;const hash=byId('sh-church-frame').contentWindow.location.hash;const p=decodeURIComponent(hash.replace(/^#/,''));const m={'카밀레교의 소명':'info01','카밀레교의 역사':'info02','자주 묻는 질문':'info02','카밀레교의 교리':'info03','신도 등록':'newfam01','신도 새 모임':'newfam02','카밀레교 지도':'newfam03'};return 'www.KamilleChurch.net/'+(m[p]||'home')}catch(e){return 'www.KamilleChurch.net/home'}}
// V251 — Show every real saved browser tab on the PC top strip, not only
// the currently active page. The temporary V250 utility tab is separate.
let renderedTabIds='';
function renderRealTabStrip(){
 const signature=tabs.map(t=>t.id+':'+t.type).join('|');
 if(signature!==renderedTabIds){
  const nodes=tabs.map(t=>{
   const shell=document.createElement('div');shell.className='sh-tab-shell sh-real-tab';
   shell.dataset.browserTabId=String(t.id);shell.setAttribute('role','tab');shell.tabIndex=0;
   const icon=document.createElement('span');icon.className='sh-tab-favicon';icon.setAttribute('aria-hidden','true');
   icon.textContent=t.type==='mail'?'✉':t.type==='church'?'✝':'▤';
   const label=document.createElement('span');label.className='sh-tablabel sh-real-tablabel';
   const close=document.createElement('button');close.type='button';close.className='sh-tab-close';
   close.textContent='×';close.title=titleOf(t)+' 탭 닫기';close.setAttribute('aria-label',titleOf(t)+' 탭 닫기');
   close.addEventListener('click',e=>{e.stopPropagation();closeTab(t.id)});
   shell.addEventListener('click',e=>{if(!e.target.closest('button'))select(t.id)});
   shell.addEventListener('keydown',e=>{
    if((e.key==='Enter'||e.key===' ')&&!e.target.closest('button')){
     e.preventDefault();select(t.id);
    }
   });
   shell.append(icon,label,close);
   return shell;
  });
  realTabStrip.replaceChildren(...nodes,utilityTab);
  renderedTabIds=signature;
 }
 for(const t of tabs){
  const shell=Array.from(realTabStrip.querySelectorAll('.sh-real-tab')).find(el=>el.dataset.browserTabId===String(t.id));
  if(!shell)continue;
  const selected=t.id===active&&!mode;
  shell.classList.toggle('sh-current-tab',selected);
  shell.setAttribute('aria-selected',selected?'true':'false');
  shell.setAttribute('aria-label',titleOf(t)+(selected?' 현재 탭':' 탭으로 이동'));
  shell.querySelector('.sh-real-tablabel').textContent=titleOf(t);
 }
}
function revealStripTab(id){
 if(mobileChrome.matches)return;
 const el=id==='utility'?utilityTab:Array.from(realTabStrip.querySelectorAll('.sh-real-tab')).find(x=>x.dataset.browserTabId===String(id));
 if(!el||getComputedStyle(el).display==='none')return;
 const bounds=realTabStrip.getBoundingClientRect(),r=el.getBoundingClientRect();
 if(r.right>bounds.right)realTabStrip.scrollLeft+=r.right-bounds.right+5;
 else if(r.left<bounds.left)realTabStrip.scrollLeft+=r.left-bounds.left-5;
}

// V809: internal navigation, isolated per fictional tab; never use the host
// browser's history or reload the top-level game.
const pageHistories=new Map();
let restoringPage=false;
const currentTab=()=>tabs.find(t=>t.id===active);
// V815: defer the church document (and its own assets/scripts) until its tab is visible.
function v815EnsureChurchLoaded(){
 const frame=byId('sh-church-frame');
 if(frame&&!frame.hasAttribute('src'))frame.setAttribute('src','church/?v=811');
}
const currentChurchPage=()=>{
 try{const child=byId('sh-church-frame').contentWindow;
  if(typeof child?.render!=='function')return null;
  return decodeURIComponent(child.location.hash.slice(1))||'교회 안내';}
 catch(e){return null;}
};
function snapshotPage(tab=currentTab()){
 if(!tab)return null;
 if(tab.type==='mail')return window.SHINDO_mailNavigation?.snapshot()||null;
 if(tab.type==='church'){
  const page=currentChurchPage();return page?{key:'church:'+page,page}:null;
 }
 if(isDocumentType(tab.type))return {key:tab.type};
 return null;
}
function navEnabled(el,on){
 el.classList.toggle('sh-browser-nav-disabled',!on);el.setAttribute('aria-disabled',String(!on));
 el.tabIndex=on?0:-1;el.style.setProperty('cursor',on?'pointer':'default','important');el.style.setProperty('pointer-events',on?'auto':'none','important');
}
function updateNavigation(){
 const h=pageHistories.get(active);
 navEnabled(byId('sh-back'),!mode&&!!h&&h.index>0);
 navEnabled(byId('sh-forward'),!mode&&!!h&&h.index<h.pages.length-1);
 navEnabled(byId('sh-refresh'),!!mode||!!currentTab());
}
function rememberPage(){
 if(restoringPage||mode)return;
 const tab=currentTab(),page=snapshotPage(tab);
 if(!tab||!page)return;
 let h=pageHistories.get(tab.id);
 if(!h){h={pages:[],index:-1};pageHistories.set(tab.id,h);}
 if(h.pages[h.index]?.key===page.key){h.pages[h.index]=page;return false;}
 else{
  h.pages.splice(h.index+1);h.pages.push(page);h.index=h.pages.length-1;
  // Bound transient history memory (including unsent drafts).
  if(h.pages.length>100){h.pages.shift();h.index--;}
 }
 updateNavigation();return true;
}
function restorePage(tab,page){
 if(!tab||!page)return false;
 restoringPage=true;
 try{
  if(tab.type==='mail')return !!window.SHINDO_mailNavigation?.restore(page);
  if(tab.type==='church'){
   if(!churchUnlocked())return false;
   const frame=byId('sh-church-frame');
   if(typeof frame.contentWindow?.render!=='function')return false;
   frame.contentWindow.render(page.page);return true;
  }
  return isDocumentType(tab.type)&&documentUnlocked(tab.type);
 }finally{restoringPage=false;}
}
function restoreSelectedTab(){
 const tab=currentTab(),h=pageHistories.get(active);
 if(tab&&h&&restorePage(tab,h.pages[h.index])){
  const page=snapshotPage(tab);if(page)h.pages[h.index]=page;
 }
}
function travelPage(delta){
 if(mode||restoringPage)return;
 rememberPage();
 const tab=currentTab(),h=pageHistories.get(active);
 const next=h?h.index+delta:-1;
 if(!h||next<0||next>=h.pages.length)return;
 if(restorePage(tab,h.pages[next])){
  h.index=next;const page=snapshotPage(tab);if(page)h.pages[next]=page;
  sync();scrollTopNow();
 }
}
function refreshPage(){
 if(restoringPage)return;
 if(mode==='new'){openNew();return;}
 if(mode==='tabs'){openTabs();return;}
 const tab=currentTab();if(!tab)return;
 rememberPage();
 const page=snapshotPage(tab);
 if(tab.type==='mail'&&!page)window.SHINDO_mailNavigation?.refreshLogin();
 else if(isDocumentType(tab.type)&&documentUnlocked(tab.type)){
  showAttachment(tab.type);
  const img=documentLayer.querySelector('img');
  if(img){const url=new URL(img.src);url.searchParams.set('sh-refresh',String(Date.now()));img.src=url.href;}
 }else if(tab.type==='church'&&page&&churchUnlocked()){
  try{byId('sh-church-frame').contentWindow.location.reload();}catch(e){restorePage(tab,page);}
 }else if(page)restorePage(tab,page);
 const h=pageHistories.get(active),refreshed=snapshotPage(tab);if(h&&refreshed)h.pages[h.index]=refreshed;
 sync();scrollTopNow();
}
function bindNavigation(id,fn){
 const el=byId(id),run=()=>{if(el.getAttribute('aria-disabled')!=='true')fn();};
 el.addEventListener('click',run);
 el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();run();}});
}
bindNavigation('sh-back',()=>travelPage(-1));bindNavigation('sh-forward',()=>travelPage(1));bindNavigation('sh-refresh',refreshPage);
// Existing church navigation uses replaceState in its local same-origin frame.
// Observe that real page change; do not insert entries into the host's history.
function attachChurchNavigation(){
 try{
  const frame=byId('sh-church-frame'),child=frame.contentWindow,childHistory=child.history;
  if(typeof child.render!=='function'||childHistory.__sh809Navigation)return;
  const replace=childHistory.replaceState;
  childHistory.replaceState=function(...args){
   const result=replace.apply(this,args);
   if(!restoringPage&&!mode&&currentTab()?.type==='church'){rememberPage();sync();}
   return result;
  };
  childHistory.__sh809Navigation=true;
  child.addEventListener('hashchange',()=>{if(!restoringPage&&!mode&&currentTab()?.type==='church'){rememberPage();sync();}});
 }catch(e){/* A foreign or not-yet-loaded frame is not navigable. */}
}
function mailPageChanged(){
 if(!restoringPage&&!mode&&currentTab()?.type==='mail'&&rememberPage())sync();
}

function sync(){
 const real=tabs.find(t=>t.id===active)||tabs[0]||null;
 const t=real||{type:'new'};
 const utilityActive=mode==='new'||mode==='tabs';
 byId('sh-address').textContent=mode==='new'?'새 탭 열기':mode==='tabs'?'현재 열려있는 탭':t.type==='new'?'새 탭 열기':urlOf(t);
 byId('sh-count').textContent=tabs.filter(t=>t.type!=='new').length;
 // The first desktop tab keeps showing the previous real page; the second
 // tab is the active new-tabs / open-tabs view, without changing tab storage.
 renderRealTabStrip();
 bar.classList.toggle('sh-utility-open',utilityActive);
 bar.classList.toggle('sh-no-real-tab',!real);
 utilityTab.setAttribute('aria-selected',utilityActive?'true':'false');

 byId('sh-utility-label').textContent=mode==='tabs'?'현재 열려 있는 탭':'새 탭 열기';
 utilityTab.querySelector('.sh-utility-favicon').textContent=mode==='tabs'?'▤':'＋';
 byId('sh-tab-b').textContent=mode==='new'?'새 탭 열기':mode==='tabs'?'현재 열려있는 탭':t.type==='new'?'새 탭 열기':urlOf(t);
 if(!mode&&t.type==='church'&&churchUnlocked())v815EnsureChurchLoaded();
 church.classList.toggle('active',!mode&&t.type==='church');
 if(!mode&&isDocumentType(t.type))showAttachment(t.type);
 documentLayer.classList.toggle('active',!mode&&isDocumentType(t.type));
 view.classList.toggle('active',!!mode);
 for(const layer of [church,documentLayer,view]){const shown=layer.classList.contains('active');layer.style.visibility=shown?'visible':'hidden';layer.style.pointerEvents=shown?'':'none';}
 if(t.type==='mail'&&!mode){document.querySelector('#login-page')?.removeAttribute('inert');}
 updateNavigation();
}
// V712: restore the existing mail surface after leaving a fixed iframe.
let mailRevealEpoch=0;
function revealMailSurface(){
 const epoch=++mailRevealEpoch;
 const repair=()=>{
  if(epoch!==mailRevealEpoch||mode||tabs.find(t=>t.id===active)?.type!=='mail')return;
  if(!document.body.classList.contains('sh-browser-unlocked')||document.querySelector('#shindo-vn.active')||document.documentElement.classList.contains('shindo-story-resuming'))return;
  const mail=byId('mail-page'),login=byId('login-page');
  if(!mail||!login||getComputedStyle(login).display!=='none'||getComputedStyle(mail).display==='none')return;
  try{window.SHINDO_recoverVisibleMail?.()}catch(error){console.error('[SHINDO V712] mail recovery',error)}
  // A layout read after the iframe layer is hidden, followed by a paint frame.
  void mail.offsetHeight;
  requestAnimationFrame(()=>{if(epoch===mailRevealEpoch&&!mode&&tabs.find(t=>t.id===active)?.type==='mail')void mail.getBoundingClientRect();});
 };
 requestAnimationFrame(repair);
}
function select(id,forceRestore=false){const selected=tabs.find(t=>t.id===id);if(isDocumentType(selected?.type)&&!documentUnlocked(selected.type)){lockedNotice();return}if(selected?.type==='church'&&!churchUnlocked()){lockedNotice();return}const switching=forceRestore||active!==id;if(!forceRestore)rememberPage();active=id;mode=tabs.length?'':'new';persist();if(!tabs.length){openNew();return}if(switching)restoreSelectedTab();rememberPage();sync();revealStripTab(id);scrollTopNow();if(selected?.type==='mail')revealMailSurface()}
function create(type){if((type==='church'&&!churchUnlocked())||(isDocumentType(type)&&!documentUnlocked(type))){lockedNotice();return}const label=titleOf({type});const tab={id:++seq,type,label};tabs.push(tab);select(tab.id)}
// V249: White, monochrome C-style portal lists for both tab views.
const shTabIcons={
 mail:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="14" rx="2"/><path d="m4.5 7 7.5 6 7.5-6"/></svg>',
 church:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v4m-2-2h4M6 21V10l6-4 6 4v11M3 21h18M10 21v-6h4v6"/></svg>',
 document:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 3h7l4 4v14H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z"/><path d="M14 3v5h5M9 12h6m-6 4h6"/></svg>'
};
function tile(t,forNew){
 const row=document.createElement('div');row.className='sh-listrow';
 const current=!forNew&&t.id===active;
 if(current)row.classList.add('sh-listrow-current');
 const primary=document.createElement('button');primary.type='button';primary.className='sh-list-primary';
 primary.setAttribute('aria-label',titleOf(t)+(forNew?' 새 탭에서 열기':' 탭으로 이동'));
 const icon=document.createElement('span');icon.className='sh-list-icon';icon.innerHTML=shTabIcons[isDocumentType(t.type)?'document':t.type]||shTabIcons.mail;
 const copy=document.createElement('span');copy.className='sh-list-copy';
 const title=document.createElement('span');title.className='sh-list-title';title.textContent=titleOf(t);
 if(current){const status=document.createElement('span');status.className='sh-list-current-label';status.textContent='현재 탭';title.append(status)}
 const address=document.createElement('span');address.className='sh-list-address';
 address.textContent=forNew?({mail:'mail.svter.com',church:'www.KamilleChurch.net',document:'mail.svter.com/download',bracelet:'mail.svter.com/download'}[t.type]||''):urlOf(t);
 copy.append(title,address);
 const arrow=document.createElement('span');arrow.className='sh-list-arrow';arrow.setAttribute('aria-hidden','true');arrow.textContent=forNew?'↗':'›';
 primary.append(icon,copy,arrow);
 primary.addEventListener('click',()=>forNew?create(t.type):select(t.id));
 row.append(primary);
 const matching=forNew?tabs.find(x=>x.type===t.type):t;
 if(matching){
  const close=document.createElement('button');close.className='sh-list-remove';close.type='button';close.textContent='×';
  close.setAttribute('aria-label',titleOf(t)+' 탭 닫기');close.title='탭 닫기';
  close.addEventListener('click',e=>{e.stopPropagation();closeTab(matching.id)});
  row.append(close);
 }
 return row;
}
function shAddNewTabRow(){
 const wrap=byId('sh-list-add-wrap');wrap.replaceChildren();
 const section=document.createElement('div');section.className='sh-view-section sh-list-extra-section';section.textContent='더하기';
 const button=document.createElement('button');button.className='sh-list-add';button.type='button';
 button.innerHTML='<span class="sh-list-add-icon" aria-hidden="true">＋</span><span>새 탭 열기</span><span class="sh-list-add-arrow" aria-hidden="true">›</span>';
 button.addEventListener('click',openNew);wrap.append(section,button);
}
function closeTab(id){
 const index=tabs.findIndex(t=>t.id===id);if(index<0)return;
 rememberPage();const closedActive=active===id;pageHistories.delete(id);
 tabs.splice(index,1);
 if(active===id)active=tabs[Math.max(0,index-1)]?.id??null;
 if(previous===id)previous=active;
 if(mode&&closedActive)restoreSelectedTab();
 persist();
 if(mode==='new')openNew();
 else if(mode==='tabs')openTabs();
 else if(tabs.length)select(active,closedActive);
 else openNew();
}
function openNew(){rememberPage();previous=active;mode='new';scrollTopNow();byId('sh-view-title').textContent='새 탭 열기';byId('sh-view-description').textContent='접속할 페이지를 선택해 주세요.';byId('sh-view-return').textContent='← 돌아가기';byId('sh-view-section').textContent='페이지 선택';const list=byId('sh-list');list.replaceChildren();[{type:'mail'},{type:'church'},{type:'document'},{type:'bracelet'}].forEach(t=>list.append(tile(t,true)));byId('sh-list-add-wrap').replaceChildren();sync();revealStripTab('utility')}
function openTabs(){rememberPage();previous=active;mode='tabs';scrollTopNow();byId('sh-view-title').textContent='현재 열려 있는 탭';byId('sh-view-description').textContent='열려 있는 페이지를 선택하거나 탭을 닫을 수 있어요.';byId('sh-view-return').textContent='← 돌아가기';byId('sh-view-section').textContent='열려 있는 페이지 · '+tabs.length+'개';const list=byId('sh-list');list.replaceChildren();tabs.forEach(t=>list.append(tile(t,false)));shAddNewTabRow();sync();revealStripTab('utility')}
// Closing the temporary utility tab or clicking the underlying real tab returns
// to the original page. The underlying tab's X still closes that real tab.
function returnToRealTab(){if(tabs.length)select(tabs.some(t=>t.id===previous)?previous:(tabs.some(t=>t.id===active)?active:tabs[0].id));else openNew();}
byId('sh-utility-close').addEventListener('click',e=>{e.stopPropagation();returnToRealTab()});
utilityTab.addEventListener('click',e=>{if(!e.target.closest('button')){if(mode==='tabs')openTabs();else openNew();}});
utilityTab.tabIndex=0;
utilityTab.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();if(mode==='tabs')openTabs();else openNew();}});
byId('sh-plus').addEventListener('click',openNew);byId('sh-count').addEventListener('click',openTabs);byId('sh-view-return').addEventListener('click',returnToRealTab);byId('sh-menu').addEventListener('click',()=>window.SHINDO_openSettings());
// The mail attachment and church links navigate inside the fictional browser, not away from the game.
document.addEventListener('click',e=>{const attachment=e.target.closest('.pending-attachment,.bracelet-attachment');if(attachment){e.preventDefault();e.stopImmediatePropagation();const type=attachment.classList.contains('bracelet-attachment')?'bracelet':'document';localStorage.setItem(attachmentInfo[type].unlockKey,'1');create(type);return}const link=e.target.closest('a.church-site-link');if(link){e.preventDefault();e.stopImmediatePropagation();localStorage.setItem(CHURCH_UNLOCK_KEY,'1');create('church');return}},true);
// Keep the visible address in sync with the existing mail panel and church navigation.
// V815: coalesce mail mutation bursts; a hidden mail pane cannot change the active church/document address.
let v815MailSyncFrame=null;
function v815ScheduleMailSync(){
 if(mode||currentTab()?.type!=='mail'||v815MailSyncFrame!==null)return;
 v815MailSyncFrame=requestAnimationFrame(()=>{
  v815MailSyncFrame=null;
  if(!mode&&currentTab()?.type==='mail'){rememberPage();sync();}
 });
}
const observer=new MutationObserver(v815ScheduleMailSync);observer.observe(byId('mail-panel'),{childList:true,subtree:true});
byId('sh-church-frame').addEventListener('load',()=>{try{if(typeof byId('sh-church-frame').contentWindow?.render!=='function')return;}catch(_){return;}attachChurchClickSound();attachChurchNavigation();if(currentTab()?.type==='church'&&!mode){restoreSelectedTab();rememberPage();}sync();try{byId('sh-church-frame').contentWindow.addEventListener('hashchange',sync);byId('sh-church-frame').contentDocument.addEventListener('click',()=>setTimeout(sync,50))}catch(e){}});
attachChurchClickSound();attachChurchNavigation();
// A browser tab remains open while another tab is selected; the underlying mail DOM stays mounted.
// Persist the browser session across refresh/lock; reset the viewport on each page transition.
if('scrollRestoration' in history)history.scrollRestoration='manual';
window.addEventListener('pageshow',()=>{scrollTopNow();sync();revealMailSurface()});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)revealMailSurface()});
window.addEventListener('load',()=>scrollTopNow());
const resetOnNavigation=e=>{if(e.target.closest('#sh-browserbar,#sh-browserview'))return;const hit=e.target.closest('button,a,.folder,.mail-row,.tab-item');if(hit){setTimeout(()=>{if(!mode)scrollTopNow()},70)}};
document.addEventListener('click',resetOnNavigation);
const panel=byId('mail-panel');if(panel){const navObserver=new MutationObserver(()=>{if(!mode)scrollTopNow()});navObserver.observe(panel,{attributes:true,attributeFilter:['class','style']});}
// V617 — Single first-visit browser bar guide; preserve the original intro seen key.
const SH_GUIDE_KEYS={intro:'shindo_browser_guide_intro_v252'};
const SH_GUIDE_COPY={
 intro:{title:'브라우저 바 안내',copy:'이곳은 브라우저 바예요. 열어둔 페이지를 위쪽 탭에서 바로 이동하고, + 버튼으로 새로운 페이지를 열 수 있어요.',mobile:'이곳은 브라우저 바예요. 화면 아래쪽에서 숫자 버튼으로 열린 페이지 목록을 확인하고, 새 탭을 열 수 있어요.'},
};
let shGuideActive='',shGuideLayer=null,shGuidePriorOverflow=null;
const shGuideSessionSeen=new Set();
function shGuideSeen(k){
 if(shGuideSessionSeen.has(k))return true;
 try{return localStorage.getItem(SH_GUIDE_KEYS[k])==='1'}catch(e){return false}
}
function shGuideEligible(){
 if(!document.body.classList.contains('sh-browser-unlocked'))return false;
 if(document.querySelector('#shindo-vn.active'))return false;
 try{if(localStorage.getItem('shindo_story_started_v37')==='1')return false}catch(e){}
 return true;
}
function shGuideBuild(){
 if(shGuideLayer)return shGuideLayer;
 shGuideLayer=document.createElement('div');shGuideLayer.id='sh-browser-guide';shGuideLayer.hidden=true;
 shGuideLayer.innerHTML=`<div class="sh-guide-glass sh-guide-glass-top"></div><div class="sh-guide-glass sh-guide-glass-left"></div><div class="sh-guide-glass sh-guide-glass-right"></div><div class="sh-guide-glass sh-guide-glass-bottom"></div><div class="sh-guide-focus" aria-hidden="true"></div><div class="sh-guide-connector" aria-hidden="true"></div><section class="sh-guide-card" role="dialog" aria-modal="true" aria-labelledby="sh-guide-title" aria-describedby="sh-guide-copy"><h2 id="sh-guide-title"></h2><p id="sh-guide-copy"></p><div class="sh-guide-footer"><div class="sh-guide-actions"><button type="button" class="sh-guide-dismiss">닫기</button><button type="button" class="sh-guide-confirm">확인</button></div></div></section>`;
 document.body.append(shGuideLayer);
 // Keep every spotlight rectangle in the same measured overlay coordinate space.
 shGuideLayer.style.setProperty('position','fixed','important');
 shGuideLayer.style.setProperty('inset','0','important');
 for(const child of shGuideLayer.children){child.style.setProperty('position','absolute','important');child.style.setProperty('box-sizing','border-box','important');}
 shGuideLayer.querySelector('.sh-guide-footer').style.justifyContent='flex-end';
 shGuideLayer.querySelectorAll('.sh-guide-dismiss,.sh-guide-confirm').forEach(btn=>btn.addEventListener('click',()=>shGuideFinish(true)));
 // A spotlight is instructional, not a live click-through window.
 shGuideLayer.addEventListener('click',e=>{if(!e.target.closest('.sh-guide-card')){e.stopPropagation();e.preventDefault()}},true);
 return shGuideLayer;
}
function shGuideTarget(k){return k==='intro'?bar:null;}
function shGuidePosition(){
 if(!shGuideActive||!shGuideLayer||shGuideLayer.hidden)return;
 const target=shGuideTarget(shGuideActive);if(!target)return;
 // Use the actual overlay bounds, not innerHeight (which can differ on mobile).
 const layerRect=shGuideLayer.getBoundingClientRect();
 const W=layerRect.width,H=layerRect.height;if(W<12||H<12)return;
 // The visible toolbar may extend beyond the nominal wrapper. Include its controls.
 const rects=[target,...target.querySelectorAll('.sh-toolbar,.sh-tab-strip,#sh-address,#sh-count,#sh-menu,#sh-plus')].filter(el=>getComputedStyle(el).display!=='none'&&getComputedStyle(el).visibility!=='hidden').map(el=>el.getBoundingClientRect()).filter(r=>r.width>0&&r.height>0);
 if(!rects.length)return;
 const pad=4;
 const left=Math.max(4,Math.floor(Math.min(...rects.map(r=>r.left))-layerRect.left-pad));
 const top=Math.max(4,Math.floor(Math.min(...rects.map(r=>r.top))-layerRect.top-pad));
 const right=Math.min(W-4,Math.ceil(Math.max(...rects.map(r=>r.right))-layerRect.left+pad));
 const bottom=Math.min(H-4,Math.ceil(Math.max(...rects.map(r=>r.bottom))-layerRect.top+pad));
 const x=Math.min(left,W-12),y=Math.min(top,H-12),w=Math.max(8,right-x),h=Math.max(8,bottom-y);
 const boxes={top:{left:0,top:0,width:W,height:y},left:{left:0,top:y,width:x,height:h},right:{left:x+w,top:y,width:Math.max(0,W-x-w),height:h},bottom:{left:0,top:y+h,width:W,height:Math.max(0,H-y-h)}};
 for(const [type,box] of Object.entries(boxes)){const el=shGuideLayer.querySelector('.sh-guide-glass-'+type);Object.assign(el.style,Object.fromEntries(Object.entries(box).map(([k,v])=>[k,v+'px'])))}
 const focus=shGuideLayer.querySelector('.sh-guide-focus');
 Object.assign(focus.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px',borderRadius:'9px'});
 const card=shGuideLayer.querySelector('.sh-guide-card');
 const cW=Math.min(window.innerWidth<=750?338:410,W-24);
 card.style.width=cW+'px';card.style.left='12px';card.style.top='12px';
 const cH=card.getBoundingClientRect().height, gap=17;
 // Put the guide below a top browser bar, and above a bottom mobile bar.
 const fitsBelow=y+h+gap+cH<=H-10, fitsAbove=y-gap-cH>=10;
 let cY,side;
 if(fitsBelow){cY=y+h+gap;side='below'}
 else if(fitsAbove){cY=y-gap-cH;side='above'}
 else {cY=Math.min(H-cH-10,Math.max(10,(y+h/2)-cH/2));side='side'}
 const cX=Math.max(12,Math.min(W-cW-12,x+(w-cW)/2));
 Object.assign(card.style,{left:Math.round(cX)+'px',top:Math.round(Math.max(10,cY))+'px'});
 const connector=shGuideLayer.querySelector('.sh-guide-connector');
 if(side==='side'){connector.style.display='none'}else{
  connector.style.display='block';
  const atX=Math.max(cX+20,Math.min(cX+cW-20,x+w/2));
  const atY=side==='below'?y+h+2:cY+cH+2;
  const length=side==='below'?cY-atY:y-atY;
  Object.assign(connector.style,{left:Math.round(atX)+'px',top:Math.round(atY)+'px',height:Math.max(0,Math.min(17,length))+'px'});
 }
}
function shGuideShow(k){
 if(k!=='intro'||shGuideActive||!shGuideEligible()||shGuideSeen(k))return;
 const target=shGuideTarget(k);
 if(!target||getComputedStyle(target).display==='none')return;
 shGuideActive=k;
 const layer=shGuideBuild(),copy=SH_GUIDE_COPY[k];
 layer.querySelector('#sh-guide-title').textContent=copy.title;
 layer.querySelector('#sh-guide-copy').textContent=(k==='intro'&&mobileChrome.matches)?copy.mobile||copy.copy:copy.copy;
 layer.querySelector('.sh-guide-confirm').textContent='확인';
 shGuidePriorOverflow=document.documentElement.style.overflow;
 document.documentElement.style.overflow='hidden';
 layer.hidden=false;
 shGuidePosition();requestAnimationFrame(shGuidePosition);
 layer.querySelector('.sh-guide-confirm').focus({preventScroll:true});
}
function shGuideFinish(completed){
 if(!shGuideActive)return;
 const k=shGuideActive;shGuideActive='';
 if(shGuideLayer)shGuideLayer.hidden=true;
 document.documentElement.style.overflow=shGuidePriorOverflow??'';
 shGuidePriorOverflow=null;
 if(completed){shGuideSessionSeen.add(k);try{localStorage.setItem(SH_GUIDE_KEYS[k],'1')}catch(e){}}
}
function shGuideMaybeIntro(){
 if(!shGuideEligible()||shGuideSeen('intro')||shGuideActive||mode)return;
 const mail=byId('mail-page'),login=byId('login-page');
 if(!mail||!login||getComputedStyle(mail).display==='none'||getComputedStyle(login).display!=='none')return;
 const current=tabs.find(t=>t.id===active);
 if(current?.type!=='mail')return;
 requestAnimationFrame(()=>{if(!shGuideActive&&shGuideEligible()&&getComputedStyle(mail).display!=='none'&&getComputedStyle(login).display==='none'&&!mode)shGuideShow('intro')});
}
// Mail/login UI is owned by index.html; observe only the relevant visibility
// transitions rather than modifying its login, story or saved-state logic.
const shIntroMail=byId('mail-page'),shIntroLogin=byId('login-page');
const shIntroObserver=new MutationObserver(shGuideMaybeIntro);
shIntroObserver.observe(document.body,{attributes:true,attributeFilter:['class']});
if(shIntroMail)shIntroObserver.observe(shIntroMail,{attributes:true,attributeFilter:['style','class']});
if(shIntroLogin)shIntroObserver.observe(shIntroLogin,{attributes:true,attributeFilter:['style','class']});
window.addEventListener('pageshow',shGuideMaybeIntro);
window.addEventListener('resize',()=>{if(shGuideActive){const k=shGuideActive;if(k==='intro')shGuideLayer.querySelector('#sh-guide-copy').textContent=mobileChrome.matches?SH_GUIDE_COPY.intro.mobile:SH_GUIDE_COPY.intro.copy;requestAnimationFrame(shGuidePosition)}});
window.addEventListener('scroll',()=>{if(shGuideActive)requestAnimationFrame(shGuidePosition)},true);
if(window.visualViewport){for(const event of ['resize','scroll'])window.visualViewport.addEventListener(event,()=>{if(shGuideActive)requestAnimationFrame(shGuidePosition)});}
if(typeof ResizeObserver==='function')new ResizeObserver(()=>{if(shGuideActive)requestAnimationFrame(shGuidePosition)}).observe(bar);
document.addEventListener('keydown',e=>{
 if(!shGuideActive)return;
 if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();shGuideFinish(true);return}
 if(e.key==='Tab'){
  const buttons=Array.from(shGuideLayer.querySelectorAll('.sh-guide-card button'));
  const index=buttons.indexOf(document.activeElement);
  if(index>=0){e.preventDefault();buttons[(index+(e.shiftKey?buttons.length-1:1))%buttons.length].focus()}
 }else if(['ArrowDown','ArrowUp','PageDown','PageUp','Home','End',' '].includes(e.key)&&!e.target.closest('.sh-guide-card'))e.preventDefault();
},true);
// Useful for manual QA without changing any normal player-facing controls.
window.SHINDO_browserGuide={replay:k=>{if(!SH_GUIDE_COPY[k])return;shGuideFinish(false);shGuideSessionSeen.delete(k);try{localStorage.removeItem(SH_GUIDE_KEYS[k])}catch(e){}shGuideMaybeIntro()},isActive:()=>shGuideActive};
persist();if(!tabs.length)openNew();else{rememberPage();sync();}scrollTopNow();window.SHINDO_browser={openNew,openTabs,mailPageChanged,openAttachment:()=>create('document'),openChurch:()=>create('church'),selectMail:()=>{const mail=tabs.find(t=>t.type==='mail');if(mail)select(mail.id);else create('mail')}};
// V523: consume the remembered-session inbox request once, after the tab API exists.
if(window.__shindoV523ResumeInbox){delete window.__shindoV523ResumeInbox;window.SHINDO_browser.selectMail();}
shGuideMaybeIntro();
})();
